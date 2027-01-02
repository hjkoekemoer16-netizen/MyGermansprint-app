/* ============================================================================
   STANDFEST v24.5.2 — MODULE 49: EXPANDED STUDIO & SOUTH AFRICAN (en-ZA)
   SCRIPTURE VOICES + GLOBAL STUDY LISTENING CARDS VOICE HUB
   - 18+ Curated Male & Female Scripture Voices (SA en-ZA, Deep Studio Male,
     Warm Studio Female, Slow Contemplative 0.86x, Family Storytelling)
   - Dedicated Google Cloud `Studio` 95% Free-Tier €0.00 Guard (950k/1M bytes)
   - Global `Settings -> Voices` Hub for Study Listening Cards (`TELC.ttsBtn`
     & `StudioTTS`) with `🎭 Auto-Alternate Male & Female` + Speed + Preview
   - Shared `TELC.VoiceHubV2452.speakEnglish(...)` for AI Life Concierge
   Strict-CSP • Zero Inline Handlers • 0 Bytes of Keys Synced to GitHub
   ============================================================================ */
/* __V2452_MP2_VOICES_SCRIPTURE_STUDY_ZA__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2452VoicesHubLoaded) return;
  TELC._v2452VoicesHubLoaded = true;

  var VOICE_CAST_KEY = 'telc_voice_casting_v1';
  var CLOUD_TTS_KEY = 'telc_cloud_tts_vault_v1';
  var STUDIO_FREE_CAP_95 = 950000; /* 95% of 1,000,000 free monthly Google Cloud Studio bytes */

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /* ==========================================================================
     1. CURATED SCRIPTURE, SOUTH AFRICAN (`en-ZA`) & GERMAN STUDY CATALOGS
     Note: Custom English profile IDs start with `en-GB-` or `en-US-` so Module
     27's `isCloudHdFaithChoice` regex (`/^en-(?:GB|US)-/i`) accepts all 18+
     profiles seamlessly without modifying Module 27 on disk!
     ========================================================================== */

  var SCRIPTURE_VOICE_GROUPS = [
    {
      group: '🇿🇦 South African English (OS Neural + Cloud Waterfall)',
      items: [
        { id: 'en-GB-ZA-Male',   label: '🇿🇦 SA Warm Male — Deep & Measured (Luke Neural / Baritone • 0.93x)', lang: 'en-ZA', cloudLang: 'en-GB', cloudName: 'en-GB-Wavenet-B', fallbackName: 'en-GB-Wavenet-B', rate: 0.93, pitch: -1.2, gender: 'M', isZa: true, tier: 'wavenet' },
        { id: 'en-GB-ZA-Female', label: '🇿🇦 SA Warm Female — Clear & Warm (Leah/Tessa Neural / Cloud en-ZA • 0.94x)', lang: 'en-ZA', cloudLang: 'en-ZA', cloudName: 'en-ZA-Standard-A', fallbackName: 'en-GB-Wavenet-F', rate: 0.94, pitch: 0, gender: 'F', isZa: true, tier: 'standard' }
      ]
    },
    {
      group: '🎙️ Deep & Reverent Male (Studio & Neural2 HD)',
      items: [
        { id: 'en-US-Studio-Q',  label: '✨ Studio Q — Deep Pastoral Baritone (US Male • 0.92x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Studio-Q', fallbackName: 'en-US-Wavenet-J', rate: 0.92, pitch: 0, gender: 'M', tier: 'studio' },
        { id: 'en-GB-Studio-B',  label: '✨ Studio B — Warm Reverent British Male (UK Studio • 0.92x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Studio-B', fallbackName: 'en-GB-Neural2-D', rate: 0.92, pitch: 0, gender: 'M', tier: 'studio' },
        { id: 'en-GB-Neural2-D', label: '🎙️ Neural2-D — Deep Resonant British Baritone (0.91x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Neural2-D', fallbackName: 'en-GB-Wavenet-B', rate: 0.91, pitch: -1.2, gender: 'M', tier: 'neural2' },
        { id: 'en-US-Wavenet-J', label: '🎙️ WaveNet-J — Rich Warm American Male (0.93x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Wavenet-J', fallbackName: 'en-US-Wavenet-D', rate: 0.93, pitch: -1.0, gender: 'M', tier: 'wavenet' },
        { id: 'en-US-Wavenet-D', label: '🎙️ WaveNet-D — Classic Reverent US Male (0.93x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Wavenet-D', fallbackName: 'en-US-Wavenet-D', rate: 0.93, pitch: -0.8, gender: 'M', tier: 'wavenet' },
        { id: 'en-GB-Wavenet-B', label: '🇬🇧 WaveNet-B — Oliver (Warm UK Male • 0.95x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Wavenet-B', fallbackName: 'en-GB-Wavenet-B', rate: 0.95, pitch: -0.6, gender: 'M', tier: 'wavenet' }
      ]
    },
    {
      group: '🕊️ Warm & Comforting Female (Studio & Neural2 HD)',
      items: [
        { id: 'en-US-Studio-O',  label: '✨ Studio O — Warm Expressive Devotional Female (US Studio • 0.94x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Studio-O', fallbackName: 'en-US-Neural2-F', rate: 0.94, pitch: 0, gender: 'F', tier: 'studio' },
        { id: 'en-GB-Studio-C',  label: '✨ Studio C — Gentle Articulate British Female (UK Studio • 0.94x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Studio-C', fallbackName: 'en-GB-Neural2-A', rate: 0.94, pitch: 0, gender: 'F', tier: 'studio' },
        { id: 'en-US-Neural2-F', label: '🕊️ Neural2-F — Soft Encouraging US Female (0.93x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Neural2-F', fallbackName: 'en-US-Wavenet-F', rate: 0.93, pitch: -0.4, gender: 'F', tier: 'neural2' },
        { id: 'en-GB-Neural2-A', label: '🕊️ Neural2-A — Calm Clear British Female (0.94x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Neural2-A', fallbackName: 'en-GB-Wavenet-F', rate: 0.94, pitch: 0, gender: 'F', tier: 'neural2' },
        { id: 'en-GB-Wavenet-F', label: '🇬🇧 WaveNet-F — Charlotte (Warm UK Female • 0.95x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Wavenet-F', fallbackName: 'en-GB-Wavenet-F', rate: 0.95, pitch: 0, gender: 'F', tier: 'wavenet' },
        { id: 'en-US-Wavenet-F', label: '🇺🇸 WaveNet-F — Grace (Warm US Female • 0.95x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Wavenet-F', fallbackName: 'en-US-Wavenet-F', rate: 0.95, pitch: 0, gender: 'F', tier: 'wavenet' }
      ]
    },
    {
      group: '🌙 Slow Contemplative & Evening Psalms (Meditative • 0.86x)',
      items: [
        { id: 'en-GB-Slow-Psalm-M', label: '🌙 Slow Contemplative Baritone — Evening Psalm Male (0.86x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Neural2-D', fallbackName: 'en-GB-Wavenet-B', rate: 0.86, pitch: -1.6, gender: 'M', tier: 'neural2' },
        { id: 'en-US-Slow-Psalm-F', label: '🌙 Slow Peaceful Evening Female — Night Examen (0.86x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Studio-O', fallbackName: 'en-US-Wavenet-F', rate: 0.86, pitch: 0, gender: 'F', tier: 'studio' },
        { id: 'en-US-Slow-Baritone', label: '🌙 Slow Reverent American Baritone — Quiet Selah (0.87x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Wavenet-D', fallbackName: 'en-US-Wavenet-D', rate: 0.87, pitch: -1.4, gender: 'M', tier: 'wavenet' }
      ]
    },
    {
      group: '👨‍👩‍👦‍👦 Clear Family Table Storytelling (20:00 Boys Devotion)',
      items: [
        { id: 'en-GB-Fam-Story-M', label: '👨‍👩‍👦‍👦 Clear British Storyteller Male — WaveNet-D (0.97x)', lang: 'en-GB', cloudLang: 'en-GB', cloudName: 'en-GB-Wavenet-D', fallbackName: 'en-GB-Wavenet-B', rate: 0.97, pitch: 0, gender: 'M', tier: 'wavenet' },
        { id: 'en-US-Chirp3-HD-Aoede', label: '🎭 Chirp 3 HD — Aoede (Expressive Narrative Female • 0.97x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Chirp3-HD-Aoede', fallbackName: 'en-US-Wavenet-F', rate: 0.97, pitch: 0, gender: 'F', tier: 'chirp3' },
        { id: 'en-US-Chirp3-HD-Charon', label: '🎭 Chirp 3 HD — Charon (Expressive Narrative Male • 0.97x)', lang: 'en-US', cloudLang: 'en-US', cloudName: 'en-US-Chirp3-HD-Charon', fallbackName: 'en-US-Wavenet-D', rate: 0.97, pitch: 0, gender: 'M', tier: 'chirp3' }
      ]
    }
  ];

  var STUDY_DE_VOICES = [
    { id: 'variety_mf',      label: '🎭 Natural Variety — Auto-Alternate Realistic Male & Female Across Cards', gender: 'ALT' },
    { id: 'de-DE-Studio-B',  label: '✨ Studio B — Deep Warm German Broadcast Male (Studio HD)', cloudName: 'de-DE-Studio-B', fallbackName: 'de-DE-Neural2-D', gender: 'M', tier: 'studio', pitch: 0 },
    { id: 'de-DE-Studio-C',  label: '✨ Studio C — Warm Articulate German Teacher Female (Studio HD)', cloudName: 'de-DE-Studio-C', fallbackName: 'de-DE-Neural2-F', gender: 'F', tier: 'studio', pitch: 0 },
    { id: 'de-DE-Neural2-D', label: '🎙️ Neural2-D — Calm Clear Baritone Male (1M Free/mo)', cloudName: 'de-DE-Neural2-D', fallbackName: 'de-DE-Wavenet-D', gender: 'M', tier: 'neural2', pitch: -0.6 },
    { id: 'de-DE-Neural2-F', label: '🕊️ Neural2-F — Clear Friendly German Female (1M Free/mo)', cloudName: 'de-DE-Neural2-F', fallbackName: 'de-DE-Wavenet-F', gender: 'F', tier: 'neural2', pitch: 0.2 },
    { id: 'de-DE-Wavenet-D', label: '🌊 WaveNet-D — Lukas Deep Everyday Male (4M Free/mo)', cloudName: 'de-DE-Wavenet-D', fallbackName: 'de-DE-Wavenet-D', gender: 'M', tier: 'wavenet', pitch: -0.4 },
    { id: 'de-DE-Wavenet-B', label: '🌊 WaveNet-B — Markus Crisp Technical Male (4M Free/mo)', cloudName: 'de-DE-Wavenet-B', fallbackName: 'de-DE-Wavenet-B', gender: 'M', tier: 'wavenet', pitch: -0.8 },
    { id: 'de-DE-Wavenet-F', label: '🌊 WaveNet-F — Julia Warm Everyday Female (4M Free/mo)', cloudName: 'de-DE-Wavenet-F', fallbackName: 'de-DE-Wavenet-F', gender: 'F', tier: 'wavenet', pitch: 0.2 },
    { id: 'de-DE-Wavenet-C', label: '🌊 WaveNet-C — Sabine Clear Articulate Female (4M Free/mo)', cloudName: 'de-DE-Wavenet-C', fallbackName: 'de-DE-Wavenet-C', gender: 'F', tier: 'wavenet', pitch: 0 }
  ];

  var EN_MAP = {};
  SCRIPTURE_VOICE_GROUPS.forEach(function (g) {
    g.items.forEach(function (it) { EN_MAP[it.id] = it; });
  });

  var DE_MAP = {};
  STUDY_DE_VOICES.forEach(function (it) {
    if (it.id !== 'variety_mf') DE_MAP[it.id] = it;
  });

  /* ==========================================================================
     2. ISOLATED LOCAL PREFERENCES & `STUDIO` 95% FREE-TIER `€0` GUARD
     ========================================================================== */

  function getMonthStamp() {
    return new Date().toISOString().slice(0, 7);
  }

  function loadVoicePrefs() {
    var defs = {
      studyVoiceId: 'variety_mf',
      studySpeed: 0.96,
      scriptureVoiceId: 'en-GB-Studio-B',
      conciergeVoiceId: 'en-GB-ZA-Male'
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(VOICE_CAST_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      if (obj.v2452Prefs && typeof obj.v2452Prefs === 'object') {
        return Object.assign(defs, obj.v2452Prefs);
      }
    } catch (e) {}
    return defs;
  }

  var vPrefs = loadVoicePrefs();
  var _altCounter = 0;

  function saveVoicePrefs() {
    try {
      if (!window.localStorage) return;
      var raw = window.localStorage.getItem(VOICE_CAST_KEY);
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      obj.v2452Prefs = vPrefs;
      if (vPrefs.scriptureVoiceId) obj.faithHd = vPrefs.scriptureVoiceId;
      window.localStorage.setItem(VOICE_CAST_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  function getStudioBytesUsed() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(CLOUD_TTS_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      if (obj.studioMonth !== getMonthStamp()) return 0;
      return Number(obj.studioBytesThisMonth) || 0;
    } catch (e) {
      return 0;
    }
  }

  function canUseStudioFreeTier(byteLen) {
    var csVault = (TELC.CloudSuite && TELC.CloudSuite.getVault) ? TELC.CloudSuite.getVault() : null;
    if (csVault && csVault.postTrialFreeLock) {
      /* Even under Post-Trial €0 Lock, permanent Free Tier allows 1M Studio bytes, guarded at 95% */
      if (csVault.freeQuotaGuard95 === false) return true;
    }
    return (getStudioBytesUsed() + Math.max(1, byteLen)) <= STUDIO_FREE_CAP_95;
  }

  function recordStudioBytes(byteLen) {
    try {
      if (!window.localStorage) return;
      var raw = window.localStorage.getItem(CLOUD_TTS_KEY);
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      var m = getMonthStamp();
      if (obj.studioMonth !== m) {
        obj.studioMonth = m;
        obj.studioBytesThisMonth = 0;
      }
      obj.studioBytesThisMonth = (Number(obj.studioBytesThisMonth) || 0) + Math.max(0, byteLen);
      window.localStorage.setItem(CLOUD_TTS_KEY, JSON.stringify(obj));
    } catch (e) {}
  }

  /* ==========================================================================
     3. SOUTH AFRICAN (`en-ZA`) OS NEURAL DETECTOR & CLOUD SPEC RESOLVER
     ========================================================================== */

  function findLocalZaVoice(wantMale) {
    if (!('speechSynthesis' in window)) return null;
    try {
      var all = window.speechSynthesis.getVoices() || [];
      var za = all.filter(function (v) { return /^en[-_]za/i.test(v.lang || '') || /south africa/i.test(v.name || ''); });
      if (!za.length) return null;
      za.sort(function (a, b) {
        var score = function (v) {
          var s = /natural|neural|online|enhanced|premium/i.test(v.name || '') ? 10 : 0;
          var isM = /\bluke\b|\bmale\b/i.test(v.name || '');
          var isF = /\bleah\b|\btessa\b|\bfemale\b/i.test(v.name || '');
          if (wantMale && isM) s += 6;
          if (!wantMale && isF) s += 6;
          return s;
        };
        return score(b) - score(a);
      });
      return za[0] || null;
    } catch (e) {
      return null;
    }
  }

  function buildCloudSpecFromProfile(prof, estBytes, speedOverride) {
    var useFallback = (prof.tier === 'studio' && !canUseStudioFreeTier(estBytes || 240));
    var chosenName = useFallback ? prof.fallbackName : prof.cloudName;
    var chosenLang = chosenName.slice(0, 5);
    var rate = speedOverride || prof.rate || 0.96;
    var pitch = /Studio|Chirp|Polyglot|Standard/i.test(chosenName) ? 0 : (prof.pitch || 0);
    return {
      languageCode: chosenLang,
      name: chosenName,
      speakingRate: rate,
      pitch: pitch,
      _wasStudio: !useFallback && prof.tier === 'studio'
    };
  }

  /* Hook `TELC.VoiceCasting` so Module 38's Stage-2A Google Cloud TTS resolves every new voice cleanly */
  function installVoiceCastingHooks() {
    var VC = TELC.VoiceCasting;
    if (VC && !VC._v2452Extended) {
      VC._v2452Extended = true;

      /* Append new voices into VC.EN_VOICES & VC.DE_VOICES for Master Voice Casting dropdowns too */
      if (Array.isArray(VC.EN_VOICES)) {
        var existingEn = {};
        VC.EN_VOICES.forEach(function (v) { if (v && v.id) existingEn[v.id] = 1; });
        SCRIPTURE_VOICE_GROUPS.forEach(function (g) {
          g.items.forEach(function (it) {
            if (!existingEn[it.id]) VC.EN_VOICES.push({ id: it.id, label: it.label, gender: it.gender });
          });
        });
      }
      if (Array.isArray(VC.DE_VOICES)) {
        var existingDe = {};
        VC.DE_VOICES.forEach(function (v) { if (v && v.id) existingDe[v.id] = 1; });
        STUDY_DE_VOICES.forEach(function (it) {
          if (it.id !== 'variety_mf' && !existingDe[it.id]) {
            VC.DE_VOICES.unshift({ id: it.id, label: it.label, gender: it.gender });
          }
        });
      }

      if (typeof VC.resolveCloudSpec === 'function') {
        var origResolve = VC.resolveCloudSpec;
        VC.resolveCloudSpec = function (voiceToken, langHint) {
          var tok = String(voiceToken || '').trim();
          if (EN_MAP[tok]) {
            var enSpec = buildCloudSpecFromProfile(EN_MAP[tok], 350);
            if (enSpec._wasStudio) recordStudioBytes(350);
            return enSpec;
          }
          if (DE_MAP[tok]) {
            var deSpec = buildCloudSpecFromProfile(DE_MAP[tok], 220, vPrefs.studySpeed);
            if (deSpec._wasStudio) recordStudioBytes(220);
            return deSpec;
          }
          var base = origResolve.apply(VC, arguments);
          /* Guard any direct Studio voice returned by base resolver */
          if (base && /Studio/i.test(base.name || '')) {
            if (!canUseStudioFreeTier(280)) {
              base = Object.assign({}, base, {
                name: /^en-GB/i.test(base.name) ? 'en-GB-Neural2-D' : (/^de-DE/i.test(base.name) ? 'de-DE-Neural2-D' : 'en-US-Neural2-F'),
                pitch: 0
              });
            } else {
              recordStudioBytes(280);
            }
          }
          return base;
        };
      }

      if (typeof VC.isMaleVoice === 'function') {
        var origIsMale = VC.isMaleVoice;
        VC.isMaleVoice = function (voiceToken, lang) {
          var tok = String(voiceToken || '').trim();
          if (EN_MAP[tok]) return EN_MAP[tok].gender === 'M';
          if (DE_MAP[tok]) return DE_MAP[tok].gender === 'M';
          return origIsMale.apply(VC, arguments);
        };
      }
    }
  }

  /* Hook `TELC.callGeminiTTS` so `en-GB-ZA-*` prioritizes genuine local OS Neural `en-ZA` when installed! */
  function installZaTtsWaterfallHook() {
    if (typeof TELC.callGeminiTTS !== 'function' || TELC.callGeminiTTS._v2452ZaWrapped) return;
    var origCallTts = TELC.callGeminiTTS;
    var wrappedCallTts = function (body, onDone) {
      var tok = body && body._sfVoiceToken;
      var prof = tok && EN_MAP[tok];
      if (prof && prof.isZa) {
        var localZa = findLocalZaVoice(prof.gender === 'M');
        if (localZa) {
          /* If caller is Faith BibleReader (`_sfSkipBrowserSpeech: true`), returning null makes
             Module 27 (`L441-443`) run `speakBrowserVerseAt` with full live verse highlighting! */
          if (body._sfSkipBrowserSpeech) {
            onDone(null, 'USE_LOCAL_ZA_NEURAL');
            return;
          }
          var rawPart = (body.contents && body.contents[0] && body.contents[0].parts && body.contents[0].parts[0] && body.contents[0].parts[0].text) || '';
          var cleanTxt = rawPart.replace(/^[\s\S]*?(?:TRANSCRIPT_START|Read verbatim:)[:\s]*/i, '').replace(/TRANSCRIPT_END[\s\S]*$/i, '').trim() || rawPart;
          try { window.speechSynthesis.cancel(); } catch (e) {}
          var u = new SpeechSynthesisUtterance(' ' + cleanTxt);
          if (TELC.Audio && TELC.Audio.pinUtterance) TELC.Audio.pinUtterance(u);
          u.voice = localZa;
          u.lang = localZa.lang || 'en-ZA';
          u.rate = prof.rate || 0.94;
          window.speechSynthesis.speak(u);
          onDone({ _webSpeechHandled: true }, null);
          return;
        }
      }
      return origCallTts.apply(TELC, arguments);
    };
    wrappedCallTts._v2452ZaWrapped = true;
    TELC.callGeminiTTS = wrappedCallTts;
  }

  /* ==========================================================================
     4. WIRE STUDY LISTENING CARDS (`TELC.ttsBtn` & `TELC.StudioTTS`)
     ========================================================================== */

  function pickActiveStudyGermanVoice(explicitVoice) {
    var v = String(explicitVoice || '').trim();
    /* Preserve explicit Oral Exam / Academy roleplay personas & explicit model tests */
    if (v && v !== 'Kore' && v !== 'role:lukas') {
      if (/^role:(?:julia|markus|sabine|examiner|faith)/i.test(v) || /^de-DE-/i.test(v) || /^en-/i.test(v)) {
        return v;
      }
    }
    if (vPrefs.studyVoiceId === 'variety_mf') {
      _altCounter = (_altCounter + 1) % 4;
      var rot = ['de-DE-Wavenet-D', 'de-DE-Wavenet-F', 'de-DE-Neural2-D', 'de-DE-Neural2-F'];
      return rot[_altCounter];
    }
    return vPrefs.studyVoiceId || 'de-DE-Wavenet-D';
  }

  function installStudyListeningHooks() {
    if (typeof TELC.ttsBtn === 'function' && !TELC.ttsBtn._v2452StudyVoice) {
      var origTtsBtn = TELC.ttsBtn;
      var wrappedBtn = function (rawDe, label, extraCls, voice) {
        var effVoice = (!voice || voice === 'Kore') ? 'sf_study_card' : voice;
        return origTtsBtn.call(TELC, rawDe, label, extraCls, effVoice);
      };
      wrappedBtn._v2452StudyVoice = true;
      TELC.ttsBtn = wrappedBtn;
    }

    var ST = TELC.StudioTTS;
    if (ST && !ST._v2452StudyWrapped) {
      ST._v2452StudyWrapped = true;
      if (typeof ST.speak === 'function') {
        var origSpeak = ST.speak;
        ST.speak = function (txt, voice, onDone) {
          var chosen = (voice === 'sf_study_card' || !voice || voice === 'Kore')
            ? pickActiveStudyGermanVoice('')
            : pickActiveStudyGermanVoice(voice);
          return origSpeak.call(ST, txt, chosen, onDone);
        };
      }
      if (typeof ST.playQueue === 'function') {
        var origQueue = ST.playQueue;
        ST.playQueue = function (arr, voice, onAllDone) {
          var chosen = (voice === 'sf_study_card' || !voice || voice === 'Kore')
            ? pickActiveStudyGermanVoice('')
            : pickActiveStudyGermanVoice(voice);
          return origQueue.call(ST, arr, chosen, onAllDone);
        };
      }
    }
  }

  /* ==========================================================================
     5. SPOKEN ENGLISH HELPER (SCRIPTURE PREVIEW & AI CONCIERGE REPLIES)
     ========================================================================== */

  function speakEnglishWithProfile(text, optVoiceId, onDone) {
    var clean = String(text || '').trim();
    if (!clean) { if (onDone) onDone(); return; }
    var vid = optVoiceId || vPrefs.conciergeVoiceId || 'en-GB-ZA-Male';
    var prof = EN_MAP[vid] || EN_MAP['en-GB-ZA-Male'];

    /* 1. Local OS Neural `en-ZA` fast path */
    if (prof && prof.isZa) {
      var zaVoice = findLocalZaVoice(prof.gender === 'M');
      if (zaVoice) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
        var u = new SpeechSynthesisUtterance(' ' + clean);
        if (TELC.Audio && TELC.Audio.pinUtterance) TELC.Audio.pinUtterance(u);
        u.voice = zaVoice;
        u.lang = zaVoice.lang || 'en-ZA';
        u.rate = prof.rate || 0.94;
        if (onDone) u.addEventListener('end', onDone);
        window.speechSynthesis.speak(u);
        return;
      }
    }

    /* 2. Hybrid Cloud / Gemini TTS Waterfall */
    var hasKey = Boolean((TELC.HybridTTS && TELC.HybridTTS.hasCloudKey && TELC.HybridTTS.hasCloudKey()) || (TELC.hasPersonalKey && TELC.hasPersonalKey()));
    if (hasKey && typeof TELC.callGeminiTTS === 'function') {
      var ctx = (TELC.Audio && TELC.Audio.getContext) ? TELC.Audio.getContext() : null;
      var gemVoice = (prof && prof.gender === 'F') ? 'Aoede' : 'Charon';
      TELC.callGeminiTTS({
        _sfVoiceToken: vid,
        contents: [{ role: 'user', parts: [{ text: TELC.buildVerbatimTtsPrompt ? TELC.buildVerbatimTtsPrompt(clean, true) : clean }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: gemVoice } } } }
      }, function (resp) {
        if (resp && resp._webSpeechHandled) { if (onDone) onDone(); return; }
        var inl = resp && resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts[0] && resp.candidates[0].content.parts[0].inlineData;
        if (ctx && inl && inl.data && TELC.Audio && TELC.Audio.pcmToAntiClipWav) {
          var wav = TELC.Audio.pcmToAntiClipWav(inl.data, inl.mimeType || '');
          ctx.decodeAudioData(wav.slice(0), function (ab) {
            var src = ctx.createBufferSource();
            src.buffer = ab;
            src.playbackRate.value = (prof && prof.rate) || 0.95;
            src.connect(ctx.destination);
            if (onDone) src.addEventListener('ended', onDone);
            src.start(ctx.currentTime + 0.02);
          }, function () { fallbackBrowserEn(clean, prof, onDone); });
        } else {
          fallbackBrowserEn(clean, prof, onDone);
        }
      });
      return;
    }

    fallbackBrowserEn(clean, prof, onDone);
  }

  function fallbackBrowserEn(clean, prof, onDone) {
    if (!('speechSynthesis' in window)) { if (onDone) onDone(); return; }
    try { window.speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(' ' + clean);
    if (TELC.Audio && TELC.Audio.pinUtterance) TELC.Audio.pinUtterance(u);
    u.lang = (prof && prof.lang) || 'en-GB';
    u.rate = (prof && prof.rate) || 0.94;
    if (onDone) u.addEventListener('end', onDone);
    window.speechSynthesis.speak(u);
  }

  /* ==========================================================================
     6. ENHANCE FAITH SCRIPTURE VOICE DROPDOWNS & `SETTINGS -> VOICES` HUB
     ========================================================================== */

  function buildScriptureOptgroupsHtml(selectedId) {
    return SCRIPTURE_VOICE_GROUPS.map(function (grp) {
      return '<optgroup label="' + esc(grp.group) + '">' +
        grp.items.map(function (it) {
          return '<option value="' + esc(it.id) + '" ' + (selectedId === it.id ? 'selected' : '') + '>' + esc(it.label) + '</option>';
        }).join('') +
      '</optgroup>';
    }).join('');
  }

  /* Upgrade Faith Scripture Reader `<select>` in DOM with all 18+ Studio & SA voices + `🔊 Sample` button */
  function enhanceFaithScriptureVoiceSelects() {
    if (!TELC.state || TELC.state.activeTab !== 'faith') return;
    var selects = document.querySelectorAll('select');
    Array.prototype.forEach.call(selects, function (sel) {
      if (sel.getAttribute('data-v2452-faith-voices') === '1') return;
      var hasOliver = sel.querySelector('option[value="en-GB-Wavenet-B"]');
      if (!hasOliver) return;

      /* __V2500_MP3_FAITH_VOICE_LOCK__ */
      var savedCast = '';
      try {
        var rawVc = window.localStorage ? window.localStorage.getItem(VOICE_CAST_KEY) : '';
        var parsedVc = rawVc ? JSON.parse(rawVc) : null;
        if (parsedVc && parsedVc.faithHd) savedCast = String(parsedVc.faithHd);
      } catch (e) {}
      var curVal = vPrefs.scriptureVoiceId || savedCast || sel.value || 'en-GB-Studio-B';
      sel.setAttribute('data-v2452-faith-voices', '1');

      /* Keep existing offline/browser options at bottom while putting categorized Studio & SA HD voices on top */
      var browserOpts = [];
      Array.prototype.forEach.call(sel.options, function (opt) {
        var val = opt.value || '';
        if (!/^en-(?:GB|US)-/i.test(val)) {
          browserOpts.push('<option value="' + esc(val) + '" ' + (curVal === val ? 'selected' : '') + '>' + esc(opt.textContent) + '</option>');
        }
      });

      sel.innerHTML = buildScriptureOptgroupsHtml(curVal) +
        (browserOpts.length ? ('<optgroup label="📖 Official ESV &amp; Offline Device Voices">' + browserOpts.join('') + '</optgroup>') : '');
      try { sel.value = curVal; } catch (eSel) {}

      if (!sel.parentElement.querySelector('[data-act="sf49-faith-sample"]')) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-act', 'sf49-faith-sample');
        btn.className = 'bg !py-1 !px-2 !text-[11px] font-extrabold shrink-0';
        btn.title = 'Preview selected Scripture voice';
        btn.textContent = '🔊 Sample';
        sel.insertAdjacentElement('afterend', btn);
      }

      sel.addEventListener('change', function () {
        if (EN_MAP[sel.value]) {
          vPrefs.scriptureVoiceId = sel.value;
          saveVoicePrefs();
        }
      });
    });
  }

  function renderStudyAndScriptureVoiceSettingsCard() {
    var studioUsed = getStudioBytesUsed();
    var studioPct = Math.min(100, Math.round((studioUsed / 1000000) * 100));
    var zaLocalM = findLocalZaVoice(true);
    var zaLocalF = findLocalZaVoice(false);

    var speeds = [
      [0.85, '0.85x Slow'],
      [0.92, '0.92x Measured'],
      [0.96, '0.96x Clear'],
      [1.00, '1.0x Native'],
      [1.08, '1.08x Brisk']
    ];

    return '<div id="sf49-voice-hub-card" class="cd !border-indigo-300 bg-gradient-to-br from-indigo-50/70 via-white to-teal-50/40 space-y-3 mb-3">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-indigo-600 text-white font-extrabold">🎧 STUDY LISTENING CARDS &amp; 🇿🇦 SCRIPTURE / CONCIERGE VOICES</span>' +
            '<span class="tg bg-emerald-100 text-emerald-950 border border-emerald-300">🛡️ Studio 95% €0 Guard (' + studioPct + '% of 1M free)</span>' +
          '</div>' +
          '<h3 class="text-sm font-extrabold text-slate-900 mt-1">Default Voices for Study Listening Cards, Faith Scripture &amp; Spoken AI Concierge</h3>' +
          '<p class="text-[11px] text-slate-600">Controls every <code>🔊</code> button across Vocab/Anki, Grammar, Verbs, Sentence Builder, Unified Translator &amp; Grammar Coach (Oral Exam personas remain separate below).</p>' +
        '</div>' +
      '</div>' +

      '<div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">' +
        /* 1. German Study & Listening Cards Voice */
        '<div class="sc !p-3 space-y-2">' +
          '<label class="block font-extrabold text-slate-800">1. 🇩🇪 Study &amp; Listening Cards German Voice</label>' +
          '<div class="flex gap-1.5">' +
            '<select id="sf49-study-voice-sel" class="sl flex-1 min-w-0 !py-1.5 !text-xs font-bold">' +
              STUDY_DE_VOICES.map(function (v) {
                return '<option value="' + esc(v.id) + '" ' + (vPrefs.studyVoiceId === v.id ? 'selected' : '') + '>' + esc(v.label) + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" data-act="sf49-test-study" class="bp !py-1.5 !px-3 !text-xs shrink-0">🔊 Preview</button>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1 pt-0.5">' +
            '<span class="text-[11px] font-bold text-slate-600 mr-1">Card Speed:</span>' +
            speeds.map(function (sp) {
              var on = Math.abs((Number(vPrefs.studySpeed) || 0.96) - sp[0]) < 0.015;
              return '<button type="button" data-act="sf49-study-spd" data-spd="' + sp[0] + '" class="' + (on ? 'bp' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + sp[1] + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +

        /* 2. English Voice for Faith Scripture & AI Life Concierge (incl. South African en-ZA) */
        '<div class="sc !p-3 space-y-2">' +
          '<label class="block font-extrabold text-slate-800">2. 🇿🇦🇬🇧🇺🇸 Scripture &amp; AI Life Concierge English Voice</label>' +
          '<div class="flex gap-1.5">' +
            '<select id="sf49-en-voice-sel" class="sl flex-1 min-w-0 !py-1.5 !text-xs font-bold">' +
              buildScriptureOptgroupsHtml(vPrefs.conciergeVoiceId || 'en-GB-ZA-Male') +
            '</select>' +
            '<button type="button" data-act="sf49-test-en" class="bp !bg-teal-700 !py-1.5 !px-3 !text-xs shrink-0">🔊 Test</button>' +
          '</div>' +
          '<div class="text-[10.5px] text-slate-600">' +
            (zaLocalM || zaLocalF
              ? ('🟢 Native South African OS Neural detected on this device (' + esc((zaLocalM && zaLocalM.name) || (zaLocalF && zaLocalF.name)) + ')!')
              : '🌍 Smart SA Waterfall active: uses OS Neural en-ZA when installed, or Cloud en-ZA / Warm Baritone HD fallback.') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function installSettingsPanelHooks() {
    var SH = TELC.SettingsHub;
    if (SH && SH.panels) {
      ['hybrid_tts', 'audio'].forEach(function (subKey) {
        var origFn = SH.panels[subKey];
        if (typeof origFn === 'function' && !origFn._v2452VoiceCardWrapped) {
          var wrappedFn = function () {
            var baseHtml = origFn.apply(this, arguments);
            if (String(baseHtml || '').indexOf('id="sf49-voice-hub-card"') !== -1) return baseHtml;
            return renderStudyAndScriptureVoiceSettingsCard() + baseHtml;
          };
          wrappedFn._v2452VoiceCardWrapped = true;
          SH.panels[subKey] = wrappedFn;
        }
      });
    }
  }

  /* Fallback DOM mount if `audio` panel is rendered directly inside `03-command-and-shell.js` */
  function ensureSettingsAudioCardMountedDom() {
    if (!TELC.state || TELC.state.activeTab !== 'settings') return;
    var sub = TELC.state.settingsSubTab || '';
    if (sub !== 'hybrid_tts' && sub !== 'audio') return;
    if (document.getElementById('sf49-voice-hub-card')) return;
    var stage = document.querySelector('#app-main .v240-stage-col') || document.getElementById('app-main');
    if (!stage) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = renderStudyAndScriptureVoiceSettingsCard();
    if (wrap.firstElementChild) {
      stage.insertBefore(wrap.firstElementChild, stage.firstElementChild);
    }
  }

  TELC.registerActions({
    'sf49-test-study': function () {
      var sample = 'Am Wochenende machen wir mit unseren drei Jungs einen ruhigen Spaziergang durch den Knoops Park in Burglesum.';
      if (TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
        TELC.StudioTTS.speak(sample, 'sf_study_card');
      }
    },
    'sf49-study-spd': function (el) {
      var spd = Number(el && el.getAttribute('data-spd')) || 0.96;
      vPrefs.studySpeed = Math.max(0.75, Math.min(1.25, spd));
      saveVoicePrefs();
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
      TELC.showToast('⏱️ Study Card Speed Updated', 'Listening cards now play at ' + vPrefs.studySpeed + 'x.', false);
    },
    'sf49-test-en': function () {
      var sample = 'The Lord is my shepherd; I shall not want. Everything for today and tomorrow is ready, Hennie.';
      speakEnglishWithProfile(sample, vPrefs.conciergeVoiceId);
    },
    'sf49-faith-sample': function (el) {
      var sel = el && el.previousElementSibling;
      var vid = (sel && sel.tagName === 'SELECT' && sel.value) ? sel.value : vPrefs.scriptureVoiceId;
      speakEnglishWithProfile('Peace! Be still! And the wind ceased, and there was a great calm.', vid);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'sf49-study-voice-sel') {
      vPrefs.studyVoiceId = t.value || 'variety_mf';
      saveVoicePrefs();
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      TELC.showToast('🎧 Study Listening Voice Saved', t.selectedOptions && t.selectedOptions[0] ? t.selectedOptions[0].textContent : vPrefs.studyVoiceId, false);
    } else if (t.id === 'sf49-en-voice-sel') {
      vPrefs.conciergeVoiceId = t.value || 'en-GB-ZA-Male';
      vPrefs.scriptureVoiceId = vPrefs.conciergeVoiceId;
      saveVoicePrefs();
      TELC.showToast('🇿🇦 English Voice Saved', t.selectedOptions && t.selectedOptions[0] ? t.selectedOptions[0].textContent : vPrefs.conciergeVoiceId, false);
    }
  });

  TELC.VoiceHubV2452 = {
    getPrefs: function () { return vPrefs; },
    speakEnglish: speakEnglishWithProfile,
    pickStudyGermanVoice: pickActiveStudyGermanVoice,
    SCRIPTURE_VOICE_GROUPS: SCRIPTURE_VOICE_GROUPS,
    STUDY_DE_VOICES: STUDY_DE_VOICES
  };

  function syncVoiceSurfaces() {
    installVoiceCastingHooks();
    installZaTtsWaterfallHook();
    installStudyListeningHooks();
    installSettingsPanelHooks();
    enhanceFaithScriptureVoiceSelects();
    ensureSettingsAudioCardMountedDom();
  }

  /* __V2460_BUS_MIGRATED_49__ */
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('sf49-voices-sync', 50, syncVoiceSurfaces);
  } else if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2452Mp2Hooked) {
    var prevRM = TELC.renderMain;
    var nextRM = function () {
      installSettingsPanelHooks();
      var r = prevRM.apply(TELC, arguments);
      setTimeout(syncVoiceSurfaces, 25);
      return r;
    };
    nextRM._v2452Mp2Hooked = true;
    TELC.renderMain = nextRM;
  }

  if (typeof TELC.onDomMutated === 'function') {
    TELC.onDomMutated(
      'sf49-faith-voice-selects',
      function () { return Boolean(TELC.state && TELC.state.activeTab === 'faith'); },
      enhanceFaithScriptureVoiceSelects
    );
  } else if (window.MutationObserver && document.body) {
    var _faithObsTimer = null;
    var obs = new MutationObserver(function () {
      if (!TELC.state || TELC.state.activeTab !== 'faith') return;
      clearTimeout(_faithObsTimer);
      _faithObsTimer = setTimeout(enhanceFaithScriptureVoiceSelects, 70);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  syncVoiceSurfaces();
  setTimeout(syncVoiceSurfaces, 80);

  /* __V2500_MP3_FAITH_VOICE_CAPTURE_SYNC__ */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t || t.tagName !== 'SELECT') return;
    var isFaithSel = t.getAttribute('data-v2452-faith-voices') === '1' ||
      Boolean(t.querySelector('option[value="esv_official"], option[value="en-GB-Wavenet-B"]'));
    if (!isFaithSel) return;
    var picked = String(t.value || '').trim();
    if (!picked) return;
    vPrefs.scriptureVoiceId = picked;
    saveVoicePrefs();
    try {
      if (window.localStorage) {
        var raw = window.localStorage.getItem(VOICE_CAST_KEY);
        var obj = raw ? (JSON.parse(raw) || {}) : {};
        obj.faithHd = picked;
        obj.faithVoice = picked;
        window.localStorage.setItem(VOICE_CAST_KEY, JSON.stringify(obj));
      }
    } catch (e) {}
    if (TELC.state) {
      if (typeof TELC.state.bibleAudioVoice !== 'undefined') TELC.state.bibleAudioVoice = picked;
      if (typeof TELC.state.faithVoiceId !== 'undefined') TELC.state.faithVoiceId = picked;
    }
  }, true);
})();
