// photo-plate — full-bleed licensed photo with an eased camera move (scale + focal point), Katha grade,
// vignette and a bottom fade so captions stay readable. Scene-setting only.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { katha } from "../theme";
import { clamp01 } from "./timing";

type Frame = [scale: number, xPct: number, yPct: number];

const ease = (p: number): number => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

export const PhotoPlate: React.FC<{
  /** Path under the project's public dir, e.g. "graphics/kathmandu-traffic/old-city-chaos.jpg". */
  src: string;
  t: number;
  start: number;
  end: number;
  from?: Frame;
  to?: Frame;
  /** 0..1 darkening (ink-teal). */
  dim?: number;
  blur?: number;
}> = ({ src, t, start, end, from = [1.12, 50, 50], to = [1.22, 50, 50], dim = 0.25, blur = 0 }) => {
  const p = ease(clamp01((t - start) / Math.max(0.01, end - start)));
  const s = from[0] + (to[0] - from[0]) * p;
  const x = from[1] + (to[1] - from[1]) * p;
  const y = from[2] + (to[2] - from[2]) * p;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: katha.night }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${x}% ${y}%`,
          transform: `scale(${s})`,
          transformOrigin: `${x}% ${y}%`,
          filter: `saturate(1.08) contrast(1.06)${blur ? ` blur(${blur}px)` : ""}`,
        }}
      />
      <AbsoluteFill style={{ background: `rgba(14,26,28,${dim})` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,26,28,0.55) 0%, rgba(14,26,28,0) 22%, rgba(14,26,28,0) 58%, rgba(14,26,28,0.88) 82%, rgba(14,26,28,0.95) 100%)" }} />
    </AbsoluteFill>
  );
};
