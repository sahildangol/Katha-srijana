import * as THREE from "three";
import { clamp01 } from "../../../reusable/timing";
import { hash01, lerpNum, lubDubPulse } from "../parts/svgUtils";
import { ruptureCrackAngleOffset } from "./geometries";
import { mulberry32Rng, smoothstep01, wrapPositive } from "./math";
import {
  LESION_HALF_U,
  LESION_U,
  PathologyAmplitudes,
  plaqueHeightAt,
  sampleVesselFrame,
  VESSEL_RADIUS,
  VesselContext,
  VesselFrame,
  wallOutwardRemodel,
} from "./vesselCurve";

export const RBC_COUNT = 440;
export const PLATELET_COUNT = 72;
export const LDL_COUNT = 54;
export const LEAK_COUNT = 22;
export const MOTE_COUNT = 160;

const FLOW_U_MIN = 0.05;
const FLOW_U_SPAN = 0.90;

export type RbcSeed = {
  u0: number;
  rFrac: number;
  theta0: number;
  scale: number;
  speedMul: number;
  phase: number;
  rotAxis: THREE.Vector3;
  rot0: number;
  tumbleRate: number;
  color: THREE.Color;
  trappedInClot: boolean;
  clotOffset: THREE.Vector3;
};

export type PlateletSeed = {
  delay: number;
  startUOffset: number;
  startRFrac: number;
  startTheta: number;
  targetDu: number;
  targetDaOffset: number;
  heightOffset: number;
  scale: number;
  phase: number;
  rotAxis: THREE.Vector3;
  rot0: number;
};

export type LdlSeed = {
  delay: number;
  du: number;
  da: number;
  startRFrac: number;
  endDepthOffset: number;
  scale: number;
  phase: number;
};

export type LeakSeed = {
  duNorm: number;
  daJitter: number;
  heightScale: number;
  scale: THREE.Vector3;
  rot: THREE.Euler;
  phase: number;
};

export type MoteSeed = {
  u0: number;
  rFrac: number;
  theta0: number;
  scale: number;
  speedMul: number;
  phase: number;
};

export type ParticleDatasets = {
  rbcs: RbcSeed[];
  platelets: PlateletSeed[];
  ldls: LdlSeed[];
  leaks: LeakSeed[];
  motes: MoteSeed[];
};

const RBC_PALETTE = [
  new THREE.Color("#a80e17"),
  new THREE.Color("#910911"),
  new THREE.Color("#bd141e"),
  new THREE.Color("#7d070e"),
  new THREE.Color("#c91b25"),
];

