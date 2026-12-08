// road-sign — 3D road-sign medallions (metal rim, depth, shadow, gentle swing): no-horn, no-stopping, no-entry,
// plus habit medallions (traffic light, helmet, seat belt, drink). Springs in on `at`.
import React from "react";
import { katha } from "../theme";
import { springIn } from "./motion";

export type SignKind = "noHorn" | "noStopping" | "noEntry" | "signal" | "helmet" | "seatbelt" | "drink";

const RED = "#D7262C";
const BLUE = "#1F5FAF";

const Symbol: React.FC<{ kind: SignKind; t: number }> = ({ kind, t }) => {
  switch (kind) {
    case "noHorn":
      return (
        <g>
          <path d="M -70 -22 L -30 -22 L 40 -62 L 40 62 L -30 22 L -70 22 Z" fill={katha.ink} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${58 + i * 18} -30 Q ${74 + i * 22} 0 ${58 + i * 18} 30`} fill="none" stroke={katha.ink} strokeWidth={9} strokeLinecap="round" opacity={0.55 + 0.45 * Math.sin(t * 9 - i)} />
          ))}
          <line x1={-92} y1={92} x2={92} y2={-92} stroke={RED} strokeWidth={26} strokeLinecap="round" />
        </g>
      );
    case "noStopping":
      return (
        <g>
          <line x1={-88} y1={-88} x2={88} y2={88} stroke={RED} strokeWidth={30} />
          <line x1={88} y1={-88} x2={-88} y2={88} stroke={RED} strokeWidth={30} />
        </g>
      );
    case "noEntry":
      return <rect x={-96} y={-26} width={192} height={52} rx={8} fill="#FFFFFF" />;
    case "signal": {
      const on = 0.75 + 0.25 * Math.sin(t * 8);
      return (
        <g>
          <rect x={-50} y={-100} width={100} height={200} rx={26} fill="#1B2224" stroke="#0B0F10" strokeWidth={6} />
          <circle cx={0} cy={-58} r={28} fill={RED} opacity={on} />
          <circle cx={0} cy={-58} r={40} fill={RED} opacity={0.25 * on} />
          <circle cx={0} cy={0} r={28} fill="#5A4A1A" />
          <circle cx={0} cy={58} r={28} fill="#1E4A2A" />
        </g>
      );
    }
    case "helmet":
      return (
        <g fill="#FFFFFF">
          <path d="M -86 30 C -86 -60 -20 -92 20 -92 C 70 -92 96 -50 96 0 L 96 30 Z" />
          <path d="M 10 -20 L 96 -20 L 96 22 L 20 22 Z" fill={katha.night} opacity={0.75} />
          <rect x={-96} y={34} width={192} height={22} rx={11} />
        </g>
      );
    case "seatbelt":
      return (
        <g>
          <circle cx={0} cy={-62} r={28} fill="#FFFFFF" />
          <path d="M -54 90 L -54 0 C -54 -26 -30 -30 0 -30 C 30 -30 54 -26 54 0 L 54 90 Z" fill="#FFFFFF" />
          <line x1={-58} y1={-24} x2={58} y2={78} stroke={RED} strokeWidth={20} strokeLinecap="round" />
        </g>
      );
    case "drink":
      return (
        <g>
          <path d="M -54 -86 L 54 -86 L 38 40 L -38 40 Z" fill="rgba(255,255,255,0.25)" stroke="#FFFFFF" strokeWidth={10} strokeLinejoin="round" />
          <path d="M -46 -30 L 46 -30 L 38 40 L -38 40 Z" fill={katha.marigold} />
          <rect x={-8} y={40} width={16} height={40} fill="#FFFFFF" />
          <rect x={-46} y={80} width={92} height={14} rx={7} fill="#FFFFFF" />
        </g>
      );
  }
};

export const RoadSign: React.FC<{ kind: SignKind; t: number; at: number; size?: number; out?: number; pole?: boolean }> = ({ kind, t, at, size = 380, out, pole = false }) => {
  if (t < at) return null;
  const p = springIn(t, at, 180, 13);
  const o = out !== undefined ? Math.max(0, 1 - (t - out) / 0.3) : 1;
  const swing = Math.sin((t - at) * 1.3) * 7;
  const isSign = kind === "noHorn" || kind === "noStopping" || kind === "noEntry";
  const face = kind === "noStopping" ? BLUE : kind === "noEntry" ? RED : kind === "noHorn" ? "#FFFFFF" : kind === "signal" ? katha.teal : katha.sindoor;
  const ring = isSign && kind !== "noEntry" ? RED : "none";
  return (
    <div style={{ position: "relative", width: size, height: size * (pole ? 1.6 : 1.12), opacity: Math.min(1, p * 1.4) * o, transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -18}deg)`, perspective: 900 }}>
      {pole ? <div style={{ position: "absolute", left: size / 2 - 14, top: size * 0.8, width: 28, height: size * 0.8, borderRadius: 6, background: "linear-gradient(90deg,#7C858A,#D5DADC 45%,#6B7378)" }} /> : null}
      <div style={{ position: "absolute", left: size * 0.18, top: size * 1.02, width: size * 0.64, height: size * 0.09, borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: "blur(10px)", display: pole ? "none" : "block" }} />
      <div style={{ position: "absolute", inset: 0, height: size, transform: `rotateY(${swing}deg)`, transformStyle: "preserve-3d" }}>
        {/* metal edge (depth) */}
        <div style={{ position: "absolute", inset: 0, borderRadius: size, background: "linear-gradient(135deg,#F2F4F5,#9AA3A8 55%,#5E676C)", transform: "translateZ(-14px)", boxShadow: "0 30px 60px rgba(0,0,0,0.45)" }} />
        <svg width={size} height={size} viewBox="-120 -120 240 240" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id={`gl-${kind}`} cx="35%" cy="28%" r="80%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.45} />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.05} />
              <stop offset="100%" stopColor="#000000" stopOpacity={0.18} />
            </radialGradient>
          </defs>
          <circle r={116} fill="#E9ECEE" />
          <circle r={108} fill={face} />
          {ring !== "none" ? <circle r={96} fill="none" stroke={ring} strokeWidth={22} /> : null}
          <Symbol kind={kind} t={t} />
          <circle r={108} fill={`url(#gl-${kind})`} />
        </svg>
      </div>
    </div>
  );
};
