// live-candle-stage — one large candle built live from a price path, with locked price
// pins, crosshair needle, braces, edge tags, a giant ticker and a buyers/sellers meter.
// Every value and label is a prop; cues are word timestamps (seconds).
import React from "react";
import { colors, font } from "../theme";
import { linearKeys, ramp, springIn as pop } from "./motion";
import { clamp01 } from "./timing";

const PALETTE = {
  paper: colors.paper,
  card: colors.white,
  ink: colors.ink,
  muted: colors.muted,
  green: colors.captionGreenOnPaper,
  neon: colors.positive,
  red: colors.negative,
  gold: colors.keyword,
  metallic: colors.goldMetallic,
} as const;

/** 1,234.56 formatting for index levels. */
export const fmt2 = (value: number): string => {
  const [whole, dec] = (Math.round(value * 100) / 100).toFixed(2).split(".");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec}`;
};

export type Geom = {
  top: number;
  bottom: number;
  min: number;
  max: number;
  cx: number; // candle centre x
  bodyW: number;
  left: number; // grid left
  right: number; // grid right
};

export const yOf = (g: Geom, price: number): number => g.bottom - ((price - g.min) / (g.max - g.min)) * (g.bottom - g.top);

/** Price grid with large tabular labels; `hot` ticks render bigger and ink. */
export const Grid: React.FC<{ g: Geom; ticks: number[]; hot?: number[]; prefix?: string; opacity?: number; decimals?: boolean }> = ({
  g,
  ticks,
  hot = [],
  prefix = "",
  opacity = 1,
  decimals = false,
}) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    {ticks.map((tick) => {
      const y = yOf(g, tick);
      const on = hot.some((h) => Math.abs(h - tick) < 1e-6);
      return (
        <React.Fragment key={tick}>
          <div style={{ position: "absolute", left: g.left, right: 1080 - g.right, top: y, height: on ? 2 : 1.5, background: on ? "rgba(23,33,28,0.20)" : "rgba(23,33,28,0.08)" }} />
          <div
            style={{
              position: "absolute",
              left: 72,
              top: y - 20,
              fontFamily: font,
              fontSize: on ? 34 : 28,
              fontWeight: on ? 800 : 600,
              color: on ? PALETTE.ink : "rgba(104,115,108,0.75)",
              fontVariantNumeric: "tabular-nums",
              letterSpacing: -0.5,
            }}
          >
            {prefix}
            {decimals ? fmt2(tick) : tick.toLocaleString("en-US")}
          </div>
        </React.Fragment>
      );
    })}
  </div>
);

/** A single candle. Values may be live (animated every frame). */
export const Candle: React.FC<{
  g: Geom;
  open: number;
  high: number;
  low: number;
  close: number;
  cx?: number;
  bodyW?: number;
  tone?: "auto" | "green" | "red";
  opacity?: number;
  ghost?: boolean;
  glow?: number;
  highlight?: "body" | "upper" | "lower" | "both" | null;
  dim?: number;
}> = ({ g, open, high, low, close, cx, bodyW, tone = "auto", opacity = 1, ghost = false, glow = 0, highlight = null, dim = 0 }) => {
  const w = bodyW ?? g.bodyW;
  const x = cx ?? g.cx;
  const isGreen = tone === "green" || (tone === "auto" && close >= open);
  const color = isGreen ? PALETTE.green : PALETTE.red;
  const yHigh = yOf(g, high);
  const yLow = yOf(g, low);
  const yTop = yOf(g, Math.max(open, close));
  const yBot = yOf(g, Math.min(open, close));
  const bodyH = Math.max(8, yBot - yTop);
  const wickW = Math.max(8, w * 0.045);
  const hiGlow = (part: "body" | "upper" | "lower"): boolean => highlight === part || (highlight === "both" && part !== "body");
  const partOpacity = (part: "body" | "upper" | "lower"): number => (highlight && !hiGlow(part) ? 1 - 0.65 * dim : 1);
  const glowShadow = (on: boolean): string => (on ? `0 0 0 6px rgba(255,182,39,0.55), 0 0 40px rgba(255,182,39,0.65)` : "none");
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      {/* upper wick */}
      <div
        style={{
          position: "absolute",
          left: x - wickW / 2,
          top: yHigh,
          width: wickW,
          height: Math.max(0, yTop - yHigh + 2),
          background: color,
          borderRadius: wickW,
          opacity: partOpacity("upper"),
          boxShadow: glowShadow(hiGlow("upper")),
        }}
      />
      {/* lower wick */}
      <div
        style={{
          position: "absolute",
          left: x - wickW / 2,
          top: yTop + bodyH - 2,
          width: wickW,
          height: Math.max(0, yLow - (yTop + bodyH) + 2),
          background: color,
          borderRadius: wickW,
          opacity: partOpacity("lower"),
          boxShadow: glowShadow(hiGlow("lower")),
        }}
      />
      {/* body */}
      <div
        style={{
          position: "absolute",
          left: x - w / 2,
          top: yTop,
          width: w,
          height: bodyH,
          borderRadius: Math.min(14, bodyH / 2),
          background: ghost ? "rgba(255,255,255,0.6)" : color,
          border: ghost ? `4px dashed ${color}` : "none",
          opacity: partOpacity("body"),
          boxShadow: hiGlow("body")
            ? glowShadow(true)
            : glow > 0
              ? `0 0 ${50 * glow}px ${isGreen ? "rgba(63,191,0,0.45)" : "rgba(245,46,39,0.40)"}, 0 18px 36px rgba(23,33,28,0.14)`
              : ghost
                ? "none"
                : "0 18px 36px rgba(23,33,28,0.14)",
        }}
      />
    </div>
  );
};

/** Live price needle: a crosshair line at the current price with a counting pill. */
export const Needle: React.FC<{ g: Geom; price: number; opacity: number; decimals?: boolean; prefix?: string; color?: string; pill?: boolean }> = ({
  g,
  price,
  opacity,
  decimals = false,
  prefix = "Rs ",
  color = PALETTE.ink,
  pill = false,
}) => {
  if (opacity <= 0) return null;
  const y = yOf(g, price);
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <div style={{ position: "absolute", left: g.left, right: 1080 - g.right, top: y - 1.5, height: 3, background: color, opacity: 0.85 }} />
      <div
        style={{
          position: "absolute",
          left: g.cx - 13,
          top: y - 13,
          width: 26,
          height: 26,
          borderRadius: 13,
          background: PALETTE.gold,
          border: `4px solid ${PALETTE.ink}`,
          boxShadow: "0 0 24px rgba(255,182,39,0.9)",
        }}
      />
      {pill ? <div
        style={{
          position: "absolute",
          right: 1080 - g.right,
          top: y - 40,
          padding: "6px 18px",
          borderRadius: 14,
          background: color,
          color: "#FFFFFF",
          fontFamily: font,
          fontWeight: 800,
          fontSize: 50,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: -1,
          boxShadow: "0 14px 30px rgba(23,33,28,0.22)",
          whiteSpace: "nowrap",
        }}
      >
        {prefix}
        {decimals ? fmt2(price) : Math.round(price).toString()}
      </div> : null}
    </div>
  );
};

/** Locked level: dashed line from candle to badge + big value badge, pops on its cue. */
export const Pin: React.FC<{
  g: Geom;
  t: number;
  at: number;
  price: number;
  tag: string;
  color: string;
  value?: string;
  dy?: number; // badge vertical offset to avoid collisions
  side?: "right" | "left";
  out?: number;
  size?: number;
}> = ({ g, t, at, price, tag, color, value, dy = 0, side = "right", out, size = 50 }) => {
  if (t < at) return null;
  const p = pop(t, at, 220, 13);
  const o = out !== undefined ? 1 - ramp(t, out, 0.25) : 1;
  const draw = ramp(t, at, 0.3);
  const y = yOf(g, price);
  const lineFrom = side === "right" ? g.cx : g.left;
  const lineTo = side === "right" ? g.right - 30 : g.cx;
  const ring = clamp01((t - at) / 0.6);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: lineFrom,
          top: y - 1.5,
          width: (lineTo - lineFrom) * draw,
          height: 3,
          backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 16px, transparent 16px 26px)`,
        }}
      />
      {ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: g.cx - 60,
            top: y - 60,
            width: 120,
            height: 120,
            borderRadius: 60,
            border: `5px solid ${color}`,
            opacity: 0.6 * (1 - ring),
            transform: `scale(${0.4 + 1.2 * ring})`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          [side === "right" ? "right" : "left"]: side === "right" ? 1080 - g.right : 72,
          top: y - size * 0.82 + dy,
          transform: `scale(${0.6 + 0.4 * p})`,
          transformOrigin: side === "right" ? "right center" : "left center",
          opacity: clamp01(p * 1.5),
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: `${size * 0.14}px ${size * 0.34}px`,
          borderRadius: 16,
          background: PALETTE.card,
          border: `4px solid ${color}`,
          boxShadow: "0 16px 34px rgba(23,33,28,0.16)",
          fontFamily: font,
          whiteSpace: "nowrap",
        } as React.CSSProperties}
      >
        <span style={{ fontSize: size * 0.46, fontWeight: 900, letterSpacing: 2, color }}>{tag}</span>
        {value ? (
          <span style={{ fontSize: size, fontWeight: 800, color: PALETTE.ink, fontVariantNumeric: "tabular-nums", letterSpacing: -1 }}>{value}</span>
        ) : null}
      </div>
    </div>
  );
};

