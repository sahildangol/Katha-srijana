import * as THREE from "three";
import { clamp01 } from "../../../reusable/timing";
import { hash01, lerpNum, lubDubPulse } from "../parts/svgUtils";
import { mulberry32Rng, smoothstep01 } from "./math";
import {
  LESION_HALF_ANGLE,
  LESION_HALF_U,
  LESION_U,
  lesionBellU,
  PathologyAmplitudes,
  plaqueHeightAt,
  sampleVesselFrame,
  VESSEL_RADIAL_SEGMENTS,
  VESSEL_RADIUS,
  VESSEL_TUBULAR_SEGMENTS,
  VesselContext,
  VesselFrame,
  wallOrganicRipple,
  wallOutwardRemodel,
} from "./vesselCurve";

/** Build anatomical biconcave disc RBC geometry (Evans & Fung parametric profile). */
export const createRbcGeometry = (): THREE.BufferGeometry => {
  const profileSamples = 32;
  const pts: THREE.Vector2[] = [];
  // Bottom-to-top ordering ensures outward face winding in THREE.LatheGeometry
  for (let i = 0; i <= profileSamples; i++) {
    const phi = Math.PI - (i / profileSamples) * Math.PI;
    const r = i === 0 || i === profileSamples ? 0 : Math.sin(phi);
    const r2 = r * r;
    const y = 0.5 * Math.cos(phi) * (0.207 + 2.003 * r2 - 1.123 * r2 * r2);
    pts.push(new THREE.Vector2(r, y));
  }
  const radialSegments = 36;
  const geom = new THREE.LatheGeometry(pts, radialSegments);
  // Enforce exact vertical normals at bottom & top dimple poles so zero pinch artifact appears
  const norm = geom.attributes.normal as THREE.BufferAttribute;
  const stride = pts.length;
  for (let s = 0; s <= radialSegments; s++) {
    norm.setXYZ(s * stride, 0, -1, 0);
    norm.setXYZ(s * stride + stride - 1, 0, 1, 0);
  }
  norm.needsUpdate = true;
  return geom;
};

/** Build spiky stellate activated platelet geometry with radial pseudopods. */
export const createPlateletGeometry = (): THREE.BufferGeometry => {
  const geom = new THREE.IcosahedronGeometry(1, 3);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  const rng = mulberry32Rng(9021);
  const spikeDirs: THREE.Vector3[] = [];
  const spikeCount = 13;
  for (let i = 0; i < spikeCount; i++) {
    const y = 1 - (i / (spikeCount - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.399963 + (rng() - 0.5) * 0.4;
    spikeDirs.push(new THREE.Vector3(Math.cos(theta) * rad, y * 0.62, Math.sin(theta) * rad).normalize());
  }

  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    let maxSpike = 0;
    for (let s = 0; s < spikeDirs.length; s++) {
      const d = Math.max(0, v.dot(spikeDirs[s]));
      const sp = Math.pow(d, 10);
      if (sp > maxSpike) maxSpike = sp;
    }
    const r = 0.56 + 0.78 * maxSpike + 0.06 * Math.sin(v.x * 6 + v.y * 5);
    pos.setXYZ(i, v.x * r, v.y * r * 0.70, v.z * r);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
};

export type VesselWallMeshData = {
  geometry: THREE.BufferGeometry;
  vertexU: Float32Array;
  baseCenter: Float32Array;
  radialDir: Float32Array;
  organicOffset: Float32Array;
};

/** Build TubeGeometry along the vessel curve with precomputed frame data for live remodeling. */
export const createVesselWallMeshData = (ctx: VesselContext): VesselWallMeshData => {
  const geom = new THREE.TubeGeometry(
    ctx.curve,
    VESSEL_TUBULAR_SEGMENTS,
    VESSEL_RADIUS,
    VESSEL_RADIAL_SEGMENTS,
    false,
  );
  const posAttr = geom.attributes.position as THREE.BufferAttribute;
  const uvAttr = geom.attributes.uv as THREE.BufferAttribute;
  const count = posAttr.count;

  const vertexU = new Float32Array(count);
  const baseCenter = new Float32Array(count * 3);
  const radialDir = new Float32Array(count * 3);
  const organicOffset = new Float32Array(count);

  const frame: VesselFrame = {
    pos: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    binormal: new THREE.Vector3(),
  };
  const v = new THREE.Vector3();
  const d = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const u = uvAttr.getX(i);
    const angle = uvAttr.getY(i) * Math.PI * 2;
    sampleVesselFrame(ctx, u, frame);
    v.fromBufferAttribute(posAttr, i);
    d.subVectors(v, frame.pos).normalize();

    vertexU[i] = u;
    baseCenter[i * 3] = frame.pos.x;
    baseCenter[i * 3 + 1] = frame.pos.y;
    baseCenter[i * 3 + 2] = frame.pos.z;
    radialDir[i * 3] = d.x;
    radialDir[i * 3 + 1] = d.y;
    radialDir[i * 3 + 2] = d.z;
    organicOffset[i] = wallOrganicRipple(u, angle);
  }

  return { geometry: geom, vertexU, baseCenter, radialDir, organicOffset };
};

/** Update vessel wall vertices for cardiac pulse, plaque remodeling, and stent expansion. */
export const updateVesselWallGeometry = (
  data: VesselWallMeshData,
  ctx: VesselContext,
  amp: PathologyAmplitudes,
  t: number,
): void => {
  const posAttr = data.geometry.attributes.position as THREE.BufferAttribute;
  const pulse = lubDubPulse(t).combined * 0.032;
  const dVec = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    const u = data.vertexU[i];
    const i3 = i * 3;
    dVec.set(data.radialDir[i3], data.radialDir[i3 + 1], data.radialDir[i3 + 2]);
    // Smoothly attenuate organic mucosal corrugations inside the lesion zone so plaque & clot seal cleanly without ripple clipping
    const lesionSmooth = lesionBellU(u, LESION_HALF_U * 1.18);
    const r =
      VESSEL_RADIUS +
      data.organicOffset[i] * (1 - lesionSmooth) +
      pulse +
      wallOutwardRemodel(u, dVec, ctx, amp);

    posAttr.setXYZ(
      i,
      data.baseCenter[i3] + dVec.x * r,
      data.baseCenter[i3 + 1] + dVec.y * r,
      data.baseCenter[i3 + 2] + dVec.z * r,
    );
  }
  posAttr.needsUpdate = true;
  data.geometry.computeVertexNormals();

  // Stitch seam normals between j = 0 and j = VESSEL_RADIAL_SEGMENTS per ring
  const normAttr = data.geometry.attributes.normal as THREE.BufferAttribute;
  const stride = VESSEL_RADIAL_SEGMENTS + 1;
  for (let ring = 0; ring <= VESSEL_TUBULAR_SEGMENTS; ring++) {
    const idx0 = ring * stride;
    const idx1 = idx0 + VESSEL_RADIAL_SEGMENTS;
    const nx = normAttr.getX(idx0) + normAttr.getX(idx1);
    const ny = normAttr.getY(idx0) + normAttr.getY(idx1);
    const nz = normAttr.getZ(idx0) + normAttr.getZ(idx1);
    const len = Math.hypot(nx, ny, nz) || 1;
    normAttr.setXYZ(idx0, nx / len, ny / len, nz / len);
    normAttr.setXYZ(idx1, nx / len, ny / len, nz / len);
  }
  normAttr.needsUpdate = true;
};

