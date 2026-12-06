# Gospel Harmony Reader

A free, non-commercial web app that places every event in Matthew, Mark, Luke and John in chronological
order, groups parallel accounts, and lets readers study them together on a phone, tablet, monitor or TV.

The app is built to support belief in the inerrancy of Scripture, measured against the
[Chicago Statement on Biblical Inerrancy (1978)](https://learn.ligonier.org/articles/chicago-statement).
Scripture and quoted text are shown exactly as published; accuracy outranks every other goal.

- Event order: A. T. Robertson, *A Harmony of the Gospels for Students of the Life of Christ* (New York: George H. Doran, 1922), public domain — scan: <https://archive.org/details/harmonyofgospels00robe>. Every event cites Robertson's section number.
- Default text: ESV, fetched from Crossway's ESV API with **each reader's own free key**.
- Optional: API.Bible with each reader's own free Starter key (up to 3 licensed Bibles, e.g. NASB, NIV, LBLA/NBLA).
- Offline: bundled public-domain Berean Standard Bible (English) and Reina-Valera 1909 (Spanish).
- Interface: English, Catalan, Spanish (Catalan and Spanish strings await native-speaker review).

## Run it locally

No build step. From the repo folder:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\preview.ps1
```

It prints `http://localhost:8080/` and the laptop's home-Wi-Fi address (LAN only, never the internet). Press Ctrl+C to stop.
A managed (work) laptop's firewall may block phones on the Wi-Fi from reaching it; the laptop itself always works.
Home-screen install and offline use need the https GitHub Pages site (service workers do not run over plain LAN http).

## Verify

```powershell
npm install
npm run verify
npm run test:e2e
```

`npm run verify` runs the coverage check, reference check, text checks (checksums, two-source diff, versification),
quote check, review-gate sync check, gate/robots sync check, repo scan and unit tests. A git pre-commit hook runs it on
every commit (`npm run hooks` installs the hook). See `docs/ARCHITECTURE.md` for the full contract and `HANDOFF.md` for status.

## Scripture licensing (recorded 2026-12-06)

Full research with URLs: `docs/terms-research.md`.

**ESV (Crossway ESV API)** — terms read at <https://api.esv.org/> and <https://www.crossway.org/permissions/> on 2026-12-06:
- Non-commercial only: nothing is charged, no ads, no donation requests (Crossway treats a site that asks for donations as commercial).
- Each reader uses their own free key. Keys are never shared, published or committed; the app keeps a key only in that reader's browser (localStorage) and sends it only to api.esv.org.
- Limits respected by the app: 5,000 requests/day, 1,000/hour, 60/minute, at most 500 verses (or half the book, whichever is less) per query and on one page; at most 500 verses cached (in memory only, oldest evicted first).
- Every quotation is marked "ESV"; every page that shows ESV text links to www.esv.org; the Copyright page carries Crossway's standard notice; words are never changed.
- Crossway's permissions forbid any AI system from using or processing ESV text. The app has no AI feature, and the key-dependent tests are run by the owner, not by an AI assistant.
- **Statement-of-faith condition:** the free API is limited to individuals and non-commercial organisations that use it consistently with the historic Christian understanding of doctrine and the Bible as summarised in Crossway's statement of faith (<https://www.crossway.org/statement-of-faith/>), and users agree to keep the moral integrity and message of the ESV. Each reader who creates a key accepts these terms themselves.

**API.Bible (American Bible Society)** — terms at <https://api.bible/terms-and-conditions> (Terms of Service updated 2026-12-01): Starter plan is free and non-commercial, up to 3 licensed Bibles and 5,000 calls/month per reader's key; the app shows each Bible's copyright from the API with a link to the rights holder, cites and links api.bible, reports each displayed passage to API.Bible's Fair Use Management System (FUMS) with API.Bible's official tracker script `https://pkg.api.bible/fumsV3.min.js` (loaded only when API.Bible text is shown; it is the app's only third-party code, because API.Bible's Terms require FUMS in web apps), and clears its in-memory cache within 14 days. The tracker sends an anonymous device id and session id to fums.api.bible. API.Bible also requires use "in a manner that maintains the moral integrity, spirit, fervor, and message consistency of the Christian Bible" and its Statement of Orthodoxy (<https://api.bible/terms-and-conditions>); each reader who creates a key accepts those terms.

**Bundled texts** — Berean Standard Bible: dedicated to the public domain (<https://berean.bible/terms.htm>, 2023-04-30). Reina-Valera 1909: public domain (eBible.org). Sources, checksums and the two-source comparison: `data/sources.json`, `docs/accuracy-report.md`.

**BibleProject** — only links or YouTube embeds from BibleProject's own channels, approved video by video, never downloaded, rehosted or edited, with the credit line BibleProject asks for.

## Invite code (courtesy gate, not security)

While `requireInviteCode` is `true` in `config.js`, a new device must enter a personal invite code (`GHR-XXXX-XXXX`).
The repo stores only salted SHA-256 hashes; plain codes and names live only in a private list on the owner's computer.
This is a courtesy gate, not security: the site's content is not secret and anyone can read the public repo.
If real access control is ever needed, put the site behind Cloudflare Access.
Setting `requireInviteCode` to `false` removes the gate and (through the pre-commit hook) the `noindex` tag and the robots.txt block.

Issue a code: `powershell -ExecutionPolicy Bypass -File scripts\new-code.ps1 -Name "<person>"` · revoke: `scripts\revoke-code.ps1 -Id c0001`.

## Credits

Robertson (1922), Augustine (*Harmony of the Gospels*, NPNF 1st series vol. 6, tr. S. D. F. Salmond) and Calvin
(*Commentary on a Harmony of the Evangelists*, tr. W. Pringle, Calvin Translation Society) are public domain; texts from
archive.org and CCEL. The map is an original drawing. The only third-party code that can run is API.Bible's FUMS tracker, and only for readers who use API.Bible.