/** Generate deterministic seeded datasets for all cellular & particle instances. */
export const createParticleDatasets = (): ParticleDatasets => {
  const rng = mulberry32Rng(20261206);

  const rbcs: RbcSeed[] = [];
  for (let i = 0; i < RBC_COUNT; i++) {
    const isHero = i < 54;
    const isTrapped = i >= 54 && i < 82;
    const u0 = (i / RBC_COUNT) * FLOW_U_SPAN + (rng() - 0.5) * 0.012;
    const rFrac = isHero
      ? 0.34 + rng() * 0.44
      : Math.sqrt(rng()) * 0.78;
    const theta0 = rng() * Math.PI * 2;
    const scale = isHero ? 0.21 + rng() * 0.055 : 0.16 + rng() * 0.058;
    const poiseuille = 1.12 - 0.34 * (rFrac * rFrac);
    const speedMul = poiseuille * (0.90 + rng() * 0.22);
    const rotAxis = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();

    rbcs.push({
      u0: wrapPositive(u0, FLOW_U_SPAN),
      rFrac,
      theta0,
      scale,
      speedMul,
      phase: rng() * Math.PI * 2,
      rotAxis,
      rot0: rng() * Math.PI * 2,
      tumbleRate: (0.65 + rng() * 0.95) * (rng() > 0.5 ? 1 : -1),
      color: RBC_PALETTE[Math.floor(rng() * RBC_PALETTE.length)].clone(),
      trappedInClot: isTrapped,
      clotOffset: new THREE.Vector3(
        (rng() - 0.5) * 1.55,
        (rng() - 0.5) * 1.35,
        (rng() - 0.5) * 2.0,
      ),
    });
  }

  // Lightweight deterministic 2-pass relaxation in (u0, x, y) to reduce RBC-to-RBC interpenetration
  const radScale = VESSEL_RADIUS - 0.34;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < rbcs.length; i++) {
      if (rbcs[i].trappedInClot) continue;
      const ai = rbcs[i];
      const xi = Math.cos(ai.theta0) * ai.rFrac * radScale;
      const yi = Math.sin(ai.theta0) * ai.rFrac * radScale;
      for (let j = i + 1; j < rbcs.length; j++) {
        if (rbcs[j].trappedInClot) continue;
        const aj = rbcs[j];
        let du = Math.abs(ai.u0 - aj.u0);
        if (du > FLOW_U_SPAN * 0.5) du = FLOW_U_SPAN - du;
        if (du > 0.025) continue;
        const dz = du * 58;
        const xj = Math.cos(aj.theta0) * aj.rFrac * radScale;
        const yj = Math.sin(aj.theta0) * aj.rFrac * radScale;
        const dist = Math.hypot(xi - xj, yi - yj, dz);
        const minDist = (ai.scale + aj.scale) * 1.15;
        if (dist < minDist) {
          aj.theta0 += 0.42;
          aj.u0 = wrapPositive(aj.u0 + 0.008, FLOW_U_SPAN);
        }
      }
    }
  }

  const platelets: PlateletSeed[] = [];
  for (let i = 0; i < PLATELET_COUNT; i++) {
    const duNorm = (rng() - 0.5) * 0.85;
    platelets.push({
      delay: rng(),
      startUOffset: -0.08 - rng() * 0.10,
      startRFrac: 0.25 + rng() * 0.45,
      startTheta: rng() * Math.PI * 2,
      targetDu: duNorm * LESION_HALF_U * 0.46,
      targetDaOffset: (rng() - 0.5) * 0.36,
      heightOffset: 0.04 + rng() * 0.26,
      scale: 0.125 + rng() * 0.065,
      phase: rng() * Math.PI * 2,
      rotAxis: new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize(),
      rot0: rng() * Math.PI * 2,
    });
  }

  const ldls: LdlSeed[] = [];
  for (let i = 0; i < LDL_COUNT; i++) {
    ldls.push({
      delay: rng() * 0.56,
      du: -0.09 + rng() * 0.14,
      da: (rng() - 0.5) * 1.15,
      startRFrac: -0.35 + rng() * 0.68,
      endDepthOffset: -0.06 + rng() * 0.16,
      scale: 0.082 + rng() * 0.045,
      phase: rng() * Math.PI * 2,
    });
  }

  const leaks: LeakSeed[] = [];
  for (let i = 0; i < LEAK_COUNT; i++) {
    const duNorm = lerpNum(-0.42, 0.42, i / Math.max(1, LEAK_COUNT - 1)) + (hash01(i, 71) - 0.5) * 0.05;
    leaks.push({
      duNorm,
      daJitter: (hash01(i, 72) - 0.5) * 0.11,
      heightScale: 0.08 + hash01(i, 73) * 0.22,
      scale: new THREE.Vector3(
        0.13 + hash01(i, 74) * 0.14,
        0.10 + hash01(i, 75) * 0.12,
        0.16 + hash01(i, 76) * 0.16,
      ),
      rot: new THREE.Euler(hash01(i, 77) * 6, hash01(i, 78) * 6, hash01(i, 79) * 6),
      phase: hash01(i, 80) * Math.PI * 2,
    });
  }

  const motes: MoteSeed[] = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    motes.push({
      u0: rng() * FLOW_U_SPAN,
      rFrac: 0.1 + Math.sqrt(rng()) * 0.78,
      theta0: rng() * Math.PI * 2,
      scale: 0.014 + rng() * 0.018,
      speedMul: 0.8 + rng() * 0.45,
      phase: rng() * Math.PI * 2,
    });
  }

  return { rbcs, platelets, ldls, leaks, motes };
};

