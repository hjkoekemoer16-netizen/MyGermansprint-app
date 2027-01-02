/* =====================================================================
   MODULE 99 (v24.3.1): BOOT SCHEDULER & DAILY COMMAND LANDING
   - Cold start / page refresh always opens in Daily Command synced to Today
     (unless launched with an explicit deep-link query/hash like ?tab= or ?sfDoneBlock=)
   ===================================================================== */
(function () {
  'use strict';
  if ('serviceWorker' in navigator && navigator.serviceWorker.addEventListener) {
    navigator.serviceWorker.addEventListener('message', function (ev) {
      var d = ev && ev.data;
      if (d && d.type === 'APP_UPDATED' && window.TELC && typeof window.TELC.showToast === 'function') {
        window.TELC.showToast('Update Ready', 'A newer version was cached in the background — refresh anytime to apply.', false);
      } else if (d && d.type === 'NAV_TAB' && d.tab && window.TELC && window.TELC.state) {
        window.TELC.state.activeTab = d.tab;
        window.TELC.state.lastPrimaryTab = d.tab;
        if (typeof window.TELC.renderMain === 'function') window.TELC.renderMain();
      }
    });
  }
  var runBoot = function () {
    var TELC = window.TELC;
    if (!TELC || TELC._isClosingOAuthPopupV2503) return;
    var q = String((window.location && window.location.search) || '');
    var h = String((window.location && window.location.hash) || '');
    var hasDeepLink = /[?&](?:tab|sub|sfTab)=/.test(q) || /^#tab=/.test(h);
    /* __V2503_PRESERVE_TAB_ON_DRIVE_VAULT_OAUTH_RETURN__ */
    if (TELC._returnToDriveVaultV2503 && TELC.state) {
      TELC.state.activeTab = 'study';
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.studySubTab = 'shelfvault';
      TELC.state.studyActivePathV2500 = 'roadmap';
      TELC.state.studyHubOverviewOpenV2500 = false;
    } else if (!hasDeepLink && TELC.state) {
      /* Do not interrupt an actively running strictly-timed Mock Exam across accidental reload */
      var inLiveMock = Boolean(TELC.state.mockExamRun && !TELC.state.mockExamRun.finished && TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'mockexams');
      if (!inLiveMock) {
        TELC.state.activeTab = 'command';
        TELC.state.lastPrimaryTab = 'command';
      }
    }
    if (typeof TELC.syncToTodayOnOpen === 'function') {
      try { TELC.syncToTodayOnOpen(false); } catch (e) {}
    }
    if (typeof TELC.renderMain === 'function') {
      TELC.renderMain();
    }
  };
  if (window.requestAnimationFrame) window.requestAnimationFrame(runBoot);
  else runBoot();
})();
