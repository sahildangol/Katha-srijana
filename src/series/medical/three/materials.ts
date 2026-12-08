import * as THREE from "three";
import { medicalPalette } from "../palette";

const GLSL_NOISE_HELPERS = /* glsl */ `
vec3 arteryHash3(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 74.7)),
    dot(p, vec3(269.5, 183.3, 246.1)),
    dot(p, vec3(113.5, 271.9, 124.6))
  );
  return fract(sin(p) * 43758.5453123);
}

// Smooth 3D value noise returning vec4(value, dN/dx, dN/dy, dN/dz)
vec4 arteryNoiseGrad(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec3 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);

  float a = arteryHash3(i + vec3(0.0, 0.0, 0.0)).x;
  float b = arteryHash3(i + vec3(1.0, 0.0, 0.0)).x;
  float c = arteryHash3(i + vec3(0.0, 1.0, 0.0)).x;
  float d = arteryHash3(i + vec3(1.0, 1.0, 0.0)).x;
  float e = arteryHash3(i + vec3(0.0, 0.0, 1.0)).x;
  float f1 = arteryHash3(i + vec3(1.0, 0.0, 1.0)).x;
  float g = arteryHash3(i + vec3(0.0, 1.0, 1.0)).x;
  float h = arteryHash3(i + vec3(1.0, 1.0, 1.0)).x;

  float k0 = a;
  float k1 = b - a;
  float k2 = c - a;
  float k3 = e - a;
  float k4 = a - b - c + d;
  float k5 = a - c - e + g;
  float k6 = a - b - e + f1;
  float k7 = -a + b + c - d + e - f1 - g + h;

  float val = k0 + k1 * u.x + k2 * u.y + k3 * u.z + k4 * u.x * u.y + k5 * u.y * u.z + k6 * u.z * u.x + k7 * u.x * u.y * u.z;
  vec3 grad = du * vec3(
    k1 + k4 * u.y + k6 * u.z + k7 * u.y * u.z,
    k2 + k5 * u.z + k4 * u.x + k7 * u.z * u.x,
    k3 + k6 * u.x + k5 * u.y + k7 * u.x * u.y
  );
  return vec4(val, grad);
}

vec4 arteryFbmGrad(vec3 p) {
  vec4 n1 = arteryNoiseGrad(p);
  vec4 n2 = arteryNoiseGrad(p * 2.13 + vec3(4.2, 1.7, 8.9));
  vec4 n3 = arteryNoiseGrad(p * 4.51 + vec3(9.1, 3.4, 2.3));
  float val = n1.x * 0.56 + n2.x * 0.29 + n3.x * 0.15;
  vec3 grad = n1.yzw * 0.56 + n2.yzw * (0.29 * 2.13) + n3.yzw * (0.15 * 4.51);
  return vec4(val, grad);
}
`;

