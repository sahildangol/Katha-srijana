"""
NEPSE FILES - premium cinematic series intro (standalone, single file)

Candles print onto a dark emerald financial terminal: higher highs, higher lows,
accelerating with tactile mechanical ticks until the hero candle punches the breakout
resistance line. At the peak, a diamond anamorphic starburst flare ignites, and the music
drops into a suspense vacuum. The hero candle glides into centre stage with an organic
banking arc, seamlessly blooming into an archival dossier folder. Nested inside, an inner
confidential document sheet peeks out as the front cover unfolds with realistic paper
depth, creased spine, and double gold hairline borders. A 3D scalloped coin-milled gold
wax seal stamps onto the cover as an ethereal diagonal sheen glints across the cardstock.
The series title, tagline, tilted gold EP badge, and episode title resolve with crisp
typography, followed by a serene reading hold with gentle floating dust particles and
subpixel camera push-in.

Output : 1080x1920 (9:16), 30 fps, 5.4 s.
Needs  : Pillow, numpy, ffmpeg.

Command line:
    python nepse_files_intro.py intro.mp4 --ep 3 --title "Support ra resistance"
    python nepse_files_intro.py preview.png --ep 3 --title "..." --at 3.8   # single frame
    python nepse_files_intro.py mix.wav --audio-only                        # sound bed only

From python:
    from nepse_files_intro import Intro, DURATION
    intro = Intro(ep=3, title="Support ra resistance")
    img = intro.frame(t)          # PIL RGB image, t in seconds, 0 <= t <= DURATION
"""
import argparse
import functools
import math
import re
import subprocess
import tempfile
import wave
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

# --------------------------------------------------------------------------- settings
W, H, FPS = 1080, 1920, 30
DURATION = 5.4
SS = 2                                        # supersampling for crisp anti-aliasing
SR = 48000                                    # audio sample rate

ROOT = Path(__file__).resolve().parents[3]
SFX_DIR = ROOT / "assets" / "audio" / "sfx"
MUSIC_DIR = ROOT / "assets" / "audio" / "music"

# Palette: deep atmospheric emerald obsidian, luminous mint, luxury metallic gold, warm Manila kraft
BG_TOP = (16, 48, 34)
BG_BOTTOM = (4, 14, 10)
GRID_LINE = (55, 128, 92)

UP_CANDLE = (72, 255, 160)
UP_GLOW = (190, 255, 224)
DOWN_CANDLE = (255, 105, 98)
DOWN_GLOW = (255, 185, 180)
HERO_MINT = (110, 255, 185)

GOLD_BRIGHT = (255, 238, 170)
GOLD_MID = (212, 175, 55)                     # #D4AF37
GOLD_DARK = (130, 92, 16)                     # #825C10
GOLD_DEEP = (70, 48, 8)
PRINT_GOLD = (205, 165, 62)

# Warm Authentic Manila Kraft Cardstock Palette
MANILA_TOP = (244, 222, 172)                  # #F4DEA8 rich warm honey kraft
MANILA_BOT = (218, 180, 122)                  # #DAB47A deep golden amber
MANILA_BACK = (208, 170, 112)
MANILA_TAB = (222, 186, 128)
STAMP_RED = (196, 38, 28)                     # Crimson red archival rubber stamp
PAPER_DOC = (255, 255, 255)                   # Crisp inner confidential document
INK_CHARCOAL = (20, 26, 22)                   # #141A16 deep charcoal ink
INK_MUTED = (85, 115, 98)
WHITE = (255, 255, 255)
SOFT_MINT = (185, 235, 210)

# Fonts
FONT_PATHS = {
    "bold": [
        ROOT / "brand" / "typography" / "Poppins-Bold.ttf",
        Path("Poppins-Bold.ttf"),
        Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf"),
        Path("DejaVuSans-Bold.ttf"),
    ],
    "medium": [
        ROOT / "brand" / "typography" / "Poppins-Medium.ttf",
        Path("Poppins-Medium.ttf"),
        Path("/System/Library/Fonts/Supplemental/Arial.ttf"),
        Path("DejaVuSans.ttf"),
    ],
}
custom_font = None

# 11 Candlesticks: higher highs, higher lows; the 11th is the hero breakout
CANDLES = [
    (0.06, 0.12, 0.15, 0.04),
    (0.12, 0.09, 0.14, 0.07),
    (0.09, 0.20, 0.23, 0.08),
    (0.20, 0.17, 0.22, 0.15),
    (0.17, 0.28, 0.31, 0.16),
    (0.28, 0.36, 0.39, 0.26),
    (0.36, 0.32, 0.38, 0.30),
    (0.32, 0.46, 0.49, 0.31),
    (0.46, 0.56, 0.59, 0.44),
    (0.56, 0.66, 0.70, 0.54),
    (0.66, 0.83, 0.87, 0.62),                 # hero candle
]
CX0, PITCH, CW = 148, 72, 44
PLOT = (124, 546, 956, 1460)
PRICE_Y = lambda v: 1420 - v * 870
STAGE = (540, 710)
FOLDER = (248, 480, 832, 940)                 # 584 x 460 Manila dossier folder

# Timeline (seconds) - structured for silky continuous transitions
T_IN = (0.00, 0.35)                           # system boot, atmospheric grid fades in
T_POP = (0.30, 1.38)                          # 10 candles print with accelerating rhythm
T_HERO = 1.44                                 # hero candle charges up
T_PEAK = 1.62                                 # breakout peak: starburst flare & suspense vacuum
T_CHART_OUT = (1.68, 2.12)                    # chart grid dissolves, isolating hero
T_FLY = (1.88, 2.48)                          # hero sweeps toward centre in organic banking arc
T_MORPH = (2.42, 2.98)                        # kinetic momentum seamlessly blooms into dossier
T_LAND = 2.96                                 # physical landing impact with elastic settle
T_SEAL = 3.04                                 # 3D gold wax seal stamps top-right
T_NAME = (3.12, 3.48)                         # "NEPSE FILES" stamps in rich charcoal ink
T_SHEEN = (3.14, 3.54)                        # diagonal specular sheen glints across cardstock
T_STAMP = (3.24, 3.52)                        # Crimson red rubber stamp slams down
T_TAG = (3.38, 3.72)                          # tagline with gold divider rules & diamond pips
T_BADGE = (3.62, 3.96)                        # "EP 03" tilted gold pill badge stamps down
T_TITLE = (3.82, 4.18)                        # episode title reveals with crisp typography
T_FADE = (5.05, 5.40)                         # smooth cinematic fade to black

# Atmospheric floating bokeh dust particles
PARTICLES = [
    {"x": 140 + 40 * i, "y": 380 + 52 * ((i * 7 + 3) % 23), "r": 1.8 + 1.6 * (i % 3),
     "speed": 10.0 + (i % 5) * 4.2, "drift": 16.0 * math.sin(i * 1.3), "phase": i * 0.72,
     "alpha": 0.22 + 0.32 * ((i * 3 % 7) / 7.0)}
    for i in range(22)
]


@dataclass
class Intro:
    name: str = "NEPSE FILES"
    tagline: str = "Every price has a story"
    ep: int = 1
    title: str = ""
    label: str = "NEPSE · DAILY"

    def frame(self, t):
        return render_frame(t, self)


# --------------------------------------------------------------------------- math & easing
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def lerp(a, b, k): return a + (b - a) * k
def prog(t, span): return clamp((t - span[0]) / (span[1] - span[0]))
def ease_out(x): return 1.0 - (1.0 - clamp(x)) ** 3
def ease_io(x):
    k = clamp(x)
    return k * k * (3.0 - 2.0 * k)
