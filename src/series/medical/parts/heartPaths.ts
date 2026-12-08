import { buildChainLut, CubicSegment, cubicChainToPath, lerpNum, Point2D, sampleLut } from "./svgUtils";

export const HEART_VIEWBOX = 600;

/** Anterior cardiac silhouette (ventricles with anatomical oblique diaphragmatic border and apex). */
export const VENTRICLE_PATH =
  "M 224 226 " +
  "C 258 214, 342 218, 396 248 " +
  "C 446 278, 470 338, 460 408 " +
  "C 452 468, 422 520, 384 542 " +
  "C 368 551, 336 538, 290 518 " +
  "C 232 492, 178 462, 158 424 " +
  "C 140 388, 146 330, 178 278 " +
  "C 194 252, 208 234, 224 226 Z";

/** Soft LV anterior-lateral specular bulge highlight path inside ventricle. */
export const LV_MUSCLE_HIGHLIGHT_PATH =
  "M 346 262 C 394 274, 434 322, 436 384 C 436 434, 412 478, 384 504 C 366 472, 354 398, 346 320 Z";

/** Right Atrium + organic scalloped Right Auricle hugging the aortic root. */
export const RIGHT_ATRIUM_PATH =
  "M 178 206 " +
  "C 146 220, 126 258, 128 310 " +
  "C 130 358, 144 398, 166 426 " +
  "C 172 394, 178 344, 198 298 " +
  "C 214 266, 234 246, 248 232 " +
  "C 234 210, 210 196, 178 206 Z";

export const RIGHT_AURICLE_PATH =
  "M 176 226 " +
  "C 188 206, 214 202, 236 212 " +
  "C 246 218, 246 228, 236 234 " +
  "C 226 238, 218 236, 210 242 " +
  "C 198 248, 184 246, 176 236 Z";

/** Left Auricle: flattened scalloped appendage tucking under left pulmonary artery. */
export const LEFT_AURICLE_PATH =
  "M 326 214 " +
  "C 348 208, 376 216, 392 232 " +
  "C 398 238, 396 246, 386 246 " +
  "C 374 246, 366 240, 356 238 " +
  "C 344 234, 332 228, 326 222 Z";

/** Great veins: SVC and IVC. */
export const SVC_PATH =
  "M 174 58 C 174 110, 172 162, 170 214 C 194 204, 214 206, 226 220 C 224 164, 222 108, 222 58 Z";

export const IVC_PATH =
  "M 172 426 C 170 448, 172 466, 178 480 L 214 482 C 206 466, 200 450, 200 436 Z";

/**
 * Ascending Aorta & Arch with organic diverging supra-aortic trunks
 * (brachiocephalic leaning left, left common carotid upright, left subclavian leaning right)
 * plus descending posterior arch curvature.
 */
export const AORTA_ARCH_PATH =
  "M 234 238 " +
  "C 220 182, 222 128, 236 90 " +
  "C 240 74, 228 48, 218 32 " +
  "L 246 28 " +
  "C 252 46, 258 64, 266 66 " +
  "C 272 66, 272 44, 270 22 " +
  "L 292 22 " +
  "C 294 44, 296 66, 304 68 " +
  "C 314 70, 324 50, 332 32 " +
  "L 354 38 " +
  "C 344 58, 340 78, 348 94 " +
  "C 372 132, 376 184, 362 226 " +
  "L 304 222 " +
  "C 308 172, 304 128, 286 118 " +
  "C 268 112, 268 174, 274 234 Z";

/** Posterior descending thoracic aorta peeking behind left pulmonary artery. */
export const AORTA_DESCENDING_STUB =
  "M 326 160 C 344 164, 358 182, 356 218 L 314 216 C 316 190, 318 170, 326 160 Z";

/**
 * Right Pulmonary Artery passing posteriorly behind ascending aorta & SVC
 * toward patient's right (viewer's left).
 */
export const PULMONARY_RIGHT_BEHIND =
  "M 264 146 C 224 144, 182 148, 150 156 C 144 164, 146 178, 154 182 C 186 176, 224 174, 262 176 Z";

/**
 * Pulmonary Trunk & Left Pulmonary Artery: originates anteriorly from RV conus,
 * sweeps up and to the patient's left (viewer's right), then arches smoothly back.
 */
