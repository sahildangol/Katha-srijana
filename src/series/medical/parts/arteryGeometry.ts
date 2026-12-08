import { clamp01 } from "../../../reusable/timing";
import { hash01, lerpNum, Point2D } from "./svgUtils";

export const ARTERY_W = 960;
export const ARTERY_H = 560;
export const ARTERY_CX = 480;
export const ARTERY_CY = 280;

export const Y_ADV_TOP = 66;
export const Y_MEDIA_TOP = 104;
export const Y_INTIMA_TOP = 158;
export const Y_LUMEN_TOP = 180;

export const Y_LUMEN_BOT = 380;
export const Y_INTIMA_BOT = 402;
export const Y_MEDIA_BOT = 456;
export const Y_ADV_BOT = 494;

export const RUPTURE_X = 468;

/** Smooth broad dome bell profile centered at x = 480 (realistic atheroma geometry). */
export const lesionBell = (x: number, halfSpan = 225): number => {
  const dx = Math.abs(x - ARTERY_CX);
  if (dx >= halfSpan) return 0;
  const u = dx / halfSpan;
  const win = 0.5 * (1 + Math.cos(Math.PI * u));
  return Math.pow(win, 1.35) * Math.exp(-u * u * 0.55);
};

export type ArteryState = {
  ldl: number;
  macrophages: number;
  plaque: number;
  rupture: number;
  platelets: number;
  clot: number;
  wire: number;
  balloon: number;
  stent: number;
  compress: number;
  balloonInflate: number;
  balloonOffsetX: number;
  stentExpand: number;
  stentOpacity: number;
  clotResidual: number;
};

export const computeArteryState = (props: {
  ldl?: number;
  macrophages?: number;
  plaque?: number;
  rupture?: number;
  platelets?: number;
  clot?: number;
  wire?: number;
  balloon?: number;
  stent?: number;
}): ArteryState => {
  const ldl = clamp01(props.ldl ?? 0);
  const macrophages = clamp01(props.macrophages ?? 0);
  const plaque = clamp01(props.plaque ?? 0);
  const rupture = clamp01(props.rupture ?? 0);
  const platelets = clamp01(props.platelets ?? 0);
  const clot = clamp01(props.clot ?? 0);
  const wire = clamp01(props.wire ?? 0);
  const balloon = clamp01(props.balloon ?? 0);
  const stent = clamp01(props.stent ?? 0);

  const compress = clamp01(Math.max(balloon * 0.94, stent));

  // As stent -> 1, balloon deflates smoothly (0.30..0.72) and withdraws leftward (0.58..1.0)
  const deflateP = clamp01((stent - 0.30) / 0.42);
  const deflateEase = deflateP * deflateP * (3 - 2 * deflateP);
  const withdrawP = clamp01((stent - 0.58) / 0.42);
  const withdrawEase = withdrawP * withdrawP * (3 - 2 * withdrawP);

  const balloonInflate = balloon * (1 - deflateEase);
  const balloonOffsetX = -680 * withdrawEase;

  const stentExpandRaw = clamp01((stent - 0.04) / 0.50);
  const stentExpand = stentExpandRaw * stentExpandRaw * (3 - 2 * stentExpandRaw);
  const stentOpacity = clamp01(stent / 0.10);

  // Clot clears/flattens smoothly as balloon/stent compress it against the wall
  const clotResidual = clot * (1 - 0.86 * compress);

  return {
    ldl,
    macrophages,
    plaque,
    rupture,
    platelets,
    clot,
    wire,
    balloon,
    stent,
    compress,
    balloonInflate,
    balloonOffsetX,
    stentExpand,
    stentOpacity,
    clotResidual,
  };
};

/** Upper lumen wall Y (subtle outward scaffold lift under balloon/stent). */
export const yUpperLumenAt = (x: number, st: ArteryState): number => {
  const scaffold = Math.max(st.balloonInflate, st.stentExpand) * lesionBell(x, 195);
  return Y_LUMEN_TOP - 6 * scaffold;
};