def ease_quintic(x):
    k = clamp(x)
    return 6.0 * (k ** 5) - 15.0 * (k ** 4) + 10.0 * (k ** 3)
def ease_back(x, s=1.75):
    k = clamp(x) - 1.0
    return 1.0 + (s + 1.0) * k ** 3 + s * k ** 2
def px(v): return int(round(v * SS))


@functools.lru_cache(None)
def font(size, weight="bold"):
    if weight == "bold" and custom_font:
        try:
            return ImageFont.truetype(custom_font, int(size * SS))
        except OSError:
            pass
    for path in FONT_PATHS.get(weight, FONT_PATHS["bold"]):
        try:
            return ImageFont.truetype(str(path), int(size * SS))
        except OSError:
            continue
    return ImageFont.load_default(int(size * SS))


def text_width(s, size, weight="bold"):
    return font(size, weight).getlength(s) / SS


def split_name(name):
    words = name.split()
    if len(words) < 2:
        return [name]
    i = min(range(1, len(words)), key=lambda k: abs(len(" ".join(words[:k])) - len(" ".join(words[k:]))))
    return [" ".join(words[:i]), " ".join(words[i:])]


def wrap(text_str, max_w, size, max_lines=2, weight="bold"):
    while True:
        lines, cur = [], ""
        for word in text_str.split():
            nxt = f"{cur} {word}".strip()
            if text_width(nxt, size, weight) <= max_w or not cur:
                cur = nxt
            else:
                lines.append(cur)
                cur = word
        lines.append(cur)
        if len(lines) <= max_lines or size < 28:
            return lines, size
        size -= 4


# --------------------------------------------------------------------------- drawing primitives
def clip_line(p0, p1, rect):
    x0, y0, x1, y1 = rect
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    t0, t1 = 0.0, 1.0
    for p, q in ((-dx, p0[0] - x0), (dx, x1 - p0[0]), (-dy, p0[1] - y0), (dy, y1 - p0[1])):
        if abs(p) < 1e-9:
            if q < 0:
                return None
        else:
            r = q / p
            if p < 0:
                t0 = max(t0, r)
            else:
                t1 = min(t1, r)
    if t0 > t1:
        return None
    return ((p0[0] + t0 * dx, p0[1] + t0 * dy), (p0[0] + t1 * dx, p0[1] + t1 * dy))


def draw_rrect(d, box, r, fill=None, outline=None, width=1, corners=(True, True, True, True)):
    x0, y0, x1, y1 = box
    if x1 < x0:
        x0, x1 = x1, x0
    if y1 < y0:
        y0, y1 = y1, y0
    if x1 - x0 < 1 or y1 - y0 < 1:
        return
    r = max(0.0, min(r, (x1 - x0) / 2, (y1 - y0) / 2))
    d.rounded_rectangle([px(x0), px(y0), px(x1), px(y1)], radius=px(r),
                        fill=fill, outline=outline, width=px(width) if outline else 0,
                        corners=corners)


def draw_shadow(layer, box, blur, offset_y, alpha, radius=24, color=(0, 10, 6)):
    x0, y0, x1, y1 = box
    pad = int(px(blur) * 3)
    bw, bh = px(x1 - x0), px(y1 - y0)
    if bw <= 4 or bh <= 4 or alpha <= 0.01:
        return
    mask = Image.new("L", (bw + 2 * pad, bh + 2 * pad), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([pad, pad, pad + bw, pad + bh], radius=px(radius), fill=int(255 * clamp(alpha)))
    mask_blurred = mask.filter(ImageFilter.GaussianBlur(px(blur)))
    sh_layer = Image.new("RGBA", mask_blurred.size, color + (255,))
    sh_layer.putalpha(mask_blurred)
    layer.alpha_composite(sh_layer, (px(x0) - pad, px(y0 + offset_y) - pad))


def draw_text(d, x, y, s, size, fill, alpha=1.0, weight="bold", anchor="mm", tracking=0.0, shadow=0):
    if alpha <= 0.01 or not s:
        return
    f = font(size, weight)
    col = tuple(fill) + (int(255 * clamp(alpha)),)
    if tracking <= 0.01:
        if shadow:
            d.text((px(x) + px(1), px(y) + px(shadow)), s, font=f,
                   fill=(0, 20, 14, int(120 * alpha)), anchor=anchor)
        d.text((px(x), px(y)), s, font=f, fill=col, anchor=anchor)
        return
    widths = [f.getlength(ch) for ch in s]
    step = tracking * SS
    total = sum(widths) + step * max(0, len(s) - 1)
    cx = px(x) - total / 2
    for ch, w in zip(s, widths):
        if shadow:
            d.text((cx + px(1), px(y) + px(shadow)), ch, font=f,
                   fill=(0, 20, 14, int(120 * alpha)), anchor="lm")
        d.text((cx, px(y)), ch, font=f, fill=col, anchor="lm")
        cx += w + step


@functools.lru_cache(None)
def get_manila_texture(w_px, h_px):
    """Generates authentic tactile Manila paper texture with paper fibers & studio lighting."""
    rng = np.random.default_rng(108)
    yy, xx = np.mgrid[0:h_px, 0:w_px]
    u = xx / (w_px - 1)
    v = yy / (h_px - 1)
    c_top_left = np.array([244.0, 222.0, 172.0])   # #F4DEA8
    c_bot_right = np.array([218.0, 180.0, 122.0])  # #DAB47A
    grad = (1.0 - 0.48 * u - 0.48 * v)[..., None]
    tex = c_bot_right + (c_top_left - c_bot_right) * grad
    light = np.exp(-(((u - 0.45) / 0.70) ** 2 + ((v - 0.35) / 0.75) ** 2))
    tex += light[..., None] * np.array([12.0, 10.0, 6.0])
    fibers = rng.normal(0, 4.2, size=(h_px, w_px, 1))
    tex = np.clip(tex + fibers, 0, 255).astype(np.uint8)
    return Image.fromarray(tex, "RGB")


def draw_brass_paper_clip(d, cx, top_y, scale=1.0):
    """Draws a realistic metal brass paper clip clamping the top edge of the folder."""
    s = scale
    w = 22 * s
    h = 76 * s
    x0, y0 = cx - w / 2, top_y - 24 * s
    x1, y1 = cx + w / 2, y0 + h

    BRASS_BASE = (212, 168, 62, 255)
    BRASS_LIGHT = (255, 235, 160, 255)

    # Drop shadow
    d.line([(px(x0 + 4), px(y0 + 14)), (px(x0 + 4), px(y1 + 4))],
           fill=(0, 20, 10, 90), width=px(4 * s))

    # Outer wire loop
    wire_w = max(2, px(3.2 * s))
    d.arc([px(x0), px(y0), px(x1), px(y0 + w)], start=180, end=360,
          fill=BRASS_LIGHT, width=wire_w)
    d.line([(px(x0), px(y0 + w / 2)), (px(x0), px(y1 - w / 2))],
           fill=BRASS_BASE, width=wire_w)
    d.line([(px(x1), px(y0 + w / 2)), (px(x1), px(y1 - w * 0.7))],
           fill=BRASS_LIGHT, width=wire_w)
    d.arc([px(x0), px(y1 - w), px(x1), px(y1)], start=0, end=180,
          fill=BRASS_BASE, width=wire_w)

    # Inner loop
    in_w = w * 0.58
    ix0, ix1 = cx - in_w / 2, cx + in_w / 2
    iy0, iy1 = y0 + 16 * s, y1 - 14 * s
    d.line([(px(ix0), px(iy0 + in_w / 2)), (px(ix0), px(iy1))],
           fill=BRASS_LIGHT, width=wire_w)
    d.line([(px(ix1), px(iy0 + in_w / 2)), (px(ix1), px(y0 + w * 0.7))],
           fill=BRASS_BASE, width=wire_w)
    d.arc([px(ix0), px(iy0), px(ix1), px(iy0 + in_w)], start=180, end=360,
          fill=BRASS_LIGHT, width=wire_w)


@functools.lru_cache(None)
def get_rubber_stamp(label="CONFIDENTIAL", sub="CASE FILE // NP-003", angle=-6.5):
    """Draws a weathered Crimson Red archival rubber stamp with distressed ink."""
    stamp_w, stamp_h = 240, 84
    pad = 20
    iw, ih = int(px(stamp_w + 2 * pad)), int(px(stamp_h + 2 * pad))
    st_img = Image.new("RGBA", (iw, ih), (0, 0, 0, 0))
    sd = ImageDraw.Draw(st_img, "RGBA")
    scx, scy = iw / 2, ih / 2

    # Weathered double outer border
    sd.rounded_rectangle([scx - px(stamp_w / 2), scy - px(stamp_h / 2),
                          scx + px(stamp_w / 2), scy + px(stamp_h / 2)],
                         radius=px(6), outline=STAMP_RED + (220,), width=px(3.5))
    sd.rounded_rectangle([scx - px(stamp_w / 2) + px(6), scy - px(stamp_h / 2) + px(6),
                          scx + px(stamp_w / 2) - px(6), scy + px(stamp_h / 2) - px(6)],
                         radius=px(3), outline=STAMP_RED + (160,), width=px(1.5))

    f_stamp = font(26, "bold")
    sd.text((scx, scy - px(10)), label, font=f_stamp, fill=STAMP_RED + (240,), anchor="mm")
    f_sub = font(13, "bold")
    sd.text((scx, scy + px(18)), sub, font=f_sub, fill=STAMP_RED + (210,), anchor="mm")

    arr = np.array(st_img)
    rng = np.random.default_rng(99)
    noise_mask = rng.uniform(0.72, 1.0, size=(ih, iw))
    alpha_ch = arr[..., 3].astype(np.float32) * noise_mask
    arr[..., 3] = np.clip(alpha_ch, 0, 255).astype(np.uint8)
    st_img = Image.fromarray(arr, "RGBA")
    st_img = st_img.rotate(angle, resample=Image.Resampling.BICUBIC, center=(scx, scy))
    return st_img, iw, ih


# --------------------------------------------------------------------------- visual components
@functools.lru_cache(None)
def background():
    yy, xx = np.mgrid[0:H, 0:W]
    g = (yy / (H - 1))[..., None]
    bg = np.array(BG_TOP, float) + (np.array(BG_BOTTOM, float) - np.array(BG_TOP, float)) * g
    # Central spotlight behind stage
    spot = np.exp(-(((xx - 540) / 480.0) ** 2 + ((yy - 720) / 600.0) ** 2))
    bg += spot[..., None] * np.array([18.0, 32.0, 22.0])
    # Top-right warm rim light
    rim = np.exp(-(((xx - 920) / 580.0) ** 2 + ((yy - 260) / 640.0) ** 2))
    bg += rim[..., None] * np.array([22.0, 26.0, 10.0])
    # Vignette
    v = np.sqrt(((xx - 540) / 780.0) ** 2 + ((yy - 960) / 1400.0) ** 2)
    bg *= np.clip(1.0 - 0.42 * np.clip(v - 0.30, 0, 1), 0.30, 1.0)[..., None]
    return Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8))


