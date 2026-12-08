// balance-scale — beam scale on paper: two pans with any item, label and footer chip.
// Positive tilt drops the right pan (right side "heavier" / more valuable). Drive `tilt`
// with keyframes on word onsets; items sit on their pans and follow the beam.
import React from "react";
import { colors, font } from "../theme";

const KEYWORD_GOLD = colors.keyword;

type Pan = { item: React.ReactNode; label: string; foot?: React.ReactNode };

export const BalanceScale: React.FC<{
  /** Beam angle in degrees; + tips right pan down. */
  tilt: number;
  left: Pan;
  right: Pan;
  cx?: number;
  beamY?: number;
  arm?: number;
  /** Post height below the pivot. */
  post?: number;
  /** String length from beam to pan. */
  hang?: number;
  panW?: number;
  opacity?: number;
}> = ({ tilt, left, right, cx = 540, beamY = 760, arm = 330, post = 420, hang = 120, panW = 300, opacity = 1 }) => {
  const rad = (tilt * Math.PI) / 180;
  const lx = cx - arm * Math.cos(rad);
  const ly = beamY - arm * Math.sin(rad);
  const rx = cx + arm * Math.cos(rad);
  const ry = beamY + arm * Math.sin(rad);
  const pan = (x: number, y: number, p: Pan) => (
    <div style={{ position: "absolute", left: x - panW / 2, top: y + hang, width: panW, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "absolute", bottom: "100%", left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>{p.item}</div>
      <div style={{ width: panW, height: 14, background: colors.ink, borderRadius: 8 }} />
      <div style={{ fontFamily: font, fontWeight: 900, fontSize: 44, marginTop: 14, color: colors.ink }}>{p.label}</div>
      {p.foot ? <div style={{ marginTop: 6 }}>{p.foot}</div> : null}
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <div style={{ position: "absolute", left: cx - 12, top: beamY, width: 24, height: post, background: colors.ink, borderRadius: 12 }} />
      <div style={{ position: "absolute", left: cx - 150, top: beamY + post - 10, width: 300, height: 26, background: colors.ink, borderRadius: 14 }} />
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={colors.ink} strokeWidth={14} strokeLinecap="round" />
        <circle cx={cx} cy={beamY} r={20} fill={KEYWORD_GOLD} stroke={colors.ink} strokeWidth={5} />
        <line x1={lx} y1={ly} x2={lx} y2={ly + hang} stroke={colors.ink} strokeWidth={4} />
        <line x1={rx} y1={ry} x2={rx} y2={ry + hang} stroke={colors.ink} strokeWidth={4} />
      </svg>
      {pan(lx, ly, left)}
      {pan(rx, ry, right)}
    </div>
  );
};
