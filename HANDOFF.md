# HANDOFF — Gospel Harmony Reader

Updated on every commit (the pre-commit hook refuses a commit that does not stage this file).
Last updated: 2026-12-06, Phase B (publish to GitHub Pages under the personal account).

## 1. Owner, accounts, visibility

| Item | State |
|---|---|
| Owner | Curt McNiff (personal project, non-commercial) |
| GitHub account | Curt's personal account `vg4zwfpr8k-cbm` (created 2026-12-06). Never the work GitHub account, work email, work OneDrive or work routines. Commits are authored as `Curt McNiff <365712754+vg4zwfpr8k-cbm@users.noreply.github.com>` (repo-local git config). |
| GitHub sign-in on this laptop | Kept apart from the work login: `gh` with `GH_CONFIG_DIR=C:\GospelHarmony\gospel-harmony-private\gh`, and the repo's own credential helper uses only that config (repo-local `credential.helper`). Work git credentials are never used for this repo. |
| Repository | <https://github.com/vg4zwfpr8k-cbm/gospel-harmony-reader> (PUBLIC), branch `main`; local clone `C:\GospelHarmony\gospel-harmony-reader`. |
| Pages URL / domain | <https://vg4zwfpr8k-cbm.github.io/gospel-harmony-reader/> (from `main`, root; `.nojekyll` so files are served as they are). No custom domain. |
| Visibility | PUBLIC repo (GitHub Pages on a free account needs it). Content is not secret. |
| Invite gate | `requireInviteCode: true` in `config.js`; `noindex` meta in `index.html` and `Disallow: /` in `robots.txt` are on (kept in step by `scripts/sync-gate.js`). **Courtesy gate, not security**: the repo is public and the content is non-secret. Cloudflare Access is the upgrade path if real access control is ever needed. |
| Invite codes issued | 1 active (issued 2026-12-06). Who holds which code is recorded only in the private list. |
| Private invite list | `C:\GospelHarmony\gospel-harmony-private\invite-codes.csv` (outside the repo and outside OneDrive). Plain codes and names live only there. The repo holds only salted SHA-256 hashes and code ids. |
| API keys | **None stored anywhere in the repo or on any server.** Each reader enters their own ESV key (and optional API.Bible key); the app keeps it only in that browser's localStorage. |
| Test keys | None supplied. Key-dependent checks are pending (section 6). |

## 2. Claude-side items

- Review log (source of truth for resources and translations): "Gospel Harmony Reader - Resource Review Log", <https://claude.ai/artifact/WAocuRQUfevrELoadAsxqf>. Latest CSV export in the repo: `data/review-log.csv` (2026-12-06), plus `data/review-standard.csv`.
- Notes and data items (notes, mergedSequence, uniqueDetails, disputed notes): `data/notes-review.csv` (status column edited by a person).
- Brief: the build brief pasted into the Claude Code session "Gospel Harmony Reader v1" (Personal projects section), 2026-12-06.
- Skill: `gospel-harmony-maintenance` (source in this repo: `docs/maintenance-skill/SKILL.md`; installed copy in the Claude Code user skills folder).
- Memory note: `gospel-harmony-reader-project.md` in the Claude Code project memory.

## 3. Version, phase, what works

Version `1.0.0` (`config.js`). Phase A complete (commit "Gospel Harmony Reader v1"); Phase B published to GitHub Pages on 2026-12-06 (section 1).