export const PULMONARY_TRUNK_AND_LEFT =
  "M 244 260 " +
  "C 246 218, 254 178, 270 150 " +
  "C 284 126, 308 122, 342 126 " +
  "C 370 130, 392 136, 408 144 " +
  "C 414 152, 412 168, 402 174 " +
  "C 378 166, 352 162, 330 168 " +
  "C 314 174, 306 206, 302 252 " +
  "C 284 260, 262 262, 244 260 Z";

/** Open stroke contours for left & right sides of Pulmonary Trunk (no flat bottom cut line). */
export const PULMONARY_SIDE_STROKES =
  "M 244 256 C 246 216, 254 178, 270 150 C 284 126, 308 122, 342 126 C 370 130, 392 136, 408 144 " +
  "M 402 174 C 378 166, 352 162, 330 168 C 314 174, 306 206, 302 252";

/** Muscular RV conus arteriosus collar smoothly transitioning myocardium into pulmonary trunk. */
export const CONUS_MUSCLE_COLLAR =
  "M 234 268 C 246 242, 268 238, 294 242 C 304 244, 312 256, 304 268 C 288 276, 254 278, 234 268 Z";

/** Ligamentum arteriosum tucked cleanly in the aortopulmonary window. */
export const LIGAMENTUM_PATH = "M 304 128 C 302 120, 300 116, 296 112";

/** Softened epicardial adipose cushions nestled along interventricular and AV grooves. */
export const FAT_PADS: readonly string[] = [
  "M 308 246 C 328 244, 346 266, 354 322 C 360 388, 370 458, 380 518 C 362 522, 342 478, 330 404 C 320 336, 300 276, 308 246 Z",
  "M 194 260 C 170 292, 152 344, 158 408 C 164 436, 188 456, 218 472 C 198 440, 184 398, 186 350 C 188 308, 206 280, 218 262 Z",
  "M 338 242 C 374 246, 412 272, 438 318 C 422 312, 396 288, 370 274 C 350 264, 334 254, 338 242 Z",
];

/** Helical subepicardial muscle-fibre striations following RV & LV curvature. */
export const MYOCARDIUM_FIBERS: readonly string[] = [
  "M 204 268 C 238 282, 278 298, 314 314",
  "M 190 288 C 228 302, 274 322, 320 340",
  "M 176 310 C 220 326, 272 348, 324 366",
  "M 166 334 C 214 352, 270 374, 328 392",
  "M 160 360 C 212 378, 270 402, 332 420",
  "M 158 386 C 212 406, 272 430, 336 448",
  "M 164 412 C 216 434, 278 458, 342 476",
  "M 180 438 C 230 460, 288 484, 348 502",
  "M 212 466 C 258 486, 306 506, 358 524",
  "M 346 254 C 386 266, 422 288, 450 314",
  "M 348 274 C 390 288, 428 312, 454 340",
  "M 352 296 C 396 312, 434 336, 458 366",
  "M 354 320 C 398 336, 436 364, 458 396",
  "M 358 346 C 402 364, 438 392, 456 424",
  "M 360 374 C 404 392, 434 420, 450 450",
  "M 364 402 C 404 420, 430 446, 442 476",
  "M 368 430 C 400 448, 422 470, 432 496",
  "M 372 458 C 396 474, 414 494, 422 514",
  "M 376 488 C 394 500, 404 514, 410 528",
];

/** Exact cubic chain for Left Main -> LAD (u=0 at LMCA origin, u=1 at apex). */
export const LAD_SEGMENTS: readonly CubicSegment[] = [
  { p0: { x: 304, y: 236 }, p1: { x: 316, y: 244 }, p2: { x: 326, y: 266 }, p3: { x: 332, y: 306 } },
  { p0: { x: 332, y: 306 }, p1: { x: 338, y: 350 }, p2: { x: 344, y: 398 }, p3: { x: 356, y: 448 } },
  { p0: { x: 356, y: 448 }, p1: { x: 364, y: 484 }, p2: { x: 372, y: 512 }, p3: { x: 378, y: 534 } },
];

export const LAD_LUT: readonly Point2D[] = buildChainLut(LAD_SEGMENTS, 40);
export const LAD_PATH = cubicChainToPath(LAD_SEGMENTS);

