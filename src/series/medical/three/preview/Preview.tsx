import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { keyframes, linearKeys } from "../../../../reusable/motion";
import { HEIGHT, WIDTH } from "../../../../theme";
import { integrateKeys } from "../../flow";
import { ArteryFlythrough3D } from "../ArteryFlythrough3D";

// Flow speed profile matching the 480-frame (16s) preview story:
// 0-4.0s healthy, slows during plaque/rupture/platelets, stops completely during clot seal (11.0-13.33s), resumes with stent (13.33-16.0s)
const FLOW_SPEED_KEYS: [number, number][] = [
  [0.0, 1.0],
  [4.2, 1.0],
  [6.6, 0.72],
  [8.6, 0.54],
  [10.8, 0.28],
  [12.1, 0.0],
  [13.5, 0.0],
  [14.6, 0.92],
  [16.0, 1.0],
];

export const Artery3DPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // 0-120 (0-4s): healthy travel; gently continues creeping closer for pathology hero shots
  const camZ = keyframes(t, [
    [0.0, 0.0],
    [4.0, 0.65],
    [6.67, 0.78],
    [11.0, 0.92],
    [16.0, 1.0],
  ]);

  const camRoll = keyframes(t, [
    [0.0, -0.06],
    [4.0, 0.08],
    [8.67, -0.04],
    [13.33, 0.06],
    [16.0, 0.0],
  ]);

  const ldl = keyframes(t, [
    [3.8, 0.0],
    [4.3, 0.15],
    [6.3, 1.0],
  ]);

  const plaque = keyframes(t, [
    [4.0, 0.0],
    [6.5, 1.0],
  ]);

  const rupture = keyframes(t, [
    [6.67, 0.0],
    [8.55, 1.0],
  ]);

  const platelets = keyframes(t, [
    [8.67, 0.0],
    [10.9, 1.0],
  ]);

  const clot = keyframes(t, [
    [11.0, 0.0],
    [13.15, 1.0],
  ]);

  const stent = keyframes(t, [
    [13.33, 0.0],
    [15.65, 1.0],
  ]);

  const speed = linearKeys(t, FLOW_SPEED_KEYS);
  const flowPhase = integrateKeys(FLOW_SPEED_KEYS, t);

  return (
    <AbsoluteFill style={{ backgroundColor: "#210307" }}>
      <ArteryFlythrough3D
        t={t}
        width={WIDTH}
        height={HEIGHT}
        speed={speed}
        flowPhase={flowPhase}
        camZ={camZ}
        camRoll={camRoll}
        ldl={ldl}
        plaque={plaque}
        rupture={rupture}
        platelets={platelets}
        clot={clot}
        stent={stent}
      />
    </AbsoluteFill>
  );
};
