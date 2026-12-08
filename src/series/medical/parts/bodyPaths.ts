export const BODY_W = 620;
export const BODY_H = 1000;
export const BODY_MID_X = 310;

/** Embedded <HeartAnatomy> target size in BodyScan viewBox units and exact zoom target. */
export const HEART_IN_BODY_SIZE = 128;
export const HEART_TARGET_SIZE = 860;
export const DIVE_END_SCALE = HEART_TARGET_SIZE / HEART_IN_BODY_SIZE;

/** Anatomical heart center inside the 620x1000 chest (slightly patient's left = viewer's right). */
export const HEART_CX = 323;
export const HEART_CY = 388;

/**
 * Continuous gender-neutral upper-body silhouette (crown to hips/upper thigh, relaxed arms)
 * centered at x = 310, built symmetrically for clean clipping and sculptural shading.
 */
export const BODY_SILHOUETTE_PATH =
  "M 310 46 " +
  // Viewer's left (patient's right): cranium -> jaw angle -> neck -> shoulder -> arm -> hand -> inner arm -> torso -> hip
  "C 276 46, 254 70, 254 112 " +
  "C 254 146, 262 174, 276 196 " +
  "C 276 222, 270 244, 248 260 " +
  "C 214 274, 174 282, 152 302 " +
  "C 132 320, 128 362, 124 418 " +
  "C 120 470, 114 532, 108 594 " +
  "C 104 644, 102 688, 100 726 " +
  "C 94 756, 94 794, 106 814 " +
  "C 114 826, 128 820, 134 798 " +
  "C 138 778, 140 752, 142 728 " +
  "C 150 676, 160 608, 168 536 " +
  "C 172 484, 176 432, 182 384 " +
  "C 188 370, 194 366, 196 378 " +
  "C 198 424, 202 476, 210 534 " +
  "C 214 570, 208 616, 192 668 " +
  "C 180 712, 176 764, 182 824 " +
  "L 188 928 " +
  "C 228 940, 392 940, 432 928 " +
  // Viewer's right (patient's left) side mirrored cleanly
  "L 438 824 " +
  "C 444 764, 440 712, 428 668 " +
  "C 412 616, 406 570, 410 534 " +
  "C 418 476, 422 424, 424 378 " +
  "C 426 366, 432 370, 438 384 " +
  "C 444 432, 448 484, 452 536 " +
  "C 460 608, 470 676, 478 728 " +
  "C 480 752, 482 778, 486 798 " +
  "C 492 820, 506 826, 514 814 " +
  "C 526 794, 526 756, 520 726 " +
  "C 518 688, 516 644, 512 594 " +
  "C 506 532, 500 470, 496 418 " +
  "C 492 362, 488 320, 468 302 " +
  "C 446 282, 406 274, 372 260 " +
  "C 350 244, 344 222, 344 196 " +
  "C 358 174, 366 146, 366 112 " +
  "C 366 70, 344 46, 310 46 Z";

/** Sculpted oval head contour for subtle chin/jaw shadow separation. */
export const HEAD_OVAL_PATH =
  "M 310 46 " +
  "C 276 46, 254 70, 254 112 " +
  "C 254 148, 266 178, 286 200 " +
  "C 298 213, 304 216, 310 216 " +
  "C 316 216, 322 213, 334 200 " +
  "C 354 178, 366 148, 366 112 " +
  "C 366 70, 344 46, 310 46 Z";

/** Subtle anatomical relief lines on clay body (soft neck/pectoral/clavicle creases, no wireframe face lines). */
export const CLAY_RELIEF_LINES: readonly string[] = [
  // Subtle ears
  "M 254 108 C 248 110, 248 132, 256 136",
  "M 366 108 C 372 110, 372 132, 364 136",
  // SCM neck tendons sweeping gently to suprasternal notch
  "M 278 214 C 286 244, 296 266, 304 282",
  "M 342 214 C 334 244, 324 266, 316 282",
  // Soft clavicle hollows & subtle chest contour
  "M 294 286 C 262 286, 228 290, 198 302",
  "M 326 286 C 358 286, 392 290, 422 302",
  "M 218 378 C 246 398, 278 400, 298 386",
  "M 402 378 C 374 398, 342 400, 322 386",
  // Subtle subcostal arch & midline
  "M 310 302 L 310 444",
  "M 248 468 C 272 444, 294 432, 310 426 C 326 432, 348 444, 372 468",
];

