import React from "react";
import { AbsoluteFill } from "remotion";
import { colors, font } from "../theme";

/** Paper canvas with the 60px editorial grid and a light frame. Clean paper by default
 *  (brand rule); `wash` adds the legacy green/gold radial tint. */
export const PaperScene: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  wash?: boolean;
}> = ({ children, style, wash = false }) => (
  <AbsoluteFill style={{ backgroundColor: colors.paper, color: colors.ink, fontFamily: font, overflow: "hidden", ...style }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: wash ? "block" : "none",
        background:
          "radial-gradient(circle at 84% 14%, rgba(43,138,140,0.18), transparent 48%), radial-gradient(circle at 16% 86%, rgba(255,182,39,0.16), transparent 46%), radial-gradient(circle at 50% 50%, rgba(255,255,255,0.7), transparent 60%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage:
          "linear-gradient(rgba(23,33,28,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(23,33,28,0.045) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        maskImage: "radial-gradient(circle at 50% 45%, black 50%, transparent 92%)",
      }}
    />
    <div style={{ position: "absolute", inset: 36, border: "1.5px solid rgba(43,138,140,0.25)", borderRadius: 28, pointerEvents: "none" }} />
    {children}
  </AbsoluteFill>
);

export const TopRail: React.FC<{ section: string; label?: string }> = ({ section, label = "Gold Files" }) => (
  <div
    style={{
      position: "absolute",
      top: 190,
      left: 72,
      right: 72,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      fontFamily: font,
      fontSize: 22,
      fontWeight: 700,
      letterSpacing: 2.5,
      textTransform: "uppercase",
      color: colors.muted,
      zIndex: 50,
    }}
  >
    <span style={{ display: "flex", alignItems: "center", gap: 12, color: colors.ink }}>
      <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: colors.positive, boxShadow: `0 0 16px ${colors.positive}` }} />
      {label}
    </span>
    <span style={{ color: colors.goldDeep }}>{section}</span>
  </div>
);

export const SceneHead: React.FC<{
  eyebrow: string;
  title: string;
  size?: number;
  top?: number;
  p?: number;
}> = ({ eyebrow, title, size = 66, top = 286, p = 1 }) => (
  <div style={{ position: "absolute", left: 72, right: 72, top, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
    <div style={{ fontFamily: font, fontSize: 23, fontWeight: 700, letterSpacing: 3.2, textTransform: "uppercase", color: colors.goldDeep }}>
      {eyebrow}
    </div>
    <div style={{ fontFamily: font, fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2.2, whiteSpace: "pre-line", color: colors.ink, marginTop: 14 }}>
      {title}
    </div>
  </div>
);
