import React from "react";
import { clamp01 } from "../../../reusable/timing";
import { medicalPalette } from "../palette";
import {
  AORTA_ARCH_PATH,
  AORTA_DESCENDING_STUB,
  buildTaperedVessel,
  CONUS_MUSCLE_COLLAR,
  evalLadLocal,
  FAT_PADS,
  GREAT_CARDIAC_VEIN_LUT,
  IVC_PATH,
  LEFT_AURICLE_PATH,
  LIGAMENTUM_PATH,
  LV_MUSCLE_HIGHLIGHT_PATH,
  MYOCARDIUM_FIBERS,
  PULMONARY_RIGHT_BEHIND,
  PULMONARY_SIDE_STROKES,
  PULMONARY_TRUNK_AND_LEFT,
  RIGHT_ATRIUM_PATH,
  RIGHT_AURICLE_PATH,
  SVC_PATH,
  VENTRICLE_PATH,
} from "./heartPaths";
import { Point2D, sampleLut } from "./svgUtils";

export const HeartDefs: React.FC<{ uid: string }> = ({ uid }) => (
  <defs>
    <radialGradient id={`${uid}-myo`} cx="32%" cy="28%" r="72%" fx="25%" fy="22%">
      <stop offset="0%" stopColor={medicalPalette.myocardiumHighlight} />
      <stop offset="44%" stopColor={medicalPalette.myocardiumBase} />
      <stop offset="82%" stopColor={medicalPalette.myocardiumMid} />
      <stop offset="100%" stopColor={medicalPalette.myocardiumShadow} />
    </radialGradient>

    <radialGradient id={`${uid}-ra`} cx="30%" cy="28%" r="74%">
      <stop offset="0%" stopColor="#BE505A" />
      <stop offset="56%" stopColor="#892230" />
      <stop offset="100%" stopColor="#521019" />
    </radialGradient>

    <linearGradient id={`${uid}-aorta`} x1="12%" y1="12%" x2="88%" y2="88%">
      <stop offset="0%" stopColor={medicalPalette.aortaHighlight} />
      <stop offset="46%" stopColor={medicalPalette.aortaRed} />
      <stop offset="86%" stopColor="#9E1A23" />
      <stop offset="100%" stopColor={medicalPalette.aortaShadow} />
    </linearGradient>

    <linearGradient id={`${uid}-pulm`} x1="14%" y1="12%" x2="88%" y2="86%">
      <stop offset="0%" stopColor={medicalPalette.venousHighlight} />
      <stop offset="48%" stopColor={medicalPalette.venousBluePurple} />
      <stop offset="100%" stopColor={medicalPalette.venousShadow} />
    </linearGradient>

    <linearGradient id={`${uid}-pulmBase`} x1="0%" y1="100%" x2="0%" y2="0%">
      <stop offset="0%" stopColor={medicalPalette.myocardiumBase} />
      <stop offset="48%" stopColor="#723859" />
      <stop offset="100%" stopColor={medicalPalette.venousBluePurple} />
    </linearGradient>

    <linearGradient id={`${uid}-svc`} x1="8%" y1="0%" x2="92%" y2="0%">
      <stop offset="0%" stopColor={medicalPalette.venousShadow} />
      <stop offset="32%" stopColor={medicalPalette.venousHighlight} />
      <stop offset="72%" stopColor={medicalPalette.venousBluePurple} />
      <stop offset="100%" stopColor={medicalPalette.venousShadow} />
    </linearGradient>

    <radialGradient id={`${uid}-fat`} cx="34%" cy="28%" r="75%">
      <stop offset="0%" stopColor="#F5DE9A" stopOpacity={0.68} />
      <stop offset="58%" stopColor="#DEC06B" stopOpacity={0.52} />
      <stop offset="100%" stopColor="#AF8834" stopOpacity={0.22} />
    </radialGradient>

    <linearGradient id={`${uid}-rimLight`} x1="10%" y1="10%" x2="90%" y2="90%">
      <stop offset="0%" stopColor={medicalPalette.myocardiumRim} stopOpacity={0.82} />
      <stop offset="45%" stopColor={medicalPalette.myocardiumRim} stopOpacity={0} />
      <stop offset="85%" stopColor="rgba(247, 248, 244, 0.22)" stopOpacity={0.45} />
      <stop offset="100%" stopColor="rgba(255, 224, 214, 0.32)" stopOpacity={0.72} />
    </linearGradient>

    <radialGradient id={`${uid}-isch`} cx="44%" cy="44%" r="62%">
      <stop offset="0%" stopColor={medicalPalette.ischemicShadow} stopOpacity={0.96} />
      <stop offset="46%" stopColor={medicalPalette.ischemicViolet} stopOpacity={0.88} />
      <stop offset="82%" stopColor={medicalPalette.ischemicHighlight} stopOpacity={0.52} />
      <stop offset="100%" stopColor={medicalPalette.ischemicHighlight} stopOpacity={0} />
    </radialGradient>

    <radialGradient id={`${uid}-clot`} cx="34%" cy="30%" r="70%">
      <stop offset="0%" stopColor={medicalPalette.thrombusHighlight} />
      <stop offset="55%" stopColor={medicalPalette.thrombusCore} />
      <stop offset="100%" stopColor={medicalPalette.thrombusDeep} />
    </radialGradient>

    <filter id={`${uid}-softBlur`} x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="12" />
    </filter>

    <filter id={`${uid}-fatBlur`} x="-22%" y="-22%" width="144%" height="144%">
      <feGaussianBlur stdDeviation="5.5" />
    </filter>

    <filter id={`${uid}-myoTex`} x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045 0.13" numOctaves="3" seed="7" result="noise" />
      <feColorMatrix
        in="noise"
        type="matrix"
        values="0.22 0 0 0 0.10  0 0.04 0 0 0.02  0 0 0.04 0 0.02  0 0 0 0.10 0"
      />
    </filter>

    <filter id={`${uid}-glow`} x="-35%" y="-35%" width="170%" height="170%">
      <feGaussianBlur stdDeviation="5.5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>

    <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="135%" height="135%">
      <feDropShadow dx="4" dy="10" stdDeviation="11" floodColor="#17211C" floodOpacity="0.16" />
    </filter>

    <clipPath id={`${uid}-ventClip`}>
      <path d={VENTRICLE_PATH} />
    </clipPath>

    <clipPath id={`${uid}-aortaClip`}>
      <path d={AORTA_ARCH_PATH} />
    </clipPath>

    <clipPath id={`${uid}-pulmClip`}>
      <path d={PULMONARY_TRUNK_AND_LEFT} />
    </clipPath>
  </defs>
);

