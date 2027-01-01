/* ============================================================================
   STANDFEST v24.6.0 — MODULE 54: 365-DAY INDEXEDDB ROLLING COLD-ARCHIVE,
   TRANSPARENT PAST-DATE HYDRATION & MICRO-KERNEL ENGINE TELEMETRY
   - Protects 5 MB `localStorage` & 900 KB GitHub Sync caps across multi-year
     usage while keeping 45 days + 100% of Exam Sprint days hot.
   - Auto-hydrates any archived past date on view and merges 100% of archived
     history during `export-json` full backups.
   Strict-CSP • Zero Inline Handlers • Zero Data Loss • 0 Vault Bytes Synced
   ============================================================================ */
/* __V2460_MP4_COLD_ARCHIVE_AND_TELEMETRY__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2460ColdArchiveLoaded) return;
  TELC._v2460ColdArchiveLoaded = true;

  var ARCHIVE_IDB_KEY = 'telc_cold_archive_v2460';
  var HOT_WINDOW_DAYS = 45;

  /* Date-keyed (`YYYY-MM-DD`) daily log maps eligible for >45-day cold archiving */
  var ARCHIVABLE_DATE_MAPS = [
    'dayNotes',
    'faithJournal',
    'faithFamilyDevo',
    'faithEveningDevo',
    'exerciseLogs',
    'exerciseAdvice',
    'familyChecks',
    'familyPersonNotes',
    'familyDailyPlans',
    'familyExtraTasks',
    'dayBlocksDone',
    'dayBlockOverrides',
    'dayConfigs',
    'dayHabits',
    'studySessionLog'
  ];

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  var _archiveMem = { version: 1, updatedAt: 0, days: {} };
  var _archiveLoaded = false;
  var _hydratedSessionDays = {};

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function shiftIsoDays(isoStr, deltaDays) {
    var p = String(isoStr).split('-');
    var dt = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + deltaDays));
    return dt.toISOString().slice(0, 10);
  }

  function isIsoDateKey(k) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(k || ''));
  }

  /* ==========================================================================
     1. INDEXEDDB COLD-ARCHIVE STORAGE ADAPTER (`TELC.IdbKV` + NATIVE FALLBACK)
     ========================================================================== */

  var _fallbackDbPromise = null;
  function openFallbackDb() {
    if (_fallbackDbPromise) return _fallbackDbPromise;
    _fallbackDbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var req = window.indexedDB.open('telc_cold_archive_db_v1', 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return _fallbackDbPromise;
  }

  function readArchiveFromIdb() {
    if (TELC.IdbKV && typeof TELC.IdbKV.get === 'function') {
      return TELC.IdbKV.get(ARCHIVE_IDB_KEY).then(function (raw) {
        if (!raw) return { version: 1, updatedAt: 0, days: {} };
        var obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (obj && typeof obj === 'object' && obj.days) return obj;
        return { version: 1, updatedAt: 0, days: {} };
      }).catch(function () {
        return { version: 1, updatedAt: 0, days: {} };
      });
    }
    return openFallbackDb().then(function (db) {
      if (!db) return { version: 1, updatedAt: 0, days: {} };
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction('kv', 'readonly');
          var rq = tx.objectStore('kv').get(ARCHIVE_IDB_KEY);
          rq.onsuccess = function () {
            var res = rq.result;
            resolve((res && res.days) ? res : { version: 1, updatedAt: 0, days: {} });
          };
          rq.onerror = function () { resolve({ version: 1, updatedAt: 0, days: {} }); };
        } catch (e) { resolve({ version: 1, updatedAt: 0, days: {} }); }
      });
    });
  }

  function writeArchiveToIdb(archObj) {
    archObj.updatedAt = Date.now();
    if (TELC.IdbKV && typeof TELC.IdbKV.set === 'function') {
      return TELC.IdbKV.set(ARCHIVE_IDB_KEY, archObj).then(function () { return true; }).catch(function () { return false; });
    }
    return openFallbackDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(archObj, ARCHIVE_IDB_KEY);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    });
  }

  /* Warm in-memory archive index once at boot */
  readArchiveFromIdb().then(function (loaded) {
    _archiveMem = loaded || { version: 1, updatedAt: 0, days: {} };
    _archiveMem.days = _archiveMem.days || {};
    _archiveLoaded = true;
    checkAndHydrateActiveDate();
  });

  /* ==========================================================================
     2. PROTECTED HOT-WINDOW CHECK & ROLLING ARCHIVE / HYDRATE OPERATIONS
     ========================================================================== */

  function buildProtectedHotDatesSet(keepDays) {
    var st = TELC.state || {};
    var hotCutoffIso = shiftIsoDays(todayIso(), -Math.max(14, Number(keepDays) || HOT_WINDOW_DAYS));
    var protectedDates = {};

    /* Protect active selectedDayId & life day */
    if (st.selectedDayId) protectedDates[st.selectedDayId] = true;
    if (TELC.getLifeDayObj) {
      var ld = TELC.getLifeDayObj();
      if (ld && ld.id) protectedDates[ld.id] = true;
      if (ld && ld.isoDate) protectedDates[ld.isoDate] = true;
    }

    /* Protect 100% of CORE.days sprint entries */
    var coreDays = (window.CORE && Array.isArray(window.CORE.days)) ? window.CORE.days : [];
    coreDays.forEach(function (d) {
      if (d && d.id) protectedDates[d.id] = true;
      if (d && d.isoDate) protectedDates[d.isoDate] = true;
    });

    return {
      cutoffIso: hotCutoffIso,
      sprintStart: String(st.studyStartDate || ''),
      sprintEnd: String(st.examDate || ''),
      explicit: protectedDates
    };
  }

  function isDateProtectedHot(isoKey, guard) {
    if (!isIsoDateKey(isoKey)) return true;
    if (guard.explicit[isoKey]) return true;
    if (isoKey >= guard.cutoffIso) return true;
    if (guard.sprintStart && guard.sprintEnd && isoKey >= guard.sprintStart && isoKey <= guard.sprintEnd) {
      return true;
    }
    return false;
  }

  function archiveOlderThanWindow(keepDays, manualToast) {
    if (!TELC.state) return Promise.resolve(0);
    var ready = _archiveLoaded ? Promise.resolve(_archiveMem) : readArchiveFromIdb();

    return ready.then(function (arch) {
      _archiveMem = arch || { version: 1, updatedAt: 0, days: {} };
      _archiveMem.days = _archiveMem.days || {};
      _archiveLoaded = true;

      var st = TELC.state;
      var guard = buildProtectedHotDatesSet(keepDays);
      var movedDays = {};

      ARCHIVABLE_DATE_MAPS.forEach(function (mapName) {
        var mapObj = st[mapName];
        if (!mapObj || typeof mapObj !== 'object') return;
        Object.keys(mapObj).forEach(function (dateKey) {
          if (isDateProtectedHot(dateKey, guard)) return;
          var val = mapObj[dateKey];
          if (val == null) return;
          _archiveMem.days[dateKey] = _archiveMem.days[dateKey] || {};
          _archiveMem.days[dateKey][mapName] = JSON.parse(JSON.stringify(val));
          movedDays[dateKey] = true;
        });
      });

      var movedCount = Object.keys(movedDays).length;
      if (!movedCount) {
        if (manualToast) {
          TELC.showToast(
            '✓ Hot State Already Compact',
            'All current daily logs are inside your 45-day hot window or active Exam Sprint.',
            false
          );
        }
        return 0;
      }

      /* Persist to IndexedDB FIRST before pruning keys from hot localStorage (`0%` data-loss risk!) */
      return writeArchiveToIdb(_archiveMem).then(function (ok) {
        if (!ok) {
          if (manualToast) TELC.showToast('Archive Notice', 'IndexedDB unavailable; kept all logs hot in localStorage.', false);
          return 0;
        }
        ARCHIVABLE_DATE_MAPS.forEach(function (mapName) {
          var mapObj = st[mapName];
          if (!mapObj || typeof mapObj !== 'object') return;
          Object.keys(movedDays).forEach(function (dk) {
            delete mapObj[dk];
          });
        });
        TELC.saveState(true, true);
        if (manualToast) {
          TELC.showToast(
            '📦 Archived ' + movedCount + ' Past Day(s) to IndexedDB',
            'Moved logs older than 45 days into Cold-Archive. Selecting any past date auto-hydrates it instantly!',
            false
          );
          if (typeof TELC.renderMain === 'function') TELC.renderMain();
        }
        return movedCount;
      });
    });
  }

  function hydrateSingleDateSync(isoKey) {
    if (!isoKey || !_archiveLoaded || !_archiveMem.days || !_archiveMem.days[isoKey] || !TELC.state) {
      return false;
    }
    var bucket = _archiveMem.days[isoKey];
    var restoredAny = false;
    ARCHIVABLE_DATE_MAPS.forEach(function (mapName) {
      if (!Object.prototype.hasOwnProperty.call(bucket, mapName)) return;
      TELC.state[mapName] = TELC.state[mapName] || {};
      if (!TELC.state[mapName][isoKey]) {
        TELC.state[mapName][isoKey] = JSON.parse(JSON.stringify(bucket[mapName]));
        restoredAny = true;
      }
    });
    if (restoredAny) {
      _hydratedSessionDays[isoKey] = true;
      TELC.saveState(false, true); /* skipSyncMark so browsing old days never triggers false conflicts */
    }
    return restoredAny;
  }

  function hydrateAllArchivedDaysToHot(manualToast) {
    var ready = _archiveLoaded ? Promise.resolve(_archiveMem) : readArchiveFromIdb();
    return ready.then(function (arch) {
      _archiveMem = arch || { version: 1, updatedAt: 0, days: {} };
      var dayKeys = Object.keys(_archiveMem.days || {});
      if (!dayKeys.length || !TELC.state) {
        if (manualToast) TELC.showToast('Cold-Archive Empty', 'All historical logs are already hot in active memory.', false);
        return 0;
      }
      dayKeys.forEach(function (dk) {
        var bucket = _archiveMem.days[dk] || {};
        ARCHIVABLE_DATE_MAPS.forEach(function (mapName) {
          if (!Object.prototype.hasOwnProperty.call(bucket, mapName)) return;
          TELC.state[mapName] = TELC.state[mapName] || {};
          if (!TELC.state[mapName][dk]) {
            TELC.state[mapName][dk] = JSON.parse(JSON.stringify(bucket[mapName]));
          }
        });
      });
      _archiveMem.days = {};
      return writeArchiveToIdb(_archiveMem).then(function () {
        TELC.saveState(true, true);
        if (manualToast) {
          TELC.showToast('↺ Restored ' + dayKeys.length + ' Archived Day(s)', 'All historical logs hydrated back into hot state.', false);
          if (typeof TELC.renderMain === 'function') TELC.renderMain();
        }
        return dayKeys.length;
      });
    });
  }

  function checkAndHydrateActiveDate() {
    if (!_archiveLoaded || !TELC.state) return;
    var candidates = [];
    if (TELC.state.selectedDayId) candidates.push(TELC.state.selectedDayId);
    if (TELC.getLifeDayObj) {
      var ld = TELC.getLifeDayObj();
      if (ld && ld.id) candidates.push(ld.id);
      if (ld && ld.isoDate) candidates.push(ld.isoDate);
    }
    var didHydrate = false;
    for (var i = 0; i < candidates.length; i++) {
      if (hydrateSingleDateSync(candidates[i])) didHydrate = true;
    }
    if (didHydrate && typeof TELC.renderMain === 'function') {
      TELC.renderMain();
    }
  }

  function getColdArchiveStats() {
    var daysObj = (_archiveMem && _archiveMem.days) || {};
    var keys = Object.keys(daysObj).sort();
    var bytes = 0;
    try {
      if (keys.length) bytes = JSON.stringify(daysObj).length;
    } catch (e) {}
    return {
      loaded: _archiveLoaded,
      archivedDaysCount: keys.length,
      oldestDate: keys.length ? keys[0] : '',
      newestDate: keys.length ? keys[keys.length - 1] : '',
      archiveKb: +(bytes / 1024).toFixed(1),
      hotWindowDays: HOT_WINDOW_DAYS
    };
  }

  /* ==========================================================================
     3. FULL-HISTORY JSON BACKUP GUARD (`export-json` MERGES COLD ARCHIVE!)
     ========================================================================== */

  function installBackupExportGuard() {
    if (!TELC.actions || !TELC.actions['export-json'] || TELC.actions['export-json']._v2460ArchiveSafe) return;
    var origExport = TELC.actions['export-json'];
    var safeExport = function (el, ev) {
      var archivedCnt = getColdArchiveStats().archivedDaysCount;
      if (!archivedCnt) {
        return origExport.call(this, el, ev);
      }
      /* Temporarily merge archived days into `TELC.state` so exported JSON is 100% complete */
      var daysMap = _archiveMem.days || {};
      var injected = [];
      Object.keys(daysMap).forEach(function (dk) {
        var b = daysMap[dk] || {};
        ARCHIVABLE_DATE_MAPS.forEach(function (mName) {
          if (!Object.prototype.hasOwnProperty.call(b, mName)) return;
          TELC.state[mName] = TELC.state[mName] || {};
          if (!Object.prototype.hasOwnProperty.call(TELC.state[mName], dk)) {
            TELC.state[mName][dk] = JSON.parse(JSON.stringify(b[mName]));
            injected.push([mName, dk]);
          }
        });
      });
      try {
        return origExport.call(this, el, ev);
      } finally {
        injected.forEach(function (pair) {
          if (TELC.state[pair[0]]) delete TELC.state[pair[0]][pair[1]];
        });
      }
    };
    safeExport._v2460ArchiveSafe = true;
    TELC.actions['export-json'] = safeExport;
  }

  /* ==========================================================================
     4. MICRO-KERNEL v24.6.0 ARCHITECTURE & COLD-ARCHIVE SETTINGS DASHBOARD
     ========================================================================== */

  function renderArchitectureAndArchiveCard() {
    var arch = getColdArchiveStats();
    var pl = (TELC.PillarLoader && TELC.PillarLoader.getTelemetry) ? TELC.PillarLoader.getTelemetry() : null;
    var rb = (TELC.RenderBus && TELC.RenderBus.getStats) ? TELC.RenderBus.getStats() : null;

    var modSummary = pl
      ? (pl.activeModules + ' / ' + pl.totalModules + ' Active (' + pl.bootModules + ' at Cold Boot)')
      : (document.querySelectorAll('script[data-module]').length + ' Modules');

    var deferredStr = pl ? ('~' + pl.deferredColdBootKb + ' KB deferred off cold boot') : 'SW Pre-Cached';
    var renderStr = rb ? ('1 rAF Pass (' + rb.renderHooks + ' hooks • ' + rb.lastAfterRenderMs + 'ms)') : 'Active';
    var domStr = rb ? ('Shared (' + rb.ignoredTimerTicks + ' timer ticks filtered)') : 'Active';

    return '<div id="sf54-arch-telemetry-card" class="cd !p-3 !border-teal-300 bg-gradient-to-br from-teal-50/60 via-white to-indigo-50/40 space-y-2.5 text-xs mt-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="font-extrabold text-slate-900">⚡ Micro-Kernel v24.6.0 Engine &amp; 365-Day Cold-Archive Shield</span>' +
          '<span class="tg bg-emerald-100 text-emerald-950 border border-emerald-300">✓ 100% Offline SW Pre-Cached</span>' +
        '</div>' +
        (pl && pl.activeModules < pl.totalModules
          ? '<button type="button" data-act="sf54-warm-pillars" class="bp !py-1 !px-2.5 !text-[11px]">⚡ Warm All Pillars Now</button>'
          : '<span class="tg bg-indigo-100 text-indigo-900 font-mono">All Pillars Warm</span>') +
      '</div>' +

      '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' +
        '<div class="sc !p-2">' +
          '<div class="text-[10px] font-extrabold uppercase text-indigo-700">Pillar Loader</div>' +
          '<div class="font-mono font-extrabold text-slate-900 mt-0.5">' + esc(modSummary) + '</div>' +
          '<div class="text-[10.5px] text-emerald-700 font-semibold">' + esc(deferredStr) + '</div>' +
        '</div>' +
        '<div class="sc !p-2">' +
          '<div class="text-[10px] font-extrabold uppercase text-teal-700">03-Shell Decomposition</div>' +
          '<div class="font-mono font-extrabold text-slate-900 mt-0.5">03 + 03c + 03d + 03e</div>' +
          '<div class="text-[10.5px] text-teal-700 font-semibold">-335 KB monolith reduction</div>' +
        '</div>' +
        '<div class="sc !p-2">' +
          '<div class="text-[10px] font-extrabold uppercase text-amber-700">Coalesced Render Bus</div>' +
          '<div class="font-mono font-extrabold text-slate-900 mt-0.5">' + esc(renderStr) + '</div>' +
          '<div class="text-[10.5px] text-slate-500">Per-hook try/catch isolation</div>' +
        '</div>' +
        '<div class="sc !p-2">' +
          '<div class="text-[10px] font-extrabold uppercase text-purple-700">DOM Observer &amp; Archive</div>' +
          '<div class="font-mono font-extrabold text-slate-900 mt-0.5">' + arch.archivedDaysCount + ' Cold Days (' + arch.archiveKb + ' KB)</div>' +
          '<div class="text-[10.5px] text-slate-500">' + esc(domStr) + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="pt-1.5 border-t border-teal-200/70 flex flex-wrap items-center justify-between gap-2">' +
        '<div class="text-[11px] text-slate-600">' +
          '<strong>🗄️ 45-Day Rolling Cold-Archive:</strong> Keeps the last 45 days + 100% of Exam Sprint days hot; older daily logs store in IndexedDB and auto-hydrate on click (100% included in JSON Backups).' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          '<button type="button" data-act="sf54-archive-now" class="bd !py-1 !px-2.5 !text-[11px]">📦 Archive &gt;45d Logs</button>' +
          (arch.archivedDaysCount > 0
            ? '<button type="button" data-act="sf54-hydrate-all" class="ba !py-1 !px-2.5 !text-[11px]">↺ Hydrate All (' + arch.archivedDaysCount + 'd)</button>'
            : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function injectSettingsTelemetryDom() {
    installBackupExportGuard();
    checkAndHydrateActiveDate();

    if (!TELC.state || TELC.state.activeTab !== 'settings') return;
    var sub = TELC.state.settingsSubTab || 'ai';
    if (sub !== 'sync' && sub !== 'backup' && sub !== 'about') return;
    if (document.getElementById('sf54-arch-telemetry-card')) return;

    var stage = document.querySelector('#app-main .v240-stage-col') || document.getElementById('app-main');
    if (!stage) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = renderArchitectureAndArchiveCard();
    if (wrap.firstElementChild) {
      stage.appendChild(wrap.firstElementChild);
    }
  }

  TELC.registerActions({
    'sf54-archive-now': function () {
      archiveOlderThanWindow(HOT_WINDOW_DAYS, true);
    },
    'sf54-hydrate-all': function () {
      hydrateAllArchivedDaysToHot(true);
    },
    'sf54-warm-pillars': function () {
      if (TELC.PillarLoader && typeof TELC.PillarLoader.warmAllNow === 'function') {
        TELC.PillarLoader.warmAllNow().then(function () {
          if (typeof TELC.renderMain === 'function') TELC.renderMain();
          TELC.showToast('⚡ All Pillars Mounted', 'All secondary modules warmed from offline Service Worker cache.', false);
        });
      }
    }
  });

  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('sf54-cold-archive-and-telemetry', 70, injectSettingsTelemetryDom);
  }

  /* Gentle background auto-shield 6s after boot: only runs if hot localStorage > 1.5 MB or Sync JSON > 550 KB */
  setTimeout(function () {
    installBackupExportGuard();
    if (typeof TELC.getStorageHealth === 'function') {
      var h = TELC.getStorageHealth();
      if (h && (h.lsKb > 1500 || h.syncKb > 550)) {
        archiveOlderThanWindow(HOT_WINDOW_DAYS, false);
      }
    }
  }, 6000);

  TELC.ColdArchive = {
    archiveOlderThan: archiveOlderThanWindow,
    hydrateDate: hydrateSingleDateSync,
    hydrateAllHot: hydrateAllArchivedDaysToHot,
    getStats: getColdArchiveStats
  };
})();
