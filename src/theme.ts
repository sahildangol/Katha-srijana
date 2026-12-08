import type { CSSProperties } from "react";
import { Easing } from "remotion";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const sec = (s: number): number => Math.round(s * FPS);

/**
 * KATHA SRIJANA design language (brand/BRAND.md). The कथा logo teal, marigold for the word that matters,
 * sindoor red for warnings, lokta-paper cream by day and a deep night for stories.
 * Mirrored in brand/DESIGN_TOKENS.json → change both together.
 */
export const katha = {
  teal: "#2B8A8C",        // logo disc
  tealDeep: "#1C5E60",    // text-safe teal on cream
  tealLight: "#8FD0CD",   // teal on night / footage
  tealTint: "rgba(43, 138, 140, 0.12)",
  marigold: "#FFB627",    // keyword fill (ink stroke)
  marigoldDeep: "#B36F00",// marigold text on cream
  sindoor: "#D7372F",     // warnings, negatives, danger
  lokta: "#F4EEE2",       // day background (handmade lokta paper)
  night: "#0E1A1C",       // story background
  ink: "#14201F",
  muted: "#6B726C",
};

export const colors = {
  // Roles
  keyword: katha.marigold,
  captionActiveOnPaper: katha.tealDeep,
  captionActiveOnFootage: katha.tealLight,
  brand: katha.teal,
  brandDeep: katha.tealDeep,
  brandTint: katha.tealTint,
  ink: katha.ink,
  paper: katha.lokta,
  night: katha.night,
  muted: katha.muted,
  white: "#FFFFFF",
  positive: "#2F9E6B",
  negative: katha.sindoor,
  attention: katha.marigold,
  captionGreenOnPaper: "#23855A", // inherited key name: "positive" text on cream

  // Accent metal (inherited key names used by shared components; Katha values)
  gold: katha.marigold,
  goldMetallic: "#E09A1A",
  goldDeep: katha.marigoldDeep,

  shadowSoft: "0 18px 45px rgba(20, 32, 31, 0.08)",
  shadowMedium: "0 24px 60px rgba(20, 32, 31, 0.13)",
};

export const gradients = {
  gold: "linear-gradient(135deg, #FFE1A0 0%, #FFB627 45%, #E09A1A 75%, #9A5C00 100%)",
  goldPlate: "linear-gradient(145deg, #FFE8B8 0%, #FFB627 35%, #E5A23A 65%, #A86700 100%)",
};

export const font = "Poppins, sans-serif";

/** Katha keyword print style: marigold fill, ink outline, hard ink drop shadow (reads on lokta and on night). */
export const keywordText = (size: number): CSSProperties => ({
  color: katha.marigold,
  fontWeight: 900,
  WebkitTextStroke: `${Math.max(3, size * 0.07)}px ${katha.ink}`,
  paintOrder: "stroke fill",
  textShadow: `0 ${Math.max(3, Math.round(size * 0.065))}px 0 ${katha.ink}`,
});

export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);
export const easeBackOut = Easing.out(Easing.back(1.5));

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
