/* =====================================================================
   MODULE 98 (v24.2): STORAGE QUOTA GUARD, PERSISTENT ORIGIN SHIELD,
   LIVE BROWSER QUOTA DASHBOARD, 1-TAP CLEANER & PLUGIN SYNC MERGE
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  /* 1. Scrub any legacy raw HTML (`extraHtml`) from saved exam history to save space & harden XSS */
  try {
    var scrubbed = false;
    if (Array.isArray(TELC.state.mockExamHistory)) {
      TELC.state.mockExamHistory.forEach(function (h) {
        if (h && Object.prototype.hasOwnProperty.call(h, 'extraHtml')) {
          delete h.extraHtml;
          scrubbed = true;
        }
      });
    }
    if (TELC.state.mockExamRun && TELC.state.mockExamRun.report && TELC.state.mockExamRun.report.extraHtml) {
      delete TELC.state.mockExamRun.report.extraHtml;
      scrubbed = true;
    }
    if (scrubbed) TELC.saveState(true, true);
  } catch (e) {}

  /* 2. Background-prefetch mock exam pack if an unfinished timed exam was left running */
  try {
    if (TELC.state.mockExamRun && !TELC.state.mockExamRun.finished && typeof TELC.ensurePacks === 'function') {
      TELC.ensurePacks(['cefr-mock-exams']);
    }
  } catch (e) {}

  /* 3. Persistent Storage Shield (`navigator.storage.persist()`) + Live `navigator.storage.estimate()` */
  var quotaMeta = {
    persisted: null,
    originUsageMb: null,
    originQuotaGb: null,
    originPct: 0,
    lastProbeMs: 0
  };

  function probeBrowserQuota(tryAutoPersist) {
    if (!navigator.storage) return;
    if (typeof navigator.storage.persisted === 'function') {
      navigator.storage.persisted().then(function (isPersisted) {
        quotaMeta.persisted = Boolean(isPersisted);
        if (!isPersisted && tryAutoPersist && typeof navigator.storage.persist === 'function') {
          return navigator.storage.persist().then(function (granted) {
            quotaMeta.persisted = Boolean(granted);
          });
        }
      }).catch(function () {});
    }
    if (typeof navigator.storage.estimate === 'function') {
      navigator.storage.estimate().then(function (est) {
        if (!est) return;
        var u = Number(est.usage) || 0;
        var q = Number(est.quota) || 0;
        quotaMeta.originUsageMb = +(u / (1024 * 1024)).toFixed(1);
        quotaMeta.originQuotaGb = q > 0 ? +(q / (1024 * 1024 * 1024)).toFixed(1) : null;
        quotaMeta.originPct = q > 0 ? Math.min(100, Math.round((u / q) * 1000) / 10) : 0;
        quotaMeta.lastProbeMs = Date.now();
      }).catch(function () {});
    }
  }

  /* Silently request persistent storage shield once at boot so Android OS never evicts offline caches/voices */
  setTimeout(function () { probeBrowserQuota(true); }, 1400);

  /* 4. Exact Compact Wire Size (vs 900 KB GitHub API cap), localStorage (vs 5 MB) & Top State Keys */
  TELC.getStorageHealth = function () {
    if (Date.now() - quotaMeta.lastProbeMs > 15000) {
      probeBrowserQuota(false);
    }
    var syncBytes = 0, lsBytes = 0, vaultLsBytes = 0;
    var topKeys = [];
    try {
      var clean = JSON.parse(JSON.stringify(TELC.state || {}));
      clean.geminiKey = '';
      var enc = new TextEncoder();
      syncBytes = enc.encode(JSON.stringify(clean)).length;
      Object.keys(clean).forEach(function (k) {
        var kb = +(enc.encode(JSON.stringify(clean[k])).length / 1024).toFixed(1);
        if (kb >= 1.5) topKeys.push({ key: k, kb: kb });
      });
      topKeys.sort(function (a, b) { return b.kb - a.kb; });
      topKeys = topKeys.slice(0, 4);
    } catch (e) {}

    try {
      if (window.localStorage) {
        for (var i = 0; i < window.localStorage.length; i++) {
          var lk = window.localStorage.key(i) || '';
          var lv = window.localStorage.getItem(lk) || '';
          var b = (lk.length + lv.length) * 2;
          lsBytes += b;
          if (TELC.SafeStorage && TELC.SafeStorage.isProtectedKey && TELC.SafeStorage.isProtectedKey(lk)) {
            vaultLsBytes += b;
          }
        }
      }
    } catch (e) {}

    var syncKb = +(syncBytes / 1024).toFixed(1);
    var lsKb = +(lsBytes / 1024).toFixed(1);
    return {
      syncKb: syncKb,
      syncMaxKb: 900,
      syncPct: Math.min(100, Math.round((syncKb / 900) * 100)),
      lsKb: lsKb,
      lsMaxKb: 5120,
      lsPct: Math.min(100, Math.round((lsKb / 5120) * 100)),
      vaultLsKb: +(vaultLsBytes / 1024).toFixed(1),
      topKeys: topKeys,
      persisted: quotaMeta.persisted,
      originUsageMb: quotaMeta.originUsageMb,
      originQuotaGb: quotaMeta.originQuotaGb,
      originPct: quotaMeta.originPct
    };
  };

  function runOneTapStorageOptimizer() {
    var before = TELC.getStorageHealth();
    /* 1. Move any bulky non-vault localStorage caches into IndexedDB (TELC.IdbKV) */
    if (TELC.SafeStorage && typeof TELC.SafeStorage.evictCachesToIdb === 'function') {
      TELC.SafeStorage.evictCachesToIdb('');
    }
    /* 2. Prune deleted tombstones older than 30 days across synced collections */
    var cutoff = Date.now() - 30 * 86400000;
    var st = TELC.state || {};
    [
      'faithWallEntries', 'geistesblitzIdeas', 'spkCustomLessons',
      'everydaySpeakSessions', 'hothItems', 'tripsSavedItems',
      'tripsDiscoveredLocal', 'tripsDiscoveredGetaways', 'customDayPresets'
    ].forEach(function (arrKey) {
      if (Array.isArray(st[arrKey])) {
        st[arrKey] = st[arrKey].filter(function (it) {
          if (!it || typeof it !== 'object' || !it.deleted) return true;
          return (Number(it.updatedAt) || 0) >= cutoff;
        });
      }
    });
    TELC.saveState(true, true);

    /* 3. Delete retired duplicate uncompressed WAV IndexedDB & stale Service Worker caches */
    try {
      if (window.indexedDB && window.indexedDB.deleteDatabase) {
        window.indexedDB.deleteDatabase('telc_studio_tts_v1');
        window.indexedDB.deleteDatabase('telc_bible_tts_v1');
      }
    } catch (e) {}
    try {
      var kTag = document.querySelector('script[data-module="kernel"]');
      var m = /\?v=([^"&]+)/.exec((kTag && kTag.getAttribute('src')) || '');
      var activeCache = m ? ('telc-sprint-pwa-' + m[1]) : '';
      if (activeCache && 'caches' in window && caches.keys) {
        caches.keys().then(function (keys) {
          if (keys.indexOf(activeCache) === -1) return;
          keys.forEach(function (ck) {
            if (ck.indexOf('telc-sprint-pwa-') === 0 && ck !== activeCache) {
              caches.delete(ck).catch(function () {});
            }
          });
        }).catch(function () {});
      }
    } catch (e) {}

    probeBrowserQuota(true);
    var after = TELC.getStorageHealth();
    var savedLs = Math.max(0, +(before.lsKb - after.lsKb).toFixed(1));
    var savedSync = Math.max(0, +(before.syncKb - after.syncKb).toFixed(1));
    TELC.renderMain();
    TELC.showToast(
      '🧹 Storage & Quota Optimized',
      'localStorage: ' + after.lsKb + ' KB (-' + savedLs + ' KB) • Sync JSON: ' + after.syncKb + ' KB (-' + savedSync + ' KB). All vaults & progress safe!',
      false
    );
  }

  function renderStorageMeterCard() {
    var h = TELC.getStorageHealth();
    var warn = h.syncKb >= 750 || h.lsKb >= 4000;
    var persistBadge = h.persisted === true
      ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">🛡️ OS Eviction Shield: Active</span>'
      : '<button type="button" data-act="v242-req-persist" class="tg bg-amber-100 text-amber-950 border border-amber-300 cursor-pointer hover:bg-amber-200">🛡️ Protect Offline Storage</button>';

    var originCard = h.originUsageMb == null ? '' :
      '<div class="sc !p-2 space-y-1">' +
        '<div class="flex justify-between font-bold text-[11px]"><span>🗄️ IndexedDB &amp; Offline Cache (Origin Quota)</span><span>' +
          h.originUsageMb + ' MB' + (h.originQuotaGb ? (' / ' + h.originQuotaGb + ' GB (' + h.originPct + '%)') : '') +
        '</span></div>' +
        '<div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden"><div class="bg-teal-600 h-full" style="width:' + Math.max(1, Math.min(100, h.originPct)) + '%"></div></div>' +
      '</div>';

    var topKeysLine = !h.topKeys.length ? '' :
      '<div class="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] text-slate-600">' +
        '<span class="font-bold text-slate-700">Largest Sync Keys:</span>' +
        h.topKeys.map(function (tk) {
          return '<span class="px-2 py-0.5 rounded-lg bg-white border border-slate-200 font-mono text-[10px]">' + esc(tk.key) + ': <strong>' + tk.kb + ' KB</strong></span>';
        }).join('') +
      '</div>';

    return '<div class="cd !p-3 ' + (warn ? '!border-amber-400 bg-amber-50/40' : '!border-indigo-200 bg-indigo-50/30') + ' space-y-2.5 text-xs mt-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="font-extrabold text-slate-900">📊 Storage, Browser Quota &amp; Cloud Sync Health</span>' +
          '<span class="tg ' + (warn ? 'bg-amber-200 text-amber-950' : 'bg-emerald-100 text-emerald-900') + '">' +
            (warn ? '⚠️ Approaching Quota — Run Optimizer' : '✓ Compact &amp; Healthy') +
          '</span>' +
          persistBadge +
        '</div>' +
        '<button type="button" data-act="v242-optimize-storage" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">🧹 Optimize &amp; Clean Legacy Caches</button>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-' + (originCard ? '3' : '2') + ' gap-2.5">' +
        '<div class="sc !p-2 space-y-1">' +
          '<div class="flex justify-between font-bold text-[11px]"><span>☁️ Compact Sync Wire (telc-state.json)</span><span>' + h.syncKb + ' / ' + h.syncMaxKb + ' KB (' + h.syncPct + '%)</span></div>' +
          '<div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden"><div class="' + (h.syncPct > 80 ? 'bg-amber-500' : 'bg-indigo-600') + ' h-full" style="width:' + Math.max(1, h.syncPct) + '%"></div></div>' +
        '</div>' +
        '<div class="sc !p-2 space-y-1">' +
          '<div class="flex justify-between font-bold text-[11px]"><span>💾 Browser localStorage (5 MB Hard Cap)</span><span>' + h.lsKb + ' / ' + h.lsMaxKb + ' KB (' + h.lsPct + '%)</span></div>' +
          '<div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden"><div class="' + (h.lsPct > 80 ? 'bg-amber-500' : 'bg-emerald-600') + ' h-full" style="width:' + Math.max(1, h.lsPct) + '%"></div></div>' +
        '</div>' +
        originCard +
      '</div>' +
      topKeysLine +
      (TELC.BookStudio ? '<div class="pt-1 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2"><span>📖 <strong>Book &amp; Mega-PDF RAG Vault (IndexedDB + Sidecar Sync):</strong> ' + TELC.BookStudio.getChapterDigestCount() + ' indexed chapters (0 KB added to telc-state.json!)</span><button type="button" data-act="bs40-sync-digests-gh" class="bg !py-0.5 !px-2 !text-[10px] font-bold">☁️ Sync Book Digests</button></div>' : '') +
    '</div>';
  }

  var prevSettings = TELC.views.settings;
  TELC.views.settings = function () {
    var html = prevSettings();
    var sub = TELC.state.settingsSubTab || 'ai';
    if (sub === 'sync' || sub === 'backup') {
      return html + renderStorageMeterCard();
    }
    return html;
  };

  TELC.registerActions({
    'v242-optimize-storage': function () {
      runOneTapStorageOptimizer();
    },
    'v242-req-persist': function () {
      if (!navigator.storage || typeof navigator.storage.persist !== 'function') {
        TELC.showToast('Storage API Unavailable', 'Browser does not expose navigator.storage.persist().', false);
        return;
      }
      navigator.storage.persist().then(function (granted) {
        quotaMeta.persisted = Boolean(granted);
        TELC.renderMain();
        TELC.showToast(
          granted ? '🛡️ Persistent Storage Granted!' : 'ℹ️ Managed by Browser Heuristics',
          granted ? 'Offline caches, audio vault & voice models are protected from OS eviction.' : 'Install Standfest as a PWA / bookmark on Android Chrome to auto-grant persistence.',
          false
        );
      });
    }
  });

  /* 5. Auto-Merge Plugin Keys, 365-Day Life Pillar Maps & Faith Wall in Cloud Sync */
  if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
    var prevMerge = TELC.sync.smartMergeStates;
    TELC.sync.smartMergeStates = function (local, remote) {
      var merged = prevMerge(local, remote);
      var catalog = TELC.pluginCatalog || {};
      Object.keys(catalog).forEach(function (pid) {
        var s = catalog[pid] && catalog[pid].sync;
        if (!s) return;
        (s.boolMaps || []).forEach(function (k) {
          var m = {};
          var lm = (local && local[k]) || {}, rm = (remote && remote[k]) || {};
          Object.keys(rm).forEach(function (id) { if (rm[id]) m[id] = true; });
          Object.keys(lm).forEach(function (id) { if (lm[id]) m[id] = true; });
          merged[k] = m;
        });
        (s.nestedBoolMaps || []).forEach(function (k) {
          var out = Object.assign({}, (remote && remote[k]) || {}, (local && local[k]) || {});
          Object.keys(out).forEach(function (outerKey) {
            var m = {};
            var rSub = (remote && remote[k] && remote[k][outerKey]) || {};
            var lSub = (local && local[k] && local[k][outerKey]) || {};
            Object.keys(rSub).forEach(function (fk) { if (rSub[fk]) m[fk] = true; });
            Object.keys(lSub).forEach(function (fk) { if (lSub[fk]) m[fk] = true; });
            out[outerKey] = m;
          });
          merged[k] = out;
        });
        (s.counters || []).forEach(function (k) {
          merged[k] = Math.max(Number(local && local[k]) || 0, Number(remote && remote[k]) || 0);
        });
        (s.arraysById || []).forEach(function (k) {
          var seen = {}, arr = [];
          [].concat((local && local[k]) || [], (remote && remote[k]) || []).forEach(function (it) {
            if (it && it.id && !seen[it.id]) { seen[it.id] = true; arr.push(it); }
          });
          merged[k] = arr;
        });
      });

      var lTs = (local && local._syncMeta && Number(local._syncMeta.updatedAt)) || 0;
      var rTs = (remote && remote._syncMeta && Number(remote._syncMeta.updatedAt)) || 0;
      var pri = rTs >= lTs ? (remote || {}) : (local || {});
      var sec = rTs >= lTs ? (local || {}) : (remote || {});

      ['faithJournal', 'dayNotes', 'familyPersonNotes', 'exerciseLogs'].forEach(function (k) {
        var days = Object.assign({}, sec[k] || {}, pri[k] || {});
        var out = {};
        Object.keys(days).forEach(function (dId) {
          var sObj = (sec[k] && sec[k][dId]) || {}, pObj = (pri[k] && pri[k][dId]) || {};
          var row = Object.assign({}, sObj, pObj);
          Object.keys(sObj).forEach(function (fk) {
            if ((row[fk] === '' || row[fk] == null) && sObj[fk]) row[fk] = sObj[fk];
          });
          if (k === 'exerciseLogs') row.logged = Boolean(sObj.logged || pObj.logged);
          out[dId] = row;
        });
        merged[k] = out;
      });

      ['exerciseAdvice', 'familyIdea', 'faithQA'].forEach(function (k) {
        merged[k] = Object.assign({}, sec[k] || {}, pri[k] || {});
      });

      var wallById = {}, cutoff = Date.now() - 60 * 86400000;
      [].concat((remote && remote.faithWallEntries) || [], (local && local.faithWallEntries) || []).forEach(function (e) {
        if (!e || !e.id) return;
        var prev = wallById[e.id];
        if (!prev || (Number(e.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) {
          wallById[e.id] = Object.assign({}, prev || {}, e);
        }
      });
      merged.faithWallEntries = Object.keys(wallById).map(function (id) { return wallById[id]; }).filter(function (e) {
        return !e.deleted || (Number(e.updatedAt) || 0) >= cutoff;
      }).sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });

      /* Outermost content-deduplicated union shield for Saved Letters (`savedLetters`) */
      var normL98 = TELC.normAns || function (s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); };
      var lSigMap = {}, lDelSigs = {}, lDelIds = {}, lTomb98 = Date.now() - 45 * 86400000;
      var sigOfL = function (x) {
        var bn = normL98((x && x.text) || '');
        if (!bn) return '';
        return bn.length > 30 ? bn : (((x && x.promptId) ? String(x.promptId) : normL98((x && x.title) || '')) + '::' + bn);
      };
      [].concat((local && local.savedLetters) || [], (remote && remote.savedLetters) || [], (merged && merged.savedLetters) || []).forEach(function (it) {
        if (it && it.deleted) {
          if (it.id) lDelIds[it.id] = it;
          var dSig = sigOfL(it);
          if (dSig) lDelSigs[dSig] = it;
        }
      });
      [].concat((merged && merged.savedLetters) || [], (local && local.savedLetters) || [], (remote && remote.savedLetters) || []).forEach(function (it, idx) {
        if (!it || it.deleted) return;
        var s = sigOfL(it);
        if (!s) return;
        if ((it.id && lDelIds[it.id]) || lDelSigs[s]) return;
        var prev = lSigMap[s];
        if (!prev) {
          var cp = JSON.parse(JSON.stringify(it));
          if (!cp.id) cp.id = 'brf_' + (cp.ts || (Date.now() - idx * 1000));
          lSigMap[s] = cp;
        } else {
          if (!prev.grade && it.grade) prev.grade = JSON.parse(JSON.stringify(it.grade));
          if ((Number(it.updatedAt || it.ts) || 0) > (Number(prev.updatedAt || prev.ts) || 0) && it.grade) {
            prev.grade = JSON.parse(JSON.stringify(it.grade));
          }
        }
      });
      var lFinal = Object.keys(lSigMap).map(function (k) { return lSigMap[k]; });
      Object.keys(lDelIds).forEach(function (did) {
        var dItem = lDelIds[did];
        if (dItem && (Number(dItem.updatedAt) || 0) > lTomb98) lFinal.push(JSON.parse(JSON.stringify(dItem)));
      });
      lFinal.sort(function (a, b) { return (Number(b.updatedAt || b.ts) || 0) - (Number(a.updatedAt || a.ts) || 0); });
      merged.savedLetters = lFinal.slice(0, 80);

      /* Outermost additive union merge for Corrections Vault (`correctionsLog`) & Grade History */
      var normC = TELC.normAns || function (s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); };
      var cSeen = {}, cOut = [];
      [].concat((merged && merged.correctionsLog) || [], (local && local.correctionsLog) || [], (remote && remote.correctionsLog) || []).forEach(function (it) {
        if (!it || it.deleted || (!it.correctedPlain && !it.correctedTagged)) return;
        var sig = normC(it.original || '') + '::' + normC(it.correctedPlain || '');
        if (sig === '::') return;
        if (!cSeen[sig]) {
          var cp = Object.assign({}, it);
          cSeen[sig] = cp;
          cOut.push(cp);
        } else {
          cSeen[sig].repeatCount = Math.max(Number(cSeen[sig].repeatCount) || 1, Number(it.repeatCount) || 1);
          cSeen[sig].mastered = Boolean(cSeen[sig].mastered || it.mastered);
        }
      });
      merged.correctionsLog = cOut;

      /* Outermost additive union merge for AI-Indexed Google Drive Digests & Pinned PDF Pages */
      var lGd = (local && local.driveDigestMap) || {}, rGd = (remote && remote.driveDigestMap) || {}, outGd = {};
      Object.keys(rGd).concat(Object.keys(lGd)).forEach(function (fid) {
        var a = lGd[fid], b = rGd[fid];
        if (a && a.topic && (!b || !b.topic)) outGd[fid] = a;
        else if (b && b.topic && (!a || !a.topic)) outGd[fid] = b;
        else if (a && b && a.topic && b.topic) {
          outGd[fid] = ((Number(b.updatedAt) || 0) > (Number(a.updatedAt) || 0)) ? b : a;
        }
      });
      if (TELC.DriveSync && typeof TELC.DriveSync.reconcileDigestVault === 'function') {
        var localVault = TELC.DriveSync.reconcileDigestVault(false) || {};
        Object.keys(localVault).forEach(function (fid) {
          var v = localVault[fid];
          if (v && v.topic && (!outGd[fid] || (Number(v.updatedAt) || 0) > (Number(outGd[fid].updatedAt) || 0))) {
            outGd[fid] = v;
          }
        });
        if (Object.keys(outGd).length && TELC.DriveSync.persistDigestVault) {
          TELC.DriveSync.persistDigestVault(outGd);
        }
      }
      merged.driveDigestMap = outGd;
      merged.drivePagePins = Object.assign({}, (remote && remote.drivePagePins) || {}, (local && local.drivePagePins) || {});
      merged.bookReadingPins = Object.assign({}, (remote && remote.bookReadingPins) || {}, (local && local.bookReadingPins) || {}, merged.bookReadingPins || {});

      /* Additive timestamp-aware union merge for AI Teacher Directives (`teacherDirectives`) */
      var dirById = {}, dirCutoff = Date.now() - 45 * 86400000;
      [].concat((remote && remote.teacherDirectives) || [], (local && local.teacherDirectives) || []).forEach(function (d) {
        if (!d || !d.id) return;
        var prev = dirById[d.id];
        if (!prev || (Number(d.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) {
          dirById[d.id] = Object.assign({}, prev || {}, d);
        }
      });
      merged.teacherDirectives = Object.keys(dirById).map(function (id) { return dirById[id]; }).filter(function (d) {
        return !d.deleted || (Number(d.updatedAt) || 0) >= dirCutoff;
      });

      var lAd = local && local.v22AiAdaptation, rAd = remote && remote.v22AiAdaptation;
      if (lAd || rAd) {
        merged.v22AiAdaptation = ((rAd && Number(rAd.updatedAt) || 0) > (lAd && Number(lAd.updatedAt) || 0)) ? rAd : (lAd || rAd);
      }
      return merged;
    };
  }
})();
/* __V2470_MP6_PROTECTED_VAULT_KEYS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC.SafeStorage || TELC._v2470VaultShieldDone) return;
  TELC._v2470VaultShieldDone = true;
  var PROTECTED_V2470 = {
    telc_gdrive_vault_oauth_v2470: true,
    telc_ecosystem_vault_cfg_v2470: true,
    telc_behoerdenpost_local_v2470: true
  };
  var origIsProtected = TELC.SafeStorage.isProtectedKey;
  TELC.SafeStorage.isProtectedKey = function (k) {
    if (PROTECTED_V2470[String(k || '')]) return true;
    return typeof origIsProtected === 'function' ? Boolean(origIsProtected(k)) : false;
  };
})();
/* __V2480_MP4_PROTECTED_VAULT_KEYS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC.SafeStorage || TELC._v2480VaultShieldDone) return;
  TELC._v2480VaultShieldDone = true;
  var origIsProtected = TELC.SafeStorage.isProtectedKey;
  TELC.SafeStorage.isProtectedKey = function (k) {
    if (String(k || '') === 'telc_pinned_concierge_bar_v2480') return true;
    return typeof origIsProtected === 'function' ? Boolean(origIsProtected(k)) : false;
  };
})();
/* __V2500_MP7_PROTECTED_LOCAL_KEYS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC.SafeStorage || TELC._v2500VaultShieldDone) return;
  TELC._v2500VaultShieldDone = true;
  var origIsProtected = TELC.SafeStorage.isProtectedKey;
  TELC.SafeStorage.isProtectedKey = function (k) {
    if (String(k || '') === 'telc_merged_dock_pos_v2500') return true;
    return typeof origIsProtected === 'function' ? Boolean(origIsProtected(k)) : false;
  };
})();