/** S-curved clavicles tucked anatomically inside the sloping shoulder contour to acromion. */
export const CLAVICLE_LEFT_PATH =
  "M 299 285 C 276 280, 244 284, 218 294 C 202 299, 190 298, 186 292 C 190 285, 204 286, 222 281 C 248 276, 280 272, 301 278 Z";
export const CLAVICLE_RIGHT_PATH =
  "M 321 285 C 344 280, 376 284, 402 294 C 418 299, 430 298, 434 292 C 430 285, 416 286, 398 281 C 372 276, 340 272, 319 278 Z";

/** Sternum: Manubrium + Gladiolus body + Xiphoid process. */
export const STERNUM_MANUBRIUM_PATH =
  "M 294 280 C 304 285, 316 285, 326 280 L 328 298 L 320 326 L 300 326 L 292 298 Z";
export const STERNUM_BODY_PATH =
  "M 301 328 L 319 328 L 321 372 L 319 418 L 315 436 L 310 456 L 305 436 L 301 418 L 299 372 Z";

export type RibSpec = {
  /** Anterior bony rib path (left & right). */
  boneL: string;
  boneR: string;
  /** Hyaline costal cartilage connecting anterior rib end to sternum / costal arch. */
  cartL: string;
  cartR: string;
  /** Posterior rib arch path behind lungs. */
  postL: string;
  postR: string;
};

/** Generate anatomically curved rib pairs 1..10 (posterior arches + anterior arches + costal cartilages). */
const RIB_LEVELS: ReadonlyArray<{
  yPost: number;
  yLat: number;
  yAntEnd: number;
  yStern: number;
  wMax: number;
  xAntEnd: number;
  xStern: number;
  thickness: number;
}> = [
  { yPost: 274, yLat: 292, yAntEnd: 298, yStern: 292, wMax: 62, xAntEnd: 34, xStern: 15, thickness: 4.8 },
  { yPost: 290, yLat: 318, yAntEnd: 328, yStern: 326, wMax: 78, xAntEnd: 44, xStern: 11, thickness: 5.2 },
  { yPost: 312, yLat: 348, yAntEnd: 360, yStern: 350, wMax: 87, xAntEnd: 50, xStern: 10, thickness: 5.5 },
  { yPost: 336, yLat: 378, yAntEnd: 392, yStern: 376, wMax: 92, xAntEnd: 54, xStern: 10, thickness: 5.7 },
  { yPost: 360, yLat: 408, yAntEnd: 424, yStern: 400, wMax: 95, xAntEnd: 55, xStern: 10, thickness: 5.7 },
  { yPost: 386, yLat: 438, yAntEnd: 454, yStern: 422, wMax: 94, xAntEnd: 55, xStern: 9, thickness: 5.5 },
  { yPost: 412, yLat: 466, yAntEnd: 484, yStern: 436, wMax: 90, xAntEnd: 53, xStern: 10, thickness: 5.2 },
  { yPost: 438, yLat: 492, yAntEnd: 508, yStern: 460, wMax: 84, xAntEnd: 55, xStern: 31, thickness: 4.9 },
  { yPost: 464, yLat: 516, yAntEnd: 528, yStern: 488, wMax: 76, xAntEnd: 58, xStern: 42, thickness: 4.6 },
  { yPost: 488, yLat: 536, yAntEnd: 544, yStern: 512, wMax: 67, xAntEnd: 58, xStern: 49, thickness: 4.2 },
];

function makeRibbon(
  pts: ReadonlyArray<{ x: number; y: number }>,
  halfW: number,
): string {
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const pPrev = pts[Math.max(0, i - 1)];
    const pNext = pts[Math.min(pts.length - 1, i + 1)];
    const tx = pNext.x - pPrev.x;
    const ty = pNext.y - pPrev.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;
    const taper = i === 0 || i === pts.length - 1 ? 0.72 : 1;
    top.push(`${(p.x + nx * halfW * taper).toFixed(1)} ${(p.y + ny * halfW * taper).toFixed(1)}`);
    bot.unshift(`${(p.x - nx * halfW * taper).toFixed(1)} ${(p.y - ny * halfW * taper).toFixed(1)}`);
  }
  return `M ${top[0]} ` + top.slice(1).map((s) => `L ${s}`).join(" ") + " " + bot.map((s) => `L ${s}`).join(" ") + " Z";
}

