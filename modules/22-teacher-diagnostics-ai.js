/* =====================================================================
   MODULE 22: TEACHER MODE — 3-PART DIAGNOSTIC, AUTO-SKIP & VAULT CLINIC
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc, DE = TELC.DrillEngine;
  TELC.teacherHooks = TELC.teacherHooks || {};

  TELC.registerDefaults({ tmVaultClinic: null, tmVaultDrillAnswers: {} });

  var diagMicRec = null, diagMicOn = false;

  function getCurrData() {
    if (typeof TELC.teacherHooks.getData === 'function') return TELC.teacherHooks.getData();
    return TELC.loadPack('teacher-curriculum', function (r) { return typeof r === 'string' ? JSON.parse(r) : r; }) || { units: [], diagnostic: {} };
  }

  function ensureDiag() {
    if (!TELC.state.tmDiagState || typeof TELC.state.tmDiagState !== 'object') {
      TELC.state.tmDiagState = { ans: {}, writing: '', speaking: '', result: null };
    }
    var d = TELC.state.tmDiagState;
    if (!d.ans) d.ans = {};
    return d;
  }

  function stopDiagMic() {
    diagMicOn = false;
    try { if (diagMicRec) { diagMicRec.stop(); diagMicRec = null; } } catch (e) { diagMicRec = null; }
  }

  /* Heuristic Offline Writing & Speaking Checker (Fallback when no AI key is connected) */
  function offlineEvalProd(wTxt, sTxt) {
    var corrs = [], weakCats = {};
    var combined = (wTxt + '\n' + sTxt).trim();
    if (wTxt && /\b(du|dir|dich|dein|deine|deinem|deinen)\b/i.test(wTxt)) {
      weakCats.Articles = true;
      corrs.push({ category: 'Articles', original: 'du/dein im formellen Schreiben', correctedTagged: 'Höfliche {y:Sie/Ihr}-Form nutzen', correctedPlain: 'Sie/Ihr nutzen', quizPrompt: 'Formelle E-Mail an Frau Krüger: Könnten ___ mir Bescheid geben?', quizAnswer: 'Sie', explanation: 'Semi-formal/formal telc emails require strict Sie-register.' });
    }
    var mSub = combined.match(/\b(weil|obwohl|dass|ob|falls)\s+(ich|wir|mein\s+\w+|unser\s+\w+)\s+(habe|bin|ist|hat|kann|muss)\s+([^,.!?]+)/i);
    if (mSub) {
      weakCats['Word Order'] = true;
      corrs.push({ category: 'Word Order', original: mSub[0], correctedTagged: mSub[1] + ' ' + mSub[2] + ' ' + mSub[4].trim() + ' {y:' + mSub[3] + '}', correctedPlain: mSub[1] + ' ' + mSub[2] + ' ' + mSub[4].trim() + ' ' + mSub[3], quizPrompt: mSub[1] + ' ' + mSub[2] + ' ' + mSub[4].trim() + ' ___', quizAnswer: mSub[3], explanation: '"' + mSub[1] + '" kicks the conjugated verb to the end of the clause.' });
    }
    if (/freue mich über Ihre (baldige )?(Antwort|Rückmeldung)/i.test(combined)) {
      weakCats.Prepositions = true;
      corrs.push({ category: 'Prepositions', original: 'freue mich über Ihre Rückmeldung', correctedTagged: 'freue mich {y:auf} {f:Ihre Rückmeldung}', correctedPlain: 'freue mich auf Ihre Rückmeldung', quizPrompt: 'Ich freue mich ___ Ihre baldige Rückmeldung.', quizAnswer: 'auf', explanation: 'Looking ahead to a future reply takes "sich freuen AUF + Akk".' });
    }
    var wWords = wTxt ? wTxt.split(/\s+/).length : 0, sWords = sTxt ? sTxt.split(/\s+/).length : 0;
    var wSc = wWords ? Math.min(95, Math.max(45, Math.round(55 + Math.min(30, wWords * 0.5) - corrs.length * 8))) : 0;
    var sSc = sWords ? Math.min(95, Math.max(45, Math.round(55 + Math.min(30, sWords * 0.7)))) : 0;
    return { wSc: wSc, sSc: sSc, corrs: corrs, weakCats: weakCats };
  }

  /* 1. Render 3-Part Placement & Time-Saver Diagnostic View */
  TELC.teacherHooks.renderDiagnosticView = function (DATA) {
    var diag = (DATA && DATA.diagnostic) || {}, gram = diag.grammar || [], wr = diag.writing || {}, sp = diag.speaking || {};
    var units = (DATA && DATA.units) || [], ds = ensureDiag(), res = ds.result;
    var wWc = (ds.writing || '').trim() ? ds.writing.trim().split(/\s+/).length : 0;
    var sWc = (ds.speaking || '').trim() ? ds.speaking.trim().split(/\s+/).length : 0;
    var skipCnt = Object.keys(TELC.state.tmUnitSkippedByDiag || {}).filter(function (k) { return TELC.state.tmUnitSkippedByDiag[k]; }).length;

    var resBanner = !res ? '' :
      '<div class="cd !border-emerald-400 bg-emerald-50/40 space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-emerald-600 text-white !text-xs">✓ Placement: ' + esc(res.estBand) + '</span>' +
            '<span class="tg bg-indigo-100 text-indigo-900">Grammar: ' + res.gramRight + '/' + res.gramTotal + '</span>' +
            (res.wScore ? '<span class="tg bg-slate-200 text-slate-800">Writing: ' + res.wScore + '%</span>' : '') +
            (res.sScore ? '<span class="tg bg-slate-200 text-slate-800">Speaking: ' + res.sScore + '%</span>' : '') +
            '<span class="tg bg-amber-200 text-amber-950">⚡ Saved ' + res.savedMin + 'm (' + (res.clearedUnits || []).length + ' A1/A2 units auto-skipped)</span>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            (skipCnt ? '<button type="button" data-act="tm-dg-unskip" class="bg !py-1 !px-2.5 !text-[11px]">↺ Restore Skipped (' + skipCnt + ')</button>' : '') +
            '<button type="button" data-act="tm-view" data-v="plan" class="bp !py-1 !px-3">📅 Open My Adapted Plan →</button>' +
          '</div></div>' +
        '<p class="text-xs font-semibold text-slate-800">👩‍🏫 ' + esc(res.teacherNote || '') + '</p>' +
        (res.wUpgradeTagged ? '<div class="sc text-xs flex items-start justify-between gap-2"><div><div class="text-[10px] font-extrabold uppercase text-emerald-800 mb-0.5">✨ Writing Model Upgrade</div>' + TELC.highlightDE(res.wUpgradeTagged) + '</div>' + (TELC.ttsBtn ? TELC.ttsBtn(res.wUpgradeTagged, 'Listen') : '') + '</div>' : '') +
        (res.sUpgradeTagged ? '<div class="sc text-xs flex items-start justify-between gap-2"><div><div class="text-[10px] font-extrabold uppercase text-indigo-800 mb-0.5">🎙️ Speaking Model Upgrade</div>' + TELC.highlightDE(res.sUpgradeTagged) + '</div>' + (TELC.ttsBtn ? TELC.ttsBtn(res.sUpgradeTagged, 'Listen') : '') + '</div>' : '') +
        ((res.focusUnits && res.focusUnits.length) ? '<div class="flex flex-wrap items-center gap-1.5 pt-1"><span class="text-[11px] font-extrabold text-rose-800">🔥 Priority Focus Units:</span>' +
          res.focusUnits.slice(0, 6).map(function (uid) {
            var u = units.filter(function (x) { return x.id === uid; })[0];
            return u ? '<button type="button" data-act="tm-open-unit" data-uid="' + esc(u.id) + '" class="px-2 py-0.5 rounded-lg border border-rose-300 bg-rose-50/70 text-[11px] font-extrabold text-rose-900">Teach ' + u.level + ' #' + u.num + ': ' + esc(u.title) + ' →</button>' : '';
          }).join('') + '</div>' : '') +
      '</div>';

    var gramHtml = gram.map(function (it) {
      var pick = ds.ans[it.id] || '', graded = Boolean(res), isOk = pick === it.ans;
      return '<div class="sc space-y-1.5 ' + (graded ? (isOk ? '!border-emerald-300' : '!border-rose-300') : '') + '">' +
        '<div class="flex justify-between items-center text-[11px]"><span class="font-extrabold text-indigo-900">#' + it.num + ' • ' + it.level + ' (' + esc(it.cat) + ')</span>' +
          (graded ? (isOk ? '<span class="tg bg-emerald-100 text-emerald-900">✓ Clear</span>' : '<button type="button" data-act="tm-open-unit" data-uid="' + esc(it.unitId) + '" class="tg bg-rose-100 text-rose-900">Teach Unit →</button>') : '') + '</div>' +
        '<div class="text-xs font-bold text-slate-900">' + esc(it.q) + '</div>' +
        '<div class="flex flex-wrap gap-1.5">' + (it.opts || []).map(function (o) {
          var on = pick === o[0];
          var cls = !graded ? (on ? 'bp' : 'bg') : (o[0] === it.ans ? 'bp !bg-emerald-600' : on ? 'br' : 'bg opacity-60');
          return '<button type="button" data-act="tm-dg-pick" data-id="' + esc(it.id) + '" data-v="' + esc(o[0]) + '" class="' + cls + ' !py-1 !px-2.5">' + esc(o[0]) + ') ' + esc(o[1]) + '</button>';
        }).join('') + '</div>' +
        (graded && !isOk ? '<div class="text-[11px] text-slate-600">✅ ' + TELC.highlightDE(it.tagged) + ' — ' + esc(it.why) + '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="space-y-3.5">' +
      '<div class="cd space-y-1.5"><div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><h3 class="text-sm sm:text-base font-extrabold text-slate-900">🩺 3-Part German Placement &amp; Time-Saver Diagnostic (~12 Min)</h3>' +
        '<p class="text-xs text-slate-500">Clears A1/A2 units you already command so you save hours, while logging any blind spots straight into your Corrections Vault.</p></div>' +
        '<div class="flex gap-1.5"><button type="button" data-act="tm-dg-reset" class="bg">Reset</button>' +
        '<button type="button" data-act="tm-dg-grade" class="bp">' + (TELC.isBusy('tm-diag-ai') ? '⏳ Assessing...' : '✨ Grade & Auto-Adapt Timeline') + '</button></div></div></div>' +
      resBanner +
      '<div class="cd space-y-2.5"><h4 class="text-sm font-extrabold">Part 1: A1 → B2 Grammar &amp; Syntax Ladder (18 Items)</h4><div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + gramHtml + '</div></div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
        '<div class="cd space-y-2"><div class="flex justify-between items-center"><h4 class="text-sm font-extrabold">' + esc(wr.title || 'Part 2: Writing') + '</h4><span id="tm-dg-wc" class="tg bg-slate-100 text-slate-700">' + wWc + 'w (Target ' + esc(wr.targetWords || '55–85') + ')</span></div>' +
          '<div class="sc text-xs space-y-1"><div class="font-semibold">' + esc(wr.stimulus || '') + '</div><ul class="list-disc pl-4 text-[11px] text-slate-600">' + (wr.leitpunkte || []).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>' +
          TELC.umlautBar() +
          '<textarea id="tm-dg-write" rows="5" placeholder="Sehr geehrte Frau Krüger, ..." class="ta">' + esc(ds.writing || '') + '</textarea></div>' +
        '<div class="cd space-y-2"><div class="flex flex-wrap justify-between items-center gap-1.5"><h4 class="text-sm font-extrabold">' + esc(sp.title || 'Part 3: Speaking') + '</h4>' +
          '<div class="flex gap-1.5"><button type="button" data-act="start-timer" data-dur="1" data-lbl="60s Teacher Spoken Check" class="bg !py-1 !px-2 !text-[11px]">⏱️ 60s Clock</button>' +
          '<button type="button" data-act="tm-dg-mic" class="' + (diagMicOn ? 'br' : 'bd') + ' !py-1 !px-2.5 !text-[11px]">' + (diagMicOn ? '⏹ Stop Mic' : '🎙️ Dictate (de-DE)') + '</button></div></div>' +
          '<div class="sc text-xs space-y-1"><div class="font-semibold">' + esc(sp.prompt || '') + '</div><div class="text-[11px] text-slate-500">Cues: ' + (sp.cues || []).map(esc).join(' • ') + '</div></div>' +
          '<div class="flex justify-between items-center text-[11px] text-slate-500"><span>Speak via microphone or type spoken lines:</span><span id="tm-dg-swc" class="font-bold">' + sWc + ' words</span></div>' +
          '<textarea id="tm-dg-speak" rows="5" placeholder="Ich lerne jeden Tag zu Hause, weil..." class="ta">' + esc(ds.speaking || '') + '</textarea></div>' +
      '</div>' +
      '<div class="flex justify-end"><button type="button" data-act="tm-dg-grade" class="bp !py-2.5 !px-5">' + (TELC.isBusy('tm-diag-ai') ? '⏳ Teacher Grading...' : '✨ Complete Diagnostic & Save Time on My Timeline') + '</button></div></div>';
  };

  /* 2. Render Live Corrections Vault Refocus Clinic */
  TELC.teacherHooks.renderVaultView = function (DATA) {
    var units = (DATA && DATA.units) || [];
    var vStats = typeof TELC.teacherHooks.getVaultStats === 'function' ? TELC.teacherHooks.getVaultStats() : { activeCount: 0, byCat: {}, revMaps: {}, prio: {} };
    var activeCorrs = (TELC.state.correctionsLog || []).filter(function (x) { return x && !x.mastered; })
      .slice().sort(function (a, b) { return (Number(b.repeatCount) || 1) - (Number(a.repeatCount) || 1); });
    var prioUnits = units.filter(function (u) { return vStats.prio[u.id]; })
      .sort(function (a, b) { return (vStats.prio[b.id] || 0) - (vStats.prio[a.id] || 0); });
    var revList = Object.keys(vStats.revMaps || {}).filter(function (k) { return vStats.revMaps[k]; });
    var vc = TELC.state.tmVaultClinic;

    var clinicHtml = '';
    if (vc && typeof vc === 'object') {
      var drHtml = '';
      if (Array.isArray(vc.drills) && vc.drills.length) {
        var cCfg = { unitKey: 'tm_vault_clinic', stateKey: 'tmVaultDrillAnswers', source: 'AI Teacher: Vault Clinic', title: '🔧 5-Item Blind-Spot Repair Drill: ' + (vc.title || 'Targeted Fix'), desc: 'Shaped directly around your recurring Vault mistakes.', items: vc.drills };
        DE.activeConfigs.tm_vault_clinic = cCfg;
        drHtml = DE.renderFillList(cCfg);
      }
      clinicHtml = '<div class="cd !border-indigo-400 bg-indigo-50/40 space-y-2.5">' +
        '<div class="flex justify-between items-center"><span class="tg bg-indigo-600 text-white">👩‍🏫 BESPOKE 2-MINUTE BLIND-SPOT LESSON</span><button type="button" data-act="tm-vault-clr-clinic" class="bg !py-0.5 !px-2 !text-[11px]">Close</button></div>' +
        '<h4 class="text-sm font-extrabold text-slate-900">' + esc(vc.title || 'Targeted Pattern Repair') + '</h4>' +
        '<p class="text-xs leading-relaxed text-slate-700">' + esc(vc.diagnosis || '') + '</p>' +
        (vc.goldenRule ? '<div class="sc !border-amber-300 bg-amber-50/50 text-xs font-bold text-slate-900">💡 Golden Exam Rule: ' + esc(vc.goldenRule) + '</div>' : '') +
        (Array.isArray(vc.examplesTagged) ? '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' + vc.examplesTagged.map(function (ex) { return '<div class="sc text-xs font-semibold flex items-center justify-between gap-1.5"><span>' + TELC.highlightDE(ex) + '</span>' + (TELC.ttsBtn ? TELC.ttsBtn(ex, '', '!py-0 !px-1.5 !text-[10px] shrink-0') : '') + '</div>'; }).join('') + '</div>' : '') +
      '</div>' + drHtml;
    }

    return '<div class="space-y-3.5">' +
      '<div class="cd space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div><h3 class="text-sm sm:text-base font-extrabold text-slate-900">🔧 Live Corrections Vault Refocus Clinic (' + activeCorrs.length + ' Active Items)</h3>' +
          '<p class="text-xs text-slate-500">Your teacher scans recurring mistakes &amp; flagged Visual Maps to reshape your daily lesson queue and build instant repair clinics.</p></div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            (!activeCorrs.length ? '<button type="button" data-act="seed-corrs" class="bg">➕ Sample 3 Mistakes</button>' : '') +
            '<button type="button" data-act="open-corrections" class="bg">🔧 Full Vault →</button>' +
            '<button type="button" data-act="tm-vault-ai-clinic" class="ba">' + (TELC.isBusy('tm-vault-ai') ? '⏳ Teaching...' : '✨ Teach My Vault Blind Spots (AI)') + '</button>' +
          '</div></div>' +
        '<div class="flex flex-wrap gap-1.5 pt-1">' +
          (Object.keys(vStats.byCat).length ? Object.keys(vStats.byCat).map(function (cat) {
            return '<span class="tg bg-rose-100 text-rose-900">' + esc(cat) + ': ' + vStats.byCat[cat] + '× weight</span>';
          }).join('') : '<span class="tg bg-emerald-100 text-emerald-900">✓ Zero active category errors right now!</span>') +
          revList.slice(0, 6).map(function (mc) {
            return '<button type="button" data-act="vgm-open-map" data-code="' + esc(mc) + '" class="tg bg-indigo-100 text-indigo-900">⚑ Map ' + esc(mc) + '</button>';
          }).join('') +
        '</div></div>' +
      clinicHtml +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
        '<div class="cd space-y-2"><h4 class="text-xs font-extrabold uppercase text-slate-500">🎯 Syllabus Units Boosted by Your Vault (' + prioUnits.length + ')</h4>' +
          (prioUnits.length ? prioUnits.slice(0, 8).map(function (u) {
            return '<div class="sc flex items-center justify-between gap-2 text-xs"><div><span class="tg bg-rose-100 text-rose-900 mr-1">' + u.level + ' #' + u.num + '</span><strong>' + esc(u.title) + '</strong><div class="text-[11px] text-slate-500">' + esc(u.cat) + ' • Map ' + esc(u.vgm) + '</div></div>' +
              '<button type="button" data-act="tm-open-unit" data-uid="' + esc(u.id) + '" class="bp !py-1 !px-2.5 shrink-0">Teach →</button></div>';
          }).join('') : '<div class="text-xs text-slate-500 py-4 text-center">No syllabus units flagged yet — grade any drill or mock exam to auto-prioritize!</div>') +
        '</div>' +
        '<div class="cd space-y-2"><h4 class="text-xs font-extrabold uppercase text-slate-500">🔁 Top Recurring Mistakes Being Targeted</h4>' +
          (activeCorrs.length ? activeCorrs.slice(0, 6).map(function (c) {
            return '<div class="sc space-y-1 text-xs"><div class="flex justify-between"><span class="tg bg-violet-100 text-violet-900">' + esc(c.category) + '</span>' + ((c.repeatCount || 1) > 1 ? '<span class="tg bg-rose-100 text-rose-900">' + c.repeatCount + '×</span>' : '') + '</div>' +
              '<div class="flex items-center justify-between gap-1.5"><div><span class="line-through text-rose-700">❌ ' + esc(c.original) + '</span> → <strong>✅ ' + TELC.highlightDE(c.correctedTagged || c.correctedPlain) + '</strong></div>' + (TELC.ttsBtn ? TELC.ttsBtn(c.correctedTagged || c.correctedPlain, '', '!py-0 !px-1.5 !text-[10px] shrink-0') : '') + '</div>' +
              '<div class="text-[11px] text-slate-500">💡 ' + esc(c.explanation) + '</div></div>';
          }).join('') : '<div class="text-xs text-slate-500 py-4 text-center">Your Corrections Vault is clear! Click "✨ Teach My Vault Blind Spots" for a B1 exam-trap clinic anytime.</div>') +
        '</div></div></div>';
  };

  TELC.registerActions({
    'tm-dg-pick': function (el) { ensureDiag().ans[el.getAttribute('data-id')] = el.getAttribute('data-v'); TELC.saveState(); TELC.renderStudyStage(); },
    'tm-dg-reset': function () { stopDiagMic(); TELC.state.tmDiagState = { ans: {}, writing: '', speaking: '', result: null }; TELC.saveState(); TELC.renderStudyStage(); },
    'tm-dg-unskip': function () { TELC.state.tmUnitSkippedByDiag = {}; TELC.saveState(); TELC.showToast('Units Restored', 'All auto-skipped A1/A2 units returned to your active queue.', false); TELC.renderStudyStage(); },
    'tm-dg-mic': function () {
      var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) { TELC.showToast('Mic Dictation Unavailable', 'Type your spoken German directly into the Part 3 box.', false); return; }
      if (diagMicOn) { stopDiagMic(); TELC.renderStudyStage(); return; }
      try {
        var rec = new Rec(); rec.lang = 'de-DE'; rec.continuous = true; rec.interimResults = false;
        diagMicRec = rec; diagMicOn = true;
        rec.onresult = function (ev) {
          var ds = ensureDiag(), chunk = '';
          for (var i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) chunk += ev.results[i][0].transcript + ' ';
          if (chunk.trim()) {
            ds.speaking = ((ds.speaking || '').trim() + ' ' + chunk.trim()).trim();
            TELC.saveState();
            var ta = document.getElementById('tm-dg-speak'), sw = document.getElementById('tm-dg-swc');
            if (ta) ta.value = ds.speaking;
            if (sw) sw.textContent = ds.speaking.split(/\s+/).length + ' words';
          }
        };
        rec.onend = function () { diagMicOn = false; diagMicRec = null; };
        rec.start(); TELC.renderStudyStage();
      } catch (e) { stopDiagMic(); }
    },
    'tm-dg-grade': function () {
      stopDiagMic();
      var DATA = getCurrData(), diag = DATA.diagnostic || {}, gram = diag.grammar || [], units = DATA.units || [], ds = ensureDiag();
      var ansCnt = Object.keys(ds.ans).length, wTxt = (ds.writing || '').trim(), sTxt = (ds.speaking || '').trim();
      if (!ansCnt && !wTxt && !sTxt) { TELC.showToast('Attempt Diagnostic First', 'Answer grammar items or enter a writing/speaking sample.', false); return; }

      var gRight = 0, corrs = [], cleared = [], focus = [], byLvl = { A1:[0,0], A2:[0,0], B1:[0,0], B2:[0,0] };
      gram.forEach(function (it) {
        var u = ds.ans[it.id] || '', ok = u === it.ans;
        byLvl[it.level][1]++;
        if (ok) {
          gRight++; byLvl[it.level][0]++;
          if (it.level === 'A1' || it.level === 'A2') cleared.push(it.unitId);
        } else if (u) {
          focus.push(it.unitId);
          var rightTxt = ((it.opts || []).filter(function (o) { return o[0] === it.ans; })[0] || [it.ans, it.ans])[1];
          var wrongTxt = ((it.opts || []).filter(function (o) { return o[0] === u; })[0] || [u, u])[1];
          corrs.push({ category: it.cat, original: it.q.replace('___', wrongTxt), correctedTagged: it.tagged, correctedPlain: it.q.replace('___', rightTxt), quizPrompt: it.q, quizAnswer: rightTxt, explanation: it.why });
        } else { focus.push(it.unitId); }
      });

      var off = offlineEvalProd(wTxt, sTxt);
      var finalize = function (aiObj) {
        var weakCats = Object.assign({}, off.weakCats);
        if (aiObj && Array.isArray(aiObj.weakCategories)) aiObj.weakCategories.forEach(function (c) { weakCats[c] = true; });
        var safeCleared = cleared.filter(function (uid) {
          var uObj = units.filter(function (x) { return x.id === uid; })[0];
          return uObj && !weakCats[uObj.cat];
        });
        TELC.state.tmUnitSkippedByDiag = TELC.state.tmUnitSkippedByDiag || {};
        safeCleared.forEach(function (uid) { if (!TELC.state.tmUnitDone[uid]) TELC.state.tmUnitSkippedByDiag[uid] = true; });
        var savedMin = units.filter(function (u) { return TELC.state.tmUnitSkippedByDiag[u.id] && !TELC.state.tmUnitDone[u.id]; })
          .reduce(function (s, u) { return s + (Number(u.estMin) || 8); }, 0);

        var allCorrs = corrs.concat(aiObj && Array.isArray(aiObj.corrections) ? aiObj.corrections : off.corrs);
        TELC.logCorrections('Teacher Diagnostic', allCorrs);

        var pct = Math.round((gRight / Math.max(1, gram.length)) * 100);
        var band = (aiObj && aiObj.estBand) || (pct >= 82 ? 'B1 Strong → Ready for Exam Polish' : pct >= 60 ? 'A2+/B1 Developing Track' : 'A1/A2 Core Foundation Focus');
        ds.result = {
          date: new Date().toLocaleDateString('de-DE'), gramRight: gRight, gramTotal: gram.length,
          wScore: aiObj && typeof aiObj.wScore === 'number' ? aiObj.wScore : off.wSc,
          sScore: aiObj && typeof aiObj.sScore === 'number' ? aiObj.sScore : off.sSc,
          estBand: band, clearedUnits: safeCleared, focusUnits: focus, savedMin: savedMin,
          teacherNote: (aiObj && aiObj.teacherNote) || ('Scored ' + gRight + '/' + gram.length + ' on the grammar ladder. Auto-cleared ' + safeCleared.length + ' mastered A1/A2 units (' + savedMin + 'm saved) and logged ' + allCorrs.length + ' item(s) to your Corrections Vault.'),
          wUpgradeTagged: (aiObj && aiObj.wUpgradeTagged) || '', sUpgradeTagged: (aiObj && aiObj.sUpgradeTagged) || ''
        };
        TELC.saveState(true);
        TELC.showToast('🩺 Diagnostic Complete!', 'Saved ' + savedMin + 'm on your timeline (' + safeCleared.length + ' units cleared).', false);
        TELC.renderStudyStage();
      };

      if (!wTxt && !sTxt) { finalize(null); return; }
      var sys = 'You are a Senior DaF & telc A1–C1 & Engineering/VDE Fachsprache Placement Teacher. Return ONLY valid JSON: {"estBand":"CEFR placement summary","wScore":number,"sScore":number,"teacherNote":"2 concise coaching sentences","weakCategories":["Cases|Articles|Conjugation|Gender & Plural|Word Order|Prepositions|Vocabulary"],"wUpgradeTagged":"5-color upgraded email ({m:...} {f:...} {n:...} {p:...} {y:...})","sUpgradeTagged":"5-color upgraded spoken lines","corrections":[{"category":"Word Order|Cases|Articles|Conjugation|Prepositions|Vocabulary","original":"exact error","correctedTagged":"5-color fix","correctedPlain":"plain fix","quizPrompt":"sentence with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}]}';
      TELC.callAI({ taskId: 'tm-diag-ai', expectJson: true, temp: 0.25, maxTokens: 2200, system: sys, prompt: 'Grammar Ladder: ' + gRight + '/' + gram.length + '\nWriting (Sie-email, 3 Leitpunkte):\n' + (wTxt || '(none)') + '\nSpeaking (60s transcript):\n' + (sTxt || '(none)') }, function (json) {
        finalize(json && typeof json === 'object' ? json : null);
      });
    },
    'tm-vault-clr-clinic': function () { TELC.state.tmVaultClinic = null; TELC.saveState(); TELC.renderStudyStage(); },
    'tm-vault-ai-clinic': function () {
      var active = (TELC.state.correctionsLog || []).filter(function (x) { return x && !x.mastered; })
        .slice().sort(function (a, b) { return (Number(b.repeatCount) || 1) - (Number(a.repeatCount) || 1); }).slice(0, 8);
      var summary = active.length
        ? active.map(function (c, i) { return (i + 1) + '. [' + c.category + ', ' + (c.repeatCount || 1) + 'x] ❌ ' + c.original + ' -> ✅ ' + c.correctedPlain; }).join('\n')
        : 'No active errors logged yet — teach the top 3 telc B1 Sprachbausteine & Brief traps (weil vs. deshalb, sich freuen auf vs. über, Dativ Plural -n).';
      var sys = 'You are an expert DaF & telc A2·B1 → C1 & Fachsprache Teacher running a 2-minute Blind-Spot Clinic. Return ONLY valid JSON: {"title":"concise clinic title","diagnosis":"<95 words explaining the root pattern clearly","goldenRule":"1-sentence memory hook","examplesTagged":["3 short 5-color German examples using {m:...} {f:...} {n:...} {p:...} {y:...}"],"drills":[{"id":"vc1","cat":"Cases|Articles|Conjugation|Word Order|Prepositions|Vocabulary","cue":"short hint","q":"German cloze sentence with ___","accepted":["exact answer"],"tagged":"full 5-color sentence","why":"1-line rule"}]} (provide 5 drills).';
      TELC.callAI({ taskId: 'tm-vault-ai', expectJson: true, temp: 0.3, maxTokens: 2200, system: sys, prompt: 'Learner Vault Mistakes:\n' + summary }, function (json, err) {
        if (err === 'NO_KEY') { TELC.openAiModal(); return; }
        if (json && typeof json === 'object' && Array.isArray(json.drills)) {
          json.drills.forEach(function (d, i) { d.id = 'tmvc_' + i; d.meta = 'Repair #' + (i + 1); });
          TELC.state.tmVaultClinic = json; TELC.state.tmVaultDrillAnswers = {};
          delete TELC.aiOutputs.grades.tm_vault_clinic; delete TELC.aiOutputs.cells.tm_vault_clinic;
          TELC.saveState(); TELC.renderStudyStage();
        } else { TELC.showToast('AI Clinic Notice', err || 'Could not build mini-lesson. Please retry.', false); }
      });
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t) return;
    if (t.id === 'tm-dg-write') {
      var ds = ensureDiag(); ds.writing = t.value; TELC.saveState();
      var b = document.getElementById('tm-dg-wc'); if (b) b.textContent = (t.value.trim() ? t.value.trim().split(/\s+/).length : 0) + 'w';
    } else if (t.id === 'tm-dg-speak') {
      var ds2 = ensureDiag(); ds2.speaking = t.value; TELC.saveState();
      var sb = document.getElementById('tm-dg-swc'); if (sb) sb.textContent = (t.value.trim() ? t.value.trim().split(/\s+/).length : 0) + ' words';
    }
  });

  /* === TELC_TEACHER_PART4_START === */
  TELC.registerDefaults({ tmCustomDrillAns: {}, tmTutorDraft: '' });

  var EXTRA_HUB_LINKS = {
    'Word Order': [['sentbuilder', '🧱 Word-Order Mat'], ['lessons', '🧩 Connector Signals']],
    'Conjugation': [['verbs', '🔥 Verb Grids & 69 Irregulars'], ['grammar', '⚡ Tense Drills']],
    'Cases': [['grammar', '⚡ Case Drills'], ['cloze', '🧪 Exam Cloze Sim']],
    'Articles': [['grammar', '⚡ Ending Drills'], ['vocab', '🎨 200-Word Gender Deck']],
    'Gender & Plural': [['vocab', '🎨 200-Word Gender Deck'], ['grammar', '⚡ Core Grammar']],
    'Prepositions': [['lessons', '🧩 Preposition Signals'], ['cloze', '🧪 Exam Cloze Sim']],
    'Vocabulary': [['write', '✍️ 25m Timed Briefe'], ['oral', '🎙️ Oral Exam Sim']]
  };

  var TUTOR_CHIPS = [
    ['👨‍👩‍👦‍👦 3 Family-Life Examples', 'Give me 3 short, practical family & daily-life German examples using this exact rule.'],
    ['🎯 How does telc test this?', 'How do telc examiners test this topic in Sprachbausteine, Schreiben, or Sprechen, and how do I score full points?'],
    ['⚠️ #1 Mistake to Avoid', 'Explain the #1 mistake English-speaking learners make on this rule in simple terms and show ❌ vs ✅.']
  ];

  function pruneMapKeys(obj, maxKeys) {
    var keys = Object.keys(obj || {});
    while (keys.length > maxKeys) { delete obj[keys.shift()]; }
  }

  function pushTutorEntry(u, question, answer, examples) {
    if (!TELC.state.tmTutorHistory || typeof TELC.state.tmTutorHistory !== 'object' || Array.isArray(TELC.state.tmTutorHistory)) {
      TELC.state.tmTutorHistory = {};
    }
    var hist = TELC.state.tmTutorHistory;
    hist[u.id] = hist[u.id] || [];
    hist[u.id].unshift({ q: question, a: answer, ex: (examples || []).slice(0, 3), t: Date.now() });
    if (hist[u.id].length > 3) hist[u.id].length = 3;
    /* Cap total Q&As across all units to <= 10 so telc-state.json stays ultra-lean */
    var flat = [];
    Object.keys(hist).forEach(function (uid) {
      (hist[uid] || []).forEach(function (it, idx) { flat.push({ uid: uid, idx: idx, t: it.t || 0 }); });
    });
    if (flat.length > 10) {
      flat.sort(function (a, b) { return b.t - a.t; });
      var keep = {};
      flat.slice(0, 10).forEach(function (k) {
        keep[k.uid] = keep[k.uid] || [];
        keep[k.uid].push(hist[k.uid][k.idx]);
      });
      TELC.state.tmTutorHistory = keep;
    }
  }

  /* Build an instant 6-item Offline Remix Drill from Vault errors + peer syllabus drills */
  function buildOfflineShapedDrill(u, DATA) {
    var items = [], seen = {};
    var activeVault = (TELC.state.correctionsLog || []).filter(function (c) {
      return c && !c.mastered && c.quizPrompt && c.quizAnswer && c.quizPrompt.indexOf('___') !== -1;
    }).sort(function (a, b) {
      var matchA = a.category === u.cat ? 1 : 0, matchB = b.category === u.cat ? 1 : 0;
      return matchA !== matchB ? (matchB - matchA) : ((b.repeatCount || 1) - (a.repeatCount || 1));
    });

    activeVault.slice(0, 3).forEach(function (c, i) {
      seen[c.quizPrompt] = true;
      items.push({
        id: 'tmc_' + u.id + '_v' + i, cat: c.category || u.cat, meta: 'Vault Repair',
        cue: 'From your Corrections Vault', q: c.quizPrompt, accepted: [c.quizAnswer],
        tagged: c.correctedTagged || c.correctedPlain || c.quizAnswer, why: c.explanation || 'Targeted Vault review.'
      });
    });

    var pool = [];
    ((DATA && DATA.units) || []).forEach(function (other) {
      if (other.id !== u.id && (other.cat === u.cat || other.level === u.level)) {
        (other.drills || []).forEach(function (d) { pool.push(d); });
      }
    });
    (u.drills || []).forEach(function (d) { pool.push(d); });

    for (var j = 0; j < pool.length && items.length < 6; j++) {
      var pd = pool[j];
      if (!seen[pd.q]) {
        seen[pd.q] = true;
        items.push({
          id: 'tmc_' + u.id + '_p' + j, cat: pd.cat || u.cat, meta: 'Shaped #' + (items.length + 1),
          cue: pd.cue, q: pd.q, accepted: pd.accepted, tagged: pd.tagged, why: pd.why
        });
      }
    }
    return {
      title: '⚡ Shaped Practice Mix: ' + u.title + (activeVault.length ? ' + Vault Repairs' : ''),
      note: 'Blends ' + u.level + ' ' + u.cat + ' patterns with your active Corrections Vault items.',
      items: items
    };
  }

  /* Render Study Hub Missions, Shaped Custom Drills & DaF Tutor inside every Lesson */
  TELC.teacherHooks.renderLessonExtras = function (u, DATA) {
    var st = TELC.state;
    var cust = (st.tmCustomDrills && st.tmCustomDrills[u.id]) || null;
    var tutList = (st.tmTutorHistory && !Array.isArray(st.tmTutorHistory) && st.tmTutorHistory[u.id]) || [];
    var extraLinks = (EXTRA_HUB_LINKS[u.cat] || []).filter(function (x) { return x[0] !== u.hubSub; });

    var custDrillHtml = '';
    if (cust && Array.isArray(cust.items) && cust.items.length) {
      var cKey = 'tm_cust_' + u.id;
      var cCfg = {
        unitKey: cKey, stateKey: 'tmCustomDrillAns', source: 'AI Teacher: ' + u.level + ' ' + u.title,
        title: cust.title || ('🎯 Custom Shaped Drill: ' + u.title),
        desc: cust.note || 'Tailored to this teaching unit and your Corrections Vault.',
        items: cust.items
      };
      DE.activeConfigs[cKey] = cCfg;
      custDrillHtml = DE.renderFillList(cCfg);
    }

    var missionsHtml = '<div class="cd space-y-2">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><h4 class="text-xs font-extrabold uppercase text-indigo-700">🚀 Apply This Lesson Across Your Study Hub</h4>' +
        '<p class="text-[11px] text-slate-500">Jump straight into deeper practice modules connected to <strong>' + esc(u.title) + '</strong>.</p></div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-act="vgm-open-map" data-code="' + esc(u.vgm) + '" class="bg !text-xs">📘 Map ' + esc(u.vgm) + '</button>' +
          '<button type="button" data-act="tm-open-hub" data-sub="' + esc(u.hubSub) + '" class="bp !text-xs">' + esc(u.hubLabel) + ' →</button>' +
          extraLinks.map(function (lnk) {
            return '<button type="button" data-act="tm-open-hub" data-sub="' + esc(lnk[0]) + '" class="bg !text-xs">' + esc(lnk[1]) + '</button>';
          }).join('') +
          '<button type="button" data-act="tm-open-hub" data-sub="mockexams" class="ba !text-xs">🏛️ Test in Mock Exam</button>' +
        '</div></div></div>';

    var shaperBar = '<div class="cd !border-indigo-300 bg-indigo-50/35 space-y-2.5">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="text-xs"><div class="font-extrabold text-slate-900">🎯 Shape Extra Drills to This Lesson &amp; My Vault</div>' +
        '<p class="text-[11px] text-slate-600">Generates 6 targeted cloze items combining <strong>' + esc(u.title) + '</strong> with recurring traps in your Corrections Vault.</p></div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-act="tm-shape-offline" data-uid="' + esc(u.id) + '" class="bg !text-xs">⚡ Instant Remix (Offline)</button>' +
          '<button type="button" data-act="tm-shape-ai" data-uid="' + esc(u.id) + '" class="bp !text-xs">' + (TELC.isBusy('tm-shape-ai') ? '⏳ Shaping 6 Items...' : '✨ Shape Custom AI Drill') + '</button>' +
          (cust ? '<button type="button" data-act="tm-clr-cust-drill" data-uid="' + esc(u.id) + '" class="bg !text-xs">✕ Clear</button>' : '') +
        '</div></div></div>';

    var tutorHtml = '<div class="cd space-y-2.5">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><h4 class="text-sm font-extrabold text-slate-900">💬 Ask Your DaF &amp; telc Teacher</h4>' +
        '<p class="text-[11px] text-slate-500">Tap a quick coaching question or ask anything about <strong>' + esc(u.title) + '</strong>.</p></div>' +
        (tutList.length ? '<button type="button" data-act="tm-tutor-clr" data-uid="' + esc(u.id) + '" class="bg !py-1 !px-2 !text-[11px]">Clear Chat</button>' : '') +
      '</div>' +
      '<div class="flex flex-wrap gap-1.5">' + TUTOR_CHIPS.map(function (ch, idx) {
        return '<button type="button" data-act="tm-tutor-chip" data-uid="' + esc(u.id) + '" data-ci="' + idx + '" class="bg !py-1 !px-2.5 !text-[11px]">' + esc(ch[0]) + '</button>';
      }).join('') + '</div>' +
      '<div class="flex flex-col sm:flex-row gap-1.5">' +
        '<input id="tm-tutor-in" type="text" value="' + esc(st.tmTutorDraft || '') + '" placeholder="Ask e.g. When do I use ob vs. wenn in my B1 letter?" class="in flex-1" />' +
        '<button type="button" data-act="tm-tutor-ask" data-uid="' + esc(u.id) + '" class="bd shrink-0">' + (TELC.isBusy('tm-tutor-ai') ? '⏳ Thinking...' : '👩‍🏫 Ask Teacher') + '</button>' +
      '</div>' +
      (tutList.length ? '<div class="space-y-2 pt-1">' + tutList.map(function (qa) {
        return '<div class="sc space-y-1.5 text-xs">' +
          '<div class="font-extrabold text-indigo-900">🙋 ' + esc(qa.q) + '</div>' +
          '<p class="leading-relaxed text-slate-700">👩‍🏫 ' + esc(qa.a) + '</p>' +
          (Array.isArray(qa.ex) && qa.ex.length ? '<div class="grid grid-cols-1 md:grid-cols-3 gap-1.5 pt-0.5">' + qa.ex.map(function (e) {
            return '<div class="p-2 rounded-lg bg-white border border-slate-200 font-semibold flex items-center justify-between gap-1.5"><span>' + TELC.highlightDE(e) + '</span>' + (TELC.ttsBtn ? TELC.ttsBtn(e, '', '!py-0 !px-1.5 !text-[10px] shrink-0') : '') + '</div>';
          }).join('') + '</div>' : '') +
        '</div>';
      }).join('') + '</div>' : '') +
    '</div>';

    return missionsHtml + shaperBar + custDrillHtml + tutorHtml;
  };

  function askTeacherForUnit(uid, questionText) {
    var DATA = getCurrData(), u = (DATA.units || []).filter(function (x) { return x.id === uid; })[0];
    var q = (questionText || '').trim();
    if (!u || !q) { TELC.showToast('Enter a Question', 'Type a question or tap one of the 3 prompt chips.', false); return; }

    var sys = 'You are a concise, encouraging German as a Foreign Language (DaF) Teacher & licensed telc A1–C1 & Engineering/VDE Fachsprache Examiner. Answer in plain English in under 95 words, directly addressing the student\'s question on unit "' + u.level + ' ' + u.title + '". Return ONLY valid JSON: {"answer":"clear explanation + exam tip","examplesTagged":["3 short German example sentences with 5-color tags {m:der N} {f:die N} {n:das N} {p:die Pl} {y:verb/ending}"]}';
    TELC.callAI({ taskId: 'tm-tutor-ai', expectJson: true, temp: 0.3, maxTokens: 1200, system: sys, prompt: 'Lesson Summary: ' + u.summary + '\nStudent Question: ' + q }, function (json, err) {
      TELC.state.tmTutorDraft = '';
      if (json && typeof json === 'object' && json.answer) {
        pushTutorEntry(u, q, json.answer, json.examplesTagged || []);
      } else {
        var offAns = (err === 'NO_KEY' ? '[Offline Summary — connect Gemini key in ⚙️ Settings for live custom Q&A] ' : '') + u.summary + ' Exam Tip: ' + u.examTip;
        var offEx = (u.examples || []).map(function (e) { return e.de; });
        pushTutorEntry(u, q, offAns, offEx);
      }
      TELC.saveState();
      TELC.renderStudyStage();
    });
  }

  TELC.registerActions({
    'tm-shape-offline': function (el) {
      var DATA = getCurrData(), uid = el.getAttribute('data-uid');
      var u = (DATA.units || []).filter(function (x) { return x.id === uid; })[0];
      if (!u) return;
      TELC.state.tmCustomDrills = TELC.state.tmCustomDrills || {};
      TELC.state.tmCustomDrills[u.id] = buildOfflineShapedDrill(u, DATA);
      pruneMapKeys(TELC.state.tmCustomDrills, 6);
      delete TELC.aiOutputs.grades['tm_cust_' + u.id];
      delete TELC.aiOutputs.cells['tm_cust_' + u.id];
      TELC.saveState();
      TELC.renderStudyStage();
    },
    'tm-shape-ai': function (el) {
      var DATA = getCurrData(), uid = el.getAttribute('data-uid');
      var u = (DATA.units || []).filter(function (x) { return x.id === uid; })[0];
      if (!u) return;
      var activeVault = (TELC.state.correctionsLog || []).filter(function (c) { return c && !c.mastered; })
        .slice(0, 6).map(function (c) { return '[' + c.category + '] ❌ ' + c.original + ' -> ✅ ' + c.correctedPlain; }).join('\n');
      var sys = 'You are a DaF & telc A1–C1 & Engineering/VDE Fachsprache Drill Architect. Create 6 practical German cloze items (everyday family, work, housing & exam contexts) combining the active lesson rule with the student\'s Vault weaknesses. Return ONLY valid JSON: {"title":"short drill title","note":"1-line coaching focus","items":[{"cat":"' + u.cat + '","cue":"short grammar/word hint","q":"German sentence with ___","accepted":["exact answer"],"tagged":"full sentence with 5-color tags {m:...} {f:...} {n:...} {p:...} {y:...}","why":"1-line rule"}]}';
      var prompt = 'Unit: ' + u.level + ' #' + u.num + ' — ' + u.title + '\nRule: ' + u.summary + '\nStudent Vault Mistakes:\n' + (activeVault || '(None active — focus on top telc exam traps for this unit)');
      TELC.callAI({ taskId: 'tm-shape-ai', expectJson: true, temp: 0.35, maxTokens: 2200, system: sys, prompt: prompt }, function (json, err) {
        if (err === 'NO_KEY') { TELC.openAiModal(); return; }
        if (json && Array.isArray(json.items) && json.items.length) {
          json.items.forEach(function (it, idx) { it.id = 'tmcai_' + u.id + '_' + idx; it.meta = u.level + ' Shaped #' + (idx + 1); });
          TELC.state.tmCustomDrills = TELC.state.tmCustomDrills || {};
          TELC.state.tmCustomDrills[u.id] = { title: json.title || ('✨ AI-Shaped Drill: ' + u.title), note: json.note || '', items: json.items.slice(0, 6) };
          pruneMapKeys(TELC.state.tmCustomDrills, 6);
          delete TELC.aiOutputs.grades['tm_cust_' + u.id];
          delete TELC.aiOutputs.cells['tm_cust_' + u.id];
          TELC.saveState();
          TELC.renderStudyStage();
        } else {
          TELC.showToast('AI Drill Shaper Notice', err || 'Used instant offline remix fallback.', false);
        }
      });
    },
    'tm-clr-cust-drill': function (el) {
      var uid = el.getAttribute('data-uid');
      if (TELC.state.tmCustomDrills) delete TELC.state.tmCustomDrills[uid];
      TELC.saveState(); TELC.renderStudyStage();
    },
    'tm-tutor-chip': function (el) {
      var uid = el.getAttribute('data-uid'), ci = Number(el.getAttribute('data-ci')) || 0;
      if (TUTOR_CHIPS[ci]) askTeacherForUnit(uid, TUTOR_CHIPS[ci][1]);
    },
    'tm-tutor-ask': function (el) {
      var inp = document.getElementById('tm-tutor-in');
      askTeacherForUnit(el.getAttribute('data-uid'), (inp && inp.value) || TELC.state.tmTutorDraft || '');
    },
    'tm-tutor-clr': function (el) {
      var uid = el.getAttribute('data-uid');
      if (TELC.state.tmTutorHistory && !Array.isArray(TELC.state.tmTutorHistory)) delete TELC.state.tmTutorHistory[uid];
      TELC.saveState(); TELC.renderStudyStage();
    }
  });

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'tm-tutor-in') {
      TELC.state.tmTutorDraft = ev.target.value;
      TELC.saveState();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'tm-tutor-in') {
      ev.preventDefault();
      askTeacherForUnit(TELC.state.tmActiveUnitId, ev.target.value);
    }
  });

  /* Cloud Sync Smart Merge: preserve completed Diagnostic Placement across Phone & PC */
  if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
    var prevTmMerge = TELC.sync.smartMergeStates;
    TELC.sync.smartMergeStates = function (local, remote) {
      var merged = prevTmMerge(local, remote);
      var lD = local && local.tmDiagState, rD = remote && remote.tmDiagState;
      if ((!lD || !lD.result) && rD && rD.result) merged.tmDiagState = rD;
      else if (lD && lD.result) merged.tmDiagState = lD;
      return merged;
    };
  }
  /* === TELC_TEACHER_PART4_END === */
  /* __V228_MP6_HOLISTIC_TEACHER__ */
  /* __V233_MP4_AI_TEACHER_TOP_AND_SB__ */
  var holUi = { targetMod: 'auto' };
  var HOL_MOD_NAMES = {
    auto:        '🎯 Auto-Pick Highest-ROI Training',
    vocab:       '🎨 Visual Anki Vocab (Time-Sized + C1 Fach)',
    lessons:     '🧩 SB Signal Lessons (Exam + C1 Connectors)',
    grammar:     '⚡ Daily AI Grammar',
    verbs:       '🔥 Verb Mastery',
    sentbuilder: '🧱 Sentence Builder',
    cloze:       '🧪 Interactive Exam Cloze',
    write:       '✍️ 25m Exam Brief',
    oral:        '🎙️ Oral & Speaking Studio',
    drills:      '🛠️ Vault Repair Cards'
  };

  function buildPaceContext() {
    var st = TELC.state;
    var dObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: st.selectedDayId || '2026-12-28', label: 'Today' };
    var cfg = TELC.getDayConfig ? TELC.getDayConfig(dObj) : { studyMin: 240 };
    var met = TELC.StudyTelemetry ? TELC.StudyTelemetry.getMetrics(dObj.id) : { activeMin:0, drillsToday:0, avg7d:null, outMin:0, repMin:0, inpMin:0, actVault:0, mastVault:0, doneMods:0, partMods:0 };
    var goalProf = TELC.GoalEngine ? TELC.GoalEngine.getProfile() : { shortBadge:'A2·B1 → C1', daysToExam:19, primaryLabel:'telc A2·B1' };
    var wk = TELC.v19AnalyzeWeaknesses ? TELC.v19AnalyzeWeaknesses() : { ranked:[] };
    var topW = (wk.ranked && wk.ranked[0]) ? wk.ranked[0] : null;
    var planMin = dObj.isLifeOnly ? 0 : (Number(cfg.studyMin) || 240);
    var totSplit = Math.max(1, met.outMin + met.repMin + met.inpMin);
    var splitStr = (met.outMin + met.repMin + met.inpMin) > 0
      ? (Math.round(met.outMin * 100 / totSplit) + '/' + Math.round(met.repMin * 100 / totSplit) + '/' + Math.round(met.inpMin * 100 / totSplit))
      : '60/25/15 target';

    /* Track SB Signal Lessons & Visual Anki Vocab queue status */
    var coreLessons = (TELC._coreRef && TELC._coreRef.lessons) || [];
    var sbDoneCnt = coreLessons.filter(function (l) { return (st.sbLessonDone || {})[l.id]; }).length;
    var vocPlan = (TELC.VocabStudio && TELC.VocabStudio.buildTodayAiQueue) ? TELC.VocabStudio.buildTodayAiQueue() : { cards:[], dueCount:0, budgetMin:20 };

    return {
      dObj: dObj, planMin: planMin, met: met, goalProf: goalProf, wk: wk, topW: topW, splitStr: splitStr,
      sbDoneCnt: sbDoneCnt, sbTotalCnt: coreLessons.length || 10,
      vocDue: vocPlan.dueCount || 0, vocQueueLen: (vocPlan.cards || []).length, vocMin: vocPlan.budgetMin || 20
    };
  }

  TELC.runTeacherPaceDebrief = function () {
    if (TELC.isBusy('tm-debrief-ai')) return;
    var ctx = buildPaceContext(), st = TELC.state, m = ctx.met;
    var topDesc = ctx.topW ? (ctx.topW.cat + ' (' + ctx.topW.count + ' items)') : 'Clean Vault';
    var fb = 'Goal ' + ctx.goalProf.shortBadge + ': ' + m.activeMin + '/' + ctx.planMin + 'm today • Anki Due: ' + ctx.vocDue + ' • SB Signals: ' + ctx.sbDoneCnt + '/' + ctx.sbTotalCnt + ' • Priority: ' + topDesc + '.';
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      st.studyPaceNote = { ts: Date.now(), dayId: ctx.dObj.id, note: fb, recMod: ctx.vocDue > 4 ? 'vocab' : ((ctx.topW && ctx.topW.target.sub) || 'lessons') };
      TELC.saveState(true); if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      return;
    }
    var sys = 'You are the Standfest Head AI Teacher orchestrating the learner\'s full study ecosystem (Visual Anki Vocab, SB Signal Lessons, Grammar, Verbs, Sentence Builder, Cloze, 25m Briefe & Speaking Studio) toward ' + ctx.goalProf.shortBadge + '. Return ONLY JSON: {"note":"2 crisp, encouraging sentences analyzing today\'s pace, Anki/SB Signal progress, 60/25/15 balance, and highest-ROI next step (<58 words)","recMod":"vocab|lessons|grammar|verbs|sentbuilder|cloze|write|oral|drills"}.';
    var pr = 'Goal: ' + ctx.goalProf.shortBadge + ' | Study Today: ' + m.activeMin + '/' + ctx.planMin + 'm (' + m.drillsToday + ' drills) | 7d Acc: ' + (m.avg7d != null ? m.avg7d + '%' : 'n/a') + ' | Split: ' + ctx.splitStr + ' | Anki Vocab Queue: ' + ctx.vocQueueLen + ' cards (' + ctx.vocDue + ' due) | SB Signal Lessons Mastered: ' + ctx.sbDoneCnt + '/' + ctx.sbTotalCnt + ' | Vault: ' + m.actVault + ' active | Top Weakness: ' + topDesc;
    TELC.callAI({ taskId: 'tm-debrief-ai', expectJson: true, maxTokens: 700, system: sys, prompt: pr }, function (js) {
      st.studyPaceNote = {
        ts: Date.now(), dayId: ctx.dObj.id,
        note: (js && js.note) ? String(js.note) : fb,
        recMod: (js && js.recMod && HOL_MOD_NAMES[js.recMod]) ? js.recMod : 'vocab'
      };
      TELC.saveState(true);
      TELC.showToast('👩‍🏫 AI Teacher Pace Debrief Updated', st.studyPaceNote.note, false);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
    });
  };

  TELC.assignHolisticTraining = function (forcedMod) {
    if (TELC.isBusy('tm-holistic-ai') || TELC.isBusy('voc-anki-ai')) return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    var ctx = buildPaceContext(), st = TELC.state, SS = TELC.StudySource;
    var pick = (forcedMod && forcedMod !== 'auto') ? forcedMod : (holUi.targetMod !== 'auto' ? holUi.targetMod : '');
    if (!pick) {
      if (ctx.met.inpMin === 0 && ctx.vocDue >= 4) pick = 'vocab';
      else if (ctx.sbDoneCnt < Math.ceil(ctx.sbTotalCnt * 0.6) && ctx.topW && /Word Order|Prepositions|Cases/.test(ctx.topW.cat)) pick = 'lessons';
      else if (ctx.met.outMin === 0 && ctx.met.drillsToday >= 2) pick = (ctx.dObj.idx % 2 === 0) ? 'write' : 'oral';
      else if (ctx.topW) pick = ctx.topW.target.sub;
      else pick = 'cloze';
    }

    /* Direct AI Teacher Vocab Curation & Queue Launch */
    if (pick === 'vocab' && TELC.VocabStudio && typeof TELC.VocabStudio.assignAiVocabBatch === 'function') {
      st.activeTab = 'study'; st.lastPrimaryTab = 'study'; st.studySubTab = 'vocab';
      TELC.saveState(); TELC.renderMain();
      TELC.VocabStudio.assignAiVocabBatch('');
      return;
    }

    var topCat = ctx.topW ? ctx.topW.cat : 'Connectors, Cases & C1 Fachsprache';
    var vaultLines = (st.correctionsLog || []).filter(function (c) { return c && !c.mastered; }).slice(0, 6)
      .map(function (c) { return '[' + c.category + '] ❌ ' + c.original + ' -> ✅ ' + c.correctedPlain; }).join('\n') || 'Focus on A2-B1 exam certainty + B2/C1 connectors & DIN VDE / Engineering precision.';
    var srcTag = '👩‍🏫 AI Teacher Assigned (' + topCat + ')';

    var schemas = {
      lessons: 'Create 1 high-impact SB Signal Lesson bridging A2-B1 exam certainty with B2/C1 & Engineering/VDE signals (use **bold** around German signal words). Return ONLY JSON: {"label":"Teacher Signal","title":"Signal Lesson Title","signal":"Core decision rule with **bold** signal words","traps":["⚠️ Trap 1 with **bold**","⚠️ Trap 2"],"examples":[{"lvl":"A2·B1 Exam","de":"5-color sentence {m:..}{f:..}{n:..}{p:..}{y:..}","en":"English"},{"lvl":"B1 Family","de":"...","en":"..."},{"lvl":"B2 VDE/SPS","de":"...","en":"..."},{"lvl":"C1 Eng.","de":"...","en":"..."}],"quiz":[{"q":"German cloze with ___","opts":["a","b","c"],"ans":0,"why":"1-line signal"}]} (4 examples, 4 quiz items)',
      grammar: 'Create 8 targeted German grammar cloze items repairing Vault errors & compounding Orbit words. Return ONLY JSON: {"items":[{"cat":"Cases|Articles|Conjugation","lvl":"B1-C1","q":"German sentence with ___","cue":"base word + hint","accepted":["exact answer"],"tagged":"5-color tagged sentence","why":"1-line rule"}]}',
      verbs: 'Create 8 targeted German verb conjugation/Perfekt/Modal/Passiv cloze items. Return ONLY JSON: {"part":"p1|p2|p3|p4|p5|p6","items":[{"cat":"Conjugation","q":"German sentence with ___","cue":"infinitive + tense hint","accepted":["exact answer"],"tagged":"5-color tagged sentence","why":"1-line verb rule"}]}',
      sentbuilder: 'Create 6 scrambled-tile German word-order challenges repairing connector & bracket errors. Return ONLY JSON: {"items":[{"cat":"Word Order","cue":"Rule hint","q":"Combine/build instruction","tiles":["scrambled","tokens","."],"accepted":["Correct German sentence."],"tagged":"5-color tagged sentence","why":"1-line rule"}]}',
      cloze: 'Create 1 interactive 6-gap telc Sprachbausteine email with markers {{1}}..{{6}}. Return ONLY JSON: {"title":"telc Sprachbausteine: <topic>","emailWithMarkers":"Sehr geehrte ... {{1}} ... {{6}} ...","gaps":[{"num":1,"opts":["a","b","c"],"ans":0,"cat":"Word Order|Prepositions|Cases","cue":"clause with ___","why":"1-line signal"}]}',
      write: 'Create 1 official-style 25m email writing task forcing active use of repaired structures & Orbit words. Return ONLY JSON: {"lvl":"AI Teacher Exam Brief","title":"German topic title","desc":"2-sentence German stimulus","pts":["Leitpunkt 1","Leitpunkt 2","Leitpunkt 3","Leitpunkt 4"]}',
      oral: 'Create 1 official-style oral speaking card (Teil 2 or Teil 3). Return ONLY JSON: {"cat":"teil2|teil3","title":"Teil X: <topic>","cue":"German quote or planning task","pts":["Point 1","Point 2","Point 3"],"rm":["Redemittel 1...","Redemittel 2...","Redemittel 3..."]}',
      drills: 'Create 4 active-production Repair Cards from the student\'s Vault mistakes. Return ONLY JSON: {"items":[{"tag":"Vault Repair","title":"Card Title","rule":"1-line rule","ex":"5-color example","task":"Write 3 German sentences..."}]}'
    };

    TELC.callAI({
      taskId: 'tm-holistic-ai', expectJson: true, maxTokens: 2100,
      system: 'You are the Standfest Holistic AI Teacher assigning bespoke homework for a 42yo multidisciplinary engineer & DIN VDE installation electrician, father of 3 boys in Bremen. ' + (schemas[pick] || schemas.grammar),
      prompt: 'Top Weakness: ' + topCat + ' | SB Signals Mastered: ' + ctx.sbDoneCnt + '/' + ctx.sbTotalCnt + ' | Pace: ' + ctx.met.activeMin + '/' + ctx.planMin + 'm today.\nActive Vault Mistakes:\n' + vaultLines
    }, function (js, err) {
      if (err === 'NO_KEY') { TELC.openAiModal(); return; }
      if (!js || typeof js !== 'object') { TELC.showToast('AI Teacher Notice', err || 'Could not build assignment — please retry.', false); return; }
      var ok = false;
      if (pick === 'lessons' && js.title && Array.isArray(js.quiz)) {
        var lid = 'sbai_tm_' + Date.now();
        var lObj = { id:lid, label:js.label||topCat, title:String(js.title), signal:String(js.signal||''), traps:js.traps||[], examples:js.examples||[], quiz:js.quiz.slice(0,4), src:srcTag };
        st.sbAiLesson = lObj; if (SS) SS.assign('lessons', srcTag, lObj.title, true, lObj); ok = true;
      } else if (pick === 'grammar' && Array.isArray(js.items) && js.items.length) {
        var gClean = js.items.map(function (x, i) { delete (st.gramAnswers||{})['gai_'+i]; return { id:'gai_'+i, cat:x.cat||topCat, lvl:x.lvl||'B1-C1', meta:'AI Teacher #' + (i+1), q:String(x.q||''), cue:String(x.cue||''), accepted:Array.isArray(x.accepted)?x.accepted.map(String):[String(x.accepted||'')], tagged:String(x.tagged||''), why:String(x.why||'') }; }).filter(function(x){return x.q;});
        if (gClean.length) { st.gramAiItems = gClean; st.gramAiSource = srcTag; if (SS) SS.assign('grammar', srcTag, topCat, true, gClean); delete TELC.aiOutputs.grades.gram_core; delete TELC.aiOutputs.cells.gram_core; ok = true; }
      } else if (pick === 'verbs' && Array.isArray(js.items) && js.items.length) {
        var pt = /^p[1-6]$/.test(js.part || '') ? js.part : 'p5';
        var vClean = js.items.map(function (x, i) { var id = 'vai_' + pt + '_' + i; delete (st.verbDrillAnswers||{})[id]; return { id:id, cat:'Conjugation', meta:'AI Teacher #' + (i+1), q:String(x.q||''), cue:String(x.cue||''), accepted:Array.isArray(x.accepted)?x.accepted.map(String):[String(x.accepted||'')], tagged:String(x.tagged||''), why:String(x.why||'') }; }).filter(function(x){return x.q;});
        if (vClean.length) { st.verbSubTab = pt; st.verbAiSets = st.verbAiSets || {}; st.verbAiSets[pt] = vClean; if (SS) SS.assign('verbs', srcTag, topCat, true, { part:pt, items:vClean }); delete TELC.aiOutputs.grades['vai_'+pt]; delete TELC.aiOutputs.cells['vai_'+pt]; ok = true; }
      } else if (pick === 'sentbuilder' && Array.isArray(js.items) && js.items.length) {
        var sClean = js.items.map(function (x, i) { var id = 'sai_' + i; delete (st.sbArchAnswers||{})[id]; return { id:id, cat:'Word Order', meta:'AI Teacher #' + (i+1), cue:String(x.cue||''), q:String(x.q||''), tiles:Array.isArray(x.tiles)?x.tiles.map(String):[], accepted:Array.isArray(x.accepted)?x.accepted.map(String):[String(x.accepted||'')], tagged:String(x.tagged||''), why:String(x.why||'') }; }).filter(function(x){return x.q;});
        if (sClean.length) { st.sbTrainerSubTab = 'arch'; st.sbAiChallenges = sClean; if (SS) SS.assign('sentbuilder', srcTag, topCat, true, sClean); delete TELC.aiOutputs.grades.sb_arch; delete TELC.aiOutputs.cells.sb_arch; ok = true; }
      } else if (pick === 'cloze' && TELC.compileClozeJson) {
        var comp = TELC.compileClozeJson(js);
        if (comp) { comp.src = srcTag; st.clozeAiData = comp; st.sbClozeAnswers = {}; delete TELC.aiOutputs.grades.cloze; if (SS) SS.assign('cloze', srcTag, comp.title, true, comp); ok = true; }
      } else if (pick === 'write' && js.title && Array.isArray(js.pts)) {
        var wObj = { id:'wai_tm_' + Date.now(), lvl:js.lvl||'AI Teacher Brief', title:String(js.title), desc:String(js.desc||''), pts:js.pts.slice(0,4).map(String), src:srcTag };
        st.writeAiPrompt = wObj; if (SS) SS.assign('write', srcTag, wObj.title, true, wObj); delete TELC.aiOutputs.grades.brief; ok = true;
      } else if (pick === 'oral' && js.title) {
        /* __V229_MP5_MOCK_ORAL_LIVE__ */ var oObj = { id:'oai_tm_' + Date.now(), cat:js.cat||'teil2', lvls:[st.oralExamLevel||'B1'], title:String(js.title), cue:String(js.cue||''), pts:(js.pts||[]).map(String), rm:(js.rm||[]).slice(0,4).map(String), src:srcTag };
        st.oralAiPrompt = oObj; if (SS) SS.assign('oral', srcTag, oObj.title, true, oObj); st.speakingSubTab = 'exam'; ok = true;
      } else if (pick === 'drills' && Array.isArray(js.items) && js.items.length) {
        var dClean = js.items.map(function (c, i) { var id = 'rcai_' + i; delete st.drillTexts[id]; delete st.drillDone[id]; return { id:id, tag:String(c.tag||topCat), title:String(c.title||'Repair'), rule:String(c.rule||''), ex:String(c.ex||''), task:String(c.task||'') }; });
        st.drillsAiCards = dClean; if (SS) SS.assign('drills', srcTag, topCat, true, dClean); ok = true;
      }
      if (!ok) { TELC.showToast('AI Teacher Notice', 'Assignment format incomplete — please tap Assign again.', false); return; }
      st.activeTab = 'study'; st.lastPrimaryTab = 'study'; st.studySubTab = pick;
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('🎯 AI Teacher Homework Assigned!', 'Locked into ' + (HOL_MOD_NAMES[pick] || pick) + ' — recoverable anytime via Manual Override.', false);
    });
  };

  TELC.renderCommandPaceStrip = function () {
    var ctx = buildPaceContext(), m = ctx.met, pn = TELC.state.studyPaceNote;
    var noteTxt = (pn && pn.note) ? pn.note : ('Goal: ' + ctx.goalProf.shortBadge + ' • Top target: ' + (ctx.topW ? (ctx.topW.cat + ' → ' + ctx.topW.target.subName) : 'Anki Vocab + 60% Speaking/Briefe') + '.');
    return '<div class="v228-pace-strip pt-2 mt-2 border-t border-indigo-200/80 space-y-1.5 text-[11px]">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-slate-900 text-amber-300">👩‍🏫 AI TEACHER &amp; PACE</span>' +
          '<span class="tg bg-indigo-100 text-indigo-950">' + esc(ctx.goalProf.shortBadge) + '</span>' +
          '<span class="tg bg-white border border-slate-200 text-slate-800">⏱️ ' + m.activeMin + '/' + ctx.planMin + 'm • 🃏 ' + ctx.vocDue + ' Due</span>' +
          '<span class="tg bg-violet-50 text-violet-900">🧩 SB: ' + ctx.sbDoneCnt + '/' + ctx.sbTotalCnt + '</span>' +
          '<span class="tg ' + (m.actVault ? 'bg-rose-50 text-rose-900' : 'bg-emerald-50 text-emerald-900') + '">🔧 Vault: ' + m.actVault + '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1">' +
          '<button type="button" data-act="tm-pace-debrief" class="bg !py-0.5 !px-2 !text-[11px]">' + (TELC.isBusy('tm-debrief-ai') ? '⏳…' : '📊 Pace Debrief') + '</button>' +
          '<button type="button" data-act="tm-holistic-assign" data-mod="auto" class="bp !py-0.5 !px-2.5 !text-[11px]">' + (TELC.isBusy('tm-holistic-ai') ? '⏳…' : '🎯 Assign AI Homework') + '</button>' +
        '</div></div>' +
      '<div class="text-slate-700 font-medium">👩‍🏫 ' + esc(noteTxt) + '</div></div>';
  };

  TELC.teacherHooks.renderHolisticBar = function () {
    var ctx = buildPaceContext(), m = ctx.met, pn = TELC.state.studyPaceNote;
    var LB = TELC.LexiconBus, orbit = LB ? LB.getOrbitWords() : [];
    return '<div class="cd !border-indigo-400 bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white space-y-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-amber-400 text-slate-950">👩‍🏫 AI TEACHER COMMAND HUB (DEFAULT)</span>' +
          '<button type="button" data-act="tm-open-goal-set" class="tg bg-emerald-900/85 text-emerald-200 border border-emerald-500/40 cursor-pointer hover:bg-emerald-800" title="Configure Exam Dates &amp; C1 Goal in Settings">' + esc(ctx.goalProf.shortBadge) + ' ⚙️</button>' +
          '<span class="tg bg-slate-800 text-indigo-200 border border-slate-700">⏱️ ' + m.activeMin + '/' + ctx.planMin + 'm • 🧩 SB Signals ' + ctx.sbDoneCnt + '/' + ctx.sbTotalCnt + '</span>' +
          (m.avg7d != null ? '<span class="tg bg-slate-800 text-emerald-300 border border-slate-700">7d Acc: ' + m.avg7d + '%</span>' : '') + '</div>' +
          '<h4 class="text-sm sm:text-base font-extrabold mt-1">Orchestrating Your Exam Priority, C1 + Engineering/VDE Fachsprache &amp; Words in Orbit</h4></div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<select id="tm-hol-mod" class="sl !bg-slate-800 !text-white !border-slate-700 !py-1 !text-xs">' +
            Object.keys(HOL_MOD_NAMES).map(function (k) { return '<option value="' + k + '" ' + (holUi.targetMod === k ? 'selected' : '') + '>' + esc(HOL_MOD_NAMES[k]) + '</option>'; }).join('') +
          '</select>' +
          '<button type="button" data-act="tm-holistic-assign" class="ba !py-1.5 !px-3">' + (TELC.isBusy('tm-holistic-ai') ? '⏳ Creating…' : '🎯 Assign &amp; Open') + '</button>' +
          '<button type="button" data-act="tm-pace-debrief" class="bg !bg-slate-800 !text-slate-100 !border-slate-700 !py-1.5 !px-2.5">' + (TELC.isBusy('tm-debrief-ai') ? '⏳…' : '📊 Debrief') + '</button></div></div>' +
      /* Quick 3-Card Guided Launch Strip (Anki Vocab + SB Signal Lesson + Speaking Studio) */
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">' +
        '<div class="p-2.5 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between gap-2">' +
          '<div><div class="font-extrabold text-amber-300">🎨 1. Visual Anki Vocab (' + ctx.vocMin + 'm)</div><div class="text-[11px] text-slate-300">' + ctx.vocQueueLen + ' Time-Sized Cards (' + ctx.vocDue + ' Due)</div></div>' +
          '<button type="button" data-act="study-sub" data-sub="vocab" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">Open &rarr;</button></div>' +
        '<div class="p-2.5 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between gap-2">' +
          '<div><div class="font-extrabold text-violet-200">🧩 2. SB Signal Lessons</div><div class="text-[11px] text-slate-300">' + ctx.sbDoneCnt + '/' + ctx.sbTotalCnt + ' Mastered + AI Signals</div></div>' +
          '<button type="button" data-act="study-sub" data-sub="lessons" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">Open &rarr;</button></div>' +
        '<div class="p-2.5 rounded-xl bg-white/10 border border-white/15 flex items-center justify-between gap-2">' +
          '<div><div class="font-extrabold text-emerald-200">🎙️ 3. Speaking &amp; VDE Academy</div><div class="text-[11px] text-slate-300">6 Tiers + Speech Capture Lab</div></div>' +
          '<button type="button" data-act="study-sub" data-sub="oral" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">Open &rarr;</button></div>' +
      '</div>' +
      (orbit.length ? '<div class="pt-1.5 border-t border-white/10 flex flex-wrap items-center gap-1.5 text-[11px]">' +
        '<span class="font-extrabold text-amber-300">🔄 Today&rsquo;s Words in Orbit:</span>' +
        orbit.slice(0, 6).map(function (ow) {
          return '<span class="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 font-bold text-white">' + esc(LB.formatWordDisplay(ow)) + '</span>';
        }).join('') + '</div>' : '') +
      (pn && pn.note ? '<div class="p-2 rounded-xl bg-slate-800/90 border border-slate-700 text-xs text-slate-200">👩‍🏫 <strong>AI Teacher Note:</strong> ' + esc(pn.note) + '</div>' : '') +
    '</div>';
  };

  TELC.registerActions({
    'tm-holistic-assign': function (el) { TELC.assignHolisticTraining(el && el.getAttribute('data-mod')); },
    'tm-pace-debrief': function () { TELC.runTeacherPaceDebrief(); },
    'tm-open-goal-set': function () {
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.activeTab = 'settings';
      TELC.state.settingsSubTab = 'goal';
      TELC.saveState(); TELC.renderMain();
    }
  });
  document.addEventListener('change', function (ev) {
    if (ev.target && ev.target.id === 'tm-hol-mod') holUi.targetMod = ev.target.value || 'auto';
  });

  /* === TELC_TEACHER_PART4_ANCHOR === */
})();
