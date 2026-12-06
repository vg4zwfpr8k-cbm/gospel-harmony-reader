# Harmony decisions (`harmony-data.js`)

This file records why each value in `harmony-data.js` was chosen. It holds references and place names only, no Scripture text.

Checks: `node scripts/check-coverage.js` (writes `docs/coverage-report.md`), `node scripts/verify-references.js`, `npm test` (`tests/unit/refs.test.js`, `tests/unit/coverage.test.js`).

## 1. Source and method

- **Harmony:** A. T. Robertson, *A Harmony of the Gospels for Students of the Life of Christ* (George H. Doran, 1922), archive.org `harmonyofgospels00robe`. Section numbers, titles, Parts and printed references come from `data/sources/robertson-1922/sections.json`. How that file was built is in `parse-notes.md` in the same folder. No other harmony was used for order or grouping.
- **One event per section:** 185 events. They cover §1–§184, and §128 is printed in two parts, 128a and 128b. Ids run `e001`–`e185` in Robertson's order, so §128a = e128, §128b = e129, and from §129 on the id is the section number + 1 (§184 = e185). `number` is the display order (1–185).
- **Place names** come from Robertson's titles, his place line under each heading (OCR), and the Gospel text. The Gospel text is the BSB (`downloads/bsb-official/bsb.txt`), which was read for place names only. No verse text was copied.
- **Generation:** a one-off Node script, not kept in the repo, produced the first `harmony-data.js` from `sections.json` plus the decisions below. From now on `harmony-data.js` is the maintained file: edit it by hand, update this document, and rerun the checks.
- `mergedSequence` and `uniqueDetails` are `null` on every event (later step).

## 2. Periods (14 Parts → 8 periods)

| Period | Robertson | Events | Basis for the boundary |
|---|---|---|---|
| `birth` | Parts I–IV, §1–§19 | e001–e019 | Parts I–III (sources, pre-existence, genealogies) are not events in time. They go to `birth`, the period they introduce, as the brief specifies. Part IV, "Probably B.C. 7 to A.D. 7", ends with the years at Nazareth (§19). |
| `preparation` | Part V, §20–§23; Part VI §24–§25 | e020–e025 | Part V is the Baptist's ministry ("Probably A.D. 25"). The baptism (§24) and the temptation (§25) prepare Jesus' own ministry, so they stay in this period although Robertson opens Part VI with them. |
| `early-judean` | Part VI §26–§36 | e026–e036 | From the Baptist's testimony to the committee of the Sanhedrin (§26) to the return to Galilee (§36): the first disciples, Cana, the first Passover, the work in Judea and Samaria. The end follows Robertson's Part boundary at §37. Robertson describes Part VI as "In all parts of Palestine", which is why §29–30 (Cana, Capernaum) and §35–36 (Samaria, Galilee) are included. |
| `galilean` | Parts VII–VIII, §37–§95 | e037–e095 | Part VII is "The great Galilean ministry". Part VIII (training of the Twelve in Phoenicia, Decapolis and Caesarea Philippi) is still based in Galilee. It ends with the private journey through Samaria to Jerusalem (§95), which is Robertson's Part boundary. |
| `later-judean-perean` | Parts IX–X, §96–§127 | e096–e127 | Robertson's Parts IX (Judea, Tabernacles to Dedication) and X (Perea, to the last journey), joined into the one architecture period. |
| `passion-week` | Parts XI–XII, §128a–§152; Part XIII §153–§162 | e128–e163 | Part XI is "Friday before the Passover to Tuesday of Passion Week", and Part XII runs to Thursday night. In Part XIII, Robertson's sub-heading "The Jewish Trial and related occurrences, §§ 154-162" closes the trials, so the arrest and trials stay in this period. |
| `death-burial` | Part XIII §163–§168 | e164–e169 | Starts with the way to the cross (§163), the first section after Robertson's trial sub-heading. It ends with the watch at the tomb (§168), the last section of Part XIII. |
| `resurrection` | Part XIV, §169–§184 | e170–e185 | Robertson's Part XIV: "Forty days from Sunday of Passion Week". |

Counts: 19, 6, 11, 59, 32, 36, 6 and 16 events, in the order of the table. `subPeriod` is the event's Part title in sentence case (en/ca/es), defined once as `PART` in `harmony-data.js`.

## 3. Titles

