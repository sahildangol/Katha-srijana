import React, { useId } from "react";
import { clamp01 } from "../../reusable/timing";
import { medicalPalette } from "./palette";
import { ARTERY_H, ARTERY_W, computeArteryState } from "./parts/arteryGeometry";
import {
  ArteryCalloutLabels,
  ArteryLabelSpec,
  BalloonCatheterLayer,
  GuidewireLayer,
  StentBackLayer,
  StentFrontLayer,
} from "./parts/arteryIntervention";
import { CellularPathologyLayer, FlowingRbcs } from "./parts/arteryCells";
import { VesselWallLayers } from "./parts/arteryLayers";

export type { ArteryLabelSpec };

export type ArteryLongSectionProps = {
  /** Scene clock in seconds. */
  t: number;
  /** Rendered width in px (default 960). */
  w?: number;
  /** Rendered height in px (default 560). */
  h?: number;
  /** 0..1 blood flow rate (controls left->right RBC velocity). */
  flow?: number;
  /** Optional cumulative flow phase (seconds-equivalent) to avoid backward drift when decelerating flow. */
  flowPhase?: number;
  /** 0..1 yellow LDL particles entering the subendothelial wall. */
  ldl?: number;
  /** 0..1 monocytes rolling in and differentiating into foam cells. */
  macrophages?: number;
  /** 0..1 atheromatous lipid core + fibrous cap narrowing lumen up to ~55%. */
  plaque?: number;
  /** 0..1 jagged fissure opening in fibrous cap, exposing lipid core. */
  rupture?: number;
  /** 0..1 pale lilac platelets streaming to fissure & activating with spiky pseudopods. */
  platelets?: number;
  /** 0..1 fibrin mesh + trapped RBCs forming full occlusive thrombus. */
  clot?: number;
  /** 0..1 thin steel guidewire sliding from left through clot. */
  wire?: number;
  /** 0..1 angioplasty balloon catheter inflating & pressing plaque/clot into wall. */
  balloon?: number;
  /** 0..1 diamond-mesh stent expanding against wall as balloon deflates & withdraws. */
  stent?: number;
  /** Optional callout labels with leader lines fading in at `at` (seconds). */
  labels?: ArteryLabelSpec[];
  style?: React.CSSProperties;
};

