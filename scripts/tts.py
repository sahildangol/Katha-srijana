#!/usr/bin/env python3
"""AI voiceover: projects/ks_NNN/input/script.md → work/voiceover.wav (48 kHz mono).

Run through `reel.py voice NNN` (uses the .venv-tts Python 3.12 env). Spoken lines are the same ones
align.py reads: headings, numbered titles and [VISUAL: …] notes are dropped. Each `##` section is
voiced separately and joined with a short breath so section changes land on a pause.

Text: work/tts_script.txt when present (e.g. Devanagari for Nepali; paragraphs split on blank lines = sections),
else the spoken lines of input/script.md.
Engine: Kokoro-82M locally on Metal via mlx-audio (Apache-2.0, free, commercial use OK). Voices: af_heart,
af_bella, am_adam, am_michael (lang "a", US) · bf_emma, bm_george (lang "b", UK) · hf_alpha, hm_omega (lang "h", Hindi).
Optional work/voice.json: {"voice": "af_heart", "lang": "a", "speed": 1.0, "tempo": 1.0, "gap": 0.45}.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
SR = 48000




def paragraphs(path: Path) -> list[str]:
    return [" ".join(b.split()) for b in re.split(r"\n\s*\n", path.read_text()) if b.strip()]


def sections(script: Path) -> list[str]:
    out, cur = [], []
    for line in script.read_text().splitlines():
        s = line.strip()
        if s.startswith("#"):
            if cur:
                out.append(" ".join(cur))
            cur = []
            continue
        if not s or re.match(r"^\d+\.\s+[A-Z0-9 ?!&'’:\-/()]+$", s) or re.match(r"^\[.*\]$", s):
            continue
        s = re.sub(r"\[[^\]]*\]", " ", s)
        cur.append(re.sub(r"[*_>`]", "", s))
    if cur:
        out.append(" ".join(cur))
    return [" ".join(x.split()) for x in out if x.strip()]


def resample(audio: np.ndarray, sr: int) -> np.ndarray:
    if sr == SR:
        return audio
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(src, audio, sr)
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", f"aresample={SR}",
                        "-ac", "1", str(dst)], check=True)
        return sf.read(dst, dtype="float32")[0]


def kokoro(texts: list[str], cfg: dict) -> list[np.ndarray]:
    try:
        from mlx_audio.tts.utils import load_model
    except ImportError:  # Linux / CI: the same Kokoro-82M weights via the PyTorch `kokoro` package
        return kokoro_torch(texts, cfg)

    model = load_model(cfg.get("model", "prince-canuma/Kokoro-82M"))
    clips = []
    for text in texts:
        parts = [np.array(r.audio, dtype=np.float32) for r in model.generate(
            text=text, voice=cfg.get("voice", "af_heart"), speed=cfg.get("speed", 1.0), lang_code=cfg.get("lang", "a"))]
        clips.append(resample(np.concatenate(parts), model.sample_rate))
    return clips








def kokoro_torch(texts: list[str], cfg: dict) -> list[np.ndarray]:
    from kokoro import KPipeline

    pipe = KPipeline(lang_code=cfg.get("lang", "a"), repo_id="hexgrad/Kokoro-82M")
    clips = []
    for text in texts:
        parts = [np.asarray(audio, dtype=np.float32) for _, _, audio in pipe(text, voice=cfg.get("voice", "af_heart"), speed=cfg.get("speed", 1.0))]
        clips.append(resample(np.concatenate(parts), 24000))
    return clips


def tempo(audio: np.ndarray, factor: float) -> np.ndarray:
    """Pitch-preserving speed change (ffmpeg atempo); voice.json "tempo", e.g. 1.1 = 10 % faster."""
    if abs(factor - 1) < 1e-3:
        return audio
    with tempfile.TemporaryDirectory() as d:
        src, dst = Path(d) / "a.wav", Path(d) / "b.wav"
        sf.write(src, audio, SR)
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-af", f"atempo={factor}",
                        str(dst)], check=True)
        return sf.read(dst, dtype="float32")[0]




def main() -> int:
    p = ROOT / "projects" / (sys.argv[1] if sys.argv[1].startswith("ks_") else f"ks_{int(sys.argv[1]):03d}")
    cfg_path = p / "work/voice.json"
    cfg = json.loads(cfg_path.read_text()) if cfg_path.exists() else {}
    tts_txt = p / "work/tts_script.txt"
    texts = paragraphs(tts_txt) if tts_txt.exists() else sections(p / "input/script.md")
    clips = kokoro(texts, cfg)
    clips = [tempo(c, cfg.get("tempo", 1.0)) for c in clips]
    gap = np.zeros(int(SR * cfg.get("gap", 0.45)), dtype=np.float32)
    lead = np.zeros(int(SR * 0.25), dtype=np.float32)
    joined = [lead]
    for c in clips:
        joined += [c.astype(np.float32), gap]
    audio = np.concatenate(joined)
    audio *= 0.89 / max(1e-6, float(np.abs(audio).max()))  # peak -1 dBFS; mix.py owns loudness
    out = p / "work/voiceover.wav"
    sf.write(out, audio, SR, subtype="PCM_24")
    print(f"voice: kokoro {cfg.get('voice', 'af_heart')} · {len(texts)} sections · "
          f"{len(audio) / SR:.2f} s → {out.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