export const HeartPosteriorAndVentricles: React.FC<{
  uid: string;
  aScale: number;
  isch: number;
  blockU: number | null;
  swayShift: number;
}> = ({ uid, aScale, isch, blockU, swayShift }) => {
  const ischStartU = blockU !== null ? Math.min(0.82, blockU + 0.04) : 0.36;
  const a1 = evalLadLocal(ischStartU);
  const a2 = evalLadLocal(Math.min(1, ischStartU + 0.25));
  const apex = evalLadLocal(0.95);
  const spreadR = 26 + isch * 158;

  const backShift = -6.0 * swayShift;
  const aortaShift = -2.4 * swayShift;
  const veinGeom = buildTaperedVessel(GREAT_CARDIAC_VEIN_LUT, 1.35, 3.0, 1, 36);
  const fatShift = 2.8 * swayShift;

  return (
    <>
      {/* Deep posterior great veins + right pulmonary branch */}
      <g transform={`translate(${backShift.toFixed(2)}, 0)`}>
        <path d={IVC_PATH} fill={`url(#${uid}-svc)`} stroke={medicalPalette.inkSoftLine} strokeWidth={1.0} />
        <path d={SVC_PATH} fill={`url(#${uid}-svc)`} stroke={medicalPalette.inkSoftLine} strokeWidth={1.1} />
        <ellipse cx={198} cy={58} rx={24} ry={5.8} fill={medicalPalette.venousShadow} stroke={medicalPalette.inkSoftLine} strokeWidth={0.9} />
        <ellipse cx={198} cy={58.6} rx={18} ry={3.5} fill="#1E2042" opacity={0.68} />

        <path d={PULMONARY_RIGHT_BEHIND} fill={`url(#${uid}-pulm)`} stroke={medicalPalette.inkSoftLine} strokeWidth={1.0} />
        <ellipse cx={151} cy={169} rx={5.0} ry={13} fill={medicalPalette.venousShadow} stroke={medicalPalette.inkSoftLine} strokeWidth={0.9} />
        <ellipse cx={151.6} cy={169} rx={2.9} ry={8.8} fill="#1F2144" opacity={0.72} />

        {/* Right Atrium */}
        <g transform={`translate(220, 270) scale(${aScale.toFixed(4)}) translate(-220, -270)`}>
          <path d={RIGHT_ATRIUM_PATH} fill={`url(#${uid}-ra)`} stroke={medicalPalette.inkSoftLine} strokeWidth={1.1} />
          <path
            d="M 136 276 C 142 246, 158 224, 182 214"
            fill="none"
            stroke="rgba(255, 224, 220, 0.24)"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Ascending Aorta & Arch (posterior to pulmonary trunk) */}
      <g transform={`translate(${aortaShift.toFixed(2)}, 0)`}>
        <path d={AORTA_DESCENDING_STUB} fill={medicalPalette.aortaShadow} stroke={medicalPalette.inkSoftLine} strokeWidth={1.0} opacity={0.9} />
        <path d={AORTA_ARCH_PATH} fill={`url(#${uid}-aorta)`} stroke={medicalPalette.inkSoftLine} strokeWidth={1.1} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}-aortaClip)`}>
          <path
            d="M 240 220 C 232 168, 234 112, 254 88 C 280 70, 318 78, 340 108"
            fill="none"
            stroke="rgba(255, 226, 222, 0.34)"
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d="M 230 230 C 224 176, 226 122, 240 88"
            fill="none"
            stroke={medicalPalette.myocardiumRim}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          {/* Contact shadow cast by anterior pulmonary trunk onto aortic root */}
          <path
            d="M 250 236 C 254 190, 266 154, 294 134 C 318 122, 346 124, 366 134"
            fill="none"
            stroke="rgba(54, 8, 14, 0.38)"
            strokeWidth={18}
            filter={`url(#${uid}-softBlur)`}
          />
        </g>
        {[
          { cx: 232, cy: 30, rx: 14, ry: 4.1, rot: -8 },
          { cx: 281, cy: 22, rx: 11, ry: 3.4, rot: -2 },
          { cx: 343, cy: 35, rx: 11.5, ry: 3.5, rot: 14 },
        ].map((ost, idx) => (
          <g key={`ost-${idx}`} transform={`translate(${ost.cx}, ${ost.cy}) rotate(${ost.rot})`}>
            <ellipse cx={0} cy={0} rx={ost.rx} ry={ost.ry} fill={medicalPalette.aortaShadow} stroke={medicalPalette.inkHairline} strokeWidth={1.05} />
            <ellipse cx={0.5} cy={0.4} rx={ost.rx * 0.66} ry={ost.ry * 0.56} fill="#46090F" />
          </g>
        ))}
        <path d={LIGAMENTUM_PATH} fill="none" stroke="#BEB2B8" strokeWidth={3.2} strokeLinecap="round" opacity={0.78} />
      </g>

      {/* Ventricular Myocardium */}
      <path d={VENTRICLE_PATH} fill={`url(#${uid}-myo)`} stroke={medicalPalette.inkHairline} strokeWidth={1.65} />

      <g clipPath={`url(#${uid}-ventClip)`}>
        <rect x={120} y={200} width={370} height={365} filter={`url(#${uid}-myoTex)`} />

        {/* Helical subepicardial muscle-fibre striations following curvature */}
        {MYOCARDIUM_FIBERS.map((d, idx) => (
          <path
            key={`fiber-${idx}`}
            d={d}
            fill="none"
            stroke={idx % 2 === 0 ? medicalPalette.myocardiumFiberLight : medicalPalette.myocardiumFiberDark}
            strokeWidth={idx % 3 === 0 ? 1.5 : 1.1}
            strokeLinecap="round"
            opacity={0.76}
          />
        ))}

        <ellipse
          cx={232}
          cy={324}
          rx={56}
          ry={86}
          transform="rotate(-22 232 324)"
          fill="rgba(255, 224, 220, 0.14)"
          filter={`url(#${uid}-softBlur)`}
        />
        <path d={LV_MUSCLE_HIGHLIGHT_PATH} fill="rgba(255, 218, 212, 0.1)" filter={`url(#${uid}-softBlur)`} />

        {/* Interventricular sulcus ambient crease */}
        <path
          d="M 310 236 C 326 294, 344 398, 376 534"
          fill="none"
          stroke="rgba(48, 8, 12, 0.36)"
          strokeWidth={16}
          strokeLinecap="round"
          filter={`url(#${uid}-softBlur)`}
        />

        {isch > 0.005 ? (
          <g opacity={Math.min(1, isch * 1.22)} filter={`url(#${uid}-softBlur)`}>
            <ellipse cx={a1.x + 34 * isch} cy={a1.y + 18} rx={spreadR * 0.78} ry={spreadR * 0.66} fill={`url(#${uid}-isch)`} />
            <ellipse cx={a2.x + 42 * isch} cy={a2.y + 12} rx={spreadR * 0.94} ry={spreadR * 0.78} fill={`url(#${uid}-isch)`} />
            <ellipse cx={apex.x + 14} cy={apex.y - 28} rx={spreadR * 0.86} ry={spreadR * 0.74} fill={`url(#${uid}-isch)`} />
          </g>
        ) : null}

        <path
          d="M 162 432 C 218 492, 316 532, 388 542 C 436 516, 466 446, 464 366"
          fill="none"
          stroke="rgba(35, 6, 10, 0.34)"
          strokeWidth={17}
          filter={`url(#${uid}-softBlur)`}
        />
        <path d={VENTRICLE_PATH} fill="none" stroke={`url(#${uid}-rimLight)`} strokeWidth={5} />
      </g>

      {/* Softened epicardial adipose cushions & Great Cardiac Vein */}
      <g transform={`translate(${fatShift.toFixed(2)}, 0)`}>
        <g filter={`url(#${uid}-fatBlur)`}>
          {FAT_PADS.map((d, idx) => (
            <path key={`fat-${idx}`} d={d} fill={`url(#${uid}-fat)`} opacity={0.72} />
          ))}
        </g>

        {veinGeom ? (
          <g opacity={0.82}>
            <path d={veinGeom.bodyPath} fill={medicalPalette.coronaryVein} stroke={medicalPalette.coronaryVeinShadow} strokeWidth={0.55} />
            <path d={veinGeom.specularPath} fill={medicalPalette.coronaryVeinHighlight} opacity={0.65} />
          </g>
        ) : null}
      </g>
    </>
  );
};

