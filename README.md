# Luto2 releases

Download page for the Luto2 Android app: https://luto2.com/

This repo holds only the website: the app's features, screenshots (`screens/`), install steps, FAQ, the download, and the Terms and Privacy pages.

**Screenshots:**
- Taken on the Android emulator in Expo Go against **staging**, in dark mode. Most feature screenshots use the luto2admin test account; the ban notice uses a dedicated staging demonstration account. Comments, notifications and follows come from staging test cooks; never show real users' data from production.
- Size: 600x1333 JPEG, quality 85. New captures retain the emulator status bar; older screenshots may show the demo 9:41 status bar.
- Check every screenshot and its alt text before publishing. Exclude dummy recipes such as Ginataang Rathalos and Fried egg (Sunny side up), including images where they appear behind a modal.
- Retake them when the app's look changes noticeably.

**Legal pages:** `terms.html`, `privacy.html` and `delete-account.html` are generated in the app repo with `node --experimental-strip-types --no-warnings scripts/legal-pages.mjs` (Node 22.13+; not an npm script, because `package.json` scripts are part of the app's native fingerprint): Terms and Privacy from the app's `src/data/legal.ts`, and the account deletion page from the script, with the contact email and date from `legal.ts`. Don't edit them by hand; regenerate them whenever the app's terms change (a new `legalVersion`). `delete-account.html` is the public account deletion link app stores ask for: it explains deleting in the app, asking by email, and what is deleted and kept.

**APK downloads are paused (since 2026-12-14)** while Luto2 is in closed testing on Google Play. The page has no download buttons or links; the hero and Download section ask visitors to email luto2admin@gmail.com to join the test, and versions in `releases.json` show only their date and notes. The APKs stay attached to their GitHub Releases. To bring downloads back, restore the buttons from git history (commit before "Pause APK downloads").

Each version's APK is attached to a [GitHub Release](https://github.com/leumanuel12/luto2-releases/releases) as **`luto2.apk`**. The page's button links to `releases/latest/download/luto2.apk`, which GitHub redirects to the newest release. Version details come from `releases.json` in this repo, not the GitHub API.

**The Total Downloads line is hidden** while APK downloads are paused: `app.js` no longer calls `loadDownloads()`; call it again to show the count. The workflow still builds `downloads.json`.

The hero's "Total Downloads" count comes from `downloads.json`, which this site never commits. The **Publish site** workflow (`.github/workflows/pages.yml`) builds it by adding up the `download_count` of every release's `luto2.apk`, so keep that exact file name. It then publishes the site to GitHub Pages. The workflow runs on every push to `main`, when a release is published, and hourly. Visitors never call the GitHub API, so its per-IP rate limit doesn't affect them. A note under the count says it can be up to an hour behind. If the file is missing (for example in a local preview) or the total is 0, the line stays hidden.

**Pages source:** Settings → Pages → Source must be **GitHub Actions**. GitHub pauses scheduled workflows in a repo with no activity for 60 days. If the count stops moving, re-enable the workflow under Actions, or run it by hand with **Run workflow**.

## Publishing a version

1. Build the APK with EAS (`production` profile).
2. Create a release here:
   - **Tag:** `v<version>`, e.g. `v1.0.0`. If the same version is rebuilt, use `v1.0.0-build2`.
   - **Title:** `Luto2 <version>`.
   - **Notes:** plain text describing what changed for users, one point per line.
   - **File:** attach the APK renamed to exactly `luto2.apk`.
3. Don't mark it as a pre-release: `latest` skips those.
4. Add the version at the **top** of `releases.json`, with these fields:
   - `version`, `tag`, `date` (YYYY-MM-DD)
   - `sizeBytes`
   - `notes`: one point per line (`\n` between them). The site shows each line as a bullet.
   - `sha256` (on Windows: `Get-FileHash luto2.apk`)

   Then commit and push.

Smaller changes reach installed apps as over-the-air updates and need no new release here.

The font is Manrope, under the SIL Open Font License (`fonts/OFL.txt`).

The scroll and entry animations use GSAP 3.15.1 with ScrollTrigger, copied into `vendor/` from the npm package. The site's security policy only loads scripts from its own domain, so there is no CDN. GSAP is free to use under its "Standard 'no charge' license". The animations are skipped for visitors who ask for reduced motion.

**Intro video:** `media/luto2-intro.mp4` (the 30-second promo, rendered in the app repo's `promo/intro-v2/` with the "kitchen funk" track) is the second video in the popup (the "Home cooking" ad below opens first). The popup opens 3 seconds after the page loads (`intro-video.js`), large in the centre of the screen (as wide as the page's content column, never taller than the screen). It is a modal dialog over a dimmed, blurred page, and it stays until the visitor closes it with × or Escape. It plays with sound; browsers allow that only after the visitor has clicked, tapped or pressed a key, so until then it plays muted with a "Tap for sound" button, and the first click or key press anywhere turns the sound on. Whenever it is closed, a sticky "Watch video" button (bottom left; a round play button on phones) replays it from the start with sound; closing it keeps it hidden for the rest of the browser session. The music was made with Eleven Music on a paid ElevenLabs plan (Starter), which allows commercial use but requires crediting "Eleven Music": keep the credit line under the video.

**First video, "Home cooking":** `media/luto2-ad.mp4` (21 MB), the vertical 30-second lifestyle ad with a voice-over (1080 × 1920, rendered in `../luto2-promo/ad/` at 6 Mbps for the web: `node ad/tools/run.mjs "ad/index.html?record=1&mbps=6&name=luto2-ad-web" 900`). The popup opens with it, and it comes first in the Videos section. Two buttons under the popup's title ("Home cooking", "App intro") switch between the videos; switching starts the chosen one from the beginning with sound, and "Watch video" replays the one last chosen. The list of videos, their sizes and credit lines is `VIDEOS` in `intro-video.js`. The popup's width follows the video's shape (`--ratio` in `style.css`, set by the dialog's `data-video`), so the ad gets a narrow card exactly as wide as its video, and the width animates on switching. Its credit line also says the scenes are AI-generated (ElevenLabs Seedance) and the app screens are real.

**Videos section** (`#videos`, "See Luto2 in action", between Join the test and the FAQ, linked from the nav): the same two videos as inline players with posters (`media/intro-poster.jpg` at 3.2 s, `media/ad-poster.jpg` at 1.7 s, grabbed with `../luto2-promo/ad/tools/poster.html`), each with a title, a line about it and its credit. On wide screens they sit side by side at the same height, the ad on the left (columns 5.0625fr : 16fr, the ratio of their widths at equal height); below 52rem they stack, the ad capped at 22rem wide. `intro-video.js` keeps only one video playing at a time, the popup's included. The nav links stay on one line (no wrapping, gap shrinks to 1.25rem) and hide below 48rem.
