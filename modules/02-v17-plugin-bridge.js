/* =====================================================================
   MODULE 02: v17 LAZY PACK LOADER & AUTO-DISCOVERY PLUGIN BRIDGE
   (On-demand ./packs/*.pack.js loading, RAM release after parse, and
    plug-and-play registration for future modules in Study Hub, Ctrl+K & Sync)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  window.TELC_PACKS = window.TELC_PACKS || {};
  TELC.packManifest = {"cefr-mock-exams": 248.4, "core": 27.2, "grammar-vocab": 12.5, "sentences": 20.5, "teacher-curriculum": 75.1, "verbs": 20.7, "visual-maps-120": 62.4};
  TELC.pluginCatalog = TELC.pluginCatalog || {};

  var BUILTIN_PLUGIN_PACKS = {
    grammar: ['grammar-vocab'],
    vocab: ['grammar-vocab'],
    verbs: ['verbs'],
    sentbuilder: ['sentences'],
    vgm: ['visual-maps-120'],
    mockexams: ['cefr-mock-exams']
  };

  var inflightPacks = {};
  var failedPacks = {};

  TELC.registerPack = function (id, raw) {
    window.TELC_PACKS[id] = raw;
  };

  function hasPackReady(id) {
    return Boolean(
      Object.prototype.hasOwnProperty.call(TELC.cache, id) ||
      Object.prototype.hasOwnProperty.call(window.TELC_PACKS, id) ||
      document.querySelector('script[data-pack="' + id + '"]')
    );
  }

  /* Upgrade TELC.loadPack to read external .pack.js payloads & free raw strings after parse */
  var origLoadPack = TELC.loadPack;
  TELC.loadPack = function (id, parserFn) {
    if (Object.prototype.hasOwnProperty.call(TELC.cache, id)) return TELC.cache[id];
    if (Object.prototype.hasOwnProperty.call(window.TELC_PACKS, id)) {
      var t0 = performance.now();
      var raw = window.TELC_PACKS[id];
      var text = typeof raw === 'string' ? raw.trim() : raw;
      TELC.cache[id] = parserFn ? parserFn(text) : text;
      delete window.TELC_PACKS[id]; /* Release unparsed raw string from mobile RAM */
      TELC.metrics.packsLoaded[id] = +(performance.now() - t0).toFixed(2);
      return TELC.cache[id];
    }
    return origLoadPack.call(TELC, id, parserFn);
  };

  /* Dynamic on-demand <script src="./packs/<id>.pack.js"> loader (works on HTTPS, localhost & file://) */
  TELC.ensurePacks = function (packIds, onReady) {
    var list = (Array.isArray(packIds) ? packIds : []).filter(function (p) {
      return p && !hasPackReady(p);
    });
    if (!list.length) {
      if (onReady) onReady(true);
      return true;
    }
    var remaining = list.length;
    var allOk = true;
    function oneDone(ok) {
      if (!ok) allOk = false;
      remaining--;
      if (remaining <= 0 && onReady) onReady(allOk);
    }
    list.forEach(function (pid) {
      delete failedPacks[pid];
      if (inflightPacks[pid]) {
        inflightPacks[pid].push(oneDone);
        return;
      }
      inflightPacks[pid] = [oneDone];
      var s = document.createElement('script');
      s.src = './packs/' + encodeURIComponent(pid) + '.pack.js';
      s.async = true;
      s.setAttribute('data-loaded-pack', pid);
      s.onload = function () {
        var cbs = inflightPacks[pid] || [];
        delete inflightPacks[pid];
        cbs.forEach(function (fn) { fn(true); });
      };
      s.onerror = function () {
        failedPacks[pid] = true;
        var cbs = inflightPacks[pid] || [];
        delete inflightPacks[pid];
        cbs.forEach(function (fn) { fn(false); });
      };
      document.head.appendChild(s);
    });
    return false;
  };

  /* Upgrade TELC.definePlugin for lazy pack loading + zero-config auto-discovery */
  var origDefinePlugin = TELC.definePlugin;
  TELC.definePlugin = function (id, meta) {
    meta = meta || {};
    if (meta.defaults && typeof meta.defaults === 'object') {
      TELC.registerDefaults(meta.defaults);
    }
    var reqPacks = Array.isArray(meta.packs)
      ? meta.packs
      : (meta.pack ? [meta.pack] : (BUILTIN_PLUGIN_PACKS[id] || []));

    TELC.pluginCatalog[id] = {
      id: id,
      label: meta.label || id,
      group: meta.group || '🧩 Expansion Modules',
      keywords: meta.keywords || '',
      packs: reqPacks,
      sync: meta.sync || null
    };

    origDefinePlugin.call(TELC, id, meta);

    if (reqPacks.length && TELC.studyModules[id]) {
      var origRender = TELC.studyModules[id].render;
      TELC.studyModules[id].render = function () {
        var missing = reqPacks.filter(function (p) { return !hasPackReady(p); });
        if (!missing.length) return origRender();

        var hasFailed = missing.some(function (p) { return failedPacks[p]; });
        if (hasFailed) {
          return '<div class="cd text-center py-8 space-y-2.5">' +
            '<div class="text-xs font-extrabold text-rose-700">⚠️ Could not load data pack (' + TELC.kit.esc(missing.join(', ')) + ')</div>' +
            '<button type="button" data-act="v17-retry-pack" data-sub="' + TELC.kit.esc(id) + '" class="bp">🔄 Retry Loading Pack</button></div>';
        }

        TELC.ensurePacks(missing, function () {
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          else if (TELC.renderMain) TELC.renderMain();
        });
        return '<div class="cd text-center py-8 space-y-2">' +
          '<div class="text-xs font-extrabold text-indigo-700">⚡ Loading ' + TELC.kit.esc(meta.label || id) + ' pack…</div>' +
          '<div class="text-[11px] text-slate-500">Waking inert data pack from disk cache</div></div>';
      };
    }
  };

  TELC.registerActions({
    'v17-retry-pack': function () {
      failedPacks = {};
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      else TELC.renderMain();
    }
  });
})();
