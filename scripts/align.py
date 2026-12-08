#!/usr/bin/env python3
"""Real word timings for a reel: python3 scripts/align.py NNN  (run with .venv/bin/python).

Writes projects/ks_NNN/work/{words.json, captions.ts, script_check.md}.

Wording = work/spoken.txt if present (the heard text), else the spoken lines of
input/script.md (headings and [VISUAL: …] notes stripped). Timing pipeline, built from
the video_009 lessons (ASR word times can be interpolated; long alignments collapse;
long spoken numbers land late):
  1. force-align the wording with stable-ts using Whisper medium AND large-v3 (MLX on the Apple GPU, else faster-whisper);
  2. merge per word: average when both agree, else the one not inside a measured pause;
  3. re-align every collapsed run (words ≤0.075 s apart) locally in a short window;
  4. pin each spoken number to large-v3 word timestamps in native word order (hi pass);
  5. snap the first word after each measured pause to the speech onset; keep order.
script_check.md lists only lines whose alignment confidence is low, next to what the
ASR heard there, so the agent can correct work/spoken.txt and rerun.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
THREADS = __import__("os").environ.get("REEL_THREADS", "6")  # set by reel.py power profile
MODELS = ("medium", "large-v3")
# Apple Silicon: MLX runs Whisper on the GPU (~7x faster transcription than CPU CTranslate2,
# and more accurate alignment on video_009). Elsewhere: faster-whisper on CPU/CUDA.
MLX_REPO = {"medium": "mlx-community/whisper-medium-mlx", "large-v3": "mlx-community/whisper-large-v3-mlx"}
try:
    import mlx_whisper  # noqa: F401
    USE_MLX = True
except ImportError:
    USE_MLX = False


def transcribe(path: Path, offset: float = 0.0) -> list[dict]:
    """large-v3 word timestamps in native word order (language hi), absolute seconds."""
    if USE_MLX:
        import mlx_whisper
        r = mlx_whisper.transcribe(str(path), path_or_hf_repo=MLX_REPO["large-v3"], language="hi",
                                   word_timestamps=True, condition_on_previous_text=False)
        return [{"text": w["word"].strip(), "start": round(offset + w["start"], 3), "end": round(offset + w["end"], 3)}
                for s in r["segments"] for w in s.get("words", [])]
    from faster_whisper import WhisperModel
    segs, _ = WhisperModel("large-v3", device="auto", compute_type="int8").transcribe(
        str(path), language="hi", word_timestamps=True, vad_filter=False, condition_on_previous_text=False)
    return [{"text": w.word.strip(), "start": round(offset + w.start, 3), "end": round(offset + w.end, 3)} for s in segs for w in s.words]


def project(value: str) -> Path:
    vid = value if value.startswith("ks_") else f"ks_{int(value):03d}"
    return ROOT / "projects" / vid


def source(p: Path) -> Path:
    for rel in ("work/source.mov", "work/assembled.mov"):  # tightened cut, then multi-clip merge (reel.py assemble)
        if (p / rel).exists():
            return p / rel
    for name in ("talking_head.mp4", "talking_head.MP4", "talking_head.mov", "talking_head.MOV"):
        if (p / "input" / name).exists():
            return p / "input" / name
    raise SystemExit(f"missing input/talking_head.* in {p}")


def spoken_text(p: Path) -> str:
    override = p / "work/spoken.txt"
    if override.exists():
        return " ".join(override.read_text().split())
    lines = []
    for line in (p / "input/script.md").read_text().splitlines():
        s = line.strip()
        if not s or s.startswith("#") or re.match(r"^\d+\.\s+[A-Z0-9 ?!&'’:\-/()]+$", s) or re.match(r"^\[.*\]$", s):
            continue
        s = re.sub(r"\[[^\]]*\]", " ", s)
        s = re.sub(r"[*_>`]", "", s)
        lines.append(s)
    return " ".join(" ".join(lines).split())


def silences(wav: Path) -> list[tuple[float, float]]:
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-threads", THREADS, "-i", str(wav), "-af", "silencedetect=n=-38dB:d=0.25", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    return list(zip(starts, ends))


def cut(src: Path, dst: Path, t0: float | None = None, dur: float | None = None) -> None:
    cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", THREADS, "-filter_threads", THREADS]
    if t0 is not None:
        cmd += ["-ss", f"{t0:.3f}", "-t", f"{dur:.3f}"]
    subprocess.run(cmd + ["-i", str(src), "-vn", "-ac", "1", "-ar", "16000", str(dst)], check=True)


def apply_onsets(work: Path, words: list[dict]) -> list[dict]:
    """work/onsets.json {"word index": start_s} — verified exceptions; fixed, neighbours clamped."""
    f = work / "onsets.json"
    if not f.exists():
        return words
    fixed = {int(k): float(v) for k, v in json.loads(f.read_text()).items() if not k.startswith("_")}
    for i, t in fixed.items():
        words[i]["start"] = round(t, 3)
        words[i]["pinned"] = True
    for i in sorted(fixed):
        j = i - 1
        while j >= 0 and j not in fixed and words[j]["start"] > words[j + 1]["start"] - 0.06:
            words[j]["start"] = round(words[j + 1]["start"] - 0.06, 3)
            j -= 1
        j = i + 1
        while j < len(words) and j not in fixed and words[j]["start"] < words[j - 1]["start"] + 0.06:
            words[j]["start"] = round(words[j - 1]["start"] + 0.06, 3)
            j += 1
    for i in range(len(words) - 1):
        words[i]["end"] = round(max(words[i]["start"] + 0.05, min(max(words[i]["end"], words[i]["start"] + 0.08), words[i + 1]["start"])), 3)
    return words


def write_outputs(work: Path, words: list[dict], heard: list[dict], in_pause) -> None:
    (work / "words.json").write_text(json.dumps(words, ensure_ascii=False, separators=(",", ":")))

    # captions.ts — one card per clause
    cards, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.?!,:]$", w["text"]) or len(cur) >= 12:
            cards.append(cur)
            cur = []
    if cur:
        cards.append(cur)
    lines = ["// Generated by scripts/align.py — real word onsets. Do not hand-edit; fix work/spoken.txt (wording) or work/onsets.json (timing) and rerun.",
             'import type { Caption } from "../../../src/reusable/KaraokeCaption";', "", "export const CAPTIONS: Caption[] = ["]
    for c in cards:
        ws = ", ".join(f'{{ text: {json.dumps(w["text"], ensure_ascii=False)}, start: {w["start"]:.3f}, end: {w["end"]:.3f} }}' for w in c)
        lines.append(f'  {{ start: {c[0]["start"]:.3f}, end: {c[-1]["end"]:.3f}, text: {json.dumps(" ".join(w["text"] for w in c), ensure_ascii=False)}, words: [{ws}] }},')
    (work / "captions.ts").write_text("\n".join(lines + ["];", ""]))

    if not heard:  # fast path keeps the existing script check
        return
    # script_check.md — low-confidence clauses vs what was heard there
    flagged: list[str] = []
    for c in cards:
        conf = sum(w.get("p", 1) for w in c) / len(c)
        if conf < 0.30:
            a, b = c[0]["start"], c[-1]["end"]
            near = " ".join(h["text"] for h in heard if a - 0.3 <= h["start"] <= b + 0.3)
            flagged.append(f"| {a:.1f}–{b:.1f} | {conf:.2f} | {' '.join(w['text'] for w in c)} | {near} |")
    report = ["# Script vs recording", "",
              "Low-confidence clauses only. If the recording differs, write the heard wording (Romanized) "
              "into work/spoken.txt (full spoken text) and rerun `reel.py align NNN`.", "",
              "| time | conf | script | heard (ASR, native script) |", "|---|---:|---|---|"] + (flagged or ["| — | — | no low-confidence clauses | — |"])
    (work / "script_check.md").write_text("\n".join(report) + "\n")
    work.joinpath("align/flagged.txt").write_text(str(len(flagged)))


def main() -> int:
    import stable_whisper

    p = project(sys.argv[1])
    work = p / "work"
    (work / "align").mkdir(parents=True, exist_ok=True)
    if "--onsets" in sys.argv:  # fast path: re-apply verified onsets, rebuild captions
        words = apply_onsets(work, json.loads((work / "words.json").read_text()))
        write_outputs(work, words, [], lambda w: False)
        print(f"onsets applied → words.json, captions.ts ({len(words)} words)")
        return 0
    wav = work / "align/voice16k.wav"
    cut(source(p), wav)
    sil = silences(wav)
    text = spoken_text(p)
    tokens = text.split()

    def in_pause(w: dict) -> bool:
        m = (w["start"] + w["end"]) / 2
        return any(a + 0.05 < m < b - 0.05 for a, b in sil)

    models = {n: (stable_whisper.load_mlx_whisper(MLX_REPO[n]) if USE_MLX else stable_whisper.load_faster_whisper(n, device="auto", compute_type="int8"))
              for n in MODELS}
    print(f"whisper backend: {'MLX (Apple GPU)' if USE_MLX else 'faster-whisper (CPU/CUDA)'}", flush=True)

    def align(audio: Path, words: list[str], offset: float = 0.0) -> dict[str, list[dict]]:
        res = {}
        for n, m in models.items():
            r = m.align(str(audio), " ".join(words), language="en", original_split=False)
            res[n] = [{"text": w.word.strip(), "start": round(offset + w.start, 3), "end": round(offset + w.end, 3),
                       "p": round(float(getattr(w, "probability", 1.0) or 0.0), 3)} for s in r.segments for w in s.words]
        return res

    full = align(wav, tokens)

    def repair(ws: list[dict]) -> list[dict] | None:
        """stable-ts can emit a duplicate word when the last words fail to align: keep the
        in-order subsequence that matches the tokens exactly, else give up on this model."""
        if len(ws) == len(tokens):
            return ws
        out, j = [], 0
        for w in ws:
            if j < len(tokens) and w["text"] == tokens[j]:
                out.append(w)
                j += 1
        return out if len(out) == len(tokens) else None

    counts = {n: len(v) for n, v in full.items()}
    full = {n: repair(v) for n, v in full.items()}
    good = [v for v in full.values() if v is not None]
    if not good:
        raise SystemExit(f"alignment word count mismatch: {list(counts.values())} vs {len(tokens)}")
    full = {n: (v if v is not None else good[0]) for n, v in full.items()}
    if any(c != len(tokens) for c in counts.values()):
        print(f"align: repaired word count {counts} -> {len(tokens)}", flush=True)

    def merge(A: list[dict], B: list[dict]) -> list[dict]:
        out = []
        for a, b in zip(A, B):
            sa, sb = in_pause(a), in_pause(b)
            if sa and not sb:
                w = dict(b)
            elif sb and not sa:
                w = dict(a)
            elif abs(a["start"] - b["start"]) <= 0.3:
                w = {"text": a["text"], "start": round((a["start"] + b["start"]) / 2, 3), "end": round((a["end"] + b["end"]) / 2, 3), "p": max(a["p"], b["p"])}
            else:
                w = dict(b if (b["end"] - b["start"]) > (a["end"] - a["start"]) else a)
            out.append(w)
        return out

    words = merge(full["medium"], full["large-v3"])

    # 3. collapsed runs → local re-alignment (4 words of context each side)
    tight = [i for i in range(1, len(words)) if words[i]["start"] - words[i - 1]["start"] <= 0.075]
    wins: list[list[int]] = []
    for i in tight:
        a, b = max(i - 5, 0), min(i + 4, len(words) - 1)
        if wins and a <= wins[-1][1]:
            wins[-1][1] = max(wins[-1][1], b)
        else:
            wins.append([a, b])
    for k, (a, b) in enumerate(wins):
        t0 = max(0.0, words[a]["start"] - 0.35)
        t1 = words[b]["end"] + 0.35
        clip = work / f"align/w{k}.wav"
        cut(source(p), clip, t0, t1 - t0)
        loc = align(clip, tokens[a:b + 1], t0)
        if all(len(v) == b - a + 1 for v in loc.values()):
            words[a:b + 1] = merge(loc["medium"], loc["large-v3"])
        clip.unlink(missing_ok=True)

    # 4. spoken numbers ← large-v3 word timestamps in native word order
    heard = transcribe(wav)
    # local transcription around each spoken number (full-file timestamps are too coarse)
    lead_of = lambda txt: re.sub(r"[^\d]", "", txt.split(".")[0].replace(",", ""))  # noqa: E731
    nums = [w for w in words if lead_of(w["text"])]
    groups: list[list[dict]] = []
    for w in nums:
        if groups and w["start"] - groups[-1][-1]["start"] < 4.0:
            groups[-1].append(w)
        else:
            groups.append([w])
    for g in groups:
        t0 = max(0.0, g[0]["start"] - 4.0)
        t1 = g[-1]["start"] + 3.5
        clip = work / "align/num.wav"
        cut(source(p), clip, t0, t1 - t0)
        local = [h for h in transcribe(clip, t0) if re.search(r"\d", h["text"])]
        for w in g:
            cands = [h for h in local if lead_of(h["text"]) == lead_of(w["text"])]
            if cands:
                best = min(cands, key=lambda h: abs(h["start"] - w["start"]))
                if abs(best["start"] - w["start"]) < 3.5:
                    w["start"] = best["start"]
                    w["pinned"] = True
                    local.remove(best)
        clip.unlink(missing_ok=True)

    # 5. speech segments: measured pauses split the audio; the ASR shows which segments hold
    #    speech. Words are assigned, in order, to the segment nearest their aligned time
    #    (dynamic programming) without leaving a heard segment empty; then each word is
    #    clamped into its segment and the FIRST word of a segment starts at its onset
    #    (fixes words placed a pause early/late and long numbers whose timestamp lags).
    dur_total = float(len(open(wav, "rb").read()) - 44) / 32000.0
    edges = [0.0] + [x for ab in sil for x in ab] + [dur_total]
    segs = [(edges[k], edges[k + 1]) for k in range(0, len(edges) - 1, 2) if edges[k + 1] - edges[k] >= 0.12]
    heard_seg = {k for k, (x0, x1) in enumerate(segs) if any(x0 - 0.05 <= h["start"] <= x1 for h in heard)}
    K, N, SKIP = len(segs), len(words), 1.5
    dist = lambda t, k: 0.0 if segs[k][0] <= t <= segs[k][1] else min(abs(t - segs[k][0]), abs(t - segs[k][1]))  # noqa: E731
    skipped = lambda k0, k1: SKIP * sum(1 for j in range(k0 + 1, k1) if j in heard_seg)  # noqa: E731
    INF = float("inf")
    cost = [[INF] * K for _ in range(N)]
    back = [[0] * K for _ in range(N)]
    for k in range(K):
        cost[0][k] = dist(words[0]["start"], k) + skipped(-1, k)
    for i in range(1, N):
        best, arg = INF, 0
        for k in range(K):  # running min over k' ≤ k with skip penalties
            cand = min(((cost[i - 1][kp] + skipped(kp, k), kp) for kp in range(max(0, k - 6), k + 1)), default=(INF, 0))
            cost[i][k], back[i][k] = cand[0] + dist(words[i]["start"], k), cand[1]
    k = min(range(K), key=lambda kk: cost[N - 1][kk])
    seg_of = [0] * N
    for i in range(N - 1, -1, -1):
        seg_of[i] = k
        k = back[i][k]
    for i, w in enumerate(words):
        x0, x1 = segs[seg_of[i]]
        first = i == 0 or seg_of[i - 1] != seg_of[i]
        if first:
            w["start"] = round(x0 + 0.02, 3)
        else:
            w["start"] = round(min(max(w["start"], x0 + 0.02), x1 - 0.06), 3)
    # order: pinned words are fixed; clamp neighbours around them, then a forward pass
    fixed = {i for i, w in enumerate(words) if w.get("pinned")}
    for i in sorted(fixed):
        j = i - 1
        while j >= 0 and j not in fixed and words[j]["start"] > words[j + 1]["start"] - 0.06:
            words[j]["start"] = round(words[j + 1]["start"] - 0.06, 3)
            j -= 1
    for i, w in enumerate(words):
        if i and w["start"] < words[i - 1]["start"] + 0.06:
            w["start"] = round(words[i - 1]["start"] + 0.06, 3)
        w["end"] = max(w["end"], round(w["start"] + 0.08, 3))
    for i in range(len(words) - 1):
        words[i]["end"] = round(max(words[i]["start"] + 0.05, min(words[i]["end"], words[i + 1]["start"])), 3)
    for i, (w, t) in enumerate(zip(words, tokens)):
        w["text"] = t
        w["i"] = i

    words = apply_onsets(work, words)
    write_outputs(work, words, heard, in_pause)
    pinned = sum(1 for w in words if w.get("pinned"))
    inside = sum(1 for w in words if in_pause(w))
    print(f"words {len(words)} · re-aligned windows {len(wins)} · numbers pinned {pinned} · words in pauses {inside} · flagged clauses {(work / 'align/flagged.txt').read_text()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
