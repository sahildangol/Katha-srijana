# Instagram (web) — UNVERIFIED until the first dry-run; update after each run


Account check passed 2026-12-07 (Chrome "Browser 1"): logged in as katha.srijana, profile shows Edit profile.
- URL: https://www.instagram.com/ → left rail **Create (+)** → **Post** (Reels upload through Post when the file is a video).
- Account check: left rail avatar → profile shows `katha.srijana` with **Edit profile** (not "Follow").
- Upload: "Select from computer" opens a file input → use `file_upload` on the `input[type=file]` in the dialog.
- Crop step: choose **Original** or **9:16** (aspect icon bottom-left) → **Next**. Edit/cover step: **Cover photo**
  → "Select from computer" for `cover.jpg` if offered, else pick the hook frame → **Next**.
- Caption box: paste the Instagram caption. **Advanced settings**: "AI label" toggle (if shown) per post.md;
  keep "Hide like counts" off; "Also share to Facebook" only once the FB Page is linked in Accounts Center.
- **Share** → wait for "Your reel has been shared" → open profile, newest tile → copy URL (`/reel/<id>/`).
- Traps: dialog closes on Escape (loses edits); upload > 90 s may post as a regular video post.
