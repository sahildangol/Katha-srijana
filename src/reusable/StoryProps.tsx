// story-props — small shaded illustrated props for Day/Night story explainers: StopHand (traffic-police white
// glove, raised palm), StringLights (party bulbs swag), DrinkGlass (tumbler with ice), all pure functions of t.
import React from "react";
import { katha } from "../theme";
import { springIn } from "./motion";

export const StopHand: React.FC<{ t: number; at: number; x: number; y: number; size?: number }> = ({ t, at, x, y, size = 360 }) => {
  if (t < at) return null;
  const p = springIn(t, at, 200, 12);
  const shake = Math.sin((t - at) * 10) * 3 * Math.max(0, 1 - (t - at) / 1.2);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 1.4, transform: `scale(${0.5 + 0.5 * p}) rotate(${shake}deg)`, opacity: Math.min(1, p * 1.5), transformOrigin: "50% 100%" }}>
      <svg width="100%" height="100%" viewBox="-120 -200 240 340">
        <defs>
          <linearGradient id="sh-glove" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#D9DEDE" />
          </linearGradient>
          <linearGradient id="sh-sleeve" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5C8FBF" />
            <stop offset="100%" stopColor="#3D6E9E" />
          </linearGradient>
        </defs>
        <ellipse cx={0} cy={130} rx={90} ry={12} fill="rgba(20,32,31,0.15)" />
        {/* sleeve (traffic police light blue) */}
        <path d="M -62 40 L 62 40 L 70 130 L -70 130 Z" fill="url(#sh-sleeve)" stroke={katha.ink} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-66} y={30} width={132} height={22} rx={6} fill="#FFFFFF" stroke={katha.ink} strokeWidth={4} />
        {/* palm + fingers */}
        <path
          d="M -58 34 C -64 -10 -66 -40 -64 -70 C -63 -86 -42 -88 -40 -70 L -38 -40 L -36 -130 C -35 -150 -12 -150 -12 -130 L -10 -60 L -8 -150 C -7 -172 18 -172 18 -150 L 18 -60 L 22 -136 C 23 -156 46 -156 46 -136 L 44 -50 L 48 -100 C 50 -118 72 -116 70 -98 L 62 -10 C 60 20 52 34 50 34 Z"
          fill="url(#sh-glove)"
          stroke={katha.ink}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M -40 -20 C -20 -6 20 -6 40 -18" fill="none" stroke={katha.ink} strokeWidth={2.5} strokeOpacity={0.35} strokeLinecap="round" />
      </svg>
    </div>
  );
};

export const StringLights: React.FC<{ t: number; y?: number; sag?: number; count?: number; on?: number }> = ({ t, y = 300, sag = 90, count = 14, on = 1 }) => {
  const pts = Array.from({ length: count }, (_, i) => {
    const u = i / (count - 1);
    return { x: 40 + u * 1000, y: y + Math.sin(u * Math.PI) * sag };
  });
  const colorsList = [katha.marigold, katha.sindoor, katha.tealLight, "#FFE6A8"];
  return (
    <svg width={1080} height={y + sag + 80} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d={`M 40 ${y} Q 540 ${y + sag * 2} 1040 ${y}`} fill="none" stroke="#2A2422" strokeWidth={3} />
      {pts.map((p, i) => {
        const c = colorsList[i % colorsList.length];
        const tw = (0.6 + 0.4 * Math.sin(t * 5 + i * 1.7)) * on;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y + 6})`}>
            <circle r={26} fill={c} opacity={0.25 * tw} />
            <rect x={-5} y={-8} width={10} height={8} fill="#3A3330" />
            <ellipse cx={0} cy={8} rx={9} ry={13} fill={c} opacity={0.4 + 0.6 * tw} stroke="#2A2422" strokeWidth={2} />
          </g>
        );
      })}
    </svg>
  );
};

export const DrinkGlass: React.FC<{ t: number; at: number; x: number; y: number; size?: number }> = ({ t, at, x, y, size = 200 }) => {
  if (t < at) return null;
  const p = springIn(t, at, 200, 12);
  const tilt = Math.sin((t - at) * 2.2) * 5;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 1.2, transform: `scale(${0.4 + 0.6 * p}) rotate(${tilt}deg)`, opacity: Math.min(1, p * 1.5) }}>
      <svg width="100%" height="100%" viewBox="-60 -80 120 144">
        <defs>
          <linearGradient id="dg-liq" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFD27A" />
            <stop offset="100%" stopColor="#C77A12" />
          </linearGradient>
        </defs>
        <ellipse cx={0} cy={58} rx={44} ry={6} fill="rgba(0,0,0,0.25)" />
        <path d="M -42 -60 L 42 -60 L 34 52 L -34 52 Z" fill="rgba(255,255,255,0.18)" stroke="#FBF8F1" strokeWidth={4} strokeLinejoin="round" />
        <path d="M -38 -14 L 38 -14 L 34 50 L -34 50 Z" fill="url(#dg-liq)" opacity={0.92} />
        <rect x={-20} y={-24} width={22} height={20} rx={4} fill="rgba(255,255,255,0.6)" transform="rotate(-12)" />
        <rect x={6} y={-18} width={20} height={18} rx={4} fill="rgba(255,255,255,0.5)" transform="rotate(10)" />
        <path d="M -30 -50 L -26 40" stroke="#FFFFFF" strokeWidth={4} strokeOpacity={0.5} strokeLinecap="round" />
      </svg>
    </div>
  );
};
