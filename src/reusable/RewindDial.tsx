import React from "react";
import { clamp01, colors } from "../theme";

/** "Turn back time" dial around a point: tick ring spins anticlockwise and a red arrow arc sweeps back
 *  from `from` to `to` (s). `p` 0..1 = visibility. Use for "years earlier", "rewind", "before that". */
export const RewindDial: React.FC<{ t: number; from: number; to: number; cx: number; cy: number; r?: number; p: number; color?: string }> = ({
  t, from, to, cx, cy, r: R = 215, p, color = colors.negative,
}) => {
  if (p <= 0.01) return null;
  const spin = -(t - from) * 260;
  const sweep = 300 * clamp01((t - from) / (to - from));
  const a0 = -90;
  const a1 = a0 - sweep;
  const pt = (deg: number, r = R) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const [x0, y0] = pt(a0);
  const [x1, y1] = pt(a1);
  const [hx1, hy1] = pt(a1 + 10, R - 18);
  const [hx2, hy2] = pt(a1 + 10, R + 18);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: p }} width={1080} height={1920}>
      <circle cx={cx} cy={cy} r={R + 34} fill="rgba(255,255,255,0.55)" stroke="rgba(23,33,28,0.18)" strokeWidth={2} />
      <g transform={`rotate(${spin} ${cx} ${cy})`}>
        {Array.from({ length: 60 }, (_, i) => {
          const [ax, ay] = pt(i * 6, R + 26);
          const [bx, by] = pt(i * 6, R + (i % 5 === 0 ? 8 : 18));
          return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={colors.ink} strokeWidth={i % 5 === 0 ? 4 : 2} strokeOpacity={i % 5 === 0 ? 0.7 : 0.35} strokeLinecap="round" />;
        })}
      </g>
      {sweep > 1 ? (
        <>
          <path d={`M ${x0} ${y0} A ${R} ${R} 0 ${sweep > 180 ? 1 : 0} 0 ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" />
          <polygon points={`${x1},${y1} ${hx1},${hy1} ${hx2},${hy2}`} fill={color} />
        </>
      ) : null}
    </svg>
  );
};
