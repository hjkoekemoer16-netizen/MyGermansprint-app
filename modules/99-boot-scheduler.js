(function () {
    'use strict';
    if ('serviceWorker' in navigator && navigator.serviceWorker.addEventListener) {
      navigator.serviceWorker.addEventListener('message', function (ev) {
        if (ev.data && ev.data.type === 'APP_UPDATED' && window.TELC && typeof window.TELC.showToast === 'function') {
          window.TELC.showToast('Update Ready', 'A newer version was cached in the background — refresh anytime to apply.', false);
        }
      });
    }
    var runBoot = function () {
      if (window.TELC && typeof window.TELC.renderMain === 'function') {
        window.TELC.renderMain();
      }
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(runBoot);
    else runBoot();
  })();
