/** Distance travelled under a piecewise-linear speed curve: exact integral of `keys` ([t, speed]) over [0, t].
 *  Feed it to ArteryLongSection `flowPhase` so cells slow down and stop smoothly instead of jumping. */
export const integrateKeys = (keys: [number, number][], t: number): number => {
  if (t <= keys[0][0]) return keys[0][1] * t;
  let area = keys[0][1] * keys[0][0];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    const end = Math.min(t, t1);
    const vEnd = v0 + ((v1 - v0) * (end - t0)) / Math.max(1e-6, t1 - t0);
    area += 0.5 * (v0 + vEnd) * (end - t0);
    if (t <= t1) return area;
  }
  const [tl, vl] = keys[keys.length - 1];
  return area + vl * (t - tl);
};
