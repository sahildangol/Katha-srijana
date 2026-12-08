#!/usr/bin/env python3
"""Tighten pacing: python3 scripts/tighten.py NNN  (reel.py tighten NNN runs this, then prep).

Shortens dead air between spoken phrases. input/ is never touched: the tightened cut goes
to work/source.mov (video + PCM audio), which reel.py / align.py / mix.py then prefer.

Uses the ORIGINAL-timeline word onsets (work/words_source.json, copied from words.json on
first run) and measured silences, so only true silence is removed — never a word tail.
work/tighten.json (optional): {"keep": 0.6, "min": 0.9, "lead": 0.38, "tail": 0.8, "start": 0, "end": null,
  "holds": [[original_time_of_reveal_word, keep_s], …]}   holds keep a longer suspense pause;
  start/end drop a warm-up or outro (original seconds; words outside must be absent from spoken.txt).
  "protect": [[a, b], …] = original-timeline ranges (e.g. on-camera parts) whose pauses are never shortened,
  so the face footage has no jump cuts; the lead-in and tail trims still apply.
  "segments": [[a, b], …] = explicit edit list (original seconds kept, in order) — story edits: keeps every
  natural pause and only drops what you list out (repeats, false starts); all pause logic is skipped.
Writes work/cuts.json {"segments": [[a, b], …] original seconds kept, "duration": new_s};
episode code maps authored (original-timeline) cue times through it.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
THREADS = __import__("os").environ.get("REEL_THREADS", "6")


def project(value: str) -> Path:
    vid = value if value.startswith("ks_") else f"ks_{int(value):03d}"
    return ROOT / "projects" / vid


def original(p: Path) -> Path:
    if (p / "work/assembled.mov").exists():  # multi-clip merge (reel.py assemble) is the original
        return p / "work/assembled.mov"
    for name in ("talking_head.mp4", "talking_head.MP4", "talking_head.mov", "talking_head.MOV"):
        if (p / "input" / name).exists():
            return p / "input" / name
    raise SystemExit("missing input/talking_head.*")


def silences(src: Path) -> list[tuple[float, float]]:
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-threads", THREADS, "-i", str(src), "-vn", "-af", "silencedetect=n=-38dB:d=0.18", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return list(zip([float(x) for x in re.findall(r"silence_start: (-?[0-9.]+)", err)], [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", err)]))


def main() -> int:
    p = project(sys.argv[1])
    work = p / "work"
    src = original(p)
    ws_path = work / "words_source.json"
    if not ws_path.exists():
        shutil.copy(work / "words.json", ws_path)
    words = json.loads(ws_path.read_text())
    cfg = {"keep": 0.6, "min": 0.9, "lead": 0.38, "tail": 0.8, "start": 0.0, "end": None, "holds": [], "protect": []}  # natural pace: trim only long pauses
    if (work / "tighten.json").exists():
        cfg.update(json.loads((work / "tighten.json").read_text()))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)], capture_output=True, text=True).stdout)
    sil = silences(src)
    margin = 0.05

    def removable(g0: float, g1: float, keep: float) -> tuple[float, float] | None:
        """Centered cut inside the largest measured silence of gap [g0, g1]."""
        best = None
        for a, b in sil:
            s0, s1 = max(a, g0) + margin, min(b, g1) - margin
            if s1 - s0 > 0.05 and (best is None or s1 - s0 > best[1] - best[0]):
                best = (s0, s1)
        if not best:
            return None
        need = (g1 - g0) - keep
        length = min(need, best[1] - best[0])
        if length < 0.06:
            return None
        mid = (best[0] + best[1]) / 2
        return (mid - length / 2, mid + length / 2)

    cuts: list[tuple[float, float]] = []
    if cfg["start"] > 0:  # explicit warm-up trim: keep `lead` before the first word
        cuts.append((0.0, min(cfg["start"], words[0]["start"] - cfg["lead"])))
    elif words[0]["start"] > cfg["lead"] + 0.06:
        r = removable(0.0, words[0]["start"], cfg["lead"])
        if r:
            cuts.append((0.0, r[1]) if r[0] < 0.2 else r)
    for a, b in zip(words, words[1:]):
        g0, g1 = a["end"], b["start"]
        if g1 - g0 < cfg["min"]:
            continue
        if any(p0 <= g1 and g0 <= p1 for p0, p1 in cfg["protect"]):
            continue
        keep = next((k for t, k in cfg["holds"] if abs(t - g1) <= 0.35), cfg["keep"])
        r = removable(g0, g1, keep)
        if r:
            cuts.append(r)
    if cfg["end"] is not None:
        cuts.append((max(cfg["end"], words[-1]["end"] + 0.05), dur))
    elif dur - words[-1]["end"] > cfg["tail"] + 0.1:
        cuts.append((words[-1]["end"] + cfg["tail"], dur))

    segs, t = [], 0.0
    if cfg.get("segments"):
        cuts = []
        segs = [(round(a, 3), round(b, 3)) for a, b in cfg["segments"]]
        t = dur
    for a, b in sorted(cuts):
        if a - t > 0.04:
            segs.append((round(t, 3), round(a, 3)))
        t = b
    if dur - t > 0.04 and not cfg.get("segments"):
        segs.append((round(t, 3), round(dur, 3)))
    new_dur = sum(b - a for a, b in segs)

    fade = 0.008
    parts, labels = [], []
    for i, (a, b) in enumerate(segs):
        parts.append(f"[0:v]trim=start={a}:end={b},setpts=PTS-STARTPTS[v{i}];"
                     f"[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,afade=t=in:d={fade},afade=t=out:st={max(0, b - a - fade):.3f}:d={fade}[a{i}];")
        labels.append(f"[v{i}][a{i}]")
    graph = "".join(parts) + "".join(labels) + f"concat=n={len(segs)}:v=1:a=1[v][a]"
    gfile = work / "tighten_graph.txt"
    gfile.write_text(graph)
    hw = "h264_videotoolbox" in subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
    enc = ["-c:v", "h264_videotoolbox", "-b:v", "30M"] if hw else ["-c:v", "libx264", "-preset", "medium", "-crf", "14"]
    out = work / "source.mov"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", THREADS, "-i", str(src), "-/filter_complex", str(gfile),
                    "-map", "[v]", "-map", "[a]", *enc, "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "pcm_s16le", "-ar", "48000", str(out)], check=True)
    gfile.unlink()
    (work / "cuts.json").write_text(json.dumps({"segments": segs, "duration": round(new_dur, 3), "source": src.name}, indent=1))
    print(f"tighten: {dur:.1f} s → {new_dur:.1f} s ({len(cuts)} pauses shortened) → {out.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
