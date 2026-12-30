/* =====================================================================
   MODULE 24 (v24.2): AI TEACHER `TELC.CoachModel` SINGLE SOURCE OF TRUTH
   - Weakness Ranking (Corrections Vault + Flagged Visual Grammar Maps)
   - Dynamic Date-Range Sprint Pacing, Mock Labels & 4-Phase Scaling
   - Time-Aware Pre-Dinner Free-Window & Cross-Day Gap Finder
   - Structured Snapshot for Unified Flow + AI Teacher Hub (Zero DOM Mutation)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  TELC.registerDefaults({
    v19DismissedSug: {},
    v22AiAdaptation: null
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

  var DAY_CYCLE = [
    'Cases & Prepositions → B1 #15',
    'Word Order & Connectors → B1 #13',
    'Perfekt, Modals & Verbs → A2 #10',
    'Briefe & 4 Leitpunkte → B1 #19',
    'Oral Teil 1–3 & Flow → B1 #19'
  ];

  function getSelectedDayId() {
    return (TELC.state && TELC.state.selectedDayId) ||
      ((TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10));
  }

  function getTodayIso() {
    return (TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }

  /* 1. Active Corrections Vault & Visual Grammar Map Weakness Analyzer */
  function analyzeWeaknesses() {
    var st = TELC.state || {};
    var log = (st.correctionsLog || []).filter(function (c) { return c && !c.mastered; });
    var scores = {}, counts = {};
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

    var revMaps = Object.keys(st.vgmMapRevisit || {}).filter(function (k) {
      return Boolean(st.vgmMapRevisit[k]);
    });
    return { totalActive: log.length, ranked: ranked, revMaps: revMaps };
  }

  /* 2. Dynamic Date-Range Pacing Profile, Mock Labels & 4-Phase Scaling */
  function getPacingProfile() {
    var core = TELC._coreRef || { days: [] };
    var sDays = (core.days || []).filter(function (d) { return !d.isLifeOnly; });
    var span = Math.max(1, sDays.length || 27);
    var cur = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : (sDays[0] || {});
    var todayIso = getTodayIso();
    var examIso = String((TELC.state && TELC.state.examDate) || '2027-01-16');
    var daysLeft = Math.round((new Date(examIso + 'T12:00:00') - new Date(todayIso + 'T12:00:00')) / 86400000);

    var mode = (span <= 14 || (daysLeft >= 0 && daysLeft <= 10))
      ? { id: 'crash', label: 'High-Yield Exam Lock', studyMin: 240, teachDur: 45, drillDur: 45, focus: 'Prioritize 60% Written + 60% Oral dual-hurdle tasks (30m Briefe, Oral Teil 1–3 & Sprachbausteine signals).' }
      : (span <= 35)
        ? { id: 'standard', label: 'Balanced 4-Phase Sprint', studyMin: 240, teachDur: 60, drillDur: 60, focus: 'Steady 60/25/15 output-repair-input progression across B1 grammar maps, 200 nouns & timed mocks.' }
        : { id: 'extended', label: 'Sustainable Mastery Pace', studyMin: 180, teachDur: 45, drillDur: 45, focus: 'Spaced deep-learning cadence with low fatigue, Kindle story retells & cumulative Vault mastery.' };

    var curCfg = (cur && cur.id && TELC.getDayConfig) ? TELC.getDayConfig(cur) : null;
    var hasCareerStudy = Boolean((cur && cur.isPostExam) || (curCfg && curCfg.workMode && curCfg.workMode !== 'none'));
    return {
      span: span,
      daysLeft: daysLeft,
      isLifeOnly: Boolean(cur.isLifeOnly && !hasCareerStudy),
      phase: cur.phase || 1,
      cur: cur,
      studyDays: sDays,
      mode: mode
    };
  }

  function getBaseThemeHint(dayId) {
    var analysis = analyzeWeaknesses();
    if (analysis.ranked.length) {
      var top = analysis.ranked[0];
      return top.cat + ' Focus → ' + top.target.label;
    }
    var n = Number(String(dayId || '').slice(-2)) || 1;
    return DAY_CYCLE[n % DAY_CYCLE.length];
  }

  function getDayThemeHint(dayId) {
    var prof = getPacingProfile();
    return prof.mode.label + ' (Phase ' + prof.phase + ') • ' + getBaseThemeHint(dayId);
  }

  function getMockLabels() {
    var sDays = ((TELC._coreRef && TELC._coreRef.days) || []).filter(function (d) { return !d.isLifeOnly; });
    var findLbl = function (needle, fbIdx, prefix) {
      var hit = sDays.filter(function (d) { return d.mockLabel === needle; })[0] || sDays[Math.min(Math.max(0, sDays.length - 1), fbIdx)];
      return prefix + (hit && hit.shortDate ? ' (' + hit.shortDate.split(', ')[1] + ')' : '');
    };
    return [
      ['t1', findLbl('Test 1 Diagnostic', 0, 'Test 1')],
      ['t2', findLbl('Timed Test 2', Math.floor(sDays.length * 0.54), 'Test 2')],
      ['t3', findLbl('Timed Test 3', Math.floor(sDays.length * 0.81), 'Test 3')]
    ];
  }

  function getDynamicPhases(basePhases) {
    var sDays = ((TELC._coreRef && TELC._coreRef.days) || []).filter(function (d) { return !d.isLifeOnly; });
    if (!sDays.length) return basePhases;
    return (basePhases || []).map(function (ph) {
      var pNum = ph[0], pDays = sDays.filter(function (d) { return d.phase === pNum; });
      if (!pDays.length) return ph;
      var r1 = (pDays[0].shortDate.split(', ')[1] || pDays[0].id);
      var r2 = (pDays[pDays.length - 1].shortDate.split(', ')[1] || pDays[pDays.length - 1].id);
      return [
        pNum,
        String(ph[1]).replace(/\([^)]*\)/, '(' + r1 + '–' + r2 + ')'),
        pNum === 4 ? ('Exam: ' + (sDays[sDays.length - 1].shortDate || TELC.state.examDate)) : (pDays.length + ' Sprint Days'),
        ph[3]
      ];
    });
  }

  /* 3. Time-Aware Pre-Dinner Free Capacity & Cross-Day Gap Finder (via DaySolver SSoT) */
  function estimateRemainingFreeMin(dayId, isToday) {
    if (TELC.DaySolver) {
      var days = (TELC._coreRef && TELC._coreRef.days) || [];
      var dObj = days.filter(function (x) { return x.id === dayId; })[0] ||
        (isToday && TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null);
      if (dObj) {
        var solved = (isToday && TELC.DaySolver.getLastSolved && TELC.DaySolver.getLastSolved(dayId)) ||
          TELC.DaySolver.solve(dObj);
        return (solved && solved.meta && !solved.meta.coachQuiet) ? (Number(solved.meta.preDinnerFreeMin) || 0) : 0;
      }
    }
    return isToday ? 60 : 120;
  }

  function findNextOpenDay(neededMin, curDayId) {
    var days = (TELC._coreRef && TELC._coreRef.days) || [];
    var passedCur = false;
    for (var i = 0; i < days.length; i++) {
      var d = days[i];
      if (!d) continue;
      if (d.id === curDayId) { passedCur = true; continue; }
      if (!passedCur) continue;
      var free = estimateRemainingFreeMin(d.id, false);
      if (free >= neededMin) {
        return { id: d.id, label: (d.label ? (d.label + ' — ' + d.shortDate) : d.id), freeMin: free };
      }
    }
    return null;
  }

  function scheduleAssignedBlock(targetDayId, opts) {
    if (TELC.DaySolver && typeof TELC.DaySolver.addBonusBlock === 'function') {
      TELC.DaySolver.addBonusBlock(targetDayId, {
        kind: opts.kind || 'drill',
        title: opts.title,
        sub: opts.sub,
        dur: Math.max(5, Number(opts.dur) || 35),
        targetTab: opts.targetTab || 'teachermode',
        targetUnitId: opts.targetUnitId || ''
      });
    }
  }

  /* 4. AI Date-Range Adaptation Runner */
  function runAiDateAdaptation() {
    var prof = getPacingProfile(), st = TELC.state, cur = prof.cur;
    var lifeDay = TELC.getLifeDayObj ? TELC.getLifeDayObj() : cur;
    var wk = analyzeWeaknesses();
    var topW = (wk.ranked && wk.ranked[0]) ? (wk.ranked[0].cat + ' (' + wk.ranked[0].count + ' items)') : 'Balanced B1 Lock';

    function applyPlan(plan, isAi) {
      st.v22AiAdaptation = {
        updatedAt: Date.now(),
        start: st.studyStartDate,
        exam: st.examDate,
        ai: Boolean(isAi),
        pacingTitle: String(plan.pacingTitle || prof.mode.label),
        studyFocus: String(plan.studyFocus || prof.mode.focus),
        lifeRhythmNote: String(plan.lifeRhythmNote || 'Faith (ESV & prayer), Exercise & unplugged Family time stay protected today regardless of study dates.')
      };
      if (cur && !cur.isLifeOnly && cur.id) {
        var cfg = TELC.getDayConfig ? TELC.getDayConfig(cur) : null;
        if (cfg && (!cur.isHoliday || (st.holidayStudyOverride && st.holidayStudyOverride[cur.id]))) {
          cfg.studyMin = Math.max(60, Math.min(360, Number(plan.recommendedStudyMin) || prof.mode.studyMin));
          var ov = st.dayBlockOverrides && st.dayBlockOverrides[cur.id];
          if (ov) {
            ['study_out1','study_rep','study_teach','study_out2','study_drill','study_inp','study_vocab'].forEach(function (k) {
              if (ov[k]) delete ov[k].dur;
            });
          }
        }
      }
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast(
        isAi ? '✨ AI Adapted Schedule & Life Rhythm' : '⚡ Smart Pacing Applied',
        st.v22AiAdaptation.pacingTitle + ' • Faith, Exercise & Family protected daily.',
        false
      );
    }

    var fb = {
      pacingTitle: prof.mode.label + ' (' + prof.span + 'd window)',
      studyFocus: prof.mode.focus + ' Top repair: ' + topW + '.',
      recommendedStudyMin: prof.mode.studyMin,
      teachDur: prof.mode.teachDur,
      drillDur: prof.mode.drillDur,
      lifeRhythmNote: 'Daily Life Anchor (' + (lifeDay && lifeDay.shortDate ? lifeDay.shortDate : 'Today') + '): Keep 30m ESV Scripture & prayer, daily movement, and unplugged Wife & 3 Boys time steady.'
    };
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      applyPlan(fb, false);
      return;
    }
    TELC.callAI({
      taskId: 'v22-adapt',
      expectJson: true,
      maxTokens: 750,
      system: 'Adaptive telc Deutsch B1/B2 sprint planner & 365-day family life coach for a 42yo dad of 3 sons (12y, 8y, 5m). Return ONLY JSON: {"pacingTitle":"short title","studyFocus":"1-sentence high-ROI telc plan for these dates","recommendedStudyMin":number,"teachDur":number,"drillDur":number,"lifeRhythmNote":"1-sentence daily Faith, Exercise & Family encouragement independent of study dates"}.',
      prompt: 'Study Start: ' + st.studyStartDate + ', Exam: ' + st.examDate + ' (' + prof.span + ' sprint days, ' + prof.daysLeft + 'd from today). Life-Only Day: ' + prof.isLifeOnly + '. Phase: ' + prof.phase + '. Top Weakness: ' + topW + '. Today Scripture: ' + (lifeDay && lifeDay.scripture ? lifeDay.scripture : 'Psalm 103:1-5') + '.'
    }, function (json) {
      applyPlan((json && typeof json === 'object') ? json : fb, Boolean(json && typeof json === 'object'));
    });
  }

  /* 5. Structured Teacher Hub Snapshot (Consumed Directly by Unified Flow + Teacher Hub) */
  function getSnapshot(optDayId) {
    var st = TELC.state || {};
    var dayId = optDayId || getSelectedDayId();
    var prof = getPacingProfile();
    var ad = st.v22AiAdaptation;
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

    var analysis = analyzeWeaknesses();
    var top = (analysis.ranked && analysis.ranked.length) ? analysis.ranked[0] : null;
    var dismissed = st.v19DismissedSug || {};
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

    var matchedAd = ad && ad.start === st.studyStartDate && ad.exam === st.examDate;
    var sprintBadge = prof.mode.label + ' • ' + prof.span + 'd';
    var sprintFocus = matchedAd ? (ad.studyFocus + ' • ' + ad.lifeRhythmNote) : prof.mode.focus;
    var paceStripHtml = (st.activeTab === 'study' && typeof TELC.renderStudyOnlyPaceStrip === 'function') ? TELC.renderStudyOnlyPaceStrip() : '';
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
  }

  function focusTeacherHub() {
    var st = TELC.state;
    if (!st) return;
    if (st.activeTab !== 'command') {
      st.activeTab = 'command';
      st.lastPrimaryTab = 'command';
      TELC.saveState(false, true);
      TELC.renderMain();
    }
    if (TELC.DaySolver && TELC.DaySolver.isShuffleMode && TELC.DaySolver.isShuffleMode()) {
      TELC.DaySolver.setShuffleMode(false);
    }
    if (typeof TELC.v238FocusUnifiedTeacher === 'function') {
      TELC.v238FocusUnifiedTeacher();
    } else if (typeof TELC.v240OpenCoachModal === 'function') {
      TELC.v240OpenCoachModal();
    }
  }

  /* Export Canonical SSoT + 100% Backward-Compatible Global Aliases */
  TELC.v238UnifiedTeacherHub = true;
  TELC.CoachModel = {
    analyzeWeaknesses: analyzeWeaknesses,
    getDayThemeHint: getDayThemeHint,
    getPacingProfile: getPacingProfile,
    getMockLabels: getMockLabels,
    getDynamicPhases: getDynamicPhases,
    estimateRemainingFreeMin: estimateRemainingFreeMin,
    findNextOpenDay: findNextOpenDay,
    getSnapshot: getSnapshot,
    runAiAdaptation: runAiDateAdaptation,
    focusTeacherHub: focusTeacherHub
  };

  TELC.v19AnalyzeWeaknesses = analyzeWeaknesses;
  TELC.v19GetDayThemeHint = getDayThemeHint;
  TELC.v22GetPacingProfile = getPacingProfile;
  TELC.v22GetMockLabels = getMockLabels;
  TELC.v22GetDynamicPhases = getDynamicPhases;
  TELC.v22RunAiAdaptation = runAiDateAdaptation;
  TELC.v238GetTeacherHubModel = getSnapshot;
  TELC.jumpToBalancedSprintSection = focusTeacherHub;

  TELC.registerActions({
    'v19-coach-accept': function (el) {
      var sid = el.getAttribute('data-sid') || '';
      var wk = analyzeWeaknesses();
      var top = (wk.ranked && wk.ranked[0]) || null;
      TELC.state.v19DismissedSug[sid] = true;
      if (top) {
        scheduleAssignedBlock(getSelectedDayId(), {
          kind: 'drill',
          title: '🎯 AI-Assigned ' + top.target.subName + ' (' + top.target.mins + 'm)',
          sub: top.reason,
          dur: top.target.mins,
          targetTab: top.target.sub,
          targetUnitId: top.target.unitId
        });
      }
      TELC.saveState(true);
      TELC.renderMain();
    },
    'v19-coach-decline': function (el) {
      TELC.state.v19DismissedSug[el.getAttribute('data-sid') || ''] = true;
      TELC.saveState();
      TELC.renderMain();
      TELC.showToast('Suggestion Dismissed', 'Your schedule stays unchanged for today.', false);
    },
    'v221-coach-swap': function (el) {
      var sid = el.getAttribute('data-sid') || '';
      var sub = el.getAttribute('data-sub') || 'corrections';
      var uid = el.getAttribute('data-uid') || 'b1_u1';
      var cat = el.getAttribute('data-cat') || 'Repair';
      TELC.state.v19DismissedSug[sid] = true;
      TELC.state.activeTab = 'study';
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.studySubTab = sub;
      if (uid && sub === 'teachermode') {
        TELC.state.tmActiveUnitId = uid;
        TELC.state.tmActiveView = 'lesson';
      }
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🔄 Swapped Pre-Dinner Focus', 'Focused on ' + cat + ' inside your existing budget — Evening Sanctuary untouched.', false);
    },
    'v21-coach-accept': function (el) {
      var sid = el.getAttribute('data-sid') || '';
      var tday = el.getAttribute('data-tday') || getSelectedDayId();
      var tlabel = el.getAttribute('data-tlabel') || 'Today';
      var cat = el.getAttribute('data-cat') || 'Word Order';
      var dur = Number(el.getAttribute('data-dur')) || 35;
      var sub = el.getAttribute('data-sub') || 'teachermode';
      var subName = el.getAttribute('data-subname') || 'Drills';
      var uid = el.getAttribute('data-uid') || 'b1_u1';

      TELC.state.v19DismissedSug[sid] = true;
      scheduleAssignedBlock(tday, {
        kind: 'drill',
        title: '🎯 AI-Assigned ' + subName + ' (' + dur + 'm)',
        sub: 'Assigned by AI Teacher: ' + cat + ' weakness (' + tlabel + ')',
        dur: dur,
        targetTab: sub,
        targetUnitId: uid
      });
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Scheduled on ' + tlabel, dur + 'm ' + subName + ' (' + cat + ') added by AI Teacher.', false);
    },
    'v22-ai-adapt-plan': function () {
      runAiDateAdaptation();
    },
    'v234-add-teacher-task': function () {
      focusTeacherHub();
    },
    'v234-teacher-task': function () {
      focusTeacherHub();
    }
  });
})();
