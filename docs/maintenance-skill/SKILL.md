---
name: gospel-harmony-maintenance
description: Maintain Curt's personal Gospel Harmony Reader (static site, repo gospel-harmony-reader at C:\GospelHarmony\gospel-harmony-reader) - edit harmony data (move, split or merge events), add a translation, resource, note or interface language, apply review-log status changes, record a correction, issue or revoke invite codes, remove the invite gate, run the coverage and verify scripts, and update HANDOFF.md on every commit. Use when Curt asks to change, check, fix, review, publish or extend the Gospel Harmony Reader. Personal project - never the work GitHub account, work email, work OneDrive or work routines.
---

# Gospel Harmony Reader — maintenance

Repo: `C:\GospelHarmony\gospel-harmony-reader` (Node 24 scripts, PowerShell 5.1 helpers, plain HTML/CSS/JS, no build step,
no frameworks, **no Python**). Full contract: `docs/ARCHITECTURE.md`. Status and open items: `HANDOFF.md`.
Harmony decisions: `docs/harmony-decisions.md`. Audits: `docs/audits.md`.

## 0. Rules that never bend

1. **Never type, recall, paraphrase or generate Scripture text from memory** — not in code, data, notes, tests, fixtures,
   examples or replies. Tests use references and compare against text read from the stored source files.
2. Scripture is shown exactly as the source returns it: no find/replace, quote/dash/spacing fixes, trimming or casing.
3. **ESV text must never be processed by an AI** (Crossway's terms). Key-dependent tests are run by Curt
   (`npm run test:keys` with `ESV_KEY` / `APIBIBLE_KEY` set in his own shell); never ask for or handle his keys.
4. No AI-drafted sentence reaches readers without human approval: every draft starts `needs-review` behind the review gate.
5. No third-party code at runtime except API.Bible's FUMS tracker (`https://pkg.api.bible/fumsV3.min.js`, loaded only
   when API.Bible text is shown). No CDNs, analytics, trackers or donation links. Dev tools pinned exact, never shipped.
6. Keys are never stored in the repo or on a server. If a browser call is blocked by CORS, document it and stop for
   Curt's decision; never add a server that holds anyone's key.
7. The repo holds only salted SHA-256 hashes and code ids for invite codes. Plain codes and names live only in
   `C:\GospelHarmony\gospel-harmony-private\invite-codes.csv`, outside the repo.
8. Personal accounts only. Never the work GitHub account, work email, work OneDrive or work routines.
9. Every change to harmony data, texts, notes or quotes re-runs the verify scripts; the pre-commit hook blocks a failing
   commit and a commit that does not stage `HANDOFF.md`.
10. Never change line endings or re-save a source text. `.gitattributes` keeps `* -text` so every file is stored and
    checked out byte for byte (`bsb-gospels.txt` is CRLF as published); the checksums in `data/sources.json` depend on it.

## 1. Data schema (summary; ARCHITECTURE §2 is authoritative)

- `harmony-data.js` — `EVENTS` (one per Robertson section): `id` (eNNN, stable, never renumbered), `number` (display
  order), `robertsonSection`, `robertsonTitle`, `title {en,ca,es}`, `period`, `subPeriod`, `region`, `placeId`,
  `passionDay`, `dateLabel {en,ca,es}`, `refs {matt,mark,luke,john}`, optional `robertsonRefs` (Robertson's printed
  refs wherever `refs` differ), `otherRefs`, optional `textualNotes`, `disputed` + `disputedNote {en,ca,es}`,
  `mergedSequence` / `uniqueDetails` (drafts in `data/event-drafts.js`, attached at the end of the file). Also
  `PERIODS`, `REGIONS`, `PLACES`, `PASSION_DAYS`, `HARMONY_SOURCE`.
- `translations.js`, `resources.js` — one property per line; `status`, `note`, `sourceChecked`, `reviewer`, `date` are
  written by `scripts/review-sync.js` from the review log; never edit those five by hand.
