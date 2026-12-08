import React from "react";
import { colors, font } from "../theme";

export type CandleData = {
  up: boolean;
  bodyH: number;
  wickTop: number;
  wickBot: number;
  label?: string;
  volume?: number;
};

export type CandlestickBoardProps = {
  badge?: string;
  title?: string;
  subtitle?: string;
  candles: CandleData[];
  showTrendline?: boolean;
  trendAngle?: number;
  trendlineColor?: string;
  showVolume?: boolean;
  reveal?: number;
  style?: React.CSSProperties;
};

/**
 * Editorial candlestick progression board with wicks, trendlines, and volume bars.
 * Clean, lightweight, token-driven, and story-independent.
 */
export const CandlestickBoard: React.FC<CandlestickBoardProps> = ({
  badge = "TECHNICAL ANALYSIS",
  title = "Price Trend & Candlestick Dynamics",
  subtitle = "BUYER & SELLER PRESSURE PROFILE",
  candles,
  showTrendline = true,
  trendAngle = -4,
  trendlineColor = colors.positive,
  showVolume = true,
  reveal = 1.0,
  style,
}) => {
  const cardBg = "#FFFFFF";
  const hairline = "rgba(23, 33, 28, 0.12)";
  const green = colors.positive;
  const red = colors.negative;

  return (
    <div
      style={{
        backgroundColor: colors.paper,
        borderRadius: 28,
        border: `1.5px solid ${hairline}`,
        boxShadow: "0 16px 40px rgba(23, 33, 28, 0.08)",
        padding: "32px 36px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        fontFamily: font,
        width: "100%",
        maxWidth: 920,
        ...style,
      }}
    >
      {/* Category Pill */}
      {badge && (
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(37, 99, 235, 0.10)",
            color: "#2563EB",
            border: "1.5px solid rgba(37, 99, 235, 0.40)",
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 0.8,
          }}
        >
          {badge}
        </div>
      )}

      {/* Title & Subtitle */}
      {title && (
        <div style={{ fontSize: 42, fontWeight: 900, color: colors.ink, textAlign: "center", lineHeight: 1.15 }}>
          {title}
        </div>
      )}
      {subtitle && (
        <div style={{ fontSize: 24, fontWeight: 800, color: "#2563EB", letterSpacing: 0.5, textAlign: "center" }}>
          {subtitle}
        </div>
      )}

      {/* Main Candlestick Stage */}
      <div
        style={{
          width: "100%",
          backgroundColor: cardBg,
          borderRadius: 22,
          border: `1.5px solid ${hairline}`,
          padding: "24px 20px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          boxShadow: "0 8px 24px rgba(23, 33, 28, 0.04)",
        }}
      >
        {/* Upper Candlestick Visualization Area */}
        <div
          style={{
            position: "relative",
            height: 240,
            borderBottom: `2px dashed ${hairline}`,
            display: "flex",
            justifyContent: "space-around",
            alignItems: "flex-end",
            paddingBottom: 16,
          }}
        >
          {/* Trendline overlay */}
          {showTrendline && (
            <div
              style={{
                position: "absolute",
                left: 30,
                right: 30,
                bottom: 60,
                height: 3,
                backgroundColor: trendlineColor,
                transform: `rotate(${trendAngle}deg)`,
                opacity: 0.75 * Math.min(1, reveal * 1.5),
              }}
            />
          )}

          {candles.map((c, i) => {
            const candleReveal = Math.min(1, Math.max(0, (reveal - (i / candles.length) * 0.4) / 0.6));
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: 44,
                  zIndex: 2,
                  opacity: candleReveal,
                  transform: `scaleY(${candleReveal})`,
                  transformOrigin: "bottom center",
                }}
              >
                {/* Upper Wick */}
                <div style={{ width: 3, height: c.wickTop, backgroundColor: c.up ? green : red }} />
                {/* Candle Body */}
                <div
                  style={{
                    width: 28,
                    height: c.bodyH,
                    backgroundColor: c.up ? green : red,
                    borderRadius: 4,
                    boxShadow: c.up ? "0 0 16px rgba(43,138,140, 0.35)" : "0 0 16px rgba(245, 46, 39, 0.35)",
                  }}
                />
                {/* Lower Wick */}
                <div style={{ width: 3, height: c.wickBot, backgroundColor: c.up ? green : red }} />
              </div>
            );
          })}
        </div>

        {/* Lower Volume Histogram Area */}
        {showVolume && (
          <div
            style={{
              height: 72,
              display: "flex",
              justifyContent: "space-around",
              alignItems: "flex-end",
              padding: "0 10px",
            }}
          >
            {candles.map((c, i) => {
              const volH = c.volume ?? (c.bodyH * 0.4 + 14);
              return (
                <div
                  key={`vol-${i}`}
                  style={{
                    width: 22,
                    height: volH,
                    backgroundColor: c.up ? "rgba(43,138,140, 0.75)" : "rgba(245, 46, 39, 0.75)",
                    borderRadius: "4px 4px 0 0",
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
