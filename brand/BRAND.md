# Katha Srijana: design language (v1, 2026-12-07)

**Name:** Katha Srijana (कथा सृजना, "story making") · **Handle:** @katha.srijana · **Contact:** kathasrijana@gmail.com
**Bio line:** Brand stories, told in Reels. · **CTA:** DM "REEL" for a free first edit in 24 h.
This is Katha's own system. Nothing here comes from @realfinshark / The Gold Files; don't import their look.

## Idea: a storyteller's world
Every reel feels like a story told to you, not a slide deck. Two moods share one identity:
- **Day: lokta.** Warm handmade-paper cream, ink lines, teal and marigold. For explainers, facts, how-things-work.
- **Night: katha.** Deep night-teal, lamplight marigold, soft grain, silhouettes. For folklore, mystery, history, stories.
A reel can move from night (the story) to day (the reveal); that move is the Katha signature.

## Colour (`src/theme.ts` → `katha`)
| Name | Hex | Use |
|---|---|---|
| teal | `#2B8A8C` | logo, frames, progress, brand moments |
| tealDeep | `#1C5E60` | teal text on lokta; active caption word by day |
| tealLight | `#8FD0CD` | teal on night/footage; active caption word at night |
| marigold | `#FFB627` | the one word or number that matters (ink stroke 2–2.8 px); lamplight |
| marigoldDeep | `#B36F00` | marigold text on lokta |
| sindoor | `#D7372F` | danger, warnings, myths busted; never decoration |
| lokta | `#F4EEE2` | day background |
| night | `#0E1A1C` | night background |
| ink | `#14201F` | text, line art, strokes |
Rule of three: per scene one background, one accent (teal or marigold), sindoor only when something is wrong or dangerous.

## Type
Poppins for Latin and Devanagari (the logo face). Headlines 800–900, body 500, captions 700.
Devanagari is welcome on screen (titles, key words): it is part of the identity. Never mix more than two
weights in one line.

## Shapes and texture
- Line art in ink (3–4 px), rounded ends; illustrated objects over icons; folk-art motifs (dhaka triangles,
  window lattice, prayer-flag strips) as dividers and frames, used lightly.
- Lokta grain overlay at 4–6% by day; film grain + vignette at night. No glassmorphism, no neon, no stock 3D blobs.
- Cards: rounded 28 px, lokta-white `#FBF8F1` by day, `rgba(255,255,255,0.06)` + teal hairline at night.

## Motion
Storybook pacing: things are drawn, unfold, light up. Ink-draw reveals, paper-fold transitions, lamp-glow
pulses for emphasis. Eased 0.5–0.8 s; holds ≥ 1.5 s; slow camera drift on every hold; no shakes or strobes.

## Captions
- **One text layer.** The bottom captions carry the narration. Never put a headline or title on screen that
  repeats or paraphrases what is being said. On-screen text is only for what the voice doesn't say at that
  moment: labels on objects, a number on a chart, a name or a date. A full-screen title beat is allowed only if
  captions are hidden for it.
≤ 3 words per chunk in the platform-safe band; active word teal (day `tealDeep`, night `tealLight`); story
keywords marigold with ink stroke; no caption while a full-screen title says the same words.

## Logo
`<KathaMark/>` top-right on every reel (96 px, 90% opacity). End card: inline mark 320 px + "Made by Katha Srijana"
+ handle. No offer in the video: "DM REEL for a free first edit" goes only in the post caption. File: `brand/logos/katha-mark.png` (recreated from the profile picture; replace
with the original file if one exists and re-sample `teal`).

## Voice
A storyteller: curious, warm, a little mysterious at night, clear by day. Short sentences. Nepali context always
(places, Rs, local life). Narration: local Kokoro `am_michael` (US male) or `af_heart` (female) by default;
Nepali-language reels use a real recording.
