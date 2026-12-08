#!/usr/bin/env python3
"""Double-check disputed words against the recording.

Extracts a short clip and transcribes it twice (auto language and English) so
the agent can compare content words. If the two passes disagree, ask the user
or run a third model; do not guess from the draft script.

Usage:
  .venv/bin/python scripts/verify_clip.py input/talking_head.mp4 7.0 3.5
"""
from __future__ import annotations

import argparse
import subprocess
import tempfile
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("start", type=float)
    parser.add_argument("duration", type=float, default=3.0, nargs="?")
    parser.add_argument("--model", default="small")
    args = parser.parse_args()

    from faster_whisper import WhisperModel

    with tempfile.TemporaryDirectory() as tmp:
        clip = Path(tmp) / "clip.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", str(args.start), "-t", str(args.duration), "-i", str(args.input), "-vn", "-ac", "1", "-ar", "16000", str(clip)],
            check=True,
        )
        model = WhisperModel(args.model, device="cpu", compute_type="int8")
        for language in (None, "en"):
            segments, _ = model.transcribe(
                str(clip),
                language=language,
                vad_filter=False,
                word_timestamps=True,
                beam_size=5,
                temperature=0,
            )
            label = language or "auto"
            print(f"\n[{label}]")
            for segment in segments:
                print(f"  {args.start + segment.start:6.2f}-{args.start + segment.end:6.2f}  {segment.text.strip()}")
                if segment.words:
                    print("    " + " | ".join(f"{w.word.strip()}:{args.start + w.start:.2f}" for w in segment.words))
    print("\nIf the passes disagree on a content word or its order, ask the user; do not trust the draft script.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
