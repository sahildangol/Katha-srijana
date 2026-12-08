// Shared layout contract for 1080x1920 vertical reels.
export const CANVAS = { width: 1080, height: 1920, fps: 30 } as const;

export const SAFE = {
  marginX: 72,
  top: 180,
  contentTop: 430,
  /** No card, chart, label or chip may cross this line. */
  lowerThirdMaxY: 1290,
  /** Caption block bottom offset. */
  captionBottom: 480,
  captionBand: [1327, 1440] as const,
  /** Reserved for TikTok / Reels description and UI. */
  platformUiBottom: 480,
} as const;

export const CAPTION = {
  fontSize: 44,
  lineHeight: 1.28,
  maxWidth: 940,
  maxLines: 2,
  bottom: SAFE.captionBottom,
} as const;

/** Phone platform UI (Reels / TikTok / Shorts) that covers the video. Keep content out of these zones. */
export const PLATFORM_SAFE = {
  /** Status bar, back button, "Reels" header. */
  topUi: 240,
  /** Username, description, audio line start here. */
  bottomUi: 1500,
  /** Like / comment / share / audio rail on the right. */
  rightRail: { x: 930, top: 960, bottom: 1700 },
  /** Centred captions this wide (x 170–910) clear the right rail. */
  captionMaxWidth: 740,
  /** Content band for hero visuals. */
  content: { top: 250, bottom: 1290, left: 60, right: 1020, rightBelowRail: 930 },
} as const;
