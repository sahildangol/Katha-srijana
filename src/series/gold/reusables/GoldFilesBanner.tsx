import React from "react";
import { colors, font, gradients } from "../../../theme";

export interface GoldFilesBannerProps {
  seriesTitle?: string;
  episodeNumber?: string | number;
  episodeTitle?: string;
  progress?: number;
  showBar?: boolean;
  style?: React.CSSProperties;
}

/**
 * Signature "The Gold Files" title and sting banner lockup.
 * Renders the gold series microtag, headline lockup, animated golden rule,
 * and episode descriptor.
 */
export const GoldFilesBanner: React.FC<GoldFilesBannerProps> = ({
  seriesTitle = "THE GOLD FILES",
  episodeNumber = "05",
  episodeTitle = "THE PREDICTION FORMULA",
  progress = 1,
  showBar = true,
  style,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        fontFamily: font,
        ...style,
      }}
    >
      {/* Series Tag */}
      <div
        style={{
          fontFamily: font,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 6.5,
          color: colors.goldDeep,
          opacity: progress,
        }}
      >
        {seriesTitle}
      </div>

      {/* Gold Divider Rule */}
      {showBar ? (
        <div
          style={{
            width: 260,
            height: 6,
            borderRadius: 99,
            background: gradients.gold,
            margin: "24px auto 0",
            transform: `scaleX(${progress})`,
            opacity: progress,
          }}
        />
      ) : null}

      {/* Episode Tagline */}
      {episodeTitle ? (
        <div
          style={{
            marginTop: 20,
            opacity: progress,
            fontFamily: font,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 3.4,
            color: colors.goldDeep,
            textTransform: "uppercase",
          }}
        >
          EPISODE {episodeNumber} · {episodeTitle}
        </div>
      ) : null}
    </div>
  );
};
