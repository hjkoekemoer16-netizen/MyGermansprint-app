/* =====================================================================
   MODULE 26 (v22.0): DYNAMIC STUDY/EXAM CALENDAR & 365-DAY LIFE ENGINE
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC._coreRef) return;
  var esc = TELC.kit.esc, CORE = TELC._coreRef;
  var BASE_TPLS = CORE.days.map(function (d) { return Object.assign({}, d); });
  var WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MO = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function isoToday() {
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }
  function parseIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0) : null;
  }
  function toIso(dt) {
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }
  function diffDays(aIso, bIso) {
    var a = parseIso(aIso), b = parseIso(bIso);
    return (!a || !b) ? 0 : Math.round((b.getTime() - a.getTime()) / 86400000);
  }
  function holidayFor(iso) {
    var md = String(iso || '').slice(5);
    var map = { '12-24': 'Christmas Eve', '12-25': 'Christmas Day', '12-26': '2nd Christmas Day', '12-31': "New Year's Eve", '01-01': "New Year's Day" };
    return map[md] || '';
  }

  TELC.registerDefaults({
    studyStartDate: '2026-12-21',
    examDate: '2027-01-16',
    examTime: '08:30',
    v22CalPickTarget: 'start',
    v22CalMonth: '',
    v22HideDateTip: false,
    v22LifeDateId: ''
  });

  function makeLifeDay(iso, statusLbl) {
    var dt = parseIso(iso) || new Date();
    var dayOfYr = Math.max(0, Math.floor((dt - new Date(dt.getFullYear(), 0, 0)) / 86400000));
    var tpl = BASE_TPLS[dayOfYr % BASE_TPLS.length];
    var hol = holidayFor(iso);
    return {
      id: toIso(dt), idx: 0, dayNum: 0, isLifeOnly: true,
      label: statusLbl || 'Life Mode',
      shortDate: WD[dt.getDay()] + ', ' + MO[dt.getMonth()] + ' ' + dt.getDate(),
      /* __V221_COACH_CAL__ */ isSunday: dt.getDay() === 0, isWeekend: (dt.getDay() === 0 || dt.getDay() === 6),
      phase: 1, isHoliday: !!hol, holidayName: hol, isMock: false, mockLabel: '', isExamDay: false,
      note: statusLbl ? (statusLbl + ' — Faith, Exercise & Family Active Daily') : 'Daily Faith, Exercise & Family Stewardship',
      scripture: tpl.scripture, devoTheme: tpl.devoTheme, esvSum: tpl.esvSum, esvMed: tpl.esvMed, esvRefs: tpl.esvRefs, esvCtx: tpl.esvCtx
    };
  }

  TELC.rebuildDynamicSprintDays = function () {
    var st = TELC.state;
    var sIso = parseIso(st.studyStartDate) ? st.studyStartDate : '2026-12-21';
    var eIso = parseIso(st.examDate) ? st.examDate : '2027-01-16';
    if (diffDays(sIso, eIso) < 3) {
      var sdt = parseIso(sIso); sdt.setDate(sdt.getDate() + 14); eIso = toIso(sdt); st.examDate = eIso;
    }
    var span = Math.min(365, Math.max(4, diffDays(sIso, eIso) + 1));
    var startDt = parseIso(sIso), out = [];
    var t2Idx = span >= 10 ? Math.round((span - 1) * 0.54) : -1;
    var t3Idx = span >= 14 ? Math.round((span - 1) * 0.81) : -1;

    for (var i = 0; i < span; i++) {
      var dt = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate() + i, 12, 0, 0);
      var id = toIso(dt), hol = holidayFor(id);
      var isExam = (i === span - 1), isTaper = (span >= 5 && i === span - 2);
      var tIdx = isExam ? 26 : isTaper ? 25 : (i === 0 ? 0 : Math.min(24, Math.max(1, Math.round((i / Math.max(1, span - 2)) * 24))));
      var tpl = BASE_TPLS[tIdx] || BASE_TPLS[0];
      var pct = i / Math.max(1, span - 1);
      var phase = isExam ? 4 : (pct < 0.26 ? 1 : pct < 0.54 ? 2 : pct < 0.80 ? 3 : 4);
      var mockLbl = isExam ? 'TELC EXAM DAY' : (i === 0 ? 'Test 1 Diagnostic' : i === t2Idx ? 'Timed Test 2' : i === t3Idx ? 'Timed Test 3' : '');
      var note = isExam ? tpl.note : isTaper ? BASE_TPLS[25].note : (mockLbl === 'Timed Test 2' ? BASE_TPLS[14].note : mockLbl === 'Timed Test 3' ? BASE_TPLS[21].note : tpl.note);
      out.push({
        id: id, idx: i, dayNum: i + 1, isLifeOnly: false,
        label: isExam ? 'Exam Day' : ('Day ' + (i + 1) + '/' + span),
        shortDate: WD[dt.getDay()] + ', ' + MO[dt.getMonth()] + ' ' + dt.getDate(),
        isSunday: dt.getDay() === 0, isWeekend: (dt.getDay() === 0 || dt.getDay() === 6),
        phase: phase, isHoliday: !!hol, holidayName: hol,
        isMock: !!mockLbl, mockLabel: mockLbl, isExamDay: isExam,
        daysToExam: (span - 1) - i,
        note: note, scripture: tpl.scripture, devoTheme: tpl.devoTheme, esvSum: tpl.esvSum, esvMed: tpl.esvMed, esvRefs: tpl.esvRefs, esvCtx: tpl.esvCtx
      });
    }

    /* __V234_MP1_WORK_COMMUTE_TRIP_SOLVER__ */
    var today = isoToday();
    if (diffDays(today, sIso) > 0 && !out.some(function (d) { return d.id === today; })) {
      out.unshift(makeLifeDay(today, 'Pre-Sprint (' + diffDays(today, sIso) + 'd to Start)'));
    }
    /* Approved Q1A: Rolling 14-Day Post-Exam C1 & Career Runway Horizon */
    var postMap = {};
    var eDt = parseIso(eIso);
    if (eDt) {
      var horizonDays = today > eIso ? 14 : 7;
      var anchorDt = today > eIso ? parseIso(today) : new Date(eDt.getFullYear(), eDt.getMonth(), eDt.getDate() + 1, 12, 0, 0);
      if (today > eIso) anchorDt.setDate(anchorDt.getDate() - 2);
      for (var pi = 0; pi < horizonDays; pi++) {
        var pdt = new Date(anchorDt.getFullYear(), anchorDt.getMonth(), anchorDt.getDate() + pi, 12, 0, 0);
        var piso = toIso(pdt);
        if (piso > eIso) postMap[piso] = 1;
      }
      Object.keys(st.dayConfigs || {}).forEach(function (k) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && k > eIso) postMap[k] = 1;
      });
      if (st.selectedDayId && /^\d{4}-\d{2}-\d{2}$/.test(st.selectedDayId) && st.selectedDayId > eIso) {
        postMap[st.selectedDayId] = 1;
      }
      Object.keys(postMap).sort().slice(0, 45).forEach(function (piso) {
        if (out.some(function (d) { return d.id === piso; })) return;
        var ld = makeLifeDay(piso, 'C1 Runway');
        ld.isPostExam = true;
        var pwd = (parseIso(piso) || new Date()).getDay();
        ld.note = (!ld.isHoliday && pwd >= 1 && pwd <= 5)
          ? 'Career & C1 / DIN VDE Fachsprache Runway'
          : 'Post-Exam Weekend & Family Sanctuary';
        out.push(ld);
      });
    }
    out.forEach(function (d, idx) { d.idx = idx; });

    CORE.days.length = 0;
    out.forEach(function (d) { CORE.days.push(d); });
    if (!CORE.days.some(function (d) { return d.id === st.selectedDayId; })) {
      var hasToday = CORE.days.filter(function (d) { return d.id === today; })[0];
      st.selectedDayId = hasToday ? hasToday.id : CORE.days[0].id;
    }
    var subtitle = document.querySelector('#hdr-brand p');
    if (subtitle && CORE.days.length) {
      var sD = parseIso(sIso), eD = parseIso(eIso);
      subtitle.textContent = '42yo Dad of 3 Boys (12y, 8y, 5m) • Study ' + MO[sD.getMonth()] + ' ' + sD.getDate() + ', ' + sD.getFullYear() + ' – Exam ' + MO[eD.getMonth()] + ' ' + eD.getDate() + ', ' + eD.getFullYear() + ' (' + span + 'd) • Faith/Ex/Family Daily';
    }
    var ep = eIso.split('-'), exHm = st.examTime || '08:30', tp = exHm.split(':');
    var exDt = new Date(Number(ep[0])||2027, (Number(ep[1])||1)-1, Number(ep[2])||16, Number(tp[0])||8, Number(tp[1])||30, 0);
    var lblEl = document.getElementById('hdr-exam-lbl'), cdEl = document.getElementById('hdr-countdown');
    if (lblEl) lblEl.textContent = 'Exam ' + MO[exDt.getMonth()] + ' ' + exDt.getDate() + ' • ' + exHm;
    if (cdEl) { var df = exDt.getTime() - Date.now(); cdEl.textContent = df <= 0 ? 'EXAM TIME!' : Math.floor(df/86400000)+'d '+Math.floor((df%86400000)/3600000)+'h '+Math.floor((df%3600000)/60000)+'m'; }
    return CORE.days;
  };

  TELC.getLifeDayObj = function () {
    var iso = (TELC.state.v22LifeDateId && parseIso(TELC.state.v22LifeDateId)) ? TELC.state.v22LifeDateId : isoToday();
    TELC.state.v22LifeDateId = iso;
    var match = CORE.days.filter(function (d) { return d.id === iso; })[0];
    return match || makeLifeDay(iso, 'Daily Life (' + iso + ')');
  };
  TELC.getActivePillarDay = function () {
    var tab = TELC.state && TELC.state.activeTab;
    return (tab === 'faith' || tab === 'exercise' || tab === 'family' || tab === 'trips') ? TELC.getLifeDayObj() : (TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : CORE.days[0]);
  };

  /* __V235_MP2_LEAN_COMMAND_AND_CARDS__ */
  function isPhone26() {
    return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
  }

  /* __V240_MP1_SIDEBAR_LIFE_DATE__ */
  TELC.v240SidebarTabs = TELC.v240SidebarTabs || {};

  TELC.renderSidebarLifeDateWidget = function () {
    var ld = TELC.getLifeDayObj(), today = isoToday(), isToday = (ld.id === today);
    var tip = '🌿 Life Date: ' + ld.shortDate + (!isToday ? ' (Click to return to Today)' : '');
    return '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<button type="button" data-act="v240-life-date-mini" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '" class="v240-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico">🌿</span>' +
        (!isToday ? '<span class="v2381-vault-dot !bg-amber-500" aria-hidden="true"></span>' : '') +
      '</button>' +
      '<div class="v240-only-exp pt-1">' +
        '<div class="v2381-grp-hdr">🌿 DAILY RHYTHM DATE</div>' +
        '<div class="sc !p-2 space-y-1.5 text-xs">' +
          '<div class="flex items-center justify-between gap-1">' +
            '<span class="font-extrabold text-emerald-800 truncate">🌿 ' + esc(ld.shortDate) + '</span>' +
            (!isToday
              ? '<button type="button" data-act="v22-life-today" class="ba sf-slim-toggle !px-2">Today</button>'
              : '<span class="text-[10px] font-bold text-emerald-700">Today</span>') +
          '</div>' +
          '<div class="flex items-center gap-1">' +
            '<button type="button" data-act="v22-life-step" data-d="-1" class="bg !py-1 !px-2 !text-xs font-black shrink-0" title="Previous Day">&larr;</button>' +
            '<input type="date" data-v22-life-date="1" value="' + esc(ld.id) + '" class="in !py-1 !px-1.5 font-mono !text-[11px] flex-1 min-w-0" />' +
            '<button type="button" data-act="v22-life-step" data-d="1" class="bg !py-1 !px-2 !text-xs font-black shrink-0" title="Next Day">&rarr;</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  TELC.registerActions({
    'v240-life-date-mini': function () {
      var ld = TELC.getLifeDayObj(), today = isoToday();
      if (ld.id !== today && TELC.actions['v22-life-today']) {
        TELC.actions['v22-life-today']();
      } else {
        TELC.showToast('🌿 Active Date: ' + ld.shortDate, 'Expand the sidebar ([»]) anytime to pick a different 365-day date.', false);
      }
    }
  });

  function renderLifeIndependenceBar(pillarName) {
    if (TELC.v240SidebarTabs && TELC.state && TELC.v240SidebarTabs[TELC.state.activeTab]) {
      return '';
    }
    var ld = TELC.getLifeDayObj(), today = isoToday(), isToday = (ld.id === today);
    if (isPhone26()) {
      return '<div class="cd !py-1.5 !px-2.5 !border-emerald-300 bg-emerald-50/40 flex items-center justify-between gap-1.5 text-xs mb-2">' +
        '<span class="tg bg-emerald-600 text-white shrink-0">🌿 ' + esc(ld.shortDate) + '</span>' +
        '<div class="flex items-center gap-1 min-w-0">' +
          '<button type="button" data-act="v22-life-step" data-d="-1" class="bg !py-1 !px-2">&larr;</button>' +
          '<input type="date" data-v22-life-date="1" value="' + esc(ld.id) + '" class="in !w-auto !py-0.5 !px-1.5 font-mono" />' +
          (!isToday ? '<button type="button" data-act="v22-life-today" class="ba !py-1 !px-2 !text-[11px]">Today</button>' : '') +
          '<button type="button" data-act="v22-life-step" data-d="1" class="bg !py-1 !px-2">&rarr;</button>' +
        '</div></div>';
    }
    return '<div class="cd !p-2.5 !border-emerald-300 bg-emerald-50/40 flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<span class="tg bg-emerald-600 text-white">🌿 365-DAY DAILY RHYTHM</span>' +
        '<span class="font-extrabold text-slate-900">' + esc(pillarName) + ' runs daily (' + esc(ld.shortDate + ' • ' + ld.id) + ')</span>' +
        '<span class="text-[11px] text-slate-600">— independent of Study Start &amp; Exam dates.</span>' +
      '</div>' +
      '<div class="flex items-center gap-1">' +
        '<button type="button" data-act="v22-life-step" data-d="-1" class="bg !py-1 !px-2">&larr;</button>' +
        '<input type="date" data-v22-life-date="1" value="' + esc(ld.id) + '" class="in !w-auto !py-1 !px-2 font-mono" />' +
        (!isToday ? '<button type="button" data-act="v22-life-today" class="ba !py-1 !px-2.5">Today</button>' : '') +
        '<button type="button" data-act="v22-life-step" data-d="1" class="bg !py-1 !px-2">&rarr;</button>' +
      '</div></div>';
  }

  function renderCommandDateInstruction() {
    var st = TELC.state, d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : CORE.days[0];
    var span = Math.max(1, diffDays(st.studyStartDate, st.examDate) + 1);
    var left = diffDays(isoToday(), st.examDate);
    /* __V2381_MP1_CLEAN_DATE_BANNER__ */
    if (isPhone26()) {
      if (!(d && (d.isPostExam || d.isLifeOnly))) return '';
      var modePill = d.isPostExam
        ? '<span class="tg bg-indigo-600 text-white">🚀 C1 &amp; Career Runway</span>'
        : '<button type="button" data-act="v22-preview-day1" class="tg bg-teal-600 text-white">🏡 Life Mode &bull; Day 1 &rarr;</button>';
      return '<div class="flex items-center justify-between gap-1.5 text-[11px] mb-1.5 px-0.5">' + modePill + '</div>';
    }
    var lifeNotice = (d && d.isPostExam)
      ? '<div class="cd !p-3 !border-indigo-300 bg-indigo-50/55 flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">' +
          '<div><span class="tg bg-indigo-600 text-white mr-1.5">🚀 CAREER &amp; C1 RUNWAY</span>' +
          '<strong>' + esc(d.shortDate) + '</strong> is in your post-exam <strong>C1 &amp; Engineering/VDE Fachsprache</strong> runway — Work, Train Commute &amp; Business Trip modes run alongside daily Faith, Exercise &amp; Family!</div>' +
          '<button type="button" data-act="v22-open-sched-cal" class="bg !py-1 !px-2.5">🗓️ Exam Dates</button></div>'
      : (d && d.isLifeOnly)
        ? '<div class="cd !p-3 !border-teal-400 bg-teal-50/50 flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">' +
            '<div><span class="tg bg-teal-600 text-white mr-1.5">🏡 DAILY LIFE MODE</span>' +
            '<strong>' + esc(d.shortDate) + '</strong> is before your selected study start date (<strong>' + esc(st.studyStartDate) + '</strong>). <strong>Faith, Exercise &amp; Family</strong> run daily while sprint cards wait for Day 1!</div>' +
            '<button type="button" data-act="v22-preview-day1" class="bp !py-1 !px-2.5">Preview Study Day 1 &rarr;</button></div>'
        : '';
    return lifeNotice;
    if (st.v22HideDateTip) {
      return '<div class="flex justify-end mb-1"><button type="button" data-act="v22-open-sched-cal" class="bg !py-1 !px-2.5 !text-[11px]">🗓️ Study: ' + esc(st.studyStartDate) + ' &rarr; Exam: ' + esc(st.examDate) + ' (' + span + 'd • ' + (left >= 0 ? left + 'd left' : 'Done') + ') ✎</button></div>' + lifeNotice;
    }
    return '<div class="cd !p-2.5 !border-indigo-300 bg-indigo-50/45 flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<span class="tg bg-indigo-600 text-white">🗓️ STUDY &amp; EXAM DATES</span>' +
        '<span class="text-slate-800 font-semibold">You can select your <strong>Study Start Date</strong> (' + esc(st.studyStartDate) + ') and <strong>Exam Date</strong> (' + esc(st.examDate) + ' • ' + span + ' sprint days) from a calendar in <strong>Settings &rarr; Schedule</strong>. Your entire schedule adapts automatically, while Faith, Exercise &amp; Family run daily.</span>' +
      '</div>' +
      '<div class="flex items-center gap-1.5 shrink-0">' +
        '<button type="button" data-act="v22-open-sched-cal" class="bp !py-1 !px-2.5">🗓️ Choose Dates &rarr;</button>' +
        '<button type="button" data-act="v22-tog-datetip" class="bg !py-1 !px-2" title="Collapse notice">&times;</button>' +
      '</div></div>' + lifeNotice;
  }

  function renderCalendarPickerCard() {
    var st = TELC.state, pick = st.v22CalPickTarget === 'exam' ? 'exam' : 'start';
    var baseIso = st.v22CalMonth && /^\d{4}-\d{2}$/.test(st.v22CalMonth) ? (st.v22CalMonth + '-01') : (pick === 'exam' ? st.examDate : st.studyStartDate);
    var mDt = parseIso(baseIso) || new Date();
    var yr = mDt.getFullYear(), mo = mDt.getMonth();
    var firstDow = (new Date(yr, mo, 1).getDay() + 6) % 7; /* Mon=0..Sun=6 */
    var daysInMo = new Date(yr, mo + 1, 0).getDate();
    var today = isoToday(), span = Math.max(1, diffDays(st.studyStartDate, st.examDate) + 1), rem = diffDays(today, st.examDate);

    var cells = '';
    for (var b = 0; b < firstDow; b++) cells += '<div class="h-9"></div>';
    for (var day = 1; day <= daysInMo; day++) {
      var iso = yr + '-' + String(mo + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      var isS = (iso === st.studyStartDate), isE = (iso === st.examDate);
      var inR = (iso > st.studyStartDate && iso < st.examDate), isT = (iso === today);
      var cls = isS ? 'bg-indigo-600 text-white font-extrabold ring-2 ring-indigo-400'
        : isE ? 'bg-amber-500 text-slate-950 font-extrabold ring-2 ring-amber-400'
        : inR ? 'bg-indigo-50 text-indigo-900 font-bold border border-indigo-200'
        : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200';
      cells += '<button type="button" data-act="v22-cal-day" data-iso="' + iso + '" class="h-9 rounded-xl text-xs flex flex-col items-center justify-center transition ' + cls + '">' +
        '<span>' + day + '</span>' +
        (isS ? '<span class="text-[8px] leading-none">START</span>' : isE ? '<span class="text-[8px] leading-none">EXAM</span>' : isT ? '<span class="text-[8px] leading-none text-emerald-600 font-extrabold">TODAY</span>' : (new Date(yr, mo, day).getDay() === 0 ? '<span class="text-[8px] leading-none text-amber-700 font-bold">⛪ SUN</span>' : (holidayFor(iso) ? '<span class="text-[8px] leading-none text-emerald-700 font-bold">🎄 HOL</span>' : ''))) +
      '</button>';
    }

    return '<div class="cd !border-indigo-300 space-y-3 mb-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><span class="tg bg-indigo-600 text-white">🗓️ STUDY JOURNEY &amp; EXAM CALENDAR</span>' +
        '<h3 class="text-base font-extrabold mt-1">Choose Study Start Date &amp; TELC Exam Date</h3>' +
        '<p class="text-xs text-slate-500">Click any calendar date below. All phases, mocks, AI pacing &amp; countdowns adapt automatically — Faith, Exercise &amp; Family continue running daily 365 days/year.</p></div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<span class="tg bg-emerald-100 text-emerald-900 !text-xs">Sprint: ' + span + ' Days</span>' +
          '<span class="tg bg-amber-100 text-amber-950 !text-xs">' + (rem > 0 ? (rem + 'd Until Exam') : rem === 0 ? 'Exam Today!' : 'Exam Passed') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
        '<div class="sc space-y-2.5">' +
          '<div class="flex gap-1.5">' +
            '<button type="button" data-act="v22-pick-mode" data-m="start" class="flex-1 ' + (pick === 'start' ? 'bp' : 'bg') + '">1. Pick Study Start (' + esc(st.studyStartDate) + ')</button>' +
            '<button type="button" data-act="v22-pick-mode" data-m="exam" class="flex-1 ' + (pick === 'exam' ? 'ba' : 'bg') + '">2. Pick Exam Date (' + esc(st.examDate) + ')</button>' +
          '</div>' +
          '<div class="flex items-center justify-between pt-1">' +
            '<button type="button" data-act="v22-cal-nav" data-d="-1" class="bg !py-1 !px-2.5">&larr; Prev</button>' +
            '<span class="text-xs font-extrabold">' + MO[mo] + ' ' + yr + '</span>' +
            '<button type="button" data-act="v22-cal-nav" data-d="1" class="bg !py-1 !px-2.5">Next &rarr;</button>' +
          '</div>' +
          '<div class="grid grid-cols-7 gap-1 text-center text-[10px] font-extrabold text-slate-500">' +
            ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(function (w) { return '<div>' + w + '</div>'; }).join('') +
          '</div>' +
          '<div class="grid grid-cols-7 gap-1">' + cells + '</div>' +
        '</div>' +
        '<div class="sc flex flex-col justify-between gap-2.5 text-xs">' +
          '<div class="space-y-2.5">' +
            '<div class="font-extrabold text-slate-900">Direct Date &amp; Exam Morning Clock</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
              '<div><label class="font-bold block mb-1">Study Start Date</label><input type="date" data-v22-date="studyStartDate" value="' + esc(st.studyStartDate) + '" class="in font-mono" /></div>' +
              '<div><label class="font-bold block mb-1">TELC Exam Date</label><input type="date" data-v22-date="examDate" value="' + esc(st.examDate) + '" class="in font-mono" /></div>' +
              '<div><label class="font-bold block mb-1">Exam Start Time</label><input type="time" data-v22-date="examTime" value="' + esc(st.examTime || '08:30') + '" class="in font-mono" /></div>' +
            '</div>' +
            '<div class="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1 text-[11px]">' +
              '<div class="font-extrabold text-indigo-900">Auto-Scaled 4-Phase Sprint Allocation (' + span + ' days):</div>' +
              '<div>&bull; <strong>Phase 1 (Foundation &amp; Diagnostic):</strong> ~' + Math.max(1, Math.round(span * 0.26)) + ' days</div>' +
              '<div>&bull; <strong>Phase 2 (High-Volume Output &amp; Vocab):</strong> ~' + Math.max(1, Math.round(span * 0.28)) + ' days</div>' +
              '<div>&bull; <strong>Phase 3 (Timed Test 2 &amp; B1/B2 Stretch):</strong> ~' + Math.max(1, Math.round(span * 0.26)) + ' days</div>' +
              '<div>&bull; <strong>Phase 4 (Dress Rehearsal, Taper &amp; Exam):</strong> ~' + Math.max(1, span - Math.round(span * 0.26) - Math.round(span * 0.28) - Math.round(span * 0.26)) + ' days</div>' +
            '</div>' +
          '</div>' +
          '<div class="flex flex-wrap justify-between gap-2 pt-2 border-t border-slate-200">' +
            '<button type="button" data-act="v22-start-today" class="bg">📍 Set Start = Today (' + today + ')</button>' +
            '<button type="button" data-act="v22-ai-adapt-plan" class="ba">✨ AI Adapt Pacing &amp; Life Rhythm</button><button type="button" data-act="v22-jump-cmd" class="bp">✓ View Schedule &rarr;</button>' +
          '</div>' +
        '</div>' +
      '</div></div>';
  }

  function applyStudyDates(nextStart, nextExam) {
    var st = TELC.state;
    var s = parseIso(nextStart) ? nextStart : st.studyStartDate;
    var e = parseIso(nextExam) ? nextExam : st.examDate;
    if (diffDays(s, e) < 3) {
      var dt = parseIso(s); dt.setDate(dt.getDate() + 7); e = toIso(dt);
      TELC.showToast('Minimum 4-Day Sprint', 'Exam Date automatically set 7 days after Study Start Date.', false);
    }
    st.studyStartDate = s;
    st.examDate = e;
    var _prevHydrate = TELC.hydrateState;
  if (typeof _prevHydrate === 'function') {
    TELC.hydrateState = function (incoming) {
      var res = _prevHydrate.call(TELC, incoming);
      try { TELC.rebuildDynamicSprintDays(); } catch (e) {}
      return res;
    };
  }

  TELC.rebuildDynamicSprintDays();
    var today = isoToday();
    var matchToday = CORE.days.filter(function (d) { return d.id === today; })[0];
    st.selectedDayId = matchToday ? matchToday.id : s;
    TELC.saveState(true);
    TELC.renderMain();
  }

  /* Wrap Views Non-Destructively */
  var prevCmd = TELC.views.command, prevFaith = TELC.views.faith, prevEx = TELC.views.exercise, prevFam = TELC.views.family, prevSet = TELC.views.settings;
  TELC.views.command = function () { return renderCommandDateInstruction() + prevCmd(); };
  TELC.views.faith = function () { return renderLifeIndependenceBar('✝️ Faith & ESV Devotional') + prevFaith(); };
  TELC.views.exercise = function () { return renderLifeIndependenceBar('💪 Exercise & Longevity') + prevEx(); };
  TELC.views.family = function () { return renderLifeIndependenceBar('👨‍👩‍👦‍👦 Marriage & Fatherhood') + prevFam(); };
  TELC.views.settings = function () {
    var html = prevSet();
    if ((TELC.state.settingsSubTab || 'ai') !== 'schedule') return html;
    var anchor = '<div class="cd space-y-3"><h3 class="text-base font-extrabold">🗓️ Schedule Anchors';
    return html.indexOf(anchor) !== -1 ? html.replace(anchor, renderCalendarPickerCard() + anchor) : (html + renderCalendarPickerCard());
  };

  TELC.registerActions({
    'v22-open-sched-cal': function () {
      if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
      TELC.state.activeTab = 'settings'; TELC.state.settingsSubTab = 'schedule';
      TELC.saveState(); TELC.renderMain();
    },
    'v22-tog-datetip': function () { TELC.state.v22HideDateTip = !TELC.state.v22HideDateTip; TELC.saveState(); TELC.renderMain(); },
    'v22-preview-day1': function () {
      var firstStudy = CORE.days.filter(function (d) { return !d.isLifeOnly; })[0];
      if (firstStudy) { TELC.state.selectedDayId = firstStudy.id; TELC.saveState(); TELC.renderMain(); }
    },
    'v22-pick-mode': function (el) {
      var m = el.getAttribute('data-m') === 'exam' ? 'exam' : 'start';
      TELC.state.v22CalPickTarget = m;
      TELC.state.v22CalMonth = String(m === 'exam' ? TELC.state.examDate : TELC.state.studyStartDate).slice(0, 7);
      TELC.saveState(); TELC.renderMain();
    },
    'v22-cal-nav': function (el) {
      var cur = TELC.state.v22CalMonth && /^\d{4}-\d{2}$/.test(TELC.state.v22CalMonth)
        ? (TELC.state.v22CalMonth + '-01')
        : (TELC.state.v22CalPickTarget === 'exam' ? TELC.state.examDate : TELC.state.studyStartDate);
      var dt = parseIso(cur) || new Date();
      dt.setMonth(dt.getMonth() + (Number(el.getAttribute('data-d')) || 0));
      TELC.state.v22CalMonth = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
      TELC.saveState(); TELC.renderMain();
    },
    'v22-cal-day': function (el) {
      var iso = el.getAttribute('data-iso');
      if (!parseIso(iso)) return;
      if (TELC.state.v22CalPickTarget === 'exam') {
        applyStudyDates(TELC.state.studyStartDate, iso);
        TELC.showToast('🎯 Exam Date Updated', 'Exam set to ' + iso + ' — sprint timeline adapted!', false);
      } else {
        TELC.state.v22CalPickTarget = 'exam';
        var nextEx = diffDays(iso, TELC.state.examDate) >= 3 ? TELC.state.examDate : toIso(new Date(parseIso(iso).getTime() + 26 * 86400000));
        applyStudyDates(iso, nextEx);
        TELC.showToast('📅 Study Start Date Set', 'Start set to ' + iso + '. Now click your Exam Date (or keep ' + TELC.state.examDate + ').', false);
      }
    },
    'v22-start-today': function () {
      var t = isoToday();
      var ex = diffDays(t, TELC.state.examDate) >= 7 ? TELC.state.examDate : toIso(new Date(parseIso(t).getTime() + 26 * 86400000));
      applyStudyDates(t, ex);
      TELC.showToast('📍 Study Start = Today', 'Sprint now runs ' + t + ' → ' + TELC.state.examDate + '.', false);
    },
    'v22-jump-cmd': function () { TELC.state.activeTab = 'command'; TELC.state.lastPrimaryTab = 'command'; TELC.saveState(); TELC.renderMain(); },
    'v22-life-step': function (el) {
      var dt = parseIso(TELC.getLifeDayObj().id) || new Date();
      dt.setDate(dt.getDate() + (Number(el.getAttribute('data-d')) || 0));
      TELC.state.v22LifeDateId = toIso(dt); TELC.saveState(); TELC.renderMain();
    },
    'v22-life-today': function () { TELC.state.v22LifeDateId = isoToday(); TELC.saveState(); TELC.renderMain(); }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t) return;
    if (t.hasAttribute('data-v22-date')) {
      var k = t.getAttribute('data-v22-date');
      if (k === 'examTime' && t.value) { TELC.state.examTime = t.value; TELC.rebuildDynamicSprintDays(); TELC.saveState(true); TELC.renderMain(); }
      else if (k === 'studyStartDate' && parseIso(t.value)) applyStudyDates(t.value, TELC.state.examDate);
      else if (k === 'examDate' && parseIso(t.value)) applyStudyDates(TELC.state.studyStartDate, t.value);
    } else if (t.hasAttribute('data-v22-life-date') && parseIso(t.value)) {
      TELC.state.v22LifeDateId = t.value; TELC.saveState(); TELC.renderMain();
    }
  });

  /* __V233_MP2_TODAY_NOW_RECLAIM__ */
  var SESS_TODAY_KEY = 'telc_sess_today_synced_v233';
  var LS_TODAY_KEY = 'telc_last_today_iso_v233';
  var _userPickedCustomDateInSession = false;

  TELC.markManualDateBrowse = function () { _userPickedCustomDateInSession = true; };

  TELC.syncToTodayOnOpen = function (fromHydrate) {
    var today = isoToday(), st = TELC.state;
    if (!st) return false;
    var sessVal = '', lsVal = '';
    try {
      if (window.sessionStorage) sessVal = window.sessionStorage.getItem(SESS_TODAY_KEY) || '';
      if (window.localStorage) lsVal = window.localStorage.getItem(LS_TODAY_KEY) || '';
    } catch (e) {}

    var isColdSessionOpen = (sessVal !== today);
    var isNewCalendarDay = (lsVal !== today);
    if (!isColdSessionOpen && !isNewCalendarDay && !(fromHydrate && !_userPickedCustomDateInSession)) {
      return false;
    }

    TELC.rebuildDynamicSprintDays();
    var matchToday = CORE.days.filter(function (d) { return d.id === today; })[0];
    var changed = false;
    if (matchToday && st.selectedDayId !== today && !_userPickedCustomDateInSession) {
      st.selectedDayId = today;
      changed = true;
    }
    if (st.v22LifeDateId !== today && !_userPickedCustomDateInSession) {
      st.v22LifeDateId = today;
      changed = true;
    }

    try {
      if (window.sessionStorage) window.sessionStorage.setItem(SESS_TODAY_KEY, today);
      if (window.localStorage) window.localStorage.setItem(LS_TODAY_KEY, today);
    } catch (e) {}

    if (changed) {
      /* Save locally with skipSync=true so passive daily roll-forward never dirties Cloud Sync */
      TELC.saveState(true, true);
    }
    return changed;
  };

  /* Top-level hydrateState wrapper so Cloud Sync pulls on startup don't revert Today back to yesterday */
  if (typeof TELC.hydrateState === 'function' && !TELC.hydrateState._v233TodayWrapped) {
    var _origHydrate26 = TELC.hydrateState;
    var _wrappedHydrate26 = function (incoming) {
      var res = _origHydrate26.call(TELC, incoming);
      try {
        TELC.rebuildDynamicSprintDays();
        TELC.syncToTodayOnOpen(true);
      } catch (e) {}
      return res;
    };
    _wrappedHydrate26._v233TodayWrapped = true;
    TELC.hydrateState = _wrappedHydrate26;
  }

  /* Track explicit manual date browsing during this session so manual inspection won't snap back */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && (t.id === 'day-select' || t.hasAttribute('data-v22-life-date'))) {
      _userPickedCustomDateInSession = (t.value !== isoToday());
    }
  }, true);

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'day-step' || act === 'jump-day' || act === 'jump-day-stay' || act === 'v22-life-step' || act === 'v22-preview-day1') {
      _userPickedCustomDateInSession = true;
    } else if (act === 'v22-life-today' || act === 'v233-jump-today-now') {
      _userPickedCustomDateInSession = false;
    }
  }, true);

  /* Midnight / Morning Wake-Up Check when returning to an already-open PWA tab */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') {
      var lastLs = '';
      try { if (window.localStorage) lastLs = window.localStorage.getItem(LS_TODAY_KEY) || ''; } catch (e) {}
      if (lastLs && lastLs !== isoToday()) {
        _userPickedCustomDateInSession = false;
        if (TELC.syncToTodayOnOpen(false)) {
          TELC.renderMain();
          if (TELC.scheduleScrollToNowSlot) TELC.scheduleScrollToNowSlot(true);
        }
      }
    }
  });

  TELC.rebuildDynamicSprintDays();
  TELC.syncToTodayOnOpen(false);
  try {
    TELC.renderMain();
    if (TELC.scheduleScrollToNowSlot) TELC.scheduleScrollToNowSlot(true);
  } catch (e) {}
})();
