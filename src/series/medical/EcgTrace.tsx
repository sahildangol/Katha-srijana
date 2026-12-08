import React from "react";
import { medicalPalette } from "./palette";

/** One PQRST complex as [x, y] in a unit beat (x 0..1, y up = negative). */
const BEAT: [number, number][] = [
  [0, 0], [0.1, 0], [0.14, -0.08], [0.18, 0], [0.26, 0], [0.29, 0.1], [0.32, -1], [0.35, 0.28], [0.38, 0],
  [0.5, 0], [0.56, -0.2], [0.64, 0], [1, 0],
];

export type EcgTraceProps = {
  t: number;
  /** Width and height of the strip in px. */
  w?: number;
  h?: number;
  /** Beats per minute (sets the beat spacing on screen together with `speed`). */
  bpm?: number;
  /** Paper speed in px per second. */
  speed?: number;
  /** 0..1 reveal; the trace draws in from the left with a glowing write head. */
  p?: number;
  color?: string;
  /** Flatline from this time on (asystole-free: the line just goes flat, no drama). */
  flatAt?: number;
  /** ST elevation (the heart-attack "tombstone" shape) grows in over 0.6 s from this time on. */
  stAt?: number;
  /** Line width (px) and the share of the strip behind the write head that stays bright (0..1). */
  stroke?: number;
  fade?: number;
  style?: React.CSSProperties;
};

/** Monitor-style ECG sweep on paper: fading tail, glowing write head, faint mm grid. */
export const EcgTrace: React.FC<EcgTraceProps> = ({ t, w = 936, h = 150, bpm = 72, speed = 260, p = 1, color = medicalPalette.arterialRed, flatAt, stAt, stroke = 5, fade = 0.35, style }) => {
  const beatW = (60 / bpm) * speed;
  const head = (t * speed) % w;
  const amp = h * 0.42;
  const mid = h * 0.62;
  const pts: string[] = [];
  const reveal = w * Math.max(0, Math.min(1, p));
  for (let x = 0; x <= Math.min(head, reveal); x += 3) {
    const abs = t * speed - (head - x);
    const flat = flatAt !== undefined && abs / speed >= flatAt;
    const u = ((abs % beatW) + beatW) % beatW / beatW;
    let y = 0;
    for (let i = 0; i < BEAT.length - 1; i++) {
      const [x0, y0] = BEAT[i];
      const [x1, y1] = BEAT[i + 1];
      if (u >= x0 && u <= x1) {
        y = y0 + ((y1 - y0) * (u - x0)) / Math.max(1e-6, x1 - x0);
        break;
      }
    }
    if (stAt !== undefined && u > 0.33 && u < 0.6) {
      const k = Math.max(0, Math.min(1, (abs / speed - stAt) / 0.6));
      const hump = Math.sin(((u - 0.33) / 0.27) * Math.PI); // dome from the R peak into the T wave
      y = y * (1 - k) + Math.min(y, -0.55 * hump - (u < 0.35 ? 0.45 : 0)) * k;
    }
    pts.push(`${x.toFixed(1)},${(mid + (flat ? 0 : y) * amp).toFixed(1)}`);
  }
  const id = "ecg-fade";
  const hx = Math.min(head, reveal);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: "block", overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={id} x1={0} x2={1} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={color} stopOpacity={0} />
          <stop offset={Math.max(0.001, hx / w - fade)} stopColor={color} stopOpacity={0.15} />
          <stop offset={Math.max(0.002, hx / w)} stopColor={color} stopOpacity={1} />
        </linearGradient>
      </defs>
      {Array.from({ length: Math.floor(w / 30) + 1 }, (_, i) => (
        <line key={i} x1={i * 30} x2={i * 30} y1={0} y2={h} stroke="rgba(23,33,28,0.05)" strokeWidth={1} />
      ))}
      <polyline points={pts.join(" ")} fill="none" stroke={`url(#${id})`} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" />
      {pts.length > 0 && (
        <circle cx={hx} cy={Number(pts[pts.length - 1].split(",")[1])} r={8} fill={color} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      )}
    </svg>
  );
};
