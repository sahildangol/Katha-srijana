import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { font, katha } from "../../../theme";
import { FontGate } from "../../FontGate";
import { springIn } from "../../motion";
import { Rider, type HelmetMode, type RiderMood } from "../../Rider";
import { StreetStage } from "../../StreetStage";

type Beat = {
  mood: RiderMood;
  helmet: HelmetMode;
  glasses?: boolean;
  honk?: boolean;
  wobble?: number;
  night?: boolean;
  speed: number;
  label: string;
};

const BEATS: Beat[] = [
  { mood: "neutral", helmet: "on", speed: 0.65, label: "01 · neutral" },
  { mood: "smug", helmet: "on", honk: true, speed: 0.25, label: "02 · smug + honk" },
  { mood: "sneaky", helmet: "on", speed: 0.78, label: "03 · sneaky" },
  {
    mood: "cool",
    helmet: "mirror",
    glasses: true,
    speed: 0.72,
    label: "04 · cool + glasses + helmet mirror",
  },
  {
    mood: "wobbly",
    helmet: "off",
    wobble: 0.85,
    night: true,
    speed: 0.55,
    label: "05 · wobbly + night",
  },
  { mood: "guilty", helmet: "off", speed: 0.45, label: "06 · guilty" },
];

const SimpleCircleSign: React.FC = () => (
  <svg width={84} height={84} viewBox="0 0 84 84">
    <defs>
      <radialGradient id="streetkit-sign-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor={katha.lokta} />
        <stop offset="100%" stopColor="#D6CCB9" />
      </radialGradient>
    </defs>
    <circle
      cx={42}
      cy={42}
      r={37}
      fill="url(#streetkit-sign-grad)"
      stroke={katha.ink}
      strokeWidth={4}
    />
    <circle
      cx={42}
      cy={42}
      r={28}
      fill="none"
      stroke={katha.sindoor}
      strokeWidth={9}
    />
    <line
      x1={24}
      y1={60}
      x2={60}
      y2={24}
      stroke={katha.sindoor}
      strokeWidth={8}
      strokeLinecap="round"
    />
  </svg>
);

export const StreetPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const beatIdx = Math.min(BEATS.length - 1, Math.floor(frame / 30));
  const beat = BEATS[beatIdx];
  const beatStart = beatIdx;
  const pop = springIn(t, beatStart, 210, 16);
  const scroll = t * 135;

  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: katha.lokta }}>
        {/* Header strip above stage */}
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            top: 170,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <div
            style={{
              fontFamily: font,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: 3,
              color: katha.tealDeep,
            }}
          >
            STREET KIT
          </div>
          <div
            style={{
              fontFamily: font,
              fontSize: 32,
              fontWeight: 800,
              color: katha.ink,
              transform: `scale(${0.92 + 0.08 * pop})`,
            }}
          >
            {beat.label}
          </div>
        </div>

        {/* Main Kathmandu street stage at top ~ y 380 */}
        <div style={{ position: "absolute", left: 0, top: 380 }}>
          <StreetStage
            t={t}
            scroll={scroll}
            height={900}
            night={Boolean(beat.night)}
            cars={[
              {
                x: 135,
                color: katha.sindoor,
                kind: "car",
                honk: beatIdx === 1,
              },
              {
                x: 785,
                color: katha.tealDeep,
                kind: "bike",
              },
              {
                x: 975,
                color: "#EBE4D5",
                kind: "micro",
              },
            ]}
            friend={{ x: 880, wave: true }}
            sign={{ x: 148, children: <SimpleCircleSign /> }}
          >
            <Rider
              t={t}
              x={435}
              y={836}
              scale={0.9}
              speed={beat.speed}
              mood={beat.mood}
              helmet={beat.helmet}
              glasses={Boolean(beat.glasses)}
              honk={Boolean(beat.honk)}
              wobble={beat.wobble ?? 0}
              night={Boolean(beat.night)}
            />
          </StreetStage>
        </div>
      </AbsoluteFill>
    </FontGate>
  );
};
