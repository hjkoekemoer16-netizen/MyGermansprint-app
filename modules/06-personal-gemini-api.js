(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    var CFG_STORAGE_KEY = 'telc_personal_ai_v1';
    var SESSION_KEY_NAME = 'telc_personal_ai_session_key_v1';
    var DEFAULT_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro', 'gemini-2.0-flash'];

    /* 1. Load Isolated Personal API Configuration & Migrate Any Legacy Key */
    function loadPersonalAiConfig() {
      var saved = {};
      try {
        if (window.localStorage) {
          var raw = window.localStorage.getItem(CFG_STORAGE_KEY);
          if (raw) saved = JSON.parse(raw) || {};
        }
      } catch (e) {}

      var sessionKey = '';
      try {
        if (window.sessionStorage) sessionKey = window.sessionStorage.getItem(SESSION_KEY_NAME) || '';
      } catch (e) {}

      var cfg = {
        key: saved.storageMode === 'session' ? sessionKey : (saved.key || ''),
        storageMode: saved.storageMode === 'session' ? 'session' : 'local',
        model: saved.model || TELC.state.geminiModel || 'gemini-2.5-flash',
        customModel: saved.customModel || '',
        fastMode: typeof saved.fastMode === 'boolean' ? saved.fastMode : true,
        availableModels: Array.isArray(saved.availableModels) && saved.availableModels.length ? saved.availableModels : DEFAULT_MODELS.slice(),
        bannerDismissed: false,
        calls: 0,
        lastMs: 0,
        lastModel: '',
        lastStatus: 'idle',
        lastError: '',
        testMessage: ''
      };

      /* Migrate legacy key out of study state so study JSON backups stay credential-free */
      if (!cfg.key && TELC.state.geminiKey && String(TELC.state.geminiKey).trim()) {
        cfg.key = String(TELC.state.geminiKey).trim();
        TELC.state.geminiKey = '';
        TELC.saveState(true);
        persistPersonalAiConfig(cfg);
      }
      return cfg;
    }

    function persistPersonalAiConfig(cfg) {
      var toLocal = {
        key: cfg.storageMode === 'local' ? (cfg.key || '') : '',
        storageMode: cfg.storageMode,
        model: cfg.model || 'gemini-2.5-flash',
        customModel: cfg.customModel || '',
        fastMode: !!cfg.fastMode,
        availableModels: cfg.availableModels || DEFAULT_MODELS.slice()
      };
      try {
        if (window.localStorage) window.localStorage.setItem(CFG_STORAGE_KEY, JSON.stringify(toLocal));
      } catch (e) {}
      try {
        if (window.sessionStorage) {
          if (cfg.storageMode === 'session' && cfg.key) window.sessionStorage.setItem(SESSION_KEY_NAME, cfg.key);
          else window.sessionStorage.removeItem(SESSION_KEY_NAME);
        }
      } catch (e) {}
      /* Keep non-sensitive model selection mirrored for display, but scrub key from study backup state */
      TELC.state.geminiModel = resolveActiveModel(cfg);
      if (TELC.state.geminiKey) {
        TELC.state.geminiKey = '';
        TELC.saveState(true);
      }
    }

    function resolveActiveModel(cfg) {
      var c = cfg || TELC.aiCfg;
      var custom = String(c.customModel || '').trim().replace(/^models\//, '');
      return custom || c.model || 'gemini-2.5-flash';
    }

    TELC.aiCfg = loadPersonalAiConfig();
    TELC.hasPersonalKey = function () {
      return Boolean(TELC.aiCfg && String(TELC.aiCfg.key || '').trim());
    };

    /* 2. Friendly Error Interpreter & Robust JSON Extractor */
    function formatApiError(status, rawMsg, model) {
      var msg = String(rawMsg || 'Request failed.');
      if (status === 400 && /API_KEY_INVALID|key not valid/i.test(msg)) {
        return 'Invalid personal Gemini key (HTTP 400). Double-check the key copied from Google AI Studio.';
      }
      if (status === 401 || status === 403) {
        return 'Access denied (HTTP ' + status + '). Verify your Google AI Studio key has Generative Language API access and no domain restriction blocking this page.';
      }
      if (status === 404) {
        return 'Model "' + model + '" is not available on your API key (HTTP 404). Click "Refresh Available Models" in AI Settings to pick an enabled model.';
      }
      if (status === 429) {
        return 'Rate limit or quota reached on "' + model + '" (HTTP 429). Wait ~20s or switch to gemini-2.5-flash-lite.';
      }
      return (status ? 'HTTP ' + status + ': ' : '') + msg;
    }

    function parseModelJson(rawText) {
      var cleaned = String(rawText || '').replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      try {
        return JSON.parse(cleaned);
      } catch (firstErr) {
        /* Fallback: extract outermost JSON object or array if extra prose was emitted */
        var objStart = cleaned.indexOf('{'), objEnd = cleaned.lastIndexOf('}');
        var arrStart = cleaned.indexOf('['), arrEnd = cleaned.lastIndexOf(']');
        var slice = '';
        if (arrStart !== -1 && (objStart === -1 || arrStart < objStart) && arrEnd > arrStart) {
          slice = cleaned.slice(arrStart, arrEnd + 1);
        } else if (objStart !== -1 && objEnd > objStart) {
          slice = cleaned.slice(objStart, objEnd + 1);
        }
        if (slice) return JSON.parse(slice);
        throw firstErr;
      }
    }

    /* 3. Upgraded Personal Gemini API Client (Header Auth, Retry & Gemini 2.5 Thinking Fix) */
    TELC.callAI = function (opts, onDone) {
      var cfg = TELC.aiCfg;
      var key = String(cfg.key || '').trim();
      if (!key) {
        onDone(null, 'NO_KEY');
        return;
      }

      var tid = opts.taskId || 'ai';
      var activeModel = resolveActiveModel(cfg);
      TELC.aiTasks[tid] = true;
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();

      var is25Flash = /^gemini-2\.5-flash/i.test(activeModel);
      var isThinkingHeavy = /^gemini-2\.5-pro|^gemini-3/i.test(activeModel) || (!cfg.fastMode && is25Flash);
      var minBudget = opts.expectJson ? (isThinkingHeavy ? 8192 : 4096) : (isThinkingHeavy ? 4096 : 2048);
      var genCfg = {
        temperature: typeof opts.temp === 'number' ? opts.temp : 0.35,
        maxOutputTokens: Math.max(opts.maxTokens || 1600, minBudget)
      };
      if (opts.expectJson) genCfg.responseMimeType = 'application/json';
      /* Only set thinkingBudget: 0 on Gemini 2.5 Flash family (2.5 Pro requires thinking > 0) */
      if (cfg.fastMode && is25Flash) {
        genCfg.thinkingConfig = { thinkingBudget: 0 };
      }

      var sysText = String(opts.system || '') + (TELC.state.aiCoachNote ? '\nLearner Preference: ' + TELC.state.aiCoachNote : '');
      var endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(activeModel) + ':generateContent';
      var payload = JSON.stringify({
        systemInstruction: { parts: [{ text: sysText }] },
        contents: [{ role: 'user', parts: [{ text: String(opts.prompt || '') }] }],
        generationConfig: genCfg
      });

      var t0 = performance.now();
      function attemptFetch(retried) {
        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': key
          },
          body: payload
        }).then(function (resp) {
          return resp.json().catch(function () { return {}; }).then(function (data) {
            return { status: resp.status, ok: resp.ok, data: data };
          });
        }).then(function (res) {
          if ((res.status === 429 || res.status === 503) && !retried) {
            setTimeout(function () { attemptFetch(true); }, 1400);
            return;
          }

          delete TELC.aiTasks[tid];
          cfg.lastMs = Math.round(performance.now() - t0);
          cfg.lastModel = activeModel;

          var d = res.data || {};
          var cand = d.candidates && d.candidates[0];
          var parts = cand && cand.content && cand.content.parts;
          if (!res.ok || !Array.isArray(parts)) {
            var rawErr = (d.error && d.error.message) || (cand && cand.finishReason ? 'Blocked/Stopped (' + cand.finishReason + ')' : 'Unexpected Gemini API response.');
            var niceErr = formatApiError(res.status, rawErr, activeModel);
            cfg.lastStatus = 'error';
            cfg.lastError = niceErr;
            onDone(null, niceErr);
            return;
          }

          /* Filter out internal thought parts emitted by thinking models */
          var visibleParts = parts.filter(function (p) { return !p.thought && typeof p.text === 'string'; });
          var txt = (visibleParts.length ? visibleParts : parts).map(function (p) { return p.text || ''; }).join('\n').trim();

          if (opts.expectJson) {
            try {
              var parsed = parseModelJson(txt);
              cfg.calls++;
              cfg.lastStatus = 'ok';
              cfg.lastError = '';
              onDone(parsed, null);
            } catch (parseErr) {
              var truncHint = cand.finishReason === 'MAX_TOKENS' ? ' (Output reached token cap)' : '';
              var jErr = 'Could not parse structured AI JSON' + truncHint + ': ' + parseErr.message;
              cfg.lastStatus = 'error';
              cfg.lastError = jErr;
              onDone(null, jErr);
            }
          } else {
            cfg.calls++;
            cfg.lastStatus = 'ok';
            cfg.lastError = '';
            onDone(txt, null);
          }
        }).catch(function (netErr) {
          delete TELC.aiTasks[tid];
          cfg.lastMs = Math.round(performance.now() - t0);
          cfg.lastModel = activeModel;
          cfg.lastStatus = 'error';
          cfg.lastError = 'Network error reaching Gemini API: ' + ((netErr && netErr.message) || 'Check internet connection.');
          onDone(null, cfg.lastError);
        });
      }

      attemptFetch(false);
    };

    /* 4. Wire TELC.gradeDrill to Isolated Personal Key Vault */
    TELC.gradeDrill = function (opts, onHtmlDone) {
      var detMissed = Array.isArray(opts.localItems) ? opts.localItems.filter(function (x) { return !x.ok; }) : null;
      var detScore = Array.isArray(opts.localItems) && opts.localItems.length
        ? Math.round(((opts.localItems.length - detMissed.length) / opts.localItems.length) * 100)
        : null;

      function offlineBuild() {
        if (detMissed !== null) {
          return {
            score: detScore,
            band: detScore >= 85 ? 'B1 Lock / B2 Ready' : detScore >= 65 ? 'Solid B1 Track' : 'A2 Repair Focus',
            offline: true,
            summary: detMissed.length === 0
              ? 'Spotless accuracy across every item!'
              : 'Scored ' + (opts.localItems.length - detMissed.length) + '/' + opts.localItems.length + '. Logged ' + detMissed.length + ' item(s) to Corrections Vault.',
            corrections: detMissed
          };
        }
        var txt = String(opts.userInput || '').trim(), corrs = [];
        var m1 = txt.match(/\b(weil|obwohl|dass|wenn|falls)\s+(ich|du|er|sie|wir|mein\s+\w+|unser\s+\w+)\s+(habe|bin|ist|hat|sind|kann|muss|möchte|will)\s+([^,.!?]+)/i);
        if (m1) corrs.push({ category: 'Word Order', original: m1[0], correctedTagged: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' {y:' + m1[3] + '}', correctedPlain: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' ' + m1[3], quizPrompt: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' ___', quizAnswer: m1[3], explanation: '"' + m1[1] + '" kicks the conjugated verb "' + m1[3] + '" to the end.' });
        if (/freue mich über Ihre (baldige )?(Antwort|Rückmeldung)/i.test(txt)) corrs.push({ category: 'Prepositions', original: 'freue mich über Ihre Antwort', correctedTagged: 'freue mich {y:auf} {f:Ihre Antwort}', correctedPlain: 'freue mich auf Ihre Antwort', quizPrompt: 'Ich freue mich ___ Ihre Antwort.', quizAnswer: 'auf', explanation: 'Future reply takes "sich freuen AUF + Akk".' });
        if (/\bbekomme?\s+(besser|müde|nervös|gesund)/i.test(txt)) corrs.push({ category: 'Vocabulary', original: 'bekomme müde', correctedTagged: '{y:werde} müde', correctedPlain: 'werde müde', quizPrompt: 'Ich ___ müde. (become)', quizAnswer: 'werde', explanation: 'False friend: "werden" = become; "bekommen" = receive.' });
        var hasStretch = /\b(weil|obwohl|trotzdem|deshalb|sodass|falls|damit|bescheid|verfügung)\b/i.test(txt);
        var sc = Math.max(58, Math.min(96, 86 - corrs.length * 10 + (hasStretch ? 6 : 0)));
        return {
          score: sc,
          band: sc >= 85 ? 'B1 Lock + B2 Signals' : 'A2/B1 Developing',
          offline: true,
          summary: 'Offline Rule Grader checked word order, prepositions & connectors. Connect your personal Gemini API key in ⚙️ Settings for live AI grading.',
          corrections: corrs
        };
      }

      if (!TELC.hasPersonalKey()) {
        var offRes = offlineBuild(), capOff = TELC.logCorrections(opts.source, offRes.corrections);
        onHtmlDone(TELC.renderGradeBox(offRes, capOff), offRes, capOff);
        return;
      }

      var sys = 'You are a strict, encouraging telc Deutsch A2-B1 / B2 examiner. Return ONLY valid JSON: {"score":number,"band":"A2 | B1 Lock | B2 Stretch","summary":"concise coaching summary","modelUpgradeTagged":"upgraded B1+/B2 German using {m:der N} {f:die N} {n:das N} {p:die Pl} and {y:...}/{ym:...}/{yf:...}/{yn:...}/{yp:...} changed-form tags","corrections":[{"category":"Cases | Articles | Conjugation | Gender & Plural | Word Order | Prepositions | Vocabulary","original":"exact error","correctedTagged":"5-color tagged fix","correctedPlain":"plain fix","quizPrompt":"German sentence with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}]}.';
      TELC.callAI({
        taskId: opts.taskId || 'grade',
        expectJson: true,
        system: sys,
        prompt: 'Source: ' + opts.source + '\nContext: ' + (opts.taskContext || '') + '\nSubmission:\n' + opts.userInput,
        maxTokens: 4096
      }, function (json, err) {
        if (!json || typeof json !== 'object') {
          if (err) TELC.showToast('AI Grader Fallback', err, false);
          var fb = offlineBuild(), capFb = TELC.logCorrections(opts.source, fb.corrections);
          onHtmlDone(TELC.renderGradeBox(fb, capFb), fb, capFb);
          return;
        }
        if (detScore !== null && !opts.hasFreeText) json.score = detScore;
        var mergedCorrs = (detMissed || []).concat(Array.isArray(json.corrections) ? json.corrections : []);
        var cap = TELC.logCorrections(opts.source, mergedCorrs);
        onHtmlDone(TELC.renderGradeBox(json, cap), json, cap);
      });
    };

    /* 5. Quick-Connect Banner on Command/Study & Upgraded AI Settings Sub-Section */
    var showPersonalKeyPlain = false;

    function renderQuickConnectBar() {
      var cfg = TELC.aiCfg;
      if (TELC.hasPersonalKey()) return '';
      if (cfg.bannerDismissed) return '';
      return '<div class="cd !p-2.5 !bg-amber-50/90 !border-amber-300 flex flex-wrap items-center justify-between gap-2 text-xs mb-3">' +
        '<div class="flex items-center gap-2"><span class="tg bg-amber-200 text-amber-950">🔑 Personal Gemini API</span>' +
        '<span class="font-semibold text-slate-800">Not connected yet — add your personal Google AI Studio key for live AI grading, custom drills &amp; ESV Q&amp;A.</span></div>' +
        '<div class="flex items-center gap-1.5"><button type="button" data-act="open-personal-ai" class="bp !py-1 !px-3">✨ Connect Key &rarr;</button>' +
        '<button type="button" data-act="dismiss-ai-bar" class="bg !py-1 !px-2" title="Dismiss for this session">&times;</button></div></div>';
    }

    var origCommandView = TELC.views.command;
    var origStudyView = TELC.views.study;
    var origSettingsView = TELC.views.settings;

    TELC.views.command = function () {
      return renderQuickConnectBar() + origCommandView();
    };
    TELC.views.study = function () {
      return renderQuickConnectBar() + origStudyView();
    };

    TELC.views.settings = function () {
      var st = TELC.state, sub = st.settingsSubTab || 'ai';
      if (sub !== 'ai') return origSettingsView();

      var cfg = TELC.aiCfg, connected = TELC.hasPersonalKey(), activeMod = resolveActiveModel(cfg);
      var models = cfg.availableModels && cfg.availableModels.length ? cfg.availableModels : DEFAULT_MODELS;
      if (models.indexOf(cfg.model) === -1) models = [cfg.model].concat(models);

      var timerHtml = '';
      if (TELC.activeTimer && TELC.activeTimer.mode) {
        /* Keep active focus clock banner visible if running */
        var tmp = origSettingsView();
        var endBanner = tmp.indexOf('<div class="space-y-3">');
        if (endBanner > 0) timerHtml = tmp.slice(0, endBanner);
      }

      return timerHtml +
        '<div class="space-y-3">' +
          '<div class="bg-slate-900 text-white rounded-2xl p-3.5 flex justify-between items-center">' +
            '<h2 class="text-base font-extrabold">⚙️ Command Center Settings</h2>' +
            '<button type="button" data-act="toggle-settings" class="bg !bg-slate-800 !text-white !border-slate-700">&larr; Back</button></div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            [['ai','✨ AI Settings'],['audio','🔔 Audio & Alerts'],['schedule','🗓️ Schedule'],['backup','💾 Backup, Cartridges & Telemetry']].map(function (t) {
              return '<button type="button" data-act="set-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bd' : 'bg') + '">' + t[1] + '</button>';
            }).join('') +
          '</div>' +

          '<div class="cd space-y-4">' +
            /* Live Telemetry & Status Header */
            '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg !text-xs ' + (connected ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-amber-100 text-amber-900 border border-amber-300') + '">' +
                  (connected ? '✓ Personal Gemini API Connected' : '○ Offline Rule Grader Active') + '</span>' +
                '<span class="tg bg-indigo-50 text-indigo-900 border border-indigo-200">Model: ' + esc(activeMod) + '</span>' +
                '<span class="tg bg-slate-100 text-slate-700">Storage: ' + (cfg.storageMode === 'session' ? 'Tab Session Only' : 'This Browser') + '</span>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">' +
                '<span>Session Calls: <strong class="text-slate-900">' + cfg.calls + '</strong></span>' +
                (cfg.lastMs ? '<span>&bull; Last Latency: <strong class="text-emerald-700">' + cfg.lastMs + ' ms</strong></span>' : '') +
              '</div>' +
            '</div>' +

            '<div><h3 class="text-base font-extrabold text-slate-900">✨ Personal Google Gemini API Runtime</h3>' +
            '<p class="text-xs text-slate-500 mt-0.5">Runs all German grading, dynamic drill generators, ESV Q&amp;A, and workout/family coaches directly through your personal Google AI Studio key. Your key is stored in an isolated vault and never included in exported study backup JSON files.</p></div>' +

            /* Row 1: Key Input + Storage Mode */
            '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3">' +
              '<div class="lg:col-span-2"><label class="block text-xs font-extrabold text-slate-800 mb-1">1. Personal Gemini API Key</label>' +
                '<div class="flex gap-1.5">' +
                  '<input id="p-ai-key" type="' + (showPersonalKeyPlain ? 'text' : 'password') + '" value="' + esc(cfg.key || '') + '" placeholder="Paste your personal Gemini key" autocomplete="off" spellcheck="false" class="in font-mono" />' +
                  '<button type="button" data-act="p-ai-tog-key" class="bg shrink-0">' + (showPersonalKeyPlain ? 'Hide' : 'Show') + '</button>' +
                '</div></div>' +
              '<div><label class="block text-xs font-extrabold text-slate-800 mb-1">2. Browser Key Persistence</label>' +
                '<select id="p-ai-storage" class="sl w-full">' +
                  '<option value="local" ' + (cfg.storageMode === 'local' ? 'selected' : '') + '>Remember on This Browser (localStorage)</option>' +
                  '<option value="session" ' + (cfg.storageMode === 'session' ? 'selected' : '') + '>Current Tab Session Only (sessionStorage)</option>' +
                '</select></div>' +
            '</div>' +

            /* Row 2: Model Discovery & Custom Model ID */
            '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3">' +
              '<div class="lg:col-span-2"><label class="block text-xs font-extrabold text-slate-800 mb-1">3. Active Gemini Model (' + models.length + ' available)</label>' +
                '<div class="flex flex-wrap sm:flex-nowrap gap-1.5">' +
                  '<select id="p-ai-model" class="sl flex-1 min-w-[180px]">' +
                    models.map(function (m) {
                      return '<option value="' + esc(m) + '" ' + (cfg.model === m ? 'selected' : '') + '>' + esc(m) + '</option>';
                    }).join('') +
                  '</select>' +
                  '<button type="button" data-act="p-ai-refresh-models" class="bg shrink-0">' + (TELC.isBusy('ai-models') ? '⏳ Discovering...' : '🔄 Refresh Available Models') + '</button>' +
                '</div></div>' +
              '<div><label class="block text-xs font-extrabold text-slate-800 mb-1">Custom Model ID (Optional Override)</label>' +
                '<input id="p-ai-custom-model" type="text" value="' + esc(cfg.customModel || '') + '" placeholder="e.g., gemini-2.5-flash" class="in font-mono" /></div>' +
            '</div>' +

            /* Row 3: Fast Direct Mode & Coaching Note */
            '<div class="sc space-y-2.5">' +
              '<label class="flex items-start gap-2 text-xs cursor-pointer">' +
                '<input id="p-ai-fast" type="checkbox" ' + (cfg.fastMode ? 'checked' : '') + ' class="mt-0.5" />' +
                '<span><strong class="text-slate-900">⚡ Fast Direct Mode (Recommended for Gemini 2.5 Flash):</strong> Sets <code class="px-1 py-0.5 rounded bg-slate-200 text-[11px]">thinkingBudget: 0</code> on 2.5 Flash models with a <code class="px-1 py-0.5 rounded bg-slate-200 text-[11px]">4096+</code> output-token budget so JSON drill grading returns in ~1–2s and never truncates. Uncheck when you want deep multi-step reasoning.</span>' +
              '</label>' +
              '<div><label class="block text-xs font-extrabold text-slate-800 mb-1">4. Personal Coaching &amp; Examiner Preference</label>' +
                '<input id="p-ai-note" type="text" value="' + esc(st.aiCoachNote || '') + '" placeholder="e.g., Focus on telc B1 lock + B2 connectors and practical family examples." class="in" /></div>' +
            '</div>' +

            /* Action Buttons */
            '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">' +
              '<div class="flex flex-wrap gap-2">' +
                '<button type="button" data-act="p-ai-save" class="bp">💾 Save &amp; Activate Personal API</button>' +
                '<button type="button" data-act="p-ai-test" class="bd">' + (TELC.isBusy('ai-ping') ? '⏳ Pinging Gemini...' : '⚡ Test Personal API Connection') + '</button>' +
              '</div>' +
              '<button type="button" data-act="p-ai-clear" class="bg !text-rose-700">🗑️ Clear Key</button>' +
            '</div>' +

            (cfg.testMessage ? '<div class="p-3 rounded-xl border text-xs font-semibold ' + (cfg.testMessage.indexOf('✓') === 0 ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-rose-50 border-rose-300 text-rose-900') + '">' + esc(cfg.testMessage) + '</div>' : '') +
            (cfg.lastError && !cfg.testMessage ? '<div class="p-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-900 text-xs"><strong>Last API Notice:</strong> ' + esc(cfg.lastError) + '</div>' : '') +
          '</div>' +
        '</div>';
    };

    /* 6. Sync Header Indicator Dot & Scrub Study Backup JSON Exports */
    function syncHeaderAiDot() {
      var dot = document.getElementById('hdr-ai-dot');
      var btn = document.getElementById('btn-hdr-settings');
      var ok = TELC.hasPersonalKey();
      if (dot) dot.className = 'w-2 h-2 rounded-full ' + (ok ? 'bg-emerald-400' : 'bg-amber-400');
      if (btn) btn.title = ok ? ('Personal Gemini Connected: ' + resolveActiveModel(TELC.aiCfg)) : 'Settings & Personal Gemini API (Offline Mode)';
    }

    var origRenderMain = TELC.renderMain;
    TELC.renderMain = function () {
      origRenderMain();
      syncHeaderAiDot();
    };

    function syncDomToPersonalCfg() {
      var cfg = TELC.aiCfg;
      var kEl = document.getElementById('p-ai-key');
      var sEl = document.getElementById('p-ai-storage');
      var mEl = document.getElementById('p-ai-model');
      var cEl = document.getElementById('p-ai-custom-model');
      var fEl = document.getElementById('p-ai-fast');
      var nEl = document.getElementById('p-ai-note');
      if (kEl) cfg.key = kEl.value.trim();
      if (sEl) cfg.storageMode = sEl.value === 'session' ? 'session' : 'local';
      if (mEl) cfg.model = mEl.value;
      if (cEl) cfg.customModel = cEl.value.trim();
      if (fEl) cfg.fastMode = !!fEl.checked;
      if (nEl) {
        TELC.state.aiCoachNote = nEl.value.trim();
        TELC.saveState(true);
      }
      persistPersonalAiConfig(cfg);
      syncHeaderAiDot();
    }

    /* 7. Register Personal API Actions & Scrubbed Export Handler */
    TELC.registerActions({
      'open-personal-ai': function () {
        if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
        TELC.state.activeTab = 'settings';
        TELC.state.settingsSubTab = 'ai';
        TELC.saveState();
        TELC.renderMain();
      },
      'dismiss-ai-bar': function () {
        TELC.aiCfg.bannerDismissed = true;
        TELC.renderMain();
      },
      'p-ai-tog-key': function () {
        syncDomToPersonalCfg();
        showPersonalKeyPlain = !showPersonalKeyPlain;
        TELC.renderMain();
      },
      'p-ai-save': function () {
        syncDomToPersonalCfg();
        var ok = TELC.hasPersonalKey();
        TELC.aiCfg.testMessage = ok
          ? '✓ Saved personal key (' + (TELC.aiCfg.storageMode === 'session' ? 'Session Only' : 'This Browser') + ') with active model "' + resolveActiveModel(TELC.aiCfg) + '".'
          : 'Saved settings (no personal key entered — Offline Rule Grader active).';
        TELC.showToast('Personal AI Settings Saved', TELC.aiCfg.testMessage, false);
        TELC.renderMain();
      },
      'p-ai-clear': function () {
        TELC.aiCfg.key = '';
        TELC.aiCfg.lastError = '';
        TELC.aiCfg.testMessage = 'Personal Gemini key cleared from browser storage.';
        persistPersonalAiConfig(TELC.aiCfg);
        TELC.showToast('Key Cleared', 'Switched back to Offline Rule Grader.', false);
        TELC.renderMain();
      },
      'p-ai-test': function () {
        syncDomToPersonalCfg();
        if (!TELC.hasPersonalKey()) {
          TELC.aiCfg.testMessage = '✗ Paste your personal Gemini key into box #1 first.';
          TELC.renderMain();
          return;
        }
        TELC.aiCfg.testMessage = '';
        TELC.callAI({
          taskId: 'ai-ping',
          maxTokens: 256,
          system: 'You are an encouraging telc B1/B2 German coach.',
          prompt: 'Confirm connection in ONE short, motivating German sentence (under 18 words).'
        }, function (txt, err) {
          TELC.aiCfg.testMessage = err
            ? '✗ Connection Test Failed: ' + err
            : '✓ Connected to ' + TELC.aiCfg.lastModel + ' in ' + TELC.aiCfg.lastMs + ' ms — "' + txt + '"';
          TELC.renderMain();
        });
      },
      'p-ai-refresh-models': function () {
        syncDomToPersonalCfg();
        if (!TELC.hasPersonalKey()) {
          TELC.aiCfg.testMessage = '✗ Paste your personal Gemini key first to query enabled models on your account.';
          TELC.renderMain();
          return;
        }
        TELC.aiTasks['ai-models'] = true;
        TELC.renderMain();
        fetch('https://generativelanguage.googleapis.com/v1beta/models', {
          method: 'GET',
          headers: { 'x-goog-api-key': String(TELC.aiCfg.key || '').trim() }
        }).then(function (r) {
          return r.json().then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
        }).then(function (res) {
          delete TELC.aiTasks['ai-models'];
          if (!res.ok || !res.data || !Array.isArray(res.data.models)) {
            var em = (res.data && res.data.error && res.data.error.message) || 'Could not list models.';
            TELC.aiCfg.testMessage = '✗ ' + formatApiError(res.status, em, resolveActiveModel(TELC.aiCfg));
            TELC.renderMain();
            return;
          }
          var found = res.data.models.filter(function (m) {
            return m && m.name && /^models\/gemini-/i.test(m.name) &&
              Array.isArray(m.supportedGenerationMethods) &&
              m.supportedGenerationMethods.indexOf('generateContent') !== -1 &&
              !/embedding|imagen|veo|aqa|tts|audio/i.test(m.name);
          }).map(function (m) {
            return m.name.replace(/^models\//, '');
          });

          /* Sort preferred fast/pro 2.5+ models to the top */
          found.sort(function (a, b) {
            var ia = DEFAULT_MODELS.indexOf(a), ib = DEFAULT_MODELS.indexOf(b);
            if (ia !== -1 && ib !== -1) return ia - ib;
            if (ia !== -1) return -1;
            if (ib !== -1) return 1;
            return b.localeCompare(a);
          });

          if (found.length) {
            TELC.aiCfg.availableModels = found;
            if (found.indexOf(TELC.aiCfg.model) === -1) TELC.aiCfg.model = found[0];
            persistPersonalAiConfig(TELC.aiCfg);
            TELC.aiCfg.testMessage = '✓ Discovered ' + found.length + ' generateContent-capable Gemini models on your account!';
            TELC.showToast('Models Updated', 'Loaded ' + found.length + ' Gemini models.', false);
          } else {
            TELC.aiCfg.testMessage = 'No standard text Gemini models returned; keeping built-in model list.';
          }
          TELC.renderMain();
        }).catch(function (err) {
          delete TELC.aiTasks['ai-models'];
          TELC.aiCfg.testMessage = '✗ Network error listing models: ' + ((err && err.message) || 'Check connection.');
          TELC.renderMain();
        });
      },
      'export-json': function () {
        TELC.SafeStorage.flushAll();
        var cleanCopy = JSON.parse(JSON.stringify(TELC.state || {}));
        cleanCopy.geminiKey = ''; /* Never expose personal API key inside exported study backup files */
        try {
          var b = new Blob([JSON.stringify(cleanCopy, null, 2)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(b);
          a.download = 'telc-command-backup-' + (cleanCopy.selectedDayId || 'sprint') + '.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        } catch (e) {
          TELC.copyTextSafe(JSON.stringify(cleanCopy));
        }
        TELC.showToast('Clean Backup Exported', '27-day study & life state exported (personal API key kept safely isolated).', false);
      }
    });

    /* Single coalesced boot render handled at end of document */
  })();
