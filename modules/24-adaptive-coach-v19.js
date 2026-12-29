/* =====================================================================
   MODULE 24 (v20 Part 3): AI TEACHER DRILL ASSIGNMENTS & WEAKNESS COACH
   (Maps Corrections Vault & Visual Grammar Maps to Grammar, Verbs &
    Sentence Builder drills with clear "Assigned by AI Teacher" reasons
    and Accept / Decline schedule adaptation suggestions)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    v19DismissedSug: {} // dayId|sugId -> true
  });

  var CAT_TO_TARGET = {
    'Cases':           { unitId: 'a2_u1', label: 'A2 #7 Dativ & Plural -n',        sub: 'grammar',     subName: 'Grammar Drills',     mins: 35 },
    'Articles':        { unitId: 'b1_u5', label: 'B1 #17 Adjective Endings & K-II', sub: 'grammar',     subName: 'Grammar Drills',     mins: 30 },
    'Conjugation':     { unitId: 'a2_u4', label: 'A2 #10 Perfekt & Modals',         sub: 'verbs',       subName: 'Verb Mastery',       mins: 35 },
    'Word Order':      { unitId: 'b1_u1', label: 'B1 #13 Clause-First & deshalb',   sub: 'sentbuilder', subName: 'Sentence Builder',   mins: 35 },
    'Prepositions':    { unitId: 'b1_u3', label: 'B1 #15 Verb + Prep + da(r)-',     sub: 'cloze',       subName: 'Exam Cloze Signals', mins: 35 },
    'Gender & Plural': { unitId: 'a1_u2', label: 'A1 #2 Gender Suffix Shortcuts',   sub: 'vocab',       subName: 'Daily Vocabulary',   mins: 25 },
    'Vocabulary':      { unitId: 'b1_u6', label: 'B1 #18 Reading & SB Tactics',     sub: 'vocab',       subName: 'Daily Vocabulary',   mins: 30 }
  };

  function getDayId() {
    return (TELC.state && TELC.state.selectedDayId) || '';
  }

  /* Analyze active Corrections Vault & Visual Grammar Map flags */
  TELC.v19AnalyzeWeaknesses = function () {
    var log = (TELC.state.correctionsLog || []).filter(function (c) { return c && !c.mastered; });
    var scores = {};
    var counts = {};
    log.forEach(function (c) {
      var cat = c.category || 'Word Order';
      var reps = Number(c.repeatCount) || 1;
      var wt = reps >= 2 ? reps * 2 : 1;
      scores[cat] = (scores[cat] || 0) + wt;
      counts[cat] = (counts[cat] || 0) + 1;
    });
    var ranked = Object.keys(scores).map(function (cat) {
      var tgt = CAT_TO_TARGET[cat] || CAT_TO_TARGET['Word Order'];
      return {
        cat: cat,
        count: counts[cat] || 1,
        weight: scores[cat],
        target: tgt,
        reason: 'Assigned by AI Teacher: ' + (counts[cat] || 1) + ' active ' + cat + ' mistake(s) (' + scores[cat] + '× weight) → ' + tgt.subName
      };
    }).sort(function (a, b) { return b.weight - a.weight; });

    var revMaps = Object.keys(TELC.state.vgmMapRevisit || {}).filter(function (k) {
      return TELC.state.vgmMapRevisit[k];
    });
    return { totalActive: log.length, ranked: ranked, revMaps: revMaps };
  };

  TELC.v19GetDayThemeHint = function (dayId) {
    var analysis = TELC.v19AnalyzeWeaknesses();
    if (analysis.ranked.length) {
      var top = analysis.ranked[0];
      return top.cat + ' Focus → ' + top.target.label;
    }
    var n = Number(String(dayId || '').slice(-2)) || 1;
    var cycle = [
      'Cases & Prepositions → B1 #15',
      'Word Order & Connectors → B1 #13',
      'Perfekt, Modals & Verbs → A2 #10',
      'Briefe & 4 Leitpunkte → B1 #19',
      'Oral Teil 1–3 & Flow → B1 #19'
    ];
    return cycle[n % cycle.length];
  };

  /* Keep daily Teacher & Drill cards dynamically assigned to current weaknesses */
  function syncDailyAssignments(dayId) {
    /* __V221_LATEST_WINS_SYNC__ */
    if (TELC.DaySolver) return;
    if (!dayId || !TELC.state.v19ExtraBlocks || !Array.isArray(TELC.state.v19ExtraBlocks[dayId])) return;
    var analysis = TELC.v19AnalyzeWeaknesses();
    var top = analysis.ranked.length ? analysis.ranked[0] : null;
    var list = TELC.state.v19ExtraBlocks[dayId];
    var changed = false;

    list.forEach(function (b) {
      if (b.done) return;
      if (b.kind === 'teach' && top && String(b.id).indexOf('v20_teach_daily_') === 0) {
        var newSub = 'Assigned by AI Teacher: ' + top.cat + ' weakness → ' + top.target.label;
        if (b.sub !== newSub || b.targetUnitId !== top.target.unitId) {
          b.sub = newSub;
          b.targetTab = 'teachermode';
          b.targetUnitId = top.target.unitId;
          changed = true;
        }
      }
      if (b.kind === 'drill' && top && String(b.id).indexOf('v20_drill_daily_') === 0) {
        if (b.sub !== top.reason || b.targetTab !== top.target.sub) {
          b.sub = top.reason;
          b.targetTab = top.target.sub;
          changed = true;
        }
      }
    });
    if (changed) TELC.saveState();
  }

  function buildSuggestions() {
    var dayId = getDayId();
    var dismissed = TELC.state.v19DismissedSug || {};
    var analysis = TELC.v19AnalyzeWeaknesses();
    var out = [];

    if (analysis.ranked.length) {
      var top = analysis.ranked[0];
      var sid = dayId + '|ai_weak_' + top.cat;
      if (!dismissed[sid]) {
        out.push({
          id: sid,
          badge: 'AI TEACHER ASSIGNMENT',
          title: 'Top Weakness: ' + top.cat + ' (' + top.weight + '× error weight)',
          desc: 'Add a focused ' + top.target.mins + 'm ' + top.target.subName + ' drill & open ' + top.target.label + ' to lock this in for B1?',
          acceptLabel: '✅ Accept: Add ' + top.target.mins + 'm ' + top.target.subName,
          kind: 'drill',
          dur: top.target.mins,
          targetTab: top.target.sub,
          targetUnitId: top.target.unitId,
          blockTitle: '🎯 AI-Assigned ' + top.target.subName + ' (' + top.target.mins + 'm)'
        });
      }
    }

    var earlyId = dayId + '|bonus_teach_30';
    if (!dismissed[earlyId]) {
      out.push({
        id: earlyId,
        badge: 'ADAPTIVE B1 BOOST',
        title: 'Have Extra Time Today?',
        desc: 'Add a bonus +30m Teacher Mode lesson aligned with "' + TELC.v19GetDayThemeHint(dayId) + '".',
        acceptLabel: '✅ Accept: +30m Teaching',
        kind: 'teach',
        dur: 30,
        targetTab: 'teachermode',
        targetUnitId: (analysis.ranked[0] && analysis.ranked[0].target.unitId) || 'b1_u1',
        blockTitle: '👩‍🏫 Bonus Teacher Session (30m)'
      });
    }
    return out;
  }

  function injectCoachBanner() {
    if (TELC.v238UnifiedTeacherHub) return;
    if (TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    syncDailyAssignments(dayId);

    var old = document.getElementById('v19-coach-banner');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var curSolved = (TELC.DaySolver && TELC.getCurrentDayObj) ? TELC.DaySolver.solve(TELC.getCurrentDayObj()) : null;
    if (curSolved && curSolved.meta.coachQuiet) return;
    var cutoffHm = (curSolved && curSolved.meta.studyCutoffHm) || '18:15';

    var sugs = buildSuggestions();
    if (!sugs.length) return;
    var s = sugs[0];

    var wrap = document.createElement('section');
    wrap.id = 'v19-coach-banner';
    wrap.className = 'cd !border-amber-400 bg-amber-50/40 space-y-2 my-2.5';
    wrap.innerHTML =
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div class="space-y-0.5 min-w-0">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-amber-200 text-amber-950">' + esc(s.badge) + '</span>' +
            '<span class="text-xs font-extrabold text-slate-900">👩‍🏫 ' + esc(s.title) + '</span>' +
          '</div>' +
          '<p class="text-[11px] text-slate-700 font-medium">' + esc(s.desc) + '</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          '<button type="button" data-act="v19-coach-accept" data-sid="' + esc(s.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">' + esc(s.acceptLabel) + '</button>' +
          '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(s.id) + '" class="bg !py-1 !px-2 !text-[11px]">✕ Decline</button>' +
        '</div>' +
      '</div>';

    var target = document.getElementById('v21-completed-bar') || document.getElementById('v21-completed-bar') || document.getElementById('v21-completed-bar') || document.getElementById('v20-timeline-cards') || document.querySelector('.sched-card');
    if (target && target.parentNode) {
      target.parentNode.insertBefore(wrap, target);
    }
  }

  TELC.registerActions({
    'v19-coach-accept': function (el) {
      var sid = el.getAttribute('data-sid');
      var chosen = buildSuggestions().filter(function (x) { return x.id === sid; })[0];
      if (!chosen) return;
      TELC.state.v19DismissedSug[sid] = true;
      if (typeof TELC.v19AddScheduleBlock === 'function') {
        TELC.v19AddScheduleBlock({
          kind: chosen.kind,
          badge: chosen.kind === 'teach' ? 'TEACHER SCHEDULED' : 'TEACHER ASSIGNED DRILL',
          icon: chosen.kind === 'teach' ? '👩‍🏫' : '🎯',
          title: chosen.blockTitle,
          sub: 'Assigned by AI Teacher: ' + chosen.desc,
          dur: chosen.dur,
          targetTab: chosen.targetTab,
          targetUnitId: chosen.targetUnitId
        });
      }
      TELC.saveState(true);
      TELC.renderMain();
    },
    'v19-coach-decline': function (el) {
      TELC.state.v19DismissedSug[el.getAttribute('data-sid')] = true;
      TELC.saveState();
      TELC.renderMain();
      TELC.showToast('Suggestion Dismissed', 'Your schedule stays unchanged for today.', false);
    }
  });

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    prevRenderMain();
    try { if (TELC.state && TELC.state.activeTab === 'command') syncDailyAssignments(getDayId()); } catch (err) { console.warn('[v20-p3]', err); }
  };

  try { injectCoachBanner(); } catch (e) {}

  /* v20 Part 4: Cross-Device Cloud Sync merge for Exercise Lock & v20 Cards */
  if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
    var prevV20Merge = TELC.sync.smartMergeStates;
    TELC.sync.smartMergeStates = function (local, remote) {
      if (TELC.sync && TELC.sync._v221TimestampMergeActive) return prevV20Merge(local, remote);
      var merged = prevV20Merge(local, remote);

      /* Preserve user's Exercise Lock choice */
      if (local && typeof local.exProtected === 'boolean') {
        merged.exProtected = local.exProtected;
      } else if (remote && typeof remote.exProtected === 'boolean') {
        merged.exProtected = remote.exProtected;
      }

      /* Merge per-day Breaks, Teacher Scheduled, Assigned Drills & Daily Vocab */
      var outBlk = {};
      var allDays = Object.assign({}, (remote && remote.v19ExtraBlocks) || {}, (local && local.v19ExtraBlocks) || {});
      Object.keys(allDays).forEach(function (dayId) {
        var byId = {};
        [].concat(
          (remote && remote.v19ExtraBlocks && remote.v19ExtraBlocks[dayId]) || [],
          (local && local.v19ExtraBlocks && local.v19ExtraBlocks[dayId]) || []
        ).forEach(function (it) {
          if (!it || !it.id) return;
          var prev = byId[it.id];
          if (!prev) {
            byId[it.id] = Object.assign({}, it);
          } else {
            /* Keep completed status (union), newest edit/time from local */
            byId[it.id] = Object.assign({}, prev, it, { done: Boolean(prev.done || it.done) });
          }
        });
        var arr = Object.keys(byId).map(function (k) { return byId[k]; });
        arr.sort(function (a, b) { return (a.startMin || 0) - (b.startMin || 0); });
        outBlk[dayId] = arr;
      });
      merged.v19ExtraBlocks = outBlk;

      merged.v19DismissedSug = Object.assign({}, (remote && remote.v19DismissedSug) || {}, (local && local.v19DismissedSug) || {});
      merged.v19DailyTeachSeeded = Object.assign({}, (remote && remote.v19DailyTeachSeeded) || {}, (local && local.v19DailyTeachSeeded) || {});
      var outOrd = {}, ordDays = Object.assign({}, (remote && remote.v21CardOrder) || {}, (local && local.v21CardOrder) || {});
      Object.keys(ordDays).forEach(function (dayId) {
        var seen = {}, arr = [];
        [].concat((local && local.v21CardOrder && local.v21CardOrder[dayId]) || [], (remote && remote.v21CardOrder && remote.v21CardOrder[dayId]) || []).forEach(function (tok) {
          if (typeof tok === 'string' && /^(core|extra):/.test(tok) && !seen[tok]) { seen[tok] = true; arr.push(tok); }
        });
        if (arr.length) outOrd[dayId] = arr;
      });
      merged.v21CardOrder = outOrd;
      return merged;
    };
  }


  /* v20.1 Force-Mount Booster: ensure AI Coach Banner always renders on Daily Command */
  var _v20c_raf = null;
  function scheduleV20CoachMount() {
    if (_v20c_raf) return;
    _v20c_raf = setTimeout(function () {
      _v20c_raf = null;
      try {
        if (TELC.state && TELC.state.activeTab === 'command' && !document.getElementById('v19-coach-banner')) {
          renderTimeAwareCoachBanner();
        }
      } catch (e) {}
    }, 120);
  }
  var _v20MainTarget = document.getElementById('app-main');
  if (window.MutationObserver && _v20MainTarget) {
    new MutationObserver(scheduleV20CoachMount).observe(_v20MainTarget, { childList: true });
  }
  setTimeout(scheduleV20CoachMount, 450);
  setTimeout(scheduleV20CoachMount, 1100);


  /* =====================================================================
     v21 PART 4: TIME-AWARE AI TEACHER SUGGESTIONS (Cross-Day Gap Finder)
     Checks remaining time today before 22:00. If today is too tight,
     automatically suggests scheduling onto the next upcoming day with an
     open gap inside #day-select.
     ===================================================================== */
  var DAY_CUTOFF_MIN = 22 * 60; // 22:00 cutoff

  function estimateRemainingFreeMin(dayId, isToday) {
    /* __V221_COACH_CAL__ */
    if (TELC.DaySolver) {
      var days = (TELC._coreRef && TELC._coreRef.days) || [];
      var dObj = days.filter(function (x) { return x.id === dayId; })[0] || (isToday && TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null);
      if (dObj) {
        var solved = TELC.DaySolver.solve(dObj);
        return solved.meta.coachQuiet ? 0 : solved.meta.preDinnerFreeMin;
      }
    }
    var nowMin = 9 * 60;
    if (isToday) {
      var n = new Date();
      nowMin = Math.ceil((n.getHours() * 60 + n.getMinutes()) / 5) * 5;
    }
    var windowMin = Math.max(0, DAY_CUTOFF_MIN - nowMin);
    var usedMin = 0;
    var extras = (TELC.state.v19ExtraBlocks && Array.isArray(TELC.state.v19ExtraBlocks[dayId]))
      ? TELC.state.v19ExtraBlocks[dayId]
      : [];
    extras.forEach(function (b) {
      if (!b || b.done || b.skipped) return;
      var end = (Number(b.startMin) || 0) + (Number(b.dur) || 0);
      if (isToday && end <= nowMin) return;
      usedMin += Math.max(0, Number(b.dur) || 0);
    });
    return Math.max(0, windowMin - usedMin);
  }

  function findNextOpenDay(neededMin, curDayId) {
    var sel = document.getElementById('day-select');
    var days = [];
    if (sel && sel.options) {
      for (var i = 0; i < sel.options.length; i++) {
        days.push({ id: sel.options[i].value, label: (sel.options[i].textContent || sel.options[i].value).trim() });
      }
    }
    var passedCur = false;
    for (var j = 0; j < days.length; j++) {
      var d = days[j];
      if (d.id === curDayId) { passedCur = true; continue; }
      if (!passedCur) continue;
      var free = estimateRemainingFreeMin(d.id, false);
      if (free >= neededMin) {
        return { id: d.id, label: d.label, freeMin: free };
      }
    }
    return null;
  }

  function addBlockToSpecificDay(targetDayId, opts) {
    if (TELC.DaySolver) {
      TELC.DaySolver.addBonusBlock(targetDayId, {
        kind: opts.kind || 'drill', title: opts.title, sub: opts.sub,
        dur: Math.max(5, Number(opts.dur) || 35), targetTab: opts.targetTab || 'teachermode', targetUnitId: opts.targetUnitId || ''
      });
      return;
    }
    TELC.state.v19ExtraBlocks = TELC.state.v19ExtraBlocks || {};
    if (!Array.isArray(TELC.state.v19ExtraBlocks[targetDayId])) {
      TELC.state.v19ExtraBlocks[targetDayId] = [];
    }
    var list = TELC.state.v19ExtraBlocks[targetDayId];
    var startMin = typeof opts.startMin === 'number' ? opts.startMin : (18 * 60);
    var dur = Math.max(5, Number(opts.dur) || 35);
    list.push({
      id: 'v21_ai_' + (opts.kind || 'drill') + '_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      title: opts.title,
      sub: opts.sub,
      kind: opts.kind || 'drill',
      badge: opts.kind === 'teach' ? 'TEACHER SCHEDULED' : 'TEACHER ASSIGNED DRILL',
      dur: dur,
      startMin: startMin,
      pinned: true,
      targetTab: opts.targetTab || 'teachermode',
      targetUnitId: opts.targetUnitId || '',
      done: false
    });
    list.sort(function (a, b) { return (a.startMin || 0) - (b.startMin || 0); });
    TELC.saveState(true);
  }

  function renderTimeAwareCoachBanner() {
    /* __V2351_HF1_COACH_CUTOFFHM__ */
    if (TELC.v238UnifiedTeacherHub) return;
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    if (!dayId) return;

    var old = document.getElementById('v19-coach-banner');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var curSolved = (TELC.DaySolver && TELC.getCurrentDayObj)
      ? ((TELC.DaySolver.getLastSolved && TELC.DaySolver.getLastSolved(dayId)) || TELC.DaySolver.solve(TELC.getCurrentDayObj()))
      : null;
    if (curSolved && curSolved.meta && curSolved.meta.coachQuiet) return;
    var cutoffHm = (curSolved && curSolved.meta && curSolved.meta.studyCutoffHm) || '18:15';

    var dismissed = TELC.state.v19DismissedSug || {};
    var analysis = TELC.v19AnalyzeWeaknesses();
    var top = (analysis.ranked && analysis.ranked.length) ? analysis.ranked[0] : null;
    if (!top) return;

    var neededMin = Number(top.target.mins) || 35;
    var sid = dayId + '|v21_timeaware_' + top.cat;
    if (dismissed[sid]) return;

    var todayFree = estimateRemainingFreeMin(dayId, true);
    var fitsToday = todayFree >= neededMin;
    var altDay = !fitsToday ? findNextOpenDay(neededMin, dayId) : null;
    var targetDayId = fitsToday ? dayId : (altDay ? altDay.id : dayId);
    var targetDayLabel = fitsToday ? 'Today' : (altDay ? altDay.label : 'Today');

    var msg = fitsToday
      ? ('You have ~' + todayFree + 'm open before Dinner (' + cutoffHm + '). Slot an unpinned ' + neededMin + 'm ' + top.target.subName + ' drill (' + top.cat + ') before Dinner?')
      : (altDay
          ? ('Pre-Dinner budget is full (~' + todayFree + 'm left before ' + cutoffHm + '). Swap today\'s drill focus in-place (0m added) or queue on ' + altDay.label + '?')
          : ('Pre-Dinner window is full (~' + todayFree + 'm left before ' + cutoffHm + '). Swap today\'s drill focus in-place without touching your Evening Sanctuary?'));

    var btnLbl = fitsToday
      ? ('✅ Accept: Add Today (' + neededMin + 'm)')
      : (altDay ? ('✅ Accept: Schedule on ' + altDay.id) : ('✅ Accept: Add Today (' + neededMin + 'm)'));

    var wrap = document.createElement('section');
    wrap.id = 'v19-coach-banner';
    wrap.className = 'cd !border-amber-400 bg-amber-50/40 space-y-2 my-2.5';
    wrap.innerHTML =
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div class="space-y-0.5 min-w-0">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg ' + (fitsToday ? 'bg-amber-200 text-amber-950' : 'bg-indigo-600 text-white') + '">' +
              (fitsToday ? 'TIME-AWARE AI TEACHER' : 'CROSS-DAY GAP SUGGESTION') +
            '</span>' +
            '<span class="text-xs font-extrabold text-slate-900">👩‍🏫 Top Weakness: ' + esc(top.cat) + ' (' + top.weight + '× weight)</span>' +
          '</div>' +
          '<p class="text-[11px] text-slate-700 font-medium">' + esc(msg) + '</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          (!fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sid) + '" data-sub="' + esc(top.target.sub) + '" data-uid="' + esc(top.target.unitId) + '" data-cat="' + esc(top.cat) + '" class="ba !py-1 !px-2.5 !text-[11px]">🔄 Swap Focus In-Place (0m)</button>' : '') +
          (fitsToday || altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sid) + '" data-tday="' + esc(targetDayId) + '" data-tlabel="' + esc(targetDayLabel) + '" data-cat="' + esc(top.cat) + '" data-dur="' + neededMin + '" data-sub="' + esc(top.target.sub) + '" data-subname="' + esc(top.target.subName) + '" data-uid="' + esc(top.target.unitId) + '" class="bp !py-1 !px-2.5 !text-[11px]">' + esc(btnLbl) + '</button>' : '') +
          '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sid) + '" class="bg !py-1 !px-2 !text-[11px]">✕ Decline</button>' +
        '</div>' +
      '</div>';

    /* Place right above the Completed bar if present, else above first schedule card */
    var completedBar = document.getElementById('v21-completed-bar');
    var anchor = completedBar || document.querySelector('.sched-card');
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(wrap, anchor);
    }
  }

  TELC.registerActions({
    'v221-coach-swap': function (el) {
      var sid = el.getAttribute('data-sid'), sub = el.getAttribute('data-sub') || 'corrections', uid = el.getAttribute('data-uid') || 'b1_u1', cat = el.getAttribute('data-cat') || 'Repair';
      TELC.state.v19DismissedSug[sid] = true;
      TELC.state.activeTab = 'study'; TELC.state.lastPrimaryTab = 'study'; TELC.state.studySubTab = sub;
      if (uid && sub === 'teachermode') { TELC.state.tmActiveUnitId = uid; TELC.state.tmActiveView = 'lesson'; }
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('🔄 Swapped Pre-Dinner Focus', 'Focused on ' + cat + ' inside your existing budget — Evening Sanctuary untouched.', false);
    },
    'v21-coach-accept': function (el) {
      var sid = el.getAttribute('data-sid');
      var tday = el.getAttribute('data-tday') || getDayId();
      var tlabel = el.getAttribute('data-tlabel') || 'Today';
      var cat = el.getAttribute('data-cat') || 'Word Order';
      var dur = Number(el.getAttribute('data-dur')) || 35;
      var sub = el.getAttribute('data-sub') || 'teachermode';
      var subName = el.getAttribute('data-subname') || 'Drills';
      var uid = el.getAttribute('data-uid') || 'b1_u1';

      TELC.state.v19DismissedSug[sid] = true;
      addBlockToSpecificDay(tday, {
        kind: 'drill',
        title: '🎯 AI-Assigned ' + subName + ' (' + dur + 'm)',
        sub: 'Assigned by AI Teacher: ' + cat + ' weakness (' + tlabel + ')',
        dur: dur,
        targetTab: sub,
        targetUnitId: uid
      });
      TELC.renderMain();
      TELC.showToast('✅ Scheduled on ' + tlabel, dur + 'm ' + subName + ' (' + cat + ') added by AI Teacher.', false);
    }
  });

  var _v21p4_prevRender = TELC.renderMain;
  TELC.renderMain = function () {
    _v21p4_prevRender();
    try { renderTimeAwareCoachBanner(); } catch (err) { console.warn('[v21-p4]', err); }
  };

  setTimeout(function () {
    try { renderTimeAwareCoachBanner(); } catch (e) {}
  }, 360);


  /* v22.0 PART 2: DYNAMIC DATE-RANGE AI PACING & 365-DAY LIFE RHYTHM COACH */
  TELC.registerDefaults({ v22AiAdaptation: null });

  TELC.v22GetPacingProfile = function () {
    var core = TELC._coreRef || { days: [] };
    var sDays = (core.days || []).filter(function (d) { return !d.isLifeOnly; });
    var span = Math.max(1, sDays.length || 27);
    var cur = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : (sDays[0] || {});
    var n = new Date(), todayIso = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    var daysLeft = Math.round((new Date(String(TELC.state.examDate || '2027-01-16') + 'T12:00:00') - new Date(todayIso + 'T12:00:00')) / 86400000);
    var mode = (span <= 14 || (daysLeft >= 0 && daysLeft <= 10))
      ? { id: 'crash', label: 'High-Yield Exam Lock', studyMin: 240, teachDur: 45, drillDur: 45, focus: 'Prioritize 60% Written + 60% Oral dual-hurdle tasks (30m Briefe, Oral Teil 1–3 & Sprachbausteine signals).' }
      : (span <= 35)
        ? { id: 'standard', label: 'Balanced 4-Phase Sprint', studyMin: 240, teachDur: 60, drillDur: 60, focus: 'Steady 60/25/15 output-repair-input progression across B1 grammar maps, 200 nouns & timed mocks.' }
        : { id: 'extended', label: 'Sustainable Mastery Pace', studyMin: 180, teachDur: 45, drillDur: 45, focus: 'Spaced deep-learning cadence with low fatigue, Kindle story retells & cumulative Vault mastery.' };
    /* __V234_MP1_WORK_COMMUTE_TRIP_SOLVER__ */
    var curCfg = (cur && cur.id && TELC.getDayConfig) ? TELC.getDayConfig(cur) : null;
    var hasCareerStudy = Boolean((cur && cur.isPostExam) || (curCfg && curCfg.workMode && curCfg.workMode !== 'none'));
    return { span: span, daysLeft: daysLeft, isLifeOnly: Boolean(cur.isLifeOnly && !hasCareerStudy), phase: cur.phase || 1, cur: cur, studyDays: sDays, mode: mode };
  };

  TELC.v22GetMockLabels = function () {
    var sDays = ((TELC._coreRef && TELC._coreRef.days) || []).filter(function (d) { return !d.isLifeOnly; });
    var findLbl = function (needle, fbIdx, prefix) {
      var hit = sDays.filter(function (d) { return d.mockLabel === needle; })[0] || sDays[Math.min(Math.max(0, sDays.length - 1), fbIdx)];
      return prefix + (hit && hit.shortDate ? ' (' + hit.shortDate.split(', ')[1] + ')' : '');
    };
    return [['t1', findLbl('Test 1 Diagnostic', 0, 'Test 1')], ['t2', findLbl('Timed Test 2', Math.floor(sDays.length * 0.54), 'Test 2')], ['t3', findLbl('Timed Test 3', Math.floor(sDays.length * 0.81), 'Test 3')]];
  };

  TELC.v22GetDynamicPhases = function (basePhases) {
    var sDays = ((TELC._coreRef && TELC._coreRef.days) || []).filter(function (d) { return !d.isLifeOnly; });
    if (!sDays.length) return basePhases;
    return (basePhases || []).map(function (ph) {
      var pNum = ph[0], pDays = sDays.filter(function (d) { return d.phase === pNum; });
      if (!pDays.length) return ph;
      var r1 = (pDays[0].shortDate.split(', ')[1] || pDays[0].id), r2 = (pDays[pDays.length - 1].shortDate.split(', ')[1] || pDays[pDays.length - 1].id);
      return [pNum, String(ph[1]).replace(/\([^)]*\)/, '(' + r1 + '–' + r2 + ')'), pNum === 4 ? ('Exam: ' + (sDays[sDays.length - 1].shortDate || TELC.state.examDate)) : (pDays.length + ' Sprint Days'), ph[3]];
    });
  };

  var _prevHint = TELC.v19GetDayThemeHint;
  TELC.v19GetDayThemeHint = function (dayId) {
    var prof = TELC.v22GetPacingProfile();
    return prof.mode.label + ' (Phase ' + prof.phase + ') • ' + (_prevHint ? _prevHint(dayId) : 'B1 Core Focus');
  };

  TELC.v22RunAiAdaptation = function () {
    var prof = TELC.v22GetPacingProfile(), st = TELC.state, cur = prof.cur;
    var lifeDay = TELC.getLifeDayObj ? TELC.getLifeDayObj() : cur;
    var wk = TELC.v19AnalyzeWeaknesses ? TELC.v19AnalyzeWeaknesses() : { ranked: [] };
    var topW = (wk.ranked && wk.ranked[0]) ? (wk.ranked[0].cat + ' (' + wk.ranked[0].count + ' items)') : 'Balanced B1 Lock';

    function applyPlan(plan, isAi) {
      st.v22AiAdaptation = {
        updatedAt: Date.now(), start: st.studyStartDate, exam: st.examDate, ai: !!isAi,
        pacingTitle: String(plan.pacingTitle || prof.mode.label),
        studyFocus: String(plan.studyFocus || prof.mode.focus),
        lifeRhythmNote: String(plan.lifeRhythmNote || 'Faith (ESV & prayer), Exercise & unplugged Family time stay protected today regardless of study dates.')
      };
      if (cur && !cur.isLifeOnly && cur.id) {
        var cfg = TELC.getDayConfig ? TELC.getDayConfig(cur) : null;
        if (cfg && (!cur.isHoliday || (st.holidayStudyOverride && st.holidayStudyOverride[cur.id]))) {
          cfg.studyMin = Math.max(60, Math.min(360, Number(plan.recommendedStudyMin) || prof.mode.studyMin));
          var ov = st.dayBlockOverrides && st.dayBlockOverrides[cur.id];
          if (ov) ['study_out1','study_rep','study_teach','study_out2','study_drill','study_inp','study_vocab'].forEach(function (k) { if (ov[k]) delete ov[k].dur; });
        }
        ((st.v19ExtraBlocks && st.v19ExtraBlocks[cur.id]) || []).forEach(function (b) {
          if (!b || b.done) return;
          if (b.kind === 'teach') {
            b.dur = Math.max(25, Math.min(90, Number(plan.teachDur) || prof.mode.teachDur));
            b.title = '👩‍🏫 Teacher Training (' + b.dur + 'm)';
            b.sub = 'AI Date-Adapted (' + st.v22AiAdaptation.pacingTitle + '): ' + st.v22AiAdaptation.studyFocus;
          } else if (b.kind === 'drill') {
            b.dur = Math.max(25, Math.min(90, Number(plan.drillDur) || prof.mode.drillDur));
            b.title = '🎯 Reinforcing Drills (' + b.dur + 'm)';
            b.sub = 'AI Paced (' + (prof.daysLeft >= 0 ? prof.daysLeft + 'd to Exam' : 'Review') + '): ' + topW;
          }
        });
      }
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast(isAi ? '✨ AI Adapted Schedule & Life Rhythm' : '⚡ Smart Pacing Applied', st.v22AiAdaptation.pacingTitle + ' • Faith, Exercise & Family protected daily.', false);
    }

    var fb = {
      pacingTitle: prof.mode.label + ' (' + prof.span + 'd window)', studyFocus: prof.mode.focus + ' Top repair: ' + topW + '.',
      recommendedStudyMin: prof.mode.studyMin, teachDur: prof.mode.teachDur, drillDur: prof.mode.drillDur,
      lifeRhythmNote: 'Daily Life Anchor (' + lifeDay.shortDate + '): Keep 30m ESV Scripture & prayer, daily movement, and unplugged Wife & 3 Boys time steady.'
    };
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { applyPlan(fb, false); return; }
    TELC.callAI({
      taskId: 'v22-adapt', expectJson: true, maxTokens: 900,
      system: 'Adaptive telc Deutsch B1/B2 sprint planner & 365-day family life coach for a 42yo dad of 3 sons (12y, 8y, 5m). Return ONLY JSON: {"pacingTitle":"short title","studyFocus":"1-sentence high-ROI telc plan for these dates","recommendedStudyMin":number,"teachDur":number,"drillDur":number,"lifeRhythmNote":"1-sentence daily Faith, Exercise & Family encouragement independent of study dates"}.',
      prompt: 'Study Start: ' + st.studyStartDate + ', Exam: ' + st.examDate + ' (' + prof.span + ' sprint days, ' + prof.daysLeft + 'd from today). Life-Only Day: ' + prof.isLifeOnly + '. Phase: ' + prof.phase + '. Top Weakness: ' + topW + '. Today Scripture: ' + lifeDay.scripture + '.'
    }, function (json) { applyPlan((json && typeof json === 'object') ? json : fb, !!(json && typeof json === 'object')); });
  };

  function renderV22BannerOverlay() {
    if (TELC.v238UnifiedTeacherHub) return;
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var prof = TELC.v22GetPacingProfile(), ad = TELC.state.v22AiAdaptation, busy = TELC.isBusy && TELC.isBusy('v22-adapt');
    /* __V228_MP6_HOLISTIC_TEACHER__ */
    var existing = document.getElementById('v19-coach-banner');
    if (prof.isLifeOnly) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      var lCard = document.createElement('section');
      lCard.id = 'v19-coach-banner';
      lCard.className = 'cd !border-emerald-400 bg-emerald-50/40 space-y-1.5 my-2.5';
      lCard.innerHTML = '<div class="flex flex-wrap items-center justify-between gap-2"><div class="space-y-0.5 min-w-0"><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-emerald-600 text-white">🌿 365-DAY DAILY LIFE COACH</span><span class="text-xs font-extrabold text-slate-900">Faith, Exercise &amp; Family Run Daily (Study Paused Today)</span></div><p class="text-[11px] text-slate-700 font-medium">' + esc((ad && ad.lifeRhythmNote) || 'Outside your selected Study Start → Exam window: enjoy ESV Scripture, movement & unplugged family presence with zero study pressure.') + '</p></div><button type="button" data-act="v22-ai-adapt-plan" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">' + (busy ? '⏳ Adapting...' : '✨ AI Refresh Life Focus') + '</button></div>';
      var anchor = document.getElementById('v21-completed-bar') || document.querySelector('.sched-card');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(lCard, anchor);
      return;
    }
    var matchedAd = ad && ad.start === TELC.state.studyStartDate && ad.exam === TELC.state.examDate;
    var stripHtml = '<div class="v22-ai-strip flex flex-wrap items-center justify-between gap-2 pt-2 mt-2 border-t border-amber-300/60 text-[11px]"><div class="min-w-0"><span class="tg bg-indigo-100 text-indigo-900 mr-1.5">' + esc(prof.mode.label) + ' • ' + prof.span + 'd</span><span class="text-slate-700 font-semibold">' + esc(matchedAd ? (ad.studyFocus + ' • ' + ad.lifeRhythmNote) : prof.mode.focus) + '</span></div><button type="button" data-act="v22-ai-adapt-plan" class="bd !py-1 !px-2.5 !text-[11px] shrink-0">' + (busy ? '⏳ AI Adapting...' : '✨ AI Adapt to Dates') + '</button></div>';
    if (existing) {
      var oldStrip = existing.querySelector('.v22-ai-strip');
      if (oldStrip && oldStrip.parentNode) oldStrip.parentNode.removeChild(oldStrip);
      var oldPace = existing.querySelector('.v228-pace-strip'); if (oldPace && oldPace.parentNode) oldPace.parentNode.removeChild(oldPace);
      existing.insertAdjacentHTML('beforeend', stripHtml + (TELC.renderCommandPaceStrip ? TELC.renderCommandPaceStrip() : ''));
    } else {
      var pCard = document.createElement('section');
      pCard.id = 'v19-coach-banner';
      pCard.className = 'cd !border-indigo-300 bg-indigo-50/35 my-2.5';
      pCard.innerHTML = stripHtml.replace('pt-2 mt-2 border-t border-amber-300/60 ', '') + (TELC.renderCommandPaceStrip ? TELC.renderCommandPaceStrip() : '');
      var anc = document.getElementById('v21-completed-bar') || document.getElementById('v235-shuffle-panel') || document.querySelector('.sched-card');
      if (anc && anc.parentNode) anc.parentNode.insertBefore(pCard, anc);
    }
  }

  TELC.registerActions({ 'v22-ai-adapt-plan': function () { TELC.v22RunAiAdaptation(); } });
  var _v22PrevRender = TELC.renderMain;
  TELC.renderMain = function () { _v22PrevRender(); try { renderV22BannerOverlay(); } catch (e) { console.warn('[v22-p2]', e); } };
  setTimeout(function () { try { renderV22BannerOverlay(); } catch (e) {} }, 400);

  /* __V238_MP2_TEACHER_HUB_MODEL__ */
  TELC.v238UnifiedTeacherHub = true;

  /* Clean up any stray legacy standalone #v19-coach-banner if present */
  var _staleCoach = document.getElementById('v19-coach-banner');
  if (_staleCoach && _staleCoach.parentNode) _staleCoach.parentNode.removeChild(_staleCoach);

  TELC.v238GetTeacherHubModel = function (optDayId) {
    var dayId = optDayId || getDayId();
    syncDailyAssignments(dayId);
    var prof = TELC.v22GetPacingProfile();
    var ad = TELC.state.v22AiAdaptation;
    var busyAdapt = Boolean(TELC.isBusy && TELC.isBusy('v22-adapt'));

    var curSolved = (TELC.DaySolver && TELC.getCurrentDayObj)
      ? ((TELC.DaySolver.getLastSolved && TELC.DaySolver.getLastSolved(dayId)) || TELC.DaySolver.solve(TELC.getCurrentDayObj()))
      : null;
    var coachQuiet = Boolean(curSolved && curSolved.meta && curSolved.meta.coachQuiet);
    var cutoffHm = (curSolved && curSolved.meta && curSolved.meta.studyCutoffHm) || '18:15';

    if (prof.isLifeOnly) {
      return {
        isLifeOnly: true,
        coachQuiet: false,
        cutoffHm: cutoffHm,
        busyAdapt: busyAdapt,
        oneLine: '🌿 365-Day Life Mode • Faith, Exercise & Family Active (Study Paused)',
        lifeNote: (ad && ad.lifeRhythmNote) || 'Outside your selected Study Start → Exam window: enjoy ESV Scripture, movement & unplugged family presence with zero study pressure.',
        sug: null,
        paceStripHtml: ''
      };
    }

    var analysis = TELC.v19AnalyzeWeaknesses();
    var top = (analysis.ranked && analysis.ranked.length) ? analysis.ranked[0] : null;
    var dismissed = TELC.state.v19DismissedSug || {};
    var sug = null;

    if (top && !coachQuiet) {
      var sid = dayId + '|v21_timeaware_' + top.cat;
      if (!dismissed[sid]) {
        var neededMin = Number(top.target.mins) || 35;
        var todayFree = estimateRemainingFreeMin(dayId, true);
        var fitsToday = todayFree >= neededMin;
        var altDay = !fitsToday ? findNextOpenDay(neededMin, dayId) : null;
        var targetDayId = fitsToday ? dayId : (altDay ? altDay.id : dayId);
        var targetDayLabel = fitsToday ? 'Today' : (altDay ? altDay.label : 'Today');
        sug = {
          sid: sid,
          cat: top.cat,
          weight: top.weight,
          dur: neededMin,
          sub: top.target.sub,
          subName: top.target.subName,
          uid: top.target.unitId,
          todayFree: todayFree,
          fitsToday: fitsToday,
          altDay: altDay,
          targetDayId: targetDayId,
          targetDayLabel: targetDayLabel,
          cutoffHm: cutoffHm
        };
      }
    }

    var matchedAd = ad && ad.start === TELC.state.studyStartDate && ad.exam === TELC.state.examDate;
    var sprintBadge = prof.mode.label + ' • ' + prof.span + 'd';
    var sprintFocus = matchedAd ? (ad.studyFocus + ' • ' + ad.lifeRhythmNote) : prof.mode.focus;
    var paceStripHtml = (typeof TELC.renderCommandPaceStrip === 'function') ? TELC.renderCommandPaceStrip() : '';
    var vaultCnt = Number(analysis.totalActive) || 0;
    var daysLeftStr = prof.daysLeft >= 0 ? (prof.daysLeft + 'd to Exam') : 'C1 Runway';
    var oneLine = sug
      ? ('Top Weakness: ' + sug.cat + ' (' + sug.weight + '×) • ~' + sug.todayFree + 'm free <' + cutoffHm)
      : (prof.mode.label + ' • ' + daysLeftStr + (vaultCnt ? (' • Vault: ' + vaultCnt) : ''));

    return {
      isLifeOnly: false,
      coachQuiet: coachQuiet,
      cutoffHm: cutoffHm,
      busyAdapt: busyAdapt,
      sprintBadge: sprintBadge,
      sprintFocus: sprintFocus,
      vaultCnt: vaultCnt,
      daysLeft: prof.daysLeft,
      oneLine: oneLine,
      sug: sug,
      paceStripHtml: paceStripHtml
    };
  };

})();

