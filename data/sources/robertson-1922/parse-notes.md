# Robertson 1922 harmony: how sections.json was built

Source: A. T. Robertson, *A Harmony of the Gospels for Students of the Life of Christ* (New York: George H. Doran Company, copyright 1922). Archive.org item `harmonyofgospels00robe` (Princeton Theological Seminary Library copy). Bibliographic details and file hashes are in `source.json`. The OCR text in this folder (`robertson-1922-ocr.txt`) is byte-identical to the archive.org `_djvu.txt`.

Only this 1922 text was used. No other harmony or edition was consulted for section numbers, titles or references.

## Result

- **185 entries**: sections 1-184 as printed, with section 128 printed in two parts, **128a** and **128b**.
- **176** entries: table of contents and body agree (`"checks": "agree"`).
- **9** entries: table of contents and body disagree: §19, §20, §32, §54, §72, §117, §139, §148, §150 (details below).
- **UNCERTAIN: none.** Every section's references could be fixed from the printed body, so no entry is marked UNCERTAIN.

## Method

1. **Table of contents.** The "Analytical Outline of the Harmony" (pp. xiii-xxxi) was parsed from the OCR (`parse_outline.js`). Each of its 19 pages was then compared by eye with the archive.org page image (BookReader page images n20-n38, viewed in the browser; no images were saved). Every page number in the outline was transcribed from the images into a table, and the build stops if the OCR page differs from the image page without a logged fix.
2. **Body.** Every section heading in the body (pp. 1-251) was located in the OCR (`parse_body.js`), and the Gospel column headers printed under each heading (e.g. "Mark 1:9-11", repeated at the top of each continuation page) were collected for that section.
3. **Cross-check.** For each section the outline references were compared with the body column headers (`build_sections.js`). The comparison merges adjacent verses ("Luke 3:19, 20" = "3:19-20") and accepts continuation-page headers that are a subset of the section's range. 29 sections did not match automatically; each was checked by hand in the OCR and, where needed, on the page images (body pp. 87, 88, 190, 196, 200). 20 of the 29 turned out to agree (OCR splitting, misplaced or garbled headers, footnote cross-references picked up by the filter, whole-chapter references). The other 9 are real disagreements and are listed below.
4. **Where they disagree**, the reading shown by the body's verse layout was used: the column header plus the verse numbers actually printed in the column, checked against the neighbouring sections.

