(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
    var esc = TELC.kit.esc, normAns = TELC.normAns;
    var v235MeScopes = {};
    function isPhoneMe() {
      return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
    }

    TELC.registerDefaults({
      mockExamLevelFilter: 'ALL',
      mockExamActiveId: 'b1_m1',
      mockExamStrictMode: true,
      mockExamRun: null,
      mockExamHistory: [],
      mockExamCustomBank: [],
      mockAudioUrls: {},
      mockChartSlot: 't1'
    });

    TELC.mockExamHooks = TELC.mockExamHooks || {};

    function getAllExams() {
      var builtIn = TELC.loadPack('cefr-mock-exams', function (raw) {
        try { return JSON.parse(raw); } catch (e) { return []; }
      }) || [];
      var custom = Array.isArray(TELC.state.mockExamCustomBank) ? TELC.state.mockExamCustomBank : [];
      return builtIn.concat(custom);
    }

    function findExam(id) {
      var all = getAllExams();
      return all.filter(function (e) { return e.id === id; })[0] || all[0] || null;
    }

    function getActiveBlocks(exam, run) {
      if (!exam) return [];
      if (!run || run.scope === 'full') return exam.blocks;
      return exam.blocks.filter(function (b) { return b.id === run.scope; });
    }

    function fmtClock(sec) {
      var s = Math.max(0, Math.floor(Number(sec) || 0));
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    }

    var previewTimer = null, activeSpeechRec = null, confirmSubmitArmed = false;

    /* __V222_HYBRID_AUDIO__ */
    var aud = { ctx:null, node:null, audioBuf:null, bufKey:'', key:'', pid:'', playing:false, offset:0, t0:0, dur:0, rate:1, tick:null, meta:{}, hydrated:{}, openCfg:{}, busy:'' };
    function audKey(exId, pid) { return (exId || 'ex') + ':' + pid; }
    function idbAud(mode, fn) {
      if (!window.indexedDB) { fn(null); return; }
      var rq = window.indexedDB.open('telc_mock_audio_v1', 1);
      rq.onupgradeneeded = function (e) { var db = e.target.result; if (!db.objectStoreNames.contains('clips')) db.createObjectStore('clips'); };
      rq.onsuccess = function (e) { try { var tx = e.target.result.transaction('clips', mode); fn(tx.objectStore('clips')); } catch (err) { fn(null); } };
      rq.onerror = function () { fn(null); };
    }
    function hydrateAudioMeta(exam) {
      if (!exam || aud.hydrated[exam.id]) return; aud.hydrated[exam.id] = true;
      var keys = []; (exam.blocks || []).forEach(function (b) { if (b.kind === 'listening') (b.parts || []).forEach(function (p) { keys.push(audKey(exam.id, p.id)); }); });
      if (!keys.length) return;
      idbAud('readonly', function (st) {
        if (!st) return; var left = keys.length, hit = false;
        keys.forEach(function (k) { var g = st.get(k); g.onsuccess = g.onerror = function () { if (g.result && g.result.buf) { aud.meta[k] = { src:g.result.src, name:g.result.name }; hit = true; } if (--left === 0 && hit) TELC.renderStudyStage(); }; });
      });
    }
    function pcm2wav(b64, mime) { if (TELC.Audio && TELC.Audio.pcmToAntiClipWav) return TELC.Audio.pcmToAntiClipWav(b64, mime);
      var bin = atob(String(b64 || '').replace(/\s+/g, '')), len = bin.length, pcm = new Uint8Array(len);
      for (var i = 0; i < len; i++) pcm[i] = bin.charCodeAt(i);
      if (/wav|mpeg|mp3|ogg/i.test(mime || '')) return pcm.buffer;
      var m = /rate=(\d+)/i.exec(mime || ''), sr = m ? Number(m[1]) : 24000, wav = new ArrayBuffer(44 + len), v = new DataView(wav);
      var wr = function (o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); };
      wr(0, 'RIFF'); v.setUint32(4, 36 + len, true); wr(8, 'WAVE'); wr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); wr(36, 'data'); v.setUint32(40, len, true);
      new Uint8Array(wav, 44).set(pcm); return wav;
    }
    function hiSig(raw) {
      var s = String(raw || ''), re = /\b(nicht|kein[a-zäöüß]*|nie|niemals|nur|erst|schon|bereits|leider|aber|jedoch|obwohl|trotzdem|statt|außer|\d{1,2}:\d{2}|\d+)\b/gi, out = '', last = 0;
      s.replace(re, function (hit, _g, idx) { out += esc(s.slice(last, idx)) + '<mark class="bg-amber-100 text-amber-950 px-1 rounded font-bold">' + esc(hit) + '</mark>'; last = idx + hit.length; });
      return out + esc(s.slice(last));
    }
    function stopBufNode(keepOffset) {
      if (aud.tick) { clearInterval(aud.tick); aud.tick = null; }
      if (aud.node) { try { aud.node.onended = null; aud.node.stop(); } catch (e) {} aud.node = null; }
      if (keepOffset && aud.playing && aud.ctx) aud.offset = Math.min(aud.dur, aud.offset + (aud.ctx.currentTime - aud.t0) * aud.rate);
      else if (!keepOffset) aud.offset = 0; aud.playing = false;
    }
    function stopAudioAndMic() {
      if (previewTimer) { clearInterval(previewTimer); previewTimer = null; }
      stopBufNode(false); if (typeof stopMemoRec === 'function') stopMemoRec();
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      try { if (activeSpeechRec) { activeSpeechRec.stop(); activeSpeechRec = null; } } catch (e) {}
    }
    function startWebAudio(k, pid, rawBuf, seekSec, onDone) {
      var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return false;
      if (!aud.ctx) aud.ctx = new Ctx(); if (aud.ctx.state === 'suspended') aud.ctx.resume();
      var launch = function (ab) {
        stopBufNode(false); aud.audioBuf = ab; aud.bufKey = k; aud.key = k; aud.pid = pid; aud.dur = ab.duration;
        var off = Math.max(0, Math.min(ab.duration - 0.1, Number(seekSec) || 0)), nd = aud.ctx.createBufferSource();
        nd.buffer = ab; nd.playbackRate.value = aud.rate; nd.connect(aud.ctx.destination);
        aud.offset = off; aud.t0 = aud.ctx.currentTime; aud.playing = true; aud.node = nd;
        nd.onended = function () { stopBufNode(false); if (onDone) onDone(); TELC.renderStudyStage(); };
        nd.start(0, off);
        aud.tick = setInterval(function () {
          if (!aud.playing || !aud.ctx) return;
          var cur = Math.min(aud.dur, aud.offset + (aud.ctx.currentTime - aud.t0) * aud.rate);
          var tm = document.getElementById('me-aud-tm-' + pid), sc = document.getElementById('me-aud-sc-' + pid), pb = document.getElementById('me-aud-pb-' + pid);
          if (tm) tm.textContent = fmtClock(cur) + ' / ' + fmtClock(aud.dur);
          if (sc && document.activeElement !== sc) sc.value = String(Math.round((cur / Math.max(1, aud.dur)) * 1000));
          if (pb) pb.style.width = Math.min(100, Math.round((cur / Math.max(1, aud.dur)) * 100)) + '%';
        }, 250);
      };
      if (aud.audioBuf && aud.bufKey === k && !rawBuf) { launch(aud.audioBuf); return true; }
      aud.ctx.decodeAudioData(rawBuf.slice(0), launch, function () { TELC.showToast('Audio-Format Hinweis', 'Datei konnte nicht dekodiert werden — MP3 oder WAV empfohlen.', false); });
      return true;
    }
    function findListeningPart(exam, pid) {
      var hit = null; (exam && exam.blocks || []).forEach(function (b) { (b.parts || []).forEach(function (p) { if (p.id === pid) hit = p; }); }); return hit;
    }
    function speakFallbackTracks(part, run, statusEl) {
      var tracks = part.tracks || [], idx = 0;
      if (TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
        var nextHd = function () {
          if (idx >= tracks.length) { if (statusEl) statusEl.textContent = '✓ Hördurchgang abgeschlossen.'; TELC.renderStudyStage(); return; }
          var tr = tracks[idx++];
          var spkRaw = String(tr.speaker || '');
          var roleVoice = /ansage|moderator|durchsage|prüfer/i.test(spkRaw) ? 'role:examiner'
            : (/arzt|herr|chef|kollege|markus|sprecher\s*2/i.test(spkRaw) ? 'role:markus'
            : (/ärztin|kundin|chefin|sabine/i.test(spkRaw) ? 'role:sabine'
            : (/frau|mutter|anna|lisa|maria|sprecherin/i.test(spkRaw) ? 'role:julia'
            : (/mann|lukas|kunde|sprecher\s*1/i.test(spkRaw) ? 'role:lukas'
            : (['role:lukas', 'role:julia', 'role:markus', 'role:sabine'][(idx - 1) % 4])))));
          if (statusEl) statusEl.textContent = '🎧 WaveNet HD (' + (spkRaw || roleVoice.replace('role:', '')) + ') …';
          TELC.StudioTTS.speak(tr.text, roleVoice, function () { setTimeout(nextHd, 480); });
        };
        nextHd();
        return;
      }
      if (!('speechSynthesis' in window)) { if (statusEl) statusEl.textContent = '⚠️ Keine Sprachausgabe verfügbar.'; return; }
      var voices = (window.speechSynthesis.getVoices() || []).filter(function (v) { return /^de/i.test(v.lang || ''); });
      var nextT = function () {
        if (idx >= tracks.length) { if (statusEl) statusEl.textContent = '✓ Hördurchgang abgeschlossen.'; TELC.renderStudyStage(); return; }
        var tr = tracks[idx++], u = new SpeechSynthesisUtterance('  ' + tr.text);
        if (statusEl) statusEl.textContent = '🔊 Stimme: ' + tr.speaker + ' …';
        u.lang = 'de-DE'; u.rate = (tr.rate || 0.96) * aud.rate; u.pitch = tr.pitch || 1.0;
        if (voices.length > 1) u.voice = voices[(idx - 1) % voices.length]; else if (voices[0]) u.voice = voices[0];
        u.onend = function () { setTimeout(nextT, 650); }; u.onerror = nextT; setTimeout(function () { window.speechSynthesis.speak(u); }, 200);
      }; nextT();
    }
    function playListeningPart(part, isReview) {
      var run = TELC.state.mockExamRun, exam = run && findExam(run.examId); if (!run || !exam) return;
      var rev = Boolean(isReview || run.finished), k = audKey(exam.id, part.id);
      run.audioPlays = run.audioPlays || {}; var used = Number(run.audioPlays[part.id]) || 0;
      if (!rev && run.strict && used >= (Number(part.maxPlays) || 1)) { TELC.showToast('Hördurchgang gesperrt', 'Maximal ' + part.maxPlays + ' Durchgänge im Prüfungsmodus.', false); return; }
      stopAudioAndMic(); if (!rev) { run.audioPlays[part.id] = used + 1; TELC.saveState(); } else aud.rate = aud.rate || 1;
      if (run.strict && !rev) aud.rate = 1;
      var statusEl = document.getElementById('me-audio-status-' + part.id);
      var playResolved = function () {
        var urlMap = TELC.state.mockAudioUrls || {}, extUrl = urlMap[k];
        idbAud('readonly', function (st) {
          if (!st) { speakFallbackTracks(part, run, statusEl); return; }
          var g = st.get(k); g.onsuccess = function () {
            if (g.result && g.result.buf) {
              if (statusEl) statusEl.textContent = '🔊 Spielt: ' + (g.result.name || 'Offline-Audio') + ' …';
              startWebAudio(k, part.id, g.result.buf, 0, function () { if (statusEl) statusEl.textContent = '✓ Hördurchgang beendet.'; });
            } else if (extUrl) {
              if (statusEl) statusEl.textContent = '⏳ Lade Audio-URL …';
              fetch(extUrl).then(function (r) { return r.arrayBuffer(); }).then(function (ab) { startWebAudio(k, part.id, ab, 0); }).catch(function () { speakFallbackTracks(part, run, statusEl); });
            } else speakFallbackTracks(part, run, statusEl);
          }; g.onerror = function () { speakFallbackTracks(part, run, statusEl); };
        });
      };
      run.previewDone = run.previewDone || {};
      if (!rev && !run.previewDone[part.id] && Number(part.previewSec) > 0) {
        var left = run.strict ? Number(part.previewSec) : 6; run.previewDone[part.id] = true;
        if (statusEl) statusEl.textContent = '⏳ Lesepause vor Hörbeginn: ' + left + 's (Aufgaben lesen!) …';
        previewTimer = setInterval(function () { if (--left <= 0) { clearInterval(previewTimer); previewTimer = null; playResolved(); } else if (statusEl) statusEl.textContent = '⏳ Lesepause: ' + left + 's …'; }, 1000);
      } else playResolved();
    }
    /* __V222_ISOLATED_VAULT_TTS__ */
    function extractKeyFromValue(val) {
      if (!val) return '';
      if (typeof val === 'string') {
        var s = val.trim();
        var m = s.match(/AIza[0-9A-Za-z_-]{25,}/);
        if (m) return m[0];
        if (s.charAt(0) === '{') {
          try { return extractKeyFromValue(JSON.parse(s)); } catch (e) { return ''; }
        }
        return '';
      }
      if (typeof val === 'object') {
        var fields = ['key', 'apiKey', 'geminiKey', 'personalKey', 'token', 'value'];
        for (var i = 0; i < fields.length; i++) {
          var hit = extractKeyFromValue(val[fields[i]]);
          if (hit) return hit;
        }
      }
      return '';
    }

    function resolvePersonalGeminiKey() {
      /* 1. Check runtime vault getters on TELC if exposed by Personal API Runtime */
      var getters = [
        TELC.getGeminiKey, TELC.getApiKey, TELC.getPersonalApiKey,
        TELC.aiVault && TELC.aiVault.getKey, TELC.apiRuntime && TELC.apiRuntime.getKey,
        TELC.geminiRuntime && TELC.geminiRuntime.getKey
      ];
      for (var g = 0; g < getters.length; g++) {
        if (typeof getters[g] === 'function') {
          try { var gk = String(getters[g]() || '').trim(); if (gk) return gk; } catch (e) {}
        }
      }
      /* 2. Scan isolated localStorage & sessionStorage vaults without mutating TELC.state */
      var stores = [];
      try { if (window.sessionStorage) stores.push(window.sessionStorage); } catch (e) {}
      try { if (window.localStorage) stores.push(window.localStorage); } catch (e) {}
      for (var si = 0; si < stores.length; si++) {
        var st = stores[si];
        try {
          /* Prioritize vault/gemini/api keys first, then scan remaining entries for AIza... */
          var ks = [];
          for (var ki = 0; ki < st.length; ki++) ks.push(st.key(ki));
          ks.sort(function (a, b) {
            var pa = /vault|gemini|personal|api/i.test(a) ? 0 : 1;
            var pb = /vault|gemini|personal|api/i.test(b) ? 0 : 1;
            return pa - pb;
          });
          for (var j = 0; j < ks.length; j++) {
            var kName = ks[j];
            if (!kName || kName === 'telc_pre_merge_backup_v1' || kName === 'telc_cloud_sync_v1') continue;
            var found = extractKeyFromValue(st.getItem(kName));
            if (found) return found;
          }
        } catch (e) {}
      }
      /* 3. Fallback to legacy state key if populated */
      return String((TELC.state && TELC.state.geminiKey) || '').trim();
    }

    function requestTtsWithAutoModel(key, body) {
      var callModel = function (modelId) {
        var cleanId = String(modelId || '').replace(/^models\//, '');
        var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(cleanId) + ':generateContent?key=' + encodeURIComponent(key);
        return fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) })
          .then(function (r) { return r.json().then(function (d) { return { ok:r.ok, status:r.status, data:d, model:cleanId }; }); });
      };
      var pref = aud.ttsModel || 'gemini-2.5-flash-preview-tts';
      return callModel(pref).then(function (res) {
        if (res.ok) return res.data;
        /* Auto-discover available *-tts model on this account if default preview ID changed */
        return fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key))
          .then(function (mr) { return mr.json(); })
          .then(function (md) {
            var list = (md && md.models) || [];
            var ttsModels = list.map(function (m) { return String(m.name || '').replace(/^models\//, ''); })
              .filter(function (nm) { return /tts/i.test(nm) && nm !== pref; });
            ttsModels.sort(function (a, b) { return (/flash/i.test(a) ? 0 : 1) - (/flash/i.test(b) ? 0 : 1); });
            if (!ttsModels.length) return res.data;
            aud.ttsModel = ttsModels[0];
            return callModel(aud.ttsModel).then(function (r2) { return r2.data; });
          }).catch(function () { return res.data; });
      });
    }

    /* __V222_ISOLATED_VAULT_TTS__ */
    function extractKeyDeep(val, depth) {
      if (!val || (depth || 0) > 4) return '';
      if (typeof val === 'string') {
        var s = val.trim();
        var m = s.match(/AIza[0-9A-Za-z_-]{25,}/);
        if (m) return m[0];
        if (s.charAt(0) === '{' || s.charAt(0) === '[') {
          try { return extractKeyDeep(JSON.parse(s), (depth || 0) + 1); } catch (e) {}
        }
        if (/^[A-Za-z0-9+/=_-]{32,}$/.test(s)) {
          try {
            var dec = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
            var dm = dec.match(/AIza[0-9A-Za-z_-]{25,}/);
            if (dm) return dm[0];
            if (dec.charAt(0) === '{') return extractKeyDeep(JSON.parse(dec), (depth || 0) + 1);
          } catch (e) {}
        }
        return '';
      }
      if (typeof val === 'object') {
        var keys = Object.keys(val);
        for (var i = 0; i < keys.length; i++) {
          var hit = extractKeyDeep(val[keys[i]], (depth || 0) + 1);
          if (hit) return hit;
        }
      }
      return '';
    }

    function resolvePersonalGeminiKeySync() {
      if (aud._memKey) return aud._memKey;
      var getters = [
        TELC.getGeminiKey, TELC.getApiKey, TELC.getPersonalApiKey,
        TELC.aiVault && TELC.aiVault.getKey, TELC.apiRuntime && TELC.apiRuntime.getKey,
        TELC.geminiRuntime && TELC.geminiRuntime.getKey, TELC.personalApi && TELC.personalApi.getKey
      ];
      for (var g = 0; g < getters.length; g++) {
        if (typeof getters[g] === 'function') {
          try { var gk = extractKeyDeep(getters[g](), 0); if (gk) return (aud._memKey = gk); } catch (e) {}
        }
      }
      var stores = [];
      try { if (window.sessionStorage) stores.push(window.sessionStorage); } catch (e) {}
      try { if (window.localStorage) stores.push(window.localStorage); } catch (e) {}
      for (var si = 0; si < stores.length; si++) {
        var st = stores[si];
        try {
          var ks = [];
          for (var ki = 0; ki < st.length; ki++) ks.push(st.key(ki));
          ks.sort(function (a, b) {
            return (/vault|gemini|personal|api|key/i.test(a) ? 0 : 1) - (/vault|gemini|personal|api|key/i.test(b) ? 0 : 1);
          });
          for (var j = 0; j < ks.length; j++) {
            var kName = ks[j];
            if (!kName || kName === 'telc_pre_merge_backup_v1' || kName === 'telc_cloud_sync_v1') continue;
            var found = extractKeyDeep(st.getItem(kName), 0);
            if (found) return (aud._memKey = found);
          }
        } catch (e) {}
      }
      return extractKeyDeep(TELC.state && TELC.state.geminiKey, 0);
    }

    /* Zero-token bridge: captures the authenticated key straight from TELC.callAI's private closure */
    function resolvePersonalGeminiKeyAsync(cb) {
      var syncHit = resolvePersonalGeminiKeySync();
      if (syncHit) { cb(syncHit); return; }
      if (typeof TELC.callAI !== 'function' || typeof window.fetch !== 'function') { cb(''); return; }
      var origFetch = window.fetch, captured = '', settled = false;
      var finish = function (k) {
        if (settled) return;
        settled = true;
        window.fetch = origFetch;
        if (k) aud._memKey = k;
        cb(k || '');
      };
      window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : ((input && input.url) || '');
        if (/generativelanguage\.googleapis\.com/i.test(url)) {
          var m = /[?&]key=([^&#]+)/i.exec(url);
          if (m && m[1]) captured = decodeURIComponent(m[1]);
          if (!captured && init && init.headers) {
            var h = init.headers;
            if (typeof h.get === 'function') captured = h.get('x-goog-api-key') || h.get('X-Goog-Api-Key') || '';
            else if (typeof h === 'object') captured = h['x-goog-api-key'] || h['X-Goog-Api-Key'] || '';
          }
          finish(captured);
          return Promise.resolve(new Response(JSON.stringify({
            candidates: [{ content: { parts: [{ text: 'ok' }] } }]
          }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        return origFetch.apply(this, arguments);
      };
      try {
        TELC.callAI({ taskId: 'me-tts-probe', maxTokens: 8, system: 'ok', prompt: 'ok' }, function () {
          finish(captured);
        });
      } catch (e) { finish(captured); }
      setTimeout(function () { finish(captured); }, 1500);
    }

    function requestTtsWithAutoModel(key, body) {
      var callModel = function (modelId) {
        var cleanId = String(modelId || '').replace(/^models\//, '');
        var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(cleanId) + ':generateContent?key=' + encodeURIComponent(key);
        return fetch(url, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) })
          .then(function (r) { return r.json().then(function (d) { return { ok:r.ok, status:r.status, data:d, model:cleanId }; }); });
      };
      var pref = aud.ttsModel || 'gemini-2.5-flash-preview-tts';
      return callModel(pref).then(function (res) {
        if (res.ok) return res.data;
        return fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key))
          .then(function (mr) { return mr.json(); })
          .then(function (md) {
            var list = (md && md.models) || [];
            var ttsModels = list.map(function (m) { return String(m.name || '').replace(/^models\//, ''); })
              .filter(function (nm) { return /tts/i.test(nm) && nm !== pref; });
            ttsModels.sort(function (a, b) { return (/flash/i.test(a) ? 0 : 1) - (/flash/i.test(b) ? 0 : 1); });
            if (!ttsModels.length) return res.data;
            aud.ttsModel = ttsModels[0];
            return callModel(aud.ttsModel).then(function (r2) { return r2.data; });
          }).catch(function () { return res.data; });
      });
    }

    /* __V223_TTS_ROUTER_BRIDGE__ */
    function generateGeminiPartAudio(part) {
      var run = TELC.state.mockExamRun, exam = run && findExam(run.examId);
      if (!exam || aud.busy) return;
      if (TELC.hasPersonalKey && !TELC.hasPersonalKey()) { TELC.openAiModal(); return; }
      var k = audKey(exam.id, part.id); aud.busy = k; TELC.renderStudyStage();
      var trs = part.tracks || [], isFem = function (s) { return /frau|moderatorin|kundin|ärztin|mutter|anna|lisa|maria|sprecherin|ansage/i.test(s || ''); };
      var body = trs.length <= 1
        ? { contents:[{ parts:[{ text:'Lies diesen deutschen telc-Hörtext in natürlichem Studiotempo vor:\n' + ((trs[0] && trs[0].text) || '') }] }], generationConfig:{ responseModalities:['AUDIO'], speechConfig:{ voiceConfig:{ prebuiltVoiceConfig:{ voiceName:isFem(trs[0] && trs[0].speaker) ? 'Kore' : 'Charon' } } } } }
        : { contents:[{ parts:[{ text:'Sprecht diesen deutschen telc-Hörtext natürlich mit kurzen Pausen:\n' + trs.map(function (t, i) { var role = isFem(t.speaker) ? 'SprecherB' : (i % 2 === 1 && !trs.some(function (x) { return isFem(x.speaker); }) ? 'SprecherB' : 'SprecherA'); return role + ': ' + t.text; }).join('\n\n') }] }], generationConfig:{ responseModalities:['AUDIO'], speechConfig:{ multiSpeakerVoiceConfig:{ speakerVoiceConfigs:[{ speaker:'SprecherA', voiceConfig:{ prebuiltVoiceConfig:{ voiceName:'Charon' } } }, { speaker:'SprecherB', voiceConfig:{ prebuiltVoiceConfig:{ voiceName:'Kore' } } }] } } } };
      var onTts = function (d, err) {
        var inl = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].inlineData;
        if (err || !inl || !inl.data) { aud.busy = ''; if (err === 'NO_KEY') TELC.openAiModal(); else { TELC.showToast('KI-Audio Hinweis', err || 'Keine Audiodaten erhalten', false); TELC.renderStudyStage(); } return; }
        var wav = pcm2wav(inl.data, inl.mimeType || ''), mUsed = (TELC.aiCfg && TELC.aiCfg.lastModel) || 'Gemini TTS';
        idbAud('readwrite', function (st) { if (st) st.put({ buf:wav, src:'ai', name:'Studio-KI (' + mUsed + ')' }, k); aud.meta[k] = { src:'ai', name:'Studio-KI (' + mUsed + ')' }; aud.bufKey = ''; aud.busy = ''; TELC.showToast('✨ Studio-Audio bereit', mUsed + ' • Offline in IndexedDB gespeichert!', false); TELC.renderStudyStage(); });
      };
      if (typeof TELC.callGeminiTTS === 'function') TELC.callGeminiTTS(body, onTts);
      else onTts(null, 'TTS router unavailable');
    }
    function renderHybridAudioBar(pt, run, isReview) {
      if (!Array.isArray(pt.tracks) || !pt.tracks.length) return '';
      var exam = findExam(run.examId); hydrateAudioMeta(exam);
      var k = audKey(exam && exam.id, pt.id), m = aud.meta[k], extUrl = (TELC.state.mockAudioUrls || {})[k] || '';
      var used = Number((run.audioPlays || {})[pt.id]) || 0, maxP = Number(pt.maxPlays) || 1, strictLock = Boolean(run.strict && !isReview && !run.finished);
      var lockedPlay = strictLock && used >= maxP, canScrub = !strictLock && (Boolean(m) || Boolean(extUrl) || aud.bufKey === k);
      var srcBadge = m ? (m.src === 'official' ? '💿 Offizielles telc-Audio (' + m.name + ')' : '✨ Studio-KI-Stimmen (Offline WAV)') : (extUrl ? '🔗 Offizielle Audio-URL' : '🗣️ Browser-Stimme (Offizielle MP3 oder KI-Audio wählbar)');
      var cfgOpen = Boolean(aud.openCfg[pt.id]), busy = (aud.busy === k);
      return '<div class="sc !bg-slate-900 text-white space-y-2" data-me-aud-drop="' + esc(pt.id) + '">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="text-xs"><div class="flex flex-wrap items-center gap-1.5"><span class="font-extrabold text-amber-300">🎧 ' + (isReview ? 'Review-Player' : ('Hörtext (' + used + '/' + maxP + '×)')) + '</span><span class="tg bg-slate-800 text-indigo-200 border border-slate-700">' + esc(srcBadge) + '</span></div>' +
          '<div id="me-audio-status-' + esc(pt.id) + '" class="text-[11px] text-slate-300 mt-0.5">' + (strictLock ? 'Prüfungsmodus: Spulen gesperrt — Aufgaben zuerst lesen.' : 'Bereit • Offizielle MP3 anhängen oder KI-Stimmen nutzen.') + '</div></div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            (!m && !extUrl ? '<button type="button" data-act="me-gen-tts" data-pid="' + esc(pt.id) + '" class="ba !py-1 !px-2.5 !text-[11px]" ' + (busy ? 'disabled' : '') + '>' + (busy ? '⏳ Generiere Studio-Audio…' : '✨ KI-Studio-Audio') + '</button>' : '') +
            '<button type="button" data-act="me-play-audio" data-pid="' + esc(pt.id) + '" data-rev="' + (isReview ? '1' : '') + '" class="bp !py-1 !px-2.5" ' + (lockedPlay ? 'disabled style="opacity:.45"' : '') + '>▶ ' + (isReview ? 'Anhören' : 'Start') + '</button>' +
            '<button type="button" data-act="me-stop-audio" class="bg !bg-slate-800 !text-white !border-slate-700 !py-1 !px-2">⏹</button>' +
            '<button type="button" data-act="me-aud-cfg" data-pid="' + esc(pt.id) + '" class="bg !bg-slate-800 !text-slate-200 !border-slate-700 !py-1 !px-2 !text-[11px]" title="Offizielle MP3 oder KI-Stimmen verwalten">⚙️ Quelle</button></div></div>' +
        (canScrub ? '<div class="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800 text-[11px]"><button type="button" data-act="me-aud-skip" data-pid="' + esc(pt.id) + '" data-d="-10" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700">⏪ -10s</button><input id="me-aud-sc-' + esc(pt.id) + '" data-me-aud-scrub="' + esc(pt.id) + '" type="range" min="0" max="1000" value="0" class="flex-1 accent-amber-400" /><button type="button" data-act="me-aud-skip" data-pid="' + esc(pt.id) + '" data-d="10" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700">+10s ⏩</button><button type="button" data-act="me-aud-rate" class="px-2 py-0.5 rounded bg-slate-800 font-mono">' + aud.rate + '×</button><span id="me-aud-tm-' + esc(pt.id) + '" class="font-mono text-slate-300">00:00</span></div>' : '<div class="w-full bg-slate-800 h-1 rounded-full overflow-hidden"><div id="me-aud-pb-' + esc(pt.id) + '" class="bg-amber-400 h-full" style="width:0%"></div></div>') +
        (!cfgOpen ? '' : '<div class="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 space-y-2 text-xs"><div class="flex flex-wrap items-center justify-between gap-2"><label class="bp !bg-emerald-600 cursor-pointer !py-1 !px-2.5 !text-[11px]">💿 Offizielle telc-MP3/WAV wählen (Offline IndexedDB)<input type="file" accept="audio/*" data-me-aud-file="' + esc(pt.id) + '" class="hidden" /></label><button type="button" data-act="me-gen-tts" data-pid="' + esc(pt.id) + '" class="ba !py-1 !px-2.5 !text-[11px]">' + (busy ? '⏳ Generiere…' : '✨ KI-Dialogstimmen neu erzeugen') + '</button>' + ((m || extUrl) ? '<button type="button" data-act="me-del-aud" data-pid="' + esc(pt.id) + '" class="br !py-1 !px-2 !text-[11px]">🗑️ Quelle lösen</button>' : '') + '</div><div class="flex gap-1.5"><input id="me-aud-url-' + esc(pt.id) + '" type="text" value="' + esc(extUrl) + '" placeholder="Oder direkte MP3-URL (z. B. ./audio/b1_hv1.mp3) …" class="in !bg-slate-900 !text-white !border-slate-700 flex-1" /><button type="button" data-act="me-save-aud-url" data-pid="' + esc(pt.id) + '" class="bd !py-1 !px-2.5">URL speichern</button></div><div class="text-[11px] text-slate-400">Offizielle telc-Übungstest-Audios (telc.net) können per Datei oder Drag &amp; Drop hier lokal gespeichert werden (0 KB Cloud-Sync).</div></div>') +
      '</div>';
    }
    function buildReviewTranscripts(exam, run) {
      var out = []; (exam.blocks || []).forEach(function (b) { if (b.kind === 'listening') (b.parts || []).forEach(function (pt) {
        out.push('<div class="sc space-y-2 text-xs">' + renderHybridAudioBar(pt, run, true) + '<div class="font-extrabold text-indigo-900">🎧 Transkript &amp; Signalwörter: ' + esc(pt.title) + '</div>' + (pt.tracks || []).map(function (tr) { return '<div class="leading-relaxed"><strong>' + esc(tr.speaker) + ':</strong> ' + hiSig(tr.text) + '</div>'; }).join('') + '</div>');
      }); }); return out;
    }
    function saveUploadedAudioFile(pid, file) {
      var run = TELC.state.mockExamRun, exam = run && findExam(run.examId); if (!exam || !file) return;
      var k = audKey(exam.id, pid), r = new FileReader();
      r.onload = function (e) { idbAud('readwrite', function (st) { if (st) st.put({ buf:e.target.result, src:'official', name:file.name }, k); aud.meta[k] = { src:'official', name:file.name }; aud.bufKey = ''; TELC.showToast('💿 Offizielles Audio gespeichert', file.name + ' ist jetzt offline für diesen Teil verknüpft.', false); TELC.renderStudyStage(); }); };
      r.readAsArrayBuffer(file);
    }
    document.addEventListener('change', function (ev) {
      var t = ev.target; if (!t) return;
      if (t.hasAttribute('data-me-aud-file') && t.files && t.files[0]) saveUploadedAudioFile(t.getAttribute('data-me-aud-file'), t.files[0]);
      else if (t.hasAttribute('data-me-aud-scrub')) { var pid = t.getAttribute('data-me-aud-scrub'); if (aud.audioBuf && aud.pid === pid) startWebAudio(aud.bufKey, pid, null, (Number(t.value) / 1000) * aud.dur); }
    });
    document.addEventListener('dragover', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('[data-me-aud-drop]')) ev.preventDefault(); });
    document.addEventListener('drop', function (ev) { var z = ev.target && ev.target.closest ? ev.target.closest('[data-me-aud-drop]') : null; if (z && ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]) { ev.preventDefault(); saveUploadedAudioFile(z.getAttribute('data-me-aud-drop'), ev.dataTransfer.files[0]); } });

    /* __V222_RESTORED_EXAM_CORE__ */
    function startBlockClock(run, block) {
      if (!block) return;
      if (block.kind === 'oral' && Number(block.prepMinutes) > 0) {
        run.oralPhase = 'prep';
        run.remSec = Math.round(Number(block.prepMinutes) * 60);
        run.totalSec = run.remSec;
      } else {
        run.oralPhase = 'exam';
        run.remSec = Math.round((Number(block.minutes) || 20) * 60);
        run.totalSec = run.remSec;
      }
    }

    function countBlockMissing(block, run) {
      var miss = 0;
      if (!block || !run) return 0;
      if (block.kind === 'objective' || block.kind === 'listening') {
        (block.parts || []).forEach(function (pt) {
          (pt.items || []).forEach(function (it) {
            if (!String((run.answers || {})[it.id] || '').trim()) miss++;
          });
        });
      } else if (block.kind === 'writing') {
        (block.formFields || []).forEach(function (f) {
          if (!String((run.formAnswers || {})[f.id] || '').trim()) miss++;
        });
        if (!String(run.writeText || '').trim()) miss++;
      } else if (block.kind === 'oral') {
        if (run.languaEval && typeof run.languaEval.total === 'number') return 0;
        (block.parts || []).forEach(function (pt) {
          if (!String((run.oralTexts || {})[pt.id] || '').trim()) miss++;
        });
      }
      return miss;
    }

    function buildDeterministicReport(exam, run) {
      var secScores = {}, writtenPts = 0, oralPts = 0, corrs = [];
      (exam.blocks || []).forEach(function (blk) {
        if (run.scope !== 'full' && blk.id !== run.scope) return;
        var earned = 0;
        if (blk.kind === 'objective' || blk.kind === 'listening') {
          (blk.parts || []).forEach(function (pt) {
            var optMap = {};
            (pt.options || []).forEach(function (o) { optMap[o[0]] = o[1]; });
            (pt.items || []).forEach(function (it) {
              var u = String((run.answers || {})[it.id] || '').trim();
              var ok = (pt.type === 'fill' && Array.isArray(it.accepted))
                ? it.accepted.some(function (a) { return normAns(u) === normAns(a); })
                : (normAns(u) === normAns(it.ans));
              if (ok) earned += Number(pt.ptsEach) || 0;
              else {
                var ansDisp = optMap[it.ans] ? (it.ans + ' (' + optMap[it.ans] + ')') : it.ans;
                corrs.push({
                  category: it.cat || 'Grammar',
                  original: '#' + it.num + ': ' + (u || '(leer)'),
                  correctedTagged: '#' + it.num + ': {y:' + ansDisp + '}',
                  correctedPlain: '#' + it.num + ': ' + ansDisp,
                  quizPrompt: '[' + pt.title + ' #' + it.num + '] ' + (it.context || it.prompt),
                  quizAnswer: String(it.ans),
                  explanation: it.why || 'Prüfungsschlüssel beachten.'
                });
              }
            });
          });
          writtenPts += earned;
        } else if (blk.kind === 'writing') {
          var formPts = 0;
          (blk.formFields || []).forEach(function (f) {
            var fv = String((run.formAnswers || {})[f.id] || '').trim();
            var fOk = Array.isArray(f.accepted) ? f.accepted.some(function (a) { return normAns(fv) === normAns(a); }) : Boolean(fv);
            if (fOk) formPts += Number(f.pts) || 1;
            else corrs.push({ category:'Vocabulary', original:f.label + ': ' + (fv || '(leer)'), correctedTagged:f.label + ': {y:' + ((f.accepted && f.accepted[0]) || 'vollständig ausfüllen') + '}', correctedPlain:(f.accepted && f.accepted[0]) || '', quizPrompt:'Formularfeld ' + f.label + ' (' + (f.cue || '') + ')', quizAnswer:(f.accepted && f.accepted[0]) || '', explanation:'Formularangabe laut Aufgabenstellung prüfen.' });
          });
          var task = (blk.tasks || [])[run.writeTaskIdx || 0] || { minWords:80, leitpunkte:[], register:'Sie' };
          var txt = String(run.writeText || '').trim(), wc = txt ? txt.split(/\s+/).length : 0;
          var remMax = Math.max(0, (Number(blk.maxPts) || 45) - ((blk.formFields || []).length));
          if (!txt) earned = formPts;
          else {
            var ratio = Math.min(1, wc / Math.max(25, Number(task.minWords) || 80));
            var hasConn = /\b(weil|obwohl|deshalb|damit|falls|sodass|trotzdem|jedoch)\b/i.test(txt);
            var regBad = task.register === 'Sie' && /\b(dein|deine|dir|dich|du)\b/i.test(txt);
            var rawW = remMax * (0.58 * ratio + 0.24 + (hasConn ? 0.14 : 0) - (regBad ? 0.16 : 0));
            earned = formPts + Math.round(Math.max(0, Math.min(remMax, rawW)) * 2) / 2;
            if (regBad) corrs.push({ category:'Grammar', original:'du/dein im formellen Schreiben', correctedTagged:'Höfliche {y:Sie/Ihr}-Anrede verwenden', correctedPlain:'Sie/Ihr verwenden', quizPrompt:'Formelle Anrede im Brief an Unbekannte: ___ (du / Sie)', quizAnswer:'Sie', explanation:'Formelle/halbformelle Prüfungsbriefe verlangen konsequente Sie-Form.' });
          }
          writtenPts += earned;
        } else if (blk.kind === 'oral') {
          if (run.languaEval && typeof run.languaEval.total === 'number') {
            earned = run.languaEval.total;
          } else {
            (blk.parts || []).forEach(function (pt) {
              var sp = String((run.oralTexts || {})[pt.id] || '').trim(), swc = sp ? sp.split(/\s+/).length : 0;
              if (swc > 0) {
                var sRatio = Math.min(1, swc / 28);
                var sConn = /\b(meiner meinung|einerseits|andererseits|vorschlag|halten sie|weil|obwohl|könnten wir)\b/i.test(sp);
                earned += Math.round(Math.min(pt.maxPts, pt.maxPts * (0.62 * sRatio + 0.22 + (sConn ? 0.14 : 0))) * 2) / 2;
              }
            });
          }
          oralPts += earned;
        }
        secScores[blk.id] = { title:blk.title, earned:Math.round(earned * 10) / 10, max:blk.maxPts, kind:blk.kind };
      });

      var totalEarned = Math.round((writtenPts + oralPts) * 10) / 10;
      var wNeed = Math.round((exam.writtenMax || 225) * 0.6 * 10) / 10, oNeed = Math.round((exam.oralMax || 75) * 0.6 * 10) / 10;
      var passed = false, gradeBand = 'Nicht bestanden';
      if (exam.level === 'A2·B1') {
        var pctScaled = (totalEarned / (exam.totalPts || 240)) * 100;
        passed = pctScaled >= 45;
        gradeBand = pctScaled >= 65 ? 'Zertifikat B1 erreicht' : pctScaled >= 45 ? 'Zertifikat A2 erreicht' : 'Unter A2 (Nicht bestanden)';
      } else if (exam.dualHurdle) {
        var wOk = writtenPts >= wNeed, oOk = oralPts >= oNeed;
        passed = (run.scope === 'full') ? (wOk && oOk) : (totalEarned >= (secScores[run.scope] ? secScores[run.scope].max * 0.6 : 0));
        if (passed) {
          var p300 = (totalEarned / (exam.totalPts || 300)) * 300;
          gradeBand = p300 >= 270 ? 'Sehr gut (1)' : p300 >= 240 ? 'Gut (2)' : p300 >= 210 ? 'Befriedigend (3)' : 'Ausreichend (4)';
        } else if (run.scope === 'full') {
          gradeBand = (!wOk && !oOk) ? 'Nicht bestanden (Schriftlich & Mündlich < 60%)' : !wOk ? 'Nicht bestanden (Schriftliche 60%-Hürde verfehlt)' : 'Nicht bestanden (Mündliche 60%-Hürde verfehlt)';
        }
      } else {
        var effMax = run.scope === 'full' ? (exam.totalPts || 60) : ((secScores[run.scope] && secScores[run.scope].max) || 60);
        passed = totalEarned >= effMax * 0.6;
        gradeBand = passed ? 'Bestanden (≥ 60%)' : 'Nicht bestanden (< 60%)';
      }

      return {
        examId:exam.id, level:exam.level, examTitle:exam.title, scope:run.scope,
        date:new Date().toLocaleDateString('de-DE'),
        writtenPts:Math.round(writtenPts * 10) / 10, writtenMax:exam.writtenMax, writtenNeed:wNeed,
        oralPts:Math.round(oralPts * 10) / 10, oralMax:exam.oralMax, oralNeed:oNeed,
        totalPts:totalEarned, totalMax:run.scope === 'full' ? exam.totalPts : ((secScores[run.scope] && secScores[run.scope].max) || exam.totalPts),
        passed:passed, gradeBand:gradeBand, aiGraded:false,
        examinerNote:'Deterministische Auswertung der Lösungsbögen + Regelprüfung. Verbinden Sie Ihren Gemini-Key für die strenge Zwei-Prüfer-Rubrik.',
        sections:secScores, corrections:corrs
      };
    }

    function finalizeExam() {
      stopAudioAndMic();
      var run = TELC.state.mockExamRun; if (!run || run.finished) return;
      var exam = findExam(run.examId); if (!exam) return;
      run.finished = true; confirmSubmitArmed = false;
      var detReport = buildDeterministicReport(exam, run);
      var completeFinalize = function (finalReport) {
        var logged = TELC.logCorrections('Mock Exam: ' + exam.title, finalReport.corrections || []);
        finalReport.loggedCount = logged.length;
        delete finalReport.corrections; delete finalReport.extraHtml;
        run.report = finalReport;
        TELC.state.mockExamHistory = TELC.state.mockExamHistory || [];
        if (TELC.completeStudySessionAuto) TELC.completeStudySessionAuto('mockexams', 80); TELC.state.mockExamHistory.unshift(finalReport);
        if (TELC.state.mockExamHistory.length > 25) TELC.state.mockExamHistory.length = 25;
        TELC.saveState(true);
        TELC.showToast(finalReport.passed ? '🏆 Prüfung Bestanden!' : '📋 Ergebnisübersicht bereit', finalReport.gradeBand + ' • ' + finalReport.loggedCount + ' Fehler im Vault gespeichert.', false);
        TELC.renderStudyStage();
      };
      if (typeof TELC.mockExamHooks.gradeAttempt === 'function') {
        TELC.mockExamHooks.gradeAttempt(exam, run, detReport, completeFinalize);
      } else {
        completeFinalize(detReport);
      }
    }

    function advanceOrFinishBlock(autoExpired) {
      stopAudioAndMic(); confirmSubmitArmed = false;
      var run = TELC.state.mockExamRun; if (!run || run.finished) return;
      var exam = findExam(run.examId); if (!exam) return;
      var blocks = getActiveBlocks(exam, run), cur = blocks[run.blockIdx] || blocks[0];
      if (cur && cur.kind === 'oral' && run.oralPhase === 'prep') {
        run.oralPhase = 'exam';
        run.remSec = Math.round((Number(cur.minutes) || 15) * 60);
        run.totalSec = run.remSec;
        TELC.saveState();
        TELC.showToast('🎙️ Mündliche Prüfung startet', 'Vorbereitungszeit beendet — Sie haben jetzt ' + (cur.minutes || 15) + ' Minuten.', false);
        TELC.renderStudyStage();
        return;
      }
      if (cur) { run.lockedBlocks = run.lockedBlocks || {}; run.lockedBlocks[cur.id] = true; }
      if (run.blockIdx + 1 < blocks.length) {
        run.blockIdx++;
        startBlockClock(run, blocks[run.blockIdx]);
        TELC.saveState();
        TELC.showToast(autoExpired ? '⏰ Zeit abgelaufen — Nächster Teil' : '🔒 Teil abgegeben', 'Weiter mit: ' + blocks[run.blockIdx].title, false);
        TELC.renderStudyStage();
      } else {
        finalizeExam();
      }
    }

    var tickCounter = 0;
    setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      var run = TELC.state.mockExamRun;
      if (!run || run.finished || run.paused) return;
      run.remSec = Math.max(0, (Number(run.remSec) || 0) - 1);
      tickCounter++;
      if (tickCounter % 10 === 0) TELC.saveState();
      try {
        var ro = document.getElementById('me-timer-readout'), bar = document.getElementById('me-timer-bar');
        if (ro) ro.textContent = fmtClock(run.remSec);
        if (bar && run.totalSec > 0) bar.style.width = Math.min(100, Math.round(((run.totalSec - run.remSec) / run.totalSec) * 100)) + '%';
      } catch (e) {}
      if (run.remSec <= 0) advanceOrFinishBlock(true);
    }, 1000);

    /* __V222_LANGUA_ORAL__ */
    var oralUi = { rec:null, stream:null, chunks:[], memos:{}, recPid:'', showPrompt:false, pScope:'full', showRm:{}, impOpen:false, slot:'t1' };
    var ORAL_RM = [
      ['Ich lebe mit meiner Frau und unseren drei Söhnen in Deutschland.','Zurzeit bereite ich mich intensiv auf die telc-Prüfung vor, weil…','Und wie sieht Ihr Alltag aus? Was machen Sie beruflich oder in Ihrer Freizeit?'],
      ['In dem Beitrag geht es um die Frage, ob…','Aus meiner Erfahrung als Vater von drei Jungen sehe ich das so: …','Einerseits bietet das große Vorteile, andererseits muss man bedenken, dass…'],
      ['Hätten Sie Lust, das gemeinsam am Wochenende zu organisieren?','Was halten Sie davon, wenn ich mich um … kümmere?','Falls das Wetter schlecht ist, könnten wir stattdessen…']
    ];
    function snap05(v, mx) { return Math.max(0, Math.min(Number(mx) || 0, Math.round((Number(v) || 0) * 2) / 2)); }
    function stopMemoRec() {
      if (oralUi.rec && oralUi.rec.state === 'recording') { try { oralUi.rec.stop(); } catch (e) {} }
      if (oralUi.stream) { try { oralUi.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} oralUi.stream = null; }
      oralUi.rec = null; oralUi.recPid = '';
    }
    function toggleVoiceMemo(pid) {
      if (oralUi.recPid === pid) { stopMemoRec(); TELC.renderStudyStage(); return; }
      stopAudioAndMic(); stopMemoRec();
      if (!navigator.mediaDevices || !window.MediaRecorder) { TELC.showToast('Sprachnotiz Hinweis', 'Browser unterstützt keine lokale Audioaufnahme.', false); return; }
      navigator.mediaDevices.getUserMedia({ audio:true }).then(function (st) {
        oralUi.stream = st; oralUi.chunks = []; oralUi.recPid = pid;
        var mr = new window.MediaRecorder(st); oralUi.rec = mr;
        mr.ondataavailable = function (e) { if (e.data && e.data.size > 0) oralUi.chunks.push(e.data); };
        mr.onstop = function () {
          var blob = new Blob(oralUi.chunks, { type: mr.mimeType || 'audio/webm' }), rd = new FileReader();
          rd.onload = function (ev) { oralUi.memos[pid] = ev.target.result; aud.bufKey = ''; TELC.showToast('🎤 Sprachnotiz bereit', 'Klicken Sie auf „▶ Selbst-Check“, um Ihre Aufnahme anzuhören.', false); TELC.renderStudyStage(); };
          rd.readAsArrayBuffer(blob); stopMemoRec();
        };
        mr.start(); TELC.renderStudyStage();
      }).catch(function () { stopMemoRec(); TELC.showToast('Mikrofon gesperrt', 'Bitte Mikrofonzugriff im Browser erlauben.', false); });
    }
    /* __V229_MP5_MOCK_ORAL_LIVE__ */
    function mapMockLevelToOral(lvl) {
      var s = String(lvl || 'B1');
      if (s === 'A1') return 'A1';
      if (s === 'A2·B1' || s === 'A2-B1' || s === 'A2') return 'A2-B1';
      if (s === 'B2') return 'B2';
      if (s === 'C1') return 'C1';
      return 'B1';
    }
    function buildLanguaMockPrompt(exam, block, scope) {
      var pts = block.parts || [], chosen = scope === 'full' ? pts : pts.filter(function (p) { return p.id === scope; });
      if (!chosen.length) chosen = pts;
      var pName = (TELC.OralStudio && TELC.OralStudio.getPartner) ? TELC.OralStudio.getPartner().name : 'Lukas';
      var maxP = scope === 'full' ? block.maxPts : chosen[0].maxPts;
      var tasks = chosen.map(function (p, i) {
        return (i + 1) + ') ' + p.title + ' (' + p.maxPts + ' P.): ' + p.prompt +
          (p.quotes && p.quotes.length ? '\n   Impulse/Zitate: ' + p.quotes.join(' | ') : '') +
          (p.cues && p.cues.length ? '\n   Leitpunkte: ' + p.cues.join(' • ') : '') +
          (p.followUp ? '\n   Prüfer-Nachfrage: ' + p.followUp : '');
      }).join('\n\n');
      return '# ROLE & CORE OBJECTIVE\n' +
        'Du bist "' + pName + '", mein muttersprachlicher Gesprächspartner und offizieller telc-Prüfer für „' + exam.title + '“ (Allgemeine telc-Prüfung Niveau ' + exam.level + ', Max. ' + maxP + ' Punkte).\n' +
        'Mein Hintergrund: 42 Jahre alt, verheiratet, Vater von drei Söhnen (12J, 8J, 5M) in Bremen.\n\n' +
        '# PRÜFUNGSAUFGABEN\n' + tasks + '\n\n' +
        '# STRICT VOICE, CUTOFF-RECOVERY & SPOKEN AUTHENTICITY\n' +
        '1. Sprich während der Simulation AUSSCHLIESSLICH natürlich gesprochenes Alltagsdeutsch (' + exam.level + ', 2–4 kurze Sätze pro Turn, keine Aufzählungszeichen/Markdown/Emojis, Zahlen als Wörter). Nutze natürliche Partikeln (halt, eigentlich, doch, mal) und gesprochenes Perfekt.\n' +
        '2. CUTOFF-RECOVERY: Falls mein Satz mitten im Gedanken oder nach Konnektoren/Präpositionen (weil, dass, obwohl, mit…) abbricht, übernimm NICHT das Wort, sondern sag kurz „Ja, sprich ruhig weiter — was wolltest du noch sagen?“\n' +
        '3. Widersprich in Teil 2 freundlich-konstruktiv und bringe in Teil 3 mindestens EIN realistisches Hindernis ein (Termin, Regenplan, Budget, Kindertransport), damit wir aktiv einen Kompromiss aushandeln.\n' +
        '4. PHASE 3 BEWERTUNG: Sobald ich „Stopp, Feedback bitte“ oder „Prüfung beenden und bewerten“ sage, gib mir:\n' +
        '   - 4–5 natürliche gesprochene Redemittel-Upgrades meiner Sätze,\n' +
        '   - Top 2 kritische Grammatik-Korrekturen (Falsch -> Richtig),\n' +
        '   - Offizielle telc-4-Kriterien-Punktewertung (aus ' + maxP + ' P., Bestehensgrenze 60%).';
    }

    function gradeLanguaTranscript(exam, block, run) {
      var raw = String(run.languaRaw || '').trim();
      if (!raw) { TELC.showToast('Transkript fehlt', 'Bitte fügen Sie zuerst Ihr Langua-Transkript oder Feedback ein.', false); return; }
      var pts = block.parts || [], curIdx = Math.min(pts.length - 1, Number(run.oralStageIdx) || 0);
      run.oralTexts = run.oralTexts || {};
      if (oralUi.pScope === 'full') { pts.forEach(function (p, i) { if (!String(run.oralTexts[p.id] || '').trim()) run.oralTexts[p.id] = i === 0 ? raw : '[Im Langua-Vollprüfungs-Transkript (Teil 1) enthalten]'; }); }
      else if (pts[curIdx]) { run.oralTexts[pts[curIdx].id] = raw; }
      var oMax = Number(block.maxPts) || 75, qMax = oMax / 4;
      var applyEval = function (evObj, corrs, isAi) {
        run.languaEval = evObj; var logged = TELC.logCorrections('Langua Oral: ' + exam.title, corrs || []);
        TELC.state.mockScores = TELC.state.mockScores || {}; var sl = oralUi.slot || 't1';
        TELC.state.mockScores[sl] = TELC.state.mockScores[sl] || { lesen:'', sb:'', hoeren:'', brief:'', oral:'', notes:'' };
        TELC.state.mockScores[sl].oral = evObj.total + '/' + oMax;
        TELC.saveState(true); TELC.renderStudyStage();
        TELC.showToast((isAi ? '✨ Langua KI-Bewertung: ' : '📘 Offline-Wertung: ') + evObj.total + '/' + oMax + ' P.', 'In Roadmap (' + sl.toUpperCase() + ') gespeichert • ' + logged.length + ' Fehler im Vault.', false);
      };
      var sys = 'Strenger telc-Prüfer (' + exam.level + '). Werte das eingefügte Langua-Gesprächstranskript/Feedback nach den 4 telc-Kriterien aus (je Kriterium c1..c4 max ' + qMax + ' P. in 0.5-Schritten, Summe max ' + oMax + ' P.). Antworte NUR mit JSON: {"c1":number,"c2":number,"c3":number,"c4":number,"note":"2 Sätze Prüfer-Feedback","upgradeTagged":"Musterformulierung mit {m:..}{f:..}{n:..}{p:..}{y:..}","corrections":[{"category":"Word Order|Cases|Conjugation|Prepositions|Vocabulary|Articles","original":"gesprochener Fehler des Kandidaten","correctedTagged":"5-Farben-Korrektur","correctedPlain":"Korrektur","quizPrompt":"Lückensatz mit ___","quizAnswer":"Lösung","explanation":"kurze Regel"}]}';
      TELC.callAI({ taskId:'me-langua-eval', expectJson:true, temp:0.2, maxTokens:2200, system:sys, prompt:'Aufgaben: ' + pts.map(function (p) { return p.title + ': ' + p.prompt; }).join(' | ') + '\n\nLangua-Transkript/Feedback:\n' + raw }, function (js, err) {
        if (err || !js || typeof js !== 'object') {
          var wc = raw.split(/\s+/).length, est = snap05(oMax * Math.min(0.82, 0.35 + wc / 260), oMax), q = snap05(est / 4, qMax);
          applyEval({ c1:q, c2:q, c3:q, c4:snap05(est - 3 * q, qMax), total:est, max:oMax, note:'Offline-Schätzung anhand Transkriptumfang (Gemini-Key für exakte Fehlerextraktion verbinden).', upgradeTagged:'' }, [], false); return;
        }
        var c1 = snap05(js.c1, qMax), c2 = snap05(js.c2, qMax), c3 = snap05(js.c3, qMax), c4 = snap05(js.c4, qMax);
        applyEval({ c1:c1, c2:c2, c3:c3, c4:c4, total:snap05(c1 + c2 + c3 + c4, oMax), max:oMax, note:js.note || '', upgradeTagged:js.upgradeTagged || '' }, js.corrections, true);
      });
    }
    function renderOralExamStage(exam, block, run) {
      var pts = block.parts || [], sIdx = Math.max(0, Math.min(pts.length - 1, Number(run.oralStageIdx) || 0)), pt = pts[sIdx] || pts[0];
      var pTxt = buildLanguaMockPrompt(exam, block, oralUi.pScope === 'part' ? pt.id : 'full');
      var rmList = ORAL_RM[Math.min(2, sIdx)] || ORAL_RM[0], showFu = (run.oralShowFollowUp || {})[pt.id], hasMemo = Boolean(oralUi.memos[pt.id]), isRec = (oralUi.recPid === pt.id), ev = run.languaEval;
      var stepper = '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200"><div class="flex flex-wrap gap-1.5">' + pts.map(function (p, i) {
        var done = Boolean(String((run.oralTexts || {})[p.id] || '').trim()), on = (i === sIdx);
        return '<button type="button" data-act="me-oral-step" data-i="' + i + '" class="px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ' + (on ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : done ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-white text-slate-700 border-slate-200') + '">' + (done ? '✓ ' : (i + 1) + '. ') + esc(p.title.split(':')[0]) + ' (' + p.maxPts + 'P)</button>';
      }).join('') + '</div><div class="flex gap-1">' + (sIdx > 0 ? '<button type="button" data-act="me-oral-step" data-i="' + (sIdx - 1) + '" class="bg !py-1 !px-2">← Zurück</button>' : '') + (sIdx + 1 < pts.length ? '<button type="button" data-act="me-oral-step" data-i="' + (sIdx + 1) + '" class="bd !py-1 !px-2.5">Nächster Teil →</button>' : '') + '</div></div>';
      var languaBox = '<div class="sc !bg-gradient-to-r from-indigo-950 to-slate-900 text-white space-y-2.5"><div class="flex flex-wrap items-center justify-between gap-2"><div><span class="tg bg-amber-400 text-slate-950">🗣️ LANGUA APP SPEAKING BRIDGE</span><div class="text-xs font-extrabold mt-1">Echtes Prüfungsgespräch in Langua führen &amp; Transkript hier auswerten</div></div><div class="flex flex-wrap gap-1.5">' +
        '<button type="button" data-act="me-langua-copy" data-sc="full" class="ba !py-1 !px-2.5 !text-[11px]">📋 Prompt: Ganze Prüfung (' + block.maxPts + 'P)</button>' +
        '<button type="button" data-act="me-langua-copy" data-sc="part" class="bp !py-1 !px-2.5 !text-[11px]">📋 Nur ' + esc(pt.title.split(':')[0]) + '</button>' +
        '<button type="button" data-act="me-langua-prev" class="bg !bg-slate-800 !text-slate-100 !border-slate-700 !py-1 !px-2 !text-[11px]">' + (oralUi.showPrompt ? '▲ Prompt' : '👁️ Anleitung') + '</button>' +
        '<button type="button" data-act="me-langua-imp-tog" class="bg !bg-emerald-700 !text-white !border-emerald-500 !py-1 !px-2.5 !text-[11px]">📥 Transkript &amp; Score</button></div></div>' +
        (!oralUi.showPrompt ? '' : '<div class="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 space-y-1.5 text-[11px]"><div class="font-bold text-amber-300">So nutzen Sie den Prompt in Langua (30 Sek.):</div><div>1. Öffnen Sie <strong>Langua → Communicate → Roleplay / Custom Prompt</strong> und fügen Sie den kopierten Text ein. 2. Sprechen Sie frei auf Deutsch. 3. Sagen Sie am Ende <strong>„Prüfung beenden und bewerten“</strong> und kopieren Sie Languas Transkript/Feedback unten hinein.</div><pre class="whitespace-pre-wrap bg-slate-950 p-2 rounded-lg text-[10px] text-slate-200 max-h-40 overflow-y-auto">' + esc(pTxt) + '</pre></div>') +
        (!(oralUi.impOpen || ev) ? '' : '<div class="p-2.5 rounded-xl bg-slate-800/95 border border-emerald-500/40 space-y-2 text-xs"><div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-emerald-300">📥 Langua-Transkript oder Feedback einfügen</span><div class="flex items-center gap-1.5"><span class="text-[11px] text-slate-300">Roadmap-Slot:</span><select data-me-langua-slot="1" class="sl !bg-slate-900 !text-white !border-slate-700 !py-0.5 !px-2 !text-[11px]">' + [['t1','Test 1'],['t2','Test 2'],['t3','Test 3']].map(function (s) { return '<option value="' + s[0] + '" ' + (oralUi.slot === s[0] ? 'selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select><button type="button" data-act="me-langua-grade" class="bp !bg-emerald-600 !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('me-langua-eval') ? '⏳ Bewerte…' : '✨ Bewerten &amp; Vault-Sync') + '</button></div></div><textarea id="me-langua-ta" rows="3" placeholder="Fügen Sie hier das Gesprächstranskript oder die Bewertung aus Langua ein…" class="ta !bg-slate-950 !text-slate-100 !border-slate-700">' + esc(run.languaRaw || '') + '</textarea>' + (ev ? '<div class="p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-2 text-[11px]"><div><strong class="text-emerald-300">✓ Mündliches Ergebnis: ' + ev.total + ' / ' + ev.max + ' P.</strong> <span class="text-slate-300">(C1: ' + ev.c1 + ' • C2: ' + ev.c2 + ' • C3: ' + ev.c3 + ' • C4: ' + ev.c4 + ')</span><div class="text-slate-200 mt-0.5">' + esc(ev.note) + '</div></div></div>' : '') + '</div>') + '</div>';
      var OS = TELC.OralStudio, st = TELC.state, pObj = OS ? OS.getPartner() : { name:'Lukas', icon:'👨', voice:'Charon' };
      var liveOpen = Boolean(oralUi.liveOpen), sess = st.oralLiveSession;
      var activeForThisPart = Boolean(sess && sess.mockExamId === exam.id && sess.mockPartId === pt.id);
      var turns = activeForThisPart ? (sess.turns || []) : [];
      var mCat = sIdx === 0 ? 'teil1' : (sIdx === 1 ? 'teil2' : 'teil3'), mLvl = mapMockLevelToOral(exam.level);
      var hints = (activeForThisPart && Array.isArray(sess.hints) && sess.hints.length) ? sess.hints : (OS ? OS.defaultHintsFor(mLvl, mCat, { rm:rmList }) : []);
      var liveBox = !OS ? '' :
        '<div class="sc !border-indigo-300 !bg-indigo-50/40 space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-indigo-600 text-white">🗣️ IN-APP LIVE PARTNER (' + esc(pObj.name.toUpperCase()) + ')</span>' +
              '<span class="text-xs font-extrabold text-slate-900">Direkt hier mit ' + esc(pObj.name) + ' sprechen (oder oben parallel Langua nutzen)</span></div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              (OS && OS.PARTNERS ? '<select data-oral-partner-sel="1" class="sl !py-0.5 !px-2 !text-[11px]">' +
                Object.keys(OS.PARTNERS).map(function (pk) { var po = OS.PARTNERS[pk]; return '<option value="' + esc(pk) + '" ' + (pObj.id === pk ? 'selected' : '') + '>' + po.icon + ' ' + esc(po.name) + '</option>'; }).join('') +
              '</select>' : '') +
              '<button type="button" data-act="oral-tog-guided" class="' + (st.oralGuidedPrompts ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (st.oralGuidedPrompts ? '💡 Guided Prompts: ON' : '💡 Prompts: OFF') + '</button>' +
              '<button type="button" data-act="me-live-tog" class="' + (liveOpen ? 'bd' : 'bp') + ' !py-1 !px-2.5 !text-[11px]">' + (liveOpen ? '▲ Ausblenden' : ('▶️ Live mit ' + esc(pObj.name) + ' üben')) + '</button></div></div>' +
          (!liveOpen ? '' : '<div class="space-y-2 pt-1 border-t border-indigo-200/70 text-xs">' +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<button type="button" data-act="me-live-start" data-sidx="' + sIdx + '" class="bp !py-1 !px-3">' + (TELC.isBusy('oral-turn-ai') && !turns.length ? '⏳ Startet…' : (turns.length ? ('🔄 ' + esc(pt.title.split(':')[0]) + ' neu starten') : ('▶️ ' + esc(pt.title.split(':')[0]) + ' mit ' + esc(pObj.name) + ' starten'))) + '</button>' +
              '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="oral-tog-ear" class="bg !py-1 !px-2 !text-[11px]">' + (st.oralEarMode ? '🙈 Blur: AN' : '👁️ Text sichtbar') + '</button>' +
              '<button type="button" data-act="oral-phase3-run" class="ba !py-1 !px-2.5 !text-[11px]"' + (!turns.length ? ' disabled style="opacity:.5"' : '') + '>' + (TELC.isBusy('oral-phase3-ai') ? '⏳ Bewerte…' : '🏁 Phase-3 Score &amp; Vault') + '</button></div></div>' +
            '<div class="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1.5 max-h-60 overflow-y-auto">' +
              (turns.length ? turns.map(function (t, ti) {
                var isU = (t.role === 'user'), bl = (!isU && st.oralEarMode && !OS.ui.revTurns[ti]);
                return '<div class="flex flex-col ' + (isU ? 'items-end' : 'items-start') + '"><div class="max-w-[92%] rounded-xl px-2.5 py-1.5 ' + (isU ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-900') + '"><div class="flex items-center justify-between gap-2 text-[10px] font-extrabold opacity-80"><span>' + (isU ? '🗣️ Du' : (pObj.icon + ' ' + esc(t.speaker))) + '</span>' + (!isU && TELC.ttsBtn ? TELC.ttsBtn(t.text, '', '!py-0 !px-1.5 !text-[10px]', pObj.voice) : '') + '</div><div ' + (bl ? 'data-act="oral-rev-turn" data-ti="' + ti + '"' : '') + ' class="' + (bl ? 'oral-ear-blur' : '') + '">' + esc(t.text) + '</div></div></div>';
              }).join('') : '<div class="text-slate-400 text-center py-3">Klicken Sie auf „▶️ Starten“, um ' + esc(pt.title.split(':')[0]) + ' live auf Deutsch durchzusprechen (Antworten fließen automatisch in Ihr Prüfungsprotokoll unten).</div>') +
            '</div>' +
            (st.oralGuidedPrompts ? '<div class="space-y-1">' + hints.map(function (h) {
              return '<div class="flex items-center justify-between gap-1.5 bg-amber-50/90 border border-amber-200 rounded-lg px-2 py-1"><button type="button" data-act="oral-use-hint" data-de="' + esc(h.de) + '" class="text-left flex-1 font-semibold text-amber-950">+ „' + esc(h.de) + '“ <span class="text-[10px] text-slate-500">(' + esc(h.en || '') + ')</span></button>' + (TELC.ttsBtn ? TELC.ttsBtn(h.de, '', '!py-0 !px-1.5 !text-[10px]', pObj.voice) : '') + '</div>';
            }).join('') + '</div>' : '') +
            '<div class="flex flex-wrap items-center gap-1.5"><button type="button" data-act="oral-live-mic" class="' + (OS.ui.micOn ? 'br' : 'bd') + ' !py-1 !px-2.5">' + (OS.ui.micOn ? '⏹ Stop' : '🎙️ Sprechen') + '</button>' +
              '<button type="button" data-act="oral-tog-handsfree" class="' + (st.oralHandsFree ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2 !text-[11px]">' + (st.oralHandsFree ? '⚡ Auto-Send: AN' : '⚡ Auto-Send: AUS') + '</button>' +
              '<input id="oral-live-in" type="text" value="' + esc((OS.ui.draft + (OS.ui.interim || '')).trimStart()) + '" placeholder="Sprechen oder Antwort tippen (Enter)…" class="in flex-1" />' +
              '<button type="button" data-act="oral-live-send" class="bp !py-1 !px-3">📤 Senden</button></div>' +
          '</div>') + '</div>';

      return '<div class="me-booklet space-y-3">' + (run.oralPrepNotes ? '<div class="sc !bg-amber-50/70 !border-amber-200 text-xs"><div class="font-extrabold text-amber-950">📌 Ihr Notizzettel aus der Vorbereitung:</div><div class="whitespace-pre-wrap mt-1">' + esc(run.oralPrepNotes) + '</div></div>' : '') + languaBox + liveBox + stepper +
        '<div class="sc space-y-2.5 text-xs"><div class="flex flex-wrap justify-between items-center gap-2"><span class="text-sm font-extrabold text-indigo-950">' + esc(pt.title) + ' (' + pt.maxPts + ' Punkte)</span><div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-act="me-memo-rec" data-pid="' + esc(pt.id) + '" class="' + (isRec ? 'br' : 'bg') + ' !py-1 !px-2.5">' + (isRec ? '⏹ Aufnahme stoppen' : '🎤 Sprachnotiz') + '</button>' +
          (hasMemo ? '<button type="button" data-act="me-memo-play" data-pid="' + esc(pt.id) + '" class="ba !py-1 !px-2.5">▶ Selbst-Check</button>' : '') +
          '<button type="button" data-act="me-oral-mic" data-pid="' + esc(pt.id) + '" class="bd !py-1 !px-2.5">🎙️ Diktat</button>' +
          '<button type="button" data-act="me-oral-rm-tog" data-pid="' + esc(pt.id) + '" class="bg !py-1 !px-2">💡 Redemittel</button>' +
          (pt.followUp ? '<button type="button" data-act="me-oral-fu" data-pid="' + esc(pt.id) + '" class="bg !py-1 !px-2">💬 Prüfer-Impuls</button>' : '') + '</div></div>' +
        '<p class="text-slate-800 font-medium leading-relaxed">' + esc(pt.prompt) + '</p>' +
        (pt.quotes && pt.quotes.length ? '<div class="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1 italic">' + pt.quotes.map(function (q) { return '<div>' + esc(q) + '</div>'; }).join('') + '</div>' : '') +
        (pt.cues && pt.cues.length ? '<div class="flex flex-wrap gap-1.5">' + pt.cues.map(function (c) { return '<span class="tg bg-slate-100 text-slate-800 border border-slate-200">• ' + esc(c) + '</span>'; }).join('') + '</div>' : '') +
        (showFu && pt.followUp ? '<div class="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 font-semibold text-indigo-950">🧐 Prüfer-Nachfrage: ' + esc(pt.followUp) + '</div>' : '') +
        (!oralUi.showRm[pt.id] ? '' : '<div class="space-y-1 pt-1">' + rmList.map(function (r) { return '<button type="button" data-act="me-oral-rm-ins" data-pid="' + esc(pt.id) + '" data-rm="' + esc(r) + '" class="w-full text-left p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-950">+ „' + esc(r) + '“</button>'; }).join('') + '</div>') +
        '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
        '<textarea id="me-oral-ta-' + esc(pt.id) + '" data-me-oral="' + esc(pt.id) + '" rows="5" placeholder="Sprechen Sie in Langua (oben) oder per Diktat-Mikrofon / Notizen für ' + esc(pt.title.split(':')[0]) + '…" class="ta">' + esc((run.oralTexts || {})[pt.id] || '') + '</textarea></div></div>';
    }

    function toggleOralMic(partId) {
      var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) {
        TELC.showToast('Mikrofon-Diktat nicht verfügbar', 'Bitte tippen Sie Ihre gesprochenen Sätze direkt in das Protokollfeld.', false);
        return;
      }
      if (activeSpeechRec) { stopAudioAndMic(); TELC.renderStudyStage(); return; }
      try {
        var rec = new Rec();
        rec.lang = 'de-DE'; rec.continuous = true; rec.interimResults = false;
        activeSpeechRec = rec;
        rec.onresult = function (ev) {
          var run = TELC.state.mockExamRun; if (!run) return;
          var chunk = '';
          for (var i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) chunk += ev.results[i][0].transcript + ' ';
          }
          if (chunk.trim()) {
            run.oralTexts = run.oralTexts || {};
            run.oralTexts[partId] = ((run.oralTexts[partId] || '').trim() + ' ' + chunk.trim()).trim();
            TELC.saveState();
            var ta = document.getElementById('me-oral-ta-' + partId);
            if (ta) ta.value = run.oralTexts[partId];
          }
        };
        rec.onend = function () { activeSpeechRec = null; };
        rec.start();
        TELC.showToast('🎙️ Mikrofon aktiv (de-DE)', 'Sprechen Sie jetzt auf Deutsch — Ihr Text wird ins Prüfungsprotokoll übertragen.', false);
      } catch (e) { activeSpeechRec = null; }
    }

    function renderBookletPart(pt, run) {
      var ans = run.answers || {};
      var head = '<div class="space-y-2 pb-3 border-b border-slate-200">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><h4 class="text-sm font-extrabold text-slate-900">' + esc(pt.title) + '</h4>' +
        '<span class="tg bg-slate-100 text-slate-700">' + pt.ptsEach + ' P. pro Aufgabe</span></div>' +
        '<p class="text-xs text-slate-600 italic">' + esc(pt.instructions) + '</p></div>';

      var audioBar = renderHybridAudioBar(pt, run, false);

      if (pt.type === 'tf') {
        var passTf = pt.passage ? '<div class="sc space-y-1">' + (pt.passageTitle ? '<div class="text-xs font-extrabold text-indigo-900">' + esc(pt.passageTitle) + '</div>' : '') + '<div class="text-xs leading-relaxed whitespace-pre-wrap">' + esc(pt.passage) + '</div></div>' : '';
        var tfRows = (pt.items || []).map(function (it) {
          var cur = ans[it.id] || '';
          return '<div class="sc flex items-center justify-between gap-3 text-xs"><div class="font-semibold"><span class="font-mono font-extrabold text-indigo-700 mr-1.5">' + it.num + '.</span>' + esc(it.prompt) + '</div>' +
            '<div class="flex gap-1.5 shrink-0">' +
              '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="+" class="me-bub ' + (cur === '+' ? 'is-on' : '') + '">+ Richtig</button>' +
              '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="-" class="me-bub ' + (cur === '-' ? 'is-on' : '') + '">– Falsch</button></div></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + passTf + '<div class="space-y-2">' + tfRows + '</div></div>';
      }

      if (pt.type === 'matching' || pt.type === 'wordbank') {
        var usedVals = {};
        (pt.items || []).forEach(function (it) { if (ans[it.id] && ans[it.id] !== 'x') usedVals[ans[it.id]] = true; });
        var optPool = '<div class="sc grid grid-cols-1 ' + (pt.type === 'wordbank' ? 'sm:grid-cols-3' : 'sm:grid-cols-2') + ' gap-1.5 text-xs">' +
          (pt.options || []).map(function (o) {
            var struck = usedVals[o[0]] ? 'line-through opacity-55' : '';
            return '<div class="' + struck + '"><span class="font-mono font-extrabold text-indigo-700 mr-1">' + esc(o[0]) + ')</span>' + esc(o[1]) + '</div>';
          }).join('') + '</div>';
        var passageHtml = pt.passage ? '<div class="sc text-xs leading-relaxed whitespace-pre-wrap font-medium">' + esc(pt.passage) + '</div>' : '';
        var mRows = (pt.items || []).map(function (it) {
          var cur = ans[it.id] || '';
          return '<div class="sc flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">' +
            '<div><span class="font-mono font-extrabold text-indigo-700 mr-1.5">[' + it.num + ']</span>' + esc(it.prompt || it.context || '') + '</div>' +
            '<select data-me-sel="' + esc(it.id) + '" class="sl !w-28 shrink-0 font-mono"><option value="">— Wahl —</option>' +
              (pt.options || []).map(function (o) { return '<option value="' + esc(o[0]) + '" ' + (cur === o[0] ? 'selected' : '') + '>' + esc(o[0]) + '</option>'; }).join('') +
            '</select></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + passageHtml + optPool + '<div class="space-y-2">' + mRows + '</div></div>';
      }

      if (pt.type === 'mcq' || pt.type === 'cloze_mcq') {
        var pass = pt.passage ? '<div class="sc space-y-1"><div class="text-xs font-extrabold text-indigo-900">' + esc(pt.passageTitle || 'Lesetext') + '</div><div class="text-xs leading-relaxed whitespace-pre-wrap">' + esc(pt.passage) + '</div></div>' : '';
        var qRows = (pt.items || []).map(function (it) {
          var cur = ans[it.id] || '';
          return '<div class="sc space-y-2 text-xs"><div class="font-extrabold"><span class="font-mono text-indigo-700 mr-1.5">' + it.num + '.</span>' + esc(it.prompt || it.context || '') + '</div>' +
            '<div class="flex flex-col gap-1.5">' + (it.opts || []).map(function (o) {
              var on = cur === o[0];
              return '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="' + esc(o[0]) + '" class="text-left p-2 rounded-xl border transition flex items-center gap-2 ' + (on ? 'border-indigo-600 bg-indigo-50/80 font-extrabold text-indigo-950' : 'border-slate-200 bg-white') + '">' +
                '<span class="me-bub ' + (on ? 'is-on' : '') + '">' + esc(o[0]) + '</span><span>' + esc(o[1]) + '</span></button>';
            }).join('') + '</div></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + pass + '<div class="space-y-2">' + qRows + '</div></div>';
      }

      if (pt.type === 'fill') {
        var fRows = (pt.items || []).map(function (it) {
          return '<div class="sc space-y-1 text-xs"><div class="font-bold"><span class="font-mono text-indigo-700 mr-1">' + it.num + '.</span>' + esc(it.prompt) + '</div>' +
            '<input type="text" data-me-fill="' + esc(it.id) + '" value="' + esc(ans[it.id] || '') + '" placeholder="Notiz eintragen..." class="in" /></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + fRows + '</div>';
      }
      return '';
    }

    function renderAnswerSheet(block, run) {
      var miss = countBlockMissing(block, run);
      var rows = '';
      if (block.kind === 'objective' || block.kind === 'listening') {
        rows = (block.parts || []).map(function (pt) {
          return '<div class="space-y-1"><div class="text-[10px] font-extrabold uppercase text-amber-900">' + esc(pt.title.split(' (')[0]) + '</div>' +
            '<div class="grid grid-cols-2 gap-1">' + (pt.items || []).map(function (it) {
              var cur = (run.answers || {})[it.id] || '';
              if (pt.type === 'mcq' || pt.type === 'cloze_mcq') {
                return '<div class="flex items-center justify-between bg-white/80 border border-amber-200 rounded-lg px-1.5 py-1 text-[11px]"><span class="font-mono font-extrabold">' + it.num + '</span><div class="flex gap-1">' +
                  (it.opts ? it.opts.map(function (o) { return o[0]; }) : ['a','b','c']).map(function (k) { return '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="' + k + '" class="me-bub !min-w-[22px] !h-[22px] !px-1 !text-[10px] ' + (cur === k ? 'is-on' : '') + '">' + k + '</button>'; }).join('') + '</div></div>';
              }
              if (pt.type === 'tf') {
                return '<div class="flex items-center justify-between bg-white/80 border border-amber-200 rounded-lg px-1.5 py-1 text-[11px]"><span class="font-mono font-extrabold">' + it.num + '</span><div class="flex gap-1">' +
                  ['+','-'].map(function (k) { return '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="' + k + '" class="me-bub !min-w-[24px] !h-[22px] !px-1 !text-[10px] ' + (cur === k ? 'is-on' : '') + '">' + k + '</button>'; }).join('') + '</div></div>';
              }
              return '<div class="flex items-center justify-between bg-white/80 border border-amber-200 rounded-lg px-2 py-1 text-[11px]"><span class="font-mono font-extrabold">' + it.num + '</span><span class="font-mono font-extrabold ' + (cur ? 'text-indigo-700' : 'text-rose-500') + '">' + esc(cur || '—') + '</span></div>';
            }).join('') + '</div></div>';
        }).join('');
      } else if (block.kind === 'writing') {
        var wc = String(run.writeText || '').trim() ? String(run.writeText || '').trim().split(/\s+/).length : 0;
        rows = '<div class="text-xs space-y-1.5"><div class="font-bold">Schreibbogen-Status: <span class="font-mono text-indigo-700">' + wc + ' Wörter</span></div>' +
          ((block.tasks || []).length > 1 ? '<div class="text-[11px]">Gewählte Aufgabe: <strong>Aufgabe ' + ((run.writeTaskIdx || 0) + 1) + '</strong></div>' : '') + '</div>';
      } else {
        rows = '<div class="text-xs">Phase: <strong>' + (run.oralPhase === 'prep' ? 'Vorbereitungsraum (20 Min.)' : 'Prüfungsgespräch (15 Min.)') + '</strong></div>';
      }

      var submitLbl = (block.kind === 'oral' && run.oralPhase === 'prep') ? '▶ Vorbereitung beenden & Prüfung starten' : '🔒 Teil abgeben & weiter';
      return '<aside id="me-answer-sheet-box" class="me-sheet me-sheet-sticky space-y-3">' +
        '<div class="flex items-center justify-between border-b border-amber-300 pb-2"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-900">Antwortbogen • Markierungsfeld</div>' +
        '<div class="text-xs font-extrabold text-slate-900">' + esc(block.title) + '</div></div>' +
        '<span class="tg ' + (miss ? 'bg-amber-200 text-amber-950' : 'bg-emerald-200 text-emerald-950') + '">' + (miss ? (miss + ' offen') : '✓ Vollständig') + '</span></div>' +
        '<div class="space-y-2.5 max-h-[52vh] overflow-y-auto pr-1">' + rows + '</div>' +
        (confirmSubmitArmed && miss > 0
          ? '<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-300 space-y-2 text-xs"><div class="font-extrabold text-rose-900">Noch ' + miss + ' unmarkierte Aufgabe(n)! Trotzdem verbindlich abgeben?</div><div class="flex gap-1.5"><button type="button" data-act="me-submit-confirm" class="br flex-1">Ja, jetzt abgeben</button><button type="button" data-act="me-submit-cancel" class="bg">Zurück</button></div></div>'
          : '<button type="button" data-act="me-submit-block" class="bp w-full !py-2.5">' + submitLbl + '</button>') +
      '</aside>';
    }

    function renderActiveExam(exam, run) {
      var blocks = getActiveBlocks(exam, run);
      var block = blocks[run.blockIdx] || blocks[0];
      var pct = run.totalSec > 0 ? Math.min(100, Math.round(((run.totalSec - run.remSec) / run.totalSec) * 100)) : 0;

      var timerBar = '<div class="bg-slate-900 text-white rounded-2xl p-3.5 border border-indigo-500/50 shadow-md space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div><div class="flex items-center gap-1.5"><span class="tg bg-amber-400 text-slate-950">' + esc(exam.level) + '</span>' +
          '<span class="text-xs font-extrabold">' + esc(exam.title) + '</span>' +
          '<span class="tg ' + (run.strict ? 'bg-rose-500/30 text-rose-200 border border-rose-400/40' : 'bg-emerald-500/20 text-emerald-200') + '">' + (run.strict ? '🔒 Strenger Prüfungsmodus' : '🌿 Übungsmodus') + '</span></div>' +
          '<div class="text-[11px] text-indigo-200 mt-0.5">Abschnitt ' + (run.blockIdx + 1) + '/' + blocks.length + ': ' + esc(block.title) + (block.kind === 'oral' ? (' (' + (run.oralPhase === 'prep' ? 'Vorbereitung' : 'Prüfung') + ')') : '') + '</div></div>' +
          '<div class="flex items-center gap-1.5"><span id="me-timer-readout" class="font-mono text-xl sm:text-2xl font-extrabold text-amber-300">' + fmtClock(run.remSec) + '</span>' +
            '<button type="button" data-act="v235-me-jump-sheet" class="v235-phone-only ba !py-1 !px-2 !text-[11px]" title="Jump to Answer Sheet">📋 Sheet</button>' +
            (!run.strict ? '<button type="button" data-act="me-pause" class="bg !bg-slate-800 !text-white !border-slate-700 !py-1 !px-2">' + (run.paused ? '▶' : '⏸') + '</button>' : '') +
            '<button type="button" data-act="me-abort" class="br !py-1 !px-2">✕</button></div></div>' +
        '<div class="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden"><div id="me-timer-bar" class="bg-amber-400 h-full" style="width:' + pct + '%"></div></div></div>';

      var leftCol = '';
      if (block.kind === 'objective' || block.kind === 'listening') {
        leftCol = '<div class="space-y-4">' + (block.parts || []).map(function (pt) { return renderBookletPart(pt, run); }).join('') + '</div>';
      } else if (block.kind === 'writing') {
        var tasks = block.tasks || [];
        var tIdx = Math.min(tasks.length - 1, run.writeTaskIdx || 0);
        var curTask = tasks[tIdx];
        var wc = String(run.writeText || '').trim() ? String(run.writeText || '').trim().split(/\s+/).length : 0;
        var formHtml = !(block.formFields && block.formFields.length) ? '' :
          '<div class="sc space-y-2"><div class="text-xs font-extrabold">Teil 1: Formular ausfüllen</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
          block.formFields.map(function (f) {
            return '<label class="text-xs"><span class="font-bold block mb-0.5">' + esc(f.label) + ' <span class="text-slate-500">(' + esc(f.cue || '') + ')</span></span><input type="text" data-me-form="' + esc(f.id) + '" value="' + esc((run.formAnswers || {})[f.id] || '') + '" class="in" /></label>';
          }).join('') + '</div></div>';
        var taskPicker = tasks.length <= 1 ? '' : '<div class="flex flex-wrap gap-1.5">' + tasks.map(function (tk, i) {
          return '<button type="button" data-act="me-pick-wtask" data-i="' + i + '" class="' + (i === tIdx ? 'bp' : 'bg') + '">Aufgabe ' + (i + 1) + ' wählen: ' + esc(tk.label) + '</button>';
        }).join('') + '</div>';
        leftCol = '<div class="me-booklet space-y-3">' + formHtml + taskPicker +
          '<div class="sc space-y-2"><div class="flex justify-between items-center"><span class="tg bg-indigo-600 text-white">' + esc(curTask.label) + '</span><span class="text-[11px] font-bold text-slate-600">Richtwert: ' + esc(curTask.targetWords || (curTask.minWords + '+')) + ' Wörter</span></div>' +
          '<div class="text-xs whitespace-pre-wrap leading-relaxed">' + esc(curTask.stimulus) + '</div>' +
          '<div class="pt-1"><div class="text-xs font-extrabold mb-1">Bearbeiten Sie alle Leitpunkte:</div><ul class="list-disc pl-5 text-xs space-y-0.5">' +
          (curTask.leitpunkte || []).map(function (lp) { return '<li>' + esc(lp) + '</li>'; }).join('') + '</ul></div></div>' +
          '<div class="flex flex-wrap justify-between items-center gap-2">' + TELC.umlautBar() + '<span id="me-write-wc" class="tg bg-slate-100 text-slate-800">' + wc + ' Wörter</span></div>' +
          '<textarea id="me-write-ta" rows="12" placeholder="Schreiben Sie hier Ihren Prüfungsbrief..." class="ta me-lined !text-sm">' + esc(run.writeText || '') + '</textarea></div>';
      } else if (block.kind === 'oral') {
        if (run.oralPhase === 'prep') {
          leftCol = '<div class="me-booklet space-y-3"><div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950">📝 Vorbereitungsraum (' + block.prepMinutes + ' Min.): Machen Sie sich kurze Stichpunkte zu Teil 1–3. Ganze Sätze ablesen ist in der Prüfung nicht erlaubt; Hilfsmittel/Wörterbücher sind gesperrt.</div>' +
            (block.parts || []).map(function (pt) {
              return '<div class="sc space-y-1 text-xs"><div class="font-extrabold text-indigo-900">' + esc(pt.title) + '</div><p>' + esc(pt.prompt) + '</p>' +
                (pt.quotes ? '<div class="space-y-1 italic text-slate-700">' + pt.quotes.map(esc).join('<br/>') + '</div>' : '') +
                '<div class="text-[11px] text-slate-500">Punkte: ' + (pt.cues || []).map(esc).join(' • ') + '</div></div>';
            }).join('') +
            '<div><label class="text-xs font-extrabold block mb-1">Mein Notizzettel (Stichpunkte für das Prüfungsgespräch):</label>' +
            '<textarea id="me-prep-ta" rows="6" placeholder="Stichpunkte notieren..." class="ta">' + esc(run.oralPrepNotes || '') + '</textarea></div></div>';
        } else {
          leftCol = renderOralExamStage(exam, block, run);
        }
      }

      return '<div class="space-y-3">' + timerBar + '<div class="me-split space-y-3 lg:space-y-0">' + leftCol + renderAnswerSheet(block, run) + '</div></div>';
    }

    function renderFinishedReport(exam, run) {
      var rep = run.report;
      if (!rep) return '<div class="cd text-xs">⏳ Prüfer-Auswertung läuft...</div>';
      var secCards = Object.keys(rep.sections || {}).map(function (k) {
        var s = rep.sections[k];
        return '<div class="sc flex justify-between items-center text-xs"><span class="font-bold">' + esc(s.title) + '</span><span class="font-mono font-extrabold">' + s.earned + ' / ' + s.max + ' P.</span></div>';
      }).join('');
      var transcripts = [];
      transcripts = buildReviewTranscripts(exam, run);

      return '<div class="space-y-3"><div class="cd !border-2 ' + (rep.passed ? '!border-emerald-400 bg-emerald-50/30' : '!border-rose-300 bg-rose-50/30') + ' space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div><span class="tg ' + (rep.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white') + ' !text-xs">' + (rep.passed ? '✓ BESTANDEN' : '✗ NICHT BESTANDEN') + '</span>' +
        '<h3 class="text-lg font-extrabold mt-1">' + esc(rep.examTitle) + ' — ' + esc(rep.gradeBand) + '</h3></div>' +
        '<div class="text-right font-mono"><div class="text-2xl font-extrabold">' + rep.totalPts + ' / ' + rep.totalMax + ' P.</div>' +
        (exam.dualHurdle && rep.scope === 'full' ? '<div class="text-[11px] text-slate-600">Schriftl.: ' + rep.writtenPts + '/' + rep.writtenMax + ' (min. ' + rep.writtenNeed + ') • Mündl.: ' + rep.oralPts + '/' + rep.oralMax + ' (min. ' + rep.oralNeed + ')</div>' : '') + '</div></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + secCards + '</div>' +
        '<p class="text-xs text-slate-700">' + esc(rep.examinerNote || '') + '</p>' +
        ((TELC.mockExamHooks && typeof TELC.mockExamHooks.renderReportExtra === 'function' ? TELC.mockExamHooks.renderReportExtra(exam, rep) : '') || '') +
        '<div class="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-200">' +
          '<button type="button" data-act="open-corrections" class="bp">🔧 ' + (rep.loggedCount || 0) + ' Fehler im Corrections Vault üben &rarr;</button>' +
          '<button type="button" data-act="me-back-lobby" class="bd">← Zur Prüfungsübersicht</button></div></div>' +
        (transcripts.length ? '<details class="cd text-xs"><summary class="font-extrabold cursor-pointer">🔓 Freigeschaltete Hörverstehen-Transkripte anzeigen</summary><div class="space-y-2 mt-2.5">' + transcripts.join('') + '</div></details>' : '') +
      '</div>';
    }

    TELC.definePlugin('mockexams', {
      label: '🏛️ Mock Exams',
      factory: function () {
        TELC.registerActions({
          'me-lvl-filt': function (el) { TELC.state.mockExamLevelFilter = el.getAttribute('data-lvl'); TELC.saveState(); TELC.renderStudyStage(); },
          'me-pick-exam': function (el) { TELC.state.mockExamActiveId = el.getAttribute('data-id'); TELC.saveState(); TELC.renderStudyStage(); },
          'me-tog-strict': function () { TELC.state.mockExamStrictMode = !TELC.state.mockExamStrictMode; TELC.saveState(); TELC.renderStudyStage(); },
          'me-start': function (el) {
            var ex = findExam(el.getAttribute('data-id') || TELC.state.mockExamActiveId);
            if (!ex) return;
            var scope = el.getAttribute('data-scope') || 'full';
            var run = {
              examId: ex.id, scope: scope, strict: Boolean(TELC.state.mockExamStrictMode),
              blockIdx: 0, oralPhase: 'exam', remSec: 0, totalSec: 0, paused: false,
              lockedBlocks: {}, answers: {}, formAnswers: {}, writeTaskIdx: 0, writeText: '',
              oralPrepNotes: '', oralTexts: {}, oralShowFollowUp: {}, audioPlays: {}, previewDone: {}, finished: false, report: null
            };
            var blks = getActiveBlocks(ex, run);
            startBlockClock(run, blks[0]);
            TELC.state.mockExamRun = run; confirmSubmitArmed = false;
            TELC.saveState(true); TELC.renderStudyStage();
          },
          'me-pause': function () { var r = TELC.state.mockExamRun; if (r && !r.strict) { r.paused = !r.paused; TELC.saveState(); TELC.renderStudyStage(); } },
          'me-abort': function () { stopAudioAndMic(); TELC.state.mockExamRun = null; confirmSubmitArmed = false; TELC.saveState(true); TELC.renderStudyStage(); },
          'me-back-lobby': function () { stopAudioAndMic(); TELC.state.mockExamRun = null; TELC.saveState(true); TELC.renderStudyStage(); },
          'me-ans': function (el) {
            var r = TELC.state.mockExamRun; if (!r || r.finished) return;
            r.answers[el.getAttribute('data-id')] = el.getAttribute('data-v');
            confirmSubmitArmed = false; TELC.saveState(); TELC.renderStudyStage();
          },
          'me-pick-wtask': function (el) { var r = TELC.state.mockExamRun; if (!r) return; r.writeTaskIdx = Number(el.getAttribute('data-i')) || 0; TELC.saveState(); TELC.renderStudyStage(); },
          'me-play-audio': function (el) { var r = TELC.state.mockExamRun, ex = r && findExam(r.examId), pt = findListeningPart(ex, el.getAttribute('data-pid')); if (pt) playListeningPart(pt, el.getAttribute('data-rev') === '1'); },
          'me-stop-audio': function () { stopAudioAndMic(); TELC.renderStudyStage(); },
          'me-aud-cfg': function (el) { var p = el.getAttribute('data-pid'); aud.openCfg[p] = !aud.openCfg[p]; TELC.renderStudyStage(); },
          'me-gen-tts': function (el) { var r = TELC.state.mockExamRun, pt = findListeningPart(r && findExam(r.examId), el.getAttribute('data-pid')); if (pt) generateGeminiPartAudio(pt); },
          'me-save-aud-url': function (el) { var p = el.getAttribute('data-pid'), r = TELC.state.mockExamRun, ex = r && findExam(r.examId), inp = document.getElementById('me-aud-url-' + p); if (!ex || !inp) return; TELC.state.mockAudioUrls = TELC.state.mockAudioUrls || {}; var v = inp.value.trim(), k = audKey(ex.id, p); if (v) TELC.state.mockAudioUrls[k] = v; else delete TELC.state.mockAudioUrls[k]; TELC.saveState(); TELC.showToast('🔗 Audio-URL aktualisiert', v ? 'Direkte Audio-URL gespeichert.' : 'Audio-URL entfernt.', false); TELC.renderStudyStage(); },
          'me-del-aud': function (el) { var p = el.getAttribute('data-pid'), r = TELC.state.mockExamRun, ex = r && findExam(r.examId); if (!ex) return; var k = audKey(ex.id, p); stopAudioAndMic(); delete aud.meta[k]; aud.bufKey = ''; if (TELC.state.mockAudioUrls) delete TELC.state.mockAudioUrls[k]; idbAud('readwrite', function (st) { if (st) st.delete(k); TELC.saveState(); TELC.renderStudyStage(); }); },
          'me-aud-skip': function (el) { var p = el.getAttribute('data-pid'), d = Number(el.getAttribute('data-d')) || 0; if (aud.audioBuf && aud.pid === p && aud.ctx) { var cur = aud.playing ? (aud.offset + (aud.ctx.currentTime - aud.t0) * aud.rate) : aud.offset; startWebAudio(aud.bufKey, p, null, cur + d); } },
          'me-aud-rate': function () { aud.rate = aud.rate === 1 ? 0.85 : 1; if (aud.node) aud.node.playbackRate.value = aud.rate; TELC.renderStudyStage(); },
          'me-oral-mic': function (el) { toggleOralMic(el.getAttribute('data-pid')); },
          'me-oral-fu': function (el) { var r = TELC.state.mockExamRun; if (!r) return; var p = el.getAttribute('data-pid'); r.oralShowFollowUp[p] = !r.oralShowFollowUp[p]; TELC.saveState(); TELC.renderStudyStage(); },
          'me-oral-step': function (el) { var r = TELC.state.mockExamRun; if (!r) return; r.oralStageIdx = Number(el.getAttribute('data-i')) || 0; TELC.saveState(); TELC.renderStudyStage(); },
          'me-oral-rm-tog': function (el) { var p = el.getAttribute('data-pid'); oralUi.showRm[p] = !oralUi.showRm[p]; TELC.renderStudyStage(); },
          'me-oral-rm-ins': function (el) { var r = TELC.state.mockExamRun, p = el.getAttribute('data-pid'); if (!r) return; r.oralTexts = r.oralTexts || {}; r.oralTexts[p] = ((r.oralTexts[p] || '').trim() + ' ' + el.getAttribute('data-rm')).trim() + ' '; TELC.saveState(); TELC.renderStudyStage(); },
          'me-memo-rec': function (el) { toggleVoiceMemo(el.getAttribute('data-pid')); },
          'me-memo-play': function (el) { var p = el.getAttribute('data-pid'); if (oralUi.memos[p]) startWebAudio('memo:' + p, p, oralUi.memos[p], 0); },
          'me-langua-copy': function (el) { var r = TELC.state.mockExamRun, ex = r && findExam(r.examId), blk = ex && getActiveBlocks(ex, r)[r.blockIdx]; if (!blk) return; var sc = el.getAttribute('data-sc') || 'full'; oralUi.pScope = sc; var pt = (blk.parts || [])[r.oralStageIdx || 0]; TELC.copyTextSafe(buildLanguaMockPrompt(ex, blk, sc === 'part' && pt ? pt.id : 'full')); oralUi.showPrompt = true; TELC.showToast('📋 Langua-Prompt kopiert!', 'In Langua (Custom Roleplay) einfügen & auf Deutsch sprechen.', false); TELC.renderStudyStage(); },
          'me-langua-prev': function () { oralUi.showPrompt = !oralUi.showPrompt; TELC.renderStudyStage(); },
          'me-langua-imp-tog': function () { oralUi.impOpen = !oralUi.impOpen; TELC.renderStudyStage(); },
          'me-live-tog': function () { oralUi.liveOpen = !oralUi.liveOpen; TELC.renderStudyStage(); },
          'me-live-start': function (el) {
            var r = TELC.state.mockExamRun, ex = r && findExam(r.examId), blk = ex && getActiveBlocks(ex, r)[r.blockIdx];
            if (!ex || !blk || !TELC.OralStudio) return;
            var sIdx = Number(el.getAttribute('data-sidx')) || Number(r.oralStageIdx) || 0;
            var pt = (blk.parts || [])[sIdx] || (blk.parts || [])[0]; if (!pt) return;
            oralUi.liveOpen = true;
            var cueFull = pt.prompt + (pt.quotes && pt.quotes.length ? ' — ' + pt.quotes.join(' / ') : '');
            TELC.OralStudio.startLiveSim({
              mockExamId: ex.id, mockPartId: pt.id,
              level: mapMockLevelToOral(ex.level),
              cat: sIdx === 0 ? 'teil1' : (sIdx === 1 ? 'teil2' : 'teil3'),
              topic: { id:pt.id, title:pt.title, cue:cueFull, pts:pt.cues || [], rm:ORAL_RM[Math.min(2, sIdx)] || ORAL_RM[0] }
            });
          },
          'me-langua-grade': function () { var r = TELC.state.mockExamRun, ex = r && findExam(r.examId), blk = ex && getActiveBlocks(ex, r)[r.blockIdx]; if (ex && blk) gradeLanguaTranscript(ex, blk, r); },
          'me-submit-block': function () {
            var r = TELC.state.mockExamRun, ex = r && findExam(r.examId); if (!ex) return;
            var blk = getActiveBlocks(ex, r)[r.blockIdx];
            if (blk && !(blk.kind === 'oral' && r.oralPhase === 'prep') && countBlockMissing(blk, r) > 0) {
              confirmSubmitArmed = true; TELC.renderStudyStage(); return;
            }
            advanceOrFinishBlock(false);
          },
          'me-submit-confirm': function () { advanceOrFinishBlock(false); },
          'me-submit-cancel': function () { confirmSubmitArmed = false; TELC.renderStudyStage(); },
          'v235-me-start-sel': function (el) {
            var exId = el.getAttribute('data-id') || TELC.state.mockExamActiveId;
            var sc = v235MeScopes[exId] || 'full';
            if (TELC.actions['me-start']) {
              TELC.actions['me-start']({ getAttribute: function (a) { return a === 'data-id' ? exId : (a === 'data-scope' ? sc : ''); } });
            }
          },
          'v235-me-jump-sheet': function () {
            var sh = document.getElementById('me-answer-sheet-box');
            if (!sh) return;
            var rect = sh.getBoundingClientRect();
            if (rect.top < 220) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              var hdr = document.querySelector('header.sticky');
              var off = (hdr ? hdr.offsetHeight : 90) + 12;
              window.scrollTo({ top: Math.max(0, rect.top + window.pageYOffset - off), behavior: 'smooth' });
            }
          }
        });

        document.addEventListener('change', function (ev) {
          var t = ev.target; if (!t) return;
          if (t.hasAttribute('data-v235-me-lvl')) {
            TELC.state.mockExamLevelFilter = t.value || 'ALL';
            TELC.saveState(); TELC.renderStudyStage();
          } else if (t.hasAttribute('data-v235-me-scope')) {
            v235MeScopes[t.getAttribute('data-v235-me-scope')] = t.value || 'full';
          }
        });

        document.addEventListener('change', function (ev) {
          var t = ev.target, r = TELC.state.mockExamRun;
          if (!t || !r || r.finished) return;
          if (t.hasAttribute('data-me-langua-slot')) { oralUi.slot = t.value || 't1'; } else if (t.hasAttribute('data-me-sel')) {
            r.answers[t.getAttribute('data-me-sel')] = t.value;
            confirmSubmitArmed = false; TELC.saveState(); TELC.renderStudyStage();
          }
        });

        document.addEventListener('input', function (ev) {
          var t = ev.target, r = TELC.state.mockExamRun;
          if (!t || !r || r.finished) return;
          if (t.id === 'me-write-ta') {
            r.writeText = t.value; TELC.saveState();
            var wc = t.value.trim() ? t.value.trim().split(/\s+/).length : 0;
            var b = document.getElementById('me-write-wc'); if (b) b.textContent = wc + ' Wörter';
          } else if (t.id === 'me-prep-ta') { r.oralPrepNotes = t.value; TELC.saveState(); }
          else if (t.id === 'me-langua-ta') { r.languaRaw = t.value; TELC.saveState(); } else if (t.hasAttribute('data-me-oral')) { r.oralTexts[t.getAttribute('data-me-oral')] = t.value; TELC.saveState(); }
          else if (t.hasAttribute('data-me-fill')) { r.answers[t.getAttribute('data-me-fill')] = t.value; TELC.saveState(); }
          else if (t.hasAttribute('data-me-form')) { r.formAnswers[t.getAttribute('data-me-form')] = t.value; TELC.saveState(); }
        });

        return {
          render: function () {
            var st = TELC.state, run = st.mockExamRun;
            if (run) {
              var activeEx = findExam(run.examId);
              if (activeEx) return run.finished ? renderFinishedReport(activeEx, run) : renderActiveExam(activeEx, run);
            }
            var exams = getAllExams(), filt = st.mockExamLevelFilter || 'ALL';
            var shown = exams.filter(function (e) { return filt === 'ALL' || e.level === filt; });
            var cur = findExam(st.mockExamActiveId) || shown[0] || exams[0];
            var hist = st.mockExamHistory || [];
            var extraLobby = typeof TELC.mockExamHooks.renderLobbyExtra === 'function' ? TELC.mockExamHooks.renderLobbyExtra(cur) : '';

            return '<div class="space-y-3.5">' +
              '<div class="cd bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white space-y-2.5">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div><span class="tg bg-amber-400 text-slate-950">CEFR A1–B2 PRÜFUNGSZENTRUM</span>' +
                  '<h3 class="text-base sm:text-lg font-extrabold mt-1">🏛️ Realistische Deutsch-Übungsprüfungen mit Zeitlimit &amp; Antwortbogen</h3>' +
                  '<p class="text-xs text-indigo-200">Authentische Sektions-Countdowns, Hördurchgangs-Sperre (1×/2×), Vorbereitungsraum &amp; automatische Fehler-Übernahme in den Corrections Vault.</p></div>' +
                  '<button type="button" data-act="me-tog-strict" class="' + (st.mockExamStrictMode ? 'ba' : 'bg !bg-slate-800 !text-white') + '">' + (st.mockExamStrictMode ? '🔒 Strenger Prüfungsmodus: AN' : '🌿 Übungsmodus (Pause erlaubt)') + '</button></div>' +
                (isPhoneMe()
                  ? '<div class="pt-1"><select data-v235-me-lvl="1" aria-label="Filter CEFR Level" class="sl v235-mob-sel w-full !bg-slate-800 !text-white !border-slate-700">' +
                      ['ALL','A1','A2','A2·B1','B1','B2'].map(function (lv) {
                        return '<option value="' + lv + '" ' + (filt === lv ? 'selected' : '') + '>' + (lv === 'ALL' ? ('Alle Stufen (' + exams.length + ' Prüfungen)') : ('Niveau ' + lv)) + '</option>';
                      }).join('') +
                    '</select></div>'
                  : '<div class="flex flex-wrap gap-1.5 pt-1">' +
                      ['ALL','A1','A2','A2·B1','B1','B2'].map(function (lv) {
                        return '<button type="button" data-act="me-lvl-filt" data-lvl="' + lv + '" class="px-3 py-1 rounded-xl text-xs font-extrabold ' + (filt === lv ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700') + '">' + (lv === 'ALL' ? 'Alle Stufen (' + exams.length + ')' : lv) + '</button>';
                      }).join('') +
                    '</div>') +
              '</div>' +
              /* __V222_SVG_ANALYTICS__ */ (TELC.mockAnalytics ? TELC.mockAnalytics.renderLobbyDashboard() : '') + extraLobby +
              '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' + shown.map(function (ex) {
                var sel = cur && ex.id === cur.id;
                var pickedScope = v235MeScopes[ex.id] || 'full';
                return '<div class="cd space-y-2.5 ' + (sel ? '!border-indigo-600 ring-2 ring-indigo-500/20' : '') + '">' +
                  '<div class="flex justify-between items-start gap-2"><div><span class="tg bg-indigo-600 text-white">' + esc(ex.level) + ' • ' + ex.totalPts + ' P.</span>' +
                  '<h4 class="text-sm font-extrabold mt-1">' + esc(ex.title) + '</h4><p class="text-[11px] text-slate-500">' + esc(ex.subtitle) + '</p></div></div>' +
                  (isPhoneMe()
                    ? '<div class="flex items-center gap-1.5 pt-1">' +
                        '<select data-v235-me-scope="' + esc(ex.id) + '" aria-label="Exam Section Scope" class="sl v235-mob-sel flex-1 min-w-0">' +
                          '<option value="full" ' + (pickedScope === 'full' ? 'selected' : '') + '>Vollständige Prüfung (' + ex.totalPts + 'P)</option>' +
                          (ex.blocks || []).map(function (b) {
                            var mins = b.prepMinutes ? (b.prepMinutes + '+' + b.minutes) : b.minutes;
                            return '<option value="' + esc(b.id) + '" ' + (pickedScope === b.id ? 'selected' : '') + '>Nur ' + esc(b.title.split(': ')[1] || b.title) + ' (' + mins + 'm)</option>';
                          }).join('') +
                        '</select>' +
                        '<button type="button" data-act="v235-me-start-sel" data-id="' + esc(ex.id) + '" class="bp !py-2 !px-3.5 shrink-0">▶ Start</button>' +
                      '</div>'
                    : '<div class="flex flex-wrap gap-1.5 pt-1">' +
                        '<button type="button" data-act="me-start" data-id="' + esc(ex.id) + '" data-scope="full" class="bp">▶ Vollständige Prüfung starten</button>' +
                        (ex.blocks || []).map(function (b) {
                          return '<button type="button" data-act="me-start" data-id="' + esc(ex.id) + '" data-scope="' + esc(b.id) + '" class="bg !text-[11px]">⏱️ Nur ' + esc(b.title.split(': ')[1] || b.title) + ' (' + (b.prepMinutes ? (b.prepMinutes + '+' + b.minutes) : b.minutes) + 'm)</button>';
                        }).join('') +
                      '</div>') +
                '</div>';
              }).join('') + '</div>' +
              (hist.length ? '<div class="cd space-y-2"><h4 class="text-xs font-extrabold uppercase text-slate-500">Bisherige Prüfungsergebnisse (' + hist.length + ')</h4><div class="space-y-1.5">' +
                hist.slice(0, 8).map(function (h) {
                  return '<div class="sc flex flex-wrap justify-between items-center gap-2 text-xs"><div><span class="tg ' + (h.passed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900') + ' mr-1.5">' + esc(h.gradeBand) + '</span><strong>' + esc(h.examTitle) + '</strong> <span class="text-slate-400">(' + esc(h.date) + ')</span></div><span class="font-mono font-extrabold">' + h.totalPts + ' / ' + h.totalMax + ' P.</span></div>';
                }).join('') + '</div></div>' : '') +
            '</div>';
          }
        };
      }
    });

    if (TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'mockexams') {
      TELC.renderStudyStage();
    }
  })();
