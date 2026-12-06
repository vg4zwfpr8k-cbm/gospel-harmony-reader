# Text witness check, 2026-12-06

## Method

- BSB witness: Bible Hub BSB chapter pages (https://biblehub.com/bsb/<book>/<chapter>.htm; Bible Hub co-produces the BSB, and the pages carry the 2016-2025 printing notice). The 47 chapter pages containing the 82 verses were fetched with curl and each verse text compared (case and spelling, punctuation and spacing normalised, including word spacing such as "seacoast"). Not an independent corpus from the bereanbible.com download, since both come from the same publisher.
- RV1909 witness: archive.org scans of printed Spanish Bibles, using the djvu OCR text and, for 31 verses, the page image (BookReader JPG, crops viewed). Primary: **lasantabibliaque00unse_0**, "La Santa Biblia que contiene los sagrados libros del Antiguo y Nuevo Testamento: antigua versión de Cipriano de Valera, cotejada con diversas traducciones y revisada con arreglo á los originales hebreo y griego, con referencias", Madrid: Depósito Central de la Sociedad Bíblica B. y E., 1911 (4o, 1282 leaves). Corroborating second printing: **lasantabibliaque00unse**, same title, Madrid: Depósito Central de la Sociedad Bíblica B. y E., 1914. Item pages: https://archive.org/details/lasantabibliaque00unse_0 and https://archive.org/details/lasantabibliaque00unse. Page URL pattern: https://archive.org/details/<id>/page/n<leaf>.
- Caveat: neither title page prints "1909" or "Revisión de 1909". Identification as the 1909 revision rests on the title wording and on the text: all word-class differences (12 of 12) read in both printings agree with the eBible copy, and no 1865-type text was seen. A third scan (lasantabibliaque00vale, American Bible Society, New York, 1912, "revisada y corregida") was examined and rejected: in the same word-level checks it supported the eBible reading in far fewer verses than the 1911 and 1914 Madrid printings, so it was set aside.
- Printed page numbers are those archive.org lists in page_numbers.json for the leaf; the NT may restart numbering. Scan files and page images are in C:\GospelHarmony\downloads\rv1909-scan\.
- Verse location in OCR was done by word-shingle matching plus a per-hunk edit-distance comparison of the two copies' wording. Findings: the print has inverted exclamation marks (¡) where eBible has them; BibleSuperSearch carries a soft hyphen or nothing there. Enclitic pronouns ("dalo", "oyéndolo", "mirándolos") are printed attached, with the pronoun in italics; BibleSuperSearch's split forms ("da lo") are not in the print. OCR often splits these, so each such verse was settled on the page image.
- "unreadable" = OCR could not settle the verse and the page was not imaged. "neither" = hunks within the verse split between the two copies. Disputed characters are quoted only as a few letters.
- Witness limits: the BSB check supports a copy only as far as Bible Hub's text equals the publisher's; Bible Hub's chapter pages are not the bereanbible.com files.

## Results

### bsb-official-usfm vs bsb-ebible-usfm (71 verses; witness: Bible Hub BSB)

| reference | class | matches | evidence |
|---|---|---|---|
| matt 4:10 | word-changed | official | https://biblehub.com/bsb/matthew/4.htm#10 |
| matt 4:25 | word-added, word-changed | official | https://biblehub.com/bsb/matthew/4.htm#25 |
| matt 8:15 | word-changed | official | https://biblehub.com/bsb/matthew/8.htm#15 |
| matt 8:17 | word-changed | official | https://biblehub.com/bsb/matthew/8.htm#17 |
| matt 9:14 | word-changed | official | https://biblehub.com/bsb/matthew/9.htm#14 |
| matt 9:22 | word-changed | official | https://biblehub.com/bsb/matthew/9.htm#22 |
| matt 10:9 | word-changed | official | https://biblehub.com/bsb/matthew/10.htm#9 |
| matt 12:6 | word-changed | official | https://biblehub.com/bsb/matthew/12.htm#6 |
| matt 13:31 | word-removed | official | https://biblehub.com/bsb/matthew/13.htm#31 |
| matt 14:21 | word-changed | official | https://biblehub.com/bsb/matthew/14.htm#21 |
| matt 14:23 | word-added, word-changed | official | https://biblehub.com/bsb/matthew/14.htm#23 |
| matt 15:38 | word-changed | official | https://biblehub.com/bsb/matthew/15.htm#38 |
| matt 17:26 | word-changed | official | https://biblehub.com/bsb/matthew/17.htm#26 |
| matt 18:24 | word-added, word-removed | official | https://biblehub.com/bsb/matthew/18.htm#24 |
| matt 18:32 | word-changed | official | https://biblehub.com/bsb/matthew/18.htm#32 |
| matt 19:13 | word-added | official | https://biblehub.com/bsb/matthew/19.htm#13 |
| matt 21:32 | word-changed, word-removed | official | https://biblehub.com/bsb/matthew/21.htm#32 |
| matt 23:34 | word-changed | official | https://biblehub.com/bsb/matthew/23.htm#34 |
| matt 24:11 | word-changed | official | https://biblehub.com/bsb/matthew/24.htm#11 |
| matt 24:15 | word-changed | official | https://biblehub.com/bsb/matthew/24.htm#15 |
| matt 24:21 | word-changed | official | https://biblehub.com/bsb/matthew/24.htm#21 |
| matt 24:24 | word-changed | official | https://biblehub.com/bsb/matthew/24.htm#24 |
| matt 25:19 | word-changed | official | https://biblehub.com/bsb/matthew/25.htm#19 |
| matt 25:43 | word-changed | official | https://biblehub.com/bsb/matthew/25.htm#43 |
| matt 26:36 | word-changed | official | https://biblehub.com/bsb/matthew/26.htm#36 |
| matt 27:29 | word-added, word-changed | official | https://biblehub.com/bsb/matthew/27.htm#29 |
| matt 27:38 | word-added | official | https://biblehub.com/bsb/matthew/27.htm#38 |
| mark 1:7 | word-changed | official | https://biblehub.com/bsb/mark/1.htm#7 |
| mark 1:32 | word-changed | official | https://biblehub.com/bsb/mark/1.htm#32 |
| mark 1:35 | word-changed | official | https://biblehub.com/bsb/mark/1.htm#35 |
| mark 8:9 | word-changed | official | https://biblehub.com/bsb/mark/8.htm#9 |
| mark 8:10 | word-removed | official | https://biblehub.com/bsb/mark/8.htm#10 |
| mark 12:9 | word-added | official | https://biblehub.com/bsb/mark/12.htm#9 |
| mark 12:33 | word-changed | official | https://biblehub.com/bsb/mark/12.htm#33 |
| mark 13:19 | word-changed | official | https://biblehub.com/bsb/mark/13.htm#19 |
| mark 13:22 | word-changed | official | https://biblehub.com/bsb/mark/13.htm#22 |
| luke 1:5 | word-changed | official | https://biblehub.com/bsb/luke/1.htm#5 |
| luke 1:22 | word-changed | official | https://biblehub.com/bsb/luke/1.htm#22 |
| luke 2:21 | word-changed | official | https://biblehub.com/bsb/luke/2.htm#21 |
| luke 6:17 | spelling-of-same-word | official | https://biblehub.com/bsb/luke/6.htm#17 |
| luke 6:46 | word-removed | official | https://biblehub.com/bsb/luke/6.htm#46 |
| luke 7:47 | word-added, word-removed | official | https://biblehub.com/bsb/luke/7.htm#47 |
| luke 9:27 | word-changed | official | https://biblehub.com/bsb/luke/9.htm#27 |
| luke 10:33 | word-added, word-changed, word-removed | official | https://biblehub.com/bsb/luke/10.htm#33 |
| luke 11:39 | word-added, word-removed | official | https://biblehub.com/bsb/luke/11.htm#39 |
| luke 11:41 | word-changed | official | https://biblehub.com/bsb/luke/11.htm#41 |
| luke 11:42 | word-removed | official | https://biblehub.com/bsb/luke/11.htm#42 |
| luke 11:43 | word-removed | official | https://biblehub.com/bsb/luke/11.htm#43 |
| luke 11:46 | word-removed | official | https://biblehub.com/bsb/luke/11.htm#46 |
| luke 11:47 | word-removed | official | https://biblehub.com/bsb/luke/11.htm#47 |
| luke 13:2 | word-changed | official | https://biblehub.com/bsb/luke/13.htm#2 |
| luke 14:25 | word-added, word-removed | official | https://biblehub.com/bsb/luke/14.htm#25 |
| luke 15:7 | word-added, word-removed | official | https://biblehub.com/bsb/luke/15.htm#7 |
| luke 18:5 | word-changed | official | https://biblehub.com/bsb/luke/18.htm#5 |
| luke 18:7 | word-changed | official | https://biblehub.com/bsb/luke/18.htm#7 |
| luke 18:11 | word-added | official | https://biblehub.com/bsb/luke/18.htm#11 |
| luke 18:40 | word-changed | official | https://biblehub.com/bsb/luke/18.htm#40 |
| luke 18:43 | word-changed | official | https://biblehub.com/bsb/luke/18.htm#43 |
| luke 20:16 | word-added | official | https://biblehub.com/bsb/luke/20.htm#16 |
| luke 22:8 | word-changed | official | https://biblehub.com/bsb/luke/22.htm#8 |
| luke 22:24 | spelling-of-same-word | official | https://biblehub.com/bsb/luke/22.htm#24 |
| luke 22:31 | word-changed | official | https://biblehub.com/bsb/luke/22.htm#31 |
| luke 22:60 | word-removed | official | https://biblehub.com/bsb/luke/22.htm#60 |
| luke 23:25 | word-removed | official | https://biblehub.com/bsb/luke/23.htm#25 |
| luke 23:26 | word-removed | official | https://biblehub.com/bsb/luke/23.htm#26 |
| luke 24:25 | word-changed | official | https://biblehub.com/bsb/luke/24.htm#25 |
| john 1:9 | word-changed | official | https://biblehub.com/bsb/john/1.htm#9 |
| john 2:4 | word-changed | official | https://biblehub.com/bsb/john/2.htm#4 |
| john 8:35 | word-changed | official | https://biblehub.com/bsb/john/8.htm#35 |
| john 10:33 | word-changed, word-removed | official | https://biblehub.com/bsb/john/10.htm#33 |
| john 12:17 | word-changed, word-removed | official | https://biblehub.com/bsb/john/12.htm#17 |

**Totals (71 verses):** official 71. The witness matched the official copy in every verse (the eBible copy is an older or different BSB text).

### bsb-official-usfm vs bsb-official-txt (11 verses absent from the official USFM; witness: Bible Hub BSB)

| reference | class | matches | evidence |
|---|---|---|---|
| matt 17:21 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/matthew/17.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| matt 18:11 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/matthew/18.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| matt 23:14 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/matthew/23.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| mark 7:16 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/mark/7.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| mark 9:44 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/mark/9.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| mark 9:46 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/mark/9.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| mark 11:26 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/mark/11.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| mark 15:28 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/mark/15.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| luke 17:36 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/luke/17.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| luke 23:17 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/luke/23.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |
| john 5:4 | verse-missing-in-primary | footnote only | https://biblehub.com/bsb/john/5.htm (verse not in the text; its words appear only in the chapter footnotes, marked as included by BYZ/TR or TR/NE texts) |

**Totals (11 verses):** footnote only 11. None is printed in the text or in brackets; Bible Hub lists each only in footnotes, so the official USFM omission agrees with the online BSB, while bsb.txt carries these verses as empty lines.

### rv1909-ebible-usfm vs rv1909-biblesupersearch (120 verses; witness: 1911 Madrid printing, 1914 as check)

| reference | class | matches | evidence |
|---|---|---|---|
| matt 6:19 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n975 (printed p.10), OCR text (lasantabibliaque00unse leaf n641, p.8 agrees) |
| matt 7:22 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n976 (printed p.11), OCR text (lasantabibliaque00unse leaf n642, p.9 agrees) |
| matt 9:12 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n978 (printed p.13), OCR text (lasantabibliaque00unse leaf n664, p.31 agrees) |
| matt 11:21 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n981 (printed p.16), OCR text (lasantabibliaque00unse leaf n646, p.13 agrees) |
| matt 12:2 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n981 (printed p.16), page image viewed |
| matt 12:7 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n982 (printed p.17), OCR text (lasantabibliaque00unse leaf n646, p.13 agrees) |
| matt 12:15 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n982 (printed p.17), OCR text (lasantabibliaque00unse leaf n646, p.13 agrees) |
| matt 12:38 | word-changed | ebible | lasantabibliaque00unse_0 leaf n983 (printed p.18), OCR text read in both printings (1914: lasantabibliaque00unse leaf n647, p.14) |
| matt 14:13 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n985 (printed p.20), OCR text (lasantabibliaque00unse leaf n649, p.16 agrees) |
| matt 17:17 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n989 (printed p.24), OCR text (lasantabibliaque00unse leaf n651, p.18 agrees) |
| matt 18:7 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n989 (printed p.24), OCR text (lasantabibliaque00unse leaf n652, p.19 agrees) |
| matt 19:21 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n991 (printed p.26), page image viewed |
| matt 19:26 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n991 (printed p.26), page image viewed |
| matt 20:20 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n992 (printed p.27), page image viewed |
| matt 20:23 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n992 (printed p.27), page image viewed |
| matt 21:2 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n993 (printed p.28), page image viewed |
| matt 21:9 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n993 (printed p.28), OCR text (lasantabibliaque00unse leaf n654, p.21 agrees) |
| matt 21:15 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n993 (printed p.28), OCR text (lasantabibliaque00unse leaf n654, p.21 agrees) |
| matt 22:30 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n995 (printed p.30), OCR text (lasantabibliaque00unse leaf n656, p.23 agrees) |
| matt 23:3 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n996 (printed p.31), page image viewed |
| matt 23:13 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n996 (printed p.31), OCR text (lasantabibliaque00unse leaf n656, p.23 agrees) |
| matt 23:37 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n997 (printed p.32), page image viewed |
| matt 24:19 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n998 (printed p.33), OCR text (lasantabibliaque00unse leaf n657, p.24 agrees) |
| matt 26:24 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1001 (printed p.36), page image viewed |
| matt 26:59 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1002 (printed p.37), OCR text (lasantabibliaque00unse leaf n660, p.27 agrees) |
| matt 26:64 | word-changed | ebible | lasantabibliaque00unse_0 leaf n1002 (printed p.37), OCR text read in both printings (1914: lasantabibliaque00unse leaf n660, p.27) |
| matt 26:74 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1002 (printed p.37), OCR text (lasantabibliaque00unse leaf n661, p.28 agrees) |
| matt 27:4 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1003 (printed p.38), page image viewed |
| matt 27:24 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1003 (printed p.38), page image viewed |
| matt 27:29 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1003 (printed p.38), OCR text (lasantabibliaque00unse leaf n661, p.28 agrees) |
| matt 27:33 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1004 (printed p.39), OCR text (lasantabibliaque00unse leaf n661, p.28 agrees) |
| matt 27:34 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1004 (printed p.39), page image viewed |
| mark 1:24 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1035 (printed p.70), OCR text (lasantabibliaque00unse leaf n663, p.30 agrees) |
| mark 6:11 | word-changed | ebible | lasantabibliaque00unse_0 leaf n979 (printed p.14), OCR text read in both printings (1914: lasantabibliaque00unse leaf n667, p.34) |
| mark 6:16 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1012 (printed p.47), page image viewed |
| mark 6:29 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1013 (printed p.48), OCR text (lasantabibliaque00unse leaf n668, p.35 agrees) |
| mark 7:7 | spelling-of-same-word | neither | lasantabibliaque00unse_0 leaf n1014 (printed p.49), image: "honran," as eBible; capital "Enseñando" as BibleSuperSearch (mixed) |
| mark 7:10 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1014 (printed p.49), OCR text (lasantabibliaque00unse leaf n669, p.36 agrees) |
| mark 7:11 | word-added | ebible | lasantabibliaque00unse_0 leaf n1014 (printed p.49), OCR text read in both printings (1914: lasantabibliaque00unse leaf n669, p.36) |
| mark 7:17 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1014 (printed p.49), OCR text (lasantabibliaque00unse leaf n669, p.36 agrees) |
| mark 9:19 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n989 (printed p.24); OCR could not settle (scans disagree or hunk not found); not imaged |
| mark 10:23 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1018 (printed p.53), page image viewed |
| mark 10:24 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1018 (printed p.53), OCR text (lasantabibliaque00unse leaf n672, p.39 agrees) |
| mark 10:39 | word-removed | ebible | lasantabibliaque00unse_0 leaf n1019 (printed p.54), page image viewed + OCR |
| mark 11:9 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1020 (printed p.55); OCR could not settle (scans disagree or hunk not found); not imaged |
| mark 11:10 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1020 (printed p.55), OCR text (lasantabibliaque00unse leaf n673, p.40 agrees) |
| mark 13:17 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1023 (printed p.58), OCR text (lasantabibliaque00unse leaf n675, p.42 agrees) |
| mark 13:37 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1023 (printed p.58); OCR could not settle (scans disagree or hunk not found); not imaged |
| mark 14:21 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1024 (printed p.59), OCR text (lasantabibliaque00unse leaf n676, p.43 agrees) |
| mark 14:25 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1024 (printed p.59), OCR text (lasantabibliaque00unse leaf n676, p.43 agrees) |
| mark 15:18 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1026 (printed p.61), OCR text (lasantabibliaque00unse leaf n677, p.44 agrees) |
| mark 15:29 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1027 (printed p.62), OCR text (lasantabibliaque00unse leaf n677, p.44 agrees) |
| luke 1:12 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1028 (printed p.63), page image viewed |
| luke 1:28 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1029 (printed p.64), OCR text (lasantabibliaque00unse leaf n679, p.46 agrees) |
| luke 2:5 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1031 (printed p.66), OCR text (lasantabibliaque00unse leaf n680, p.47 agrees) |
| luke 3:7 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1033 (printed p.68), OCR text (lasantabibliaque00unse leaf n682, p.49 agrees) |
| luke 3:24 | word-removed | ebible | lasantabibliaque00unse_0 leaf n1033 (printed p.68), OCR text read in both printings (1914: lasantabibliaque00unse leaf n682, p.49) |
| luke 3:26 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1033 (printed p.68), OCR text (lasantabibliaque00unse leaf n682, p.49 agrees) |
| luke 3:36 | word-removed | ebible | lasantabibliaque00unse_0 leaf n1034 (printed p.69), OCR text read in both printings (1914: lasantabibliaque00unse leaf n682, p.49) |
| luke 5:26 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1036 (printed p.71), OCR text (lasantabibliaque00unse leaf n684, p.51 agrees) |
| luke 6:9 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1037 (printed p.72), OCR text (lasantabibliaque00unse leaf n685, p.52 agrees) |
| luke 6:24 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1038 (printed p.73), OCR text (lasantabibliaque00unse leaf n685, p.52 agrees) |
| luke 6:25 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1038 (printed p.73), OCR text (lasantabibliaque00unse leaf n685, p.52 agrees) |
| luke 6:42 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1038 (printed p.73); OCR hunks split between the copies (likely OCR artefact); not imaged |
| luke 7:41 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1040 (printed p.75), OCR text (lasantabibliaque00unse leaf n687, p.54 agrees) |
| luke 8:4 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1040 (printed p.75); OCR could not settle (scans disagree or hunk not found); not imaged |
| luke 8:24 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1041 (printed p.76); OCR could not settle (scans disagree or hunk not found); not imaged |
| luke 8:48 | word-removed | ebible | lasantabibliaque00unse_0 leaf n978 (printed p.13), OCR text read in both printings (1914: lasantabibliaque00unse leaf n667, p.34) |
| luke 9:41 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1044 (printed p.79), OCR text (lasantabibliaque00unse leaf n689, p.56 agrees) |
| luke 10:8 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1045 (printed p.80), OCR text (lasantabibliaque00unse leaf n690, p.57 agrees) |
| luke 10:13 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1045 (printed p.80), OCR text (lasantabibliaque00unse leaf n690, p.57 agrees) |
| luke 10:26 | word-changed, word-removed | ebible | lasantabibliaque00unse_0 leaf n1045 (printed p.80), OCR text read in both printings (1914: lasantabibliaque00unse leaf n690, p.57) |
| luke 10:34 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1046 (printed p.81), page image viewed |
| luke 11:3 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1046 (printed p.81), page image viewed |
| luke 11:42 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1048 (printed p.83), OCR text (lasantabibliaque00unse leaf n692, p.59 agrees) |
| luke 11:46 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1048 (printed p.83), OCR text (lasantabibliaque00unse leaf n692, p.59 agrees) |
| luke 11:53 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1048 (printed p.83), page image viewed |
| luke 12:50 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1050 (printed p.85), OCR text (lasantabibliaque00unse leaf n693, p.60 agrees) |
| luke 13:14 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1050 (printed p.85); OCR could not settle (scans disagree or hunk not found); not imaged |
| luke 13:16 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1051 (printed p.86), page image viewed |
| luke 13:19 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1051 (printed p.86), OCR text (lasantabibliaque00unse leaf n694, p.61 agrees) |
| luke 13:34 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1051 (printed p.86); OCR could not settle (scans disagree or hunk not found); not imaged |
| luke 14:23 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1052 (printed p.87), OCR text (lasantabibliaque00unse leaf n695, p.62 agrees) |
| luke 14:32 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1052 (printed p.87), page image viewed |
| luke 15:17 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1053 (printed p.88), OCR text (lasantabibliaque00unse leaf n696, p.63 agrees) |
| luke 15:32 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1053 (printed p.88), page image viewed |
| luke 17:1 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1055 (printed p.90); OCR hunks split between the copies (likely OCR artefact); not imaged |
| luke 18:24 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1057 (printed p.92); OCR could not settle (scans disagree or hunk not found); not imaged |
| luke 19:23 | word-removed | ebible | lasantabibliaque00unse_0 leaf n1058 (printed p.93), OCR text read in both printings (1914: lasantabibliaque00unse leaf n699, p.66) |
| luke 19:38 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1058 (printed p.93), OCR text (lasantabibliaque00unse leaf n699, p.66 agrees) |
| luke 19:42 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1058 (printed p.93), OCR text (lasantabibliaque00unse leaf n699, p.66 agrees) |
| luke 20:16 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1059 (printed p.94), OCR text (lasantabibliaque00unse leaf n700, p.67 agrees) |
| luke 20:31 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1060 (printed p.95), OCR text (lasantabibliaque00unse leaf n700, p.67 agrees) |
| luke 21:23 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1061 (printed p.96), OCR text (lasantabibliaque00unse leaf n657, p.24 agrees) |
| luke 22:22 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1024 (printed p.59), OCR text (lasantabibliaque00unse leaf n702, p.69 agrees) |
| luke 22:67 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1063 (printed p.98), page image viewed |
| luke 23:3 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1064 (printed p.99), OCR text (lasantabibliaque00unse leaf n703, p.70 agrees) |
| luke 24:25 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1066 (printed p.101), OCR text (lasantabibliaque00unse leaf n705, p.72 agrees) |
| john 1:38 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1068 (printed p.103), page image viewed |
| john 2:8 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1069 (printed p.104), OCR text (lasantabibliaque00unse leaf n707, p.74 agrees) |
| john 2:12 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1069 (printed p.104), OCR text (lasantabibliaque00unse leaf n707, p.74 agrees) |
| john 4:11 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1071 (printed p.106), page image viewed |
| john 4:15 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1071 (printed p.106), page image viewed |
| john 4:23 | word-removed | ebible | lasantabibliaque00unse_0 leaf n1071 (printed p.106), OCR text read in both printings (1914: lasantabibliaque00unse leaf n709, p.76) |
| john 6:60 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1076 (printed p.111), page image viewed |
| john 8:39 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1079 (printed p.114), OCR text (lasantabibliaque00unse leaf n714, p.81 agrees) |
| john 8:44 | word-changed | ebible | lasantabibliaque00unse_0 leaf n1079 (printed p.114), OCR text read in both printings (1914: lasantabibliaque00unse leaf n714, p.81); the E/É accent hunk is not legible in OCR and was not imaged |
| john 9:4 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1080 (printed p.115); OCR could not settle (scans disagree or hunk not found); not imaged |
| john 10:24 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1082 (printed p.117), page image viewed |
| john 12:13 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1084 (printed p.119), OCR text (lasantabibliaque00unse leaf n718, p.85 agrees) |
| john 13:27 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1087 (printed p.122), page image viewed |
| john 13:29 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1087 (printed p.122), OCR text (lasantabibliaque00unse leaf n719, p.86 agrees) |
| john 16:2 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1089 (printed p.124), OCR text (lasantabibliaque00unse leaf n721, p.88 agrees) |
| john 16:17 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1089 (printed p.124), OCR text (lasantabibliaque00unse leaf n721, p.88 agrees) |
| john 17:26 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1091 (printed p.126), page image viewed |
| john 19:2 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1092 (printed p.127), OCR text (lasantabibliaque00unse leaf n723, p.90 agrees) |
| john 19:3 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1092 (printed p.127), OCR text (lasantabibliaque00unse leaf n723, p.90 agrees) |
| john 20:16 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1094 (printed p.129), OCR text (lasantabibliaque00unse leaf n724, p.91 agrees) |
| john 20:28 | spelling-of-same-word | ebible | lasantabibliaque00unse_0 leaf n1095 (printed p.130), OCR text (lasantabibliaque00unse leaf n725, p.92 agrees) |
| john 21:2 | spelling-of-same-word | unreadable | lasantabibliaque00unse_0 leaf n1095 (printed p.130); OCR could not settle (scans disagree or hunk not found); not imaged |

**Totals (120 verses):** ebible 107, neither 1, unreadable 12. Imaged: 31 verses; word-class verses: 12 of 12 checked.

