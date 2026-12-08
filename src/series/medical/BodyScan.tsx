import React, { useId } from "react";
import { clamp01 } from "../../reusable/timing";
import { HeartAnatomy } from "./HeartAnatomy";
import {
  AnteriorRibcageLayer,
  BodyDefs,
  ClayBodyShell,
  GhostSkinLayer,
  HeartPulseGlowLayer,
  LungsAndTracheaLayer,
  PosteriorRibsAndSpineLayer,
  ScanBeamLayer,
} from "./parts/bodyLayers";
import {
  BODY_H,
  BODY_W,
  DIVE_END_SCALE,
  HEART_CX,
  HEART_CY,
  HEART_IN_BODY_SIZE,
} from "./parts/bodyPaths";
import { lerpNum, lubDubPulse, Point2D } from "./parts/svgUtils";

export type BodyScanProps = {
  /** Scene clock in seconds. */
  t: number;
  /** Rendered height in px (viewBox 620x1000, default 1000). */
  size?: number;
  /** 0..1 horizontal glowing X-ray scan band sweeping top -> bottom. */
  scan?: number;
  /** 0..1 final fade where skin stays translucent everywhere in warm museum tones. */
  reveal?: number;
  /** 0..1 warm pulse glow around the heart synced to its lub-dub beat. */
  heartGlow?: number;
  /** 0..1 exponential camera dive into the heart (1 -> ~7.5x) with foreground rib parallax. */
  dive?: number;
  /** 0..1 amplitude of subtle respiratory chest rise (default 1). */
  breathe?: number;
  style?: React.CSSProperties;
};

/**
 * Exact anatomical heart center in component pixel coordinates for a given rendered height `size`,
 * enabling scene cameras to lock onto the heart during dive transitions.
 */
export function heartCenter(size = BODY_H): Point2D {
  const s = size / BODY_H;
  return { x: HEART_CX * s, y: HEART_CY * s };
}

const smooth01 = (v: number): number => {
  const c = clamp01(v);
  return c * c * (3 - 2 * c);
};

