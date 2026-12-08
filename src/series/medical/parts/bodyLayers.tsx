import React from "react";
import { clamp01 } from "../../../reusable/timing";
import { medicalPalette } from "../palette";
import {
  BODY_MID_X,
  BODY_SILHOUETTE_PATH,
  BODY_W,
  CLAVICLE_LEFT_PATH,
  CLAVICLE_RIGHT_PATH,
  CLAY_RELIEF_LINES,
  HEAD_OVAL_PATH,
  HEART_CX,
  HEART_CY,
  LUNG_DETAILS,
  LUNG_LEFT_PATH,
  LUNG_RIGHT_PATH,
  RIBCAGE_SPECS,
  SPINE_VERTEBRAE,
  STERNUM_BODY_PATH,
  STERNUM_MANUBRIUM_PATH,
  TRACHEA_PATH,
} from "./bodyPaths";
import { lerpNum } from "./svgUtils";

/** Deterministic RGB hex interpolation for smooth X-ray blue-teal -> natural museum color blends. */
export function mixHex(hexA: string, hexB: string, t: number): string {
  const f = clamp01(t);
  const cleanA = hexA.replace("#", "");
  const cleanB = hexB.replace("#", "");
  const mixCh = (i: number) =>
    Math.round(lerpNum(parseInt(cleanA.slice(i, i + 2), 16), parseInt(cleanB.slice(i, i + 2), 16), f));
  return `rgb(${mixCh(0)}, ${mixCh(2)}, ${mixCh(4)})`;
}

