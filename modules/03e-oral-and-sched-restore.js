/* ============================================================================
   STANDFEST v24.6.0 — MODULE 03e: ORAL PERSONA HANDLERS, SCHED HISTORY & SMART RESTORE
   (Extracted cleanly from 03-command-and-shell.js L9718..L10304)
   ============================================================================ */
/* __V2435_ORAL_PERSONA_VOICE_HANDLERS__ */
(function initV2435OralPersonaVoiceHandlers() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var SAMPLES = {
    lukas: 'Hallo! Ich bin Lukas aus Schwachhausen. Wollen wir direkt mit unserer Prüfungsaufgabe loslegen?',
    julia: 'Hallo, ich bin Julia aus Findorff! Ich freue mich auf unser gemeinsames Prüfungsgespräch.',
    markus: 'Guten Tag, Markus hier. Lass uns die Punkte strukturiert durchgehen und eine gute Lösung finden.',
    sabine: 'Guten Tag, ich bin Sabine! Ich bin gespannt auf deine Argumente und Ideen zu unserem Thema.'
  };
  TELC.registerActions({
    'oral-surprise-partner': function () {
      var keys = ['lukas', 'julia', 'markus', 'sabine'].filter(function (k) { return k !== TELC.state.oralPartner; });
      var pick = keys[Math.floor(Math.random() * keys.length)] || 'markus';
      TELC.state.oralPartner = pick;
      if (TELC.state.oralLiveSession) TELC.state.oralLiveSession.partner = pick;
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      if (TELC.StudioTTS) TELC.StudioTTS.speak(SAMPLES[pick], 'role:' + pick);
    },
    'oral-audition-partner': function () {
      var pid = (TELC.state && TELC.state.oralPartner) || 'lukas';
      if (TELC.StudioTTS) TELC.StudioTTS.speak(SAMPLES[pid] || SAMPLES.lukas, 'role:' + pid);
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-oral-partner-sel')) {
      var nxt = t.value || 'lukas';
      TELC.state.oralPartner = nxt;
      if (TELC.state.oralLiveSession) TELC.state.oralLiveSession.partner = nxt;
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
    } else if (t.hasAttribute('data-oral-voice-model')) {
      var role = t.getAttribute('data-oral-voice-model') || 'lukas';
      if (TELC.VoiceCasting) TELC.VoiceCasting.setRoleVoice(role, t.value);
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      if (TELC.StudioTTS) TELC.StudioTTS.speak(SAMPLES[role] || SAMPLES.lukas, 'role:' + role);
    } else if (t.hasAttribute('data-oral-examiner-voice')) {
      if (TELC.VoiceCasting) TELC.VoiceCasting.setRoleVoice('examiner', t.value);
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      if (TELC.StudioTTS) TELC.StudioTTS.speak('Guten Tag und herzlich willkommen zur mündlichen Prüfung.', 'role:examiner');
    }
  });
})();

