---
name: ks-review
description: Use for "weekly review", "how are we doing", "how did ks NNN do", or the kill/keep check — reads post insights on each platform through Chrome (read-only), logs them to analytics/log.csv, updates experiments and formats, and recommends what to make next.
---

# Review

Read-only on every platform: never like, reply, follow, boost or change settings.

## 1. Collect (Chrome, kathasrijana profile; account check as in `ks-upload`)
| Platform | Where | Fields |
|---|---|---|
| TikTok | tiktok.com/tiktokstudio → Posts → a post → Analytics | views, avg watch time, watched full %, retention at 2–3 s, traffic source (For You %), likes, comments, shares, saves, new followers |
| Instagram | post → "View insights" (needs a Professional account; else log likes/comments/views only) | plays, 3 s / skip rate, avg watch time, shares, saves, follows |
| Facebook Page | Business Suite → Insights → Content | plays, 3 s views, avg watch, shares, follows |
| YouTube | Studio → Content → Shorts → Analytics | views, "stayed to watch" %, avg view duration, likes, shares, subs |
Also count **qualified DMs**: business accounts or people asking about reels/prices (open inboxes read-only; never
reply). Log counts only — no names or message text in the repo.

## 2. Log
- One row per post per platform in `analytics/log.csv` (fill `views_48h` at ≥ 48 h, `views_7d` at ≥ 7 days).
- Fill the result columns + verdict in `strategy/experiments.md` (verdict: win / neutral / loss vs channel median).
- Update `strategy/formats.md` status: ≥ 3 posts → testing verdict; 3 below median in a row → dropped.

## 3. Report (≤ 15 lines, or publish a page if the user asks for one to share)
- Totals this week vs last: posts, views, followers per platform, qualified DMs, calls booked.
- Best and worst post with the likely reason (hook, length, topic, posting time) — evidence, not guesses.
- What one variable to test next, and the next 3 reels to make (topic + format + vertical).
- Kill/keep status against `strategy/positioning.md` (posts so far / 30, weeks / 6, leads / 2).