/** Jagged fissure centerline angular offset along normalized du in [-1, 1]. */
export const ruptureCrackAngleOffset = (duNorm: number): number =>
  0.075 * Math.sin(duNorm * 19.5) + 0.042 * Math.cos(duNorm * 38.0);

export type PlaqueRigData = {
  capLeftGeo: THREE.BufferGeometry;
  capRightGeo: THREE.BufferGeometry;
  lipidCoreGeo: THREE.BufferGeometry;
  leakGeo: THREE.BufferGeometry;
  nu: number;
  naHalf: number;
};

const CAP_NU = 64;
const CAP_NA_HALF = 28;

const createPatchGridGeometry = (nu: number, na: number, withColors: boolean): THREE.BufferGeometry => {
  const geom = new THREE.BufferGeometry();
  const count = (nu + 1) * (na + 1);
  geom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geom.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const uvs = new Float32Array(count * 2);
  for (let iu = 0; iu <= nu; iu++) {
    for (let ia = 0; ia <= na; ia++) {
      const idx = iu * (na + 1) + ia;
      uvs[idx * 2] = iu / nu;
      uvs[idx * 2 + 1] = ia / na;
    }
  }
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  if (withColors) {
    geom.setAttribute("color", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  }
  const indices: number[] = [];
  for (let iu = 0; iu < nu; iu++) {
    for (let ia = 0; ia < na; ia++) {
      const a = iu * (na + 1) + ia;
      const b = (iu + 1) * (na + 1) + ia;
      const c = (iu + 1) * (na + 1) + (ia + 1);
      const d = iu * (na + 1) + (ia + 1);
      indices.push(a, b, d, b, c, d);
    }
  }
  geom.setIndex(indices);
  return geom;
};

/** Create geometries for the split fibrous cap, inner lipid core dome, and leaking core plume. */
export const createPlaqueRigData = (): PlaqueRigData => {
  const capLeftGeo = createPatchGridGeometry(CAP_NU, CAP_NA_HALF, true);
  const capRightGeo = createPatchGridGeometry(CAP_NU, CAP_NA_HALF, true);
  const lipidCoreGeo = createPatchGridGeometry(44, 38, false);

  // Sculptural multi-lobed core leak geometry built from merged perturbed icosahedra
  const leakGeo = new THREE.IcosahedronGeometry(1, 3);
  const lPos = leakGeo.attributes.position as THREE.BufferAttribute;
  const lv = new THREE.Vector3();
  for (let i = 0; i < lPos.count; i++) {
    lv.fromBufferAttribute(lPos, i);
    const lobe = 1 + 0.24 * Math.sin(lv.x * 5 + 1.1) * Math.cos(lv.y * 4 - 0.7) + 0.16 * Math.sin(lv.z * 6);
    lPos.setXYZ(i, lv.x * lobe, lv.y * lobe, lv.z * lobe);
  }
  lPos.needsUpdate = true;
  leakGeo.computeVertexNormals();

  return {
    capLeftGeo,
    capRightGeo,
    lipidCoreGeo,
    leakGeo,
    nu: CAP_NU,
    naHalf: CAP_NA_HALF,
  };
};

const CAP_CENTER_COLOR = new THREE.Color("#ffefc2");
const CAP_THIN_LIPID_GLOW = new THREE.Color("#ffd754");
const CAP_EDGE_RED = new THREE.Color("#781019");
const CAP_TEAR_CRIMSON = new THREE.Color("#5e080c");

/** Update fibrous cap halves (with jagged rupture tear) and inner yellow lipid core dome. */
export const updatePlaqueRig = (
  rig: PlaqueRigData,
  ctx: VesselContext,
  amp: PathologyAmplitudes,
): void => {
  const frame: VesselFrame = {
    pos: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    binormal: new THREE.Vector3(),
  };
  const dCenter = new THREE.Vector3();
  const dSide = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const tmpColor = new THREE.Color();

  const updateHalfCap = (geo: THREE.BufferGeometry, sideSign: -1 | 1): void => {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = geo.attributes.color as THREE.BufferAttribute;

    for (let iu = 0; iu <= rig.nu; iu++) {
      const fu = iu / rig.nu;
      const duNorm = fu * 2 - 1;
      const u = LESION_U + duNorm * LESION_HALF_U;
      sampleVesselFrame(ctx, u, frame);

      dCenter.copy(ctx.lesionDir).addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent)).normalize();
      dSide.crossVectors(frame.tangent, dCenter).normalize();

      const crackCenterA = ruptureCrackAngleOffset(duNorm);
      const crackSpan = smoothstep01(0.32, 0.12, Math.abs(duNorm));
      const crackHalfGap = amp.ruptureEff * 0.23 * crackSpan;

      for (let ia = 0; ia <= rig.naHalf; ia++) {
        const idx = iu * (rig.naHalf + 1) + ia;
        // tEdge = 0 at outer skirt, 1 at center crack edge
        const tEdge = sideSign < 0 ? ia / rig.naHalf : 1 - ia / rig.naHalf;
        const outerA = sideSign * LESION_HALF_ANGLE;
        const innerA = crackCenterA + sideSign * crackHalfGap;
        const a = lerpNum(outerA, innerA, tEdge);

        dir.copy(dCenter).multiplyScalar(Math.cos(a)).addScaledVector(dSide, Math.sin(a)).normalize();

        const hPlaque = plaqueHeightAt(u, dir, ctx, amp.plaqueEff);
        const domeMix = clamp01(hPlaque / Math.max(0.01, VESSEL_RADIUS * 1.15));
        // Tuck outer skirt cleanly behind the smooth vessel wall so zero seam appears
        const skirtSink = (1 - smoothstep01(0.0, 0.24, domeMix)) * 0.24;
        const rWall = VESSEL_RADIUS + wallOutwardRemodel(u, dir, ctx, amp) + skirtSink;

        // Torn fibrous cap curls slightly upward right along the crack margin
        const flapCurl = crackSpan * amp.ruptureEff * Math.pow(tEdge, 5) * 0.11;
        const rSurface = rWall - hPlaque - flapCurl;

        pos.setXYZ(idx, frame.pos.x + dir.x * rSurface, frame.pos.y + dir.y * rSurface, frame.pos.z + dir.z * rSurface);

        // Keep entire lower skirt identical to arterial wall crimson so transition is 100% seamless
        const skirtFade = smoothstep01(0.16, 0.46, domeMix);
        tmpColor.copy(CAP_EDGE_RED).lerp(CAP_CENTER_COLOR, skirtFade);
        // Thin-cap translucency hints at golden lipid pool near apex (gated by skirtFade!)
        tmpColor.lerp(CAP_THIN_LIPID_GLOW, skirtFade * Math.pow(domeMix, 1.15) * 0.62);
        // Ruptured margin hemorrhage
        const tearBand = crackSpan * amp.ruptureEff * Math.pow(tEdge, 6);
        tmpColor.lerp(CAP_TEAR_CRIMSON, tearBand * 0.85);
        col.setXYZ(idx, tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    geo.computeVertexNormals();
  };

  updateHalfCap(rig.capLeftGeo, -1);
  updateHalfCap(rig.capRightGeo, 1);

  // Inner atheromatous lipid core dome
  const coreNu = 44;
  const coreNa = 38;
  const corePos = rig.lipidCoreGeo.attributes.position as THREE.BufferAttribute;
  for (let iu = 0; iu <= coreNu; iu++) {
    const duNorm = (iu / coreNu) * 2 - 1;
    const u = LESION_U + duNorm * LESION_HALF_U * 0.88;
    sampleVesselFrame(ctx, u, frame);
    dCenter.copy(ctx.lesionDir).addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent)).normalize();
    dSide.crossVectors(frame.tangent, dCenter).normalize();

    const crackA = ruptureCrackAngleOffset(duNorm);
    const crackWindow = smoothstep01(0.50, 0.16, Math.abs(duNorm));

    for (let ia = 0; ia <= coreNa; ia++) {
      const idx = iu * (coreNa + 1) + ia;
      const a = lerpNum(-LESION_HALF_ANGLE * 0.85, LESION_HALF_ANGLE * 0.85, ia / coreNa);
      dir.copy(dCenter).multiplyScalar(Math.cos(a)).addScaledVector(dSide, Math.sin(a)).normalize();

      const hPlaque = plaqueHeightAt(u, dir, ctx, amp.plaqueEff);
      const domeMix = clamp01(hPlaque / Math.max(0.01, VESSEL_RADIUS * 1.15));
      const skirtSink = (1 - smoothstep01(0.0, 0.22, domeMix)) * 0.26;
      const rWall = VESSEL_RADIUS + wallOutwardRemodel(u, dir, ctx, amp) + skirtSink;
      const lobules = 0.06 * Math.sin(duNorm * 14 + a * 6) * Math.cos(a * 9 - duNorm * 9) * smoothstep01(0.15, 0.45, domeMix);
      const distCrack = Math.abs(a - crackA);
      const coreSwell = amp.ruptureEff * crackWindow * Math.exp(-Math.pow(distCrack / 0.16, 2)) * 0.28;

      const rSurface = rWall - hPlaque * 0.88 - coreSwell + lobules * amp.plaqueEff;
      corePos.setXYZ(idx, frame.pos.x + dir.x * rSurface, frame.pos.y + dir.y * rSurface, frame.pos.z + dir.z * rSurface);
    }
  }
  corePos.needsUpdate = true;
  rig.lipidCoreGeo.computeVertexNormals();
};

