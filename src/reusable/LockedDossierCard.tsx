import React from "react";
import { colors, font } from "../theme";

const BRIGHT_GOLD = colors.keyword;

export type DossierFactor = {
  label: string;
  sub?: string;
};

export type LockedDossierCardProps = {
  title: string;
  subtitle?: string;
  statusTag?: string;
  factors: DossierFactor[];
  pulse?: number;
  width?: number;
  goldColor?: string;
  style?: React.CSSProperties;
};

const LockIconSvg: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = colors.gold }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

/**
 * Editorial locked framework / formula dossier card.
 * Used during suspense vacuums and dramatic pauses to establish curiosity and value promise.
 */
export const LockedDossierCard: React.FC<LockedDossierCardProps> = ({
  title,
  subtitle,
  statusTag = "LOCKED",
  factors,
  pulse = 0.5,
  width = 880,
  goldColor = BRIGHT_GOLD,
  style,
}) => {
  return (
    <div
      style={{
        width,
        padding: "26px 32px 24px",
        borderRadius: 26,
        backgroundColor: "#FFFFFF",
        border: `2.5px solid ${goldColor}`,
        boxShadow: `0 32px 85px rgba(10,16,13,0.45), 0 0 ${20 + pulse * 20}px rgba(255,182,39,0.45)`,
        overflow: "hidden",
        fontFamily: font,
        ...style,
      }}
    >
      {/* Dossier Header: Gold Padlock & Status Pill */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 14,
              backgroundColor: "rgba(255,182,39, 0.20)",
              border: `2px solid ${goldColor}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 0 16px rgba(255,182,39,0.5)`,
            }}
          >
            <LockIconSvg size={28} color={goldColor} />
          </div>
          <div>
            <div style={{ fontSize: 26, fontWeight: 900, color: colors.ink, letterSpacing: -0.5 }}>
              {title}
            </div>
            {subtitle && (
              <div style={{ fontSize: 14, fontWeight: 700, color: colors.muted }}>
                {subtitle}
              </div>
            )}
          </div>
        </div>

        {statusTag && (
          <div
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(255,182,39,0.22)",
              border: `1.8px solid ${goldColor}`,
              fontSize: 13,
              fontWeight: 800,
              color: "#856404",
              letterSpacing: 1.6,
            }}
          >
            {statusTag}
          </div>
        )}
      </div>

      {/* Frosted Framework Chips Preview */}
      <div
        style={{
          marginTop: 18,
          display: "grid",
          gridTemplateColumns: `repeat(${factors.length}, 1fr)`,
          gap: 12,
        }}
      >
        {factors.map((factor, idx) => (
          <div
            key={idx}
            style={{
              padding: "12px 14px",
              borderRadius: 14,
              backgroundColor: colors.paper,
              border: `1.5px solid rgba(23, 33, 28, 0.16)`,
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 900, color: colors.ink }}>{factor.label}</div>
            {factor.sub && (
              <div style={{ fontSize: 12, fontWeight: 600, color: colors.muted, marginTop: 2 }}>
                {factor.sub}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
