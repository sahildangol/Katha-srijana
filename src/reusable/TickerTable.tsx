import React from "react";
import { colors, font } from "../theme";

export interface TickerColumn {
  key: string;
  label: string;
  width?: number | string;
  align?: "left" | "right" | "center";
}

export interface TickerRowStatus {
  label: string;
  color: string;
  tint: string;
  isHighlight?: boolean;
}

export interface TickerRowData {
  id: string;
  values: Record<string, string | number>;
  status?: TickerRowStatus;
}

export interface TickerTableProps {
  columns: TickerColumn[];
  rows: TickerRowData[];
  currentTime: number;
  startTime: number;
  rowStep?: number;
  rowHeight?: number;
  visibleCount?: number;
  pulseProgress?: number;
  highlightRowId?: string;
  style?: React.CSSProperties;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smoothstep = (v: number): number => {
  const p = clamp01(v);
  return p * p * (3 - 2 * p);
};

/**
 * Universal animated data ticker table.
 * Supports sliding viewport window, tabular numbers, status pills,
 * and active/outlier row pulse animations on clean paper cards.
 */
export const TickerTable: React.FC<TickerTableProps> = ({
  columns,
  rows,
  currentTime,
  startTime,
  rowStep = 0.28,
  rowHeight = 56,
  visibleCount = 6,
  pulseProgress = 0,
  highlightRowId,
  style,
}) => {
  const count = Math.max(
    0,
    Math.min(rows.length, Math.floor((currentTime - startTime) / rowStep) + 1)
  );

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        fontFamily: font,
        ...style,
      }}
    >
      {/* Fixed Table Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: 44,
          padding: "0 18px",
          borderBottom: "1.5px solid rgba(23,33,28,0.16)",
        }}
      >
        {columns.map((col) => (
          <div
            key={col.key}
            style={{
              width: col.width ?? "auto",
              flex: col.width ? undefined : 1,
              textAlign: col.align ?? "left",
              fontFamily: font,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1.6,
              color: colors.muted,
              textTransform: "uppercase",
            }}
          >
            {col.label}
          </div>
        ))}
      </div>

      {/* Sliding Ticker Viewport */}
      <div
        style={{
          position: "relative",
          height: visibleCount * rowHeight,
          overflow: "hidden",
        }}
      >
        {/* Placeholder dashed slots for initial state */}
        {Array.from({ length: Math.max(0, visibleCount - count) }).map((_, k) => (
          <div
            key={`ghost-${k}`}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: k * rowHeight,
              height: rowHeight,
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              borderBottom: "1px dashed rgba(23,33,28,0.08)",
              opacity: 0.5,
            }}
          >
            {columns.map((col, cIdx) => (
              <div
                key={col.key}
                style={{
                  width: col.width ?? "auto",
                  flex: col.width ? undefined : 1,
                  display: "flex",
                  justifyContent:
                    col.align === "right"
                      ? "flex-end"
                      : col.align === "center"
                        ? "center"
                        : "flex-start",
                }}
              >
                <div
                  style={{
                    width: cIdx === 0 ? 80 : 96,
                    height: 12,
                    borderRadius: 99,
                    background: "rgba(23,33,28,0.06)",
                  }}
                />
              </div>
            ))}
          </div>
        ))}

        {/* Live Active Sliding Rows */}
        {rows.map((r, i) => {
          const ti = startTime + i * rowStep;
          const p = smoothstep((currentTime - ti) / 0.32);
          if (p <= 0.001) return null;

          const y = (visibleCount - count + i) * rowHeight + (1 - p) * 34;
          const isHighlight = r.id === highlightRowId || r.status?.isHighlight;
          const chipScale = isHighlight ? 1 + pulseProgress * 0.16 : 1;

          return (
            <div
              key={r.id}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: y,
                height: rowHeight,
                display: "flex",
                alignItems: "center",
                padding: "0 18px",
                opacity: p,
                background: "transparent",
                borderBottom: "1px solid rgba(23,33,28,0.07)",
                boxShadow:
                  isHighlight && pulseProgress > 0.1
                    ? `inset 4px 0 0 ${r.status?.color ?? colors.negative}`
                    : "none",
              }}
            >
              {columns.map((col) => {
                const isStatusCol = col.key === "status" || col.key === "error";
                const val = r.values[col.key];

                if (isStatusCol && r.status) {
                  return (
                    <div
                      key={col.key}
                      style={{
                        width: col.width ?? "auto",
                        flex: col.width ? undefined : 1,
                        display: "flex",
                        justifyContent:
                          col.align === "right"
                            ? "flex-end"
                            : col.align === "center"
                              ? "center"
                              : "flex-start",
                      }}
                    >
                      <div
                        style={{
                          padding: "5px 10px",
                          borderRadius: 9,
                          background: r.status.tint,
                          color: r.status.color,
                          fontFamily: font,
                          fontSize: 20,
                          fontWeight: 700,
                          fontVariantNumeric: "tabular-nums",
                          letterSpacing: -0.4,
                          transform: `scale(${chipScale})`,
                          boxShadow:
                            isHighlight && pulseProgress > 0.1
                              ? `0 0 ${12 + pulseProgress * 20}px ${r.status.color}55`
                              : "none",
                        }}
                      >
                        {r.status.label}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={col.key}
                    style={{
                      width: col.width ?? "auto",
                      flex: col.width ? undefined : 1,
                      textAlign: col.align ?? "left",
                      fontFamily: font,
                      fontSize: col.align === "right" ? 24 : 25,
                      fontWeight: col.align === "right" ? 500 : 700,
                      color: colors.ink,
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: -0.4,
                    }}
                  >
                    {val}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