/** Apply per-instance RBC hemoglobin color variation once after mount. */
export const applyRbcInstanceColors = (mesh: THREE.InstancedMesh, datasets: ParticleDatasets): void => {
  for (let i = 0; i < datasets.rbcs.length; i++) {
    mesh.setColorAt(i, datasets.rbcs[i].color);
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
};

/** Update all instanced cellular meshes deterministically for the current frame state. */
export const updateInstancedParticles = (params: {
  rbcMesh: THREE.InstancedMesh;
  plateletMesh: THREE.InstancedMesh;
  ldlMesh: THREE.InstancedMesh;
  leakMesh: THREE.InstancedMesh;
  moteMesh: THREE.InstancedMesh;
  datasets: ParticleDatasets;
  ctx: VesselContext;
  amp: PathologyAmplitudes;
  camPos: THREE.Vector3;
  camForward: THREE.Vector3;
  flowDist: number;
  t: number;
}): void => {
  const { rbcMesh, plateletMesh, ldlMesh, leakMesh, moteMesh, datasets, ctx, amp, camPos, camForward, flowDist, t } =
    params;

  const dummy = new THREE.Object3D();
  const qSpin = new THREE.Quaternion();
  const qAlign = new THREE.Quaternion();
  const frame: VesselFrame = {
    pos: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    normal: new THREE.Vector3(),
    binormal: new THREE.Vector3(),
  };
  const radialVec = new THREE.Vector3();
  const lesionDirLocal = new THREE.Vector3();
  const sideDirLocal = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);
  const toCell = new THREE.Vector3();

  const pulse = lubDubPulse(t).combined * 0.025;
  const clotBlock = smoothstep01(0.32, 0.90, amp.clotEff);

  // 1. Update 480 Red Blood Cells
  const lesionFrame = sampleVesselFrame(ctx, LESION_U);
  const lesionCenterD = ctx.lesionDir
    .clone()
    .addScaledVector(lesionFrame.tangent, -ctx.lesionDir.dot(lesionFrame.tangent))
    .normalize();
  const lesionSideD = new THREE.Vector3().crossVectors(lesionFrame.tangent, lesionCenterD).normalize();

  for (let i = 0; i < datasets.rbcs.length; i++) {
    const cell = datasets.rbcs[i];

    if (cell.trappedInClot) {
      // Trapped RBCs materialize inside the growing thrombus & fibrin network
      const trapVis =
        smoothstep01(0.20, 0.78, amp.clotEff) * (1 - smoothstep01(0.15, 0.75, amp.stentExpand));
      if (trapVis <= 0.01) {
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        rbcMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const pClot = lesionFrame.pos
        .clone()
        .addScaledVector(lesionSideD, cell.clotOffset.x * amp.clotEff)
        .addScaledVector(lesionCenterD, (-0.15 + cell.clotOffset.y * 0.75) * amp.clotEff)
        .addScaledVector(lesionFrame.tangent, cell.clotOffset.z * amp.clotEff);

      dummy.position.copy(pClot);
      qSpin.setFromAxisAngle(cell.rotAxis, cell.rot0 + Math.sin(t * 0.6 + cell.phase) * 0.15);
      dummy.quaternion.copy(qSpin);
      dummy.scale.setScalar(cell.scale * 0.88 * trapVis);
      dummy.updateMatrix();
      rbcMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }

    let u = FLOW_U_MIN + wrapPositive(cell.u0 + flowDist * 0.145 * cell.speedMul, FLOW_U_SPAN);
    // Gentle Brownian float when stationary + alive micro-motion
    u = clamp01(u + Math.sin(t * 1.25 + cell.phase) * 0.0028);

    // Clot pile-up: upstream RBCs stall & pack against the thrombus face & flanks as clot seals lumen
    let pileFactor = 0;
    if (clotBlock > 0.01) {
      const distPast = u - (LESION_U - 0.088);
      if (distPast > 0 && distPast < 0.28) {
        // Pack cells against the upstream face & sides of the thrombus so the dark-red clot + cream fibrin mesh stays visible
        const pileU = LESION_U - 0.075 - hash01(i, 201) * 0.082;
        const pull = smoothstep01(0.0, 0.04, distPast);
        u = lerpNum(u, pileU, clotBlock * pull);
        pileFactor = clotBlock * pull;
      } else if (distPast >= 0.28 && distPast < 0.40) {
        // Downstream gap right after full seal thins naturally
        u = lerpNum(u, u + 0.07, clotBlock * 0.55);
      }
    }

    sampleVesselFrame(ctx, u, frame);
    lesionDirLocal
      .copy(ctx.lesionDir)
      .addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent))
      .normalize();

    const wobbleTheta = cell.theta0 + Math.sin(t * 0.9 + cell.phase) * 0.10;
    const baseR = (VESSEL_RADIUS - 0.34) * cell.rFrac + pulse;
    radialVec
      .copy(frame.normal)
      .multiplyScalar(Math.cos(wobbleTheta))
      .addScaledVector(frame.binormal, Math.sin(wobbleTheta))
      .normalize();

    // Deflect streamline around plaque dome into open upper-left crescent
    const bu = smoothstep01(0.0, 1.0, Math.max(0, 1 - Math.abs(u - LESION_U) / (LESION_HALF_U * 1.1)));
    const pWorld = frame.pos.clone().addScaledVector(radialVec, baseR);

    if (bu > 0.001 && amp.plaqueEff > 0.01) {
      const hPlaque = plaqueHeightAt(u, lesionDirLocal, ctx, amp.plaqueEff);
      const projOnLesion = pWorld.clone().sub(frame.pos).dot(lesionDirLocal);
      const maxAllowed = VESSEL_RADIUS - hPlaque - 0.36;
      if (projOnLesion > maxAllowed) {
        const shift = (projOnLesion - maxAllowed) * 1.08;
        pWorld.addScaledVector(lesionDirLocal, -shift);
      }
    }

    // When clot seals lumen, keep piled-up RBCs clustered around the outer/lower upstream face so clot lobes + fibrin stand out
    if (pileFactor > 0.15) {
      const offC = pWorld.clone().sub(frame.pos);
      const rC = offC.length();
      if (rC < 1.55) {
        const pushDir = rC > 1e-4 ? offC.normalize() : frame.normal.clone();
        pWorld.addScaledVector(pushDir, (1.55 - rC) * 0.85 * pileFactor);
      }
    }

    // Clamp cleanly inside outer endothelium
    const offFromCenter = pWorld.clone().sub(frame.pos);
    const maxSafeR = VESSEL_RADIUS - 0.30 + wallOutwardRemodel(u, offFromCenter.clone().normalize(), ctx, amp);
    const curR = offFromCenter.length();
    if (curR > maxSafeR && curR > 1e-5) {
      offFromCenter.multiplyScalar(maxSafeR / curR);
      pWorld.copy(frame.pos).add(offFromCenter);
    }

    // Add gentle radial micro-drift
    pWorld
      .addScaledVector(frame.normal, Math.sin(t * 1.55 + cell.phase) * 0.042)
      .addScaledVector(frame.binormal, Math.cos(t * 1.35 + cell.phase * 1.4) * 0.042);

    // Near-camera lens protection: avoid blocking center hero view while keeping large peripheral cells
    toCell.subVectors(pWorld, camPos);
    const fwdDist = toCell.dot(camForward);
    if (fwdDist < 1.48) {
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      rbcMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }
    if (fwdDist < 3.8) {
      const lateral = toCell.clone().addScaledVector(camForward, -fwdDist);
      const latLen = lateral.length();
      const minTunnel = 1.25 * smoothstep01(3.8, 1.5, fwdDist);
      if (latLen < minTunnel) {
        const pushOut = minTunnel - latLen;
        if (latLen > 1e-4) {
          lateral.normalize();
        } else {
          lateral.copy(frame.normal);
        }
        pWorld.addScaledVector(lateral, pushOut);
      }
    }

    // Tumbling orientation aligned subtly with arterial flow + hydrodynamic spin
    const tumblePhase = cell.rot0 + (flowDist * 2.1 + t * 0.38) * cell.tumbleRate;
    qSpin.setFromAxisAngle(cell.rotAxis, tumblePhase + pileFactor * 0.8);
    qAlign.setFromUnitVectors(upVec, frame.tangent);
    dummy.quaternion.copy(qAlign).multiply(qSpin);
    dummy.position.copy(pWorld);
    dummy.scale.setScalar(cell.scale);
    dummy.updateMatrix();
    rbcMesh.setMatrixAt(i, dummy.matrix);
  }
  rbcMesh.instanceMatrix.needsUpdate = true;

  // 2. Update 72 Spiky Platelets swarming and adhering at the ruptured crack
  const pltVis = amp.plateletsEff;
  const stentClear = 1 - smoothstep01(0.18, 0.72, amp.stentExpand);
  for (let i = 0; i < datasets.platelets.length; i++) {
    const pl = datasets.platelets[i];
    if (pltVis <= 0.005 || stentClear <= 0.01) {
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      plateletMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }

    const localP = smoothstep01(pl.delay * 0.42, pl.delay * 0.42 + 0.58, pltVis);
    if (localP <= 0.005) {
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      plateletMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }

    const uTarget = LESION_U + pl.targetDu;
    // Once stent opens, pin any residual platelets tightly onto the compressed plaque wall
    const travelP = Math.max(localP, amp.stentExpand);
    const uCurr = lerpNum(LESION_U + pl.startUOffset, uTarget, travelP);
    sampleVesselFrame(ctx, uCurr, frame);

    lesionDirLocal
      .copy(ctx.lesionDir)
      .addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent))
      .normalize();
    sideDirLocal.crossVectors(frame.tangent, lesionDirLocal).normalize();

    const duNorm = (uTarget - LESION_U) / LESION_HALF_U;
    const targetA = ruptureCrackAngleOffset(duNorm) + pl.targetDaOffset;

    const dirTarget = lesionDirLocal
      .clone()
      .multiplyScalar(Math.cos(targetA))
      .addScaledVector(sideDirLocal, Math.sin(targetA))
      .normalize();

    const hPlaque = plaqueHeightAt(uCurr, dirTarget, ctx, amp.plaqueEff);
    const rTarget =
      VESSEL_RADIUS +
      wallOutwardRemodel(uCurr, dirTarget, ctx, amp) -
      hPlaque -
      pl.heightOffset * (1 - 0.75 * amp.stentExpand);

    const dirStart = frame.normal
      .clone()
      .multiplyScalar(Math.cos(pl.startTheta))
      .addScaledVector(frame.binormal, Math.sin(pl.startTheta))
      .normalize();
    const rStart = VESSEL_RADIUS * pl.startRFrac;

    const posStart = frame.pos.clone().addScaledVector(dirStart, rStart);
    const posTarget = frame.pos.clone().addScaledVector(dirTarget, rTarget);
    const posCurr = posStart.lerp(posTarget, travelP);

    // Subtle living pseudopod jitter
    posCurr.addScaledVector(dirTarget, -Math.sin(t * 2.4 + pl.phase) * 0.018);

    dummy.position.copy(posCurr);
    qSpin.setFromAxisAngle(pl.rotAxis, pl.rot0 + (1 - travelP) * 2.8 + Math.sin(t * 1.4 + pl.phase) * 0.16);
    dummy.quaternion.copy(qSpin);
    const compressScale = 1 - 0.55 * amp.stentExpand;
    const baseS = pl.scale * (0.45 + 0.55 * localP) * stentClear;
    dummy.scale.set(baseS, baseS * compressScale, baseS);
    dummy.updateMatrix();
    plateletMesh.setMatrixAt(i, dummy.matrix);
  }
  plateletMesh.instanceMatrix.needsUpdate = true;

  // 3. Update 54 Small Yellow LDL Spheres drifting into the subendothelial wall
  const ldlVis = amp.ldlEff;
  for (let i = 0; i < datasets.ldls.length; i++) {
    const ld = datasets.ldls[i];
    if (ldlVis <= 0.005) {
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      ldlMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }

    const p = smoothstep01(ld.delay, ld.delay + 0.55, ldlVis);
    if (p <= 0.005) {
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      ldlMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }

    const u = LESION_U + ld.du;
    sampleVesselFrame(ctx, u, frame);
    lesionDirLocal
      .copy(ctx.lesionDir)
      .addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent))
      .normalize();
    sideDirLocal.crossVectors(frame.tangent, lesionDirLocal).normalize();

    const dir = lesionDirLocal
      .clone()
      .multiplyScalar(Math.cos(ld.da))
      .addScaledVector(sideDirLocal, Math.sin(ld.da))
      .normalize();

    const rWall = VESSEL_RADIUS + wallOutwardRemodel(u, dir, ctx, amp) - plaqueHeightAt(u, dir, ctx, amp.plaqueEff) * 0.45;
    const rStart = VESSEL_RADIUS * ld.startRFrac;
    const rEnd = rWall + ld.endDepthOffset;
    const rCurr = lerpNum(rStart, rEnd, p);

    dummy.position
      .copy(frame.pos)
      .addScaledVector(dir, rCurr)
      .addScaledVector(frame.tangent, Math.sin(t * 1.7 + ld.phase) * 0.05);
    dummy.quaternion.identity();
    const fadeTail = 1 - smoothstep01(0.65, 1.0, amp.plaqueRaw) * 0.35;
    dummy.scale.setScalar(ld.scale * Math.min(1, p * 2.2) * fadeTail);
    dummy.updateMatrix();
    ldlMesh.setMatrixAt(i, dummy.matrix);
  }
  ldlMesh.instanceMatrix.needsUpdate = true;

  // 4. Update Rupture Glowing Core Leak Globules emerging from jagged fissure
  const leakAmp = amp.ruptureEff * (1 - 0.72 * amp.clotEff) * (1 - 0.75 * amp.stentExpand);
  for (let i = 0; i < datasets.leaks.length; i++) {
    const lk = datasets.leaks[i];
    if (leakAmp <= 0.01) {
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      leakMesh.setMatrixAt(i, dummy.matrix);
      continue;
    }

    const u = LESION_U + lk.duNorm * LESION_HALF_U * 0.65;
    sampleVesselFrame(ctx, u, frame);
    lesionDirLocal
      .copy(ctx.lesionDir)
      .addScaledVector(frame.tangent, -ctx.lesionDir.dot(frame.tangent))
      .normalize();
    sideDirLocal.crossVectors(frame.tangent, lesionDirLocal).normalize();

    const a = ruptureCrackAngleOffset(lk.duNorm) + lk.daJitter;
    const dir = lesionDirLocal
      .clone()
      .multiplyScalar(Math.cos(a))
      .addScaledVector(sideDirLocal, Math.sin(a))
      .normalize();

    const rSurface =
      VESSEL_RADIUS +
      wallOutwardRemodel(u, dir, ctx, amp) -
      plaqueHeightAt(u, dir, ctx, amp.plaqueEff);

    const emerge = lk.heightScale * leakAmp + Math.sin(t * 2.1 + lk.phase) * 0.025 * leakAmp;
    dummy.position.copy(frame.pos).addScaledVector(dir, rSurface - emerge);
    dummy.rotation.copy(lk.rot);
    dummy.scale.copy(lk.scale).multiplyScalar(leakAmp);
    dummy.updateMatrix();
    leakMesh.setMatrixAt(i, dummy.matrix);
  }
  leakMesh.instanceMatrix.needsUpdate = true;

  // 5. Update 160 Plasma Micro-Motes for depth parallax & backlit sparkle
  for (let i = 0; i < datasets.motes.length; i++) {
    const m = datasets.motes[i];
    const u = FLOW_U_MIN + wrapPositive(m.u0 + flowDist * 0.13 * m.speedMul, FLOW_U_SPAN);
    sampleVesselFrame(ctx, u, frame);
    const r = (VESSEL_RADIUS - 0.25) * m.rFrac;
    const th = m.theta0 + Math.sin(t * 0.7 + m.phase) * 0.2;
    dummy.position
      .copy(frame.pos)
      .addScaledVector(frame.normal, Math.cos(th) * r)
      .addScaledVector(frame.binormal, Math.sin(th) * r);
    dummy.quaternion.identity();
    dummy.scale.setScalar(m.scale);
    dummy.updateMatrix();
    moteMesh.setMatrixAt(i, dummy.matrix);
  }
  moteMesh.instanceMatrix.needsUpdate = true;
};