function sampleQuad(p0: { x: number; y: number }, p1: { x: number; y: number }, p2: { x: number; y: number }, steps = 10) {
  const out: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push({
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    });
  }
  return out;
}

export const RIBCAGE_SPECS: readonly RibSpec[] = RIB_LEVELS.map((r) => {
  const cx = BODY_MID_X;
  const hw = r.thickness * 0.5;
  const postPtsL = sampleQuad(
    { x: cx - 10, y: r.yPost },
    { x: cx - r.wMax * 0.68, y: r.yPost - 4 },
    { x: cx - r.wMax, y: r.yLat },
    8,
  );
  const postPtsR = postPtsL.map((p) => ({ x: 2 * cx - p.x, y: p.y }));

  const antPtsL = sampleQuad(
    { x: cx - r.wMax, y: r.yLat },
    { x: cx - r.wMax * 0.94, y: r.yAntEnd + 2 },
    { x: cx - r.xAntEnd, y: r.yAntEnd },
    8,
  );
  const antPtsR = antPtsL.map((p) => ({ x: 2 * cx - p.x, y: p.y }));

  const cartPtsL = sampleQuad(
    { x: cx - r.xAntEnd, y: r.yAntEnd },
    { x: cx - (r.xAntEnd + r.xStern) * 0.52, y: (r.yAntEnd + r.yStern) * 0.54 },
    { x: cx - r.xStern, y: r.yStern },
    6,
  );
  const cartPtsR = cartPtsL.map((p) => ({ x: 2 * cx - p.x, y: p.y }));

  return {
    postL: makeRibbon(postPtsL, hw * 0.9),
    postR: makeRibbon(postPtsR, hw * 0.9),
    boneL: makeRibbon(antPtsL, hw),
    boneR: makeRibbon(antPtsR, hw),
    cartL: makeRibbon(cartPtsL, hw * 0.85),
    cartR: makeRibbon(cartPtsR, hw * 0.85),
  };
});

/** Thoracic vertebrae bodies behind sternum/mediastinum (T1..T11). */
export const SPINE_VERTEBRAE = Array.from({ length: 12 }, (_, idx) => ({
  x: BODY_MID_X - 11,
  y: 262 + idx * 23,
  w: 22,
  h: 17,
}));

/** Trachea and primary bronchi bifurcating at carina (y ~ 334). */
export const TRACHEA_PATH =
  "M 303 224 L 317 224 L 318 326 L 344 352 L 336 361 L 310 338 L 284 361 L 276 352 L 302 326 Z";

/** Right Lung (viewer's left, 3 lobes, higher right hemidiaphragm dome). */
export const LUNG_RIGHT_PATH =
  "M 284 284 " +
  "C 264 282, 240 304, 228 344 " +
  "C 218 384, 218 432, 224 470 " +
  "C 238 480, 268 472, 288 460 " +
  "C 294 424, 294 378, 292 330 " +
  "C 290 304, 290 288, 284 284 Z";

/** Left Lung (viewer's right, 2 lobes with generous cardiac notch embracing LV & apex). */
export const LUNG_LEFT_PATH =
  "M 336 284 " +
  "C 356 282, 380 304, 392 344 " +
  "C 402 384, 402 434, 394 476 " +
  "C 380 486, 362 480, 350 468 " +
  "C 364 452, 374 426, 370 396 " +
  "C 364 366, 346 350, 332 338 " +
  "C 326 312, 328 288, 336 284 Z";

/** Subtle anatomical lung lobe fissures & bronchial tree branches. */
export const LUNG_DETAILS: readonly string[] = [
  // Right lung horizontal & oblique fissures
  "M 218 378 C 242 382, 268 380, 292 376",
  "M 216 426 C 244 410, 270 392, 292 378",
  // Left lung oblique fissure
  "M 398 394 C 378 408, 358 424, 346 444",
  // Delicate faint bronchial branching
  "M 278 354 C 260 364, 244 384, 236 410",
  "M 262 362 C 254 344, 248 330, 244 316",
  "M 342 354 C 362 364, 378 386, 386 414",
  "M 358 362 C 366 344, 372 330, 376 316",
];
