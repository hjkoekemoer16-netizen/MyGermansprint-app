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
    (function initStudioTTS() {
      var LS_CFG = 'telc_studio_tts_cfg_v1', st = { ctx:null, node:null, rate:1, busyKey:'', playKey:'', queue:[] };
      try { var sv = window.localStorage && JSON.parse(window.localStorage.getItem(LS_CFG) || '{}'); if (sv.rate === 0.85) st.rate = 0.85; } catch (e) {}
      function idbTts(mode, fn) {
        if (!window.indexedDB) { fn(null); return; }
        var rq = window.indexedDB.open('telc_studio_tts_v1', 1);
        rq.onupgradeneeded = function (e) { var db = e.target.result; if (!db.objectStoreNames.contains('clips')) db.createObjectStore('clips'); };
        rq.onsuccess = function (e) { try { fn(e.target.result.transaction('clips', mode).objectStore('clips')); } catch (err) { fn(null); } };
        rq.onerror = function () { fn(null); };
      }
      function cleanDe(raw) {
        return stripTags(String(raw || '')).replace(/\[[^\]]*\]/g, '').replace(/❌[^→\n]+→/g, '').replace(/✅/g, '')
          .replace(/\s*\((?:ENG|EN|e\.g\.|Nom|Akk|Dat|Gen|Pl|Wo\?|Wohin\?)[^)]*\)/gi, '').replace(/___+/g, ' ').replace(/\s+/g, ' ').trim();
      }
      function clipKey(txt, voice) {
        var s = (voice || 'Kore') + '::' + txt.toLowerCase(), h = 2166136261;
        for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
        return (voice || 'Kore') + '_' + (h >>> 0).toString(36) + '_' + txt.length;
      }
      function pcm2wav(b64, mime) {
        var bin = atob(String(b64 || '').replace(/\s+/g, '')), len = bin.length, pcm = new Uint8Array(len);
        for (var i = 0; i < len; i++) pcm[i] = bin.charCodeAt(i);
        if (/wav|mpeg|mp3|ogg/i.test(mime || '')) return pcm.buffer;
        var m = /rate=(\d+)/i.exec(mime || ''), sr = m ? Number(m[1]) : 24000, wav = new ArrayBuffer(44 + len), v = new DataView(wav);
        var wr = function (o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); };
        wr(0, 'RIFF'); v.setUint32(4, 36 + len, true); wr(8, 'WAVE'); wr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); wr(36, 'data'); v.setUint32(40, len, true);
        new Uint8Array(wav, 44).set(pcm); return wav;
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
        if (clearQ !== false) st.queue = [];
        if (st.node) { try { st.node.onended = null; st.node.stop(); } catch (e) {} st.node = null; }
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
        st.playKey = ''; st.busyKey = ''; syncBtns();
      }
      function fallbackWebSpeech(txt, k, onEnd) {
        if (!('speechSynthesis' in window)) { if (onEnd) onEnd(); return; }
        var u = new SpeechSynthesisUtterance(txt); u.lang = 'de-DE'; u.rate = 0.94 * st.rate;
        var vs = (window.speechSynthesis.getVoices() || []).filter(function (v) { return /^de/i.test(v.lang || ''); });
        if (vs[0]) u.voice = vs[0];
        st.playKey = k; syncBtns();
        u.onend = u.onerror = function () { st.playKey = ''; syncBtns(); if (onEnd) onEnd(); };
        window.speechSynthesis.speak(u);
      }
      function playWavBuf(rawBuf, k, onEnd) {
        var Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) { if (onEnd) onEnd(); return; }
        if (!st.ctx) st.ctx = new Ctx(); if (st.ctx.state === 'suspended') st.ctx.resume();
        st.ctx.decodeAudioData(rawBuf.slice(0), function (ab) {
          stopAll(false);
          var nd = st.ctx.createBufferSource(); nd.buffer = ab; nd.playbackRate.value = st.rate; nd.connect(st.ctx.destination);
          st.node = nd; st.playKey = k; syncBtns();
          nd.onended = function () { st.node = null; st.playKey = ''; syncBtns(); if (onEnd) onEnd(); };
          nd.start(0);
        }, function () { st.playKey = ''; syncBtns(); if (onEnd) onEnd(); });
      }
      function speakOne(rawText, voice, onDone) {
        var txt = cleanDe(rawText); if (!txt) { if (onDone) onDone(); return; }
        var v = voice || (txt.length % 2 === 0 ? 'Kore' : 'Charon'), k = clipKey(txt, v);
        if (st.playKey === k || st.busyKey === k) { stopAll(true); return; }
        stopAll(false);
        idbTts('readonly', function (store) {
          var finishFetch = function () {
            if (!(TELC.hasPersonalKey && TELC.hasPersonalKey()) || typeof TELC.callGeminiTTS !== 'function') {
              fallbackWebSpeech(txt, k, onDone); return;
            }
            st.busyKey = k; syncBtns();
            var body = { contents:[{ parts:[{ text:'Sprich diesen deutschen Satz klar, natürlich und akzentfrei auf Hochdeutsch vor:\n' + txt }] }],
              generationConfig:{ responseModalities:['AUDIO'], speechConfig:{ voiceConfig:{ prebuiltVoiceConfig:{ voiceName:v } } } } };
            TELC.callGeminiTTS(body, function (d, err) {
              st.busyKey = '';
              var inl = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].inlineData;
              if (err || !inl || !inl.data) { fallbackWebSpeech(txt, k, onDone); return; }
              var wav = pcm2wav(inl.data, inl.mimeType || '');
              idbTts('readwrite', function (ws) { if (ws) ws.put({ buf:wav, ts:Date.now() }, k); });
              playWavBuf(wav, k, onDone);
            });
          };
          if (!store) { finishFetch(); return; }
          var g = store.get(k);
          g.onsuccess = function () { if (g.result && g.result.buf) playWavBuf(g.result.buf, k, onDone); else finishFetch(); };
          g.onerror = finishFetch;
        });
      }
      TELC.StudioTTS = {
        speak: function (txt, voice) { st.queue = []; speakOne(txt, voice); },
        playQueue: function (arr, voice) {
          stopAll(true); st.queue = (arr || []).map(cleanDe).filter(Boolean);
          var next = function () { if (!st.queue.length) return; var cur = st.queue.shift(); speakOne(cur, voice, function () { if (st.queue.length) setTimeout(next, 320); }); };
          next();
        },
        stop: function () { stopAll(true); },
        getRate: function () { return st.rate; },
        toggleRate: function () {
          st.rate = st.rate === 1 ? 0.85 : 1;
          if (st.node) st.node.playbackRate.value = st.rate;
          try { if (window.localStorage) window.localStorage.setItem(LS_CFG, JSON.stringify({ rate:st.rate })); } catch (e) {}
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        }
      };
      TELC.ttsBtn = function (rawDe, label, extraCls, voice) {
        var clean = cleanDe(rawDe); if (!clean) return '';
        var v = voice || 'Kore', lbl = label || '', ico = TELC.icon ? TELC.icon('volume') : '🔊';
        return '<button type="button" data-act="studio-tts" data-txt="' + esc(clean) + '" data-v="' + esc(v) + '" data-lbl="' + esc(lbl) + '" class="bg !py-0.5 !px-2 !text-[11px] ' + (extraCls || '') + '" title="Play Gemini Studio AI Voice (Cached Offline)">' + ico + (lbl ? '<span>' + esc(lbl) + '</span>' : '') + '</button>';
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

    TELC.metrics.bootMs = +(performance.now() - bootT0).toFixed(2);
  })();