@functools.lru_cache(None)
def grain():
    return np.random.default_rng(4).integers(-4, 5, size=(H, W, 1), dtype=np.int8)


def draw_telemetry(d, t, fade=1.0, label="NEPSE · DAILY"):
    if fade <= 0.01:
        return
    a = fade
    # Plot frame border
    draw_rrect(d, (PLOT[0], PLOT[1], PLOT[2], PLOT[3]), 8,
               outline=(120, 220, 160, int(35 * a)), width=2)

    # Grid lines & Right Price Axis Levels
    prices = [2240, 2180, 2120, 2060, 2000]
    for p_val in prices:
        norm_v = (p_val - 2000) / 240.0
        y = PRICE_Y(norm_v)
        d.line([(px(PLOT[0]), px(y)), (px(PLOT[2]), px(y))],
               fill=(120, 220, 160, int(18 * a)), width=px(1))
        d.line([(px(PLOT[2]), px(y)), (px(PLOT[2] + 12), px(y))],
               fill=(120, 220, 160, int(50 * a)), width=px(1.5))
        draw_text(d, PLOT[2] + 46, y, f"{p_val:,.1f}", 16, (160, 225, 190),
                  0.75 * a, weight="medium", anchor="lm", tracking=0.8)

    # Resistance breakout line (gold dashed line at y=PRICE_Y(0.83))
    res_y = PRICE_Y(0.83)
    dash_len, gap_len = 16, 12
    curr_x = PLOT[0]
    while curr_x < PLOT[2]:
        x_end = min(curr_x + dash_len, PLOT[2])
        d.line([(px(curr_x), px(res_y)), (px(x_end), px(res_y))],
               fill=GOLD_MID + (int(70 * a),), width=px(1.5))
        curr_x += dash_len + gap_len
    draw_text(d, PLOT[0] + 90, res_y - 12, "RESISTANCE // 2,200.0", 14, GOLD_BRIGHT,
              0.65 * a, weight="medium", anchor="mm", tracking=1.2)

    # Vertical grid lines
    off = (t * 12) % 96
    for x in range(int(PLOT[0]), int(PLOT[2]) + 1, 96):
        d.line([(px(x - off), px(PLOT[1])), (px(x - off), px(PLOT[3]))],
               fill=(120, 220, 160, int(12 * a)), width=px(1))

    # Terminal header
    blink = 0.5 + 0.5 * math.sin(t * 8)
    d.ellipse([px(PLOT[0] + 6), px(PLOT[1] - 38), px(PLOT[0] + 16), px(PLOT[1] - 28)],
              fill=UP_CANDLE + (int(240 * blink * a),))
    draw_text(d, PLOT[0] + 28, PLOT[1] - 33, label, 18, (190, 240, 215),
              0.85 * a, weight="bold", anchor="lm", tracking=1.8)
    draw_text(d, PLOT[2] - 80, PLOT[1] - 33, "VOL: HIGH // TICK +1.4%", 15, GOLD_MID,
              0.75 * a, weight="medium", anchor="mm", tracking=1.2)


def draw_particles(d, t, fade=1.0):
    if fade <= 0.01:
        return
    for p in PARTICLES:
        y = (p["y"] - t * p["speed"]) % (H * 0.72) + 260
        x = p["x"] + p["drift"] * math.sin(t * 1.5 + p["phase"])
        alpha = int(255 * p["alpha"] * fade)
        r = px(p["r"])
        d.ellipse([px(x) - r, px(y) - r, px(x) + r, px(y) + r],
                  fill=(180, 255, 215, alpha))