/** Lower lumen boundary (endothelium/cap top surface) at x. */
export const yLowerLumenAt = (x: number, st: ArteryState): number => {
  const b = lesionBell(x, 210);
  // Up to 112px protrusion of a 200px lumen (~56% stenosis); compresses to 24px under PCI
  const peakRise = lerpNum(112, 24, st.compress);
  const plaqueAmt = Math.max(st.plaque, st.rupture * 0.96, st.clot * 0.96);
  return Y_LUMEN_BOT - b * plaqueAmt * peakRise;
};

/** Outward remodeling displacement of lower media & adventitia. */
export const yLowerRemodelAt = (x: number, st: ArteryState): number => {
  const b = lesionBell(x, 225);
  const plaqueAmt = Math.max(st.plaque, st.rupture * 0.96, st.clot * 0.96);
  const balloonPush = Math.max(st.balloonInflate, st.stentExpand) * 16;
  return b * (18 * plaqueAmt + balloonPush);
};

/** Helper to sample a smooth SVG horizontal curve across [x0..x1]. */
export const sampleCurvePts = (
  x0: number,
  x1: number,
  steps: number,
  yFn: (x: number) => number,
): Point2D[] => {
  const pts: Point2D[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = lerpNum(x0, x1, i / steps);
    pts.push({ x, y: yFn(x) });
  }
  return pts;
};

export const ptsToPolyline = (pts: readonly Point2D[]): string =>
  pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

export const bandPath = (topPts: readonly Point2D[], botPts: readonly Point2D[]): string => {
  const fwd = ptsToPolyline(topPts);
  const rev = [...botPts]
    .reverse()
    .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  return `${fwd} ${rev} Z`;
};

/** Deterministic dataset for RBCs flowing in the lumen. */
export const RBC_SEEDS = Array.from({ length: 38 }, (_, i) => ({
  id: i,
  baseX: hash01(i, 1) * 1040,
  lane: (hash01(i, 2) * 2 - 1) * 0.78, // normalized -0.78..0.78 across lumen
  rx: 12.5 + hash01(i, 3) * 4.5,
  ry: 7.5 + hash01(i, 4) * 2.4,
  tiltJitter: (hash01(i, 5) - 0.5) * 24,
  speedMul: 0.86 + hash01(i, 6) * 0.28,
}));

/** Deterministic dataset for LDL droplets entering subendothelial intima. */
export const LDL_SEEDS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  startX: 330 + hash01(i, 11) * 300,
  startY: 280 + hash01(i, 12) * 86,
  endX: 356 + hash01(i, 13) * 248,
  endY: 368 + hash01(i, 14) * 26,
  r: 4.5 + hash01(i, 15) * 2.6,
  delay: hash01(i, 16) * 0.35,
}));

/** Deterministic dataset for Macrophages rolling & becoming Foam Cells. */
export const MACRO_SEEDS = Array.from({ length: 7 }, (_, i) => ({
  id: i,
  startX: 160 + i * 32 + hash01(i, 21) * 18,
  endX: 396 + i * 28 + hash01(i, 22) * 14,
  endY: 344 + hash01(i, 23) * 32,
  r: 13.5 + hash01(i, 24) * 3.5,
  delay: i * 0.06,
}));

/** Deterministic dataset for Platelets streaming to the rupture fissure. */
export const PLATELET_SEEDS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  startX: 120 + hash01(i, 31) * 240,
  startY: 220 + hash01(i, 32) * 120,
  targetX: RUPTURE_X + (hash01(i, 33) - 0.5) * 66,
  targetYOffset: -4 - hash01(i, 34) * 28,
  r: 6.2 + hash01(i, 35) * 2.8,
  rot: hash01(i, 36) * 360,
  delay: hash01(i, 37) * 0.35,
}));

/** Deterministic trapped RBCs inside the growing occlusive thrombus. */
export const CLOT_RBC_SEEDS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  u: (hash01(i, 41) - 0.5) * 110,
  v: hash01(i, 42), // 0 = base near cap, 1 = top near upper endothelium
  rx: 11 + hash01(i, 43) * 3.5,
  ry: 6.8 + hash01(i, 44) * 2.2,
  rot: (hash01(i, 45) - 0.5) * 140,
}));
