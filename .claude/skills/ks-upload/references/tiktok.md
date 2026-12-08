# TikTok (web) — UNVERIFIED until the first dry-run; update after each run


Account check passed 2026-12-07 (Chrome "Browser 1"): logged in as katha.srijana, profile shows Edit profile.
- URL: https://www.tiktok.com/tiktokstudio/upload
- Account check: top-right avatar → profile handle `@katha.srijana`.
- Upload: "Select video" → `file_upload` on the hidden `input[type=file]`. Wait for the progress bar to finish.
- **Description**: replace the auto-filled filename with the TikTok caption (hashtags inline).
- **Cover**: "Edit cover" → upload `cover.jpg` or choose the hook frame.
- **Settings / Show more**: "Who can watch" Everyone; comments on; **AI-generated content** toggle per post.md;
  "Content disclosure" off (it's our own brand; turn on "Your brand" only if the post promotes the studio offer
  explicitly in the video).
- **Post** → wait for "Your video has been uploaded" → Studio **Posts** list → copy the video URL.
- Traps: copyright check may run before Post is enabled — wait; don't schedule unless asked.
