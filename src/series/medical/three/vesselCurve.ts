import * as THREE from "three";
import { clamp01 } from "../../../reusable/timing";
import { lerpNum } from "../parts/svgUtils";
import { smoothstep01 } from "./math";

export const VESSEL_RADIUS = 2.6;
export const VESSEL_TUBULAR_SEGMENTS = 240;
export const VESSEL_RADIAL_SEGMENTS = 64;
export const LESION_U = 0.58;
export const LESION_HALF_U = 0.105;
export const LESION_HALF_ANGLE = Math.PI * 0.42;

export type VesselFrame = {
  pos: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
  binormal: THREE.Vector3;
};

export type VesselContext = {
  curve: THREE.CatmullRomCurve3;
  length: number;
  frames: VesselFrame[];
  lesionDir: THREE.Vector3;
  lesionUp: THREE.Vector3;
  lesionRight: THREE.Vector3;
};

const CONTROL_POINTS = [
  new THREE.Vector3(0.0, 0.0, 5.0),
  new THREE.Vector3(1.15, 0.48, -5.0),
  new THREE.Vector3(2.65, 1.05, -15.5),
  new THREE.Vector3(1.35, -0.35, -26.0),
  new THREE.Vector3(-1.35, -1.15, -36.5),
  new THREE.Vector3(-2.55, -0.25, -46.5),
  new THREE.Vector3(-1.35, 0.78, -55.0),
];

/** Build the canonical curved coronary vessel path and smooth parallel-transport frames. */
export const createVesselContext = (): VesselContext => {
  const curve = new THREE.CatmullRomCurve3(CONTROL_POINTS, false, "centripetal", 0.5);
  const length = curve.getLength();
  const sampleCount = 240;

  const frames: VesselFrame[] = [];
  const worldUp = new THREE.Vector3(0, 1, 0);
  const prevTangent = curve.getTangentAt(0).normalize();
  const initNormal = new THREE.Vector3().crossVectors(worldUp, prevTangent).normalize();
  const initBinormal = new THREE.Vector3().crossVectors(prevTangent, initNormal).normalize();

  frames.push({
    pos: curve.getPointAt(0),
    tangent: prevTangent.clone(),
    normal: initNormal.clone(),
    binormal: initBinormal.clone(),
  });

  const qRot = new THREE.Quaternion();
  const currN = initNormal.clone();
  let lastT = prevTangent.clone();

  for (let i = 1; i <= sampleCount; i++) {
    const u = i / sampleCount;
    const pos = curve.getPointAt(u);
    const tangent = curve.getTangentAt(u).normalize();
    qRot.setFromUnitVectors(lastT, tangent);
    currN.applyQuaternion(qRot).normalize();
    // Re-orthogonalize against tangent to prevent numerical drift
    currN.addScaledVector(tangent, -currN.dot(tangent)).normalize();
    const currB = new THREE.Vector3().crossVectors(tangent, currN).normalize();
    frames.push({
      pos,
      tangent: tangent.clone(),
      normal: currN.clone(),
      binormal: currB,
    });
    lastT = tangent;
  }

  // Screen-aligned lesion orientation at LESION_U: lower-right (~5 o'clock) so it sits heroically in 9:16 portrait.
  const tLesion = curve.getTangentAt(LESION_U).normalize();
  const lesionUp = worldUp.clone().addScaledVector(tLesion, -worldUp.dot(tLesion)).normalize();
  const lesionRight = new THREE.Vector3().crossVectors(tLesion, lesionUp).normalize();
  const lesionDir = new THREE.Vector3()
    .addScaledVector(lesionRight, 0.28)
    .addScaledVector(lesionUp, -0.96)
    .normalize();

  return {
    curve,
    length,
    frames,
    lesionDir,
    lesionUp,
    lesionRight,
  };
};

/** Interpolate a smooth VesselFrame at curve parameter u in [0, 1]. */
export const sampleVesselFrame = (ctx: VesselContext, u: number, out?: VesselFrame): VesselFrame => {
  const uc = clamp01(u);
  const maxIdx = ctx.frames.length - 1;
  const fIdx = uc * maxIdx;
  const i0 = Math.floor(fIdx);
  const i1 = Math.min(maxIdx, i0 + 1);
  const alpha = fIdx - i0;

  const f0 = ctx.frames[i0];
  const f1 = ctx.frames[i1];

  const target: VesselFrame = out ?? {
    pos: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    binormal: new THREE.Vector3(),
  };

  target.pos.lerpVectors(f0.pos, f1.pos, alpha);
  target.tangent.lerpVectors(f0.tangent, f1.tangent, alpha).normalize();
  target.normal.lerpVectors(f0.normal, f1.normal, alpha);
  target.normal.addScaledVector(target.tangent, -target.normal.dot(target.tangent)).normalize();
  target.binormal.crossVectors(target.tangent, target.normal).normalize();

  return target;
};