export type ThrombusLobeSpec = {
  center: THREE.Vector3;
  radius: number;
  delay: number;
};

export type ThrombusAndFibrinData = {
  thrombusGeo: THREE.BufferGeometry;
  thrombusLobes: ThrombusLobeSpec[];
  lobeVertCount: number;
  lobeBaseDirs: Float32Array;
  fibrinGeo: THREE.BufferGeometry;
  fibrinOrigPos: Float32Array;
  fibrinStrandSeed: Float32Array;
};

/** Create clustered multi-lobe thrombus + merged 3D cream fibrin mesh strands. */
export const createThrombusAndFibrinData = (ctx: VesselContext): ThrombusAndFibrinData => {
  const lobeTemplate = new THREE.SphereGeometry(1, 20, 14);
  const ltPos = lobeTemplate.attributes.position as THREE.BufferAttribute;
  const ltNorm = lobeTemplate.attributes.normal as THREE.BufferAttribute;
  const ltIndex = lobeTemplate.index;
  const lobeVertCount = ltPos.count;

  const lobeBaseDirs = new Float32Array(lobeVertCount * 3);
  const lv = new THREE.Vector3();
  for (let i = 0; i < lobeVertCount; i++) {
    lv.fromBufferAttribute(ltPos, i).normalize();
    const bump =
      1 +
      0.11 * Math.sin(lv.x * 4.5 + lv.y * 3.2) +
      0.08 * Math.cos(lv.y * 5.7 - lv.z * 4.9);
    lobeBaseDirs[i * 3] = lv.x * bump;
    lobeBaseDirs[i * 3 + 1] = lv.y * bump;
    lobeBaseDirs[i * 3 + 2] = lv.z * bump;
  }

  // 22 overlapping clot lobes filling from the ruptured crack all the way across the lumen wall-to-wall
  const lobeSpecsRaw: Array<{ du: number; rFrac: number; sFrac: number; rad: number; delay: number }> = [
    // Base anchor lobes right over the ruptured plaque crest
    { du: -0.015, rFrac: 0.12, sFrac: 0.0, rad: 0.96, delay: 0.0 },
    { du: 0.015, rFrac: 0.08, sFrac: 0.24, rad: 0.88, delay: 0.04 },
    { du: -0.028, rFrac: 0.05, sFrac: -0.24, rad: 0.86, delay: 0.06 },
    { du: 0.0, rFrac: -0.18, sFrac: 0.02, rad: 1.08, delay: 0.10 },
    // Mid-lumen core bridge lobes
    { du: -0.022, rFrac: -0.34, sFrac: -0.30, rad: 0.98, delay: 0.15 },
    { du: -0.018, rFrac: -0.32, sFrac: 0.32, rad: 0.96, delay: 0.17 },
    { du: 0.022, rFrac: -0.36, sFrac: -0.06, rad: 0.98, delay: 0.20 },
    { du: -0.036, rFrac: -0.22, sFrac: -0.02, rad: 0.92, delay: 0.22 },
    { du: 0.026, rFrac: -0.20, sFrac: 0.34, rad: 0.85, delay: 0.24 },
    { du: -0.008, rFrac: -0.45, sFrac: 0.04, rad: 1.05, delay: 0.26 },
    // Upper & lateral seal lobes hugging opposite wall
    { du: -0.020, rFrac: -0.64, sFrac: -0.22, rad: 0.92, delay: 0.30 },
    { du: -0.015, rFrac: -0.66, sFrac: 0.24, rad: 0.90, delay: 0.32 },
    { du: 0.018, rFrac: -0.62, sFrac: 0.0, rad: 0.94, delay: 0.34 },
    { du: -0.032, rFrac: -0.52, sFrac: -0.44, rad: 0.82, delay: 0.36 },
    { du: -0.025, rFrac: -0.50, sFrac: 0.46, rad: 0.82, delay: 0.38 },
    { du: 0.005, rFrac: -0.26, sFrac: -0.56, rad: 0.86, delay: 0.40 },
    { du: 0.008, rFrac: -0.24, sFrac: 0.56, rad: 0.86, delay: 0.42 },
    // Uppermost dome sealers + front tactile bulges covering the crack mouth
    { du: -0.010, rFrac: -0.78, sFrac: -0.04, rad: 0.78, delay: 0.44 },
    { du: 0.015, rFrac: -0.76, sFrac: 0.14, rad: 0.72, delay: 0.46 },
    { du: -0.045, rFrac: -0.36, sFrac: 0.16, rad: 0.78, delay: 0.48 },
    { du: -0.042, rFrac: -0.40, sFrac: -0.18, rad: 0.78, delay: 0.50 },
    { du: 0.036, rFrac: -0.42, sFrac: 0.02, rad: 0.78, delay: 0.52 },
    { du: -0.044, rFrac: -0.04, sFrac: 0.04, rad: 0.76, delay: 0.08 },
    { du: -0.040, rFrac: 0.16, sFrac: 0.12, rad: 0.68, delay: 0.12 },
    { du: -0.038, rFrac: -0.14, sFrac: -0.22, rad: 0.72, delay: 0.16 },
  ];

  const thrombusLobes: ThrombusLobeSpec[] = [];
  const totalThrombusVerts = lobeSpecsRaw.length * lobeVertCount;
  const tPosArr = new Float32Array(totalThrombusVerts * 3);
  const tNormArr = new Float32Array(totalThrombusVerts * 3);
  const tUvArr = new Float32Array(totalThrombusVerts * 2);
  const tIndices: number[] = [];
  const ltUv = lobeTemplate.attributes.uv as THREE.BufferAttribute;

  for (let lIdx = 0; lIdx < lobeSpecsRaw.length; lIdx++) {
    const sp = lobeSpecsRaw[lIdx];
    const lf = sampleVesselFrame(ctx, LESION_U + sp.du);
    const lD = ctx.lesionDir.clone().addScaledVector(lf.tangent, -ctx.lesionDir.dot(lf.tangent)).normalize();
    const lS = new THREE.Vector3().crossVectors(lf.tangent, lD).normalize();

    // Clamp center + radius cleanly within smooth wall so zero triangle crosses outside
    let rOff = sp.rFrac * VESSEL_RADIUS;
    let sOff = sp.sFrac * VESSEL_RADIUS;
    const distCross = Math.hypot(rOff, sOff);
    const maxCenterR = Math.max(0.2, VESSEL_RADIUS - sp.rad - 0.03);
    if (distCross > maxCenterR && distCross > 1e-5) {
      const k = maxCenterR / distCross;
      rOff *= k;
      sOff *= k;
    }

    const center = lf.pos.clone().addScaledVector(lD, rOff).addScaledVector(lS, sOff);
    thrombusLobes.push({ center, radius: sp.rad, delay: sp.delay });

    const baseV = lIdx * lobeVertCount;
    for (let i = 0; i < lobeVertCount; i++) {
      tNormArr[(baseV + i) * 3] = ltNorm.getX(i);
      tNormArr[(baseV + i) * 3 + 1] = ltNorm.getY(i);
      tNormArr[(baseV + i) * 3 + 2] = ltNorm.getZ(i);
      tUvArr[(baseV + i) * 2] = ltUv.getX(i);
      tUvArr[(baseV + i) * 2 + 1] = ltUv.getY(i);
    }
    if (ltIndex) {
      for (let k = 0; k < ltIndex.count; k++) {
        tIndices.push(baseV + ltIndex.getX(k));
      }
    }
  }
  lobeTemplate.dispose();

  const thrombusGeo = new THREE.BufferGeometry();
  thrombusGeo.setAttribute("position", new THREE.BufferAttribute(tPosArr, 3));
  thrombusGeo.setAttribute("normal", new THREE.BufferAttribute(tNormArr, 3));
  thrombusGeo.setAttribute("uv", new THREE.BufferAttribute(tUvArr, 2));
  thrombusGeo.setIndex(tIndices);

  // Build 42 organic 3D cream fibrin strands crisscrossing the thrombus face & lumen
  const strandCount = 42;
  const radialSegs = 6;
  const tubSegs = 16;
  const vertsPerStrand = (tubSegs + 1) * (radialSegs + 1);
  const trisPerStrand = tubSegs * radialSegs * 2;

  const totalVerts = strandCount * vertsPerStrand;
  const posArr = new Float32Array(totalVerts * 3);
  const origArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const uvArr = new Float32Array(totalVerts * 2);
  const strandSeedArr = new Float32Array(totalVerts);
  const indexArr: number[] = [];

  const frame = sampleVesselFrame(ctx, LESION_U);
  const dCenter = ctx.lesionDir.clone().addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent)).normalize();
  const dSide = new THREE.Vector3().crossVectors(frame.tangent, dCenter).normalize();

  for (let s = 0; s < strandCount; s++) {
    // Half the strands weave across the central front dome of the thrombus lobes; half anchor around the perimeter
    const isCenterWeb = s % 2 === 0;
    const frontBias = s < 32 ? -0.046 : -0.012;
    const u0 = LESION_U + frontBias + (hash01(s, 101) - 0.5) * 0.045;
    const u3 = LESION_U + frontBias + (hash01(s, 102) - 0.5) * 0.045;

    const rStart0 = isCenterWeb ? (hash01(s, 104) - 0.3) * VESSEL_RADIUS * 0.7 : Math.cos((hash01(s, 104) - 0.5) * Math.PI) * VESSEL_RADIUS * 0.75;
    const sStart0 = (hash01(s, 105) - 0.5) * VESSEL_RADIUS * 1.4;
    const rEnd0 = isCenterWeb ? (-0.8 + hash01(s, 106) * 0.9) * VESSEL_RADIUS : -VESSEL_RADIUS * (0.55 + 0.35 * hash01(s, 106));
    const sEnd0 = (hash01(s, 107) - 0.5) * VESSEL_RADIUS * 1.4;

    const pts: THREE.Vector3[] = [];
    for (let k = 0; k < 5; k++) {
      const fk = k / 4;
      const uk = lerpNum(u0, u3, fk) + Math.sin(fk * Math.PI) * (-0.018 + (hash01(s, 112 + k) - 0.5) * 0.016);
      const fkFrame = sampleVesselFrame(ctx, uk);
      const rk = lerpNum(rStart0, rEnd0, fk) + Math.sin(fk * Math.PI * 2 + s) * 0.32;
      const sk = lerpNum(sStart0, sEnd0, fk) + Math.cos(fk * Math.PI * 2 + s) * 0.34;
      pts.push(
        fkFrame.pos
          .clone()
          .addScaledVector(dCenter, rk)
          .addScaledVector(dSide, sk),
      );
    }

    const curve = new THREE.CatmullRomCurve3(pts);
    const thickness = 0.020 + hash01(s, 110) * 0.018;
    const tube = new THREE.TubeGeometry(curve, tubSegs, thickness, radialSegs, false);

    const tPosAttr = tube.attributes.position as THREE.BufferAttribute;
    const tNormAttr = tube.attributes.normal as THREE.BufferAttribute;
    const tUvAttr = tube.attributes.uv as THREE.BufferAttribute;
    const tIndex = tube.index;

    const vOffset = s * vertsPerStrand;
    const seedVal = hash01(s, 111);
    for (let i = 0; i < vertsPerStrand; i++) {
      const dst3 = (vOffset + i) * 3;
      const dst2 = (vOffset + i) * 2;
      posArr[dst3] = origArr[dst3] = tPosAttr.getX(i);
      posArr[dst3 + 1] = origArr[dst3 + 1] = tPosAttr.getY(i);
      posArr[dst3 + 2] = origArr[dst3 + 2] = tPosAttr.getZ(i);
      normArr[dst3] = tNormAttr.getX(i);
      normArr[dst3 + 1] = tNormAttr.getY(i);
      normArr[dst3 + 2] = tNormAttr.getZ(i);
      uvArr[dst2] = tUvAttr.getX(i);
      uvArr[dst2 + 1] = tUvAttr.getY(i);
      strandSeedArr[vOffset + i] = seedVal;
    }
    if (tIndex) {
      for (let k = 0; k < trisPerStrand * 3; k++) {
        indexArr.push(tIndex.getX(k) + vOffset);
      }
    }
    tube.dispose();
  }

  const fibrinGeo = new THREE.BufferGeometry();
  fibrinGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  fibrinGeo.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
  fibrinGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
  fibrinGeo.setIndex(indexArr);

  return {
    thrombusGeo,
    thrombusLobes,
    lobeVertCount,
    lobeBaseDirs,
    fibrinGeo,
    fibrinOrigPos: origArr,
    fibrinStrandSeed: strandSeedArr,
  };
};

