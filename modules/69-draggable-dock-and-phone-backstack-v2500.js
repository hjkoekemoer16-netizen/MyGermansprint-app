/* ============================================================================
   STANDFEST v25.0.0 — MODULE 69: VERTICALLY DRAGGABLE MERGED
   `[⋮⋮ 🇩🇪⇄🇬🇧 | 💡]` EDGE DOCK, NATIVE ANDROID SWIPE-BACK (`popstate` +
   LEFT-BEZEL GESTURE) & UNIVERSAL TOP-LEFT `<- BACK` / TOP-RIGHT `x` UX
   - [Issue 9] Merges Floating Translator (`46-`) and Geistesblitz (`30-`) into
     one smooth vertically draggable & left/right snappable edge pill, with
     1-tap cross-switching inside both open drawers.
   - [Issue 11] Prevents Android hardware/swipe Back from exiting Standfest by
     routing `popstate` (and left-bezel touch swipes) cleanly through:
       Modals/Lightbox -> Slide-Out Drawers/Popovers -> Study Sub-Tool ->
       Settings/Secondary Pillar Tabs -> Daily Command (2s double-back exit).
   - Pins `#sf25-phone-top-back` consistently in the Top-Left of the 46px mobile
     header whenever deeper than Daily Command root, and normalizes `×` Close
     buttons consistently in the Top-Right corner.
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2500_MP6_DRAGGABLE_DOCK_AND_ANDROID_BACKSTACK__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2500DockAndBackStackLoaded) return;
  TELC._v2500DockAndBackStackLoaded = true;

  var DOCK_LS_KEY = 'telc_merged_dock_pos_v2500'; /* Protected local UI preference */

  function isPhoneView() {
    return TELC.isPhone ? Boolean(TELC.isPhone()) : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function toast(title, msg) {
    if (typeof TELC.showToast === 'function') {
      TELC.showToast(title, msg || '', false);
    }
  }

  /* ------------------------------------------------------------------------
     1. [ISSUE 9] VERTICALLY DRAGGABLE & MERGED `[⋮⋮ 🇩🇪⇄🇬🇧 | 💡]` EDGE DOCK
     ------------------------------------------------------------------------ */
  function loadDockPrefs() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(DOCK_LS_KEY) : null;
      var obj = raw ? JSON.parse(raw) : null;
      if (obj && typeof obj === 'object') {
        return {
          side: obj.side === 'left' ? 'left' : 'right',
          topPct: Math.max(12, Math.min(86, Number(obj.topPct) || 64))
        };
      }
    } catch (e) {}
    return { side: 'right', topPct: 64 };
  }

  function saveDockPrefs() {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(DOCK_LS_KEY, JSON.stringify(dockPrefs));
      }
    } catch (e) {}
  }

  var dockPrefs = loadDockPrefs();
  var dragState = {
    active: false,
    moved: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    suppressClickUntil: 0
  };

  function applyDockGeometry(dockEl) {
    if (!dockEl) return;
    dockEl.setAttribute('data-side', dockPrefs.side);
    dockEl.style.top = dockPrefs.topPct + '%';
    if (dockPrefs.side === 'left') {
      dockEl.style.left = '0px';
      dockEl.style.right = 'auto';
    } else {
      dockEl.style.right = '0px';
      dockEl.style.left = 'auto';
    }
    /* Keep Geistesblitz drawer slide-out side & Translator popover side aligned with dock! */
    document.documentElement.setAttribute('data-sf25-dock-side', dockPrefs.side);
    if (TELC.state && TELC.state.geistesblitzSide !== dockPrefs.side) {
      TELC.state.geistesblitzSide = dockPrefs.side;
    }
  }

  function openTranslateFromDock() {
    /* Close Geistesblitz if open so drawers never stack */
    var gbOv = document.getElementById('v234-gb-overlay');
    if (gbOv && !gbOv.classList.contains('hidden')) {
      if (TELC.actions && typeof TELC.actions['gb-close'] === 'function') {
        TELC.actions['gb-close']();
      } else {
        gbOv.classList.add('hidden');
      }
    }
    if (TELC.UnifiedFloatingTools && typeof TELC.UnifiedFloatingTools.openTranslator === 'function') {
      TELC.UnifiedFloatingTools.openTranslator();
      setTimeout(injectCrossSwitchTabsInDrawers, 20);
    }
  }

  function openGeistesblitzFromDock() {
    /* Close Translator popover if open */
    if (TELC.UnifiedFloatingTools && typeof TELC.UnifiedFloatingTools.close === 'function') {
      TELC.UnifiedFloatingTools.close();
    }
    if (TELC.state) TELC.state.geistesblitzSide = dockPrefs.side;
    var gbOv = document.getElementById('v234-gb-overlay');
    var alreadyOpen = Boolean(gbOv && !gbOv.classList.contains('hidden'));
    if (!alreadyOpen && TELC.actions && typeof TELC.actions['gb-toggle'] === 'function') {
      TELC.actions['gb-toggle']();
    } else if (alreadyOpen && TELC.actions && typeof TELC.actions['gb-close'] === 'function') {
      TELC.actions['gb-close']();
    }
    setTimeout(injectCrossSwitchTabsInDrawers, 25);
  }

  function ensureMergedEdgeDock() {
    if (!document.body) return null;
    var dock = document.getElementById('sf25-merged-edge-dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'sf25-merged-edge-dock';
      dock.className = 'sf25-merged-dock no-print';
      dock.setAttribute('role', 'toolbar');
      dock.setAttribute('aria-label', 'Draggable Translator and Geistesblitz Dock');
      dock.innerHTML =
        '<span class="sf25-dock-grip" title="Drag Up / Down or Across to Left / Right Edge" aria-hidden="true">⋮⋮</span>' +
        '<button type="button" data-sf25-dock-act="translate" class="sf25-dock-btn" title="EN ⇄ DE Translator (Alt+T)">🇩🇪⇄🇬🇧</button>' +
        '<span class="sf25-dock-sep" aria-hidden="true"></span>' +
        '<button type="button" data-sf25-dock-act="geistesblitz" class="sf25-dock-btn" title="Geistesblitz Idea &amp; Memory Vault (Ctrl+I)">' +
          '<span>💡</span><span id="sf25-dock-gb-badge" class="sf25-dock-badge hidden"></span>' +
        '</button>';

      dock.addEventListener('pointerdown', function (ev) {
        if (ev.button && ev.button !== 0) return;
        dragState.active = true;
        dragState.moved = false;
        dragState.pointerId = ev.pointerId;
        dragState.startX = ev.clientX;
        dragState.startY = ev.clientY;
        if (dock.setPointerCapture) {
          try { dock.setPointerCapture(ev.pointerId); } catch (e) {}
        }
      });

      dock.addEventListener('pointermove', function (ev) {
        if (!dragState.active) return;
        var dx = ev.clientX - dragState.startX;
        var dy = ev.clientY - dragState.startY;
        if (!dragState.moved && Math.hypot(dx, dy) > 6) {
          dragState.moved = true;
          dock.classList.add('is-dragging');
        }
        if (!dragState.moved) return;

        var vh = Math.max(360, window.innerHeight || document.documentElement.clientHeight || 760);
        var vw = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 390);
        var minTopPx = 68;
        var maxTopPx = vh - (isPhoneView() ? 78 : 54);
        var clampedY = Math.max(minTopPx, Math.min(maxTopPx, ev.clientY));
        dockPrefs.topPct = +((clampedY / vh) * 100).toFixed(1);
        dockPrefs.side = ev.clientX < (vw / 2) ? 'left' : 'right';
        applyDockGeometry(dock);
      });

      var finishDrag = function (ev) {
        if (!dragState.active) return;
        if (dock.releasePointerCapture && dragState.pointerId != null) {
          try { dock.releasePointerCapture(dragState.pointerId); } catch (e) {}
        }
        var wasMoved = dragState.moved;
        dragState.active = false;
        dragState.moved = false;
        dragState.pointerId = null;
        dock.classList.remove('is-dragging');
        if (wasMoved) {
          dragState.suppressClickUntil = Date.now() + 240;
          saveDockPrefs();
          applyDockGeometry(dock);
        }
      };

      dock.addEventListener('pointerup', finishDrag);
      dock.addEventListener('pointercancel', finishDrag);
      document.body.appendChild(dock);
    }

    /* Hide dock only inside Settings so Settings forms stay 100% unobstructed */
    var inSettings = Boolean(TELC.state && TELC.state.activeTab === 'settings');
    dock.style.display = inSettings ? 'none' : '';
    applyDockGeometry(dock);

    /* Update active Geistesblitz spark count dot */
    var badge = document.getElementById('sf25-dock-gb-badge');
    if (badge && TELC.state) {
      var openIdeas = (TELC.state.geistesblitzIdeas || []).filter(function (x) { return x && !x.deleted && !x.done; }).length;
      if (openIdeas > 0) {
        badge.textContent = openIdeas > 9 ? '9+' : String(openIdeas);
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }
    return dock;
  }

  /* Inject 1-tap Cross-Switch (`[🇩🇪⇄🇬🇧 Translate | 💡 Geistesblitz]`) + Top-Right `×` in both drawers */
  function injectCrossSwitchTabsInDrawers() {
    /* A. Translator Popover (`#sf-study-trans-pop`) */
    var trPop = document.getElementById('sf-study-trans-pop');
    if (trPop) {
      var closeTr = trPop.querySelector('[data-act="sf46-close"]');
      if (closeTr) closeTr.className = 'sf25-top-right-x';
      var pillBox = trPop.querySelector('.bg-slate-800.p-0\\.5');
      if (pillBox && !pillBox.querySelector('[data-sf25-switch="geistesblitz"]')) {
        var gbBtn = document.createElement('button');
        gbBtn.type = 'button';
        gbBtn.setAttribute('data-sf25-switch', 'geistesblitz');
        gbBtn.className = 'px-2.5 py-1 rounded-lg text-[11px] font-extrabold text-amber-300 hover:text-white transition';
        gbBtn.textContent = '💡 Geistesblitz';
        pillBox.appendChild(gbBtn);
      }
    }

    /* B. Geistesblitz Drawer (`#v234-gb-head`) */
    var gbHead = document.getElementById('v234-gb-head');
    if (gbHead) {
      var closeGb = gbHead.querySelector('[data-act="gb-close"]');
      if (closeGb) {
        closeGb.className = 'sf25-top-right-x';
        closeGb.innerHTML = '&times;';
        if (!gbHead.querySelector('[data-sf25-switch="translate"]')) {
          var trBtn = document.createElement('button');
          trBtn.type = 'button';
          trBtn.setAttribute('data-sf25-switch', 'translate');
          trBtn.className = 'px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-extrabold shrink-0';
          trBtn.textContent = '🇩🇪⇄🇬🇧 Translate';
          closeGb.parentNode.insertBefore(trBtn, closeGb);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. [ISSUE 11] TOP-RIGHT `×` NORMALIZER, TOP-LEFT `<- BACK` & ANDROID BACKSTACK
     ------------------------------------------------------------------------ */
  function normalizeOverlayCloseButtons() {
    injectCrossSwitchTabsInDrawers();

    /* Normalize Command Palette `Esc` button to crisp Top-Right `×` */
    var palClose = document.querySelector('#v15-palette-modal [data-act="v15-close-palette"]');
    if (palClose && palClose.getAttribute('data-sf25-x') !== '1') {
      palClose.setAttribute('data-sf25-x', '1');
      palClose.className = 'sf25-top-right-x !bg-slate-100 !text-slate-800 hover:!bg-rose-600 hover:!text-white';
      palClose.title = 'Close (Esc)';
      palClose.innerHTML = '&times;';
    }

    /* Normalize Phone Slide-Out Drawer Close buttons */
    var phCloses = document.querySelectorAll('.v2381-ph-drawer-panel [data-act*="close-drawer"]');
    Array.prototype.forEach.call(phCloses, function (btn) {
      btn.className = 'sf25-top-right-x';
      btn.innerHTML = '&times;';
    });
  }

  function isElementVisibleModal(el) {
    if (!el || el.classList.contains('hidden')) return false;
    if (el.style && el.style.display === 'none') return false;
    return true;
  }

  /* Strict Priority Resolver: closes topmost overlay -> sub-tool -> secondary tab -> root */
  function stepBackOneLayer(sourceTag) {
    /* 1. Full-Screen Modals & Lightboxes */
    var gdModal = document.getElementById('gdrive-map-modal');
    if (isElementVisibleModal(gdModal)) {
      if (TELC.DriveSync && typeof TELC.DriveSync.closeLightbox === 'function') TELC.DriveSync.closeLightbox();
      else {
        var gdc = gdModal.querySelector('[data-act="gd-close-modal"]');
        if (gdc) gdc.click(); else gdModal.classList.add('hidden');
      }
      return 'modal';
    }

    var palModal = document.getElementById('v15-palette-modal');
    if (isElementVisibleModal(palModal)) {
      if (TELC.actions && TELC.actions['v15-close-palette']) TELC.actions['v15-close-palette']();
      else palModal.classList.add('hidden');
      return 'modal';
    }

    var pwaModal = document.getElementById('pwa-install-modal');
    if (isElementVisibleModal(pwaModal)) {
      var pwac = pwaModal.querySelector('[data-act*="close"]');
      if (pwac) pwac.click(); else pwaModal.classList.add('hidden');
      return 'modal';
    }

    var startNowModal = document.getElementById('v238-start-now-overlay');
    if (isElementVisibleModal(startNowModal)) {
      var snc = startNowModal.querySelector('[data-act*="close"], [data-act*="cancel"]');
      if (snc) snc.click(); else startNowModal.classList.add('hidden');
      return 'modal';
    }

    var aiModal = document.getElementById('personal-ai-modal');
    if (isElementVisibleModal(aiModal)) {
      var aic = aiModal.querySelector('[data-act*="close"]');
      if (aic) aic.click(); else aiModal.classList.add('hidden');
      return 'modal';
    }

    var qrModal = document.getElementById('v2448-qr-scan-modal');
    if (isElementVisibleModal(qrModal)) {
      if (TELC.actions && TELC.actions['v2448-qr-scan-close']) TELC.actions['v2448-qr-scan-close']();
      else qrModal.classList.add('hidden');
      return 'modal';
    }

    /* 2. Open Popovers & Slide-Out Drawers */
    var phMoreMenu = document.getElementById('phone-hdr-more-menu');
    if (phMoreMenu && phMoreMenu.classList.contains('is-open')) {
      var moreBtn = document.getElementById('btn-hdr-phone-more');
      if (moreBtn) moreBtn.click(); else phMoreMenu.classList.remove('is-open');
      return 'drawer';
    }

    if (TELC.PinnedConciergeBar && typeof TELC.PinnedConciergeBar.isOpen === 'function' && TELC.PinnedConciergeBar.isOpen()) {
      TELC.PinnedConciergeBar.close();
      return 'drawer';
    }

    var trPop = document.getElementById('sf-study-trans-pop');
    if (trPop && TELC.UnifiedFloatingTools && typeof TELC.UnifiedFloatingTools.close === 'function') {
      TELC.UnifiedFloatingTools.close();
      return 'drawer';
    }

    var gbOv = document.getElementById('v234-gb-overlay');
    if (isElementVisibleModal(gbOv)) {
      if (TELC.actions && TELC.actions['gb-close']) TELC.actions['gb-close']();
      else gbOv.classList.add('hidden');
      return 'drawer';
    }

    var phDrawerBg = document.querySelector('.v2381-ph-drawer-ov .v2381-ph-drawer-bg');
    if (phDrawerBg) {
      phDrawerBg.click();
      return 'drawer';
    }

    var gapPop = document.getElementById('v238-gap-popover');
    if (gapPop && TELC.actions && TELC.actions['v238-tog-gap-pop']) {
      TELC.actions['v238-tog-gap-pop']();
      return 'drawer';
    }

    /* 3. Study Hub Sub-Tool -> 3-Path Study Hub Overview */
    var st = TELC.state;
    if (!st) return '';

    if (st.activeTab === 'study' && TELC.StudyHub3Paths && typeof TELC.StudyHub3Paths.isInsideSubTool === 'function' && TELC.StudyHub3Paths.isInsideSubTool()) {
      TELC.StudyHub3Paths.stepBackToPathHub();
      return 'study-hub';
    }

    /* 4. Settings -> Previous Primary Tab (or Daily Command) */
    if (st.activeTab === 'settings') {
      var prevTab = (st.lastPrimaryTab && st.lastPrimaryTab !== 'settings') ? st.lastPrimaryTab : 'command';
      st.activeTab = prevTab;
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return 'settings';
    }

    /* 5. Any Secondary Pillar Tab -> Daily Command Home */
    if (st.activeTab && st.activeTab !== 'command') {
      st.activeTab = 'command';
      st.lastPrimaryTab = 'command';
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return 'root-command';
    }

    return '';
  }

  function hasDeeperViewState() {
    var st = TELC.state;
    if (!st) return false;
    if (st.activeTab && st.activeTab !== 'command') return true;
    return false;
  }

  /* Universal Top-Left `<- Back` Button in the 46px Mobile Header */
  function syncPhoneTopLeftBackButton() {
    var brand = document.getElementById('hdr-brand');
    var crest = document.getElementById('hdr-crest-box');
    if (!brand) return;

    var backBtn = document.getElementById('sf25-phone-top-back');
    if (!backBtn) {
      backBtn = document.createElement('button');
      backBtn.id = 'sf25-phone-top-back';
      backBtn.type = 'button';
      backBtn.className = 'sf25-phone-top-back no-print hidden';
      backBtn.setAttribute('aria-label', 'Go Back');
      backBtn.innerHTML = '<span>&larr;</span><span class="sf25-back-txt">Back</span>';
      backBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        stepBackOneLayer('top-left-btn');
        syncAllSurfaces();
      });
      brand.insertBefore(backBtn, brand.firstElementChild);
    }

    var showTopBack = isPhoneView() && hasDeeperViewState();
    backBtn.classList.toggle('hidden', !showTopBack);
    if (crest) {
      crest.classList.toggle('sf25-hide-on-phone-back', showTopBack);
    }
  }

  /* Native Android `history.pushState` / `popstate` Single Re-Arming Sentinel Guard */
  var backGuard = {
    armed: false,
    exitWindowUntil: 0
  };

  function currentPreservedUrl() {
    var loc = window.location;
    return (loc.pathname || './') + (loc.search || '') + (loc.hash || '');
  }

  function armHistorySentinelIfNeeded() {
    if (backGuard.armed) return;
    if (!window.history || typeof window.history.pushState !== 'function') return;
    /* Do not interfere while an OAuth token hash is actively waiting to be parsed */
    var h = String((window.location && window.location.hash) || '');
    if (h.indexOf('access_token=') !== -1) return;
    try {
      window.history.pushState({ _sf25BackSentinel: 1 }, document.title, currentPreservedUrl());
      backGuard.armed = true;
    } catch (e) {}
  }

  window.addEventListener('popstate', function (ev) {
    backGuard.armed = false;
    var handledLayer = stepBackOneLayer('popstate');
    if (handledLayer) {
      backGuard.exitWindowUntil = 0;
      armHistorySentinelIfNeeded();
      syncAllSurfaces();
      return;
    }

    /* At Daily Command Root with 0 overlays open: 2-Second Double-Back Exit Protection */
    var now = Date.now();
    if (now < backGuard.exitWindowUntil) {
      /* User intentionally swiped Back twice within 2.2s -> allow clean OS exit */
      backGuard.exitWindowUntil = 0;
      if (window.history && window.history.length > 1) {
        try { window.history.back(); } catch (e) {}
      }
      return;
    }

    backGuard.exitWindowUntil = now + 2200;
    armHistorySentinelIfNeeded();
    toast('👈 At Daily Command Home', 'Swipe Back once more within 2 seconds to exit Standfest.');
  });

  /* Arm sentinel cleanly on first user tap/click so browser user-activation gesture policies are satisfied */
  document.addEventListener('click', function (ev) {
    armHistorySentinelIfNeeded();

    var t = ev.target;
    if (!t || !t.closest) return;

    /* Merged Dock Button Clicks */
    var dockBtn = t.closest('[data-sf25-dock-act]');
    if (dockBtn) {
      if (Date.now() < dragState.suppressClickUntil) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      var dAct = dockBtn.getAttribute('data-sf25-dock-act');
      if (dAct === 'translate') openTranslateFromDock();
      else if (dAct === 'geistesblitz') openGeistesblitzFromDock();
      return;
    }

    /* Cross-Switch Buttons Inside Open Translate / Geistesblitz Drawers */
    var swBtn = t.closest('[data-sf25-switch]');
    if (swBtn) {
      var targetTool = swBtn.getAttribute('data-sf25-switch');
      if (targetTool === 'geistesblitz') openGeistesblitzFromDock();
      else if (targetTool === 'translate') openTranslateFromDock();
    }
  });

  /* Left-Bezel Touch Swipe-Back Gesture (0..22px left edge -> right swipe > 68px, e.g. iOS Standalone PWA) */
  var edgeSwipe = { active: false, startX: 0, startY: 0 };
  document.addEventListener('touchstart', function (ev) {
    if (!isPhoneView() || !ev.touches || ev.touches.length !== 1) return;
    var touch = ev.touches[0];
    if (touch.clientX <= 22) {
      edgeSwipe.active = true;
      edgeSwipe.startX = touch.clientX;
      edgeSwipe.startY = touch.clientY;
    } else {
      edgeSwipe.active = false;
    }
  }, { passive: true });

  document.addEventListener('touchend', function (ev) {
    if (!edgeSwipe.active || !ev.changedTouches || !ev.changedTouches.length) return;
    edgeSwipe.active = false;
    var touch = ev.changedTouches[0];
    var dx = touch.clientX - edgeSwipe.startX;
    var dy = Math.abs(touch.clientY - edgeSwipe.startY);
    if (dx >= 68 && dy <= 52) {
      var stepped = stepBackOneLayer('edge-swipe');
      if (stepped) syncAllSurfaces();
    }
  }, { passive: true });

  /* ------------------------------------------------------------------------
     3. RENDER BUS SUBSCRIPTIONS & PUBLIC KERNEL EXPORTS
     ------------------------------------------------------------------------ */
  function syncAllSurfaces() {
    ensureMergedEdgeDock();
    syncPhoneTopLeftBackButton();
    normalizeOverlayCloseButtons();
  }

  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2500-69-dock-and-backstack', 65, syncAllSurfaces);
    if (typeof TELC.onAfterStudyRender === 'function') {
      TELC.onAfterStudyRender('v2500-69-dock-and-backstack-study', 65, syncAllSurfaces);
    }
  }
  if (typeof TELC.onDomMutated === 'function') {
    TELC.onDomMutated('v2500-69-overlay-close-normalizer', function () { return true; }, normalizeOverlayCloseButtons);
  }

  if (window.MutationObserver) {
    var devObs = new MutationObserver(function () { syncPhoneTopLeftBackButton(); });
    devObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-device'] });
  }

  TELC.BackStack = {
    stepBack: stepBackOneLayer,
    armSentinel: armHistorySentinelIfNeeded,
    syncBackBtn: syncPhoneTopLeftBackButton
  };
  TELC.MergedEdgeDock = {
    refresh: ensureMergedEdgeDock,
    openTranslator: openTranslateFromDock,
    openGeistesblitz: openGeistesblitzFromDock
  };

  setTimeout(syncAllSurfaces, 50);
})();
