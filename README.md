# Luto2 releases

Download page for the Luto2 Android app: https://leumanuel12.github.io/luto2-releases/

This repo holds only the website: the app's features, screenshots (`screens/`), install steps, FAQ and the download.

**Screenshots:**
- Taken on the Android emulator, in dark mode, using the dev-only demo kitchen. They show starter recipes only, never real users' data.
- Size: 600 px wide JPEG.
- Retake them when the app's look changes noticeably.

Each version's APK is attached to a [GitHub Release](https://github.com/leumanuel12/luto2-releases/releases) as **`luto2.apk`**. The page's button links to `releases/latest/download/luto2.apk`, which GitHub redirects to the newest release. Version details come from `releases.json` in this repo, not the GitHub API.

The hero's "Total App Downloads" count is the one GitHub API call. `app.js` adds up the `download_count` of every release's `luto2.apk`, so keep that exact file name. GitHub allows 60 unauthenticated calls an hour per visitor's IP, and the page keeps the total for 10 minutes in `sessionStorage`. If the call fails or the total is 0, the line stays hidden. The security policy allows `connect-src https://api.github.com` for this.

## Publishing a version

1. Build the APK with EAS (`production` profile).
2. Create a release here:
   - **Tag:** `v<version>`, e.g. `v1.0.0`. If the same version is rebuilt, use `v1.0.0-build2`.
   - **Title:** `Luto2 <version>`.
   - **Notes:** plain text describing what changed for users.
   - **File:** attach the APK renamed to exactly `luto2.apk`.
3. Don't mark it as a pre-release: `latest` skips those.
4. Add the version at the **top** of `releases.json`, with these fields:
   - `version`, `tag`, `date` (YYYY-MM-DD)
   - `sizeBytes`
   - `notes`
   - `sha256` (on Windows: `Get-FileHash luto2.apk`)

   Then commit and push.

Smaller changes reach installed apps as over-the-air updates and need no new release here.

The font is Manrope, under the SIL Open Font License (`fonts/OFL.txt`).

The scroll and entry animations use GSAP 3.15.1 with ScrollTrigger, copied into `vendor/` from the npm package. The site's security policy only loads scripts from its own domain, so there is no CDN. GSAP is free to use under its "Standard 'no charge' license". The animations are skipped for visitors who ask for reduced motion.
