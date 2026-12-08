import React from "react";
import { clamp01 } from "../../../reusable/timing";
import { medicalPalette } from "../palette";
import {
  ARTERY_W,
  ArteryState,
  bandPath,
  lesionBell,
  ptsToPolyline,
  RUPTURE_X,
  sampleCurvePts,
  Y_ADV_BOT,
  Y_ADV_TOP,
  Y_INTIMA_BOT,
  Y_INTIMA_TOP,
  Y_LUMEN_BOT,
  Y_MEDIA_BOT,
  Y_MEDIA_TOP,
  yLowerLumenAt,
  yLowerRemodelAt,
  yUpperLumenAt,
} from "./arteryGeometry";
import { hash01, lerpNum } from "./svgUtils";

/** Outer adventitia, muscular media, intima & endothelial boundary curves. */
export const VesselWallLayers: React.FC<{
  uid: string;
  st: ArteryState;
}> = ({ uid, st }) => {
  const steps = 52;
  const topOuter = sampleCurvePts(0, ARTERY_W, steps, () => Y_ADV_TOP);
  const topAdvMedia = sampleCurvePts(0, ARTERY_W, steps, () => Y_MEDIA_TOP);
  const topMediaInt = sampleCurvePts(
    0,
    ARTERY_W,
    steps,
    (x) => Y_INTIMA_TOP - 5 * Math.max(st.balloonInflate, st.stentExpand) * lesionBell(x, 195),
  );
  const topLumen = sampleCurvePts(0, ARTERY_W, steps, (x) => yUpperLumenAt(x, st));

  const botLumen = sampleCurvePts(0, ARTERY_W, steps, (x) => yLowerLumenAt(x, st));
  const botIntMedia = sampleCurvePts(0, ARTERY_W, steps, (x) => Y_INTIMA_BOT + yLowerRemodelAt(x, st) * 0.55);
  const botMediaAdv = sampleCurvePts(0, ARTERY_W, steps, (x) => Y_MEDIA_BOT + yLowerRemodelAt(x, st) * 0.9);
  const botOuter = sampleCurvePts(0, ARTERY_W, steps, (x) => Y_ADV_BOT + yLowerRemodelAt(x, st));

  const plaqueAmt = Math.max(st.plaque, st.rupture * 0.96, st.clot * 0.96);
  const coreCenterY = lerpNum(368, 336, plaqueAmt * (1 - 0.6 * st.compress));

  const gapHalf = 15 * st.rupture * (1 - 0.55 * st.compress);
  const leftCapEnd = RUPTURE_X - gapHalf;
  const rightCapStart = RUPTURE_X + gapHalf;

  const capThick = lerpNum(14, 7, st.compress);
  const leftCapTop = sampleCurvePts(290, leftCapEnd, 18, (x) => {
    const lipLift = st.rupture * 8 * Math.exp(-Math.pow((x - leftCapEnd) / 24, 2)) * (1 - st.compress);
    return yLowerLumenAt(x, st) - lipLift;
  });
  const leftCapBot = sampleCurvePts(290, leftCapEnd, 18, (x) => {
    const taper = clamp01((x - 290) / 55);
    return yLowerLumenAt(x, st) + capThick * taper;
  });
  const rightCapTop = sampleCurvePts(rightCapStart, 670, 18, (x) => {
    const lipLift = st.rupture * 9 * Math.exp(-Math.pow((x - rightCapStart) / 24, 2)) * (1 - st.compress);
    return yLowerLumenAt(x, st) - lipLift;
  });
  const rightCapBot = sampleCurvePts(rightCapStart, 670, 18, (x) => {
    const taper = clamp01((670 - x) / 55);
    return yLowerLumenAt(x, st) + capThick * taper;
  });

  const endoTicks = Array.from({ length: 24 }, (_, i) => 20 + i * 40);

  return (
    <g>
      <path d={bandPath(topLumen, botLumen)} fill={`url(#${uid}-lumen)`} />

      <path d={bandPath(topOuter, topAdvMedia)} fill={`url(#${uid}-adv)`} stroke={medicalPalette.inkHairline} strokeWidth={1.3} />
      <path d={bandPath(botMediaAdv, botOuter)} fill={`url(#${uid}-adv)`} stroke={medicalPalette.inkHairline} strokeWidth={1.3} />
      {[80, 92, 470, 482].map((yBase, idx) => (
        <path
          key={`coll-${idx}`}
          d={`M 16 ${yBase} Q 240 ${yBase - 6} 480 ${yBase + (idx > 1 ? yLowerRemodelAt(480, st) * 0.9 : 0)} T 944 ${yBase}`}
          fill="none"
          stroke={medicalPalette.adventitiaFiber}
          strokeWidth={1.6}
          strokeDasharray="18 10 8 10"
        />
      ))}

      <path d={bandPath(topAdvMedia, topMediaInt)} fill={`url(#${uid}-media)`} stroke={medicalPalette.inkHairline} strokeWidth={1.2} />
      <path d={bandPath(botIntMedia, botMediaAdv)} fill={`url(#${uid}-media)`} stroke={medicalPalette.inkHairline} strokeWidth={1.2} />
      {[120, 134, 148].map((yM, idx) => (
        <line
          key={`smu-${idx}`}
          x1={14}
          y1={yM}
          x2={946}
          y2={yM}
          stroke={medicalPalette.mediaFiber}
          strokeWidth={1.4}
          strokeDasharray="24 12"
        />
      ))}
      {[0.25, 0.52, 0.78].map((frac, idx) => {
        const pts = sampleCurvePts(14, ARTERY_W - 14, 32, (x) =>
          lerpNum(Y_INTIMA_BOT + yLowerRemodelAt(x, st) * 0.55, Y_MEDIA_BOT + yLowerRemodelAt(x, st) * 0.9, frac),
        );
        return (
          <path
            key={`smb-${idx}`}
            d={ptsToPolyline(pts)}
            fill="none"
            stroke={medicalPalette.mediaFiber}
            strokeWidth={1.4}
            strokeDasharray="24 12"
          />
        );
      })}

      <path d={bandPath(topMediaInt, topLumen)} fill={medicalPalette.intima} stroke={medicalPalette.inkHairline} strokeWidth={1} />
      <path d={ptsToPolyline(topLumen)} fill="none" stroke={medicalPalette.endothelium} strokeWidth={3.6} />

      <path d={bandPath(botLumen, botIntMedia)} fill={medicalPalette.intima} stroke={medicalPalette.inkHairline} strokeWidth={1} />

      {plaqueAmt > 0.02 ? (
        <g opacity={clamp01(plaqueAmt * 1.15)}>
          <path
            d={bandPath(
              sampleCurvePts(300, 660, 26, (x) => yLowerLumenAt(x, st) + 9 * (1 - 0.4 * st.compress)),
              sampleCurvePts(300, 660, 26, (x) => Y_LUMEN_BOT + 18 * lesionBell(x, 185) + yLowerRemodelAt(x, st) * 0.42),
            )}
            fill={`url(#${uid}-lipid)`}
            stroke={medicalPalette.plaqueLipidShadow}
            strokeWidth={1}
            strokeOpacity={0.5}
          />
          {Array.from({ length: 12 }, (_, i) => {
            const cx = 382 + i * 18 + (hash01(i, 71) - 0.5) * 12;
            const cy = coreCenterY + (hash01(i, 72) - 0.5) * 28 * (1 - 0.45 * st.compress);
            const ang = (hash01(i, 73) - 0.5) * 52;
            return (
              <line
                key={`cleft-${i}`}
                x1={cx - 10}
                y1={cy}
                x2={cx + 10}
                y2={cy}
                transform={`rotate(${ang.toFixed(1)} ${cx} ${cy})`}
                stroke={medicalPalette.cholesterolCleft}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      ) : null}

      {plaqueAmt > 0.04 ? (
        <g opacity={clamp01((plaqueAmt - 0.04) / 0.2)}>
          <path d={bandPath(leftCapTop, leftCapBot)} fill={`url(#${uid}-cap)`} stroke={medicalPalette.fibrousCapShadow} strokeWidth={1.1} />
          <path d={bandPath(rightCapTop, rightCapBot)} fill={`url(#${uid}-cap)`} stroke={medicalPalette.fibrousCapShadow} strokeWidth={1.1} />
        </g>
      ) : null}

      {st.rupture > 0.02 ? (
        <g opacity={clamp01(st.rupture * 1.4)}>
          <path
            d={`M ${leftCapEnd.toFixed(1)} ${(yLowerLumenAt(leftCapEnd, st) - 2).toFixed(1)} ` +
              `L ${(RUPTURE_X - gapHalf * 0.35).toFixed(1)} ${(yLowerLumenAt(RUPTURE_X, st) + 14 * st.rupture).toFixed(1)} ` +
              `L ${(RUPTURE_X + gapHalf * 0.15).toFixed(1)} ${(yLowerLumenAt(RUPTURE_X, st) + 28 * st.rupture).toFixed(1)} ` +
              `L ${(RUPTURE_X + gapHalf * 0.55).toFixed(1)} ${(yLowerLumenAt(RUPTURE_X, st) + 12 * st.rupture).toFixed(1)} ` +
              `L ${rightCapStart.toFixed(1)} ${(yLowerLumenAt(rightCapStart, st) - 2).toFixed(1)}`}
            fill={medicalPalette.plaqueLipidShadow}
            fillOpacity={0.7}
            stroke={medicalPalette.thrombusCore}
            strokeWidth={2.0}
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {st.rupture > 0.05 ? (
        <>
          <path d={ptsToPolyline(sampleCurvePts(0, leftCapEnd, 20, (x) => yLowerLumenAt(x, st)))} fill="none" stroke={medicalPalette.endothelium} strokeWidth={3.2} />
          <path d={ptsToPolyline(sampleCurvePts(rightCapStart, ARTERY_W, 20, (x) => yLowerLumenAt(x, st)))} fill="none" stroke={medicalPalette.endothelium} strokeWidth={3.2} />
        </>
      ) : (
        <path d={ptsToPolyline(botLumen)} fill="none" stroke={medicalPalette.endothelium} strokeWidth={3.2} />
      )}

      {endoTicks.map((x) => {
        const yt = yUpperLumenAt(x, st);
        const yb = yLowerLumenAt(x, st);
        const insideCrack = st.rupture > 0.1 && x > leftCapEnd - 4 && x < rightCapStart + 4;
        return (
          <g key={`endo-${x}`} opacity={0.35}>
            <circle cx={x} cy={yt - 4} r={2} fill={medicalPalette.mediaShadow} />
            {!insideCrack ? <circle cx={x} cy={yb + 4} r={2} fill={medicalPalette.mediaShadow} /> : null}
          </g>
        );
      })}
    </g>
  );
};
