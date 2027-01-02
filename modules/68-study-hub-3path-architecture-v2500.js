/* ============================================================================
   STANDFEST v25.0.0 — MODULE 68: 3-PATH GERMAN STUDY HUB & AI EXAM COMMAND
   CONSOLIDATION (`[LAZY]` via `study_builders`)
   - Eliminates stacked banner clutter & 19-tab confusion by organizing all 21
     German modules and sub-studios into 3 intuitive, high-clarity Paths:
       1. 🎯 Path 1 (`exam`)    : AI Exam Command Hub (AI Coach, 5-Sec CEFR
          Report Card, Timed Mock Exams, 25m Briefe, Paper Exam OCR, Oral Sim &
          Mistake Repair Clinic)
       2. 🗺️ Path 2 (`roadmap`) : Easy-Pace Roadmap & Courses (Phases 1-4,
          120 Visual Grammar Maps, 5 Tracks & DIN VDE Fachsprache, My 22-Book
          Print & Kindle+ Shelf, 90/10 Dual-Sub Video & LingQ Context Reader)
       3. 🧰 Path 3 (`tools`)   : Self-Study Tools, Drills & Labs (PONS Visual
          Dictionary, Atomic Gender/Nomen-Verb, Grammatik aktiv Split Drills,
          Satzklammer, 3-Way C1/VDE Register, Visual Anki 3D SRS, Grammar,
          69 Verbs, Sentence Mat, Signal/Cloze/Repair, Noise/Commute/0-PII Lab
          & AI Upload Triage)
   - Provides consistent Top-Left `<- Back` navigation from any tool back to its
     Path Hub Overview + seamless `TELC.StudyHub3Paths` hooks for MP6 Android
     Swipe-Back (`popstate`).
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2500_MP5_STUDY_HUB_3PATHS__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2500StudyHub3PathsLoaded) return;
  TELC._v2500StudyHub3PathsLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) ? TELC.kit.esc : function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  function isPhoneView() {
    return TELC.isPhone ? Boolean(TELC.isPhone()) : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  /* ------------------------------------------------------------------------
     1. STATE DEFAULTS & PATH ROUTING MAP
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    studyActivePathV2500: 'exam',        /* 'exam' | 'roadmap' | 'tools' */
    studyHubOverviewOpenV2500: true      /* true = Path Hub Overview; false = Focused Sub-Tool */
  };

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults(SYNCED_DEFAULTS);
  }
  if (TELC.state) {
    if (!TELC.state.studyActivePathV2500) TELC.state.studyActivePathV2500 = 'exam';
    if (typeof TELC.state.studyHubOverviewOpenV2500 === 'undefined') {
      TELC.state.studyHubOverviewOpenV2500 = true;
    }
  }

  var PATH_META = {
    exam: {
      id: 'exam',
      icon: '🎯',
      shortPh: '1. Exam AI',
      title: '1. AI Exam Command',
      subtitle: 'AI Coach, Report Card, Mocks, Briefe & Oral Sim',
      backLabel: 'AI Exam Hub'
    },
    roadmap: {
      id: 'roadmap',
      icon: '🗺️',
      shortPh: '2. Roadmap',
      title: '2. Easy-Pace Roadmap',
      subtitle: 'Phases, 120 Maps, VDE Tracks, Books & Video',
      backLabel: 'Roadmap Hub'
    },
    tools: {
      id: 'tools',
      icon: '🧰',
      shortPh: '3. Self-Study',
      title: '3. Self-Study & Drills',
      subtitle: 'PONS Dict, Atomic/C1, Anki, Grammar, Verbs & Labs',
      backLabel: 'Self-Study Hub'
    }
  };

  var SUB_TO_DEFAULT_PATH = {
    teachermode: 'exam',
    readinessreport: 'exam',
    mockexams: 'exam',
    write: 'exam',
    oral: 'exam',
    corrections: 'exam',

    roadmap: 'roadmap',
    vgm: 'roadmap',
    multitrackfach: 'roadmap',
    shelfvault: 'roadmap',

    ponsdict: 'tools',
    atomicergo: 'tools',
    vocab: 'tools',
    grammar: 'tools',
    verbs: 'tools',
    sentbuilder: 'tools',
    lessons: 'tools',
    cloze: 'tools',
    drills: 'tools',
    audiolabocr: 'tools',
    triagearchitect: 'tools'
  };

  /* Track explicit cross-path sub-studio launches (e.g. Paper Exam OCR opened from Path 1, or 90/10 Video opened from Path 2) */
  var _overridePathLock = '';
  var _lastTrackedSubTab = (TELC.state && TELC.state.studySubTab) || 'teachermode';

  function resolvePathForSub(subId) {
    if (!subId) return 'exam';
    if (subId === 'readinessreport' && TELC.ReadinessReport && typeof TELC.ReadinessReport.getSubView === 'function') {
      if (TELC.ReadinessReport.getSubView() === 'video9010') return 'roadmap';
    }
    if (/^cart_/.test(subId)) return 'tools';
    return SUB_TO_DEFAULT_PATH[subId] || 'tools';
  }

  /* ------------------------------------------------------------------------
     2. CURATED CARDS FOR EACH OF THE 3 PATH HUB OVERVIEWS
     ------------------------------------------------------------------------ */
  var PATH_CARDS = {
    exam: [
      {
        cardId: 'exam_coach', sub: 'teachermode', icon: '👩‍🏫',
        title: 'AI Teacher Syllabus & Diagnostics',
        tag: 'AI Guided',
        desc: '24-unit A1–B2 adaptive course, placement diagnostic, weakness clinic & live AI tutor Q&A.'
      },
      {
        cardId: 'exam_report', sub: 'readinessreport', subView: 'report', icon: '📊',
        title: '5-Sec CEFR Readiness Report Card',
        tag: 'Pass >= 60',
        desc: '4-skill exam radar, Green/Amber/Blue Structural X-Ray & printable 1-Page Tutor Briefing PDF.'
      },
      {
        cardId: 'exam_mocks', sub: 'mockexams', icon: '🏛️',
        title: 'Timed telc & Goethe Mock Exams',
        tag: 'Full Sims',
        desc: 'Authentic timed Lesen, Sprachbausteine, Hören, Schreiben & Sprechen exam simulations.'
      },
      {
        cardId: 'exam_write', sub: 'write', icon: '✍️',
        title: '25-Min Timed Briefe (Writing)',
        tag: '16 Themes',
        desc: 'Timed formal & semi-formal German letters/emails graded against 4 official Leitpunkte.'
      },
      {
        cardId: 'exam_oral', sub: 'oral', icon: '🎙️',
        title: 'Oral Exam Studio & Say-It Coach',
        tag: 'Live Voice',
        desc: 'Part 1–3 Lukas/Julia partner sims, VDE Speaking Academy & inline 5-color grammar diff coach.'
      },
      {
        cardId: 'exam_paper_ocr', sub: 'audiolabocr', subView: 'paper_ocr', icon: '📝',
        title: 'Handwritten Paper Exam Vision OCR',
        tag: 'Pen & Paper',
        desc: 'Write essays on physical lined paper for ä/ö/ü/ß motor memory & snap a photo for rubric grading.'
      },
      {
        cardId: 'exam_corr', sub: 'corrections', icon: '🔧',
        title: 'Mistake Vault & 10-Item Repair Clinic',
        tag: '25% Repair',
        desc: 'Every logged writing/speaking slip in one vault with 1-tap 10-item active recall re-drills.'
      }
    ],
    roadmap: [
      {
        cardId: 'road_phases', sub: 'roadmap', icon: '🗺️',
        title: 'Sprint Roadmap, Phases & Calendar',
        tag: 'Milestones',
        desc: 'Phases 1–4 checklist, 110 Sprachbausteine & Kindle trackers, mock log & study calendar.'
      },
      {
        cardId: 'road_vgm', sub: 'vgm', icon: '📘',
        title: '120 Visual Grammar Maps & Book Reader',
        tag: 'Maps 001–120',
        desc: 'Color-coded visual grammar maps, Google Drive Lightbox & Zero-RAM PDF/.EPUB reader.'
      },
      {
        cardId: 'road_tracks', sub: 'multitrackfach', subView: 'tracks_buffers', icon: '🛤️',
        title: '5 Tracks & Buffered Hour Calculator',
        tag: '+25–45% Buffer',
        desc: 'Realistic CEFR clock-hour forecast auto-flexing with Bremen Holidays & Family Situation modes.'
      },
      {
        cardId: 'road_vde', sub: 'multitrackfach', subView: 'fachsprache', icon: '⚡',
        title: 'DIN VDE 0100, IT & Career Fachsprache',
        tag: 'Flagship B2–C1',
        desc: 'Prüfprotokolle, 5 Sicherheitsregeln, Corporate Nominalstil, Medical FSP, Legal & Handwerk.'
      },
      {
        cardId: 'road_shelf', sub: 'shelfvault', icon: '📚',
        title: 'My 22-Book Print & Kindle+ Shelf',
        tag: '100GB Vault',
        desc: 'Track chapters across your owned print/Kindle books, snap book covers & manage Drive snapshots.'
      },
      {
        cardId: 'road_video', sub: 'readinessreport', subView: 'video9010', icon: '📺',
        title: '90/10 Dual-Transcript Video & VDE Slides',
        tag: '0 MB Stream',
        desc: 'Easy German, DW & Kurzgesagt clickable DE/EN subtitles, auto-pause replay & SVG slides.'
      },
      {
        cardId: 'road_lingq', sub: 'multitrackfach', subView: 'lingq_rpg', icon: '📖',
        title: 'LingQ Known-Word Reader & Story RPG',
        tag: 'Context Flow',
        desc: 'Tap any word in German articles/stories for DWDS lookup + interactive branching dialogue quests.'
      }
    ],
    tools: [
      /* Group A: Dictionary & Structural Sandboxes */
      {
        cardId: 'tool_pons', sub: 'ponsdict', group: '📖 Reference, Dictionary & Structural Sandboxes', icon: '📖',
        title: 'PONS Visual Dictionary (DE ⇄ EN)',
        tag: '13 Kapitel',
        desc: '300+ offline visual nouns, 69 verb grids, DWDS corpus & physical PONS book-page camera OCR.'
      },
      {
        cardId: 'tool_atomic', sub: 'atomicergo', subView: 'atomic', group: '📖 Reference, Dictionary & Structural Sandboxes', icon: '🧬',
        title: 'Atomic Gender, Plurals & Nomen-Verb',
        tag: 'der • das • die',
        desc: 'Spatial gender anchors, weak n-Deklination, Hartmann Nomen-Verb & Racskó suffix cheat-card.'
      },
      {
        cardId: 'tool_split', sub: 'atomicergo', subView: 'split', group: '📖 Reference, Dictionary & Structural Sandboxes', icon: '📖',
        title: 'Grammatik aktiv 2-Page Split Drills',
        tag: 'Rule + Cloze',
        desc: 'Concise <=60-word visual rule on the left, progressive Wechselpräpositionen & valency cloze on right.'
      },
      {
        cardId: 'tool_satz', sub: 'atomicergo', subView: 'satz', group: '📖 Reference, Dictionary & Structural Sandboxes', icon: '🧲',
        title: 'Satzklammer & TeKaMoLo Verb-Slide',
        tag: 'Word Order',
        desc: 'Watch Position-2 verbs slide and fuse onto separable prefixes across weil, obwohl & wenn clauses.'
      },
      {
        cardId: 'tool_register', sub: 'atomicergo', subView: 'register', group: '📖 Reference, Dictionary & Structural Sandboxes', icon: '🎚️',
        title: '3-Way Register Transformer (C1 · VDE)',
        tag: 'Nominalstil',
        desc: 'Morph any German sentence across Casual WhatsApp <-> B1/B2 Spoken <-> C1 / DIN VDE Nominalstil.'
      },

      /* Group B: Core Flashcards & Skill Builders */
      {
        cardId: 'tool_vocab', sub: 'vocab', group: '⚡ Core Flashcards & Skill Builders', icon: '🎨',
        title: 'Visual Anki 3D Vocab & Orbit SRS',
        tag: 'No-Avalanche',
        desc: 'Dual 3D flip flashcards, Wikimedia pictures, SM-2/FSRS gentle daily cap & spoken sentence check.'
      },
      {
        cardId: 'tool_grammar', sub: 'grammar', group: '⚡ Core Flashcards & Skill Builders', icon: '⚡',
        title: 'Daily AI Grammar Drills',
        tag: 'Dynamic Sets',
        desc: 'Non-parrot fill-in-the-blank drills across cases, adjective endings, prepositions & passive.'
      },
      {
        cardId: 'tool_verbs', sub: 'verbs', group: '⚡ Core Flashcards & Skill Builders', icon: '🔥',
        title: 'Verb Mastery & 69 Irregular Verbs',
        tag: 'Conjugation',
        desc: 'Interactive conjugation grids, Perfekt/Präteritum stems, modals & 10-verb recall chains.'
      },
      {
        cardId: 'tool_sent', sub: 'sentbuilder', group: '⚡ Core Flashcards & Skill Builders', icon: '🧱',
        title: 'Sentence Builder Word-Order Mat',
        tag: '208 Cards',
        desc: 'Tactile TeKaMoLo & two-clause assembly mat with 11 card drawers and 30 graded challenges.'
      },
      {
        cardId: 'tool_lessons', sub: 'lessons', group: '⚡ Core Flashcards & Skill Builders', icon: '🧩',
        title: 'Sprachbausteine Signal Lessons',
        tag: 'Connectors',
        desc: '5 categories of high-frequency exam connectors, verb+preposition signals & trap quizzes.'
      },
      {
        cardId: 'tool_cloze', sub: 'cloze', group: '⚡ Core Flashcards & Skill Builders', icon: '🧪',
        title: 'Exam Cloze Simulator',
        tag: '6-Gap Emails',
        desc: 'Interactive telc Sprachbausteine dropdown clozes + custom weakness-targeted AI clozes.'
      },
      {
        cardId: 'tool_drills', sub: 'drills', group: '⚡ Core Flashcards & Skill Builders', icon: '🛠️',
        title: '7 Core Repair Cards',
        tag: 'Production',
        desc: 'Active 3-sentence production cards fixing syntax, collocations & English-to-German false friends.'
      },

      /* Group C: Real-World Audio, Street Fluency, 0-PII OCR & AI Triage */
      {
        cardId: 'tool_noise_commute', sub: 'audiolabocr', subView: 'noise_commute', group: '🎧 Real-World Audio, 0-PII Letter OCR & AI Triage', icon: '🔊',
        title: 'Street-Noise Slider & 3s Commute Reflex',
        tag: 'Eyes-Free + .WAV',
        desc: 'Mix Bremen Café / DB PA noise behind speech + Pimsleur 3.5s recall walk loop & Shadow-Compare.'
      },
      {
        cardId: 'tool_behoerdenpost', sub: 'audiolabocr', subView: 'behoerdenpost', group: '🎧 Real-World Audio, 0-PII Letter OCR & AI Triage', icon: '✉️',
        title: 'Behördenpost 0-PII Letter Decoder',
        tag: 'Local Redaction',
        desc: 'Strips names, Bremen addresses & IBANs locally before translating German letters & drafting Sie replies.'
      },
      {
        cardId: 'tool_street', sub: 'multitrackfach', subView: 'street_amt', group: '🎧 Real-World Audio, 0-PII Letter OCR & AI Triage', icon: '🗣️',
        title: 'Street Particles, Code-Switch & Missions',
        tag: 'doch • halt • mal',
        desc: 'Modal particles, Langua mid-sentence EN/DE code-switching partner & 3-goal Bürgeramt/Arzt missions.'
      },
      {
        cardId: 'tool_triage', sub: 'triagearchitect', group: '🎧 Real-World Audio, 0-PII Letter OCR & AI Triage', icon: '🧠',
        title: 'AI Content Upload Triage & Prompt Architect',
        tag: 'Master Prompt',
        desc: 'Checks new books/PDFs to wire them directly in-app or builds a Master-Prompt app-update request.'
      }
    ]
  };

  /* ------------------------------------------------------------------------
     3. LIVE TELEMETRY & UNIFIED SINGLE-CARD HEADER RENDERER
     ------------------------------------------------------------------------ */
  function collectStudyTelemetry() {
    var st = TELC.state || {};
    var B = TELC._shellBridge || {};
    var split = { total: 60, out: 30, rep: 15, inp: 15 };
    try {
      if (B.buildSchedule && B.curDay) {
        var sch = B.buildSchedule(B.curDay());
        if (sch && sch.split) split = sch.split;
      }
    } catch (e) {}

    var mom = (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.computeRollingMomentum === 'function')
      ? TELC.AdhdErgonomics.computeRollingMomentum()
      : { active7: 0, active28: 0, activeVocab: 240, overdueBacklog: 0 };

    var triage = (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.runNoAvalancheFsrsTriage === 'function')
      ? TELC.AdhdErgonomics.runNoAvalancheFsrsTriage(true)
      : { dueToday: 0 };

    var rep = (TELC.ReadinessReport && typeof TELC.ReadinessReport.computeFourSkillsAndReport === 'function')
      ? TELC.ReadinessReport.computeFourSkillsAndReport()
      : null;

    var actCorrs = (st.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).length;
    var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
    var sbU = (Number(st.sb70Count) || 0) + (Number(st.sb40Count) || 0);
    var shelfActive = (TELC.MyShelf && typeof TELC.MyShelf.getActiveScheduledItems === 'function')
      ? TELC.MyShelf.getActiveScheduledItems().length
      : ((st.myShelfItems || []).filter(function (x) { return x && x.weaveInSchedule; }).length);

    return {
      split: split,
      mom: mom,
      dueToday: triage.dueToday || 0,
      rep: rep,
      actCorrs: actCorrs,
      vMast: vMast,
      sbU: sbU,
      shelfActive: shelfActive,
      energyMode: st.adhdEnergyMode || '10m'
    };
  }

  function renderHeaderHtml(tabs) {
    var st = TELC.state || {};
    var ph = isPhoneView();

    /* Detect external programmatic sub-tab jumps (e.g. Ctrl+K, Daily Command Start, Shelf Companion) */
    if (st.studySubTab && st.studySubTab !== _lastTrackedSubTab) {
      _lastTrackedSubTab = st.studySubTab;
      st.studyHubOverviewOpenV2500 = false;
      st.studyActivePathV2500 = _overridePathLock || resolvePathForSub(st.studySubTab);
      _overridePathLock = '';
    }

    var activePath = PATH_META[st.studyActivePathV2500] ? st.studyActivePathV2500 : 'exam';
    var inOverview = Boolean(st.studyHubOverviewOpenV2500);
    var tel = collectStudyTelemetry();

    /* 1. Top 3-Path Segmented Switcher (Clean on 390px Phone & Rich on Widescreen PC) */
    var pathsRow = '<div class="sf25-3path-grid">' +
      ['exam', 'roadmap', 'tools'].map(function (pk) {
        var pm = PATH_META[pk];
        var isOn = (activePath === pk);
        if (ph) {
          return '<button type="button" data-v2500s-act="pick-path" data-path="' + pk + '" class="sf25-path-pill-ph' + (isOn ? ' is-on' : '') + '">' +
            '<span>' + pm.icon + '</span><span class="truncate">' + esc(pm.shortPh) + '</span>' +
          '</button>';
        }
        return '<button type="button" data-v2500s-act="pick-path" data-path="' + pk + '" class="sf25-path-tab-pc' + (isOn ? ' is-on' : '') + '">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<span class="font-black text-xs">' + pm.icon + ' ' + esc(pm.title) + '</span>' +
            (isOn && inOverview ? '<span class="text-[10px] font-extrabold opacity-85">Hub Home</span>' : (isOn ? '<span class="text-[10px] font-bold opacity-85">Active &bull; Hub &uarr;</span>' : '')) +
          '</div>' +
          '<div class="text-[10.5px] opacity-75 truncate mt-0.5">' + esc(pm.subtitle) + '</div>' +
        '</button>';
      }).join('') +
    '</div>';

    /* 2. Single Compact Utility Row (Replaces 4 separate stacked banners!) */
    var phRailCtrl = '';
    if (ph) {
      var phMode = st.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons';
      phRailCtrl = phMode === 'hidden'
        ? '<button type="button" data-act="v2381-phone-open-drawer" class="bg !py-1 !px-2 !text-[11px] font-extrabold shrink-0" title="Open Study Modules Drawer">☰</button>'
        : '<button type="button" data-act="v2381-phone-set-rail" data-mode="hidden" class="bg !py-1 !px-1.5 !text-[11px] font-black shrink-0" title="Hide Icon Rail for 100% Full Width">&laquo;</button>';
    }

    var energyPills = ['2m', '10m', '30m'].map(function (em) {
      var ico = em === '2m' ? '🔋' : em === '10m' ? '⚡' : '🚀';
      var on = tel.energyMode === em;
      return '<button type="button" data-v2470b-act="launch-energy" data-e="' + em + '" class="' + (on ? 'bp' : 'bg') + ' !py-0.5 !px-2 !text-[10.5px] font-extrabold" title="Launch ' + em + ' Energy Session">' + ico + ' ' + em + '</button>';
    }).join('');

    var colorDotsDesktop = ph ? '' :
      '<span class="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-extrabold">' +
        '<span class="cm">der</span><span class="cf">die</span><span class="cn">das</span><span class="cp">Pl</span><span class="cy">&Delta;</span>' +
      '</span>';

    var utilRow =
      '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-200/80 dark:border-slate-700/80 text-[11px]">' +
        '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
          phRailCtrl +
          '<span class="tg bg-emerald-100 text-emerald-900 font-extrabold">🌱 ' + tel.mom.active28 + '/28d &bull; ' + tel.dueToday + ' Due</span>' +
          (!ph ? '<span class="tg bg-indigo-50 text-indigo-900 font-bold">⏱️ ' + tel.split.total + 'm (' + tel.split.out + '/' + tel.split.rep + '/' + tel.split.inp + ')</span>' : '') +
          colorDotsDesktop +
        '</div>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          energyPills +
          (tel.actCorrs > 0
            ? '<button type="button" data-act="v2381-open-redrill" class="ba !py-0.5 !px-2 !text-[10.5px] font-extrabold" title="Start 10-Item Mistake Re-Drill">🔧 ' + tel.actCorrs + '</button>'
            : '') +
          '<button type="button" data-v2500s-act="open-subtool" data-card="tool_pons" data-sub="ponsdict" data-path="tools" class="bg !py-0.5 !px-2 !text-[10.5px] font-extrabold" title="Open PONS Visual Dictionary">📖' + (ph ? '' : ' Dict') + '</button>' +
          '<button type="button" data-act="v15-open-palette" class="bd !py-0.5 !px-2 !text-[10.5px] font-extrabold" title="Quick Search All Study Tools (Ctrl/⌘+K)">🔍</button>' +
        '</div>' +
      '</div>';

    return '<div id="v2500-study-3path-header" class="space-y-1.5">' + pathsRow + utilRow + '</div>';
  }

  /* ------------------------------------------------------------------------
     4. PATH HUB OVERVIEW RENDERERS (PATHS 1, 2 & 3)
     ------------------------------------------------------------------------ */
  function renderToolCardHtml(card, pathId) {
    return '<button type="button" data-v2500s-act="open-subtool" data-card="' + esc(card.cardId) + '" data-sub="' + esc(card.sub) + '" data-subview="' + esc(card.subView || '') + '" data-path="' + esc(pathId) + '" class="sf25-hub-tool-card text-left">' +
      '<div class="space-y-1 w-full">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div class="font-black text-xs sm:text-[13px] leading-snug">' + card.icon + ' ' + esc(card.title) + '</div>' +
          '<span class="tg bg-indigo-50 text-indigo-900 dark:bg-slate-800 dark:text-indigo-200 font-extrabold text-[10px] shrink-0">' + esc(card.tag) + '</span>' +
        '</div>' +
        '<p class="text-[11px] opacity-75 leading-snug">' + esc(card.desc) + '</p>' +
      '</div>' +
      '<div class="pt-1.5 flex items-center justify-between w-full text-[11px] font-extrabold text-indigo-600 dark:text-indigo-300">' +
        '<span>Open Studio</span><span>&rarr;</span>' +
      '</div>' +
    '</button>';
  }

  function renderPath1ExamCommandOverview(tel) {
    var rep = tel.rep;
    var priorityHtml = (typeof TELC.renderStudyPriorityStrip === 'function') ? TELC.renderStudyPriorityStrip() : '';

    var cockpitHtml = '';
    if (rep && rep.skills && rep.forecast) {
      var sk = rep.skills;
      var fc = rep.forecast;
      cockpitHtml =
        '<div class="sf70-panel space-y-2.5 border-indigo-300">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white font-black">🎯 AI EXAM COMMAND COCKPIT</span>' +
              '<span class="tg bg-emerald-100 text-emerald-900 font-black">Verified: ' + esc(fc.verifiedBandLabel) + ' &rarr; ' + esc(fc.examBody + ' (' + fc.targetCefr + ')') + '</span>' +
              '<span class="text-[11px] font-bold opacity-75">Ready Window: ' + esc(fc.readyWindowLabel) + ' (+' + fc.bufferPct + '% buffer)</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5">' +
              '<button type="button" data-v2500s-act="open-subtool" data-card="exam_report" data-sub="readinessreport" data-subview="report" data-path="exam" class="ba !py-1 !px-2.5 !text-[11px] font-extrabold">📊 Full Report Card &amp; Tutor PDF &rarr;</button>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">' +
            [['📖 Lesen', sk.lesen], ['🎧 Hören', sk.hoeren], ['✍️ Schreiben', sk.schreiben], ['🎙️ Sprechen', sk.sprechen]].map(function (p) {
              var sObj = p[1];
              return '<div class="sf70-subpanel !p-2.5 space-y-1">' +
                '<div class="flex items-center justify-between gap-1">' +
                  '<span class="font-extrabold">' + p[0] + '</span>' +
                  '<span class="tg ' + sObj.pill + ' font-black text-[10px]">' + sObj.score + '/100</span>' +
                '</div>' +
                '<div class="sf70-meter-track"><div class="' + sObj.bar + '" style="width:' + sObj.score + '%"></div></div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    return '<div class="space-y-3">' +
      cockpitHtml +
      priorityHtml +
      '<div class="sf70-panel space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
          '<div>' +
            '<h3 class="text-sm font-black">🎯 Path 1: AI Exam Prep &amp; Graded Output Studios</h3>' +
            '<p class="text-[11px] opacity-75">Everything needed to pass your official exam — syllabus, mocks, writing, speaking &amp; mistake repair in one place.</p>' +
          '</div>' +
          (tel.actCorrs > 0
            ? '<button type="button" data-act="v2381-open-redrill" class="bp !py-1 !px-3 !text-xs font-extrabold">🔄 Repair ' + tel.actCorrs + ' Logged Mistake(s)</button>'
            : '<span class="tg bg-emerald-100 text-emerald-900 font-bold">✓ Mistake Vault Clear</span>') +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
          PATH_CARDS.exam.map(function (c) { return renderToolCardHtml(c, 'exam'); }).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderPath2RoadmapOverview(tel) {
    var fc = (tel.rep && tel.rep.forecast)
      ? tel.rep.forecast
      : ((TELC.CurriculumEngine && TELC.CurriculumEngine.computeBufferedRoadmapForecast) ? TELC.CurriculumEngine.computeBufferedRoadmapForecast() : null);

    var summaryStrip =
      '<div class="sf70-panel border-emerald-300 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="space-y-0.5">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-emerald-600 text-white font-black">🗺️ EASY-PACE ROADMAP &amp; COURSES</span>' +
            (fc ? '<span class="tg bg-indigo-50 text-indigo-900 font-extrabold">' + esc(fc.startCefr + ' -> ' + fc.targetCefr) + ' &bull; ' + fc.effectiveWkHrs + 'h/wk (+' + fc.bufferPct + '% Life Buffer)</span>' : '') +
            '<span class="tg bg-amber-100 text-amber-950 font-bold">📚 ' + tel.shelfActive + ' Active Shelf Books &bull; 🧩 ' + tel.sbU + '/110 SB</span>' +
          '</div>' +
          '<p class="text-[11px] opacity-80">Steady, guilt-free progression across your visual maps, DIN VDE career track, owned print/Kindle books &amp; dual-subtitle media.</p>' +
        '</div>' +
        '<button type="button" data-v2500s-act="open-subtool" data-card="road_shelf" data-sub="shelfvault" data-path="roadmap" class="ba !py-1 !px-3 !text-xs font-extrabold">📚 Open My 22-Book Shelf &rarr;</button>' +
      '</div>';

    return '<div class="space-y-3">' +
      summaryStrip +
      '<div class="sf70-panel space-y-2.5">' +
        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
          PATH_CARDS.roadmap.map(function (c) { return renderToolCardHtml(c, 'roadmap'); }).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderPath3SelfStudyToolsOverview(tabs, tel) {
    var groupsOrder = [
      '📖 Reference, Dictionary & Structural Sandboxes',
      '⚡ Core Flashcards & Skill Builders',
      '🎧 Real-World Audio, 0-PII Letter OCR & AI Triage'
    ];

    /* Append any custom imported JSON cartridges (`cart_*`) so nothing is ever orphaned */
    var knownSubs = {};
    Object.keys(SUB_TO_DEFAULT_PATH).forEach(function (k) { knownSubs[k] = true; });
    var extraCards = (tabs || []).filter(function (t) { return t && t[0] && !knownSubs[t[0]]; }).map(function (t) {
      return {
        cardId: 'extra_' + t[0],
        sub: t[0],
        group: '⚡ Core Flashcards & Skill Builders',
        icon: '📦',
        title: String(t[1] || t[0]).replace(/^📦\s*/, ''),
        tag: 'Custom Pack',
        desc: 'Imported interactive study cartridge.'
      };
    });

    var allTools = PATH_CARDS.tools.concat(extraCards);

    var sectionsHtml = groupsOrder.map(function (grpTitle) {
      var items = allTools.filter(function (c) { return c.group === grpTitle; });
      if (!items.length) return '';
      return '<div class="sf70-panel space-y-2.5">' +
        '<div class="text-xs font-black text-slate-800 dark:text-slate-100">' + esc(grpTitle) + '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
          items.map(function (c) { return renderToolCardHtml(c, 'tools'); }).join('') +
        '</div>' +
      '</div>';
    }).join('');

    return '<div class="space-y-3">' +
      '<div class="sf70-panel border-sky-300 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div>' +
          '<span class="tg bg-sky-600 text-white font-black mr-1.5">🧰 SELF-STUDY WORKBENCH</span>' +
          '<span class="font-bold">🎨 ' + tel.vMast + '/200 Core Nouns Mastered &bull; Pick any dictionary, sandbox, drill, or audio/OCR lab below:</span>' +
        '</div>' +
        '<button type="button" data-v2500s-act="open-subtool" data-card="tool_bridges" data-sub="atomicergo" data-subview="bridges" data-path="tools" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">🖨️ Printable Sheets &amp; Tutor PDF</button>' +
      '</div>' +
      sectionsHtml +
    '</div>';
  }

  /* ------------------------------------------------------------------------
     5. TOOL FOCUS MODE WRAPPER (CONSISTENT TOP-LEFT `<- BACK` + SIBLING JUMP)
     ------------------------------------------------------------------------ */
  function renderStageHtml(tabs, renderActiveSubModuleFn) {
    var st = TELC.state || {};
    var activePath = PATH_META[st.studyActivePathV2500] ? st.studyActivePathV2500 : 'exam';

    if (st.studyHubOverviewOpenV2500) {
      var tel = collectStudyTelemetry();
      if (activePath === 'exam') return renderPath1ExamCommandOverview(tel);
      if (activePath === 'roadmap') return renderPath2RoadmapOverview(tel);
      return renderPath3SelfStudyToolsOverview(tabs, tel);
    }

    /* Focused Tool Workspace: Consistent Top-Left `<- Back` + Sibling Switcher + Zero Clutter */
    var pMeta = PATH_META[activePath];
    var curSub = st.studySubTab || 'teachermode';
    var curTabTuple = (tabs || []).filter(function (t) { return t[0] === curSub; })[0];
    var curLabel = curTabTuple ? curTabTuple[1] : curSub;
    var pathCards = PATH_CARDS[activePath] || PATH_CARDS.exam;

    /* Deduplicate sibling options by `sub` id for clean quick-jump dropdown */
    var seenSibs = {};
    var sibOptsHtml = '';
    pathCards.forEach(function (c) {
      if (seenSibs[c.sub]) return;
      seenSibs[c.sub] = true;
      sibOptsHtml += '<option value="' + esc(c.sub) + '" ' + (c.sub === curSub ? 'selected' : '') + '>' + esc(c.icon + ' ' + c.title) + '</option>';
    });
    if (!seenSibs[curSub]) {
      sibOptsHtml = '<option value="' + esc(curSub) + '" selected>' + esc(curLabel) + '</option>' + sibOptsHtml;
    }

    var breadcrumbBar =
      '<div id="v2500-tool-focus-bar" class="sf25-tool-focus-bar mb-2.5 px-2.5 py-1.5 rounded-2xl border flex items-center justify-between gap-2 text-xs">' +
        '<button type="button" data-v2500s-act="back-to-hub" class="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-extrabold text-[11px] inline-flex items-center gap-1 shrink-0 transition">' +
          '<span>&larr;</span><span>' + esc(isPhoneView() ? 'Back' : ('Back to ' + pMeta.backLabel)) + '</span>' +
        '</button>' +
        '<div class="flex items-center gap-1.5 min-w-0 flex-1 justify-end">' +
          '<span class="hidden sm:inline text-[11px] font-bold opacity-65 shrink-0">' + pMeta.icon + ' ' + esc(pMeta.shortPh) + ':</span>' +
          '<select data-v2500s-sib-sel="1" aria-label="Switch Tool in Current Path" class="sl !py-1 !px-2 !text-xs font-extrabold max-w-[230px] sm:max-w-[290px] truncate">' +
            sibOptsHtml +
          '</select>' +
        '</div>' +
      '</div>';

    var innerModHtml = typeof renderActiveSubModuleFn === 'function' ? renderActiveSubModuleFn() : '';
    var teacherPriority = (curSub === 'teachermode' && typeof TELC.renderStudyPriorityStrip === 'function')
      ? TELC.renderStudyPriorityStrip()
      : '';

    return breadcrumbBar + teacherPriority + innerModHtml;
  }

  /* ------------------------------------------------------------------------
     6. ACTIONS, SUB-STUDIO DEEP-ROUTING & CAPTURE-PHASE LISTENERS
     ------------------------------------------------------------------------ */
  function applySubViewDeepHook(subId, subView) {
    if (!subView) return;
    if (subId === 'readinessreport' && TELC.ReadinessReport && typeof TELC.ReadinessReport.setSubView === 'function') {
      TELC.ReadinessReport.setSubView(subView);
    } else if (subId === 'multitrackfach' && TELC.CurriculumEngine && typeof TELC.CurriculumEngine.setSubView === 'function') {
      TELC.CurriculumEngine.setSubView(subView);
    } else if (subId === 'audiolabocr' && TELC.AudioOcrLab && typeof TELC.AudioOcrLab.setSubTab === 'function') {
      TELC.AudioOcrLab.setSubTab(subView);
    } else if (subId === 'atomicergo' && TELC.AtomicGerman && typeof TELC.AtomicGerman.setSubTab === 'function') {
      TELC.AtomicGerman.setSubTab(subView);
    }
  }

  function openPathHub(pathId) {
    if (!TELC.state) return;
    var cleanPath = PATH_META[pathId] ? pathId : 'exam';
    TELC.state.activeTab = 'study';
    TELC.state.studyActivePathV2500 = cleanPath;
    TELC.state.studyHubOverviewOpenV2500 = true;
    TELC.saveState();
    if (typeof TELC.renderStudyStage === 'function' && document.getElementById('study-stage')) {
      TELC.renderStudyStage();
    } else if (typeof TELC.renderMain === 'function') {
      TELC.renderMain();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openSubTool(subId, optSubView, optKeepPath) {
    if (!TELC.state || !subId) return;
    var targetPath = (optKeepPath && PATH_META[optKeepPath]) ? optKeepPath : resolvePathForSub(subId);
    _overridePathLock = targetPath;
    _lastTrackedSubTab = subId;

    TELC.state.activeTab = 'study';
    TELC.state.studySubTab = subId;
    TELC.state.studyActivePathV2500 = targetPath;
    TELC.state.studyHubOverviewOpenV2500 = false;
    applySubViewDeepHook(subId, optSubView);
    TELC.saveState();

    if (typeof TELC.renderStudyStage === 'function' && document.getElementById('study-stage')) {
      TELC.renderStudyStage();
    } else if (typeof TELC.renderMain === 'function') {
      TELC.renderMain();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function stepBackToPathHub() {
    if (!TELC.state) return false;
    if (TELC.state.activeTab === 'study' && !TELC.state.studyHubOverviewOpenV2500) {
      TELC.state.studyHubOverviewOpenV2500 = true;
      TELC.saveState();
      if (typeof TELC.renderStudyStage === 'function' && document.getElementById('study-stage')) {
        TELC.renderStudyStage();
      } else if (typeof TELC.renderMain === 'function') {
        TELC.renderMain();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    return false;
  }

  /* Capture-phase listener keeps Left Sidebar Rail, Main Nav & Deep-Links 100% synced */
  document.addEventListener('click', function (ev) {
    if (!TELC.state) return;
    var t = ev.target;
    if (!t || !t.closest) return;

    /* 1. Tapping Primary `🎓 Study` Tab in Top/Bottom Nav opens the 3-Path Hub Overview */
    var mainStudyNav = t.closest('[data-act="nav"][data-tab="study"]');
    if (mainStudyNav) {
      TELC.state.studyHubOverviewOpenV2500 = true;
      if (!PATH_META[TELC.state.studyActivePathV2500]) {
        TELC.state.studyActivePathV2500 = 'exam';
      }
      return;
    }

    /* 2. Tapping any Left Sidebar Rail item (`study-sub`) or Re-Drill / Energy / Companion button opens Tool Mode */
    var railSubBtn = t.closest('[data-act="study-sub"][data-sub]');
    if (railSubBtn) {
      var targetSub = railSubBtn.getAttribute('data-sub') || 'teachermode';
      _lastTrackedSubTab = targetSub;
      TELC.state.studyHubOverviewOpenV2500 = false;
      TELC.state.studyActivePathV2500 = resolvePathForSub(targetSub);
      return;
    }

    var redrillBtn = t.closest('[data-act="v2381-open-redrill"]');
    if (redrillBtn) {
      _lastTrackedSubTab = 'corrections';
      TELC.state.studyHubOverviewOpenV2500 = false;
      TELC.state.studyActivePathV2500 = 'exam';
      return;
    }

    var energyBtn = t.closest('[data-v2470b-act="launch-energy"]');
    if (energyBtn) {
      _lastTrackedSubTab = 'atomicergo';
      TELC.state.studyHubOverviewOpenV2500 = false;
      TELC.state.studyActivePathV2500 = 'tools';
      return;
    }
  }, true);

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2500s-act]') : null;
    if (!btn || !TELC.state) return;
    var act = btn.getAttribute('data-v2500s-act');

    if (act === 'pick-path') {
      openPathHub(btn.getAttribute('data-path') || 'exam');
    } else if (act === 'open-subtool') {
      openSubTool(
        btn.getAttribute('data-sub') || 'teachermode',
        btn.getAttribute('data-subview') || '',
        btn.getAttribute('data-path') || ''
      );
    } else if (act === 'back-to-hub') {
      stepBackToPathHub();
    }
  });

  document.addEventListener('change', function (ev) {
    var sel = ev.target;
    if (sel && sel.hasAttribute && sel.hasAttribute('data-v2500s-sib-sel') && sel.value && TELC.state) {
      openSubTool(sel.value, '', TELC.state.studyActivePathV2500);
    }
  });

  TELC.StudyHub3Paths = {
    PATH_META: PATH_META,
    PATH_CARDS: PATH_CARDS,
    renderHeaderHtml: renderHeaderHtml,
    renderStageHtml: renderStageHtml,
    resolvePathForSub: resolvePathForSub,
    openPathHub: openPathHub,
    openSubTool: openSubTool,
    stepBackToPathHub: stepBackToPathHub,
    isInsideSubTool: function () {
      return Boolean(TELC.state && TELC.state.activeTab === 'study' && !TELC.state.studyHubOverviewOpenV2500);
    }
  };

  /* Refresh Study Hub immediately if already open when lazy bundle finishes loading */
  if (TELC.state && TELC.state.activeTab === 'study' && typeof TELC.renderStudyStage === 'function' && document.getElementById('study-stage')) {
    setTimeout(function () { TELC.renderStudyStage(); }, 10);
  }
})();
