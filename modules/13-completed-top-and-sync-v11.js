(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    var TOP_STORAGE_KEY = 'telc_done_at_top_v1';
    var PRE_MERGE_KEY = 'telc_pre_merge_backup_v1';

    function loadDoneTopMap() {
      try {
        var r = window.localStorage ? window.localStorage.getItem(TOP_STORAGE_KEY) : null;
        return r ? (JSON.parse(r) || {}) : {};
      } catch (e) { return {}; }
    }
    function saveDoneTopMap(map) {
      try { if (window.localStorage) window.localStorage.setItem(TOP_STORAGE_KEY, JSON.stringify(map)); } catch (e) {}
    }
    var doneTopMap = loadDoneTopMap();

    function curDayObj() {
      return (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: '2026-12-21', label: 'Day 1' };
    }
    function isDoneAtTop(dayId) {
      return Object.prototype.hasOwnProperty.call(doneTopMap, dayId) ? Boolean(doneTopMap[dayId]) : true;
    }
    function m2hm(m) {
      var n = ((Math.round(m) % 1440) + 1440) % 1440;
      return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
    }
    function getSnapNowMin() {
      var n = new Date();
      return Math.round((n.getHours() * 60 + n.getMinutes()) / 5) * 5;
    }

    /* 1. Completed-at-Top Ordering + Early Completion Audit Badge */
    function applyDoneAtTopLayout() {
      /* __V221_DECONFLICT__ */
      if (TELC.DaySolver || TELC.state.activeTab !== 'command') return;
      var d = curDayObj();
      var listSec = document.querySelectorAll('#app-main section.space-y-2');
      var cardsSec = listSec.length ? listSec[listSec.length - 1] : null;
      if (!cardsSec) return;

      var anchorBar = document.getElementById('v10-anchor-bar');
      if (anchorBar && anchorBar.parentElement && !anchorBar.querySelector('[data-act="v11-tog-done-top"]')) {
        var togBtn = document.createElement('button');
        togBtn.type = 'button';
        var onTop = isDoneAtTop(d.id);
        togBtn.className = 'bg !py-1 !px-2.5 !text-[11px] ' + (onTop ? '!bg-emerald-100 !border-emerald-300 !text-emerald-950' : '');
        togBtn.setAttribute('data-act', 'v11-tog-done-top');
        togBtn.textContent = onTop ? '✓ Done at Top: ON' : '✓ Done at Top: OFF';
        togBtn.title = 'Keep completed cards locked at the top of the schedule while freeing the timeline';
        anchorBar.lastElementChild.appendChild(togBtn);
      }

      var doneM = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[d.id]) || {};
      var ovMap = (TELC.state.dayBlockOverrides && TELC.state.dayBlockOverrides[d.id]) || {};
      var cards = Array.prototype.slice.call(cardsSec.querySelectorAll('.sched-card[data-bid]'));

      cards.forEach(function (card) {
        var bid = card.getAttribute('data-bid');
        var isDone = Boolean(doneM[bid]);
        var ov = ovMap[bid] || {};
        var badgeRow = card.querySelector('.flex.flex-wrap.items-center.gap-1\\.5');
        if (isDone && badgeRow && !badgeRow.querySelector('.v11-early-badge')) {
          var sBtn = card.querySelector('.sched-time-btn span');
          var m = sBtn ? sBtn.textContent.match(/^(\d{2}):(\d{2})/) : null;
          var schedStart = m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : null;
          var isEarly = (typeof ov.completedAtMin === 'number' && schedStart !== null && ov.completedAtMin < schedStart);
          var tag = document.createElement('span');
          tag.className = 'v11-early-badge tg ' + (isEarly ? 'bg-teal-100 text-teal-900 border border-teal-300' : 'bg-slate-100 text-slate-700');
          tag.textContent = isEarly ? ('✓ Done Early (' + m2hm(ov.completedAtMin) + ')') : '🔒 Time Locked';
          badgeRow.appendChild(tag);
        }
      });

      if (isDoneAtTop(d.id)) {
        var doneCards = cards.filter(function (c) { return Boolean(doneM[c.getAttribute('data-bid')]); });
        var activeCards = cards.filter(function (c) { return !doneM[c.getAttribute('data-bid')]; });
        var ordered = doneCards.concat(activeCards);
        var frag = document.createDocumentFragment();
        ordered.forEach(function (c, i) {
          c.setAttribute('data-bidx', String(i));
          frag.appendChild(c);
        });
        cardsSec.appendChild(frag);
      }
    }

    /* Record completedAtMin when a block is checked off */
    document.addEventListener('click', function (ev) {
      if (TELC.DaySolver) return;
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act="toggle-block"]') : null;
      if (!btn) return;
      var d = curDayObj();
      var bid = btn.getAttribute('data-bid');
      setTimeout(function () {
        var doneM = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[d.id]) || {};
        if (!TELC.state.dayBlockOverrides) TELC.state.dayBlockOverrides = {};
        if (!TELC.state.dayBlockOverrides[d.id]) TELC.state.dayBlockOverrides[d.id] = {};
        var ov = TELC.state.dayBlockOverrides[d.id][bid] || {};
        if (doneM[bid]) {
          if (typeof ov.completedAtMin !== 'number') ov.completedAtMin = getSnapNowMin();
          TELC.state.dayBlockOverrides[d.id][bid] = ov;
        } else {
          delete ov.completedAtMin;
        }
      }, 0);
    }, true);

    /* 2. Upgrade Cloud Sync with autoSmartMerge, 409 Merge-Retry & 1-Tap Undo */
    if (TELC.sync) {
      var sync = TELC.sync;
      var SYNC_CFG_KEY = 'telc_cloud_sync_v1';
      var rawCfg = {};
      try {
        var r = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null;
        if (r) rawCfg = JSON.parse(r) || {};
      } catch (e) {}

      sync.cfg.autoSmartMerge = typeof rawCfg.autoSmartMerge === 'boolean' ? rawCfg.autoSmartMerge : true;
      sync.lastMergeNote = '';
      sync.conflictRetries = 0;

      function savePreMergeBackup(stateObj) {
        try {
          if (window.localStorage) {
            window.localStorage.setItem(PRE_MERGE_KEY, JSON.stringify({
              savedAt: Date.now(),
              state: stateObj
            }));
          }
        } catch (e) {}
      }
      function loadPreMergeBackup() {
        try {
          var r = window.localStorage ? window.localStorage.getItem(PRE_MERGE_KEY) : null;
          return r ? JSON.parse(r) : null;
        } catch (e) { return null; }
      }

      /* Persist autoSmartMerge alongside existing sync config */
      var origPersist = null;
      function persistWithMergeFlag() {
        try {
          if (window.localStorage) {
            var cur = JSON.parse(window.localStorage.getItem(SYNC_CFG_KEY) || '{}');
            cur.autoSmartMerge = Boolean(sync.cfg.autoSmartMerge);
            window.localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cur));
          }
        } catch (e) {}
      }

      /* Wrap smartMergeStates to also union vgmMapMastered/vgmMapRevisit & keep dayCustomBreaks */
      var origMerge = sync.smartMergeStates;
      if (typeof origMerge === 'function') {
        sync.smartMergeStates = function (local, remote) {
          var merged = origMerge(local, remote);
          ['vgmMapMastered', 'vgmMapRevisit'].forEach(function (k) {
            var m = {};
            var lm = (local && local[k]) || {}, rm = (remote && remote[k]) || {};
            Object.keys(rm).forEach(function (id) { if (rm[id]) m[id] = true; });
            Object.keys(lm).forEach(function (id) { if (lm[id]) m[id] = true; });
            merged[k] = m;
          });
          ['holidayStudyOverride', 'dayFlowCursor', 'dayCardOrder', 'dayCatchCompress'].forEach(function (k) {
            merged[k] = Object.assign({}, (remote && remote[k]) || {}, (local && local[k]) || {});
          });
          ['faithFamilyDevo', 'faithEveningDevo'].forEach(function (k) {
            var outD = {}, daysD = Object.assign({}, (remote && remote[k]) || {}, (local && local[k]) || {});
            Object.keys(daysD).forEach(function (dId) {
              var rO = (remote && remote[k] && remote[k][dId]) || {}, lO = (local && local[k] && local[k][dId]) || {}, mO = Object.assign({}, rO, lO);
              Object.keys(rO).forEach(function (f) { if (!mO[f] && rO[f]) mO[f] = rO[f]; });
              outD[dId] = mO;
            });
            merged[k] = outD;
          });
          var outBon = {}, bonDays = Object.assign({}, (remote && remote.dayBonusBlocks) || {}, (local && local.dayBonusBlocks) || {});
          Object.keys(bonDays).forEach(function (dId) {
            var byId = {};
            [].concat((remote && remote.dayBonusBlocks && remote.dayBonusBlocks[dId]) || [], (local && local.dayBonusBlocks && local.dayBonusBlocks[dId]) || []).forEach(function (b) {
              if (b && b.id) byId[b.id] = Object.assign({}, byId[b.id] || {}, b);
            });
            outBon[dId] = Object.keys(byId).map(function (id) { return byId[id]; });
          });
          merged.dayBonusBlocks = outBon;
          var wallMap = {};
          [].concat((remote && remote.faithWallEntries) || [], (local && local.faithWallEntries) || []).forEach(function (e) {
            if (!e || !e.id) return;
            var prev = wallMap[e.id];
            if (!prev || (Number(e.updatedAt) || 0) >= (Number(prev.updatedAt) || 0)) wallMap[e.id] = Object.assign({}, prev || {}, e);
          });
          var wallArr = Object.keys(wallMap).map(function (id) { return wallMap[id]; });
          wallArr.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
          if (wallArr.length) merged.faithWallEntries = wallArr;
          return merged;
        };
      }

      /* Patch pushLocal via fetch interception for proper HTTP 409 merge-retry */
      var origFetch = window.fetch.bind(window);
      window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = (init && init.method) || (input && input.method) || 'GET';
        var isSyncPut = url.indexOf('api.github.com/repos/') !== -1 && method.toUpperCase() === 'PUT';
        if (!isSyncPut || !sync.isConfigured()) {
          return origFetch(input, init);
        }
        return origFetch(input, init).then(function (resp) {
          if (resp.status !== 409 || !sync.cfg.autoSmartMerge || sync.conflictRetries >= 1) {
            return resp;
          }
          sync.conflictRetries++;
          var c = sync.cfg;
          var encPath = c.path.split('/').map(encodeURIComponent).join('/');
          var getUrl = 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + encPath + '?ref=' + encodeURIComponent(c.branch || 'main') + '&_t=' + Date.now();
          return origFetch(getUrl, {
            method: 'GET',
            headers: {
              'Authorization': 'Bearer ' + c.token,
              'Accept': 'application/vnd.github+json',
              'X-GitHub-Api-Version': '2022-11-28'
            },
            cache: 'no-store'
          }).then(function (gResp) {
            if (!gResp.ok) return resp;
            return gResp.json().then(function (gData) {
              var bin = atob(String(gData.content || '').replace(/\s+/g, ''));
              var bytes = new Uint8Array(bin.length);
              for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
              var remoteState = JSON.parse(new TextDecoder().decode(bytes));
              savePreMergeBackup(JSON.parse(JSON.stringify(TELC.state || {})));
              var merged = sync.smartMergeStates(TELC.state, remoteState);
              TELC.hydrateState(merged);
              TELC.saveState(true, true);
              c.lastSha = gData.sha || c.lastSha;
              sync.conflict = null;
              sync.lastMergeNote = 'Auto-merged 409 conflict at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.';

              var cleanCopy = JSON.parse(JSON.stringify(merged));
              cleanCopy.geminiKey = '';
              var uBytes = new TextEncoder().encode(JSON.stringify(cleanCopy, null, 2));
              var uBin = '';
              for (var j = 0; j < uBytes.length; j++) uBin += String.fromCharCode(uBytes[j]);
              var retryBody = JSON.parse(init.body || '{}');
              retryBody.content = btoa(uBin);
              retryBody.sha = gData.sha;
              retryBody.message = 'TELC Sprint auto-merged sync (' + c.deviceName + ')';

              return origFetch(input, Object.assign({}, init, { body: JSON.stringify(retryBody) })).then(function (r2) {
                sync.conflictRetries = 0;
                if (r2.ok) {
                  c.dirty = false;
                  c.lastStatus = 'ok';
                  c.lastMessage = sync.lastMergeNote + ' Pushed cleanly.';
                  persistWithMergeFlag();
                }
                return r2;
              });
            });
          }).catch(function () {
            sync.conflictRetries = 0;
            return resp;
          });
        });
      };

      /* Inject Auto Smart Merge toggle & Undo Last Merge button into Settings view */
      var prevSettings = TELC.views.settings;
      TELC.views.settings = function () {
        var html = prevSettings();
        if (TELC.state.settingsSubTab !== 'sync') return html;
        var backup = loadPreMergeBackup();
        var extra = '<div class="cd !p-3 !border-emerald-200 bg-emerald-50/40 flex flex-wrap items-center justify-between gap-2 text-xs mt-3">' +
          '<label class="inline-flex items-center gap-2 font-extrabold text-slate-900 cursor-pointer">' +
            '<input type="checkbox" data-act="v11-tog-auto-merge" ' + (sync.cfg.autoSmartMerge ? 'checked' : '') + ' />' +
            '<span>🔀 Automatic Smart Merge on Sync Conflicts (Recommended — resolves 409 automatically)</span>' +
          '</label>' +
          '<div class="flex items-center gap-2">' +
            (sync.lastMergeNote ? '<span class="tg bg-emerald-100 text-emerald-900">' + esc(sync.lastMergeNote) + '</span>' : '') +
            (backup ? '<button type="button" data-act="v11-undo-merge" class="bg !py-1 !px-2.5 !text-[11px]">↩ Undo Last Merge</button>' : '') +
          '</div></div>';
        return html + extra;
      };
    }

    TELC.registerActions({
      'v11-tog-done-top': function () {
        var d = curDayObj();
        doneTopMap[d.id] = !isDoneAtTop(d.id);
        saveDoneTopMap(doneTopMap);
        TELC.renderMain();
      },
      'v11-tog-auto-merge': function (el) {
        if (!TELC.sync) return;
        TELC.sync.cfg.autoSmartMerge = Boolean(el.checked);
        try {
          var raw = JSON.parse(window.localStorage.getItem('telc_cloud_sync_v1') || '{}');
          raw.autoSmartMerge = TELC.sync.cfg.autoSmartMerge;
          window.localStorage.setItem('telc_cloud_sync_v1', JSON.stringify(raw));
        } catch (e) {}
        TELC.showToast('Auto Smart Merge', TELC.sync.cfg.autoSmartMerge ? 'Enabled — 409 conflicts will merge & retry automatically.' : 'Disabled — conflicts will prompt manually.', false);
      },
      'v11-undo-merge': function () {
        try {
          var raw = window.localStorage.getItem(PRE_MERGE_KEY);
          if (!raw) return;
          var parsed = JSON.parse(raw);
          if (parsed && parsed.state) {
            TELC.hydrateState(parsed.state);
            TELC.saveState(true, true);
            TELC.showToast('Merge Undone', 'Restored pre-merge local snapshot.', false);
            TELC.renderMain();
          }
        } catch (e) {}
      }
    });

    var prevRenderMain = TELC.renderMain;
    TELC.renderMain = function () {
      prevRenderMain();
      try { applyDoneAtTopLayout(); } catch (err) { console.warn('[v13] applyDoneAtTopLayout:', err); }
    };
  })();