Works now (live site and local preview):
- 185 events, one per Robertson section (§1–184 with §128a/§128b), in Robertson's order, each showing its Robertson section; 8 periods, regions, map, Passion-week grid, timeline band, list/TOC, hash routes.
- Exactly-once coverage of all 3,779 Gospel verses (Matt 1,071 · Mark 678 · Luke 1,151 · John 879).
- Layouts: phone (4 modes), tablet 2×2, laptop sidebar + 4 columns, monitor/TV, group study mode; Classic print and Clean modern themes, each light and dark; muted print Gospel colours.
- Texts: ESV via each reader's own key (default), API.Bible via each reader's own key (up to 3 Bibles), bundled RV1909 (Spanish). The bundled BSB is shown "approved with note" (Curt, 2026-12-06), with the reader note that the site owner has not reviewed this translation (it is "Needs review"). Catalan menus with Spanish/English text.
- Setup wizard, settings (status lights, usage counters, QR key transfer, export/import JSON), notes and highlights on the device, reading progress, translation compare (up to 3).
- Review gate: anything not approved or approved-with-note stays hidden; `?review=1` previews drafts on local/private hosts only.
- Invite gate, Report a problem (GitHub Issues on the public repo: <https://github.com/vg4zwfpr8k-cbm/gospel-harmony-reader/issues>; readers need a GitHub account to file one), copyright and credits pages, offline service worker (https only).

## 4. Open items

1. **Personal GitHub account**: done (`vg4zwfpr8k-cbm`, Phase B published).
2. **BSB**: decided by Curt 2026-12-06: "Approved with note"; the note readers see says the site owner has not reviewed this translation, that it is available now, and points to the ESV and API.Bible keys in Settings. Spacing decided: the official files are shown as published, including the space before punctuation inside the `\add` markup in 11 verses (e.g. Matt 14:13, Luke 2:49, John 6:61).
3. **Catalan text source**: no verified public-domain Prat 1832 text found; Catalan readers get Catalan menus with Spanish/English Scripture. BEC/BCI need licensing requests (BEC "Needs review", BCI "On hold").
4. **Native-speaker review** of every Catalan and Spanish string: `i18n/ca.json`, `i18n/es.json`, and the ca/es titles, labels and notes in `harmony-data.js` (see `docs/i18n-review.md`).
5. **Items awaiting review** (`data/notes-review.csv`): 100 harmony notes, 100 mergedSequence drafts, 100 uniqueDetails drafts, 15 disputed-placement notes, and the "View of Scripture" page text (`page:view-of-scripture`). All AI drafts; nothing reaches readers until approved. The gate controls what the app shows; the drafts themselves are in the public repo's data files.
6. **Review log rows still open**: Riveduta 1927, BEC, Prat 1832 (needs review); BCI (on hold); A. T. Robertson's Harmony (needs review: the app uses it as the brief's basis regardless); Blomberg (needs review); Licona, McGrew (on hold); BibleProject videos (needs review; no video is shown until approved one by one); ParallelGospels.NET (needs review).
7. **IT question on the old GitHub account** (not touched by this project).
8. **Report a problem**: done (Curt 2026-12-06: GitHub). `reportProblem.githubIssuesUrl` points at the repo's Issues.
9. **Key-dependent checks** pending (section 6).
10. **Luke 3:23**: decided by Curt 2026-12-06: kept with the genealogy (§3), although Robertson numbers its main clause in §24 (`docs/harmony-decisions.md` §4.2, §11).
11. **API.Bible FUMS tracker**: decided by Curt 2026-12-06: keep API.Bible's official tracker script (decisions log). Re-check it if API.Bible changes the script or its terms.
12. **Invite codes**: Curt's first code issued 2026-12-06 (Phase B); issue more with `scripts\new-code.ps1 -Name "<person>"`.

## 5. Accuracy and audit results (2026-12-06)

- Coverage: PASS, 0 gaps, 0 overlaps, 0 invalid references; 11 omitted-in-some verses and 2 bracketed passages listed as expected variations (`docs/coverage-report.md`).
- Text accuracy (`docs/accuracy-report.md`): checksums PASS; versification PASS; two-source diff run for both bundled texts; wording differences decided by Curt on third-witness evidence (BSB: official berean.bible files; RV1909: eBible.org as downloaded); 25-passage sample checks PASS for both bundled texts.
- Quotes: every Augustine/Calvin quote verbatim in its stored public-domain source (`scripts/verify-quotes.js`).
- Audits (`docs/audits.md`, three separate agents, none auditing its own work):
  (1) harmony vs Robertson: numbering, order, titles and grouping match in all 185 sections; independent recount 3,779 verses, 0 gaps, 0 overlaps; 2 errors, 4 warnings and 9 notes, all fixed or recorded (Luke 3:23 decided, open item 10).
  (2) licensing/terms: 2 not met and 9 partly met; all fixed except the QR transfer (kept with its own-devices warning), API.Bible's view of bring-your-own-key (open) and the BibleProject credit wording (re-read before the first video); 4 cannot be verified without keys or the publishers.
  (3) code review: 1 high, 9 medium, 15 low, 8 notes; 30 fixed, the FUMS tracker kept as open item 11, the courtesy-gate hashing and the public draft data left as they are, with reasons.
- Tests after all fixes: `npm run verify` passes (104 unit tests); `npm run test:e2e` 111 passed, 4 skipped (phone-only modes at wide viewports); axe: no serious or critical violations.

## 6. Pending checks that need keys (run by Curt, not by an AI)

Crossway's terms forbid AI processing of ESV text, so the key-dependent tests are run by Curt:

```powershell
$env:ESV_KEY = '<your ESV key>'; $env:APIBIBLE_KEY = '<your API.Bible key>'; npm run test:keys
```

They print pass/fail only. Pending: 10 events (incl. one four-Gospel and one single-Gospel event) in ESV and API.Bible; ESV label, copyright notice and esv.org link present; API.Bible copyright shown; reference-mismatch, simulated 429 and offline show plain messages; 25-passage fidelity sample per API translation.

