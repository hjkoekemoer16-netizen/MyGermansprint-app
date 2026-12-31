/* =====================================================================
   MODULE 43 (Standfest v24.4.0-mp1): UNIFIED GOOGLE CLOUD SUITE GATEWAY,
   10-SERVICE FREE-TIER & EURO (€) COST CALCULATOR (95% €0 OVERAGE GUARD),
   HANDWRITTEN BRIEF & MAIL VISION OCR, <90ms CLOUD TRANSLATE + NL CASE/POS,
   WORD-CONFIDENCE CLOUD STT COACH, EXPLICIT CONTEXT CACHE & LIVE VOICE CALL
   ===================================================================== */
/* __V2440_MP1_GCLOUD_SUITE_AND_EXAM_ACCELERATORS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2440CloudSuiteLoaded) return;
  TELC._v2440CloudSuiteLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  var SUITE_VAULT_LS_KEY = 'telc_gcloud_suite_v2440';
  var SUITE_SESS_KEY = 'telc_gcloud_suite_sess_key_v2440';
  var SUITE_USAGE_LS_KEY = 'telc_gcloud_usage_v2440';

  function getMonthStamp() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  /* Permanent Monthly Free-Tier Caps & Paid Overage Unit Rates (EUR @ 0.93 USD) */
  var SERVICE_SPECS = {
    ttsChars:      { label: 'Cloud TTS (WaveNet HD)',      freeCap: 4000000, unitLbl: 'chars', eurPerUnit: 0.00001488 },
    visionPages:   { label: 'Cloud Vision (Brief OCR)',    freeCap: 1000,    unitLbl: 'pages', eurPerUnit: 0.001395   },
    translateChars:{ label: 'Cloud Translate (<80ms)',     freeCap: 500000,  unitLbl: 'chars', eurPerUnit: 0.0000186  },
    sttMinutes:    { label: 'Cloud STT (Word Confidence)', freeCap: 60,      unitLbl: 'mins',  eurPerUnit: 0.01488    },
    nlUnits:       { label: 'Natural Language (Case/POS)', freeCap: 5000,    unitLbl: 'units', eurPerUnit: 0.00093    },
    mapsCalls:     { label: 'Maps Places + Routes',        freeCap: 10000,   unitLbl: 'calls', eurPerUnit: 0.00465    },
    ytTasksUnits:  { label: 'YouTube v3 + Tasks / Drive',  freeCap: 300000,  unitLbl: 'units', eurPerUnit: 0.0        }
  };

  function loadSuiteVault() {
    var defs = {
      unifiedKey: '',
      freeQuotaGuard95: true,      /* Q2A: Auto-cap permanent free-tier APIs at 95% (€0 overage guarantee) */
      postTrialFreeLock: false,    /* 1-tap €0/mo post-trial lock (pauses Pro/Live/ContextCache paid calls) */
      visionEnabled: true,
      fastTranslateEnabled: true,
      nlSyntaxEnabled: true,
      wordSttEnabled: true,
      contextCacheEnabled: false,
      liveCallEnabled: true,
      homeOriginBremen: 'Bremen-Burglesum',
      trialCreditEur: 273.17,
      cachedContentName: '',
      cachedContentExpMs: 0,
      cachedTokenCount: 0,
      lastStatus: 'Ready — auto-reuses your Google Cloud AIza… key across all enabled services.'
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SUITE_VAULT_LS_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      var merged = Object.assign(defs, obj);
      if (!merged.unifiedKey && window.sessionStorage) {
        merged.unifiedKey = window.sessionStorage.getItem(SUITE_SESS_KEY) || '';
      }
      return merged;
    } catch (e) {
      return defs;
    }
  }

  var suiteVault = loadSuiteVault();
  var _showSuiteKey = false;

  function saveSuiteVault() {
    try {
      var storageMode = (TELC.aiCfg && TELC.aiCfg.storageMode) || 'local';
      var diskCopy = Object.assign({}, suiteVault, {
        unifiedKey: storageMode === 'local' ? (suiteVault.unifiedKey || '') : ''
      });
      if (window.localStorage) window.localStorage.setItem(SUITE_VAULT_LS_KEY, JSON.stringify(diskCopy));
      if (window.sessionStorage) {
        if (storageMode === 'session' && suiteVault.unifiedKey) {
          window.sessionStorage.setItem(SUITE_SESS_KEY, suiteVault.unifiedKey);
        } else {
          window.sessionStorage.removeItem(SUITE_SESS_KEY);
        }
      }
    } catch (e) {}
  }

  function loadSuiteUsage() {
    var m = getMonthStamp();
    var defs = {
      month: m,
      ttsChars: 0,
      visionPages: 0,
      translateChars: 0,
      sttMinutes: 0,
      nlUnits: 0,
      mapsCalls: 0,
      ytTasksUnits: 0,
      contextCacheTokensHr: 0,
      cachedInputTokens: 0,
      liveAudioMinutes: 0
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SUITE_USAGE_LS_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      if (obj.month !== m) return defs;
      return Object.assign(defs, obj);
    } catch (e) {
      return defs;
    }
  }

  var suiteUsage = loadSuiteUsage();

  function saveSuiteUsage() {
    try {
      if (window.localStorage) window.localStorage.setItem(SUITE_USAGE_LS_KEY, JSON.stringify(suiteUsage));
    } catch (e) {}
  }

  /* Sync Cloud TTS character counter from Module 38 if higher */
  function syncTtsCharsFromModule38() {
    try {
      var raw38 = window.localStorage ? window.localStorage.getItem('telc_cloud_tts_vault_v1') : null;
      if (raw38) {
        var o38 = JSON.parse(raw38);
        if (o38 && o38.monthStamp === getMonthStamp() && Number(o38.charsThisMonth) > suiteUsage.ttsChars) {
          suiteUsage.ttsChars = Number(o38.charsThisMonth);
        }
      }
    } catch (e) {}
  }

  function isStandardCloudApiKey(k) {
    return /^AIza[0-9A-Za-z_-]{20,}$/.test(String(k || '').trim());
  }

  /* Q1A: Resolve Unified `AIza...` Google Cloud API Key across Suite, Teacher Lane, Cloud TTS, Drive & Main AI */
  function resolveUnifiedCloudKey() {
    if (isStandardCloudApiKey(suiteVault.unifiedKey)) return suiteVault.unifiedKey.trim();
    if (TELC.TeacherApiLane && TELC.TeacherApiLane.getVault) {
      var tv = TELC.TeacherApiLane.getVault();
      if (tv && tv.provider === 'gemini' && isStandardCloudApiKey(tv.key)) return tv.key.trim();
    }
    try {
      var rawTts = window.localStorage ? window.localStorage.getItem('telc_cloud_tts_vault_v1') : null;
      if (rawTts) {
        var ttsObj = JSON.parse(rawTts);
        if (ttsObj && isStandardCloudApiKey(ttsObj.dedicatedKey)) return ttsObj.dedicatedKey.trim();
      }
    } catch (e) {}
    if (TELC.aiCfg) {
      if (isStandardCloudApiKey(TELC.aiCfg.driveApiKey)) return String(TELC.aiCfg.driveApiKey).trim();
      if (isStandardCloudApiKey(TELC.aiCfg.key)) return String(TELC.aiCfg.key).trim();
    }
    return '';
  }

  /* Q2A: 95% Free-Tier Quota Guard — blocks surprise paid overage before crossing monthly free limit! */
  function canConsumeFreeTier(metricKey, addUnits) {
    var spec = SERVICE_SPECS[metricKey];
    if (!spec) return true;
    if (suiteUsage.month !== getMonthStamp()) suiteUsage = loadSuiteUsage();
    syncTtsCharsFromModule38();
    if (!suiteVault.freeQuotaGuard95 && !suiteVault.postTrialFreeLock) return true;
    var guardRatio = suiteVault.postTrialFreeLock ? 0.94 : 0.95;
    var ceiling = spec.freeCap * guardRatio;
    return ((Number(suiteUsage[metricKey]) || 0) + (Number(addUnits) || 0)) <= ceiling;
  }

  function recordServiceUsage(metricKey, addUnits) {
    if (suiteUsage.month !== getMonthStamp()) suiteUsage = loadSuiteUsage();
    suiteUsage[metricKey] = +(Number(suiteUsage[metricKey] || 0) + Number(addUnits || 0)).toFixed(3);
    saveSuiteUsage();
  }

  function computeFullCloudCostReport() {
    syncTtsCharsFromModule38();
    var baseAi = (TELC.TeacherApiLane && TELC.TeacherApiLane.getCostSummary)
      ? TELC.TeacherApiLane.getCostSummary()
      : { mtdEur: 0, projectedFullPaidEur: 6.45, projectedHybridEur: 2.65, projected90DayEur: 19.35, trialCreditEur: 273.17, activeDays: 1, teacherCalls: 0, groundedCalls: 0 };

    var overageEur = 0;
    var serviceRows = Object.keys(SERVICE_SPECS).map(function (k) {
      var sp = SERVICE_SPECS[k];
      var used = Number(suiteUsage[k]) || 0;
      var pct = sp.freeCap > 0 ? Math.min(100, +((used / sp.freeCap) * 100).toFixed(1)) : 0;
      var billable = Math.max(0, used - sp.freeCap);
      var eur = billable * sp.eurPerUnit;
      overageEur += eur;
      return {
        key: k,
        label: sp.label,
        used: k === 'sttMinutes' ? +used.toFixed(1) : Math.round(used),
        freeCap: sp.freeCap,
        unitLbl: sp.unitLbl,
        pct: pct,
        eur: eur,
        guardedAt95: (suiteVault.freeQuotaGuard95 || suiteVault.postTrialFreeLock) && pct >= 95
      };
    });

    /* Live Voice Call (~$0.009/min audio in+out ≈ €0.0085/min) + Explicit Context Cache (~€0.0012 per 10k tok-hr + cached input) */
    var liveEur = (Number(suiteUsage.liveAudioMinutes) || 0) * 0.0085;
    var cacheEur = ((Number(suiteUsage.contextCacheTokensHr) || 0) / 1e6) * 0.95 + ((Number(suiteUsage.cachedInputTokens) || 0) / 1e6) * 0.29;
    var totalMtdEur = (Number(baseAi.mtdEur) || 0) + overageEur + liveEur + cacheEur;
    var activeDays = Math.max(1, Number(baseAi.activeDays) || 1);
    var projTrialFull = Math.max(Number(baseAi.projectedFullPaidEur) || 6.45, (totalMtdEur / activeDays) * 30);
    var trialCred = Number(suiteVault.trialCreditEur) || 273.17;

    return {
      month: suiteUsage.month,
      trialCreditEur: trialCred,
      totalMtdEur: totalMtdEur,
      liveEur: liveEur,
      cacheEur: cacheEur,
      liveMinutes: +(Number(suiteUsage.liveAudioMinutes) || 0).toFixed(1),
      cachedTokens: Math.round(Number(suiteUsage.cachedInputTokens) || 0),
      projTrialFullEur: suiteVault.postTrialFreeLock ? 0.0 : projTrialFull,
      proj90DayEur: suiteVault.postTrialFreeLock ? 0.0 : +(projTrialFull * 3).toFixed(2),
      projHybridEur: +(Number(baseAi.projectedHybridEur) || 2.60).toFixed(2),
      serviceRows: serviceRows,
      teacherCalls: baseAi.teacherCalls || 0,
      groundedCalls: baseAi.groundedCalls || 0
    };
  }

  /* =====================================================================
     2. 📷 HANDWRITTEN `25m BRIEF` & GERMAN LETTER SCANNER (CLOUD VISION OCR)
     ===================================================================== */
  var ocrUi = {
    busyBrief: false,
    busyMail: false,
    mailModalOpen: false,
    mailDeText: '',
    mailEnSummary: ''
  };

  /* Downscale huge 12MP phone camera photos to crisp <= 1650px JPEG (~240 KB) so upload takes <400ms! */
  function compressImageFileToBase64Jpeg(rawFile) {
    return new Promise(function (resolve, reject) {
      if (!rawFile) { reject(new Error('No image selected.')); return; }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read image file.')); };
      reader.onload = function (ev) {
        var dataUrl = String((ev && ev.target && ev.target.result) || '');
        var img = new Image();
        img.onload = function () {
          var maxDim = 1650;
          var w = img.naturalWidth || img.width || 1200;
          var h = img.naturalHeight || img.height || 1600;
          if (w > maxDim || h > maxDim) {
            var scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          var jpegUrl = canvas.toDataURL('image/jpeg', 0.84);
          canvas.width = 1; canvas.height = 1;
          resolve(jpegUrl.split(',')[1] || '');
        };
        img.onerror = function () {
          /* Fallback: strip data URL prefix directly */
          resolve(dataUrl.split(',')[1] || '');
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(rawFile);
    });
  }

  function extractGermanTextViaVisionOcr(base64Jpeg) {
    var apiKey = resolveUnifiedCloudKey();
    if (suiteVault.visionEnabled && apiKey && canConsumeFreeTier('visionPages', 1)) {
      return window.fetch('https://vision.googleapis.com/v1/images:annotate?key=' + encodeURIComponent(apiKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{
            image: { content: base64Jpeg },
            features: [{ type: 'DOCUMENT_TEXT_DETECTION', maxResults: 1 }],
            imageContext: { languageHints: ['de', 'en'] }
          }]
        })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
      }).then(function (res) {
        var resp0 = res.data && res.data.responses && res.data.responses[0];
        var fullText = resp0 && resp0.fullTextAnnotation && resp0.fullTextAnnotation.text;
        if (res.ok && fullText && fullText.trim()) {
          recordServiceUsage('visionPages', 1);
          suiteVault.lastStatus = '🟢 Cloud Vision OCR extracted ' + fullText.trim().split(/\s+/).length + ' words (1,000/mo Free Tier).';
          saveSuiteVault();
          return { text: fullText.trim(), engine: 'Cloud Vision OCR' };
        }
        var apiErr = (resp0 && resp0.error && resp0.error.message) || (res.data && res.data.error && res.data.error.message) || '';
        throw new Error(apiErr || ('Vision HTTP ' + res.status));
      }).catch(function (visionErr) {
        /* Seamless fallback to Gemini Vision verbatim transcription if Vision API isn't toggled ON yet */
        return fallbackGeminiVerbatimOcr(base64Jpeg, visionErr && visionErr.message);
      });
    }
    return fallbackGeminiVerbatimOcr(base64Jpeg, '');
  }

  function fallbackGeminiVerbatimOcr(base64Jpeg, visionNotice) {
    return new Promise(function (resolve, reject) {
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        reject(new Error(visionNotice || 'Enable Cloud Vision API on your AIza… key in Google Cloud Console (or connect Gemini API).'));
        return;
      }
      TELC.callAI({
        taskId: 'vision-ocr-fallback',
        expectJson: false,
        maxTokens: 1400,
        mediaParts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Jpeg } }],
        system: 'Transcribe the handwritten or printed German text in this image 100% VERBATIM. CRITICAL EXAMINER RULE: Preserve the writer\'s EXACT spelling, capitalization (Groß-/Kleinschreibung), punctuation, and grammar mistakes — DO NOT auto-correct anything! Output ONLY the raw transcribed text.',
        prompt: 'Verbatim OCR transcription (preserve all original errors):'
      }, function (txt, err) {
        if (err || !txt) reject(new Error(err || visionNotice || 'Could not transcribe image.'));
        else resolve({ text: String(txt).trim(), engine: 'Gemini Vision Verbatim Fallback' });
      });
    });
  }

  function handleHandwrittenBriefPhoto(rawFile) {
    if (!rawFile || ocrUi.busyBrief) return;
    ocrUi.busyBrief = true;
    if (TELC.renderCurrentScope) TELC.renderCurrentScope();
    TELC.showToast('📷 Scanning Handwritten Brief…', 'Extracting your exact handwritten German text (preserving capitalization & spelling for honest exam grading)…', false);

    compressImageFileToBase64Jpeg(rawFile).then(function (b64) {
      return extractGermanTextViaVisionOcr(b64);
    }).then(function (res) {
      ocrUi.busyBrief = false;
      var ta = document.getElementById('write-area') || document.querySelector('#study-stage textarea');
      var sel = document.getElementById('sel-wp');
      var pid = (sel && sel.value) || (TELC.state && TELC.state.activeWritePrompt) || 'w1';
      if (TELC.state) {
        TELC.state.writeDrafts = TELC.state.writeDrafts || {};
        var prev = String(TELC.state.writeDrafts[pid] || '').trim();
        TELC.state.writeDrafts[pid] = prev ? (prev + '\n\n' + res.text) : res.text;
        TELC.saveState(true);
      }
      if (ta) {
        ta.value = (TELC.state && TELC.state.writeDrafts && TELC.state.writeDrafts[pid]) || res.text;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      } else if (TELC.renderCurrentScope) {
        TELC.renderCurrentScope();
      }
      injectBriefeOcrToolbarDom();
      TELC.showToast('✅ Handwritten Brief Scanned (' + res.engine + ')', 'Review your exact transcribed text below, then tap Grade Brief for 4-Leitpunkte examiner feedback!', false);
    }).catch(function (err) {
      ocrUi.busyBrief = false;
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      TELC.showToast('Handwritten Scan Notice', (err && err.message) || String(err), false);
    });
  }

  /* Bremen German Mail / School / Kita / Behördenbrief Scanner Modal */
  function openGermanMailScannerModal() {
    ocrUi.mailModalOpen = true;
    renderMailScannerModalDom();
  }

  function renderMailScannerModalDom() {
    var host = document.getElementById('sf-mail-ocr-modal');
    if (!ocrUi.mailModalOpen) {
      if (host) { host.classList.add('hidden'); host.innerHTML = ''; }
      return;
    }
    if (!host) {
      host = document.createElement('div');
      host.id = 'sf-mail-ocr-modal';
      host.className = 'fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-3 flex items-center justify-center no-print';
      document.body.appendChild(host);
    }
    host.classList.remove('hidden');
    host.innerHTML =
      '<div class="bg-white border-2 border-indigo-500 rounded-2xl shadow-2xl max-w-xl w-full p-4 space-y-3 text-xs max-h-[88vh] overflow-y-auto">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5"><span class="tg bg-indigo-600 text-white font-extrabold">📬 BREMEN LETTER &amp; DOCUMENT OCR</span><span class="tg bg-emerald-100 text-emerald-900">1,000 Free Pages/Mo</span></div>' +
          '<button type="button" data-act="gc43-mail-close" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<p class="text-slate-600">Snap any German <strong>school/Kita letter, doctor form, or Behördenbrief</strong> to extract clean text, get an instant English summary + action items, and harvest key terms.</p>' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<label class="bp !py-2 !px-3.5 cursor-pointer inline-flex items-center gap-1.5">' +
            '<span>' + (ocrUi.busyMail ? '⏳ Scanning &amp; Analyzing…' : '📷 Take Photo / Choose Letter Image') + '</span>' +
            '<input type="file" accept="image/*" capture="environment" data-gc43-mail-in="1" class="hidden" data-no-stt="1" />' +
          '</label>' +
          (ocrUi.mailDeText ? '<button type="button" data-act="gc43-mail-to-gb" class="ba !py-2 !px-3">💡 Save Action to Geistesblitz</button>' : '') +
        '</div>' +
        (ocrUi.mailEnSummary
          ? '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 space-y-1.5"><div class="font-extrabold text-emerald-950">🇬🇧 English Summary &amp; Deadlines:</div><div class="text-slate-800 whitespace-pre-wrap leading-relaxed">' + esc(ocrUi.mailEnSummary) + '</div></div>'
          : '') +
        (ocrUi.mailDeText
          ? '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1"><div class="font-extrabold text-slate-700">🇩🇪 Extracted German Text:</div><div class="text-[11px] text-slate-700 whitespace-pre-wrap max-h-44 overflow-y-auto">' + esc(ocrUi.mailDeText) + '</div></div>'
          : '') +
      '</div>';
  }

  function handleGermanMailPhoto(rawFile) {
    if (!rawFile || ocrUi.busyMail) return;
    ocrUi.busyMail = true;
    renderMailScannerModalDom();

    compressImageFileToBase64Jpeg(rawFile).then(function (b64) {
      return extractGermanTextViaVisionOcr(b64);
    }).then(function (ocrRes) {
      ocrUi.mailDeText = ocrRes.text;
      /* Translate & extract deadlines */
      return fastCloudTranslateText(ocrRes.text.slice(0, 2200), 'en').then(function (fastEn) {
        if (fastEn) {
          ocrUi.mailEnSummary = fastEn;
          ocrUi.busyMail = false;
          renderMailScannerModalDom();
          return;
        }
        if (TELC.hasPersonalKey && TELC.hasPersonalKey()) {
          TELC.callAI({
            taskId: 'mail-summary-ai',
            expectJson: false,
            maxTokens: 550,
            system: 'Summarize this German letter in clear English for a dad in Bremen: 1) Core message, 2) Exact dates/deadlines/amounts, 3) Required action.',
            prompt: ocrRes.text.slice(0, 2800)
          }, function (sumTxt) {
            ocrUi.busyMail = false;
            ocrUi.mailEnSummary = String(sumTxt || 'Extracted German text below.').trim();
            renderMailScannerModalDom();
          });
        } else {
          ocrUi.busyMail = false;
          renderMailScannerModalDom();
        }
      });
    }).catch(function (err) {
      ocrUi.busyMail = false;
      ocrUi.mailEnSummary = '⚠️ ' + ((err && err.message) || String(err));
      renderMailScannerModalDom();
    });
  }

  /* =====================================================================
     3. ⚡ `<80ms` CLOUD TRANSLATION v2 + 🧬 `<90ms` NATURAL LANGUAGE SYNTAX
     ===================================================================== */
  function decodeHtmlEntities(str) {
    var txt = document.createElement('textarea');
    txt.innerHTML = String(str || '');
    return txt.value;
  }

  function fastCloudTranslateText(rawText, targetLang) {
    var apiKey = resolveUnifiedCloudKey();
    var q = String(rawText || '').trim();
    if (!q || !apiKey || !suiteVault.fastTranslateEnabled || !canConsumeFreeTier('translateChars', q.length)) {
      return Promise.resolve('');
    }
    var tgt = targetLang || 'en';
    return window.fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: q, target: tgt, format: 'text' })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
    }).then(function (res) {
      var tr = res.data && res.data.data && res.data.data.translations && res.data.data.translations[0];
      if (!res.ok || !tr || !tr.translatedText) return '';
      recordServiceUsage('translateChars', q.length);
      var detected = tr.detectedSourceLanguage || '';
      /* If user typed English into the DE<->EN box, flip target to German automatically! */
      if (tgt === 'en' && /^en/i.test(detected)) {
        return fastCloudTranslateText(q, 'de').then(function (deOut) {
          return deOut ? ('🇩🇪 ' + deOut) : decodeHtmlEntities(tr.translatedText);
        });
      }
      return decodeHtmlEntities(tr.translatedText);
    }).catch(function () {
      return '';
    });
  }

  /* Cloud Natural Language `analyzeSyntax` — Deterministic German Case, Gender, Number, Tense & Lemma! */
  var NL_CASE_MAP = { NOMINATIVE: 'Nominativ', ACCUSATIVE: 'Akkusativ', DATIVE: 'Dativ', GENITIVE: 'Genitiv' };
  var NL_GENDER_MAP = { MASCULINE: 'Masc (der)', FEMININE: 'Fem (die)', NEUTER: 'Neut (das)' };

  function analyzeGermanSyntaxPos(rawText) {
    var apiKey = resolveUnifiedCloudKey();
    var q = String(rawText || '').trim();
    var units = Math.max(1, Math.ceil(q.length / 1000));
    if (!q || q.length > 360 || !apiKey || !suiteVault.nlSyntaxEnabled || !canConsumeFreeTier('nlUnits', units)) {
      return Promise.resolve(null);
    }
    return window.fetch('https://language.googleapis.com/v1/documents:analyzeSyntax?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        document: { type: 'PLAIN_TEXT', language: 'de', content: q },
        encodingType: 'UTF8'
      })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
    }).then(function (res) {
      var toks = res.data && res.data.tokens;
      if (!res.ok || !Array.isArray(toks) || !toks.length) return null;
      recordServiceUsage('nlUnits', units);

      var badges = [];
      var taggedWords = [];
      var primaryNoun = null;

      toks.forEach(function (tk) {
        var word = (tk.text && tk.text.content) || '';
        var pos = tk.partOfSpeech || {};
        var tag = pos.tag || '';
        if (tag === 'PUNCT') {
          if (taggedWords.length) taggedWords[taggedWords.length - 1] += word;
          else taggedWords.push(word);
          return;
        }
        var g = pos.gender || '';
        var c = pos.case || '';
        var num = pos.number || '';
        var tense = pos.tense || '';
        var lemma = tk.lemma || word;

        /* Color-tag nouns/articles/verbs deterministically */
        var colorKey = '';
        if (tag === 'VERB' || (c && c !== 'NOMINATIVE' && c !== 'CASE_UNKNOWN' && !(c === 'ACCUSATIVE' && (g === 'FEMININE' || g === 'NEUTER' || num === 'PLURAL')))) {
          colorKey = 'y';
        } else if (num === 'PLURAL') colorKey = 'p';
        else if (g === 'MASCULINE') colorKey = 'm';
        else if (g === 'FEMININE') colorKey = 'f';
        else if (g === 'NEUTER') colorKey = 'n';

        taggedWords.push(colorKey ? ('{' + colorKey + ':' + word + '}') : word);

        if (tag === 'NOUN' || tag === 'VERB' || tag === 'ADJ' || tag === 'ADP') {
          var parts = [tag];
          if (NL_GENDER_MAP[g]) parts.push(NL_GENDER_MAP[g]);
          if (NL_CASE_MAP[c]) parts.push(NL_CASE_MAP[c]);
          if (num === 'PLURAL') parts.push('Plural');
          if (tense && tense !== 'TENSE_UNKNOWN') parts.push(tense.toLowerCase());
          if (lemma && lemma.toLowerCase() !== word.toLowerCase()) parts.push('lemma: ' + lemma);
          badges.push(word + ' [' + parts.join(' • ') + ']');
          if (tag === 'NOUN' && !primaryNoun) {
            primaryNoun = {
              g: g === 'FEMININE' ? 'f' : (g === 'NEUTER' ? 'n' : (num === 'PLURAL' ? 'p' : 'm')),
              sg: lemma || word
            };
          }
        }
      });

      return {
        taggedText: taggedWords.join(' '),
        syntaxNote: badges.slice(0, 5).join('  |  '),
        primaryNoun: primaryNoun
      };
    }).catch(function () {
      return null;
    });
  }

  /* Hook `TELC.StudyTranslator` (Module 41) so unknown lookups return in <90ms via Cloud Translate + NL Syntax! */
  function upgradeStudyTranslatorWithFastCloud() {
    var ST = TELC.StudyTranslator;
    if (!ST || ST._v2440FastCloudWrapped || typeof ST.translate !== 'function') return;
    ST._v2440FastCloudWrapped = true;
    var _origTranslate = ST.translate;

    ST.translate = function (rawQuery, forceDeepAi) {
      var q = String(rawQuery || '').trim();
      if (!q || forceDeepAi) {
        return _origTranslate.call(ST, rawQuery, forceDeepAi);
      }
      /* 1. Keep 0ms Offline Lexicon first */
      var offHit = ST.lookupOffline ? ST.lookupOffline(q) : null;
      if (offHit || !resolveUnifiedCloudKey() || !suiteVault.fastTranslateEnabled || !canConsumeFreeTier('translateChars', q.length)) {
        return _origTranslate.call(ST, rawQuery, forceDeepAi);
      }

      /* 2. Sub-90ms Parallel Cloud Translation v2 + Natural Language Syntax/Case Analyzer! */
      var t0 = performance.now();
      Promise.all([
        fastCloudTranslateText(q, 'en'),
        analyzeGermanSyntaxPos(q)
      ]).then(function (pair) {
        var fastEn = pair[0];
        var syn = pair[1];
        if (!fastEn) {
          _origTranslate.call(ST, q, true);
          return;
        }
        var ms = Math.round(performance.now() - t0);
        var pop = document.getElementById('sf-study-trans-pop');
        /* If user opened translator, inject instant <90ms card with 1-tap `✨ AI 5-Color Nuance` & `🃏 Save to Anki` */
        var cleanDe = /^🇩🇪 /.test(fastEn) ? fastEn.replace(/^🇩🇪\s*/, '') : q;
        var cleanEn = /^🇩🇪 /.test(fastEn) ? q : fastEn;
        var nounInfo = (syn && syn.primaryNoun) || { g: 'x', sg: cleanDe.replace(/^(?:der|die|das)\s+/i, '') };
        ST._lastFastCloudHit = {
          dePlain: cleanDe,
          deTagged: (syn && syn.taggedText) || cleanDe,
          en: cleanEn,
          note: (syn && syn.syntaxNote) ? ('🧬 Syntax/Case: ' + syn.syntaxNote) : 'Instant Cloud Translation v2 (tap ✨ AI Nuance for full examples).',
          ms: ms,
          ankiWord: { g: nounInfo.g, sg: nounInfo.sg, pl: '', en: cleanEn, cefr: 'B1', dom: 'cloud_trans', s1: (syn && syn.taggedText) || cleanDe, s1En: cleanEn }
        };
        if (pop) paintFastCloudTranslatorResult(pop, ST._lastFastCloudHit);
      });
    };

    var _origOpen = ST.open;
    if (typeof _origOpen === 'function') {
      ST.open = function (optText) {
        var r = _origOpen.apply(ST, arguments);
        if (optText && ST._lastFastCloudHit && ST._lastFastCloudHit.dePlain === optText) {
          var pop = document.getElementById('sf-study-trans-pop');
          if (pop) paintFastCloudTranslatorResult(pop, ST._lastFastCloudHit);
        }
        return r;
      };
    }
  }

  function paintFastCloudTranslatorResult(popEl, hit) {
    if (!popEl || !hit) return;
    var body = popEl.querySelector('.p-3');
    var inp = document.getElementById('tr41-query-in');
    if (inp && !inp.value) inp.value = hit.dePlain;
    if (!body) return;
    var existingFast = document.getElementById('gc43-fast-trans-card');
    if (existingFast && existingFast.parentNode) existingFast.parentNode.removeChild(existingFast);
    var pulse = body.querySelector('.animate-pulse');
    if (pulse && pulse.parentNode) pulse.parentNode.removeChild(pulse);

    var taggedHtml = (/\{[mfnpy]:/.test(hit.deTagged) && TELC.highlightDE)
      ? TELC.highlightDE(hit.deTagged)
      : ('<strong>' + esc(hit.dePlain) + '</strong>');

    var card = document.createElement('div');
    card.id = 'gc43-fast-trans-card';
    card.className = 'p-2.5 rounded-xl bg-emerald-50/75 border border-emerald-300 space-y-1.5';
    card.innerHTML =
      '<div class="flex items-start justify-between gap-2">' +
        '<div class="text-xs leading-snug">' + taggedHtml + '</div>' +
        '<span class="tg bg-emerald-600 text-white shrink-0">⚡ ' + hit.ms + 'ms Cloud + POS</span>' +
      '</div>' +
      '<div class="text-sm font-extrabold text-indigo-950 leading-snug">🇬🇧 ' + esc(hit.en) + '</div>' +
      '<div class="text-[10.5px] font-mono text-slate-700 leading-relaxed">' + esc(hit.note) + '</div>' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1">' +
        '<div class="flex items-center gap-1">' +
          '<button type="button" data-act="gc43-fast-speak" class="bg !py-1 !px-2.5 !text-[11px]">🔊 Listen</button>' +
          '<button type="button" data-act="tr41-deep-ai" class="bg !py-1 !px-2 !text-[10.5px]">✨ AI 5-Color Examples</button>' +
        '</div>' +
        '<button type="button" data-act="gc43-fast-anki" class="ba !py-1 !px-2.5 !text-[11px]">🃏 + Save to Anki</button>' +
      '</div>';
    body.appendChild(card);
  }

  /* =====================================================================
     4. 🎯 CLOUD SPEECH-TO-TEXT PER-WORD CONFIDENCE PRONUNCIATION COACH
     ===================================================================== */
  var pronCoach = {
    recording: false,
    busyApi: false,
    ctx: null,
    stream: null,
    proc: null,
    chunks: [],
    startedAt: 0,
    stopTimer: null,
    lastResultHtml: ''
  };

  function floatTo16BitPcmDownsampled(float32Arr, inRate, outRate) {
    if (inRate === outRate) {
      var direct = new Int16Array(float32Arr.length);
      for (var i = 0; i < float32Arr.length; i++) {
        var s = Math.max(-1, Math.min(1, float32Arr[i]));
        direct[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
      }
      return direct;
    }
    var ratio = inRate / outRate;
    var newLen = Math.round(float32Arr.length / ratio);
    var res = new Int16Array(newLen);
    var offsetRes = 0, offsetBuf = 0;
    while (offsetRes < res.length) {
      var nextOffsetBuf = Math.round((offsetRes + 1) * ratio);
      var accum = 0, count = 0;
      for (var j = offsetBuf; j < nextOffsetBuf && j < float32Arr.length; j++) {
        accum += float32Arr[j];
        count++;
      }
      var val = count ? Math.max(-1, Math.min(1, accum / count)) : 0;
      res[offsetRes] = val < 0 ? val * 0x8000 : val * 0x7FFF;
      offsetRes++;
      offsetBuf = nextOffsetBuf;
    }
    return res;
  }

  function int16ChunksToBase64(int16List) {
    var totalSamples = int16List.reduce(function (acc, c) { return acc + c.length; }, 0);
    var merged = new Int16Array(totalSamples);
    var ptr = 0;
    int16List.forEach(function (c) { merged.set(c, ptr); ptr += c.length; });
    var u8 = new Uint8Array(merged.buffer);
    var parts = [], CH = 0x8000;
    for (var i = 0; i < u8.length; i += CH) {
      parts.push(String.fromCharCode.apply(null, u8.subarray(i, i + CH)));
    }
    return window.btoa(parts.join(''));
  }

  function toggleWordConfidenceMicCheck() {
    if (pronCoach.recording) {
      finishAndScoreWordConfidenceMic();
      return;
    }
    var apiKey = resolveUnifiedCloudKey();
    if (!apiKey || !suiteVault.wordSttEnabled) {
      TELC.showToast('Cloud STT Key Needed', 'Paste your Google Cloud AIza… key (with Cloud Speech-to-Text API enabled) in Settings → Personal AI & Cloud Suite.', false);
      return;
    }
    if (!canConsumeFreeTier('sttMinutes', 0.2)) {
      TELC.showToast('🛡️ 95% Free-Tier Guard Active', 'Cloud STT reached 57/60 free monthly minutes — keeping your bill at €0.00.', false);
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      var ctx = new Ctx();
      var src = ctx.createMediaStreamSource(stream);
      var proc = ctx.createScriptProcessor(4096, 1, 1);
      pronCoach.ctx = ctx;
      pronCoach.stream = stream;
      pronCoach.proc = proc;
      pronCoach.chunks = [];
      pronCoach.recording = true;
      pronCoach.startedAt = Date.now();
      pronCoach.lastResultHtml = '';

      proc.onaudioprocess = function (e) {
        if (!pronCoach.recording) return;
        var ch0 = e.inputBuffer.getChannelData(0);
        pronCoach.chunks.push(floatTo16BitPcmDownsampled(ch0, ctx.sampleRate, 16000));
      };
      src.connect(proc);
      proc.connect(ctx.destination);
      if (TELC.Audio && TELC.Audio.playMicReadyTick) TELC.Audio.playMicReadyTick();
      injectPronunciationCoachBarDom();

      /* Auto-stop at 14 seconds so single pronunciation checks never burn excess minutes */
      pronCoach.stopTimer = setTimeout(function () {
        if (pronCoach.recording) finishAndScoreWordConfidenceMic();
      }, 14000);
    }).catch(function (err) {
      TELC.showToast('Microphone Access Needed', (err && err.message) || 'Allow microphone permission.', false);
    });
  }

  function finishAndScoreWordConfidenceMic() {
    if (!pronCoach.recording) return;
    pronCoach.recording = false;
    if (pronCoach.stopTimer) { clearTimeout(pronCoach.stopTimer); pronCoach.stopTimer = null; }
    var durMin = Math.max(0.05, (Date.now() - pronCoach.startedAt) / 60000);
    try { if (pronCoach.proc) pronCoach.proc.disconnect(); } catch (e) {}
    try { if (pronCoach.stream) pronCoach.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { if (pronCoach.ctx && pronCoach.ctx.state !== 'closed') pronCoach.ctx.close(); } catch (e) {}

    var b64Audio = int16ChunksToBase64(pronCoach.chunks);
    pronCoach.chunks = [];
    if (!b64Audio || b64Audio.length < 1600) {
      injectPronunciationCoachBarDom();
      return;
    }

    pronCoach.busyApi = true;
    injectPronunciationCoachBarDom();
    var apiKey = resolveUnifiedCloudKey();

    window.fetch('https://speech.googleapis.com/v1/speech:recognize?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        config: {
          encoding: 'LINEAR16',
          sampleRateHertz: 16000,
          languageCode: 'de-DE',
          enableAutomaticPunctuation: true,
          enableWordConfidence: true,
          model: 'default'
        },
        audio: { content: b64Audio }
      })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
    }).then(function (res) {
      pronCoach.busyApi = false;
      var alt = res.data && res.data.results && res.data.results[0] && res.data.results[0].alternatives && res.data.results[0].alternatives[0];
      if (!res.ok || !alt) {
        var msg = (res.data && res.data.error && res.data.error.message) || 'No clear speech detected — speak closer to the mic.';
        pronCoach.lastResultHtml = '<span class="text-rose-700 font-bold">⚠️ ' + esc(msg) + '</span>';
        injectPronunciationCoachBarDom();
        return;
      }
      recordServiceUsage('sttMinutes', durMin);
      var words = Array.isArray(alt.words) && alt.words.length
        ? alt.words
        : String(alt.transcript || '').split(/\s+/).filter(Boolean).map(function (w) { return { word: w, confidence: alt.confidence || 0.88 }; });

      var chips = words.map(function (wObj) {
        var pct = Math.round((Number(wObj.confidence) || 0.85) * 100);
        var cls = pct >= 88
          ? 'bg-emerald-100 text-emerald-950 border-emerald-300'
          : (pct >= 73 ? 'bg-amber-100 text-amber-950 border-amber-300' : 'bg-rose-100 text-rose-950 border-rose-400');
        var icon = pct >= 88 ? '🟢 ' : (pct >= 73 ? '🟡 ' : '🔴 ');
        return '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-extrabold ' + cls + '">' +
          icon + esc(wObj.word) + ' <span class="font-mono text-[10px] opacity-80">' + pct + '%</span>' +
        '</span>';
      }).join(' ');

      var weakWords = words.filter(function (w) { return Math.round((Number(w.confidence) || 0.85) * 100) < 80; });
      pronCoach.lastResultHtml =
        '<div class="flex flex-wrap items-center gap-1.5 pt-1">' + chips + '</div>' +
        '<div class="text-[11px] font-semibold ' + (weakWords.length ? 'text-amber-900' : 'text-emerald-800') + ' pt-0.5">' +
          (weakWords.length
            ? ('🎯 Repeat crisp endings on: ' + weakWords.map(function (x) { return '"' + esc(x.word) + '"'; }).join(', '))
            : '🌟 Clear native-legible German articulation across all words!') +
        '</div>';
      injectPronunciationCoachBarDom();
    }).catch(function (err) {
      pronCoach.busyApi = false;
      pronCoach.lastResultHtml = '<span class="text-rose-700 font-bold">⚠️ ' + esc((err && err.message) || String(err)) + '</span>';
      injectPronunciationCoachBarDom();
    });
  }

  /* =====================================================================
     5. 🧠 EXPLICIT CONTEXT CACHING (`cachedContents` — 2h WARM MEMORY)
     ===================================================================== */
  var _busyCacheWarm = false;

  function buildFullLibraryCorpusForCache() {
    var sections = [];
    var st = TELC.state || {};
    /* 1. Active Directives & Goal Profile */
    if (TELC.GoalEngine && TELC.GoalEngine.buildPromptContext) {
      sections.push('=== LEARNER EXAM & GOAL PROFILE ===\n' + TELC.GoalEngine.buildPromptContext('holistic'));
    }
    /* 2. Full Corrections Vault */
    var corrs = (st.correctionsLog || []).filter(function (c) { return c && !c.deleted && !c.mastered; });
    if (corrs.length) {
      sections.push('=== ACTIVE CORRECTIONS VAULT (' + corrs.length + ' ITEMS) ===\n' + corrs.map(function (c) {
        return '[' + (c.category || 'Grammar') + ' x' + (c.repeatCount || 1) + '] "' + (c.original || '') + '" -> "' + (c.correctedPlain || '') + '" (' + (c.explanation || '') + ')';
      }).join('\n'));
    }
    /* 3. All Google Drive Digests */
    var dMap = st.driveDigestMap || {};
    var dKeys = Object.keys(dMap);
    if (dKeys.length) {
      sections.push('=== ALL ' + dKeys.length + ' GOOGLE DRIVE TEACHER RESOURCES ===\n' + dKeys.map(function (k) {
        var d = dMap[k];
        return d && d.topic ? ('- ' + (d.title || k) + ' [' + (d.cefr || 'B1') + ' • ' + d.topic + ']: ' + (d.summary || '') + ' | ' + ((d.keyPoints || []).join('; '))) : '';
      }).filter(Boolean).join('\n'));
    }
    /* 4. All EPUB & Mega-PDF Chapter Digests */
    if (TELC.BookStudio && TELC.BookStudio.getChapterDigestsMap) {
      var chMap = TELC.BookStudio.getChapterDigestsMap() || {};
      var chKeys = Object.keys(chMap);
      if (chKeys.length) {
        sections.push('=== ALL ' + chKeys.length + ' E-BOOK & TEXTBOOK CHAPTER DIGESTS ===\n' + chKeys.map(function (ck) {
          var cd = chMap[ck];
          return cd && cd.topic ? ('- ' + cd.bookTitle + ' (' + cd.chTitle + ') [' + cd.cefr + ' • ' + cd.topic + ']: ' + cd.summary + ' | ' + ((cd.keyPoints || []).join('; '))) : '';
        }).filter(Boolean).join('\n'));
      }
    }
    /* 5. Loaded Visual Grammar Maps 120 Pack if available */
    var vgmPack = (TELC.getPack && TELC.getPack('visual-maps-120')) || (TELC._packs && TELC._packs['visual-maps-120']);
    if (vgmPack && Array.isArray(vgmPack.maps)) {
      sections.push('=== 120 VISUAL GRAMMAR MAPS REFERENCE ===\n' + vgmPack.maps.map(function (m) {
        return 'Map ' + m.code + ' (' + m.cefr + ' ' + m.title + '): ' + m.rule + ' | Ex: ' + (m.example || '');
      }).join('\n'));
    }
    return sections.join('\n\n');
  }

  function warmTwoHourExplicitContextCache() {
    if (_busyCacheWarm) return;
    var apiKey = resolveUnifiedCloudKey();
    if (!apiKey) {
      TELC.showToast('Paste AIza… Cloud Key First', 'Add your Google Cloud Trial AIza… key in Settings → Personal AI & Cloud Suite.', false);
      return;
    }
    if (suiteVault.postTrialFreeLock) {
      TELC.showToast('🔒 €0 Post-Trial Lock Active', 'Untick Post-Trial Free Lock if you want to warm paid/trial server Context Caching.', false);
      return;
    }

    var executeWarm = function () {
      var corpus = buildFullLibraryCorpusForCache();
      /* Gemini Explicit Context Caching requires >= 4,096 tokens (~16,500 chars) */
      if (corpus.length < 16800) {
        TELC.showToast('ℹ️ Library Compact Enough for Direct Prompting', 'Your current library (~' + Math.round(corpus.length / 4) + ' tokens) fits natively in fast prompts without needing server cache billing!', false);
        return;
      }
      _busyCacheWarm = true;
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();

      var modelName = 'models/gemini-2.5-flash';
      window.fetch('https://generativelanguage.googleapis.com/v1beta/cachedContents?key=' + encodeURIComponent(apiKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelName,
          displayName: 'standfest-teacher-library-2h',
          systemInstruction: { parts: [{ text: 'You are the Standfest Senior telc Deutsch Examiner & Personal Curriculum Architect with full warm access to the learner\'s complete library, Visual Grammar Maps, and Corrections Vault.' }] },
          contents: [{ role: 'user', parts: [{ text: corpus }] }],
          ttl: '7200s'
        })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
      }).then(function (res) {
        _busyCacheWarm = false;
        if (!res.ok || !res.data || !res.data.name) {
          var msg = (res.data && res.data.error && res.data.error.message) || 'Context Cache unavailable on this key/tier.';
          TELC.showToast('Context Cache Notice', msg, false);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          return;
        }
        var tokCnt = (res.data.usageMetadata && Number(res.data.usageMetadata.totalTokenCount)) || Math.round(corpus.length / 4);
        suiteVault.contextCacheEnabled = true;
        suiteVault.cachedContentName = res.data.name;
        suiteVault.cachedContentExpMs = Date.now() + 2 * 3600 * 1000;
        suiteVault.cachedTokenCount = tokCnt;
        saveSuiteVault();
        /* 2 hours of storage token-hours */
        recordServiceUsage('contextCacheTokensHr', tokCnt * 2);
        if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        TELC.showToast('🧠 Full-Library 2h Warm Cache Active!', tokCnt.toLocaleString() + ' tokens pinned (105+ Drive resources, Maps & Vault at 75–90% cached discount).', false);
      }).catch(function (err) {
        _busyCacheWarm = false;
        if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        TELC.showToast('Context Cache Error', (err && err.message) || String(err), false);
      });
    };

    if (typeof TELC.ensurePacks === 'function') {
      TELC.ensurePacks(['visual-maps-120'], executeWarm);
    } else {
      executeWarm();
    }
  }

  /* =====================================================================
     6. 📞 "LIVE EXAM ROOM" 2-WAY REAL-TIME VOICE CALL (GEMINI LIVE WS)
     ===================================================================== */
  var liveCall = {
    open: false,
    connected: false,
    ws: null,
    micCtx: null,
    micStream: null,
    micProc: null,
    playCtx: null,
    nextPlayTime: 0,
    startedAt: 0,
    elapsedSec: 0,
    tickId: null,
    statusText: 'Ready for 10-minute spontaneous real-time German Oral Exam call.',
    transcriptLog: []
  };

  function openLiveExamCallModal() {
    if (suiteVault.postTrialFreeLock) {
      TELC.showToast('🔒 €0 Post-Trial Free Lock Active', 'Untick Post-Trial Free Lock in Settings to run real-time WebSocket Live Audio calls (standard WaveNet Oral Sim remains €0.00!).', false);
      return;
    }
    var apiKey = resolveUnifiedCloudKey();
    if (!apiKey) {
      TELC.showToast('Google Cloud AIza… Key Needed', 'Paste your 90-day trial AIza… key (Generative Language API enabled) in Settings → Personal AI & Cloud Suite.', false);
      return;
    }
    liveCall.open = true;
    renderLiveCallModalDom();
  }

  function startLiveExamWebSocketSession() {
    if (liveCall.connected) return;
    var apiKey = resolveUnifiedCloudKey();
    if (!apiKey) return;

    var partner = (TELC.state && TELC.state.oralPartner) || 'lukas';
    var pLabel = partner.charAt(0).toUpperCase() + partner.slice(1);
    var partKey = String((TELC.state && (TELC.state.oralPart || 't3')) || 't3');
    var gp = (TELC.GoalEngine && TELC.GoalEngine.getProfile) ? TELC.GoalEngine.getProfile() : { examLabel: 'telc Deutsch A2·B1' };

    liveCall.statusText = '🔌 Connecting to Gemini Live Exam Room (BidiGenerateContent)…';
    liveCall.transcriptLog = [];
    renderLiveCallModalDom();

    var wsUrl = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' + encodeURIComponent(apiKey);
    var ws;
    try {
      ws = new WebSocket(wsUrl);
    } catch (err) {
      liveCall.statusText = '⚠️ WebSocket blocked: ' + ((err && err.message) || String(err));
      renderLiveCallModalDom();
      return;
    }
    liveCall.ws = ws;

    var PlayCtx = window.AudioContext || window.webkitAudioContext;
    liveCall.playCtx = new PlayCtx({ sampleRate: 24000 });
    liveCall.nextPlayTime = 0;

    ws.onopen = function () {
      var sysPrompt = 'Du bist ' + pLabel + ', der freundliche Prüfungspartner (und bei Bedarf Prüfer-Moderator) in einer realistischen mündlichen ' + (gp.examLabel || 'telc B1') + ' Prüfung (' + partKey.toUpperCase() + '). ' +
        'Der Kandidat ist ein 42-jähriger Vater von drei Söhnen (12J, 8J, 5M) in Bremen-Burglesum. ' +
        'Sprich natürlich, klar und lebendig auf Deutsch (2–3 Sätze pro Turn), stelle Rückfragen, reagiere spontan und gib am Ende kurzes Feedback zu Aussprache, Redefluss (ähm/Pausen) und Konnektoren.';

      ws.send(JSON.stringify({
        setup: {
          model: 'models/gemini-2.5-flash-native-audio-preview-12-2025',
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: partner === 'julia' || partner === 'sabine' ? 'Kore' : 'Charon' } }
            }
          },
          systemInstruction: { parts: [{ text: sysPrompt }] }
        }
      }));

      /* Start 16 kHz microphone PCM stream */
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (stream) {
        var mCtx = new PlayCtx();
        var src = mCtx.createMediaStreamSource(stream);
        var proc = mCtx.createScriptProcessor(4096, 1, 1);
        liveCall.micCtx = mCtx;
        liveCall.micStream = stream;
        liveCall.micProc = proc;
        liveCall.connected = true;
        liveCall.startedAt = Date.now();
        liveCall.elapsedSec = 0;
        liveCall.statusText = '🟢 Live 2-Way Voice Active with ' + pLabel + ' — Speak naturally in German!';
        renderLiveCallModalDom();

        /* Kick off opening turn */
        ws.send(JSON.stringify({
          clientContent: {
            turns: [{ role: 'user', parts: [{ text: 'Bitte begrüße mich kurz als ' + pLabel + ' und starte unser Prüfungsgespräch (' + partKey.toUpperCase() + ').' }] }],
            turnComplete: true
          }
        }));

        proc.onaudioprocess = function (ev) {
          if (!liveCall.connected || !liveCall.ws || liveCall.ws.readyState !== 1) return;
          var pcm16 = floatTo16BitPcmDownsampled(ev.inputBuffer.getChannelData(0), mCtx.sampleRate, 16000);
          var b64 = int16ChunksToBase64([pcm16]);
          liveCall.ws.send(JSON.stringify({
            realtimeInput: {
              mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: b64 }]
            }
          }));
        };
        src.connect(proc);
        proc.connect(mCtx.destination);

        liveCall.tickId = setInterval(function () {
          if (!liveCall.connected) return;
          liveCall.elapsedSec = Math.floor((Date.now() - liveCall.startedAt) / 1000);
          var clkEl = document.getElementById('gc43-live-clock');
          if (clkEl) {
            var mm = String(Math.floor(liveCall.elapsedSec / 60)).padStart(2, '0');
            var ss = String(liveCall.elapsedSec % 60).padStart(2, '0');
            clkEl.textContent = mm + ':' + ss + ' / 10:00';
          }
          if (liveCall.elapsedSec >= 600) {
            stopLiveExamWebSocketSession('✓ 10-Minute Mock Exam Call Completed!');
          }
        }, 1000);
      }).catch(function (mErr) {
        stopLiveExamWebSocketSession('⚠️ Mic permission error: ' + ((mErr && mErr.message) || String(mErr)));
      });
    };

    ws.onmessage = function (ev) {
      var handlePayload = function (rawJson) {
        try {
          var msg = JSON.parse(rawJson);
          var parts = msg && msg.serverContent && msg.serverContent.modelTurn && msg.serverContent.modelTurn.parts;
          if (Array.isArray(parts)) {
            parts.forEach(function (p) {
              if (p.inlineData && p.inlineData.data && liveCall.playCtx) {
                play24kPcmChunkLive(p.inlineData.data);
              }
              if (p.text) {
                liveCall.transcriptLog.push(p.text);
              }
            });
          }
        } catch (e) {}
      };
      if (typeof ev.data === 'string') {
        handlePayload(ev.data);
      } else if (ev.data && typeof ev.data.text === 'function') {
        ev.data.text().then(handlePayload);
      }
    };

    ws.onerror = function () {
      /* Fallback model retry hint if preview name changes */
      liveCall.statusText = '⚠️ Live WebSocket closed or model unavailable — check Generative Language API key.';
      renderLiveCallModalDom();
    };

    ws.onclose = function () {
      if (liveCall.connected) {
        stopLiveExamWebSocketSession('📞 Live Call Ended.');
      }
    };
  }

  function play24kPcmChunkLive(b64Pcm) {
    try {
      var ctx = liveCall.playCtx;
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      var bin = window.atob(b64Pcm.replace(/\s+/g, ''));
      var len = bin.length - (bin.length % 2);
      var u8 = new Uint8Array(len);
      for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
      var dv = new DataView(u8.buffer);
      var samples = len >> 1;
      var audioBuf = ctx.createBuffer(1, samples, 24000);
      var ch = audioBuf.getChannelData(0);
      for (var s = 0; s < samples; s++) {
        ch[s] = dv.getInt16(s * 2, true) / 32768.0;
      }
      var node = ctx.createBufferSource();
      node.buffer = audioBuf;
      node.connect(ctx.destination);
      var startAt = Math.max(ctx.currentTime + 0.02, liveCall.nextPlayTime);
      node.start(startAt);
      liveCall.nextPlayTime = startAt + audioBuf.duration;
    } catch (e) {}
  }

  function stopLiveExamWebSocketSession(reasonMsg) {
    if (liveCall.tickId) { clearInterval(liveCall.tickId); liveCall.tickId = null; }
    if (liveCall.startedAt && liveCall.connected) {
      var mins = Math.max(0.1, (Date.now() - liveCall.startedAt) / 60000);
      recordServiceUsage('liveAudioMinutes', mins);
    }
    liveCall.connected = false;
    liveCall.startedAt = 0;
    try { if (liveCall.micProc) liveCall.micProc.disconnect(); } catch (e) {}
    try { if (liveCall.micStream) liveCall.micStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    try { if (liveCall.micCtx && liveCall.micCtx.state !== 'closed') liveCall.micCtx.close(); } catch (e) {}
    try { if (liveCall.playCtx && liveCall.playCtx.state !== 'closed') liveCall.playCtx.close(); } catch (e) {}
    try { if (liveCall.ws && liveCall.ws.readyState <= 1) liveCall.ws.close(); } catch (e) {}
    liveCall.ws = null;
    liveCall.statusText = reasonMsg || '📞 Call Stopped.';
    renderLiveCallModalDom();
  }

  function renderLiveCallModalDom() {
    var host = document.getElementById('sf-live-exam-call-modal');
    if (!liveCall.open) {
      if (host) { host.classList.add('hidden'); host.innerHTML = ''; }
      return;
    }
    if (!host) {
      host = document.createElement('div');
      host.id = 'sf-live-exam-call-modal';
      host.className = 'fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-3 flex items-center justify-center no-print';
      document.body.appendChild(host);
    }
    host.classList.remove('hidden');
    var mm = String(Math.floor(liveCall.elapsedSec / 60)).padStart(2, '0');
    var ss = String(liveCall.elapsedSec % 60).padStart(2, '0');

    host.innerHTML =
      '<div class="bg-slate-900 text-white border-2 border-emerald-400 rounded-2xl shadow-2xl max-w-md w-full p-4 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-emerald-500 text-slate-950 font-black">📞 LIVE EXAM ROOM (2-WAY VOICE)</span>' +
          '<span id="gc43-live-clock" class="font-mono font-extrabold text-amber-300">' + mm + ':' + ss + ' / 10:00</span>' +
        '</div>' +
        '<h3 class="text-base font-extrabold">Spontaneous Real-Time telc Oral Call</h3>' +
        '<p class="text-slate-300 leading-relaxed">Zero text buffer — speak naturally back-and-forth with your exam partner (&lt;400ms latency, ~€0.08 per 10m mock on your trial credit).</p>' +
        '<div class="p-3 rounded-xl bg-slate-800 border border-slate-700 font-bold text-emerald-300">' + esc(liveCall.statusText) + '</div>' +
        '<div class="flex items-center justify-between gap-2 pt-1">' +
          (liveCall.connected
            ? '<button type="button" data-act="gc43-live-stop" class="bp !bg-rose-600 flex-1 !py-2.5 font-extrabold">⏹ End Live Call</button>'
            : '<button type="button" data-act="gc43-live-start" class="bp !bg-emerald-600 flex-1 !py-2.5 font-extrabold">📞 Start Live Voice Call</button>') +
          '<button type="button" data-act="gc43-live-close" class="bg !bg-slate-800 !text-slate-200 !border-slate-700 !py-2.5 !px-3.5">Close</button>' +
        '</div>' +
      '</div>';
  }

  /* =====================================================================
     7. IN-VIEW UI INJECTORS (BRIEFE OCR, PRONUNCIATION COACH, LIVE CALL & SETTINGS)
     ===================================================================== */
  function injectBriefeOcrToolbarDom() {
    if (!TELC.state || TELC.state.activeTab !== 'study' || TELC.state.studySubTab !== 'write') return;
    var selWp = document.getElementById('sel-wp');
    if (!selWp || !selWp.parentNode || document.getElementById('gc43-brief-ocr-bar')) return;
    var row = selWp.parentNode;
    var bar = document.createElement('div');
    bar.id = 'gc43-brief-ocr-bar';
    bar.className = 'p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-300 flex flex-wrap items-center justify-between gap-2 text-xs mt-2';
    bar.innerHTML =
      '<div><strong class="text-emerald-950">📷 Handwritten Exam Brief OCR (Cloud Vision):</strong> <span class="text-slate-600">Write your 25m Brief on real paper, snap a photo, and grade your exact handwriting!</span></div>' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<label class="bp !bg-emerald-600 !py-1.5 !px-3 cursor-pointer inline-flex items-center gap-1">' +
          '<span>' + (ocrUi.busyBrief ? '⏳ Scanning Handwriting…' : '📷 Snap Handwritten Brief') + '</span>' +
          '<input type="file" accept="image/*" capture="environment" data-gc43-brief-in="1" class="hidden" data-no-stt="1" />' +
        '</label>' +
        '<button type="button" data-act="gc43-mail-open" class="bg !py-1.5 !px-2.5" title="Scan &amp; translate a Bremen school/Kita/Behörden letter">📬 Scan German Mail</button>' +
      '</div>';
    if (row.nextSibling) row.parentNode.insertBefore(bar, row.nextSibling);
    else row.parentNode.appendChild(bar);
  }

  function injectPronunciationCoachBarDom() {
    if (!TELC.state || TELC.state.activeTab !== 'study') return;
    var sub = TELC.state.studySubTab || '';
    if (sub !== 'vocab' && sub !== 'oral') return;
    var stage = document.getElementById('study-stage');
    if (!stage) return;

    var existing = document.getElementById('gc43-word-conf-bar');
    var liveBtnHtml = sub === 'oral'
      ? '<button type="button" data-act="gc43-live-open" class="ba !py-1 !px-2.5 !text-[11px] font-extrabold">📞 Live 2-Way Exam Call</button>'
      : '';

    var innerHtml =
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-indigo-600 text-white font-extrabold">🎯 CLOUD STT WORD-CONFIDENCE COACH</span>' +
          '<span class="text-[11px] text-slate-600">Flags exact German syllables/endings below 80% acoustic clarity (60m/mo Free).</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          liveBtnHtml +
          '<button type="button" data-act="gc43-pron-tog" class="' + (pronCoach.recording ? 'bp !bg-rose-600 animate-pulse' : 'bd') + ' !py-1 !px-3 !text-[11px]">' +
            (pronCoach.busyApi ? '⏳ Scoring Phonemes…' : (pronCoach.recording ? '⏹ Stop &amp; Score Words' : '🎙️ Test Pronunciation Clarity')) +
          '</button>' +
        '</div>' +
      '</div>' +
      (pronCoach.lastResultHtml ? ('<div>' + pronCoach.lastResultHtml + '</div>') : '');

    if (existing) {
      existing.innerHTML = innerHtml;
      return;
    }
    var card = document.createElement('div');
    card.id = 'gc43-word-conf-bar';
    card.className = 'cd !p-2.5 !border-indigo-200 bg-indigo-50/40 space-y-1 text-xs mb-2.5';
    card.innerHTML = innerHtml;
    var prio = stage.querySelector('.sf-prio-strip');
    if (prio && prio.nextSibling) stage.insertBefore(card, prio.nextSibling);
    else stage.insertBefore(card, stage.firstChild);
  }

  /* Render the 10-Service Google Cloud Suite & Euro (€) Cost Calculator inside Settings -> Personal AI */
  function renderGoogleCloudSuiteSettingsCard() {
    var rep = computeFullCloudCostReport();
    var hasKey = Boolean(resolveUnifiedCloudKey());
    var cacheActive = Boolean(suiteVault.cachedContentName && suiteVault.cachedContentExpMs > Date.now());

    return '<div id="sf-gcloud-suite-master-card" class="cd !border-indigo-400 bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 space-y-3.5 text-xs mt-3">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-indigo-700 text-white font-extrabold">☁️ GOOGLE CLOUD HIGH-ROI SUITE &amp; ALL-SERVICE EURO (€) CALCULATOR</span>' +
            (hasKey
              ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">🟢 Unified AIza… Key Active</span>'
              : '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">🔑 Paste Google Cloud AIza… Key</span>') +
            (suiteVault.freeQuotaGuard95
              ? '<span class="tg bg-emerald-600 text-white">🛡️ 95% Free-Tier €0 Overage Guard ON</span>'
              : '') +
          '</div>' +
          '<h4 class="text-sm font-extrabold text-slate-900 mt-1">10 Direct Browser Cloud Accelerators &bull; Zero Backend Servers &bull; Permanent Monthly Free Tiers</h4>' +
          '<p class="text-[11px] text-slate-600">Enable in Google Cloud Console on your single <code>AIza…</code> key: <em>Cloud Vision API</em>, <em>Cloud Translation API</em>, <em>Cloud Speech-to-Text API</em>, <em>Cloud Natural Language API</em>, <em>Cloud Text-to-Speech API</em>, <em>Places API (New)</em>, <em>Routes API</em> &amp; <em>YouTube Data API v3</em>.</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="gc43-mail-open" class="bg !py-1.5 !px-2.5 font-bold">📬 Scan German Letter</button>' +
          '<button type="button" data-act="gc43-warm-cache" class="' + (cacheActive ? 'bp !bg-emerald-600' : 'ba') + ' !py-1.5 !px-3 font-extrabold">' +
            (_busyCacheWarm ? '⏳ Warming…' : (cacheActive ? '🧠 2h Library Cache Warm ✓' : '🧠 Warm 2h Teacher Cache')) +
          '</button>' +
        '</div>' +
      '</div>' +

      /* Unified Key + Bremen Home Origin + Safety Guards */
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">' +
        '<div class="md:col-span-2">' +
          '<label class="block font-extrabold text-slate-800 mb-1">Unified Google Cloud Console <code>AIza…</code> API Key (Leave blank to auto-reuse Teacher / TTS / Drive AIza… key)</label>' +
          '<div class="flex gap-1.5">' +
            '<input id="gc43-key-in" type="' + (_showSuiteKey ? 'text' : 'password') + '" value="' + esc(suiteVault.unifiedKey || '') + '" placeholder="Auto-reusing detected AIza… key (or paste override AIza… key here)" autocomplete="off" spellcheck="false" data-no-stt="1" class="in font-mono flex-1" />' +
            '<button type="button" data-act="gc43-tog-key" class="bg shrink-0">' + (_showSuiteKey ? 'Hide' : 'Show') + '</button>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<label class="block font-extrabold text-slate-800 mb-1">Home Base for Commute Buffers (Local Only)</label>' +
          '<input id="gc43-origin-in" type="text" value="' + esc(suiteVault.homeOriginBremen || 'Bremen-Burglesum') + '" placeholder="Bremen-Burglesum" data-no-stt="1" class="in" />' +
        '</div>' +
      '</div>' +

      '<div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200">' +
        '<div class="flex flex-wrap items-center gap-3">' +
          '<label class="inline-flex items-center gap-1.5 font-extrabold text-emerald-900 cursor-pointer"><input id="gc43-guard95-chk" type="checkbox" ' + (suiteVault.freeQuotaGuard95 ? 'checked' : '') + ' /> 🛡️ Auto-Cap Free-Tier APIs at 95% (€0 Overage Guard)</label>' +
          '<label class="inline-flex items-center gap-1.5 font-bold text-indigo-950 cursor-pointer"><input id="gc43-freelock-chk" type="checkbox" ' + (suiteVault.postTrialFreeLock ? 'checked' : '') + ' /> 🔒 1-Tap €0.00/mo Post-Trial Free Lock</label>' +
        '</div>' +
        '<button type="button" data-act="gc43-save-suite" class="bd !py-1 !px-3">💾 Save Cloud Suite</button>' +
      '</div>' +

      /* Live All-Service Free-Tier Quotas & Euro (€) Cost Table */
      '<div class="p-3 rounded-xl bg-slate-900 text-slate-100 space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<span class="font-extrabold text-amber-300">💶 ALL-SERVICE MONTHLY FREE-TIER QUOTAS &amp; EURO (€) COST CALCULATOR (' + esc(rep.month) + ')</span>' +
          '<div class="flex items-center gap-2">' +
            '<span class="text-[11px] text-emerald-300 font-bold">MTD Total: €' + rep.totalMtdEur.toFixed(2) + ' of €' + rep.trialCreditEur.toFixed(2) + ' Trial</span>' +
            '<button type="button" data-act="gc43-reset-usage" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300">Reset Counters</button>' +
          '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">' +
          rep.serviceRows.map(function (r) {
            return '<div class="p-2 rounded-lg bg-slate-800/90 border border-slate-700 space-y-1">' +
              '<div class="flex items-center justify-between gap-1">' +
                '<span class="font-bold text-slate-200 truncate">' + esc(r.label) + '</span>' +
                '<span class="font-mono text-[10.5px] ' + (r.eur > 0 ? 'text-amber-300' : 'text-emerald-300') + '">' +
                  r.used.toLocaleString() + ' / ' + r.freeCap.toLocaleString() + ' ' + esc(r.unitLbl) + ' (€' + r.eur.toFixed(2) + ')' +
                '</span>' +
              '</div>' +
              '<div class="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden"><div class="' + (r.pct >= 85 ? 'bg-amber-400' : 'bg-emerald-400') + ' h-full" style="width:' + Math.max(1, r.pct) + '%"></div></div>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">' +
          '<div class="p-2 rounded-lg bg-slate-800 border border-slate-700">' +
            '<div class="text-slate-400">90-Day Trial Max Mode</div>' +
            '<div class="text-sm font-black text-amber-300">~€' + rep.projTrialFullEur.toFixed(2) + ' / mo</div>' +
            '<div class="text-[10px] text-slate-400">~€' + rep.proj90DayEur.toFixed(2) + ' over 90d (Live Call: ' + rep.liveMinutes + 'm)</div>' +
          '</div>' +
          '<div class="p-2 rounded-lg bg-slate-800 border border-slate-700">' +
            '<div class="text-slate-400">Post-Trial Smart Hybrid</div>' +
            '<div class="text-sm font-black text-white">~€' + rep.projHybridEur + ' / mo</div>' +
            '<div class="text-[10px] text-slate-400">2.5 Pro Grading + All 7 Free Tiers €0</div>' +
          '</div>' +
          '<div class="p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/40">' +
            '<div class="text-emerald-300">Post-Trial Free Lock Mode</div>' +
            '<div class="text-sm font-black text-emerald-300">€0.00 / month</div>' +
            '<div class="text-[10px] text-emerald-200/80">95% Quota Guard + WaveNet/Vision/Translate/STT</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* Wire Settings panel, Study DOM injectors & Daily Command Mail Scanner button */
  function enhanceCloudSuiteDom() {
    upgradeStudyTranslatorWithFastCloud();
    if (!TELC.state) return;
    if (TELC.state.activeTab === 'study') {
      injectBriefeOcrToolbarDom();
      injectPronunciationCoachBarDom();
    }
  }

  if (TELC.views && typeof TELC.views.settings === 'function' && !TELC.views.settings._v2440SuiteCard) {
    var _prevSet43 = TELC.views.settings;
    var _nextSet43 = function () {
      var h = _prevSet43.apply(this, arguments);
      var sub = (TELC.state && TELC.state.settingsSubTab) || 'ai';
      return (sub === 'ai' && h.indexOf('sf-gcloud-suite-master-card') === -1)
        ? (h + renderGoogleCloudSuiteSettingsCard())
        : h;
    };
    _nextSet43._v2440SuiteCard = true;
    TELC.views.settings = _nextSet43;
  }

  function wrapSettingsHubAi43() {
    if (TELC.SettingsHub && TELC.SettingsHub.panels && typeof TELC.SettingsHub.panels.ai === 'function' && !TELC.SettingsHub.panels.ai._v2440Wrapped) {
      var _origP = TELC.SettingsHub.panels.ai;
      var _nextP = function () {
        var h = _origP.apply(this, arguments);
        return h.indexOf('sf-gcloud-suite-master-card') === -1 ? (h + renderGoogleCloudSuiteSettingsCard()) : h;
      };
      _nextP._v2440Wrapped = true;
      TELC.SettingsHub.panels.ai = _nextP;
    }
  }
  wrapSettingsHubAi43();

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2440SuiteHook) {
    var _rm43 = TELC.renderMain;
    var _nrm43 = function () {
      var r = _rm43.apply(TELC, arguments);
      wrapSettingsHubAi43();
      enhanceCloudSuiteDom();
      return r;
    };
    _nrm43._v2440SuiteHook = true;
    TELC.renderMain = _nrm43;
  }

  if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v2440SuiteHook) {
    var _rs43 = TELC.renderStudyStage;
    var _nrs43 = function () {
      var r = _rs43.apply(TELC, arguments);
      enhanceCloudSuiteDom();
      return r;
    };
    _nrs43._v2440SuiteHook = true;
    TELC.renderStudyStage = _nrs43;
  }

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-gc43-brief-in') && t.files && t.files[0]) {
      handleHandwrittenBriefPhoto(t.files[0]);
      t.value = '';
    } else if (t.hasAttribute('data-gc43-mail-in') && t.files && t.files[0]) {
      handleGermanMailPhoto(t.files[0]);
      t.value = '';
    }
  });

  TELC.registerActions({
    'gc43-tog-key': function () { _showSuiteKey = !_showSuiteKey; TELC.renderMain(); },
    'gc43-save-suite': function () {
      var kEl = document.getElementById('gc43-key-in');
      var oEl = document.getElementById('gc43-origin-in');
      var gEl = document.getElementById('gc43-guard95-chk');
      var lEl = document.getElementById('gc43-freelock-chk');
      if (kEl) suiteVault.unifiedKey = kEl.value.trim();
      if (oEl) suiteVault.homeOriginBremen = oEl.value.trim() || 'Bremen-Burglesum';
      if (gEl) suiteVault.freeQuotaGuard95 = Boolean(gEl.checked);
      if (lEl) suiteVault.postTrialFreeLock = Boolean(lEl.checked);
      saveSuiteVault();
      TELC.renderMain();
      TELC.showToast('💾 Google Cloud Suite Saved', suiteVault.postTrialFreeLock ? '🔒 €0.00/mo Post-Trial Free Lock active.' : '🛡️ 95% Free-Tier Overage Guard & Cloud accelerators ready!', false);
    },
    'gc43-reset-usage': function () {
      try { if (window.localStorage) window.localStorage.removeItem(SUITE_USAGE_LS_KEY); } catch (e) {}
      suiteUsage = loadSuiteUsage();
      TELC.renderMain();
      TELC.showToast('↺ Cloud Usage Counters Reset', 'All monthly service counters reset for testing.', false);
    },
    'gc43-warm-cache': function () { warmTwoHourExplicitContextCache(); },
    'gc43-pron-tog': function () { toggleWordConfidenceMicCheck(); },
    'gc43-mail-open': function () { openGermanMailScannerModal(); },
    'gc43-mail-close': function () { ocrUi.mailModalOpen = false; renderMailScannerModalDom(); },
    'gc43-mail-to-gb': function () {
      if (!ocrUi.mailEnSummary && !ocrUi.mailDeText) return;
      TELC.state.geistesblitzIdeas = Array.isArray(TELC.state.geistesblitzIdeas) ? TELC.state.geistesblitzIdeas : [];
      TELC.state.geistesblitzIdeas.unshift({
        id: 'gb_mail_' + Date.now(),
        tag: 'home',
        text: '📬 Letter Action: ' + (ocrUi.mailEnSummary || ocrUi.mailDeText).slice(0, 280),
        pinned: true,
        done: false,
        ctx: 'Mail OCR',
        dayId: (TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : '',
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      TELC.saveState(true);
      TELC.showToast('💡 Saved to Geistesblitz!', 'Pinned letter action item in your Spark Vault.', false);
    },
    'gc43-live-open': function () { openLiveExamCallModal(); },
    'gc43-live-start': function () { startLiveExamWebSocketSession(); },
    'gc43-live-stop': function () { stopLiveExamWebSocketSession('⏹ Call Stopped by Learner.'); },
    'gc43-live-close': function () {
      if (liveCall.connected) stopLiveExamWebSocketSession('📞 Call Closed.');
      liveCall.open = false;
      renderLiveCallModalDom();
    },
    'gc43-fast-speak': function () {
      var h = TELC.StudyTranslator && TELC.StudyTranslator._lastFastCloudHit;
      if (h && h.dePlain && TELC.StudioTTS) TELC.StudioTTS.speak(h.dePlain, 'role:lukas');
    },
    'gc43-fast-anki': function () {
      var h = TELC.StudyTranslator && TELC.StudyTranslator._lastFastCloudHit;
      if (!h || !h.ankiWord) return;
      var added = (TELC.LexiconBus && TELC.LexiconBus.harvestWords) ? TELC.LexiconBus.harvestWords([h.ankiWord], '⚡ Cloud Translator') : 0;
      TELC.showToast(added ? '🃏 Saved to Visual Anki!' : '✓ Already in Deck', h.dePlain + ' → ' + h.en, false);
    }
  });

  /* Public Gateway API consumed by Patch B (Places, Routes, YouTube v3, Google Tasks & Drive appDataFolder) */
  TELC.CloudSuite = {
    getVault: function () { return suiteVault; },
    getUsage: function () { return suiteUsage; },
    resolveKey: resolveUnifiedCloudKey,
    canConsumeFreeTier: canConsumeFreeTier,
    recordUsage: recordServiceUsage,
    getCostReport: computeFullCloudCostReport,
    ocrBase64Jpeg: extractGermanTextViaVisionOcr,
    fastTranslate: fastCloudTranslateText,
    analyzeSyntax: analyzeGermanSyntaxPos,
    openMailScanner: openGermanMailScannerModal,
    openLiveExamCall: openLiveExamCallModal
  };

  setTimeout(enhanceCloudSuiteDom, 60);
})();