def draw_starburst_flare(d, cx, cy, p_peak, alpha=1.0):
    if p_peak <= 0.01 or p_peak >= 0.99 or alpha <= 0.01:
        return
    a = math.sin(math.pi * p_peak) * alpha
    ring_r = 10 + 64 * p_peak
    d.ellipse([px(cx - ring_r), px(cy - ring_r), px(cx + ring_r), px(cy + ring_r)],
              outline=GOLD_BRIGHT + (int(160 * (1.0 - p_peak) * a),), width=px(2))

    flare_len = int(px(24 + 48 * a))
    flare_w = max(1, px(2.5))
    alp = int(240 * a)
    # 4-point diamond starburst
    d.line([(px(cx) - flare_len, px(cy)), (px(cx) + flare_len, px(cy))],
           fill=GOLD_BRIGHT + (alp,), width=flare_w)
    d.line([(px(cx), px(cy) - flare_len), (px(cx), px(cy) + flare_len)],
           fill=GOLD_BRIGHT + (alp,), width=flare_w)
    # 45-degree diagonal sparkles
    diag = int(flare_len * 0.52)
    d.line([(px(cx) - diag, px(cy) - diag), (px(cx) + diag, px(cy) + diag)],
           fill=(255, 255, 255, int(alp * 0.85)), width=max(1, px(1.5)))
    d.line([(px(cx) - diag, px(cy) + diag), (px(cx) + diag, px(cy) - diag)],
           fill=(255, 255, 255, int(alp * 0.85)), width=max(1, px(1.5)))
    # Glowing white core
    d.ellipse([px(cx - 4), px(cy - 4), px(cx + 4), px(cy + 4)], fill=(255, 255, 255, alp))


def draw_gold_seal(d, sx, sy, radius, alpha=1.0, stamp=1.0):
    if alpha <= 0.01:
        return
    r = radius * stamp
    a = clamp(alpha)

    # 1. Scalloped coin-milled teeth (28 teeth)
    n_teeth = 28
    outer_r = r + 4 * stamp
    inner_r = r - 2 * stamp
    pts = []
    for i in range(n_teeth * 2):
        angle = i * math.pi / n_teeth
        curr_r = outer_r if (i % 2 == 0) else inner_r
        pts.append((px(sx + curr_r * math.cos(angle)), px(sy + curr_r * math.sin(angle))))
    d.polygon(pts, fill=GOLD_DARK + (int(220 * a),))

    # 2. Main gold body disc with specular simulation
    d.ellipse([px(sx - r), px(sy - r), px(sx + r), px(sy + r)],
              fill=GOLD_MID + (int(255 * a),))

    hl_off = 2.5 * stamp
    d.ellipse([px(sx - r + hl_off * 0.5), px(sy - r + hl_off * 0.5),
               px(sx + r - hl_off * 1.5), px(sy + r - hl_off * 1.5)],
              fill=GOLD_BRIGHT + (int(140 * a),))

    # Concentric embossed rings
    d.ellipse([px(sx - r * 0.82), px(sy - r * 0.82), px(sx + r * 0.82), px(sy + r * 0.82)],
              outline=GOLD_DARK + (int(180 * a),), width=px(2))
    d.ellipse([px(sx - r * 0.74), px(sy - r * 0.74), px(sx + r * 0.74), px(sy + r * 0.74)],
              outline=GOLD_BRIGHT + (int(160 * a),), width=px(1.5))

    # Center recessed core disc
    core_r = r * 0.56
    d.ellipse([px(sx - core_r), px(sy - core_r), px(sx + core_r), px(sy + core_r)],
              fill=GOLD_DEEP + (int(190 * a),))

    # Stylized candlestick crest
    cw, ch = 5.0 * stamp, 14.0 * stamp
    d.line([(px(sx), px(sy - ch * 1.35)), (px(sx), px(sy + ch * 1.35))],
           fill=GOLD_BRIGHT + (int(240 * a),), width=px(2))
    d.rounded_rectangle([px(sx - cw), px(sy - ch * 0.7), px(sx + cw), px(sy + ch * 0.7)],
                        radius=px(1.5), fill=GOLD_BRIGHT + (int(255 * a),))
    for off_x in (-9 * stamp, 9 * stamp):
        d.line([(px(sx + off_x), px(sy - ch * 0.8)), (px(sx + off_x), px(sy + ch * 0.8))],
               fill=GOLD_MID + (int(190 * a),), width=px(1.5))
        d.rounded_rectangle([px(sx + off_x - 3 * stamp), px(sy - ch * 0.35),
                             px(sx + off_x + 3 * stamp), px(sy + ch * 0.35)],
                            radius=px(1), fill=GOLD_MID + (int(210 * a),))

    # Specular rim highlight on top-left edge
    d.arc([px(sx - r), px(sy - r), px(sx + r), px(sy + r)],
          start=200, end=340, fill=(255, 255, 255, int(180 * a)), width=px(2))


def candle_geom(i):
    o, c, hi, lo = CANDLES[i]
    return dict(cx=CX0 + i * PITCH, top=PRICE_Y(max(o, c)), bot=PRICE_Y(min(o, c)),
                hi=PRICE_Y(hi), lo=PRICE_Y(lo), w=CW, up=c >= o, o=o, c=c)


def hero_state(t):
    """Calculates continuous trajectory, banking tilt, seamless morph, and landing settle."""
    g = candle_geom(len(CANDLES) - 1)
    cy0 = (g["top"] + g["bot"]) / 2
    cx0 = g["cx"]

    p_fly = prog(t, T_FLY)
    fly = ease_io(p_fly)
    # Sweeping organic arc
    arc_y = -36.0 * math.sin(math.pi * fly)
    cx = lerp(cx0, STAGE[0], fly)
    cy = lerp(cy0, STAGE[1], fly) + arc_y
    tilt = -3.5 * math.sin(math.pi * fly)

    # Seamless quintic unfold into dossier
    p_morph = prog(t, T_MORPH)
    m = ease_quintic(p_morph)

    # Physical settle bounce on landing
    if t >= T_LAND:
        tau = t - T_LAND
        settle_scale = 1.0 + 0.028 * math.exp(-12.0 * tau) * math.sin(20.0 * tau)
    else:
        settle_scale = 1.0

    fw = (FOLDER[2] - FOLDER[0]) * settle_scale
    fh = (FOLDER[3] - FOLDER[1]) * settle_scale
    w = lerp(g["w"], fw, m)
    h = lerp(g["bot"] - g["top"], fh, m)

    # Retract wicks smoothly into folder crease
    wick_k = 1.0 - ease_quintic(clamp(m * 1.4))

    return {
        "cx": cx, "cy": cy, "w": w, "h": h,
        "fly": fly, "tilt": tilt, "morph": m,
        "wick_k": wick_k, "settle": settle_scale,
        "top": cy - h / 2, "bot": cy + h / 2,
        "hi": cy - h / 2 - (g["top"] - g["hi"]) * wick_k,
        "lo": cy + h / 2 + (g["lo"] - g["bot"]) * wick_k,
    }