## 7. Decisions log

| Date | Decision |
|---|---|
| 2026-12-06 | ESV is the default text, through each reader's own free key; keys only in localStorage, sent only to api.esv.org. |
| 2026-12-06 | Review standard: Chicago Statement on Biblical Inerrancy (1978); statuses approved / approved-with-note / needs-review / on-hold / not-included; the Review Log Sheet is the source of truth; status changes logged in CHANGELOG.md. |
| 2026-12-06 | Accuracy rules: Scripture never typed, recalled or generated; shown exactly as the source returns it; two independent copies diffed; every data change re-runs the verify scripts (pre-commit hook). |
| 2026-12-06 | Languages: English, Catalan, Spanish interface; RTL-ready; ca/es flagged for native review. |
| 2026-12-06 | Hosting: GitHub Pages from a new personal account (public repo), static files, no build step, no server. |
| 2026-12-06 | Invite gate: courtesy gate with salted SHA-256 hashes; plain list only on Curt's computer. |
| 2026-12-06 | Licensing requests to send: BEC and BCI (Catalan). |
| 2026-12-06 | Layout (Curt): Classic layout that remembers preferences; muted print Gospel colours; sidebar open by default; empty Gospel columns show "Not recorded". |
| 2026-12-06 | Bundled texts (Curt): BSB from the official berean.bible files; RV1909 from eBible.org as downloaded. |
| 2026-12-06 | Licensing terms that changed the design: ESV half-book cap (≤ 500 verses or half the book per query and page); no AI processing of ESV text (key tests run by Curt); no donation links; API.Bible FUMS through API.Bible's official tracker script (the only third-party code, loaded only with API.Bible text); API.Bible copyright with link to the rights holder; API.Bible metadata refreshed at least every 14 days. |
| 2026-12-06 | Security (code review): a key-transfer link is taken off the address bar at start, before the invite gate (`#/import-keys/pending`, then `done`); the copyright page lists only translations the review gate shows; the CSP `img-src` is `'self' data:` (no remote images); the preview server refuses dot, `~` and trailing-dot/space path segments and `node_modules`; the sanitizer allows exact Scripture class names only. |
| 2026-12-06 | API.Bible FUMS (Curt): keep API.Bible's official tracker script `https://pkg.api.bible/fumsV3.min.js` (option a). It runs in the app's page and cannot be pinned with SRI (no CORS headers); the file was hashed on 2026-12-06 (sha256 `38a2fb7c9755adc98510d9a74d497f024d8542ba97983b164381bb191227cb13`). The manual beacon stays as the fallback when the script cannot load. |
| 2026-12-06 | Report a problem (Curt): GitHub Issues on the public repo. |
| 2026-12-06 | BSB (Curt): "Approved with note". Reader note (English for all interface languages, as review-log notes are not translated): "The site owner has not reviewed this translation, but it is available now. For other translations, add your own free ESV or API.Bible key in Settings (step-by-step sign-up help is there)." Spacing: keep the official files as published. |
| 2026-12-06 | Luke 3:23 (Curt): stays in §3 with the genealogy; the one documented exception to the main-clause rule. |
| 2026-12-06 | Search engines (Curt): the `noindex` meta tag only. The repo's `robots.txt` sits under `/gospel-harmony-reader/`, where crawlers do not read it (only `https://vg4zwfpr8k-cbm.github.io/robots.txt` counts); no second repo for a root robots.txt. |
| 2026-12-06 | ESV sign-up help (Curt): rewritten as 7 steps from Crossway's live pages, walked signed in on Curt's own account in the browser pane (Curt typed his own password; the key was not read or copied). The account is made on www.esv.org and leaves the reader on the Bible reading site, so the steps send them back to sign in at api.esv.org; Intended Use "Personal study" was approved at once, while other uses ask many more questions and may wait 3–4 weeks for staff approval; the key appears as the line "Authorization: Token <key>", and the key form now accepts that whole line (`cleanKey`). Details in `docs/terms-research.md` §1. English wording approved by Curt; Spanish and Catalan fall under open item 4. |
| 2026-12-06 | ESV refused-key message (Curt): Crossway answers a wrong key with 403 and no CORS header, so the browser cannot read it and the app used to say "You seem to be offline" (Curt hit this testing a key). Now "offline" only when the browser reports it is offline; otherwise "The ESV service did not answer. If you are online, it most likely did not accept the key: check that the whole key was copied (40 letters and digits), or create a new one." with Try again and Settings buttons. English wording approved by Curt; Spanish and Catalan fall under open item 4. |
| 2026-12-06 | API.Bible sign-up help (Curt): rewritten as 8 short steps (Curt asked for the obvious parts to be left out) from API.Bible's live sign-up, walked on Curt's own new account in the browser pane (Curt typed his own details, emailed code and address and accepted the terms; the key was not read or copied). The Bibles are chosen during sign-up, the key shows at once at the top of the app's dashboard, and two forms ("Organization details", "App details") come after the $0 check-out. The "Open sign-up page" button now opens `https://api.bible/sign-up/starter`. API.Bible lists the 2020 NASB as "NASB20", so the NASB pattern now also accepts NASB20/2020 and NASB95/1995. Details in `docs/terms-research.md` §2. The ESV help was shortened the same way, to 5 steps. English wording approved by Curt; Spanish and Catalan fall under open item 4. |
| 2026-12-06 | Line endings: `.gitattributes` sets `* -text`, so git stores and checks out every file byte for byte (the publisher's `bsb-gospels.txt` keeps its CRLF; source checksums hold on every clone). Only the git hook is forced to LF. |

## 8. Rebuild, preview, test, verify

```powershell
cd C:\GospelHarmony\gospel-harmony-reader
npm install                 # dev tools only (pinned exact); nothing is shipped from node_modules
npm run hooks               # installs the pre-commit hook
npm run verify              # coverage, references, texts, quotes, review sync, gate sync, repo scan, precache, unit tests
npm run test:e2e            # Playwright with the installed Edge + axe-core
npm run preview             # http://localhost:8080/ and the home-Wi-Fi address (LAN only); Ctrl+C stops
node scripts/check-live.js  # Phase B checks against the live Pages site (https, CSP, gate, noindex, install, offline)
```

Individual checks: `node scripts/check-coverage.js`, `node scripts/verify-references.js`, `node scripts/verify-texts.js`,
`node scripts/verify-quotes.js`, `node scripts/review-sync.js` (after editing a review CSV), `node scripts/sync-gate.js`,
`node scripts/repo-scan.js`. Rebuild the bundled texts from `data/sources/`: `npm run build:texts`.

Review workflow: export the Review Log Sheet as CSV to `data/review-log.csv` (or edit `data/notes-review.csv`), run
`node scripts/review-sync.js`, commit. Invite codes: `scripts\new-code.ps1 -Name "<person>"`, `scripts\revoke-code.ps1 -Id c0001`.

## 9. Verification checklist (Phase A)

- [x] Verify scripts and unit tests pass (`npm run verify`).
- [x] Spot checks (5,000 four Gospels; entry, arrest, crucifixion, empty tomb four Gospels; baptism before temptation; 4,000 ≠ 5,000; Robertson section on every event).
- [x] Text fidelity: 25 sampled passages per bundled text.
- [x] Review gating: needs-review resource, note, mergedSequence and uniqueDetails hidden; approved shown.
- [x] Invite gate: blocks, accepts valid, rejects revoked; `requireInviteCode: false` removes gate, noindex and robots block.
- [ ] With keys: pending (section 6).
- [x] Repo scan: no keys, plain codes, names, ESV/API.Bible text, typed Scripture or BibleProject media.
- [x] Layouts at 390, 768, 1024, 1440, 1920 px; study mode by keyboard; four phone modes; both themes light/dark; RTL dummy strings.
- [x] Offline (service worker, https/localhost): navigation, notes and bundled reading with network off.
- [x] Interface strings complete in en/ca/es.
- [x] Three independent audits recorded in `docs/audits.md`.

Phase B (live, 2026-12-06, `node scripts/check-live.js`, Edge with phone emulation):
- [x] Pages loads over https from the personal account (http redirects to https).
- [x] CSP meta identical to the repo and enforced (an inline script is refused).
- [x] Invite gate blocks a fresh visitor; noindex meta and robots.txt present; invite list holds hashes and ids only.
- [x] Home-screen install: manifest parses, no installability errors, service worker controls the page, precache complete.
- [x] Offline on the phone: timeline and an event page load, and the bundled text matches the bundled file.
- [x] HANDOFF.md current.
- [ ] On a real phone (Curt): open the site, enter your code, Add to Home screen, then read with the network off.

## 10. Transfer steps

1. GitHub: Settings → Transfer ownership of `gospel-harmony-reader` to the new owner's account; re-enable Pages there.
2. Review log: export the Sheet as CSV (`data/review-log.csv` is the latest copy); import it into the new owner's sheet or artifact.
3. Invite list: hand over `C:\GospelHarmony\gospel-harmony-private\invite-codes.csv` privately (never through the repo).
4. Skill: install `docs/maintenance-skill/SKILL.md` as the skill `gospel-harmony-maintenance` in the other Claude account.
5. Publisher terms to re-accept by the new owner: Crossway ESV API, API.Bible (American Bible Society), BibleProject.
