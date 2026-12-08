import React from "react";
import { AbsoluteFill } from "remotion";
import { colors, font } from "./theme";
import { WorldMap } from "./reusable/WorldMap";
import { russiaPath, ukrainePath } from "./reusable/worldGeometry";
import { GoldStack } from "./series/gold/reusables/GoldPrimitives";
import { FontGate } from "./reusable/FontGate";

export const GoldLibraryPreview: React.FC = () => (
  <FontGate>
  <AbsoluteFill style={{ backgroundColor: colors.paper }}>
    <div style={{ position: "absolute", left: 72, top: 150 }}>
      <div style={{ fontFamily: font, fontSize: 20, fontWeight: 700, letterSpacing: 3, color: colors.muted }}>
        REUSABLE PRIMITIVES
      </div>
      <div style={{ fontFamily: font, fontSize: 64, fontWeight: 700, letterSpacing: -2, color: colors.ink, marginTop: 10 }}>
        Map, bullion, captions.
      </div>
    </div>

    <div style={{ position: "absolute", left: 72, top: 400 }}>
      <WorldMap
        width={936}
        nodeP={1}
        highlights={[
          { path: russiaPath, fill: "rgba(245,46,39,0.55)", stroke: "rgba(245,46,39,0.95)" },
          { path: ukrainePath, fill: "rgba(255,215,0,0.75)", stroke: "rgba(170,124,17,0.95)" },
        ]}
        labels={[{ text: "RUSSIA", left: "74%", top: "15%", color: colors.negative }]}
      />
    </div>

    <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", justifyContent: "center" }}>
      <GoldStack rows={2} scale={0.9} />
    </div>

    <div style={{ position: "absolute", left: 72, right: 72, bottom: 480, textAlign: "center", fontFamily: font, fontSize: 44, fontWeight: 700, color: colors.ink }}>
      Captions live at bottom 480.
    </div>
  </AbsoluteFill>
  </FontGate>
);
