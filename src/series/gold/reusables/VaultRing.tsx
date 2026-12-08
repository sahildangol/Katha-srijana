import React from "react";

export interface VaultRingProps {
  size?: number;
  spin?: number;
  opacity?: number;
  color?: string;
  style?: React.CSSProperties;
}

/**
 * Signature concentric vault gear ring for The Gold Files series.
 * Features 48 precision radial tick marks and multi-tiered concentric gauge tracks.
 */
export const VaultRing: React.FC<VaultRingProps> = ({
  size = 520,
  spin = 0,
  opacity = 0.45,
  color = "#D4AF37",
  style,
}) => {
  const ticks = Array.from({ length: 48 }, (_, i) => i * 7.5);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 600 600"
      style={{
        position: "absolute",
        opacity,
        transform: `rotate(${spin}deg)`,
        pointerEvents: "none",
        ...style,
      }}
    >
      <circle cx="300" cy="300" r="282" fill="none" stroke={color} strokeWidth="1.2" />
      <circle cx="300" cy="300" r="248" fill="none" stroke={color} strokeWidth="2" opacity="0.65" />
      <circle cx="300" cy="300" r="188" fill="none" stroke={color} strokeWidth="1" opacity="0.45" />
      {ticks.map((angle) => {
        const long = angle % 30 === 0;
        const r1 = long ? 252 : 262;
        const r2 = 274;
        const a = (angle * Math.PI) / 180;
        return (
          <line
            key={angle}
            x1={300 + Math.cos(a) * r1}
            y1={300 + Math.sin(a) * r1}
            x2={300 + Math.cos(a) * r2}
            y2={300 + Math.sin(a) * r2}
            stroke={color}
            strokeWidth={long ? 2.4 : 1}
            opacity={long ? 0.9 : 0.5}
          />
        );
      })}
    </svg>
  );
};
