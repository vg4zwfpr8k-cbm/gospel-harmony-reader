# Changelog

Review status changes and other notable changes, newest last.

- 2026-12-06 review: log:Chicago Statement on Biblical Inerrancy (1978) (new) → approved
- 2026-12-06 review: log:ESV (Crossway) (new) → approved
- 2026-12-06 review: log:NASB (Lockman Foundation) (new) → approved
- 2026-12-06 review: log:NIV (Biblica) (new) → approved-with-note
- 2026-12-06 review: log:LBLA / NBLA (Lockman Foundation) (new) → approved
- 2026-12-06 review: log:Reina-Valera 1909 (new) → approved-with-note
- 2026-12-06 review: log:Louis Segond 1910 (new) → approved-with-note
- 2026-12-06 review: log:Luther 1912 (new) → approved-with-note
- 2026-12-06 review: log:Diodati (Italian) (new) → approved-with-note
- 2026-12-06 review: log:Almeida (Portuguese) (new) → approved-with-note
- 2026-12-06 review: log:Biblia Catalana Interconfessional (BCI) (new) → on-hold
- 2026-12-06 review: log:Chinese Union Version (1919) (new) → approved-with-note
- 2026-12-06 review: log:Cadman Vietnamese Bible (1926) (new) → approved-with-note
- 2026-12-06 review: log:SBL Greek New Testament (new) → approved-with-note
- 2026-12-06 review: log:Berean Greek New Testament (Nestle 1904 base) (new) → approved-with-note
- 2026-12-06 review: log:Latin Vulgate (new) → not-included
- 2026-12-06 review: log:Augustine, Harmony of the Gospels (new) → approved
- 2026-12-06 review: log:Calvin, Commentary on a Harmony of the Evangelists (new) → approved
- 2026-12-06 review: log:Poythress, Inerrancy and the Gospels (2012) (new) → approved
- 2026-12-06 review: log:Licona, Why Are There Differences in the Gospels? (2017) (new) → on-hold
- 2026-12-06 review: log:McGrew, The Mirror or the Mask (2019) (new) → on-hold
- 2026-12-06 review: log:Bart Ehrman (works) (new) → not-included
- 2026-12-06 review: log:Blue Letter Bible (new) → approved
- 2026-12-06 review: log:Bible Gateway (new) → approved-with-note
- 2026-12-06 review: log:API.Bible (American Bible Society) (new) → approved-with-note
- 2026-12-06 v1.0.0: first version (Phase A, local only). 185 events after Robertson (1922) with exactly-once coverage of 3,779 Gospel verses; ESV and API.Bible through each reader's own key; bundled BSB (hidden until reviewed) and RV1909; English, Catalan and Spanish interface; review gate; invite gate.
- 2026-12-06 data: harmony audit fixes. e054 and e057 region galilee; e039 and e069 flagged disputed (two Nazareth rejections) with gated notes; e049 note rewritten from Robertson's Note 7; e066 date label "same day as §61".
- 2026-12-06 licensing: ESV page budget also capped per Gospel at half the book; API.Bible Bible metadata re-read when older than 14 days.
- 2026-12-06 code review: 33 findings (docs/audits.md section 3); 30 fixed, FUMS tracker kept as an owner decision (HANDOFF open item 11), courtesy-gate hashing and public draft data left as they are. Key-import link leaves the address bar before the gate; copyright page review-gated; preview server refuses dot, ~ and trailing-dot paths; sanitizer exact class allowlist; divine-name small caps; accessibility fixes (live regions, study-mode scrolling, focus, contrast, target sizes, RTL).
- 2026-12-06 Phase B: published to GitHub Pages under the personal account vg4zwfpr8k-cbm; Report a problem links to the repo's GitHub Issues; first invite code issued; .nojekyll added; API.Bible FUMS tracker kept (Curt).
- 2026-12-06 review: log:Berean Standard Bible (BSB) needs-review → approved-with-note
- 2026-12-06 ESV sign-up help: 7 steps checked on Crossway's live pages (account on www.esv.org, then sign in at api.esv.org, Intended Use "Personal study", key on the "Authorization: Token" line); the ESV key form accepts that whole line.
- 2026-12-06 ESV errors: a failed ESV request while the browser is online now reads "The ESV service did not answer … most likely did not accept the key" instead of "offline" (Crossway's 403 carries no CORS header), with Try again and Settings buttons.
- 2026-12-06 API.Bible sign-up help: 8 short steps checked on API.Bible's live sign-up (Starter plan form, Bibles chosen during sign-up, emailed code, terms, organization and app details, key on the dashboard); the sign-up button opens api.bible/sign-up/starter; the NASB pattern also accepts NASB20 (2020 edition).
- 2026-12-06 ESV sign-up help shortened to 5 steps (Curt: leave out the obvious).