# --------------------------------------------------------------------------- frame rendering
def render_frame(t, cfg):
    fade_in = ease_out(prog(t, T_IN))
    fade_out = 1.0 - ease_io(prog(t, T_FADE))

    base = background().copy()
    hs = hero_state(t)

    # Chart grid isolates and dissolves at breakout
    chart_fade = fade_in * (1.0 - ease_io(prog(t, T_CHART_OUT)))

    panel_layer = Image.new("RGBA", (px(W), px(H)), (0, 0, 0, 0))
    fg_layer = Image.new("RGBA", (px(W), px(H)), (0, 0, 0, 0))
    dp = ImageDraw.Draw(panel_layer, "RGBA")
    df = ImageDraw.Draw(fg_layer, "RGBA")

    # 1. Telemetry and Floating Particles
    draw_telemetry(dp, t, chart_fade, label=cfg.label)
    draw_particles(dp, t, fade_in * fade_out)

    # 2. Ten Regular Candlesticks with Volume Bars
    pop_t = [T_POP[0] + i * ((T_POP[1] - T_POP[0]) / 10.0) for i in range(10)]
    for i in range(len(CANDLES) - 1):
        p = prog(t, (pop_t[i], pop_t[i] + 0.22))
        if p <= 0:
            continue
        g = candle_geom(i)
        sc = ease_back(p, 1.8)
        color = UP_CANDLE if g["up"] else DOWN_CANDLE
        glow = UP_GLOW if g["up"] else DOWN_GLOW
        ww = px(3)
        cy = (g["top"] + g["bot"]) / 2
        top_y = cy + (g["top"] - cy) * sc
        bot_y = cy + (g["bot"] - cy) * sc
        hi_y = cy + (g["hi"] - cy) * sc
        lo_y = cy + (g["lo"] - cy) * sc
        alp = int(255 * chart_fade * clamp(p * 2.0))
        # Wick
        dp.line([(px(g["cx"]), px(hi_y)), (px(g["cx"]), px(lo_y))],
                fill=color + (alp,), width=ww)
        # Body
        draw_rrect(dp, (g["cx"] - g["w"] * sc / 2, top_y, g["cx"] + g["w"] * sc / 2, bot_y),
                   4, fill=color + (alp,))
        # Volume bar at bottom
        vol_h = 12 + (g["c"] * 48) * sc
        vw = max(4.0, g["w"] * sc - 8.0)
        draw_rrect(dp, (g["cx"] - vw / 2, 1475 - vol_h, g["cx"] + vw / 2, 1475),
                   2, fill=color + (int(alp * 0.45),))

    # 3. Hero Candlestick
    hero_p = prog(t, (T_HERO, T_HERO + 0.24))
    if hero_p > 0 and hs["morph"] < 0.999:
        sc = ease_back(hero_p, 1.8) if hs["fly"] <= 0.01 else 1.0
        alp_hero = int(255 * fade_in * clamp(hero_p * 2.0) * (1.0 - hs["morph"] * 0.9))

        # Wicks
        if hs["wick_k"] > 0.02:
            ww = max(2, px(3.5 * hs["wick_k"]))
            df.line([(px(hs["cx"]), px(hs["hi"])), (px(hs["cx"]), px(hs["top"]))],
                    fill=UP_GLOW + (alp_hero,), width=ww)
            df.line([(px(hs["cx"]), px(hs["bot"])), (px(hs["cx"]), px(hs["lo"]))],
                    fill=UP_GLOW + (alp_hero,), width=ww)
        # Body (seamlessly fades as dossier unfolds)
        if hs["morph"] < 0.35:
            draw_rrect(df, (hs["cx"] - hs["w"] * sc / 2, hs["top"],
                            hs["cx"] + hs["w"] * sc / 2, hs["bot"]),
                       6, fill=HERO_MINT + (alp_hero,))

    # 4. Breakout Starburst Flare at Peak
    p_peak = prog(t, (T_PEAK - 0.06, T_PEAK + 0.26))
    g_hero = candle_geom(len(CANDLES) - 1)
    draw_starburst_flare(df, g_hero["cx"], g_hero["hi"], p_peak, chart_fade)

    # 5. Dossier Folder Unfolding & Physical Depth
    m = hs["morph"]
    if m > 0.01:
        cx, cy, fw, fh = hs["cx"], hs["cy"], hs["w"], hs["h"]
        x0, x1 = cx - fw / 2, cx + fw / 2
        y0, y1 = cy - fh / 2, cy + fh / 2

        # Multi-layer soft drop shadows
        if m > 0.25:
            sh_a = 0.58 * ease_out(clamp((m - 0.25) / 0.75)) * fade_out
            draw_shadow(panel_layer, (x0 + 10, y0 + 16, x1 - 10, y1 + 18), 20, 16, sh_a * 0.7, radius=20)
            draw_shadow(panel_layer, (x0 - 12, y0 + 32, x1 + 12, y1 + 48), 54, 32, sh_a * 0.38, radius=32)

        # A. Back Panel & Manila Folder Tab
        if m > 0.15:
            tab_p = ease_out(clamp((m - 0.15) / 0.85))
            tab_h = 76 * tab_p
            tab_w = fw * 0.46
            draw_rrect(dp, (x0, y0 - tab_h, x0 + tab_w, y0 + 18), 18,
                       fill=MANILA_TAB + (255,), corners=(True, True, False, False))
            draw_rrect(dp, (x0, y0, x1, y1), 22, fill=MANILA_BACK + (255,))

            # Archival white label sticker with red index stripe on tab
            if m > 0.65:
                lbl_p = ease_out(clamp((m - 0.65) / 0.35))
                lbl_w = tab_w - 32
                lbl_h = 34
                lbl_x0 = x0 + 16
                lbl_y0 = y0 - tab_h + 14
                draw_rrect(dp, (lbl_x0, lbl_y0, lbl_x0 + lbl_w, lbl_y0 + lbl_h), 4,
                           fill=(252, 252, 250, int(255 * lbl_p)),
                           outline=(210, 180, 130, int(200 * lbl_p)), width=1)
                draw_rrect(dp, (lbl_x0 + 2, lbl_y0 + 2, lbl_x0 + 8, lbl_y0 + lbl_h - 2), 2,
                           fill=STAMP_RED + (int(255 * lbl_p),))
                draw_text(dp, lbl_x0 + 14 + (lbl_w - 18) / 2, lbl_y0 + lbl_h / 2,
                          f"NEPSE ARCHIVES // CASE #{cfg.ep:02d}", 12, INK_CHARCOAL,
                          lbl_p, weight="bold", tracking=1.2)

        # B. Inner Confidential Security Document Sheet
        if m > 0.35:
            doc_p = ease_out(clamp((m - 0.35) / 0.65))
            doc_x0 = x0 + 26 * doc_p
            doc_y0 = y0 - 32 * doc_p
            doc_x1 = x1 - 18 * doc_p
            doc_y1 = y1 - 12
            draw_shadow(panel_layer, (doc_x0, doc_y0, doc_x1, doc_y1), 12, 6, 0.35 * doc_p, radius=10)
            draw_rrect(dp, (doc_x0, doc_y0, doc_x1, doc_y1), 10,
                       fill=PAPER_DOC + (255,), outline=(220, 225, 222, int(220 * doc_p)), width=1)
            dp.line([(px(doc_x0 + 20), px(doc_y0 + 14)), (px(doc_x1 - 20), px(doc_y0 + 14))],
                    fill=(40, 140, 180, int(200 * doc_p)), width=px(2))
            for row_y in range(int(doc_y0 + 26), int(y0 - 4), 9):
                dp.line([(px(doc_x0 + 28), px(row_y)), (px(doc_x1 - 40), px(row_y))],
                        fill=(180, 195, 190, int(110 * doc_p)), width=px(1))
            draw_text(dp, doc_x1 - 70, doc_y0 + 24, "CLASSIFIED", 11, STAMP_RED,
                      0.85 * doc_p, weight="bold", tracking=1.2)

        # C. Front Folder Cover (Rich Warm Textured Manila Paper)
        if m > 0.45:
            tex_w, tex_h = int(px(fw)), int(px(fh))
            manila_tex = get_manila_texture(tex_w, tex_h)
            manila_img = manila_tex.copy().convert("RGBA")
            cover_mask = Image.new("L", (tex_w, tex_h), 0)
            ImageDraw.Draw(cover_mask).rounded_rectangle([0, 0, tex_w - 1, tex_h - 1],
                                                        radius=px(20), fill=255)
            manila_img.putalpha(cover_mask)
            panel_layer.alpha_composite(manila_img, (int(px(x0)), int(px(y0))))
        else:
            paper_col = (
                int(lerp(HERO_MINT[0], MANILA_TOP[0], ease_io(m * 2.2))),
                int(lerp(HERO_MINT[1], MANILA_TOP[1], ease_io(m * 2.2))),
                int(lerp(HERO_MINT[2], MANILA_TOP[2], ease_io(m * 2.2)))
            )
            draw_rrect(dp, (x0, y0, x1, y1), lerp(6, 20, m), fill=paper_col + (255,))

        # Physical Bevels & Scored Spine Crease on Cover
        if m > 0.55:
            dp.arc([px(x0), px(y0), px(x0 + 40), px(y0 + 40)], start=180, end=270,
                   fill=(255, 245, 215, 180), width=px(1.5))
            dp.line([(px(x0 + 20), px(y0)), (px(x1 - 20), px(y0))],
                   fill=(255, 245, 215, 190), width=px(1.5))
            dp.line([(px(x0), px(y0 + 20)), (px(x0), px(y1 - 20))],
                   fill=(255, 245, 215, 160), width=px(1.5))
            dp.line([(px(x0 + 20), px(y1)), (px(x1 - 20), px(y1))],
                   fill=(140, 100, 48, 140), width=px(1.5))
            dp.line([(px(x1), px(y0 + 20)), (px(x1), px(y1 - 20))],
                   fill=(140, 100, 48, 140), width=px(1.5))

            spine_x1, spine_x2 = x0 + 18, x0 + 24
            dp.line([(px(spine_x1), px(y0 + 10)), (px(spine_x1), px(y1 - 10))],
                    fill=(120, 85, 35, 160), width=px(2))
            dp.line([(px(spine_x1 + 1), px(y0 + 10)), (px(spine_x1 + 1), px(y1 - 10))],
                    fill=(255, 240, 200, 120), width=px(1.5))
            dp.line([(px(spine_x2), px(y0 + 10)), (px(spine_x2), px(y1 - 10))],
                    fill=(140, 100, 45, 100), width=px(1.5))

            b_alpha = ease_out(clamp((m - 0.55) / 0.45))
            draw_rrect(df, (x0 + 12, y0 + 12, x1 - 12, y1 - 12), 16,
                       outline=GOLD_MID + (int(180 * b_alpha),), width=1.5)
            draw_rrect(df, (x0 + 16, y0 + 16, x1 - 16, y1 - 16), 14,
                       outline=GOLD_BRIGHT + (int(100 * b_alpha),), width=1)

        # Brass paper clip clamped on top edge
        if m > 0.82:
            draw_brass_paper_clip(df, x0 + 130, y0, scale=1.05)

        # Printed gold mini-candlestick chart on cover
        if m > 0.65:
            a_mini = ease_out(clamp((m - 0.65) / 0.35))
            chart_base_y = y0 + 195
            cov_w = fw * 0.60
            cov_cx0 = 540 - cov_w / 2
            cov_pitch = cov_w / (len(CANDLES) - 1)
            for idx, (o, c, hi, lo) in enumerate(CANDLES):
                mcx = cov_cx0 + idx * cov_pitch
                mtop = chart_base_y - max(o, c) * 62
                mbot = chart_base_y - min(o, c) * 62
                mhi = chart_base_y - hi * 62
                mlo = chart_base_y - lo * 62
                df.line([(px(mcx), px(mhi)), (px(mcx), px(mlo))],
                        fill=GOLD_DARK + (int(210 * a_mini),), width=px(2))
                draw_rrect(df, (mcx - 6, mtop, mcx + 6, max(mbot, mtop + 3)), 2,
                           fill=GOLD_MID + (int(240 * a_mini),))

        # Weathered Crimson Red Rubber Stamp
        p_stamp = prog(t, T_STAMP)
        if p_stamp > 0:
            a_stamp = ease_out(p_stamp)
            s_bounce = 1.0 + 0.32 * (1.0 - ease_back(p_stamp, 2.0))
            st_img, st_w, st_h = get_rubber_stamp(label="CONFIDENTIAL", sub=f"CASE FILE // NP-{cfg.ep:02d}", angle=-6.5)
            st_scale = int(st_w * s_bounce), int(st_h * s_bounce)
            st_resized = st_img.resize(st_scale, Image.Resampling.BILINEAR) if abs(s_bounce - 1.0) > 0.02 else st_img
            st_x = int(px(x0 + 85) - st_resized.width / 2)
            st_y = int(px(y0 + 125) - st_resized.height / 2)
            fg_layer.alpha_composite(st_resized, (st_x, st_y))

        # Luxury 3D Gold Wax Medallion at Top-Right
        p_seal = prog(t, (T_SEAL, T_SEAL + 0.26))
        if p_seal > 0:
            a_seal = ease_out(p_seal)
            stamp = 1.0 + 0.38 * (1.0 - ease_back(p_seal, 2.0))
            seal_x = x1 - 62
            seal_y = y0 + 64
            draw_shadow(panel_layer, (seal_x - 32 * stamp, seal_y - 30 * stamp,
                                      seal_x + 32 * stamp, seal_y + 34 * stamp),
                        16, 8, 0.48 * a_seal, radius=30)
            draw_gold_seal(df, seal_x, seal_y, 30, alpha=a_seal, stamp=stamp)

        # Diagonal Specular Sheen Glint across folder
        p_sheen = prog(t, T_SHEEN)
        if 0 < p_sheen < 1:
            gx = lerp(x0 - 140, x1 + 140, ease_io(p_sheen))
            a_glint = math.sin(math.pi * p_sheen) ** 1.6
            c1 = clip_line((gx - 80, y0 - 30), (gx + 40, y1 + 30),
                           (x0 + 6, y0 + 6, x1 - 6, y1 - 6))
            if c1:
                df.line([(px(c1[0][0]), px(c1[0][1])), (px(c1[1][0]), px(c1[1][1]))],
                        fill=(255, 255, 255, int(55 * a_glint)), width=px(24))
            c2 = clip_line((gx - 60, y0 - 30), (gx + 60, y1 + 30),
                           (x0 + 6, y0 + 6, x1 - 6, y1 - 6))
            if c2:
                df.line([(px(c2[0][0]), px(c2[0][1])), (px(c2[1][0]), px(c2[1][1]))],
                        fill=GOLD_BRIGHT + (int(160 * a_glint),), width=px(4))

    # 8. Series Title "NEPSE FILES"
    p_name = prog(t, T_NAME)
    if p_name > 0:
        a_name = ease_out(p_name)
        lines = split_name(cfg.name.upper())
        size = 80
        lh = size * 1.02
        y_center = FOLDER[1] + 310
        y_start = y_center - (len(lines) - 1) * lh / 2
        track = lerp(1.5, 3.8, a_name)
        for j, line in enumerate(lines):
            draw_text(df, 540, y_start + j * lh + 2, line, size, (255, 240, 200),
                      0.50 * a_name, weight="bold", tracking=track)
            draw_text(df, 540, y_start + j * lh - 1, line, size, (60, 42, 18),
                      0.35 * a_name, weight="bold", tracking=track)
            draw_text(df, 540, y_start + j * lh, line, size, INK_CHARCOAL,
                      a_name, weight="bold", tracking=track)

    # 9. Tagline "Every price has a story" with gold rules
    p_tag = prog(t, T_TAG)
    if p_tag > 0:
        a_tag = ease_out(p_tag)
        tag_y = 1000
        draw_text(df, 540, tag_y, cfg.tagline, 26, (185, 230, 205), a_tag, weight="medium", tracking=1.2)
        tw = text_width(cfg.tagline, 26, "medium")
        span = 44 * a_tag
        for sx in (-1, 1):
            xa = 540 + sx * (tw / 2 + 24)
            xb = 540 + sx * (tw / 2 + 24 + span)
            df.line([(px(xa), px(tag_y)), (px(xb), px(tag_y))],
                    fill=GOLD_MID + (int(200 * a_tag),), width=px(1.5))
            df.polygon([
                (px(xb), px(tag_y - 4)),
                (px(xb + 4), px(tag_y)),
                (px(xb), px(tag_y + 4)),
                (px(xb - 4), px(tag_y))
            ], fill=GOLD_BRIGHT + (int(230 * a_tag),))

    # 10. EP Badge (Pill with dark ink)
    p_badge = prog(t, T_BADGE)
    if p_badge > 0:
        a_badge = ease_out(p_badge)
        stamp_b = 1.0 + 0.28 * (1.0 - ease_back(p_badge, 1.8))
        bw, bh = 224 * stamp_b, 68 * stamp_b
        by = 1084
        draw_shadow(panel_layer, (540 - bw / 2, by - bh / 2, 540 + bw / 2, by + bh / 2),
                    22, 8, 0.45 * a_badge, radius=34)
        pad = 24
        iw, ih = int(px(bw + 2 * pad)), int(px(bh + 2 * pad))
        badge_img = Image.new("RGBA", (iw, ih), (0, 0, 0, 0))
        bd = ImageDraw.Draw(badge_img, "RGBA")
        bcx, bcy = iw / 2, ih / 2
        bd.rounded_rectangle([bcx - px(bw) / 2, bcy - px(bh) / 2,
                              bcx + px(bw) / 2, bcy + px(bh) / 2],
                             radius=px(bh / 2), fill=GOLD_MID + (int(255 * a_badge),))
        bd.rounded_rectangle([bcx - px(bw) / 2 + px(4), bcy - px(bh) / 2 + px(4),
                              bcx + px(bw) / 2 - px(4), bcy + px(bh) / 2 - px(4)],
                             radius=px((bh - 8) / 2),
                             outline=GOLD_BRIGHT + (int(160 * a_badge),), width=px(1.5))
        f_b = font(36 * stamp_b, "bold")
        bd.text((bcx, bcy), f"EP {cfg.ep:02d}", font=f_b, fill=INK_CHARCOAL + (int(255 * a_badge),), anchor="mm")
        badge_img = badge_img.rotate(-2.5, resample=Image.Resampling.BICUBIC, center=(bcx, bcy))
        fg_layer.alpha_composite(badge_img, (int(px(540) - iw / 2), int(px(by) - ih / 2)))

    # 11. Episode Title (High contrast white typography)
    p_title = prog(t, T_TITLE)
    if cfg.title and p_title > 0:
        a_title = ease_out(p_title)
        title_y = 1178 + 16 * (1.0 - a_title)
        lines, size = wrap(cfg.title, 920, 54)
        for j, line in enumerate(lines):
            draw_text(df, 540, title_y + j * size * 1.15, line, size, WHITE,
                      a_title, weight="bold", tracking=0.8, shadow=3)

    # Composite layers
    out = base.convert("RGBA")
    full_stack = Image.alpha_composite(panel_layer, fg_layer)
    out.alpha_composite(full_stack.resize((W, H), Image.Resampling.LANCZOS))

    # Add subtle film grain & handle global fade
    arr = np.asarray(out.convert("RGB")).astype(np.int16)
    arr = arr + np.roll(grain(), int(t * 37) % H, axis=0)
    frame = Image.fromarray((arr * fade_in * fade_out).clip(0, 255).astype(np.uint8))

    # Subpixel smooth continuous camera push-in (zoom 1.000 -> 1.025 via affine transform)
    z = 1.0 + 0.025 * ease_io(clamp(t / DURATION))
    if z > 1.0001:
        cx, cy = W / 2.0, H / 2.0
        matrix = (
            1.0 / z, 0, cx * (1.0 - 1.0 / z),
            0, 1.0 / z, cy * (1.0 - 1.0 / z)
        )
        frame = frame.transform((W, H), Image.Transform.AFFINE, matrix, resample=Image.Resampling.BICUBIC)

    return frame


