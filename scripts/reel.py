#!/usr/bin/env python3
"""Reel pipeline: python3 scripts/reel.py <command> NNN

  new NNN            scaffold projects/ks_NNN (input/, work/remotion from templates, shared asset links)
  assemble NNN       multi-clip input → work/assembled.mov from work/assemble.json
                     {"clips": [{"file": "input name", "in": s, "out": s}, …]} (black/audio-only clips welcome;
                     drop retakes by splitting a clip into ranges); every later step treats it as the original
  voice NNN          no recording: AI voiceover (scripts/tts.py; work/tts_script.txt or script.md; local Kokoro-82M
                     via mlx-audio) → work/voiceover.wav + black work/assembled.mov;
                     work/voice.json "tail": {"file","in","out"} appends a real on-camera clip after the narration
  tighten NNN        shorten dead air between phrases → work/source.mov + work/cuts.json (input/ untouched),
                     then re-prep on the tightened cut; optional work/tighten.json (keep, min, holds)
  prep NNN           probe + face grade (work/public/face.mp4) + align (words, captions, script check);
                     optional work/grade.txt = full ffmpeg -vf chain (crop + grade + scale) replacing GRADE
  align NNN          re-run alignment (after editing work/spoken.txt); --onsets: only re-apply
                     work/onsets.json {word index: verified start} (seconds, fast)
  words NNN [regex]  print word onsets (index, start, text); optional --from/--to seconds
  mix NNN            measured mix → work/mix.wav (scripts/mix.py)
  render NNN         render + mux → outputs/ks_NNN/final.mp4 and work/sheet.jpg
                     --draft: half-scale, --frames A-B: partial (→ work/draft.mp4)
  clean NNN          after the user approves: drop regenerable working files (face plate, alignment
                     audio, mix, drafts, sheet) — keeps input/, code, words/captions/cues, final
  status NNN         what exists and the next step
Heavy steps run with the repo venv automatically.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PY = str(ROOT / ".venv/bin/python") if (ROOT / ".venv/bin/python").exists() else sys.executable
TOK = json.loads((ROOT / "brand/DESIGN_TOKENS.json").read_text())
FPS = TOK["canvas"]["fps"]
GRADE = (  # face plate grade (A/B approved on video_009): tame the lime wall, warm skin, gentle contrast/sharpen/vignette
    "huesaturation=hue=-6:saturation=-0.32:intensity=0.06:colors=y+g,eq=contrast=1.07:brightness=0.012:saturation=1.05:gamma=1.04,"
    "colorbalance=rs=0.015:bs=-0.025:rm=0.025:bm=-0.015:rh=0.01,unsharp=5:5:0.6:5:5:0,vignette=angle=PI/6:mode=forward,"
    f"scale={TOK['canvas']['width']}:{TOK['canvas']['height']}:flags=lanczos,setsar=1"
)
LINKS = {"fonts": "brand/typography", "music": "assets/audio/music", "sfx": "assets/audio/sfx", "overlays": "assets/overlays", "graphics": "assets/graphics"}


def power_profile() -> dict:
    """Never run the Mac flat out: cap CPU threads / render workers and lower priority.
    Plugged in: 6 threads, 4 workers, nice 10 · battery: 4/3, nice 15 · thermal warning: 2/2, nice 18.
    GPU work (MLX Whisper, Chrome compositing) stays on the GPU, which is efficient at it."""
    batt = subprocess.run(["pmset", "-g", "batt"], capture_output=True, text=True).stdout if shutil.which("pmset") else ""
    therm = subprocess.run(["pmset", "-g", "therm"], capture_output=True, text=True).stdout if shutil.which("pmset") else ""
    if "warning level" in therm and "No thermal warning" not in therm:
        return {"name": "thermal", "threads": 2, "workers": 2, "nice": 18}
    if "Battery Power" in batt:
        return {"name": "battery", "threads": 4, "workers": 3, "nice": 15}
    return {"name": "plugged-in", "threads": 6, "workers": 4, "nice": 10}


PROFILE = power_profile()
GENTLE_ENV = {**os.environ, "REEL_THREADS": str(PROFILE["threads"]), "OMP_NUM_THREADS": str(PROFILE["threads"]),
              "VECLIB_MAXIMUM_THREADS": str(PROFILE["threads"]), "MKL_NUM_THREADS": str(PROFILE["threads"])}


def project(value: str) -> Path:
    vid = value if value.startswith("ks_") else f"ks_{int(value):03d}"
    return ROOT / "projects" / vid


def source(p: Path) -> Path | None:
    """work/source.mov (tightened cut) wins, then work/assembled.mov (multi-clip merge), then the raw input."""
    for rel in ("work/source.mov", "work/assembled.mov"):
        if (p / rel).exists():
            return p / rel
    for name in ("talking_head.mp4", "talking_head.MP4", "talking_head.mov", "talking_head.MOV"):
        if (p / "input" / name).exists():
            return p / "input" / name
    return None


def sh(cmd: list[str], env: dict | None = None, **kw) -> subprocess.CompletedProcess:
    """Run with the power profile: capped threads, lowered priority."""
    return subprocess.run(cmd, check=True, env=env or GENTLE_ENV, preexec_fn=lambda: os.nice(PROFILE["nice"]), **kw)


def link_public(p: Path) -> None:
    pub = p / "work/public"
    pub.mkdir(parents=True, exist_ok=True)
    for name, target in LINKS.items():
        dst = pub / name
        if dst.is_symlink() or not dst.exists():
            if dst.is_symlink():
                dst.unlink()
            dst.symlink_to(os.path.relpath(ROOT / target, pub))


def cmd_new(p: Path) -> int:
    (p / "input").mkdir(parents=True, exist_ok=True)
    rem = p / "work/remotion"
    rem.mkdir(parents=True, exist_ok=True)
    for f in (ROOT / "templates/remotion").iterdir():
        if not (rem / f.name).exists():
            shutil.copy(f, rem / f.name)
    link_public(p)
    print(f"created {p.relative_to(ROOT)} — add input/talking_head.mp4, input/script.md, input/brief.md, then: reel.py prep {p.name[-3:]}")
    return 0


def cmd_assemble(p: Path) -> int:
    """Concatenate clip ranges into one 1080x1920 @ FPS plate with 48 kHz PCM audio.
    Phone rotation is honoured (ffmpeg autorotate); mono clips are upmixed; each join gets an
    8 ms audio fade so no click lands on a cut."""
    cfg = json.loads((p / "work/assemble.json").read_text())
    W, H = TOK["canvas"]["width"], TOK["canvas"]["height"]
    files = sorted({c["file"] for c in cfg["clips"]})
    args, parts, labels = [], [], []
    for f in files:
        args += ["-i", str(p / "input" / f)]
    for i, c in enumerate(cfg["clips"]):
        k, a, b = files.index(c["file"]), c["in"], c["out"]
        parts.append(f"[{k}:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,"
                     f"crop={W}:{H},setsar=1,format=yuv420p[v{i}];"
                     f"[{k}:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
                     f"afade=t=in:d=0.008,afade=t=out:st={max(0, b - a - 0.008):.3f}:d=0.008[a{i}];")
        labels.append(f"[v{i}][a{i}]")
    graph = p / "work/assemble_graph.txt"
    graph.write_text("".join(parts) + "".join(labels) + f"concat=n={len(labels)}:v=1:a=1[v][a]")
    hw = "h264_videotoolbox" in subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
    enc = ["-c:v", "h264_videotoolbox", "-b:v", "30M"] if hw else ["-c:v", "libx264", "-preset", "medium", "-crf", "14"]
    out = p / "work/assembled.mov"
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", str(PROFILE["threads"]), *args, "-/filter_complex", str(graph),
        "-map", "[v]", "-map", "[a]", *enc, "-c:a", "pcm_s16le", str(out)])
    graph.unlink()
    for stale in ("source.mov", "public/face.mp4", "words_source.json", "cuts.json"):
        (p / "work" / stale).unlink(missing_ok=True)
    dur = sum(c["out"] - c["in"] for c in cfg["clips"])
    print(f"assembled {len(labels)} ranges from {len(files)} files → {out.relative_to(ROOT)} ({dur:.2f} s); next: reel.py prep {p.name[-3:]}")
    return 0


def cmd_prep(p: Path) -> int:
    src = source(p)
    if not src or not (p / "input/script.md").exists():
        raise SystemExit("missing input/talking_head.* (or work/assembled.mov via `reel.py assemble`) or input/script.md")
    link_public(p)
    info = json.loads(sh(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration",
                          "-of", "json", str(src)], capture_output=True, text=True).stdout)
    num, den = info["streams"][0]["r_frame_rate"].split("/")
    bd = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-vf", "blackdetect=d=0.2:pix_th=0.06", "-an", "-f", "null", "-"],
                        capture_output=True, text=True).stderr
    black = [[float(a), float(b)] for a, b in re.findall(r"black_start:([0-9.]+) black_end:([0-9.]+)", bd)]
    manifest = {"duration": round(float(info["format"]["duration"]), 3), "fps": round(int(num) / int(den), 3),
                "width": info["streams"][0]["width"], "height": info["streams"][0]["height"], "black": black}
    (p / "work/manifest.json").write_text(json.dumps(manifest, indent=1))
    print(f"manifest: {manifest['duration']} s, {manifest['width']}x{manifest['height']}, black {black}")
    face = p / "work/public/face.mp4"
    if not face.exists():
        hw = "h264_videotoolbox" in subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
        enc = ["-c:v", "h264_videotoolbox", "-b:v", "24M"] if hw else ["-c:v", "libx264", "-preset", "medium", "-crf", "15"]
        thr = str(PROFILE["threads"])
        vf = (p / "work/grade.txt").read_text().strip() if (p / "work/grade.txt").exists() else GRADE
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", thr, "-filter_threads", thr, "-i", str(src), "-an", "-vf", vf,
            *enc, "-threads", thr, "-pix_fmt", "yuv420p", "-g", "15", str(face)])
        print(f"face plate: {face.relative_to(ROOT)}")
    return cmd_align(p)


def cmd_tighten(p: Path) -> int:
    sh([PY, str(ROOT / "scripts/tighten.py"), p.name])
    face = p / "work/public/face.mp4"
    if face.exists():
        face.unlink()
    return cmd_prep(p)


def cmd_align(p: Path, onsets: bool = False) -> int:
    sh([PY, str(ROOT / "scripts/align.py"), p.name] + (["--onsets"] if onsets else []))
    if onsets:
        return 0
    print(f"next: read work/script_check.md (flags only), then `reel.py words {p.name[-3:]} <regex>` to cue scenes")
    return 0


def cmd_words(p: Path, pattern: str | None, t0: float | None, t1: float | None) -> int:
    words = json.loads((p / "work/words.json").read_text())
    rx = re.compile(pattern, re.I) if pattern else None
    for w in words:
        if (rx and not rx.search(w["text"])) or (t0 is not None and w["start"] < t0) or (t1 is not None and w["start"] > t1):
            continue
        print(f"{w['i']:4d} {w['start']:8.2f} {w['text']}")
    return 0


def cmd_mix(p: Path) -> int:
    sh([PY, str(ROOT / "scripts/mix.py"), p.name])
    return 0


def cmd_render(p: Path, draft: bool, frames: str | None) -> int:
    work = p / "work"
    entry = work / "remotion/index.ts"
    partial = draft or frames
    out = work / ("draft.mp4" if partial else "video.mp4")
    # --gl=angle: GPU compositing (Metal on Apple Silicon). Drafts also use the hardware
    # encoder; finals keep x264 CRF 16 for quality (encoding is a small share of render time).
    cmd = ["npx", "remotion", "render", str(entry), "main", str(out), f"--public-dir={work / 'public'}", "--muted", "--log=error", f"--gl={os.environ.get('REEL_GL', 'angle')}"]  # CI (no GPU): REEL_GL=swangle
    cmd += ["--hardware-acceleration=if-possible"] if partial else ["--crf=16"]
    cmd.append(f"--concurrency={PROFILE['workers']}")
    if draft:
        cmd.append("--scale=0.5")
    if frames:
        cmd.append(f"--frames={frames}")
    sh(cmd, cwd=ROOT)
    if partial:
        print(f"draft: {out.relative_to(ROOT)}")
        return 0
    final = ROOT / "outputs" / p.name / "final.mp4"
    final.parent.mkdir(parents=True, exist_ok=True)
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", str(PROFILE["threads"]), "-i", str(out), "-i", str(work / "mix.wav"), "-map", "0:v", "-map", "1:a",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(final)])
    dur = float(json.loads((work / "manifest.json").read_text())["duration"])
    step = max(1.0, dur / 25)
    sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(final), "-vf", f"fps=1/{step:.3f},scale=216:384,tile=5x5", "-frames:v", "1",
        str(work / "sheet.jpg")])
    out.unlink()
    print(f"final: {final.relative_to(ROOT)}  sheet: {(work / 'sheet.jpg').relative_to(ROOT)}")
    return 0


CLEAN = ["source.mov", "public/face.mp4", "align", "mix.wav", "mixwork", "draft.mp4", "video.mp4", "sheet.jpg"]


def cmd_clean(p: Path) -> int:
    work = p / "work"
    freed = 0
    for rel in CLEAN:
        target = work / rel
        if target.is_dir() and not target.is_symlink():
            freed += sum(f.stat().st_size for f in target.rglob("*") if f.is_file())
            shutil.rmtree(target)
        elif target.is_file():
            freed += target.stat().st_size
            target.unlink()
    print(f"cleaned {p.name}: freed {freed / 1e6:.1f} MB (re-run `reel.py prep` + `mix` before another render)")
    return 0


def cmd_voice(p: Path) -> int:
    """AI voiceover → black 1080x1920 plate (work/assembled.mov) so prep/align/mix run unchanged."""
    tts_py = ROOT / ".venv-tts/bin/python"
    if not tts_py.exists():
        raise SystemExit("missing .venv-tts: uv venv --python 3.12 .venv-tts && VIRTUAL_ENV=.venv-tts uv pip install mlx-audio 'misaki[en]' soundfile")
    sh([str(tts_py), str(ROOT / "scripts/tts.py"), p.name], env={**GENTLE_ENV, "VIRTUAL_ENV": str(ROOT / ".venv-tts")})
    W, H = TOK["canvas"]["width"], TOK["canvas"]["height"]
    vo, out = p / "work/voiceover.wav", p / "work/assembled.mov"
    cfg = json.loads((p / "work/voice.json").read_text()) if (p / "work/voice.json").exists() else {}
    tail = cfg.get("tail")  # optional real on-camera clip after the narration: {"file": repo-relative path, "in": s, "out": s}
    if not tail:
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", f"color=c=black:s={W}x{H}:r={FPS}", "-i", str(vo),
            "-shortest", "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-pix_fmt", "yuv420p",
            "-ac", "2", "-c:a", "pcm_s16le", str(out)])
    else:
        a, b = tail["in"], tail["out"]
        graph = (f"[0:v]setsar=1,format=yuv420p[v0];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[a0];"
                 f"[2:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1,format=yuv420p[v1];"
                 f"[2:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,afade=t=in:d=0.01,afade=t=out:st={b - a - 0.05:.3f}:d=0.05[a1];"
                 "[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]")
        dur = float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(vo)], capture_output=True, text=True).stdout)
        sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-t", f"{dur:.3f}", "-i", f"color=c=black:s={W}x{H}:r={FPS}",
            "-i", str(vo), "-i", str(ROOT / tail["file"]), "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "fast", "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", str(out)])
        print(f"tail clip {tail['file']} {a}–{b} s appended at {dur:.2f} s")
    for stale in ("source.mov", "public/face.mp4", "words_source.json", "cuts.json"):
        (p / "work" / stale).unlink(missing_ok=True)
    print(f"voice plate → {out.relative_to(ROOT)}; next: reel.py prep {p.name[-3:]}")
    return 0


def cmd_status(p: Path) -> int:
    w = p / "work"
    steps = [("inputs", source(p) and (p / "input/script.md").exists(), "add input/talking_head.mp4 (or several clips + work/assemble.json → reel.py assemble, or no recording → reel.py voice) + script.md + brief.md"),
             ("prep", (w / "words.json").exists() and (w / "public/face.mp4").exists(), f"reel.py prep {p.name[-3:]}"),
             ("scenes", (w / "remotion/Video.tsx").exists() and "SCENES" in (w / "remotion/Video.tsx").read_text() if (w / "remotion/Video.tsx").exists() else False, "build scenes in work/remotion/"),
             ("mix", (w / "mix.wav").exists(), f"write work/sfx.json, then reel.py mix {p.name[-3:]}"),
             ("render", (ROOT / "outputs" / p.name / "final.mp4").exists(), f"reel.py render {p.name[-3:]}")]
    for name, ok, nxt in steps:
        print(f"{'✓' if ok else '·'} {name}")
    todo = next((nxt for _, ok, nxt in steps if not ok), "done — iterate on user feedback")
    print(f"next: {todo}")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", choices=["new", "voice", "assemble", "tighten", "prep", "align", "words", "mix", "render", "clean", "status"])
    ap.add_argument("video")
    ap.add_argument("pattern", nargs="?")
    ap.add_argument("--from", dest="t0", type=float)
    ap.add_argument("--to", dest="t1", type=float)
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--frames")
    ap.add_argument("--onsets", action="store_true")
    a = ap.parse_args()
    p = project(a.video)
    if a.command in {"voice", "assemble", "tighten", "prep", "align", "mix", "render"}:
        print(f"power profile: {PROFILE['name']} ({PROFILE['threads']} threads, {PROFILE['workers']} render workers, nice {PROFILE['nice']})", flush=True)
    if a.command != "new" and not p.exists():
        raise SystemExit(f"{p.name} does not exist — run reel.py new {a.video}")
    return {
        "new": lambda: cmd_new(p), "voice": lambda: cmd_voice(p), "assemble": lambda: cmd_assemble(p), "tighten": lambda: cmd_tighten(p), "prep": lambda: cmd_prep(p), "align": lambda: cmd_align(p, a.onsets),
        "words": lambda: cmd_words(p, a.pattern, a.t0, a.t1), "mix": lambda: cmd_mix(p),
        "render": lambda: cmd_render(p, a.draft, a.frames), "clean": lambda: cmd_clean(p), "status": lambda: cmd_status(p),
    }[a.command]()


if __name__ == "__main__":
    raise SystemExit(main())