export const HeartAnteriorVesselsAndAuricles: React.FC<{
  uid: string;
  aScale: number;
  swayShift: number;
}> = ({ uid, aScale, swayShift }) => {
  const aurShift = 1.6 * swayShift;
  const pulmShift = 5.4 * swayShift;

  return (
    <>
      {/* Scalloped Right & Left Auricles hugging vessel roots */}
      <g transform={`translate(${aurShift.toFixed(2)}, 0) translate(240, 240) scale(${aScale.toFixed(4)}) translate(-240, -240)`}>
        <path d={RIGHT_AURICLE_PATH} fill={`url(#${uid}-ra)`} stroke={medicalPalette.inkSoftLine} strokeWidth={0.95} />
        <path
          d="M 184 218 C 200 206, 220 208, 236 218"
          fill="none"
          stroke="rgba(255, 224, 220, 0.24)"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        <path d={LEFT_AURICLE_PATH} fill={`url(#${uid}-ra)`} stroke={medicalPalette.inkSoftLine} strokeWidth={0.95} />
        <path
          d="M 338 216 C 356 210, 378 218, 390 232"
          fill="none"
          stroke="rgba(255, 224, 220, 0.22)"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </g>

      {/* Anterior Pulmonary Trunk & Left Pulmonary Artery arching posteriorly */}
      <g transform={`translate(${pulmShift.toFixed(2)}, 0)`}>
        <path d={PULMONARY_TRUNK_AND_LEFT} fill={`url(#${uid}-pulm)`} />
        <g clipPath={`url(#${uid}-pulmClip)`}>
          {/* Smooth RV conus muscular transition at pulmonary root */}
          <path d={CONUS_MUSCLE_COLLAR} fill={`url(#${uid}-pulmBase)`} filter={`url(#${uid}-fatBlur)`} opacity={0.95} />
          <path
            d="M 256 250 C 258 208, 266 168, 284 146 C 310 134, 356 134, 398 144"
            fill="none"
            stroke="rgba(222, 226, 255, 0.34)"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path
            d="M 248 254 C 250 214, 258 174, 274 148"
            fill="none"
            stroke="rgba(240, 244, 255, 0.30)"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <path
            d="M 304 248 C 306 204, 314 176, 332 168 C 358 164, 384 166, 406 172"
            fill="none"
            stroke="rgba(24, 26, 56, 0.38)"
            strokeWidth={8}
            filter={`url(#${uid}-fatBlur)`}
          />
        </g>
        <path d={PULMONARY_SIDE_STROKES} fill="none" stroke={medicalPalette.inkSoftLine} strokeWidth={1.15} strokeLinecap="round" />
        <ellipse cx={406} cy={159} rx={5.6} ry={15} fill={medicalPalette.venousShadow} stroke={medicalPalette.inkSoftLine} strokeWidth={0.95} />
        <ellipse cx={405.2} cy={159} rx={3.2} ry={10} fill="#1E2042" opacity={0.72} />
      </g>
    </>
  );
};

