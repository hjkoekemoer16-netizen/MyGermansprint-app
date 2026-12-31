/* ============================================================================
   STANDFEST v24.5.1 — MODULE 45: TALKING STUDIO SAY-IT & GRAMMAR COACH
   - Native 4th Talking Studio sub-tab (`coach`) on Desktop & Phone
   - Sentence Tester, Inline Diff Grader, 5-Color Visual Sentence-Bracket Card
   - Cloud Natural Language (`analyzeSyntax`) + Cloud STT Word-Confidence Mic
   - Separate Coaching Examples across A1, A2, B1, B2, and C1 · VDE
   Strict-CSP • Zero Inline Handlers • 95% Free-Tier €0.00 Guard
   ============================================================================ */
/* __V2451_MP1_STUDIO_GRAMMAR_COACH__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2451GrammarCoachLoaded) return;
  TELC._v2451GrammarCoachLoaded = true;

  var CACHE_LS_KEY = 'telc_study_translator_v1';

  var ui = {
    draft: 'Ich möchte meine Jungs heute früher abholen, weil wir haben einen Termin beim Kinderarzt.',
    busy: false,
    recOn: false,
    recBusy: false,
    recCtx: null,
    recStream: null,
    recProc: null,
    recChunks: [],
    sttBadges: [],
    result: null,
    cache: {}
  };

  try {
    var raw = window.localStorage ? window.localStorage.getItem(CACHE_LS_KEY) : null;
    var parsed = raw ? JSON.parse(raw) : null;
    if (parsed && parsed.coachCache && typeof parsed.coachCache === 'object') {
      ui.cache = parsed.coachCache;
    }
    if (parsed && parsed.lastCoachDraft) {
      ui.draft = String(parsed.lastCoachDraft);
    }
  } catch (e) {}

  function saveCoachVault() {
    try {
      if (!window.localStorage) return;
      var cur = {};
      try { cur = JSON.parse(window.localStorage.getItem(CACHE_LS_KEY) || '{}') || {}; } catch (e2) {}
      cur.coachCache = ui.cache;
      cur.lastCoachDraft = ui.draft;
      window.localStorage.setItem(CACHE_LS_KEY, JSON.stringify(cur));
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripTags(s) {
    if (TELC.stripColorTags) return TELC.stripColorTags(String(s || ''));
    return String(s || '').replace(/\{[a-z]+:([^}]+)\}/g, '$1');
  }

  function renderTagged(s) {
    var rawStr = String(s || '');
    if (/\{[mfnpy]:/.test(rawStr) && typeof TELC.highlightDE === 'function') {
      return TELC.highlightDE(rawStr);
    }
    return esc(rawStr)
      .replace(/\{m:([^}]+)\}/g, '<span class="cm">$1</span>')
      .replace(/\{f:([^}]+)\}/g, '<span class="cf">$1</span>')
      .replace(/\{n:([^}]+)\}/g, '<span class="cn">$1</span>')
      .replace(/\{p:([^}]+)\}/g, '<span class="cp">$1</span>')
      .replace(/\{y:([^}]+)\}/g, '<span class="cy">$1</span>');
  }

  function refreshStage() {
    if (TELC.state && TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'oral') {
      if (typeof TELC.renderStudyStage === 'function') TELC.renderStudyStage();
      else if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  }

  /* Deterministic Offline Grammar Analyzer & Multi-Level Builder */
  function buildOfflineCoachResult(inputStr) {
    var s = String(inputStr || '').trim();
    var fixed = s;
    var score = 88;
    var badge = 'B1 Spoken Check • Clean Core Structure';
    var diffHtml = esc(s);
    var ruleTitle = 'German Verb-Second (Pos 2) & Verbal Bracket Blueprint';
    var ruleTip = 'Anchor your conjugated main verb in Position 2, place modal infinitives/participles at the right bracket, and send finite verbs to the very end after subordinating connectors (weil, dass, wenn, obwohl, bevor).';
    var slots = [];

    /* Detect classic `weil/dass/wenn/obwohl + subj + verb` main-clause word order mistake */
    var mSub = s.match(/^(.*,\s*(?:weil|dass|wenn|obwohl|da)\s+)(wir|ich|du|er|sie|es|ihr|Sie)\s+(haben|bin|ist|sind|hat|muss|müssen|kann|können|möchte|möchten|brauche|brauchen|arbeite|arbeiten)\s+([^.?!]+)([.?!]?)$/i);
    if (mSub) {
      score = 81;
      badge = 'B1 Target • 1 Nebensatz Word-Order Fix';
      var p1 = mSub[1], subj = mSub[2], vrb = mSub[3], rest = mSub[4].trim(), punc = mSub[5] || '.';
      fixed = p1 + subj + ' ' + rest + ' ' + vrb + punc;
      diffHtml = esc(p1 + subj + ' ') +
        '<span class="line-through text-rose-700 bg-rose-100 px-1 rounded">' + esc(vrb) + '</span> ' +
        esc(rest) + ' <span class="bg-emerald-100 text-emerald-950 font-extrabold px-1.5 py-0.5 rounded">' + esc(vrb) + '</span>' + esc(punc);
      ruleTitle = 'Subordinate Clause Verb Kick ("weil" -> Finite Verb to the Very End)';
      ruleTip = 'After "weil", "dass", "wenn", or "obwohl", kick the conjugated verb ("' + vrb + '") to the final slot! Live speaking tip: if you already started speaking and want normal Position-2 order, use "denn" instead of "weil".';
      slots = [
        { label: 'Main Clause', text: p1.replace(/,\s*\S+\s*$/, ''), kind: 'std' },
        { label: 'Connector', text: (p1.match(/(weil|dass|wenn|obwohl|da)/i) || ['weil'])[0], kind: 'verb' },
        { label: 'Subj + Objects', text: subj + ' ' + rest, kind: 'std' },
        { label: 'Verb-End ⚡', text: vrb + punc, kind: 'focus' }
      ];
    }

    /* Detect Nebensatz-first missing main-clause inversion (`Bevor wir ..., wir müssen ...`) */
    var mInv = fixed.match(/^((?:Bevor|Wenn|Weil|Obwohl|Während|Sobald)\s+[^,]+),\s+(wir|ich|du|er|sie|es|ihr|Sie)\s+(müssen|muss|können|kann|sollten|wollen|gehen|machen|prüfen|schalten)\s+(.+)$/i);
    if (mInv) {
      score = Math.min(score, 76);
      badge = 'B1–B2 • Nebensatz-First Inversion ("Verb, Verb")';
      fixed = mInv[1] + ', ' + mInv[3] + ' ' + mInv[2] + ' ' + mInv[4];
      diffHtml = esc(mInv[1] + ', ') +
        '<span class="line-through text-rose-700 bg-rose-100 px-1 rounded">' + esc(mInv[2] + ' ' + mInv[3]) + '</span> ' +
        '<span class="bg-emerald-100 text-emerald-950 font-extrabold px-1.5 py-0.5 rounded">' + esc(mInv[3] + ' ' + mInv[2]) + '</span> ' + esc(mInv[4]);
      ruleTitle = 'Nebensatz-First Inversion ("Verb, Verb" Around the Comma!)';
      ruleTip = 'When a sentence begins with a subordinate clause, that entire clause occupies Position 1 — so the main-clause verb ("' + mInv[3] + '") must follow immediately after the comma!';
      slots = [
        { label: 'Pos 1 (Nebensatz)', text: mInv[1] + ',', kind: 'verb' },
        { label: 'Main Pos 2 ⚡', text: mInv[3], kind: 'focus' },
        { label: 'Subject', text: mInv[2], kind: 'std' },
        { label: 'Rest + Bracket', text: mInv[4], kind: 'verb' }
      ];
    }

    /* Detect `mit die ...` Dative plural case error */
    if (/\bmit\s+die\s+([A-ZÄÖÜ][a-zäöüß]+)/.test(fixed)) {
      score = Math.min(score, 77);
      badge = 'A2–B1 • Dative Plural Case Fix';
      fixed = fixed.replace(/\bmit\s+die\s+([A-ZÄÖÜ][a-zäöüß]+?)(n?)\b/, function (_, noun, nEnd) {
        return 'mit den ' + noun + (nEnd ? nEnd : 'n');
      });
      diffHtml = esc(s).replace(/mit\s+die\s+([A-ZÄÖÜ][a-zäöüß]+)/,
        'mit <span class="line-through text-rose-700 bg-rose-100 px-1 rounded">die $1</span> <span class="bg-emerald-100 text-emerald-950 font-extrabold px-1.5 py-0.5 rounded">den $1n</span>');
      ruleTitle = '"mit" Always Governs Dative (+ "-n" on Dative Plural Nouns!)';
      ruleTip = 'Prepositions aus, bei, mit, nach, seit, von, zu are 100% Dative: plural "die" shifts to "den" and plural nouns add "-n" (mit den Kindern).';
    }

    if (!slots.length) {
      var toks = fixed.split(/\s+/);
      slots = [
        { label: 'Pos 1 (Vorfeld)', text: toks[0] || '', kind: 'std' },
        { label: 'Pos 2 (Verb) ⚡', text: toks[1] || '', kind: 'verb' },
        { label: 'Mittelfeld', text: toks.slice(2, Math.max(3, toks.length - 1)).join(' '), kind: 'std' },
        { label: 'Right Bracket', text: toks.length > 2 ? toks[toks.length - 1] : '✓', kind: 'focus' }
      ];
    }

    return {
      source: '⚡ Instant Offline Coach (Connect Gemini Key for Custom A1–C1 Rewrites)',
      input: s,
      score: score,
      badge: badge,
      corrected: fixed,
      diffHtml: diffHtml,
      bestTagged: fixed,
      ruleTitle: ruleTitle,
      ruleTip: ruleTip,
      syntaxNote: '',
      slots: slots,
      levels: [
        { level: 'A1', title: 'Short & Direct', deTagged: fixed, en: 'Simple, clear spoken step.', why: 'Short main clauses keep Position-2 verb placement effortless.' },
        { level: 'A2', title: 'Connected Everyday', deTagged: fixed, en: 'Everyday conversational phrasing.', why: 'Connects clauses safely with familiar everyday words.' },
        { level: 'B1', title: 'Natural Exam & Parent Standard', deTagged: fixed, en: 'Polite, natural B1 sentence.', why: 'Clean main + subordinate verb bracket for telc B1 speaking.' },
        { level: 'B2', title: 'Smooth Idiomatic German', deTagged: fixed, en: 'Native-sounding everyday/work German.', why: 'Upgrades collocations and connectors smoothly.' },
        { level: 'C1 · VDE', title: 'Formal / Engineering Register', deTagged: fixed, en: 'Crisp formal or technical DIN VDE register.', why: 'High-precision phrasing for official letters and technical discussions.' }
      ]
    };
  }

  function runCoachGrading(optText) {
    var s = String(optText != null ? optText : ui.draft).trim();
    if (!s) {
      TELC.showToast('Enter a Sentence First', 'Type or dictate a sentence you want to test and coach.', false);
      return;
    }
    ui.draft = s;
    saveCoachVault();

    var cKey = s.toLowerCase();
    if (ui.cache[cKey]) {
      ui.result = ui.cache[cKey];
      refreshStage();
      return;
    }

    var CS = TELC.CloudSuite;
    var syntaxPromise = (CS && typeof CS.analyzeSyntax === 'function')
      ? CS.analyzeSyntax(s).catch(function () { return null; })
      : Promise.resolve(null);

    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      ui.result = buildOfflineCoachResult(s);
      syntaxPromise.then(function (syn) {
        if (syn && syn.syntaxNote && ui.result) {
          ui.result.syntaxNote = syn.syntaxNote;
          if (syn.taggedText) ui.result.bestTagged = syn.taggedText;
          refreshStage();
        }
      });
      refreshStage();
      return;
    }

    ui.busy = true;
    refreshStage();

    var sys = [
      'You are the Standfest German Speaking & Grammar Coach for Hennie (dad of 3 boys [12y, 8y, 5m] & electrical/industrial VDE engineer in Bremen-Burglesum).',
      'If the user typed English or mixed German/English, convert to their intended German sentence, grade gently, explain the #1 grammar/word-order/case rule clearly, build a 4-to-7 slot sentence-bracket map, and give better ways to say it for ALL 5 German levels separately (A1, A2, B1, B2, C1 · VDE).',
      'Use Standfest 5-color tags in `bestTagged` and every `levels[].deTagged`: {m:der/masc} {f:die/fem} {n:das/neut} {p:plural} {y:verbs/case-shifts/connectors}.',
      'Return ONLY valid JSON matching:',
      '{"score":number,"badge":"short summary","corrected":"clean plain German","wrongSpan":"exact wrong substring from input or empty","rightSpan":"replacement substring","bestTagged":"5-color tagged corrected sentence","ruleTitle":"clear rule headline","ruleTip":"2 concise encouraging sentences + live speaking shortcut","slots":[{"label":"Pos 1","text":"...","kind":"std|verb|focus"}],"levels":[{"level":"A1","title":"...","deTagged":"...","en":"...","why":"1-line tip"},{"level":"A2","title":"...","deTagged":"...","en":"...","why":"..."},{"level":"B1","title":"...","deTagged":"...","en":"...","why":"..."},{"level":"B2","title":"...","deTagged":"...","en":"...","why":"..."},{"level":"C1 · VDE","title":"...","deTagged":"...","en":"...","why":"..."}]}'
    ].join('\n');

    TELC.callAI({
      taskId: 'sf45-grammar-coach',
      expectJson: true,
      temp: 0.3,
      maxTokens: 1900,
      system: sys,
      prompt: 'Test, grade, and coach this sentence across A1..C1:\n"' + s.slice(0, 420) + '"'
    }, function (js, err) {
      syntaxPromise.then(function (syn) {
        ui.busy = false;
        if (!js || typeof js !== 'object' || !Array.isArray(js.levels) || err) {
          var fb = buildOfflineCoachResult(s);
          if (syn && syn.syntaxNote) fb.syntaxNote = syn.syntaxNote;
          ui.result = fb;
          refreshStage();
          return;
        }

        var diffHtml = esc(s);
        if (js.wrongSpan && s.indexOf(js.wrongSpan) !== -1) {
          diffHtml = esc(s).replace(
            esc(js.wrongSpan),
            '<span class="line-through text-rose-700 bg-rose-100 px-1 rounded">' + esc(js.wrongSpan) + '</span> ' +
            '<span class="bg-emerald-100 text-emerald-950 font-extrabold px-1.5 py-0.5 rounded">' + esc(js.rightSpan || js.corrected || '') + '</span>'
          );
        }

        var built = {
          source: '✨ AI Teacher + Visual Blueprint',
          input: s,
          score: Math.max(0, Math.min(100, Number(js.score) || 86)),
          badge: String(js.badge || 'Coached & Upgraded'),
          corrected: String(js.corrected || stripTags(js.bestTagged) || s),
          diffHtml: diffHtml,
          bestTagged: String(js.bestTagged || js.corrected || s),
          ruleTitle: String(js.ruleTitle || 'German Word-Order & Case Check'),
          ruleTip: String(js.ruleTip || ''),
          syntaxNote: (syn && syn.syntaxNote) ? syn.syntaxNote : '',
          slots: Array.isArray(js.slots) && js.slots.length ? js.slots : buildOfflineCoachResult(js.corrected || s).slots,
          levels: js.levels
        };

        ui.result = built;
        var keys = Object.keys(ui.cache);
        if (keys.length >= 24) delete ui.cache[keys[0]];
        ui.cache[cKey] = built;
        saveCoachVault();
        refreshStage();
      });
    });
  }

  /* 16kHz LINEAR16 PCM Cloud STT Word-Confidence Mic (with Browser SpeechRecognition fallback) */
  function downsampleTo16kPcm(float32Arr, inRate) {
    var ratio = inRate / 16000;
    var outLen = Math.round(float32Arr.length / ratio);
    var res = new Int16Array(outLen);
    for (var i = 0; i < outLen; i++) {
      var idx = Math.min(float32Arr.length - 1, Math.round(i * ratio));
      var v = Math.max(-1, Math.min(1, float32Arr[idx]));
      res[i] = v < 0 ? v * 0x8000 : v * 0x7FFF;
    }
    return res;
  }

  function pcmChunksToBase64(chunks) {
    var tot = chunks.reduce(function (a, c) { return a + c.length; }, 0);
    var merged = new Int16Array(tot);
    var off = 0;
    chunks.forEach(function (c) { merged.set(c, off); off += c.length; });
    var u8 = new Uint8Array(merged.buffer);
    var parts = [], step = 0x8000;
    for (var i = 0; i < u8.length; i += step) {
      parts.push(String.fromCharCode.apply(null, u8.subarray(i, i + step)));
    }
    return window.btoa(parts.join(''));
  }

  function toggleSpeakToTestMic() {
    var CS = TELC.CloudSuite;
    var apiKey = CS && CS.resolveKey ? CS.resolveKey() : '';
    var canCloudStt = Boolean(apiKey && CS.canConsumeFreeTier && CS.canConsumeFreeTier('sttMinutes', 0.15) && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    if (ui.recOn) {
      finishCloudSttRecording(apiKey, CS);
      return;
    }

    if (canCloudStt) {
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        var ctx = new Ctx();
        var src = ctx.createMediaStreamSource(stream);
        var proc = ctx.createScriptProcessor(4096, 1, 1);
        ui.recCtx = ctx;
        ui.recStream = stream;
        ui.recProc = proc;
        ui.recChunks = [];
        ui.recOn = true;
        ui.sttBadges = [];
        proc.onaudioprocess = function (e) {
          if (!ui.recOn) return;
          ui.recChunks.push(downsampleTo16kPcm(e.inputBuffer.getChannelData(0), ctx.sampleRate));
        };
        src.connect(proc);
        proc.connect(ctx.destination);
        refreshStage();
        setTimeout(function () {
          if (ui.recOn) finishCloudSttRecording(apiKey, CS);
        }, 6500);
      }).catch(function () {
        runBrowserSpeechFallback();
      });
      return;
    }
    runBrowserSpeechFallback();
  }

  function finishCloudSttRecording(apiKey, CS) {
    ui.recOn = false;
    ui.recBusy = true;
    try { if (ui.recProc) ui.recProc.disconnect(); } catch (e) {}
    try { if (ui.recStream) ui.recStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e2) {}
    try { if (ui.recCtx) ui.recCtx.close(); } catch (e3) {}
    refreshStage();

    var b64 = pcmChunksToBase64(ui.recChunks);
    ui.recChunks = [];
    if (!b64) { ui.recBusy = false; refreshStage(); return; }

    window.fetch('https://speech.googleapis.com/v1/speech:recognize?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 16000,
          languageCode: 'de-DE',
          enableAutomaticPunctuation: true,
          enableWordConfidence: true
        },
        audio: { content: b64 }
      })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      ui.recBusy = false;
      if (CS && CS.recordUsage) CS.recordUsage('sttMinutes', 0.1);
      var alt = j && j.results && j.results[0] && j.results[0].alternatives && j.results[0].alternatives[0];
      if (alt && alt.transcript) {
        ui.sttBadges = (alt.words || []).map(function (w) {
          return { word: w.word, pct: Math.round((Number(w.confidence) || 0.9) * 100) };
        });
        runCoachGrading(alt.transcript);
      } else {
        TELC.showToast('🎙️ No Speech Detected', 'Tap Speak Draft and say your sentence clearly.', false);
        refreshStage();
      }
    }).catch(function () {
      ui.recBusy = false;
      refreshStage();
    });
  }

  function runBrowserSpeechFallback() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      TELC.showToast('🎙️ Voice Mic Unavailable', 'Type your sentence directly or add a Cloud STT key in Settings.', false);
      return;
    }
    var r = new SR();
    r.lang = 'de-DE';
    r.interimResults = false;
    r.onresult = function (ev) {
      var txt = ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript;
      if (txt) runCoachGrading(txt);
    };
    r.start();
    TELC.showToast('🎙️ Listening (de-DE)…', 'Speak the German sentence you want to test.', false);
  }

  function saveSentenceToVocab(deTaggedOrPlain, enMeaning, cefrLvl) {
    var plain = stripTags(deTaggedOrPlain).trim();
    if (!plain) return;
    var mNoun = /\b(der|die|das)\s+([A-ZÄÖÜ][a-zäöüßA-ZÄÖÜ-]+)/.exec(plain);
    var card = mNoun ? {
      g: mNoun[1] === 'der' ? 'm' : (mNoun[1] === 'das' ? 'n' : 'f'),
      sg: mNoun[2],
      pl: '',
      en: enMeaning || plain,
      cefr: cefrLvl || 'B1',
      dom: 'coach',
      s1: deTaggedOrPlain,
      s1En: enMeaning || ''
    } : {
      g: 'x',
      sg: plain.slice(0, 56),
      pl: 'Spoken Pattern',
      en: enMeaning || 'Coached German sentence',
      cefr: cefrLvl || 'B1',
      dom: 'coach',
      s1: deTaggedOrPlain,
      s1En: enMeaning || ''
    };

    var added = 0;
    if (TELC.LexiconBus && typeof TELC.LexiconBus.harvestWords === 'function') {
      added = TELC.LexiconBus.harvestWords([card], '🧪 Grammar Coach');
    } else if (TELC.state) {
      TELC.state.vocabCustomDeck = Array.isArray(TELC.state.vocabCustomDeck) ? TELC.state.vocabCustomDeck : [];
      TELC.state.vocabCustomDeck.unshift(Object.assign({ id: 'coach_' + Date.now(), updatedAt: Date.now() }, card));
      added = 1;
      TELC.saveState(true);
    }
    TELC.showToast(added ? '🃏 Saved to My Vocab & Orbit!' : '✓ Already in My Vocab', card.sg + ' (' + (cefrLvl || 'B1') + ')', false);
  }

  function renderCoachWorkspaceHtml() {
    if (!ui.result && !ui.busy) {
      ui.result = buildOfflineCoachResult(ui.draft);
    }
    var r = ui.result;

    var sttRow = !ui.sttBadges.length ? '' :
      '<div class="flex flex-wrap items-center gap-1 pt-1 text-[11px]">' +
        '<span class="font-extrabold text-slate-500">🎙️ Cloud STT Word Clarity:</span>' +
        ui.sttBadges.map(function (b) {
          var cls = b.pct >= 88 ? 'bg-emerald-100 text-emerald-950' : (b.pct >= 72 ? 'bg-amber-100 text-amber-950' : 'bg-rose-100 text-rose-950');
          return '<span class="px-1.5 py-0.5 rounded font-bold ' + cls + '">' + esc(b.word) + ' ' + b.pct + '%</span>';
        }).join('') +
      '</div>';

    var bodyHtml = '';
    if (ui.busy) {
      bodyHtml = '<div class="cd text-center py-8 text-xs font-extrabold text-indigo-800 animate-pulse">✨ Grading grammar, building Visual Word-Order Blueprint &amp; crafting A1 → C1/VDE level upgrades…</div>';
    } else if (r) {
      var slotsHtml = (r.slots || []).map(function (sl) {
        var kCls = sl.kind === 'focus' ? 'sf2451-slot is-focus' : (sl.kind === 'verb' ? 'sf2451-slot is-verb' : 'sf2451-slot');
        return '<div class="' + kCls + '">' +
          '<div class="text-[10px] uppercase tracking-wider text-indigo-200 font-bold">' + esc(sl.label) + '</div>' +
          '<div class="text-xs font-extrabold text-white mt-0.5">' + esc(sl.text) + '</div>' +
        '</div>';
      }).join('');

      var lvlBadgeCls = {
        'A1': 'bg-emerald-100 text-emerald-950 border-emerald-300',
        'A2': 'bg-teal-100 text-teal-950 border-teal-300',
        'B1': 'bg-indigo-100 text-indigo-950 border-indigo-300',
        'B2': 'bg-purple-100 text-purple-950 border-purple-300'
      };

      var lvlsHtml = (r.levels || []).map(function (lv) {
        var tag = String(lv.level || 'B1');
        var plainDe = stripTags(lv.deTagged || '');
        var bCls = lvlBadgeCls[tag] || 'bg-amber-100 text-amber-950 border-amber-300';
        return '<div class="cd !p-3 flex flex-col justify-between gap-2">' +
          '<div class="space-y-1.5">' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<div class="flex items-center gap-1.5">' +
                '<span class="px-2 py-0.5 rounded-md border text-xs font-black ' + bCls + '">' + esc(tag) + '</span>' +
                '<span class="text-xs font-extrabold text-slate-800">' + esc(lv.title || '') + '</span>' +
              '</div>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                '<button type="button" data-act=" studio-tts-coach" data-txt="' + esc(plainDe) + '" class="bg !py-0.5 !px-2 !text-[11px]">🔊 Listen</button>' +
                '<button type="button" data-act="sf45-lvl-vocab" data-de="' + esc(lv.deTagged || plainDe) + '" data-en="' + esc(lv.en || '') + '" data-lvl="' + esc(tag) + '" class="ba !py-0.5 !px-2 !text-[11px]">+ Vocab</button>' +
              '</div>' +
            '</div>' +
            '<div class="text-sm font-bold leading-snug text-slate-900">' + renderTagged(lv.deTagged || plainDe) + '</div>' +
            (lv.en ? '<div class="text-xs text-slate-500">🇬🇧 ' + esc(lv.en) + '</div>' : '') +
          '</div>' +
          (lv.why ? '<div class="text-[11px] text-slate-600 border-t border-slate-200/70 pt-1.5">💡 ' + esc(lv.why) + '</div>' : '') +
        '</div>';
      }).join('').replace(/data-act=" studio-tts-coach"/g, 'data-act="sf45-tts"');

      bodyHtml =
        '<div class="cd !border-emerald-300 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-black">Score: ' + r.score + ' / 100</span>' +
              '<span class="tg bg-indigo-100 text-indigo-950 font-bold">' + esc(r.badge) + '</span>' +
              '<span class="text-[10.5px] text-slate-500 font-semibold">' + esc(r.source || '') + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5">' +
              '<button type="button" data-act="sf45-tts" data-txt="' + esc(r.corrected) + '" class="bp !py-1 !px-2.5 !text-xs">🔊 Hear Corrected</button>' +
              '<button type="button" data-act="sf45-lvl-vocab" data-de="' + esc(r.bestTagged || r.corrected) + '" data-en="Corrected spoken sentence" data-lvl="B1" class="ba !py-1 !px-2.5 !text-xs">🃏 + My Vocab</button>' +
            '</div>' +
          '</div>' +
          '<div class="text-[11px] font-bold text-slate-500">Exact Inline Diff Correction:</div>' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold">' + r.diffHtml + '</div>' +
          '<div class="text-sm font-extrabold pt-0.5">✅ Best Natural German: ' + renderTagged(r.bestTagged) + '</div>' +
        '</div>' +

        '<div class="sf2451-blueprint space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-300/35 text-[10px] font-extrabold tracking-wider">🗺️ VISUAL GRAMMAR &amp; WORD-ORDER CARD</span>' +
            '<span class="text-[11px] text-indigo-200 font-semibold">Sentence Bracket &amp; Case Blueprint</span>' +
          '</div>' +
          '<div class="text-sm font-extrabold text-amber-200">' + esc(r.ruleTitle) + '</div>' +
          '<div class="sf2451-slot-row">' + slotsHtml + '</div>' +
          (r.syntaxNote ? '<div class="text-[10.5px] font-mono text-emerald-300 bg-white/10 rounded-lg px-2.5 py-1.5">🧬 Cloud NL Syntax/Case: ' + esc(r.syntaxNote) + '</div>' : '') +
          '<div class="rounded-lg bg-white/10 border border-white/15 p-2.5 text-xs text-slate-100 leading-relaxed">🎯 <strong>Rule &amp; Speaking Tip:</strong> ' + esc(r.ruleTip) + '</div>' +
        '</div>' +

        '<div class="space-y-2">' +
          '<div class="text-xs font-extrabold uppercase tracking-wider text-slate-600">🪜 Better Ways to Say It — All 5 German Levels Separately (A1 → C1 · VDE)</div>' +
          '<div class="sf2451-lvl-grid">' + lvlsHtml + '</div>' +
        '</div>';
    }

    return '<div class="space-y-3" id="sf45-coach-root">' +
      '<div class="cd space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-extrabold text-slate-900">🧪 Say-It Sentence Tester, Grader &amp; Multi-Level Coach</h3>' +
            '<p class="text-xs text-slate-500">Type or speak any sentence you want to say (in German or English) for immediate correction, visual grammar rules &amp; A1–C1 upgrades.</p>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1 text-[11px]">' +
            '<button type="button" data-act="sf45-sample" data-s="Ich möchte meine Jungs heute früher abholen, weil wir haben einen Termin beim Kinderarzt." class="bg !py-0.5 !px-2 !text-[11px]">Sample: Doctor</button>' +
            '<button type="button" data-act="sf45-sample" data-s="Wir gehen heute mit die Kinder in den Knoops Park spazieren." class="bg !py-0.5 !px-2 !text-[11px]">Sample: Dative</button>' +
            '<button type="button" data-act="sf45-sample" data-s="Bevor wir arbeiten an die Anlage, wir müssen den Strom abschalten." class="bg !py-0.5 !px-2 !text-[11px]">Sample: VDE</button>' +
          '</div>' +
        '</div>' +
        '<div class="flex flex-col sm:flex-row gap-2">' +
          '<textarea id="sf45-draft-ta" rows="2" data-no-stt="1" class="in flex-1 !text-sm font-medium" placeholder="Type or speak any sentence you want to test…">' + esc(ui.draft) + '</textarea>' +
          '<div class="flex sm:flex-col gap-1.5 shrink-0">' +
            '<button type="button" data-act="sf45-grade" class="bp flex-1 !py-2 !px-4 !text-xs font-extrabold">' + (ui.busy ? '⏳ Coaching…' : '✅ Grade & Coach') + '</button>' +
            '<button type="button" data-act="sf45-mic" class="' + (ui.recOn ? 'br animate-pulse' : 'bg') + ' !py-1.5 !px-3 !text-xs font-bold">' + (ui.recOn ? '⏹ Stop & Grade' : (ui.recBusy ? '⏳ STT…' : '🎙️ Speak Draft')) + '</button>' +
          '</div>' +
        '</div>' +
        sttRow +
      '</div>' +
      bodyHtml +
    '</div>';
  }

  /* Hook `TELC.studyModules.oral.render` cleanly so `coach` is Sub-Tab 4 on Desktop & Phone */
  function installOralStudioSubTabHook() {
    if (!TELC.studyModules || !TELC.studyModules.oral || TELC.studyModules.oral._v2451CoachHooked) return;
    var origRender = TELC.studyModules.oral.render;
    TELC.studyModules.oral._v2451CoachHooked = true;

    TELC.studyModules.oral.render = function () {
      var st = TELC.state || {};
      var sub = st.speakingSubTab || 'exam';
      /* Render base HTML using `'exam'` temporarily if `'coach'` is active so we reuse the native top switcher */
      if (sub === 'coach') st.speakingSubTab = 'exam';
      var baseHtml = origRender.apply(this, arguments);
      st.speakingSubTab = sub;

      var tpl = document.createElement('template');
      tpl.innerHTML = baseHtml;
      var rootDiv = tpl.content.firstElementChild;
      if (!rootDiv) return baseHtml;

      /* 1. Phone `<select data-v235-spk-sub="1">` */
      var mobSel = rootDiv.querySelector('select[data-v235-spk-sub]');
      if (mobSel && !mobSel.querySelector('option[value="coach"]')) {
        var opt = document.createElement('option');
        opt.value = 'coach';
        opt.textContent = '🧪 4. Say-It & Grammar Coach';
        if (sub === 'coach') {
          Array.prototype.forEach.call(mobSel.options, function (o) { o.removeAttribute('selected'); });
          opt.setAttribute('selected', 'selected');
        }
        mobSel.appendChild(opt);
      }

      /* 2. Desktop 3-column grid -> 4-column grid */
      var grid = rootDiv.querySelector('.md\\:grid-cols-3');
      if (grid) {
        grid.className = grid.className.replace('md:grid-cols-3', 'sm:grid-cols-2 lg:grid-cols-4');
        if (sub === 'coach') {
          Array.prototype.forEach.call(grid.querySelectorAll('button[data-act="spk-sub-tab"]'), function (b) {
            b.className = 'text-left px-3 py-2 rounded-xl border transition flex flex-col justify-between bg-slate-800/80 text-slate-100 border-slate-700 hover:bg-slate-800';
          });
        }
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-act', 'spk-sub-tab');
        btn.setAttribute('data-sub', 'coach');
        var on = (sub === 'coach');
        btn.className = 'text-left px-3 py-2 rounded-xl border transition flex flex-col justify-between ' +
          (on ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md' : 'bg-slate-800/80 text-slate-100 border-slate-700 hover:bg-slate-800');
        btn.innerHTML = '<span class="text-xs font-extrabold">🧪 4. Say-It &amp; Grammar Coach</span>' +
          '<span class="text-[10px] font-semibold ' + (on ? 'text-slate-800' : 'text-indigo-200') + '">Sentence Tester • Visual Rules • A1–C1</span>';
        grid.appendChild(btn);
      }

      /* 3. Replace stage body when `sub === 'coach'` */
      if (sub === 'coach') {
        while (rootDiv.children.length > 1) {
          rootDiv.removeChild(rootDiv.lastElementChild);
        }
        var stageWrap = document.createElement('div');
        stageWrap.innerHTML = renderCoachWorkspaceHtml();
        if (stageWrap.firstElementChild) rootDiv.appendChild(stageWrap.firstElementChild);
      }

      return rootDiv.outerHTML;
    };
  }

  /* Public API used by Translator (`🧪 Coach in Talking Studio ->` shortcut) & Family Sick-Note helper */
  TELC.GrammarCoach = {
    openWithSentence: function (seedText, autoRun) {
      if (!TELC.state) return;
      var clean = String(seedText || '').trim();
      if (clean) {
        ui.draft = clean;
        ui.sttBadges = [];
        saveCoachVault();
      }
      TELC.state.activeTab = 'study';
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.studySubTab = 'oral';
      TELC.state.speakingSubTab = 'coach';
      TELC.saveState();
      installOralStudioSubTabHook();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      if (autoRun !== false && ui.draft) {
        setTimeout(function () { runCoachGrading(ui.draft); }, 30);
      }
    },
    grade: runCoachGrading
  };

  TELC.registerActions({
    'sf45-grade': function () {
      var ta = document.getElementById('sf45-draft-ta');
      if (ta) ui.draft = ta.value;
      ui.sttBadges = [];
      runCoachGrading(ui.draft);
    },
    'sf45-sample': function (el) {
      var s = (el && el.getAttribute('data-s')) || '';
      if (!s) return;
      ui.draft = s;
      ui.sttBadges = [];
      runCoachGrading(s);
    },
    'sf45-mic': function () {
      toggleSpeakToTestMic();
    },
    'sf45-tts': function (el) {
      var txt = (el && el.getAttribute('data-txt')) || '';
      if (txt && TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
        TELC.StudioTTS.speak(txt, 'role:lukas');
      }
    },
    'sf45-lvl-vocab': function (el) {
      if (!el) return;
      saveSentenceToVocab(el.getAttribute('data-de') || '', el.getAttribute('data-en') || '', el.getAttribute('data-lvl') || 'B1');
    }
  });

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'sf45-draft-ta') {
      ui.draft = ev.target.value;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.target && ev.target.id === 'sf45-draft-ta' && ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
      ev.preventDefault();
      runCoachGrading(ev.target.value);
    }
  });

  installOralStudioSubTabHook();
  setTimeout(installOralStudioSubTabHook, 50);
})();
