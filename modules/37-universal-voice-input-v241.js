/* =====================================================================
   MODULE 37 (Standfest v24.1): UNIVERSAL HANDS-FREE SPEECH-TO-TEXT (STT)
   ACROSS ALL ELIGIBLE TEXT BOXES PLATFORM-WIDE
   - Zero-Config MutationObserver Attachment across All 7 Pillars & Modals
   - True Hands-Free Mobile Start (Zero Virtual Keyboard Pop-Up on Tap!)
   - Pillar-Smart Auto-Language (`🇩🇪 de-DE` in German Study Hub, `🇬🇧 en-US`
     everywhere else) + 1-Tap `[🇬🇧 EN ⇄ 🇩🇪 DE]` Live Language Flip
   - Continuous Pause-Tolerant `SpeechRecognition` + Spoken Punctuation +
     `MediaRecorder` Gemini Audio Fallback + 1-Tap `[✨ Punctuate]` Polish
   - Suppresses Automatically During Strictly-Timed Mock Exams (`Q9A`)
   ===================================================================== */
/* __V241_MP1_UNIVERSAL_VOICE_INPUT__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  var MIC_SVG =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M5.5 10.5a6.5 6.5 0 0 0 13 0M12 17v4m-3.5 0h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '</svg>';

  var STOP_SVG =
    '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor"/>' +
    '</svg>';

  var ALLOWED_INPUT_TYPES = { '': 1, 'text': 1, 'search': 1 };
  var EXCLUDED_IDS = {
    'gb-composer-in': 1,
    'yv-api-key-in': 1,
    'mp4-relay-url': 1,
    'mp4-auth-sec': 1,
    'mp4-vapid-pub': 1,
    'mp4-vapid-priv': 1,
    'mp4-pair-code-in': 1,
    'gc36-client-id': 1,
    'bp31-pod-url-in': 1,
    'bp31-gh-url': 1,
    'ts35-paste-url': 1
  };
  var SENSITIVE_ID_RE = /(?:api[-_]?key|gemini[-_]?key|yvp[-_]?key|token|secret|vapid|client[-_]?id|passwd|password|pair[-_]?code|sync[-_]?owner|sync[-_]?repo|sync[-_]?path)/i;

  /* Layout-sizing utility classes to mirror onto .v241-stt-wrap so Flex & Grid layouts stay 100% intact */
  var LAYOUT_CLASS_RE = /^(?:flex-1|flex-auto|flex-initial|grow|shrink-0|w-full|!w-\S+|w-\d+\/\d+|w-\d+|min-w-\S+|max-w-\S+|(?:sm:|md:|lg:|xl:)?col-span-\S+)$/;

  var session = {
    active: false,
    mode: '',              /* 'sr' | 'media' */
    lang: 'en-US',
    langOverridden: false,
    el: null,
    elId: '',
    wrap: null,
    sr: null,
    rec: null,
    stream: null,
    chunks: [],
    prefix: '',
    suffix: '',
    finalText: '',
    punctWrap: null,
    punctEl: null,
    punctLang: 'en-US',
    punctTimer: null,
    busyPunct: false
  };

  function isTimedMockExamActiveFor(el) {
    if (!el || !el.closest) return false;
    if (!el.closest('#study-stage')) return false;
    return Boolean(document.getElementById('me-timer-readout'));
  }

  function detectSmartLangForElement(el) {
    if (el && el.getAttribute) {
      var explicit = el.getAttribute('data-stt-lang');
      if (explicit === 'de-DE' || explicit === 'en-US') return explicit;
    }
    if (TELC.state && TELC.state.activeTab === 'study') {
      return 'de-DE';
    }
    if (el && el.closest && el.closest('#study-workspace, #study-stage')) {
      return 'de-DE';
    }
    return 'en-US';
  }

  function isEligibleField(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = el.tagName;
    if (tag !== 'TEXTAREA' && tag !== 'INPUT') return false;
    if (el.disabled || el.readOnly) return false;
    if (el.getAttribute('data-no-stt') === '1') return false;
    if (tag === 'INPUT') {
      var tp = String(el.getAttribute('type') || 'text').toLowerCase();
      if (!ALLOWED_INPUT_TYPES[tp]) return false;
    }
    var id = String(el.id || '');
    if (id && (EXCLUDED_IDS[id] || SENSITIVE_ID_RE.test(id))) return false;
    if (el.closest && el.closest('.v234-gb-overlay, [data-no-stt-zone="1"]')) {
      if (id === 'gb-composer-in') return false;
    }
    if (isTimedMockExamActiveFor(el)) return false;
    return true;
  }

  function enhanceSingleField(el) {
    if (!isEligibleField(el)) return;
    if (el.parentElement && el.parentElement.classList && el.parentElement.classList.contains('v241-stt-wrap')) {
      return;
    }
    if (!el.parentNode) return;

    var isTa = (el.tagName === 'TEXTAREA');
    var rawCls = String(el.className || '');
    var wantsFullBlock = /\b(?:in|ta|w-full|flex-1)\b/.test(rawCls) && !/\b(?:!w-auto|w-auto|inline)\b/.test(rawCls);
    var compDisp = '';
    if (!isTa && !wantsFullBlock) {
      try { compDisp = window.getComputedStyle(el).display; } catch (e) {}
    }
    var isInline = !isTa && !wantsFullBlock && (compDisp === 'inline' || compDisp === 'inline-block');

    var wrap = document.createElement(isInline ? 'span' : 'div');
    var mirrored = ['v241-stt-wrap', isTa ? 'is-ta' : 'is-in'];
    if (isInline) mirrored.push('is-inline');

    var clsList = String(el.className || '').split(/\s+/);
    clsList.forEach(function (c) {
      if (c && LAYOUT_CLASS_RE.test(c)) mirrored.push(c);
    });
    wrap.className = mirrored.join(' ');

    var bar = document.createElement('span');
    bar.className = 'v241-stt-bar no-print';

    var micBtn = document.createElement('button');
    micBtn.type = 'button';
    micBtn.className = 'v241-stt-mic';
    micBtn.setAttribute('data-v241-stt-btn', '1');
    micBtn.setAttribute('tabindex', '-1');
    micBtn.setAttribute('title', 'Hands-free voice input (Click to dictate)');
    micBtn.setAttribute('aria-label', 'Dictate into this field by voice');
    micBtn.innerHTML = MIC_SVG;

    bar.appendChild(micBtn);

    var wasFocused = (document.activeElement === el);
    var selS = null, selE = null;
    if (wasFocused) {
      try { selS = el.selectionStart; selE = el.selectionEnd; } catch (e) {}
    }
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    wrap.appendChild(bar);
    if (wasFocused) {
      try {
        el.focus({ preventScroll: true });
        if (typeof selS === 'number' && typeof selE === 'number') el.setSelectionRange(selS, selE);
      } catch (e) {}
    }
  }

  function scanRootForFields(root) {
    if (!root || !root.querySelectorAll) return;
    /* If strictly-timed Mock Exam is running, unwrap or skip #study-stage inputs */
    var fields = root.querySelectorAll('textarea, input');
    for (var i = 0; i < fields.length; i++) {
      enhanceSingleField(fields[i]);
    }
  }

  /* =====================================================================
     1. SPOKEN PUNCTUATION & SMART SPACING / CAPITALIZATION FORMATTER
     ===================================================================== */
  function formatSpokenText(rawChunk, lang, isMultiline, prevChar) {
    var s = String(rawChunk || '');
    if (!s.trim()) return '';

    if (lang === 'de-DE') {
      if (isMultiline) {
        s = s.replace(/\s*\b(?:neue\s+zeile|nächste\s+zeile)\b\s*/gi, '\n');
        s = s.replace(/\s*\b(?:neuer\s+absatz)\b\s*/gi, '\n\n');
      }
      s = s.replace(/\s+\bkomma\b/gi, ',');
      s = s.replace(/\s+\bfragezeichen\b/gi, '?');
      s = s.replace(/\s+\bausrufezeichen\b/gi, '!');
      s = s.replace(/\s+\bdoppelpunkt\b/gi, ':');
      s = s.replace(/\s+\bsemikolon\b/gi, ';');
    } else {
      if (isMultiline) {
        s = s.replace(/\s*\b(?:new\s+line|next\s+line)\b\s*/gi, '\n');
        s = s.replace(/\s*\b(?:new\s+paragraph|next\s+paragraph)\b\s*/gi, '\n\n');
      }
      s = s.replace(/\s+\bfull\s+stop\b/gi, '.');
      s = s.replace(/\s+\bcomma\b/gi, ',');
      s = s.replace(/\s+\bquestion\s+mark\b/gi, '?');
      s = s.replace(/\s+\bexclamation\s+(?:mark|point)\b/gi, '!');
      s = s.replace(/\s+\bsemicolon\b/gi, ';');
    }

    s = s.replace(/[ \t]+([.,!?:;])/g, '$1');
    s = s.replace(/([.!?]\s+)([a-zäöü])/g, function (_, p1, ch) { return p1 + ch.toUpperCase(); });
    s = s.replace(/(\n\s*)([a-zäöü])/g, function (_, p1, ch) { return p1 + ch.toUpperCase(); });

    var trimmed = s.trim();
    if (!trimmed) return '';

    var needsLeadSpace = Boolean(prevChar && !/[\s(\[{"'„“\n]/.test(prevChar) && !/^[.,!?:;\n]/.test(trimmed));
    var atSentenceStart = !prevChar || /[.!?\n]\s*$/.test(prevChar);
    if (atSentenceStart && /^[a-zäöü]/.test(trimmed)) {
      trimmed = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    }
    return (needsLeadSpace ? ' ' : '') + trimmed;
  }

  function dispatchFieldInputEvents(el) {
    if (!el) return;
    try {
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) {}
  }

  function resolveLiveField() {
    if (session.el && document.body.contains(session.el)) return session.el;
    if (session.elId) {
      var found = document.getElementById(session.elId);
      if (found) {
        session.el = found;
        session.wrap = found.closest ? found.closest('.v241-stt-wrap') : null;
        renderBarControls();
        return found;
      }
    }
    return null;
  }

  function writeTranscriptToField(interimRaw, fireSaveEvents) {
    var el = resolveLiveField();
    if (!el) return;
    var isTa = (el.tagName === 'TEXTAREA');
    var prevChar = session.prefix ? session.prefix.slice(-1) : '';
    var combinedSpoken = (session.finalText + (interimRaw ? (' ' + interimRaw) : '')).trim();
    var formatted = formatSpokenText(combinedSpoken, session.lang, isTa, prevChar);
    var joinSuffixSpace = Boolean(
      formatted && session.suffix &&
      !/[\s.,!?:;\n]$/.test(formatted) &&
      !/^[\s.,!?:;\n)\]}]/.test(session.suffix)
    );
    var nextVal = session.prefix + formatted + (joinSuffixSpace ? ' ' : '') + session.suffix;
    el.value = nextVal;

    /* Auto-scroll textarea to follow dictated text */
    if (isTa) {
      el.scrollTop = el.scrollHeight;
    }
    if (fireSaveEvents) {
      dispatchFieldInputEvents(el);
    }
  }

  /* =====================================================================
     2. UI CONTROLS RENDERER ON ACTIVE / RECENTLY DICTATED BOX
     ===================================================================== */
  function clearPunctChip() {
    if (session.punctTimer) {
      clearTimeout(session.punctTimer);
      session.punctTimer = null;
    }
    var prevW = session.punctWrap;
    session.punctWrap = null;
    session.punctEl = null;
    if (prevW && document.body.contains(prevW)) {
      var bar = prevW.querySelector('.v241-stt-bar');
      if (bar && (!session.active || session.wrap !== prevW)) {
        bar.innerHTML = '<button type="button" class="v241-stt-mic" data-v241-stt-btn="1" tabindex="-1" title="Hands-free voice input" aria-label="Dictate into this field by voice">' + MIC_SVG + '</button>';
      }
    }
  }

  function showPunctChipFor(wrap, el, lang) {
    clearPunctChip();
    if (!wrap || !el || !(TELC.hasPersonalKey && TELC.hasPersonalKey())) return;
    var wordCnt = String(el.value || '').trim().split(/\s+/).filter(Boolean).length;
    if (wordCnt < 4 || (el.tagName !== 'TEXTAREA' && String(el.value || '').length < 24)) return;

    session.punctWrap = wrap;
    session.punctEl = el;
    session.punctLang = lang;

    var bar = wrap.querySelector('.v241-stt-bar');
    if (!bar) return;
    bar.innerHTML =
      '<button type="button" class="v241-stt-chip is-punct" data-v241-punct-btn="1" tabindex="-1" title="Tidy punctuation &amp; capitalization with AI (keeps your exact words)">' +
        (session.busyPunct ? '⏳…' : '✨ Punctuate') +
      '</button>' +
      '<button type="button" class="v241-stt-mic" data-v241-stt-btn="1" tabindex="-1" title="Dictate more" aria-label="Dictate into this field by voice">' + MIC_SVG + '</button>';

    session.punctTimer = setTimeout(function () {
      if (!session.busyPunct) clearPunctChip();
    }, 18000);
  }

  function renderBarControls() {
    if (!session.wrap || !document.body.contains(session.wrap)) return;
    var bar = session.wrap.querySelector('.v241-stt-bar');
    if (!bar) return;

    if (!session.active) {
      session.wrap.removeAttribute('data-stt-active');
      bar.innerHTML = '<button type="button" class="v241-stt-mic" data-v241-stt-btn="1" tabindex="-1" title="Hands-free voice input" aria-label="Dictate into this field by voice">' + MIC_SVG + '</button>';
      return;
    }

    session.wrap.setAttribute('data-stt-active', '1');
    var isDe = (session.lang === 'de-DE');
    bar.innerHTML =
      '<button type="button" class="v241-stt-chip" data-v241-lang-btn="1" tabindex="-1" title="Switch dictation language (English / Deutsch)">' +
        (!session.micReady && session.mode === 'sr' ? '🟡 Wait…' : (isDe ? '🟢 DE' : '🟢 EN')) +
      '</button>' +
      '<button type="button" class="v241-stt-mic is-rec" data-v241-stt-btn="1" tabindex="-1" title="Stop dictation" aria-label="Stop voice dictation">' +
        STOP_SVG +
      '</button>';
  }

  /* =====================================================================
     3. ENGINE A: LIVE BROWSER SPEECHRECOGNITION + ENGINE B: GEMINI FALLBACK
     ===================================================================== */
  function stopActiveDictation(showPolishChip) {
    var wasActive = session.active;
    var prevWrap = session.wrap;
    var prevEl = resolveLiveField();
    var prevLang = session.lang;

    session.active = false;

    if (session.sr) {
      var oldSr = session.sr;
      session.sr = null;
      try { oldSr.stop(); } catch (e) {}
    }

    if (session.rec) {
      var oldRec = session.rec;
      session.rec = null;
      try { if (oldRec.state === 'recording') { try { oldRec.requestData(); } catch (e0) {} setTimeout(function () { try { if (oldRec.state !== 'inactive') oldRec.stop(); } catch (e1) {} }, 140); } else if (oldRec.state !== 'inactive') oldRec.stop(); } catch (e) {}
    } else if (session.stream) {
      try { session.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      session.stream = null;
    }

    if (wasActive && prevEl && session.mode === 'sr') {
      writeTranscriptToField('', true);
    }

    if (prevWrap) {
      prevWrap.removeAttribute('data-stt-active');
      var bar = prevWrap.querySelector('.v241-stt-bar');
      if (bar) {
        bar.innerHTML = '<button type="button" class="v241-stt-mic" data-v241-stt-btn="1" tabindex="-1" title="Hands-free voice input" aria-label="Dictate into this field by voice">' + MIC_SVG + '</button>';
      }
    }

    session.el = null;
    session.elId = '';
    session.wrap = null;
    session.mode = ''; session.micReady = false;
    if (TELC.Audio && TELC.Audio.scheduleWarmMicRelease) TELC.Audio.scheduleWarmMicRelease(45000);

    if (wasActive && showPolishChip && prevWrap && prevEl) {
      showPunctChipFor(prevWrap, prevEl, prevLang);
    }
  }

  function initCursorAnchors(el) {
    var val = String(el.value || '');
    var sPos = val.length, ePos = val.length;
    if (document.activeElement === el && typeof el.selectionStart === 'number') {
      sPos = el.selectionStart;
      ePos = typeof el.selectionEnd === 'number' ? el.selectionEnd : sPos;
    }
    session.prefix = val.slice(0, sPos);
    session.suffix = val.slice(ePos);
    session.finalText = '';
  }

  function startSpeechRecognitionEngine() {
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    session.mode = 'sr';
    session.micReady = false;
    renderBarControls();
    var launchSr = function () {
      if (!session.active) return;
      var r = new Rec();
      r.lang = session.lang;
      r.continuous = true;
      r.interimResults = true;
      session.sr = r;
      r.addEventListener('audiostart', function () {
        if (session.sr !== r || !session.active) return;
        session.micReady = true;
        renderBarControls();
        if (TELC.Audio && TELC.Audio.playMicReadyTick) TELC.Audio.playMicReadyTick();
      });

    r.addEventListener('result', function (ev) {
      if (session.sr !== r || !session.active) return;
      var newFinal = '', interim = '';
      for (var i = ev.resultIndex; i < ev.results.length; i++) {
        var tr = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) newFinal += tr + ' ';
        else interim += tr;
      }
      if (newFinal.trim()) {
        session.finalText = (session.finalText + ' ' + newFinal.trim()).trim();
        writeTranscriptToField(interim, true);
      } else {
        writeTranscriptToField(interim, false);
      }
    });

    r.addEventListener('error', function (ev) {
      if (session.sr !== r) return;
      var code = (ev && ev.error) || '';
      if (code === 'no-speech') return; /* Auto-restarted in 'end' across pauses */
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        TELC.showToast('🎙️ Microphone Permission Needed', 'Allow microphone access in Chrome to use hands-free dictation.', false);
      }
      stopActiveDictation(false);
    });

    r.addEventListener('end', function () {
      if (session.sr !== r) return;
      if (session.active) {
        /* Auto-resume seamlessly across natural breathing pauses until user taps [⏹]! */
        try { r.start(); return; } catch (e) {}
      }
      stopActiveDictation(true);
    });

      try {
        r.start();
      } catch (e) {
        stopActiveDictation(false);
      }
    };
    if (TELC.Audio && TELC.Audio.acquireWarmMicStream) {
      TELC.Audio.acquireWarmMicStream(function () { launchSr(); });
    } else {
      launchSr();
    }
  }

  function startMediaRecorderGeminiFallback(targetEl, targetWrap, lang) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder === 'undefined') {
      TELC.showToast('Voice Dictation Unavailable', 'Browser lacks SpeechRecognition and MediaRecorder.', false);
      stopActiveDictation(false);
      return;
    }
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      TELC.showToast('Connect Gemini Key or Use Chrome', 'This browser lacks native SpeechRecognition — add your Gemini key for AI audio transcription.', false);
      stopActiveDictation(false);
      return;
    }
    session.mode = 'media';
    session.chunks = [];

    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      if (!session.active || session.el !== targetEl) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return;
      }
      session.stream = stream;
      var mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus'
        : (MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : '');
      var rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      session.rec = rec;

      rec.addEventListener('dataavailable', function (e) {
        if (e.data && e.data.size > 0) session.chunks.push(e.data);
      });

      rec.addEventListener('stop', function () {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        session.stream = null;
        if (!session.chunks.length) return;
        var blob = new Blob(session.chunks, { type: rec.mimeType || 'audio/webm' });
        var reader = new FileReader();
        reader.addEventListener('loadend', function () {
          var dataUrl = String(reader.result || '');
          var b64 = dataUrl.split(',')[1] || '';
          if (!b64) return;
          TELC.showToast('⏳ Transcribing Voice…', 'Converting recorded audio via Gemini Fast…', false);
          TELC.callAI({
            taskId: 'stt-transcribe-ai',
            temp: 0.1,
            maxTokens: 700,
            system: 'Transcribe the speaker\'s audio accurately into clean punctuated ' + (lang === 'de-DE' ? 'German (Deutsch)' : 'English') + '. Return ONLY the transcribed words with no commentary.',
            mediaParts: [{ inlineData: { mimeType: blob.type || 'audio/webm', data: b64 } }],
            prompt: 'Transcribe cleanly:'
          }, function (txt, err) {
            if (txt && !err && targetEl) {
              var cur = String(targetEl.value || '');
              var sep = (cur && !/\s$/.test(cur)) ? ' ' : '';
              targetEl.value = cur + sep + txt.trim();
              dispatchFieldInputEvents(targetEl);
              showPunctChipFor(targetWrap, targetEl, lang);
            } else {
              TELC.showToast('Transcription Notice', err || 'Could not transcribe audio clip.', false);
            }
          });
        });
        reader.readAsDataURL(blob);
      });

      session.micReady = true; renderBarControls(); if (TELC.Audio && TELC.Audio.playMicReadyTick) TELC.Audio.playMicReadyTick(); rec.start(250);
    }).catch(function () {
      TELC.showToast('🎙️ Microphone Blocked', 'Allow microphone permission to dictate hands-free.', false);
      stopActiveDictation(false);
    });
  }

  function startDictationOnField(el, wrap, optForcedLang) {
    clearPunctChip();
    if (TELC.StudioTTS && TELC.StudioTTS.stop) TELC.StudioTTS.stop();
    if (TELC.BibleReader && TELC.BibleReader.stopTts) TELC.BibleReader.stopTts();

    session.active = true;
    session.el = el;
    session.elId = el.id || '';
    session.wrap = wrap;
    session.lang = optForcedLang || detectSmartLangForElement(el);
    initCursorAnchors(el);
    renderBarControls();

    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (Rec) {
      startSpeechRecognitionEngine();
    } else {
      startMediaRecorderGeminiFallback(el, wrap, session.lang);
    }
  }

  function runOneTapAiPunctuate() {
    var el = session.punctEl, wrap = session.punctWrap, lang = session.punctLang;
    if (!el || !wrap || session.busyPunct) return;
    var raw = String(el.value || '').trim();
    if (!raw) { clearPunctChip(); return; }

    session.busyPunct = true;
    var chip = wrap.querySelector('[data-v241-punct-btn]');
    if (chip) chip.textContent = '⏳ Polishing…';

    var sys = 'Fix punctuation, sentence capitalization' + (lang === 'de-DE' ? ', and German noun capitalization' : '') +
      ' in the user\'s dictated text. STRICT RULE: Preserve 100% of the user\'s exact words, tone, and meaning — do NOT rewrite, summarize, or add words. Return ONLY the punctuated text.';

    TELC.callAI({
      taskId: 'stt-punct-ai',
      temp: 0.1,
      maxTokens: 900,
      system: sys,
      prompt: raw
    }, function (polished, err) {
      session.busyPunct = false;
      if (polished && !err) {
        el.value = polished.trim();
        dispatchFieldInputEvents(el);
        TELC.showToast('✨ Punctuation Tidied', 'Kept your exact words with clean punctuation.', false);
      }
      clearPunctChip();
    });
  }

  /* =====================================================================
     4. DELEGATED HANDS-FREE POINTER EVENTS & MUTATION OBSERVER
     ===================================================================== */
  /* Prevent mobile virtual keyboard pop-up & preserve cursor selection! */
  document.addEventListener('pointerdown', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-v241-stt-btn], [data-v241-lang-btn], [data-v241-punct-btn]')) {
      ev.preventDefault();
    }
  }, { passive: false });

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;

    var micBtn = t.closest('[data-v241-stt-btn]');
    if (micBtn) {
      ev.preventDefault();
      ev.stopPropagation();
      var wrap = micBtn.closest('.v241-stt-wrap');
      var field = wrap ? wrap.querySelector('textarea, input') : null;
      if (!field) return;

      if (session.active && (session.el === field || (session.elId && session.elId === field.id))) {
        stopActiveDictation(true);
      } else {
        if (session.active) stopActiveDictation(false);
        startDictationOnField(field, wrap, '');
      }
      return;
    }

    var langBtn = t.closest('[data-v241-lang-btn]');
    if (langBtn && session.active) {
      ev.preventDefault();
      ev.stopPropagation();
      var nextLang = (session.lang === 'de-DE') ? 'en-US' : 'de-DE';
      var curField = resolveLiveField();
      var curWrap = session.wrap;
      stopActiveDictation(false);
      if (curField && curWrap) {
        startDictationOnField(curField, curWrap, nextLang);
      }
      return;
    }

    var punctBtn = t.closest('[data-v241-punct-btn]');
    if (punctBtn) {
      ev.preventDefault();
      ev.stopPropagation();
      runOneTapAiPunctuate();
    }
  }, true);

  /* Stop active dictation cleanly if user switches main pillar tabs */
  document.addEventListener('click', function (ev) {
    var nav = ev.target && ev.target.closest ? ev.target.closest('[data-act="nav"], [data-act="study-sub"]') : null;
    if (nav && session.active) {
      stopActiveDictation(false);
    }
  });

  var scanScheduled = false;
  function scheduleDomScan() {
    if (scanScheduled) return;
    scanScheduled = true;
    requestAnimationFrame(function () {
      scanScheduled = false;
      scanRootForFields(document.body);
    });
  }

  if (typeof MutationObserver === 'function') {
    var mo = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length) {
          scheduleDomScan();
          break;
        }
      }
    });
    if (document.body) {
      mo.observe(document.body, { childList: true, subtree: true });
    } else {
      document.addEventListener('DOMContentLoaded', function () {
        mo.observe(document.body, { childList: true, subtree: true });
        scheduleDomScan();
      });
    }
  }

  TELC.VoiceInput = {
    scan: function () { scanRootForFields(document.body); },
    stop: function () { stopActiveDictation(false); },
    isListening: function () { return Boolean(session.active); }
  };

  scheduleDomScan();
  setTimeout(scheduleDomScan, 120);
})();
