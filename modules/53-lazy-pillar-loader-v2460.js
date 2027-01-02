/* ============================================================================
   STANDFEST v24.6.0 — MODULE 53: OFFLINE-FIRST ON-DEMAND PILLAR LOADER
   - Skips ~1.15 MB of secondary pillar JS parsing during cold boot on Phone/PC
     while 100% of scripts remain pre-cached offline in `sw.js` `APP_SHELL`.
   - Loads required pillar bundles in exact dependency order (<6ms from local
     Service Worker cache) on tab switch, deep-link boot, or lazy action proxy,
     and gently warms remaining bundles during browser idle time (3.5s+ post-boot).
   Strict-CSP (`'self'` script tags only) • Zero Inline Handlers • Zero Data Loss
   ============================================================================ */
/* __V2460_MP3_LAZY_PILLAR_LOADER__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2460LazyPillarLoaderLoaded) return;
  TELC._v2460LazyPillarLoaderLoaded = true;

  var bootStartMs = (window.performance && performance.now) ? performance.now() : Date.now();

  /* Detect active version stamp (`?v=v24.6.0`) from kernel script tag so SW cache URLs match 1:1 */
  function resolveVersionStamp() {
    var kTag = document.querySelector('script[data-module="kernel"]');
    var src = (kTag && kTag.getAttribute('src')) || '';
    var m = /\?v=([^"&]+)/.exec(src);
    return m ? m[1] : 'v25.0.3';
  }

  /* 1. Pre-seed lightweight defaultState keys for deferred modules so early Cloud Sync
        hydration (`TELC.hydrateState`) preserves every schema key at 0ms boot */
  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults({
      bibleTranslation: 'ESV',
      bibleAutoExpand: true,
      vocabViewMode: 'focus',
      vocabDeckFilter: 'ai_today',
      vocabFocusIdx: 0,
      vocabCustomSentence: {},
      spkLibFilter: 'ALL',
      spkLibQuery: '',
      tripsDiscoveredLocal: [],
      tripsDiscoveredGetaways: [],
      tripsSavedItems: [],
      familyEnrolledMembers: [],
      familyBirthdayPrep: {}
    });
  }

  /* 2. Exact Dependency-Ordered Pillar Bundles (~1,153 KB deferred from cold boot) */
  var PILLAR_BUNDLES = {
    faith_readers: {
      id: 'faith_readers',
      label: 'Faith Scripture Readers & 3-Slot Bible Plans',
      estKb: 209,
      scripts: [
        { mod: 'faith-prayer-gratitude-wall-v22', src: './modules/27-faith-prayer-gratitude-wall-v22.js' },
        { mod: 'bible-plans-soap-tts-v236', src: './modules/31-bible-plans-soap-tts-v236.js' },
        { mod: 'faith-selfpaced-family-ai-v2500', src: './modules/66-faith-selfpaced-family-ai-v2500.js' }
      ]
    },
    study_builders: {
      id: 'study_builders',
      label: 'Study Core Builders, Books/PDF, Maps, Anki & Dynamic Drills',
      estKb: 1011,
      scripts: [
        { mod: 'lazy-study-core-modules-v2490', src: './modules/64-lazy-study-core-modules-v2490.js' },
        { mod: 'pass2-plugins', src: './modules/04-pass2-plugins.js' },
        { mod: 'pass3-sentence-builder', src: './modules/05-pass3-sentence-builder.js' },
        { mod: 'mega-pdf-and-epub-studio-v2432', src: './modules/40-mega-pdf-and-epub-studio-v2432.js' },
        { mod: 'pass4-visual-maps', src: './modules/11-pass4-visual-maps.js' },
        { mod: 'visual-anki-vocab-v23', src: './modules/29-visual-anki-vocab-v23.js' },
        { mod: 'dynamic-drills-engine-v2452', src: './modules/50-dynamic-drills-engine-v2452.js' },
        { mod: 'ecosystem-vault-and-shelf-v2470', src: './modules/55-ecosystem-vault-and-shelf-v2470.js' },
        { mod: 'atomic-german-adhd-and-bridges-v2470', src: './modules/56-atomic-german-adhd-and-bridges-v2470.js' },
        { mod: 'audio-noise-commute-and-ocr-v2470', src: './modules/57-audio-noise-commute-and-ocr-v2470.js' },
        { mod: 'multitrack-fachsprache-and-buffers-v2470', src: './modules/58-multitrack-fachsprache-and-buffers-v2470.js' },
        { mod: 'dual-transcript-video-and-report-card-v2470', src: './modules/59-dual-transcript-video-and-report-card-v2470.js' },
        { mod: 'german-dictionary-pons-v2480', src: './modules/60-german-dictionary-pons-v2480.js' },
        { mod: 'ai-content-triage-and-prompt-architect-v2490', src: './modules/65-ai-content-triage-and-prompt-architect-v2490.js' },
        { mod: 'study-hub-3path-architecture-v2500', src: './modules/68-study-hub-3path-architecture-v2500.js' }
      ]
    },
    study_speaking: {
      id: 'study_speaking',
      label: 'Talking Studio & Say-It Grammar Coach',
      estKb: 345,
      scripts: [
        { mod: 'lazy-oral-exam-engine-v2490', src: './modules/62-lazy-oral-exam-engine-v2490.js' },
        { mod: 'speaking-studio-v23', src: './modules/28-speaking-studio-v23.js' },
        { mod: 'studio-grammar-coach-v2451', src: './modules/45-studio-grammar-coach-v2451.js' }
      ]
    },
    study_mocks: {
      id: 'study_mocks',
      label: 'CEFR Timed Mock Exams & AI Grader',
      estKb: 147,
      scripts: [
        { mod: 'mock-exams-engine-v14', src: './modules/16-mock-exams-engine-v14.js' },
        { mod: 'mock-exams-ai-grader-v14', src: './modules/17-mock-exams-ai-grader-v14.js' },
        { mod: 'mock-exams-generator-v14', src: './modules/18-mock-exams-generator-v14.js' }
      ]
    },
    life_extensions: {
      id: 'life_extensions',
      label: 'Household Habits, Bremen Trips & Family Birthdays',
      estKb: 315,
      scripts: [
        { mod: 'lazy-family-and-exercise-views-v2490', src: './modules/63-lazy-family-and-exercise-views-v2490.js' },
        { mod: 'habits-household-v236', src: './modules/32-habits-household-v236.js' },
        { mod: 'trips-travel-bremen-v236', src: './modules/33-trips-travel-bremen-v236.js' },
        { mod: 'family-enrollment-birthdays-v237', src: './modules/34-family-enrollment-birthdays-v237.js' }
      ]
    },
    ui_and_cloud_ext: {
      id: 'ui_and_cloud_ext',
      label: 'Theme Scraper Studio & Bremen Places / Routes / YouTube / Tasks',
      estKb: 139,
      scripts: [
        { mod: 'themes-and-styles-studio-v237', src: './modules/35-themes-and-styles-studio-v237.js' },
        { mod: 'bremen-maps-youtube-tasks-v2440', src: './modules/44-bremen-maps-youtube-tasks-v2440.js' }
      ]
    }
  };

  var _scriptPromises = {};
  var _bundlePromises = {};
  var _bundleDone = {};
  var _loadTimesMs = {};
  var _bootCountSnap = document.querySelectorAll('script[data-module]').length;

  function isScriptAlreadyInDom(modName, cleanSrc) {
    if (document.querySelector('script[data-module="' + modName + '"]')) return true;
    var all = document.querySelectorAll('script[src]');
    for (var i = 0; i < all.length; i++) {
      var s = all[i].getAttribute('src') || '';
      if (s.indexOf(cleanSrc.replace(/^\.\//, '')) !== -1) return true;
    }
    return false;
  }

  function loadSingleScript(spec) {
    if (isScriptAlreadyInDom(spec.mod, spec.src)) {
      return Promise.resolve(true);
    }
    if (_scriptPromises[spec.mod]) return _scriptPromises[spec.mod];

    var stamp = resolveVersionStamp();
    var fullUrl = spec.src + '?v=' + encodeURIComponent(stamp);

    _scriptPromises[spec.mod] = new Promise(function (resolve) {
      var el = document.createElement('script');
      el.src = fullUrl;
      el.async = false;
      el.setAttribute('data-module', spec.mod);
      el.setAttribute('data-lazy-mounted', '1');
      el.addEventListener('load', function () { resolve(true); }, { once: true });
      el.addEventListener('error', function () {
        delete _scriptPromises[spec.mod];
        if (window.console && console.warn) console.warn('[PillarLoader] Failed loading', fullUrl);
        resolve(false);
      }, { once: true });
      (document.body || document.head || document.documentElement).appendChild(el);
    });
    return _scriptPromises[spec.mod];
  }

  function postBundleHook(bundleId) {
    if (bundleId === 'faith_readers' && TELC.LifeContext && typeof TELC.LifeContext.rebindHooks === 'function') {
      try { TELC.LifeContext.rebindHooks(); } catch (e) {}
    }
  }

  function ensureBundle(bundleId) {
    var b = PILLAR_BUNDLES[bundleId];
    if (!b) return Promise.resolve(true);
    if (_bundleDone[bundleId]) return Promise.resolve(true);
    if (_bundlePromises[bundleId]) return _bundlePromises[bundleId];

    var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
    var chain = Promise.resolve(true);
    b.scripts.forEach(function (spec) {
      chain = chain.then(function () { return loadSingleScript(spec); });
    });

    _bundlePromises[bundleId] = chain.then(function (ok) {
      _bundleDone[bundleId] = true;
      var dt = ((window.performance && performance.now) ? performance.now() : Date.now()) - t0;
      _loadTimesMs[bundleId] = +dt.toFixed(1);
      postBundleHook(bundleId);
      return ok;
    });
    return _bundlePromises[bundleId];
  }

  function ensureBundlesList(ids) {
    if (!ids || !ids.length) return Promise.resolve(false);
    var needed = ids.filter(function (id) {
      var b = PILLAR_BUNDLES[id];
      if (!b) return false;
      var allPresent = b.scripts.every(function (s) { return isScriptAlreadyInDom(s.mod, s.src); });
      if (allPresent) {
        _bundleDone[id] = true;
        postBundleHook(id);
        return false;
      }
      return !_bundleDone[id];
    });
    if (!needed.length) return Promise.resolve(false);
    return Promise.all(needed.map(ensureBundle)).then(function () { return true; });
  }

  function getBundlesForTab(tab, settingsSub) {
    if (tab === 'faith') return ['faith_readers'];
    if (tab === 'study') return ['study_builders', 'study_speaking', 'study_mocks', 'ui_and_cloud_ext'];
    if (tab === 'exercise') return ['life_extensions'];
    if (tab === 'family' || tab === 'household' || tab === 'trips') return ['life_extensions', 'ui_and_cloud_ext'];
    if (tab === 'settings') {
      return settingsSub === 'family_enroll' ? ['life_extensions', 'ui_and_cloud_ext'] : ['ui_and_cloud_ext'];
    }
    return [];
  }

  /* 3. Lazy Proxy for `TELC.GrammarCoach.openWithSentence` (used by Floating Translator on any tab) */
  if (!TELC.GrammarCoach) {
    var _stubCoach = {
      _isLazyStub: true,
      openWithSentence: function (seedText, autoRun) {
        ensureBundlesList(['study_builders', 'study_speaking']).then(function () {
          if (TELC.GrammarCoach && !TELC.GrammarCoach._isLazyStub && typeof TELC.GrammarCoach.openWithSentence === 'function') {
            TELC.GrammarCoach.openWithSentence(seedText, autoRun);
          }
        });
      }
    };
    TELC.GrammarCoach = _stubCoach;
  }

  /* 4. Automatic Tab-Switch Interceptor & Post-Render Guard */
  var _rerenderLock = false;
  function checkActiveTabAndMountIfNeeded() {
    if (!TELC.state || _rerenderLock) return;
    var tab = TELC.state.activeTab || 'command';
    var setSub = TELC.state.settingsSubTab || '';
    var req = getBundlesForTab(tab, setSub);
    if (!req.length) return;

    ensureBundlesList(req).then(function (didLoadNew) {
      if (didLoadNew && typeof TELC.renderMain === 'function') {
        _rerenderLock = true;
        try {
          TELC.renderMain();
        } finally {
          _rerenderLock = false;
        }
      }
    });
  }

  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('sf53-lazy-pillar-guard', 10, checkActiveTabAndMountIfNeeded);
  }

  /* Also warm unfinished timed mock exams immediately on reload (`99-boot-scheduler.js` parity) */
  if (TELC.state && TELC.state.mockExamRun && !TELC.state.mockExamRun.finished) {
    ensureBundlesList(['study_builders', 'study_mocks']);
  }

  /* 5. Gentle Background Idle Warm-Up (Starts 3.5s after boot, 1 bundle per idle slice -> 0 jank!) */
  var IDLE_ORDER = ['faith_readers', 'study_builders', 'study_speaking', 'life_extensions', 'ui_and_cloud_ext', 'study_mocks'];
  var _idleStarted = false;

  function runGentleIdleWarmup(idx) {
    if (idx >= IDLE_ORDER.length) return;
    var runNext = function () {
      /* Pause idle loading if user is actively recording audio or running an AI call */
      var aiBusy = TELC.aiTasks && Object.keys(TELC.aiTasks).length > 0;
      if (aiBusy || document.visibilityState === 'hidden') {
        setTimeout(function () { runGentleIdleWarmup(idx); }, 1800);
        return;
      }
      ensureBundlesList([IDLE_ORDER[idx]]).then(function () {
        setTimeout(function () { runGentleIdleWarmup(idx + 1); }, 320);
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(runNext, { timeout: 2200 });
    } else {
      setTimeout(runNext, 260);
    }
  }

  setTimeout(function () {
    if (_idleStarted) return;
    _idleStarted = true;
    checkActiveTabAndMountIfNeeded();
    runGentleIdleWarmup(0);
  }, 3500);

  /* Record initial cold-boot readiness timing */
  window.addEventListener('load', function () {
    var readyMs = Math.round(((window.performance && performance.now) ? performance.now() : Date.now()) - bootStartMs);
    if (TELC.metrics && !TELC.metrics.v2460ColdBootMs) {
      TELC.metrics.v2460ColdBootMs = Math.max(12, readyMs);
    }
  }, { once: true });

  function getTotalRegisteredModuleCount() {
    var domMods = {};
    var tags = document.querySelectorAll('script[data-module]');
    for (var i = 0; i < tags.length; i++) {
      var m = tags[i].getAttribute('data-module');
      if (m) domMods[m] = true;
    }
    var activeCount = Object.keys(domMods).length;
    Object.keys(PILLAR_BUNDLES).forEach(function (bid) {
      PILLAR_BUNDLES[bid].scripts.forEach(function (s) { domMods[s.mod] = true; });
    });
    return {
      bootCount: _bootCountSnap,
      activeCount: activeCount,
      totalCount: Object.keys(domMods).length
    };
  }

  TELC.PillarLoader = {
    BUNDLES: PILLAR_BUNDLES,
    ensureBundle: ensureBundle,
    ensureForTab: function (tab) { return ensureBundlesList(getBundlesForTab(tab, '')); },
    warmAllNow: function () { return ensureBundlesList(IDLE_ORDER); },
    getCounts: getTotalRegisteredModuleCount,
    getTelemetry: function () {
      var c = getTotalRegisteredModuleCount();
      var deferredKb = 0;
      Object.keys(PILLAR_BUNDLES).forEach(function (k) { deferredKb += PILLAR_BUNDLES[k].estKb; });
      return {
        bootModules: c.bootCount,
        activeModules: c.activeCount,
        totalModules: c.totalCount,
        deferredColdBootKb: deferredKb,
        coldBootMs: (TELC.metrics && TELC.metrics.v2460ColdBootMs) || 0,
        bundleLoadMs: Object.assign({}, _loadTimesMs)
      };
    }
  };
})();
/* __V2470_MP6_STATE_PRESEED__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2470PreseedDone) return;
  TELC._v2470PreseedDone = true;
  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults({
      vaultStorageCapGb: 85,
      vaultAdapterMode: 'gdrive_idb',
      vaultWifiOnlyBatch: true,
      watchdogAutoApprove: false,
      watchdogLastCheckIso: '2027-01-01',
      vaultActiveSnapshotId: 'snap_v2027_01_base',
      resourceTelemetry: {},
      adhdEnergyMode: '10m',
      fsrsDailyCap: 18,
      activeStudyDaysV2470: {},
      atomicMasteredMap: {},
      splitDrillAnswersV2470: {},
      splitDrillCheckedV2470: {},
      streetNoisePct: 40,
      streetNoiseProfile: 'cafe',
      commuteWindowSec: 3.5,
      commuteCompletedCount: 0,
      shadowLastAccuracy: 0,
      paperExamCompletedCount: 0,
      ecoStartCefr: 'B1',
      ecoTargetCefr: 'B2',
      ecoExamBody: 'telc B2+ Beruf',
      ecoPrimaryFachDomain: 'vde_it',
      ecoWeeklyStudyHours: 8.0,
      ecoWeeklyCommuteMins: 90,
      ecoBaseLifeProfile: 'worker_25',
      ecoAutoFlexFamilyMode: true,
      ecoLoggedBaselineHours: 42,
      relocationMissionGoals: {},
      rpgQuestNodeId: 'start',
      videoAutoPauseLine: true,
      videoShowEnglishSub: true,
      videoGenerativeHooksStub: false,
      videoCompletedIdsV2470: {}
    });
  }
})();
/* __V2480_MP4_STATE_PRESEED__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2480PreseedDone) return;
  TELC._v2480PreseedDone = true;
  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults({
      ponsShelfSeededV2480: false,
      ponsSavedEntriesV2480: [],
      ponsRecentSearchesV2480: [],
      conciergeLastCheckInIsoV2480: '',
      conciergeLastFeelingLabelV2480: ''
    });
  }
  /* Lazy proxy if GermanDictionary.openWithQuery is called before study_builders mounts */
  if (!TELC.GermanDictionary) {
    TELC.GermanDictionary = {
      openWithQuery: function (seedQuery) {
        if (TELC.state) {
          TELC.state.activeTab = 'study';
          TELC.state.studySubTab = 'ponsdict';
          TELC.saveState();
          if (typeof TELC.renderMain === 'function') TELC.renderMain();
          setTimeout(function () {
            if (TELC.GermanDictionary && TELC.GermanDictionary.PONS_CHAPTERS) {
              TELC.GermanDictionary.openWithQuery(seedQuery);
            }
          }, 180);
        }
      }
    };
  }
})();
/* __V2490_MP5_STATE_PRESEED__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2490PreseedDone) return;
  TELC._v2490PreseedDone = true;
  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults({
      contentTriageHistoryV2490: [],
      contentTriageAutoOnUpload: true
    });
  }
  if (!TELC.ContentTriageArchitect) {
    TELC.ContentTriageArchitect = {
      _isLazyStub: true,
      openStudio: function () {
        if (TELC.state) {
          TELC.state.activeTab = 'study';
          TELC.state.studySubTab = 'triagearchitect';
          TELC.saveState();
          if (typeof TELC.renderMain === 'function') TELC.renderMain();
        }
      },
      triageUploadedResource: function (meta, existingShelfId) {
        if (TELC.PillarLoader && typeof TELC.PillarLoader.ensureBundle === 'function') {
          TELC.PillarLoader.ensureBundle('study_builders').then(function () {
            if (TELC.ContentTriageArchitect && !TELC.ContentTriageArchitect._isLazyStub) {
              TELC.ContentTriageArchitect.triageUploadedResource(meta, existingShelfId);
            }
          });
        }
      }
    };
  }
})();
/* __V2500_MP2_ARCH2_LAZY_PROXIES__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2500Arch2ProxiesLoaded) return;
  TELC._v2500Arch2ProxiesLoaded = true;

  function ensureUiAndCloudExt() {
    if (TELC.PillarLoader && typeof TELC.PillarLoader.ensureBundle === 'function') {
      return TELC.PillarLoader.ensureBundle('ui_and_cloud_ext');
    }
    return Promise.resolve(false);
  }

  /* If returning from Google Tasks / Drive AppData OAuth redirect hash, mount 44- immediately */
  var bootHash = String((window.location && window.location.hash) || '');
  if (bootHash.indexOf('sf_gtasks_appdata_v2440') !== -1) {
    ensureUiAndCloudExt();
  }

  /* Lazy proxy for TELC.BremenCloudLife (called by Family Situation Hub 47- & Route Buffer buttons) */
  if (!TELC.BremenCloudLife) {
    var makeProxyMethod = function (methodName) {
      return function () {
        var args = Array.prototype.slice.call(arguments);
        return ensureUiAndCloudExt().then(function () {
          if (TELC.BremenCloudLife && !TELC.BremenCloudLife._isLazyStub && typeof TELC.BremenCloudLife[methodName] === 'function') {
            return TELC.BremenCloudLife[methodName].apply(TELC.BremenCloudLife, args);
          }
        });
      };
    };
    TELC.BremenCloudLife = {
      _isLazyStub: true,
      searchPlaces: makeProxyMethod('searchPlaces'),
      computeRouteMinutes: makeProxyMethod('computeRouteMinutes'),
      searchYoutube: makeProxyMethod('searchYoutube'),
      syncGoogleTasks: makeProxyMethod('syncGoogleTasks'),
      syncDriveAppData: makeProxyMethod('syncDriveAppData'),
      openRouteModal: makeProxyMethod('openRouteModal')
    };
  }
})();
/* __V2500_MP3_FAITH_PRESEED__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2500FaithPreseedDone) return;
  TELC._v2500FaithPreseedDone = true;
  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults({
      faithSelfPacedV2500: {},
      faithFamilyActiveMembersV2500: {
        mem_hennie: true,
        mem_christelle: true,
        mem_juandre: true,
        mem_divan: true,
        mem_daniel: false
      },
      faithFamilyAnsweredV2500: {},
      faithAutoQuestionsCacheV2500: {}
    });
  }
})();

/* __V2500_MP4_ROUTINE_PRESEED__ */
if (window.TELC && typeof window.TELC.registerDefaults === 'function') {
  window.TELC.registerDefaults({ routineStepChecksV2500: {} });
}
/* __V2500_MP5_STUDY_3PATHS_PRESEED__ */
if (window.TELC && typeof window.TELC.registerDefaults === 'function') {
  window.TELC.registerDefaults({ studyActivePathV2500: 'exam', studyHubOverviewOpenV2500: true });
}
/* __V2500_MP6_CONCIERGE_PRESEED__ */
if (window.TELC && typeof window.TELC.registerDefaults === 'function') {
  window.TELC.registerDefaults({ conciergeLastAutoOpenedIsoV2500: '' });
}
/* __V2503_DRIVE_VAULT_BOOT_OAUTH_INTERCEPTOR__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2503DriveVaultBootOAuthDone) return;
  TELC._v2503DriveVaultBootOAuthDone = true;

  var DRIVE_VAULT_LS = 'telc_gdrive_vault_oauth_v2470';
  var rawHash = String((window.location && window.location.hash) || '');
  if (rawHash.length < 2) return;
  if (rawHash.indexOf('access_token=') === -1 && rawHash.indexOf('error=') === -1) return;

  try {
    var params = new URLSearchParams(rawHash.replace(/^#/, ''));
    var stParam = String(params.get('state') || '');
    /* Matches both clean `sf_vault_drive_v2503_*` and URL-decoded `sf_vault_drive=1` */
    if (stParam.indexOf('sf_vault_drive') === -1) return;

    /* Scrub URL bar immediately so token never lingers in browser history */
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
    }

    var tok = String(params.get('access_token') || '').trim();
    var expSec = Number(params.get('expires_in') || 3600);
    var errCode = String(params.get('error') || '').trim();

    var savedRaw = window.localStorage ? window.localStorage.getItem(DRIVE_VAULT_LS) : null;
    var cur = savedRaw ? (JSON.parse(savedRaw) || {}) : {};
    cur.folders = cur.folders || {};
    cur.pendingReturnToVault = false;

    if (tok) {
      cur.accessToken = tok;
      cur.expiresAt = Date.now() + Math.max(300, expSec) * 1000;
      cur.connectedAtIso = new Date().toISOString();
      cur.lastStatus = 'Connected to Google Drive / Google One (/GermanApp_Vault/)';
      if (window.localStorage) {
        window.localStorage.setItem(DRIVE_VAULT_LS, JSON.stringify(cur));
      }

      /* 1. Desktop Popup Handshake: Notify opener without reloading Standfest & close popup! */
      if (window.opener && window.opener !== window && !window.opener.closed) {
        try {
          window.opener.postMessage(
            { type: 'SF_DRIVE_VAULT_OAUTH_OK', expiresAt: cur.expiresAt },
            window.location.origin
          );
        } catch (ePost) {}
        TELC._isClosingOAuthPopupV2503 = true;
        try { window.close(); } catch (eClose) {}
        return;
      }

      /* 2. Phone / Standalone PWA / Redirect Return: Keep user right inside 100GB Vault! */
      TELC._returnToDriveVaultV2503 = true;
      TELC._openShelfVaultSubViewV2503 = 'vault';
      TELC._justConnectedDriveRedirectV2503 = true;
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.lastPrimaryTab = 'study';
        TELC.state.studySubTab = 'shelfvault';
        TELC.state.studyActivePathV2500 = 'roadmap';
        TELC.state.studyHubOverviewOpenV2500 = false;
      }
      if (TELC.PillarLoader && typeof TELC.PillarLoader.ensureBundle === 'function') {
        TELC.PillarLoader.ensureBundle('study_builders');
      }
    } else if (errCode) {
      if (window.localStorage) {
        window.localStorage.setItem(DRIVE_VAULT_LS, JSON.stringify(cur));
      }
      if (window.opener && window.opener !== window && !window.opener.closed) {
        try {
          window.opener.postMessage(
            { type: 'SF_DRIVE_VAULT_OAUTH_ERR', error: errCode },
            window.location.origin
          );
        } catch (ePostErr) {}
        TELC._isClosingOAuthPopupV2503 = true;
        try { window.close(); } catch (eCloseErr) {}
        return;
      }
      TELC._returnToDriveVaultV2503 = true;
      TELC._openShelfVaultSubViewV2503 = 'vault';
      setTimeout(function () {
        if (typeof TELC.showToast === 'function') {
          TELC.showToast('Google Drive Sign-In Cancelled', 'Reason: ' + errCode + '. Local IndexedDB remains 100% active.', false);
        }
      }, 450);
    }
  } catch (e) {}
})();