export const LAD_BRANCHES: readonly CubicSegment[][] = [
  [
    { p0: { x: 333, y: 314 }, p1: { x: 344, y: 332 }, p2: { x: 382, y: 354 }, p3: { x: 422, y: 400 } },
    { p0: { x: 422, y: 400 }, p1: { x: 432, y: 414 }, p2: { x: 438, y: 432 }, p3: { x: 442, y: 450 } },
  ],
  [{ p0: { x: 380, y: 354 }, p1: { x: 402, y: 358 }, p2: { x: 424, y: 370 }, p3: { x: 442, y: 388 } }],
  [{ p0: { x: 348, y: 410 }, p1: { x: 362, y: 424 }, p2: { x: 394, y: 448 }, p3: { x: 416, y: 484 } }],
  [{ p0: { x: 337, y: 348 }, p1: { x: 326, y: 364 }, p2: { x: 298, y: 384 }, p3: { x: 274, y: 402 } }],
  [{ p0: { x: 354, y: 440 }, p1: { x: 342, y: 456 }, p2: { x: 314, y: 472 }, p3: { x: 288, y: 484 } }],
];

export const LCX_SEGMENTS: readonly CubicSegment[] = [
  { p0: { x: 314, y: 242 }, p1: { x: 352, y: 248 }, p2: { x: 398, y: 270 }, p3: { x: 426, y: 306 } },
  { p0: { x: 426, y: 306 }, p1: { x: 444, y: 330 }, p2: { x: 454, y: 354 }, p3: { x: 456, y: 382 } },
];
export const LCX_LUT: readonly Point2D[] = buildChainLut(LCX_SEGMENTS, 32);
export const LCX_PATH = cubicChainToPath(LCX_SEGMENTS);

export const LCX_BRANCHES: readonly CubicSegment[][] = [
  [{ p0: { x: 390, y: 272 }, p1: { x: 412, y: 298 }, p2: { x: 428, y: 354 }, p3: { x: 434, y: 416 } }],
  [{ p0: { x: 428, y: 312 }, p1: { x: 444, y: 336 }, p2: { x: 452, y: 374 }, p3: { x: 452, y: 414 } }],
];

export const RCA_SEGMENTS: readonly CubicSegment[] = [
  { p0: { x: 242, y: 238 }, p1: { x: 214, y: 252 }, p2: { x: 184, y: 286 }, p3: { x: 168, y: 338 } },
  { p0: { x: 168, y: 338 }, p1: { x: 158, y: 376 }, p2: { x: 162, y: 416 }, p3: { x: 184, y: 448 } },
  { p0: { x: 184, y: 448 }, p1: { x: 204, y: 474 }, p2: { x: 236, y: 490 }, p3: { x: 268, y: 500 } },
];
export const RCA_LUT: readonly Point2D[] = buildChainLut(RCA_SEGMENTS, 36);
export const RCA_PATH = cubicChainToPath(RCA_SEGMENTS);

export const RCA_BRANCHES: readonly CubicSegment[][] = [
  [{ p0: { x: 166, y: 390 }, p1: { x: 186, y: 412 }, p2: { x: 238, y: 436 }, p3: { x: 294, y: 456 } }],
  [{ p0: { x: 182, y: 296 }, p1: { x: 204, y: 310 }, p2: { x: 232, y: 324 }, p3: { x: 258, y: 338 } }],
  [{ p0: { x: 170, y: 348 }, p1: { x: 196, y: 364 }, p2: { x: 230, y: 380 }, p3: { x: 264, y: 394 } }],
];

/** Anterior interventricular vein ascending alongside LAD -> Great Cardiac Vein in left AV groove. */
export const GREAT_CARDIAC_VEIN_SEGMENTS: readonly CubicSegment[] = [
  { p0: { x: 388, y: 522 }, p1: { x: 378, y: 472 }, p2: { x: 360, y: 404 }, p3: { x: 348, y: 332 } },
  { p0: { x: 348, y: 332 }, p1: { x: 342, y: 286 }, p2: { x: 340, y: 256 }, p3: { x: 368, y: 256 } },
  { p0: { x: 368, y: 256 }, p1: { x: 392, y: 258 }, p2: { x: 416, y: 278 }, p3: { x: 434, y: 308 } },
];
export const GREAT_CARDIAC_VEIN_LUT: readonly Point2D[] = buildChainLut(GREAT_CARDIAC_VEIN_SEGMENTS, 32);

