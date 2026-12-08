import React from "react";
import { font } from "../../../theme";
import { clamp01 } from "../../../reusable/timing";
import { medicalPalette } from "../palette";
import { ARTERY_CX, ARTERY_CY, ARTERY_W, ArteryState, ptsToPolyline, yLowerLumenAt, yUpperLumenAt } from "./arteryGeometry";
import { lerpNum } from "./svgUtils";

export type ArteryLabelSpec = {
  text: string;
  x: number;
  y: number;
  at: number;
  /** Optional exit time (seconds): label fades out. */
  out?: number;
  /** Label font size in viewBox px (default 16; use ~30 for phone-legible episode labels). */
  size?: number;
};

/** Build 3D projected coronary stent closed diamond-cell struts split into back & front halves. */
const buildStentStruts = (x0: number, x1: number, halfH: number, isFront: boolean): string[] => {
  const rings = 7;
  const sectors = 6;
  const dxRing = (x1 - x0) / rings;
  const paths: string[] = [];

  for (let r = 0; r < rings; r++) {
    const rx0 = x0 + r * dxRing;
    const rxMid = rx0 + dxRing * 0.5;
    const rx1 = rx0 + dxRing;
    for (let s = 0; s < sectors; s++) {
      const a0 = (s / sectors) * Math.PI * 2;
      const aMid = ((s + 0.5) / sectors) * Math.PI * 2;
      const a1 = ((s + 1) / sectors) * Math.PI * 2;

      const zMid = Math.sin(aMid);
      if (isFront ? zMid < 0 : zMid >= 0) continue;

      const y0 = ARTERY_CY - halfH * Math.cos(a0);
      const yMid = ARTERY_CY - halfH * Math.cos(aMid);
      const y1 = ARTERY_CY - halfH * Math.cos(a1);

      // Symmetric closed V-crowns forming true diamond cells across adjacent rings
      paths.push(`M ${rx0.toFixed(1)} ${y0.toFixed(1)} L ${rxMid.toFixed(1)} ${yMid.toFixed(1)} L ${rx1.toFixed(1)} ${y0.toFixed(1)}`);
      paths.push(`M ${rx0.toFixed(1)} ${y1.toFixed(1)} L ${rxMid.toFixed(1)} ${yMid.toFixed(1)} L ${rx1.toFixed(1)} ${y1.toFixed(1)}`);
      if ((r + s) % 2 === 0 && r < rings - 1) {
        paths.push(`M ${rx1.toFixed(1)} ${y0.toFixed(1)} L ${(rx1 + dxRing * 0.2).toFixed(1)} ${y0.toFixed(1)}`);
      }
    }
  }
  return paths;
};

