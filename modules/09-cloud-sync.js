(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    var SYNC_CFG_KEY = 'telc_cloud_sync_v1';
    var AUTO_PUSH_DELAY_MS = 3000;
    var PULL_THROTTLE_MS = 30000;

    function suggestDeviceLabel() {
      var isMob = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
      return isMob ? 'Phone' : 'PC';
    }

    function loadSyncCfg() {
      var raw = null;
      try { raw = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null; } catch (e) {}
      var d = {};
      if (raw) { try { d = JSON.parse(raw) || {}; } catch (e) {} }
      return {
        owner: String(d.owner || '').trim(),
        repo: String(d.repo || 'telc-sprint-sync').trim(),
        path: String(d.path || 'telc-state.json').trim(),
        branch: String(d.branch || 'main').trim(),
        token: String(d.token || '').trim(),
        deviceName: String(d.deviceName || suggestDeviceLabel()).trim(),
        autoSync: typeof d.autoSync === 'boolean' ? d.autoSync : true,
        lastSha: String(d.lastSha || ''),
        lastSyncAt: Number(d.lastSyncAt || 0),
        lastPullAt: Number(d.lastPullAt || 0),
        dirty: Boolean(d.dirty),
        lastStatus: 'idle',
        lastMessage: ''
      };
    }

    function persistSyncCfg() {
      try {
        if (window.localStorage) {
          window.localStorage.setItem(SYNC_CFG_KEY, JSON.stringify({
            owner: sync.cfg.owner,
            repo: sync.cfg.repo,
            path: sync.cfg.path,
            branch: sync.cfg.branch,
            token: sync.cfg.token,
            deviceName: sync.cfg.deviceName,
            autoSync: sync.cfg.autoSync,
            lastSha: sync.cfg.lastSha,
            lastSyncAt: sync.cfg.lastSyncAt,
            lastPullAt: sync.cfg.lastPullAt,
            dirty: sync.cfg.dirty
          }));
        }
      } catch (e) {}
    }

    var sync = TELC.sync = {
      cfg: loadSyncCfg(),
      busy: false,
      pushTimer: null,
      conflict: null, /* { remoteState, remoteSha, reason } */
      showTokenPlain: false,
      pairStatus: '',
      isConfigured: function () {
        var c = sync.cfg;
        return Boolean(c.owner && c.repo && c.path && c.token);
      }
    };

    /* UTF-8 Safe Base64 Helpers (supports German äöüß & emojis) */
    function utf8ToBase64(str) {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }

    function base64ToUtf8(b64) {
      var clean = String(b64 || '').replace(/\s+/g, '');
      var bin = atob(clean);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }

    /* Sanitize payload so credentials are NEVER uploaded to GitHub */
    function buildCleanPayload() {
      var copy = JSON.parse(JSON.stringify(TELC.state || {}));
      copy.geminiKey = '';
      if (!copy._syncMeta) copy._syncMeta = { updatedAt: Date.now(), deviceName: sync.cfg.deviceName, rev: 1 };
      return copy;
    }

    /* Smart Non-Destructive Merge between Local State & Remote State */
    var smartMergeStates = sync.smartMergeStates = function (local, remote) {
      var lMeta = (local && local._syncMeta) || { updatedAt: 0, rev: 0 };
      var rMeta = (remote && remote._syncMeta) || { updatedAt: 0, rev: 0 };
      var newerIsRemote = (rMeta.updatedAt || 0) >= (lMeta.updatedAt || 0);
      var base = JSON.parse(JSON.stringify(newerIsRemote ? (remote || {}) : (local || {})));
      var other = JSON.parse(JSON.stringify(newerIsRemote ? (local || {}) : (remote || {})));

      /* 1. Union nested boolean maps (dayBlocksDone, dayHabits, familyChecks) */
      ['dayBlocksDone', 'dayHabits', 'familyChecks'].forEach(function (k) {
        var res = Object.assign({}, other[k] || {}, base[k] || {});
        Object.keys(res).forEach(function (dayId) {
          var m = {};
          var oDay = (other[k] && other[k][dayId]) || {};
          var bDay = (base[k] && base[k][dayId]) || {};
          Object.keys(oDay).forEach(function (fk) { if (oDay[fk]) m[fk] = true; });
          Object.keys(bDay).forEach(function (fk) { if (bDay[fk]) m[fk] = true; });
          res[dayId] = m;
        });
        base[k] = res;
      });

      /* 2. Union flat boolean completion/mastery maps */
      ['phaseChecks', 'mapDone', 'vocabMastered', 'verbMastered69', 'sbChalDone', 'sbLessonDone', 'drillDone'].forEach(function (k) {
        var m = {};
        var oMap = other[k] || {};
        var bMap = base[k] || {};
        Object.keys(oMap).forEach(function (fk) { if (oMap[fk]) m[fk] = true; });
        Object.keys(bMap).forEach(function (fk) { if (bMap[fk]) m[fk] = true; });
        base[k] = m;
      });

      /* 3. Take higher numeric counters */
      ['sb70Count', 'sb40Count', 'storiesCount', 'smallTalkCount'].forEach(function (k) {
        base[k] = Math.max(Number(local && local[k]) || 0, Number(remote && remote[k]) || 0);
      });

      /* 4. Deduplicate correctionsLog by normalized original::correctedPlain */
      var norm = TELC.normAns || function (s) { return String(s || '').trim().toLowerCase(); };
      var mergedLog = [];
      var seen = {};
      [].concat(base.correctionsLog || [], other.correctionsLog || []).forEach(function (item) {
        if (!item) return;
        var sig = norm(item.original || '') + '::' + norm(item.correctedPlain || '');
        if (!seen[sig]) {
          seen[sig] = item;
          mergedLog.push(item);
        } else {
          seen[sig].repeatCount = Math.max(Number(seen[sig].repeatCount) || 1, Number(item.repeatCount) || 1);
          seen[sig].mastered = Boolean(seen[sig].mastered || item.mastered);
        }
      });
      base.correctionsLog = mergedLog;

      /* 5. Never carry API keys inside state */
      base.geminiKey = '';
      base._syncMeta = {
        updatedAt: Date.now(),
        deviceName: sync.cfg.deviceName,
        rev: Math.max(Number(lMeta.rev) || 0, Number(rMeta.rev) || 0) + 1
      };
      return base;
    }

    /* Update compact header sync button & dot */
    function updateHeaderSyncUi() {
      var ico = document.getElementById('hdr-sync-ico');
      var lbl = document.getElementById('hdr-sync-lbl');
      var dot = document.getElementById('hdr-sync-dot');
      var btn = document.getElementById('btn-hdr-sync');
      if (!btn) return;

      if (!sync.isConfigured()) {
        if (ico) ico.textContent = '☁️';
        if (lbl) lbl.textContent = 'Sync';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-slate-500';
        btn.title = 'Cloud Sync not connected — click to set up';
      } else if (sync.conflict) {
        if (ico) ico.textContent = '⚠️';
        if (lbl) lbl.textContent = 'Conflict';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-amber-400 pulse-dot';
        btn.title = 'Sync conflict — open to Smart Merge';
      } else if (sync.busy) {
        if (ico) ico.textContent = '🔄';
        if (lbl) lbl.textContent = 'Syncing…';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-indigo-400 pulse-dot';
        btn.title = 'Syncing with private GitHub repo…';
      } else if (sync.cfg.lastStatus === 'error') {
        if (ico) ico.textContent = '⚠️';
        if (lbl) lbl.textContent = 'Retry';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-rose-500';
        btn.title = 'Last sync issue: ' + (sync.cfg.lastMessage || 'Check token & connection');
      } else if (sync.cfg.dirty) {
        if (ico) ico.textContent = '☁️';
        if (lbl) lbl.textContent = 'Pending';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-amber-400';
        btn.title = 'Unsynced local edits — will push shortly';
      } else {
        if (ico) ico.textContent = '☁️';
        if (lbl) lbl.textContent = 'Synced';
        if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-400';
        var ts = sync.cfg.lastSyncAt ? new Date(sync.cfg.lastSyncAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
        btn.title = 'Synced with ' + sync.cfg.owner + '/' + sync.cfg.repo + (ts ? ' at ' + ts : '');
      }
    }

    function apiEndpoint() {
      var c = sync.cfg;
      var encPath = c.path.split('/').map(encodeURIComponent).join('/');
      return 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + encPath;
    }

    function apiHeaders(extra) {
      return Object.assign({
        'Authorization': 'Bearer ' + sync.cfg.token,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }, extra || {});
    }

    /* Pull remote JSON from GitHub REST API */
    function pullRemote(opts) {
      opts = opts || {};
      if (!sync.isConfigured() || !navigator.onLine) return Promise.resolve({ skipped: true });
      if (sync.busy) return Promise.resolve({ busy: true });

      sync.busy = true;
      updateHeaderSyncUi();
      var url = apiEndpoint() + '?ref=' + encodeURIComponent(sync.cfg.branch || 'main') + '&_t=' + Date.now();

      return fetch(url, { method: 'GET', headers: apiHeaders(), cache: 'no-store' })
        .then(function (resp) {
          if (resp.status === 404) {
            /* File not created yet in private repo */
            return { notFound: true };
          }
          if (!resp.ok) {
            return resp.json().catch(function () { return {}; }).then(function (errData) {
              throw new Error((errData && errData.message) || ('HTTP ' + resp.status));
            });
          }
          return resp.json();
        })
        .then(function (data) {
          sync.busy = false;
          sync.cfg.lastPullAt = Date.now();

          if (data && data.notFound) {
            sync.cfg.lastSha = '';
            sync.cfg.lastStatus = 'ok';
            sync.cfg.lastMessage = 'Connected! Repo file not created yet — click "Force Push This Device" to create it.';
            persistSyncCfg();
            updateHeaderSyncUi();
            return { notFound: true };
          }

          var remoteSha = data.sha || '';
          var remoteState = JSON.parse(base64ToUtf8(data.content || ''));
          var lMeta = (TELC.state && TELC.state._syncMeta) || { updatedAt: 0 };
          var rMeta = (remoteState && remoteState._syncMeta) || { updatedAt: 0 };

          if (opts.force) {
            TELC.hydrateState(remoteState);
            TELC.saveState(true, true /* skipSyncMark */);
            sync.cfg.lastSha = remoteSha;
            sync.cfg.lastSyncAt = Date.now();
            sync.cfg.dirty = false;
            sync.conflict = null;
            sync.cfg.lastStatus = 'ok';
            sync.cfg.lastMessage = 'Pulled latest cloud version from ' + (rMeta.deviceName || 'another device') + '.';
            persistSyncCfg();
            TELC.renderMain();
            TELC.showToast('☁️ Cloud Pulled', sync.cfg.lastMessage, false);
            return { pulled: true };
          }

          if (remoteSha && remoteSha === sync.cfg.lastSha) {
            sync.cfg.lastStatus = 'ok';
            sync.cfg.lastMessage = 'Up to date with cloud.';
            persistSyncCfg();
            updateHeaderSyncUi();
            return { upToDate: true };
          }

          /* Remote changed! */
          if (!sync.cfg.dirty) {
            TELC.hydrateState(remoteState);
            TELC.saveState(true, true /* skipSyncMark */);
            sync.cfg.lastSha = remoteSha;
            sync.cfg.lastSyncAt = Date.now();
            sync.conflict = null;
            sync.cfg.lastStatus = 'ok';
            sync.cfg.lastMessage = 'Synced updates from ' + (rMeta.deviceName || 'another device') + '.';
            persistSyncCfg();
            TELC.renderMain();
            if (!opts.silent) TELC.showToast('☁️ Synced from ' + (rMeta.deviceName || 'Cloud'), 'Your latest progress is now loaded.', false);
            return { pulled: true };
          }

          /* Both local and remote changed -> Auto Smart Merge if enabled */
          if (sync.cfg.autoSmartMerge !== false) {
            try {
              if (window.localStorage) {
                (window.TELC && TELC.IdbKV ? TELC.IdbKV.set('telc_pre_merge_backup_v1', JSON.stringify({
                  savedAt: Date.now(),
                  state: JSON.parse(JSON.stringify(TELC.state || {}))
                })) : null);
              }
            } catch (e) {}
            var merged = sync.smartMergeStates(TELC.state, remoteState);
            TELC.hydrateState(merged);
            TELC.saveState(true, true /* skipSyncMark */);
            sync.cfg.lastSha = remoteSha;
            sync.conflict = null;
            sync.lastMergeNote = 'Auto-merged pull conflict at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.';
            sync.cfg.lastStatus = 'ok';
            sync.cfg.lastMessage = sync.lastMergeNote;
            persistSyncCfg();
            updateHeaderSyncUi();
            TELC.renderMain();
            TELC.showToast('🔀 Auto-Merged Cloud Updates', 'Combined edits from ' + (rMeta.deviceName || 'another device') + ' and ' + sync.cfg.deviceName + '.', false);
            pushLocal({ silent: true });
            return { autoMerged: true };
          }

          /* autoSmartMerge explicitly OFF -> surface manual conflict banner */
          sync.conflict = {
            remoteState: remoteState,
            remoteSha: remoteSha,
            reason: 'Both this device (' + sync.cfg.deviceName + ') and ' + (rMeta.deviceName || 'another device') + ' have unsynced edits.'
          };
          sync.cfg.lastStatus = 'conflict';
          sync.cfg.lastMessage = sync.conflict.reason;
          persistSyncCfg();
          updateHeaderSyncUi();
          TELC.renderMain();
          TELC.showToast('⚠️ Sync Conflict', 'Tap "Smart Merge" at the top of the screen to combine both devices safely.', false);
          return { conflict: true };
        })
        .catch(function (err) {
          sync.busy = false;
          sync.cfg.lastStatus = 'error';
          sync.cfg.lastMessage = 'Pull failed: ' + (err && err.message ? err.message : String(err));
          persistSyncCfg();
          updateHeaderSyncUi();
          if (!opts.silent) TELC.showToast('Sync Error', sync.cfg.lastMessage, false);
          return { error: sync.cfg.lastMessage };
        });
    }

    /* Push local JSON to GitHub REST API */
    function pushLocal(opts) {
      opts = opts || {};
      if (!sync.isConfigured() || !navigator.onLine) return Promise.resolve({ skipped: true });
      if (sync.busy) return Promise.resolve({ busy: true });

      sync.busy = true;
      updateHeaderSyncUi();

      var payloadObj = buildCleanPayload();
      payloadObj._syncMeta = {
        updatedAt: Date.now(),
        deviceName: sync.cfg.deviceName,
        rev: (Number(payloadObj._syncMeta && payloadObj._syncMeta.rev) || 0) + 1
      };
      var jsonStr = JSON.stringify(payloadObj);
      var b64 = utf8ToBase64(jsonStr);

      var body = {
        message: 'TELC Sprint sync from ' + sync.cfg.deviceName,
        content: b64,
        branch: sync.cfg.branch || 'main'
      };
      if (sync.cfg.lastSha && !opts.ignoreSha) {
        body.sha = sync.cfg.lastSha;
      }

      return fetch(apiEndpoint(), {
        method: 'PUT',
        headers: apiHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(body)
      }).then(function (resp) {
        if (resp.status === 409) {
          sync.busy = false;
          if (!opts.retrying) {
            return pullRemote({ silent: true });
          }
          throw new Error('Conflict (HTTP 409) — cloud file changed simultaneously.');
        }
        if (!resp.ok) {
          return resp.json().catch(function () { return {}; }).then(function (errData) {
            throw new Error((errData && errData.message) || ('HTTP ' + resp.status));
          });
        }
        return resp.json();
      }).then(function (data) {
        if (!data || !data.content) return data;
        sync.busy = false;
        sync.cfg.lastSha = data.content.sha || sync.cfg.lastSha;
        sync.cfg.lastSyncAt = Date.now();
        sync.cfg.dirty = false;
        sync.conflict = null;
        sync.cfg.lastStatus = 'ok';
        sync.cfg.lastMessage = 'Pushed to ' + sync.cfg.owner + '/' + sync.cfg.repo + ' at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '.';
        TELC.state._syncMeta = payloadObj._syncMeta;
        persistSyncCfg();
        updateHeaderSyncUi();
        if (!opts.silent) TELC.showToast('☁️ Cloud Saved', 'Progress synced to private GitHub repo.', false);
        return { pushed: true };
      }).catch(function (err) {
        sync.busy = false;
        sync.cfg.lastStatus = 'error';
        sync.cfg.lastMessage = 'Push failed: ' + (err && err.message ? err.message : String(err));
        persistSyncCfg();
        updateHeaderSyncUi();
        if (!opts.silent) TELC.showToast('Sync Error', sync.cfg.lastMessage, false);
        return { error: sync.cfg.lastMessage };
      });
    }

    function scheduleAutoPush() {
      if (!sync.isConfigured() || !sync.cfg.autoSync || sync.conflict) return;
      if (sync.pushTimer) clearTimeout(sync.pushTimer);
      sync.pushTimer = setTimeout(function () {
        sync.pushTimer = null;
        if (navigator.onLine && sync.cfg.dirty && !sync.conflict) {
          pushLocal({ silent: true });
        }
      }, AUTO_PUSH_DELAY_MS);
    }

    /* Hook TELC.saveState non-destructively */
    var origSaveState = TELC.saveState;
    TELC.saveState = function (immediate, skipSyncMark) {
      if (!skipSyncMark) {
        var prevRev = (TELC.state._syncMeta && Number(TELC.state._syncMeta.rev)) || 0;
        TELC.state._syncMeta = {
          updatedAt: Date.now(),
          deviceName: sync.cfg.deviceName,
          rev: prevRev + 1
        };
        sync.cfg.dirty = true;
        persistSyncCfg();
        updateHeaderSyncUi();
        scheduleAutoPush();
      }
      return origSaveState.call(TELC, immediate);
    };

    /* Conflict Resolution Banner */
    function renderConflictBanner() {
      if (!sync.conflict) return '';
      return '<div class="cd !p-3 !bg-amber-50 !border-amber-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs mb-3">' +
        '<div><div class="font-extrabold text-amber-950">⚠️ Cloud Sync Conflict Detected</div>' +
        '<div class="text-amber-900 mt-0.5">' + esc(sync.conflict.reason) + ' Choose how to resolve safely:</div></div>' +
        '<div class="flex flex-wrap gap-1.5 shrink-0">' +
        '<button type="button" data-act="sync-merge" class="bp !bg-emerald-600 !py-1.5 !px-3">🔀 Smart Merge (Recommended)</button>' +
        '<button type="button" data-act="sync-force-push" class="bg !py-1.5 !px-2.5">⬆️ Push This Device</button>' +
        '<button type="button" data-act="sync-force-pull" class="bg !py-1.5 !px-2.5">⬇️ Pull Cloud</button>' +
        '</div></div>';
    }

    var origCmdView = TELC.views.command;
    var origStudyView = TELC.views.study;
    TELC.views.command = function () { return renderConflictBanner() + origCmdView(); };
    TELC.views.study = function () { return renderConflictBanner() + origStudyView(); };

    /* Inject Cloud Sync Sub-Tab into Settings */
    function renderSyncSettingsPanel() {
      var c = sync.cfg;
      var ok = sync.isConfigured();
      var lastTs = c.lastSyncAt ? new Date(c.lastSyncAt).toLocaleString() : 'Never';
      var statusBadge = ok
        ? (sync.conflict
            ? '<span class="tg bg-amber-100 text-amber-900 border border-amber-300">⚠️ Conflict Needs Merge</span>'
            : (c.lastStatus === 'error'
                ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">✗ Error</span>'
                : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ Connected • ' + esc(c.owner + '/' + c.repo) + '</span>'))
        : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200">○ Not Configured</span>';

      return '<div class="cd space-y-4">' +
        renderConflictBanner() +
        '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">' +
          '<div class="flex flex-wrap items-center gap-1.5">' + statusBadge +
            '<span class="tg bg-indigo-50 text-indigo-900 border border-indigo-200">Device: ' + esc(c.deviceName) + '</span>' +
          '</div>' +
          '<span class="text-[11px] font-bold text-slate-500">Last Sync: <strong class="text-slate-800">' + esc(lastTs) + '</strong></span>' +
        '</div>' +

        '<div><h3 class="text-base font-extrabold text-slate-900">☁️ Cross-Device Cloud Sync (Private GitHub Repo)</h3>' +
        '<p class="text-xs text-slate-500 mt-0.5">Automatically syncs all 27-day sprint logs, drills, corrections, vocab, verbs, faith notes, and family highlights between your phone and PC. Your GitHub token and personal Gemini API key stay isolated locally on each device and are never included in cloud payloads or backup exports.</p></div>' +

        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">' +
          '<div><label class="block font-extrabold text-slate-700 mb-1">GitHub Username</label><input id="sync-owner" type="text" value="' + esc(c.owner) + '" placeholder="e.g., maxweber" class="in font-mono" /></div>' +
          '<div><label class="block font-extrabold text-slate-700 mb-1">Private Sync Repo</label><input id="sync-repo" type="text" value="' + esc(c.repo) + '" placeholder="telc-sprint-sync" class="in font-mono" /></div>' +
          '<div><label class="block font-extrabold text-slate-700 mb-1">Data File</label><input id="sync-path" type="text" value="' + esc(c.path) + '" placeholder="telc-state.json" class="in font-mono" /></div>' +
          '<div><label class="block font-extrabold text-slate-700 mb-1">Device Label</label><input id="sync-dev" type="text" value="' + esc(c.deviceName) + '" placeholder="Phone / PC" class="in" /></div>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-2.5 text-xs">' +
          '<div class="lg:col-span-2"><label class="block font-extrabold text-slate-700 mb-1">Fine-Grained GitHub Token (Contents: Read &amp; write on private repo only)</label>' +
            '<div class="flex gap-1.5">' +
              '<input id="sync-token" type="' + (sync.showTokenPlain ? 'text' : 'password') + '" value="' + esc(c.token) + '" placeholder="github_pat_..." autocomplete="off" spellcheck="false" class="in font-mono" />' +
              '<button type="button" data-act="sync-tog-tok" class="bg shrink-0">' + (sync.showTokenPlain ? 'Hide' : 'Show') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="flex items-end"><label class="flex items-center gap-2 sc w-full cursor-pointer !py-2">' +
            '<input id="sync-auto" type="checkbox" ' + (c.autoSync ? 'checked' : '') + ' />' +
            '<span class="font-bold text-slate-800">Auto-sync on edit &amp; app open</span>' +
          '</label></div>' +
        '</div>' +

        '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">' +
          '<div class="flex flex-wrap gap-1.5">' +
            '<button type="button" data-act="sync-save-test" class="bp">💾 Save &amp; Test Connection</button>' +
            '<button type="button" data-act="sync-now" class="bd">🔄 Sync Now</button>' +
            '<button type="button" data-act="sync-force-push" class="bg">⬆️ Force Push This Device</button>' +
            '<button type="button" data-act="sync-force-pull" class="bg">⬇️ Force Pull Cloud</button>' +
          '</div>' +
          '<button type="button" data-act="sync-disconnect" class="bg !text-rose-700">🗑️ Disconnect</button>' +
        '</div>' +

        (c.lastMessage ? '<div class="p-2.5 rounded-xl border text-xs font-semibold ' + (c.lastStatus === 'error' ? 'bg-rose-50 border-rose-300 text-rose-900' : c.lastStatus === 'conflict' ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-emerald-50 border-emerald-300 text-emerald-950') + '">' + esc(c.lastMessage) + '</div>' : '') +

        /* 1-Tap Device Pairing Code */
        '<div class="sc space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><div class="text-xs font-extrabold text-slate-900">🔗 1-Tap Device Pairing Code (Phone &harr; PC)</div>' +
            '<div class="text-[11px] text-slate-600">Copy this code from your primary device and paste it on your second device to pair in 5 seconds.</div></div>' +
            '<button type="button" data-act="sync-copy-pair" class="bg !py-1.5 !px-3" ' + (!ok ? 'disabled style="opacity:.5"' : '') + '>📋 Copy Pairing Code</button>' +
          '</div>' +
          '<div class="flex flex-wrap sm:flex-nowrap gap-1.5">' +
            '<input id="sync-pair-in" type="text" placeholder="Paste pairing code from your other device..." class="in font-mono" />' +
            '<button type="button" data-act="sync-apply-pair" class="bp shrink-0">Apply Code</button>' +
          '</div>' +
          (sync.pairStatus ? '<div class="text-[11px] font-bold text-indigo-800">' + esc(sync.pairStatus) + '</div>' : '') +
        '</div>' +

        '<div class="sc text-[11px] text-slate-600 space-y-1">' +
          '<div class="font-extrabold text-slate-800">Quick Setup Checklist (1 Minute, Free):</div>' +
          '<ol class="list-decimal pl-4 space-y-0.5">' +
            '<li>On GitHub, create a new <strong>Private repository</strong> named <code>telc-sprint-sync</code> with <strong>Add README</strong> turned on.</li>' +
            '<li>Go to GitHub <strong>Settings &rarr; Developer settings &rarr; Personal access tokens &rarr; Fine-grained tokens &rarr; Generate new token</strong>.</li>' +
            '<li>Under <strong>Repository access</strong>, select <strong>Only select repositories</strong> &rarr; pick <code>telc-sprint-sync</code>.</li>' +
            '<li>Under <strong>Repository permissions</strong>, set <strong>Contents</strong> to <strong>Read and write</strong>, then generate and paste the token above.</li>' +
          '</ol>' +
        '</div>' +
      '</div>';
    }

    var prevSettingsFn = TELC.views.settings;
    TELC.views.settings = function () {
      var st = TELC.state;
      var html = prevSettingsFn();
      var isSyncSub = (st.settingsSubTab === 'sync');
      var btnHtml = '<button type="button" data-act="set-sub" data-sub="sync" class="' + (isSyncSub ? 'bd' : 'bg') + '">☁️ Cloud Sync</button>';

      /* Inject the Cloud Sync sub-tab button cleanly right next to Backup */
      var marker = '💾 Backup, Cartridges &amp; Telemetry</button>';
      if (html.indexOf(marker) !== -1) {
        html = html.replace(marker, marker + btnHtml);
      } else {
        var altMarker = 'data-sub="backup"';
        var pos = html.indexOf(altMarker);
        if (pos !== -1) {
          var endBtn = html.indexOf('</button>', pos);
          if (endBtn !== -1) html = html.slice(0, endBtn + 9) + btnHtml + html.slice(endBtn + 9);
        }
      }

      if (isSyncSub) {
        /* Replace active panel body with Cloud Sync panel */
        var panelMarkers = [
          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-3"><h3 class="text-sm font-extrabold">💾 Full JSON Backup',
          '<div class="cd space-y-3.5"><div class="flex justify-between items-center">',
          '<div class="cd space-y-3"><h3 class="text-base font-extrabold">🔔',
          '<div class="cd space-y-3"><h3 class="text-base font-extrabold">🗓️'
        ];
        var cutIdx = -1;
        for (var i = 0; i < panelMarkers.length; i++) {
          var f = html.indexOf(panelMarkers[i]);
          if (f !== -1) { cutIdx = f; break; }
        }
        if (cutIdx !== -1) {
          html = html.slice(0, cutIdx) + renderSyncSettingsPanel() + '</div>';
        } else {
          html += renderSyncSettingsPanel();
        }
      }
      return html;
    };

    function readSyncDom() {
      var o = document.getElementById('sync-owner');
      var r = document.getElementById('sync-repo');
      var p = document.getElementById('sync-path');
      var d = document.getElementById('sync-dev');
      var t = document.getElementById('sync-token');
      var a = document.getElementById('sync-auto');
      if (o) sync.cfg.owner = o.value.trim();
      if (r) sync.cfg.repo = r.value.trim() || 'telc-sprint-sync';
      if (p) sync.cfg.path = p.value.trim() || 'telc-state.json';
      if (d) sync.cfg.deviceName = d.value.trim() || suggestDeviceLabel();
      if (t) sync.cfg.token = t.value.trim();
      if (a) sync.cfg.autoSync = Boolean(a.checked);
      persistSyncCfg();
    }

    /* Register Actions */
    TELC.registerActions({
      'hdr-sync-click': function () {
        if (!sync.isConfigured()) {
          if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
          TELC.state.activeTab = 'settings';
          TELC.state.settingsSubTab = 'sync';
          TELC.saveState(true, true);
          TELC.renderMain();
          return;
        }
        if (sync.conflict) {
          if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
          TELC.state.activeTab = 'settings';
          TELC.state.settingsSubTab = 'sync';
          TELC.renderMain();
          return;
        }
        if (sync.cfg.dirty) pushLocal({ silent: false });
        else pullRemote({ silent: false });
      },
      'sync-tog-tok': function () {
        readSyncDom();
        sync.showTokenPlain = !sync.showTokenPlain;
        TELC.renderMain();
      },
      'sync-save-test': function () {
        readSyncDom();
        if (!sync.isConfigured()) {
          sync.cfg.lastStatus = 'error';
          sync.cfg.lastMessage = 'Enter GitHub Username, Repo, Data File, and Fine-Grained Token first.';
          TELC.renderMain();
          return;
        }
        pullRemote({ silent: false }).then(function () { TELC.renderMain(); });
      },
      'sync-now': function () {
        readSyncDom();
        if (!sync.isConfigured()) { TELC.showToast('Sync Not Configured', 'Enter your private GitHub repo details first.', false); return; }
        if (sync.cfg.dirty) pushLocal({ silent: false }).then(function () { TELC.renderMain(); });
        else pullRemote({ silent: false }).then(function () { TELC.renderMain(); });
      },
      'sync-force-push': function () {
        readSyncDom();
        if (!sync.isConfigured()) { TELC.showToast('Sync Not Configured', 'Enter your private GitHub repo details first.', false); return; }
        if (sync.conflict && sync.conflict.remoteSha) sync.cfg.lastSha = sync.conflict.remoteSha;
        pushLocal({ silent: false }).then(function () { TELC.renderMain(); });
      },
      'sync-force-pull': function () {
        readSyncDom();
        if (!sync.isConfigured()) { TELC.showToast('Sync Not Configured', 'Enter your private GitHub repo details first.', false); return; }
        pullRemote({ force: true, silent: false }).then(function () { TELC.renderMain(); });
      },
      'sync-merge': function () {
        if (!sync.conflict) return;
        var merged = sync.smartMergeStates(TELC.state, sync.conflict.remoteState);
        TELC.hydrateState(merged);
        TELC.saveState(true, true);
        sync.cfg.lastSha = sync.conflict.remoteSha || sync.cfg.lastSha;
        sync.conflict = null;
        pushLocal({ silent: false }).then(function () { TELC.renderMain(); });
      },
      'sync-disconnect': function () {
        if (sync.pushTimer) { clearTimeout(sync.pushTimer); sync.pushTimer = null; }
        sync.cfg.token = '';
        sync.cfg.lastSha = '';
        sync.cfg.dirty = false;
        sync.conflict = null;
        sync.cfg.lastStatus = 'idle';
        sync.cfg.lastMessage = 'Disconnected from GitHub Sync. Local data remains safe on this device.';
        persistSyncCfg();
        updateHeaderSyncUi();
        TELC.renderMain();
      },
      'sync-copy-pair': function () {
        readSyncDom();
        if (!sync.isConfigured()) return;
        var code = utf8ToBase64(JSON.stringify({
          owner: sync.cfg.owner,
          repo: sync.cfg.repo,
          path: sync.cfg.path,
          branch: sync.cfg.branch,
          token: sync.cfg.token
        }));
        TELC.copyTextSafe(code);
        sync.pairStatus = '✓ Pairing code copied! Paste it into Cloud Sync on your other device.';
        TELC.showToast('Pairing Code Copied', 'Paste into ⚙️ Settings → ☁️ Cloud Sync on your other device.', false);
        TELC.renderMain();
      },
      'sync-apply-pair': function () {
        var inp = document.getElementById('sync-pair-in');
        var raw = inp ? inp.value.trim() : '';
        if (!raw) return;
        try {
          var parsed = JSON.parse(base64ToUtf8(raw));
          if (!parsed.owner || !parsed.repo || !parsed.token) throw new Error('Incomplete pairing code.');
          sync.cfg.owner = parsed.owner;
          sync.cfg.repo = parsed.repo;
          sync.cfg.path = parsed.path || 'telc-state.json';
          sync.cfg.branch = parsed.branch || 'main';
          sync.cfg.token = parsed.token;
          sync.cfg.lastSha = '';
          sync.pairStatus = '✓ Paired! Pull or Smart Merge your cloud progress now.';
          persistSyncCfg();
          updateHeaderSyncUi();
          pullRemote({ silent: false }).then(function () { TELC.renderMain(); });
        } catch (e) {
          sync.pairStatus = '✗ Invalid pairing code.';
          TELC.renderMain();
        }
      }
    });

    /* Auto-pull on boot, visibility return, and reconnect */
    document.addEventListener('visibilitychange', function () {
      if (!sync.isConfigured()) return;
      if (document.visibilityState === 'hidden') {
        if (sync.cfg.dirty && navigator.onLine && !sync.conflict) pushLocal({ silent: true });
      } else if (document.visibilityState === 'visible') {
        var elapsed = Date.now() - (sync.cfg.lastPullAt || 0);
        if (elapsed > PULL_THROTTLE_MS && navigator.onLine) {
          pullRemote({ silent: true });
        }
      }
    });

    window.addEventListener('online', function () {
      if (!sync.isConfigured()) return;
      if (sync.cfg.dirty && !sync.conflict) pushLocal({ silent: true });
      else pullRemote({ silent: true });
    });

    updateHeaderSyncUi();
    if (sync.isConfigured() && navigator.onLine) {
      var _deferPull = window.requestIdleCallback || function (fn) { setTimeout(fn, 2500); };
      _deferPull(function () { pullRemote({ silent: true }); });
    }
  })();

/* __V2426_VAULT_AND_HISTORY_RECOVERY__ */
/* __V2430_APP_WIDE_DEEP_RECOVERY_ENGINE__ */
(function initV2430AppWideDeepRecovery() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2430DeepRecovery) return;
  TELC._v2430DeepRecovery = true;

  var esc = TELC.kit.esc;
  var SYNC_CFG_KEY = 'telc_cloud_sync_v1';
  var SYNC_SESSION_TOKEN_KEY = 'telc_cloud_sync_token_session_v1';
  var AUTO_BOOT_FLAG_KEY = 'telc_deep_recovery_autoran_v2430';
  var UNDO_IDB_KEY = 'telc_pre_recovery_undo_v2430';
  var META_LS_KEY = 'telc_recovery_meta_v2430';

  var recUi = {
    commitLimit: 250,          /* 250 (Default, 3 pages) | 500 (Ultra-Deep, 5 pages) */
    busy: false,
    mode: '',                  /* 'recover' | 'preview' | 'json' */
    progressText: '',
    undoConfirmOpen: false,
    hasUndoSnapshot: false,
    undoSavedAt: 0,
    lastReport: null           /* { ts, dryRun, sourceLabel, totalCommits, checkedCommits, localSnaps, oldestIso, newestIso, ghErr, counts, totalAdded } */
  };

  /* Hydrate persisted last-scan summary & check if an Undo snapshot exists in IndexedDB */
  try {
    var savedMeta = window.localStorage ? window.localStorage.getItem(META_LS_KEY) : null;
    if (savedMeta && savedMeta !== '[object Object]') {
      var pm = JSON.parse(savedMeta);
      if (pm && typeof pm === 'object') {
        if (pm.commitLimit === 500) recUi.commitLimit = 500;
        if (pm.lastReport) recUi.lastReport = pm.lastReport;
      }
    }
  } catch (e) {}

  function persistRecMeta() {
    try {
      var payload = JSON.stringify({
        commitLimit: recUi.commitLimit,
        lastReport: recUi.lastReport
      });
      if (TELC.SafeStorage && TELC.SafeStorage.setItem) TELC.SafeStorage.setItem(META_LS_KEY, payload);
      else if (window.localStorage) window.localStorage.setItem(META_LS_KEY, payload);
    } catch (e) {}
  }

  function checkUndoAvailability() {
    if (!TELC.IdbKV || typeof TELC.IdbKV.get !== 'function') return;
    TELC.IdbKV.get(UNDO_IDB_KEY).then(function (snap) {
      var obj = typeof snap === 'string' ? (function () { try { return JSON.parse(snap); } catch (e) { return null; } })() : snap;
      if (obj && obj.state && typeof obj.state === 'object') {
        recUi.hasUndoSnapshot = true;
        recUi.undoSavedAt = Number(obj.savedAt) || 0;
      } else {
        recUi.hasUndoSnapshot = false;
        recUi.undoSavedAt = 0;
      }
    }).catch(function () {});
  }
  setTimeout(checkUndoAvailability, 700);

  function savePreRecoveryUndoSnapshot() {
    if (!TELC.IdbKV || typeof TELC.IdbKV.set !== 'function' || !TELC.state) {
      return Promise.resolve(false);
    }
    var snap = {
      savedAt: Date.now(),
      state: JSON.parse(JSON.stringify(TELC.state))
    };
    return TELC.IdbKV.set(UNDO_IDB_KEY, snap).then(function (ok) {
      if (ok) {
        recUi.hasUndoSnapshot = true;
        recUi.undoSavedAt = snap.savedAt;
      }
      return ok;
    }).catch(function () { return false; });
  }

  function normKey(s) {
    return TELC.normAns ? TELC.normAns(s) : String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function stripTagsPlain(s) {
    if (TELC.stripColorTags) return TELC.stripColorTags(s);
    return String(s || '').replace(/\{[a-z]+:([^}]+)\}/gi, '$1').trim();
  }

  /* Exact Saved-Letter Content Signature (Matches 03-command-and-shell.js dedupeSavedLetters 1:1!) */
  function letterContentSig(l) {
    if (!l) return '';
    var bodyNorm = normKey(String(l.text || ''));
    if (!bodyNorm) return '';
    if (bodyNorm.length > 30) return bodyNorm;
    var head = l.promptId ? String(l.promptId) : normKey(String(l.title || ''));
    return head + '::' + bodyNorm;
  }

  function b64ToUtf8(b64) {
    var clean = String(b64 || '').replace(/\s+/g, '');
    var bin = window.atob(clean);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function unwrapStateEnvelope(raw) {
    var obj = raw;
    if (typeof obj === 'string') {
      if (!obj || obj === '[object Object]') return null;
      try { obj = JSON.parse(obj); } catch (e) { return null; }
    }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    if (obj.state && typeof obj.state === 'object' && !Array.isArray(obj.state)) return obj.state;
    if (obj.data && obj.data.state && typeof obj.data.state === 'object') return obj.data.state;
    if (obj.payload && typeof obj.payload === 'object' && !Array.isArray(obj.payload)) return obj.payload;
    return obj;
  }

  function readSyncAuth() {
    var live = (TELC.sync && TELC.sync.cfg) || {};
    var saved = {};
    var sessTok = '';
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null;
      saved = (raw && raw !== '[object Object]') ? (JSON.parse(raw) || {}) : {};
    } catch (e) {}
    try {
      if (window.sessionStorage) {
        sessTok = window.sessionStorage.getItem(SYNC_SESSION_TOKEN_KEY) ||
                  window.sessionStorage.getItem('telc_sync_session_token') || '';
      }
    } catch (e) {}

    var owner = String(live.owner || saved.owner || '').trim();
    var repo = String(live.repo || saved.repo || '').trim();
    var token = String(live.token || saved.token || sessTok || '').trim();
    var branch = String(live.branch || saved.branch || 'main').trim();
    var path = String(live.path || saved.path || 'telc-state.json').trim().replace(/^\/+/, '');

    if (owner && repo && token) {
      return { owner: owner, repo: repo, branch: branch, path: path, token: token };
    }
    return null;
  }

  function emptyCategoryCounts() {
    return {
      letters: 0,
      drafts: 0,
      corrections: 0,
      driveDigests: 0,
      vocab: 0,
      gradesAndMaps: 0,
      speakingAndIdeas: 0,
      faithAndSoap: 0,
      familyAndLife: 0
    };
  }

  function sumCategoryCounts(c) {
    if (!c) return 0;
    return (c.letters || 0) + (c.drafts || 0) + (c.corrections || 0) +
      (c.driveDigests || 0) + (c.vocab || 0) + (c.gradesAndMaps || 0) +
      (c.speakingAndIdeas || 0) + (c.faithAndSoap || 0) + (c.familyAndLife || 0);
  }

  /* =====================================================================
     IDEMPOTENT APP-WIDE HISTORICAL UNION ENGINE (SUPPORTS LIVE & DRY-RUN)
     - Current active state ALWAYS wins for active settings, today's schedule,
       and non-empty drafts/fields.
     - Items explicitly marked `deleted: true` in current state stay deleted (Q5A).
     - Content-signature + ID deduplication guarantees 0 duplicates across runs!
     ===================================================================== */
  function mergeHistoricalSnapshotsIntoTarget(targetState, rawSnapshots) {
    var st = targetState;
    var counts = emptyCategoryCounts();
    if (!st || !Array.isArray(rawSnapshots) || !rawSnapshots.length) {
      return counts;
    }

    var todayId = (TELC.kit && TELC.kit.time && TELC.kit.time.todayIso)
      ? TELC.kit.time.todayIso()
      : new Date().toISOString().slice(0, 10);
    var activeDayId = st.selectedDayId || todayId;

    /* --- A. Saved Letters Index (Content Signature + ID + Deleted Tombstone Set) --- */
    st.savedLetters = Array.isArray(st.savedLetters) ? st.savedLetters : [];
    var letBySig = {};
    var letDeletedIds = {};
    var letDeletedSigs = {};
    st.savedLetters.forEach(function (l) {
      if (!l) return;
      var sig = letterContentSig(l);
      if (l.deleted) {
        if (l.id) letDeletedIds[l.id] = 1;
        if (sig) letDeletedSigs[sig] = 1;
        return;
      }
      if (sig) letBySig[sig] = l;
      if (l.id) letBySig['id::' + l.id] = l;
    });

    /* --- B. Corrections Vault Index (`norm(orig)::norm(plain)`) --- */
    st.correctionsLog = Array.isArray(st.correctionsLog) ? st.correctionsLog : [];
    var corrBySig = {};
    var corrDeletedSigs = {};
    st.correctionsLog.forEach(function (c) {
      if (!c) return;
      var plain = (c.correctedPlain || stripTagsPlain(c.correctedTagged)).trim();
      var sig = normKey(c.original || '') + '::' + normKey(plain);
      if (c.deleted) {
        if (sig !== '::') corrDeletedSigs[sig] = 1;
        return;
      }
      if (sig !== '::') corrBySig[sig] = c;
    });

    function tryAddOrEnrichCorrection(rawC, fallbackMeta) {
      if (!rawC || rawC.deleted) return;
      var plain = String(rawC.correctedPlain || stripTagsPlain(rawC.correctedTagged || '')).trim();
      if (!plain) return;
      var orig = String(rawC.original || '(blank)').trim();
      var sig = normKey(orig) + '::' + normKey(plain);
      if (sig === '::' || corrDeletedSigs[sig]) return;
      if (!corrBySig[sig]) {
        var copy = JSON.parse(JSON.stringify(rawC));
        if (!copy.id) copy.id = 'rec_c_' + Date.now() + '_' + Math.floor(Math.random() * 99999);
        copy.original = orig;
        copy.correctedPlain = plain;
        if (!copy.correctedTagged) copy.correctedTagged = plain;
        if (!copy.category) copy.category = (fallbackMeta && fallbackMeta.category) || 'Grammar';
        if (!copy.source) copy.source = (fallbackMeta && fallbackMeta.source) || 'Recovered History';
        if (!copy.dayId) copy.dayId = (fallbackMeta && fallbackMeta.dayId) || '2026-12-28';
        if (!copy.dateLabel) copy.dateLabel = (fallbackMeta && fallbackMeta.dateLabel) || 'Recovered';
        if (!copy.quizPrompt) copy.quizPrompt = 'Korrigiere: ' + orig + ' → ___';
        if (!copy.quizAnswer) copy.quizAnswer = plain;
        if (!copy.explanation) copy.explanation = 'Recovered from graded history.';
        copy.repeatCount = Math.max(1, Number(copy.repeatCount) || 1);
        copy.mastered = Boolean(copy.mastered);
        corrBySig[sig] = copy;
        st.correctionsLog.push(copy);
        counts.corrections++;
      } else {
        var cur = corrBySig[sig];
        cur.repeatCount = Math.max(Number(cur.repeatCount) || 1, Number(rawC.repeatCount) || 1);
        if (rawC.mastered) cur.mastered = true;
        if (!cur.correctedTagged && rawC.correctedTagged) cur.correctedTagged = rawC.correctedTagged;
        if (!cur.quizPrompt && rawC.quizPrompt) cur.quizPrompt = rawC.quizPrompt;
        if (!cur.quizAnswer && rawC.quizAnswer) cur.quizAnswer = rawC.quizAnswer;
        if (!cur.explanation && rawC.explanation) cur.explanation = rawC.explanation;
      }
    }

    /* --- C. Study Grade History Index --- */
    st.studyGradeHistory = Array.isArray(st.studyGradeHistory) ? st.studyGradeHistory : [];
    var gradeSeen = {};
    var gradeDeleted = {};
    st.studyGradeHistory.forEach(function (g) {
      if (!g) return;
      var gk = (g.id || '') + '|' + (g.mod || '') + '|' + (g.ts || 0);
      if (g.deleted) { gradeDeleted[gk] = 1; if (g.id) gradeDeleted[g.id] = 1; return; }
      gradeSeen[gk] = 1;
      if (g.id) gradeSeen[g.id] = 1;
    });

    /* --- D. Vocab & Drive Vault Indexes --- */
    st.driveDigestMap = (st.driveDigestMap && typeof st.driveDigestMap === 'object') ? st.driveDigestMap : {};
    st.drivePagePins = (st.drivePagePins && typeof st.drivePagePins === 'object') ? st.drivePagePins : {};
    st.vocabMastered = st.vocabMastered || {};
    st.vocabSrsMap = st.vocabSrsMap || {};
    st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
    var vocBySg = {}, vocDelSg = {};
    st.vocabCustomDeck.forEach(function (w) {
      if (!w || !w.sg) return;
      var sk = normKey(w.sg);
      if (w.deleted) { vocDelSg[sk] = 1; if (w.id) vocDelSg[w.id] = 1; return; }
      vocBySg[sk] = w;
      if (w.id) vocBySg['id::' + w.id] = w;
    });

    /* --- E. Generic ID + Content-Signature Dedup Helper for All Pillar Arrays --- */
    function buildArrayIndex(arr, sigFn) {
      var seen = {}, deleted = {};
      (arr || []).forEach(function (it) {
        if (!it) return;
        var idKey = it.id ? ('id::' + it.id) : '';
        var cSig = sigFn ? sigFn(it) : '';
        var sKey = cSig ? ('sig::' + cSig) : '';
        if (it.deleted) {
          if (idKey) deleted[idKey] = 1;
          if (sKey) deleted[sKey] = 1;
          return;
        }
        if (idKey) seen[idKey] = it;
        if (sKey) seen[sKey] = it;
      });
      return { seen: seen, deleted: deleted };
    }

    function mergeArrayItem(arrKey, item, idxObj, sigFn, countBucket) {
      if (!item || item.deleted) return;
      var idKey = item.id ? ('id::' + item.id) : '';
      var cSig = sigFn ? sigFn(item) : '';
      var sKey = cSig ? ('sig::' + cSig) : '';
      if (!idKey && !sKey) return;
      if ((idKey && idxObj.deleted[idKey]) || (sKey && idxObj.deleted[sKey])) return;
      if ((idKey && idxObj.seen[idKey]) || (sKey && idxObj.seen[sKey])) return;
      var clone = JSON.parse(JSON.stringify(item));
      if (!clone.id) clone.id = arrKey.slice(0, 4) + '_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
      st[arrKey].push(clone);
      if (clone.id) idxObj.seen['id::' + clone.id] = clone;
      if (sKey) idxObj.seen[sKey] = clone;
      counts[countBucket]++;
    }

    var arraySpecs = [
      ['everydaySpeakSessions', function (x) { return normKey(x.title || '') + '::' + (x.ts || '') + '::' + normKey(x.rawTranscript || '').slice(0, 60); }, 'speakingAndIdeas'],
      ['spkCustomLessons',      function (x) { return normKey(x.title || '') + '::' + normKey(x.situation || '').slice(0, 50); }, 'speakingAndIdeas'],
      ['geistesblitzIdeas',     function (x) { return (x.tag || '') + '::' + normKey(x.text || ''); }, 'speakingAndIdeas'],
      ['sbCustomCards',         function (x) { return (x.cat || '') + '::' + normKey(x.t || ''); }, 'gradesAndMaps'],
      ['mockExamHistory',       function (x) { return (x.examId || '') + '::' + (x.finishedAt || x.ts || '') + '::' + (x.totalPts || ''); }, 'gradesAndMaps'],
      ['mockExamCustomBank',    function (x) { return (x.level || '') + '::' + normKey(x.title || ''); }, 'gradesAndMaps'],
      ['customCartridges',      function (x) { return normKey(x.title || x.name || ''); }, 'gradesAndMaps'],
      ['faithWallEntries',      function (x) { return (x.kind || '') + '::' + normKey(x.title || '') + '::' + normKey(x.body || ''); }, 'faithAndSoap'],
      ['faithBiblePlans',       function (x) { return normKey(x.title || ''); }, 'faithAndSoap'],
      ['hothItems',             function (x) { return (x.sec || x.section || '') + '::' + normKey(x.title || ''); }, 'familyAndLife'],
      ['tripsSavedItems',       function (x) { return normKey(x.title || x.name || ''); }, 'familyAndLife'],
      ['tripsDiscoveredLocal',  function (x) { return normKey(x.title || x.name || ''); }, 'familyAndLife'],
      ['tripsDiscoveredGetaways', function (x) { return normKey(x.title || x.name || ''); }, 'familyAndLife'],
      ['familyBoardGames',      function (x) { return normKey(x.name || x.title || ''); }, 'familyAndLife'],
      ['familyComboFavorites',  function (x) { return normKey(x.title || ''); }, 'familyAndLife'],
      ['familyEnrolledMembers', function (x) { return normKey(x.name || '') + '::' + (x.dob || ''); }, 'familyAndLife'],
      ['customDayPresets',      function (x) { return normKey(x.name || ''); }, 'familyAndLife'],
      ['recurringUserCards',    function (x) { return (x.kind || '') + '::' + normKey(x.title || '') + '::' + (x.startHm || ''); }, 'familyAndLife'],
      ['customScrapedThemes',   function (x) { return (x.mode || '') + '::' + normKey(x.name || ''); }, 'familyAndLife'],
      ['customStylePacks',      function (x) { return normKey(x.name || ''); }, 'familyAndLife']
    ];

    var arrayIndexes = {};
    arraySpecs.forEach(function (sp) {
      var k = sp[0];
      st[k] = Array.isArray(st[k]) ? st[k] : [];
      arrayIndexes[k] = buildArrayIndex(st[k], sp[1]);
    });

    /* Iterate through every historical snapshot (newest -> oldest so richest recent grades win first) */
    rawSnapshots.forEach(function (rawSnap) {
      var hs = unwrapStateEnvelope(rawSnap);
      if (!hs || typeof hs !== 'object') return;

      /* 1. SAVED LETTERS & GRADING HISTORY (`savedLetters`) */
      (hs.savedLetters || []).forEach(function (l, idx) {
        if (!l || l.deleted) return;
        var tv = String(l.text || '').trim();
        if (!tv) return;
        var sig = letterContentSig(l);
        if (!sig) return;
        if ((l.id && letDeletedIds[l.id]) || letDeletedSigs[sig]) return;

        var existing = letBySig[sig] || (l.id ? letBySig['id::' + l.id] : null);
        if (!existing) {
          var lc = JSON.parse(JSON.stringify(l));
          if (!lc.id) lc.id = 'brf_' + (lc.ts || (Date.now() - idx * 1000));
          if (!lc.words) lc.words = tv.split(/\s+/).length;
          st.savedLetters.push(lc);
          letBySig[sig] = lc;
          letBySig['id::' + lc.id] = lc;
          counts.letters++;
        } else {
          /* Enrich existing letter if historical snapshot carried AI grading and current copy was ungraded */
          if (!existing.grade && l.grade) {
            existing.grade = JSON.parse(JSON.stringify(l.grade));
            counts.letters++;
          }
          if (!existing.lvl && l.lvl) existing.lvl = l.lvl;
          if (!existing.date && l.date) existing.date = l.date;
        }

        /* Also harvest any embedded letter `grade.errs` `[cat, orig, tagged, why]` into Corrections Vault! */
        if (l.grade && Array.isArray(l.grade.errs)) {
          l.grade.errs.forEach(function (ge) {
            if (!Array.isArray(ge) || ge.length < 3) return;
            tryAddOrEnrichCorrection({
              category: ge[0] || 'Grammar',
              original: ge[1] || '(blank)',
              correctedTagged: ge[2] || '',
              correctedPlain: stripTagsPlain(ge[2] || ''),
              explanation: ge[3] || 'Recovered from Saved Letter grading feedback.'
            }, {
              source: 'Briefe: ' + (l.title || 'Saved Letter'),
              dateLabel: l.date || 'Recovered'
            });
          });
        }
      });

      /* 2. WRITING, ORAL & DRILL DRAFTS (Fill ONLY missing/empty keys — never overwrite current typing!) */
      ['writeDrafts', 'oralNotes', 'oralPrepNotes', 'oralCustomRm', 'drillTexts', 'cartridgeAnswers', 'vocabCustomSentence', 'vocabAiSentences', 'verbAiSets'].forEach(function (dk) {
        if (!hs[dk] || typeof hs[dk] !== 'object') return;
        st[dk] = (st[dk] && typeof st[dk] === 'object') ? st[dk] : {};
        Object.keys(hs[dk]).forEach(function (subK) {
          var hVal = hs[dk][subK];
          var cVal = st[dk][subK];
          var hNonEmpty = (typeof hVal === 'string') ? Boolean(hVal.trim()) : Boolean(hVal && Object.keys(hVal).length);
          var cEmpty = (cVal == null) || (typeof cVal === 'string' && !cVal.trim()) || (typeof cVal === 'object' && !Object.keys(cVal).length);
          if (hNonEmpty && cEmpty) {
            st[dk][subK] = JSON.parse(JSON.stringify(hVal));
            counts.drafts++;
          }
        });
      });
      ['verbPerfektJournal', 'gramFreeText', 'vocabDrillFree', 'tmTutorDraft'].forEach(function (sk) {
        if (typeof hs[sk] === 'string' && hs[sk].trim() && (!st[sk] || !String(st[sk]).trim())) {
          st[sk] = hs[sk];
          counts.drafts++;
        }
      });
      ['writeLeitpunkte', 'oralRubric'].forEach(function (bk) {
        if (!hs[bk] || typeof hs[bk] !== 'object') return;
        st[bk] = st[bk] || {};
        Object.keys(hs[bk]).forEach(function (k) {
          if (hs[bk][k] && !st[bk][k]) st[bk][k] = hs[bk][k];
        });
      });
      ['writeAiPrompt', 'oralAiPrompt', 'clozeAiData', 'drillsAiCards', 'gramAiItems', 'sbAiLesson', 'sbAiChallenges', 'vgmAiReDrillItems', 'tmVaultClinic'].forEach(function (pk) {
        if (hs[pk] && !st[pk]) {
          st[pk] = JSON.parse(JSON.stringify(hs[pk]));
          counts.drafts++;
        }
      });

      /* 3. CORRECTIONS VAULT & STUDY GRADE HISTORY */
      (hs.correctionsLog || []).forEach(function (c) {
        tryAddOrEnrichCorrection(c, null);
      });

      (hs.studyGradeHistory || []).forEach(function (g) {
        if (!g || g.deleted) return;
        var gk = (g.id || '') + '|' + (g.mod || '') + '|' + (g.ts || 0);
        if (gradeDeleted[gk] || (g.id && gradeDeleted[g.id])) return;
        if (!gradeSeen[gk] && !(g.id && gradeSeen[g.id])) {
          gradeSeen[gk] = 1;
          if (g.id) gradeSeen[g.id] = 1;
          st.studyGradeHistory.push(JSON.parse(JSON.stringify(g)));
          counts.gradesAndMaps++;
        }
        if (Array.isArray(g.errs)) {
          g.errs.forEach(function (e) {
            if (!Array.isArray(e) || e.length < 3) return;
            tryAddOrEnrichCorrection({
              category: e[0] || 'Grammar',
              original: e[1] || '(blank)',
              correctedTagged: e[2] || '',
              correctedPlain: stripTagsPlain(e[2] || ''),
              quizPrompt: e[3] || '',
              quizAnswer: e[4] || '',
              explanation: e[5] || 'Recovered from graded drill history.'
            }, {
              dayId: g.dayId || '2026-12-28',
              dateLabel: g.dateLbl || 'Recovered',
              source: g.title || g.mod || 'Study Drill'
            });
          });
        }
      });

      /* Study Session Telemetry Per-Day Additive Union */
      if (hs.studySessionLog && typeof hs.studySessionLog === 'object') {
        st.studySessionLog = st.studySessionLog || {};
        Object.keys(hs.studySessionLog).forEach(function (dId) {
          var hDay = hs.studySessionLog[dId];
          if (!hDay || typeof hDay !== 'object') return;
          if (!st.studySessionLog[dId]) {
            st.studySessionLog[dId] = JSON.parse(JSON.stringify(hDay));
            counts.gradesAndMaps++;
          } else {
            var cDay = st.studySessionLog[dId];
            cDay.minByMod = cDay.minByMod || {};
            Object.keys(hDay.minByMod || {}).forEach(function (m) {
              var hm = Number(hDay.minByMod[m]) || 0;
              if (hm > (Number(cDay.minByMod[m]) || 0)) {
                cDay.minByMod[m] = hm;
              }
            });
            cDay.manualDone = Object.assign({}, hDay.manualDone || {}, cDay.manualDone || {});
            cDay.partial = Object.assign({}, hDay.partial || {}, cDay.partial || {});
            cDay.drills = Math.max(Number(cDay.drills) || 0, Number(hDay.drills) || 0);
            cDay.gradedCnt = Math.max(Number(cDay.gradedCnt) || 0, Number(hDay.gradedCnt) || 0);
            cDay.sumPct = Math.max(Number(cDay.sumPct) || 0, Number(hDay.sumPct) || 0);
          }
        });
      }

      /* 4. GOOGLE DRIVE AI DIGESTS & PINNED PAGES */
      Object.keys(hs.driveDigestMap || {}).forEach(function (fid) {
        var d = hs.driveDigestMap[fid];
        if (d && d.topic && !st.driveDigestMap[fid]) {
          st.driveDigestMap[fid] = JSON.parse(JSON.stringify(d));
          counts.driveDigests++;
        }
      });
      if (hs.bookReadingPins && typeof hs.bookReadingPins === 'object') {
        st.bookReadingPins = Object.assign({}, hs.bookReadingPins, st.bookReadingPins || {});
      }
      Object.keys(hs.drivePagePins || {}).forEach(function (pk) {
        if (st.drivePagePins[pk] == null && hs.drivePagePins[pk] != null) {
          st.drivePagePins[pk] = hs.drivePagePins[pk];
          counts.driveDigests++;
        }
      });

      /* 5. VOCABULARY MASTERY, ANKI SM-2 SRS & CUSTOM DECK */
      Object.keys(hs.vocabMastered || {}).forEach(function (wk) {
        if (hs.vocabMastered[wk] && !st.vocabMastered[wk]) {
          st.vocabMastered[wk] = true;
          counts.vocab++;
        }
      });
      Object.keys(hs.vocabSrsMap || {}).forEach(function (wk) {
        var hSrs = hs.vocabSrsMap[wk];
        if (!hSrs || typeof hSrs !== 'object') return;
        var cSrs = st.vocabSrsMap[wk];
        if (!cSrs) {
          st.vocabSrsMap[wk] = JSON.parse(JSON.stringify(hSrs));
          counts.vocab++;
        } else if ((Number(hSrs.reps) || 0) > (Number(cSrs.reps) || 0) && (Number(hSrs.lastRev || hSrs.due) || 0) > (Number(cSrs.lastRev || 0))) {
          st.vocabSrsMap[wk] = JSON.parse(JSON.stringify(hSrs));
          counts.vocab++;
        }
      });
      (hs.vocabCustomDeck || []).forEach(function (w) {
        if (!w || w.deleted || !w.sg) return;
        var sk = normKey(w.sg);
        if (vocDelSg[sk] || (w.id && vocDelSg[w.id])) return;
        if (!vocBySg[sk] && !(w.id && vocBySg['id::' + w.id])) {
          var wc = JSON.parse(JSON.stringify(w));
          st.vocabCustomDeck.push(wc);
          vocBySg[sk] = wc;
          if (wc.id) vocBySg['id::' + wc.id] = wc;
          counts.vocab++;
        }
      });
      if ((!st.vocabOrbitIds || !st.vocabOrbitIds.length) && Array.isArray(hs.vocabOrbitIds) && hs.vocabOrbitIds.length) {
        st.vocabOrbitIds = hs.vocabOrbitIds.slice(0, 8);
      }

      /* 6. BOOLEAN MASTERY MAPS, TEACHER UNITS, COUNTERS & DRILL ANSWERS */
      [
        'verbMastered69', 'vgmMapMastered', 'vgmMapRevisit', 'mapDone', 'mapFlag',
        'sbLessonDone', 'sbChalDone', 'drillDone', 'spkAcademyDone', 'phaseChecks',
        'tmUnitDone', 'tmSkipDiag', 'tmDoneUnits', 'tmSkippedUnits'
      ].forEach(function (mk) {
        if (!hs[mk] || typeof hs[mk] !== 'object') return;
        st[mk] = st[mk] || {};
        Object.keys(hs[mk]).forEach(function (k) {
          if (hs[mk][k] && !st[mk][k]) {
            st[mk][k] = true;
            counts.gradesAndMaps++;
          }
        });
      });

      st.vgmWorkbookScores = st.vgmWorkbookScores || {};
      Object.keys(hs.vgmWorkbookScores || {}).forEach(function (wk) {
        var hv = Number(hs.vgmWorkbookScores[wk]) || 0;
        if (hv > (Number(st.vgmWorkbookScores[wk]) || 0)) {
          st.vgmWorkbookScores[wk] = hv;
          counts.gradesAndMaps++;
        }
      });

      ['sb70Count', 'sb40Count', 'storiesCount', 'smallTalkCount'].forEach(function (ck) {
        var hv = Number(hs[ck]) || 0;
        if (hv > (Number(st[ck]) || 0)) {
          st[ck] = hv;
          counts.gradesAndMaps++;
        }
      });

      if (hs.mockScores && typeof hs.mockScores === 'object') {
        st.mockScores = st.mockScores || {};
        ['t1', 't2', 't3'].forEach(function (slot) {
          if (!hs.mockScores[slot]) return;
          st.mockScores[slot] = st.mockScores[slot] || {};
          Object.keys(hs.mockScores[slot]).forEach(function (fk) {
            if (!st.mockScores[slot][fk] && hs.mockScores[slot][fk]) {
              st.mockScores[slot][fk] = hs.mockScores[slot][fk];
              counts.gradesAndMaps++;
            }
          });
        });
      }

      if (hs.tmDiagState && typeof hs.tmDiagState === 'object') {
        if (!st.tmDiagState || (!st.tmDiagState.result && hs.tmDiagState.result)) {
          st.tmDiagState = JSON.parse(JSON.stringify(hs.tmDiagState));
          counts.gradesAndMaps++;
        }
      }

      [
        'vgmWorkbookAnswers', 'vgmQuizPicked', 'gramAnswers', 'verbGridAnswers',
        'verbDrillAnswers', 'verbRoutineChecks', 'sbQuizAnswers', 'sbClozeAnswers',
        'sbSwapAnswers', 'sbConnAnswers', 'sbChalAnswers', 'sbArchAnswers',
        'spkSlotAnswers', 'spkRoleplayMap', 'spkCapClozeAnswers', 'mockAudioUrls',
        'tmCustomDrills', 'tmCustomDrillAns'
      ].forEach(function (ak) {
        if (!hs[ak] || typeof hs[ak] !== 'object') return;
        st[ak] = st[ak] || {};
        Object.keys(hs[ak]).forEach(function (k) {
          if (st[ak][k] == null || st[ak][k] === '') {
            st[ak][k] = JSON.parse(JSON.stringify(hs[ak][k]));
          }
        });
      });

      /* 7. ALL PILLAR ID/CONTENT ARRAYS (Speaking, Geistesblitz, Faith Wall, Plans, Habits, Trips, Family, Presets) */
      arraySpecs.forEach(function (sp) {
        var k = sp[0], sigFn = sp[1], bucket = sp[2];
        (hs[k] || []).forEach(function (item) {
          mergeArrayItem(k, item, arrayIndexes[k], sigFn, bucket);
        });
      });

      /* 8. FAITH S.O.A.P. ENTRIES, JOURNALS, STUDY Q&A & PLAN DONE DAYS */
      if (hs.faithPlanDoneDays && typeof hs.faithPlanDoneDays === 'object') {
        st.faithPlanDoneDays = st.faithPlanDoneDays || {};
        Object.keys(hs.faithPlanDoneDays).forEach(function (pid) {
          st.faithPlanDoneDays[pid] = st.faithPlanDoneDays[pid] || {};
          Object.keys(hs.faithPlanDoneDays[pid] || {}).forEach(function (dKey) {
            if (hs.faithPlanDoneDays[pid][dKey] && !st.faithPlanDoneDays[pid][dKey]) {
              st.faithPlanDoneDays[pid][dKey] = true;
              counts.faithAndSoap++;
            }
          });
        });
      }

      ['faithSoapEntries', 'faithJournal', 'faithFamilyDevo', 'faithEveningDevo', 'faithBpVideoOverrides', 'faithPlanPodcastOverrides'].forEach(function (fk) {
        if (!hs[fk] || typeof hs[fk] !== 'object') return;
        st[fk] = st[fk] || {};
        Object.keys(hs[fk]).forEach(function (outerK) {
          var hObj = hs[fk][outerK];
          if (!hObj) return;
          if (!st[fk][outerK]) {
            st[fk][outerK] = JSON.parse(JSON.stringify(hObj));
            counts.faithAndSoap++;
          } else if (typeof hObj === 'object' && typeof st[fk][outerK] === 'object') {
            Object.keys(hObj).forEach(function (subK) {
              var hv = hObj[subK], cv = st[fk][outerK][subK];
              if (hv && (cv == null || cv === '')) {
                st[fk][outerK][subK] = JSON.parse(JSON.stringify(hv));
                counts.faithAndSoap++;
              } else if (hv && typeof hv === 'object' && cv && typeof cv === 'object') {
                Object.keys(hv).forEach(function (leafK) {
                  if (hv[leafK] && (cv[leafK] == null || cv[leafK] === '')) {
                    cv[leafK] = JSON.parse(JSON.stringify(hv[leafK]));
                    counts.faithAndSoap++;
                  }
                });
              }
            });
          }
        });
      });

      if (hs.faithQA && typeof hs.faithQA === 'object') {
        st.faithQA = st.faithQA || {};
        Object.keys(hs.faithQA).forEach(function (dId) {
          var hArr = hs.faithQA[dId];
          if (!Array.isArray(hArr) || !hArr.length) return;
          st.faithQA[dId] = Array.isArray(st.faithQA[dId]) ? st.faithQA[dId] : [];
          var qSeen = {};
          st.faithQA[dId].forEach(function (q) { if (q && q.q) qSeen[normKey(q.q)] = 1; });
          hArr.forEach(function (q) {
            if (q && q.q && !qSeen[normKey(q.q)]) {
              qSeen[normKey(q.q)] = 1;
              st.faithQA[dId].push(JSON.parse(JSON.stringify(q)));
              counts.faithAndSoap++;
            }
          });
        });
      }

      /* 9. FAMILY PINNED/EXTRA TASKS, BIRTHDAY PREP, EXERCISE & HISTORICAL DAY LOGS */
      if (hs.familyPinnedTasks && typeof hs.familyPinnedTasks === 'object') {
        st.familyPinnedTasks = st.familyPinnedTasks || {};
        ['wife', 'son12', 'son8', 'baby5m'].forEach(function (mk) {
          var hList = hs.familyPinnedTasks[mk];
          if (!Array.isArray(hList) || !hList.length) return;
          st.familyPinnedTasks[mk] = Array.isArray(st.familyPinnedTasks[mk]) ? st.familyPinnedTasks[mk] : [];
          var pSeen = {};
          st.familyPinnedTasks[mk].forEach(function (it) {
            if (it) {
              if (it.id) pSeen['id::' + it.id] = 1;
              if (it.text || it.title) pSeen['tx::' + normKey(it.text || it.title)] = 1;
            }
          });
          hList.forEach(function (it) {
            if (!it || it.deleted) return;
            var tk = 'tx::' + normKey(it.text || it.title || '');
            if ((it.id && pSeen['id::' + it.id]) || (tk !== 'tx::' && pSeen[tk])) return;
            st.familyPinnedTasks[mk].push(JSON.parse(JSON.stringify(it)));
            if (it.id) pSeen['id::' + it.id] = 1;
            if (tk !== 'tx::') pSeen[tk] = 1;
            counts.familyAndLife++;
          });
        });
      }

      if (hs.familyBirthdayPrep && typeof hs.familyBirthdayPrep === 'object') {
        st.familyBirthdayPrep = st.familyBirthdayPrep || {};
        Object.keys(hs.familyBirthdayPrep).forEach(function (pk) {
          var hp = hs.familyBirthdayPrep[pk];
          if (!hp || typeof hp !== 'object') return;
          if (!st.familyBirthdayPrep[pk]) {
            st.familyBirthdayPrep[pk] = JSON.parse(JSON.stringify(hp));
            counts.familyAndLife++;
          } else {
            var cp = st.familyBirthdayPrep[pk];
            if (hp.giftDone) cp.giftDone = true;
            if (hp.planDone) cp.planDone = true;
            if (!cp.giftNote && hp.giftNote) { cp.giftNote = hp.giftNote; counts.familyAndLife++; }
            if (!cp.planNote && hp.planNote) { cp.planNote = hp.planNote; counts.familyAndLife++; }
          }
        });
      }

      ['dayBlocksDone', 'dayHabits', 'familyChecks'].forEach(function (dk) {
        if (!hs[dk] || typeof hs[dk] !== 'object') return;
        st[dk] = st[dk] || {};
        Object.keys(hs[dk]).forEach(function (dayId) {
          /* Never overwrite today's active schedule checkboxes from old snapshots; union past days! */
          if (dayId === todayId || dayId === activeDayId) return;
          st[dk][dayId] = st[dk][dayId] || {};
          Object.keys(hs[dk][dayId] || {}).forEach(function (bk) {
            if (hs[dk][dayId][bk] && !st[dk][dayId][bk]) {
              st[dk][dayId][bk] = true;
              counts.familyAndLife++;
            }
          });
        });
      });

      ['dayNotes', 'exerciseLogs', 'exerciseAdvice', 'familyPersonNotes', 'familyIdea', 'familyDailyPlans', 'familyComboHistory'].forEach(function (jk) {
        if (!hs[jk] || typeof hs[jk] !== 'object') return;
        st[jk] = st[jk] || {};
        Object.keys(hs[jk]).forEach(function (dayId) {
          var hVal = hs[jk][dayId];
          if (!hVal) return;
          if (!st[jk][dayId]) {
            st[jk][dayId] = JSON.parse(JSON.stringify(hVal));
            counts.familyAndLife++;
          } else if (typeof hVal === 'object' && !Array.isArray(hVal) && typeof st[jk][dayId] === 'object') {
            Object.keys(hVal).forEach(function (fk) {
              if ((st[jk][dayId][fk] === '' || st[jk][dayId][fk] == null) && hVal[fk]) {
                st[jk][dayId][fk] = JSON.parse(JSON.stringify(hVal[fk]));
                counts.familyAndLife++;
              }
            });
          }
        });
      });

      /* Custom per-day appointments/tasks on past or future days (skip active today so today's schedule stays untouched) */
      ['dayUserCards', 'dayBonusBlocks', 'dayCustomBreaks'].forEach(function (uk) {
        if (!hs[uk] || typeof hs[uk] !== 'object') return;
        st[uk] = st[uk] || {};
        Object.keys(hs[uk]).forEach(function (dayId) {
          if (dayId === todayId || dayId === activeDayId) return;
          var hCards = hs[uk][dayId];
          if (!Array.isArray(hCards) || !hCards.length) return;
          if (!Array.isArray(st[uk][dayId]) || !st[uk][dayId].length) {
            st[uk][dayId] = JSON.parse(JSON.stringify(hCards));
            counts.familyAndLife++;
          }
        });
      });
    });

    /* Keep collections sorted newest-first after union */
    st.savedLetters.sort(function (a, b) {
      return (Number((b && (b.updatedAt || b.ts)) || 0)) - (Number((a && (a.updatedAt || a.ts)) || 0));
    });
    st.studyGradeHistory.sort(function (a, b) {
      return (Number((b && b.ts) || 0)) - (Number((a && a.ts) || 0));
    });

    return counts;
  }

  /* =====================================================================
     GITHUB MULTI-PAGE 250 / 500 COMMIT SCANNER & SMART CHECKPOINT PICKER
     ===================================================================== */
  function fetchCommitStateJson(auth, commitSha) {
    var headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + auth.token
    };
    var url = 'https://api.github.com/repos/' + encodeURIComponent(auth.owner) + '/' +
      encodeURIComponent(auth.repo) + '/contents/' + auth.path.split('/').map(encodeURIComponent).join('/') +
      '?ref=' + encodeURIComponent(commitSha);
    return fetch(url, { method: 'GET', headers: headers, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return null;
        if (data.content) {
          return unwrapStateEnvelope(b64ToUtf8(data.content));
        }
        if (data.sha) {
          var blobUrl = 'https://api.github.com/repos/' + encodeURIComponent(auth.owner) + '/' +
            encodeURIComponent(auth.repo) + '/git/blobs/' + encodeURIComponent(data.sha);
          return fetch(blobUrl, { method: 'GET', headers: headers, cache: 'no-store' })
            .then(function (br) { return br.ok ? br.json() : null; })
            .then(function (bd) {
              return (bd && bd.content) ? unwrapStateEnvelope(b64ToUtf8(bd.content)) : null;
            });
        }
        return null;
      })
      .catch(function () { return null; });
  }

  /* Unconditionally pages up to maxCommits (250 = 3 pages, 500 = 5 pages) regardless of commit age! */
  function fetchMultiPageCommits(auth, maxCommits, onPageProgress) {
    var limit = Math.max(100, Math.min(500, Number(maxCommits) || 250));
    var maxPages = Math.ceil(limit / 100);
    var headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + auth.token
    };
    var baseUrl = 'https://api.github.com/repos/' + encodeURIComponent(auth.owner) + '/' +
      encodeURIComponent(auth.repo) + '/commits?path=' + encodeURIComponent(auth.path) + '&per_page=100';

    var allCommits = [];
    var useBranch = auth.branch || '';

    function fetchPage(pageNum) {
      if (pageNum > maxPages || allCommits.length >= limit) {
        return Promise.resolve({ commits: allCommits.slice(0, limit), err: '' });
      }
      if (onPageProgress) onPageProgress(pageNum, maxPages, allCommits.length);
      var url = baseUrl + (useBranch ? ('&sha=' + encodeURIComponent(useBranch)) : '') + '&page=' + pageNum;
      return fetch(url, { method: 'GET', headers: headers, cache: 'no-store' })
        .then(function (r) {
          if (!r.ok && pageNum === 1 && useBranch) {
            useBranch = '';
            return fetch(baseUrl + '&page=1', { method: 'GET', headers: headers, cache: 'no-store' });
          }
          return r;
        })
        .then(function (r) {
          if (!r.ok) {
            return { commits: allCommits.slice(0, limit), err: allCommits.length ? '' : ('GitHub HTTP ' + r.status) };
          }
          return r.json().then(function (arr) {
            if (!Array.isArray(arr) || !arr.length) {
              return { commits: allCommits.slice(0, limit), err: '' };
            }
            allCommits = allCommits.concat(arr);
            if (arr.length < 100 || allCommits.length >= limit) {
              return { commits: allCommits.slice(0, limit), err: '' };
            }
            return fetchPage(pageNum + 1);
          });
        })
        .catch(function (e) {
          return { commits: allCommits.slice(0, limit), err: allCommits.length ? '' : ((e && e.message) || 'Network error') };
        });
    }

    return fetchPage(1);
  }

  /* Smart Checkpoint Selector: guarantees pre-reset Dec 29 commits + EVERY historical calendar day are sampled! */
  function selectSmartCheckpoints(commits, maxCheckpoints) {
    if (!Array.isArray(commits) || !commits.length) return [];
    var cap = Math.max(20, Number(maxCheckpoints) || 36);
    var picked = [];
    var seenSha = {};

    function add(c) {
      if (c && c.sha && !seenSha[c.sha] && picked.length < cap) {
        seenSha[c.sha] = 1;
        picked.push(c);
      }
    }

    function commitMs(c) {
      var dStr = c && c.commit && c.commit.committer && c.commit.committer.date;
      return dStr ? new Date(dStr).getTime() : 0;
    }

    /* 1. Latest commit */
    add(commits[0]);

    /* 2. Critical Pre-Reset Window: grab 4 commits strictly before Dec 29 20:20 UTC AND before Dec 29 18:00 UTC */
    var boundary1 = new Date('2026-12-29T20:20:00Z').getTime();
    var boundary2 = new Date('2026-12-29T17:30:00Z').getTime();
    var pre1Cnt = 0, pre2Cnt = 0;
    for (var i = 0; i < commits.length; i++) {
      var t = commitMs(commits[i]);
      if (t > 0 && t <= boundary1 && pre1Cnt < 3) {
        add(commits[i]);
        pre1Cnt++;
      }
      if (t > 0 && t <= boundary2 && pre2Cnt < 3) {
        add(commits[i]);
        pre2Cnt++;
      }
    }

    /* 3. Guarantee at least 1 peak/latest commit from EVERY distinct calendar day in the 250/500-commit history! */
    var seenDay = {};
    for (var d = 0; d < commits.length; d++) {
      var dtStr = commits[d] && commits[d].commit && commits[d].commit.committer && commits[d].commit.committer.date;
      var dayKey = dtStr ? dtStr.slice(0, 10) : '';
      if (dayKey && !seenDay[dayKey]) {
        seenDay[dayKey] = 1;
        add(commits[d]);
      }
    }

    /* 4. Fill remaining slots with 1h / 4h time-bucketed checkpoints + uniform stride + oldest commit */
    var nowMs = Date.now();
    var seenBucket = {};
    for (var j = 0; j < commits.length && picked.length < cap - 1; j++) {
      var ms = commitMs(commits[j]) || (nowMs - j * 1800000);
      var ageH = Math.max(0, (nowMs - ms) / 3600000);
      var bKey = ageH <= 18
        ? ('45m_' + Math.floor(ms / (45 * 60000)))
        : (ageH <= 96 ? ('4h_' + Math.floor(ms / (4 * 3600000))) : ('12h_' + Math.floor(ms / (12 * 3600000))));
      if (!seenBucket[bKey]) {
        seenBucket[bKey] = 1;
        add(commits[j]);
      }
    }

    add(commits[commits.length - 1]);
    return picked;
  }

  function collectLocalAndIdbSnapshotsPromise() {
    var candidates = [];
    try {
      if (window.localStorage) {
        for (var i = 0; i < window.localStorage.length; i++) {
          var k = window.localStorage.key(i) || '';
          /* Exclude pre_recovery_undo so Undo snapshots aren't circularly scanned */
          if (/pre_recovery_undo/i.test(k)) continue;
          if (/pre_merge|state_backup|gdrive_digests/i.test(k)) {
            var raw = window.localStorage.getItem(k);
            if (!raw || raw === '[object Object]') continue;
            if (/gdrive_digests/i.test(k)) {
              try {
                var dm = JSON.parse(raw);
                if (dm && typeof dm === 'object') candidates.push({ driveDigestMap: dm });
              } catch (e1) {}
            } else {
              var st = unwrapStateEnvelope(raw);
              if (st) candidates.push(st);
            }
          }
        }
      }
    } catch (e) {}

    if (TELC.IdbKV && typeof TELC.IdbKV.keys === 'function') {
      return TELC.IdbKV.keys().then(function (allKeys) {
        var relevant = (allKeys || []).filter(function (k) {
          var ks = String(k || '');
          return !/pre_recovery_undo/i.test(ks) && /pre_merge|state_backup|gdrive_digests/i.test(ks);
        });
        return Promise.all(relevant.map(function (rk) {
          return TELC.IdbKV.get(rk).then(function (val) {
            if (!val) return;
            if (/gdrive_digests/i.test(String(rk))) {
              var dm = typeof val === 'string' ? JSON.parse(val) : val;
              if (dm && typeof dm === 'object') candidates.push({ driveDigestMap: dm });
            } else {
              var st = unwrapStateEnvelope(val);
              if (st) candidates.push(st);
            }
          }).catch(function () {});
        })).then(function () { return candidates; });
      }).catch(function () { return candidates; });
    }
    return Promise.resolve(candidates);
  }

  function updateProgressUi(msg) {
    recUi.progressText = msg;
    if (TELC.AiStatus) TELC.AiStatus.step('vault-recovery', msg);
    var progEl = document.getElementById('rec30-live-status');
    if (progEl) progEl.textContent = msg;
  }

  /* Main Orchestrator: Runs Deep 250/500-Commit Scan (either Dry-Run Preview or Live Additive Merge) */
  function runDeepHistoryRecovery(opts) {
    opts = opts || {};
    var manual = Boolean(opts.manual);
    var dryRun = Boolean(opts.dryRun);
    var maxCommits = Number(opts.commitLimit) || recUi.commitLimit || 250;

    if (recUi.busy) return;
    recUi.busy = true;
    recUi.mode = dryRun ? 'preview' : 'recover';
    recUi.undoConfirmOpen = false;
    TELC.aiTasks['vault-recovery'] = true;

    var startMsg = (dryRun ? '🔍 Previewing ' : '🛟 Deep-Scanning ') + 'up to ' + maxCommits + ' GitHub Commits & Local Vaults…';
    recUi.progressText = startMsg;
    if (TELC.AiStatus) TELC.AiStatus.start('vault-recovery', startMsg);
    if (manual && TELC.renderCurrentScope) TELC.renderCurrentScope();

    var diag = {
      totalCommits: 0,
      checkedCommits: 0,
      localSnaps: 0,
      oldestIso: '',
      newestIso: '',
      ghErr: ''
    };

    collectLocalAndIdbSnapshotsPromise().then(function (localSnapshots) {
      diag.localSnaps = localSnapshots.length;
      var auth = readSyncAuth();
      if (!auth) {
        diag.ghErr = 'GitHub Cloud Sync token not configured on this browser';
        return localSnapshots;
      }

      return fetchMultiPageCommits(auth, maxCommits, function (page, totalPages, soFar) {
        updateProgressUi('🛟 Fetching GitHub Commit History Page ' + page + '/' + totalPages + ' (' + soFar + ' commits)…');
      }).then(function (res) {
        diag.ghErr = res.err || '';
        var commits = res.commits || [];
        diag.totalCommits = commits.length;
        if (!commits.length) return localSnapshots;

        var newestD = commits[0] && commits[0].commit && commits[0].commit.committer && commits[0].commit.committer.date;
        var oldestD = commits[commits.length - 1] && commits[commits.length - 1].commit && commits[commits.length - 1].commit.committer && commits[commits.length - 1].commit.committer.date;
        diag.newestIso = newestD ? newestD.slice(0, 16).replace('T', ' ') : '';
        diag.oldestIso = oldestD ? oldestD.slice(0, 16).replace('T', ' ') : '';

        var checkCap = maxCommits >= 500 ? 48 : 36;
        var picked = selectSmartCheckpoints(commits, checkCap);
        diag.checkedCommits = picked.length;

        var cloudSnapshots = [];
        var cursor = 0;
        function nextBatch() {
          if (cursor >= picked.length) {
            return Promise.resolve(cloudSnapshots.concat(localSnapshots));
          }
          var slice = picked.slice(cursor, cursor + 5);
          cursor += 5;
          updateProgressUi((dryRun ? '🔍 Inspecting ' : '🛟 Restoring from ') + 'Checkpoint ' + Math.min(cursor, picked.length) + '/' + picked.length + ' (' + diag.totalCommits + ' commits)…');
          return Promise.all(slice.map(function (c) {
            return fetchCommitStateJson(auth, c.sha);
          })).then(function (states) {
            states.forEach(function (stObj) {
              if (stObj && typeof stObj === 'object') cloudSnapshots.push(stObj);
            });
            return nextBatch();
          });
        }

        return nextBatch();
      });
    }).then(function (allSnapshots) {
      /* Run union against a clone first if dryRun; otherwise save Undo point before mutating live TELC.state! */
      var workTarget = dryRun ? JSON.parse(JSON.stringify(TELC.state || {})) : null;
      if (dryRun) {
        var dryCounts = mergeHistoricalSnapshotsIntoTarget(workTarget, allSnapshots);
        return { counts: dryCounts, dryRun: true };
      }
      /* Probe on clone first so we only overwrite Undo snapshot if >= 1 item will actually be added! */
      var probeTarget = JSON.parse(JSON.stringify(TELC.state || {}));
      var probeCounts = mergeHistoricalSnapshotsIntoTarget(probeTarget, allSnapshots);
      if (sumCategoryCounts(probeCounts) === 0) {
        return { counts: probeCounts, dryRun: false };
      }
      return savePreRecoveryUndoSnapshot().then(function () {
        var liveCounts = mergeHistoricalSnapshotsIntoTarget(TELC.state, allSnapshots);
        return { counts: liveCounts, dryRun: false };
      });
    }).then(function (outcome) {
      recUi.busy = false;
      recUi.mode = '';
      recUi.progressText = '';
      delete TELC.aiTasks['vault-recovery'];
      if (TELC.AiStatus) TELC.AiStatus.done('vault-recovery');

      var c = outcome.counts;
      var totalAdded = sumCategoryCounts(c);

      recUi.lastReport = {
        ts: Date.now(),
        dryRun: outcome.dryRun,
        sourceLabel: 'GitHub (' + diag.totalCommits + ' commits / ' + diag.checkedCommits + ' checkpoints) + ' + diag.localSnaps + ' Local Vault(s)',
        totalCommits: diag.totalCommits,
        checkedCommits: diag.checkedCommits,
        localSnaps: diag.localSnaps,
        oldestIso: diag.oldestIso,
        newestIso: diag.newestIso,
        ghErr: diag.ghErr,
        counts: c,
        totalAdded: totalAdded
      };
      persistRecMeta();

      if (!outcome.dryRun) {
        try { if (window.localStorage) window.localStorage.setItem(AUTO_BOOT_FLAG_KEY, '1'); } catch (e) {}
      }

      if (!outcome.dryRun && totalAdded > 0) {
        if (TELC.DriveSync && TELC.DriveSync.persistDigestVault && TELC.state.driveDigestMap) {
          TELC.DriveSync.persistDigestVault(TELC.state.driveDigestMap);
        }
        TELC.saveState(true);
        if (TELC.SafeStorage && TELC.SafeStorage.flushAll) TELC.SafeStorage.flushAll();
        TELC.renderMain();

        var summaryParts = formatCountsSummaryList(c);
        TELC.showToast(
          '🛟 Historical Data Restored!',
          'Merged ' + summaryParts.join(' • ') + ' (0 duplicates, current progress preserved).',
          false
        );
      } else if (manual) {
        TELC.renderMain();
        if (outcome.dryRun) {
          TELC.showToast(
            totalAdded > 0 ? ('🔍 Preview Found ' + totalAdded + ' Recoverable Item(s)!') : '✓ Preview Complete — Nothing Missing',
            totalAdded > 0
              ? ('Found: ' + formatCountsSummaryList(c).join(' • ') + '. Tap "🛟 Scan & Recover All" to merge.')
              : ('Scanned ' + diag.totalCommits + ' GitHub commits (' + (diag.oldestIso || 'start') + ' → ' + (diag.newestIso || 'now') + ') — all history is already in your app!'),
            false
          );
        } else {
          var letCnt = (TELC.state && Array.isArray(TELC.state.savedLetters)) ? TELC.state.savedLetters.filter(function (x) { return x && !x.deleted; }).length : 0;
          var vltCnt = (TELC.state && Array.isArray(TELC.state.correctionsLog)) ? TELC.state.correctionsLog.filter(function (x) { return x && !x.deleted; }).length : 0;
          TELC.showToast(
            '✓ All Found History Already Merged',
            'Scanned ' + diag.totalCommits + ' GitHub commits (' + (diag.oldestIso || 'local') + ' → ' + (diag.newestIso || 'now') + '). Active: ' + letCnt + ' Saved Letter(s), ' + vltCnt + ' Vault item(s).',
            false
          );
        }
      }
    }).catch(function () {
      recUi.busy = false;
      recUi.mode = '';
      recUi.progressText = '';
      delete TELC.aiTasks['vault-recovery'];
      if (TELC.AiStatus) TELC.AiStatus.done('vault-recovery');
      if (manual) TELC.renderMain();
    });
  }

  function formatCountsSummaryList(c) {
    var parts = [];
    if (c.letters) parts.push(c.letters + ' Saved Letter' + (c.letters === 1 ? '' : 's'));
    if (c.drafts) parts.push(c.drafts + ' Draft' + (c.drafts === 1 ? '' : 's'));
    if (c.corrections) parts.push(c.corrections + ' Correction' + (c.corrections === 1 ? '' : 's'));
    if (c.driveDigests) parts.push(c.driveDigests + ' Drive Digest' + (c.driveDigests === 1 ? '' : 's'));
    if (c.vocab) parts.push(c.vocab + ' Vocab/SRS');
    if (c.gradesAndMaps) parts.push(c.gradesAndMaps + ' Study/Map log' + (c.gradesAndMaps === 1 ? '' : 's'));
    if (c.speakingAndIdeas) parts.push(c.speakingAndIdeas + ' Speaking/Idea' + (c.speakingAndIdeas === 1 ? '' : 's'));
    if (c.faithAndSoap) parts.push(c.faithAndSoap + ' Faith/S.O.A.P.');
    if (c.familyAndLife) parts.push(c.familyAndLife + ' Family/Life item' + (c.familyAndLife === 1 ? '' : 's'));
    return parts.length ? parts : ['0 new items'];
  }

  /* Non-Destructive Backup `.json` File Merger (Q4A) */
  function mergeUploadedBackupJsonFile(fileObj) {
    if (!fileObj) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var rawTxt = String((ev && ev.target && ev.target.result) || '');
      var parsed = unwrapStateEnvelope(rawTxt);
      if (!parsed || typeof parsed !== 'object') {
        TELC.showToast('Invalid JSON File', 'Could not parse a Standfest backup state from "' + fileObj.name + '".', false);
        return;
      }
      var probe = JSON.parse(JSON.stringify(TELC.state || {}));
      var probeCounts = mergeHistoricalSnapshotsIntoTarget(probe, [parsed]);
      var probeTot = sumCategoryCounts(probeCounts);

      var finishMerge = function (counts) {
        var tot = sumCategoryCounts(counts);
        recUi.lastReport = {
          ts: Date.now(),
          dryRun: false,
          sourceLabel: 'Merged Backup File: ' + fileObj.name,
          totalCommits: 1,
          checkedCommits: 1,
          localSnaps: 0,
          oldestIso: '',
          newestIso: '',
          ghErr: '',
          counts: counts,
          totalAdded: tot
        };
        persistRecMeta();
        if (tot > 0) {
          if (TELC.DriveSync && TELC.DriveSync.persistDigestVault && TELC.state.driveDigestMap) {
            TELC.DriveSync.persistDigestVault(TELC.state.driveDigestMap);
          }
          TELC.saveState(true);
          if (TELC.SafeStorage && TELC.SafeStorage.flushAll) TELC.SafeStorage.flushAll();
        }
        TELC.renderMain();
        TELC.showToast(
          tot > 0 ? ('📥 Merged +' + tot + ' Items from Backup!') : '✓ All File Items Already Present',
          tot > 0
            ? ('Recovered ' + formatCountsSummaryList(counts).join(' • ') + ' from "' + fileObj.name + '" without overwriting today\'s data.')
            : ('Every item in "' + fileObj.name + '" is already present in your active app.'),
          false
        );
      };

      if (probeTot === 0) {
        finishMerge(probeCounts);
        return;
      }
      savePreRecoveryUndoSnapshot().then(function () {
        var liveCounts = mergeHistoricalSnapshotsIntoTarget(TELC.state, [parsed]);
        finishMerge(liveCounts);
      });
    };
    reader.readAsText(fileObj);
  }

  function undoLastRecoveryMerge() {
    if (!TELC.IdbKV || typeof TELC.IdbKV.get !== 'function') return;
    TELC.IdbKV.get(UNDO_IDB_KEY).then(function (snap) {
      var obj = typeof snap === 'string' ? (function () { try { return JSON.parse(snap); } catch (e) { return null; } })() : snap;
      if (!obj || !obj.state || typeof obj.state !== 'object') {
        TELC.showToast('No Undo Snapshot Found', 'No pre-recovery snapshot is stored in IndexedDB.', false);
        return;
      }
      TELC.hydrateState(obj.state);
      TELC.saveState(true);
      if (TELC.SafeStorage && TELC.SafeStorage.flushAll) TELC.SafeStorage.flushAll();
      TELC.IdbKV.del(UNDO_IDB_KEY).then(function () {
        recUi.hasUndoSnapshot = false;
        recUi.undoSavedAt = 0;
        recUi.undoConfirmOpen = false;
        TELC.renderMain();
        TELC.showToast('↩ Reverted Last Recovery Merge', 'Restored your exact state prior to the last recovery merge.', false);
      });
    });
  }

  /* =====================================================================
     DEDICATED `🛟 DATA RECOVERY` PANEL IN SETTINGS HUB (DESKTOP & PHONE)
     ===================================================================== */
  function renderDataRecoverySettingsPanel() {
    var st = TELC.state || {};
    var auth = readSyncAuth();
    var actLetters = (st.savedLetters || []).filter(function (x) { return x && !x.deleted; }).length;
    var actCorrs = (st.correctionsLog || []).filter(function (x) { return x && !x.deleted; }).length;
    var actDigests = Object.keys(st.driveDigestMap || {}).filter(function (k) { return st.driveDigestMap[k] && st.driveDigestMap[k].topic; }).length;
    var actVocab = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length +
                   (st.vocabCustomDeck || []).filter(function (w) { return w && !w.deleted; }).length;
    var actGrades = (st.studyGradeHistory || []).filter(function (g) { return g && !g.deleted; }).length;
    var actIdeas = (st.geistesblitzIdeas || []).filter(function (i) { return i && !i.deleted; }).length;
    var actFaithWall = (st.faithWallEntries || []).filter(function (f) { return f && !f.deleted; }).length;

    var rpt = recUi.lastReport;
    var rptHtml = '';
    if (rpt) {
      var c = rpt.counts || emptyCategoryCounts();
      var timeStr = rpt.ts ? new Date(rpt.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
      var catRows = [
        ['📜 Saved Letters & Grades', c.letters],
        ['✍️ Writing / Oral Drafts', c.drafts],
        ['🔧 Corrections Vault', c.corrections],
        ['📂 Drive AI Digests & Pins', c.driveDigests],
        ['🎨 Vocab Mastery & SRS', c.vocab],
        ['📊 Study Logs, Maps & Mocks', c.gradesAndMaps],
        ['🎙️ Speaking & Geistesblitz', c.speakingAndIdeas],
        ['✝️ Faith, S.O.A.P. & Wall', c.faithAndSoap],
        ['👨‍👩‍👦‍👦 Family, Habits & Trips', c.familyAndLife]
      ];
      rptHtml =
        '<div class="cd !p-3.5 ' + (rpt.dryRun ? '!border-amber-300 bg-amber-50/45' : '!border-emerald-300 bg-emerald-50/40') + ' space-y-2.5 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg ' + (rpt.dryRun ? 'bg-amber-300 text-amber-950' : 'bg-emerald-600 text-white') + '">' +
                (rpt.dryRun ? '🔍 DRY-RUN PREVIEW' : '✓ LAST RECOVERY REPORT') +
              '</span>' +
              '<strong class="text-slate-900">' + (rpt.totalAdded > 0 ? ('+' + rpt.totalAdded + ' Item(s) ' + (rpt.dryRun ? 'Found' : 'Recovered')) : '0 Missing Items (All History Present)') + '</strong>' +
              (timeStr ? '<span class="text-[11px] text-slate-500">&bull; ' + esc(timeStr) + '</span>' : '') +
            '</div>' +
            (rpt.dryRun && rpt.totalAdded > 0
              ? '<button type="button" data-act="v2426-recover-vault" class="bp !py-1 !px-3">🛟 Merge These ' + rpt.totalAdded + ' Items Now</button>'
              : '') +
          '</div>' +
          '<div class="text-[11px] text-slate-600">' +
            '<strong>Source:</strong> ' + esc(rpt.sourceLabel || '') +
            (rpt.oldestIso && rpt.newestIso ? (' &bull; <strong>Commit Span:</strong> <code>' + esc(rpt.oldestIso) + '</code> &rarr; <code>' + esc(rpt.newestIso) + ' UTC</code>') : '') +
            (rpt.ghErr ? (' &bull; <span class="text-rose-700 font-semibold">' + esc(rpt.ghErr) + '</span>') : '') +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">' +
            catRows.map(function (row) {
              var n = Number(row[1]) || 0;
              return '<div class="p-2 rounded-xl border flex items-center justify-between gap-2 ' +
                (n > 0 ? 'bg-white border-emerald-300 text-slate-900' : 'bg-white/70 border-slate-200/80 text-slate-500') + '">' +
                '<span class="font-semibold truncate">' + row[0] + '</span>' +
                '<span class="tg ' + (n > 0 ? 'bg-emerald-100 text-emerald-900 font-black' : 'bg-slate-100 text-slate-500') + '">' + (n > 0 ? ('+' + n) : '0') + '</span>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    var undoBarHtml = !recUi.hasUndoSnapshot ? '' :
      '<div class="p-3 rounded-xl bg-slate-100 border border-slate-300 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div>' +
          '<strong class="text-slate-900">🛡️ Pre-Recovery Undo Point Available</strong>' +
          '<span class="text-slate-600 ml-1.5">' +
            (recUi.undoSavedAt ? ('(Saved at ' + esc(new Date(recUi.undoSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) + ')') : '') +
            ' — Automatically captured right before your last recovery merge.' +
          '</span>' +
        '</div>' +
        (recUi.undoConfirmOpen
          ? '<div class="flex items-center gap-1.5">' +
              '<span class="text-[11px] font-bold text-rose-800">Revert last merge?</span>' +
              '<button type="button" data-act="rec30-undo-yes" class="br !py-1 !px-2.5 !text-[11px]">Yes, Undo</button>' +
              '<button type="button" data-act="rec30-undo-no" class="bg !py-1 !px-2 !text-[11px]">Cancel</button>' +
            '</div>'
          : '<button type="button" data-act="rec30-undo-ask" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">↩ Undo Last Recovery Merge</button>') +
      '</div>';

    return '<div class="space-y-3.5">' +
      /* 1. Main Cloud & Local Deep History Recovery Card */
      '<div class="cd !border-indigo-300 space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white">🛟 APP-WIDE DEEP HISTORY RECOVERY</span>' +
              '<span class="tg ' + (auth ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-950 border border-amber-300') + '">' +
                (auth ? ('✓ GitHub Repo Linked: ' + esc(auth.owner + '/' + auth.repo)) : '⚠️ Local Vaults Only (Connect GitHub Sync for Commit History)') +
              '</span>' +
            '</div>' +
            '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 mt-1">Non-Destructive 250 / 500-Commit &amp; Local Snapshot Merger</h3>' +
            '<p class="text-slate-600 mt-0.5 leading-relaxed">Scans your local <code>IndexedDB</code> pre-merge backups and multi-page GitHub commit history to recover lost <strong>Saved Letters</strong>, <strong>Corrections Vault</strong>, <strong>Drive AI Digests</strong>, <strong>Vocab/SRS</strong>, <strong>S.O.A.P. Journals</strong>, and <strong>Family/Life logs</strong>. <strong>100% duplicate-proof</strong> and <strong>never overwrites</strong> what you currently have.</p>' +
          '</div>' +
        '</div>' +

        /* Current Active Counts Snapshot */
        '<div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">' +
          [
            ['📜 Letters', actLetters],
            ['🔧 Vault', actCorrs],
            ['📂 AI Digests', actDigests],
            ['🎨 Vocab', actVocab],
            ['📊 Grades', actGrades],
            ['💡 Ideas', actIdeas],
            ['🙏 Faith Wall', actFaithWall]
          ].map(function (stItem) {
            return '<div class="sc !p-2 text-center">' +
              '<div class="text-[10px] font-bold text-slate-500 truncate">' + stItem[0] + '</div>' +
              '<div class="text-sm font-black text-slate-900 mt-0.5">' + stItem[1] + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +

        /* Controls Row: Depth Selector + Scan & Recover + Dry-Run Preview */
        '<div class="p-3 rounded-xl bg-indigo-50/55 border border-indigo-200/80 flex flex-wrap items-center justify-between gap-2.5">' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<span class="font-extrabold text-indigo-950">Commit Scan Depth:</span>' +
            '<button type="button" data-act="rec30-set-depth" data-depth="250" class="' + (recUi.commitLimit !== 500 ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">250 Commits (Default)</button>' +
            '<button type="button" data-act="rec30-set-depth" data-depth="500" class="' + (recUi.commitLimit === 500 ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">500 Commits (Ultra-Deep)</button>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<button type="button" data-act="rec30-preview-scan" class="bg !py-1.5 !px-3 font-extrabold" ' + (recUi.busy ? 'disabled style="opacity:.5"' : '') + '>' +
              (recUi.busy && recUi.mode === 'preview' ? '⏳ Previewing…' : '🔍 Preview Scan First') +
            '</button>' +
            '<button type="button" data-act="v2426-recover-vault" class="ba !py-1.5 !px-3.5 font-extrabold" ' + (recUi.busy ? 'disabled style="opacity:.5"' : '') + '>' +
              (recUi.busy && recUi.mode !== 'preview' ? '⏳ Scanning &amp; Merging…' : ('🛟 Scan &amp; Recover All (' + recUi.commitLimit + ' Commits)')) +
            '</button>' +
          '</div>' +
        '</div>' +

        (recUi.busy
          ? '<div class="p-2.5 rounded-xl bg-slate-900 text-amber-300 font-mono text-[11px] font-bold flex items-center gap-2">' +
              '<span class="animate-spin">⏳</span><span id="rec30-live-status">' + esc(recUi.progressText || 'Scanning historical checkpoints…') + '</span>' +
            '</div>'
          : '') +

        (!auth
          ? '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-wrap items-center justify-between gap-2">' +
              '<span>💡 Connect your private GitHub repository in <strong>Cloud Sync</strong> to scan up to 500 historical cloud commits in addition to local browser snapshots.</span>' +
              '<button type="button" data-act="v2413-set-sub" data-sub="sync" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">☁️ Open Cloud Sync &rarr;</button>' +
            '</div>'
          : '') +
      '</div>' +

      rptHtml +
      undoBarHtml +

      /* 2. Non-Destructive Backup `.json` File Merger Card */
      '<div class="cd space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<div class="text-sm font-extrabold text-slate-900">📥 Merge an Older Exported Backup <code>.json</code> File (Without Overwriting Today)</div>' +
            '<p class="text-slate-500 mt-0.5">Have an older <code>telc-command-backup-*.json</code> file on your PC or Phone? Unlike standard Restore (which replaces your entire state), this extracts only missing Saved Letters, Corrections, Digests, Journals &amp; Progress and merges them safely into your current app.</p>' +
          '</div>' +
          '<label class="bp !py-2 !px-3.5 cursor-pointer inline-flex items-center gap-1.5 shrink-0">' +
            '<span>📂 Select Backup .json to Merge</span>' +
            '<input id="rec30-merge-file-in" type="file" accept=".json,application/json" class="hidden" data-no-stt="1" />' +
          '</label>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* Register inside Grouped Settings Hub (works on both Desktop & Phone!) */
  TELC.SettingsHub = TELC.SettingsHub || {
    panels: {},
    registerPanel: function (id, fn) { if (id && typeof fn === 'function') this.panels[id] = fn; }
  };
  TELC.SettingsHub.registerPanel('recovery', renderDataRecoverySettingsPanel);

  /* Add quick shortcut banner inside Settings -> Cloud Sync (`sync`) pointing to Deep Data Recovery */
  var _prevSettings09 = TELC.views.settings;
  TELC.views.settings = function () {
    var html = _prevSettings09.apply(this, arguments);
    if (TELC.state && TELC.state.settingsSubTab === 'recovery') {
      return renderDataRecoverySettingsPanel();
    }
    return html;
  };

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.id === 'rec30-merge-file-in' && t.files && t.files[0]) {
      var f = t.files[0];
      mergeUploadedBackupJsonFile(f);
      t.value = '';
    }
  });

  TELC.VaultRecovery = {
    recoverNow: function (optCommitLimit) {
      runDeepHistoryRecovery({ manual: true, dryRun: false, commitLimit: optCommitLimit || recUi.commitLimit });
    },
    previewNow: function (optCommitLimit) {
      runDeepHistoryRecovery({ manual: true, dryRun: true, commitLimit: optCommitLimit || recUi.commitLimit });
    },
    mergeSnapshots: mergeHistoricalSnapshotsIntoTarget,
    unwrapStateEnvelope: unwrapStateEnvelope,
    letterContentSig: letterContentSig
  };

  TELC.registerActions({
    'v2426-recover-vault': function () {
      runDeepHistoryRecovery({ manual: true, dryRun: false, commitLimit: recUi.commitLimit });
    },
    'rec30-preview-scan': function () {
      runDeepHistoryRecovery({ manual: true, dryRun: true, commitLimit: recUi.commitLimit });
    },
    'rec30-set-depth': function (el) {
      var d = Number(el && el.getAttribute('data-depth')) === 500 ? 500 : 250;
      recUi.commitLimit = d;
      persistRecMeta();
      TELC.renderMain();
    },
    'rec30-open-tab': function () {
      if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
      TELC.state.activeTab = 'settings';
      TELC.state.settingsSubTab = 'recovery';
      TELC.saveState(false, true);
      TELC.renderMain();
    },
    'rec30-undo-ask': function () {
      recUi.undoConfirmOpen = true;
      TELC.renderMain();
    },
    'rec30-undo-no': function () {
      recUi.undoConfirmOpen = false;
      TELC.renderMain();
    },
    'rec30-undo-yes': function () {
      undoLastRecoveryMerge();
    }
  });

  /* One-time silent auto-recovery on boot if Saved Letters <= 1 or Corrections Vault is empty */
  setTimeout(function () {
    var alreadyRan = false;
    try { alreadyRan = Boolean(window.localStorage && window.localStorage.getItem(AUTO_BOOT_FLAG_KEY)); } catch (e) {}
    if (alreadyRan) return;
    var corrsLen = (TELC.state && Array.isArray(TELC.state.correctionsLog))
      ? TELC.state.correctionsLog.filter(function (x) { return x && !x.deleted; }).length : 0;
    var letsLen = (TELC.state && Array.isArray(TELC.state.savedLetters))
      ? TELC.state.savedLetters.filter(function (x) { return x && !x.deleted; }).length : 0;
    if (corrsLen === 0 || letsLen <= 1) {
      runDeepHistoryRecovery({ manual: false, dryRun: false, commitLimit: 250 });
    }
  }, 1600);
})();

/* __V2448_QR_VAULT_TRANSFER__ */
(function initV2448QrVaultTransfer() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2448QrVault) return;
  TELC._v2448QrVault = true;
  /**
 * Minified by jsDelivr using Terser v5.37.0.
 * Original file: /npm/qrcode-generator@1.4.4/qrcode.js
 *
 * Do NOT use SRI with dynamically generated files! More information: https://www.jsdelivr.com/using-sri-with-dynamic-files
 */
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,(function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1}))},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}((function(){return qrcode}));
//# sourceMappingURL=/sm/26b4b0d0b1e283d6b3ec9857ac597d7a60c76ac17be1ef4c965f03086de426bb.map
  var _lastCode = '';
  var _scanStream = null;
  var _scanTimer = null;
  function readLsJson(k) {
    try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; }
  }
  function collectTransferPayload() {
    var cfg = (TELC.sync && TELC.sync.cfg) || {};
    var ghSaved = readLsJson('telc_cloud_sync_v1');
    var aiSaved = readLsJson('telc_personal_ai_v1');
    var ttsSaved = readLsJson('telc_cloud_tts_vault_v1');
    var tchrSaved = readLsJson('telc_teacher_ai_lane_v1');
    var suiteSaved = readLsJson('telc_gcloud_suite_v2440');
    var gcalSaved = readLsJson('telc_google_cal_vault_v1');
    var payload = { v: 2, ts: Date.now() };
    var gOwner = cfg.owner || ghSaved.owner || '';
    var gRepo = cfg.repo || ghSaved.repo || '';
    var gTok = cfg.token || ghSaved.token || (sessionStorage.getItem('telc_cloud_sync_token_session_v1') || '');
    if (gOwner && gRepo && gTok) {
      payload.gh = { o: gOwner, r: gRepo, b: cfg.branch || ghSaved.branch || 'main', p: cfg.path || ghSaved.path || 'telc-state.json', t: gTok };
    }
    var aiKey = (TELC.aiCfg && TELC.aiCfg.key) || aiSaved.key || '';
    var drvKey = (TELC.aiCfg && TELC.aiCfg.driveApiKey) || aiSaved.driveApiKey || '';
    if (aiKey || drvKey) payload.ai = { k: aiKey, d: drvKey };
    if (ttsSaved.dedicatedKey) payload.tts = { k: ttsSaved.dedicatedKey, tier: ttsSaved.voiceTier || 'wavenet' };
    if (tchrSaved.key) payload.tl = { k: tchrSaved.key, p: tchrSaved.provider || 'gemini' };
    if (suiteSaved.unifiedKey) payload.gc = { k: suiteSaved.unifiedKey, o: suiteSaved.homeOriginBremen || 'Bremen-Burglesum' };
    if (gcalSaved.clientId) payload.gcal = { c: gcalSaved.clientId };
    return payload;
  }
  function encodePayload(obj) {
    var utf8 = new TextEncoder().encode(JSON.stringify(obj));
    var bin = '';
    for (var i = 0; i < utf8.length; i++) bin += String.fromCharCode(utf8[i]);
    return 'SF2-' + btoa(bin);
  }
  function buildRealQrSvgDataUri(text) {
    var qrFn = (typeof qrcode === 'function') ? qrcode : window.qrcode;
    var qr = qrFn(0, 'L');
    qr.addData(text);
    qr.make();
    var cnt = qr.getModuleCount(), margin = 4, total = cnt + margin * 2;
    var pathD = '';
    for (var r = 0; r < cnt; r++) {
      for (var c = 0; c < cnt; c++) {
        if (qr.isDark(r, c)) {
          pathD += 'M' + (c + margin) + ',' + (r + margin) + 'h1v1h-1z';
        }
      }
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges">' +
      '<rect width="100%" height="100%" fill="#ffffff"/>' +
      '<path d="' + pathD + '" fill="#0f172a"/>' +
    '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function applyImportedCode(rawCode) {
    var s = String(rawCode || '').trim();
    if (!s) return false;
    try {
      if (s.indexOf('SF2-') === 0) {
        var bin = atob(s.slice(4));
        var u8 = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        var p = JSON.parse(new TextDecoder().decode(u8));
        var applied = [];
        if (p.gh && p.gh.o && p.gh.r && p.gh.t) {
          localStorage.setItem('telc_cloud_sync_v1', JSON.stringify({ owner: p.gh.o, repo: p.gh.r, branch: p.gh.b || 'main', path: p.gh.p || 'telc-state.json', token: p.gh.t }));
          applied.push('GitHub Sync');
        }
        if (p.ai && (p.ai.k || p.ai.d)) {
          var ai = readLsJson('telc_personal_ai_v1'); if (p.ai.k) ai.key = p.ai.k; if (p.ai.d) ai.driveApiKey = p.ai.d;
          localStorage.setItem('telc_personal_ai_v1', JSON.stringify(ai)); applied.push('Gemini AI');
        }
        if (p.tts && p.tts.k) {
          var ts = readLsJson('telc_cloud_tts_vault_v1'); ts.dedicatedKey = p.tts.k; if (p.tts.tier) ts.voiceTier = p.tts.tier;
          localStorage.setItem('telc_cloud_tts_vault_v1', JSON.stringify(ts)); applied.push('Cloud TTS');
        }
        if (p.tl && p.tl.k) {
          var tl = readLsJson('telc_teacher_ai_lane_v1'); tl.key = p.tl.k; tl.provider = p.tl.p || 'gemini'; tl.enabled = true;
          localStorage.setItem('telc_teacher_ai_lane_v1', JSON.stringify(tl)); applied.push('Teacher Lane');
        }
        if (p.gc && p.gc.k) {
          var gc = readLsJson('telc_gcloud_suite_v2440'); gc.unifiedKey = p.gc.k; if (p.gc.o) gc.homeOriginBremen = p.gc.o;
          localStorage.setItem('telc_gcloud_suite_v2440', JSON.stringify(gc)); applied.push('Cloud Suite');
        }
        if (p.gcal && p.gcal.c) {
          var gcal = readLsJson('telc_google_cal_vault_v1'); gcal.clientId = p.gcal.c;
          localStorage.setItem('telc_google_cal_vault_v1', JSON.stringify(gcal)); applied.push('Google Calendar ID');
        }
        TELC.showToast('🔐 Secure Keys Imported!', 'Restored: ' + (applied.join(', ') || 'No keys found') + '. Reloading…', false);
        setTimeout(function () { window.location.reload(); }, 900);
        return true;
      }
    } catch (e) {}
    TELC.showToast('Invalid Pairing Code', 'Expected an SF2- QR/pairing code generated from your other device.', false);
    return false;
  }
  function stopQrScanner() {
    if (_scanTimer) { clearInterval(_scanTimer); _scanTimer = null; }
    if (_scanStream) { try { _scanStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} _scanStream = null; }
    var m = document.getElementById('sf-qr-scan-modal');
    if (m) m.classList.add('hidden');
  }
  function openQrScanner() {
    var m = document.getElementById('sf-qr-scan-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'sf-qr-scan-modal';
      m.className = 'fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm p-3 flex items-center justify-center no-print';
      m.innerHTML = '<div class="bg-white border-2 border-indigo-500 rounded-2xl p-4 max-w-sm w-full space-y-3 text-xs">' +
        '<div class="flex items-center justify-between"><strong class="text-sm text-slate-900">📷 Scan Secure Pairing QR</strong><button type="button" data-act="v2448-qr-scan-close" class="bg !py-0.5 !px-2 font-black">&times;</button></div>' +
        '<video id="sf-qr-video" autoplay playsinline muted class="w-full rounded-xl bg-slate-950 aspect-square object-cover"></video>' +
        '<div id="sf-qr-scan-msg" class="text-slate-600 font-semibold text-center">Point your phone camera at the QR code on your PC screen…</div>' +
      '</div>';
      document.body.appendChild(m);
    }
    m.classList.remove('hidden');
    var vid = document.getElementById('sf-qr-video'), msg = document.getElementById('sf-qr-scan-msg');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (msg) msg.textContent = 'Camera unavailable — paste the SF2- code manually instead.';
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (stream) {
      _scanStream = stream; vid.srcObject = stream;
      if (!('BarcodeDetector' in window)) {
        if (msg) msg.textContent = 'Your browser lacks built-in QR detection — scan with your phone Camera app & copy, or paste the SF2- code.';
        return;
      }
      var det = new window.BarcodeDetector({ formats: ['qr_code'] });
      _scanTimer = setInterval(function () {
        if (!_scanStream || vid.readyState < 2) return;
        det.detect(vid).then(function (codes) {
          if (codes && codes[0] && codes[0].rawValue) {
            var val = codes[0].rawValue;
            stopQrScanner();
            applyImportedCode(val);
          }
        }).catch(function () {});
      }, 280);
    }).catch(function () {
      if (msg) msg.textContent = 'Camera permission denied — allow camera access or paste the SF2- code.';
    });
  }
  /* Intercept clicks on Apply Code & Copy Pairing Code so SF2- payloads work seamlessly */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!btn) return;
    var lbl = String(btn.textContent || '');
    if (/Apply\s*Code/i.test(lbl)) {
      var pasteIn = document.querySelector('input[placeholder*="pairing code" i]');
      if (pasteIn && String(pasteIn.value || '').trim().indexOf('SF2-') === 0) {
        ev.preventDefault();
        ev.stopPropagation();
        applyImportedCode(pasteIn.value);
      }
    } else if (/Copy\s*Pairing\s*Code/i.test(lbl)) {
      var codeToCopy = _lastCode;
      if (!codeToCopy) {
        var p0 = collectTransferPayload();
        if (p0.gh || p0.ai || p0.tts || p0.tl || p0.gc || p0.gcal) {
          codeToCopy = encodePayload(p0);
          _lastCode = codeToCopy;
        }
      }
      if (codeToCopy) {
        ev.preventDefault();
        ev.stopPropagation();
        var pIn = document.querySelector('input[placeholder*="pairing code" i]');
        if (pIn) pIn.value = codeToCopy;
        try { navigator.clipboard.writeText(codeToCopy); } catch (e) {}
        TELC.showToast('✓ SF2- Pairing Code Copied', 'All bundled keys & GitHub Sync copied to clipboard.', false);
      }
    }
  }, true);
  function injectQrUi() {
    if (!TELC.state || TELC.state.activeTab !== 'settings') return;
    var pasteIn = document.querySelector('input[placeholder*="pairing code" i]');
    if (!pasteIn) return;
    pasteIn.setAttribute('data-no-stt', '1');
    pasteIn.placeholder = 'Paste SF2- pairing code from other device...';
    var sttWrap = pasteIn.closest('.v241-stt-wrap');
    if (sttWrap) {
      var micBtn = sttWrap.querySelector('button');
      if (micBtn) micBtn.style.display = 'none';
    }
    if (_lastCode && !pasteIn.value) pasteIn.value = _lastCode;
    var card = pasteIn.closest('.cd, .sc') || pasteIn.parentElement;
    if (!card || card.querySelector('#sf-qr-transfer-box')) return;
    /* 1. Rename title to '1-Tap Device Pairing (Phone ↔ PC)' & update subtitle */
    var walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null, false), tn;
    while ((tn = walker.nextNode())) {
      if (/1-Tap Device Pairing Code/i.test(tn.nodeValue)) {
        tn.nodeValue = tn.nodeValue.replace(/1-Tap Device Pairing Code/i, '1-Tap Device Pairing');
      } else if (/Copy this code from your primary device/i.test(tn.nodeValue)) {
        tn.nodeValue = 'Generate a secure offline QR code on one device and scan it with the in-app camera on your other device to transfer GitHub Sync & all API keys in 3 seconds.';
      }
    }
    /* 2. Locate legacy Apply Code & Copy Pairing Code buttons to tuck into minimized fallback */
    var applyBtn = null, copyBtn = null;
    Array.prototype.forEach.call(card.querySelectorAll('button'), function (b) {
      var t = String(b.textContent || '');
      if (!applyBtn && /Apply\s*Code/i.test(t)) applyBtn = b;
      else if (!copyBtn && /Copy\s*Pairing\s*Code/i.test(t)) copyBtn = b;
    });
    var inputNode = sttWrap || pasteIn;
    var oldInputRow = inputNode.parentElement;
    /* 3. Build QR Primary Action Row + QR Display + Minimized Manual Text Fallback */
    var box = document.createElement('div');
    box.id = 'sf-qr-transfer-box';
    box.className = 'mt-2.5 space-y-2.5 text-xs';
    box.innerHTML =
      '<div class="flex flex-wrap items-center gap-2">' +
        '<button type="button" data-act="v2448-qr-show" class="ba !py-2 !px-3.5 font-extrabold">📲 Generate Secure QR Code (All Keys &amp; Sync)</button>' +
        '<button type="button" data-act="v2448-qr-scan-open" class="bp !py-2 !px-3.5 font-extrabold">📷 Scan QR with Camera</button>' +
      '</div>' +
      '<div id="sf-qr-display" class="hidden p-3.5 rounded-xl bg-indigo-50/40 border-2 border-indigo-400 flex flex-col sm:flex-row items-center gap-4">' +
        '<img id="sf-qr-img" alt="Pairing QR Code" width="196" height="196" style="width:196px;height:196px;max-width:196px;flex:0 0 196px;object-fit:contain;" class="rounded-xl border border-slate-200 bg-white shrink-0 p-1.5 shadow-sm" />' +
        '<div class="space-y-1.5 flex-1 min-w-0">' +
          '<div class="font-extrabold text-sm text-slate-900">Point your second device&rsquo;s camera here (📷 Scan QR with Camera)</div>' +
          '<div id="sf-qr-keys-summary" class="text-[11px] font-bold text-emerald-800"></div>' +
          '<div class="text-[11px] text-slate-600 leading-relaxed">100% offline in-browser ISO-18004 QR — your tokens and API keys never touch any external QR server or Git commit.</div>' +
          '<button type="button" data-act="v2448-qr-hide" class="bg !py-1 !px-2.5 !text-[11px] font-bold">Hide QR Code</button>' +
        '</div>' +
      '</div>' +
      '<details id="sf-manual-pair-fallback" class="pt-2 border-t border-slate-200/80">' +
        '<summary class="cursor-pointer select-none flex items-center justify-between text-[11px] font-bold text-slate-500 hover:text-indigo-700">' +
          '<span>Manual Text Pairing Code (Fallback — Copy / Paste &amp; Apply Code)</span>' +
          '<span id="sf-fallback-status-tag" class="text-[10px] font-semibold ' + (_lastCode ? 'text-emerald-700 font-bold' : 'text-slate-400') + '">' + (_lastCode ? '✓ SF2- code populated' : 'No camera required') + '</span>' +
        '</summary>' +
        '<div id="sf-manual-pair-slot" class="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">' +
          '<div id="sf-manual-left" class="flex flex-wrap items-center gap-2 flex-1 min-w-[220px]"></div>' +
          '<div id="sf-manual-right" class="flex items-center gap-1.5"></div>' +
        '</div>' +
      '</details>';
    card.appendChild(box);
    var leftSlot = box.querySelector('#sf-manual-left');
    var rightSlot = box.querySelector('#sf-manual-right');
    pasteIn.classList.add('font-mono');
    if (leftSlot) {
      leftSlot.appendChild(inputNode);
      if (applyBtn) leftSlot.appendChild(applyBtn);
    }
    if (rightSlot && copyBtn) rightSlot.appendChild(copyBtn);
    if (oldInputRow && oldInputRow !== card && oldInputRow.children.length === 0) {
      oldInputRow.style.display = 'none';
    }
  }
  TELC.registerActions({
    'v2448-qr-show': function () {
      try {
        var payload = collectTransferPayload();
        var found = [];
        if (payload.gh) found.push('GitHub Sync');
        if (payload.ai) found.push('Gemini AI');
        if (payload.tts) found.push('Cloud TTS');
        if (payload.tl) found.push('Teacher Lane');
        if (payload.gc) found.push('Cloud Suite');
        if (payload.gcal) found.push('Google Calendar ID');
        if (!found.length) {
          TELC.showToast('No Saved Keys Found Yet', 'Save at least one API key or GitHub Sync token on this device first.', false);
          return;
        }
        var code = encodePayload(payload);
        _lastCode = code;
        var disp = document.getElementById('sf-qr-display');
        var img = document.getElementById('sf-qr-img');
        var sumEl = document.getElementById('sf-qr-keys-summary');
        var pasteIn = document.querySelector('input[placeholder*="pairing code" i]');
        var fbDetails = document.getElementById('sf-manual-pair-fallback');
        var fbTag = document.getElementById('sf-fallback-status-tag');
        if (sumEl) sumEl.textContent = '✓ Bundled (' + found.length + '): ' + found.join(' • ');
        /* Auto-populate fallback input box while keeping Manual Text Pairing minimized! */
        if (pasteIn) pasteIn.value = code;
        if (fbDetails) fbDetails.open = false;
        if (fbTag) {
          fbTag.textContent = '✓ SF2- code populated';
          fbTag.className = 'text-[10px] font-bold text-emerald-700';
        }
        if (img) img.src = buildRealQrSvgDataUri(code);
        if (disp) disp.classList.remove('hidden');
        try { navigator.clipboard.writeText(code); } catch (e) {}
        TELC.showToast('📲 Secure QR Code Generated!', 'Bundled ' + found.join(', ') + ' (& populated minimized fallback box).', false);
      } catch (err) {
        TELC.showToast('QR Generation Error', String((err && err.message) || err), false);
      }
    },
    'v2448-qr-hide': function () {
      var disp = document.getElementById('sf-qr-display');
      if (disp) disp.classList.add('hidden');
    },
    'v2448-qr-scan-open': function () { openQrScanner(); },
    'v2448-qr-scan-close': function () { stopQrScanner(); }
  });
  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2448QrVault) {
    var _prevRM = TELC.renderMain;
    var _nextRM = function () { var r = _prevRM.apply(TELC, arguments); setTimeout(injectQrUi, 30); return r; };
    _nextRM._v2448QrVault = true;
    TELC.renderMain = _nextRM;
  }
  setTimeout(injectQrUi, 120);
})();
