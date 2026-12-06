# Licensing audit (independent)

Audit date: 2026-12-06. Auditor did not build the app. Method: live pages re-fetched today (api.esv.org raw HTML by curl and compared byte-for-byte with `translations.js`; crossway.org/permissions, api.bible/terms-and-conditions, docs.api.bible fair-use and common-questions, bibleproject.com/terms, berean.bible/terms.htm, ebible.org spaRV1909 details and copyright pages), then the code. No repo file other than this report was edited. No Scripture text is reproduced here.

Status values: met / not met / partly / cannot verify.

Limits of this audit: the repository has no commits yet (`git log` empty), so key-in-history cannot be checked beyond the working tree (`node scripts/repo-scan.js`: 230 files, no problems). The BibleProject help-center article sits behind a Cloudflare challenge (HTTP 403 to both fetch tool and curl) and could not be re-read. Nothing was tested against live ESV or API.Bible keys.

## Changes since docs/terms-research.md (written the same day)

1. **FUMS manual beacon qualifier (new).** docs.api.bible/resources/fair-use says manual GET reporting to `https://fums.api.bible/f3` is for products "not accessed through a browser" (it is "certainly possible"); web apps are told to include the script. terms-research recorded the manual route as a plain alternative without that qualifier. Terms of Service section 3.3 says only that "any webapp must implement FUMs"; the script is not named there.
2. **BibleProject help center** is no longer machine-readable (Cloudflare 403). terms-research quoted it from an earlier fetch; the credit line could not be re-verified today. The terms page itself (Updated October 2026) is unchanged and its credit rule matches.
3. **eBible.org RV1909:** the details and copyright pages request no attribution (terms-research marked this UNCONFIRMED). Resolved: none requested.
4. **API.Bible dates** match terms-research (Terms of Service 2026-12-01, Acceptable Use 2026-11-17, Non-Commercial 2025-09-12). The Statement of Orthodoxy shows 2026-02-02 (not recorded earlier). No change in substance found.
5. **ESV:** api.esv.org conditions, the three accepted notices and Crossway's digital notice (with "ESV Text Edition: 2025") are unchanged from terms-research. Crossway page footer reads 2001-2026; no "last updated" date exists.
6. **Berean:** terms.htm still dated 2023-04-30 with "Clarification 12-1-26"; attribution text unchanged. bereanbible.com files (the source used in `data/sources.json` entry 1) are inside the clarification's scope.

---

## 1. ESV (Crossway ESV API)

