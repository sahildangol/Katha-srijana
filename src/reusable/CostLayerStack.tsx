import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { font, gradients } from "../theme";

/**
 * Stacked cost meter: a gold base value with add-on layers building up on top,
 * each layer appearing on its own cue. Used to show why a final price is larger
 * than the base reference.
 */

export type CostLayer = {
  id: string;
  /** Short glyph or label shown inside the bar. */
  label: string;
  /** Scene-local seconds when the layer lands. */
  at: number;
  color?: string;
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (v: number): number => {
  const p = clamp01(v);
  return p * p * (3 - 2 * p);
};

const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const CostLayerStack: React.FC<{
  /** Ordered top-to-bottom; the first entry animates last visually. */
  layers: CostLayer[];
  /** Pre-formatted base value, e.g. "Rs 3,39,300". */
  total: string;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  gap?: number;
  layerHeight?: number;
  totalHeight?: number;
  /** Resting opacity of a layer that has not landed yet. */
  ghostOpacity?: number;
  style?: React.CSSProperties;
}> = ({
  layers,
  total,
  time,
  gap = 8,
  layerHeight = 38,
  totalHeight = 68,
  ghostOpacity = 0.18,
  style,
}) => {
  const localT = useT();
  const t = time ?? localT;

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap, ...style }}>
      {layers.map((layer) => {
        const p = smooth((t - layer.at) / 0.55);
        return (
          <div
            key={layer.id}
            style={{
              height: layerHeight,
              borderRadius: 10,
              background: layer.color ?? "#B82520",
              border: "1px solid rgba(255,255,255,0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: font,
              fontSize: Math.round(layerHeight * 0.53),
              fontWeight: 700,
              color: "#FFFFFF",
              opacity: ghostOpacity + p * (1 - ghostOpacity),
              transform: `translateY(${(1 - p) * 8}px)`,
            }}
          >
            {layer.label}
          </div>
        );
      })}

      <div
        style={{
          height: totalHeight,
          borderRadius: 12,
          background: gradients.goldPlate,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: font,
          fontSize: Math.round(totalHeight * 0.35),
          fontWeight: 700,
          color: "#3A2A00",
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.55)",
        }}
      >
        {total}
      </div>
    </div>
  );
};
