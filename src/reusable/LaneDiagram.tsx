// lane-diagram — top-down two-lane road explainer (Nepal drives on the LEFT: eastbound = top lane →, westbound =
// bottom lane ←). Traffic flows with arrows; the hero scooter cuts across the centre line into oncoming traffic on
// `cutAt` (red dashed path draws behind it), an oncoming car brakes at `nearAt` with a warning ring.
import React from "react";
import { katha } from "../theme";
import { clamp01 } from "./timing";

const W = 1080;
const H = 760;
const ROAD = { top: 150, bottom: 610 };
const MID = (ROAD.top + ROAD.bottom) / 2;
const LANE_TOP = (ROAD.top + MID) / 2;
const LANE_BOT = (MID + ROAD.bottom) / 2;

const Car: React.FC<{ x: number; y: number; dir: 1 | -1; color: string; id: string; len?: number }> = ({ x, y, dir, color, id, len = 150 }) => (
  <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
    <defs>
      <linearGradient id={`car-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.45} />
        <stop offset="40%" stopColor={color} />
        <stop offset="100%" stopColor={color} stopOpacity={0.85} />
      </linearGradient>
    </defs>
    <rect x={-len / 2 + 6} y={-34} width={len} height={72} rx={22} fill="rgba(20,32,31,0.22)" />
    <rect x={-len / 2} y={-38} width={len} height={76} rx={22} fill={`url(#car-${id})`} stroke={katha.ink} strokeWidth={3.5} />
    <rect x={len * 0.08} y={-28} width={len * 0.2} height={56} rx={10} fill="#BFE3E2" stroke={katha.ink} strokeWidth={2.5} />
    <rect x={-len * 0.36} y={-26} width={len * 0.14} height={52} rx={8} fill="#BFE3E2" stroke={katha.ink} strokeWidth={2.5} opacity={0.85} />
    <rect x={len / 2 - 8} y={-30} width={8} height={14} rx={3} fill="#FFF3C4" />
    <rect x={len / 2 - 8} y={16} width={8} height={14} rx={3} fill="#FFF3C4" />
  </g>
);

const Scooter: React.FC<{ x: number; y: number; angle: number }> = ({ x, y, angle }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <ellipse cx={6} cy={6} rx={58} ry={22} fill="rgba(20,32,31,0.22)" />
    <rect x={-56} y={-15} width={112} height={30} rx={15} fill={katha.teal} stroke={katha.ink} strokeWidth={3.5} />
    <rect x={30} y={-34} width={8} height={68} rx={4} fill={katha.ink} />
    <circle cx={-6} cy={0} r={24} fill={katha.marigold} stroke={katha.ink} strokeWidth={3.5} />
    <circle cx={-4} cy={0} r={14} fill="#1E1A18" />
  </g>
);

export const LaneDiagram: React.FC<{ t: number; at: number; cutAt: number; nearAt: number; top?: number; out?: number }> = ({ t, at, cutAt, nearAt, top = 380, out }) => {
  if (t < at) return null;
  const a = clamp01((t - at) / 0.4);
  const o = out === undefined ? 1 : 1 - clamp01((t - out) / 0.3);
  const lt = t - at;
  // Background traffic (wraps).
  const wrap = (v: number): number => ((((v + 200) % (W + 400)) + (W + 400)) % (W + 400)) - 200;
  const topCars = [0, 470].map((x0, i) => ({ x: wrap(x0 + 230 * lt), c: i ? katha.tealLight : "#E8DCC4" }));
  const botCars = [880].map((x0) => ({ x: wrap(x0 - 230 * lt), c: "#E8DCC4" }));
  // Hero: travels right in the top lane, then cuts down into the bottom lane against the flow.
  const sx = 160 + 260 * Math.min(t - at, nearAt - at + 0.2) ;
  const c = clamp01((t - cutAt) / 0.6);
  const ce = c * c * (3 - 2 * c);
  const sy = LANE_TOP + (LANE_BOT - LANE_TOP) * ce;
  const angle = Math.sin(ce * Math.PI) * 28;
  const heroX = Math.min(sx, 160 + 260 * (nearAt - at));
  // Oncoming car in the bottom lane: brakes to a stop 190 px in front of the hero at nearAt.
  const stopX = 160 + 260 * (nearAt - at) + 190;
  const ox = t < nearAt ? stopX + 520 * (nearAt - t) : stopX + Math.sin((t - nearAt) * 40) * 3 * Math.max(0, 1 - (t - nearAt) * 3);
  // Trail
  const trail: string[] = [];
  for (let s = cutAt - 0.4; s <= Math.min(t, nearAt + 0.2); s += 0.05) {
    const xx = Math.min(160 + 260 * (s - at), heroX);
    const cc = clamp01((s - cutAt) / 0.6);
    const yy = LANE_TOP + (LANE_BOT - LANE_TOP) * cc * cc * (3 - 2 * cc);
    trail.push(`${trail.length ? "L" : "M"} ${xx.toFixed(1)} ${yy.toFixed(1)}`);
  }
  const warn = t >= nearAt ? clamp01((t - nearAt) / 0.25) : 0;
  return (
    <div style={{ position: "absolute", left: 0, top, width: W, height: H, opacity: a * o }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="ld-road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8A9694" />
            <stop offset="100%" stopColor="#6E7B79" />
          </linearGradient>
          <marker id="ld-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#FFFFFF" />
          </marker>
        </defs>
        {/* footpaths */}
        <rect x={0} y={ROAD.top - 90} width={W} height={90} fill="#E9E1D0" />
        <rect x={0} y={ROAD.bottom} width={W} height={90} fill="#E9E1D0" />
        {Array.from({ length: 14 }, (_, i) => (
          <g key={i}>
            <line x1={i * 80} y1={ROAD.top - 90} x2={i * 80} y2={ROAD.top} stroke="#D6CCB6" strokeWidth={2} />
            <line x1={i * 80 + 40} y1={ROAD.bottom} x2={i * 80 + 40} y2={ROAD.bottom + 90} stroke="#D6CCB6" strokeWidth={2} />
          </g>
        ))}
        <rect x={0} y={ROAD.top} width={W} height={ROAD.bottom - ROAD.top} fill="url(#ld-road)" />
        <line x1={0} y1={ROAD.top} x2={W} y2={ROAD.top} stroke={katha.ink} strokeWidth={4} />
        <line x1={0} y1={ROAD.bottom} x2={W} y2={ROAD.bottom} stroke={katha.ink} strokeWidth={4} />
        <line x1={0} y1={MID - 6} x2={W} y2={MID - 6} stroke={katha.marigold} strokeWidth={6} />
        <line x1={0} y1={MID + 6} x2={W} y2={MID + 6} stroke={katha.marigold} strokeWidth={6} />
        {/* flow arrows (scrolling) */}
        {Array.from({ length: 5 }, (_, i) => {
          const xt = ((i * 260 + lt * 120) % 1300) - 110;
          const xb = 1190 - (((i * 260 + lt * 120) % 1300));
          return (
            <g key={i} opacity={0.55}>
              <line x1={xt} y1={LANE_TOP - 70} x2={xt + 90} y2={LANE_TOP - 70} stroke="#FFFFFF" strokeWidth={8} markerEnd="url(#ld-arrow)" />
              <line x1={xb} y1={LANE_BOT + 70} x2={xb - 90} y2={LANE_BOT + 70} stroke="#FFFFFF" strokeWidth={8} markerEnd="url(#ld-arrow)" />
            </g>
          );
        })}
        {topCars.map((cr, i) => (
          <Car key={`t${i}`} id={`t${i}`} x={cr.x} y={LANE_TOP} dir={1} color={cr.c} />
        ))}
        {botCars.map((cr, i) => (
          <Car key={`b${i}`} id={`b${i}`} x={cr.x - (t > cutAt ? 0 : 0)} y={LANE_BOT} dir={-1} color={cr.c} />
        ))}
        {trail.length > 1 ? <path d={trail.join(" ")} fill="none" stroke={katha.sindoor} strokeWidth={7} strokeDasharray="18 14" strokeLinecap="round" /> : null}
        {t > cutAt - 0.2 ? <Car id="onc" x={ox} y={LANE_BOT} dir={-1} color={katha.sindoor} len={170} /> : null}
        <Scooter x={heroX} y={sy} angle={angle} />
        {warn > 0 ? (
          <g transform={`translate(${(heroX + ox) / 2} ${LANE_BOT})`}>
            <circle r={30 + 50 * warn} fill="none" stroke={katha.sindoor} strokeWidth={6} opacity={1 - warn * 0.6} />
            <g transform={`scale(${warn})`}>
              <path d="M 0 -46 L 40 24 L -40 24 Z" fill={katha.marigold} stroke={katha.ink} strokeWidth={4} strokeLinejoin="round" />
              <rect x={-4} y={-22} width={8} height={26} rx={3} fill={katha.ink} />
              <circle cy={13} r={4.5} fill={katha.ink} />
            </g>
          </g>
        ) : null}
      </svg>
    </div>
  );
};

export const LANE_GEOM = { W, H, ROAD, MID, LANE_TOP, LANE_BOT };
