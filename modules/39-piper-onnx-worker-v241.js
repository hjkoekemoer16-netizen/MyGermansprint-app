/* =====================================================================
   MODULE 39 (Standfest v24.1): DEDICATED PIPER VITS ONNX WEB WORKER
   - Runs 100% Off-Main-Thread under Strict-CSP (`script-src 'self' 'wasm-unsafe-eval'`)
   - Uses local `./vendor/tts/ort.min.js` + cached `.onnx` & `.onnx.json`
     ArrayBuffers transferred from IndexedDB (`telc_hybrid_tts_vault_v1`)
   - Includes a Built-In German (`de-DE`) & English (`en-GB`/`en-US`)
     Rule-Based IPA Phoneme Mapper so VITS synthesis works even without
     an external `espeak-ng.wasm` binary!
   ===================================================================== */
/* __V241_MP2_PIPER_ONNX_WORKER__ */
(function () {
  'use strict';

  var ortLoaded = false;
  var ortLoadTried = false;
  var sessionsByPack = {};
  var configsByPack = {};

  function ensureOrtRuntime() {
    if (ortLoaded && typeof self.ort !== 'undefined') return true;
    if (ortLoadTried) return Boolean(typeof self.ort !== 'undefined');
    ortLoadTried = true;
    try {
      self.importScripts('../vendor/tts/ort.min.js');
      if (typeof self.ort !== 'undefined') {
        self.ort.env.wasm.wasmPaths = '../vendor/tts/';
        self.ort.env.wasm.numThreads = 1;
        ortLoaded = true;
        return true;
      }
    } catch (e) {}
    return false;
  }

  /* Lightweight German & English Grapheme -> IPA Mapper compatible with Piper's phoneme_id_map */
  function textToIpaChars(text, lang) {
    var s = String(text || '').trim().toLowerCase();
    if (!s) return [];
    var isDe = /^de/i.test(lang || 'de');

    if (isDe) {
      s = s
        .replace(/sch/g, 'ʃ')
        .replace(/tsch/g, 'tʃ')
        .replace(/ch/g, 'ç')
        .replace(/ck/g, 'k')
        .replace(/qu/g, 'kv')
        .replace(/ph/g, 'f')
        .replace(/th/g, 't')
        .replace(/ß/g, 's')
        .replace(/äu|eu/g, 'ɔʏ')
        .replace(/ei|ai/g, 'aɪ')
        .replace(/au/g, 'aʊ')
        .replace(/ie/g, 'iː')
        .replace(/äh/g, 'ɛː')
        .replace(/öh/g, 'øː')
        .replace(/üh/g, 'yː')
        .replace(/ah/g, 'aː')
        .replace(/eh/g, 'eː')
        .replace(/oh/g, 'oː')
        .replace(/uh/g, 'uː')
        .replace(/ä/g, 'ɛ')
        .replace(/ö/g, 'ø')
        .replace(/ü/g, 'y')
        .replace(/\bsp/g, 'ʃp')
        .replace(/\bst/g, 'ʃt')
        .replace(/ng/g, 'ŋ')
        .replace(/z/g, 'ts')
        .replace(/w/g, 'v')
        .replace(/v/g, 'f')
        .replace(/j/g, 'j')
        .replace(/r\b/g, 'ɐ');
    } else {
      s = s
        .replace(/tion\b/g, 'ʃən')
        .replace(/sh/g, 'ʃ')
        .replace(/ch/g, 'tʃ')
        .replace(/th/g, 'ð')
        .replace(/ph/g, 'f')
        .replace(/ng/g, 'ŋ')
        .replace(/ee|ea/g, 'iː')
        .replace(/oo/g, 'uː')
        .replace(/ou|ow/g, 'aʊ')
        .replace(/oi|oy/g, 'ɔɪ')
        .replace(/ai|ay/g, 'eɪ')
        .replace(/igh/g, 'aɪ')
        .replace(/ar/g, 'ɑː')
        .replace(/or/g, 'ɔː')
        .replace(/er\b/g, 'ə');
    }
    return Array.from(s);
  }

  function encodePhonemeIds(text, cfg, lang) {
    var idMap = (cfg && cfg.phoneme_id_map) || {};
    var pad = (idMap['_'] && idMap['_'][0]) != null ? idMap['_'][0] : 0;
    var bos = (idMap['^'] && idMap['^'][0]) != null ? idMap['^'][0] : 1;
    var eos = (idMap['$'] && idMap['$'][0]) != null ? idMap['$'][0] : 2;
    var spc = (idMap[' '] && idMap[' '][0]) != null ? idMap[' '][0] : 3;

    var chars = textToIpaChars(text, lang);
    var ids = [bos, pad, spc, pad];
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      var mapped = idMap[ch];
      if (mapped && mapped.length) {
        for (var k = 0; k < mapped.length; k++) {
          ids.push(mapped[k], pad);
        }
      } else if (ch === ' ') {
        ids.push(spc, pad);
      }
    }
    ids.push(spc, pad, eos);
    return ids;
  }

  function float32ToWavBuffer(samples, sampleRate) {
    var sr = Number(sampleRate) || 22050;
    var n = samples.length;
    var pcmBytes = n * 2;
    var wav = new ArrayBuffer(44 + pcmBytes);
    var v = new DataView(wav);
    var wr = function (off, str) {
      for (var i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i));
    };
    wr(0, 'RIFF');
    v.setUint32(4, 36 + pcmBytes, true);
    wr(8, 'WAVE');
    wr(12, 'fmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    wr(36, 'data');
    v.setUint32(40, pcmBytes, true);

    var offset = 44;
    for (var j = 0; j < n; j++) {
      var s = Math.max(-1, Math.min(1, samples[j]));
      v.setInt16(offset, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
      offset += 2;
    }
    return wav;
  }

  self.addEventListener('message', function (ev) {
    var msg = ev.data || {};
    var reqId = msg.reqId || '';

    if (msg.type === 'PROBE_RUNTIME') {
      var ok = ensureOrtRuntime();
      self.postMessage({ type: 'PROBE_RESULT', reqId: reqId, ortReady: ok });
      return;
    }

    if (msg.type === 'SYNTHESIZE') {
      if (!ensureOrtRuntime()) {
        self.postMessage({
          type: 'SYNTH_ERROR',
          reqId: reqId,
          code: 'ORT_MISSING',
          error: 'Local ./vendor/tts/ort.min.js runtime not yet installed.'
        });
        return;
      }

      var packId = msg.packId || 'default';
      var cfg = msg.configJson || configsByPack[packId];
      if (msg.configJson) configsByPack[packId] = msg.configJson;

      var getSession = sessionsByPack[packId]
        ? Promise.resolve(sessionsByPack[packId])
        : (msg.modelBuf
            ? self.ort.InferenceSession.create(msg.modelBuf, { executionProviders: ['wasm'] }).then(function (sess) {
                sessionsByPack[packId] = sess;
                return sess;
              })
            : Promise.reject(new Error('Model buffer not loaded in worker')));

      getSession.then(function (session) {
        var ids = encodePhonemeIds(msg.text || '', cfg, msg.lang || 'de-DE');
        var bigIds = new BigInt64Array(ids.length);
        for (var i = 0; i < ids.length; i++) bigIds[i] = BigInt(ids[i]);

        var lenArr = new BigInt64Array([BigInt(ids.length)]);
        var infCfg = (cfg && cfg.inference) || {};
        var noiseScale = infCfg.noise_scale != null ? infCfg.noise_scale : 0.667;
        var lengthScale = (infCfg.length_scale != null ? infCfg.length_scale : 1.0) / Math.max(0.7, Math.min(1.4, Number(msg.rate) || 1.0));
        var noiseW = infCfg.noise_w != null ? infCfg.noise_w : 0.8;
        var scales = new Float32Array([noiseScale, lengthScale, noiseW]);

        var feeds = {
          input: new self.ort.Tensor('int64', bigIds, [1, ids.length]),
          input_lengths: new self.ort.Tensor('int64', lenArr, [1]),
          scales: new self.ort.Tensor('float32', scales, [3])
        };
        if (session.inputNames && session.inputNames.indexOf('sid') !== -1) {
          feeds.sid = new self.ort.Tensor('int64', new BigInt64Array([BigInt(0)]), [1]);
        }
        return session.run(feeds);
      }).then(function (results) {
        var outKey = Object.keys(results)[0];
        var audioFloat = results[outKey].data;
        var sr = (cfg && cfg.audio && cfg.audio.sample_rate) || 22050;
        var wavBuf = float32ToWavBuffer(audioFloat, sr);
        self.postMessage({ type: 'SYNTH_OK', reqId: reqId, wavBuf: wavBuf }, [wavBuf]);
      }).catch(function (err) {
        self.postMessage({
          type: 'SYNTH_ERROR',
          reqId: reqId,
          code: 'INFER_FAIL',
          error: (err && err.message) ? err.message : String(err)
        });
      });
    }
  });
})();
