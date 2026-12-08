// paper-ui-kit — clean-paper explainer primitives: cue-timed white Card, Chip, Pop number,
// Eyebrow label, horizontal HArrow and labelled Meter; useClock = real seconds inside a Sequence.
import React from "react";
import { useCurrentFrame } from "remotion";
import { FPS, colors, font } from "../theme";
import { FocalCamera, ramp, springIn } from "./motion";

export const GOLD_KEY = colors.keyword;
export const RED = colors.negative;
export const GREEN = colors.captionGreenOnPaper;

/** Optional cue warp (authored timeline ↔ real timeline, e.g. after `reel.py tighten`).
 *  Provide { warp, unwarp } from createCueWarp (timing.ts) at the composition root. */
export const CueWarpContext = React.createContext<{ warp: (t: number) => number; unwarp: (t: number) => number } | null>(null);
const IDENTITY = { warp: (t: number) => t, unwarp: (t: number) => t };
export const useCueWarp = () => React.useContext(CueWarpContext) ?? IDENTITY;

/** Authored-timeline time inside a Sequence whose authored start is `start` (real start = warp(start)). */
export const useClock = (start: number): number => {
  const w = useCueWarp();
  return w.unwarp(w.warp(start) + useCurrentFrame() / FPS);
};

/** Scene camera: `moves` = [time, zoom, focusX, focusY] smoothstep keyframes (repeat a row to hold).
 *  Identity is [t, 1, 540, centerY]. Content is clipped to the band clipTop–clipBottom (above captions). */
export const Cam: React.FC<{
  t: number;
  moves: [number, number, number, number][];
  centerY?: number;
  clipTop?: number;
  clipBottom?: number;
  children: React.ReactNode;
}> = ({ t, moves, centerY = 770, clipTop = 240, clipBottom = 1300, children }) => (
  <FocalCamera
    t={t}
    zoom={moves.map((m) => [m[0], m[1]] as [number, number])}
    fx={moves.map((m) => [m[0], m[2]] as [number, number])}
    fy={moves.map((m) => [m[0], m[3]] as [number, number])}
    centerY={centerY}
    clipTop={clipTop}
    clipBottom={clipBottom}
  >
    {children}
  </FocalCamera>
);

/** Slow ambient gold dust drifting upward (deterministic). Low opacity; sits behind or over paper. */
export const GoldDust: React.FC<{ t: number; count?: number; opacity?: number }> = ({ t, count = 22, opacity = 0.5 }) => (
  <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
    {Array.from({ length: count }, (_, i) => {
      const r = (k: number) => {
        const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      const speed = 18 + r(1) * 30;
      const y = 1500 - (((t * speed + r(2) * 1400) % 1400));
      const x = r(3) * 1080 + Math.sin(t * 0.6 + i) * 18;
      const size = 4 + r(4) * 8;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: 99, background: colors.keyword, opacity: opacity * (0.35 + 0.65 * r(5)), boxShadow: "0 0 10px rgba(255,182,39,0.6)" }} />;
    })}
  </div>
);


/** Eased 0.55 s entrance progress. */
export const enter = (t: number, at: number, dur = 0.55): number => ramp(t, at, dur);

/** White editorial card with an eased rise. */
export const Card: React.FC<{
  t: number;
  at: number;
  x: number;
  y: number;
  w: number;
  h?: number;
  accent?: string;
  pad?: number;
  out?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ t, at, x, y, w, h, accent, pad = 32, out, style, children }) => {
  const p = enter(t, at, 0.6);
  const o = out !== undefined ? 1 - ramp(t, out, 0.35) : 1;
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        padding: pad,
        boxSizing: "border-box",
        background: colors.white,
        borderRadius: 30,
        border: `2px solid ${accent ?? "rgba(23,33,28,0.10)"}`,
        boxShadow: colors.shadowSoft,
        opacity: p * o,
        transform: `translateY(${(1 - p) * 40}px)`,
        fontFamily: font,
        color: colors.ink,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Small uppercase label. */
export const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({
  children,
  color = colors.goldDeep,
  size = 26,
  style,
}) => (
  <div style={{ fontFamily: font, fontSize: size, fontWeight: 700, letterSpacing: size * 0.12, textTransform: "uppercase", color, ...style }}>{children}</div>
);

/** Big tabular number / word that springs in on its cue. */
export const Pop: React.FC<{
  t: number;
  at: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  stroke?: boolean;
  weight?: number;
  style?: React.CSSProperties;
}> = ({ t, at, children, size = 96, color = colors.ink, stroke = false, weight = 900, style }) => {
  if (t < at) return null;
  const p = springIn(t, at, 210, 15);
  return (
    <div
      style={{
        fontFamily: font,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.02,
        letterSpacing: -size * 0.025,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
        color,
        transform: `scale(${0.7 + 0.3 * p})`,
        opacity: Math.min(1, p * 1.5),
        ...(stroke ? { WebkitTextStroke: `${size >= 90 ? 2.8 : 2.2}px ${colors.ink}`, paintOrder: "stroke fill" } : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Horizontal arrow drawn left→right by progress. */
export const HArrow: React.FC<{ x: number; y: number; w: number; p: number; color?: string; thick?: number }> = ({ x, y, w, p, color = colors.ink, thick = 8 }) => {
  if (p <= 0) return null;
  const len = w * Math.min(1, p);
  return (
    <svg style={{ position: "absolute", left: x, top: y - 24, overflow: "visible" }} width={w} height={48}>
      <line x1={0} y1={24} x2={Math.max(0, len - 22)} y2={24} stroke={color} strokeWidth={thick} strokeLinecap="round" />
      <polygon points={`${len},24 ${len - 28},8 ${len - 28},40`} fill={color} />
    </svg>
  );
};

/** Pill chip. */
export const Chip: React.FC<{ t: number; at: number; children: React.ReactNode; color?: string; fill?: string; size?: number; style?: React.CSSProperties }> = ({
  t,
  at,
  children,
  color = colors.ink,
  fill = colors.white,
  size = 30,
  style,
}) => {
  if (t < at) return null;
  const p = springIn(t, at, 230, 16);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: `${size * 0.32}px ${size * 0.7}px`,
        borderRadius: 999,
        border: `2.5px solid ${color}`,
        background: fill,
        color,
        fontFamily: font,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 0.5,
        whiteSpace: "nowrap",
        transform: `scale(${0.75 + 0.25 * p})`,
        opacity: Math.min(1, p * 1.6),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Labelled horizontal meter that fills to `value` (0–1) by progress p. */
export const Meter: React.FC<{ value: number; p: number; color: string; label: string; tag: string; w?: number }> = ({ value, p, color, label, tag, w = 360 }) => (
  <div style={{ width: w }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: font, fontSize: 24, fontWeight: 700, color: colors.muted, marginBottom: 8 }}>
      <span>{label}</span>
      <span style={{ color }}>{tag}</span>
    </div>
    <div style={{ height: 26, borderRadius: 99, background: "rgba(23,33,28,0.08)", overflow: "hidden" }}>
      <div style={{ width: `${value * Math.max(0, Math.min(1, p)) * 100}%`, height: "100%", borderRadius: 99, background: color }} />
    </div>
  </div>
);