/* __V2444_SCHED_HISTORY_TRACKER__ */
(function initV2444ScheduleHistoryTracker() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC.SchedHistory) return;
  var LS_KEY = 'telc_sched_history_v2444';
  var MAX_STEPS = 25;
  var TRACK_KEYS = ['dayBlockOverrides', 'dayTransitionMin', 'dayFlowCursor', 'dayCatchCompress', 'dayCardOrder', 'dayBlockOrders', 'dayBlocksDone'];
  var MUTATING_ACTS = /^(?:sched-apply-time|sched-shift-now|sched-start-now|sched-reset-card|sched-resume-now|sched-catch-back|sched-reset-times|move-block|toggle-block|v221-scale-dur|v221-defer-restore|v221-defer-tomorrow|v2434-rollover-donow|v2434-rollover-skiptoday|v235-tog-shuffle)$/;
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveStore(stObj) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(stObj)); } catch (e) {}
  }
  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function takeDaySnap(dayId) {
    var s = TELC.state || {}, out = { ts: Date.now() };
    TRACK_KEYS.forEach(function (k) {
      var map = s[k];
      if (map && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, dayId)) {
        out[k] = clone(map[dayId]);
      }
    });
    return out;
  }
  function applyDaySnap(dayId, snap) {
    if (!snap || !TELC.state) return;
    TRACK_KEYS.forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(snap, k) && snap[k] !== undefined) {
        TELC.state[k] = TELC.state[k] || {};
        TELC.state[k][dayId] = clone(snap[k]);
      } else if (TELC.state[k]) {
        delete TELC.state[k][dayId];
      }
    });
  }
  function getDayBucket(store, dayId) {
    if (!store[dayId]) store[dayId] = { baseline: takeDaySnap(dayId), undo: [] };
    return store[dayId];
  }
  function recordBeforeChange(dayId) {
    if (!dayId) return;
    var store = loadStore(), b = getDayBucket(store, dayId);
    var snap = takeDaySnap(dayId);
    var last = b.undo.length ? b.undo[b.undo.length - 1] : null;
    if (!last || JSON.stringify(last) !== JSON.stringify(snap)) {
      b.undo.push(snap);
      if (b.undo.length > MAX_STEPS) b.undo.shift();
      saveStore(store);
    }
  }
  function rollbackOneStep(dayId) {
    var store = loadStore(), b = store[dayId];
    if (!b || !b.undo || !b.undo.length) {
      TELC.showToast('Nothing to Roll Back', 'Already at the earliest tracked state for today.', false);
      return;
    }
    var prev = b.undo.pop();
    saveStore(store);
    applyDaySnap(dayId, prev);
    TELC.saveState(true); TELC.renderMain();
    TELC.showToast('↩ Rolled Back 1 Step', 'Restored the previous schedule state (' + b.undo.length + ' step(s) left).', false);
  }
  function fullResetToStartOfDay(dayId, label) {
    recordBeforeChange(dayId);
    var store = loadStore(), b = getDayBucket(store, dayId);
    if (b.baseline) applyDaySnap(dayId, b.baseline);
    else {
      TRACK_KEYS.forEach(function (k) { if (TELC.state[k]) delete TELC.state[k][dayId]; });
    }
    TELC.saveState(true); TELC.renderMain();
    TELC.showToast('↺ Full Reset Complete', 'Restored ' + (label || dayId) + ' to its start-of-day baseline (tap ↩ Roll Back to undo).', false);
  }
  /* Capture baseline early & snapshot before every mutating schedule action */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (MUTATING_ACTS.test(act) && act !== 'sched-reset-times' && TELC.state && TELC.state.selectedDayId) {
      recordBeforeChange(TELC.state.selectedDayId);
    }
  }, true);
  /* Inject compact ↩ Roll Back button right beside ↺ Reset Times in Daily Command */
  function injectRollbackBtn() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var rBtns = document.querySelectorAll('[data-act="sched-reset-times"]');
    Array.prototype.forEach.call(rBtns, function (rb) {
      if (!rb.parentNode || rb.parentNode.querySelector('[data-act="sched-rollback-1"]')) return;
      var ub = document.createElement('button');
      ub.type = 'button'; ub.setAttribute('data-act', 'sched-rollback-1');
      ub.className = 'bg !py-1 !px-2 !text-[11px] !text-indigo-700 !border-indigo-200 font-bold';
      ub.title = 'Undo last schedule change (Roll Back 1 Step)';
      ub.textContent = '↩ Roll Back';
      rb.parentNode.insertBefore(ub, rb);
    });
  }
  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2444Hist) {
    var _prevRM = TELC.renderMain;
    var _nextRM = function () {
      var r = _prevRM.apply(TELC, arguments);
      if (TELC.state && TELC.state.selectedDayId) { var s = loadStore(); getDayBucket(s, TELC.state.selectedDayId); saveStore(s); }
      injectRollbackBtn();
      return r;
    };
    _nextRM._v2444Hist = true;
    TELC.renderMain = _nextRM;
  }
  TELC.registerActions({
    'sched-rollback-1': function () { if (TELC.state && TELC.state.selectedDayId) rollbackOneStep(TELC.state.selectedDayId); }
  });
  TELC.SchedHistory = { record: recordBeforeChange, rollback: rollbackOneStep, fullResetToStartOfDay: fullResetToStartOfDay };
  setTimeout(injectRollbackBtn, 80);
})();

