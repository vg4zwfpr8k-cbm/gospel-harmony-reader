// config.js - site configuration (ARCHITECTURE §1, §8). Plain data, no logic.
// The first block is the required contract; everything after "Additions" is documented below.
export const CONFIG = {
  version: '1.0.0',
  // Courtesy gate (§8). scripts/sync-gate.js keeps index.html's noindex meta and robots.txt in step.
  requireInviteCode: true,
  apiBibleBase: 'https://rest.api.bible/v1',
  // "Report a problem": a mailto address OR a GitHub issues URL (https://github.com/<owner>/<repo>/issues).
  // Both empty -> the reader shows "Reporting is not set up yet".
  reportProblem: { email: '', githubIssuesUrl: 'https://github.com/vg4zwfpr8k-cbm/gospel-harmony-reader/issues' },
  chicagoStatementUrl: 'https://learn.ligonier.org/articles/chicago-statement',
  esvSignupUrl: 'https://api.esv.org/account/create-application/',
  apiBibleSignupUrl: 'https://api.bible/sign-up/starter',

  // ---- Additions (used by the UI build) ----
  // UI languages that have a file in i18n/. `name` is the language's own name (shown in the picker).
  languages: [
    { code: 'en', name: 'English' },
    { code: 'ca', name: 'Català' },
    { code: 'es', name: 'Español' },
  ],
  // Invite list fetched fresh (cache: 'no-store') on every online launch.
  inviteCodesUrl: 'data/invite-codes.json',
  // Translation compare: at most this many translations side by side.
  maxCompareTranslations: 3,
  // API.Bible Starter plan: at most this many licensed Bibles per reader key.
  maxApiBibleBibles: 3,
  // Crossway: at most 500 ESV verses on one page (the reader never shows more than one event).
  esvMaxVersesPerPage: 500,
  // Links required next to ESV text and API.Bible text.
  esvSiteUrl: 'https://www.esv.org',
  apiBibleSiteUrl: 'https://api.bible',
  bibleProjectUrl: 'https://bibleproject.com',
  // Layout breakpoints in CSS px (§5). styles.css uses the same numbers.
  breakpoints: { phoneMax: 699.98, monitorMin: 1400 },
  // Text size control (A- / A+): step and limits for the textScale setting.
  textScale: { min: 0.8, max: 2, step: 0.1 },
  // Bibliographic citations for the About page (public-domain editions used for quotes).
  // harmony-data.js HARMONY_SOURCE is preferred for Robertson; this is the fallback.
  credits: {
    robertson: {
      author: 'A. T. Robertson',
      title: 'A Harmony of the Gospels for Students of the Life of Christ',
      publisher: 'George H. Doran Company, New York',
      year: 1922,
      url: 'https://archive.org/details/harmonyofgospels00robe',
    },
    augustine: {
      author: 'Augustine',
      title: 'The Harmony of the Gospels (De consensu evangelistarum)',
      edition: 'tr. S. D. F. Salmond, ed. M. B. Riddle; Nicene and Post-Nicene Fathers, First Series, vol. 6, ed. Philip Schaff (Christian Literature Publishing Co., 1888); CCEL plain-text edition',
      url: 'https://ccel.org/ccel/schaff/npnf106',
    },
    calvin: {
      author: 'John Calvin',
      title: 'Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke (3 vols.)',
      edition: 'tr. William Pringle (Calvin Translation Society, Edinburgh, 1845-1846); CCEL plain-text edition',
      url: 'https://ccel.org/ccel/calvin/calcom31',
    },
  },
};