export const ArteryLongSection: React.FC<ArteryLongSectionProps> = ({
  t,
  w = ARTERY_W,
  h = ARTERY_H,
  flow = 1,
  flowPhase,
  ldl = 0,
  macrophages = 0,
  plaque = 0,
  rupture = 0,
  platelets = 0,
  clot = 0,
  wire = 0,
  balloon = 0,
  stent = 0,
  labels,
  style,
}) => {
  const uid = useId().replace(/:/g, "");
  const flowVal = clamp01(flow);
  const flowDist = flowPhase !== undefined ? flowPhase : t * flowVal;
  const st = computeArteryState({ ldl, macrophages, plaque, rupture, platelets, clot, wire, balloon, stent });

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${ARTERY_W} ${ARTERY_H}`}
      style={{ overflow: "visible", display: "block", ...style }}
    >
      <defs>
        {/* Outer adventitia warm connective tissue */}
        <linearGradient id={`${uid}-adv`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={medicalPalette.adventitiaHighlight} />
          <stop offset="55%" stopColor={medicalPalette.adventitia} />
          <stop offset="100%" stopColor={medicalPalette.adventitiaShadow} />
        </linearGradient>

        {/* Muscular media */}
        <linearGradient id={`${uid}-media`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={medicalPalette.mediaHighlight} />
          <stop offset="52%" stopColor={medicalPalette.media} />
          <stop offset="100%" stopColor={medicalPalette.mediaShadow} />
        </linearGradient>

        {/* Deep oxygenated blood lumen background */}
        <linearGradient id={`${uid}-lumen`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={medicalPalette.lumenDeep} />
          <stop offset="22%" stopColor={medicalPalette.lumenBg} />
          <stop offset="48%" stopColor={medicalPalette.lumenHighlight} />
          <stop offset="78%" stopColor={medicalPalette.lumenBg} />
          <stop offset="100%" stopColor={medicalPalette.lumenDeep} />
        </linearGradient>

        {/* Atheromatous lipid core */}
        <radialGradient id={`${uid}-lipid`} cx="45%" cy="42%" r="65%">
          <stop offset="0%" stopColor={medicalPalette.plaqueLipidHighlight} />
          <stop offset="55%" stopColor={medicalPalette.plaqueLipid} />
          <stop offset="100%" stopColor={medicalPalette.plaqueLipidShadow} />
        </radialGradient>

        {/* Collagenous fibrous cap */}
        <linearGradient id={`${uid}-cap`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={medicalPalette.fibrousCapHighlight} />
          <stop offset="60%" stopColor={medicalPalette.fibrousCap} />
          <stop offset="100%" stopColor={medicalPalette.fibrousCapShadow} />
        </linearGradient>

        {/* Biconcave RBC radial gradients */}
        <radialGradient id={`${uid}-rbc`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={medicalPalette.rbcHighlight} />
          <stop offset="58%" stopColor={medicalPalette.rbc} />
          <stop offset="100%" stopColor={medicalPalette.rbcShadow} />
        </radialGradient>
        <radialGradient id={`${uid}-rbcDimple`} cx="55%" cy="55%" r="60%">
          <stop offset="0%" stopColor={medicalPalette.rbcShadow} stopOpacity={0.85} />
          <stop offset="70%" stopColor={medicalPalette.rbcCore} stopOpacity={0.45} />
          <stop offset="100%" stopColor={medicalPalette.rbc} stopOpacity={0} />
        </radialGradient>

        {/* LDL particle */}
        <radialGradient id={`${uid}-ldl`} cx="32%" cy="30%" r="68%">
          <stop offset="0%" stopColor={medicalPalette.ldlHighlight} />
          <stop offset="65%" stopColor={medicalPalette.ldlParticle} />
          <stop offset="100%" stopColor={medicalPalette.ldlRim} />
        </radialGradient>

        {/* Macrophage & Foam Cell */}
        <radialGradient id={`${uid}-macro`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={medicalPalette.macrophageHighlight} />
          <stop offset="65%" stopColor={medicalPalette.macrophage} />
          <stop offset="100%" stopColor={medicalPalette.macrophageShadow} />
        </radialGradient>
        <radialGradient id={`${uid}-foam`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={medicalPalette.foamCellHighlight} />
          <stop offset="62%" stopColor={medicalPalette.foamCell} />
          <stop offset="100%" stopColor={medicalPalette.foamCellRim} />
        </radialGradient>

        {/* Activated Platelet */}
        <radialGradient id={`${uid}-platelet`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={medicalPalette.plateletHighlight} />
          <stop offset="65%" stopColor={medicalPalette.platelet} />
          <stop offset="100%" stopColor={medicalPalette.plateletShadow} />
        </radialGradient>

        {/* Dark occlusive Thrombus body */}
        <radialGradient id={`${uid}-clot`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor={medicalPalette.thrombusHighlight} />
          <stop offset="58%" stopColor={medicalPalette.thrombusCore} />
          <stop offset="100%" stopColor={medicalPalette.thrombusDeep} />
        </radialGradient>

        {/* Metallic medical steel for wire & stent */}
        <linearGradient id={`${uid}-steel`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={medicalPalette.steelHighlight} />
          <stop offset="48%" stopColor={medicalPalette.steel} />
          <stop offset="100%" stopColor={medicalPalette.steelShadow} />
        </linearGradient>

        {/* Translucent medical-blue angioplasty balloon */}
        <linearGradient id={`${uid}-balloon`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={medicalPalette.balloonHighlight} />
          <stop offset="30%" stopColor={medicalPalette.balloonBlue} />
          <stop offset="75%" stopColor="rgba(68, 152, 214, 0.44)" />
          <stop offset="100%" stopColor="rgba(45, 118, 178, 0.65)" />
        </linearGradient>

        {/* Clean clip box inside artery horizontal bounds */}
        <clipPath id={`${uid}-arteryBox`}>
          <rect x={0} y={56} width={ARTERY_W} height={456} rx={18} />
        </clipPath>

        <filter id={`${uid}-drop`} x="-4%" y="-10%" width="108%" height="125%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#17211C" floodOpacity="0.12" />
        </filter>
      </defs>

      {/* Arterial cross-section container */}
      <g filter={`url(#${uid}-drop)`} clipPath={`url(#${uid}-arteryBox)`}>
        <VesselWallLayers uid={uid} st={st} />
        <StentBackLayer st={st} />
        <FlowingRbcs uid={uid} st={st} flow={flowVal} flowDist={flowDist} />
        <CellularPathologyLayer uid={uid} st={st} />
        <GuidewireLayer uid={uid} st={st} />
        <BalloonCatheterLayer uid={uid} st={st} />
        <StentFrontLayer uid={uid} st={st} />
      </g>

      {/* Subtle end-cap rims framing the cut-away */}
      <line x1={1} y1={66} x2={1} y2={494} stroke={medicalPalette.inkHairline} strokeWidth={1.6} />
      <line x1={ARTERY_W - 1} y1={66} x2={ARTERY_W - 1} y2={494} stroke={medicalPalette.inkHairline} strokeWidth={1.6} />

      {/* Optional callout labels */}
      <ArteryCalloutLabels t={t} labels={labels} />
    </svg>
  );
};
