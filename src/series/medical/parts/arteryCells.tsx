import React from "react";
import { clamp01 } from "../../../reusable/timing";
import { medicalPalette } from "../palette";
import {
  ArteryState,
  CLOT_RBC_SEEDS,
  LDL_SEEDS,
  MACRO_SEEDS,
  PLATELET_SEEDS,
  RBC_SEEDS,
  RUPTURE_X,
  yLowerLumenAt,
  yLowerRemodelAt,
  yUpperLumenAt,
} from "./arteryGeometry";
import { hash01, lerpNum, Point2D, RbcDisc } from "./svgUtils";

/** Flowing biconcave RBCs compressing and following streamlines around stenosis. */
export const FlowingRbcs: React.FC<{
  uid: string;
  st: ArteryState;
  flow: number;
  flowDist: number;
}> = ({ uid, st, flow, flowDist }) => {
  const baseSpeed = 195;
  const span = 1040;
  const minX = -40;

  return (
    <g>
      {RBC_SEEDS.map((cell) => {
        const rawX = cell.baseX + flowDist * baseSpeed * cell.speedMul;
        const x = minX + (((rawX % span) + span) % span);

        const yTop = yUpperLumenAt(x, st) + 12;
        const yPlaqueBot = yLowerLumenAt(x, st) - 12;
        const clotFactor = st.clotResidual * Math.exp(-Math.pow((x - RUPTURE_X) / 84, 2));
        const clotTop = lerpNum(yPlaqueBot, yTop + 4, clotFactor);
        const yBot = Math.min(yPlaqueBot, clotTop);
        const hAvail = Math.max(10, yBot - yTop);

        const inFullOcclusion = st.clotResidual > 0.65 && Math.abs(x - RUPTURE_X) < 76;
        if (inFullOcclusion && flow < 0.2) return null;

        const y = lerpNum(yTop, yBot, (cell.lane + 1) * 0.5);

        const dx = 14;
        const yMidHere = 0.5 * (yUpperLumenAt(x, st) + yLowerLumenAt(x, st));
        const yMidAhead = 0.5 * (yUpperLumenAt(x + dx, st) + yLowerLumenAt(x + dx, st));
        const slopeDeg = (Math.atan2(yMidAhead - yMidHere, dx) * 180) / Math.PI;
        const angle = slopeDeg + cell.tiltJitter * clamp01(hAvail / 130);

        const squeeze = clamp01(hAvail / 110);
        const rx = cell.rx * (1 + (1 - squeeze) * 0.12);
        const ry = cell.ry * (0.64 + 0.36 * squeeze);

        const opacity = inFullOcclusion ? clamp01(1 - (st.clotResidual - 0.65) / 0.25) : 0.95;

        return (
          <RbcDisc
            key={`rbc-${cell.id}`}
            x={x}
            y={y}
            rx={rx}
            ry={ry}
            angleDeg={angle}
            gradId={`${uid}-rbc`}
            dimpleId={`${uid}-rbcDimple`}
            opacity={opacity}
          />
        );
      })}
    </g>
  );
};

