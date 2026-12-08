import React, { useId } from "react";
import { clamp01 } from "../../reusable/timing";
import { medicalPalette } from "./palette";
import {
  CoronaryBranchTubes,
  HeartAnteriorVesselsAndAuricles,
  HeartDefs,
  HeartPosteriorAndVentricles,
  renderCoronaryDrops,
} from "./parts/heartLayers";
import {
  evalLadLocal,
  HEART_VIEWBOX,
  LAD_BRANCH_LUTS,
  LAD_LUT,
  LCX_BRANCH_LUTS,
  LCX_LUT,
  RCA_BRANCH_LUTS,
  RCA_LUT,
} from "./parts/heartPaths";
import { lubDubPulse, Point2D } from "./parts/svgUtils";

export type CoronaryVessel = "lad" | "rca" | "lcx";

export type HeartAnatomyProps = {
  /** Scene clock in seconds. */
  t: number;
  /** Square rendered size in px (viewBox 600x600). */
  size?: number;
  /** 0..1 amplitude of ~1.1 Hz lub-dub scale pulse. */
  beat?: number;
  /** 0..1 stroke-draw progress of coronary arteries. */
  arteriesP?: number;
  /** 0..1 opacity of flowing arterial blood particles. */
  flowP?: number;
  /** Vessel to highlight with warm luminous glow. */
  highlight?: CoronaryVessel | null;
  /** 0..1 position along the LAD where a dark clot marker sits (null hides). */
  blockAt?: number | null;
  /** 0..1 myocardial ischemia downstream of blockAt (red -> grey-violet). */
  ischemia?: number;
  /** 0..1 amplitude of slow 2.5D parallax layer rotation. */
  sway?: number;
  /** 0..1 opacity multiplier for the soft floor contact shadow (default 1). */
  contactShadow?: number;
  style?: React.CSSProperties;
};

/**
 * Lookup exact LAD centerline point in component pixel coordinates for a given `u` (0..1)
 * and `size`, enabling camera zooms directly onto the lesion site.
 */
export function ladPoint(u: number, size: number): Point2D {
  const pt = evalLadLocal(u);
  const s = size / HEART_VIEWBOX;
  return { x: pt.x * s, y: pt.y * s };
}

export const HeartAnatomy: React.FC<HeartAnatomyProps> = ({
  t,
  size = 760,
  beat = 1,
  arteriesP = 1,
  flowP = 1,
  highlight = null,
  blockAt = null,
  ischemia = 0,
  sway = 0,
  contactShadow = 1,
  style,
}) => {
  const uid = useId().replace(/:/g, "");
  const beatAmp = clamp01(beat);
  const pulse = lubDubPulse(t);
  const vScale = 1 - 0.026 * beatAmp * pulse.lub + 0.012 * beatAmp * pulse.dub;
  const aScale = 1 + 0.016 * beatAmp * pulse.lub - 0.008 * beatAmp * pulse.dub;

  const drawP = clamp01(arteriesP);
  const mainP = clamp01(drawP / 0.72);
  const branchP = clamp01((drawP - 0.35) / 0.65);

  const flowOpacity = clamp01(flowP);
  const blockU = blockAt !== null && blockAt !== undefined ? clamp01(blockAt) : null;
  const ladMaxU = blockU !== null ? Math.max(0.05, blockU - 0.03) : 1;
  const isch = clamp01(ischemia);
  const swayShift = clamp01(sway) * Math.sin(t * 0.92);
  const coronaryShift = 2.8 * swayShift;
  const shadowOpacity = clamp01(contactShadow);

  const clotPt = blockU !== null ? evalLadLocal(blockU) : null;
  const glowFilter = `url(#${uid}-glow)`;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${HEART_VIEWBOX} ${HEART_VIEWBOX}`}
      style={{ overflow: "visible", display: "block", ...style }}
    >
      <HeartDefs uid={uid} />

      {shadowOpacity > 0.01 ? (
        <g opacity={shadowOpacity}>
          <ellipse cx={314} cy={556} rx={156} ry={18} fill="rgba(23, 33, 28, 0.06)" />
          <ellipse cx={374} cy={552} rx={64} ry={9} fill="rgba(23, 33, 28, 0.09)" />
        </g>
      ) : null}

      <g
        filter={`url(#${uid}-shadow)`}
        transform={`translate(306, 360) scale(${vScale.toFixed(4)}) translate(-306, -360)`}
      >
        <HeartPosteriorAndVentricles uid={uid} aScale={aScale} isch={isch} blockU={blockU} swayShift={swayShift} />

        {/* Anterior epicardial coronary vessels */}
        <g transform={`translate(${coronaryShift.toFixed(2)}, 0)`}>
          <CoronaryBranchTubes
            mainLut={RCA_LUT}
            branchLuts={RCA_BRANCH_LUTS}
            rStart={3.8}
            rEnd={1.3}
            branchRStart={2.1}
            branchREnd={0.65}
            mainP={mainP}
            branchP={branchP}
            glow={highlight === "rca"}
            glowFilter={glowFilter}
          />

          <CoronaryBranchTubes
            mainLut={LCX_LUT}
            branchLuts={LCX_BRANCH_LUTS}
            rStart={3.6}
            rEnd={1.35}
            branchRStart={2.1}
            branchREnd={0.65}
            mainP={mainP}
            branchP={branchP}
            glow={highlight === "lcx"}
            glowFilter={glowFilter}
          />

          <CoronaryBranchTubes
            mainLut={LAD_LUT}
            branchLuts={LAD_BRANCH_LUTS}
            rStart={4.3}
            rEnd={1.45}
            branchRStart={2.3}
            branchREnd={0.7}
            mainP={mainP}
            branchP={branchP}
            glow={highlight === "lad"}
            glowFilter={glowFilter}
            dimBranches={isch > 0.45}
          />

          {flowOpacity > 0.01 && mainP > 0.25 ? (
            <g>
              {renderCoronaryDrops(LAD_LUT, 8, t, 0.36, Math.min(mainP, ladMaxU), flowOpacity, `${uid}-flad`)}
              {renderCoronaryDrops(LCX_LUT, 5, t, 0.42, mainP, flowOpacity, `${uid}-flcx`)}
              {renderCoronaryDrops(RCA_LUT, 7, t, 0.34, mainP, flowOpacity, `${uid}-frca`)}
            </g>
          ) : null}

          {clotPt ? (
            <g transform={`translate(${clotPt.x.toFixed(2)}, ${clotPt.y.toFixed(2)})`}>
              <circle
                cx={0}
                cy={0}
                r={14 + 4 * Math.sin(t * 6.5)}
                fill="rgba(215, 43, 46, 0.16)"
                stroke={medicalPalette.symptomRed}
                strokeWidth={1.6}
                strokeOpacity={0.72}
              />
              <ellipse
                cx={0}
                cy={0}
                rx={7.2}
                ry={10.5}
                transform="rotate(-10)"
                fill={`url(#${uid}-clot)`}
                stroke={medicalPalette.ink}
                strokeWidth={1.2}
              />
              <ellipse cx={-2} cy={-3} rx={2.2} ry={3.4} transform="rotate(-10)" fill="rgba(255,190,190,0.34)" />
            </g>
          ) : null}
        </g>

        <HeartAnteriorVesselsAndAuricles uid={uid} aScale={aScale} swayShift={swayShift} />
      </g>
    </svg>
  );
};
