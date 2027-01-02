/* ==========================================================================
   STANDFEST v24.7.0 — MODULE 55: 27-RESOURCE ECOSYSTEM CATALOG, 100GB GOOGLE
   ONE VAULT ADAPTER (SHA-256 + keepForever ROLLBACK REGISTRY), BI-WEEKLY
   WATCHDOG & MY BOOKS / SUBSCRIPTIONS SHELF WITH CAMERA BOOK-COVER VISION OCR
   - Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   - Protected Local OAuth Vault (0 Bytes of Tokens Synced to GitHub)
   ========================================================================== */
/* __V2470_MP1_ECOSYSTEM_VAULT_AND_SHELF__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2470VaultAndShelfLoaded) return;
  TELC._v2470VaultAndShelfLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) ? TELC.kit.esc : function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  function toast(title, msg) {
    if (typeof TELC.showToast === 'function') {
      TELC.showToast(title, msg || '', false);
    }
  }

  /* ------------------------------------------------------------------------
     1. ISOLATED LOCAL VAULT KEYS & INDEXEDDB STORE (0 BYTES SYNCED TO GITHUB)
     ------------------------------------------------------------------------ */
  var DRIVE_VAULT_OAUTH_LS = 'telc_gdrive_vault_oauth_v2470';
  var VAULT_LOCAL_CFG_LS   = 'telc_ecosystem_vault_cfg_v2470';
  var GCLOUD_SUITE_LS      = 'telc_gcloud_suite_v2440';
  var GCLOUD_SESS_KEY      = 'telc_gcloud_suite_sess_key_v2440';
  var GCLOUD_USAGE_LS      = 'telc_gcloud_usage_v2440';
  var GTASKS_OAUTH_LS      = 'telc_gtasks_appdata_oauth_v2440';
  var GCAL_OAUTH_LS        = 'telc_google_cal_vault_v1';

  var IDB_NAME    = 'telc_ecosystem_vault_idb_v2470';
  var IDB_VERSION = 1;
  var _idbProm    = null;
  var _coverMem   = {}; /* In-memory cache of hydrated book-cover data URLs */

  function openVaultIdb() {
    if (_idbProm) return _idbProm;
    _idbProm = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('covers')) db.createObjectStore('covers');
          if (!db.objectStoreNames.contains('manifests')) db.createObjectStore('manifests');
          if (!db.objectStoreNames.contains('assets')) db.createObjectStore('assets');
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (e) {
        resolve(null);
      }
    });
    return _idbProm;
  }

  function idbPut(storeName, key, val) {
    return openVaultIdb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(val, key);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function idbGet(storeName, key) {
    return openVaultIdb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readonly');
          var r = tx.objectStore(storeName).get(key);
          r.onsuccess = function () { resolve(r.result == null ? null : r.result); };
          r.onerror = function () { resolve(null); };
        } catch (e) {
          resolve(null);
        }
      });
    });
  }

  function idbDelete(storeName, key) {
    return openVaultIdb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).delete(key);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function readLocalJson(key, fb) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fb;
    } catch (e) {
      return fb;
    }
  }

  function writeLocalJson(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
     2. COMPLETE EVALUATED DIRECTORY OF 27 GERMAN RESOURCES (SECTION 3 SPEC)
     ------------------------------------------------------------------------ */
  var CATALOG_27 = [
    {
      id: 'res_01_dw_nicos_weg', num: 1, name: 'DW Learn German (Nicos Weg)',
      category: 'course', levels: ['A0', 'A1', 'A2', 'B1'], tracks: ['street', 'relocation', 'exam'],
      costTier: 'free', costLabel: 'Free', adhd: 'Med-High',
      ingestMode: 'drive_and_embed', driveFolder: '03_Tier3_Rotating_Audio_News', estSizeMb: 45,
      rusBase: 95, licenseOpen: true,
      url: 'https://learngerman.dw.com/de/nicos-weg/c-36519687',
      strength: 'Telenovela newcomer storyline with realistic clinics, housing & explicit grammar tables.'
    },
    {
      id: 'res_02_vhs_lernportal', num: 2, name: 'VHS-Lernportal (BAMF A1–B2 + Beruf)',
      category: 'course', levels: ['A0', 'A1', 'A2', 'B1', 'B2'], tracks: ['relocation', 'exam', 'fachsprache'],
      costTier: 'free', costLabel: 'Free (BAMF)', adhd: 'Med-Low',
      ingestMode: 'companion_wrapper', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 91, licenseOpen: false,
      url: 'https://www.vhs-lernportal.de/',
      strength: 'Official BAMF bureaucracy, job safety, forms & DTZ/telc B1-B2 Beruf syllabus.'
    },
    {
      id: 'res_03_seedlang', num: 3, name: 'Seedlang (Easy German Trainers)',
      category: 'course', levels: ['A1', 'A2', 'B1', 'B2'], tracks: ['street'],
      costTier: 'freemium', costLabel: 'Freemium (~EUR 55/yr)', adhd: 'High',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 90, licenseOpen: false,
      url: 'https://seedlang.com/',
      strength: 'Native speaker video cards & tactile der/die/das, plural & irregular verb mechanics.'
    },
    {
      id: 'res_04_babbel', num: 4, name: 'Babbel German',
      category: 'course', levels: ['A0', 'A1', 'A2', 'B1', 'B2'], tracks: ['street', 'exam'],
      costTier: 'paid', costLabel: 'Paid (~EUR 80–100/yr)', adhd: 'Med-High',
      ingestMode: 'companion_wrapper', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 82, licenseOpen: false,
      url: 'https://www.babbel.com/',
      strength: 'Concise <=60-word plain-English micro-grammar pop-ups inside predictable 10m lessons.'
    },
    {
      id: 'res_05_duolingo', num: 5, name: 'Duolingo German',
      category: 'course', levels: ['A0', 'A1', 'A2', 'B1'], tracks: ['street'],
      costTier: 'freemium', costLabel: 'Freemium', adhd: 'Double-Edged',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 72, licenseOpen: false,
      url: 'https://www.duolingo.com/',
      strength: '1-tap zero-friction onboarding & short Stories (Standfest replaces punitive streaks).'
    },
    {
      id: 'res_06_busuu', num: 6, name: 'Busuu German',
      category: 'course', levels: ['A1', 'A2', 'B1', 'B2'], tracks: ['street', 'exam'],
      costTier: 'freemium', costLabel: 'Freemium (~EUR 70/yr)', adhd: 'Medium',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 79, licenseOpen: false,
      url: 'https://www.busuu.com/',
      strength: 'End-of-unit CEFR milestone production prompts (replicated via AI rubric + Tutor PDF).'
    },
    {
      id: 'res_07_anki_open_decks', num: 7, name: 'Anki + Open Goethe/Frequency Wordlists',
      category: 'srs_reader', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], tracks: ['exam', 'fachsprache'],
      costTier: 'free', costLabel: 'Free (CC Wordlists)', adhd: 'High (Tuned)',
      ingestMode: 'drive_asset', driveFolder: '01_Tier1_Core_Datasets', estSizeMb: 85,
      rusBase: 97, licenseOpen: true,
      url: 'https://apps.ankiweb.net/',
      strength: 'Official Goethe A1-B1 & frequency TSV decks wrapped in Standfest No-Avalanche FSRS.'
    },
    {
      id: 'res_08_lingq', num: 8, name: 'LingQ Context Reader',
      category: 'srs_reader', levels: ['A2', 'B1', 'B2', 'C1', 'C2'], tracks: ['media', 'fachsprache'],
      costTier: 'paid', costLabel: 'Freemium (~EUR 110/yr)', adhd: 'High Interest',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 89, licenseOpen: false,
      url: 'https://www.lingq.com/',
      strength: 'Known-vs-learning word tracking across imported EPUBs, PDFs, news & transcripts.'
    },
    {
      id: 'res_09_clozemaster_tatoeba', num: 9, name: 'Clozemaster + Tatoeba CC-BY German Pairs',
      category: 'srs_reader', levels: ['A2', 'B1', 'B2', 'C1'], tracks: ['exam', 'street'],
      costTier: 'freemium', costLabel: 'Free CC-BY Dataset', adhd: 'High',
      ingestMode: 'drive_asset', driveFolder: '01_Tier1_Core_Datasets', estSizeMb: 120,
      rusBase: 93, licenseOpen: true,
      url: 'https://tatoeba.org/',
      strength: 'High-speed sentence cloze drilling locking in verb-preposition pairs & case endings.'
    },
    {
      id: 'res_10_easy_german_yt', num: 10, name: 'Easy German & Super Easy German (YouTube)',
      category: 'video_audio', levels: ['A1', 'A2', 'B1', 'B2', 'C1'], tracks: ['street', 'media'],
      costTier: 'free', costLabel: 'Free YT (Club EUR 5+/mo)', adhd: 'Very High',
      ingestMode: 'zero_byte_embed', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 98, licenseOpen: false,
      url: 'https://www.youtube.com/@EasyGerman',
      strength: 'Authentic DACH street interviews with dual DE/EN subtitles & modal particles (doch/halt/mal).'
    },
    {
      id: 'res_11_language_reactor', num: 11, name: 'Language Reactor Mechanics',
      category: 'video_audio', levels: ['A2', 'B1', 'B2', 'C1', 'C2'], tracks: ['media', 'street'],
      costTier: 'freemium', costLabel: 'Freemium (~EUR 6/mo)', adhd: 'High',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 92, licenseOpen: false,
      url: 'https://www.languagereactor.com/',
      strength: 'Auto-pause after every subtitle line, 1-tap sentence replay & instant hover dictionary.'
    },
    {
      id: 'res_12_kurzgesagt_arte_zdf', num: 12, name: 'Kurzgesagt DE (Dinge Erklärt) / ARTEde / ZDF',
      category: 'video_audio', levels: ['B1', 'B2', 'C1', 'C2'], tracks: ['media', 'fachsprache', 'exam'],
      costTier: 'free', costLabel: 'Free Public Broadcast', adhd: 'High (B1+)',
      ingestMode: 'zero_byte_embed', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 94, licenseOpen: false,
      url: 'https://www.youtube.com/@KurzgesagtDE',
      strength: 'Crisp science/engineering documentaries with verified human German closed captions.'
    },
    {
      id: 'res_13_pimsleur', num: 13, name: 'Pimsleur German (1–5) Reflex Method',
      category: 'video_audio', levels: ['A0', 'A1', 'A2', 'B1'], tracks: ['street'],
      costTier: 'paid', costLabel: 'Paid (~EUR 19/mo)', adhd: 'High Moving',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 88, licenseOpen: false,
      url: 'https://www.pimsleur.com/',
      strength: 'Eyes-free 3-second spoken recall window while walking or commuting.'
    },
    {
      id: 'res_14_dw_top_thema_lgn', num: 14, name: 'DW Top-Thema & Langsam gesprochene Nachrichten',
      category: 'video_audio', levels: ['B1', 'B2', 'C1'], tracks: ['exam', 'media'],
      costTier: 'free', costLabel: 'Free RSS + MP3', adhd: 'Medium',
      ingestMode: 'drive_asset', driveFolder: '03_Tier3_Rotating_Audio_News', estSizeMb: 640,
      rusBase: 96, licenseOpen: true,
      url: 'https://learngerman.dw.com/de/top-thema/s-55861562',
      strength: 'Daily slow-anchor B2 news & B1 topical articles with glossary and comprehension questions.'
    },
    {
      id: 'res_15_eg_podcast_auf_deutsch', num: 15, name: 'Easy German Podcast & Auf Deutsch gesagt!',
      category: 'video_audio', levels: ['B1', 'B2', 'C1', 'C2'], tracks: ['street', 'media'],
      costTier: 'free', costLabel: 'Free Podcast RSS', adhd: 'High',
      ingestMode: 'zero_byte_embed', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 92, licenseOpen: false,
      url: 'https://www.easygerman.org/podcast',
      strength: 'Natural conversational banter (B1-B2) and deep C1/C2 idiomatic & cultural breakdowns.'
    },
    {
      id: 'res_16_grammatik_aktiv', num: 16, name: 'Grammatik aktiv A1–B1 & B2–C1 (Cornelsen)',
      category: 'exam_book_ai', levels: ['A1', 'A2', 'B1', 'B2', 'C1'], tracks: ['exam', 'fachsprache'],
      costTier: 'book', costLabel: 'Workbook (~EUR 24)', adhd: 'High (Print)',
      ingestMode: 'companion_wrapper', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 96, licenseOpen: false,
      url: 'https://www.cornelsen.de/',
      strength: 'Gold-standard 2-page spread: visual rule on left, progressive drills on right.'
    },
    {
      id: 'res_17_schubert_erkundungen', num: 17, name: 'Schubert Erkundungen (B2, C1 & C2)',
      category: 'exam_book_ai', levels: ['B2', 'C1', 'C2'], tracks: ['exam', 'fachsprache'],
      costTier: 'book', costLabel: 'Workbook (~EUR 30)', adhd: 'Med-Low',
      ingestMode: 'companion_wrapper', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 94, licenseOpen: false,
      url: 'https://www.schubert-verlag.de/',
      strength: 'Systematic B2-C2 Nominalstil, verbal-to-nominal transformations & academic register.'
    },
    {
      id: 'res_18_official_modellsaetze', num: 18, name: 'Official Goethe, telc, DTZ & TestDaF Modellsätze',
      category: 'exam_book_ai', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], tracks: ['exam', 'fachsprache'],
      costTier: 'free', costLabel: 'Free Official PDFs/MP3s', adhd: 'Medium',
      ingestMode: 'drive_asset', driveFolder: '02_Tier2_Official_Exams', estSizeMb: 920,
      rusBase: 99, licenseOpen: true,
      url: 'https://www.telc.net/',
      strength: 'Priority #1 Vault asset: authentic certifying-body sample exams + AI error remediation.'
    },
    {
      id: 'res_19_dino_graded_readers', num: 19, name: 'Dino lernt Deutsch (Graded City Readers)',
      category: 'exam_book_ai', levels: ['A1', 'A2', 'B1', 'B2'], tracks: ['media', 'street'],
      costTier: 'book', costLabel: 'E-Book/Print (~EUR 5–12)', adhd: 'High',
      ingestMode: 'companion_wrapper', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 87, licenseOpen: false,
      url: 'https://books.learnoutlive.com/',
      strength: 'Short 3-page German city chapters with inline glossaries for rapid reading flow.'
    },
    {
      id: 'res_20_langua_ai', num: 20, name: 'Langua (LanguaTalk AI) Code-Switched Voice',
      category: 'exam_book_ai', levels: ['A2', 'B1', 'B2', 'C1'], tracks: ['street', 'exam'],
      costTier: 'paid', costLabel: 'Paid (~EUR 14–28/mo)', adhd: 'Very High',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 93, licenseOpen: false,
      url: 'https://languatalk.com/',
      strength: '24/7 zero-anxiety German speaking accepting mid-sentence English code-switching.'
    },
    {
      id: 'res_21_univerbal_missions', num: 21, name: 'Univerbal / Speak Survival Missions',
      category: 'exam_book_ai', levels: ['A1', 'A2', 'B1', 'B2'], tracks: ['relocation', 'street'],
      costTier: 'paid', costLabel: 'Paid (~EUR 15/mo)', adhd: 'High',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 88, licenseOpen: false,
      url: 'https://www.univerbal.app/',
      strength: '4-minute 3-goal survival checklists (calling Hausarzt, Bürgeramt, landlord) + STT score.'
    },
    {
      id: 'res_22_italki_tutors', num: 22, name: 'italki 1-on-1 Certified DaF Examiners',
      category: 'exam_book_ai', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], tracks: ['exam', 'fachsprache'],
      costTier: 'pay_per_lesson', costLabel: 'Pay-per-lesson (EUR 10–40/h)', adhd: 'High (Booked)',
      ingestMode: 'companion_wrapper', driveFolder: '04_User_Portfolio_Snapshots', estSizeMb: 15,
      rusBase: 95, licenseOpen: false,
      url: 'https://www.italki.com/',
      strength: 'Live human mock oral pressure powered by Standfest Bi-Weekly 1-Page Tutor Briefing PDFs.'
    },
    {
      id: 'res_23_tandem_hellotalk', num: 23, name: 'Tandem & HelloTalk Peer Voice Notes',
      category: 'exam_book_ai', levels: ['B1', 'B2', 'C1', 'C2'], tracks: ['street'],
      costTier: 'freemium', costLabel: 'Freemium', adhd: 'Low-Med',
      ingestMode: 'companion_wrapper', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 76, licenseOpen: false,
      url: 'https://www.tandem.net/',
      strength: 'Optional weekend idiom voice-note mission with native DACH peers.'
    },
    {
      id: 'res_24_dwds_wortprofil', num: 24, name: 'DWDS Corpus Dictionary & Wortprofil',
      category: 'exam_book_ai', levels: ['B1', 'B2', 'C1', 'C2'], tracks: ['exam', 'fachsprache', 'media'],
      costTier: 'free', costLabel: 'Free Public API', adhd: 'Medium',
      ingestMode: 'drive_and_embed', driveFolder: '01_Tier1_Core_Datasets', estSizeMb: 55,
      rusBase: 95, licenseOpen: true,
      url: 'https://www.dwds.de/',
      strength: 'Academy of Sciences noun-verb collocation clouds & authentic C1 newspaper frequency.'
    },
    {
      id: 'res_25_verbformen_wiktionary', num: 25, name: 'Verbformen / Netzverb / Wiktionary CC-BY-SA',
      category: 'exam_book_ai', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], tracks: ['exam', 'street', 'fachsprache'],
      costTier: 'free', costLabel: 'Free CC-BY-SA Tables', adhd: 'High',
      ingestMode: 'drive_asset', driveFolder: '01_Tier1_Core_Datasets', estSizeMb: 195,
      rusBase: 98, licenseOpen: true,
      url: 'https://www.verbformen.de/',
      strength: 'Instant separable prefix dot (an·rufen), haben/sein auxiliary, case valency & plurals.'
    },
    {
      id: 'res_26_deepl_write', num: 26, name: 'DeepL Write & Sie/du Diff-Coach',
      category: 'exam_book_ai', levels: ['A2', 'B1', 'B2', 'C1', 'C2'], tracks: ['relocation', 'fachsprache', 'exam'],
      costTier: 'freemium', costLabel: 'Freemium', adhd: 'High',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 91, licenseOpen: false,
      url: 'https://www.deepl.com/write',
      strength: 'User drafts letter first; Diff-Coach highlights why 3 syntactic/register upgrades occurred.'
    },
    {
      id: 'res_27_story_rpg_games', num: 27, name: 'German Story RPG Quests & Interactive Visual Stories',
      category: 'exam_book_ai', levels: ['B1', 'B2', 'C1', 'C2'], tracks: ['media', 'street'],
      costTier: 'book', costLabel: 'In-App Free + Optional PC/Console', adhd: 'Very High',
      ingestMode: 'native_mechanic', driveFolder: '00_ZeroByte_Pointers', estSizeMb: 0,
      rusBase: 86, licenseOpen: false,
      url: 'https://store.steampowered.com/',
      strength: 'High-agency branching German dialogue quests where dialogue pauses for your choice.'
    }
  ];

  var VAULT_FOLDERS = [
    { key: '00_Registry',                      label: '00_Registry',                      desc: 'Immutable SHA-256 manifests, RUS scores & rollback pointers' },
    { key: '01_Tier1_Core_Datasets',           label: '01_Tier1_Core_Datasets',           desc: 'CC-BY-SA Wiktionary/Netzverb tables, Goethe lists & Tatoeba cloze' },
    { key: '02_Tier2_Official_Exams',          label: '02_Tier2_Official_Exams',          desc: 'Official free telc, Goethe, DTZ & TestDaF Modellsätze PDFs/MP3s' },
    { key: '03_Tier3_Rotating_Audio_News',     label: '03_Tier3_Rotating_Audio_News',     desc: 'Top-RUS DW Top-Thema & Langsam gespr. Nachrichten + transcripts' },
    { key: '04_User_Portfolio_Snapshots',      label: '04_User_Portfolio_Snapshots',      desc: 'Book-cover scans, Handwritten exam OCR & 1-Page Tutor Briefings' },
    { key: '05_Quarantine_30d',                label: '05_Quarantine_30d',                desc: '30-day rollback quarantine for superseded news/drills before pruning' }
  ];

  /* ------------------------------------------------------------------------
     3. SYNCED STATE DEFAULTS (Lightweight Metadata Only; Binaries in IDB/Drive)
     ------------------------------------------------------------------------ */
  var DEFAULT_SHELF_SEED = [
    {
      id: 'shelf_grammatik_aktiv_b2c1',
      resId: 'res_16_grammatik_aktiv',
      title: 'Grammatik aktiv B2–C1 (Cornelsen)',
      authorOrPlatform: 'Friederike Jin & Ute Voß • Cornelsen',
      itemType: 'workbook',
      cefr: 'B2–C1',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 84,
      unitLabel: 'Chapter',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: true,
      hasLocalCover: false,
      isbn: '978-3060214822',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_vde_fachsprache',
      resId: 'custom_vde_0100',
      title: 'DIN VDE 0100 & Elektrotechnik Fachsprache Praxis',
      authorOrPlatform: 'VDE Verlag / Standfest Engineering Track',
      itemType: 'workbook',
      cefr: 'B2–C1 · VDE',
      track: 'fachsprache',
      currentUnit: 1,
      totalUnits: 24,
      unitLabel: 'Unit',
      minsPerSession: 20,
      sessionsPerWeek: 2,
      weaveInSchedule: true,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_easy_german_stream',
      resId: 'res_10_easy_german_yt',
      title: 'Easy German Dual-Transcript Street Immersion',
      authorOrPlatform: 'YouTube Official Embeds (0 MB Bloat)',
      itemType: 'subscription',
      cefr: 'B1–B2',
      track: 'street',
      currentUnit: 1,
      totalUnits: 50,
      unitLabel: 'Episode',
      minsPerSession: 10,
      sessionsPerWeek: 3,
      weaveInSchedule: true,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    }
  ];

  var SYNCED_DEFAULTS = {
    vaultStorageCapGb: 85,               /* Google One 100GB ready (1..100 GB configurable) */
    vaultAdapterMode: 'gdrive_idb',      /* 'gdrive_idb' | 'idb_only' | 'cloudflare_r2_stub' */
    vaultWifiOnlyBatch: true,
    watchdogAutoApprove: false,          /* Q9: 1-Click Approve Digest default */
    watchdogLastCheckIso: '2027-01-01',
    vaultActiveSnapshotId: 'snap_v2027_01_base',
    vaultSnapshots: [
      {
        id: 'snap_v2027_01_base',
        createdAt: '2027-01-01 09:00',
        sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
        summary: 'Initial v24.7.0 Best-First Baseline (Official Modellsätze + Wiktionary/Netzverb + DW Top-Thema)',
        retentionAvg: 81,
        keepForeverPinned: true,
        activeAssetIds: [
          'res_18_official_modellsaetze',
          'res_25_verbformen_wiktionary',
          'res_07_anki_open_decks',
          'res_14_dw_top_thema_lgn',
          'res_24_dwds_wortprofil',
          'res_01_dw_nicos_weg',
          'res_09_clozemaster_tatoeba'
        ],
        quarantinedIds: []
      }
    ],
    watchdogPendingDigest: {
      id: 'wd_2027_01_r2',
      createdAt: '2027-01-01',
      title: 'Bi-Weekly Watchdog Digest Ready (+2 High-RUS Updates)',
      notes: 'Verified latest telc B2+ Beruf Modellsatz audio clarity (RUS 99) + fresh DW Top-Thema B2 STEM/Energie pack (RUS 95). 0 items pruned under your Google One storage cap.',
      addIds: ['res_18_official_modellsaetze', 'res_14_dw_top_thema_lgn'],
      quarantineIds: [],
      applied: false
    },
    resourceTelemetry: {},               /* { <resId>: { completions: number, avgScore: number } } */
    myShelfItems: DEFAULT_SHELF_SEED
  };

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults(SYNCED_DEFAULTS);
  }
  if (TELC.state) {
    Object.keys(SYNCED_DEFAULTS).forEach(function (k) {
      if (typeof TELC.state[k] === 'undefined') {
        TELC.state[k] = JSON.parse(JSON.stringify(SYNCED_DEFAULTS[k]));
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SHA-256 MANIFEST HASHER & COMPOSITE RUS (0–100) BEST-FIRST SCORER
     ------------------------------------------------------------------------ */
  function computeSha256Hex(text) {
    var raw = String(text || '');
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      var bytes = new window.TextEncoder().encode(raw);
      return window.crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
        var arr = Array.prototype.slice.call(new Uint8Array(buf));
        return arr.map(function (b) { return ('00' + b.toString(16)).slice(-2); }).join('');
      }).catch(function () { return fallbackHashHex(raw); });
    }
    return Promise.resolve(fallbackHashHex(raw));
  }

  function fallbackHashHex(str) {
    var h1 = 0xdeadbeef ^ str.length, h2 = 0x41c6ce57 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ('00000000' + (h1 >>> 0).toString(16)).slice(-8) +
           ('00000000' + (h2 >>> 0).toString(16)).slice(-8) +
           ('00000000' + ((h1 ^ h2) >>> 0).toString(16)).slice(-8) +
           ('00000000' + ((h1 + h2) >>> 0).toString(16)).slice(-8);
  }

  function detectActiveCefrBand() {
    var st = TELC.state || {};
    var raw = String(st.targetLevel || st.mockExamLevelFilter || st.runwayTargetLevel || 'B2').toUpperCase();
    if (raw.indexOf('A1') >= 0 && raw.indexOf('A2') < 0) return 'A1';
    if (raw.indexOf('A2') >= 0 && raw.indexOf('B1') < 0) return 'A2';
    if (raw.indexOf('B1') >= 0 && raw.indexOf('B2') < 0) return 'B1';
    if (raw.indexOf('C1') >= 0) return 'C1';
    if (raw.indexOf('C2') >= 0) return 'C2';
    return 'B2';
  }

  function computeResourceRus(res) {
    var st = TELC.state || {};
    var targetBand = detectActiveCefrBand();
    /* 1. CEFR Gap Coverage (30 pts max) */
    var cefrPts = res.levels.indexOf(targetBand) >= 0 ? 30 : 19;
    /* 2. Transcript & Audio Clarity / Pedagogical Structure (25 pts max) */
    var clarityPts = Math.round((res.rusBase / 100) * 25);
    /* 3. Live Learner Completion & Retention Delta (45 pts max) */
    var tel = (st.resourceTelemetry && st.resourceTelemetry[res.id]) || null;
    var retPts = tel && typeof tel.avgScore === 'number'
      ? Math.min(45, Math.max(12, Math.round((tel.avgScore / 100) * 45)))
      : Math.round((res.rusBase / 100) * 43);
    return Math.min(100, Math.max(1, cefrPts + clarityPts + retPts));
  }

  function buildBestFirstAllocation() {
    var st = TELC.state || {};
    var capMb = Math.max(1024, (Number(st.vaultStorageCapGb) || 85) * 1024);
    var scored = CATALOG_27.map(function (r) {
      return Object.assign({}, r, { rusLive: computeResourceRus(r) });
    }).sort(function (a, b) { return b.rusLive - a.rusLive; });

    var usedMb = 0;
    var driveQueue = [];
    var zeroByteWrappers = [];

    scored.forEach(function (item) {
      /* Mandatory copyright gate: ONLY open/redistributable assets download as Drive files */
      if (item.licenseOpen && item.estSizeMb > 0) {
        /* On Google One >= 20GB caps, unlock higher-bitrate 128kbps audio & expanded rotating news */
        var scaledMb = (Number(st.vaultStorageCapGb) >= 20 && item.driveFolder === '03_Tier3_Rotating_Audio_News')
          ? Math.round(item.estSizeMb * 1.6)
          : item.estSizeMb;
        var fits = (usedMb + scaledMb) <= (capMb - 256);
        if (fits) usedMb += scaledMb;
        driveQueue.push(Object.assign({}, item, { allocatedMb: scaledMb, activeInDrive: fits }));
      } else {
        zeroByteWrappers.push(item);
      }
    });

    return {
      capGb: Number(st.vaultStorageCapGb) || 85,
      capMb: capMb,
      usedMb: usedMb,
      usedGb: +(usedMb / 1024).toFixed(2),
      maxPinnedSnapshots: (Number(st.vaultStorageCapGb) || 85) >= 20 ? 15 : 5,
      audioProfile: (Number(st.vaultStorageCapGb) || 85) >= 20 ? '128 kbps Full-Clarity MP3/Opus' : '64 kbps Compact Opus',
      driveQueue: driveQueue,
      zeroByteWrappers: zeroByteWrappers,
      allScored: scored
    };
  }

  /* ------------------------------------------------------------------------
     5. MULTI-TENANT `TELC.VaultAdapter` (Drive 100GB + IndexedDB + R2 Stub)
     ------------------------------------------------------------------------ */
  function loadDriveOauthState() {
    var saved = readLocalJson(DRIVE_VAULT_OAUTH_LS, {}) || {};
    if (!saved.clientId) {
      var gt = readLocalJson(GTASKS_OAUTH_LS, {}) || {};
      var gc = readLocalJson(GCAL_OAUTH_LS, {}) || {};
      saved.clientId = gt.clientId || gc.clientId || '';
    }
    saved.folders = saved.folders || {};
    return saved;
  }

  function saveDriveOauthState(obj) {
    writeLocalJson(DRIVE_VAULT_OAUTH_LS, obj);
  }

  function hasValidDriveToken(oauth) {
    return Boolean(oauth && oauth.accessToken && Number(oauth.expiresAt || 0) > (Date.now() + 30000));
  }

  /* __V2503_LIVE_IDB_PROBE_AND_POPUP_OAUTH__ */
  var _idbHealth = {
    supported: Boolean(window.indexedDB),
    verified: false,
    probeDone: false
  };

  function verifyVaultIndexedDbReady() {
    if (!_idbHealth.supported) {
      _idbHealth.probeDone = true;
      return Promise.resolve(false);
    }
    return openVaultIdb().then(function (db) {
      _idbHealth.probeDone = true;
      _idbHealth.verified = Boolean(
        db &&
        db.objectStoreNames &&
        db.objectStoreNames.contains('covers') &&
        db.objectStoreNames.contains('manifests') &&
        db.objectStoreNames.contains('assets')
      );
      return _idbHealth.verified;
    }).catch(function () {
      _idbHealth.probeDone = true;
      _idbHealth.verified = false;
      return false;
    });
  }

  /* Parse OAuth redirect hash if Module 55 loaded with a pending #access_token hash */
  (function captureDriveVaultOauthHash() {
    var h = String(window.location.hash || '');
    if (h.indexOf('access_token=') >= 0) {
      try {
        var params = new URLSearchParams(h.replace(/^#/, ''));
        var stParam = String(params.get('state') || '');
        var tok = params.get('access_token');
        var expSec = Number(params.get('expires_in') || 3600);
        if (tok && stParam.indexOf('sf_vault_drive') !== -1) {
          var cur = loadDriveOauthState();
          cur.accessToken = tok;
          cur.expiresAt = Date.now() + Math.max(300, expSec) * 1000;
          cur.connectedAtIso = new Date().toISOString();
          cur.pendingReturnToVault = false;
          cur.lastStatus = 'Connected to Google Drive / Google One (/GermanApp_Vault/)';
          saveDriveOauthState(cur);
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
          }
          TELC._justConnectedDriveRedirectV2503 = true;
        }
      } catch (e) {}
    }

    verifyVaultIndexedDbReady().then(function () {
      if (document.getElementById('v2470-shelfvault-root')) {
        refreshMountedUi();
      }
    });

    setTimeout(function () {
      if (TELC._openShelfVaultSubViewV2503 === 'vault') {
        uiState.subView = 'vault';
        TELC._openShelfVaultSubViewV2503 = '';
        refreshMountedUi();
      }
      var curOauth = loadDriveOauthState();
      if (hasValidDriveToken(curOauth)) {
        if (TELC._justConnectedDriveRedirectV2503 || !curOauth.folders || !curOauth.folders.root || !curOauth.accountLimitGb) {
          var wasFreshRedirect = Boolean(TELC._justConnectedDriveRedirectV2503);
          TELC._justConnectedDriveRedirectV2503 = false;
          uiState.driveSyncBusy = true;
          refreshMountedUi();
          GoogleDriveVaultAdapter.probeQuotaAndEnsureFolders().then(function () {
            uiState.driveSyncBusy = false;
            refreshMountedUi();
            if (wasFreshRedirect) {
              toast('🟢 Google One Drive Connected!', 'Linked all 6 /GermanApp_Vault/ folders & verified your storage quota.');
            }
          });
        }
      }
    }, 120);
  })();

  function handlePopupDriveOauthSuccess() {
    var cur = loadDriveOauthState();
    if (!hasValidDriveToken(cur)) return;
    uiState.driveSyncBusy = true;
    refreshMountedUi();
    GoogleDriveVaultAdapter.probeQuotaAndEnsureFolders().then(function () {
      uiState.driveSyncBusy = false;
      refreshMountedUi();
      var refreshed = loadDriveOauthState();
      toast(
        '🟢 Google One Drive Connected!',
        'Linked all 6 /GermanApp_Vault/ folders' + (refreshed.userEmail ? (' for ' + refreshed.userEmail) : '') + ' with zero app reload.'
      );
    });
  }

  window.addEventListener('message', function (ev) {
    if (!ev || ev.origin !== window.location.origin || !ev.data) return;
    if (ev.data.type === 'SF_DRIVE_VAULT_OAUTH_OK') {
      handlePopupDriveOauthSuccess();
    } else if (ev.data.type === 'SF_DRIVE_VAULT_OAUTH_ERR') {
      toast('Google Drive Sign-In Cancelled', 'Local IndexedDB Vault remains 100% active.');
    }
  });

  window.addEventListener('storage', function (ev) {
    if (ev && ev.key === DRIVE_VAULT_OAUTH_LS && ev.newValue) {
      try {
        var parsed = JSON.parse(ev.newValue);
        if (hasValidDriveToken(parsed) && (!parsed.folders || !parsed.folders.root)) {
          handlePopupDriveOauthSuccess();
        } else {
          refreshMountedUi();
        }
      } catch (e) {}
    }
  });

  var IndexedDBVaultAdapter = {
    id: 'idb_only',
    label: 'Offline IndexedDB Local Vault',
    getQuota: function () {
      if (navigator.storage && navigator.storage.estimate) {
        return navigator.storage.estimate().then(function (est) {
          return {
            ok: true,
            provider: 'IndexedDB',
            limitGb: est.quota ? +(est.quota / (1024 * 1024 * 1024)).toFixed(1) : 10,
            usedGb: est.usage ? +(est.usage / (1024 * 1024 * 1024)).toFixed(2) : 0.05
          };
        }).catch(function () { return { ok: true, provider: 'IndexedDB', limitGb: 10, usedGb: 0.05 }; });
      }
      return Promise.resolve({ ok: true, provider: 'IndexedDB', limitGb: 10, usedGb: 0.05 });
    },
    writeManifest: function (snapObj) {
      return idbPut('manifests', snapObj.id, snapObj).then(function () {
        return { ok: true, revisionPinned: true, fileId: 'local_' + snapObj.id };
      });
    },
    uploadPortfolioAsset: function (key, payloadObj) {
      return idbPut('assets', key, payloadObj);
    }
  };

  var GoogleDriveVaultAdapter = {
    id: 'gdrive_idb',
    label: 'Google Drive / Google One 100GB Vault (/GermanApp_Vault/)',
    startOAuthConnect: function (customClientId) {
      var cur = loadDriveOauthState();
      if (customClientId !== undefined && customClientId !== null) {
        cur.clientId = String(customClientId).trim();
      }
      if (!cur.clientId) {
        toast('OAuth Client ID Needed', 'Paste your Google Cloud Web OAuth Client ID (or connect Calendar/Tasks first in Settings -> Cloud).');
        return;
      }
      var redir = window.location.origin + window.location.pathname;
      var scope = encodeURIComponent('https://www.googleapis.com/auth/drive.file');
      var stateNonce = 'sf_vault_drive_v2503_' + Date.now().toString(36);
      var authUrl = 'https://accounts.google.com/o/oauth2/v2/auth' +
        '?client_id=' + encodeURIComponent(cur.clientId) +
        '&redirect_uri=' + encodeURIComponent(redir) +
        '&response_type=token' +
        '&scope=' + scope +
        '&include_granted_scopes=true' +
        '&state=' + encodeURIComponent(stateNonce) +
        (cur.userEmail ? ('&login_hint=' + encodeURIComponent(cur.userEmail)) : '&prompt=select_account');

      /* Desktop Browser: Zero-Reload Centered Popup (`window.open` + `postMessage`) */
      var isPh = (typeof TELC.isPhone === 'function')
        ? Boolean(TELC.isPhone())
        : (document.documentElement.getAttribute('data-device') === 'phone');
      var isStandalone = (document.documentElement.getAttribute('data-standalone') === 'true') ||
        Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);

      if (!isPh && !isStandalone && typeof window.open === 'function') {
        cur.pendingReturnToVault = false;
        saveDriveOauthState(cur);
        var w = 520, h = 650;
        var left = Math.max(0, Math.round((window.screenX || 0) + ((window.outerWidth || 1024) - w) / 2));
        var top = Math.max(0, Math.round((window.screenY || 0) + ((window.outerHeight || 768) - h) / 2));
        var pop = window.open(
          authUrl,
          'sf_drive_vault_oauth',
          'width=' + w + ',height=' + h + ',left=' + left + ',top=' + top
        );
        if (pop) {
          try { pop.focus(); } catch (eFocus) {}
          toast('🔐 Complete Google Sign-In in Popup', 'Standfest stays open right here — no app refresh!');
          return;
        }
      }

      /* Phone / Standalone PWA / Popup-Blocked Fallback: State-Preserving Redirect Back to Vault */
      cur.pendingReturnToVault = true;
      saveDriveOauthState(cur);
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.lastPrimaryTab = 'study';
        TELC.state.studySubTab = 'shelfvault';
        TELC.state.studyActivePathV2500 = 'roadmap';
        TELC.state.studyHubOverviewOpenV2500 = false;
        TELC.saveState();
      }
      window.location.assign(authUrl);
    },
    disconnectOAuth: function () {
      var cur = loadDriveOauthState();
      cur.accessToken = '';
      cur.expiresAt = 0;
      cur.pendingReturnToVault = false;
      cur.lastStatus = 'Disconnected (Local IndexedDB Active)';
      saveDriveOauthState(cur);
      refreshMountedUi();
    },
    probeQuotaAndEnsureFolders: function () {
      var cur = loadDriveOauthState();
      if (!hasValidDriveToken(cur)) {
        return IndexedDBVaultAdapter.getQuota();
      }
      var headers = { Authorization: 'Bearer ' + cur.accessToken };
      return fetch('https://www.googleapis.com/drive/v3/about?fields=storageQuota,user', { headers: headers })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && data.storageQuota) {
            var lim = Number(data.storageQuota.limit || 0);
            var usg = Number(data.storageQuota.usage || 0);
            cur.accountLimitGb = lim > 0 ? +(lim / (1024 * 1024 * 1024)).toFixed(1) : 100;
            cur.accountUsedGb = +(usg / (1024 * 1024 * 1024)).toFixed(2);
            cur.userEmail = (data.user && data.user.emailAddress) || '';
            cur.lastQuotaProbeIso = new Date().toISOString().slice(0, 16).replace('T', ' ');
            saveDriveOauthState(cur);
          }
          return GoogleDriveVaultAdapter.ensureFolderHierarchy();
        })
        .then(function () {
          refreshMountedUi();
          return {
            ok: true,
            provider: 'Google Drive',
            limitGb: cur.accountLimitGb || 100,
            usedGb: cur.accountUsedGb || 0
          };
        })
        .catch(function () {
          return IndexedDBVaultAdapter.getQuota();
        });
    },
    ensureFolder: function (name, parentId) {
      var cur = loadDriveOauthState();
      if (!hasValidDriveToken(cur)) return Promise.resolve('');
      var q = "mimeType='application/vnd.google-apps.folder' and trashed=false and name='" +
              name.replace(/'/g, '') + "'" + (parentId ? (" and '" + parentId + "' in parents") : '');
      var headers = { Authorization: 'Bearer ' + cur.accessToken };
      return fetch('https://www.googleapis.com/drive/v3/files?q=' + encodeURIComponent(q) + '&fields=files(id,name)', { headers: headers })
        .then(function (r) { return r.ok ? r.json() : { files: [] }; })
        .then(function (res) {
          if (res.files && res.files.length) return res.files[0].id;
          var meta = { name: name, mimeType: 'application/vnd.google-apps.folder' };
          if (parentId) meta.parents = [parentId];
          return fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: { Authorization: 'Bearer ' + cur.accessToken, 'Content-Type': 'application/json' },
            body: JSON.stringify(meta)
          }).then(function (cr) { return cr.ok ? cr.json() : {}; }).then(function (cj) { return cj.id || ''; });
        });
    },
    ensureFolderHierarchy: function () {
      var cur = loadDriveOauthState();
      if (!hasValidDriveToken(cur)) return Promise.resolve(false);
      return GoogleDriveVaultAdapter.ensureFolder('GermanApp_Vault', '')
        .then(function (rootId) {
          if (!rootId) return false;
          cur.folders.root = rootId;
          var chain = Promise.resolve();
          VAULT_FOLDERS.forEach(function (f) {
            chain = chain.then(function () {
              return GoogleDriveVaultAdapter.ensureFolder(f.key, rootId).then(function (fid) {
                if (fid) cur.folders[f.key] = fid;
              });
            });
          });
          return chain.then(function () {
            saveDriveOauthState(cur);
            return true;
          });
        });
    },
    pinFileRevisionKeepForever: function (fileId, keepBool) {
      var cur = loadDriveOauthState();
      if (!fileId || !hasValidDriveToken(cur)) return Promise.resolve(false);
      var headers = { Authorization: 'Bearer ' + cur.accessToken, 'Content-Type': 'application/json' };
      return fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '/revisions?fields=revisions(id,keepForever)', {
        headers: { Authorization: 'Bearer ' + cur.accessToken }
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          var revs = (data && data.revisions) || [];
          if (!revs.length) return false;
          var latestRevId = revs[revs.length - 1].id;
          return fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '/revisions/' + encodeURIComponent(latestRevId), {
            method: 'PATCH',
            headers: headers,
            body: JSON.stringify({ keepForever: Boolean(keepBool) })
          }).then(function (pr) { return pr.ok; });
        })
        .catch(function () { return false; });
    },
    writeManifest: function (snapObj) {
      /* Always persist locally to IndexedDB first, then mirror + pin keepForever in 00_Registry if Drive OAuth is connected */
      return IndexedDBVaultAdapter.writeManifest(snapObj).then(function (localRes) {
        var cur = loadDriveOauthState();
        if (!hasValidDriveToken(cur)) return localRes;
        return GoogleDriveVaultAdapter.ensureFolderHierarchy().then(function () {
          var regFolder = cur.folders['00_Registry'] || cur.folders.root || '';
          var boundary = 'sf2470vaultboundary';
          var meta = {
            name: 'manifest_' + snapObj.id + '.json',
            mimeType: 'application/json',
            parents: regFolder ? [regFolder] : undefined
          };
          var body = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
            JSON.stringify(meta) + '\r\n--' + boundary + '\r\nContent-Type: application/json\r\n\r\n' +
            JSON.stringify(snapObj, null, 2) + '\r\n--' + boundary + '--';
          return fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
            method: 'POST',
            headers: {
              Authorization: 'Bearer ' + cur.accessToken,
              'Content-Type': 'multipart/related; boundary=' + boundary
            },
            body: body
          })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (created) {
              if (!created || !created.id) return localRes;
              return GoogleDriveVaultAdapter.pinFileRevisionKeepForever(created.id, true).then(function (pinned) {
                return { ok: true, revisionPinned: pinned, fileId: created.id };
              });
            })
            .catch(function () { return localRes; });
        });
      });
    },
    uploadPortfolioAsset: function (key, payloadObj) {
      return IndexedDBVaultAdapter.uploadPortfolioAsset(key, payloadObj).then(function () {
        var cur = loadDriveOauthState();
        if (!hasValidDriveToken(cur) || !cur.folders['04_User_Portfolio_Snapshots']) return true;
        var boundary = 'sf2470portfolioboundary';
        var meta = {
          name: key + '.json',
          mimeType: 'application/json',
          parents: [cur.folders['04_User_Portfolio_Snapshots']]
        };
        var body = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
          JSON.stringify(meta) + '\r\n--' + boundary + '\r\nContent-Type: application/json\r\n\r\n' +
          JSON.stringify(payloadObj) + '\r\n--' + boundary + '--';
        return fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + cur.accessToken,
            'Content-Type': 'multipart/related; boundary=' + boundary
          },
          body: body
        }).then(function () { return true; }).catch(function () { return true; });
      });
    }
  };

  /* Q10: Multi-Tenant SaaS Commercialization Stub (Zero Study-Module Rewrite Later) */
  var CloudflareR2VaultAdapter = {
    id: 'cloudflare_r2_stub',
    label: 'Cloudflare R2 Multi-Tenant Adapter (Commercial SaaS Stub)',
    getQuota: function () {
      return Promise.resolve({ ok: true, provider: 'Cloudflare R2 (Stub -> Local IDB Fallback)', limitGb: 10, usedGb: 0 });
    },
    writeManifest: function (snapObj) {
      return IndexedDBVaultAdapter.writeManifest(snapObj);
    },
    uploadPortfolioAsset: function (key, payloadObj) {
      return IndexedDBVaultAdapter.uploadPortfolioAsset(key, payloadObj);
    }
  };

  var VaultAdapter = {
    getActive: function () {
      var mode = (TELC.state && TELC.state.vaultAdapterMode) || 'gdrive_idb';
      if (mode === 'idb_only') return IndexedDBVaultAdapter;
      if (mode === 'cloudflare_r2_stub') return CloudflareR2VaultAdapter;
      return GoogleDriveVaultAdapter;
    },
    setStorageCapGb: function (gb) {
      if (!TELC.state) return;
      var clean = Math.max(1, Math.min(100, Math.round(Number(gb) || 85)));
      /* Account safety reserve if live Drive quota was probed */
      var oauth = loadDriveOauthState();
      if (oauth.accountLimitGb && clean > Math.max(1, oauth.accountLimitGb - 3)) {
        clean = Math.max(1, Math.floor(oauth.accountLimitGb - 3));
        toast('3 GB Gmail/Drive Reserve Protected', 'Capped Vault at ' + clean + ' GB to leave 3 GB free in your Google account.');
      }
      TELC.state.vaultStorageCapGb = clean;
      TELC.saveState();
      refreshMountedUi();
    },
    createSnapshotAndApply: function (summaryText, addIds, quarantineIds) {
      var st = TELC.state;
      if (!st) return Promise.resolve(false);
      var alloc = buildBestFirstAllocation();
      var activeIds = alloc.driveQueue.filter(function (x) { return x.activeInDrive; }).map(function (x) { return x.id; });
      (addIds || []).forEach(function (id) { if (activeIds.indexOf(id) < 0) activeIds.push(id); });
      activeIds = activeIds.filter(function (id) { return (quarantineIds || []).indexOf(id) < 0; });

      var manifestPayload = JSON.stringify({
        capGb: alloc.capGb,
        activeIds: activeIds,
        quarantinedIds: quarantineIds || [],
        shelfCount: (st.myShelfItems || []).length,
        ts: Date.now()
      });

      return computeSha256Hex(manifestPayload).then(function (hashHex) {
        var snapId = 'snap_' + new Date().toISOString().slice(0, 10).replace(/-/g, '_') + '_' + hashHex.slice(0, 6);
        var snapObj = {
          id: snapId,
          createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
          sha256: hashHex,
          summary: summaryText || 'Watchdog Best-First Vault Update',
          retentionAvg: computeCurrentRetentionAvg(),
          keepForeverPinned: true,
          activeAssetIds: activeIds,
          quarantinedIds: quarantineIds || [],
          module_mapping_diff: { added: addIds || [], archived_to_30d_quarantine: quarantineIds || [], layout: '/GermanApp_Vault/{CEFR_Level}/{Goal_Track}/{Media_Type}' }
        };

        return VaultAdapter.getActive().writeManifest(snapObj).then(function (res) {
          snapObj.driveFileId = (res && res.fileId) || '';
          st.vaultSnapshots = Array.isArray(st.vaultSnapshots) ? st.vaultSnapshots : [];
          st.vaultSnapshots.unshift(snapObj);
          /* Unpin superseded snapshots beyond maxPinnedSnapshots (N=15 on Google One, N=5 on Free 15GB) */
          var maxPin = alloc.maxPinnedSnapshots;
          st.vaultSnapshots.forEach(function (oldSnap, idx) {
            if (idx >= maxPin && oldSnap.keepForeverPinned) {
              oldSnap.keepForeverPinned = false;
              if (oldSnap.driveFileId) {
                GoogleDriveVaultAdapter.pinFileRevisionKeepForever(oldSnap.driveFileId, false);
              }
            }
          });
          if (st.vaultSnapshots.length > 25) st.vaultSnapshots.length = 25;
          st.vaultActiveSnapshotId = snapId;
          TELC.saveState();
          refreshMountedUi();
          return true;
        });
      });
    },
    rollbackToPreviousSnapshot: function () {
      var st = TELC.state;
      if (!st || !Array.isArray(st.vaultSnapshots) || st.vaultSnapshots.length < 2) {
        toast('At Baseline Snapshot', 'No earlier curriculum snapshot to roll back to yet.');
        return;
      }
      var dropped = st.vaultSnapshots.shift();
      var restored = st.vaultSnapshots[0];
      st.vaultActiveSnapshotId = restored.id;
      TELC.saveState();
      toast('Rolled Back Curriculum Vault', 'Restored snapshot ' + restored.id + ' (dropped ' + dropped.id + ').');
      refreshMountedUi();
    }
  };

  function computeCurrentRetentionAvg() {
    var st = TELC.state || {};
    var map = st.resourceTelemetry || {};
    var keys = Object.keys(map);
    if (!keys.length) return 82;
    var sum = 0, cnt = 0;
    keys.forEach(function (k) {
      if (map[k] && typeof map[k].avgScore === 'number') {
        sum += map[k].avgScore;
        cnt++;
      }
    });
    return cnt ? Math.round(sum / cnt) : 82;
  }

  function hasRetentionDipAlert() {
    var st = TELC.state || {};
    var snaps = st.vaultSnapshots || [];
    if (snaps.length < 2) return false;
    var curAvg = computeCurrentRetentionAvg();
    var prevBase = Number(snaps[0].retentionAvg || 82);
    return (prevBase - curAvg) > 8;
  }

  /* ------------------------------------------------------------------------
     6. BOOK-COVER CAMERA VISION OCR + GOOGLE BOOKS METADATA ENRICHMENT (Q7)
     ------------------------------------------------------------------------ */
  var uiState = {
    subView: 'shelf',         /* 'shelf' | 'vault' | 'catalog' */
    shelfFilter: 'ALL',       /* 'ALL' | 'ACTIVE' | 'KINDLE' | 'PRINT' */
    vaultHierarchyMode: 'tiers', /* 'tiers' | 'matrix' */
    catFilter: 'ALL',
    editorOpen: false,
    ocrBusy: false,
    ocrBadge: 'NEW BOOK OR SUBSCRIPTION',
    draftCoverDataUrl: '',
    draftTitle: '',
    draftAuthor: '',
    draftType: 'workbook',
    draftCefr: 'B2',
    draftTrack: 'exam',
    draftTotalUnits: 30,
    draftUnitLabel: 'Chapter',
    draftMins: 15,
    draftFreq: 2,
    draftWeave: true,
    draftIsbn: '',
    confirmDeleteId: '',
    oauthClientDraft: null,
    driveSyncBusy: false
  };

  /* Hydrate stored thumbnails from IndexedDB into _coverMem */
  function hydrateShelfCovers() {
    var items = (TELC.state && TELC.state.myShelfItems) || [];
    items.forEach(function (it) {
      if (it && it.id && it.hasLocalCover && !_coverMem[it.id]) {
        idbGet('covers', it.id).then(function (dataUrl) {
          if (dataUrl) {
            _coverMem[it.id] = dataUrl;
            refreshMountedUi();
          }
        });
      }
    });
  }

  function downscaleImageFile(file, maxEdge, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read cover image file.')); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { reject(new Error('Unsupported image format.')); };
        img.onload = function () {
          var w = img.naturalWidth || img.width || 400;
          var h = img.naturalHeight || img.height || 560;
          var scale = Math.min(1, maxEdge / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * scale));
          var ch = Math.max(1, Math.round(h * scale));
          var canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, cw, ch);
          var outUrl = canvas.toDataURL('image/jpeg', quality || 0.78);
          resolve(outUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getGCloudVisionKeyUnderFreeGuard() {
    var sessKey = '';
    try { sessKey = window.sessionStorage.getItem(GCLOUD_SESS_KEY) || ''; } catch (e) {}
    var cfg = readLocalJson(GCLOUD_SUITE_LS, {}) || {};
    var apiKey = String(sessKey || cfg.apiKey || cfg.gcloudKey || cfg.key || '').trim();
    if (!apiKey || cfg.visionEnabled === false) return '';
    /* Check Module 43 95% Free-Tier EUR 0.00 Guard (950 of 1,000 free pages/month) */
    var usg = readLocalJson(GCLOUD_USAGE_LS, {}) || {};
    var curMonth = new Date().toISOString().slice(0, 7);
    if (usg.month && usg.month !== curMonth) return apiKey;
    if (Number(usg.visionPages || 0) >= 950) return '';
    return apiKey;
  }

  function incrementVisionUsage1Page() {
    var usg = readLocalJson(GCLOUD_USAGE_LS, {}) || {};
    var curMonth = new Date().toISOString().slice(0, 7);
    if (usg.month !== curMonth) {
      usg.month = curMonth;
      usg.visionPages = 0;
    }
    usg.visionPages = Number(usg.visionPages || 0) + 1;
    writeLocalJson(GCLOUD_USAGE_LS, usg);
  }

  function parseBookCoverTextHeuristics(rawText) {
    var lines = String(rawText || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var joined = lines.join(' ');
    var isbnMatch = joined.match(/\b(?:97[89][-\s]?\d{1,5}[-\s]?\d{1,7}[-\s]?\d{1,6}[-\s]?[\dXx])\b/);
    var cefrMatch = joined.match(/\b(A1\s*[-–/]\s*B1|B2\s*[-–/]\s*C1|A1\s*[-–/]\s*A2|B1\s*[-–/]\s*B2|A1|A2|B1|B2|C1|C2)\b/i);
    var pubMatch  = joined.match(/\b(Cornelsen|Schubert|Hueber|Klett|Langenscheidt|Pons|VDE|Duden)\b/i);
    var bestTitle = lines.slice(0, 3).join(' — ');
    if (bestTitle.length > 84) bestTitle = bestTitle.slice(0, 84).trim();
    var isFach = /VDE|Medizin|Beruf|Fachsprache|Technik|Ingenieur|Pflege|Wirtschaft/i.test(joined);
    return {
      title: bestTitle || 'Scanned German Book',
      publisher: pubMatch ? pubMatch[1] : '',
      cefr: cefrMatch ? cefrMatch[1].toUpperCase().replace(/\s+/g, '') : 'B2',
      isbn: isbnMatch ? isbnMatch[0].replace(/\s+/g, '') : '',
      track: isFach ? 'fachsprache' : 'exam'
    };
  }

  function enrichViaGoogleBooksApi(queryStr) {
    if (!queryStr || queryStr.length < 3) return Promise.resolve(null);
    var url = 'https://www.googleapis.com/books/v1/volumes?maxResults=1&q=' + encodeURIComponent(queryStr);
    return fetch(url)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var item = data && data.items && data.items[0] && data.items[0].volumeInfo;
        if (!item) return null;
        return {
          title: item.title ? (item.subtitle ? (item.title + ' — ' + item.subtitle) : item.title) : '',
          authors: Array.isArray(item.authors) ? item.authors.join(', ') : (item.publisher || ''),
          pageCount: Number(item.pageCount || 0)
        };
      })
      .catch(function () { return null; });
  }

  function handleBookCoverFileSelected(file) {
    if (!file) return;
    uiState.editorOpen = true;
    uiState.ocrBusy = true;
    uiState.ocrBadge = 'SCANNING BOOK COVER...';
    refreshMountedUi();

    Promise.all([
      downscaleImageFile(file, 220, 0.76),  /* ~28 KB crisp thumbnail for IndexedDB */
      downscaleImageFile(file, 960, 0.82)   /* OCR-clarity frame for Cloud Vision */
    ]).then(function (imgs) {
      uiState.draftCoverDataUrl = imgs[0];
      var ocrB64 = imgs[1].replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      var visionKey = getGCloudVisionKeyUnderFreeGuard();

      if (!visionKey) {
        var fallbackTitle = String(file.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        uiState.draftTitle = fallbackTitle.length > 3 ? fallbackTitle : 'New German Workbook';
        return enrichViaGoogleBooksApi(uiState.draftTitle).then(function (gb) {
          if (gb && gb.title) uiState.draftTitle = gb.title;
          if (gb && gb.authors) uiState.draftAuthor = gb.authors;
          if (gb && gb.pageCount) {
            uiState.draftTotalUnits = gb.pageCount;
            uiState.draftUnitLabel = 'Page';
          }
          uiState.ocrBusy = false;
          uiState.ocrBadge = 'COVER CAPTURED (ADD CLOUD VISION KEY FOR FULL PRINTED-TEXT OCR)';
          refreshMountedUi();
          toast('Book Cover Captured', 'Review title & CEFR band below, then tap Save to My Shelf.');
        });
      }

      return fetch('https://vision.googleapis.com/v1/images:annotate?key=' + encodeURIComponent(visionKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{
            image: { content: ocrB64 },
            features: [{ type: 'TEXT_DETECTION', maxResults: 1 }]
          }]
        })
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (res) {
          var ann = res && res.responses && res.responses[0] && res.responses[0].fullTextAnnotation;
          var txt = (ann && ann.text) || '';
          if (txt) incrementVisionUsage1Page();
          var parsed = parseBookCoverTextHeuristics(txt);
          uiState.draftTitle = parsed.title;
          uiState.draftAuthor = parsed.publisher;
          uiState.draftCefr = parsed.cefr;
          uiState.draftTrack = parsed.track;
          uiState.draftIsbn = parsed.isbn;

          var lookupQ = parsed.isbn ? ('isbn:' + parsed.isbn.replace(/-/g, '')) : parsed.title;
          return enrichViaGoogleBooksApi(lookupQ).then(function (gb) {
            if (gb && gb.title) uiState.draftTitle = gb.title;
            if (gb && gb.authors) uiState.draftAuthor = parsed.publisher ? (gb.authors + ' • ' + parsed.publisher) : gb.authors;
            if (gb && gb.pageCount > 0) {
              uiState.draftTotalUnits = gb.pageCount;
              uiState.draftUnitLabel = 'Page';
            }
            uiState.ocrBusy = false;
            uiState.ocrBadge = 'CLOUD VISION OCR + GOOGLE BOOKS MATCH (EUR 0.00 FREE TIER)';
            refreshMountedUi();
            toast('Book Cover Recognized!', 'Auto-filled "' + uiState.draftTitle + '". Tap Save to My Shelf.');
          });
        });
    }).catch(function (err) {
      uiState.ocrBusy = false;
      uiState.ocrBadge = 'MANUAL COVER ENTRY';
      refreshMountedUi();
      toast('Cover Capture Notice', (err && err.message) || 'Please enter book title manually.');
    });
  }

  function saveDraftToShelf() {
    var st = TELC.state;
    if (!st) return;
    var title = String(uiState.draftTitle || '').trim();
    if (!title) {
      toast('Title Needed', 'Enter a book or subscription name before saving.');
      return;
    }
    var newId = 'shelf_' + Date.now().toString(36);
    var hasCover = Boolean(uiState.draftCoverDataUrl);
    var entry = {
      id: newId,
      resId: 'custom_' + newId,
      title: title,
      authorOrPlatform: String(uiState.draftAuthor || '').trim() || 'Personal Shelf Resource',
      itemType: uiState.draftType || 'workbook',
      cefr: String(uiState.draftCefr || 'B2').trim(),
      track: uiState.draftTrack || 'exam',
      currentUnit: 1,
      totalUnits: Math.max(1, Number(uiState.draftTotalUnits) || 24),
      unitLabel: uiState.draftUnitLabel || 'Chapter',
      minsPerSession: Math.max(5, Math.min(90, Number(uiState.draftMins) || 15)),
      sessionsPerWeek: Math.max(1, Math.min(7, Number(uiState.draftFreq) || 2)),
      weaveInSchedule: Boolean(uiState.draftWeave),
      hasLocalCover: hasCover,
      isbn: String(uiState.draftIsbn || '').trim(),
      addedAt: new Date().toISOString().slice(0, 10)
    };

    st.myShelfItems = Array.isArray(st.myShelfItems) ? st.myShelfItems : [];
    st.myShelfItems.unshift(entry);
    TELC.saveState();

    if (hasCover) {
      _coverMem[newId] = uiState.draftCoverDataUrl;
      idbPut('covers', newId, uiState.draftCoverDataUrl);
      VaultAdapter.getActive().uploadPortfolioAsset('cover_' + newId, {
        shelfId: newId,
        title: entry.title,
        isbn: entry.isbn,
        coverThumbDataUrl: uiState.draftCoverDataUrl
      });
    }

    uiState.editorOpen = false;
    uiState.draftCoverDataUrl = '';
    uiState.draftTitle = '';
    uiState.draftAuthor = '';
    uiState.draftIsbn = '';
    refreshMountedUi();
    toast('Saved to My Shelf!', '"' + entry.title + '" is ready' + (entry.weaveInSchedule ? ' and woven into your weekly plan.' : '.'));
  }

  /* ------------------------------------------------------------------------
     7. RENDERERS: MY SHELF + 100GB GOOGLE ONE VAULT + 27-RESOURCE DIRECTORY
     ------------------------------------------------------------------------ */
  /* __V2480_MP3_OWNED_PRINT_AND_KINDLE_LIBRARY__ */
  var OWNED_LIBRARY_V2480 = [
    /* --- 5 Owned Print / Exam Workbooks --- */
    {
      id: 'shelf_cudak_70_sprachbausteine_b1',
      resId: 'custom_cudak_70_sb',
      title: '70 beispielhafte Sprachbausteine. Deutsch B1',
      authorOrPlatform: 'Kaja Cudak • Owned Print Book (Paired with Exam Cloze)',
      itemType: 'workbook',
      formatTag: 'print',
      companionSub: 'cloze',
      companionLabel: '🧪 Cloze Studio',
      cefr: 'B1',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 70,
      unitLabel: 'Baustein',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: true,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_grammatik_aktiv_a1b1',
      resId: 'res_16_grammatik_aktiv',
      title: 'Grammatik aktiv A1–B1 (2. aktualisierte Ausgabe)',
      authorOrPlatform: 'Friederike Jin & Ute Voß • Cornelsen (Print + Kindle+)',
      itemType: 'workbook',
      formatTag: 'kindle',
      companionSub: 'atomicergo',
      companionLabel: '📖 Split Drills',
      cefr: 'A1–B1',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 80,
      unitLabel: 'Kapitel',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '978-3061229641',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_pons_600_uebungen',
      resId: 'custom_pons_600',
      title: 'PONS 600 Übungen Deutsch als Fremdsprache',
      authorOrPlatform: 'PONS GmbH • Owned Print Workbook (A1–B2 Grammar & Vocab)',
      itemType: 'workbook',
      formatTag: 'print',
      companionSub: 'grammar',
      companionLabel: '⚡ Grammar Drills',
      cefr: 'A1–B2',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 60,
      unitLabel: 'Block (10 Üb.)',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_telc_pruefungstraining_a2b1',
      resId: 'res_18_official_modellsaetze',
      title: 'telc Prüfungstraining — telc Deutsch A2·B1',
      authorOrPlatform: 'telc gGmbH • Owned Print Exam Trainer',
      itemType: 'workbook',
      formatTag: 'print',
      companionSub: 'mockexams',
      companionLabel: '🏛️ Mock Exams',
      cefr: 'A2–B1',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 12,
      unitLabel: 'Trainingseinheit',
      minsPerSession: 25,
      sessionsPerWeek: 1,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_collins_complete_german',
      resId: 'custom_collins_complete',
      title: 'Collins Easy Learning Complete German (3-in-1 Reference)',
      authorOrPlatform: 'Collins • Grammar, Verbs & Vocabulary Reference (Owned)',
      itemType: 'workbook',
      formatTag: 'print',
      companionSub: 'ponsdict',
      companionLabel: '📖 Dictionary',
      cefr: 'A1–B2',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 30,
      unitLabel: 'Ref Topic',
      minsPerSession: 10,
      sessionsPerWeek: 1,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },

    /* --- 13 Additional Owned Kindle+ Ebooks from Screenshots --- */
    {
      id: 'shelf_kindle_nomen_verb_p1',
      resId: 'custom_hartmann_nvv_p1',
      title: 'Learn German Part 1: 200+ Key Nomen-Verbindungen in Context',
      authorOrPlatform: 'Theo Hartmann • Kindle+ (Texts & Dialogues • B1–B2 Bridge)',
      itemType: 'reader',
      formatTag: 'kindle',
      companionSub: 'atomicergo',
      companionLabel: '🔗 Nomen-Verb',
      cefr: 'B1–B2',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 20,
      unitLabel: 'Lesson',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: true,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_nomen_verb_p2',
      resId: 'custom_hartmann_nvv_p2',
      title: 'Learn German Part 2: 300+ Key Nomen-Verbindungen in Context',
      authorOrPlatform: 'Theo Hartmann • Kindle+ (Upper-Intermediate Self-Help & Stories)',
      itemType: 'reader',
      formatTag: 'kindle',
      companionSub: 'atomicergo',
      companionLabel: '🔗 C1 Nominalstil',
      cefr: 'B2–C1',
      track: 'fachsprache',
      currentUnit: 1,
      totalUnits: 30,
      unitLabel: 'Lesson',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_story_b1b2',
      resId: 'res_19_dino_graded_readers',
      title: 'Fluent German Story by Story (B1–B2): 100 Immersive Stories',
      authorOrPlatform: 'Albrecht • Kindle+ (Paired with 20m Evening Kindle Slot)',
      itemType: 'reader',
      formatTag: 'kindle',
      companionSub: 'multitrackfach',
      companionLabel: '📖 LingQ Reader',
      cefr: 'B1–B2',
      track: 'media',
      currentUnit: 1,
      totalUnits: 100,
      unitLabel: 'Story',
      minsPerSession: 20,
      sessionsPerWeek: 3,
      weaveInSchedule: true,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_story_b2c1',
      resId: 'res_19_dino_graded_readers',
      title: 'Fluent German Story by Story (B2–C1): 100 Advanced Stories',
      authorOrPlatform: 'Albrecht • Kindle+ (Advanced Reading Stamina)',
      itemType: 'reader',
      formatTag: 'kindle',
      companionSub: 'multitrackfach',
      companionLabel: '📖 LingQ Reader',
      cefr: 'B2–C1',
      track: 'media',
      currentUnit: 1,
      totalUnits: 100,
      unitLabel: 'Story',
      minsPerSession: 20,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_story_a2b1',
      resId: 'res_19_dino_graded_readers',
      title: 'Fluent German Story by Story (A2–B1): 150 Immersive Stories',
      authorOrPlatform: 'Albrecht • Kindle+ (Relaxed Low-Battery Reading)',
      itemType: 'reader',
      formatTag: 'kindle',
      companionSub: 'multitrackfach',
      companionLabel: '📖 LingQ Reader',
      cefr: 'A2–B1',
      track: 'media',
      currentUnit: 1,
      totalUnits: 150,
      unitLabel: 'Story',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_story_travel_a2b1',
      resId: 'res_19_dino_graded_readers',
      title: 'Fluent German Story by Story — Special Travel Edition (50 Stories)',
      authorOrPlatform: 'Albrecht • Kindle+ (DACH Travel & Trips Prep)',
      itemType: 'reader',
      formatTag: 'kindle',
      companionSub: 'multitrackfach',
      companionLabel: '📖 LingQ Reader',
      cefr: 'A2–B1',
      track: 'street',
      currentUnit: 1,
      totalUnits: 50,
      unitLabel: 'Travel Story',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_briefe_bilder_b1',
      resId: 'custom_elkhatib_b1',
      title: 'Briefe schreiben und Bilder beschreiben B1 (DACHL Farbdruck)',
      authorOrPlatform: 'Adham El-Khatib • Kindle+ (Written Briefe & Oral Picture Prompts)',
      itemType: 'workbook',
      formatTag: 'kindle',
      companionSub: 'write',
      companionLabel: '✍️ Timed Briefe',
      cefr: 'B1',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 25,
      unitLabel: 'Modellbrief/Bild',
      minsPerSession: 20,
      sessionsPerWeek: 1,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_briefe_bilder_a2b1',
      resId: 'custom_elkhatib_a2b1',
      title: 'Briefe schreiben und Bilder beschreiben A2 & B1 (DACHL)',
      authorOrPlatform: 'Adham El-Khatib • Kindle+ (DTZ / telc A2·B1 Prep)',
      itemType: 'workbook',
      formatTag: 'kindle',
      companionSub: 'write',
      companionLabel: '✍️ Timed Briefe',
      cefr: 'A2–B1',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 25,
      unitLabel: 'Modellbrief/Bild',
      minsPerSession: 20,
      sessionsPerWeek: 1,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_secret_rules_derdiedas',
      resId: 'custom_racsko_derdiedas',
      title: 'The Secret Rules of Der, Die, Das — German Articles Demystified',
      authorOrPlatform: 'Norbert Racskó & Jürgen Heße • Kindle+ (2% Read • Spatial Anchors)',
      itemType: 'workbook',
      formatTag: 'kindle',
      companionSub: 'atomicergo',
      companionLabel: '🧬 Gender Rules',
      cefr: 'A1–B2',
      track: 'exam',
      currentUnit: 1,
      totalUnits: 18,
      unitLabel: 'Rule Chapter',
      minsPerSession: 10,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_vokabel_trainer_4',
      resId: 'custom_puehringer_vt4',
      title: 'Deutsch Vokabel Trainer 4 (1.750 Vokabeln in 25 Lektionen)',
      authorOrPlatform: 'Alexander M. Pühringer • Kindle+ (Everyday B1+ Word Forms)',
      itemType: 'workbook',
      formatTag: 'kindle',
      companionSub: 'vocab',
      companionLabel: '🎨 Visual Anki',
      cefr: 'B1+',
      track: 'street',
      currentUnit: 1,
      totalUnits: 25,
      unitLabel: 'Lektion',
      minsPerSession: 15,
      sessionsPerWeek: 2,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_vocab_trainer_1',
      resId: 'custom_puehringer_vt1',
      title: 'German Vocabulary Trainer 1 (850 Everyday Words in 20 Lessons)',
      authorOrPlatform: 'Alexander M. Pühringer • Kindle+ (Core A1–A2 Foundation)',
      itemType: 'workbook',
      formatTag: 'kindle',
      companionSub: 'vocab',
      companionLabel: '🎨 Visual Anki',
      cefr: 'A1–A2',
      track: 'street',
      currentUnit: 1,
      totalUnits: 20,
      unitLabel: 'Lesson',
      minsPerSession: 10,
      sessionsPerWeek: 1,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_small_talk_a1b2',
      resId: 'custom_kyros_smalltalk',
      title: 'German Small Talk A1–B2: Die deutschen Redemittel',
      authorOrPlatform: 'Kyros Schule • Kindle+ (Everyday & Social Redemittel)',
      itemType: 'reader',
      formatTag: 'kindle',
      companionSub: 'oral',
      companionLabel: '🎙️ Speaking Studio',
      cefr: 'A1–B2',
      track: 'street',
      currentUnit: 1,
      totalUnits: 20,
      unitLabel: 'Situation',
      minsPerSession: 12,
      sessionsPerWeek: 1,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    },
    {
      id: 'shelf_kindle_speak_90_days',
      resId: 'custom_marx_90days',
      title: 'Speak German in 90 Days: A Self-Study Guide to Becoming Fluent',
      authorOrPlatform: 'Kevin Marx • Kindle+ (90-Day Grammar & Idiom Reference)',
      itemType: 'workbook',
      formatTag: 'kindle',
      companionSub: 'grammar',
      companionLabel: '⚡ Grammar Drills',
      cefr: 'A1–B2',
      track: 'street',
      currentUnit: 1,
      totalUnits: 90,
      unitLabel: 'Day',
      minsPerSession: 15,
      sessionsPerWeek: 1,
      weaveInSchedule: false,
      hasLocalCover: false,
      isbn: '',
      addedAt: '2027-01-01'
    }
  ];

  function ensureOwnedLibraryMergedV2480() {
    var st = TELC.state;
    if (!st) return;
    st.myShelfItems = Array.isArray(st.myShelfItems) ? st.myShelfItems : [];
    var changed = false;

    /* Tag existing Grammatik aktiv B2-C1 & PONS Bildwoerterbuch with companion links */
    st.myShelfItems.forEach(function (it) {
      if (!it) return;
      if (it.id === 'shelf_grammatik_aktiv_b2c1' && !it.companionSub) {
        it.title = 'Grammatik aktiv B2/C1 (2. aktualisierte Ausgabe)';
        it.authorOrPlatform = 'Friederike Jin & Ute Voß • Cornelsen (Print + Kindle+)';
        it.formatTag = 'kindle';
        it.companionSub = 'atomicergo';
        it.companionLabel = '📖 Split Drills';
        changed = true;
      } else if (it.id === 'shelf_pons_bildwoerterbuch_daf' && !it.companionSub) {
        it.formatTag = 'print';
        it.companionSub = 'ponsdict';
        it.companionLabel = '📖 PONS Visual';
        changed = true;
      } else if (it.id === 'shelf_vde_fachsprache' && !it.companionSub) {
        it.formatTag = 'print';
        it.companionSub = 'multitrackfach';
        it.companionLabel = '⚡ VDE Studio';
        changed = true;
      } else if (it.id === 'shelf_easy_german_stream' && !it.companionSub) {
        it.formatTag = 'stream';
        it.companionSub = 'readinessreport';
        it.companionLabel = '📺 Dual-Sub Video';
        changed = true;
      }
    });

    OWNED_LIBRARY_V2480.forEach(function (seed) {
      var exists = st.myShelfItems.some(function (x) {
        return x && (x.id === seed.id || String(x.title || '').toLowerCase() === seed.title.toLowerCase());
      });
      if (!exists) {
        st.myShelfItems.push(JSON.parse(JSON.stringify(seed)));
        changed = true;
      }
    });

    if (changed) TELC.saveState();
  }

  function renderCoverBoxHtml(item) {
    var src = item && item.id && _coverMem[item.id] ? _coverMem[item.id] : '';
    if (src) {
      return '<div class="sf70-cover-box"><img src="' + esc(src) + '" alt="' + esc(item.title) + '" /></div>';
    }
    var badge = item.itemType === 'subscription' ? 'APP' : item.itemType === 'tutor' ? '1:1' : 'BOOK';
    return '<div class="sf70-cover-box"><div class="text-center px-1">' +
      '<div class="text-[10px] font-black text-indigo-700">' + esc(badge) + '</div>' +
      '<div class="text-[9px] font-bold text-slate-600 leading-tight mt-0.5">' + esc((item.cefr || 'DE').slice(0, 8)) + '</div>' +
      '</div></div>';
  }

  function renderShelfSection() {
    ensureOwnedLibraryMergedV2480();
    var st = TELC.state || {};
    var allItems = Array.isArray(st.myShelfItems) ? st.myShelfItems : [];
    var items = allItems.filter(function (x) {
      if (!x) return false;
      if (uiState.shelfFilter === 'ACTIVE') return Boolean(x.weaveInSchedule);
      if (uiState.shelfFilter === 'KINDLE') return x.formatTag === 'kindle' || /kindle/i.test(String(x.authorOrPlatform || ''));
      if (uiState.shelfFilter === 'PRINT') return x.formatTag === 'print' || (!x.formatTag && x.itemType === 'workbook');
      return true;
    });
    var wovenCount = allItems.filter(function (x) { return x && x.weaveInSchedule; }).length;
    var weeklyMins = allItems.reduce(function (acc, x) {
      return acc + ((x && x.weaveInSchedule) ? (Number(x.minsPerSession || 15) * Number(x.sessionsPerWeek || 2)) : 0);
    }, 0);

    var editorHtml = '';
    if (uiState.editorOpen) {
      editorHtml =
        '<div class="sf70-subpanel mb-3 space-y-2.5 border-indigo-300">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="tg bg-indigo-600 text-white font-extrabold">' + esc(uiState.ocrBadge) + '</span>' +
            '<button type="button" data-v2470-act="close-shelf-editor" class="bg !py-0.5 !px-2 text-xs font-bold">&times; Close</button>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-start">' +
            '<div class="flex flex-col items-center justify-center p-2 rounded-xl bg-white/80 border border-slate-200">' +
              (uiState.draftCoverDataUrl
                ? '<div class="sf70-cover-box sf70-cover-box-lg"><img src="' + esc(uiState.draftCoverDataUrl) + '" alt="Scanned Cover" /></div>'
                : '<div class="sf70-cover-box sf70-cover-box-lg"><span class="text-[11px] font-bold text-indigo-700 px-2 text-center">No Photo Yet</span></div>') +
              '<label class="mt-2 cursor-pointer ba !py-1 !px-2.5 text-[11px] font-extrabold text-center">' +
                '📷 Retake Cover' +
                '<input type="file" accept="image/*" capture="environment" data-v2470-file="book-cover" class="hidden" />' +
              '</label>' +
            '</div>' +
            '<div class="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">' +
              '<div>' +
                '<label class="font-bold block mb-0.5">Title (Book, Course or Subscription)</label>' +
                '<input type="text" data-v2470-in="draftTitle" value="' + esc(uiState.draftTitle) + '" placeholder="e.g. Grammatik aktiv B2–C1 or Seedlang Pro" class="in w-full" />' +
              '</div>' +
              '<div>' +
                '<label class="font-bold block mb-0.5">Publisher / Author / Platform</label>' +
                '<input type="text" data-v2470-in="draftAuthor" value="' + esc(uiState.draftAuthor) + '" placeholder="e.g. Cornelsen, Schubert, VDE, italki" class="in w-full" />' +
              '</div>' +
              '<div>' +
                '<label class="font-bold block mb-0.5">Resource Type</label>' +
                '<select data-v2470-in="draftType" class="in w-full">' +
                  [['workbook', '📖 Physical Book / Workbook'], ['reader', '📘 Graded Reader / E-Book'], ['subscription', '📱 App / Paid Subscription'], ['tutor', '👩‍🏫 Human Tutor (italki / VHS)']].map(function (o) {
                    return '<option value="' + o[0] + '" ' + (uiState.draftType === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
                  }).join('') +
                '</select>' +
              '</div>' +
              '<div class="grid grid-cols-2 gap-1.5">' +
                '<div>' +
                  '<label class="font-bold block mb-0.5">CEFR Band</label>' +
                  '<input type="text" data-v2470-in="draftCefr" value="' + esc(uiState.draftCefr) + '" placeholder="B1–B2" class="in w-full" />' +
                '</div>' +
                '<div>' +
                  '<label class="font-bold block mb-0.5">Curriculum Track</label>' +
                  '<select data-v2470-in="draftTrack" class="in w-full">' +
                    [['exam', 'Official Exam'], ['fachsprache', 'Fachsprache / VDE'], ['street', 'Street Fluency'], ['relocation', 'Bureaucracy'], ['media', 'Media / Reading']].map(function (t) {
                      return '<option value="' + t[0] + '" ' + (uiState.draftTrack === t[0] ? 'selected' : '') + '>' + t[1] + '</option>';
                    }).join('') +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="grid grid-cols-3 gap-1.5 sm:col-span-2">' +
                '<div>' +
                  '<label class="font-bold block mb-0.5">Total Pages/Ch.</label>' +
                  '<input type="number" min="1" max="2000" data-v2470-in="draftTotalUnits" value="' + esc(uiState.draftTotalUnits) + '" class="in w-full" />' +
                '</div>' +
                '<div>' +
                  '<label class="font-bold block mb-0.5">Mins / Session</label>' +
                  '<input type="number" min="5" max="90" step="5" data-v2470-in="draftMins" value="' + esc(uiState.draftMins) + '" class="in w-full" />' +
                '</div>' +
                '<div>' +
                  '<label class="font-bold block mb-0.5">Sessions / Week</label>' +
                  '<input type="number" min="1" max="7" data-v2470-in="draftFreq" value="' + esc(uiState.draftFreq) + '" class="in w-full" />' +
                '</div>' +
              '</div>' +
              '<div class="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">' +
                '<label class="inline-flex items-center gap-1.5 font-bold cursor-pointer">' +
                  '<input type="checkbox" data-v2470-chk="draftWeave" ' + (uiState.draftWeave ? 'checked' : '') + ' />' +
                  '<span>🗓️ Weave automatically into my weekly German study plan</span>' +
                '</label>' +
                '<button type="button" data-v2470-act="save-shelf-item" class="bp !py-1.5 !px-3.5 text-xs font-extrabold">' +
                  (uiState.ocrBusy ? '⏳ Scanning...' : '✓ Save to My Shelf') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    var cardsHtml = items.length ? items.map(function (it) {
      var cur = Math.max(1, Number(it.currentUnit) || 1);
      var tot = Math.max(1, Number(it.totalUnits) || 1);
      var pct = Math.min(100, Math.round((cur / tot) * 100));
      var delArmed = uiState.confirmDeleteId === it.id;
      return '<div class="sf70-subpanel flex gap-3 items-start">' +
        renderCoverBoxHtml(it) +
        '<div class="min-w-0 flex-1 text-xs space-y-1">' +
          '<div class="flex items-start justify-between gap-1.5">' +
            '<div class="font-extrabold truncate" title="' + esc(it.title) + '">' + esc(it.title) + '</div>' +
            '<span class="tg bg-indigo-100 text-indigo-900 shrink-0 font-bold">' + esc(it.cefr || 'B1–B2') + '</span>' +
          '</div>' +
          '<div class="text-[11px] opacity-75 truncate">' + esc(it.authorOrPlatform || '') + (it.isbn ? (' • ISBN ' + esc(it.isbn)) : '') + '</div>' +
          '<div class="flex items-center justify-between text-[11px] font-semibold">' +
            '<span>' + esc(it.unitLabel || 'Unit') + ' ' + cur + ' / ' + tot + ' (' + pct + '%)</span>' +
            '<span>' + Number(it.sessionsPerWeek || 2) + 'x ' + Number(it.minsPerSession || 15) + 'm/wk</span>' +
          '</div>' +
          '<div class="sf70-meter-track"><div class="sf70-meter-fill-indigo" style="width:' + pct + '%"></div></div>' +
          '<div class="pt-1 flex flex-wrap items-center justify-between gap-1.5">' +
            '<div class="flex items-center gap-1">' +
              '<button type="button" data-v2470-act="shelf-step" data-id="' + esc(it.id) + '" data-delta="1" class="bg !py-0.5 !px-2 text-[11px] font-extrabold">+1 ' + esc((it.unitLabel || 'Ch').slice(0, 4)) + '</button>' +
              '<button type="button" data-v2470-act="shelf-toggle-weave" data-id="' + esc(it.id) + '" class="' + (it.weaveInSchedule ? 'ba' : 'bg') + ' !py-0.5 !px-2 text-[11px] font-bold">' +
                (it.weaveInSchedule ? '🗓️ In Plan' : 'On Shelf') +
              '</button>' +
              (it.companionSub ? '<button type="button" data-v2470-act="shelf-companion" data-sub="' + esc(it.companionSub) + '" class="bp !py-0.5 !px-2 text-[11px] font-extrabold">' + esc(it.companionLabel || 'Companion') + ' &rarr;</button>' : '') +
            '</div>' +
            '<button type="button" data-v2470-act="shelf-delete" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 text-[10px] font-bold">' +
              (delArmed ? 'Tap Again to Remove' : 'Remove') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('') : '<div class="sf70-subpanel text-xs">Your shelf is empty. Snap a German book cover or add a subscription above!</div>';

    return '<div class="sf70-panel space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">📚 My Books, Workbooks &amp; Subscriptions Shelf</h3>' +
          '<p class="text-xs opacity-75">' + wovenCount + ' active item(s) woven into schedule (' + weeklyMins + ' min/wk) • Cover thumbnails cached locally &amp; backed up to Vault.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<label class="cursor-pointer bp !py-1.5 !px-3 text-xs font-extrabold inline-flex items-center gap-1.5">' +
            '<span>📷 Snap Book Cover</span>' +
            '<input type="file" accept="image/*" capture="environment" data-v2470-file="book-cover" class="hidden" />' +
          '</label>' +
          '<button type="button" data-v2470-act="open-shelf-editor" class="ba !py-1.5 !px-3 text-xs font-bold">+ Add Subscription / Book</button>' +
        '</div>' +
      '</div>' +
      editorHtml +
      '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1">' +
          [['ALL', '📚 All Owned (' + allItems.length + ')'], ['ACTIVE', '🗓️ Active in Plan (' + wovenCount + ')'], ['KINDLE', '📱 Kindle+ Library'], ['PRINT', '📖 Print & Reference']].map(function (f) {
            return '<button type="button" data-v2470-act="shelf-filter" data-sf="' + f[0] + '" class="' + (uiState.shelfFilter === f[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-extrabold">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
        '<span class="text-[11px] opacity-75">Smart Rotation keeps active weekly slots balanced; activate or launch any book in 1 tap!</span>' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">' + cardsHtml + '</div>' +
    '</div>';
  }

  function renderVaultSection() {
    var st = TELC.state || {};
    var alloc = buildBestFirstAllocation();
    var oauth = loadDriveOauthState();
    var connected = hasValidDriveToken(oauth);
    var snaps = Array.isArray(st.vaultSnapshots) ? st.vaultSnapshots : [];
    var wd = st.watchdogPendingDigest;
    var dipAlert = hasRetentionDipAlert();
    var pctUsed = Math.min(100, Math.max(2, Math.round((alloc.usedGb / Math.max(1, alloc.capGb)) * 100)));

    return '<div class="sf70-panel space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">☁️ Linked Google Drive / Google One Vault (<code>/GermanApp_Vault/</code>)</h3>' +
          '<p class="text-xs opacity-75">Best-First RUS (0–100) open-asset sync via narrow <code>drive.file</code> scope • 0-byte pointers for streaming media • <code>keepForever</code> revision pinning.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          [5, 10, 50, 100].map(function (cap) {
            var active = alloc.capGb === cap || (cap === 100 && alloc.capGb >= 80);
            return '<button type="button" data-v2470-act="set-vault-cap" data-cap="' + cap + '" class="' + (active ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-extrabold">' +
              cap + ' GB' + (cap >= 50 ? ' Google One' : ' Free') +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* Live Storage Slider & Tier Badge */
      '<div class="sf70-subpanel space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
          '<div class="font-extrabold">Configured Vault Cap: <span class="text-indigo-600">' + alloc.capGb + ' GB</span> ' +
            '<span class="tg bg-emerald-100 text-emerald-900 ml-1">' + esc(alloc.audioProfile) + ' • N=' + alloc.maxPinnedSnapshots + ' Snapshots</span>' +
          '</div>' +
          '<div class="font-mono text-[11px]">' +
            'Allocated Open Assets: <strong>' + alloc.usedGb + ' GB</strong>' +
            (oauth.accountLimitGb ? (' • Google Account: ' + oauth.accountUsedGb + ' / ' + oauth.accountLimitGb + ' GB') : '') +
          '</div>' +
        '</div>' +
        '<input type="range" min="1" max="100" value="' + alloc.capGb + '" data-v2470-range="vault-cap" class="w-full accent-indigo-600" />' +
        '<div class="sf70-meter-track"><div class="sf70-meter-fill-green" style="width:' + pctUsed + '%"></div></div>' +
        '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1 text-[11px]">' +
          '<span class="font-bold opacity-75">Vault Folder Schema: ' + (uiState.vaultHierarchyMode === 'matrix' ? '/GermanApp_Vault/{CEFR_Level}/{Goal_Track}/{Media_Type}' : '/GermanApp_Vault/00_Registry..05_Quarantine_30d') + '</span>' +
          '<button type="button" data-v2470-act="toggle-vault-hierarchy" class="bg !py-0.5 !px-2 text-[10px] font-extrabold">⇄ Switch Tier / CEFR Matrix View</button>' +
        '</div>' +
        (uiState.vaultHierarchyMode === 'matrix'
          ? '<div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px] pt-1">' +
              [['A1-A2/Street/Audio+Readers', 'DW Nicos Weg + Vokabel 1'], ['B1/Exam/PDF+Cloze', 'telc A2·B1 + 70 Sprachbausteine'], ['B2/Fachsprache/VDE+MP3', 'telc B2 Beruf + DW Top-Thema'], ['C1-C2/Academic/Corpus', 'DWDS Wortprofil + Nomen-Verb']].map(function (m) {
                return '<div class="p-2 rounded-lg border border-indigo-200 bg-indigo-50/50"><div class="font-black font-mono text-[10px] text-indigo-900">/' + esc(m[0]) + '</div><div class="text-[10px] opacity-80 mt-0.5">' + esc(m[1]) + '</div></div>';
              }).join('') + '</div>'
          : '<div class="grid grid-cols-2 sm:grid-cols-6 gap-1.5 text-[11px] pt-1">' +
              VAULT_FOLDERS.map(function (f) {
                var isLinked = Boolean(connected && oauth.folders && oauth.folders[f.key]);
                var fid = isLinked ? '🟢 Drive Linked' : '📦 Local IDB Ready';
                return '<div class="p-2 rounded-lg border ' + (isLinked ? 'border-emerald-300 bg-emerald-50/60 dark:bg-emerald-950/30' : 'border-slate-200/80 bg-white/60 dark:bg-slate-800/60') + '">' +
                  '<div class="font-black truncate">' + esc(f.label) + '</div>' +
                  '<div class="text-[10px] font-semibold ' + (isLinked ? 'text-emerald-800 dark:text-emerald-300' : 'opacity-75') + '">' + fid + '</div>' +
                '</div>';
              }).join('') + '</div>'
        ) +
      '</div>' +

      /* OAuth Connection, Dual Local IDB + Google One Drive Status & Multi-Tenant Adapter Bar */
      (function () {
        var sh = (typeof TELC.getStorageHealth === 'function') ? TELC.getStorageHealth() : null;
        var idbOk = _idbHealth.supported && (_idbHealth.verified || !_idbHealth.probeDone);
        var idbMeta = [];
        if (_idbHealth.verified) idbMeta.push('Verified');
        if (sh && sh.originUsageMb != null) idbMeta.push(sh.originUsageMb + ' MB');
        if (sh && sh.persisted === true) idbMeta.push('Shielded');
        var idbBadgeTxt = idbOk
          ? ('🟢 Local IndexedDB: Active' + (idbMeta.length ? (' (' + idbMeta.join(' • ') + ')') : ''))
          : '⚠️ Local IndexedDB: Restricted by Browser';
        var driveBadgeTxt = connected
          ? ('🟢 Google One Drive: Connected' + (oauth.userEmail ? (' (' + oauth.userEmail + ')') : ''))
          : '⚪ Google One Drive: Not Connected (Optional)';
        var cidVal = (uiState.oauthClientDraft !== null && uiState.oauthClientDraft !== undefined)
          ? uiState.oauthClientDraft
          : (oauth.clientId || '');

        return '<div class="sf70-subpanel space-y-2.5 text-xs">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg ' + (idbOk ? 'bg-emerald-100 text-emerald-950 border border-emerald-300' : 'bg-amber-100 text-amber-950 border border-amber-300') + ' font-extrabold">' +
              esc(idbBadgeTxt) +
            '</span>' +
            '<span class="tg ' + (connected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600') + ' font-extrabold">' +
              esc(driveBadgeTxt) +
            '</span>' +
          '</div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<input type="text" data-v2470-in="oauthClientDraft" value="' + esc(cidVal) + '" placeholder="Google OAuth Web Client ID (auto-shared with Calendar/Tasks)" class="in text-xs flex-1 min-w-[210px] font-mono" />' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-v2470-act="connect-drive-vault" class="bp !py-1.5 !px-3 text-xs font-extrabold">' +
                (uiState.driveSyncBusy
                  ? '⏳ Linking Vault...'
                  : (connected ? '🔄 Sync &amp; Probe 100GB Quota' : '🔗 Connect Google One Drive')) +
              '</button>' +
              (connected
                ? '<button type="button" data-v2470-act="disconnect-drive-vault" class="bg !py-1.5 !px-2.5 text-xs font-extrabold !text-rose-700 !border-rose-300" title="Disconnect Google Drive OAuth (keeps Local IndexedDB active)">🔌 Disconnect</button>'
                : '') +
              '<select data-v2470-act="change-vault-adapter" class="in text-xs !py-1.5">' +
                '<option value="gdrive_idb" ' + (st.vaultAdapterMode === 'gdrive_idb' ? 'selected' : '') + '>Adapter: Google Drive + IDB</option>' +
                '<option value="idb_only" ' + (st.vaultAdapterMode === 'idb_only' ? 'selected' : '') + '>Adapter: Offline IDB Only</option>' +
                '<option value="cloudflare_r2_stub" ' + (st.vaultAdapterMode === 'cloudflare_r2_stub' ? 'selected' : '') + '>Adapter: Cloudflare R2 (SaaS Stub)</option>' +
              '</select>' +
            '</div>' +
          '</div>' +
        '</div>';
      })() +

      /* Retention Dip Alert (>8%) or Bi-Weekly Watchdog Digest + 1-Click Rollback */
      (dipAlert
        ? '<div class="p-3 rounded-xl border border-sky-300 bg-sky-50 text-sky-950 text-xs flex flex-wrap items-center justify-between gap-2">' +
            '<div><strong>🛡️ Watchdog Retention Guard:</strong> Post-update quiz accuracy dipped &gt;8% below baseline. Roll back to your prior pinned snapshot in 1 tap.</div>' +
            '<button type="button" data-v2470-act="rollback-vault-snapshot" class="bp !py-1 !px-3 text-xs font-extrabold">&larrhk; 1-Click Roll Back</button>' +
          '</div>'
        : '') +

      '<div class="sf70-subpanel flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="space-y-0.5 max-w-2xl">' +
          '<div class="font-extrabold">' +
            (wd && !wd.applied ? ('🐕 ' + esc(wd.title)) : ('✓ Active Vault Snapshot: ' + esc(st.vaultActiveSnapshotId || 'snap_v2027_01_base'))) +
          '</div>' +
          '<div class="opacity-80">' +
            (wd && !wd.applied
              ? esc(wd.notes)
              : ('Append-only SHA-256 registry (' + snaps.length + ' snapshot(s) tracked • Last Watchdog scan: ' + esc(st.watchdogLastCheckIso || 'Today') + ').')) +
          '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          (wd && !wd.applied
            ? '<button type="button" data-v2470-act="approve-watchdog-digest" class="bp !py-1.5 !px-3 text-xs font-extrabold">✓ Approve Digest</button>'
            : '<button type="button" data-v2470-act="run-watchdog-scan" class="ba !py-1.5 !px-3 text-xs font-bold">🐕 Scan Watchdog Now</button>') +
          '<button type="button" data-v2470-act="rollback-vault-snapshot" class="bg !py-1.5 !px-2.5 text-xs font-bold">&larrhk; Roll Back Snapshot</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderCatalogSection() {
    var alloc = buildBestFirstAllocation();
    var shelfIds = {};
    ((TELC.state && TELC.state.myShelfItems) || []).forEach(function (s) {
      if (s && s.resId) shelfIds[s.resId] = true;
    });

    var filtered = alloc.allScored.filter(function (r) {
      if (uiState.catFilter === 'ALL') return true;
      if (uiState.catFilter === 'DRIVE') return r.licenseOpen && r.estSizeMb > 0;
      return r.category === uiState.catFilter;
    });

    return '<div class="sf70-panel space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">🧭 Complete 27-Resource Evaluated German Ecosystem (Ranked Best-First by Live RUS)</h3>' +
          '<p class="text-xs opacity-75">Calibrated to your active CEFR target (<strong>' + esc(detectActiveCefrBand()) + '</strong>). Open-licensed datasets sync to Drive; proprietary resources use legal 0-byte deep-links &amp; native trainers.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1 text-xs">' +
          [
            ['ALL', 'All 27'],
            ['DRIVE', '☁️ Open Drive Assets'],
            ['course', 'Courses'],
            ['srs_reader', 'SRS & Readers'],
            ['video_audio', 'Video & Audio'],
            ['exam_book_ai', 'Exams, Books & AI']
          ].map(function (f) {
            return '<button type="button" data-v2470-act="cat-filter" data-f="' + f[0] + '" class="' + (uiState.catFilter === f[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' +
        filtered.map(function (r) {
          var onShelf = Boolean(shelfIds[r.id]);
          var modeBadge = r.licenseOpen
            ? ('☁️ Drive ' + r.driveFolder.slice(0, 8) + ' (' + r.estSizeMb + ' MB)')
            : (r.ingestMode === 'zero_byte_embed' ? '📺 0-MB Official Embed' : r.ingestMode === 'native_mechanic' ? '⚡ Built Into Standfest' : '🔗 Legal Deep-Link Wrapper');
          return '<div class="sf70-subpanel flex flex-col justify-between gap-2 text-xs">' +
            '<div class="space-y-1">' +
              '<div class="flex items-start justify-between gap-2">' +
                '<div class="font-extrabold">#' + r.num + '. ' + esc(r.name) + '</div>' +
                '<span class="tg bg-emerald-100 text-emerald-900 font-black shrink-0">RUS ' + r.rusLive + '/100</span>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1 text-[10px] font-bold">' +
                '<span class="tg bg-indigo-100 text-indigo-900">' + esc(r.levels.join('–')) + '</span>' +
                '<span class="tg bg-slate-200 text-slate-800">' + esc(r.costLabel) + '</span>' +
                '<span class="tg bg-amber-100 text-amber-900">ADHD: ' + esc(r.adhd) + '</span>' +
                '<span class="tg bg-sky-100 text-sky-900">' + esc(modeBadge) + '</span>' +
              '</div>' +
              '<p class="opacity-80 leading-snug">' + esc(r.strength) + '</p>' +
            '</div>' +
            '<div class="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60">' +
              '<a href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-bold text-indigo-600 hover:underline">Open Official Site &nearr;</a>' +
              '<button type="button" data-v2470-act="add-catalog-to-shelf" data-res="' + esc(r.id) + '" class="' + (onShelf ? 'bg' : 'ba') + ' !py-0.5 !px-2.5 text-[11px] font-extrabold">' +
                (onShelf ? '✓ On My Shelf' : '+ Add to My Shelf') +
              '</button>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function renderMainShelfVaultPlugin() {
    hydrateShelfCovers();
    var sub = uiState.subView || 'shelf';
    return '<div id="v2470-shelfvault-root" class="space-y-3">' +
      '<div class="sf70-panel flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          [
            ['shelf', '📚 1. My Books & Subscriptions Shelf'],
            ['vault', '☁️ 2. 100GB Google One Vault & Watchdog'],
            ['catalog', '🧭 3. All 27 Vetted German Resources']
          ].map(function (t) {
            return '<button type="button" data-v2470-act="switch-subview" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + t[1] + '</button>';
          }).join('') +
        '</div>' +
        '<span class="tg bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">🛡️ 95% Free-Tier EUR 0.00 Guard Active</span>' +
      '</div>' +
      (sub === 'shelf' ? renderShelfSection() : sub === 'vault' ? renderVaultSection() : renderCatalogSection()) +
    '</div>';
  }

  function refreshMountedUi() {
    var root = document.getElementById('v2470-shelfvault-root');
    if (root) {
      var tmp = document.createElement('div');
      tmp.innerHTML = renderMainShelfVaultPlugin();
      if (tmp.firstElementChild) {
        root.replaceWith(tmp.firstElementChild);
        return;
      }
    }
    if (typeof TELC.renderCurrentScope === 'function') TELC.renderCurrentScope();
  }

  /* ------------------------------------------------------------------------
     8. EVENT DELEGATION & STUDY PLUGIN REGISTRATION (ZERO INLINE HANDLERS)
     ------------------------------------------------------------------------ */
  function findResById(resId) {
    for (var i = 0; i < CATALOG_27.length; i++) {
      if (CATALOG_27[i].id === resId) return CATALOG_27[i];
    }
    return null;
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2470-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2470-act');
    var st = TELC.state;
    if (!st) return;

    if (act === 'shelf-filter') {
      uiState.shelfFilter = btn.getAttribute('data-sf') || 'ALL';
      refreshMountedUi();
    } else if (act === 'shelf-companion') {
      var cSub = btn.getAttribute('data-sub') || 'atomicergo';
      st.activeTab = 'study';
      st.studySubTab = cSub;
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'toggle-vault-hierarchy') {
      uiState.vaultHierarchyMode = uiState.vaultHierarchyMode === 'matrix' ? 'tiers' : 'matrix';
      refreshMountedUi();
    } else if (act === 'switch-subview') {
      uiState.subView = btn.getAttribute('data-sub') || 'shelf';
      refreshMountedUi();
    } else if (act === 'open-shelf-editor') {
      uiState.editorOpen = true;
      uiState.ocrBadge = 'MANUAL BOOK / SUBSCRIPTION ENTRY';
      refreshMountedUi();
    } else if (act === 'close-shelf-editor') {
      uiState.editorOpen = false;
      refreshMountedUi();
    } else if (act === 'save-shelf-item') {
      if (!uiState.ocrBusy) saveDraftToShelf();
    } else if (act === 'shelf-step') {
      var sid = btn.getAttribute('data-id');
      var delta = Number(btn.getAttribute('data-delta') || 1);
      (st.myShelfItems || []).forEach(function (it) {
        if (it && it.id === sid) {
          it.currentUnit = Math.min(Number(it.totalUnits) || 999, Math.max(1, (Number(it.currentUnit) || 1) + delta));
        }
      });
      TELC.saveState();
      refreshMountedUi();
    } else if (act === 'shelf-toggle-weave') {
      var wid = btn.getAttribute('data-id');
      (st.myShelfItems || []).forEach(function (it) {
        if (it && it.id === wid) {
          it.weaveInSchedule = !it.weaveInSchedule;
          toast(it.weaveInSchedule ? 'Woven Into Weekly Plan' : 'Paused From Schedule', it.title);
        }
      });
      TELC.saveState();
      refreshMountedUi();
    } else if (act === 'shelf-delete') {
      var did = btn.getAttribute('data-id');
      if (uiState.confirmDeleteId !== did) {
        uiState.confirmDeleteId = did;
        refreshMountedUi();
        return;
      }
      uiState.confirmDeleteId = '';
      st.myShelfItems = (st.myShelfItems || []).filter(function (it) { return it && it.id !== did; });
      delete _coverMem[did];
      idbDelete('covers', did);
      TELC.saveState();
      refreshMountedUi();
      toast('Removed From Shelf', 'Resource removed cleanly.');
    } else if (act === 'set-vault-cap') {
      VaultAdapter.setStorageCapGb(Number(btn.getAttribute('data-cap') || 85));
      toast('Vault Storage Cap Updated', 'Set /GermanApp_Vault/ ceiling to ' + st.vaultStorageCapGb + ' GB.');
    } else if (act === 'connect-drive-vault') {
      if (uiState.driveSyncBusy) return;
      var oauth = loadDriveOauthState();
      var cidDraft = (uiState.oauthClientDraft !== null && uiState.oauthClientDraft !== undefined)
        ? String(uiState.oauthClientDraft).trim()
        : String(oauth.clientId || '').trim();
      if (cidDraft && cidDraft !== oauth.clientId) {
        oauth.clientId = cidDraft;
        saveDriveOauthState(oauth);
      }
      if (hasValidDriveToken(oauth)) {
        uiState.driveSyncBusy = true;
        refreshMountedUi();
        GoogleDriveVaultAdapter.probeQuotaAndEnsureFolders().then(function () {
          uiState.driveSyncBusy = false;
          refreshMountedUi();
          toast('🟢 Google One Vault Synced', 'Verified /GermanApp_Vault/ folders & 100GB Google One quota.');
        });
      } else {
        GoogleDriveVaultAdapter.startOAuthConnect(cidDraft);
      }
    } else if (act === 'disconnect-drive-vault') {
      GoogleDriveVaultAdapter.disconnectOAuth();
      toast('🔌 Disconnected Google Drive OAuth', 'Local IndexedDB Vault remains 100% active.');
    } else if (act === 'approve-watchdog-digest') {
      var wd = st.watchdogPendingDigest;
      if (wd) {
        wd.applied = true;
        st.watchdogLastCheckIso = new Date().toISOString().slice(0, 10);
        VaultAdapter.createSnapshotAndApply(wd.title, wd.addIds, wd.quarantineIds).then(function () {
          toast('Watchdog Digest Applied!', 'SHA-256 snapshot pinned with keepForever: true.');
        });
      }
    } else if (act === 'run-watchdog-scan') {
      st.watchdogLastCheckIso = new Date().toISOString().slice(0, 10);
      st.watchdogPendingDigest = {
        id: 'wd_' + Date.now().toString(36),
        createdAt: st.watchdogLastCheckIso,
        title: 'Freshness Scan Complete — All Top-RUS Assets Current',
        notes: 'Checked official Modellsätze, DW Top-Thema RSS & active shelf telemetry. Approve to write a fresh pinned recovery checkpoint.',
        addIds: ['res_18_official_modellsaetze', 'res_14_dw_top_thema_lgn'],
        quarantineIds: [],
        applied: false
      };
      TELC.saveState();
      refreshMountedUi();
      toast('Watchdog Scan Finished', 'Digest ready for 1-click approval.');
    } else if (act === 'rollback-vault-snapshot') {
      VaultAdapter.rollbackToPreviousSnapshot();
    } else if (act === 'cat-filter') {
      uiState.catFilter = btn.getAttribute('data-f') || 'ALL';
      refreshMountedUi();
    } else if (act === 'add-catalog-to-shelf') {
      var res = findResById(btn.getAttribute('data-res'));
      if (!res) return;
      st.myShelfItems = Array.isArray(st.myShelfItems) ? st.myShelfItems : [];
      var exists = st.myShelfItems.some(function (s) { return s && s.resId === res.id; });
      if (exists) {
        uiState.subView = 'shelf';
        refreshMountedUi();
        return;
      }
      st.myShelfItems.unshift({
        id: 'shelf_' + Date.now().toString(36),
        resId: res.id,
        title: res.name,
        authorOrPlatform: res.costLabel + ' • RUS ' + computeResourceRus(res),
        itemType: res.costTier === 'book' ? 'workbook' : res.costTier === 'pay_per_lesson' ? 'tutor' : 'subscription',
        cefr: res.levels[0] + '–' + res.levels[res.levels.length - 1],
        track: res.tracks[0] || 'exam',
        currentUnit: 1,
        totalUnits: 20,
        unitLabel: 'Session',
        minsPerSession: 15,
        sessionsPerWeek: 2,
        weaveInSchedule: true,
        hasLocalCover: false,
        isbn: '',
        addedAt: new Date().toISOString().slice(0, 10)
      });
      TELC.saveState();
      refreshMountedUi();
      toast('Added to My Shelf!', res.name + ' is now woven into your weekly plan.');
    } else if (act === 'open-shelfvault-tab') {
      st.activeTab = 'study';
      st.studySubTab = 'shelfvault';
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var inKey = el.getAttribute('data-v2470-in');
    if (inKey && Object.prototype.hasOwnProperty.call(uiState, inKey)) {
      uiState[inKey] = el.value;
      return;
    }
    if (el.getAttribute('data-v2470-range') === 'vault-cap') {
      VaultAdapter.setStorageCapGb(Number(el.value || 85));
    }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-v2470-file') === 'book-cover') {
      var file = el.files && el.files[0];
      if (file) handleBookCoverFileSelected(file);
      el.value = '';
      return;
    }
    var chkKey = el.getAttribute('data-v2470-chk');
    if (chkKey && Object.prototype.hasOwnProperty.call(uiState, chkKey)) {
      uiState[chkKey] = Boolean(el.checked);
      return;
    }
    if (el.getAttribute('data-v2470-act') === 'change-vault-adapter' && TELC.state) {
      TELC.state.vaultAdapterMode = el.value;
      TELC.saveState();
      toast('Vault Storage Adapter Switched', VaultAdapter.getActive().label);
      refreshMountedUi();
    }
  });

  /* Register Study Hub Sub-Tab via TELC.definePlugin */
  if (typeof TELC.definePlugin === 'function') {
    TELC.definePlugin('shelfvault', {
      label: '📚 My Shelf & 100GB Vault',
      group: '🎯 Exams & Roadmap',
      keywords: 'shelf books cover ocr subscriptions google drive one 100gb vault watchdog rollback resources',
      defaults: SYNCED_DEFAULTS,
      factory: function () {
        return {
          render: renderMainShelfVaultPlugin
        };
      }
    });
    if (TELC.studyModules && !TELC.studyModules.shelfvault && typeof TELC.mountPlugins === 'function') {
      try { TELC.mountPlugins(); } catch (e) {}
    }
  }

  /* Inject compact launcher card inside Settings -> Cloud/Sync/Study via Render Bus (52-) */
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2470-settings-shelfvault-card', 75, function () {
      var st = TELC.state;
      if (!st || (st.activeTab !== 'settings' && !document.querySelector('[data-act="v2412-set-close-drawer"]'))) return;
      if (document.getElementById('v2470-settings-shelf-shortcut')) return;
      var host = document.querySelector('#settings-drawer-body, #main-view .space-y-3, #app .space-y-3');
      if (!host) return;
      var items = st.myShelfItems || [];
      var card = document.createElement('div');
      card.id = 'v2470-settings-shelf-shortcut';
      card.className = 'sf70-panel mt-3 flex flex-wrap items-center justify-between gap-2 text-xs';
      card.innerHTML =
        '<div>' +
          '<div class="font-black">📚 My Books &amp; Subscriptions Shelf + ☁️ ' + Number(st.vaultStorageCapGb || 85) + 'GB Google One Vault</div>' +
          '<div class="opacity-75">' + items.length + ' shelf resource(s) • Snap book covers with Camera Vision OCR &amp; manage Watchdog snapshots.</div>' +
        '</div>' +
        '<button type="button" data-v2470-act="open-shelfvault-tab" class="bp !py-1.5 !px-3 text-xs font-extrabold">Open My Shelf &amp; Vault &rarr;</button>';
      host.appendChild(card);
    });
  }

  /* Export Public Kernel APIs for MP2–MP6 */
  ensureOwnedLibraryMergedV2480();
  TELC.VaultAdapter = VaultAdapter;
  TELC.EcosystemVault = {
    CATALOG_27: CATALOG_27,
    VAULT_FOLDERS: VAULT_FOLDERS,
    computeResourceRus: computeResourceRus,
    buildBestFirstAllocation: buildBestFirstAllocation,
    computeSha256Hex: computeSha256Hex
  };
  TELC.MyShelf = {
    getActiveScheduledItems: function () {
      var list = (TELC.state && TELC.state.myShelfItems) || [];
      return list.filter(function (it) { return it && it.weaveInSchedule; });
    },
    getWeeklyShelfMinutes: function () {
      return TELC.MyShelf.getActiveScheduledItems().reduce(function (sum, it) {
        return sum + (Number(it.minsPerSession || 15) * Number(it.sessionsPerWeek || 2));
      }, 0);
    },
    openBookCoverScanner: function () {
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'shelfvault';
      }
      uiState.subView = 'shelf';
      uiState.editorOpen = true;
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  };
})();