export const CoronaryBranchTubes: React.FC<{
  mainLut: readonly Point2D[];
  branchLuts: readonly (readonly Point2D[])[];
  rStart: number;
  rEnd: number;
  branchRStart: number;
  branchREnd: number;
  mainP: number;
  branchP: number;
  glow: boolean;
  glowFilter: string;
  dimBranches?: boolean;
}> = ({ mainLut, branchLuts, rStart, rEnd, branchRStart, branchREnd, mainP, branchP, glow, glowFilter, dimBranches }) => {
  const mainGeom = buildTaperedVessel(mainLut, rStart, rEnd, mainP, 44);
  const glowGeom = glow ? buildTaperedVessel(mainLut, rStart + 3.2, rEnd + 2.2, mainP, 38) : null;

  return (
    <g filter={glow ? glowFilter : undefined}>
      {glowGeom ? <path d={glowGeom.bodyPath} fill={medicalPalette.highlightGlow} opacity={0.44} /> : null}

      {branchLuts.map((bLut, idx) => {
        const bStart = Math.max(1.2, branchRStart - (idx >= 2 ? 0.45 : 0));
        const bEnd = Math.max(0.45, branchREnd - (idx >= 2 ? 0.2 : 0));
        const brGeom = buildTaperedVessel(bLut, bStart, bEnd, branchP, 22);
        if (!brGeom) return null;
        const fillCol = idx < 3 && dimBranches ? "#9B343E" : medicalPalette.arterialRed;
        return (
          <g key={`br-${idx}`}>
            <path d={brGeom.bodyPath} fill={medicalPalette.arterialShadow} transform="translate(0.9, 1.3)" opacity={0.45} />
            <path d={brGeom.bodyPath} fill={fillCol} />
            <path d={brGeom.specularPath} fill={medicalPalette.arterialSpecular} opacity={dimBranches && idx < 3 ? 0.35 : 0.68} />
          </g>
        );
      })}

      {mainGeom ? (
        <g>
          <path d={mainGeom.bodyPath} fill={medicalPalette.arterialShadow} transform="translate(1.1, 1.6)" opacity={0.5} />
          <path d={mainGeom.bodyPath} fill={medicalPalette.arterialRed} stroke={medicalPalette.arterialShadow} strokeWidth={0.55} />
          <path d={mainGeom.specularPath} fill={medicalPalette.arterialSpecular} opacity={0.82} />
        </g>
      ) : null}
    </g>
  );
};