Scripts (Node, outside the repo): `C:\GospelHarmony\downloads\robertson-work\` - `parse_outline.js`, `parse_body.js`, `refparse.js`, `build_sections.js`. Run order: `node parse_outline.js <ocr> outline_raw.json`, `node parse_body.js <ocr> body_raw.json`, `node build_sections.js <ocr> sections.json`.

## Field conventions

- `section`: a number, except the two entries printed "128 a" and "128 b", which are the strings `"128a"` and `"128b"`.
- `part`: the part heading as printed in the outline (e.g. "PART VII: THE GREAT GALILEAN MINISTRY"). Line-break hyphens are joined.
- `title`: the outline's title. The outline sets titles in small capitals, and the OCR returned many of those as lower case, so all titles are given in upper case. Line-break hyphens are joined (none of the line-end hyphens in the titles is a real compound). Dot leaders and the page number are removed. Character misreads are fixed and logged in `ocrFixes`.
- `page`: the page number printed in the outline. §128b has no page in the outline, so its 152 is the body page where the §128b heading stands (the same page as §128a). This is noted in that entry's `note`.
- `refs`: `chapter:verse`, `chapter:verse-verse` or `chapter:verse-chapter:verse`, whole verses only, one array item per printed range, in the order the outline prints them (e.g. §129 Matt `["21:18-19", "21:12-13"]`).
- `otherRefs`: Robertson also prints parallel columns from Acts and 1 Corinthians. These are kept as `"Acts 1:18-19"` / `"1 Cor 11:23-26"` in `otherRefs`: §148, §158, §177, §179, §181, §182, §183, §184. §182 has no Gospel reference at all (1 Cor 15:7 only).
- `halfVerseNotes`: always empty. Neither the outline nor the body column headers use "a"/"b" half-verse letters. Robertson does give some verses to two adjacent sections without marking halves (list below).
- `tocLine`: the raw OCR lines of the outline entry (for §54 and §64 these include the sub-entries).
- `bodyHeadingLine`: the raw OCR heading lines from the body, then `[column headers]` with the column-header OCR lines found for the section, plus any header read by hand.
- `note` (only where present): how a whole-chapter reference was turned into verses, or the §128b page source.

### Whole-chapter references

The outline gives some references as whole chapters. These were turned into verse ranges using the verse numbers printed in the body, not from outside knowledge:

| Section | Outline | Body header | Verse numbers printed in the body | refs |
|---|---|---|---|---|
| §54 | Matt. 5-7 | Matt. sub-headers ending "7:13 to 8:1" | 5:1 to 8:1 | Matt 5:1-8:1 (disagreement, see below) |
| §108 | Luke 12. | Luke 12 | 1-59 | Luke 12:1-59 |
| §139 | Matt. 24: 25 | Matt. 24 and 25 | 24:1-51, 25:1-46 | Matt 24:1-25:46 (disagreement) |
| §149 | John 14. | John 14 | 1-31 | John 14:1-31 |
| §150 | John 15: 16. | John 15 and 16 | 15:1-27, 16:1-33 | John 15:1-16:33 (disagreement) |
| §151 | John 17. | John 17 | 1-26 | John 17:1-26 |
| §180 | John 21. | John 21 | 1-25 | John 21:1-25 |

## Disagreements between table of contents and body (9)

Each outline reading below was confirmed on the page image, so these are misprints in the 1922 outline (or, for §148, in the body header), not OCR errors.

1. **§19** - outline "Luke 2: 51."; body header "Luke 2:51-52", and both verses are printed under §19 (§18 ends at 2:50; no other section has 2:52). **Used Luke 2:51-52.**
2. **§20** - outline "Luke 2: 1-2"; body header "Luke 3:1-2", and the column prints Luke 3:1-2 (Luke 2:1-7 is §10). **Used Luke 3:1-2.** Mark 1:1 agrees.
3. **§32** - outline "John 2: 23; 3: 21." (a semicolon, so two single verses); body header "John 2:23 to 3:21", printed as one continuous passage (§31 ends at 2:22, §33 starts at 3:22). **Used John 2:23-3:21.**
4. **§54** - outline headline "Matt. 5-7"; the outline's own sub-entry (8) and the body read "Matt. 7:13 to 8:1". **Used Matt 5:1-8:1.** Luke 6:17-49 agrees (the body prints Luke 6:31 out of order, beside Matt 7:12; it is inside 6:17-49).
5. **§72** - outline "John 6: 1-14"; body header "John 6:1-13" on every page of §72, and the John column ends at verse 13 (page image p. 88); 6:14 starts §73 in both outline and body. **Used John 6:1-13.**
6. **§117** - outline "Luke 16: 1, 17: 10." (a comma, so two single verses); body header "Luke 16:1-17:10", printed as one continuous passage (§116 ends at 15:32, §120 starts at 17:11). **Used Luke 16:1-17:10.**
7. **§139** - outline "Matt. 24: 25" (reads as one verse); body header "Matt. 24 and 25" (later pages "Matt. chap. 25"), with 24:1-51 and 25:1-46 printed. **Used Matt 24:1-25:46.**
8. **§148** - outline "1 Cor. 11: 23-26"; the body column header is misprinted "1 Cor.* 11-23:26" (page image p. 196), and the column prints verses 23-26. **Used 1 Cor 11:23-26** (outline reading, confirmed by the verse layout).
9. **§150** - outline "John 15: 16." (reads as one verse); body header "John 15 and 16", with 15:1-27 and 16:1-33 printed (end checked on page image p. 200). **Used John 15:1-16:33.**

## Mismatches that turned out to agree (20)

§22, §30, §34, §55, §64, §73, §108, §129, §131, §143, §144, §149, §151, §152, §156, §158, §169, §176, §180, §184:

- Adjacent verses written differently (5): §34 (Luke 3:19, 20), §131 (Luke 21:37, 38), §158 (Acts 1:18, 19), §176 (Mark 16:12, 13), §184 (Mark 16:19, 20).
- Sub-headed section (1): §64 (the body's sub-headers add up to the outline's Mark 4:1-34; Matt 13:1-53; Luke 8:4-18).
- Continuation-page headers inside the section's range (1): §22 (OCR "Matt. 3:10-10", "Luke 3:9-14").
- Footnote cross-reference picked up by the header filter (1): §30. Similar footnote or in-text references were also ignored in §54, §85 and §155.
- Header the OCR placed out of order (2): "Mark 14:17" is printed under the §144 heading (page image p. 190), but the OCR put it before the heading, inside §143. So §143 showed an extra header and §144 a missing one.
- Headers the OCR split over lines (3): §129 (Matt 21:18, 19, / 12, 13), §152 (Matt 26:30, / 36-46), §156 (Mark 14:54, 66-72; Matt 26:58, 69-75; John 18:15-18, 25-27).
- OCR-damaged outline references (2): §55, §73 (fixes listed below).
- Whole chapters (4): §108, §149, §151, §180 (table above).
- Printed punctuation slip in the outline, with no other possible reading (1): §169 "Mark 16: 1: Matt. 28: 1." (a colon where a semicolon belongs), parsed as Mark 16:1; Matt 28:1. §129 has a similar slip ("Luke 19:. 45-48", parsed as Luke 19:45-48). Both are confirmed on the page images.

## OCR fixes (all checked against the page images)

References:
- §20: OCR 'Markl: 1' -> 'Mark 1: 1'
- §55: OCR 'Matt. 8: 5^-13' -> 'Matt. 8: 5-13'
- §73: OCR 'Mark 6: 45^6' -> 'Mark 6: 45-46'

Page numbers:
- §20, §21: the OCR separated the page number from the entry (bare "15" lines follow §21); the page image shows 15 for both
- §92: OCR 'Ill' -> 111
- §119: OCR '239' -> 139

Section numbers and margin marks (the scanned copy has handwritten marks in the outline margin):
- §24: ignored 'I V' before '24:'
- §31: ignored '^ >^' before '31:'
- §111: OCR 'Ill:' -> '111:'
- §117: OCR 'Jb 11^:' -> '117:'

Titles:
- §4: 'BIRTH OP THE' -> 'BIRTH OF THE'
- §7: 'MAGNIFICAT OP MARY' -> 'MAGNIFICAT OF MARY'
- §47: '(LEVL)' (OCR 'LEVl') -> '(LEVI)'
- §58: 'OPPORTUNITY, THE CLAIMS' -> 'OPPORTUNITY. THE CLAIMS'; 'OP CHRIST' -> 'OF CHRIST'
- §71: 'MACHYERUS' (OCR 'MACHyERUS') -> 'MACHÆRUS'
- §78: 'SYRO-PH03NICIAN' -> 'SYRO-PHŒNICIAN'
- §79: 'PHOENICIA' -> 'PHŒNICIA'; 'HEALTNG' -> 'HEALING'
- §82: 'CESAREA' -> 'CÆSAREA'
- §85: 'C.ESAREA' -> 'CÆSAREA'
- §114: '§§49' -> '§§ 49'
- §115: '§§70' -> '§§ 70'
- §125: '§§83' -> '§§ 83'
- §126: 'BARTIMIEUS' (OCR 'BARTIMiEUS') -> 'BARTIMÆUS'
- §127: 'ZACCH^EUS' -> 'ZACCHÆUS'
- §133: 'HEROD IANS' -> 'HERODIANS'; 'CAESAR' -> 'CÆSAR'
- §158: 'SUICIDE OP JUDAS' -> 'SUICIDE OF JUDAS'

Part headings (logged on every section of the part):
- Part V (§20-23): OCR 'THE BAPTISTS MIN- ISTRY' -> "THE BAPTIST'S MINISTRY"
- Part XIII (§153-168): OCR 'PART Xin' -> 'PART XIII'

Kept as printed (not OCR errors): §97 title "... BROUGHT TO JESUS FOR. JUDGMENT" (a stray full stop in the 1922 outline); §6 "ELIZABETH" (the outline's spelling; the body heading has "ELISABETH").

## Verses Robertson gives to two adjacent sections

He prints these verses in both sections without "a"/"b" letters. They are kept in both entries as printed:

- Luke 3:23: §3 and §24
- Mark 1:14 and Luke 4:14: §34 and §37
- Luke 4:31: §39 and §42
- Mark 3:19: §53 and §61
- Mark 6:6: §69 and §70
- Luke 9:36: §85 and §86
- Luke 9:43: §87 and §88
- Matt 21:19: §129 and §131
- John 18:12: §153 and §154
- Luke 22:54: §155 and §156
- Mark 15:1: §157 and §159
- John 19:16: §161 and §163
- Luke 23:33: §163 and §164
- Luke 23:45: §165 and §166
- 1 Cor 15:5: §177 and §179

## Not used

- The "Table for Finding Any Passage in the Harmony" (pp. xxxiii ff.) was not parsed. The OCR breaks its columns into single-cell lines, and the outline plus body headers already gave two printed readings for every section.
- The "Chief Divisions" page (p. xi) and the eight "groups" listed at the head of Part VII are headings only, not sections, and are not entries in sections.json.
- The outline's sub-entries for §54 (the Sermon on the Mount, 8 divisions plus "The Place and the Audience") and §64 (the parables, groups 1 and 2) are not separate sections. They appear only in `tocLine`.

## Heading wording: outline vs body (logged after the harmony audit, 2026-12-06)

`robertsonTitle` follows the outline throughout. Where the body heading over the section reads differently (OCR line numbers in `robertson-1922-ocr.txt`):

- §80 (L15459): the body names "THE SADDUCEES".
- §97 (L17512): the body reads "ADULTERESS" with no stray full stop, which confirms the outline's full stop as a misprint.
- §102 (L17919): the body has no "THE".
- §110 (L18566): the body reads "COMP. §§ 49 TO 51 AND 114".
- §181 (L32475): the body reads "ABOVE FIVE HUNDRED"; the outline has "ABOUT".
