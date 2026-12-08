import React from "react";
import { colors, font } from "../theme";
import { SAFE } from "./layout";

export interface EquationFactor {
  label: string;
  short?: string;
  unit?: string;
  color?: string;
  tint?: string;
}

export interface EquationBarProps {
  factors: EquationFactor[];
  active?: number[];
  operator?: string;
  title?: string;
  resultLabel?: string;
  jitter?: number;
  t?: number;
  style?: React.CSSProperties;
}

/**
 * Universal mathematical & financial equation dock bar.
 * Renders multiple color-coded factor tokens with animated active states,
 * mathematical operators, and safe-area alignment on a clean paper card.
 */
export const EquationBar: React.FC<EquationBarProps> = ({
  factors,
  active = [],
  operator = "×",
  title = "THE CALCULATION MODEL",
  resultLabel = "OUTPUT =",
  jitter = 0,
  t = 0,
  style,
}) => {
  const isOn = (i: number) => active.includes(i);

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.marginX,
        right: SAFE.marginX,
        top: 312,
        borderRadius: 20,
        background: "#FFFFFF",
        border: "1.5px solid rgba(212,175,55,0.45)",
        boxShadow: "0 14px 38px rgba(15,22,18,0.08), 0 0 0 1px rgba(255,255,255,0.8) inset",
        padding: "12px 18px 12px",
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: colors.goldMetallic }} />
          <span
            style={{
              fontFamily: font,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 2.4,
              color: colors.goldDeep,
              textTransform: "uppercase",
            }}
          >
            {title}
          </span>
        </div>
        <div style={{ fontFamily: font, fontSize: 12, fontWeight: 700, color: colors.muted, letterSpacing: 1.4 }}>
          {resultLabel}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {factors.map((f, i) => {
          const on = isOn(i);
          const dx = jitter ? Math.sin(t * 21 + i * 1.7) * jitter : 0;
          const dy = jitter ? Math.cos(t * 17 + i * 2.3) * jitter * 0.5 : 0;
          const factorColor = f.color || colors.goldMetallic;
          const factorTint = f.tint || "rgba(255,182,39, 0.15)";

          return (
            <React.Fragment key={f.label + i}>
              <div
                style={{
                  flex: 1,
                  maxWidth: 156,
                  height: 52,
                  borderRadius: 12,
                  background: on ? factorTint : "rgba(247,248,244,0.85)",
                  border: on ? `2px solid ${factorColor}` : "1.2px solid rgba(23,33,28,0.08)",
                  boxShadow: on ? `0 4px 16px ${factorColor}44` : "none",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: on ? 1 : 0.58,
                  transform: `translate(${dx}px, ${dy}px) scale(${on ? 1.03 : 1})`,
                  transition: "none",
                }}
              >
                <span
                  style={{
                    fontFamily: font,
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: -0.3,
                    color: on ? colors.ink : colors.muted,
                    lineHeight: 1.1,
                  }}
                >
                  {f.short || f.label}
                </span>
                {f.unit && (
                  <span
                    style={{
                      fontFamily: font,
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: 0.8,
                      color: on ? colors.goldDeep : colors.muted,
                      marginTop: 2,
                    }}
                  >
                    {f.unit}
                  </span>
                )}
              </div>

              {i < factors.length - 1 && (
                <span
                  style={{
                    fontFamily: font,
                    fontSize: 22,
                    fontWeight: 900,
                    color: colors.goldDeep,
                    opacity: 0.65,
                    padding: "0 4px",
                  }}
                >
                  {operator}
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
