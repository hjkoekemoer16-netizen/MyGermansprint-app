(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;

    TELC.metrics.lastRenderMs = 0;
    TELC.metrics.coalescedRenders = 0;

    /* 1. Coalesce TELC.renderMain() so multiple callers in one tick run once */
    var rawRenderMain = TELC.renderMain;
    var rafPending = false;
    var dirtyRender = false;

    function executeCoalescedRender() {
      rafPending = false;
      if (!dirtyRender) return;
      dirtyRender = false;
      var t0 = performance.now();
      try { rawRenderMain(); } catch (err) { console.warn('[v13] renderMain:', err); }
      TELC.metrics.lastRenderMs = +(performance.now() - t0).toFixed(2);
      TELC.metrics.coalescedRenders++;

      /* Surface lastRenderMs badge inside Settings -> Backup & Telemetry */
      var telBadge = document.querySelector('#app-main .tg.bg-emerald-100.text-emerald-900');
      if (telBadge && telBadge.textContent && telBadge.textContent.indexOf('Boot:') !== -1 && telBadge.textContent.indexOf('Render:') === -1) {
        telBadge.textContent = telBadge.textContent + ' • Render: ' + TELC.metrics.lastRenderMs + 'ms';
      }
    }

    TELC.renderMain = function () {
      dirtyRender = true;
      if (rafPending) return;
      rafPending = true;
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(executeCoalescedRender);
      } else {
        setTimeout(executeCoalescedRender, 0);
      }
    };

    /* 2. Add 9s AbortController timeout to GitHub Sync requests so stalled mobile networks never hang */
    if (window.AbortController && window.fetch) {
      var prevFetch = window.fetch.bind(window);
      window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.indexOf('api.github.com/') === -1) {
          return prevFetch(input, init);
        }
        var ctrl = new AbortController();
        var opts = Object.assign({}, init || {}, { signal: ctrl.signal });
        var timer = setTimeout(function () {
          try { ctrl.abort(); } catch (e) {}
        }, 9000);
        return prevFetch(input, opts).finally(function () {
          clearTimeout(timer);
        });
      };
    }
  
  /* v21.9.1 Boot & Sync Fix: Call rawRenderMain() directly and synchronously.
     (Never call executeCoalescedRender() directly because its internal RAF-queue
      flag returns early at boot without running 03-app-views.js!) */
  if (typeof rawRenderMain === 'function') {
    var _v219InRender = false;
    TELC.renderMain = function () {
      if (_v219InRender) return;
      _v219InRender = true;
      var t0 = performance.now();
      try {
        rawRenderMain();
      } catch (err) {
        console.warn('[v21.9.1] renderMain:', err);
      } finally {
        _v219InRender = false;
      }
      if (TELC.metrics) {
        TELC.metrics.lastRenderMs = +(performance.now() - t0).toFixed(2);
      }
    };
  }

})();
