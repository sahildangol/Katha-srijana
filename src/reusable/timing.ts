import { useCurrentFrame, useVideoConfig } from "remotion";

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

const easeOut = (value: number): number => 1 - Math.pow(1 - clamp01(value), 3);

/**
 * Progress of a cue. `cue` and `duration` are in seconds, relative to the
 * current Remotion Sequence. Use word timestamps: local = global - sequenceStart.
 */
export const at = (t: number, cue: number, duration = 0.55): number =>
  easeOut((t - cue) / duration);

/** Scene-local seconds. */
export const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/**
 * Cue-time warp: map cue times authored against one word timeline (e.g. a draft or
 * interpolated ASR) onto real, forced-aligned word onsets. `from`/`to` are matching,
 * strictly increasing anchor lists (seconds). Pin an anchor at every word a cue uses.
 * Scene code can keep its cue constants and run on `unwarp(realTime)`.
 */
export const createCueWarp = (from: number[], to: number[]): { warp: (t: number) => number; unwarp: (t: number) => number } => {
  const interp = (x: number, xs: number[], ys: number[]): number => {
    if (x <= xs[0]) return ys[0] + (x - xs[0]);
    if (x >= xs[xs.length - 1]) return ys[ys.length - 1] + (x - xs[xs.length - 1]);
    let lo = 0;
    let hi = xs.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] <= x) lo = mid;
      else hi = mid;
    }
    return ys[lo] + ((x - xs[lo]) / (xs[hi] - xs[lo])) * (ys[hi] - ys[lo]);
  };
  return { warp: (t) => interp(t, from, to), unwarp: (t) => interp(t, to, from) };
};
