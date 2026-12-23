(function () {
    'use strict';
    var bootT0 = performance.now();
    window.onerror = function (msg, src, line) {
      var el = document.getElementById('err-banner');
      if (el) { el.style.display = 'block'; el.textContent = 'Runtime Notice: ' + msg + (line ? ' (L' + line + ')' : ''); }
    };

    /* 1. Single-Read Write-Behind Debounced SafeStorage (Preserves 100% of Lazy Plugin Keys!) */
    var memStore = {}, writeTimers = {}, dirtyKeys = {};
    var SafeStorage = {
      get: function (k, fb) {
        if (Object.prototype.hasOwnProperty.call(memStore, k)) return memStore[k];
        try {
          if (window.localStorage) {
            var r = window.localStorage.getItem(k);
            if (r !== null) { memStore[k] = JSON.parse(r); return memStore[k]; }
          }
        } catch (e) {}
        return fb;
      },
      set: function (k, v, immediate) {
        memStore[k] = v; dirtyKeys[k] = true;
        var flush = function () {
          delete writeTimers[k]; delete dirtyKeys[k];
          try { if (window.localStorage) { window.localStorage.setItem(k, JSON.stringify(memStore[k])); TELC.metrics.writes++; } } catch (e) {}
        };
        if (immediate) { if (writeTimers[k]) clearTimeout(writeTimers[k]); flush(); return; }
        if (writeTimers[k]) clearTimeout(writeTimers[k]);
        writeTimers[k] = setTimeout(flush, 250);
      },
      flushAll: function () {
        Object.keys(dirtyKeys).forEach(function (k) { SafeStorage.set(k, memStore[k], true); });
      }
    };
    window.addEventListener('pagehide', SafeStorage.flushAll);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') SafeStorage.flushAll(); });

    /* 2. Audio, Clipboard & Escaping Kit */
    var audioCtx = null;
    function playGentleChime() {
      try {
        var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var now = audioCtx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
          var o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = 'sine'; o.frequency.setValueAtTime(freq, now + i * 0.11);
          g.gain.setValueAtTime(0.0001, now + i * 0.11);
          g.gain.exponentialRampToValueAtTime(0.1, now + i * 0.11 + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 1.2);
          o.connect(g); g.connect(audioCtx.destination);
          o.start(now + i * 0.11); o.stop(now + i * 0.11 + 1.25);
        });
      } catch (e) {}
    }
    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
    function fmtBold(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong class="font-extrabold text-violet-950 bg-violet-100/90 px-1 py-0.5 rounded">$1</strong>'); }
    function stripTags(s) { return String(s || '').replace(/\{(m|f|n|p|y|ym|yf|yn|yp):([^}]+)\}/g, '$2'); }
    function normAns(s) { return String(s || '').trim().replace(/\.\.\./g, ' ').replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/[.!?]+$/g, '').toLowerCase(); }
    function copyTextSafe(text) {
      try {
        var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.focus(); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
      } catch (e) { return false; }
    }
    function getNotifStatus() { try { if (window.Notification) return window.Notification.permission || 'default'; } catch (e) {} return 'unsupported'; }

    /* Initial Single Storage Read */
    var initialSaved = SafeStorage.get('telc_sprint_state_v2', {});

    var TELC = window.TELC = {
      SafeStorage: SafeStorage, playGentleChime: playGentleChime, copyTextSafe: copyTextSafe, getNotifStatus: getNotifStatus,
      stripColorTags: stripTags, normAns: normAns,
      kit: { esc: esc, fmtBold: fmtBold, stripTags: stripTags, normAns: normAns },
      ui: { esc: esc, fmtBold: fmtBold, card: 'cd', btnPrimary: 'bp', btnDark: 'bd', btnGhost: 'bg' },
      metrics: { bootMs: 0, writes: 0, packsLoaded: {}, pluginsMounted: {} },
      cache: {}, plugins: {}, actions: {}, studyModules: {}, views: {},
      data: {}, state: JSON.parse(JSON.stringify(initialSaved || {})), defaultState: {},
      aiTasks: {}, aiOutputs: { grades: {}, cells: {}, sbCustom: '' },
      snoozedAlerts: [], activeTimer: { mode: null, label: '', remainingSec: 0, totalSec: 0, running: false },
      lastDeInput: null,

      /* Non-Destructive Default Registration & Backup Hydration */
      registerDefaults: function (defs) {
        for (var k in defs) {
          if (Object.prototype.hasOwnProperty.call(defs, k)) {
            TELC.defaultState[k] = defs[k];
            if (typeof TELC.state[k] === 'undefined' || TELC.state[k] === null) {
              TELC.state[k] = JSON.parse(JSON.stringify(defs[k]));
            }
          }
        }
      },
      hydrateState: function (incoming) {
        var src = incoming && typeof incoming === 'object' ? incoming : {};
        /* Keep every unknown/lazy plugin key intact, while ensuring defaults exist */
        var merged = Object.assign({}, JSON.parse(JSON.stringify(TELC.defaultState)), JSON.parse(JSON.stringify(src)));
        if (TELC.defaultState.mockScores && src.mockScores) {
          for (var mk in TELC.defaultState.mockScores) {
            merged.mockScores[mk] = Object.assign({}, TELC.defaultState.mockScores[mk], src.mockScores[mk] || {});
          }
        }
        TELC.state = merged;
      },
      saveState: function (immediate) {
        SafeStorage.set('telc_sprint_state_v2', TELC.state, immediate);
        if (TELC.state.selectedDayId) SafeStorage.set('telc_selected_day', TELC.state.selectedDayId, immediate);
      },

      /* Inert Data-Pack & Lazy Plugin Loader */
      loadPack: function (id, parserFn) {
        if (TELC.cache[id]) return TELC.cache[id];
        var t0 = performance.now(), el = document.querySelector('script[data-pack="' + id + '"]');
        var raw = el ? el.textContent.trim() : '';
        TELC.cache[id] = parserFn ? parserFn(raw) : raw;
        TELC.metrics.packsLoaded[id] = +(performance.now() - t0).toFixed(2);
        return TELC.cache[id];
      },
      definePlugin: function (id, meta) {
        TELC.plugins[id] = { id: id, label: meta.label, factory: meta.factory, mounted: false, api: null };
        TELC.studyModules[id] = {
          id: id, label: meta.label,
          render: function () { return TELC.mountPlugin(id).render(); }
        };
      },
      mountPlugin: function (id) {
        var p = TELC.plugins[id];
        if (!p) return { render: function () { return ''; } };
        if (!p.mounted) {
          var t0 = performance.now();
          p.api = p.factory(TELC) || { render: function () { return ''; } };
          p.mounted = true;
          TELC.metrics.pluginsMounted[id] = +(performance.now() - t0).toFixed(2);
        }
        return p.api;
      },
      registerActions: function (map) {
        for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) TELC.actions[k] = map[k];
      },
      umlautBar: function () {
        return '<div class="inline-flex items-center gap-1 flex-wrap"><span class="text-[11px] font-bold text-slate-500 mr-0.5">Umlauts:</span>' +
          ['ä','ö','ü','Ä','Ö','Ü','ß'].map(function (c) {
            return '<button type="button" data-act="ins-umlaut" data-ch="' + c + '" class="px-2 py-0.5 rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 text-xs font-extrabold">' + c + '</button>';
          }).join('') + '</div>';
      },

      /* 3. 5-Color Gender & Changed-Form Highlighting Engine */
      highlightDE: function (raw) {
        var s = esc(raw || ''), map = { m: 'cm', f: 'cf', n: 'cn', p: 'cp', y: 'cy' }, dots = { ym: 'dm', yf: 'df', yn: 'dn', yp: 'dp' };
        if (/\{(m|f|n|p|y|ym|yf|yn|yp):/.test(s)) {
          return s.replace(/\{(m|f|n|p|y|ym|yf|yn|yp):([^}]+)\}/g, function (_, tag, txt) {
            return dots[tag] ? '<span class="cy"><span class="dt ' + dots[tag] + '"></span>' + txt + '</span>' : '<span class="' + (map[tag] || 'cy') + '">' + txt + '</span>';
          });
        }
        s = s.replace(/\b(mit|nach|bei|seit|von|zu|aus)\s+(der\s+[A-ZÄÖÜ][a-zäöüß]+)/gi, '$1 <span class="cy"><span class="dt df"></span>$2</span>');
        s = s.replace(/\b(den|dem|des|denen|dessen|einem|einen|einer|eines|keinem|keinen|keiner|meinem|meinen|meiner|unserem|unseren|Ihrem|Ihren|Ihrer|fährst|fährt|fuhr|gefahren|gibst|gibt|sprichst|spricht|nimmst|nimmt|war|waren|hatte|hatten|konnte|musste|würde|könnten)\b/g, '<span class="cy">$1</span>');
        s = s.replace(/\b(der\s+[A-ZÄÖÜ][a-zäöüß]+)\b/g, '<span class="cm">$1</span>').replace(/\b(das\s+[A-ZÄÖÜ][a-zäöüß]+)\b/g, '<span class="cn">$1</span>');
        s = s.replace(/\b(die\s+[A-ZÄÖÜ][a-zäöüß]+(?:en|er|öhne|inder))\b/g, '<span class="cp">$1</span>').replace(/\b(die\s+[A-ZÄÖÜ][a-zäöüß]+)\b/g, '<span class="cf">$1</span>');
        return s;
      },
      renderLegend: function () {
        return '<div class="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px]">' +
          '<span class="font-extrabold text-slate-700 mr-1">5-Color Code:</span>' +
          '<span class="cm">der Masc</span><span class="cf">die Fem (sg)</span><span class="cn">das Neut</span><span class="cp">die Plural</span>' +
          '<span class="cy"><span class="dt dm"></span>Changed Form (Case / Umlaut / -n / Verb Shift)</span></div>';
      },

      /* 4. Toast, Gemini API Wrapper & Single-Pass Deduplicated Universal Grader */
      isBusy: function (tid) { return !!TELC.aiTasks[tid]; },
      showToast: function (title, sub, allowSnooze) {
        var c = document.getElementById('toast-container'); if (!c) return;
        if (TELC.state.chimeEnabled) playGentleChime();
        try { if (getNotifStatus() === 'granted' && window.Notification) new window.Notification(title, { body: sub }); } catch (e) {}
        var d = document.createElement('div');
        d.className = 'pointer-events-auto bg-slate-900 text-white border border-indigo-400/40 rounded-2xl shadow-2xl p-3.5 flex flex-col gap-2';
        d.innerHTML = '<div class="flex items-start justify-between gap-2"><div><div class="text-xs font-extrabold text-amber-300 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-amber-400 pulse-dot"></span>' + esc(title) + '</div><div class="text-xs text-slate-200 mt-0.5">' + esc(sub) + '</div></div><button type="button" data-x="1" class="text-slate-400 hover:text-white text-sm font-bold px-1">&times;</button></div>' +
          '<div class="flex justify-end gap-2">' + (allowSnooze !== false ? '<button type="button" data-snz="1" class="bp !py-1 !px-2.5 !text-[11px]">⏰ Snooze 10m</button>' : '') + '<button type="button" data-x="1" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 text-[11px] font-semibold">Got It</button></div>';
        d.addEventListener('click', function (ev) {
          if (ev.target.getAttribute('data-snz')) {
            TELC.snoozedAlerts.push({ fireAtMs: Date.now() + 600000, title: 'Snoozed: ' + title, subtitle: sub });
            if (d.parentNode) d.parentNode.removeChild(d);
            TELC.showToast('Snoozed 10 Minutes', 'Gentle reminder queued for 10m.', false);
          } else if (ev.target.getAttribute('data-x') && d.parentNode) d.parentNode.removeChild(d);
        });
        c.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 20000);
      },
      openAiModal: function () {
        if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
        TELC.state.activeTab = 'settings'; TELC.state.settingsSubTab = 'ai';
        TELC.saveState(); TELC.renderMain();
        TELC.showToast('AI Key Needed', 'Paste your personal Google Gemini API key below to unlock live AI generation.', false);
      },
      callAI: function (opts, onDone) {
        var tid = opts.taskId || 'ai', key = (TELC.state.geminiKey || '').trim();
        if (!key) { onDone(null, 'NO_KEY'); return; }
        TELC.aiTasks[tid] = true; if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(TELC.state.geminiModel || 'gemini-2.5-flash') + ':generateContent?key=' + encodeURIComponent(key);
        var genCfg = { temperature: opts.temp || 0.35, maxOutputTokens: opts.maxTokens || 1600 };
        if (opts.expectJson) genCfg.responseMimeType = 'application/json';
        var sys = opts.system + (TELC.state.aiCoachNote ? '\nLearner Preference: ' + TELC.state.aiCoachNote : '');
        fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: opts.prompt }] }], generationConfig: genCfg }) })
          .then(function (r) { return r.json(); }).then(function (d) {
            delete TELC.aiTasks[tid];
            var parts = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts;
            if (!parts) { onDone(null, (d && d.error && d.error.message) || 'Unexpected Gemini response.'); return; }
            var txt = parts.map(function (p) { return p.text || ''; }).join('\n').trim();
            if (opts.expectJson) {
              try { onDone(JSON.parse(txt.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()), null); }
              catch (e) { onDone(null, 'Invalid AI JSON: ' + e.message); }
            } else onDone(txt, null);
          }).catch(function (err) { delete TELC.aiTasks[tid]; onDone(null, (err && err.message) || 'Network error.'); });
      },

      /* Single-Pass Deduplicated Corrections Logger (Fixes 2x Repeat Bug!) */
      logCorrections: function (source, list) {
        if (!Array.isArray(list) || !list.length) return [];
        var log = TELC.state.correctionsLog || (TELC.state.correctionsLog = []);
        var dayObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: '2026-12-21', shortDate: 'Sprint' };
        var seenInBatch = {}, captured = [];
        list.forEach(function (c, idx) {
          if (!c || (!c.correctedTagged && !c.correctedPlain)) return;
          var plain = (c.correctedPlain || stripTags(c.correctedTagged)).trim();
          var orig = String(c.original || '(blank)').trim();
          var sig = normAns(orig) + '::' + normAns(plain);
          if (seenInBatch[sig]) return; /* Never double-increment within the same grading submission! */
          seenInBatch[sig] = true;
          var found = log.filter(function (x) { return (normAns(x.original) + '::' + normAns(x.correctedPlain)) === sig; })[0];
          if (found) {
            found.repeatCount = (found.repeatCount || 1) + 1; found.mastered = false;
            found.dayId = dayObj.id; found.dateLabel = dayObj.shortDate; found.source = source;
            if (c.correctedTagged) found.correctedTagged = c.correctedTagged;
            if (c.explanation) found.explanation = c.explanation;
            captured.push(found);
          } else {
            var entry = {
              id: 'cor_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 999),
              dayId: dayObj.id, dateLabel: dayObj.shortDate, source: source, category: c.category || 'Grammar',
              original: orig, correctedTagged: c.correctedTagged || plain, correctedPlain: plain,
              quizPrompt: c.quizPrompt || ('Fix this German form: "' + orig + '"'),
              quizAnswer: c.quizAnswer || plain, explanation: c.explanation || 'Check case, article ending, or verb position.',
              repeatCount: 1, mastered: false
            };
            log.unshift(entry); captured.push(entry);
          }
        });
        TELC.saveState(); return captured;
      },
      renderGradeBox: function (res, captured) {
        var list = captured || res.corrections || [];
        var activeCnt = (TELC.state.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
        var rows = list.length ? list.map(function (c) {
          return '<div class="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">' +
            '<div class="flex items-center justify-between gap-1"><span class="tg bg-violet-100 text-violet-900 uppercase">' + esc(c.category || 'Grammar') + '</span>' +
            ((c.repeatCount || 1) > 1 ? '<span class="tg bg-rose-100 text-rose-800">Recurring ' + c.repeatCount + '&times;</span>' : '<span class="text-[10px] font-bold text-amber-700">Saved to Vault</span>') + '</div>' +
            '<div class="text-xs"><span class="text-rose-700 line-through">❌ ' + esc(c.original) + '</span> &rarr; <span class="font-semibold">✅ ' + TELC.highlightDE(c.correctedTagged || c.correctedPlain) + '</span></div>' +
            '<div class="text-[11px] text-slate-600">💡 ' + esc(c.explanation) + '</div></div>';
        }).join('') : '<div class="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">✓ Zero errors — clean B1/B2 accuracy!</div>';
        return '<div class="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-3.5 space-y-2.5 mt-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-indigo-600 text-white !text-xs">Score: ' + esc(res.score) + '%</span><span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 !text-xs">' + esc(res.band || 'B1 Track') + '</span>' +
            '<span class="tg ' + (res.offline ? 'bg-amber-100 text-amber-900' : 'bg-indigo-100 text-indigo-800') + '">' + (res.offline ? 'Offline Rule Grader' : '✨ Gemini AI Graded') + '</span></div>' +
            '<button type="button" data-act="open-corrections" class="text-xs font-extrabold text-indigo-700 hover:underline">🔧 Corrections Vault (' + activeCnt + ') &rarr;</button></div>' +
          '<p class="text-xs text-slate-700 font-medium">' + esc(res.summary || '') + '</p>' +
          (res.modelUpgradeTagged ? '<div class="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs"><div class="text-[10px] font-extrabold uppercase text-emerald-800 mb-0.5">B1/B2 Model Upgrade</div>' + TELC.highlightDE(res.modelUpgradeTagged) + '</div>' : '') +
          '<div class="space-y-1.5">' + rows + '</div></div>';
      },
      gradeDrill: function (opts, onHtmlDone) {
        var detMissed = Array.isArray(opts.localItems) ? opts.localItems.filter(function (x) { return !x.ok; }) : null;
        var detScore = Array.isArray(opts.localItems) && opts.localItems.length ? Math.round(((opts.localItems.length - detMissed.length) / opts.localItems.length) * 100) : null;
        var offlineBuild = function () {
          if (detMissed !== null) {
            return { score: detScore, band: detScore >= 85 ? 'B1 Lock / B2 Ready' : detScore >= 65 ? 'Solid B1 Track' : 'A2 Repair Focus', offline: true,
              summary: detMissed.length === 0 ? 'Spotless accuracy across every item!' : 'Scored ' + (opts.localItems.length - detMissed.length) + '/' + opts.localItems.length + '. Logged ' + detMissed.length + ' item(s) to Corrections Vault.',
              corrections: detMissed };
          }
          var txt = String(opts.userInput || '').trim(), corrs = [];
          var m1 = txt.match(/\b(weil|obwohl|dass|wenn|falls)\s+(ich|du|er|sie|wir|mein\s+\w+|unser\s+\w+)\s+(habe|bin|ist|hat|sind|kann|muss|möchte|will)\s+([^,.!?]+)/i);
          if (m1) corrs.push({ category: 'Word Order', original: m1[0], correctedTagged: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' {y:' + m1[3] + '}', correctedPlain: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' ' + m1[3], quizPrompt: m1[1] + ' ' + m1[2] + ' ' + m1[4].trim() + ' ___', quizAnswer: m1[3], explanation: '"' + m1[1] + '" kicks the conjugated verb "' + m1[3] + '" to the end.' });
          if (/freue mich über Ihre (baldige )?(Antwort|Rückmeldung)/i.test(txt)) corrs.push({ category: 'Prepositions', original: 'freue mich über Ihre Antwort', correctedTagged: 'freue mich {y:auf} {f:Ihre Antwort}', correctedPlain: 'freue mich auf Ihre Antwort', quizPrompt: 'Ich freue mich ___ Ihre Antwort.', quizAnswer: 'auf', explanation: 'Future reply takes "sich freuen AUF + Akk".' });
          if (/\bbekomme?\s+(besser|müde|nervös|gesund)/i.test(txt)) corrs.push({ category: 'Vocabulary', original: 'bekomme müde', correctedTagged: '{y:werde} müde', correctedPlain: 'werde müde', quizPrompt: 'Ich ___ müde. (become)', quizAnswer: 'werde', explanation: 'False friend: "werden" = become; "bekommen" = receive.' });
          var hasStretch = /\b(weil|obwohl|trotzdem|deshalb|sodass|falls|damit|bescheid|verfügung)\b/i.test(txt);
          var sc = Math.max(58, Math.min(96, 86 - corrs.length * 10 + (hasStretch ? 6 : 0)));
          return { score: sc, band: sc >= 85 ? 'B1 Lock + B2 Signals' : 'A2/B1 Developing', offline: true, summary: 'Local Rule Grader checked word order, prepositions & connectors. Add Gemini key in ⚙️ Settings for deep AI feedback.', corrections: corrs };
        };
        if (!(TELC.state.geminiKey || '').trim()) {
          var offRes = offlineBuild(), capOff = TELC.logCorrections(opts.source, offRes.corrections);
          onHtmlDone(TELC.renderGradeBox(offRes, capOff), offRes, capOff); return;
        }
        var sys = 'You are a strict, encouraging telc Deutsch A2-B1 / B2 examiner. Return ONLY valid JSON: {"score":number,"band":"A2 | B1 Lock | B2 Stretch","summary":"concise coaching summary","modelUpgradeTagged":"upgraded B1+/B2 German using {m:der N} {f:die N} {n:das N} {p:die Pl} and {y:...}/{ym:...}/{yf:...}/{yn:...}/{yp:...} changed-form tags","corrections":[{"category":"Cases | Articles | Conjugation | Gender & Plural | Word Order | Prepositions | Vocabulary","original":"exact error","correctedTagged":"5-color tagged fix","correctedPlain":"plain fix","quizPrompt":"German sentence with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}]}.';
        TELC.callAI({ taskId: opts.taskId || 'grade', expectJson: true, system: sys, prompt: 'Source: ' + opts.source + '\nContext: ' + (opts.taskContext || '') + '\nSubmission:\n' + opts.userInput, maxTokens: 1600 }, function (json) {
          var res = (json && typeof json === 'object') ? json : offlineBuild();
          if (detScore !== null && !opts.hasFreeText) res.score = detScore;
          /* Single deduplicated merge: deterministic errors take priority, AI adds explanations/free-text errors */
          var mergedCorrs = (detMissed || []).concat(Array.isArray(res.corrections) ? res.corrections : []);
          var cap = TELC.logCorrections(opts.source, mergedCorrs);
          onHtmlDone(TELC.renderGradeBox(res, cap), res, cap);
        });
      }
    };

    /* 5. Universal Shared DrillEngine (Powers Fill Lists, Scrambled Tiles, Grids & JSON Cartridges!) */
    TELC.DrillEngine = {
      cellCls: function (unitKey, itemId) {
        var m = TELC.aiOutputs.cells[unitKey];
        return (!m || !Object.prototype.hasOwnProperty.call(m, itemId)) ? '' : (m[itemId] ? ' ok' : ' er');
      },
      renderFillList: function (cfg) {
        var ansMap = TELC.state[cfg.stateKey] || {};
        var colsCls = cfg.cols === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2';
        var rows = cfg.items.map(function (it, idx) {
          var val = ansMap[it.id] || '';
          var tiles = Array.isArray(it.tiles) && it.tiles.length ? '<div class="flex flex-wrap items-center gap-1 pt-0.5">' +
            it.tiles.map(function (tk) { return '<button type="button" data-act="de-tile" data-sk="' + cfg.stateKey + '" data-uk="' + cfg.unitKey + '" data-id="' + esc(it.id) + '" data-tok="' + esc(tk) + '" class="px-2 py-0.5 rounded-lg border border-teal-300 bg-white hover:bg-teal-50 text-xs font-extrabold">' + esc(tk) + '</button>'; }).join('') +
            '<button type="button" data-act="de-tile-undo" data-sk="' + cfg.stateKey + '" data-uk="' + cfg.unitKey + '" data-id="' + esc(it.id) + '" class="px-2 py-0.5 rounded-lg border bg-slate-100 text-[11px] font-bold">⌫</button>' +
            '<button type="button" data-act="de-tile-clr" data-sk="' + cfg.stateKey + '" data-uk="' + cfg.unitKey + '" data-id="' + esc(it.id) + '" class="px-2 py-0.5 rounded-lg border border-rose-200 text-rose-700 text-[11px] font-bold">&times;</button></div>' : '';
          return '<div class="sc space-y-1.5">' +
            (it.meta || it.cue ? '<div class="flex flex-wrap items-center justify-between gap-1 text-[11px]"><span class="font-extrabold text-indigo-900">' + (idx + 1) + '. ' + esc(it.meta || '') + '</span>' + (it.cue ? '<span class="tg bg-amber-100 text-amber-950">' + esc(it.cue) + '</span>' : '') + '</div>' : '') +
            '<div class="text-xs font-bold text-slate-900">' + esc(it.q) + '</div>' + tiles +
            '<input type="text" data-de-in="' + cfg.stateKey + '" data-de-id="' + esc(it.id) + '" value="' + esc(val) + '" placeholder="' + esc(cfg.placeholder || 'Type German answer...') + '" class="in' + TELC.DrillEngine.cellCls(cfg.unitKey, it.id) + '" /></div>';
        }).join('');
        return '<div class="cd space-y-3"><div class="flex flex-wrap items-start justify-between gap-2"><div><h4 class="text-sm font-extrabold text-slate-900">' + esc(cfg.title) + '</h4>' +
          (cfg.desc ? '<p class="text-xs text-slate-500 mt-0.5">' + esc(cfg.desc) + '</p>' : '') + '</div>' +
          '<div class="flex items-center gap-1.5"><button type="button" data-act="de-clear" data-uk="' + cfg.unitKey + '" class="bg">Clear</button>' +
          '<button type="button" data-act="de-grade" data-uk="' + cfg.unitKey + '" class="bp">' + (TELC.isBusy('de-' + cfg.unitKey) ? '⏳ Grading...' : '✨ Grade & Log Corrections') + '</button></div></div>' +
          '<div class="grid grid-cols-1 ' + colsCls + ' gap-2.5">' + rows + '</div>' + (cfg.extraHtml || '') + (TELC.aiOutputs.grades[cfg.unitKey] || '') + '</div>';
      },
      gradeFillList: function (cfg, onComplete) {
        var ansMap = TELC.state[cfg.stateKey] || {}, cMap = {}, any = false;
        var loc = cfg.items.map(function (it) {
          var u = (ansMap[it.id] || '').trim(); if (u) any = true;
          var acc = Array.isArray(it.accepted) ? it.accepted : [stripTags(it.ansTagged || it.ans || '')];
          var ok = acc.some(function (a) { return normAns(u) && normAns(u) === normAns(a); });
          cMap[it.id] = ok;
          var primary = acc[0] || '';
          var fullPlain = it.q.indexOf('___') !== -1 ? it.q.replace('___', primary) : primary;
          return {
            ok: ok, category: it.cat || 'Grammar',
            original: it.q.indexOf('___') !== -1 ? it.q.replace('___', u || '(blank)') : (u || '(blank: ' + it.q + ')'),
            correctedTagged: it.tagged || (it.q.indexOf('___') !== -1 ? it.q.replace('___', '{y:' + primary + '}') : '{y:' + primary + '}'),
            correctedPlain: fullPlain, quizPrompt: it.q + (it.cue ? ' [' + it.cue + ']' : ''), quizAnswer: primary, explanation: it.why || 'Check grammar rule.'
          };
        });
        var freeTxt = cfg.freeText ? String(cfg.freeText).trim() : '';
        if (!any && !freeTxt) { TELC.showToast('Attempt Drill First', 'Fill in at least one answer before grading.', false); return; }
        TELC.aiOutputs.cells[cfg.unitKey] = cMap;
        if (onComplete) onComplete(loc);
        var uText = loc.map(function (x, i) { return (i + 1) + '. [' + (x.ok ? 'OK' : 'ERR') + '] ' + x.original + ' (Key: ' + x.quizAnswer + ')'; }).join('\n') + (freeTxt ? '\nFree Sentences:\n' + freeTxt : '');
        TELC.gradeDrill({ source: cfg.source, taskContext: cfg.title, userInput: uText, localItems: loc, hasFreeText: !!freeTxt, taskId: 'de-' + cfg.unitKey }, function (html) {
          TELC.aiOutputs.grades[cfg.unitKey] = html; TELC.renderCurrentScope();
        });
      },
      renderGrid: function (cfg) {
        var ansMap = TELC.state[cfg.stateKey] || {};
        var ths = '<th class="p-2 text-left text-[11px] font-extrabold text-slate-500">' + esc(cfg.rowHeader || 'Person') + '</th>' + cfg.cols.map(function (c) { return '<th class="p-2 text-left text-xs font-extrabold text-slate-900">' + esc(c.label) + '</th>'; }).join('');
        var trs = cfg.rows.map(function (rLbl, ri) {
          return '<tr class="border-t border-slate-100"><td class="p-2 text-xs font-extrabold text-slate-700 whitespace-nowrap">' + esc(rLbl) + '</td>' +
            cfg.cols.map(function (c) {
              var ck = cfg.unitKey + '_' + c.id + '_' + ri;
              return '<td class="p-1"><input type="text" data-de-in="' + cfg.stateKey + '" data-de-id="' + esc(ck) + '" value="' + esc(ansMap[ck] || '') + '" placeholder="..." class="in min-w-[86px]' + TELC.DrillEngine.cellCls(cfg.unitKey, ck) + '" /></td>';
            }).join('') + '</tr>';
        }).join('');
        return '<div class="cd space-y-3"><div class="flex flex-wrap items-start justify-between gap-2"><div><h4 class="text-sm font-extrabold text-slate-900">' + esc(cfg.title) + '</h4>' +
          (cfg.note ? '<p class="text-xs text-slate-500 mt-0.5">' + esc(cfg.note) + '</p>' : '') + '</div>' +
          '<div class="flex gap-1.5"><button type="button" data-act="de-clear" data-uk="' + cfg.unitKey + '" class="bg">Clear</button>' +
          '<button type="button" data-act="de-grade-grid" data-uk="' + cfg.unitKey + '" class="bp">' + (TELC.isBusy('de-' + cfg.unitKey) ? '⏳ Grading...' : '✨ Grade Grid') + '</button></div></div>' +
          '<div class="overflow-x-auto"><table class="w-full border-collapse"><thead><tr class="bg-slate-50">' + ths + '</tr></thead><tbody>' + trs + '</tbody></table></div>' + (TELC.aiOutputs.grades[cfg.unitKey] || '') + '</div>';
      },
      gradeGrid: function (cfg, onComplete) {
        var ansMap = TELC.state[cfg.stateKey] || {}, cMap = {}, any = false, loc = [];
        cfg.cols.forEach(function (c) {
          cfg.rows.forEach(function (rLbl, ri) {
            var ck = cfg.unitKey + '_' + c.id + '_' + ri, u = (ansMap[ck] || '').trim();
            if (u) any = true;
            var acc = Array.isArray(c.answers[ri]) ? c.answers[ri] : [c.answers[ri]];
            var ok = acc.some(function (a) { return normAns(u) === normAns(a); });
            cMap[ck] = ok;
            loc.push({ ok: ok, category: 'Conjugation', original: rLbl + ' ' + (u || '(blank)') + ' [' + c.label + ']', correctedTagged: rLbl + ' {y:' + acc[0] + '}', correctedPlain: rLbl + ' ' + acc[0], quizPrompt: c.label + ' (' + rLbl + '): ' + rLbl + ' ___', quizAnswer: acc[0], explanation: cfg.note || 'Check conjugation ending & stem.' });
          });
        });
        if (!any) { TELC.showToast('Fill Grid First', 'Type your forms into the grid before grading.', false); return; }
        TELC.aiOutputs.cells[cfg.unitKey] = cMap;
        if (onComplete) onComplete(loc);
        var errs = loc.filter(function (x) { return !x.ok; }).slice(0, 14).map(function (x) { return '[ERR] ' + x.original + ' -> ' + x.correctedPlain; }).join('\n') || 'All cells accurate!';
        TELC.gradeDrill({ source: cfg.source, taskContext: cfg.title, userInput: errs, localItems: loc, taskId: 'de-' + cfg.unitKey }, function (html) {
          TELC.aiOutputs.grades[cfg.unitKey] = html; TELC.renderCurrentScope();
        });
      },
      activeConfigs: {}
    };

    /* Track Last Focused German Input for Global Umlaut Bar */
    document.addEventListener('focusin', function (ev) {
      var t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && t.type !== 'range' && t.type !== 'number' && t.type !== 'time' && t.type !== 'password') TELC.lastDeInput = t;
    });
    TELC.metrics.bootMs = +(performance.now() - bootT0).toFixed(2);
  })();
