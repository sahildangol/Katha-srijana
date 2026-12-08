// katha-sky — the Katha signature background: night (stars, moon, lamp-teal glow) → day (lokta cream) by `day` 0..1.
// A marigold sun rises through the frame while day goes 0 → 1 (the night → day "truth" move). Grain on top.
import React from "react";
import { AbsoluteFill, Img, interpolateColors, staticFile } from "remotion";
import { katha } from "../theme";
import { clamp01 } from "./timing";

const rand = (i: number, k: number): number => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const KathaSky: React.FC<{
  /** Real time (s), for twinkle. */
  t: number;
  /** 0 = night, 1 = day (lokta). */
  day: number;
  /** Show the rising sun while day is between 0 and 1. */
  sun?: boolean;
  stars?: number;
  /** Grain overlay (needs public/overlays/grain.png). */
  grain?: boolean;
}> = ({ t, day, sun = true, stars = 70, grain = true }) => {
  const d = clamp01(day);
  const bg = interpolateColors(d, [0, 0.55, 1], [katha.night, "#C98F4A", katha.lokta]);
  const glow = interpolateColors(d, [0, 1], ["rgba(43,138,140,0.28)", "rgba(255,182,39,0.10)"]);
  const night = 1 - clamp01(d * 1.8);
  // Sun rises from below the frame to the upper third as d goes 0 → 1, then fades into the cream.
  const sunY = 1700 - 1250 * d;
  const sunO = sun ? Math.sin(Math.PI * clamp01(d * 1.15)) : 0;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${glow} 0%, rgba(0,0,0,0) 62%)` }} />
      {night > 0.01 ? (
        <AbsoluteFill style={{ opacity: night }}>
          {Array.from({ length: stars }, (_, i) => {
            const tw = 0.55 + 0.45 * Math.sin(t * (0.8 + rand(i, 3) * 1.6) + i);
            const s = 2 + rand(i, 4) * 3;
            return (
              <div
                key={i}
                style={{ position: "absolute", left: rand(i, 1) * 1080, top: 90 + rand(i, 2) * 1300, width: s, height: s, borderRadius: s, background: "#F4EEE2", opacity: 0.25 + 0.6 * tw * rand(i, 5) }}
              />
            );
          })}
          <div style={{ position: "absolute", left: 96, top: 150, width: 84, height: 84, borderRadius: 84, background: "#F4EEE2", boxShadow: "0 0 60px 16px rgba(244,238,226,0.22)" }} />
          <div style={{ position: "absolute", left: 118, top: 140, width: 82, height: 82, borderRadius: 82, background: bg }} />
        </AbsoluteFill>
      ) : null}
      {sunO > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: 540 - 170,
            top: sunY - 170,
            width: 340,
            height: 340,
            borderRadius: 340,
            background: `radial-gradient(circle, #FFE1A0 0%, ${katha.marigold} 55%, rgba(255,182,39,0) 72%)`,
            opacity: sunO,
            boxShadow: `0 0 220px 90px rgba(255,182,39,${0.35 * sunO})`,
          }}
        />
      ) : null}
      {grain ? (
        <AbsoluteFill style={{ opacity: 0.05 + 0.07 * (1 - d), mixBlendMode: "overlay" }}>
          <Img src={staticFile("overlays/grain.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
