---
name: ks-assets
description: Use after every Katha Srijana edit (and whenever adding fonts, images, AI-generated media or components) — extract reusable components into src/reusable or src/series with a registry line, keep check_registry.py passing, and log licences and AI-generated assets.
---

# Reusable assets

Every reel should leave the library richer, so the next reel is faster. Do this automatically; never ask.

## Components
1. After the edit, look at `projects/ks_NNN/work/remotion/`. Anything story-independent (a chart, metaphor object,
   transition, end card, format intro) moves to:
   - `src/reusable/<Name>.tsx` — useful across formats.
   - `src/series/<format>/` — specific to one format (e.g. `src/series/story/`, `src/series/medical/`); add a line to
     that series' `README.md`.
2. Replace episode copy with props (text, numbers, colours from theme, timings as `start`/`at`). The episode file
   keeps only story data.
3. Add one compact entry to `src/reusable/registry.json` (`name`, `purpose`, `category`, `location`, `keywords`).
4. `python3 scripts/check_registry.py` — it FAILS on duplicate exports or near-identical files: merge into the
   existing module, never ship two. `npx tsc --noEmit` must stay clean.
5. Brand values only via `src/theme.ts` (`katha`, `colors`) and `src/reusable/layout.ts` — no new hard-coded hex.

## Media
| Kind | Where | Log |
|---|---|---|
| Music / SFX | `assets/audio/{music,sfx}/` + README row | `assets/licenses/README.md` |
| Images, maps, icons, footage | `assets/graphics/<topic>/` | `assets/licenses/README.md` (source URL, licence, author) |
| AI images / video / voices | `assets/ai/<ks_NNN or topic>/` | `assets/ai/README.md` (tool, prompt, realistic? → AI label) |
| Fonts | `public/fonts/` + `brand/typography/` | `assets/licenses/README.md` |

- Licensed or public-domain only (CC0, CC BY with credit, Pexels/Pixabay/Unsplash licence, Wikimedia with the file's
  licence, NASA/USGS public domain). No screenshots of other creators' videos, no brand logos, no stock watermarks.
- AI generation: never generate real, identifiable people, brand logos or fake official documents.
- Big files (> 50 MB) stay out of git: put them under `assets/` and add a `.gitignore` line if needed.

## Format kits (grow over time)
When a format moves to `testing` in `strategy/formats.md`, give it a kit: intro/hook card, signature component,
end card variant, music + SFX palette — listed in its series README so `ks-edit` can build the next one in minutes.
