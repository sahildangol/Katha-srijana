import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, font } from "../theme";

/**
 * Configurable analog clock header.
 *
 * Renders one or more clock faces with a formatted time label under each and an
 * optional shared caption. Use it for market sessions, auction times, or any
 * moment where two timezones must be compared side by side. Nothing here is
 * story-specific: hands, labels, and reveal times are passed in.
 */

export type ClockSpec = {
  /** 0-23; the dial normalises to a 12-hour face. */
  hour: number;
  minute: number;
  /** Pre-formatted label under the dial, e.g. "10:30 AM". */
  label: string;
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

const ClockFace: React.FC<{
  spec: ClockSpec;
  size: number;
  accent: string;
  ink: string;
  p: number;
}> = ({ spec, size, accent, ink, p }) => {
  const hAngle = ((spec.hour % 12) + spec.minute / 60) * 30;
  const mAngle = spec.minute * 6;
  const c = size / 2;

  return (
    <div style={{ width: size, textAlign: "center", opacity: p, transform: `scale(${0.92 + p * 0.08})` }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
        <circle cx={c} cy={c} r={c - 6} fill="#FFFFFF" stroke="rgba(23,33,28,0.16)" strokeWidth={2} />
        <circle cx={c} cy={c} r={c - 14} fill="none" stroke={accent} strokeOpacity={0.55} strokeWidth={1.5} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          const outer = c - 18;
          const inner = i % 3 === 0 ? outer - 14 : outer - 8;
          return (
            <line
              key={i}
              x1={c + Math.sin(a) * inner}
              y1={c - Math.cos(a) * inner}
              x2={c + Math.sin(a) * outer}
              y2={c - Math.cos(a) * outer}
              stroke={i % 3 === 0 ? ink : "rgba(23,33,28,0.35)"}
              strokeWidth={i % 3 === 0 ? 3 : 1.5}
            />
          );
        })}
        <line
          x1={c}
          y1={c}
          x2={c + Math.sin((hAngle * Math.PI) / 180) * (size * 0.22)}
          y2={c - Math.cos((hAngle * Math.PI) / 180) * (size * 0.22)}
          stroke={ink}
          strokeWidth={size * 0.032}
          strokeLinecap="round"
        />
        <line
          x1={c}
          y1={c}
          x2={c + Math.sin((mAngle * Math.PI) / 180) * (size * 0.33)}
          y2={c - Math.cos((mAngle * Math.PI) / 180) * (size * 0.33)}
          stroke={accent}
          strokeWidth={size * 0.018}
          strokeLinecap="round"
        />
        <circle cx={c} cy={c} r={size * 0.032} fill={colors.gold} stroke={ink} strokeWidth={size * 0.014} />
      </svg>
      <div
        style={{
          fontFamily: font,
          fontSize: Math.round(size * 0.136),
          fontWeight: 700,
          letterSpacing: -0.6,
          color: ink,
          marginTop: 8,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {spec.label}
      </div>
    </div>
  );
};

export const ClockDial: React.FC<{
  clocks: ClockSpec[];
  /** Scene-local seconds when the first dial appears. */
  at?: number;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  /** Shared caption under the dials, e.g. "LONDON TIME". */
  caption?: string;
  size?: number;
  gap?: number;
  accent?: string;
  ink?: string;
  /** Extra delay between dials, in seconds. */
  stagger?: number;
  style?: React.CSSProperties;
}> = ({
  clocks,
  at = 0,
  time,
  caption,
  size = 220,
  gap = 70,
  accent = colors.goldDeep,
  ink = colors.ink,
  stagger = 0.12,
  style,
}) => {
  const localT = useT();
  const t = time ?? localT;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...style }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", gap }}>
        {clocks.map((spec, i) => (
          <ClockFace
            key={`${spec.label}-${i}`}
            spec={spec}
            size={size}
            accent={accent}
            ink={ink}
            p={smooth((t - at - i * stagger) / 0.7)}
          />
        ))}
      </div>
      {caption ? (
        <div
          style={{
            marginTop: 24,
            fontFamily: font,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 3.6,
            color: colors.muted,
            opacity: smooth((t - at - stagger * clocks.length) / 0.6),
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
};
