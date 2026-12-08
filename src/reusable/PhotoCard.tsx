// photo-card — real licensed photo as a printed card on paper: white border, washi tape, tilt, soft shadow,
// drop-in entrance and a slow inner push toward a focal point. For Day-mood explainers.
import React from "react";
import { Img, staticFile } from "remotion";
import { katha } from "../theme";
import { springIn } from "./motion";
import { clamp01 } from "./timing";

export const PhotoCard: React.FC<{
  src: string;
  t: number;
  at: number;
  out?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  /** Inner push: [scale, focalX%, focalY%] from → to over at..until. */
  from?: [number, number, number];
  to?: [number, number, number];
  until?: number;
  tape?: boolean;
  caption?: string;
}> = ({ src, t, at, out, x, y, w, h, rotate = -3, from = [1.05, 50, 50], to = [1.18, 50, 50], until, tape = true }) => {
  if (t < at) return null;
  const p = springIn(t, at, 170, 15);
  const o = out === undefined ? 1 : 1 - clamp01((t - out) / 0.35);
  const end = until ?? at + 5;
  const q = clamp01((t - at) / Math.max(0.1, end - at));
  const k = q * q * (3 - 2 * q);
  const s = from[0] + (to[0] - from[0]) * k;
  const fx = from[1] + (to[1] - from[1]) * k;
  const fy = from[2] + (to[2] - from[2]) * k;
  const B = 18;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: Math.min(1, p * 1.5) * o,
        transform: `translateY(${(1 - p) * -60}px) rotate(${rotate + (1 - p) * -8}deg) scale(${0.9 + 0.1 * p})`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", borderRadius: 10, boxShadow: "0 26px 50px rgba(20,32,31,0.22), 0 4px 10px rgba(20,32,31,0.10)" }} />
      <div style={{ position: "absolute", left: B, top: B, right: B, bottom: B, overflow: "hidden", borderRadius: 4, background: katha.ink }}>
        <Img
          src={staticFile(src)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${fx}% ${fy}%`, transform: `scale(${s})`, transformOrigin: `${fx}% ${fy}%`, filter: "saturate(1.05) contrast(1.04) brightness(1.04)" }}
        />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,240,210,0.16), rgba(0,0,0,0) 45%, rgba(20,32,31,0.12))" }} />
      </div>
      {tape ? (
        <div style={{ position: "absolute", left: w / 2 - 80, top: -22, width: 160, height: 46, background: "rgba(255,182,39,0.55)", transform: "rotate(-4deg)", boxShadow: "0 2px 4px rgba(0,0,0,0.08)" }} />
      ) : null}
    </div>
  );
};
