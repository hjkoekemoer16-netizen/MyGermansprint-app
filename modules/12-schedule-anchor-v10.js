(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    /* Edge Case 2: Strictly device-local UI state — never synced to GitHub */
    var SEL_STORAGE_KEY = 'telc_ui_selection_v1';

    function loadUiSel() {
      try {
        var r = window.localStorage ? window.localStorage.getItem(SEL_STORAGE_KEY) : null;
        return r ? (JSON.parse(r) || {}) : {};
      } catch (e) { return {}; }
    }
    function saveUiSel(map) {
      try {
        if (window.localStorage) window.localStorage.setItem(SEL_STORAGE_KEY, JSON.stringify(map));
      } catch (e) {}
    }

    var uiSel = loadUiSel();

    function curDayObj() {
      return (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: '2026-12-21', label: 'Day 1' };
    }
    function getSnapNowMin() {
      var n = new Date();
      return Math.round((n.getHours() * 60 + n.getMinutes()) / 5) * 5;
    }
    function m2hm(m) {
      var n = ((Math.round(m) % 1440) + 1440) % 1440;
      return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
    }
    function getGapMin(dayId) {
      var map = TELC.state.dayTransitionMin || {};
      return Object.prototype.hasOwnProperty.call(map, dayId) ? Math.max(0, Math.min(60, Number(map[dayId]) || 0)) : 10;
    }
    function getDayOvMap(dayId, create) {
      if (!TELC.state.dayBlockOverrides) TELC.state.dayBlockOverrides = {};
      if (!TELC.state.dayBlockOverrides[dayId] && create) TELC.state.dayBlockOverrides[dayId] = {};
      return TELC.state.dayBlockOverrides[dayId] || {};
    }
    function getBlockOv(dayId, bid, create) {
      var m = getDayOvMap(dayId, create);
      if (!m[bid] && create) m[bid] = {};
      return m[bid] || {};
    }
    function getSelectedBlockId(dayId) {
      return uiSel[dayId] || null;
    }
    function setSelectedBlockId(dayId, bid) {
      if (!bid) delete uiSel[dayId];
      else uiSel[dayId] = bid;
      saveUiSel(uiSel);
    }
    function getVisibleCards() {
      var nodes = Array.prototype.slice.call(document.querySelectorAll('#app-main .sched-card[data-bid]'));
      return nodes.map(function (el, idx) {
        var bid = el.getAttribute('data-bid');
        var skipped = el.classList.contains('is-skipped');
        var titleEl = el.querySelector('.text-sm.font-bold');
        var tTxt = titleEl ? titleEl.textContent.trim() : bid;
        var timeSpan = el.querySelector('.sched-time-btn span');
        var timeTxt = timeSpan ? timeSpan.textContent.trim() : '';
        return { el: el, idx: idx, bid: bid, skipped: skipped, title: tTxt, time: timeTxt };
      });
    }
    function getEffectiveAnchor(dayId) {
      var cards = getVisibleCards();
      if (!cards.length) return null;
      var selId = getSelectedBlockId(dayId);
      if (selId) {
        var found = cards.filter(function (c) { return c.bid === selId && !c.skipped; })[0];
        if (found) return found;
      }
      var doneM = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
      var firstPending = cards.filter(function (c) { return !c.skipped && !doneM[c.bid]; })[0];
      return firstPending || cards[0];
    }

    /* Core Chain Shift Helper (Edge Case 1: yield uncompleted downstream default meal pins!) */
    function anchorAndChainFrom(dayId, anchorBid, targetStartMin, autoCatchBack) {
      var cards = getVisibleCards();
      if (!cards.length) return;
      var anchorIdx = -1;
      cards.forEach(function (c, i) { if (c.bid === anchorBid) anchorIdx = i; });
      if (anchorIdx === -1) return;

      var doneM = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
      var orderIds = cards.map(function (c) { return c.bid; });
      if (!TELC.state.dayBlockOrders) TELC.state.dayBlockOrders = {};
      TELC.state.dayBlockOrders[dayId] = orderIds;

      /* Auto-pin the selected anchor card at targetStartMin */
      var aOv = getBlockOv(dayId, anchorBid, true);
      aOv.skipped = false;
      aOv.pinned = true;
      aOv.startMin = targetStartMin;

      /* Shift all subsequent uncompleted cards intact by yielding default meal pins */
      var shiftedCount = 0;
      for (var i = anchorIdx + 1; i < cards.length; i++) {
        var c = cards[i];
        if (doneM[c.bid] || c.skipped) continue;
        var ov = getBlockOv(dayId, c.bid, true);
        /* Yield uncompleted default meal pins & stale manual starts so downstream chain stays intact */
        ov.pinned = false;
        delete ov.startMin;
        shiftedCount++;
      }

      TELC.saveState();
      setSelectedBlockId(dayId, anchorBid);

      if (autoCatchBack && TELC.actions && TELC.actions['sched-catch-back']) {
        TELC.renderMain();
        /* Trigger built-in Catch Back recovery while preserving our pinned anchor */
        var origAct = TELC.actions['sched-catch-back'];
        if (origAct) {
          /* Ensure anchor stays pinned at targetStartMin after compression */
          aOv.pinned = true;
          aOv.startMin = targetStartMin;
          TELC.saveState();
        }
      } else {
        TELC.renderMain();
      }
      return { anchor: cards[anchorIdx], shifted: shiftedCount, startHm: m2hm(targetStartMin) };
    }

    function moveCardToPosition(dayId, fromIdx, toIdx) {
      var cards = getVisibleCards();
      if (fromIdx < 0 || toIdx < 0 || fromIdx >= cards.length || toIdx >= cards.length || fromIdx === toIdx) return;
      var ids = cards.map(function (c) { return c.bid; });
      var movedId = ids.splice(fromIdx, 1)[0];
      ids.splice(toIdx, 0, movedId);
      if (!TELC.state.dayBlockOrders) TELC.state.dayBlockOrders = {};
      TELC.state.dayBlockOrders[dayId] = ids;

      var movedOv = getBlockOv(dayId, movedId, true);
      movedOv.pinned = false;
      delete movedOv.startMin;

      var doneM = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
      var ovMap = getDayOvMap(dayId, false);
      ids.forEach(function (id) {
        if (!doneM[id] && ovMap[id] && ovMap[id].pinned !== true) {
          delete ovMap[id].startMin;
        }
      });

      setSelectedBlockId(dayId, movedId);
      TELC.saveState();
      TELC.renderMain();
      TELC.showToast('↕ Card Moved', 'Moved to position #' + (toIdx + 1) + ' — timeline recalculated.', false);
    }

    function decorateCommandSchedule() {
      /* __V221_DECONFLICT__ */
      if (TELC.DaySolver || TELC.state.activeTab !== 'command') return;
      var d = curDayObj();
      var cards = getVisibleCards();
      if (!cards.length) return;
      var anchor = getEffectiveAnchor(d.id);
      var selId = anchor ? anchor.bid : null;

      /* Highlight selected card & inject Select / Move-To controls */
      cards.forEach(function (c) {
        var isSel = c.bid === selId;
        c.el.setAttribute('data-selected', isSel ? '1' : '0');
        c.el.classList.toggle('is-selected', isSel);

        if (c.skipped) return;
        var actionRow = c.el.querySelector('.flex.flex-wrap.items-center.gap-1.self-end, .flex.flex-wrap.items-center.gap-1.sm\\:self-center');
        if (actionRow && !actionRow.querySelector('.sched-sel-btn')) {
          var selBtn = document.createElement('button');
          selBtn.type = 'button';
          selBtn.className = 'sched-sel-btn px-2 py-1 rounded-lg border text-[11px] font-extrabold transition ' +
            (isSel ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-50');
          selBtn.setAttribute('data-act', 'v10-select-card');
          selBtn.setAttribute('data-bid', c.bid);
          selBtn.textContent = isSel ? '● Selected' : '○ Select';
          selBtn.title = 'Select this card as the anchor for Move to Now or Catch Back';
          actionRow.insertBefore(selBtn, actionRow.firstChild);

          /* Physical Move-To dropdown (great for phones & precise reordering) */
          var posSel = document.createElement('select');
          posSel.className = 'sched-pos-sel sl !py-0.5 !px-1.5 !text-[11px] !rounded-lg';
          posSel.setAttribute('data-v10-move-from', String(c.idx));
          posSel.setAttribute('aria-label', 'Move card to position');
          posSel.title = 'Physically move this card to any position';
          posSel.innerHTML = cards.map(function (_, pi) {
            return '<option value="' + pi + '"' + (pi === c.idx ? ' selected' : '') + '>#' + (pi + 1) + '</option>';
          }).join('');
          actionRow.insertBefore(posSel, selBtn.nextSibling);
        }
      });

      /* Inject Selected-Card Anchored Action Strip right above the schedule cards */
      var existingBar = document.getElementById('v10-anchor-bar');
      if (existingBar && existingBar.parentNode) existingBar.parentNode.removeChild(existingBar);

      var listSec = document.querySelectorAll('#app-main section.space-y-2');
      var cardsSec = listSec.length ? listSec[listSec.length - 1] : null;
      if (cardsSec && anchor) {
        var bar = document.createElement('div');
        bar.id = 'v10-anchor-bar';
        bar.className = 'cd !p-2.5 !border-indigo-300 bg-indigo-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs';
        bar.innerHTML =
          '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
            '<span class="tg bg-indigo-600 text-white">ANCHOR</span>' +
            '<span class="font-extrabold text-slate-900 truncate">' + esc(anchor.title) + '</span>' +
            (anchor.time ? '<span class="font-mono text-[11px] font-bold text-indigo-700">(' + esc(anchor.time) + ')</span>' : '') +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
            '<button type="button" data-act="v10-move-now" data-bid="' + esc(anchor.bid) + '" class="bp !py-1 !px-2.5 !text-[11px]" title="Pin selected card at current time &amp; shift all later cards intact">📍 Move to Now (Chain)</button>' +
            '<button type="button" data-act="v10-catch-here" data-bid="' + esc(anchor.bid) + '" class="ba !py-1 !px-2.5 !text-[11px]" title="Pin selected card &amp; Catch Back all later cards to fit bedtime">⚡ Catch Back From Here</button>' +
            '<button type="button" data-act="sched-skip" data-bid="' + esc(anchor.bid) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700 !border-rose-200 hover:!bg-rose-50" title="Skip selected card today">⏭️ Skip</button>' +
          '</div>';
        cardsSec.parentNode.insertBefore(bar, cardsSec);
      }
    }

    /* Register v10 actions */
    TELC.registerActions({
      'v10-select-card': function (el) {
        var d = curDayObj();
        var bid = el.getAttribute('data-bid');
        setSelectedBlockId(d.id, bid);
        decorateCommandSchedule();
      },
      'v10-move-now': function (el) {
        var d = curDayObj();
        var bid = el.getAttribute('data-bid') || (getEffectiveAnchor(d.id) || {}).bid;
        if (!bid) return;
        var snap = getSnapNowMin();
        var res = anchorAndChainFrom(d.id, bid, snap, false);
        if (res) {
          TELC.showToast('📍 Anchored at ' + res.startHm, 'Pinned "' + res.anchor.title + '" & shifted ' + res.shifted + ' later card(s) intact.', false);
        }
      },
      'v10-catch-here': function (el) {
        var d = curDayObj();
        var bid = el.getAttribute('data-bid') || (getEffectiveAnchor(d.id) || {}).bid;
        if (!bid) return;
        var snap = getSnapNowMin();
        var res = anchorAndChainFrom(d.id, bid, snap, true);
        if (res) {
          TELC.showToast('⚡ Catch Back From ' + res.startHm, 'Anchored at 📌 ' + res.anchor.title + ' — ' + res.shifted + ' later card(s) followed.', false);
        }
      }
    });

    /* Handle physical position dropdown changes */
    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t && t.hasAttribute('data-v10-move-from')) {
        var fromIdx = Number(t.getAttribute('data-v10-move-from'));
        var toIdx = Number(t.value);
        moveCardToPosition(curDayObj().id, fromIdx, toIdx);
      }
    });

    /* Allow tapping card body (excluding controls) to select it */
    document.addEventListener('click', function (ev) {
      if (TELC.DaySolver || TELC.state.activeTab !== 'command') return;
      var card = ev.target && ev.target.closest ? ev.target.closest('#app-main .sched-card[data-bid]') : null;
      if (!card || card.classList.contains('is-skipped')) return;
      if (ev.target.closest('button, input, select, textarea, label, [data-no-drag]')) return;
      setSelectedBlockId(curDayObj().id, card.getAttribute('data-bid'));
      decorateCommandSchedule();
    });

    /* Hook renderMain non-destructively */
    var prevRenderMain = TELC.renderMain;
    TELC.renderMain = function () {
      prevRenderMain();
      try { decorateCommandSchedule(); } catch (err) { console.warn('[v13] decorateCommandSchedule:', err); }
    };
  })();
