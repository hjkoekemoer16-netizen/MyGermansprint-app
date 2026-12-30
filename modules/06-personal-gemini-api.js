(function () {
    'use strict';
    /* __V223_AUTO_ROUTER_CORE__ */
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    var CFG_STORAGE_KEY = 'telc_personal_ai_v1';
    /* __V231_MP1_DRIVE_VAULT__ */
    var SESSION_KEY_NAME = 'telc_personal_ai_session_key_v1';
    var SESSION_DRIVE_KEY = 'telc_personal_drive_session_key_v1';
    var DEFAULT_DRIVE_FOLDER = '1iyI2ewlRON9IG2GeH0IY12Ol-8miiW4e';
    function parseDriveFolderId(raw) {
      var s = String(raw || '').trim();
      if (!s) return '';
      var m = /\/folders\/([a-zA-Z0-9_-]{15,})/.exec(s) || /[?&]id=([a-zA-Z0-9_-]{15,})/.exec(s);
      if (m) return m[1];
      var d = /^([a-zA-Z0-9_-]{15,})$/.exec(s);
      return d ? d[1] : s;
    }
    var CAT_STORAGE_KEY = 'telc_gemini_catalog_v223';
    var DEFAULT_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro', 'gemini-2.0-flash'];

    function readJsonLS(k, fb) { try { var r = window.localStorage && window.localStorage.getItem(k); return r ? (JSON.parse(r) || fb) : fb; } catch (e) { return fb; } }
    function writeJsonLS(k, v) { try { if (window.localStorage) window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

    /* __V2251_GEMINI4_TURBO__ */
    /* __V2271_FAST_DRILLS_ROUTER__ */
    function scoreModelForTier(m, tier) {
      var low = m.id.toLowerCase();
      var isUnverifiedVer = /gemini-3\.[2-9]|gemini-[4-9]/.test(low);
      if (tier === 'TTS') {
        if (isUnverifiedVer) return 120;
        if (low === 'gemini-2.5-flash-preview-tts') return 990;
        if (/2\.5-flash.*tts/.test(low)) return 960;
        if (/flash.*tts/.test(low) && !/exp/.test(low)) return 920;
        if (/2\.5-pro.*tts/.test(low)) return 860;
        return (/flash/.test(low) ? 400 : 200) + (/2\.5|3\.[01]/.test(low) ? 50 : 0);
      }
      var isHelium = /helium/.test(low), isHydrogen = /hydrogen/.test(low), isNeon = /\bneon\b|-neon/.test(low), isCarbon = /\bcarbon\b|-carbon/.test(low);
      var is3Lite = !isUnverifiedVer && /3(?:\.[01])?-flash-lite/.test(low), isLite = !isUnverifiedVer && /flash-lite|-lite\b/.test(low);
      var is3Flash = !isUnverifiedVer && /gemini-3(?:\.[01])?-flash/.test(low) && !isLite, is25Flash = /gemini-2\.5-flash/.test(low) && !isLite, isPro = !isUnverifiedVer && /\bpro\b/.test(low);
      var stab = /exp|experimental/.test(low) ? -25 : /preview/.test(low) ? -4 : 10;
      if (tier === 'FAST') {
        if (is3Lite) return 975 + stab;
        if (is3Flash) return 960 + stab;
        if (is25Flash) return 945 + stab;
        if (isLite) return 935 + stab;
        if (isHelium) return 920 + stab;
        if (isHydrogen) return 830 + stab;
        return (isCarbon || isPro ? 400 : 600) + stab;
      }
      if (tier === 'BALANCED') {
        if (is3Flash) return 975 + stab;
        if (isHelium) return 955 + stab;
        if (is25Flash) return 940 + stab;
        if (is3Lite || isLite) return 920 + stab;
        if (isHydrogen) return 885 + stab;
        if (isNeon) return 850 + stab;
        return (isCarbon || isPro ? 730 : 620) + stab;
      }
      if (isNeon) return 970 + stab;
      if (isHelium) return 950 + stab;
      if (isCarbon) return 925 + stab;
      if (isHydrogen) return 900 + stab;
      if (isPro) return 880 + stab;
      return (is3Flash ? 855 : 700) + stab;
    }

    function buildCatalogFromApi(rawModels) {
      var textPool = [], ttsPool = [];
      (rawModels || []).forEach(function (m) {
        if (!m || !m.name || !/^models\/gemini-/i.test(m.name)) return;
        if (!Array.isArray(m.supportedGenerationMethods) || m.supportedGenerationMethods.indexOf('generateContent') === -1) return;
        var id = m.name.replace(/^models\//, '');
        var item = { id: id, outMax: Number(m.outputTokenLimit) || 32768 };
        if (/tts/i.test(id)) {
          if (!/gemini-3\.[2-9]|gemini-[4-9]|exp/i.test(id)) ttsPool.push(item);
        } else if (!/embedding|imagen|veo|aqa|attribution|bisheng|learnlm|audio|robotics|computer-use|cyber|argon|decision|nano-banana|image/i.test(id)) {
          textPool.push(item);
        }
      });
      var rank = function (pool, tier) { return pool.slice().sort(function (a, b) { return scoreModelForTier(b, tier) - scoreModelForTier(a, tier); }).map(function (x) { return x.id; }); };
      var pFast = rank(textPool, 'FAST'), pBal = rank(textPool, 'BALANCED'), pDeep = rank(textPool, 'DEEP'), pTts = rank(ttsPool, 'TTS');
      return {
        syncedAt: Date.now(), models: textPool, ttsModels: ttsPool,
        pools: { FAST: pFast, BALANCED: pBal, DEEP: pDeep, TTS: pTts },
        tiers: { FAST: pFast[0] || '', BALANCED: pBal[0] || pFast[0] || '', DEEP: pDeep[0] || pBal[0] || pFast[0] || '', TTS: pTts[0] || 'gemini-2.5-flash-preview-tts' }
      };
    }

    function loadPersonalAiConfig() {
      var saved = readJsonLS(CFG_STORAGE_KEY, {}), sessionKey = '';
      var sessionDriveKey = '';
      try { if (window.sessionStorage) { sessionKey = window.sessionStorage.getItem(SESSION_KEY_NAME) || ''; sessionDriveKey = window.sessionStorage.getItem(SESSION_DRIVE_KEY) || ''; } } catch (e) {}
      var firstV223 = !saved.autoRouterV223;
      var cfg = {
        key: saved.storageMode === 'session' ? sessionKey : (saved.key || ''),
        storageMode: saved.storageMode === 'session' ? 'session' : 'local',
        autoMode: firstV223 ? true : (typeof saved.autoMode === 'boolean' ? saved.autoMode : true),
        faithAiDepth: saved.faithAiDepth === 'deep' ? 'deep' : 'fast',
        famAutoAi: Boolean(saved.famAutoAi),
        driveFolderId: typeof saved.driveFolderId === 'string' ? parseDriveFolderId(saved.driveFolderId) : DEFAULT_DRIVE_FOLDER,
        driveApiKey: saved.storageMode === 'session' ? sessionDriveKey : (saved.driveApiKey || ''),
        driveUseGeminiKey: typeof saved.driveUseGeminiKey === 'boolean' ? saved.driveUseGeminiKey : true,
        driveStatusMsg: '',
        model: saved.model || TELC.state.geminiModel || 'gemini-2.5-flash',
        customModel: firstV223 ? '' : (saved.customModel || ''),
        fastMode: typeof saved.fastMode === 'boolean' ? saved.fastMode : true,
        availableModels: Array.isArray(saved.availableModels) && saved.availableModels.length ? saved.availableModels : DEFAULT_MODELS.slice(),
        bannerDismissed: false, calls: 0, lastMs: 0, lastModel: '', lastTier: '', lastPillar: '', lastTask: '', lastStatus: 'idle', lastError: '', testMessage: ''
      };
      if (!cfg.key && TELC.state.geminiKey && String(TELC.state.geminiKey).trim()) { cfg.key = String(TELC.state.geminiKey).trim(); TELC.state.geminiKey = ''; TELC.saveState(true, true); }
      if (firstV223) setTimeout(function () { persistPersonalAiConfig(cfg); }, 0);
      return cfg;
    }

    var catalog = readJsonLS(CAT_STORAGE_KEY, null) || buildCatalogFromApi((readJsonLS(CFG_STORAGE_KEY, {}).availableModels || DEFAULT_MODELS).map(function (id) { return { name: 'models/' + id, supportedGenerationMethods: ['generateContent'], outputTokenLimit: 16384 }; }));
    if (!readJsonLS(CAT_STORAGE_KEY, null)) catalog.syncedAt = 0;

    function persistPersonalAiConfig(cfg) {
      writeJsonLS(CFG_STORAGE_KEY, {
        key: cfg.storageMode === 'local' ? (cfg.key || '') : '',
        driveApiKey: cfg.storageMode === 'local' ? (cfg.driveApiKey || '') : '',
        driveFolderId: parseDriveFolderId(cfg.driveFolderId || ''),
        driveUseGeminiKey: cfg.driveUseGeminiKey !== false,
        storageMode: cfg.storageMode, autoMode: !!cfg.autoMode, autoRouterV223: true,
        faithAiDepth: cfg.faithAiDepth || 'fast', famAutoAi: Boolean(cfg.famAutoAi),
        model: cfg.model || 'gemini-2.5-flash', customModel: cfg.customModel || '',
        fastMode: !!cfg.fastMode, availableModels: cfg.availableModels || DEFAULT_MODELS.slice()
      });
      try {
        if (window.sessionStorage) {
          if (cfg.storageMode === 'session' && cfg.key) window.sessionStorage.setItem(SESSION_KEY_NAME, cfg.key); else window.sessionStorage.removeItem(SESSION_KEY_NAME);
          if (cfg.storageMode === 'session' && cfg.driveApiKey) window.sessionStorage.setItem(SESSION_DRIVE_KEY, cfg.driveApiKey); else window.sessionStorage.removeItem(SESSION_DRIVE_KEY);
        }
      } catch (e) {}
      if (TELC.state.geminiKey) { TELC.state.geminiKey = ''; TELC.saveState(true, true); }
    }

    function resolveActiveModel(cfg) {
      var c = cfg || TELC.aiCfg;
      if (c && c.autoMode) return (catalog.tiers && catalog.tiers.BALANCED) || c.model || 'gemini-2.5-flash';
      var custom = String((c && c.customModel) || '').trim().replace(/^models\//, '');
      return custom || (c && c.model) || 'gemini-2.5-flash';
    }

    TELC.aiCfg = loadPersonalAiConfig();
    TELC.getAiCatalog = function () { return catalog; };
    TELC.hasPersonalKey = function () { return Boolean(TELC.aiCfg && String(TELC.aiCfg.key || '').trim()); };
    TELC.parseDriveFolderId = parseDriveFolderId;
    TELC.savePersonalAiCfg = function () { persistPersonalAiConfig(TELC.aiCfg); };
    TELC.getDriveAuth = function () {
      var c = TELC.aiCfg || {};
      var fid = parseDriveFolderId(c.driveFolderId || '');
      var dedicated = String(c.driveApiKey || '').trim();
      var effKey = dedicated || (c.driveUseGeminiKey !== false ? String(c.key || '').trim() : '');
      return { folderId: fid, apiKey: effKey, hasDedicatedKey: Boolean(dedicated) };
    };

    TELC.classifyAiTask = function (opts) {
      var tid = String((opts && opts.taskId) || 'ai'), pr = String((opts && opts.prompt) || ''), pLen = pr.length, wc = pr ? pr.split(/\s+/).length : 0, fDeep = (TELC.aiCfg.faithAiDepth === 'deep');
      if (tid === 'ai-ping') return { pillar: 'Settings', tier: 'FAST', minThink: true, label: 'API Ping' };
      if (tid === 'v22-adapt') return { pillar: 'Daily Command', tier: ((TELC.state.correctionsLog || []).filter(function (c) { return c && !c.mastered; }).length > 10) ? 'DEEP' : 'BALANCED', label: 'Life & Sprint Pacing' };
      if (tid === 'faith-fam-ai') return { pillar: 'Faith', tier: 'FAST', minThink: true, label: '20:00 Family Table Q' };
      if (tid === 'v22-wall-ai') return { pillar: 'Faith', tier: (fDeep || pLen > 360) ? 'BALANCED' : 'FAST', minThink: !fDeep, label: 'Prayer Wall Reflection' };
      if (tid === 'faith-qa') {
        var qIdx = pr.indexOf('Question:'), qTxt = qIdx !== -1 ? pr.slice(qIdx + 9).trim() : pr;
        var isChip = /^(What is the historical|Which .* cross-references|How can I live this out|How does today's passage)/i.test(qTxt);
        var deepQ = qTxt.length > 260 || (qTxt.match(/\?/g) || []).length >= 2;
        var medQ = !isChip && (qTxt.length > 110 || /\b(why|how|compare|reconcile|context|cross-ref|theolog|marriage|wife|boys|father)\b/i.test(qTxt));
        return { pillar: 'Faith', tier: fDeep ? (deepQ ? 'DEEP' : 'BALANCED') : (deepQ ? 'DEEP' : medQ ? 'BALANCED' : 'FAST'), minThink: !fDeep && !deepQ, label: 'Bible Study Q&A' };
      }
      if (tid === 'ex-ai') return { pillar: 'Exercise', tier: pLen > 220 ? 'BALANCED' : 'FAST', minThink: true, label: 'Dad Workout Coach' };
      if (tid === 'fam-daily-plan') return { pillar: 'Family', tier: 'BALANCED', minThink: true, label: '4-Person Daily Plan' };
      if (/^fam-mem-/.test(tid)) return { pillar: 'Family', tier: 'FAST', minThink: true, label: 'Member Activity' };
      if (tid === 'fam-ai') return { pillar: 'Family', tier: (opts.useSearch || pLen > 340 || /60m\+/.test(pr)) ? 'BALANCED' : 'FAST', minThink: !opts.useSearch, label: 'Combined Family Activity' };
      if (/^(me-gen-exam|me-ai-examiner|tm-diag-ai|tm-vault-ai)$/.test(tid)) return { pillar: 'German Study', tier: 'DEEP', label: tid };
      /* __V229_MP1_ORAL_BANK__ */
      /* __V232_MP1_SPEAKING_ROUTER__ */
      if (tid === 'spk-cap-diarize') return { pillar: 'German Study', tier: 'BALANCED', minThink: true, label: 'Multimodal Speech Diarizer' };
      if (/^(spk-acad-turn|spk-acad-check)$/.test(tid)) return { pillar: 'German Study', tier: 'FAST', minThink: true, label: 'Speaking Academy Coach' };
      if (/^(spk-acad-gen|spk-acad-solo)$/.test(tid)) return { pillar: 'German Study', tier: 'BALANCED', minThink: true, label: 'Speaking Lesson Architect' };
      /* __V233_MP1_GOAL_LEXICON_PREWARM__ */
      /* __V234_MP3_GEISTESBLITZ_VAULT__ */
      if (/^(gb-anki-ai|gb-teach-explain|gb-teach-cloze|gb-teach-speak)$/.test(tid)) return { pillar: 'German Study', tier: tid === 'gb-teach-speak' ? 'BALANCED' : 'FAST', minThink: true, label: 'Geistesblitz Spark Architect' };
      /* __V236_MP1_BIBLE_PLANS_BIBLEPROJECT__ */
      if (tid === 'bp-norm-ai' || tid === 'bp-gen-ai') return { pillar: 'Faith & Devotional', tier: 'BALANCED', minThink: true, label: 'Bible Plan Architect & Normalizer' };
      if (tid === 'soap-q-ai') return { pillar: 'Faith & Devotional', tier: 'FAST', minThink: true, label: 'Slot-Aware S.O.A.P. Reflection Coach' };
      if (tid === 'fam-cand-ai') return { pillar: 'Family & Boys', tier: 'FAST', minThink: true, label: 'Time-Aware Family Activity Coach' };
      if (tid === 'hoth-gen-ai') return { pillar: 'Family & Boys', tier: 'FAST', minThink: true, label: 'Habits of the Household Pastor' };
      if (tid === 'trip-bremen-ai' || tid === 'trip-plan-ai') return { pillar: 'Family & Boys', tier: 'BALANCED', minThink: false, label: 'Bremen Trips & Budget Explorer' };
      /* __V237_MP2_FAMILY_ENROLLMENT_BIRTHDAYS__ */
      if (tid === 'bday-prep-ai') return { pillar: 'Family & Boys', tier: 'FAST', minThink: true, label: 'Birthday Gift & Celebration AI' };
      /* __V241_MP1_STT_AI_TASKS__ */
      if (tid === 'stt-punct-ai' || tid === 'stt-transcribe-ai') return { pillar: 'Voice Input', tier: 'FAST', minThink: true, label: 'Universal Voice Dictation' };
      if (tid === 'voc-pron-ai') return { pillar: 'German Study', tier: 'FAST', minThink: true, label: 'Pronunciation & Accent Coach' };
      if (/^(voc-anki-ai|sb-lesson-ai)$/.test(tid)) return { pillar: 'German Study', tier: 'BALANCED', minThink: true, label: 'AI Teacher Lexicon & Signal Architect' };
      if (/^(oral-turn-ai|oral-onboard-ai|oral-hint-ai)$/.test(tid)) return { pillar: 'German Study', tier: 'FAST', minThink: true, label: 'Live Partner Turn' };
      if (/^(gdrive-digest-ai|gdrive-teach-ai)$/.test(tid)) return { pillar: 'German Study', tier: 'BALANCED', minThink: true, label: 'Drive Visual Teacher' };
      if (/^(oral-phase3-ai|oral-rm-ai)$/.test(tid)) return { pillar: 'German Study', tier: wc > 480 ? 'DEEP' : 'BALANCED', label: 'Oral Phase-3 Examiner' };
      if (/^(oral|me-langua-eval)$/.test(tid)) return { pillar: 'German Study', tier: wc > 450 ? 'DEEP' : 'BALANCED', label: tid };
      if (tid === 'brief') return { pillar: 'German Study', tier: wc > 260 ? 'DEEP' : 'BALANCED', label: tid };
      /* Fast MINIMAL-thinking JSON Drill Generators (~2-4s instead of 60s!) */
      /* __V228_MP1_CORE__ */
      if (/^(gram-ai|voc-ai12|sb-arch-ai|vgm-ai|tm-shape-ai|brief-ai|oral-ai|card-ai|tm-holistic-ai|tm-debrief-ai)$/.test(tid) || /^verb-ai-/.test(tid)) {
        return { pillar: 'German Study', tier: 'FAST', minThink: true, label: 'AI Drill Generator (' + tid + ')' };
      }
      if (/^card-/.test(tid) || /^(sb-mat-g|sb-rep-g|verb-jrn)$/.test(tid)) return { pillar: 'German Study', tier: 'BALANCED', label: tid };
      if (tid === 'tm-tutor-ai') return { pillar: 'German Study', tier: pLen > 190 ? 'BALANCED' : 'FAST', minThink: pLen <= 190, label: 'DaF Unit Tutor' };
      if (/^de-/.test(tid)) return { pillar: 'German Study', tier: (opts.hasFreeText || (pr.match(/^\d+\.\s*\[/gm) || []).length > 12) ? 'BALANCED' : 'FAST', minThink: !opts.hasFreeText, label: 'Drill Grader' };
      if (/^(sbq-|cloze-)/.test(tid)) return { pillar: 'German Study', tier: 'FAST', minThink: true, label: tid };
      return { pillar: 'German Study', tier: (opts && opts.expectJson) ? 'BALANCED' : 'FAST', minThink: true, label: tid };
    };

    TELC.syncGeminiCatalog = function (force, onDone) {
      if (!TELC.hasPersonalKey()) { if (onDone) onDone(catalog, 'NO_KEY'); return; }
      if (!force && catalog.syncedAt && (Date.now() - catalog.syncedAt < 86400000) && catalog.models && catalog.models.length) { if (onDone) onDone(catalog, null); return; }
      fetch('https://generativelanguage.googleapis.com/v1beta/models', { method: 'GET', headers: { 'x-goog-api-key': String(TELC.aiCfg.key || '').trim() } })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, status: r.status, data: d }; }); })
        .then(function (res) {
          if (!res.ok || !res.data || !Array.isArray(res.data.models)) { if (onDone) onDone(catalog, (res.data && res.data.error && res.data.error.message) || ('HTTP ' + res.status)); return; }
          var nextCat = buildCatalogFromApi(res.data.models);
          if (nextCat.models.length) {
            nextCat.ver = 2433; catalog = nextCat; writeJsonLS(CAT_STORAGE_KEY, catalog);
            var ids = nextCat.pools.BALANCED.slice();
            TELC.aiCfg.availableModels = ids;
            if (ids.indexOf(TELC.aiCfg.model) === -1) TELC.aiCfg.model = nextCat.tiers.BALANCED || ids[0];
            persistPersonalAiConfig(TELC.aiCfg);
          }
          if (onDone) onDone(catalog, null);
        }).catch(function (e) { if (onDone) onDone(catalog, (e && e.message) || 'Network error'); });
    };

    function formatApiError(status, rawMsg, model) {
      var msg = String(rawMsg || 'Request failed.');
      if (status === 400 && /API_KEY_INVALID|key not valid/i.test(msg)) return 'Invalid personal Gemini key (HTTP 400). Double-check your Google AI Studio key.';
      if (status === 401 || status === 403) return 'Access denied (HTTP ' + status + '). Check Generative Language API permissions on your key.';
      if (status === 404) return 'Model "' + model + '" is retired/unavailable (HTTP 404). Auto-Router is refreshing your live models.';
      if (status === 429) return 'Rate limit reached on "' + model + '" (HTTP 429).';
      return (status ? 'HTTP ' + status + ': ' : '') + msg;
    }

    function parseModelJson(rawText) {
      var cleaned = String(rawText || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      try { return JSON.parse(cleaned); } catch (e1) {
        var oS = cleaned.indexOf('{'), oE = cleaned.lastIndexOf('}'), aS = cleaned.indexOf('[') , aE = cleaned.lastIndexOf(']');
        var sl = (aS !== -1 && (oS === -1 || aS < oS) && aE > aS) ? cleaned.slice(aS, aE + 1) : (oS !== -1 && oE > oS ? cleaned.slice(oS, oE + 1) : '');
        if (sl) return JSON.parse(sl);
        throw e1;
      }
    }

    var modelCooldowns = {};
    function modelFamilyKey(id) {
      var low = String(id || '').toLowerCase();
      if (/neon/.test(low)) return 'g4-neon'; if (/carbon/.test(low)) return 'g4-carbon';
      if (/hydrogen/.test(low)) return 'g4-hydrogen'; if (/helium/.test(low)) return 'g4-helium';
      var m = /^(gemini-\d+(?:\.\d+)?-(?:flash-lite|flash|pro))/.exec(low);
      return m ? m[1] : low.replace(/-(?:preview|latest|exp).*$/, '');
    }

    function candidateChainForTier(tier) {
      var cfg = TELC.aiCfg, p = catalog.pools || {}, now = Date.now();
      var raw = !cfg.autoMode ? [resolveActiveModel(cfg)].concat(p.BALANCED || [], p.FAST || [])
        : (tier === 'DEEP' ? [].concat(p.DEEP || [], p.BALANCED || [], p.FAST || [])
          : tier === 'BALANCED' ? [].concat(p.BALANCED || [], p.FAST || [], p.DEEP || [])
          : [].concat(p.FAST || [], p.BALANCED || []));
      raw = raw.concat(['gemini-2.5-flash', 'gemini-2.5-flash-lite']);
      var seenId = {}, seenFam = {}, pri = [], sec = [], cool = [];
      raw.forEach(function (id) {
        if (!id || seenId[id]) return; seenId[id] = 1;
        if ((modelCooldowns[id] || 0) > now) { cool.push(id); return; }
        var fk = modelFamilyKey(id);
        if (!seenFam[fk]) { seenFam[fk] = 1; pri.push(id); } else sec.push(id);
      });
      var out = pri.concat(sec, cool).slice(0, 7);
      return out.length ? out : [resolveActiveModel(cfg)];
    }

    function buildFastThinkingCfg(modelId, route, cfg, fbMode) {
      if (fbMode >= 2) return null;
      var low = String(modelId || '').toLowerCase(), tier = route.tier;
      if (/^gemini-2\.0|^gemini-1\./i.test(low)) return null;
      if (/^gemini-2\.5/i.test(low)) {
        if (/pro/i.test(low)) return { thinkingBudget: tier === 'DEEP' ? 2048 : 256 };
        return { thinkingBudget: (cfg.autoMode ? tier !== 'DEEP' : !!cfg.fastMode) ? 0 : 512 };
      }
      var supportsMinimal = /helium|gemini-3/i.test(low) && !/pro/i.test(low);
      var wantLow = cfg.autoMode ? (tier !== 'DEEP') : !!cfg.fastMode;
      var lvl = !wantLow ? 'MEDIUM' : ((tier === 'FAST' || route.minThink) ? ((supportsMinimal && fbMode === 0) ? 'MINIMAL' : 'LOW') : 'LOW');
      return { thinkingLevel: lvl, includeThoughts: false };
    }

    TELC.callAI = function (opts, onDone) {
      var cfg = TELC.aiCfg, key = String(cfg.key || '').trim();
      if (!key) { onDone(null, 'NO_KEY'); return; }
      var tid = opts.taskId || 'ai', route = TELC.classifyAiTask(opts);
      TELC.aiTasks[tid] = true; if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      var finishCall = function (payload, errMsg) {
        delete TELC.aiTasks[tid];
        try { onDone(payload, errMsg); } finally { if (TELC.renderCurrentScope) TELC.renderCurrentScope(); }
      };
      var goalCtx = (route.pillar === 'German Study' && TELC.GoalEngine && !/^(ai-ping|oral-turn-ai)$/.test(tid)) ? ('\n' + TELC.GoalEngine.getProfile().promptDirective) : '';
      var orbitCtx = (route.pillar === 'German Study' && TELC.LexiconBus && /^(gram-ai|verb-ai-|sb-arch-ai|cloze-ai|brief-ai|oral-ai|sb-lesson-ai|spk-acad-gen|tm-holistic-ai|tm-shape-ai)/.test(tid)) ? TELC.LexiconBus.getOrbitPromptContext() : '';
      var sysText = String(opts.system || '') + goalCtx + orbitCtx + (TELC.state.aiCoachNote ? '\nLearner Preference: ' + TELC.state.aiCoachNote : '');
      var t0 = performance.now(), refreshed404 = false, chain = candidateChainForTier(route.tier);
      var hasMedia = Boolean(Array.isArray(opts.mediaParts) && opts.mediaParts.length);
      var timeoutMs = hasMedia ? 65000 : (route.tier === 'DEEP' ? 42000 : (route.tier === 'BALANCED' ? 14000 : 9500));

      function runOnModel(idx, fbStep, noSearch) {
        var modelId = chain[idx] || chain[0];
        var useGrounding = Boolean(opts.useSearch && !opts.expectJson && !noSearch);
        var meta = (catalog.models || []).filter(function (m) { return m.id === modelId; })[0] || { outMax: 32768 };
        var cap = Math.min(Number(meta.outMax) || 32768, 65536);
        var floor = tid === 'ai-ping' ? 1024 : route.tier === 'DEEP' ? (tid === 'me-gen-exam' ? 32768 : (opts.expectJson ? 24576 : 8192)) : route.tier === 'BALANCED' ? (opts.expectJson ? 12288 : 4096) : (opts.expectJson ? 8192 : 2048);
        var genCfg = { temperature: typeof opts.temp === 'number' ? opts.temp : 0.35, maxOutputTokens: Math.min(cap, Math.max(Number(opts.maxTokens) || 1600, floor)) };
        if (opts.expectJson) genCfg.responseMimeType = 'application/json';
        var tCfg = buildFastThinkingCfg(modelId, route, cfg, fbStep || 0);
        if (tCfg) genCfg.thinkingConfig = tCfg;

        var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs) : null;

        fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelId) + ':generateContent', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          signal: ctrl ? ctrl.signal : undefined,
          body: JSON.stringify(Object.assign({ systemInstruction: { parts: [{ text: sysText }] }, contents: [{ role: 'user', parts: (Array.isArray(opts.mediaParts) && opts.mediaParts.length ? opts.mediaParts.concat([{ text: String(opts.prompt || '') }]) : [{ text: String(opts.prompt || '') }]) }], generationConfig: genCfg }, useGrounding ? { tools: [{ google_search: {} }] } : {}))
        }).then(function (r) { if (timer) clearTimeout(timer); return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; }); })
        .then(function (res) {
          var rawErr = (res.data && res.data.error && res.data.error.message) || '';
          if (res.status === 400 && useGrounding && /tool|search|ground|unsupported|invalid|not supported/i.test(rawErr)) { runOnModel(idx, fbStep || 0, true); return; }
          if (res.status === 400 && (fbStep || 0) < 2 && genCfg.thinkingConfig && /thinking|level|budget|unknown|invalid/i.test(rawErr)) {
            runOnModel(idx, (genCfg.thinkingConfig.thinkingLevel === 'MINIMAL' && (fbStep || 0) === 0) ? 1 : 2, noSearch); return;
          }
          if (res.status === 404 && !refreshed404) {
            refreshed404 = true; modelCooldowns[modelId] = Date.now() + 300000;
            TELC.syncGeminiCatalog(true, function () { chain = candidateChainForTier(route.tier); runOnModel(0, 0, noSearch); }); return;
          }
          if (res.status === 429 || res.status === 503 || res.status === 404) {
            modelCooldowns[modelId] = Date.now() + 80000;
            if (idx + 1 < chain.length) {
              if (TELC.AiStatus) TELC.AiStatus.step(tid, '✨ Thinking…');
              setTimeout(function () { runOnModel(idx + 1, 0, noSearch); }, 300); return;
            }
          }
          cfg.lastMs = Math.round(performance.now() - t0); cfg.lastModel = modelId;
          cfg.lastTier = (cfg.autoMode ? route.tier : 'PINNED') + (tCfg && tCfg.thinkingLevel ? ':' + tCfg.thinkingLevel : '');
          cfg.lastPillar = route.pillar; cfg.lastTask = route.label;
          var cand = res.data && res.data.candidates && res.data.candidates[0], parts = cand && cand.content && cand.content.parts;
          if (!res.ok || !Array.isArray(parts)) { cfg.lastStatus = 'error'; cfg.lastError = formatApiError(res.status, rawErr || (cand && cand.finishReason) || 'Unexpected response', modelId); finishCall(null, cfg.lastError); return; }
          var vis = parts.filter(function (p) { return !p.thought && typeof p.text === 'string'; });
          var txt = (vis.length ? vis : parts).map(function (p) { return p.text || ''; }).join('\n').trim();
          if (opts.expectJson) {
            try { var parsed = parseModelJson(txt); cfg.calls++; cfg.lastStatus = 'ok'; cfg.lastError = ''; finishCall(parsed, null); }
            catch (pe) { cfg.lastStatus = 'error'; cfg.lastError = 'Could not parse structured AI JSON: ' + pe.message; finishCall(null, cfg.lastError); }
          } else { cfg.calls++; cfg.lastStatus = 'ok'; cfg.lastError = ''; finishCall(txt, null); }
        }).catch(function (ne) {
          if (timer) clearTimeout(timer);
          var aborted = ne && (ne.name === 'AbortError' || /abort/i.test(ne.message || ''));
          if (aborted && idx + 1 < chain.length) {
            modelCooldowns[modelId] = Date.now() + 90000;
            if (TELC.AiStatus) TELC.AiStatus.step(tid, '✨ Thinking…');
            runOnModel(idx + 1, 0, noSearch); return;
          }
          cfg.lastMs = Math.round(performance.now() - t0); cfg.lastModel = modelId; cfg.lastStatus = 'error';
          cfg.lastError = aborted ? ('Timed out after ' + Math.round(timeoutMs/1000) + 's') : ('Network error: ' + ((ne && ne.message) || 'Check connection'));
          finishCall(null, cfg.lastError);
        });
      }
      var catStale = !catalog.syncedAt || catalog.ver !== 2433;
      if (cfg.autoMode && catStale) {
        TELC.syncGeminiCatalog(true, function () { catalog.ver = 2433; writeJsonLS(CAT_STORAGE_KEY, catalog); chain = candidateChainForTier(route.tier); runOnModel(0, 0, false); });
      } else runOnModel(0, 0, false);
    };

    TELC.callGeminiTTS = function (body, onDone) {
      var key = String((TELC.aiCfg && TELC.aiCfg.key) || '').trim();
      if (!key) { onDone(null, 'NO_KEY'); return; }
      var hMap = (TELC.AiRouterHealth && TELC.AiRouterHealth.getMap) ? TELC.AiRouterHealth.getMap() : {};
      var now = Date.now();
      var rawPool = ['gemini-2.5-flash-preview-tts'].concat((catalog.pools && catalog.pools.TTS) || []);
      var seen = {}, candidates = [];
      rawPool.forEach(function (id) {
        if (!id || seen[id] || /gemini-3\.[2-9]|gemini-[4-9]|pro-preview-tts|exp/i.test(id)) return;
        seen[id] = 1;
        var hr = hMap[id];
        if (hr && hr.cooldownUntil && hr.cooldownUntil > now) return;
        candidates.push(id);
      });
      /* Instant <1ms skip when Gemini Preview TTS 10/day Free-Tier quota is in cooldown! */
      if (!candidates.length) {
        onDone(null, 'GEMINI_TTS_COOLDOWN');
        return;
      }
      var cleanBody = {};
      Object.keys(body || {}).forEach(function (k) {
        if (k.charAt(0) !== '_') cleanBody[k] = body[k];
      });
      if (Array.isArray(cleanBody.contents)) {
        cleanBody.contents = cleanBody.contents.map(function (c) {
          return (c && !c.role) ? Object.assign({ role: 'user' }, c) : c;
        });
      }
      var mId = candidates[0];
      var t0 = performance.now();
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 7500) : null;
      fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(mId) + ':generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify(cleanBody)
      })
        .then(function (r) {
          if (timer) clearTimeout(timer);
          return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
        })
        .then(function (res) {
          var parts = res.data && res.data.candidates && res.data.candidates[0] && res.data.candidates[0].content && res.data.candidates[0].content.parts;
          var hasAudio = Array.isArray(parts) && parts.some(function (p) { return p && p.inlineData && p.inlineData.data; });
          if (res.ok && hasAudio) {
            TELC.aiCfg.lastMs = Math.round(performance.now() - t0);
            TELC.aiCfg.lastModel = mId;
            TELC.aiCfg.lastTier = 'TTS';
            onDone(res.data, null);
            return;
          }
          onDone(null, (res.data && res.data.error && res.data.error.message) || ('HTTP ' + res.status));
        })
        .catch(function (e) {
          if (timer) clearTimeout(timer);
          onDone(null, (e && e.name === 'AbortError') ? 'TTS_TIMEOUT_7S' : ((e && e.message) || 'TTS network error'));
        });
    };

    var _baseRenderGradeBox = TELC.renderGradeBox;
    TELC.renderGradeBox = function (res, captured) {
      var html = _baseRenderGradeBox(res, captured);
      return (res && res._aiMeta) ? html.replace('✨ Gemini AI Graded', '✨ Gemini AI &bull; ' + esc(res._aiMeta)) : html;
    };

    TELC.gradeDrill = function (opts, onHtmlDone) {
      var detMissed = Array.isArray(opts.localItems) ? opts.localItems.filter(function (x) { return !x.ok; }) : null;
      var detScore = Array.isArray(opts.localItems) && opts.localItems.length ? Math.round(((opts.localItems.length - detMissed.length) / opts.localItems.length) * 100) : null;
      function offlineBuild(apiErr) {
        if (detMissed !== null) return { score: detScore, band: detScore >= 85 ? 'B1 Lock / B2 Ready' : detScore >= 65 ? 'Solid B1 Track' : 'A2 Repair Focus', offline: true, summary: detMissed.length === 0 ? 'Spotless accuracy across every item!' : 'Scored ' + (opts.localItems.length - detMissed.length) + '/' + opts.localItems.length + '. Logged ' + detMissed.length + ' item(s) to Corrections Vault.', corrections: detMissed };
        var txt = String(opts.userInput || '').trim(), corrs = [];
        /* Parse Langua "Falsch -> Richtig (Regel)" or "❌ ... -> ✅ ..." lines if present */
        txt.split(/\n+/).forEach(function (ln) {
          var pm = /^[\s\-*•\d.)❌]*["„“]?([^"“”\n→\-]{4,95}?)["“”]?\s*(?:->|→)\s*[✅\s]*["„“]?([^"“”\n(]{4,110}?)["“”]?(?:\s*\(([^)]+)\))?\s*$/.exec(ln);
          if (pm && !/^(falsch|wrong|error)/i.test(pm[1].trim())) {
            var bad = pm[1].trim(), good = pm[2].trim(), rule = (pm[3] || 'Extracted from Langua speaking feedback.').trim();
            corrs.push({ category: 'Word Order', original: bad, correctedTagged: '{y:' + good + '}', correctedPlain: good, quizPrompt: 'Korrigiere aus deinem Gespräch: „' + bad + '“ → ___', quizAnswer: good, explanation: rule });
          }
        });
        var m1 = !corrs.length && txt.match(/\b(weil|obwohl|dass|wenn|falls)\s+(ich|du|er|sie|wir|mein\s+\w+|unser\s+\w+)\s+(habe|bin|ist|hat|sind|kann|muss|möchte|will)\s+([^,.!?]+)/i);
        if (m1) corrs.push({ category: 'Word Order', original: m1[0], correctedTagged: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' {y:' + m1[3] + '}', correctedPlain: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' ' + m1[3], quizPrompt: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' ___', quizAnswer: m1[3], explanation: '"' + m1[1] + '" kicks the conjugated verb "' + m1[3] + '" to the end.' });
        /* Parse Langua rubric fractions (e.g. 18/25, 52/75) if present */
        var scSum = 0, mxSum = 0, reSc = /(\d+(?:[.,]\d+)?)\s*\/\s*(18\.75|25|75|100|15|30)\b/g, sm;
        while ((sm = reSc.exec(txt)) !== null) {
          var v = parseFloat(sm[1].replace(',', '.')), mx = parseFloat(sm[2]);
          if (mx === 75 || mx === 100) { scSum = v; mxSum = mx; break; }
          scSum += v; mxSum += mx;
        }
        var sc = mxSum > 0 ? Math.round((scSum / mxSum) * 100) : Math.max(58, Math.min(96, 86 - corrs.length * 8 + (/\b(weil|obwohl|trotzdem|deshalb|sodass|falls|damit|bescheid|verfügung)\b/i.test(txt) ? 6 : 0)));
        var msg = apiErr
          ? ('Gemini servers were temporarily overloaded (' + apiErr + ') — parsed locally' + (mxSum > 0 ? ' from your Langua rubric (' + scSum + '/' + mxSum + ')' : '') + '. Tap Grade again in a moment for deep AI upgrades.')
          : 'Offline Rule Grader active. Connect your personal Gemini API key in ⚙️ Settings for live AI grading.';
        return { score: sc, band: sc >= 80 ? 'B1 Lock + B2 Signals' : sc >= 60 ? 'B1 Pass Zone (≥60%)' : 'Below 60% Hurdle — Repair Focus', offline: true, summary: msg, corrections: corrs };
      }
      if (!TELC.hasPersonalKey()) { var off = offlineBuild(''), capO = TELC.logCorrections(opts.source, off.corrections); if (TELC.StudyTelemetry) TELC.StudyTelemetry.recordGrade(opts, off, capO); onHtmlDone(TELC.renderGradeBox(off, capO), off, capO); return; }
      var sys = 'You are a strict, encouraging telc Deutsch A2-B1 / B2 examiner. If the submission includes a Langua evaluation/transcript, honor its rubric findings and extract every spoken learner error (including any Falsch -> Richtig pairs) into structured Vault corrections. Return ONLY valid JSON: {"score":number,"band":"A2 | B1 Lock | B2 Stretch","summary":"concise coaching summary","modelUpgradeTagged":"upgraded B1+/B2 German using {m:der N} {f:die N} {n:das N} {p:die Pl} and {y:...}/{ym:...}/{yf:...}/{yn:...}/{yp:...} changed-form tags","corrections":[{"category":"Cases | Articles | Conjugation | Gender & Plural | Word Order | Prepositions | Vocabulary","original":"exact error","correctedTagged":"5-color tagged fix","correctedPlain":"plain fix","quizPrompt":"German sentence with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}]}.';
      TELC.callAI({ taskId: opts.taskId || 'grade', hasFreeText: !!opts.hasFreeText, expectJson: true, system: sys, prompt: 'Source: ' + opts.source + '\nContext: ' + (opts.taskContext || '') + '\nSubmission:\n' + opts.userInput, maxTokens: 8192 }, function (json, err) {
        if (!json || typeof json !== 'object') { if (err) TELC.showToast('AI Grader Fallback', err, false); var fb = offlineBuild(err || 'Busy'), capF = TELC.logCorrections(opts.source, fb.corrections); if (TELC.StudyTelemetry) TELC.StudyTelemetry.recordGrade(opts, fb, capF); onHtmlDone(TELC.renderGradeBox(fb, capF), fb, capF); return; }
        if (detScore !== null && !opts.hasFreeText) json.score = detScore;
        json._aiMeta = TELC.aiCfg.lastModel + ' • ' + (TELC.aiCfg.lastMs / 1000).toFixed(1) + 's';
        var cap = TELC.logCorrections(opts.source, (detMissed || []).concat(Array.isArray(json.corrections) ? json.corrections : []));
        if (TELC.StudyTelemetry) TELC.StudyTelemetry.recordGrade(opts, json, cap); onHtmlDone(TELC.renderGradeBox(json, cap), json, cap);
      });
    };

    setTimeout(function () { if (TELC.hasPersonalKey()) TELC.syncGeminiCatalog(false); }, 1500);

    /* 5. Quick-Connect Banner on Command/Study & Upgraded AI Settings Sub-Section */
    /* __V223_AI_SETTINGS_UI__ */
    var showPersonalKeyPlain = false, showDriveKeyPlain = false;
    function fmtSyncAge(ts) {
      if (!ts) return 'Not scanned yet';
      var m = Math.max(0, Math.round((Date.now() - ts) / 60000));
      return m < 1 ? 'Just now' : m < 60 ? (m + 'm ago') : (Math.round(m / 60) + 'h ago');
    }
    function renderQuickConnectBar() {
      if (TELC.hasPersonalKey() || TELC.aiCfg.bannerDismissed) return '';
      return '<div class="cd !p-2.5 !bg-amber-50/90 !border-amber-300 flex flex-wrap items-center justify-between gap-2 text-xs mb-3">' +
        '<div class="flex items-center gap-2"><span class="tg bg-amber-200 text-amber-950">🔑 Personal Gemini API</span>' +
        '<span class="font-semibold text-slate-800">Not connected yet — add your Google AI Studio key for Auto-Routed AI grading, drills &amp; Faith/Life coaching.</span></div>' +
        '<div class="flex items-center gap-1.5"><button type="button" data-act="open-personal-ai" class="bp !py-1 !px-3">✨ Connect Key &rarr;</button>' +
        '<button type="button" data-act="dismiss-ai-bar" class="bg !py-1 !px-2">&times;</button></div></div>';
    }

    var origCommandView = TELC.views.command, origStudyView = TELC.views.study, origSettingsView = TELC.views.settings;
    TELC.views.command = function () { return renderQuickConnectBar() + origCommandView(); };
    TELC.views.study = function () { return renderQuickConnectBar() + origStudyView(); };

    TELC.views.settings = function () {
      var st = TELC.state, sub = st.settingsSubTab || 'ai';
      if (sub !== 'ai') return origSettingsView();
      var cfg = TELC.aiCfg, connected = TELC.hasPersonalKey(), cat = TELC.getAiCatalog ? TELC.getAiCatalog() : { tiers: {}, models: [] };
      var tr = cat.tiers || {}, models = (cfg.availableModels && cfg.availableModels.length) ? cfg.availableModels : DEFAULT_MODELS;
      if (models.indexOf(cfg.model) === -1) models = [cfg.model].concat(models);
      var timerHtml = '';
      if (TELC.activeTimer && TELC.activeTimer.mode) {
        var tmp = origSettingsView(), eb = tmp.indexOf('<div class="space-y-3">');
        if (eb > 0) timerHtml = tmp.slice(0, eb);
      }
      var tierCards = [
        ['⚡ Fast (~1–2s)', tr.FAST || 'Auto-detect on scan', 'Faith, Family, Exercise, 20:00 Devo & Quick Drills', 'bg-emerald-50 border-emerald-200 text-emerald-950'],
        ['🎯 Balanced (~2–4s)', tr.BALANCED || 'Auto-detect on scan', '25m Briefe, Oral/Langua, Grammar/Verbs/Sentences & Deep Faith Q&A', 'bg-indigo-50 border-indigo-200 text-indigo-950'],
        ['🧠 Deep (Reasoning)', tr.DEEP || 'Auto-detect on scan', 'Full 300-pt Mock Exams, Two-Examiner Rubric & AI Teacher Diagnostics', 'bg-violet-50 border-violet-200 text-violet-950'],
        ['🎧 Studio TTS', tr.TTS || 'gemini-2.5-flash-preview-tts', 'Multi-Speaker German Listening Dialogues (Cached Offline)', 'bg-amber-50 border-amber-200 text-amber-950']
      ].map(function (c) {
        return '<div class="p-2.5 rounded-xl border ' + c[3] + ' space-y-0.5"><div class="flex items-center justify-between gap-1"><span class="text-[11px] font-extrabold">' + c[0] + '</span><span class="font-mono text-[11px] font-extrabold px-1.5 py-0.5 rounded bg-white/80 border border-black/10 truncate max-w-[170px]">' + esc(c[1]) + '</span></div><div class="text-[10px] opacity-80">' + c[2] + '</div></div>';
      }).join('');

      return timerHtml + '<div class="space-y-3">' +
        '<div class="bg-slate-900 text-white rounded-2xl p-3.5 flex justify-between items-center"><h2 class="text-base font-extrabold">⚙️ Standfest Settings</h2><button type="button" data-act="toggle-settings" class="bg !bg-slate-800 !text-white !border-slate-700">&larr; Back</button></div>' +
        '<div class="flex flex-wrap gap-1.5">' + /* __V230_MP2_ICONS_AND_BRAND__ */ [['ai','✨ AI Settings'],['goal','🎯 Exam & C1 Goal'],['theme','🎨 Theme & Brand'],['family_loc','🏡 Location & Games'],['audio','🔔 Audio & Alerts'],['schedule','🗓️ Schedule'],['backup','💾 Backup, Cartridges & Telemetry']].map(function (t) { return '<button type="button" data-act="set-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bd' : 'bg') + '">' + t[1] + '</button>'; }).join('') + '</div>' +
        '<div class="cd space-y-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-t-0 border-b border-slate-100">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg !text-xs ' + (connected ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300') + '">' + (connected ? '✓ Personal Gemini API Connected' : '○ Offline Rule Grader Active') + '</span>' +
              '<span class="tg ' + (cfg.autoMode ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-800') + '">' + (cfg.autoMode ? '🤖 Auto Router (5 Pillars)' : ('📌 Pinned: ' + esc(resolveActiveModel(cfg)))) + '</span>' +
              '<span class="tg bg-slate-100 text-slate-700">Catalog: ' + ((cat.models && cat.models.length) || models.length) + ' models (' + esc(fmtSyncAge(cat.syncedAt)) + ')</span></div>' +
            '<div class="text-[11px] font-bold text-slate-500">Calls: <strong class="text-slate-900">' + cfg.calls + '</strong>' +
              (cfg.lastModel ? ' &bull; Last: <strong class="text-indigo-700">' + esc((cfg.lastPillar ? cfg.lastPillar + ' → ' : '') + cfg.lastModel) + '</strong> (<strong class="text-emerald-700">' + cfg.lastMs + ' ms</strong>)' : '') + '</div></div>' +
          '<div><h3 class="text-base font-extrabold text-slate-900">✨ Personal Google Gemini API &amp; Adaptive Auto-Model Router</h3>' +
          '<p class="text-xs text-slate-500 mt-0.5">Automatically discovers live models enabled on your API key at startup and routes Faith, Family, Exercise, Daily Command &amp; German Study tasks to the ideal speed/reasoning tier. Your key stays isolated from backups and GitHub Sync.</p></div>' +
          '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3">' +
            '<div class="lg:col-span-2"><label class="block text-xs font-extrabold text-slate-800 mb-1">1. Personal Gemini API Key</label><div class="flex gap-1.5"><input id="p-ai-key" type="' + (showPersonalKeyPlain ? 'text' : 'password') + '" value="' + esc(cfg.key || '') + '" placeholder="Paste your personal Gemini key" autocomplete="off" spellcheck="false" class="in font-mono" /><button type="button" data-act="p-ai-tog-key" class="bg shrink-0">' + (showPersonalKeyPlain ? 'Hide' : 'Show') + '</button></div></div>' +
            '<div><label class="block text-xs font-extrabold text-slate-800 mb-1">2. Browser Key Persistence</label><select id="p-ai-storage" class="sl w-full"><option value="local" ' + (cfg.storageMode === 'local' ? 'selected' : '') + '>Remember on This Browser (localStorage)</option><option value="session" ' + (cfg.storageMode === 'session' ? 'selected' : '') + '>Current Tab Session Only (sessionStorage)</option></select></div></div>' +
          '<div class="sc space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="p-ai-mode" data-m="auto" class="' + (cfg.autoMode ? 'bp' : 'bg') + '">🤖 Auto Mode (Smart App-Wide Router)</button><button type="button" data-act="p-ai-mode" data-m="manual" class="' + (!cfg.autoMode ? 'bd' : 'bg') + '">📌 Manual Pin Single Model</button></div>' +
              '<button type="button" data-act="p-ai-refresh-models" class="bg">' + (TELC.isBusy('ai-models') ? '⏳ Scanning Account...' : '🔄 Re-Scan Available Models') + '</button></div>' +
            (cfg.autoMode
              ? '<div class="space-y-2"><div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + tierCards + '</div>' +
                '<div class="p-2.5 rounded-xl bg-white border border-indigo-200/80 text-[11px] text-slate-700"><strong class="text-indigo-950">⚡ Automatic Thinking &amp; Token Guardrails Active:</strong> Fast &amp; Balanced tasks suppress thinking delay (<code class="px-1 rounded bg-slate-100">thinkingLevel: MINIMAL/LOW</code>, ~0.8–3s) with <code class="px-1 rounded bg-slate-100">12K–16K</code> JSON headroom; Deep tasks unlock full multi-step reasoning with <code class="px-1 rounded bg-slate-100">20K–28K</code> token headroom and auto-heal on HTTP 404/429.</div></div>'
              : '<div class="space-y-2.5 pt-1"><div class="grid grid-cols-1 lg:grid-cols-3 gap-2.5"><div class="lg:col-span-2"><label class="block text-xs font-extrabold text-slate-800 mb-1">Pinned Model (' + models.length + ' discovered)</label><select id="p-ai-model" class="sl w-full">' + models.map(function (m) { return '<option value="' + esc(m) + '" ' + (cfg.model === m ? 'selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></div><div><label class="block text-xs font-extrabold text-slate-800 mb-1">Custom Model ID Override</label><input id="p-ai-custom-model" type="text" value="' + esc(cfg.customModel || '') + '" placeholder="Optional exact ID" class="in font-mono" /></div></div>' +
                '<label class="flex items-start gap-2 text-xs cursor-pointer p-2 rounded-xl bg-white border border-slate-200"><input id="p-ai-fast" type="checkbox" ' + (cfg.fastMode ? 'checked' : '') + ' class="mt-0.5" /><span><strong>⚡ Minimize Thinking Latency (Universal Flash Mode):</strong> Requests minimal/zero thinking delay on Flash-family models with generous <code class="px-1 rounded bg-slate-100">12K–20K</code> JSON output headroom so responses return fast and never truncate.</span></label></div>') +
            '<div><label class="block text-xs font-extrabold text-slate-800 mb-1">3. Personal Coaching &amp; Examiner Preference</label><input id="p-ai-note" type="text" value="' + esc(st.aiCoachNote || '') + '" placeholder="e.g., Focus on telc B1 lock + B2 connectors and practical family examples." class="in" /></div></div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100"><div class="flex flex-wrap gap-2"><button type="button" data-act="p-ai-save" class="bp">💾 Save &amp; Activate Personal API</button><button type="button" data-act="p-ai-test" class="bd">' + (TELC.isBusy('ai-ping') ? '⏳ Pinging...' : '⚡ Test Connection') + '</button></div><button type="button" data-act="p-ai-clear" class="bg !text-rose-700">🗑️ Clear Key</button></div>' +
          (cfg.testMessage ? '<div class="p-3 rounded-xl border text-xs font-semibold ' + (cfg.testMessage.indexOf('✓') === 0 ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-rose-50 border-rose-300 text-rose-900') + '">' + esc(cfg.testMessage) + '</div>' : '') +
          (cfg.lastError && !cfg.testMessage ? '<div class="p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-900 text-xs"><strong>Last API Notice:</strong> ' + esc(cfg.lastError) + '</div>' : '') +
        '</div>' +
        '<div class="cd !p-3 !border-emerald-300 bg-emerald-50/40 flex flex-wrap items-center justify-between gap-2 text-xs">' +
          '<div><div class="flex items-center gap-1.5"><span class="tg bg-emerald-600 text-white">🎙️ DEDICATED CLOUD TTS API</span><strong class="text-slate-900">1,000,000–4,000,000 Free HD Characters/Month (&lt;220ms, 0 Clipping)</strong></div>' +
          '<div class="text-[11px] text-slate-600 mt-0.5">Avoid AI Studio&rsquo;s 10-request/day preview TTS cap by enabling <strong>Cloud Text-to-Speech API</strong> on your key or adding a dedicated TTS key.</div></div>' +
          '<button type="button" data-act="v2413-set-sub" data-sub="hybrid_tts" class="bp !bg-emerald-600 !py-1.5 !px-3 shrink-0">⚙️ Configure Cloud TTS &rarr;</button>' +
        '</div>' +
        '<div class="cd !border-indigo-300 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-indigo-600 text-white">📂 GOOGLE DRIVE VISUAL MAPS &amp; TEACHER VAULT</span>' +
            '<span class="tg ' + (cfg.driveFolderId ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-700') + '">' + (cfg.driveFolderId ? ('Folder Linked: ' + esc(cfg.driveFolderId.slice(0, 10)) + '…') : 'No Folder Linked') + '</span>' +
            (TELC.DriveSync && TELC.DriveSync.getSummaryBadge ? TELC.DriveSync.getSummaryBadge() : '') + '</div>' +
            '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 mt-1">Visual Grammar Books (Part 1 &amp; Part 2) + Automatic 6h Resource Watcher</h3>' +
            '<p class="text-xs text-slate-500">Streams &amp; caches your Drive PDFs/images offline in IndexedDB (0 KB Cloud Sync bloat) and indexes new resources for AI Teacher Mode. Kept strictly isolated in this browser vault.</p></div></div>' +
          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">' +
            '<div><label class="block font-extrabold text-slate-800 mb-1">1. Google Drive Folder Link or ID (Anyone with link &rarr; Viewer)</label>' +
              '<input id="p-drive-folder" type="text" value="' + esc(cfg.driveFolderId || '') + '" placeholder="https://drive.google.com/drive/folders/..." autocomplete="off" spellcheck="false" class="in font-mono" /></div>' +
            '<div><label class="block font-extrabold text-slate-800 mb-1">2. Optional Dedicated Read-Only Google Drive API Key</label>' +
              '<div class="flex gap-1.5"><input id="p-drive-key" type="' + (showDriveKeyPlain ? 'text' : 'password') + '" value="' + esc(cfg.driveApiKey || '') + '" placeholder="Leave blank to reuse Gemini key (if Drive API enabled)" autocomplete="off" spellcheck="false" class="in font-mono" />' +
              '<button type="button" data-act="p-drive-tog-key" class="bg shrink-0">' + (showDriveKeyPlain ? 'Hide' : 'Show') + '</button></div></div></div>' +
          '<label class="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer"><input id="p-drive-reuse" type="checkbox" ' + (cfg.driveUseGeminiKey !== false ? 'checked' : '') + ' /> Reuse my Personal Gemini API key above when no separate Drive API key is entered (enable "Google Drive API" in Google Cloud Console)</label>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">' +
            '<div class="flex flex-wrap gap-2"><button type="button" data-act="p-drive-save-sync" class="bp">' + (TELC.isBusy('gdrive-sync') ? '⏳ Scanning Drive Folder…' : '🔄 Save &amp; Sync Drive Folder Now') + '</button>' +
              (cfg.driveFolderId ? '<a href="https://drive.google.com/drive/folders/' + esc(cfg.driveFolderId) + '" target="_blank" rel="noopener noreferrer" class="bg">📂 Open Folder in Drive ↗</a>' : '') + '</div>' +
            '<button type="button" data-act="p-drive-reset-def" class="bg !text-xs">↺ Restore Default Folder ID</button></div>' +
          (cfg.driveStatusMsg ? '<div class="p-2.5 rounded-xl border text-xs font-semibold ' + (cfg.driveStatusMsg.indexOf('✓') === 0 ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-amber-50 border-amber-300 text-amber-950') + '">' + esc(cfg.driveStatusMsg) + '</div>' : '') +
        '</div></div>';
    };

    function syncHeaderAiDot() {
      var dot = document.getElementById('hdr-ai-dot'), btn = document.getElementById('btn-hdr-settings'), ok = TELC.hasPersonalKey(), cfg = TELC.aiCfg, tr = (TELC.getAiCatalog && TELC.getAiCatalog().tiers) || {};
      if (dot) dot.className = 'w-2 h-2 rounded-full ' + (ok ? 'bg-emerald-400' : 'bg-amber-400');
      if (btn) btn.title = !ok ? 'Settings & Personal Gemini API (Offline Mode)' : (cfg.autoMode ? ('Auto Router Active • Fast: ' + (tr.FAST || 'auto') + ' | Bal: ' + (tr.BALANCED || 'auto') + ' | Deep: ' + (tr.DEEP || 'auto') + (cfg.lastModel ? ' • Last: ' + cfg.lastModel + ' (' + cfg.lastMs + 'ms)' : '')) : ('Pinned Gemini Model: ' + resolveActiveModel(cfg)));
    }
    var origRenderMain = TELC.renderMain;
    TELC.renderMain = function () { origRenderMain(); syncHeaderAiDot(); };

    function syncDomToPersonalCfg() {
      var dfEl = document.getElementById('p-drive-folder'), dkEl = document.getElementById('p-drive-key'), drEl = document.getElementById('p-drive-reuse');
      if (dfEl) TELC.aiCfg.driveFolderId = parseDriveFolderId(dfEl.value);
      if (dkEl) TELC.aiCfg.driveApiKey = dkEl.value.trim();
      if (drEl) TELC.aiCfg.driveUseGeminiKey = !!drEl.checked;
      var cfg = TELC.aiCfg, kEl = document.getElementById('p-ai-key'), sEl = document.getElementById('p-ai-storage'), mEl = document.getElementById('p-ai-model'), cEl = document.getElementById('p-ai-custom-model'), fEl = document.getElementById('p-ai-fast'), nEl = document.getElementById('p-ai-note');
      if (kEl) cfg.key = kEl.value.trim();
      if (sEl) cfg.storageMode = sEl.value === 'session' ? 'session' : 'local';
      if (mEl) cfg.model = mEl.value;
      if (cEl) cfg.customModel = cEl.value.trim();
      if (fEl) cfg.fastMode = !!fEl.checked;
      if (nEl && TELC.state.aiCoachNote !== nEl.value.trim()) { TELC.state.aiCoachNote = nEl.value.trim(); TELC.saveState(true); }
      persistPersonalAiConfig(cfg); syncHeaderAiDot();
    }

    TELC.registerActions({
      'open-personal-ai': function () { if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab; TELC.state.activeTab = 'settings'; TELC.state.settingsSubTab = 'ai'; TELC.saveState(); TELC.renderMain(); },
      'dismiss-ai-bar': function () { TELC.aiCfg.bannerDismissed = true; TELC.renderMain(); },
      'p-ai-tog-key': function () { syncDomToPersonalCfg(); showPersonalKeyPlain = !showPersonalKeyPlain; TELC.renderMain(); },
      'p-drive-tog-key': function () { syncDomToPersonalCfg(); showDriveKeyPlain = !showDriveKeyPlain; TELC.renderMain(); },
      'p-drive-reset-def': function () { syncDomToPersonalCfg(); TELC.aiCfg.driveFolderId = DEFAULT_DRIVE_FOLDER; persistPersonalAiConfig(TELC.aiCfg); TELC.aiCfg.driveStatusMsg = '✓ Restored linked Drive Folder ID (' + DEFAULT_DRIVE_FOLDER + ').'; TELC.renderMain(); },
      'p-drive-save-sync': function () {
        syncDomToPersonalCfg();
        if (TELC.DriveSync && typeof TELC.DriveSync.syncFolder === 'function') {
          TELC.DriveSync.syncFolder(true, function (ok, msg) {
            TELC.aiCfg.driveStatusMsg = (ok ? '✓ ' : 'ℹ️ ') + msg;
            TELC.renderMain();
          });
        } else {
          TELC.aiCfg.driveStatusMsg = '✓ Saved Drive Folder & Vault settings.';
          TELC.renderMain();
        }
      },
      'p-ai-mode': function (el) { syncDomToPersonalCfg(); TELC.aiCfg.autoMode = (el.getAttribute('data-m') === 'auto'); if (TELC.aiCfg.autoMode) TELC.aiCfg.customModel = ''; persistPersonalAiConfig(TELC.aiCfg); if (TELC.aiCfg.autoMode && TELC.hasPersonalKey()) TELC.syncGeminiCatalog(false, function () { TELC.renderMain(); }); else TELC.renderMain(); },
      'p-ai-save': function () {
        syncDomToPersonalCfg();
        if (!TELC.hasPersonalKey()) { TELC.aiCfg.testMessage = 'Saved (no key entered — Offline Rule Grader active).'; TELC.renderMain(); return; }
        TELC.syncGeminiCatalog(true, function (cat, err) {
          var tr = (cat && cat.tiers) || {};
          TELC.aiCfg.testMessage = TELC.aiCfg.autoMode
            ? ('✓ Auto-Router active! Fast: ' + (tr.FAST || 'ready') + ' • Balanced: ' + (tr.BALANCED || 'ready') + ' • Deep: ' + (tr.DEEP || 'ready') + (err ? ' (' + err + ')' : ''))
            : ('✓ Saved personal key with pinned model "' + resolveActiveModel(TELC.aiCfg) + '".');
          TELC.showToast('Personal AI Activated', TELC.aiCfg.testMessage, false); TELC.renderMain();
        });
      },
      'p-ai-clear': function () { TELC.aiCfg.key = ''; TELC.aiCfg.lastError = ''; TELC.aiCfg.testMessage = 'Personal Gemini key cleared.'; persistPersonalAiConfig(TELC.aiCfg); TELC.renderMain(); },
      'p-ai-test': function () {
        syncDomToPersonalCfg();
        if (!TELC.hasPersonalKey()) { TELC.aiCfg.testMessage = '✗ Paste your personal Gemini key into box #1 first.'; TELC.renderMain(); return; }
        TELC.callAI({ taskId: 'ai-ping', maxTokens: 256, system: 'Encouraging telc B1/B2 German coach.', prompt: 'Confirm connection in ONE short German sentence (<16 words).' }, function (txt, err) {
          TELC.aiCfg.testMessage = err ? ('✗ Connection Test Failed: ' + err) : ('✓ Connected via ' + TELC.aiCfg.lastModel + ' [' + TELC.aiCfg.lastTier + '] in ' + TELC.aiCfg.lastMs + ' ms — "' + txt + '"');
          TELC.renderMain();
        });
      },
      'p-ai-refresh-models': function () {
        syncDomToPersonalCfg();
        if (!TELC.hasPersonalKey()) { TELC.aiCfg.testMessage = '✗ Paste your personal Gemini key first.'; TELC.renderMain(); return; }
        TELC.aiTasks['ai-models'] = true; TELC.renderMain();
        TELC.syncGeminiCatalog(true, function (cat, err) {
          delete TELC.aiTasks['ai-models'];
          TELC.aiCfg.testMessage = err ? ('✗ ' + err) : ('✓ Synced ' + ((cat.models && cat.models.length) || 0) + ' text models + ' + ((cat.ttsModels && cat.ttsModels.length) || 0) + ' TTS models! Fast → ' + cat.tiers.FAST + ' | Balanced → ' + cat.tiers.BALANCED + ' | Deep → ' + cat.tiers.DEEP);
          TELC.renderMain();
        });
      },
      'export-json': function () {
        TELC.SafeStorage.flushAll();
        var cleanCopy = JSON.parse(JSON.stringify(TELC.state || {})); cleanCopy.geminiKey = '';
        try { var b = new Blob([JSON.stringify(cleanCopy, null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'telc-command-backup-' + (cleanCopy.selectedDayId || 'sprint') + '.json'; document.body.appendChild(a); a.click(); document.body.removeChild(a); }
        catch (e) { TELC.copyTextSafe(JSON.stringify(cleanCopy)); }
        TELC.showToast('Clean Backup Exported', 'State exported (personal API key kept safely isolated).', false);
      }
    });
  })();
/* __V242_SILENT_FAST_AUTOROUTER__ */
(function initV2423SilentFastAutoRouter() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2423SilentAutoRouter) return;
  TELC._v2423SilentAutoRouter = true;

  var HEALTH_LS_KEY = 'telc_ai_model_health_v242';
  var FAILOVER_TOAST_RE = /(?:slow\s+model|model\s+skipped|fast\s+failover|timed?\s*out.*switched|busy\s*\(http|auto[- ]?rout|switch(?:ing|ed)\s+(?:to|model)|fail(?:ing)?\s*over|fallback\s+model|trying\s+(?:gemini|next|backup|model)|model\s+unavailable|rate[- ]?limit.*(?:try|switch|fallback)|quota.*(?:try|switch|fallback)|escalat(?:ing|ed)\s+to|retrying\s+with|modellwechsel)/i;

  var LIGHT_TASK_CAPS = {
    'stt-punct-ai': 900,
    'stt-transcribe-ai': 750,
    'soap-q-ai': 600,
    'spk-acad-check': 500,
    'voc-pron-ai': 600,
    'tm-debrief-ai': 800,
    'v22-wall-ai': 550,
    'hoth-gen-ai': 850,
    'gb-anki-ai': 750,
    'study-trans-ai': 700
  };

  function loadHealthMap() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(HEALTH_LS_KEY) : null;
      var obj = raw ? JSON.parse(raw) : null;
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) { return {}; }
  }

  var healthMap = loadHealthMap();
  var _saveHealthTimer = null;

  function persistHealthMap() {
    if (_saveHealthTimer) return;
    _saveHealthTimer = setTimeout(function () {
      _saveHealthTimer = null;
      try {
        var now = Date.now(), pruned = {};
        Object.keys(healthMap).forEach(function (m) {
          var rec = healthMap[m];
          if (!rec) return;
          if ((rec.cooldownUntil && rec.cooldownUntil > now) || (rec.okAt && now - rec.okAt < 7 * 86400000)) {
            pruned[m] = rec;
          }
        });
        healthMap = pruned;
        var str = JSON.stringify(pruned);
        if (TELC.SafeStorage) TELC.SafeStorage.setItem(HEALTH_LS_KEY, str);
        else if (window.localStorage) window.localStorage.setItem(HEALTH_LS_KEY, str);
      } catch (e) {}
    }, 250);
  }

  function clearAllCooldowns() {
    Object.keys(healthMap).forEach(function (m) {
      if (healthMap[m]) {
        healthMap[m].cooldownUntil = 0;
        healthMap[m].reason = '';
      }
    });
    persistHealthMap();
  }

  var _inFlightCount = 0;
  var _activeTaskId = '';
  var _activeReqMaxTokens = 0;
  var _skipCountInTurn = 0;
  var _isManualTestAction = false;

  function isAutoRoutingActive() {
    var cfg = TELC.aiCfg || {};
    if (cfg.autoMode === false) return false;
    var mode = String(cfg.mode || cfg.routingMode || 'auto').toLowerCase();
    return mode !== 'manual' && mode !== 'pinned' && !_isManualTestAction;
  }

  /* 1. Global Toast Filter — Never allow failover/timeout/model-switch toasts even if re-wrapped */
  if (typeof TELC.showToast === 'function' && !TELC.showToast._v2423SilentRouter) {
    var _prevToast06 = TELC.showToast;
    var _silentRouterToast = function (title, body) {
      var combined = String(title || '') + ' ' + String(body || '');
      if (FAILOVER_TOAST_RE.test(combined)) {
        if (TELC.AiStatus && _activeTaskId) {
          TELC.AiStatus.step(_activeTaskId, '✨ Thinking…');
        }
        return;
      }
      return _prevToast06.apply(TELC, arguments);
    };
    _silentRouterToast._v2423SilentRouter = true;
    TELC.showToast = _silentRouterToast;
  }

  /* 2. Intercept Gemini generateContent fetch: <1ms dead-model skip, timeout persistence & token right-sizing */
  if (typeof window.fetch === 'function' && !window.fetch._v2423GeminiHealth) {
    var _origFetch06 = window.fetch.bind(window);
    var _geminiFetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var mModel = /generativelanguage\.googleapis\.com\/v1beta\/models\/([^:?/]+):generateContent/i.exec(url);
      if (!mModel) {
        return _origFetch06(input, init);
      }

      var modelId = decodeURIComponent(mModel[1]);
      var isTtsCall = /tts/i.test(modelId);
      var now = Date.now();

      /* Fast-skip models (including TTS!) known to be 404 / limit:0 / daily-exhausted / timed-out */
      if ((isTtsCall || (_inFlightCount > 0 && isAutoRoutingActive())) && _skipCountInTurn < 4) {
        var hRec = healthMap[modelId];
        if (hRec && hRec.cooldownUntil && hRec.cooldownUntil > now) {
          _skipCountInTurn++;
          if (TELC.AiStatus && _activeTaskId) TELC.AiStatus.step(_activeTaskId, '✨ Thinking…');
          var synthBody = JSON.stringify({
            error: { code: 429, status: 'RESOURCE_EXHAUSTED', message: 'Cached model cooldown (' + (hRec.reason || 'cooldown') + ')' }
          });
          return Promise.resolve(new Response(synthBody, {
            status: 429,
            headers: { 'Content-Type': 'application/json' }
          }));
        }
      }

      var patchedInit = init;
      if (!isTtsCall && _activeReqMaxTokens > 0 && _activeReqMaxTokens <= 3200 && init && typeof init.body === 'string') {
        try {
          var parsedBody = JSON.parse(init.body);
          var gc = parsedBody && parsedBody.generationConfig;
          if (gc && typeof gc.maxOutputTokens === 'number') {
            var isThinkingModel = /gemini-(?:2\.5|3)/i.test(modelId) && !/flash-lite/i.test(modelId);
            var safeCap = isThinkingModel
              ? Math.max(3072, _activeReqMaxTokens * 2 + 1024)
              : Math.max(1024, Math.round(_activeReqMaxTokens * 1.5));
            if (gc.maxOutputTokens > safeCap) {
              gc.maxOutputTokens = safeCap;
              patchedInit = Object.assign({}, init, { body: JSON.stringify(parsedBody) });
            }
          }
        } catch (e) {}
      }

      var t0 = Date.now();
      return _origFetch06(input, patchedInit).then(function (resp) {
        var dt = Math.max(1, Date.now() - t0);
        var rec = healthMap[modelId] = healthMap[modelId] || {};

        if (resp.ok) {
          rec.okAt = Date.now();
          rec.avgMs = rec.avgMs ? Math.round(rec.avgMs * 0.65 + dt * 0.35) : dt;
          rec.cooldownUntil = 0;
          rec.reason = '';
          persistHealthMap();
          return resp;
        }

        if (TELC.AiStatus && _activeTaskId) {
          TELC.AiStatus.step(_activeTaskId, '✨ Thinking…');
        }

        if (resp.status === 404) {
          rec.cooldownUntil = Date.now() + 12 * 3600000;
          rec.reason = '404_not_found';
          persistHealthMap();
        } else if (resp.status === 429 || resp.status === 503) {
          try {
            resp.clone().text().then(function (errTxt) {
              var isZeroQuota = /limit:\s*0\b|free_tier.*0|billing/i.test(errTxt || '');
              var isDailyExhausted = /per[_ -]?day|GenerateRequestsPerDay|free_tier_requests/i.test(errTxt || '');
              rec.cooldownUntil = Date.now() + (isZeroQuota ? (6 * 3600000) : isDailyExhausted ? (6 * 3600000) : 60000);
              rec.reason = isZeroQuota ? 'limit_0' : (isDailyExhausted ? 'daily_quota' : ('http_' + resp.status));
              persistHealthMap();
            }).catch(function () {});
          } catch (e) {
            rec.cooldownUntil = Date.now() + 45000;
            rec.reason = 'http_' + resp.status;
            persistHealthMap();
          }
        }
        return resp;
      }).catch(function (netErr) {
        /* Persist AbortError / timeout cooldowns for both Text & TTS models! */
        if (true) {
          var isAbort = netErr && (netErr.name === 'AbortError' || /abort/i.test(netErr.message || ''));
          if (isAbort || (typeof navigator !== 'undefined' && navigator.onLine !== false)) {
            var recErr = healthMap[modelId] = healthMap[modelId] || {};
            recErr.cooldownUntil = Date.now() + (isAbort ? (6 * 3600000) : 60000);
            recErr.reason = isAbort ? 'timeout_abort' : 'net_err';
            persistHealthMap();
          }
          if (TELC.AiStatus && _activeTaskId) {
            TELC.AiStatus.step(_activeTaskId, '✨ Thinking…');
          }
        }
        throw netErr;
      });
    };
    _geminiFetch._v2423GeminiHealth = true;
    window.fetch = _geminiFetch;
  }

  /* 3. Lifecycle Wrapper on TELC.callAI */
  if (typeof TELC.callAI === 'function' && !TELC.callAI._v2423FastWrapped) {
    var _prevCallAI06 = TELC.callAI;
    var _fastCallAI = function (opts, onDone) {
      var o = Object.assign({}, opts || {});
      var tid = String(o.taskId || ('ai_' + Date.now()));

      if (LIGHT_TASK_CAPS[tid] && (!o.maxTokens || o.maxTokens > LIGHT_TASK_CAPS[tid])) {
        o.maxTokens = LIGHT_TASK_CAPS[tid];
      }
      if (!o.maxTokens) {
        o.maxTokens = o.expectJson ? 1800 : 1100;
      }

      _inFlightCount++;
      _activeTaskId = tid;
      _activeReqMaxTokens = Number(o.maxTokens) || 0;
      _skipCountInTurn = 0;

      if (TELC.AiStatus) TELC.AiStatus.start(tid, '✨ Thinking…');

      var settled = false;
      var finish = function (res, err) {
        if (settled) return;
        settled = true;
        _inFlightCount = Math.max(0, _inFlightCount - 1);
        if (_inFlightCount === 0) {
          _activeTaskId = '';
          _activeReqMaxTokens = 0;
        }
        if (TELC.AiStatus) TELC.AiStatus.done(tid);
        if (typeof onDone === 'function') onDone(res, err);
      };

      try {
        return _prevCallAI06.call(TELC, o, finish);
      } catch (err) {
        finish(null, (err && err.message) ? err.message : String(err));
      }
    };
    _fastCallAI._v2423FastWrapped = true;
    TELC.callAI = _fastCallAI;
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (act === 'p-ai-test' || act === 'test-ai' || act === 'p-ai-save' || act === 'save-ai' || act === 'p-ai-refresh-models') {
      clearAllCooldowns();
      if (act === 'p-ai-test' || act === 'test-ai') {
        _isManualTestAction = true;
        setTimeout(function () { _isManualTestAction = false; }, 12000);
      }
    }
  }, true);

  TELC.AiRouterHealth = {
    getMap: function () { return Object.assign({}, healthMap); },
    clearCooldowns: clearAllCooldowns
  };
})();
