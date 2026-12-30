/* =====================================================================
   MODULE 38 (Standfest v24.1): 3-TIER CROSS-PLATFORM LOCAL-FIRST HYBRID
   TEXT-TO-SPEECH VAULT, PRE-WARM QUEUE, CROSS-DEVICE AUDIO SYNC &
   OFFLINE PIPER VITS ONNX STUDIO
   - Tier 1: Compressed 4-Bit IMA-ADPCM IndexedDB Vault (<5ms Offline, 4x Smaller)
   - Tier 2: Gemini HD Synthesis + Pre-Warm Batch Queue + GitHub `/audio-cache/`
             & Google Drive `.sftts.json` Cross-Device Pack Sync
   - Tier 3: Dedicated Piper VITS ONNX Web Worker (`de-DE` Lukas/Julia +
             `en-GB` Devotional) + Instant Browser Neural Fallback
   ===================================================================== */
/* __V241_MP2_HYBRID_LOCAL_FIRST_TTS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var DB_NAME = 'telc_hybrid_tts_vault_v1';
  var DB_VER = 1;
  var PREF_LS_KEY = 'telc_hybrid_tts_prefs_v1';
  var SYNC_CFG_KEY = 'telc_cloud_sync_v1';

  var PIPER_VOICE_CATALOG = [
    {
      id: 'de_lukas',
      lang: 'de-DE',
      gender: 'male',
      label: '🇩🇪 Lukas — Thorsten Medium (de-DE • CC0 Public Domain)',
      sizeMb: 63,
      onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx',
      jsonUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx.json'
    },
    {
      id: 'de_julia',
      lang: 'de-DE',
      gender: 'female',
      label: '🇩🇪 Julia — Kerstin VITS (de-DE • 60 MB)',
      sizeMb: 60,
      onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/kerstin/low/de_DE-kerstin-low.onnx',
      jsonUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/kerstin/low/de_DE-kerstin-low.onnx.json'
    },
    {
      id: 'en_devo',
      lang: 'en-GB',
      gender: 'female',
      label: '🇬🇧 Devotional Reader — Alba Medium (en-GB • 63 MB)',
      sizeMb: 63,
      onnxUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alba/medium/en_GB-alba-medium.onnx',
      jsonUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_GB/alba/medium/en_GB-alba-medium.onnx.json'
    }
  ];

  function loadPrefs() {
    var defs = {
      routingMode: 'hybrid',    /* 'hybrid' (Vault -> Cloud -> Offline) | 'offline_strict' (Vault -> Offline Only) */
      autoPrewarm: false,
      vaultHits: 0,
      cloudSaves: 0,
      offlineFallbacks: 0,
      lastAudioSyncMsg: 'Not synced yet'
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(PREF_LS_KEY) : null;
      return Object.assign(defs, raw ? (JSON.parse(raw) || {}) : {});
    } catch (e) {
      return defs;
    }
  }

  function savePrefs() {
    try {
      if (window.localStorage) window.localStorage.setItem(PREF_LS_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  var prefs = loadPrefs();

  var ui = {
    clipCount: 0,
    totalCompressedBytes: 0,
    rawSavedBytes: 0,
    installedPacks: {},       /* { de_lukas: { bytes, ts }, ... } */
    dlBusyId: '',
    dlPct: 0,
    ortReady: false,
    prewarmRunning: false,
    prewarmDone: 0,
    prewarmTotal: 0,
    syncBusy: false,
    clearAsk: false
  };

  /* =====================================================================
     1. 4-BIT IMA-ADPCM 4:1 SPEECH COMPRESSOR (<0.3ms, 24kHz HD Intact!)
     ===================================================================== */
  var IMA_INDEX_TABLE = [-1, -1, -1, -1, 2, 4, 6, 8, -1, -1, -1, -1, 2, 4, 6, 8];
  var IMA_STEP_TABLE = [
    7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45,
    50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230,
    253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963,
    1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327,
    3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442,
    11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767
  ];

  function encodePcm16ToAdpcm(pcmBuffer) {
    var samples = new Int16Array(pcmBuffer);
    var n = samples.length;
    var outLen = Math.ceil(n / 2);
    var out = new Uint8Array(4 + outLen);
    var dv = new DataView(out.buffer);
    dv.setUint32(0, n, true); /* Store exact sample count in 4-byte header */

    var predictor = 0, index = 0, step = 7;
    var byteIdx = 4, highNibble = false, curByte = 0;

    for (var i = 0; i < n; i++) {
      var diff = samples[i] - predictor;
      var nib = 0;
      if (diff < 0) { nib = 8; diff = -diff; }
      var tempStep = step;
      if (diff >= tempStep) { nib |= 4; diff -= tempStep; }
      tempStep >>= 1;
      if (diff >= tempStep) { nib |= 2; diff -= tempStep; }
      tempStep >>= 1;
      if (diff >= tempStep) { nib |= 1; }

      var diffq = step >> 3;
      if (nib & 4) diffq += step;
      if (nib & 2) diffq += (step >> 1);
      if (nib & 1) diffq += (step >> 2);
      predictor += (nib & 8) ? -diffq : diffq;
      if (predictor > 32767) predictor = 32767;
      else if (predictor < -32768) predictor = -32768;

      index += IMA_INDEX_TABLE[nib];
      if (index < 0) index = 0;
      else if (index > 88) index = 88;
      step = IMA_STEP_TABLE[index];

      if (!highNibble) {
        curByte = nib & 0x0F;
        highNibble = true;
      } else {
        out[byteIdx++] = curByte | ((nib & 0x0F) << 4);
        highNibble = false;
      }
    }
    if (highNibble) out[byteIdx] = curByte;
    return out;
  }

  function decodeAdpcmToPcm16(adpcmBytes) {
    var u8 = adpcmBytes instanceof Uint8Array ? adpcmBytes : new Uint8Array(adpcmBytes);
    if (u8.byteLength < 5) return new ArrayBuffer(0);
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var sampleCount = dv.getUint32(0, true);
    var pcm = new Int16Array(sampleCount);

    var predictor = 0, index = 0, step = 7;
    var sIdx = 0;
    for (var b = 4; b < u8.length && sIdx < sampleCount; b++) {
      var byteVal = u8[b];
      for (var shift = 0; shift <= 4 && sIdx < sampleCount; shift += 4) {
        var nib = (byteVal >> shift) & 0x0F;
        var diffq = step >> 3;
        if (nib & 4) diffq += step;
        if (nib & 2) diffq += (step >> 1);
        if (nib & 1) diffq += (step >> 2);
        predictor += (nib & 8) ? -diffq : diffq;
        if (predictor > 32767) predictor = 32767;
        else if (predictor < -32768) predictor = -32768;
        pcm[sIdx++] = predictor;

        index += IMA_INDEX_TABLE[nib];
        if (index < 0) index = 0;
        else if (index > 88) index = 88;
        step = IMA_STEP_TABLE[index];
      }
    }
    return pcm.buffer;
  }

  function bytesToBase64(u8) {
    var arr = u8 instanceof Uint8Array ? u8 : new Uint8Array(u8);
    var CHUNK = 0x8000, parts = [];
    for (var i = 0; i < arr.length; i += CHUNK) {
      parts.push(String.fromCharCode.apply(null, arr.subarray(i, i + CHUNK)));
    }
    return window.btoa(parts.join(''));
  }

  function base64ToBytes(b64) {
    var bin = window.atob(String(b64 || '').replace(/\s+/g, ''));
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* =====================================================================
     2. INDEXEDDB VAULT (`clips` & `models` STORES) + CONTENT HASHING
     ===================================================================== */
  var _dbPromise = null;
  function openVaultDb() {
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      var req = window.indexedDB.open(DB_NAME, DB_VER);
      req.addEventListener('upgradeneeded', function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains('clips')) db.createObjectStore('clips', { keyPath: 'key' });
        if (!db.objectStoreNames.contains('models')) db.createObjectStore('models', { keyPath: 'id' });
      });
      req.addEventListener('success', function (e) {
        var db = e.target.result;
        db.addEventListener('versionchange', function () { try { db.close(); } catch (err) {} _dbPromise = null; });
        db.addEventListener('close', function () { _dbPromise = null; });
        resolve(db);
      });
      req.addEventListener('error', function () { _dbPromise = null; resolve(null); });
      req.addEventListener('blocked', function () { _dbPromise = null; resolve(null); });
    });
    return _dbPromise;
  }

  function idbGet(storeName, key) {
    return openVaultDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var r = db.transaction(storeName, 'readonly').objectStore(storeName).get(key);
          r.addEventListener('success', function () { resolve(r.result || null); });
          r.addEventListener('error', function () { resolve(null); });
        } catch (e) { resolve(null); }
      });
    });
  }

  function idbPut(storeName, val) {
    return openVaultDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(val);
          tx.addEventListener('complete', function () { resolve(true); });
          tx.addEventListener('error', function () { resolve(false); });
        } catch (e) { resolve(false); }
      });
    });
  }

  function idbGetAll(storeName) {
    return openVaultDb().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve) {
        try {
          var r = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
          r.addEventListener('success', function () { resolve(r.result || []); });
          r.addEventListener('error', function () { resolve([]); });
        } catch (e) { resolve([]); }
      });
    });
  }

  function idbClearStore(storeName) {
    return openVaultDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).clear();
          tx.addEventListener('complete', function () { resolve(true); });
          tx.addEventListener('error', function () { resolve(false); });
        } catch (e) { resolve(false); }
      });
    });
  }

  var MAX_VAULT_CLIPS = 600;
  var _lruPruneTimer = null;
  var _touchedThisSession = {};
  function touchClipHitAsync(hit) {
    if (!hit || !hit.key || _touchedThisSession[hit.key]) return;
    _touchedThisSession[hit.key] = 1;
    setTimeout(function () {
      hit.ts = Date.now();
      idbPut('clips', hit);
    }, 120);
  }
  function scheduleClipsLruPrune() {
    if (_lruPruneTimer) return;
    _lruPruneTimer = setTimeout(function () {
      _lruPruneTimer = null;
      openVaultDb().then(function (db) {
        if (!db) return;
        idbGetAll('clips').then(function (all) {
          if (!all || all.length <= MAX_VAULT_CLIPS) return;
          all.sort(function (a, b) { return (Number(b.ts) || 0) - (Number(a.ts) || 0); });
          var stale = all.slice(MAX_VAULT_CLIPS);
          try {
            var tx = db.transaction('clips', 'readwrite');
            var st = tx.objectStore('clips');
            stale.forEach(function (c) { if (c && c.key) st.delete(c.key); });
          } catch (e) {}
        });
      });
    }, 2000);
  }

  function extractPromptAndVoiceFromBody(body) {
    var txt = '';
    var voice = 'Kore';
    try {
      txt = String(body.contents[0].parts[0].text || '').trim();
    } catch (e) {}
    try {
      voice = String((body && body._sfVoiceToken) || body.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName || 'Kore');
    } catch (e) {
      if (body && body._sfVoiceToken) voice = String(body._sfVoiceToken);
    }

    var coreText = (TELC.extractCanonicalTtsText ? TELC.extractCanonicalTtsText(txt) : txt)
      .replace(/^Lies diesen deutschen Satz[^:]*:\s*/i, '')
      .trim();

    var isEn = /English transcript|English Scripture/i.test(txt) || (!/[äöüß]/i.test(coreText) && /\b(the|Lord|and|unto|shall|peace|heart|house|grace|weary)\b/i.test(coreText));
    var lang = isEn ? 'en-GB' : 'de-DE';
    var key = TELC.computeCanonicalTtsKey
      ? TELC.computeCanonicalTtsKey(coreText || txt, voice, lang)
      : ('ht2_' + voice.toLowerCase() + '_' + coreText.length);
    return { key: key, rawPrompt: txt, coreText: coreText || txt, voice: voice, lang: lang };
  }

  function buildSyntheticGeminiPayload(b64Data, mimeType) {
    return {
      candidates: [{
        content: {
          parts: [{
            inlineData: {
              mimeType: mimeType || 'audio/pcm;rate=24000',
              data: b64Data
            }
          }]
        }
      }]
    };
  }

  function refreshVaultTelemetry() {
    Promise.all([idbGetAll('clips'), idbGetAll('models')]).then(function (res) {
      var clips = res[0] || [], models = res[1] || [];
      var compBytes = 0, rawBytes = 0;
      clips.forEach(function (c) {
        var bl = (c.adpcm && c.adpcm.byteLength) || (c.rawBuf && c.rawBuf.byteLength) || 0;
        compBytes += bl;
        rawBytes += (c.origBytes || (bl * 4));
      });
      ui.clipCount = clips.length;
      ui.totalCompressedBytes = compBytes;
      ui.rawSavedBytes = Math.max(0, rawBytes - compBytes);

      var pMap = {};
      models.forEach(function (m) {
        if (m && m.id && m.onnxBuf) {
          pMap[m.id] = { bytes: m.onnxBuf.byteLength, ts: m.ts || 0 };
        }
      });
      ui.installedPacks = pMap;
      if (TELC.state && TELC.state.activeTab === 'settings' && TELC.state.settingsSubTab === 'hybrid_tts') {
        TELC.renderMain();
      }
    });
  }

  /* =====================================================================
     3. TIER 3: PIPER VITS ONNX WEB WORKER + BROWSER NEURAL FALLBACK
     ===================================================================== */
  var _worker = null;
  var _workerCbs = {};

  function getPiperWorker() {
    if (_worker) return _worker;
    if (typeof window.Worker !== 'function') return null;
    try {
      _worker = new Worker('./modules/39-piper-onnx-worker-v241.js');
      _worker.addEventListener('message', function (ev) {
        var msg = ev.data || {};
        if (msg.type === 'PROBE_RESULT') {
          ui.ortReady = Boolean(msg.ortReady);
          return;
        }
        var cb = msg.reqId && _workerCbs[msg.reqId];
        if (cb) {
          delete _workerCbs[msg.reqId];
          cb(msg);
        }
      });
      _worker.postMessage({ type: 'PROBE_RUNTIME', reqId: 'probe_0' });
    } catch (e) {
      _worker = null;
    }
    return _worker;
  }

  function pickPackIdForVoice(voiceName, lang) {
    if (/^(?:de_lukas|de_julia|en_devo)$/.test(voiceName || '')) return voiceName;
    if (/^en/i.test(lang || '')) return 'en_devo';
    var isMale = /^(charon|puck|fenrir|orus)$/i.test(voiceName || '');
    if (isMale && ui.installedPacks.de_lukas) return 'de_lukas';
    if (!isMale && ui.installedPacks.de_julia) return 'de_julia';
    return ui.installedPacks.de_lukas ? 'de_lukas' : (ui.installedPacks.de_julia ? 'de_julia' : '');
  }

  var M38_MALE_RE = /\b(?:conrad|stefan|markus|killian|florian|klaus|jonas|christoph|daniel|ryan|george|guy|male)\b/i;
  var M38_FEM_RE = /\b(?:katja|amala|hedda|anna|seraphina|vicki|petra|marlene|alba|sonia|libby|jenny|aria|female)\b/i;
  function speakViaBrowserNeuralFallback(text, lang, voiceName) {
    if (!('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      if (TELC.Audio && TELC.Audio.getContext) TELC.Audio.getContext();
      var u = new SpeechSynthesisUtterance(' ' + String(text || '').trim());
      if (TELC.Audio && TELC.Audio.pinUtterance) TELC.Audio.pinUtterance(u);
      u.lang = lang || 'de-DE';
      var voices = window.speechSynthesis.getVoices() || [];
      var wantMale = (TELC.VoiceCasting && TELC.VoiceCasting.isMaleVoice) ? TELC.VoiceCasting.isMaleVoice(voiceName, u.lang) : /^(?:charon|puck|fenrir|orus|de_lukas|role:lukas|role:markus)$/i.test(voiceName || '');
      var langPrefix = String(u.lang).slice(0, 2).toLowerCase();
      var candidates = voices.filter(function (v) { return String(v.lang || '').toLowerCase().indexOf(langPrefix) === 0; });
      var matchedGender = false;
      if (candidates.length) {
        var scoreFn = function (v) {
          var nm = String(v.name || '');
          var isM = M38_MALE_RE.test(nm), isF = M38_FEM_RE.test(nm) || (!isM && /google\s+deutsch/i.test(nm));
          var q = /natural|neural|online|premium/i.test(nm) ? 10 : (/google/i.test(nm) ? 7 : 0);
          var g = wantMale ? (isM ? 24 : (isF ? -16 : 0)) : (isF ? 22 : (isM ? -16 : 0));
          return q + g;
        };
        candidates.sort(function (a, b) { return scoreFn(b) - scoreFn(a); });
        u.voice = candidates[0];
        var topNm = String((u.voice && u.voice.name) || '');
        matchedGender = wantMale ? M38_MALE_RE.test(topNm) : (M38_FEM_RE.test(topNm) || /google\s+deutsch/i.test(topNm));
      }
      u.rate = (!matchedGender && wantMale) ? 0.93 : 0.96;
      u.pitch = matchedGender ? 1.0 : (wantMale ? 0.84 : 1.08);
      setTimeout(function () {
        try { window.speechSynthesis.speak(u); } catch (e) {}
      }, 150);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* Silence 80ms WAV returned when browser SpeechSynthesis handled offline audio directly */
  function createTinySilentWavB64() {
    var sr = 8000, n = 160, wav = new ArrayBuffer(44 + n * 2), v = new DataView(wav);
    var wr = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    wr(36, 'data'); v.setUint32(40, n * 2, true);
    return bytesToBase64(new Uint8Array(wav));
  }

  function makeWebSpeechHandledPayload() {
    var p = buildSyntheticGeminiPayload(createTinySilentWavB64(), 'audio/wav');
    p._webSpeechHandled = true;
    return p;
  }

  /* =====================================================================
     3B. STAGE 2A: DEDICATED GOOGLE CLOUD TEXT-TO-SPEECH API (`1M–4M` FREE
         CHARS/MO, `<220ms`, 100% VERBATIM, ISOLATED CREDENTIAL VAULT)
     ===================================================================== */
  var CLOUD_TTS_VAULT_KEY = 'telc_cloud_tts_vault_v1';
  var CLOUD_TTS_SESSION_KEY = 'telc_cloud_tts_session_key_v1';

  function loadCloudTtsVault() {
    var defs = {
      enabled: true,
      reuseGeminiKey: true,
      dedicatedKey: '',
      voiceTier: 'wavenet',     /* 'neural2' (1M free/mo) | 'chirp3' | 'wavenet' (4M free/mo) */
      cooldownUntil: 0,
      lastStatus: 'Paste a Google Cloud Console AIza… API key (restricted to Cloud Text-to-Speech API) or reuse an AIza… Drive key.',
      charsThisMonth: 0,
      monthStamp: new Date().toISOString().slice(0, 7)
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(CLOUD_TTS_VAULT_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      var merged = Object.assign(defs, obj);
      if (merged.monthStamp !== defs.monthStamp) {
        merged.monthStamp = defs.monthStamp;
        merged.charsThisMonth = 0;
      }
      if (!merged.dedicatedKey && window.sessionStorage) {
        merged.dedicatedKey = window.sessionStorage.getItem(CLOUD_TTS_SESSION_KEY) || '';
      }
      if (!merged.v2435WaveNetDefault) {
        merged.v2435WaveNetDefault = true;
        if (!merged.voiceTier || merged.voiceTier === 'neural2') merged.voiceTier = 'wavenet';
      }
      return merged;
    } catch (e) {
      return defs;
    }
  }

  var cloudVault = loadCloudTtsVault();
  var _showCloudTtsKey = false;

  function saveCloudTtsVault() {
    try {
      var storageMode = (TELC.aiCfg && TELC.aiCfg.storageMode) || 'local';
      var toDisk = Object.assign({}, cloudVault, {
        dedicatedKey: storageMode === 'local' ? (cloudVault.dedicatedKey || '') : ''
      });
      if (window.localStorage) window.localStorage.setItem(CLOUD_TTS_VAULT_KEY, JSON.stringify(toDisk));
      if (window.sessionStorage) {
        if (storageMode === 'session' && cloudVault.dedicatedKey) {
          window.sessionStorage.setItem(CLOUD_TTS_SESSION_KEY, cloudVault.dedicatedKey);
        } else {
          window.sessionStorage.removeItem(CLOUD_TTS_SESSION_KEY);
        }
      }
    } catch (e) {}
  }

  /* Google Cloud APIs (`texttospeech.googleapis.com`) require a standard `AIza...` Cloud Console API key.
     Newer AI Studio `AQ...` keys are scoped exclusively to `generativelanguage.googleapis.com` and return HTTP 401! */
  function isStandardCloudApiKey(k) {
    return /^AIza[0-9A-Za-z_-]{20,}$/.test(String(k || '').trim());
  }

  function detectIncompatibleKeyReason() {
    var ded = String(cloudVault.dedicatedKey || '').trim();
    if (ded && !isStandardCloudApiKey(ded)) {
      return 'The pasted key does not start with "AIza…". AI Studio "AQ…" keys only work on Gemini — create a standard "AIza…" key in Google Cloud Console → APIs & Services → Credentials → + Create Credentials → API key.';
    }
    if (!ded && cloudVault.reuseGeminiKey !== false && TELC.aiCfg) {
      var dk = String(TELC.aiCfg.driveApiKey || '').trim();
      var gk = String(TELC.aiCfg.key || '').trim();
      if (!isStandardCloudApiKey(dk) && gk && !isStandardCloudApiKey(gk)) {
        return 'Your main Gemini key is an AI Studio-only key (not "AIza…"), which Google Cloud TTS rejects with HTTP 401. In Google Cloud Console → APIs & Services → Credentials, click "+ Create Credentials → API key" (restrict to Cloud Text-to-Speech API) and paste that "AIza…" key into Box #1!';
      }
    }
    return '';
  }

  function resolveCloudTtsApiKey() {
    if (!cloudVault.enabled) return '';
    var ded = String(cloudVault.dedicatedKey || '').trim();
    if (isStandardCloudApiKey(ded)) return ded;
    if (ded) return ''; /* Do not send non-AIza key to Cloud TTS */
    if (cloudVault.reuseGeminiKey !== false && TELC.aiCfg) {
      var dk = String(TELC.aiCfg.driveApiKey || '').trim();
      if (isStandardCloudApiKey(dk)) return dk;
      var gk = String(TELC.aiCfg.key || '').trim();
      if (isStandardCloudApiKey(gk)) return gk;
    }
    return '';
  }

  function pickGoogleCloudVoiceSpec(meta, tierOverride) {
    var isEn = /^en/i.test(meta.lang || '');
    if (!tierOverride && TELC.VoiceCasting && typeof TELC.VoiceCasting.resolveCloudSpec === 'function') {
      var vcSpec = TELC.VoiceCasting.resolveCloudSpec(meta.voice, meta.lang);
      /* Honor explicit model/persona selections; apply global tierOverride only when explicitly testing fallback */
      if (vcSpec && vcSpec.name) return vcSpec;
    }
    var tier = tierOverride || cloudVault.voiceTier || 'wavenet';
    var wantMale = (TELC.VoiceCasting && TELC.VoiceCasting.isMaleVoice)
      ? TELC.VoiceCasting.isMaleVoice(meta.voice, meta.lang)
      : /^(?:charon|puck|fenrir|orus|de_lukas)$/i.test(meta.voice || '');
    if (isEn) {
      if (tier === 'chirp3') return { languageCode: 'en-US', name: wantMale ? 'en-US-Chirp3-HD-Charon' : 'en-US-Chirp3-HD-Aoede', speakingRate: 0.96, pitch: 0 };
      if (tier === 'neural2') return { languageCode: 'en-GB', name: wantMale ? 'en-GB-Neural2-B' : 'en-GB-Neural2-A', speakingRate: 0.95, pitch: 0 };
      return { languageCode: 'en-GB', name: wantMale ? 'en-GB-Wavenet-B' : 'en-GB-Wavenet-F', speakingRate: 0.95, pitch: wantMale ? -0.6 : 0 };
    }
    if (tier === 'chirp3') return { languageCode: 'de-DE', name: wantMale ? 'de-DE-Chirp3-HD-Charon' : 'de-DE-Chirp3-HD-Kore', speakingRate: 0.99, pitch: 0 };
    if (tier === 'neural2') return { languageCode: 'de-DE', name: wantMale ? 'de-DE-Neural2-D' : 'de-DE-Neural2-F', speakingRate: 0.99, pitch: 0 };
    return { languageCode: 'de-DE', name: wantMale ? 'de-DE-Wavenet-D' : 'de-DE-Wavenet-F', speakingRate: 0.99, pitch: wantMale ? -0.4 : 0.2 };
  }

  /* Strips 44-byte RIFF WAV header from Cloud TTS LINEAR16 response so Stage-1 4:1 IMA-ADPCM compressor stores pure PCM16! */
  function extractRawPcm16FromLinear16B64(b64) {
    var u8 = base64ToBytes(b64);
    if (u8.byteLength > 48 && u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46) {
      var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
      var sr = dv.getUint32(24, true) || 24000;
      var off = 12;
      while (off + 8 <= u8.byteLength) {
        var cid = dv.getUint32(off, false), clen = dv.getUint32(off + 4, true);
        if (cid === 0x64617461) {
          var sub = u8.subarray(off + 8, Math.min(u8.byteLength, off + 8 + clen));
          return { pcmBytes: sub, sampleRate: sr };
        }
        off += 8 + clen + (clen % 2);
      }
      return { pcmBytes: u8.subarray(44), sampleRate: sr };
    }
    return { pcmBytes: u8, sampleRate: 24000 };
  }

  function callDedicatedGoogleCloudTTS(meta, forceTest, onDone) {
    var apiKey = resolveCloudTtsApiKey();
    if (!apiKey) {
      var reason = detectIncompatibleKeyReason();
      if (reason) {
        cloudVault.lastStatus = '🔑 ' + reason;
        saveCloudTtsVault();
      }
      onDone(null, reason || 'Paste a Google Cloud Console "AIza…" API key into Box #1 above (or reuse an AIza… Drive key).');
      return;
    }
    if (!forceTest && cloudVault.cooldownUntil && cloudVault.cooldownUntil > Date.now()) {
      onDone(null, 'CLOUD_TTS_COOLDOWN');
      return;
    }
    var text = String(meta.coreText || '').trim();
    if (!text) { onDone(null, 'EMPTY_TEXT'); return; }

    var attemptTier = function (tierName, retriedFallback) {
      var vSpec = pickGoogleCloudVoiceSpec(meta, tierName);
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 6500) : null;

      /* Pass ?key=AIza... in URL query string (matches Google Drive API & avoids custom-header CORS issues) */
      window.fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(apiKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify((function () {
          var ac = {
            audioEncoding: 'LINEAR16',
            sampleRateHertz: 24000,
            speakingRate: vSpec.speakingRate || (/^en/i.test(meta.lang || '') ? 0.95 : 0.99)
          };
          /* Google Cloud TTS Studio, Chirp3 & Polyglot reject non-zero pitch with HTTP 400; apply pitch only on WaveNet/Neural2 */
          if (vSpec.pitch && !/Studio|Chirp|Polyglot/i.test(vSpec.name || '')) ac.pitch = vSpec.pitch;
          return { input: { text: text }, voice: { languageCode: vSpec.languageCode, name: vSpec.name }, audioConfig: ac };
        })())
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        return r.json().catch(function () { return {}; }).then(function (d) {
          return { ok: r.ok, status: r.status, data: d };
        });
      }).then(function (res) {
        if (res.ok && res.data && res.data.audioContent) {
          var parsed = extractRawPcm16FromLinear16B64(res.data.audioContent);
          if (TELC.Audio && TELC.Audio.isValidSpeechPcm && !TELC.Audio.isValidSpeechPcm(parsed.pcmBytes, parsed.sampleRate, text)) {
            onDone(null, 'CLOUD_TTS_SHORT_AUDIO');
            return;
          }
          cloudVault.cooldownUntil = 0;
          cloudVault.charsThisMonth = (Number(cloudVault.charsThisMonth) || 0) + text.length;
          cloudVault.lastStatus = '🟢 Active (' + vSpec.name + ' • ' + cloudVault.charsThisMonth.toLocaleString() + ' chars used this month)';
          saveCloudTtsVault();
          onDone({
            pcmBytes: parsed.pcmBytes,
            sampleRate: parsed.sampleRate,
            b64Pcm: bytesToBase64(parsed.pcmBytes),
            voiceUsed: vSpec.name
          }, null);
          return;
        }

        var errMsg = (res.data && res.data.error && res.data.error.message) || ('HTTP ' + res.status);
        /* If Chirp3 voice isn't available or requires v2 OAuth, auto-fallback immediately to v1 Neural2 */
        if (!retriedFallback && !/Wavenet/i.test(vSpec.name || '') && (res.status === 400 || res.status === 404)) {
          attemptTier('wavenet', true);
          return;
        }
        /* Handle 401 (AI Studio/Gemini-restricted key) & 403 (API disabled or restricted to Gemini API only) */
        if (res.status === 401 || res.status === 403 || /API keys are not supported|has not been used|SERVICE_DISABLED|API_KEY_SERVICE_BLOCKED|API key not valid|blocked/i.test(errMsg)) {
          cloudVault.cooldownUntil = Date.now() + 6 * 3600000;
          var friendly = /API keys are not supported|API_KEY_SERVICE_BLOCKED/i.test(errMsg)
            ? 'Your current key is restricted to Gemini AI Studio only. Create a separate "AIza…" API key in Google Cloud Console → Credentials → + Create Credentials → API key (restrict to Cloud Text-to-Speech API) and paste it in Box #1!'
            : ('Enable "Cloud Text-to-Speech API" & allow it under API Key Restrictions in Google Cloud Console (' + errMsg + ').');
          cloudVault.lastStatus = '🔑 ' + friendly;
          saveCloudTtsVault();
          onDone(null, friendly);
          return;
        }
        if (res.status === 429) {
          cloudVault.cooldownUntil = Date.now() + 15 * 60000;
          cloudVault.lastStatus = '⏸ Cloud TTS rate-limited (15m cooldown)';
          saveCloudTtsVault();
        }
        onDone(null, errMsg);
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
        cloudVault.cooldownUntil = Date.now() + 120000;
        onDone(null, (err && err.name === 'AbortError') ? 'CLOUD_TTS_TIMEOUT' : ((err && err.message) || 'Network error'));
      });
    };

    attemptTier(cloudVault.voiceTier || 'neural2', false);
  }

  /* Purges any previously cached <0.45s / low-RMS "tss" static clips from IndexedDB */
  function purgeCorruptedShortVaultClips(manualToast) {
    return openVaultDb().then(function (db) {
      if (!db) return 0;
      return idbGetAll('clips').then(function (all) {
        var badKeys = [];
        (all || []).forEach(function (c) {
          if (!c || !c.key) return;
          if (c.adpcm) {
            var pcmBuf = decodeAdpcmToPcm16(c.adpcm);
            var ok = (TELC.Audio && TELC.Audio.isValidSpeechPcm)
              ? TELC.Audio.isValidSpeechPcm(pcmBuf, c.sampleRate || 24000, c.preview || 'wort')
              : (pcmBuf.byteLength >= 9600);
            if (!ok) badKeys.push(c.key);
          } else if (c.rawBuf) {
            var okW = (TELC.Audio && TELC.Audio.isValidSpeechWav)
              ? TELC.Audio.isValidSpeechWav(c.rawBuf, c.preview || 'wort')
              : (c.rawBuf.byteLength >= 9600);
            if (!okW) badKeys.push(c.key);
          }
        });
        if (!badKeys.length) {
          if (manualToast) TELC.showToast('✓ Audio Vault Healthy', '0 corrupted or short clips found across ' + (all || []).length + ' cached clips.', false);
          return 0;
        }
        return new Promise(function (resolve) {
          try {
            var tx = db.transaction('clips', 'readwrite');
            var st = tx.objectStore('clips');
            badKeys.forEach(function (k) { st.delete(k); });
            tx.oncomplete = function () {
              refreshVaultTelemetry();
              if (manualToast) TELC.showToast('🧹 Purged ' + badKeys.length + ' Corrupted Clip(s)', 'Removed short/static clips while keeping all valid HD audio.', false);
              resolve(badKeys.length);
            };
            tx.onerror = function () { resolve(0); };
          } catch (e) { resolve(0); }
        });
      });
    });
  }

  /* Q2A: Route automatic Tier-3 failover directly to GC-Pinned OS Neural Voices so unphonemized
     regex-VITS Worker 39 NEVER emits a 0.08s 'tss' static burst during study or Scripture reading! */
  function runTier3OfflineSynthesis(meta, cb, skipBrowserSpeech, origErr) {
    if (skipBrowserSpeech) {
      cb(null, origErr || 'Cloud HD TTS in cooldown');
      return;
    }
    prefs.offlineFallbacks = (Number(prefs.offlineFallbacks) || 0) + 1;
    savePrefs();
    var ok = speakViaBrowserNeuralFallback(meta.coreText, meta.lang, meta.voice);
    if (ok) cb(makeWebSpeechHandledPayload(), null);
    else cb(null, origErr || 'Offline & no voice synthesizer available.');
  }

  function storeVerifiedPcmInVault(meta, pcmBytes, sr) {
    try {
      if (pcmBytes.byteLength % 2 !== 0) pcmBytes = pcmBytes.subarray(0, pcmBytes.byteLength - 1);
      if (TELC.Audio && TELC.Audio.isValidSpeechPcm && !TELC.Audio.isValidSpeechPcm(pcmBytes, sr, meta.coreText)) return;
      var alignedBuf = pcmBytes.buffer.slice(pcmBytes.byteOffset, pcmBytes.byteOffset + pcmBytes.byteLength);
      var adpcm = encodePcm16ToAdpcm(alignedBuf);
      idbPut('clips', {
        key: meta.key,
        voice: meta.voice,
        lang: meta.lang,
        preview: meta.coreText.slice(0, 72),
        sampleRate: sr,
        origBytes: pcmBytes.byteLength,
        adpcm: adpcm,
        ts: Date.now()
      }).then(function () {
        prefs.cloudSaves = (Number(prefs.cloudSaves) || 0) + 1;
        savePrefs();
        ui.clipCount++;
        ui.totalCompressedBytes += adpcm.byteLength;
        ui.rawSavedBytes += Math.max(0, pcmBytes.byteLength - adpcm.byteLength);
        scheduleClipsLruPrune();
      });
    } catch (e) {}
  }

  /* =====================================================================
     4. 4-STAGE WATERFALL INTERCEPTOR ON `TELC.callGeminiTTS`
        Stage 1 (Validated Vault) -> Stage 2A (Google Cloud TTS 1M–4M Free)
        -> Stage 2B (Gemini 2.5 Preview TTS w/ 6h 429 Skip) -> Stage 3 (GC-Pinned OS Neural)
     ===================================================================== */
  function installCallGeminiTtsInterceptor() {
    if (typeof TELC.callGeminiTTS !== 'function' || TELC.callGeminiTTS._v241HybridWrapped) return;
    var origCallGeminiTTS = TELC.callGeminiTTS;

    var wrappedCallGeminiTTS = function (body, cb, optSilentPrewarm) {
      var skipBrowserSpeech = Boolean(optSilentPrewarm || (body && body._sfSkipBrowserSpeech));
      var cleanBody = body;
      var voiceTok38 = body && body._sfVoiceToken;
      if (body && (body._sfSkipBrowserSpeech || body._sfVoiceToken)) {
        cleanBody = {};
        Object.keys(body).forEach(function (k) { if (k !== '_sfSkipBrowserSpeech' && k !== '_sfVoiceToken') cleanBody[k] = body[k]; });
      }
      var meta = extractPromptAndVoiceFromBody(voiceTok38 ? Object.assign({ _sfVoiceToken: voiceTok38 }, cleanBody) : cleanBody);

      /* STAGE 1: Validated Compressed IndexedDB Vault (<5ms, 0 API quota) */
      idbGet('clips', meta.key).then(function (hit) {
        if (hit && (hit.adpcm || hit.rawBuf)) {
          if (hit.adpcm) {
            var pcmBuf = decodeAdpcmToPcm16(hit.adpcm);
            var validPcm = !TELC.Audio || !TELC.Audio.isValidSpeechPcm || TELC.Audio.isValidSpeechPcm(pcmBuf, hit.sampleRate || 24000, meta.coreText);
            if (validPcm) {
              touchClipHitAsync(hit);
              prefs.vaultHits = (Number(prefs.vaultHits) || 0) + 1;
              savePrefs();
              var b64 = bytesToBase64(new Uint8Array(pcmBuf));
              cb(buildSyntheticGeminiPayload(b64, 'audio/pcm;rate=' + (hit.sampleRate || 24000)), null);
              return;
            }
          } else if (hit.rawBuf) {
            var validWav = !TELC.Audio || !TELC.Audio.isValidSpeechWav || TELC.Audio.isValidSpeechWav(hit.rawBuf, meta.coreText);
            if (validWav) {
              touchClipHitAsync(hit);
              prefs.vaultHits = (Number(prefs.vaultHits) || 0) + 1;
              savePrefs();
              cb(buildSyntheticGeminiPayload(bytesToBase64(new Uint8Array(hit.rawBuf)), hit.mimeType || 'audio/wav'), null);
              return;
            }
          }
        }

        var isOffline = (typeof navigator !== 'undefined' && navigator.onLine === false);
        var hasCloudKey = Boolean(resolveCloudTtsApiKey());
        var hasGemKey = Boolean(TELC.hasPersonalKey && TELC.hasPersonalKey());
        if (prefs.routingMode === 'offline_strict' || isOffline || (!hasCloudKey && !hasGemKey)) {
          if (optSilentPrewarm) { cb(null, 'Offline / Strict Local mode'); return; }
          runTier3OfflineSynthesis(meta, cb, skipBrowserSpeech, 'OFFLINE_OR_NO_KEY');
          return;
        }

        /* STAGE 2A: Dedicated Google Cloud Text-to-Speech API (1M–4M Free Chars/Mo, <220ms) */
        callDedicatedGoogleCloudTTS(meta, false, function (cloudRes, cloudErr) {
          if (cloudRes && cloudRes.b64Pcm) {
            storeVerifiedPcmInVault(meta, cloudRes.pcmBytes, cloudRes.sampleRate || 24000);
            cb(buildSyntheticGeminiPayload(cloudRes.b64Pcm, 'audio/pcm;rate=' + (cloudRes.sampleRate || 24000)), null);
            return;
          }

          /* STAGE 2B: Verified Gemini 2.5 Flash Preview TTS (instant <1ms skip if 10/day Free quota used) */
          if (!hasGemKey) {
            if (optSilentPrewarm) { cb(null, cloudErr || 'No Gemini key'); return; }
            runTier3OfflineSynthesis(meta, cb, skipBrowserSpeech, cloudErr || 'NO_KEY');
            return;
          }
          origCallGeminiTTS.call(TELC, cleanBody, function (resp, err) {
            var parts = resp && resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts;
            var inlPart = Array.isArray(parts) ? parts.filter(function (p) { return p && p.inlineData && p.inlineData.data; })[0] : null;
            var inl = inlPart && inlPart.inlineData;

            if (err || !inl || !inl.data) {
              if (optSilentPrewarm) { cb(null, err || 'Empty TTS response'); return; }
              runTier3OfflineSynthesis(meta, cb, skipBrowserSpeech, err || 'Empty TTS response');
              return;
            }

            var mime = String(inl.mimeType || 'audio/pcm;rate=24000');
            var rawBytes = base64ToBytes(inl.data);
            var srMatch = /rate=(\d+)/i.exec(mime);
            var sr = srMatch ? Number(srMatch[1]) : 24000;
            var valid = /pcm/i.test(mime)
              ? (!TELC.Audio || !TELC.Audio.isValidSpeechPcm || TELC.Audio.isValidSpeechPcm(rawBytes, sr, meta.coreText))
              : (!TELC.Audio || !TELC.Audio.isValidSpeechWav || TELC.Audio.isValidSpeechWav(rawBytes, meta.coreText));
            if (!valid) {
              if (optSilentPrewarm) { cb(null, 'Rejected short/corrupted TTS audio'); return; }
              runTier3OfflineSynthesis(meta, cb, skipBrowserSpeech, 'SHORT_AUDIO');
              return;
            }
            if (/pcm/i.test(mime)) {
              storeVerifiedPcmInVault(meta, rawBytes, sr);
            }
            cb(resp, null);
          });
        });
      });
    };

    wrappedCallGeminiTTS._v241HybridWrapped = true;
    wrappedCallGeminiTTS._orig = origCallGeminiTTS;
    TELC.callGeminiTTS = wrappedCallGeminiTTS;
  }

  /* =====================================================================
     5. PRE-WARM BATCH QUEUE (TODAY'S GERMAN + 3-SLOT BIBLE AUDIO)
     ===================================================================== */
  function collectTodaysPrewarmItems() {
    var st = TELC.state || {};
    var queue = [];
    var seen = {};
    function pushItem(text, voice, isEnglish) {
      var clean = String(text || '').trim();
      if (!clean || clean.length < 3) return;
      var sig = voice + '::' + clean;
      if (seen[sig]) return;
      seen[sig] = 1;
      queue.push({
        voice: voice,
        prompt: TELC.buildVerbatimTtsPrompt ? TELC.buildVerbatimTtsPrompt(clean, isEnglish) : clean
      });
    }

    /* 1. Words in Orbit (Visual Anki Vocab) */
    if (TELC.VocabStudio && typeof TELC.VocabStudio.getAllWords === 'function') {
      var orbitIds = st.vocabOrbitIds || [];
      var allW = TELC.VocabStudio.getAllWords();
      allW.filter(function (w) { return w && orbitIds.indexOf(w.id) !== -1; }).slice(0, 8).forEach(function (w, idx) {
        var art = w.g === 'm' ? 'der ' : (w.g === 'f' ? 'die ' : (w.g === 'n' ? 'das ' : ''));
        var plainS1 = TELC.stripColorTags ? TELC.stripColorTags(w.s1 || '') : String(w.s1 || '').replace(/\{[a-z]+:([^}]+)\}/g, '$1');
        pushItem(art + w.sg + (plainS1 ? ('. ' + plainS1) : ''), idx % 2 === 0 ? 'Kore' : 'Charon', false);
      });
    }

    /* 2. Active Daily AI Grammar Sentences */
    (st.gramAiItems || []).slice(0, 6).forEach(function (it, idx) {
      var plain = TELC.stripColorTags ? TELC.stripColorTags(it.tagged || '') : '';
      if (plain) pushItem(plain, idx % 2 === 0 ? 'Kore' : 'Charon', false);
    });

    /* 3. Active Speaking Academy Scenario Building Blocks */
    if (TELC.SpeakingStudio && Array.isArray(TELC.SpeakingStudio.SCENARIOS)) {
      var curScenId = st.spkActiveScenarioId;
      var scen = TELC.SpeakingStudio.SCENARIOS.filter(function (s) { return s && s.id === curScenId; })[0] || TELC.SpeakingStudio.SCENARIOS[0];
      if (scen && Array.isArray(scen.blocks)) {
        scen.blocks.slice(0, 4).forEach(function (b) {
          if (b && b.dePlain) pushItem(b.dePlain, scen.partner === 'lukas' ? 'Charon' : 'Kore', false);
        });
      }
    }

    return queue.slice(0, 18);
  }

  function runPrewarmTodayQueue() {
    if (ui.prewarmRunning) return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey()) && !resolveCloudTtsApiKey()) {
      TELC.showToast('Connect Cloud TTS or Gemini Key First', 'Add your Gemini API key in Settings to pre-warm HD audio for offline use.', false);
      return;
    }
    installCallGeminiTtsInterceptor();
    var list = collectTodaysPrewarmItems();
    if (!list.length) {
      TELC.showToast('Nothing Queued to Pre-Warm', 'Open Visual Anki or Grammar first, or play any clip to cache it.', false);
      return;
    }

    ui.prewarmRunning = true;
    ui.prewarmDone = 0;
    ui.prewarmTotal = list.length;
    TELC.renderMain();

    var idx = 0;
    function nextStep() {
      if (idx >= list.length) {
        ui.prewarmRunning = false;
        refreshVaultTelemetry();
        TELC.renderMain();
        TELC.showToast('✅ Offline Audio Pre-Warmed!', list.length + ' German & study clips cached locally in compressed vault.', false);
        return;
      }
      var item = list[idx++];
      var body = {
        contents: [{ parts: [{ text: item.prompt }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: item.voice } } }
        }
      };
      var meta = extractPromptAndVoiceFromBody(body);
      idbGet('clips', meta.key).then(function (existing) {
        if (existing) {
          ui.prewarmDone = idx;
          if (TELC.state && TELC.state.activeTab === 'settings') TELC.renderMain();
          setTimeout(nextStep, 25);
          return;
        }
        TELC.callGeminiTTS(body, function () {
          ui.prewarmDone = idx;
          if (TELC.state && TELC.state.activeTab === 'settings') TELC.renderMain();
          setTimeout(nextStep, 420);
        }, true);
      });
    }
    nextStep();
  }

  /* =====================================================================
     6. CROSS-DEVICE AUDIO VAULT SYNC (GITHUB `/audio-cache/` + `.sftts`)
     ===================================================================== */
  function loadIsolatedGithubCfg() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null;
      return raw ? (JSON.parse(raw) || {}) : {};
    } catch (e) { return {}; }
  }

  function serializeClipsToPackJson(clips) {
    /* Cap synced pack to 120 most recent clips (~3.5 MB base64) so GitHub Contents API stays fast */
    var sorted = clips.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).slice(0, 120);
    return {
      format: 'standfest-hybrid-tts-pack-v1',
      exportedAt: Date.now(),
      count: sorted.length,
      clips: sorted.map(function (c) {
        return {
          key: c.key,
          voice: c.voice || 'Kore',
          lang: c.lang || 'de-DE',
          preview: c.preview || '',
          sampleRate: c.sampleRate || 24000,
          mimeType: c.mimeType || '',
          origBytes: c.origBytes || 0,
          ts: c.ts || Date.now(),
          adpcmB64: c.adpcm ? bytesToBase64(c.adpcm) : '',
          rawB64: (!c.adpcm && c.rawBuf) ? bytesToBase64(c.rawBuf) : ''
        };
      })
    };
  }

  function mergePackJsonIntoVault(packObj) {
    var incoming = (packObj && Array.isArray(packObj.clips)) ? packObj.clips : [];
    if (!incoming.length) return Promise.resolve(0);
    return idbGetAll('clips').then(function (localClips) {
      var localMap = {};
      localClips.forEach(function (c) { if (c && c.key) localMap[c.key] = 1; });
      var added = 0;
      var chain = Promise.resolve();
      incoming.forEach(function (item) {
        if (!item || !item.key || localMap[item.key]) return;
        var rec = {
          key: item.key,
          voice: item.voice || 'Kore',
          lang: item.lang || 'de-DE',
          preview: item.preview || '',
          sampleRate: item.sampleRate || 24000,
          mimeType: item.mimeType || '',
          origBytes: item.origBytes || 0,
          ts: item.ts || Date.now()
        };
        if (item.adpcmB64) rec.adpcm = base64ToBytes(item.adpcmB64);
        else if (item.rawB64) rec.rawBuf = base64ToBytes(item.rawB64);
        else return;
        added++;
        chain = chain.then(function () { return idbPut('clips', rec); });
      });
      return chain.then(function () { return added; });
    });
  }

  function syncAudioVaultViaGithub() {
    if (ui.syncBusy) return;
    var c = loadIsolatedGithubCfg();
    if (!c.token || !c.owner || !c.repo) {
      TELC.showToast('Connect GitHub Cloud Sync First', 'Configure your repo & PAT in Settings → Cloud Sync (or use Export/Import Pack below).', false);
      return;
    }
    ui.syncBusy = true;
    TELC.renderMain();

    var relPath = 'audio-cache/standfest-tts-pack-v1.json';
    var branch = c.branch || 'main';
    var apiBase = 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + relPath;
    var headers = {
      'Authorization': 'Bearer ' + c.token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };

    var remoteSha = '';
    var pulledCount = 0;

    window.fetch(apiBase + '?ref=' + encodeURIComponent(branch) + '&_t=' + Date.now(), { method: 'GET', headers: headers })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (remoteMeta) {
        if (!remoteMeta) return 0;
        remoteSha = remoteMeta.sha || '';
        if (remoteMeta.content) {
          var rawJson = new TextDecoder().decode(base64ToBytes(remoteMeta.content));
          return mergePackJsonIntoVault(JSON.parse(rawJson));
        }
        if (remoteMeta.download_url) {
          return window.fetch(remoteMeta.download_url).then(function (rr) { return rr.json(); }).then(mergePackJsonIntoVault);
        }
        return 0;
      })
      .then(function (addedFromRemote) {
        pulledCount = addedFromRemote || 0;
        return idbGetAll('clips');
      })
      .then(function (allMergedClips) {
        var pack = serializeClipsToPackJson(allMergedClips);
        var jsonStr = JSON.stringify(pack);
        var utf8 = new TextEncoder().encode(jsonStr);
        var body = {
          message: 'Standfest Hybrid TTS Audio Cache Sync (' + pack.count + ' compressed clips)',
          content: bytesToBase64(utf8),
          branch: branch
        };
        if (remoteSha) body.sha = remoteSha;
        return window.fetch(apiBase, {
          method: 'PUT',
          headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
          body: JSON.stringify(body)
        }).then(function (putR) {
          if (!putR.ok) throw new Error('GitHub PUT HTTP ' + putR.status);
          return pack.count;
        });
      })
      .then(function (totalSynced) {
        ui.syncBusy = false;
        var tStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        prefs.lastAudioSyncMsg = tStr + ' • Pulled +' + pulledCount + ' new • Synced ' + totalSynced + ' clips ✓';
        savePrefs();
        refreshVaultTelemetry();
        TELC.renderMain();
        TELC.showToast('☁️ Audio Vault Synced Across Devices!', prefs.lastAudioSyncMsg, false);
      })
      .catch(function (err) {
        ui.syncBusy = false;
        prefs.lastAudioSyncMsg = 'Sync Notice: ' + (err && err.message ? err.message : String(err));
        savePrefs();
        TELC.renderMain();
        TELC.showToast('Audio Cache Sync Notice', prefs.lastAudioSyncMsg, false);
      });
  }

  function exportPortableAudioPack() {
    idbGetAll('clips').then(function (clips) {
      if (!clips.length) {
        TELC.showToast('Vault Empty', 'Play or Pre-Warm a few German / Bible clips first.', false);
        return;
      }
      var pack = serializeClipsToPackJson(clips);
      var blob = new Blob([JSON.stringify(pack)], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'standfest-audio-vault-' + new Date().toISOString().slice(0, 10) + '.sftts.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      TELC.showToast('📦 Exported Portable Audio Pack', pack.count + ' compressed clips ready for Google Drive / Phone import.', false);
    });
  }

  /* =====================================================================
     7. ON-DEMAND PIPER `.ONNX` VOICE PACK DOWNLOADER & VENDOR HELPER
     ===================================================================== */
  function fetchArrayBufferWithProgress(url, onPct) {
    return window.fetch(url).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      var total = Number(resp.headers.get('Content-Length')) || 0;
      if (!resp.body || !resp.body.getReader) {
        return resp.arrayBuffer();
      }
      var reader = resp.body.getReader();
      var chunks = [], loaded = 0;
      function pump() {
        return reader.read().then(function (res) {
          if (res.done) {
            var out = new Uint8Array(loaded), off = 0;
            chunks.forEach(function (c) { out.set(c, off); off += c.byteLength; });
            return out.buffer;
          }
          chunks.push(res.value);
          loaded += res.value.byteLength;
          if (total > 0 && onPct) onPct(Math.min(99, Math.round((loaded / total) * 100)));
          return pump();
        });
      }
      return pump();
    });
  }

  function downloadPiperVoicePack(packId) {
    if (ui.dlBusyId) return;
    var meta = PIPER_VOICE_CATALOG.filter(function (v) { return v.id === packId; })[0];
    if (!meta) return;

    ui.dlBusyId = packId;
    ui.dlPct = 1;
    TELC.renderMain();

    var cfgJson = null;
    window.fetch(meta.jsonUrl).then(function (r) {
      if (!r.ok) throw new Error('Config HTTP ' + r.status);
      return r.json();
    }).then(function (js) {
      cfgJson = js;
      return fetchArrayBufferWithProgress(meta.onnxUrl, function (pct) {
        if (pct !== ui.dlPct && pct % 5 === 0) {
          ui.dlPct = pct;
          var barEl = document.getElementById('ht38-dl-bar-' + packId);
          if (barEl) barEl.style.width = pct + '%';
          var txtEl = document.getElementById('ht38-dl-txt-' + packId);
          if (txtEl) txtEl.textContent = pct + '%';
        }
      });
    }).then(function (onnxBuf) {
      return idbPut('models', {
        id: packId,
        label: meta.label,
        lang: meta.lang,
        configJson: cfgJson,
        onnxBuf: onnxBuf,
        ts: Date.now()
      });
    }).then(function () {
      ui.dlBusyId = '';
      ui.dlPct = 0;
      refreshVaultTelemetry();
      TELC.renderMain();
      TELC.showToast('🎙️ Offline Neural Voice Installed!', meta.label + ' stored in IndexedDB.', false);
    }).catch(function (err) {
      ui.dlBusyId = '';
      ui.dlPct = 0;
      TELC.renderMain();
      TELC.showToast('Voice Download Notice', err && err.message ? err.message : String(err), false);
    });
  }

  function downloadVendorWasmSetupScript() {
    var py = [
      '#!/usr/bin/env python3',
      '# Downloads self-hosted ONNX Runtime WebAssembly files into ./vendor/tts/ for Strict-CSP Piper TTS.',
      'from pathlib import Path',
      'import urllib.request',
      '',
      'BASE = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/"',
      'FILES = ["ort.min.js", "ort-wasm-simd-threaded.wasm", "ort-wasm-simd-threaded.mjs", "ort-wasm.wasm"]',
      'dest = Path("vendor") / "tts"',
      'dest.mkdir(parents=True, exist_ok=True)',
      'for fn in FILES:',
      '    print(f"Downloading {fn}...")',
      '    urllib.request.urlretrieve(BASE + fn, dest / fn)',
      'print("Done! Upload ./vendor/tts/ to your Standfest repo for 100% self-hosted WASM inference.")',
      ''
    ].join('\n');
    var blob = new Blob([py], { type: 'text/x-python;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'fetch_standfest_onnx_wasm.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    TELC.showToast('⬇️ Downloaded fetch_standfest_onnx_wasm.py', 'Run once in your project folder to populate ./vendor/tts/ with ONNX Runtime WASM.', false);
  }

  /* =====================================================================
     8. SETTINGS STUDIO PANEL (`hybrid_tts` inside Domain 3)
     ===================================================================== */
  function fmtMb(bytes) {
    return ((Number(bytes) || 0) / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function renderHybridTtsSettingsPanel() {
    getPiperWorker();
    var hitTotal = (Number(prefs.vaultHits) || 0) + (Number(prefs.cloudSaves) || 0);
    var hitRate = hitTotal > 0 ? Math.round(((Number(prefs.vaultHits) || 0) / hitTotal) * 100) : 0;

    return '<div class="space-y-3 text-xs">' +
      /* 1. 3-Tier Architecture Status & Routing Mode */
      '<div class="cd !border-indigo-300 bg-gradient-to-br from-indigo-50/75 via-white to-emerald-50/45 space-y-2.5">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white font-extrabold">🔊 3-TIER HYBRID LOCAL-FIRST TTS</span>' +
              '<span class="tg bg-emerald-100 text-emerald-950 border border-emerald-300">' + ui.clipCount + ' Cached Clips (' + fmtMb(ui.totalCompressedBytes) + ')</span>' +
              '<span class="tg bg-amber-100 text-amber-950">Saved ' + fmtMb(ui.rawSavedBytes) + ' (4:1 ADPCM)</span>' +
            '</div>' +
            '<h3 class="text-sm font-extrabold text-slate-900 mt-1.5">Offline-First Audio Vault &amp; Neural Voice Router</h3>' +
            '<p class="text-[11px] text-slate-600">Tier 1: &lt;5ms Local Vault (' + hitRate + '% cache hit rate, ' + (prefs.vaultHits || 0) + ' hits) &rarr; Tier 2: Gemini HD Auto-Cache &rarr; Tier 3: Offline Neural Worker.</p>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5 shrink-0">' +
            '<button type="button" data-act="ht38-set-mode" data-m="hybrid" class="' + (prefs.routingMode !== 'offline_strict' ? 'bp' : 'bg') + ' !py-1.5 !px-3">⚡ Smart Hybrid</button>' +
            '<button type="button" data-act="ht38-set-mode" data-m="offline_strict" class="' + (prefs.routingMode === 'offline_strict' ? 'bd' : 'bg') + ' !py-1.5 !px-3">🔒 Strict Offline-Only</button>' +
          '</div>' +
        '</div>' +

        /* Pre-Warm Today's Queue Bar + Boot Auto-Prewarm Toggle */
        '<div class="pt-2 border-t border-indigo-200/70 flex flex-wrap items-center justify-between gap-2">' +
          '<div class="space-y-1">' +
            '<div class="text-[11px] text-slate-700"><strong>🔄 Pre-Warm Today&rsquo;s Study Queue:</strong> Synthesize &amp; compress uncached Words in Orbit, Grammar &amp; Speaking sentences ahead of commutes.</div>' +
            '<label class="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-900 cursor-pointer"><input type="checkbox" data-ht38-autoprewarm="1" ' + (prefs.autoPrewarm ? 'checked' : '') + ' /> Auto-prewarm active sentences in background on startup</label>' +
          '</div>' +
          '<button type="button" data-act="ht38-prewarm-now" class="ba !py-1.5 !px-3 shrink-0">' +
            (ui.prewarmRunning ? ('⏳ Pre-Warming ' + ui.prewarmDone + '/' + ui.prewarmTotal + '…') : '🔄 Pre-Warm Today\'s Audio') +
          '</button>' +
        '</div>' +
      '</div>' +

      /* 1B. Dedicated Google Cloud Text-to-Speech API Vault (Stage 2A: 1M–4M Free Chars/Mo) */
      '<div class="cd !border-emerald-300 bg-emerald-50/35 space-y-2.5">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-emerald-600 text-white font-extrabold">🎙️ STAGE 2A: GOOGLE CLOUD TEXT-TO-SPEECH API</span>' +
              '<span class="tg bg-white border border-emerald-300 text-emerald-950">1,000,000 – 4,000,000 Free Chars / Month</span>' +
              (resolveCloudTtsApiKey()
                ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ Standard AIza… Cloud Key Detected</span>'
                : '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">🔑 Needs Cloud Console AIza… Key in Box #1</span>') +
            '</div>' +
            '<h4 class="text-sm font-extrabold text-slate-900 mt-1">Eliminate AI Studio&rsquo;s 10-Request/Day Preview TTS Quota Limit</h4>' +
            '<p class="text-[11px] text-slate-600"><strong>Note on 2026 Google Keys:</strong> Keys created in <em>aistudio.google.com</em> (<code>AQ…</code>) are Gemini-only and return <em>&ldquo;API keys are not supported&rdquo;</em> on Cloud TTS. Instead, open <strong>Google Cloud Console &rarr; APIs &amp; Services &rarr; Credentials &rarr; + Create Credentials &rarr; API key</strong> (starts with <code>AIza…</code>, restrict to <em>Cloud Text-to-Speech API</em>) and paste it into Box #1 below!</p>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
            '<button type="button" data-act="ht38-cloud-test" class="bp !bg-emerald-600 !py-1.5 !px-3">⚡ Test Cloud TTS</button>' +
            '<button type="button" data-act="ht38-purge-short" class="bg !py-1.5 !px-2.5" title="Scan &amp; delete any short/corrupted (<0.45s) audio clips">🧹 Clean Short Clips</button>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' +
          '<div><label class="block font-extrabold text-slate-800 mb-1">1. Google Cloud Console TTS API Key (Starts with AIza…)</label>' +
            '<div class="flex gap-1.5"><input id="ht38-cloud-key-in" type="' + (_showCloudTtsKey ? 'text' : 'password') + '" value="' + esc(cloudVault.dedicatedKey || '') + '" placeholder="Paste AIza... key from Google Cloud Console -> Credentials" autocomplete="off" spellcheck="false" class="in font-mono" data-no-stt="1" />' +
            '<button type="button" data-act="ht38-cloud-tog-key" class="bg shrink-0">' + (_showCloudTtsKey ? 'Hide' : 'Show') + '</button></div></div>' +
          '<div><label class="block font-extrabold text-slate-800 mb-1">2. Cloud TTS Voice Quality Tier</label>' +
            '<select id="ht38-cloud-tier-sel" class="sl w-full">' +
              '<option value="neural2" ' + (cloudVault.voiceTier === 'neural2' ? 'selected' : '') + '>⚡ Neural2 HD (1M Free Chars/Mo • Ultra-Fast &lt;200ms)</option>' +
              '<option value="chirp3" ' + (cloudVault.voiceTier === 'chirp3' ? 'selected' : '') + '>✨ Chirp 3: HD Voices (Conversational Studio Realism)</option>' +
              '<option value="wavenet" ' + (cloudVault.voiceTier === 'wavenet' ? 'selected' : '') + '>🛡️ WaveNet HD (4M Free Chars/Mo • Maximum Allowance)</option>' +
            '</select></div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-emerald-200/70">' +
          '<div class="flex flex-wrap items-center gap-3">' +
            '<label class="inline-flex items-center gap-1.5 font-bold text-slate-800 cursor-pointer"><input id="ht38-cloud-en" type="checkbox" ' + (cloudVault.enabled !== false ? 'checked' : '') + ' /> Enable Stage 2A Cloud TTS</label>' +
            '<label class="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer"><input id="ht38-cloud-reuse" type="checkbox" ' + (cloudVault.reuseGeminiKey !== false ? 'checked' : '') + ' /> Also check Drive / Gemini slots for an AIza… key if Box #1 is blank</label>' +
          '</div>' +
          '<button type="button" data-act="ht38-cloud-save" class="bd !py-1 !px-3">💾 Save Cloud TTS Settings</button>' +
        '</div>' +
        '<div class="text-[11px] font-bold text-emerald-950 bg-white/85 border border-emerald-200 rounded-lg px-2.5 py-1.5">Status: ' + esc(detectIncompatibleKeyReason() ? ('🔑 ' + detectIncompatibleKeyReason()) : (cloudVault.lastStatus || 'Ready')) + '</div>' +
      '</div>' +

      /* 1C. Master Voice Casting & Live Audition Studio (v24.3.5) */
      (function renderMasterVoiceCastingCard() {
        var VC = TELC.VoiceCasting;
        if (!VC) return '';
        var cp = VC.getPrefs();
        var deOpts = function (selId) {
          return VC.DE_VOICES.map(function (v) {
            return '<option value="' + esc(v.id) + '" ' + (selId === v.id ? 'selected' : '') + '>' + esc(v.label) + '</option>';
          }).join('');
        };
        var enOpts = function (selId) {
          return VC.EN_VOICES.map(function (v) {
            return '<option value="' + esc(v.id) + '" ' + (selId === v.id ? 'selected' : '') + '>' + esc(v.label) + '</option>';
          }).join('');
        };
        var roleRows = [
          ['lukas',    '👨 Lukas — Primary Male & Oral Partner 1', deOpts(cp.lukas)],
          ['julia',    '👩 Julia — Primary Female & Oral Partner 2', deOpts(cp.julia)],
          ['markus',   '👨‍🔧 Markus — Technical / VDE / Beruf Partner', deOpts(cp.markus)],
          ['sabine',   '👩‍💼 Sabine — Articulate Discussion Partner', deOpts(cp.sabine)],
          ['examiner', '🧐 Official telc Examiner (Prüfer / Prüferin)', deOpts(cp.examiner)],
          ['faithHd',  '✝️ Faith Scripture Default Natural HD Voice', enOpts(cp.faithHd)]
        ];
        return '<div class="cd !border-indigo-300 bg-gradient-to-br from-indigo-50/55 via-white to-amber-50/35 space-y-3">' +
          '<div class="flex flex-wrap items-start justify-between gap-2">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-indigo-600 text-white font-extrabold">🎭 MASTER NATURAL VOICE CASTING &amp; AUDITION STUDIO</span>' +
                '<span class="tg bg-emerald-100 text-emerald-950 border border-emerald-300">🌊 WaveNet HD Default (4M Free Chars/Mo)</span>' +
              '</div>' +
              '<h4 class="text-sm font-extrabold text-slate-900 mt-1">Assign Distinct Natural Voices for Oral Exam Personas, Speaking Academy, Study Hub &amp; Faith Scripture</h4>' +
              '<p class="text-[11px] text-slate-600">Every voice uses exact-model <code>ht3_</code> cache keys — changing any voice below takes effect immediately across the entire app.</p>' +
            '</div>' +
            '<button type="button" data-act="vc38-reset-cast" class="bg !py-1 !px-2.5 !text-[11px]">↺ Reset Default Cast</button>' +
          '</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' +
            roleRows.map(function (r) {
              return '<div class="sc !p-2.5 space-y-1">' +
                '<label class="block text-[11px] font-extrabold text-slate-800">' + r[1] + '</label>' +
                '<div class="flex items-center gap-1.5">' +
                  '<select data-vc38-role="' + r[0] + '" class="sl flex-1 min-w-0 !py-1 !text-[11px]">' + r[2] + '</select>' +
                  '<button type="button" data-act="vc38-audition" data-role="' + r[0] + '" class="bp !py-1 !px-2.5 !text-[11px] shrink-0" title="Audition this persona voice">🔊 Test</button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
          '<div class="pt-2 border-t border-indigo-200/70 flex flex-wrap items-center justify-between gap-2">' +
            '<div class="text-[11px] font-extrabold text-slate-800">🔊 App-Wide German Listen Button Mode (Grammar, Anki, Rule Boxes, EPUB &amp; Translator):</div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              [['alternate', '🔄 Alternate Lukas & Julia'], ['male', '👨 Always Lukas'], ['female', '👩 Always Julia']].map(function (m) {
                return '<button type="button" data-act="vc38-listen-mode" data-m="' + m[0] + '" class="' + (cp.listenMode === m[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + m[1] + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>';
      })() +

      /* 2. Cross-Device Compressed Audio Sync (GitHub /audio-cache/ + Google Drive Pack) */
      '<div class="cd space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<div class="text-sm font-extrabold text-slate-900">☁️ Cross-Device Audio Cache Sync (PC &harr; Android Phone)</div>' +
            '<div class="text-[11px] text-slate-500">Syncs compressed clips to <code>/audio-cache/</code> in your GitHub repo (100% separate from fast daily state JSON) or via portable Google Drive packs.</div>' +
          '</div>' +
          '<span class="text-[11px] font-bold text-indigo-800">' + esc(prefs.lastAudioSyncMsg) + '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">' +
          '<div class="flex flex-wrap gap-1.5">' +
            '<button type="button" data-act="ht38-sync-gh" class="bp !py-1.5 !px-3.5">' + (ui.syncBusy ? '⏳ Syncing Audio…' : '☁️ Sync Audio Cache (GitHub)') + '</button>' +
            '<button type="button" data-act="ht38-export-pack" class="bg !py-1.5 !px-3">📦 Export .sftts Pack</button>' +
            '<label class="bg !py-1.5 !px-3 cursor-pointer inline-flex items-center">📥 Import Pack<input id="ht38-import-in" type="file" accept=".json" class="hidden" data-no-stt="1" /></label>' +
          '</div>' +
          (ui.clearAsk
            ? '<div class="flex items-center gap-1"><button type="button" data-act="ht38-clear-yes" class="br !py-1 !px-2.5">Yes, ClearClips</button><button type="button" data-act="ht38-clear-no" class="bg !py-1 !px-2">No</button></div>'
            : '<button type="button" data-act="ht38-clear-ask" class="bg !py-1 !px-2.5 !text-rose-700">🗑️ Clear Clips</button>') +
        '</div>' +
      '</div>' +

      /* 3. Tier 3 Open-Weight Piper VITS ONNX Offline Voice Packs */
      '<div class="cd space-y-2.5 !border-teal-300">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="text-sm font-extrabold text-slate-900">🎙️ Tier 3: Open-Weight Piper VITS ONNX Voice Packs</span>' +
              '<span class="tg ' + (ui.ortReady ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-950') + '">' +
                (ui.ortReady ? '🟢 Local ONNX WASM Active' : '⚡ Browser Neural Ready (Optional WASM Helper →)') +
              '</span>' +
            '</div>' +
            '<div class="text-[11px] text-slate-500">True offline neural generation for novel uncached German &amp; English sentences (CC0 / MIT open-weight voices).</div>' +
          '</div>' +
          '<button type="button" data-act="ht38-dl-wasm-helper" class="bg !py-1 !px-2.5 !text-[11px]" title="Download Python helper to populate ./vendor/tts/ with self-hosted ONNX Runtime WASM">⬇️ Vendor WASM Script</button>' +
        '</div>' +
        '<div class="space-y-2">' +
          PIPER_VOICE_CATALOG.map(function (v) {
            var inst = ui.installedPacks[v.id];
            var isDl = (ui.dlBusyId === v.id);
            return '<div class="sc !p-2.5 flex flex-wrap items-center justify-between gap-2">' +
              '<div class="min-w-0 flex-1">' +
                '<div class="font-extrabold text-slate-900">' + esc(v.label) + '</div>' +
                '<div class="text-[11px] text-slate-500">' +
                  (inst ? ('🟢 Installed in IndexedDB (' + fmtMb(inst.bytes) + ')') : ('Optional download (~' + v.sizeMb + ' MB)')) +
                '</div>' +
                (isDl
                  ? '<div class="w-full h-2 rounded-full bg-slate-200 overflow-hidden mt-1"><div id="ht38-dl-bar-' + esc(v.id) + '" class="h-full bg-indigo-600" style="width:' + ui.dlPct + '%"></div></div>'
                  : '') +
              '</div>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                (isDl
                  ? '<span id="ht38-dl-txt-' + esc(v.id) + '" class="font-mono font-extrabold text-indigo-700">' + ui.dlPct + '%</span>'
                  : '<button type="button" data-act="ht38-test-hd" data-id="' + esc(v.id) + '" class="bg !py-1 !px-2.5 !text-[11px]" title="Test Tier 1/2 Gemini HD Studio Voice">▶ Test HD</button>' +
                    '<button type="button" data-act="ht38-test-voice" data-id="' + esc(v.id) + '" class="bg !py-1 !px-2.5 !text-[11px]" title="Test Tier 3 Offline Piper ONNX / Browser Voice">▶ Test Offline</button>' +
                    '<button type="button" data-act="ht38-dl-pack" data-id="' + esc(v.id) + '" class="' + (inst ? 'bg' : 'bp') + ' !py-1 !px-3 !text-[11px]">' + (inst ? '🔄 Re-Download' : ('⬇️ Download (' + v.sizeMb + ' MB)')) + '</button>') +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* =====================================================================
     9. REGISTER SETTINGS PANEL, ACTIONS & BOOT INTERCEPTOR
     ===================================================================== */
  TELC.SettingsHub = TELC.SettingsHub || {
    panels: {},
    registerPanel: function (id, fn) { if (id && typeof fn === 'function') this.panels[id] = fn; }
  };
  TELC.SettingsHub.registerPanel('hybrid_tts', renderHybridTtsSettingsPanel);

  function synthesizeOfflinePackWav(packId, text, rate, onWavDone) {
    var lang = packId === 'en_devo' ? 'en-GB' : 'de-DE';
    var voice = packId === 'de_lukas' ? 'Charon' : 'Kore';
    runTier3OfflineSynthesis({ coreText: text, lang: lang, voice: packId || voice }, function (payload, err) {
      if (payload && payload._webSpeechHandled) { onWavDone(null, null, true); return; }
      var inl = payload && payload.candidates && payload.candidates[0] && payload.candidates[0].content.parts[0].inlineData;
      if (inl && inl.data) {
        var bytes = base64ToBytes(inl.data);
        onWavDone(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), null, false);
      } else {
        onWavDone(null, err || 'Offline voice unavailable', false);
      }
    }, false);
  }

  TELC.HybridTTS = {
    prewarmToday: runPrewarmTodayQueue,
    syncGithubAudio: syncAudioVaultViaGithub,
    exportPack: exportPortableAudioPack,
    refreshStats: refreshVaultTelemetry,
    getPrefs: function () { return prefs; },
    isPackInstalled: function (pid) { return Boolean(ui.installedPacks && ui.installedPacks[pid]); },
    isOrtReady: function () { getPiperWorker(); return Boolean(ui.ortReady); },
    synthesizeOffline: synthesizeOfflinePackWav,
    hasCloudKey: function () { return Boolean(resolveCloudTtsApiKey()); }
  };

  TELC.registerActions({
    'ht38-set-mode': function (el) {
      prefs.routingMode = el.getAttribute('data-m') === 'offline_strict' ? 'offline_strict' : 'hybrid';
      savePrefs();
      TELC.renderMain();
      TELC.showToast(
        prefs.routingMode === 'offline_strict' ? '🔒 Strict Offline-Only TTS' : '⚡ Smart Hybrid Local-First TTS',
        prefs.routingMode === 'offline_strict' ? 'Uses Local Vault + Offline Voices with zero cloud API calls.' : 'Checks Local Vault first (<5ms), caches Gemini HD when online, and falls back offline.',
        false
      );
    },
    'vc38-reset-cast': function () {
      if (TELC.VoiceCasting) TELC.VoiceCasting.resetDefaults();
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      TELC.renderMain();
      TELC.showToast('↺ Default WaveNet HD Cast Restored', 'Lukas (WaveNet-D), Julia (WaveNet-F), Markus (WaveNet-E), Sabine (WaveNet-A) & Oliver (UK WaveNet-B) active.', false);
    },
    'vc38-listen-mode': function (el) {
      var m = (el && el.getAttribute('data-m')) || 'alternate';
      if (TELC.VoiceCasting) TELC.VoiceCasting.setListenMode(m);
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      TELC.renderMain();
    },
    'vc38-audition': function (el) {
      var role = (el && el.getAttribute('data-role')) || 'lukas';
      var samples = {
        lukas: 'Hallo, ich bin Lukas aus Bremen-Schwachhausen! Wollen wir heute zusammen für die mündliche Prüfung üben?',
        julia: 'Hallo, ich bin Julia! Lass uns gemeinsam überlegen, wie wir das Fest am Wochenende am besten planen.',
        markus: 'Guten Tag, Markus hier. Bevor wir am Schaltschrank arbeiten, prüfen wir allpolig die Spannungsfreiheit.',
        sabine: 'Guten Tag! Das ist ein sehr interessanter Punkt, allerdings sehe ich bei der Planung noch eine Alternative.',
        examiner: 'Guten Tag und herzlich willkommen zur mündlichen Prüfung. Beginnen wir jetzt mit Teil eins.'
      };
      if (role === 'faithHd') {
        var vId = (TELC.VoiceCasting && TELC.VoiceCasting.getPrefs().faithHd) || 'en-GB-Wavenet-B';
        var ctx = (TELC.Audio && TELC.Audio.getContext) ? TELC.Audio.getContext() : null;
        var enSample = 'The Lord is my shepherd; I shall not want. He makes me lie down in green pastures and restores my soul.';
        TELC.callGeminiTTS({
          _sfVoiceToken: vId,
          contents: [{ role: 'user', parts: [{ text: TELC.buildVerbatimTtsPrompt ? TELC.buildVerbatimTtsPrompt(enSample, true) : enSample }] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } } }
        }, function (resp) {
          if (resp && resp._webSpeechHandled) return;
          var inl = resp && resp.candidates && resp.candidates[0] && resp.candidates[0].content.parts[0].inlineData;
          if (ctx && inl && inl.data && TELC.Audio.pcmToAntiClipWav) {
            var wav = TELC.Audio.pcmToAntiClipWav(inl.data, inl.mimeType || '');
            ctx.decodeAudioData(wav.slice(0), function (ab) {
              var src = ctx.createBufferSource(); src.buffer = ab; src.connect(ctx.destination); src.start(ctx.currentTime + 0.03);
            });
          }
        });
        return;
      }
      if (TELC.StudioTTS) TELC.StudioTTS.speak(samples[role] || samples.lukas, 'role:' + role);
    },
    'ht38-cloud-tog-key': function () { _showCloudTtsKey = !_showCloudTtsKey; TELC.renderMain(); },
    'ht38-cloud-save': function () {
      var kEl = document.getElementById('ht38-cloud-key-in');
      var tEl = document.getElementById('ht38-cloud-tier-sel');
      var eEl = document.getElementById('ht38-cloud-en');
      var rEl = document.getElementById('ht38-cloud-reuse');
      if (kEl) cloudVault.dedicatedKey = kEl.value.trim();
      if (tEl) cloudVault.voiceTier = tEl.value || 'neural2';
      if (eEl) cloudVault.enabled = Boolean(eEl.checked);
      if (rEl) cloudVault.reuseGeminiKey = Boolean(rEl.checked);
      cloudVault.cooldownUntil = 0;
      cloudVault.lastStatus = 'Saved — tap ⚡ Test Cloud TTS to verify connection.';
      saveCloudTtsVault();
      if (TELC.AiRouterHealth && TELC.AiRouterHealth.clearCooldowns) TELC.AiRouterHealth.clearCooldowns();
      TELC.renderMain();
      TELC.showToast('💾 Cloud TTS Settings Saved', 'Cooldowns cleared & Stage 2A ready.', false);
    },
    'ht38-cloud-test': function () {
      var kEl = document.getElementById('ht38-cloud-key-in'), tEl = document.getElementById('ht38-cloud-tier-sel');
      var eEl = document.getElementById('ht38-cloud-en'), rEl = document.getElementById('ht38-cloud-reuse');
      if (kEl) cloudVault.dedicatedKey = kEl.value.trim();
      if (tEl) cloudVault.voiceTier = tEl.value || 'neural2';
      if (eEl) cloudVault.enabled = Boolean(eEl.checked);
      if (rEl) cloudVault.reuseGeminiKey = Boolean(rEl.checked);
      cloudVault.cooldownUntil = 0;
      saveCloudTtsVault();
      var ctx = (TELC.Audio && TELC.Audio.getContext) ? TELC.Audio.getContext() : null;
      var sample = 'Guten Tag! Die Google Cloud Sprachausgabe läuft jetzt schnell, klar und ohne Unterbrechung.';
      callDedicatedGoogleCloudTTS({ coreText: sample, lang: 'de-DE', voice: 'Charon' }, true, function (res, err) {
        TELC.renderMain();
        if (res && res.b64Pcm && ctx && TELC.Audio.pcmToAntiClipWav) {
          var wav = TELC.Audio.pcmToAntiClipWav(res.b64Pcm, 'audio/pcm;rate=' + (res.sampleRate || 24000));
          ctx.decodeAudioData(wav.slice(0), function (ab) {
            var src = ctx.createBufferSource(); src.buffer = ab; src.connect(ctx.destination); src.start(ctx.currentTime + 0.03);
          });
          TELC.showToast('🟢 Google Cloud TTS Connected!', 'Playing ' + res.voiceUsed + ' (1M+ free chars/mo active).', false);
        } else {
          TELC.showToast('Cloud TTS Setup Notice', String(err || 'Enable Cloud Text-to-Speech API in Google Cloud Console on your API key.'), false);
        }
      });
    },
    'ht38-purge-short': function () { purgeCorruptedShortVaultClips(true); },
    'ht38-prewarm-now': function () { runPrewarmTodayQueue(); },
    'ht38-sync-gh': function () { syncAudioVaultViaGithub(); },
    'ht38-export-pack': function () { exportPortableAudioPack(); },
    'ht38-clear-ask': function () { ui.clearAsk = true; TELC.renderMain(); },
    'ht38-clear-no': function () { ui.clearAsk = false; TELC.renderMain(); },
    'ht38-clear-yes': function () {
      ui.clearAsk = false;
      idbClearStore('clips').then(function () {
        refreshVaultTelemetry();
        TELC.renderMain();
        TELC.showToast('🗑️ Local Audio Clips Cleared', 'Downloaded neural voice models were kept intact.', false);
      });
    },
    'ht38-dl-pack': function (el) {
      downloadPiperVoicePack(el.getAttribute('data-id') || '');
    },
    'ht38-dl-wasm-helper': function () {
      downloadVendorWasmSetupScript();
    },
    'ht38-test-hd': function (el) {
      var pid = el.getAttribute('data-id') || 'de_lukas';
      var isEn = (pid === 'en_devo');
      var sample = isEn
        ? 'Unless the Lord builds the house, those who build it labor in vain.'
        : (pid === 'de_lukas'
            ? 'Guten Tag, ich bin Lukas! Ich prüfe heute den Schutzleiter im Schaltschrank.'
            : 'Hallo, ich bin Julia! Lass uns heute gemeinsam unsere deutschen Sätze üben.');
      if (!isEn && TELC.StudioTTS) {
        TELC.StudioTTS.speak(sample, pid === 'de_lukas' ? 'Charon' : 'Kore');
        return;
      }
      var ctx = (TELC.Audio && TELC.Audio.getContext) ? TELC.Audio.getContext() : null;
      TELC.callGeminiTTS({
        contents: [{ role: 'user', parts: [{ text: TELC.buildVerbatimTtsPrompt ? TELC.buildVerbatimTtsPrompt(sample, true) : sample }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } } }
      }, function (resp) {
        var inl = resp && resp.candidates && resp.candidates[0] && resp.candidates[0].content.parts[0].inlineData;
        if (ctx && inl && inl.data && TELC.Audio.pcmToAntiClipWav) {
          var wav = TELC.Audio.pcmToAntiClipWav(inl.data, inl.mimeType || '');
          ctx.decodeAudioData(wav.slice(0), function (ab) {
            var src = ctx.createBufferSource(); src.buffer = ab; src.connect(ctx.destination); src.start(ctx.currentTime + 0.04);
          });
        }
      });
    },
    'ht38-test-voice': function (el) {
      var pid = el.getAttribute('data-id') || 'de_lukas';
      var isEn = (pid === 'en_devo');
      var sample = isEn
        ? 'Unless the Lord builds the house, those who build it labor in vain.'
        : (pid === 'de_lukas'
            ? 'Guten Tag, ich bin Lukas! Ich prüfe heute den Schutzleiter im Schaltschrank.'
            : 'Hallo, ich bin Julia! Lass uns heute gemeinsam unsere deutschen Sätze üben.');
      var ctx = (TELC.Audio && TELC.Audio.getContext) ? TELC.Audio.getContext() : null;
      var usingPiper = Boolean(ui.ortReady && ui.installedPacks && ui.installedPacks[pid]);
      TELC.showToast(
        usingPiper ? ('🎙️ Testing Offline Piper ONNX (' + (pid === 'de_lukas' ? 'Lukas' : pid === 'de_julia' ? 'Julia' : 'Alba') + ')') : ('🗣️ Testing Offline Browser Neural (' + (pid === 'de_lukas' ? 'Male' : 'Female') + ')'),
        usingPiper ? 'Synthesizing 100% locally via WebAssembly VITS model…' : (!ui.installedPacks[pid] ? 'Download the voice pack to use Piper ONNX offline.' : 'Loading local ONNX runtime…'),
        false
      );
      runTier3OfflineSynthesis({
        coreText: sample,
        lang: isEn ? 'en-GB' : 'de-DE',
        voice: pid
      }, function (payload) {
        if (payload && payload._webSpeechHandled) return;
        var inl = payload && payload.candidates && payload.candidates[0] && payload.candidates[0].content.parts[0].inlineData;
        if (ctx && inl && inl.data && inl.data.length > 600) {
          var wavBytes = base64ToBytes(inl.data);
          var sliceBuf = wavBytes.buffer.slice(wavBytes.byteOffset, wavBytes.byteOffset + wavBytes.byteLength);
          var launch = function () {
            ctx.decodeAudioData(sliceBuf, function (ab) {
              var src = ctx.createBufferSource(); src.buffer = ab; src.connect(ctx.destination); src.start(ctx.currentTime + 0.04);
            });
          };
          if (ctx.state === 'suspended') ctx.resume().then(function () { setTimeout(launch, 140); }).catch(launch);
          else launch();
        }
      });
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.hasAttribute('data-ht38-autoprewarm')) {
      prefs.autoPrewarm = Boolean(t.checked);
      savePrefs();
      return;
    }
    if (!t || t.id !== 'ht38-import-in' || !t.files || !t.files[0]) return;
    var file = t.files[0];
    var reader = new FileReader();
    reader.addEventListener('load', function () {
      try {
        var obj = JSON.parse(String(reader.result || '{}'));
        mergePackJsonIntoVault(obj).then(function (added) {
          refreshVaultTelemetry();
          TELC.renderMain();
          TELC.showToast('📥 Imported Audio Pack!', 'Added ' + added + ' new compressed audio clip(s) to local vault.', false);
        });
      } catch (e) {
        TELC.showToast('Import Error', 'Selected file is not a valid .sftts.json audio pack.', false);
      }
    });
    reader.readAsText(file);
  });

  installCallGeminiTtsInterceptor();
  setTimeout(function () {
    installCallGeminiTtsInterceptor();
    getPiperWorker();
    try {
      if (window.localStorage && !window.localStorage.getItem('telc_purged_ht1_clips_v2431')) {
        idbClearStore('clips').then(function () {
          try { window.localStorage.setItem('telc_purged_ht1_clips_v2431', '1'); } catch (e) {}
          refreshVaultTelemetry();
        });
        return;
      }
    } catch (e) {}
    try {
      if (window.localStorage && !window.localStorage.getItem('telc_purged_tss_v2433')) {
        window.localStorage.setItem('telc_purged_tss_v2433', '1');
        purgeCorruptedShortVaultClips(false);
        return;
      }
    } catch (e) {}
    try {
      if (window.localStorage && !window.localStorage.getItem('telc_purged_und_ht2_v2435')) {
        window.localStorage.setItem('telc_purged_und_ht2_v2435', '1');
        if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
        if (TELC.Audio && TELC.Audio.clearRamClips) TELC.Audio.clearRamClips();
        idbClearStore('clips').then(function () { refreshVaultTelemetry(); });
        return;
      }
    } catch (e) {}
    refreshVaultTelemetry();
  }, 80);
})();