/** LDL particles, Macrophages -> Foam Cells, Activated Platelets & Wall-to-Wall Fibrin Thrombus. */
export const CellularPathologyLayer: React.FC<{
  uid: string;
  st: ArteryState;
}> = ({ uid, st }) => {
  const clotReach = st.clotResidual;

  return (
    <g>
      {/* 1. LDL yellow lipid particles drifting from lumen into subendothelial wall */}
      {st.ldl > 0.01 ? (
        <g opacity={clamp01(st.ldl * 1.4) * (1 - 0.55 * st.plaque)}>
          {LDL_SEEDS.map((d) => {
            const p = clamp01((st.ldl - d.delay) / 0.65);
            const ease = p * p * (3 - 2 * p);
            const x = lerpNum(d.startX, d.endX, ease);
            const baseEndY = d.endY + yLowerRemodelAt(x, st) * 0.35;
            const y = lerpNum(d.startY, baseEndY, ease);
            return (
              <circle
                key={`ldl-${d.id}`}
                cx={x}
                cy={y}
                r={d.r}
                fill={`url(#${uid}-ldl)`}
                stroke={medicalPalette.ldlRim}
                strokeWidth={0.8}
                opacity={clamp01(p * 2.5)}
              />
            );
          })}
        </g>
      ) : null}

      {/* 2. Macrophages rolling along endothelium, entering intima & becoming Foam Cells */}
      {st.macrophages > 0.01 ? (
        <g opacity={clamp01(st.macrophages * 1.6) * (1 - 0.25 * st.compress)}>
          {MACRO_SEEDS.map((m) => {
            const p = clamp01((st.macrophages - m.delay) / 0.55);
            const rollP = clamp01(p / 0.55);
            const enterP = clamp01((p - 0.4) / 0.4);
            const foamP = clamp01(Math.max((p - 0.65) / 0.35, st.plaque * 0.85));

            const x = lerpNum(m.startX, m.endX, rollP * rollP * (3 - 2 * rollP));
            const lumenBorder = yLowerLumenAt(x, st) - 10;
            const insideWallY = Math.max(yLowerLumenAt(x, st) + 18, m.endY + yLowerRemodelAt(x, st) * 0.25);
            const y = lerpNum(lumenBorder, insideWallY, enterP);
            const r = m.r * (1 + 0.18 * foamP);

            return (
              <g key={`mac-${m.id}`} transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`} opacity={clamp01(p * 3)}>
                <circle
                  cx={0}
                  cy={0}
                  r={r}
                  fill={foamP > 0.45 ? `url(#${uid}-foam)` : `url(#${uid}-macro)`}
                  stroke={foamP > 0.45 ? medicalPalette.foamCellRim : medicalPalette.macrophageShadow}
                  strokeWidth={1.1}
                />
                <path
                  d={`M ${-r * 0.35} ${-r * 0.25} C ${-r * 0.05} ${-r * 0.48}, ${r * 0.42} ${-r * 0.22}, ${r * 0.28} ${r * 0.16} C ${r * 0.18} ${r * 0.38}, ${-r * 0.16} ${r * 0.18}, ${-r * 0.35} ${-r * 0.25} Z`}
                  fill={medicalPalette.macrophageNucleus}
                  opacity={0.78}
                />
                {foamP > 0.1 ? (
                  <g opacity={foamP * 0.9}>
                    {[
                      { dx: -r * 0.35, dy: r * 0.32, rad: r * 0.22 },
                      { dx: r * 0.38, dy: -r * 0.24, rad: r * 0.18 },
                      { dx: r * 0.12, dy: r * 0.42, rad: r * 0.2 },
                      { dx: -r * 0.44, dy: -r * 0.05, rad: r * 0.16 },
                    ].map((vac, vi) => (
                      <circle
                        key={vi}
                        cx={vac.dx}
                        cy={vac.dy}
                        r={vac.rad}
                        fill={medicalPalette.ldlHighlight}
                        stroke={medicalPalette.ldlRim}
                        strokeWidth={0.5}
                      />
                    ))}
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>
      ) : null}

      {/* 3. Thrombus Mass + Fibrin Mesh + Trapped RBCs (hugging plaque slopes and sealing wall-to-wall) */}
      {clotReach > 0.02 ? (
        <g opacity={clamp01(clotReach * 1.3)}>
          {(() => {
            const baseW = 84 + 22 * clotReach;
            const xL = RUPTURE_X - baseW;
            const xR = RUPTURE_X + baseW;
            const yBaseCenter = yLowerLumenAt(RUPTURE_X, st) + 4;
            const yBaseL = yLowerLumenAt(xL, st) + 4;
            const yBaseR = yLowerLumenAt(xR, st) + 4;
            const yTopTarget = yUpperLumenAt(RUPTURE_X, st) - 1;
            const yPeak = lerpNum(yBaseCenter - 22, yTopTarget, clotReach);
            const shoulderW = 68 * clotReach;
            const dClot =
              `M ${xL.toFixed(1)} ${yBaseL.toFixed(1)} ` +
              `C ${(xL + 8).toFixed(1)} ${lerpNum(yBaseL, yPeak, 0.78).toFixed(1)}, ` +
              `${(RUPTURE_X - shoulderW).toFixed(1)} ${yPeak.toFixed(1)}, ` +
              `${RUPTURE_X.toFixed(1)} ${yPeak.toFixed(1)} ` +
              `C ${(RUPTURE_X + shoulderW).toFixed(1)} ${yPeak.toFixed(1)}, ` +
              `${(xR - 8).toFixed(1)} ${lerpNum(yBaseR, yPeak, 0.78).toFixed(1)}, ` +
              `${xR.toFixed(1)} ${yBaseR.toFixed(1)} ` +
              `Q ${RUPTURE_X.toFixed(1)} ${yBaseCenter.toFixed(1)} ${xL.toFixed(1)} ${yBaseL.toFixed(1)} Z`;

            const fibrinStrands = Array.from({ length: 20 }, (_, i) => {
              const frac0 = (i + 0.4) / 20;
              const frac1 = ((i * 5 + 3) % 20) / 20;
              const x0 = RUPTURE_X + (frac0 - 0.5) * baseW * 1.56;
              const x1 = RUPTURE_X + (frac1 - 0.5) * baseW * 1.5;
              const yFloor0 = yLowerLumenAt(x0, st) - 6;
              const yFloor1 = yLowerLumenAt(x1, st) - 6;
              const y0 = lerpNum(yFloor0, yPeak + 8, hash01(i, 51));
              const y1 = lerpNum(yFloor1, yPeak + 8, hash01(i, 52));
              const mx = (x0 + x1) * 0.5 + (hash01(i, 53) - 0.5) * 32;
              const my = (y0 + y1) * 0.5 + (hash01(i, 54) - 0.5) * 24;
              return `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
            });

            return (
              <>
                <path d={dClot} fill={`url(#${uid}-clot)`} stroke={medicalPalette.thrombusDeep} strokeWidth={1.5} strokeOpacity={0.7} />
                {CLOT_RBC_SEEDS.map((cr) => {
                  if (cr.v > clotReach * 1.05) return null;
                  const cx = RUPTURE_X + cr.u * (0.55 + 0.45 * clotReach);
                  const cyFloor = yLowerLumenAt(cx, st) - 10;
                  const cy = lerpNum(cyFloor, yPeak + 14, cr.v * 0.92);
                  return (
                    <RbcDisc
                      key={`crbc-${cr.id}`}
                      x={cx}
                      y={cy}
                      rx={cr.rx}
                      ry={cr.ry}
                      angleDeg={cr.rot}
                      gradId={`${uid}-rbc`}
                      dimpleId={`${uid}-rbcDimple`}
                      opacity={0.92}
                    />
                  );
                })}
                {fibrinStrands.map((fd, fi) => (
                  <path
                    key={`fib-${fi}`}
                    d={fd}
                    fill="none"
                    stroke={medicalPalette.fibrin}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    opacity={0.86}
                  />
                ))}
              </>
            );
          })()}
        </g>
      ) : null}

      {/* 4. Pale lilac Platelets streaming to crack & activating into spiky shapes */}
      {st.platelets > 0.01 ? (
        <g opacity={clamp01(st.platelets * 1.4) * (1 - 0.72 * st.compress)}>
          {PLATELET_SEEDS.map((pl) => {
            const p = clamp01((st.platelets - pl.delay) / 0.65);
            const ease = p * p * (3 - 2 * p);
            const x = lerpNum(pl.startX, pl.targetX, ease);
            const capY = yLowerLumenAt(pl.targetX, st);
            const yEnd = capY + pl.targetYOffset * (1 - 0.5 * st.compress);
            const y = lerpNum(pl.startY, yEnd, ease);
            const spike = clamp01((p - 0.45) / 0.45);
            const pts: Point2D[] = [];
            const spikes = 7;
            for (let k = 0; k < spikes * 2; k++) {
              const ang = (k * Math.PI) / spikes;
              const rad = k % 2 === 0 ? pl.r * (1 + 0.68 * spike) : pl.r * (1 - 0.34 * spike);
              pts.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad * (1 - 0.25 * (1 - spike)) });
            }
            const dPoly = pts.map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ") + " Z";
            return (
              <g
                key={`plt-${pl.id}`}
                transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${pl.rot.toFixed(1)})`}
                opacity={clamp01(p * 2.5)}
              >
                <path d={dPoly} fill={`url(#${uid}-platelet)`} stroke={medicalPalette.plateletShadow} strokeWidth={1.0} />
              </g>
            );
          })}
        </g>
      ) : null}
    </g>
  );
};
