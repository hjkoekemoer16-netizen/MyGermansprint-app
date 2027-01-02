/* ============================================================================
   STANDFEST v25.0.0 — MODULE 61 (UPGRADED): IDEA-A COMPACT IN-HEADER CONCIERGE
   PILL, ANCHORED POPOVER & TRUE ONCE-PER-DAY AUTO-OPEN + AUTO-MINIMIZE
   - [Issue 10 & Issue 11] Replaces full-width PC & Phone top banners with a
     sleek, 0px-scroll-clutter In-Header Pill (`#sf25-hdr-concierge-pill`) +
     anchored popover (`#sf25-concierge-popover`) with Top-Right `×` Close.
   - Stamps `lastAutoOpenedIso = today` in isolated `localStorage` AND synced
     `TELC.state` immediately on the very first open of a new calendar day so it
     NEVER re-opens on later app opens or reloads during the day.
   - Auto-minimizes immediately upon 1-tap feeling check-in, `×` close, `Escape`,
     outside click, tab navigation, or an 18-second untouched idle timeout.
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2500_MP6_IDEA_A_HEADER_CONCIERGE_ONCE_PER_DAY__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2480PinnedConciergeLoaded) return;
  TELC._v2480PinnedConciergeLoaded = true;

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
     1. ISOLATED LOCAL PREFS + SYNCED ONCE-PER-DAY STATE
     ------------------------------------------------------------------------ */
  var LOCAL_BAR_PREFS_LS = 'telc_pinned_concierge_bar_v2480'; /* Shielded in 98- */

  function loadBarPrefs() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(LOCAL_BAR_PREFS_LS) : null;
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') {
        return {
          lastAutoOpenedIso: String(parsed.lastAutoOpenedIso || parsed.lastCheckInIso || ''),
          lastCheckInIso: String(parsed.lastCheckInIso || ''),
          lastMoodLabel: String(parsed.lastMoodLabel || '')
        };
      }
    } catch (e) {}
    return { lastAutoOpenedIso: '', lastCheckInIso: '', lastMoodLabel: '' };
  }

  function saveBarPrefs() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(LOCAL_BAR_PREFS_LS, JSON.stringify(barPrefs));
      }
    } catch (e) {}
  }

  var barPrefs = loadBarPrefs();

  var SYNCED_DEFAULTS = {
    conciergeLastCheckInIsoV2480: '',
    conciergeLastFeelingLabelV2480: '',
    conciergeLastAutoOpenedIsoV2500: ''
  };

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults(SYNCED_DEFAULTS);
  }
  if (TELC.state) {
    Object.keys(SYNCED_DEFAULTS).forEach(function (k) {
      if (typeof TELC.state[k] === 'undefined') {
        TELC.state[k] = SYNCED_DEFAULTS[k];
      }
    });
  }

  function getTodayLocalIso() {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function isLiveMockExamRunning() {
    var st = TELC.state;
    return Boolean(st && st.mockExamRun && !st.mockExamRun.finished && st.activeTab === 'study' && st.studySubTab === 'mockexams');
  }

  function hasCheckedInToday() {
    var today = getTodayLocalIso();
    var syncedIso = (TELC.state && TELC.state.conciergeLastCheckInIsoV2480) || '';
    return syncedIso === today || barPrefs.lastCheckInIso === today;
  }

  function hasAlreadyAutoOpenedToday() {
    var today = getTodayLocalIso();
    var syncedAuto = (TELC.state && TELC.state.conciergeLastAutoOpenedIsoV2500) || '';
    return barPrefs.lastAutoOpenedIso === today || syncedAuto === today || hasCheckedInToday();
  }

  function stampAutoOpenedToday() {
    var today = getTodayLocalIso();
    barPrefs.lastAutoOpenedIso = today;
    saveBarPrefs();
    if (TELC.state && TELC.state.conciergeLastAutoOpenedIsoV2500 !== today) {
      TELC.state.conciergeLastAutoOpenedIsoV2500 = today;
      TELC.saveState();
    }
  }

  function markCheckedInToday(shortPillLabel) {
    var today = getTodayLocalIso();
    barPrefs.lastAutoOpenedIso = today;
    barPrefs.lastCheckInIso = today;
    if (shortPillLabel) barPrefs.lastMoodLabel = shortPillLabel;
    saveBarPrefs();
    if (TELC.state) {
      TELC.state.conciergeLastAutoOpenedIsoV2500 = today;
      TELC.state.conciergeLastCheckInIsoV2480 = today;
      if (shortPillLabel) TELC.state.conciergeLastFeelingLabelV2480 = shortPillLabel;
      TELC.saveState();
    }
  }

  /* ------------------------------------------------------------------------
     2. POPOVER STATE, IDLE AUTO-MINIMIZE & 1-TAP SNAPSHOT UNDO
     ------------------------------------------------------------------------ */
  var barUi = {
    open: false,
    bootEvaluated: false,
    userInteractedInside: false,
    idleTimer: null,
    quickUndoSnap: null,
    shortStatus: ''
  };

  function clearIdleTimer() {
    if (barUi.idleTimer) {
      clearTimeout(barUi.idleTimer);
      barUi.idleTimer = null;
    }
  }

  function scheduleIdleAutoMinimize() {
    clearIdleTimer();
    barUi.userInteractedInside = false;
    barUi.idleTimer = setTimeout(function () {
      if (barUi.open && !barUi.userInteractedInside) {
        closeConciergePopover();
      }
    }, 18000);
  }

  function cloneDeep(obj) {
    try { return JSON.parse(JSON.stringify(obj == null ? null : obj)); } catch (e) { return null; }
  }

  function resolveTodayDayPair() {
    var todayIso = getTodayLocalIso();
    var st = TELC.state || {};
    var dayId = st.selectedDayId || todayIso;
    var coreDays = (TELC._coreRef && Array.isArray(TELC._coreRef.days)) ? TELC._coreRef.days : [];
    for (var i = 0; i < coreDays.length; i++) {
      var cd = coreDays[i];
      if (cd && (cd.id === todayIso || cd.isoDate === todayIso)) {
        dayId = cd.id;
        break;
      }
    }
    return { iso: todayIso, dayId: dayId };
  }

  function captureQuickCheckInSnapshot() {
    var st = TELC.state;
    if (!st) return;
    var pair = resolveTodayDayPair();
    barUi.quickUndoSnap = {
      dayId: pair.dayId,
      iso: pair.iso,
      dayCfg: cloneDeep(st.dayConfigs && st.dayConfigs[pair.dayId]),
      hadDayCfg: Boolean(st.dayConfigs && Object.prototype.hasOwnProperty.call(st.dayConfigs, pair.dayId)),
      dayOverrides: cloneDeep(st.dayBlockOverrides && st.dayBlockOverrides[pair.dayId]),
      hadDayOverrides: Boolean(st.dayBlockOverrides && Object.prototype.hasOwnProperty.call(st.dayBlockOverrides, pair.dayId)),
      familyHub: cloneDeep(st.familyHubV2451),
      adhdEnergyMode: st.adhdEnergyMode || '10m'
    };
  }

  function undoQuickCheckInSnapshot() {
    var snap = barUi.quickUndoSnap;
    var st = TELC.state;
    if (!snap || !st) return false;

    st.dayConfigs = st.dayConfigs || {};
    if (snap.hadDayCfg) st.dayConfigs[snap.dayId] = cloneDeep(snap.dayCfg);
    else delete st.dayConfigs[snap.dayId];

    st.dayBlockOverrides = st.dayBlockOverrides || {};
    if (snap.hadDayOverrides) st.dayBlockOverrides[snap.dayId] = cloneDeep(snap.dayOverrides);
    else delete st.dayBlockOverrides[snap.dayId];

    if (snap.familyHub) st.familyHubV2451 = cloneDeep(snap.familyHub);
    st.adhdEnergyMode = snap.adhdEnergyMode || '10m';
    if (TELC.DaySolver && typeof TELC.DaySolver.invalidateCache === 'function') {
      TELC.DaySolver.invalidateCache();
    }

    barUi.quickUndoSnap = null;
    barUi.shortStatus = 'Normal';
    markCheckedInToday('Normal');
    closeConciergePopover();
    TELC.saveState(true);
    if (typeof TELC.renderMain === 'function') TELC.renderMain();
    toast('↩ Schedule Restored', 'Rolled back check-in adaptation to your baseline schedule.');
    return true;
  }

  function ensureFamilyHubState() {
    var st = TELC.state;
    if (!st.familyHubV2451 || typeof st.familyHubV2451 !== 'object') {
      st.familyHubV2451 = { bundesland: 'HB', modeByDay: {}, sickWhoByDay: {}, checksByDay: {}, customClosures: [], syncedRanges: {}, aiIdeasByKey: {} };
    }
    st.familyHubV2451.modeByDay = st.familyHubV2451.modeByDay || {};
    st.familyHubV2451.sickWhoByDay = st.familyHubV2451.sickWhoByDay || {};
    return st.familyHubV2451;
  }

  function getNowRoundedHm(plusMins) {
    var d = new Date(Date.now() + (Number(plusMins) || 0) * 60000);
    var tot = Math.min(21 * 60, Math.max(5 * 60, Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5));
    return String(Math.floor(tot / 60)).padStart(2, '0') + ':' + String(tot % 60).padStart(2, '0');
  }

  function applyOneTapFeelingCheckIn(kind) {
    var st = TELC.state;
    if (!st) return;
    var pair = resolveTodayDayPair();
    var presets = TELC.PRESETS_V221 || {};
    var fh = ensureFamilyHubState();

    if (kind === 'great') {
      fh.modeByDay[pair.iso] = 'normal';
      st.adhdEnergyMode = '10m';
      barUi.quickUndoSnap = null;
      barUi.shortStatus = 'Normal';
      markCheckedInToday('Normal');
      closeConciergePopover();
      TELC.saveState(true);
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      toast('⚡ Checked In — Feeling Great!', 'Full schedule active & Concierge minimized into header pill.');
      return;
    }

    captureQuickCheckInSnapshot();
    st.dayConfigs = st.dayConfigs || {};

    if (kind === 'tired') {
      var baseDisrupted = presets.disrupted || presets.standard || {};
      st.dayConfigs[pair.dayId] = Object.assign({}, baseDisrupted, {
        wakeTime: '07:30',
        breakfastTime: '08:00',
        napMin: Math.max(25, Number(baseDisrupted.napMin) || 25),
        studyMin: Math.min(120, Number(baseDisrupted.studyMin) || 120)
      });
      st.adhdEnergyMode = '10m';
      barUi.shortStatus = 'Gentle';
      markCheckedInToday('Gentle');
      toast('😴 Adapted for Rough Night', 'Shifted start, added 25m recovery nap & minimized Concierge.');
    } else if (kind === 'late') {
      var nowHm = getNowRoundedHm(0);
      var bfastHm = getNowRoundedHm(25);
      var curCfg = st.dayConfigs[pair.dayId] || Object.assign({}, presets.standard || {});
      st.dayConfigs[pair.dayId] = Object.assign({}, curCfg, {
        wakeTime: nowHm,
        breakfastTime: bfastHm
      });
      st.dayCatchCompress = st.dayCatchCompress || {};
      st.dayCatchCompress[pair.dayId] = true;
      barUi.shortStatus = 'Fit ' + nowHm;
      markCheckedInToday('Fit ' + nowHm);
      toast('⏰ Shifted Start to ' + nowHm, 'Morning Faith & 18:15 Dinner Sanctuary protected.');
    } else if (kind === 'sick') {
      fh.modeByDay[pair.iso] = 'sick';
      var sickPreset = presets.holiday || presets.disrupted || {};
      st.dayConfigs[pair.dayId] = Object.assign({}, sickPreset, {
        studyMin: 15,
        napMin: 30
      });
      st.adhdEnergyMode = '2m';
      barUi.shortStatus = 'Recovery';
      markCheckedInToday('Recovery');
      toast('🤒 Sick / Recovery Active', 'Switched Family Hub to Recovery & set German to 2m Low-Battery.');
    } else if (kind === 'survival') {
      fh.modeByDay[pair.iso] = 'survival';
      var survPreset = presets.holiday || presets.standard || {};
      st.dayConfigs[pair.dayId] = Object.assign({}, survPreset, {
        studyMin: 15
      });
      st.adhdEnergyMode = '2m';
      barUi.shortStatus = 'Survival';
      markCheckedInToday('Survival');
      toast('🛡️ Survival Mode Active', 'Core Faith/Family anchors kept + 2m German momentum protected.');
    }

    if (TELC.DaySolver && typeof TELC.DaySolver.invalidateCache === 'function') {
      TELC.DaySolver.invalidateCache();
    }
    closeConciergePopover();
    TELC.saveState(true);
    if (typeof TELC.renderMain === 'function') TELC.renderMain();
  }

  /* ------------------------------------------------------------------------
     3. IDEA-A HEADER PILL & ANCHORED POPOVER DOM RENDERER
     ------------------------------------------------------------------------ */
  function removeLegacyBannerSlots() {
    var pcOld = document.getElementById('sf80-concierge-pc-slot');
    if (pcOld && pcOld.parentNode) pcOld.parentNode.removeChild(pcOld);
    var phOld = document.getElementById('sf80-concierge-phone-slot');
    if (phOld && phOld.parentNode) phOld.parentNode.removeChild(phOld);
    document.documentElement.style.setProperty('--sf80-ph-concierge-h', '0px');
  }

  function resolveShortPillText() {
    if (barUi.shortStatus) return barUi.shortStatus;
    var saved = ((TELC.state && TELC.state.conciergeLastFeelingLabelV2480) || barPrefs.lastMoodLabel || '').trim();
    if (hasCheckedInToday() && saved) {
      return saved.replace(/^[^\wA-Za-z]+/, '').trim().slice(0, 11) || 'Normal';
    }
    return 'Normal';
  }

  function ensureHeaderPillAndPopoverRoot() {
    removeLegacyBannerSlots();

    var ctrls = document.getElementById('hdr-controls');
    var pill = document.getElementById('sf25-hdr-concierge-pill');
    if (ctrls && !pill) {
      pill = document.createElement('button');
      pill.id = 'sf25-hdr-concierge-pill';
      pill.type = 'button';
      pill.setAttribute('data-v2500c-act', 'toggle-popover');
      pill.title = 'AI Life & Schedule Concierge (Alt+A)';
      var anchorBtn = document.getElementById('btn-hdr-phone-more') ||
        document.getElementById('btn-hdr-sync') ||
        document.getElementById('btn-hdr-settings');
      if (anchorBtn && anchorBtn.parentNode === ctrls) {
        ctrls.insertBefore(pill, anchorBtn);
      } else {
        ctrls.appendChild(pill);
      }
    }

    if (pill) {
      var lbl = resolveShortPillText();
      pill.className = 'sf25-hdr-concierge-pill no-print' + (barUi.open ? ' is-open' : '');
      pill.innerHTML =
        '<span>🤖</span>' +
        '<span class="sf25-hdr-concierge-lbl">' + esc(lbl) + '</span>' +
        '<span class="sf25-hdr-concierge-mic" aria-hidden="true">🎙️</span>';
    }

    var popHost = document.getElementById('sf25-concierge-pop-host');
    if (!popHost && document.body) {
      popHost = document.createElement('div');
      popHost.id = 'sf25-concierge-pop-host';
      popHost.className = 'no-print';
      document.body.appendChild(popHost);
    }
    return popHost;
  }

  function getGreetingPrompt() {
    var hr = new Date().getHours();
    if (hr < 12) return 'Good morning, Hennie! How are you and the family feeling today? Pick 1 tap to adapt & auto-minimize:';
    if (hr < 18) return 'Good afternoon, Hennie! How is the rest of today looking? Pick 1 tap or speak any change:';
    return 'Good evening, Hennie! Need a calm evening adjustment or a change for tomorrow?';
  }

  function renderPopoverDom() {
    maybeAutoOpenFirstTimeToday();
    var host = ensureHeaderPillAndPopoverRoot();
    if (!host) return;

    if (!barUi.open || isLiveMockExamRunning()) {
      host.innerHTML = '';
      return;
    }

    var activeEl = document.activeElement;
    var hadInputFocus = Boolean(activeEl && activeEl.id === 'sf51-msg-in');
    var cursorPos = null;
    if (hadInputFocus) {
      try { cursorPos = activeEl.selectionStart; } catch (e) {}
    }

    var hasLC = Boolean(TELC.LifeConcierge && typeof TELC.LifeConcierge.renderPanelHtml === 'function');

    host.innerHTML =
      '<div id="sf25-concierge-popover" class="sf25-concierge-popover text-xs" role="dialog" aria-label="AI Life and Schedule Concierge">' +
        /* Header with consistent Top-Right `×` Close Button */
        '<div class="bg-slate-900 text-white px-3 py-2 flex items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            '<span class="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-black text-[10px] shrink-0">🤖 CONCIERGE</span>' +
            '<span class="text-[11px] font-bold text-amber-200 truncate">Adapts Schedule &amp; Auto-Minimizes</span>' +
          '</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            (barUi.quickUndoSnap
              ? '<button type="button" data-v2500c-act="quick-undo" class="px-2 py-1 rounded-lg bg-rose-500/25 hover:bg-rose-500/40 text-rose-200 border border-rose-400/40 font-extrabold text-[10.5px]">↩ Undo</button>'
              : '') +
            '<button type="button" data-v2500c-act="close-popover" class="sf25-top-right-x" title="Minimize Concierge (Esc)" aria-label="Close Concierge">&times;</button>' +
          '</div>' +
        '</div>' +

        /* 1-Tap Feeling & Schedule Adaptation Grid */
        '<div class="p-3 space-y-2.5 sf25-concierge-pop-body">' +
          '<p class="font-semibold leading-snug opacity-90">' + esc(getGreetingPrompt()) + '</p>' +
          '<div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">' +
            '<button type="button" data-v2500c-act="checkin" data-k="great" class="sf80-checkin-chip bg-emerald-600 text-white !border-emerald-700 justify-center">⚡ Great (Full)</button>' +
            '<button type="button" data-v2500c-act="checkin" data-k="tired" class="sf80-checkin-chip bg-amber-100 text-amber-950 !border-amber-300 justify-center">😴 Rough Night</button>' +
            '<button type="button" data-v2500c-act="checkin" data-k="late" class="sf80-checkin-chip bg-indigo-100 text-indigo-950 !border-indigo-300 justify-center">⏰ Late Start</button>' +
            '<button type="button" data-v2500c-act="checkin" data-k="sick" class="sf80-checkin-chip bg-rose-100 text-rose-950 !border-rose-300 justify-center">🤒 Sick Mode</button>' +
            '<button type="button" data-v2500c-act="checkin" data-k="survival" class="sf80-checkin-chip bg-slate-800 text-white !border-slate-700 justify-center sm:col-span-2">🛡️ Busy / Survival (2m DE)</button>' +
          '</div>' +
          (hasLC
            ? '<div class="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">' +
                TELC.LifeConcierge.renderPanelHtml() +
              '</div>'
            : '') +
        '</div>' +
      '</div>';

    if (TELC.LifeConcierge && typeof TELC.LifeConcierge.scrollChatToBottom === 'function') {
      TELC.LifeConcierge.scrollChatToBottom();
    }
    if (hadInputFocus) {
      var restored = document.getElementById('sf51-msg-in');
      if (restored) {
        restored.focus();
        if (cursorPos != null) {
          try { restored.setSelectionRange(cursorPos, cursorPos); } catch (e2) {}
        }
      }
    }
  }

  function maybeAutoOpenFirstTimeToday() {
    if (barUi.bootEvaluated) return;
    if (!TELC.state || isLiveMockExamRunning()) return;
    barUi.bootEvaluated = true;

    if (!hasAlreadyAutoOpenedToday()) {
      /* Stamp immediately BEFORE opening so reloads / 2nd opens today NEVER re-pop! */
      stampAutoOpenedToday();
      barUi.open = true;
      scheduleIdleAutoMinimize();
    }
  }

  function closeConciergePopover() {
    clearIdleTimer();
    if (!barUi.open) return false;
    barUi.open = false;
    renderPopoverDom();
    return true;
  }

  function openAndFocusConcierge(startMic) {
    clearIdleTimer();
    stampAutoOpenedToday();
    barUi.open = true;
    barUi.userInteractedInside = true;
    renderPopoverDom();
    var inp = document.getElementById('sf51-msg-in');
    if (inp && !startMic) {
      setTimeout(function () { inp.focus(); }, 25);
    }
    if (startMic && TELC.LifeConcierge && typeof TELC.LifeConcierge.toggleMic === 'function') {
      TELC.LifeConcierge.toggleMic();
    }
  }

  /* ------------------------------------------------------------------------
     4. HOOKS, OUTSIDE-CLICK AUTO-MINIMIZE & PUBLIC EXPORTS
     ------------------------------------------------------------------------ */
  function bindConciergeHooks() {
    if (TELC.LifeConcierge && typeof TELC.LifeConcierge.setOnUiChange === 'function') {
      TELC.LifeConcierge.setOnUiChange(function () {
        markCheckedInToday('Adapted');
        barUi.shortStatus = 'Adapted';
        renderPopoverDom();
      });
    }
    if (TELC.UnifiedFloatingTools) {
      TELC.UnifiedFloatingTools.openConcierge = function () { openAndFocusConcierge(false); };
    }
    if (TELC.actions && TELC.actions['sf51-open-concierge']) {
      TELC.actions['sf51-open-concierge'] = function () { openAndFocusConcierge(false); };
    }
  }

  document.addEventListener('pointerdown', function (ev) {
    if (!barUi.open) return;
    var pop = document.getElementById('sf25-concierge-popover');
    var pill = document.getElementById('sf25-hdr-concierge-pill');
    var t = ev.target;
    if (pop && pop.contains(t)) {
      barUi.userInteractedInside = true;
      clearIdleTimer();
      return;
    }
    if (pill && pill.contains(t)) return;
    /* Outside tap/click minimizes Concierge immediately */
    closeConciergePopover();
  });

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;

    /* Auto-minimize on primary tab switch */
    if (barUi.open && t.closest('[data-act="nav"]')) {
      closeConciergePopover();
      return;
    }

    var btn = t.closest('[data-v2500c-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-v2500c-act');

    if (act === 'toggle-popover') {
      if (barUi.open) closeConciergePopover();
      else openAndFocusConcierge(false);
    } else if (act === 'close-popover') {
      closeConciergePopover();
    } else if (act === 'checkin') {
      applyOneTapFeelingCheckIn(btn.getAttribute('data-k') || 'great');
    } else if (act === 'quick-undo') {
      undoQuickCheckInSnapshot();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && barUi.open) {
      closeConciergePopover();
      return;
    }
    if (ev.altKey && (ev.key === 'a' || ev.key === 'A')) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (barUi.open) closeConciergePopover();
      else openAndFocusConcierge(false);
    }
  }, true);

  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2500-idea-a-concierge', 18, function () {
      bindConciergeHooks();
      renderPopoverDom();
    });
  }

  TELC.PinnedConciergeBar = {
    render: renderPopoverDom,
    openAndFocus: openAndFocusConcierge,
    close: closeConciergePopover,
    isOpen: function () { return Boolean(barUi.open); },
    triggerMorningCheckIn: function () { openAndFocusConcierge(false); }
  };

  setTimeout(function () {
    bindConciergeHooks();
    renderPopoverDom();
  }, 55);
})();