| Obligation (live source) | Where implemented | Status | Fix needed |
|---|---|---|---|
| Non-commercial site, no charge, no ads/sponsors/donation asks | `i18n/en.json:207`; README.md:45; no ads/payment code found; invite gate (`config.js:6`) charges nothing | met | None. Keep it free of donation links (Crossway treats donations as commercial). |
| Never sell/share/publish the key; no shared key shipped | Per-reader key in `ghr.keys` (`js/state.js:210-231`), never exported (`state.js:239`); sent only to api.esv.org (`js/texts/esv.js:68`, `credentials:'omit'`); `repo-scan.js` hard-fails on 40-hex/Token shapes; tests use placeholders | met | Re-run repo-scan after first commit; history cannot be checked yet. |
| Key moved between a reader's own devices by QR/link | `js/ui/settings.js:123-150`, `js/ui/pages.js:145-189` put the plain key in a URL fragment/QR with warning (`i18n/en.json:379-380`) | partly | Not sharing with a third party, but the key is displayed as a scannable code. Consider omitting the key from the QR (let the reader paste it) or making the code expire; keep the warning. |
| Max 500 verses per query or half a book, whichever is less | `esv.js:20,93` (500 only) | partly | Limit is not book-aware: half of Mark is 339, John 439. Largest real request is 37 verses (Mark), 112 (Matthew), so no live breach, but the control is absent. Use `min(500, floor(book verses/2))` per gospel in `esv.js:93`. |
| Max 500 verses (or half a book) displayed on any page, including compare and continuous reading | `js/texts/index.js:255-268, 297`; `config.js:29`; reset per route at `reader.js:432`, `compare.js:19,53`, `study.js:17`; continuous reading navigates to a new route (`reader.js:741-763`), so the page never accumulates events | partly | Same half-book gap (page total is summed across gospels, max any event = 166 verses, so within limits in fact). Add per-book half cap in `esvBudgetOk`. |
| Cache at most 500 verses; clear periodically | In-memory `VerseLRU(500)` only, never persisted (`esv.js:25`, `cache.js:32-65`); cleared on reload | met | None for app cache. |
| Browser HTTP cache not exceeding 500 verses | `fetch` called with default cache mode (`esv.js:68`); sw.js never touches api hosts (`sw.js:73,121`) | cannot verify | Response cache headers could not be observed without a key. Add `cache: 'no-store'` to the fetch options in `esv.js:68` to remove the question. |
| Rate limits 60/min, 1,000/h, 5,000/day | Counters per key fingerprint in localStorage (`cache.js:100-146`), refusal before request (`esv.js:62-64`), serial queue with 1,100 ms gap (`esv.js:24`, `cache.js:72-88`); HTTP 429 mapped (`cache.js:158`) | met | Minor: clearing site data resets the counters (server still throttles). Two tabs can race the check-then-record step. Acceptable. |
| Keep "ESV" on each quotation | API called with `include-short-copyright=true` (`esv.js:43`); sanitiser keeps every text node (`js/sanitize.js:1-6`); extra abbreviation mark (`reader.js:173`); compare cell heading (`compare.js:69`) | met | None. |
| Link to www.esv.org on every page showing ESV text | Footer link when ESV is in use (`shell.js:451,458`); per-passage link (`reader.js:175-177`); copyright page (`pages.js:102`); API link constant `esv.js:99`, `config.js:31` | met | None. |
| Standard copyright notice on a copyright page, exact text | `translations.js:20` (opening B: "Scripture quotations marked “ESV” are..."), rendered at `pages.js:98-104`, route `#/copyright` (`pages.js:131`) | met | Verified identical, character for character, to the live api.esv.org opening-B block (including the 500-verse sentence). Crossway's digital-permissions variant ("ESV Text Edition: 2025", no 500-verse sentence) is a different text; api.esv.org does not require it for API sites, but record in `terms-research.md` that the API-page text was chosen deliberately. |
| Include any notice sent with the text | API returns only "(ESV)" with the chosen flags; `notice:null` for ESV (`esv.js:102`) | met | If `include-copyright` is ever enabled, `res.notice` is rendered at `reader.js:174`. |
| No change to words; omissions only per rules | Text nodes preserved (`sanitize.js`); headings/footnotes/verse numbers optional (`esv.js:47-50`); whole-verse ranges only; merged mode re-orders whole ranges, not words (`reader.js:690-725`) | met | None. |
| No AI processing of ESV text | No AI/LLM code in app; README.md:49 states owner runs key tests; unit tests use `[fixture a]` placeholders (`tests/unit/texts-esv.test.js`); no e2e test touches ESV | met | Keep it that way: do not paste live ESV output into AI tools, and do not commit ESV samples. |
| Statement-of-faith / moral-integrity condition stated in README | README.md:50 | met | Link verified live (HTTP 200). |
| No translation of ESV; no Creative Commons quoting | Notice carries both sentences (`translations.js:20`); no ESV text enters data files (`repo-scan.js` blocks "(ESV)" in data) | met | None. |
| Personal/church/ministry intent; mobile/digital allowed if conditions met | `i18n/en.json:300-304` tells readers to describe use as personal, non-commercial | met | None. |

## 2. API.Bible (Starter plan)

