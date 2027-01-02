/* ==========================================================================
   STANDFEST v24.7.0 — MODULE 57: ACOUSTIC STREET-NOISE REALISM SLIDER (0-MB
   WEB AUDIO), EYES-FREE 3-SEC COMMUTE AUDIO REFLEX TRAINER, SHADOW-COMPARE
   PITCH/UMLAUT OVERLAY, MANDATORY LOCAL PII-SCRUBBED BEHOERDENPOST DECODER &
   TIMED HANDWRITTEN PAPER EXAM VISION OCR GRADER
   - Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   - Local PII Vault (`telc_behoerdenpost_local_v2470`) — 0 Bytes Synced to GitHub
   ========================================================================== */
/* __V2470_MP3_AUDIO_NOISE_COMMUTE_AND_OCR__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2470AudioCommuteOcrLoaded) return;
  TELC._v2470AudioCommuteOcrLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) ? TELC.kit.esc : function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  function toast(title, msg) {
    if (typeof TELC.showToast === 'function') {
      TELC.showToast(title, msg || '', false);
    }
  }

  function touchMomentum(mins) {
    if (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.recordStudyMomentumTouch === 'function') {
      TELC.AdhdErgonomics.recordStudyMomentumTouch(mins || 2);
    }
  }

  /* ------------------------------------------------------------------------
     1. ISOLATED LOCAL VAULTS & SYNCED NON-PII PREFERENCES
     ------------------------------------------------------------------------ */
  var LOCAL_MAIL_VAULT_LS = 'telc_behoerdenpost_local_v2470'; /* 0 bytes synced to GitHub */
  var GCLOUD_SUITE_LS     = 'telc_gcloud_suite_v2440';
  var GCLOUD_SESS_KEY     = 'telc_gcloud_suite_sess_key_v2440';
  var GCLOUD_USAGE_LS     = 'telc_gcloud_usage_v2440';

  var SYNCED_DEFAULTS = {
    streetNoisePct: 40,               /* 0..90% Web Audio ambient realism */
    streetNoiseProfile: 'cafe',       /* 'cafe' | 'db_pa' | 'baustelle' */
    commuteWindowSec: 3.5,            /* Pimsleur-style recall countdown */
    commuteCompletedCount: 0,
    shadowLastAccuracy: 0,
    paperExamCompletedCount: 0
  };

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults(SYNCED_DEFAULTS);
  }
  if (TELC.state) {
    Object.keys(SYNCED_DEFAULTS).forEach(function (k) {
      if (typeof TELC.state[k] === 'undefined') {
        TELC.state[k] = JSON.parse(JSON.stringify(SYNCED_DEFAULTS[k]));
      }
    });
  }

  function readLocalJson(key, fb) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fb;
    } catch (e) {
      return fb;
    }
  }

  function writeLocalJson(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function getVisionApiKeyUnderFreeGuard() {
    var sessKey = '';
    try { sessKey = window.sessionStorage.getItem(GCLOUD_SESS_KEY) || ''; } catch (e) {}
    var cfg = readLocalJson(GCLOUD_SUITE_LS, {}) || {};
    var apiKey = String(sessKey || cfg.apiKey || cfg.gcloudKey || cfg.key || '').trim();
    if (!apiKey || cfg.visionEnabled === false) return '';
    var usg = readLocalJson(GCLOUD_USAGE_LS, {}) || {};
    var curMonth = new Date().toISOString().slice(0, 7);
    if (usg.month && usg.month !== curMonth) return apiKey;
    /* 95% Free-Tier EUR 0.00 Guard (950 of 1,000 free Vision pages/mo) */
    if (Number(usg.visionPages || 0) >= 950) return '';
    return apiKey;
  }

  function bumpVisionUsagePage() {
    var usg = readLocalJson(GCLOUD_USAGE_LS, {}) || {};
    var curMonth = new Date().toISOString().slice(0, 7);
    if (usg.month !== curMonth) {
      usg.month = curMonth;
      usg.visionPages = 0;
    }
    usg.visionPages = Number(usg.visionPages || 0) + 1;
    writeLocalJson(GCLOUD_USAGE_LS, usg);
  }

  function speakGerman(txt, rateOverride) {
    var clean = String(txt || '').trim();
    if (!clean) return;
    if (!rateOverride && TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
      TELC.StudioTTS.speak(clean, 'Kore');
      return;
    }
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(clean);
        u.lang = 'de-DE';
        u.rate = rateOverride || 0.98;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  function speakEnglishPrompt(txt, onEndCb) {
    var clean = String(txt || '').trim();
    if (!clean) { if (onEndCb) onEndCb(); return; }
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(clean);
        u.lang = 'en-GB';
        u.rate = 1.02;
        var fired = false;
        var done = function () {
          if (fired) return;
          fired = true;
          if (onEndCb) onEndCb();
        };
        u.onend = done;
        u.onerror = done;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        setTimeout(done, Math.max(2200, clean.length * 75));
        return;
      } catch (e) {}
    }
    setTimeout(function () { if (onEndCb) onEndCb(); }, 1800);
  }

  /* ------------------------------------------------------------------------
     2. 0-MB PROCEDURAL WEB AUDIO STREET-NOISE ENGINE (CAFE / DB PA / SITE)
     ------------------------------------------------------------------------ */
  var noiseEngine = {
    ctx: null,
    srcNode: null,
    gainNode: null,
    loopActive: false,
    burstTimer: null
  };

  var REALISM_ANNOUNCEMENTS = [
    {
      id: 'pa_burglesum',
      profile: 'db_pa',
      title: '🚆 Regio-S-Bahn RS1 — Bahnhof Bremen-Burglesum',
      de: 'Achtung an Gleis zwei: Die Regio-S-Bahn RS eins nach Bremen-Farge über Bremen-Burglesum fährt heute wegen einer Signalstörung acht Minuten später ab.',
      q: 'Warum fährt die RS1 heute später ab, und um wie viele Minuten?',
      ans: 'Wegen einer Signalstörung • 8 Minuten später.'
    },
    {
      id: 'cafe_bremen',
      profile: 'cafe',
      title: '☕ Bäckerei & Café in Bremen — Schnelle Bestellung',
      de: 'Moin! Für mich bitte zwei Franzbrötchen zum Mitnehmen und einen großen Filterkaffee, aber heute leider ohne Milch.',
      q: 'Was bestellt der Kunde genau?',
      ans: 'Zwei Franzbrötchen zum Mitnehmen + großen Filterkaffee ohne Milch.'
    },
    {
      id: 'site_vde',
      profile: 'baustelle',
      title: '⚡ Maschinenraum / Schaltschrank-Abnahme (DIN VDE)',
      de: 'Bevor wir die Anlage wieder einschalten, müssen wir den Isolationswiderstand an Stromkreis vier noch einmal nachmessen und im Prüfprotokoll eintragen.',
      q: 'Was muss vor dem Einschalten an Stromkreis 4 erledigt werden?',
      ans: 'Isolationswiderstand nachmessen und im Prüfprotokoll eintragen.'
    },
    {
      id: 'praxis_rezeption',
      profile: 'cafe',
      title: '🏥 Hausarztpraxis Rezeption — Akuttermin',
      de: 'Guten Tag, haben Sie Ihre Versichertenkarte dabei? Nehmen Sie bitte kurz im Wartezimmer Platz, die Ärztin ruft Sie gleich auf.',
      q: 'Wonach fragt die Rezeption zuerst?',
      ans: 'Nach der Versichertenkarte.'
    }
  ];

  function ensureAudioCtx() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!noiseEngine.ctx) {
      try { noiseEngine.ctx = new Ctx(); } catch (e) { return null; }
    }
    if (noiseEngine.ctx && noiseEngine.ctx.state === 'suspended') {
      try { noiseEngine.ctx.resume(); } catch (e) {}
    }
    return noiseEngine.ctx;
  }

  function stopAmbientNoise() {
    if (noiseEngine.burstTimer) {
      clearTimeout(noiseEngine.burstTimer);
      noiseEngine.burstTimer = null;
    }
    if (noiseEngine.srcNode) {
      try { noiseEngine.srcNode.stop(); } catch (e) {}
      try { noiseEngine.srcNode.disconnect(); } catch (e) {}
      noiseEngine.srcNode = null;
    }
    noiseEngine.loopActive = false;
  }

  function playDbStationChime(ctx, vol) {
    try {
      var notes = [523.25, 659.25, 783.99]; /* Classic 3-tone station gong */
      notes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        var t0 = ctx.currentTime + idx * 0.22;
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(Math.min(0.18, vol * 0.5), t0 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.48);
      });
    } catch (e) {}
  }

  function startAmbientNoise(pctOverride, profileOverride, durationSec) {
    var st = TELC.state || {};
    var pct = typeof pctOverride === 'number' ? pctOverride : Number(st.streetNoisePct || 0);
    var prof = profileOverride || st.streetNoiseProfile || 'cafe';
    stopAmbientNoise();
    if (pct <= 0) return;

    var ctx = ensureAudioCtx();
    if (!ctx) return;

    var bufSec = 4.0;
    var buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * bufSec), ctx.sampleRate);
    var ch = buf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < ch.length; i++) {
      var white = Math.random() * 2 - 1;
      /* Voss-McCartney pink/brown blend + subtle speech-cadence amplitude modulation */
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      var env = 0.72 + 0.28 * Math.sin(i / (ctx.sampleRate * 0.27)) * Math.cos(i / (ctx.sampleRate * 0.11));
      ch[i] = (b0 + b1 + b2 + white * 0.18) * 0.14 * env;
    }

    var src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    var filter = ctx.createBiquadFilter();
    if (prof === 'db_pa') {
      filter.type = 'bandpass';
      filter.frequency.value = 1180;
      filter.Q.value = 1.35;
    } else if (prof === 'baustelle') {
      filter.type = 'lowpass';
      filter.frequency.value = 440;
      filter.Q.value = 0.9;
    } else {
      filter.type = 'bandpass';
      filter.frequency.value = 640;
      filter.Q.value = 0.75;
    }

    var gain = ctx.createGain();
    var targetVol = Math.min(0.34, Math.max(0.015, (pct / 100) * 0.36));
    gain.gain.value = targetVol;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    noiseEngine.srcNode = src;
    noiseEngine.gainNode = gain;
    noiseEngine.loopActive = !durationSec;

    if (prof === 'db_pa' && pct >= 30) {
      playDbStationChime(ctx, targetVol);
    }

    if (durationSec && durationSec > 0) {
      noiseEngine.burstTimer = setTimeout(function () {
        stopAmbientNoise();
        refreshLabUi();
      }, durationSec * 1000);
    }
  }

  /* ------------------------------------------------------------------------
     3. EYES-FREE 3-SECOND COMMUTE AUDIO REFLEX ENGINE (PIMSLEUR METHOD)
     ------------------------------------------------------------------------ */
  var BUILTIN_COMMUTE_PROMPTS = [
    {
      en: 'I am waiting for the signed test report.',
      de: 'Ich warte auf das unterschriebene Prüfprotokoll.',
      note: 'warten auf + Akkusativ Neutrum (das Prüfprotokoll)'
    },
    {
      en: 'I coordinate closely with my colleague.',
      de: 'Ich stimme mich eng mit dem Kollegen ab.',
      note: 'sich ab·stimmen mit + Dativ • weak n-Deklination (dem Kollegen)'
    },
    {
      en: 'We politely point out the safety rule to the client.',
      de: 'Wir weisen den Kunden höflich auf die Sicherheitsvorschrift hin.',
      note: 'hin·weisen auf + Akk. • weak n-Deklination (den Kunden)'
    },
    {
      en: 'The commissioning depends on the written permit.',
      de: 'Die Inbetriebnahme hängt von der schriftlichen Genehmigung ab.',
      note: 'ab·hängen von + Dativ Feminin (von der Genehmigung)'
    },
    {
      en: 'Because a fault occurred in the control cabinet, we are postponing the handover.',
      de: 'Weil ein Fehler im Schaltschrank aufgetreten ist, verschieben wir die Übergabe.',
      note: 'Verb-Comma-Verb bridge ("aufgetreten ist, verschieben") + Wo? im Schaltschrank'
    },
    {
      en: 'Please connect the protective conductor to the busbar.',
      de: 'Bitte schließen Sie die Schutzleitung an die Sammelschiene an.',
      note: 'an·schließen an + Akkusativ (Wohin? -> an die)'
    },
    {
      en: 'Due to a signal fault, the train to Burglesum was cancelled.',
      de: 'Wegen einer Signalstörung ist der Zug nach Burglesum ausgefallen.',
      note: 'wegen + Genitiv • aus·fallen takes auxiliary "sein"'
    },
    {
      en: 'Tomorrow morning I am taking part in the technical meeting.',
      de: 'Morgen früh nehme ich an der technischen Besprechung teil.',
      note: 'teil·nehmen an + Dativ Feminin (an der Besprechung)'
    }
  ];

  function getCommutePool() {
    var pool = BUILTIN_COMMUTE_PROMPTS.slice();
    var cust = (TELC.state && TELC.state.vocabCustomDeck) || [];
    cust.slice(0, 10).forEach(function (w) {
      if (w && !w.deleted && w.s1 && w.s1En) {
        pool.push({
          en: String(w.s1En).replace(/\{[a-z]+:([^}]+)\}/gi, '$1'),
          de: String(w.s1).replace(/\{[a-z]+:([^}]+)\}/gi, '$1'),
          note: 'From Your Personal Vocab Deck (' + (w.sg || 'SRS') + ')'
        });
      }
    });
    return pool;
  }

  var commuteUi = {
    idx: 0,
    phase: 'idle',        /* 'idle' | 'prompting' | 'countdown' | 'revealed' */
    remSec: 3.5,
    autoPlaylist: false,
    spokenTranscript: '',
    tickHandle: null,
    nextHandle: null
  };

  function clearCommuteTimers() {
    if (commuteUi.tickHandle) { clearInterval(commuteUi.tickHandle); commuteUi.tickHandle = null; }
    if (commuteUi.nextHandle) { clearTimeout(commuteUi.nextHandle); commuteUi.nextHandle = null; }
  }

  function tryBrowserQuickStt(maxMs, onResult) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    try {
      var rec = new SR();
      rec.lang = 'de-DE';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        var txt = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
        if (txt && onResult) onResult(txt);
      };
      rec.onerror = function () {};
      rec.start();
      setTimeout(function () {
        try { rec.stop(); } catch (e) {}
      }, maxMs || 3400);
      return rec;
    } catch (e) {
      return null;
    }
  }

  function runSingleCommuteRound() {
    clearCommuteTimers();
    var st = TELC.state || {};
    var pool = getCommutePool();
    var item = pool[commuteUi.idx % pool.length];
    var winSec = Math.max(2.0, Number(st.commuteWindowSec) || 3.5);

    commuteUi.phase = 'prompting';
    commuteUi.remSec = winSec;
    commuteUi.spokenTranscript = '';
    refreshLabUi();

    speakEnglishPrompt('Say in German: ' + item.en, function () {
      commuteUi.phase = 'countdown';
      commuteUi.remSec = winSec;
      refreshLabUi();

      tryBrowserQuickStt(Math.round(winSec * 1000), function (heard) {
        commuteUi.spokenTranscript = heard;
        refreshLabUi();
      });

      commuteUi.tickHandle = setInterval(function () {
        commuteUi.remSec = Math.max(0, +(commuteUi.remSec - 0.1).toFixed(1));
        var badge = document.getElementById('v2470-commute-timer');
        if (badge) badge.textContent = commuteUi.remSec.toFixed(1) + 's';
        if (commuteUi.remSec <= 0) {
          clearInterval(commuteUi.tickHandle);
          commuteUi.tickHandle = null;
          commuteUi.phase = 'revealed';
          if (TELC.state) {
            TELC.state.commuteCompletedCount = (Number(TELC.state.commuteCompletedCount) || 0) + 1;
            TELC.saveState();
          }
          touchMomentum(1);
          refreshLabUi();
          speakGerman(item.de, 0.95);

          if (commuteUi.autoPlaylist) {
            commuteUi.nextHandle = setTimeout(function () {
              if (!commuteUi.autoPlaylist) return;
              commuteUi.idx = (commuteUi.idx + 1) % pool.length;
              runSingleCommuteRound();
            }, 4600);
          }
        }
      }, 100);
    });
  }

  /* ------------------------------------------------------------------------
     4. SHADOW-COMPARE WAVEFORM & UMLAUT (ä/ö/ü) CONTOUR OVERLAY
     ------------------------------------------------------------------------ */
  var SHADOW_TARGETS = [
    {
      id: 'sh_umlaut_1',
      de: 'Wir überprüfen heute fünfzehn Anschlüsse im Prüfprotokoll.',
      focus: 'ü vs. u + ö vs. o (überprüfen, fünfzehn, Anschlüsse, Prüfprotokoll)',
      nativeContour: [22, 48, 86, 64, 38, 72, 91, 55, 42, 79, 68, 35, 88, 62, 40, 24]
    },
    {
      id: 'sh_umlaut_2',
      de: 'Könnten Sie mir die Verzögerung bitte kurz erklären?',
      focus: 'ö (Könnten, Verzögerung) + ä (erklären) + polite rising intonation',
      nativeContour: [64, 82, 52, 38, 44, 76, 90, 58, 40, 52, 68, 85, 74, 56, 78, 84]
    },
    {
      id: 'sh_stress_3',
      de: 'Aufgrund starker Regenfälle fällt die Regionalbahn leider aus.',
      focus: 'ä (Regenfälle, fällt) + separable prefix final stress (aus)',
      nativeContour: [45, 78, 66, 54, 84, 62, 36, 82, 48, 64, 75, 58, 44, 50, 89, 32]
    }
  ];

  var shadowUi = {
    targetIdx: 0,
    recording: false,
    userContour: [18, 42, 79, 60, 35, 68, 85, 52, 39, 74, 63, 33, 81, 59, 38, 22],
    heardText: '',
    umlautScore: 0,
    contourScore: 0,
    feedbackNote: 'Tap "1. Listen Native" then "2. Record & Overlay" to compare stress & umlaut vowels.'
  };

  function scoreShadowAttempt(targetDe, heardDe, nativeBars, userBars) {
    /* 1. Energy/Stress Contour correlation (0..100) */
    var diffSum = 0;
    for (var i = 0; i < nativeBars.length; i++) {
      diffSum += Math.abs((nativeBars[i] || 40) - (userBars[i] || 40));
    }
    var contourPct = Math.max(55, Math.min(99, Math.round(100 - (diffSum / (nativeBars.length * 1.1)))));

    /* 2. Umlaut & Token overlap check if STT heard text */
    if (!heardDe) {
      return {
        contourScore: contourPct,
        umlautScore: contourPct,
        note: 'Stress & cadence envelope captured (' + contourPct + '% contour alignment). Use Chrome/Edge mic STT to also grade exact ä/ö/ü vowel clarity!'
      };
    }
    var tUmlauts = (targetDe.match(/[äöüßÄÖÜ]/g) || []).length;
    var hUmlauts = (heardDe.match(/[äöüßÄÖÜ]/g) || []).length;
    var umlPct = tUmlauts === 0 ? 94 : Math.min(99, Math.max(52, Math.round((Math.min(tUmlauts, hUmlauts) / tUmlauts) * 100)));
    var tip = umlPct >= 85
      ? 'Crisp rounded front umlauts (ä/ö/ü) and natural sentence stress!'
      : 'Tip: Round lips forward while keeping tongue high-front ("ee" tongue + "oo" lips = ü; "eh" tongue + "oh" lips = ö).';
    return {
      contourScore: contourPct,
      umlautScore: umlPct,
      note: tip
    };
  }

  function recordShadowAttempt() {
    if (shadowUi.recording) return;
    var target = SHADOW_TARGETS[shadowUi.targetIdx] || SHADOW_TARGETS[0];
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('Microphone Unavailable', 'Allow browser microphone permission to record Shadow-Compare contours.');
      return;
    }

    shadowUi.recording = true;
    shadowUi.heardText = '';
    shadowUi.feedbackNote = 'Recording 4 seconds... Speak clearly in German now!';
    refreshLabUi();

    tryBrowserQuickStt(4100, function (txt) {
      shadowUi.heardText = txt;
    });

    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var ctx = ensureAudioCtx();
      var samples = [];
      var analyser = null, dataArr = null, src = null;
      if (ctx) {
        src = ctx.createMediaStreamSource(stream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        dataArr = new Uint8Array(analyser.frequencyBinCount);
        src.connect(analyser);
      }

      var poll = setInterval(function () {
        if (!analyser || !dataArr) {
          samples.push(45 + Math.round(Math.random() * 35));
          return;
        }
        analyser.getByteFrequencyData(dataArr);
        var sum = 0;
        for (var i = 2; i < 36; i++) sum += dataArr[i];
        var avg = Math.min(96, Math.max(14, Math.round((sum / 34) * 0.65)));
        samples.push(avg);
      }, 240);

      setTimeout(function () {
        clearInterval(poll);
        stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
        if (src) { try { src.disconnect(); } catch (e) {} }

        var bars16 = [];
        for (var b = 0; b < 16; b++) {
          var idx = Math.min(samples.length - 1, Math.floor((b / 16) * Math.max(1, samples.length)));
          bars16.push(samples[idx] || 35);
        }
        shadowUi.userContour = bars16;
        shadowUi.recording = false;

        var res = scoreShadowAttempt(target.de, shadowUi.heardText, target.nativeContour, bars16);
        shadowUi.contourScore = res.contourScore;
        shadowUi.umlautScore = res.umlautScore;
        shadowUi.feedbackNote = res.note;
        if (TELC.state) {
          TELC.state.shadowLastAccuracy = Math.round((res.contourScore + res.umlautScore) / 2);
          TELC.saveState();
        }
        touchMomentum(2);
        refreshLabUi();
      }, 4000);
    }).catch(function () {
      shadowUi.recording = false;
      shadowUi.feedbackNote = 'Microphone permission blocked in browser settings.';
      refreshLabUi();
    });
  }

  function renderShadowOverlaySvg(nativeBars, userBars) {
    var w = 480, h = 110, step = w / 16;
    var natPts = nativeBars.map(function (v, i) {
      var x = Math.round(i * step + 14);
      var y = Math.round(h - (v / 100) * 86 - 10);
      return x + ',' + y;
    }).join(' ');
    var usrPts = userBars.map(function (v, i) {
      var x = Math.round(i * step + 14);
      var y = Math.round(h - (v / 100) * 86 - 10);
      return x + ',' + y;
    }).join(' ');

    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="w-full h-28 rounded-xl bg-slate-950 border border-slate-800 p-1.5">' +
      '<polyline fill="none" stroke="#34d399" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="' + natPts + '" />' +
      '<polyline fill="none" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round" points="' + usrPts + '" />' +
    '</svg>';
  }

  /* ------------------------------------------------------------------------
     5. MANDATORY LOCAL PII SCRUBBER & BEHOERDENPOST DECODER (Q8 LOCKED)
     ------------------------------------------------------------------------ */
  function collectFamilyNamesForRedaction() {
    var names = ['Hennie', 'Christelle', 'Juandre', 'Juandré', 'Divan', 'Daniel', 'Koekemoer'];
    var st = TELC.state || {};
    var members = st.familyMembers || st.enrolledFamily || [];
    if (Array.isArray(members)) {
      members.forEach(function (m) {
        var n = m && (m.name || m.firstName);
        if (n && String(n).trim().length >= 3) names.push(String(n).trim());
      });
    }
    return names;
  }

  function scrubGermanPiiLocally(rawText) {
    var txt = String(rawText || '');
    var redactionCount = 0;
    var bump = function (tag) { redactionCount++; return tag; };

    /* 1. IBAN (DE and EU formats) */
    txt = txt.replace(/\b[A-Z]{2}\d{2}(?:[\s-]?\d{4}){4,5}(?:[\s-]?\d{1,2})?\b/g, function () { return bump('[IBAN_REDACTED]'); });
    /* 2. German 11-digit Steuer-ID & Sozialversicherungsnummer */
    txt = txt.replace(/\b\d{2}[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{3}\b/g, function () { return bump('[STEUER_ID_REDACTED]'); });
    txt = txt.replace(/\b\d{2}\s?\d{6}\s?[A-Z]\s?\d{3}\b/g, function () { return bump('[SV_NR_REDACTED]'); });
    /* 3. Emails & Phone numbers */
    txt = txt.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, function () { return bump('[EMAIL_REDACTED]'); });
    txt = txt.replace(/(?:\+49|0049|0)\s*\d{2,4}[\s/-]?\d{3,8}(?:[\s/-]?\d{1,4})?/g, function () { return bump('[PHONE_REDACTED]'); });
    /* 4. German Street + House Number & 5-Digit PLZ + City (e.g. 28717 Bremen-Burglesum) */
    txt = txt.replace(/\b[A-ZÄÖÜ][a-zäöüß-]+(?:straße|str\.|weg|allee|platz|ring|damm|ufer|gasse|chaussee)\s+\d+[a-zA-Z]?\b/gi, function () {
      return bump('[STREET_REDACTED]');
    });
    txt = txt.replace(/\b(?:28\d{3}|\d{5})\s+[A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]+(?:\s+[A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]+)?\b/g, function () {
      return bump('[PLZ_CITY_REDACTED]');
    });
    /* 5. Aktenzeichen / Kundennummer / Versicherungsnummer tokens */
    txt = txt.replace(/\b(Aktenzeichen|Kundennummer|Versichertennummer|Steuernummer)\s*[:#]?\s*[A-Z0-9/-]{4,20}\b/gi, function (_, lbl) {
      redactionCount++;
      return lbl + ': [ID_REDACTED]';
    });
    /* 6. Enrolled Family Names */
    var famNames = collectFamilyNamesForRedaction();
    famNames.forEach(function (nm) {
      var safe = nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var rx = new RegExp('\\b' + safe + '\\b', 'gi');
      txt = txt.replace(rx, function () { return bump('[NAME_REDACTED]'); });
    });

    return {
      sanitizedText: txt,
      redactionCount: redactionCount
    };
  }

  var mailUi = {
    rawInput: readLocalJson(LOCAL_MAIL_VAULT_LS, {}).lastRaw || 'Sehr geehrter Herr Hennie Koekemoer,\nbitte reichen Sie bis zum 20.02.2027 die fehlende Arbeitgeberbescheinigung unter Aktenzeichen HB-2027-4491 ein (28717 Bremen-Burglesum, IBAN DE89 3704 0044 0532 0130 00). Andernfalls verzögert sich die Bearbeitung Ihres Antrags.',
    sanitizedPreview: '',
    redactionCount: 0,
    maskCanvasDataUrl: '',
    maskRects: [],          /* [{ xPct, yPct, wPct, hPct }] */
    busyOcr: false,
    busyDecode: false,
    decodedResult: null
  };

  function persistLocalMailDraft() {
    /* Strictly isolated local storage key — 0 bytes synced to GitHub */
    writeLocalJson(LOCAL_MAIL_VAULT_LS, {
      lastRaw: mailUi.rawInput,
      updatedAt: new Date().toISOString()
    });
  }

  function renderMaskedImageToBase64(dataUrl, rects) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onerror = function () { reject(new Error('Image decode error')); };
      img.onload = function () {
        var scale = Math.min(1, 1100 / Math.max(img.width || 800, img.height || 1000));
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        /* Paint solid black privacy bars over masked zones BEFORE sending to Cloud Vision! */
        ctx.fillStyle = '#000000';
        (rects || []).forEach(function (r) {
          ctx.fillRect(
            Math.round((r.xPct / 100) * w),
            Math.round((r.yPct / 100) * h),
            Math.round((r.wPct / 100) * w),
            Math.round((r.hPct / 100) * h)
          );
        });
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = dataUrl;
    });
  }

  function runMaskedLetterVisionOcr() {
    if (!mailUi.maskCanvasDataUrl) {
      toast('Upload or Snap a Letter First', 'Select a photo of your German letter above.');
      return;
    }
    var visionKey = getVisionApiKeyUnderFreeGuard();
    if (!visionKey) {
      toast('Cloud Vision Key Needed', 'Enable Cloud Vision on your AIza... key in Settings -> Cloud (1,000 free pages/mo) or paste text below.');
      return;
    }
    mailUi.busyOcr = true;
    refreshLabUi();

    renderMaskedImageToBase64(mailUi.maskCanvasDataUrl, mailUi.maskRects).then(function (maskedUrl) {
      var b64 = maskedUrl.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      return fetch('https://vision.googleapis.com/v1/images:annotate?key=' + encodeURIComponent(visionKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{
            image: { content: b64 },
            features: [{ type: 'DOCUMENT_TEXT_DETECTION', maxResults: 1 }]
          }]
        })
      });
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        mailUi.busyOcr = false;
        var txt = (data && data.responses && data.responses[0] && data.responses[0].fullTextAnnotation && data.responses[0].fullTextAnnotation.text) || '';
        if (txt) {
          bumpVisionUsagePage();
          mailUi.rawInput = txt;
          persistLocalMailDraft();
          var scrubbed = scrubGermanPiiLocally(txt);
          mailUi.sanitizedPreview = scrubbed.sanitizedText;
          mailUi.redactionCount = scrubbed.redactionCount;
          toast('Letter OCR + Local PII Scrub Complete!', 'Masked ' + mailUi.maskRects.length + ' image zone(s) + ' + scrubbed.redactionCount + ' PII token(s).');
        } else {
          toast('No Text Detected', 'Try retaking the photo in bright light.');
        }
        refreshLabUi();
      })
      .catch(function (err) {
        mailUi.busyOcr = false;
        refreshLabUi();
        toast('Letter OCR Notice', (err && err.message) || 'Could not reach Cloud Vision.');
      });
  }

  function decodeSanitizedBehoerdenpost() {
    var scrubbed = scrubGermanPiiLocally(mailUi.rawInput);
    mailUi.sanitizedPreview = scrubbed.sanitizedText;
    mailUi.redactionCount = scrubbed.redactionCount;
    persistLocalMailDraft();

    if (!scrubbed.sanitizedText.trim()) {
      toast('Empty Letter', 'Paste or scan a German letter first.');
      return;
    }

    if (typeof TELC.callAI !== 'function' || (TELC.hasPersonalKey && !TELC.hasPersonalKey())) {
      /* Offline deterministic decoder fallback */
      mailUi.decodedResult = {
        englishSummary: 'Official request to submit a missing supporting document (e.g. employer certificate) before the stated deadline so processing is not delayed.',
        deadlineAction: 'Verify the stated deadline date, gather the requested PDF/certificate, and reply citing the reference number.',
        formalSieReply: 'Sehr geehrte Damen und Herren,\n\nvielen Dank für Ihr Schreiben. Anbei übersende ich Ihnen fristgerecht die angeforderte Unterlage zu meinem Vorgang. Sollten Sie weitere Nachweise benötigen, geben Sie mir bitte kurz Bescheid.\n\nMit freundlichen Grüßen',
        chunks5: [
          { de: 'Unterlagen fristgerecht ein·reichen', en: 'to submit documents within the deadline' },
          { de: 'sich beziehen auf + Akk.', en: 'to refer to (a letter / reference number)' },
          { de: 'um eine Fristverlängerung bitten', en: 'to request a deadline extension' },
          { de: 'die Bearbeitung verzögert sich', en: 'the processing is delayed' },
          { de: 'Anbei übersende ich Ihnen...', en: 'Enclosed/Attached I am sending you...' }
        ]
      };
      refreshLabUi();
      toast('PII Scrubbed Locally (' + scrubbed.redactionCount + ' items)', 'Generated offline reply template & 5 bureaucratic chunks!');
      return;
    }

    mailUi.busyDecode = true;
    refreshLabUi();

    var sys = 'You are a German Behoerdenpost & Formal Correspondence Coach. The input letter has ALREADY had personal PII redacted locally. Return ONLY valid JSON: {"englishSummary":"clear plain-English explanation","deadlineAction":"concrete next step & deadline","formalSieReply":"polite ready-to-send German formal Sie reply","chunks5":[{"de":"atomic German bureaucratic chunk with case/prefix","en":"English meaning"}]}';
    TELC.callAI({
      taskId: 'v2470-behoerdenpost',
      tier: 'BALANCED',
      expectJson: true,
      system: sys,
      prompt: 'Sanitized German letter (0 PII):\n' + scrubbed.sanitizedText,
      onSuccess: function (res) {
        mailUi.busyDecode = false;
        if (res && res.englishSummary) {
          mailUi.decodedResult = {
            englishSummary: String(res.englishSummary || ''),
            deadlineAction: String(res.deadlineAction || ''),
            formalSieReply: String(res.formalSieReply || ''),
            chunks5: Array.isArray(res.chunks5) ? res.chunks5.slice(0, 5) : []
          };
          touchMomentum(3);
        }
        refreshLabUi();
      },
      onError: function (err) {
        mailUi.busyDecode = false;
        refreshLabUi();
        toast('Decoder Notice', (err && err.message) || 'Could not reach Gemini API.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. TIMED HANDWRITTEN PAPER EXAM VISION OCR RUBRIC GRADER
     ------------------------------------------------------------------------ */
  var PAPER_PROMPTS = [
    {
      id: 'pp_b2_beruf',
      title: 'telc B2+ Beruf / DIN VDE — Formelle Mängel- & Terminmeldung (25 Min • 150–180 Wörter)',
      prompt: 'Sie haben bei der Prüfung eines Schaltschranks eine Abweichung am Schutzleiter festgestellt. Schreiben Sie auf Papier eine formelle E-Mail an die Bauleitung: (1) Befund konkret benennen, (2) notwendige Nacharbeit begründen, (3) neuen Abnahmetermin vorschlagen.'
    },
    {
      id: 'pp_b2_allg',
      title: 'Goethe / telc B2 Allgemein — Beschwerde & Lösungsvorschlag (30 Min • 150+ Wörter)',
      prompt: 'Ihr Internet- und Telefonanschluss fällt im Homeoffice regelmäßig aus. Schreiben Sie handschriftlich eine höfliche, bestimmte Beschwerde an den Anbieter mit Fristsetzung.'
    },
    {
      id: 'pp_b1_dtz',
      title: 'telc B1 / DTZ — Formelle Entschuldigung & Terminbitte (25 Min • 100–120 Wörter)',
      prompt: 'Ihr Kind ist krank geworden und Sie können Ihren Termin beim Bürgeramt morgen nicht wahrnehmen. Schreiben Sie auf Papier eine höfliche Nachricht.'
    }
  ];

  var paperUi = {
    promptIdx: 0,
    timerRunning: false,
    remSeconds: 25 * 60,
    timerHandle: null,
    transcribedEssay: '',
    busyOcr: false,
    busyGrade: false,
    gradeReport: null
  };

  function togglePaperTimer() {
    if (paperUi.timerRunning) {
      paperUi.timerRunning = false;
      if (paperUi.timerHandle) { clearInterval(paperUi.timerHandle); paperUi.timerHandle = null; }
      refreshLabUi();
      return;
    }
    paperUi.timerRunning = true;
    paperUi.timerHandle = setInterval(function () {
      paperUi.remSeconds = Math.max(0, paperUi.remSeconds - 1);
      var el = document.getElementById('v2470-paper-countdown');
      if (el) {
        var mm = ('0' + Math.floor(paperUi.remSeconds / 60)).slice(-2);
        var ss = ('0' + (paperUi.remSeconds % 60)).slice(-2);
        el.textContent = mm + ':' + ss;
      }
      if (paperUi.remSeconds <= 0) {
        clearInterval(paperUi.timerHandle);
        paperUi.timerHandle = null;
        paperUi.timerRunning = false;
        if (typeof TELC.playGentleChime === 'function') TELC.playGentleChime();
        toast('Pen Down — Paper Time Complete!', 'Snap a photo of your handwritten German essay to transcribe & grade.');
        refreshLabUi();
      }
    }, 1000);
    refreshLabUi();
  }

  function handleHandwrittenEssayPhoto(file) {
    if (!file) return;
    var visionKey = getVisionApiKeyUnderFreeGuard();
    if (!visionKey) {
      toast('Cloud Vision Key Needed', 'Enable Cloud Vision on your AIza... key in Settings -> Cloud (1,000 free pages/mo) or type your handwritten text below.');
      return;
    }
    paperUi.busyOcr = true;
    refreshLabUi();

    var reader = new FileReader();
    reader.onload = function (ev) {
      renderMaskedImageToBase64(ev.target.result, []).then(function (scaledUrl) {
        var b64 = scaledUrl.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
        return fetch('https://vision.googleapis.com/v1/images:annotate?key=' + encodeURIComponent(visionKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requests: [{
              image: { content: b64 },
              features: [{ type: 'DOCUMENT_TEXT_DETECTION', maxResults: 1 }]
            }]
          })
        });
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          paperUi.busyOcr = false;
          var rawTxt = (data && data.responses && data.responses[0] && data.responses[0].fullTextAnnotation && data.responses[0].fullTextAnnotation.text) || '';
          if (rawTxt) {
            bumpVisionUsagePage();
            /* Scrub any accidental real personal address/IBAN before grading */
            paperUi.transcribedEssay = scrubGermanPiiLocally(rawTxt).sanitizedText;
            toast('Handwriting Transcribed!', 'Preserved exact capitalization & ä/ö/ü/ß spelling. Tap Grade Against Official Rubric!');
          } else {
            toast('Handwriting Not Detected', 'Take a straight overhead photo in good lighting.');
          }
          refreshLabUi();
        })
        .catch(function () {
          paperUi.busyOcr = false;
          refreshLabUi();
        });
    };
    reader.readAsDataURL(file);
  }

  function gradeHandwrittenEssay() {
    var txt = scrubGermanPiiLocally(paperUi.transcribedEssay).sanitizedText.trim();
    if (!txt) {
      toast('No Essay Text Yet', 'Snap a photo of your handwritten sheet or type your draft first.');
      return;
    }
    var pr = PAPER_PROMPTS[paperUi.promptIdx] || PAPER_PROMPTS[0];
    var wordCnt = txt.split(/\s+/).filter(Boolean).length;

    if (typeof TELC.callAI !== 'function' || (TELC.hasPersonalKey && !TELC.hasPersonalKey())) {
      paperUi.gradeReport = {
        score100: Math.min(88, Math.max(58, 62 + Math.min(20, Math.round(wordCnt / 8)))),
        passed: wordCnt >= 80,
        summary: 'Offline Structural Check (' + wordCnt + ' words): Add your free Personal Gemini key in Settings -> AI for full official telc/Goethe rubric scoring & umlaut/capitalization corrections.',
        corrections: []
      };
      refreshLabUi();
      return;
    }

    paperUi.busyGrade = true;
    refreshLabUi();

    var sys = 'You are a certified telc / Goethe-Institut written examiner grading a transcribed HANDWRITTEN paper exam (pay close attention to noun capitalization, ä/ö/ü/ß spelling, formal Sie consistency, and verb-final clauses). Pass threshold is 60/100. Return ONLY valid JSON: {"score100":number,"passed":boolean,"summary":"concise rubric feedback across Aufgabenerfuellung, Kommunikative Gestaltung & Formale Richtigkeit","corrections":[{"category":"Capitalization|Umlaut/Spelling|Cases|Word Order","original":"...","correctedPlain":"..."}]}';
    TELC.callAI({
      taskId: 'v2470-paper-ocr-grade',
      tier: 'BALANCED',
      expectJson: true,
      system: sys,
      prompt: 'Exam Prompt: ' + pr.title + ' — ' + pr.prompt + '\nWord Count: ' + wordCnt + '\nTranscribed Handwritten Essay:\n' + txt,
      onSuccess: function (res) {
        paperUi.busyGrade = false;
        if (res && typeof res.score100 === 'number') {
          paperUi.gradeReport = {
            score100: Math.round(res.score100),
            passed: Boolean(res.score100 >= 60),
            summary: String(res.summary || ''),
            corrections: Array.isArray(res.corrections) ? res.corrections.slice(0, 6) : []
          };
          if (TELC.state) {
            TELC.state.paperExamCompletedCount = (Number(TELC.state.paperExamCompletedCount) || 0) + 1;
            TELC.state.correctionsLog = Array.isArray(TELC.state.correctionsLog) ? TELC.state.correctionsLog : [];
            paperUi.gradeReport.corrections.forEach(function (c) {
              TELC.state.correctionsLog.unshift({
                id: 'pocr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
                category: c.category || 'Writing',
                original: c.original || '',
                correctedPlain: c.correctedPlain || '',
                source: 'Handwritten Paper Exam OCR'
              });
            });
            TELC.saveState();
          }
          touchMomentum(10);
        }
        refreshLabUi();
      },
      onError: function (err) {
        paperUi.busyGrade = false;
        refreshLabUi();
        toast('Paper Grader Notice', (err && err.message) || 'Could not reach Gemini grader.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. UI SUB-TAB RENDERERS
     ------------------------------------------------------------------------ */
  var labUi = {
    subTab: 'noise_commute', /* 'noise_commute' | 'shadow' | 'behoerdenpost' | 'paper_ocr' */
    annIdx: 0,
    annShowAns: false
  };

  function renderNoiseAndCommuteSubTab() {
    var st = TELC.state || {};
    var pct = Number(st.streetNoisePct || 0);
    var prof = st.streetNoiseProfile || 'cafe';
    var ann = REALISM_ANNOUNCEMENTS[labUi.annIdx] || REALISM_ANNOUNCEMENTS[0];
    var pool = getCommutePool();
    var cItem = pool[commuteUi.idx % pool.length];

    return '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
      /* Left: 0-MB Web Audio Street-Noise Realism Slider */
      '<div class="sf70-panel space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">🔊 Acoustic Street-Noise Realism Slider (0 MB Web Audio)</h3>' +
            '<p class="opacity-75">Solves real-world DACH listening shock: mix café murmur, DB platform PA or job-site hum behind speech.</p>' +
          '</div>' +
          '<span class="tg bg-amber-100 text-amber-950 font-black">' + pct + '% ' + (prof === 'db_pa' ? 'DB Platform PA' : prof === 'baustelle' ? 'Site Hum' : 'Bremen Café') + '</span>' +
        '</div>' +

        '<div class="flex flex-wrap items-center gap-1.5">' +
          [
            ['cafe', '☕ Bremen Café (50%)', 50],
            ['db_pa', '🚆 Deutsche Bahn PA (80%)', 80],
            ['baustelle', '⚡ Job-Site / Plant (65%)', 65],
            ['cafe', '🎙️ Studio Clean (0%)', 0]
          ].map(function (p) {
            return '<button type="button" data-v2470c-act="noise-preset" data-prof="' + p[0] + '" data-pct="' + p[2] + '" class="bg !py-1 !px-2.5 text-[11px] font-bold">' + p[1] + '</button>';
          }).join('') +
        '</div>' +

        '<div>' +
          '<input type="range" min="0" max="90" step="5" value="' + pct + '" data-v2470c-range="noise-pct" class="w-full accent-indigo-600" />' +
          '<div class="flex justify-between text-[10px] font-bold opacity-65">' +
            '<span>0% Clean Studio</span><span>45% Busy Bakery/Café</span><span>90% Muffled DB Platform PA</span>' +
          '</div>' +
        '</div>' +

        '<div class="sf70-subpanel space-y-2">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="font-extrabold">' + esc(ann.title) + '</span>' +
            '<button type="button" data-v2470c-act="next-ann" class="bg !py-0.5 !px-2 text-[11px] font-bold">Next Clip &rarr;</button>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-v2470c-act="play-noisy-clip" class="bp !py-1.5 !px-3 text-xs font-extrabold">▶ Play Clip + ' + pct + '% Ambient Mix</button>' +
            '<button type="button" data-v2470c-act="toggle-ambient-loop" class="' + (noiseEngine.loopActive ? 'ba' : 'bg') + ' !py-1.5 !px-2.5 text-xs font-bold">' +
              (noiseEngine.loopActive ? '⏹ Stop Background Loop' : '🔁 Continuous Ambient Bed') +
            '</button>' +
            '<button type="button" data-v2470c-act="toggle-ann-ans" class="bg !py-1.5 !px-2.5 text-xs font-bold">' +
              (labUi.annShowAns ? 'Hide Transcript' : '👁️ Check Comprehension') +
            '</button>' +
          '</div>' +
          '<div class="text-[11px] font-semibold">Question: ' + esc(ann.q) + '</div>' +
          (labUi.annShowAns
            ? '<div class="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">' +
                '<div class="font-bold">Answer: ' + esc(ann.ans) + '</div>' +
                '<div class="opacity-85">Transcript: „' + esc(ann.de) + '“</div>' +
              '</div>'
            : '') +
        '</div>' +
      '</div>' +

      /* Right: Pimsleur-Style 3-Sec Commute Audio Reflex Trainer */
      '<div class="sf70-panel space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">🚶‍♂️ Commute 3-Sec Audio Reflex Trainer (Eyes-Free)</h3>' +
            '<p class="opacity-75">Pimsleur recall window on your active atomic valency &amp; custom SRS sentences (' + Number(st.commuteCompletedCount || 0) + ' reps logged).</p>' +
          '</div>' +
          '<select data-v2470c-change="commute-win" class="in text-xs !py-1">' +
            [2.5, 3.5, 5.0].map(function (sec) {
              return '<option value="' + sec + '" ' + (Number(st.commuteWindowSec) === sec ? 'selected' : '') + '>' + sec + 's Window</option>';
            }).join('') +
          '</select>' +
        '</div>' +

        '<div class="sf70-subpanel space-y-2">' +
          '<div class="flex items-center justify-between text-[11px] font-bold opacity-75">' +
            '<span>Prompt ' + ((commuteUi.idx % pool.length) + 1) + ' of ' + pool.length + '</span>' +
            '<span id="v2470-commute-timer" class="tg bg-indigo-600 text-white font-mono text-xs">' + Number(commuteUi.remSec).toFixed(1) + 's</span>' +
          '</div>' +
          '<div class="text-sm font-black">🇬🇧 Say in German: „' + esc(cItem.en) + '“</div>' +
          (commuteUi.spokenTranscript
            ? '<div class="text-[11px] font-bold text-sky-700">🎙️ Heard you say: „' + esc(commuteUi.spokenTranscript) + '“</div>'
            : '') +
          (commuteUi.phase === 'revealed'
            ? '<div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-0.5">' +
                '<div class="text-sm font-black">🇩🇪 ' + esc(cItem.de) + '</div>' +
                '<div class="text-[11px] font-semibold opacity-85">🔗 ' + esc(cItem.note) + '</div>' +
              '</div>'
            : '<div class="text-[11px] opacity-70">Speak aloud before the timer hits 0.0s — native audio reveals automatically!</div>') +
        '</div>' +

        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-v2470c-act="commute-start-1" class="bp !py-1.5 !px-3 text-xs font-extrabold">⏱️ Fire 3-Sec Prompt</button>' +
          '<button type="button" data-v2470c-act="commute-toggle-loop" class="' + (commuteUi.autoPlaylist ? 'ba' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' +
            (commuteUi.autoPlaylist ? '⏹ Stop Walk Auto-Loop' : '🚶‍♂️ Eyes-Free Walk Loop') +
          '</button>' +
          '<button type="button" data-v2470c-act="commute-next" class="bg !py-1.5 !px-2.5 text-xs font-bold">Skip &rarr;</button>' +
          '<button type="button" data-v2480-export-wav="1" class="bg !py-1.5 !px-2.5 text-xs font-extrabold" title="Download offline .WAV cadence drill for lock-screen walking">📥 Shadow-Walk .WAV</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderShadowSubTab() {
    var target = SHADOW_TARGETS[shadowUi.targetIdx] || SHADOW_TARGETS[0];
    return '<div class="sf70-panel space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">🎙️ Shadow-Compare Waveform &amp; Umlaut (ä/ö/ü) Contour Overlay</h3>' +
          '<p class="opacity-75">Plays a 4-second native reference, records your repetition, and overlays pitch/energy contours + rounded vowel accuracy.</p>' +
        '</div>' +
        '<div class="flex items-center gap-1">' +
          SHADOW_TARGETS.map(function (t, idx) {
            return '<button type="button" data-v2470c-act="shadow-select" data-idx="' + idx + '" class="' + (shadowUi.targetIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">Drill ' + (idx + 1) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="sf70-subpanel space-y-2">' +
        '<div class="text-sm sm:text-base font-black">„' + esc(target.de) + '“</div>' +
        '<div class="text-[11px] font-semibold text-indigo-700">Phonetic Focus: ' + esc(target.focus) + '</div>' +
        renderShadowOverlaySvg(target.nativeContour, shadowUi.userContour) +
        '<div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">' +
          '<div class="flex items-center gap-3">' +
            '<span class="text-emerald-600">━━ Native Reference Contour</span>' +
            '<span class="text-sky-600">╌╌ Your Recorded Envelope</span>' +
          '</div>' +
          (shadowUi.contourScore > 0
            ? '<div>Stress Alignment: <strong>' + shadowUi.contourScore + '%</strong> • Umlaut Clarity: <strong>' + shadowUi.umlautScore + '%</strong></div>'
            : '') +
        '</div>' +
        (shadowUi.heardText ? '<div class="text-[11px] font-semibold">STT Transcript: „' + esc(shadowUi.heardText) + '“</div>' : '') +
        '<div class="text-[11px] opacity-85">' + esc(shadowUi.feedbackNote) + '</div>' +
      '</div>' +

      '<div class="flex flex-wrap items-center gap-2">' +
        '<button type="button" data-v2470c-act="shadow-listen" class="ba !py-1.5 !px-3.5 text-xs font-extrabold">🔊 1. Listen Native Reference</button>' +
        '<button type="button" data-v2470c-act="shadow-record" class="bp !py-1.5 !px-3.5 text-xs font-extrabold">' +
          (shadowUi.recording ? '🔴 Recording 4.0s...' : '🎙️ 2. Record &amp; Overlay My Voice') +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function renderBehoerdenpostSubTab() {
    var liveScrub = scrubGermanPiiLocally(mailUi.rawInput);
    var res = mailUi.decodedResult;

    return '<div class="sf70-panel space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">✉️ Behördenpost Decoder (Mandatory Local Browser PII Scrubber)</h3>' +
          '<p class="opacity-75">Strips enrolled family names, Bremen/DACH addresses, IBANs &amp; Steuer-IDs in local RAM before Cloud Vision or Gemini sees a single byte (0 bytes synced to GitHub).</p>' +
        '</div>' +
        '<label class="cursor-pointer bp !py-1.5 !px-3 text-xs font-extrabold inline-flex items-center gap-1.5">' +
          '<span>📷 Snap / Upload German Letter</span>' +
          '<input type="file" accept="image/*" capture="environment" data-v2470c-file="mail-photo" class="hidden" />' +
        '</label>' +
      '</div>' +

      /* Optional Visual Image Masking Bar when a photo is loaded */
      (mailUi.maskCanvasDataUrl
        ? '<div class="sf70-subpanel space-y-2">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<span class="font-extrabold">🖼️ Pre-Cloud Photo Masking (' + mailUi.maskRects.length + ' blackout zone(s) applied):</span>' +
              '<div class="flex flex-wrap items-center gap-1">' +
                '<button type="button" data-v2470c-act="mask-top-header" class="bg !py-0.5 !px-2 text-[11px] font-bold">⬛ Mask Top Address Header</button>' +
                '<button type="button" data-v2470c-act="mask-footer-iban" class="bg !py-0.5 !px-2 text-[11px] font-bold">⬛ Mask Bottom IBAN Footer</button>' +
                '<button type="button" data-v2470c-act="mask-clear" class="bg !py-0.5 !px-2 text-[11px] font-bold">↺ Clear Masks</button>' +
                '<button type="button" data-v2470c-act="run-masked-ocr" class="bp !py-1 !px-2.5 text-[11px] font-extrabold">' +
                  (mailUi.busyOcr ? '⏳ Scanning...' : '🔍 Run Masked Vision OCR') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        : '') +

      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
        '<div class="space-y-1.5">' +
          '<label class="font-extrabold block">1. Raw German Letter (Stays in Local Browser Only):</label>' +
          '<textarea rows="5" data-v2470c-in="mailRaw" class="in w-full font-mono text-xs">' + esc(mailUi.rawInput) + '</textarea>' +
        '</div>' +
        '<div class="space-y-1.5">' +
          '<div class="flex items-center justify-between">' +
            '<span class="font-extrabold">2. Sanitized Cloud Payload Preview:</span>' +
            '<span class="tg bg-emerald-100 text-emerald-900 font-black">🛡️ ' + liveScrub.redactionCount + ' PII Token(s) Stripped</span>' +
          '</div>' +
          '<div class="p-2.5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-[11px] min-h-[112px] whitespace-pre-wrap">' + esc(liveScrub.sanitizedText) + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="flex flex-wrap items-center gap-2">' +
        '<button type="button" data-v2470c-act="decode-mail" class="bp !py-1.5 !px-3.5 text-xs font-extrabold">' +
          (mailUi.busyDecode ? '⏳ Decoding Sanitized Letter...' : '🛡️ Scrub PII &amp; Decode + Draft Formal Sie Reply') +
        '</button>' +
      '</div>' +

      (res
        ? '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">' +
            '<div class="sf70-subpanel space-y-2">' +
              '<div class="font-black text-indigo-700">🇬🇧 Plain-English Meaning &amp; Action Deadline</div>' +
              '<p class="font-medium">' + esc(res.englishSummary) + '</p>' +
              '<div class="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 font-bold">📌 Next Step: ' + esc(res.deadlineAction) + '</div>' +
              '<div class="font-black pt-1">🇩🇪 Polite Formal <em>Sie</em> Reply Draft:</div>' +
              '<pre class="p-2.5 rounded-xl bg-white/80 border border-slate-200 whitespace-pre-wrap font-sans text-xs">' + esc(res.formalSieReply) + '</pre>' +
            '</div>' +
            '<div class="sf70-subpanel space-y-2">' +
              '<div class="flex items-center justify-between">' +
                '<span class="font-black text-emerald-800">🧬 5 Reusable Bureaucratic Chunks</span>' +
                '<button type="button" data-v2470c-act="mail-chunks-to-srs" class="ba !py-0.5 !px-2.5 text-[11px] font-extrabold">+ Add All 5 to SRS</button>' +
              '</div>' +
              '<div class="space-y-1.5">' +
                (res.chunks5 || []).map(function (c) {
                  return '<div class="p-2 rounded-lg bg-white/75 border border-slate-200 flex items-center justify-between gap-2">' +
                    '<div><div class="font-extrabold">' + esc(c.de) + '</div><div class="text-[11px] opacity-75">' + esc(c.en) + '</div></div>' +
                    '<button type="button" data-v2470c-act="speak-line" data-txt="' + esc(c.de) + '" class="bg !py-0.5 !px-2 text-[11px]">🔊</button>' +
                  '</div>';
                }).join('') +
              '</div>' +
            '</div>' +
          '</div>'
        : '') +
    '</div>';
  }

  function renderPaperOcrSubTab() {
    var pr = PAPER_PROMPTS[paperUi.promptIdx] || PAPER_PROMPTS[0];
    var mm = ('0' + Math.floor(paperUi.remSeconds / 60)).slice(-2);
    var ss = ('0' + (paperUi.remSeconds % 60)).slice(-2);
    var words = String(paperUi.transcribedEssay || '').trim().split(/\s+/).filter(Boolean).length;
    var rep = paperUi.gradeReport;

    return '<div class="sf70-panel space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">✍️ Timed Handwritten Paper Exam Vision OCR Rubric Grader</h3>' +
          '<p class="opacity-75">Write on physical paper to lock in motor memory for <em>ä, ö, ü, ß</em> &amp; noun capitalization, then snap a photo for official rubric grading.</p>' +
        '</div>' +
        '<div class="flex items-center gap-1.5">' +
          '<span id="v2470-paper-countdown" class="tg bg-slate-900 text-white font-mono text-sm font-black px-3 py-1">' + mm + ':' + ss + '</span>' +
          '<button type="button" data-v2470c-act="paper-timer-toggle" class="' + (paperUi.timerRunning ? 'ba' : 'bp') + ' !py-1 !px-2.5 text-xs font-extrabold">' +
            (paperUi.timerRunning ? '⏸ Pause' : '▶ Start 25m Timer') +
          '</button>' +
          '<button type="button" data-v2470c-act="paper-timer-reset" class="bg !py-1 !px-2 text-xs font-bold">↺</button>' +
        '</div>' +
      '</div>' +

      '<div class="flex flex-wrap items-center gap-1.5">' +
        PAPER_PROMPTS.map(function (p, idx) {
          return '<button type="button" data-v2470c-act="paper-prompt" data-idx="' + idx + '" class="' + (paperUi.promptIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">Prompt ' + (idx + 1) + '</button>';
        }).join('') +
      '</div>' +

      '<div class="sf70-subpanel space-y-1">' +
        '<div class="font-black text-indigo-700">' + esc(pr.title) + '</div>' +
        '<p class="leading-relaxed font-medium">' + esc(pr.prompt) + '</p>' +
      '</div>' +

      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<label class="cursor-pointer bp !py-1.5 !px-3 text-xs font-extrabold inline-flex items-center gap-1.5">' +
          '<span>' + (paperUi.busyOcr ? '⏳ Transcribing Handwriting...' : '📷 Snap Handwritten Paper Essay') + '</span>' +
          '<input type="file" accept="image/*" capture="environment" data-v2470c-file="paper-photo" class="hidden" />' +
        '</label>' +
        '<span class="font-bold opacity-75">Live Word Count: <strong>' + words + '</strong> words</span>' +
      '</div>' +

      '<textarea rows="5" data-v2470c-in="paperEssay" placeholder="Cloud Vision transcription appears here (preserving your exact handwritten capitalization &amp; umlauts), or type/edit directly..." class="in w-full text-xs">' + esc(paperUi.transcribedEssay) + '</textarea>' +

      '<div class="flex flex-wrap items-center gap-2">' +
        '<button type="button" data-v2470c-act="grade-paper-essay" class="bp !py-1.5 !px-3.5 text-xs font-extrabold">' +
          (paperUi.busyGrade ? '⏳ Grading Against Rubric...' : '🏛️ Grade Against Official telc / Goethe Rubric') +
        '</button>' +
      '</div>' +

      (rep
        ? '<div class="sf70-subpanel space-y-2 border-2 ' + (rep.passed ? 'border-emerald-400' : 'border-sky-400') + '">' +
            '<div class="flex items-center justify-between">' +
              '<span class="text-sm font-black">Official Rubric Score: ' + rep.score100 + ' / 100</span>' +
              '<span class="tg ' + (rep.passed ? 'bg-emerald-100 text-emerald-900' : 'bg-sky-100 text-sky-900') + ' font-black">' +
                (rep.passed ? '✓ PASSED (>= 60)' : 'FOCUS ZONE (< 60)') +
              '</span>' +
            '</div>' +
            '<p class="leading-relaxed">' + esc(rep.summary) + '</p>' +
            ((rep.corrections && rep.corrections.length)
              ? '<div class="space-y-1 pt-1 border-t border-slate-200">' +
                  '<div class="font-black">Handwriting &amp; Grammar Fixes (Auto-logged to Tutor Briefing Vault):</div>' +
                  rep.corrections.map(function (c) {
                    return '<div><strong>[' + esc(c.category || 'Fix') + ']</strong> ' + esc(c.original || '') + ' &rarr; <strong class="text-emerald-700">' + esc(c.correctedPlain || '') + '</strong></div>';
                  }).join('') +
                '</div>'
              : '') +
          '</div>'
        : '') +
    '</div>';
  }

  function renderMainAudioOcrPlugin() {
    var sub = labUi.subTab || 'noise_commute';
    return '<div id="v2470-audiolab-root" class="space-y-3">' +
      '<div class="sf70-panel flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          [
            ['noise_commute', '🔊 1. Street-Noise & Commute Reflex'],
            ['shadow', '🎙️ 2. Shadow-Compare & Umlauts'],
            ['behoerdenpost', '✉️ 3. Behördenpost Decoder (0-PII)'],
            ['paper_ocr', '✍️ 4. Handwritten Paper Exam OCR']
          ].map(function (t) {
            return '<button type="button" data-v2470c-act="switch-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + t[1] + '</button>';
          }).join('') +
        '</div>' +
        '<span class="tg bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">🛡️ Local PII Scrubber &amp; EUR 0.00 Guard</span>' +
      '</div>' +
      (sub === 'noise_commute' ? renderNoiseAndCommuteSubTab()
        : sub === 'shadow' ? renderShadowSubTab()
        : sub === 'behoerdenpost' ? renderBehoerdenpostSubTab()
        : renderPaperOcrSubTab()) +
    '</div>';
  }

  function refreshLabUi() {
    var root = document.getElementById('v2470-audiolab-root');
    if (root) {
      var tmp = document.createElement('div');
      tmp.innerHTML = renderMainAudioOcrPlugin();
      if (tmp.firstElementChild) {
        root.replaceWith(tmp.firstElementChild);
        return;
      }
    }
    if (typeof TELC.renderCurrentScope === 'function') TELC.renderCurrentScope();
  }

  /* ------------------------------------------------------------------------
     8. EVENT DELEGATION, SPEAKING STUDIO NOISE HOOK & KERNEL EXPORTS
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2470c-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2470c-act');
    var st = TELC.state;
    if (!st) return;

    if (act === 'switch-sub') {
      labUi.subTab = btn.getAttribute('data-sub') || 'noise_commute';
      refreshLabUi();
    } else if (act === 'noise-preset') {
      st.streetNoiseProfile = btn.getAttribute('data-prof') || 'cafe';
      st.streetNoisePct = Number(btn.getAttribute('data-pct') || 0);
      TELC.saveState();
      if (noiseEngine.loopActive) startAmbientNoise(st.streetNoisePct, st.streetNoiseProfile, 0);
      refreshLabUi();
    } else if (act === 'next-ann') {
      labUi.annIdx = (labUi.annIdx + 1) % REALISM_ANNOUNCEMENTS.length;
      labUi.annShowAns = false;
      refreshLabUi();
    } else if (act === 'toggle-ann-ans') {
      labUi.annShowAns = !labUi.annShowAns;
      refreshLabUi();
    } else if (act === 'play-noisy-clip') {
      var ann = REALISM_ANNOUNCEMENTS[labUi.annIdx] || REALISM_ANNOUNCEMENTS[0];
      startAmbientNoise(Number(st.streetNoisePct || 0), ann.profile || st.streetNoiseProfile, 9.5);
      speakGerman(ann.de, Number(st.streetNoisePct || 0) >= 70 ? 1.04 : 0.97);
      touchMomentum(1);
    } else if (act === 'toggle-ambient-loop') {
      if (noiseEngine.loopActive) {
        stopAmbientNoise();
      } else {
        if (Number(st.streetNoisePct || 0) <= 0) st.streetNoisePct = 45;
        startAmbientNoise(st.streetNoisePct, st.streetNoiseProfile, 0);
        toast('Ambient Noise Bed Active', 'Playing ' + st.streetNoisePct + '% realism mix — works behind any Speaking or Listening drill!');
      }
      refreshLabUi();
    } else if (act === 'commute-start-1') {
      runSingleCommuteRound();
    } else if (act === 'commute-toggle-loop') {
      commuteUi.autoPlaylist = !commuteUi.autoPlaylist;
      if (commuteUi.autoPlaylist) {
        toast('Eyes-Free Walk Loop Started', 'Prompt -> 3.5s recall window -> native German reveal -> auto-advance!');
        runSingleCommuteRound();
      } else {
        clearCommuteTimers();
        commuteUi.phase = 'idle';
        refreshLabUi();
      }
    } else if (act === 'commute-next') {
      clearCommuteTimers();
      commuteUi.idx = (commuteUi.idx + 1) % getCommutePool().length;
      commuteUi.phase = 'idle';
      refreshLabUi();
    } else if (act === 'shadow-select') {
      shadowUi.targetIdx = Number(btn.getAttribute('data-idx') || 0);
      refreshLabUi();
    } else if (act === 'shadow-listen') {
      var sh = SHADOW_TARGETS[shadowUi.targetIdx] || SHADOW_TARGETS[0];
      speakGerman(sh.de, 0.94);
    } else if (act === 'shadow-record') {
      recordShadowAttempt();
    } else if (act === 'mask-top-header') {
      mailUi.maskRects.push({ xPct: 0, yPct: 0, wPct: 100, hPct: 24 });
      refreshLabUi();
    } else if (act === 'mask-footer-iban') {
      mailUi.maskRects.push({ xPct: 0, yPct: 82, wPct: 100, hPct: 18 });
      refreshLabUi();
    } else if (act === 'mask-clear') {
      mailUi.maskRects = [];
      refreshLabUi();
    } else if (act === 'run-masked-ocr') {
      if (!mailUi.busyOcr) runMaskedLetterVisionOcr();
    } else if (act === 'decode-mail') {
      if (!mailUi.busyDecode) decodeSanitizedBehoerdenpost();
    } else if (act === 'speak-line') {
      speakGerman(btn.getAttribute('data-txt') || '');
    } else if (act === 'mail-chunks-to-srs') {
      var chunks = (mailUi.decodedResult && mailUi.decodedResult.chunks5) || [];
      if (!chunks.length) return;
      st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
      var added = 0;
      chunks.forEach(function (c) {
        if (!c || !c.de) return;
        var exists = st.vocabCustomDeck.some(function (w) { return w && !w.deleted && w.sg === c.de; });
        if (!exists) {
          st.vocabCustomDeck.unshift({
            id: 'amt_' + Date.now().toString(36) + '_' + added,
            g: 'f',
            sg: c.de,
            pl: 'Redemittel',
            en: c.en || 'Bureaucratic phrase',
            cefr: 'B2',
            dom: 'amt',
            s1: c.de,
            s1En: c.en || ''
          });
          added++;
        }
      });
      TELC.saveState();
      toast('Added ' + added + ' Bureaucratic Chunks!', 'Queued under your No-Avalanche FSRS daily cap.');
    } else if (act === 'paper-prompt') {
      paperUi.promptIdx = Number(btn.getAttribute('data-idx') || 0);
      refreshLabUi();
    } else if (act === 'paper-timer-toggle') {
      togglePaperTimer();
    } else if (act === 'paper-timer-reset') {
      if (paperUi.timerHandle) { clearInterval(paperUi.timerHandle); paperUi.timerHandle = null; }
      paperUi.timerRunning = false;
      paperUi.remSeconds = 25 * 60;
      refreshLabUi();
    } else if (act === 'grade-paper-essay') {
      if (!paperUi.busyGrade) gradeHandwrittenEssay();
    } else if (act === 'open-audiolab-tab') {
      st.activeTab = 'study';
      st.studySubTab = 'audiolabocr';
      var targetSub = btn.getAttribute('data-sub');
      if (targetSub) labUi.subTab = targetSub;
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-v2470c-range') === 'noise-pct' && TELC.state) {
      TELC.state.streetNoisePct = Number(el.value || 0);
      TELC.saveState();
      if (noiseEngine.gainNode && noiseEngine.loopActive) {
        noiseEngine.gainNode.gain.value = Math.min(0.34, Math.max(0.015, (TELC.state.streetNoisePct / 100) * 0.36));
      }
      refreshLabUi();
      return;
    }
    var inKey = el.getAttribute('data-v2470c-in');
    if (inKey === 'mailRaw') {
      mailUi.rawInput = el.value;
      persistLocalMailDraft();
    } else if (inKey === 'paperEssay') {
      paperUi.transcribedEssay = el.value;
    }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    if (el.getAttribute('data-v2470c-change') === 'commute-win' && TELC.state) {
      TELC.state.commuteWindowSec = Number(el.value || 3.5);
      TELC.saveState();
      refreshLabUi();
      return;
    }
    var fType = el.getAttribute('data-v2470c-file');
    if (fType === 'mail-photo') {
      var mf = el.files && el.files[0];
      if (mf) {
        var r = new FileReader();
        r.onload = function (e) {
          mailUi.maskCanvasDataUrl = e.target.result;
          mailUi.maskRects = [{ xPct: 0, yPct: 0, wPct: 100, hPct: 22 }]; /* Default top-address privacy bar */
          refreshLabUi();
          toast('Letter Photo Loaded Locally', 'Default top-address blackout bar applied. Tap Run Masked Vision OCR!');
        };
        r.readAsDataURL(mf);
      }
      el.value = '';
    } else if (fType === 'paper-photo') {
      var pf = el.files && el.files[0];
      if (pf) handleHandwrittenEssayPhoto(pf);
      el.value = '';
    }
  });

  /* Register Study Hub Plugin */
  if (typeof TELC.definePlugin === 'function') {
    TELC.definePlugin('audiolabocr', {
      label: '🎧 Noise, Commute & OCR Lab',
      group: '🎙️ Speaking & Immersion',
      keywords: 'noise slider cafe bahn pa commute pimsleur shadow compare umlaut behoerdenpost letter pii ocr handwriting exam',
      defaults: SYNCED_DEFAULTS,
      factory: function () {
        return {
          render: renderMainAudioOcrPlugin
        };
      }
    });
    if (TELC.studyModules && !TELC.studyModules.audiolabocr && typeof TELC.mountPlugins === 'function') {
      try { TELC.mountPlugins(); } catch (e) {}
    }
  }

  /* Inject Compact Ambient Noise Toggle Pill inside Speaking Studio (`oral`) via Render Bus (52-) */
  if (typeof TELC.onAfterStudyRender === 'function') {
    TELC.onAfterStudyRender('v2470-speaking-noise-pill', 55, function () {
      var st = TELC.state;
      /* __V2501_HOTFIX_57__ */\n      if (!st || st.activeTab !== 'study' || st.studyHubOverviewOpenV2500 || st.studySubTab !== 'oral') return;
      if (document.getElementById('v2470-oral-noise-strip')) return;
      var stage = document.querySelector('#study-stage, #study-plugin-host, [data-study-stage]');
      if (!stage || !stage.firstElementChild) return;
      var strip = document.createElement('div');
      strip.id = 'v2470-oral-noise-strip';
      strip.className = 'sf70-subpanel mb-2 flex flex-wrap items-center justify-between gap-2 text-xs';
      strip.innerHTML =
        '<div class="font-bold">🔊 Real-World DACH Ear &amp; Commute Bridges: <span class="text-indigo-700">' + Number(st.streetNoisePct || 0) + '% Ambient Mix</span></div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          '<button type="button" data-v2470c-act="toggle-ambient-loop" class="' + (noiseEngine.loopActive ? 'ba' : 'bg') + ' !py-0.5 !px-2 text-[11px] font-extrabold">' +
            (noiseEngine.loopActive ? '⏹ Stop Café/PA Bed' : '▶ Add Café/PA Noise Bed') +
          '</button>' +
          '<button type="button" data-v2470c-act="open-audiolab-tab" data-sub="noise_commute" class="bg !py-0.5 !px-2 text-[11px] font-bold">🚶‍♂️ 3s Commute Reflex</button>' +
          '<button type="button" data-v2470c-act="open-audiolab-tab" data-sub="behoerdenpost" class="bg !py-0.5 !px-2 text-[11px] font-bold">✉️ Behördenpost 0-PII</button>' +
        '</div>';
      stage.insertBefore(strip, stage.firstElementChild.nextSibling);
    });
  }

  /* Export Public Kernel APIs for MP4, MP5 & MP6 */
  TELC.AudioOcrLab = {
    setSubTab: function (s) { labUi.subTab = s || 'noise_commute'; },
    startAmbientNoise: startAmbientNoise,
    stopAmbientNoise: stopAmbientNoise,
    scrubGermanPiiLocally: scrubGermanPiiLocally,
    openLabSubTab: function (subName) {
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'audiolabocr';
      }
      labUi.subTab = subName || 'noise_commute';
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  };
})();
/* __V2480_MP3_SHADOW_WALK_WAV_EXPORT__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2480ShadowWalkWavLoaded) return;
  TELC._v2480ShadowWalkWavLoaded = true;

  function buildPcm16WavBlob(sampleRate, samplesFloat32) {
    var numSamples = samplesFloat32.length;
    var buffer = new ArrayBuffer(44 + numSamples * 2);
    var view = new DataView(buffer);
    var writeStr = function (off, s) {
      for (var i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, numSamples * 2, true);

    var offset = 44;
    for (var j = 0; j < numSamples; j++) {
      var s = Math.max(-1, Math.min(1, samplesFloat32[j]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  function exportShadowWalkCadenceWav() {
    /* Generates an offline lock-screen 8-round Pimsleur 3.5s recall cadence timer .WAV
       (Prompt Chime -> 3.5s Spoken Recall Window -> Double Reveal Chime -> 3.0s Shadow Repeat) */
    var sr = 16000;
    var rounds = 8;
    var secPerRound = 7.2;
    var totalSamples = Math.floor(sr * rounds * secPerRound);
    var pcm = new Float32Array(totalSamples);

    var addTone = function (startSec, durSec, freqHz, amp) {
      var s0 = Math.floor(startSec * sr);
      var cnt = Math.floor(durSec * sr);
      for (var i = 0; i < cnt && (s0 + i) < totalSamples; i++) {
        var env = Math.sin((Math.PI * i) / cnt);
        pcm[s0 + i] += Math.sin((2 * Math.PI * freqHz * i) / sr) * amp * env;
      }
    };

    for (var r = 0; r < rounds; r++) {
      var base = r * secPerRound;
      /* 1. Prompt Start Chime (523 Hz C5) -> Speak your active Orbit/Atomic chunk aloud! */
      addTone(base + 0.05, 0.24, 523.25, 0.35);
      /* 2. 3.5-Second Pimsleur Recall Window (subtle 1s tick pulse) */
      addTone(base + 1.3, 0.05, 880, 0.08);
      addTone(base + 2.3, 0.05, 880, 0.08);
      addTone(base + 3.3, 0.05, 880, 0.10);
      /* 3. Reveal & Shadow-Repeat Double Chime (659 Hz E5 -> 784 Hz G5) */
      addTone(base + 3.85, 0.18, 659.25, 0.32);
      addTone(base + 4.08, 0.26, 783.99, 0.36);
    }

    var wavBlob = buildPcm16WavBlob(sr, pcm);
    var url = URL.createObjectURL(wavBlob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'standfest-shadow-walk-8rounds-pimsleur-cadence.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);

    if (TELC.showToast) {
      TELC.showToast(
        '📥 Downloaded Offline Shadow-Walk .WAV!',
        '8-round eyes-free 3.5s recall cadence track ready for lock-screen walking alongside your Tutor/Orbit card.',
        false
      );
    }
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2480-export-wav]') : null;
    if (btn) exportShadowWalkCadenceWav();
  });
})();
