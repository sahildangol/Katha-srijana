import React from "react";
import { PLATFORM_SAFE } from "./layout";

/** QA overlay: shades the phone-UI zones (top header, bottom description, right action rail) and outlines the
 *  content band. Render it only for stills/drafts (e.g. a `guide` prop), never in the final. */
export const SafeZoneGuide: React.FC<{ show?: boolean }> = ({ show = true }) => {
  if (!show) return null;
  const P = PLATFORM_SAFE;
  const zone: React.CSSProperties = { position: "absolute", background: "rgba(245,46,39,0.22)", border: "2px dashed rgba(245,46,39,0.9)" };
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 999 }}>
      <div style={{ ...zone, left: 0, right: 0, top: 0, height: P.topUi }} />
      <div style={{ ...zone, left: 0, right: 0, top: P.bottomUi, bottom: 0 }} />
      <div style={{ ...zone, left: P.rightRail.x, right: 0, top: P.rightRail.top, height: P.rightRail.bottom - P.rightRail.top }} />
      <div style={{ position: "absolute", left: P.content.left, top: P.content.top, width: P.content.right - P.content.left, height: P.content.bottom - P.content.top, border: "2px solid rgba(63,191,0,0.8)" }} />
      <div style={{ position: "absolute", left: 540 - P.captionMaxWidth / 2, width: P.captionMaxWidth, top: 1320, height: 130, border: "2px solid rgba(23,33,28,0.6)" }} />
    </div>
  );
};
