"""Synthesise Kathmandu street sounds for traffic reels (in-house, no attribution).

Writes to assets/audio/sfx/, each peak-levelled to -3.1 dBFS, 48 kHz stereo:
  whistle.wav       traffic-police pea whistle, two short blasts (0.9 s)
  scooter_peep.wav  thin scooter horn "peep-peep" (0.45 s)
  traffic_bed.wav   12 s jam ambience: engine rumble + scattered distant horns (loop-safe edges)
  ghanti.wav        small temple bell strike, long ring (3.2 s)
  scratch.wav       comedy record scratch for a freeze-frame (0.42 s)

Run: python3 scripts/generators/generate_kathmandu_sfx.py
"""
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
OUT = Path(__file__).resolve().parents[2] / "assets/audio/sfx"
rng = np.random.default_rng(2074)


def t_axis(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def env(n: int, a: float, r: float) -> np.ndarray:
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    e[n - nr:] *= np.linspace(1, 0, nr)
    return e


def band(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    return sosfilt(butter(4, [lo, hi], btype="band", fs=SR, output="sos"), x)


def lowpass(x: np.ndarray, hi: float) -> np.ndarray:
    return sosfilt(butter(4, hi, btype="low", fs=SR, output="sos"), x)


def save(name: str, mono: np.ndarray, width: float = 0.0) -> None:
    left = mono
    right = np.roll(mono, int(width * SR)) if width else mono
    st = np.stack([left, right], axis=1)
    st = st / np.max(np.abs(st)) * 10 ** (-3.1 / 20)
    wavfile.write(OUT / name, SR, (st * 32767).astype(np.int16))
    print("wrote", name, f"{len(mono) / SR:.2f}s")


def whistle_blast(dur: float) -> np.ndarray:
    t = t_axis(dur)
    # Pea whistle: ~2.9 kHz tone warbled by the pea at ~28 Hz, plus breath noise.
    warble = 1 + 0.035 * np.sin(2 * np.pi * 28 * t)
    phase = 2 * np.pi * np.cumsum(2900 * warble) / SR
    am = 0.75 + 0.25 * np.sin(2 * np.pi * 28 * t + 1.0)
    tone = np.sin(phase) + 0.25 * np.sin(2 * phase)
    breath = band(rng.standard_normal(len(t)), 2200, 4200) * 0.18
    return (tone * am + breath) * env(len(t), 0.015, 0.05)


def whistle() -> np.ndarray:
    a = whistle_blast(0.32)
    gap = np.zeros(int(0.08 * SR))
    b = whistle_blast(0.45)
    return np.concatenate([a, gap, b, np.zeros(int(0.05 * SR))])


def peep(dur: float, f1: float = 620, f2: float = 780) -> np.ndarray:
    t = t_axis(dur)
    sq = np.sign(np.sin(2 * np.pi * f1 * t)) + 0.8 * np.sign(np.sin(2 * np.pi * f2 * t))
    return lowpass(sq, 3500) * env(len(t), 0.008, 0.03)


def scooter_peep() -> np.ndarray:
    return np.concatenate([peep(0.16), np.zeros(int(0.07 * SR)), peep(0.2), np.zeros(int(0.02 * SR))])


def car_horn(dur: float, f1: float, f2: float) -> np.ndarray:
    t = t_axis(dur)
    x = np.sin(2 * np.pi * f1 * t) + np.sin(2 * np.pi * f2 * t)
    x = np.tanh(2.5 * x)  # brassy saturation
    return lowpass(x, 2800) * env(len(t), 0.02, 0.06)


def traffic_bed(dur: float = 12.0) -> np.ndarray:
    n = int(dur * SR)
    t = t_axis(dur)
    # Idling engines: low brown-ish rumble with slow swells, plus a two-stroke putter.
    rumble = lowpass(np.cumsum(rng.standard_normal(n)), 180)
    rumble = rumble / np.max(np.abs(rumble))
    rumble *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * t)
    putter = band(rng.standard_normal(n), 60, 400) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 23 * t))) * 0.25
    hiss = band(rng.standard_normal(n), 800, 5000) * 0.03
    bed = rumble * 0.6 + putter + hiss
    # Scattered distant horns (cars, micros, scooters), kept 1 s clear of the edges for looping.
    for _ in range(9):
        at = rng.uniform(1.0, dur - 1.6)
        kind = rng.integers(3)
        if kind == 0:
            s = car_horn(rng.uniform(0.25, 0.6), rng.uniform(380, 440), rng.uniform(480, 540))
        elif kind == 1:
            s = car_horn(rng.uniform(0.4, 0.8), rng.uniform(300, 340), rng.uniform(390, 420))
        else:
            s = peep(rng.uniform(0.12, 0.2), rng.uniform(560, 680), rng.uniform(720, 840))
        s = lowpass(s, 1800) * rng.uniform(0.12, 0.3)  # distance
        i = int(at * SR)
        bed[i:i + len(s)] += s
    return bed * env(n, 0.6, 0.6)


def ghanti(dur: float = 3.2) -> np.ndarray:
    t = t_axis(dur)
    base = 1180.0
    # Inharmonic bell partials, each with its own decay; slight beating for shimmer.
    partials = [(0.5, 1.0, 1.4), (1.0, 0.9, 2.2), (1.19, 0.5, 1.6), (1.56, 0.45, 1.2), (2.0, 0.35, 0.9), (2.74, 0.2, 0.6), (3.76, 0.12, 0.4)]
    x = np.zeros_like(t)
    for ratio, amp, decay in partials:
        f = base * ratio
        x += amp * np.exp(-t / decay) * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * (f + 1.7) * t))
    strike = band(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t / 0.006) * 0.6
    return (x + strike) * env(len(t), 0.001, 0.3)


def scratch(dur: float = 0.42) -> np.ndarray:
    t = t_axis(dur)
    # Back-and-forth vinyl scratch: a noisy tone whose pitch swoops up then down, gated by the hand motion.
    sweep = np.where(t < 0.16, 300 + 2600 * np.clip(t / 0.16, 0, 1) ** 1.5, 2900 - 2500 * np.clip((t - 0.16) / (dur - 0.16), 0, 1) ** 0.8)
    phase = 2 * np.pi * np.cumsum(sweep) / SR
    grit = band(rng.standard_normal(len(t)), 500, 6000)
    x = np.sin(phase) * 0.6 + np.sin(2.01 * phase) * 0.25 + grit * 0.35 * np.abs(np.sin(phase * 0.5))
    gate = np.clip(np.sin(np.pi * t / 0.16), 0, 1) ** 0.5 * (t < 0.16) + (t >= 0.17) * np.exp(-(t - 0.17) / 0.18)
    return lowpass(x * gate, 7000) * env(len(t), 0.004, 0.06)


if __name__ == "__main__":
    save("whistle.wav", whistle())
    save("scooter_peep.wav", scooter_peep())
    save("traffic_bed.wav", traffic_bed(), width=0.011)
    save("ghanti.wav", ghanti(), width=0.004)
    save("scratch.wav", scratch())
