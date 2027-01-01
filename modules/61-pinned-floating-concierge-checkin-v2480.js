/* ==========================================================================
   STANDFEST v24.8.0 — MODULE 61: PINNED FLOATING TOP CONCIERGE BAR (PC BELOW
   MAIN HEADING / PHONE ABOVE MODULE HEADING) & FIRST-OPEN-OF-DAY CHECK-IN
   - Separates AI Life Concierge completely from the `🇩🇪⇄🇬🇧 Translate` pill
   - PC View (`desktop`): Pinned inside `header.sticky` right below `#top-nav-wrap`
     (Daily Command, Faith, German Study Hub...) so it floats smoothly on scroll.
   - Phone View (`phone`): Pinned at the top of `#app-main` right above the active
     module heading (Daily Command, Faith, etc.), floating smoothly on scroll and
     stacking cleanly above `#v234-sticky-flow` without touching the 46px top bar.
   - First-Open-of-Day Feeling & Energy Check-In: Gently asks how you & the family
     are feeling on your first open of the day and immediately adapts `DaySolver`,
     Family Situation Mode (`47-`), and Study Energy (`56-`) with 1-tap `↩ Undo All`.
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ========================================================================== */
/* __V2480_MP2_PINNED_FLOATING_CONCIERGE_AND_CHECKIN__ */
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
     1. LOCAL PREFS & SYNCED CHECK-IN STATE
     ------------------------------------------------------------------------ */
  var LOCAL_BAR_PREFS_LS = 'telc_pinned_concierge_bar_v2480'; /* Protected local UI prefs */

  function loadBarPrefs() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(LOCAL_BAR_PREFS_LS) : null;
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') {
        return {
          pinAllTabs: Boolean(parsed.pinAllTabs),
          lastCheckInIso: String(parsed.lastCheckInIso || ''),
          lastMoodLabel: String(parsed.lastMoodLabel || '')
        };
      }
    } catch (e) {}
    return { pinAllTabs: false, lastCheckInIso: '', lastMoodLabel: '' };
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
    conciergeLastFeelingLabelV2480: ''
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

  function isPhoneDevice() {
    if (typeof TELC.isPhone === 'function') return Boolean(TELC.isPhone());
    return document.documentElement.getAttribute('data-device') === 'phone';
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

  function markCheckedInToday(feelingLabel) {
    var today = getTodayLocalIso();
    barPrefs.lastCheckInIso = today;
    if (feelingLabel) barPrefs.lastMoodLabel = feelingLabel;
    saveBarPrefs();
    if (TELC.state) {
      TELC.state.conciergeLastCheckInIsoV2480 = today;
      if (feelingLabel) TELC.state.conciergeLastFeelingLabelV2480 = feelingLabel;
      TELC.saveState();
    }
  }

  /* ------------------------------------------------------------------------
     2. UI STATE & SNAPSHOT UNDO FOR 1-TAP MORNING CHECK-IN ADAPTATIONS
     ------------------------------------------------------------------------ */
  var barUi = {
    expanded: false,
    mode: 'checkin',          /* 'checkin' | 'chat' */
    bootAutoPrompted: false,
    dismissedForSession: false,
    quickUndoSnap: null,      /* Deep snapshot of today's state before 1-tap check-in */
    statusSummary: ''
  };

  function cloneDeep(obj) {
    try { return JSON.parse(JSON.stringify(obj == null ? null : obj)); } catch (e) { return null; }
  }

  function resolveTodayDayPair() {
    var todayIso = getTodayLocalIso();
    var st = TELC.state || {};
    var dayId = st.selectedDayId || todayIso;
    var coreDays = (window.CORE && Array.isArray(window.CORE.days)) ? window.CORE.days : [];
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

    barUi.quickUndoSnap = null;
    barUi.statusSummary = '↩ Restored baseline schedule • Tap or 🎙️ anytime to adapt';
    TELC.saveState(true);
    if (typeof TELC.renderMain === 'function') TELC.renderMain();
    renderFloatingConciergeBar();
    toast('↩ Schedule Restored', 'Rolled back check-in adaptation to your exact baseline snapshot.');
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
    var hh = String(Math.floor(tot / 60)).padStart(2, '0');
    var mm = String(tot % 60).padStart(2, '0');
    return hh + ':' + mm;
  }

  function applyOneTapFeelingCheckIn(kind) {
    var st = TELC.state;
    if (!st) return;
    var pair = resolveTodayDayPair();
    var presets = TELC.PRESETS_V221 || {};
    var fh = ensureFamilyHubState();

    if (kind === 'great') {
      markCheckedInToday('⚡ Feeling Great');
      fh.modeByDay[pair.iso] = 'normal';
      st.adhdEnergyMode = '10m';
      barUi.quickUndoSnap = null;
      barUi.expanded = false;
      barUi.statusSummary = '⚡ Checked in (Feeling Great) • Full schedule active — tap or 🎙️ anytime';
      TELC.saveState(true);
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      renderFloatingConciergeBar();
      toast('⚡ Checked In — Feeling Great!', 'Your full schedule & +25% life buffer are locked in. Have a blessed day!');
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
      markCheckedInToday('😴 Gentle / Tired Pace');
      barUi.statusSummary = '😴 Adapted for Rough Night (+25m Nap & Gentle Study) • Tap ↩ Undo anytime';
      toast('😴 Adapted for a Rough Night!', 'Shifted morning start, added a 25m recovery nap & lightened German study load.');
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
      markCheckedInToday('⏰ Shifted Start (' + nowHm + ')');
      barUi.statusSummary = '⏰ Shifted start to ' + nowHm + ' (Faith & 18:15 Sanctuary protected)';
      toast('⏰ Schedule Shifted to ' + nowHm + '!', 'Protected Morning Faith & compressed transitions so nothing spills past 18:15 Dinner.');
    } else if (kind === 'sick') {
      fh.modeByDay[pair.iso] = 'sick';
      var sickPreset = presets.holiday || presets.disrupted || {};
      st.dayConfigs[pair.dayId] = Object.assign({}, sickPreset, {
        studyMin: 15,
        napMin: 30
      });
      st.adhdEnergyMode = '2m';
      markCheckedInToday('🤒 Sick / Recovery');
      barUi.statusSummary = '🤒 Sick/Recovery Mode (+45% Elastic Buffer & 2m Low-Battery DE)';
      toast('🤒 Sick / Recovery Plan Active', 'Switched Family Hub to Recovery, flexed CEFR buffer to +45% & set German to 2m Low-Battery.');
    } else if (kind === 'survival') {
      fh.modeByDay[pair.iso] = 'survival';
      var survPreset = presets.holiday || presets.standard || {};
      st.dayConfigs[pair.dayId] = Object.assign({}, survPreset, {
        studyMin: 15
      });
      st.adhdEnergyMode = '2m';
      markCheckedInToday('🛡️ Busy / Survival');
      barUi.statusSummary = '🛡️ Busy Survival Mode (Core Faith/Family Anchors + 2m German)';
      toast('🛡️ Survival Schedule Active', 'Protected core anchors & 18:15 Sanctuary; 2m Low-Battery anchor keeps your 28d momentum alive!');
    }

    barUi.expanded = false;
    TELC.saveState(true);
    if (typeof TELC.renderMain === 'function') TELC.renderMain();
    renderFloatingConciergeBar();
  }

  /* ------------------------------------------------------------------------
     3. TIME-AWARE GREETING & FLOATING BAR HTML RENDERER
     ------------------------------------------------------------------------ */
  function getTimeOfDayGreeting() {
    var hr = new Date().getHours();
    if (hr < 12) return '☀️ Good morning, Hennie! First open of the day — how are you and the family feeling, and how is your energy looking?';
    if (hr < 18) return '🌤️ Good afternoon, Hennie! First check-in today — how are you feeling and how is the rest of today looking?';
    return '🌙 Good evening, Hennie! How are you feeling this evening — want a calm sanctuary rhythm or to prep tomorrow?';
  }

  function shouldShowFloatingConciergeBar() {
    var st = TELC.state;
    if (!st || st.activeTab === 'settings') return false;
    if (isLiveMockExamRunning()) return false;
    if (barPrefs.pinAllTabs) return true;
    return (st.activeTab || 'command') === 'command';
  }

  function ensureMountSlots() {
    /* 1. PC Slot: Inside header.sticky JUST BELOW #top-nav-wrap (Main Heading Bar) */
    var hdr = document.querySelector('header.sticky');
    var topNav = document.getElementById('top-nav-wrap');
    var pcSlot = document.getElementById('sf80-concierge-pc-slot');
    if (hdr && !pcSlot) {
      pcSlot = document.createElement('div');
      pcSlot.id = 'sf80-concierge-pc-slot';
      pcSlot.className = 'sf80-no-print';
      if (topNav && topNav.parentNode === hdr) {
        if (topNav.nextSibling) hdr.insertBefore(pcSlot, topNav.nextSibling);
        else hdr.appendChild(pcSlot);
      } else {
        hdr.appendChild(pcSlot);
      }
    }

    /* 2. Phone Slot: First child of #app-main JUST ABOVE the module heading */
    var mainEl = document.getElementById('app-main');
    var phSlot = document.getElementById('sf80-concierge-phone-slot');
    if (mainEl) {
      if (!phSlot) {
        phSlot = document.createElement('div');
        phSlot.id = 'sf80-concierge-phone-slot';
        phSlot.className = 'sf80-no-print';
      }
      if (mainEl.firstElementChild !== phSlot) {
        mainEl.insertBefore(phSlot, mainEl.firstElementChild);
      }
    }

    return { pcSlot: pcSlot, phSlot: phSlot };
  }

  function updateStickyHeightOffsets() {
    var phSlot = document.getElementById('sf80-concierge-phone-slot');
    var isPh = isPhoneDevice();
    if (isPh && phSlot && phSlot.offsetHeight > 0) {
      document.documentElement.style.setProperty('--sf80-ph-concierge-h', (phSlot.offsetHeight + 6) + 'px');
    } else {
      document.documentElement.style.setProperty('--sf80-ph-concierge-h', '0px');
    }
    var hdr = document.querySelector('header.sticky');
    if (hdr && hdr.offsetHeight > 36) {
      document.documentElement.style.setProperty('--sf-sticky-top', (Math.ceil(hdr.getBoundingClientRect().height) + 4) + 'px');
    }
  }

  function buildFloatingConciergeHtml() {
    var checkedIn = hasCheckedInToday();
    var lastMood = (TELC.state && TELC.state.conciergeLastFeelingLabelV2480) || barPrefs.lastMoodLabel || '';
    var slimLine = barUi.statusSummary ||
      (!checkedIn
        ? '☀️ First open today — How are you feeling, Hennie? Tap to adapt your schedule'
        : ('✓ ' + (lastMood || 'Checked in today') + ' • Speak (🎙️) or tap anytime to adapt schedule'));

    var hasLC = Boolean(TELC.LifeConcierge && typeof TELC.LifeConcierge.renderPanelHtml === 'function');

    var checkInStripHtml =
      '<div class="space-y-2 pb-2.5 mb-2 border-b border-amber-200/80">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<p class="font-bold leading-snug">' + esc(getTimeOfDayGreeting()) + '</p>' +
          '<button type="button" data-v2480c-act="collapse" class="text-[11px] font-bold opacity-65 hover:opacity-100 shrink-0">Later &times;</button>' +
        '</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-v2480c-act="checkin" data-k="great" class="sf80-checkin-chip bg-emerald-600 text-white !border-emerald-700">⚡ Feeling Great (Full Plan)</button>' +
          '<button type="button" data-v2480c-act="checkin" data-k="tired" class="sf80-checkin-chip bg-amber-100 text-amber-950 !border-amber-300">😴 Rough Night / Tired</button>' +
          '<button type="button" data-v2480c-act="checkin" data-k="late" class="sf80-checkin-chip bg-indigo-100 text-indigo-950 !border-indigo-300">⏰ Starting Late (Fit Now)</button>' +
          '<button type="button" data-v2480c-act="checkin" data-k="sick" class="sf80-checkin-chip bg-rose-100 text-rose-950 !border-rose-300">🤒 Sick / Recovery</button>' +
          '<button type="button" data-v2480c-act="checkin" data-k="survival" class="sf80-checkin-chip bg-slate-800 text-white !border-slate-700">🛡️ Busy / Survival (2m DE)</button>' +
        '</div>' +
      '</div>';

    var expandedHtml = !barUi.expanded ? '' :
      '<div class="sf80-concierge-drawer pt-2 mt-1.5 border-t border-amber-300/60 text-xs">' +
        ((barUi.mode === 'checkin' || !checkedIn) ? checkInStripHtml : '') +
        (hasLC
          ? '<div class="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-700 overflow-hidden">' +
              TELC.LifeConcierge.renderPanelHtml() +
            '</div>'
          : '') +
      '</div>';

    return '<div id="sf80-concierge-bar" class="sf80-concierge-bar" role="region" aria-label="Pinned AI Life and Schedule Concierge">' +
      '<div class="sf80-concierge-inner">' +
        '<div class="flex items-center justify-between gap-1.5 text-xs">' +
          '<button type="button" data-v2480c-act="toggle-expand" class="flex items-center gap-2 min-w-0 flex-1 text-left">' +
            '<span class="px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px] shrink-0">🤖 Concierge</span>' +
            '<span class="font-extrabold truncate">' + esc(slimLine) + '</span>' +
          '</button>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            (barUi.quickUndoSnap
              ? '<button type="button" data-v2480c-act="quick-undo" class="px-2 py-1 rounded-lg bg-rose-100 text-rose-900 border border-rose-300 font-extrabold text-[11px]" title="Undo Check-In Schedule Change">↩ Undo</button>'
              : '') +
            '<button type="button" data-v2480c-act="open-checkin" class="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-extrabold text-[11px]" title="Re-open Feeling & Energy Check-In">☀️</button>' +
            '<button type="button" data-v2480c-act="mic-direct" class="px-2 py-1 rounded-lg bg-slate-900 hover:bg-indigo-700 text-white font-extrabold text-[11px]" title="Speak to AI Life Concierge (Alt+A)">🎙️</button>' +
            '<button type="button" data-v2480c-act="toggle-pin" class="px-1.5 py-1 rounded-lg border text-[11px] font-bold ' +
              (barPrefs.pinAllTabs ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white/80 text-slate-700 border-slate-300') +
              '" title="' + (barPrefs.pinAllTabs ? 'Pinned across All Tabs (tap for Daily Command only)' : 'Pinned in Daily Command (tap to float across All Tabs)') + '">📌</button>' +
            '<button type="button" data-v2480c-act="toggle-expand" class="px-2 py-1 rounded-lg bg-slate-200/90 hover:bg-slate-300 text-slate-900 font-black text-[11px]" aria-label="Expand or Collapse Concierge">' +
              (barUi.expanded ? '▴' : '▾') +
            '</button>' +
          '</div>' +
        '</div>' +
        expandedHtml +
      '</div>' +
    '</div>';
  }

  function checkFirstOpenOfDayAutoTrigger() {
    if (barUi.bootAutoPrompted || barUi.dismissedForSession) return;
    if (!TELC.state || isLiveMockExamRunning()) return;
    barUi.bootAutoPrompted = true;
    if (!hasCheckedInToday()) {
      barUi.expanded = true;
      barUi.mode = 'checkin';
    }
  }

  function renderFloatingConciergeBar() {
    checkFirstOpenOfDayAutoTrigger();
    var slots = ensureMountSlots();
    var pcSlot = slots.pcSlot;
    var phSlot = slots.phSlot;
    if (!pcSlot && !phSlot) return;

    if (!shouldShowFloatingConciergeBar()) {
      if (pcSlot) pcSlot.innerHTML = '';
      if (phSlot) { phSlot.innerHTML = ''; phSlot.style.display = 'none'; }
      updateStickyHeightOffsets();
      return;
    }

    var isPh = isPhoneDevice();
    var targetSlot = isPh ? phSlot : pcSlot;
    var otherSlot = isPh ? pcSlot : phSlot;
    if (otherSlot) otherSlot.innerHTML = '';
    if (phSlot) phSlot.style.display = isPh ? '' : 'none';
    if (!targetSlot) return;

    /* Preserve input focus & cursor inside #sf51-msg-in across re-renders */
    var activeEl = document.activeElement;
    var hadInputFocus = Boolean(activeEl && activeEl.id === 'sf51-msg-in');
    var cursorPos = null;
    if (hadInputFocus) {
      try { cursorPos = activeEl.selectionStart; } catch (e) {}
    }

    targetSlot.innerHTML = buildFloatingConciergeHtml();

    if (barUi.expanded && TELC.LifeConcierge && typeof TELC.LifeConcierge.scrollChatToBottom === 'function') {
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

    updateStickyHeightOffsets();
  }

  function openAndFocusConcierge(startMic) {
    if (TELC.state && TELC.state.activeTab !== 'command' && !barPrefs.pinAllTabs) {
      /* Temporarily show on current tab or jump to Daily Command if inside Settings */
      if (TELC.state.activeTab === 'settings') {
        TELC.state.activeTab = 'command';
        if (typeof TELC.renderMain === 'function') TELC.renderMain();
      } else {
        barPrefs.pinAllTabs = true;
        saveBarPrefs();
      }
    }
    barUi.expanded = true;
    barUi.mode = hasCheckedInToday() ? 'chat' : 'checkin';
    renderFloatingConciergeBar();
    var inp = document.getElementById('sf51-msg-in');
    if (inp && !startMic) {
      setTimeout(function () { inp.focus(); }, 25);
    }
    if (startMic && TELC.LifeConcierge && typeof TELC.LifeConcierge.toggleMic === 'function') {
      TELC.LifeConcierge.toggleMic();
    }
  }

  /* ------------------------------------------------------------------------
     4. HOOK INTO MODULE 51 (`LifeConcierge`), MODULE 46 & RENDER BUS (`52-`)
     ------------------------------------------------------------------------ */
  function bindConciergeHooks() {
    if (TELC.LifeConcierge && typeof TELC.LifeConcierge.setOnUiChange === 'function') {
      TELC.LifeConcierge.setOnUiChange(function () {
        /* If user sent a custom text/voice message to Concierge, mark today checked-in too! */
        if (!hasCheckedInToday()) {
          markCheckedInToday('🤖 Custom Concierge Check-In');
        }
        renderFloatingConciergeBar();
      });
    }
    /* Redirect legacy UnifiedFloatingTools.openConcierge calls to the Pinned Top Bar */
    if (TELC.UnifiedFloatingTools) {
      TELC.UnifiedFloatingTools.openConcierge = function () {
        openAndFocusConcierge(false);
      };
    }
    if (TELC.actions && TELC.actions['sf51-open-concierge']) {
      TELC.actions['sf51-open-concierge'] = function () {
        openAndFocusConcierge(false);
      };
    }
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2480c-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2480c-act');

    if (act === 'toggle-expand') {
      barUi.expanded = !barUi.expanded;
      if (!barUi.expanded) barUi.dismissedForSession = true;
      renderFloatingConciergeBar();
    } else if (act === 'collapse') {
      barUi.expanded = false;
      barUi.dismissedForSession = true;
      renderFloatingConciergeBar();
    } else if (act === 'open-checkin') {
      barUi.expanded = true;
      barUi.mode = 'checkin';
      renderFloatingConciergeBar();
    } else if (act === 'mic-direct') {
      openAndFocusConcierge(true);
    } else if (act === 'toggle-pin') {
      barPrefs.pinAllTabs = !barPrefs.pinAllTabs;
      saveBarPrefs();
      renderFloatingConciergeBar();
      toast(
        barPrefs.pinAllTabs ? '📌 Concierge Pinned Across All Tabs' : '📌 Concierge Scoped to Daily Command',
        barPrefs.pinAllTabs ? 'Floats at the top across Study, Faith, Family & Command.' : 'Floats at the top of Daily Command (press Alt+A anytime).'
      );
    } else if (act === 'checkin') {
      applyOneTapFeelingCheckIn(btn.getAttribute('data-k') || 'great');
    } else if (act === 'quick-undo') {
      undoQuickCheckInSnapshot();
    }
  });

  /* Track focus inside #sf51-msg-in so mobile keyboard guard keeps Phone bar visible while typing */
  document.addEventListener('focusin', function (ev) {
    var phSlot = document.getElementById('sf80-concierge-phone-slot');
    if (phSlot && ev.target && phSlot.contains(ev.target)) {
      phSlot.classList.add('is-focused');
    }
  });
  document.addEventListener('focusout', function () {
    setTimeout(function () {
      var phSlot = document.getElementById('sf80-concierge-phone-slot');
      if (phSlot && (!document.activeElement || !phSlot.contains(document.activeElement))) {
        phSlot.classList.remove('is-focused');
      }
    }, 80);
  });

  /* Global Alt+A shortcut opens/collapses the Pinned Top Concierge Bar */
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey && (ev.key === 'a' || ev.key === 'A')) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (barUi.expanded) {
        barUi.expanded = false;
        renderFloatingConciergeBar();
      } else {
        openAndFocusConcierge(false);
      }
    }
  }, true);

  /* Re-sync placement immediately when device mode switches between PC <-> Phone */
  if (window.MutationObserver) {
    var devObs = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].attributeName === 'data-device') {
          renderFloatingConciergeBar();
          break;
        }
      }
    });
    devObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-device'] });
  }

  window.addEventListener('resize', updateStickyHeightOffsets, { passive: true });

  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2480-pinned-top-concierge', 18, function () {
      bindConciergeHooks();
      renderFloatingConciergeBar();
    });
  }

  TELC.PinnedConciergeBar = {
    render: renderFloatingConciergeBar,
    openAndFocus: openAndFocusConcierge,
    triggerMorningCheckIn: function () {
      barUi.expanded = true;
      barUi.mode = 'checkin';
      renderFloatingConciergeBar();
    }
  };

  setTimeout(function () {
    bindConciergeHooks();
    renderFloatingConciergeBar();
  }, 60);
})();
