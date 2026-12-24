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
      dispatchSystemNotification(title, sub, 'telc-' + String(title || 'alert').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24));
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
      if (catchBtn && catchBtn.parentElement && !main.querySelector('[data-act="brk-toggle-composer"]')) {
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

    injectBreakComposerIntoCommand();
  })();
