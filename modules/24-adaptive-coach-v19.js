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
    if (TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    syncDailyAssignments(dayId);

    var old = document.getElementById('v19-coach-banner');
    if (old && old.parentNode) old.parentNode.removeChild(old);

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
    try { injectCoachBanner(); } catch (err) { console.warn('[v20-p3]', err); }
  };

  try { injectCoachBanner(); } catch (e) {}

  /* v20 Part 4: Cross-Device Cloud Sync merge for Exercise Lock & v20 Cards */
  if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
    var prevV20Merge = TELC.sync.smartMergeStates;
    TELC.sync.smartMergeStates = function (local, remote) {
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
          injectCoachBanner();
        }
      } catch (e) {}
    }, 120);
  }
  if (window.MutationObserver && document.body) {
    new MutationObserver(scheduleV20CoachMount).observe(document.body, { childList: true, subtree: true });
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
    if (TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    if (!dayId) return;

    var old = document.getElementById('v19-coach-banner');
    if (old && old.parentNode) old.parentNode.removeChild(old);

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
      ? ('You have ~' + todayFree + 'm open before 22:00. Add a ' + neededMin + 'm ' + top.target.subName + ' drill (' + top.cat + ') today?')
      : (altDay
          ? ('Today looks tight (~' + todayFree + 'm left before 22:00). Schedule a ' + neededMin + 'm ' + top.target.subName + ' drill on ' + altDay.label + ' (~' + altDay.freeMin + 'm open)?')
          : ('Only ~' + todayFree + 'm left before 22:00. Squeeze in a ' + neededMin + 'm ' + top.target.subName + ' drill today?'));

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
          '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sid) + '" data-tday="' + esc(targetDayId) + '" data-tlabel="' + esc(targetDayLabel) + '" data-cat="' + esc(top.cat) + '" data-dur="' + neededMin + '" data-sub="' + esc(top.target.sub) + '" data-subname="' + esc(top.target.subName) + '" data-uid="' + esc(top.target.unitId) + '" class="bp !py-1 !px-2.5 !text-[11px]">' + esc(btnLbl) + '</button>' +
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

})();