- `notes.js` — one note per event (`id: note:<eventId>`), difference types wording / order / emphasis / detail, quotes
  only from public-domain Augustine and Calvin, each with `file` + `locator` so `verify-quotes.js` can find it verbatim.
- `data/review-log.csv` (export of the Review Log Sheet), `data/notes-review.csv` (notes and data items),
  `data/review-status.js` (generated), `data/invite-codes.json`, `data/sources.json` (sources and checksums),
  `data/texts/<translationId>/<gospel>.json` (bundled texts, built from `data/sources/`).

## 2. Verify scripts and coverage check

```powershell
npm run verify     # all of the below + unit tests
node scripts/check-coverage.js      # every Gospel verse in exactly one event; writes docs/coverage-report.md
node scripts/verify-references.js   # refs, places, notes, resources point at real things
node scripts/verify-texts.js        # checksums, two-source diff, versification, samples (--write-report updates docs/accuracy-report.md)
node scripts/verify-quotes.js       # every quote verbatim in its stored source
node scripts/review-sync.js         # regenerate data/review-status.js and sync statuses (--check = dry run)
node scripts/sync-gate.js           # noindex + robots.txt follow config.requireInviteCode
node scripts/repo-scan.js           # no keys, plain codes, names, API text or typed Scripture
npm run test:e2e                    # Playwright (installed Edge) + axe-core
```

Coverage totals must stay Matt 1,071 · Mark 678 · Luke 1,151 · John 879 = 3,779, with 0 gaps and 0 overlaps.
Omitted-in-some verses and bracketed passages are expected variations, recorded in `textualNotes`.

## 3. Licensing rules

- **ESV (Crossway API)**: non-commercial, each reader's own key, ≤ 5,000/day, 1,000/hour, 60/minute; at most 500 verses
  or half the book (whichever is less) per query and per page (`esvMaxVerses`); ≤ 500 verses cached, in memory only;
  "ESV" mark on quotations, esv.org link on every page with ESV text, Crossway's notice on the Copyright page; words
  never changed; no AI processing; statement-of-faith condition accepted by each key holder.
- **API.Bible (Starter)**: each reader's own key, ≤ 3 licensed Bibles, 5,000 calls/month, ≤ 500 consecutive verses;
  show each Bible's copyright from the API with a link to the rights holder; report every displayed passage to FUMS
  through the official tracker; cache cleared within 14 days; refresh Bible metadata at least every 14 days.
- **Public domain**: Robertson 1922, Augustine (NPNF), Calvin (Pringle), BSB (dedicated to the public domain 2023),
  RV1909. Record source URL, download date and sha256 in `data/sources.json`.
- **BibleProject**: links or YouTube embeds from BibleProject's own channels only, approved video by video, never
  downloaded, rehosted or edited, with their requested credit line.

## 4. Review gating and status workflow

