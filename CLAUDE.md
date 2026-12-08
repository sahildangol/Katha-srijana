# Katha Srijana — AI content studio

@katha.srijana (Instagram, TikTok, Facebook Page, YouTube Shorts) is where the reel studio in `~/buisness`
posts its AI experiments. Every reel is a demo a Nepali business could buy. Goal: inbound DMs ("REEL") →
free first edit in 24 h → monthly plan (`~/buisness/plan/packages.md`; never put prices in posts).
Strategy, buyer verticals and kill criteria: `strategy/positioning.md`. Formats being tested: `strategy/formats.md`.

## One prompt → one skill
| The user says | Skill |
|---|---|
| "make a reel about X" · "ks NNN" · "do the next experiment" | `ks-reel` (runs the whole chain) |
| "find what's trending" · "research X" | `ks-research` |
| "script X" | `ks-script` |
| "edit ks NNN" · "fix ks NNN" | `ks-edit` (uses `ks-sfx`, `ks-sound`, `ks-captions`, `ks-assets`) |
| "captions for ks NNN" | `ks-captions` |
| "post ks NNN" · "upload ks NNN" | `ks-upload` |
| "weekly review" · "how are we doing" | `ks-review` |

## Hard rules
- **Accounts:** only kathasrijana@gmail.com and the @katha.srijana accounts. In Chrome, confirm the logged-in
  handle before acting; wrong or logged-out account → stop and tell the user. Never use or reveal any other
  email of the user. Inside this repo this replaces the `~/buisness` Gmail rule.
- **Publishing is public:** post only when the user's own message says post/upload; otherwise stop on the final
  Share/Publish screen. Never create accounts, change account settings, accept terms, follow, comment or DM
  without asking first.
- **AI disclosure:** switch on each platform's AI label when voice or visuals are realistic AI (cloned voice,
  AI faces, photoreal scenes). Never imitate a real person, brand, logo, voice or someone else's video.
- **Facts:** every on-screen number has a source in `research/`. Health and finance are education only. Never
  fabricate figures, documents, logos, testimonials, client names or results.
- **Timing:** the voice track wins; scenes, captions and SFX start on real word onsets (`reel.py words`).
- **Design:** Katha's own language in `brand/BRAND.md`; values only from `src/theme.ts` (`katha`) and
  `brand/DESIGN_TOKENS.json`. Never borrow @realfinshark / Gold Files styling.
- **Reuse:** grep `src/reusable/registry.json` first; extend, never copy; `scripts/check_registry.py` must pass.
- Fetch missing licensed fonts/music/SFX/visuals without asking; log each in `assets/licenses/README.md`.
- Never edit `projects/*/input/`. Never ask mid-run; stop only for the cases listed in `ks-reel`.

## Map
| Path | What |
|---|---|
| `strategy/` | positioning, formats library, experiments log, calendar |
| `research/` | `YYYY-MM-DD-<slug>.md`: trend scans and fact sheets with sources |
| `projects/ks_NNN/` | `input/` (brief, script — never edited) · `work/` (voice, timings, Remotion code, cues) |
| `outputs/ks_NNN/` | `final.mp4` · `cover.jpg` · `post.md` (captions per platform, posted URLs) |
| `analytics/log.csv` | one row per post per platform |
| `scripts/reel.py` | `new · voice · assemble · prep · tighten · align · words · mix · render · clean · status` |
| `src/reusable/` + `registry.json` | shared Remotion components · `src/series/<series>/` series components |
| `assets/audio/{music,sfx}/README.md` | sound libraries (lookup tables) · `brand/` tokens, logo, BRAND.md |
| `templates/` | brief + post templates, Remotion project scaffold |

## Engine
Engine forked from `~/reels` on 2026-12-07 (its finance/medical series components stay as building blocks, recoloured by the Katha theme). `.venv` and
`.venv-tts` are symlinks into `~/reels`. AI voice = local Kokoro-82M (`scripts/tts.py`); no paid voice APIs.
Remotion API: `remotion-best-practices` skill. Ad-hoc FFmpeg: `ffmpeg-skill`.