export const LAD_BRANCH_LUTS: readonly (readonly Point2D[])[] = LAD_BRANCHES.map((b) => buildChainLut(b, 20));
export const LCX_BRANCH_LUTS: readonly (readonly Point2D[])[] = LCX_BRANCHES.map((b) => buildChainLut(b, 20));
export const RCA_BRANCH_LUTS: readonly (readonly Point2D[])[] = RCA_BRANCHES.map((b) => buildChainLut(b, 20));

export const evalLadLocal = (u: number): Point2D => sampleLut(LAD_LUT, u);

export type TaperedVesselGeometry = {
  bodyPath: string;
  specularPath: string;
};

/**
 * Construct a smooth tapered 2.5D vessel polygon + top-left offset specular highlight ribbon
 * along an arc-length LUT up to `maxU` in [0, 1].
 */
export function buildTaperedVessel(
  lut: readonly Point2D[],
  rStart: number,
  rEnd: number,
  maxU: number,
  steps = 44,
): TaperedVesselGeometry | null {
  if (maxU <= 0.008 || lut.length < 2) return null;
  const count = Math.max(6, Math.round(steps * maxU));
  const leftPts: Point2D[] = [];
  const rightPts: Point2D[] = [];
  const specLeft: Point2D[] = [];
  const specRight: Point2D[] = [];

  for (let i = 0; i <= count; i++) {
    const f = i / count;
    const u = f * maxU;
    const pt = sampleLut(lut, u);
    const pPrev = sampleLut(lut, Math.max(0, u - 0.015));
    const pNext = sampleLut(lut, Math.min(1, u + 0.015));
    const tx = pNext.x - pPrev.x;
    const ty = pNext.y - pPrev.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len;
    const ny = tx / len;

    const r = lerpNum(rStart, rEnd, Math.pow(u, 0.82));
    leftPts.push({ x: pt.x + nx * r, y: pt.y + ny * r });
    rightPts.push({ x: pt.x - nx * r, y: pt.y - ny * r });

    const sx = pt.x - 0.34 * r;
    const sy = pt.y - 0.34 * r;
    const sr = Math.max(0.32, r * 0.29);
    specLeft.push({ x: sx + nx * sr, y: sy + ny * sr });
    specRight.push({ x: sx - nx * sr, y: sy - ny * sr });
  }

  const joinRibbon = (lPts: Point2D[], rPts: Point2D[]): string => {
    const head = lPts[0];
    const tailL = lPts[lPts.length - 1];
    const tailR = rPts[rPts.length - 1];
    const startR = rPts[0];
    const parts: string[] = [`M ${head.x.toFixed(2)} ${head.y.toFixed(2)}`];
    for (let i = 1; i < lPts.length; i++) {
      parts.push(`L ${lPts[i].x.toFixed(2)} ${lPts[i].y.toFixed(2)}`);
    }
    const endTipX = (tailL.x + tailR.x) * 0.5;
    const endTipY = (tailL.y + tailR.y) * 0.5;
    const endDx = endTipX - tailL.x;
    const endDy = endTipY - tailL.y;
    parts.push(
      `Q ${(endTipX + endDy * 0.85).toFixed(2)} ${(endTipY - endDx * 0.85).toFixed(2)}, ${tailR.x.toFixed(2)} ${tailR.y.toFixed(2)}`,
    );
    for (let i = rPts.length - 2; i >= 0; i--) {
      parts.push(`L ${rPts[i].x.toFixed(2)} ${rPts[i].y.toFixed(2)}`);
    }
    const startTipX = (head.x + startR.x) * 0.5;
    const startTipY = (head.y + startR.y) * 0.5;
    const sDx = head.x - startTipX;
    const sDy = head.y - startTipY;
    parts.push(
      `Q ${(startTipX - sDy * 0.85).toFixed(2)} ${(startTipY + sDx * 0.85).toFixed(2)}, ${head.x.toFixed(2)} ${head.y.toFixed(2)} Z`,
    );
    return parts.join(" ");
  };

  return {
    bodyPath: joinRibbon(leftPts, rightPts),
    specularPath: joinRibbon(specLeft, specRight),
  };
}