Statuses: `approved` | `approved-with-note` (shown with its note) | `needs-review` | `on-hold` | `not-included` (the
last three are hidden). Source of truth for resources and translations: the Review Log Sheet
(<https://claude.ai/artifact/WAocuRQUfevrELoadAsxqf>). To apply changes: export it as CSV to `data/review-log.csv`
(or edit the status column of `data/notes-review.csv` for notes, merged, unique and disputed items), run
`node scripts/review-sync.js`, check the CHANGELOG.md lines it adds, run `npm run verify`, commit.
Preview drafts locally with `?review=1` (works only on localhost / private LAN hosts).

## 5. Corrections process

A reader report (Report a problem) or an audit finding → reproduce from the stored source, never from memory → fix
the data or code → add a row to `docs/corrections.md` (date, what, where, source checked, fix) → re-run the verify
scripts → update HANDOFF.md → commit. A wording difference between two sources stops for Curt's decision.

## 6. Invite codes and the gate

```powershell
powershell -ExecutionPolicy Bypass -File scripts\new-code.ps1 -Name "<person>"   # prints the code once; adds hash + id
powershell -ExecutionPolicy Bypass -File scripts\revoke-code.ps1 -Id c0001        # or -Code GHR-XXXX-XXXX
```

Commit and push `data/invite-codes.json` after each change (the private CSV never enters the repo).
Remove the gate: set `requireInviteCode: false` in `config.js`, run `node scripts/sync-gate.js` (the hook also runs it):
it removes the noindex meta and the robots.txt block. The gate is a courtesy, not security; Cloudflare Access is the
upgrade path for real access control.

## 7. How to add things

- **Translation**: entry in `translations.js` (fields as the existing ones, `reviewKey: "log:<Review Log name>"`); a row
  in the Review Log; bundled → add the source under `data/sources/`, record it in `data/sources.json`, `npm run
  build:texts`, two-source diff in `verify-texts.js`; API.Bible → exact `apiBibleMatch` abbreviation and `ipHolder`.
- **Resource**: entry in `resources.js` + Review Log row; `eventTags` must name real event ids or `all`.
- **Note**: draft in a batch file, `node scripts/check-drafts.js <batch>`, `node scripts/merge-drafts.js`; status
  `needs-review` in `data/notes-review.csv` (review-sync adds the row).
- **Interface language**: `i18n/<code>.json` with every key of `en.json`, entry in `config.languages`, `"_meta": {"dir": "rtl"}`
  for right-to-left languages (test the layout with `?lang=rtl-test` locally); add the file to the precache list in
  `sw.js`; flag it for native-speaker review in HANDOFF.md.

## 8. Moving, splitting or merging events

Events follow Robertson's sections. To move a verse between events: change both events' `refs`, keep Robertson's
printed refs in `robertsonRefs` on every event whose refs now differ, record the decision in
`docs/harmony-decisions.md` §4, run `check-coverage.js` (exactly once) and `verify-references.js`. Splitting or merging
events changes Robertson's grouping: do it only on Curt's decision, keep ids stable (new ids get the next free
number; `number` carries display order), update tests in `tests/unit/coverage.test.js`, drafts and notes that point at
the ids, and the decisions doc.

## 9. HANDOFF.md on every commit

Before each commit update `HANDOFF.md`: "Last updated" line, owner/accounts and gate state, version and phase, what
works, open items, next steps, latest accuracy and audit results, decisions log, and the verification checklist. The
pre-commit hook refuses a commit that does not stage HANDOFF.md; a stale HANDOFF.md counts as a failed commit.

## 10. Publishing (GitHub Pages, personal account)

- Live site: <https://vg4zwfpr8k-cbm.github.io/gospel-harmony-reader/>, repo <https://github.com/vg4zwfpr8k-cbm/gospel-harmony-reader>
  (PUBLIC), Pages from `main`, root, with `.nojekyll`. A push to `main` republishes in about a minute.
- The personal GitHub sign-in on this laptop lives only in `C:\GospelHarmony\gospel-harmony-private\gh`. Every `gh`
  command for this project runs with `$env:GH_CONFIG_DIR = 'C:\GospelHarmony\gospel-harmony-private\gh'`; never the
  default `gh` login (that one may be the work account). Check `gh api user --jq .login` returns `vg4zwfpr8k-cbm` first.
- `git push` uses the repo-local credential helper (an empty `credential.helper` that resets the machine's helpers,
  then `gh auth git-credential` with that config dir). Do not add other helpers or tokens to this repo.
- Commits are authored as `Curt McNiff <365712754+vg4zwfpr8k-cbm@users.noreply.github.com>` (repo-local config).
- If the sign-in has expired: `gh auth login --web` with the same `GH_CONFIG_DIR`; Curt enters the one-time code at
  <https://github.com/login/device> while signed in as `vg4zwfpr8k-cbm`.
- After a push: run `node scripts/check-live.js` (https, CSP, gate, noindex, robots.txt, install criteria, offline reading on
  an emulated phone; no real invite code is used), then open the live URL and confirm the change itself.
  Service-worker users get the new version on their next visit (the app offers a reload).
