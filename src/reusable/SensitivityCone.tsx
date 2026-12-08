import React from "react";
import { colors, font } from "../theme";

export interface SensitivityConeProps {
  width?: number;
  height?: number;
  driftProgress?: number;
  time?: number;
  originX?: number;
  originY?: number;
  maxSpread?: number;
  baselineLabel?: string;
  divergenceLabel?: string;
  todayLabel?: string;
  style?: React.CSSProperties;
}

/**
 * Universal sensitivity & forecasting error cone.
 * Renders an opening uncertainty cone with dashed divergence bounds,
 * an oscillating trajectory line, and temporal anchor tags.
 */
export const SensitivityCone: React.FC<SensitivityConeProps> = ({
  width = 780,
  height = 300,
  driftProgress = 0,
  time = 0,
  originX = 300,
  originY = 150,
  maxSpread = 70,
  baselineLabel = "ERROR BAND",
  divergenceLabel = "DRIFT GROWS",
  todayLabel = "TODAY",
  style,
}) => {
  const half = 8 + driftProgress * maxSpread;
  const wob = Math.sin(time * 5.2) * (4 + driftProgress * 18);

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        fontFamily: font,
        ...style,
      }}
    >
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <defs>
          <linearGradient id="sensitivityConeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(245,46,39,0.03)" />
            <stop offset="100%" stopColor="rgba(245,46,39,0.26)" />
          </linearGradient>
        </defs>

        {/* Shaded Divergence Cone */}
        <polygon
          points={`${originX},${originY} ${width},${originY - half} ${width},${originY + half}`}
          fill="url(#sensitivityConeGrad)"
        />

        {/* Central Baseline */}
        <line
          x1={0}
          y1={originY}
          x2={width}
          y2={originY}
          stroke="rgba(23,33,28,0.18)"
          strokeWidth="1.4"
          strokeDasharray="6 6"
        />

        {/* Upper & Lower Dashed Envelopes */}
        {[-1, 1].map((s) => (
          <line
            key={s}
            x1={originX}
            y1={originY}
            x2={width}
            y2={originY + s * half}
            stroke="rgba(245,46,39,0.4)"
            strokeWidth="1.4"
            strokeDasharray="7 7"
            opacity={0.4 + driftProgress * 0.6}
          />
        ))}

        {/* Origin Pillar */}
        <line
          x1={originX}
          y1={originY - 32}
          x2={originX}
          y2={originY + 32}
          stroke="rgba(23,33,28,0.30)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Oscillating Trajectory Line */}
        <path
          d={`M 0 ${originY + wob * 0.2} C 120 ${originY - wob} 200 ${originY + wob * 0.6} ${originX} ${originY + wob * 0.2} S 480 ${originY - wob * 0.8} 560 ${originY + wob * 0.4} S 700 ${originY - wob} ${width} ${originY + wob * 0.3}`}
          fill="none"
          stroke={colors.gold}
          strokeWidth="3"
          strokeLinecap="round"
          opacity={0.65 + driftProgress * 0.3}
        />

        {/* Endpoint Node */}
        <circle
          cx={width}
          cy={originY + wob * 0.3}
          r={5 + driftProgress * 4}
          fill={colors.gold}
        />
      </svg>

      {/* Baseline MicroTag */}
      {baselineLabel ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 12,
            fontFamily: font,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 1.8,
            color: colors.muted,
          }}
        >
          {baselineLabel}
        </div>
      ) : null}

      {/* Divergence Tag */}
      {divergenceLabel ? (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: height - 12,
            opacity: driftProgress,
            fontFamily: font,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 1.6,
            color: "rgba(138,23,19,0.75)",
          }}
        >
          {divergenceLabel}
        </div>
      ) : null}

      {/* Temporal Anchor Tag */}
      {todayLabel ? (
        <div
          style={{
            position: "absolute",
            left: originX,
            top: originY - 54,
            transform: "translateX(-50%)",
            fontFamily: font,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 1.6,
            color: colors.muted,
          }}
        >
          {todayLabel}
        </div>
      ) : null}
    </div>
  );
};
