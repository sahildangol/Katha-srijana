// callout — explainer label with a leader line: dot on the object, elbow, uppercase Poppins 600 label (video_016
// style). Absolute px on the 1080×1920 canvas. Labels name objects or data only; never restate the narration.
import React from "react";
import { font, katha } from "../theme";
import { clamp01 } from "./timing";

export const Callout: React.FC<{
  t: number;
  at: number;
  out?: number;
  /** Point on the object. */
  x: number;
  y: number;
  /** Label anchor (end of the shelf). */
  lx: number;
  ly: number;
  text: string;
  color?: string;
  size?: number;
  /** Text colour; defaults to `color`. */
  ink?: string;
}> = ({ t, at, out, x, y, lx, ly, text, color = katha.ink, size = 26, ink }) => {
  if (t < at) return null;
  const p = clamp01((t - at) / 0.45);
  const e = 1 - Math.pow(1 - p, 3);
  const o = out === undefined ? 1 : 1 - clamp01((t - out) / 0.3);
  const right = lx >= x;
  // leader: object → elbow (x→ ly) → label
  const segV = Math.abs(ly - y);
  const segH = Math.abs(lx - x);
  const total = segV + segH || 1;
  const drawn = e * total;
  const vy = y + Math.sign(ly - y) * Math.min(segV, drawn);
  const hx = x + Math.sign(lx - x) * Math.max(0, drawn - segV);
  const textO = clamp01((t - at - 0.3) / 0.25);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={x} cy={y} r={7} fill={color} />
        <circle cx={x} cy={y} r={14 + 4 * Math.sin(t * 4)} fill="none" stroke={color} strokeWidth={2} strokeOpacity={0.35} />
        <path d={`M ${x} ${y} L ${x} ${vy} ${drawn > segV ? `L ${hx} ${ly}` : ""}`} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" />
      </svg>
      <div
        style={{
          position: "absolute",
          top: ly - size * 0.75,
          ...(right ? { left: lx + 12 } : { right: 1080 - lx + 12 }),
          opacity: textO,
          transform: `translateX(${(1 - textO) * (right ? -10 : 10)}px)`,
          fontFamily: font,
          fontWeight: 700,
          fontSize: size,
          letterSpacing: size * 0.08,
          textTransform: "uppercase",
          color: ink ?? color,
          whiteSpace: "nowrap",
          padding: "4px 12px",
          borderRadius: 10,
          background: "rgba(251,248,241,0.92)",
          boxShadow: "0 4px 12px rgba(20,32,31,0.10)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
