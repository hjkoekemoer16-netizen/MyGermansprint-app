/* =====================================================================
   STANDFEST v24.2 DOMAIN MODULE: FAITH 3-SPACE DEVOTIONAL & SIDEBAR
   (Split cleanly from 03-app-views.js • 1 top-level unit(s))
   ===================================================================== */
/* __V2411_PHONE_TOPHDR_HEIGHT_SYNC__ */
(function initV2411PhoneStickyTopHdrSync() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  function syncPhoneTopHdrHeight() {
    if (document.documentElement.getAttribute('data-device') !== 'phone') return;
    var bar = document.querySelector(
      /* __V2412_SET_PH_HDR_SYNC__ */ '#v240-cmd-ph-hdr, #v240-faith-hdr, #v2381-study-pulse-bar, #v240-ex-hdr, #v240-fam-hdr, #v239-hoth-hdr, #v240-trips-hdr, #v2412-set-ph-hdr'
    );
    if (bar && bar.offsetHeight > 0) {
      document.documentElement.style.setProperty('--sf-phone-tophdr-h', bar.offsetHeight + 'px');
    }
  }

  /* __V2500_MP2_BUS_03B__ */
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2500-03b-hdr-sync', 22, syncPhoneTopHdrHeight);
    if (typeof TELC.onAfterStudyRender === 'function') {
      TELC.onAfterStudyRender('v2500-03b-hdr-sync-study', 22, syncPhoneTopHdrHeight);
    }
  }

  window.addEventListener('resize', syncPhoneTopHdrHeight, { passive: true });
  document.addEventListener('click', function () {
    requestAnimationFrame(syncPhoneTopHdrHeight);
  });

  syncPhoneTopHdrHeight();
  setTimeout(syncPhoneTopHdrHeight, 80);
})();