const injectProceduralBump = (
  material: THREE.MeshPhysicalMaterial,
  options: {
    cacheKey: string;
    noiseScale: [number, number, number];
    bumpStrength: number;
    clearcoatBumpFactor: number;
    ridgeTintDark: THREE.Color;
    ridgeTintLight: THREE.Color;
    tintBlend: number;
    roughnessJitter: number;
    veinLines?: boolean;
  },
): void => {
  material.customProgramCacheKey = () => options.cacheKey;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNoiseScale = { value: new THREE.Vector3(...options.noiseScale) };
    shader.uniforms.uBumpStrength = { value: options.bumpStrength };
    shader.uniforms.uClearcoatFactor = { value: options.clearcoatBumpFactor };
    shader.uniforms.uTintDark = { value: options.ridgeTintDark };
    shader.uniforms.uTintLight = { value: options.ridgeTintLight };
    shader.uniforms.uTintBlend = { value: options.tintBlend };
    shader.uniforms.uRoughJitter = { value: options.roughnessJitter };

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `
        #include <common>
        varying vec3 vProcLocalPos;
        varying vec2 vProcUv;
        varying vec3 vProcNormX;
        varying vec3 vProcNormY;
        varying vec3 vProcNormZ;
        `,
      )
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `
        #include <begin_vertex>
        vProcLocalPos = position;
        vProcUv = uv;
        vProcNormX = normalMatrix[0];
        vProcNormY = normalMatrix[1];
        vProcNormZ = normalMatrix[2];
        `,
      );

    const veinBlock = options.veinLines
      ? /* glsl */ `
        float ang = vProcUv.y * 6.2831853;
        float ridgeWave = sin(ang * 7.0 + fbm.x * 2.2 + vProcUv.x * 22.0) * 0.5 + 0.5;
        float fineVessels = smoothstep(0.80, 0.97, sin(ang * 12.0 - vProcUv.x * 36.0 + fbm.x * 2.4) * 0.5 + 0.5);
        float shadeMix = clamp(mix(fbm.x, ridgeWave, 0.28) - fineVessels * 0.14, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(uTintDark, uTintLight, shadeMix), uTintBlend);
      `
      : /* glsl */ `
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(uTintDark, uTintLight, fbm.x), uTintBlend);
      `;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `
        #include <common>
        varying vec3 vProcLocalPos;
        varying vec2 vProcUv;
        varying vec3 vProcNormX;
        varying vec3 vProcNormY;
        varying vec3 vProcNormZ;
        uniform vec3 uNoiseScale;
        uniform float uBumpStrength;
        uniform float uClearcoatFactor;
        uniform vec3 uTintDark;
        uniform vec3 uTintLight;
        uniform float uTintBlend;
        uniform float uRoughJitter;
        ${GLSL_NOISE_HELPERS}
        `,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `
        #include <color_fragment>
        vec4 fbm = arteryFbmGrad(vProcLocalPos * uNoiseScale);
        ${veinBlock}
        `,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (fbm.x - 0.5) * uRoughJitter, 0.08, 0.85);
        `,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `
        #include <normal_fragment_maps>
        vec3 procGradLocal = fbm.yzw * uNoiseScale;
        vec3 procViewGrad = vProcNormX * procGradLocal.x + vProcNormY * procGradLocal.y + vProcNormZ * procGradLocal.z;
        vec3 procTangGrad = procViewGrad - normal * dot(procViewGrad, normal);
        normal = normalize(normal - procTangGrad * uBumpStrength);
        `,
      )
      .replace(
        "#include <clearcoat_normal_fragment_begin>",
        /* glsl */ `
        #include <clearcoat_normal_fragment_begin>
        #ifdef USE_CLEARCOAT
          vec3 ccTangGrad = procViewGrad - clearcoatNormal * dot(procViewGrad, clearcoatNormal);
          clearcoatNormal = normalize(clearcoatNormal - ccTangGrad * (uBumpStrength * uClearcoatFactor));
        #endif
        `,
      );
  };
};

/** Glossy deep-crimson coronary artery wall viewed from inside (BackSide). */
export const createVesselWallMaterial = (tint?: string): THREE.MeshPhysicalMaterial => {
  const baseColor = new THREE.Color(tint ?? "#781019");
  const darkTint = baseColor.clone().multiplyScalar(0.42);
  const lightTint = baseColor.clone().lerp(new THREE.Color("#c22b33"), 0.50);

  const mat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    side: THREE.BackSide,
    roughness: 0.38,
    metalness: 0.01,
    clearcoat: 0.82,
    clearcoatRoughness: 0.28,
    sheen: 0.45,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color("#d93d38"),
    emissive: baseColor.clone().multiplyScalar(0.24),
    emissiveIntensity: 0.34,
    ior: 1.40,
  });

  injectProceduralBump(mat, {
    cacheKey: `vessel-wall-v4-${baseColor.getHexString()}`,
    noiseScale: [0.75, 0.75, 0.38],
    bumpStrength: 0.065,
    clearcoatBumpFactor: 0.16,
    ridgeTintDark: darkTint,
    ridgeTintLight: lightTint,
    tintBlend: 0.40,
    roughnessJitter: 0.08,
    veinLines: true,
  });

  return mat;
};

/** Glossy biconcave erythrocyte material with plasma membrane sheen & hemoglobin glow. */
export const createRbcMaterial = (): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffffff"), // modulated by instancedMesh per-cell color
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.90,
    clearcoatRoughness: 0.14,
    sheen: 0.65,
    sheenRoughness: 0.32,
    sheenColor: new THREE.Color("#d9272e"),
    emissive: new THREE.Color("#240205"),
    emissiveIntensity: 0.28,
    ior: 1.40,
  });

/** Translucent pearlescent cream fibrous cap blending smoothly into endothelial red. */
export const createFibrousCapMaterial = (): THREE.MeshPhysicalMaterial => {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffffff"),
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.28,
    metalness: 0.01,
    clearcoat: 0.86,
    clearcoatRoughness: 0.22,
    sheen: 0.55,
    sheenRoughness: 0.36,
    sheenColor: new THREE.Color("#fff0cf"),
    emissive: new THREE.Color("#3b210e"),
    emissiveIntensity: 0.24,
  });

  injectProceduralBump(mat, {
    cacheKey: "fibrous-cap-v3",
    noiseScale: [1.3, 1.3, 1.3],
    bumpStrength: 0.045,
    clearcoatBumpFactor: 0.18,
    ridgeTintDark: new THREE.Color("#781019"),
    ridgeTintLight: new THREE.Color("#f2d49b"),
    tintBlend: 0.0,
    roughnessJitter: 0.08,
  });

  return mat;
};

/** Warm yellowish-cream atheromatous lipid core material. */
export const createLipidCoreMaterial = (): THREE.MeshPhysicalMaterial => {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(medicalPalette.plaqueLipid),
    roughness: 0.26,
    metalness: 0.0,
    clearcoat: 0.88,
    clearcoatRoughness: 0.18,
    sheen: 0.45,
    sheenColor: new THREE.Color("#fff3a8"),
    emissive: new THREE.Color("#9e6208"),
    emissiveIntensity: 0.36,
    side: THREE.DoubleSide,
  });

  injectProceduralBump(mat, {
    cacheKey: "lipid-core-v1",
    noiseScale: [3.2, 3.2, 3.2],
    bumpStrength: 0.16,
    clearcoatBumpFactor: 0.45,
    ridgeTintDark: new THREE.Color("#b57e16"),
    ridgeTintLight: new THREE.Color("#ffe780"),
    tintBlend: 0.48,
    roughnessJitter: 0.16,
  });

  return mat;
};

/** Glowing warm yellow necrotic core material leaking from ruptured cap. */
export const createRuptureLeakMaterial = (): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffdc4d"),
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 0.96,
    clearcoatRoughness: 0.1,
    emissive: new THREE.Color("#ffb014"),
    emissiveIntensity: 0.85,
  });

/** Pale-lilac activated platelet material. */
export const createPlateletMaterial = (): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#cbb5f2"),
    roughness: 0.32,
    metalness: 0.0,
    clearcoat: 0.72,
    clearcoatRoughness: 0.20,
    sheen: 0.82,
    sheenRoughness: 0.26,
    sheenColor: new THREE.Color("#f5ecff"),
    emissive: new THREE.Color("#493275"),
    emissiveIntensity: 0.38,
  });

/** Wet, glossy dark-red gelatinous thrombus mass. */
export const createThrombusMaterial = (): THREE.MeshPhysicalMaterial => {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#6e0a15"),
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.90,
    clearcoatRoughness: 0.16,
    sheen: 0.55,
    sheenColor: new THREE.Color("#d42232"),
    emissive: new THREE.Color("#36040a"),
    emissiveIntensity: 0.46,
  });

  injectProceduralBump(mat, {
    cacheKey: "thrombus-v4",
    noiseScale: [1.6, 1.6, 1.6],
    bumpStrength: 0.09,
    clearcoatBumpFactor: 0.25,
    ridgeTintDark: new THREE.Color("#2e0308"),
    ridgeTintLight: new THREE.Color("#a81624"),
    tintBlend: 0.48,
    roughnessJitter: 0.10,
  });

  return mat;
};

/** Silky cream-ivory fibrin strands weaving through the thrombus. */
export const createFibrinMaterial = (): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#fbf1da"),
    roughness: 0.32,
    metalness: 0.0,
    clearcoat: 0.48,
    clearcoatRoughness: 0.24,
    sheen: 0.88,
    sheenColor: new THREE.Color("#fffdf7"),
    emissive: new THREE.Color("#705f41"),
    emissiveIntensity: 0.46,
  });

/** Precision surgical cobalt-chrome diamond-lattice coronary stent material. */
export const createStentMaterial = (): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#edf4fb"),
    metalness: 0.80,
    roughness: 0.16,
    clearcoat: 0.65,
    clearcoatRoughness: 0.12,
    emissive: new THREE.Color("#56697a"),
    emissiveIntensity: 0.36,
    envMapIntensity: 2.0,
  });

/** Small glossy golden-yellow LDL particle material. */
export const createLdlMaterial = (): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#ffe042"),
    roughness: 0.15,
    metalness: 0.0,
    clearcoat: 0.95,
    clearcoatRoughness: 0.10,
    emissive: new THREE.Color("#c98706"),
    emissiveIntensity: 0.68,
  });

/** Soft additive volumetric light haze material with smooth radial falloff. */
export const createVolumetricGlowMaterial = (hexColor: string, opacity: number): THREE.ShaderMaterial =>
  new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(hexColor) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        vec2 centered = vUv * 2.0 - 1.0;
        float r = length(centered);
        float falloff = pow(clamp(1.0 - r, 0.0, 1.0), 2.6);
        gl_FragColor = vec4(uColor, falloff * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

/** Build a procedural studio light environment texture via PMREM for metallic stent & wet highlights. */
export const createProceduralStudioEnv = (renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget => {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#2b0509");

  const domeGeo = new THREE.SphereGeometry(20, 24, 16);
  const domeMat = new THREE.MeshBasicMaterial({ color: "#3d0a10", side: THREE.BackSide });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  // Warm overhead & key studio softbox strips for crisp chrome reflections on stent & wet clearcoat
  const strips: Array<{ pos: [number, number, number]; look: [number, number, number]; size: [number, number]; color: string }> = [
    { pos: [0, 9, 4], look: [0, 0, 0], size: [14, 5], color: "#ffffff" },
    { pos: [-8, 4, -2], look: [0, 0, 0], size: [10, 4], color: "#ffe7db" },
    { pos: [8, 2, -4], look: [0, 0, 0], size: [9, 4], color: "#e6f2ff" },
    { pos: [0, -9, 2], look: [0, 0, 0], size: [10, 4], color: "#8f1822" },
    { pos: [0, 2, -12], look: [0, 0, 0], size: [10, 9], color: "#ff9b85" },
  ];

  const stripGeos: THREE.BufferGeometry[] = [domeGeo];
  const stripMats: THREE.Material[] = [domeMat];
  for (const s of strips) {
    const g = new THREE.PlaneGeometry(s.size[0], s.size[1]);
    const m = new THREE.MeshBasicMaterial({ color: s.color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...s.pos);
    mesh.lookAt(...s.look);
    envScene.add(mesh);
    stripGeos.push(g);
    stripMats.push(m);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromScene(envScene, 0.045);

  pmrem.dispose();
  for (const g of stripGeos) g.dispose();
  for (const m of stripMats) m.dispose();

  return rt;
};