# --------------------------------------------------------------------------- audio design
def _dur(d): return np.arange(int(SR * d), dtype=np.float64) / SR


def noise(d, seed=0):
    return np.random.default_rng(seed).standard_normal(int(SR * d))


def bandpass(x, lo, hi, soft=1.2):
    n = len(x)
    if n < 8:
        return x
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    a = 1 / (1 + np.exp(-(f - lo) / (soft * 40 + 1e-9)))
    b = 1 / (1 + np.exp((f - hi) / (soft * 40 + 1e-9)))
    return np.fft.irfft(X * a * b, n)


def sub_drop(dur=0.9, f0=95.0, f1=38.0):
    t = _dur(dur)
    f = f1 + (f0 - f1) * np.exp(-t * 6.0)
    phase = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(phase) * np.exp(-t * 3.8)
    y += 0.25 * np.sin(phase * 2) * np.exp(-t * 5.0)
    return y.astype(np.float32)


def tactile_click(pitch=880.0, dur=0.08, seed=0):
    t = _dur(dur)
    body = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 65.0)
    body += 0.35 * np.sin(2 * np.pi * pitch * 2.02 * t) * np.exp(-t * 85.0)
    imp = bandpass(noise(dur, seed), 2500, 11000) * np.exp(-t * 180.0) * 0.4
    return (body + imp).astype(np.float32)


