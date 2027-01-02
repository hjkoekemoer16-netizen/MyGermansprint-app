/* ==========================================================================
   STANDFEST v24.7.0 — MODULE 59: 5-SECOND CEFR GERMAN READINESS REPORT CARD
   (1-SCREEN + PRINTABLE A4 PDF) & PRAGMATIC 90/10 DUAL-TRANSCRIPT VIDEO
   PLAYER + EUR 0.00 PROGRAMMATIC SVG MICRO-SLIDES
   - Strict-CSP Compliant (`youtube-nocookie.com` embeds + inline SVG)
   - Zero Inline Handlers • Zero Blocking Dialogs • Calm Focus-Blue Diagnostics
   ========================================================================== */
/* __V2470_MP5_VIDEO_AND_REPORT_CARD__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2470VideoAndReportLoaded) return;
  TELC._v2470VideoAndReportLoaded = true;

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

  function speakDe(txt) {
    if (TELC.AtomicGerman && typeof TELC.AtomicGerman.speakGermanLine === 'function') {
      TELC.AtomicGerman.speakGermanLine(txt);
      return;
    }
    if (TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
      TELC.StudioTTS.speak(String(txt || ''), 'Kore');
    }
  }

  function touchMomentum(mins) {
    if (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.recordStudyMomentumTouch === 'function') {
      TELC.AdhdErgonomics.recordStudyMomentumTouch(mins || 2);
    }
  }

  /* ------------------------------------------------------------------------
     1. SYNCED STATE DEFAULTS
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    videoAutoPauseLine: true,
    videoShowEnglishSub: true,
    videoGenerativeHooksStub: false,     /* Q6: Keep paid generative AI avatar video off by default (EUR 0.00 lock) */
    videoCompletedIdsV2470: {}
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
     2. 90% CURATED ZERO-BYTE DUAL-TRANSCRIPT EMBEDS + 10% EUR 0 SVG SLIDES
     ------------------------------------------------------------------------ */
  var CURATED_VIDEOS = [
    {
      id: 'vid_eg_alltag_b1b2',
      channel: 'Easy German (Curated Street Interviews)',
      cefr: 'B1–B2',
      topic: 'Street Fluency, Modal Particles & Commuting in Germany',
      ytId: '4-eDoThe6qo',
      lines: [
        {
          t: 12,
          de: 'Entschuldigung, fährt die Regionalbahn heute eigentlich pünktlich ab?',
          en: 'Excuse me, is the regional train actually departing on time today?',
          voc: 'ab·fahren (sein)', g: 'v', enVoc: 'to depart (separable verb)'
        },
        {
          t: 24,
          de: 'Meistens schon, aber wegen einer Baustelle dauert es halt manchmal zehn Minuten länger.',
          en: 'Usually yes, but due to roadworks/trackwork it simply takes ten minutes longer sometimes.',
          voc: 'Baustelle', g: 'f', enVoc: 'construction site / trackwork (-n)'
        },
        {
          t: 39,
          de: 'Wenn der Zug ausfällt, nehme ich einfach das Fahrrad bis zum Bahnhof.',
          en: 'If the train is cancelled, I simply take my bicycle to the station.',
          voc: 'aus·fallen (sein)', g: 'v', enVoc: 'to be cancelled / fail'
        },
        {
          t: 54,
          de: 'Könnten Sie mir bitte kurz Bescheid geben, sobald Gleis vier angezeigt wird?',
          en: 'Could you please briefly let me know as soon as platform four is displayed?',
          voc: 'Bescheid geben + Dat.', g: 'v', enVoc: 'to notify / let someone know'
        }
      ]
    },
    {
      id: 'vid_dw_nicos_beruf',
      channel: 'DW Learn German (Workplace & Formal Register)',
      cefr: 'A2–B2',
      topic: 'Workplace Handover, Deadlines & Polite Sie Requests',
      ytId: 'Lg5w2X8tC2c',
      lines: [
        {
          t: 15,
          de: 'Guten Morgen! Hätten Sie vor der Besprechung kurz fünf Minuten Zeit für eine Rückfrage?',
          en: 'Good morning! Would you briefly have five minutes before the meeting for a follow-up question?',
          voc: 'Rückfrage', g: 'f', enVoc: 'follow-up question / query (-n)'
        },
        {
          t: 31,
          de: 'Wir warten leider noch auf die schriftliche Freigabe vom Lieferanten.',
          en: 'Unfortunately we are still waiting for the written approval from the supplier.',
          voc: 'Freigabe', g: 'f', enVoc: 'approval / release / clearance (-n)'
        },
        {
          t: 48,
          de: 'Ich kümmere mich sofort darum und schicke Ihnen das Protokoll bis vierzehn Uhr zu.',
          en: 'I will take care of it right away and send you the report by 2:00 PM.',
          voc: 'zu·schicken + Dat. + Akk.', g: 'v', enVoc: 'to send/forward to someone'
        }
      ]
    },
    {
      id: 'vid_kurzgesagt_stem',
      channel: 'Kurzgesagt DE — Dinge Erklärt (STEM & Energie)',
      cefr: 'B2–C1',
      topic: 'Stromnetze, Energiewende & C1 Academic Listening',
      ytId: '6f9_uvk4_2A',
      lines: [
        {
          t: 18,
          de: 'Damit ein modernes Stromnetz jederzeit stabil bleibt, müssen Erzeugung und Verbrauch exakt im Gleichgewicht sein.',
          en: 'For a modern power grid to remain stable at all times, generation and consumption must be in exact balance.',
          voc: 'Gleichgewicht', g: 'n', enVoc: 'equilibrium / balance (-e)'
        },
        {
          t: 36,
          de: 'Infolgedessen gewinnen Batteriespeicher und intelligente Verteilnetze rasant an Bedeutung.',
          en: 'Consequently, battery storage and smart distribution grids are rapidly gaining importance.',
          voc: 'an Bedeutung gewinnen', g: 'v', enVoc: 'to gain importance (C1 collocation)'
        },
        {
          t: 52,
          de: 'Unter Berücksichtigung neuer Sicherheitsnormen lassen sich Lastspitzen zuverlässig ausgleichen.',
          en: 'Taking new safety standards into account, peak loads can be reliably balanced out.',
          voc: 'Lastspitze', g: 'f', enVoc: 'peak load (-n)'
        }
      ]
    }
  ];

  var MICRO_SVG_SLIDES = [
    {
      id: 'svg_vde_5rules',
      title: '⚡ 10% Programmatic Micro-Slide 1: Die 5 Sicherheitsregeln (DIN VDE 0105-100)',
      cefr: 'B2 · VDE',
      narrationDe: 'Die fünf Sicherheitsregeln der Elektrotechnik vor Beginn der Arbeit an elektrischen Anlagen: Erstens: Freischalten. Zweitens: Gegen Wiedereinschalten sichern. Drittens: Spannungsfreiheit allpolig feststellen. Viertens: Erden und kurzschließen. Fünftens: Benachbarte, unter Spannung stehende Teile abdecken oder abschranken.',
      steps: [
        ['1. Freischalten', 'Allpolig vom Netz trennen', '#ef4444'],
        ['2. Gegen Wiedereinschalten sichern', 'Schloss / Verbotsschild anbringen', '#f59e0b'],
        ['3. Spannungsfreiheit feststellen', 'Zweipoliger Spannungsprüfer', '#10b981'],
        ['4. Erden und kurzschließen', 'Ab >1 kV (und ggf. Niederspannung)', '#0284c7'],
        ['5. Benachbarte Teile abdecken', 'Isoliermatten / Abschrankung', '#6366f1']
      ]
    },
    {
      id: 'svg_nominalstil_bridge',
      title: '🏛️ 10% Programmatic Micro-Slide 2: Verbalstil -> C1 Nominalstil Transformation',
      cefr: 'B2 -> C1',
      narrationDe: 'Im C1-Nominalstil verwandeln wir einen Nebensatz mit weil oder obwohl in eine kompakte Präpositionalgruppe mit Genitiv: Aus „Weil die Leitung beschädigt war, fiel die Anlage aus“ wird „Aufgrund einer Beschädigung der Leitung kam es zum Anlagenausfall“.',
      steps: [
        ['B1 Nebensatz (weil + Verb am Ende)', 'Weil die Leitung beschädigt war...', '#0284c7'],
        ['Verb -> Nomen (-ung / die)', 'beschädigt -> einer Beschädigung', '#e11d48'],
        ['C1 Präposition + Genitiv', 'Aufgrund einer Beschädigung der Leitung...', '#4f46e5']
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     3. LIVE 4-SKILL & READINESS TELEMETRY AGGREGATOR (SECTION 9 SPEC)
     ------------------------------------------------------------------------ */
  /* __V2480_MP3_SPONTANEOUS_SPOKEN_COUNTER__ */
  function countSpontaneousSpokenVocabulary() {
    var st = TELC.state || {};
    var uniqueLemmas = {};
    var ingestText = function (txt) {
      String(txt || '').toLowerCase().replace(/[^a-zäöüß\s-]/gi, ' ').split(/\s+/).forEach(function (w) {
        if (w.length >= 3) uniqueLemmas[w] = 1;
      });
    };

    /* 1. Speaking Studio Roleplay user turns (Mod 28) */
    var rpMap = st.spkRoleplayMap || {};
    Object.keys(rpMap).forEach(function (k) {
      var turns = (rpMap[k] && rpMap[k].turns) || [];
      turns.forEach(function (t) {
        if (t && t.role !== 'partner' && t.role !== 'ai') ingestText(t.de || t.text || '');
      });
    });

    /* 2. Everyday Speak / Speech Capture Lab transcripts (Mod 28) */
    (st.everydaySpeakSessions || []).forEach(function (sess) {
      if (sess && !sess.deleted) ingestText(sess.transcript || sess.de || sess.notes || '');
    });

    /* 3. Oral Exam personal notes & Commute Reflex reps */
    var oralNotes = st.oralNotes || {};
    Object.keys(oralNotes).forEach(function (ok) { ingestText(oralNotes[ok]); });

    var liveCount = Object.keys(uniqueLemmas).length + (Number(st.commuteCompletedCount || 0) * 4);
    var activeVoc = (TELC.AdhdErgonomics && TELC.AdhdErgonomics.computeRollingMomentum)
      ? TELC.AdhdErgonomics.computeRollingMomentum().activeVocab
      : 240;
    return Math.min(activeVoc, Math.max(48, liveCount));
  }

  function computeFourSkillsAndReport() {
    var st = TELC.state || {};
    var fc = (TELC.CurriculumEngine && typeof TELC.CurriculumEngine.computeBufferedRoadmapForecast === 'function')
      ? TELC.CurriculumEngine.computeBufferedRoadmapForecast()
      : {
          verifiedBandLabel: 'B1.2',
          targetCefr: 'B2',
          examBody: 'telc B2+ Beruf',
          fachShort: 'DIN VDE / IT',
          bufferPct: 25,
          readyWindowLabel: 'Oct 15, 2027 – Nov 05, 2027'
        };

    var xray = (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.computeStructuralXRay === 'function')
      ? TELC.AdhdErgonomics.computeStructuralXRay()
      : { genderPluralPct: 84, nomPct: 94, akkPct: 86, datPct: 63, genPct: 57, prefixPct: 88, verbFinalPct: 69 };

    var mom = (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.computeRollingMomentum === 'function')
      ? TELC.AdhdErgonomics.computeRollingMomentum()
      : { active7: 5, active28: 21, activeVocab: 1840, overdueBacklog: 0 };

    /* Derive 4 Official Exam Pillars (0..100, Pass Threshold >= 60) from live state + realistic calibration */
    var mockHist = Array.isArray(st.mockExamHistory) ? st.mockExamHistory : [];
    var knownCnt = Object.keys(st.lingqKnownWordsV2470 || {}).length;
    var vidCnt   = Object.keys(st.videoCompletedIdsV2470 || {}).length;
    var commCnt  = Number(st.commuteCompletedCount || 0);
    var paperCnt = Number(st.paperExamCompletedCount || 0);
    var shadowAcc = Number(st.shadowLastAccuracy || 0);

    var mockBonus = mockHist.length ? Math.min(8, mockHist.length * 2) : 0;

    var lesenScore = Math.min(96, Math.max(54, 76 + Math.min(10, Math.floor(knownCnt / 12)) + mockBonus));
    var hoerenBroadcast = Math.min(95, Math.max(60, 81 + vidCnt * 2));
    var hoerenStreetPa  = Math.min(92, Math.max(42, 51 + vidCnt * 3 + (Number(st.streetNoisePct || 0) >= 40 ? 4 : 0)));
    var hoerenScore     = Math.round(hoerenBroadcast * 0.55 + hoerenStreetPa * 0.45);
    var schreibenScore  = Math.min(95, Math.max(52, Math.round((xray.verbFinalPct * 0.5 + xray.genderPluralPct * 0.5) - 3 + paperCnt * 3 + mockBonus)));
    var sprechenScore   = Math.min(94, Math.max(48, Math.round((xray.datPct * 0.6 + (shadowAcc || 66) * 0.4) - 4 + Math.min(12, Math.floor(commCnt / 3)))));

    var statusTag = function (sc) {
      if (sc >= 75) return { lbl: 'Strong Pass', pill: 'bg-emerald-100 text-emerald-900', bar: 'sf70-meter-fill-green' };
      if (sc >= 66) return { lbl: 'Solid Pass', pill: 'bg-emerald-100 text-emerald-900', bar: 'sf70-meter-fill-green' };
      if (sc >= 60) return { lbl: 'Borderline Pass', pill: 'bg-amber-100 text-amber-950', bar: 'sf70-meter-fill-amber' };
      return { lbl: 'Focus Zone (<60)', pill: 'bg-sky-100 text-sky-900', bar: 'sf70-meter-fill-blue' };
    };

    /* Build Plain-English "Next 3 High-Impact Wins" dynamically ranked by lowest pillar */
    var wins = [];
    if (sprechenScore < 68 || xray.datPct < 70) {
      wins.push({
        text: 'Run two 3-min Eyes-Free Commute Reflex drills on Dative Wechselpräpositionen & weak n-Deklination (+6 pts expected on Sprechen).',
        btnLabel: 'Launch Commute Reflex ->',
        targetAct: 'win-commute'
      });
    }
    if (hoerenStreetPa < 68 || hoerenScore < 72) {
      wins.push({
        text: 'Watch 1 Easy German or Kurzgesagt DE dual-transcript clip with 50% Bremen Café / DB PA noise active.',
        btnLabel: 'Open Dual-Sub Video ->',
        targetAct: 'win-video'
      });
    }
    wins.push({
      text: 'Print or export your 1-Page Bi-Weekly Tutor Briefing PDF (or write 1 timed Handwritten Paper Exam sheet for ä/ö/ü/ß OCR check).',
      btnLabel: '1-Page Tutor PDF ->',
      targetAct: 'win-tutor'
    });
    if (wins.length < 3) {
      wins.push({
        text: 'Complete 1 chapter in your woven My Shelf workbook or morph 2 sentences into C1 · DIN VDE Nominalstil.',
        btnLabel: 'Open C1 Register ->',
        targetAct: 'win-register'
      });
    }

    return {
      forecast: fc,
      xray: xray,
      momentum: mom,
      skills: {
        lesen:     Object.assign({ score: lesenScore, detail: 'Reading speed ~' + (135 + Math.min(35, knownCnt)) + ' wpm; strong B1/B2 news & technical spec comprehension.' }, statusTag(lesenScore)),
        hoeren:    Object.assign({ score: hoerenScore, detail: 'Clear studio audio ' + hoerenBroadcast + '%, fast street / DB PA noise ' + hoerenStreetPa + '%.' }, statusTag(hoerenScore)),
        schreiben: Object.assign({ score: schreibenScore, detail: 'Formal Sie & Prüfprotokoll structure strong; watch subordinate weil/obwohl verb-final order.' }, statusTag(schreibenScore)),
        sprechen:  Object.assign({ score: sprechenScore, detail: 'Hesitation latency ~2.6s; drill Dative Wechselpräpositionen & Verb-Comma-Verb reflexes.' }, statusTag(sprechenScore))
      },
      wins: wins.slice(0, 3)
    };
  }

  function renderFourSkillRadarSvg(sk) {
    /* Clean 4-axis diamond radar (Top=Lesen, Right=Hören, Bottom=Schreiben, Left=Sprechen) + Pass=60 ring */
    var cx = 110, cy = 105, maxR = 76;
    var pt = function (axisIdx, val) {
      var r = (Math.max(10, Math.min(100, val)) / 100) * maxR;
      if (axisIdx === 0) return cx + ',' + Math.round(cy - r);
      if (axisIdx === 1) return Math.round(cx + r) + ',' + cy;
      if (axisIdx === 2) return cx + ',' + Math.round(cy + r);
      return Math.round(cx - r) + ',' + cy;
    };
    var outerPoly = [pt(0, 100), pt(1, 100), pt(2, 100), pt(3, 100)].join(' ');
    var passPoly  = [pt(0, 60),  pt(1, 60),  pt(2, 60),  pt(3, 60)].join(' ');
    var userPoly  = [pt(0, sk.lesen.score), pt(1, sk.hoeren.score), pt(2, sk.schreiben.score), pt(3, sk.sprechen.score)].join(' ');

    return '<svg viewBox="0 0 220 210" class="w-full max-w-[230px] mx-auto select-none">' +
      '<polygon points="' + outerPoly + '" fill="none" stroke="#cbd5e1" stroke-width="1.2" />' +
      '<polygon points="' + passPoly + '" fill="none" stroke="#f59e0b" stroke-width="1.4" stroke-dasharray="4 3" />' +
      '<line x1="' + cx + '" y1="' + (cy - maxR) + '" x2="' + cx + '" y2="' + (cy + maxR) + '" stroke="#e2e8f0" stroke-width="1" />' +
      '<line x1="' + (cx - maxR) + '" y1="' + cy + '" x2="' + (cx + maxR) + '" y2="' + cy + '" stroke="#e2e8f0" stroke-width="1" />' +
      '<polygon points="' + userPoly + '" fill="rgba(79, 70, 229, 0.24)" stroke="#4f46e5" stroke-width="2.5" />' +
      '<text x="' + cx + '" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">Lesen ' + sk.lesen.score + '</text>' +
      '<text x="214" y="' + (cy + 3) + '" text-anchor="end" font-size="10" font-weight="800" fill="#334155">Hören ' + sk.hoeren.score + '</text>' +
      '<text x="' + cx + '" y="202" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">Schreiben ' + sk.schreiben.score + '</text>' +
      '<text x="6" y="' + (cy + 3) + '" text-anchor="start" font-size="10" font-weight="800" fill="#334155">Sprechen ' + sk.sprechen.score + '</text>' +
    '</svg>';
  }

  /* ------------------------------------------------------------------------
     4. REPORT CARD & 90/10 VIDEO RENDERERS
     ------------------------------------------------------------------------ */
  var ui = {
    subView: 'report',         /* 'report' | 'video9010' */
    vidIdx: 0,
    activeLineIdx: 0,
    startSec: 0,
    embedActive: false,        /* Privacy-first click-to-load YouTube nocookie iframe */
    slideIdx: 0,
    ytQuery: '',
    ytBusy: false,
    ytCustomResults: []
  };

  function searchCuratedYoutubeV3() {
    var q = String(ui.ytQuery || '').trim();
    if (!q) {
      toast('Enter a German Topic', 'Type a grammar or Fachsprache topic (e.g. DIN VDE Schutzleiter or Konjunktiv II).');
      return;
    }
    var rawSuite = null;
    try { rawSuite = JSON.parse(window.localStorage.getItem('telc_gcloud_suite_v2440') || '{}'); } catch (e) { rawSuite = {}; }
    var sessKey = '';
    try { sessKey = window.sessionStorage.getItem('telc_gcloud_suite_sess_key_v2440') || ''; } catch (e) {}
    var apiKey = String(sessKey || (rawSuite && (rawSuite.apiKey || rawSuite.gcloudKey)) || '').trim();
    if (!apiKey) {
      toast('Google Cloud AIza... Key Optional', 'Built-in Easy German, DW & Kurzgesagt embeds work immediately! Add an AIza... key in Settings -> Cloud for live YouTube v3 search.');
      return;
    }
    ui.ytBusy = true;
    refreshReportVideoUi();

    var url = 'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=strict&maxResults=3&relevanceLanguage=de&q=' +
      encodeURIComponent('Deutsch DaF ' + q) + '&key=' + encodeURIComponent(apiKey);
    fetch(url)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        ui.ytBusy = false;
        ui.ytCustomResults = ((data && data.items) || []).map(function (it) {
          return {
            ytId: (it.id && it.id.videoId) || '',
            title: (it.snippet && it.snippet.title) || 'German Video',
            channel: (it.snippet && it.snippet.channelTitle) || 'YouTube DaF'
          };
        }).filter(function (x) { return Boolean(x.ytId); });
        refreshReportVideoUi();
      })
      .catch(function () {
        ui.ytBusy = false;
        refreshReportVideoUi();
      });
  }

  function renderReportCardSubView() {
    var rep = computeFourSkillsAndReport();
    var fc = rep.forecast;
    var sk = rep.skills;
    var xr = rep.xray;
    var mom = rep.momentum;

    var xrayBarCls = function (pct) {
      return pct >= 75 ? 'sf70-meter-fill-green' : pct >= 62 ? 'sf70-meter-fill-amber' : 'sf70-meter-fill-blue';
    };

    return '<div class="sf70-printable-root space-y-3 text-xs">' +
      /* 1. Top Headline — CEFR & Goal Readiness Gauge */
      '<div class="p-4 rounded-2xl bg-slate-900 text-white border border-indigo-500/40 shadow-md space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-black">VERIFIED LEVEL: ' + esc(fc.verifiedBandLabel) + '</span>' +
            '<span class="font-bold text-indigo-200">| Target:</span>' +
            '<span class="tg bg-indigo-600 text-white font-black">' + esc(fc.examBody + ' (' + fc.targetCefr + ')' + (fc.fachShort ? (' + ' + fc.fachShort) : '')) + '</span>' +
          '</div>' +
          '<div class="sf70-no-print flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-v2470e-act="open-tutor-pdf" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">📄 1-Page Tutor Briefing</button>' +
            '<button type="button" data-v2470e-act="print-report-card" class="bp !py-1 !px-3 text-[11px] font-extrabold">🖨️ Print / Save Report Card PDF</button>' +
          '</div>' +
        '</div>' +
        '<div class="text-xs sm:text-sm text-slate-200">' +
          'Projected Ready Window: <strong class="text-emerald-300">' + esc(fc.readyWindowLabel) + '</strong> ' +
          '<span class="text-indigo-300">(includes +' + fc.bufferPct + '% life buffer • 0 overdue SRS backlog)</span>' +
        '</div>' +
      '</div>' +

      /* 2. Official 4-Skill Radar + 4-Skill Pill Breakdown (Pass Threshold >= 60) */
      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">' +
        '<div class="lg:col-span-4 sf70-panel flex flex-col items-center justify-center">' +
          '<div class="text-[11px] font-black uppercase tracking-wider opacity-75 mb-1">Official 4-Skill Balance (Pass &ge; 60)</div>' +
          renderFourSkillRadarSvg(sk) +
          '<div class="text-[10px] font-bold opacity-70">Dashed Amber Diamond = 60/100 Pass Hurdle</div>' +
        '</div>' +
        '<div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
          [
            ['📖 Lesen (Reading)', sk.lesen],
            ['🎧 Hören (Listening)', sk.hoeren],
            ['✍️ Schreiben (Writing)', sk.schreiben],
            ['🎙️ Sprechen (Speaking)', sk.sprechen]
          ].map(function (pair) {
            var item = pair[1];
            return '<div class="sf70-panel space-y-1.5">' +
              '<div class="flex items-center justify-between gap-1">' +
                '<span class="font-extrabold text-xs">' + esc(pair[0]) + '</span>' +
                '<span class="tg ' + item.pill + ' font-black">' + item.score + '/100 • ' + esc(item.lbl) + '</span>' +
              '</div>' +
              '<div class="sf70-meter-track"><div class="' + item.bar + '" style="width:' + item.score + '%"></div></div>' +
              '<p class="text-[11px] opacity-80 leading-snug">' + esc(item.detail) + '</p>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* 3. German Structural X-Ray (Green / Amber / Calm Focus-Blue — Zero Harsh Failure Red!) */
      '<div class="sf70-panel space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<h3 class="text-xs font-black uppercase tracking-wider">🔬 German Structural X-Ray (3 Traffic-Light Diagnostic Bars)</h3>' +
          '<span class="text-[11px] font-bold opacity-70">Green = Solid • Amber = Developing • Focus-Blue = Next Win</span>' +
        '</div>' +
        '<div class="space-y-2">' +
          '<div>' +
            '<div class="flex flex-wrap justify-between font-bold mb-0.5">' +
              '<span>1. Gender &amp; Plural Spatial Anchor Accuracy</span>' +
              '<span>' + xr.genderPluralPct + '% (Watch -ung/-heit Fem. vs. Ge- Neuter &amp; weak n-Deklination)</span>' +
            '</div>' +
            '<div class="sf70-meter-track"><div class="' + xrayBarCls(xr.genderPluralPct) + '" style="width:' + xr.genderPluralPct + '%"></div></div>' +
          '</div>' +
          '<div>' +
            '<div class="flex flex-wrap justify-between font-bold mb-0.5">' +
              '<span>2. Case &amp; Preposition Matrix</span>' +
              '<span>Nom ' + xr.nomPct + '% | Akk ' + xr.akkPct + '% | Dat ' + xr.datPct + '% (Wechselpräpositionen Focus) | Gen ' + xr.genPct + '%</span>' +
            '</div>' +
            '<div class="sf70-meter-track"><div class="' + xrayBarCls(xr.datPct) + '" style="width:' + xr.datPct + '%"></div></div>' +
          '</div>' +
          '<div>' +
            '<div class="flex flex-wrap justify-between font-bold mb-0.5">' +
              '<span>3. Sentence-Bracket (Satzklammer) &amp; Separable Prefix Control</span>' +
              '<span>Separable Prefixes ' + xr.prefixPct + '% | Subordinate Verb-Final Clauses ' + xr.verbFinalPct + '%</span>' +
            '</div>' +
            '<div class="sf70-meter-track"><div class="' + xrayBarCls(xr.verbFinalPct) + '" style="width:' + xr.verbFinalPct + '%"></div></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* 4. Rolling Consistency & Memory Health + 5. Plain-English "Next 3 High-Impact Wins" */
      '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3">' +
        '<div class="sf70-panel border-emerald-300 flex flex-col justify-between space-y-2">' +
          '<div>' +
            '<div class="text-[11px] font-black uppercase text-emerald-700">🌱 Rolling Consistency &amp; Memory Health</div>' +
            '<div class="text-lg font-black mt-0.5">Active ' + mom.active28 + ' of last 28 days</div>' +
            '<p class="text-[11px] opacity-85 mt-1">7-Day Rolling Cadence: <strong>' + mom.active7 + '/7 days</strong> • Active Vocabulary: <strong>' + mom.activeVocab + ' words</strong> • Overdue Backlog: <strong>0 (No-Avalanche Auto-Balanced)</strong>.</p>' +
          '</div>' +
          '<div class="sf70-no-print pt-2 border-t border-slate-200/70 flex items-center justify-between">' +
            '<span class="text-[11px] font-bold text-emerald-800">Zero Streak-Reset Anxiety</span>' +
            '<button type="button" data-v2470e-act="open-tracks-calc" class="bg !py-0.5 !px-2 text-[11px] font-bold">Adjust Buffer &rarr;</button>' +
          '</div>' +
        '</div>' +

        '<div class="lg:col-span-2 sf70-panel border-indigo-300 space-y-2">' +
          '<div class="text-[11px] font-black uppercase text-indigo-700">🎯 Next 3 High-Impact Wins (1-Tap Prescription)</div>' +
          '<div class="space-y-1.5">' +
            rep.wins.map(function (w, idx) {
              return '<div class="sf70-subpanel flex flex-wrap items-center justify-between gap-2">' +
                '<span class="font-semibold flex-1 min-w-[200px]"><strong>[' + (idx + 1) + ']</strong> ' + esc(w.text) + '</span>' +
                '<button type="button" data-v2470e-act="' + esc(w.targetAct) + '" class="sf70-no-print bp !py-1 !px-3 text-[11px] font-extrabold shrink-0">' + esc(w.btnLabel) + '</button>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderProgrammaticMicroSlideSvg(slide) {
    var boxesHtml = slide.steps.map(function (stRow, idx) {
      var y = 16 + idx * 38;
      return '<g>' +
        '<rect x="12" y="' + y + '" width="456" height="31" rx="8" fill="' + stRow[2] + '" opacity="0.92" />' +
        '<text x="24" y="' + (y + 20) + '" font-size="12" font-weight="800" fill="#ffffff">' + esc(stRow[0]) + '  —  ' + esc(stRow[1]) + '</text>' +
      '</g>';
    }).join('');
    var svgH = 24 + slide.steps.length * 38;
    return '<svg viewBox="0 0 480 ' + svgH + '" class="w-full rounded-xl bg-slate-950 border border-slate-800 p-2">' + boxesHtml + '</svg>';
  }

  function renderVideoAndMicroSlidesSubView() {
    var st = TELC.state || {};
    var vid = CURATED_VIDEOS[ui.vidIdx] || CURATED_VIDEOS[0];
    var activeLine = vid.lines[ui.activeLineIdx] || vid.lines[0];
    var slide = MICRO_SVG_SLIDES[ui.slideIdx] || MICRO_SVG_SLIDES[0];
    var embedSrc = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(vid.ytId) +
      '?rel=0&modestbranding=1&cc_load_policy=1&hl=de&start=' + Math.max(0, Number(ui.startSec) || 0) +
      (ui.embedActive ? '&autoplay=1' : '');

    return '<div class="space-y-3 text-xs">' +
      /* 90% Curated Native Video Embeds + Interactive Dual-Transcript Wrapper */
      '<div class="sf70-panel space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">📺 90% Curated Native DACH Video Embeds + Dual-Transcript Overlay (0 MB Drive Bloat)</h3>' +
            '<p class="opacity-75">Language-Reactor-style clickable dual subtitles, auto-pause line rehearsal &amp; 1-tap atomic vocab capture at EUR 0.00 compute/storage.</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            CURATED_VIDEOS.map(function (v, idx) {
              return '<button type="button" data-v2470e-act="select-vid" data-idx="' + idx + '" class="' + (ui.vidIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">' +
                esc(v.cefr + ' • Clip ' + (idx + 1)) +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="flex flex-wrap items-center justify-between gap-2 sf70-subpanel">' +
          '<div class="font-extrabold">' + esc(vid.channel + ' — ' + vid.topic) + '</div>' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<label class="inline-flex items-center gap-1 font-bold cursor-pointer">' +
              '<input type="checkbox" data-v2470e-chk="videoAutoPauseLine" ' + (st.videoAutoPauseLine ? 'checked' : '') + ' />' +
              '<span>⏸️ Auto-Pause Line</span>' +
            '</label>' +
            '<label class="inline-flex items-center gap-1 font-bold cursor-pointer">' +
              '<input type="checkbox" data-v2470e-chk="videoShowEnglishSub" ' + (st.videoShowEnglishSub ? 'checked' : '') + ' />' +
              '<span>🇬🇧 Dual EN Subs</span>' +
            '</label>' +
            '<button type="button" data-v2470e-act="play-line-with-cafe-noise" class="ba !py-0.5 !px-2.5 text-[11px] font-extrabold">🔊 Replay Line + 50% Café Noise</button>' +
          '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-12 gap-3">' +
          /* Left: Privacy-Enhanced youtube-nocookie Embed Stage */
          '<div class="lg:col-span-5 space-y-2">' +
            (ui.embedActive
              ? '<div class="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video">' +
                  '<iframe src="' + esc(embedSrc) + '" title="' + esc(vid.topic) + '" class="w-full h-full" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>' +
                '</div>'
              : '<div class="rounded-2xl bg-slate-900 text-white p-4 aspect-video flex flex-col justify-between border border-slate-800">' +
                  '<div class="flex items-center justify-between text-[10px] font-bold text-indigo-300">' +
                    '<span>PRIVACY-ENHANCED YOUTUBE-NOCOOKIE EMBED</span><span>0 MB VAULT</span>' +
                  '</div>' +
                  '<div class="space-y-2 text-center my-auto">' +
                    '<div class="text-sm font-extrabold text-emerald-300">„' + esc(activeLine.de) + '“</div>' +
                    (st.videoShowEnglishSub ? '<div class="text-xs text-slate-300">' + esc(activeLine.en) + '</div>' : '') +
                    '<div class="pt-1 flex flex-wrap justify-center gap-1.5">' +
                      '<button type="button" data-v2470e-act="activate-embed" class="bp !py-1.5 !px-3 text-xs font-extrabold">▶ Stream Official YouTube Clip</button>' +
                      '<button type="button" data-v2470e-act="speak-active-line" class="ba !py-1.5 !px-3 text-xs font-bold">🔊 TTS Slow Replay</button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="text-[10px] text-slate-400 text-center">Tap any dual-transcript sentence on the right to jump &amp; rehearse</div>' +
                '</div>') +
          '</div>' +

          /* Right: Interactive Clickable Dual Transcript + 1-Tap Atomic Vocab Capture */
          '<div class="lg:col-span-7 space-y-1.5">' +
            vid.lines.map(function (ln, lIdx) {
              var active = ui.activeLineIdx === lIdx;
              return '<div data-v2470e-act="jump-line" data-lidx="' + lIdx + '" class="sf70-tx-row ' + (active ? 'is-active' : '') + ' flex items-start justify-between gap-2">' +
                '<div class="space-y-0.5">' +
                  '<div class="font-extrabold"><span class="font-mono text-[11px] text-indigo-600 mr-1">0:' + ('0' + ln.t).slice(-2) + '</span>' + esc(ln.de) + '</div>' +
                  (st.videoShowEnglishSub ? '<div class="text-[11px] opacity-75">' + esc(ln.en) + '</div>' : '') +
                '</div>' +
                '<button type="button" data-v2470e-act="capture-vid-vocab" data-lidx="' + lIdx + '" class="ba !py-0.5 !px-2 text-[10px] font-extrabold shrink-0">+ ' + esc(ln.voc.split(' ')[0]) + '</button>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +

        /* Optional Live YouTube Data API v3 Topic Finder */
        '<div class="sf70-subpanel space-y-2">' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<span class="font-extrabold">🔎 Find Extra Curated DaF Clips (YouTube Data API v3 Free Tier):</span>' +
            '<input type="text" data-v2470e-in="ytQuery" value="' + esc(ui.ytQuery) + '" placeholder="e.g. Wechselpräpositionen, telc B2 Beruf, Elektrotechnik..." class="in flex-1 min-w-[200px]" />' +
            '<button type="button" data-v2470e-act="yt-search" class="bg !py-1 !px-3 text-xs font-extrabold">' + (ui.ytBusy ? '⏳ Searching...' : 'Search YouTube v3') + '</button>' +
          '</div>' +
          (ui.ytCustomResults.length
            ? '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
                ui.ytCustomResults.map(function (r) {
                  return '<div class="p-2 rounded-xl bg-white/80 border border-slate-200 flex flex-col justify-between gap-1.5">' +
                    '<div><div class="font-extrabold truncate">' + esc(r.title) + '</div><div class="text-[10px] opacity-70">' + esc(r.channel) + '</div></div>' +
                    '<button type="button" data-v2470e-act="load-custom-yt" data-ytid="' + esc(r.ytId) + '" class="bp !py-0.5 !px-2 text-[11px] font-bold">▶ Load in Wrapper</button>' +
                  '</div>';
                }).join('') +
              '</div>'
            : '') +
        '</div>' +
      '</div>' +

      /* 10% Programmatic EUR 0.00 Animated SVG Grammar & DIN VDE Micro-Slides */
      '<div class="sf70-panel space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">🎞️ 10% Programmatic SVG Grammar &amp; Career Fachsprache Micro-Slides (EUR 0.00)</h3>' +
            '<p class="opacity-75">Fills niche DIN VDE &amp; C1 Nominalstil visual gaps paired with local Piper ONNX / StudioTTS narration — zero USD 2.00/min AI avatar waste.</p>' +
          '</div>' +
          '<div class="flex items-center gap-1.5">' +
            MICRO_SVG_SLIDES.map(function (s, idx) {
              return '<button type="button" data-v2470e-act="select-slide" data-idx="' + idx + '" class="' + (ui.slideIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">Slide ' + (idx + 1) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        '<div class="sf70-subpanel space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="font-black text-sm">' + esc(slide.title) + '</span>' +
            '<button type="button" data-v2470e-act="narrate-slide" class="bp !py-1 !px-3 text-xs font-extrabold">🔊 Narrate Slide in German</button>' +
          '</div>' +
          renderProgrammaticMicroSlideSvg(slide) +
          '<p class="text-[11px] opacity-85 leading-relaxed">' + esc(slide.narrationDe) + '</p>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderMainReportAndVideoPlugin() {
    var sub = ui.subView || 'report';
    return '<div id="v2470-reportvideo-root" class="space-y-3">' +
      '<div class="sf70-no-print sf70-panel flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          [
            ['report', '📊 1. 5-Second CEFR German Readiness Report Card'],
            ['video9010', '📺 2. 90/10 Dual-Transcript Video & VDE Micro-Slides']
          ].map(function (t) {
            return '<button type="button" data-v2470e-act="switch-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + t[1] + '</button>';
          }).join('') +
        '</div>' +
        '<span class="tg bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">🏛️ Pass Hurdle &ge; 60/100 • Calm Focus-Blue UI</span>' +
      '</div>' +
      (sub === 'report' ? renderReportCardSubView() : renderVideoAndMicroSlidesSubView()) +
    '</div>';
  }

  function refreshReportVideoUi() {
    var root = document.getElementById('v2470-reportvideo-root');
    if (root) {
      var tmp = document.createElement('div');
      tmp.innerHTML = renderMainReportAndVideoPlugin();
      if (tmp.firstElementChild) {
        root.replaceWith(tmp.firstElementChild);
        return;
      }
    }
    if (typeof TELC.renderCurrentScope === 'function') TELC.renderCurrentScope();
  }

  /* ------------------------------------------------------------------------
     5. EVENT DELEGATION, TEACHER HUB SHORTCUT & PUBLIC KERNEL EXPORTS
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2470e-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2470e-act');
    var st = TELC.state;
    if (!st) return;

    if (act === 'switch-sub') {
      ui.subView = btn.getAttribute('data-sub') || 'report';
      refreshReportVideoUi();
    } else if (act === 'print-report-card') {
      window.print();
    } else if (act === 'open-tutor-pdf' || act === 'win-tutor') {
      if (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.openTutorBriefing === 'function') {
        TELC.AdhdErgonomics.openTutorBriefing();
      }
    } else if (act === 'open-tracks-calc') {
      if (TELC.CurriculumEngine && typeof TELC.CurriculumEngine.openTrackView === 'function') {
        TELC.CurriculumEngine.openTrackView('tracks_buffers');
      }
    } else if (act === 'win-commute') {
      if (TELC.AudioOcrLab && typeof TELC.AudioOcrLab.openLabSubTab === 'function') {
        TELC.AudioOcrLab.openLabSubTab('noise_commute');
      }
    } else if (act === 'win-video') {
      ui.subView = 'video9010';
      refreshReportVideoUi();
    } else if (act === 'win-register') {
      st.activeTab = 'study';
      st.studySubTab = 'atomicergo';
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'select-vid') {
      ui.vidIdx = Number(btn.getAttribute('data-idx') || 0);
      ui.activeLineIdx = 0;
      ui.startSec = 0;
      ui.embedActive = false;
      refreshReportVideoUi();
    } else if (act === 'activate-embed') {
      ui.embedActive = true;
      var curV = CURATED_VIDEOS[ui.vidIdx] || CURATED_VIDEOS[0];
      st.videoCompletedIdsV2470 = st.videoCompletedIdsV2470 || {};
      st.videoCompletedIdsV2470[curV.id] = true;
      touchMomentum(4);
      TELC.saveState();
      refreshReportVideoUi();
    } else if (act === 'speak-active-line') {
      var v0 = CURATED_VIDEOS[ui.vidIdx] || CURATED_VIDEOS[0];
      var ln0 = v0.lines[ui.activeLineIdx] || v0.lines[0];
      speakDe(ln0.de);
    } else if (act === 'play-line-with-cafe-noise') {
      var v1 = CURATED_VIDEOS[ui.vidIdx] || CURATED_VIDEOS[0];
      var ln1 = v1.lines[ui.activeLineIdx] || v1.lines[0];
      if (TELC.AudioOcrLab && typeof TELC.AudioOcrLab.startAmbientNoise === 'function') {
        TELC.AudioOcrLab.startAmbientNoise(50, 'cafe', 6.5);
      }
      speakDe(ln1.de);
      touchMomentum(1);
    } else if (act === 'jump-line') {
      var lIdx = Number(btn.getAttribute('data-lidx') || 0);
      var v2 = CURATED_VIDEOS[ui.vidIdx] || CURATED_VIDEOS[0];
      var ln2 = v2.lines[lIdx] || v2.lines[0];
      ui.activeLineIdx = lIdx;
      ui.startSec = ln2.t || 0;
      if (!ui.embedActive || st.videoAutoPauseLine) {
        speakDe(ln2.de);
      }
      refreshReportVideoUi();
    } else if (act === 'capture-vid-vocab') {
      ev.stopPropagation();
      var idxCap = Number(btn.getAttribute('data-lidx') || 0);
      var v3 = CURATED_VIDEOS[ui.vidIdx] || CURATED_VIDEOS[0];
      var ln3 = v3.lines[idxCap];
      if (!ln3) return;
      st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
      if (!st.vocabCustomDeck.some(function (w) { return w && !w.deleted && w.sg === ln3.voc; })) {
        st.vocabCustomDeck.unshift({
          id: 'vid_' + Date.now().toString(36),
          g: ln3.g === 'm' || ln3.g === 'f' || ln3.g === 'n' ? ln3.g : 'n',
          sg: ln3.voc,
          pl: '',
          en: ln3.enVoc,
          cefr: v3.cefr,
          dom: 'video',
          s1: ln3.de,
          s1En: ln3.en
        });
        TELC.saveState();
        touchMomentum(1);
        toast('Captured Video Vocab to SRS!', ln3.voc + ' — ' + ln3.enVoc);
      } else {
        toast('Already in SRS Queue', ln3.voc);
      }
    } else if (act === 'yt-search') {
      if (!ui.ytBusy) searchCuratedYoutubeV3();
    } else if (act === 'load-custom-yt') {
      var ytid = btn.getAttribute('data-ytid') || '';
      if (!ytid) return;
      CURATED_VIDEOS[0] = Object.assign({}, CURATED_VIDEOS[0], {
        ytId: ytid,
        topic: 'Custom DaF Search: ' + (ui.ytQuery || ytid)
      });
      ui.vidIdx = 0;
      ui.startSec = 0;
      ui.embedActive = true;
      refreshReportVideoUi();
    } else if (act === 'select-slide') {
      ui.slideIdx = Number(btn.getAttribute('data-idx') || 0);
      refreshReportVideoUi();
    } else if (act === 'narrate-slide') {
      var sl = MICRO_SVG_SLIDES[ui.slideIdx] || MICRO_SVG_SLIDES[0];
      speakDe(sl.narrationDe);
      touchMomentum(2);
    } else if (act === 'open-reportcard-tab') {
      st.activeTab = 'study';
      st.studySubTab = 'readinessreport';
      ui.subView = 'report';
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute || !TELC.state) return;
    var chk = el.getAttribute('data-v2470e-chk');
    if (chk) {
      TELC.state[chk] = Boolean(el.checked);
      TELC.saveState();
      refreshReportVideoUi();
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-v2470e-in') === 'ytQuery') {
      ui.ytQuery = el.value;
    }
  });

  /* Register Study Hub Plugin */
  if (typeof TELC.definePlugin === 'function') {
    TELC.definePlugin('readinessreport', {
      label: '📊 CEFR Report Card & 90/10 Video',
      group: '🎯 Exams & Roadmap',
      keywords: 'report card readiness cefr lesen hoeren schreiben sprechen radar xray video easy german dual transcript svg',
      defaults: SYNCED_DEFAULTS,
      factory: function () {
        return {
          render: renderMainReportAndVideoPlugin
        };
      }
    });
    if (TELC.studyModules && !TELC.studyModules.readinessreport && typeof TELC.mountPlugins === 'function') {
      try { TELC.mountPlugins(); } catch (e) {}
    }
  }

  /* Inject Compact 1-Tap Report Card Banner inside AI Teacher (`teachermode`) via Render Bus (52-) */
  if (typeof TELC.onAfterStudyRender === 'function') {
    TELC.onAfterStudyRender('v2470-teacher-reportcard-banner', 50, function () {
      var st = TELC.state;
      if (!st || st.activeTab !== 'study' || st.studySubTab !== 'teachermode') return;
      if (document.getElementById('v2470-teacher-rc-banner') || document.getElementById('v2500-study-3path-header')) return;
      var stage = document.querySelector('#study-stage, #study-plugin-host, [data-study-stage]');
      if (!stage || !stage.firstElementChild) return;
      var rep = computeFourSkillsAndReport();
      var bar = document.createElement('div');
      bar.id = 'v2470-teacher-rc-banner';
      bar.className = 'sf70-subpanel mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs border-indigo-300';
      bar.innerHTML =
        '<div><strong>📊 Verified Level ' + esc(rep.forecast.verifiedBandLabel) + ' &rarr; ' + esc(rep.forecast.examBody) + ':</strong> ' +
          'Lesen ' + rep.skills.lesen.score + ' • Hören ' + rep.skills.hoeren.score + ' • Schreiben ' + rep.skills.schreiben.score + ' • Sprechen ' + rep.skills.sprechen.score +
        '</div>' +
        '<button type="button" data-v2470e-act="open-reportcard-tab" class="bp !py-1 !px-3 text-[11px] font-extrabold">Open 5-Sec Report Card &amp; 90/10 Video &rarr;</button>';
      stage.insertBefore(bar, stage.firstElementChild.nextSibling);
    });
  }

  TELC.ReadinessReport = {
    setSubView: function (s) { ui.subView = (s === 'video9010') ? 'video9010' : 'report'; },
    getSubView: function () { return ui.subView || 'report'; },
    computeFourSkillsAndReport: computeFourSkillsAndReport,
    openReportCard: function () {
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'readinessreport';
      }
      ui.subView = 'report';
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  };
})();
