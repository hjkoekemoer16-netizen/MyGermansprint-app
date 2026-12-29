/* __V2392_GUARD_TEACHERMODE_BTN__ */
/* __V233_MP4_AI_TEACHER_TOP_AND_SB__ */
/* =====================================================================
   MODULE 21: TELC A1-B2 TEACHER MODE (Core UI, Adaptive Timelines,
              Inline SVG Visual Diagrams, Video Player & Quick-Checks)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc, DE = TELC.DrillEngine;

  /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
  TELC.teacherHooks = TELC.teacherHooks || {};
  var openVideoMap = {}, v235TmUi = { timelinesOpen: false };
  function isPhoneTm() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  var MODE_LABELS = {
    recap: '⚡ Fast Recap (Active)',
    focus: '🎯 Core Exam Focus (Active)',
    later: '⏸️ Later / Post-Exam',
    skip:  '⏭️ Skipped'
  };

  function getTodayIso() {
    var sel = TELC.state && TELC.state.selectedDayId;
    if (sel && /^\d{4}-\d{2}-\d{2}$/.test(sel)) return sel;
    return (TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }

  function daysBetween(isoA, isoB) {
    var a = new Date(isoA + 'T12:00:00'), b = new Date(isoB + 'T12:00:00');
    var diff = Math.round((b.getTime() - a.getTime()) / 86400000);
    return isNaN(diff) ? 14 : Math.max(1, diff);
  }

  function computeVaultStats(units) {
    var log = (TELC.state.correctionsLog || []).filter(function (x) { return x && !x.mastered; });
    var rev = TELC.state.vgmMapRevisit || {};
    var byCat = {}, prio = {};
    log.forEach(function (c) {
      var cat = c.category || 'Grammar';
      byCat[cat] = (byCat[cat] || 0) + (Number(c.repeatCount) || 1);
    });
    (units || []).forEach(function (u) {
      var score = (byCat[u.cat] || 0) + (rev[u.vgm] ? 3 : 0);
      if (score > 0) prio[u.id] = score;
    });
    return { activeCount: log.length, byCat: byCat, revMaps: rev, prio: prio };
  }

  /* 6 Theme-Proof Inline SVG Visual Grammar & Exam Diagrams */
  function renderUnitSvg(u) {
    var L = (u.svgLabels || ['', '', '']).map(function (s) { return esc(s); });
    var tp = u.svgType || 'pos2';
    var fz = function (raw) { return String(raw || '').length > 36 ? '10.5' : '12'; };
    var body = '';
    if (tp === 'bracket') {
      body = '<path d="M 105 52 Q 310 6 515 52" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 4"/>' +
        '<text x="310" y="22" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="800">SATZKLAMMER (SENTENCE BRACKET)</text>' +
        '<rect x="18" y="56" width="175" height="64" rx="12" fill="#312e81" stroke="#818cf8" stroke-width="2"/>' +
        '<text x="105" y="76" text-anchor="middle" fill="#c7d2fe" font-size="9.5" font-weight="800">LEFT BRACKET (POS 2)</text>' +
        '<text x="105" y="99" text-anchor="middle" fill="#ffffff" font-size="' + fz(u.svgLabels[0]) + '" font-weight="800">' + L[0] + '</text>' +
        '<rect x="205" y="64" width="210" height="50" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>' +
        '<text x="310" y="93" text-anchor="middle" fill="#e2e8f0" font-size="' + fz(u.svgLabels[1]) + '" font-weight="700">' + L[1] + '</text>' +
        '<rect x="427" y="56" width="175" height="64" rx="12" fill="#064e3b" stroke="#34d399" stroke-width="2"/>' +
        '<text x="514" y="76" text-anchor="middle" fill="#a7f3d0" font-size="9.5" font-weight="800">RIGHT BRACKET (END)</text>' +
        '<text x="514" y="99" text-anchor="middle" fill="#ffffff" font-size="' + fz(u.svgLabels[2]) + '" font-weight="800">' + L[2] + '</text>';
    } else if (tp === 'spatial') {
      body = '<rect x="18" y="18" width="282" height="72" rx="12" fill="#064e3b" stroke="#34d399" stroke-width="2"/>' +
        '<circle cx="44" cy="54" r="9" fill="#34d399"/><text x="170" y="58" text-anchor="middle" fill="#ffffff" font-size="' + fz(u.svgLabels[0]) + '" font-weight="800">' + L[0] + '</text>' +
        '<rect x="320" y="18" width="282" height="72" rx="12" fill="#312e81" stroke="#f59e0b" stroke-width="2"/>' +
        '<path d="M 332 54 L 362 54" stroke="#fbbf24" stroke-width="3.5"/><polygon points="362,47 375,54 362,61" fill="#fbbf24"/>' +
        '<text x="482" y="58" text-anchor="middle" fill="#fde68a" font-size="' + fz(u.svgLabels[1]) + '" font-weight="800">' + L[1] + '</text>' +
        '<rect x="18" y="98" width="584" height="32" rx="8" fill="#1e293b" stroke="#6366f1"/>' +
        '<text x="310" y="118" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="800">' + L[2] + '</text>';
    } else if (tp === 'cases' || tp === 'exam') {
      var cols = tp === 'exam' ? [['#312e81','#818cf8'],['#451a03','#f59e0b'],['#064e3b','#34d399']] : [['#1e3a8a','#60a5fa'],['#451a03','#fbbf24'],['#3b0764','#c084fc']];
      body = [0, 1, 2].map(function (i) {
        var y = 14 + i * 40;
        return '<rect x="20" y="' + y + '" width="580" height="34" rx="9" fill="' + cols[i][0] + '" stroke="' + cols[i][1] + '" stroke-width="1.8"/>' +
          '<circle cx="42" cy="' + (y + 17) + '" r="10" fill="' + cols[i][1] + '"/><text x="42" y="' + (y + 21) + '" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="900">' + (i + 1) + '</text>' +
          '<text x="64" y="' + (y + 21) + '" fill="#ffffff" font-size="12" font-weight="800">' + L[i] + '</text>';
      }).join('');
    } else {
      var hdr = tp === 'tense' ? 'GERMAN TENSE & STEM ARCHITECTURE' : 'WORD-ORDER SLOT MAGNET';
      body = '<text x="310" y="22" text-anchor="middle" fill="#93c5fd" font-size="10" font-weight="800">' + hdr + '</text>' +
        '<rect x="16" y="34" width="182" height="88" rx="12" fill="#1e293b" stroke="#64748b" stroke-width="1.8"/>' +
        '<text x="107" y="82" text-anchor="middle" fill="#f8fafc" font-size="' + fz(u.svgLabels[0]) + '" font-weight="800">' + L[0] + '</text>' +
        '<rect x="214" y="30" width="192" height="96" rx="14" fill="#4338ca" stroke="#fbbf24" stroke-width="2.5"/>' +
        '<text x="310" y="82" text-anchor="middle" fill="#fde68a" font-size="' + fz(u.svgLabels[1]) + '" font-weight="900">' + L[1] + '</text>' +
        '<rect x="422" y="34" width="182" height="88" rx="12" fill="#064e3b" stroke="#34d399" stroke-width="1.8"/>' +
        '<text x="513" y="82" text-anchor="middle" fill="#ecfdf5" font-size="' + fz(u.svgLabels[2]) + '" font-weight="800">' + L[2] + '</text>';
    }
    return '<svg viewBox="0 0 620 140" class="w-full h-auto rounded-2xl border border-indigo-500/40 shadow-sm" role="img" aria-label="Visual Grammar Diagram">' +
      '<rect width="620" height="140" rx="14" fill="#0f172a"/>' + body + '</svg>';
  }

  TELC.definePlugin('teachermode', {
    label: '👩‍🏫 AI Teacher',
    group: '🎯 Exams & Roadmap',
    keywords: 'teacher tutor course lessons a1 a2 b1 b2 diagnostics curriculum tips video',
    pack: 'teacher-curriculum',
    defaults: {
      tmLevelConfig: {
        A1: { mode: 'recap', targetDate: '2026-12-27' },
        A2: { mode: 'focus', targetDate: '2027-01-03' },
        B1: { mode: 'focus', targetDate: '2027-01-15' },
        B2: { mode: 'later', targetDate: '2027-03-15' }
      },
      tmDailyMin: 30,
      tmActiveView: 'plan',
      tmActiveUnitId: 'a1_u1',
      tmLevelFilter: 'ACTIVE',
      tmUnitDone: {},
      tmUnitSkippedByDiag: {},
      tmDiagState: null,
      tmDrillAnswers: {},
      tmCustomDrills: {},
      tmTutorHistory: {}
    },
    sync: {
      boolMaps: ['tmUnitDone', 'tmUnitSkippedByDiag'],
      nestedBoolMaps: [],
      counters: [],
      arraysById: []
    },
    factory: function () {
      var DATA = TELC.loadPack('teacher-curriculum', function (raw) {
        return typeof raw === 'string' ? JSON.parse(raw) : raw;
      }) || { units: [], diagnostic: {} };
      var UNITS = DATA.units || [];

      function findUnit(id) {
        return UNITS.filter(function (u) { return u.id === id; })[0] || UNITS[0];
      }
      function ensureLvlCfg() {
        var def = { A1:{mode:'recap',targetDate:'2026-12-27'}, A2:{mode:'focus',targetDate:'2027-01-03'}, B1:{mode:'focus',targetDate:'2027-01-15'}, B2:{mode:'later',targetDate:'2027-03-15'} };
        var cur = TELC.state.tmLevelConfig || {};
        ['A1','A2','B1','B2'].forEach(function (lv) { cur[lv] = Object.assign({}, def[lv], cur[lv] || {}); });
        TELC.state.tmLevelConfig = cur;
        return cur;
      }
      function isLevelActive(lv) {
        var m = ensureLvlCfg()[lv].mode;
        return m === 'recap' || m === 'focus';
      }

      TELC.teacherHooks.getData = function () { return DATA; };
      TELC.teacherHooks.findUnit = findUnit;
      TELC.teacherHooks.getVaultStats = function () { return computeVaultStats(UNITS); };
      TELC.teacherHooks.openUnit = function (uid) {
        TELC.state.tmActiveUnitId = uid;
        TELC.state.tmActiveView = 'lesson';
        TELC.saveState();
        TELC.renderStudyStage();
      };

      TELC.registerActions({
        'tm-view': function (el) { TELC.state.tmActiveView = el.getAttribute('data-v') || 'plan'; TELC.saveState(); TELC.renderStudyStage(); },
        'tm-budget': function (el) { TELC.state.tmDailyMin = Number(el.getAttribute('data-min')) || 30; TELC.saveState(); TELC.renderStudyStage(); },
        'tm-lvl-filt': function (el) { TELC.state.tmLevelFilter = el.getAttribute('data-lv') || 'ACTIVE'; TELC.saveState(); TELC.renderStudyStage(); },
        'tm-open-unit': function (el) { TELC.teacherHooks.openUnit(el.getAttribute('data-uid')); window.scrollTo({ top: 0, behavior: 'smooth' }); },
        'tm-step-unit': function (el) {
          var cur = findUnit(TELC.state.tmActiveUnitId);
          var idx = UNITS.indexOf(cur);
          var nxt = UNITS[Math.max(0, Math.min(UNITS.length - 1, idx + Number(el.getAttribute('data-d'))))];
          if (nxt) { TELC.state.tmActiveUnitId = nxt.id; TELC.saveState(); TELC.renderStudyStage(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        },
        'tm-tog-done': function (el) {
          var uid = el.getAttribute('data-uid');
          TELC.state.tmUnitDone[uid] = !TELC.state.tmUnitDone[uid];
          TELC.saveState(); TELC.renderStudyStage();
        },
        'tm-tog-video': function (el) {
          var uid = el.getAttribute('data-uid');
          openVideoMap[uid] = !openVideoMap[uid];
          TELC.renderStudyStage();
        },
        /* __V228_MP6_HOLISTIC_TEACHER__ */
        'tm-speak': function (el) {
          var txt = el.getAttribute('data-txt') || '';
          if (TELC.StudioTTS) { TELC.StudioTTS.speak(txt, 'Kore'); return; }
        },
        'tm-open-hub': function (el) {
          TELC.state.studySubTab = el.getAttribute('data-sub') || 'grammar';
          TELC.saveState(); TELC.renderStudyStage();
        },
        'v235-tm-tog-timelines': function () {
          v235TmUi.timelinesOpen = !v235TmUi.timelinesOpen;
          TELC.renderStudyStage();
        }
      });

      document.addEventListener('change', function (ev) {
        var t = ev.target; if (!t) return;
        if (t.hasAttribute('data-tm-mode')) {
          var lv = t.getAttribute('data-tm-mode');
          ensureLvlCfg()[lv].mode = t.value;
          TELC.saveState(); TELC.renderStudyStage();
        } else if (t.hasAttribute('data-tm-date')) {
          var dlv = t.getAttribute('data-tm-date');
          if (t.value) { ensureLvlCfg()[dlv].targetDate = t.value; TELC.saveState(); TELC.renderStudyStage(); }
        } else if (t.hasAttribute('data-v235-tm-view')) {
          TELC.state.tmActiveView = t.value || 'plan';
          TELC.saveState(); TELC.renderStudyStage();
        } else if (t.hasAttribute('data-v235-tm-lvl')) {
          TELC.state.tmLevelFilter = t.value || 'ACTIVE';
          TELC.saveState(); TELC.renderStudyStage();
        }
      });

      function renderPlanView(vStats) {
        var st = TELC.state, cfg = ensureLvlCfg(), done = st.tmUnitDone || {}, skipD = st.tmUnitSkippedByDiag || {};
        var budget = Number(st.tmDailyMin) || 30, today = getTodayIso();
        var pendingActive = UNITS.filter(function (u) { return isLevelActive(u.level) && !done[u.id] && !skipD[u.id]; });
        var remMin = pendingActive.reduce(function (s, u) { return s + (Number(u.estMin) || 8); }, 0);
        var skippedMin = UNITS.filter(function (u) { return skipD[u.id]; }).reduce(function (s, u) { return s + (Number(u.estMin) || 8); }, 0);
        var horizonDate = isLevelActive('B1') ? cfg.B1.targetDate : (isLevelActive('A2') ? cfg.A2.targetDate : cfg.B2.targetDate);
        var daysLeft = daysBetween(today, horizonDate || '2027-01-15');
        var minPerDayNeeded = Math.ceil(remMin / daysLeft);

        /* Build Today's Queue: prioritize Vault-flagged active units first, then step-by-step order */
        var sortedQueue = pendingActive.slice().sort(function (a, b) {
          var pa = vStats.prio[a.id] ? 1 : 0, pb = vStats.prio[b.id] ? 1 : 0;
          return pa !== pb ? (pb - pa) : (a.num - b.num);
        });
        var todayQueue = [], accMin = 0;
        sortedQueue.forEach(function (u) {
          if (todayQueue.length === 0 || accMin + u.estMin <= budget) { todayQueue.push(u); accMin += u.estMin; }
        });

        var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
        var v69 = Object.keys(st.verbMastered69 || {}).filter(function (k) { return st.verbMastered69[k]; }).length;
        var filt = st.tmLevelFilter || 'ACTIVE';
        var shownUnits = UNITS.filter(function (u) {
          return filt === 'ALL' ? true : filt === 'ACTIVE' ? isLevelActive(u.level) : u.level === filt;
        });

        return '<div class="space-y-3.5">' +
          /* __V231_MP4_MULTIMODAL_TEACHER__ */ (typeof TELC.teacherHooks.renderHolisticBar === 'function' ? TELC.teacherHooks.renderHolisticBar() : '') +
          (TELC.DriveSync && TELC.DriveSync.renderTeacherDriveBar ? TELC.DriveSync.renderTeacherDriveBar() : '') +
          '<div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">' +
            '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-indigo-700">Active Track Left</div><div class="font-extrabold mt-0.5">' + pendingActive.length + ' Units (' + remMin + 'm total)</div></div>' +
            '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-emerald-700">Pace to ' + esc(horizonDate) + '</div><div class="font-extrabold mt-0.5">~' + minPerDayNeeded + 'm/day (' + daysLeft + 'd window)</div></div>' +
            '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-amber-800">Diag Time Saved</div><div class="font-extrabold mt-0.5">' + skippedMin + 'm auto-cleared</div></div>' +
            '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-rose-700">Study Hub Pulse</div><div class="font-extrabold mt-0.5">' + vStats.activeCount + ' Repairs • ' + vMast + ' Voc • ' + v69 + ' Verbs</div></div>' +
          '</div>' +

          (function () {
            var budgetRowHtml = '<div class="flex items-center justify-between gap-1 flex-wrap"><span class="text-xs font-bold text-slate-500">Daily Budget:</span><div class="flex gap-1">' +
              [15, 30, 45, 60].map(function (m) {
                return '<button type="button" data-act="tm-budget" data-min="' + m + '" class="' + (budget === m ? 'bp' : 'bg') + ' !py-1 !px-2.5">' + m + 'm</button>';
              }).join('') + '</div></div>';
            var cardsOnlyGrid = '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">' +
                ['A1', 'A2', 'B1', 'B2'].map(function (lv) {
                  var lc = cfg[lv], lvUnits = UNITS.filter(function (u) { return u.level === lv; });
                  var lvDone = lvUnits.filter(function (u) { return done[u.id] || skipD[u.id]; }).length;
                  var act = isLevelActive(lv);
                  return '<div class="sc space-y-2 ' + (act ? '!border-indigo-300' : 'opacity-75') + '">' +
                    '<div class="flex justify-between items-center"><span class="tg ' + (act ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700') + '">' + lv + '</span>' +
                    '<span class="text-[11px] font-extrabold text-slate-600">' + lvDone + '/' + lvUnits.length + ' Done</span></div>' +
                    '<select data-tm-mode="' + lv + '" class="sl w-full !text-xs">' +
                      Object.keys(MODE_LABELS).map(function (mk) { return '<option value="' + mk + '" ' + (lc.mode === mk ? 'selected' : '') + '>' + esc(MODE_LABELS[mk]) + '</option>'; }).join('') +
                    '</select>' +
                    '<label class="block text-[11px] font-bold text-slate-500">Target Date:<input type="date" data-tm-date="' + lv + '" value="' + esc(lc.targetDate) + '" class="in mt-0.5 !py-1" /></label></div>';
                }).join('') + '</div>';
            if (isPhoneTm()) {
              return '<div class="cd !p-2.5 space-y-2.5">' +
                '<div class="flex items-center justify-between gap-2">' +
                  '<span class="text-xs font-extrabold text-slate-900">🗓️ Level Timelines &amp; Budget (' + budget + 'm/day)</span>' +
                  '<button type="button" data-act="v235-tm-tog-timelines" class="' + (v235TmUi.timelinesOpen ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (v235TmUi.timelinesOpen ? '▲ Hide' : '▾ Adjust') + '</button>' +
                '</div>' +
                (v235TmUi.timelinesOpen ? '<div class="pt-2 border-t border-slate-100 space-y-2.5">' + budgetRowHtml + cardsOnlyGrid + '</div>' : '') +
              '</div>';
            }
            return '<div class="cd space-y-3">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div><h4 class="text-sm font-extrabold text-slate-900">🗓️ Adaptive Level Timelines (Defer B2 to Later Anytime)</h4>' +
                '<p class="text-xs text-slate-500">Adjust which CEFR levels belong to your current sprint vs. post-exam stretch.</p></div>' +
                '<div class="flex items-center gap-1 flex-wrap"><span class="text-xs font-bold text-slate-500 mr-1">Daily Budget:</span>' +
                  [15, 30, 45, 60].map(function (m) {
                    return '<button type="button" data-act="tm-budget" data-min="' + m + '" class="' + (budget === m ? 'bp' : 'bg') + ' !py-1 !px-2.5">' + m + 'm</button>';
                  }).join('') +
                '</div></div>' +
              cardsOnlyGrid + '</div>';
          })() +

          '<div class="cd !border-indigo-300 bg-indigo-50/40 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="text-xs"><span class="tg bg-indigo-600 text-white mr-1.5">TODAY\'S LESSON QUEUE</span><strong>Recommended ' + accMin + 'm Session</strong> <span class="text-slate-500">(Vault blind spots prioritized automatically)</span></div>' +
              '<button type="button" data-act="tm-view" data-v="diagnostic" class="ba !py-1 !px-3">🩺 Run Diagnostic to Skip Known Units →</button></div>' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
              (todayQueue.length ? todayQueue.map(function (u) {
                return '<button type="button" data-act="tm-open-unit" data-uid="' + esc(u.id) + '" class="sc text-left hover:border-indigo-400 transition space-y-1">' +
                  '<div class="flex justify-between items-center"><span class="tg bg-indigo-100 text-indigo-900">' + u.level + ' • #' + u.num + ' (' + u.estMin + 'm)</span>' +
                  (vStats.prio[u.id] ? '<span class="tg bg-rose-100 text-rose-800">🔧 Vault Priority</span>' : '') + '</div>' +
                  '<div class="text-xs font-extrabold text-slate-900">' + esc(u.title) + '</div>' +
                  '<div class="text-[11px] text-indigo-700 font-bold">Start Micro-Lesson →</div></button>';
              }).join('') : '<div class="text-xs font-bold text-emerald-800 col-span-full py-2">🎉 All active-track units complete! Activate B2 above whenever you are ready.</div>') +
            '</div></div>' +

          '<div class="cd space-y-2.5">' +
            (isPhoneTm()
              ? '<div class="flex items-center justify-between gap-2"><h4 class="text-xs font-extrabold shrink-0">📚 Syllabus (' + shownUnits.length + ')</h4>' +
                  '<select data-v235-tm-lvl="1" aria-label="Filter Syllabus Level" class="sl v235-mob-sel flex-1 min-w-0">' +
                    [['ACTIVE','Active Track'],['A1','A1 (6 Units)'],['A2','A2 (6 Units)'],['B1','B1 (7 Units)'],['B2','B2 (5 Units)'],['ALL','All 24 Units']].map(function (f) {
                      return '<option value="' + f[0] + '" ' + (filt === f[0] ? 'selected' : '') + '>' + f[1] + '</option>';
                    }).join('') +
                  '</select></div>'
              : '<div class="flex flex-wrap items-center justify-between gap-2"><h4 class="text-sm font-extrabold">📚 Step-by-Step A1–B2 Syllabus (' + shownUnits.length + ' Units Shown)</h4>' +
                  '<div class="flex flex-wrap gap-1 m-rail">' +
                    [['ACTIVE','Active Track'],['A1','A1 (6)'],['A2','A2 (6)'],['B1','B1 (7)'],['B2','B2 (5)'],['ALL','All 24']].map(function (f) {
                      return '<button type="button" data-act="tm-lvl-filt" data-lv="' + f[0] + '" class="' + (filt === f[0] ? 'bd' : 'bg') + ' !py-1 !px-2.5">' + f[1] + '</button>';
                    }).join('') +
                  '</div></div>') +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + shownUnits.map(function (u) {
              var isDn = !!done[u.id], isSk = !!skipD[u.id], vp = vStats.prio[u.id];
              return '<div class="sc flex items-center justify-between gap-2 ' + (isDn ? '!bg-emerald-50/40 !border-emerald-300' : isSk ? 'opacity-75' : '') + '">' +
                '<div class="min-w-0 space-y-0.5"><div class="flex flex-wrap items-center gap-1">' +
                  '<span class="tg bg-slate-200 text-slate-800">' + u.level + ' #' + u.num + '</span><span class="text-[11px] font-bold text-slate-500">' + u.estMin + 'm • ' + esc(u.cat) + '</span>' +
                  (vp ? '<span class="tg bg-rose-100 text-rose-800">🔧 Vault</span>' : '') +
                  (isSk && !isDn ? '<span class="tg bg-amber-100 text-amber-900">⚡ Auto-Skipped</span>' : '') +
                  (isDn ? '<span class="tg bg-emerald-600 text-white">✓ Done</span>' : '') +
                '</div><div class="text-xs font-extrabold text-slate-900 truncate">' + esc(u.title) + '</div></div>' +
                '<button type="button" data-act="tm-open-unit" data-uid="' + esc(u.id) + '" class="bp !py-1.5 !px-3 shrink-0">Teach →</button></div>';
            }).join('') + '</div></div></div>';
      }

      function renderLessonView(vStats) {
        var st = TELC.state, u = findUnit(st.tmActiveUnitId), idx = UNITS.indexOf(u);
        var isDn = !!(st.tmUnitDone || {})[u.id], vidOpen = !!openVideoMap[u.id];
        var dCfg = {
          unitKey: 'tm_u_' + u.id, stateKey: 'tmDrillAnswers', source: 'AI Teacher: ' + u.level + ' ' + u.title,
          title: '✍️ 4-Point Teaching Check: ' + u.title,
          desc: 'Shaped directly to this lesson. Mistakes route automatically to your Corrections Vault & Visual Maps.',
          items: u.drills || [],
          onGraded: function (loc) {
            if (loc.every(function (x) { return x.ok; })) { TELC.state.tmUnitDone[u.id] = true; TELC.saveState(); }
          }
        };
        DE.activeConfigs[dCfg.unitKey] = dCfg;
        var extraHook = typeof TELC.teacherHooks.renderLessonExtras === 'function' ? TELC.teacherHooks.renderLessonExtras(u, DATA) : '';

        return '<div class="space-y-3.5">' +
          '<div class="cd flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-act="tm-view" data-v="plan" class="bg">← Syllabus</button>' +
              '<span class="tg bg-indigo-600 text-white">' + u.level + ' • Unit ' + u.num + '/24</span>' +
              '<span class="tg bg-slate-100 text-slate-700">⏱️ ' + u.estMin + ' min</span>' +
              (vStats.prio[u.id] ? '<span class="tg bg-rose-100 text-rose-800">🔧 Matches Your Vault Mistakes</span>' : '') +
            '</div>' +
            '<div class="flex items-center gap-1.5">' +
              '<button type="button" data-act="tm-step-unit" data-d="-1" class="bg" ' + (idx <= 0 ? 'disabled style="opacity:.4"' : '') + '>← Prev</button>' +
              '<button type="button" data-act="tm-tog-done" data-uid="' + esc(u.id) + '" class="' + (isDn ? 'bp !bg-emerald-600' : 'bg') + '">' + (isDn ? '✓ Mastered' : 'Mark Complete') + '</button>' +
              '<button type="button" data-act="tm-step-unit" data-d="1" class="bd" ' + (idx >= UNITS.length - 1 ? 'disabled style="opacity:.4"' : '') + '>Next →</button>' +
            '</div></div>' +

          '<div class="cd space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-base sm:text-lg font-extrabold text-slate-900">👩‍🏫 ' + esc(u.title) + '</h3>' +
              ((u.examples && u.examples.length) ? '<button type="button" data-act="studio-tts-seq" data-txts="' + esc((u.examples || []).map(function (e) { return TELC.stripColorTags(e.de); }).join('||')) + '" data-v="Kore" class="bd !py-1 !px-2.5 !text-[11px]">🎧 Play All ' + u.examples.length + ' Examples (Studio AI)</button>' : '') + '</div>' +
            '<p class="text-xs sm:text-sm leading-relaxed text-slate-700 font-medium">' + esc(u.summary) + '</p>' +
            renderUnitSvg(u) +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' + (u.examples || []).map(function (ex, ei) {
              var plain = TELC.stripColorTags(ex.de);
              return '<div class="sc space-y-1 flex flex-col justify-between"><div><div class="text-xs font-bold leading-relaxed">' + TELC.highlightDE(ex.de) + '</div>' +
                '<div class="text-[11px] text-slate-500 mt-0.5">' + esc(ex.en) + '</div></div>' +
                '<div class="pt-1 flex justify-end">' + (TELC.ttsBtn ? TELC.ttsBtn(plain, 'Listen', '!py-0.5 !px-2 !text-[10px]', ei % 2 === 0 ? 'Kore' : 'Charon') : '<button type="button" data-act="tm-speak" data-txt="' + esc(plain) + '" class="bg !py-0.5 !px-2 !text-[10px]">🔊 Listen</button>') + '</div></div>';
            }).join('') + '</div></div>' +

          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
            '<div class="cd !border-amber-300 bg-amber-50/40 space-y-2.5 flex flex-col justify-between">' +
              '<div class="space-y-1.5"><span class="tg bg-amber-200 text-amber-950">🎯 TELC EXAMINER INSIDER TIP</span>' +
              '<p class="text-xs leading-relaxed font-semibold text-slate-800">' + esc(u.examTip) + '</p></div>' +
              '<div class="flex flex-wrap gap-1.5 pt-2 border-t border-amber-200/70">' +
                '<button type="button" data-act="gd-open-map" data-code="' + esc(u.vgm) + '" data-title="' + esc('Map ' + u.vgm + ' — ' + u.title) + '" class="ba !text-xs">🖼️ Drive Visual PDF (Map ' + esc(u.vgm) + ')</button>' +
                '<button type="button" data-act="vgm-open-map" data-code="' + esc(u.vgm) + '" class="bg !text-xs">📘 Open Visual Map ' + esc(u.vgm) + '</button>' +
                '<button type="button" data-act="tm-open-hub" data-sub="' + esc(u.hubSub) + '" class="bd !text-xs">' + esc(u.hubLabel) + ' →</button>' +
              '</div></div>' +

            '<div class="cd space-y-2.5">' +
              '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
                '<span class="tg bg-indigo-100 text-indigo-900">🎬 BRIEF VIDEO &amp; EXTERNAL DAF PORTAL (' + esc(u.video.dur) + ')</span>' +
                '<button type="button" data-act="tm-tog-video" data-uid="' + esc(u.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">' + (vidOpen ? '✕ Hide Video' : '▶ Watch Inline') + '</button></div>' +
              '<div class="text-xs font-extrabold text-slate-900">' + esc(u.video.title) + ' <span class="text-slate-500 font-semibold">• ' + esc(u.video.channel) + '</span></div>' +
              (vidOpen ? '<div class="aspect-video w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-950"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(String(u.video.ytId || '').replace(/[^a-zA-Z0-9_-]/g, '')) + '?rel=0" class="w-full h-full border-0" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen title="' + esc(u.video.title) + '"></iframe></div>' : '') +
              '<div class="flex flex-wrap gap-2 pt-1">' +
                '<a href="' + esc(TELC.kit.safeHttpsUrl ? TELC.kit.safeHttpsUrl(u.video.url, false, '#') : u.video.url) + '" target="_blank" rel="noopener noreferrer" class="bg !text-[11px]">📺 Open on YouTube ↗</a>' +
                '<a href="' + esc(TELC.kit.safeHttpsUrl ? TELC.kit.safeHttpsUrl(u.portal.url, false, '#') : u.portal.url) + '" target="_blank" rel="noopener noreferrer" class="bg !text-[11px]">🌐 ' + esc(u.portal.title) + ' ↗</a>' +
              '</div></div></div>' +

          '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
          DE.renderFillList(dCfg) +
          extraHook + '</div>';
      }

      return {
        render: function () {
          var st = TELC.state, view = st.tmActiveView || 'plan', vStats = computeVaultStats(UNITS);
          var doneCnt = UNITS.filter(function (u) { return (st.tmUnitDone || {})[u.id] || (st.tmUnitSkippedByDiag || {})[u.id]; }).length;
          var navItems = [
            ['plan', '📅 Pace & Syllabus (' + doneCnt + '/24)'],
            ['lesson', '📖 Active Lesson'],
            ['diagnostic', '🩺 3-Part Diagnostic'],
            ['vault', '🔧 Vault Refocus (' + vStats.activeCount + ')']
          ];
          var nav = isPhoneTm()
            ? '<select data-v235-tm-view="1" aria-label="AI Teacher View" class="sl v235-mob-sel flex-1 min-w-0">' +
                navItems.map(function (t) { return '<option value="' + t[0] + '" ' + (view === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') +
              '</select>'
            : navItems.map(function (t) {
                return '<button type="button" data-act="tm-view" data-v="' + t[0] + '" class="' + (view === t[0] ? 'bp' : 'bg') + '">' + t[1] + '</button>';
              }).join('');

          var stage = '';
          if (view === 'plan') stage = renderPlanView(vStats);
          else if (view === 'lesson') stage = renderLessonView(vStats);
          else if (view === 'diagnostic') {
            stage = typeof TELC.teacherHooks.renderDiagnosticView === 'function'
              ? TELC.teacherHooks.renderDiagnosticView(DATA)
              : '<div class="cd text-xs py-6 text-center space-y-2"><div class="font-extrabold">🩺 3-Part Placement &amp; Time-Saver Diagnostic</div><p class="text-slate-500">Run Patch 3 next to activate interactive Grammar, Writing &amp; Speaking auto-skip placement!</p></div>';
          } else {
            stage = typeof TELC.teacherHooks.renderVaultView === 'function'
              ? TELC.teacherHooks.renderVaultView(DATA)
              : '<div class="cd text-xs py-6 text-center space-y-2"><div class="font-extrabold">🔧 Live Corrections Vault Refocus Clinic (' + vStats.activeCount + ' active items)</div><p class="text-slate-500">Run Patch 3 next to activate bespoke 2-minute AI Blind-Spot Mini-Lessons!</p></div>';
          }

          return '<div class="space-y-3">' + TELC.renderLegend() +
            '<div class="cd !p-2.5 flex items-center justify-between gap-2">' +
              (isPhoneTm() ? nav + '<span class="tg bg-emerald-100 text-emerald-900 shrink-0">👩‍🏫 Coach</span>' : ('<div class="flex flex-wrap gap-1.5 m-rail">' + nav + '</div><span class="tg bg-emerald-100 text-emerald-900">👩‍🏫 DaF &amp; telc Examiner Coach</span>')) +
            '</div>' +
            stage + (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('teachermode', '👩‍🏫 AI Teacher') : '') + '</div>';
        }
      };
    }
  });
})();
