// cue-motion-kit — word-cued easing, keyframes, focal camera and transition primitives.
// Every helper takes a time `t` in seconds and a cue time; no episode content.
import React from "react";
import { interpolate, spring } from "remotion";
import { colors, font } from "../theme";
import { clamp01 } from "./timing";

const FPS = 30;

/** 0→1 cubic ease-out starting at `from`. */
export const ramp = (t: number, from: number, dur = 0.45): number => 1 - Math.pow(1 - clamp01((t - from) / dur), 3);

/** 0→1 smoothstep between two times (camera moves). */
export const glide = (t: number, from: number, to: number): number => {
  const p = clamp01((t - from) / Math.max(0.001, to - from));
  return p * p * (3 - 2 * p);
};

/** Overshooting spring that starts at a cue. */
export const springIn = (t: number, cue: number, stiffness = 170, damping = 12): number => {
  const frames = (t - cue) * FPS;
  return frames <= 0 ? 0 : spring({ frame: frames, fps: FPS, config: { damping, mass: 0.55, stiffness } });
};

/** Fades in at `from`, out at `to`. */
export const windowed = (t: number, from: number, to: number, fadeIn = 0.25, fadeOut = 0.22): number =>
  Math.min(ramp(t, from, fadeIn), 1 - ramp(t, to - fadeOut, fadeOut));

/** Smoothstep interpolation over [time, value] keyframes. */
export const keyframes = (t: number, k: [number, number][]): number => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    if (t <= t1) return v0 + (v1 - v0) * glide(t, t0, t1);
  }
  return k[k.length - 1][1];
};

/** Linear keyframes — for value paths that must hit a level exactly on a word. */
export const linearKeys = (t: number, k: [number, number][]): number =>
  interpolate(t, k.map((p) => p[0]), k.map((p) => p[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/**
 * Focal camera: keeps the focal point (fx, fy) at the frame centre (cx, cy) while
 * zooming; content is clipped to a vertical band so it never crosses the captions.
 */
export const FocalCamera: React.FC<{
  t: number;
  zoom?: [number, number][];
  fx?: [number, number][];
  fy?: [number, number][];
  centerX?: number;
  centerY?: number;
  clipTop?: number;
  clipBottom?: number;
  children: React.ReactNode;
}> = ({ t, zoom = [[0, 1]], fx = [[0, 540]], fy = [[0, 895]], centerX = 540, centerY = 895, clipTop = 470, clipBottom = 1282, children }) => {
  const s = keyframes(t, zoom);
  const x = keyframes(t, fx);
  const y = keyframes(t, fy);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: clipTop,
        height: clipBottom - clipTop,
        overflow: "hidden",
        maskImage: "linear-gradient(to bottom, transparent 0, black 26px, black calc(100% - 26px), transparent 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: -clipTop,
          width: 1080,
          height: 1920,
          transformOrigin: "0 0",
          transform: `translate(${centerX - x * s}px, ${centerY - y * s}px) scale(${s})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Whip wipe across a cut (visible cause for a whoosh). */
export const Whip: React.FC<{ t: number; at: number; dir?: 1 | -1; color?: string }> = ({ t, at, dir = 1, color = colors.paper }) => {
  const d = 0.42;
  const p = (t - (at - d / 2)) / d;
  if (p <= 0 || p >= 1) return null;
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const x = dir * (-1300 + 2600 * e);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 150, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -40, bottom: -40, left: x - 120, width: 1320, background: color, boxShadow: `${-dir * 40}px 0 60px rgba(23,33,28,0.10)` }} />
    </div>
  );
};

/** Soft symmetric dip through a colour centred on a cut (calm alternative to a flash). */
export const Dip: React.FC<{ t: number; at: number; half?: number; color?: string }> = ({ t, at, half = 0.22, color = colors.paper }) => {
  const d = Math.abs(t - at);
  if (d >= half) return null;
  const o = 1 - d / half;
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: o * o * (3 - 2 * o), zIndex: 160 }} />;
};

/** Quick flash for energetic hand-offs. */
export const Flash: React.FC<{ t: number; at: number; dur?: number; color?: string }> = ({ t, at, dur = 0.24, color = "#FFFFFF" }) => {
  const p = (t - at) / dur;
  if (p < -0.4 || p > 1) return null;
  const o = p < 0 ? (p + 0.4) / 0.4 : 1 - p;
  return <div style={{ position: "absolute", inset: 0, background: color, opacity: 0.85 * clamp01(o), zIndex: 160 }} />;
};

/** Outlined stamp that slams in (REJECTED, RECOVERY, NO GUARANTEE…). */
export const Stamp: React.FC<{
  t: number;
  at: number;
  out?: number;
  text: string;
  color: string;
  x: number;
  y: number;
  size?: number;
  rotate?: number;
  fill?: boolean;
}> = ({ t, at, out, text, color, x, y, size = 64, rotate = -6, fill = false }) => {
  if (t < at) return null;
  const p = springIn(t, at, 260, 14);
  const o = out !== undefined ? 1 - ramp(t, out, 0.25) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${1.9 - 0.9 * p})`,
        opacity: Math.min(1, p * 1.6) * o,
        padding: `${size * 0.14}px ${size * 0.38}px`,
        border: `${Math.max(5, size * 0.09)}px solid ${color}`,
        borderRadius: size * 0.22,
        background: fill ? color : "rgba(255,255,255,0.92)",
        color: fill ? "#FFFFFF" : color,
        fontFamily: font,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: size * 0.04,
        whiteSpace: "nowrap",
        boxShadow: "0 18px 40px rgba(23,33,28,0.16)",
      }}
    >
      {text}
    </div>
  );
};

/** Vertical arrow drawn from y1 to y2 by `progress`, optional label. */
export const Arrow: React.FC<{
  x: number;
  y1: number;
  y2: number;
  color: string;
  progress: number;
  width?: number;
  label?: string;
  labelSide?: "left" | "right";
}> = ({ x, y1, y2, color, progress, width = 10, label, labelSide = "right" }) => {
  const p = clamp01(progress);
  if (p <= 0) return null;
  const yEnd = y1 + (y2 - y1) * p;
  const up = y2 < y1;
  const head = 30;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div
        style={{
          position: "absolute",
          left: x - width / 2,
          top: Math.min(y1, yEnd) + (up ? head * 0.6 : 0),
          width,
          height: Math.max(0, Math.abs(yEnd - y1) - head * 0.6),
          background: color,
          borderRadius: width,
        }}
      />
      <svg
        width={head * 2}
        height={head * 1.6}
        style={{ position: "absolute", left: x - head, top: up ? yEnd - 2 : yEnd - head * 1.6 + 2, transform: up ? "none" : "rotate(180deg)" }}
      >
        <polygon points={`${head},0 ${head * 2},${head * 1.6} 0,${head * 1.6}`} fill={color} />
      </svg>
      {label ? (
        <div
          style={{
            position: "absolute",
            top: (y1 + yEnd) / 2 - 26,
            left: labelSide === "right" ? x + 30 : undefined,
            right: labelSide === "left" ? 1080 - x + 30 : undefined,
            fontFamily: font,
            fontSize: 40,
            fontWeight: 900,
            color,
            opacity: clamp01(p * 2 - 0.6),
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