def paper_rustle(dur=0.42, seed=12):
    t = _dur(dur)
    body = bandpass(noise(dur, seed), 800, 7500) * (np.exp(-t * 14) + 0.3 * np.exp(-t * 4.5))
    flutter = 1.0 + 0.4 * np.sin(2 * np.pi * 32 * t)
    return (body * flutter * 0.45).astype(np.float32)


def sheen_shimmer(dur=0.55):
    t = _dur(dur)
    f = np.linspace(3000, 8500, len(t))
    env = np.sin(np.pi * t / dur) ** 2
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env * 0.25
    y += bandpass(noise(dur, 44), 4500, 12000) * env * 0.30
    return y.astype(np.float32)


def load_wav(path, target_sr=SR):
    with wave.open(str(path), "rb") as w:
        ch, rate = w.getnchannels(), w.getframerate()
        raw = w.readframes(w.getnframes())
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if ch == 1:
        x = np.column_stack([x, x])
    else:
        x = x.reshape(-1, ch)
        if ch > 2:
            x = x[:, :2]
    if rate != target_sr:
        n = int(round(len(x) * target_sr / rate))
        x0 = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x[:, 0])
        x1 = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x[:, 1])
        x = np.column_stack([x0, x1])
    return x


def place(buf, clip, at, gain=1.0, pan=0.0):
    i0 = int(round(at * SR))
    if i0 < 0 or i0 >= len(buf):
        return
    if clip.ndim == 1:
        clip_mono = clip * gain
        lg = math.sqrt((1 - pan) / 2)
        rg = math.sqrt((1 + pan) / 2)
        i1 = min(len(buf), i0 + len(clip_mono))
        n_samp = i1 - i0
        buf[i0:i1, 0] += clip_mono[:n_samp] * lg
        buf[i0:i1, 1] += clip_mono[:n_samp] * rg
    else:
        i1 = min(len(buf), i0 + len(clip))
        n_samp = i1 - i0
        lg = math.sqrt((1 - pan) / 2) * math.sqrt(2)
        rg = math.sqrt((1 + pan) / 2) * math.sqrt(2)
        buf[i0:i1, 0] += clip[:n_samp, 0] * gain * lg
        buf[i0:i1, 1] += clip[:n_samp, 1] * gain * rg


