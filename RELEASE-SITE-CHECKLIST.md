# Release → site checklist

Turki, 20 Dec 2026: the site has to match the app every time a version is
**published**. Published means a public download or a public TestFlight build.
A merged pull request or an internal TestFlight build is not published.
Follow this list the same day, as one pull request, and merge it once it is green.

Not served: `.github/scripts/assemble-site.js` publishes only the files it lists.

## What is already automatic

| What | Who writes it | When |
|---|---|---|
| Windows/Linux download links, `releases.json`, the home page in all 9 languages | `.github/workflows/sync-release.yml` (pushes to `main`, then deploys) | on the app repo's `khayt-release` dispatch, and every hour |
| `mac/appcast.xml` and the `data-mac-version` line on all nine home pages | the Mac release job (`khayt-release`) | on each Mac release |
| The guard: every page names the newest versions, and each has a post | `scripts/check-release-versions.js` via `.github/workflows/release-versions.yml` | every PR, daily at 06:17 UTC, by hand |

If the Release versions run goes red after a release, the reason is in its
log. It is usually the news post (step 2 below), or the hour before
the sync has run.

## Each published release

1. **Read the release notes in full.** Desktop: `gh release view vX.Y.Z -R KhaytApp/Khayt`.
   Mac: `gh release view v4.0.0-beta.N -R KhaytApp/khayt-mac`. iPhone: the TestFlight
   "What to Test" of the **external** build. List every user-visible change: new features,
   changed steps or menu names, renamed buttons, removed things, new settings or
   defaults, new roles or permissions.
2. **News post**, in all 9 languages (standing order since 9 Dec 2026). Use the slug
   `khayt-<major>-<minor>[-<patch>]` or `mac-beta-<n>`, because the guard looks for it.
   Run `node scripts/new-post.js`, then `node scripts/test-new-post.js`.
3. **For each change, find where the site says it**, in English first:
   - the home page (`index.html` and `app.js`: features, FAQ, download card);
   - `/cloud/` (`cloud/index.html` and `services.js`);
   - every `help/*/index.html` that covers the area, including its "Applies to" line
     and its steps;
   - the landing pages (`scripts/landing-text.js`);
   - `/connectors/`.

   Fix stale steps and wording, and add what is missing where a reader would look for it.
4. **Coming soon → real.** If the release ships something the site shows as
   **Coming soon** (the badge, the "What's coming" list, a help note "Coming soon: …"),
   replace the badge with the real description the same day, and take the item off the
   list.
5. **Screenshots.** If a window in a screenshot changed visibly, replace the screenshot.
   Take it from CI or simulator artifacts, never a build on Turki's Mac and never a
   Figma redesign.
6. **All 9 languages.** Add the translations to `scripts/page-text/<code>/*.json`,
   `scripts/home-text/<code>.json` and `scripts/landing-text-intl.js`. Arabic is in the page
   itself, or in `services.js` and `app.js`. Then rebuild and check:
   `node scripts/make-ar-pages.js --strings <code>` must print `{}` for each language.
   In Arabic the brand is خيط; shop = ورشة, job = الطلب.
7. **Rebuild and check:**
   - run make-landing, sync-static-text, make-ar, stamp-posts, make-feed, prerender,
     make-ar-pages, make-redirects, color-scheme, csp, stamp-assets, stamp-sitemap
     and make-dev-docs;
   - then `node scripts/check-site.js` and `node scripts/check-release-versions.js`.
8. **PR, merge on green, check live** (including the Arabic page at phone width), and report
   to Dev Hub.

## Rules that do not change

- **Published, or Coming soon.** A feature that is merged but not released, or approved
  work in progress, may be shown only with the **Coming soon** badge (قريبًا in Arabic). Never
  give a date or promise a version. Help articles describe only what works today, with at
  most a one-line "Coming soon: …" note. Never show an idea that is not approved, and never
  anything about prices, money or legal promises.
- Never claim ZATCA Phase 2. ZATCA is named only in Arabic.
- Privacy and terms wording waits for Turki's own read.
