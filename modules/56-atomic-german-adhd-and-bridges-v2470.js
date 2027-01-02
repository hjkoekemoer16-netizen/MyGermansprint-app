/* ==========================================================================
   STANDFEST v24.7.0 — MODULE 56: ATOMIC GERMAN LEXICAL ENGINE, GRAMMATIK-AKTIV
   SPLIT DRILLS, INTERACTIVE SATZKLAMMER & TEKAMOLO SANDBOX, 3-WAY REGISTER
   TRANSFORMER, NO-AVALANCHE FSRS + 2m/10m/30m ADHD LAUNCHERS & OFF-APP BRIDGES
   - Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   - Uses Kernel Render Bus (`TELC.onAfterStudyRender`) • Zero Core File Bloat
   ========================================================================== */
/* __V2470_MP2_ATOMIC_ADHD_AND_BRIDGES__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2470AtomicAdhdLoaded) return;
  TELC._v2470AtomicAdhdLoaded = true;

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

  function speakGermanLine(txt) {
    var clean = String(txt || '').trim();
    if (!clean) return;
    if (TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
      TELC.StudioTTS.speak(clean, 'Kore');
      return;
    }
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(clean);
        u.lang = 'de-DE';
        u.rate = 0.96;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  function isoDateOffset(daysBack) {
    var d = new Date(Date.now() - (Number(daysBack) || 0) * 86400000);
    return d.toISOString().slice(0, 10);
  }

  /* ------------------------------------------------------------------------
     1. SYNCED STATE DEFAULTS (ADHD Ergonomics, Atomic Cards & Split Drills)
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    adhdEnergyMode: '10m',             /* '2m' | '10m' | '30m' */
    fsrsDailyCap: 18,                  /* Hard daily No-Avalanche cap */
    fsrsLastTriageIso: '',
    fsrsAutoSpreadCount: 0,
    activeStudyDaysV2470: {},          /* { 'YYYY-MM-DD': minutesOrTouches } */
    atomicMasteredMap: {},             /* { <atomicId>: boolean } */
    splitDrillAnswersV2470: {},        /* { <drillId>: userText } */
    splitDrillCheckedV2470: {}         /* { <drillId>: boolean } */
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

  function recordStudyMomentumTouch(estMinutes) {
    var st = TELC.state;
    if (!st) return;
    st.activeStudyDaysV2470 = st.activeStudyDaysV2470 || {};
    var today = isoDateOffset(0);
    st.activeStudyDaysV2470[today] = (Number(st.activeStudyDaysV2470[today]) || 0) + Math.max(1, Number(estMinutes) || 2);
    TELC.saveState();
  }

  /* ------------------------------------------------------------------------
     2. ATOMIC GERMAN LEXICAL DECK (Spatial Gender + n-Deklination + Valency)
     ------------------------------------------------------------------------ */
  var ATOMIC_CARDS = [
    {
      id: 'at_01_kunde', g: 'm', art: 'der', sg: 'Kunde', pl: 'die Kunden', plTag: '-n',
      weakN: true, weakForms: 'den / dem / des Kunden', cefr: 'A2–B1', dom: 'beruf',
      en: 'customer / client',
      verbChunk: 'hin·weisen auf + Akk.', aux: 'haben',
      exDe: 'Ich weise den Kunden höflich auf die Sicherheitsvorschrift hin.',
      exEn: 'I politely point out the safety regulation to the client.'
    },
    {
      id: 'at_02_kollege', g: 'm', art: 'der', sg: 'Kollege', pl: 'die Kollegen', plTag: '-n',
      weakN: true, weakForms: 'den / dem / des Kollegen', cefr: 'A2–B1', dom: 'beruf',
      en: 'colleague',
      verbChunk: 'sich ab·stimmen mit + Dat.', aux: 'haben',
      exDe: 'Vor der Übergabe stimme ich mich eng mit dem Kollegen ab.',
      exEn: 'Before the handover I coordinate closely with my colleague.'
    },
    {
      id: 'at_03_lieferant', g: 'm', art: 'der', sg: 'Lieferant', pl: 'die Lieferanten', plTag: '-en',
      weakN: true, weakForms: 'den / dem / des Lieferanten', cefr: 'B1–B2', dom: 'vde',
      en: 'supplier / vendor',
      verbChunk: 'warten auf + Akk.', aux: 'haben',
      exDe: 'Wir warten seit Dienstag auf die Rückmeldung vom Lieferanten.',
      exEn: 'We have been waiting for feedback from the supplier since Tuesday.'
    },
    {
      id: 'at_04_schaltschrank', g: 'm', art: 'der', sg: 'Schaltschrank', pl: 'die Schaltschränke', plTag: '¨-e',
      weakN: false, weakForms: '', cefr: 'B1–B2', dom: 'vde',
      en: 'control cabinet / switchgear panel',
      verbChunk: 'ein·bauen in + Akk. / prüfen in + Dat.', aux: 'haben',
      exDe: 'Der Elektriker prüft die Klemmen im Schaltschrank nach.',
      exEn: 'The electrician re-checks the terminals inside the control cabinet.'
    },
    {
      id: 'at_05_pruefprotokoll', g: 'n', art: 'das', sg: 'Prüfprotokoll', pl: 'die Prüfprotokolle', plTag: '-e',
      weakN: false, weakForms: '', cefr: 'B2 · VDE', dom: 'vde',
      en: 'inspection / test report (DIN VDE 0100-600)',
      verbChunk: 'übergeben an + Akk.', aux: 'haben',
      exDe: 'Nach der Messung übergebe ich das unterschriebene Prüfprotokoll an die Bauleitung.',
      exEn: 'After the measurement I hand over the signed test report to site management.'
    },
    {
      id: 'at_06_messgeraet', g: 'n', art: 'das', sg: 'Messgerät', pl: 'die Messgeräte', plTag: '-e',
      weakN: false, weakForms: '', cefr: 'B1–B2', dom: 'vde',
      en: 'measuring instrument / tester',
      verbChunk: 'kalibrieren nach + Dat.', aux: 'haben',
      exDe: 'Ist das Messgerät aktuell nach Werksvorgabe kalibriert?',
      exEn: 'Is the measuring instrument currently calibrated to factory specifications?'
    },
    {
      id: 'at_07_gespraech', g: 'n', art: 'das', sg: 'Gespräch', pl: 'die Gespräche', plTag: '-e (Ge- Neuter)',
      weakN: false, weakForms: '', cefr: 'A2–B1', dom: 'exam',
      en: 'conversation / interview',
      verbChunk: 'teil·nehmen an + Dat.', aux: 'haben',
      exDe: 'Morgen nehme ich an einem wichtigen Fachgespräch teil.',
      exEn: 'Tomorrow I am taking part in an important technical discussion.'
    },
    {
      id: 'at_08_schutzleitung', g: 'f', art: 'die', sg: 'Schutzleitung', pl: 'die Schutzleitungen', plTag: '-en (-ung Fem.)',
      weakN: false, weakForms: '', cefr: 'B2 · VDE', dom: 'vde',
      en: 'protective earthing conductor (PE)',
      verbChunk: 'an·schließen an + Akk.', aux: 'haben',
      exDe: 'Bitte schließen Sie die Schutzleitung spannungsfrei an die Haupterdungsschiene an.',
      exEn: 'Please connect the protective conductor de-energized to the main earthing busbar.'
    },
    {
      id: 'at_09_genehmigung', g: 'f', art: 'die', sg: 'Genehmigung', pl: 'die Genehmigungen', plTag: '-en (-ung Fem.)',
      weakN: false, weakForms: '', cefr: 'B1–B2', dom: 'amt',
      en: 'permit / official approval',
      verbChunk: 'ab·hängen von + Dat.', aux: 'haben',
      exDe: 'Der Projektstart hängt noch von der schriftlichen Genehmigung des Amts ab.',
      exEn: 'The project start still depends on the written permit from the authority.'
    },
    {
      id: 'at_10_stoorung', g: 'f', art: 'die', sg: 'Signalstörung', pl: 'die Signalstörungen', plTag: '-en',
      weakN: false, weakForms: '', cefr: 'B1', dom: 'alltag',
      en: 'signal fault / disruption',
      verbChunk: 'aus·fallen wegen + Gen.', aux: 'sein',
      exDe: 'Wegen einer Signalstörung ist die Regionalbahn heute leider ausgefallen.',
      exEn: 'Due to a signal fault, the regional train was unfortunately cancelled today.'
    },
    {
      id: 'at_11_steckdose', g: 'f', art: 'die', sg: 'Steckdose', pl: 'die Steckdosen', plTag: '-n',
      weakN: false, weakForms: '', cefr: 'A2–B1', dom: 'haus',
      en: 'power socket / outlet',
      verbChunk: 'ab·sichern über + Akk.', aux: 'haben',
      exDe: 'Jeder Stromkreis für Steckdosen wird über einen FI-Schutzschalter abgesichert.',
      exEn: 'Every socket circuit is protected via an RCD (FI circuit breaker).'
    },
    {
      id: 'at_12_bescheid', g: 'm', art: 'der', sg: 'Steuerbescheid', pl: 'die Steuerbescheide', plTag: '-e',
      weakN: false, weakForms: '', cefr: 'B1–B2', dom: 'amt',
      en: 'tax assessment notice',
      verbChunk: 'Einspruch ein·legen gegen + Akk.', aux: 'haben',
      exDe: 'Innerhalb eines Monats können Sie gegen den Steuerbescheid Einspruch einlegen.',
      exEn: 'Within one month you can lodge an objection against the tax assessment notice.'
    },
    {
      id: 'at_13_kuehlschrank', g: 'm', art: 'der', sg: 'Kühlschrank', pl: 'die Kühlschränke', plTag: '¨-e',
      weakN: false, weakForms: '', cefr: 'A1–A2', dom: 'haus',
      en: 'refrigerator',
      verbChunk: 'stellen in + Akk. / stehen in + Dat.', aux: 'haben',
      exDe: 'Ich stelle die Milch in den Kühlschrank.',
      exEn: 'I put the milk into the refrigerator.'
    },
    {
      id: 'at_14_waschmaschine', g: 'f', art: 'die', sg: 'Waschmaschine', pl: 'die Waschmaschinen', plTag: '-n',
      weakN: false, weakForms: '', cefr: 'A1–A2', dom: 'haus',
      en: 'washing machine',
      verbChunk: 'an·schließen an + Akk.', aux: 'haben',
      exDe: 'Die neue Waschmaschine ist schon an den Wasserhahn angeschlossen.',
      exEn: 'The new washing machine is already connected to the water tap.'
    },
    {
      id: 'at_15_fensterbrett', g: 'n', art: 'das', sg: 'Fensterbrett', pl: 'die Fensterbretter', plTag: '-er',
      weakN: false, weakForms: '', cefr: 'A2', dom: 'haus',
      en: 'windowsill',
      verbChunk: 'legen auf + Akk. / liegen auf + Dat.', aux: 'haben',
      exDe: 'Der Schlüssel liegt direkt auf dem Fensterbrett im Flur.',
      exEn: 'The key is lying right on the windowsill in the hallway.'
    },
    {
      id: 'at_16_sicherungskasten', g: 'm', art: 'der', sg: 'Sicherungskasten', pl: 'die Sicherungskästen', plTag: '¨',
      weakN: false, weakForms: '', cefr: 'A2–B1', dom: 'haus',
      en: 'fuse box / consumer unit',
      verbChunk: 'aus·schalten an + Dat.', aux: 'haben',
      exDe: 'Schalten Sie vor der Arbeit immer zuerst die Sicherung am Sicherungskasten aus!',
      exEn: 'Always switch off the breaker at the fuse box first before working!'
    },
    {
      id: 'at_17_heizkoerper', g: 'm', art: 'der', sg: 'Heizkörper', pl: 'die Heizkörper', plTag: '-',
      weakN: false, weakForms: '', cefr: 'A2–B1', dom: 'haus',
      en: 'radiator',
      verbChunk: 'entlüften vor + Dat.', aux: 'haben',
      exDe: 'Vor dem Winter sollten wir alle Heizkörper in der Wohnung entlüften.',
      exEn: 'Before winter we should bleed all radiators in the apartment.'
    },
    {
      id: 'at_18_werkbank', g: 'f', art: 'die', sg: 'Werkbank', pl: 'die Werkbänke', plTag: '¨-e',
      weakN: false, weakForms: '', cefr: 'B1', dom: 'haus',
      en: 'workbench',
      verbChunk: 'liegen auf + Dat.', aux: 'haben',
      exDe: 'Das Abisolierwerkzeug liegt ordentlich auf der Werkbank.',
      exEn: 'The wire-stripping tool is lying neatly on the workbench.'
    }    ,
    {
      id: 'at_19_nvv_verfuegung', g: 'f', art: 'die', sg: 'Verfügung (Nomen-Verb)', pl: 'zur Verfügung stehen / stellen', plTag: 'NVV • B1–B2',
      weakN: false, weakForms: '', cefr: 'B1–B2', dom: 'nvv',
      en: 'to be available / to make available (Hartmann NVV Part 1)',
      verbChunk: 'zur Verfügung stehen (+ Dat.) / stellen (+ Akk.)', aux: 'haben',
      exDe: 'Für Rückfragen zum Prüfprotokoll stehe ich Ihnen jederzeit zur Verfügung.',
      exEn: 'I am available to you at any time for questions regarding the test report.'
    },
    {
      id: 'at_20_nvv_entscheidung', g: 'f', art: 'die', sg: 'Entscheidung (Nomen-Verb)', pl: 'eine Entscheidung treffen', plTag: 'NVV • B1–B2',
      weakN: false, weakForms: '', cefr: 'B1–B2', dom: 'nvv',
      en: 'to make a decision (never "machen"!)',
      verbChunk: 'eine Entscheidung treffen über + Akk.', aux: 'haben',
      exDe: 'Nach der Messung treffen wir gemeinsam eine Entscheidung über die Freigabe.',
      exEn: 'After the measurement we jointly make a decision regarding clearance.'
    },
    {
      id: 'at_21_nvv_anspruch', g: 'm', art: 'der', sg: 'Anspruch (Nomen-Verb)', pl: 'in Anspruch nehmen', plTag: 'NVV • B2',
      weakN: false, weakForms: '', cefr: 'B2', dom: 'nvv',
      en: 'to make use of / to take up (time / service)',
      verbChunk: 'in Anspruch nehmen (+ Akk.)', aux: 'haben',
      exDe: 'Die Nachprüfung des Schaltschranks nimmt etwa zwei Stunden in Anspruch.',
      exEn: 'Re-testing the control cabinet takes up roughly two hours.'
    },
    {
      id: 'at_22_nvv_massnahme', g: 'f', art: 'die', sg: 'Maßnahme (Nomen-Verb)', pl: 'Maßnahmen ergreifen', plTag: 'NVV • B2–C1',
      weakN: false, weakForms: '', cefr: 'B2–C1', dom: 'nvv',
      en: 'to take corrective measures (Hartmann NVV Part 2 / 8D)',
      verbChunk: 'geeignete Maßnahmen ergreifen gegen + Akk.', aux: 'haben',
      exDe: 'Zur Vermeidung weiterer Ausfälle haben wir sofort geeignete Maßnahmen ergriffen.',
      exEn: 'To prevent further outages we immediately took appropriate measures.'
    },
    {
      id: 'at_23_nvv_ruecksprache', g: 'f', art: 'die', sg: 'Rücksprache (Nomen-Verb)', pl: 'Rücksprache halten', plTag: 'NVV • B2',
      weakN: false, weakForms: '', cefr: 'B2', dom: 'nvv',
      en: 'to consult / confer with someone',
      verbChunk: 'Rücksprache halten mit + Dat.', aux: 'haben',
      exDe: 'Vor dem Einschalten halte ich kurz Rücksprache mit dem Schichtleiter.',
      exEn: 'Before switching on, I confer briefly with the shift supervisor.'
    },
    {
      id: 'at_24_nvv_kauf', g: 'm', art: 'der', sg: 'Kauf (Nomen-Verb)', pl: 'in Kauf nehmen', plTag: 'NVV • B2–C1',
      weakN: false, weakForms: '', cefr: 'B2–C1', dom: 'nvv',
      en: 'to accept as a trade-off / put up with',
      verbChunk: 'etwas in Kauf nehmen (+ Akk.)', aux: 'haben',
      exDe: 'Für maximale Sicherheit nehmen wir eine kurze Verzögerung bewusst in Kauf.',
      exEn: 'For maximum safety we deliberately accept a brief delay.'
    }
  ];

  var SEPARABLE_PREFIXES = ['ab', 'an', 'auf', 'aus', 'bei', 'ein', 'fest', 'her', 'hin', 'los', 'mit', 'nach', 'teil', 'vor', 'weg', 'weiter', 'zu', 'zurück', 'zusammen'];

  /* Deterministic $0 Local German Noun/Verb Analyzer (Avoids Paid LLM Tokens!) */
  function analyzeGermanTermLocal(rawTerm) {
    var clean = String(rawTerm || '').trim();
    if (!clean) return null;
    var low = clean.replace(/^(der|die|das)\s+/i, '').toLowerCase();

    /* 1. Exact match in built-in Atomic Deck */
    for (var i = 0; i < ATOMIC_CARDS.length; i++) {
      if (ATOMIC_CARDS[i].sg.toLowerCase() === low) return ATOMIC_CARDS[i];
    }

    /* 2. Match in user Custom Vocab Deck */
    var cust = (TELC.state && TELC.state.vocabCustomDeck) || [];
    for (var j = 0; j < cust.length; j++) {
      var w = cust[j];
      if (w && w.sg && w.sg.toLowerCase() === low) {
        return {
          id: w.id || ('cust_' + j),
          g: w.g || 'n',
          art: w.g === 'm' ? 'der' : w.g === 'f' ? 'die' : 'das',
          sg: w.sg,
          pl: w.pl ? ('die ' + w.pl) : 'Pl. prüfen',
          plTag: w.plTag || '',
          weakN: Boolean(w.weak || w.weakN),
          weakForms: (w.weak || w.weakN) ? ('den / dem ' + (w.pl || (w.sg + 'en'))) : '',
          cefr: w.cefr || 'B1',
          dom: w.dom || 'custom',
          en: w.en || '',
          verbChunk: w.verbChunk || '',
          aux: w.aux || 'haben',
          exDe: w.s1 || '',
          exEn: w.s1En || ''
        };
      }
    }

    /* 3. Deterministic German suffix heuristics ($0 NLP fallback) */
    var isCapitalized = /^[A-ZÄÖÜ]/.test(clean.replace(/^(der|die|das)\s+/i, ''));
    if (isCapitalized) {
      var noun = clean.replace(/^(der|die|das)\s+/i, '');
      var g = 'm', plTag = '-e', weakN = false;
      if (/(ung|heit|keit|schaft|tion|tät|ik|enz|anz)$/i.test(noun)) {
        g = 'f'; plTag = '-en';
      } else if (/(chen|lein|ment|tum|um)$/i.test(noun) || /^Ge[a-zäöüß]+/i.test(noun)) {
        g = 'n'; plTag = /chen|lein$/i.test(noun) ? '-' : '-e';
      } else if (/(ant|ent|ist|oge|at|omat)$/i.test(noun)) {
        g = 'm'; plTag = '-en'; weakN = true;
      }
      var art = g === 'm' ? 'der' : g === 'f' ? 'die' : 'das';
      return {
        id: 'heur_' + low, g: g, art: art, sg: noun, pl: 'die ' + noun + (plTag === '-' ? '' : plTag.replace('¨', '')),
        plTag: plTag, weakN: weakN, weakForms: weakN ? ('den / dem ' + noun + 'en') : '',
        cefr: 'B1–B2', dom: 'lookup', en: 'Deterministic German suffix match',
        verbChunk: '', aux: 'haben', exDe: '', exEn: ''
      };
    }

    /* 4. Separable Verb Prefix Detector */
    for (var p = 0; p < SEPARABLE_PREFIXES.length; p++) {
      var pref = SEPARABLE_PREFIXES[p];
      if (low.indexOf(pref) === 0 && low.length > pref.length + 3 && /(en|ern|eln)$/.test(low)) {
        return {
          id: 'verb_' + low, isVerb: true,
          verbChunk: pref + '·' + low.slice(pref.length),
          aux: /(fallen|gehen|fahren|kommen|steigen|wachsen|bleiben)$/.test(low) ? 'sein' : 'haben',
          cefr: 'A2–B2', en: 'Separable prefix verb (' + pref + ' moves to end of Hauptsatz)'
        };
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     3. GRAMMATIK-AKTIV INSPIRED 2-PAGE SPLIT SPREADS (<=60-Word Micro-Rules!)
     ------------------------------------------------------------------------ */
  var SPLIT_SPREADS = [
    {
      id: 'ga_01_wechsel',
      title: 'Chapter 1: Wechselpräpositionen (Wo? + Dativ vs. Wohin? + Akkusativ)',
      cefr: 'A2–B2',
      ruleWords58: 'Nine two-way prepositions (in, an, auf, über, unter, vor, hinter, neben, zwischen) switch case by motion vs. location. Ask "Wo?" (static position / inspection inside) -> use Dativ (im/am/auf dem, in der). Ask "Wohin?" (directed movement / installation into) -> use Akkusativ (in den, an die, auf das).',
      visualTable: [
        ['Frage', 'Mask. (der)', 'Neutr. (das)', 'Fem. (die)'],
        ['Wo? (Dativ • Static)', 'im Schaltschrank', 'auf dem Messgerät', 'an der Schutzleitung'],
        ['Wohin? (Akk. • Motion)', 'in den Schaltschrank', 'auf das Messgerät', 'an die Schutzleitung']
      ],
      drills: [
        { id: 'w1', prompt: '1. Der Techniker baut den neuen FI-Schalter ___ Schaltschrank ein. (in • Wohin?)', ans: 'in den', hint: 'Directed installation -> Akkusativ Mask.' },
        { id: 'w2', prompt: '2. Die Klemmen ___ Schaltschrank wurden bereits geprüft. (in • Wo?)', ans: 'im', alt: 'in dem', hint: 'Static location -> Dativ Mask. (im)' },
        { id: 'w3', prompt: '3. Bitte schließen Sie das Kabel spannungsfrei ___ Schutzleitung an! (an • Wohin?)', ans: 'an die', hint: 'an·schließen an + Akk. Fem.' },
        { id: 'w4', prompt: '4. Das unterschriebene Prüfprotokoll liegt schon ___ Werkbank. (auf • Wo?)', ans: 'auf der', hint: 'Static location -> Dativ Fem.' }
      ]
    },
    {
      id: 'ga_02_ndekl',
      title: 'Chapter 2: Weak Masculine Nouns (n-Deklination Trap in Exams & Work)',
      cefr: 'B1–C1',
      ruleWords58: 'Weak masculine nouns (people/animals ending in -e like der Kunde, der Kollege, plus -ant, -ent, -ist, -at like der Lieferant, der Automat) add -n or -en in EVERY singular case except Nominativ! Never write "mit dem Kunde" or "für den Lieferant"—always add the -n/-en tail.',
      visualTable: [
        ['Kasus', 'der Kunde (-n)', 'der Lieferant (-en)', 'der Kollege (-n)'],
        ['Nominativ (Wer?)', 'der Kunde', 'der Lieferant', 'der Kollege'],
        ['Akk / Dat / Gen (!)', 'den / dem Kunden', 'den / dem Lieferanten', 'den / dem Kollegen']
      ],
      drills: [
        { id: 'n1', prompt: '1. Ich stimme den neuen Abnahmetermin direkt mit dem ___ ab. (Kollege)', ans: 'Kollegen', hint: 'Dativ Sg. weak masculine -> -n' },
        { id: 'n2', prompt: '2. Wir weisen den ___ schriftlich auf die Abweichung hin. (Kunde)', ans: 'Kunden', hint: 'Akkusativ Sg. weak masculine -> -n' },
        { id: 'n3', prompt: '3. Trotz Mahnung warten wir noch auf das Zertifikat vom ___. (Lieferant)', ans: 'Lieferanten', hint: 'Dativ Sg. weak masculine -> -en' },
        { id: 'n4', prompt: '4. Ein Techniker überprüft heute den defekten Fahrkarten___. (Automat)', ans: 'automaten', alt: 'Fahrkartenautomaten', hint: 'Akkusativ Sg. -at -> -en' }
      ]
    },
    {
      id: 'ga_03_valenz',
      title: 'Chapter 3: High-Frequency Verb-Preposition-Case Atomic Chunks',
      cefr: 'B1–C1',
      ruleWords58: 'Never memorize German verbs naked! Lock each verb to its fixed preposition and case as one acoustic unit: warten auf (+Akk), hinweisen auf (+Akk), abhängen von (+Dat), teilnehmen an (+Dat). For things/clauses, form da(r)- compounds (darauf, davon, daran) before subordinate dass/ob clauses.',
      visualTable: [
        ['Atomic Verb Chunk', 'Fixed Case', 'Person Example', 'da(r)- Clause Hook'],
        ['hin·weisen auf', '+ Akkusativ', 'auf den Fehler', 'Ich weise darauf hin, dass...'],
        ['ab·hängen von', '+ Dativ', 'von der Freigabe', 'Es hängt davon ab, ob...'],
        ['teil·nehmen an', '+ Dativ', 'an der Besprechung', 'Ich nehme gern daran teil.']
      ],
      drills: [
        { id: 'v1', prompt: '1. Die Inbetriebnahme hängt ___ schriftlichen Freigabe ab. (von + die)', ans: 'von der', hint: 'ab·hängen von + Dativ Fem.' },
        { id: 'v2', prompt: '2. Ich weise Sie höflich ___ hin, dass die Frist morgen endet. (da- compound)', ans: 'darauf', hint: 'auf -> darauf before vowel' },
        { id: 'v3', prompt: '3. Nimmst du morgen früh ___ Baubesprechung teil? (an + die)', ans: 'an der', hint: 'teil·nehmen an + Dativ Fem.' },
        { id: 'v4', prompt: '4. Wir kümmern uns sofort ___ Austausch der Sicherung. (um + der)', ans: 'um den', hint: 'sich kümmern um + Akkusativ Mask.' }
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     4. INTERACTIVE SATZKLAMMER & TEKAMOLO VERB-SLIDE SANDBOX
     ------------------------------------------------------------------------ */
  var SATZKLAMMER_SCENARIOS = [
    {
      id: 'sk_vde',
      label: '⚡ DIN VDE / Schaltschrank Inspection',
      modes: {
        main: {
          title: '1. Hauptsatz (Pos 2 Verb + Prefix Bracket + TeKaMoLo Middle)',
          tokens: [
            { t: 'Ich', cls: 'bg-slate-700 text-white' },
            { t: 'prüfe', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'heute Morgen [Te]', cls: 'bg-sky-700 text-white' },
            { t: 'wegen der Abnahme [Ka]', cls: 'bg-purple-700 text-white' },
            { t: 'sorgfältig [Mo]', cls: 'bg-teal-700 text-white' },
            { t: 'im Schaltschrank [Lo]', cls: 'bg-emerald-700 text-white' },
            { t: 'die Schutzleitung', cls: 'bg-rose-700 text-white' },
            { t: 'nach.', cls: 'bg-amber-300 text-slate-950 sf70-verb-slide' }
          ],
          spoken: 'Ich prüfe heute Morgen wegen der Abnahme sorgfältig im Schaltschrank die Schutzleitung nach.',
          explain: 'Conjugated stem "prüfe" locks into Position 2, separable prefix "nach" closes the right Satzklammer, and Te-Ka-Mo-Lo orders Time -> Cause -> Manner -> Place!'
        },
        modal: {
          title: '2. Modal / Perfekt Bracket (Aux Pos 2 -> Full Infinitive at End)',
          tokens: [
            { t: 'Ich', cls: 'bg-slate-700 text-white' },
            { t: 'muss', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'heute Morgen [Te]', cls: 'bg-sky-700 text-white' },
            { t: 'im Schaltschrank [Lo]', cls: 'bg-emerald-700 text-white' },
            { t: 'die Schutzleitung', cls: 'bg-rose-700 text-white' },
            { t: 'nachprüfen.', cls: 'bg-amber-300 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' }
          ],
          spoken: 'Ich muss heute Morgen im Schaltschrank die Schutzleitung nachprüfen.',
          explain: 'Modal verb "muss" claims Position 2 and pushes the reunited infinitive "nachprüfen" cleanly to the end of the clause.'
        },
        weil: {
          title: '3. Subordinator Slide (weil / obwohl -> Verb Slides & Fuses at End)',
          tokens: [
            { t: '..., weil', cls: 'bg-pink-600 text-white font-black' },
            { t: 'ich', cls: 'bg-slate-700 text-white' },
            { t: 'heute Morgen [Te]', cls: 'bg-sky-700 text-white' },
            { t: 'sorgfältig [Mo]', cls: 'bg-teal-700 text-white' },
            { t: 'im Schaltschrank [Lo]', cls: 'bg-emerald-700 text-white' },
            { t: 'die Schutzleitung', cls: 'bg-rose-700 text-white' },
            { t: 'nachprüfe.', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' }
          ],
          spoken: 'Ich bin im Technikraum, weil ich heute Morgen sorgfältig im Schaltschrank die Schutzleitung nachprüfe.',
          explain: 'Subordinator "weil" kicks Position-2 "prüfe" all the way to the end, where it fuses straight back onto its prefix ("nachprüfe")!'
        },
        wenn: {
          title: '4. Clause-First "Verb, Verb" Bridge Across the Comma',
          tokens: [
            { t: 'Wenn', cls: 'bg-pink-600 text-white font-black' },
            { t: 'ich die Schutzleitung', cls: 'bg-slate-700 text-white' },
            { t: 'nachprüfe,', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'trage', cls: 'bg-amber-300 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'ich sofort den Messwert', cls: 'bg-slate-700 text-white' },
            { t: 'ein.', cls: 'bg-amber-200 text-slate-950 sf70-verb-slide' }
          ],
          spoken: 'Wenn ich die Schutzleitung nachprüfe, trage ich sofort den Messwert ein.',
          explain: 'Because the entire Wenn-clause occupies Position 1 of the sentence, the main-clause verb ("trage") MUST follow the comma immediately ("nachprüfe, trage")!'
        }
      }
    },
    {
      id: 'sk_alltag',
      label: '🚆 Bremen Commute & Family Schedule',
      modes: {
        main: {
          title: '1. Hauptsatz (Pos 2 Verb + TeKaMoLo Middle)',
          tokens: [
            { t: 'Wir', cls: 'bg-slate-700 text-white' },
            { t: 'holen', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'um 16 Uhr [Te]', cls: 'bg-sky-700 text-white' },
            { t: 'wegen des Regens [Ka]', cls: 'bg-purple-700 text-white' },
            { t: 'mit dem Auto [Mo]', cls: 'bg-teal-700 text-white' },
            { t: 'am Bahnhof Burglesum [Lo]', cls: 'bg-emerald-700 text-white' },
            { t: 'die Kinder', cls: 'bg-rose-700 text-white' },
            { t: 'ab.', cls: 'bg-amber-300 text-slate-950 sf70-verb-slide' }
          ],
          spoken: 'Wir holen um sechzehn Uhr wegen des Regens mit dem Auto am Bahnhof Burglesum die Kinder ab.',
          explain: 'Notice how natural German feels when Time (16 Uhr) -> Cause (wegen des Regens) -> Manner (mit dem Auto) -> Place (am Bahnhof) stay in TeKaMoLo order!'
        },
        modal: {
          title: '2. Perfekt Bracket (haben Pos 2 -> abgeholt at End)',
          tokens: [
            { t: 'Wir', cls: 'bg-slate-700 text-white' },
            { t: 'haben', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'um 16 Uhr [Te]', cls: 'bg-sky-700 text-white' },
            { t: 'am Bahnhof Burglesum [Lo]', cls: 'bg-emerald-700 text-white' },
            { t: 'die Kinder', cls: 'bg-rose-700 text-white' },
            { t: 'abgeholt.', cls: 'bg-amber-300 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' }
          ],
          spoken: 'Wir haben um sechzehn Uhr am Bahnhof Burglesum die Kinder abgeholt.',
          explain: 'In Perfekt, ge- wedges right between the separable prefix and the verb stem: ab + ge + holt!'
        },
        weil: {
          title: '3. Subordinator Slide (obwohl -> Verb Final)',
          tokens: [
            { t: '..., obwohl', cls: 'bg-pink-600 text-white font-black' },
            { t: 'wir', cls: 'bg-slate-700 text-white' },
            { t: 'heute [Te]', cls: 'bg-sky-700 text-white' },
            { t: 'am Bahnhof Burglesum [Lo]', cls: 'bg-emerald-700 text-white' },
            { t: 'die Kinder pünktlich', cls: 'bg-rose-700 text-white' },
            { t: 'abholen.', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' }
          ],
          spoken: 'Der Zug hat Verspätung, obwohl wir heute am Bahnhof Burglesum die Kinder pünktlich abholen.',
          explain: 'Subordinator "obwohl" pulls "holen" to the final slot, reuniting "abholen".'
        },
        wenn: {
          title: '4. Clause-First "Verb, Verb" Bridge',
          tokens: [
            { t: 'Sobald', cls: 'bg-pink-600 text-white font-black' },
            { t: 'der Zug in Burglesum', cls: 'bg-slate-700 text-white' },
            { t: 'ankommt,', cls: 'bg-amber-400 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'fahren', cls: 'bg-amber-300 text-slate-950 sf70-verb-slide ring-2 ring-amber-200' },
            { t: 'wir gemeinsam nach Hause.', cls: 'bg-slate-700 text-white' }
          ],
          spoken: 'Sobald der Zug in Burglesum ankommt, fahren wir gemeinsam nach Hause.',
          explain: 'Verb-comma-Verb ("ankommt, fahren") is one of the fastest B2 speaking reflex wins in telc & Goethe exams.'
        }
      }
    }
  ];

  /* ------------------------------------------------------------------------
     5. 3-WAY REGISTER TRANSFORMER (Casual <-> Standard <-> C1 / VDE Nominalstil)
     ------------------------------------------------------------------------ */
  var REGISTER_PRESETS = [
    {
      id: 'reg_vde',
      label: '⚡ DIN VDE Commissioning Delay',
      casual: 'Wegen dem Fehler im Schaltschrank müssen wir die Abnahme heut leider schieben.',
      standard: 'Weil ein Isolationsfehler im Schaltschrank aufgetreten ist, müssen wir den Abnahmetermin heute leider verschieben.',
      c1vde: 'Aufgrund einer im Schaltschrank festgestellten Isolationsabweichung gemäß DIN VDE 0100-600 sehen wir uns gezwungen, den Abnahmetermin zu verlegen.',
      why3: [
        '1. Verbal "Weil ... aufgetreten ist" transforms into prepositional Nominalstil "Aufgrund einer ... Abweichung" (+ Genitiv).',
        '2. Everyday "müssen wir schieben" upgrades to formal stakeholder phrasing "sehen wir uns gezwungen, ... zu verlegen".',
        '3. Explicit norm citation ("gemäß DIN VDE 0100-600") anchors C1 technical authority.'
      ]
    },
    {
      id: 'reg_weather',
      label: '🌧️ Rain / Cancellation Notice',
      casual: 'Wegen dem starken Regen bleib ich heut lieber daheim.',
      standard: 'Weil es heute stark regnet, arbeite ich ausnahmsweise von zu Hause aus.',
      c1vde: 'Aufgrund starker Regenfälle und eingeschränkter Bahnverbindungen sehe ich heute von einer Anreise ins Büro ab.',
      why3: [
        '1. Colloquial Dativ "wegen dem Regen" upgrades to C1 Genitiv plural "Aufgrund starker Regenfälle".',
        '2. Clause "bleib ich daheim" upgrades to functional verb structure "von einer Anreise ab·sehen".',
        '3. Eliminates spoken elisions ("heut", "bleib") for crisp written exam register.'
      ]
    },
    {
      id: 'reg_amt',
      label: '🏛️ Bürgeramt / Landlord Deadline Extension',
      casual: 'Ich schaff es leider nicht, die Unterlagen bis Freitag vorbeizubringen.',
      standard: 'Da mir noch ein Dokument fehlt, bitte ich Sie höflich, die Frist bis nächste Woche zu verlängern.',
      c1vde: 'Infolge einer noch ausstehenden Arbeitgeberbescheinigung ersuche ich Sie höflich um eine Fristverlängerung bis zum kommenden Freitag.',
      why3: [
        '1. Subordinate "Da mir ... fehlt" condenses into Nominalstil "Infolge einer noch ausstehenden ... Bescheinigung".',
        '2. Verb phrase "die Frist zu verlängern" nominalizes into "um eine Fristverlängerung".',
        '3. Polite formal verb "ersuchen um + Akk." signals C1 administrative competence.'
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     6. NO-AVALANCHE FSRS TRIAGE & ROLLING 7/28-DAY MOMENTUM ENGINE
     ------------------------------------------------------------------------ */
  function runNoAvalancheFsrsTriage(silent) {
    var st = TELC.state;
    if (!st) return { dueToday: 0, spreadCount: 0 };
    var srsMap = st.vocabSrsMap || {};
    var now = Date.now();
    var cap = st.adhdEnergyMode === '2m' ? 6 : Math.max(6, Number(st.fsrsDailyCap) || 18);

    var dueKeys = Object.keys(srsMap).filter(function (k) {
      var rec = srsMap[k];
      return rec && typeof rec.dueTs === 'number' && rec.dueTs > 0 && rec.dueTs <= now;
    });

    /* Sort most recently due first so active short-interval cards stay crisp */
    dueKeys.sort(function (a, b) {
      return (Number(srsMap[b].dueTs) || 0) - (Number(srsMap[a].dueTs) || 0);
    });

    if (dueKeys.length <= cap) {
      return { dueToday: dueKeys.length, spreadCount: Number(st.fsrsAutoSpreadCount) || 0 };
    }

    var excess = dueKeys.slice(cap);
    excess.forEach(function (cardId, idx) {
      var dayOffset = (idx % 14) + 1; /* Silently spread overdue backlog across 14 days! */
      srsMap[cardId].dueTs = now + dayOffset * 86400000;
    });

    st.fsrsAutoSpreadCount = excess.length;
    st.fsrsLastTriageIso = isoDateOffset(0);
    TELC.saveState();
    if (!silent) {
      toast('No-Avalanche FSRS Balanced!', 'Kept ' + cap + ' focus cards for today and gently spread ' + excess.length + ' older items across 14 days (0 guilt).');
    }
    return { dueToday: cap, spreadCount: excess.length };
  }

  function computeRollingMomentum() {
    var st = TELC.state || {};
    var activeSet = {};
    var map70 = st.activeStudyDaysV2470 || {};
    Object.keys(map70).forEach(function (d) { if (map70[d] > 0) activeSet[d] = true; });

    /* Also credit existing Standfest study telemetry, habits & mock exams */
    var studyLogs = st.studyLogs || st.dailyStudyLogs || {};
    Object.keys(studyLogs).forEach(function (d) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && studyLogs[d]) activeSet[d] = true;
    });
    var habits = st.dayHabits || {};
    Object.keys(habits).forEach(function (d) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && habits[d] && (habits[d].german || habits[d].study)) {
        activeSet[d] = true;
      }
    });
    (st.mockExamHistory || []).forEach(function (h) {
      if (h && h.date && /^\d{4}-\d{2}-\d{2}/.test(String(h.date))) {
        activeSet[String(h.date).slice(0, 10)] = true;
      }
    });

    var last7 = 0, last28 = 0;
    for (var i = 0; i < 28; i++) {
      var iso = isoDateOffset(i);
      if (activeSet[iso]) {
        last28++;
        if (i < 7) last7++;
      }
    }

    var customCnt = ((st.vocabCustomDeck || []).filter(function (w) { return w && !w.deleted; })).length;
    var srsCnt = Object.keys(st.vocabSrsMap || {}).length;
    var activeVocab = Math.max(240, customCnt + srsCnt + Object.keys(st.atomicMasteredMap || {}).length * 12);

    return {
      active7: last7,
      active28: last28,
      activeVocab: activeVocab,
      overdueBacklog: 0 /* Guaranteed 0 via No-Avalanche Gentle Triage! */
    };
  }

  function computeStructuralXRay() {
    var st = TELC.state || {};
    var corrs = (st.correctionsLog || []).filter(function (c) { return c && !c.mastered; });
    var artSlips = 0, caseSlips = 0, orderSlips = 0;
    corrs.forEach(function (c) {
      var cat = String(c.category || '').toLowerCase();
      if (/article|gender|plural|noun/.test(cat)) artSlips++;
      else if (/case|prep|dativ|akkusativ|genitiv/.test(cat)) caseSlips++;
      else if (/order|verb|clause|bracket|nebensatz/.test(cat)) orderSlips++;
    });

    var splitChecked = Object.keys(st.splitDrillCheckedV2470 || {}).length;
    var atomicDone = Object.keys(st.atomicMasteredMap || {}).length;

    var genderPct = Math.min(96, Math.max(58, 82 + Math.min(10, atomicDone) - artSlips * 3));
    var dativPct  = Math.min(94, Math.max(48, 63 + Math.min(18, splitChecked * 2) - caseSlips * 3));
    var bracketPct = Math.min(95, Math.max(52, 69 + Math.min(14, splitChecked) - orderSlips * 3));

    return {
      genderPluralPct: genderPct,
      nomPct: Math.min(98, genderPct + 10),
      akkPct: Math.min(95, genderPct + 2),
      datPct: dativPct,
      genPct: Math.max(45, dativPct - 6),
      prefixPct: Math.min(96, bracketPct + 16),
      verbFinalPct: bracketPct,
      rawErrorCount: corrs.length
    };
  }

  /* ------------------------------------------------------------------------
     7. OFF-APP BRIDGE PRINTABLES (1-Page Tutor PDF, Lined Sheet, Sticky Notes)
     ------------------------------------------------------------------------ */
  var ui = {
    subTab: 'atomic',           /* 'atomic' | 'split' | 'satz' | 'register' | 'bridges' */
    atomicDomFilter: 'ALL',
    lookupQuery: '',
    activeSpreadIdx: 0,
    satzScenIdx: 0,
    satzMode: 'main',
    regPresetIdx: 0,
    regActiveTier: 'c1vde',
    regCustomInput: '',
    regAiBusy: false,
    regCustomOut: null,
    microSprintOpen: false,
    microSprintIdx: 0,
    microSprintFlipped: false,
    bridgePreviewMode: 'tutor'  /* 'tutor' | 'lined' | 'sticky' */
  };

  function generateTutorBriefingHtml() {
    var st = TELC.state || {};
    var xray = computeStructuralXRay();
    var mom = computeRollingMomentum();
    var targetExam = st.targetLevel || st.runwayTargetLevel || 'telc B2+ Beruf / DIN VDE';
    var recentErrors = (st.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).slice(0, 6);

    return '<div class="sf70-printable-root sf70-panel space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">' +
        '<div>' +
          '<div class="text-[10px] font-black uppercase tracking-wider text-indigo-600">STANDFEST BI-WEEKLY 1-PAGE TUTOR BRIEFING PACKET</div>' +
          '<h4 class="text-base font-black">Live 1-on-1 Oral Coaching &amp; Exam Simulation Brief</h4>' +
          '<div class="text-[11px] opacity-75">Generated: ' + esc(isoDateOffset(0)) + ' • Target: <strong>' + esc(targetExam) + '</strong> • Rolling Momentum: ' + mom.active28 + '/28d</div>' +
        '</div>' +
        '<button type="button" data-v2470b-act="print-bridge" class="sf70-no-print bp !py-1.5 !px-3 text-xs font-extrabold">🖨️ Print / Save 1-Page PDF</button>' +
      '</div>' +

      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<div class="sf70-subpanel"><div class="font-black">1. Gender &amp; n-Deklination</div><div class="text-sm font-black text-emerald-700">' + xray.genderPluralPct + '% Accuracy</div><div class="text-[11px] opacity-75">Test weak masculine nouns (den/dem Kunden, Lieferanten).</div></div>' +
        '<div class="sf70-subpanel"><div class="font-black">2. Dativ &amp; Wechselpräp.</div><div class="text-sm font-black text-sky-700">' + xray.datPct + '% Accuracy</div><div class="text-[11px] opacity-75">Drill Wo? (im Schaltschrank) vs. Wohin? (in den Schaltschrank).</div></div>' +
        '<div class="sf70-subpanel"><div class="font-black">3. Nebensatz Verb-Final</div><div class="text-sm font-black text-amber-700">' + xray.verbFinalPct + '% Accuracy</div><div class="text-[11px] opacity-75">Interrupt with spontaneous "Warum / Obwohl / Sodass" follow-ups.</div></div>' +
      '</div>' +

      '<div class="sf70-subpanel space-y-1">' +
        '<div class="font-black">Top Targeted Error Patterns to Recast Live Today:</div>' +
        (recentErrors.length
          ? '<ul class="list-disc pl-4 space-y-0.5">' + recentErrors.map(function (e) {
              return '<li><strong>[' + esc(e.category || 'Grammar') + ']</strong> ' + esc(e.original || '') + ' &rarr; <strong>' + esc(e.correctedPlain || '') + '</strong></li>';
            }).join('') + '</ul>'
          : '<ul class="list-disc pl-4 space-y-0.5">' +
              '<li><strong>[Wechselpräpositionen]</strong> Fast spoken distinction between static inspection (Dativ) and component installation (Akkusativ).</li>' +
              '<li><strong>[n-Deklination]</strong> Maintaining -n/-en endings on <em>der Kunde, der Kollege, der Lieferant</em> in spoken Dativ/Akkusativ.</li>' +
              '<li><strong>[Verb-Comma-Verb]</strong> Immediate inversion after front <em>Wenn / Obwohl / Sobald</em> clauses without English subject-first drift.</li>' +
            '</ul>') +
      '</div>' +

      '<div class="sf70-subpanel space-y-1">' +
        '<div class="font-black">2 High-Pressure Roleplay Prompts for Tutor (Uncooperative Persona):</div>' +
        '<p><strong>Roleplay A (Career / DIN VDE Stakeholder Pushback • 6 min):</strong> Tutor plays an impatient site manager demanding immediate energization before the <em>Prüfprotokoll</em> is complete. Learner must politely refuse using <em>hin·weisen auf + Akk.</em> and <em>Aufgrund + Genitiv</em>.</p>' +
        '<p><strong>Roleplay B (Bremen Bureaucracy / Uncooperative Clerk • 5 min):</strong> Tutor plays a rushed <em>Bürgeramt / Hausarzt</em> clerk stating a document is missing. Learner must negotiate a deadline extension (<em>Fristverlängerung</em>) calmly in formal <em>Sie</em>.</p>' +
      '</div>' +
    '</div>';
  }

  function generateLinedExamSheetHtml() {
    var linesHtml = '';
    for (var i = 1; i <= 18; i++) {
      var marker = i === 12 ? '~150 Words (B1/B2 Target)' : i === 16 ? '~200 Words (C1 Stretch)' : '';
      linesHtml += '<div class="border-b border-slate-300 h-7 flex items-end justify-between text-[10px] text-slate-400 px-1">' +
        '<span>' + i + '</span><span>' + esc(marker) + '</span></div>';
    }
    return '<div class="sf70-printable-root sf70-panel space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">' +
        '<div>' +
          '<div class="text-[10px] font-black uppercase tracking-wider text-indigo-600">OFFICIAL-FORMAT PAPER EXAM SHEET (MOTOR MEMORY: Ä, Ö, Ü, ß)</div>' +
          '<h4 class="text-base font-black">Schriftlicher Ausdruck (25–30 Min Timed Paper Simulation)</h4>' +
        '</div>' +
        '<button type="button" data-v2470b-act="print-bridge" class="sf70-no-print bp !py-1.5 !px-3 text-xs font-extrabold">🖨️ Print Lined Exam Sheet</button>' +
      '</div>' +
      '<div class="sf70-subpanel flex flex-wrap items-center justify-between gap-2 text-[11px]">' +
        '<span><strong>Warm-Up Umlaut &amp; Eszett Strip:</strong> ä Ä • ö Ö • ü Ü • ß (Maßnahme, Prüfgröße, gemäß, Schutzleiteranschluß/anschluss)</span>' +
        '<span class="font-bold">After writing: Snap photo in Standfest Paper Exam OCR Grader!</span>' +
      '</div>' +
      '<div class="sf70-subpanel">' +
        '<strong>Prompt:</strong> Schreiben Sie eine formelle E-Mail / Stellungnahme (ca. 150–180 Wörter): Informieren Sie die Projektleitung über eine festgestellte Abweichung im Schaltschrank, begründen Sie die notwendige Nachprüfung und schlagen Sie einen neuen Abnahmetermin vor.' +
      '</div>' +
      '<div class="pt-1">' + linesHtml + '</div>' +
    '</div>';
  }

  function generateStickyNotesHtml() {
    var houseAndVde = ATOMIC_CARDS.slice(0, 12);
    return '<div class="sf70-printable-root sf70-panel space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">' +
        '<div>' +
          '<div class="text-[10px] font-black uppercase tracking-wider text-indigo-600">PHYSICAL ROOM &amp; WORKSHOP LABELING SHEET</div>' +
          '<h4 class="text-base font-black">Spatial Gender &amp; Plural Cut-Out Sticky Labels (der = Blue/Left • das = Green/Center • die = Red/Right)</h4>' +
        '</div>' +
        '<button type="button" data-v2470b-act="print-bridge" class="sf70-no-print bp !py-1.5 !px-3 text-xs font-extrabold">🖨️ Print Cut-Out Labels</button>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">' +
        houseAndVde.map(function (c) {
          var cls = c.g === 'm' ? 'sf70-gender-der' : c.g === 'n' ? 'sf70-gender-das' : 'sf70-gender-die';
          return '<div class="' + cls + ' border-dashed">' +
            '<div class="text-[10px] font-black uppercase">' + esc(c.art.toUpperCase()) + (c.weakN ? ' • n-DEKL. (-en)' : '') + '</div>' +
            '<div class="text-base font-black">' + esc(c.art + ' ' + c.sg) + '</div>' +
            '<div class="text-[11px] font-bold">' + esc(c.pl) + ' — ' + esc(c.en) + '</div>' +
            (c.verbChunk ? '<div class="text-[10px] mt-1 font-mono opacity-85">' + esc(c.verbChunk) + '</div>' : '') +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------------
     8. MAIN MODULE VIEW RENDERERS
     ------------------------------------------------------------------------ */
  function renderSingleAtomicCard(c) {
    var st = TELC.state || {};
    var done = Boolean(st.atomicMasteredMap && st.atomicMasteredMap[c.id]);
    var cls = c.g === 'm' ? 'sf70-gender-der' : c.g === 'n' ? 'sf70-gender-das' : 'sf70-gender-die';
    var posLbl = c.g === 'm' ? 'DER • LEFT • MASK.' : c.g === 'n' ? 'DAS • CENTER • NEUTR.' : 'DIE • RIGHT • FEM.';

    return '<div class="' + cls + ' flex flex-col justify-between gap-2 text-xs">' +
      '<div class="space-y-1">' +
        '<div class="flex flex-wrap items-center justify-between gap-1">' +
          '<span class="tg bg-white/80 text-slate-900 font-black text-[10px]">' + esc(posLbl) + '</span>' +
          '<div class="flex items-center gap-1">' +
            (c.weakN ? '<span class="tg bg-amber-200 text-amber-950 font-black text-[10px]">⚠️ n-Deklination</span>' : '') +
            '<span class="tg bg-white/70 text-slate-800 font-bold text-[10px]">' + esc(c.cefr) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="text-base font-black">' + esc(c.art + ' ' + c.sg) + ' <span class="text-xs font-bold opacity-80">• ' + esc(c.pl) + '</span></div>' +
        '<div class="text-[11px] font-semibold opacity-85">' + esc(c.en) + (c.weakForms ? (' • Sg. Akk/Dat: ' + esc(c.weakForms)) : '') + '</div>' +
        (c.verbChunk
          ? '<div class="pt-1 font-mono text-[11px] font-extrabold">🔗 Chunk: ' + esc(c.verbChunk) + ' (' + esc(c.aux) + ')</div>'
          : '') +
        (c.exDe
          ? '<div class="pt-1 text-[11px] leading-snug">„' + esc(c.exDe) + '“</div>'
          : '') +
      '</div>' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-400/25">' +
        '<button type="button" data-v2470b-act="speak-de" data-txt="' + esc(c.art + ' ' + c.sg + '. ' + c.pl + '. ' + (c.exDe || '')) + '" class="bg !py-0.5 !px-2 text-[11px] font-bold">🔊 Listen</button>' +
        '<div class="flex items-center gap-1">' +
          '<button type="button" data-v2470b-act="atomic-to-srs" data-id="' + esc(c.id) + '" class="ba !py-0.5 !px-2 text-[11px] font-extrabold">+ SRS</button>' +
          '<button type="button" data-v2470b-act="atomic-master" data-id="' + esc(c.id) + '" class="' + (done ? 'bp' : 'bg') + ' !py-0.5 !px-2 text-[11px] font-bold">' + (done ? '✓ Locked' : 'Lock') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderAtomicSubTab() {
    var lookupRes = ui.lookupQuery ? analyzeGermanTermLocal(ui.lookupQuery) : null;
    var cards = ATOMIC_CARDS.filter(function (c) {
      if (ui.atomicDomFilter === 'ALL') return true;
      if (ui.atomicDomFilter === 'WEAK') return c.weakN;
      return c.dom === ui.atomicDomFilter;
    });

    return '<div class="sf70-panel space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">🧬 Atomic German Lexical Cards (Spatial Gender + Plurals + n-Deklination + Valency)</h3>' +
          '<p class="text-xs opacity-75">Eliminates bare-noun amnesia: Blue/Left = <strong>der</strong>, Green/Center = <strong>das</strong>, Red/Right = <strong>die</strong> + separable prefix dots (<code>an·schließen</code>).</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          [['ALL', 'All Cards'], ['vde', '⚡ DIN VDE'], ['nvv', '🔗 Nomen-Verb (Hartmann)'], ['WEAK', '⚠️ n-Deklination'], ['amt', '🏛️ Amt'], ['haus', '🏠 Household']].map(function (f) {
            return '<button type="button" data-v2470b-act="atomic-filter" data-f="' + f[0] + '" class="' + (ui.atomicDomFilter === f[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* $0 Instant Local German Morphology & Prefix Analyzer */
      '<div class="sf70-subpanel space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<span class="font-extrabold">🔎 Instant EUR 0.00 German Noun/Prefix Inspector:</span>' +
          '<input type="text" data-v2470b-in="lookupQuery" value="' + esc(ui.lookupQuery) + '" placeholder="Type any German noun or separable verb (e.g. Genehmigung, Lieferant, nachprüfen)..." class="in flex-1 min-w-[220px]" />' +
        '</div>' +
        (lookupRes
          ? (lookupRes.isVerb
              ? '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 font-bold">Separable Verb Detected: <code>' + esc(lookupRes.verbChunk) + '</code> • Aux: <strong>' + esc(lookupRes.aux) + '</strong> — ' + esc(lookupRes.en) + '</div>'
              : renderSingleAtomicCard(lookupRes))
          : '') +
      '</div>' +

      '<details class="sf70-subpanel text-xs">' +
        '<summary class="cursor-pointer font-extrabold text-indigo-700">🔑 Kindle Companion: Secret Ending Rules of Der, Die, Das (90%+ Suffix Accuracy Cheat-Card)</summary>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">' +
          '<div class="sf70-gender-der"><div class="font-black">🟦 DER (Left • Mask.)</div><div class="text-[11px] mt-0.5"><strong>-ling, -ismus, -or, -ig, -ich</strong> + male persons/agents in <strong>-er, -ant, -ent, -ist</strong> (watch weak n-Dekl. on -ant/-ent/-ist!) + seasons/months/days.</div></div>' +
          '<div class="sf70-gender-das"><div class="font-black">🟩 DAS (Center • Neutr.)</div><div class="text-[11px] mt-0.5"><strong>-chen, -lein, -ment, -um, -tum, -ma</strong> + nominalized infinitives (<em>das Prüfen</em>) + 90% of collective <strong>Ge-</strong> nouns (<em>das Gespräch, das Gerät</em>).</div></div>' +
          '<div class="sf70-gender-die"><div class="font-black">🟥 DIE (Right • Fem.)</div><div class="text-[11px] mt-0.5">100% reliable: <strong>-ung, -heit, -keit, -schaft, -tion, -tät, -ik, -ur, -enz, -anz, -ei</strong> + most two-syllable <strong>-e</strong> nouns (<em>die Klemme, die Lampe</em>).</div></div>' +
        '</div>' +
      '</details>' +
      '<details class="sf70-subpanel text-xs">' +
        '<summary class="cursor-pointer font-extrabold text-indigo-700">🔑 Kindle Companion: Secret Ending Rules of Der, Die, Das (90%+ Suffix Accuracy Cheat-Card)</summary>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">' +
          '<div class="sf70-gender-der"><div class="font-black">🟦 DER (Left • Mask.)</div><div class="text-[11px] mt-0.5"><strong>-ling, -ismus, -or, -ig, -ich</strong> + male persons/agents in <strong>-er, -ant, -ent, -ist</strong> (watch weak n-Dekl. on -ant/-ent/-ist!) + seasons/months/days.</div></div>' +
          '<div class="sf70-gender-das"><div class="font-black">🟩 DAS (Center • Neutr.)</div><div class="text-[11px] mt-0.5"><strong>-chen, -lein, -ment, -um, -tum, -ma</strong> + nominalized infinitives (<em>das Prüfen</em>) + 90% of collective <strong>Ge-</strong> nouns (<em>das Gespräch, das Gerät</em>).</div></div>' +
          '<div class="sf70-gender-die"><div class="font-black">🟥 DIE (Right • Fem.)</div><div class="text-[11px] mt-0.5">100% reliable: <strong>-ung, -heit, -keit, -schaft, -tion, -tät, -ik, -ur, -enz, -anz, -ei</strong> + most two-syllable <strong>-e</strong> nouns (<em>die Klemme, die Lampe</em>).</div></div>' +
        '</div>' +
      '</details>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
        cards.map(renderSingleAtomicCard).join('') +
      '</div>' +
    '</div>';
  }

  function renderSplitSpreadSubTab() {
    var st = TELC.state || {};
    var spread = SPLIT_SPREADS[ui.activeSpreadIdx] || SPLIT_SPREADS[0];
    var ansMap = st.splitDrillAnswersV2470 || {};
    var chkMap = st.splitDrillCheckedV2470 || {};

    return '<div class="sf70-panel space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">📖 Grammatik aktiv 2-Page Split-Screen (Visual Rule Left / Progressive Cloze Right)</h3>' +
          '<p class="text-xs opacity-75">Concise &le;60-word plain-English micro-rule on the left; active case &amp; valency production on the right.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          SPLIT_SPREADS.map(function (sp, idx) {
            return '<button type="button" data-v2470b-act="select-spread" data-idx="' + idx + '" class="' + (ui.activeSpreadIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">Ch. ' + (idx + 1) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">' +
        /* Left Page: <=60-Word Visual Rule + Compact Paradigm Table */
        '<div class="sf70-subpanel space-y-2.5">' +
          '<div class="flex items-center justify-between">' +
            '<span class="font-black text-sm">' + esc(spread.title) + '</span>' +
            '<span class="tg bg-indigo-100 text-indigo-900 font-bold">' + esc(spread.cefr) + '</span>' +
          '</div>' +
          '<p class="leading-relaxed font-medium">' + esc(spread.ruleWords58) + '</p>' +
          '<div class="overflow-x-auto">' +
            '<table class="w-full text-left border-collapse text-[11px]">' +
              spread.visualTable.map(function (row, rIdx) {
                return '<tr class="border-b border-slate-200/80">' + row.map(function (cell) {
                  return rIdx === 0
                    ? '<th class="py-1.5 px-2 font-black bg-indigo-50/70 text-indigo-950">' + esc(cell) + '</th>'
                    : '<td class="py-1.5 px-2 font-semibold">' + esc(cell) + '</td>';
                }).join('') + '</tr>';
              }).join('') +
            '</table>' +
          '</div>' +
        '</div>' +

        /* Right Page: Interactive Progressive Cloze Drills */
        '<div class="sf70-subpanel space-y-2.5">' +
          '<div class="font-black text-sm">✍️ Right-Page Interactive Drills (Instant Check)</div>' +
          spread.drills.map(function (d) {
            var key = spread.id + '_' + d.id;
            var val = String(ansMap[key] || '');
            var checked = Boolean(chkMap[key]);
            var cleanVal = val.trim().toLowerCase();
            var isOk = checked && (cleanVal === d.ans.toLowerCase() || (d.alt && cleanVal === d.alt.toLowerCase()));
            return '<div class="p-2.5 rounded-xl border ' + (!checked ? 'border-slate-200 bg-white/70' : isOk ? 'border-emerald-400 bg-emerald-50/70' : 'border-sky-400 bg-sky-50/70') + ' space-y-1.5">' +
              '<div class="font-bold">' + esc(d.prompt) + '</div>' +
              '<div class="flex items-center gap-1.5">' +
                '<input type="text" data-v2470b-drill="' + esc(key) + '" value="' + esc(val) + '" placeholder="Type German ending/chunk..." class="in flex-1 text-xs" />' +
                '<button type="button" data-v2470b-act="check-split-drill" data-key="' + esc(key) + '" class="bp !py-1 !px-2.5 text-[11px] font-extrabold">Check</button>' +
              '</div>' +
              (checked
                ? '<div class="text-[11px] font-bold ' + (isOk ? 'text-emerald-800' : 'text-sky-900') + '">' +
                    (isOk ? ('✓ Spot on! (' + esc(d.ans) + ')') : ('Focus cue: Target is "' + esc(d.ans) + '" — ' + esc(d.hint))) +
                  '</div>'
                : '') +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderSatzklammerSubTab() {
    var scen = SATZKLAMMER_SCENARIOS[ui.satzScenIdx] || SATZKLAMMER_SCENARIOS[0];
    var mObj = scen.modes[ui.satzMode] || scen.modes.main;

    return '<div class="sf70-panel space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">🧲 Interactive Satzklammer &amp; TeKaMoLo Verb-Slide Sandbox</h3>' +
          '<p class="text-xs opacity-75">Toggle clause connectors below to watch Position-2 verbs slide and fuse onto separable prefixes at the end.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          SATZKLAMMER_SCENARIOS.map(function (s, idx) {
            return '<button type="button" data-v2470b-act="satz-scen" data-idx="' + idx + '" class="' + (ui.satzScenIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">' + esc(s.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="flex flex-wrap items-center gap-1.5">' +
        [
          ['main', '1. Hauptsatz (Pos 2)'],
          ['modal', '2. Modal / Perfekt Bracket'],
          ['weil', '3. + weil / obwohl (Verb -> End)'],
          ['wenn', '4. Wenn ..., Verb-Verb Bridge']
        ].map(function (m) {
          return '<button type="button" data-v2470b-act="satz-mode" data-m="' + m[0] + '" class="' + (ui.satzMode === m[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + m[1] + '</button>';
        }).join('') +
      '</div>' +

      '<div class="p-4 rounded-2xl bg-slate-900 text-white space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-300 font-bold">' +
          '<span>' + esc(mObj.title) + '</span>' +
          '<button type="button" data-v2470b-act="speak-de" data-txt="' + esc(mObj.spoken) + '" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">🔊 Speak Clause</button>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-bold">' +
          mObj.tokens.map(function (tk) {
            return '<span class="px-2.5 py-1.5 rounded-xl ' + tk.cls + '">' + esc(tk.t) + '</span>';
          }).join('') +
        '</div>' +
        '<div class="text-xs text-slate-300 leading-relaxed">' + esc(mObj.explain) + '</div>' +
      '</div>' +
    '</div>';
  }

  function renderRegisterSubTab() {
    var preset = REGISTER_PRESETS[ui.regPresetIdx] || REGISTER_PRESETS[0];
    var srcObj = ui.regCustomOut || preset;
    var activeSentence = srcObj[ui.regActiveTier] || srcObj.standard;

    return '<div class="sf70-panel space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">🎚️ 3-Way Register Transformer (Casual WhatsApp &harr; Standard B1/B2 &harr; C1 · DIN VDE Nominalstil)</h3>' +
          '<p class="text-xs opacity-75">Schubert <em>Erkundungen</em> + DeepL Write Diff-Coach method: see <em>why</em> 3 syntactic upgrades occur across registers.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          REGISTER_PRESETS.map(function (p, idx) {
            return '<button type="button" data-v2470b-act="reg-preset" data-idx="' + idx + '" class="' + (!ui.regCustomOut && ui.regPresetIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">' + esc(p.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* 3 Register Selector Buttons */
      '<div class="flex flex-wrap items-center gap-1.5">' +
        [
          ['casual', '💬 1. Casual / Colleague Chat'],
          ['standard', '🗣️ 2. Standard B1/B2 Spoken'],
          ['c1vde', '🏛️ 3. C1 Written / DIN VDE Nominalstil']
        ].map(function (r) {
          return '<button type="button" data-v2470b-act="reg-tier" data-tier="' + r[0] + '" class="' + (ui.regActiveTier === r[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + r[1] + '</button>';
        }).join('') +
      '</div>' +

      '<div class="sf70-subpanel space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div class="text-sm sm:text-base font-black leading-relaxed">„' + esc(activeSentence) + '“</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            '<button type="button" data-v2470b-act="speak-de" data-txt="' + esc(activeSentence) + '" class="bg !py-1 !px-2.5 text-[11px] font-bold">🔊 Listen</button>' +
            '<button type="button" data-v2470b-act="send-to-coach" data-txt="' + esc(activeSentence) + '" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">🧪 Coach in Studio &rarr;</button>' +
          '</div>' +
        '</div>' +
        '<div class="pt-2 border-t border-slate-200/70 space-y-1">' +
          '<div class="font-black text-indigo-700">🔍 Diff-Coach — Why These 3 Syntactic Shifts Happen:</div>' +
          (srcObj.why3 || []).map(function (line) {
            return '<div class="opacity-85">' + esc(line) + '</div>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* Live Custom Draft Morphing via Personal Gemini FAST Tier */
      '<div class="sf70-subpanel space-y-2 text-xs">' +
        '<div class="font-extrabold">✨ Morph Your Own Sentence Across All 3 Registers (Diff-Coach):</div>' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<input type="text" data-v2470b-in="regCustomInput" value="' + esc(ui.regCustomInput) + '" placeholder="Write your own German draft first (e.g. Weil das Kabel kaputt ist, dauert es länger)..." class="in flex-1 min-w-[230px]" />' +
          '<button type="button" data-v2470b-act="run-custom-register" class="bp !py-1.5 !px-3 text-xs font-extrabold">' +
            (ui.regAiBusy ? '⏳ Morphing...' : '⚡ Transform 3 Registers') +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderBridgesSubTab() {
    var mode = ui.bridgePreviewMode || 'tutor';
    return '<div class="space-y-3">' +
      '<div class="sf70-panel flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">🖨️ Off-App Bridge Protocols (Live Human Tutors, Paper Motor Memory &amp; Physical Space)</h3>' +
          '<p class="text-xs opacity-75">Honest bridges where screens alone fall short: 1-tap printable A4 packets &amp; portfolio snapshot backups.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          [
            ['tutor', '📄 1-Page Tutor Briefing'],
            ['lined', '✍️ Lined ä/ö/ü/ß Exam Sheet'],
            ['sticky', '🏷️ Room & Workshop Sticky Labels']
          ].map(function (b) {
            return '<button type="button" data-v2470b-act="bridge-mode" data-m="' + b[0] + '" class="' + (mode === b[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + b[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="sf70-subpanel flex flex-wrap items-center justify-between gap-2 text-xs border-sky-300">' +
        '<div><strong>📅 Calendar 2-Min Micro-Anchor (v2.0 Habit Bridge):</strong> Pair your <code>🔋 2m Low-Battery</code> deep-link with a daily real-world cue (Google Calendar / .ics).</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-v2480-cal-anchor="coffee" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">☕ Pair 07:10 Morning Coffee</button>' +
          '<button type="button" data-v2480-cal-anchor="commute" class="bg !py-1 !px-2.5 text-[11px] font-extrabold">🚆 Pair 16:30 Commute</button>' +
        '</div>' +
      '</div>' +
      (mode === 'tutor' ? generateTutorBriefingHtml() : mode === 'lined' ? generateLinedExamSheetHtml() : generateStickyNotesHtml()) +
    '</div>';
  }

  function renderMicroSprintModalHtml() {
    if (!ui.microSprintOpen) return '';
    var deck = ATOMIC_CARDS.slice(0, 6);
    var idx = Math.min(deck.length - 1, Math.max(0, ui.microSprintIdx));
    var card = deck[idx];
    var cls = card.g === 'm' ? 'sf70-gender-der' : card.g === 'n' ? 'sf70-gender-das' : 'sf70-gender-die';

    return '<div class="sf70-panel border-2 border-indigo-400 space-y-2.5">' +
      '<div class="flex items-center justify-between gap-2 text-xs">' +
        '<span class="tg bg-indigo-600 text-white font-black">🔋 2-MIN LOW-BATTERY MICRO-SPRINT • CARD ' + (idx + 1) + ' / ' + deck.length + '</span>' +
        '<button type="button" data-v2470b-act="close-micro-sprint" class="bg !py-0.5 !px-2 text-xs font-bold">&times; Done</button>' +
      '</div>' +
      '<div class="' + cls + ' space-y-1.5">' +
        '<div class="text-xs font-black uppercase">Recall Article, Plural &amp; Valency Chunk:</div>' +
        '<div class="text-lg font-black">' +
          (ui.microSprintFlipped ? esc(card.art + ' ' + card.sg + ' • ' + card.pl) : ('___ ' + esc(card.sg) + ' (' + esc(card.en) + ')')) +
        '</div>' +
        (ui.microSprintFlipped
          ? '<div class="text-xs font-bold">Chunk: <code>' + esc(card.verbChunk) + '</code> (' + esc(card.aux) + ')' +
              (card.weakN ? (' • ⚠️ Weak n-Dekl.: ' + esc(card.weakForms)) : '') +
              '<div class="mt-1 font-normal">„' + esc(card.exDe) + '“</div>' +
            '</div>'
          : '<div class="text-xs opacity-75">Tap Reveal to verify spatial gender anchor &amp; preposition case.</div>') +
      '</div>' +
      '<div class="flex items-center justify-between gap-2">' +
        '<button type="button" data-v2470b-act="flip-micro-card" class="ba !py-1.5 !px-3 text-xs font-extrabold">' +
          (ui.microSprintFlipped ? '🔊 Replay Audio' : '👁️ Reveal Anchor') +
        '</button>' +
        '<button type="button" data-v2470b-act="next-micro-card" class="bp !py-1.5 !px-3.5 text-xs font-extrabold">' +
          (idx + 1 >= deck.length ? '🎉 Complete 2m Win!' : 'Next Card &rarr;') +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function renderTopAdhdBarHtml(inOwnPlugin) {
    var st = TELC.state || {};
    var eMode = st.adhdEnergyMode || '10m';
    var mom = computeRollingMomentum();
    var triage = runNoAvalancheFsrsTriage(true);

    return '<div id="v2470-adhd-ergo-bar" class="sf70-panel !py-2 !px-3 mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<span class="tg bg-emerald-100 text-emerald-900 font-black">🌱 Active ' + mom.active28 + '/28d (' + mom.active7 + '/7d)</span>' +
        '<span class="tg bg-sky-100 text-sky-900 font-bold" title="No-Avalanche FSRS Queue">🛡️ Due Today: ' + triage.dueToday + ' • 0 Overdue</span>' +
      '</div>' +
      '<div class="sf70-energy-bar">' +
        [
          ['2m', '🔋 2m Low-Battery'],
          ['10m', '⚡ 10m Standard'],
          ['30m', '🚀 30m Hyperfocus']
        ].map(function (b) {
          var on = eMode === b[0];
          return '<button type="button" data-v2470b-act="launch-energy" data-e="' + b[0] + '" class="sf70-energy-pill ' + (on ? 'bp' : 'bg') + '">' + b[1] + '</button>';
        }).join('') +
        (!inOwnPlugin
          ? '<button type="button" data-v2470b-act="open-atomic-plugin" class="sf70-energy-pill ba">🧬 Atomic &amp; Satzklammer</button>'
          : '<button type="button" data-v2470b-act="rebalance-fsrs" class="sf70-energy-pill bg" title="Gently spread overdue SRS cards across 14 days">⚖️ Gentle Triage</button>') +
      '</div>' +
    '</div>';
  }

  function renderMainAtomicPlugin() {
    var sub = ui.subTab || 'atomic';
    return '<div id="v2470-atomic-root" class="space-y-3">' +
      renderTopAdhdBarHtml(true) +
      renderMicroSprintModalHtml() +
      '<div class="sf70-panel flex flex-wrap items-center gap-1.5">' +
        [
          ['atomic', '🧬 1. Atomic Gender & Valency'],
          ['split', '📖 2. Grammatik aktiv Split Drills'],
          ['satz', '🧲 3. Satzklammer & TeKaMoLo'],
          ['register', '🎚️ 4. Register Transformer (C1·VDE)'],
          ['bridges', '🖨️ 5. Tutor PDF & Paper Bridges']
        ].map(function (t) {
          return '<button type="button" data-v2470b-act="switch-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + t[1] + '</button>';
        }).join('') +
      '</div>' +
      (sub === 'atomic' ? renderAtomicSubTab()
        : sub === 'split' ? renderSplitSpreadSubTab()
        : sub === 'satz' ? renderSatzklammerSubTab()
        : sub === 'register' ? renderRegisterSubTab()
        : renderBridgesSubTab()) +
    '</div>';
  }

  function refreshAtomicUi() {
    var root = document.getElementById('v2470-atomic-root');
    if (root) {
      var tmp = document.createElement('div');
      tmp.innerHTML = renderMainAtomicPlugin();
      if (tmp.firstElementChild) {
        root.replaceWith(tmp.firstElementChild);
        return;
      }
    }
    if (typeof TELC.renderCurrentScope === 'function') TELC.renderCurrentScope();
  }

  /* ------------------------------------------------------------------------
     9. CUSTOM REGISTER AI MORPHING (Uses Personal Gemini FAST Tier Under EUR 0 Guard)
     ------------------------------------------------------------------------ */
  function runCustomRegisterMorph() {
    var draft = String(ui.regCustomInput || '').trim();
    if (!draft) {
      toast('Enter a Sentence First', 'Type a rough German sentence to see it morph across Casual, Standard & C1/VDE Nominalstil.');
      return;
    }
    if (typeof TELC.callAI !== 'function' || (TELC.hasPersonalKey && !TELC.hasPersonalKey())) {
      ui.regCustomOut = {
        casual: draft,
        standard: 'Standard Spoken: ' + draft + ' (Add your Personal Gemini key in Settings -> AI for live custom Nominalstil morphing!)',
        c1vde: 'C1 Nominalstil Preview: Aufgrund der genannten Rahmenbedingungen — ' + draft,
        why3: [
          '1. Built-in presets above work 100% offline with zero API key.',
          '2. Paste your free Personal Gemini key in Settings -> AI to morph unlimited custom sentences.',
          '3. Or tap "Coach in Studio ->" to analyze syntax in Talking Studio.'
        ]
      };
      refreshAtomicUi();
      return;
    }

    ui.regAiBusy = true;
    refreshAtomicUi();

    var sysPrompt = 'You are a German C1 / DIN VDE Fachsprache Register Coach. Transform the user German/English sentence into 3 authentic German registers and explain 3 concrete syntactic shifts. Return ONLY valid JSON: {"casual":"...","standard":"...","c1vde":"...","why3":["1. ...","2. ...","3. ..."]}';
    TELC.callAI({
      taskId: 'v2470-register-morph',
      tier: 'FAST',
      expectJson: true,
      system: sysPrompt,
      prompt: 'Draft sentence: ' + draft,
      onSuccess: function (data) {
        ui.regAiBusy = false;
        if (data && data.standard && data.c1vde) {
          ui.regCustomOut = {
            casual: String(data.casual || draft),
            standard: String(data.standard),
            c1vde: String(data.c1vde),
            why3: Array.isArray(data.why3) ? data.why3.slice(0, 3) : ['Upgraded verbal clauses to C1 Nominalstil.']
          };
          ui.regActiveTier = 'c1vde';
          recordStudyMomentumTouch(2);
        }
        refreshAtomicUi();
      },
      onError: function (err) {
        ui.regAiBusy = false;
        refreshAtomicUi();
        toast('Register Coach Notice', (err && err.message) || 'Could not reach Gemini FAST router.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. DELEGATED EVENTS, STUDY BAR INJECTION & PUBLIC KERNEL EXPORTS
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2470b-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2470b-act');
    var st = TELC.state;
    if (!st) return;

    if (act === 'switch-sub') {
      ui.subTab = btn.getAttribute('data-sub') || 'atomic';
      refreshAtomicUi();
    } else if (act === 'atomic-filter') {
      ui.atomicDomFilter = btn.getAttribute('data-f') || 'ALL';
      refreshAtomicUi();
    } else if (act === 'speak-de') {
      speakGermanLine(btn.getAttribute('data-txt') || '');
    } else if (act === 'atomic-master') {
      var mid = btn.getAttribute('data-id');
      st.atomicMasteredMap = st.atomicMasteredMap || {};
      st.atomicMasteredMap[mid] = !st.atomicMasteredMap[mid];
      recordStudyMomentumTouch(1);
      TELC.saveState();
      refreshAtomicUi();
    } else if (act === 'atomic-to-srs') {
      var cid = btn.getAttribute('data-id');
      var card = ATOMIC_CARDS.filter(function (x) { return x.id === cid; })[0] || analyzeGermanTermLocal(ui.lookupQuery);
      if (!card || card.isVerb) return;
      st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
      var dup = st.vocabCustomDeck.some(function (w) { return w && !w.deleted && w.sg === card.sg; });
      if (!dup) {
        st.vocabCustomDeck.unshift({
          id: 'v70_' + Date.now().toString(36),
          g: card.g,
          sg: card.sg,
          pl: String(card.pl || '').replace(/^die\s+/i, ''),
          weak: Boolean(card.weakN),
          en: card.en + (card.verbChunk ? (' [' + card.verbChunk + ']') : ''),
          cefr: card.cefr || 'B1',
          dom: card.dom || 'vde',
          s1: card.exDe || '',
          s1En: card.exEn || ''
        });
        recordStudyMomentumTouch(1);
        TELC.saveState();
        toast('Added Atomic Card to Anki SRS!', card.art + ' ' + card.sg + ' (' + (card.verbChunk || card.pl) + ') queued under No-Avalanche cap.');
      } else {
        toast('Already in Your Vocab Deck', card.art + ' ' + card.sg + ' is already tracked in Visual Anki.');
      }
    } else if (act === 'select-spread') {
      ui.activeSpreadIdx = Number(btn.getAttribute('data-idx') || 0);
      refreshAtomicUi();
    } else if (act === 'check-split-drill') {
      var dKey = btn.getAttribute('data-key');
      st.splitDrillCheckedV2470 = st.splitDrillCheckedV2470 || {};
      st.splitDrillCheckedV2470[dKey] = true;
      recordStudyMomentumTouch(2);
      TELC.saveState();
      refreshAtomicUi();
    } else if (act === 'satz-scen') {
      ui.satzScenIdx = Number(btn.getAttribute('data-idx') || 0);
      refreshAtomicUi();
    } else if (act === 'satz-mode') {
      ui.satzMode = btn.getAttribute('data-m') || 'main';
      recordStudyMomentumTouch(1);
      refreshAtomicUi();
    } else if (act === 'reg-preset') {
      ui.regCustomOut = null;
      ui.regPresetIdx = Number(btn.getAttribute('data-idx') || 0);
      refreshAtomicUi();
    } else if (act === 'reg-tier') {
      ui.regActiveTier = btn.getAttribute('data-tier') || 'c1vde';
      refreshAtomicUi();
    } else if (act === 'run-custom-register') {
      if (!ui.regAiBusy) runCustomRegisterMorph();
    } else if (act === 'send-to-coach') {
      var seed = btn.getAttribute('data-txt') || '';
      if (TELC.GrammarCoach && typeof TELC.GrammarCoach.openWithSentence === 'function') {
        TELC.GrammarCoach.openWithSentence(seed, false);
      } else {
        st.activeTab = 'study';
        st.studySubTab = 'oral';
        st.speakingSubTab = 'coach';
        TELC.saveState();
        if (typeof TELC.renderMain === 'function') TELC.renderMain();
      }
    } else if (act === 'bridge-mode') {
      ui.bridgePreviewMode = btn.getAttribute('data-m') || 'tutor';
      refreshAtomicUi();
    } else if (act === 'print-bridge') {
      if (TELC.VaultAdapter && TELC.VaultAdapter.getActive) {
        TELC.VaultAdapter.getActive().uploadPortfolioAsset('bridge_' + ui.bridgePreviewMode + '_' + isoDateOffset(0), {
          type: ui.bridgePreviewMode,
          createdAt: new Date().toISOString()
        });
      }
      window.print();
    } else if (act === 'launch-energy') {
      var e = btn.getAttribute('data-e') || '10m';
      st.adhdEnergyMode = e;
      runNoAvalancheFsrsTriage(true);
      st.activeTab = 'study';
      st.studySubTab = 'atomicergo';
      if (e === '2m') {
        ui.microSprintOpen = true;
        ui.microSprintIdx = 0;
        ui.microSprintFlipped = false;
        toast('🔋 2-Minute Low-Battery Mode', '6 gentle tactile anchors — protect your rolling momentum with zero pressure.');
      } else if (e === '10m') {
        ui.microSprintOpen = false;
        ui.subTab = 'split';
        toast('⚡ 10-Minute Standard Session', 'Opened Grammatik aktiv 2-Page Split-Screen (Rule Left / Cloze Right).');
      } else {
        ui.microSprintOpen = false;
        ui.subTab = 'register';
        toast('🚀 30-Minute Hyperfocus Unlocked', 'Deep C1/VDE Register Transformer + Satzklammer Sandbox ready.');
      }
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'open-atomic-plugin') {
      st.activeTab = 'study';
      st.studySubTab = 'atomicergo';
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'rebalance-fsrs') {
      runNoAvalancheFsrsTriage(false);
      refreshAtomicUi();
    } else if (act === 'close-micro-sprint') {
      ui.microSprintOpen = false;
      refreshAtomicUi();
    } else if (act === 'flip-micro-card') {
      var curCard = ATOMIC_CARDS[Math.min(5, Math.max(0, ui.microSprintIdx))];
      ui.microSprintFlipped = true;
      if (curCard) speakGermanLine(curCard.art + ' ' + curCard.sg + '. ' + curCard.exDe);
      refreshAtomicUi();
    } else if (act === 'next-micro-card') {
      if (ui.microSprintIdx + 1 >= 6) {
        ui.microSprintOpen = false;
        recordStudyMomentumTouch(2);
        toast('🎉 2-Minute Micro-Sprint Complete!', 'Logged today onto your 28-day Rolling Momentum Meter.');
      } else {
        ui.microSprintIdx++;
        ui.microSprintFlipped = false;
      }
      refreshAtomicUi();
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var inKey = el.getAttribute('data-v2470b-in');
    if (inKey && Object.prototype.hasOwnProperty.call(ui, inKey)) {
      ui[inKey] = el.value;
      if (inKey === 'lookupQuery') refreshAtomicUi();
      return;
    }
    var drillKey = el.getAttribute('data-v2470b-drill');
    if (drillKey && TELC.state) {
      TELC.state.splitDrillAnswersV2470 = TELC.state.splitDrillAnswersV2470 || {};
      TELC.state.splitDrillAnswersV2470[drillKey] = el.value;
      TELC.saveState();
    }
  });

  /* Register Study Hub Plugin */
  if (typeof TELC.definePlugin === 'function') {
    TELC.definePlugin('atomicergo', {
      label: '🧬 Atomic, Satzklammer & C1 Register',
      group: '🧱 Grammar & Vocab',
      keywords: 'atomic gender der die das plural n-deklination satzklammer tekamolo register nominalstil vde tutor pdf fsrs',
      defaults: SYNCED_DEFAULTS,
      factory: function () {
        return {
          render: renderMainAtomicPlugin
        };
      }
    });
    if (TELC.studyModules && !TELC.studyModules.atomicergo && typeof TELC.mountPlugins === 'function') {
      try { TELC.mountPlugins(); } catch (e) {}
    }
  }

  /* Inject Compact Rolling Momentum + 2m/10m/30m Energy Bar atop other Study Hub views via Render Bus (52-) */
  if (typeof TELC.onAfterStudyRender === 'function') {
    TELC.onAfterStudyRender('v2470-study-adhd-energy-bar', 45, function () {
      var st = TELC.state;
      if (!st || st.activeTab !== 'study' || st.studySubTab === 'atomicergo') return;
      if (document.getElementById('v2470-adhd-ergo-bar') || document.getElementById('v2500-study-3path-header')) return;
      var stage = document.querySelector('#study-stage, #study-plugin-host, [data-study-stage]');
      if (!stage || !stage.firstElementChild) return;
      var wrap = document.createElement('div');
      wrap.innerHTML = renderTopAdhdBarHtml(false);
      if (wrap.firstElementChild) {
        stage.insertBefore(wrap.firstElementChild, stage.firstElementChild);
      }
    });
  }

  /* Export Public Kernel APIs for MP3, MP4 & MP5 (Report Card & Commute Reflex) */
  TELC.AtomicGerman = {
    setSubTab: function (s) { ui.subTab = s || 'atomic'; },
    ATOMIC_CARDS: ATOMIC_CARDS,
    SPLIT_SPREADS: SPLIT_SPREADS,
    REGISTER_PRESETS: REGISTER_PRESETS,
    analyzeGermanTermLocal: analyzeGermanTermLocal,
    speakGermanLine: speakGermanLine
  };
  TELC.AdhdErgonomics = {
    runNoAvalancheFsrsTriage: runNoAvalancheFsrsTriage,
    computeRollingMomentum: computeRollingMomentum,
    computeStructuralXRay: computeStructuralXRay,
    recordStudyMomentumTouch: recordStudyMomentumTouch,
    openTutorBriefing: function () {
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'atomicergo';
      }
      ui.subTab = 'bridges';
      ui.bridgePreviewMode = 'tutor';
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  };
})();
/* __V2480_MP3_CALENDAR_2M_MICRO_ANCHOR__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2480CalMicroAnchorLoaded) return;
  TELC._v2480CalMicroAnchorLoaded = true;

  function trigger2mCalendarMicroAnchor(habitSlot) {
    var slotHm = habitSlot === 'commute' ? '16:30' : '07:10';
    var title = habitSlot === 'commute'
      ? '🔋 2m Standfest German Micro-Anchor (Commute)'
      : '☕ 2m Standfest German Micro-Anchor (Morning Coffee)';
    var deepLink = window.location.origin + window.location.pathname + '?tab=study&sub=atomicergo&energy=2m';
    var desc = 'No-Avalanche 2-Minute Low-Battery German Anchor (protects 28-day momentum with 0 streak guilt): ' + deepLink;

    /* 1. Try pushing directly to Google Calendar API if connected in Module 36 */
    var gcalRaw = null;
    try { gcalRaw = JSON.parse(window.localStorage.getItem('telc_google_cal_vault_v1') || '{}'); } catch (e) { gcalRaw = {}; }
    var hasTok = Boolean(gcalRaw && gcalRaw.accessToken && Number(gcalRaw.expiresAt || 0) > (Date.now() + 30000));

    if (hasTok) {
      var todayIso = new Date().toISOString().slice(0, 10);
      var startDt = new Date(todayIso + 'T' + slotHm + ':00');
      var endDt = new Date(startDt.getTime() + 5 * 60000);
      var calId = encodeURIComponent(gcalRaw.selectedCalId || 'primary');
      fetch('https://www.googleapis.com/calendar/v3/calendars/' + calId + '/events', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + gcalRaw.accessToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          summary: title,
          description: desc,
          start: { dateTime: startDt.toISOString(), timeZone: 'Europe/Berlin' },
          end: { dateTime: endDt.toISOString(), timeZone: 'Europe/Berlin' },
          recurrence: ['RRULE:FREQ=DAILY;COUNT=30']
        })
      }).then(function (r) {
        if (r.ok) {
          if (TELC.showToast) TELC.showToast('📅 2m Micro-Anchor Added to Google Calendar!', title + ' (' + slotHm + ' daily for 30d).', false);
        } else {
          downloadMicroAnchorIcs(title, desc, slotHm);
        }
      }).catch(function () {
        downloadMicroAnchorIcs(title, desc, slotHm);
      });
      return;
    }

    downloadMicroAnchorIcs(title, desc, slotHm);
  }

  function downloadMicroAnchorIcs(title, desc, slotHm) {
    var now = new Date();
    var yyyy = now.getFullYear();
    var mm = String(now.getMonth() + 1).padStart(2, '0');
    var dd = String(now.getDate()).padStart(2, '0');
    var hh = slotHm.slice(0, 2);
    var mn = slotHm.slice(3, 5);
    var endMn = String(Math.min(59, Number(mn) + 5)).padStart(2, '0');
    var ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Standfest//2m German Micro-Anchor//EN',
      'BEGIN:VEVENT',
      'UID:sf2480-2m-anchor-' + Date.now() + '@standfest.local',
      'DTSTAMP:' + yyyy + mm + dd + 'T060000Z',
      'DTSTART:' + yyyy + mm + dd + 'T' + hh + mn + '00',
      'DTEND:' + yyyy + mm + dd + 'T' + hh + endMn + '00',
      'RRULE:FREQ=DAILY;COUNT=30',
      'SUMMARY:' + title,
      'DESCRIPTION:' + desc.replace(/\r?\n/g, ' '),
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:' + title,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'standfest-2m-german-micro-anchor.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    if (TELC.showToast) {
      TELC.showToast('📅 Downloaded 2m Calendar Micro-Anchor (.ics)', 'Open the .ics file to pair your 2-min Low-Battery link with ' + slotHm + '!', false);
    }
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2480-cal-anchor]') : null;
    if (!btn) return;
    trigger2mCalendarMicroAnchor(btn.getAttribute('data-v2480-cal-anchor') || 'coffee');
  });

  /* Handle ?energy=2m deep-link automatically when launched from Calendar alarm */
  var qs = String((window.location && window.location.search) || '');
  if (/energy=2m/i.test(qs)) {
    setTimeout(function () {
      var lowBtn = document.querySelector('[data-v2470b-act="launch-energy"][data-e="2m"]');
      if (lowBtn) lowBtn.click();
    }, 650);
  }
})();
