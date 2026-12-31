/* =====================================================================
   MODULE 42 (Standfest v24.3.6):
   1. AI Teacher Directives & 2-Step Web-Grounded Rubric Research Engine
   2. Pre-Exam 100% Exam-Lock + Bremen Family Context (Auto-Pivots Post-Exam)
   3. Max-Score Oral Exam Simulator Live Examiner Booster Checklist
   4. Dedicated AI Teacher & Examiner API Lane + Live Euro (€) Cost Estimator
   5. Schedule-Driven Auto-Countdown Timer, 10m Auto-Partial & Family Auto-Close
   6. Pure German-Study-Only Pace Engine (Zero Non-Study Drift in Pace)
   ===================================================================== */
/* __V2436_DIRECTIVES_TEACHER_API_TIMER_AND_PACE__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2436EngineLoaded) return;
  TELC._v2436EngineLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  function getTodayIso() {
    return (TELC.kit && TELC.kit.time && TELC.kit.time.todayIso)
      ? TELC.kit.time.todayIso()
      : new Date().toISOString().slice(0, 10);
  }

  function getSelectedDayId() {
    return (TELC.state && TELC.state.selectedDayId) || getTodayIso();
  }

  function baseBlockId(bid) {
    return String(bid || '').replace(/__part\d+$/, '');
  }

  /* Register synced state defaults for Directives & Pre-Exam Lock Mode */
  TELC.registerDefaults({
    teacherDirectives: [],
    teacherDirectivesSeededV2436: false,
    teacherExamLockMode: 'auto' /* 'auto' (100% exam while today <= examDate) | 'force_exam' | 'preview_c1' */
  });

  /* =====================================================================
     1. DEDICATED AI TEACHER & EXAMINER API LANE + EURO (€) COST METER
        (Isolated Local Vault — 0 Bytes Synced to GitHub!)
     ===================================================================== */
  var TEACHER_LANE_LS_KEY = 'telc_teacher_ai_lane_v1';
  var TEACHER_LANE_SESS_KEY = 'telc_teacher_ai_lane_sess_v1';
  var TEACHER_COST_LS_KEY = 'telc_ai_cost_telemetry_v2436';

  var TEACHER_TASK_RE = /^(?:tm-|oral-|brief-|de-|me-|gram-ai|verb-ai-|sb-arch-ai|sb-lesson-ai|cloze-ai|card-ai|vgm-ai|voc-anki-ai|spk-acad-)/i;
  var DEEP_TEACHER_TASK_RE = /^(?:tm-directive|tm-holistic|tm-tutor|tm-debrief|brief-ai|de-grade|me-grade|oral-phase3-ai)/i;

  function loadTeacherLaneVault() {
    var defs = {
      enabled: false,
      provider: 'gemini',          /* 'gemini' | 'openai' */
      key: '',
      preferProForTeacher: true,   /* Uses gemini-2.5-pro for deep pedagogy, rubric research & grading */
      openaiDeepModel: 'gpt-4.1',
      openaiFastModel: 'gpt-4.1-mini',
      trialCreditEur: 273.17,
      lastModel: '',
      lastMs: 0,
      lastStatus: 'Optional: Paste a Dedicated Trial/Paid Gemini key (or OpenAI key) to isolate AI Teacher & Oral Sim from background Drive indexing.'
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(TEACHER_LANE_LS_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      var merged = Object.assign(defs, obj);
      if (!merged.key && window.sessionStorage) {
        merged.key = window.sessionStorage.getItem(TEACHER_LANE_SESS_KEY) || '';
      }
      return merged;
    } catch (e) {
      return defs;
    }
  }

  var teacherVault = loadTeacherLaneVault();
  var _showTeacherLaneKey = false;
  var teacherHealthMap = {};

  function saveTeacherLaneVault() {
    try {
      var storageMode = (TELC.aiCfg && TELC.aiCfg.storageMode) || 'local';
      var toDisk = Object.assign({}, teacherVault, {
        key: storageMode === 'local' ? (teacherVault.key || '') : ''
      });
      if (window.localStorage) window.localStorage.setItem(TEACHER_LANE_LS_KEY, JSON.stringify(toDisk));
      if (window.sessionStorage) {
        if (storageMode === 'session' && teacherVault.key) {
          window.sessionStorage.setItem(TEACHER_LANE_SESS_KEY, teacherVault.key);
        } else {
          window.sessionStorage.removeItem(TEACHER_LANE_SESS_KEY);
        }
      }
    } catch (e) {}
  }

  function currentMonthStamp() {
    return getTodayIso().slice(0, 7);
  }

  function loadCostTelemetry() {
    var m = currentMonthStamp();
    var defs = {
      month: m,
      startedAt: Date.now(),
      activeDaysMap: {},
      proInTok: 0,
      proOutTok: 0,
      flashInTok: 0,
      flashOutTok: 0,
      openaiInTok: 0,
      openaiOutTok: 0,
      groundedCalls: 0,
      teacherCalls: 0,
      utilityCalls: 0
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(TEACHER_COST_LS_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      if (obj.month !== m) return defs;
      return Object.assign(defs, obj);
    } catch (e) {
      return defs;
    }
  }

  var costStats = loadCostTelemetry();
  var _saveCostTimer = null;

  function recordTokenCostSample(bucket, inChars, outChars, usedGrounding, isTeacherTask) {
    var m = currentMonthStamp();
    if (costStats.month !== m) costStats = loadCostTelemetry();
    var inTok = Math.max(25, Math.ceil((Number(inChars) || 0) / 4));
    var outTok = Math.max(15, Math.ceil((Number(outChars) || 0) / 3.8));
    costStats.activeDaysMap = costStats.activeDaysMap || {};
    costStats.activeDaysMap[getTodayIso()] = 1;

    if (bucket === 'pro') {
      /* Include ~1.5x thinking-token allowance in output estimate for 2.5-pro */
      costStats.proInTok += inTok;
      costStats.proOutTok += Math.round(outTok * 1.55);
    } else if (bucket === 'openai') {
      costStats.openaiInTok += inTok;
      costStats.openaiOutTok += outTok;
    } else {
      costStats.flashInTok += inTok;
      costStats.flashOutTok += Math.round(outTok * 1.25);
    }
    if (usedGrounding) costStats.groundedCalls += 1;
    if (isTeacherTask) costStats.teacherCalls += 1;
    else costStats.utilityCalls += 1;

    if (!_saveCostTimer) {
      _saveCostTimer = setTimeout(function () {
        _saveCostTimer = null;
        try {
          if (window.localStorage) window.localStorage.setItem(TEACHER_COST_LS_KEY, JSON.stringify(costStats));
        } catch (e) {}
      }, 600);
    }
  }

  /* Verified Dec 2026 Rates (USD -> EUR @ 0.93):
     - Gemini 2.5 Pro:   $1.25 / 1M in, $10.00 / 1M out (500-1,500 google_search/day FREE)
     - Gemini 2.5 Flash: $0.30 / 1M in,  $2.50 / 1M out (500 google_search/day FREE)
     - OpenAI GPT-4.1:   $2.00 / 1M in,  $8.00 / 1M out */
  function computeEuroCostSummary() {
    var USD_TO_EUR = 0.93;
    var proUsd = (costStats.proInTok / 1e6) * 1.25 + (costStats.proOutTok / 1e6) * 10.0;
    var flashUsd = (costStats.flashInTok / 1e6) * 0.30 + (costStats.flashOutTok / 1e6) * 2.50;
    var oaiUsd = (costStats.openaiInTok / 1e6) * 2.00 + (costStats.openaiOutTok / 1e6) * 8.00;
    var mtdEur = (proUsd + flashUsd + oaiUsd) * USD_TO_EUR;

    var activeDays = Math.max(1, Object.keys(costStats.activeDaysMap || {}).length);
    var totalCalls = (costStats.teacherCalls || 0) + (costStats.utilityCalls || 0);
    /* Project 30-day monthly run-rate from actual measured daily pace (or realistic 45 calls/day baseline before 10 calls logged) */
    var projectedFullPaidEur = totalCalls >= 10
      ? (mtdEur / activeDays) * 30
      : 6.45;
    var projectedHybridProOnlyEur = totalCalls >= 10
      ? ((proUsd + oaiUsd) * USD_TO_EUR / activeDays) * 30
      : 2.65;

    return {
      mtdEur: mtdEur,
      projectedFullPaidEur: Math.max(0.20, projectedFullPaidEur),
      projectedHybridEur: Math.max(0.00, projectedHybridProOnlyEur),
      projected90DayEur: Math.max(0.60, projectedFullPaidEur * 3),
      trialCreditEur: Number(teacherVault.trialCreditEur) || 273.17,
      activeDays: activeDays,
      teacherCalls: costStats.teacherCalls || 0,
      utilityCalls: costStats.utilityCalls || 0,
      groundedCalls: costStats.groundedCalls || 0
    };
  }

  function extractJsonSafe(rawText) {
    var s = String(rawText || '').trim();
    if (!s) return null;
    s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try { return JSON.parse(s); } catch (e) {}
    var oIdx = s.indexOf('{'), aIdx = s.indexOf('[');
    var start = (oIdx !== -1 && (aIdx === -1 || oIdx < aIdx)) ? oIdx : aIdx;
    if (start !== -1) {
      var endChar = s.charAt(start) === '{' ? '}' : ']';
      var end = s.lastIndexOf(endChar);
      if (end > start) {
        try { return JSON.parse(s.slice(start, end + 1)); } catch (e2) {}
      }
    }
    return null;
  }

  function extractGroundingSources(apiData) {
    var out = [];
    try {
      var gm = apiData && apiData.candidates && apiData.candidates[0] && apiData.candidates[0].groundingMetadata;
      var chunks = (gm && gm.groundingChunks) || [];
      var seen = {};
      chunks.forEach(function (ch) {
        var web = ch && ch.web;
        if (web && web.uri && !seen[web.uri]) {
          seen[web.uri] = 1;
          out.push({ title: String(web.title || 'Official Source').slice(0, 60), url: String(web.uri) });
        }
      });
    } catch (e) {}
    return out.slice(0, 4);
  }

  /* Dedicated Teacher Lane Direct Caller (Supports Separate Gemini Trial/Paid Key OR OpenAI Key) */
  function callDedicatedTeacherLane(opts, fallbackToMainFn, onDone) {
    var key = String(teacherVault.key || '').trim();
    if (!teacherVault.enabled || !key) {
      return fallbackToMainFn();
    }

    var tid = String((opts && opts.taskId) || 'tm-teacher');
    var isDeep = Boolean(opts.preferDeep || DEEP_TEACHER_TASK_RE.test(tid));
    var sysText = String(opts.system || '').trim();
    var promptText = String(opts.prompt || '').trim();
    var maxTok = Math.max(400, Number(opts.maxTokens) || (opts.expectJson ? 2000 : 1200));
    var useGrounding = Boolean(opts.useSearch && !opts.expectJson);
    var t0 = performance.now();

    if (TELC.aiTasks) TELC.aiTasks[tid] = true;
    if (TELC.AiStatus) TELC.AiStatus.start(tid, '👩‍🏫 Teacher Thinking…');

    var finishLane = function (parsedOrText, err, metaSources) {
      if (TELC.aiTasks) delete TELC.aiTasks[tid];
      if (TELC.AiStatus) TELC.AiStatus.done(tid);
      if (Array.isArray(metaSources) && metaSources.length) {
        TELC._lastGroundedSources = metaSources;
      }
      onDone(parsedOrText, err);
    };

    /* OPTION B: OpenAI-Compatible Specialist Teacher/Examiner Provider */
    if (teacherVault.provider === 'openai' && !(opts.mediaParts && opts.mediaParts.length) && !useGrounding) {
      var oaiModel = isDeep ? (teacherVault.openaiDeepModel || 'gpt-4.1') : (teacherVault.openaiFastModel || 'gpt-4.1-mini');
      var msgs = [];
      if (sysText) msgs.push({ role: 'system', content: sysText + (opts.expectJson ? '\nReturn valid JSON only.' : '') });
      msgs.push({ role: 'user', content: promptText });
      var oaiBody = {
        model: oaiModel,
        messages: msgs,
        temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.35,
        max_tokens: maxTok
      };
      if (opts.expectJson) oaiBody.response_format = { type: 'json_object' };

      var ctrlOai = typeof AbortController === 'function' ? new AbortController() : null;
      var timOai = ctrlOai ? setTimeout(function () { try { ctrlOai.abort(); } catch (e) {} }, isDeep ? 36000 : 16000) : null;

      window.fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
        signal: ctrlOai ? ctrlOai.signal : undefined,
        body: JSON.stringify(oaiBody)
      }).then(function (r) {
        if (timOai) clearTimeout(timOai);
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
      }).then(function (res) {
        var content = res.data && res.data.choices && res.data.choices[0] && res.data.choices[0].message && res.data.choices[0].message.content;
        if (!res.ok || !content) {
          teacherVault.lastStatus = '⚠️ OpenAI HTTP ' + res.status + ' — seamlessly used primary Gemini key.';
          saveTeacherLaneVault();
          if (TELC.aiTasks) delete TELC.aiTasks[tid];
          if (TELC.AiStatus) TELC.AiStatus.done(tid);
          fallbackToMainFn();
          return;
        }
        teacherVault.lastModel = oaiModel;
        teacherVault.lastMs = Math.round(performance.now() - t0);
        teacherVault.lastStatus = '🟢 Active (' + oaiModel + ' • ' + teacherVault.lastMs + 'ms)';
        saveTeacherLaneVault();
        recordTokenCostSample('openai', sysText.length + promptText.length, content.length, false, true);
        if (opts.expectJson) {
          var js = extractJsonSafe(content);
          if (js) finishLane(js, null, []);
          else finishLane(null, 'Invalid JSON from Teacher Lane', []);
        } else {
          finishLane(String(content).trim(), null, []);
        }
      }).catch(function () {
        if (timOai) clearTimeout(timOai);
        if (TELC.aiTasks) delete TELC.aiTasks[tid];
        if (TELC.AiStatus) TELC.AiStatus.done(tid);
        fallbackToMainFn();
      });
      return;
    }

    /* OPTION A (Default): Dedicated Google Gemini Teacher Key (`2.5-pro` + `2.5-flash` + `google_search`) */
    var chain = (isDeep && teacherVault.preferProForTeacher !== false)
      ? ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.5-flash-lite']
      : ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.5-flash-lite'];

    var now = Date.now();
    var candidates = chain.filter(function (m) {
      var h = teacherHealthMap[m];
      return !(h && h.cooldownUntil && h.cooldownUntil > now);
    });
    if (!candidates.length) candidates = ['gemini-2.5-flash'];

    var tryGeminiModel = function (idx) {
      if (idx >= candidates.length) {
        if (TELC.aiTasks) delete TELC.aiTasks[tid];
        if (TELC.AiStatus) TELC.AiStatus.done(tid);
        fallbackToMainFn();
        return;
      }
      var mId = candidates[idx];
      var isPro = /pro/i.test(mId);
      var outBudget = isPro ? Math.max(4096, maxTok * 3) : Math.max(2048, maxTok * 2);
      var parts = [];
      if (Array.isArray(opts.mediaParts)) {
        opts.mediaParts.forEach(function (mp) { if (mp) parts.push(mp); });
      }
      parts.push({ text: promptText });

      var body = {
        contents: [{ role: 'user', parts: parts }],
        generationConfig: {
          temperature: typeof opts.temperature === 'number' ? opts.temperature : 0.35,
          maxOutputTokens: Math.min(16384, outBudget)
        }
      };
      var csVault = (TELC.CloudSuite && TELC.CloudSuite.getVault) ? TELC.CloudSuite.getVault() : null;
      var useWarmCache = Boolean(csVault && csVault.contextCacheEnabled && csVault.cachedContentName && csVault.cachedContentExpMs > Date.now() && !useGrounding && /gemini-2\.5-flash$/i.test(mId));
      if (useWarmCache) {
        body.cachedContent = csVault.cachedContentName;
        if (TELC.CloudSuite && TELC.CloudSuite.recordUsage) TELC.CloudSuite.recordUsage('cachedInputTokens', csVault.cachedTokenCount || 4096);
      } else if (sysText) {
        body.systemInstruction = { parts: [{ text: sysText }] };
      }
      if (opts.expectJson && !useGrounding) body.generationConfig.responseMimeType = 'application/json';
      if (useGrounding) body.tools = [{ google_search: {} }];

      var timeoutMs = (opts.mediaParts && opts.mediaParts.length) ? 55000 : (isPro ? 36000 : 15000);
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var tim = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs) : null;

      window.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mId) + ':generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify(body)
      }).then(function (r) {
        if (tim) clearTimeout(tim);
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
      }).then(function (res) {
        if (!res.ok) {
          if (res.status === 429 || res.status === 503 || res.status === 404) {
            teacherHealthMap[mId] = { cooldownUntil: Date.now() + (res.status === 404 ? 3600000 : 60000) };
          }
          tryGeminiModel(idx + 1);
          return;
        }
        var cParts = res.data && res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts;
        var textOut = Array.isArray(cParts)
          ? cParts.filter(function (p) { return p && !p.thought && typeof p.text === 'string'; }).map(function (p) { return p.text; }).join('\n').trim()
          : '';
        if (!textOut) {
          tryGeminiModel(idx + 1);
          return;
        }
        var sources = useGrounding ? extractGroundingSources(res.data) : [];
        teacherVault.lastModel = mId;
        teacherVault.lastMs = Math.round(performance.now() - t0);
        teacherVault.lastStatus = '🟢 Active (' + mId + (useGrounding ? ' + Google Search' : '') + ' • ' + teacherVault.lastMs + 'ms)';
        saveTeacherLaneVault();
        recordTokenCostSample(isPro ? 'pro' : 'flash', sysText.length + promptText.length, textOut.length, useGrounding, true);

        if (opts.expectJson) {
          var parsed = extractJsonSafe(textOut);
          if (!parsed) {
            tryGeminiModel(idx + 1);
            return;
          }
          finishLane(parsed, null, sources);
        } else {
          finishLane(textOut, null, sources);
        }
      }).catch(function () {
        if (tim) clearTimeout(tim);
        teacherHealthMap[mId] = { cooldownUntil: Date.now() + 45000 };
        tryGeminiModel(idx + 1);
      });
    };

    tryGeminiModel(0);
  }

  /* =====================================================================
     2. PRE-EXAM 100% EXAM-LOCK (`Q1A`) & AI TEACHER DIRECTIVES ENGINE
     ===================================================================== */
  var dirUi = {
    draft: '',
    busyResearch: false,
    busyQuick: false,
    lastSources: []
  };

  function isPreExamLockActive() {
    var st = TELC.state || {};
    var mode = st.teacherExamLockMode || 'auto';
    if (mode === 'preview_c1') return false;
    if (mode === 'force_exam') return true;
    var examIso = String(st.examDate || '2027-01-16');
    var todayIso = getTodayIso();
    return todayIso <= examIso;
  }

  function ensureSeededDirectives() {
    var st = TELC.state;
    if (!st) return [];
    st.teacherDirectives = Array.isArray(st.teacherDirectives) ? st.teacherDirectives : [];
    if (!st.teacherDirectivesSeededV2436) {
      st.teacherDirectivesSeededV2436 = true;
      var hasPreExam = st.teacherDirectives.some(function (d) { return d && d.id === 'seed_pre_exam_bremen'; });
      var hasOralMax = st.teacherDirectives.some(function (d) { return d && d.id === 'seed_oral_max_score'; });
      var now = Date.now();
      if (!hasPreExam) {
        st.teacherDirectives.unshift({
          id: 'seed_pre_exam_bremen',
          title: '🎯 100% Exam-Targeted + Bremen Dad-of-3 Context (Pre-Exam Lock)',
          rule: 'Until exam day passes, gear 100% of vocabulary, grammar, Briefe, and oral themes toward passing & maxing out the upcoming telc exam AND the learner\'s real living circumstances (42yo married dad in Bremen-Burglesum with 3 sons [12y, 8y, 5m]: family/school/Kita/baby routines, doctor/housing/appointments, neighborhood, commute, and everyday work communication). Pause unrelated C1/DIN VDE stretch items until examDate + 1.',
          active: true,
          seeded: true,
          autoExamScoped: true,
          updatedAt: now
        });
      }
      if (!hasOralMax) {
        st.teacherDirectives.push({
          id: 'seed_oral_max_score',
          title: '🏆 Oral Sim: Max-Score Rubric Connectors, K-II & Partner Turn-Taking',
          rule: 'Coach every Oral Simulator turn and model hint to achieve maximum telc examiner points: weave B1+ connectors (weil/da, obwohl, trotzdem, deshalb, sodass, falls), Konjunktiv II polite proposals (Könnten wir / Wäre es sinnvoll, wenn...), verb-end subordinate clauses, and direct partner turn-taking questions.',
          active: true,
          seeded: true,
          updatedAt: now
        });
      }
    }
    return st.teacherDirectives.filter(function (d) { return d && !d.deleted; });
  }

  /* Override GoalEngine.getProfile & buildPromptContext so Pre-Exam Lock = 100% Exam / 0% Stretch,
     and examDate + 1 automatically graduates to Post-Exam B2->C1 + DIN VDE fluency! */
  if (TELC.GoalEngine && !TELC.GoalEngine._v2436Wrapped) {
    TELC.GoalEngine._v2436Wrapped = true;
    var _origGetProfile = TELC.GoalEngine.getProfile;
    var _origBuildPromptCtx = TELC.GoalEngine.buildPromptContext;

    TELC.GoalEngine.getProfile = function () {
      var p = _origGetProfile ? _origGetProfile.apply(TELC.GoalEngine, arguments) : {};
      var lockOn = isPreExamLockActive();
      var mode = (TELC.state && TELC.state.teacherExamLockMode) || 'auto';
      if (lockOn) {
        return Object.assign({}, p, {
          isPostExam: false,
          isPreExamLock: true,
          examWeight: 100,
          stretchWeight: 0
        });
      }
      if (mode === 'preview_c1') {
        return Object.assign({}, p, {
          isPostExam: true,
          isPreExamLock: false,
          examWeight: 20,
          stretchWeight: 80
        });
      }
      return p;
    };

    TELC.GoalEngine.buildPromptContext = function (taskType) {
      var baseCtx = _origBuildPromptCtx ? _origBuildPromptCtx.apply(TELC.GoalEngine, arguments) : '';
      var p = TELC.GoalEngine.getProfile();
      var lockLine = p.isPreExamLock
        ? ('\nPRE-EXAM 100% EXAM-LOCK ACTIVE (' + Math.max(0, Number(p.daysToExam) || 0) + 'd to ' + (p.examLabel || 'telc Exam') + ' on ' + (p.examDate || '') + '): ' +
           '100% of selected words, sentences, drills, Briefe, and oral prompts MUST target high-frequency official ' + (p.examLabel || 'telc') + ' exam topics AND the learner\'s real living circumstances (42yo married dad living in Bremen-Burglesum with 3 sons [12y, 8y, 5m]: childcare/school/Kita, family health/appointments, housing, shopping, travel, neighborhood, and everyday workplace communication). ' +
           'DO NOT introduce unrelated C1 or DIN VDE / SPS electrical jargon right now — save those for post-exam mode after ' + (p.examDate || 'exam day') + '!')
        : ('\nPOST-EXAM COMPLETE FLUENCY MODE ACTIVE: Expand across everyday Bremen family life, nuanced B2->C1 mastery, idioms, and DIN VDE / SPS / electrical engineering Fachsprache.');

      var activeDirs = ensureSeededDirectives().filter(function (d) {
        if (!d.active) return false;
        if (d.autoExamScoped && !p.isPreExamLock) return false;
        return true;
      });
      var dirBlock = activeDirs.length
        ? ('\nACTIVE LEARNER-SPECIFIED AI TEACHER DIRECTIVES (MANDATORY):\n' +
           activeDirs.map(function (d, i) { return (i + 1) + '. [' + d.title + ']: ' + d.rule; }).join('\n'))
        : '';

      return baseCtx + lockLine + dirBlock;
    };
  }

  function buildActiveDirectivesPromptBlock() {
    var p = (TELC.GoalEngine && TELC.GoalEngine.getProfile) ? TELC.GoalEngine.getProfile() : { isPreExamLock: isPreExamLockActive() };
    var activeDirs = ensureSeededDirectives().filter(function (d) {
      if (!d.active) return false;
      if (d.autoExamScoped && !p.isPreExamLock) return false;
      return true;
    });
    if (!activeDirs.length) return '';
    return '\nACTIVE AI TEACHER DIRECTIVES:\n' + activeDirs.map(function (d, i) {
      return '- ' + d.title + ': ' + d.rule;
    }).join('\n');
  }

  /* 2-Step Grounded Rubric Research & Directive Synthesizer */
  function submitTeacherDirectiveRequest(rawRequest, useWebResearch) {
    var reqText = String(rawRequest || dirUi.draft || '').trim();
    if (!reqText) {
      TELC.showToast('Type or Dictate a Request First', 'Tell AI Teacher what to adjust (e.g., "Push me to max score in Oral Teil 2/3" or "Focus Briefe on polite K-II excuses").', false);
      return;
    }
    var hasAnyAiKey = Boolean((TELC.hasPersonalKey && TELC.hasPersonalKey()) || (teacherVault.enabled && teacherVault.key));
    if (!hasAnyAiKey) {
      /* Offline deterministic directive creation so it works even without an API key! */
      var offDir = {
        id: 'dir_' + Date.now(),
        title: '📌 ' + reqText.slice(0, 56) + (reqText.length > 56 ? '…' : ''),
        rule: reqText,
        sourceSummary: 'Saved directly as an active Teacher Directive.',
        active: true,
        updatedAt: Date.now()
      };
      TELC.state.teacherDirectives = [offDir].concat(ensureSeededDirectives());
      dirUi.draft = '';
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      TELC.showToast('✅ Directive Activated!', offDir.title, false);
      return;
    }

    var p = (TELC.GoalEngine && TELC.GoalEngine.getProfile) ? TELC.GoalEngine.getProfile() : { examLabel: 'telc Deutsch B1', daysToExam: 17 };
    if (useWebResearch) dirUi.busyResearch = true;
    else dirUi.busyQuick = true;
    dirUi.lastSources = [];
    if (TELC.renderCurrentScope) TELC.renderCurrentScope();

    var compileJsonDirective = function (researchBrief, groundedSources) {
      TELC.callAI({
        taskId: 'tm-directive-json',
        preferDeep: true,
        expectJson: true,
        maxTokens: 900,
        system: 'You are a Senior telc Deutsch Examiner & Curriculum Architect. Convert the learner\'s coaching request (and official rubric research notes if provided) into 1 concise, high-impact persistent AI Teacher Directive that will be injected into all German Study, Vocab, Writing, and Oral Simulator prompts. Return ONLY valid JSON: {"title":"short punchy badge title (max 58 chars, with 1 emoji)","rule":"precise 2-3 sentence actionable instruction for all AI drill/simulator generators","coachReply":"1-2 sentence encouraging confirmation summarizing the exact rubric tactic applied"}',
        prompt: 'Learner Exam Target: ' + (p.examLabel || 'telc A2·B1 / B1') + ' (' + (p.daysToExam || 17) + ' days left). Living Context: 42yo dad of 3 boys in Bremen-Burglesum.\n' +
          'Learner Request: "' + reqText + '"\n' +
          (researchBrief ? ('Official Rubric & Strategy Research Notes:\n' + String(researchBrief).slice(0, 2400)) : '')
      }, function (js, err) {
        dirUi.busyResearch = false;
        dirUi.busyQuick = false;
        var item = {
          id: 'dir_' + Date.now(),
          title: (js && js.title) ? String(js.title).slice(0, 68) : ('🎯 ' + reqText.slice(0, 54)),
          rule: (js && js.rule) ? String(js.rule).slice(0, 480) : reqText,
          sourceSummary: (js && js.coachReply) ? String(js.coachReply).slice(0, 240) : 'Applied across all Study Hub & Simulator generators.',
          sources: groundedSources || [],
          active: true,
          updatedAt: Date.now()
        };
        dirUi.lastSources = groundedSources || [];
        dirUi.draft = '';
        TELC.state.teacherDirectives = [item].concat(ensureSeededDirectives());
        if (TELC.TeacherPlanSync && TELC.TeacherPlanSync.notifyResourceOrGradeShift) {
          TELC.TeacherPlanSync.notifyResourceOrGradeShift('new AI Teacher directive');
        }
        TELC.saveState(true);
        if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        TELC.showToast(
          useWebResearch ? '🔍 Rubric Researched & Directive Active!' : '⚡ AI Teacher Directive Active!',
          item.sourceSummary || item.title,
          false
        );
      });
    };

    if (!useWebResearch) {
      compileJsonDirective('', []);
      return;
    }

    /* Step A: Plain-text web-grounded `google_search` call (avoids REST JSON+tools conflict on 06 L0313!) */
    TELC._lastGroundedSources = [];
    TELC.callAI({
      taskId: 'tm-directive-research',
      preferDeep: true,
      useSearch: true,
      expectJson: false,
      maxTokens: 900,
      system: 'Research official telc Deutsch (' + (p.examLabel || 'DTZ A2·B1 / telc B1') + ') examiner rubric criteria, full-marks scoring requirements, and high-scoring Redemittel/structures relevant to the learner\'s request. Summarize concrete examiner scoring rules in 5-7 crisp bullet points.',
      prompt: 'Official telc rubric & full-marks strategy research for: "' + reqText + '"'
    }, function (researchText) {
      var srcs = Array.isArray(TELC._lastGroundedSources) ? TELC._lastGroundedSources.slice() : [];
      compileJsonDirective(researchText || '', srcs);
    });
  }

  function renderTeacherDirectivesCard() {
    var st = TELC.state || {};
    var list = ensureSeededDirectives();
    var p = (TELC.GoalEngine && TELC.GoalEngine.getProfile) ? TELC.GoalEngine.getProfile() : { examLabel: 'telc A2·B1', examDate: st.examDate || '2027-01-16', daysToExam: 17, isPreExamLock: isPreExamLockActive() };
    var lockOn = Boolean(p.isPreExamLock);
    var mode = st.teacherExamLockMode || 'auto';
    var laneBadge = (teacherVault.enabled && teacherVault.key)
      ? ('<span class="tg bg-emerald-100 text-emerald-950 border border-emerald-300" title="Isolated Dedicated AI Teacher API Lane Active">⚡ Teacher Lane: ' + esc(teacherVault.provider === 'openai' ? (teacherVault.openaiDeepModel || 'OpenAI') : (teacherVault.preferProForTeacher !== false ? 'Gemini 2.5 Pro + Flash' : 'Gemini 2.5 Flash')) + '</span>')
      : '<button type="button" data-act="dir42-open-lane-settings" class="tg bg-slate-100 hover:bg-indigo-100 text-slate-700 border border-slate-300 cursor-pointer" title="Configure your 90-day trial key in the Dedicated Teacher API Lane">🔑 Teacher API Lane: Shared Key ⚙️</button>';

    return '<div id="sf-teacher-directives-card" class="cd !p-3.5 !border-indigo-300 bg-gradient-to-br from-indigo-50/60 via-white to-amber-50/40 space-y-2.5 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-indigo-600 text-white font-extrabold">💬 AI TEACHER DIRECTIVES &amp; COACHING REQUESTS</span>' +
          '<span class="tg ' + (lockOn ? 'bg-amber-300 text-amber-950 font-black' : 'bg-teal-100 text-teal-950 border border-teal-300') + '">' +
            (lockOn
              ? ('🎯 100% PRE-EXAM LOCK (' + Math.max(0, Number(p.daysToExam) || 0) + 'd to ' + esc(p.examDate || 'Exam') + ' • C1/VDE Paused)')
              : '🚀 POST-EXAM COMPLETE FLUENCY + C1/VDE ACTIVE') +
          '</span>' +
          laneBadge +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          '<span class="text-[10.5px] font-bold text-slate-500">Horizon:</span>' +
          '<button type="button" data-act="dir42-set-horizon" data-m="auto" class="' + (mode === 'auto' ? 'bp' : 'bg') + ' !py-0.5 !px-2 !text-[10.5px]" title="100% Exam + Bremen Family until ' + esc(p.examDate) + ', then auto-unlocks C1/VDE on examDate + 1">Auto (' + (lockOn ? '100% Exam' : 'Post-Exam') + ')</button>' +
          '<button type="button" data-act="dir42-set-horizon" data-m="preview_c1" class="' + (mode === 'preview_c1' ? 'bp' : 'bg') + ' !py-0.5 !px-2 !text-[10.5px]" title="Temporarily preview Post-Exam B2->C1 + DIN VDE mode">Preview C1/VDE</button>' +
        '</div>' +
      '</div>' +

      /* Input Box + Web-Grounded Research & Quick Apply Buttons */
      '<div class="space-y-1.5">' +
        '<textarea id="dir42-req-in" rows="2" placeholder="Tell AI Teacher what to adjust or research (e.g. &quot;Drill polite Konjunktiv II excuses for Kita/doctor appointments and push me to max score in Oral Teil 3&quot;)…" class="ta w-full !py-2 !px-3 !text-xs">' + esc(dirUi.draft) + '</textarea>' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<span class="text-[11px] text-slate-500">Active directives steer <strong>all</strong> Vocab, Orbit, Grammar, Briefe &amp; Oral Simulator prompts.</span>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-act="dir42-apply-quick" class="bg !py-1.5 !px-3 font-extrabold" ' + (dirUi.busyQuick || dirUi.busyResearch ? 'disabled style="opacity:.5"' : '') + '>' +
              (dirUi.busyQuick ? '⏳ Applying…' : '⚡ Quick Apply') +
            '</button>' +
            '<button type="button" data-act="dir42-apply-research" class="ba !py-1.5 !px-3 font-extrabold" ' + (dirUi.busyQuick || dirUi.busyResearch ? 'disabled style="opacity:.5"' : '') + '>' +
              (dirUi.busyResearch ? '🔍 Researching Official Rubric…' : '🔍 Research Official Rubric &amp; Apply') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* Active Directive Chips */
      (list.length
        ? '<div class="pt-1.5 border-t border-indigo-200/70 space-y-1.5">' +
            '<div class="text-[10.5px] font-extrabold uppercase text-slate-500">Active Directives (Tap ✓ to pause/resume, × to remove):</div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              list.map(function (d) {
                var autoPaused = Boolean(d.autoExamScoped && !lockOn);
                var isOn = Boolean(d.active && !autoPaused);
                return '<div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] ' +
                  (isOn ? 'bg-white border-indigo-300 text-indigo-950 shadow-sm' : 'bg-slate-100/80 border-slate-200 text-slate-400 line-through') + '" title="' + esc(d.rule + (d.sourceSummary ? ('\n\nTeacher Note: ' + d.sourceSummary) : '')) + '">' +
                  '<button type="button" data-act="dir42-tog-chip" data-id="' + esc(d.id) + '" class="font-extrabold text-left">' +
                    (isOn ? '✓ ' : '⏸ ') + esc(d.title) + (autoPaused ? ' (Graduated)' : '') +
                  '</button>' +
                  '<button type="button" data-act="dir42-del-chip" data-id="' + esc(d.id) + '" class="text-slate-400 hover:text-rose-600 font-black px-1" aria-label="Delete directive">&times;</button>' +
                '</div>';
              }).join('') +
            '</div>' +
            (dirUi.lastSources && dirUi.lastSources.length
              ? '<div class="flex flex-wrap items-center gap-1.5 text-[10.5px] text-slate-500"><span>🌐 Grounded Sources:</span>' +
                  dirUi.lastSources.map(function (s) {
                    var safeU = (TELC.kit && TELC.kit.safeHttpsUrl) ? TELC.kit.safeHttpsUrl(s.url, false, '') : '';
                    return safeU ? ('<a href="' + esc(safeU) + '" target="_blank" rel="noopener noreferrer" class="underline hover:text-indigo-700">' + esc(s.title) + ' ↗</a>') : '';
                  }).join(' &bull; ') +
                '</div>'
              : '') +
          '</div>'
        : '') +
    '</div>';
  }

  /* =====================================================================
     3. MAX-SCORE ORAL EXAM SIMULATOR GUIDED BOOSTER BAR (`Q2A`)
     ===================================================================== */
  var ORAL_BOOSTER_SPECS = {
    t1: {
      title: 'Teil 1: Sich vorstellen & Erfahrungen (Max-Score Checklist)',
      connLabel: '1. Reason / Time Connector',
      conns: [
        { lbl: 'weil / da (verb-end)', rx: /\b(?:weil|da)\b/i, ins: ', weil ich in Bremen mit meinen drei Söhnen ' },
        { lbl: 'seitdem / als', rx: /\b(?:seitdem|seit|als|nachdem)\b/i, ins: 'Seitdem wir in Burglesum wohnen, ' },
        { lbl: 'obwohl / trotzdem', rx: /\b(?:obwohl|trotzdem)\b/i, ins: ', obwohl unser Alltag oft ziemlich voll ist.' }
      ],
      gramLabel: '2. B1+ Tense / Detail',
      grams: [
        { lbl: 'Perfekt / Präteritum', rx: /\b(?:habe|haben|bin|sind)\b[\s\S]{2,60}\b(?:ge\w+t|ge\w+en|\w+iert)\b|\b(?:war|hatte|konnte|musste|wollte)\b/i, ins: 'Letztes Jahr habe ich ' },
        { lbl: 'um … zu / damit', rx: /\bum\b[\s\S]{2,45}\bzu\s+\w+|\bdamit\b/i, ins: ', um mein Deutsch im Alltag sicher anzuwenden.' }
      ],
      moveLabel: '3. Interactive Turn Move',
      moves: [
        { lbl: 'Ask Partner Back (?)', rx: /\?|\b(?:wie ist das bei|und du|und bei dir|was machst du|kennst du)\b/i, ins: ' Und wie sieht das bei dir im Alltag aus?' }
      ]
    },
    t2: {
      title: 'Teil 2: Über ein Thema sprechen (Max-Score Discussion Boosters)',
      connLabel: '1. Contrast / Cause Connector',
      conns: [
        { lbl: 'obwohl / trotzdem', rx: /\b(?:obwohl|trotzdem|allerdings)\b/i, ins: 'Obwohl das praktisch klingt, ' },
        { lbl: 'einerseits … andererseits', rx: /\b(?:einerseits|andererseits|auf der einen seite|dagegen)\b/i, ins: 'Einerseits spart das Zeit, andererseits ' },
        { lbl: 'deshalb / sodass', rx: /\b(?:deshalb|daher|sodass|deswegen)\b/i, ins: '. Deshalb finde ich es für Familien wichtig, dass ' }
      ],
      gramLabel: '2. Opinion + Verb-End Clause',
      grams: [
        { lbl: 'Meiner Meinung nach / Ich finde, dass…', rx: /\b(?:meiner meinung nach|ich bin der ansicht|ich finde,\s*dass|ich denke,\s*dass|für uns als familie)\b/i, ins: 'Meiner Meinung nach ist es entscheidend, dass ' },
        { lbl: 'Personal Bremen Example', rx: /\b(?:beispielsweise|zum beispiel|bei uns|meine(?:n|r)?\s+(?:söhne|kinder|frau)|in bremen)\b/i, ins: 'Bei uns zu Hause mit drei Jungen sehe ich zum Beispiel, dass ' }
      ],
      moveLabel: '3. Partner Engagement',
      moves: [
        { lbl: 'React + Direct Question (?)', rx: /\?|\b(?:wie siehst du|was hältst du|stimmst du|hast du ähnliche)\b/i, ins: ' Wie siehst du das — hast du damit ähnliche Erfahrungen gemacht?' }
      ]
    },
    t3: {
      title: 'Teil 3: Gemeinsam etwas planen (Max-Score Planning Boosters)',
      connLabel: '1. Plan-B / Cause Connector',
      conns: [
        { lbl: 'falls / wenn (Plan B)', rx: /\b(?:falls|wenn|sofern)\b/i, ins: ', falls das Wetter in Bremen schlecht wird.' },
        { lbl: 'weil / da', rx: /\b(?:weil|da)\b/i, ins: ', weil ich mit unserem Familienauto alles gut transportieren kann.' },
        { lbl: 'außerdem / danach', rx: /\b(?:außerdem|danach|zuerst|zusätzlich|darüber hinaus)\b/i, ins: ' Außerdem könnte ich mich darum kümmern.' }
      ],
      gramLabel: '2. Polite Konjunktiv II Proposal',
      grams: [
        { lbl: 'Könnten / Sollten wir…', rx: /\b(?:könnten|sollten|würden|wollen wir|lass uns)\b/i, ins: 'Könnten wir uns vielleicht am Samstag um 15 Uhr treffen?' },
        { lbl: 'Wäre es sinnvoll, wenn…', rx: /\b(?:wäre es|hättest du|würde ich vorschlagen)\b/i, ins: ' Wäre es sinnvoll, wenn ich die Getränke besorge?' }
      ],
      moveLabel: '3. Joint Decision Question',
      moves: [
        { lbl: 'Ask Partner & Divide Tasks (?)', rx: /\?|\b(?:was meinst du|passt dir|übernimmst du|kümmerst du dich|einverstanden)\b/i, ins: ' Passt dir dieser Vorschlag, oder hättest du eine bessere Idee?' }
      ]
    }
  };

  function detectActiveOralPartKey() {
    var st = TELC.state || {};
    var sess = st.oralLiveSession || {};
    var raw = String(sess.part || st.oralPart || st.oralSub || 't3').toLowerCase();
    if (raw.indexOf('1') !== -1) return 't1';
    if (raw.indexOf('2') !== -1) return 't2';
    return 't3';
  }

  function renderOralBoosterStripHtml(draftText) {
    var pk = detectActiveOralPartKey();
    var spec = ORAL_BOOSTER_SPECS[pk] || ORAL_BOOSTER_SPECS.t3;
    var txt = String(draftText || '');

    var hasConn = spec.conns.some(function (c) { return c.rx.test(txt); });
    var hasGram = spec.grams.some(function (g) { return g.rx.test(txt); });
    var hasMove = spec.moves.some(function (m) { return m.rx.test(txt); });
    var hitCnt = (hasConn ? 1 : 0) + (hasGram ? 1 : 0) + (hasMove ? 1 : 0);

    var missingTips = [];
    if (!hasConn) missingTips.push('1 B1+ connector');
    if (!hasGram) missingTips.push(pk === 't3' ? '1 Konjunktiv II proposal' : '1 verb-end / Perfekt structure');
    if (!hasMove) missingTips.push('1 direct question to partner');

    var renderChipGroup = function (groupLbl, ok, items) {
      return '<div class="flex flex-wrap items-center gap-1">' +
        '<span class="text-[10.5px] font-extrabold ' + (ok ? 'text-emerald-800' : 'text-slate-600') + '">' + (ok ? '✓ ' : '○ ') + esc(groupLbl) + ':</span>' +
        items.map(function (it) {
          var matched = it.rx.test(txt);
          return '<button type="button" data-act="oral42-ins-booster" data-ins="' + esc(it.ins) + '" class="px-2 py-0.5 rounded-lg border text-[10.5px] font-bold transition ' +
            (matched ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-300') + '" title="Tap to insert starter phrase: ' + esc(it.ins.trim()) + '">' +
            (matched ? '✓ ' : '+ ') + esc(it.lbl) +
          '</button>';
        }).join('') +
      '</div>';
    };

    return '<div id="sf-oral-maxscore-boosters" class="p-2.5 rounded-xl border-2 ' +
      (hitCnt === 3 ? 'bg-emerald-50/90 border-emerald-400' : 'bg-amber-50/80 border-amber-300') + ' space-y-1.5 text-xs mb-2">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="font-extrabold text-slate-900">🏆 ' + esc(spec.title) + '</div>' +
        '<span class="tg ' + (hitCnt === 3 ? 'bg-emerald-600 text-white font-black' : 'bg-amber-300 text-amber-950 font-extrabold') + '">' +
          'Rubric Boosters: ' + hitCnt + '/3 ' + (hitCnt === 3 ? 'Full-Marks Ready ✓' : '') +
        '</span>' +
      '</div>' +
      renderChipGroup(spec.connLabel, hasConn, spec.conns) +
      renderChipGroup(spec.gramLabel, hasGram, spec.grams) +
      renderChipGroup(spec.moveLabel, hasMove, spec.moves) +
      '<div class="text-[11px] font-semibold ' + (hitCnt === 3 ? 'text-emerald-800' : 'text-amber-900') + '">' +
        (hitCnt === 3
          ? '🌟 Top Examiner Turn! You combined a B1+ connector, target grammar, and active partner turn-taking.'
          : ('💡 Full-Marks Nudge: Add ' + missingTips.join(' + ') + ' (tap any + chip to insert a starter stem).')) +
      '</div>' +
    '</div>';
  }

  function injectOralBoosterBarInDom() {
    if (!TELC.state || TELC.state.activeTab !== 'study' || TELC.state.studySubTab !== 'oral') return;
    var replyIn = document.getElementById('oral-live-in') || document.querySelector('textarea[data-oral-in], #study-stage textarea');
    if (!replyIn || !replyIn.parentNode) return;
    /* Only inject inside Live Partner Simulator when Guided Prompts / Send Turn button is present */
    var stage = document.getElementById('study-stage');
    if (!stage || !/oral-live-send|Guided Prompts|Partner:/i.test(stage.innerHTML || '')) return;

    var targetAnchor = replyIn.closest('.v241-stt-wrap') || replyIn;
    var existing = document.getElementById('sf-oral-maxscore-boosters');
    var html = renderOralBoosterStripHtml(replyIn.value || '');
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var freshNode = tmp.firstElementChild;
    if (!freshNode) return;

    if (existing && existing.parentNode) {
      existing.parentNode.replaceChild(freshNode, existing);
    } else if (targetAnchor.parentNode) {
      targetAnchor.parentNode.insertBefore(freshNode, targetAnchor);
    }
  }

  /* Live-update Oral Booster checkmarks as user types or dictates without losing caret focus! */
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'dir42-req-in') {
      dirUi.draft = t.value;
      return;
    }
    if (TELC.state && TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'oral' && t.tagName === 'TEXTAREA') {
      var existing = document.getElementById('sf-oral-maxscore-boosters');
      if (existing && existing.parentNode) {
        var tmp = document.createElement('div');
        tmp.innerHTML = renderOralBoosterStripHtml(t.value || '');
        if (tmp.firstElementChild) existing.parentNode.replaceChild(tmp.firstElementChild, existing);
      }
    }
  });

  /* =====================================================================
     4. SCHEDULE-DRIVEN AUTO-COUNTDOWN TIMER, 10m UNANSWERED AUTO-PARTIAL
        & HANDS-FREE IMMEDIATE FAMILY AUTO-CLOSE (`Q4A` & `Q5A`)
     ===================================================================== */
  var _autoClosedFamilyMap = {};     /* { "YYYY-MM-DD|blockId": true } */
  var _reopenedFamilyUntilMs = {};   /* { "YYYY-MM-DD|blockId": epochMs } — fresh countdown on manual uncheck! */
  var _autoPartialSlotHandled = {};  /* { "YYYY-MM-DD|blockId|endMin": true } */
  var _unansweredDeadlineMs = 0;
  var _unansweredSnap = null;

  function isFamilyScheduleBlock(b) {
    if (!b) return false;
    var bid = baseBlockId(b.id);
    if (/^(?:study_|work_|train_|ex_|faith_morn|faith_eve_solo)/i.test(bid)) return false;
    if (b.pillar === 'family' || b.cat === 'Family' || b.jTab === 'family') return true;
    if (/^fam_/i.test(bid)) return true;
    if ((bid === 'breakfast' || bid === 'lunch') && /family|boys|wife|dinner|sanctuary/i.test(String(b.title || '') + ' ' + String(b.cat || ''))) {
      return true;
    }
    return false;
  }

  function extractStudyModFromBlock(b) {
    if (!b) return '';
    var bid = baseBlockId(b.id);
    if (b.targetTab) return String(b.targetTab);
    if (b.studySub) return String(b.studySub);
    if (Array.isArray(b.links)) {
      for (var i = 0; i < b.links.length; i++) {
        if (b.links[i] && b.links[i].tab === 'study' && b.links[i].sub) return b.links[i].sub;
      }
    }
    if (bid === 'study_vocab') return 'vocab';
    if (bid === 'study_out1') return 'write';
    if (bid === 'study_out2') return 'oral';
    if (/^study_teach/.test(bid)) return 'teachermode';
    return '';
  }

  /* Wrap `TELC.autoStartTaskTimer` so manual task jumps (`⚡ Do Now`, card jump) set `manualOverride = true`,
     protecting them from being overwritten mid-run by background schedule slot polling (`Q4A`)! */
  if (typeof TELC.autoStartTaskTimer === 'function' && !TELC.autoStartTaskTimer._v2436ManualFlag) {
    var _origAutoStart = TELC.autoStartTaskTimer;
    var _wrappedAutoStart = function (opts) {
      var res = _origAutoStart.apply(TELC, arguments);
      if (TELC.activeTimer && TELC.activeTimer.mode) {
        TELC.activeTimer.manualOverride = !(opts && opts.fromScheduleSync);
        TELC.activeTimer.autoScheduleSlot = Boolean(opts && opts.fromScheduleSync);
        TELC.activeTimer.isFamilyBlock = Boolean(opts && opts.isFamilyBlock);
      }
      return res;
    };
    _wrappedAutoStart._v2436ManualFlag = true;
    TELC.autoStartTaskTimer = _wrappedAutoStart;
  }

  /* Wrap `TELC.openTimeUpPromptModal` so:
     1) Family blocks NEVER show a modal (`Q5A` — immediately mark ✓ Completed & advance!).
     2) Non-family blocks start a live `10:00` unanswered countdown -> Auto-Partial + Advance! */
  if (typeof TELC.openTimeUpPromptModal === 'function' && !TELC.openTimeUpPromptModal._v2436TenMinGuard) {
    var _origOpenTimeUp = TELC.openTimeUpPromptModal;
    var _wrappedOpenTimeUp = function (snap) {
      var s = snap || {};
      var dId = s.dayId || getTodayIso();
      var bid = baseBlockId(s.blockId || '');

      /* Check if this block is a Family block */
      var isFam = Boolean(s.isFamilyBlock || /^fam_/i.test(bid) || s.pillarTab === 'family');
      if (!isFam && bid && TELC.DaySolver && TELC.getCurrentDayObj) {
        var solved = TELC.DaySolver.getLastSolved ? TELC.DaySolver.getLastSolved(dId) : null;
        var hit = solved && (solved.blocks || []).filter(function (x) { return baseBlockId(x.id) === bid; })[0];
        if (hit && isFamilyScheduleBlock(hit)) isFam = true;
      }

      if (isFam && bid) {
        TELC.state.dayBlocksDone = TELC.state.dayBlocksDone || {};
        TELC.state.dayBlocksDone[dId] = TELC.state.dayBlocksDone[dId] || {};
        TELC.state.dayBlocksDone[dId][bid] = true;
        _autoClosedFamilyMap[dId + '|' + bid] = true;
        _unansweredDeadlineMs = 0;
        _unansweredSnap = null;
        TELC.saveState(true);
        if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
        if (TELC.state.activeTab === 'command' && TELC.renderCurrentScope) TELC.renderCurrentScope();
        return;
      }

      _unansweredSnap = Object.assign({}, s, { dayId: dId, blockId: bid });
      _unansweredDeadlineMs = Date.now() + 10 * 60 * 1000; /* 10 minutes */
      var r = _origOpenTimeUp.call(TELC, s);
      updateTenMinAutoPartialBadgeDom();
      return r;
    };
    _wrappedOpenTimeUp._v2436TenMinGuard = true;
    TELC.openTimeUpPromptModal = _wrappedOpenTimeUp;
  }

  function clearUnansweredDeadline() {
    _unansweredDeadlineMs = 0;
    _unansweredSnap = null;
  }

  function updateTenMinAutoPartialBadgeDom() {
    var modal = document.getElementById('sf-timeup-modal');
    if (!modal || modal.classList.contains('hidden') || !_unansweredDeadlineMs) return;
    var remSec = Math.max(0, Math.ceil((_unansweredDeadlineMs - Date.now()) / 1000));
    var mm = String(Math.floor(remSec / 60)).padStart(2, '0');
    var ss = String(remSec % 60).padStart(2, '0');

    var badge = document.getElementById('sf-tu-autopartial-cd');
    if (!badge) {
      var topRow = modal.querySelector('.flex.items-center.justify-between');
      if (topRow) {
        badge = document.createElement('span');
        badge.id = 'sf-tu-autopartial-cd';
        badge.className = 'tg bg-rose-100 text-rose-900 border border-rose-300 font-mono';
        topRow.insertBefore(badge, topRow.lastElementChild);
      }
    }
    if (badge) {
      badge.textContent = '⏳ Auto-Partial in ' + mm + ':' + ss;
    }

    if (remSec <= 0) {
      executeTenMinuteUnansweredAutoPartial();
    }
  }

  function executeTenMinuteUnansweredAutoPartial() {
    var snap = _unansweredSnap || {};
    clearUnansweredDeadline();
    var modal = document.getElementById('sf-timeup-modal');
    if (modal) { modal.classList.add('hidden'); modal.innerHTML = ''; }

    var st = TELC.state;
    if (!st) return;
    var dId = snap.dayId || getTodayIso();
    var bid = baseBlockId(snap.blockId || '');
    var mod = snap.studyMod || '';
    var elapsedMin = Math.max(5, Math.round((Number(snap.totalSec) || 1200) / 60));

    if (bid) {
      _autoPartialSlotHandled[dId + '|' + bid] = true;
    }

    if (mod && TELC.StudyTelemetry && TELC.StudyTelemetry.ensureDayLog) {
      var lg = TELC.StudyTelemetry.ensureDayLog(dId);
      lg.partial = lg.partial || {};
      lg.manualDone = lg.manualDone || {};
      if (!lg.manualDone[mod]) lg.partial[mod] = true;
      lg.minByMod = lg.minByMod || {};
      lg.minByMod[mod] = Math.max(Number(lg.minByMod[mod]) || 0, elapsedMin);
      lg.updatedAt = Date.now();
      if (TELC.RolloverEngine && typeof TELC.RolloverEngine.stageStudyPartial === 'function') {
        TELC.RolloverEngine.stageStudyPartial(mod, { remMin: 15, source: '10m Unanswered Slot Auto-Partial', silent: true });
      }
    } else if (bid) {
      st.dayBlockOverrides = st.dayBlockOverrides || {};
      st.dayBlockOverrides[dId] = st.dayBlockOverrides[dId] || {};
      var ov = st.dayBlockOverrides[dId][bid] = st.dayBlockOverrides[dId][bid] || {};
      ov.manualOverrun = true;
      ov.rolloverSource = '10m Unanswered Slot Auto-Partial';
    }

    if (TELC.TeacherPlanSync && TELC.TeacherPlanSync.notifyResourceOrGradeShift) {
      TELC.TeacherPlanSync.notifyResourceOrGradeShift('10m auto-partial ' + (snap.label || mod || bid));
    }
    TELC.saveState(true);
    runScheduleAutoCountdownTick();
    TELC.renderMain();
    TELC.showToast(
      '⏳ Auto-Marked Partial (10m Unanswered)',
      (snap.label || 'Previous slot') + ' logged as Partial & timer synced to current schedule.',
      false
    );
  }

  /* Clear the 10m deadline whenever the user clicks Continue, Complete, Partial, or Dismiss */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (/^v2431-tu-|^timer-stop$/.test(act)) {
      clearUnansweredDeadline();
      if (act === 'timer-stop' && TELC.activeTimer) {
        var dId = getTodayIso();
        var bid = baseBlockId(TELC.activeTimer.blockId || '');
        if (bid) _autoPartialSlotHandled[dId + '|' + bid] = true;
        TELC.activeTimer.manualOverride = false;
      }
    }
  }, true);

  /* Master 1-Second Schedule-Driven Auto-Countdown Supervisor (`Q4A` & `Q5A`) */
  function runScheduleAutoCountdownTick() {
    if (!TELC.state || !TELC.DaySolver) return;

    /* 1. Tick 10-minute unanswered modal countdown if open */
    if (_unansweredDeadlineMs > 0) {
      updateTenMinAutoPartialBadgeDom();
    }

    var todayIso = getTodayIso();
    /* Only auto-drive real-time clock slots for TODAY (not when browsing future/past calendar days) */
    var dObj = (TELC._coreRef && Array.isArray(TELC._coreRef.days))
      ? TELC._coreRef.days.filter(function (x) { return x.id === todayIso; })[0]
      : null;
    if (!dObj && TELC.getCurrentDayObj) {
      var curD = TELC.getCurrentDayObj();
      if (curD && curD.id === todayIso) dObj = curD;
    }
    if (!dObj) return;

    var solved = (TELC.DaySolver.getLastSolved && TELC.DaySolver.getLastSolved(todayIso)) || TELC.DaySolver.solve(dObj);
    var activeBlocks = (solved && solved.activeBlocks) || [];
    if (!activeBlocks.length) return;

    var now = new Date();
    var nowSecOfDay = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    var st = TELC.state;
    st.dayBlocksDone = st.dayBlocksDone || {};
    var doneMap = st.dayBlocksDone[todayIso] = st.dayBlocksDone[todayIso] || {};
    var ovMap = (st.dayBlockOverrides && st.dayBlockOverrides[todayIso]) || {};
    var tm = TELC.activeTimer || {};

    /* 2. Hands-Free Immediate Auto-Close for Completed Family Windows (`Q5A` — Zero Popups!) */
    var familyClosedAny = false;
    activeBlocks.forEach(function (b) {
      if (!b || !b.id) return;
      var bid = baseBlockId(b.id);
      if (doneMap[bid] || (ovMap[bid] && ovMap[bid].skipped)) return;
      if (!isFamilyScheduleBlock(b)) return;
      var sSec = (Number(b.startMin) || 0) * 60;
      var eSec = (Number(b.endMin) || 0) * 60;
      var guardKey = todayIso + '|' + bid;
      /* Auto-close family tasks that reached endMin today (within active waking schedule) */
      var reopenUntil = Number(_reopenedFamilyUntilMs[guardKey]) || 0;
      if (reopenUntil > 0 && Date.now() < reopenUntil) return;
      if (reopenUntil > 0 && Date.now() >= reopenUntil) { delete _reopenedFamilyUntilMs[guardKey]; }
      if (eSec > sSec && nowSecOfDay >= eSec && !_autoClosedFamilyMap[guardKey]) {
        _autoClosedFamilyMap[guardKey] = true;
        doneMap[bid] = true;
        familyClosedAny = true;
        if (tm.mode && baseBlockId(tm.blockId) === bid) {
          tm.running = false;
          tm.mode = null;
          tm.blockId = '';
          tm.manualOverride = false;
        }
      }
    });
    if (familyClosedAny) {
      TELC.saveState(true);
      if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
      if (st.activeTab === 'command' && TELC.renderCurrentScope) TELC.renderCurrentScope();
    }

    /* 3. Respect manual early task timers (`⚡ Do Now` / manual card launch) while running (`Q4A`) */
    if (tm.mode && tm.running && tm.manualOverride) {
      decorateHeaderNearEndPulse(tm);
      return;
    }
    /* Do not start a new slot behind an open Time-Up modal until answered or 10m auto-partial fires */
    var tuModal = document.getElementById('sf-timeup-modal');
    if (tuModal && !tuModal.classList.contains('hidden')) return;

    /* 4. Find the uncompleted block owning the current wall-clock window `[startMin, endMin)` */
    var ownerBlk = null;
    for (var i = 0; i < activeBlocks.length; i++) {
      var blk = activeBlocks[i];
      if (!blk || !blk.id) continue;
      var bId = baseBlockId(blk.id);
      if (doneMap[bId] || (ovMap[bId] && ovMap[bId].skipped)) continue;
      if (_autoPartialSlotHandled[todayIso + '|' + bId]) continue;
      var startS = (Number(blk.startMin) || 0) * 60;
      var endS = (Number(blk.endMin) || 0) * 60;
      if (nowSecOfDay >= startS && nowSecOfDay < endS) {
        ownerBlk = blk;
        break;
      }
    }

    if (!ownerBlk) {
      /* If an auto-synced slot timer is still lingering after its block was checked off, clear it */
      if (tm.mode && tm.autoScheduleSlot && tm.blockId && doneMap[baseBlockId(tm.blockId)]) {
        tm.running = false;
        tm.mode = null;
        tm.blockId = '';
        if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
      }
      return;
    }

    var ownerBid = baseBlockId(ownerBlk.id);
    var slotTotalSec = Math.max(60, ((Number(ownerBlk.endMin) || 0) - (Number(ownerBlk.startMin) || 0)) * 60);
    var slotRemSec = Math.max(1, ((Number(ownerBlk.endMin) || 0) * 60) - nowSecOfDay);
    var isFamOwner = isFamilyScheduleBlock(ownerBlk);
    var ownerMod = extractStudyModFromBlock(ownerBlk);
    var ownerTab = (ownerBlk.jTab || ownerBlk.pillar || (ownerMod ? 'study' : 'command')).toLowerCase();

    /* If Family block is within 1 second of endMin, close it hands-free right now before 00:00 modal can fire! */
    var ownerReopenUntil = Number(_reopenedFamilyUntilMs[todayIso + '|' + ownerBid]) || 0;
    if (isFamOwner && slotRemSec <= 1 && (!ownerReopenUntil || Date.now() >= ownerReopenUntil)) {
      _autoClosedFamilyMap[todayIso + '|' + ownerBid] = true;
      doneMap[ownerBid] = true;
      tm.running = false;
      tm.mode = null;
      tm.blockId = '';
      TELC.saveState(true);
      if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
      if (st.activeTab === 'command' && TELC.renderCurrentScope) TELC.renderCurrentScope();
      return;
    }

    /* Synchronize sticky header timer to the active schedule window (`endMin - now`) */
    if (!tm.mode || baseBlockId(tm.blockId) !== ownerBid) {
      tm.mode = 'run';
      tm.label = ownerBlk.title || 'Scheduled Activity';
      tm.blockId = ownerBid;
      tm.studyMod = ownerMod;
      tm.pillarTab = ownerTab;
      tm.dayId = todayIso;
      tm.totalSec = slotTotalSec;
      tm.running = true;
      tm.remainingSec = slotRemSec;
      tm.manualOverride = false;
      tm.autoScheduleSlot = true;
      tm.isFamilyBlock = isFamOwner;
      if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
    } else if (tm.autoScheduleSlot && tm.running) {
      /* Keep wall-clock remainingSec locked to `endMin - now` if schedule shifted by >3 seconds */
      tm.totalSec = slotTotalSec;
      tm.isFamilyBlock = isFamOwner;
      if (Math.abs((Number(tm.remainingSec) || 0) - slotRemSec) > 3) {
        tm.remainingSec = slotRemSec;
      }
      if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
    }

    decorateHeaderNearEndPulse(tm);
  }

  /* Subtle 2-minute near-end amber warning pulse on non-family blocks (`Q5A`) */
  function decorateHeaderNearEndPulse(tm) {
    var host = document.getElementById('sf-global-hdr-timer');
    if (!host) return;
    var card = host.querySelector('.rounded-xl');
    if (!card) return;
    var nearEnd = Boolean(tm && tm.mode && tm.running && !tm.isFamilyBlock && tm.remainingSec > 0 && tm.remainingSec <= 120);
    card.classList.toggle('sf-timer-nearend', nearEnd);
  }

  if (TELC.Clock && typeof TELC.Clock.subscribe === 'function') {
    TELC.Clock.subscribe('v2436-schedule-autotimer', 1000, runScheduleAutoCountdownTick, { runHidden: false, wakeImmediate: true });
  } else {
    setInterval(runScheduleAutoCountdownTick, 1000);
  }
  setTimeout(runScheduleAutoCountdownTick, 900);

  /* =====================================================================
     5. PURE GERMAN-STUDY-ONLY PACE ENGINE (`Q6A` — ZERO NON-STUDY DRIFT!)
     ===================================================================== */
  function isGermanStudyBlockOnly(b) {
    if (!b) return false;
    var bid = baseBlockId(b.id);
    if (b.pillar === 'study' || b.jTab === 'study' || b.cat === 'German Study') return true;
    if (/^(?:study_|rollover_study_|bonus_)/i.test(bid)) return true;
    if (Array.isArray(b.links) && b.links.some(function (lk) { return lk && lk.tab === 'study'; })) return true;
    return false;
  }

  function computePureGermanStudyPace(optDayId) {
    var st = TELC.state || {};
    var dayId = optDayId || getSelectedDayId();
    var dObj = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: dayId };
    var solved = (TELC.DaySolver && TELC.DaySolver.solve) ? TELC.DaySolver.solve(dObj) : null;
    var allBlocks = (solved && [].concat(solved.activeBlocks || [], solved.deferredBlocks || [])) || [];
    var seenBid = {};
    var studyBlocks = [];
    allBlocks.forEach(function (b) {
      if (!b || !b.id) return;
      var bid = baseBlockId(b.id);
      if (seenBid[bid]) return;
      if (isGermanStudyBlockOnly(b)) {
        seenBid[bid] = 1;
        studyBlocks.push(b);
      }
    });

    var doneMap = (st.dayBlocksDone && st.dayBlocksDone[dayId]) || {};
    var plannedStudyMin = studyBlocks.reduce(function (acc, b) { return acc + (Number(b.dur) || 0); }, 0);
    if (!plannedStudyMin) {
      var cfg = (TELC.getDayConfig && dObj) ? TELC.getDayConfig(dObj) : null;
      plannedStudyMin = (dObj && dObj.isLifeOnly) ? 0 : Math.max(0, Number(cfg && cfg.studyMin) || 180);
    }

    var blockDoneStudyMin = studyBlocks.reduce(function (acc, b) {
      return acc + (doneMap[baseBlockId(b.id)] ? (Number(b.dur) || 0) : 0);
    }, 0);

    var met = (TELC.StudyTelemetry && TELC.StudyTelemetry.getMetrics)
      ? TELC.StudyTelemetry.getMetrics(dayId)
      : { totalMin: 0, outMin: 0, repMin: 0, inpMin: 0, outPct: 0, repPct: 0, inpPct: 0, drillsToday: 0, avg7d: null };

    var loggedStudyMin = Math.max(Number(met.totalMin) || 0, blockDoneStudyMin);

    /* Expected study minutes elapsed SO FAR today based strictly on German Study blocks whose endMin <= now */
    var isToday = (dayId === getTodayIso());
    var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    var expectedSoFarMin = plannedStudyMin;
    if (isToday && studyBlocks.length) {
      expectedSoFarMin = studyBlocks.reduce(function (acc, b) {
        var sM = Number(b.startMin) || 0, eM = Number(b.endMin) || 0, dur = Number(b.dur) || 0;
        if (!eM || eM <= sM) return acc;
        if (nowMin >= eM) return acc + dur;
        if (nowMin > sM) return acc + Math.round(dur * ((nowMin - sM) / (eM - sM)));
        return acc;
      }, 0);
    }

    var studyDeltaMin = loggedStudyMin - expectedSoFarMin;
    var pctOfDay = plannedStudyMin > 0 ? Math.min(100, Math.round((loggedStudyMin / plannedStudyMin) * 100)) : 100;
    var status = plannedStudyMin === 0
      ? 'Rest / Life Day'
      : (studyDeltaMin >= -10 ? (loggedStudyMin >= plannedStudyMin ? 'Target Complete ✓' : 'On Study Pace ✓') : ('-' + Math.abs(studyDeltaMin) + 'm Study Cadence'));

    return {
      dayId: dayId,
      plannedStudyMin: plannedStudyMin,
      loggedStudyMin: loggedStudyMin,
      expectedSoFarMin: expectedSoFarMin,
      studyDeltaMin: studyDeltaMin,
      pctOfDay: pctOfDay,
      status: status,
      isBehindStudyOnly: (plannedStudyMin > 0 && studyDeltaMin < -20),
      outPct: met.outPct || 0,
      repPct: met.repPct || 0,
      inpPct: met.inpPct || 0,
      drillsToday: met.drillsToday || 0,
      avg7d: met.avg7d
    };
  }

  if (TELC.StudyTelemetry) {
    TELC.StudyTelemetry.getStudyOnlyPace = computePureGermanStudyPace;
  }
  TELC.computePureGermanStudyPace = computePureGermanStudyPace;

  /* Render Pure German-Study-Only Pace Strip (Shown ONLY inside German Study Hub — `Q6A`!) */
  TELC.renderStudyOnlyPaceStrip = function () {
    if (!TELC.state || TELC.state.activeTab !== 'study') return '';
    var sp = computePureGermanStudyPace();
    if (sp.plannedStudyMin <= 0) return '';
    var pNote = TELC.state.studyPaceNote && TELC.state.studyPaceNote.dayId === sp.dayId
      ? TELC.state.studyPaceNote.note
      : '';

    return '<div id="sf-pure-study-pace-bar" class="cd !p-3 !border-indigo-200 bg-white space-y-2 text-xs mb-2.5">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-indigo-600 text-white font-extrabold">🇩🇪 GERMAN STUDY PACE</span>' +
          '<strong class="text-slate-900">' + sp.loggedStudyMin + ' / ' + sp.plannedStudyMin + 'm (' + sp.pctOfDay + '%)</strong>' +
          '<span class="tg ' + (sp.isBehindStudyOnly ? 'bg-amber-200 text-amber-950' : 'bg-emerald-100 text-emerald-900') + '">' + esc(sp.status) + '</span>' +
          '<span class="text-[11px] text-slate-500">60/25/15 Split: <strong>' + sp.outPct + '% Out / ' + sp.repPct + '% Rep / ' + sp.inpPct + '% Inp</strong> &bull; ' + sp.drillsToday + ' Graded</span>' +
        '</div>' +
        '<button type="button" data-act="tm-pace-debrief" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' +
          (TELC.isBusy && TELC.isBusy('tm-debrief-ai') ? '⏳ Analyzing Study Pace…' : '💬 AI Study Pace Debrief') +
        '</button>' +
      '</div>' +
      '<div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden"><div class="' + (sp.isBehindStudyOnly ? 'bg-amber-500' : 'bg-emerald-600') + ' h-full" style="width:' + Math.max(2, sp.pctOfDay) + '%"></div></div>' +
      (pNote ? '<div class="text-[11px] text-indigo-950 bg-indigo-50/70 border border-indigo-200/80 rounded-lg px-2.5 py-1.5">👩‍🏫 ' + esc(pNote) + '</div>' : '') +
    '</div>';
  };

  /* Never render any Pace strip inside Daily Command (`Q6A`) */
  TELC.renderCommandPaceStrip = function () {
    if (TELC.state && TELC.state.activeTab === 'command') return '';
    return TELC.renderStudyOnlyPaceStrip();
  };

  /* =====================================================================
     6. DEDICATED AI TEACHER LANE UI CARD IN SETTINGS -> PERSONAL AI
     ===================================================================== */
  function renderDedicatedTeacherApiSettingsCard() {
    var cost = computeEuroCostSummary();
    var isOai = (teacherVault.provider === 'openai');
    var hasKey = Boolean(String(teacherVault.key || '').trim());

    return '<div id="sf-dedicated-teacher-api-card" class="cd !border-emerald-400 bg-gradient-to-br from-emerald-50/55 via-white to-indigo-50/40 space-y-3 text-xs mt-3">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-emerald-600 text-white font-extrabold">👩‍🏫 DEDICATED AI TEACHER &amp; EXAMINER API LANE</span>' +
            '<span class="tg bg-white border border-emerald-300 text-emerald-950">100% Isolated from Drive Indexing</span>' +
            (teacherVault.enabled && hasKey
              ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">🟢 Active (' + esc(isOai ? teacherVault.openaiDeepModel : (teacherVault.preferProForTeacher !== false ? '2.5 Pro + Flash' : '2.5 Flash')) + ')</span>'
              : '<span class="tg bg-slate-100 text-slate-700 border border-slate-300">Using Primary Key Fallback (€0 Config)</span>') +
          '</div>' +
          '<h4 class="text-sm font-extrabold text-slate-900 mt-1">Maximize Your €273.17 (90-Day) Trial Now &bull; Zero-Cost Exit Anytime</h4>' +
          '<p class="text-[11px] text-slate-600">Routes <strong>AI Teacher, Official Rubric Web Research, 25m Briefe / Oral Grading &amp; Live Simulator</strong> through a dedicated Trial/Paid key while background Drive/EPUB indexing stays on your General key. Leave blank (or untick) anytime to run 100% on your free main key.</p>' +
        '</div>' +
        '<button type="button" data-act="tl42-test-lane" class="bp !bg-emerald-600 !py-1.5 !px-3 shrink-0">⚡ Test Teacher Lane</button>' +
      '</div>' +

      '<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">' +
        '<div>' +
          '<label class="block font-extrabold text-slate-800 mb-1">1. Teacher Provider</label>' +
          '<select id="tl42-provider-sel" class="sl w-full">' +
            '<option value="gemini" ' + (!isOai ? 'selected' : '') + '>⭐ Google Gemini (2.5 Pro + Flash + Google Search)</option>' +
            '<option value="openai" ' + (isOai ? 'selected' : '') + '>🧠 OpenAI Specialist (gpt-4.1 + gpt-4.1-mini)</option>' +
          '</select>' +
        '</div>' +
        '<div class="md:col-span-2">' +
          '<label class="block font-extrabold text-slate-800 mb-1">2. Dedicated Teacher API Key (Isolated Local Vault • 0 KB in GitHub Sync)</label>' +
          '<div class="flex gap-1.5">' +
            '<input id="tl42-key-in" type="' + (_showTeacherLaneKey ? 'text' : 'password') + '" value="' + esc(teacherVault.key || '') + '" placeholder="' + (isOai ? 'Paste sk-... OpenAI API key' : 'Paste AIza... key from your Google Cloud 90-Day Trial project (Generative Language API)') + '" autocomplete="off" spellcheck="false" data-no-stt="1" class="in font-mono flex-1" />' +
            '<button type="button" data-act="tl42-tog-key" class="bg shrink-0">' + (_showTeacherLaneKey ? 'Hide' : 'Show') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-emerald-200/70">' +
        '<div class="flex flex-wrap items-center gap-3">' +
          '<label class="inline-flex items-center gap-1.5 font-bold text-slate-800 cursor-pointer"><input id="tl42-enabled-chk" type="checkbox" ' + (teacherVault.enabled ? 'checked' : '') + ' /> Enable Dedicated Teacher API Lane</label>' +
          (!isOai
            ? '<label class="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer"><input id="tl42-pro-chk" type="checkbox" ' + (teacherVault.preferProForTeacher !== false ? 'checked' : '') + ' /> Use <strong>Gemini 2.5 Pro</strong> for Deep Teacher, Directives &amp; Exam Grading</label>'
            : '') +
        '</div>' +
        '<button type="button" data-act="tl42-save-lane" class="bd !py-1 !px-3">💾 Save Teacher Lane</button>' +
      '</div>' +

      '<div class="text-[11px] font-bold text-emerald-950 bg-white/90 border border-emerald-200 rounded-lg px-2.5 py-1.5">Status: ' + esc(teacherVault.lastStatus || 'Ready') + '</div>' +

      /* Live 90-Day Trial & Post-Trial Monthly Euro (€) Cost Estimator */
      '<div class="p-2.5 rounded-xl bg-slate-900 text-slate-100 space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<span class="font-extrabold text-amber-300">💶 Live Usage &amp; Post-Trial Monthly Cost Estimator (' + esc(costStats.month) + ')</span>' +
          '<div class="flex items-center gap-2">' +
            '<span class="text-[10.5px] text-slate-300">' + cost.teacherCalls + ' Teacher calls &bull; ' + cost.groundedCalls + ' Web-Grounded &bull; Cloud TTS WaveNet: <strong>€0.00</strong> (&lt;4M/mo Free Tier)</span>' +
            '<button type="button" data-act="tl42-reset-cost" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300">Reset Meter</button>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[11px]">' +
          '<div class="p-2 rounded-lg bg-slate-800/90 border border-slate-700">' +
            '<div class="text-slate-400 font-semibold">Month-to-Date Est.</div>' +
            '<div class="text-sm font-black text-emerald-300 mt-0.5">€' + cost.mtdEur.toFixed(2) + '</div>' +
            '<div class="text-[10px] text-slate-400">of €' + cost.trialCreditEur.toFixed(2) + ' Trial Credit</div>' +
          '</div>' +
          '<div class="p-2 rounded-lg bg-slate-800/90 border border-slate-700">' +
            '<div class="text-slate-400 font-semibold">90-Day Trial Total Est.</div>' +
            '<div class="text-sm font-black text-amber-300 mt-0.5">~€' + cost.projected90DayEur.toFixed(2) + ' / 90d</div>' +
            '<div class="text-[10px] text-slate-400">Leaves ~€' + Math.max(0, cost.trialCreditEur - cost.projected90DayEur).toFixed(0) + ' unused</div>' +
          '</div>' +
          '<div class="p-2 rounded-lg bg-slate-800/90 border border-slate-700">' +
            '<div class="text-slate-400 font-semibold">Post-Trial: Full Pro+Flash</div>' +
            '<div class="text-sm font-black text-white mt-0.5">~€' + cost.projectedFullPaidEur.toFixed(2) + ' / mo</div>' +
            '<div class="text-[10px] text-slate-400">Or ~€' + cost.projectedHybridEur.toFixed(2) + '/mo Hybrid</div>' +
          '</div>' +
          '<div class="p-2 rounded-lg bg-emerald-950/70 border border-emerald-500/40">' +
            '<div class="text-emerald-300 font-semibold">Post-Trial: Free Mode</div>' +
            '<div class="text-sm font-black text-emerald-300 mt-0.5">€0.00 / mo</div>' +
            '<div class="text-[10px] text-emerald-200/80">Unbilled AI Studio + 4M WaveNet</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* =====================================================================
     7. HOOK `TELC.callAI`, `TELC.views.settings` & STUDY STAGE DOM
     ===================================================================== */
  if (typeof TELC.callAI === 'function' && !TELC.callAI._v2436TeacherLaneWrapped) {
    var _prevCallAI42 = TELC.callAI;
    var _teacherAwareCallAI = function (opts, onDone) {
      var o = Object.assign({}, opts || {});
      var tid = String(o.taskId || '');
      var isTeacherTask = TEACHER_TASK_RE.test(tid);

      /* Always inject active Teacher Directives + Pre-Exam 100% Lock into German Study tasks (including oral-turn-ai!) */
      if (isTeacherTask) {
        var dirBlk = buildActiveDirectivesPromptBlock();
        if (dirBlk && String(o.system || '').indexOf('ACTIVE AI TEACHER DIRECTIVES:') === -1) {
          o.system = String(o.system || '') + dirBlk;
        }
        if (/^oral-/.test(tid) && TELC.GoalEngine && TELC.GoalEngine.buildPromptContext && String(o.system || '').indexOf('PRE-EXAM 100%') === -1 && String(o.system || '').indexOf('POST-EXAM COMPLETE') === -1) {
          o.system = String(o.system || '') + '\n' + TELC.GoalEngine.buildPromptContext('oral');
        }
      }

      var runMainFallback = function () {
        return _prevCallAI42.call(TELC, o, function (res, err) {
          if (res && !err) {
            var outLen = typeof res === 'string' ? res.length : JSON.stringify(res).length;
            recordTokenCostSample('flash', String(o.system || '').length + String(o.prompt || '').length, outLen, Boolean(o.useSearch && !o.expectJson), isTeacherTask);
          }
          if (typeof onDone === 'function') onDone(res, err);
        });
      };

      if (isTeacherTask && teacherVault.enabled && String(teacherVault.key || '').trim()) {
        return callDedicatedTeacherLane(o, runMainFallback, function (res, err) {
          if (typeof onDone === 'function') onDone(res, err);
        });
      }
      return runMainFallback();
    };
    _teacherAwareCallAI._v2436TeacherLaneWrapped = true;
    TELC.callAI = _teacherAwareCallAI;
  }

  /* Append Dedicated Teacher API Lane Card inside Settings -> Personal AI (`ai`) */
  if (TELC.views && typeof TELC.views.settings === 'function' && !TELC.views.settings._v2436TeacherCard) {
    var _prevSettings42 = TELC.views.settings;
    var _wrappedSettings42 = function () {
      var html = _prevSettings42.apply(this, arguments);
      var sub = (TELC.state && TELC.state.settingsSubTab) || 'ai';
      if (sub === 'ai' && html.indexOf('sf-dedicated-teacher-api-card') === -1) {
        return html + renderDedicatedTeacherApiSettingsCard();
      }
      return html;
    };
    _wrappedSettings42._v2436TeacherCard = true;
    TELC.views.settings = _wrappedSettings42;
  }

  /* Also wrap TELC.SettingsHub.panels.ai if registered in Grouped Settings Hub (`25`) */
  function wrapSettingsHubAiPanel() {
    if (TELC.SettingsHub && TELC.SettingsHub.panels && typeof TELC.SettingsHub.panels.ai === 'function' && !TELC.SettingsHub.panels.ai._v2436Wrapped) {
      var _origAiPanel = TELC.SettingsHub.panels.ai;
      var _newAiPanel = function () {
        var h = _origAiPanel.apply(this, arguments);
        return h.indexOf('sf-dedicated-teacher-api-card') === -1 ? (h + renderDedicatedTeacherApiSettingsCard()) : h;
      };
      _newAiPanel._v2436Wrapped = true;
      TELC.SettingsHub.panels.ai = _newAiPanel;
    }
  }
  wrapSettingsHubAiPanel();

  /* Mount Directives Card + Study-Only Pace Strip in AI Teacher & Oral Max-Score Booster Bar in Oral Sim */
  function enhanceStudyDomV2436() {
    wrapSettingsHubAiPanel();
    if (!TELC.state) return;

    /* A. Strip any stray Pace boxes from Daily Command & rename clock drift pill to neutral `Schedule Flow` (`Q6A`) */
    if (TELC.state.activeTab === 'command') {
      var cmdPaceBoxes = document.querySelectorAll('#app-main #sf-pure-study-pace-bar, #app-main #v2392-pace-box, #app-main .v2392-pace-box');
      Array.prototype.forEach.call(cmdPaceBoxes, function (el) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
      });
      return;
    }

    if (TELC.state.activeTab !== 'study') return;
    var stage = document.getElementById('study-stage');
    if (!stage) return;

    var sub = TELC.state.studySubTab || 'teachermode';
    if (sub === 'teachermode') {
      if (!document.getElementById('sf-pure-study-pace-bar')) {
        var pHtml = TELC.renderStudyOnlyPaceStrip();
        if (pHtml) {
          var pTmp = document.createElement('div');
          pTmp.innerHTML = pHtml;
          var prioEl = stage.querySelector('.sf-prio-strip');
          if (pTmp.firstElementChild) {
            if (prioEl && prioEl.nextSibling) stage.insertBefore(pTmp.firstElementChild, prioEl.nextSibling);
            else stage.insertBefore(pTmp.firstElementChild, stage.firstChild);
          }
        }
      }
      if (!document.getElementById('sf-teacher-directives-card')) {
        var dHtml = renderTeacherDirectivesCard();
        var dTmp = document.createElement('div');
        dTmp.innerHTML = dHtml;
        var anchorAfter = document.getElementById('sf-pure-study-pace-bar') || stage.querySelector('.sf-prio-strip');
        if (dTmp.firstElementChild) {
          if (anchorAfter && anchorAfter.nextSibling) stage.insertBefore(dTmp.firstElementChild, anchorAfter.nextSibling);
          else stage.insertBefore(dTmp.firstElementChild, stage.firstChild);
        }
      }
    } else if (sub === 'oral') {
      injectOralBoosterBarInDom();
    }
  }

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2436Wrapped) {
    var _prevRM42 = TELC.renderMain;
    var _nextRM42 = function () {
      var r = _prevRM42.apply(TELC, arguments);
      enhanceStudyDomV2436();
      return r;
    };
    _nextRM42._v2436Wrapped = true;
    TELC.renderMain = _nextRM42;
  }

  if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v2436Wrapped) {
    var _prevRS42 = TELC.renderStudyStage;
    var _nextRS42 = function () {
      var r = _prevRS42.apply(TELC, arguments);
      enhanceStudyDomV2436();
      return r;
    };
    _nextRS42._v2436Wrapped = true;
    TELC.renderStudyStage = _nextRS42;
  }

  /* =====================================================================
     8. REGISTER ACTIONS & PUBLIC API EXPORTS
     ===================================================================== */
  function readTeacherLaneFormIntoVault() {
    var pEl = document.getElementById('tl42-provider-sel');
    var kEl = document.getElementById('tl42-key-in');
    var eEl = document.getElementById('tl42-enabled-chk');
    var proEl = document.getElementById('tl42-pro-chk');
    if (pEl) teacherVault.provider = pEl.value === 'openai' ? 'openai' : 'gemini';
    if (kEl) teacherVault.key = kEl.value.trim();
    if (eEl) teacherVault.enabled = Boolean(eEl.checked);
    if (proEl) teacherVault.preferProForTeacher = Boolean(proEl.checked);
    teacherHealthMap = {};
    saveTeacherLaneVault();
  }

  TELC.registerActions({
    'dir42-set-horizon': function (el) {
      var m = (el && el.getAttribute('data-m')) || 'auto';
      TELC.state.teacherExamLockMode = (m === 'preview_c1' || m === 'force_exam') ? m : 'auto';
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      TELC.showToast(
        m === 'preview_c1' ? '🚀 Post-Exam C1 & DIN VDE Preview Active' : '🎯 Auto Pre-Exam 100% Lock Active',
        m === 'preview_c1'
          ? 'Previewing post-exam B2->C1 + DIN VDE stretch early. Tap Auto anytime to return to 100% Pre-Exam Lock.'
          : '100% focused on your exam + Bremen family life until examDate, then auto-graduates on examDate + 1!',
        false
      );
    },
    'dir42-apply-quick': function () {
      var inp = document.getElementById('dir42-req-in');
      if (inp) dirUi.draft = inp.value;
      submitTeacherDirectiveRequest(dirUi.draft, false);
    },
    'dir42-apply-research': function () {
      var inp = document.getElementById('dir42-req-in');
      if (inp) dirUi.draft = inp.value;
      submitTeacherDirectiveRequest(dirUi.draft, true);
    },
    'dir42-tog-chip': function (el) {
      var id = (el && el.getAttribute('data-id')) || '';
      ensureSeededDirectives().forEach(function (d) {
        if (d.id === id) { d.active = !d.active; d.updatedAt = Date.now(); }
      });
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
    },
    'dir42-del-chip': function (el) {
      var id = (el && el.getAttribute('data-id')) || '';
      ensureSeededDirectives().forEach(function (d) {
        if (d.id === id) { d.deleted = true; d.active = false; d.updatedAt = Date.now(); }
      });
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
    },
    'dir42-open-lane-settings': function () {
      TELC.state.lastPrimaryTab = TELC.state.activeTab || 'study';
      TELC.state.activeTab = 'settings';
      TELC.state.settingsSubTab = 'ai';
      TELC.saveState(false, true);
      TELC.renderMain();
      setTimeout(function () {
        var card = document.getElementById('sf-dedicated-teacher-api-card');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    },
    'oral42-ins-booster': function (el) {
      var ins = (el && el.getAttribute('data-ins')) || '';
      var ta = document.getElementById('oral-live-in') || document.querySelector('#study-stage textarea');
      if (!ta || !ins) return;
      var cur = String(ta.value || '');
      var sep = (!cur || /\s$/.test(cur) || /^[,.;!?]/.test(ins)) ? '' : ' ';
      ta.value = cur + sep + ins.replace(/^\s+/, '');
      ta.focus();
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    },
    'tl42-tog-key': function () {
      _showTeacherLaneKey = !_showTeacherLaneKey;
      TELC.renderMain();
    },
    'tl42-save-lane': function () {
      readTeacherLaneFormIntoVault();
      if (teacherVault.key && !teacherVault.enabled) {
        teacherVault.enabled = true;
        saveTeacherLaneVault();
      }
      TELC.renderMain();
      TELC.showToast('💾 Dedicated Teacher API Lane Saved', teacherVault.enabled && teacherVault.key ? 'AI Teacher & Examiner calls are now isolated on your Dedicated Key.' : 'Using primary Gemini key fallback.', false);
    },
    'tl42-test-lane': function () {
      readTeacherLaneFormIntoVault();
      if (!teacherVault.key) {
        TELC.showToast('Paste Dedicated Teacher Key First', 'Paste your 90-day trial AIza… Gemini key (with Generative Language API enabled) or OpenAI sk-… key into Box #2.', false);
        return;
      }
      teacherVault.enabled = true;
      saveTeacherLaneVault();
      TELC.callAI({
        taskId: 'tm-directive-test',
        preferDeep: true,
        expectJson: true,
        maxTokens: 300,
        system: 'Return ONLY JSON: {"ok":true,"msg":"1-sentence German greeting from the dedicated telc examiner"}',
        prompt: 'Verify Dedicated AI Teacher API Lane.'
      }, function (js, err) {
        TELC.renderMain();
        if (js && js.ok) {
          TELC.showToast('🟢 Dedicated Teacher Lane Connected!', (teacherVault.lastModel || 'Teacher Model') + ': ' + (js.msg || 'Ready!'), false);
        } else {
          TELC.showToast('Teacher Lane Notice', String(err || 'Check key & ensure Generative Language API is enabled in Google Cloud Console.'), false);
        }
      });
    },
    'tl42-reset-cost': function () {
      try { if (window.localStorage) window.localStorage.removeItem(TEACHER_COST_LS_KEY); } catch (e) {}
      costStats = loadCostTelemetry();
      TELC.renderMain();
      TELC.showToast('↺ Cost Meter Reset', 'Token & Euro estimator reset to €0.00 for this session.', false);
    }
  });

  TELC.TeacherDirectives = {
    isPreExamLockActive: isPreExamLockActive,
    getActiveList: function () { return ensureSeededDirectives().filter(function (d) { return d.active; }); },
    submitRequest: submitTeacherDirectiveRequest,
    renderCard: renderTeacherDirectivesCard
  };

  TELC.TeacherApiLane = {
    getVault: function () { return teacherVault; },
    getCostSummary: computeEuroCostSummary
  };

  function markFamilyReopened(bid, durMin, optDayId) {
    var dId = optDayId || getTodayIso();
    var cleanId = baseBlockId(bid);
    if (!cleanId) return;
    var gk = dId + '|' + cleanId;
    delete _autoClosedFamilyMap[gk];
    var waitMs = Math.max(10, Math.min(180, Number(durMin) || 20)) * 60000;
    _reopenedFamilyUntilMs[gk] = Date.now() + waitMs;
    setTimeout(runScheduleAutoCountdownTick, 40);
  }

  TELC.ScheduleAutoTimer = {
    isFamilyBlock: isFamilyScheduleBlock,
    tickNow: runScheduleAutoCountdownTick,
    markFamilyReopened: markFamilyReopened,
    getUnansweredDeadlineMs: function () { return _unansweredDeadlineMs; }
  };

  TELC.OralMaxScoreBoosters = {
    renderStrip: renderOralBoosterStripHtml
  };

  setTimeout(enhanceStudyDomV2436, 50);
})();

  /* __V2442_INSTANT_RESHUFFLE_SYNC__ */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (/^(?:move-block|v235-tog-shuffle|sched-resume-now|sched-catch-back|sched-reset-times|v221-late-shift|toggle-block)$/.test(act)) {
      setTimeout(function () {
        if (window.TELC && TELC.ScheduleAutoTimer && typeof TELC.ScheduleAutoTimer.tickNow === 'function') {
          TELC.ScheduleAutoTimer.tickNow();
        }
      }, 45);
    }
  }, false);
