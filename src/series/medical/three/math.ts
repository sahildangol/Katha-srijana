import { clamp01 } from "../../../reusable/timing";

/** Smooth Hermite interpolation in [0, 1] between edge0 and edge1. */
export const smoothstep01 = (edge0: number, edge1: number, x: number): number => {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/** Deterministic seeded PRNG (Mulberry32) yielding floats in [0, 1). */
export const mulberry32Rng = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Positive floating-point modulo wrapping into [0, span). */
export const wrapPositive = (value: number, span: number): number => ((value % span) + span) % span;