/* __V2354_MP1_TEACHER_TASK_SPRINT_JUMP__ */
(function initV2354TeacherTaskSprintJump() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  function isPhoneDevice() {
    return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
  }

  function ensureBalancedSprintBannerMounted() {
    var existing = document.getElementById('v19-coach-banner');
    if (existing) return existing;
    if (!TELC.state || TELC.state.activeTab !== 'command') return null;

    /* Build the Balanced 4-Phase Sprint + AI Teacher & Pace card directly if not yet mounted */
    var prof = (typeof TELC.v22GetPacingProfile === 'function')
      ? TELC.v22GetPacingProfile()
      : { span: 24, mode: { label: 'Balanced 4-Phase Sprint', focus: 'Steady 60/25/15 output-repair-input progression.' } };
    var ad = TELC.state.v22AiAdaptation;
    var matchedAd = ad && ad.start === TELC.state.studyStartDate && ad.exam === TELC.state.examDate;
    var busy = Boolean(TELC.isBusy && TELC.isBusy('v22-adapt'));

    var card = document.createElement('section');
    card.id = 'v19-coach-banner';
    card.className = 'cd !border-indigo-300 bg-indigo-50/35 my-2.5';
    card.innerHTML =
      '<div class="v22-ai-strip flex flex-wrap items-center justify-between gap-2 text-[11px]">' +
        '<div class="min-w-0"><span class="tg bg-indigo-100 text-indigo-900 mr-1.5">' + esc(prof.mode.label) + ' &bull; ' + prof.span + 'd</span>' +
        '<span class="text-slate-700 font-semibold">' + esc(matchedAd ? (ad.studyFocus + ' • ' + ad.lifeRhythmNote) : prof.mode.focus) + '</span></div>' +
        '<button type="button" data-act="v22-ai-adapt-plan" class="bd !py-1 !px-2.5 !text-[11px] shrink-0">' + (busy ? '⏳ AI Adapting...' : '✨ AI Adapt to Dates') + '</button>' +
      '</div>' +
      (typeof TELC.renderCommandPaceStrip === 'function' ? TELC.renderCommandPaceStrip() : '');

    var anc = document.getElementById('v21-completed-bar') || document.getElementById('v235-shuffle-panel') || document.querySelector('.sched-card');
    if (anc && anc.parentNode) {
      anc.parentNode.insertBefore(card, anc);
      return card;
    }
    var main = document.getElementById('app-main');
    if (main) {
      main.appendChild(card);
      return card;
    }
    return null;
  }

  function jumpToBalancedSprintSection() {
    var st = TELC.state;
    if (!st) return;
    if (typeof TELC.v238FocusUnifiedTeacher === 'function') {
      if (st.activeTab !== 'command') { st.activeTab = 'command'; st.lastPrimaryTab = 'command'; }
      if (TELC.DaySolver && TELC.DaySolver.isShuffleMode && TELC.DaySolver.isShuffleMode()) TELC.DaySolver.setShuffleMode(false);
      TELC.v238FocusUnifiedTeacher();
      return;
    }

    var needsRender = false;
    if (st.activeTab !== 'command') {
      st.activeTab = 'command';
      st.lastPrimaryTab = 'command';
      needsRender = true;
    }
    if (TELC.DaySolver && typeof TELC.DaySolver.isShuffleMode === 'function' && TELC.DaySolver.isShuffleMode()) {
      TELC.DaySolver.setShuffleMode(false);
      needsRender = true;
    }
    if (needsRender) {
      TELC.saveState(false, true);
      TELC.renderMain();
    }

    /* On Phone, condense #v2353-flow-card into its compact pill so the Sprint card has full screen height;
       on PC, keep #v2353-flow-card 100% expanded! */
    var flowCard = document.getElementById('v2353-flow-card');
    if (isPhoneDevice()) {
      if (TELC.flowUi) TELC.flowUi.mini = true;
      if (flowCard) flowCard.classList.add('is-flow-mini');
    } else {
      if (TELC.flowUi) TELC.flowUi.mini = false;
      if (flowCard) flowCard.classList.remove('is-flow-mini');
    }

    var performScroll = function () {
      var banner = document.getElementById('v19-coach-banner') || ensureBalancedSprintBannerMounted();
      if (!banner) return;

      var targetEl = banner.querySelector('.v22-ai-strip') || banner;
      var fc = document.getElementById('v2353-flow-card');
      var hdr = document.querySelector('header.sticky');
      var stickyTopPx = fc ? (parseFloat(window.getComputedStyle(fc).top) || 0) : 0;
      if (!stickyTopPx) {
        stickyTopPx = (hdr ? hdr.offsetHeight : 92) + 4;
      }
      var flowH = fc ? fc.offsetHeight : 0;
      var clearance = stickyTopPx + flowH + 12;

      var curScroll = window.pageYOffset || window.scrollY || 0;
      var bannerTop = banner.getBoundingClientRect().top + curScroll;
      var destY = Math.max(0, Math.round(bannerTop - clearance));

      window.scrollTo({ top: destY, behavior: 'smooth' });

      banner.classList.remove('v2354-sprint-focus');
      void banner.offsetWidth;
      banner.classList.add('v2354-sprint-focus');
      if (targetEl && targetEl !== banner) {
        targetEl.scrollIntoView = targetEl.scrollIntoView;
      }
      setTimeout(function () {
        if (banner) banner.classList.remove('v2354-sprint-focus');
      }, 2300);
    };

    requestAnimationFrame(performScroll);
  }

  TELC.jumpToBalancedSprintSection = jumpToBalancedSprintSection;

  /* Override both action aliases after Module 23 loads so clicking '👩‍🏫 + Teacher Task' jumps cleanly */
  TELC.registerActions({
    'v234-add-teacher-task': function () {
      jumpToBalancedSprintSection();
    },
    'v234-teacher-task': function () {
      jumpToBalancedSprintSection();
    }
  });
})();
