// home-door — night house front: brick wall, carved wooden door frame (Newari lintel), warm lit doorway with a
// waiting mother silhouette, glowing lattice window, light spill on the lane. `arrive` (0..1) steps her forward
// with a hand to her chest; `glow` scales the lamp light. Emotional beat for night stories.
import React from "react";
import { katha } from "../theme";
import { clamp01 } from "./timing";

export const HomeDoor: React.FC<{ t: number; top?: number; arrive?: number; glow?: number }> = ({ t, top = 300, arrive = 0, glow = 1 }) => {
  const W = 1080;
  const H = 1000;
  const flick = 0.92 + 0.08 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
  const g = glow * flick;
  const a = clamp01(arrive);
  const ae = a * a * (3 - 2 * a);
  const DX = 560; // door centre
  const DW = 250;
  const DT = 300;
  const DB = 860;
  return (
    <div style={{ position: "absolute", left: 0, top, width: W, height: H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="hd-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3A2A26" />
            <stop offset="100%" stopColor="#24302F" />
          </linearGradient>
          <radialGradient id="hd-in" cx="50%" cy="40%" r="75%">
            <stop offset="0%" stopColor="#FFE2A3" />
            <stop offset="55%" stopColor="#F2A93B" />
            <stop offset="100%" stopColor="#9C5A17" />
          </radialGradient>
          <radialGradient id="hd-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFC766" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#FFC766" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="hd-spill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFD27A" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#FFD27A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="hd-wood" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5B3A22" />
            <stop offset="50%" stopColor="#7A5030" />
            <stop offset="100%" stopColor="#4A2E1A" />
          </linearGradient>
        </defs>
        {/* wall + bricks */}
        <rect x={0} y={0} width={W} height={DB} fill="url(#hd-wall)" />
        {Array.from({ length: 22 }, (_, r) =>
          Array.from({ length: 12 }, (_, c) => (
            <rect key={`${r}-${c}`} x={c * 96 + (r % 2) * 48 - 48} y={r * 40} width={92} height={36} rx={3} fill="#5A3B30" opacity={0.18 + 0.08 * ((r * 7 + c * 13) % 3)} />
          )),
        )}
        {/* halo around door */}
        <ellipse cx={DX} cy={(DT + DB) / 2} rx={420} ry={420} fill="url(#hd-halo)" opacity={g} />
        {/* window with lattice */}
        <g transform="translate(150 230)">
          <rect x={-12} y={-12} width={204} height={244} rx={8} fill="url(#hd-wood)" stroke={katha.ink} strokeWidth={4} />
          <rect x={0} y={0} width={180} height={220} fill="url(#hd-in)" opacity={0.85 * g} />
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`a${i}`} x1={i * 30 - 30} y1={0} x2={i * 30 + 190} y2={220} stroke="#4A2E1A" strokeWidth={6} />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`b${i}`} x1={i * 30 + 10} y1={0} x2={i * 30 - 210} y2={220} stroke="#4A2E1A" strokeWidth={6} />
          ))}
          <rect x={0} y={0} width={180} height={220} fill="none" stroke={katha.ink} strokeWidth={4} />
        </g>
        {/* door frame + carved lintel */}
        <rect x={DX - DW / 2 - 40} y={DT - 70} width={DW + 80} height={DB - DT + 70} fill="url(#hd-wood)" stroke={katha.ink} strokeWidth={4} />
        <path d={`M ${DX - DW / 2 - 70} ${DT - 70} L ${DX + DW / 2 + 70} ${DT - 70} L ${DX + DW / 2 + 40} ${DT - 120} L ${DX - DW / 2 - 40} ${DT - 120} Z`} fill="#6A4428" stroke={katha.ink} strokeWidth={4} strokeLinejoin="round" />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={DX - DW / 2 - 20 + i * ((DW + 40) / 8)} cy={DT - 95} r={7} fill="#3E2614" />
        ))}
        {/* lit doorway */}
        <rect x={DX - DW / 2} y={DT} width={DW} height={DB - DT} fill="url(#hd-in)" opacity={g} />
        {/* mother silhouette */}
        <g transform={`translate(${DX + 10 - 20 * ae} ${DB + 30 * ae}) scale(${1 + 0.06 * ae})`}>
          <path
            d="M -70 0 C -72 -120 -66 -230 -50 -300 C -40 -340 -20 -356 0 -358 C 22 -356 40 -340 50 -300 C 64 -230 70 -120 72 0 Z"
            fill="#1B1412"
          />
          <ellipse cx={0} cy={-400} rx={36} ry={42} fill="#1B1412" />
          <ellipse cx={-6} cy={-440} rx={24} ry={16} fill="#1B1412" />
          {/* sari drape over shoulder */}
          <path d="M -50 -300 C -10 -250 30 -200 66 -120 L 72 -90 C 30 -170 -10 -230 -56 -260 Z" fill="#2A1E1A" />
          {/* arm: on door frame → to chest */}
          <path
            d={a < 0.5 ? "M 46 -300 C 90 -300 110 -320 118 -340" : "M 40 -300 C 30 -270 10 -262 -6 -270"}
            fill="none"
            stroke="#1B1412"
            strokeWidth={26}
            strokeLinecap="round"
          />
        </g>
        {/* threshold + lane */}
        <rect x={0} y={DB} width={W} height={H - DB} fill="#2C3634" />
        <rect x={DX - DW / 2 - 60} y={DB} width={DW + 120} height={18} fill="#6A4428" stroke={katha.ink} strokeWidth={3} />
        <path d={`M ${DX - DW / 2} ${DB + 18} L ${DX + DW / 2} ${DB + 18} L ${DX + DW / 2 + 260} ${H} L ${DX - DW / 2 - 260} ${H} Z`} fill="url(#hd-spill)" opacity={g} />
      </svg>
    </div>
  );
};
