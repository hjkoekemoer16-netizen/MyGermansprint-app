/* =====================================================================
   MODULE 98: v17 STORAGE QUOTA GUARD, LEGACY SCRUBBER & PLUGIN SYNC MERGE
   (Scrubs legacy raw HTML from history, monitors GitHub 1 MB & browser 5 MB
    storage limits, prefetches active exam timer packs, and auto-merges plugins)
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

  /* 3. Measure Cloud Sync JSON size (vs 900 KB safe GitHub API ceiling) & Browser localStorage (vs 5 MB) */
  TELC.getStorageHealth = function () {
    var syncBytes = 0, lsBytes = 0;
    try {
      var clean = JSON.parse(JSON.stringify(TELC.state || {}));
      clean.geminiKey = '';
      syncBytes = new TextEncoder().encode(JSON.stringify(clean)).length;
    } catch (e) {}
    try {
      if (window.localStorage) {
        for (var i = 0; i < window.localStorage.length; i++) {
          var k = window.localStorage.key(i) || '';
          var v = window.localStorage.getItem(k) || '';
          lsBytes += (k.length + v.length) * 2;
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
      lsMaxKb: 5000,
      lsPct: Math.min(100, Math.round((lsKb / 5000) * 100))
    };
  };

  function renderStorageMeterCard() {
    var h = TELC.getStorageHealth();
    var warn = h.syncKb >= 750 || h.lsKb >= 4000;
    return '<div class="cd !p-3 ' + (warn ? '!border-amber-400 bg-amber-50/40' : '!border-indigo-200 bg-indigo-50/30') + ' space-y-2 text-xs mt-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<span class="font-extrabold text-slate-900">📊 v17 Storage &amp; GitHub Cloud Sync Health</span>' +
        '<span class="tg ' + (warn ? 'bg-amber-200 text-amber-950' : 'bg-emerald-100 text-emerald-900') + '">' +
          (warn ? '⚠️ Approaching Quota — Export Old AI Exams' : '✓ Healthy &amp; Fast') + '</span>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
        '<div class="sc !p-2 space-y-1">' +
          '<div class="flex justify-between font-bold text-[11px]"><span>☁️ Cloud Sync Payload (telc-state.json)</span><span>' + h.syncKb + ' / ' + h.syncMaxKb + ' KB (' + h.syncPct + '%)</span></div>' +
          '<div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden"><div class="' + (h.syncPct > 80 ? 'bg-amber-500' : 'bg-indigo-600') + ' h-full" style="width:' + h.syncPct + '%"></div></div>' +
        '</div>' +
        '<div class="sc !p-2 space-y-1">' +
          '<div class="flex justify-between font-bold text-[11px]"><span>💾 Browser localStorage Total</span><span>' + h.lsKb + ' / ' + h.lsMaxKb + ' KB (' + h.lsPct + '%)</span></div>' +
          '<div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden"><div class="' + (h.lsPct > 80 ? 'bg-amber-500' : 'bg-emerald-600') + ' h-full" style="width:' + h.lsPct + '%"></div></div>' +
        '</div>' +
      '</div>' +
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

  /* 4. Auto-Merge Future v17 Expansion Module Keys in Cloud Sync */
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
      return merged;
    };
  }
})();