/** Vertical bracket with a big label beside the candle. */
export const Brace: React.FC<{
  g: Geom;
  from: number;
  to: number;
  x: number;
  label: string;
  color: string;
  progress: number;
  side?: "right" | "left";
  size?: number;
}> = ({ g, from, to, x, label, color, progress, side = "right", size = 56 }) => {
  const p = clamp01(progress);
  if (p <= 0) return null;
  const y1 = yOf(g, Math.max(from, to));
  const y2 = yOf(g, Math.min(from, to));
  const mid = (y1 + y2) / 2;
  const half = ((y2 - y1) / 2) * p;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: x - 3, top: mid - half, width: 6, height: half * 2, background: color, borderRadius: 3 }} />
      <div style={{ position: "absolute", left: side === "right" ? x - 3 : x - 21, top: mid - half - 3, width: 24, height: 6, background: color, borderRadius: 3 }} />
      <div style={{ position: "absolute", left: side === "right" ? x - 3 : x - 21, top: mid + half - 3, width: 24, height: 6, background: color, borderRadius: 3 }} />
      <div
        style={{
          position: "absolute",
          top: mid - size * 0.66,
          [side === "right" ? "left" : "right"]: side === "right" ? x + 34 : 1080 - x + 34,
          fontFamily: font,
          fontWeight: 900,
          fontSize: size,
          letterSpacing: -1,
          color,
          opacity: clamp01(p * 2 - 0.5),
          transform: `translateX(${(side === "right" ? -1 : 1) * 30 * (1 - p)}px)`,
          whiteSpace: "nowrap",
        } as React.CSSProperties}
      >
        {label}
      </div>
    </div>
  );
};

