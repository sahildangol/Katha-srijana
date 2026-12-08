import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, font, gradients } from "../theme";

/**
 * Two-node trade conduit.
 *
 * Two institutional nodes joined by a dashed channel. A token travels between
 * them, either direction, as a deal is struck. Node icons, labels, channel
 * badge, and travel progress are props, so the component fits OTC desks,
 * correspondent banking, shipping routes, or any bilateral exchange.
 */

export type ConduitNode = {
  /** Short uppercase label under the node. */
  label: string;
  icon?: React.ReactNode;
  /** Ring and token accent colour. */
  accent?: string;
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (v: number): number => {
  const p = clamp01(v);
  return p * p * (3 - 2 * p);
};

const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const DESIGN_W = 600;
const DESIGN_H = 360;
const NODE_Y = 156;
const NODE_R = 86;
const LEFT_X = 104;
const RIGHT_X = 496;

const DefaultToken: React.FC = () => (
  <div
    style={{
      width: 96,
      height: 44,
      borderRadius: 7,
      background: gradients.goldPlate,
      border: "1.5px solid rgba(255,248,181,0.9)",
      boxShadow: "0 12px 24px rgba(212,175,55,0.30)",
      transform: "perspective(120px) rotateX(16deg)",
    }}
  />
);

const Node: React.FC<{
  node: ConduitNode;
  x: number;
  p: number;
}> = ({ node, x, p }) => {
  const accent = node.accent ?? colors.goldDeep;
  return (
    <div
      style={{
        position: "absolute",
        left: x - NODE_R,
        top: NODE_Y - NODE_R,
        width: NODE_R * 2,
        textAlign: "center",
        opacity: p,
        transform: `scale(${0.92 + p * 0.08})`,
      }}
    >
      <div
        style={{
          width: NODE_R * 2,
          height: NODE_R * 2,
          borderRadius: 999,
          background: "#FFFFFF",
          border: `2px solid ${accent}8C`,
          boxShadow: "0 20px 44px rgba(23,33,28,0.10)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {node.icon}
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: font,
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 2.4,
          color: colors.ink,
        }}
      >
        {node.label}
      </div>
    </div>
  );
};

export const BilateralConduit: React.FC<{
  left: ConduitNode;
  right: ConduitNode;
  /** 0 = resting at the left node, 1 = resting at the right node. */
  progress: number;
  /** Scene-local seconds when each node appears. */
  leftAt?: number;
  rightAt?: number;
  /** Badge over the channel, e.g. "OTC". Omit to hide. */
  channelLabel?: string;
  /** Supporting caption under the diagram. Omit to hide. */
  caption?: string;
  /** Travelling asset; defaults to a gold bar. */
  token?: React.ReactNode;
  /** Travel from right to left instead. */
  reverse?: boolean;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  /** Scale the whole diagram; 1 = 600×360 px. */
  scale?: number;
  style?: React.CSSProperties;
}> = ({
  left,
  right,
  progress,
  leftAt = 0,
  rightAt = 0.25,
  channelLabel,
  caption,
  token,
  reverse = false,
  time,
  scale = 1,
  style,
}) => {
  const localT = useT();
  const t = time ?? localT;

  const leftP = smooth((t - leftAt) / 0.6);
  const rightP = smooth((t - rightAt) / 0.6);
  const channelP = Math.min(leftP, rightP);
  const travelP = clamp01(progress);

  const startX = LEFT_X + NODE_R;
  const endX = RIGHT_X - NODE_R;
  const tokenX = reverse ? endX - (endX - startX) * travelP : startX + (endX - startX) * travelP;
  const hop = Math.sin(travelP * Math.PI) * 16;

  return (
    <div style={{ width: DESIGN_W * scale, height: DESIGN_H * scale, ...style }}>
      <div
        style={{
          position: "relative",
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <svg width={DESIGN_W} height={DESIGN_H} viewBox={`0 0 ${DESIGN_W} ${DESIGN_H}`} style={{ position: "absolute", inset: 0 }}>
          <line x1={startX} y1={NODE_Y} x2={endX} y2={NODE_Y} stroke="rgba(212,175,55,0.34)" strokeWidth={3} strokeDasharray="8 8" />
          <line
            x1={reverse ? endX : startX}
            y1={NODE_Y}
            x2={tokenX}
            y2={NODE_Y}
            stroke={colors.goldDeep}
            strokeWidth={3.4}
            strokeLinecap="round"
            opacity={channelP}
          />
        </svg>

        <Node node={left} x={LEFT_X} p={leftP} />
        <Node node={right} x={RIGHT_X} p={rightP} />

        {channelLabel ? (
          <div
            style={{
              position: "absolute",
              left: DESIGN_W / 2 - 54,
              top: NODE_Y - NODE_R - 30,
              width: 108,
              height: 42,
              borderRadius: 999,
              background: colors.ink,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: channelP,
              boxShadow: "0 12px 26px rgba(15,22,18,0.20)",
              fontFamily: font,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 3,
              color: colors.gold,
            }}
          >
            {channelLabel}
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            left: tokenX - 48,
            top: NODE_Y - 22 - hop,
            width: 96,
            height: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: Math.min(1, channelP * Math.min(1, travelP * 3)),
            pointerEvents: "none",
          }}
        >
          {token ?? <DefaultToken />}
        </div>

        {caption ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 302,
              textAlign: "center",
              fontFamily: font,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 3.2,
              color: colors.muted,
              opacity: channelP,
            }}
          >
            {caption}
          </div>
        ) : null}
      </div>
    </div>
  );
};
