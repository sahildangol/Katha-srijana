import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FontGate } from "../../../reusable/FontGate";
import { SAFE } from "../../../reusable/layout";
import { clamp01 } from "../../../reusable/timing";
import { colors, font } from "../../../theme";
import { BodyScan, heartCenter } from "../BodyScan";
import { HeartAnatomy } from "../HeartAnatomy";
import { BODY_H, BODY_W } from "../parts/bodyPaths";

const BODY_SIZE = 1000;
const BODY_RENDER_W = Math.round((BODY_SIZE * BODY_W) / BODY_H);
const HEART_FULL_SIZE = 860;
const HEART_STAGE_CX = 540;
const HEART_STAGE_CY = 860;

const STAGE_CLIP_TOP = 310;
const STAGE_CLIP_HEIGHT = 1030;

export const BodyKitPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const scan = interpolate(frame, [0, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const reveal = interpolate(frame, [90, 142], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const heartGlow = interpolate(frame, [90, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const dive = interpolate(frame, [150, 240], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  const sway = interpolate(frame, [240, 260], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const ischemia = interpolate(frame, [244, 296], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const hc = heartCenter(BODY_SIZE);
  const restLeft = HEART_STAGE_CX - BODY_RENDER_W / 2;
  const restTop = 360;
  const targetLeft = HEART_STAGE_CX - hc.x;
  const targetTop = HEART_STAGE_CY - hc.y;

  const bodyLeft = restLeft + (targetLeft - restLeft) * dive;
  const bodyTop = restTop + (targetTop - restTop) * dive;

  // Crossfade over frames 239..241 around exact dive=1 alignment at (540, 860)
  // Keep BodyScan at opacity 1 underneath so HeartAnatomy never blends paper through.
  const heartCrossfade = clamp01((frame - 239) / 2);
  const showBody = frame < 242;
  const showClot = frame >= 242;

  const phaseEyebrow =
    frame < 90
      ? "01 / ANATOMICAL X-RAY SCAN"
      : frame < 150
        ? "02 / THORACIC REVEAL & PULSE"
        : frame < 240
          ? "03 / CORONARY APPROACH"
          : "04 / MYOCARDIAL ISCHEMIA";

  const phaseTitle =
    frame < 90
      ? "Scanning Beneath the Surface"
      : frame < 150
        ? "Heart Nestled in the Chest"
        : frame < 240
          ? "Diving Into the Thoracic Cage"
          : "LAD Occlusion & Tissue Damage";

  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: colors.paper }}>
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
            {phaseEyebrow}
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
            {phaseTitle}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: STAGE_CLIP_TOP,
            height: STAGE_CLIP_HEIGHT,
            overflow: "hidden",
            maskImage: "linear-gradient(to bottom, transparent 0, black 34px, black calc(100% - 34px), transparent 100%)",
          }}
        >
          {showBody ? (
            <div
              style={{
                position: "absolute",
                left: bodyLeft,
                top: bodyTop - STAGE_CLIP_TOP,
              }}
            >
              <BodyScan
                t={t}
                size={BODY_SIZE}
                scan={scan}
                reveal={reveal}
                heartGlow={heartGlow}
                dive={dive}
                breathe={1}
              />
            </div>
          ) : null}

          {heartCrossfade > 0.01 ? (
            <div
              style={{
                position: "absolute",
                left: HEART_STAGE_CX - HEART_FULL_SIZE / 2,
                top: HEART_STAGE_CY - HEART_FULL_SIZE / 2 - STAGE_CLIP_TOP,
                opacity: heartCrossfade,
              }}
            >
              <HeartAnatomy
                t={t}
                size={HEART_FULL_SIZE}
                beat={1}
                arteriesP={1}
                flowP={1}
                highlight={showClot ? "lad" : null}
                blockAt={showClot ? 0.36 : null}
                ischemia={ischemia}
                sway={sway}
              />
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </FontGate>
  );
};