- `robertsonTitle` is the title exactly as it appears in `sections.json` (upper case, Robertson's spelling, OCR fixes as logged in `parse-notes.md`).
- `title.en` is the same title in sentence case. Proper nouns and fixed names keep their capitals (Jesus, Christ, God, the Twelve, the Baptist, the Sermon on the Mount). Pronouns and common words such as "messianic" are lower case. Robertson's spelling (Cæsarea, Bartimæus, Syro-Phœnician) and his punctuation are kept.
- **One change:** §97 is printed "... BROUGHT TO JESUS FOR. JUDGMENT", and `parse-notes.md` keeps that stray full stop as printed. `title.en` drops it ("... brought to Jesus for judgment"); `robertsonTitle` keeps it.
- **`title.ca` and `title.es`** (and the `subPeriod`, `dateLabel`, `disputedNote`, PERIODS, REGIONS, PLACES and PASSION_DAYS translations) are faithful translations of the English. A native speaker has not reviewed them. **They need native-speaker review (Catalan and Spanish) before release.** Names follow the usual Catalan and Spanish Bible forms (Joan/Juan, Betània/Betania, Cafarnaüm/Capernaúm, Getsemaní, Gòlgota/Gólgota). Robertson's ligatures are not kept in these translations.

## 4. Exactly-once coverage

Result: **PASS**. Every one of the 3,779 Gospel verses is in exactly one event: Matthew 1071, Mark 678, Luke 1151, John 879. There are 0 gaps and 0 overlaps (`docs/coverage-report.md`).

### 4.1 Inherited from `sections.json`

These were already resolved when `sections.json` was built and are logged in `parse-notes.md`:
- 7 whole-chapter references converted to verse ranges from the verse numbers Robertson prints (§54, §108, §139, §149, §150, §151, §180).
- 9 outline/body disagreements: §19, §20, §32, §54, §72, §117, §139, §148, §150. In each case the body's verse layout was used (e.g. §72 John 6:1-13, not 6:1-14).

### 4.2 Verses Robertson prints in two sections (15)

Robertson prints these verses, wholly or in part, in both neighbouring sections and never marks them "a"/"b". Each Gospel verse now belongs to one section only. The rule used: Robertson's own printing first. Where he prints the verse in full in one section and puts the transitional clause in square brackets, the verse stays in that section. Next, the BSB paragraph or heading break. Last, the verse's main clause. 1 Cor 15:5 (§177 and §179) stays in both events: it is an `otherRefs` entry and outside the Gospel coverage.

| Verse | Kept in | Removed from | Basis |
|---|---|---|---|
| Luke 3:23 | §3 (e003) | §24 (e024) | Robertson numbers the verse in §24 and prints its main clause there; §3 has only the unnumbered remainder, which carries the genealogy's first link. Kept in §3 so that the genealogy does not begin mid-chain; the main-clause rule would put it in §24 (harmony audit 2026-12-06; listed in 11.8). |
| Mark 1:14 | §37 (e037) | §34 (e034) | In §37 Robertson prints the whole verse with the first clause in brackets. The BSB paragraph is 1:14-15, which begins the Galilean ministry. |
| Luke 4:14 | §37 (e037) | §34 (e034) | Same as Mark 1:14. |
| Luke 4:31 | §42 (e042) | §39 (e039) | In §42 Robertson prints the whole verse with its opening clause in brackets. The BSB heading stands before 4:31 (Capernaum). |
| Mark 3:19 | §53 (e053) | §61 (e061) | 3:19 completes the list of the Twelve, and the scene in the house begins at 3:20 (BSB). |
| Mark 6:6 | §69 (e069) | §70 (e070) | The verse is split: its first sentence ends the Nazareth visit (§69), its second (the teaching circuit of the villages) opens Robertson's third tour in §70. Kept whole in §69; the BSB heading for the sending of the Twelve stands at 6:7. |
| Luke 9:36 | §85 (e085) | §86 (e086) | The verse ends the transfiguration; the BSB heading follows it. |
| Luke 9:43 | §88 (e088) | §87 (e087) | The paragraph breaks inside the verse. The verse is kept with the following speech (9:44), which it introduces. |
| Matt 21:19 | §129 (e130) | §131 (e132) | The cursing of the fig tree (Monday); §131 is the next morning's lesson. |
| John 18:12 | §153 (e154) | §154 (e155) | The verse is the arrest itself; Robertson prints it in full in both sections. |
| Luke 22:54 | §155 (e156) | §156 (e157) | The main clause leads Jesus to the high priest's house (§155). |
| Mark 15:1 | §157 (e158) | §159 (e160) | The verse is split: Robertson prints it numbered at the head of §159's Mark column (the binding and handing over to Pilate) and its first clause (the morning consultation) in §157. Kept whole with the Sanhedrin's morning decision in §157, so §159 now starts with Pilate's question. |
| John 19:16 | §161 (e162) | §163 (e164) | Pilate hands Jesus over: the close of the trial (§161). |
| Luke 23:33 | §164 (e165) | §163 (e164) | The main clause is the crucifixion (§164). |
| Luke 23:45 | §165 (e166) | §166 (e167) | The verse completes the sentence of 23:44-45 (the darkness, §165). |

### 4.3 Gaps filled (2)

Robertson's printed ranges skip these two verses. His text, the 1881 Revised Version, does not print them (see 5.1).

| Verse | Added to | Note |
|---|---|---|
| Matt 17:21 | §87 (e087) | Matthew's verse range is now 17:14-21. |
| Mark 11:26 | §131 (e132) | Mark's verse range is now 11:19-26. |

The other nine omitted verses already lay inside Robertson's printed ranges.

### 4.4 Events whose refs changed (13)

These events carry `robertsonRefs` with the refs exactly as Robertson printed them: e024 (§24), e034 (§34), e039 (§39), e061 (§61), e070 (§70), e086 (§86), e087 (§87), e132 (§131), e155 (§154), e157 (§156), e160 (§159), e164 (§163), e167 (§166). Two of them now have an empty Gospel list where Robertson printed only the shared verse: §34 Mark and §86 Luke. Summary: **15 Gospel verses reassigned, 2 gaps filled.** `otherRefs` are kept exactly as printed.

## 5. Textual notes (`textualNotes`)

17 ranges, 35 verses. They are covered like any other verse; the coverage report lists them as "expected variations".

### 5.1 `omitted-in-some` (11 verses)

Robertson's front matter lists them: *"The verses that are omitted in the Canterbury Revision do not appear in this Harmony."* The bundled BSB has no text for exactly these 11 verses (`absent` in `data/texts/bsb/*.json`). The two sources agree.

| Verse | Event | BSB | RV1909 | ESV, NASB, NIV, LBLA/NBLA (API) | Catalan (Prat 1832, BEC, BCI) |
|---|---|---|---|---|---|
| Matt 17:21 | e087 (§87) | absent | present | not confirmed | not confirmed |
| Matt 18:11 | e091 (§91) | absent | present | not confirmed | not confirmed |
| Matt 23:14 | e138 (§137) | absent | present | not confirmed | not confirmed |
| Mark 7:16 | e077 (§77) | absent | present | not confirmed | not confirmed |
| Mark 9:44 | e091 (§91) | absent | present | not confirmed | not confirmed |
| Mark 9:46 | e091 (§91) | absent | present | not confirmed | not confirmed |
| Mark 11:26 | e132 (§131) | absent | present | not confirmed | not confirmed |
| Mark 15:28 | e165 (§164) | absent | present | not confirmed | not confirmed |
| Luke 17:36 | e120 (§120) | absent | present | not confirmed | not confirmed |
| Luke 23:17 | e162 (§161) | absent | present | not confirmed | not confirmed |
| John 5:4 | e049 (§49) | absent | present | not confirmed | not confirmed |

**Each verse must be confirmed against every translation the app offers.** The two bundled texts were checked: BSB absent, RV1909 present (its `absent` lists are empty). The API translations could not be checked offline and are marked "not confirmed". The Catalan texts are unavailable or awaiting a licence, so they are not confirmed either. The reader must treat a missing verse in any of them as expected, not as an error.

### 5.2 `bracketed` (2 passages, 24 verses)

| Passage | Events |
|---|---|
| John 7:53-8:11 | e097 (§97) |
| Mark 16:9-20 | e174 (§173) 16:9-11 · e177 (§176) 16:12-13 · e179 (§178) 16:14 · e182 (§181) 16:15-18 · e185 (§184) 16:19-20 |

The kind follows the brief: these are the passages many modern translations print in brackets or with a note. Robertson prints both passages in full. He sets John 7:53-8:11 in square brackets with a footnote (†) on its textual standing; Mark 16:9-20 is not bracketed but carries a footnote on its textual standing. The bundled BSB prints both without square brackets. It adds a footnote on the manuscripts at Mark 16:8 and at John 7:52. **Confirm how each translation marks them.**

### 5.3 Not marked (for the reviewer)

These passages are absent or doubtful in some manuscripts. Robertson prints them as ordinary text and the BSB has their text, so they carry no `textualNotes` entry: Matt 12:47, Matt 16:2b-3, Matt 21:44, Luke 22:19b-20, Luke 22:43-44, Luke 23:34a, Luke 24:12, Luke 24:40, John 5:3b. Several of them are half-verses, and the schema has whole verses only. If the app should flag them, add entries and update this list.

## 6. Places

### 6.1 Rules

- **`placeId`** is set when Robertson's title, his place line under the heading ("R line") or the Gospel text names a place for the event itself. A place named only as a destination is not used (e.g. §73, Bethsaida in Mark 6:45). **Region-only events** (35) have a `region` and `placeId: null`, e.g. Robertson's "Probably in Judea" or "Probably in Perea". **`region: 'none'`, `placeId: null`** (20 events) when nothing is named: §1–3, 20, 22, 23, 45, 48, 51, 53, 63, 68, 73, 91–93, 110, 121, 123, 182.
- **"Carried forward"** (weaker basis) is used where a run of sections stays in one place and only some of them name it: §83, §84, §86 (Caesarea Philippi, §82–§87); §133 (temple court, from §132); §145–§148 (the meal, from §144); §165–§166 (the cross); §168, §170 (the tomb). These are marked as carried forward in the table in section 7.
- **Regions:** Bethany beyond the Jordan is `perea`. The Gerasenes (Kursi) are `decapolis` (Mark 5:20). Bethsaida-Julias is in Philip's tetrarchy, so its region is `caesarea-philippi`, which REGIONS names "Caesarea Philippi and Philip's tetrarchy". Egypt (§15) is outside the map, so the event is placed at Bethlehem, where it begins. §120 is `samaria`: Robertson's line reads "In Samaria or Galilee", and Samaria is named first and is on the route (Luke 17:11).

### 6.2 PLACES (25)

| id | Name | Region | lat, lon | Identification and uncertainty |
|---|---|---|---|---|
| jerusalem | Jerusalem | judea | 31.7781, 35.2358 | Temple Mount. |
| bethlehem | Bethlehem | judea | 31.7044, 35.2064 | Church of the Nativity. |
| judean-hill-country | Hill country of Judea | judea | 31.7686, 35.1625 | **Approximate.** A region, plotted at Ein Karem, the traditional home of Zechariah. |
| judean-wilderness | Wilderness of Judea | judea | 31.7, 35.3 | **Approximate.** A region; the point lies west of the Dead Sea. |
| bethany-beyond-jordan | Bethany beyond the Jordan | perea | 31.8372, 35.5503 | Al-Maghtas (Wadi el-Kharrar). **Uncertain:** the site of John 1:28 is disputed, and some place it in Batanea. |
| nazareth | Nazareth | galilee | 32.7019, 35.3033 | |
| cana | Cana in Galilee | galilee | 32.8214, 35.3033 | Khirbet Qana. **Uncertain:** the traditional alternative is Kafr Kanna (32.75, 35.35). |
| capernaum | Capernaum | galilee | 32.8811, 35.575 | Tell Hum. |
| nain | Nain | galilee | 32.6306, 35.35 | Nein. |
| sea-of-galilee | Sea of Galilee | galilee | 32.8333, 35.5833 | Centre of the lake. |
| gennesaret | Gennesaret | galilee | 32.8475, 35.5228 | The plain of Ginosar. |
| magadan | Magadan (Dalmanutha) | galilee | 32.825, 35.5156 | Magdala (Migdal). **Uncertain:** Magadan/Dalmanutha are not securely located. |
| tiberias | Tiberias | galilee | 32.7944, 35.5333 | Herod Antipas' capital (§71). |
| jacobs-well | Jacob's well, Sychar | samaria | 32.2094, 35.285 | Bir Ya'qub, Nablus. |
| gerasenes | Country of the Gerasenes | decapolis | 32.8261, 35.6504 | Kursi, on the east shore. **Uncertain:** the manuscripts read Gerasenes, Gadarenes or Gergesenes. |
| tyre | Tyre | phoenicia | 33.2708, 35.1961 | |
| bethsaida | Bethsaida (Julias) | caesarea-philippi | 32.9103, 35.6306 | et-Tell. **Uncertain:** el-Araj is the main alternative. |
| caesarea-philippi | Caesarea Philippi | caesarea-philippi | 33.2486, 35.6944 | Banias. |
| bethany | Bethany | judea | 31.77, 35.2644 | al-Eizariya. |
| ephraim | Ephraim | judea | 31.9544, 35.3003 | et-Taiyibeh (Taybeh). **Probable**, not certain. |
| jericho | Jericho | judea | 31.8561, 35.46 | Herodian and modern Jericho. |
| mount-of-olives | Mount of Olives | judea | 31.7783, 35.2439 | Summit. |
| gethsemane | Gethsemane | judea | 31.7794, 35.2402 | Traditional site, Church of All Nations. |
| golgotha | Golgotha | judea | 31.7783, 35.2297 | Church of the Holy Sepulchre. **Uncertain:** the traditional site, which is also used for the tomb (§167–§173). The Garden Tomb is the main alternative. |
| emmaus | Emmaus | judea | 31.84, 35.1369 | al-Qubeiba. **Uncertain:** the alternatives are Emmaus Nicopolis (31.8392, 34.9894), Motza (31.7939, 35.1683) and Abu Ghosh (31.8047, 35.1108). |

Coordinates are rounded public gazetteer values (Wikipedia/GeoHack) for the named site. They are good enough for a regional map, not for surveying.

## 7. Per-event table

How to read the table:
- **Basis**: "title" = Robertson's title; "R line" = his place line under the heading; "text" = the Gospel reference that names the place; "carried forward" = see 6.1.
- **Date**: R = Robertson's own date or day line under the heading; G = his group heading; N = inferred from the neighbouring sections' lines; P = the broad range of the Part (Chief Divisions, p. xi); U = undated.
- A passion day, where set, follows the date code.

| Event | § | placeId | region | Basis for place | Date · passionDay |
|---|---|---|---|---|---|
| e001 | §1 | — | none | no place named | U |
| e002 | §2 | — | none | no place named | U |
| e003 | §3 | — | none | no place named | U |
| e004 | §4 | jerusalem | judea | R line "Jerusalem, in the Temple"; text Luke 1:9 (temple) | R |
| e005 | §5 | nazareth | galilee | text Luke 1:26; R line "Nazareth" | R |
| e006 | §6 | judean-hill-country | judea | R line "Hill Country of Judea"; text Luke 1:39 | P |
| e007 | §7 | judean-hill-country | judea | R line "Hill Country of Judea" | P |
| e008 | §8 | judean-hill-country | judea | R line "Hill Country of Judea"; text Luke 1:65 | R |
| e009 | §9 | nazareth | galilee | R line "Nazareth" only (Matthew names no place) | P |
| e010 | §10 | bethlehem | judea | text Luke 2:4; R line "Bethlehem" | R |
| e011 | §11 | bethlehem | judea | R line "Near Bethlehem"; text Luke 2:15 | P |
| e012 | §12 | bethlehem | judea | R line "Bethlehem" only | P |
| e013 | §13 | jerusalem | judea | title (temple); text Luke 2:22 | P |
| e014 | §14 | bethlehem | judea | R line "Jerusalem and Bethlehem"; text Matt 2:1, 2:8 (the visit itself is at Bethlehem) | P |
| e015 | §15 | bethlehem | judea | title (Bethlehem; Egypt is outside the map) | R |
| e016 | §16 | nazareth | galilee | title | R |
| e017 | §17 | nazareth | galilee | title | R |
| e018 | §18 | jerusalem | judea | title | R |
| e019 | §19 | nazareth | galilee | title | R |
| e020 | §20 | — | none | no place for the event (Luke 3:1 names rulers' territories only) | P |
| e021 | §21 | judean-wilderness | judea | text Matt 3:1 (wilderness of Judea) | P |
| e022 | §22 | — | none | no place named | P |
| e023 | §23 | — | none | no place named | P |
| e024 | §24 | bethany-beyond-jordan | perea | title (Jordan); R line "Bethany beyond Jordan" | R |
| e025 | §25 | judean-wilderness | judea | R line "The Wilderness of Judea"; text Matt 4:1 (wilderness) | R |
| e026 | §26 | bethany-beyond-jordan | perea | text John 1:28; R line | P |
| e027 | §27 | bethany-beyond-jordan | perea | R line "At Bethany beyond the Jordan" | P |
| e028 | §28 | bethany-beyond-jordan | perea | R line "At Bethany beyond the Jordan" | P |
| e029 | §29 | cana | galilee | text John 2:1; R line "At Cana in Galilee" | P |
| e030 | §30 | capernaum | galilee | title; text John 2:12 | P |
| e031 | §31 | jerusalem | judea | title (temple); text John 2:13 | R |
| e032 | §32 | jerusalem | judea | text John 2:23; R line "At Jerusalem during the Passover" | R |
| e033 | §33 | — | judea | text John 3:22 (Judean countryside; Aenon, 3:23, is John's site, location uncertain) | P |
| e034 | §34 | — | judea | title (Judea, region only) | P |
| e035 | §35 | jacobs-well | samaria | title | P |
| e036 | §36 | — | galilee | title (Galilee, region only) | P |
| e037 | §37 | — | galilee | title (Galilee, region only) | P |
| e038 | §38 | cana | galilee | title (at Cana) | P |
| e039 | §39 | nazareth | galilee | title | P |
| e040 | §40 | capernaum | galilee | title | P |
| e041 | §41 | sea-of-galilee | galilee | text Matt 4:18; R line "By the Sea of Galilee, near Capernaum" | P |
| e042 | §42 | capernaum | galilee | text Mark 1:21; Luke 4:31 | P |
| e043 | §43 | capernaum | galilee | R line "At Capernaum, in Peter's Home" | P |
| e044 | §44 | — | galilee | title (Galilee, region only) | P |
| e045 | §45 | — | none | no place named | P |
| e046 | §46 | capernaum | galilee | title; text Mark 2:1 | P |
| e047 | §47 | sea-of-galilee | galilee | text Mark 2:13 (beside the sea) | P |
| e048 | §48 | — | none | no place named | P |
| e049 | §49 | jerusalem | judea | title | P |
| e050 | §50 | — | galilee | R line "Probably in Galilee on the Way Back from Jerusalem" (region only) | P |
| e051 | §51 | — | none | no place named ("a synagogue") | P |
| e052 | §52 | sea-of-galilee | galilee | title | P |
| e053 | §53 | — | none | no place named (an unnamed mountain) | P |
| e054 | §54 | — | galilee | R line "A level place on a mountain, not far from Capernaum" (region only) | P |
| e055 | §55 | capernaum | galilee | title | P |
| e056 | §56 | nain | galilee | title | P |
| e057 | §57 | — | galilee | R line "Galilee" (region only) | P |
| e058 | §58 | — | galilee | R line "Galilee" (region only) | P |
| e059 | §59 | — | galilee | R line "Galilee" (region only) | P |
| e060 | §60 | — | galilee | title (Galilee, region only) | P |
| e061 | §61 | — | galilee | R line "Galilee" (region only) | P |
| e062 | §62 | — | galilee | R line "Same day. Galilee" (region only) | R |
| e063 | §63 | — | none | no place named | P |
| e064 | §64 | sea-of-galilee | galilee | R line "Beside the Sea of Galilee"; text Matt 13:1 | R |
| e065 | §65 | sea-of-galilee | galilee | title (the lake) | P |
| e066 | §66 | gerasenes | decapolis | title (Gerasene); text Mark 5:1, 5:20 (Decapolis) | P |
| e067 | §67 | sea-of-galilee | galilee | text Mark 5:21 (beside the sea) | P |
| e068 | §68 | — | none | no place named | P |
| e069 | §69 | nazareth | galilee | title | P |
| e070 | §70 | — | galilee | title (Galilee, region only) | P |
| e071 | §71 | tiberias | galilee | title (Tiberias; Machærus is the earlier scene) | P |
| e072 | §72 | bethsaida | caesarea-philippi | title (beyond the lake); text Luke 9:10 (Bethsaida) | P |
| e073 | §73 | — | none | no place named for the event (Mark 6:45 names Bethsaida only as the disciples' destination) | P |
| e074 | §74 | sea-of-galilee | galilee | title (at sea) | P |
| e075 | §75 | gennesaret | galilee | title | P |
| e076 | §76 | capernaum | galilee | R line "in the Synagogue in Capernaum"; text John 6:24, 6:59 | R |
| e077 | §77 | capernaum | galilee | R line "Probably in Capernaum" | P |
| e078 | §78 | tyre | phoenicia | title (region of Tyre and Sidon) | P |
| e079 | §79 | — | decapolis | title; text Mark 7:31 (Decapolis, region only) | P |
| e080 | §80 | magadan | galilee | title | P |
| e081 | §81 | bethsaida | caesarea-philippi | title | P |
| e082 | §82 | caesarea-philippi | caesarea-philippi | title | P |
| e083 | §83 | caesarea-philippi | caesarea-philippi | carried forward: Robertson places §82-§87 near Cæsarea Philippi (titles §82, §85; R line §87) | P |
| e084 | §84 | caesarea-philippi | caesarea-philippi | carried forward (§82-§87, as §83) | P |
| e085 | §85 | caesarea-philippi | caesarea-philippi | title (near Cæsarea Philippi) | P |
| e086 | §86 | caesarea-philippi | caesarea-philippi | carried forward (§82-§87, as §83) | P |
| e087 | §87 | caesarea-philippi | caesarea-philippi | R line "In the region of Caesarea Philippi" | P |
| e088 | §88 | — | galilee | title (Galilee, region only) | P |
| e089 | §89 | capernaum | galilee | R line "Capernaum"; text Matt 17:24 | P |
| e090 | §90 | capernaum | galilee | text Mark 9:33 | P |
| e091 | §91 | — | none | no place named | P |
| e092 | §92 | — | none | no place named | P |
| e093 | §93 | — | none | no place named | P |
| e094 | §94 | — | galilee | text John 7:9 (he stays in Galilee; region only) | P |
| e095 | §95 | — | samaria | title (through Samaria, region only) | P |
| e096 | §96 | jerusalem | judea | text John 7:14 (temple), 7:25 | P |
| e097 | §97 | jerusalem | judea | text John 8:2 (temple) | P |
| e098 | §98 | jerusalem | judea | title (in the temple); text John 8:20 | P |
| e099 | §99 | jerusalem | judea | R line "Jerusalem, probably in the Temple"; text John 8:59 | P |
| e100 | §100 | jerusalem | judea | R line "Jerusalem"; text John 9:7 (Siloam) | P |
| e101 | §101 | jerusalem | judea | R line "Jerusalem" | P |
| e102 | §102 | — | judea | R line "Probably in Judea" (region only) | P |
| e103 | §103 | — | judea | R line "Probably in Judea" (region only) | P |
| e104 | §104 | bethany | judea | R line "Bethany, near Jerusalem" (Luke names only "a village") | P |
| e105 | §105 | — | judea | R line "Probably in Judea" (region only) | P |
| e106 | §106 | — | judea | R line "Probably in Judea" (region only) | P |
| e107 | §107 | — | judea | R line "Probably in Judea" (region only) | P |
| e108 | §108 | — | judea | R line "Probably in Judea" (region only) | P |
| e109 | §109 | — | judea | R line "Probably in Judea" (region only) | P |
| e110 | §110 | — | none | no place named ("one of the synagogues") | P |
| e111 | §111 | jerusalem | judea | text John 10:22-23; R line "Jerusalem" | P |
| e112 | §112 | bethany-beyond-jordan | perea | title; R line "Perea" | P |
| e113 | §113 | — | perea | title (Perea, region only) | P |
| e114 | §114 | — | perea | R line "Probably in Perea" (region only) | P |
| e115 | §115 | — | perea | R line "Probably in Perea" (region only) | P |
| e116 | §116 | — | perea | R line "Probably in Perea" (region only) | P |
| e117 | §117 | — | perea | R line "Probably in Perea" (region only) | P |
| e118 | §118 | bethany | judea | text John 11:1, 11:18; R line "From Perea to Bethany near Jerusalem" | P |
| e119 | §119 | ephraim | judea | text John 11:54; R line "Jerusalem and Ephraim in Judea" | P |
| e120 | §120 | — | samaria | title; R line "In Samaria or Galilee" (region only; Samaria chosen as named first) | P |
| e121 | §121 | — | none | no place named | P |
| e122 | §122 | — | perea | title; R line "Perea" (region only) | P |
| e123 | §123 | — | none | no place named | P |
| e124 | §124 | — | perea | R line "In Perea" (region only) | P |
| e125 | §125 | — | perea | R line "Probably in Perea" (region only) | P |
| e126 | §126 | jericho | judea | text Matt 20:29; Mark 10:46; Luke 18:35 | P |
| e127 | §127 | jericho | judea | R line "Jericho"; text Luke 19:1 | P |
| e128 | §128a | bethany | judea | title | R |
| e129 | §128b | jerusalem | judea | title | R · sun1 |
| e130 | §129 | jerusalem | judea | title (temple); R line "Bethany and Jerusalem" | R · mon |
| e131 | §130 | jerusalem | judea | R line "Jerusalem (Monday)" | R · mon |
| e132 | §131 | mount-of-olives | judea | R line "On the way from Bethany to Jerusalem"; text Luke 21:37 (Mount of Olives) | R · tue |
| e133 | §132 | jerusalem | judea | R line "In the court of the Temple"; text Matt 21:23; Mark 11:27 | G · tue |
| e134 | §133 | jerusalem | judea | R line carried forward from §132 ("In the court of the Temple") | G · tue |
| e135 | §134 | jerusalem | judea | R line "In the Court of the Temple" | G · tue |
| e136 | §135 | jerusalem | judea | R line "In the Court of the Temple" | R · tue |
| e137 | §136 | jerusalem | judea | text Mark 12:35 (temple) | G · tue |
| e138 | §137 | jerusalem | judea | R line "In the Court of the Temple" | R · tue |
| e139 | §138 | jerusalem | judea | title (in the temple) | R · tue |
| e140 | §139 | mount-of-olives | judea | title | R · tue |
| e141 | §140 | bethany | judea | R line "Probably at Bethany" | R · tue |
| e142 | §141 | bethany | judea | title; text Matt 26:6; R line "At Bethany" | R · tue |
| e143 | §142 | jerusalem | judea | R line "Tuesday Night in Jerusalem" | R · tue |
| e144 | §143 | jerusalem | judea | R line "Jerusalem, Thursday afternoon" | R · thu |
| e145 | §144 | jerusalem | judea | R line "Jerusalem, Thursday evening" | R · thu |
| e146 | §145 | jerusalem | judea | title (the paschal meal); R line carried forward from §144 | R · thu |
| e147 | §146 | jerusalem | judea | title (the paschal meal); R line carried forward from §144 | R ("Thursday evening (Jewish Friday)") · thu |
| e148 | §147 | jerusalem | judea | R line carried forward from §144 (still at the meal) | N · thu |
| e149 | §148 | jerusalem | judea | R line carried forward from §144 (still at the meal) | N · thu |
| e150 | §149 | jerusalem | judea | title (upper room); R line "Jerusalem" | N · thu |
| e151 | §150 | jerusalem | judea | R line "Possibly on the Street" (in Jerusalem) | N · thu |
| e152 | §151 | gethsemane | judea | R line "Possibly near Gethsemane" | N · thu |
| e153 | §152 | gethsemane | judea | title; text Matt 26:36; Mark 14:32 | R · thu |
| e154 | §153 | gethsemane | judea | R line "Garden of Gethsemane" | R · fri |
| e155 | §154 | jerusalem | judea | text John 18:15 (the high priest's courtyard, Jerusalem) | R · fri |
| e156 | §155 | jerusalem | judea | R line "Residence of the High-priest Caiaphas" | R · fri |
| e157 | §156 | jerusalem | judea | R line "Court of the High-priest's Residence" | R · fri |
| e158 | §157 | jerusalem | judea | text Luke 22:66 (the council); R line carried forward from §155 | R · fri |
| e159 | §158 | jerusalem | judea | R line "In the Temple and in a place without the walls of Jerusalem"; text Matt 27:5 | R · fri |
| e160 | §159 | jerusalem | judea | R line "Jerusalem"; text John 18:28 (Praetorium) | R · fri |
| e161 | §160 | jerusalem | judea | R line "Jerusalem"; text Luke 23:7 | R · fri |
| e162 | §161 | jerusalem | judea | text John 19:9, 19:13 (Praetorium, Gabbatha) | R · fri |
| e163 | §162 | jerusalem | judea | text Matt 27:27 (Praetorium) | R · fri |
| e164 | §163 | golgotha | judea | title; text Matt 27:33; Mark 15:22; John 19:17 | R · fri |
| e165 | §164 | golgotha | judea | text Luke 23:33 (the Skull) | R · fri |
| e166 | §165 | golgotha | judea | carried forward from §163-§164 (on the cross) | R · fri |
| e167 | §166 | golgotha | judea | carried forward from §163-§165 (at the cross) | N · fri |
| e168 | §167 | golgotha | judea | text John 19:41 (a garden at the place of crucifixion) | R · fri |
| e169 | §168 | golgotha | judea | title (the tomb of §167) | R · sat |
| e170 | §169 | golgotha | judea | R line "Golgotha and Bethany" | R · sat |
| e171 | §170 | golgotha | judea | the tomb (Matt 28:2); R line of §169/§171 "Golgotha" | R · sun2 |
| e172 | §171 | golgotha | judea | R line "Golgotha" | R · sun2 |
| e173 | §172 | golgotha | judea | title (the empty tomb) | N · sun2 |
| e174 | §173 | golgotha | judea | text John 20:11 (at the tomb); R line "Jerusalem" | R · sun2 |
| e175 | §174 | jerusalem | judea | R line "Jerusalem" | R · sun2 |
| e176 | §175 | jerusalem | judea | text Matt 28:11 (the city) | N · sun2 |
| e177 | §176 | emmaus | judea | title; text Luke 24:13 | R · sun2 |
| e178 | §177 | jerusalem | judea | text Luke 24:33; R line "Jerusalem" | R · sun2 |
| e179 | §178 | jerusalem | judea | R line "Jerusalem" | R · sun2 |
| e180 | §179 | jerusalem | judea | R line "Jerusalem" | R |
| e181 | §180 | sea-of-galilee | galilee | title; text John 21:1 | R |
| e182 | §181 | — | galilee | title (Galilee; the mountain is unnamed) | P |
| e183 | §182 | — | none | no place named | P |
| e184 | §183 | jerusalem | judea | R line "Jerusalem"; text Luke 24:47 | P |
| e185 | §184 | mount-of-olives | judea | R line "On Olivet between Jerusalem and Bethany"; text Luke 24:50 | R |

## 8. Date labels and passion days

### 8.1 `dateLabel`

- **Broad labels (P)** come from Robertson's Chief Divisions (pp. xi–xii):
  - Part IV: "c. 7 BC – AD 7"
  - Part V: "c. AD 25"
  - Part VI: "c. AD 26–27"
  - Part VII: "c. AD 27–29"
  - Part VIII: "c. AD 29 (Passover to Tabernacles)"
  - Part IX: "c. AD 29 (Tabernacles to Dedication)"
  - Part X: "c. AD 29–30 (Dedication to the last journey)"
  - Parts I–III: "Undated" (U).
- **Robertson's own lines (R)** replace the Part range where the OCR has them:
  - §4 c. 7 BC
  - §5 c. 7 or 6 BC
  - §8 7 or 6 BC
  - §10 c. 6 or 5 BC
  - §15 c. 5 BC
  - §16 c. 4 BC
  - §17 c. 4 BC – AD 7
  - §18 c. AD 7 or 8
  - §19 c. AD 7–26 (or 6–25)
  - §24, §25 c. AD 26
  - §31 Passover, c. AD 27
  - §32 during the Passover, c. AD 27
  - §62, §64 and §66 "the same day as §61" (§66: his line "Same day", after the night crossing of §65)
  - §76 "the day after the feeding of the five thousand"
- **Passion Week (Parts XI–XIII)**: Robertson's day and hour lines (R), his group headings (G), or the neighbouring sections' lines (N). Labels read "<day/time>, Passion Week (AD 30 or 29)", after Robertson's "A.D. 30 or 29". §128a reads "Friday afternoon before the Passover (AD 30 or 29)".
- **Part XIV**: the day lines for §169–§179. §180 has "within the forty days" from his footnote (R; a footnote, not a heading line). §181–§183 use the Part's forty days (P). §184 is "At the end of the forty days".

### 8.2 `passionDay`

| Day | Sections | Basis |
|---|---|---|
| — | §128a | Robertson: Friday before the Passover. This is before the week's first day, so `null`. |
| `sun1` | §128b | Robertson: Sunday. |
| `mon` | §129–§130 | Robertson: Monday. |
| `tue` | §131–§142 | Robertson: Tuesday. This includes "Tuesday evening (Jewish Wednesday)" for §140–§141 and Tuesday night for §142. |
| `wed` | none | Robertson: "Wednesday (A Day of Rest)". No section is dated Wednesday. |
| `thu` | §143–§152 | Robertson: Thursday afternoon, Thursday evening (§144–§145), late Thursday night (§152); §146–§151 by continuity (N). |
| `fri` | §153–§167 | Robertson dates the arrest "Friday, long before dawn" (§153); hour lines run through §167 "before 6 p.m.". |
| `sat` | §168–§169 | §168 runs from Friday afternoon to Saturday afternoon. It is given `sat` because it tells of the guard set on the next day and the women resting on the Sabbath (Matt 27:62-66; Luke 23:56). §169: late Saturday afternoon and evening. |
| `sun2` | §170–§178 | Robertson: Sunday (resurrection day), before sunrise to evening. |
| — | §179–§184 | After the week (the next Sunday, the forty days). |

## 9. Disputed placements

15 events have `disputed: true` and a `disputedNote` {en, ca, es}. Each note names the alternate placements; Aland numbering is not used. The notes are AI drafts. `data/disputed-review-seed.csv` gives each one a review-gate row (`disputed:<id>,disputed,<id>,needs-review,,,`) so that the review gate hides the note until a person approves it.

| Event | § | Subject | Alternatives named |
|---|---|---|---|
| e031 | §31 | First cleansing of the temple (John 2) | One cleansing, at the start of the ministry or in Passion Week |
| e039 | §39 | First rejection at Nazareth (Luke 4:16-30) | One visit with §69, placed early (Luke) or late (Matthew, Mark) |
| e049 | §49 | The unnamed feast of John 5:1 | Passover (Robertson: most satisfactory, not conclusive); Dedication, Tabernacles, Purim, Pentecost (three Passovers, or four with an unnamed one) |
| e054 | §54 | Sermon on the Mount / Plain | Two separate sermons; Matthew's as a collection |
| e067 | §67 | Jairus' daughter and the woman | Matthew's order, after the question on fasting (Broadus) |
| e069 | §69 | Last visit to Nazareth (Matt 13:54-58, Mark 6:1-6) | One visit with §39 (his §69 footnote argues against) |
| e095 | §95 | Luke 9:51–18:14 | The final journey, the Dedication journey, or not chronological |
| e106 | §106 | Second Beelzebub accusation | One accusation, placed in Galilee (§61) |
| e130 | §129 | Second cleansing of the temple | One cleansing (see e031) |
| e142 | §141 | Anointing at Bethany | John's order, before the triumphal entry |
| e149 | §148 | Institution of the Supper | Luke's order, before the betrayer is named; was Judas present? |
| e174 | §173 | Order of the resurrection appearances | Mary Magdalene and the women as one event, or the women first |
| e175 | §174 | Appearance to the other women | Identified with §173, or before §172 |
| e182 | §181 | Mountain in Galilee / the five hundred / Mark's commission | Separate appearances; Mark 16:15-18 with §178 |
| e184 | §183 | Luke 24:44-49 | A continuation of Easter evening (§178) |

The four placements the brief requires are e031/e130 (temple cleansing), e054 (Sermon on the Mount versus Plain) and e174/e175 (order of the resurrection appearances). The others are placements Robertson notes as contested: e039/e069 (his §69 footnote), e049 (Note 7), e067, e095, e106, e142, e149 and e182. e184 is flagged on another basis: Robertson gives §183 no note, and his §178 footnote lists it plainly as the third commission; the flag records the reading of other harmonists that Luke 24:44-49 continues the Easter-evening appearance (§178).

## 10. Spot checks (asserted in `tests/unit/coverage.test.js`)

| Check | Result |
|---|---|
| Feeding of the 5,000 grouped across all four Gospels | §72 (e072): Matthew, Mark, Luke, John |
| Triumphal entry, arrest, crucifixion, empty tomb each across all four | §128b (e129), §153 (e154), §164 (e165), §171 (e172): all four Gospels |
| Baptism before temptation | §24 (e024) comes before §25 (e025) |
| Feeding of the 4,000 separate from the 5,000 | §79 (e079), a separate event with no shared verse |
| Luke 7 anointing separate from the Bethany anointing | §59 (e059) and §141 (e142) are different events |

## 11. Uncertain, needs review

1. **Catalan and Spanish** text throughout `harmony-data.js` needs native-speaker review.
2. **Site identifications** (6.2): Cana, Emmaus, Golgotha/the tomb, Bethany beyond the Jordan, Magadan, Bethsaida, Ephraim, the Gerasenes. The hill country and the wilderness are region points only.
3. **Carried-forward places** (6.1) are inferred, not named in the section itself.
4. **Omitted verses** are not confirmed for the API translations or the Catalan texts (5.1).
5. **Bracketed passages:** Robertson brackets John 7:53-8:11 (with a footnote) but not Mark 16:9-20; the BSB brackets neither (5.2). The half-verse and doubtful passages in 5.3 are not marked.
6. **Passion days:** §128a has none (Friday before the week). Wednesday has no events. §168 is `sat`, although its span begins on Friday afternoon.
7. **§120** region is `samaria`; Robertson allows Samaria or Galilee.
8. **Shared-verse decisions** that rest only on the BSB paragraphing or the main clause, not on Robertson's own printing: Luke 3:23, Mark 3:19, Mark 6:6, Luke 9:36, Luke 9:43, Matt 21:19, John 18:12, Luke 22:54, Mark 15:1, John 19:16, Luke 23:33, Luke 23:45.