/** Compute effective pathology amplitudes (plaque & clot compression under stent expansion). */
export type PathologyAmplitudes = {
  plaqueRaw: number;
  plaqueEff: number;
  ruptureEff: number;
  plateletsEff: number;
  clotEff: number;
  stentExpand: number;
  stentOpacity: number;
  ldlEff: number;
};

export const computePathologyAmplitudes = (params: {
  plaque: number;
  rupture: number;
  platelets: number;
  clot: number;
  stent: number;
  ldl: number;
}): PathologyAmplitudes => {
  const plaqueRaw = clamp01(params.plaque);
  const rupture = clamp01(params.rupture);
  const platelets = clamp01(params.platelets);
  const clot = clamp01(params.clot);
  const stent = clamp01(params.stent);
  const ldl = clamp01(params.ldl);

  const stentOpacity = clamp01(stent / 0.10);
  const stentExpand = smoothstep01(0.06, 0.78, stent);
  const compress = stentExpand;

  const plaquePresent = Math.max(plaqueRaw, rupture * 0.96, clot * 0.96);
  const plaqueEff = plaquePresent * (1 - 0.78 * compress);
  const ruptureEff = rupture * (1 - 0.85 * compress);
  const plateletsEff = platelets * (1 - 0.82 * compress);
  const clotEff = clot * (1 - 0.94 * compress);
  const ldlEff = ldl * (1 - 0.82 * compress);

  return {
    plaqueRaw,
    plaqueEff,
    ruptureEff,
    plateletsEff,
    clotEff,
    stentExpand,
    stentOpacity,
    ldlEff,
  };
};

/** Smooth bell profile along vessel parameter u centered at LESION_U. */
export const lesionBellU = (u: number, halfSpan = LESION_HALF_U): number => {
  const d = Math.abs(u - LESION_U) / halfSpan;
  if (d >= 1) return 0;
  const w = 0.5 * (1 + Math.cos(Math.PI * d));
  return Math.pow(w, 1.35);
};

/** Plaque inward radial encroachment (in world units) at (u, radialDir). */
export const plaqueHeightAt = (u: number, radialDir: THREE.Vector3, ctx: VesselContext, plaqueEff: number): number => {
  if (plaqueEff <= 0.001) return 0;
  const bu = lesionBellU(u, LESION_HALF_U * 0.92);
  if (bu <= 0) return 0;
  const dotD = radialDir.dot(ctx.lesionDir);
  const cosLimit = Math.cos(LESION_HALF_ANGLE * 0.88);
  const angularFrac = clamp01((dotD - cosLimit) / (1 - cosLimit));
  const ba = Math.pow(Math.sin(angularFrac * Math.PI * 0.5), 1.65);
  // Up to ~60% of vessel diameter (3.12 units out of 5.20)
  return bu * ba * plaqueEff * (VESSEL_RADIUS * 1.20);
};

/** Subtle physiological endothelial corrugation radius offset at (u, angleAround). */
export const wallOrganicRipple = (u: number, angle: number): number =>
  0.055 * Math.sin(angle * 7 + u * 28) +
  0.032 * Math.cos(angle * 13 - u * 52) +
  0.025 * Math.sin(u * 85 + Math.cos(angle * 4));

/** Outward vessel wall remodeling offset under plaque and radial stent expansion. */
export const wallOutwardRemodel = (
  u: number,
  radialDir: THREE.Vector3,
  ctx: VesselContext,
  amp: PathologyAmplitudes,
): number => {
  const bu = lesionBellU(u, LESION_HALF_U * 1.15);
  const lesionSide = clamp01((radialDir.dot(ctx.lesionDir) + 0.45) / 1.45);
  const plaqueRemodel = bu * lesionSide * amp.plaqueEff * 0.22;
  const stentScaffold = lesionBellU(u, LESION_HALF_U * 1.48) * amp.stentExpand * 0.38;
  return plaqueRemodel + stentScaffold;
};

/** Camera curve parameter u from normalized camZ in [0, 1]. */
export const cameraUFromZ = (camZ: number): number => lerpNum(0.10, 0.37, clamp01(camZ));
