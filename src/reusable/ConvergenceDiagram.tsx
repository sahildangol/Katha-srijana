import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, font } from "../theme";

/**
 * Radial "many inputs -> one result" diagram.
 *
 * Each input is a small icon node whose connector draws toward a dark central
 * hub. Positions, labels, icons and cue times are all passed in, so nothing in
 * this component is story-specific.
 */

export type ConvergenceNode = {
  id: string;
  /** Short uppercase label under the node. */
  label: string;
  /** Scene-local seconds when this input joins the hub. */
  at: number;
  /** Node centre in diagram coordinates. */
  x: number;
  y: number;
  icon?: React.ReactNode;
};

export type ConvergenceHub = {
  /** Hub centre in diagram coordinates. */
  x: number;
  y: number;
  icon?: React.ReactNode;
  /** Small uppercase caption inside the hub. */
  caption?: string;
  /** Scene-local seconds when the hub locks. */
  at?: number;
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

export const ConvergenceDiagram: React.FC<{
  nodes: ConvergenceNode[];
  hub: ConvergenceHub;
  width?: number;
  height?: number;
  nodeSize?: number;
  labelSize?: number;
  hubSize?: number;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  style?: React.CSSProperties;
}> = ({
  nodes,
  hub,
  width = 1080,
  height = 1290,
  nodeSize = 78,
  labelSize = 13,
  hubSize = 196,
  time,
  style,
}) => {
  const localT = useT();
  const t = time ?? localT;
  const hubP = smooth((t - (hub.at ?? 0)) / 0.65);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", ...style }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
      >
        {nodes.map((node) => {
          const p = smooth((t - node.at) / 0.55);
          const curve = `M ${node.x} ${node.y} Q ${(node.x + hub.x) / 2} ${(node.y + hub.y) / 2 - 30} ${hub.x} ${hub.y}`;
          return (
            <path
              key={node.id}
              d={curve}
              pathLength={1}
              fill="none"
              stroke={colors.goldDeep}
              strokeWidth={2.2}
              strokeDasharray="1"
              strokeDashoffset={1 - p}
              opacity={0.55}
            />
          );
        })}
      </svg>

      {nodes.map((node) => {
        const p = smooth((t - node.at) / 0.55);
        return (
          <React.Fragment key={node.id}>
            <div
              style={{
                position: "absolute",
                left: node.x - nodeSize / 2,
                top: node.y - nodeSize / 2,
                width: nodeSize,
                height: nodeSize,
                borderRadius: 999,
                background: "#FFFFFF",
                border: `2px solid rgba(212,175,55,${0.25 + p * 0.65})`,
                boxShadow: "0 14px 32px rgba(23,33,28,0.09)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: 0.25 + p * 0.75,
                transform: `scale(${0.92 + p * 0.08})`,
              }}
            >
              {node.icon}
            </div>
            <div
              style={{
                position: "absolute",
                left: node.x - nodeSize,
                top: node.y + nodeSize / 2 - 7,
                width: nodeSize * 2,
                textAlign: "center",
                opacity: p,
                fontFamily: font,
                fontSize: labelSize,
                fontWeight: 700,
                letterSpacing: 2.0,
                textTransform: "uppercase",
                color: colors.ink,
              }}
            >
              {node.label}
            </div>
          </React.Fragment>
        );
      })}

      <div style={{ position: "absolute", left: hub.x, top: hub.y, transform: "translate(-50%, -50%)" }}>
        <div
          style={{
            width: hubSize,
            height: hubSize,
            borderRadius: 999,
            background: "radial-gradient(circle at 36% 28%, #222C26 0%, #0B0F0D 72%)",
            border: "2px solid rgba(255,182,39,0.65)",
            boxShadow: `0 28px 68px rgba(15,22,18,0.34), 0 0 ${40 + hubP * 30}px rgba(255,182,39,${0.18 + hubP * 0.22})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${1 + hubP * 0.04})`,
          }}
        >
          {hub.icon}
          {hub.caption ? (
            <div
              style={{
                fontFamily: font,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 2.2,
                textTransform: "uppercase",
                color: colors.gold,
                marginTop: 8,
                lineHeight: 1.2,
              }}
            >
              {hub.caption}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