export const StentBackLayer: React.FC<{ st: ArteryState }> = ({ st }) => {
  if (st.stentOpacity <= 0.01) return null;
  const halfH = lerpNum(14, 96, st.stentExpand);
  const struts = buildStentStruts(346, 614, halfH, false);
  return (
    <g opacity={st.stentOpacity * 0.55}>
      {struts.map((d, i) => (
        <path
          key={`sb-${i}`}
          d={d}
          fill="none"
          stroke={medicalPalette.steelShadow}
          strokeWidth={3.0}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
};

export const StentFrontLayer: React.FC<{ uid: string; st: ArteryState }> = ({ uid, st }) => {
  if (st.stentOpacity <= 0.01) return null;
  const halfH = lerpNum(14, 96, st.stentExpand);
  const struts = buildStentStruts(346, 614, halfH, true);
  return (
    <g opacity={st.stentOpacity}>
      {struts.map((d, i) => (
        <g key={`sf-${i}`}>
          <path d={d} fill="none" stroke={medicalPalette.steelShadow} strokeWidth={4.1} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={`url(#${uid}-steel)`} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={medicalPalette.steelHighlight} strokeWidth={0.9} strokeLinecap="round" opacity={0.78} />
        </g>
      ))}
    </g>
  );
};

export const GuidewireLayer: React.FC<{ uid: string; st: ArteryState }> = ({ uid, st }) => {
  if (st.wire <= 0.01) return null;
  const tipX = lerpNum(-15, 935, st.wire);
  const pts = [];
  for (let x = -15; x <= tipX; x += 18) {
    const yMid = 0.5 * (yUpperLumenAt(x, st) + yLowerLumenAt(x, st));
    const y = lerpNum(yMid, ARTERY_CY, Math.max(st.balloonInflate, st.stentExpand) * 0.9);
    pts.push({ x, y });
  }
  const yTip = pts.length > 0 ? pts[pts.length - 1].y : ARTERY_CY;
  if (pts.length === 0 || pts[pts.length - 1].x < tipX) {
    pts.push({ x: tipX, y: yTip });
  }
  const coilStart = Math.max(-15, tipX - 48);

  return (
    <g opacity={clamp01(st.wire * 4)}>
      <path d={ptsToPolyline(pts)} fill="none" stroke="rgba(23,33,28,0.28)" strokeWidth={5.2} transform="translate(0, 2.5)" />
      <path d={ptsToPolyline(pts)} fill="none" stroke={medicalPalette.steelShadow} strokeWidth={4.2} strokeLinecap="round" />
      <path d={ptsToPolyline(pts)} fill="none" stroke={`url(#${uid}-steel)`} strokeWidth={2.6} strokeLinecap="round" />
      <line
        x1={coilStart}
        y1={yTip}
        x2={tipX}
        y2={yTip}
        stroke={medicalPalette.steelHighlight}
        strokeWidth={3.6}
        strokeDasharray="3 2.5"
        strokeLinecap="round"
      />
      <circle cx={tipX} cy={yTip} r={2.8} fill={medicalPalette.steelHighlight} stroke={medicalPalette.steelShadow} strokeWidth={0.9} />
    </g>
  );
};

export const BalloonCatheterLayer: React.FC<{ uid: string; st: ArteryState }> = ({ uid, st }) => {
  if (st.balloon <= 0.01) return null;
  const slideIn = clamp01(st.balloon / 0.22);
  const baseShiftX = lerpNum(-540, 0, slideIn * slideIn * (3 - 2 * slideIn)) + st.balloonOffsetX;
  if (baseShiftX < -640) return null;

  const inflate = clamp01((st.balloon - 0.14) / 0.86) * (st.balloon > 0 ? st.balloonInflate / Math.max(0.01, st.balloon) : 1);
  const r = lerpNum(9, 92, inflate);
  const xStart = ARTERY_CX - 134;
  const xEnd = ARTERY_CX + 134;
  const shoulder = 24;

  const balloonPath =
    `M ${xStart - shoulder} ${ARTERY_CY - 5} ` +
    `C ${xStart - shoulder * 0.4} ${ARTERY_CY - r * 0.55}, ${xStart - 6} ${ARTERY_CY - r}, ${xStart + 10} ${ARTERY_CY - r} ` +
    `L ${xEnd - 10} ${ARTERY_CY - r} ` +
    `C ${xEnd + 6} ${ARTERY_CY - r}, ${xEnd + shoulder * 0.4} ${ARTERY_CY - r * 0.55}, ${xEnd + shoulder} ${ARTERY_CY - 5} ` +
    `L ${xEnd + shoulder} ${ARTERY_CY + 5} ` +
    `C ${xEnd + shoulder * 0.4} ${ARTERY_CY + r * 0.55}, ${xEnd + 6} ${ARTERY_CY + r}, ${xEnd - 10} ${ARTERY_CY + r} ` +
    `L ${xStart + 10} ${ARTERY_CY + r} ` +
    `C ${xStart - 6} ${ARTERY_CY + r}, ${xStart - shoulder * 0.4} ${ARTERY_CY + r * 0.55}, ${xStart - shoulder} ${ARTERY_CY + 5} Z`;

  return (
    <g transform={`translate(${baseShiftX.toFixed(1)}, 0)`} opacity={clamp01(slideIn * 1.4)}>
      <rect x={-30} y={ARTERY_CY - 4.5} width={xEnd + shoulder + 34} height={9} rx={4.5} fill={medicalPalette.catheterShaft} />
      <line x1={-30} y1={ARTERY_CY - 2} x2={xEnd + shoulder} y2={ARTERY_CY - 2} stroke="rgba(220,240,255,0.45)" strokeWidth={1.6} />

      <rect x={xStart + 4} y={ARTERY_CY - 6} width={7} height={12} rx={1.5} fill={medicalPalette.steelHighlight} stroke={medicalPalette.ink} strokeWidth={0.8} />
      <rect x={xEnd - 11} y={ARTERY_CY - 6} width={7} height={12} rx={1.5} fill={medicalPalette.steelHighlight} stroke={medicalPalette.ink} strokeWidth={0.8} />

      <path d={balloonPath} fill={`url(#${uid}-balloon)`} stroke={medicalPalette.balloonRim} strokeWidth={2.0} />

      {r > 18 ? (
        <rect
          x={xStart + 14}
          y={ARTERY_CY - r * 0.72}
          width={xEnd - xStart - 28}
          height={Math.max(4, r * 0.24)}
          rx={6}
          fill={medicalPalette.balloonHighlight}
          opacity={0.7}
        />
      ) : null}
    </g>
  );
};

/** Optional crisp Poppins 600 small-caps callout labels with collision-free staggered shelves. */
export const ArteryCalloutLabels: React.FC<{
  t: number;
  labels?: ArteryLabelSpec[];
}> = ({ t, labels }) => {
  if (!labels || labels.length === 0) return null;

  const active = labels
    .map((lbl, idx) => {
      const p = clamp01((t - lbl.at) / 0.35);
      const q = lbl.out === undefined ? 1 : 1 - clamp01((t - lbl.out) / 0.3);
      const o = (1 - Math.pow(1 - p, 3)) * q;
      return { lbl, idx, o };
    })
    .filter((item) => item.o > 0.01);

  const quadrantCounts: Record<string, number> = { tl: 0, tr: 0, bl: 0, br: 0 };

  return (
    <g>
      {active.map(({ lbl, idx, o }) => {
        const isTop = lbl.y < ARTERY_CY;
        const dirRight = lbl.x >= ARTERY_CX;
        const quadKey = `${isTop ? "t" : "b"}${dirRight ? "r" : "l"}`;
        const slot = quadrantCounts[quadKey]++;
        const fs = lbl.size ?? 16;
        const gap = Math.max(26, fs * 1.5);
        const shelfBase = isTop ? 38 - slot * gap : 526 + slot * gap;
        const elbowY = lbl.y < 52 || lbl.y > 508 ? lbl.y : shelfBase;
        const shelfX = dirRight ? Math.min(ARTERY_W - 24, lbl.x + 28) : Math.max(24, lbl.x - 28);

        return (
          <g key={`lbl-${idx}`} opacity={o}>
            <circle cx={lbl.x} cy={lbl.y} r={3.6} fill={medicalPalette.ink} />
            <circle cx={lbl.x} cy={lbl.y} r={6.5} fill="none" stroke={medicalPalette.ink} strokeWidth={1.2} strokeOpacity={0.35} />
            <path
              d={`M ${lbl.x} ${lbl.y} L ${lbl.x} ${elbowY} L ${shelfX} ${elbowY}`}
              fill="none"
              stroke={medicalPalette.ink}
              strokeWidth={1.4}
              strokeOpacity={0.72}
            />
            <text
              x={dirRight ? shelfX + 8 : shelfX - 8}
              y={elbowY + fs * 0.32}
              textAnchor={dirRight ? "start" : "end"}
              fontFamily={font}
              fontWeight={600}
              fontSize={fs}
              letterSpacing={fs * 0.09}
              fill={medicalPalette.ink}
              style={{ textTransform: "uppercase" }}
            >
              {lbl.text}
            </text>
          </g>
        );
      })}
    </g>
  );
};