| Obligation | Where implemented | Status | Fix needed |
|---|---|---|---|
| Starter limits: free, non-commercial, 3 licensed Bibles, 5,000 calls/month | `apibible.js:25,41-45` (monthly counter per key fingerprint, refuses at 5,000); `config.js:27` and `setup.js:122` cap at 3 | met | None. No per-minute limit exists in the documents. |
| Visible citation and hyperlink to api.bible | Footer (`shell.js:452,459`); per passage (`reader.js:178-180`); copyright page (`pages.js:105-107`; `i18n/en.json:216`) | met | None. |
| Per-Bible copyright from metadata shown with the text | Passage `data.copyright` returned and rendered (`apibible.js:130,152`; `index.js:321`; `reader.js:174`) | met | None. |
| Copyright page names translation, abbreviation, IP holder, **and links IP holder's website** | Stored at selection (`setup.js:136`), rendered as plain text `abbr: copyright` (`pages.js:105-110`); no link to the IP holder's site anywhere | not met | ToS section 7 requires the link. Add the IP holder's URL (from metadata `copyright`/`info` or a maintained per-Bible table) as a real hyperlink on the copyright page; show translation name as well as abbreviation. |
| Copyright page stays correct for every selected Bible | Key-import path writes `copyright:''` and `name:''` (`pages.js:171`), so the page falls back to a generic sentence (`i18n/en.json:217`) | partly | After a key import, re-fetch the Bible list and fill name/copyright (or tell the reader to re-pick Bibles). |
| Stored API content refreshed within 30 days (ToS 11, Acceptable Use) | Passage cache is memory-only, 500 verses, 14-day expiry (`apibible.js:26,30`, `cache.js:34-47`): met. But `settings.apiBibleBibles[].copyright` (metadata) is persisted in localStorage with no refresh or expiry (`setup.js:136`, `state.js:25`) | not met | Re-read metadata on app start (or when older than 14 days) and update the stored copyright, or do not persist it and read it live on the copyright page. |
| FUMS reported for every displayed response; device/session IDs | `fumsBeacon` fires in `out()` on every return including cache hits (`apibible.js:97-105, 127-133`); device ID persistent in `ghr.device` (`cache.js:173-181`), session per page load (`apibible.js:32`); `mode:'no-cors'`, `credentials:'omit'`; CSP allows only `fums.api.bible` (`index.html:5`) | partly | Manual beacon is documented but, per the live fair-use page, intended for non-browser products; the documented browser route is the third-party script (`pkg.api.bible/fumsV3.min.js`), which this app deliberately does not load and its CSP (`script-src 'self'`) blocks. ToS 3.3 itself says only "implement FUMS". Get written confirmation from API.Bible support that the manual `f3` beacon is acceptable for a browser app (and keep that reply in `docs/`), or switch to the script and relax CSP/privacy text. Minor: a beacon is sent even if the passage is discarded before display (`compare.js:71`). |
| Manual beacon format correct | `AB_FUMS = https://fums.api.bible/f3`, params `t`, `dId`, `sId` (`apibible.js:24,100-101`); `uId` omitted (optional, only for logged-in users) | met | None. |
| Cache refresh/clear rules | 14 days in memory (`apibible.js:26`); cleared on reload; never in service worker (`sw.js:6,73,121`) | met | None for passage text; see metadata row above. |
| Only reviewed Bibles selectable | `matchBible` (`apibible.js:61-70`) with `apiBibleMatch` regexes (`translations.js:80,99,118`) and review status gate (`js/review.js`); non-matching Bibles listed as "not reviewed" (`setup.js:111-112,146-152`) | partly | Match is by name prefix, not Bible ID: `/^NASB/` covers NASB 1995 and 2020, `/^NIV/` covers NIV and NIVUK. ToS section 4 asks for a metadata review of each Bible before use. Pin allowed Bible IDs (or exact abbreviations) after reviewing each one's metadata. |
| Licensed Bibles actually served on Starter | NASB, NIV, LBLA/NBLA listed as "approved" (`translations.js:72,91,110`) | cannot verify | Needs a real Starter key. NIV/NASB access and display limits set by Biblica/Lockman may add rules beyond the API.Bible terms. |
| No text-to-speech | No `speechSynthesis`/audio code in `js/` | met | None. |
| No modification; no bulk extraction; no AI/LLM training | Sanitiser preserves text (`sanitize.js`); only displayed passages fetched (`apibible.js:112-157`) | met | None. |
| DRM / 100-verse print clause (ToS 12) | Print stylesheet hides chrome but keeps passage notices (`styles.css:692-712`); no DRM | cannot verify | The clause targets licensed products with a direct IP-holder agreement; applicability to a static reader app is unclear. Ask API.Bible. Largest event is 166 verses across four gospels (per-Bible far fewer). |
| Key not shared; own account/application per reader | Same key handling as ESV (`state.js:210-231`; `apibible.js:49`); setup steps tell each reader to create their own (`i18n/en.json:307-312`) | partly | Bring-your-own-key model is not addressed by any API.Bible page (ToS 9.5(e), 18.5 forbid letting others use your account); position unconfirmed. QR transfer has the same note as ESV. |
| Statement of Orthodoxy / moral-integrity use (Acceptable Use) | README.md:52 does not mention it | partly | Add one sentence to README (as done for ESV). |
| Privacy note mentions FUMS identifiers | `i18n/en.json:225` (anonymous device id and session id to fums.api.bible) | met | Wording tension: `i18n/en.json:222` says "no tracking" while a persistent device ID goes to a third party. Say the device id is kept on this device and sent to API.Bible. |
| Starter attribution/no ads/no donation | `i18n/en.json:207`; no payment code | met | None. |

