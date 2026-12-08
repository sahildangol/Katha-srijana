import React from "react";
import { colors, font } from "../../../theme";
import { SAFE } from "../../../reusable/layout";

export interface EncryptedFactorToken {
  label: string;
  bg?: string;
  color?: string;
}

export interface EncryptedCardProps {
  title?: string;
  badge?: string;
  factors?: EncryptedFactorToken[];
  operator?: string;
  progress?: number; // 0 to 1
  pulse?: number;    // 0 to 1
  blurPx?: number;
  statusLabel?: string;
  style?: React.CSSProperties;
}

/**
 * Confidential / Classified blurred preview card for suspense hooks and reveal buildups.
 * Features lock icon header, frosted blurred formula silhouette, animated decryption
 * laser sweep, and high-precision progress meter.
 */
export const EncryptedCard: React.FC<EncryptedCardProps> = ({
  title = "THE PREDICTION FORMULA",
  badge = "LOCKED",
  factors = [
    { label: "FACTOR 1", bg: "#F59E0B", color: "#17211C" },
    { label: "CONSTANT", bg: "#7df527", color: "#17211C" },
    { label: "FACTOR 2", bg: "#f52e27", color: "#FFFFFF" },
    { label: "FACTOR 3", bg: "#3FBF00", color: "#FFFFFF" },
  ],
  operator = "×",
  progress = 0.25,
  pulse = 0.5,
  blurPx = 14,
  statusLabel = "UNLOCKING FORMULA...",
  style,
}) => {
  const brightGold = "#FFE033";
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.marginX,
        right: SAFE.marginX,
        top: 875,
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          padding: "26px 28px 24px",
          borderRadius: 26,
          background: "#FFFFFF",
          border: `2.5px solid ${brightGold}`,
          boxShadow: `0 32px 85px rgba(10,16,13,0.38), 0 0 ${20 + pulse * 20}px rgba(255,224,51,0.4)`,
          overflow: "hidden",
        }}
      >
        {/* Header: Padlock & Title */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background: "rgba(255, 215, 0, 0.12)",
                border: `2px solid ${brightGold}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: colors.goldDeep,
                boxShadow: `0 0 ${12 + pulse * 14}px rgba(255,224,51,0.5)`,
              }}
            >
              <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <div style={{ fontFamily: font, fontSize: 26, fontWeight: 900, color: colors.ink, letterSpacing: -0.5 }}>
              {title}
            </div>
          </div>

          <div
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              background: "rgba(255,224,51,0.20)",
              border: `1.8px solid ${brightGold}`,
              fontFamily: font,
              fontSize: 13,
              fontWeight: 800,
              color: colors.goldDeep,
              letterSpacing: 1.6,
            }}
          >
            {badge}
          </div>
        </div>

        {/* Frosted Equation Silhouette */}
        <div
          style={{
            marginTop: 20,
            height: 180,
            borderRadius: 18,
            background: "rgba(247,248,244,0.95)",
            border: "1.5px solid rgba(23,33,28,0.08)",
            position: "relative",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 22px",
          }}
        >
          <div
            style={{
              filter: `blur(${blurPx}px)`,
              opacity: 0.85,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            {factors.map((f, i) => (
              <React.Fragment key={f.label + i}>
                <div
                  style={{
                    padding: "10px 18px",
                    borderRadius: 12,
                    background: f.bg || "#F59E0B",
                    fontFamily: font,
                    fontSize: 26,
                    fontWeight: 800,
                    color: f.color || colors.ink,
                  }}
                >
                  {f.label}
                </div>
                {i < factors.length - 1 && (
                  <span style={{ fontSize: 36, fontWeight: 900, color: colors.goldDeep }}>
                    {operator}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Glowing sweep effect */}
          <div
            style={{
              position: "absolute",
              top: -80,
              bottom: -80,
              left: `${progress * 140 - 20}%`,
              width: 90,
              background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,224,51,0.5) 50%, rgba(255,255,255,0) 100%)",
              transform: "rotate(18deg)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* Decryption Progress Meter */}
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span
              style={{
                fontFamily: font,
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 2.2,
                color: colors.goldDeep,
                textTransform: "uppercase",
              }}
            >
              {statusLabel}
            </span>
            <span style={{ fontFamily: font, fontSize: 14, fontWeight: 800, color: colors.goldDeep }}>
              {pct}%
            </span>
          </div>
          <div style={{ height: 9, borderRadius: 99, background: "rgba(23,33,28,0.08)", overflow: "hidden" }}>
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background: "linear-gradient(90deg, #D4AF37 0%, #FFD700 50%, #FFF275 100%)",
                boxShadow: `0 0 12px ${brightGold}`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
