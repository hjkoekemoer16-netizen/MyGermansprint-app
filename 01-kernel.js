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
            '<div class="flex items-start justify-between gap-2 text-xs"><div><span class="text-rose-700 line-through">❌ ' + esc(c.original) + '</span> &rarr; <span class="font-semibold">✅ ' + TELC.highlightDE(c.correctedTagged || c.correctedPlain) + '</span></div>' + (TELC.ttsBtn ? TELC.ttsBtn(c.correctedTagged || c.correctedPlain, '', '!py-0 !px-1.5 !text-[10px] shrink-0') : '') + '</div>' +
            '<div class="text-[11px] text-slate-600">💡 ' + esc(c.explanation) + '</div></div>';
        }).join('') : '<div class="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">✓ Zero errors — clean B1/B2 accuracy!</div>';
        return '<div class="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-3.5 space-y-2.5 mt-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-indigo-600 text-white !text-xs">Score: ' + esc(res.score) + '%</span><span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 !text-xs">' + esc(res.band || 'B1 Track') + '</span>' +
            '<span class="tg ' + (res.offline ? 'bg-amber-100 text-amber-900' : 'bg-indigo-100 text-indigo-800') + '">' + (res.offline ? 'Offline Rule Grader' : '✨ Gemini AI Graded') + '</span></div>' +
            '<button type="button" data-act="open-corrections" class="text-xs font-extrabold text-indigo-700 hover:underline">🔧 Corrections Vault (' + activeCnt + ') &rarr;</button></div>' +
          '<p class="text-xs text-slate-700 font-medium">' + esc(res.summary || '') + '</p>' +
          (res.modelUpgradeTagged ? '<div class="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs flex items-start justify-between gap-2"><div><div class="text-[10px] font-extrabold uppercase text-emerald-800 mb-0.5">B1/B2 Model Upgrade</div>' + TELC.highlightDE(res.modelUpgradeTagged) + '</div>' + (TELC.ttsBtn ? TELC.ttsBtn(res.modelUpgradeTagged, 'Listen') : '') + '</div>' : '') +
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
          if (TELC.StudyTelemetry && TELC.StudyTelemetry.recordGrade) TELC.StudyTelemetry.recordGrade(opts, offRes, capOff);
          onHtmlDone(TELC.renderGradeBox(offRes, capOff), offRes, capOff); return;
        }
        var sys = 'You are a strict, encouraging telc Deutsch A2-B1 / B2 examiner. Return ONLY valid JSON: {"score":number,"band":"A2 | B1 Lock | B2 Stretch","summary":"concise coaching summary","modelUpgradeTagged":"upgraded B1+/B2 German using {m:der N} {f:die N} {n:das N} {p:die Pl} and {y:...}/{ym:...}/{yf:...}/{yn:...}/{yp:...} changed-form tags","corrections":[{"category":"Cases | Articles | Conjugation | Gender & Plural | Word Order | Prepositions | Vocabulary","original":"exact error","correctedTagged":"5-color tagged fix","correctedPlain":"plain fix","quizPrompt":"German sentence with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}]}.';
        TELC.callAI({ taskId: opts.taskId || 'grade', expectJson: true, system: sys, prompt: 'Source: ' + opts.source + '\nContext: ' + (opts.taskContext || '') + '\nSubmission:\n' + opts.userInput, maxTokens: 1600 }, function (json) {
          var res = (json && typeof json === 'object') ? json : offlineBuild();
          if (detScore !== null && !opts.hasFreeText) res.score = detScore;
          /* Single deduplicated merge: deterministic errors take priority, AI adds explanations/free-text errors */
          var mergedCorrs = (detMissed || []).concat(Array.isArray(res.corrections) ? res.corrections : []);
          var cap = TELC.logCorrections(opts.source, mergedCorrs);
          if (TELC.StudyTelemetry && TELC.StudyTelemetry.recordGrade) TELC.StudyTelemetry.recordGrade(opts, res, cap);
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
            '<div class="flex items-start justify-between gap-1.5"><div class="text-xs font-bold text-slate-900">' + esc(it.q) + '</div>' +
              ((TELC.aiOutputs.cells[cfg.unitKey] && Object.prototype.hasOwnProperty.call(TELC.aiOutputs.cells[cfg.unitKey], it.id) && TELC.ttsBtn) ? TELC.ttsBtn(it.tagged || (it.q.indexOf('___') !== -1 ? it.q.replace('___', (Array.isArray(it.accepted) ? it.accepted[0] : '') || '') : it.q), '', '!py-0.5 !px-1.5 !text-[10px] shrink-0') : '') + '</div>' + tiles +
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
    /* __V228_MP1_CORE__ */
    TELC.registerDefaults({ studySourceMeta: {}, studyGradeHistory: [], studySessionLog: {}, studyPaceNote: null });

    /* A. Study-Wide Gemini Studio AI Voice Engine (Offline IndexedDB WAV Cache — 0 KB Cloud Sync) */
    /* __V2313_FAST_ANTICLIP_TTS__ */
    (function initStudioTTS() {
      var LS_CFG = 'telc_studio_tts_cfg_v1';
      var st = { ctx:null, node:null, rate:1, fastLocal:false, busyKey:'', playKey:'', seqId:0, queue:[], onQueueDone:null, memBuf:{} };
      try {
        var sv = window.localStorage && JSON.parse(window.localStorage.getItem(LS_CFG) || '{}');
        if (sv.rate === 0.85) st.rate = 0.85;
        st.fastLocal = false; /* v23.3: Enforce HD Studio AI Voices everywhere (offline WebSpeech fallback only) */
      } catch (e) {}

      function saveCfg() {
        try { if (window.localStorage) window.localStorage.setItem(LS_CFG, JSON.stringify({ rate:st.rate, fastLocal:st.fastLocal })); } catch (e) {}
      }

      function ensureWarmAudioCtx(cb) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) { if (cb) cb(null); return null; }
        if (!st.ctx) st.ctx = new Ctx();
        var fire = function () {
          try {
            var sil = st.ctx.createBuffer(1, 128, st.ctx.sampleRate || 24000);
            var src = st.ctx.createBufferSource();
            src.buffer = sil; src.connect(st.ctx.destination); src.start(0);
          } catch (e) {}
          if (cb) cb(st.ctx);
        };
        if (st.ctx.state === 'suspended') {
          st.ctx.resume().then(function () { setTimeout(fire, 140); }).catch(fire);
        } else fire();
        return st.ctx;
      }

      function idbTts(mode, fn) { fn(null); }

      function cleanDe(raw) {
        return stripTags(String(raw || '')).replace(/\*\*/g, '').replace(/\[[^\]]*\]/g, '').replace(/❌[^→\n]+→/g, '').replace(/✅/g, '')
          .replace(/\s*\((?:ENG|EN|e\.g\.|Nom|Akk|Dat|Gen|Pl|Wo\?|Wohin\?)[^)]*\)/gi, '').replace(/___+/g, ' ').replace(/\s+/g, ' ').trim();
      }

      function clipKey(txt, voice) {
        if (TELC.computeCanonicalTtsKey) return TELC.computeCanonicalTtsKey(txt, voice || 'Kore');
        var s = 'ht2_' + (voice || 'Kore') + '::' + txt, h = 2166136261;
        for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        return 'ht2_' + (voice || 'Kore') + '_' + (h >>> 0).toString(36) + '_' + txt.length;
      }

      /* Prepends 320ms of clean digital silence so OS / Bluetooth hardware NEVER clips "Hallo"! */
      function pcm2wav(b64, mime) {
        if (TELC.Audio && TELC.Audio.pcmToAntiClipWav) return TELC.Audio.pcmToAntiClipWav(b64, mime);
        var bin = atob(String(b64 || '').replace(/\s+/g, '')), len = bin.length, pcm = new Uint8Array(len);
        for (var i = 0; i < len; i++) pcm[i] = bin.charCodeAt(i);
        if (/wav|mpeg|mp3|ogg/i.test(mime || '')) return pcm.buffer;
        var m = /rate=(\d+)/i.exec(mime || ''), sr = m ? Number(m[1]) : 24000;
        var leadSamples = Math.round(sr * 0.32), tailSamples = Math.round(sr * 0.08);
        var leadBytes = leadSamples * 2, tailBytes = tailSamples * 2;
        var totalLen = leadBytes + len + tailBytes;
        var wav = new ArrayBuffer(44 + totalLen), v = new DataView(wav);
        var wr = function (o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); };
        wr(0, 'RIFF'); v.setUint32(4, 36 + totalLen, true); wr(8, 'WAVE'); wr(12, 'fmt ');
        v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
        wr(36, 'data'); v.setUint32(40, totalLen, true);
        /* Bytes 44 .. 44+leadBytes are already 0x00 silence */
        new Uint8Array(wav, 44 + leadBytes).set(pcm);
        return wav;
      }

      function syncBtns() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-act="studio-tts"]'), function (b) {
          var t = cleanDe(b.getAttribute('data-txt')), v = b.getAttribute('data-v') || 'Kore', k = clipKey(t, v);
          var lbl = b.getAttribute('data-lbl') || '', ico = TELC.icon || function () { return ''; };
          if (st.busyKey === k) b.innerHTML = ico('spinner') + (lbl ? '<span>' + esc(lbl) + '</span>' : '');
          else if (st.playKey === k) b.innerHTML = ico('stop') + (lbl ? '<span>Stop</span>' : '');
          else b.innerHTML = ico('volume') + (lbl ? '<span>' + esc(lbl) + '</span>' : '');
        });
      }

      function stopAll(clearQ) {
        st.seqId = (st.seqId || 0) + 1;
        if (clearQ !== false) { st.queue = []; st.onQueueDone = null; }
        if (st.node) { try { st.node.onended = null; st.node.stop(); } catch (e) {} st.node = null; }
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
        st.playKey = ''; st.busyKey = ''; syncBtns();
      }

      var MALE_VOICE_RE = /\b(?:conrad|stefan|markus|killian|florian|klaus|jonas|christoph|bernd|ralf|daniel|ryan|george|guy|male)\b/i;
      var FEMALE_VOICE_RE = /\b(?:katja|amala|hedda|anna|seraphina|vicki|petra|marlene|gisela|anja|elke|alba|sonia|libby|jenny|aria|female)\b/i;
      function pickBestGermanLocalVoice(preferMale) {
        if (!('speechSynthesis' in window)) return { voice: null, matchedGender: false };
        var vs = (window.speechSynthesis.getVoices() || []).filter(function (v) { return /^de/i.test(v.lang || ''); });
        if (!vs.length) return { voice: null, matchedGender: false };
        var scoreV = function (v) {
          var nm = String(v.name || '');
          var isM = MALE_VOICE_RE.test(nm), isF = FEMALE_VOICE_RE.test(nm) || (!isM && /google\s+deutsch/i.test(nm));
          var q = /natural|online|neural|premium/i.test(nm) ? 10 : (/google/i.test(nm) ? 7 : 0);
          var g = preferMale ? (isM ? 24 : (isF ? -16 : 0)) : (isF ? 22 : (isM ? -16 : 0));
          return q + g;
        };
        vs.sort(function (a, b) { return scoreV(b) - scoreV(a); });
        var top = vs[0], topNm = String((top && top.name) || '');
        var matched = preferMale ? MALE_VOICE_RE.test(topNm) : (FEMALE_VOICE_RE.test(topNm) || /google\s+deutsch/i.test(topNm));
        return { voice: top, matchedGender: matched };
      }

      function fallbackWebSpeech(txt, k, voice, onEnd, mySeq) {
        if (!('speechSynthesis' in window)) { if (onEnd) onEnd(); return; }
        try { window.speechSynthesis.cancel(); } catch (e) {}
        if (TELC.Audio && TELC.Audio.getContext) TELC.Audio.getContext();
        var wantMale = (TELC.VoiceCasting && TELC.VoiceCasting.isMaleVoice) ? TELC.VoiceCasting.isMaleVoice(voice, 'de-DE') : /^(?:charon|puck|fenrir|orus|de_lukas|role:lukas|role:markus)$/i.test(voice || '');
        var picked = pickBestGermanLocalVoice(wantMale);
        var u = new SpeechSynthesisUtterance(' ' + txt);
        if (TELC.Audio && TELC.Audio.pinUtterance) TELC.Audio.pinUtterance(u);
        u.lang = 'de-DE';
        u.rate = (wantMale && !picked.matchedGender ? 0.93 : 0.96) * st.rate;
        u.pitch = picked.matchedGender ? 1.0 : (wantMale ? 0.84 : 1.08);
        if (picked.voice) u.voice = picked.voice;
        st.playKey = k; syncBtns();
        var done = false;
        var fin = function () {
          if (done) return;
          done = true;
          if (!mySeq || mySeq === st.seqId) { st.playKey = ''; syncBtns(); if (onEnd) onEnd(); }
        };
        u.onend = fin; u.onerror = fin;
        /* 220ms post-cancel settle prevents OS speech engine from swallowing syllable 1 */
        setTimeout(function () {
          if (mySeq && mySeq !== st.seqId) return;
          try { window.speechSynthesis.speak(u); } catch (e) { fin(); }
        }, 150);
      }

      function playWavBuf(rawBuf, k, onEnd) {
        ensureWarmAudioCtx(function (ctx) {
          if (!ctx) { if (onEnd) onEnd(); return; }
          ctx.decodeAudioData(rawBuf.slice(0), function (ab) {
            stopAll(false);
            var nd = ctx.createBufferSource();
            nd.buffer = ab; nd.playbackRate.value = st.rate; nd.connect(ctx.destination);
            st.node = nd; st.playKey = k; syncBtns();
            nd.onended = function () { st.node = null; st.playKey = ''; syncBtns(); if (onEnd) onEnd(); };
            nd.start(ctx.currentTime + 0.03);
          }, function () { st.playKey = ''; syncBtns(); if (onEnd) onEnd(); });
        });
      }

      /* Fetches or resolves WAV buffer into memory/IndexedDB (usable for parallel pre-fetching!) */
      function resolveWavBuffer(txt, voice, cb, optSilentPrewarm) {
        var k = clipKey(txt, voice);
        if (st.memBuf[k]) { cb(st.memBuf[k], k, false); return; }
        idbTts('readonly', function (store) {
          var fetchNet = function () {
            var _hasAnyTtsKey = Boolean((TELC.hasPersonalKey && TELC.hasPersonalKey()) || (TELC.HybridTTS && TELC.HybridTTS.hasCloudKey && TELC.HybridTTS.hasCloudKey()));
            if (!_hasAnyTtsKey || typeof TELC.callGeminiTTS !== 'function') {
              cb(null, k, false); return;
            }
            var gemVoice = (TELC.VoiceCasting && TELC.VoiceCasting.resolveGeminiPrebuilt) ? TELC.VoiceCasting.resolveGeminiPrebuilt(voice, 'de-DE') : (voice || 'Kore');
            var body = {
              _sfVoiceToken: voice,
              contents: [{ role: 'user', parts: [{ text: TELC.buildVerbatimTtsPrompt ? TELC.buildVerbatimTtsPrompt(txt, false) : txt }] }],
              generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: gemVoice } } } }
            };
            TELC.callGeminiTTS(body, function (d, err) {
              if (d && d._webSpeechHandled) { cb(null, k, true); return; }
              var inl = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].inlineData;
              if (err || !inl || !inl.data) { cb(null, k, false); return; }
              var wav = pcm2wav(inl.data, inl.mimeType || '');
              if (TELC.Audio && TELC.Audio.isValidSpeechWav && !TELC.Audio.isValidSpeechWav(wav, txt)) {
                cb(null, k, false); return;
              }
              st.memBuf[k] = wav;
              idbTts('readwrite', function (ws) { if (ws) ws.put({ buf: wav, ts: Date.now() }, k); });
              cb(wav, k, false);
            }, Boolean(optSilentPrewarm));
          };
          if (!store) { fetchNet(); return; }
          var g = store.get(k);
          g.onsuccess = function () {
            if (g.result && g.result.buf) { st.memBuf[k] = g.result.buf; cb(g.result.buf, k); }
            else fetchNet();
          };
          g.onerror = fetchNet;
        });
      }

      function speakOne(rawText, voice, onDone, forceInstant) {
        var txt = cleanDe(rawText); if (!txt) { if (onDone) onDone(); return; }
        var v = voice || (txt.length % 2 === 0 ? 'Kore' : 'Charon'), k = clipKey(txt, v);
        if (st.playKey === k || st.busyKey === k) { stopAll(true); return; }
        stopAll(false);
        var mySeq = st.seqId;
        if (st.fastLocal || forceInstant) {
          fallbackWebSpeech(txt, k, v, onDone, mySeq);
          return;
        }
        st.busyKey = k; syncBtns();
        ensureWarmAudioCtx();
        resolveWavBuffer(txt, v, function (wav, _ck, webSpeechDone) {
          if (mySeq !== st.seqId) return;
          st.busyKey = '';
          if (webSpeechDone) { syncBtns(); if (onDone) onDone(); return; }
          if (wav) playWavBuf(wav, k, function () { if (mySeq === st.seqId && onDone) onDone(); });
          else fallbackWebSpeech(txt, k, v, onDone, mySeq);
        });
      }

      function splitSentencesForStreaming(rawText) {
        var clean = cleanDe(rawText);
        if (!clean) return [];
        /* Q3A: Keep 1–4 sentence turns (<= 440 chars) as ONE single cohesive audio request! */
        if (clean.length <= 440) return [clean];
        var parts = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
        var chunks = [], cur = '';
        parts.forEach(function (p) {
          var s = p.trim(); if (!s) return;
          if (!cur) { cur = s; }
          else if ((cur.length + 1 + s.length) <= 380) { cur += ' ' + s; }
          else { chunks.push(cur); cur = s; }
        });
        if (cur) chunks.push(cur);
        return chunks;
      }

      TELC.StudioTTS = {
        warmUp: ensureWarmAudioCtx,
        clearMemCache: function () { st.memBuf = {}; },
        hasMemClip: function (rawDe, voice) { var t = cleanDe(rawDe); return t ? Boolean(st.memBuf[clipKey(t, voice || 'Kore')]) : false; },
        hydrateOrFetchClip: function (rawDe, voice, allowNet, cb) {
          var t = cleanDe(rawDe); if (!t) { if (cb) cb(false); return; }
          var v = voice || 'Kore', k = clipKey(t, v);
          if (st.memBuf[k]) { if (cb) cb(true, k); return; }
          if (allowNet) { resolveWavBuffer(t, v, function (wav) { if (cb) cb(Boolean(wav), k); }, true); return; }
          idbTts('readonly', function (store) {
            if (!store) { if (cb) cb(false, k); return; }
            var g = store.get(k);
            g.onsuccess = function () {
              if (g.result && g.result.buf) { st.memBuf[k] = g.result.buf; if (cb) cb(true, k); }
              else if (cb) cb(false, k);
            };
            g.onerror = function () { if (cb) cb(false, k); };
          });
        },
        isPlaying: function () { return Boolean(st.playKey || st.busyKey || st.queue.length); },
        isFastLocal: function () { return Boolean(st.fastLocal); },
        toggleFastLocal: function () {
          st.fastLocal = !st.fastLocal; saveCfg();
          TELC.showToast(st.fastLocal ? '⚡ Instant Local Voice: ON (~0.05s)' : '🎧 Studio AI Neural Voice: ON',
            st.fastLocal ? 'Zero-wait OS neural German voice active for rapid conversation.' : 'Chunked parallel Gemini Studio voices active (with 320ms anti-clip pad).', false);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        },
        speak: function (txt, voice, onDone) {
          st.queue = []; st.onQueueDone = null;
          var chunks = splitSentencesForStreaming(txt);
          if (chunks.length > 1 && !st.fastLocal) {
            this.playQueue(chunks, voice, onDone);
          } else {
            speakOne(txt, voice, onDone);
          }
        },
        /* Parallel Pre-Fetch Streaming: Sentence 1 plays in ~0.8s while Sentence 2 downloads concurrently! */
        playQueue: function (arr, voice, onAllDone) {
          stopAll(true);
          var list = (arr || []).map(cleanDe).filter(Boolean);
          if (!list.length) { if (onAllDone) onAllDone(); return; }
          var v = voice || 'Kore';
          st.onQueueDone = onAllDone || null;
          if (st.fastLocal) {
            speakOne(list.join(' '), v, function () { var cb = st.onQueueDone; st.onQueueDone = null; if (cb) cb(); }, true);
            return;
          }
          var mySeq = st.seqId;
          ensureWarmAudioCtx();
          var playIdx = function (i) {
            if (mySeq !== st.seqId) return;
            if (i >= list.length) {
              var doneCb = st.onQueueDone; st.onQueueDone = null;
              if (doneCb) doneCb();
              return;
            }
            var sentence = list[i], k = clipKey(sentence, v);
            st.busyKey = k; syncBtns();
            resolveWavBuffer(sentence, v, function (wav, _ck, wsHandled) {
              if (mySeq !== st.seqId) return;
              st.busyKey = '';
              if (wsHandled) {
                /* Wait for browser speechSynthesis to finish current chunk before advancing */
                var pollWs = function () {
                  if (mySeq !== st.seqId) return;
                  if (window.speechSynthesis && window.speechSynthesis.speaking) { setTimeout(pollWs, 90); return; }
                  playIdx(i + 1);
                };
                setTimeout(pollWs, 220);
                return;
              }
              if (wav) playWavBuf(wav, k, function () { if (mySeq === st.seqId) playIdx(i + 1); });
              else fallbackWebSpeech(sentence, k, v, function () { if (mySeq === st.seqId) playIdx(i + 1); }, mySeq);
            });
          };
          playIdx(0);
        },
        stop: function () { stopAll(true); },
        getRate: function () { return st.rate; },
        toggleRate: function () {
          st.rate = st.rate === 1 ? 0.85 : 1;
          if (st.node) st.node.playbackRate.value = st.rate;
          saveCfg();
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        }
      };

      TELC.ttsBtn = function (rawDe, label, extraCls, voice) {
        var clean = cleanDe(rawDe); if (!clean) return '';
        var v = voice || 'Kore', lbl = label || '', ico = TELC.icon ? TELC.icon('volume') : '🔊';
        return '<button type="button" data-act="studio-tts" data-txt="' + esc(clean) + '" data-v="' + esc(v) + '" data-lbl="' + esc(lbl) + '" class="bg !py-0.5 !px-2 !text-[11px] ' + (extraCls || '') + '" title="Play German Voice">' + ico + (lbl ? '<span>' + esc(lbl) + '</span>' : '') + '</button>';
      };
    })();

    /* B. Universal Study Source Lock, Manual Override & 2-Slot Teacher Homework Recovery */
    TELC.StudySource = {
      get: function (mod) {
        var all = TELC.state.studySourceMeta = TELC.state.studySourceMeta || {};
        if (!all[mod]) all[mod] = { src:'', label:'', override:false, preview:false, gradedPct:null, teacherSlot:null };
        return all[mod];
      },
      isLocked: function (mod, hasCustom) { return Boolean(hasCustom && !this.get(mod).override); },
      assign: function (mod, srcLabel, subLabel, isTeacher, teacherPayload) {
        var m = this.get(mod);
        if (isTeacher && teacherPayload !== undefined) m.teacherSlot = { payload:JSON.parse(JSON.stringify(teacherPayload)), src:srcLabel, label:subLabel||'', ts:Date.now() };
        m.src = srcLabel || ''; m.label = subLabel || ''; m.override = false; m.preview = false; m.gradedPct = null;
        m.isTeacherActive = Boolean(isTeacher);
      },
      stashIfTeacher: function (mod, currentPayload) {
        var m = this.get(mod);
        if (m.isTeacherActive && currentPayload && !m.teacherSlot) {
          m.teacherSlot = { payload:JSON.parse(JSON.stringify(currentPayload)), src:m.src || '👩‍🏫 AI Teacher Mode', label:m.label || '', ts:Date.now() };
        }
      },
      markGraded: function (mod, pct) { var m = this.get(mod); if (typeof pct === 'number') m.gradedPct = Math.round(pct); },
      renderBanner: function (opts) {
        var mod = opts.mod, hasCustom = Boolean(opts.hasCustom), m = this.get(mod), locked = hasCustom && !m.override;
        var srcTxt = hasCustom ? (m.src || opts.fallbackCustomSrc || '✨ Custom AI Set') : (opts.builtInLabel || '📘 Built-In Core Drills');
        var hasRestore = Boolean(m.teacherSlot && (!hasCustom || !m.isTeacherActive));
        var grBadge = (hasCustom && typeof m.gradedPct === 'number') ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ Graded ' + m.gradedPct + '%</span>' : '';
        if (!hasCustom) {
          return '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 text-xs">' +
            '<div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-slate-100 text-slate-800 border border-slate-200">📘 Active Source: ' + esc(srcTxt) + '</span>' +
            (opts.hint ? '<span class="text-[11px] text-slate-500">' + esc(opts.hint) + '</span>' : '') + '</div>' +
            (hasRestore ? '<button type="button" data-act="ss-restore-teacher" data-mod="' + esc(mod) + '" class="bp !py-1 !px-2.5 !text-[11px]">↩ Restore Teacher Assignment (' + esc(m.teacherSlot.label || 'Homework') + ')</button>' : '') + '</div>';
        }
        return '<div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 text-xs">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg ' + (locked ? 'bg-indigo-100 text-indigo-900 border border-indigo-300' : 'bg-amber-100 text-amber-950 border border-amber-300') + '">' +
              (locked ? ((TELC.icon ? TELC.icon('lock') : '🔒') + ' <span>Active Source:</span> ') : ((TELC.icon ? TELC.icon('unlock') : '🔓') + ' <span>Override Unlocked • Stored:</span> ')) + esc(srcTxt) + (opts.count ? ' (' + opts.count + ')' : '') + '</span>' + grBadge +
            '<span class="text-[11px] ' + (locked ? 'text-slate-500' : 'text-amber-900 font-semibold') + '">' +
              (locked ? (opts.lockHint || 'Protected so assigned work is never accidentally overwritten.') : 'Filters unlocked — preview built-in or generate a custom AI set.') + '</span></div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-act="ss-tog-override" data-mod="' + esc(mod) + '" class="' + (m.override ? 'ba' : 'bp') + ' !py-1 !px-2.5 !text-[11px]">' + (m.override ? ((TELC.icon ? TELC.icon('lock') : '🔒') + '<span>Lock Active Set</span>') : ((TELC.icon ? TELC.icon('unlock') : '🔓') + '<span>Manual Override</span>')) + '</button>' +
            (m.override && opts.allowPreview !== false ? '<button type="button" data-act="ss-tog-preview" data-mod="' + esc(mod) + '" class="bg !py-1 !px-2.5 !text-[11px]">' + (m.preview ? '✨ View Active AI Set' : '📘 Preview Built-In') + '</button>' : '') +
            (hasRestore ? '<button type="button" data-act="ss-restore-teacher" data-mod="' + esc(mod) + '" class="bd !py-1 !px-2.5 !text-[11px]">↩ Restore Teacher Set</button>' : '') +
            (opts.clearAct ? '<button type="button" data-act="' + esc(opts.clearAct) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">' + (TELC.icon ? TELC.icon('undo') : '↩') + '<span>Clear AI</span></button>' : '') +
          '</div></div>';
      },
      restoreHandlers: {}
    };

    /* C. Hybrid Session Tracker + Zero-Lag 50-Item Synced History + Re-Try Missed Items */
    (function initStudyTelemetry() {
      var ui = { openHist:{}, openEntry:{}, retryCfg:null, retryAns:{}, retryRes:null }, lastActMs = Date.now();
      ['pointerdown','keydown','input'].forEach(function (ev) { window.addEventListener(ev, function () { lastActMs = Date.now(); }, true); });
      function curDayId() { return (TELC.state && TELC.state.selectedDayId) || '2026-12-21'; }
      function ensureDayLog(dId) {
        var map = TELC.state.studySessionLog = TELC.state.studySessionLog || {};
        if (!map[dId]) map[dId] = { minByMod:{}, manualDone:{}, partial:{}, drills:0, sumPct:0, gradedCnt:0, updatedAt:0 };
        return map[dId];
      }
      /* Idle-safe 30s active study minute ticker (pauses automatically after 90s idle) */
      setInterval(function () {
        if (document.visibilityState === 'hidden' || !TELC.state || TELC.state.activeTab !== 'study') return;
        if (Date.now() - lastActMs > 90000) return;
        var sub = TELC.state.studySubTab || 'roadmap', lg = ensureDayLog(curDayId());
        lg.minByMod[sub] = Math.round(((Number(lg.minByMod[sub]) || 0) + 0.5) * 10) / 10;
        SafeStorage.set('telc_sprint_state_v2', TELC.state, false);
      }, 30000);

      function inferModFromSource(src) {
        var s = String(src || '').toLowerCase();
        if (/teacher|diagnostic|vault clinic/.test(s)) return 'teachermode';
        if (/mock|langua oral/.test(s)) return 'mockexams';
        if (/visual map|workbook/.test(s)) return 'vgm';
        if (/verb/.test(s)) return 'verbs';
        if (/vocab/.test(s)) return 'vocab';
        if (/sentence/.test(s)) return 'sentbuilder';
        if (/cloze/.test(s)) return 'cloze';
        if (/sprachbausteine/.test(s)) return 'lessons';
        if (/7 repair/.test(s)) return 'drills';
        if (/brief/.test(s)) return 'write';
        if (/oral/.test(s)) return 'oral';
        return (TELC.state && TELC.state.studySubTab) || 'grammar';
      }

      TELC.StudyTelemetry = {
        ui: ui,
        ensureDayLog: ensureDayLog,
        recordGrade: function (opts, res, captured) {
          if (!res || typeof res.score !== 'number') return;
          var dObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id:curDayId(), shortDate:'Today' };
          var mod = opts.mod || inferModFromSource(opts.source);
          TELC.StudySource.markGraded(mod, res.score);
          var hist = TELC.state.studyGradeHistory = Array.isArray(TELC.state.studyGradeHistory) ? TELC.state.studyGradeHistory : [];
          var now = Date.now(), title = String(opts.taskContext || opts.source || 'Drill').slice(0, 110);
          if (hist[0] && hist[0].mod === mod && hist[0].title === title && hist[0].score === res.score && (now - (hist[0].ts || 0) < 8000)) return;
          var errs = (captured || res.corrections || []).slice(0, 8).map(function (c) {
            return [String(c.category||'Grammar').slice(0,24), String(c.original||'').slice(0,110), String(c.correctedTagged||c.correctedPlain||'').slice(0,140), String(c.quizPrompt||'').slice(0,130), String(c.quizAnswer||c.correctedPlain||'').slice(0,80), String(c.explanation||'').slice(0,120)];
          });
          hist.unshift({
            id:'gh_' + now + '_' + Math.floor(Math.random()*99), ts:now, dayId:dObj.id, dateLbl:dObj.shortDate || dObj.id,
            mod:mod, src:String(opts.source||'Study').slice(0,60), title:title, score:Math.round(res.score),
            band:String(res.band||'B1 Track').slice(0,32), aiMeta:String(res._aiMeta || (res.offline ? 'Offline Rule' : 'Gemini AI')).slice(0,42),
            sum:String(res.summary||'').slice(0,220), upg:String(res.modelUpgradeTagged||'').slice(0,340), errs:errs
          });
          if (hist.length > 50) hist.length = 50;
          var lg = ensureDayLog(dObj.id);
          lg.drills = (Number(lg.drills) || 0) + 1; lg.gradedCnt = (Number(lg.gradedCnt) || 0) + 1;
          lg.sumPct = (Number(lg.sumPct) || 0) + Math.round(res.score); lg.updatedAt = now;
          /* Trim session logs older than 45 days to keep state ultra-lean */
          var sKeys = Object.keys(TELC.state.studySessionLog).sort();
          while (sKeys.length > 45) delete TELC.state.studySessionLog[sKeys.shift()];
          TELC.saveState();
          if (TELC.completeStudySessionAuto) TELC.completeStudySessionAuto(mod, Math.round(res.score), { silentToast: false });
        },
        getMetrics: function (dayId) {
          var st = TELC.state, dId = dayId || curDayId(), lg = ensureDayLog(dId);
          var totMin = Object.keys(lg.minByMod || {}).reduce(function (s, k) { return s + (Number(lg.minByMod[k]) || 0); }, 0);
          var outM = (lg.minByMod.write||0) + (lg.minByMod.oral||0) + (lg.minByMod.mockexams||0);
          var inpM = (lg.minByMod.vocab||0) + (lg.minByMod.roadmap||0);
          var repM = Math.max(0, totMin - outM - inpM);
          var hist = st.studyGradeHistory || [], cut7 = Date.now() - 7 * 86400000;
          var h7 = hist.filter(function (h) { return (h.ts || 0) >= cut7; });
          var avg7 = h7.length ? Math.round(h7.reduce(function (s, h) { return s + (Number(h.score)||0); }, 0) / h7.length) : (lg.gradedCnt ? Math.round(lg.sumPct / lg.gradedCnt) : null);
          var corrs = st.correctionsLog || [], actVault = corrs.filter(function (c) { return c && !c.mastered; }).length;
          var mastVault = corrs.filter(function (c) { return c && c.mastered; }).length;
          var doneMods = Object.keys(lg.manualDone || {}).filter(function (k) { return lg.manualDone[k]; }).length;
          var partMods = Object.keys(lg.partial || {}).filter(function (k) { return lg.partial[k]; }).length;
          return { activeMin:Math.round(totMin), drillsToday:lg.drills||0, avg7d:avg7, outMin:Math.round(outM), repMin:Math.round(repM), inpMin:Math.round(inpM), actVault:actVault, mastVault:mastVault, doneMods:doneMods, partMods:partMods };
        },
        renderModuleFooter: function (mod, modLabel) {
          var dId = curDayId(), lg = ensureDayLog(dId), mMin = Math.round(Number((lg.minByMod||{})[mod]) || 0);
          var isDone = Boolean((lg.manualDone||{})[mod]), isPart = Boolean((lg.partial||{})[mod]);
          var hist = (TELC.state.studyGradeHistory || []).filter(function (h) { return !h.deleted && h.mod === mod; });
          var open = Boolean(ui.openHist[mod]), rate = TELC.StudioTTS ? TELC.StudioTTS.getRate() : 1;
          var retryHtml = '';
          if (ui.retryCfg && ui.retryCfg.mod === mod) {
            retryHtml = '<div class="p-3 rounded-xl bg-amber-50/90 border border-amber-300 space-y-2 text-xs">' +
              '<div class="flex justify-between items-center"><span class="font-extrabold text-amber-950">🔄 Re-Try Missed Items: ' + esc(ui.retryCfg.title) + '</span><button type="button" data-act="st-retry-close" class="bg !py-0.5 !px-2 !text-[11px]">Close</button></div>' +
              ui.retryCfg.errs.map(function (e, idx) {
                var r = ui.retryRes && ui.retryRes[idx];
                return '<div class="sc !bg-white space-y-1"><div class="flex justify-between items-center text-[11px]"><span class="font-bold text-violet-900">' + (idx + 1) + '. ' + esc(e[0]) + ' — ' + esc(e[5]) + '</span>' + TELC.ttsBtn(e[2], '', '!py-0 !px-1.5 !text-[10px]') + '</div>' +
                  '<div class="font-bold text-slate-900">' + esc(e[3] || ('Fix: ' + e[1])) + '</div>' +
                  '<input type="text" data-st-retry="' + idx + '" value="' + esc(ui.retryAns[idx] || '') + '" placeholder="Type corrected German..." class="in' + (r ? (r.ok ? ' ok' : ' er') : '') + '" />' +
                  (r ? '<div class="text-[11px] font-semibold">' + (r.ok ? '✓ Spot on! ' : 'Target: ') + TELC.highlightDE(e[2]) + '</div>' : '') + '</div>';
              }).join('') +
              '<div class="flex justify-end"><button type="button" data-act="st-retry-check" class="bp !py-1 !px-3">✓ Check Answers</button></div></div>';
          }
          var drawerHtml = !open ? '' : '<div class="space-y-2 pt-2 border-t border-slate-200">' +
            (hist.length ? hist.slice(0, 15).map(function (h) {
              var exp = Boolean(ui.openEntry[h.id]);
              return '<div class="sc !bg-white space-y-1.5 text-xs">' +
                '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
                  '<div class="flex flex-wrap items-center gap-1.5"><span class="tg ' + (h.score >= 75 ? 'bg-emerald-100 text-emerald-900' : h.score >= 60 ? 'bg-amber-100 text-amber-950' : 'bg-rose-100 text-rose-900') + '">Score: ' + h.score + '%</span>' +
                  '<span class="tg bg-slate-100 text-slate-700">' + esc(h.band) + '</span><strong class="text-slate-900">' + esc(h.title) + '</strong><span class="text-[11px] text-slate-400">• ' + esc(h.dateLbl) + '</span></div>' +
                  '<div class="flex items-center gap-1">' +
                    (h.errs && h.errs.length ? '<button type="button" data-act="st-retry-open" data-hid="' + esc(h.id) + '" class="ba !py-0.5 !px-2 !text-[11px]">🔄 Re-Try (' + h.errs.length + ')</button>' : '') +
                    '<button type="button" data-act="st-hist-entry" data-hid="' + esc(h.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">' + (exp ? '▲ Hide' : '▼ Details') + '</button></div></div>' +
                (!exp ? '' : '<div class="pt-1.5 border-t border-slate-100 space-y-1.5">' +
                  (h.sum ? '<p class="text-slate-700">' + esc(h.sum) + '</p>' : '') +
                  (h.upg ? '<div class="p-2 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-start justify-between gap-2"><div><div class="text-[10px] font-extrabold uppercase text-emerald-800">✨ Model Upgrade</div>' + TELC.highlightDE(h.upg) + '</div>' + TELC.ttsBtn(h.upg, 'Listen') + '</div>' : '') +
                  ((h.errs && h.errs.length) ? '<div class="space-y-1">' + h.errs.map(function (e) {
                    return '<div class="p-1.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"><div><span class="tg bg-violet-100 text-violet-900 mr-1">' + esc(e[0]) + '</span><span class="line-through text-rose-700">❌ ' + esc(e[1]) + '</span> &rarr; <strong>✅ ' + TELC.highlightDE(e[2]) + '</strong></div>' + TELC.ttsBtn(e[2], '', '!py-0 !px-1.5 !text-[10px]') + '</div>';
                  }).join('') + '</div>' : '<div class="text-emerald-700 font-bold">✓ Zero errors in this session!</div>') +
                '</div>') + '</div>';
            }).join('') : '<div class="text-xs text-slate-400 text-center py-3">No graded sessions cached for ' + esc(modLabel || mod) + ' yet.</div>') + '</div>';

          return '<div class="cd !p-3 !border-slate-200 bg-slate-50/70 space-y-2 mt-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<span class="tg bg-indigo-100 text-indigo-900">📊 Session Tracker (' + esc(modLabel || mod) + ')</span>' +
                '<span class="text-[11px] font-bold text-slate-600">⏱️ Active Today: ' + mMin + 'm</span>' +
                '<label class="inline-flex items-center gap-1.5 font-bold text-emerald-900 cursor-pointer bg-white border border-emerald-300 rounded-lg px-2 py-0.5"><input type="checkbox" data-act="st-mod-done" data-mod="' + esc(mod) + '" ' + (isDone ? 'checked' : '') + ' /> ✓ Completed Session</label>' +
                '<label class="inline-flex items-center gap-1.5 font-semibold text-amber-900 cursor-pointer bg-white border border-amber-200 rounded-lg px-2 py-0.5"><input type="checkbox" data-act="st-mod-part" data-mod="' + esc(mod) + '" ' + (isPart ? 'checked' : '') + ' /> ⏳ Partial (Out of Time)</label></div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="studio-tts-rate" class="bg !py-1 !px-2 !text-[11px]" title="Toggle Gemini Studio Voice Speed">🔊 Voice: ' + rate + '&times;</button>' +
                '<button type="button" data-act="st-hist-tog" data-mod="' + esc(mod) + '" class="' + (open ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">📜 Past Results (' + hist.length + ')</button></div></div>' +
            retryHtml + drawerHtml + '</div>';
        }
      };

      TELC.registerActions({
        'studio-tts': function (el) { TELC.StudioTTS.speak(el.getAttribute('data-txt') || '', el.getAttribute('data-v') || 'Kore'); },
        'studio-tts-seq': function (el) { var raw = el.getAttribute('data-txts') || ''; TELC.StudioTTS.playQueue(raw.split('||'), el.getAttribute('data-v') || 'Kore'); },
        'studio-tts-rate': function () { TELC.StudioTTS.toggleRate(); },
        'ss-tog-override': function (el) { var m = TELC.StudySource.get(el.getAttribute('data-mod')); m.override = !m.override; if (!m.override) m.preview = false; TELC.saveState(); if (TELC.renderCurrentScope) TELC.renderCurrentScope(); },
        'ss-tog-preview': function (el) { var m = TELC.StudySource.get(el.getAttribute('data-mod')); m.preview = !m.preview; TELC.saveState(); if (TELC.renderCurrentScope) TELC.renderCurrentScope(); },
        'ss-restore-teacher': function (el) {
          var mod = el.getAttribute('data-mod'), m = TELC.StudySource.get(mod), fn = TELC.StudySource.restoreHandlers[mod];
          if (m.teacherSlot && typeof fn === 'function') { fn(m.teacherSlot); m.src = m.teacherSlot.src; m.label = m.teacherSlot.label; m.override = false; m.preview = false; m.isTeacherActive = true; TELC.saveState(true); TELC.showToast('↩ Teacher Assignment Restored', m.src + ' reloaded.', false); if (TELC.renderCurrentScope) TELC.renderCurrentScope(); }
        },
        'st-mod-done': function (el) { var mod = el.getAttribute('data-mod'), lg = ensureDayLog(curDayId()); lg.manualDone[mod] = !lg.manualDone[mod]; if (lg.manualDone[mod]) lg.partial[mod] = false; lg.updatedAt = Date.now(); TELC.saveState(true); if (TELC.renderCurrentScope) TELC.renderCurrentScope(); },
        'st-mod-part': function (el) { var mod = el.getAttribute('data-mod'), lg = ensureDayLog(curDayId()); lg.partial[mod] = !lg.partial[mod]; if (lg.partial[mod]) lg.manualDone[mod] = false; lg.updatedAt = Date.now(); TELC.saveState(true); if (TELC.renderCurrentScope) TELC.renderCurrentScope(); },
        'st-hist-tog': function (el) { var mod = el.getAttribute('data-mod'); ui.openHist[mod] = !ui.openHist[mod]; if (TELC.renderCurrentScope) TELC.renderCurrentScope(); },
        'st-hist-entry': function (el) { var id = el.getAttribute('data-hid'); ui.openEntry[id] = !ui.openEntry[id]; if (TELC.renderCurrentScope) TELC.renderCurrentScope(); },
        'st-retry-open': function (el) {
          var id = el.getAttribute('data-hid'), hit = (TELC.state.studyGradeHistory || []).filter(function (x) { return x.id === id; })[0];
          if (hit && hit.errs && hit.errs.length) { ui.retryCfg = hit; ui.retryAns = {}; ui.retryRes = null; if (TELC.renderCurrentScope) TELC.renderCurrentScope(); }
        },
        'st-retry-close': function () { ui.retryCfg = null; ui.retryRes = null; if (TELC.renderCurrentScope) TELC.renderCurrentScope(); },
        'st-retry-check': function () {
          if (!ui.retryCfg) return; var res = {}, right = 0;
          ui.retryCfg.errs.forEach(function (e, i) {
            var u = normAns(ui.retryAns[i] || ''), ok = Boolean(u && (u === normAns(e[4]) || u === normAns(stripTags(e[2]))));
            res[i] = { ok:ok }; if (ok) right++;
          });
          ui.retryRes = res; TELC.showToast('Re-Try Checked', right + '/' + ui.retryCfg.errs.length + ' missed items fixed!', false);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        }
      });
      document.addEventListener('input', function (ev) {
        var t = ev.target; if (t && t.hasAttribute('data-st-retry')) ui.retryAns[t.getAttribute('data-st-retry')] = t.value;
      });
    })();

    /* __V230_MP2_ICONS_AND_BRAND__ */
    TELC.registerDefaults({ colorPalette: 'P1' });

    (function initStandfestIconsAndBrand() {
      var PAL_LS_KEY = 'telc_palette_v23';
      var PALETTES = {
        P1: { id:'P1', name:'Midnight Indigo & Warm Gold', tag:'Default', hdr1:'#1e1b4b', hdr2:'#17153b', pri:'#4f46e5', ring:'#818cf8', acc:'#fbbf24', desc:'Deep midnight indigo header & primary buttons accented by a warm golden keystone.' },
        P2: { id:'P2', name:'Bremen Navy & Emerald Sanctuary', tag:'Hanseatic', hdr1:'#091e2c', hdr2:'#063b2e', pri:'#059669', ring:'#34d399', acc:'#fcd34d', desc:'Calm Northern German navy & rich emerald green with warm gold highlights.' },
        P3: { id:'P3', name:'Royal Slate & German Gold-Crimson', tag:'Exam Focus', hdr1:'#111827', hdr2:'#1f2937', pri:'#d97706', ring:'#f59e0b', acc:'#fbbf24', desc:'Executive charcoal slate paired with warm amber-gold primary controls.' },
        P4: { id:'P4', name:'Crisp Cobalt & Nordic Sky', tag:'High Clarity', hdr1:'#0f172a', hdr2:'#1e3a8a', pri:'#2563eb', ring:'#60a5fa', acc:'#fde047', desc:'Bright cobalt blue & crisp sky accents for maximum daytime clarity.' }
      };

      /* Hybrid Duotone Vector SVG Dictionary (Style U4: 2px rounded strokes + 20% duotone tint) */
      var GLYPHS = {
        command:  '<rect x="3" y="4" width="18" height="17" rx="3" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2"/><path d="M8 2v4M16 2v4M3 9h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        faith:    '<circle cx="12" cy="8.5" r="5" fill="currentColor" fill-opacity=".18"/><path d="M12 3v18M7.2 8.5h9.6" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
        study:    '<path d="M2 9l10-5 10 5-10 5-10-5z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 11.6v4.9c0 1.8 2.7 3.2 6 3.2s6-1.4 6-3.2v-4.9M20 9.5v5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        exercise: '<rect x="5" y="6.5" width="2.8" height="11" rx="1.2" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.9"/><rect x="16.2" y="6.5" width="2.8" height="11" rx="1.2" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.9"/><path d="M2.5 9.5v5M21.5 9.5v5M7.8 12h8.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
        family:   '<circle cx="9" cy="8" r="3" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2"/><circle cx="16.5" cy="9.5" r="2.4" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.9"/><path d="M3.5 19.2c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2M14.3 19.2c.3-2.2 1.8-3.8 3.9-3.8 1.5 0 2.7.8 3.3 2.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        /* __V2392_TEACHER_CAP_GLYPH__ */ teacherCap:'<path d="M12 3L2.5 8l9.5 5 9.5-5L12 3z" fill="currentColor" fill-opacity=".26" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/><path d="M6.5 10.4v4.8c0 1.9 2.5 3.5 5.5 3.5s5.5-1.6 5.5-3.5v-4.8M20.5 8.5v5.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20.5" cy="14.6" r="1.25" fill="currentColor"/>',
        household:'<path d="M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9.5z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10.2c1.2 1.4 1.6 2.3 1.6 3.1a1.6 1.6 0 0 1-3.2 0c0-.8.4-1.7 1.6-3.1zM12 14.9V18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        trips:    '<circle cx="12" cy="10" r="2.8" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width="2"/><path d="M12 2.5c4.2 0 7.5 3.2 7.5 7.4 0 5.3-7.5 11.6-7.5 11.6S4.5 15.2 4.5 9.9c0-4.2 3.3-7.4 7.5-7.4z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
        shield:   '<path d="M12 2.5L19.5 5.3v6.5c0 4.8-3.3 8-7.5 9.7-4.2-1.7-7.5-4.9-7.5-9.7V5.3L12 2.5z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6.8v10.4M9.5 9.2h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        bell:     '<path d="M6 10a6 6 0 0 1 12 0c0 4.5 1.8 6 1.8 6H4.2S6 14.5 6 10z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 19a2.2 2.2 0 0 0 4 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        bellOff:  '<path d="M6 10a6 6 0 0 1 11.4-2.6M18 13.5c.5 1.6 1.8 2.5 1.8 2.5H6.5M10 19a2.2 2.2 0 0 0 4 0M3.5 3.5l17 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        cloud:    '<path d="M6.5 18.5h11a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.3 9a4.5 4.5 0 0 0-.8 9.5z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
        search:   '<circle cx="11" cy="11" r="6.5" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
        sun:      '<circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.2M12 19.3v2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M2.5 12h2.2M19.3 12h2.2M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        moon:     '<path d="M20.2 14.6A8 8 0 0 1 9.4 3.8a8.2 8.2 0 1 0 10.8 10.8z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
        palette:  '<path d="M12 3a9 9 0 0 0 0 18c1.4 0 2.4-1 2.4-2.3 0-.6-.2-1.1-.6-1.5-.3-.4-.5-.9-.5-1.4 0-1.2 1-2.1 2.2-2.1H17a4 4 0 0 0 4-4C21 5.9 16.9 3 12 3z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2"/><circle cx="7.8" cy="10.5" r="1.2" fill="currentColor"/><circle cx="11" cy="7.5" r="1.2" fill="currentColor"/><circle cx="15.2" cy="8.2" r="1.2" fill="currentColor"/>',
        gear:     '<circle cx="12" cy="12" r="3.2" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        volume:   '<polygon points="11 5 6.2 8.8 2.8 8.8 2.8 15.2 6.2 15.2 11 19 11 5" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M15 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        stop:     '<rect x="6" y="6" width="12" height="12" rx="2.4" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="2"/>',
        spinner:  '<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-opacity=".25" stroke-width="2.2"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
        lock:     '<rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2"/><path d="M8 11V7.3a4 4 0 0 1 8 0V11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        unlock:   '<rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2"/><path d="M8 11V7.3a4 4 0 0 1 7.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        anchor:   '<circle cx="12" cy="5.2" r="2.2" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2"/><path d="M12 7.5v13M8.5 10.5h7M5.5 15.2C5.5 18.8 8.4 21 12 21s6.5-2.2 6.5-5.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        pin:      '<path d="M9 3.5h6l-1 5.5 3 2.7v1.8H7v-1.8l3-2.7-1-5.5z" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M12 13.5v7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        clock:    '<circle cx="12" cy="12" r="8.8" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2"/><path d="M12 7.3v4.9l3.3 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        edit:     '<path d="M15.8 4.2l4 4L8.5 19.5H4.5v-4L15.8 4.2z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
        trash:    '<path d="M5.5 7h13M9.5 7V4.6h5V7M7.2 7l.8 12.5h8L16.8 7" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        plusCal:  '<rect x="3" y="4.5" width="18" height="16.5" rx="2.8" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2"/><path d="M8 2.5v3.5M16 2.5v3.5M12 10v6M9 13h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        plusChk:  '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2"/><path d="M8 12.3l2.6 2.6 5.4-5.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
        coffee:   '<path d="M4.5 8.5h11.5v5.5a5 5 0 0 1-5 5H9.5a5 5 0 0 1-5-5V8.5z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2"/><path d="M16 9.5h2a2.5 2.5 0 0 1 0 5h-2M8 3.8v2.2M12 3.8v2.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        play:     '<polygon points="7 5.2 18.5 12 7 18.8 7 5.2" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
        skip:     '<polygon points="5 6 13.5 12 5 18 5 6" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M17.5 6.2v11.6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
        undo:     '<path d="M8.5 7.5L4.5 11.5l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11.5h9.5a4.8 4.8 0 0 1 0 9.5H12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
      };

      TELC.icon = function (name, extraCls) {
        var g = GLYPHS[name] || GLYPHS.shield;
        var spin = name === 'spinner' ? ' animate-spin' : '';
        return '<svg class="' + (extraCls || 'sf-ico') + spin + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' + g + '</svg>';
      };

      function buildShieldSvg(palId) {
        var p = PALETTES[palId] || PALETTES.P1;
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
          '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + p.hdr1 + '"/><stop offset="100%" stop-color="' + p.pri + '"/></linearGradient></defs>' +
          '<rect width="100" height="100" rx="22" fill="url(#g)"/>' +
          '<path d="M50 15 L78 25 V49 C78 67 65.5 78.5 50 85 C34.5 78.5 22 67 22 49 V25 Z" fill="#ffffff" fill-opacity="0.1" stroke="' + p.ring + '" stroke-width="4" stroke-linejoin="round"/>' +
          '<rect x="30" y="48" width="5.5" height="19" rx="2.75" fill="#cbd5e1"/><rect x="38.6" y="41" width="5.5" height="26" rx="2.75" fill="#ffffff"/>' +
          '<rect x="47.15" y="29" width="5.7" height="38" rx="2.85" fill="' + p.acc + '"/><rect x="43.8" y="34.5" width="12.4" height="4.2" rx="2.1" fill="' + p.acc + '"/>' +
          '<rect x="55.9" y="41" width="5.5" height="26" rx="2.75" fill="#ffffff"/><rect x="64.5" y="48" width="5.5" height="19" rx="2.75" fill="#cbd5e1"/></svg>';
      }

      function getActivePaletteId() {
        var fromState = TELC.state && TELC.state.colorPalette;
        if (fromState && PALETTES[fromState]) return fromState;
        try { var ls = window.localStorage && window.localStorage.getItem(PAL_LS_KEY); if (ls && PALETTES[ls]) return ls; } catch (e) {}
        return 'P1';
      }

      function applyPaletteToDom(palId) {
        var pid = PALETTES[palId] ? palId : 'P1', p = PALETTES[pid];
        document.documentElement.setAttribute('data-palette', pid);
        try { if (window.localStorage) window.localStorage.setItem(PAL_LS_KEY, pid); } catch (e) {}
        var metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute('content', p.hdr1);
        var fav = document.getElementById('pwa-favicon-link');
        if (fav) {
          fav.setAttribute('type', 'image/svg+xml');
          fav.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(buildShieldSvg(pid)));
        }
      }

      TELC.Brand = {
        name: 'Standfest',
        fullName: 'Standfest — Faith, Family & German Hub',
        PALETTES: PALETTES,
        getPaletteId: getActivePaletteId,
        buildShieldSvg: buildShieldSvg,
        apply: applyPaletteToDom,
        setPalette: function (palId) {
          var pid = PALETTES[palId] ? palId : 'P1';
          TELC.state.colorPalette = pid;
          applyPaletteToDom(pid);
          TELC.saveState(true);
          if (TELC.renderMain) TELC.renderMain();
          TELC.showToast('🎨 Color Theme Applied', PALETTES[pid].name + ' active across Standfest.', false);
        },
        renderSettingsPanel: function () {
          var cur = getActivePaletteId();
          var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
          var cards = Object.keys(PALETTES).map(function (k) {
            var p = PALETTES[k], on = (k === cur);
            return '<button type="button" data-act="sf-pick-palette" data-pal="' + k + '" class="text-left p-3.5 rounded-2xl border-2 transition flex items-start gap-3 ' +
              (on ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20' : 'border-slate-200 bg-white hover:border-slate-300') + '">' +
              '<div class="w-14 h-14 rounded-2xl overflow-hidden shadow-md shrink-0">' + buildShieldSvg(k) + '</div>' +
              '<div class="min-w-0 flex-1 space-y-1">' +
                '<div class="flex flex-wrap items-center justify-between gap-1">' +
                  '<span class="text-xs font-extrabold text-slate-900">' + esc(k + ' • ' + p.name) + '</span>' +
                  '<span class="tg ' + (on ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700') + '">' + (on ? '✓ Active' : esc(p.tag)) + '</span></div>' +
                '<p class="text-[11px] text-slate-600 leading-snug">' + esc(p.desc) + '</p>' +
                '<div class="flex items-center gap-1.5 pt-0.5">' +
                  '<span class="w-4 h-4 rounded-full border border-black/15" style="background:' + p.hdr1 + '"></span>' +
                  '<span class="w-4 h-4 rounded-full border border-black/15" style="background:' + p.pri + '"></span>' +
                  '<span class="w-4 h-4 rounded-full border border-black/15" style="background:' + p.acc + '"></span></div>' +
              '</div></button>';
          }).join('');

          return '<div class="cd space-y-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">' +
              '<div class="flex items-center gap-2.5">' +
                '<div class="w-10 h-10 rounded-xl overflow-hidden shadow">' + buildShieldSvg(cur) + '</div>' +
                '<div><h3 class="text-base font-extrabold text-slate-900">Standfest — Color Theme &amp; Brand Identity</h3>' +
                '<p class="text-xs text-slate-500">5-Pillar Shield &amp; Golden Cross-Keystone &bull; Choose your active color palette (P1 default) &amp; Light/Dark mode.</p></div></div>' +
              '<div class="flex items-center gap-1.5">' +
                '<button type="button" data-act="v15-toggle-theme" class="bd">' + TELC.icon(isDark ? 'sun' : 'moon') + '<span>' + (isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode') + '</span></button>' +
                (cur !== 'P1' ? '<button type="button" data-act="sf-pick-palette" data-pal="P1" class="bg">↺ Reset P1 Default</button>' : '') +
              '</div></div>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' + cards + '</div>' +
          '</div>';
        }
      };

      TELC.registerActions({
        'sf-pick-palette': function (el) { TELC.Brand.setPalette(el.getAttribute('data-pal') || 'P1'); }
      });

      /* Apply saved palette immediately on boot & re-sync whenever state hydrates from Cloud Sync */
      applyPaletteToDom(getActivePaletteId());
      if (typeof TELC.hydrateState === 'function') {
        var prevHydrate = TELC.hydrateState;
        TELC.hydrateState = function (inc) {
          var res = prevHydrate.call(TELC, inc);
          applyPaletteToDom(getActivePaletteId());
          return res;
        };
      }
    })();

    /* __V233_MP1_GOAL_LEXICON_PREWARM__ */
    TELC.registerDefaults({
      studyGoalMode: 'dual',
      primaryExamLevel: 'A2-B1',
      runwayTargetLevel: 'C1-Fach',
      fachFocusTracks: 'Installation Electrician (DIN VDE 0100), Electrical/Automation (SPS/PLC), Mechanical, Manufacturing/Quality (FMEA/8D), Software/Systems, Aerospace/Automotive',
      vocabSrsMap: {},
      vocabCustomDeck: [],
      vocabOrbitIds: [],
      vocabFlipStyle: 'auto',
      sbAiLesson: null
    });

    /* 1. Smart Idle Background HD Audio Pre-Warmer (0ms UI impact, IndexedDB -> RAM + Top-4 Idle Net Pre-Fetch) */
    (function initStudioAudioPrewarmer() {
      var pwTimer = null, pwGen = 0, pwBusy = false, netFetchedSession = 0;

      function anyAiTaskActive() {
        return Object.keys(TELC.aiTasks || {}).length > 0 || Boolean(TELC.StudioTTS && TELC.StudioTTS.isPlaying && TELC.StudioTTS.isPlaying());
      }

      function markBtnWarmed(btn) {
        if (btn && btn.classList && !btn.classList.contains('tts-prewarmed')) {
          btn.classList.add('tts-prewarmed');
        }
      }

      function runIdleScan(genId) {
        if (genId !== pwGen || document.visibilityState === 'hidden' || !TELC.StudioTTS || !TELC.StudioTTS.hydrateOrFetchClip) return;
        var btns = Array.prototype.slice.call(document.querySelectorAll('[data-act="studio-tts"]'));
        if (!btns.length) return;

        /* Pass 1: Hydrate any already-cached IndexedDB clips into RAM immediately (0 network calls!) */
        var uncachedQueue = [], seen = {};
        var vh = window.innerHeight || 900;
        btns.forEach(function (b) {
          var txt = b.getAttribute('data-txt') || '', v = b.getAttribute('data-v') || 'Kore';
          if (!txt || txt.length > 260) return;
          var sig = v + '::' + txt;
          if (TELC.StudioTTS.hasMemClip(txt, v)) { markBtnWarmed(b); return; }
          var rect = b.getBoundingClientRect ? b.getBoundingClientRect() : { top: 100 };
          var inView = rect.top >= -120 && rect.top <= vh + 260;
          TELC.StudioTTS.hydrateOrFetchClip(txt, v, false, function (inIdb) {
            if (inIdb) {
              markBtnWarmed(b);
            } else if (inView && !seen[sig] && uncachedQueue.length < 4) {
              seen[sig] = true;
              uncachedQueue.push({ btn: b, txt: txt, v: v });
            }
          });
        });

        /* Pass 2: Only pre-generate uncached clips over network if user explicitly enabled Auto-Prewarm in Settings */
        setTimeout(function () {
          var autoPwOn = Boolean(TELC.HybridTTS && TELC.HybridTTS.getPrefs && TELC.HybridTTS.getPrefs().autoPrewarm === true);
          if (!autoPwOn) return;
          if (genId !== pwGen || pwBusy || !uncachedQueue.length || netFetchedSession >= 36) return;
          if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) return;
          pwBusy = true;
          var idx = 0;
          var nextClip = function () {
            if (genId !== pwGen || idx >= uncachedQueue.length || document.visibilityState === 'hidden') {
              pwBusy = false; return;
            }
            if (anyAiTaskActive()) {
              setTimeout(nextClip, 1600); return;
            }
            var item = uncachedQueue[idx++];
            netFetchedSession++;
            TELC.StudioTTS.hydrateOrFetchClip(item.txt, item.v, true, function (ok) {
              if (ok) markBtnWarmed(item.btn);
              setTimeout(nextClip, 950);
            });
          };
          nextClip();
        }, 320);
      }

      if (TELC.StudioTTS) {
        TELC.StudioTTS.schedulePrewarm = function () {
          pwGen++;
          var myGen = pwGen;
          if (pwTimer) clearTimeout(pwTimer);
          pwTimer = setTimeout(function () {
            if (typeof window.requestIdleCallback === 'function') {
              window.requestIdleCallback(function () { runIdleScan(myGen); }, { timeout: 1200 });
            } else {
              runIdleScan(myGen);
            }
          }, 480);
        };
      }
    })();

    /* 2. Dual-Horizon Exam & C1 + Fachsprache Goal Engine (`⚙️ Settings -> 🎯 Exam & C1 Goal`) */
    (function initGoalEngine() {
      var EXAM_SPECS = {
        'A1':       { id:'A1',       label:'telc Deutsch A1',                        oralLvl:'A1',    cefrBand:'A1' },
        'A2-B1':    { id:'A2-B1',    label:'telc Deutsch A2·B1 (Allgemein)',         oralLvl:'A2-B1', cefrBand:'A2–B1' },
        'B1':       { id:'B1',       label:'telc Deutsch B1 (Zertifikat Deutsch)',   oralLvl:'B1',    cefrBand:'B1' },
        'B2':       { id:'B2',       label:'telc Deutsch B2 (Allgemein)',            oralLvl:'B2',    cefrBand:'B2' },
        'B2-Beruf': { id:'B2-Beruf', label:'telc Deutsch B2+ Beruf (Engineering)',   oralLvl:'B2',    cefrBand:'B2 Beruf' },
        'C1':       { id:'C1',       label:'telc Deutsch C1 (Allgemein)',            oralLvl:'C1',    cefrBand:'C1' },
        'C1-HS':    { id:'C1-HS',    label:'telc Deutsch C1 Hochschule / Fachberuf', oralLvl:'C1',    cefrBand:'C1' }
      };
      var RUNWAY_SPECS = {
        'B2':      'B2 General & Workplace Fluency',
        'C1':      'C1 Advanced Academic & Professional Mastery',
        'C1-Fach': 'C1 Mastery + Engineering & DIN VDE Electrician Fachsprache'
      };

      function isoTodayLocal() {
        var n = new Date();
        return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
      }
      function daysUntil(iso) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
        if (!m) return 19;
        var a = new Date(), t0 = new Date(a.getFullYear(), a.getMonth(), a.getDate(), 12, 0, 0);
        var t1 = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
        return Math.round((t1.getTime() - t0.getTime()) / 86400000);
      }

      function getProfile() {
        var st = TELC.state || {};
        var mode = st.studyGoalMode || 'dual';
        var exId = EXAM_SPECS[st.primaryExamLevel] ? st.primaryExamLevel : 'A2-B1';
        var exSpec = EXAM_SPECS[exId];
        var exDate = st.examDate || '2027-01-16';
        var dLeft = daysUntil(exDate);
        var rwKey = RUNWAY_SPECS[st.runwayTargetLevel] ? st.runwayTargetLevel : 'C1-Fach';
        var rwLabel = RUNWAY_SPECS[rwKey];
        var tracks = st.fachFocusTracks || 'DIN VDE 0100 Electrician, SPS/PLC Automation, Mechanical, Quality (FMEA/8D), Aero/Auto';

        if (mode === 'general_c1') {
          return {
            mode: 'general_c1', primaryExam: 'C1', primaryLabel: 'General German & C1 Fachsprache',
            examDate: '', daysToExam: null, primaryWeight: 50, stretchWeight: 50,
            stretchLabel: rwLabel, autoGraduated: false,
            shortBadge: '🧭 General A1→C1 + Fachsprache',
            promptDirective: 'LEARNER GOAL: General German progression from current B1 base all the way to ' + rwLabel + ' (no fixed exam countdown). Blend everyday Bremen family German with technical engineering/electrician Fachsprache (' + tracks + ').'
          };
        }

        if (mode === 'single_exam') {
          return {
            mode: 'single_exam', primaryExam: exId, primaryLabel: exSpec.label,
            examDate: exDate, daysToExam: dLeft, primaryWeight: 100, stretchWeight: 0,
            stretchLabel: exSpec.label, autoGraduated: false,
            shortBadge: '🎯 ' + exId + ' (' + (dLeft >= 0 ? dLeft + 'd' : 'Done') + ')',
            promptDirective: 'LEARNER GOAL: 100% focused preparation for ' + exSpec.label + ' on ' + exDate + ' (' + dLeft + ' days remaining).' + (/Beruf|C1/.test(exId) ? ' Include professional engineering & DIN VDE technical contexts.' : '')
          };
        }

        /* Dual-Horizon Mode (Default): Primary Exam Priority -> Auto-Graduates the day after Exam Date! */
        var graduated = (dLeft < 0);
        if (graduated) {
          return {
            mode: 'dual', primaryExam: 'C1', primaryLabel: rwLabel,
            examDate: exDate, daysToExam: dLeft, primaryWeight: 35, stretchWeight: 65,
            stretchLabel: rwLabel, autoGraduated: true,
            shortBadge: '🚀 Graduated → ' + rwKey,
            promptDirective: 'LEARNER GOAL: Completed ' + exSpec.label + ' (' + exDate + ') and graduated to B2 -> ' + rwLabel + '! Teach idiomatic B2/C1 structures, Genitiv/nominalization connectors, and technical Fachsprache (' + tracks + ').'
          };
        }
        var pWeight = dLeft <= 7 ? 90 : 80, sWeight = 100 - pWeight;
        return {
          mode: 'dual', primaryExam: exId, primaryLabel: exSpec.label,
          examDate: exDate, daysToExam: dLeft, primaryWeight: pWeight, stretchWeight: sWeight,
          stretchLabel: rwLabel, autoGraduated: false,
          shortBadge: '🎯 ' + exId + ' (' + dLeft + 'd) → C1',
          promptDirective: 'DUAL-HORIZON GOAL: Primary Exam Priority (' + pWeight + '% weight) is ' + exSpec.label + ' on ' + exDate + ' (' + dLeft + ' days left — lock in >80% pass certainty first!). Runway Stretch (' + sWeight + '% weight): weave in B2/C1 connectors and practical Engineering/DIN VDE Electrician Fachsprache (' + tracks + ') so vocabulary and grammar compound steadily toward C1.'
        };
      }

      function renderSettingsPanel() {
        var st = TELC.state, prof = getProfile();
        var modes = [
          ['dual', '🎯 Dual-Horizon: Exam Priority → C1 + Fachsprache (Recommended)', 'Prioritizes 80–90% on your upcoming telc exam date while compounding 10–20% B2/C1 & Engineering/VDE vocabulary, then auto-graduates to B2→C1 the day after your exam!'],
          ['single_exam', '🏛️ Single Exam Target + Date (100% Exam Focus)', 'Dedicates 100% of AI Teacher lessons, Vocab, Briefe, Cloze & Oral drills strictly to one chosen telc exam and date.'],
          ['general_c1', '🧭 General German & Engineering Fachsprache (No Exam Date)', 'Continuous A1 → C1 + workplace mastery without an exam countdown timer.']
        ];
        return '<div class="cd space-y-4">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">' +
            '<div><span class="tg bg-indigo-600 text-white">🎯 AI TEACHER GOAL &amp; C1 FACHSPRACHE ENGINE</span>' +
            '<h3 class="text-base font-extrabold text-slate-900 mt-1">Select Your Target Exam, Dates &amp; Long-Term C1 Runway</h3>' +
            '<p class="text-xs text-slate-500">Controls 👩‍🏫 AI Teacher, Visual Anki Vocab, SB Signal Lessons, Briefe, Grammar, Verbs, Sentences &amp; Speaking Studio automatically.</p></div>' +
            '<span class="tg bg-amber-100 text-amber-950 !text-xs">' + esc(prof.shortBadge) + '</span></div>' +
          '<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">' +
            modes.map(function (m) {
              var on = (st.studyGoalMode || 'dual') === m[0];
              return '<button type="button" data-act="ge-set-mode" data-m="' + m[0] + '" class="text-left p-3 rounded-2xl border-2 transition space-y-1 ' +
                (on ? 'border-indigo-600 bg-indigo-50/75 ring-2 ring-indigo-500/20' : 'border-slate-200 bg-white hover:border-slate-300') + '">' +
                '<div class="text-xs font-extrabold text-slate-900">' + esc(m[1]) + '</div>' +
                '<p class="text-[11px] text-slate-600 leading-snug">' + esc(m[2]) + '</p></button>';
            }).join('') +
          '</div>' +
          ((st.studyGoalMode || 'dual') === 'general_c1' ? '' :
            '<div class="sc grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">' +
              '<div><label class="font-extrabold block mb-1">Primary Exam Level</label><select id="ge-prim-lvl" class="sl w-full">' +
                Object.keys(EXAM_SPECS).map(function (k) { return '<option value="' + k + '" ' + ((st.primaryExamLevel || 'A2-B1') === k ? 'selected' : '') + '>' + esc(EXAM_SPECS[k].label) + '</option>'; }).join('') +
              '</select></div>' +
              '<div><label class="font-extrabold block mb-1">Study Start Date</label><input id="ge-start-dt" type="date" value="' + esc(st.studyStartDate || '2026-12-21') + '" class="in font-mono" /></div>' +
              '<div><label class="font-extrabold block mb-1">Exam Date</label><input id="ge-exam-dt" type="date" value="' + esc(st.examDate || '2027-01-16') + '" class="in font-mono" /></div>' +
              '<div><label class="font-extrabold block mb-1">Exam Morning Time</label><input id="ge-exam-tm" type="time" value="' + esc(st.examTime || '08:30') + '" class="in font-mono" /></div>' +
            '</div>') +
          '<div class="sc grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs">' +
            '<div><label class="font-extrabold block mb-1">Long-Term Runway Ceiling</label><select id="ge-runway-lvl" class="sl w-full">' +
              Object.keys(RUNWAY_SPECS).map(function (k) { return '<option value="' + k + '" ' + ((st.runwayTargetLevel || 'C1-Fach') === k ? 'selected' : '') + '>' + esc(RUNWAY_SPECS[k]) + '</option>'; }).join('') +
            '</select></div>' +
            '<div class="lg:col-span-2"><label class="font-extrabold block mb-1">Your Engineering &amp; Electrician Fachsprache Domains</label>' +
              '<input id="ge-fach-tracks" type="text" value="' + esc(st.fachFocusTracks || '') + '" placeholder="DIN VDE 0100, SPS/PLC, Mechanical, FMEA/8D, Software/Systems, Aero/Auto..." class="in" /></div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">' +
            '<span class="text-slate-600"><strong>Active AI Teacher Directive:</strong> ' + esc(prof.primaryLabel) + (prof.daysToExam !== null ? (' (' + prof.primaryWeight + '% weight • ' + prof.daysToExam + 'd)') : '') + (prof.stretchWeight ? (' + ' + prof.stretchWeight + '% ' + esc(prof.stretchLabel)) : '') + '</span>' +
            '<div class="flex gap-2"><button type="button" data-act="ge-save-goal" class="bp">💾 Save Goal &amp; Adapt AI Teacher</button>' +
              '<button type="button" data-act="jump-study" data-sub="teachermode" class="bd">👩‍🏫 Open AI Teacher &rarr;</button></div></div>' +
        '</div>';
      }

      TELC.GoalEngine = { EXAM_SPECS: EXAM_SPECS, RUNWAY_SPECS: RUNWAY_SPECS, getProfile: getProfile, renderSettingsPanel: renderSettingsPanel };

      TELC.registerActions({
        'ge-set-mode': function (el) {
          TELC.state.studyGoalMode = el.getAttribute('data-m') || 'dual';
          TELC.saveState(true); TELC.renderMain();
        },
        'ge-save-goal': function () {
          var st = TELC.state;
          var pl = document.getElementById('ge-prim-lvl'), sd = document.getElementById('ge-start-dt'), ed = document.getElementById('ge-exam-dt'), et = document.getElementById('ge-exam-tm');
          var rl = document.getElementById('ge-runway-lvl'), ft = document.getElementById('ge-fach-tracks');
          if (pl && EXAM_SPECS[pl.value]) {
            st.primaryExamLevel = pl.value;
            st.oralExamLevel = EXAM_SPECS[pl.value].oralLvl;
            st.oralBerufMode = /Beruf/.test(pl.value);
          }
          if (sd && sd.value) st.studyStartDate = sd.value;
          if (ed && ed.value) st.examDate = ed.value;
          if (et && et.value) st.examTime = et.value;
          if (rl && RUNWAY_SPECS[rl.value]) st.runwayTargetLevel = rl.value;
          if (ft) st.fachFocusTracks = ft.value.trim();
          if (st.tmLevelConfig) {
            if (st.studyGoalMode === 'general_c1' || /B2|C1/.test(st.primaryExamLevel)) st.tmLevelConfig.B2.mode = 'focus';
          }
          if (typeof TELC.rebuildDynamicSprintDays === 'function') TELC.rebuildDynamicSprintDays();
          TELC.saveState(true); TELC.renderMain();
          TELC.showToast('🎯 Learning Goal Saved', getProfile().shortBadge + ' — AI Teacher & Study Hub adapted!', false);
        }
      });
    })();

    /* 3. Anki SM-2 Spaced-Repetition & Cross-Ecosystem "Words in Orbit" Bus (`TELC.LexiconBus`) */
    (function initLexiconBus() {
      var DAY_MS = 86400000, TEN_MIN_MS = 600000;

      function getSrs(id) {
        var map = (TELC.state && TELC.state.vocabSrsMap) || {};
        return map[id] || null;
      }

      /* Preview Next Intervals Shown on the 4 Anki Buttons */
      function previewIntervals(id) {
        var rec = getSrs(id) || { reps: 0, ivlDays: 0, ease: 2.5 };
        var r = Number(rec.reps) || 0, ivl = Number(rec.ivlDays) || 0, ease = Math.max(1.3, Number(rec.ease) || 2.5);
        var hardD = r === 0 ? 1 : Math.max(1, Math.round(ivl * 1.2));
        var goodD = r === 0 ? 1 : (r === 1 ? 3 : Math.max(hardD + 1, Math.round(ivl * ease)));
        var easyD = r === 0 ? 4 : (r === 1 ? 7 : Math.max(goodD + 2, Math.round(ivl * ease * 1.35)));
        var fmt = function (d) { return d >= 30 ? (Math.round(d / 30 * 10) / 10 + 'mo') : (d + 'd'); };
        return {
          again: { rating: 1, lbl: '1. Again', ivlText: '<10m', days: 0 },
          hard:  { rating: 2, lbl: '2. Hard',  ivlText: fmt(hardD), days: hardD },
          good:  { rating: 3, lbl: '3. Good',  ivlText: fmt(goodD), days: goodD },
          easy:  { rating: 4, lbl: '4. Easy',  ivlText: fmt(easyD), days: easyD }
        };
      }

      /* Apply Anki SM-2 Rating (1=Again, 2=Hard, 3=Good, 4=Easy) */
      function rateCard(id, rating) {
        var st = TELC.state;
        st.vocabSrsMap = st.vocabSrsMap || {};
        st.vocabMastered = st.vocabMastered || {};
        var prev = st.vocabSrsMap[id] || { reps: 0, ivlDays: 0, ease: 2.5, lapses: 0 };
        var p = previewIntervals(id), now = Date.now();
        var reps = Number(prev.reps) || 0, ease = Math.max(1.3, Number(prev.ease) || 2.5), lapses = Number(prev.lapses) || 0;
        var nextDays = 0, dueTs = now;

        if (rating === 1) {
          reps = 0; lapses += 1; ease = Math.max(1.3, ease - 0.2);
          nextDays = 0; dueTs = now + TEN_MIN_MS;
          st.vocabMastered[id] = false;
        } else if (rating === 2) {
          reps = Math.max(1, reps); ease = Math.max(1.3, ease - 0.15);
          nextDays = p.hard.days; dueTs = now + nextDays * DAY_MS;
          st.vocabMastered[id] = true;
        } else if (rating === 3) {
          reps += 1;
          nextDays = p.good.days; dueTs = now + nextDays * DAY_MS;
          st.vocabMastered[id] = true;
        } else {
          reps += 1; ease = Math.min(3.2, ease + 0.15);
          nextDays = p.easy.days; dueTs = now + nextDays * DAY_MS;
          st.vocabMastered[id] = true;
        }

        st.vocabSrsMap[id] = {
          reps: reps, ivlDays: nextDays, ease: Math.round(ease * 100) / 100,
          dueTs: dueTs, lapses: lapses, lastRating: rating, updatedAt: now
        };
        pushToOrbit(id);
        TELC.saveState(true);
        return st.vocabSrsMap[id];
      }

      function isDue(id, nowTs) {
        var rec = getSrs(id);
        return Boolean(rec && rec.dueTs && rec.dueTs <= (nowTs || Date.now()));
      }

      function pushToOrbit(id) {
        if (!id) return;
        var st = TELC.state;
        var cur = Array.isArray(st.vocabOrbitIds) ? st.vocabOrbitIds.slice() : [];
        cur = [id].concat(cur.filter(function (x) { return x !== id; })).slice(0, 8);
        st.vocabOrbitIds = cur;
      }

      function resolveWordById(id) {
        if (TELC.VocabStudio && typeof TELC.VocabStudio.findWord === 'function') {
          var hit = TELC.VocabStudio.findWord(id);
          if (hit) return hit;
        }
        var cust = ((TELC.state && TELC.state.vocabCustomDeck) || []).filter(function (w) { return w && !w.deleted && w.id === id; })[0];
        return cust || null;
      }

      function getOrbitWords() {
        var ids = (TELC.state && TELC.state.vocabOrbitIds) || [];
        var out = ids.map(resolveWordById).filter(Boolean);
        if (!out.length && TELC.VocabStudio && typeof TELC.VocabStudio.getDefaultOrbitWords === 'function') {
          return TELC.VocabStudio.getDefaultOrbitWords();
        }
        return out;
      }

      function formatWordDisplay(w) {
        if (!w) return '';
        if (w.g === 'm') return 'der ' + w.sg;
        if (w.g === 'f') return 'die ' + w.sg;
        if (w.g === 'n') return 'das ' + w.sg;
        if (w.g === 'p') return 'die ' + (w.pl || w.sg);
        return w.sg;
      }

      function getOrbitPromptContext() {
        var words = getOrbitWords().slice(0, 7);
        if (!words.length) return '';
        var list = words.map(function (w) {
          return formatWordDisplay(w) + (w.pl && w.g !== 'x' && w.g !== 'p' ? ' (Pl: die ' + w.pl + ')' : '') + ' = ' + w.en;
        }).join(' | ');
        return '\nACTIVE "WORDS IN ORBIT" (Weave 2–3 of these words/structures naturally into generated examples, prompts, or drills so learning compounds across modules): ' + list;
      }

      /* Harvest New Vocabulary / Fachbegriffe from Speech Capture Lab or AI Teacher into Anki Deck */
      function harvestWords(rawItems, sourceTag) {
        if (!Array.isArray(rawItems) || !rawItems.length) return 0;
        var st = TELC.state;
        st.vocabCustomDeck = st.vocabCustomDeck || [];
        var added = 0, now = Date.now();
        rawItems.slice(0, 8).forEach(function (it, idx) {
          if (!it || !it.sg) return;
          var sgClean = String(it.sg).trim();
          var exists = st.vocabCustomDeck.some(function (w) { return w && !w.deleted && w.sg.toLowerCase() === sgClean.toLowerCase(); });
          if (exists) return;
          var g = /^(m|f|n|p|x)$/.test(it.g || '') ? it.g : 'x';
          var wid = 'vc_' + now + '_' + idx + '_' + Math.floor(Math.random() * 99);
          st.vocabCustomDeck.unshift({
            id: wid, rank: 500 + st.vocabCustomDeck.length + 1,
            g: g, sg: sgClean, pl: String(it.pl || sgClean),
            en: String(it.en || ''), cefr: String(it.cefr || 'B1–B2'),
            dom: String(it.dom || 'fach'), cat: String(it.cat || sourceTag || 'Captured'),
            s1: String(it.s1 || ''), s1En: String(it.s1En || ''),
            s2: String(it.s2 || ''), s2En: String(it.s2En || ''),
            src: sourceTag || '✨ AI Teacher', updatedAt: now, deleted: false
          });
          pushToOrbit(wid);
          added++;
        });
        if (added) TELC.saveState(true);
        return added;
      }

      TELC.LexiconBus = {
        getSrs: getSrs,
        previewIntervals: previewIntervals,
        rateCard: rateCard,
        isDue: isDue,
        pushToOrbit: pushToOrbit,
        getOrbitWords: getOrbitWords,
        formatWordDisplay: formatWordDisplay,
        getOrbitPromptContext: getOrbitPromptContext,
        harvestWords: harvestWords
      };
    })();

    /* __V233_MP5_ORBIT_AND_SYNC__ */
    (function extendLexiconOrbitStrip() {
      var LB = TELC.LexiconBus;
      if (!LB) return;

      function wordStem(w) {
        var raw = String((w && w.sg) || '').split('(')[0].replace(/\+.*$/, '').trim().toLowerCase();
        var first = raw.split(/\s+/)[0] || raw;
        return first.length > 5 ? first.slice(0, first.length - 1) : first;
      }

      LB.isWordUsedInText = function (w, text) {
        if (!w || !text) return false;
        var low = String(text).toLowerCase();
        var st = wordStem(w);
        return Boolean(st && st.length >= 3 && low.indexOf(st) !== -1);
      };

      LB.renderOrbitStrip = function (draftText, titleText, targetInputSelector) {
        var words = LB.getOrbitWords().slice(0, 6);
        if (!words.length) return '';
        var usedCnt = words.filter(function (w) { return LB.isWordUsedInText(w, draftText); }).length;
        return '<div class="orbit-strip-box p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1.5 text-xs" data-orbit-target="' + esc(targetInputSelector || '') + '">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<span class="font-extrabold text-indigo-950">' + esc(titleText || '🔄 Today\'s Words in Orbit (Tap + to insert or 🔊 to hear)') + '</span>' +
            '<span class="orbit-used-cnt tg ' + (usedCnt > 0 ? 'bg-emerald-600 text-white' : 'bg-white border border-indigo-200 text-indigo-900') + '">' + usedCnt + '/' + words.length + ' Used</span>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            words.map(function (w) {
              var used = LB.isWordUsedInText(w, draftText);
              var disp = LB.formatWordDisplay(w);
              var insTxt = w.g === 'x' ? w.sg.split('(')[0].replace(/\+.*$/, '').trim() : disp;
              var gBadge = w.g === 'm' ? 'border-blue-300 bg-blue-50 text-blue-950'
                : w.g === 'f' ? 'border-rose-300 bg-rose-50 text-rose-950'
                : w.g === 'n' ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : w.g === 'p' ? 'border-purple-300 bg-purple-50 text-purple-950'
                : 'border-amber-300 bg-amber-50 text-amber-950';
              return '<span data-orbit-stem="' + esc(wordStem(w)) + '" class="orbit-chip-item inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border font-bold transition ' +
                (used ? 'bg-emerald-600 border-emerald-600 text-white' : gBadge) + '" title="' + esc(w.en || '') + '">' +
                '<button type="button" data-act="orbit-ins" data-txt="' + esc(insTxt) + '" data-sel="' + esc(targetInputSelector || '') + '" class="text-left">' +
                  '<span class="orbit-chk">' + (used ? '✓ ' : '+ ') + '</span>' + esc(disp) +
                '</button>' +
                (TELC.ttsBtn ? TELC.ttsBtn(insTxt, '', '!py-0 !px-1 !text-[9px] !bg-white/80 !text-slate-900', 'Charon') : '') +
              '</span>';
            }).join('') +
          '</div></div>';
      };

      /* Live DOM updater so typing in #write-ed / #gram-free / #verb-journal ticks Orbit chips with 0 re-render lag */
      LB.refreshOrbitDomForInput = function (inputEl) {
        if (!inputEl || !inputEl.id) return;
        var sel = '#' + inputEl.id, val = String(inputEl.value || '').toLowerCase();
        var box = document.querySelector('.orbit-strip-box[data-orbit-target="' + sel + '"]');
        if (!box) return;
        var chips = box.querySelectorAll('.orbit-chip-item'), hits = 0;
        Array.prototype.forEach.call(chips, function (ch) {
          var st = ch.getAttribute('data-orbit-stem') || '';
          var ok = Boolean(st && val.indexOf(st) !== -1);
          if (ok) hits++;
          var ck = ch.querySelector('.orbit-chk');
          if (ck) ck.textContent = ok ? '✓ ' : '+ ';
          ch.classList.toggle('!bg-emerald-600', ok);
          ch.classList.toggle('!border-emerald-600', ok);
          ch.classList.toggle('!text-white', ok);
        });
        var bdg = box.querySelector('.orbit-used-cnt');
        if (bdg) bdg.textContent = hits + '/' + chips.length + ' Used';
      };

      TELC.registerActions({
        'orbit-ins': function (el) {
          var txt = el.getAttribute('data-txt') || '';
          var sel = el.getAttribute('data-sel') || '';
          var inp = (sel ? document.querySelector(sel) : null) || TELC.lastDeInput;
          if (!inp || !document.body.contains(inp)) {
            TELC.copyTextSafe(txt);
            TELC.showToast('📋 Copied Orbit Word', '"' + txt + '" copied to clipboard.', false);
            return;
          }
          var s = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
          var e = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
          var pad = (s > 0 && !/\s$/.test(inp.value.slice(0, s))) ? ' ' : '';
          inp.value = inp.value.slice(0, s) + pad + txt + ' ' + inp.value.slice(e);
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.focus();
          LB.refreshOrbitDomForInput(inp);
        }
      });
    })();

    TELC.metrics.bootMs = +(performance.now() - bootT0).toFixed(2);
  })();