def build_audio(path):
    """Cinematic documentary score + authentic SFX cues with strict causality and tension vacuum."""
    n_samples = int((DURATION + 0.05) * SR)
    mixbuf = np.zeros((n_samples, 2), dtype=np.float32)
    t = np.arange(n_samples) / SR

    # 1. Real Cinematic Documentary Music Bed
    music_full = load_wav(MUSIC_DIR / "ambient_documentary_112bpm.wav")
    music_seg = music_full[:n_samples].copy()
    music_seg[:, 0] = bandpass(music_seg[:, 0], 80, 9500)
    music_seg[:, 1] = bandpass(music_seg[:, 1], 80, 9500)

    # Dynamic gain curve with Rule 8 Suspense Vacuum
    gain_keys = [
        (0.00, 0.00), (0.25, 0.22), (0.80, 0.32), (1.30, 0.40),
        (1.60, 0.45),
        (1.64, 0.015),    # SUSPENSE VACUUM DROP
        (2.40, 0.015),    # VACUUM HOLD
        (2.80, 0.20),     # PRE-UNFOLD SWELL
        (2.96, 0.52),     # PUNCH IN ON DOSSIER IMPACT
        (4.40, 0.45),     # DOCUMENTARY HOLD
        (5.05, 0.35),
        (5.40, 0.00)      # FADE OUT
    ]
    music_env = np.interp(t, [k[0] for k in gain_keys], [k[1] for k in gain_keys])
    mixbuf += music_seg * music_env[:, None]

    # 2. Awaken sub boom
    place(mixbuf, sub_drop(0.9, f0=90, f1=36), 0.02, gain=0.65)
    place(mixbuf, bandpass(noise(0.45, 9), 1200, 8000) * np.exp(-np.arange(int(SR * 0.45)) / SR * 9),
          0.03, gain=0.20, pan=-0.1)

    # 3. 10 Candlestick Accelerating Ticks
    notes = [523.25, 587.33, 659.25, 783.99, 880.00, 987.77, 1046.5, 1174.66, 1318.51, 1567.98]
    pop_t = [T_POP[0] + i * ((T_POP[1] - T_POP[0]) / 10.0) for i in range(10)]
    for i in range(10):
        clk = tactile_click(notes[i], dur=0.08, seed=i)
        pan_val = -0.35 + 0.70 * (i / 9.0)
        place(mixbuf, clk, pop_t[i], gain=0.24 + 0.015 * i, pan=pan_val)

    sfx_riser = load_wav(SFX_DIR / "riser_tension.wav")
    place(mixbuf, sfx_riser, 0.45, gain=0.22, pan=0.0)

    # 4. Hero Breakout Peak (1.62s)
    sfx_chime = load_wav(SFX_DIR / "chime_accent.wav")
    place(mixbuf, sfx_chime, T_PEAK, gain=0.55, pan=0.15)
    place(mixbuf, sub_drop(0.6, f0=120, f1=45), T_PEAK, gain=0.45, pan=0.0)

    # 5. Flight (1.88s)
    sfx_whoosh = load_wav(SFX_DIR / "whoosh_smooth.wav")
    place(mixbuf, sfx_whoosh, T_FLY[0], gain=0.42, pan=-0.2)

    # 6. Dossier Unfolding Paper Texture (2.55s)
    place(mixbuf, paper_rustle(0.40, seed=33), 2.55, gain=0.38, pan=0.0)

    # 7. Dossier Landing Impact (2.96s)
    sfx_impact = load_wav(SFX_DIR / "hit_impact.wav")
    place(mixbuf, sfx_impact, T_LAND, gain=0.52, pan=0.0)
    place(mixbuf, sub_drop(0.8, f0=95, f1=34), T_LAND, gain=0.60, pan=0.0)
    place(mixbuf, paper_rustle(0.32, seed=45), T_LAND + 0.02, gain=0.35, pan=-0.1)

    # 8. Luxury Gold Seal Stamp (3.04s)
    sfx_pop = load_wav(SFX_DIR / "pop_clean.wav")
    place(mixbuf, sfx_pop, T_SEAL, gain=0.36, pan=0.2)
    place(mixbuf, sfx_chime, T_SEAL + 0.02, gain=0.25, pan=0.25)

    # 9. Dynamic Gold Sheen Sweep (3.14s)
    place(mixbuf, sheen_shimmer(0.50), T_SHEEN[0], gain=0.28, pan=0.1)

    # 10. Series Name Stamped (3.12s)
    place(mixbuf, sfx_pop, T_NAME[0], gain=0.24, pan=-0.15)

    # 10b. Crimson Red Confidential Stamp (3.24s)
    place(mixbuf, sfx_pop, T_STAMP[0], gain=0.34, pan=-0.15)
    place(mixbuf, sub_drop(0.4, f0=85, f1=40), T_STAMP[0], gain=0.30, pan=-0.15)

    # 11. EP 03 Badge Stamp (3.62s)
    place(mixbuf, sfx_impact, T_BADGE[0], gain=0.32, pan=0.0)
    place(mixbuf, sfx_pop, T_BADGE[0] + 0.02, gain=0.26, pan=0.05)

    # 12. Episode Title Reveal (3.82s)
    place(mixbuf, sfx_whoosh, T_TITLE[0], gain=0.22, pan=0.1)

    # Soft tape saturation
    peak = float(np.max(np.abs(mixbuf))) or 1.0
    mixbuf = np.tanh(mixbuf / peak * 1.15) / np.tanh(1.15) * 0.92
    data = (np.clip(mixbuf, -1.0, 1.0) * 32767).astype(np.int16)

    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    return path


# --------------------------------------------------------------------------- output
def integrated_lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
                          "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    vals = re.findall(r"I:\s+(-?\d+\.\d+)\s+LUFS", out)
    return float(vals[-1]) if vals else -14.0


def render_video(path, cfg, with_audio=True):
    audio = Path(tempfile.mkdtemp()) / "intro_mix.wav" if with_audio else None
    if audio:
        build_audio(audio)
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if audio:
        cmd += ["-i", str(audio)]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
           "-movflags", "+faststart"]
    if audio:
        gain = max(-12.0, min(12.0, -14.0 - integrated_lufs(audio)))
        cmd += ["-map", "0:v:0", "-map", "1:a:0", "-c:a", "aac", "-b:a", "192k",
                "-af", f"volume={gain:.2f}dB,alimiter=limit=0.891:level=false",
                "-ar", "48000", "-shortest"]
    else:
        cmd += ["-an"]
    cmd += [str(path)]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(int(round(DURATION * FPS))):
        p.stdin.write(cfg.frame(i / FPS).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        raise SystemExit("ffmpeg failed")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Render the NEPSE FILES series intro.")
    ap.add_argument("out", help=".mp4 for the full video, .png for a single frame, .wav for sound")
    ap.add_argument("--ep", type=int, default=1, help="episode number")
    ap.add_argument("--title", default="", help="episode title")
    ap.add_argument("--name", default="NEPSE FILES")
    ap.add_argument("--tagline", default="Every price has a story")
    ap.add_argument("--label", default="NEPSE · DAILY")
    ap.add_argument("--font", help="path to a .ttf/.otf bold font")
    ap.add_argument("--at", type=float, default=3.8, help="time of the frame for .png output")
    ap.add_argument("--no-audio", action="store_true", help="render a silent video")
    ap.add_argument("--audio-only", action="store_true", help="write only the mix to a .wav")
    a = ap.parse_args()
    custom_font = a.font
    intro = Intro(name=a.name, tagline=a.tagline, ep=a.ep, title=a.title, label=a.label)
    if a.audio_only:
        build_audio(a.out)
    elif a.out.lower().endswith(".png"):
        intro.frame(a.at).save(a.out)
    else:
        render_video(a.out, intro, with_audio=not a.no_audio)