/** Buyers vs sellers tug meter: `balance` in [-1 sellers … +1 buyers]. */
export const TugMeter: React.FC<{ balance: number; opacity: number; top: number }> = ({ balance, opacity, top }) => {
  if (opacity <= 0) return null;
  const b = Math.max(-1, Math.min(1, balance));
  const split = 50 + b * 38;
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top, opacity, fontFamily: font }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 900, letterSpacing: 2, marginBottom: 10 }}>
        <span style={{ color: PALETTE.green }}>BUYERS</span>
        <span style={{ color: PALETTE.red }}>SELLERS</span>
      </div>
      <div style={{ position: "relative", height: 30, borderRadius: 15, overflow: "hidden", background: PALETTE.red, boxShadow: "0 10px 24px rgba(23,33,28,0.14)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${split}%`, background: PALETTE.green }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: `calc(${split}% - 22px)`,
          top: 38,
          width: 44,
          height: 44,
          borderRadius: 22,
          background: PALETTE.card,
          border: `5px solid ${PALETTE.ink}`,
          boxShadow: "0 8px 18px rgba(23,33,28,0.25)",
        }}
      />
    </div>
  );
};

/** Giant live price ticker in the headline zone; tag = last locked level. */
export const Ticker: React.FC<{
  t: number;
  from: number;
  until: number;
  price: number;
  pins: { at: number; tag: string; color: string }[];
  decimals?: boolean;
  prefix?: string;
}> = ({ t, from, until, price, pins, decimals = false, prefix = "Rs " }) => {
  if (t < from - 0.05 || t >= until + 0.3) return null;
  const o = Math.min(ramp(t, from - 0.05, 0.2), 1 - ramp(t, until, 0.25));
  const lock = [...pins].reverse().find((p) => t >= p.at);
  const kick = lock ? pop(t, lock.at, 320, 12) : 1;
  const color = lock ? (lock.color === PALETTE.metallic ? PALETTE.gold : lock.color) : PALETTE.muted;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 226, textAlign: "center", opacity: o, fontFamily: font }}>
      <div
        style={{
          display: "inline-block",
          padding: "4px 22px",
          borderRadius: 12,
          background: lock ? color : "rgba(23,33,28,0.08)",
          color: lock && color !== PALETTE.gold ? "#FFFFFF" : PALETTE.ink,
          border: lock && color === PALETTE.gold ? `3px solid ${colors.ink}` : "none",
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: 4,
          transform: `scale(${1.25 - 0.25 * kick})`,
        }}
      >
        {lock ? lock.tag : "LIVE"}
      </div>
      <div
        style={{
          fontSize: decimals ? 118 : 136,
          fontWeight: 900,
          lineHeight: 1.05,
          letterSpacing: -3,
          color: PALETTE.ink,
          fontVariantNumeric: "tabular-nums",
          transform: `scale(${1.08 - 0.08 * kick})`,
        }}
      >
        <span style={{ fontSize: decimals ? 0 : 70, fontWeight: 800, color: PALETTE.muted }}>{decimals ? "" : prefix}</span>
        {decimals ? fmt2(price) : Math.round(price)}
      </div>
    </div>
  );
};


