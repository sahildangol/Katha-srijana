import { ThreeCanvas } from "@remotion/three";
import React from "react";
import * as THREE from "three";
import { HEIGHT, WIDTH } from "../../../theme";
import { ArteryScene3D } from "./ArteryScene3D";

export type ArteryFlythrough3DProps = {
  /** Scene clock in seconds (all animation is deterministic from t / flowPhase). */
  t: number;
  /** Canvas width in px (default 1080). */
  width?: number;
  /** Canvas height in px (default 1920). */
  height?: number;
  /** 0..1 blood flow speed multiplier (used when flowPhase is omitted; at 0 cells hang still, gently drifting). */
  speed?: number;
  /** Precomputed cumulative flow distance (preferred when decelerating/stopping cleanly). */
  flowPhase?: number;
  /** 0..1 normalized camera travel along the curved coronary artery. */
  camZ?: number;
  /** Slow camera roll angle in radians. */
  camRoll?: number;
  /** 0..1 yellowish-cream lipid bulge with thin glossy fibrous cap narrowing lumen up to ~60%. */
  plaque?: number;
  /** 0..1 jagged crack opening in the fibrous cap with warm yellow core material leaking out. */
  rupture?: number;
  /** 0..1 pale-lilac spiky platelets swarming and adhering at the crack. */
  platelets?: number;
  /** 0..1 dark-red thrombus with cream fibrin strands sealing the lumen; RBCs pile up against it. */
  clot?: number;
  /** 0..1 metallic diamond-lattice stent expanding against the wall, compressing plaque and widening lumen. */
  stent?: number;
  /** 0..1 small yellow LDL spheres drifting into the arterial wall. */
  ldl?: number;
  /** Optional base lumen colour override. */
  tint?: string;
  /** Optional outer container style. */
  style?: React.CSSProperties;
};

/**
 * Procedural 3D coronary-artery fly-through powered by @remotion/three and Three.js.
 * Frame-driven and 100% deterministic from props with zero external models or textures.
 */
export const ArteryFlythrough3D: React.FC<ArteryFlythrough3DProps> = ({
  t,
  width = WIDTH,
  height = HEIGHT,
  speed = 1,
  flowPhase,
  camZ = 0,
  camRoll = 0,
  plaque = 0,
  rupture = 0,
  platelets = 0,
  clot = 0,
  stent = 0,
  ldl = 0,
  tint,
  style,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        backgroundColor: "#210307",
        ...style,
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        dpr={[1, 1]}
        camera={{ fov: 56, near: 0.08, far: 90 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
        }}
      >
        <ArteryScene3D
          t={t}
          speed={speed}
          flowPhase={flowPhase}
          camZ={camZ}
          camRoll={camRoll}
          plaque={plaque}
          rupture={rupture}
          platelets={platelets}
          clot={clot}
          stent={stent}
          ldl={ldl}
          tint={tint}
        />
      </ThreeCanvas>

      {/* Subtle medical-grade dark crimson lens vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(28, 3, 7, 0) 48%, rgba(20, 2, 5, 0.36) 80%, rgba(12, 1, 3, 0.68) 100%)",
        }}
      />
    </div>
  );
};
