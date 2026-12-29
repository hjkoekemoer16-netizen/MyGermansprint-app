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
(function initV2427VaultAndHistoryRecovery() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2427VaultRecovery) return;
  TELC._v2427VaultRecovery = true;

  var SYNC_CFG_KEY = 'telc_cloud_sync_v1';
  var SYNC_SESSION_TOKEN_KEY = 'telc_cloud_sync_token_session_v1';
  var RECOVERY_FLAG_KEY = 'telc_vault_recovered_v2427';

  function normKey(s) {
    return TELC.normAns ? TELC.normAns(s) : String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function stripTagsPlain(s) {
    if (TELC.stripColorTags) return TELC.stripColorTags(s);
    return String(s || '').replace(/\{[a-z]+:([^}]+)\}/gi, '$1').trim();
  }

  function b64ToUtf8(b64) {
    var clean = String(b64 || '').replace(/\s+/g, '');
    var bin = window.atob(clean);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* Unwraps GitHub sync envelopes (`{ app, schema, state: {...} }` or `{ savedAt, state: {...} }`) */
  function unwrapStateEnvelope(raw) {
    var obj = raw;
    if (typeof obj === 'string') {
      if (obj === '[object Object]') return null;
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

  /* Non-destructive additive union of historical state collections into active TELC.state */
  function unionHistoricalCollectionsIntoCurrent(rawSnapshots) {
    if (!TELC.state || !Array.isArray(rawSnapshots) || !rawSnapshots.length) {
      return { corrsAdded: 0, digestsAdded: 0, vocabAdded: 0, gradesAdded: 0, otherAdded: 0 };
    }
    var st = TELC.state;
    var stats = { corrsAdded: 0, digestsAdded: 0, vocabAdded: 0, gradesAdded: 0, otherAdded: 0 };

    st.correctionsLog = Array.isArray(st.correctionsLog) ? st.correctionsLog : [];
    var corrBySig = {};
    st.correctionsLog.forEach(function (c) {
      if (!c) return;
      var plain = c.correctedPlain || stripTagsPlain(c.correctedTagged);
      var sig = normKey(c.original || '') + '::' + normKey(plain);
      if (sig !== '::') corrBySig[sig] = c;
    });

    st.driveDigestMap = (st.driveDigestMap && typeof st.driveDigestMap === 'object') ? st.driveDigestMap : {};
    st.vocabMastered = st.vocabMastered || {};
    st.vocabSrsMap = st.vocabSrsMap || {};
    st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
    var customBySg = {};
    st.vocabCustomDeck.forEach(function (w) {
      if (w && w.sg) customBySg[String(w.sg).trim().toLowerCase()] = w;
    });

    st.vgmMapMastered = st.vgmMapMastered || {};
    st.vgmMapRevisit = st.vgmMapRevisit || {};
    st.vgmWorkbookScores = st.vgmWorkbookScores || {};
    st.mapDone = st.mapDone || {};
    st.mapFlag = st.mapFlag || {};
    st.sbLessonDone = st.sbLessonDone || {};
    st.drillDone = st.drillDone || {};

    st.studyGradeHistory = Array.isArray(st.studyGradeHistory) ? st.studyGradeHistory : [];
    var gradeSeen = {};
    st.studyGradeHistory.forEach(function (g) {
      if (g) gradeSeen[(g.id || '') + '|' + (g.ts || 0)] = 1;
    });

    var idArrayKeys = [
      'savedLetters', 'everydaySpeakSessions', 'spkCustomLessons',
      'geistesblitzIdeas', 'faithWallEntries', 'hothItems',
      'tripsSavedItems', 'mockExamHistory', 'customCartridges'
    ];
    var idSeenByKey = {};
    idArrayKeys.forEach(function (ak) {
      st[ak] = Array.isArray(st[ak]) ? st[ak] : [];
      idSeenByKey[ak] = {};
      st[ak].forEach(function (it) { if (it && it.id) idSeenByKey[ak][it.id] = 1; });
    });

    rawSnapshots.forEach(function (rawSnap) {
      var hs = unwrapStateEnvelope(rawSnap);
      if (!hs || typeof hs !== 'object') return;

      /* 1. Restore Corrections Vault (`correctionsLog`) */
      (hs.correctionsLog || []).forEach(function (c) {
        if (!c || c.deleted || (!c.correctedPlain && !c.correctedTagged)) return;
        var plain = (c.correctedPlain || stripTagsPlain(c.correctedTagged)).trim();
        var sig = normKey(c.original || '') + '::' + normKey(plain);
        if (sig === '::' || !plain) return;
        if (!corrBySig[sig]) {
          var copy = JSON.parse(JSON.stringify(c));
          if (!copy.correctedPlain) copy.correctedPlain = plain;
          corrBySig[sig] = copy;
          st.correctionsLog.push(copy);
          stats.corrsAdded++;
        } else {
          var cur = corrBySig[sig];
          cur.repeatCount = Math.max(Number(cur.repeatCount) || 1, Number(c.repeatCount) || 1);
          if (c.mastered) cur.mastered = true;
          if (!cur.correctedTagged && c.correctedTagged) cur.correctedTagged = c.correctedTagged;
          if (!cur.quizPrompt && c.quizPrompt) cur.quizPrompt = c.quizPrompt;
          if (!cur.quizAnswer && c.quizAnswer) cur.quizAnswer = c.quizAnswer;
          if (!cur.explanation && c.explanation) cur.explanation = c.explanation;
        }
      });

      /* 2. Restore Study Grade History + reconstruct any missed Vault corrections from `h.errs` tuples */
      (hs.studyGradeHistory || []).forEach(function (g) {
        if (!g || g.deleted) return;
        var gk = (g.id || '') + '|' + (g.ts || 0);
        if (!gradeSeen[gk]) {
          gradeSeen[gk] = 1;
          st.studyGradeHistory.push(JSON.parse(JSON.stringify(g)));
          stats.gradesAdded++;
        }
        if (Array.isArray(g.errs)) {
          g.errs.forEach(function (e, eIdx) {
            if (!Array.isArray(e) || e.length < 3) return;
            var orig = String(e[1] || '').trim();
            var tagged = String(e[2] || '').trim();
            var plain = stripTagsPlain(tagged);
            if (!plain) return;
            var sig = normKey(orig || '(blank)') + '::' + normKey(plain);
            if (sig === '::' || corrBySig[sig]) return;
            var rec = {
              id: 'rec_' + (g.ts || Date.now()) + '_' + eIdx,
              dayId: g.dayId || '2026-12-28',
              dateLabel: g.dateLbl || 'Recovered',
              source: g.title || g.mod || 'Study Drill',
              category: e[0] || 'Grammar',
              original: orig || '(blank)',
              correctedTagged: tagged || plain,
              correctedPlain: plain,
              quizPrompt: e[3] || ('Korrigiere: ' + orig + ' → ___'),
              quizAnswer: e[4] || plain,
              explanation: e[5] || 'Recovered from graded drill history.',
              repeatCount: 1,
              mastered: false
            };
            corrBySig[sig] = rec;
            st.correctionsLog.push(rec);
            stats.corrsAdded++;
          });
        }
      });

      /* 3. Restore AI-Indexed Drive Digests & Pinned Pages */
      var hDig = hs.driveDigestMap || {};
      Object.keys(hDig).forEach(function (fid) {
        var d = hDig[fid];
        if (d && d.topic && !st.driveDigestMap[fid]) {
          st.driveDigestMap[fid] = JSON.parse(JSON.stringify(d));
          stats.digestsAdded++;
        }
      });
      if (hs.drivePagePins && typeof hs.drivePagePins === 'object') {
        st.drivePagePins = Object.assign({}, hs.drivePagePins, st.drivePagePins || {});
      }

      /* 4. Restore Vocab Mastery, SM-2 SRS & Custom Anki Deck */
      Object.keys(hs.vocabMastered || {}).forEach(function (wk) {
        if (hs.vocabMastered[wk] && !st.vocabMastered[wk]) {
          st.vocabMastered[wk] = true;
          stats.vocabAdded++;
        }
      });
      Object.keys(hs.vocabSrsMap || {}).forEach(function (wk) {
        if (hs.vocabSrsMap[wk] && !st.vocabSrsMap[wk]) {
          st.vocabSrsMap[wk] = JSON.parse(JSON.stringify(hs.vocabSrsMap[wk]));
          stats.vocabAdded++;
        }
      });
      (hs.vocabCustomDeck || []).forEach(function (w) {
        if (!w || w.deleted || !w.sg) return;
        var sk = String(w.sg).trim().toLowerCase();
        if (!customBySg[sk]) {
          var wc = JSON.parse(JSON.stringify(w));
          customBySg[sk] = wc;
          st.vocabCustomDeck.push(wc);
          stats.vocabAdded++;
        }
      });
      if ((!st.vocabOrbitIds || !st.vocabOrbitIds.length) && Array.isArray(hs.vocabOrbitIds) && hs.vocabOrbitIds.length) {
        st.vocabOrbitIds = hs.vocabOrbitIds.slice(0, 8);
      }

      /* 5. Restore Map Mastery, Lesson Checks & Book Counters */
      ['vgmMapMastered', 'vgmMapRevisit', 'mapDone', 'mapFlag', 'sbLessonDone', 'drillDone'].forEach(function (mk) {
        Object.keys(hs[mk] || {}).forEach(function (k) {
          if (hs[mk][k] && !st[mk][k]) {
            st[mk][k] = true;
            stats.otherAdded++;
          }
        });
      });
      Object.keys(hs.vgmWorkbookScores || {}).forEach(function (wk) {
        st.vgmWorkbookScores[wk] = Math.max(Number(st.vgmWorkbookScores[wk]) || 0, Number(hs.vgmWorkbookScores[wk]) || 0);
      });
      ['sb70Count', 'sb40Count', 'storiesCount', 'smallTalkCount'].forEach(function (ck) {
        var prevVal = Number(st[ck]) || 0;
        var histVal = Number(hs[ck]) || 0;
        if (histVal > prevVal) {
          st[ck] = histVal;
          stats.otherAdded++;
        }
      });

      /* 6. Restore Saved Letters, Speaking Sessions, Geistesblitz, Faith Wall & Trips */
      idArrayKeys.forEach(function (ak) {
        (hs[ak] || []).forEach(function (it) {
          if (!it || it.deleted || !it.id) return;
          if (!idSeenByKey[ak][it.id]) {
            idSeenByKey[ak][it.id] = 1;
            st[ak].push(JSON.parse(JSON.stringify(it)));
            stats.otherAdded++;
          }
        });
      });

      /* 7. Non-destructively fill historical day logs (dayBlocksDone, dayHabits, faithJournal, exerciseLogs) */
      ['dayBlocksDone', 'dayHabits'].forEach(function (dk) {
        st[dk] = st[dk] || {};
        Object.keys(hs[dk] || {}).forEach(function (dayId) {
          st[dk][dayId] = st[dk][dayId] || {};
          Object.keys(hs[dk][dayId] || {}).forEach(function (bk) {
            if (hs[dk][dayId][bk]) st[dk][dayId][bk] = true;
          });
        });
      });
      ['faithJournal', 'dayNotes', 'exerciseLogs'].forEach(function (jk) {
        st[jk] = st[jk] || {};
        Object.keys(hs[jk] || {}).forEach(function (dayId) {
          if (!st[jk][dayId]) {
            st[jk][dayId] = JSON.parse(JSON.stringify(hs[jk][dayId]));
          } else if (typeof hs[jk][dayId] === 'object' && typeof st[jk][dayId] === 'object') {
            Object.keys(hs[jk][dayId]).forEach(function (fk) {
              if ((st[jk][dayId][fk] === '' || st[jk][dayId][fk] == null) && hs[jk][dayId][fk]) {
                st[jk][dayId][fk] = hs[jk][dayId][fk];
              }
            });
          }
        });
      });
    });

    return stats;
  }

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

  /* Select up to 24 time-bucketed checkpoints across up to 200 commits so rapid tonight auto-saves never hide pre-wipe commits! */
  function selectTimeBucketedCommits(commits) {
    if (!Array.isArray(commits) || !commits.length) return [];
    var nowMs = Date.now();
    var wipeBoundaryMs = new Date('2026-12-29T20:15:00Z').getTime();
    var picked = [];
    var seenSha = {};
    var seenBucket = {};

    function addCommit(c) {
      if (c && c.sha && !seenSha[c.sha]) {
        seenSha[c.sha] = 1;
        picked.push(c);
      }
    }

    /* Always include the newest commit & the first commit strictly before tonight's v24.2 refactor window */
    addCommit(commits[0]);
    for (var i = 0; i < commits.length; i++) {
      var dStr = commits[i] && commits[i].commit && commits[i].commit.committer && commits[i].commit.committer.date;
      var tMs = dStr ? new Date(dStr).getTime() : 0;
      if (tMs > 0 && tMs <= wipeBoundaryMs) {
        addCommit(commits[i]);
        if (i + 1 < commits.length) addCommit(commits[i + 1]);
        break;
      }
    }

    /* Time-bucket remaining commits: 20m buckets (<8h), 3h buckets (<72h), 24h buckets (>72h) */
    for (var j = 0; j < commits.length && picked.length < 22; j++) {
      var cj = commits[j];
      var dj = cj && cj.commit && cj.commit.committer && cj.commit.committer.date;
      var ms = dj ? new Date(dj).getTime() : (nowMs - j * 1800000);
      var ageH = Math.max(0, (nowMs - ms) / 3600000);
      var bKey = ageH <= 8
        ? ('20m_' + Math.floor(ms / (20 * 60000)))
        : (ageH <= 72 ? ('3h_' + Math.floor(ms / (3 * 3600000))) : ('1d_' + Math.floor(ms / 86400000)));
      if (!seenBucket[bKey]) {
        seenBucket[bKey] = 1;
        addCommit(cj);
      }
    }

    /* Always include the oldest commit in the fetched window */
    addCommit(commits[commits.length - 1]);
    return picked.slice(0, 24);
  }

  function fetchCommitsListWithFallback(auth) {
    var headers = {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + auth.token
    };
    var baseUrl = 'https://api.github.com/repos/' + encodeURIComponent(auth.owner) + '/' +
      encodeURIComponent(auth.repo) + '/commits?path=' + encodeURIComponent(auth.path) + '&per_page=100';

    var withBranch = baseUrl + (auth.branch ? ('&sha=' + encodeURIComponent(auth.branch)) : '');
    return fetch(withBranch, { method: 'GET', headers: headers, cache: 'no-store' })
      .then(function (r) {
        if (!r.ok && auth.branch) {
          /* Retry without &sha= in case repo uses master or another default branch */
          return fetch(baseUrl, { method: 'GET', headers: headers, cache: 'no-store' });
        }
        return r;
      })
      .then(function (r) {
        if (!r.ok) return { commits: [], err: 'GitHub HTTP ' + r.status };
        return r.json().then(function (arr) {
          if (!Array.isArray(arr)) return { commits: [], err: 'Unexpected GitHub response' };
          if (arr.length < 100) return { commits: arr, err: '' };
          /* Check if all 100 commits on page 1 are from the last 8 hours — if so, also grab page 2! */
          var lastDate = arr[arr.length - 1] && arr[arr.length - 1].commit && arr[arr.length - 1].commit.committer && arr[arr.length - 1].commit.committer.date;
          var lastMs = lastDate ? new Date(lastDate).getTime() : 0;
          if (lastMs > 0 && (Date.now() - lastMs) < 10 * 3600000) {
            var p2Url = baseUrl + (auth.branch ? ('&sha=' + encodeURIComponent(auth.branch)) : '') + '&page=2';
            return fetch(p2Url, { method: 'GET', headers: headers, cache: 'no-store' })
              .then(function (r2) { return r2.ok ? r2.json() : []; })
              .catch(function () { return []; })
              .then(function (arr2) {
                return { commits: arr.concat(Array.isArray(arr2) ? arr2 : []), err: '' };
              });
          }
          return { commits: arr, err: '' };
        });
      })
      .catch(function (e) {
        return { commits: [], err: (e && e.message) || 'Network error' };
      });
  }

  function collectLocalAndIdbSnapshotsPromise() {
    var candidates = [];
    try {
      if (window.localStorage) {
        for (var i = 0; i < window.localStorage.length; i++) {
          var k = window.localStorage.key(i) || '';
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
          return /pre_merge|state_backup|gdrive_digests/i.test(String(k || ''));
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

  var _busyRecovery = false;
  function runHistoricalVaultRecovery(manual) {
    if (_busyRecovery) return;
    _busyRecovery = true;
    TELC.aiTasks['vault-recovery'] = true;
    if (TELC.AiStatus) TELC.AiStatus.start('vault-recovery', '🛟 Deep-Scanning GitHub History & Local Snapshots…');
    if (manual && TELC.renderCurrentScope) TELC.renderCurrentScope();

    var diag = { totalCommits: 0, checkedCommits: 0, oldestIso: '', newestIso: '', ghErr: '' };

    collectLocalAndIdbSnapshotsPromise().then(function (snapshots) {
      var auth = readSyncAuth();
      if (!auth) {
        diag.ghErr = 'No GitHub token configured';
        return snapshots;
      }

      return fetchCommitsListWithFallback(auth).then(function (res) {
        diag.ghErr = res.err || '';
        var commits = res.commits || [];
        diag.totalCommits = commits.length;
        if (!commits.length) return snapshots;

        var newestD = commits[0] && commits[0].commit && commits[0].commit.committer && commits[0].commit.committer.date;
        var oldestD = commits[commits.length - 1] && commits[commits.length - 1].commit && commits[commits.length - 1].commit.committer && commits[commits.length - 1].commit.committer.date;
        diag.newestIso = newestD ? newestD.slice(0, 16).replace('T', ' ') : '';
        diag.oldestIso = oldestD ? oldestD.slice(0, 16).replace('T', ' ') : '';

        var picked = selectTimeBucketedCommits(commits);
        diag.checkedCommits = picked.length;

        /* Download selected checkpoints in fast parallel chunks of 4 */
        var cursor = 0;
        function nextChunk() {
          if (cursor >= picked.length) return Promise.resolve(snapshots);
          var slice = picked.slice(cursor, cursor + 4);
          cursor += 4;
          if (TELC.AiStatus) {
            TELC.AiStatus.step('vault-recovery', '🛟 Checking Cloud Checkpoint ' + Math.min(cursor, picked.length) + '/' + picked.length + '…');
          }
          return Promise.all(slice.map(function (c) {
            return fetchCommitStateJson(auth, c.sha);
          })).then(function (states) {
            states.forEach(function (stObj) {
              if (stObj && typeof stObj === 'object') snapshots.push(stObj);
            });
            return nextChunk();
          });
        }

        return nextChunk();
      });
    }).then(function (allSnapshots) {
      _busyRecovery = false;
      delete TELC.aiTasks['vault-recovery'];
      if (TELC.AiStatus) TELC.AiStatus.done('vault-recovery');

      var stats = unionHistoricalCollectionsIntoCurrent(allSnapshots);
      var totalRecovered = stats.corrsAdded + stats.digestsAdded + stats.vocabAdded + stats.gradesAdded + stats.otherAdded;

      if (totalRecovered > 0) {
        try { if (window.localStorage) window.localStorage.setItem(RECOVERY_FLAG_KEY, '1'); } catch (e) {}
        if (TELC.DriveSync && TELC.DriveSync.persistDigestVault && TELC.state.driveDigestMap) {
          TELC.DriveSync.persistDigestVault(TELC.state.driveDigestMap);
        }
        TELC.saveState(true);
        if (TELC.SafeStorage && TELC.SafeStorage.flushAll) TELC.SafeStorage.flushAll();
        TELC.renderMain();
        var parts = [];
        if (stats.corrsAdded) parts.push(stats.corrsAdded + ' Corrections');
        if (stats.digestsAdded) parts.push(stats.digestsAdded + ' AI Drive Digests');
        if (stats.vocabAdded) parts.push(stats.vocabAdded + ' Vocab items');
        if (stats.gradesAdded) parts.push(stats.gradesAdded + ' Grade logs');
        if (stats.otherAdded && !parts.length) parts.push(stats.otherAdded + ' Progress items');
        TELC.showToast(
          '🛟 Historical Vault Restored!',
          'Recovered ' + parts.join(' • ') + ' across ' + diag.checkedCommits + ' checkpoints (' + diag.totalCommits + ' GitHub commits scanned).',
          false
        );
      } else if (manual) {
        TELC.renderMain();
        var curCnt = (TELC.state && Array.isArray(TELC.state.correctionsLog)) ? TELC.state.correctionsLog.length : 0;
        var spanInfo = diag.totalCommits
          ? ('Scanned ' + diag.checkedCommits + ' checkpoints across ' + diag.totalCommits + ' GitHub commits (' + diag.oldestIso + ' → ' + diag.newestIso + ' UTC).')
          : ('GitHub scan info: ' + (diag.ghErr || '0 commits returned') + '.');
        TELC.showToast(
          curCnt ? ('✓ Vault Up to Date (' + curCnt + ' items)') : 'ℹ️ Deep History Scan Complete',
          spanInfo,
          false
        );
      }
    }).catch(function () {
      _busyRecovery = false;
      delete TELC.aiTasks['vault-recovery'];
      if (TELC.AiStatus) TELC.AiStatus.done('vault-recovery');
    });
  }

  TELC.VaultRecovery = {
    recoverNow: function () { runHistoricalVaultRecovery(true); },
    unwrapStateEnvelope: unwrapStateEnvelope
  };

  TELC.registerActions({
    'v2426-recover-vault': function () {
      runHistoricalVaultRecovery(true);
    }
  });

  /* Auto-trigger non-destructive recovery at boot whenever Corrections Vault is empty */
  setTimeout(function () {
    var corrsLen = (TELC.state && Array.isArray(TELC.state.correctionsLog)) ? TELC.state.correctionsLog.length : 0;
    var alreadyRan = false;
    try { alreadyRan = Boolean(window.localStorage && window.localStorage.getItem(RECOVERY_FLAG_KEY)); } catch (e) {}
    if (corrsLen === 0 && !alreadyRan) {
      runHistoricalVaultRecovery(false);
    }
  }, 1500);
})();
