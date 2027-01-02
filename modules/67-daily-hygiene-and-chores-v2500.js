/* ============================================================================
   STANDFEST v25.0.0 — MODULE 67: EVERYDAY HYGIENE, GROOMING & HOUSEHOLD CHORES
   STEWARDSHIP ENGINE (MICRO-CHECKLISTS, QUICK `-5m NO SHAVE` & MY DAY SETTINGS)
   - Pairs with `DaySolver` (`23-`) routine blocks:
     1. `hygiene_am`   : 🚿 Morning Hygiene & Grooming (Shower, Shave, Teeth, Dress)
     2. `chores_daily` : 🧹 Daily Chores & Pre-Dinner Reset (Dishwasher, Trash, Tidy)
     3. `hygiene_pm`   : 🪥 Evening Hygiene & Next-Day Prep (Teeth, Wash Up, Clothes)
   - Keeps Daily Command Zen-clean (1-line collapsed `▾ Steps` pill by default;
     auto-completes the schedule block when all micro-steps are checked off).
   - 100% Pure German Study Pace Separation (0 fake study telemetry).
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2500_MP4_DAILY_HYGIENE_AND_CHORES_MODULE__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2500HygieneChoresLoaded) return;
  TELC._v2500HygieneChoresLoaded = true;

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

  /* ------------------------------------------------------------------------
     1. SYNCED STATE DEFAULTS & ROUTINE MICRO-STEP DEFINITIONS
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    routineStepChecksV2500: {} /* { 'YYYY-MM-DD': { 'hygiene_am::shower': true, ... } } */
  };

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults(SYNCED_DEFAULTS);
  }
  if (TELC.state && typeof TELC.state.routineStepChecksV2500 === 'undefined') {
    TELC.state.routineStepChecksV2500 = {};
  }

  var ROUTINE_SPECS = {
    hygiene_am: {
      id: 'hygiene_am',
      doneToast: '🚿 Morning Hygiene & Grooming Complete!',
      steps: [
        { k: 'shower', lbl: '🚿 Shower' },
        { k: 'shave',  lbl: '🪒 Shave / Groom' },
        { k: 'teeth',  lbl: '🪥 Brush Teeth' },
        { k: 'dress',  lbl: '👔 Get Dressed' }
      ]
    },
    chores_daily: {
      id: 'chores_daily',
      doneToast: '🧹 Daily Chores & Pre-Dinner Reset Complete!',
      steps: [
        { k: 'kitchen', lbl: '🍽️ Kitchen & Dishwasher' },
        { k: 'trash',   lbl: '🗑️ Surfaces & Trash' },
        { k: 'tidy',    lbl: '🧸 10m Family / Boys Tidy' },
        { k: 'laundry', lbl: '🧺 Baby / Laundry Help' }
      ]
    },
    hygiene_pm: {
      id: 'hygiene_pm',
      doneToast: '🪥 Evening Hygiene & Next-Day Prep Complete!',
      steps: [
        { k: 'teeth_pm', lbl: '🪥 Brush Teeth & Floss' },
        { k: 'wash_pm',  lbl: '🧼 Wash Up' },
        { k: 'prep_pm',  lbl: '🎒 Clothes & Bag Ready' }
      ]
    }
  };

  var ui = {
    expandedByBlock: {} /* { hygiene_am: false, chores_daily: false, hygiene_pm: false } */
  };

  function getActiveDayObj() {
    if (typeof TELC.getCurrentDayObj === 'function') return TELC.getCurrentDayObj();
    var id = (TELC.state && TELC.state.selectedDayId) || new Date().toISOString().slice(0, 10);
    return { id: id, label: 'Today' };
  }

  function ensureDayCfgObj(d) {
    if (TELC.DaySolver && typeof TELC.DaySolver.ensureDayCfg === 'function') {
      return TELC.DaySolver.ensureDayCfg(d);
    }
    if (typeof TELC.getDayConfig === 'function') return TELC.getDayConfig(d);
    var st = TELC.state;
    st.dayConfigs = st.dayConfigs || {};
    st.dayConfigs[d.id] = st.dayConfigs[d.id] || {};
    return st.dayConfigs[d.id];
  }

  function invalidateSolverCache() {
    if (TELC.DaySolver && typeof TELC.DaySolver.invalidateCache === 'function') {
      TELC.DaySolver.invalidateCache();
    }
  }

  function resolveEffectiveMinutes(cfg) {
    var wm = (cfg && cfg.workMode) || 'none';
    var amDef = wm === 'work_commute' ? 12 : (wm === 'work_trip' ? 15 : 20);
    var chDef = (wm === 'work_trip' && cfg.tripSubType !== 'sameday') ? 0 : ((wm === 'work_std' || wm === 'work_commute') ? 15 : 20);
    var pmDef = 15;
    return {
      on: cfg.hygieneOn !== false,
      am: (cfg.hygieneAmMin !== undefined && cfg.hygieneAmMin !== '') ? Number(cfg.hygieneAmMin) || 0 : amDef,
      ch: (cfg.choresMin !== undefined && cfg.choresMin !== '') ? Number(cfg.choresMin) || 0 : chDef,
      pm: (cfg.hygienePmMin !== undefined && cfg.hygienePmMin !== '') ? Number(cfg.hygienePmMin) || 0 : pmDef
    };
  }

  /* ------------------------------------------------------------------------
     2. ZONE 5 RENDERER INSIDE `⚙️ MY DAY SETTINGS` (`03-command-and-shell.js`)
     ------------------------------------------------------------------------ */
  function renderSettingsBar(d, cfg) {
    var eff = resolveEffectiveMinutes(cfg || {});
    var tot = eff.on ? (eff.am + eff.ch + eff.pm) : 0;

    return '<div class="sf25-settings-zone5 mt-2.5 p-2.5 rounded-xl border text-xs space-y-2">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<label class="inline-flex items-center gap-1.5 font-extrabold cursor-pointer">' +
            '<input type="checkbox" data-v2500-rcfg-bool="hygieneOn" ' + (eff.on ? 'checked' : '') + ' />' +
            '<span>5. Everyday Hygiene, Shaving &amp; Daily Chores Realism</span>' +
          '</label>' +
          '<span class="tg bg-teal-100 text-teal-950 font-bold">' + tot + 'm Daily Buffer • 0% Study-Pace Drift</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          '<button type="button" data-v2500r-act="preset" data-am="20" data-ch="20" data-pm="15" class="bg !py-0.5 !px-2 !text-[10.5px] font-extrabold">⚡ Standard (20/20/15m)</button>' +
          '<button type="button" data-v2500r-act="preset" data-am="15" data-ch="15" data-pm="10" class="bg !py-0.5 !px-2 !text-[10.5px] font-bold">🪒 Quick / No-Shave (15/15/10m)</button>' +
          '<button type="button" data-v2500r-act="preset" data-am="25" data-ch="35" data-pm="15" class="bg !py-0.5 !px-2 !text-[10.5px] font-bold">🏡 Extra Family Chores (25/35/15m)</button>' +
        '</div>' +
      '</div>' +
      (eff.on
        ? '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
            '<div><label class="block text-[10.5px] font-bold opacity-75 mb-0.5">🚿 Morning Shower, Shave &amp; Teeth (min)</label>' +
              '<input type="number" min="0" max="60" step="5" value="' + eff.am + '" data-v2500-rcfg="hygieneAmMin" class="in font-mono !py-1" /></div>' +
            '<div><label class="block text-[10.5px] font-bold opacity-75 mb-0.5">🧹 Daily Chores &amp; Pre-Dinner Help (min)</label>' +
              '<input type="number" min="0" max="90" step="5" value="' + eff.ch + '" data-v2500-rcfg="choresMin" class="in font-mono !py-1" /></div>' +
            '<div><label class="block text-[10.5px] font-bold opacity-75 mb-0.5">🪥 Evening Hygiene &amp; Next-Day Prep (min)</label>' +
              '<input type="number" min="0" max="45" step="5" value="' + eff.pm + '" data-v2500-rcfg="hygienePmMin" class="in font-mono !py-1" /></div>' +
          '</div>'
        : '<div class="text-[11px] opacity-70">Routine buffers paused for this day — check the box above anytime to reserve realistic hygiene &amp; chore time.</div>') +
    '</div>';
  }

  /* ------------------------------------------------------------------------
     3. ZEN MICRO-STEP CHECKLIST INJECTOR ON DAILY COMMAND SCHEDULE CARDS
     ------------------------------------------------------------------------ */
  function buildRoutineCardStripHtml(dayId, bid, isBlockDone) {
    var spec = ROUTINE_SPECS[bid];
    if (!spec || !TELC.state) return '';
    var dayMap = (TELC.state.routineStepChecksV2500 && TELC.state.routineStepChecksV2500[dayId]) || {};
    var doneCnt = 0;
    spec.steps.forEach(function (s) {
      if (isBlockDone || dayMap[bid + '::' + s.k]) doneCnt++;
    });
    var expanded = Boolean(ui.expandedByBlock[bid]);

    var dObj = getActiveDayObj();
    var ovDur = TELC.state.dayBlockOverrides &&
      TELC.state.dayBlockOverrides[dayId] &&
      TELC.state.dayBlockOverrides[dayId][bid] &&
      TELC.state.dayBlockOverrides[dayId][bid].dur;
    var curCfg = ensureDayCfgObj(dObj);
    var amEff = ovDur != null ? Number(ovDur) : resolveEffectiveMinutes(curCfg).am;
    var showNoShaveQuickBtn = (bid === 'hygiene_am' && !isBlockDone && amEff >= 18 && !dayMap['hygiene_am::shave']);

    var topRow =
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="flex items-center gap-1.5">' +
          '<button type="button" data-v2500r-act="toggle-steps" data-bid="' + esc(bid) + '" class="px-2 py-0.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-900 dark:text-teal-200 border border-teal-400/40 text-[10.5px] font-extrabold transition">' +
            (expanded ? '▴ Hide Steps' : ('▾ Steps (' + doneCnt + '/' + spec.steps.length + ')')) +
          '</button>' +
          (doneCnt > 0 && doneCnt < spec.steps.length
            ? '<span class="text-[10.5px] font-bold opacity-75">' + doneCnt + ' of ' + spec.steps.length + ' checked</span>'
            : '') +
        '</div>' +
        (showNoShaveQuickBtn
          ? '<button type="button" data-v2500r-act="skip-shave-5m" data-day="' + esc(dayId) + '" class="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-amber-100 dark:bg-slate-800 text-[10.5px] font-bold border border-slate-300/80 dark:border-slate-700" title="Skip shaving today &amp; reclaim 5 minutes">🪒 No Shave (-5m)</button>'
          : '') +
      '</div>';

    var chipsRow = !expanded ? '' :
      '<div class="flex flex-wrap items-center gap-1.5 pt-1.5">' +
        spec.steps.map(function (s) {
          var checked = Boolean(isBlockDone || dayMap[bid + '::' + s.k]);
          return '<button type="button" data-v2500r-act="check-step" data-day="' + esc(dayId) + '" data-bid="' + esc(bid) + '" data-sk="' + esc(s.k) + '" class="sf25-step-chip' + (checked ? ' is-done' : '') + '">' +
            '<span>' + (checked ? '✓' : '○') + '</span><span>' + esc(s.lbl) + '</span>' +
          '</button>';
        }).join('') +
      '</div>';

    return '<div data-v2500-routine-bar="' + esc(bid) + '" class="sf25-routine-strip mt-2 pt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 text-xs">' +
      topRow + chipsRow +
    '</div>';
  }

  function findScheduleCardElement(mainEl, bid) {
    var direct = mainEl.querySelector('.sched-card[data-bid="' + bid + '"]');
    if (direct) return direct;
    var inner = mainEl.querySelector('.sched-card [data-bid="' + bid + '"]');
    if (inner && inner.closest) return inner.closest('.sched-card');
    return null;
  }

  function enhanceRoutineCardsOnCommand() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var mainEl = document.getElementById('app-main');
    if (!mainEl) return;
    var dObj = getActiveDayObj();
    var dayId = dObj.id;
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};

    ['hygiene_am', 'chores_daily', 'hygiene_pm'].forEach(function (bid) {
      var cardEl = findScheduleCardElement(mainEl, bid);
      if (!cardEl || cardEl.classList.contains('is-skipped')) return;
      var existing = cardEl.querySelector('[data-v2500-routine-bar="' + bid + '"]');
      var html = buildRoutineCardStripHtml(dayId, bid, Boolean(doneMap[bid]));
      if (!html) return;
      var tmp = document.createElement('div');
      tmp.innerHTML = html;
      if (!tmp.firstElementChild) return;
      if (existing) existing.replaceWith(tmp.firstElementChild);
      else cardEl.appendChild(tmp.firstElementChild);
    });
  }

  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2500-67-routine-cards', 31, enhanceRoutineCardsOnCommand);
  }

  /* ------------------------------------------------------------------------
     4. DELEGATED CLICK & INPUT HANDLERS (ZERO INLINE HANDLERS)
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2500r-act]') : null;
    if (!btn || !TELC.state) return;
    var act = btn.getAttribute('data-v2500r-act');
    var st = TELC.state;

    if (act === 'toggle-steps') {
      var bid = btn.getAttribute('data-bid');
      if (!bid) return;
      ui.expandedByBlock[bid] = !ui.expandedByBlock[bid];
      enhanceRoutineCardsOnCommand();
    } else if (act === 'check-step') {
      var dayId = btn.getAttribute('data-day') || getActiveDayObj().id;
      var bId = btn.getAttribute('data-bid');
      var sk = btn.getAttribute('data-sk');
      var spec = ROUTINE_SPECS[bId];
      if (!bId || !sk || !spec) return;

      st.routineStepChecksV2500 = st.routineStepChecksV2500 || {};
      st.routineStepChecksV2500[dayId] = st.routineStepChecksV2500[dayId] || {};
      var key = bId + '::' + sk;
      st.routineStepChecksV2500[dayId][key] = !st.routineStepChecksV2500[dayId][key];

      var allChecked = spec.steps.every(function (s) {
        return Boolean(st.routineStepChecksV2500[dayId][bId + '::' + s.k]);
      });

      st.dayBlocksDone = st.dayBlocksDone || {};
      st.dayBlocksDone[dayId] = st.dayBlocksDone[dayId] || {};

      if (allChecked && !st.dayBlocksDone[dayId][bId]) {
        st.dayBlocksDone[dayId][bId] = true;
        ui.expandedByBlock[bId] = false;
        TELC.saveState(true);
        toast(spec.doneToast, 'All steps checked off — schedule updated cleanly.');
        if (typeof TELC.renderMain === 'function') TELC.renderMain();
        return;
      }
      TELC.saveState();
      enhanceRoutineCardsOnCommand();
    } else if (act === 'skip-shave-5m') {
      var dId = btn.getAttribute('data-day') || getActiveDayObj().id;
      var dObj = getActiveDayObj();
      var cfg = ensureDayCfgObj(dObj);
      st.dayBlockOverrides = st.dayBlockOverrides || {};
      st.dayBlockOverrides[dId] = st.dayBlockOverrides[dId] || {};
      var ov = st.dayBlockOverrides[dId].hygiene_am || {};
      var baseDur = ov.dur != null ? Number(ov.dur) : resolveEffectiveMinutes(cfg).am;
      var trimmed = Math.max(10, baseDur - 5);
      ov.dur = trimmed;
      ov.hasDurOverride = true;
      st.dayBlockOverrides[dId].hygiene_am = ov;

      st.routineStepChecksV2500 = st.routineStepChecksV2500 || {};
      st.routineStepChecksV2500[dId] = st.routineStepChecksV2500[dId] || {};
      st.routineStepChecksV2500[dId]['hygiene_am::shave'] = true;

      invalidateSolverCache();
      TELC.saveState(true);
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      toast('🪒 Reclaimed 5 Minutes!', 'Morning Hygiene trimmed to ' + trimmed + 'm for today.');
    } else if (act === 'preset') {
      var dCur = getActiveDayObj();
      var cCur = ensureDayCfgObj(dCur);
      cCur.hygieneOn = true;
      cCur.hygieneAmMin = Number(btn.getAttribute('data-am')) || 20;
      cCur.choresMin = Number(btn.getAttribute('data-ch')) || 20;
      cCur.hygienePmMin = Number(btn.getAttribute('data-pm')) || 15;
      /* Clear per-day duration override if user applies a fresh routine preset */
      if (st.dayBlockOverrides && st.dayBlockOverrides[dCur.id]) {
        delete st.dayBlockOverrides[dCur.id].hygiene_am;
        delete st.dayBlockOverrides[dCur.id].chores_daily;
        delete st.dayBlockOverrides[dCur.id].hygiene_pm;
      }
      invalidateSolverCache();
      TELC.saveState(true);
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      toast('🚿🧹 Routine Buffers Updated!', cCur.hygieneAmMin + 'm AM • ' + cCur.choresMin + 'm Chores • ' + cCur.hygienePmMin + 'm PM.');
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t || !t.hasAttribute || !TELC.state) return;
    if (t.hasAttribute('data-v2500-rcfg-bool')) {
      var bk = t.getAttribute('data-v2500-rcfg-bool');
      var d0 = getActiveDayObj();
      var c0 = ensureDayCfgObj(d0);
      c0[bk] = Boolean(t.checked);
      invalidateSolverCache();
      TELC.saveState(true);
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      toast(c0[bk] ? '🚿🧹 Hygiene & Chores Enabled' : '⏸️ Hygiene & Chores Paused for Today', d0.label || d0.id);
      return;
    }
    if (t.hasAttribute('data-v2500-rcfg')) {
      var nk = t.getAttribute('data-v2500-rcfg');
      var d1 = getActiveDayObj();
      var c1 = ensureDayCfgObj(d1);
      var maxLim = nk === 'choresMin' ? 90 : (nk === 'hygienePmMin' ? 45 : 60);
      c1[nk] = Math.max(0, Math.min(maxLim, Number(t.value) || 0));
      invalidateSolverCache();
      TELC.saveState(true);
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  });

  TELC.RoutineStewardship = {
    ROUTINE_SPECS: ROUTINE_SPECS,
    renderSettingsBar: renderSettingsBar,
    enhanceCommandCards: enhanceRoutineCardsOnCommand
  };

  setTimeout(enhanceRoutineCardsOnCommand, 40);
})();
