/* =====================================================================
   STANDFEST v24.2 DOMAIN MODULE: APP SHELL, CORE DATA & DAILY COMMAND
   (Split cleanly from 03-app-views.js • 8 top-level unit(s))
   ===================================================================== */
(function () {
    'use strict';
    var TELC = window.TELC, K = TELC.kit, esc = K.esc, fmtBold = K.fmtBold, DE = TELC.DrillEngine;

    /* Parse Inert Core Pack Once */
    var CORE = TELC.loadPack('core', function (raw) {
      var sec = {}, cur = '';
      raw.split('\n').forEach(function (line) {
        var t = line.trim(); if (!t) return;
        var m = t.match(/^\[(DAYS|SBLESSONS|CARDS)\]$/);
        if (m) { cur = m[1]; sec[cur] = []; } else if (cur) sec[cur].push(t);
      });
      var hol = { '2026-12-24': 'Christmas Eve', '2026-12-25': 'Christmas Day', '2026-12-26': '2nd Christmas Day', '2026-12-31': "New Year's Eve", '2027-01-01': "New Year's Day" };
      var wd = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      var days = (sec.DAYS || []).map(function (r, i) {
        var dt = new Date(2026, 11, 21 + i, 12, 0, 0), p = r.split('|');
        var id = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
        return { id: id, idx: i, dayNum: i + 1, label: i === 26 ? 'Exam Day' : 'Day ' + (i + 1), shortDate: wd[dt.getDay()] + ', ' + mo[dt.getMonth()] + ' ' + dt.getDate(), phase: i < 7 ? 1 : i < 14 ? 2 : i < 21 ? 3 : 4, isHoliday: !!hol[id], holidayName: hol[id] || '', isMock: !!p[3], mockLabel: p[3], isExamDay: i === 26, note: p[0], scripture: p[1], devoTheme: p[2], esvSum: p[4], esvMed: p[5], esvRefs: p[6], esvCtx: p[7] };
      });
      var lessons = (sec.SBLESSONS || []).map(function (r) {
        var p = r.split('|');
        return { id: p[0], cat: p[1], label: p[2], title: p[3], signal: p[4], traps: p[5].split('~'),
          examples: p[6].split('~').map(function (e) { var x = e.split('^'); return { lvl: x[0], de: x[1], en: x[2] }; }),
          quiz: p[7].split('~').map(function (q) { var x = q.split('^'); return { q: x[0], opts: x[1].split(','), ans: Number(x[2]), why: x[3] }; }) };
      });
      var cards = (sec.CARDS || []).map(function (r) { var p = r.split('|'); return { id: p[0], tag: p[1], title: p[2], rule: p[3], ex: p[4], task: p[5] }; });
      return { days: days, lessons: lessons, cards: cards };
    });

    TELC._coreRef = CORE;
    var PRESETS = {
      standard: { id: 'standard', name: 'Standard Full-Time Sprint', desc: '06:30–22:15 • B 07:15 / L 12:30 / D 18:15 • 240m Study • 45m Ex • 30m Faith • 150m Fam', wakeTime: '06:30', bedTime: '22:15', breakfastTime: '07:15', breakfastMin: 30, lunchTime: '12:30', lunchMin: 45, dinnerTime: '18:15', dinnerMin: 45, anchorMeals: true, studyMin: 240, exerciseMin: 45, exerciseMode: 'Crosstrainer + Power Tower', bibleMin: 30, familyMin: 150, napMin: 0 },
      holiday:  { id: 'holiday', name: 'Holiday / Weekend Family Priority', desc: '07:00–22:15 • 75m Maint. • 30m Walk • 270m Family', wakeTime: '07:00', bedTime: '22:15', breakfastTime: '08:00', breakfastMin: 40, lunchTime: '12:45', lunchMin: 60, dinnerTime: '18:00', dinnerMin: 60, anchorMeals: true, studyMin: 75, exerciseMin: 30, exerciseMode: 'Family Walk / Bike', bibleMin: 30, familyMin: 270, napMin: 0 },
      disrupted:{ id: 'disrupted', name: 'Disrupted 5-Month-Old Night', desc: '07:30–22:00 (+60m) • +25m Nap • 150m Core Output', wakeTime: '07:30', bedTime: '22:00', breakfastTime: '08:00', breakfastMin: 30, lunchTime: '12:30', lunchMin: 45, dinnerTime: '18:15', dinnerMin: 45, anchorMeals: true, studyMin: 150, exerciseMin: 30, exerciseMode: 'Light Mobility / Crosstrainer', bibleMin: 30, familyMin: 150, napMin: 25 },
      allin:    { id: 'allin', name: 'All-In High-Output Day', desc: '06:30–22:15 • 360m (6h) Study • 45m Ex • 150m Fam', wakeTime: '06:30', bedTime: '22:15', breakfastTime: '07:15', breakfastMin: 30, lunchTime: '12:30', lunchMin: 45, dinnerTime: '18:30', dinnerMin: 45, anchorMeals: true, studyMin: 360, exerciseMin: 45, exerciseMode: 'Crosstrainer + Power Tower', bibleMin: 30, familyMin: 150, napMin: 0 }
    };
    var PHASES = [
      [1,'Phase 1 (Dec 21–27): Diagnostic & A1–A2 Core Repair','Christmas Priority Dec 24–26',['Day-1 Diagnostic: telc Test 1 + Bonus 01','Repair Verb Position 2, Inversion & Nebensatz Verb-End','Master Akkusativ/Dativ & Wechselpräpositionen','Establish Briefe structure & Small Talk starters','Protect Christmas Family Priority days (Dec 24–26)']],
      [2,'Phase 2 (Dec 28–Jan 3): High-Volume Output & Vocab Maps','New Year Buffer Dec 31–Jan 1',['Daily Timed Brief + Zero-Prep Speaking (60% weight)','Complete A2–B1 Vocab Maps (17–46 + 50)','Drill B1 Nomen-Verb-Verbindungen','Retell Kindle A2–B1 Stories aloud (closed book)','Pass 55/110 Sprachbausteine units']],
      [3,'Phase 3 (Jan 4–10): Full Timed Test 2 & B1/B2 Stretch','B1 Lock → B2 Stretch',['Complete Full Timed telc Test 2 (Jan 4)','Remediate flagged grammar maps (⚑)','Upgrade with obwohl, trotzdem, falls, sodass','Eliminate spoken hesitations with Redemittel','Reach 90+/110 Sprachbausteine units']],
      [4,'Phase 4 (Jan 11–16): Test 3, Oral Sims & Taper','Exam Day: Sat, Jan 16',['Complete Timed Test 3 Dress Rehearsal (Jan 11)','Daily zero-prep 3-part Oral simulations','Polish Redemittel, Nomen-Verb & False Friends','Jan 15 Taper: light walk, pack ID, early sleep','Jan 16 Execution: calm prayer, decisive B1/B2!']]
    ];
    var GMAPS = { 1:'Pronouns & Sein/Haben',2:'Present & Stem Change',3:'Separable & Modals',4:'Word Order & Inversion',5:'Accusative vs. Dative',6:'Prepositions',7:'Possessive Articles',8:'Perfekt (haben/sein)',9:'Präteritum Core',10:'Adjective Endings',11:'Comparatives',12:'Subordinate Clauses',13:'Reflexive Verbs',14:'Infinitive + um...zu',15:'Konjunktiv II Polite',16:'Passive & Relatives' };
    /* __V228_MP2_BRIEFE_SYNC__ */
    var WRITE_PROMPTS = [] /* __V2490_MP3_WP_LAZY__ */;
    /* __V2490_MP1_ORAL_EXTRACTED__ */
    var ORAL_BANK = TELC.OralBank = TELC._earlyOralBankRef = TELC.OralBank || { levels: {}, topics: { teil1: [], teil2: [], teil3: [] } };
    function detectDay() {
      var sv = TELC.SafeStorage.get('telc_selected_day', null);
      if (sv && CORE.days.some(function (d) { return d.id === sv; })) return sv;
      var n = new Date(), id = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
      return CORE.days.some(function (d) { return d.id === id; }) ? id : CORE.days[0].id;
    }

    TELC.registerDefaults({
      activeTab: 'command', lastPrimaryTab: 'command', studySubTab: 'teachermode', settingsSubTab: 'ai',
      selectedDayId: detectDay(), chimeEnabled: true, geminiKey: '', geminiModel: 'gemini-2.5-flash', aiCoachNote: '',
      dayConfigs: {}, dayBlocksDone: {}, dayBlockOrders: {}, dayBlockOverrides: {}, dayTransitionMin: {}, dayHabits: {}, dayNotes: {},
      phaseChecks: {}, mapDone: {}, mapFlag: {}, sb70Count: 0, sb40Count: 0, storiesCount: 0, smallTalkCount: 0,
      mockScores: { t1:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''}, t2:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''}, t3:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''} },
      activeSbCat: 'cat1', activeSbLesson: 'l1a', sbLessonDone: {}, sbQuizAnswers: {}, sbClozeAnswers: {}, clozeAiData: null, drillDone: {}, drillTexts: {}, drillsAiCards: null, oralAiPrompt: null,
      activeWritePrompt: 'w1', writeAiPrompt: null, writeDrafts: {}, writeLeitpunkte: {}, savedLetters: [], activeOralCat: 'teil1', activeOralIdx: 0, oralNotes: {}, oralRubric: {},
      oralExamLevel: 'B1', oralBerufMode: false, oralPartner: 'lukas', oralCoachMode: 'flow', oralFeedbackLang: 'en', oralGuidedPrompts: true, oralEarMode: false, oralHandsFree: false, oralStoryOpen: false, oralPrepNotes: {}, oralLiveSession: null, oralCustomRm: {},
      correctionsLog: [], corrFilterSrc: 'All', corrFilterCat: 'All', corrFilterStatus: 'active',
      faithJournal: {}, faithQA: {}, faithQuestionDraft: '', exerciseLogs: {}, exerciseAdvice: {}, familyChecks: {}, familyPersonNotes: {}, familyIdea: {},
      customCartridges: [], cartridgeAnswers: {}
    });

    /* __V239_MP1_NAV7_HOUSEHOLD__ */
    var NAV = [
      { id: 'command', icon: '📅', short: 'Command', label: 'Daily Command' },
      { id: 'faith', icon: '✝️', short: 'Faith', label: 'Faith' },
      { id: 'study', icon: '🎓', short: 'Study', label: 'German Study Hub' },
      { id: 'exercise', icon: '💪', short: 'Fit', label: 'Exercise' },
      { id: 'family', icon: '👨‍👩‍👦‍👦', short: 'Family', label: 'Family' },
      { id: 'household', icon: '🕯️', short: 'Habits', label: 'Household Habits', title: 'Habits of the Household — Faith & Family Formation' },
      { id: 'trips', icon: '🗺️', short: 'Trips', label: 'Trips & Travel' }
    ];
    /* __V234_MP2_STICKY_FLOW_AND_DAY_SETTINGS__ */
    var showFineTune = false, showKeyPlain = false, aiTestMsg = '', redrill = { active: false, ids: [], answers: {}, results: null };
    var v234FlowWasStuck = false, v234DesktopMini = false, v234FlowObserver = null, v234HdrResizeObs = null;
    /* __V235_MP2_LEAN_COMMAND_AND_CARDS__ */
    /* __V235_MP4_SPEAKING_ANKI_LIFE_MOBILE__ */
    var v235CmdUi = { briefOpen: false, rhythmOpen: false, compOpen: false, cardMore: {}, oralCoachOpen: false, famToolsOpen: false, archOpen: false };
    function isPhoneView() {
      return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
    }
    /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
    if (typeof TELC.renderLegend === 'function' && !TELC.renderLegend._v235Compact) {
      var _origRenderLegend = TELC.renderLegend;
      var _compactLegend = function () {
        if (!isPhoneView()) return _origRenderLegend.apply(TELC, arguments);
        return '<div class="cd !py-1.5 !px-2.5 flex items-center justify-between gap-1 text-[10px] font-extrabold">' +
          '<span class="text-slate-500 uppercase tracking-wide">5-Color:</span>' +
          '<div class="flex items-center gap-1">' +
            '<span class="cm">der</span><span class="cf">die</span><span class="cn">das</span><span class="cp">die (Pl)</span><span class="cy">Changed</span>' +
          '</div></div>';
      };
      _compactLegend._v235Compact = true;
      TELC.renderLegend = _compactLegend;
    }

    var PHONE_STUDY_GROUPS = [
      ['🎯 1. AI Exam Command', ['teachermode', 'readinessreport', 'mockexams', 'write', 'oral', 'corrections']],
      ['🗺️ 2. Easy-Pace Roadmap & Courses', ['roadmap', 'vgm', 'multitrackfach', 'shelfvault']],
      ['🧰 3. Self-Study Tools & Labs', ['ponsdict', 'atomicergo', 'vocab', 'grammar', 'verbs', 'sentbuilder', 'lessons', 'cloze', 'drills', 'audiolabocr', 'triagearchitect']]
    ];
    function buildPhoneStudyBarInner(tabs) {
      var st = TELC.state, sch = buildSchedule(curDay());
      var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
      var sbU = (Number(st.sb70Count)||0) + (Number(st.sb40Count)||0);
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      var byId = {}, used = {};
      tabs.forEach(function (t) { byId[t[0]] = t; });
      var groupsHtml = PHONE_STUDY_GROUPS.map(function (grp) {
        var opts = grp[1].filter(function (id) { return Boolean(byId[id]); }).map(function (id) {
          used[id] = 1;
          var item = byId[id];
          return '<option value="' + esc(item[0]) + '" ' + (item[0] === st.studySubTab ? 'selected' : '') + '>' + esc(item[1]) + '</option>';
        }).join('');
        return opts ? ('<optgroup label="' + esc(grp[0]) + '">' + opts + '</optgroup>') : '';
      }).join('');
      var extras = tabs.filter(function (t) { return !used[t[0]]; });
      if (extras.length) {
        groupsHtml += '<optgroup label="📦 Custom &amp; Expansions">' + extras.map(function (item) {
          return '<option value="' + esc(item[0]) + '" ' + (item[0] === st.studySubTab ? 'selected' : '') + '>' + esc(item[1]) + '</option>';
        }).join('') + '</optgroup>';
      }
      return '<div class="flex items-center gap-1.5">' +
          '<select id="v235-phone-study-sel" data-v235-study-sel="1" aria-label="Select German Study Module" class="sl v235-mob-sel flex-1 min-w-0">' + groupsHtml + '</select>' +
          '<button type="button" data-act="v15-open-palette" class="bd !py-2 !px-2.5 !text-xs shrink-0" title="Quick Jump">🔍</button>' +
        '</div>' +
        '<div class="flex items-center justify-between gap-1.5 text-[11px] px-0.5">' +
          '<span class="font-bold text-slate-600 truncate">⏱️ ' + sch.split.total + 'm (' + sch.split.out + '/' + sch.split.rep + '/' + sch.split.inp + ') &bull; 🃏 ' + vMast + ' &bull; 🧩 ' + sbU + '/110</span>' +
          '<button type="button" data-act="study-sub" data-sub="corrections" class="tg shrink-0 ' + (actCorrs ? 'bg-rose-100 text-rose-900 border border-rose-300' : 'bg-emerald-100 text-emerald-900') + '">🔧 ' + actCorrs + ' Vault</button>' +
        '</div>';
    }

    function updateStickyHeaderOffset() {
      var hdr = document.querySelector('header.sticky');
      if (!hdr) return 112;
      var h = Math.ceil(hdr.getBoundingClientRect().height) + 4;
      document.documentElement.style.setProperty('--sf-sticky-top', h + 'px');
      return h;
    }

    function checkV234FlowStuckState() {
      var bar = document.getElementById('v234-sticky-flow');
      var sent = document.getElementById('v234-flow-sentinel');
      if (!bar || !sent) return;
      var topLim = updateStickyHeaderOffset();
      var stuck = sent.getBoundingClientRect().top < (topLim - 1);
      v234FlowWasStuck = stuck;
      bar.classList.toggle('is-stuck', stuck);
    }

    function syncV234StickyFlow() {
      var hdr = document.querySelector('header.sticky');
      if (hdr && !v234HdrResizeObs && typeof ResizeObserver === 'function') {
        v234HdrResizeObs = new ResizeObserver(function () { updateStickyHeaderOffset(); checkV234FlowStuckState(); });
        v234HdrResizeObs.observe(hdr);
      }
      var topLim = updateStickyHeaderOffset();
      if (v234FlowObserver) { try { v234FlowObserver.disconnect(); } catch (e) {} v234FlowObserver = null; }
      var sent = document.getElementById('v234-flow-sentinel');
      var bar = document.getElementById('v234-sticky-flow');
      if (!sent || !bar) return;
      checkV234FlowStuckState();
      if (typeof IntersectionObserver === 'function') {
        v234FlowObserver = new IntersectionObserver(function () {
          checkV234FlowStuckState();
        }, { root: null, threshold: [0, 1], rootMargin: '-' + topLim + 'px 0px 0px 0px' });
        v234FlowObserver.observe(sent);
      }
    }
    window.addEventListener('scroll', function () {
      if (TELC.state && TELC.state.activeTab === 'command') checkV234FlowStuckState();
    }, { passive: true });
    window.addEventListener('resize', function () {
      if (TELC.state && TELC.state.activeTab === 'command') { updateStickyHeaderOffset(); checkV234FlowStuckState(); }
    }, { passive: true });

    function renderMyDaySettingsStudio(d, cfg, meta) {
      var wm = cfg.workMode || 'none';
      var exModes = [
        'Crosstrainer + Power Tower',
        'Power Tower Strength',
        'Family Walk / Bike',
        'Light Mobility / Crosstrainer',
        'Hotel Room Bodyweight & Mobility'
      ];
      if (cfg.exerciseMode && exModes.indexOf(cfg.exerciseMode) === -1) exModes.unshift(cfg.exerciseMode);

      var zone1 = '<div class="v234-zone-card space-y-2">' +
        '<div class="flex items-center justify-between gap-1"><span class="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">1. Day Mode, Wake &amp; Sleep</span>' +
        '<span class="tg bg-indigo-100 text-indigo-900">' + esc(d.shortDate || d.id) + '</span></div>' +
        '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Work / Sabbatical Architecture</label>' +
          '<select data-cfg-workmode="1" class="sl w-full">' +
            '<option value="none" ' + (wm === 'none' ? 'selected' : '') + '>🎓 Sabbatical / Family Day (No Work Shift)</option>' +
            '<option value="work_std" ' + (wm === 'work_std' ? 'selected' : '') + '>💻 Standard Work Day (08:00–17:00)</option>' +
            '<option value="work_commute" ' + (wm === 'work_commute' ? 'selected' : '') + '>🚆 Train Commute + Site Work</option>' +
            '<option value="work_trip" ' + (wm === 'work_trip' ? 'selected' : '') + '>✈️ Business Trip (Dienstreise)</option>' +
          '</select></div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Wake Time</label><input type="time" value="' + esc(cfg.wakeTime || '06:00') + '" data-cfg="wakeTime" class="in font-mono" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Target Sleep</label><input type="time" value="' + esc(cfg.bedTime || '22:15') + '" data-cfg="bedTime" class="in font-mono" /></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Breakfast Time</label><input type="time" value="' + esc(cfg.breakfastTime || '06:30') + '" data-cfg="breakfastTime" class="in font-mono" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Breakfast (min)</label><input type="number" min="0" max="90" step="5" value="' + (Number(cfg.breakfastMin) || 30) + '" data-cfg="breakfastMin" class="in" /></div>' +
        '</div></div>';

      var zone2Body = '';
      if (wm === 'work_std') {
        zone2Body = '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Work Start</label><input type="time" value="' + esc(cfg.workStart || '08:00') + '" data-cfg="workStart" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Work End</label><input type="time" value="' + esc(cfg.workEnd || '17:00') + '" data-cfg="workEnd" class="in font-mono" /></div>' +
          '</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Protected Lunch</label><input type="time" value="' + esc(cfg.lunchTime || '12:30') + '" data-cfg="lunchTime" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Lunch (min)</label><input type="number" min="30" max="120" step="5" value="' + (Number(cfg.lunchMin) || 60) + '" data-cfg="lunchMin" class="in" /></div>' +
          '</div>' +
          '<div class="text-[11px] text-slate-500">Splits your shift cleanly into Morning &amp; Afternoon Hard Anchors around Lunch.</div>';
      } else if (wm === 'work_commute') {
        var outTotM = Math.max(30, hm2m(cfg.siteArrive || '07:00') - hm2m(cfg.commuteOutStart || '04:30'));
        var tfM = Math.min(outTotM, Math.max(0, cfg.trainFaithMin !== undefined ? Number(cfg.trainFaithMin) : 30));
        var tdOutM = Math.min(Math.max(0, outTotM - tfM), Math.max(0, cfg.trainOutGermanMin !== undefined ? Number(cfg.trainOutGermanMin) : 60));
        var twOutM = Math.max(0, outTotM - tfM - tdOutM);
        var retTotM = Math.max(30, hm2m(cfg.commuteHomeArrive || '16:30') - hm2m(cfg.siteLeave || '12:30'));
        var tdRetM = Math.min(retTotM, Math.max(0, cfg.trainRetGermanMin !== undefined ? Number(cfg.trainRetGermanMin) : 30));
        var twRetM = Math.max(0, retTotM - tdRetM);
        zone2Body = '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🚆 Outbound Train</label><input type="time" value="' + esc(cfg.commuteOutStart || '04:30') + '" data-cfg="commuteOutStart" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🏭 Site Arrival</label><input type="time" value="' + esc(cfg.siteArrive || '07:00') + '" data-cfg="siteArrive" class="in font-mono" /></div>' +
          '</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🏭 Site Leave (12–13h)</label><input type="time" value="' + esc(cfg.siteLeave || '12:30') + '" data-cfg="siteLeave" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🏡 Home Arrival (16–17h)</label><input type="time" value="' + esc(cfg.commuteHomeArrive || '16:30') + '" data-cfg="commuteHomeArrive" class="in font-mono" /></div>' +
          '</div>' +
          '<div class="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 leading-snug">' +
            '<strong>Train Auto-Split:</strong> Out (' + outTotM + 'm) = <strong>' + tfM + 'm</strong> Faith + <strong>' + tdOutM + 'm</strong> DE + <strong>' + twOutM + 'm</strong> Work &bull; Back (' + retTotM + 'm) = <strong>' + twRetM + 'm</strong> Lunch/Work + <strong>' + tdRetM + 'm</strong> Anki.' +
          '</div>';
      } else if (wm === 'work_trip') {
        var isOv = (cfg.tripSubType !== 'sameday');
        zone2Body = '<div class="flex gap-1.5">' +
            '<button type="button" data-act="v234-trip-sub" data-sub="overnight" class="flex-1 !py-1 !px-2 !text-[11px] ' + (isOv ? 'bp' : 'bg') + '">🏨 Overnight Hotel</button>' +
            '<button type="button" data-act="v234-trip-sub" data-sub="sameday" class="flex-1 !py-1 !px-2 !text-[11px] ' + (!isOv ? 'bp' : 'bg') + '">🚄 Same-Day Return</button>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-1.5">' +
            '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Travel Start</label><input type="time" value="' + esc(cfg.tripOutStart || '06:15') + '" data-cfg="tripOutStart" class="in !px-1.5 font-mono" /></div>' +
            '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Plant Start</label><input type="time" value="' + esc(cfg.tripWorkStart || '09:00') + '" data-cfg="tripWorkStart" class="in !px-1.5 font-mono" /></div>' +
            '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Plant End</label><input type="time" value="' + esc(cfg.tripWorkEnd || '17:30') + '" data-cfg="tripWorkEnd" class="in !px-1.5 font-mono" /></div>' +
          '</div>' +
          (isOv
            ? '<div class="grid grid-cols-2 gap-2">' +
                '<div><label class="block text-[11px] font-bold text-teal-800 mb-0.5">📞 Family Call &amp; Devo</label><input type="time" value="' + esc(cfg.tripCallTime || '19:30') + '" data-cfg="tripCallTime" class="in font-mono" /></div>' +
                '<div><label class="block text-[11px] font-bold text-teal-800 mb-0.5">Call Duration (min)</label><input type="number" min="15" max="90" step="5" value="' + (Number(cfg.tripCallMin) || 40) + '" data-cfg="tripCallMin" class="in" /></div>' +
              '</div>'
            : '<div class="grid grid-cols-2 gap-2">' +
                '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Return Depart</label><input type="time" value="' + esc(cfg.tripRetStart || '17:30') + '" data-cfg="tripRetStart" class="in font-mono" /></div>' +
                '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Home Arrival</label><input type="time" value="' + esc(cfg.tripRetEnd || '20:15') + '" data-cfg="tripRetEnd" class="in font-mono" /></div>' +
              '</div>');
      } else {
        zone2Body = '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Midday Lunch</label><input type="time" value="' + esc(cfg.lunchTime || '12:30') + '" data-cfg="lunchTime" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Lunch (min)</label><input type="number" min="20" max="120" step="5" value="' + (Number(cfg.lunchMin) || 45) + '" data-cfg="lunchMin" class="in" /></div>' +
          '</div>' +
          '<div><div class="flex justify-between text-[11px] font-bold text-slate-700"><span>Wife &amp; Boys Presence Budget</span><span class="text-teal-700">' + (Number(cfg.familyMin) || 150) + 'm</span></div>' +
            '<input type="range" min="60" max="360" step="15" value="' + (Number(cfg.familyMin) || 150) + '" data-cfg="familyMin" class="w-full mt-1" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Evening Family Devo Time</label><input type="time" value="' + esc(cfg.famDevoTime || '20:00') + '" data-cfg="famDevoTime" class="in font-mono" /></div>';
      }

      var zone2 = '<div class="v234-zone-card space-y-2">' +
        '<div class="text-[11px] font-extrabold uppercase tracking-wide text-sky-900">' +
          (wm === 'work_std' ? '2. Work Shift &amp; Protected Lunch' : wm === 'work_commute' ? '2. Train Commute &amp; On-Site Legs' : wm === 'work_trip' ? '2. Dienstreise Travel &amp; Family Call' : '2. Sabbatical Meals &amp; Family Rhythm') +
        '</div>' + zone2Body + '</div>';

      var totDeToday = wm === 'work_commute'
        ? ((Number(cfg.trainOutGermanMin != null ? cfg.trainOutGermanMin : 60)) + (Number(cfg.trainRetGermanMin != null ? cfg.trainRetGermanMin : 30)) + (Number(cfg.studyMin) || 0))
        : wm === 'work_trip'
          ? ((Number(cfg.trainOutGermanMin != null ? cfg.trainOutGermanMin : 30)) + (cfg.tripSubType === 'sameday' ? (Number(cfg.trainRetGermanMin) || 0) : 0) + (Number(cfg.studyMin) || 0))
          : (Number(cfg.studyMin) || 0);

      var zone3 = '<div class="v234-zone-card space-y-2">' +
        '<div class="flex items-center justify-between gap-1"><span class="text-[11px] font-extrabold uppercase tracking-wide text-violet-900">3. German C1/Fach, Fitness &amp; Recovery</span>' +
          '<span class="tg bg-indigo-600 text-white">' + totDeToday + 'm DE</span></div>' +
        ((wm === 'work_commute' || wm === 'work_trip')
          ? '<div class="grid ' + (wm === 'work_commute' ? 'grid-cols-3' : 'grid-cols-2') + ' gap-1.5">' +
              (wm === 'work_commute' ? '<div><label class="block text-[10px] font-bold text-amber-900 mb-0.5">Train Faith (m)</label><input type="number" min="0" max="90" step="5" value="' + (cfg.trainFaithMin != null ? cfg.trainFaithMin : 30) + '" data-cfg="trainFaithMin" class="in !px-1.5" /></div>' : '') +
              '<div><label class="block text-[10px] font-bold text-indigo-900 mb-0.5">Out DE (m)</label><input type="number" min="0" max="180" step="5" value="' + (cfg.trainOutGermanMin != null ? cfg.trainOutGermanMin : (wm === 'work_trip' ? 30 : 60)) + '" data-cfg="trainOutGermanMin" class="in !px-1.5" /></div>' +
              '<div><label class="block text-[10px] font-bold text-cyan-900 mb-0.5">Return DE (m)</label><input type="number" min="0" max="120" step="5" value="' + (cfg.trainRetGermanMin != null ? cfg.trainRetGermanMin : (wm === 'work_commute' ? 30 : 0)) + '" data-cfg="trainRetGermanMin" class="in !px-1.5" /></div>' +
            '</div>'
          : '') +
        '<div><div class="flex justify-between text-[11px] font-bold text-slate-700"><span>' + ((wm === 'work_commute' || wm === 'work_trip') ? 'Extra Home / Hotel German' : 'Dedicated German Study') + '</span><span class="text-indigo-700">' + (Number(cfg.studyMin) || 0) + 'm</span></div>' +
          '<input type="range" min="0" max="390" step="15" value="' + (Number(cfg.studyMin) || 0) + '" data-cfg="studyMin" class="w-full mt-1" /></div>' +
        '<div class="grid grid-cols-3 gap-1.5">' +
          '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Ex (min)</label><input type="number" min="0" max="120" step="5" value="' + (Number(cfg.exerciseMin) || 35) + '" data-cfg="exerciseMin" class="in !px-1.5" /></div>' +
          '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Ex Time</label><input type="time" value="' + esc(cfg.exerciseTime || '15:30') + '" data-cfg="exerciseTime" class="in !px-1 font-mono" /></div>' +
          '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Nap (m)</label><input type="number" min="0" max="90" step="5" value="' + (Number(cfg.napMin) || 0) + '" data-cfg="napMin" class="in !px-1.5" /></div>' +
        '</div>' +
        '<div><select data-cfg="exerciseMode" class="sl w-full">' + exModes.map(function (m) {
          return '<option value="' + esc(m) + '" ' + (cfg.exerciseMode === m ? 'selected' : '') + '>' + esc(m) + '</option>';
        }).join('') + '</select></div></div>';

      var zone4 = '<div class="v234-zone-card space-y-2 flex flex-col justify-between">' +
        '<div class="space-y-2">' +
          '<div class="text-[11px] font-extrabold uppercase tracking-wide text-teal-900">4. Sanctuary, Faith &amp; Scenarios</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Protected Wall</label><input type="time" value="' + esc(cfg.dinnerTime || '18:15') + '" data-cfg="dinnerTime" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Morning Faith (m)</label><input type="number" min="0" max="90" step="5" value="' + (cfg.bibleMin != null ? cfg.bibleMin : 30) + '" data-cfg="bibleMin" class="in" /></div>' +
          '</div>' +
          '<label class="inline-flex items-center gap-2 text-[11px] font-bold text-slate-700 cursor-pointer pt-0.5">' +
            '<input type="checkbox" data-cfg-bool="anchorMeals" ' + (cfg.anchorMeals !== false ? 'checked' : '') + ' /> Soft-Anchor Meals &amp; Exercise (⚓)' +
          '</label>' +
        '</div>' +
        '<div class="space-y-1.5 pt-2 border-t border-slate-200/80">' +
          '<div class="flex gap-1.5"><input id="v234-scen-name" type="text" placeholder="Custom scenario name..." class="in flex-1" />' +
            '<button type="button" data-act="v234-save-custom-preset" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">💾 Save</button></div>' +
          '<button type="button" data-act="v234-apply-mon-fri" class="bd w-full !py-1.5 !text-[11px]">📅 Apply This Setup to Upcoming Mon–Fri</button>' +
        '</div></div>';

      /* __V2500_MP4_ROUTINE_SETTINGS_HOOK__ */
      var zone5Routine = (TELC.RoutineStewardship && typeof TELC.RoutineStewardship.renderSettingsBar === 'function')
        ? TELC.RoutineStewardship.renderSettingsBar(d, cfg)
        : '';
      return '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-2.5 border-t border-slate-200/80 text-xs">' +
        zone1 + zone2 + zone3 + zone4 + '</div>' + zone5Routine;
    }
    var openSchedEditors = {}, schedBlurTimer = null;

    function curDay() { return CORE.days.filter(function (d) { return d.id === TELC.state.selectedDayId; })[0] || CORE.days[0]; }
    function dayCfg(d) {
      if (TELC.DaySolver && TELC.DaySolver.ensureDayCfg) return TELC.DaySolver.ensureDayCfg(d);
      if (!TELC.state.dayConfigs[d.id]) TELC.state.dayConfigs[d.id] = Object.assign({}, PRESETS[d.isHoliday ? 'holiday' : 'standard']);
      return TELC.state.dayConfigs[d.id];
    }
    TELC.getCurrentDayObj = curDay; TELC.getDayConfig = dayCfg;

    function hm2m(hm) { var p = String(hm || '06:30').split(':'); return (parseInt(p[0],10)||0)*60 + (parseInt(p[1],10)||0); }
    function m2hm(m) { var n = ((Math.round(m)%1440)+1440)%1440; return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'); }
    function m2hmLabel(m) { return m2hm(m) + (Math.round(m) >= 1440 ? ' (+1d)' : ''); }
    function fmtSec(s) { var v = Math.max(0, Math.floor(s)); return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0'); }
    function getTodayId() {
      var n = new Date();
      return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    }
    function getNowMin() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
    function getSnapNowMin() { return Math.round(getNowMin() / 5) * 5; }
    function getGapMin(dayId) {
      var map = TELC.state.dayTransitionMin || {};
      return Object.prototype.hasOwnProperty.call(map, dayId) ? Math.max(0, Math.min(60, Number(map[dayId]) || 0)) : 10;
    }
    function getDayOvMap(dayId, create) {
      if (!TELC.state.dayBlockOverrides) TELC.state.dayBlockOverrides = {};
      if (!TELC.state.dayBlockOverrides[dayId] && create) TELC.state.dayBlockOverrides[dayId] = {};
      return TELC.state.dayBlockOverrides[dayId] || {};
    }
    function getBlockOv(dayId, bid, create) {
      var m = getDayOvMap(dayId, create);
      if (!m[bid] && create) m[bid] = {};
      return m[bid] || {};
    }

    function buildSchedule(d) {
      if (TELC.DaySolver && TELC.DaySolver.solve) return TELC.DaySolver.solve(d);
      var c = dayCfg(d), stMin = Math.max(30, Number(c.studyMin)||240);
      var baseOut = Math.round(stMin*0.6), baseRep = Math.round(stMin*0.25), baseInp = Math.max(15, stMin-baseOut-baseRep);
      var out1 = stMin >= 180 ? Math.round(baseOut*0.55) : baseOut, out2 = stMin >= 180 ? baseOut-out1 : 0;
      if (d && d.isLifeOnly) { stMin = 0; baseOut = 0; baseRep = 0; baseInp = 0; out1 = 0; out2 = 0; }
      var fA = Math.round((Number(c.familyMin)||150)*0.45), fE = Math.max(30, (Number(c.familyMin)||150)-fA);
      var raw = [
        { id:'faith', cat:'Faith', col:'amber', dur:Number(c.bibleMin)||30, jTab:'faith', jLbl:'Faith →', title:'ESV Scripture & Prayer ('+d.scripture+')', detail:d.devoTheme },
        { id:'breakfast', cat:'Meal', col:'emerald', anchor:c.breakfastTime, dur:Number(c.breakfastMin)||30, jTab:'family', jLbl:'Family →', title:'Family Breakfast with Wife & Boys', detail:'Unhurried morning connection' },
        { id:'study_out1', cat:'Output 60%', col:'indigo', isStudy:true, studyKind:'out', dur:out1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:d.isExamDay?'TELC WRITTEN EXAM':d.isMock?d.mockLabel+': Written & 25m Brief':'Output Block 1: 25m Timed Brief + Oral', detail:d.note },
        { id:'study_rep', cat:'Repair 25%', col:'violet', isStudy:true, studyKind:'rep', dur:baseRep, jTab:'study', jSub:'grammar', jLbl:'Drills →', title:'Targeted AI Grammar, Verbs, Sentences & Vault', detail:'Repair Cases, Verbs, Word Order & Corrections' },
        { id:'lunch', cat:'Meal', col:'emerald', anchor:c.lunchTime, dur:Number(c.lunchMin)||45, jTab:'family', jLbl:'Family →', title:'Midday Family Lunch & Reset', detail:'Step away from screens' }
      ];
      if (Number(c.napMin) > 0) raw.push({ id:'nap', cat:'Recovery', col:'sky', dur:Number(c.napMin), jTab:'exercise', jLbl:'Recovery →', title:'Power Nap (Baby-Night Reset)', detail:'25m cognitive recovery' });
      if (out2 > 0) raw.push({ id:'study_out2', cat:'Output 60%', col:'indigo', isStudy:true, studyKind:'out', dur:out2, jTab:'study', jSub:'oral', jLbl:'Oral →', title:'Output Block 2: Oral Teil 1–3 & Sentence Flow', detail:'Zero-hesitation Redemittel speaking' });
      raw.push(
        { id:'exercise', cat:'Fitness', col:'rose', dur:Number(c.exerciseMin)||45, jTab:'exercise', jLbl:'Exercise →', title:'Training: '+(c.exerciseMode||'Crosstrainer + Power Tower'), detail:'42yo Dad brain oxygenation & strength' },
        { id:'study_inp', cat:'Input 15%', col:'cyan', isStudy:true, studyKind:'inp', dur:baseInp, jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'A1–B2 Color Vocab & 90s Kindle Story Retell', detail:'50–200 color words + closed-book story retell' },
        { id:'fam_aft', cat:'Family', col:'teal', dur:fA, jTab:'family', jLbl:'Family →', title:'Intentional Dad Presence (12y, 8y & 5m Boys)', detail:'Unplugged play & give wife a real break' },
        { id:'dinner', cat:'Meal', col:'emerald', anchor:c.dinnerTime, dur:Number(c.dinnerMin)||45, jTab:'family', jLbl:'Family →', title:'Family Dinner Table', detail:'Gratitude & warmth together' },
        { id:'fam_eve', cat:'Family', col:'teal', dur:fE, jTab:'family', jLbl:'Family →', title:'Boys Bedtime & Marriage Catch-Up', detail:'Target sleep '+(c.bedTime||'22:15') }
      );

      if (d && d.isLifeOnly) raw = raw.filter(function (b) { return !b.isStudy; });
      var ord = TELC.state.dayBlockOrders[d.id];
      if (Array.isArray(ord) && ord.length) {
        var map = {}; raw.forEach(function (b) { map[b.id] = b; });
        var nxt = []; ord.forEach(function (id) { if (map[id]) { nxt.push(map[id]); delete map[id]; } });
        raw.forEach(function (b) { if (map[b.id]) nxt.push(b); }); raw = nxt;
      }

      var ovMap = getDayOvMap(d.id, false);
      var doneM = TELC.state.dayBlocksDone[d.id] || {};
      var gapMin = getGapMin(d.id);
      var wakeMin = hm2m(c.wakeTime || '06:30');
      var bedMin = hm2m(c.bedTime || '22:15');
      if (bedMin <= wakeMin) bedMin += 1440;
      var nowM = getNowMin();
      var isToday = (d.id === getTodayId());

      /* Pass 1: Hydrate effective durations, pins & reserve fixed windows in priority order */
      var occupied = [];
      function bumpPastOccupied(startVal, durVal, pad) {
        var t = startVal, bumped = true, guard = 0;
        while (bumped && guard < 35) {
          bumped = false; guard++;
          for (var i = 0; i < occupied.length; i++) {
            var occ = occupied[i];
            if (t < occ.end + pad && (t + durVal) > occ.start) {
              t = occ.end + pad;
              bumped = true;
            }
          }
        }
        return t;
      }

      raw.forEach(function (b, idx) {
        var ov = ovMap[b.id] || {};
        b.seqIdx = idx;
        b.baseDur = b.dur;
        b.isDone = !!doneM[b.id];
        b.skipped = !b.isDone && !!ov.skipped;
        b.defaultPinned = Boolean(b.anchor && c.anchorMeals);
        b.pinned = typeof ov.pinned === 'boolean' ? ov.pinned : b.defaultPinned;
        b.explicitPin = (typeof ov.pinned === 'boolean' && ov.pinned === true);

        if (b.skipped) {
          b.dur = 0;
        } else if (b.isDone && typeof ov.frozenDur === 'number') {
          b.dur = Math.max(5, Math.round(ov.frozenDur));
        } else if (typeof ov.dur === 'number') {
          b.dur = Math.max(5, Math.round(ov.dur));
        }

        b.hasOverride = Boolean(b.skipped || typeof ov.dur === 'number' || typeof ov.startMin === 'number' || (typeof ov.pinned === 'boolean' && ov.pinned !== b.defaultPinned));
        b.reserved = false;
      });

      /* 1A: Freeze completed blocks with recorded historical times */
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (!b.skipped && b.isDone && typeof ov.frozenStartMin === 'number') {
          b.startMin = ov.frozenStartMin;
          b.endMin = b.startMin + b.dur;
          b.reserved = true;
          occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
        }
      });

      /* 1B: Reserve explicitly user-pinned blocks */
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (!b.skipped && !b.reserved && b.explicitPin) {
          var p0 = typeof ov.startMin === 'number' ? ov.startMin : (b.anchor ? hm2m(b.anchor) : null);
          if (p0 !== null) {
            b.startMin = bumpPastOccupied(p0, b.dur, 0);
            b.endMin = b.startMin + b.dur;
            b.reserved = true;
            occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
          }
        }
      });

      /* 1C: Reserve default meal-anchored blocks (bumping cleanly if a completed/pinned block ran past meal time) */
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (!b.skipped && !b.reserved && b.pinned) {
          var p0 = typeof ov.startMin === 'number' ? ov.startMin : (b.anchor ? hm2m(b.anchor) : null);
          if (p0 !== null) {
            b.startMin = bumpPastOccupied(p0, b.dur, gapMin);
            b.endMin = b.startMin + b.dur;
            b.reserved = true;
            occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
          }
        }
      });

      /* Pass 2: Flow remaining unpinned blocks sequentially around reserved windows */
      var flowCur = wakeMin;
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (b.skipped) {
          b.startMin = flowCur;
          b.endMin = flowCur;
          return;
        }
        if (b.reserved) {
          flowCur = Math.max(flowCur, b.endMin + gapMin);
          return;
        }
        var manual = typeof ov.startMin === 'number';
        var desired = manual ? ov.startMin : flowCur;
        var t = bumpPastOccupied(desired, b.dur, manual ? 0 : gapMin);
        b.startMin = t;
        b.endMin = t + b.dur;
        occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
        flowCur = Math.max(flowCur, b.endMin + gapMin);
      });

      /* Pass 3: Sort active timeline chronologically while keeping skipped cards in relative position */
      var lastSortBase = wakeMin - 1;
      raw.forEach(function (b, idx) {
        if (b.skipped) {
          b.sortKey = lastSortBase + 0.01 * (idx + 1);
        } else {
          b.sortKey = b.startMin + 0.0001 * idx;
          lastSortBase = b.startMin;
        }
      });
      raw.sort(function (a, b) { return a.sortKey - b.sortKey; });

      /* Pass 4: Format HM strings, live NOW badge, actual study split & drift/spill telemetry */
      var actOut = 0, actRep = 0, actInp = 0;
      var firstPending = null, lastActive = null, activeCnt = 0, skippedCnt = 0;
      raw.forEach(function (b) {
        b.startHm = m2hm(b.startMin);
        b.endHm = m2hm(b.endMin);
        b.endLabel = m2hmLabel(b.endMin);
        b.isNow = !b.skipped && !b.isDone && isToday && nowM >= b.startMin && nowM < b.endMin;
        if (b.skipped) {
          skippedCnt++;
        } else {
          activeCnt++;
          lastActive = b;
          if (!b.isDone && !firstPending) firstPending = b;
          if (b.isStudy) {
            if (b.studyKind === 'out') actOut += b.dur;
            else if (b.studyKind === 'rep') actRep += b.dur;
            else if (b.studyKind === 'inp') actInp += b.dur;
          }
        }
      });

      var endOfDayMin = lastActive ? lastActive.endMin : wakeMin;
      var spillMin = endOfDayMin - bedMin;
      var driftMin = (isToday && firstPending) ? (nowM - firstPending.startMin) : 0;
      var hasAnyOverride = Object.keys(ovMap).some(function (k) {
        var o = ovMap[k];
        return o && (o.skipped || typeof o.dur === 'number' || typeof o.startMin === 'number' || typeof o.pinned === 'boolean');
      }) || Object.prototype.hasOwnProperty.call(TELC.state.dayTransitionMin || {}, d.id);

      return {
        blocks: raw,
        split: { total: actOut + actRep + actInp, out: actOut, rep: actRep, inp: actInp, baseTotal: stMin },
        meta: {
          isToday: isToday,
          gapMin: gapMin,
          wakeMin: wakeMin,
          bedMin: bedMin,
          bedHm: c.bedTime || '22:15',
          endOfDayMin: endOfDayMin,
          endOfDayLabel: m2hmLabel(endOfDayMin),
          spillMin: spillMin,
          driftMin: driftMin,
          firstPending: firstPending,
          activeCount: activeCnt,
          skippedCount: skippedCnt,
          hasAnyOverride: hasAnyOverride
        }
      };
    }

    /* ---------------- FLEXIBLE SCHEDULE MUTATION & CATCH-BACK SOLVER ---------------- */
    function clearDownstreamUnpinnedStarts(d, orderedBlocks, afterId) {
      var seen = false, ovMap = getDayOvMap(d.id, false);
      orderedBlocks.forEach(function (b) {
        if (b.id === afterId) { seen = true; return; }
        if (seen && !b.isDone && !b.pinned && ovMap[b.id]) {
          delete ovMap[b.id].startMin;
        }
      });
    }

        /* v21.9.2 Core Schedule Bridge for Unified Cross-Card Drag & Drop */
    TELC._coreSched = {
      curDay: function () { return typeof curDay === 'function' ? curDay() : null; },
      buildSchedule: function (d) { return typeof buildSchedule === 'function' ? buildSchedule(d) : null; },
      setBlockStartTime: function (d, bid, mins) {
        if (typeof setBlockStartTime === 'function') return setBlockStartTime(d, bid, mins);
      }
    };
    function setBlockStartTime(d, bid, newStartMin, optionalNewDur) {
      if (TELC.DaySolver && TELC.DaySolver.setStartTime) { TELC.DaySolver.setStartTime(d, bid, newStartMin, optionalNewDur); return; }
      newStartMin = Math.max(0, Math.min(1800, Math.round(newStartMin)));
      var sch = buildSchedule(d);
      var target = sch.blocks.filter(function (x) { return x.id === bid; })[0];
      if (!target) return;
      var ov = getBlockOv(d.id, bid, true);
      if (target.skipped) ov.skipped = false;
      var effDur = typeof optionalNewDur === 'number' ? Math.max(5, Math.min(480, Math.round(optionalNewDur))) : (target.dur || target.baseDur || 30);
      if (typeof optionalNewDur === 'number' && !target.isDone) ov.dur = effDur;
      if (target.isDone) {
        ov.frozenStartMin = newStartMin;
        ov.frozenDur = effDur;
        TELC.saveState();
        return;
      }
      ov.pinned = true;
      ov.startMin = newStartMin;
      var newEnd = newStartMin + effDur;
      var gap = getGapMin(d.id);

      /* Unpin any uncompleted pinned block that directly collides with this explicit user start edit */
      sch.blocks.forEach(function (b) {
        if (b.id !== bid && !b.isDone && !b.skipped && b.pinned && newStartMin < b.endMin && newEnd > b.startMin) {
          var po = getBlockOv(d.id, b.id, true);
          po.pinned = false;
          delete po.startMin;
        }
      });

      /* Reposition block in dayBlockOrders to match new chronological slot */
      var others = sch.blocks.filter(function (b) { return b.id !== bid; });
      var nextOrder = [], inserted = false;
      others.forEach(function (b) {
        if (!inserted && !b.isDone && !b.skipped && b.startMin >= newStartMin) {
          nextOrder.push(bid);
          inserted = true;
        }
        nextOrder.push(b.id);
      });
      if (!inserted) nextOrder.push(bid);
      TELC.state.dayBlockOrders[d.id] = nextOrder;

      /* Trim immediately preceding uncompleted unpinned block if it would overlap newStartMin */
      others.forEach(function (b) {
        if (!b.isDone && !b.skipped && !b.pinned && b.startMin < newStartMin && b.endMin > newStartMin) {
          var avail = newStartMin - b.startMin;
          var trimmed = (avail - gap >= 15) ? (avail - gap) : Math.max(5, avail);
          getBlockOv(d.id, b.id, true).dur = trimmed;
        }
      });

      /* Clear stale manual starts on all downstream uncompleted unpinned blocks so they ripple cleanly */
      var seen = false, ovMap = getDayOvMap(d.id, false);
      nextOrder.forEach(function (id) {
        if (id === bid) { seen = true; return; }
        if (!seen) return;
        var blk = sch.blocks.filter(function (x) { return x.id === id; })[0];
        if (blk && !blk.isDone && !blk.pinned && ovMap[id]) {
          delete ovMap[id].startMin;
        }
      });
      TELC.saveState();
    }

    function setBlockEndTime(d, bid, newEndMin) {
      if (TELC.DaySolver && TELC.DaySolver.setEndTime) { TELC.DaySolver.setEndTime(d, bid, newEndMin); return; }
      var sch = buildSchedule(d);
      var target = sch.blocks.filter(function (x) { return x.id === bid; })[0];
      if (!target) return;
      var curStart = target.startMin, curDur = target.dur || target.baseDur || 30;
      if (curStart >= 1200 && newEndMin < 300) newEndMin += 1440;
      var ov = getBlockOv(d.id, bid, true);
      if (target.skipped) ov.skipped = false;

      if (target.isDone) {
        if (newEndMin >= curStart + 5) {
          ov.frozenStartMin = curStart;
          ov.frozenDur = Math.min(480, newEndMin - curStart);
        } else {
          ov.frozenStartMin = Math.max(0, newEndMin - curDur);
          ov.frozenDur = curDur;
        }
        TELC.saveState();
        return;
      }

      if (newEndMin >= curStart + 5) {
        ov.startMin = curStart;
        ov.dur = Math.min(480, newEndMin - curStart);
        clearDownstreamUnpinnedStarts(d, sch.blocks, bid);
        TELC.saveState();
      } else {
        setBlockStartTime(d, bid, Math.max(0, newEndMin - curDur));
      }
    }

    function commitCardTimeInputs(bid) {
      var d = curDay();
      var stIn = document.querySelector('[data-sched-start="' + bid + '"]');
      var enIn = document.querySelector('[data-sched-end="' + bid + '"]');
      if (!stIn && !enIn) return false;
      var stVal = stIn && stIn.value ? stIn.value : null;
      var enVal = enIn && enIn.value ? enIn.value : null;
      var stOrig = stIn ? stIn.getAttribute('data-orig') : null;
      var enOrig = enIn ? enIn.getAttribute('data-orig') : null;
      var stChanged = Boolean(stVal && stVal !== stOrig);
      var enChanged = Boolean(enVal && enVal !== enOrig);
      if (!stChanged && !enChanged) return false;

      if (stIn) stIn.removeAttribute('data-dirty');
      if (enIn) enIn.removeAttribute('data-dirty');

      if (stChanged && enChanged) {
        var sM = hm2m(stVal), eM = hm2m(enVal);
        if (sM >= 1200 && eM < 300) eM += 1440;
        var durM = eM >= sM + 5 ? (eM - sM) : undefined;
        setBlockStartTime(d, bid, sM, durM);
      } else if (stChanged) {
        setBlockStartTime(d, bid, hm2m(stVal));
      } else if (enChanged) {
        setBlockEndTime(d, bid, hm2m(enVal));
      }
      return true;
    }

    function nudgeBlockDur(d, bid, delta) {
      if (TELC.DaySolver && TELC.DaySolver.nudgeDur) { TELC.DaySolver.nudgeDur(d, bid, delta); return; }
      var sch = buildSchedule(d);
      var target = sch.blocks.filter(function (x) { return x.id === bid; })[0];
      if (!target) return;
      var nextDur = Math.max(5, Math.min(420, (target.dur || target.baseDur || 30) + delta));
      var ov = getBlockOv(d.id, bid, true);
      if (target.skipped) ov.skipped = false;
      if (target.isDone) {
        ov.frozenStartMin = target.startMin;
        ov.frozenDur = nextDur;
      } else {
        ov.dur = nextDur;
        clearDownstreamUnpinnedStarts(d, sch.blocks, bid);
      }
      TELC.saveState();
    }

    function allocateWithFloors(origDurs, floors, targetTotal) {
      var n = origDurs.length;
      var minSum = floors.reduce(function (a, b) { return a + b; }, 0);
      var res = floors.slice();
      var remBudget = Math.max(0, targetTotal - minSum);
      var extras = origDurs.map(function (d, i) { return Math.max(0, d - floors[i]); });
      var sumExtras = extras.reduce(function (a, b) { return a + b; }, 0);
      if (remBudget <= 0 || sumExtras <= 0) return res;
      var rawAdd = extras.map(function (e) { return (e / sumExtras) * remBudget; });
      var floored = rawAdd.map(function (x) { return Math.floor(x / 5) * 5; });
      var left = remBudget - floored.reduce(function (a, b) { return a + b; }, 0);
      var order = rawAdd.map(function (x, i) { return { i: i, frac: x - floored[i] }; })
                        .sort(function (a, b) { return b.frac - a.frac; });
      var idx = 0;
      while (left >= 5 && idx < n * 6) {
        floored[order[idx % n].i] += 5;
        left -= 5;
        idx++;
      }
      idx = 0;
      while (left > 0 && idx < n * 6) {
        floored[order[idx % n].i] += 1;
        left -= 1;
        idx++;
      }
      return res.map(function (base, i) { return base + floored[i]; });
    }

    function resumeFromNow(d) {
      var sch = buildSchedule(d);
      var rem = sch.blocks.filter(function (b) { return !b.isDone && !b.skipped; });
      if (!rem.length) {
        TELC.showToast('All Blocks Completed', 'Every active block for ' + d.label + ' is already checked off!', false);
        return;
      }
      var snap = getSnapNowMin();
      rem.forEach(function (b, idx) {
        var o = getBlockOv(d.id, b.id, true);
        if (b.pinned && b.endMin <= snap) {
          o.pinned = false;
          delete o.startMin;
        } else if (!b.pinned && idx > 0) {
          delete o.startMin;
        }
      });
      var firstOv = getBlockOv(d.id, rem[0].id, true);
      if (rem[0].pinned && rem[0].startMin < snap) firstOv.pinned = false;
      firstOv.startMin = snap;
      TELC.saveState();
      var after = buildSchedule(d);
      TELC.renderMain();
      if (after.meta.spillMin > 0) {
        TELC.showToast('⏩ Resumed from ' + m2hm(snap), 'Spills +' + after.meta.spillMin + 'm past ' + after.meta.bedHm + ' — tap "⚡ Catch Back" to fit bedtime.', false);
      } else {
        TELC.showToast('⏩ Resumed from ' + m2hm(snap), 'Remaining blocks rippled cleanly — day ends at ' + after.meta.endOfDayLabel + '.', false);
      }
    }

    function catchBackSchedule(d) {
      var sch0 = buildSchedule(d);
      var rem = sch0.blocks.filter(function (b) { return !b.isDone && !b.skipped; });
      if (!rem.length) {
        TELC.showToast('All Blocks Completed', 'Nothing left to compress — enjoy your rest!', false);
        return;
      }
      var isToday = (d.id === getTodayId());
      var snap = getSnapNowMin();
      var startAnchor = (isToday && snap > rem[0].startMin) ? snap : rem[0].startMin;

      rem.forEach(function (b, idx) {
        var o = getBlockOv(d.id, b.id, true);
        if (b.pinned && b.endMin <= startAnchor) {
          o.pinned = false;
          delete o.startMin;
        } else if (!b.pinned && idx > 0) {
          delete o.startMin;
        }
      });
      var firstOv = getBlockOv(d.id, rem[0].id, true);
      if (!rem[0].pinned || startAnchor > rem[0].startMin) {
        if (rem[0].pinned && startAnchor > rem[0].startMin) firstOv.pinned = false;
        firstOv.startMin = startAnchor;
      }

      var sch1 = buildSchedule(d);
      var beforeEnd = sch1.meta.endOfDayMin;
      var spill = sch1.meta.spillMin;
      if (spill <= 0) {
        TELC.saveState();
        TELC.renderMain();
        TELC.showToast('✓ Fits Before ' + sch1.meta.bedHm, 'Resumed at ' + m2hm(startAnchor) + ' — finishes at ' + sch1.meta.endOfDayLabel + ' with no cuts needed!', false);
        return;
      }

      var stepsUsed = [];
      /* Step A: Shrink transition buffers (10m -> 5m -> 0m) */
      var initGap = getGapMin(d.id);
      if (!TELC.state.dayTransitionMin) TELC.state.dayTransitionMin = {};
      if (initGap > 5) {
        TELC.state.dayTransitionMin[d.id] = 5;
        spill = buildSchedule(d).meta.spillMin;
        if (spill <= 0) stepsUsed.push('5m buffers');
      }
      if (spill > 0 && getGapMin(d.id) > 0) {
        TELC.state.dayTransitionMin[d.id] = 0;
        spill = buildSchedule(d).meta.spillMin;
        stepsUsed.push('0m buffers');
      } else if (initGap > 5 && stepsUsed.indexOf('5m buffers') === -1) {
        stepsUsed.push('5m buffers');
      }

      /* Step B: Proportionally compress remaining uncompleted Study blocks (keeping 60/25/15 ratio, 15m floor) */
      if (spill > 0) {
        var studyRem = buildSchedule(d).blocks.filter(function (b) { return !b.isDone && !b.skipped && b.isStudy; });
        if (studyRem.length > 0) {
          var sOrig = studyRem.map(function (b) { return b.dur; });
          var sFloors = studyRem.map(function () { return 15; });
          var sCurTot = sOrig.reduce(function (a, b) { return a + b; }, 0);
          var sMinTot = sFloors.reduce(function (a, b) { return a + b; }, 0);
          if (sCurTot > sMinTot) {
            var appliedCut = 0;
            for (var cut = 5; cut <= (sCurTot - sMinTot) + 4; cut += 5) {
              var effCut = Math.min(cut, sCurTot - sMinTot);
              var alloc = allocateWithFloors(sOrig, sFloors, sCurTot - effCut);
              studyRem.forEach(function (b, i) { getBlockOv(d.id, b.id, true).dur = alloc[i]; });
              appliedCut = effCut;
              spill = buildSchedule(d).meta.spillMin;
              if (spill <= 0 || effCut >= (sCurTot - sMinTot)) break;
            }
            if (appliedCut > 0) stepsUsed.push('-' + appliedCut + 'm study (60/25/15 ratio)');
          }
        }
      }

      /* Protected Non-Negotiables: Faith, Meals, Family, Exercise & Recovery Nap durations stay untouched */
      TELC.saveState();
      var finalSch = buildSchedule(d);
      var reclaimed = Math.max(0, beforeEnd - finalSch.meta.endOfDayMin);
      TELC.renderMain();
      if (finalSch.meta.spillMin <= 0) {
        TELC.showToast('⚡ Caught Back to ' + finalSch.meta.bedHm + '!', 'Reclaimed ' + reclaimed + 'm (' + (stepsUsed.join(', ') || 'timeline shift') + '). Family & Exercise untouched • Ends ' + finalSch.meta.endOfDayLabel + '.', false);
      } else {
        var recMsg = stepsUsed.length ? ('Reclaimed ' + reclaimed + 'm (' + stepsUsed.join(', ') + '), ') : 'Study already at 15m floor & 0m gaps — ';
        TELC.showToast('🛡️ Family & Exercise Protected', recMsg + 'still +' + finalSch.meta.spillMin + 'm past ' + finalSch.meta.bedHm + ' with Family & Exercise kept at full duration.', false);
      }
    }

    function renderTimerBanner() {
      if (document.getElementById('sf-global-hdr-timer')) return '';
      var t = TELC.activeTimer; if (!t.mode) return '';
      var pct = t.totalSec > 0 ? Math.min(100, Math.round(((t.totalSec - t.remainingSec) / t.totalSec) * 100)) : 0;
      return '<div class="bg-slate-900 text-white rounded-2xl p-3.5 border border-indigo-500/40 shadow-md flex flex-wrap items-center justify-between gap-3">' +
        '<div class="flex-1 min-w-[200px]"><div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full ' + (t.running ? 'bg-emerald-400 pulse-dot' : 'bg-amber-400') + '"></span><span class="text-[11px] uppercase font-bold text-indigo-300">Focus Clock</span><span class="text-xs font-bold truncate">' + esc(t.label) + '</span></div>' +
        '<div class="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden"><div id="live-timer-bar" class="bg-indigo-400 h-full" style="width:' + pct + '%"></div></div></div>' +
        '<div class="flex items-center gap-2"><span id="live-timer-readout" class="font-mono text-xl font-extrabold px-2">' + fmtSec(t.remainingSec) + '</span>' +
        '<button type="button" data-act="timer-toggle" class="bp">' + (t.running ? 'Pause' : 'Resume') + '</button><button type="button" data-act="timer-add5" class="bd">+5m</button><button type="button" data-act="timer-stop" class="br">Stop</button></div></div>';
    }

    /* ---------------- TAB 1: DAILY COMMAND ---------------- */
    /* __V221_CMD_VIEW__ */
    TELC.views.command = function () {
      if (TELC.DaySolver) TELC.DaySolver._mp2ShuffleMounted = true;
      var isPhone = isPhoneView();
      var shufOn = Boolean(TELC.DaySolver && TELC.DaySolver.isShuffleMode && TELC.DaySolver.isShuffleMode());
      var st = TELC.state, d = curDay(), cfg = dayCfg(d), sch = buildSchedule(d), meta = sch.meta;
      var doneM = st.dayBlocksDone[d.id] || {}, hab = st.dayHabits[d.id] || {}, pMap = TELC.PRESETS_V221 || PRESETS;
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
      var bCols = { indigo:'bg-indigo-100 text-indigo-800', violet:'bg-violet-100 text-violet-800', cyan:'bg-cyan-100 text-cyan-800', emerald:'bg-emerald-100 text-emerald-800', amber:'bg-amber-100 text-amber-900', rose:'bg-rose-100 text-rose-800', teal:'bg-teal-100 text-teal-900', sky:'bg-sky-100 text-sky-900' };
      var activeList = sch.activeBlocks || [], compList = sch.completedBlocks || [], skipList = sch.skippedBlocks || [], defList = sch.deferredBlocks || [];

      var lateBanner = !meta.lateStartPromptNeeded ? '' :
        '<div class="cd !p-3 !border-amber-300 bg-amber-50/70 flex flex-wrap items-center justify-between gap-2 text-xs">' +
          '<div><span class="tg bg-amber-200 text-amber-950 mr-1.5">🌅 LATE START DETECTED</span><strong>Morning Faith &amp; Breakfast stay protected.</strong> Shift today&rsquo;s flow to now or activate Disrupted Baby-Night Mode?</div>' +
          '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="v221-late-shift" class="bp !py-1 !px-2.5">⏩ Shift Morning to Now</button><button type="button" data-act="v221-late-disrupted" class="ba !py-1 !px-2.5">🌙 Disrupted Baby-Night Mode</button><button type="button" data-act="v221-late-dismiss" class="bg !py-1 !px-2">&times;</button></div></div>';

      var driftBadge = !meta.firstPending ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ All Active Blocks Complete</span>'
        : meta.isToday ? (meta.driftMin > 10 ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">⏳ ' + meta.driftMin + 'm Behind &bull; Next: ' + esc(meta.firstPending.startHm) + '</span>'
          : meta.driftMin < -15 ? '<span class="tg bg-indigo-100 text-indigo-800 border border-indigo-200">⚡ ' + Math.abs(meta.driftMin) + 'm Ahead &bull; Next: ' + esc(meta.firstPending.startHm) + '</span>'
          : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ On Track &bull; Next: ' + esc(meta.firstPending.startHm) + '</span>')
        : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200">🗓️ Starts ' + esc(meta.firstPending.startHm) + '</span>';
      var spillBadge = meta.spillMin > 0
        ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">⚠️ +' + meta.spillMin + 'm past ' + esc(meta.bedHm) + ' (Ends ' + esc(meta.endOfDayLabel) + ')</span>'
        : '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">🍽️ Study Cutoff ' + esc(meta.studyCutoffHm) + ' &bull; 🌙 Ends ' + esc(meta.endOfDayLabel) + '</span>';

      var rhythmPills = '<div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-[11px]">' +
        (d.isHoliday ? '<button type="button" data-act="v221-tog-holiday-study" class="px-2.5 py-1 rounded-xl border font-extrabold ' + (meta.holidayOverridden ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-emerald-50 border-emerald-300 text-emerald-900') + '">' + (meta.holidayOverridden ? '📚 Holiday Override: Regular Study ON (Tap for Family Mode)' : '🎄 Holiday Family Mode (1-Click Regular Study)') + '</button>' : '') +
        (meta.isSunday && !d.isExamDay ? '<div class="inline-flex items-center rounded-xl border border-amber-300 bg-amber-50/70 p-0.5 gap-0.5"><span class="px-2 font-extrabold text-amber-950">⛪ Church:</span>' +
          [['early','07:30–11:00'],['late','10:30–13:00'],['none','Off']].map(function (s) { return '<button type="button" data-act="v221-church-slot" data-slot="' + s[0] + '" class="px-2 py-0.5 rounded-lg font-extrabold ' + (meta.churchSlot === s[0] ? 'bg-amber-600 text-white' : 'text-amber-900 hover:bg-amber-100') + '">' + s[1] + '</button>'; }).join('') + '</div>' : '') +
        '<div class="inline-flex items-center rounded-xl border border-teal-200 bg-teal-50/60 p-0.5 gap-0.5">' +
          '<button type="button" data-act="v221-tog-postlunch" class="px-2 py-0.5 rounded-lg font-extrabold ' + (meta.postLunchOn ? 'bg-teal-600 text-white' : 'text-teal-900') + '">👦👶 Post-Lunch Boys: ' + (meta.postLunchOn ? 'ON' : 'OFF') + '</button>' +
          [20,30,45].map(function (m) { return '<button type="button" data-act="v221-postlunch-dur" data-dur="' + m + '" class="px-1.5 py-0.5 rounded-lg font-bold ' + (meta.postLunchOn && meta.postLunchMin === m ? 'bg-teal-100 text-teal-950 border border-teal-300' : 'text-slate-600 hover:bg-white') + '">' + m + 'm</button>'; }).join('') + '</div>' +
        '<div class="inline-flex items-center rounded-xl border border-cyan-200 bg-cyan-50/60 p-0.5 gap-0.5">' +
          '<button type="button" data-act="v221-tog-kindle" class="px-2 py-0.5 rounded-lg font-extrabold ' + (meta.kindleEveOn ? 'bg-cyan-700 text-white' : 'text-cyan-950') + '">📖 Eve Kindle: ' + (meta.kindleEveOn ? 'ON' : 'OFF') + '</button>' +
          [15,20,30].map(function (m) { return '<button type="button" data-act="v221-kindle-dur" data-dur="' + m + '" class="px-1.5 py-0.5 rounded-lg font-bold ' + (meta.kindleEveOn && meta.kindleEveMin === m ? 'bg-cyan-100 text-cyan-950 border border-cyan-300' : 'text-slate-600 hover:bg-white') + '">' + m + 'm</button>'; }).join('') + '</div>' +
        '<button type="button" data-act="v20-toggle-ex-lock" class="' + (st.exProtected ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px] ml-auto">' + (st.exProtected ? ('⚓ Exercise Soft Anchor (' + esc(cfg.exerciseTime||'15:30') + ')') : '🔓 Exercise Floating') + '</button></div>';

      var firstMovablePending = activeList.filter(function (x) { return !x.isDone && !x.zone && x.cardType !== 'HARD_ANCHOR'; })[0] || null;
      var renderCard = function (b, idx, isDoneList) {
        var dn = !!b.isDone, editOpen = !!openSchedEditors[b.id];
        var durNote = (b.dur !== b.baseDur) ? ' (base ' + b.baseDur + 'm)' : '';
        var cls = dn ? 'opacity-70 bg-emerald-50/30 !border-emerald-200' : b.isNow ? '!border-indigo-600 ring-2 ring-indigo-500/25' : (b.hardPin ? 'is-pinned !border-amber-300' : '');
        var scaleChoices = b.scalable ? [15,20,30,45,60] : b.isKindleEve ? [15,20,25,30] : b.isFinalCard ? [10,15] : null;
        var scaleRow = (!dn && scaleChoices) ? '<div class="flex flex-wrap items-center gap-1">' +
          '<span class="text-[10px] font-extrabold uppercase text-slate-400">Scale:</span>' +
          scaleChoices.map(function (m) { return '<button type="button" data-act="v221-scale-dur" data-bid="' + b.id + '" data-dur="' + m + '" class="px-1.5 py-0.5 rounded-md border text-[10px] font-extrabold ' + (b.dur === m ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-50') + '">' + m + 'm</button>'; }).join('') + '</div>' : '';
        var editDrawer = !editOpen ? '' :
          '<div data-no-drag="1" class="sched-edit-drawer sc !p-2.5 !border-indigo-200/80 !bg-indigo-50/35 flex flex-col lg:flex-row lg:items-center justify-between gap-2 text-xs">' +
            '<div class="grid grid-cols-2 sm:flex sm:items-center gap-2">' +
              '<label class="flex items-center gap-1 font-bold text-slate-700"><span class="text-[10px] uppercase text-slate-500">Start</span><input type="time" value="' + b.startHm + '" data-orig="' + b.startHm + '" data-sched-start="' + b.id + '" class="in !w-auto font-mono !py-1 !px-2" /></label>' +
              '<label class="flex items-center gap-1 font-bold text-slate-700"><span class="text-[10px] uppercase text-slate-500">End</span><input type="time" value="' + b.endHm + '" data-orig="' + b.endHm + '" data-sched-end="' + b.id + '" class="in !w-auto font-mono !py-1 !px-2" /></label>' +
              '<button type="button" data-act="sched-apply-time" data-bid="' + b.id + '" class="bp !py-1 !px-2.5 !text-[11px] col-span-2 sm:col-span-1">✓ Apply</button></div>' +
            '<div class="flex flex-wrap items-center gap-1">' + [-15,-5,5,15].map(function (dl) { return '<button type="button" data-act="sched-nudge" data-bid="' + b.id + '" data-d="' + dl + '" class="bg !py-1 !px-2 !text-[11px] font-mono">' + (dl>0?'+':'') + dl + 'm</button>'; }).join('') + '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-act="sched-start-now" data-bid="' + b.id + '" class="bp !py-1 !px-2.5 !text-[11px]">▶ Timer Now</button>' +
              (b.hasOverride ? '<button type="button" data-act="sched-reset-card" data-bid="' + b.id + '" class="bg !py-1 !px-2 !text-[11px]">↺ Reset Card</button>' : '') + '</div></div>';

        var cardLinks = (b.links && b.links.length) ? b.links : (b.jTab && b.jTab !== 'command' ? [{ tab:b.jTab, sub:b.jSub||'', lbl:b.jLbl, uid:b.targetUnitId||'' }] : []);
        if (isPhone) {
          var moreOpen = Boolean(v235CmdUi.cardMore[b.id]);
          var primaryLinks = cardLinks.slice(0, b.id === 'fam_eve_sanctuary' ? 2 : 1);
          var extraLinks = cardLinks.slice(b.id === 'fam_eve_sanctuary' ? 2 : 1);
          var phStatus = dn
            ? '<span class="tg bg-emerald-100 text-emerald-800">✓' + (b.freedMin > 0 ? ' +' + b.freedMin + 'm' : '') + '</span>'
            : (b.isProtectedSanctuary ? '<span class="text-xs" title="Protected Sanctuary">🛡️</span>'
              : b.cardType === 'HARD_ANCHOR' ? '<span class="text-xs" title="Hard Anchor">🔒</span>'
              : b.cardType === 'SOFT_ANCHOR' ? '<span class="text-[11px] font-extrabold text-emerald-700" title="Soft Anchor">⚓</span>'
              : b.splitPart ? '<span class="tg bg-violet-100 text-violet-900">✂️ ' + esc(b.splitPart) + '</span>'
              : b.manualAnchor ? '<span class="text-[11px]" title="Manual Time">✍️</span>' : '');

          var phMoreDrawer = !moreOpen ? '' :
            '<div data-no-drag="1" class="pt-2 border-t border-slate-200/80 space-y-2 text-xs">' +
              '<div class="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-600">' +
                '<span class="tg ' + (bCols[b.col] || 'bg-slate-100') + '">' + esc(b.cat) + ' • ' + b.dur + 'm' + esc(durNote) + '</span>' +
                (b.isRecurring ? '<span class="tg bg-slate-100 text-slate-800">🔁 ' + (b.repeat === 'daily' ? 'Daily' : 'Weekly') + '</span>' : '') +
              '</div>' +
              (b.detail ? '<div class="text-[11px] text-slate-500 leading-snug">' + esc(b.detail) + '</div>' : '') +
              (extraLinks.length ? '<div class="flex flex-wrap gap-1.5">' + extraLinks.map(function (lk) {
                return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700 !border-indigo-200">' + esc(lk.lbl) + '</button>';
              }).join('') + '</div>' : '') +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                (!isDoneList && !dn && !b.isProtectedSanctuary && !b.isFinalCard && b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="v238-start-now-open" data-bid="' + esc(b.id) + '" class="bp !py-1 !px-2.5 !text-[11px] font-extrabold">⏩ Start Now</button>' : '') +
                (!b.isProtectedSanctuary ? '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="' + (editOpen ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">🕒 Time</button>' : '') +
                (!dn && !b.isProtectedSanctuary && !b.isFinalCard && !(b.isUserCard && b.kind === 'appt') ? '<button type="button" data-act="sched-pin" data-bid="' + esc(b.id) + '" class="' + (b.userPinned ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">📌 ' + (b.userPinned ? 'Unpin' : 'Pin') + '</button>' : '') +
                (!isDoneList && !dn && b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="v235-tog-shuffle" class="bg !py-1 !px-2.5 !text-[11px] !border-indigo-300 !text-indigo-900">🔀 Shuffle</button>' : '') +
                (b.isUserCard && (b.kind === 'appt' || b.kind === 'task') && !dn ? '<button type="button" data-act="v227-edit-card" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2.5 !text-[11px]">✏️ Edit</button>' : '') +
                (!dn && !b.isProtectedSanctuary && !b.isFinalCard ? '<button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700">⏭️ ' + (b.isRecurring ? 'Skip Today' : 'Skip') + '</button>' : '') +
                (b.isBonus ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">🗑️</button>' : '') +
              '</div>' +
              scaleRow +
            '</div>';

          return '<div draggable="false" data-hard="' + (b.cardType === 'HARD_ANCHOR' ? '1' : '0') + '" data-done="' + (dn?'1':'0') + '" data-now="' + (b.isNow?'1':'0') + '" data-startmin="' + (b.startMin||0) + '" data-endmin="' + (b.endMin||0) + '" data-bidx="' + idx + '" data-bid="' + esc(b.id) + '" class="sched-card cd !p-2.5 space-y-1.5 ' + cls + '">' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<div class="flex items-center gap-1.5 min-w-0">' +
                '<button type="button" data-act="toggle-block" data-bid="' + esc(b.id) + '" class="w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ' + (dn ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 text-transparent') + '">&check;</button>' +
                '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="sched-time-btn font-mono text-[11px] font-extrabold !py-0.5 !px-2 ' + (editOpen ? 'active' : '') + '">' + b.startHm + '–' + b.endLabel + '</button>' +
                '<span class="tg ' + (bCols[b.col] || 'bg-slate-100') + '">' + b.dur + 'm</span>' +
                (b.isNow ? '<span class="tg bg-indigo-600 text-white">NOW</span>' : '') +
                phStatus +
              '</div>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                (!isDoneList && !dn && meta.isToday && meta.driftMin > 10 && firstMovablePending && firstMovablePending.id === b.id ? '<button type="button" data-act="v238-start-now-open" data-bid="' + esc(b.id) + '" class="ba !py-1 !px-2 !text-[11px]" title="Start Now (Normal Flow or Catch Back)">⏩</button>' : '') +
                '<button type="button" data-act="start-timer" data-dur="' + b.dur + '" data-lbl="' + esc(b.title) + '" class="bd !py-1 !px-2 !text-[11px]" title="Start Focus Timer">▶</button>' +
                '<button type="button" data-act="v235-card-more" data-bid="' + esc(b.id) + '" class="' + (moreOpen ? 'bp' : 'bg') + ' !py-1 !px-2 !text-xs font-black" aria-label="More card options">⋯</button>' +
              '</div>' +
            '</div>' +
            (primaryLinks.length > 1
              ? '<div class="pl-7 space-y-1.5">' +
                  '<div class="text-xs font-extrabold leading-snug ' + (dn ? 'line-through text-slate-400' : 'text-slate-900') + '">' + esc(b.title) + '</div>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' + primaryLinks.map(function (lk) {
                    return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-700 !border-indigo-200">' + esc(lk.lbl) + '</button>';
                  }).join('') + '</div>' +
                '</div>'
              : '<div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pl-7">' +
                  '<div class="text-xs font-extrabold leading-snug flex-1 basis-[58%] min-w-0 ' + (dn ? 'line-through text-slate-400' : 'text-slate-900') + '">' + esc(b.title) + '</div>' +
                  (primaryLinks.length ? '<div class="flex items-center gap-1 shrink-0 ml-auto">' + primaryLinks.map(function (lk) {
                    return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-700 !border-indigo-200">' + esc(lk.lbl) + '</button>';
                  }).join('') + '</div>' : '') +
                '</div>') +
            phMoreDrawer +
            editDrawer +
          '</div>';
        }
        /* __V227_MP4_CMD_UI__ */
        return '<div draggable="' + (!dn && b.cardType !== 'HARD_ANCHOR' ? 'true' : 'false') + '" data-hard="' + (b.cardType === 'HARD_ANCHOR' ? '1' : '0') + '" data-done="' + (dn?'1':'0') + '" data-now="' + (b.isNow?'1':'0') + '" data-startmin="' + (b.startMin||0) + '" data-endmin="' + (b.endMin||0) + '" data-bidx="' + idx + '" data-bid="' + esc(b.id) + '" class="sched-card cd !p-3 space-y-2 ' + cls + '">' +
          '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">' +
            '<div class="flex items-start gap-2.5 min-w-0">' +
              '<button type="button" data-act="toggle-block" data-bid="' + esc(b.id) + '" class="mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ' + (dn ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 text-transparent') + '">&check;</button>' +
              '<div class="min-w-0"><div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="sched-time-btn font-mono text-xs font-extrabold ' + (editOpen ? 'active' : '') + '"><span>' + b.startHm + '–' + b.endLabel + '</span><span class="opacity-75 ml-0.5">' + (TELC.icon ? TELC.icon('clock') : '&#9998;') + '</span></button>' +
                '<span class="tg ' + (bCols[b.col]||'bg-slate-100') + '">' + esc(b.cat) + ' • ' + b.dur + 'm' + esc(durNote) + '</span>' +
                (b.isNow ? '<span class="tg bg-indigo-600 text-white">NOW</span>' : '') +
                (b.isProtectedSanctuary && !dn ? '<span class="tg bg-teal-100 text-teal-950 border border-teal-300">' + (TELC.icon ? TELC.icon('shield') : '🛡️') + ' <span class="ml-0.5">Protected Wall</span></span>' : (b.cardType === 'HARD_ANCHOR' && !b.isFinalCard && !dn ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">' + (b.userPinned ? ((TELC.icon ? TELC.icon('pin') : '📌') + ' Pinned Anchor') : ((TELC.icon ? TELC.icon('lock') : '🔒') + ' Hard Anchor')) + '</span>' : '')) +
                (b.eveningOverride && !dn ? '<span class="tg bg-amber-200 text-amber-950">⚠️ Evening Override</span>' : '') +
                (b.manualAnchor && !dn ? '<span class="tg bg-indigo-100 text-indigo-900 border border-indigo-300">✍️ Manual Time</span>' : '') +
                (b.cardType === 'SOFT_ANCHOR' && !b.manualAnchor && !dn ? '<span class="tg bg-emerald-50 text-emerald-900 border border-emerald-200">⚓ Soft Anchor' + (b.pulledEarlyMin ? ' (-' + b.pulledEarlyMin + 'm)' : '') + '</span>' : '') +
                (b.cardType === 'BUFFER_BREAK' && !dn ? '<span class="tg bg-sky-100 text-sky-900 border border-sky-200">' + (b.compressed ? '☕ Shrunk (' + b.dur + 'm)' : '☕ Buffer (min 5m)') + '</span>' : '') +
                (b.splitPart ? '<span class="tg bg-violet-100 text-violet-900 border border-violet-300">✂️ Part ' + esc(b.splitPart) + '</span>' : '') +
                (b.isRecurring ? '<span class="tg bg-slate-100 text-slate-800 border border-slate-300">🔁 ' + (b.repeat === 'daily' ? 'Daily' : 'Weekly') + '</span>' : '') +
                (b.isFinalCard ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">🙏 Final Day Anchor</span>' : '') +
                (dn ? '<span class="tg bg-emerald-100 text-emerald-800">✓ Completed' + (b.freedMin > 0 ? ' (+' + b.freedMin + 'm freed)' : '') + '</span>' : '') +
              '</div><div class="text-sm font-bold mt-0.5 ' + (dn ? 'line-through text-slate-400' : '') + '">' + esc(b.title) + '</div><div class="text-xs text-slate-500">' + esc(b.detail) + '</div></div></div>' +
            '<div class="flex flex-wrap items-center justify-end gap-1 self-end sm:self-center sm:max-w-[60%]">' +
              (b.isUserCard && (b.kind === 'appt' || b.kind === 'task') && !dn ? '<button type="button" data-act="v227-edit-card" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !border-indigo-300 !text-indigo-900">' + (TELC.icon ? TELC.icon('edit') : '✏️') + '<span>Edit</span></button>' : '') +
              (!b.isProtectedSanctuary ? '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] ' + (editOpen ? '!bg-indigo-600 !text-white' : '') + '">' + (TELC.icon ? TELC.icon('clock') : '🕒') + '<span>Time</span></button>' : '') +
              /* __V221_MULTI_LINKS__ */ ((b.links && b.links.length) ? b.links : (b.jTab && b.jTab !== 'command' ? [{ tab:b.jTab, sub:b.jSub||'', lbl:b.jLbl, uid:b.targetUnitId||'' }] : [])).map(function (lk) { return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700 !border-indigo-200 hover:!bg-indigo-50">' + esc(lk.lbl) + '</button>'; }).join('') +
              (!isDoneList && b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="move-block" data-idx="' + idx + '" data-dir="-1" class="bg !px-2 !py-1" title="Shuffle earlier">&uarr;</button><button type="button" data-act="move-block" data-idx="' + idx + '" data-dir="1" class="bg !px-2 !py-1" title="Shuffle later">&darr;</button>' : '') +
              '<button type="button" data-act="start-timer" data-dur="' + b.dur + '" data-lbl="' + esc(b.title) + '" class="bd !py-1.5 !px-2.5">' + (TELC.icon ? TELC.icon('play') : '▶') + '<span>' + b.dur + 'm</span></button>' +
              (b.isRecurring && !dn ? '<button type="button" data-act="v227-skip-occ" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-amber-900" title="Skip today only">' + (TELC.icon ? TELC.icon('skip') : '⏭️') + '<span>Today</span></button>' : '') +
              (b.isBonus ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-rose-700" title="' + (b.isRecurring ? 'Delete entire recurring series' : 'Delete card') + '">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' : '') +
            '</div></div>' +
          (!dn && !b.isProtectedSanctuary && !b.isFinalCard ? '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-100">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              (b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="v238-start-now-open" data-bid="' + esc(b.id) + '" class="bg !border-indigo-300 !text-indigo-900 !py-0.5 !px-2.5 !text-[10px] font-extrabold">⏩ Start Now ▾</button>' : '') +
              (!(b.isUserCard && b.kind === 'appt') ? '<button type="button" data-act="sched-pin" data-bid="' + esc(b.id) + '" class="' + (b.userPinned ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[10px] font-extrabold">' + ((TELC.icon ? TELC.icon('pin') : '📌') + '<span>' + (b.userPinned ? 'Pinned (Unpin)' : 'Pin Hard Anchor') + '</span>') + '</button>' : '') +
              scaleRow + '</div>' +
            '<button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">' + ((TELC.icon ? TELC.icon('skip') : '⏭️') + '<span>' + (b.isRecurring ? 'Skip Today' : 'Skip') + '</span>') + '</button></div>' : '') +
          editDrawer + '</div>';
      };

      var deferredTray = !defList.length ? '' :
        '<div id="v221-deferred-tray" class="cd !p-3 !border-amber-400 bg-amber-50/75 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs"><div><span class="tg bg-amber-400 text-slate-950 font-black mr-1.5">🔄 ROLLOVER &amp; OVERRUN (' + defList.length + ')</span><strong>Catch back anytime</strong> — tap <strong>⚡ Do Now (Ignore Anchors)</strong> to run immediately in any free pocket, or auto-rescue when time opens before ' + esc(meta.studyCutoffHm) + '.</div></div>' +
          '<div class="space-y-1.5">' + defList.map(function (b) {
            var reasonTxt = b.rolloverSource || b.overrunReason || '';
            return '<div class="sc !bg-white flex flex-wrap items-center justify-between gap-2 text-xs" data-bid="' + esc(b.id) + '">' +
              '<div class="min-w-0"><strong>' + esc(b.title) + '</strong> <span class="text-slate-500">(' + b.dur + 'm • Priority ' + (b.priority||4) + ')</span>' + (reasonTxt ? '<div class="text-[11px] text-amber-900 font-semibold">' + esc(reasonTxt) + '</div>' : '') + '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="v2434-rollover-donow" data-bid="' + esc(b.id) + '" class="ba !py-1 !px-2.5 !text-[11px] font-extrabold" title="Move to NOW and ignore all soft anchors &amp; cutoffs (asks confirmation only if a Hard Anchor is active)">⚡ Do Now (Ignore Anchors)</button>' +
                '<button type="button" data-act="v221-defer-restore" data-bid="' + esc(b.id) + '" class="bg !border-amber-300 !text-amber-950 !py-1 !px-2.5 !text-[11px]">⚡ Compress &amp; Fit</button>' +
                '<button type="button" data-act="v221-defer-tomorrow" data-bid="' + esc(b.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">📅 Roll to Next Day</button>' +
                '<button type="button" data-act="v2434-rollover-skiptoday" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">⏭️ Skip Today</button>' +
                (b.isUserCard ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700" title="Delete custom card">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' : '') +
              '</div></div>';
          }).join('') + '</div></div>';

      var activeHtml = '', eveHeaderShown = false;
      if (shufOn && TELC.DaySolver && typeof TELC.DaySolver.renderShuffleList === 'function') {
        activeHtml += TELC.DaySolver.renderShuffleList(d, sch);
      } else {
        activeHtml +=
          '<div class="flex items-center justify-between gap-2 px-1 pt-0.5 text-xs">' +
            '<span class="font-extrabold text-slate-800 truncate">📋 ' +
              (isPhone
                ? ('Today\u2019s Schedule (' + activeList.length + ')')
                : ('Today\u2019s Schedule (' + activeList.length + ' Remaining \u2022 Protected Wall ' + esc(meta.studyCutoffHm) + ')')) +
            '</span>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              (!meta.isToday ? '<button type="button" data-act="v233-jump-today-now" class="bg sf-slim-toggle !px-2.5" title="Jump back to Today">🎯 Today</button>' : '') +
              '<button type="button" data-act="v235-tog-shuffle" class="bg sf-slim-act !px-2.5 !border-indigo-300 !text-indigo-900" title="Reorder movable schedule cards">🔀 ' + (isPhone ? 'Shuffle' : 'Shuffle Order') + '</button>' +
            '</div>' +
          '</div>';
      }
      activeList.forEach(function (b, idx) {
        if (b.zone === 'eve' && !eveHeaderShown) {
          eveHeaderShown = true;
          activeHtml += deferredTray + '<div class="px-3 py-1.5 rounded-xl bg-teal-950 text-teal-100 text-[11px] font-extrabold flex flex-wrap items-center justify-between gap-2"><span>🏡 EVENING FAMILY &amp; FAITH SANCTUARY</span><span class="text-teal-300">20:00 Devo &bull; Kindle &bull; Prayer</span></div>';
        }
        if (shufOn && !b.zone) return;
        activeHtml += renderCard(b, idx, false);
      });
      if (!eveHeaderShown) activeHtml += deferredTray;

      var skippedHtml = skipList.map(function (b) {
        return '<div class="sched-card is-skipped cd !py-2 !px-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2 min-w-0"><span class="tg bg-slate-200 text-slate-600">' + (b.kindleAutoTrimmed ? '🌙 Auto-Trimmed for Sleep' : '⏭️ Skipped Today') + '</span><span class="text-xs font-bold text-slate-500 line-through truncate">' + esc(b.title) + '</span></div><button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700">↺ Restore (' + b.baseDur + 'm)</button></div>';
      }).join('');

      var showCompCards = isPhone ? Boolean(v235CmdUi.compOpen) : (st.v21CompletedExpanded !== false);
      var compToggleAct = isPhone ? 'v235-tog-phone-comp' : 'v21-tog-completed';
      var compDrawer = (isPhone && !compList.length) ? '' :
        '<section id="v21-completed-bar" class="cd ' + (isPhone ? '!py-2 !px-3' : '!p-3') + ' !border-emerald-300 bg-emerald-50/35 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="tg bg-emerald-600 text-white">✅ Completed</span><span class="text-xs font-extrabold text-slate-900">' + (compList.length ? (compList.length + ' finished today') : 'No completed tasks yet today') + '</span></div>' +
          (compList.length ? '<button type="button" data-act="' + compToggleAct + '" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' + (showCompCards ? '▲ Hide' : '▼ Show (' + compList.length + ')') + '</button>' : '') + '</div>' +
          (compList.length && showCompCards ? '<div id="v21-completed-list" class="space-y-1.5">' + compList.map(function (b, i) { return renderCard(b, i, true); }).join('') + '</div>' : '') + '</section>';

      var habitDefs = [
        ['faith', '✝️', '✝️ ' + (st.bibleTranslation||'ESV') + ' Devotional'],
        ['study', '🎓', '🎓 German Sprint'],
        ['fitness', '💪', '💪 Exercise'],
        ['family', '👨‍👩‍👦‍👦', '👨‍👩‍👦‍👦 Wife & Boys'],
        ['sleep', '🙏', '🙏 Eve Prayer & Sleep (' + (cfg.bedTime||'22:15') + ')']
      ];
      var topOverviewHtml = '';
      if (isPhone) {
        var useIconPills = (st.phoneHabitDisplay === 'icons');
        var iconHabitRow = '<div class="grid grid-cols-5 gap-1 pt-1">' + habitDefs.map(function (p) {
          var on = !!hab[p[0]];
          return '<button type="button" data-act="toggle-habit" data-hk="' + p[0] + '" title="' + esc(p[2]) + '" class="py-1.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-0.5 ' + (on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-700') + '"><span>' + p[1] + '</span><span class="text-[10px]">' + (on ? '✓' : '') + '</span></button>';
        }).join('') + '</div>';

        topOverviewHtml = '<section class="cd !p-2.5 space-y-2">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<div class="flex flex-wrap items-center gap-1 min-w-0">' +
              '<span class="tg bg-indigo-100 text-indigo-800">' + esc(d.label + ' • ' + d.shortDate) + '</span>' +
              '<span class="tg bg-emerald-100 text-emerald-900">✓ ' + compList.length + '/' + meta.activeCount + '</span>' +
              (sch.split.total > 0 ? '<span class="tg bg-slate-100 text-slate-700">' + sch.split.total + 'm DE</span>' : '') +
              (actCorrs ? '<button type="button" data-act="v2381-open-redrill" class="tg bg-rose-100 text-rose-900 border border-rose-300" title="Auto-Start 10-Item Vault Re-Drill">🔧 ' + actCorrs + '</button>' : '') +
            '</div>' +
            '<button type="button" data-act="v235-tog-cmd-brief" class="' + (v235CmdUi.briefOpen ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px] font-extrabold shrink-0">' + (v235CmdUi.briefOpen ? '▲ Hide' : '▾ Habits &amp; Faith') + '</button>' +
          '</div>' +
          (useIconPills ? iconHabitRow : '') +
          (!v235CmdUi.briefOpen ? '' :
            '<div class="pt-2 border-t border-slate-200/80 space-y-2.5 text-xs">' +
              '<div><div class="font-extrabold text-slate-900">' + esc(d.note) + '</div>' +
                '<div class="text-[11px] text-slate-500">Split: ' + sch.split.out + 'm Out &bull; ' + sch.split.rep + 'm Teacher/Repair &bull; ' + sch.split.inp + 'm Vocab</div></div>' +
              (!useIconPills ? '<div class="flex flex-wrap gap-1.5">' + habitDefs.map(function (p) {
                var on = !!hab[p[0]];
                return '<button type="button" data-act="toggle-habit" data-hk="' + p[0] + '" class="px-2.5 py-1 rounded-xl border text-[11px] font-bold ' + (on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">' + (on ? '✓ ' : '○ ') + esc(p[2]) + '</button>';
              }).join('') + '</div>' : '') +
              (function () {
                var BP = TELC.BiblePlans, mS = BP ? BP.resolveSlot(d, 'morning') : null, fS = BP ? BP.resolveSlot(d, 'family') : null, eS = BP ? BP.resolveSlot(d, 'evening') : null;
                var line1 = mS ? ('☀️ ' + mS.scripture + ' (' + (st.bibleTranslation||'ESV') + ')') : (d.scripture + ' (' + (st.bibleTranslation||'ESV') + ')');
                var line2 = (fS && eS) ? ('👨‍👩‍👦‍👦 20:00 ' + fS.scripture + ' • 🌙 ' + eS.scripture) : d.devoTheme;
                return '<div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-2">' +
                  '<div class="min-w-0"><div class="text-[10px] font-extrabold uppercase text-amber-900 truncate">' + esc(line1) + '</div><div class="text-[11px] text-slate-700 truncate">' + esc(line2) + '</div></div>' +
                  '<button type="button" data-act="nav" data-tab="faith" class="ba !py-1 !px-2.5 !text-[11px] shrink-0">Faith &rarr;</button>' +
                '</div>';
              })() +
            '</div>') +
        '</section>';
      } else {
        /* __V2381_MP1_CLEAN_CMD_TOP__ */
        topOverviewHtml =
          '<section class="grid grid-cols-1 lg:grid-cols-3 gap-3.5"><div class="lg:col-span-2 cd flex flex-col justify-between gap-3"><div><div class="flex flex-wrap gap-1.5"><span class="tg bg-indigo-100 text-indigo-800">' + esc(d.label + ' • ' + d.shortDate) + '</span>' +
            (d.isHoliday ? '<span class="tg bg-emerald-100 text-emerald-800">🎄 ' + esc(d.holidayName) + '</span>' : '') + (meta.isSunday ? '<span class="tg bg-amber-100 text-amber-900">⛪ Lord&rsquo;s Day</span>' : '') + (d.isMock ? '<span class="tg bg-rose-100 text-rose-800">🎯 ' + esc(d.mockLabel) + '</span>' : '') +
            '</div><h2 class="text-lg font-extrabold mt-1">' + esc(d.note) + '</h2><p class="text-xs text-slate-500">Integrated Pre-Dinner Budget: ' + sch.split.out + 'm Output &bull; ' + sch.split.rep + 'm AI Teacher/Repair &bull; ' + sch.split.inp + 'm Vocab (' + sch.split.total + 'm active)</p></div>' +
            '<div class="flex flex-wrap gap-1.5">' + habitDefs.map(function (p) { var on = !!hab[p[0]]; return '<button type="button" data-act="toggle-habit" data-hk="' + p[0] + '" class="px-3 py-1.5 rounded-xl border text-xs font-bold ' + (on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">' + (on ? '✓ ' : '○ ') + esc(p[2]) + '</button>'; }).join('') + '</div></div>' +
            (function () {
              var BP = TELC.BiblePlans, mS = BP ? BP.resolveSlot(d, 'morning') : null, fS = BP ? BP.resolveSlot(d, 'family') : null, eS = BP ? BP.resolveSlot(d, 'evening') : null;
              var trCode = st.bibleTranslation || 'ESV';
              var subSlots = (fS && eS)
                ? '<div class="text-[11px] text-slate-700 mt-1.5 space-y-0.5"><div><strong>👨‍👩‍👦‍👦 20:00 Family:</strong> ' + esc(fS.scripture) + '</div><div><strong>🌙 Evening:</strong> ' + esc(eS.scripture) + '</div></div>'
                : ('<p class="text-xs text-slate-700 mt-1">' + esc(d.devoTheme) + '</p>');
              return '<div class="cd bg-gradient-to-br from-amber-50 via-white to-indigo-50 !border-amber-200 flex flex-col justify-between"><div><div class="text-[11px] font-extrabold uppercase text-amber-800">Today&rsquo;s 3-Slot ' + esc(trCode) + ' &amp; Family Faith</div><div class="text-sm font-extrabold mt-0.5">☀️ ' + esc(mS ? mS.scripture : d.scripture) + ' (' + esc(trCode) + ')</div>' + subSlots + '</div><div class="pt-2 mt-2 border-t border-amber-200/60 flex justify-between text-xs"><span class="font-bold text-slate-600">Done: ' + compList.length + '/' + meta.activeCount + '</span><button type="button" data-act="nav" data-tab="faith" class="font-extrabold text-amber-900 hover:underline">Morning + 20:00 + Eve Faith &rarr;</button></div></div></section>';
            })();
      }

      return renderTimerBanner() + lateBanner + topOverviewHtml +
        (function () {
          var isPostExNow = getTodayId() > (st.examDate || '2027-01-16');
          var rawF = st.dayPresetFilter || 'auto';
          var pFilt = rawF === 'auto' ? (isPostExNow ? 'work' : 'all') : rawF;
          var workKeys = ['work_std', 'work_commute', 'work_trip'].filter(function (k) { return Boolean(pMap[k]); });
          var sabKeys = ['standard', 'holiday', 'sunday', 'disrupted', 'allin'].filter(function (k) { return Boolean(pMap[k]); });
          var custList = (st.customDayPresets || []).filter(function (cp) { return cp && !cp.deleted; });
          var custWork = custList.filter(function (cp) { return cp.cat === 'work'; });
          var custSab = custList.filter(function (cp) { return cp.cat !== 'work'; });
          var workCnt = workKeys.length + custWork.length, sabCnt = sabKeys.length + custSab.length, allCnt = workCnt + sabCnt;
          var settingsOpen = Boolean(st.myDaySettingsOpen || showFineTune);

          var shelfItems = [];
          if (pFilt === 'all' || pFilt === 'work') {
            workKeys.forEach(function (k) { shelfItems.push({ kind:'builtin', key:k, obj:pMap[k] }); });
            custWork.forEach(function (cp) { shelfItems.push({ kind:'custom', key:cp.id, obj:cp }); });
          }
          if (pFilt === 'all' || pFilt === 'sab') {
            if (pFilt === 'sab') custSab.forEach(function (cp) { shelfItems.push({ kind:'custom', key:cp.id, obj:cp }); });
            sabKeys.forEach(function (k) { shelfItems.push({ kind:'builtin', key:k, obj:pMap[k] }); });
            if (pFilt === 'all') custSab.forEach(function (cp) { shelfItems.push({ kind:'custom', key:cp.id, obj:cp }); });
          }

          var renderPresetCard = function (item) {
            var p = item.obj, on = (cfg.id === item.key) || (cfg.id === 'custom' && p.workMode && cfg.workMode === p.workMode && item.kind === 'builtin' && p.workMode !== 'none');
            var activeExact = (cfg.id === item.key);
            var cls = activeExact ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : (on ? 'border-indigo-400 bg-indigo-50/40' : 'border-slate-200 bg-white');
            if (item.kind === 'custom') {
              return '<div class="p-2.5 rounded-xl border flex flex-col justify-between ' + cls + '">' +
                '<div class="flex items-start justify-between gap-1.5">' +
                  '<button type="button" data-act="apply-preset" data-preset="' + esc(item.key) + '" class="text-left flex-1 min-w-0">' +
                    '<div class="text-xs font-extrabold flex flex-wrap items-center gap-1"><span>' + esc(p.name) + '</span>' + (activeExact ? '<span class="tg bg-indigo-600 text-white">Active</span>' : '') + '</div>' +
                    '<div class="text-[11px] text-slate-500 mt-0.5 line-clamp-2">' + esc(p.desc || 'Custom Scenario') + '</div>' +
                  '</button>' +
                  '<button type="button" data-act="v234-del-custom-preset" data-preset="' + esc(item.key) + '" class="px-1.5 py-0.5 rounded-lg border border-transparent hover:border-rose-200 hover:bg-rose-50 text-[11px] text-rose-700 shrink-0" title="Delete Custom Scenario">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' +
                '</div></div>';
            }
            return '<button type="button" data-act="apply-preset" data-preset="' + esc(item.key) + '" class="text-left p-2.5 rounded-xl border ' + cls + '">' +
              '<div class="text-xs font-extrabold flex justify-between gap-1"><span>' + esc(p.name) + '</span>' + (activeExact ? '<span class="tg bg-indigo-600 text-white shrink-0">Active</span>' : (on ? '<span class="tg bg-indigo-100 text-indigo-800 shrink-0">Edited</span>' : '')) + '</div>' +
              '<div class="text-[11px] text-slate-500 mt-0.5 line-clamp-2">' + esc(p.desc) + '</div></button>';
          };

          var qaHtml = (TELC.DaySolver && TELC.DaySolver.renderQuickAddDrawer) ? TELC.DaySolver.renderQuickAddDrawer() : '';
          var hasDrawer = Boolean(qaHtml);
          var miniDriftBadge = !meta.firstPending ? '<span class="tg bg-emerald-100 text-emerald-900">✓ Done</span>'
            : ((meta.preDinnerFreeMin || 0) >= 20 ? '<span class="tg bg-emerald-100 text-emerald-900">🟢 +' + meta.preDinnerFreeMin + 'm</span>'
            : (meta.isToday && meta.driftMin > 10 ? '<span class="tg bg-amber-100 text-amber-950">⏳ +' + meta.driftMin + 'm</span>'
            : '<span class="tg bg-indigo-100 text-indigo-800">✓ ' + esc(meta.firstPending.startHm) + '</span>'));

          var schedActionsRow =
            '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg !py-1 !px-2.5 !text-[11px] !border-sky-300 !text-sky-950">' + (TELC.icon ? TELC.icon('coffee') : '☕') + '<span>+ Add Break</span></button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br !py-1 !px-2.5 !text-[11px]">' + (TELC.icon ? TELC.icon('plusCal') : '📅') + '<span>+ Add Appointment</span></button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp !py-1 !px-2.5 !text-[11px]">' + (TELC.icon ? TELC.icon('plusChk') : '✅') + '<span>+ Add Task</span></button>' +
            '<span class="text-slate-300 mx-0.5">|</span>' +
            '<button type="button" data-act="v234-add-teacher-task" class="ba !py-1 !px-2.5 !text-[11px]" title="AI Teacher inspects your open window, due Anki cards, SB Signals &amp; Vault to pick the ideal duration and focus">👩‍🏫 + Teacher Task</button>';

          var activeCustPreset = custList.filter(function (cp) { return cp.id === cfg.id; })[0] || null;
          var activePresetObj = pMap[cfg.id] || activeCustPreset || null;
          var activeArchTitle = cfg.id === 'custom'
            ? ('✍️ Custom Edited (' + (cfg.wakeTime || '06:00') + '–' + (cfg.bedTime || '22:15') + ')')
            : (activePresetObj ? activePresetObj.name : 'Standard Full-Time Sprint');
          var activeArchHours = (cfg.wakeTime || '06:30') + '–' + (cfg.bedTime || '22:15');
          var archExpanded = Boolean(v235CmdUi.archOpen);

          var archSection = '';
          if (isPhone) {
            archSection = !archExpanded
              ? '<section class="cd !py-2 !px-2.5 space-y-2">' +
                  '<div class="flex items-center justify-between gap-1.5 text-xs">' +
                    '<button type="button" data-act="v238-tog-arch" class="flex items-center gap-1.5 min-w-0 flex-1 text-left" title="Expand Day Architecture &amp; Rhythm">' +
                      '<span class="shrink-0">🏗️</span>' +
                      '<span class="font-extrabold text-slate-900 truncate">' + esc(activeArchTitle) + '</span>' +
                    '</button>' +
                    '<div class="flex items-center gap-1 shrink-0">' +
                      '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' sf-slim-act !px-2">' + (settingsOpen ? '▲ Day' : '⚙️ Day') + '</button>' +
                      '<button type="button" data-act="v238-tog-arch" class="bg sf-slim-act !px-2">▾ Mode</button>' +
                    '</div>' +
                  '</div>' +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>'
              : '<section class="cd !p-2.5 space-y-2">' +
                  '<div class="flex items-center justify-between gap-1.5 text-[11px]">' +
                    '<span class="font-extrabold text-slate-700">🏗️ Adaptive Day Architecture</span>' +
                    '<button type="button" data-act="v238-tog-arch" class="bg sf-slim-toggle">▲ Minimise</button>' +
                  '</div>' +
                  '<div class="flex items-center gap-1.5">' +
                    '<select data-v235-preset-sel="1" aria-label="Select Day Scenario" class="sl v235-mob-sel flex-1 min-w-0">' +
                      (cfg.id === 'custom' ? '<option value="__custom__" selected>✍️ Custom Edited (' + esc((cfg.wakeTime||'06:00') + '–' + (cfg.bedTime||'22:15')) + ')</option>' : '') +
                      '<optgroup label="💼 Work &amp; Travel">' +
                        workKeys.map(function (k) { return '<option value="' + esc(k) + '" ' + (cfg.id === k ? 'selected' : '') + '>' + esc(pMap[k].name) + '</option>'; }).join('') +
                      '</optgroup>' +
                      '<optgroup label="🎓 Sabbatical &amp; Family">' +
                        sabKeys.map(function (k) { return '<option value="' + esc(k) + '" ' + (cfg.id === k ? 'selected' : '') + '>' + esc(pMap[k].name) + '</option>'; }).join('') +
                      '</optgroup>' +
                      (custList.length ? '<optgroup label="⭐ Custom Scenarios">' +
                        custList.map(function (cp) { return '<option value="' + esc(cp.id) + '" ' + (cfg.id === cp.id ? 'selected' : '') + '>' + esc(cp.name) + '</option>'; }).join('') +
                      '</optgroup>' : '') +
                    '</select>' +
                    '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' !py-2 !px-2.5 !text-xs shrink-0">' + (settingsOpen ? '▲ Day' : '⚙️ Day') + '</button>' +
                    '<button type="button" data-act="v235-tog-cmd-rhythm" class="' + (v235CmdUi.rhythmOpen ? 'bd' : 'bg') + ' !py-2 !px-2 !text-xs shrink-0" title="Boys, Kindle, Exercise Anchor &amp; Clean Slate">▾</button>' +
                  '</div>' +
                  (v235CmdUi.rhythmOpen ? '<div class="space-y-2">' + rhythmPills +
                    '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-100">' +
                      (activeCustPreset ? '<button type="button" data-act="v234-del-custom-preset" data-preset="' + esc(activeCustPreset.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700">🗑️ Delete "' + esc(activeCustPreset.name) + '"</button>' : '<span class="text-[11px] text-slate-400">Day Rhythm &amp; Reset</span>') +
                      '<button type="button" data-act="reset-order" class="bg !py-1 !px-2.5 !text-[11px]">↺ Clean Slate</button>' +
                    '</div></div>' : '') +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>';
          } else {
            archSection = !archExpanded
              ? '<section class="cd !py-2.5 !px-3.5 space-y-2.5">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
                    '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
                      '<span class="font-extrabold text-slate-900">🏗️ Day Architecture:</span>' +
                      '<button type="button" data-act="v238-tog-arch" class="tg bg-indigo-100 text-indigo-900 border border-indigo-200 !text-xs !py-0.5 !px-2.5 cursor-pointer hover:bg-indigo-200" title="Click to switch Day Architecture preset">' +
                        esc(activeArchTitle) + ' &bull; ' + esc(activeArchHours) +
                      '</button>' +
                      '<span class="text-[11px] text-slate-500 font-semibold">' +
                        (st.exProtected ? ('⚓ Ex ' + esc(cfg.exerciseTime || '15:30')) : '🔓 Ex Float') +
                        (meta.kindleEveOn ? (' &bull; 📖 Kindle ' + meta.kindleEveMin + 'm') : '') +
                        (meta.postLunchOn ? (' &bull; 👦 Boys ' + meta.postLunchMin + 'm') : '') +
                      '</span>' +
                    '</div>' +
                    '<div class="flex items-center gap-1.5 shrink-0">' +
                      '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' !py-1 !px-2.5 !text-xs">' + (settingsOpen ? '▲ Hide Day Settings' : '⚙️ My Day Settings') + '</button>' +
                      '<button type="button" data-act="reset-order" class="bg !py-1 !px-2.5 !text-xs">↺ Clean Slate</button>' +
                      '<button type="button" data-act="v238-tog-arch" class="bg !py-1 !px-2.5 !text-xs font-extrabold">▾ Change Mode</button>' +
                    '</div>' +
                  '</div>' +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>'
              : '<section class="cd space-y-2.5">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2">' +
                    '<div class="flex flex-wrap items-center gap-2 text-xs">' +
                      '<strong class="text-sm text-slate-900">🏗️ Adaptive Day Architecture</strong>' +
                      '<div class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 gap-0.5 m-rail">' +
                        [['all', 'All (' + allCnt + ')'], ['work', '💼 Work & Travel (' + workCnt + ')'], ['sab', '🎓 Sabbatical & Family (' + sabCnt + ')']].map(function (fp) {
                          var onF = (pFilt === fp[0]);
                          return '<button type="button" data-act="v234-preset-filt" data-filt="' + fp[0] + '" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ' + (onF ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white') + '">' + esc(fp[1]) + '</button>';
                        }).join('') +
                      '</div>' +
                    '</div>' +
                    '<div class="flex gap-1.5">' +
                      '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' !py-1.5 !px-3">' + (settingsOpen ? '▲ Hide My Day Settings' : '⚙️ My Day Settings') + '</button>' +
                      '<button type="button" data-act="reset-order" class="bg">↺ Clean Slate</button>' +
                      '<button type="button" data-act="v238-tog-arch" class="bg !py-1.5 !px-2.5 font-extrabold">▲ Minimise</button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' + shelfItems.map(renderPresetCard).join('') + '</div>' +
                  rhythmPills +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>';
          }

          var stickyFlowSection =
            '<div id="v234-flow-sentinel" class="h-px w-full -mb-px pointer-events-none" aria-hidden="true"></div>' +
            '<section id="v234-sticky-flow" class="v234-flow-bar cd !p-3 space-y-2 ' +
              (v234FlowWasStuck ? 'is-stuck ' : '') +
              (st.stickyFlowExpanded ? 'is-phone-expanded ' : '') +
              (v234DesktopMini ? 'is-mini-forced ' : '') +
              (hasDrawer ? 'has-open-drawer ' : '') +
              (meta.spillMin > 0 ? '!border-rose-300 bg-rose-50/30' : '!border-slate-200') + '">' +
              /* Mobile / Collapsed Single-Row Sticky Mini-Pill (Mode C) */
              '<div class="v234-flow-mini">' +
                '<div class="flex items-center gap-1.5 min-w-0 shrink-0">' +
                  '<span id="sched-live-clock-mini" class="font-mono text-xs font-extrabold text-slate-900">⏱️ ' + m2hm(getNowMin()) + '</span>' +
                  miniDriftBadge +
                '</div>' +
                '<div class="flex items-center gap-1 shrink-0">' +
                  '<button type="button" data-act="v233-jump-today-now" class="bp !py-1 !px-2 !text-[11px]" title="Scroll to current time slot">🎯</button>' +
                  '<button type="button" data-act="sched-catch-back" class="ba !py-1 !px-2 !text-[11px]" title="Compress breaks &amp; fit before Dinner">⚡</button>' +
                  '<button type="button" data-act="v235-tog-shuffle" class="' + (shufOn ? 'bp !bg-amber-500 !text-slate-950' : 'bg') + ' !py-1 !px-2 !text-[11px] font-extrabold" title="Touch Drag-and-Drop Shuffle Mode">🔀</button>' +
                  '<button type="button" data-act="v234-tog-sticky-exp" class="bd !py-1 !px-2 !text-[11px]">▼ +Act</button>' +
                '</div>' +
              '</div>' +
              /* Full / Desktop Auto-Compact Flow & Reordered Schedule Actions (Mode A) */
              '<div class="v234-flow-full space-y-2">' +
                '<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2">' +
                  '<div class="space-y-1">' +
                    '<div class="flex flex-wrap items-center gap-1.5">' +
                      '<span class="text-xs font-extrabold text-slate-900">⏱️ Zero-Pin Flow &amp; Pre-Dinner Catch Back</span>' +
                      '<span id="sched-live-clock" class="font-mono text-[11px] font-bold text-slate-500">(' + m2hm(getNowMin()) + ')</span>' +
                      driftBadge + spillBadge +
                    '</div>' +
                    '<p class="v234-flow-sub text-[11px] text-slate-500">Shifting &amp; Catch Back move your flow cursor <strong>without pinning cards</strong>. Meals hold Soft Anchors (⚓); active study stops by Dinner.</p>' +
                  '</div>' +
                  '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
                    '<button type="button" data-act="v233-jump-today-now" class="bp !py-1 !px-2.5 !text-[11px]" title="Jump to Today and scroll straight to the current time slot">🎯 ' + (meta.isToday ? 'NOW' : 'Today &amp; NOW') + '</button>' +
                    '<button type="button" data-act="sched-resume-now" class="bg !border-indigo-300 !text-indigo-800 !font-extrabold !py-1 !px-2.5 !text-[11px]">⏩ Resume</button>' +
                    '<button type="button" data-act="sched-catch-back" class="ba !py-1 !px-2.5 !text-[11px]">⚡ Catch Back (' + esc(meta.studyCutoffHm) + ')</button>' +
                    '<button type="button" data-act="v235-tog-shuffle" class="' + (shufOn ? 'bp' : 'bg !border-indigo-300 !text-indigo-900') + ' !py-1 !px-2.5 !text-[11px] font-extrabold" title="Reorder cards via drag-and-drop">🔀 ' + (shufOn ? 'Done' : 'Shuffle') + '</button>' +
                    '<label class="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-white border border-slate-200 rounded-xl px-2 py-1"><span>Gap</span><select data-sched-gap="1" class="bg-transparent font-extrabold text-slate-900">' + [0,5,10,15].map(function (g) { return '<option value="' + g + '" ' + (meta.gapMin === g ? 'selected' : '') + '>' + g + 'm</option>'; }).join('') + '</select></label>' +
                    (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg !py-1 !px-2 !text-[11px] !text-rose-700 !border-rose-200">↺ Reset Times</button>' : '') +
                    '<button type="button" data-act="v234-tog-sticky-exp" class="v234-only-when-stuck bg !py-1 !px-2 !text-[11px]" title="Condense into single-row Sticky Mini-Pill">▲ Mini</button>' +
                  '</div>' +
                '</div>' +
                '<div class="v234-flow-actions-row flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70">' +
                  '<span class="text-[10px] font-extrabold uppercase text-slate-500 mr-1">+ Schedule Actions:</span>' +
                  schedActionsRow +
                '</div>' +
                qaHtml +
              '</div>' +
            '</section>';

          var freeWinBanner = '';

          return archSection + stickyFlowSection + compDrawer + freeWinBanner + '<section class="space-y-2">' + activeHtml + skippedHtml + '</section>';
        })();
    };

    /* ---------------- TAB 2: FAITH (ESV Study, Journal & Q&A) ---------------- */
    /* __V221_FAITH_HUB__ */
    /* __V224_FAITH_VIEW_DEDUPE__ */
    var _hiQaNorm = '';
    function normFaithQ(q) {
      return String(q || '').toLowerCase()
        .replace(/^which\s+(?:esv|niv|csb|nkjv|nrsvue|nasb)\s+cross-references/, 'which cross-references')
        .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function getCleanFaithQA(dayId) {
      var raw = (TELC.state.faithQA && TELC.state.faithQA[dayId]) || [], seen = {}, out = [];
      raw.forEach(function (it) {
        if (!it || !it.q) return;
        var k = normFaithQ(it.q); if (!k) return;
        if (!seen[k]) { seen[k] = it; out.push(it); }
        else if (!seen[k].ai && it.ai) { Object.assign(seen[k], it); }
      });
      if (out.length !== raw.length && TELC.state.faithQA) TELC.state.faithQA[dayId] = out;
      return out;
    }
    TELC.scrollToFaithSection = function (secId) {
      var targetId = secId || 'faith-sec-morning';
      if (targetId === 'top' || targetId === 'faith-sec-morning') {
        var mEl = document.getElementById('faith-sec-morning');
        if (!secId || targetId === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        if (mEl) {
          var hdr0 = document.querySelector('header.sticky'), off0 = (hdr0 ? hdr0.offsetHeight : 96) + 12;
          window.scrollTo({ top: Math.max(0, mEl.getBoundingClientRect().top + window.pageYOffset - off0), behavior: 'smooth' });
          return;
        }
      }
      var el = document.getElementById(targetId);
      if (!el) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var hdr = document.querySelector('header.sticky'), off = (hdr ? hdr.offsetHeight : 96) + 12;
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - off), behavior: 'smooth' });
      el.classList.add('ring-2', 'ring-amber-400');
      setTimeout(function () { el.classList.remove('ring-2', 'ring-amber-400'); }, 1800);
    };

    /* __V236_MP2_SOAP_TTS_MULTISLOT__ */
    TELC.views.faith = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d);
      var BR = TELC.BibleReader, BP = TELC.BiblePlans;
      if (BR && BR.syncDay) BR.syncDay(d);
      var tr = (BR && BR.getTr) ? BR.getTr() : (st.bibleTranslation || 'ESV');

      var mRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'morning') : { scripture: d.scripture, title: d.devoTheme, theme: d.esvSum, totalDays: 0, planId: 'plan_default_sprint' };
      var fRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'family')  : { scripture: d.scripture, title: d.devoTheme, theme: d.devoTheme, totalDays: 0, planId: 'plan_default_sprint' };
      var eRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'evening') : { scripture: d.scripture, title: d.devoTheme, theme: d.devoTheme, totalDays: 0, planId: 'plan_default_sprint' };
      var isDefaultMorning = (mRes.planId === 'plan_default_sprint');

      var chips = [
        'What is the historical & literary context of ' + mRes.scripture + '?',
        'Which ' + tr + ' cross-references deepen ' + mRes.scripture + '?',
        'How can I live out ' + mRes.scripture + ' today with my wife, Juandré (12), Divan (8) & baby Daniel (5m)?',
        'How does ' + mRes.scripture + ' guard my mind with steadfast peace in work & German study?'
      ];

      var bDone = (st.dayBlocksDone && st.dayBlocksDone[d.id]) || {};
      var doneMorn = Boolean((st.dayHabits[d.id] && st.dayHabits[d.id].faith) || bDone.faith);
      var doneFam = Boolean(bDone.faith_fam_devo), doneEve = Boolean(bDone.faith_eve_devo || (st.dayHabits[d.id] && st.dayHabits[d.id].sleep));
      var jrn = st.faithJournal[d.id] || { obs: '', app: '', prayer: (st.dayNotes[d.id] && st.dayNotes[d.id].prayer) || '' };
      var mSoap = (BP && BP.getSoapRecord) ? BP.getSoapRecord(d.id, 'morning') : { keyVerse: '' };
      var eSoap = (BP && BP.getSoapRecord) ? BP.getSoapRecord(d.id, 'evening') : { keyVerse: '' };
      var famD = (st.faithFamilyDevo && st.faithFamilyDevo[d.id]) || { notes: '', prayer: '', aiPrompt: '' };
      var eveD = (st.faithEveningDevo && st.faithEveningDevo[d.id]) || { gratitude: '', surrender: '', prayer: '' };
      var qa = getCleanFaithQA(d.id), isDeep = Boolean(TELC.aiCfg && TELC.aiCfg.faithAiDepth === 'deep');
      var streak = Object.keys(st.dayHabits || {}).filter(function (k) { return st.dayHabits[k] && st.dayHabits[k].faith; }).length;
      var famMin = Number(cfg.famDevoMin) || 20, eveMin = Number(cfg.eveDevoMin) || 15;
      var defFamPrompt = 'Read ' + fRes.scripture + ' (' + tr + ') aloud together. Ask Juandré (12y) & Divan (8y): "What stands out about Jesus & God\'s character here, and how can we live out \'' + (fRes.theme || fRes.title) + '\' as brothers tomorrow?" Close by praying by name over Mom, Juandré, Divan, and baby Daniel.';

      var togglePill = '<div class="inline-flex items-center rounded-xl border border-amber-300 bg-amber-50/80 p-0.5 text-[11px]">' +
        '<button type="button" data-act="faith-ai-depth" data-v="fast" class="px-2 py-0.5 rounded-lg font-extrabold ' + (!isDeep ? 'bg-amber-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Instant ~1–2s Flash model">⚡ Fast</button>' +
        '<button type="button" data-act="faith-ai-depth" data-v="deep" class="px-2 py-0.5 rounded-lg font-extrabold ' + (isDeep ? 'bg-indigo-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Deeper exegesis &amp; cross-reference synthesis">📖 Deep</button></div>';

      var studioOpen = Boolean(BP && BP.isStudioOpen && BP.isStudioOpen());
      var faithSecs = [['faith-sec-morning','☀️ 1. Morning S.O.A.P.'],['faith-sec-family','👨‍👩‍👦‍👦 2. 20:00 Family Space'],['faith-sec-evening','🌙 3. Evening Devo'],['faith-sec-wall','🙏 4. Prayer & Gratitude Wall']];
      var jumpBar = isPhoneView()
        ? '<div class="cd !p-2 !border-amber-200 flex items-center justify-between gap-1.5 text-xs">' +
            '<select data-v235-faith-jump="1" aria-label="Jump to Faith Section" class="sl v235-mob-sel flex-1 min-w-0">' +
              faithSecs.map(function (j) { return '<option value="' + j[0] + '">' + j[1] + '</option>'; }).join('') +
            '</select>' +
            '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' !py-2 !px-2.5 !text-xs shrink-0">📚 Plans</button>' +
            (BR ? BR.renderTranslationBar(d) : '') +
          '</div>'
        : '<div class="cd !p-2.5 !border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
            '<div class="flex flex-wrap items-center gap-1.5 m-rail">' +
              '<span class="text-[10px] font-extrabold uppercase text-amber-900 px-1">Jump:</span>' +
              [['faith-sec-morning','☀️ 1. Morning'],['faith-sec-family','👨‍👩‍👦‍👦 2. 20:00 Family'],['faith-sec-evening','🌙 3. Evening'],['faith-sec-wall','🙏 Prayer Wall']].map(function (j) {
                return '<button type="button" data-act="faith-jump-sec" data-fsec="' + j[0] + '" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' + j[1] + '</button>';
              }).join('') +
              '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' !py-1 !px-2.5 !text-[11px] font-extrabold">📚 Bible Plans Studio (AI &amp; GitHub)</button>' +
              '<button type="button" data-act="hoth-jump-bridge" data-hsec="liturgies" class="bg !py-1 !px-2.5 !text-[11px] !border-teal-300 !text-teal-900 font-extrabold">🕯️ Household Habits &rarr;</button>' +
            '</div>' + (BR ? BR.renderTranslationBar(d) : '') + '</div>';

      return renderTimerBanner() + jumpBar + (BP ? BP.renderStudioDrawer(d) : '') +
        /* ==================== POSITION 1: MORNING S.O.A.P. DEVOTIONAL ==================== */
        '<section id="faith-sec-morning" class="faith-sec-anchor cd bg-gradient-to-br from-amber-50/90 via-white to-indigo-50/40 !border-amber-200 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<span class="tg bg-amber-200 text-amber-950 !text-xs">☀️ 1. Morning ' + esc(tr) + ' Devotional • ' + esc(d.shortDate) + '</span>' +
              '<span class="tg bg-white border border-amber-200 text-slate-700">Streak: ' + streak + 'd</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              (BP ? BP.renderCompleteStepBtn(d, 'morning', mRes) : '') +
              '<button type="button" data-act="start-timer" data-dur="' + (cfg.bibleMin||30) + '" data-lbl="Morning Bible Devotional (' + esc(mRes.scripture) + ')" class="bd !py-1 !px-2.5">▶ ' + (cfg.bibleMin||30) + 'm</button>' +
              '<button type="button" data-act="toggle-habit" data-hk="faith" class="' + (doneMorn ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneMorn ? '✓ Morning Done' : 'Mark Complete') + '</button>' +
            '</div>' +
          '</div>' +
          (BP ? BP.renderSlotPlanBar(d, 'morning', mRes) : '') +
          '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3">' +
            '<div class="lg:col-span-2 space-y-2">' +
              '<h2 class="text-base sm:text-lg font-extrabold text-slate-900">' + esc(mRes.scripture) + ' (' + esc(tr) + ') — ' + esc(isDefaultMorning ? d.devoTheme : mRes.title) + '</h2>' +
              (BR && BR.renderSlotReader ? BR.renderSlotReader(d, 'morning', mRes) : (BR ? BR.renderMorningReader(d) : '')) +
              '<div class="sc !bg-white"><div class="text-[10px] font-extrabold uppercase text-slate-500">' + (isDefaultMorning ? 'Passage Core Truth' : 'Plan Theme &amp; Christocentric Focus') + '</div><p class="text-xs sm:text-sm font-medium mt-0.5">' + esc(isDefaultMorning ? d.esvSum : mRes.theme) + '</p></div>' +
              (isDefaultMorning
                ? '<div class="p-3 rounded-xl bg-indigo-950 text-white text-xs leading-relaxed"><div class="text-[10px] font-extrabold uppercase text-amber-300 mb-0.5">Husband &amp; Fatherhood Meditation</div>' + esc(d.esvMed) + '</div>'
                : '') +
            '</div>' +
            '<div class="sc !bg-white flex flex-col justify-between gap-2">' +
              '<div class="space-y-2">' +
                '<div class="text-[10px] font-extrabold uppercase text-slate-500">' + (isDefaultMorning ? 'Historical Setting' : 'Active Plan Overview') + '</div>' +
                '<p class="text-xs text-slate-700">' + esc(isDefaultMorning ? d.esvCtx : (mRes.planTitle + ' (' + mRes.badge + ') — Use the BibleProject video & book guide above for full literary structure and historical context.')) + '</p>' +
                (BP ? BP.renderSlotQuestionsBox(d, 'morning', mRes) : '') +
              '</div>' +
              (isDefaultMorning && BR ? BR.renderCrossRefs(d) : '') +
            '</div>' +
          '</div>' +
        '</section>' +

        /* ==================== MORNING GUIDED S.O.A.P. + AI STUDY Q&A ==================== */
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">' +
          '<div class="cd space-y-2.5">' +
            '<div class="flex items-start sm:items-center justify-between gap-2">' +
              '<h3 class="text-sm font-extrabold min-w-0 flex-1 leading-snug">✍️ Guided Morning S.O.A.P. Journal (' + esc(mRes.scripture) + ')</h3>' +
              '<span class="tg bg-amber-100 text-amber-950 shrink-0 whitespace-nowrap">S &bull; O &bull; A &bull; P</span>' +
            '</div>' +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-amber-500 text-slate-950 mr-1">S</span>Scripture — Key Verse or Phrase That Stood Out</label>' +
              '<input type="text" data-fsoap-kv="morning" value="' + esc(mSoap.keyVerse || '') + '" placeholder="e.g., ' + esc(mRes.scripture) + ' — copy or note 1 anchoring verse..." class="in" /></div>' +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-indigo-600 text-white mr-1">O</span>Observation — What Do You Notice About God&rsquo;s Character &amp; Truth?</label>' +
              '<textarea rows="2" data-fjrn="obs" placeholder="Key truths, promises, commands, or gospel connections..." class="ta">' + esc(jrn.obs || '') + '</textarea></div>' +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-emerald-600 text-white mr-1">A</span>Application — Wife, Juandré (12), Divan (8), Daniel (5m) &amp; Work/Study</label>' +
              '<textarea rows="2" data-fjrn="app" placeholder="One concrete way to live this out today at home and work..." class="ta">' + esc(jrn.app || '') + '</textarea></div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700"><span class="tg bg-violet-600 text-white mr-1">P</span>Prayer — Written Prayer Response</label>' +
              '<button type="button" data-act="v221-wall-push" data-src="morn" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-800">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-fjrn="prayer" placeholder="Lord, anchor my heart in Your Word today..." class="ta">' + esc(jrn.prayer || '') + '</textarea></div>' +
          '</div>' +

          '<div class="cd space-y-2.5">' +
            '<div class="flex flex-wrap justify-between items-center gap-1.5"><h3 class="text-sm font-extrabold">💬 Interactive ' + esc(tr) + ' Study Q&amp;A (' + esc(mRes.scripture) + ')</h3><div class="flex items-center gap-1.5">' + togglePill + (qa.length ? '<button type="button" data-act="faith-clr-qa" class="bg !py-1">Clear</button>' : '') + '</div></div>' +
            (isPhoneView()
              ? '<select data-v235-faith-chip="1" aria-label="Quick Bible Study Questions" class="sl v235-mob-sel w-full">' +
                  '<option value="">💡 Quick Study Questions on ' + esc(mRes.scripture) + '…</option>' +
                  chips.map(function (q) {
                    var cached = qa.some(function (it) { return normFaithQ(it.q) === normFaithQ(q); });
                    return '<option value="' + esc(q) + '">' + (cached ? '✓ ' : '+ ') + esc(q) + '</option>';
                  }).join('') +
                '</select>'
              : '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">' + chips.map(function (q) {
                  var cached = qa.some(function (it) { return normFaithQ(it.q) === normFaithQ(q); });
                  return '<button type="button" data-act="faith-ask" data-q="' + esc(q) + '" class="text-left p-2 rounded-xl border ' + (cached ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950' : 'border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-amber-950') + ' text-[11px] font-bold">' + (cached ? '✓ ' : '+ ') + esc(q) + '</button>';
                }).join('') + '</div>') +
            '<div class="flex gap-1.5"><input id="faith-q-in" type="text" value="' + esc(st.faithQuestionDraft || '') + '" placeholder="Ask about ' + esc(mRes.scripture) + ' (' + esc(tr) + ')..." class="in" /><button type="button" data-act="faith-ask" class="bp shrink-0">' + (TELC.isBusy('faith-qa') ? '⏳...' : '✨ Ask') + '</button></div>' +
            '<div class="space-y-2 max-h-72 overflow-y-auto">' + (qa.length ? qa.map(function (it) {
              var isHi = _hiQaNorm && normFaithQ(it.q) === _hiQaNorm;
              return '<div class="sc space-y-1 ' + (isHi ? 'ring-2 ring-amber-400 !border-amber-400' : '') + '"><div class="flex justify-between items-start gap-2 text-xs font-extrabold"><span>Q: ' + esc(it.q) + '</span><div class="flex items-center gap-1 shrink-0"><span class="tg ' + (it.ai ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-900') + '">' + (it.ai ? ('✨ ' + (it.tr ? esc(it.tr) + ' • ' : '') + (it.depth === 'deep' ? 'Deep' : 'AI') + (it.meta ? ' • ' + esc(it.meta) : '')) : '📘 Guide') + '</span><button type="button" data-act="faith-ask" data-force="1" data-q="' + esc(it.q) + '" class="px-1.5 py-0.5 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 text-[10px]" title="Regenerate answer in place">🔄</button></div></div><div class="text-xs text-slate-700 whitespace-pre-wrap">' + esc(it.a) + '</div></div>';
            }).join('') : '<div class="text-xs text-slate-400 text-center py-4">Select a reflection question or ask anything about ' + esc(mRes.scripture) + '.</div>') + '</div>' +
          '</div>' +
        '</section>' +

        /* ==================== POSITIONS 2 & 3: 20:00 FAMILY SPACE & EVENING DEVOTIONAL ==================== */
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mt-3.5">' +
          '<div id="faith-sec-family" class="faith-sec-anchor cd !border-teal-300 bg-gradient-to-br from-teal-50/70 via-white to-amber-50/40 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-teal-600 text-white">👨‍👩‍👦‍👦 2. 20:00 FAMILY DEVOTIONAL SPACE</span>' +
                '<span class="tg bg-amber-100 text-amber-950">⚓ ' + esc(cfg.famDevoTime||'20:00') + ' • ' + famMin + 'm</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5">' +
                (BP ? BP.renderCompleteStepBtn(d, 'family', fRes) : '') +
                '<button type="button" data-act="start-timer" data-dur="' + famMin + '" data-lbl="20:00 Family Devotional (' + esc(fRes.scripture) + ')" class="bd !py-1 !px-2.5">▶ ' + famMin + 'm</button>' +
                '<button type="button" data-act="v221-tog-faith-blk" data-bid="faith_fam_devo" class="' + (doneFam ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneFam ? '✓ 20:00 Done' : 'Mark Complete') + '</button>' +
              '</div>' +
            '</div>' +
            (BP ? BP.renderSlotPlanBar(d, 'family', fRes) : '') +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<div class="text-xs font-extrabold text-teal-950">📖 ' + esc(fRes.scripture) + ' — ' + esc(fRes.title) + '</div>' +
              '<button type="button" data-act="hoth-jump-bridge" data-hsec="liturgies" class="bg !py-0.5 !px-2 !text-[11px] !border-teal-300 !text-teal-900">🕯️ Bedtime Liturgies &rarr;</button>' +
            '</div>' +
            (BR && BR.renderSlotReader ? BR.renderSlotReader(d, 'family', fRes) : (BR ? BR.renderCompactDrawer(d, 'fam') : '')) +
            '<div class="sc !bg-white space-y-1.5">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="text-[10px] font-extrabold uppercase text-teal-800">Table Guide (Wife, Juandré 12y, Divan 8y &amp; Daniel 5m)</span>' +
                '<button type="button" data-act="v221-faith-fam-ai" class="bg !py-0.5 !px-2 !text-[11px]">' + (TELC.isBusy('faith-fam-ai') ? '⏳...' : '✨ AI Table Guide') + '</button>' +
              '</div>' +
              '<p class="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">' + esc(famD.aiPrompt || defFamPrompt) + '</p>' +
            '</div>' +
            (BP ? BP.renderSlotQuestionsBox(d, 'family', fRes) : '') +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1">Boys&rsquo; Questions &amp; Family Takeaway</label><textarea rows="2" data-ffam="notes" placeholder="Insights from your wife, Juandré &amp; Divan tonight..." class="ta">' + esc(famD.notes || '') + '</textarea></div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700">Family Prayer Requests</label><button type="button" data-act="v221-wall-push" data-src="fam" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-800">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-ffam="prayer" placeholder="Prayers lifted together as a family at 20:00..." class="ta">' + esc(famD.prayer || '') + '</textarea></div>' +
          '</div>' +

          '<div id="faith-sec-evening" class="faith-sec-anchor cd !border-indigo-300 bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/40 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-indigo-900 text-white">🌙 3. EVENING DEVOTIONAL &amp; PRAYER</span>' +
                '<span class="tg bg-amber-100 text-amber-950">' + eveMin + 'm • ' + esc(cfg.bedTime||'22:15') + '</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5">' +
                (BP ? BP.renderCompleteStepBtn(d, 'evening', eRes) : '') +
                '<button type="button" data-act="start-timer" data-dur="' + eveMin + '" data-lbl="Evening Devotional (' + esc(eRes.scripture) + ')" class="bd !py-1 !px-2.5">▶ ' + eveMin + 'm</button>' +
                '<button type="button" data-act="v221-tog-faith-blk" data-bid="faith_eve_devo" class="' + (doneEve ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneEve ? '✓ Evening Done' : 'Mark Complete') + '</button>' +
              '</div>' +
            '</div>' +
            (BP ? BP.renderSlotPlanBar(d, 'evening', eRes) : '') +
            '<div class="text-xs font-extrabold text-indigo-950">📖 ' + esc(eRes.scripture) + ' (' + esc(tr) + ') — ' + esc(eRes.title) + '</div>' +
            (BR && BR.renderSlotReader ? BR.renderSlotReader(d, 'evening', eRes) : (BR ? BR.renderCompactDrawer(d, 'eve') : '')) +
            '<div class="p-2.5 rounded-xl bg-slate-900 text-slate-100 text-xs leading-relaxed"><strong class="text-amber-300">🌙 Peaceful Close:</strong> ' + esc(eRes.theme || ('Close screens in stillness with ' + eRes.scripture + ' — entrusting your marriage, boys, and tomorrow to the Lord before sleep (Psalm 4:8).')) + '</div>' +
            (BP ? BP.renderSlotQuestionsBox(d, 'evening', eRes) : '') +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-amber-500 text-slate-950 mr-1">S</span>Evening Key Verse / Anchoring Promise</label>' +
              '<input type="text" data-fsoap-kv="evening" value="' + esc(eSoap.keyVerse || '') + '" placeholder="e.g., ' + esc(eRes.scripture) + ' — promise to rest on tonight..." class="in" /></div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700"><span class="tg bg-indigo-600 text-white mr-1">O</span>Observation &amp; Evening Gratitude (Mercies Seen Today)</label><button type="button" data-act="v221-wall-push" data-src="eve" class="bg !py-0.5 !px-2 !text-[11px] !text-amber-900">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-feve="gratitude" placeholder="Three quiet mercies from God today..." class="ta">' + esc(eveD.gratitude || '') + '</textarea></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
              '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-emerald-600 text-white mr-1">A</span>Surrender &amp; Rest</label><textarea rows="2" data-feve="surrender" placeholder="Burdens or unfinished tasks handed over tonight..." class="ta">' + esc(eveD.surrender || '') + '</textarea></div>' +
              '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-violet-600 text-white mr-1">P</span>Closing Night Prayer</label><textarea rows="2" data-feve="prayer" placeholder="Brief closing prayer before sleep..." class="ta">' + esc(eveD.prayer || '') + '</textarea></div>' +
            '</div>' +
          '</div>' +
        '</section>';
    };

    /* ---------------- TAB 3: UNIFIED GERMAN STUDY HUB ---------------- */
        /* __V2490_MP3_STUDY_CORE_EXTRACTED__ */
    TELC._implStudyModules = TELC._implStudyModules || {};
    function loadScript64Direct() {
      if (TELC._implStudyModules && TELC._implStudyModules.roadmap && TELC._implStudyModules.write) {
        return Promise.resolve(true);
      }
      return new Promise(function (resolve) {
        var existing = document.querySelector('script[data-module="lazy-study-core-modules-v2490"]');
        if (existing) {
          existing.addEventListener('load', function () { resolve(true); }, { once: true });
          setTimeout(function () { resolve(true); }, 120);
          return;
        }
        var s = document.createElement('script');
        s.src = './modules/64-lazy-study-core-modules-v2490.js';
        s.async = false;
        s.setAttribute('data-module', 'lazy-study-core-modules-v2490');
        s.addEventListener('load', function () { resolve(true); }, { once: true });
        s.addEventListener('error', function () { resolve(false); }, { once: true });
        (document.body || document.head).appendChild(s);
      });
    }
    function ensureLazyStudyCore64() {
      if (TELC._implStudyModules && TELC._implStudyModules.roadmap && TELC._implStudyModules.write) {
        return Promise.resolve(true);
      }
      if (TELC.PillarLoader && typeof TELC.PillarLoader.ensureBundle === 'function') {
        return TELC.PillarLoader.ensureBundle('study_builders').then(function () {
          return (TELC._implStudyModules && TELC._implStudyModules.roadmap) ? true : loadScript64Direct();
        });
      }
      return loadScript64Direct();
    }
    TELC._ensureLazyStudyCore64 = ensureLazyStudyCore64;

    function makeLazyStudyCoreStub64(modId, modLabel) {
      return {
        id: modId,
        label: modLabel,
        _v2490StudyCoreStub: true,
        render: function () {
          if (TELC._implStudyModules && TELC._implStudyModules[modId]) {
            return TELC._implStudyModules[modId].render();
          }
          ensureLazyStudyCore64().then(function () {
            if (typeof TELC.renderStudyStage === 'function') TELC.renderStudyStage();
          });
          return renderPendingSlot(modLabel, 'Loading ' + modLabel + '…');
        }
      };
    }

    (["sb-cat", "sb-les", "sb-rst-ai", "sb-gen-ai", "cloze-rst-ai", "drills-rst-ai", "drills-gen-ai", "write-gen-ai", "write-rst-ai", "write-load-saved", "write-tog-saved-g", "write-del-ask", "write-del-no", "write-del-yes"]).forEach(function (ak) {
      if (!TELC.actions[ak]) {
        var stubFn = function () {
          var extraArgs = Array.prototype.slice.call(arguments);
          ensureLazyStudyCore64().then(function () {
            if (TELC.actions[ak] && !TELC.actions[ak]._isLazy64Stub) {
              TELC.actions[ak].apply(TELC, extraArgs);
            }
          });
        };
        stubFn._isLazy64Stub = true;
        TELC.actions[ak] = stubFn;
      }
    });

    TELC.studyModules.roadmap = makeLazyStudyCoreStub64("roadmap", "\ud83d\uddfa\ufe0f Roadmap & Maps");

    /* __V228_MP3_CLOZE_ORAL_AUDIO__ */
    TELC.compileClozeJson = function (js) {
      if (!js || typeof js !== 'object') return null;
      if (Array.isArray(js.segs) && js.segs.some(function (x) { return typeof x === 'object'; })) {
        return { title: String(js.title || '✨ Custom AI Sprachbausteine Cloze'), src: js.src || '', segs: js.segs };
      }
      var body = String(js.emailWithMarkers || js.email || js.text || '');
      var gaps = Array.isArray(js.gaps) ? js.gaps : [];
      if (!body || !gaps.length) return null;
      var byNum = {};
      gaps.forEach(function (g, i) {
        var n = String(g.num || (i + 1)), opts = Array.isArray(g.opts) ? g.opts.slice(0, 3).map(String) : ['weil','denn','deshalb'];
        var ans = typeof g.ans === 'number' ? Math.max(0, Math.min(opts.length - 1, g.ans)) : Math.max(0, opts.indexOf(String(g.answer || opts[0])));
        byNum[n] = { id:'ai_g' + n, opts:opts, ans:ans, cat:String(g.cat || 'Word Order'), cue:String(g.cue || ('Lücke [' + n + ']: ___')), why:String(g.why || 'Check connector/preposition signal.') };
      });
      var parts = body.split(/(?:\{\{\s*(\d+)\s*\}\}|\[\s*(\d+)\s*\])/), segs = [], used = 0;
      for (var i = 0; i < parts.length; i += 3) {
        if (parts[i]) segs.push(parts[i]);
        var mk = parts[i + 1] || parts[i + 2];
        if (mk && byNum[mk]) { segs.push(byNum[mk]); used++; }
      }
      return used >= 3 ? { title: String(js.title || '✨ Custom AI Sprachbausteine Cloze'), src: js.src || '', segs: segs } : null;
    };

    function resolveActiveCloze(st) {
      var SS = TELC.StudySource, hasAi = Boolean(st.clozeAiData && Array.isArray(st.clozeAiData.segs));
      var m = SS ? SS.get('cloze') : { override:false, preview:false };
      return (hasAi && !(m.override && m.preview)) ? st.clozeAiData : CLOZE;
    }
    function resolveActiveCards(st) {
      var SS = TELC.StudySource, hasAi = Boolean(Array.isArray(st.drillsAiCards) && st.drillsAiCards.length);
      var m = SS ? SS.get('drills') : { override:false, preview:false };
      return (hasAi && !(m.override && m.preview)) ? st.drillsAiCards : CORE.cards;
    }
    function resolveActiveOral(st) {
      var cat = st.activeOralCat || 'teil1', list = ORAL_PROMPTS[cat] || ORAL_PROMPTS.teil1;
      var idx = Math.min(list.length - 1, st.activeOralIdx || 0);
      var SS = TELC.StudySource, hasAi = Boolean(st.oralAiPrompt && st.oralAiPrompt.title);
      var m = SS ? SS.get('oral') : { override:false, preview:false };
      if (hasAi && !(m.override && m.preview)) {
        return { cur: st.oralAiPrompt, ok: st.oralAiPrompt.id || 'oral_ai', cat: st.oralAiPrompt.cat || cat, isAi: true, list: list, idx: idx };
      }
      return { cur: list[idx], ok: cat + '-' + idx, cat: cat, isAi: false, list: list, idx: idx };
    }
    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.lessons = function (slot) { if (slot && slot.payload) TELC.state.sbAiLesson = JSON.parse(JSON.stringify(slot.payload)); };
      TELC.StudySource.restoreHandlers.cloze = function (slot) { if (slot && slot.payload) { TELC.state.clozeAiData = JSON.parse(JSON.stringify(slot.payload)); TELC.state.sbClozeAnswers = {}; } };
      TELC.StudySource.restoreHandlers.drills = function (slot) { if (slot && slot.payload) TELC.state.drillsAiCards = JSON.parse(JSON.stringify(slot.payload)); };
      TELC.StudySource.restoreHandlers.oral = function (slot) { if (slot && slot.payload) TELC.state.oralAiPrompt = JSON.parse(JSON.stringify(slot.payload)); };
    }


    TELC.studyModules.lessons = makeLazyStudyCoreStub64("lessons", "\ud83e\udde9 SB Signal Lessons");

    TELC.studyModules.cloze = makeLazyStudyCoreStub64("cloze", "\ud83e\uddea Exam Cloze Sim");

    TELC.studyModules.drills = makeLazyStudyCoreStub64("drills", "\ud83d\udee0\ufe0f 7 Repair Cards");

    var briefUi = { openGrade: {}, delAsk: '' };
    function briefSig(promptId, title, text) {
      var body = TELC.normAns(String(text || ''));
      var head = promptId ? String(promptId) : TELC.normAns(String(title || ''));
      return head + '::' + body;
    }
    function dedupeSavedLetters() {
      var raw = Array.isArray(TELC.state.savedLetters) ? TELC.state.savedLetters : [], byBody = {}, out = [], dirty = false;
      raw.forEach(function (l, idx) {
        if (!l || l.deleted) { if (l && l.deleted) out.push(l); return; }
        var bodyNorm = TELC.normAns(l.text || ''); if (!bodyNorm) { dirty = true; return; }
        if (!l.id) { l.id = 'brf_' + (l.ts || (Date.now() - idx * 1000)); dirty = true; }
        var k = bodyNorm.length > 30 ? bodyNorm : briefSig(l.promptId, l.title, l.text);
        var prev = byBody[k];
        if (!prev) {
          byBody[k] = l; out.push(l);
        } else {
          dirty = true;
          if (!prev.grade && l.grade) prev.grade = l.grade;
          if (!prev.promptId && l.promptId) prev.promptId = l.promptId;
          if ((l.updatedAt || 0) > (prev.updatedAt || 0) && l.grade) prev.grade = l.grade;
        }
      });
      if (dirty) TELC.state.savedLetters = out;
      return out.filter(function (x) { return x && !x.deleted; });
    }
    function upsertSavedLetter(wp, text, gradeSnap) {
      var tv = String(text || '').trim(); if (!tv) return { added: false, item: null };
      dedupeSavedLetters();
      var list = TELC.state.savedLetters = TELC.state.savedLetters || [];
      var bodyNorm = TELC.normAns(tv), sig = briefSig(wp.id, wp.title, tv), now = Date.now(), hit = null;
      list.forEach(function (l) {
        if (hit || !l || l.deleted) return;
        var lBody = TELC.normAns(l.text || '');
        if ((bodyNorm.length > 30 && lBody === bodyNorm) || briefSig(l.promptId, l.title, l.text) === sig) hit = l;
      });
      var dObj = curDay(), wc = tv.split(/\s+/).length;
      if (hit) {
        hit.title = wp.title; hit.lvl = wp.lvl; hit.promptId = wp.id; hit.words = wc; hit.text = tv; hit.updatedAt = now;
        if (gradeSnap) hit.grade = gradeSnap;
        var idx = list.indexOf(hit); if (idx > 0) { list.splice(idx, 1); list.unshift(hit); }
        return { added: false, item: hit };
      }
      var entry = { id:'brf_' + now + '_' + Math.floor(Math.random()*99), ts:now, updatedAt:now, promptId:wp.id, lvl:wp.lvl, title:wp.title, date:dObj.shortDate, dayId:dObj.id, words:wc, text:tv, grade:gradeSnap || null, deleted:false };
      list.unshift(entry);
      var actCnt = 0;
      for (var i = 0; i < list.length; i++) { if (!list[i].deleted && ++actCnt > 35) list[i].deleted = true; }
      return { added: true, item: entry };
    }
    function resolveActiveBrief(st) {
      var SS = TELC.StudySource, hasAi = Boolean(st.writeAiPrompt && st.writeAiPrompt.title);
      var m = SS ? SS.get('write') : { override:false, preview:false };
      var useAi = hasAi && !(m.override && m.preview);
      return useAi ? st.writeAiPrompt : (WRITE_PROMPTS.filter(function (w) { return w.id === st.activeWritePrompt; })[0] || WRITE_PROMPTS[0]);
    }
    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.write = function (slot) {
        if (slot && slot.payload) { TELC.state.writeAiPrompt = JSON.parse(JSON.stringify(slot.payload)); }
      };
    }

    TELC.studyModules.write = makeLazyStudyCoreStub64("write", "\u270d\ufe0f 25m Briefe");

        /* __V2490_MP1_ORAL_ENGINE_DELEGATING_STUB__ */
    TELC._implStudyModules = TELC._implStudyModules || {};
    TELC.studyModules.oral = {
      id: 'oral',
      label: '🎙️ Oral & Speaking Studio',
      _v2490DelegatingStub: true,
      render: function () {
        if (TELC._implStudyModules && TELC._implStudyModules.oral) {
          return TELC._implStudyModules.oral.render();
        }
        if (TELC.PillarLoader && typeof TELC.PillarLoader.ensureBundle === 'function') {
          TELC.PillarLoader.ensureBundle('study_speaking').then(function () {
            if (typeof TELC.renderStudyStage === 'function') TELC.renderStudyStage();
          });
        } else if (!document.querySelector('script[data-module="lazy-oral-exam-engine-v2490"]')) {
          var s = document.createElement('script');
          s.src = './modules/62-lazy-oral-exam-engine-v2490.js';
          s.async = false;
          s.setAttribute('data-module', 'lazy-oral-exam-engine-v2490');
          s.addEventListener('load', function () {
            if (typeof TELC.renderStudyStage === 'function') TELC.renderStudyStage();
          }, { once: true });
          (document.body || document.head).appendChild(s);
        }
        return renderPendingSlot('🎙️ Oral & Speaking Studio', 'Loading Oral & Speaking Studio…');
      }
    };

    TELC.studyModules.corrections = makeLazyStudyCoreStub64("corrections", "\ud83d\udd27 Corrections");

    /* Dynamic JSON Cartridges & Pending Pass 2 / Pass 3 Plugin Slots */
    function renderPendingSlot(title, passLabel) {
      return '<div class="cd text-center py-8 space-y-2 border-dashed border-2 border-indigo-200"><span class="tg bg-indigo-100 text-indigo-800">' + esc(passLabel) + ' Lazy Plugin Slot Ready</span><h4 class="text-sm font-extrabold">' + esc(title) + '</h4><p class="text-xs text-slate-500 max-w-md mx-auto">Micro-Kernel &amp; Universal DrillEngine are live and preserving all your saved progress keys. Reply <strong>"Run ' + esc(passLabel) + '"</strong> in chat to mount this lazy data pack!</p></div>';
    }

    function getStudyTabList() {
      var actCorrs = (TELC.state.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      /* __V233_MP4_AI_TEACHER_TOP_AND_SB__ */
      var order = [
        ['teachermode', '👩‍🏫 AI Teacher'],
        ['roadmap', '🗺️ Roadmap & Maps'],
        ['mockexams', '🏛️ Mock Exams'],
        ['vgm', '📘 Visual Maps (120)'],
        ['grammar', '⚡ Daily AI Grammar', 'Pass 2'],
        ['verbs', '🔥 Verb Mastery', 'Pass 2'],
        ['sentbuilder', '🧱 Sentence Builder', 'Pass 3'],
        ['vocab', '🎨 Visual Anki Vocab', 'Pass 2'],
        ['lessons', '🧩 SB Signal Lessons'],
        ['cloze', '🧪 Exam Cloze Sim'],
        ['drills', '🛠️ 7 Repair Cards'],
        ['write', '✍️ 25m Briefe'],
        ['oral', '🎙️ Oral & Speaking Studio'],
        ['corrections', '🔧 Corrections (' + actCorrs + ')']
      ];
      (TELC.state.customCartridges || []).forEach(function (c) {
        var cid = 'cart_' + String(c.id || '').replace(/[^a-zA-Z0-9_-]/g, '_');
        TELC.studyModules[cid] = { id: cid, label: '📦 ' + c.title, render: function () {
          var cfg = { unitKey: cid, stateKey: 'cartridgeAnswers', source: 'Cartridge: ' + c.title, title: c.title, desc: c.desc || 'Custom imported study pack', items: c.items || [] };
          DE.activeConfigs[cid] = cfg;
          return '<div class="space-y-2">' + TELC.umlautBar() + DE.renderFillList(cfg) + '</div>';
        }};
        order.push([cid, '📦 ' + c.title]);
      });
      Object.keys(TELC.plugins || {}).forEach(function (pid) {
        if (!order.some(function (x) { return x[0] === pid; })) {
          order.push([pid, (TELC.plugins[pid] && TELC.plugins[pid].label) || pid]);
        }
      });
      return order;
    }

    function renderStudyStageHTML() {
      var st = TELC.state, tabs = getStudyTabList();
      var cur = tabs.filter(function (t) { return t[0] === st.studySubTab; })[0] || tabs[0];
      st.studySubTab = cur[0];
      var mod = TELC.studyModules[cur[0]];
      return mod ? mod.render() : renderPendingSlot(cur[1], cur[2] || 'Pass 2');
    }

    /* __V2381_MP2_STUDY_PULSE_AND_ICON_RAIL__ */
    TELC.registerDefaults({
      studyRailCollapsed: true,
      studyRailAutoHover: false,
      phoneStudyRailMode: 'icons'
    });
    var v2381StudyUi = { phoneDrawerOpen: false };

    var STUDY_RAIL_GROUPS = [
      ['🎯 1. AI EXAM COMMAND', ['teachermode', 'readinessreport', 'mockexams', 'write', 'oral', 'corrections']],
      ['🗺️ 2. EASY-PACE ROADMAP', ['roadmap', 'vgm', 'multitrackfach', 'shelfvault']],
      ['🧰 3. SELF-STUDY & DRILLS', ['ponsdict', 'atomicergo', 'vocab', 'grammar', 'verbs', 'sentbuilder', 'lessons', 'cloze', 'drills', 'audiolabocr', 'triagearchitect']]
    ];

    function splitTabIconAndLabel(rawLabel) {
      var s = String(rawLabel || '').trim();
      var sp = s.indexOf(' ');
      if (sp > 0 && sp <= 5) {
        return { icon: s.slice(0, sp).trim(), text: s.slice(sp + 1).trim(), full: s };
      }
      return { icon: '📘', text: s, full: s };
    }

    function buildMergedStudyPulseBarHtml(tabs) {
      var st = TELC.state, sch = buildSchedule(curDay());
      var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
      var sbU = (Number(st.sb70Count) || 0) + (Number(st.sb40Count) || 0);
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).length;
      var isPh = isPhoneView();

      if (isPh) {
        var phMode = st.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons';
        var curTab = tabs.filter(function (t) { return t[0] === st.studySubTab; })[0] || tabs[0];
        var curParsed = splitTabIconAndLabel(curTab ? curTab[1] : '👩‍🏫 AI Teacher');
        var leftCtrl = phMode === 'hidden'
          ? '<button type="button" data-act="v2381-phone-open-drawer" class="bd sf-slim-act !px-2" title="Open Study Modules Drawer">☰ ' + esc(curParsed.icon) + '</button>' +
            '<button type="button" data-act="v2381-phone-set-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
          : '<button type="button" data-act="v2381-phone-set-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Icon Sidebar for 100% Full Width">&laquo;</button>';

        return '<div class="flex items-center justify-between gap-1.5 text-xs">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            leftCtrl +
            '<span class="text-[11px] font-extrabold text-slate-700 truncate">⏱️ ' + sch.split.total + 'm &bull; 🎨 ' + vMast + ' &bull; 🧩 ' + sbU + '/110</span>' +
          '</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            (actCorrs > 0
              ? '<button type="button" data-act="v2381-open-redrill" class="ba sf-slim-act !px-2" title="Auto-Start 10-Item Vault Re-Drill">🔄 ' + actCorrs + '</button>'
              : '<button type="button" data-act="study-sub" data-sub="corrections" class="bg sf-slim-toggle !px-2 !text-emerald-800">✓ 0</button>') +
            '<button type="button" data-act="v15-open-palette" class="bd sf-slim-icon !min-w-[30px] !px-2" title="Search All Modules">🔍</button>' +
          '</div>' +
        '</div>';
      }

      /* Desktop Zero-Duplication Merged Study Pulse & 25% Repair Radar Bar */
      return '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
          '<span class="tg bg-indigo-100 text-indigo-900 border border-indigo-200 !text-xs !py-0.5 !px-2.5">⏱️ Split: ' + sch.split.out + 'm Out &bull; ' + sch.split.rep + 'm Rep &bull; ' + sch.split.inp + 'm Inp</span>' +
          '<button type="button" data-act="study-sub" data-sub="vocab" class="bg sf-slim-act !px-2.5" title="Open Visual Anki Vocab">🎨 Vocab: <strong>' + vMast + '/200</strong> &nearr;</button>' +
          '<button type="button" data-act="study-sub" data-sub="lessons" class="bg sf-slim-act !px-2.5" title="Open Sprachbausteine Signal Lessons">🧩 SB: <strong>' + sbU + '/110</strong> &nearr;</button>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          (actCorrs > 0
            ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300 !text-xs !py-0.5 !px-2.5">🔧 25% Repair Radar: ' + actCorrs + ' active</span>' +
              '<button type="button" data-act="v2381-open-redrill" class="ba sf-slim-act !px-3" title="Open Corrections &amp; Auto-Start 10-Item Re-Drill">🔄 Re-Drill Now &rarr;</button>'
            : '<button type="button" data-act="study-sub" data-sub="corrections" class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 !text-xs !py-0.5 !px-2.5 cursor-pointer">✓ Vault Clear (0 active)</button>') +
          '<button type="button" data-act="v15-open-palette" class="bg sf-slim-act !px-2.5" title="Quick-Jump Command Palette (Ctrl/⌘+K)">🔍 All (Ctrl+K)</button>' +
        '</div>' +
      '</div>';
    }

    function buildGroupedRailItemsHtml(tabs, forSlideDrawer) {
      var st = TELC.state;
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).length;
      var byId = {}, used = {};
      tabs.forEach(function (t) { byId[t[0]] = t; });

      var groups = STUDY_RAIL_GROUPS.slice();
      var extras = tabs.filter(function (t) {
        return !STUDY_RAIL_GROUPS.some(function (g) { return g[1].indexOf(t[0]) !== -1; });
      }).map(function (t) { return t[0]; });
      if (extras.length) groups.push(['📦 CUSTOM PACKS', extras]);

      var out = '';
      groups.forEach(function (grp, gIdx) {
        var ids = grp[1].filter(function (id) { return Boolean(byId[id]); });
        if (!ids.length) return;
        if (grp[0]) {
          if (!forSlideDrawer) out += '<div class="v2381-rail-sep" aria-hidden="true"></div>';
          out += '<div class="v2381-grp-hdr">' + esc(grp[0]) + '</div>';
        }
        ids.forEach(function (id) {
          used[id] = 1;
          var item = byId[id];
          var parsed = splitTabIconAndLabel(item[1]);
          var isOn = (!st.studyHubOverviewOpenV2500 && id === st.studySubTab);
          var hasVaultDot = (id === 'corrections' && actCorrs > 0 && !isOn);
          var iconFace = (id === 'teachermode')
            ? '<svg class="v2392-teacher-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M12 3L2.5 8l9.5 5 9.5-5L12 3z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/><path d="M6.5 10.4v4.8c0 1.9 2.5 3.5 5.5 3.5s5.5-1.6 5.5-3.5v-4.8" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.5 8.5v5.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/><circle cx="20.5" cy="14.6" r="1.25" fill="currentColor"/></svg>'
            : esc(parsed.icon);
          var tipFace = (id === 'teachermode') ? '🎓 AI Teacher' : parsed.full;
          var lblFace = (id === 'teachermode') ? 'AI Teacher' : parsed.text;
          out += '<button type="button" data-act="study-sub" data-sub="' + esc(id) + '" data-tip="' + esc(tipFace) + '" aria-label="' + esc(lblFace) + '" class="v2381-mod-btn' + (isOn ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico">' + iconFace + '</span>' +
            '<span class="v2381-mod-lbl truncate">' + esc(lblFace) + '</span>' +
            (hasVaultDot ? '<span class="v2381-vault-dot" aria-hidden="true"></span>' : '') +
          '</button>';
        });
      });
      return out;
    }

    function buildStudyRailInnerHtml(tabs) {
      var st = TELC.state;
      if (isPhoneView()) {
        return '<button type="button" data-act="v2381-phone-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Full Module Titles">&raquo;</button>' +
          buildGroupedRailItemsHtml(tabs, false) +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v2381-phone-set-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Rail for 100% Full-Width Screen">&laquo;</button>';
      }

      var collapsed = (TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : (st.studyRailCollapsed !== false ? 'collapsed' : 'expanded')) === 'collapsed';
      var autoHover = Boolean(st.studyRailAutoHover);
      return '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-1 border-b border-slate-200/80">' +
        '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">🎓 Modules</span>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          (collapsed
            ? '<button type="button" data-act="v2381-tog-rail-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Mouse Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
            : '') +
          '<button type="button" data-act="v2381-tog-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open (228px)' : 'Collapse to Icon-Only Rail (54px)') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
        '</div>' +
      '</div>' +
      buildGroupedRailItemsHtml(tabs, false);
    }

    function buildPhoneSlideDrawerInnerHtml(tabs) {
      if (!isPhoneView() || !v2381StudyUi.phoneDrawerOpen) return '';
      var phMode = TELC.state.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons';
      return '<div id="v2381-phone-drawer-overlay" class="v2381-ph-drawer-ov no-print" role="dialog" aria-modal="true" aria-label="German Study Modules">' +
        '<div class="v2381-ph-drawer-bg" data-act="v2381-phone-close-drawer"></div>' +
        '<aside class="v2381-ph-drawer-panel">' +
          '<div class="p-3 bg-slate-900 text-white flex items-center justify-between gap-2">' +
            '<span class="text-xs font-extrabold">🎓 German Study Modules</span>' +
            '<button type="button" data-act="v2381-phone-close-drawer" class="bg !bg-slate-800 !text-white !border-slate-700 !py-0.5 !px-2 !text-xs font-black">&times;</button>' +
          '</div>' +
          '<div class="flex-1 overflow-y-auto p-2.5 space-y-0.5">' +
            buildGroupedRailItemsHtml(tabs, true) +
          '</div>' +
          '<div class="p-2.5 border-t border-slate-200/80 flex items-center justify-between gap-1.5 text-[11px]">' +
            '<span class="font-bold text-slate-500">Sidebar:</span>' +
            '<div class="flex gap-1">' +
              '<button type="button" data-act="v2381-phone-set-rail" data-mode="icons" class="' + (phMode === 'icons' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Dock Icons</button>' +
              '<button type="button" data-act="v2381-phone-set-rail" data-mode="hidden" class="' + (phMode === 'hidden' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Full-Width</button>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>';
    }

    /* Fixed-position Desktop 9A Icon Tooltip Pill (Zero overflow clipping) */
    function hideStudyRailTooltip() {
      var tip = document.getElementById('v2381-rail-tip');
      if (tip) tip.classList.add('hidden');
    }

    document.addEventListener('pointerover', function (ev) {
      if (isPhoneView()) return;
      var st = TELC.state;
      var effStudyRail = TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : 'expanded';
      if (!st || st.activeTab !== 'study' || effStudyRail !== 'collapsed' || st.studyRailAutoHover) {
        hideStudyRailTooltip();
        return;
      }
      var btn = ev.target && ev.target.closest ? ev.target.closest('#study-subbar .v2381-mod-btn[data-tip]') : null;
      if (!btn) return;
      var tip = document.getElementById('v2381-rail-tip');
      if (!tip) {
        tip = document.createElement('div');
        tip.id = 'v2381-rail-tip';
        tip.className = 'hidden no-print';
        document.body.appendChild(tip);
      }
      var rect = btn.getBoundingClientRect();
      tip.textContent = btn.getAttribute('data-tip') || '';
      tip.style.left = Math.round(rect.right + 10) + 'px';
      tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
      tip.classList.remove('hidden');
    });

    document.addEventListener('pointerout', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('#study-subbar .v2381-mod-btn[data-tip]') : null;
      if (btn) hideStudyRailTooltip();
    });
    window.addEventListener('scroll', hideStudyRailTooltip, { passive: true });

    /* __V2500_MP5_STUDY_STAGE_3PATHS__ */
    TELC.renderStudyStage = function () {
      hideStudyRailTooltip();
      v2381StudyUi.phoneDrawerOpen = false;
      var el = document.getElementById('study-stage'), bar = document.getElementById('study-subbar');
      var ws = document.getElementById('study-workspace');
      if (!el || !ws || TELC.state.activeTab !== 'study') { TELC.renderMain(); return; }

      var tabs = getStudyTabList();
      var st = TELC.state;
      var SH3 = TELC.StudyHub3Paths;

      ws.setAttribute('data-desk-rail', TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : (st.studyRailCollapsed !== false ? 'collapsed' : 'expanded'));
      ws.setAttribute('data-phone-rail', st.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons');

      if (bar) {
        bar.setAttribute('data-auto-hover', st.studyRailAutoHover ? '1' : '0');
        bar.innerHTML = buildStudyRailInnerHtml(tabs);
      }
      var pulseEl = document.getElementById('v2381-study-pulse-bar');
      if (pulseEl) {
        pulseEl.innerHTML = (SH3 && typeof SH3.renderHeaderHtml === 'function')
          ? SH3.renderHeaderHtml(tabs)
          : buildMergedStudyPulseBarHtml(tabs);
      }

      var drHost = document.getElementById('v2381-phone-drawer-host');
      if (drHost) drHost.innerHTML = buildPhoneSlideDrawerInnerHtml(tabs);

      if (SH3 && typeof SH3.renderStageHtml === 'function') {
        el.innerHTML = SH3.renderStageHtml(tabs, renderStudyStageHTML);
      } else {
        var stageHtml = renderStudyStageHTML();
        el.innerHTML = (TELC.renderStudyPriorityStrip ? TELC.renderStudyPriorityStrip() : '') + stageHtml;
      }
      if (TELC.StudioTTS && TELC.StudioTTS.schedulePrewarm) TELC.StudioTTS.schedulePrewarm();
    };

    TELC.views.study = function () {
      hideStudyRailTooltip();
      var st = TELC.state;
      var tabs = getStudyTabList();
      var SH3 = TELC.StudyHub3Paths;
      var deskAttr = TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : (st.studyRailCollapsed !== false ? 'collapsed' : 'expanded');
      var phAttr = st.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons';
      var pulseHtml = (SH3 && typeof SH3.renderHeaderHtml === 'function')
        ? SH3.renderHeaderHtml(tabs)
        : buildMergedStudyPulseBarHtml(tabs);
      var stageInner = (SH3 && typeof SH3.renderStageHtml === 'function')
        ? SH3.renderStageHtml(tabs, renderStudyStageHTML)
        : ((TELC.renderStudyPriorityStrip ? TELC.renderStudyPriorityStrip() : '') + renderStudyStageHTML());

      return renderTimerBanner() +
        '<div id="v2381-phone-drawer-host">' + buildPhoneSlideDrawerInnerHtml(tabs) + '</div>' +
        '<div id="study-workspace" data-desk-rail="' + deskAttr + '" data-phone-rail="' + phAttr + '">' +
          '<div id="v2381-study-pulse-bar" class="cd !py-2 !px-3">' + pulseHtml + '</div>' +
          '<div id="study-rail-slot">' +
            '<nav id="study-subbar" data-v2381-rail="1" data-auto-hover="' + (st.studyRailAutoHover ? '1' : '0') + '" aria-label="German Study Modules" class="cd !p-2 flex flex-col gap-1">' +
              buildStudyRailInnerHtml(tabs) +
            '</nav>' +
          '</div>' +
          '<div id="study-stage" class="min-w-0">' + stageInner + '</div>' +
        '</div>';
    };

        /* ---------------- TAB 4: EXERCISE (Lazy-Delegated in v24.9.0) ---------------- */
    /* __V2490_MP2_FAMILY_EXERCISE_EXTRACTED__ */
    var EX_MODES = [
      ['Crosstrainer + Power Tower',45,'Cardio + Strength','25m Zone 2 Crosstrainer + 20m Power Tower circuit (Pull-Ups, Dips, Push-Ups, Knee Raises).'],
      ['Power Tower Strength',45,'Upper Body & Core','5m warm-up + 5 supersets on Power Tower + 5m dead-hang decompression.'],
      ['Family Walk / Bike',40,'Outdoor Recovery','35–45m brisk walk/bike with wife, 12yo & 8yo boys, and stroller/carrier for 5m baby.'],
      ['Light Mobility / Crosstrainer',25,'Rough-Night Reset','10m easy spin + 15m thoracic, hip flexor & shoulder mobility.']
    ];
    function exLog(d, cfg) {
      if (!TELC.state.exerciseLogs[d.id]) TELC.state.exerciseLogs[d.id] = { sleep:4, mode:cfg.exerciseMode||EX_MODES[0][0], min:Number(cfg.exerciseMin)||45, rpe:'Moderate', pullups:0, dips:0, pushups:0, core:0, notes:'', logged:false };
      return TELC.state.exerciseLogs[d.id];
    }
    
    TELC._implViews = TELC._implViews || {};
    function loadScript63Direct() {
      if (TELC._implViews && TELC._implViews.family && TELC._implViews.exercise) return Promise.resolve(true);
      return new Promise(function (resolve) {
        var existing = document.querySelector('script[data-module="lazy-family-and-exercise-views-v2490"]');
        if (existing) {
          existing.addEventListener('load', function () { resolve(true); }, { once: true });
          setTimeout(function () { resolve(true); }, 120);
          return;
        }
        var s = document.createElement('script');
        s.src = './modules/63-lazy-family-and-exercise-views-v2490.js';
        s.async = false;
        s.setAttribute('data-module', 'lazy-family-and-exercise-views-v2490');
        s.addEventListener('load', function () { resolve(true); }, { once: true });
        s.addEventListener('error', function () { resolve(false); }, { once: true });
        (document.body || document.head).appendChild(s);
      });
    }
    function ensureLazyLifeViews63() {
      if (TELC._implViews && TELC._implViews.family && TELC._implViews.exercise) return Promise.resolve(true);
      if (TELC.PillarLoader && typeof TELC.PillarLoader.ensureBundle === 'function') {
        return TELC.PillarLoader.ensureBundle('life_extensions').then(function () {
          return (TELC._implViews && TELC._implViews.family) ? true : loadScript63Direct();
        });
      }
      return loadScript63Direct();
    }
    TELC._ensureLazyLifeViews63 = ensureLazyLifeViews63;

    TELC.views.exercise = function () {
      if (TELC._implViews && typeof TELC._implViews.exercise === 'function') {
        return TELC._implViews.exercise();
      }
      ensureLazyLifeViews63().then(function () {
        if (TELC.state && TELC.state.activeTab === 'exercise' && typeof TELC.renderMain === 'function') {
          TELC.renderMain();
        }
      });
      return renderPendingSlot('💪 Exercise & Longevity Studio', 'Loading Exercise Studio…');
    };

/* ---------------- TAB 5: FAMILY ---------------- */
    /* __V225_FAMILY_HUB_VIEW__ */
    /* __V226_LOC_GAMES_SETTINGS__ */
    var DEF_HOME_LOC = { city:'Bremen', district:'Burglesum', postalCountry:'28717, Germany', radius:'local_15km', transport:'Car + Stroller/Carrier', localNotes:'', lat:53.167, lon:8.733, resolvedLabel:'Burglesum, Bremen', updatedAt:0 };
    TELC.registerDefaults({ familyDailyPlans:{}, familyExtraTasks:{}, familyPinnedTasks:{}, familyComboHistory:{}, familyHomeLocation:DEF_HOME_LOC, familyBoardGames:[], familyComboFavorites:[], familyRejectedIdeas:[] });

    var WX_LS_KEY = 'telc_local_weather_v1', _wxBusy = false, _lastRandGame = '';
    var RAD_LABELS = { walk_15m:'Walking / Stroller (15–20m)', local_15km:'Local Area (10–15 km)', region_40km:'Regional Outing (30–45 km)' };
    function wmoDesc(c) {
      var n = Number(c) || 0;
      if (n === 0) return '☀️ Clear'; if (n <= 3) return '⛅ Partly Cloudy'; if (n <= 48) return '🌫️ Foggy';
      if (n <= 57) return '🌦️ Drizzle'; if (n <= 67) return '🌧️ Rain'; if (n <= 77) return '❄️ Snow';
      if (n <= 82) return '🌦️ Rain Showers'; if (n <= 86) return '🌨️ Snow Showers'; return '⛈️ Stormy';
    }
    function getHomeLoc() { return Object.assign({}, DEF_HOME_LOC, (TELC.state && TELC.state.familyHomeLocation) || {}); }
    function getAreaLabel(loc) { var l = loc || getHomeLoc(); return [l.district, l.city].filter(Boolean).join(', ') || l.resolvedLabel || 'Local Area'; }
    function readWxCache() { try { var r = window.localStorage && window.localStorage.getItem(WX_LS_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
    function fetchLiveWeather(forceToast) {
      if (_wxBusy) return;
      var loc = getHomeLoc(), lat = Number(loc.lat) || 53.167, lon = Number(loc.lon) || 8.733;
      _wxBusy = true;
      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset&timezone=auto&forecast_days=1';
      fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
        _wxBusy = false;
        var cur = d.current || {}, dy = d.daily || {}, t = Math.round(Number(cur.temperature_2m) || 0), fl = Math.round(Number(cur.apparent_temperature) || t);
        var hi = dy.temperature_2m_max ? Math.round(dy.temperature_2m_max[0]) : t, lo = dy.temperature_2m_min ? Math.round(dy.temperature_2m_min[0]) : t;
        var pop = dy.precipitation_probability_max ? Number(dy.precipitation_probability_max[0]) || 0 : 0, wnd = Math.round(Number(cur.wind_speed_10m) || 0);
        var sun = (dy.sunset && dy.sunset[0] && String(dy.sunset[0]).split('T')[1]) ? String(dy.sunset[0]).split('T')[1].slice(0, 5) : '';
        var cond = wmoDesc(cur.weather_code), wet = pop >= 45 || /Rain|Drizzle|Snow|Storm/i.test(cond);
        var snap = { ts:Date.now(), lat:lat, lon:lon, temp:t, feels:fl, hi:hi, lo:lo, pop:pop, wind:wnd, sunset:sun, cond:cond, wet:wet,
          badge:cond + ' ' + t + '°C (Max ' + hi + '° • Rain ' + pop + '%' + (sun ? ' • 🌇 ' + sun : '') + ')' };
        try { if (window.localStorage) (TELC.SafeStorage ? TELC.SafeStorage.setItem(WX_LS_KEY, JSON.stringify(snap)) : localStorage.setItem(WX_LS_KEY, JSON.stringify(snap))); } catch (e) {}
        if (forceToast) TELC.showToast('🌦️ Local Weather Updated', getAreaLabel(loc) + ': ' + snap.badge, false);
        var ae = document.activeElement;
        if (!ae || (ae.tagName !== 'INPUT' && ae.tagName !== 'TEXTAREA')) { if (TELC.state.activeTab === 'family' || TELC.state.activeTab === 'settings') TELC.renderMain(); }
      }).catch(function () { _wxBusy = false; if (forceToast) TELC.showToast('Weather Offline', 'Could not reach Open-Meteo — check CSP or connection.', false); });
    }
    function getWeatherSnap(autoFetch) {
      var loc = getHomeLoc(), c = readWxCache();
      var fresh = c && Math.abs((c.lat||0) - (Number(loc.lat)||53.167)) < 0.05 && (Date.now() - (c.ts||0) < 2700000);
      if (!fresh && autoFetch !== false) setTimeout(function () { fetchLiveWeather(false); }, 60);
      return c;
    }
    function getBoardGames(onlyActive) {
      return (TELC.state.familyBoardGames || []).filter(function (g) { return g && !g.deleted && (!onlyActive || g.active !== false); });
    }
    function pickRandomBoardGame(prefDur, avoidName) {
      var act = getBoardGames(true); if (!act.length) return null;
      var pool = prefDur ? act.filter(function (g) { return Math.abs((Number(g.durTag)||35) - prefDur) <= 15; }) : [];
      if (!pool.length) pool = act;
      var nonRep = pool.filter(function (g) { return g.name !== (avoidName || _lastRandGame); });
      var chosen = (nonRep.length ? nonRep : pool)[Math.floor(Math.random() * (nonRep.length || pool.length))];
      if (chosen) _lastRandGame = chosen.name;
      return chosen;
    }
    function comboSig(type, text) { return String(type||'').toLowerCase() + '::' + String(text||'').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 90); }
    function getActiveFavorites() { return (TELC.state.familyComboFavorites || []).filter(function (f) { return f && !f.deleted; }); }

    TELC.FamLocGames = {
      RAD_LABELS:RAD_LABELS, getLoc:getHomeLoc, areaLabel:getAreaLabel, getWeather:getWeatherSnap, refreshWeather:fetchLiveWeather,
      getGames:getBoardGames, pickRandomGame:pickRandomBoardGame, sig:comboSig, getFavorites:getActiveFavorites, isWxBusy:function(){return _wxBusy;},
      promptContext: function () {
        var loc = getHomeLoc(), wx = getWeatherSnap(true), favs = getActiveFavorites().slice(0, 3);
        var parts = ['Home Area: ' + getAreaLabel(loc) + ' (' + (loc.postalCountry||'Germany') + '), Radius: ' + (RAD_LABELS[loc.radius]||loc.radius) + ', Transport: ' + (loc.transport||'Car/Walk')];
        if (loc.localNotes) parts.push('Favorite Nearby Spots: ' + loc.localNotes);
        if (wx) parts.push('Live Local Weather: ' + wx.badge + ', Wind ' + wx.wind + ' km/h (' + (wx.wet ? 'Wet/Cold — favor covered/indoor or brief rain-gear outing' : 'Good window for outdoor fresh air before ' + (wx.sunset||'dusk')) + ')');
        if (favs.length) parts.push('Family Favorites style: ' + favs.map(function (f) { return f.text.slice(0, 55); }).join(' | '));
        return parts.join(' | ');
      },
      renderSettingsPanel: function () {
        var loc = getHomeLoc(), wx = getWeatherSnap(true), games = getBoardGames(false), actCnt = getBoardGames(true).length;
        return '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">' +
          '<div class="cd space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-sm font-extrabold">📍 Home Location &amp; Live Weather</h3>' +
            '<span class="tg ' + (wx ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-950') + '">' + esc(wx ? (getAreaLabel(loc) + ' • ' + wx.badge) : (getAreaLabel(loc) + ' • Weather pending')) + '</span></div>' +
            '<p class="text-xs text-slate-500">Guides local surrounding-area outings, seasonal events, and weather-smart indoor/outdoor Family AI suggestions.</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">' +
              '<div><label class="font-bold block mb-1">City / Town</label><input id="fl-city" type="text" value="' + esc(loc.city) + '" placeholder="Bremen" class="in" /></div>' +
              '<div><label class="font-bold block mb-1">District / Area</label><input id="fl-dist" type="text" value="' + esc(loc.district) + '" placeholder="Burglesum" class="in" /></div>' +
              '<div><label class="font-bold block mb-1">Postal &amp; Country</label><input id="fl-post" type="text" value="' + esc(loc.postalCountry) + '" placeholder="28717, Germany" class="in" /></div></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">' +
              '<div><label class="font-bold block mb-1">Surrounding Radius</label><select id="fl-rad" class="sl w-full">' + Object.keys(RAD_LABELS).map(function (k) { return '<option value="' + k + '" ' + (loc.radius === k ? 'selected' : '') + '>' + esc(RAD_LABELS[k]) + '</option>'; }).join('') + '</select></div>' +
              '<div><label class="font-bold block mb-1">Transport &amp; Baby Gear</label><input id="fl-trans" type="text" value="' + esc(loc.transport) + '" placeholder="Car, Walk, Stroller / Carrier" class="in" /></div></div>' +
            '<div class="text-xs"><label class="font-bold block mb-1">Favorite Nearby Parks, Pools, Woods or Family Spots (Optional)</label><input id="fl-notes" type="text" value="' + esc(loc.localNotes) + '" placeholder="e.g., Knoops Park, Lesum riverfront, local library, indoor pool..." class="in" /></div>' +
            '<div class="flex flex-wrap justify-between items-center gap-2 pt-1"><span class="text-[11px] font-mono text-slate-400">Coords: ' + Number(loc.lat||0).toFixed(3) + ', ' + Number(loc.lon||0).toFixed(3) + '</span>' +
              '<div class="flex gap-1.5"><button type="button" data-act="fl-wx-refresh" class="bg">🔄 Weather</button><button type="button" data-act="fl-save-loc" class="bp">💾 Save Location &amp; Sync Weather</button></div></div></div>' +
          '<div class="cd space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-sm font-extrabold">🎲 Our Family Board Games Shelf (' + actCnt + '/' + games.length + ' Active)</h3>' +
            (!games.length ? '<button type="button" data-act="fl-bg-seed" class="ba !py-1 !px-2.5 !text-[11px]">✨ + Load 8 Classics</button>' : '') + '</div>' +
            '<p class="text-xs text-slate-500">Add one game or paste a comma-separated list (e.g., <em>Uno, Catan, Ticket to Ride, Dobble</em>). Used by <strong>🎲 Board Games</strong> (manual or random) and <strong>✨ Surprise Mix</strong>!</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-4 gap-1.5 text-xs">' +
              '<input id="fl-bg-name" type="text" placeholder="Game name (or comma-separated list)..." class="in sm:col-span-2" />' +
              '<select id="fl-bg-dur" class="sl"><option value="20">⚡ 15–20m</option><option value="35" selected>⏱️ 30–45m</option><option value="60">🌟 60m+</option></select>' +
              '<select id="fl-bg-vibe" class="sl">' + ['Family','Strategy','Quick / Card','Co-op / Team','Kids + Parents'].map(function (v) { return '<option value="' + v + '">' + v + '</option>'; }).join('') + '</select></div>' +
            '<div class="flex justify-between items-center"><button type="button" data-act="nav" data-tab="family" class="bg !py-1 !px-2.5 !text-[11px]">👨‍👩‍👦‍👦 Go to Family Tab →</button><button type="button" data-act="fl-bg-add" class="bp">+ Add to Shelf</button></div>' +
            '<div class="space-y-1.5 max-h-64 overflow-y-auto">' + (games.length ? games.map(function (g) {
              var on = g.active !== false;
              return '<div class="sc !p-2 flex items-center justify-between gap-2 text-xs ' + (on ? '' : 'opacity-55') + '"><div class="min-w-0 truncate"><button type="button" data-act="fl-bg-tog" data-id="' + esc(g.id) + '" class="mr-1.5 font-extrabold ' + (on ? 'text-emerald-700' : 'text-slate-400') + '" title="Toggle active in random picker">' + (on ? '✓' : '○') + '</button><strong>' + esc(g.name) + '</strong> <span class="tg bg-slate-100 text-slate-700 ml-1">' + (g.durTag||35) + 'm • ' + esc(g.vibe||'Family') + '</span></div><button type="button" data-act="fl-bg-del" data-id="' + esc(g.id) + '" class="bg !py-0.5 !px-2 !text-[11px] !text-rose-700 shrink-0" title="Remove game">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button></div>';
            }).join('') : '<div class="sc text-xs text-slate-400 text-center py-5">Your shelf is empty — type/paste your games above or tap ✨ + Load 8 Classics!</div>') + '</div></div></div>';
      }
    };

        /* __V2490_MP2_FAMILY_VIEW_DELEGATING_STUB__ */
    var famUi = TELC._famUiShared = {
      cType:'mom_relief', cDur:35, cIdx:{}, drafts:{}, autoTried:{}, bgPick:'random',
      memTypes:{ wife:'mixed', son12:'mixed', son8:'mixed', baby5m:'mixed' },
      stagedMember:{}, stagedCombo:null,
      ownOpen:false, ownText:'', ownStar:false, editId:'',
      libOpen:false, libTab:'fav', libType:'ALL', libQ:'', favNoteId:'', delAskId:''
    };
    var _earlyFamHub = TELC._famHub = TELC._earlyFamHubRef = TELC._famHub || {};

    TELC.views.family = function () {
      if (TELC._implViews && typeof TELC._implViews.family === 'function') {
        return TELC._implViews.family();
      }
      ensureLazyLifeViews63().then(function () {
        if (TELC.state && TELC.state.activeTab === 'family' && typeof TELC.renderMain === 'function') {
          TELC.renderMain();
        }
      });
      return renderPendingSlot('👨‍👩‍👦‍👦 Marriage & Fatherhood Studio', 'Loading Family Studio…');
    };

    /* Lazy action proxies so any cold-boot trigger (Sidebars / Command Palette) auto-loads Mod 63 */
    (["ex-mode", "ex-sleep", "ex-rep", "ex-done", "ex-adapt", "fam-tog-auto-ai", "fam-ai-daily", "fam-mem-ai", "fam-mem-accept", "fam-mem-reject", "fam-mem-dismiss", "fam-dedupe-card", "fam-add-task", "fam-del-task", "fam-hide-base", "fam-pin-text", "fam-unpin", "fam-combo-type", "fam-combo-dur", "fam-combo-nav", "fam-combo-push", "fam-own-tog", "fam-own-cancel", "fam-combo-edit", "fam-own-save", "fam-bg-play-now", "fam-bg-reroll", "fam-lib-tog", "fam-lib-tab", "fam-fav-tog", "fam-fav-unstar", "fam-fav-note-tog", "fam-fav-note-save", "fam-do-today", "fam-hist-del-ask", "fam-hist-del-no", "fam-hist-del-yes", "fam-idea", "fam-combo-accept", "fam-combo-reject", "fam-combo-dismiss"]).forEach(function (ak) {
      if (!TELC.actions[ak]) {
        var stubFn = function (el, ev) {
          var extraArgs = Array.prototype.slice.call(arguments);
          ensureLazyLifeViews63().then(function () {
            if (TELC.actions[ak] && !TELC.actions[ak]._isLazy63Stub) {
              TELC.actions[ak].apply(TELC, extraArgs);
            }
          });
        };
        stubFn._isLazy63Stub = true;
        TELC.actions[ak] = stubFn;
      }
    });

    /* ---------------- SEPARATE SETTINGS MENU (AI, Audio, Schedule, Backup & Telemetry) ---------------- */
    TELC.views.settings = function () {
      var st = TELC.state, d = curDay(), cfg = dayCfg(d), sub = st.settingsSubTab || 'ai', hk = !!(st.geminiKey && st.geminiKey.trim());
      var panel = '';
      if (sub === 'ai') {
        panel = '<div class="cd space-y-3.5"><div class="flex justify-between items-center"><span class="tg ' + (hk ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900') + '">' + (hk ? '✓ Gemini Connected (' + esc(st.geminiModel) + ')' : 'Offline Rule Grader Active') + '</span></div>' +
          '<h3 class="text-base font-extrabold">✨ AI Settings (Google Gemini Examiner &amp; Coach)</h3>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-3"><div><label class="block text-xs font-bold mb-1">Google Gemini API Key (Stored Locally Only)</label><div class="flex gap-1.5"><input id="set-key" type="' + (showKeyPlain ? 'text' : 'password') + '" value="' + esc(st.geminiKey||'') + '" placeholder="AIzaSy..." class="in font-mono" /><button type="button" data-act="tog-key" class="bg shrink-0">' + (showKeyPlain ? 'Hide' : 'Show') + '</button></div></div>' +
          '<div><label class="block text-xs font-bold mb-1">Gemini Model</label><select id="set-mod" class="sl w-full">' + ['gemini-2.5-flash','gemini-2.0-flash','gemini-2.5-pro'].map(function (m) { return '<option value="' + m + '" ' + (st.geminiModel===m?'selected':'') + '>' + m + '</option>'; }).join('') + '</select></div></div>' +
          '<div><label class="block text-xs font-bold mb-1">Personal Coaching Note</label><input id="set-note" type="text" value="' + esc(st.aiCoachNote||'') + '" placeholder="e.g., Focus on B1 lock + B2 connectors and practical family examples." class="in" /></div>' +
          '<div class="flex flex-wrap justify-between gap-2 pt-2 border-t border-slate-100"><div class="flex gap-2"><button type="button" data-act="save-ai" class="bp">💾 Save AI Settings</button><button type="button" data-act="test-ai" class="bd">' + (TELC.isBusy('ai-ping') ? '⏳ Testing...' : '⚡ Test Connection') + '</button></div><button type="button" data-act="clr-ai" class="bg !text-rose-700">Clear Key</button></div>' +
          (aiTestMsg ? '<div class="sc text-xs font-semibold">' + esc(aiTestMsg) + '</div>' : '') + '</div>';
      /* __V230_MP2_ICONS_AND_BRAND__ */
      /* __V233_MP1_GOAL_LEXICON_PREWARM__ */
      } else if (sub === 'goal') {
        panel = TELC.GoalEngine ? TELC.GoalEngine.renderSettingsPanel() : '';
      } else if (sub === 'theme') {
        panel = TELC.Brand ? TELC.Brand.renderSettingsPanel() : '';
      } else if (sub === 'family_loc') {
        panel = TELC.FamLocGames.renderSettingsPanel();
      } else if (sub === 'audio') {
        panel = '<div class="cd space-y-3"><h3 class="text-base font-extrabold">🔔 Gentle Chime, Snooze &amp; Notifications</h3><div class="flex flex-wrap gap-2">' +
          '<button type="button" data-act="toggle-chime" class="' + (st.chimeEnabled ? 'bp !bg-emerald-600' : 'bg') + '">' + (st.chimeEnabled ? '🔔 Gentle Chime: ON' : '🔕 Gentle Chime: OFF') + '</button>' +
          '<button type="button" data-act="test-toast" class="bp">🎵 Test Chime &amp; 10m Snooze Toast</button>' +
          '<button type="button" data-act="req-notif" class="bg">Browser Notifications (' + esc(TELC.getNotifStatus()) + ')</button></div></div>';
      } else if (sub === 'schedule') {
        panel = '<div class="cd space-y-3"><h3 class="text-base font-extrabold">🗓️ Schedule Anchors for ' + esc(d.label) + '</h3><div class="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">' +
          [['wakeTime','Wake'],['breakfastTime','Breakfast'],['lunchTime','Lunch'],['exerciseTime','Exercise'],['dinnerTime','Protected Wall'],['bedTime','Bedtime']].map(function (f) { return '<div><label class="font-bold block mb-1">' + f[1] + '</label><input type="time" value="' + esc(cfg[f[0]]) + '" data-cfg="' + f[0] + '" class="in" /></div>'; }).join('') +
          '</div><label class="inline-flex items-center gap-2 text-xs font-bold"><input type="checkbox" data-cfg-bool="anchorMeals" ' + (cfg.anchorMeals ? 'checked' : '') + ' /> Lock Meals to Anchored Clock Times</label></div>';
      } else {
        var modRows = Array.prototype.slice.call(document.querySelectorAll('script[data-module]')).map(function (s) {
          var nm = s.getAttribute('data-module'), src = s.getAttribute('src') || ('module:' + nm);
          var kb = s.getAttribute('data-kb') || ((s.textContent || '').length / 1024).toFixed(1);
          var ms = TELC.metrics.pluginsMounted[nm];
          return '<div class="sc flex items-center justify-between text-xs"><span class="font-mono font-bold">module="' + esc(nm) + '" <span class="text-slate-400">(' + esc(kb) + ' KB' + (ms !== undefined ? ' • ' + ms + 'ms' : '') + ')</span></span><button type="button" data-act="copy-mod" data-kind="module" data-nm="' + esc(src) + '" class="bg !py-1 !px-2 !text-[11px]">📋 Path</button></div>';
        });
        var packMap = TELC.packManifest || {};
        var packRows = Object.keys(packMap).map(function (p) {
          var ms = TELC.metrics.packsLoaded[p], inRam = Object.prototype.hasOwnProperty.call(TELC.cache, p);
          return '<div class="sc flex items-center justify-between text-xs"><span class="font-mono font-bold">pack="' + esc(p) + '" <span class="text-slate-400">(' + packMap[p] + ' KB • ' + (inRam ? ('active ' + (ms || 0) + 'ms') : 'sleeping on disk — 0 KB RAM') + ')</span></span><button type="button" data-act="copy-mod" data-kind="pack" data-nm="./packs/' + esc(p) + '.pack.js" class="bg !py-1 !px-2 !text-[11px]">📋 Path</button></div>';
        });
        var scripts = packRows.concat(modRows).join('');
        panel = '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-3"><h3 class="text-sm font-extrabold">💾 Full JSON Backup, Restore &amp; Custom Study Cartridges</h3><p class="text-xs text-slate-500">Exports 100% of your 27-day sprint, vocab, verbs, sentences, faith, exercise &amp; family logs—or load a custom JSON drill cartridge into Study Hub!</p>' +
          '<div class="flex flex-wrap gap-2"><button type="button" data-act="export-json" class="bp">⬇️ Export Backup</button><label class="bg cursor-pointer">⬆️ Import Backup<input id="imp-json" type="file" accept="application/json" class="hidden" /></label><label class="ba cursor-pointer">📦 Load JSON Study Cartridge<input id="imp-cart" type="file" accept="application/json" class="hidden" /></label></div></div>' +
          '<div class="cd space-y-2"><div class="flex justify-between items-center"><h3 class="text-sm font-extrabold">⚡ Micro-Kernel Performance Telemetry</h3><span class="tg bg-emerald-100 text-emerald-900">Boot: ' + TELC.metrics.bootMs + 'ms • Writes: ' + TELC.metrics.writes + '</span></div><div class="space-y-1.5">' + scripts + '</div></div></div>';
      }
      return renderTimerBanner() + '<div class="space-y-3"><div class="bg-slate-900 text-white rounded-2xl p-3.5 flex justify-between items-center"><h2 class="text-base font-extrabold">⚙️ Standfest Settings</h2><button type="button" data-act="toggle-settings" class="bg !bg-slate-800 !text-white !border-slate-700">&larr; Back</button></div>' +
        '<div class="flex flex-wrap gap-1.5">' + [['ai','✨ AI Settings'],['goal','🎯 Exam & C1 Goal'],['theme','🎨 Theme & Brand'],['family_loc','🏡 Location & Games'],['audio','🔔 Audio & Alerts'],['schedule','🗓️ Schedule'],['backup','💾 Backup, Cartridges & Telemetry']].map(function (t) { return '<button type="button" data-act="set-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bd' : 'bg') + '">' + t[1] + '</button>'; }).join('') + '</div>' + panel + '</div>';
    };

    /* ---------------- RENDER SHELL, ROUTER & SINGLE DELEGATED DRAG-DROP ---------------- */
    function renderShell() {
      var st = TELC.state, d = curDay();
      var b = document.getElementById('hdr-phase-badge'); if (b) b.textContent = d.isExamDay ? 'EXAM DAY • Phase 4' : 'Phase ' + d.phase + ' • ' + d.label;
      var sel = document.getElementById('day-select');
      var sig = CORE.days.length + ':' + (CORE.days[0] && CORE.days[0].id) + ':' + (CORE.days[CORE.days.length-1] && CORE.days[CORE.days.length-1].id);
      if (sel && sel.getAttribute('data-v22-sig') !== sig) {
        sel.setAttribute('data-v22-sig', sig);
        sel.innerHTML = CORE.days.map(function (x) { return '<option value="' + x.id + '">' + esc(x.label + ' • ' + x.shortDate + (x.isExamDay ? ' ★ EXAM' : x.isMock ? ' 🎯 ' + x.mockLabel : x.isHoliday ? ' 🎄 ' + x.holidayName : '')) + '</option>'; }).join('');
      }
      if (sel) sel.value = st.selectedDayId;
      /* __V230_MP3_DUOTONE_UI__ */
      var cb = document.getElementById('btn-hdr-chime');
      if (cb) cb.innerHTML = (TELC.icon ? TELC.icon(st.chimeEnabled ? 'bell' : 'bellOff') : (st.chimeEnabled ? '🔔' : '🔕')) + '<span>' + (st.chimeEnabled ? 'ON' : 'OFF') + '</span>';
      var dot = document.getElementById('hdr-ai-dot'); if (dot) dot.className = 'w-2 h-2 rounded-full ' + ((st.geminiKey && st.geminiKey.trim()) ? 'bg-emerald-400' : 'bg-amber-400');
      var top = document.getElementById('top-nav'), bot = document.getElementById('bottom-nav');
      if (top) top.innerHTML = NAV.map(function (t) { var on = st.activeTab === t.id, ic = TELC.icon ? TELC.icon(t.id, 'sf-ico-lg') : t.icon; return '<button type="button" data-act="nav" data-tab="' + t.id + '" title="' + esc(t.title || t.label) + '" class="py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 ' + (on ? 'border-indigo-400 text-white bg-slate-900/80' : 'border-transparent text-slate-400 hover:text-slate-200') + '"><span class="inline-flex items-center">' + ic + '</span><span>' + esc(t.label) + '</span></button>'; }).join('');
      if (bot) bot.innerHTML = NAV.map(function (t) { var on = st.activeTab === t.id, ic = TELC.icon ? TELC.icon(t.id, 'sf-ico-lg') : t.icon; return '<button type="button" data-act="nav" data-tab="' + t.id + '" class="py-2 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ' + (on ? 'text-indigo-300 bg-slate-900 border-t-2 border-indigo-400' : 'text-slate-400') + '"><span class="text-sm leading-none inline-flex items-center">' + ic + '</span><span>' + esc(t.short) + '</span></button>'; }).join('');
    }

    TELC.renderMain = function () {
      renderShell();
      if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
      var main = document.getElementById('app-main'); if (!main) return;
      try {
        main.innerHTML = (TELC.views[TELC.state.activeTab] || TELC.views.command)();
        if (TELC.state.activeTab === 'command') syncV234StickyFlow();
        if (TELC.state.activeTab === 'study' && TELC.StudioTTS && TELC.StudioTTS.schedulePrewarm) TELC.StudioTTS.schedulePrewarm();
      }
      catch (e) { main.innerHTML = '<div class="cd !border-rose-300 !bg-rose-50 text-xs space-y-2"><div class="font-extrabold text-rose-900">View Recovery (' + esc(TELC.state.activeTab) + ')</div><div>' + esc(e.message || String(e)) + '</div><button type="button" data-act="nav" data-tab="command" class="bp">Return to Command</button></div>'; }
    };
    TELC.renderCurrentScope = function () {
      if (TELC.state.activeTab === 'study' && document.getElementById('study-stage')) TELC.renderStudyStage();
      else TELC.renderMain();
    };

    function moveBlock(from, to) {
      if (TELC.DaySolver && TELC.DaySolver.reorderCard) { var d0 = curDay(), act = (TELC.DaySolver.solve(d0).activeBlocks || []); if (from >= 0 && to >= 0 && from < act.length && to < act.length && from !== to) TELC.DaySolver.reorderCard(d0, act[from].id, act[to].id, to > from); return; }
      var d = curDay(), sch = buildSchedule(d);
      if (to < 0 || to >= sch.blocks.length || from === to) return;
      var movedBlk = sch.blocks[from], crossedBlk = sch.blocks[to];
      var ids = sch.blocks.map(function (b) { return b.id; }), mv = ids.splice(from, 1)[0];
      ids.splice(to, 0, mv);
      TELC.state.dayBlockOrders[d.id] = ids;
      if (movedBlk) {
        var mo = getBlockOv(d.id, movedBlk.id, true);
        mo.pinned = false;
        delete mo.startMin;
      }
      if (crossedBlk && crossedBlk.pinned && !crossedBlk.isDone) {
        var co = getBlockOv(d.id, crossedBlk.id, true);
        co.pinned = false;
        delete co.startMin;
      }
      var ovMap = getDayOvMap(d.id, false);
      ids.forEach(function (id) {
        var blk = sch.blocks.filter(function (x) { return x.id === id; })[0];
        if (blk && !blk.isDone && !blk.pinned && ovMap[id]) delete ovMap[id].startMin;
      });
      TELC.saveState(); TELC.renderMain();
    }

    /* Single Delegated Drag-and-Drop on #app-main (With Interactive Control Guard!) */
    var dragIdx = null, noDragTarget = false, mainEl = document.getElementById('app-main');
    mainEl.addEventListener('pointerdown', function (e) {
      noDragTarget = Boolean(e.target && e.target.closest && e.target.closest('input, select, textarea, button, label, [data-no-drag]'));
    });
    mainEl.addEventListener('dragstart', function (e) {
      var c = e.target && e.target.closest ? e.target.closest('.sched-card') : null;
      if (noDragTarget || !c || c.classList.contains('is-skipped') || (e.target && e.target.closest && e.target.closest('input, select, textarea, button, [data-no-drag]'))) {
        e.preventDefault();
        return;
      }
      dragIdx = Number(c.getAttribute('data-bidx'));
      c.classList.add('dragging');
    });
    mainEl.addEventListener('dragover', function (e) { var c = e.target.closest('.sched-card'); if (c && dragIdx !== null) { e.preventDefault(); c.classList.add('drag-over'); } });
    mainEl.addEventListener('dragleave', function (e) { var c = e.target.closest('.sched-card'); if (c) c.classList.remove('drag-over'); });
    mainEl.addEventListener('dragend', function () { dragIdx = null; noDragTarget = false; Array.prototype.forEach.call(mainEl.querySelectorAll('.sched-card'), function (c) { c.classList.remove('dragging', 'drag-over'); }); });
    mainEl.addEventListener('drop', function (e) { var c = e.target.closest('.sched-card'); if (c && dragIdx !== null) { e.preventDefault(); c.classList.remove('drag-over'); moveBlock(dragIdx, Number(c.getAttribute('data-bidx'))); dragIdx = null; } });

    function syncAiDom() {
      var k = document.getElementById('set-key'), m = document.getElementById('set-mod'), n = document.getElementById('set-note');
      if (k) TELC.state.geminiKey = k.value.trim(); if (m) TELC.state.geminiModel = m.value; if (n) TELC.state.aiCoachNote = n.value.trim();
      TELC.saveState(true);
    }

    /* O(1) Action Router */
    TELC.registerActions({
      /* __V233_MP2_TODAY_NOW_RECLAIM__ */
      'nav': function (el) {
        var tb = el.getAttribute('data-tab');
        TELC.state.lastPrimaryTab = tb; TELC.state.activeTab = tb;
        if (tb === 'study') TELC.state.studySubTab = 'teachermode';
        TELC.saveState(); TELC.renderMain();
        if (tb === 'command' && TELC.state.selectedDayId === getTodayId() && TELC.scheduleScrollToNowSlot) {
          TELC.scheduleScrollToNowSlot(true);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      'v233-jump-today-now': function () {
        var today = getTodayId();
        if (TELC.rebuildDynamicSprintDays) TELC.rebuildDynamicSprintDays();
        if (CORE.days.some(function (d) { return d.id === today; })) TELC.state.selectedDayId = today;
        TELC.state.v22LifeDateId = today;
        TELC.state.activeTab = 'command'; TELC.state.lastPrimaryTab = 'command';
        TELC.saveState(); TELC.renderMain();
        if (TELC.scheduleScrollToNowSlot) TELC.scheduleScrollToNowSlot(true);
      },
      'day-step': function (el) { var ni = Math.max(0, Math.min(CORE.days.length-1, curDay().idx + Number(el.getAttribute('data-d')))); TELC.state.selectedDayId = CORE.days[ni].id; TELC.saveState(); TELC.renderMain(); },
      'toggle-chime': function () { TELC.state.chimeEnabled = !TELC.state.chimeEnabled; TELC.saveState(); if (TELC.state.chimeEnabled) TELC.playGentleChime(); TELC.renderMain(); },
      'toggle-settings': function () { if (TELC.state.activeTab === 'settings') TELC.state.activeTab = TELC.state.lastPrimaryTab || 'command'; else { TELC.state.lastPrimaryTab = TELC.state.activeTab; TELC.state.activeTab = 'settings'; } TELC.saveState(); TELC.renderMain(); },
      'set-sub': function (el) { TELC.state.settingsSubTab = el.getAttribute('data-sub'); aiTestMsg = ''; TELC.saveState(); TELC.renderMain(); },
      'tog-key': function () { syncAiDom(); showKeyPlain = !showKeyPlain; TELC.renderMain(); },
      'save-ai': function () { syncAiDom(); aiTestMsg = TELC.state.geminiKey ? '✓ Saved Gemini API Key & Model.' : 'Saved (Offline Rule Mode).'; TELC.showToast('AI Settings Saved', aiTestMsg, false); TELC.renderMain(); },
      'clr-ai': function () { TELC.state.geminiKey = ''; aiTestMsg = 'Key cleared.'; TELC.saveState(true); TELC.renderMain(); },
      'test-ai': function () {
        syncAiDom(); if (!TELC.state.geminiKey) { aiTestMsg = '✗ Paste your Gemini API key first.'; TELC.renderMain(); return; }
        var t0 = Date.now();
        TELC.callAI({ taskId:'ai-ping', maxTokens:100, system:'Warm telc German coach.', prompt:'Reply in 1 short German sentence confirming connection.' }, function (txt, err) {
          aiTestMsg = err ? '✗ ' + err : '✓ Connected in ' + ((Date.now()-t0)/1000).toFixed(1) + 's: ' + txt; TELC.renderMain();
        });
      },
      'test-toast': function () { TELC.showToast('Block Complete!', 'Stand up, stretch, or snooze 10 minutes.', true); },
      'req-notif': function () { try { if (window.Notification) window.Notification.requestPermission().then(TELC.renderMain); } catch (e) {} },
      'study-sub': function (el) { TELC.state.studySubTab = el.getAttribute('data-sub'); TELC.saveState(); TELC.renderStudyStage(); },
      'v2381-tog-desk-rail': function () {
        hideStudyRailTooltip();
        if (TELC.RailLayout) TELC.RailLayout.toggle('studyDeskRailMode');
        else { TELC.state.studyRailCollapsed = (TELC.state.studyRailCollapsed === false); TELC.saveState(false, true); }
        TELC.renderStudyStage();
      },
      'v2381-tog-rail-autohover': function () {
        hideStudyRailTooltip();
        TELC.state.studyRailAutoHover = !TELC.state.studyRailAutoHover;
        TELC.saveState(false, true);
        TELC.renderStudyStage();
        TELC.showToast(
          TELC.state.studyRailAutoHover ? '⚡ Sidebar Auto-Hover: ON' : '💬 Sidebar Auto-Hover: OFF',
          TELC.state.studyRailAutoHover ? 'Hover the 54px icon rail to glide open full titles.' : 'Stays 54px compact with floating icon tooltips.',
          false
        );
      },
      'v2381-phone-open-drawer': function () {
        v2381StudyUi.phoneDrawerOpen = true;
        var drHost = document.getElementById('v2381-phone-drawer-host');
        if (drHost) drHost.innerHTML = buildPhoneSlideDrawerInnerHtml(getStudyTabList());
        else TELC.renderMain();
      },
      'v2381-phone-close-drawer': function () {
        v2381StudyUi.phoneDrawerOpen = false;
        var drHost = document.getElementById('v2381-phone-drawer-host');
        if (drHost) drHost.innerHTML = '';
      },
      'v2381-phone-set-rail': function (el) {
        var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
        v2381StudyUi.phoneDrawerOpen = false;
        TELC.state.phoneStudyRailMode = mode;
        TELC.saveState(false, true);
        TELC.renderStudyStage();
      },
      'jump-study': function (el) {
        var sub = el.getAttribute('data-sub') || 'teachermode';
        TELC.state.activeTab = 'study'; TELC.state.lastPrimaryTab = 'study'; TELC.state.studySubTab = sub;
        if (TELC.autoStartTaskTimer) {
          var d0 = curDay(), sch0 = buildSchedule(d0), b0 = (sch0.activeBlocks || []).filter(function (x) { return x.pillar === 'study' && !(TELC.state.dayBlocksDone[d0.id] || {})[x.id]; })[0];
          TELC.autoStartTaskTimer({ blockId: b0 ? b0.id : '', studyMod: sub, pillarTab: 'study', durMin: b0 ? b0.dur : 25, label: b0 ? b0.title : ('German Study: ' + sub) });
        }
        TELC.saveState(); TELC.renderMain(); window.scrollTo({top:0,behavior:'smooth'});
      },
      /* __V224_FAITH_DEEPLINKS__ */
      'jump-dest': function (el) {
        var t = el.getAttribute('data-jtab'), s = el.getAttribute('data-jsub'), u = el.getAttribute('data-juid'), o = el.getAttribute('data-joral'), dg = el.getAttribute('data-jdiag'), fs = el.getAttribute('data-jfsec');
        /* Q5A: Automatically start sticky top header Focus Timer for the schedule card being entered! */
        try {
          var cardEl = el && el.closest ? el.closest('.sched-card[data-bid]') : null;
          var bid = (el && el.getAttribute('data-bid')) || (cardEl && cardEl.getAttribute('data-bid')) || '';
          var dNow = curDay(), doneNow = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dNow.id]) || {};
          if (TELC.autoStartTaskTimer) {
            var schNow = buildSchedule(dNow);
            var blkObj = bid ? (schNow.blocks || []).filter(function (x) { return x.id === bid; })[0] : null;
            if (!blkObj && t) {
              blkObj = (schNow.activeBlocks || []).filter(function (x) {
                return !doneNow[x.id] && Array.isArray(x.links) && x.links.some(function (lk) { return lk.tab === t && (!s || lk.sub === s); });
              })[0] || null;
            }
            if (blkObj && !doneNow[blkObj.id]) {
              TELC.autoStartTaskTimer({ blockId: blkObj.id, studyMod: s || '', pillarTab: t || 'command', durMin: blkObj.dur || 25, label: blkObj.title });
            } else if (t === 'study' && s) {
              TELC.autoStartTaskTimer({ blockId: '', studyMod: s, pillarTab: 'study', durMin: 25, label: 'German Study: ' + s });
            }
          }
        } catch (e) {}
        TELC.state.activeTab = t; TELC.state.lastPrimaryTab = t;
        if (s) TELC.state.studySubTab = s;
        if (o && s === 'oral') { TELC.state.activeOralCat = o; TELC.state.activeOralIdx = 0; }
        if (s === 'teachermode') {
          if (dg === '1') { TELC.state.tmActiveView = 'diagnostic'; }
          else if (u) { TELC.state.tmActiveUnitId = u; TELC.state.tmActiveView = 'lesson'; }
        }
        TELC.saveState(); TELC.renderMain();
        if (t === 'faith' && fs && fs !== 'faith-sec-morning') {
          var tryScroll = function (attempt) {
            var targetEl = document.getElementById(fs);
            if (targetEl && TELC.scrollToFaithSection) TELC.scrollToFaithSection(fs);
            else if (attempt < 4) setTimeout(function () { tryScroll(attempt + 1); }, 35);
          };
          requestAnimationFrame(function () { tryScroll(0); });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        if (dg === '1' && s === 'teachermode') {
          var stg = document.getElementById('study-stage');
          if (stg && (stg.textContent || '').trim().length < 40) { TELC.state.tmActiveView = 'overview'; TELC.renderStudyStage(); stg = document.getElementById('study-stage'); }
          var dBtn = stg && stg.querySelector('[data-view="diagnostic"], [data-view="diag"], [data-tab="diagnostic"], [data-act="tm-diag"], [data-act="tm-diagnostic"], [data-act="tm-open-diag"]');
          if (!dBtn && stg) {
            var bs = stg.querySelectorAll('button[data-act]');
            for (var i = 0; i < bs.length; i++) {
              var bt = (bs[i].textContent || '').trim(), ba = bs[i].getAttribute('data-act') || '';
              if (/diagnostic/i.test(bt) && !/grade|submit|reset|clear|retake|finish/i.test(bt + ' ' + ba)) { dBtn = bs[i]; break; }
            }
          }
          if (dBtn) dBtn.click();
        }
      },
      'open-corrections': function () { TELC.state.activeTab = 'study'; TELC.state.studySubTab = 'corrections'; TELC.saveState(); TELC.renderMain(); },
      'v2381-open-redrill': function () {
        var actIds = (TELC.state.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).slice(0, 10).map(function (x) { return x.id; });
        TELC.state.activeTab = 'study';
        TELC.state.lastPrimaryTab = 'study';
        TELC.state.studySubTab = 'corrections';
        redrill = actIds.length
          ? { active: true, ids: actIds, answers: {}, results: null }
          : { active: false, ids: [], answers: {}, results: null };
        TELC.saveState();
        TELC.renderMain();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      'apply-preset': function (el) {
        var p = PRESETS[el.getAttribute('data-preset')], d = curDay();
        if (p) {
          TELC.state.dayConfigs[d.id] = Object.assign({}, p);
          var ovMap = getDayOvMap(d.id, false), doneM = TELC.state.dayBlocksDone[d.id] || {};
          Object.keys(ovMap).forEach(function (bid) {
            if (!doneM[bid]) delete ovMap[bid];
            else { delete ovMap[bid].dur; delete ovMap[bid].startMin; delete ovMap[bid].pinned; delete ovMap[bid].skipped; }
          });
          if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
          TELC.saveState(); TELC.renderMain();
        }
      },
      'toggle-finetune': function () {
        TELC.state.myDaySettingsOpen = !Boolean(TELC.state.myDaySettingsOpen || showFineTune);
        showFineTune = TELC.state.myDaySettingsOpen;
        TELC.saveState();
        TELC.renderMain();
      },
      'v234-preset-filt': function (el) {
        TELC.state.dayPresetFilter = el.getAttribute('data-filt') || 'all';
        TELC.saveState();
        TELC.renderMain();
      },
      'v234-trip-sub': function (el) {
        var d = curDay(), c = dayCfg(d);
        c.tripSubType = el.getAttribute('data-sub') === 'sameday' ? 'sameday' : 'overnight';
        c.id = 'custom';
        TELC.saveState(true);
        TELC.renderMain();
      },
      'v235-tog-cmd-brief': function () {
        v235CmdUi.briefOpen = !v235CmdUi.briefOpen;
        TELC.renderMain();
      },
      'v235-tog-cmd-rhythm': function () {
        v235CmdUi.rhythmOpen = !v235CmdUi.rhythmOpen;
        TELC.renderMain();
      },
      'v235-tog-phone-comp': function () {
        v235CmdUi.compOpen = !v235CmdUi.compOpen;
        TELC.renderMain();
      },
      'v235-tog-oral-coach': function () {
        v235CmdUi.oralCoachOpen = !v235CmdUi.oralCoachOpen;
        TELC.renderStudyStage();
      },
      'v235-tog-fam-tools': function () {
        v235CmdUi.famToolsOpen = !v235CmdUi.famToolsOpen;
        TELC.renderMain();
      },
      'v238-clear-card-more': function () {
        v235CmdUi.cardMore = {};
      },
      'v235-card-more': function (el) {
        var bid = el.getAttribute('data-bid') || '';
        if (!bid) return;
        v235CmdUi.cardMore[bid] = !v235CmdUi.cardMore[bid];
        TELC.renderMain();
      },
      'v234-tog-sticky-exp': function () {
        var isPhone = document.documentElement.getAttribute('data-device') === 'phone';
        var bar = document.getElementById('v234-sticky-flow');
        if (isPhone) {
          TELC.state.stickyFlowExpanded = !TELC.state.stickyFlowExpanded;
          if (bar) bar.classList.toggle('is-phone-expanded', Boolean(TELC.state.stickyFlowExpanded));
          TELC.saveState();
        } else {
          v234DesktopMini = !v234DesktopMini;
          if (bar) bar.classList.toggle('is-mini-forced', v234DesktopMini);
        }
      },
      'reset-order': function () {
        var d = curDay();
        delete TELC.state.dayBlockOrders[d.id];
        if (TELC.state.dayBlockOverrides) delete TELC.state.dayBlockOverrides[d.id];
        if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
        dayCfg(d).anchorMeals = true;
        TELC.saveState(); TELC.renderMain();
      },
      'toggle-block': function (el) {
        var d = curDay(), id = d.id, b = el.getAttribute('data-bid');
        var sch = buildSchedule(d), blk = (sch.allBlocks || sch.blocks).filter(function (x) { return x.id === b; })[0];
        TELC.state.dayBlocksDone[id] = TELC.state.dayBlocksDone[id] || {};
        var nextDone = !TELC.state.dayBlocksDone[id][b];
        TELC.state.dayBlocksDone[id][b] = nextDone;
        var ov = getBlockOv(id, b, true);
        if (nextDone && blk && !blk.skipped) { ov.frozenStartMin = blk.startMin; ov.frozenDur = blk.dur; ov.completedAtMin = getSnapNowMin(); } else { delete ov.frozenStartMin; delete ov.frozenDur; delete ov.completedAtMin; }
        if (b === 'faith') { TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; TELC.state.dayHabits[id].faith = nextDone; }
        if (b === 'faith_eve_devo') { TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; TELC.state.dayHabits[id].sleep = nextDone; }
        TELC.saveState(); TELC.renderMain();
      },
      'sched-tog-edit': function (el) {
        var bid = el.getAttribute('data-bid');
        if (openSchedEditors[bid]) commitCardTimeInputs(bid);
        openSchedEditors[bid] = !openSchedEditors[bid];
        TELC.renderMain();
      },
      'sched-apply-time': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var bid = el.getAttribute('data-bid');
        commitCardTimeInputs(bid);
        TELC.renderMain();
      },
      'sched-nudge': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var bid = el.getAttribute('data-bid');
        commitCardTimeInputs(bid);
        nudgeBlockDur(curDay(), bid, Number(el.getAttribute('data-d')) || 0);
        TELC.renderMain();
      },
      'sched-pin': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid');
        commitCardTimeInputs(bid);
        var sch = buildSchedule(d), blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        if (!blk) return;
        var ov = getBlockOv(d.id, bid, true), nextPin = !blk.pinned;
        ov.pinned = nextPin;
        if (nextPin) ov.startMin = blk.startMin;
        else delete ov.startMin;
        TELC.saveState(); TELC.renderMain();
      },
      'sched-skip': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), sch = buildSchedule(d);
        var blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        if (!blk) return;
        var ov = getBlockOv(d.id, bid, true), nextSkip = !blk.skipped;
        ov.skipped = nextSkip;
        if (!nextSkip && !ov.pinned) delete ov.startMin;
        clearDownstreamUnpinnedStarts(d, sch.blocks, bid);
        TELC.saveState(); TELC.renderMain();
      },
      'sched-shift-now': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), snap = getSnapNowMin();
        setBlockStartTime(d, bid, snap);
        var sch = buildSchedule(d), blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        var actualRange = blk ? (blk.startHm + '–' + blk.endLabel) : m2hm(snap);
        TELC.renderMain();
        TELC.showToast('📍 Block Moved to ' + actualRange, 'Downstream unpinned blocks rippled automatically.', false);
      },
      'sched-start-now': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), snap = getSnapNowMin();
        setBlockStartTime(d, bid, snap);
        var sch = buildSchedule(d), blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        if (blk) {
          var t = TELC.activeTimer;
          var lk0 = (blk.links || [])[0]; t.mode = 'run'; t.label = blk.title; t.blockId = blk.id; t.studyMod = (lk0 && lk0.tab === 'study' ? lk0.sub : '') || blk.targetTab || ''; t.pillarTab = (lk0 && lk0.tab) || blk.pillar || 'command'; t.dayId = d.id; t.totalSec = Math.round(blk.dur * 60); t.remainingSec = t.totalSec; t.running = true;
        }
        TELC.renderMain();
        if (blk) TELC.showToast('▶ Started at ' + blk.startHm + '–' + blk.endLabel, blk.title + ' (' + blk.dur + 'm Focus Clock active).', false);
      },
      'sched-reset-card': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), ovMap = getDayOvMap(d.id, false);
        if (ovMap[bid]) {
          if (TELC.state.dayBlocksDone[d.id] && TELC.state.dayBlocksDone[d.id][bid]) {
            ovMap[bid] = { frozenStartMin: ovMap[bid].frozenStartMin, frozenDur: ovMap[bid].frozenDur };
          } else {
            delete ovMap[bid];
          }
        }
        TELC.saveState(); TELC.renderMain();
      },
      'sched-resume-now': function () { resumeFromNow(curDay()); },
      'sched-catch-back': function () { catchBackSchedule(curDay()); },
      'sched-reset-times': function () {
        var d = curDay();
        if (TELC.SchedHistory && TELC.SchedHistory.fullResetToStartOfDay) {
          TELC.SchedHistory.fullResetToStartOfDay(d.id, d.label);
          return;
        }
        if (TELC.state.dayBlockOverrides) delete TELC.state.dayBlockOverrides[d.id];
        if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
        if (TELC.state.dayFlowCursor) delete TELC.state.dayFlowCursor[d.id];
        if (TELC.state.dayCatchCompress) delete TELC.state.dayCatchCompress[d.id];
        if (TELC.state.dayCardOrder) delete TELC.state.dayCardOrder[d.id];
        if (TELC.state.dayBlockOrders) delete TELC.state.dayBlockOrders[d.id];
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('↺ Schedule Times Reset', 'Restored preset times, anchors & cleared Rollover overrides for ' + d.label + '.', false);
      },
      'move-block': function (el) { moveBlock(Number(el.getAttribute('data-idx')), Number(el.getAttribute('data-idx')) + Number(el.getAttribute('data-dir'))); },
      'toggle-habit': function (el) { var id = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()).id, hk = el.getAttribute('data-hk'); TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; var nx = !TELC.state.dayHabits[id][hk]; TELC.state.dayHabits[id][hk] = nx; if (hk === 'faith' || hk === 'sleep') { var bid = hk === 'faith' ? 'faith' : 'faith_eve_devo'; TELC.state.dayBlocksDone[id] = TELC.state.dayBlocksDone[id] || {}; TELC.state.dayBlocksDone[id][bid] = nx; } TELC.saveState(); TELC.renderMain(); },
      'start-timer': function (el) { var m = Number(el.getAttribute('data-dur'))||25; if (TELC.autoStartTaskTimer) TELC.autoStartTaskTimer({ durMin: m, label: el.getAttribute('data-lbl') || 'Focus Timer', studyMod: TELC.state.activeTab === 'study' ? TELC.state.studySubTab : '', pillarTab: TELC.state.activeTab }); TELC.renderMain(); },
      'timer-toggle': function () { TELC.activeTimer.running = !TELC.activeTimer.running; TELC.renderMain(); },
      'timer-add5': function () { TELC.activeTimer.remainingSec += 300; TELC.activeTimer.totalSec += 300; TELC.renderMain(); },
      'timer-stop': function () { TELC.activeTimer.mode = null; TELC.activeTimer.running = false; TELC.activeTimer.blockId = ''; TELC.activeTimer.studyMod = ''; if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom(); TELC.renderMain(); },
      'ins-umlaut': function (el) {
        var ch = el.getAttribute('data-ch'), inp = TELC.lastDeInput;
        if (inp && document.body.contains(inp)) {
          var s = inp.selectionStart || inp.value.length, e = inp.selectionEnd || inp.value.length;
          inp.value = inp.value.slice(0, s) + ch + inp.value.slice(e);
          inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus();
          try { inp.setSelectionRange(s + 1, s + 1); } catch (err) {}
        }
      },
      'step-cnt': function (el) { var ck = el.getAttribute('data-ck'), mx = Number(el.getAttribute('data-mx'))||99; TELC.state[ck] = Math.max(0, Math.min(mx, (Number(TELC.state[ck])||0) + Number(el.getAttribute('data-d')))); TELC.saveState(); TELC.renderStudyStage(); },
      'tog-map': function (el) { var m = el.getAttribute('data-m'); TELC.state.mapDone[m] = !TELC.state.mapDone[m]; TELC.saveState(); TELC.renderStudyStage(); },
      'flg-map': function (el) { var m = el.getAttribute('data-m'); TELC.state.mapFlag[m] = !TELC.state.mapFlag[m]; TELC.saveState(); TELC.renderStudyStage(); },
      'tog-phase': function (el) { var pk = el.getAttribute('data-pk'); TELC.state.phaseChecks[pk] = !TELC.state.phaseChecks[pk]; TELC.saveState(); TELC.renderStudyStage(); },
      'jump-day': function (el) { TELC.state.selectedDayId = el.getAttribute('data-dayid'); TELC.state.activeTab = 'command'; TELC.saveState(); TELC.renderMain(); },
      'jump-day-stay': function (el) { TELC.state.selectedDayId = el.getAttribute('data-dayid'); TELC.saveState(); TELC.renderMain(); },
      'tog-sbles': function (el) { var l = el.getAttribute('data-lid'); TELC.state.sbLessonDone[l] = !TELC.state.sbLessonDone[l]; TELC.saveState(); TELC.renderStudyStage(); },
      'sbq-pick': function (el) { TELC.state.sbQuizAnswers[el.getAttribute('data-qk')] = Number(el.getAttribute('data-oi')); TELC.saveState(); TELC.renderStudyStage(); },
      'grade-sbq': function (el) {
        var lid = el.getAttribute('data-lid');
        var pool = (TELC.state.sbAiLesson ? [TELC.state.sbAiLesson] : []).concat(CORE.lessons);
        var les = pool.filter(function (l) { return l && l.id === lid; })[0]; if (!les) return;
        var loc = (les.quiz || []).map(function (q, qi) {
          var pk = TELC.state.sbQuizAnswers[lid + '-' + qi], ok = pk === q.ans;
          return { ok: ok, category: 'Word Order', original: q.q.replace('___', pk != null ? q.opts[pk] : '(blank)'), correctedTagged: q.q.replace('___', '{y:' + q.opts[q.ans] + '}'), correctedPlain: q.q.replace('___', q.opts[q.ans]), quizPrompt: q.q, quizAnswer: q.opts[q.ans], explanation: q.why };
        });
        TELC.gradeDrill({ mod: 'lessons', source: 'Sprachbausteine: ' + (les.label || les.title), taskContext: les.title, userInput: loc.map(function (x) { return x.original; }).join('\n'), localItems: loc, taskId: 'sbq-' + lid }, function (html) { TELC.aiOutputs.grades['sbq_' + lid] = html; TELC.renderStudyStage(); });
      },
      'rst-cloze': function () { TELC.state.sbClozeAnswers = {}; delete TELC.aiOutputs.grades.cloze; TELC.saveState(); TELC.renderStudyStage(); },
      'grade-cloze': function () {
        var actC = resolveActiveCloze(TELC.state), gaps = (actC.segs || []).filter(function (s) { return typeof s === 'object'; });
        var loc = gaps.map(function (g) { var c = TELC.state.sbClozeAnswers[g.id], ok = c !== undefined && Number(c) === g.ans; return { ok:ok, category:g.cat, original:g.cue.replace('___', c!==undefined?g.opts[c]:'(blank)'), correctedTagged:g.cue.replace('___','{y:'+g.opts[g.ans]+'}'), correctedPlain:g.cue.replace('___',g.opts[g.ans]), quizPrompt:g.cue, quizAnswer:g.opts[g.ans], explanation:g.why }; });
        TELC.gradeDrill({ mod:'cloze', source:'Sprachbausteine Cloze', taskContext:actC.title, userInput:loc.map(function(x){return x.original;}).join('\n'), localItems:loc, taskId:'cloze-g' }, function (html) { TELC.aiOutputs.grades.cloze = html; TELC.renderStudyStage(); });
      },
      'ai-cloze': function () {
        var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(st.clozeAiData && Array.isArray(st.clozeAiData.segs));
        if (SS && SS.isLocked('cloze', hasAi)) { TELC.showToast('🔒 Assigned Cloze Protected', 'Tap "🔓 Manual Override" first to generate a new AI Cloze.', false); return; }
        if (SS) SS.stashIfTeacher('cloze', st.clozeAiData);
        var wk = (TELC.v19AnalyzeWeaknesses && TELC.v19AnalyzeWeaknesses()) || { ranked:[] };
        var focus = (wk.ranked || []).slice(0, 2).map(function (x) { return x.cat; }).join(' & ') || 'Connectors, Prepositions & Relative Pronouns';
        var sys = 'Create 1 realistic telc Deutsch B1/B2 Sprachbausteine Teil 1 email with exactly 6 numbered markers {{1}} .. {{6}} testing "' + focus + '". Return ONLY JSON: {"title":"telc Sprachbausteine: <topic>","emailWithMarkers":"Sehr geehrte ... {{1}} ... {{6}} ... Mit freundlichen Grüßen","gaps":[{"num":1,"opts":["optA","optB","optC"],"ans":0,"cat":"Word Order|Prepositions|Cases|Articles|Conjugation","cue":"short clause with ___","why":"1-line grammar signal"}]}.';
        TELC.callAI({ taskId:'cloze-ai', expectJson:true, maxTokens:1600, system:sys, prompt:'Author an interactive 6-gap German email (housing, school, travel, club, work, or appointment) targeting: ' + focus }, function (js, err) {
          if (err === 'NO_KEY') { TELC.openAiModal(); return; }
          var compiled = TELC.compileClozeJson(js);
          if (compiled) {
            compiled.src = '🧪 Custom AI Cloze (' + focus + ')';
            st.clozeAiData = compiled; st.sbClozeAnswers = {}; delete TELC.aiOutputs.grades.cloze;
            if (SS) SS.assign('cloze', compiled.src, compiled.title, false);
            TELC.saveState(true); TELC.renderStudyStage();
            TELC.showToast('✨ Interactive 6-Gap Cloze Ready', compiled.title, false);
          } else TELC.showToast('AI Cloze Notice', err || 'Could not compile interactive gaps — please retry.', false);
        });
      },
      'tog-card': function (el) { var id = el.getAttribute('data-cid'); TELC.state.drillDone[id] = !TELC.state.drillDone[id]; TELC.saveState(); TELC.renderStudyStage(); },
      'grade-card': function (el) {
        var id = el.getAttribute('data-cid'), pool = resolveActiveCards(TELC.state).concat(CORE.cards);
        var c = pool.filter(function (x) { return x && x.id === id; })[0], txt = (TELC.state.drillTexts[id]||'').trim();
        if (!c || !txt) { TELC.showToast('Write Sentences First', 'Type your German sentences before grading.', false); return; }
        TELC.gradeDrill({ mod:'drills', source:'7 Repair Cards: '+c.title, taskContext:c.rule + ' | ' + c.task, userInput:txt, hasFreeText:true, taskId:'card-'+id }, function (html) { TELC.aiOutputs.grades['card_'+id] = html; TELC.renderStudyStage(); });
      },
      'tog-lp': function (el) { var lk = el.getAttribute('data-lk'); TELC.state.writeLeitpunkte[lk] = !TELC.state.writeLeitpunkte[lk]; TELC.saveState(); TELC.renderStudyStage(); },
      'save-brief': function () {
        var wp = resolveActiveBrief(TELC.state), tv = (TELC.state.writeDrafts[wp.id] || '').trim();
        if (!tv) { TELC.showToast('Empty Draft', 'Write your German letter first before saving.', false); return; }
        var res = upsertSavedLetter(wp, tv, null);
        TELC.saveState(true); TELC.renderStudyStage();
        TELC.showToast(res.added ? '💾 Letter Saved' : '✓ Already Saved (Updated)', res.added ? 'Added to your Saved Letters vault.' : 'Exact letter already exists — updated timestamp without duplicating!', false);
      },
      'copy-brief': function () { var wp = resolveActiveBrief(TELC.state); TELC.copyTextSafe(TELC.state.writeDrafts[wp.id] || ''); TELC.showToast('Copied', 'Brief copied to clipboard.', false); },
      'grade-brief': function () {
        var wp = resolveActiveBrief(TELC.state), tv = (TELC.state.writeDrafts[wp.id] || '').trim();
        if (!tv) { TELC.showToast('Empty Draft', 'Write your German email first.', false); return; }
        TELC.gradeDrill({ mod:'write', source:'Briefe: ' + wp.title, taskContext:wp.lvl + ' — ' + wp.desc + ' | 4 Leitpunkte: ' + (wp.pts || []).join('; '), userInput:tv, hasFreeText:true, taskId:'brief' }, function (html, res, cap) {
          TELC.aiOutputs.grades['brief_' + wp.id] = html; TELC.aiOutputs.grades.brief = html;
          var gSnap = res ? {
            score: Math.round(Number(res.score) || 0), band: String(res.band || 'B1 Track'),
            aiMeta: String(res._aiMeta || (res.offline ? 'Offline Rule' : 'Gemini AI')),
            sum: String(res.summary || '').slice(0, 260), upg: String(res.modelUpgradeTagged || '').slice(0, 620),
            errs: (cap || res.corrections || []).slice(0, 12).map(function (c) { return [String(c.category||'Grammar'), String(c.original||''), String(c.correctedTagged||c.correctedPlain||''), String(c.explanation||'')]; })
          } : null;
          var sv = upsertSavedLetter(wp, tv, gSnap);
          if (sv.item) briefUi.openGrade[sv.item.id] = true;
          TELC.saveState(true); TELC.renderStudyStage();
        });
      },
      'ins-rm': function (el) {
        var rm = el.getAttribute('data-rm') || '', OS = TELC.OralStudio;
        if (OS.ui.mode !== 'langua') {
          OS.ui.draft = ((OS.ui.draft || '').trim() + ' ' + rm).trim() + ' ';
          var li = document.getElementById('oral-live-in'); if (li) { li.value = OS.ui.draft; li.focus(); return; }
        } else {
          var ok = OS.resolveTopic(TELC.state).ok;
          TELC.state.oralNotes[ok] = (TELC.state.oralNotes[ok] ? TELC.state.oralNotes[ok] + '\n' : '') + rm + ' ';
          TELC.saveState();
        }
        TELC.renderStudyStage();
      },
      'grade-oral': function () {
        var rt = TELC.OralStudio.resolveTopic(TELC.state), ok = rt.ok, cur = rt.cur, sp = (TELC.state.oralNotes[ok]||'').trim();
        if (!sp) { TELC.showToast('Paste Langua Transcript First', 'Paste your Langua transcript or spoken lines first.', false); return; }
        TELC.gradeDrill({ mod:'oral', source:'Oral (' + rt.lvl + ' ' + cur.title + ')', taskContext:cur.cue + ' | Cues: ' + (cur.pts||[]).join('; '), userInput:sp, hasFreeText:true, taskId:'oral' }, function (html) { TELC.aiOutputs.grades['oral_' + ok] = html; TELC.renderStudyStage(); });
      },
      'tog-corr': function (el) { var id = el.getAttribute('data-id'); (TELC.state.correctionsLog||[]).forEach(function (x) { if (x.id === id) x.mastered = !x.mastered; }); TELC.saveState(); TELC.renderStudyStage(); },
      'seed-corrs': function () {
        TELC.logCorrections('Briefe', [
          { category:'Cases', original:'mit meine drei Söhne', correctedTagged:'mit {yp:meinen drei Söhnen}', correctedPlain:'mit meinen drei Söhnen', quizPrompt:'Ich gehe mit ___ (meine drei Söhne) spazieren.', quizAnswer:'meinen drei Söhnen', explanation:'"mit" triggers Dativ Plural (-en + noun -n).' },
          { category:'Word Order', original:'weil unser Baby hat nicht geschlafen', correctedTagged:'{y:weil} {n:unser Baby} nicht {y:geschlafen hat}', correctedPlain:'weil unser Baby nicht geschlafen hat', quizPrompt:'..., weil unser Baby kaum geschlafen ___ (haben).', quizAnswer:'hat', explanation:'"weil" kicks auxiliary "hat" to the end.' },
          { category:'Prepositions', original:'freue mich über Ihre Antwort', correctedTagged:'freue mich {y:auf} {f:Ihre Antwort}', correctedPlain:'freue mich auf Ihre Antwort', quizPrompt:'Ich freue mich ___ Ihre baldige Antwort!', quizAnswer:'auf', explanation:'Future reply takes "sich freuen auf + Akk".' }
        ]); TELC.renderStudyStage();
      },
      'rd-start': function () { redrill = { active:true, ids:(TELC.state.correctionsLog||[]).filter(function(x){return !x.mastered;}).slice(0,10).map(function(x){return x.id;}), answers:{}, results:null }; TELC.renderStudyStage(); },
      'rd-close': function () { redrill.active = false; TELC.renderStudyStage(); },
      'rd-check': function () {
        var rm = {}, cnt = 0;
        (TELC.state.correctionsLog||[]).forEach(function (it) {
          if (redrill.ids.indexOf(it.id) === -1) return;
          var u = TELC.normAns(redrill.answers[it.id]||''), ok = u && (u === TELC.normAns(it.quizAnswer) || u === TELC.normAns(it.correctedPlain));
          rm[it.id] = { ok:ok }; if (ok) { it.mastered = true; cnt++; }
        });
        redrill.results = rm; TELC.saveState(); if (TELC.completeStudySessionAuto) TELC.completeStudySessionAuto('corrections', 85, { silentToast: true }); TELC.showToast('Re-Drill Checked', cnt + ' correction(s) mastered & session marked complete!', false); TELC.renderStudyStage();
      },
      /* Universal DrillEngine Actions */
      'de-clear': function (el) { var uk = el.getAttribute('data-uk'), cfg = DE.activeConfigs[uk]; if (!cfg) return; var m = TELC.state[cfg.stateKey]||{}; if (cfg.items) cfg.items.forEach(function(i){delete m[i.id];}); if (cfg.cols) cfg.cols.forEach(function(c){cfg.rows.forEach(function(_,ri){delete m[uk+'_'+c.id+'_'+ri];});}); delete TELC.aiOutputs.grades[uk]; delete TELC.aiOutputs.cells[uk]; TELC.saveState(); TELC.renderStudyStage(); },
      'de-grade': function (el) { var cfg = DE.activeConfigs[el.getAttribute('data-uk')]; if (cfg) DE.gradeFillList(cfg, cfg.onGraded); },
      'de-grade-grid': function (el) { var cfg = DE.activeConfigs[el.getAttribute('data-uk')]; if (cfg) DE.gradeGrid(cfg, cfg.onGraded); },
      'de-tile': function (el) {
        var sk = el.getAttribute('data-sk'), uk = el.getAttribute('data-uk'), id = el.getAttribute('data-id'), tok = el.getAttribute('data-tok');
        var cur = String((TELC.state[sk]||{})[id]||'').trim();
        var nxt = !cur ? tok.charAt(0).toUpperCase()+tok.slice(1) : /^[.,!?]$/.test(tok) ? cur+tok : tok==='/' ? cur+' /' : /[.!?\/]$/.test(cur) ? cur+' '+tok.charAt(0).toUpperCase()+tok.slice(1) : cur+' '+tok;
        TELC.state[sk] = TELC.state[sk] || {}; TELC.state[sk][id] = nxt;
        if (TELC.aiOutputs.cells[uk]) delete TELC.aiOutputs.cells[uk][id];
        TELC.saveState();
        var inp = document.querySelector('[data-de-in="'+sk+'"][data-de-id="'+id+'"]'); if (inp) { inp.value = nxt; inp.classList.remove('ok','er'); }
      },
      'de-tile-undo': function (el) {
        var sk = el.getAttribute('data-sk'), id = el.getAttribute('data-id'), cur = String((TELC.state[sk]||{})[id]||'').trim();
        var nxt = /[.,!?]$/.test(cur) && cur.length > 1 && cur.charAt(cur.length-2) !== ' ' ? cur.slice(0,-1).trim() : (cur.lastIndexOf(' ')===-1 ? '' : cur.slice(0,cur.lastIndexOf(' ')).trim());
        TELC.state[sk][id] = nxt; TELC.saveState();
        var inp = document.querySelector('[data-de-in="'+sk+'"][data-de-id="'+id+'"]'); if (inp) inp.value = nxt;
      },
      'de-tile-clr': function (el) { var sk = el.getAttribute('data-sk'), id = el.getAttribute('data-id'); if (TELC.state[sk]) TELC.state[sk][id] = ''; TELC.saveState(); var inp = document.querySelector('[data-de-in="'+sk+'"][data-de-id="'+id+'"]'); if (inp) inp.value = ''; },
      /* Faith, Exercise, Family & Backup Actions */
      'faith-ai-depth': function (el) {
        var mode = el.getAttribute('data-v') === 'deep' ? 'deep' : 'fast';
        if (TELC.aiCfg) TELC.aiCfg.faithAiDepth = mode;
        try {
          if (window.localStorage) {
            var cur = JSON.parse(window.localStorage.getItem('telc_personal_ai_v1') || '{}');
            cur.faithAiDepth = mode;
            (TELC.SafeStorage ? TELC.SafeStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)) : localStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)));
          }
        } catch (e) {}
        TELC.showToast(mode === 'deep' ? '📖 Faith AI: Deep Study Mode' : '⚡ Faith AI: Fast Mode (~1–2s)', mode === 'deep' ? 'Routes ESV Q&A & Prayer Wall reflections to Balanced/Deep models.' : 'Uses fastest Flash model for quick questions & auto-escalates complex ones.', false);
        TELC.renderMain();
      },
      'faith-jump-sec': function (el) { TELC.scrollToFaithSection(el.getAttribute('data-fsec')); },
      'faith-ask': function (el) {
        if (TELC.isBusy('faith-qa')) return;
        var q = el.getAttribute('data-q') || (document.getElementById('faith-q-in') ? document.getElementById('faith-q-in').value : TELC.state.faithQuestionDraft);
        q = String(q || '').trim(); if (!q) return;
        var force = el.getAttribute('data-force') === '1', nq = normFaithQ(q);
        var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay());
        var list = TELC.state.faithQA[d.id] = getCleanFaithQA(d.id);
        var tr = (TELC.BibleReader && TELC.BibleReader.getTr) ? TELC.BibleReader.getTr() : (TELC.state.bibleTranslation || 'ESV');
        var isDeep = Boolean(TELC.aiCfg && TELC.aiCfg.faithAiDepth === 'deep');
        var hitIdx = -1;
        list.forEach(function (it, idx) { if (hitIdx === -1 && normFaithQ(it.q) === nq) hitIdx = idx; });
        var hit = hitIdx !== -1 ? list[hitIdx] : null;
        var canUpgrade = Boolean(hit && ((!hit.ai && TELC.hasPersonalKey && TELC.hasPersonalKey()) || (isDeep && hit.depth !== 'deep')));
        if (hit && !force && !canUpgrade) {
          if (hitIdx > 0) { list.splice(hitIdx, 1); list.unshift(hit); TELC.saveState(); }
          TELC.state.faithQuestionDraft = ''; _hiQaNorm = nq;
          TELC.renderMain(); setTimeout(function () { _hiQaNorm = ''; }, 1800);
          TELC.showToast('✓ Loaded from Saved Q&A', 'Instant cache recall — tap 🔄 on the card anytime to regenerate.', false);
          return;
        }
        var mSlotQ = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'morning') : null;
        var actScripture = (mSlotQ && mSlotQ.scripture) || d.scripture;
        var actTheme = (mSlotQ && mSlotQ.planId !== 'plan_default_sprint') ? (mSlotQ.title + ' — ' + mSlotQ.theme) : d.devoTheme;
        var off = '📖 ' + actScripture + ' (' + tr + ' — ' + actTheme + ')\n• Theme: ' + ((mSlotQ && mSlotQ.theme) || d.esvSum) + '\n• Fatherhood Application: ' + d.esvMed;
        var sys = 'Warm orthodox Christian Bible study coach (' + tr + ' translation) for a 42yo husband and dad of 3 sons (Juandré 12y, Divan 8y, baby Daniel 5m) in Bremen. ' + (isDeep ? 'Provide rich historical/literary context, 2–3 synthesized ' + tr + ' cross-references, and thoughtful marriage & fatherhood application (<220 words)' : 'Explain context, ' + tr + ' cross-references, and practical application concisely (<130 words)') + ' without reproducing long copyrighted passages.';
        TELC.callAI({ taskId:'faith-qa', maxTokens:isDeep ? 1400 : 650, system:sys, prompt:'Translation: ' + tr + '. Passage: ' + actScripture + ' (' + actTheme + '). Question: ' + q }, function (txt, err) {
          var meta = (txt && !err && TELC.aiCfg && TELC.aiCfg.lastModel) ? (TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
          var entry = { q:q, a:txt || (hit && hit.a) || off, ai:Boolean((txt && !err) || (hit && hit.ai)), depth:isDeep ? 'deep' : 'fast', tr:tr, meta:meta || (hit && hit.meta) || '' };
          var curList = TELC.state.faithQA[d.id] = getCleanFaithQA(d.id);
          var cIdx = -1; curList.forEach(function (it, idx) { if (cIdx === -1 && normFaithQ(it.q) === nq) cIdx = idx; });
          if (cIdx !== -1) curList.splice(cIdx, 1);
          curList.unshift(entry);
          TELC.state.faithQuestionDraft = ''; _hiQaNorm = nq;
          TELC.saveState(); TELC.renderMain(); setTimeout(function () { _hiQaNorm = ''; }, 1800);
        });
      },
      'faith-clr-qa': function () { TELC.state.faithQA[(TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()).id] = []; TELC.saveState(); TELC.renderMain(); },
      'v221-tog-faith-blk': function (el) {
        var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay(), bid = el.getAttribute('data-bid');
        TELC.state.dayBlocksDone[d.id] = TELC.state.dayBlocksDone[d.id] || {};
        var nx = !TELC.state.dayBlocksDone[d.id][bid]; TELC.state.dayBlocksDone[d.id][bid] = nx;
        var ov = getBlockOv(d.id, bid, true), sch = buildSchedule(d), blk = (sch.allBlocks || sch.blocks).filter(function (x) { return x.id === bid; })[0];
        if (nx && blk) { ov.frozenStartMin = blk.startMin; ov.frozenDur = blk.dur; ov.completedAtMin = getSnapNowMin(); } else { delete ov.frozenStartMin; delete ov.frozenDur; delete ov.completedAtMin; }
        if (bid === 'faith_eve_devo') { TELC.state.dayHabits[d.id] = TELC.state.dayHabits[d.id] || {}; TELC.state.dayHabits[d.id].sleep = nx; }
        TELC.saveState(true); TELC.renderMain();
      },
      'v221-faith-fam-ai': function () {
        var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay();
        var fSlot = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'family') : null;
        var fRef = (fSlot && fSlot.scripture) || d.scripture;
        var fThm = (fSlot && (fSlot.theme || fSlot.title)) || d.devoTheme;
        var tr = (TELC.BibleReader && TELC.BibleReader.getTr) ? TELC.BibleReader.getTr() : 'ESV';
        TELC.state.faithFamilyDevo = TELC.state.faithFamilyDevo || {};
        var rec = TELC.state.faithFamilyDevo[d.id] = TELC.state.faithFamilyDevo[d.id] || { notes:'', prayer:'', aiPrompt:'' };
        var fb = 'Ask Juandré (12y) & Divan (8y) on ' + fRef + ': "Where do we see God\'s faithfulness in this passage, and what is one way we can encourage Mom tomorrow?" Close by praying together over your wife, Juandré, Divan, and baby Daniel.';
        TELC.callAI({ taskId:'faith-fam-ai', maxTokens:340, system:'Warm Christian dad coach for a 20:00 family devotional with wife and 3 sons: Juandré (12y), Divan (8y), and baby Daniel (5m). Give 1 engaging question for Juandré & Divan + 1 short family prayer focus (<80 words) on today\'s ' + tr + ' passage.', prompt:'Passage: ' + fRef + ' (' + fThm + ').' }, function (txt) {
          rec.aiPrompt = (txt && txt.trim()) ? txt.trim() : fb; TELC.saveState(true); TELC.renderMain();
        });
      },
      'v221-wall-push': function (el) {
        var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay(), srcK = el.getAttribute('data-src');
        var isMorn = (srcK === 'morn'), isFam = (srcK === 'fam');
        var txt = isMorn
          ? (((TELC.state.faithJournal||{})[d.id]||{}).prayer||'')
          : isFam
            ? (((TELC.state.faithFamilyDevo||{})[d.id]||{}).prayer||'')
            : (((TELC.state.faithEveningDevo||{})[d.id]||{}).gratitude||'');
        txt = String(txt).trim();
        if (!txt) { TELC.showToast('Write Note First', isMorn ? 'Write a Morning S.O.A.P. prayer first.' : isFam ? 'Write a family prayer request first.' : 'Write an evening gratitude note first.', false); return; }
        var mRef = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'morning').scripture : d.scripture;
        TELC.state.faithWallEntries = TELC.state.faithWallEntries || [];
        TELC.state.faithWallEntries.unshift({
          id:'fw_'+Date.now()+'_'+Math.floor(Math.random()*999), dateId:d.id,
          kind:(isMorn || isFam) ? 'prayer' : 'gratitude',
          tag:isMorn ? 'Marriage & Wife' : (isFam ? '3 Boys (12y, 8y, 5m)' : 'Praise & Mercy'),
          title:isMorn ? ('Morning S.O.A.P. Prayer (' + mRef + ')') : (isFam ? '20:00 Family Devotional Prayer' : 'Evening Devotional Gratitude'),
          body:txt, answered:false, answeredDate:'', answerNote:'', updatedAt:Date.now(), deleted:false
        });
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast((isMorn || isFam) ? '🙏 Sent to Prayer Wall' : '🌿 Sent to Gratitude Wall', 'Saved to your 365-day Faith Wall below.', false);
      },
      'rough-night': function () { var d = curDay(); TELC.state.dayConfigs[d.id] = Object.assign({}, PRESETS.disrupted); if (TELC.state.dayBlockOverrides) delete TELC.state.dayBlockOverrides[d.id]; if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id]; exLog(d, TELC.state.dayConfigs[d.id]).sleep = 2; TELC.state.activeTab = 'command'; TELC.saveState(); TELC.showToast('Disrupted-Night Schedule Active', '+60m morning rest, 25m midday power nap & 150m core output set.', false); TELC.renderMain(); },
      'fl-open-settings': function () { TELC.state.lastPrimaryTab = TELC.state.activeTab || 'family'; TELC.state.activeTab = 'settings'; TELC.state.settingsSubTab = 'family_loc'; TELC.saveState(); TELC.renderMain(); },
      'fl-wx-refresh': function () { TELC.FamLocGames.refreshWeather(true); },
      'fl-save-loc': function () {
        var g = function (id, fb) { var el = document.getElementById(id); return el ? el.value.trim() : fb; }, cur = TELC.FamLocGames.getLoc();
        var next = Object.assign({}, cur, { city:g('fl-city',cur.city), district:g('fl-dist',cur.district), postalCountry:g('fl-post',cur.postalCountry), radius:g('fl-rad',cur.radius), transport:g('fl-trans',cur.transport), localNotes:g('fl-notes',cur.localNotes), updatedAt:Date.now() });
        TELC.state.familyHomeLocation = next; TELC.saveState(true);
        var q = [next.district, next.city, String(next.postalCountry||'').split(',')[0]].filter(Boolean).join(' ') || next.city || 'Bremen';
        fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q) + '&count=5&language=en&format=json').then(function (r) { return r.json(); }).then(function (d) {
          var hit = (d && d.results && d.results[0]) || null;
          if (!hit && next.city) return fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(next.city) + '&count=3&language=en&format=json').then(function (r2) { return r2.json(); }).then(function (d2) { return (d2 && d2.results && d2.results[0]) || null; });
          return hit;
        }).then(function (hit) {
          if (hit && typeof hit.latitude === 'number') { next.lat = hit.latitude; next.lon = hit.longitude; next.resolvedLabel = [next.district || hit.name, hit.admin1 || hit.country].filter(Boolean).join(', '); next.updatedAt = Date.now(); TELC.state.familyHomeLocation = next; TELC.saveState(true); }
          TELC.FamLocGames.refreshWeather(true); TELC.renderMain();
        }).catch(function () { TELC.FamLocGames.refreshWeather(true); TELC.renderMain(); });
      },
      'fl-bg-add': function () {
        var nEl = document.getElementById('fl-bg-name'), dEl = document.getElementById('fl-bg-dur'), vEl = document.getElementById('fl-bg-vibe');
        var raw = nEl ? nEl.value.trim() : ''; if (!raw) { TELC.showToast('Enter Game Name', 'Type one game or a comma-separated list of games.', false); return; }
        var dur = Number(dEl ? dEl.value : 35) || 35, vibe = vEl ? vEl.value : 'Family';
        TELC.state.familyBoardGames = TELC.state.familyBoardGames || [];
        var names = raw.split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean), added = 0;
        names.forEach(function (nm, idx) {
          var ex = TELC.state.familyBoardGames.filter(function (g) { return g && String(g.name||'').toLowerCase() === nm.toLowerCase(); })[0];
          if (ex) { ex.deleted = false; ex.active = true; ex.durTag = dur; ex.vibe = vibe; ex.updatedAt = Date.now(); added++; }
          else { TELC.state.familyBoardGames.unshift({ id:'bg_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random()*999), name:nm, durTag:dur, vibe:vibe, active:true, updatedAt:Date.now(), deleted:false }); added++; }
        });
        if (nEl) nEl.value = ''; TELC.saveState(true); TELC.renderMain();
        TELC.showToast('🎲 Added ' + added + ' Game(s)', 'Ready for random or manual selection in Family Hub!', false);
      },
      'fl-bg-seed': function () {
        TELC.state.familyBoardGames = TELC.state.familyBoardGames || [];
        [['Uno',20,'Quick / Card'],['Dobble',20,'Quick / Card'],['Chess',35,'Strategy'],['Carcassonne',35,'Family'],['Labyrinth (Das verrückte Labyrinth)',35,'Family'],['Ticket to Ride (Zug um Zug)',60,'Strategy'],['Catan',60,'Strategy'],['Memory / Pairs',20,'Kids + Parents']].forEach(function (s, i) {
          TELC.state.familyBoardGames.push({ id:'bg_seed_' + i + '_' + Date.now(), name:s[0], durTag:s[1], vibe:s[2], active:true, updatedAt:Date.now(), deleted:false });
        });
        TELC.saveState(true); TELC.renderMain();
      },
      'fl-bg-tog': function (el) { var id = el.getAttribute('data-id'); (TELC.state.familyBoardGames||[]).forEach(function (g) { if (g && g.id === id) { g.active = (g.active === false); g.updatedAt = Date.now(); } }); TELC.saveState(true); TELC.renderMain(); },
      'fl-bg-del': function (el) { var id = el.getAttribute('data-id'); (TELC.state.familyBoardGames||[]).forEach(function (g) { if (g && g.id === id) { g.deleted = true; g.updatedAt = Date.now(); } }); TELC.saveState(true); TELC.renderMain(); },
      'export-json': function () {
        TELC.SafeStorage.flushAll();
        try { var b = new Blob([JSON.stringify(TELC.state, null, 2)], {type:'application/json'}), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'telc-command-backup-' + TELC.state.selectedDayId + '.json'; document.body.appendChild(a); a.click(); document.body.removeChild(a); }
        catch (e) { TELC.copyTextSafe(JSON.stringify(TELC.state)); }
        TELC.showToast('Backup Ready', 'Full 27-day state exported.', false);
      },
      'copy-mod': function (el) {
        var nm = el.getAttribute('data-nm') || '';
        TELC.copyTextSafe(nm);
        TELC.showToast('File Path Copied', 'Copied "' + nm + '" — upload just this small file in AI chats!', false);
      }
    
    
    
    });

    /* Global Delegated Listeners */
    document.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-act]'); if (!el) return;
      var fn = TELC.actions[el.getAttribute('data-act')]; if (fn) fn(el, ev);
    });

    document.addEventListener('change', function (ev) {
      var t = ev.target; if (!t) return;
      var d = curDay();
      if (t.hasAttribute('data-mock')) { TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-v235-preset-sel')) {
        if (t.value && t.value !== '__custom__' && TELC.actions['apply-preset']) {
          var val = t.value;
          TELC.actions['apply-preset']({ getAttribute: function (a) { return a === 'data-preset' ? val : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-study-sel')) {
        TELC.state.studySubTab = t.value || 'teachermode';
        TELC.saveState();
        TELC.renderStudyStage();
      }
      else if (t.hasAttribute('data-v235-sb-cat')) {
        if (TELC.actions['sb-cat']) {
          var cid = t.value;
          TELC.actions['sb-cat']({ getAttribute: function (a) { return a === 'data-cid' ? cid : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-sb-les')) {
        if (TELC.actions['sb-les']) {
          var lid = t.value;
          TELC.actions['sb-les']({ getAttribute: function (a) { return a === 'data-lid' ? lid : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-faith-jump')) {
        if (t.value && TELC.scrollToFaithSection) TELC.scrollToFaithSection(t.value);
      }
      else if (t.hasAttribute('data-v235-faith-chip')) {
        var fq = t.value;
        t.value = '';
        if (fq && TELC.actions['faith-ask']) {
          TELC.actions['faith-ask']({ getAttribute: function (a) { return a === 'data-q' ? fq : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-oral-lvl')) {
        var olvl = t.value || 'B1';
        if (TELC.actions['oral-set-lvl']) {
          TELC.actions['oral-set-lvl']({ getAttribute: function (a) { return a === 'data-lvl' ? olvl : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-oral-mode')) {
        var om = t.value || 'live';
        if (TELC.actions['oral-mode']) {
          TELC.actions['oral-mode']({ getAttribute: function (a) { return a === 'data-m' ? om : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-oral-cat')) {
        var ocat = t.value || 'teil1';
        if (TELC.actions['oral-cat']) {
          TELC.actions['oral-cat']({ getAttribute: function (a) { return a === 'data-cat' ? ocat : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-ex-mode')) {
        var emName = t.value;
        var emHit = EX_MODES.filter(function (m) { return m[0] === emName; })[0];
        if (emHit && TELC.actions['ex-mode']) {
          TELC.actions['ex-mode']({ getAttribute: function (a) { return a === 'data-mode' ? emHit[0] : (a === 'data-min' ? String(emHit[1]) : ''); } });
        }
      }
      else if (t.hasAttribute('data-fam-mem-type')) {
        var mkSel = t.getAttribute('data-fam-mem-type');
        if (mkSel && TELC._famHub) TELC._famHub.ui.memTypes[mkSel] = t.value || 'mixed';
      }
      else if (t.hasAttribute('data-v235-fam-type')) {
        TELC._famHub.ui.cType = t.value || 'mom_relief';
        TELC.renderMain();
      }
      else if (t.hasAttribute('data-v235-fam-dur')) {
        TELC._famHub.ui.cDur = Number(t.value) || 35;
        TELC.renderMain();
      }
      else if (t.id === 'day-select') { TELC.state.selectedDayId = t.value; TELC.saveState(); TELC.renderMain(); }
      else if (t.id === 'oral-topic-sel') { TELC.state.activeOralIdx = Number(t.value) || 0; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.id === 'sel-wp') { if (TELC.StudySource && TELC.StudySource.isLocked('write', Boolean(TELC.state.writeAiPrompt))) return; TELC.state.activeWritePrompt = t.value; if (TELC.StudySource && TELC.state.writeAiPrompt) TELC.StudySource.get('write').preview = true; delete TELC.aiOutputs.grades.brief; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-cloze')) { var g = t.getAttribute('data-cloze'); if (t.value==='') delete TELC.state.sbClozeAnswers[g]; else TELC.state.sbClozeAnswers[g] = Number(t.value); TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-cfilt')) { TELC.state[t.getAttribute('data-cfilt')] = t.value; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-sched-gap')) {
        if (!TELC.state.dayTransitionMin) TELC.state.dayTransitionMin = {};
        TELC.state.dayTransitionMin[d.id] = Math.max(0, Number(t.value) || 0);
        TELC.saveState(); TELC.renderMain();
      }
      else if (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end')) {
        /* v24.4.4: Wait for explicit '✓ Apply' button (or Enter) — never auto-commit while editing! */
        if (t.value) t.setAttribute('data-dirty', '1');
      }
      else if (t.hasAttribute('data-cfg-workmode')) {
        var nextWm = t.value || 'none';
        var pSrc = (TELC.PRESETS_V221 && TELC.PRESETS_V221[nextWm === 'none' ? 'standard' : nextWm]) || PRESETS.standard;
        var prevCfg = dayCfg(d);
        TELC.state.dayConfigs[d.id] = Object.assign({}, JSON.parse(JSON.stringify(pSrc)), {
          id: nextWm === 'none' ? 'standard' : nextWm,
          workMode: nextWm,
          bibleMin: nextWm === 'work_commute' ? 30 : (prevCfg.bibleMin != null ? prevCfg.bibleMin : pSrc.bibleMin),
          anchorMeals: prevCfg.anchorMeals !== false
        });
        var ovmWm = getDayOvMap(d.id, false), dnWm = TELC.state.dayBlocksDone[d.id] || {};
        Object.keys(ovmWm).forEach(function (bid) {
          if (!dnWm[bid]) delete ovmWm[bid];
        });
        TELC.saveState(true); TELC.renderMain();
      }
      else if (t.hasAttribute('data-cfg')) {
        var c = dayCfg(d), k = t.getAttribute('data-cfg');
        c[k] = (t.type==='range'||t.type==='number') ? Number(t.value) : t.value;
        c.id = 'custom';
        var ovMap = getDayOvMap(d.id, false);
        if (k === 'breakfastTime' && ovMap.breakfast) { delete ovMap.breakfast.startMin; delete ovMap.breakfast.customAnchorMin; delete ovMap.breakfast.manualAnchorMin; }
        if (k === 'breakfastMin' && ovMap.breakfast) delete ovMap.breakfast.dur;
        if ((k === 'lunchTime' || k === 'lunchMin') && ovMap.lunch) { delete ovMap.lunch.startMin; delete ovMap.lunch.customAnchorMin; delete ovMap.lunch.manualAnchorMin; delete ovMap.lunch.dur; }
        if (k === 'dinnerTime' && ovMap.dinner) { delete ovMap.dinner.startMin; delete ovMap.dinner.customAnchorMin; }
        if (k === 'exerciseTime' && ovMap.exercise) { delete ovMap.exercise.startMin; delete ovMap.exercise.manualAnchorMin; }
        if (k === 'studyMin') ['study_out1','study_rep','study_teach','study_out2','study_drill','study_inp','study_vocab'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'trainFaithMin' && ovMap.faith) delete ovMap.faith.dur;
        if (k === 'bibleMin' && ovMap.faith) delete ovMap.faith.dur;
        if (k === 'trainOutGermanMin') ['train_de_out','trip_de_out','train_work_out','trip_travel_out'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'trainRetGermanMin') ['train_de_ret','trip_de_ret','train_work_ret','trip_travel_ret'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'familyMin') ['fam_aft','fam_eve'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'exerciseMin' && ovMap.exercise) delete ovMap.exercise.dur;
        if (k === 'napMin' && ovMap.nap) delete ovMap.nap.dur;
        TELC.saveState(true); TELC.renderMain();
      }
      else if (t.hasAttribute('data-cfg-bool')) {
        var bk = t.getAttribute('data-cfg-bool');
        dayCfg(d)[bk] = !!t.checked;
        if (bk === 'anchorMeals') {
          var ovm = getDayOvMap(d.id, false);
          ['breakfast','lunch','dinner'].forEach(function (mid) { if (ovm[mid]) { delete ovm[mid].pinned; delete ovm[mid].startMin; } });
        }
        TELC.saveState(); TELC.renderMain();
      }
      else if (t.hasAttribute('data-fam-bgsel')) { var ui = TELC._famHub.ui; ui.bgPick = t.value; if (t.value !== 'random' && TELC.FamLocGames) { var g = TELC.FamLocGames.getGames(false).filter(function(x){return x.id===t.value;})[0]; if (g && g.durTag) ui.cDur = Number(g.durTag)||ui.cDur; } TELC.renderMain(); }
      else if (t.hasAttribute('data-fam-ownstar')) { TELC._famHub.ui.ownStar = !!t.checked; }
      else if (t.hasAttribute('data-fam-lib-type')) { TELC._famHub.ui.libType = t.value; TELC.renderMain(); }
      else if (t.hasAttribute('data-fchk')) { var ld = TELC.getActivePillarDay ? TELC.getActivePillarDay() : d; TELC.state.familyChecks[ld.id] = TELC.state.familyChecks[ld.id]||{}; TELC.state.familyChecks[ld.id][t.getAttribute('data-fchk')] = !!t.checked; TELC.saveState(); TELC.renderMain(); }
      else if (false) { TELC.state.familyChecks[d.id] = TELC.state.familyChecks[d.id]||{}; TELC.state.familyChecks[d.id][t.getAttribute('data-fchk')] = !!t.checked; TELC.saveState(); TELC.renderMain(); }
      else if (t.id === 'imp-json' && t.files && t.files[0]) {
        var r = new FileReader(); r.onload = function (e) { try { TELC.hydrateState(JSON.parse(e.target.result)); TELC.saveState(true); TELC.showToast('Backup Restored', 'All saved sprint & plugin progress hydrated.', false); TELC.renderMain(); } catch (err) { TELC.showToast('Invalid JSON', 'Could not parse backup.', false); } }; r.readAsText(t.files[0]);
      } else if (t.id === 'imp-cart' && t.files && t.files[0]) {
        var rc = new FileReader(); rc.onload = function (e) {
          try {
            var pack = JSON.parse(e.target.result);
            if (!pack.title || !Array.isArray(pack.items)) throw new Error('Cartridge needs "title" and "items" array.');
            pack.id = pack.id || ('c' + Date.now());
            TELC.state.customCartridges = (TELC.state.customCartridges || []).filter(function (x) { return x.id !== pack.id; });
            TELC.state.customCartridges.push(pack);
            TELC.state.activeTab = 'study'; TELC.state.studySubTab = 'cart_' + pack.id;
            TELC.saveState(true); TELC.showToast('Cartridge Mounted!', 'Loaded "' + pack.title + '" into Study Hub.', false); TELC.renderMain();
          } catch (err) { TELC.showToast('Cartridge Error', err.message, false); }
        }; rc.readAsText(t.files[0]);
      }
    });

    document.addEventListener('input', function (ev) {
      var t = ev.target; if (!t) return;
      var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay(), st = TELC.state;
      if (t.hasAttribute('data-de-in')) { var sk = t.getAttribute('data-de-in'); st[sk] = st[sk]||{}; st[sk][t.getAttribute('data-de-id')] = t.value; TELC.saveState(); }
      else if (t.id === 'write-ed') {
        st.writeDrafts[resolveActiveBrief(st).id] = t.value; TELC.saveState();
        if (TELC.LexiconBus && TELC.LexiconBus.refreshOrbitDomForInput) TELC.LexiconBus.refreshOrbitDomForInput(t);
        var wc = t.value.trim() ? t.value.trim().split(/\s+/).length : 0, b = document.getElementById('write-wc');
        if (b) { b.textContent = wc + ' words (Target 80–120)'; b.className = 'tg !text-xs ' + (wc >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'); }
      } else if (t.id === 'oral-ed') { st.oralNotes[TELC.OralStudio.resolveTopic(st).ok] = t.value; TELC.saveState(); }
      else if (t.id === 'oral-live-in') { TELC.OralStudio.ui.draft = t.value; TELC.OralStudio.ui.interim = ''; }
      else if (t.id === 'oral-howto-in') { TELC.OralStudio.ui.howToQ = t.value; }
      else if (t.id === 'oral-prep-ed') { st.oralPrepNotes = st.oralPrepNotes || {}; st.oralPrepNotes[TELC.OralStudio.resolveTopic(st).ok] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-card-in')) { st.drillTexts[t.getAttribute('data-card-in')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-rd-id')) { redrill.answers[t.getAttribute('data-rd-id')] = t.value; }
      else if (t.hasAttribute('data-mock')) { var m = t.getAttribute('data-mock'); st.mockScores[m] = st.mockScores[m]||{}; st.mockScores[m][t.getAttribute('data-mf')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-fjrn')) { var fk = t.getAttribute('data-fjrn'); st.faithJournal[d.id] = st.faithJournal[d.id]||{obs:'',app:'',prayer:''}; st.faithJournal[d.id][fk] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-ffam')) { st.faithFamilyDevo = st.faithFamilyDevo||{}; st.faithFamilyDevo[d.id] = st.faithFamilyDevo[d.id]||{notes:'',prayer:'',aiPrompt:''}; st.faithFamilyDevo[d.id][t.getAttribute('data-ffam')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-feve')) { st.faithEveningDevo = st.faithEveningDevo||{}; st.faithEveningDevo[d.id] = st.faithEveningDevo[d.id]||{gratitude:'',surrender:'',prayer:''}; st.faithEveningDevo[d.id][t.getAttribute('data-feve')] = t.value; TELC.saveState(); }
      else if (t.id === 'faith-q-in') { st.faithQuestionDraft = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-ex-in')) { var ef = t.getAttribute('data-ex-in'), lg = exLog(d, dayCfg(d)); lg[ef] = ef==='notes' ? t.value : Math.max(0, Number(t.value)||0); TELC.saveState(); }
      else if (t.hasAttribute('data-fam-draft')) { if (TELC._famHub) TELC._famHub.ui.drafts[t.getAttribute('data-fam-draft')] = t.value; }
      else if (t.hasAttribute('data-fam-ownta')) { if (TELC._famHub) TELC._famHub.ui.ownText = t.value; }
      else if (t.hasAttribute('data-fam-lib-q')) { var pos = t.selectionStart || t.value.length; TELC._famHub.ui.libQ = t.value; TELC.renderMain(); var qEl = document.querySelector('[data-fam-lib-q="1"]'); if (qEl) { qEl.focus(); try { qEl.setSelectionRange(pos, pos); } catch (e) {} } }
      else if (t.hasAttribute('data-fpnote')) { st.familyPersonNotes[d.id] = st.familyPersonNotes[d.id]||{}; st.familyPersonNotes[d.id][t.getAttribute('data-fpnote')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-fwin')) { st.dayNotes[d.id] = st.dayNotes[d.id]||{}; st.dayNotes[d.id].familyWin = t.value; TELC.saveState(); }
    });

    /* Mark inline time inputs dirty on input & auto-commit cleanly after blur or Enter without swallowing button clicks */
    document.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t && (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end'))) {
        t.setAttribute('data-dirty', '1');
      }
    });
    document.addEventListener('focusout', function (ev) {
      /* v24.4.4: Intentional no-op for data-sched-start/end so blur never triggers Rollover cascades. */
    });
    document.addEventListener('keydown', function (ev) {
      var t = ev.target;
      if (ev.key === 'Enter' && !ev.shiftKey && t && t.id === 'oral-live-in') { ev.preventDefault(); TELC.OralStudio.sendUserTurn(t.value); return; }
      if (ev.key === 'Enter' && t && t.id === 'oral-howto-in') { ev.preventDefault(); TELC.OralStudio.askHowToSay(t.value); return; }
      if (ev.key === 'Enter' && t && t.id === 'v234-scen-name') { ev.preventDefault(); if (TELC.actions['v234-save-custom-preset']) TELC.actions['v234-save-custom-preset'](); return; }
      if (ev.key === 'Enter' && t && t.id === 'fl-bg-name') { ev.preventDefault(); if (TELC.actions['fl-bg-add']) TELC.actions['fl-bg-add'](); return; }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && t && t.id === 'fam-own-ta') { ev.preventDefault(); TELC.actions['fam-own-save'](); return; }
      if (ev.key === 'Enter' && t && t.id === 'fam-fav-note-in') { ev.preventDefault(); var sb = t.parentNode && t.parentNode.querySelector('[data-act="fam-fav-note-save"]'); if (sb) TELC.actions['fam-fav-note-save'](sb); return; }
      if (ev.key === 'Enter' && t && t.hasAttribute('data-fam-draft')) { ev.preventDefault(); if (TELC.actions['fam-add-task']) TELC.actions['fam-add-task']({ getAttribute: function () { return t.getAttribute('data-fam-draft'); } }); return; }
      if (ev.key === 'Enter' && t && t.value && (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end'))) {
        ev.preventDefault();
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var bid = t.getAttribute(t.hasAttribute('data-sched-start') ? 'data-sched-start' : 'data-sched-end');
        if (commitCardTimeInputs(bid)) TELC.renderMain();
      }
    });

    /* 1-Second Clock Tick (Updates DOM Badges Only — Never Rebuilds View) */
    function tickClock() {
      var nowHm = m2hm(getNowMin());
      var lc = document.getElementById('sched-live-clock');
      if (lc) lc.textContent = isPhoneView() ? ('⏱️ ' + nowHm) : nowHm;
      var lcm = document.getElementById('sched-live-clock-mini');
      if (lcm) lcm.textContent = '⏱️ ' + nowHm;
      var el = document.getElementById('hdr-countdown');
      if (el) {
        var exIso = (TELC.state && TELC.state.examDate) || '2027-01-16', exHm = (TELC.state && TELC.state.examTime) || '08:30';
        var ep = exIso.split('-'), tp = exHm.split(':');
        var exDt = new Date(Number(ep[0])||2027, (Number(ep[1])||1)-1, Number(ep[2])||16, Number(tp[0])||8, Number(tp[1])||30, 0);
        var lblEl = document.getElementById('hdr-exam-lbl');
        if (lblEl) lblEl.textContent = 'Exam ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][exDt.getMonth()] + ' ' + exDt.getDate() + ' • ' + exHm;
        var df = exDt.getTime() - Date.now();
        el.textContent = df <= 0 ? 'EXAM TIME!' : Math.floor(df/86400000)+'d '+Math.floor((df%86400000)/3600000)+'h '+Math.floor((df%3600000)/60000)+'m';
        var _exBox = el.parentElement;
        if (_exBox && _exBox.setAttribute) {
          var _dRem = df / 86400000;
          var _stage = _dRem <= 1 ? '1d' : _dRem <= 3 ? '3d' : _dRem <= 7 ? '7d' : _dRem <= 14 ? '14d' : 'normal';
          if (_exBox.getAttribute('data-exam-stage') !== _stage) _exBox.setAttribute('data-exam-stage', _stage);
        }
      }
      var tm = TELC.activeTimer;
      if (tm.mode && tm.running) {
        tm.remainingSec--;
        if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
        var ro = document.getElementById('live-timer-readout'), bar = document.getElementById('live-timer-bar');
        if (ro) ro.textContent = fmtSec(tm.remainingSec);
        if (bar && tm.totalSec > 0) bar.style.width = Math.min(100, Math.round(((tm.totalSec - tm.remainingSec)/tm.totalSec)*100)) + '%';
        if (tm.remainingSec <= 0) {
          var snap = { label: tm.label, blockId: tm.blockId || '', studyMod: tm.studyMod || '', pillarTab: tm.pillarTab || '', dayId: tm.dayId || '', totalSec: tm.totalSec || 1500 };
          tm.running = false; tm.mode = null; tm.blockId = ''; tm.studyMod = '';
          if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
          if (TELC.openTimeUpPromptModal) TELC.openTimeUpPromptModal(snap);
          else TELC.showToast('Timer Complete!', snap.label + ' finished.', true);
          TELC.renderMain();
        }
      }
      if (TELC.snoozedAlerts.length) {
        var now = Date.now(), due = [], kp = [];
        TELC.snoozedAlerts.forEach(function (a) { (a.fireAtMs <= now ? due : kp).push(a); });
        TELC.snoozedAlerts = kp; due.forEach(function (x) { TELC.showToast(x.title, x.subtitle, true); });
      }
    }

    /* Single Boot Render (`1x` instead of `5x`!) */
    var _tickCount = 0;
    function smartTick() {
      if (document.visibilityState === 'hidden') return;
      _tickCount++;
      var timerActive = Boolean(TELC.activeTimer && TELC.activeTimer.mode && TELC.activeTimer.running);
      if (timerActive || TELC.snoozedAlerts.length > 0 || (_tickCount % 30 === 1)) tickClock();
    }
    /* Smooth Auto-Scroll to Current Clock Time Slot (`NOW` or Next Active Card) */
    var _initialNowScrolled = false;
    TELC.scrollToNowSlot = function () {
      if (!TELC.state || TELC.state.activeTab !== 'command' || TELC.state.selectedDayId !== getTodayId()) return false;
      var target = document.querySelector('.sched-card[data-now="1"][data-done="0"]');
      if (!target) {
        var nowM = getNowMin();
        var cards = Array.prototype.slice.call(document.querySelectorAll('.sched-card[data-done="0"]'));
        for (var i = 0; i < cards.length; i++) {
          if ((Number(cards[i].getAttribute('data-endmin')) || 0) >= nowM) {
            target = cards[i]; break;
          }
        }
      }
      if (!target) return false;
      var hdr = document.querySelector('header.sticky');
      var flowSticky = document.getElementById('v2353-flow-card') || document.getElementById('v234-sticky-flow');
      var flowAllowance = flowSticky ? Math.min(118, Math.max(54, flowSticky.offsetHeight)) : 0;
      var off = (hdr ? hdr.offsetHeight : 88) + flowAllowance + 14;
      var destY = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - off);
      window.scrollTo({ top: destY, behavior: 'smooth' });
      target.classList.add('ring-2', 'ring-indigo-500');
      setTimeout(function () { target.classList.remove('ring-2', 'ring-indigo-500'); }, 2000);
      return true;
    };

    TELC.scheduleScrollToNowSlot = function (force) {
      if (!force && _initialNowScrolled) return;
      _initialNowScrolled = true;
      requestAnimationFrame(function () {
        setTimeout(function () { TELC.scrollToNowSlot(); }, 75);
      });
    };

    /* __V2490_MP1_SHELL_BRIDGE__ */
    TELC._shellBridge = Object.assign(TELC._shellBridge || {}, {
      K: K,
      esc: esc,
      fmtBold: fmtBold,
      DE: DE,
      CORE: CORE,
      PRESETS: PRESETS,
      GMAPS: GMAPS,
      PHASES: PHASES,
      briefUi: briefUi,
      WRITE_PROMPTS: WRITE_PROMPTS,
      v235CmdUi: v235CmdUi,
      redrill: redrill,
      isPhoneView: isPhoneView,
      curDay: curDay,
      dayCfg: dayCfg,
      hm2m: hm2m,
      m2hm: m2hm,
      m2hmLabel: m2hmLabel,
      fmtSec: fmtSec,
      getTodayId: getTodayId,
      getNowMin: getNowMin,
      getSnapNowMin: getSnapNowMin,
      getGapMin: getGapMin,
      getDayOvMap: getDayOvMap,
      getBlockOv: getBlockOv,
      buildSchedule: buildSchedule,
      renderTimerBanner: renderTimerBanner,
      renderPendingSlot: renderPendingSlot,
      resolveActiveOral: resolveActiveOral,
      resolveActiveCloze: resolveActiveCloze,
      resolveActiveCards: resolveActiveCards,
      briefSig: briefSig,
      dedupeSavedLetters: dedupeSavedLetters,
      upsertSavedLetter: upsertSavedLetter,
      resolveActiveBrief: resolveActiveBrief,
      EX_MODES: EX_MODES,
      exLog: exLog,
      famUi: famUi,
      DEF_HOME_LOC: DEF_HOME_LOC,
      WX_LS_KEY: WX_LS_KEY,
      RAD_LABELS: RAD_LABELS,
      wmoDesc: wmoDesc,
      getHomeLoc: getHomeLoc,
      getAreaLabel: getAreaLabel,
      readWxCache: readWxCache,
      fetchLiveWeather: fetchLiveWeather,
      getWeatherSnap: getWeatherSnap,
      getBoardGames: getBoardGames,
      pickRandomBoardGame: pickRandomBoardGame,
      comboSig: comboSig,
      getActiveFavorites: getActiveFavorites
    });

    TELC.boot = function () { tickClock(); setInterval(smartTick, 1000); };
    TELC.boot();
  })();

/* __V2460_MP2_EXTRACTED_TO_03CDE__ */
/* Standalone Flow, Sidebar, Oral Persona & Rollover Restore IIFEs extracted to 03c, 03d & 03e in v24.6.0 */
