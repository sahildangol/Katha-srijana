import React from "react";
import { colors, font } from "../theme";

/** Dark editorial surface used for live data: quotes, rates, counters. */
export const DarkBoard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => (
  <div
    style={{
      borderRadius: 26,
      background: "linear-gradient(150deg, #131A16 0%, #0A0E0C 100%)",
      border: "1px solid rgba(255,182,39,0.25)",
      boxShadow: "0 30px 70px rgba(15,22,18,0.32), inset 0 1px 0 rgba(255,255,255,0.06)",
      ...style,
    }}
  >
    {children}
  </div>
);

const MicroTag: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  spacing?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 15, color = colors.gold, spacing = 2.8, style }) => (
  <div
    style={{
      fontFamily: font,
      fontSize: size,
      fontWeight: 700,
      letterSpacing: spacing,
      textTransform: "uppercase",
      color,
      lineHeight: 1.2,
      ...style,
    }}
  >
    {children}
  </div>
);

export type QuoteBoardSpark = {
  /** 0..1 draw-on progress. */
  progress: number;
  positive?: boolean;
  width?: number;
  height?: number;
};

/**
 * Quote board: a labelled dark panel with one large tabular value, an optional
 * timestamp, footer and trend line. All copy is passed in; the value stays a
 * single line so it can never reflow mid-count.
 */
export const QuoteBoard: React.FC<{
  label: string;
  timestamp?: string;
  /** Pre-formatted value, e.g. "$5,591.61" or "Rs 3,39,300". */
  value?: React.ReactNode;
  /** Shown until `reveal` crosses zero. */
  placeholder?: React.ReactNode;
  footer?: string;
  /** 0..1 — gates the value and the timestamp. */
  reveal?: number;
  spark?: QuoteBoardSpark | null;
  valueSize?: number;
  padding?: string;
  style?: React.CSSProperties;
}> = ({
  label,
  timestamp,
  value,
  placeholder,
  footer,
  reveal = 1,
  spark = null,
  valueSize = 68,
  padding = "26px 32px 24px",
  style,
}) => {
  const sparkW = spark?.width ?? 176;
  const sparkH = spark?.height ?? 56;

  return (
    <DarkBoard style={{ padding, ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
        <MicroTag size={15} color={colors.gold} spacing={2.8}>
          {label}
        </MicroTag>
        {timestamp ? (
          <MicroTag size={15} color="rgba(255,255,255,0.68)" spacing={2.4} style={{ opacity: reveal, whiteSpace: "nowrap" }}>
            {timestamp}
          </MicroTag>
        ) : null}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginTop: 14, minHeight: valueSize + 6 }}>
        {reveal > 0.001 && value ? (
          <div
            style={{
              fontFamily: font,
              fontSize: valueSize,
              fontWeight: 700,
              letterSpacing: -1.8,
              lineHeight: 1,
              color: "#FFFFFF",
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
            }}
          >
            {value}
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", minHeight: valueSize }}>{placeholder}</div>
        )}

        {spark ? (
          <svg width={sparkW} height={sparkH} viewBox="0 0 176 56" preserveAspectRatio="none" style={{ flexShrink: 0, opacity: 0.4 + spark.progress * 0.6 }}>
            <path
              d="M2 50 C 28 48, 44 42, 66 36 C 90 28, 110 22, 130 14 C 148 7, 162 6, 174 3"
              fill="none"
              stroke={spark.positive === false ? colors.negative : colors.positive}
              strokeWidth="2.8"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - spark.progress}
            />
            <circle cx={174} cy={3} r="4" fill={colors.positive} opacity={spark.progress > 0.9 ? 1 : 0} />
          </svg>
        ) : null}
      </div>

      {footer ? (
        <MicroTag size={16} color="rgba(255,255,255,0.62)" spacing={4.2} style={{ marginTop: 16 }}>
          {footer}
        </MicroTag>
      ) : null}
    </DarkBoard>
  );
};