/* __V242_KERNEL_SSOT__ */
(function initV2426KernelSSoT() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2426KernelSSoT) return;
  TELC._v2426KernelSSoT = true;

  var htmlEl = document.documentElement;
  var MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var WEEKDAYS_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  /* -------------------------------------------------------------------
     0. Self-Heal Any Corrupt "[object Object]" localStorage Entries Immediately
     ------------------------------------------------------------------- */
  try {
    if (window.localStorage) {
      var badKeys = [];
      for (var bi = 0; bi < window.localStorage.length; bi++) {
        var bk = window.localStorage.key(bi) || '';
        var bv = window.localStorage.getItem(bk);
        if (bv === '[object Object]' || bv === '"[object Object]"') {
          badKeys.push(bk);
        }
      }
      badKeys.forEach(function (bk) {
        try { window.localStorage.removeItem(bk); } catch (e) {}
      });
    }
  } catch (e) {}

  /* -------------------------------------------------------------------
     A. Canonical Device Check, Safe URL Sanitizer & Time SSoT Toolkit
     ------------------------------------------------------------------- */
  TELC.isPhone = function () {
    return Boolean(
      (TELC.device && TELC.device.mode === 'phone') ||
      htmlEl.getAttribute('data-device') === 'phone'
    );
  };

  TELC.kit = TELC.kit || {};

  TELC.kit.safeHttpsUrl = function (rawUrl, allowRelative, fallback) {
    var fb = typeof fallback === 'string' ? fallback : '';
    var s = String(rawUrl == null ? '' : rawUrl).trim();
    if (!s) return fb;
    if (allowRelative && /^(\.\/|\.\.\/|\/(?!\/)|#)/.test(s)) return s;
    try {
      var parsed = new URL(s, window.location.origin);
      if (parsed.protocol === 'https:') return parsed.href;
      if (parsed.protocol === 'http:' && /^(localhost|127\.0\.0\.1)$/i.test(parsed.hostname)) {
        return parsed.href;
      }
    } catch (e) {}
    return fb;
  };

  function hm2m(hm) {
    var p = String(hm || '06:30').split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }
  function m2hm(m) {
    var n = ((Math.round(Number(m) || 0) % 1440) + 1440) % 1440;
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  function m2hmLabel(m) {
    return m2hm(m) + (Math.round(Number(m) || 0) >= 1440 ? ' (+1d)' : '');
  }
  function toIso(dt) {
    var d = dt instanceof Date ? dt : new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function todayIso() {
    return toIso(new Date());
  }
  function parseIsoNoon(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0) : null;
  }
  function isoWeekday(iso) {
    var dt = parseIsoNoon(iso);
    return dt ? dt.getDay() : 1;
  }
  function fmtDeDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? (m[3] + '.' + m[2] + '.' + m[1]) : String(iso || '');
  }
  function fmtShortDate(iso) {
    var dt = parseIsoNoon(iso);
    return dt ? (WEEKDAYS_SHORT[dt.getDay()] + ', ' + MONTHS_SHORT[dt.getMonth()] + ' ' + dt.getDate()) : String(iso || '');
  }
  function fmtMMSS(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function nowMin() {
    var n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  }
  function snapNowMin() {
    return Math.round(nowMin() / 5) * 5;
  }

  TELC.kit.time = {
    hm2m: hm2m,
    m2hm: m2hm,
    m2hmLabel: m2hmLabel,
    toIso: toIso,
    todayIso: todayIso,
    parseIsoNoon: parseIsoNoon,
    isoWeekday: isoWeekday,
    fmtDeDate: fmtDeDate,
    fmtShortDate: fmtShortDate,
    fmtMMSS: fmtMMSS,
    nowMin: nowMin,
    snapNowMin: snapNowMin,
    MONTHS_SHORT: MONTHS_SHORT,
    WEEKDAYS_SHORT: WEEKDAYS_SHORT
  };

  /* -------------------------------------------------------------------
     B. Singleton IndexedDB Key-Value Vault (TELC.IdbKV) & SafeStorage
        CRITICAL CONTRACT:
        - `.get(key, fb)` / `.set(key, objVal, immediate)` / `.del(key)` / `.flushAll()`
          preserve native OBJECT JSON serialization (JSON.parse / JSON.stringify)!
        - `.getItem(key)` / `.setItem(key, rawStr)` / `.removeItem(key)`
          provide RAW STRING localStorage compatibility with QuotaExceededError healing!
     ------------------------------------------------------------------- */
  var KV_DB_NAME = 'telc_app_kv_v1';
  var KV_STORE = 'kv';
  var _kvDbPromise = null;
  var _kvMemMirror = {};

  function openKvDb() {
    if (_kvDbPromise) return _kvDbPromise;
    _kvDbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var req = window.indexedDB.open(KV_DB_NAME, 1);
        req.addEventListener('upgradeneeded', function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains(KV_STORE)) db.createObjectStore(KV_STORE);
        });
        req.addEventListener('success', function (e) {
          var db = e.target.result;
          db.addEventListener('versionchange', function () {
            try { db.close(); } catch (err) {}
            _kvDbPromise = null;
          });
          db.addEventListener('close', function () { _kvDbPromise = null; });
          resolve(db);
        });
        req.addEventListener('error', function () { _kvDbPromise = null; resolve(null); });
        req.addEventListener('blocked', function () { _kvDbPromise = null; resolve(null); });
      } catch (e) {
        _kvDbPromise = null;
        resolve(null);
      }
    });
    return _kvDbPromise;
  }

  TELC.IdbKV = {
    getSyncMirror: function (key) {
      return Object.prototype.hasOwnProperty.call(_kvMemMirror, key) ? _kvMemMirror[key] : null;
    },
    get: function (key) {
      if (Object.prototype.hasOwnProperty.call(_kvMemMirror, key)) {
        return Promise.resolve(_kvMemMirror[key]);
      }
      return openKvDb().then(function (db) {
        if (!db) return null;
        return new Promise(function (resolve) {
          try {
            var r = db.transaction(KV_STORE, 'readonly').objectStore(KV_STORE).get(key);
            r.addEventListener('success', function () {
              if (r.result !== undefined) _kvMemMirror[key] = r.result;
              resolve(r.result !== undefined ? r.result : null);
            });
            r.addEventListener('error', function () { resolve(null); });
          } catch (e) { resolve(null); }
        });
      });
    },
    set: function (key, val) {
      _kvMemMirror[key] = val;
      return openKvDb().then(function (db) {
        if (!db) return false;
        return new Promise(function (resolve) {
          try {
            var tx = db.transaction(KV_STORE, 'readwrite');
            tx.objectStore(KV_STORE).put(val, key);
            tx.addEventListener('complete', function () { resolve(true); });
            tx.addEventListener('error', function () { resolve(false); });
          } catch (e) { resolve(false); }
        });
      });
    },
    del: function (key) {
      delete _kvMemMirror[key];
      return openKvDb().then(function (db) {
        if (!db) return false;
        return new Promise(function (resolve) {
          try {
            var tx = db.transaction(KV_STORE, 'readwrite');
            tx.objectStore(KV_STORE).delete(key);
            tx.addEventListener('complete', function () { resolve(true); });
            tx.addEventListener('error', function () { resolve(false); });
          } catch (e) { resolve(false); }
        });
      });
    },
    keys: function () {
      return openKvDb().then(function (db) {
        if (!db) return [];
        return new Promise(function (resolve) {
          try {
            var r = db.transaction(KV_STORE, 'readonly').objectStore(KV_STORE).getAllKeys();
            r.addEventListener('success', function () { resolve(r.result || []); });
            r.addEventListener('error', function () { resolve([]); });
          } catch (e) { resolve([]); }
        });
      });
    }
  };

  var PROTECTED_LS_KEYS = {
    'telc_personal_ai_v1': 1,
    'telc_cloud_sync_v1': 1,
    'telc_google_cal_vault_v1': 1,
    'telc_push_vault_v1': 1,
    'telc_theme_v1': 1,
    'telc_hybrid_tts_prefs_v1': 1,
    'telc_gtasks_appdata_oauth_v2440': 1,
    'telc_gcloud_usage_v2440': 1,
    'telc_gcloud_suite_v2440': 1,
    'telc_ai_cost_telemetry_v2436': 1,
    'telc_teacher_ai_lane_v1': 1,
    'telc_voice_casting_v1': 1,
    'telc_study_translator_v1': 1,
    'telc_cloud_tts_vault_v1': 1,
    'telc_faith_tts_voice_v1': 1,
    'telc_gdrive_digests_v242': 1,
    'telc_recovery_meta_v2430': 1,
    'telc_book_studio_meta_v1': 1
  };

  var EVICTABLE_PREFIXES = [
    'telc_pre_merge_backup',
    'telc_gdrive_catalog',
    'telc_google_cal_cache',
    'telc_wx_cache',
    'telc_local_weather',
    'telc_state_backup'
  ];

  function isQuotaError(err) {
    if (!err) return false;
    var nm = String(err.name || ''), cd = Number(err.code) || 0;
    return cd === 22 || cd === 1014 || nm === 'QuotaExceededError' || nm === 'NS_ERROR_DOM_QUOTA_REACHED';
  }

  function evictBulkyLocalStorageCaches(skipKey) {
    var freed = 0;
    try {
      if (!window.localStorage) return 0;
      var keysToMove = [];
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i) || '';
        if (!k || k === skipKey || PROTECTED_LS_KEYS[k]) continue;
        if (EVICTABLE_PREFIXES.some(function (pfx) { return k.indexOf(pfx) === 0; })) {
          keysToMove.push(k);
        }
      }
      keysToMove.forEach(function (k) {
        var raw = window.localStorage.getItem(k);
        if (raw) {
          freed += (k.length + raw.length) * 2;
          TELC.IdbKV.set(k, raw);
        }
        window.localStorage.removeItem(k);
      });
    } catch (e) {}
    return freed;
  }

  function pruneDeletedTombstonesInState() {
    var st = TELC.state;
    if (!st || typeof st !== 'object') return false;
    var pruned = false;
    var cutoff = Date.now() - 14 * 86400000;
    Object.keys(st).forEach(function (k) {
      var val = st[k];
      if (Array.isArray(val) && val.length > 15) {
        var before = val.length;
        st[k] = val.filter(function (item) {
          if (!item || typeof item !== 'object' || !item.deleted) return true;
          return (Number(item.updatedAt) || 0) >= cutoff;
        });
        if (st[k].length < before) pruned = true;
      }
    });
    return pruned;
  }

  var _targetSS = (TELC.SafeStorage && typeof TELC.SafeStorage === 'object') ? TELC.SafeStorage : {};
  var _nativeGet = typeof _targetSS.get === 'function' ? _targetSS.get.bind(_targetSS) : null;
  var _nativeSet = typeof _targetSS.set === 'function' ? _targetSS.set.bind(_targetSS) : null;
  var _nativeDel = typeof _targetSS.del === 'function' ? _targetSS.del.bind(_targetSS)
    : (typeof _targetSS.remove === 'function' ? _targetSS.remove.bind(_targetSS) : null);
  var _nativeFlush = typeof _targetSS.flushAll === 'function' ? _targetSS.flushAll.bind(_targetSS) : null;

  var _rawOverflow = {};
  var _lastQuotaWarnMs = 0;

  function writeRawStringWithQuotaHeal(key, rawStr) {
    var str = String(rawStr == null ? '' : rawStr);
    /* Guard against accidental unserialized object passed to setItem */
    if (typeof rawStr === 'object' && rawStr !== null) {
      try { str = JSON.stringify(rawStr); } catch (e) {}
    }
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, str);
        delete _rawOverflow[key];
        return true;
      }
    } catch (err) {
      if (isQuotaError(err)) {
        evictBulkyLocalStorageCaches(key);
        try {
          window.localStorage.setItem(key, str);
          delete _rawOverflow[key];
          return true;
        } catch (err2) {
          if (pruneDeletedTombstonesInState() && String(key).indexOf('state') !== -1) {
            try {
              var slim = JSON.stringify(TELC.state);
              window.localStorage.setItem(key, slim);
              delete _rawOverflow[key];
              return true;
            } catch (err3) {}
          }
          if (Date.now() - _lastQuotaWarnMs > 15000 && typeof TELC.showToast === 'function') {
            _lastQuotaWarnMs = Date.now();
            TELC.showToast(
              '⚠️ Browser localStorage Full (5 MB Limit)',
              'Export old AI Mock Exams or run Storage Cleaner in Settings → Backup.',
              false
            );
          }
        }
      }
      _rawOverflow[key] = str;
      return false;
    }
    _rawOverflow[key] = str;
    return false;
  }

  function readRawString(key) {
    if (Object.prototype.hasOwnProperty.call(_rawOverflow, key)) {
      return _rawOverflow[key];
    }
    try {
      if (window.localStorage) {
        var r = window.localStorage.getItem(key);
        if (r === '[object Object]' || r === '"[object Object]"') {
          window.localStorage.removeItem(key);
          return null;
        }
        return r;
      }
    } catch (e) {}
    return null;
  }

  function removeKeyEverywhere(key) {
    delete _rawOverflow[key];
    if (_nativeDel) {
      try { _nativeDel(key); } catch (e) {}
    }
    try {
      if (window.localStorage) window.localStorage.removeItem(key);
    } catch (e) {}
  }

  /* Object-level `.get(key, fb)` & `.set(key, val, immediate)` (100% compatible with 01-kernel & 03-shell!) */
  function objectGet(key, fb) {
    if (_nativeGet) {
      var res = _nativeGet(key, fb);
      if (res !== '[object Object]') return res;
    }
    var raw = readRawString(key);
    if (raw == null || raw === '') return fb;
    try { return JSON.parse(raw); } catch (e) { return fb; }
  }

  function objectSet(key, val, immediate) {
    if (_nativeSet) {
      _nativeSet(key, val, immediate);
    }
    if (immediate) {
      try {
        writeRawStringWithQuotaHeal(key, JSON.stringify(val));
      } catch (e) {}
    }
    return true;
  }

  function flushAllSafe() {
    if (_nativeFlush) {
      try { _nativeFlush(); } catch (e) {}
    }
    /* Verify STATE_KEY actually landed in localStorage (if native flush hit silent QuotaExceededError, heal it!) */
    try {
      if (TELC.state && window.localStorage) {
        var curRaw = window.localStorage.getItem('telc_sprint_state_v1');
        if (!curRaw || curRaw === '[object Object]') {
          writeRawStringWithQuotaHeal('telc_sprint_state_v1', JSON.stringify(TELC.state));
        }
      }
    } catch (e) {}
    var pend = Object.keys(_rawOverflow);
    pend.forEach(function (k) {
      writeRawStringWithQuotaHeal(k, _rawOverflow[k]);
    });
    return true;
  }

  _targetSS.isProtectedKey = function (k) { return Boolean(PROTECTED_LS_KEYS[k]); };
  _targetSS.evictCachesToIdb = evictBulkyLocalStorageCaches;
  _targetSS.get = objectGet;
  _targetSS.set = objectSet;
  _targetSS.del = removeKeyEverywhere;
  _targetSS.remove = removeKeyEverywhere;
  _targetSS.flushAll = flushAllSafe;
  _targetSS.flush = flushAllSafe;
  _targetSS.getItem = readRawString;
  _targetSS.setItem = writeRawStringWithQuotaHeal;
  _targetSS.removeItem = removeKeyEverywhere;
  _targetSS.getJSON = function (key, fb) { return objectGet(key, fb !== undefined ? fb : null); };
  _targetSS.setJSON = function (key, obj) { return writeRawStringWithQuotaHeal(key, JSON.stringify(obj)); };
  TELC.SafeStorage = _targetSS;

  setTimeout(function () {
    try {
      if (window.localStorage) {
        var pm = window.localStorage.getItem('telc_pre_merge_backup_v1');
        if (pm && pm !== '[object Object]') {
          TELC.IdbKV.set('telc_pre_merge_backup_v1', pm).then(function (ok) {
            if (ok) {
              try { window.localStorage.removeItem('telc_pre_merge_backup_v1'); } catch (e) {}
            }
          });
        } else {
          TELC.IdbKV.get('telc_pre_merge_backup_v1');
        }
      }
      if (window.indexedDB && typeof window.indexedDB.deleteDatabase === 'function') {
        var legDone = window.localStorage && window.localStorage.getItem('telc_retired_wav_db_v242');
        if (!legDone) {
          var delReq = window.indexedDB.deleteDatabase('telc_studio_tts_v1');
          delReq.addEventListener('success', function () {
            try { if (window.localStorage) window.localStorage.setItem('telc_retired_wav_db_v242', '1'); } catch (e) {}
          });
        }
      }
    } catch (e) {}
  }, 600);

  /* -------------------------------------------------------------------
     C. Shared AudioContext & 24-Clip Bounded RAM Audio LRU (TELC.Audio)
     ------------------------------------------------------------------- */
  var _sharedAudioCtx = null;
  var _ramAudioOrder = [];
  var _ramAudioMap = {};
  var MAX_RAM_CLIPS = 24;

  TELC.Audio = Object.assign(TELC.Audio || {}, {
    getContext: function () {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!_sharedAudioCtx || _sharedAudioCtx.state === 'closed') {
        _sharedAudioCtx = new Ctx();
      }
      if (_sharedAudioCtx.state === 'suspended') {
        try { _sharedAudioCtx.resume(); } catch (e) {}
      }
      return _sharedAudioCtx;
    },
    getRamClip: function (key) {
      if (!Object.prototype.hasOwnProperty.call(_ramAudioMap, key)) return null;
      var idx = _ramAudioOrder.indexOf(key);
      if (idx !== -1) {
        _ramAudioOrder.splice(idx, 1);
        _ramAudioOrder.push(key);
      }
      return _ramAudioMap[key];
    },
    putRamClip: function (key, buf) {
      if (!key || !buf) return;
      if (!Object.prototype.hasOwnProperty.call(_ramAudioMap, key)) {
        _ramAudioOrder.push(key);
        while (_ramAudioOrder.length > MAX_RAM_CLIPS) {
          var oldest = _ramAudioOrder.shift();
          delete _ramAudioMap[oldest];
        }
      }
      _ramAudioMap[key] = buf;
    },
    clearRamClips: function () {
      _ramAudioOrder.length = 0;
      _ramAudioMap = {};
    }
  });

  /* -------------------------------------------------------------------
     D. Centralized Visibility-Aware Background Scheduler (TELC.Clock)
     ------------------------------------------------------------------- */
  var _clockJobs = {};
  var _clockMasterId = null;

  function ensureClockMaster() {
    if (_clockMasterId) return;
    _clockMasterId = setInterval(function () {
      var hidden = (document.visibilityState === 'hidden');
      var now = Date.now();
      var keys = Object.keys(_clockJobs);
      if (!keys.length) {
        clearInterval(_clockMasterId);
        _clockMasterId = null;
        return;
      }
      keys.forEach(function (id) {
        var job = _clockJobs[id];
        if (!job) return;
        if (hidden && !job.runHidden) return;
        if (now - job.lastRunMs >= job.intervalMs) {
          job.lastRunMs = now;
          try { job.fn(now); } catch (err) { console.warn('[Clock:' + id + ']', err); }
        }
      });
    }, 1000);
  }

  TELC.Clock = Object.assign(TELC.Clock || {}, {
    subscribe: function (id, intervalMs, fn, opts) {
      if (!id || typeof fn !== 'function') return;
      var o = opts || {};
      _clockJobs[id] = {
        id: id,
        intervalMs: Math.max(1000, Number(intervalMs) || 60000),
        fn: fn,
        runHidden: Boolean(o.runHidden),
        wakeImmediate: o.wakeImmediate !== false,
        lastRunMs: Date.now()
      };
      ensureClockMaster();
    },
    unsubscribe: function (id) {
      delete _clockJobs[id];
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    var now = Date.now();
    Object.keys(_clockJobs).forEach(function (id) {
      var job = _clockJobs[id];
      if (job && job.wakeImmediate && now - job.lastRunMs >= Math.min(job.intervalMs, 5000)) {
        job.lastRunMs = now;
        try { job.fn(now); } catch (err) {}
      }
    });
  });

  /* -------------------------------------------------------------------
     E. Wall-Clock Focus Timer Reconciler (Accurate Across Locked Screens)
     ------------------------------------------------------------------- */
  if (TELC.activeTimer && typeof TELC.activeTimer === 'object') {
    (function installWallClockTimer(t) {
      var _running = Boolean(t.running);
      var _remSec = Math.max(0, Number(t.remainingSec) || 0);
      var _endAtMs = _running && _remSec > 0 ? (Date.now() + _remSec * 1000) : 0;

      try {
        Object.defineProperties(t, {
          endAtMs: {
            configurable: true,
            enumerable: true,
            get: function () { return _endAtMs; },
            set: function (v) { _endAtMs = Number(v) || 0; }
          },
          running: {
            configurable: true,
            enumerable: true,
            get: function () { return _running; },
            set: function (v) {
              var nxt = Boolean(v);
              if (nxt && !_running) {
                _endAtMs = Date.now() + Math.max(0, _remSec) * 1000;
              } else if (!nxt) {
                if (_running && _endAtMs > 0) {
                  _remSec = Math.max(0, Math.ceil((_endAtMs - Date.now()) / 1000));
                }
                _endAtMs = 0;
              }
              _running = nxt;
            }
          },
          remainingSec: {
            configurable: true,
            enumerable: true,
            get: function () { return _remSec; },
            set: function (v) {
              var now = Date.now();
              var num = Math.max(0, Math.round(Number(v) || 0));
              var isNormalOneSecTick = (_running && num === _remSec - 1);
              if (_running && _endAtMs > 0 && isNormalOneSecTick) {
                _remSec = Math.max(0, Math.ceil((_endAtMs - now) / 1000));
              } else {
                _remSec = num;
                if (_running) {
                  _endAtMs = num > 0 ? (now + num * 1000) : 0;
                }
              }
            }
          }
        });
      } catch (e) {}

      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible' && t.running && t.endAtMs > 0) {
          var wallRem = Math.max(0, Math.ceil((t.endAtMs - Date.now()) / 1000));
          _remSec = wallRem <= 0 ? 1 : wallRem;
          var disp = document.getElementById('timer-readout') || document.getElementById('timer-time');
          if (disp) disp.textContent = fmtMMSS(wallRem);
        }
      });
    })(TELC.activeTimer);
  }

  /* -------------------------------------------------------------------
     F. OS Notification Discipline & Android-Safe ServiceWorker Dispatch
     ------------------------------------------------------------------- */
  TELC.notifySystem = function (title, body, opts) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      if (TELC.state && TELC.state.notifEnabled === false) return;
      var o = opts || {};
      var payload = {
        body: String(body || ''),
        icon: './icon-192.png',
        badge: './icon-192.png',
        tag: o.tag || 'standfest-alert',
        renotify: Boolean(o.renotify)
      };
      if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (reg && typeof reg.showNotification === 'function') {
            reg.showNotification(String(title || 'Standfest'), payload).catch(function () {});
          } else {
            try { new Notification(String(title || 'Standfest'), payload); } catch (e2) {}
          }
        }).catch(function () {});
      } else {
        try { new Notification(String(title || 'Standfest'), payload); } catch (e3) {}
      }
    } catch (e) {}
  };

  if (typeof TELC.showToast === 'function' && !TELC.showToast._v242Disciplined) {
    var _origShowToast = TELC.showToast;
    var _disciplinedToast = function (title, body, thirdArg) {
      var res = _origShowToast.call(TELC, title, body, false);
      var wantOs = false;
      var tag = 'standfest-reminder';
      if (thirdArg && typeof thirdArg === 'object' && thirdArg.osNotify === true) {
        wantOs = true;
        if (thirdArg.tag) tag = thirdArg.tag;
      } else if (thirdArg === true && /^(?:⏰|🔔|🎂|💍|🎓)/.test(String(title || '').trim())) {
        wantOs = true;
      }
      if (wantOs) {
        TELC.notifySystem(title, body, { tag: tag });
      }
      return res;
    };
    _disciplinedToast._v242Disciplined = true;
    TELC.showToast = _disciplinedToast;
  }

  /* -------------------------------------------------------------------
     G. Silent Non-Blocking AI Thinking Pill (TELC.AiStatus — Zero Blur!)
     ------------------------------------------------------------------- */
  var _aiTasks = {};
  var _aiOrder = [];
  var _aiTickId = null;

  var SPINNER_SVG =
    '<svg class="animate-spin shrink-0" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity="0.28" stroke-width="3"></circle>' +
      '<path d="M21 12a9 9 0 0 0-9-9" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"></path>' +
    '</svg>';

  function ensureAiPillEl() {
    var el = document.getElementById('sf-ai-thinking-pill');
    if (el) return el;
    if (!document.body) return null;
    el = document.createElement('div');
    el.id = 'sf-ai-thinking-pill';
    el.className = 'hidden no-print';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = SPINNER_SVG + '<span id="sf-ai-thinking-txt">✨ Thinking…</span>';
    document.body.appendChild(el);
    return el;
  }

  function updateAiPillDom() {
    var pill = ensureAiPillEl();
    if (!pill) return;
    if (!_aiOrder.length) {
      pill.classList.add('hidden');
      if (_aiTickId) { clearInterval(_aiTickId); _aiTickId = null; }
      return;
    }
    var latestId = _aiOrder[_aiOrder.length - 1];
    var rec = _aiTasks[latestId];
    if (!rec) return;
    var elapsedSec = Math.max(0, Math.floor((Date.now() - rec.startedAt) / 1000));
    var txtEl = document.getElementById('sf-ai-thinking-txt');
    var baseLbl = rec.stage || rec.label || '✨ Thinking…';
    var countSuffix = _aiOrder.length > 1 ? (' +' + (_aiOrder.length - 1)) : '';
    var timeSuffix = elapsedSec >= 2 ? (' (' + elapsedSec + 's)') : '';
    if (txtEl) {
      txtEl.textContent = baseLbl + countSuffix + timeSuffix;
    }
    pill.classList.remove('hidden');
  }

  TELC.AiStatus = Object.assign(TELC.AiStatus || {}, {
    start: function (taskId, optLabel) {
      var id = String(taskId || 'ai_default');
      if (!_aiTasks[id]) _aiOrder.push(id);
      _aiTasks[id] = {
        id: id,
        label: optLabel || '✨ Thinking…',
        stage: '',
        startedAt: Date.now()
      };
      updateAiPillDom();
      if (!_aiTickId) {
        _aiTickId = setInterval(updateAiPillDom, 1000);
      }
    },
    step: function (taskId, silentStageLabel) {
      var id = String(taskId || 'ai_default');
      if (_aiTasks[id]) {
        _aiTasks[id].stage = String(silentStageLabel || '✨ Thinking…');
        updateAiPillDom();
      }
    },
    done: function (taskId) {
      var id = String(taskId || 'ai_default');
      delete _aiTasks[id];
      var idx = _aiOrder.indexOf(id);
      if (idx !== -1) _aiOrder.splice(idx, 1);
      updateAiPillDom();
    },
    clearAll: function () {
      _aiTasks = {};
      _aiOrder.length = 0;
      updateAiPillDom();
    }
  });

  if (typeof TELC.callAI === 'function' && !TELC.callAI._v242AiStatus) {
    var _baseCallAI = TELC.callAI;
    var _wrappedBaseCallAI = function (opts, onDone) {
      var tid = (opts && opts.taskId) || ('ai_' + Date.now());
      TELC.AiStatus.start(tid, '✨ Thinking…');
      return _baseCallAI.call(TELC, opts, function (res, err) {
        TELC.AiStatus.done(tid);
        if (typeof onDone === 'function') onDone(res, err);
      });
    };
    _wrappedBaseCallAI._v242AiStatus = true;
    TELC.callAI = _wrappedBaseCallAI;
  }
})();