/** Update thrombus mass growth from rupture crack until wall-to-wall seal (and compression under stent). */
export const updateThrombusAndFibrin = (
  data: ThrombusAndFibrinData,
  ctx: VesselContext,
  amp: PathologyAmplitudes,
): void => {
  const clot = amp.clotEff;
  const frame = sampleVesselFrame(ctx, LESION_U);
  const dCenter = ctx.lesionDir.clone().addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent)).normalize();

  const plaqueBaseOffset = VESSEL_RADIUS - plaqueHeightAt(LESION_U, dCenter, ctx, amp.plaqueEff) + 0.12;
  const crackOrigin = frame.pos.clone().addScaledVector(dCenter, plaqueBaseOffset - 0.14);

  const tPos = data.thrombusGeo.attributes.position as THREE.BufferAttribute;
  const lobeOriginShift = new THREE.Vector3();

  for (let lIdx = 0; lIdx < data.thrombusLobes.length; lIdx++) {
    const lobe = data.thrombusLobes[lIdx];
    const p = smoothstep01(lobe.delay, Math.min(1, lobe.delay + 0.45), clot);
    const rad = lobe.radius * p * (1 - 0.55 * amp.stentExpand);

    lobeOriginShift.lerpVectors(crackOrigin, lobe.center, Math.max(0.25, p));
    if (amp.stentExpand > 0.01) {
      lobeOriginShift.addScaledVector(dCenter, amp.stentExpand * 0.95);
    }

    const baseV = lIdx * data.lobeVertCount;
    for (let i = 0; i < data.lobeVertCount; i++) {
      const dx = data.lobeBaseDirs[i * 3];
      const dy = data.lobeBaseDirs[i * 3 + 1];
      const dz = data.lobeBaseDirs[i * 3 + 2];
      tPos.setXYZ(
        baseV + i,
        lobeOriginShift.x + dx * rad,
        lobeOriginShift.y + dy * rad,
        lobeOriginShift.z + dz * rad,
      );
    }
  }
  tPos.needsUpdate = true;
  data.thrombusGeo.computeVertexNormals();

  // Fibrin strands scale outward from the rupture crest as clot develops and compress toward wall under stent
  const fPos = data.fibrinGeo.attributes.position as THREE.BufferAttribute;
  const relPos = new THREE.Vector3();
  for (let i = 0; i < fPos.count; i++) {
    const i3 = i * 3;
    const seed = data.fibrinStrandSeed[i];
    const strandP = smoothstep01(seed * 0.35, seed * 0.35 + 0.55, clot);
    const ox = data.fibrinOrigPos[i3];
    const oy = data.fibrinOrigPos[i3 + 1];
    const oz = data.fibrinOrigPos[i3 + 2];

    relPos.set(ox - crackOrigin.x, oy - crackOrigin.y, oz - crackOrigin.z);
    // Compress radially toward lesion wall when stent expands
    const pushTowardWall = amp.stentExpand * 0.72;
    const rDot = relPos.dot(dCenter);
    relPos.addScaledVector(dCenter, pushTowardWall * (1.2 - rDot * 0.35));

    fPos.setXYZ(
      i,
      crackOrigin.x + relPos.x * strandP,
      crackOrigin.y + relPos.y * strandP,
      crackOrigin.z + relPos.z * strandP,
    );
  }
  fPos.needsUpdate = true;
};

