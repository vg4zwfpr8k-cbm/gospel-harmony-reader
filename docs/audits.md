# Independent audits

Each audit is run by a separate agent that did not write the work it reviews. Every finding is either fixed
(with the fix noted) or kept open with a reason.

## 1. Harmony-data audit (against Robertson 1922 and the coverage report)

Auditor: separate agent (Opus), 2026-12-06. Full report: `docs/audit-harmony.md` (method, evidence by OCR line and page image).
Scope: all 185 sections against Robertson's Analytical Outline and body headings, printed references, place and time
lines, footnotes and Notes on Special Points; independent coverage recount (own verse table and scripts, not the repo's).

Result: numbering, order, titles and grouping match Robertson in all 185 sections; independent recount 3,779 verses,
0 gaps, 0 overlaps; no synopsis numbering; no Scripture text in `harmony-data.js`. 2 errors, 4 warnings, 9 notes.

| # | Severity | Finding | Resolution |
|---|---|---|---|
| 1 | error | e057 (§57) had region none; Robertson's place line is "Galilee" | Fixed: region galilee (placeId null); decisions §6.1 / §7 updated |
| 2 | error | e054 (§54) had region none; place line "A level place on a mountain, not far from Capernaum" | Fixed: region galilee (placeId null); decisions §6.1 / §7 updated |
| 3 | warning | Luke 3:23 kept in §3, but Robertson numbers it in §24 | Kept in §3 (the genealogy's first link is in the verse); basis corrected in decisions §4.2; stays in the uncertain list (§11.8) for Curt |
| 4 | warning | e039 / e069 (the two Nazareth rejections) not flagged; Robertson's §69 footnote argues the question | Fixed: both disputed, notes en/ca/es (gated drafts), review rows disputed:e039 / disputed:e069 |
| 5 | warning | e049 note misstated Robertson's Note 7 (length of ministry) | Fixed: note rewritten from Note 7 (still gated) |
| 6 | warning | e184 described as contested by Robertson; he gives §183 no note | Fixed: decisions §9 gives the real basis (other harmonists); flag kept |
| 7 | note | Mark 15:1 / Mark 6:6 shared-verse bases inexact | Fixed: bases reworded in decisions §4.2 (verse split, which half where) |
| 8 | note | Hour of the crucifixion not flagged (e162 / e165) | Open, optional: dateLabels follow Robertson's solution; for review |
| 9 | note | Two-anointings identification not mentioned in e142 note | Open, optional: e059 and e142 stay separate as Robertson has them |
| 10 | note | Docs said Robertson does not bracket John 7:53-8:11 | Fixed: decisions §5.2 and §11.5 corrected (he brackets it, with a footnote) |
| 11 | note | Date-basis codes inconsistent for §66, §146, §180 | Fixed: e066 dateLabel "same day as §61"; codes in decisions §7 / §8.1 corrected |
| 12 | note | Part IV range used for single events between dated neighbours | Open, optional: documented as P; narrower labels for review |
| 13 | note | Outline readings of the 9 disagreements not visible in harmony-data.js | Open, optional: kept in sections.json checks |
| 14 | note | Outline vs body heading wording not logged | Fixed: logged in data/sources/robertson-1922/parse-notes.md (checksum updated in data/sources.json) |
| 15 | note | Part XI section range inconsistent in Robertson | None needed |

After the fixes: check-coverage PASS, verify-references PASS, review-sync added 2 rows, verify-all PASS.

## 2. Licensing / terms audit (Crossway, API.Bible, BibleProject, public-domain sources)

Auditor: separate agent, 2026-12-06, terms re-read live that day. Full report: `docs/audit-licensing.md`.
Result: 2 not met, 9 partly met, 4 cannot verify; everything else met.

| # | Finding | Status | Resolution |
|---|---|---|---|
| 1 | API.Bible copyright page has no link to the IP holder's website | not met | Fixed: each saved Bible shows name, abbreviation, the API's copyright text and "Rights holder:" linked to the publisher (`translations.js` `ipHolder`; `js/ui/pages.js`) |
| 2 | API.Bible Bible metadata kept in localStorage with no refresh | not met | Fixed: saved with `fetchedAt`; re-read on app start when older than 14 days or never read (`abSelectionsStale` / `abRefreshSelections` in `js/texts/apibible.js`, `js/app.js`); unit tests added |
| 3 | ESV per-query limit ignored "half the book" | partly | Fixed: `esvMaxVerses(gospel)` = min(500, half the Gospel) (Mark 339, John 439) |
| 4 | ESV per-page limit ignored "half the book" | partly | Fixed: the page budget in `js/texts/index.js` also caps each Gospel at half the book |
| 5 | Key QR transfer could pass a key to another person | partly | Kept with the warning "Your own devices only … never show this code to anyone else" (`qr.warning`); the brief asks for the transfer |
| 6 | FUMS by manual beacon, while API.Bible documents the tracker script for browsers | partly | Fixed: the official tracker `https://pkg.api.bible/fumsV3.min.js` is loaded when API.Bible text is shown (CSP allows only that script); manual beacon only if it cannot load. Privacy text names the script, its device id and its stored reports |
| 7 | Reviewed-Bible match by name prefix | partly | Fixed: exact abbreviation patterns only (`apiBibleMatch`), never names |
| 8 | Copyright page empty after a key import | partly | Fixed: metadata read right after import; retried at app start if that fails |
| 9 | Bring-your-own-key model not addressed by API.Bible | partly | Open: each reader creates and owns their key and accepts the terms; written confirmation from API.Bible not obtained |
| 10 | README lacks API.Bible's orthodoxy / moral-integrity condition | partly | Fixed in README |
| 11 | BibleProject credit wording: help page unreadable on audit day | partly | Open: re-read before the first video is approved; the recorded line matches the terms in substance |
| 12 | Browser HTTP cache of ESV responses | cannot verify | Mitigated: every API request uses `cache: 'no-store'`; the service worker never caches API responses |
| 13 | NASB / NIV / LBLA availability on the Starter plan | cannot verify | Pending a real key (Curt's key tests) |
| 14 | API.Bible DRM / 100-verse print clause | cannot verify | Open question for API.Bible; the largest event is 166 verses across four Gospels, far fewer per Bible |
| 15 | YouTube terms | cannot verify | Review with the first embed (CSP `frame-src 'none'` until then) |

Also from this audit: "no tracking" wording in the privacy list changed to "no analytics, no advertising trackers and no
cookies", with the FUMS script described separately; `img-src https://fums.api.bible` removed from the CSP (the tracker and the fallback both report with fetch, covered by connect-src).

## 3. Code review (security, accessibility, correctness)

Auditor: separate agent, 2026-12-06, code it did not write; probes in Playwright (Edge), jsdom and curl against the preview
server. Full report: `docs/audit-code.md`.
Result: 1 high, 9 medium, 15 low, 8 notes. 30 fixed, 1 kept as an owner decision, 2 left as they are with reasons.
Re-checked after the fixes: `node scripts/verify-all.js` passes (100 unit tests); `npx playwright test` 110 passed and
4 skipped (phone-only modes at viewports of 700 px and wider); new tests in `tests/unit/audit-fixes.test.js`,
`tests/e2e/10-import-and-copyright.spec.js` and `tests/e2e/11-audit-fixes.spec.js`.

| # | Sev. | Finding | Resolution |
|---|---|---|---|
| 1 | high | No small-caps rendering for the divine name | Fixed: `.divine-name`, `.small-caps`, `.nd`, `.sc` set in small caps (`styles.css`). The text is not changed, only styled |
| 2 | medium | FUMS tracker runs in the app origin without SRI | Kept, owner decision (HANDOFF open item 11): API.Bible documents this script for browsers; SRI is impossible because the server sends no CORS headers; the file was hashed and matched on 2026-12-06; manual beacon is the fallback; privacy text describes the script |
| 3 | medium | Keys stay in the address bar behind the invite gate | Fixed: `js/app.js` takes the import data off the hash at start (`#/import-keys/pending`) and keeps it in memory; the page then sets `#/import-keys/done`; a history note tells the reader the opened link stays in browser history |
| 4 | medium | Copyright page lists BSB's notice although BSB is needs-review | Fixed: only translations the review gate shows are listed (`js/ui/pages.js`) |
| 5 | medium | Preview server serves `.git` through 8.3 names and trailing dots | Fixed: dot, `~` and trailing-dot/space segments and `node_modules` refused, then re-checked on the resolved path (`scripts/preview.ps1`); `/.git/config`, `/GIT~1/config`, `/.git./config`, `/.git%2e/config`, `/NODE_M~1/…` all 403 |
| 6 | medium | Whole passages announced by `aria-live` | Fixed: passages are no longer live regions; one short "passage loaded" status is announced instead |
| 7 | medium | Study mode keys skip past an overflowing column | Fixed: arrow/page keys scroll a focused or overflowing column first, then move to the next event at its end |
| 8 | medium | Gate hangs when storage is blocked | Fixed: `storeCode` and `verifyStored` handle blocked storage; the gate admits for the session and says the code cannot be remembered |
| 9 | medium | Settings link dead after a key import | Fixed: the hash becomes `#/import-keys/done`, so the Settings links navigate normally |
| 10 | medium | Contents drawer survives a route change | Fixed: the drawer and its key handler are removed in the reader's cleanup |
| 11 | low | Focus lost to `<body>` after a re-render | Fixed: a re-render keeps focus on a control with an id; when that control has no id or is gone, focus moves to the page heading |
| 12 | low | Imported Bible selections trusted without checks | Fixed: imported selections lose `fetchedAt`, so they are re-read against the reader's own API.Bible list right after the import and at start; unapproved or mismatched Bibles are dropped |
| 13 | low | Continuous reading's Space also activates the focused button | Fixed: keys on buttons, links and form controls are left to the control |
| 14 | low | Sanitizer class allowlist by prefix also allows app classes | Fixed: exact Scripture class names plus numbered variants only (`js/sanitize.js`) |
| 15 | low | Unknown blocks joined words; `<template>`/head text dropped | Fixed: such blocks become `<div>`; template and head text kept; word counts break at blocks. No text is changed |
| 16 | low | Precache failures swallowed | Fixed: failed files are retried once; install fails if a file is still missing |
| 17 | low | Missing invite list treated as offline | Fixed: HTTP 404 returns `missing` and the gate says the list is unavailable; offline still keeps a stored code working |
| 18 | low | Timeline region by colour only; one colour 2.62:1 | Fixed: region named in the tooltip; colour darkened to 3:1 or more |
| 19 | low | Map water labels below 4.5:1 | Fixed: darker label colour (4.5:1 or more) |
| 20 | low | Footnote buttons about 10 px high | Fixed: 24 px minimum target; "Back to verse" button added in each footnote |
| 21 | low | Passion grid arrows ignore RTL; heading levels | Fixed: arrows follow the reading direction; day headings are `h2` |
| 22 | low | Stale view can append after a newer navigation | Fixed: a view that lost the race is discarded before it renders |
| 23 | low | Listener and observer leaks on re-render | Fixed: the header's document click listener is added once; the notes panel's observer and selection listener are removed when the panel leaves the page or the reader's cleanup runs |
| 24 | low | Start-up refresh dropped Bibles missing from a partial answer | Fixed: Bibles missing from the list are kept; only listed but unapproved or mismatched ones are dropped, and the reader is told which |
| 25 | low | New service worker takes over an open tab mid-session | Fixed: on `controllerchange` the app offers a reload instead of mixing old and new modules |
| 26 | note | App can be framed (no `frame-ancestors` on Pages) | Fixed in the app: inside a frame it shows only a message and a link to open it directly |
| 27 | note | 40-bit codes, one salted SHA-256 round, hashes public | Left as is: the brief specifies a courtesy gate with salted SHA-256 hashes, not access control; stated in ARCHITECTURE.md and the maintenance skill |
| 28 | note | Gate on with zero codes | Fixed: verify-all prints a warning while the list is empty; Phase B creates Curt's first code |
| 29 | note | Keys typed in a plain text field | Fixed: password field with a Show/Hide button (`autocomplete="off"`) |
| 30 | note | `isLocalHost` matched hostname prefixes | Fixed: strict IPv4 parsing, as in `review.js` |
| 31 | note | Formula injection in the private CSV | Fixed: fields starting with `=`, `+`, `-`, `@` are prefixed with `'` |
| 32 | note | Repo scan: lowercase hex only, files over 4 MB skipped | Fixed: case-insensitive patterns; large files scanned in chunks, with overlap at chunk boundaries |
| 33 | note | Draft notes ship in public files; the gate is UI-only | Left as is: the brief puts all data in the public repo; ARCHITECTURE.md rule 7 and HANDOFF state that the gate controls what the app shows, not what the repo contains |
