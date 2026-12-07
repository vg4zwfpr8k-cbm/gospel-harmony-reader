# Terms research: Scripture and media sources

Retrieved: 2026-12-06 (all pages below fetched live that day; text converted from raw HTML). No Bible verse text is reproduced in this file.
App profile assumed: free, non-commercial, static site on GitHub Pages, no ads, no payments; each user supplies their own API key, held only in the browser's localStorage.

Legend: UNCONFIRMED = not found on any page fetched; not filled from memory.

---

## 1. Crossway ESV API

URLs (all retrieved 2026-12-06):
- https://api.esv.org/ (conditions of use, FAQ, standard copyright notice)
- https://api.esv.org/docs/ and https://api.esv.org/docs/passage-text/ (endpoint, auth, copyright parameters)
- https://api.esv.org/account/create-application/ (login page only; no terms text; footer links "Terms" to /about/terms/)
- https://api.esv.org/about/terms/ (website terms)
- https://www.crossway.org/permissions/ (ESV permissions, "ESV Digital Permissions" section)
- https://www.esv.org/permissions/ returned only a search-results page with no permissions text; not usable. Crossway's page above was used instead.

Rules:
- Non-commercial: "You must use the text for non-commercial purposes, and your website must be non-commercial." Non-commercial means no charge for access to any part of the site, and no charge for the ESV text. A commercial site is one primarily designed to get visitors to buy, pay for a service, give a donation, or that accepts advertising or sponsorships. Intended primarily for personal, church and Christian ministry organization use. (api.esv.org)
- Key handling: "You may not sell, share, or publish your access key." Crossway may cancel access at any time for any reason and may revoke a key in its sole judgment. Auth is the header `Authorization: Token <key>`. (api.esv.org, api.esv.org/docs/)
- Registration: a key is obtained by registering an application (api.esv.org, login/create-application). Whether each application is manually approved: UNCONFIRMED (the create-application page requires login and was not readable).
  **Checked signed in, 2026-12-06 (Curt's own account, in the browser pane; Curt typed his password):**
  - Signed out, `/account/create-application/` redirects to `/login/?next=/account/create-application/`. Its "Create an account" link goes to a different site, `https://www.esv.org/account/register/`. That form asks for first and last name, email twice, password twice, a Terms of Service / Privacy Policy checkbox and a reCAPTCHA, and says "By creating a free account, you are agreeing to receive emails from Crossway." It drops the `next` target: after registering, Curt landed on the www.esv.org Bible reading site, not on the API pages.
  - The form "Create an API Application" asks for Application Name (max 50) and Intended Use: Church use, Personal study, Non-commercial website, Application development, Social media, Other. With "Personal study" it adds only: Use description, "Does your use fall within the API3 guidelines (below)?" (No asks for an explanation) and "Do you intend to use the ESV API in a platform that also uses AI?" (Yes asks for an explanation). "Non-commercial website" adds about ten more questions: website, licensing interest, company, organization history, product, API use, audience, copyright compliance, built-in costs, Bible versions, additional information. The page says: "Please note that some intended usages will require staff approval. Please allow up to 3-4 weeks for your application to be processed."
  - A "Personal study" application was approved at once ("Approved: Yes" on the application page). The key is shown under "Application Keys" as the line `Authorization: Token <key>` (40 hex characters). The reader's key form therefore accepts that whole line and keeps only the key (`cleanKey` in js/state.js).
- Rate limits: 5,000 queries per day; no more than 1,000 requests per hour; no more than 60 requests per minute. Exceeding them throttles the application. (api.esv.org)
- Verses per query: up to 500 verses per query, or half a book, whichever is less (single-chapter and double-chapter books excepted). (api.esv.org)
- Display cap: no more than 500 verses or one-half of any book (whichever is less) on any page. (api.esv.org)
- Caching: may cache up to 500 verses ("You can cache up to 500 verses"); also "may not locally store more than 500 verses or one-half of any book of the Bible (whichever is less)". Crossway encourages periodically clearing the cache. No time limit stated. (api.esv.org)
- Redistribution: up to 500 verses, not 50% of a book, not 50% or more of the work. (api.esv.org). Crossway's general digital guidelines (crossway.org/permissions) use a 25% of-the-work test and exclude commentaries or other biblical reference works; that applies to the standard permission, not the API conditions. Which test governs an API-fed reader app is UNCONFIRMED; the app stays far below both if it shows one passage at a time.
- Changing the text: "You may not change any of the words in the text." Headings, footnotes, cross-references and verse numbers may be omitted; partial verses may be omitted only with an ellipsis, and only if the meaning is unchanged. (api.esv.org)
- Translation: "The ESV may not be translated into any other language." (api.esv.org; notice text below)
- Combining with other translations: no prohibition found. Crossway's guidance for several translations in one work is that the notice begins "Unless otherwise indicated, all Scripture quotations are from..." or "Scripture quotations marked (ESV) are from..." (crossway.org/permissions). api.esv.org lists three alternative openings (see block below).
- Marking quotations: "With each quotation, include the letters "ESV."" The API returns it by default (`include-short-copyright` = true, appends "(ESV)"); it need not be a link. `include-copyright` (default false) returns a copyright notice instead; the two are mutually exclusive, and the docs say either "fulfills your copyright display requirements". (api.esv.org; /docs/passage-text/)
- Link to esv.org: "Each page on which you use the text must include a link to www.esv.org." (api.esv.org; link text on the API page is "www.esv.org")
- Copyright page: "On a "copyright" page of your website, you need to include one of the following" notices. Also: "On pages that use the ESV text, you must include any copyright notice that is sent with the text." (api.esv.org)
- Doctrinal condition: use is limited to individuals and non-commercial organizations "that use the service in ways consistent with the historic Christian understanding of doctrine and the Bible", per Crossway's statement of faith (four foundational doctrines listed on the page: inspired and inerrant Bible; Trinity; deity, death, resurrection and return of Christ; salvation by grace alone through faith alone in Christ alone). The user also agrees to "maintain the moral integrity, spirit, fervor, and consistency in message that is inherent in the nature of the ESV Bible". The site must not be engaged in illegal or immoral activity. (api.esv.org)
- Mobile apps or other digital media: permitted without formal permission if all general conditions are met; beyond that a formal license, issued to organizations, not individuals or solo developers. (api.esv.org)
- AI: "The ESV text may not be used, accessed, or processed by any artificial intelligence (AI) system" including for interpreting the text or producing AI responses based on it. (crossway.org/permissions, ESV Digital Permissions). The app must not feed ESV text to any AI/LLM feature.
- Website terms (api.esv.org/about/terms/, summarized by the fetch tool, not verbatim): non-commercial personal use; no more than 500 consecutive verses or half a book copied or downloaded; no framing, co-branding or unauthorized hyperlinking without written permission; no use of Crossway or ESV trademarks without permission. Hyperlinking restriction versus the explicit esv.org link requirement above: reconcile by treating the API-page requirement as controlling for the required link; UNCONFIRMED whether anything beyond a plain link to www.esv.org is needed.
- Browser (CORS) use: an OPTIONS preflight to https://api.esv.org/v3/passage/text/ from a GitHub Pages-style origin returned `Access-Control-Allow-Origin: *`, methods GET/HEAD/OPTIONS, header Authorization allowed (tested 2026-12-06, no key sent). A wrong or missing key gets `403 Forbidden` with no `Access-Control-Allow-Origin` header (tested 2026-12-06 with a fake key and with none), so a browser cannot read the refusal and sees a failed request, the same as no connection. The app therefore says "offline" only when the browser reports it is offline, and otherwise that the ESV service did not answer and the key was most likely not accepted (`error.esv-no-answer`). API.Bible's 403 does carry `Access-Control-Allow-Origin: *`, so its refusals read as a bad key. Crossway has no stated position on browser-held keys other than "may not ... share, or publish your access key"; a key the user enters about themselves and stores in their own browser is not shared by the app, but this reading is UNCONFIRMED by Crossway.
- Uptime: not guaranteed.

Standard ESV copyright notice. Source: https://www.crossway.org/permissions/ ("ESV Digital Permissions": "Notice of copyright must appear as follows on digital works quoting from the ESV"), retrieved 2026-12-06. Copied from the page HTML:

```
Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. ESV Text Edition: 2025. The ESV text may not be quoted in any publication made available to the public by a Creative Commons license. The ESV may not be translated in whole or in part into any other language. Used by permission. All rights reserved.
```

Variant on https://api.esv.org/ (retrieved 2026-12-06), one of three accepted openings for the API copyright page (the other two begin "Scripture quotations marked "ESV" are from the ESV® Bible ..." and "Unless otherwise indicated, all Scripture quotations are from the ESV® Bible ..."). This API-page text has no "ESV Text Edition" line and different closing sentences, so it differs from the Crossway page:

```
Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved. The ESV text may not be quoted in any publication made available to the public by a Creative Commons license. The ESV may not be translated into any other language. Users may not copy or download more than 500 verses of the ESV Bible or more than one half of any book of the ESV Bible.
```

Which of the two controls for an API app: UNCONFIRMED. The Crossway digital-permissions notice is the newer-dated text (edition 2025) and is the conservative choice; the API-page text is the one Crossway names for API sites. Using the Crossway text plus the "Users may not copy or download more than 500 verses..." sentence from the API text satisfies the wording of both only if Crossway accepts a hybrid, which is UNCONFIRMED.

---

## 2. API.Bible (American Bible Society)

URLs (retrieved 2026-12-06):
- https://api.bible/ (plans)
- https://api.bible/terms-and-conditions (Statement of Orthodoxy; Acceptable Use, last updated 2026-11-17; Non-Commercial Agreement, 2025-09-12; Commercial Agreement, 2025-11-21; Terms of Service, last updated 2026-12-01)
- https://docs.api.bible/quick-start/licensing-and-access/
- https://docs.api.bible/quick-start/rate-limiting/
- https://docs.api.bible/quick-start/authentication/
- https://docs.api.bible/common-questions/
- https://api.bible/faq
- https://docs.api.bible/resources/fair-use/ (FUMS)
- https://docs.api.bible/guides/passages/ and https://docs.api.bible/guides/verses/
- https://docs.api.bible/resources/legacy-users-faq
- https://api.bible/pricing, /terms-of-service, /terms-of-use and several docs.api.bible/guides/* paths returned 404; not used.

Rules:
- Base hostname: `https://rest.api.bible/v1/` (docs). The legacy `api.scripture.api.bible` "will transition to rest.api.bible"; requests to the old endpoint are being routed to the new one; updating to rest.api.bible is "optional (recommended)". (legacy-users-faq)
- Auth: header `api-key: <key>`. "do not share this key anywhere and secure it appropriately in your codebase." ToS section 12: will not "make available to any third party, any token, key, password or other login credentials". (docs authentication; terms)
- Browser (CORS) use: an OPTIONS preflight to https://rest.api.bible/v1/bibles from a GitHub Pages-style origin returned 200 with the Origin echoed back and `Access-Control-Allow-Headers: Content-Type,api-key` (tested 2026-12-06, no key sent). A wrong key gets `403` with `Access-Control-Allow-Origin: *`, so the browser can read the refusal.
- **Sign-up walked on 2026-12-06** (Curt's own new account in the browser pane; Curt typed his own name, email, password, emailed code and address and accepted the terms himself; the key was not read or copied). `https://api.bible/sign-up` shows the plans; "Get Started Now" on Starter opens `https://api.bible/sign-up/starter` (loads directly; now the app's sign-up link). Four stages, then two forms:
  1. "Customize Your App": App Name; Digital Licensing Use (commercial, or "No, there will be no ads, paid subscriptions, in-app purchases or revenue"); End Users per month (0-1K … 25K-100K); "Additional Bibles": Organization Location, then search and add up to 3 licensed Bibles ("Please select End User size before adding additional bibles"). The list offers "New American Standard Bible - 1995 (NASB)" and "New American Standard Bible - 2020 (NASB20)", "New International Version (NIV)" (plus NIrV, Anglicised and audio editions), and the Lockman "La Biblia de las Américas" / "Nueva Biblia de las Américas". Optional DBL API key.
  2. "Create Your Account": first and last name, Organization Type (Individual, Church, School, College/University, Non-Profit, For-Profit, Other; Individual asks for "Individual's Name", the full legal name), email, password twice, reCAPTCHA.
  3. A code sent by email (Curt).
  4. "Terms & Conditions": Terms of Service, Acceptable Use, Statement of Orthodoxy, Non-Commercial Agreement, and one item per Bible with its own terms (the NIV had one, the NASB 2020 none), then "Check Out" ($0).
  Then "Final questions": "Organization details" (website optional; address, city, state, postal code, country), and "App details" (Web App URL optional; Description; Application Type: Website / Mobile App / Desktop App / Cross Platform / Other; category: Daily reading, Bible verse Memorization, Church service/mass use, Full Bible reader, Game, Commentary, Other; Target audience; Application purpose; optional DBL API key and logo), each with the warning that inaccurate information "may put your approved license at risk". The key is then shown at once at the top of the app's dashboard ("API Key:", 21 characters, with a copy icon); the app's "Plan" page lists the chosen Bibles. The app's NASB pattern accepts NASB, NASB95/1995 and NASB20/2020.
- Starter plan (api.bible): free, $0/month; up to 3 licensed Bibles; all open-access and public-domain Bibles; 5,000 API calls per month; "Noncommercial use." Rate-limit table: Starter 5,000, monthly reset, no overage protection ("your service will be disrupted beyond your monthly limit"). Pro 150,000/month. Unused calls do not roll over. No per-minute or per-second limit is stated: UNCONFIRMED.
- Non-commercial agreement: no ads, revenue, paid subscriptions, in-app purchases or freemium; a "minor, non-intrusive" tithe/donation link is excepted, with no interstitials or disruptive donation messaging; revocable at API.Bible's discretion. Starter-plan data may be used only for non-commercial purposes.
- Open-access (public domain and Creative Commons) Bibles are available on all plans and do not count toward the 3 licensed Bibles (docs licensing-and-access).
- Attribution to API.Bible: "Users on the Starter Plan are required to include a visible citation and hyperlink to https://api.bible within their application's interface." (Acceptable Use)
- Copyright display (ToS section 7): for all content except explicitly labeled Public Domain (Creative Commons included) the app needs a "copyright" page linked from a citation inside the app, naming the translation, its proper abbreviation, the IP holder, and linking the IP holder's website; this information comes from the API's Bible metadata (`copyright` field, e.g. Full Details = true on the /bibles endpoint). Citations in context: the source title or abbreviation (the abbreviation from API metadata) must appear on the page where the text is read, and each page with a citation must link to the full copyright information. FAQ: "please include the copyright information along side all of the Scripture you display." For licensed Bibles with a direct IP-holder agreement, that holder's format replaces these. Metadata review before use is mandatory (ToS section 4).
- Acceptable-use citation template: "Scriptures quotations marked [Bible translation abbreviation] © are taken from the [Bible translation name] ©, Copyright [Copyright Year] [Organization name]. Used by permission. All rights reserved. The [Abbreviation] text may not be quoted in any publication made available to the public by a Creative Commons license. The [Abbreviation] may not be translated into any other language. Website: [IP Holder's url]". Space-constrained form: "[abbreviation] © [Year] [Organization name.] All rights reserved." (Acceptable Use; ToS Appendix A was not read.)
- FUMS (fair use management system): required "in web apps" (skippable only for store-distributed mobile apps with no web functionality); ToS section 3: "any webapp must implement FUMs in order to use API.Bible". Every scripture response carries `meta.fumsToken`. Report it per displayed response, preferably with the JS tracker: include `<script src="https://pkg.api.bible/fumsV3.min.js">` plus the `window.fumsData`/`window.fums` stub, then call `fums("trackView", token)` (an array of tokens is accepted; `fums("config", {userId})` only for logged-in users). Manual alternative: GET `https://fums.api.bible/f3?t=<token>&dId=<deviceId>&sId=<sessionId>&uId=<userId>` (multiple `t` allowed). The tracker generates an anonymous device ID (device lifetime) and session ID. API.Bible says no PII is used. The script and a request to fums.api.bible send these identifiers from the user's browser to a third party; this belongs in the app's privacy note.
- Caching (conflict between sources): ToS section 11 and the Acceptable Use and FAQ text require stored content to be checked/refreshed at least every 30 days and deleted or modified if API.Bible deletes or modifies it, and to be no more than 30 days out of date. The docs common-questions page says "We recommend that you clear your cache every 14 days or less". The binding rule is 30 days; 14 days is a recommendation. No verse-count cap on caching was found: UNCONFIRMED. Docs also advise caching metadata and requesting only needed passages.
- Consecutive-verse display limit: no such limit was found in the Terms, docs or FAQ: UNCONFIRMED. Related: the passages endpoint returns only the first 200 verses of a requested range (docs/guides/passages). ToS section 12 requires DRM that "restricts printing the property more than 100 verses" (a licensing-clause requirement; how it applies to a static reader app is UNCONFIRMED). The "500 consecutive verses" figure seen in the fetched pages belongs to the ESV website terms, not API.Bible.
- Prohibited: modifying content; sub-licensing; "systematically extracting data ... to populate databases"; text-to-speech or text-audio conversion of copyrighted text (ephemeral TTS allowed only for clearly marked public domain and some CC content; one chapter at a time); using copyrighted or CC content for AI/LLM training; using Bible-version or API.Bible logos without written consent.
- Statement of orthodoxy / moral integrity: content must be used "in a manner that maintains the moral integrity, spirit, fervor, and message consistency of the Christian Bible and statement of orthodoxy" (Acceptable Use). The Statement of Orthodoxy is on the terms page and is an Apostles'-Creed style statement.
- Account: the application registers its purpose, end-user count and commercial/non-commercial status; information must stay current (ToS section 17). Each end user of a bring-your-own-key app would hold a personal, "non-transferable" license and their own application registration; API.Bible's position on an app that has users create their own keys is UNCONFIRMED.
- NKJV is available on Starter only for non-commercial apps with at most 5,000 monthly end users (ToS). Not relevant unless NKJV is chosen.

---

## 3. BibleProject

URLs (retrieved 2026-12-06):
- https://bibleproject.com/terms/ ("Updated October 2026")
- https://help.bibleproject.com/hc/en-us/articles/4479161296151-What-are-the-basic-guidelines-when-sharing-BibleProject-content
- https://help.bibleproject.com/hc/en-us/articles/22547623073687-I-m-building-an-app-Can-I-use-your-content-in-it
- https://help.bibleproject.com/hc/en-us/articles/4479163021207-Can-I-upload-your-videos-to-my-own-YouTube-channel-or-website

Rules:
- Embedding: "You are permitted to embed streams of, or links to, any of our Video Content into your own website or mobile application unless and until we instruct you to remove it", only while complying strictly with the Terms. (terms, "Video Content")
- YouTube embedding is the endorsed method: "Feel free to embed our YouTube videos into your church's website or on any not-for-profit webpage." A YouTube playlist on one's own channel is also fine; uploading videos to other channels or platforms is not. (help, 4479163021207)
- App guidance: "Don't upload or store BibleProject content in the app or on a different platform, but instead embed/use links from the BibleProject website and YouTube channels." No paywall that limits access to BibleProject resources, and no direct profit from them. (help, 22547623073687)
- No rehosting or copies: "You may not sell, reproduce, edit, or distribute copies of the Video Content" and "may not upload any Video Content to a new server or streaming service other than the ones we provide." (terms)
- No editing: "You may not edit, modify, or make changes of any sort to any Video Content", no derivative works. (terms)
- Non-profit / no money: no payment or action leading to indirect monetary benefit as a prerequisite to access; no charging or financial profit from the Video Content; overall, use and distribution only "so long as you do not generate any fee or compensation, directly or indirectly". (terms)
- Hosting platforms' own terms (YouTube etc.) must also be followed. (terms)
- Credit (terms): "a clear and prominent notice, in close proximity to the Video Content, that identifies BibleProject as the author and owner of the Video Content and contains a link to www.bibleproject.com". Help-center wording for apps is below.
- Subtitles/captions, thumbnails, titles or descriptions: no rule located; UNCONFIRMED.
- AI: shared AI-assisted resources need a disclosure and attribution; bulk collection of the library is not permitted (terms). Not relevant unless the app scrapes or generates content from BibleProject material.
- The fetch tool was blocked (HTTP 403) on the help-center pages; they were read with a plain HTTP request instead and are quoted from the page HTML.

Credit line. Source: https://help.bibleproject.com/hc/en-us/articles/22547623073687-I-m-building-an-app-Can-I-use-your-content-in-it (retrieved 2026-12-06); on the page "bibleproject.com" is a hyperlink to the BibleProject site:

```
BibleProject is the author and owner of this content. To find more BibleProject resources, visit bibleproject.com.
```

---

## 4. Berean Standard Bible and Reina-Valera 1909

### Berean Standard Bible (BSB)

URLs (retrieved 2026-12-06):
- https://berean.bible/terms.htm (dated April 30, 2023; "Clarification 12-1-26")
- https://berean.bible/licensing.htm
- https://berean.bible/downloads.htm
- https://bereanbible.com/ (home; no licensing text on it)

Rules:
- Dedication: "The Berean Bible and Majority Bible texts are officially dedicated to the public domain as of April 30, 2023. All uses are freely permitted." (terms.htm). Licensing page: "officially placed into the public domain as of April 30, 2023 ... Licensing is not required for any use."
- Clarification dated 12-1-26: all files offered for download on BereanBible.com, OpenBible.com, LiteralBible.com, InterlinearBible.com, ReadersBible.com, AnnotatedBible.com and MajorityBible.com (texts, audio, ebooks, translation tables and others) are dedicated to the public domain; this notice replaces any copyright notices on those files. It applies to files hosted on those sites. Derivative works may be copyrighted by others.
- Attribution: "appreciated but not required":

```
The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain.
```
  (Source: https://berean.bible/terms.htm, retrieved 2026-12-06; "Bible Hub", "Discovery Bible" and "OpenBible.com" are links on the page.)
- Linking: "appreciated but not required": //berean.bible (Berean Bible homepage), //bereanbible.com (Berean Standard Bible).
- Name use: apps that keep the verbatim text are "invited to bear the Berean name"; for derivative works that vary from the official text, "we respectfully request that the Berean name is not used".
- Downloads: USFM, USJ, USX, text, xlsx and other formats are listed on https://berean.bible/downloads.htm, all public domain. API.Bible availability of the BSB and its license label there: UNCONFIRMED (not checked).

### Spanish Reina-Valera 1909 (spaRV1909)

URLs (retrieved 2026-12-06):
- https://ebible.org/find/details.php?id=spaRV1909 (translation details page)
- https://ebible.org/spaRV1909/copyright.htm (copyright page, reached from the details page)

Rules:
- Details page: ID "SPNR09 or spaRV1909", abbreviation RV1909, labeled "public domain"; translation by Reina y Valera; "Dominio Público"; "Last updated 2013-12-13"; HTML generated by Haiola at eBible.org on 30 Oct 2026 from source files dated 10 Aug 2015. Formats offered include USFM, USFX, HTML, ePub, PDF.
- The copyright page (https://ebible.org/spaRV1909/copyright.htm) states only "Public Domain". No attribution requirement and no license text beyond that was found: UNCONFIRMED whether eBible.org asks for any credit. eBible.org's own general licensing page was not fetched.

---

## Design impact

ESV (Crossway)
1. Caps: never fetch more than 500 verses per query or half a book; never display more than 500 verses (or half a book) on one page; never cache more than 500 verses in total (localStorage included). Implement a verse counter on the cache with eviction, and a periodic cache clear (Crossway: "periodically").
2. Call limits: 60/minute, 1,000/hour, 5,000/day per key. Add a client-side throttle (queue at about 1 request per second or slower), caching, and a visible message on throttling. Limits are per user key because each user brings their own.
3. Every ESV quotation must carry "(ESV)" (use `include-short-copyright=true`, default); do not strip it.
4. Every page that shows ESV text must contain a link to www.esv.org (e.g. in the page footer or the passage block).
5. A "copyright" page (or visibly linked notice) must carry the standard ESV copyright notice; link to it from pages with ESV text. Decide which of the two notice texts above to use (UNCONFIRMED which governs).
6. Do not alter words; omitting headings, footnotes and verse numbers is allowed; use an ellipsis for omitted portions. No translation of the ESV into another language, no machine paraphrase.
7. Never send ESV text to any AI or LLM feature (Crossway digital permissions).
8. Key handling: the key goes only in the user's own localStorage, is sent only to api.esv.org, never published in the repo, URL, logs or analytics; the app must not ship a shared key. Crossway's position on browser-stored keys is UNCONFIRMED.
9. Site must be and remain free: no ads, no donation or payment features that make the site "commercial" under Crossway's definition (a donation request makes a site commercial for ESV purposes; contrast API.Bible, which tolerates non-intrusive tithe links).
10. Doctrinal/moral condition applies to use of the service by the site; keep content consistent with the stated doctrines.

API.Bible
11. Include the FUMS script (`https://pkg.api.bible/fumsV3.min.js` plus the `fums` stub) on any page that shows API.Bible text and call `fums("trackView", meta.fumsToken)` for every response displayed. Disclose the device/session identifiers and the third-party calls (pkg.api.bible, fums.api.bible) in a privacy note.
12. Starter plan needs a visible citation and hyperlink to https://api.bible in the app interface (include it in the footer or the copyright page).
13. For every non-public-domain Bible shown (including Creative Commons), show the abbreviation from the API metadata in context, link each such page to a copyright page, and build that page from the API's per-Bible `copyright` metadata (Full Details) with the translation name, abbreviation, IP holder and link to the IP holder's site. Read and store the metadata for each Bible before offering it.
14. Call budget: 5,000 calls/month on Starter, no overage, hard stop when exceeded. Cache metadata and chapter content, request only what is displayed, and show a clear "monthly limit reached" state. Up to 3 licensed Bibles per key; the app must not assume more, and must read the Bible list the user's key returns rather than hard-coding IDs.
15. Cache cap: refresh or discard all cached API.Bible content within 30 days (ToS); a 14-day purge is the safer recommendation. No verse-count cap found. Honor deletions.
16. Use `rest.api.bible` as the base URL; keep the host configurable.
17. No text-to-speech on copyrighted API.Bible text, no modification of content, no bulk harvesting into a local dataset; keep the display to chapter-sized requests (the passages endpoint returns 200 verses at most).
18. Each user's API.Bible key stays in their own localStorage and is sent only to rest.api.bible.

BibleProject
19. Embed videos only with the YouTube embed (iframe) of BibleProject's own YouTube videos; never download, rehost, edit, crop, add overlays on, or re-upload videos; no paywall or donation gate around the videos. Do not cache video files or transcripts in the app.
20. Place the credit line (block above) and a link to bibleproject.com next to each embedded video, with the "bibleproject.com" text linked.

BSB and RV1909 (public domain)
21. No notice required; use the BSB attribution text and a link to berean.bible as a courtesy. Do not label modified text as "Berean". Show "public domain" labels where the app lists sources.
22. For RV1909, state "public domain" with source eBible.org; confirm no credit is requested before shipping (UNCONFIRMED).

Cross-cutting
23. All four text sources prohibit changing wording; the app must render passages verbatim and must not merge, reorder or edit words inside passages.
24. Stay non-commercial: no ads, subscriptions or fees on a site that uses ESV, API.Bible Starter data or BibleProject videos.
25. Keep this file's dates in mind: ESV and API.Bible terms can change at any time (Crossway and API.Bible both reserve the right); re-check before release. API.Bible's Terms of Service were updated 2026-12-01 and Acceptable Use 2026-11-17; BibleProject's terms October 2026; Berean clarification 2026-12-01.