export const BodyDefs: React.FC<{
  uid: string;
  scanY: number;
  revealP: number;
  ribBlur: number;
  lungBlur: number;
  skinBlur: number;
}> = ({ uid, scanY, revealP, ribBlur, lungBlur, skinBlur }) => {
  const feather = 28;
  const y0 = Math.max(0, scanY - feather);
  const y1 = Math.min(1000, scanY + feather);
  const belowBaseHex = Math.round(clamp01(revealP) * 255)
    .toString(16)
    .padStart(2, "0");
  const invBaseHex = Math.round((1 - clamp01(revealP)) * 255)
    .toString(16)
    .padStart(2, "0");

  const boneHi = mixHex(medicalPalette.xrayBoneHighlight, medicalPalette.boneHighlight, revealP);
  const boneMid = mixHex(medicalPalette.xrayBoneBase, medicalPalette.boneBase, revealP);
  const boneSh = mixHex(medicalPalette.xrayBoneShadow, medicalPalette.boneShadow, revealP);
  const cartHi = mixHex(medicalPalette.xrayBoneHighlight, medicalPalette.cartilageHighlight, revealP);
  const cartMid = mixHex(medicalPalette.xrayBoneBase, medicalPalette.cartilage, revealP);
  const cartSh = mixHex(medicalPalette.xrayBoneShadow, medicalPalette.cartilageShadow, revealP);
  const lungHi = mixHex(medicalPalette.xrayLungHighlight, medicalPalette.lungHighlight, revealP);
  const lungMid = mixHex(medicalPalette.xrayLungBase, medicalPalette.lungBase, revealP);
  const lungSh = mixHex(medicalPalette.xrayLungDeep, medicalPalette.lungShadow, revealP);

  return (
    <defs>
      {/* Top-left studio lighting on porcelain/clay body */}
      <linearGradient id={`${uid}-clay`} x1="18%" y1="6%" x2="84%" y2="86%">
        <stop offset="0%" stopColor={medicalPalette.clayHighlight} />
        <stop offset="38%" stopColor={medicalPalette.clayBase} />
        <stop offset="76%" stopColor={medicalPalette.clayMid} />
        <stop offset="100%" stopColor={medicalPalette.clayShadow} />
      </linearGradient>

      <radialGradient id={`${uid}-headClay`} cx="34%" cy="28%" r="72%">
        <stop offset="0%" stopColor={medicalPalette.clayHighlight} />
        <stop offset="52%" stopColor={medicalPalette.clayBase} />
        <stop offset="100%" stopColor={medicalPalette.clayShadow} />
      </radialGradient>

      <radialGradient id={`${uid}-torsoSculpt`} cx="36%" cy="32%" r="65%">
        <stop offset="0%" stopColor="rgba(255, 252, 248, 0.34)" />
        <stop offset="65%" stopColor="rgba(212, 199, 183, 0)" />
        <stop offset="100%" stopColor="rgba(128, 110, 96, 0.24)" />
      </radialGradient>

      {/* Ghost translucent shell gradient (cool X-ray -> warm porcelain) */}
      <linearGradient id={`${uid}-ghostSkin`} x1="18%" y1="5%" x2="86%" y2="90%">
        <stop offset="0%" stopColor={mixHex("#AEE8F8", "#F7F1EA", revealP)} stopOpacity={0.34} />
        <stop offset="55%" stopColor={mixHex("#56B4D0", "#DED2C4", revealP)} stopOpacity={0.18} />
        <stop offset="100%" stopColor={mixHex("#266D85", "#B6A695", revealP)} stopOpacity={0.28} />
      </linearGradient>

      {/* Bone & costal cartilage gradients */}
      <linearGradient id={`${uid}-bone`} x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stopColor={boneHi} />
        <stop offset="52%" stopColor={boneMid} />
        <stop offset="100%" stopColor={boneSh} />
      </linearGradient>

      <linearGradient id={`${uid}-cart`} x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stopColor={cartHi} />
        <stop offset="55%" stopColor={cartMid} />
        <stop offset="100%" stopColor={cartSh} />
      </linearGradient>

      {/* Lungs (X-ray teal -> soft translucent pink) */}
      <radialGradient id={`${uid}-lung`} cx="37%" cy="34%" r="72%">
        <stop offset="0%" stopColor={lungHi} stopOpacity={0.86} />
        <stop offset="58%" stopColor={lungMid} stopOpacity={0.78} />
        <stop offset="100%" stopColor={lungSh} stopOpacity={0.84} />
      </radialGradient>

      {/* Warm beat-synced heart glow */}
      <radialGradient id={`${uid}-heartGlow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={medicalPalette.heartPulseCore} stopOpacity={0.82} />
        <stop offset="38%" stopColor={medicalPalette.heartWarmGlow} stopOpacity={0.42} />
        <stop offset="72%" stopColor={medicalPalette.arterialHighlight} stopOpacity={0.14} />
        <stop offset="100%" stopColor={medicalPalette.heartWarmGlow} stopOpacity={0} />
      </radialGradient>

      {/* X-ray scan beam */}
      <linearGradient id={`${uid}-beamGlow`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={medicalPalette.xrayScanGlow} stopOpacity={0} />
        <stop offset="38%" stopColor={medicalPalette.xrayScanBeam} stopOpacity={0.34} />
        <stop offset="50%" stopColor={medicalPalette.xrayScanCore} stopOpacity={0.92} />
        <stop offset="62%" stopColor={medicalPalette.xrayScanBeam} stopOpacity={0.34} />
        <stop offset="100%" stopColor={medicalPalette.xrayScanGlow} stopOpacity={0} />
      </linearGradient>

      {/* Bottom pelvis paper dissolve mask */}
      <linearGradient id={`${uid}-pelvisMaskGrad`} x1="0" y1="845" x2="0" y2="932" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#000000" />
      </linearGradient>
      <mask id={`${uid}-pelvisFadeMask`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={BODY_W + 400} height={1400}>
        <rect x={-200} y={-200} width={BODY_W + 400} height={1046} fill="#FFFFFF" />
        <rect x={-200} y={845} width={BODY_W + 400} height={140} fill={`url(#${uid}-pelvisMaskGrad)`} />
      </mask>

      {/* Scan split masks (using userSpaceOnUse so scanY aligns cleanly to 0..1000) */}
      <linearGradient id={`${uid}-aboveGrad`} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor={`#${belowBaseHex}${belowBaseHex}${belowBaseHex}`} />
      </linearGradient>
      <mask id={`${uid}-aboveMask`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={BODY_W + 400} height={1400}>
        <rect x={-200} y={-200} width={BODY_W + 400} height={1400} fill={`url(#${uid}-aboveGrad)`} />
      </mask>

      <linearGradient id={`${uid}-belowGrad`} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#000000" />
        <stop offset="100%" stopColor={`#${invBaseHex}${invBaseHex}${invBaseHex}`} />
      </linearGradient>
      <mask id={`${uid}-belowMask`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={BODY_W + 400} height={1400}>
        <rect x={-200} y={-200} width={BODY_W + 400} height={1400} fill={`url(#${uid}-belowGrad)`} />
      </mask>

      <clipPath id={`${uid}-bodyClip`}>
        <path d={BODY_SILHOUETTE_PATH} />
      </clipPath>

      {/* Subtle porcelain/clay organic surface grain */}
      <filter id={`${uid}-clayGrain`} x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.032 0.045" numOctaves="2" seed="17" result="noise" />
        <feColorMatrix
          in="noise"
          type="matrix"
          values="0.18 0 0 0 0.06  0 0.16 0 0 0.05  0 0 0.14 0 0.04  0 0 0 0.06 0"
        />
      </filter>

      <filter id={`${uid}-softShadow`} x="-15%" y="-10%" width="135%" height="125%">
        <feDropShadow dx="5" dy="10" stdDeviation="12" floodColor="#17211C" floodOpacity="0.11" />
      </filter>

      <filter id={`${uid}-postBlur`} x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation={(1.3 + ribBlur * 0.45).toFixed(2)} />
      </filter>

      <filter id={`${uid}-ribBlur`} x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation={Math.max(0.01, ribBlur).toFixed(2)} />
      </filter>

      <filter id={`${uid}-lungBlur`} x="-18%" y="-18%" width="136%" height="136%">
        <feGaussianBlur stdDeviation={Math.max(0.01, lungBlur).toFixed(2)} />
      </filter>

      <filter id={`${uid}-skinBlur`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation={Math.max(0.01, skinBlur).toFixed(2)} />
      </filter>

      <filter id={`${uid}-glowBlur`} x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </defs>
  );
};

export const ClayBodyShell: React.FC<{
  uid: string;
  breatheLift: number;
}> = ({ uid, breatheLift }) => (
  <g mask={`url(#${uid}-pelvisFadeMask)`} filter={`url(#${uid}-softShadow)`}>
    <path d={BODY_SILHOUETTE_PATH} fill={`url(#${uid}-clay)`} stroke={medicalPalette.clayOutline} strokeWidth={1.4} strokeLinejoin="round" />

    <g clipPath={`url(#${uid}-bodyClip)`}>
      <rect x={80} y={30} width={460} height={920} fill={`url(#${uid}-torsoSculpt)`} />
      <rect x={80} y={30} width={460} height={920} filter={`url(#${uid}-clayGrain)`} />

      {/* Soft top-left rim light along left head, shoulder, and arm */}
      <path
        d="M 304 50 C 276 52, 258 76, 258 114 C 258 144, 266 172, 278 194"
        fill="none"
        stroke={medicalPalette.clayRim}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M 248 264 C 216 278, 176 286, 156 306 C 138 326, 134 368, 130 424"
        fill="none"
        stroke={medicalPalette.clayRim}
        strokeWidth={4.5}
        strokeLinecap="round"
      />

      {/* Subtle ambient shadow under chin onto neck */}
      <ellipse cx={310} cy={208} rx={30} ry={16} fill="rgba(128, 110, 96, 0.28)" filter={`url(#${uid}-postBlur)`} />

      {/* Sculpted head oval with gentle brow/cheek relief */}
      <path d={HEAD_OVAL_PATH} fill={`url(#${uid}-headClay)`} stroke="rgba(116, 98, 84, 0.16)" strokeWidth={1.0} />
      <ellipse cx={322} cy={140} rx={22} ry={34} fill="rgba(154, 136, 118, 0.12)" filter={`url(#${uid}-postBlur)`} />
      <ellipse cx={292} cy={104} rx={16} ry={18} fill="rgba(255, 252, 248, 0.22)" filter={`url(#${uid}-postBlur)`} />

      {/* Subtle pectoral/clavicle lift with breathing */}
      <g transform={`translate(0, ${(-breatheLift * 1.6).toFixed(2)})`}>
        {CLAY_RELIEF_LINES.map((d, i) => (
          <path
            key={`cr-${i}`}
            d={d}
            fill="none"
            stroke="rgba(118, 100, 88, 0.18)"
            strokeWidth={i >= 2 && i <= 7 ? 1.4 : 1.1}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Right-side shadow grounding along inner arm & waist */}
      <path
        d="M 420 384 C 418 444, 412 508, 408 552 C 414 606, 428 662, 434 720"
        fill="none"
        stroke="rgba(118, 100, 86, 0.18)"
        strokeWidth={10}
        filter={`url(#${uid}-postBlur)`}
      />
    </g>
  </g>
);

export const GhostSkinLayer: React.FC<{
  uid: string;
  revealP: number;
  opacity: number;
  useBlur: boolean;
}> = ({ uid, revealP, opacity, useBlur }) => {
  if (opacity <= 0.01) return null;
  const edgeColor = mixHex(medicalPalette.xraySkinEdge, "#9B8A7B", revealP);
  return (
    <g mask={`url(#${uid}-pelvisFadeMask)`} opacity={opacity} filter={useBlur ? `url(#${uid}-skinBlur)` : undefined}>
      <path
        d={BODY_SILHOUETTE_PATH}
        fill={`url(#${uid}-ghostSkin)`}
        stroke={edgeColor}
        strokeWidth={1.55}
        strokeOpacity={0.72}
        strokeLinejoin="round"
      />
      <path d={HEAD_OVAL_PATH} fill="none" stroke={edgeColor} strokeWidth={0.95} strokeOpacity={0.42} />
    </g>
  );
};

export const PosteriorRibsAndSpineLayer: React.FC<{
  uid: string;
  revealP: number;
  opacity: number;
}> = ({ uid, revealP, opacity }) => {
  if (opacity <= 0.01) return null;
  const boneStroke = mixHex("#3B8DA8", "#9D8E75", revealP);
  return (
    <g opacity={opacity} filter={`url(#${uid}-postBlur)`}>
      {SPINE_VERTEBRAE.map((v, i) => (
        <rect
          key={`vert-${i}`}
          x={v.x}
          y={v.y}
          width={v.w}
          height={v.h}
          rx={4.5}
          fill={`url(#${uid}-bone)`}
          stroke={boneStroke}
          strokeWidth={0.7}
          opacity={0.44}
        />
      ))}
      {RIBCAGE_SPECS.map((rib, i) => (
        <g key={`pr-${i}`} opacity={0.46}>
          <path d={rib.postL} fill={`url(#${uid}-bone)`} stroke={boneStroke} strokeWidth={0.55} />
          <path d={rib.postR} fill={`url(#${uid}-bone)`} stroke={boneStroke} strokeWidth={0.55} />
        </g>
      ))}
    </g>
  );
};

export const LungsAndTracheaLayer: React.FC<{
  uid: string;
  revealP: number;
  breathWave: number;
  breatheAmp: number;
  opacity: number;
  useBlur: boolean;
}> = ({ uid, revealP, breathWave, breatheAmp, opacity, useBlur }) => {
  if (opacity <= 0.01) return null;
  const breathScale = 1 + 0.018 * breatheAmp * breathWave;
  const liftY = -2.2 * breatheAmp * breathWave;
  const lungStroke = mixHex("#6FD1E8", "#A44E5D", revealP);
  const bronchusStroke = mixHex("rgba(164, 232, 248, 0.45)", medicalPalette.lungBronchus, revealP);

  return (
    <g
      opacity={opacity}
      filter={useBlur ? `url(#${uid}-lungBlur)` : undefined}
      transform={`translate(${BODY_MID_X}, 385) scale(${breathScale.toFixed(4)}) translate(${-BODY_MID_X}, ${(-385 + liftY).toFixed(2)})`}
    >
      <path d={TRACHEA_PATH} fill={`url(#${uid}-cart)`} stroke={lungStroke} strokeWidth={0.8} opacity={0.62} />
      <path d={LUNG_RIGHT_PATH} fill={`url(#${uid}-lung)`} stroke={lungStroke} strokeWidth={1.0} strokeOpacity={0.55} />
      <path d={LUNG_LEFT_PATH} fill={`url(#${uid}-lung)`} stroke={lungStroke} strokeWidth={1.0} strokeOpacity={0.55} />
      {LUNG_DETAILS.map((d, idx) => (
        <path
          key={`ld-${idx}`}
          d={d}
          fill="none"
          stroke={bronchusStroke}
          strokeWidth={idx < 3 ? 0.95 : 1.3}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

export const AnteriorRibcageLayer: React.FC<{
  uid: string;
  revealP: number;
  breathWave: number;
  breatheAmp: number;
  diveP: number;
  opacity: number;
  useBlur: boolean;
}> = ({ uid, revealP, breathWave, breatheAmp, diveP, opacity, useBlur }) => {
  if (opacity <= 0.01) return null;
  const breathLift = -2.8 * breatheAmp * breathWave;
  const breathSpread = 1 + 0.012 * breatheAmp * breathWave;
  const partShift = 18 * diveP;
  const boneStroke = mixHex("#BCEFFA", "#9A8B72", revealP);
  const cartStroke = mixHex("#9AE3F5", "#7B8E8C", revealP);

  return (
    <g
      opacity={opacity}
      filter={useBlur ? `url(#${uid}-ribBlur)` : undefined}
      transform={`translate(${BODY_MID_X}, 386) scale(${breathSpread.toFixed(4)}) translate(${-BODY_MID_X}, ${(-386 + breathLift).toFixed(2)})`}
    >
      {/* Left & right halves of ribcage & clavicles (part outward during dive) */}
      {(["L", "R"] as const).map((side) => {
        const dx = side === "L" ? -partShift : partShift;
        return (
          <g key={side} transform={`translate(${dx.toFixed(2)}, 0)`}>
            <path d={side === "L" ? CLAVICLE_LEFT_PATH : CLAVICLE_RIGHT_PATH} fill={`url(#${uid}-bone)`} stroke={boneStroke} strokeWidth={0.9} />
            {RIBCAGE_SPECS.map((rib, i) => (
              <g key={`r${side}-${i}`}>
                <path d={side === "L" ? rib.cartL : rib.cartR} fill={`url(#${uid}-cart)`} stroke={cartStroke} strokeWidth={0.65} opacity={0.74} />
                <path d={side === "L" ? rib.boneL : rib.boneR} fill={`url(#${uid}-bone)`} stroke={boneStroke} strokeWidth={0.8} />
              </g>
            ))}
          </g>
        );
      })}

      {/* Central Sternum parts slightly wider and fades slightly earlier during dive so the heart center stays unobstructed */}
      <g
        transform={`translate(${(-partShift * 1.65).toFixed(2)}, 0)`}
        opacity={0.82 * (1 - clamp01((diveP - 0.24) / 0.32))}
      >
        <path d={STERNUM_MANUBRIUM_PATH} fill={`url(#${uid}-bone)`} stroke={boneStroke} strokeWidth={0.95} />
        <path d={STERNUM_BODY_PATH} fill={`url(#${uid}-bone)`} stroke={boneStroke} strokeWidth={0.95} />
      </g>
    </g>
  );
};

export const HeartPulseGlowLayer: React.FC<{
  uid: string;
  glowAmp: number;
  beatCombined: number;
  opacity: number;
}> = ({ uid, glowAmp, beatCombined, opacity }) => {
  const vis = clamp01(glowAmp) * clamp01(opacity);
  if (vis <= 0.01) return null;
  const r = 88 + 26 * beatCombined;
  return (
    <g opacity={vis} transform={`translate(${HEART_CX}, ${HEART_CY})`}>
      <circle cx={0} cy={0} r={r} fill={`url(#${uid}-heartGlow)`} filter={`url(#${uid}-glowBlur)`} />
      <circle
        cx={0}
        cy={0}
        r={58 + 18 * beatCombined}
        fill={`url(#${uid}-heartGlow)`}
        opacity={0.45 + 0.35 * beatCombined}
        filter={`url(#${uid}-glowBlur)`}
      />
    </g>
  );
};

export const ScanBeamLayer: React.FC<{
  uid: string;
  scan: number;
  scanY: number;
  diveP: number;
}> = ({ uid, scan, scanY, diveP }) => {
  const edgeFade = Math.min(clamp01(scan / 0.06), clamp01((1 - scan) / 0.06));
  const opacity = edgeFade * (1 - clamp01(diveP * 3));
  if (opacity <= 0.01) return null;

  return (
    <g opacity={opacity} transform={`translate(0, ${scanY.toFixed(2)})`}>
      <rect x={54} y={-24} width={BODY_W - 108} height={48} fill={`url(#${uid}-beamGlow)`} />
      <g clipPath={`url(#${uid}-bodyClip)`} transform={`translate(0, ${(-scanY).toFixed(2)})`}>
        <rect x={80} y={scanY - 12} width={460} height={24} fill={medicalPalette.xrayScanBeam} opacity={0.28} />
      </g>
      <rect x={76} y={-1.3} width={BODY_W - 152} height={2.6} rx={1.3} fill={medicalPalette.xrayScanCore} opacity={0.96} />
    </g>
  );
};
