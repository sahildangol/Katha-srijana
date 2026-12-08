import React from "react";
import { colors, font } from "../theme";

const BRIGHT_GOLD = colors.keyword;

/** Top Series Header in open headroom (safe zone top: 180). */
export const HookHeadroomLockup: React.FC<{
  seriesTitle: string;
  episodeTag: string;
  goldColor?: string;
  style?: React.CSSProperties;
}> = ({ seriesTitle, episodeTag, goldColor = BRIGHT_GOLD, style }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 180,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 14,
      pointerEvents: "none",
      zIndex: 60,
      ...style,
    }}
  >
    <div style={{ width: 24, height: 3, borderRadius: 99, background: goldColor }} />
    <span
      style={{
        fontFamily: font,
        fontSize: 14,
        fontWeight: 800,
        letterSpacing: 3.4,
        color: goldColor,
        textShadow: "0 2px 14px rgba(0,0,0,0.95)",
      }}
    >
      {seriesTitle} · {episodeTag}
    </span>
    <div style={{ width: 24, height: 3, borderRadius: 99, background: goldColor }} />
  </div>
);

/** Red Falling Candlestick SVG Icon */
export const RedCandleIcon: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <line x1="14" y1="2" x2="14" y2="8" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="7" y="8" width="14" height="18" rx="2" fill="#EF4444" />
    <line x1="14" y1="26" x2="14" y2="34" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 24 14 L 30 20 L 24 26" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Green Rising Candlestick SVG Icon */
export const GreenCandleIcon: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <line x1="14" y1="2" x2="14" y2="10" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
    <rect x="7" y="10" width="14" height="18" rx="2" fill="#10B981" />
    <line x1="14" y1="28" x2="14" y2="34" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 24 24 L 30 18 L 24 12" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Single-theme Metric Card for torso overlay (red loss or green profit).
 */
export const HookMetricCard: React.FC<{
  type: "positive" | "negative";
  label: string;
  metric: string;
  style?: React.CSSProperties;
}> = ({ type, label, metric, style }) => {
  const isPositive = type === "positive";
  const accentColor = isPositive ? "#10B981" : "#EF4444";
  const glowColor = isPositive ? "rgba(16, 185, 129, 0.25)" : "rgba(239, 68, 68, 0.25)";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        padding: "16px 30px",
        borderRadius: 22,
        backgroundColor: "rgba(16, 22, 18, 0.92)",
        backdropFilter: "blur(18px)",
        border: `2px solid ${accentColor}`,
        boxShadow: `0 16px 40px rgba(0, 0, 0, 0.65), 0 0 30px ${glowColor}`,
        fontFamily: font,
        ...style,
      }}
    >
      {isPositive ? <GreenCandleIcon size={34} /> : <RedCandleIcon size={34} />}
      <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
        <span style={{ fontSize: 22, fontWeight: 700, color: "rgba(255, 255, 255, 0.75)", letterSpacing: 0.8 }}>
          {label}
        </span>
        <span
          style={{
            fontSize: 34,
            fontWeight: 900,
            color: accentColor,
            letterSpacing: -0.5,
          }}
        >
          {metric}
        </span>
      </div>
    </div>
  );
};

/**
 * Dual-Split Paradox Comparison Board (e.g. -18% Loss vs +25% Profit).
 */
export const HookDivergenceSplit: React.FC<{
  leftLabel: string;
  leftMetric: string;
  rightLabel: string;
  rightMetric: string;
  vsText?: string;
  style?: React.CSSProperties;
}> = ({ leftLabel, leftMetric, rightLabel, rightMetric, vsText = "VS", style }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 16,
      fontFamily: font,
      ...style,
    }}
  >
    {/* Left Loss Pill */}
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 24px",
        borderRadius: 20,
        backgroundColor: "rgba(16, 22, 18, 0.92)",
        border: "1.8px solid rgba(239, 68, 68, 0.6)",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.6)",
      }}
    >
      <RedCandleIcon size={26} />
      <span style={{ fontSize: 18, fontWeight: 700, color: "rgba(255, 255, 255, 0.7)" }}>{leftLabel}</span>
      <span style={{ fontSize: 24, fontWeight: 900, color: "#EF4444" }}>{leftMetric}</span>
    </div>

    {/* Center VS Circle */}
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: "50%",
        backgroundColor: "rgba(255,182,39, 0.18)",
        border: `2px solid ${BRIGHT_GOLD}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: BRIGHT_GOLD,
        fontWeight: 900,
        fontSize: 16,
        boxShadow: "0 0 20px rgba(255,182,39, 0.5)",
      }}
    >
      {vsText}
    </div>

    {/* Right Profit Pill */}
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 24px",
        borderRadius: 20,
        backgroundColor: "rgba(16, 22, 18, 0.92)",
        border: "1.8px solid rgba(16, 185, 129, 0.6)",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.6)",
      }}
    >
      <GreenCandleIcon size={26} />
      <span style={{ fontSize: 18, fontWeight: 700, color: "rgba(255, 255, 255, 0.7)" }}>{rightLabel}</span>
      <span style={{ fontSize: 24, fontWeight: 900, color: "#10B981" }}>{rightMetric}</span>
    </div>
  </div>
);

/**
 * Pulsing Question Mark Badge.
 */
export const HookQuestionPulseBadge: React.FC<{
  pulse?: number;
  size?: number;
  goldColor?: string;
  style?: React.CSSProperties;
}> = ({ pulse = 0.5, size = 66, goldColor = BRIGHT_GOLD, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      backgroundColor: "rgba(255,182,39,0.18)",
      border: `2.5px solid ${goldColor}`,
      boxShadow: `0 0 ${16 + pulse * 18}px rgba(255,182,39,0.6)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: goldColor,
      fontFamily: font,
      fontSize: Math.round(size * 0.6),
      fontWeight: 900,
      transform: `scale(${0.96 + pulse * 0.08})`,
      ...style,
    }}
  >
    ?
  </div>
);
