(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    TELC.registerDefaults({
      dayCustomBreaks: {},
      alertOnStart: true,
      alertOnEnd: true
    });

    var notifState = TELC.notif = {
      history: [],
      lastDelivery: 'Not tested yet',
      firedKeys: {},
      breakComposerOpen: false,
      breakDraft: { title: 'Reset Break', dur: 10, anchor: '', col: 'sky', pinned: false, afterBlockId: '' }
    };

    var BREAK_PRESETS = [
      { label: '10m Reset', title: 'Mindset Reset Break', dur: 10, col: 'sky' },
      { label: '15m Walk', title: 'Fresh-Air Walk', dur: 15, col: 'teal' },
      { label: '20m Baby/Mom Break', title: 'Baby & Mom Relief Break', dur: 20, col: 'teal' },
      { label: '5m Stretch', title: 'Desk & Posture Stretch', dur: 5, col: 'sky' }
    ];

    function recordHistory(title, sub, delivery) {
      notifState.lastDelivery = delivery;
      notifState.history.unshift({
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        title: title,
        sub: sub,
        delivery: delivery
      });
      if (notifState.history.length > 15) notifState.history.length = 15;
    }

    function getDetailedNotifStatus() {
      var apiOk = ('Notification' in window) && typeof window.Notification !== 'undefined';
      var swOk = ('serviceWorker' in navigator);
      var perm = apiOk ? (window.Notification.permission || 'default') : 'unsupported';
      var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      var standalone = Boolean(
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
      );
      var hint = '';
      if (perm === 'granted') {
        hint = swOk ? 'OS & PWA notifications enabled via Service Worker.' : 'OS notifications enabled.';
      } else if (perm === 'denied') {
        hint = 'Blocked in browser/OS settings. Enable Notifications for this site/app in browser or iOS/Android Settings.';
      } else if (isIOS && !standalone) {
        hint = 'On iPhone/iPad, install to Home Screen first (📲 Install) and launch from there for Web Notifications.';
      } else if (!apiOk) {
        hint = 'Browser Notification API unavailable here; in-app toasts & gentle chime still work.';
      } else {
        hint = 'Tap "Enable & Test OS Notifications" to trigger the browser permission prompt.';
      }
      return { perm: perm, apiOk: apiOk, swOk: swOk, isIOS: isIOS, standalone: standalone, hint: hint };
    }

    TELC.getNotifStatus = function () {
      return getDetailedNotifStatus().perm;
    };

    TELC.requestNotificationPermission = function (onDone) {
      var info = getDetailedNotifStatus();
      if (!info.apiOk) {
        var msg = 'Notification API unsupported in this context; using in-app toast + chime.';
        recordHistory('Permission Check', msg, 'In-App Only');
        if (onDone) onDone('unsupported', msg);
        return Promise.resolve('unsupported');
      }
      if (info.perm === 'granted') {
        if (onDone) onDone('granted', 'Already granted.');
        return Promise.resolve('granted');
      }
      if (info.perm === 'denied') {
        var dMsg = info.hint;
        recordHistory('Permission Denied', dMsg, 'Blocked');
        if (onDone) onDone('denied', dMsg);
        return Promise.resolve('denied');
      }
      try {
        var p = window.Notification.requestPermission();
        if (p && typeof p.then === 'function') {
          return p.then(function (res) {
            recordHistory('Permission Request', 'Result: ' + res, res);
            if (onDone) onDone(res, 'Permission: ' + res);
            return res;
          });
        }
      } catch (e) {}
      return new Promise(function (resolve) {
        try {
          window.Notification.requestPermission(function (res) {
            recordHistory('Permission Request', 'Result: ' + res, res);
            if (onDone) onDone(res, 'Permission: ' + res);
            resolve(res);
          });
        } catch (e) {
          resolve('default');
        }
      });
    };

    function dispatchSystemNotification(title, sub, tag) {
      if (TELC.MobilePush && TELC.MobilePush.isWithinQuietHours && TELC.MobilePush.isWithinQuietHours() && String(tag || '').indexOf('test') === -1) {
        recordHistory(title, sub, 'Suppressed (Quiet Hours)');
        return;
      }
      var info = getDetailedNotifStatus();
      if (!info.apiOk || info.perm !== 'granted') {
        recordHistory(title, sub, 'In-App Toast (' + info.perm + ')');
        return;
      }
      var opts = {
        body: sub || '',
        tag: tag || 'telc-alert',
        renotify: true,
        icon: (TELC.pwa && TELC.pwa.icons && TELC.pwa.icons['192']) || './icon-192.png',
        badge: (TELC.pwa && TELC.pwa.icons && TELC.pwa.icons['192']) || './icon-192.png',
        data: { url: './index.html', tab: TELC.state.activeTab || 'command' }
      };

      if (info.swOk && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg && typeof reg.showNotification === 'function') {
            return reg.showNotification(title, opts).then(function () {
              recordHistory(title, sub, 'SW showNotification ✓');
            });
          }
          throw new Error('No showNotification');
        }).catch(function () {
          try {
            new window.Notification(title, { body: opts.body, tag: opts.tag, icon: opts.icon });
            recordHistory(title, sub, 'Notification() fallback ✓');
          } catch (e2) {
            recordHistory(title, sub, 'OS Blocked: ' + (e2 && e2.message ? e2.message : 'error'));
          }
        });
      } else {
        try {
          new window.Notification(title, { body: opts.body, tag: opts.tag, icon: opts.icon });
          recordHistory(title, sub, 'Notification() ✓');
        } catch (e) {
          recordHistory(title, sub, 'OS Blocked: ' + (e && e.message ? e.message : 'error'));
        }
      }
    }

    var origShowToast = TELC.showToast;
    TELC.showToast = function (title, sub, allowSnooze) {
      var c = document.getElementById('toast-container');
      if (TELC.state.chimeEnabled && typeof TELC.playGentleChime === 'function') {
        TELC.playGentleChime();
      }
      /* Only dispatch OS / Windows / Android system notifications on real reminders (allowSnooze === true)! */
      if (allowSnooze === true) {
        dispatchSystemNotification(title, sub, 'telc-' + String(title || 'alert').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24));
      }
      if (!c) return;
      var d = document.createElement('div');
      d.className = 'pointer-events-auto bg-slate-900 text-white border border-indigo-400/40 rounded-2xl shadow-2xl p-3.5 flex flex-col gap-2';
      d.innerHTML =
        '<div class="flex items-start justify-between gap-2">' +
          '<div><div class="text-xs font-extrabold text-amber-300 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-amber-400 pulse-dot"></span>' + esc(title) + '</div>' +
          '<div class="text-xs text-slate-200 mt-0.5">' + esc(sub) + '</div></div>' +
          '<button type="button" data-x="1" class="text-slate-400 hover:text-white text-sm font-bold px-1">&times;</button>' +
        '</div>' +
        '<div class="flex justify-end gap-2">' +
          (allowSnooze !== false ? '<button type="button" data-snz="1" class="bp !py-1 !px-2.5 !text-[11px]">⏰ Snooze 10m</button>' : '') +
          '<button type="button" data-x="1" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-[11px] font-semibold">Got It</button>' +
        '</div>';
      d.addEventListener('click', function (ev) {
        if (ev.target.getAttribute('data-snz')) {
          TELC.snoozedAlerts.push({ fireAtMs: Date.now() + 600000, title: 'Snoozed: ' + title, subtitle: sub });
          if (d.parentNode) d.parentNode.removeChild(d);
          origShowToast('Snoozed 10 Minutes', 'Gentle reminder queued for 10m.', false);
        } else if (ev.target.getAttribute('data-x') && d.parentNode) {
          d.parentNode.removeChild(d);
        }
      });
      c.appendChild(d);
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 20000);
    };

    if ('serviceWorker' in navigator && navigator.serviceWorker.addEventListener) {
      navigator.serviceWorker.addEventListener('message', function (ev) {
        if (ev.data && ev.data.type === 'NAV_TAB' && ev.data.tab) {
          TELC.state.activeTab = ev.data.tab;
          TELC.renderMain();
        }
      });
    }

    function getTodayId() {
      var n = new Date();
      return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    }
    function getNowMinExact() {
      var n = new Date();
      return n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60;
    }

    function checkScheduleAlerts() {
      /* __V221_DECONFLICT__ */
      if (document.visibilityState === 'hidden') return;
      if (TELC.DaySolver) {
        if (!TELC.state.chimeEnabled || (!TELC.state.alertOnStart && !TELC.state.alertOnEnd)) return;
        var d0 = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null, tId = getTodayId();
        if (!d0 || d0.id !== tId) return;
        var solved = TELC.DaySolver.getLastSolved(tId) || TELC.DaySolver.solve(d0), nowExact = getNowMinExact();
        (solved.activeBlocks || []).forEach(function (b) {
          if (TELC.state.alertOnStart && nowExact >= b.startMin && nowExact < b.startMin + 1.5) {
            var sk0 = tId + ':' + b.id + ':start:' + b.startMin;
            if (!notifState.firedKeys[sk0]) { notifState.firedKeys[sk0] = true; TELC.showToast('Block Starting: ' + b.title, 'Scheduled at ' + b.startHm + '.', true); }
          }
          if (TELC.state.alertOnEnd && nowExact >= b.endMin && nowExact < b.endMin + 1.5) {
            var ek0 = tId + ':' + b.id + ':end:' + b.endMin;
            if (!notifState.firedKeys[ek0]) { notifState.firedKeys[ek0] = true; TELC.showToast('Block Complete: ' + b.title, 'Finished at ' + b.endHm + '. Time for transition or rest.', true); }
          }
        });
        return;
      }
      if (TELC.state.activeTab !== 'command') return;
      if (!TELC.state.chimeEnabled) return;
      if (!TELC.state.alertOnStart && !TELC.state.alertOnEnd) return;
      var dayObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      var todayId = getTodayId();
      if (!dayObj || dayObj.id !== todayId) return;
      if (!TELC.state.dayConfigs || !TELC.state.dayConfigs[todayId]) return;

      var cards = document.querySelectorAll('#app-main .sched-card[data-bid]');
      if (!cards.length) return;
      var nowM = getNowMinExact();
      var doneM = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[todayId]) || {};

      cards.forEach(function (c) {
        if (c.classList.contains('is-skipped')) return;
        var bid = c.getAttribute('data-bid');
        if (!bid || doneM[bid]) return;
        var btn = c.querySelector('.sched-time-btn span');
        if (!btn) return;
        var m = btn.textContent.match(/^(\d{2}):(\d{2})–(\d{2}):(\d{2})/);
        if (!m) return;
        var sM = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
        var eM = parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
        if (eM <= sM) eM += 1440;
        var titleEl = c.querySelector('.text-sm.font-bold');
        var bTitle = titleEl ? titleEl.textContent.trim() : bid;

        if (TELC.state.alertOnStart && nowM >= sM && nowM < sM + 1.5) {
          var sk = todayId + ':' + bid + ':start:' + sM;
          if (!notifState.firedKeys[sk]) {
            notifState.firedKeys[sk] = true;
            TELC.showToast('Block Starting: ' + bTitle, 'Scheduled at ' + m[1] + ':' + m[2] + '.', true);
          }
        }
        if (TELC.state.alertOnEnd && nowM >= eM && nowM < eM + 1.5) {
          var ek = todayId + ':' + bid + ':end:' + eM;
          if (!notifState.firedKeys[ek]) {
            notifState.firedKeys[ek] = true;
            TELC.showToast('Block Complete: ' + bTitle, 'Finished at ' + m[3] + ':' + m[4] + '. Time for transition or rest.', true);
          }
        }
      });
    }
    setInterval(checkScheduleAlerts, 15000);

    function getDayBreaks(dayId, create) {
      if (!TELC.state.dayCustomBreaks) TELC.state.dayCustomBreaks = {};
      if (!TELC.state.dayCustomBreaks[dayId] && create) TELC.state.dayCustomBreaks[dayId] = [];
      return TELC.state.dayCustomBreaks[dayId] || [];
    }

    function injectBreakComposerIntoCommand() {
      if (TELC.state.activeTab !== 'command') return;
      var main = document.getElementById('app-main');
      if (!main) return;
      var dayObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (!dayObj) return;

      var catchBtn = main.querySelector('[data-act="sched-catch-back"]');
      if (!TELC.DaySolver && catchBtn && catchBtn.parentElement && !main.querySelector('[data-act="brk-toggle-composer"]')) {
        var bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.setAttribute('data-act', 'brk-toggle-composer');
        bBtn.className = 'bg !border-sky-300 !text-sky-900 hover:!bg-sky-50 !font-extrabold';
        bBtn.textContent = notifState.breakComposerOpen ? '✕ Close Break' : '+ Add Break';
        catchBtn.parentElement.insertBefore(bBtn, catchBtn.nextSibling);
      }

      var listSec = main.querySelectorAll('section.space-y-2');
      var cardsSec = listSec.length ? listSec[listSec.length - 1] : null;
      if (!cardsSec) return;

      var existingComposer = document.getElementById('brk-inline-composer');
      if (existingComposer) existingComposer.parentNode.removeChild(existingComposer);

      if (notifState.breakComposerOpen) {
        var dr = notifState.breakDraft;
        var comp = document.createElement('section');
        comp.id = 'brk-inline-composer';
        comp.className = 'cd !p-3 !border-sky-300 bg-sky-50/40 space-y-2.5 text-xs mb-2';
        comp.innerHTML =
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="font-extrabold text-sky-950">☕ Add Custom Break to ' + esc(dayObj.label) + ' <span class="text-[11px] font-medium text-slate-600">(Protected during Catch Back)</span></div>' +
            '<div class="flex flex-wrap gap-1">' +
              BREAK_PRESETS.map(function (p) {
                return '<button type="button" data-act="brk-preset" data-title="' + esc(p.title) + '" data-dur="' + p.dur + '" data-col="' + p.col + '" class="px-2 py-1 rounded-lg bg-white border border-sky-200 hover:bg-sky-100 font-bold text-sky-950">' + esc(p.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2">' +
            '<input id="brk-in-title" type="text" value="' + esc(dr.title) + '" placeholder="Break title..." class="in" />' +
            '<input id="brk-in-dur" type="number" min="5" max="120" step="5" value="' + Number(dr.dur || 10) + '" class="in" />' +
            '<input id="brk-in-anchor" type="time" value="' + esc(dr.anchor || '') + '" class="in font-mono" title="Optional fixed start time" />' +
            '<button type="button" data-act="brk-create" class="bp !bg-sky-700 hover:!bg-sky-800">✓ Insert Break</button>' +
          '</div>';
        cardsSec.parentNode.insertBefore(comp, cardsSec);
      }

      var breaks = getDayBreaks(dayObj.id, false);
      if (breaks.length) {
        var bMap = {};
        breaks.forEach(function (br) { bMap[br.id] = br; });
        cardsSec.querySelectorAll('.sched-card[data-bid]').forEach(function (card) {
          var bid = card.getAttribute('data-bid');
          if (!bMap[bid] || card.querySelector('[data-act="brk-remove"]')) return;
          var titleEl = card.querySelector('.text-sm.font-bold');
          if (titleEl && !titleEl.querySelector('.brk-tag')) {
            var sp = document.createElement('span');
            sp.className = 'brk-tag tg bg-sky-100 text-sky-900 border border-sky-200 ml-1.5';
            sp.textContent = '☕ Custom Break';
            titleEl.appendChild(sp);
          }
          var actionRow = card.querySelector('.flex.flex-wrap.items-center.gap-1.self-end, .flex.flex-wrap.items-center.gap-1.sm\\:self-center');
          if (actionRow) {
            var rmBtn = document.createElement('button');
            rmBtn.type = 'button';
            rmBtn.setAttribute('data-act', 'brk-remove');
            rmBtn.setAttribute('data-bid', bid);
            rmBtn.className = 'bg !py-1 !px-2 !text-[11px] !text-rose-700 !border-rose-200 hover:!bg-rose-50';
            rmBtn.textContent = '🗑️';
            rmBtn.title = 'Remove custom break';
            actionRow.appendChild(rmBtn);
          }
        });
      }
    }

    var prevRenderMain = TELC.renderMain;
    TELC.renderMain = function () {
      prevRenderMain();
      try { injectBreakComposerIntoCommand(); } catch (err) { console.warn('[v13] injectBreakComposerIntoCommand:', err); }
    };

    var prevSettings = TELC.views.settings;
    TELC.views.settings = function () {
      var html = prevSettings();
      if (TELC.state.settingsSubTab !== 'audio') return html;
      var info = getDetailedNotifStatus();
      var histRows = notifState.history.length
        ? notifState.history.slice(0, 8).map(function (h) {
            return '<div class="sc !p-2 flex items-center justify-between gap-2 text-[11px]">' +
              '<div class="min-w-0"><strong class="text-slate-900">' + esc(h.title) + '</strong> <span class="text-slate-500">• ' + esc(h.sub || '') + '</span></div>' +
              '<span class="tg bg-slate-200 text-slate-800 shrink-0">' + esc(h.time) + ' • ' + esc(h.delivery) + '</span></div>';
          }).join('')
        : '<div class="text-[11px] text-slate-400">No alerts recorded in this session yet.</div>';

      var diagBox =
        '<div class="cd !p-3.5 !border-indigo-200 bg-indigo-50/30 space-y-3 mt-3 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="font-extrabold text-slate-900">🩺 Notification Diagnostics &amp; Schedule Alerts</div>' +
            '<span class="tg ' + (info.perm === 'granted' ? 'bg-emerald-100 text-emerald-900' : info.perm === 'denied' ? 'bg-rose-100 text-rose-900' : 'bg-amber-100 text-amber-950') + '">Permission: ' + esc(info.perm) + '</span>' +
          '</div>' +
          '<p class="text-[11px] text-slate-700">' + esc(info.hint) + ' <span class="text-slate-500">(Last: ' + esc(notifState.lastDelivery) + ')</span></p>' +
          '<div class="flex flex-wrap gap-3">' +
            '<label class="inline-flex items-center gap-1.5 font-bold cursor-pointer"><input type="checkbox" data-act="tog-alert-start" ' + (TELC.state.alertOnStart ? 'checked' : '') + ' /> Alert when a block starts</label>' +
            '<label class="inline-flex items-center gap-1.5 font-bold cursor-pointer"><input type="checkbox" data-act="tog-alert-end" ' + (TELC.state.alertOnEnd ? 'checked' : '') + ' /> Alert when a block ends</label>' +
            '<button type="button" data-act="req-notif-diag" class="bp !py-1 !px-3 !text-[11px]">🔔 Enable &amp; Test OS Notification</button>' +
          '</div>' +
          '<div class="space-y-1 pt-2 border-t border-indigo-200/60"><div class="text-[10px] font-extrabold uppercase text-slate-500">Recent Alert Log</div>' + histRows + '</div>' +
        '</div>';

      return html + diagBox;
    };

    TELC.registerActions({
      'brk-toggle-composer': function () {
        notifState.breakComposerOpen = !notifState.breakComposerOpen;
        TELC.renderMain();
      },
      'brk-preset': function (el) {
        notifState.breakDraft.title = el.getAttribute('data-title') || 'Break';
        notifState.breakDraft.dur = Number(el.getAttribute('data-dur')) || 10;
        notifState.breakDraft.col = el.getAttribute('data-col') || 'sky';
        var ti = document.getElementById('brk-in-title'), di = document.getElementById('brk-in-dur');
        if (ti) ti.value = notifState.breakDraft.title;
        if (di) di.value = notifState.breakDraft.dur;
      },
      'brk-create': function () {
        var dayObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
        if (!dayObj) return;
        var ti = document.getElementById('brk-in-title'), di = document.getElementById('brk-in-dur'), ai = document.getElementById('brk-in-anchor');
        var title = (ti && ti.value.trim()) || notifState.breakDraft.title || 'Break';
        var dur = Math.max(5, Math.min(120, Number(di && di.value) || 10));
        var anchor = (ai && ai.value) ? ai.value : '';
        if (TELC.DaySolver) {
          var item = TELC.DaySolver.addBonusBlock(dayObj.id, { kind: 'break', title: '☕ ' + title, sub: 'Custom scheduled break', dur: dur });
          if (anchor && item) {
            var ap = anchor.split(':'), ov0 = TELC.DaySolver.getOv(dayObj.id, item.id, true);
            ov0.hardPin = true; ov0.pinStartMin = (parseInt(ap[0], 10) || 0) * 60 + (parseInt(ap[1], 10) || 0);
          }
          notifState.breakComposerOpen = false;
          TELC.saveState(true); TELC.showToast('Break Added', title + ' (' + dur + 'm) added to ' + dayObj.label + '.', false);
          TELC.renderMain(); return;
        }
        var brkId = 'brk_' + Date.now() + '_' + Math.floor(Math.random() * 999);
        var list = getDayBreaks(dayObj.id, true);
        list.push({ id: brkId, title: title, detail: 'Custom scheduled break (protected in Catch Back)', dur: dur, col: notifState.breakDraft.col || 'sky', anchor: anchor, pinned: Boolean(anchor) });
        if (anchor) {
          TELC.state.dayBlockOverrides = TELC.state.dayBlockOverrides || {};
          TELC.state.dayBlockOverrides[dayObj.id] = TELC.state.dayBlockOverrides[dayObj.id] || {};
          var parts = anchor.split(':');
          TELC.state.dayBlockOverrides[dayObj.id][brkId] = { pinned: true, startMin: (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0) };
        }
        notifState.breakComposerOpen = false;
        TELC.saveState();
        TELC.showToast('Break Added', title + ' (' + dur + 'm) added to ' + dayObj.label + '.', false);
        TELC.renderMain();
      },
      'brk-remove': function (el) {
        var dayObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
        if (!dayObj) return;
        var bid = el.getAttribute('data-bid');
        if (TELC.DaySolver) { TELC.DaySolver.removeBonusBlock(dayObj.id, bid); TELC.showToast('Break Removed', 'Break removed from ' + dayObj.label + '.', false); TELC.renderMain(); return; }
        var list = getDayBreaks(dayObj.id, false);
        TELC.state.dayCustomBreaks[dayObj.id] = list.filter(function (x) { return x.id !== bid; });
        if (TELC.state.dayBlockOverrides && TELC.state.dayBlockOverrides[dayObj.id]) {
          delete TELC.state.dayBlockOverrides[dayObj.id][bid];
        }
        if (Array.isArray(TELC.state.dayBlockOrders && TELC.state.dayBlockOrders[dayObj.id])) {
          TELC.state.dayBlockOrders[dayObj.id] = TELC.state.dayBlockOrders[dayObj.id].filter(function (id) { return id !== bid; });
        }
        TELC.saveState();
        TELC.showToast('Break Removed', 'Custom break removed from ' + dayObj.label + '.', false);
        TELC.renderMain();
      },
      'tog-alert-start': function (el) { TELC.state.alertOnStart = Boolean(el.checked); TELC.saveState(); },
      'tog-alert-end': function (el) { TELC.state.alertOnEnd = Boolean(el.checked); TELC.saveState(); },
      'req-notif-diag': function () {
        TELC.requestNotificationPermission(function (res, msg) {
          TELC.showToast('Notification Test (' + res + ')', msg, true);
          TELC.renderMain();
        });
      }
    });

    var origTestToast = TELC.actions['test-toast'];
    TELC.actions['test-toast'] = function () {
      var info = getDetailedNotifStatus();
      if (info.perm === 'default') {
        TELC.requestNotificationPermission(function () {
          if (origTestToast) origTestToast();
          TELC.renderMain();
        });
      } else {
        if (origTestToast) origTestToast();
        TELC.renderMain();
      }
    };

    if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
      var origMerge = TELC.sync.smartMergeStates;
      TELC.sync.smartMergeStates = function (local, remote) {
        var merged = origMerge(local, remote);
        var lBr = (local && local.dayCustomBreaks) || {};
        var rBr = (remote && remote.dayCustomBreaks) || {};
        var outBr = Object.assign({}, rBr, lBr);
        Object.keys(outBr).forEach(function (dayId) {
          var byId = {};
          [].concat(rBr[dayId] || [], lBr[dayId] || []).forEach(function (b) {
            if (b && b.id) byId[b.id] = b;
          });
          outBr[dayId] = Object.keys(byId).map(function (k) { return byId[k]; });
        });
        merged.dayCustomBreaks = outBr;
        return merged;
      };
    }


  /* =====================================================================
     MODULE 10B (Standfest v23.7): MOBILE BACKGROUND WEB PUSH, QUIET HOURS,
     1-CLICK VAPID GENERATOR, TIMESTAMP TRIGGERS & CLOUDFLARE WORKER RELAY
     - Isolated Credential Vault: localStorage['telc_push_vault_v1']
     - Zero secrets in TELC.state or GitHub Cloud Sync!
     ===================================================================== */
  /* __V237_MP4_MOBILE_BACKGROUND_PUSH__ */
  (function initV237MobileBackgroundPush() {
    var PUSH_VAULT_KEY = 'telc_push_vault_v1';

    var DEFAULT_VAULT = {
      relayUrl: '',
      authSecret: '',
      vapidPublicKey: '',
      vapidPrivateKey: '',
      vapidSubject: 'mailto:standfest@example.com',
      subJson: null,
      quietEnabled: true,
      quietStart: '22:15',
      quietEnd: '06:00',
      catSchedule: true,
      catTimer: true,
      catBirthdays: true,
      catFamilyDevo: true,
      catTeacherCoach: true,
      useLocalTriggers: true,
      lastRelaySyncAt: 0,
      lastRelayStatus: 'Not synced yet'
    };

    var pUi = {
      guideOpen: false,
      showSecrets: false,
      subActive: false,
      subEndpointShort: '',
      triggerSupported: (' TimestampTrigger' in window) || ('TimestampTrigger' in self),
      busySub: false,
      busySync: false,
      lastQueueFp: '',
      clearArmed: false
    };

    function loadVault() {
      try {
        var raw = window.localStorage ? window.localStorage.getItem(PUSH_VAULT_KEY) : null;
        var parsed = raw ? JSON.parse(raw) : {};
        return Object.assign({}, DEFAULT_VAULT, parsed || {});
      } catch (e) {
        return Object.assign({}, DEFAULT_VAULT);
      }
    }

    function saveVault(v) {
      try {
        if (window.localStorage) {
          window.localStorage.setItem(PUSH_VAULT_KEY, JSON.stringify(v));
        }
      } catch (e) {}
    }

    var vault = loadVault();

    function hmToMin(hm, fallback) {
      var m = /^(\d{2}):(\d{2})$/.exec(String(hm || ''));
      if (!m) return fallback;
      return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    }

    function isWithinQuietHours(optDate) {
      if (!vault.quietEnabled) return false;
      var dt = optDate || new Date();
      var curM = dt.getHours() * 60 + dt.getMinutes();
      var qS = hmToMin(vault.quietStart, 1335); /* 22:15 */
      var qE = hmToMin(vault.quietEnd, 360);    /* 06:00 */
      if (qS === qE) return false;
      if (qS > qE) {
        return (curM >= qS || curM < qE);
      }
      return (curM >= qS && curM < qE);
    }

    /* Base64URL <-> Uint8Array helpers for VAPID keys */
    function b64UrlToUint8Array(base64String) {
      var clean = String(base64String || '').trim().replace(/=+$/, '');
      var padding = '='.repeat((4 - (clean.length % 4)) % 4);
      var base64 = (clean + padding).replace(/-/g, '+').replace(/_/g, '/');
      var rawData = window.atob(base64);
      var outputArray = new Uint8Array(rawData.length);
      for (var i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }
      return outputArray;
    }

    function bytesToB64Url(bytes) {
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return window.btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    function randomTokenHex(lenBytes) {
      var arr = new Uint8Array(lenBytes || 16);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
      else for (var i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
      return Array.prototype.map.call(arr, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }

    /* 1-Click Browser WebCrypto ECDSA P-256 VAPID Keypair Generator (Zero CLI needed!) */
    function generateVapidKeypairInBrowser() {
      if (!window.crypto || !window.crypto.subtle) {
        TELC.showToast('WebCrypto Unavailable', 'Requires HTTPS or localhost.', false);
        return;
      }
      window.crypto.subtle.generateKey(
        { name: 'ECDSA', namedCurve: 'P-256' },
        true,
        ['sign', 'verify']
      ).then(function (kp) {
        return Promise.all([
          window.crypto.subtle.exportKey('raw', kp.publicKey),
          window.crypto.subtle.exportKey('jwk', kp.privateKey)
        ]);
      }).then(function (res) {
        var pubRaw = new Uint8Array(res[0]); /* 65-byte uncompressed P-256 point */
        var privJwk = res[1] || {};
        vault.vapidPublicKey = bytesToB64Url(pubRaw);
        vault.vapidPrivateKey = String(privJwk.d || '');
        if (!vault.authSecret) vault.authSecret = 'sf_' + randomTokenHex(16);
        saveVault(vault);
        TELC.renderMain();
        TELC.showToast('🔑 VAPID Keypair Generated!', 'Saved in isolated local vault. Copy keys into your Cloudflare Worker.', false);
      }).catch(function (err) {
        TELC.showToast('Key Generation Error', err && err.message ? err.message : String(err), false);
      });
    }

    /* Inspect existing Service Worker PushManager subscription */
    function refreshSubscriptionStatus() {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
      navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription();
      }).then(function (sub) {
        pUi.subActive = Boolean(sub);
        if (sub) {
          var js = sub.toJSON ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
          vault.subJson = js;
          var ep = String(js.endpoint || '');
          pUi.subEndpointShort = ep ? ('…' + ep.slice(-26)) : 'Subscribed';
          saveVault(vault);
        } else {
          pUi.subEndpointShort = '';
        }
        if (TELC.state && TELC.state.activeTab === 'settings' && TELC.state.settingsSubTab === 'push') {
          TELC.renderMain();
        }
      }).catch(function () {});
    }

    function subscribeWebPush() {
      if (pUi.busySub) return;
      syncVaultInputsFromDom();
      if (!vault.vapidPublicKey) {
        TELC.showToast('Generate or Paste VAPID Public Key First', 'Tap "🔑 1-Click Generate VAPID Keys" below first!', false);
        return;
      }
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        TELC.showToast('Web Push Unsupported Here', 'Install Standfest to your Home Screen / open over HTTPS in Chrome.', false);
        return;
      }
      pUi.busySub = true;
      TELC.renderMain();

      TELC.requestNotificationPermission(function (perm) {
        if (perm !== 'granted') {
          pUi.busySub = false;
          TELC.renderMain();
          TELC.showToast('Permission Needed', 'Grant OS Notification permission first.', false);
          return;
        }
        navigator.serviceWorker.ready.then(function (reg) {
          return reg.pushManager.getSubscription().then(function (existing) {
            if (existing) return existing.unsubscribe().then(function () { return reg; });
            return reg;
          });
        }).then(function (reg) {
          var appKey = b64UrlToUint8Array(vault.vapidPublicKey);
          return reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: appKey
          });
        }).then(function (sub) {
          pUi.busySub = false;
          pUi.subActive = true;
          vault.subJson = sub.toJSON ? sub.toJSON() : JSON.parse(JSON.stringify(sub));
          pUi.subEndpointShort = '…' + String(vault.subJson.endpoint || '').slice(-26);
          saveVault(vault);
          recordHistory('Web Push Subscribed', pUi.subEndpointShort, 'PushManager ✓');
          syncPushQueueToRelay(true);
          TELC.renderMain();
          TELC.showToast('🟢 Phone Web Push Subscribed!', 'Active endpoint registered in your isolated vault.', false);
        }).catch(function (err) {
          pUi.busySub = false;
          TELC.renderMain();
          TELC.showToast('Push Subscribe Error', err && err.message ? err.message : String(err), false);
        });
      });
    }

    function unsubscribeWebPush() {
      if (!('serviceWorker' in navigator)) return;
      navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription();
      }).then(function (sub) {
        if (sub) return sub.unsubscribe();
      }).then(function () {
        pUi.subActive = false;
        pUi.subEndpointShort = '';
        vault.subJson = null;
        saveVault(vault);
        TELC.renderMain();
        TELC.showToast('🔕 Web Push Unsubscribed', 'Removed device push subscription.', false);
      }).catch(function () {});
    }

    /* Build upcoming background notification queue for Today (Schedule + Timer + 20:00 Devo + Birthdays) */
    function buildUpcomingNotificationQueue() {
      var now = new Date();
      var nowMs = now.getTime();
      var tIso = getTodayId();
      var items = [];

      function dateAtTodayMin(totalMin) {
        var base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        return new Date(base.getTime() + totalMin * 60000);
      }

      /* 1. Schedule Block Start/End Transitions & 20:00 Family Devo */
      var dObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (TELC.DaySolver && dObj && dObj.id === tIso) {
        var solved = TELC.DaySolver.getLastSolved(tIso) || TELC.DaySolver.solve(dObj);
        (solved.activeBlocks || []).forEach(function (b) {
          if (b.isDone) return;
          var sDt = dateAtTodayMin(b.startMin);
          var eDt = dateAtTodayMin(b.endMin);
          if (vault.catSchedule && TELC.state.alertOnStart && sDt.getTime() > nowMs + 15000 && !isWithinQuietHours(sDt)) {
            items.push({
              id: 'blk_s_' + tIso + '_' + b.id + '_' + b.startMin,
              fireAtMs: sDt.getTime(),
              title: '▶ Starting (' + b.startHm + '): ' + b.title,
              body: (b.dur || 30) + 'm block • Tap to open or mark complete.',
              tag: 'sf-start-' + b.id,
              tab: b.jTab || 'command',
              blockId: b.id,
              dayId: tIso
            });
          }
          if (vault.catSchedule && TELC.state.alertOnEnd && eDt.getTime() > nowMs + 15000 && !isWithinQuietHours(eDt)) {
            items.push({
              id: 'blk_e_' + tIso + '_' + b.id + '_' + b.endMin,
              fireAtMs: eDt.getTime(),
              title: '✓ Block Complete (' + b.endLabel + '): ' + b.title,
              body: 'Finished at ' + b.endLabel + '. Ready for transition or break.',
              tag: 'sf-end-' + b.id,
              tab: 'command',
              blockId: b.id,
              dayId: tIso
            });
          }
        });

        /* Explicit 20:00 Family Devotional gentle chime/push if enabled */
        if (vault.catFamilyDevo) {
          var cfg = (TELC.getDayConfig && TELC.getDayConfig(dObj)) || {};
          var famMin = hmToMin(cfg.famDevoTime || '20:00', 1200);
          var famDt = dateAtTodayMin(famMin);
          var bDone = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[tIso]) || {};
          if (!bDone.faith_fam_devo && famDt.getTime() > nowMs + 15000 && !isWithinQuietHours(famDt)) {
            var fPassage = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(dObj, 'family').scripture : (dObj.scripture || 'Scripture');
            items.push({
              id: 'fam_devo_' + tIso + '_' + famMin,
              fireAtMs: famDt.getTime(),
              title: '👨‍👩‍👦‍👦 ' + (cfg.famDevoTime || '20:00') + ' Family Devotional Space',
              body: 'Gather with Christelle, Juandré, Divan & Daniel for ' + fPassage + '.',
              tag: 'sf-fam-devo',
              tab: 'faith',
              blockId: 'faith_fam_devo',
              dayId: tIso
            });
          }
        }
      }

      /* 2. Active Focus / Countdown Timer Completion */
      if (vault.catTimer && TELC.activeTimer && TELC.activeTimer.running && TELC.activeTimer.endAtMs > nowMs + 3000) {
        var tEndDt = new Date(TELC.activeTimer.endAtMs);
        if (!isWithinQuietHours(tEndDt)) {
          items.push({
            id: 'timer_' + Math.round(TELC.activeTimer.endAtMs / 1000),
            fireAtMs: TELC.activeTimer.endAtMs,
            title: '⏱️ Focus Timer Complete!',
            body: (TELC.activeTimer.label || 'Focus block') + ' finished.',
            tag: 'sf-timer-done',
            tab: TELC.state.activeTab || 'command'
          });
        }
      }

      /* 3. Smart 30-Day Weekly & Mandatory T-1 Birthday Countdown Alerts (08:30 Morning Delivery) */
      if (vault.catBirthdays && TELC.FamilyBirthdays && typeof TELC.FamilyBirthdays.getPendingAlerts === 'function') {
        var bAlerts = TELC.FamilyBirthdays.getPendingAlerts(tIso);
        var bdayFireDt = dateAtTodayMin(510); /* 08:30 */
        if (bdayFireDt.getTime() <= nowMs) {
          bdayFireDt = new Date(nowMs + 90000); /* 90s after sync if opened later in the day */
        }
        if (!isWithinQuietHours(bdayFireDt)) {
          bAlerts.forEach(function (al) {
            items.push({
              id: 'bday_' + tIso + '_' + al.timeline.prepKey + '_' + al.bucketId,
              fireAtMs: bdayFireDt.getTime(),
              title: al.title,
              body: al.body,
              tag: 'sf-bday-' + al.timeline.member.id,
              tab: 'family'
            });
          });
        }
      }

      /* 4. v24.0 AI Teacher Smart Checkpoints (12A) + Hourly-While-Behind Prompts (12B) */
      if (vault.catTeacherCoach !== false && typeof TELC.v240GetCoachPrioritySnapshot === 'function') {
        var snap = TELC.v240GetCoachPrioritySnapshot();
        if (snap && !snap.isLifeOnly && !snap.coachQuiet && snap.targetMin >= 30) {
          var cutoffM = (snap.meta && snap.meta.studyCutoffMin) ? Number(snap.meta.studyCutoffMin) : 1095;
          var safeStopM = Math.max(780, cutoffM - 30); /* Stop nudges 30m before 18:15 Family Sanctuary! */

          /* 12A: Smart Daily Checkpoints (12:15 Midday, 15:15 Afternoon, 17:00 Final Push) */
          if (snap.pct < 85 || snap.prio !== 'happy') {
            [[735, 'Midday Pace Check'], [915, 'Afternoon Study Rescue'], [1020, 'Pre-Dinner Final Sprint']].forEach(function (cp) {
              if (cp[0] > safeStopM) return;
              var cpDt = dateAtTodayMin(cp[0]);
              if (cpDt.getTime() > nowMs + 60000 && !isWithinQuietHours(cpDt)) {
                items.push({
                  id: 'tcoach_cp_' + tIso + '_' + cp[0],
                  fireAtMs: cpDt.getTime(),
                  title: '🎓 AI Teacher • ' + cp[1] + ' (' + snap.loggedMin + '/' + snap.targetMin + 'm)',
                  body: snap.remStudyMin > 0
                    ? (snap.remStudyMin + 'm remaining before ' + (snap.meta.studyCutoffHm || '18:15') + ' Sanctuary — knock out 1 focused block next!')
                    : 'Keep your 60/25/15 momentum rolling before dinner!',
                  tag: 'sf-teacher-cp-' + cp[0],
                  tab: 'command'
                });
              }
            });
          }

          /* 12B: Hourly-While-Behind Nudges (+60m & +120m while 🔴 Critical or 🟠 Important) */
          if (snap.prio === 'critical' || snap.prio === 'important') {
            [60, 120].forEach(function (addM) {
              var fireMs = nowMs + addM * 60000;
              var fDt = new Date(fireMs);
              var fHm = fDt.getHours() * 60 + fDt.getMinutes();
              if (fHm >= 540 && fHm <= safeStopM && !isWithinQuietHours(fDt)) {
                var hrBucket = fDt.getHours();
                items.push({
                  id: 'tcoach_hr_' + tIso + '_' + hrBucket,
                  fireAtMs: fireMs,
                  title: (snap.prio === 'critical' ? '🔴 ' : '🟠 ') + 'AI Teacher Nudge (' + snap.pct + '% • ' + snap.loggedMin + '/' + snap.targetMin + 'm)',
                  body: snap.reasonShort + ' — Open Standfest to Catch Back or complete 25m now!',
                  tag: 'sf-teacher-hourly',
                  tab: 'command'
                });
              }
            });
          }
        }
      }

      items.sort(function (a, b) { return a.fireAtMs - b.fireAtMs; });
      return items.slice(0, 24);
    }

    /* Schedule local Chromium TimestampTrigger notifications where supported by Android flags */
    function scheduleLocalTimestampTriggers(queue) {
      if (!vault.useLocalTriggers || !('TimestampTrigger' in window)) return;
      if (!('serviceWorker' in navigator) || getDetailedNotifStatus().perm !== 'granted') return;
      navigator.serviceWorker.ready.then(function (reg) {
        if (!reg || typeof reg.showNotification !== 'function') return;
        queue.slice(0, 10).forEach(function (it) {
          try {
            reg.showNotification(it.title, {
              body: it.body,
              tag: it.tag,
              icon: './icon-192.png',
              badge: './icon-192.png',
              showTrigger: new window.TimestampTrigger(it.fireAtMs),
              data: { url: './index.html', tab: it.tab || 'command', blockId: it.blockId || '', dayId: it.dayId || '' }
            });
          } catch (e) {}
        });
      }).catch(function () {});
    }

    /* Sync Upcoming Notification Queue to Private Cloudflare Worker Web Push Relay */
    function syncPushQueueToRelay(forceManual) {
      var queue = buildUpcomingNotificationQueue();
      scheduleLocalTimestampTriggers(queue);

      var cleanUrl = String(vault.relayUrl || '').trim().replace(/\/+$/, '');
      if (!cleanUrl || !vault.subJson || !vault.subJson.endpoint) {
        if (forceManual) {
          TELC.showToast('Configure Relay URL & Subscribe First', 'Deploy your free Cloudflare Worker, paste its URL, and tap Subscribe Phone Push.', false);
        }
        return;
      }
      var fp = JSON.stringify(queue.map(function (q) { return q.id + ':' + q.fireAtMs; }));
      if (!forceManual && fp === pUi.lastQueueFp) return;
      pUi.lastQueueFp = fp;

      if (forceManual) { pUi.busySync = true; TELC.renderMain(); }

      window.fetch(cleanUrl + '/sync-queue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Standfest-Secret': String(vault.authSecret || '')
        },
        body: JSON.stringify({
          subscription: vault.subJson,
          items: queue,
          clientNowMs: Date.now()
        })
      }).then(function (r) {
        if (!r.ok) throw new Error('Relay HTTP ' + r.status);
        return r.json();
      }).then(function (res) {
        pUi.busySync = false;
        vault.lastRelaySyncAt = Date.now();
        vault.lastRelayStatus = 'Synced ' + queue.length + ' queued reminder(s) ✓';
        saveVault(vault);
        if (forceManual) {
          TELC.renderMain();
          TELC.showToast('☁️ Background Push Queue Synced!', queue.length + ' upcoming reminder(s) armed on your Cloudflare Worker.', false);
        }
      }).catch(function (err) {
        pUi.busySync = false;
        vault.lastRelayStatus = 'Relay Error: ' + (err && err.message ? err.message : 'failed');
        saveVault(vault);
        if (forceManual) {
          TELC.renderMain();
          TELC.showToast('Relay Sync Failed', vault.lastRelayStatus, false);
        }
      });
    }

    /* 5-Second Lock-Screen Background Test (Works BOTH via Cloudflare Relay AND Offline Service Worker!) */
    function runFiveSecondBackgroundTest() {
      syncVaultInputsFromDom();
      TELC.requestNotificationPermission(function (perm) {
        if (perm !== 'granted') {
          TELC.showToast('Enable OS Permission First', 'Allow notifications in Chrome / Android Settings.', false);
          return;
        }
        var cleanUrl = String(vault.relayUrl || '').trim().replace(/\/+$/, '');
        if (cleanUrl && vault.subJson && vault.subJson.endpoint) {
          window.fetch(cleanUrl + '/test-push', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Standfest-Secret': String(vault.authSecret || '')
            },
            body: JSON.stringify({
              subscription: vault.subJson,
              delayMs: 5000,
              payload: {
                title: '📲 Standfest Cloud Web Push Test ✓',
                body: 'Delivered via VAPID Web Push while your screen was locked!',
                tag: 'sf-vapid-test',
                tab: 'command'
              }
            })
          }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            recordHistory('5s VAPID Cloud Test', 'Queued on Worker', 'Cloud Push ✓');
          }).catch(function () {
            sendLocalSwDelayedTest();
          });
        } else {
          sendLocalSwDelayedTest();
        }
        TELC.showToast('🔒 Lock Your Phone Screen Now! (5s)', 'Background test notification will fire on your lock screen in 5 seconds…', false);
      });
    }

    function sendLocalSwDelayedTest() {
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SW_DELAYED_NOTIFY',
          delayMs: 5000,
          title: '📲 Standfest Background SW Test ✓',
          body: 'Service Worker background notification + action buttons working!',
          tag: 'sf-sw-bg-test',
          data: { url: './index.html', tab: 'command' }
        });
        recordHistory('5s SW Background Test', 'Sent via Service Worker waitUntil', 'SW Handoff ✓');
      } else {
        setTimeout(function () {
          dispatchSystemNotification('📲 Standfest 5s Test ✓', 'Local fallback notification delivered.', 'sf-local-test');
        }, 5000);
      }
    }

    /* Respect Quiet Hours inside foreground dispatchSystemNotification & handle visibility catch-up */
    var _lastHiddenAt = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        _lastHiddenAt = Date.now();
        /* Hand off active countdown timer to SW if finishing within 2 minutes */
        if (vault.catTimer && TELC.activeTimer && TELC.activeTimer.running) {
          var remMs = TELC.activeTimer.endAtMs - Date.now();
          if (remMs > 1000 && remMs <= 120000 && 'serviceWorker' in navigator && navigator.serviceWorker.controller && !isWithinQuietHours()) {
            navigator.serviceWorker.controller.postMessage({
              type: 'SW_DELAYED_NOTIFY',
              delayMs: remMs,
              title: '⏱️ Focus Timer Complete!',
              body: (TELC.activeTimer.label || 'Focus block') + ' finished.',
              tag: 'sf-timer-done',
              data: { url: './index.html', tab: TELC.state.activeTab || 'command' }
            });
          }
        }
        syncPushQueueToRelay(false);
      } else if (document.visibilityState === 'visible' && _lastHiddenAt > 0) {
        /* Catch-up check when unlocking phone if no Web Push relay was configured */
        if (!isWithinQuietHours()) {
          checkScheduleAlerts();
        }
      }
    });

    /* Handle Service Worker notification action messages (`PUSH_SNOOZE_10M` & `PUSH_MARK_DONE`) */
    if ('serviceWorker' in navigator && navigator.serviceWorker.addEventListener) {
      navigator.serviceWorker.addEventListener('message', function (ev) {
        var msg = ev.data || {};
        if (msg.type === 'PUSH_SNOOZE_10M') {
          TELC.snoozedAlerts.push({
            fireAtMs: Date.now() + 600000,
            title: '⏰ Snoozed: ' + (msg.title || 'Reminder'),
            subtitle: msg.body || ''
          });
          syncPushQueueToRelay(false);
          origShowToast('⏰ Snoozed 10 Minutes', 'Queued follow-up reminder in 10m.', false);
        } else if (msg.type === 'PUSH_MARK_DONE' && msg.blockId) {
          var dId = msg.dayId || getTodayId();
          TELC.state.dayBlocksDone = TELC.state.dayBlocksDone || {};
          TELC.state.dayBlocksDone[dId] = TELC.state.dayBlocksDone[dId] || {};
          TELC.state.dayBlocksDone[dId][msg.blockId] = true;
          TELC.saveState(true);
          TELC.renderMain();
          origShowToast('✓ Marked Complete from Notification', msg.blockId + ' checked off for ' + dId + '.', false);
        }
      });
    }

    /* Also check URL query parameter `?sfDoneBlock=...` when opened cold from a notification action */
    try {
      var uParams = new URLSearchParams(window.location.search || '');
      var doneBid = uParams.get('sfDoneBlock');
      if (doneBid) {
        var doneDay = uParams.get('sfDay') || getTodayId();
        setTimeout(function () {
          if (TELC.state) {
            TELC.state.dayBlocksDone = TELC.state.dayBlocksDone || {};
            TELC.state.dayBlocksDone[doneDay] = TELC.state.dayBlocksDone[doneDay] || {};
            TELC.state.dayBlocksDone[doneDay][doneBid] = true;
            TELC.saveState(true);
            TELC.renderMain();
          }
          if (window.history && window.history.replaceState) {
            window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
          }
        }, 350);
      }
    } catch (e) {}

    /* Auto-resync push queue whenever schedule/birthday state saves */
    if (typeof TELC.saveState === 'function' && !TELC.saveState._v237PushHook) {
      var _prevSave10 = TELC.saveState;
      var _pushSaveTimer = null;
      var _wrapSave10 = function () {
        var r = _prevSave10.apply(TELC, arguments);
        clearTimeout(_pushSaveTimer);
        _pushSaveTimer = setTimeout(function () { syncPushQueueToRelay(false); }, 1800);
        return r;
      };
      _wrapSave10._v237PushHook = true;
      TELC.saveState = _wrapSave10;
    }

    /* Zero-Dependency RFC 8291 (aes128gcm) + RFC 8292 (VAPID ES256) Cloudflare Worker Generator */
    function buildCloudflareWorkerSource() {
      var pub = vault.vapidPublicKey || 'PASTE_YOUR_VAPID_PUBLIC_KEY_HERE';
      var priv = vault.vapidPrivateKey || 'PASTE_YOUR_VAPID_PRIVATE_KEY_D_HERE';
      var sec = vault.authSecret || ('sf_' + randomTokenHex(16));
      var subj = vault.vapidSubject || 'mailto:standfest@example.com';

      return [
        '/**',
        ' * Standfest v23.7 — Zero-Cost Personal Web Push Relay (Cloudflare Worker)',
        ' * 100% Zero Dependencies • Native WebCrypto RFC 8292 VAPID (ES256) + RFC 8291 (aes128gcm)',
        ' *',
        ' * QUICK 4-STEP FREE SETUP (Cloudflare Free Tier — 100,000 req/day, $0/month):',
        ' *  1. In Cloudflare Dashboard -> Workers & Pages -> KV, create a KV Namespace named `STANDFEST_PUSH_KV`.',
        ' *  2. Create a new Worker (e.g. `standfest-push`), paste this entire file, and click Deploy.',
        ' *  3. In Worker -> Settings -> Bindings, bind KV Namespace variable `PUSH_KV` -> `STANDFEST_PUSH_KV`.',
        ' *     (Recommended: move VAPID_PRIVATE_KEY & AUTH_SECRET to Worker -> Settings -> Variables/Secrets).',
        ' *  4. In Worker -> Settings -> Triggers -> Cron Triggers, add `* * * * *` (every 1 minute).',
        ' */',
        '',
        'const DEFAULT_VAPID_PUBLIC = ' + JSON.stringify(pub) + ';',
        'const DEFAULT_VAPID_PRIVATE_D = ' + JSON.stringify(priv) + ';',
        'const DEFAULT_AUTH_SECRET = ' + JSON.stringify(sec) + ';',
        'const DEFAULT_SUBJECT = ' + JSON.stringify(subj) + ';',
        '',
        'const CORS_HEADERS = {',
        '  "Access-Control-Allow-Origin": "*",',
        '  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",',
        '  "Access-Control-Allow-Headers": "Content-Type, X-Standfest-Secret"',
        '};',
        '',
        'function b64uToBytes(b64u) {',
        '  const s = String(b64u || "").replace(/-/g, "+").replace(/_/g, "/");',
        '  const pad = "=".repeat((4 - (s.length % 4)) % 4);',
        '  const bin = atob(s + pad);',
        '  const out = new Uint8Array(bin.length);',
        '  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);',
        '  return out;',
        '}',
        '',
        'function bytesToB64u(bytes) {',
        '  let bin = "";',
        '  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);',
        '  return btoa(bin).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");',
        '}',
        '',
        'function concatBytes(...arrays) {',
        '  const total = arrays.reduce((acc, a) => acc + a.length, 0);',
        '  const out = new Uint8Array(total);',
        '  let off = 0;',
        '  for (const a of arrays) { out.set(a, off); off += a.length; }',
        '  return out;',
        '}',
        '',
        'async function hkdfExtractAndExpand(salt, ikm, infoBytes, len) {',
        '  const keySalt = await crypto.subtle.importKey("raw", salt, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);',
        '  const prk = new Uint8Array(await crypto.subtle.sign("HMAC", keySalt, ikm));',
        '  const keyPrk = await crypto.subtle.importKey("raw", prk, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);',
        '  const okm = new Uint8Array(await crypto.subtle.sign("HMAC", keyPrk, concatBytes(infoBytes, new Uint8Array([1]))));',
        '  return okm.slice(0, len);',
        '}',
        '',
        'async function createVapidJwt(endpoint, pubB64u, privDB64u, subject) {',
        '  const u = new URL(endpoint);',
        '  const aud = u.protocol + "//" + u.host;',
        '  const pubRaw = b64uToBytes(pubB64u);',
        '  const x = bytesToB64u(pubRaw.slice(1, 33));',
        '  const y = bytesToB64u(pubRaw.slice(33, 65));',
        '  const jwk = { kty: "EC", crv: "P-256", x, y, d: privDB64u, ext: true };',
        '  const ecKey = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);',
        '  const enc = new TextEncoder();',
        '  const hdr = bytesToB64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));',
        '  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;',
        '  const pay = bytesToB64u(enc.encode(JSON.stringify({ aud, exp, sub: subject })));',
        '  const unsigned = hdr + "." + pay;',
        '  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, ecKey, enc.encode(unsigned)));',
        '  return unsigned + "." + bytesToB64u(sig);',
        '}',
        '',
        'async function encryptWebPushAes128Gcm(subscription, payloadStr) {',
        '  const enc = new TextEncoder();',
        '  const uaPubRaw = b64uToBytes(subscription.keys.p256dh);',
        '  const authSecret = b64uToBytes(subscription.keys.auth);',
        '  const uaPubKey = await crypto.subtle.importKey("raw", uaPubRaw, { name: "ECDH", namedCurve: "P-256" }, true, []);',
        '  const asPair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);',
        '  const asPubRaw = new Uint8Array(await crypto.subtle.exportKey("raw", asPair.publicKey));',
        '  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaPubKey }, asPair.privateKey, 256));',
        '  const keyInfo = concatBytes(enc.encode("WebPush: info\\0"), uaPubRaw, asPubRaw);',
        '  const ikm = await hkdfExtractAndExpand(authSecret, sharedSecret, keyInfo, 32);',
        '  const salt = crypto.getRandomValues(new Uint8Array(16));',
        '  const cek = await hkdfExtractAndExpand(salt, ikm, enc.encode("Content-Encoding: aes128gcm\\0"), 16);',
        '  const nonce = await hkdfExtractAndExpand(salt, ikm, enc.encode("Content-Encoding: nonce\\0"), 12);',
        '  const aesKey = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);',
        '  const paddedPlain = concatBytes(enc.encode(payloadStr), new Uint8Array([2]));',
        '  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aesKey, paddedPlain));',
        '  const rs = new Uint8Array([0, 0, 16, 0]);',
        '  const idLen = new Uint8Array([asPubRaw.length]);',
        '  return concatBytes(salt, rs, idLen, asPubRaw, cipher);',
        '}',
        '',
        'async function sendWebPush(env, subscription, payloadObj) {',
        '  const pub = env.VAPID_PUBLIC_KEY || DEFAULT_VAPID_PUBLIC;',
        '  const priv = env.VAPID_PRIVATE_KEY || DEFAULT_VAPID_PRIVATE_D;',
        '  const subj = env.VAPID_SUBJECT || DEFAULT_SUBJECT;',
        '  const jwt = await createVapidJwt(subscription.endpoint, pub, priv, subj);',
        '  const bodyBytes = await encryptWebPushAes128Gcm(subscription, JSON.stringify(payloadObj));',
        '  const resp = await fetch(subscription.endpoint, {',
        '    method: "POST",',
        '    headers: {',
        '      "Authorization": "vapid t=" + jwt + ", k=" + pub,',
        '      "Content-Encoding": "aes128gcm",',
        '      "Content-Type": "application/octet-stream",',
        '      "TTL": "3600",',
        '      "Urgency": "high"',
        '    },',
        '    body: bodyBytes',
        '  });',
        '  return resp.status;',
        '}',
        '',
        'async function dispatchDueAlerts(env) {',
        '  if (!env.PUSH_KV) return { sent: 0, note: "Bind PUSH_KV namespace" };',
        '  const raw = await env.PUSH_KV.get("queue_v1");',
        '  if (!raw) return { sent: 0 };',
        '  const state = JSON.parse(raw);',
        '  if (!state.subscription || !Array.isArray(state.items)) return { sent: 0 };',
        '  const now = Date.now();',
        '  const fired = state.fired || {};',
        '  let sent = 0;',
        '  const remaining = [];',
        '  for (const item of state.items) {',
        '    if (fired[item.id]) continue;',
        '    if (item.fireAtMs <= now + 25000 && item.fireAtMs >= now - 15 * 60000) {',
        '      await sendWebPush(env, state.subscription, item);',
        '      fired[item.id] = now;',
        '      sent++;',
        '    } else if (item.fireAtMs > now) {',
        '      remaining.push(item);',
        '    }',
        '  }',
        '  await env.PUSH_KV.put("queue_v1", JSON.stringify({ subscription: state.subscription, items: remaining, fired }));',
        '  return { sent, remaining: remaining.length };',
        '}',
        '',
        'export default {',
        '  async fetch(request, env, ctx) {',
        '    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });',
        '    const url = new URL(request.url);',
        '    if (url.pathname === "/health") {',
        '      return new Response(JSON.stringify({ ok: true, kvBound: Boolean(env.PUSH_KV) }), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });',
        '    }',
        '    const expectedSec = env.AUTH_SECRET || DEFAULT_AUTH_SECRET;',
        '    if (expectedSec && request.headers.get("X-Standfest-Secret") !== expectedSec) {',
        '      return new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), { status: 401, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });',
        '    }',
        '    if (request.method === "POST" && url.pathname === "/sync-queue") {',
        '      const data = await request.json();',
        '      let fired = {};',
        '      if (env.PUSH_KV) {',
        '        const prev = await env.PUSH_KV.get("queue_v1");',
        '        if (prev) { try { fired = JSON.parse(prev).fired || {}; } catch (e) {} }',
        '        await env.PUSH_KV.put("queue_v1", JSON.stringify({ subscription: data.subscription, items: data.items || [], fired }));',
        '      }',
        '      return new Response(JSON.stringify({ ok: true, queued: (data.items || []).length }), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });',
        '    }',
        '    if (request.method === "POST" && url.pathname === "/test-push") {',
        '      const data = await request.json();',
        '      const delay = Math.max(0, Math.min(25000, Number(data.delayMs) || 5000));',
        '      ctx.waitUntil((async () => {',
        '        if (delay > 0) await new Promise((r) => setTimeout(r, delay));',
        '        await sendWebPush(env, data.subscription, data.payload || { title: "Standfest Web Push ✓", body: "Lock-screen delivery confirmed!" });',
        '      })());',
        '      return new Response(JSON.stringify({ ok: true, scheduledInMs: delay }), { headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });',
        '    }',
        '    return new Response("Standfest Push Relay Active", { headers: CORS_HEADERS });',
        '  },',
        '  async scheduled(event, env, ctx) {',
        '    ctx.waitUntil(dispatchDueAlerts(env));',
        '  }',
        '};',
        ''
      ].join('\n');
    }

    function downloadCloudflareWorkerFile() {
      syncVaultInputsFromDom();
      var code = buildCloudflareWorkerSource();
      var blob = new Blob([code], { type: 'application/javascript;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'standfest-push-worker.js';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      TELC.showToast('⬇️ Downloaded standfest-push-worker.js', 'Pre-filled with your VAPID keys! Follow the 4-step free Cloudflare guide.', false);
    }

    function syncVaultInputsFromDom() {
      var g = function (id) { var e = document.getElementById(id); return e ? e.value : null; };
      if (g('mp4-relay-url') !== null) vault.relayUrl = g('mp4-relay-url').trim();
      if (g('mp4-auth-sec') !== null) vault.authSecret = g('mp4-auth-sec').trim();
      if (g('mp4-vapid-pub') !== null) vault.vapidPublicKey = g('mp4-vapid-pub').trim();
      if (g('mp4-vapid-priv') !== null) vault.vapidPrivateKey = g('mp4-vapid-priv').trim();
      if (g('mp4-quiet-start') !== null) vault.quietStart = g('mp4-quiet-start');
      if (g('mp4-quiet-end') !== null) vault.quietEnd = g('mp4-quiet-end');
      saveVault(vault);
    }

    function renderMobilePushSettingsPanel() {
      var info = getDetailedNotifStatus();
      var queue = buildUpcomingNotificationQueue();
      var quietNow = isWithinQuietHours();

      return '<div class="space-y-3 text-xs">' +
        /* 1. Status & 5-Second Lock-Screen Test Card */
        '<div class="cd !border-indigo-300 bg-gradient-to-br from-indigo-50/70 via-white to-emerald-50/40 space-y-2.5">' +
          '<div class="flex flex-wrap items-start justify-between gap-2">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg ' + (info.perm === 'granted' ? 'bg-emerald-600 text-white' : 'bg-amber-400 text-slate-950') + '">OS Permission: ' + esc(info.perm) + '</span>' +
                '<span class="tg ' + (pUi.subActive ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700') + '">' + (pUi.subActive ? ('🟢 Web Push Active ' + esc(pUi.subEndpointShort)) : '⚪ Web Push Not Subscribed') + '</span>' +
                '<span class="tg ' + (quietNow ? 'bg-slate-800 text-amber-300' : 'bg-emerald-100 text-emerald-900') + '">' + (quietNow ? ('🌙 Quiet Hours Active (' + esc(vault.quietStart) + '–' + esc(vault.quietEnd) + ')') : ('🔔 Active Window • ' + queue.length + ' Queued Today')) + '</span>' +
              '</div>' +
              '<h3 class="text-sm font-extrabold text-slate-900 mt-1.5">📲 Mobile Background Push Notifications &amp; Lock-Screen Delivery</h3>' +
              '<p class="text-[11px] text-slate-600">Delivers schedule transitions, focus timers, 20:00 Family Devo &amp; 30-day/T-1 birthday reminders even when your phone screen is off.</p>' +
            '</div>' +
            '<div class="flex flex-wrap gap-1.5 shrink-0">' +
              (info.perm !== 'granted' ? '<button type="button" data-act="req-notif-diag" class="ba !py-1.5 !px-3">🔔 1. Grant OS Permission</button>' : '') +
              '<button type="button" data-act="mp4-test-5s" class="bp !py-1.5 !px-3">📲 Send 5-Second Lock-Screen Test</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* 2. Quiet Hours & Alert Categories */
        '<div class="cd space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<label class="inline-flex items-center gap-2 font-extrabold text-slate-900 cursor-pointer">' +
              '<input type="checkbox" data-mp4-bool="quietEnabled" ' + (vault.quietEnabled ? 'checked' : '') + ' />' +
              '<span>🌙 Protect Quiet Hours (Silence non-urgent alerts during sleep)</span>' +
            '</label>' +
            '<div class="flex items-center gap-1.5">' +
              '<input id="mp4-quiet-start" type="time" value="' + esc(vault.quietStart) + '" class="in !w-auto font-mono !py-1" />' +
              '<span class="text-slate-400 font-bold">&rarr;</span>' +
              '<input id="mp4-quiet-end" type="time" value="' + esc(vault.quietEnd) + '" class="in !w-auto font-mono !py-1" />' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">' +
            '<label class="sc flex items-center gap-2 cursor-pointer font-bold"><input type="checkbox" data-mp4-bool="catSchedule" ' + (vault.catSchedule ? 'checked' : '') + ' /> <span>⏱️ Schedule Block Start &amp; End Transitions</span></label>' +
            '<label class="sc flex items-center gap-2 cursor-pointer font-bold"><input type="checkbox" data-mp4-bool="catTimer" ' + (vault.catTimer ? 'checked' : '') + ' /> <span>⏳ Focus &amp; Break Countdown Timer Done</span></label>' +
            '<label class="sc flex items-center gap-2 cursor-pointer font-bold"><input type="checkbox" data-mp4-bool="catBirthdays" ' + (vault.catBirthdays ? 'checked' : '') + ' /> <span>🎂 Birthday &amp; Anniversary Countdown (Weekly + T-1)</span></label>' +
            '<label class="sc flex items-center gap-2 cursor-pointer font-bold"><input type="checkbox" data-mp4-bool="catFamilyDevo" ' + (vault.catFamilyDevo ? 'checked' : '') + ' /> <span>👨‍👩‍👦‍👦 20:00 Family Devotional Reminder</span></label>' +
            '<label class="sc sm:col-span-2 flex items-center gap-2 cursor-pointer font-bold !border-indigo-300"><input type="checkbox" data-mp4-bool="catTeacherCoach" ' + (vault.catTeacherCoach !== false ? 'checked' : '') + ' /> <span>🎓 AI Teacher Pace Prompts (Smart Checkpoints + Hourly While Behind) &amp; Encouragement Celebrations</span></label>' +
          '</div>' +
        '</div>' +

        /* 3. Isolated VAPID & Free Cloudflare Worker Push Relay Vault */
        '<div class="cd space-y-2.5 !border-amber-300">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div>' +
              '<div class="font-extrabold text-slate-900 text-sm">⚡ True Closed-App Web Push Relay (Isolated Local Vault)</div>' +
              '<div class="text-[11px] text-slate-500">Keys stay strictly in <code>localStorage[telc_push_vault_v1]</code> — never uploaded to GitHub Cloud Sync.</div>' +
            '</div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<button type="button" data-act="mp4-gen-vapid" class="ba !py-1 !px-2.5 !text-[11px]">🔑 1-Click Generate VAPID Keys</button>' +
              '<button type="button" data-act="mp4-dl-worker" class="bd !py-1 !px-2.5 !text-[11px]">⬇️ Download Cloudflare Worker.js</button>' +
              '<button type="button" data-act="mp4-tog-guide" class="bg !py-1 !px-2.5 !text-[11px]">' + (pUi.guideOpen ? '▲ Hide Guide' : 'ℹ️ 4-Step Setup') + '</button>' +
            '</div>' +
          '</div>' +
          (!pUi.guideOpen ? '' :
            '<div class="p-3 rounded-xl bg-amber-50/80 border border-amber-300 space-y-1.5 text-[11px] text-slate-800">' +
              '<div class="font-extrabold text-amber-950">🚀 3-Minute Free Cloudflare Worker Setup ($0/month, Zero CLI Needed)</div>' +
              '<ol class="list-decimal pl-4 space-y-1">' +
                '<li>Tap <strong>🔑 1-Click Generate VAPID Keys</strong> above — Standfest generates your P-256 VAPID keypair &amp; secret token right in your browser.</li>' +
                '<li>Tap <strong>⬇️ Download Cloudflare Worker.js</strong> (already pre-filled with your generated keys!).</li>' +
                '<li>In your free <a href="https://dash.cloudflare.com/" target="_blank" rel="noopener noreferrer" class="underline font-bold text-indigo-800">Cloudflare Dashboard</a>: create a KV Namespace <code>STANDFEST_PUSH_KV</code>, create a Worker, paste <code>standfest-push-worker.js</code>, bind KV variable <code>PUSH_KV</code>, and add Cron Trigger <code>* * * * *</code>.</li>' +
                '<li>Paste your Worker URL (e.g. <code>https://standfest-push.yourname.workers.dev</code>) below and tap <strong>⚡ Subscribe Phone Push</strong>! (Tip: Micro-Patch 5\'s Google Calendar Sync also gives you native Android Calendar offline alarms!).</li>' +
              '</ol>' +
            '</div>') +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Cloudflare Worker Relay URL</label>' +
              '<input id="mp4-relay-url" type="url" value="' + esc(vault.relayUrl) + '" placeholder="https://standfest-push.yourname.workers.dev" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Relay Shared Secret Header</label>' +
              '<input id="mp4-auth-sec" type="' + (pUi.showSecrets ? 'text' : 'password') + '" value="' + esc(vault.authSecret) + '" placeholder="Auto-filled on 1-Click Generate..." class="in font-mono" /></div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">VAPID Public Key (Base64URL)</label>' +
              '<input id="mp4-vapid-pub" type="text" value="' + esc(vault.vapidPublicKey) + '" placeholder="Tap 1-Click Generate VAPID Keys..." class="in font-mono !text-[11px]" /></div>' +
            '<div><div class="flex justify-between items-center mb-0.5"><label class="text-[11px] font-bold text-slate-600">VAPID Private Key (For Worker Only)</label>' +
              '<button type="button" data-act="mp4-tog-sec" class="text-[10px] font-extrabold text-indigo-700 hover:underline">' + (pUi.showSecrets ? 'Hide' : 'Show') + '</button></div>' +
              '<input id="mp4-vapid-priv" type="' + (pUi.showSecrets ? 'text' : 'password') + '" value="' + esc(vault.vapidPrivateKey) + '" placeholder="Auto-generated P-256 d parameter..." class="in font-mono !text-[11px]" /></div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">' +
            '<span class="text-[11px] text-slate-500">Status: <strong>' + esc(vault.lastRelayStatus) + '</strong></span>' +
            '<div class="flex flex-wrap gap-1.5">' +
              (pUi.clearArmed
                ? '<button type="button" data-act="mp4-clear-yes" class="br !py-1.5 !px-3">⚠️ Yes, Clear Keys</button>' +
                  '<button type="button" data-act="mp4-clear-no" class="bg !py-1.5 !px-2.5">Cancel</button>'
                : '<button type="button" data-act="mp4-clear-ask" class="bg !py-1.5 !px-3 !text-rose-700 !border-rose-200 hover:!bg-rose-50" title="Clear Relay URL, Shared Secret &amp; VAPID Keys on this PC/device">🗑️ Clear Vault</button>') +
              '<button type="button" data-act="mp4-save-vault" class="bg !py-1.5 !px-3">💾 Save Vault</button>' +
              '<button type="button" data-act="mp4-sub-push" class="bp !py-1.5 !px-3.5">' + (pUi.busySub ? '⏳ Subscribing…' : '⚡ Subscribe Phone Push') + '</button>' +
              (pUi.subActive ? '<button type="button" data-act="mp4-sync-relay" class="ba !py-1.5 !px-3">' + (pUi.busySync ? '⏳ Syncing…' : '☁️ Sync Queue Now (' + queue.length + ')') + '</button>' : '') +
              (pUi.subActive ? '<button type="button" data-act="mp4-unsub-push" class="bg !py-1.5 !px-2.5 !text-rose-700">Unsubscribe</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +

        /* 4. Preview of Today's Armed Queue */
        '<div class="cd space-y-1.5">' +
          '<div class="flex items-center justify-between"><span class="font-extrabold text-slate-900">📋 Upcoming Armed Reminders Today (' + queue.length + ')</span>' +
            '<span class="text-[10px] font-bold text-slate-500">' + (pUi.triggerSupported ? '🟢 Chromium TimestampTrigger Ready' : '☁️ Relay + SW Handoff Mode') + '</span></div>' +
          (queue.length
            ? '<div class="space-y-1 max-h-44 overflow-y-auto">' + queue.slice(0, 8).map(function (q) {
                var tStr = new Date(q.fireAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                return '<div class="sc !p-2 flex items-center justify-between gap-2 text-[11px]">' +
                  '<span class="font-bold text-slate-800 truncate">' + esc(q.title) + '</span>' +
                  '<span class="tg bg-indigo-100 text-indigo-900 font-mono shrink-0">' + esc(tStr) + '</span></div>';
              }).join('') + '</div>'
            : '<div class="text-[11px] text-slate-400 py-1">No remaining uncompleted transitions before Quiet Hours today.</div>') +
        '</div>' +
      '</div>';
    }

    TELC.SettingsHub = TELC.SettingsHub || {
      panels: {},
      registerPanel: function (id, fn) { if (id && typeof fn === 'function') this.panels[id] = fn; }
    };
    TELC.SettingsHub.registerPanel('push', renderMobilePushSettingsPanel);

    TELC.MobilePush = {
      isWithinQuietHours: isWithinQuietHours,
      syncPushQueueToRelay: syncPushQueueToRelay,
      buildUpcomingNotificationQueue: buildUpcomingNotificationQueue
    };

    TELC.registerActions({
      'mp4-test-5s': function () { runFiveSecondBackgroundTest(); },
      'mp4-gen-vapid': function () { syncVaultInputsFromDom(); generateVapidKeypairInBrowser(); },
      'mp4-dl-worker': function () { downloadCloudflareWorkerFile(); },
      'mp4-tog-guide': function () { syncVaultInputsFromDom(); pUi.guideOpen = !pUi.guideOpen; TELC.renderMain(); },
      'mp4-tog-sec': function () { syncVaultInputsFromDom(); pUi.showSecrets = !pUi.showSecrets; TELC.renderMain(); },
      'mp4-save-vault': function () {
        syncVaultInputsFromDom();
        syncPushQueueToRelay(false);
        TELC.renderMain();
        TELC.showToast('💾 Push Vault Saved', 'Settings stored safely in local device vault.', false);
      },
      'mp4-clear-ask': function () {
        syncVaultInputsFromDom();
        if (!vault.relayUrl && !vault.authSecret && !vault.vapidPublicKey && !vault.vapidPrivateKey && !vault.subJson) {
          TELC.showToast('Vault Already Empty', 'No Relay URL or VAPID keys are stored on this device.', false);
          return;
        }
        pUi.clearArmed = true;
        TELC.renderMain();
      },
      'mp4-clear-no': function () {
        pUi.clearArmed = false;
        TELC.renderMain();
      },
      'mp4-clear-yes': function () {
        /* __V2372_HF2_PUSH_VAULT_CLEAR__ */
        pUi.clearArmed = false;
        pUi.subActive = false;
        pUi.subEndpointShort = '';
        pUi.lastQueueFp = '';
        vault.relayUrl = '';
        vault.authSecret = '';
        vault.vapidPublicKey = '';
        vault.vapidPrivateKey = '';
        vault.subJson = null;
        vault.lastRelaySyncAt = 0;
        vault.lastRelayStatus = 'Cleared on this device';
        saveVault(vault);
        if ('serviceWorker' in navigator) {
          navigator.serviceWorker.ready.then(function (reg) {
            return reg.pushManager.getSubscription();
          }).then(function (sub) {
            if (sub) return sub.unsubscribe();
          }).catch(function () {});
        }
        TELC.renderMain();
        TELC.showToast('🗑️ Push Vault Cleared', 'Removed Relay URL, Shared Secret & VAPID keys from this device.', false);
      },
      'mp4-sub-push': function () { subscribeWebPush(); },
      'mp4-unsub-push': function () { unsubscribeWebPush(); },
      'mp4-sync-relay': function () { syncVaultInputsFromDom(); syncPushQueueToRelay(true); }
    });

    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (!t) return;
      if (t.hasAttribute('data-mp4-bool')) {
        var k = t.getAttribute('data-mp4-bool');
        vault[k] = Boolean(t.checked);
        saveVault(vault);
        syncPushQueueToRelay(false);
        TELC.renderMain();
      } else if (t.id === 'mp4-quiet-start' || t.id === 'mp4-quiet-end') {
        syncVaultInputsFromDom();
        syncPushQueueToRelay(false);
        TELC.renderMain();
      }
    });

    /* __V240_MP3_TEACHER_COACH_NOTIFICATIONS__ */
    var TCOACH_LS_KEY = 'telc_v240_tcoach_notifs_v1';
    function loadTCoachLog() {
      try { return JSON.parse(window.localStorage.getItem(TCOACH_LS_KEY) || '{}') || {}; }
      catch (e) { return {}; }
    }
    function saveTCoachLog(obj) {
      try { (TELC.SafeStorage ? TELC.SafeStorage.setItem(TCOACH_LS_KEY, JSON.stringify(obj)) : localStorage.setItem(TCOACH_LS_KEY, JSON.stringify(obj))); } catch (e) {}
    }

    var liveTCoach = {
      dayId: '',
      prevLoggedMin: -1,
      prevPrio: ''
    };

    function evaluateLiveTeacherNudgesAndCelebrations(fromCompletionAction) {
      if (vault.catTeacherCoach === false || typeof TELC.v240GetCoachPrioritySnapshot !== 'function') return;
      var tIso = getTodayId();
      var dCur = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (!dCur || dCur.id !== tIso) return;

      var snap = TELC.v240GetCoachPrioritySnapshot(dCur);
      if (!snap || snap.isLifeOnly || snap.coachQuiet || snap.targetMin < 30) return;

      if (liveTCoach.dayId !== tIso) {
        liveTCoach.dayId = tIso;
        liveTCoach.prevLoggedMin = snap.loggedMin;
        liveTCoach.prevPrio = snap.prio;
      }

      var gainedMin = snap.loggedMin - liveTCoach.prevLoggedMin;
      var flippedToHappy = (
        (liveTCoach.prevPrio === 'critical' || liveTCoach.prevPrio === 'important') &&
        snap.prio === 'happy'
      );

      liveTCoach.prevLoggedMin = snap.loggedMin;
      liveTCoach.prevPrio = snap.prio;

      /* A. Instant Celebration & Encouragement on Study Progress / Turning Teacher Green 🟢! */
      if (flippedToHappy && (gainedMin > 0 || fromCompletionAction)) {
        var happyTitle = '🟢 AI Teacher Happy! (' + snap.loggedMin + '/' + snap.targetMin + 'm • ' + snap.pct + '%)';
        var happySub = 'Schedule & German pace caught back before ' + (snap.meta.studyCutoffHm || '18:15') + ' Sanctuary — great discipline!';
        origShowToast(happyTitle, happySub, false);
        if (!isWithinQuietHours()) dispatchSystemNotification(happyTitle, happySub, 'sf-teacher-happy');
        syncPushQueueToRelay(false);
        return;
      }
      if (gainedMin >= 10) {
        var encTitle = '🎉 +' + gainedMin + 'm German Logged! (' + snap.loggedMin + '/' + snap.targetMin + 'm • ' + snap.pct + '%)';
        var encSub = snap.remStudyMin > 0
          ? ('Strong momentum — only ' + snap.remStudyMin + 'm left to hit today\'s target!')
          : '100% of today\'s German study target complete!';
        origShowToast(encTitle, encSub, false);
        if (!isWithinQuietHours() && document.visibilityState === 'hidden') {
          dispatchSystemNotification(encTitle, encSub, 'sf-teacher-encourage');
        }
        syncPushQueueToRelay(false);
        return;
      }

      /* B. Foreground Hourly Prompting Nudge While Behind (09:15–17:45, Max 1 per 60m) */
      if (snap.prio !== 'critical' && snap.prio !== 'important') return;
      if (isWithinQuietHours()) return;
      var now = new Date();
      var hm = now.getHours() * 60 + now.getMinutes();
      var cutoffM = (snap.meta && snap.meta.studyCutoffMin) ? Number(snap.meta.studyCutoffMin) : 1095;
      if (hm < 555 || hm > Math.max(780, cutoffM - 30)) return;

      var log = loadTCoachLog();
      var lastTs = Number(log.lastNudgeTs) || 0;
      if (log.dayId === tIso && (Date.now() - lastTs) < 60 * 60000) return;

      log.dayId = tIso;
      log.lastNudgeTs = Date.now();
      saveTCoachLog(log);

      var nudgeTitle = (snap.prio === 'critical' ? '🔴 ' : '🟠 ') + 'AI Teacher Nudge (' + snap.loggedMin + '/' + snap.targetMin + 'm • ' + snap.pct + '%)';
      var nudgeBody = snap.reasonShort + ' — Knock out 1 focused study block before ' + (snap.meta.studyCutoffHm || '18:15') + '!';
      dispatchSystemNotification(nudgeTitle, nudgeBody, 'sf-teacher-nudge');
    }

    setInterval(function () {
      evaluateLiveTeacherNudgesAndCelebrations(false);
    }, 60000);

    document.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!btn) return;
      var act = btn.getAttribute('data-act') || '';
      if (act === 'toggle-block' || act === 'sched-catch-back' || act === 'v240-modal-catch-back' || act === 'v238-start-now-confirm') {
        setTimeout(function () { evaluateLiveTeacherNudgesAndCelebrations(true); }, 120);
      }
    });

    refreshSubscriptionStatus();
    setTimeout(function () { syncPushQueueToRelay(false); }, 2200);
  })();

    injectBreakComposerIntoCommand();
  })();
