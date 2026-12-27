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
    activeTab: 1, lastPrimaryTab: 1, settingsSubTab: 1, studySubTab: 1,
    selectedDayId: 1, v21CompletedExpanded: 1, v21SelectedCardId: 1, v21EditingTimeId: 1,
    v22CalPickTarget: 1, v22CalMonth: 1, v22LifeDateId: 1,
    faithWallFilter: 1, faithWallSearch: 1,
    corrFilterSrc: 1, corrFilterCat: 1, corrFilterStatus: 1,
    geminiKey: 1, v221Migrated: 1,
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
        window.localStorage.setItem(PRE_MERGE_KEY, JSON.stringify({ savedAt: Date.now(), state: stateObj }));
      }
    } catch (e) {}
  }

  function loadPreMergeBackup() {
    try {
      var r = window.localStorage ? window.localStorage.getItem(PRE_MERGE_KEY) : null;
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

    /* Always preserve device-local Gemini API key and current screen tab */
    if (local.geminiKey && String(local.geminiKey).trim()) {
      merged.geminiKey = local.geminiKey;
    }
    if (local.activeTab) merged.activeTab = local.activeTab;
    if (local.lastPrimaryTab) merged.lastPrimaryTab = local.lastPrimaryTab;
    if (local.settingsSubTab) merged.settingsSubTab = local.settingsSubTab;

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
  setTimeout(mountSyncUpgrades, 0);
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