export type StentStrutSegment = {
  u0: number;
  a0: number;
  u1: number;
  a1: number;
};

export type StentNodeCoord = {
  u: number;
  a: number;
};

export type StentRigData = {
  geometry: THREE.BufferGeometry;
  segments: StentStrutSegment[];
  nodes: StentNodeCoord[];
  radialSides: number;
  nodeVerts: number;
  nodeBaseDirs: Float32Array;
};

/** Create merged 3D tubular diamond-lattice coronary stent geometry with smooth welded vertex nodes. */
export const createStentRigData = (): StentRigData => {
  const rings = 8;
  const sectors = 10;
  const uStart = LESION_U - 0.125;
  const uEnd = LESION_U + 0.125;
  const du = (uEnd - uStart) / rings;
  const da = (Math.PI * 2) / sectors;

  const segments: StentStrutSegment[] = [];
  const nodeSet = new Map<string, StentNodeCoord>();
  const addNode = (u: number, a: number): void => {
    const aNorm = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const key = `${Math.round(u * 10000)}_${Math.round(aNorm * 10000)}`;
    if (!nodeSet.has(key)) nodeSet.set(key, { u, a: aNorm });
  };

  for (let r = 0; r < rings; r++) {
    const u0 = uStart + r * du;
    const uMid = u0 + du * 0.5;
    const u1 = u0 + du;
    for (let s = 0; s < sectors; s++) {
      const a0 = s * da;
      const aMid = a0 + da * 0.5;
      const a1 = a0 + da;
      segments.push({ u0, a0: aMid, u1: uMid, a1: a0 });
      segments.push({ u0: uMid, a0, u1, a1: aMid });
      segments.push({ u0, a0: aMid, u1: uMid, a1 });
      segments.push({ u0: uMid, a0: a1, u1, a1: aMid });
      addNode(u0, aMid);
      addNode(uMid, a0);
      addNode(u1, aMid);
      if (r < rings - 1 && (r + s) % 2 === 0) {
        segments.push({ u0: u1 - du * 0.08, a0: aMid, u1: u1 + du * 0.08, a1: aMid });
      }
    }
  }

  const nodes = Array.from(nodeSet.values());
  const sphereTemplate = new THREE.SphereGeometry(1, 8, 6);
  const spPos = sphereTemplate.attributes.position as THREE.BufferAttribute;
  const spIdx = sphereTemplate.index;
  const nodeVerts = spPos.count;
  const nodeBaseDirs = new Float32Array(nodeVerts * 3);
  for (let i = 0; i < nodeVerts; i++) {
    nodeBaseDirs[i * 3] = spPos.getX(i);
    nodeBaseDirs[i * 3 + 1] = spPos.getY(i);
    nodeBaseDirs[i * 3 + 2] = spPos.getZ(i);
  }

  const radialSides = 8;
  const vertsPerSeg = (radialSides + 1) * 2;
  const segVertTotal = segments.length * vertsPerSeg;
  const totalVerts = segVertTotal + nodes.length * nodeVerts;
  const posArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const indices: number[] = [];

  for (let segIdx = 0; segIdx < segments.length; segIdx++) {
    const base = segIdx * vertsPerSeg;
    for (let k = 0; k < radialSides; k++) {
      const a = base + k;
      const b = base + k + 1;
      const c = base + (radialSides + 1) + k;
      const d = base + (radialSides + 1) + k + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  if (spIdx) {
    for (let nIdx = 0; nIdx < nodes.length; nIdx++) {
      const base = segVertTotal + nIdx * nodeVerts;
      for (let k = 0; k < spIdx.count; k++) {
        indices.push(base + spIdx.getX(k));
      }
    }
  }
  sphereTemplate.dispose();

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
  geometry.setIndex(indices);

  return { geometry, segments, nodes, radialSides, nodeVerts, nodeBaseDirs };
};

/** Update 3D diamond-lattice stent strut positions as stent expands against the curved arterial wall. */
export const updateStentRig = (
  rig: StentRigData,
  ctx: VesselContext,
  amp: PathologyAmplitudes,
): void => {
  const posAttr = rig.geometry.attributes.position as THREE.BufferAttribute;
  const normAttr = rig.geometry.attributes.normal as THREE.BufferAttribute;

  const frame0: VesselFrame = {
    pos: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    binormal: new THREE.Vector3(),
  };
  const frame1: VesselFrame = {
    pos: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    binormal: new THREE.Vector3(),
  };

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const dir0 = new THREE.Vector3();
  const dir1 = new THREE.Vector3();
  const axis = new THREE.Vector3();
  const perpA = new THREE.Vector3();
  const perpB = new THREE.Vector3();
  const nVec = new THREE.Vector3();
  const upRef = new THREE.Vector3();

  const strutRadius = lerpNum(0.020, 0.034, amp.stentExpand);
  const nodeRadius = strutRadius * 1.06;
  const vertsPerRing = rig.radialSides + 1;

  const pointOnStent = (u: number, angle: number, fr: VesselFrame, dirOut: THREE.Vector3, ptOut: THREE.Vector3): void => {
    sampleVesselFrame(ctx, u, fr);
    dirOut
      .copy(fr.normal)
      .multiplyScalar(Math.cos(angle))
      .addScaledVector(fr.binormal, Math.sin(angle))
      .normalize();
    const rTarget =
      VESSEL_RADIUS +
      wallOutwardRemodel(u, dirOut, ctx, amp) -
      plaqueHeightAt(u, dirOut, ctx, amp.plaqueEff) -
      0.13;
    const r = lerpNum(0.36, rTarget, amp.stentExpand);
    ptOut.copy(fr.pos).addScaledVector(dirOut, r);
  };

  for (let i = 0; i < rig.segments.length; i++) {
    const seg = rig.segments[i];
    pointOnStent(seg.u0, seg.a0, frame0, dir0, p0);
    pointOnStent(seg.u1, seg.a1, frame1, dir1, p1);

    axis.subVectors(p1, p0);
    const segLen = axis.length();
    if (segLen < 1e-5) continue;
    axis.divideScalar(segLen);

    upRef.copy(dir0).add(dir1).normalize();
    if (Math.abs(upRef.dot(axis)) > 0.94) {
      upRef.set(0, 1, 0);
    }
    perpA.crossVectors(axis, upRef).normalize();
    perpB.crossVectors(axis, perpA).normalize();

    const baseV = i * vertsPerRing * 2;
    for (let k = 0; k <= rig.radialSides; k++) {
      const th = (k / rig.radialSides) * Math.PI * 2;
      const c = Math.cos(th);
      const s = Math.sin(th);
      nVec.copy(perpA).multiplyScalar(c).addScaledVector(perpB, s).normalize();

      const idx0 = baseV + k;
      const idx1 = baseV + vertsPerRing + k;

      posAttr.setXYZ(
        idx0,
        p0.x + nVec.x * strutRadius,
        p0.y + nVec.y * strutRadius,
        p0.z + nVec.z * strutRadius,
      );
      posAttr.setXYZ(
        idx1,
        p1.x + nVec.x * strutRadius,
        p1.y + nVec.y * strutRadius,
        p1.z + nVec.z * strutRadius,
      );
      normAttr.setXYZ(idx0, nVec.x, nVec.y, nVec.z);
      normAttr.setXYZ(idx1, nVec.x, nVec.y, nVec.z);
    }
  }

  // Update rounded joint spheres at every diamond apex
  const segVertTotal = rig.segments.length * vertsPerRing * 2;
  for (let nIdx = 0; nIdx < rig.nodes.length; nIdx++) {
    const node = rig.nodes[nIdx];
    pointOnStent(node.u, node.a, frame0, dir0, p0);
    const base = segVertTotal + nIdx * rig.nodeVerts;
    for (let k = 0; k < rig.nodeVerts; k++) {
      const nx = rig.nodeBaseDirs[k * 3];
      const ny = rig.nodeBaseDirs[k * 3 + 1];
      const nz = rig.nodeBaseDirs[k * 3 + 2];
      posAttr.setXYZ(base + k, p0.x + nx * nodeRadius, p0.y + ny * nodeRadius, p0.z + nz * nodeRadius);
      normAttr.setXYZ(base + k, nx, ny, nz);
    }
  }

  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
};