/* __V2445_SMART_ROLLOVER_RESTORE_AND_FAMILY_BUDGET__ */
(function initV2445SmartRolloverRestore() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2445SmartRestore) return;
  TELC._v2445SmartRestore = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var HIST_LS_KEY = 'telc_sched_history_v2444';

  TELC.registerDefaults({
    familyReallocLimitMin: 30,
    familyReallocUsedByDay: {}
  });

  function todayIso() {
    return (TELC.kit && TELC.kit.time && TELC.kit.time.todayIso) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }
  function activeDayId() {
    return (TELC.state && TELC.state.selectedDayId) || todayIso();
  }
  function baseId(bid) {
    return String(bid || '').replace(/__part\d+$/, '');
  }
  function hm2m(hm) {
    var p = String(hm || '08:00').split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }
  function m2hm(m) {
    var n = ((Math.round(Number(m) || 0) % 1440) + 1440) % 1440;
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  function nowSnapMin() {
    var d = new Date();
    return Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5;
  }
  function isStudyBlock(b) {
    if (!b) return false;
    var bid = baseId(b.id);
    return b.pillar === 'study' || b.isStudy || /^(?:study_|rollover_study_)/i.test(bid);
  }
  function isFamilyBlock(b) {
    if (!b) return false;
    if (TELC.ScheduleAutoTimer && typeof TELC.ScheduleAutoTimer.isFamilyBlock === 'function') {
      return TELC.ScheduleAutoTimer.isFamilyBlock(b);
    }
    var bid = baseId(b.id);
    return b.pillar === 'family' || b.cat === 'Family' || /^fam_/i.test(bid);
  }
  function isChurchOrFixedAppt(b) {
    if (!b) return false;
    var bid = baseId(b.id);
    var txt = (String(b.title || '') + ' ' + String(b.cat || '')).toLowerCase();
    if (/church|gottesdienst|worship/.test(bid) || /church|gottesdienst/.test(txt)) return true;
    if (b.isUserCard && b.kind === 'appt') return true;
    if (b.cardType === 'HARD_ANCHOR' || b.isProtectedSanctuary || b.isFinalCard || b.hardPin || b.userPinned) return true;
    return false;
  }
  function minDurFor(b) {
    return isStudyBlock(b) ? 15 : 10;
  }
  function getFamLimitMin() {
    var v = Number(TELC.state && TELC.state.familyReallocLimitMin);
    return isFinite(v) && v >= 0 ? Math.round(v) : 30;
  }
  function getFamUsedMin(dayId) {
    var map = (TELC.state && TELC.state.familyReallocUsedByDay) || {};
    return Math.max(0, Math.round(Number(map[dayId]) || 0));
  }
  function addFamUsedMin(dayId, delta) {
    if (!delta || delta <= 0) return;
    TELC.state.familyReallocUsedByDay = TELC.state.familyReallocUsedByDay || {};
    TELC.state.familyReallocUsedByDay[dayId] = getFamUsedMin(dayId) + Math.round(delta);
  }
  function getUndoCount(dayId) {
    try {
      var st = JSON.parse(localStorage.getItem(HIST_LS_KEY) || '{}') || {};
      var b = st[dayId];
      return (b && Array.isArray(b.undo)) ? b.undo.length : 0;
    } catch (e) {
      return 0;
    }
  }
  function ensureDayOv(dayId) {
    TELC.state.dayBlockOverrides = TELC.state.dayBlockOverrides || {};
    TELC.state.dayBlockOverrides[dayId] = TELC.state.dayBlockOverrides[dayId] || {};
    return TELC.state.dayBlockOverrides[dayId];
  }
  function ensureModalEl() {
    var el = document.getElementById('sf-v2445-restore-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sf-v2445-restore-modal';
      el.className = 'hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-3 flex items-center justify-center no-print';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      document.body.appendChild(el);
    }
    return el;
  }
  function closeModal() {
    var el = document.getElementById('sf-v2445-restore-modal');
    if (el) { el.classList.add('hidden'); el.innerHTML = ''; }
    _ctx = null;
  }
  var _ctx = null;

  /* Scan free gaps between NOW (if today) and cutoffMin (`18:15` default) */
  function findFreeGaps(solved, dayId, excludeBid) {
    var isToday = (dayId === todayIso());
    var meta = (solved && solved.meta) || {};
    var wakeMin = Number(meta.wakeMin) || 390;
    var cutoffMin = hm2m(meta.studyCutoffHm || '18:15');
    var startFloor = isToday ? Math.max(wakeMin, nowSnapMin()) : wakeMin;
    var gapBuf = Math.max(0, Number(meta.effGapMin != null ? meta.effGapMin : 5) || 0);
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
    var cleanEx = baseId(excludeBid);

    var busy = [];
    ((solved && solved.activeBlocks) || []).forEach(function (b) {
      if (!b || !b.id) return;
      var bid = baseId(b.id);
      if (bid === cleanEx || doneMap[bid] || b.skipped) return;
      var s = Number(b.startMin), e = Number(b.endMin);
      if (!isFinite(s) || !isFinite(e) || e <= s) return;
      busy.push([s, e + gapBuf]);
    });
    busy.sort(function (a, b) { return a[0] - b[0]; });

    var gaps = [];
    var cur = startFloor;
    busy.forEach(function (iv) {
      if (iv[0] > cur) {
        var gEnd = Math.min(iv[0], cutoffMin);
        if (gEnd - cur >= 10) gaps.push({ start: cur, end: gEnd, dur: gEnd - cur });
      }
      if (iv[1] > cur) cur = iv[1];
    });
    if (cutoffMin - cur >= 10) {
      gaps.push({ start: cur, end: cutoffMin, dur: cutoffMin - cur });
    }
    return gaps;
  }

  function placeRestoredBlock(dayId, bid, startMin, newDur) {
    if (TELC.SchedHistory && TELC.SchedHistory.record) TELC.SchedHistory.record(dayId);
    var ovDay = ensureDayOv(dayId);
    var cleanId = baseId(bid);
    var ov = ovDay[cleanId] = ovDay[cleanId] || {};
    delete ov.manualOverrun;
    delete ov.skipped;
    delete ov.forceDoNow;
    ov.dur = Math.max(10, Math.round(newDur));
    ov.manualAnchorMin = Math.round(startMin);
    TELC.saveState(true);
    if (TELC.ScheduleAutoTimer && TELC.ScheduleAutoTimer.tickNow) TELC.ScheduleAutoTimer.tickNow();
    TELC.renderMain();
  }

  function openShrinkModal(ctx) {
    _ctx = ctx;
    var el = ensureModalEl();
    el.classList.remove('hidden');
    var g = ctx.bestGap;
    el.innerHTML =
      '<div class="bg-white border-2 border-indigo-500 rounded-2xl shadow-2xl max-w-md w-full p-4 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-indigo-100 text-indigo-950 font-extrabold">↩ RESTORE &amp; FIT</span>' +
          '<button type="button" data-act="v2445-close" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-slate-900">Should I shrink it to fit?</h3>' +
          '<p class="text-slate-600 mt-1"><strong>' + esc(ctx.card.title) + '</strong> needs <strong>' + ctx.cardDur + 'm</strong>, but the largest open slot is <strong>' + g.dur + 'm</strong> (' + m2hm(g.start) + '–' + m2hm(g.end) + ').</p>' +
        '</div>' +
        '<div class="space-y-2 pt-1">' +
          '<button type="button" data-act="v2445-shrink-confirm" class="bp w-full !py-2.5 font-extrabold">✂️ Shrink to ' + g.dur + 'm &amp; Fit (' + m2hm(g.start) + '–' + m2hm(g.end) + ')</button>' +
          '<button type="button" data-act="v2445-go-displace" class="ba w-full !py-2.5 font-extrabold">🔄 No — Remove or Shrink a Lower-Priority Task Instead</button>' +
          '<button type="button" data-act="v2445-close" class="bg w-full !py-2 font-bold">Cancel</button>' +
        '</div>' +
      '</div>';
  }

  function openDisplaceModal(ctx) {
    _ctx = ctx;
    var el = ensureModalEl();
    el.classList.remove('hidden');
    var dayId = ctx.dayId;
    var famLimit = getFamLimitMin();
    var famUsed = getFamUsedMin(dayId);
    var famWarnBanner = '';
    if (famLimit > 0 && famUsed >= Math.round(famLimit * 0.8)) {
      var exceeded = famUsed >= famLimit;
      famWarnBanner =
        '<div class="p-2.5 rounded-xl border ' + (exceeded ? 'bg-rose-50 border-rose-400 text-rose-950' : 'bg-amber-50 border-amber-400 text-amber-950') + ' font-bold">' +
          (exceeded
            ? ('⚠️ Family Time Limit Exceeded: ' + famUsed + 'm / ' + famLimit + 'm used today. Only displace Family time if truly needed (⚡ Do Now remains exempt for emergencies).')
            : ('⚠️ Approaching Family Time Limit: ' + famUsed + 'm / ' + famLimit + 'm used today.')) +
        '</div>';
    }

    var rowsHtml = !ctx.candidates.length
      ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-center">No eligible non-protected tasks available (Church &amp; fixed Appointments are excluded). Try <strong>⚡ Do Now (Ignore Anchors)</strong> for emergencies.</div>'
      : ctx.candidates.map(function (c, i) {
          var isFam = isFamilyBlock(c.block);
          var famTag = isFam ? '<span class="tg bg-teal-100 text-teal-900">Family • Counts vs ' + famLimit + 'm Limit</span>' : '';
          var canShrink = c.canShrink;
          var shrinkNote = isFam ? (' (-' + c.shrinkDelta + 'm vs limit)') : '';
          return '<div class="sc !bg-white space-y-1.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-1">' +
              '<div><strong class="text-slate-900">' + esc(c.block.title) + '</strong> <span class="text-slate-500">(' + esc(c.block.startHm) + '–' + esc(c.block.endHm) + ' • ' + c.block.dur + 'm • P' + (c.block.priority || 4) + ')</span></div>' +
              famTag +
            '</div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              (canShrink ? '<button type="button" data-act="v2445-disp-shrink" data-idx="' + i + '" class="bp !py-1 !px-2.5 !text-[11px]">✂️ Shrink to ' + c.newDur + 'm' + shrinkNote + '</button>' : '') +
              '<button type="button" data-act="v2445-disp-remove" data-idx="' + i + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700 !border-rose-300 font-bold">📥 Move to Rollover (' + c.block.dur + 'm)</button>' +
            '</div>' +
          '</div>';
        }).join('');

    el.innerHTML =
      '<div class="bg-white border-2 border-amber-400 rounded-2xl shadow-2xl max-w-lg w-full p-4 space-y-3 text-xs max-h-[88vh] overflow-y-auto">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-amber-200 text-amber-950 font-extrabold">↩ RESTORE &amp; FIT — MAKE SPACE</span>' +
          '<button type="button" data-act="v2445-close" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-slate-900">Should I remove or shrink a lower-priority task?</h3>' +
          '<p class="text-slate-700 font-semibold mt-0.5">Select a task to remove or shrink <span class="text-slate-500 font-normal">(Church &amp; fixed Appointments are protected):</span></p>' +
        '</div>' +
        famWarnBanner +
        '<div class="space-y-2">' + rowsHtml + '</div>' +
        '<div class="flex justify-end pt-1"><button type="button" data-act="v2445-close" class="bg !py-1.5 !px-3 font-bold">Cancel</button></div>' +
      '</div>';
  }

  function startSmartRestore(rawBid) {
    var dayId = activeDayId();
    var cleanId = baseId(rawBid);
    var dObj = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: dayId };
    if (!TELC.DaySolver || typeof TELC.DaySolver.solve !== 'function') return;
    var solved = TELC.DaySolver.solve(dObj);
    var card = ((solved && solved.deferredBlocks) || []).filter(function (b) { return baseId(b.id) === cleanId; })[0];
    if (!card) return;

    var cardDur = Math.max(10, Number(card.dur) || 25);
    var cardMin = minDurFor(card);
    var gaps = findFreeGaps(solved, dayId, cleanId);

    /* Step 1: Full-duration gap available? Place immediately! */
    var fullGap = gaps.filter(function (g) { return g.dur >= cardDur; })[0];
    if (fullGap) {
      placeRestoredBlock(dayId, cleanId, fullGap.start, cardDur);
      TELC.showToast('↩ Restored to ' + m2hm(fullGap.start) + '–' + m2hm(fullGap.start + cardDur), card.title + ' fit into the next open slot!', false);
      return;
    }

    /* Prepare eligible displacement candidates (2B: exclude HARD_ANCHOR, Church, fixed Appointments) */
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
    var candidates = [];
    ((solved && solved.activeBlocks) || []).forEach(function (b) {
      if (!b || !b.id) return;
      var bid = baseId(b.id);
      if (bid === cleanId || doneMap[bid] || b.skipped || isChurchOrFixedAppt(b)) return;
      var bMin = minDurFor(b);
      var bDur = Number(b.dur) || 0;
      var canShrink = (bDur - cardDur) >= bMin;
      var newDur = canShrink ? (bDur - cardDur) : bMin;
      candidates.push({
        block: b,
        canShrink: canShrink,
        newDur: newDur,
        shrinkDelta: bDur - newDur
      });
    });
    candidates.sort(function (a, b) { return (a.block.priority || 4) - (b.block.priority || 4); });

    /* Step 2: Shrinkable gap exists? Ask "Should I shrink it to fit?" */
    var bestGap = gaps.slice().sort(function (a, b) { return b.dur - a.dur; })[0];
    var ctx = { dayId: dayId, card: card, cardDur: cardDur, cardMin: cardMin, bestGap: bestGap, candidates: candidates };
    if (bestGap && bestGap.dur >= cardMin) {
      openShrinkModal(ctx);
      return;
    }

    /* Step 3: No usable gap -> Ask "Should I remove or shrink a lower-priority task?" */
    openDisplaceModal(ctx);
  }

  /* Inject `↩ Restore / Fit` on Rollover cards + Always-Visible `↩ Roll Back (N)` + Family Limit Input */
  function enhanceDailyCommandV2445() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var dayId = activeDayId();

    /* 1. Per-card `↩ Restore / Fit` inside `#v221-deferred-tray` */
    var tray = document.getElementById('v221-deferred-tray');
    if (tray) {
      Array.prototype.forEach.call(tray.querySelectorAll('[data-bid]'), function (row) {
        var bid = row.getAttribute('data-bid');
        if (!bid || row.querySelector('[data-act="v2445-restore-fit"]')) return;
        var btnBar = row.querySelector('.flex.flex-wrap.items-center.gap-1\\.5') || row.lastElementChild;
        if (!btnBar) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-act', 'v2445-restore-fit');
        btn.setAttribute('data-bid', baseId(bid));
        btn.className = 'bp !py-1 !px-2.5 !text-[11px] font-extrabold';
        btn.textContent = '↩ Restore / Fit';
        btnBar.insertBefore(btn, btnBar.firstChild);
      });
    }

    /* 2. Always-visible `↩ Roll Back (N)` (3A) & Family Time Reallocation Limit control */
    var flowBar = document.querySelector('#v2353-flow-card .flex.flex-wrap.items-center.gap-1\\.5, #v2353-flow-card .v234-flow-actions-row, #v2353-flow-card > div > div:last-child');
    if (!flowBar) return;

    var undoN = getUndoCount(dayId);
    var existingRb = document.querySelector('[data-act="sched-rollback-1"]');
    if (undoN > 0 && !existingRb) {
      var rb = document.createElement('button');
      rb.type = 'button';
      rb.setAttribute('data-act', 'sched-rollback-1');
      rb.className = 'bg !py-1 !px-2 !text-[11px] !text-indigo-700 !border-indigo-300 font-extrabold';
      rb.title = 'Undo last schedule change (Roll Back 1 Step)';
      rb.textContent = '↩ Roll Back (' + undoN + ')';
      flowBar.appendChild(rb);
    } else if (existingRb && undoN > 0) {
      existingRb.textContent = '↩ Roll Back (' + undoN + ')';
    }

    if (!document.getElementById('sf-fam-realloc-wrap')) {
      var famLimit = getFamLimitMin();
      var famUsed = getFamUsedMin(dayId);
      var warnCls = famLimit > 0 && famUsed >= famLimit ? 'border-rose-400 bg-rose-50 text-rose-900' : (famLimit > 0 && famUsed >= Math.round(famLimit * 0.8) ? 'border-amber-400 bg-amber-50 text-amber-950' : 'border-teal-300 bg-teal-50/70 text-teal-950');
      var wrap = document.createElement('label');
      wrap.id = 'sf-fam-realloc-wrap';
      wrap.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-xl border text-[10.5px] font-bold ' + warnCls;
      wrap.title = 'Max Family time (minutes/day) that Restore/Fit can shrink or move (⚡ Do Now is exempt for emergencies)';
      wrap.innerHTML =
        '<span>👨‍👩‍👦‍👦 Fam Limit: ' + famUsed + '/</span>' +
        '<input id="sf-fam-limit-in" type="number" min="0" max="240" step="5" value="' + famLimit + '" data-no-stt="1" class="w-11 bg-white border border-slate-300 rounded px-1 py-0 text-center font-mono font-extrabold text-slate-900" />' +
        '<span>m</span>';
      flowBar.appendChild(wrap);
    }
  }

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.id === 'sf-fam-limit-in') {
      var v = Math.max(0, Math.min(240, Math.round(Number(t.value) || 0)));
      TELC.state.familyReallocLimitMin = v;
      TELC.saveState(true);
      TELC.showToast('👨‍👩‍👦‍👦 Family Time Limit Updated', 'Max daily reallocation set to ' + v + 'm (⚡ Do Now remains exempt).', false);
    }
  });

  TELC.registerActions({
    'v2445-restore-fit': function (el) {
      var bid = el && el.getAttribute('data-bid');
      if (bid) startSmartRestore(bid);
    },
    'v2445-close': function () { closeModal(); },
    'v2445-shrink-confirm': function () {
      if (!_ctx || !_ctx.bestGap) return;
      var c = _ctx;
      closeModal();
      placeRestoredBlock(c.dayId, c.card.id, c.bestGap.start, c.bestGap.dur);
      TELC.showToast('✂️ Shrunk & Restored', c.card.title + ' set to ' + c.bestGap.dur + 'm at ' + m2hm(c.bestGap.start) + '–' + m2hm(c.bestGap.end) + '.', false);
    },
    'v2445-go-displace': function () {
      if (_ctx) openDisplaceModal(_ctx);
    },
    'v2445-disp-shrink': function (el) {
      if (!_ctx) return;
      var idx = Number(el && el.getAttribute('data-idx')) || 0;
      var item = _ctx.candidates[idx];
      if (!item) return;
      if (TELC.SchedHistory && TELC.SchedHistory.record) TELC.SchedHistory.record(_ctx.dayId);
      var ovDay = ensureDayOv(_ctx.dayId);
      var tBid = baseId(item.block.id);
      ovDay[tBid] = ovDay[tBid] || {};
      ovDay[tBid].dur = item.newDur;
      if (isFamilyBlock(item.block)) addFamUsedMin(_ctx.dayId, item.shrinkDelta);
      var c = _ctx;
      closeModal();
      placeRestoredBlock(c.dayId, c.card.id, item.block.startMin + item.newDur, c.cardDur);
      TELC.showToast('✂️ Task Shrunk & Restored', 'Shrunk "' + item.block.title + '" to ' + item.newDur + 'm to fit "' + c.card.title + '".', false);
    },
    'v2445-disp-remove': function (el) {
      if (!_ctx) return;
      var idx = Number(el && el.getAttribute('data-idx')) || 0;
      var item = _ctx.candidates[idx];
      if (!item) return;
      if (TELC.SchedHistory && TELC.SchedHistory.record) TELC.SchedHistory.record(_ctx.dayId);
      var ovDay = ensureDayOv(_ctx.dayId);
      var tBid = baseId(item.block.id);
      ovDay[tBid] = ovDay[tBid] || {};
      ovDay[tBid].manualOverrun = true;
      ovDay[tBid].rolloverSource = 'Displaced to fit ' + _ctx.card.title;
      if (isFamilyBlock(item.block)) addFamUsedMin(_ctx.dayId, item.block.dur);
      var c = _ctx;
      closeModal();
      placeRestoredBlock(c.dayId, c.card.id, item.block.startMin, c.cardDur);
      TELC.showToast('🔄 Swapped & Restored', 'Moved "' + item.block.title + '" to Rollover and restored "' + c.card.title + '".', false);
    }
  });

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2445Hook) {
    var _prevRM = TELC.renderMain;
    var _nextRM = function () {
      var r = _prevRM.apply(TELC, arguments);
      enhanceDailyCommandV2445();
      return r;
    };
    _nextRM._v2445Hook = true;
    TELC.renderMain = _nextRM;
  }

  TELC.SmartRolloverRestore = { start: startSmartRestore, enhanceDom: enhanceDailyCommandV2445 };
  setTimeout(enhanceDailyCommandV2445, 90);
})();
