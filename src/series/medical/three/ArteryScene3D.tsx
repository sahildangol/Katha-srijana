import "@react-three/fiber";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { clamp01 } from "../../../reusable/timing";
import {
  createPlateletGeometry,
  createPlaqueRigData,
  createRbcGeometry,
  createStentRigData,
  createThrombusAndFibrinData,
  createVesselWallMeshData,
  updatePlaqueRig,
  updateStentRig,
  updateThrombusAndFibrin,
  updateVesselWallGeometry,
} from "./geometries";
import {
  createFibrinMaterial,
  createLdlMaterial,
  createLipidCoreMaterial,
  createPlateletMaterial,
  createProceduralStudioEnv,
  createRbcMaterial,
  createRuptureLeakMaterial,
  createStentMaterial,
  createThrombusMaterial,
  createVesselWallMaterial,
  createVolumetricGlowMaterial,
  createFibrousCapMaterial,
} from "./materials";
import {
  applyRbcInstanceColors,
  createParticleDatasets,
  LDL_COUNT,
  LEAK_COUNT,
  MOTE_COUNT,
  PLATELET_COUNT,
  RBC_COUNT,
  updateInstancedParticles,
} from "./particles";
import {
  cameraUFromZ,
  computePathologyAmplitudes,
  createVesselContext,
  LESION_U,
  plaqueHeightAt,
  sampleVesselFrame,
  VESSEL_RADIUS,
} from "./vesselCurve";

export type ArteryScene3DProps = {
  t: number;
  speed: number;
  flowPhase?: number;
  camZ: number;
  camRoll: number;
  plaque: number;
  rupture: number;
  platelets: number;
  clot: number;
  stent: number;
  ldl: number;
  tint?: string;
};

const VOLUMETRIC_OFFSETS = [0.13, 0.21, 0.30, 0.40];