/** Small edge label pinned to a candle body edge (OPEN / CLOSE). */
export const EdgeTag: React.FC<{ x: number; y: number; text: string; color: string; side: "left" | "right"; p: number }> = ({ x, y, text, color, side, p }) => {
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y - 26,
        [side === "left" ? "right" : "left"]: side === "left" ? 1080 - x : x,
        padding: "6px 14px",
        borderRadius: 12,
        background: PALETTE.card,
        border: `3.5px solid ${color}`,
        boxShadow: "0 10px 22px rgba(23,33,28,0.14)",
        fontFamily: font,
        fontSize: 28,
        fontWeight: 900,
        letterSpacing: 2,
        color,
        whiteSpace: "nowrap",
        opacity: clamp01(p * 1.5),
        transform: `translateX(${(side === "left" ? 1 : -1) * 24 * (1 - p)}px) scale(${0.7 + 0.3 * p})`,
      } as React.CSSProperties}
    >
      {text}
    </div>
  );
};


/** Live OHLC from a price path; linear keys hit each spoken level exactly on its word. */
export const liveOHLC = (path: [number, number][], t: number): { o: number; h: number; l: number; c: number; on: boolean } => {
  const c = linearKeys(t, path);
  const passed = path.filter((p) => p[0] <= t).map((p) => p[1]);
  const o = path[0][1];
  return { o, c, h: Math.max(o, c, ...passed), l: Math.min(o, c, ...passed), on: t >= path[0][0] };
};
