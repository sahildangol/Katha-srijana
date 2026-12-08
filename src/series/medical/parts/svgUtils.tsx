import React from "react";
import { medicalPalette } from "../palette";

export type Point2D = { x: number; y: number };

export type CubicSegment = {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
};

/** Deterministic hash in [0, 1) from integer indices (zero Math.random). */
export const hash01 = (i: number, k = 0): number => {
  const s = Math.sin(i * 127.1 + k * 311.7 + 19.3) * 43758.5453123;
  return s - Math.floor(s);
};

export const lerpNum = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Evaluate a single cubic Bezier at t in [0, 1]. */
export const evalCubic = (seg: CubicSegment, t: number): Point2D => {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * seg.p0.x + 3 * uu * t * seg.p1.x + 3 * u * tt * seg.p2.x + ttt * seg.p3.x,
    y: uuu * seg.p0.y + 3 * uu * t * seg.p1.y + 3 * u * tt * seg.p2.y + ttt * seg.p3.y,
  };
};

/** Build SVG path `M ... C ...` from contiguous cubic Bezier segments. */
export const cubicChainToPath = (segments: readonly CubicSegment[]): string => {
  if (segments.length === 0) return "";
  const first = segments[0].p0;
  const parts = [`M ${first.x.toFixed(2)} ${first.y.toFixed(2)}`];
  for (const s of segments) {
    parts.push(
      `C ${s.p1.x.toFixed(2)} ${s.p1.y.toFixed(2)}, ${s.p2.x.toFixed(2)} ${s.p2.y.toFixed(2)}, ${s.p3.x.toFixed(2)} ${s.p3.y.toFixed(2)}`,
    );
  }
  return parts.join(" ");
};

/** Pre-sampled arc-length lookup table for uniform parameterization of a cubic chain. */
export const buildChainLut = (segments: readonly CubicSegment[], samplesPerSeg = 32): Point2D[] => {
  const raw: Point2D[] = [];
  const cumLen: number[] = [0];
  for (let s = 0; s < segments.length; s++) {
    const start = s === 0 ? 0 : 1;
    for (let j = start; j <= samplesPerSeg; j++) {
      const pt = evalCubic(segments[s], j / samplesPerSeg);
      if (raw.length > 0) {
        const prev = raw[raw.length - 1];
        cumLen.push(cumLen[cumLen.length - 1] + Math.hypot(pt.x - prev.x, pt.y - prev.y));
      }
      raw.push(pt);
    }
  }
  const total = cumLen[cumLen.length - 1] || 1;
  const lutCount = 128;
  const uniform: Point2D[] = [];
  let cursor = 0;
  for (let i = 0; i <= lutCount; i++) {
    const target = (i / lutCount) * total;
    while (cursor < cumLen.length - 2 && cumLen[cursor + 1] < target) cursor++;
    const segLen = Math.max(1e-6, cumLen[cursor + 1] - cumLen[cursor]);
    const f = Math.max(0, Math.min(1, (target - cumLen[cursor]) / segLen));
    uniform.push({
      x: lerpNum(raw[cursor].x, raw[cursor + 1].x, f),
      y: lerpNum(raw[cursor].y, raw[cursor + 1].y, f),
    });
  }
  return uniform;
};

export const sampleLut = (lut: readonly Point2D[], u: number): Point2D => {
  const clamped = Math.max(0, Math.min(1, u));
  const idxF = clamped * (lut.length - 1);
  const i0 = Math.floor(idxF);
  const i1 = Math.min(lut.length - 1, i0 + 1);
  const f = idxF - i0;
  return {
    x: lerpNum(lut[i0].x, lut[i1].x, f),
    y: lerpNum(lut[i0].y, lut[i1].y, f),
  };
};

/** Physiological cardiac lub-dub pulse (~1.1 Hz): returns scale and ventricular offset. */
export const lubDubPulse = (t: number): { lub: number; dub: number; combined: number } => {
  const freq = 1.1; // ~66 bpm
  const phase = ((t * freq) % 1 + 1) % 1;
  // Systolic "lub" peak around phase 0.14, dicrotic "dub" recoil around phase 0.38
  const lub = Math.exp(-Math.pow((phase - 0.14) / 0.065, 2));
  const dub = 0.45 * Math.exp(-Math.pow((phase - 0.36) / 0.055, 2));
  return { lub, dub, combined: Math.min(1, lub + dub * 0.7) };
};

/** Reusable shaded biconcave red blood cell disc (rendered inside SVG). */
export const RbcDisc: React.FC<{
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  angleDeg?: number;
  gradId: string;
  dimpleId: string;
  opacity?: number;
}> = ({ x, y, rx = 13.5, ry = 8.8, angleDeg = 0, gradId, dimpleId, opacity = 1 }) => (
  <g transform={`translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${angleDeg.toFixed(1)})`} opacity={opacity}>
    <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={`url(#${gradId})`} stroke={medicalPalette.rbcShadow} strokeWidth={0.9} strokeOpacity={0.55} />
    <ellipse cx={0.4} cy={0.3} rx={rx * 0.56} ry={ry * 0.5} fill={`url(#${dimpleId})`} />
    <ellipse
      cx={-rx * 0.28}
      cy={-ry * 0.38}
      rx={rx * 0.36}
      ry={ry * 0.18}
      fill="rgba(255, 224, 218, 0.42)"
      transform="rotate(-10)"
    />
  </g>
);