export const ArteryScene3D: React.FC<ArteryScene3DProps> = ({
  t,
  speed,
  flowPhase,
  camZ,
  camRoll,
  plaque,
  rupture,
  platelets,
  clot,
  stent,
  ldl,
  tint,
}) => {
  const frameIdx = useCurrentFrame();
  const { camera, gl, scene } = useThree();

  const ctx = useMemo(() => createVesselContext(), []);
  const vesselData = useMemo(() => createVesselWallMeshData(ctx), [ctx]);
  const plaqueRig = useMemo(() => createPlaqueRigData(), []);
  const thrombusData = useMemo(() => createThrombusAndFibrinData(ctx), [ctx]);
  const stentRig = useMemo(() => createStentRigData(), []);
  const datasets = useMemo(() => createParticleDatasets(), []);

  const rbcGeo = useMemo(() => createRbcGeometry(), []);
  const plateletGeo = useMemo(() => createPlateletGeometry(), []);
  const ldlGeo = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  const moteGeo = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
  const glowPlaneGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  const vesselMat = useMemo(() => createVesselWallMaterial(tint), [tint]);
  const rbcMat = useMemo(() => createRbcMaterial(), []);
  const capMat = useMemo(() => createFibrousCapMaterial(), []);
  const lipidMat = useMemo(() => createLipidCoreMaterial(), []);
  const leakMat = useMemo(() => createRuptureLeakMaterial(), []);
  const plateletMat = useMemo(() => createPlateletMaterial(), []);
  const thrombusMat = useMemo(() => createThrombusMaterial(), []);
  const fibrinMat = useMemo(() => createFibrinMaterial(), []);
  const stentMat = useMemo(() => createStentMaterial(), []);
  const ldlMat = useMemo(() => createLdlMaterial(), []);
  const moteMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#ffd6c9",
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );
  const glowMats = useMemo(
    () => [
      createVolumetricGlowMaterial("#ff8870", 0.085),
      createVolumetricGlowMaterial("#ff6b54", 0.095),
      createVolumetricGlowMaterial("#ff4d3b", 0.085),
      createVolumetricGlowMaterial("#e02b24", 0.065),
    ],
    [],
  );

  const rbcRef = useRef<THREE.InstancedMesh>(null);
  const plateletRef = useRef<THREE.InstancedMesh>(null);
  const ldlRef = useRef<THREE.InstancedMesh>(null);
  const leakRef = useRef<THREE.InstancedMesh>(null);
  const moteRef = useRef<THREE.InstancedMesh>(null);

  const keyLightRef = useRef<THREE.PointLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const spotTarget = useMemo(() => new THREE.Object3D(), []);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const lesionLightRef = useRef<THREE.PointLight>(null);
  const glowRefs = useRef<Array<THREE.Mesh | null>>([null, null, null, null]);

  // Procedural studio environment + dark oxygenated crimson fog
  useLayoutEffect(() => {
    const bgHex = "#1e0306";
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.038);

    const envTarget = createProceduralStudioEnv(gl);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    scene.add(spotTarget);

    return () => {
      scene.remove(spotTarget);
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene, spotTarget]);

  // Dispose geometries & materials cleanly on unmount
  useLayoutEffect(() => {
    return () => {
      vesselData.geometry.dispose();
      plaqueRig.capLeftGeo.dispose();
      plaqueRig.capRightGeo.dispose();
      plaqueRig.lipidCoreGeo.dispose();
      plaqueRig.leakGeo.dispose();
      thrombusData.thrombusGeo.dispose();
      thrombusData.fibrinGeo.dispose();
      stentRig.geometry.dispose();
      rbcGeo.dispose();
      plateletGeo.dispose();
      ldlGeo.dispose();
      moteGeo.dispose();
      glowPlaneGeo.dispose();
      vesselMat.dispose();
      rbcMat.dispose();
      capMat.dispose();
      lipidMat.dispose();
      leakMat.dispose();
      plateletMat.dispose();
      thrombusMat.dispose();
      fibrinMat.dispose();
      stentMat.dispose();
      ldlMat.dispose();
      moteMat.dispose();
      for (const gm of glowMats) gm.dispose();
    };
  }, [
    vesselData,
    plaqueRig,
    thrombusData,
    stentRig,
    rbcGeo,
    plateletGeo,
    ldlGeo,
    moteGeo,
    glowPlaneGeo,
    vesselMat,
    rbcMat,
    capMat,
    lipidMat,
    leakMat,
    plateletMat,
    thrombusMat,
    fibrinMat,
    stentMat,
    ldlMat,
    moteMat,
    glowMats,
  ]);

  // Apply seeded per-instance RBC color variation once
  useLayoutEffect(() => {
    if (rbcRef.current) {
      applyRbcInstanceColors(rbcRef.current, datasets);
    }
  }, [datasets]);

  const amp = useMemo(
    () => computePathologyAmplitudes({ plaque, rupture, platelets, clot, stent, ldl }),
    [plaque, rupture, platelets, clot, stent, ldl],
  );

  // Deterministic frame-driven scene update BEFORE ThreeCanvas's ManualFrameRenderer runs useEffect
  useLayoutEffect(() => {
    const flowDist = flowPhase !== undefined ? flowPhase : t * clamp01(speed);

    // 1. Camera positioning, smooth gentle drift, and camRoll
    const uCam = cameraUFromZ(camZ);
    const uLook = Math.min(0.98, uCam + 0.145);
    const camFrame = sampleVesselFrame(ctx, uCam);
    const lookFrame = sampleVesselFrame(ctx, uLook);

    const driftX = Math.sin(t * 0.72) * 0.14;
    const driftY = Math.cos(t * 0.58) * 0.10;
    const lesionAvoid = Math.max(amp.plaqueEff, amp.clotEff) * 0.36;

    const camPos = camFrame.pos
      .clone()
      .addScaledVector(camFrame.normal, driftX)
      .addScaledVector(camFrame.binormal, driftY)
      .addScaledVector(ctx.lesionDir, -lesionAvoid);

    const lookFocusBias = Math.max(amp.plaqueEff, amp.clotEff) * 0.24;
    const lookTarget = lookFrame.pos.clone().addScaledVector(ctx.lesionDir, lookFocusBias);

    const camForward = new THREE.Vector3().subVectors(lookTarget, camPos).normalize();
    const baseUp = new THREE.Vector3(0, 1, 0);
    baseUp.addScaledVector(camForward, -baseUp.dot(camForward)).normalize();
    const totalRoll = camRoll + Math.sin(t * 0.44) * 0.045;
    const qRoll = new THREE.Quaternion().setFromAxisAngle(camForward, totalRoll);
    const camUp = baseUp.applyQuaternion(qRoll).normalize();
    const camRight = new THREE.Vector3().crossVectors(camForward, camUp).normalize();

    camera.position.copy(camPos);
    camera.up.copy(camUp);
    camera.lookAt(lookTarget);
    camera.updateMatrixWorld();

    // 2. Lighting rig anchored to camera & downstream lumen
    if (keyLightRef.current) {
      keyLightRef.current.position
        .copy(camPos)
        .addScaledVector(camUp, 0.55)
        .addScaledVector(camRight, -0.45)
        .addScaledVector(camForward, -0.45);
    }
    if (spotLightRef.current) {
      spotLightRef.current.position.copy(camPos).addScaledVector(camUp, 0.35).addScaledVector(camForward, -0.35);
      spotTarget.position.copy(lookTarget).addScaledVector(camForward, 4.5);
      spotTarget.updateMatrixWorld();
      spotLightRef.current.target = spotTarget;
    }
    if (rimLightRef.current) {
      const rimFrame = sampleVesselFrame(ctx, Math.min(0.97, uCam + 0.36));
      rimLightRef.current.position.copy(rimFrame.pos).addScaledVector(camUp, 0.35);
    }
    if (lesionLightRef.current) {
      const lFrame = sampleVesselFrame(ctx, LESION_U);
      const hP = plaqueHeightAt(LESION_U, ctx.lesionDir, ctx, amp.plaqueEff);
      lesionLightRef.current.position
        .copy(lFrame.pos)
        .addScaledVector(ctx.lesionDir, VESSEL_RADIUS - hP - 0.55);
      lesionLightRef.current.intensity = 6.5 * amp.ruptureEff * (1 - 0.78 * amp.clotEff);
    }

    // 3. Soft volumetric haze discs down the lumen
    for (let i = 0; i < VOLUMETRIC_OFFSETS.length; i++) {
      const mesh = glowRefs.current[i];
      if (!mesh) continue;
      const gFrame = sampleVesselFrame(ctx, Math.min(0.96, uCam + VOLUMETRIC_OFFSETS[i]));
      mesh.position.copy(gFrame.pos);
      mesh.lookAt(camPos);
      const s = 5.4 + i * 0.9;
      mesh.scale.set(s, s, 1);
    }

    // 4. Deform vessel wall, plaque, thrombus/fibrin, and stent
    updateVesselWallGeometry(vesselData, ctx, amp, t);
    if (amp.plaqueEff > 0.005) {
      updatePlaqueRig(plaqueRig, ctx, amp);
    }
    if (amp.clotEff > 0.005) {
      updateThrombusAndFibrin(thrombusData, ctx, amp);
    }
    if (amp.stentOpacity > 0.005) {
      updateStentRig(stentRig, ctx, amp);
    }

    // 5. Update all instanced cellular particles
    if (rbcRef.current && plateletRef.current && ldlRef.current && leakRef.current && moteRef.current) {
      updateInstancedParticles({
        rbcMesh: rbcRef.current,
        plateletMesh: plateletRef.current,
        ldlMesh: ldlRef.current,
        leakMesh: leakRef.current,
        moteMesh: moteRef.current,
        datasets,
        ctx,
        amp,
        camPos,
        camForward,
        flowDist,
        t,
      });
    }
  }, [
    frameIdx,
    t,
    speed,
    flowPhase,
    camZ,
    camRoll,
    amp,
    camera,
    ctx,
    vesselData,
    plaqueRig,
    thrombusData,
    stentRig,
    datasets,
    spotTarget,
  ]);

  const showPlaque = amp.plaqueEff > 0.005;
  const showClot = amp.clotEff > 0.005;
  const showStent = amp.stentOpacity > 0.005;
  const showPlatelets = amp.plateletsEff > 0.005;
  const showLdl = amp.ldlEff > 0.005;
  const showLeak = amp.ruptureEff > 0.005;

  return (
    <>
      <hemisphereLight args={["#ff9f94", "#2b0308", 0.38]} />
      <pointLight ref={keyLightRef} color="#ffe4cf" intensity={7.5} distance={42} decay={1.90} />
      <spotLight
        ref={spotLightRef}
        color="#ffede0"
        intensity={14}
        distance={48}
        angle={0.64}
        penumbra={0.95}
        decay={1.75}
      />
      <pointLight ref={rimLightRef} color="#ff4a38" intensity={24} distance={40} decay={1.5} />
      <pointLight ref={lesionLightRef} color="#ffc43b" intensity={0} distance={10} decay={1.85} />

      {/* Curved coronary artery wall viewed from inside */}
      <mesh geometry={vesselData.geometry} material={vesselMat} frustumCulled={false} />

      {/* Atherosclerotic plaque: yellow lipid core + split glossy fibrous cap */}
      <group visible={showPlaque}>
        <mesh geometry={plaqueRig.lipidCoreGeo} material={lipidMat} frustumCulled={false} />
        <mesh geometry={plaqueRig.capLeftGeo} material={capMat} frustumCulled={false} />
        <mesh geometry={plaqueRig.capRightGeo} material={capMat} frustumCulled={false} />
      </group>

      {/* Glowing warm yellow lipid core leaking from jagged crack */}
      <instancedMesh
        ref={leakRef}
        args={[plaqueRig.leakGeo, leakMat, LEAK_COUNT]}
        visible={showLeak}
        frustumCulled={false}
      />

      {/* Dark-red thrombus + cream fibrin mesh strands */}
      <group visible={showClot}>
        <mesh geometry={thrombusData.thrombusGeo} material={thrombusMat} frustumCulled={false} />
        <mesh geometry={thrombusData.fibrinGeo} material={fibrinMat} frustumCulled={false} />
      </group>

      {/* Metallic diamond-lattice coronary stent */}
      <mesh
        geometry={stentRig.geometry}
        material={stentMat}
        visible={showStent}
        frustumCulled={false}
      />

      {/* 480 Instanced biconcave red blood cells */}
      <instancedMesh
        ref={rbcRef}
        args={[rbcGeo, rbcMat, RBC_COUNT]}
        frustumCulled={false}
      />

      {/* Pale-lilac spiky activated platelets swarming the crack */}
      <instancedMesh
        ref={plateletRef}
        args={[plateletGeo, plateletMat, PLATELET_COUNT]}
        visible={showPlatelets}
        frustumCulled={false}
      />

      {/* Small yellow LDL spheres drifting into the wall */}
      <instancedMesh
        ref={ldlRef}
        args={[ldlGeo, ldlMat, LDL_COUNT]}
        visible={showLdl}
        frustumCulled={false}
      />

      {/* Micro plasma motes & soft volumetric haze layers */}
      <instancedMesh
        ref={moteRef}
        args={[moteGeo, moteMat, MOTE_COUNT]}
        frustumCulled={false}
      />
      {VOLUMETRIC_OFFSETS.map((_, idx) => (
        <mesh
          key={`vol-${idx}`}
          ref={(el) => {
            glowRefs.current[idx] = el;
          }}
          geometry={glowPlaneGeo}
          material={glowMats[idx]}
          frustumCulled={false}
        />
      ))}
    </>
  );
};