/* __V2424_SW_AUTORELOAD__ */
(function initV2424SwAutoReload() {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  var _reloading = false;
  function safeReloadOnSwUpgrade() {
    if (_reloading) return;
    var TELC = window.TELC;
    if (TELC && TELC.state && TELC.state.mockExamRun && !TELC.state.mockExamRun.finished) return;
    if (document.querySelector('[data-stt-active="1"]')) return;
    if (TELC && TELC.isBusy && (TELC.isBusy('gdrive-digest-ai') || TELC.isBusy('vault-recovery'))) {
      setTimeout(safeReloadOnSwUpgrade, 2500);
      return;
    }
    if (TELC && TELC.SafeStorage && typeof TELC.SafeStorage.flushAll === 'function') {
      try { TELC.SafeStorage.flushAll(); } catch (e) {}
    }
    _reloading = true;
    window.location.reload();
  }
  navigator.serviceWorker.addEventListener('message', function (ev) {
    var d = ev && ev.data;
    if (d && d.type === 'SW_ACTIVATED_RELOAD') safeReloadOnSwUpgrade();
  });
})();

/* __V2431_TEACHING_BOXES_PRIORITY_AND_AUTOTIMER__ */
(function initV2431UnifiedTeachingPriorityAndTimer() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2431Orchestrator) return;
  TELC._v2431Orchestrator = true;

  var esc = TELC.kit.esc;
  var fmtBold = TELC.kit.fmtBold;

  /* -------------------------------------------------------------------
     A. Hardware-Wake Anti-Clipping WAV Helper & Ready Tick (`TELC.Audio`)
        420ms -58 dB 38 Hz sub-audible pilot wakes sleeping Bluetooth /
        mobile / Windows DACs BEFORE syllable 1 ("Hallo") begins!
     ------------------------------------------------------------------- */

  /* __V2433_WAVEFORM_SANITY_AND_GC_PIN__ */
  window.__sfPinnedUtterances = window.__sfPinnedUtterances || [];
  TELC.Audio = TELC.Audio || {};

  TELC.Audio.pinUtterance = function (u) {
    if (!u) return;
    var bag = window.__sfPinnedUtterances;
    bag.push(u);
    if (bag.length > 16) bag.splice(0, bag.length - 16);
    var release = function () {
      var idx = bag.indexOf(u);
      if (idx !== -1) bag.splice(idx, 1);
    };
    u.addEventListener('end', release);
    u.addEventListener('error', release);
    setTimeout(release, 65000);
  };

  /* Rejects collapsed <0.35s "tss" bursts or near-silent buffers (ignores leading 38Hz wake pilot) */
  TELC.Audio.isValidSpeechPcm = function (pcmBytesOrBuf, sampleRate, expectedText) {
    try {
      var u8 = pcmBytesOrBuf instanceof Uint8Array ? pcmBytesOrBuf : new Uint8Array(pcmBytesOrBuf);
      var evenLen = u8.byteLength - (u8.byteLength % 2);
      if (evenLen < 3600) return false;
      var sr = Number(sampleRate) || 24000;
      var totalSamples = evenLen >> 1;
      var durSec = totalSamples / sr;
      var words = String(expectedText || '').trim().split(/\s+/).filter(Boolean).length;
      var minDurSec = Math.max(0.34, Math.min(2.2, words * 0.12));
      if (durSec < minDurSec) return false;

      var dv = new DataView(u8.buffer, u8.byteOffset, evenLen);
      var sumSq = 0, peak = 0, step = Math.max(1, Math.floor(totalSamples / 1200)), cnt = 0;
      for (var i = 0; i < totalSamples; i += step) {
        var s = Math.abs(dv.getInt16(i * 2, true));
        if (s > peak) peak = s;
        sumSq += s * s;
        cnt++;
      }
      var rms = cnt ? Math.sqrt(sumSq / cnt) : 0;
      /* 38 Hz wake pilot has peak=38, rms~20; real speech has peak > 650 and rms > 95 */
      return peak > 600 && rms > 85;
    } catch (e) {
      return false;
    }
  };

  TELC.Audio.isValidSpeechWav = function (wavBuf, expectedText) {
    try {
      var u8 = wavBuf instanceof Uint8Array ? wavBuf : new Uint8Array(wavBuf);
      if (u8.byteLength < 4000) return false;
      var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
      if (dv.getUint32(0, false) !== 0x52494646) return u8.byteLength > 3600;
      var sr = dv.getUint32(24, true) || 24000;
      var off = 12, dataOff = 44, dataLen = u8.byteLength - 44;
      while (off + 8 <= u8.byteLength) {
        var cid = dv.getUint32(off, false), clen = dv.getUint32(off + 4, true);
        if (cid === 0x64617461) { dataOff = off + 8; dataLen = Math.min(clen, u8.byteLength - dataOff); break; }
        off += 8 + clen + (clen % 2);
      }
      /* Strip up to 500ms of leading wake-pilot padding before measuring true speech duration! */
      var pilotBytes = Math.min(Math.floor(dataLen * 0.6), Math.round(sr * 0.5) * 2);
      var speechSlice = u8.subarray(dataOff + pilotBytes, dataOff + dataLen);
      return TELC.Audio.isValidSpeechPcm(speechSlice, sr, expectedText);
    } catch (e) {
      return false;
    }
  };

  TELC.Audio.pcmToAntiClipWav = function (b64OrBytes, mime) {
    var pcm;
    if (typeof b64OrBytes === 'string') {
      var bin = window.atob(b64OrBytes.replace(/\s+/g, ''));
      pcm = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) pcm[i] = bin.charCodeAt(i);
    } else {
      pcm = b64OrBytes instanceof Uint8Array ? b64OrBytes : new Uint8Array(b64OrBytes);
    }
    if (/wav|mpeg|mp3|ogg/i.test(mime || '') && pcm.length > 44 && pcm[0] === 82 && pcm[1] === 73) {
      return pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength);
    }
    var m = /rate=(\d+)/i.exec(mime || '');
    var sr = m ? Number(m[1]) : 24000;
    var wakeSamples = Math.round(sr * 0.42);   /* 420ms -58 dB sub-audible DAC wake pilot */
    var gapSamples = Math.round(sr * 0.08);    /* 80ms clean air before syllable 1 */
    var tailSamples = Math.round(sr * 0.14);   /* 140ms tail cushion so final consonant never clips */
    var leadBytes = (wakeSamples + gapSamples) * 2;
    var tailBytes = tailSamples * 2;
    var evenLen = pcm.byteLength - (pcm.byteLength % 2);
    var totalLen = leadBytes + evenLen + tailBytes;

    var wav = new ArrayBuffer(44 + totalLen);
    var v = new DataView(wav);
    var wr = function (o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); };
    wr(0, 'RIFF'); v.setUint32(4, 36 + totalLen, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    wr(36, 'data'); v.setUint32(40, totalLen, true);

    /* Write smooth Hann-windowed 38 Hz pilot tone at amplitude 36 (~-59 dBFS: completely inaudible, keeps DAC awake) */
    var twoPiF = 2 * Math.PI * 38 / sr;
    for (var s = 0; s < wakeSamples; s++) {
      var env = 0.5 * (1 - Math.cos((2 * Math.PI * s) / wakeSamples));
      var val = Math.round(Math.sin(s * twoPiF) * 38 * env);
      v.setInt16(44 + s * 2, val, true);
    }
    new Uint8Array(wav, 44 + leadBytes, evenLen).set(pcm.subarray(0, evenLen));
    return wav;
  };

  /* Prepends a 420ms DAC-wake pilot ahead of an existing WAV ArrayBuffer (e.g. Piper ONNX output) */
  TELC.Audio.padWavWithWakePilot = function (wavBuf) {
    try {
      var dv = new DataView(wavBuf);
      if (wavBuf.byteLength < 48 || dv.getUint32(0, false) !== 0x52494646) return wavBuf;
      var numCh = dv.getUint16(22, true) || 1;
      var sr = dv.getUint32(24, true) || 22050;
      var bps = dv.getUint16(34, true) || 16;
      if (numCh !== 1 || bps !== 16) return wavBuf;
      /* Find 'data' chunk offset */
      var off = 12, dataOff = 44, dataLen = wavBuf.byteLength - 44;
      while (off + 8 <= wavBuf.byteLength) {
        var cid = dv.getUint32(off, false);
        var clen = dv.getUint32(off + 4, true);
        if (cid === 0x64617461) { dataOff = off + 8; dataLen = Math.min(clen, wavBuf.byteLength - dataOff); break; }
        off += 8 + clen + (clen % 2);
      }
      var pcmSlice = new Uint8Array(wavBuf, dataOff, dataLen);
      return TELC.Audio.pcmToAntiClipWav(pcmSlice, 'audio/pcm;rate=' + sr);
    } catch (e) {
      return wavBuf;
    }
  };

  /* Plays a crisp 35ms "Mic Live — Speak Now" ready cue when microphone hardware actually opens */
  TELC.Audio.playMicReadyTick = function () {
    try {
      if (TELC.state && TELC.state.chimeEnabled === false) return;
      var ctx = TELC.Audio.getContext ? TELC.Audio.getContext() : null;
      if (!ctx) return;
      var t0 = ctx.currentTime + 0.01;
      var osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t0);
      osc.frequency.exponentialRampToValueAtTime(1174.66, t0 + 0.055);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.045, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t0); osc.stop(t0 + 0.08);
    } catch (e) {}
  };

  /* Shared Pre-Warmed Microphone Stream Helper (Eliminates 400-700ms cold mic startup cutoff!) */
  var _warmMicStream = null;
  var _warmMicTimer = null;
  TELC.Audio.acquireWarmMicStream = function (cb) {
    if (_warmMicTimer) { clearTimeout(_warmMicTimer); _warmMicTimer = null; }
    if (_warmMicStream && _warmMicStream.getAudioTracks) {
      var tr = _warmMicStream.getAudioTracks()[0];
      if (tr && tr.readyState === 'live') {
        /* 90ms settle on already-live stream */
        setTimeout(function () { cb(_warmMicStream, true); }, 90);
        return;
      }
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cb(null, false);
      return;
    }
    navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    }).then(function (stream) {
      _warmMicStream = stream;
      /* Wait 240ms for OS AGC / Bluetooth HFP mic gate to unmute before recording/recognizing! */
      setTimeout(function () { cb(stream, false); }, 240);
    }).catch(function () {
      cb(null, false);
    });
  };

  TELC.Audio.scheduleWarmMicRelease = function (delayMs) {
    if (_warmMicTimer) clearTimeout(_warmMicTimer);
    _warmMicTimer = setTimeout(function () {
      _warmMicTimer = null;
      if (_warmMicStream) {
        try { _warmMicStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        _warmMicStream = null;
      }
    }, Math.max(1000, Number(delayMs) || 45000));
  };

  /* __V2435_VOICE_CASTING_AND_HT3_KEYS__ */
  (function initV2435VoiceCastingEngine() {
    var VC_LS_KEY = 'telc_voice_casting_v1';

    var DE_VOICES = [
      { id: 'de-DE-Wavenet-D', label: '🌊 WaveNet-D — Warm Baritone (Lukas Default)', gender: 'male', lang: 'de-DE', rate: 0.99, pitch: -0.4, geminiFallback: 'Charon' },
      { id: 'de-DE-Wavenet-F', label: '🌊 WaveNet-F — Warm Natural Female (Julia Default)', gender: 'female', lang: 'de-DE', rate: 0.99, pitch: 0.2, geminiFallback: 'Kore' },
      { id: 'de-DE-Wavenet-E', label: '🌊 WaveNet-E — Crisp Technical Male (Markus / Beruf)', gender: 'male', lang: 'de-DE', rate: 0.98, pitch: -0.6, geminiFallback: 'Puck' },
      { id: 'de-DE-Wavenet-A', label: '🌊 WaveNet-A — Clear Articulate Female (Sabine)', gender: 'female', lang: 'de-DE', rate: 0.98, pitch: 0.0, geminiFallback: 'Aoede' },
      { id: 'de-DE-Wavenet-C', label: '🌊 WaveNet-C — Authoritative Examiner Female (Prüferin)', gender: 'female', lang: 'de-DE', rate: 0.97, pitch: -0.2, geminiFallback: 'Kore' },
      { id: 'de-DE-Wavenet-B', label: '🌊 WaveNet-B — Formal Examiner Male (Prüfer)', gender: 'male', lang: 'de-DE', rate: 0.97, pitch: -0.8, geminiFallback: 'Charon' },
      { id: 'de-DE-Polyglot-1', label: '🎙️ Polyglot-1 — Conversational Male HD', gender: 'male', lang: 'de-DE', rate: 0.99, pitch: 0.0, geminiFallback: 'Charon' },
      { id: 'de-DE-Studio-B', label: '✨ Studio-B — Broadcast Male Studio HD', gender: 'male', lang: 'de-DE', rate: 1.0, pitch: 0.0, geminiFallback: 'Charon' },
      { id: 'de-DE-Studio-C', label: '✨ Studio-C — Broadcast Female Studio HD', gender: 'female', lang: 'de-DE', rate: 1.0, pitch: 0.0, geminiFallback: 'Kore' },
      { id: 'de-DE-Chirp3-HD-Charon', label: '🎭 Chirp 3 HD — Charon Male', gender: 'male', lang: 'de-DE', rate: 1.0, pitch: 0.0, geminiFallback: 'Charon' },
      { id: 'de-DE-Chirp3-HD-Kore', label: '🎭 Chirp 3 HD — Kore Female', gender: 'female', lang: 'de-DE', rate: 1.0, pitch: 0.0, geminiFallback: 'Kore' },
      { id: 'de-DE-Neural2-D', label: '⚡ Neural2-D — Fast Male', gender: 'male', lang: 'de-DE', rate: 0.99, pitch: -0.3, geminiFallback: 'Charon' },
      { id: 'de-DE-Neural2-F', label: '⚡ Neural2-F — Fast Female', gender: 'female', lang: 'de-DE', rate: 0.99, pitch: 0.1, geminiFallback: 'Kore' }
    ];

    var EN_VOICES = [
      { id: 'en-GB-Wavenet-B', label: '🇬🇧 WaveNet HD — Oliver (Warm UK Male)', gender: 'male', lang: 'en-GB', rate: 0.95, pitch: -0.6, geminiFallback: 'Charon' },
      { id: 'en-GB-Wavenet-F', label: '🇬🇧 WaveNet HD — Charlotte (Warm UK Female)', gender: 'female', lang: 'en-GB', rate: 0.95, pitch: 0.0, geminiFallback: 'Aoede' },
      { id: 'en-GB-Wavenet-D', label: '🇬🇧 WaveNet HD — Arthur (Deep UK Male)', gender: 'male', lang: 'en-GB', rate: 0.94, pitch: -0.8, geminiFallback: 'Charon' },
      { id: 'en-US-Wavenet-D', label: '🇺🇸 WaveNet HD — David (Reverent US Male)', gender: 'male', lang: 'en-US', rate: 0.94, pitch: -0.6, geminiFallback: 'Charon' },
      { id: 'en-US-Wavenet-F', label: '🇺🇸 WaveNet HD — Grace (Warm US Female)', gender: 'female', lang: 'en-US', rate: 0.95, pitch: 0.2, geminiFallback: 'Aoede' },
      { id: 'en-US-Studio-Q', label: '✨ Studio HD — Devotional Narrator (Male)', gender: 'male', lang: 'en-US', rate: 0.96, pitch: 0.0, geminiFallback: 'Charon' },
      { id: 'en-US-Studio-O', label: '✨ Studio HD — Devotional Narrator (Female)', gender: 'female', lang: 'en-US', rate: 0.96, pitch: 0.0, geminiFallback: 'Aoede' },
      { id: 'en-US-Chirp3-HD-Charon', label: '🎭 Chirp 3 HD — Charon (Expressive Male)', gender: 'male', lang: 'en-US', rate: 0.96, pitch: 0.0, geminiFallback: 'Charon' },
      { id: 'en-US-Chirp3-HD-Aoede', label: '🎭 Chirp 3 HD — Aoede (Expressive Female)', gender: 'female', lang: 'en-US', rate: 0.96, pitch: 0.0, geminiFallback: 'Aoede' }
    ];

    var VOICE_BY_ID = {};
    DE_VOICES.concat(EN_VOICES).forEach(function (v) { VOICE_BY_ID[v.id.toLowerCase()] = v; });

    var DEFAULT_CAST = {
      lukas: 'de-DE-Wavenet-D',
      julia: 'de-DE-Wavenet-F',
      markus: 'de-DE-Wavenet-E',
      sabine: 'de-DE-Wavenet-A',
      examiner: 'de-DE-Wavenet-C',
      faithHd: 'en-GB-Wavenet-B',
      listenMode: 'alternate' /* 'alternate' | 'male' | 'female' */
    };

    function loadCastPrefs() {
      try {
        var raw = (TELC.SafeStorage && TELC.SafeStorage.getItem)
          ? TELC.SafeStorage.getItem(VC_LS_KEY)
          : (window.localStorage ? window.localStorage.getItem(VC_LS_KEY) : null);
        return Object.assign({}, DEFAULT_CAST, raw ? (JSON.parse(raw) || {}) : {});
      } catch (e) {
        return Object.assign({}, DEFAULT_CAST);
      }
    }

    var castPrefs = loadCastPrefs();

    function saveCastPrefs() {
      try {
        var ser = JSON.stringify(castPrefs);
        if (TELC.SafeStorage && TELC.SafeStorage.setItem) TELC.SafeStorage.setItem(VC_LS_KEY, ser);
        else if (window.localStorage) window.localStorage.setItem(VC_LS_KEY, ser);
      } catch (e) {}
    }

    function resolveVoiceMeta(voiceToken, langHint) {
      var raw = String(voiceToken || '').trim();
      var low = raw.toLowerCase();
      var isEn = /^en/i.test(langHint || '') || /^en-(?:gb|us)-/i.test(raw);

      /* 1. Exact Cloud TTS voice model ID (e.g. 'de-DE-Wavenet-D', 'en-GB-Wavenet-B') */
      if (VOICE_BY_ID[low]) return VOICE_BY_ID[low];
      if (/^[a-z]{2}-[A-Z]{2}-/i.test(raw)) {
        var parts = raw.split('-');
        var lc = parts[0].toLowerCase() + '-' + parts[1].toUpperCase();
        var isFemId = /(?:-f|-a|-c|aoede|kore|studio-c|studio-o)$/i.test(raw);
        return { id: raw, label: raw, gender: isFemId ? 'female' : 'male', lang: lc, rate: isEn ? 0.95 : 0.98, pitch: 0.0, geminiFallback: isFemId ? 'Kore' : 'Charon' };
      }

      /* 2. Explicit Persona Role (`role:lukas`, `role:julia`, `role:markus`, `role:sabine`, `role:examiner`, `role:faith_hd`) */
      if (low.indexOf('role:') === 0) {
        var rKey = low.slice(5);
        var mappedId = (rKey === 'faith_hd' ? castPrefs.faithHd : castPrefs[rKey]) || DEFAULT_CAST[rKey] || (isEn ? castPrefs.faithHd : castPrefs.lukas);
        return VOICE_BY_ID[String(mappedId).toLowerCase()] || (isEn ? EN_VOICES[0] : DE_VOICES[0]);
      }

      /* 3. English Default HD (`__gemini_hd__` or English Charon/Aoede) */
      if (isEn) {
        var enId = /^(?:aoede|kore|female)$/i.test(low) ? 'en-GB-Wavenet-F' : (castPrefs.faithHd || 'en-GB-Wavenet-B');
        return VOICE_BY_ID[enId.toLowerCase()] || EN_VOICES[0];
      }

      /* 4. Generic Study `🔊 Listen` Buttons (`Charon` / `Kore` / `de_lukas` / `de_julia`) */
      if (castPrefs.listenMode === 'male') {
        return VOICE_BY_ID[String(castPrefs.lukas || 'de-DE-Wavenet-D').toLowerCase()] || DE_VOICES[0];
      }
      if (castPrefs.listenMode === 'female') {
        return VOICE_BY_ID[String(castPrefs.julia || 'de-DE-Wavenet-F').toLowerCase()] || DE_VOICES[1];
      }
      var wantMale = /^(?:charon|puck|fenrir|orus|de_lukas|lukas|male)$/i.test(low);
      var targetId = wantMale ? (castPrefs.lukas || 'de-DE-Wavenet-D') : (castPrefs.julia || 'de-DE-Wavenet-F');
      return VOICE_BY_ID[String(targetId).toLowerCase()] || (wantMale ? DE_VOICES[0] : DE_VOICES[1]);
    }

    TELC.VoiceCasting = {
      DE_VOICES: DE_VOICES,
      EN_VOICES: EN_VOICES,
      getPrefs: function () { return castPrefs; },
      setRoleVoice: function (roleKey, voiceId) {
        if (!roleKey || !voiceId) return;
        castPrefs[roleKey] = String(voiceId).trim();
        saveCastPrefs();
      },
      setListenMode: function (mode) {
        castPrefs.listenMode = (mode === 'male' || mode === 'female') ? mode : 'alternate';
        saveCastPrefs();
      },
      resetDefaults: function () {
        Object.keys(DEFAULT_CAST).forEach(function (k) { castPrefs[k] = DEFAULT_CAST[k]; });
        saveCastPrefs();
      },
      resolveMeta: resolveVoiceMeta,
      isMaleVoice: function (voiceToken, langHint) {
        return resolveVoiceMeta(voiceToken, langHint).gender === 'male';
      },
      resolveGeminiPrebuilt: function (voiceToken, langHint) {
        return resolveVoiceMeta(voiceToken, langHint).geminiFallback || 'Kore';
      },
      resolveCloudSpec: function (voiceToken, langHint) {
        var m = resolveVoiceMeta(voiceToken, langHint);
        return {
          languageCode: m.lang || 'de-DE',
          name: m.id,
          gender: m.gender,
          speakingRate: m.rate || 0.98,
          pitch: m.pitch || 0.0
        };
      }
    };
  })();

  /* Canonical Verbatim TTS Prompt Builder (Zero `<transcript>` mention in header -> fixes `'und'`/`'and'` bug!) */
  TELC.buildVerbatimTtsPrompt = function (coreText, isEnglish, optRefLabel) {
    var clean = String(coreText || '').replace(/\s+/g, ' ').trim();
    if (isEnglish) {
      return '[STRICT_VERBATIM_READ_ALOUD — Read ONLY the exact English passage enclosed in the transcript block below word-for-word at a warm, reverent devotional pace. Do NOT add introductions, answers, or extra words.]\n<transcript>' + clean + '</transcript>';
    }
    return '[STRICT_VERBATIM_READ_ALOUD — Lies AUSSCHLIESSLICH den unten eingeschlossenen deutschen Text Wort für Wort natürlich und flüssig vor. Beantworte KEINE Fragen und füge KEINE eigenen Wörter hinzu.]\n<transcript>' + clean + '</transcript>';
  };

  TELC.extractCanonicalTtsText = function (rawPrompt) {
    var s = String(rawPrompt || '').trim();
    /* Always inspect the LAST <transcript>...</transcript> block so legacy header instructions can NEVER match 'und'/'and'! */
    var openTag = '<transcript>';
    var closeTag = '</transcript>';
    var lastOpen = s.lastIndexOf(openTag);
    if (lastOpen !== -1) {
      var closePos = s.indexOf(closeTag, lastOpen + openTag.length);
      if (closePos !== -1) {
        return s.slice(lastOpen + openTag.length, closePos).replace(/\s+/g, ' ').trim();
      }
    }
    return s
      .replace(/^\[STRICT_VERBATIM_READ_ALOUD[^\]]*\]\s*/i, '')
      .replace(/^Lies diesen deutschen Satz[^:]*:\s*/i, '')
      .replace(/^Read this English Scripture passage[^:]*:\s*/i, '')
      .replace(/^Speak clearly in natural standard German[^:]*:\s*/i, '')
      .replace(/^Read aloud[^:]*:\s*/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  /* Exact-Voice-Model `ht3_` Cache Key Hasher (Switching persona/model plays the new voice immediately!) */
  TELC.computeCanonicalTtsKey = function (rawTextOrPrompt, voiceName, optLangHint) {
    var core = TELC.extractCanonicalTtsText(rawTextOrPrompt);
    var isEn = /^en/i.test(optLangHint || '') || /^en-(?:gb|us)-/i.test(voiceName || '') || /English passage|English transcript|English Scripture/i.test(rawTextOrPrompt || '');
    var resolvedId = (TELC.VoiceCasting && TELC.VoiceCasting.resolveMeta)
      ? TELC.VoiceCasting.resolveMeta(voiceName || 'Kore', isEn ? 'en-GB' : 'de-DE').id
      : String(voiceName || 'Kore');
    var v = String(resolvedId || 'Kore').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
    var norm = 'ht3|' + v + '|' + core;
    var h1 = 2166136261, h2 = 0x811c9dc5 ^ 0x9e3779b9;
    for (var i = 0; i < norm.length; i++) {
      var c = norm.charCodeAt(i);
      h1 ^= c; h1 = Math.imul(h1, 16777619);
      h2 ^= c; h2 = Math.imul(h2, 16777219);
    }
    return 'ht3_' + v + '_' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36) + '_' + core.length;
  };

  /* -------------------------------------------------------------------
     B. Universal Modular "1 Sub-Rule = 1 Box + Paired Example" Engine
        (`TELC.TeachingBoxes` — Powers Q7A, Q8A, Q9A, Q10A Offline & AI!)
     ------------------------------------------------------------------- */
  var BOX_ACCENTS = ['sf-rbox-indigo', 'sf-rbox-emerald', 'sf-rbox-amber', 'sf-rbox-violet'];
  var BADGE_STYLES = [
    'bg-indigo-100 text-indigo-950',
    'bg-emerald-100 text-emerald-950',
    'bg-amber-100 text-amber-950',
    'bg-violet-100 text-violet-950'
  ];

  function extractBoldTokens(str) {
    var out = [], re = /\*\*([^*]+)\*\*/g, m;
    while ((m = re.exec(String(str || ''))) !== null) {
      var clean = m[1].trim().toLowerCase();
      if (clean && clean.length >= 2) out.push(clean);
    }
    return out;
  }

  function matchBestExampleForSegment(segText, examples, usedMap) {
    if (!Array.isArray(examples) || !examples.length) return null;
    var tokens = extractBoldTokens(segText);
    var words = [];
    tokens.forEach(function (tk) {
      tk.split(/[\/,;+()]+/).forEach(function (piece) {
        var w = piece.trim().replace(/[^a-zäöüß0-9-]/gi, '');
        if (w.length >= 2 && !/^(pos|verb|end|subj|subject|very|after|gap|nom|akk|dat|gen)$/i.test(w)) {
          words.push(w.toLowerCase());
        }
      });
    });

    var bestIdx = -1, bestScore = -1;
    for (var i = 0; i < examples.length; i++) {
      var ex = examples[i];
      if (!ex || !ex.de) continue;
      var plainLow = ' ' + TELC.stripColorTags(String(ex.de).replace(/\*\*/g, '')).toLowerCase().replace(/[.,!?;:"„“]/g, ' ') + ' ';
      var sc = usedMap[i] ? 0 : 3;
      words.forEach(function (w) {
        if (plainLow.indexOf(' ' + w + ' ') !== -1) sc += 12;
        else if (w.length >= 4 && plainLow.indexOf(w) !== -1) sc += 5;
      });
      if (sc > bestScore) { bestScore = sc; bestIdx = i; }
    }
    if (bestIdx === -1) {
      for (var j = 0; j < examples.length; j++) {
        if (!usedMap[j]) { bestIdx = j; break; }
      }
      if (bestIdx === -1) bestIdx = 0;
    }
    usedMap[bestIdx] = true;
    return examples[bestIdx];
  }

  function buildBoxesFromSignalLesson(les) {
    if (!les) return { anchor: '', boxes: [], extraExamples: [] };
    var examples = Array.isArray(les.examples) ? les.examples : [];

    /* 1. Native structured `ruleBoxes` from upgraded v24.3.1 AI Teacher / Signal prompts */
    if (Array.isArray(les.ruleBoxes) && les.ruleBoxes.length) {
      return {
        anchor: String(les.shortcut || les.anchor || '').trim(),
        boxes: les.ruleBoxes.map(function (b, idx) {
          return {
            badge: b.badge || ('RULE #' + (idx + 1)),
            lvl: b.lvl || b.cefr || '',
            titleHtml: fmtBold(b.title || ('Part ' + (idx + 1))),
            ruleHtml: fmtBold(b.rule || ''),
            formula: b.formula || '',
            exDe: b.exampleDe || b.de || '',
            exEn: b.exampleEn || b.en || ''
          };
        }),
        extraExamples: []
      };
    }

    /* 2. Deterministic offline splitter for all 10 built-in SB Signal Lessons */
    var rawSig = String(les.signal || '').trim();
    var sentences = rawSig.split(/(?<=[.!])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var anchor = '';
    var ruleParts = [];

    if (sentences.length >= 2 && /[!:]$/.test(sentences[0]) && sentences[0].indexOf('=') === -1) {
      anchor = sentences[0];
      sentences = sentences.slice(1);
    }

    sentences.forEach(function (sent) {
      /* Split multi-branch lines like "Verb at **very end** = **weil / da** (reason) or **sodass** (result)." */
      var orSplit = /^(.+?\*\*[^*]+\*\*\s*=\s*)(\*\*[^*]+\*\*\s*\([^)]+\))\s+or\s+(\*\*[^*]+\*\*\s*\([^)]+\))\.?$/i.exec(sent);
      if (orSplit) {
        ruleParts.push(orSplit[1] + orSplit[2] + '.');
        ruleParts.push(orSplit[1] + orSplit[3] + '.');
        return;
      }
      sent.split(/\s*[•;]\s*/).forEach(function (sub) {
        if (sub.trim()) ruleParts.push(sub.trim());
      });
    });

    if (!ruleParts.length && rawSig) ruleParts = [rawSig];

    var usedEx = {};
    var boxes = ruleParts.map(function (seg, idx) {
      var ex = matchBestExampleForSegment(seg, examples, usedEx);
      var eqIdx = seg.indexOf('=');
      var titlePart = '', bodyPart = seg, formulaStr = '';
      if (eqIdx !== -1) {
        var lhs = seg.slice(0, eqIdx).trim();
        var rhs = seg.slice(eqIdx + 1).trim().replace(/\.$/, '');
        titlePart = rhs;
        bodyPart = 'Signal Condition: ' + lhs;
        formulaStr = lhs.replace(/\*\*/g, '') + ' → ' + rhs.replace(/\*\*/g, '');
      } else {
        var bolds = extractBoldTokens(seg);
        titlePart = bolds.length ? ('**' + bolds.slice(0, 2).join(' / ') + '**') : ('Rule #' + (idx + 1));
      }
      return {
        badge: 'PART ' + (idx + 1),
        lvl: (ex && ex.lvl) || '',
        titleHtml: fmtBold(titlePart),
        ruleHtml: fmtBold(bodyPart),
        formula: formulaStr,
        exDe: (ex && ex.de) || '',
        exEn: (ex && ex.en) || ''
      };
    });

    /* Any remaining unused examples become clean additional boxes so 0 examples are ever hidden! */
    var extras = [];
    examples.forEach(function (ex, ei) {
      if (!usedEx[ei] && ex && ex.de) extras.push(ex);
    });

    return { anchor: anchor, boxes: boxes, extraExamples: extras };
  }

  function buildBoxesFromTeacherUnit(u) {
    if (!u) return { anchor: '', boxes: [] };
    if (Array.isArray(u.ruleBoxes) && u.ruleBoxes.length) {
      return buildBoxesFromSignalLesson(u);
    }
    var sents = String(u.summary || '').split(/(?<=[.!])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var exs = Array.isArray(u.examples) ? u.examples : [];
    var count = Math.max(sents.length, exs.length, 1);
    var boxes = [];
    for (var i = 0; i < count; i++) {
      var ruleTxt = sents[i] || (sents[sents.length - 1] || u.title);
      var ex = exs[i] || exs[0] || null;
      var colonLabel = (ex && ex.en && ex.en.indexOf(':') !== -1) ? ex.en.split(':')[0].trim() : ('Core Pattern #' + (i + 1));
      boxes.push({
        badge: u.level + ' • BOX ' + (i + 1),
        lvl: u.cat || '',
        titleHtml: esc(colonLabel),
        ruleHtml: fmtBold(ruleTxt),
        formula: (u.svgLabels && u.svgLabels[i]) ? String(u.svgLabels[i]) : '',
        exDe: ex ? ex.de : '',
        exEn: ex ? ex.en : ''
      });
    }
    return { anchor: 'Break this unit down box-by-box — read each German example aloud before doing the 4-point check:', boxes: boxes, extraExamples: [] };
  }

  var VERB_EXAMPLE_PAIRS = {
    p1: [
      ['Ich {y:lerne} jeden Tag, und du {y:machst} Fortschritte.', 'Standard regular endings (-e, -st, -t, -en, -t, -en).'],
      ['Du {y:arbeitest} heute im Werk, und er {y:öffnet} {m:den Schaltschrank}.', '-t/-d stems add -e- before -st/-t for pronunciation.'],
      ['Wie {y:heißt} du, und wohin {y:reist} du morgen?', '-s/-ß/-z stems add only -t in the du-form (du heißt).'],
      ['Du {y:fährst} nach Bremen, und er {y:spricht} fließend Deutsch.', 'Stem-vowel change happens ONLY in du & er/sie/es!'],
      ['Ich {y:sammle} {p:die Messwerte} für {n:das Prüfprotokoll}.', '-eln verbs drop the internal -e- in the ich-form.']
    ],
    p2: [
      ['Ich {y:kann} heute wegen {yn:des Babys} leider nicht {y:kommen}.', 'Modal Pos 2 + Main Verb Infinitive at the very end.'],
      ['Ich {y:muss} prüfen, er {y:muss} prüfen — aber wir {y:müssen} prüfen.', 'Singular has NO ending on ich/er and NO umlaut!'],
      ['Du {y:musst nicht} warten (not required) ≠ Hier {y:darfst} du {y:nicht} schalten (forbidden!).', 'Classic telc exam contrast: nicht müssen vs. nicht dürfen.']
    ],
    p3: [
      ['Ich {y:rufe} dich nach {yf:der Besprechung} sofort {y:zurück}.', 'Main clause: separable prefix jumps to the right bracket (end).'],
      ['..., {y:weil} ich {m:den Stromkreis} zuerst {y:freischalte} (Perfekt: {y:freigeschaltet}).', 'Nebensatz reunites prefix+verb; Partizip II tucks -ge- in the middle.'],
      ['Er hat {f:die Vorschrift} sofort {y:verstanden} und {f:die Rechnung} {y:bezahlt}.', 'Inseparable (be-, emp-, ent-, er-, ge-, ver-, zer-): NO ge- in Perfekt!']
    ],
    p4: [
      ['Ich {y:freue mich} sehr auf {n:das Wochenende} mit {yp:meinen Söhnen}.', 'Accusative reflexive (mich/dich/sich) when reflexive pronoun is the only object.'],
      ['Ich {y:wasche mir} {p:die Hände} und {y:putze mir} {p:die Zähne}.', 'Dative reflexive (mir/dir/sich) whenever a separate Accusative object exists!'],
      ['Wir {y:haben} uns gestern sehr über {f:die Einladung} {y:gefreut}.', 'Reflexive verbs ALWAYS build the Perfekt with haben.']
    ],
    p5: [
      ['Wir {y:sind} früh {y:aufgestanden} und nach Hamburg {y:gefahren}.', 'SEIN: movement A→B, change of state, plus sein / bleiben / passieren.'],
      ['Ich {y:habe} {f:die Anlage} {y:geprüft}, {y:angerufen} und alles {y:dokumentiert}.', 'HABEN for transitive/reflexive verbs; -ieren verbs take NO ge-.']
    ],
    p6: [
      ['Gestern {y:war} ich müde, {y:hatte} viel Arbeit und {y:musste} früh los.', 'In spoken German & B1 emails, use Präteritum for sein, haben & modals!'],
      ['Er {y:arbeitete} lange, {y:ging} nach Hause und {y:konnte} gut schlafen.', 'Regular -te/-ete; irregular ich = er/sie/es (no ending); modals drop umlaut.']
    ],
    p7: [
      ['❌ Ich bin gestern viel gearbeitet → ✅ Ich {y:habe} gestern viel {y:gearbeitet}.', 'Spot auxiliary, stem-shift, and verb-bracket slips & read aloud!']
    ]
  };

  function buildBoxesFromVerbPart(partKey, title, rawRulesText) {
    var segs = String(rawRulesText || '')
      .replace(/Say every corrected form aloud!$/i, '')
      .split(/\s*•\s*|\.\s+(?=[A-ZÄÖÜ-])/g)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 4; });
    var pairs = VERB_EXAMPLE_PAIRS[partKey] || [];
    var boxes = segs.slice(0, Math.max(pairs.length, Math.min(5, segs.length))).map(function (seg, idx) {
      var exPair = pairs[idx] || pairs[pairs.length - 1] || ['', ''];
      var head = seg.indexOf(':') !== -1 ? seg.split(':')[0].trim() : ('Verb Rule #' + (idx + 1));
      return {
        badge: 'VERB RULE #' + (idx + 1),
        lvl: title.split(':')[0] || '',
        titleHtml: esc(head.slice(0, 46)),
        ruleHtml: fmtBold(seg),
        formula: '',
        exDe: exPair[0],
        exEn: exPair[1]
      };
    });
    return { anchor: '', boxes: boxes, extraExamples: [] };
  }

  function renderTeachingBoxesGrid(parsed, opts) {
    opts = opts || {};
    if (!parsed || !Array.isArray(parsed.boxes) || !parsed.boxes.length) return '';
    var anchorHtml = (parsed.anchor && opts.hideAnchor !== true)
      ? '<div class="p-2.5 rounded-xl bg-indigo-50/85 border border-indigo-200 text-xs text-indigo-950 flex items-start gap-2">' +
          '<span class="shrink-0">🧭</span><div><strong>5-Second Shortcut:</strong> ' + fmtBold(parsed.anchor) + '</div>' +
        '</div>'
      : '';

    var cardsHtml = '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' +
      parsed.boxes.map(function (b, idx) {
        var accCls = BOX_ACCENTS[idx % BOX_ACCENTS.length];
        var bdgCls = BADGE_STYLES[idx % BADGE_STYLES.length];
        var plainDe = b.exDe ? TELC.stripColorTags(String(b.exDe).replace(/❌[^→]+→\s*/g, '').replace(/✅/g, '').replace(/\*\*/g, '')).trim() : '';
        var highlightedDe = b.exDe
          ? (/\{[mfnpy]:/.test(b.exDe) ? TELC.highlightDE(b.exDe) : fmtBold(b.exDe))
          : '';
        var voice = idx % 2 === 0 ? 'Kore' : 'Charon';

        return '<div class="sf-rule-box ' + accCls + '">' +
          '<div class="space-y-1.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<span class="tg ' + bdgCls + '">' + esc(b.badge || ('PART ' + (idx + 1))) + '</span>' +
              (b.lvl ? '<span class="tg bg-slate-100 text-slate-700">' + esc(b.lvl) + '</span>' : '') +
            '</div>' +
            '<div class="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">' + (b.titleHtml || '') + '</div>' +
            (b.ruleHtml ? '<div class="text-xs text-slate-700 leading-relaxed">' + b.ruleHtml + '</div>' : '') +
            (b.formula ? '<div class="sf-rule-formula">' + esc(b.formula) + '</div>' : '') +
          '</div>' +
          (highlightedDe
            ? '<div class="sf-rule-ex space-y-1">' +
                '<div class="flex items-start justify-between gap-2">' +
                  '<div class="text-xs font-bold text-slate-900 leading-relaxed">' + highlightedDe + '</div>' +
                  (plainDe && TELC.ttsBtn ? TELC.ttsBtn(plainDe, 'Listen', '!py-0.5 !px-2 !text-[10px] shrink-0', voice) : '') +
                '</div>' +
                (b.exEn ? '<div class="text-[11px] text-slate-500">🇬🇧 ' + esc(b.exEn) + '</div>' : '') +
              '</div>'
            : '') +
        '</div>';
      }).join('') +
    '</div>';

    var extrasHtml = (Array.isArray(parsed.extraExamples) && parsed.extraExamples.length)
      ? '<div class="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">' + parsed.extraExamples.map(function (e, ei) {
          var plain = TELC.stripColorTags(String(e.de || '').replace(/\*\*/g, ''));
          return '<div class="sc !bg-white space-y-1">' +
            '<div class="flex items-center justify-between gap-1"><span class="tg bg-indigo-100 text-indigo-800">+ ' + esc(e.lvl || 'Example') + '</span>' +
              (plain && TELC.ttsBtn ? TELC.ttsBtn(plain, 'Listen', '!py-0.5 !px-2 !text-[10px]', ei % 2 === 0 ? 'Charon' : 'Kore') : '') +
            '</div>' +
            '<div class="text-xs font-bold">' + (/\{[mfnpy]:/.test(e.de) ? TELC.highlightDE(e.de) : fmtBold(e.de)) + '</div>' +
            (e.en ? '<div class="text-[11px] text-slate-500">🇬🇧 ' + esc(e.en) + '</div>' : '') +
          '</div>';
        }).join('') + '</div>'
      : '';

    var trapsList = Array.isArray(opts.traps) ? opts.traps : [];
    var trapsHtml = trapsList.length
      ? '<div class="grid grid-cols-1 md:grid-cols-' + (trapsList.length > 1 ? '2' : '1') + ' gap-2">' +
          trapsList.map(function (t, ti) {
            return '<div class="sf-trap-box">' +
              '<div class="text-[11px] font-extrabold uppercase text-rose-800 mb-0.5">⚠️ Exam Trap #' + (ti + 1) + '</div>' +
              '<div class="text-xs text-rose-950 leading-relaxed">' + fmtBold(t) + '</div>' +
            '</div>';
          }).join('') +
        '</div>'
      : '';

    return '<div class="space-y-2.5">' + anchorHtml + cardsHtml + extrasHtml + trapsHtml + '</div>';
  }

  TELC.TeachingBoxes = {
    fromSignalLesson: buildBoxesFromSignalLesson,
    fromTeacherUnit: buildBoxesFromTeacherUnit,
    fromVerbPart: buildBoxesFromVerbPart,
    render: renderTeachingBoxesGrid
  };

  /* -------------------------------------------------------------------
     C. Reactive Teacher Plan Sync, Study Hub "🎯 Train Now & Next Up"
        & Automatic Session + Schedule Completion on Grading (Q3A & Q4A)
     ------------------------------------------------------------------- */
  var STUDY_MOD_LABELS = {
    teachermode: '👩‍🏫 AI Teacher Lesson',
    roadmap:     '🗺️ Roadmap & Mind Maps',
    mockexams:   '🏛️ CEFR Mock Exam',
    vgm:         '📘 Visual Grammar Maps (120)',
    grammar:     '⚡ Daily AI Grammar',
    verbs:       '🔥 Verb Mastery',
    sentbuilder: '🧱 Sentence Builder',
    vocab:       '🎨 Visual Anki Vocab',
    lessons:     '🧩 SB Signal Lessons',
    cloze:       '🧪 Exam Cloze Sim',
    drills:      '🛠️ 7 Repair Cards',
    write:       '✍️ 25m Exam Brief',
    oral:        '🎙️ Oral & Speaking Studio',
    corrections: '🔧 Corrections Vault'
  };

  function getTodayIsoSafe() {
    return (TELC.kit && TELC.kit.time && TELC.kit.time.todayIso) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }

  function findMatchingStudyScheduleBlock(dayObj, mod) {
    if (!dayObj || !TELC.DaySolver) return null;
    var solved = (TELC.DaySolver.getLastSolved && TELC.DaySolver.getLastSolved(dayObj.id)) || TELC.DaySolver.solve(dayObj);
    var active = (solved && solved.activeBlocks) || [];
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayObj.id]) || {};

    /* 1. Exact active timer block if running for study */
    var tm = TELC.activeTimer || {};
    if (tm.blockId && !doneMap[tm.blockId]) {
      var byTimer = active.filter(function (b) { return b.id === tm.blockId; })[0];
      if (byTimer && (byTimer.pillar === 'study' || /^study_|^bonus_/.test(byTimer.id))) return byTimer;
    }

    /* 2. Match by block targetSub / link sub */
    for (var i = 0; i < active.length; i++) {
      var b = active[i];
      if (doneMap[b.id]) continue;
      if (b.targetTab === mod || b.studySub === mod) return b;
      if (Array.isArray(b.links) && b.links.some(function (lk) { return lk && lk.tab === 'study' && lk.sub === mod; })) {
        return b;
      }
    }

    /* 3. Match by output / repair / input category */
    var isOut = (mod === 'write' || mod === 'oral' || mod === 'mockexams');
    var isInp = (mod === 'vocab' || mod === 'roadmap' || mod === 'vgm');
    for (var j = 0; j < active.length; j++) {
      var blk = active[j];
      if (doneMap[blk.id]) continue;
      if (isInp && /study_vocab|study_inp/.test(blk.id)) return blk;
      if (isOut && /study_out/.test(blk.id)) return blk;
      if (!isInp && !isOut && /study_rep|study_drill|study_teach|^bonus_/.test(blk.id)) return blk;
    }
    return null;
  }

  var _lastPlanFp = '';
  TELC.TeacherPlanSync = {
    notifyResourceOrGradeShift: function (reason) {
      var st = TELC.state || {};
      var dId = st.selectedDayId || getTodayIsoSafe();
      var digCnt = Object.keys(st.driveDigestMap || {}).length;
      var actCorrs = (st.correctionsLog || []).filter(function (c) { return c && !c.mastered; }).length;
      var lg = (TELC.StudyTelemetry && TELC.StudyTelemetry.ensureDayLog) ? TELC.StudyTelemetry.ensureDayLog(dId) : { manualDone: {} };
      var doneMods = Object.keys(lg.manualDone || {}).filter(function (k) { return lg.manualDone[k]; }).sort().join(',');
      var fp = [dId, digCnt, actCorrs, doneMods].join('|');
      if (fp === _lastPlanFp) return;
      _lastPlanFp = fp;

      /* Keep deterministic Pace Note immediately fresh (0 API cost) */
      var rec = TELC.computeStudyPriorityModel ? TELC.computeStudyPriorityModel() : null;
      if (rec && rec.nextUp) {
        st.studyPaceNote = {
          ts: Date.now(),
          dayId: dId,
          note: 'Auto-synced (' + (reason || 'live progress') + '): Next highest-ROI focus is ' + rec.nextUp.label + ' — ' + rec.nextUp.why,
          recMod: rec.nextUp.sub
        };
      }
    }
  };

  /* Complete Session + Schedule Block + Teacher Syllabus Unit automatically on Grading (Q4A) */
  TELC.completeStudySessionAuto = function (mod, scorePct, optMeta) {
    if (!TELC.state || !mod) return;
    var st = TELC.state;
    var dObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: st.selectedDayId || getTodayIsoSafe() };
    var dId = dObj.id;

    /* 1. Mark ✓ Completed Session in StudyTelemetry & clear Partial */
    if (TELC.StudyTelemetry && TELC.StudyTelemetry.ensureDayLog) {
      var lg = TELC.StudyTelemetry.ensureDayLog(dId);
      lg.manualDone = lg.manualDone || {};
      lg.partial = lg.partial || {};
      lg.manualDone[mod] = true;
      lg.partial[mod] = false;
      lg.updatedAt = Date.now();
    }

    /* 2. Mark Teacher Syllabus Unit mastered when score >= 75% */
    if (typeof scorePct === 'number' && scorePct >= 75) {
      if (mod === 'teachermode' && st.tmActiveUnitId) {
        st.tmUnitDone = st.tmUnitDone || {};
        st.tmUnitDone[st.tmActiveUnitId] = true;
      } else if (mod === 'lessons' && st.activeSbLesson && !(st.sbAiLesson && st.sbAiLesson.id === st.activeSbLesson)) {
        st.sbLessonDone = st.sbLessonDone || {};
        st.sbLessonDone[st.activeSbLesson] = true;
      }
    }

    /* 3. Check off matching Daily Command schedule block (if linked or active) */
    var matchedBlk = findMatchingStudyScheduleBlock(dObj, mod);
    var checkedBlockTitle = '';
    if (matchedBlk) {
      st.dayBlocksDone = st.dayBlocksDone || {};
      st.dayBlocksDone[dId] = st.dayBlocksDone[dId] || {};
      if (!st.dayBlocksDone[dId][matchedBlk.id]) {
        st.dayBlocksDone[dId][matchedBlk.id] = true;
        checkedBlockTitle = matchedBlk.title || '';
      }
      /* Stop header timer cleanly if it was tracking this exact block or module */
      var tm = TELC.activeTimer;
      if (tm && tm.mode && (tm.blockId === matchedBlk.id || tm.studyMod === mod)) {
        tm.running = false;
        tm.mode = null;
        tm.blockId = '';
        tm.studyMod = '';
      }
    } else if (TELC.activeTimer && TELC.activeTimer.mode && TELC.activeTimer.studyMod === mod) {
      TELC.activeTimer.running = false;
      TELC.activeTimer.mode = null;
      TELC.activeTimer.studyMod = '';
    }

    if (TELC.RolloverEngine && typeof TELC.RolloverEngine.clearResolvedModule === 'function') {
      TELC.RolloverEngine.clearResolvedModule(mod);
    }
    TELC.TeacherPlanSync.notifyResourceOrGradeShift('graded ' + (STUDY_MOD_LABELS[mod] || mod));
    TELC.saveState(true);
    if (checkedBlockTitle && !(optMeta && optMeta.silentToast)) {
      TELC.showToast('✓ Session & Schedule Block Completed!', (STUDY_MOD_LABELS[mod] || mod) + ' marked complete (' + checkedBlockTitle + ' ✓).', false);
    }
  };

  /* Compute "Train Now" (Active Scheduled / Locked Teacher Task) + "Next Highest-ROI Priority" */
  TELC.computeStudyPriorityModel = function () {
    var st = TELC.state || {};
    var dObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: st.selectedDayId || getTodayIsoSafe() };
    var lg = (TELC.StudyTelemetry && TELC.StudyTelemetry.ensureDayLog) ? TELC.StudyTelemetry.ensureDayLog(dObj.id) : { manualDone: {}, partial: {}, minByMod: {} };
    var doneMods = lg.manualDone || {};
    var partMods = lg.partial || {};

    /* 1. Determine TRAIN NOW */
    var trainNow = null;
    if (TELC.DaySolver && dObj) {
      var solved = (TELC.DaySolver.getLastSolved && TELC.DaySolver.getLastSolved(dObj.id)) || TELC.DaySolver.solve(dObj);
      var doneBlocks = (st.dayBlocksDone && st.dayBlocksDone[dObj.id]) || {};
      var studyBlocks = ((solved && solved.activeBlocks) || []).filter(function (b) {
        if (doneBlocks[b.id]) return false;
        if (b.pillar === 'study' || /^study_|^bonus_/.test(b.id)) return true;
        return Array.isArray(b.links) && b.links.some(function (lk) { return lk && lk.tab === 'study'; });
      });
      var curBlk = studyBlocks.filter(function (b) { return b.isNow; })[0] || studyBlocks[0] || null;
      if (curBlk) {
        var lk = (curBlk.links || []).filter(function (x) { return x && x.tab === 'study'; })[0];
        var sub = (lk && lk.sub) || curBlk.targetTab || (/vocab|inp/.test(curBlk.id) ? 'vocab' : (/out1/.test(curBlk.id) ? 'write' : (/out2/.test(curBlk.id) ? 'oral' : 'teachermode')));
        trainNow = {
          sub: sub,
          uid: (lk && lk.uid) || curBlk.targetUnitId || '',
          blockId: curBlk.id,
          dur: Number(curBlk.dur) || 30,
          timeBadge: (curBlk.startHm || '') + (curBlk.isNow ? ' • NOW' : ''),
          label: curBlk.title || STUDY_MOD_LABELS[sub] || 'Study Block',
          why: curBlk.sub || ('Scheduled ' + (curBlk.dur || 30) + 'm block on Daily Command')
        };
      }
    }

    /* Check if AI Teacher has an active locked homework assignment not yet completed today */
    var metaMap = st.studySourceMeta || {};
    var lockedMods = Object.keys(metaMap).filter(function (m) {
      return metaMap[m] && metaMap[m].isTeacherActive && !metaMap[m].override && metaMap[m].gradedPct == null && !doneMods[m];
    });
    if (!trainNow && lockedMods.length) {
      var lm = lockedMods[0];
      trainNow = {
        sub: lm, uid: '', blockId: '', dur: 25, timeBadge: '👩‍🏫 Assigned',
        label: STUDY_MOD_LABELS[lm] || lm,
        why: metaMap[lm].src || 'Active locked AI Teacher homework assignment'
      };
    }

    /* 2. Determine NEXT HIGHEST-ROI PRIORITY (Vault Weaknesses + Anki Due + Drive Digests + Partial + Output Balance) */
    var wk = TELC.v19AnalyzeWeaknesses ? TELC.v19AnalyzeWeaknesses() : { totalActive: 0, ranked: [], revMaps: [] };
    var vocPlan = (TELC.VocabStudio && TELC.VocabStudio.buildTodayAiQueue) ? TELC.VocabStudio.buildTodayAiQueue() : { dueCount: 0, cards: [], budgetMin: 15 };
    var coreLessons = (TELC._coreRef && TELC._coreRef.lessons) || [];
    var sbDone = coreLessons.filter(function (l) { return (st.sbLessonDone || {})[l.id]; }).length;
    var digCount = Object.keys(st.driveDigestMap || {}).length;
    var met = (TELC.StudyTelemetry && TELC.StudyTelemetry.getMetrics) ? TELC.StudyTelemetry.getMetrics(dObj.id) : { outMin: 0, drillsToday: 0 };

    var candidates = [];
    /* Resume any Partial (Out of Time) module first if different from Train Now */
    Object.keys(partMods).forEach(function (pm) {
      if (partMods[pm] && !doneMods[pm]) {
        candidates.push({
          sub: pm, dur: 20, score: 96,
          label: (STUDY_MOD_LABELS[pm] || pm) + ' (Resume Partial)',
          why: 'Marked Partial (Out of Time) earlier today — finish & grade to lock in retention.'
        });
      }
    });

    if ((vocPlan.dueCount || 0) >= 3 && !doneMods.vocab) {
      candidates.push({
        sub: 'vocab', dur: vocPlan.budgetMin || 15, score: 88 + Math.min(8, vocPlan.dueCount),
        label: '🎨 Visual Anki Vocab (' + vocPlan.dueCount + ' Due)',
        why: 'Spaced-repetition due cards + today\'s Words in Orbit.'
      });
    }

    if (wk.ranked && wk.ranked.length) {
      var topW = wk.ranked[0];
      var tSub = (topW.target && topW.target.sub) || 'grammar';
      if (!doneMods[tSub]) {
        candidates.push({
          sub: tSub, dur: (topW.target && topW.target.mins) || 25, score: 92,
          label: STUDY_MOD_LABELS[tSub] || topW.target.subName,
          why: 'Top Vault weakness: ' + topW.cat + ' (' + topW.count + ' active slips' + (digCount ? ' • ' + digCount + ' Drive resources linked' : '') + ').'
        });
      }
    }

    if (sbDone < coreLessons.length && !doneMods.lessons) {
      candidates.push({
        sub: 'lessons', dur: 20, score: 82,
        label: '🧩 SB Signal Lessons (' + sbDone + '/' + coreLessons.length + ')',
        why: 'High-yield Sprachbausteine connector & case signals.'
      });
    }

    if (met.outMin === 0 && (!doneMods.write || !doneMods.oral)) {
      var outSub = !doneMods.write ? 'write' : 'oral';
      candidates.push({
        sub: outSub, dur: 25, score: 85,
        label: STUDY_MOD_LABELS[outSub],
        why: '60% Output Rule: lock in active telc writing/speaking points today.'
      });
    }

    if (wk.revMaps && wk.revMaps.length && !doneMods.vgm) {
      candidates.push({
        sub: 'vgm', dur: 20, score: 78,
        label: '📘 Visual Maps Re-Drill (' + wk.revMaps.length + ' Flagged)',
        why: 'Reinforce flagged Visual Grammar Maps from recent drills.'
      });
    }

    candidates.push({
      sub: 'cloze', dur: 20, score: 70,
      label: '🧪 Interactive Exam Cloze Sim',
      why: '6-gap timed telc Sprachbausteine email simulation.'
    });

    candidates.sort(function (a, b) { return b.score - a.score; });

    if (!trainNow) {
      var firstPick = candidates[0];
      trainNow = {
        sub: firstPick.sub, uid: '', blockId: '', dur: firstPick.dur || 25,
        timeBadge: '🎯 Top ROI', label: firstPick.label, why: firstPick.why
      };
    }

    var nextUp = candidates.filter(function (c) { return c.sub !== trainNow.sub; })[0] || candidates[0];
    return { trainNow: trainNow, nextUp: nextUp, doneCount: Object.keys(doneMods).filter(function (k) { return doneMods[k]; }).length, driveIndexedCount: digCount };
  };

  var _prioCollapsedPhone = false;
  TELC.renderStudyPriorityStrip = function () {
    var model = TELC.computeStudyPriorityModel();
    var tn = model.trainNow, nx = model.nextUp;
    var curSub = (TELC.state && TELC.state.studySubTab) || 'teachermode';
    var isPh = TELC.isPhone ? TELC.isPhone() : false;

    if (isPh && _prioCollapsedPhone) {
      return '<div class="sf-prio-strip flex items-center justify-between gap-2 text-xs !py-2 !px-3 mb-2.5">' +
        '<div class="truncate font-extrabold text-amber-300">🎯 Now: <span class="text-white">' + esc(tn.label) + '</span></div>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          (curSub !== tn.sub ? '<button type="button" data-act="v2431-prio-go" data-sub="' + esc(tn.sub) + '" data-bid="' + esc(tn.blockId || '') + '" data-dur="' + (tn.dur || 25) + '" data-lbl="' + esc(tn.label) + '" class="ba !py-1 !px-2 !text-[11px]">▶ Go</button>' : '') +
          '<button type="button" data-act="v2431-prio-tog" class="bg !bg-slate-800 !text-slate-200 !border-slate-700 !py-1 !px-2 !text-[11px]">▾</button>' +
        '</div>' +
      '</div>';
    }

    var isTrainingNowHere = (curSub === tn.sub);
    return '<div class="sf-prio-strip space-y-2 text-xs mb-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-amber-400 text-slate-950">🎯 TRAIN NOW &amp; NEXT PRIORITY</span>' +
          '<span class="text-[11px] text-slate-300 font-semibold">✓ ' + model.doneCount + ' Completed Today' + (model.driveIndexedCount ? (' &bull; 📂 ' + model.driveIndexedCount + ' Drive Resources Active') : '') + ' &bull; Auto-Completes on Grade</span>' +
        '</div>' +
        (isPh ? '<button type="button" data-act="v2431-prio-tog" class="bg !bg-slate-800 !text-slate-200 !border-slate-700 !py-0.5 !px-2 !text-[10px]">▲ Slim</button>' : '') +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
        '<div class="sf-prio-slot ' + (isTrainingNowHere ? 'is-now-active' : '') + '">' +
          '<div class="min-w-0 flex-1">' +
            '<div class="text-[10px] font-extrabold uppercase text-emerald-300">▶ Train Now (' + esc(tn.timeBadge || (tn.dur + 'm')) + ')</div>' +
            '<div class="text-xs font-extrabold text-white truncate">' + esc(tn.label) + '</div>' +
            '<div class="text-[11px] text-slate-300 truncate">' + esc(tn.why) + '</div>' +
          '</div>' +
          (isTrainingNowHere
            ? '<span class="tg bg-emerald-500 text-slate-950 shrink-0">● Active Here</span>'
            : '<button type="button" data-act="v2431-prio-go" data-sub="' + esc(tn.sub) + '" data-uid="' + esc(tn.uid || '') + '" data-bid="' + esc(tn.blockId || '') + '" data-dur="' + (tn.dur || 25) + '" data-lbl="' + esc(tn.label) + '" class="ba !py-1.5 !px-3 !text-[11px] shrink-0">▶ Train Now</button>') +
        '</div>' +
        '<div class="sf-prio-slot">' +
          '<div class="min-w-0 flex-1">' +
            '<div class="text-[10px] font-extrabold uppercase text-amber-300">⚡ Next Highest-ROI Priority (' + (nx.dur || 20) + 'm)</div>' +
            '<div class="text-xs font-extrabold text-white truncate">' + esc(nx.label) + '</div>' +
            '<div class="text-[11px] text-slate-300 truncate">' + esc(nx.why) + '</div>' +
          '</div>' +
          '<button type="button" data-act="v2431-prio-go" data-sub="' + esc(nx.sub) + '" data-dur="' + (nx.dur || 20) + '" data-lbl="' + esc(nx.label) + '" class="bp !py-1.5 !px-3 !text-[11px] shrink-0">⚡ Jump Next &rarr;</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  };

  /* -------------------------------------------------------------------
     D. Sticky Top Header Auto-Timer & Non-Blocking 3-Choice Time-Up Modal
        (Workstream 5: Q5A & Q6A)
     ------------------------------------------------------------------- */
  var _timeUpContext = null;

  function fmtSecClock(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  TELC.syncGlobalHeaderTimerDom = function () {
    var host = document.getElementById('sf-global-hdr-timer');
    if (!host) return;
    var t = TELC.activeTimer || {};
    if (!t.mode) {
      if (!host.classList.contains('hidden')) {
        host.classList.add('hidden');
        host.innerHTML = '';
      }
      return;
    }
    host.classList.remove('hidden');
    var pct = t.totalSec > 0 ? Math.min(100, Math.round(((t.totalSec - t.remainingSec) / t.totalSec) * 100)) : 0;

    var ro = document.getElementById('sf-hdr-timer-ro');
    var bar = document.getElementById('sf-hdr-timer-bar');
    var lbl = document.getElementById('sf-hdr-timer-lbl');
    var tog = document.getElementById('sf-hdr-timer-tog');
    if (ro && bar && lbl && tog) {
      ro.textContent = fmtSecClock(t.remainingSec);
      bar.style.width = pct + '%';
      lbl.textContent = t.label || 'Focus Task';
      tog.textContent = t.running ? '⏸' : '▶';
      return;
    }

    host.innerHTML =
      '<div class="max-w-7xl mx-auto px-3 sm:px-6 pb-2">' +
        '<div class="rounded-xl bg-slate-950/95 border border-indigo-400/45 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs shadow-md">' +
          '<div class="min-w-0 flex-1">' +
            '<div class="flex items-center gap-1.5">' +
              '<span class="w-2 h-2 rounded-full ' + (t.running ? 'bg-emerald-400 pulse-dot' : 'bg-amber-400') + '"></span>' +
              '<span class="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300 shrink-0">Active Timer</span>' +
              '<strong id="sf-hdr-timer-lbl" class="text-white truncate">' + esc(t.label || 'Focus Task') + '</strong>' +
            '</div>' +
            '<div class="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-1"><div id="sf-hdr-timer-bar" class="h-full bg-gradient-to-r from-indigo-400 to-emerald-400" style="width:' + pct + '%"></div></div>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
            '<span id="sf-hdr-timer-ro" class="font-mono text-sm sm:text-base font-black text-amber-300 px-1">' + fmtSecClock(t.remainingSec) + '</span>' +
            '<button id="sf-hdr-timer-tog" type="button" data-act="timer-toggle" class="bg !bg-slate-800 !text-white !border-slate-700 !py-1 !px-2 !text-[11px]" title="Pause / Resume Timer">' + (t.running ? '⏸' : '▶') + '</button>' +
            '<button type="button" data-act="timer-add5" class="bg !bg-slate-800 !text-indigo-200 !border-slate-700 !py-1 !px-2 !text-[11px]" title="Add 5 Minutes">+5m</button>' +
            '<button type="button" data-act="v2431-timer-finish-early" class="bp !bg-emerald-600 !py-1 !px-2 !text-[11px]" title="Mark Task Completed Now">✓ Done</button>' +
            '<button type="button" data-act="timer-stop" class="bg !bg-slate-800 !text-rose-300 !border-slate-700 !py-1 !px-2 !text-[11px]" title="Stop Timer">✕</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  };

  TELC.autoStartTaskTimer = function (opts) {
    opts = opts || {};
    var t = TELC.activeTimer;
    if (!t) return;
    var bid = opts.blockId || '';
    var mod = opts.studyMod || '';
    var tab = opts.pillarTab || (TELC.state && TELC.state.activeTab) || 'command';
    var lbl = String(opts.label || (mod && STUDY_MOD_LABELS[mod]) || 'Focus Session').trim();
    var durMin = Math.max(5, Math.min(180, Number(opts.durMin) || 25));

    /* Do not clobber or restart if timer is ALREADY running for this exact block or study module! */
    if (t.mode && t.running) {
      if ((bid && t.blockId === bid) || (!bid && mod && t.studyMod === mod) || (t.label === lbl)) {
        TELC.syncGlobalHeaderTimerDom();
        return;
      }
    }

    t.mode = 'run';
    t.label = lbl;
    t.blockId = bid;
    t.studyMod = mod;
    t.pillarTab = tab;
    t.dayId = (TELC.state && TELC.state.selectedDayId) || getTodayIsoSafe();
    t.startedAtMs = Date.now();
    t.totalSec = Math.round(durMin * 60);
    t.running = true;
    t.remainingSec = t.totalSec;
    TELC.syncGlobalHeaderTimerDom();
  };

  function ensureTimeUpModalEl() {
    var el = document.getElementById('sf-timeup-modal');
    if (el) return el;
    if (!document.body) return null;
    el = document.createElement('div');
    el.id = 'sf-timeup-modal';
    el.className = 'hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-3 flex items-center justify-center no-print';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    document.body.appendChild(el);
    return el;
  }

  function closeTimeUpModal() {
    var el = document.getElementById('sf-timeup-modal');
    if (el) {
      el.classList.add('hidden');
      el.innerHTML = '';
    }
    _timeUpContext = null;
  }

  TELC.openTimeUpPromptModal = function (snap) {
    _timeUpContext = snap || {};
    if (TELC.state && TELC.state.chimeEnabled && typeof TELC.playGentleChime === 'function') {
      TELC.playGentleChime();
    }
    if (typeof TELC.notifySystem === 'function') {
      TELC.notifySystem('⏰ Focus Timer Complete: ' + (_timeUpContext.label || 'Task'), 'Continue +10m, mark Completed, or save as Partial.', { tag: 'standfest-timer-done', renotify: true });
    }
    var host = ensureTimeUpModalEl();
    if (!host) return;
    var durMin = Math.max(1, Math.round((Number(_timeUpContext.totalSec) || 1500) / 60));
    host.classList.remove('hidden');
    host.innerHTML =
      '<div class="bg-white border-2 border-indigo-500 rounded-2xl shadow-2xl max-w-md w-full p-4 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">⏰ FOCUS TIMER COMPLETE (' + durMin + 'm)</span>' +
          '<button type="button" data-act="v2431-tu-dismiss" class="bg !py-0.5 !px-2">&times;</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-slate-900">Time&rsquo;s Up: ' + esc(_timeUpContext.label || 'Active Task') + '</h3>' +
          '<p class="text-slate-600 mt-1 leading-relaxed">Would you like to continue and finish this task, mark it completed now, or stop here and log a partial session?</p>' +
        '</div>' +
        '<div class="space-y-2 pt-1">' +
          '<div class="flex gap-1.5">' +
            '<button type="button" data-act="v2431-tu-continue" data-add="10" class="bp flex-1 !py-2.5 flex items-center justify-between"><span>▶ Continue &amp; Finish Task</span><span class="tg bg-white/20 text-white">+10m</span></button>' +
            '<button type="button" data-act="v2431-tu-continue" data-add="5" class="bg !py-2.5 !px-2.5 font-extrabold" title="Continue +5m">+5m</button>' +
            '<button type="button" data-act="v2431-tu-continue" data-add="15" class="bg !py-2.5 !px-2.5 font-extrabold" title="Continue +15m">+15m</button>' +
          '</div>' +
          '<button type="button" data-act="v2431-tu-complete" class="bp !bg-emerald-600 w-full !py-2.5 flex items-center justify-between">' +
            '<span>✓ Finished — Mark Completed Session</span>' +
            '<span class="tg bg-white/20 text-white">Updates Schedule &amp; AI ✓</span>' +
          '</button>' +
          '<button type="button" data-act="v2431-tu-partial" class="bg !bg-amber-50 !border-amber-400 !text-amber-950 w-full !py-2.5 flex items-center justify-between font-extrabold">' +
            '<span>⏳ Stop Now — Mark Partial (Out of Time)</span>' +
            '<span class="tg bg-amber-200 text-amber-950">Queues in Next Up</span>' +
          '</button>' +
        '</div>' +
      '</div>';
  };

  function applyTimerCompletionDecision(isComplete) {
    var ctx = _timeUpContext || {};
    var st = TELC.state || {};
    var dId = ctx.dayId || st.selectedDayId || getTodayIsoSafe();
    var mod = ctx.studyMod || (st.activeTab === 'study' ? st.studySubTab : '');
    var bid = ctx.blockId || '';
    var elapsedMin = Math.max(1, Math.round((Number(ctx.totalSec) || 900) / 60));

    if (isComplete) {
      if (mod) {
        TELC.completeStudySessionAuto(mod, null, { silentToast: true });
      }
      if (bid) {
        st.dayBlocksDone = st.dayBlocksDone || {};
        st.dayBlocksDone[dId] = st.dayBlocksDone[dId] || {};
        st.dayBlocksDone[dId][bid] = true;
      }
      if (ctx.pillarTab === 'exercise' || /^ex/.test(bid)) {
        st.dayHabits = st.dayHabits || {};
        st.dayHabits[dId] = st.dayHabits[dId] || {};
        st.dayHabits[dId].fitness = true;
      } else if (ctx.pillarTab === 'faith' || /^faith/.test(bid)) {
        st.dayHabits = st.dayHabits || {};
        st.dayHabits[dId] = st.dayHabits[dId] || {};
        st.dayHabits[dId].faith = true;
      }
      TELC.TeacherPlanSync.notifyResourceOrGradeShift('completed ' + (ctx.label || 'session'));
      TELC.saveState(true);
      closeTimeUpModal();
      TELC.syncGlobalHeaderTimerDom();
      TELC.renderMain();
      TELC.showToast('✓ Marked Completed!', (ctx.label || 'Session') + ' checked off & AI Teacher priorities updated.', false);
    } else {
      /* Partial (Out of Time) cascade */
      if (mod && TELC.StudyTelemetry && TELC.StudyTelemetry.ensureDayLog) {
        var lg = TELC.StudyTelemetry.ensureDayLog(dId);
        lg.partial = lg.partial || {};
        lg.manualDone = lg.manualDone || {};
        if (!lg.manualDone[mod]) lg.partial[mod] = true;
        lg.minByMod = lg.minByMod || {};
        lg.minByMod[mod] = Math.max(Number(lg.minByMod[mod]) || 0, elapsedMin);
        lg.updatedAt = Date.now();
      }
      TELC.TeacherPlanSync.notifyResourceOrGradeShift('partial ' + (ctx.label || mod || 'session'));
      TELC.saveState(true);
      closeTimeUpModal();
      TELC.syncGlobalHeaderTimerDom();
      TELC.renderMain();
      TELC.showToast('⏳ Logged as Partial (Out of Time)', 'Logged ' + elapsedMin + 'm on ' + (ctx.label || 'task') + ' & queued remaining work in AI Teacher Next Priority.', false);
    }
  }

  TELC.registerActions({
    'v2431-prio-tog': function () {
      _prioCollapsedPhone = !_prioCollapsedPhone;
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
    },
    'v2431-prio-go': function (el) {
      var sub = el.getAttribute('data-sub') || 'teachermode';
      var uid = el.getAttribute('data-uid') || '';
      var bid = el.getAttribute('data-bid') || '';
      var dur = Number(el.getAttribute('data-dur')) || 25;
      var lbl = el.getAttribute('data-lbl') || STUDY_MOD_LABELS[sub] || 'Study Focus';
      TELC.state.activeTab = 'study';
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.studySubTab = sub;
      if (sub === 'teachermode' && uid) {
        TELC.state.tmActiveUnitId = uid;
        TELC.state.tmActiveView = 'lesson';
      }
      TELC.autoStartTaskTimer({ blockId: bid, studyMod: sub, pillarTab: 'study', durMin: dur, label: lbl });
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'v2431-timer-finish-early': function () {
      var t = TELC.activeTimer || {};
      if (!t.mode) return;
      _timeUpContext = {
        label: t.label, blockId: t.blockId, studyMod: t.studyMod,
        pillarTab: t.pillarTab, dayId: t.dayId,
        totalSec: Math.max(60, (Number(t.totalSec) || 600) - (Number(t.remainingSec) || 0))
      };
      t.running = false;
      t.mode = null;
      applyTimerCompletionDecision(true);
    },
    'v2431-tu-continue': function (el) {
      var addMin = Number(el && el.getAttribute('data-add')) || 10;
      var ctx = _timeUpContext || {};
      var t = TELC.activeTimer;
      if (t) {
        t.mode = 'run';
        t.label = ctx.label || t.label || 'Focus Task';
        t.blockId = ctx.blockId || '';
        t.studyMod = ctx.studyMod || '';
        t.pillarTab = ctx.pillarTab || '';
        t.dayId = ctx.dayId || getTodayIsoSafe();
        t.totalSec = (Number(ctx.totalSec) || 0) + addMin * 60;
        t.running = true;
        t.remainingSec = addMin * 60;
      }
      closeTimeUpModal();
      TELC.syncGlobalHeaderTimerDom();
      TELC.renderMain();
    },
    'v2431-tu-complete': function () {
      applyTimerCompletionDecision(true);
    },
    'v2431-tu-partial': function () {
      var snap = Object.assign({}, _timeUpContext || {});
      applyTimerCompletionDecision(false);
      if (TELC.RolloverEngine && typeof TELC.RolloverEngine.promptAutoPartialRollover === 'function') {
        TELC.RolloverEngine.promptAutoPartialRollover(snap);
      }
    },
    'v2431-tu-dismiss': function () {
      closeTimeUpModal();
      TELC.syncGlobalHeaderTimerDom();
      TELC.renderMain();
    }
  });
})();
