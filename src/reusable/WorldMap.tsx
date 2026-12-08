import React from "react";
import { colors } from "../theme";
import {
  WORLD_H,
  WORLD_W,
  bankNodes,
  landPath,
} from "./worldGeometry";
import { clamp01 } from "./timing";

export type MapDot = { x: number; y: number };
export type MapHighlight = { path: string; fill: string; stroke?: string; opacity?: number };
export type MapLabel = { text: string; left: string; top: string; color?: string; background?: string };
export type MapArrow = { from: [number, number]; to: [number, number] };

/**
 * Generic equirectangular world map. Country highlights, labels, arrows and
 * dots are all passed in; nothing in this component is story-specific.
 */
export const WorldMap: React.FC<{
  width?: number;
  land?: string;
  stroke?: string;
  highlights?: MapHighlight[];
  labels?: MapLabel[];
  arrows?: MapArrow[];
  arrowP?: number;
  dots?: MapDot[];
  nodeP?: number;
  style?: React.CSSProperties;
}> = ({
  width = 920,
  land = "rgba(23,33,28,0.10)",
  stroke = "rgba(23,33,28,0.26)",
  highlights = [],
  labels = [],
  arrows = [],
  arrowP = 0,
  dots = bankNodes,
  nodeP = 0,
  style,
}) => {
  const h = (width * WORLD_H) / WORLD_W;
  return (
    <div style={{ width, height: h, position: "relative", ...style }}>
      <svg viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} width={width} height={h} style={{ display: "block" }}>
        <path d={landPath} fill={land} stroke={stroke} strokeWidth={0.9} />

        {highlights.map((item, i) => (
          <path key={`h${i}`} d={item.path} fill={item.fill} stroke={item.stroke ?? item.fill} strokeWidth={1.5} opacity={item.opacity ?? 1} />
        ))}

        {dots.map((n, i) => (
          <g key={`${n.x}-${n.y}`} opacity={clamp01((nodeP - (i % 10) * 0.045) / 0.4)}>
            <circle cx={n.x} cy={n.y} r={16} fill="rgba(43,138,140,0.20)" stroke={colors.positive} strokeWidth={2.4} />
            <circle cx={n.x} cy={n.y} r={6} fill={colors.ink} />
          </g>
        ))}

        {arrowP > 0
          ? arrows.map((a, i) => (
              <g key={`a${i}`} opacity={arrowP}>
                <path
                  d={`M${a.from[0]} ${a.from[1]} Q ${(a.from[0] + a.to[0]) / 2} ${a.from[1] - 70} ${a.to[0]} ${a.to[1]}`}
                  fill="none"
                  stroke={colors.negative}
                  strokeWidth={3}
                  strokeDasharray="9 7"
                  strokeDashoffset={(1 - arrowP) * 80}
                />
                <text x={(a.from[0] + a.to[0]) / 2} y={a.from[1] - 66} textAnchor="middle" fontFamily="Poppins, sans-serif" fontSize="30" fontWeight="700" fill={colors.negative}>
                  ✕
                </text>
              </g>
            ))
          : null}
      </svg>

      {labels.map((label, i) => (
        <div
          key={`l${i}`}
          style={{
            position: "absolute",
            left: label.left,
            top: label.top,
            fontFamily: "Poppins, sans-serif",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 1.6,
            color: label.color ?? colors.ink,
            backgroundColor: label.background ?? "rgba(255,255,255,0.86)",
            padding: "3px 9px",
            borderRadius: 8,
          }}
        >
          {label.text}
        </div>
      ))}
    </div>
  );
};
