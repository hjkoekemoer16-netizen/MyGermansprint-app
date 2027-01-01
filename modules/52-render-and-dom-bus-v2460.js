/* ============================================================================
   STANDFEST v24.6.0 — MODULE 52: COALESCED rAF RENDER BUS & TIMER-FILTERED
   DOM MUTATION ENGINE
   - Loaded immediately after `02-v17-plugin-bridge.js` so every downstream
     module shares a single coalesced `requestAnimationFrame` post-render pass
     and a single timer-filtered `MutationObserver`.
   - Protects legacy `TELC.renderMain = ...` wrappers via call-depth tracking
     while isolating every post-render subscriber in its own `try / catch`.
   - Shields `document.body` `MutationObserver` callbacks (e.g. Mod 20 & Mod 37)
     from 1-second countdown timer & toast ticks (`0%` idle CPU overhead).
   Strict-CSP • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2460_MP1_RENDER_AND_DOM_BUS__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2460RenderAndDomBusLoaded) return;
  TELC._v2460RenderAndDomBusLoaded = true;

  TELC.metrics = TELC.metrics || {};
  TELC.metrics.renderBusHooks = 0;
  TELC.metrics.renderBusFlushes = 0;
  TELC.metrics.lastAfterRenderMs = 0;
  TELC.metrics.domBusSubscribers = 0;
  TELC.metrics.domBusDispatches = 0;
  TELC.metrics.domBusIgnoredTicks = 0;

  /* ==========================================================================
     1. TIMER-TICK & TOAST NOISE DETECTOR FOR DOM MUTATIONS
     ========================================================================== */

  var IGNORED_TICK_SELECTOR = '#live-timer-readout, #live-timer-bar, #sf-global-hdr-timer, #hdr-exam-countdown, #toast-container, [data-timer-tick]';

  function hasInteractiveAddedNodes(nodeList) {
    if (!nodeList || !nodeList.length) return false;
    for (var i = 0; i < nodeList.length; i++) {
      var nd = nodeList[i];
      if (nd && nd.nodeType === 1) {
        var tag = nd.tagName || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'SECTION' || tag === 'FORM') return true;
        if (nd.querySelector && nd.querySelector('input, textarea, select')) return true;
      }
    }
    return false;
  }

  function isIgnorableTimerOrToastMutation(rec) {
    if (!rec) return true;
    if (hasInteractiveAddedNodes(rec.addedNodes)) return false;
    var tgt = rec.target;
    if (!tgt) return false;
    var el = tgt.nodeType === 1 ? tgt : tgt.parentElement;
    if (!el || typeof el.closest !== 'function') return false;
    return Boolean(el.closest(IGNORED_TICK_SELECTOR));
  }

  /* Shield global body/root `MutationObserver` instances (Mod 20, Mod 37) from 1Hz timer ticks */
  if (window.MutationObserver && !window.MutationObserver._v2460TickShielded) {
    var RawMO = window.MutationObserver;
    var ShieldedMO = function (callback) {
      var state = { filterBodyTicks: false };
      var inner = new RawMO(function (records, obsInstance) {
        if (!state.filterBodyTicks || !records || !records.length) {
          callback(records, obsInstance);
          return;
        }
        var meaningful = [];
        for (var i = 0; i < records.length; i++) {
          if (!isIgnorableTimerOrToastMutation(records[i])) {
            meaningful.push(records[i]);
          }
        }
        if (!meaningful.length) {
          TELC.metrics.domBusIgnoredTicks++;
          return;
        }
        callback(meaningful, obsInstance);
      });
      var origObserve = inner.observe;
      inner.observe = function (target, opts) {
        if (opts && opts.subtree && (target === document.body || target === document.documentElement)) {
          state.filterBodyTicks = true;
        }
        return origObserve.call(inner, target, opts);
      };
      return inner;
    };
    ShieldedMO.prototype = RawMO.prototype;
    ShieldedMO._v2460TickShielded = true;
    window.MutationObserver = ShieldedMO;
  }

  /* ==========================================================================
     2. COALESCED `requestAnimationFrame` POST-RENDER BUS
     ========================================================================== */

  var _mainHooks = {};   /* id -> { id, prio, fn } */
  var _studyHooks = {};  /* id -> { id, prio, fn } */
  var _sortedMain = [];
  var _sortedStudy = [];
  var _pendingMainRaf = 0;
  var _pendingStudyRaf = 0;
  var _mainDepth = 0;
  var _studyDepth = 0;

  function rebuildSorted(mapObj) {
    return Object.keys(mapObj)
      .map(function (k) { return mapObj[k]; })
      .sort(function (a, b) { return a.prio - b.prio; });
  }

  function registerHook(mapObj, isStudy, id, prioOrFn, maybeFn) {
    var cleanId = String(id || ('hook_' + Object.keys(mapObj).length));
    var fn = typeof prioOrFn === 'function' ? prioOrFn : maybeFn;
    var prio = typeof prioOrFn === 'number' ? prioOrFn : 50;
    if (typeof fn !== 'function') return;
    mapObj[cleanId] = { id: cleanId, prio: prio, fn: fn };
    if (isStudy) _sortedStudy = rebuildSorted(_studyHooks);
    else _sortedMain = rebuildSorted(_mainHooks);
    TELC.metrics.renderBusHooks = Object.keys(_mainHooks).length + Object.keys(_studyHooks).length;
  }

  function runHookList(list, label) {
    var t0 = window.performance && performance.now ? performance.now() : Date.now();
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      try {
        item.fn();
      } catch (err) {
        if (window.console && console.warn) {
          console.warn('[Standfest RenderBus:' + label + ':' + item.id + ']', err);
        }
      }
    }
    var dt = (window.performance && performance.now ? performance.now() : Date.now()) - t0;
    TELC.metrics.lastAfterRenderMs = +dt.toFixed(2);
    TELC.metrics.renderBusFlushes++;
  }

  function scheduleMainAfterRender() {
    if (_pendingMainRaf) return;
    var sched = window.requestAnimationFrame || function (cb) { return window.setTimeout(cb, 16); };
    _pendingMainRaf = sched(function () {
      _pendingMainRaf = 0;
      runHookList(_sortedMain, 'main');
    });
  }

  function scheduleStudyAfterRender() {
    if (_pendingStudyRaf) return;
    var sched = window.requestAnimationFrame || function (cb) { return window.setTimeout(cb, 16); };
    _pendingStudyRaf = sched(function () {
      _pendingStudyRaf = 0;
      runHookList(_sortedStudy, 'study');
    });
  }

  TELC.onAfterRender = function (id, prioOrFn, maybeFn) {
    registerHook(_mainHooks, false, id, prioOrFn, maybeFn);
  };

  TELC.onAfterStudyRender = function (id, prioOrFn, maybeFn) {
    registerHook(_studyHooks, true, id, prioOrFn, maybeFn);
  };

  TELC.flushAfterRenderNow = function () {
    if (_pendingMainRaf && window.cancelAnimationFrame) window.cancelAnimationFrame(_pendingMainRaf);
    _pendingMainRaf = 0;
    runHookList(_sortedMain, 'main');
  };

  /* Install stack-depth-aware property traps on `TELC.renderMain` & `TELC.renderStudyStage`
     so nested legacy wrappers execute normally and trigger ONE coalesced rAF flush at depth 0 */
  function installDepthTrackedProperty(propName, isStudy) {
    var currentFn = typeof TELC[propName] === 'function' ? TELC[propName] : null;

    function wrapAssigned(nextFn) {
      if (typeof nextFn !== 'function') return currentFn;
      if (nextFn._v2460DepthWrapped) return nextFn;
      var wrapped = function () {
        if (isStudy) _studyDepth++;
        else _mainDepth++;
        try {
          return nextFn.apply(this, arguments);
        } finally {
          if (isStudy) {
            _studyDepth = Math.max(0, _studyDepth - 1);
            if (_studyDepth === 0) scheduleStudyAfterRender();
          } else {
            _mainDepth = Math.max(0, _mainDepth - 1);
            if (_mainDepth === 0) scheduleMainAfterRender();
          }
        }
      };
      /* Copy custom guard properties (e.g. `_v2444Hist`, `_v2434Hooked`) onto wrapper */
      Object.keys(nextFn).forEach(function (k) {
        wrapped[k] = nextFn[k];
      });
      wrapped._v2460DepthWrapped = true;
      return wrapped;
    }

    if (currentFn) currentFn = wrapAssigned(currentFn);

    try {
      Object.defineProperty(TELC, propName, {
        configurable: true,
        enumerable: true,
        get: function () {
          return currentFn;
        },
        set: function (fn) {
          if (typeof fn === 'function') {
            currentFn = wrapAssigned(fn);
          }
        }
      });
    } catch (e) {}
  }

  installDepthTrackedProperty('renderMain', false);
  installDepthTrackedProperty('renderStudyStage', true);

  /* ==========================================================================
     3. SHARED DEBOUNCED `TELC.onDomMutated` KERNEL OBSERVER
     ========================================================================== */

  var _domSubs = {}; /* id -> { id, filterFn, handler } */
  var _sharedObserverStarted = false;
  var _domDebounceTimer = 0;
  var _queuedRecords = [];

  function ensureSharedBodyObserver() {
    if (_sharedObserverStarted || !window.MutationObserver || !document.body) return;
    _sharedObserverStarted = true;
    var obs = new window.MutationObserver(function (records) {
      if (!records || !records.length) return;
      for (var i = 0; i < records.length; i++) {
        _queuedRecords.push(records[i]);
      }
      if (_domDebounceTimer) clearTimeout(_domDebounceTimer);
      _domDebounceTimer = setTimeout(function () {
        _domDebounceTimer = 0;
        var batch = _queuedRecords.splice(0, _queuedRecords.length);
        if (!batch.length) return;
        TELC.metrics.domBusDispatches++;
        var keys = Object.keys(_domSubs);
        for (var k = 0; k < keys.length; k++) {
          var sub = _domSubs[keys[k]];
          if (!sub) continue;
          try {
            if (!sub.filterFn || sub.filterFn(batch)) {
              sub.handler(batch);
            }
          } catch (err) {
            if (window.console && console.warn) {
              console.warn('[Standfest DomBus:' + sub.id + ']', err);
            }
          }
        }
      }, 52);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  TELC.onDomMutated = function (id, filterOrHandler, maybeHandler) {
    var cleanId = String(id || ('dom_' + Object.keys(_domSubs).length));
    var hasFilter = typeof maybeHandler === 'function';
    var handler = hasFilter ? maybeHandler : filterOrHandler;
    var filterFn = hasFilter && typeof filterOrHandler === 'function' ? filterOrHandler : null;
    if (typeof handler !== 'function') return;
    _domSubs[cleanId] = { id: cleanId, filterFn: filterFn, handler: handler };
    TELC.metrics.domBusSubscribers = Object.keys(_domSubs).length;
    if (document.body) ensureSharedBodyObserver();
    else document.addEventListener('DOMContentLoaded', ensureSharedBodyObserver, { once: true });
  };

  TELC.RenderBus = {
    getStats: function () {
      return {
        renderHooks: Object.keys(_mainHooks).length + Object.keys(_studyHooks).length,
        renderFlushes: TELC.metrics.renderBusFlushes || 0,
        lastAfterRenderMs: TELC.metrics.lastAfterRenderMs || 0,
        domSubscribers: Object.keys(_domSubs).length,
        domDispatches: TELC.metrics.domBusDispatches || 0,
        ignoredTimerTicks: TELC.metrics.domBusIgnoredTicks || 0
      };
    }
  };
})();
