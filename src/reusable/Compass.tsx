// compass — line-art compass rose with N/E/S/W, a swinging needle and optional direction tags.
import React from "react";
import { font, katha } from "../theme";

export type CompassTag = { dir: "N" | "S" | "E" | "W"; text: string; p: number; color?: string };

export const Compass: React.FC<{
  size?: number;
  /** Needle angle in degrees (0 = pointing up / north). */
  angle: number;
  /** Night styling (light strokes). */
  dark?: boolean;
  /** 0..1 reveal (scale + fade). */
  p?: number;
  /** Highlight a cardinal letter (marigold glow). */
  glow?: "N" | "S" | "E" | "W";
  tags?: CompassTag[];
  style?: React.CSSProperties;
}> = ({ size = 240, angle, dark = false, p = 1, glow, tags = [], style }) => {
  const ink = dark ? "#F4EEE2" : katha.ink;
  const face = dark ? "rgba(244,238,226,0.06)" : "#FBF8F1";
  const r = size / 2;
  const letters: { d: "N" | "E" | "S" | "W"; x: number; y: number }[] = [
    { d: "N", x: r, y: size * 0.16 },
    { d: "E", x: size * 0.84, y: r },
    { d: "S", x: r, y: size * 0.84 },
    { d: "W", x: size * 0.16, y: r },
  ];
  const tagPos: Record<CompassTag["dir"], React.CSSProperties> = {
    N: { left: r, top: -18, transform: "translate(-50%, -100%)" },
    S: { left: r, top: size + 18, transform: "translate(-50%, 0)" },
    E: { left: size + 18, top: r, transform: "translate(0, -50%)" },
    W: { left: -18, top: r, transform: "translate(-100%, -50%)" },
  };
  return (
    <div style={{ position: "relative", width: size, height: size, opacity: p, transform: `scale(${0.85 + 0.15 * p})`, ...style }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
        <circle cx={r} cy={r} r={r - 4} fill={face} stroke={ink} strokeWidth={4} />
        <circle cx={r} cy={r} r={r * 0.72} fill="none" stroke={ink} strokeOpacity={0.25} strokeWidth={2} />
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i * 10 * Math.PI) / 180;
          const long = i % 9 === 0;
          const r1 = r - 8;
          const r2 = r - (long ? 26 : 16);
          return <line key={i} x1={r + r1 * Math.sin(a)} y1={r - r1 * Math.cos(a)} x2={r + r2 * Math.sin(a)} y2={r - r2 * Math.cos(a)} stroke={ink} strokeOpacity={long ? 0.9 : 0.4} strokeWidth={long ? 4 : 2} strokeLinecap="round" />;
        })}
        {letters.map((l) => (
          <text
            key={l.d}
            x={l.x}
            y={l.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={font}
            fontWeight={800}
            fontSize={size * 0.12}
            fill={glow === l.d ? katha.marigold : ink}
            style={glow === l.d ? { filter: `drop-shadow(0 0 ${size * 0.05}px ${katha.marigold})` } : undefined}
          >
            {l.d}
          </text>
        ))}
        <g transform={`rotate(${angle} ${r} ${r})`}>
          <polygon points={`${r},${r * 0.3} ${r + size * 0.06},${r} ${r - size * 0.06},${r}`} fill={katha.sindoor} />
          <polygon points={`${r},${r * 1.7} ${r + size * 0.06},${r} ${r - size * 0.06},${r}`} fill={ink} fillOpacity={0.85} />
          <circle cx={r} cy={r} r={size * 0.035} fill={katha.marigold} stroke={ink} strokeWidth={2} />
        </g>
      </svg>
      {tags.map((tag) => (
        <div
          key={tag.dir}
          style={{
            position: "absolute",
            ...tagPos[tag.dir],
            opacity: tag.p,
            padding: "10px 18px",
            borderRadius: 18,
            background: dark ? "rgba(14,26,28,0.85)" : "#FBF8F1",
            border: `3px solid ${tag.color ?? katha.teal}`,
            color: ink,
            fontFamily: font,
            fontWeight: 700,
            fontSize: Math.max(26, size * 0.085),
            whiteSpace: "nowrap",
          }}
        >
          {tag.text}
        </div>
      ))}
    </div>
  );
};
