/* =====================================================================
   MODULE 13 (v22.1.4): TIMESTAMP-FIRST CLOUD SYNC ("LATEST CHANGE WINS")
   ===================================================================== */
/* __V221_LATEST_WINS_SYNC__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var PRE_MERGE_KEY = 'telc_pre_merge_backup_v1';
  var SYNC_CFG_KEY = 'telc_cloud_sync_v1';

  /* Atomic per-day schedule maps: always kept together from the latest platform */
  var SCHED_DAY_KEYS = [
    'dayConfigs', 'dayBlocksDone', 'dayBlockOrders', 'dayCardOrder',
    'dayBlockOverrides', 'dayTransitionMin', 'dayFlowCursor', 'dayBonusBlocks', 'dayUserCards',
    'dayCatchCompress', 'holidayStudyOverride', 'lateStartDismissed',
    'v19ExtraBlocks', 'dayCustomBreaks', 'v19DailyTeachSeeded', 'v21CardOrder'
  ];

  /* Pure UI navigation / filter keys that must NEVER mark Cloud Sync dirty or bump timestamps */
  var UI_ONLY_KEYS = {
    /* __V2412_SET_PH_RAIL_KEY__ */ phoneSettingsRailMode: 1,
    /* __V241_MP3_VOICE_UI_KEYS__ */ v241SttLangOverride: 1, v241TtsPanelUi: 1,
    /* __V240_MP3_SIDEBAR_UI_KEYS__ */ faithDeskRailMode: 1, faithRailAutoHover: 1, phoneFaithRailMode: 1, exDeskRailMode: 1, exRailAutoHover: 1, phoneExRailMode: 1, famDeskRailMode: 1, famRailAutoHover: 1, phoneFamRailMode: 1, tripsDeskRailMode: 1, tripsRailAutoHover: 1, phoneTripsRailMode: 1, phoneCmdRailMode: 1,
    /* __V2392_CMD_RAIL_UI_KEYS__ */ commandDeskRailMode: 1, commandRailAutoHover: 1,
    /* __V2391_DESK_RAIL_UI_KEYS__ */ studyDeskRailMode: 1, hothDeskRailMode: 1, settingsDeskRailMode: 1, settingsRailAutoHover: 1,
    /* __V239_MP2_HOTH_RAIL_UI_KEYS__ */ hothRailCollapsed: 1, hothRailAutoHover: 1, phoneHothRailMode: 1,
    /* __V2381_MP2_RAIL_UI_KEYS__ */ studyRailCollapsed: 1, studyRailAutoHover: 1, phoneStudyRailMode: 1,
    /* __V238_MP4_UI_KEYS__ */ v238ArchOpen: 1, v238GapOpen: 1, v238TeacherOpen: 1,
    /* __V2353_MP1_UI_KEYS__ */ phoneSchedActionsIcons: 1, geistesblitzTopPct: 1, v2353FlowMini: 1,
    vocabViewMode: 1, vocabDeckFilter: 1, vocabFocusIdx: 1, vocabFlipStyle: 1, vocabPage: 1, vocabQuery: 1,
    speakingSubTab: 1, spkShowEnAndSlots: 1, spkActiveTier: 1, spkActiveScenId: 1,
    spkStepIdx: 1, spkRoleplayMap: 1, spkActiveCapId: 1, spkLibFilter: 1, spkLibQuery: 1,
    oralLiveSession: 1,
    activeTab: 1, lastPrimaryTab: 1, settingsSubTab: 1, studySubTab: 1,
    selectedDayId: 1, v21CompletedExpanded: 1, v21SelectedCardId: 1, v21EditingTimeId: 1,
    v22CalPickTarget: 1, v22CalMonth: 1, v22LifeDateId: 1,
    faithWallFilter: 1, faithWallSearch: 1,
    corrFilterSrc: 1, corrFilterCat: 1, corrFilterStatus: 1,
    /* __V234_MP4_SYNC_AND_CTRLK__ */
    dayPresetFilter: 1, myDaySettingsOpen: 1, stickyFlowExpanded: 1,
    geistesblitzOpen: 1, geistesblitzSide: 1, geistesblitzTagDraft: 1,
    geistesblitzFilter: 1, geistesblitzSearch: 1, geistesblitzMicLang: 1,
    /* __V235_MP4_SPEAKING_ANKI_LIFE_MOBILE__ */
    deviceModeOverride: 1, phoneHabitDisplay: 1,
    v227Migrated: 1, geminiKey: 1, v221Migrated: 1,
    _lastModifiedAt: 1, _lastModifiedDevice: 1, _dayModifiedAt: 1
  };

  TELC.registerDefaults({
    dayUserCards: {},
    recurringUserCards: [],
    _lastModifiedAt: 0,
    _lastModifiedDevice: '',
    _dayModifiedAt: {}
  });

  var _bootGraceUntil = Date.now() + 1800;
  var _hasUserInteracted = false;
  var _isHydrating = false;
  var _sessionEdited = false;
  var _lastContentFp = '';
  var _lastDaySchedFp = {};

  ['pointerdown', 'keydown', 'change', 'input', 'drop'].forEach(function (evt) {
    window.addEventListener(evt, function () { _hasUserInteracted = true; }, true);
  });

  function getDeviceLabel() {
    if (TELC.sync && TELC.sync.cfg && TELC.sync.cfg.deviceName) return String(TELC.sync.cfg.deviceName);
    return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '') ? 'Mobile' : 'Desktop';
  }

  function deepClone(obj) {
    try { return JSON.parse(JSON.stringify(obj || {})); } catch (e) { return Object.assign({}, obj || {}); }
  }

  function safeJson(val) {
    try { return JSON.stringify(val === undefined ? null : val); } catch (e) { return ''; }
  }

  function collectAllScheduleDayIds(st) {
    var map = {};
    if (!st || typeof st !== 'object') return [];
    SCHED_DAY_KEYS.forEach(function (k) {
      var sub = st[k];
      if (sub && typeof sub === 'object') {
        Object.keys(sub).forEach(function (dId) { map[dId] = 1; });
      }
    });
    return Object.keys(map);
  }

  function computeDaySchedFp(st, dayId) {
    var arr = SCHED_DAY_KEYS.map(function (k) {
      return (st && st[k] && Object.prototype.hasOwnProperty.call(st[k], dayId)) ? st[k][dayId] : null;
    });
    return safeJson(arr);
  }

  function computeContentFp(st) {
    if (!st || typeof st !== 'object') return '';
    var slim = {};
    Object.keys(st).sort().forEach(function (k) {
      if (UI_ONLY_KEYS[k]) return;
      slim[k] = st[k];
    });
    return safeJson(slim);
  }

  function refreshBaselineFingerprints(st) {
    _lastContentFp = computeContentFp(st);
    _lastDaySchedFp = {};
    collectAllScheduleDayIds(st).forEach(function (dId) {
      _lastDaySchedFp[dId] = computeDaySchedFp(st, dId);
    });
  }

  /* Extract reliable modification timestamp from any local or remote state payload */
  function getStateTs(st) {
    if (!st || typeof st !== 'object') return 0;
    var candidates = [
      st._lastModifiedAt,
      st._updatedAt,
      st.updatedAt,
      st.syncUpdatedAt,
      st.meta && st.meta.updatedAt
    ];
    for (var i = 0; i < candidates.length; i++) {
      var n = Number(candidates[i]);
      if (n && isFinite(n) && n > 1000000000000) return n;
    }
    return 0;
  }

  function getDayTs(st, dayId, fallbackTs) {
    if (st && st._dayModifiedAt && typeof st._dayModifiedAt === 'object') {
      var n = Number(st._dayModifiedAt[dayId]);
      if (n && isFinite(n) && n > 1000000000000) return n;
    }
    return fallbackTs;
  }

  function fmtTs(ts) {
    if (!ts || ts <= 0) return 'Unstamped';
    try {
      return new Date(ts).toLocaleString([], {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
      });
    } catch (e) { return String(ts); }
  }

  /* Wrap hydrateState so cloud pulls / JSON restores reset baseline without bumping timestamps */
  if (typeof TELC.hydrateState === 'function') {
    var _origHydrate = TELC.hydrateState;
    TELC.hydrateState = function (incoming) {
      _isHydrating = true;
      try {
        var res = _origHydrate.call(TELC, incoming);
        refreshBaselineFingerprints(TELC.state);
        return res;
      } finally {
        _isHydrating = false;
      }
    };
  }

  /* Wrap saveState so ONLY genuine user data/schedule edits bump timestamps & mark sync dirty */
  if (typeof TELC.saveState === 'function') {
    var _origSave = TELC.saveState;
    refreshBaselineFingerprints(TELC.state);

    TELC.saveState = function (immediate, skipSync) {
      var st = TELC.state;
      if (!st || _isHydrating || skipSync === true) {
        if (st) refreshBaselineFingerprints(st);
        return _origSave.call(TELC, immediate, skipSync);
      }

      var isPassiveBoot = (!_hasUserInteracted && Date.now() < _bootGraceUntil);
      var nextContentFp = computeContentFp(st);
      var contentChanged = (_lastContentFp !== '' && nextContentFp !== _lastContentFp);

      if (isPassiveBoot || !contentChanged) {
        /* Either passive boot initialization or pure UI tab/filter navigation: do NOT dirty Cloud Sync */
        refreshBaselineFingerprints(st);
        return _origSave.call(TELC, immediate, true);
      }

      /* Genuine user data/schedule mutation detected! Stamp exact modification times */
      var now = Date.now();
      var dev = getDeviceLabel();
      st._dayModifiedAt = (st._dayModifiedAt && typeof st._dayModifiedAt === 'object') ? st._dayModifiedAt : {};

      var allDays = collectAllScheduleDayIds(st);
      Object.keys(_lastDaySchedFp).forEach(function (dId) {
        if (allDays.indexOf(dId) === -1) allDays.push(dId);
      });
      allDays.forEach(function (dId) {
        var fp = computeDaySchedFp(st, dId);
        if (_lastDaySchedFp[dId] !== fp) {
          st._dayModifiedAt[dId] = now;
        }
        _lastDaySchedFp[dId] = fp;
      });

      st._lastModifiedAt = now;
      st._lastModifiedDevice = dev;
      _lastContentFp = computeContentFp(st);
      _sessionEdited = true;

      return _origSave.call(TELC, immediate, skipSync);
    };
  }

  function savePreMergeBackup(stateObj) {
    try {
      if (window.localStorage) {
        (window.TELC && TELC.IdbKV ? TELC.IdbKV.set(PRE_MERGE_KEY, JSON.stringify({ savedAt: Date.now(), state: stateObj })) : null);
      }
    } catch (e) {}
  }

  function loadPreMergeBackup() {
    try {
      var r = window.localStorage ? ((window.TELC && TELC.IdbKV && TELC.IdbKV.getSyncMirror(PRE_MERGE_KEY)) || (window.localStorage ? window.localStorage.getItem(PRE_MERGE_KEY) : null)) : null;
      return r ? JSON.parse(r) : null;
    } catch (e) { return null; }
  }

  /* =====================================================================
     AUTHORITATIVE TIMESTAMP-FIRST MERGE ("LATEST CHANGE WINS AS MAIN")
     ===================================================================== */
  function timestampFirstMerge(local, remote) {
    if (!remote || typeof remote !== 'object') return deepClone(local);
    if (!local || typeof local !== 'object') return deepClone(remote);

    var localTs = getStateTs(local);
    var remoteTs = getStateTs(remote);

    /* Determine which platform made the latest change overall */
    var remoteIsNewer;
    if (remoteTs !== localTs) {
      remoteIsNewer = (remoteTs > localTs);
    } else {
      /* Tie-breaker when neither had a timestamp yet: prefer remote unless user edited locally in this session */
      remoteIsNewer = !_sessionEdited;
    }

    var mainState = remoteIsNewer ? remote : local;
    var otherState = remoteIsNewer ? local : remote;
    var winLabel = remoteIsNewer
      ? ('Cloud/' + (remote._lastModifiedDevice || 'Remote') + ' (' + fmtTs(remoteTs) + ')')
      : ('This Device/' + (local._lastModifiedDevice || getDeviceLabel()) + ' (' + fmtTs(localTs) + ')');

    /* 1. Start from a clean 100% clone of the latest platform as the MAIN VERSION */
    var merged = deepClone(mainState);

    /* Always preserve device-local Gemini API key, screen tab & local drawer preferences */
    if (local.geminiKey && String(local.geminiKey).trim()) {
      merged.geminiKey = local.geminiKey;
    }
    if (local.activeTab) merged.activeTab = local.activeTab;
    if (local.lastPrimaryTab) merged.lastPrimaryTab = local.lastPrimaryTab;
    if (local.settingsSubTab) merged.settingsSubTab = local.settingsSubTab;
    if (local.geistesblitzSide) merged.geistesblitzSide = local.geistesblitzSide;
    /* __V2353_MP2_LOCAL_PREFS_MERGE__ */
    if (local.geistesblitzTopPct) merged.geistesblitzTopPct = local.geistesblitzTopPct;
    if (typeof local.phoneSchedActionsIcons === 'boolean') merged.phoneSchedActionsIcons = local.phoneSchedActionsIcons;
    if (local.geistesblitzMicLang) merged.geistesblitzMicLang = local.geistesblitzMicLang;
    if (local.dayPresetFilter) merged.dayPresetFilter = local.dayPresetFilter;
    if (local.deviceModeOverride) merged.deviceModeOverride = local.deviceModeOverride;
    if (local.phoneHabitDisplay) merged.phoneHabitDisplay = local.phoneHabitDisplay;
    if (local.phoneSettingsRailMode) merged.phoneSettingsRailMode = local.phoneSettingsRailMode;
    ['faithDeskRailMode','phoneFaithRailMode','exDeskRailMode','phoneExRailMode','famDeskRailMode','phoneFamRailMode','tripsDeskRailMode','phoneTripsRailMode','phoneCmdRailMode'].forEach(function (k) { if (local[k]) merged[k] = local[k]; });
    ['faithRailAutoHover','exRailAutoHover','famRailAutoHover','tripsRailAutoHover'].forEach(function (k) { if (typeof local[k] === 'boolean') merged[k] = local[k]; });
    if (local.commandDeskRailMode) merged.commandDeskRailMode = local.commandDeskRailMode;
    if (typeof local.commandRailAutoHover === 'boolean') merged.commandRailAutoHover = local.commandRailAutoHover;
    if (local.studyDeskRailMode) merged.studyDeskRailMode = local.studyDeskRailMode;
    if (local.hothDeskRailMode) merged.hothDeskRailMode = local.hothDeskRailMode;
    if (local.settingsDeskRailMode) merged.settingsDeskRailMode = local.settingsDeskRailMode;
    if (typeof local.settingsRailAutoHover === 'boolean') merged.settingsRailAutoHover = local.settingsRailAutoHover;
    if (typeof local.hothRailCollapsed === 'boolean') merged.hothRailCollapsed = local.hothRailCollapsed;
    if (typeof local.hothRailAutoHover === 'boolean') merged.hothRailAutoHover = local.hothRailAutoHover;
    if (local.phoneHothRailMode) merged.phoneHothRailMode = local.phoneHothRailMode;
    if (typeof local.studyRailCollapsed === 'boolean') merged.studyRailCollapsed = local.studyRailCollapsed;
    if (typeof local.studyRailAutoHover === 'boolean') merged.studyRailAutoHover = local.studyRailAutoHover;
    if (local.phoneStudyRailMode) merged.phoneStudyRailMode = local.phoneStudyRailMode;

    /* 2. Per-day atomic schedule resolution: whichever platform edited dayId LAST owns dayId 100% */
    var daySet = {};
    collectAllScheduleDayIds(mainState).forEach(function (d) { daySet[d] = 1; });
    collectAllScheduleDayIds(otherState).forEach(function (d) { daySet[d] = 1; });

    merged._dayModifiedAt = Object.assign({}, otherState._dayModifiedAt || {}, mainState._dayModifiedAt || {});

    Object.keys(daySet).forEach(function (dayId) {
      var lDayTs = getDayTs(local, dayId, localTs);
      var rDayTs = getDayTs(remote, dayId, remoteTs);
      var dayWinner = (rDayTs > lDayTs || (rDayTs === lDayTs && remoteIsNewer)) ? remote : local;
      var winDayTs = Math.max(lDayTs, rDayTs);
      if (winDayTs > 0) merged._dayModifiedAt[dayId] = winDayTs;

      SCHED_DAY_KEYS.forEach(function (k) {
        if (!merged[k] || typeof merged[k] !== 'object') merged[k] = {};
        if (dayWinner[k] && Object.prototype.hasOwnProperty.call(dayWinner[k], dayId)) {
          merged[k][dayId] = deepClone(dayWinner[k][dayId]);
        } else {
          /* Respect deletions/resets made on the latest platform! */
          delete merged[k][dayId];
        }
      });
    });

    /* 3. Preserve individual Faith Wall entries that carry their own newer item `updatedAt` */
    if (Array.isArray(local.faithWallEntries) || Array.isArray(remote.faithWallEntries)) {
      var wallById = {};
      [].concat(otherState.faithWallEntries || [], mainState.faithWallEntries || []).forEach(function (e) {
        if (!e || !e.id) return;
        var prev = wallById[e.id];
        if (!prev || (Number(e.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) {
          wallById[e.id] = deepClone(e);
        }
      });
      var wallList = Object.keys(wallById).map(function (id) { return wallById[id]; });
      wallList.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
      merged.faithWallEntries = wallList;
    }

    /* __V225_FAMILY_ROUTER_SYNC__ */
    /* 4. Non-destructive merge for Pinned Family Routines, Per-Day Extra Tasks, Daily AI Plans & Combo Ideas */
    if (local.familyPinnedTasks || remote.familyPinnedTasks) {
      var pinOut = {};
      ['wife', 'son12', 'son8', 'baby5m'].forEach(function (mk) {
        var byId = {};
        [].concat((otherState.familyPinnedTasks && otherState.familyPinnedTasks[mk]) || [],
                  (mainState.familyPinnedTasks && mainState.familyPinnedTasks[mk]) || []).forEach(function (it) {
          if (!it || !it.id) return;
          var prev = byId[it.id];
          if (!prev || (Number(it.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) byId[it.id] = deepClone(it);
        });
        var arr = Object.keys(byId).map(function (id) { return byId[id]; }).filter(function (x) { return !x.deleted; });
        if (arr.length) pinOut[mk] = arr;
      });
      merged.familyPinnedTasks = pinOut;
    }

    if (local.familyExtraTasks || remote.familyExtraTasks) {
      var extDays = Object.assign({}, remote.familyExtraTasks || {}, local.familyExtraTasks || {}), extOut = {};
      Object.keys(extDays).forEach(function (dId) {
        var oDay = (otherState.familyExtraTasks && otherState.familyExtraTasks[dId]) || {};
        var mDay = (mainState.familyExtraTasks && mainState.familyExtraTasks[dId]) || {};
        var dObj = { hiddenBase: Object.assign({}, oDay.hiddenBase || {}, mDay.hiddenBase || {}) };
        ['wife', 'son12', 'son8', 'baby5m'].forEach(function (mk) {
          var byId = {};
          [].concat(oDay[mk] || [], mDay[mk] || []).forEach(function (it) {
            if (!it || !it.id) return;
            var prev = byId[it.id];
            if (!prev || (Number(it.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) byId[it.id] = deepClone(it);
          });
          var list = Object.keys(byId).map(function (id) { return byId[id]; }).filter(function (x) { return !x.deleted; });
          if (list.length) dObj[mk] = list;
        });
        extOut[dId] = dObj;
      });
      merged.familyExtraTasks = extOut;
    }

    if (local.familyDailyPlans || remote.familyDailyPlans) {
      var pDays = Object.assign({}, remote.familyDailyPlans || {}, local.familyDailyPlans || {}), pOut = {};
      Object.keys(pDays).forEach(function (dId) {
        var lp = local.familyDailyPlans && local.familyDailyPlans[dId], rp = remote.familyDailyPlans && remote.familyDailyPlans[dId];
        pOut[dId] = (!lp ? rp : !rp ? lp : ((Number(rp.updatedAt) || 0) > (Number(lp.updatedAt) || 0) ? rp : lp));
        pOut[dId] = deepClone(pOut[dId]);
      });
      merged.familyDailyPlans = pOut;
    }

    /* __V226_ROUTER_SYNC__ */
    if (local.familyHomeLocation || remote.familyHomeLocation) {
      var lLoc = local.familyHomeLocation, rLoc = remote.familyHomeLocation;
      var winLoc = !lLoc ? rLoc : !rLoc ? lLoc : ((Number(rLoc.updatedAt) || 0) > (Number(lLoc.updatedAt) || 0) ? rLoc : ((Number(lLoc.updatedAt) || 0) > (Number(rLoc.updatedAt) || 0) ? lLoc : mainState.familyHomeLocation));
      if (winLoc) merged.familyHomeLocation = deepClone(winLoc);
    }

    if (Array.isArray(local.familyBoardGames) || Array.isArray(remote.familyBoardGames)) {
      var bgById = {}, cutoffTomb = Date.now() - 45 * 86400000;
      [].concat(otherState.familyBoardGames || [], mainState.familyBoardGames || []).forEach(function (g) {
        if (!g || !g.id) return;
        var prev = bgById[g.id];
        if (!prev || (Number(g.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) bgById[g.id] = deepClone(g);
      });
      merged.familyBoardGames = Object.keys(bgById).map(function (id) { return bgById[id]; })
        .filter(function (g) { return !g.deleted || (Number(g.updatedAt) || 0) > cutoffTomb; });
    }

    if (Array.isArray(local.familyComboFavorites) || Array.isArray(remote.familyComboFavorites)) {
      var favById = {}, favTomb = Date.now() - 45 * 86400000;
      [].concat(otherState.familyComboFavorites || [], mainState.familyComboFavorites || []).forEach(function (f) {
        if (!f || !f.id) return;
        var prev = favById[f.id];
        if (!prev || (Number(f.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) {
          var cp = deepClone(f);
          if (prev) cp.timesDone = Math.max(Number(prev.timesDone) || 1, Number(cp.timesDone) || 1);
          favById[f.id] = cp;
        }
      });
      merged.familyComboFavorites = Object.keys(favById).map(function (id) { return favById[id]; })
        .filter(function (f) { return !f.deleted || (Number(f.updatedAt) || 0) > favTomb; });
    }

    if (local.familyComboHistory || remote.familyComboHistory) {
      var cDays = Object.keys(Object.assign({}, remote.familyComboHistory || {}, local.familyComboHistory || {})).sort().slice(-35), cOut = {};
      cDays.forEach(function (dId) {
        var byId = {};
        [].concat((otherState.familyComboHistory && otherState.familyComboHistory[dId]) || [],
                  (mainState.familyComboHistory && mainState.familyComboHistory[dId]) || []).forEach(function (it) {
          if (!it || !it.id) return;
          var prev = byId[it.id];
          if (!prev || (Number(it.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) byId[it.id] = deepClone(it);
        });
        var arr = Object.keys(byId).map(function (id) { return byId[id]; });
        arr.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
        cOut[dId] = arr.slice(0, 10);
      });
      merged.familyComboHistory = cOut;
    }

    /* __V227_MP1_SYNC__ */
    /* Tombstone-safe cross-device merge for Daily/Weekly recurring Appointments & Tasks */
    if (Array.isArray(local.recurringUserCards) || Array.isArray(remote.recurringUserCards)) {
      var recById = {}, recTombCutoff = Date.now() - 45 * 86400000;
      [].concat(otherState.recurringUserCards || [], mainState.recurringUserCards || []).forEach(function (rc) {
        if (!rc || !rc.id) return;
        var prev = recById[rc.id];
        if (!prev) {
          recById[rc.id] = deepClone(rc);
        } else {
          var rcNewer = (Number(rc.updatedAt) || 0) >= (Number(prev.updatedAt) || 0);
          var base = deepClone(rcNewer ? rc : prev);
          var other = rcNewer ? prev : rc;
          /* Merge per-date skip/time exceptions independently by exception updatedAt */
          var exA = (other && other.exceptions) || {}, exB = (base && base.exceptions) || {};
          var mergedEx = {};
          Object.keys(Object.assign({}, exA, exB)).forEach(function (dKey) {
            var a = exA[dKey], b = exB[dKey];
            if (!a) mergedEx[dKey] = deepClone(b);
            else if (!b) mergedEx[dKey] = deepClone(a);
            else mergedEx[dKey] = deepClone(((Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0)) ? b : a);
          });
          if (Object.keys(mergedEx).length) base.exceptions = mergedEx;
          recById[rc.id] = base;
        }
      });
      merged.recurringUserCards = Object.keys(recById)
        .map(function (id) { return recById[id]; })
        .filter(function (rc) { return !rc.deleted || (Number(rc.updatedAt) || 0) > recTombCutoff; });
    }

    /* __V228_MP2_BRIEFE_SYNC__ */
    /* Deduplicated Saved Letters + Grading History Merge (Zero duplicates across PC & Phone) */
    if (Array.isArray(local.savedLetters) || Array.isArray(remote.savedLetters)) {
      var letByKey = {}, letTomb = Date.now() - 45 * 86400000;
      var normLet = function (s) { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); };
      [].concat(otherState.savedLetters || [], mainState.savedLetters || []).forEach(function (l, idx) {
        if (!l || (!l.text && !l.deleted)) return;
        var bNorm = normLet(l.text || '');
        var key = bNorm.length > 30 ? bNorm : ((l.promptId || normLet(l.title)) + '::' + bNorm || l.id || ('idx_' + idx));
        var prev = letByKey[key];
        if (!prev) { letByKey[key] = deepClone(l); }
        else {
          var lNewer = (Number(l.updatedAt || l.ts) || 0) >= (Number(prev.updatedAt || prev.ts) || 0);
          var win = deepClone(lNewer ? l : prev), oth = lNewer ? prev : l;
          if (!win.grade && oth.grade) win.grade = deepClone(oth.grade);
          if (!win.id && oth.id) win.id = oth.id;
          letByKey[key] = win;
        }
      });
      var letArr = Object.keys(letByKey).map(function (k) { return letByKey[k]; })
        .filter(function (l) { return !l.deleted || (Number(l.updatedAt) || 0) > letTomb; });
      letArr.sort(function (a, b) { return (Number(b.updatedAt || b.ts) || 0) - (Number(a.updatedAt || a.ts) || 0); });
      merged.savedLetters = letArr.slice(0, 80);
    }

    /* Zero-Lag 50-Item Structured Study Grade History Merge */
    if (Array.isArray(local.studyGradeHistory) || Array.isArray(remote.studyGradeHistory)) {
      var ghById = {};
      [].concat(otherState.studyGradeHistory || [], mainState.studyGradeHistory || []).forEach(function (h) {
        if (h && h.id) ghById[h.id] = deepClone(h);
      });
      var ghArr = Object.keys(ghById).map(function (id) { return ghById[id]; });
      ghArr.sort(function (a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
      merged.studyGradeHistory = ghArr.slice(0, 100);
    }

    /* Hybrid Study Session Telemetry Per-Day Merge */
    if (local.studySessionLog || remote.studySessionLog) {
      var sDays = Object.keys(Object.assign({}, remote.studySessionLog || {}, local.studySessionLog || {})).sort().slice(-45), sOut = {};
      sDays.forEach(function (dId) {
        var a = (otherState.studySessionLog && otherState.studySessionLog[dId]) || {};
        var b = (mainState.studySessionLog && mainState.studySessionLog[dId]) || {};
        var minM = {};
        Object.keys(Object.assign({}, a.minByMod || {}, b.minByMod || {})).forEach(function (m) {
          minM[m] = Math.max(Number((a.minByMod||{})[m]) || 0, Number((b.minByMod||{})[m]) || 0);
        });
        var useB = (Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0);
        sOut[dId] = {
          minByMod: minM,
          manualDone: Object.assign({}, a.manualDone || {}, b.manualDone || {}, useB ? (b.manualDone || {}) : (a.manualDone || {})),
          partial: Object.assign({}, a.partial || {}, b.partial || {}, useB ? (b.partial || {}) : (a.partial || {})),
          drills: Math.max(Number(a.drills) || 0, Number(b.drills) || 0),
          gradedCnt: Math.max(Number(a.gradedCnt) || 0, Number(b.gradedCnt) || 0),
          sumPct: Math.max(Number(a.sumPct) || 0, Number(b.sumPct) || 0),
          updatedAt: Math.max(Number(a.updatedAt) || 0, Number(b.updatedAt) || 0)
        };
      });
      merged.studySessionLog = sOut;
    }

    /* __V229_MP5_MOCK_ORAL_LIVE__ */
    if (local.oralPrepNotes || remote.oralPrepNotes) {
      merged.oralPrepNotes = Object.assign({}, otherState.oralPrepNotes || {}, mainState.oralPrepNotes || {});
    }
    if (local.oralCustomRm || remote.oralCustomRm) {
      merged.oralCustomRm = Object.assign({}, otherState.oralCustomRm || {}, mainState.oralCustomRm || {});
    }

    /* __V231_MP4_MULTIMODAL_TEACHER__ */
    if (local.bookReadingPins || remote.bookReadingPins) {
      var bpOut = {}, bpKeys = Object.keys(Object.assign({}, remote.bookReadingPins || {}, local.bookReadingPins || {}));
      bpKeys.forEach(function (bid) {
        var a = (otherState.bookReadingPins || {})[bid], b = (mainState.bookReadingPins || {})[bid];
        bpOut[bid] = !a ? deepClone(b) : (!b ? deepClone(a) : deepClone(((Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0)) ? b : a));
      });
      merged.bookReadingPins = bpOut;
    }
    if (local.drivePagePins || remote.drivePagePins) {
      merged.drivePagePins = Object.assign({}, otherState.drivePagePins || {}, mainState.drivePagePins || {});
    }
    if (local.driveDigestMap || remote.driveDigestMap) {
      var dgOut = {}, dgKeys = Object.keys(Object.assign({}, remote.driveDigestMap || {}, local.driveDigestMap || {}));
      dgKeys.forEach(function (fid) {
        var a = (otherState.driveDigestMap || {})[fid], b = (mainState.driveDigestMap || {})[fid];
        if (!a) dgOut[fid] = deepClone(b);
        else if (!b) dgOut[fid] = deepClone(a);
        else dgOut[fid] = deepClone(((Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0)) ? b : a);
      });
      merged.driveDigestMap = dgOut;
    }

    /* __V232_MP5_SPEAKING_SYNC__ */
    /* 1. Speaking Academy Mastery Union (Mastered on Phone or PC stays Mastered everywhere) */
    if (local.spkAcademyDone || remote.spkAcademyDone) {
      var acDone = {};
      Object.keys(otherState.spkAcademyDone || {}).forEach(function (k) { if (otherState.spkAcademyDone[k]) acDone[k] = true; });
      Object.keys(mainState.spkAcademyDone || {}).forEach(function (k) { if (mainState.spkAcademyDone[k]) acDone[k] = true; });
      merged.spkAcademyDone = acDone;
    }

    /* 2. Tombstone-Safe Merge for Custom & Captured Speaking Academy Lessons */
    if (Array.isArray(local.spkCustomLessons) || Array.isArray(remote.spkCustomLessons)) {
      var clById = {}, clTomb = Date.now() - 45 * 86400000;
      [].concat(otherState.spkCustomLessons || [], mainState.spkCustomLessons || []).forEach(function (ls) {
        if (!ls || !ls.id) return;
        var prev = clById[ls.id];
        if (!prev || (Number(ls.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) clById[ls.id] = deepClone(ls);
      });
      var clArr = Object.keys(clById).map(function (id) { return clById[id]; })
        .filter(function (ls) { return !ls.deleted || (Number(ls.updatedAt) || 0) > clTomb; });
      clArr.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
      merged.spkCustomLessons = clArr.slice(0, 30);
    }

    /* 3. Tombstone-Safe Merge for "Everyday Speak" Captured Sessions (Phone <-> PC) */
    if (Array.isArray(local.everydaySpeakSessions) || Array.isArray(remote.everydaySpeakSessions)) {
      var esById = {}, esTomb = Date.now() - 45 * 86400000;
      [].concat(otherState.everydaySpeakSessions || [], mainState.everydaySpeakSessions || []).forEach(function (s) {
        if (!s || !s.id) return;
        var prev = esById[s.id];
        if (!prev || (Number(s.updatedAt || s.ts) || 0) >= (Number(prev.updatedAt || prev.ts) || 0)) {
          esById[s.id] = deepClone(s);
        }
      });
      var esArr = Object.keys(esById).map(function (id) { return esById[id]; })
        .filter(function (s) { return !s.deleted || (Number(s.updatedAt || s.ts) || 0) > esTomb; });
      esArr.sort(function (a, b) { return (Number(b.updatedAt || b.ts) || 0) - (Number(a.updatedAt || a.ts) || 0); });
      merged.everydaySpeakSessions = esArr.slice(0, 35);
    }

    /* 4. Slot-Swap & Session Cloze Answers */
    if (local.spkSlotAnswers || remote.spkSlotAnswers) {
      merged.spkSlotAnswers = Object.assign({}, otherState.spkSlotAnswers || {}, mainState.spkSlotAnswers || {});
    }
    if (local.spkCapClozeAnswers || remote.spkCapClozeAnswers) {
      merged.spkCapClozeAnswers = Object.assign({}, otherState.spkCapClozeAnswers || {}, mainState.spkCapClozeAnswers || {});
    }

    /* __V233_MP5_ORBIT_AND_SYNC__ */
    /* 1. Per-Card Anki SM-2 Spaced-Repetition Merge (Latest review timestamp per card wins!) */
    if (local.vocabSrsMap || remote.vocabSrsMap) {
      var srsOut = {}, srsKeys = Object.keys(Object.assign({}, remote.vocabSrsMap || {}, local.vocabSrsMap || {}));
      srsKeys.forEach(function (wid) {
        var a = (otherState.vocabSrsMap || {})[wid], b = (mainState.vocabSrsMap || {})[wid];
        if (!a) srsOut[wid] = deepClone(b);
        else if (!b) srsOut[wid] = deepClone(a);
        else srsOut[wid] = deepClone(((Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0)) ? b : a);
      });
      merged.vocabSrsMap = srsOut;
    }

    /* 2. Tombstone-Safe Merge for AI-Teacher & Speech-Capture Harvested Anki Cards */
    if (Array.isArray(local.vocabCustomDeck) || Array.isArray(remote.vocabCustomDeck)) {
      var vcByKey = {}, vcTomb = Date.now() - 45 * 86400000;
      [].concat(otherState.vocabCustomDeck || [], mainState.vocabCustomDeck || []).forEach(function (w) {
        if (!w || !w.sg) return;
        var k = String(w.sg).trim().toLowerCase();
        var prev = vcByKey[k];
        if (!prev || (Number(w.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) vcByKey[k] = deepClone(w);
      });
      var vcArr = Object.keys(vcByKey).map(function (k) { return vcByKey[k]; })
        .filter(function (w) { return !w.deleted || (Number(w.updatedAt) || 0) > vcTomb; });
      vcArr.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
      merged.vocabCustomDeck = vcArr.slice(0, 160);
    }

    /* 3. Words in Orbit & Custom Spoken Sentences Merge */
    if (Array.isArray(local.vocabOrbitIds) || Array.isArray(remote.vocabOrbitIds)) {
      var orbSeen = {}, orbOut = [];
      [].concat(mainState.vocabOrbitIds || [], otherState.vocabOrbitIds || []).forEach(function (id) {
        if (id && !orbSeen[id] && orbOut.length < 8) { orbSeen[id] = 1; orbOut.push(id); }
      });
      merged.vocabOrbitIds = orbOut;
    }
    if (local.vocabCustomSentence || remote.vocabCustomSentence) {
      merged.vocabCustomSentence = Object.assign({}, otherState.vocabCustomSentence || {}, mainState.vocabCustomSentence || {});
    }

    /* __V234_MP4_CUSTOM_PRESETS_AND_GEISTESBLITZ_SYNC__ */
    /* 1. Tombstone-Safe Merge for User-Saved Custom Day Scenarios (`customDayPresets`) */
    if (Array.isArray(local.customDayPresets) || Array.isArray(remote.customDayPresets)) {
      var cpById = {}, cpTomb = Date.now() - 45 * 86400000;
      [].concat(otherState.customDayPresets || [], mainState.customDayPresets || []).forEach(function (cp) {
        if (!cp || !cp.id) return;
        var prev = cpById[cp.id];
        if (!prev || (Number(cp.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) {
          cpById[cp.id] = deepClone(cp);
        }
      });
      var cpArr = Object.keys(cpById).map(function (id) { return cpById[id]; })
        .filter(function (cp) { return !cp.deleted || (Number(cp.updatedAt) || 0) > cpTomb; });
      cpArr.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
      merged.customDayPresets = cpArr.slice(0, 40);
    }

    /* 2. Tombstone-Safe Merge for Global Geistesblitz Idea & Memory Vault (`geistesblitzIdeas`) */
    if (Array.isArray(local.geistesblitzIdeas) || Array.isArray(remote.geistesblitzIdeas)) {
      var gbById = {}, gbTomb = Date.now() - 45 * 86400000;
      [].concat(otherState.geistesblitzIdeas || [], mainState.geistesblitzIdeas || []).forEach(function (it) {
        if (!it || !it.id) return;
        var prev = gbById[it.id];
        if (!prev) {
          gbById[it.id] = deepClone(it);
        } else {
          var itNewer = (Number(it.updatedAt) || 0) >= (Number(prev.updatedAt) || 0);
          var win = deepClone(itNewer ? it : prev);
          var oth = itNewer ? prev : it;
          if (oth.promoted || win.promoted) {
            win.promoted = Object.assign({}, oth.promoted || {}, win.promoted || {});
          }
          if (!win.createdAt && oth.createdAt) win.createdAt = oth.createdAt;
          gbById[it.id] = win;
        }
      });
      var gbArr = Object.keys(gbById).map(function (id) { return gbById[id]; })
        .filter(function (it) { return !it.deleted || (Number(it.updatedAt) || 0) > gbTomb; });
      gbArr.sort(function (a, b) {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (Number(b.createdAt || b.updatedAt) || 0) - (Number(a.createdAt || a.updatedAt) || 0);
      });
      merged.geistesblitzIdeas = gbArr.slice(0, 260);
    }

    /* __V236_MP6_SYNC_MERGES__ */
    var v236TombCutoff = Date.now() - 45 * 86400000;
    function mergeTombstoneArray(arrA, arrB, cap) {
      var byId = {};
      [].concat(arrA || [], arrB || []).forEach(function (it) {
        if (!it || !it.id) return;
        var prev = byId[it.id];
        if (!prev || (Number(it.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) {
          byId[it.id] = deepClone(it);
        }
      });
      var out = Object.keys(byId).map(function (id) { return byId[id]; })
        .filter(function (it) { return !it.deleted || (Number(it.updatedAt) || 0) > v236TombCutoff; });
      out.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
      return out.slice(0, cap || 120);
    }

    /* 1. Multi-Slot Bible Plans, Completed Days, S.O.A.P. Key Verses & Media Overrides */
    if (Array.isArray(local.faithBiblePlans) || Array.isArray(remote.faithBiblePlans)) {
      merged.faithBiblePlans = mergeTombstoneArray(otherState.faithBiblePlans, mainState.faithBiblePlans, 80);
    }
    if (local.faithPlanDoneDays || remote.faithPlanDoneDays) {
      var pdOut = {};
      Object.keys(Object.assign({}, otherState.faithPlanDoneDays || {}, mainState.faithPlanDoneDays || {})).forEach(function (pid) {
        pdOut[pid] = Object.assign({}, (otherState.faithPlanDoneDays || {})[pid] || {}, (mainState.faithPlanDoneDays || {})[pid] || {});
      });
      merged.faithPlanDoneDays = pdOut;
    }
    if (local.faithSoapEntries || remote.faithSoapEntries) {
      var spOut = {};
      Object.keys(Object.assign({}, otherState.faithSoapEntries || {}, mainState.faithSoapEntries || {})).sort().slice(-60).forEach(function (dId) {
        var oDay = (otherState.faithSoapEntries && otherState.faithSoapEntries[dId]) || {};
        var mDay = (mainState.faithSoapEntries && mainState.faithSoapEntries[dId]) || {};
        spOut[dId] = {};
        ['morning', 'family', 'evening'].forEach(function (sl) {
          if (oDay[sl] || mDay[sl]) {
            spOut[dId][sl] = Object.assign({}, deepClone(oDay[sl] || {}), deepClone(mDay[sl] || {}));
          }
        });
      });
      merged.faithSoapEntries = spOut;
    }
    if (local.faithBpVideoOverrides || remote.faithBpVideoOverrides) {
      merged.faithBpVideoOverrides = Object.assign({}, otherState.faithBpVideoOverrides || {}, mainState.faithBpVideoOverrides || {});
    }
    if (local.faithPlanPodcastOverrides || remote.faithPlanPodcastOverrides) {
      merged.faithPlanPodcastOverrides = Object.assign({}, otherState.faithPlanPodcastOverrides || {}, mainState.faithPlanPodcastOverrides || {});
    }

    /* 2. Habits of the Household Playbook & Shared-Years Chart Config */
    if (Array.isArray(local.hothItems) || Array.isArray(remote.hothItems)) {
      merged.hothItems = mergeTombstoneArray(otherState.hothItems, mainState.hothItems, 120);
    }
    if (local.hothSharedYearsCfg || remote.hothSharedYearsCfg) {
      var lCh = local.hothSharedYearsCfg, rCh = remote.hothSharedYearsCfg;
      var winCh = !lCh ? rCh : !rCh ? lCh : ((Number(rCh.updatedAt) || 0) > (Number(lCh.updatedAt) || 0) ? rCh : ((Number(lCh.updatedAt) || 0) > (Number(rCh.updatedAt) || 0) ? lCh : mainState.hothSharedYearsCfg));
      if (winCh) merged.hothSharedYearsCfg = deepClone(winCh);
    }

    /* 3. Trips & Travel Bremen Explorer & Saved Getaway Itineraries */
    if (Array.isArray(local.tripsDiscoveredLocal) || Array.isArray(remote.tripsDiscoveredLocal)) {
      merged.tripsDiscoveredLocal = mergeTombstoneArray(otherState.tripsDiscoveredLocal, mainState.tripsDiscoveredLocal, 120);
    }
    if (Array.isArray(local.tripsDiscoveredGetaways) || Array.isArray(remote.tripsDiscoveredGetaways)) {
      merged.tripsDiscoveredGetaways = mergeTombstoneArray(otherState.tripsDiscoveredGetaways, mainState.tripsDiscoveredGetaways, 80);
    }
    if (Array.isArray(local.tripsSavedItems) || Array.isArray(remote.tripsSavedItems)) {
      merged.tripsSavedItems = mergeTombstoneArray(otherState.tripsSavedItems, mainState.tripsSavedItems, 120);
    }

    /* 4. Rejected Suggestion Anti-Repetition Logs */
    if (Array.isArray(local.familyRejectedIdeas) || Array.isArray(remote.familyRejectedIdeas)) {
      var frSeen = {}, frOut = [];
      [].concat(mainState.familyRejectedIdeas || [], otherState.familyRejectedIdeas || []).forEach(function (r) {
        if (!r || !r.text) return;
        var sig = (r.target || '') + '::' + String(r.text).toLowerCase();
        if (!frSeen[sig]) { frSeen[sig] = 1; frOut.push(deepClone(r)); }
      });
      frOut.sort(function (a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
      merged.familyRejectedIdeas = frOut.slice(0, 60);
    }
    if (Array.isArray(local.hothRejectedLog) || Array.isArray(remote.hothRejectedLog)) {
      var hrSeen = {}, hrOut = [];
      [].concat(mainState.hothRejectedLog || [], otherState.hothRejectedLog || []).forEach(function (r) {
        if (!r || !r.summary) return;
        var sig = (r.sec || '') + '::' + String(r.summary).toLowerCase();
        if (!hrSeen[sig]) { hrSeen[sig] = 1; hrOut.push(deepClone(r)); }
      });
      hrOut.sort(function (a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
      merged.hothRejectedLog = hrOut.slice(0, 35);
    }

    /* __V237_MP6_SYNC_MERGES__ */
    var v237TombCutoff = Date.now() - 45 * 86400000;
    function v237MergeTombArr(arrA, arrB, cap) {
      var byId = {};
      [].concat(arrA || [], arrB || []).forEach(function (it) {
        if (!it || !it.id) return;
        var prev = byId[it.id];
        if (!prev || (Number(it.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) {
          byId[it.id] = deepClone(it);
        }
      });
      var out = Object.keys(byId).map(function (id) { return byId[id]; })
        .filter(function (it) { return !it.deleted || (Number(it.updatedAt) || 0) > v237TombCutoff; });
      out.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
      return out.slice(0, cap || 120);
    }

    /* 1. Enrolled Family Profiles & Milestones (Hennie, Christelle, Juandré, Divan, Daniel, 09.03.2013 Anniv) */
    if (Array.isArray(local.familyEnrolledMembers) || Array.isArray(remote.familyEnrolledMembers)) {
      merged.familyEnrolledMembers = v237MergeTombArr(otherState.familyEnrolledMembers, mainState.familyEnrolledMembers, 60);
    }

    /* 2. Per-Year/Person 30-Day Birthday & Anniversary Readiness Checklists (`familyBirthdayPrep`) */
    if (local.familyBirthdayPrep || remote.familyBirthdayPrep) {
      var bpOut = {};
      var bpKeys = Object.keys(Object.assign({}, otherState.familyBirthdayPrep || {}, mainState.familyBirthdayPrep || {}));
      bpKeys.forEach(function (pk) {
        var a = (otherState.familyBirthdayPrep || {})[pk];
        var b = (mainState.familyBirthdayPrep || {})[pk];
        if (!a) bpOut[pk] = deepClone(b);
        else if (!b) bpOut[pk] = deepClone(a);
        else bpOut[pk] = deepClone(((Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0)) ? b : a);
      });
      merged.familyBirthdayPrep = bpOut;
    }

    /* 3. Scraped Open-Source Themes & Custom UI Style Packs */
    if (Array.isArray(local.customScrapedThemes) || Array.isArray(remote.customScrapedThemes)) {
      merged.customScrapedThemes = v237MergeTombArr(otherState.customScrapedThemes, mainState.customScrapedThemes, 180);
    }
    if (Array.isArray(local.customStylePacks) || Array.isArray(remote.customStylePacks)) {
      merged.customStylePacks = v237MergeTombArr(otherState.customStylePacks, mainState.customStylePacks, 40);
    }

    /* 4. Google Calendar Deduplication Event ID Map (No OAuth tokens/secrets!) */
    if (local.gcalEventMap || remote.gcalEventMap) {
      merged.gcalEventMap = Object.assign({}, otherState.gcalEventMap || {}, mainState.gcalEventMap || {});
    }

    merged._lastModifiedAt = Math.max(localTs, remoteTs) || Date.now();
    merged._lastModifiedDevice = remoteIsNewer
      ? (remote._lastModifiedDevice || 'Cloud')
      : (local._lastModifiedDevice || getDeviceLabel());

    if (TELC.sync) {
      TELC.sync.lastMergeNote = 'Main version: ' + winLabel;
    }
    return merged;
  }

  function mountSyncUpgrades() {
    if (!TELC.sync) return;
    var sync = TELC.sync;
    var rawCfg = {};
    try {
      var r = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null;
      if (r) rawCfg = JSON.parse(r) || {};
    } catch (e) {}

    sync.cfg = sync.cfg || {};
    sync.cfg.autoSmartMerge = typeof rawCfg.autoSmartMerge === 'boolean' ? rawCfg.autoSmartMerge : true;
    sync._v221TimestampMergeActive = true;
    sync.smartMergeStates = timestampFirstMerge;
    sync.conflictRetries = 0;

    function persistMergeFlag() {
      try {
        if (window.localStorage) {
          var cur = JSON.parse(window.localStorage.getItem(SYNC_CFG_KEY) || '{}');
          cur.autoSmartMerge = Boolean(sync.cfg.autoSmartMerge);
          window.localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cur));
        }
      } catch (e) {}
    }

    if (!window._v221SyncFetchInstalled && typeof window.fetch === 'function') {
      window._v221SyncFetchInstalled = true;
      var origFetch = window.fetch.bind(window);

      window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        var isRepoContents = url.indexOf('api.github.com/repos/') !== -1 && url.indexOf('/contents/') !== -1;

        if (!isRepoContents || !sync.isConfigured || !sync.isConfigured()) {
          return origFetch(input, init);
        }

        /* Intercept PUT HTTP 409 conflicts and resolve via Timestamp-First Main Version */
        if (method === 'PUT') {
          return origFetch(input, init).then(function (resp) {
            if (resp.status !== 409 || !sync.cfg.autoSmartMerge || sync.conflictRetries >= 1) {
              return resp;
            }
            sync.conflictRetries++;
            var c = sync.cfg;
            var encPath = String(c.path || '').split('/').map(encodeURIComponent).join('/');
            var getUrl = 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' +
              encodeURIComponent(c.repo) + '/contents/' + encPath + '?ref=' +
              encodeURIComponent(c.branch || 'main') + '&_t=' + Date.now();

            return origFetch(getUrl, {
              method: 'GET',
              headers: {
                'Authorization': 'Bearer ' + c.token,
                'Accept': 'application/vnd.github+json',
                'X-GitHub-Api-Version': '2022-11-28'
              },
              cache: 'no-store'
            }).then(function (gResp) {
              if (!gResp.ok) { sync.conflictRetries = 0; return resp; }
              return gResp.json().then(function (gData) {
                var bin = atob(String(gData.content || '').replace(/\s+/g, ''));
                var bytes = new Uint8Array(bin.length);
                for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                var remoteState = JSON.parse(new TextDecoder().decode(bytes));

                savePreMergeBackup(deepClone(TELC.state || {}));
                var merged = timestampFirstMerge(TELC.state, remoteState);
                TELC.hydrateState(merged);
                TELC.saveState(true, true);

                c.lastSha = gData.sha || c.lastSha;
                sync.conflict = null;

                var cleanCopy = deepClone(merged);
                cleanCopy.geminiKey = '';
                var uBytes = new TextEncoder().encode(JSON.stringify(cleanCopy, null, 2));
                var uBin = '';
                for (var j = 0; j < uBytes.length; j++) uBin += String.fromCharCode(uBytes[j]);
                var retryBody = JSON.parse((init && init.body) || '{}');
                retryBody.content = btoa(uBin);
                retryBody.sha = gData.sha;
                retryBody.message = 'TELC Sync latest-wins (' + (c.deviceName || getDeviceLabel()) + ')';

                return origFetch(input, Object.assign({}, init, { body: JSON.stringify(retryBody) })).then(function (r2) {
                  sync.conflictRetries = 0;
                  if (r2.ok) {
                    c.dirty = false;
                    c.lastStatus = 'ok';
                    c.lastMessage = (sync.lastMergeNote || 'Resolved conflict') + ' • Synced cleanly.';
                    persistMergeFlag();
                  }
                  return r2;
                });
              });
            }).catch(function () {
              sync.conflictRetries = 0;
              return resp;
            });
          });
        }

        return origFetch(input, init);
      };
    }
  }

  mountSyncUpgrades();
  (window.TELC && TELC.sync && typeof TELC.sync.smartMergeStates === 'function' ? mountSyncUpgrades() : setTimeout(mountSyncUpgrades, 0));
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSyncUpgrades);
  }

  /* Inject Timestamp-First Controls & 1-Click Authoritative Stamp Button into Settings -> Sync */
  var prevSettings = TELC.views.settings;
  TELC.views.settings = function () {
    mountSyncUpgrades();
    var html = prevSettings();
    if (TELC.state.settingsSubTab !== 'sync' || !TELC.sync) return html;
    var sync = TELC.sync;
    var backup = loadPreMergeBackup();
    var lastTs = getStateTs(TELC.state);
    var lastDev = TELC.state._lastModifiedDevice || getDeviceLabel();

    var extra =
      '<div class="cd !p-3.5 !border-emerald-300 bg-emerald-50/45 space-y-2.5 text-xs mt-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<label class="inline-flex items-center gap-2 font-extrabold text-slate-900 cursor-pointer">' +
            '<input type="checkbox" data-act="v11-tog-auto-merge" ' + (sync.cfg.autoSmartMerge ? 'checked' : '') + ' />' +
            '<span>🕒 Latest-Change-Wins Auto-Sync (Checks newest timestamp across PC &amp; Phone first)</span>' +
          '</label>' +
          '<span class="tg bg-white border border-emerald-300 text-emerald-950">Last Edit: ' + esc(fmtTs(lastTs)) + ' (' + esc(lastDev) + ')</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-emerald-200/70">' +
          '<span class="text-[11px] text-slate-600">Need this device&rsquo;s current schedule to overwrite an older or mis-merged cloud copy?</span>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            (sync.lastMergeNote ? '<span class="tg bg-emerald-100 text-emerald-900">' + esc(sync.lastMergeNote) + '</span>' : '') +
            '<button type="button" data-act="v221-stamp-as-latest" class="bp !py-1 !px-2.5 !text-[11px]">📤 Stamp &amp; Push This Device as Latest</button>' +
            (backup ? '<button type="button" data-act="v11-undo-merge" class="bg !py-1 !px-2.5 !text-[11px]">↩ Undo Last Merge</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>';
    return html + extra;
  };

  TELC.registerActions({
    'v11-tog-auto-merge': function (el) {
      if (!TELC.sync) return;
      TELC.sync.cfg.autoSmartMerge = Boolean(el.checked);
      try {
        var raw = JSON.parse(window.localStorage.getItem(SYNC_CFG_KEY) || '{}');
        raw.autoSmartMerge = TELC.sync.cfg.autoSmartMerge;
        window.localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(raw));
      } catch (e) {}
      TELC.showToast('Latest-Change-Wins Sync', TELC.sync.cfg.autoSmartMerge ? 'Enabled — newest timestamp wins automatically.' : 'Manual conflict review enabled.', false);
    },
    'v221-stamp-as-latest': function () {
      var now = Date.now(), dev = getDeviceLabel(), st = TELC.state;
      st._lastModifiedAt = now;
      st._lastModifiedDevice = dev;
      st._dayModifiedAt = st._dayModifiedAt || {};
      collectAllScheduleDayIds(st).forEach(function (dId) { st._dayModifiedAt[dId] = now; });
      if (st.selectedDayId) st._dayModifiedAt[st.selectedDayId] = now;
      refreshBaselineFingerprints(st);
      if (_origSave) _origSave.call(TELC, true, false);
      if (TELC.sync && typeof TELC.sync.pushLocal === 'function') {
        TELC.sync.pushLocal();
      } else if (TELC.sync && TELC.sync.cfg) {
        TELC.sync.cfg.dirty = true;
      }
      TELC.renderMain();
      TELC.showToast('📤 Stamped as Latest Version', 'This device (' + dev + ') is now marked newest (' + fmtTs(now) + '). Tap Push/Sync if not auto-pushed.', false);
    },
    'v11-undo-merge': function () {
      var parsed = loadPreMergeBackup();
      if (parsed && parsed.state) {
        TELC.hydrateState(parsed.state);
        TELC.saveState(true, true);
        TELC.showToast('↩ Merge Undone', 'Restored pre-merge local snapshot.', false);
        TELC.renderMain();
      }
    }
  });
})();