## 3. BibleProject

| Obligation | Where implemented | Status | Fix needed |
|---|---|---|---|
| Embed or link only; no download/rehost/edit | Only a placeholder resource with `videoId:null` and a link to bibleproject.com (`resources.js:119-134`); CSP `frame-src 'none'` (`index.html:5`); `repo-scan.js` blocks media files and "bibleproject" folders | met | When a video is added, CSP must allow `https://www.youtube-nocookie.com` (or youtube.com) frames; that is a deliberate change. |
| Credit line exact, `bibleproject.com` linked, near the content | `i18n/en.json:134` (same in `ca.json`/`es.json`, English by design) rendered with link at `pages.js:36-46, 63` | partly | Matches the line recorded in terms-research ("BibleProject is the author and owner of this content. To find more BibleProject resources, visit bibleproject.com."). The terms page (live, Updated October 2026) requires an author/owner notice plus a link to www.bibleproject.com: satisfied in substance. The help-center page could not be re-read (403), so the exact wording is cannot-verify today. |
| Non-profit/no fee | App free, no paywall | met | None. |
| YouTube terms | n/a until a video is embedded | cannot verify | Review when first embed is added. |
| No AI-assisted rebundling of content | None | met | None. |

## 4. Public-domain texts

| Item | Where | Status | Fix needed |
|---|---|---|---|
| BSB dedicated to public domain; courtesy attribution | berean.bible/terms.htm live: dedicated 2023-04-30, "Clarification 12-1-26"; notice text `translations.js:38` identical to the page's attribution; notice and link on copyright page (`pages.js:98-104`); sources `data/sources.json` entries 0-2 | met | None required (attribution is optional). Observation outside licensing: `translations.js:33` and `data/review-log.csv` mark BSB `needs-review`, yet it is the default/offline text (`js/state.js` default `bsb`); confirm the review gate does not hide it. |
| RV1909 public-domain status | ebible.org spaRV1909 details and copyright pages: "Public Domain", no attribution requested; `translations.js:57-61`; second source Bible SuperSearch rv_1909 used for comparison only (`data/sources.json` entry 4) | met | None. Text is stated "public domain in the US" (`translations.js:53`); the Spanish edition's status elsewhere is unchecked (no distribution restriction found). |
| Augustine (Salmond, NPNF 1st series vol. 6, 1888) and Calvin (Pringle, 1845-46) public domain | CCEL file headers "Public Domain" (`data/sources.json` entries 6-10); citations on About page (`pages.js:92-94`, `config.js:42-54`) | met | `NOTES` is empty (`notes.js:4`), so no quotes are shown yet; keep the checksums/verify-quotes check when filled. |
| Robertson 1922 public domain in the US | `data/sources.json` entry 5 (published 1922, archive.org NOT_IN_COPYRIGHT); credited in README.md:10 and About (`pages.js:85-87`) | met | 1922 US publications entered the public domain on 2018-01-01. Robertson (d. 1934) is also past life+70. Titles/section numbers only are used; no later revised edition is quoted. |
| No third-party code at runtime | CSP `script-src 'self'` (`index.html:5`); `sw.js` precache is own files only; README.md:72 | met | `img-src` also lists `https://fums.api.bible` (`index.html:5`) though no image is loaded from it; tighten if the beacon stays `fetch`-only. |

---

## Summary of findings by priority

Not met (2):
1. API.Bible copyright page has no hyperlink to the IP holder's website (`js/ui/pages.js:105-110`).
2. API.Bible Bible metadata (copyright) is stored in localStorage indefinitely with no refresh within 30 days (`js/ui/setup.js:136`, `js/state.js:25`).

Partly (9): ESV per-query half-book limit; ESV per-page half-book limit; key QR transfer; FUMS manual beacon vs the documented browser route; only-reviewed-Bibles match by prefix; API.Bible copyright page after key import; BYO-key model for API.Bible; README lacks API.Bible orthodoxy condition; BibleProject credit wording (help page unreadable today).

Cannot verify (4): browser HTTP cache of ESV responses; NASB/NIV/LBLA availability on Starter; API.Bible DRM 100-verse clause applicability; YouTube terms before any embed.
