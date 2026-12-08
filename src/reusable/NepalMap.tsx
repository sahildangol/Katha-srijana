// nepal-map — Nepal outline card (Natural Earth, southAsiaGeometry) with a pin that drops on a city, pulse rings
// and an optional label chip. Defaults to Kathmandu.
import React from "react";
import { font, katha } from "../theme";
import { springIn } from "./motion";
import { southAsiaPaths, southAsiaPoint } from "./southAsiaGeometry";
import { clamp01 } from "./timing";

export const NepalMap: React.FC<{
  t: number;
  at: number;
  out?: number;
  x: number;
  y: number;
  w?: number;
  pinAt?: number;
  lon?: number;
  lat?: number;
  label?: string;
  icon?: React.ReactNode;
}> = ({ t, at, out, x, y, w = 460, pinAt, lon = 85.32, lat = 27.7, label, icon }) => {
  if (t < at) return null;
  const p = springIn(t, at, 160, 16);
  const o = out === undefined ? 1 : 1 - clamp01((t - out) / 0.3);
  const vb = { x: 518, y: 200, w: 236, h: 142 };
  const h = (w * vb.h) / vb.w + 24;
  const pt = southAsiaPoint(lon, lat);
  const pin = pinAt === undefined ? 0 : t < pinAt ? 0 : springIn(t, pinAt, 220, 13);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: Math.min(1, p * 1.4) * o, transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: "50% 0%" }}>
      <div style={{ borderRadius: 28, background: "#FBF8F1", border: `3px solid ${katha.ink}`, boxShadow: "0 18px 40px rgba(20,32,31,0.16)", padding: 12, height: h, boxSizing: "border-box" }}>
        <svg width="100%" height="100%" viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}>
          <defs>
            <linearGradient id="np-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={katha.tealLight} />
              <stop offset="100%" stopColor={katha.teal} />
            </linearGradient>
          </defs>
          <path d={southAsiaPaths.Nepal} fill="url(#np-fill)" stroke={katha.ink} strokeWidth={0.9} strokeLinejoin="round" />
          {pin > 0 ? (
            <g transform={`translate(${pt.x} ${pt.y})`}>
              {[0, 1].map((i) => {
                const r = ((t - (pinAt ?? 0)) * 0.9 + i * 0.5) % 1;
                return <circle key={i} r={4 + r * 16} fill="none" stroke={katha.sindoor} strokeWidth={1.1} opacity={(1 - r) * 0.8} />;
              })}
              <g transform={`translate(0 ${(1 - pin) * -30}) scale(${pin})`}>
                <path d="M 0 0 C -6 -8 -8 -12 -8 -16 A 8 8 0 1 1 8 -16 C 8 -12 6 -8 0 0 Z" fill={katha.sindoor} stroke={katha.ink} strokeWidth={0.9} />
                <circle cy={-16} r={3.2} fill="#FFFFFF" />
              </g>
            </g>
          ) : null}
        </svg>
      </div>
      {label && pin > 0 ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: -34, display: "flex", justifyContent: "center", opacity: clamp01((t - (pinAt ?? 0) - 0.25) / 0.3) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 999, background: katha.ink, color: "#FBF8F1", fontFamily: font, fontWeight: 700, fontSize: 26, letterSpacing: 2 }}>
            {icon}
            {label}
          </div>
        </div>
      ) : null}
    </div>
  );
};
