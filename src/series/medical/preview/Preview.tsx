import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { FontGate } from "../../../reusable/FontGate";
import { SAFE } from "../../../reusable/layout";
import { keyframes, linearKeys, ramp } from "../../../reusable/motion";
import { colors, font } from "../../../theme";
import { ArteryLongSection, ArteryLabelSpec } from "../ArteryLongSection";
import { HeartAnatomy } from "../HeartAnatomy";
import { SymptomBody } from "../SymptomBody";
import { WallWavefront } from "../WallWavefront";
import { integrateKeys } from "../flow";

const FLOW_KEYS: [number, number][] = [
  [0.0, 1.0],
  [1.6, 0.9],
  [2.5, 0.65],
  [3.6, 0.45],
  [4.3, 0.0],
  [6.7, 0.0],
  [7.4, 0.95],
  [8.0, 1.0],
];

const integrateFlow = (t: number): number => integrateKeys(FLOW_KEYS, t);

const SceneHeader: React.FC<{ eyebrow: string; title: string }> = ({ eyebrow, title }) => (
  <div style={{ position: "absolute", left: SAFE.marginX, right: SAFE.marginX, top: 170 }}>
    <div
      style={{
        fontFamily: font,
        fontSize: 20,
        fontWeight: 700,
        letterSpacing: 3.2,
        color: colors.goldDeep,
        textTransform: "uppercase",
      }}
    >
      {eyebrow}
    </div>
    <div
      style={{
        fontFamily: font,
        fontSize: 54,
        fontWeight: 700,
        letterSpacing: -1.4,
        lineHeight: 1.08,
        color: colors.ink,
        marginTop: 10,
      }}
    >
      {title}
    </div>
  </div>
);

const HeartScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0..4.0s (frames 0..120)

  const arteriesP = keyframes(t, [[0, 0], [1.1, 1]]);
  const flowP = keyframes(t, [[0.5, 0], [1.2, 1]]);
  const hasBlock = t >= 1.15;
  const ischemia = keyframes(t, [[1.15, 0], [3.5, 1]]);

  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      <SceneHeader eyebrow="01 / CORONARY ANATOMY" title="LAD Occlusion & Ischemia" />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 390,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <HeartAnatomy
          t={t}
          size={840}
          beat={1}
          arteriesP={arteriesP}
          flowP={flowP}
          highlight="lad"
          blockAt={hasBlock ? 0.36 : null}
          ischemia={ischemia}
        />
      </div>
    </AbsoluteFill>
  );
};

const ARTERY_LABELS: ArteryLabelSpec[] = [
  { text: "LDL & FOAM CELLS", x: 430, y: 374, at: 0.6 },
  { text: "FIBROUS CAP", x: 510, y: 278, at: 1.8 },
  { text: "THROMBUS", x: 448, y: 214, at: 3.8 },
  { text: "CORONARY STENT", x: 526, y: 188, at: 6.4 },
];

const ArteryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0..8.0s (frames 120..360)

  const ldl = keyframes(t, [[0.0, 0], [0.95, 1]]);
  const macrophages = keyframes(t, [[0.45, 0], [1.55, 1]]);
  const plaque = keyframes(t, [[0.9, 0], [2.25, 1]]);
  const rupture = keyframes(t, [[2.2, 0], [3.0, 1]]);
  const platelets = keyframes(t, [[2.6, 0], [3.7, 1]]);
  const clot = keyframes(t, [[3.45, 0], [4.7, 1]]);
  const flow = linearKeys(t, FLOW_KEYS);
  const flowPhase = integrateFlow(t);
  const wire = keyframes(t, [[4.9, 0], [5.6, 1]]);
  const balloon = keyframes(t, [[5.55, 0], [6.35, 1]]);
  const stent = keyframes(t, [[6.45, 0], [7.85, 1]]);

  const phaseTitle =
    t < 2.2
      ? "Plaque Builds Inside the Wall"
      : t < 3.5
        ? "Fibrous Cap Rupture"
        : t < 5.0
          ? "Acute Thrombus Occlusion"
          : t < 6.5
            ? "Guidewire & Balloon Angioplasty"
            : "Stent Deployment & Flow Restored";

  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      <SceneHeader eyebrow="02 / ARTERIAL PATHOLOGY & PCI" title={phaseTitle} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 470,
          display: "flex",
          justifyContent: "center",
          opacity: ramp(t, 0, 0.25),
        }}
      >
        <ArteryLongSection
          t={t}
          w={980}
          h={572}
          flow={flow}
          flowPhase={flowPhase}
          ldl={ldl}
          macrophages={macrophages}
          plaque={plaque}
          rupture={rupture}
          platelets={platelets}
          clot={clot}
          wire={wire}
          balloon={balloon}
          stent={stent}
          labels={ARTERY_LABELS}
        />
      </div>
    </AbsoluteFill>
  );
};

const WavefrontScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0..4.0s (frames 360..480)

  const spread = keyframes(t, [[0.25, 0], [3.55, 1]]);
  const minutes = linearKeys(t, [[0.25, 0], [3.55, 360]]);

  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      <SceneHeader eyebrow="03 / TIME IS MUSCLE" title="Transmural Necrosis Wavefront" />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 490,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <WallWavefront t={t} w={950} h={538} spread={spread} minutes={minutes} clockAt={0.12} />
      </div>
    </AbsoluteFill>
  );
};

const SYMPTOM_ZONES = [
  { id: "chest" as const, at: 0.2, label: "SUBSTERNAL CHEST" },
  { id: "leftArm" as const, at: 0.85, label: "LEFT ARM" },
  { id: "jaw" as const, at: 1.5, label: "JAW & NECK" },
  { id: "back" as const, at: 2.15, label: "UPPER BACK" },
];

const SymptomScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps; // 0..4.0s (frames 480..600)

  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      <SceneHeader eyebrow="04 / CLINICAL PRESENTATION" title="Referred Ischemic Pain Zones" />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 410,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <SymptomBody t={t} size={860} zones={SYMPTOM_ZONES} />
      </div>
    </AbsoluteFill>
  );
};

export const MedicalKitPreview: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      <Sequence durationInFrames={120}>
        <HeartScene />
      </Sequence>
      <Sequence from={120} durationInFrames={240}>
        <ArteryScene />
      </Sequence>
      <Sequence from={360} durationInFrames={120}>
        <WavefrontScene />
      </Sequence>
      <Sequence from={480} durationInFrames={120}>
        <SymptomScene />
      </Sequence>
    </AbsoluteFill>
  </FontGate>
);