export const renderCoronaryDrops = (
  lut: readonly Point2D[],
  count: number,
  t: number,
  speed: number,
  maxU: number,
  opacity: number,
  keyPrefix: string,
) => {
  if (opacity <= 0.01) return null;
  return Array.from({ length: count }, (_, i) => {
    const rawU = ((i / count + t * speed) % 1 + 1) % 1;
    const u = rawU * 0.96 + 0.02;
    if (u > maxU) return null;
    const fadeTail = u > maxU - 0.06 ? clamp01((maxU - u) / 0.06) : 1;
    const scale = 1 - 0.32 * u;
    const pt = sampleLut(lut, u);
    const ptPrev = sampleLut(lut, Math.max(0, u - 0.018));
    const angle = (Math.atan2(pt.y - ptPrev.y, pt.x - ptPrev.x) * 180) / Math.PI;
    return (
      <g
        key={`${keyPrefix}-${i}`}
        transform={`translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(3)})`}
        opacity={opacity * fadeTail}
      >
        <ellipse cx={0} cy={0} rx={4.2} ry={2.0} fill="#FFEB99" />
        <ellipse cx={-0.8} cy={-0.5} rx={1.9} ry={0.85} fill="#FFF7DF" opacity={0.88} />
      </g>
    );
  });
};