export const BodyScan: React.FC<BodyScanProps> = ({
  t,
  size = BODY_H,
  scan = 0,
  reveal = 0,
  heartGlow = 0,
  dive = 0,
  breathe = 1,
  style,
}) => {
  const uid = useId().replace(/:/g, "");
  const w = Math.round((size * BODY_W) / BODY_H);

  const scanP = clamp01(scan);
  const revealP = clamp01(reveal);
  const glowAmp = clamp01(heartGlow);
  const diveP = clamp01(dive);
  const breatheAmp = clamp01(breathe);

  // Subtle ~0.25 Hz calm respiratory cycle
  const breathWave = 0.5 - 0.5 * Math.cos(t * 1.55);
  const pulse = lubDubPulse(t);

  // Scan sweeps cleanly from above cranium (14) to below pelvis (980)
  const scanY = lerpNum(14, 980, scanP);

  // Exponential camera dive centered strictly on (HEART_CX, HEART_CY)
  const camScale = Math.pow(DIVE_END_SCALE, diveP);
  const backScale = Math.pow(DIVE_END_SCALE, diveP * 0.72);
  const lungScale = Math.pow(DIVE_END_SCALE, diveP * 0.88);
  const ribScale = Math.pow(DIVE_END_SCALE, diveP * 1.24);
  const skinScale = Math.pow(DIVE_END_SCALE, diveP * 1.48);

  // Parallax depth blurs & fade-outs as camera passes between anterior ribs
  const ribBlur = diveP * 9.5;
  const lungBlur = diveP * 6.5;
  const skinBlur = diveP * 9.0;

  const isFullyRevealed = scanP >= 0.999 || revealP >= 0.999;
  const backOpacity = 1 - smooth01((diveP - 0.25) / 0.48);
  const lungOpacity = 1 - smooth01((diveP - 0.35) / 0.48);
  const ribOpacity = 1 - smooth01((diveP - 0.56) / 0.34);
  const ghostSkinOpacity = (1 - smooth01(diveP / 0.52)) * (scanP > 0.002 || revealP > 0.002 ? 1 : 0);
  const clayShellOpacity = isFullyRevealed ? 0 : (1 - revealP) * (1 - smooth01(diveP / 0.35));

  const aboveMask = isFullyRevealed ? undefined : `url(#${uid}-aboveMask)`;
  const belowMask = isFullyRevealed ? undefined : `url(#${uid}-belowMask)`;

  const heartTiltDeg = -8 * (1 - smooth01(diveP / 0.85));
  const heartOffset = -HEART_IN_BODY_SIZE / 2;
  const glowDiveFade = 1 - smooth01((diveP - 0.52) / 0.38);

  const scaleAroundHeart = (s: number) =>
    `translate(${HEART_CX}, ${HEART_CY}) scale(${s.toFixed(4)}) translate(${-HEART_CX}, ${-HEART_CY})`;

  return (
    <svg
      width={w}
      height={size}
      viewBox={`0 0 ${BODY_W} ${BODY_H}`}
      style={{ overflow: "visible", display: "block", ...style }}
    >
      <BodyDefs
        uid={uid}
        scanY={scanY}
        revealP={revealP}
        ribBlur={ribBlur}
        lungBlur={lungBlur}
        skinBlur={skinBlur}
      />

      {/* Revealed internal anatomy (X-ray above scanY, warming to museum colors with reveal) */}
      <g mask={aboveMask}>
        {/* Posterior spine & rear ribs (deepest layer, zooms slower) */}
        <g transform={scaleAroundHeart(backScale)}>
          <PosteriorRibsAndSpineLayer uid={uid} revealP={revealP} opacity={backOpacity} />
        </g>

        {/* Warm heartbeat-synced aura behind the heart */}
        <g transform={scaleAroundHeart(camScale)}>
          <HeartPulseGlowLayer
            uid={uid}
            glowAmp={glowAmp}
            beatCombined={pulse.combined}
            opacity={glowDiveFade}
          />
        </g>

        {/* Trachea & soft translucent lungs */}
        <g transform={scaleAroundHeart(lungScale)}>
          <LungsAndTracheaLayer
            uid={uid}
            revealP={revealP}
            breathWave={breathWave}
            breatheAmp={breatheAmp}
            opacity={lungOpacity}
            useBlur={lungBlur > 0.2}
          />
        </g>

        {/* Full-color anatomical Heart at focal plane */}
        <g transform={scaleAroundHeart(camScale)}>
          <g
            transform={`translate(${HEART_CX}, ${HEART_CY}) rotate(${heartTiltDeg.toFixed(2)}) translate(${heartOffset}, ${heartOffset})`}
          >
            <HeartAnatomy
              t={t}
              size={HEART_IN_BODY_SIZE}
              beat={1}
              arteriesP={1}
              flowP={clamp01(0.45 + 0.55 * diveP)}
              highlight={null}
              blockAt={null}
              ischemia={0}
              sway={0}
              contactShadow={smooth01((diveP - 0.65) / 0.35)}
            />
          </g>
        </g>

        {/* Foreground anterior ribcage, costal cartilages, sternum & clavicles (parallax pass-by) */}
        <g transform={scaleAroundHeart(ribScale)}>
          <AnteriorRibcageLayer
            uid={uid}
            revealP={revealP}
            breathWave={breathWave}
            breatheAmp={breatheAmp}
            diveP={diveP}
            opacity={ribOpacity}
            useBlur={ribBlur > 0.2}
          />
        </g>

        {/* Translucent outer ghost skin contour */}
        <g transform={scaleAroundHeart(skinScale)}>
          <GhostSkinLayer
            uid={uid}
            revealP={revealP}
            opacity={ghostSkinOpacity}
            useBlur={skinBlur > 0.2}
          />
        </g>
      </g>

      {/* Unscanned opaque porcelain/clay sculpture below the scan line */}
      {clayShellOpacity > 0.01 ? (
        <g mask={belowMask} opacity={clayShellOpacity} transform={scaleAroundHeart(skinScale)}>
          <ClayBodyShell uid={uid} breatheLift={breatheAmp * breathWave} />
        </g>
      ) : null}

      {/* Horizontal glowing X-ray scan band */}
      {scanP > 0.002 && scanP < 0.998 ? (
        <g transform={scaleAroundHeart(skinScale)}>
          <ScanBeamLayer uid={uid} scan={scanP} scanY={scanY} diveP={diveP} />
        </g>
      ) : null}
    </svg>
  );
};
