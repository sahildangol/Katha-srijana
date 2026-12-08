// people-grid — "1 in N" pictogram: a grid of person icons that pop in row by row; every `every`-th icon
// (or the listed indices) fills with the highlight colour on its own cue. Story-independent.
import React from "react";
import { clamp01, colors, font } from "../theme";

const Person: React.FC<{ size: number; fill: string; stroke: string }> = ({ size, fill, stroke }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 40 50" style={{ display: "block", overflow: "visible" }}>
    <circle cx={20} cy={11} r={8.5} fill={fill} stroke={stroke} strokeWidth={1.6} />
    <path d="M4 48 C4 32 10 24 20 24 C30 24 36 32 36 48 Z" fill={fill} stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

export const PeopleGrid: React.FC<{
  t: number;
  /** Icons per row and number of rows. */
  cols?: number;
  rows?: number;
  /** Icon width in px (height = 1.25×). */
  size?: number;
  gap?: number;
  /** Time the grid starts popping in (s); icons stagger by `stagger`. */
  at: number;
  stagger?: number;
  /** Highlight every N-th icon… */
  every?: number;
  /** …starting when (s); highlighted icons fill one after another. */
  markAt: number;
  color?: string;
  /** Optional big caption under the grid (e.g. "1 in 4"). */
  label?: string;
  sub?: string;
}> = ({ t, cols = 5, rows = 4, size = 120, gap = 28, at, stagger = 0.03, every = 4, markAt, color = colors.negative, label, sub }) => {
  const n = cols * rows;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: font }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap }}>
        {Array.from({ length: n }, (_, i) => {
          const p = clamp01((t - at - i * stagger) / 0.35);
          const e = 1 - Math.pow(1 - p, 3);
          const marked = (i + 1) % every === 0;
          const k = Math.floor(i / every);
          const m = marked ? clamp01((t - markAt - k * 0.12) / 0.3) : 0;
          const fill = m > 0 ? `color-mix(in srgb, ${color} ${Math.round(m * 100)}%, #FFFFFF)` : "#FFFFFF";
          return (
            <div key={i} style={{ opacity: e, transform: `translateY(${(1 - e) * 18}px) scale(${1 + 0.08 * Math.sin(Math.PI * m)})` }}>
              <Person size={size} fill={fill} stroke={m > 0.5 ? color : "rgba(23,33,28,0.55)"} />
            </div>
          );
        })}
      </div>
      {label && (
        <div style={{ marginTop: 34, fontSize: 104, fontWeight: 900, letterSpacing: -3, lineHeight: 1, color: colors.ink, opacity: clamp01((t - markAt) / 0.4) }}>
          {label}
        </div>
      )}
      {sub && <div style={{ marginTop: 10, fontSize: 32, fontWeight: 600, color: colors.muted, opacity: clamp01((t - markAt - 0.2) / 0.4) }}>{sub}</div>}
    </div>
  );
};
