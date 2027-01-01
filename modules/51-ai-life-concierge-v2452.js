/* ============================================================================
   STANDFEST v24.5.2 — MODULE 51: CONVERSATIONAL AI LIFE & SCHEDULE CONCIERGE
   - Speak (`🎙️`) or Type Multi-Turn Real-Life Updates (Late Starts, Sick Kid /
     Parent / Baby Rough Night, Holiday Pivots, Busy Survival Days, Reminders)
   - Clarifies Ambiguities First -> Auto-Adapts Today/Tomorrow/Target Dates ->
     Renders Itemized Action Receipt with 1-Tap `↩ Undo All` Snapshot Rollback
   - Smart `🔊 Auto-Voice` Spoken Replies via `TELC.VoiceHubV2452` (`🇿🇦 en-ZA` / Studio)
   - Keeps German Study Pace 100% Pure (Zero Fake Study Telemetry)
   Strict-CSP • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2452_MP4_AI_LIFE_CONCIERGE__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2452LifeConciergeLoaded) return;
  TELC._v2452LifeConciergeLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  var PREF_LS_KEY = 'telc_life_concierge_prefs_v2452';

  function loadPrefs() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(PREF_LS_KEY) : null;
      var obj = raw ? JSON.parse(raw) : null;
      if (obj && typeof obj === 'object') {
        return { voiceMode: obj.voiceMode || 'auto' }; /* 'auto' | 'always' | 'mute' */
      }
    } catch (e) {}
    return { voiceMode: 'auto' };
  }

  var prefs = loadPrefs();

  function savePrefs() {
    try {
      if (window.localStorage) window.localStorage.setItem(PREF_LS_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  var WELCOME_MSG = {
    id: 'w0',
    role: 'ai',
    text: 'Hi Hennie! Speak (🎙️) or type any schedule change, late morning, or family/sick update for today or tomorrow. I\'ll clarify anything needed and adapt your plan automatically.'
  };

  var agent = {
    busy: false,
    recOn: false,
    sr: null,
    draft: '',
    messages: [WELCOME_MSG],
    snapshots: {},         /* receiptId -> deep backup of affected state keys */
    offlinePending: null,  /* tracks offline multi-turn clarification state */
    onUiChange: null       /* hooked by Unified Floating Drawer in MP5 */
  };

  function notifyUi() {
    if (typeof agent.onUiChange === 'function') agent.onUiChange();
  }

  /* ==========================================================================
     1. DATE & SCHEDULE STATE HELPERS (TODAY, TOMORROW & CORE.days MAPPING)
     ========================================================================== */

  function getTodayRealIso() {
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }

  function getActiveBaseIso() {
    if (TELC.LifeContext && typeof TELC.LifeContext.getContext === 'function') {
      return TELC.LifeContext.getContext().iso;
    }
    var sel = TELC.state && TELC.state.selectedDayId;
    if (sel && /^\d{4}-\d{2}-\d{2}$/.test(sel)) return sel;
    return getTodayRealIso();
  }

  function shiftIso(isoDate, deltaDays) {
    var p = String(isoDate).split('-');
    var dt = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + deltaDays));
    return dt.toISOString().slice(0, 10);
  }

  /* Resolve both ISO date (`YYYY-MM-DD` for Family Hub) and `dayId` (for `dayConfigs`/`dayBlockOverrides`) */
  function resolveTargetDatePair(targetToken) {
    var baseIso = getActiveBaseIso();
    var tok = String(targetToken || 'today').trim().toLowerCase();
    var targetIso = baseIso;
    if (tok === 'tomorrow' || tok === '+1') targetIso = shiftIso(baseIso, 1);
    else if (tok === 'day_after' || tok === '+2') targetIso = shiftIso(baseIso, 2);
    else if (/^\d{4}-\d{2}-\d{2}$/.test(tok)) targetIso = tok;

    var dayId = targetIso;
    var coreDays = (window.CORE && Array.isArray(window.CORE.days)) ? window.CORE.days : [];
    if (coreDays.length) {
      var directHit = coreDays.filter(function (d) { return d && (d.id === targetIso || d.isoDate === targetIso); })[0];
      if (directHit) {
        dayId = directHit.id;
      } else if (tok === 'today' && TELC.state && TELC.state.selectedDayId) {
        dayId = TELC.state.selectedDayId;
      } else if (tok === 'tomorrow' && TELC.state && TELC.state.selectedDayId) {
        var curIdx = -1;
        coreDays.forEach(function (d, idx) { if (d && d.id === TELC.state.selectedDayId) curIdx = idx; });
        if (curIdx >= 0 && curIdx + 1 < coreDays.length) dayId = coreDays[curIdx + 1].id;
      }
    }
    return { iso: targetIso, dayId: dayId, label: tok === 'tomorrow' ? ('Tomorrow (' + targetIso + ')') : (tok === 'today' ? ('Today (' + targetIso + ')') : targetIso) };
  }

  function cloneJson(val) {
    try { return JSON.parse(JSON.stringify(val == null ? null : val)); } catch (e) { return null; }
  }

  function captureUndoSnapshot(dayPairs) {
    var st = TELC.state || {};
    var snap = {
      id: 'snap_' + Date.now().toString(36),
      dayIds: [],
      isos: [],
      dayConfigs: {},
      dayBlockOverrides: {},
      dayFlowCursor: {},
      dayTransitionMin: {},
      dayNotes: {},
      familyHubV2451: cloneJson(st.familyHubV2451 || {}),
      geistesblitzLen: Array.isArray(st.geistesblitzIdeas) ? st.geistesblitzIdeas.length : 0
    };
    dayPairs.forEach(function (pair) {
      var did = pair.dayId;
      if (snap.dayIds.indexOf(did) === -1) {
        snap.dayIds.push(did);
        if (TELC.SchedHistory && typeof TELC.SchedHistory.record === 'function') {
          try { TELC.SchedHistory.record(did); } catch (e) {}
        }
        snap.dayConfigs[did] = cloneJson(st.dayConfigs && st.dayConfigs[did]);
        snap.dayBlockOverrides[did] = cloneJson(st.dayBlockOverrides && st.dayBlockOverrides[did]);
        snap.dayFlowCursor[did] = cloneJson(st.dayFlowCursor && st.dayFlowCursor[did]);
        snap.dayTransitionMin[did] = cloneJson(st.dayTransitionMin && st.dayTransitionMin[did]);
        snap.dayNotes[did] = cloneJson(st.dayNotes && st.dayNotes[did]);
      }
      if (snap.isos.indexOf(pair.iso) === -1) snap.isos.push(pair.iso);
    });
    agent.snapshots[snap.id] = snap;
    return snap.id;
  }

  function restoreUndoSnapshot(snapId) {
    var snap = agent.snapshots[snapId];
    if (!snap || !TELC.state) return false;
    var st = TELC.state;

    st.dayConfigs = st.dayConfigs || {};
    st.dayBlockOverrides = st.dayBlockOverrides || {};
    st.dayFlowCursor = st.dayFlowCursor || {};
    st.dayTransitionMin = st.dayTransitionMin || {};
    st.dayNotes = st.dayNotes || {};

    snap.dayIds.forEach(function (did) {
      if (snap.dayConfigs[did] == null) delete st.dayConfigs[did];
      else st.dayConfigs[did] = cloneJson(snap.dayConfigs[did]);

      if (snap.dayBlockOverrides[did] == null) delete st.dayBlockOverrides[did];
      else st.dayBlockOverrides[did] = cloneJson(snap.dayBlockOverrides[did]);

      if (snap.dayFlowCursor[did] == null) delete st.dayFlowCursor[did];
      else st.dayFlowCursor[did] = cloneJson(snap.dayFlowCursor[did]);

      if (snap.dayTransitionMin[did] == null) delete st.dayTransitionMin[did];
      else st.dayTransitionMin[did] = cloneJson(snap.dayTransitionMin[did]);

      if (snap.dayNotes[did] == null) delete st.dayNotes[did];
      else st.dayNotes[did] = cloneJson(snap.dayNotes[did]);
    });

    if (snap.familyHubV2451) {
      st.familyHubV2451 = cloneJson(snap.familyHubV2451);
    }
    if (Array.isArray(st.geistesblitzIdeas) && st.geistesblitzIdeas.length > snap.geistesblitzLen) {
      st.geistesblitzIdeas = st.geistesblitzIdeas.filter(function (g) { return !(g && g.ctx === 'AI Concierge' && g._snapId === snapId); });
    }

    delete agent.snapshots[snapId];
    TELC.saveState(true);
    if (typeof TELC.renderMain === 'function') TELC.renderMain();
    return true;
  }

  /* ==========================================================================
     2. DETERMINISTIC MULTI-DAY MUTATION EXECUTOR
     ========================================================================== */

  function addMinToHm(hmStr, addMin) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hmStr || '09:00').trim());
    var tot = m ? (Number(m[1]) * 60 + Number(m[2]) + addMin) : (540 + addMin);
    tot = Math.max(300, Math.min(1320, tot));
    return String(Math.floor(tot / 60)).padStart(2, '0') + ':' + String(tot % 60).padStart(2, '0');
  }

  function ensureDayConfigObj(dayId) {
    var st = TELC.state;
    st.dayConfigs = st.dayConfigs || {};
    if (!st.dayConfigs[dayId]) {
      var presets = TELC.PRESETS_V221 || {};
      var base = presets.standard || { wakeTime: '06:30', bedTime: '22:15', breakfastTime: '07:15', breakfastMin: 30, lunchTime: '12:30', dinnerTime: '18:15', studyMin: 180, bibleMin: 30, familyMin: 150, napMin: 0 };
      st.dayConfigs[dayId] = Object.assign({}, base);
    }
    return st.dayConfigs[dayId];
  }

  function ensureFamilyHubCfg() {
    var st = TELC.state;
    if (!st.familyHubV2451 || typeof st.familyHubV2451 !== 'object') {
      st.familyHubV2451 = { bundesland: 'HB', modeByDay: {}, sickWhoByDay: {}, checksByDay: {}, customClosures: [], syncedRanges: {}, aiIdeasByKey: {} };
    }
    st.familyHubV2451.modeByDay = st.familyHubV2451.modeByDay || {};
    st.familyHubV2451.sickWhoByDay = st.familyHubV2451.sickWhoByDay || {};
    return st.familyHubV2451;
  }

  function executeConciergeActions(actions) {
    if (!Array.isArray(actions) || !actions.length || !TELC.state) return null;
    var st = TELC.state;
    var pairs = actions.map(function (a) { return resolveTargetDatePair(a && a.date); });
    var snapId = captureUndoSnapshot(pairs);
    var bullets = [];

    actions.forEach(function (act, idx) {
      if (!act || !act.type) return;
      var pair = pairs[idx];
      var did = pair.dayId;
      var iso = pair.iso;
      var dLbl = pair.label;

      if (act.type === 'set_family_mode') {
        var fh = ensureFamilyHubCfg();
        var mode = /^(?:normal|holiday|sick|rainy|survival|guests)$/.test(act.mode || '') ? act.mode : 'sick';
        fh.modeByDay[iso] = mode;
        if (mode === 'sick') {
          var who = act.sickWho === 'baby' ? 'baby' : (act.sickWho === 'parent' ? 'parent' : 'kid');
          fh.sickWhoByDay[iso] = who;
          var whoLbl = act.sickWho === 'both'
            ? 'Kid + Parent Recovery Care'
            : (who === 'baby' ? 'Baby Daniel / Rough Night' : (who === 'parent' ? 'Parent Recovery Rest' : 'Older Boy (Juandré / Divan)'));
          if (act.sickWho === 'both') {
            /* Also reduce today's pressure automatically when parent + child are unwell */
            var cfgBoth = ensureDayConfigObj(did);
            cfgBoth.napMin = Math.max(Number(cfgBoth.napMin) || 0, 25);
          }
          bullets.push(dLbl + ': Set Family Hub to 🤒 Sick / Recovery (' + whoLbl + ').');
        } else {
          bullets.push(dLbl + ': Set Family Situation mode to ' + mode.toUpperCase() + '.');
        }
      } else if (act.type === 'late_start') {
        var startHm = /^\d{2}:\d{2}$/.test(act.startHm || '') ? act.startHm : '09:30';
        var cfg = ensureDayConfigObj(did);
        cfg.wakeTime = startHm;
        /* Shift breakfast cleanly after wake time if wake time is later than current breakfast */
        if (!cfg.breakfastTime || cfg.breakfastTime < startHm) {
          cfg.breakfastTime = addMinToHm(startHm, 25);
        }
        st.dayFlowCursor = st.dayFlowCursor || {};
        st.dayFlowCursor[did] = startHm;

        st.dayBlockOverrides = st.dayBlockOverrides || {};
        var ovDay = st.dayBlockOverrides[did] = st.dayBlockOverrides[did] || {};

        if (act.deferEarlyStudy !== false) {
          ['study_inp', 'study_gram'].forEach(function (bid) {
            ovDay[bid] = ovDay[bid] || {};
            ovDay[bid].manualOverrun = true;
            ovDay[bid].rolloverSource = 'AI Concierge Late Start (' + startHm + ')';
          });
        }
        bullets.push(dLbl + ': Shifted morning start to ' + startHm + (act.protectFaith !== false ? ', kept Morning Faith protected' : '') + (act.deferEarlyStudy !== false ? ' & moved early German blocks to Rollover.' : '.'));
      } else if (act.type === 'set_day_preset') {
        var pKey = String(act.preset || 'disrupted').toLowerCase();
        var presets = TELC.PRESETS_V221 || {};
        if (presets[pKey]) {
          st.dayConfigs = st.dayConfigs || {};
          st.dayConfigs[did] = Object.assign({}, presets[pKey]);
          bullets.push(dLbl + ': Switched daily schedule preset to "' + (presets[pKey].name || pKey) + '".');
        }
      } else if (act.type === 'defer_study_to_rollover') {
        st.dayBlockOverrides = st.dayBlockOverrides || {};
        var ovD = st.dayBlockOverrides[did] = st.dayBlockOverrides[did] || {};
        var targets = act.scope === 'all_study'
          ? ['study_inp', 'study_gram', 'study_out', 'study_vocab']
          : ['study_inp', 'study_gram'];
        targets.forEach(function (bid) {
          ovD[bid] = ovD[bid] || {};
          ovD[bid].manualOverrun = true;
          ovD[bid].rolloverSource = 'AI Concierge Recovery Buffer';
        });
        bullets.push(dLbl + ': Staged ' + (act.scope === 'all_study' ? 'today\'s German study blocks' : 'heavy morning study blocks') + ' safely into Rollover (Study Pace untouched).');
      } else if (act.type === 'add_reminder') {
        var noteTxt = String(act.text || '').trim();
        if (noteTxt) {
          st.geistesblitzIdeas = Array.isArray(st.geistesblitzIdeas) ? st.geistesblitzIdeas : [];
          st.geistesblitzIdeas.unshift({
            id: 'gb_ag_' + Date.now() + '_' + idx,
            _snapId: snapId,
            tag: 'home',
            text: '🤖 ' + noteTxt,
            pinned: true,
            done: false,
            ctx: 'AI Concierge',
            dayId: iso,
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
          bullets.push(dLbl + ': Pinned reminder — "' + noteTxt + '".');
        }
      }
    });

    if (!bullets.length) return null;
    TELC.saveState(true);
    if (typeof TELC.renderMain === 'function') TELC.renderMain();
    return { snapId: snapId, bullets: bullets };
  }

  /* ==========================================================================
     3. OFFLINE MULTI-TURN FALLBACK PARSER (WORKS EVEN WITH 0 INTERNET!)
     ========================================================================== */

  function runOfflineConciergeTurn(userText) {
    var low = String(userText || '').toLowerCase();
    var pend = agent.offlinePending || {};

    var mentionsLate = /\b(late|overslept|sleep in|slow morning|delayed|start at|starting at|\d{1,2}[:.]\d{2}|\d{1,2}\s*am)\b/i.test(low);
    var mentionsSick = /\b(sick|ill|unwell|fever|cold|flu|rough night|teething|doctor|krank)\b/i.test(low);
    var mentionsTomorrow = /\btomorrow\b/i.test(low);
    var mentionsToday = /\btoday|now|tonight\b/i.test(low);

    var timeMatch = /\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/.exec(low) || /\b(8|9|10|11)\s*(?:am|o'clock|oclock)?\b/.exec(low);
    var parsedHm = timeMatch
      ? (timeMatch[2] ? (String(timeMatch[1]).padStart(2, '0') + ':' + timeMatch[2]) : (String(timeMatch[1]).padStart(2, '0') + ':00'))
      : '';

    var whoSick = '';
    if (/\bboth\b/i.test(low) || ((/\bjuandr|divan|boy|son\b/i.test(low)) && /\bi am|i'm|me\b/i.test(low) && !/\bor\b/i.test(low))) whoSick = 'both';
    else if (/\bdaniel|baby\b/i.test(low)) whoSick = 'baby';
    else if (/\bjuandr|divan|boy|son|kid\b/i.test(low) && !/\bor\s+i\b/i.test(low)) whoSick = 'kid';
    else if (/\bi am|i'm|myself|christelle|wife|mom|parent\b/i.test(low) && !/\bor\b/i.test(low)) whoSick = 'parent';

    var merged = {
      wantSick: Boolean(pend.wantSick || mentionsSick),
      sickDate: pend.sickDate || (mentionsSick && mentionsTomorrow && !mentionsToday ? 'tomorrow' : 'today'),
      whoSick: whoSick || pend.whoSick || '',
      wantLate: Boolean(pend.wantLate || mentionsLate),
      lateDate: pend.lateDate || (mentionsTomorrow ? 'tomorrow' : 'today'),
      startHm: parsedHm || pend.startHm || ''
    };

    /* Ask concise clarifying questions if key details are still ambiguous! */
    var questions = [];
    if (merged.wantSick && !merged.whoSick) {
      questions.push('Should I set Sick Recovery for Juandré/Divan, for you (Parent rest), or for both?');
    }
    if (merged.wantLate && !merged.startHm) {
      questions.push('Roughly what time will you start ' + merged.lateDate + ' morning (e.g. 09:30 or 10:00), and should I move early German blocks to Rollover while keeping Morning Faith?');
    }

    if (!merged.wantSick && !merged.wantLate) {
      return {
        status: 'CLARIFY',
        reply: 'Got it! Would you like me to shift your morning start time, switch today or tomorrow to Sick / Holiday / Survival mode, or move study blocks into Rollover?'
      };
    }

    if (questions.length) {
      agent.offlinePending = merged;
      return {
        status: 'CLARIFY',
        reply: 'Let\'s get that sorted cleanly — quick check:\n• ' + questions.join('\n• ')
      };
    }

    agent.offlinePending = null;
    var acts = [];
    if (merged.wantSick) {
      acts.push({ type: 'set_family_mode', date: merged.sickDate, mode: 'sick', sickWho: merged.whoSick });
      if (merged.whoSick === 'parent' || merged.whoSick === 'both') {
        acts.push({ type: 'set_day_preset', date: merged.sickDate, preset: 'disrupted' });
        acts.push({ type: 'defer_study_to_rollover', date: merged.sickDate, scope: 'morning_study' });
      }
    }
    if (merged.wantLate) {
      acts.push({ type: 'late_start', date: merged.lateDate, startHm: merged.startHm || '09:30', protectFaith: true, deferEarlyStudy: true });
    }
    return {
      status: 'APPLY',
      reply: 'All clear, Hennie — I\'ve adapted your schedule and family recovery plan right away. Rest well!',
      actions: acts
    };
  }

  /* ==========================================================================
     4. LIVE GEMINI MULTI-TURN AGENT (`CLARIFY` -> `APPLY`) + SPOKEN REPLY
     ========================================================================== */

  function speakReplyIfNeeded(replyText, viaMic) {
    var shouldSpeak = prefs.voiceMode === 'always' || (prefs.voiceMode === 'auto' && viaMic);
    if (!shouldSpeak) return;
    var clean = String(replyText || '').replace(/[*_#`]+/g, '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (TELC.VoiceHubV2452 && typeof TELC.VoiceHubV2452.speakEnglish === 'function') {
      TELC.VoiceHubV2452.speakEnglish(clean);
    }
  }

  function sendUserMessage(rawText, viaMic) {
    var txt = String(rawText != null ? rawText : agent.draft).trim();
    if (!txt || agent.busy) return;

    agent.draft = '';
    agent.messages.push({
      id: 'u_' + Date.now(),
      role: 'user',
      text: txt,
      viaMic: Boolean(viaMic)
    });
    notifyUi();

    /* Offline / No-Key Path */
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey()) || typeof TELC.callAI !== 'function') {
      var offOut = runOfflineConciergeTurn(txt);
      finalizeAgentDecision(offOut, Boolean(viaMic));
      return;
    }

    agent.busy = true;
    notifyUi();

    var baseIso = getActiveBaseIso();
    var tomIso = shiftIso(baseIso, 1);
    var todayCtx = (TELC.LifeContext && TELC.LifeContext.getContext) ? TELC.LifeContext.getContext(baseIso) : null;
    var tomCtx = (TELC.LifeContext && TELC.LifeContext.getContext) ? TELC.LifeContext.getContext(tomIso) : null;

    var recentTurns = agent.messages.filter(function (m) { return m.role === 'user' || m.role === 'ai'; }).slice(-8).map(function (m) {
      return (m.role === 'user' ? 'Hennie: ' : 'Concierge: ') + m.text;
    }).join('\n');

    var sys = [
      'You are the Standfest Conversational AI Life & Schedule Concierge for Hennie (42yo Christian husband to Christelle, dad of Juandré 12y, Divan 8y & baby Daniel 5m, engineer/electrician & German learner in Bremen-Burglesum).',
      'Today is ' + baseIso + ' (' + ((todayCtx && todayCtx.summaryBadge) || 'active day') + '). Tomorrow is ' + tomIso + ' (' + ((tomCtx && tomCtx.summaryBadge) || 'next day') + ').',
      'RULES:',
      '1. CLARIFY FIRST IF AMBIGUOUS: If Hennie mentions running late without an approximate start time, OR says "Juandré or I am sick" without specifying who is sick / how much study to defer, set "status":"CLARIFY" and ask 1-2 short, warm, direct questions (<45 words total). Do NOT guess or apply actions yet!',
      '2. AUTO-APPLY ONCE CLEAR: Once Hennie\'s intent and key details are clear, set "status":"APPLY", give a warm 1-sentence confirmation in "reply", and populate "actions" using ONLY these exact action schemas:',
      '   - {"type":"set_family_mode","date":"today"|"tomorrow"|"YYYY-MM-DD","mode":"sick"|"holiday"|"rainy"|"survival"|"guests"|"normal","sickWho":"kid"|"baby"|"parent"|"both"}',
      '   - {"type":"late_start","date":"today"|"tomorrow"|"YYYY-MM-DD","startHm":"HH:MM","protectFaith":true,"deferEarlyStudy":true}',
      '   - {"type":"set_day_preset","date":"today"|"tomorrow"|"YYYY-MM-DD","preset":"disrupted"|"holiday"|"standard"|"allin"|"sunday"|"work_std"}',
      '   - {"type":"defer_study_to_rollover","date":"today"|"tomorrow"|"YYYY-MM-DD","scope":"morning_study"|"all_study"}',
      '   - {"type":"add_reminder","date":"today"|"tomorrow"|"YYYY-MM-DD","text":"short actionable reminder e.g. Send German Krankmeldung if school day"}',
      '3. Note on school holidays: If the target day is already on school vacation/weekend, do NOT add a school Krankmeldung reminder.',
      'Return ONLY valid JSON: {"status":"CLARIFY"|"APPLY","reply":"warm concise message","actions":[...]}'
    ].join('\n');

    TELC.callAI({
      taskId: 'sf51-concierge',
      expectJson: true,
      temp: 0.3,
      maxTokens: 900,
      system: sys,
      prompt: 'Conversation so far:\n' + recentTurns + '\n\nRespond with JSON:'
    }, function (js, err) {
      agent.busy = false;
      if (!js || typeof js !== 'object' || !js.reply || err) {
        var fb = runOfflineConciergeTurn(txt);
        finalizeAgentDecision(fb, Boolean(viaMic));
        return;
      }
      finalizeAgentDecision(js, Boolean(viaMic));
    });
  }

  function finalizeAgentDecision(decision, viaMic) {
    var replyTxt = String((decision && decision.reply) || 'Got it — how would you like me to adjust today or tomorrow?').trim();
    agent.messages.push({
      id: 'a_' + Date.now(),
      role: 'ai',
      text: replyTxt
    });

    if (decision && decision.status === 'APPLY' && Array.isArray(decision.actions) && decision.actions.length) {
      var receipt = executeConciergeActions(decision.actions);
      if (receipt) {
        agent.messages.push({
          id: 'r_' + Date.now(),
          role: 'receipt',
          snapId: receipt.snapId,
          bullets: receipt.bullets,
          undone: false
        });
        TELC.showToast('🤖 Schedule & Status Adapted!', receipt.bullets.length + ' update(s) applied • Tap ↩ Undo All anytime.', false);
      }
    }

    notifyUi();
    speakReplyIfNeeded(replyTxt, viaMic);
  }

  /* ==========================================================================
     5. VOICE DICTATION (`🎙️`) INTO CONCIERGE (`en-ZA` / `en-GB` / `en-US`)
     ========================================================================== */

  function toggleConciergeMic() {
    if (agent.recOn && agent.sr) {
      try { agent.sr.stop(); } catch (e) {}
      agent.recOn = false;
      notifyUi();
      return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      TELC.showToast('🎙️ Browser Mic Unavailable', 'Type your message below — AI can still reply in spoken voice!', false);
      return;
    }
    var sr = new SR();
    var vId = (TELC.VoiceHubV2452 && TELC.VoiceHubV2452.getPrefs && TELC.VoiceHubV2452.getPrefs().conciergeVoiceId) || '';
    sr.lang = /ZA/i.test(vId) ? 'en-ZA' : 'en-GB';
    sr.interimResults = false;
    sr.maxAlternatives = 1;
    agent.sr = sr;
    agent.recOn = true;
    notifyUi();

    sr.onresult = function (ev) {
      agent.recOn = false;
      var transcript = ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript;
      if (transcript && transcript.trim()) {
        sendUserMessage(transcript.trim(), true);
      } else {
        notifyUi();
      }
    };
    sr.onerror = function () {
      agent.recOn = false;
      notifyUi();
    };
    sr.onend = function () {
      if (agent.recOn) {
        agent.recOn = false;
        notifyUi();
      }
    };
    try {
      sr.start();
      TELC.showToast('🎙️ Listening…', 'Tell your Concierge what changed today or tomorrow.', false);
    } catch (e) {
      agent.recOn = false;
      notifyUi();
    }
  }

  /* ==========================================================================
     6. RENDERABLE CONCIERGE PANEL HTML & DAILY COMMAND `🤖 Adapt Day` TRIGGER
     ========================================================================== */

  function getVoiceModeLabel() {
    if (prefs.voiceMode === 'always') return '🔊 Always Speak';
    if (prefs.voiceMode === 'mute') return '🔇 Muted';
    return '🔊 Auto-Voice';
  }

  function renderConciergePanelHtml() {
    var msgHtml = agent.messages.map(function (m) {
      if (m.role === 'user') {
        return '<div class="ml-6 rounded-xl bg-indigo-600 text-white p-2.5 text-xs font-semibold leading-snug shadow-xs">' +
          (m.viaMic ? '🎙️ ' : '') + esc(m.text) +
        '</div>';
      }
      if (m.role === 'receipt') {
        return '<div class="rounded-xl border-2 ' + (m.undone ? 'bg-slate-100 border-slate-300 text-slate-500' : 'bg-emerald-50 border-emerald-400 text-emerald-950') + ' p-2.5 space-y-1.5 text-xs">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<strong class="font-black text-[11px]">' + (m.undone ? '↩ ROLLED BACK' : '✅ AUTO-ADAPTED (Snapshot Saved)') + '</strong>' +
            (!m.undone && agent.snapshots[m.snapId]
              ? '<button type="button" data-act="sf51-undo" data-snap="' + esc(m.snapId) + '" class="px-2 py-0.5 rounded-lg bg-white border border-emerald-400 text-[10.5px] font-extrabold text-emerald-950 hover:bg-rose-50 hover:text-rose-800">↩ Undo All</button>'
              : '') +
          '</div>' +
          '<ul class="list-disc pl-4 space-y-0.5 text-[11px] font-semibold">' +
            (m.bullets || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') +
          '</ul>' +
        '</div>';
      }
      return '<div class="mr-4 rounded-xl bg-white border border-slate-200 p-2.5 text-xs text-slate-800 space-y-1 leading-snug shadow-xs">' +
        '<div class="flex items-center justify-between text-[10px] font-extrabold text-indigo-700">' +
          '<span>🤖 Standfest Concierge</span>' +
          '<button type="button" data-act="sf51-speak-msg" data-txt="' + esc(m.text) + '" class="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-indigo-100 text-slate-700" title="Speak reply aloud">🔊</button>' +
        '</div>' +
        '<div class="whitespace-pre-line">' + esc(m.text) + '</div>' +
      '</div>';
    }).join('');

    if (agent.busy) {
      msgHtml += '<div class="mr-6 rounded-xl bg-indigo-50 border border-indigo-200 p-2.5 text-xs font-bold text-indigo-900 animate-pulse">🤖 Checking your schedule &amp; holidays…</div>';
    }

    var showStarterChips = agent.messages.length <= 2 && !agent.busy;
    var chipsHtml = !showStarterChips ? '' :
      '<div class="flex flex-wrap gap-1 pt-0.5">' +
        '<button type="button" data-act="sf51-chip" data-q="I\'ll be running very late tomorrow morning, and Juandré or I might be sick today." class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-950 text-[10.5px] font-bold text-left">💬 "Running late tomorrow + sick today"</button>' +
        '<button type="button" data-act="sf51-chip" data-q="Rough night with baby Daniel — switch today to survival pace and push morning German to Rollover." class="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-[10.5px] font-bold text-left">👶 "Rough baby night → survival"</button>' +
      '</div>';

    return '<div class="p-3 space-y-2.5 text-xs">' +
      '<div class="flex items-center justify-between gap-2 text-[10.5px]">' +
        '<span class="font-semibold text-slate-500">Clarifies first &bull; Auto-adapts &bull; Pure Study Pace</span>' +
        '<div class="flex items-center gap-1.5 shrink-0">' +
          '<button type="button" data-act="sf51-voice-mode" class="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 font-extrabold text-slate-700" title="Auto-speaks when you use mic; silent when typing">' + esc(getVoiceModeLabel()) + '</button>' +
          '<button type="button" data-act="sf51-reset" class="font-extrabold text-indigo-700 hover:underline">↺ Reset</button>' +
        '</div>' +
      '</div>' +
      '<div id="sf51-chat-scroll" class="space-y-2 max-h-[245px] overflow-y-auto pr-0.5">' + msgHtml + '</div>' +
      chipsHtml +
      '<div class="flex gap-1.5 pt-1.5 border-t border-slate-200">' +
        '<input id="sf51-msg-in" type="text" value="' + esc(agent.draft) + '" data-no-stt="1" autocomplete="off" placeholder="Speak or type e.g. \'Running late tomorrow, Juandré sick\'…" class="in flex-1 !py-1.5 !px-2.5 !text-xs font-semibold" />' +
        '<button type="button" data-act="sf51-mic" class="' + (agent.recOn ? 'br animate-pulse' : 'ba') + ' !py-1.5 !px-2.5 !text-xs font-extrabold shrink-0" title="Speak to AI Concierge">' + (agent.recOn ? '⏹' : '🎙️') + '</button>' +
        '<button type="button" data-act="sf51-send" class="bp !py-1.5 !px-3 !text-xs font-extrabold shrink-0">Send</button>' +
      '</div>' +
    '</div>';
  }

  /* Inject compact `🤖 Adapt Day` button inside Daily Command Flow card (never touching 46px Phone header) */
  function injectDailyCommandConciergeTrigger() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    if (document.getElementById('sf51-cmd-adapt-btn')) return;
    var flow = document.getElementById('v234-sticky-flow');
    if (!flow) return;
    var targetRow = flow.querySelector('.flex-wrap') || flow.firstElementChild;
    if (!targetRow) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'sf51-cmd-adapt-btn';
    btn.setAttribute('data-act', 'sf51-open-concierge');
    btn.className = 'ba !py-1 !px-2.5 !text-[11px] font-extrabold shrink-0';
    btn.title = 'Speak or type to adapt today/tomorrow schedule & family status (Alt+A)';
    btn.textContent = '🤖 Adapt Day';
    targetRow.appendChild(btn);
  }

  TELC.registerActions({
    'sf51-send': function () {
      var inp = document.getElementById('sf51-msg-in');
      sendUserMessage(inp ? inp.value : agent.draft, false);
    },
    'sf51-mic': function () {
      toggleConciergeMic();
    },
    'sf51-chip': function (el) {
      var q = (el && el.getAttribute('data-q')) || '';
      if (q) sendUserMessage(q, false);
    },
    'sf51-reset': function () {
      agent.messages = [WELCOME_MSG];
      agent.offlinePending = null;
      agent.draft = '';
      notifyUi();
    },
    'sf51-voice-mode': function () {
      prefs.voiceMode = prefs.voiceMode === 'auto' ? 'always' : (prefs.voiceMode === 'always' ? 'mute' : 'auto');
      savePrefs();
      notifyUi();
      TELC.showToast('🤖 Concierge Voice: ' + getVoiceModeLabel(), prefs.voiceMode === 'auto' ? 'Speaks aloud when you use 🎙️ mic; quiet when typing.' : '', false);
    },
    'sf51-speak-msg': function (el) {
      var txt = (el && el.getAttribute('data-txt')) || '';
      if (txt && TELC.VoiceHubV2452 && typeof TELC.VoiceHubV2452.speakEnglish === 'function') {
        TELC.VoiceHubV2452.speakEnglish(txt);
      }
    },
    'sf51-undo': function (el) {
      var snapId = (el && el.getAttribute('data-snap')) || '';
      if (restoreUndoSnapshot(snapId)) {
        agent.messages.forEach(function (m) {
          if (m && m.snapId === snapId) m.undone = true;
        });
        agent.messages.push({
          id: 'u_ack_' + Date.now(),
          role: 'ai',
          text: '↩ Rolled back all changes cleanly to your previous snapshot.'
        });
        notifyUi();
        TELC.showToast('↩ All Changes Undone', 'Restored exact schedule & Family Hub snapshot.', false);
      }
    },
    'sf51-open-concierge': function () {
      if (TELC.UnifiedFloatingTools && typeof TELC.UnifiedFloatingTools.openConcierge === 'function') {
        TELC.UnifiedFloatingTools.openConcierge();
      }
    }
  });

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'sf51-msg-in') {
      agent.draft = ev.target.value;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.altKey && (ev.key === 'a' || ev.key === 'A')) {
      if (TELC.UnifiedFloatingTools && typeof TELC.UnifiedFloatingTools.openConcierge === 'function') {
        ev.preventDefault();
        TELC.UnifiedFloatingTools.openConcierge();
        return;
      }
    }
    if (ev.target && ev.target.id === 'sf51-msg-in' && ev.key === 'Enter') {
      ev.preventDefault();
      sendUserMessage(ev.target.value, false);
    }
  });

  /* __V2460_BUS_MIGRATED_51__ */
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('sf51-concierge-trigger', 55, injectDailyCommandConciergeTrigger);
  } else if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2452Mp4Hooked) {
    var prevRM = TELC.renderMain;
    var wrappedRM = function () {
      var r = prevRM.apply(TELC, arguments);
      setTimeout(injectDailyCommandConciergeTrigger, 30);
      return r;
    };
    wrappedRM._v2452Mp4Hooked = true;
    TELC.renderMain = wrappedRM;
  }

  TELC.LifeConcierge = {
    renderPanelHtml: renderConciergePanelHtml,
    sendUserMessage: sendUserMessage,
    toggleMic: toggleConciergeMic,
    setOnUiChange: function (fn) { agent.onUiChange = fn; },
    scrollChatToBottom: function () {
      var sc = document.getElementById('sf51-chat-scroll');
      if (sc) sc.scrollTop = sc.scrollHeight;
    }
  };

  setTimeout(injectDailyCommandConciergeTrigger, 70);
})();
