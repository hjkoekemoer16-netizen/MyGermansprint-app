/* =====================================================================
   MODULE 23 (v22.7.0): HIERARCHICAL SCHEDULE ENGINE, OVERRUN & RESCUE
   Locked Spec Q1–Q14: Single Scheduling Authority (TELC.DaySolver)
   ===================================================================== */
/* __V227_SOLVER_CORE__ */
/* __V234_MP1_WORK_COMMUTE_TRIP_SOLVER__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    holidayStudyOverride: {}, dayFlowCursor: {}, dayCardOrder: {}, dayBonusBlocks: {},
    dayUserCards: {}, recurringUserCards: [], dayCatchCompress: {}, lateStartDismissed: {},
    faithFamilyDevo: {}, faithEveningDevo: {},
    customDayPresets: [], dayPresetFilter: 'auto', myDaySettingsOpen: false, stickyFlowExpanded: false,
    exProtected: true, v21CompletedExpanded: true, v221Migrated: {}, v227Migrated: {}
  });

  var PRESETS = TELC.PRESETS_V221 = {
    work_std: {
      id:'work_std', cat:'work', workMode:'work_std', name:'💻 Standard Work Day (08:00–17:00)',
      desc:'06:00–22:15 • 45m C1/Fach (07:05) • Work 08:00–17:00 (60m Lunch 12:30) • Ex 17:05 • Sanctuary 18:15+',
      wakeTime:'06:00', bedTime:'22:15', breakfastTime:'06:30', breakfastMin:30,
      workStart:'08:00', workEnd:'17:00', lunchTime:'12:30', lunchMin:60,
      exerciseTime:'17:05', exerciseMin:35, exerciseMode:'Crosstrainer + Power Tower',
      dinnerTime:'18:15', dinnerMin:45, anchorMeals:true, studyMin:45, bibleMin:25, familyMin:120, napMin:0,
      churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20
    },
    work_commute: {
      id:'work_commute', cat:'work', workMode:'work_commute', name:'🚆 Train Commute + Site Work',
      desc:'04:00–21:30 • Train 04:30 (30m Faith + 60m DE + 60m Work) • Site 07:00–12:30 • Return 12:30–16:30 (+30m Anki)',
      wakeTime:'04:00', bedTime:'21:30', breakfastTime:'04:10', breakfastMin:15,
      commuteOutStart:'04:30', siteArrive:'07:00', siteLeave:'12:30', commuteHomeArrive:'16:30',
      trainFaithMin:30, trainOutGermanMin:60, trainRetGermanMin:30, studyMin:0,
      lunchTime:'12:30', lunchMin:45, exerciseTime:'16:40', exerciseMin:30, exerciseMode:'Crosstrainer + Power Tower',
      dinnerTime:'18:15', dinnerMin:45, anchorMeals:true, bibleMin:30, familyMin:140, napMin:0,
      churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:false, kindleEveMin:15, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20
    },
    work_trip: {
      id:'work_trip', cat:'work', workMode:'work_trip', name:'✈️ Business Trip (Dienstreise)',
      desc:'Overnight Hotel (📞 19:30 Family Call & Devo) or Same-Day Return • 30m Travel DE • 09:00–17:30 Client/Plant',
      tripSubType:'overnight', wakeTime:'05:30', bedTime:'22:00', breakfastTime:'05:50', breakfastMin:20,
      tripOutStart:'06:15', tripWorkStart:'09:00', tripWorkEnd:'17:30', tripRetStart:'17:30', tripRetEnd:'20:15',
      trainOutGermanMin:30, trainRetGermanMin:0, studyMin:0, tripCallTime:'19:30', tripCallMin:40,
      lunchTime:'12:30', lunchMin:45, exerciseTime:'17:40', exerciseMin:20, exerciseMode:'Light Mobility / Crosstrainer',
      dinnerTime:'18:15', dinnerMin:45, anchorMeals:true, bibleMin:20, familyMin:90, napMin:0,
      churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'19:30', famDevoMin:20
    },
    standard:  { id:'standard', cat:'sab', workMode:'none', name:'Standard Full-Time Sprint', desc:'06:30–22:15 • B 07:15 / L 12:30 / Ex 15:30 • Protected Sanctuary 18:15+', wakeTime:'06:30', bedTime:'22:15', breakfastTime:'07:15', breakfastMin:30, lunchTime:'12:30', lunchMin:45, exerciseTime:'15:30', dinnerTime:'18:15', dinnerMin:45, anchorMeals:true, studyMin:240, exerciseMin:45, exerciseMode:'Crosstrainer + Power Tower', bibleMin:30, familyMin:150, napMin:0, churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 },
    holiday:   { id:'holiday', cat:'sab', workMode:'none', name:'Holiday / Family Priority', desc:'07:00–22:15 • 75m Morning Study (<12:45) • Ex 15:30 • Sanctuary 18:00+', wakeTime:'07:00', bedTime:'22:15', breakfastTime:'08:00', breakfastMin:40, lunchTime:'12:45', lunchMin:60, exerciseTime:'15:30', dinnerTime:'18:00', dinnerMin:60, anchorMeals:true, studyMin:75, exerciseMin:30, exerciseMode:'Family Walk / Bike', bibleMin:30, familyMin:270, napMin:0, churchSlot:'early', postLunchBoys:true, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 },
    sunday:    { id:'sunday', cat:'sab', workMode:'none', name:'Sunday Church & Family Rest', desc:'Church (07:30 / 10:30 / Off) • Max 120m Study • Protected Sanctuary 18:00+', wakeTime:'06:45', bedTime:'22:15', breakfastTime:'07:00', breakfastMin:25, lunchTime:'12:30', lunchMin:45, exerciseTime:'15:30', dinnerTime:'18:00', dinnerMin:50, anchorMeals:true, studyMin:120, exerciseMin:30, exerciseMode:'Family Walk / Mobility', bibleMin:25, familyMin:240, napMin:0, churchSlot:'early', postLunchBoys:true, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 },
    disrupted: { id:'disrupted', cat:'sab', workMode:'none', name:'Disrupted 5-Month-Old Night', desc:'07:30–22:00 (+60m) • +25m Nap • 150m Study • Ex 15:30 • Sanctuary 18:15+', wakeTime:'07:30', bedTime:'22:00', breakfastTime:'08:00', breakfastMin:30, lunchTime:'12:30', lunchMin:45, exerciseTime:'15:30', dinnerTime:'18:15', dinnerMin:45, anchorMeals:true, studyMin:150, exerciseMin:30, exerciseMode:'Light Mobility / Crosstrainer', bibleMin:30, familyMin:150, napMin:25, churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:15, eveDevoMin:10, famDevoTime:'20:00', famDevoMin:20 },
    allin:     { id:'allin', cat:'sab', workMode:'none', name:'All-In High-Output Day', desc:'06:30–22:15 • 360m (6h) Pre-Dinner Study • Ex 15:30 • Sanctuary 18:30+', wakeTime:'06:30', bedTime:'22:15', breakfastTime:'07:15', breakfastMin:30, lunchTime:'12:30', lunchMin:45, exerciseTime:'15:30', dinnerTime:'18:30', dinnerMin:45, anchorMeals:true, studyMin:360, exerciseMin:45, exerciseMode:'Crosstrainer + Power Tower', bibleMin:30, familyMin:150, napMin:0, churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 }
  };

  function findCustomPreset(pid) {
    if (!pid || !TELC.state || !Array.isArray(TELC.state.customDayPresets)) return null;
    return TELC.state.customDayPresets.filter(function (p) { return p && !p.deleted && p.id === pid; })[0] || null;
  }

  var KT = (TELC.kit && TELC.kit.time) || null;
  function hm2m(hm) { return KT ? KT.hm2m(hm) : ((parseInt(String(hm || '06:30').split(':')[0], 10) || 0) * 60 + (parseInt(String(hm || '06:30').split(':')[1], 10) || 0)); }
  function m2hm(m) { return KT ? KT.m2hm(m) : '06:30'; }
  function m2hmLabel(m) { return KT ? KT.m2hmLabel(m) : m2hm(m); }
  function getTodayId() { return KT ? KT.todayIso() : new Date().toISOString().slice(0, 10); }
  function getNowMin() { return KT ? KT.nowMin() : (new Date().getHours() * 60 + new Date().getMinutes()); }
  function getSnapNowMin() { return KT ? KT.snapNowMin() : (Math.round(getNowMin() / 5) * 5); }
  function baseId(bid) { return String(bid || '').replace(/__part2$/, ''); }
  function isoWeekday(iso) { return KT ? KT.isoWeekday(iso) : 1; }
  function isSundayDate(iso, d) { return (d && typeof d.isSunday === 'boolean') ? d.isSunday : isoWeekday(iso) === 0; }

  function getOvMap(dayId, create) {
    if (!TELC.state.dayBlockOverrides) TELC.state.dayBlockOverrides = {};
    if (!TELC.state.dayBlockOverrides[dayId] && create) TELC.state.dayBlockOverrides[dayId] = {};
    return TELC.state.dayBlockOverrides[dayId] || {};
  }
  function getOv(dayId, bid, create) {
    var m = getOvMap(dayId, create);
    if (!m[bid] && create) m[bid] = {};
    return m[bid] || {};
  }

  function migrateDay(dayId) {
    var st = TELC.state; if (!dayId) return;
    st.dayUserCards = st.dayUserCards || {};
    if (st.v227Migrated && st.v227Migrated[dayId]) return;
    st.v227Migrated = st.v227Migrated || {};
    var list = Array.isArray(st.dayUserCards[dayId]) ? st.dayUserCards[dayId].slice() : [], seen = {};
    list.forEach(function (x) { if (x && x.id) seen[x.id] = 1; });
    [st.dayBonusBlocks && st.dayBonusBlocks[dayId], st.dayCustomBreaks && st.dayCustomBreaks[dayId], st.v19ExtraBlocks && st.v19ExtraBlocks[dayId]].forEach(function (arr) {
      (arr || []).forEach(function (b) {
        if (!b || !b.id || seen[b.id] || /^v20_(teach|drill|vocab)_daily_/.test(b.id)) return;
        seen[b.id] = 1;
        var k = b.kind || 'break', ct = k === 'break' ? 'BUFFER_BREAK' : k === 'appt' ? 'HARD_ANCHOR' : k === 'task' ? (b.targetStartMin != null ? 'SOFT_ANCHOR' : 'FLOATING') : 'STUDY_MODULE';
        list.push({ id:b.id, cardType:ct, kind:k, title:b.title||'Added Block', detail:b.sub||b.detail||'', dur:Math.max(5, Number(b.dur)||20), targetStartMin:typeof b.targetStartMin==='number'?b.targetStartMin:null, priority:ct==='BUFFER_BREAK'?1:ct==='HARD_ANCHOR'?7:4, pos:k==='break'?'next':'end', targetTab:b.targetTab||'', targetUnitId:b.targetUnitId||'' });
      });
    });
    if (list.length) st.dayUserCards[dayId] = list;
    st.v227Migrated[dayId] = true;
  }

  function ensureDayCfg(d) {
    var st = TELC.state, isSun = isSundayDate(d.id, d), wd = isoWeekday(d.id);
    var examIso = (st && st.examDate) || '2027-01-16';
    var isPostExam = Boolean(d && d.id > examIso);
    var defKey = d.isHoliday ? 'holiday'
      : (isSun && !d.isExamDay ? 'sunday'
      : (isPostExam ? (wd >= 1 && wd <= 5 ? 'work_std' : 'holiday') : 'standard'));
    if (!st.dayConfigs[d.id]) st.dayConfigs[d.id] = Object.assign({}, PRESETS[defKey]);
    var c = st.dayConfigs[d.id];
    var custP = findCustomPreset(c.id);
    var inferredWm = c.workMode || (PRESETS[c.id] && PRESETS[c.id].workMode) || (custP && custP.cfg && custP.cfg.workMode) || 'none';
    c.workMode = inferredWm;
    var base = PRESETS[c.id] || (custP && custP.cfg) || (inferredWm !== 'none' ? PRESETS[inferredWm] : null) || PRESETS[defKey];
    [
      'churchSlot','postLunchMin','kindleEveMin','eveDevoMin','famDevoTime','famDevoMin','exerciseTime',
      'workStart','workEnd','commuteOutStart','siteArrive','siteLeave','commuteHomeArrive',
      'trainFaithMin','trainOutGermanMin','trainRetGermanMin',
      'tripSubType','tripOutStart','tripWorkStart','tripWorkEnd','tripRetStart','tripRetEnd','tripCallTime','tripCallMin'
    ].forEach(function (k) {
      if (c[k] === undefined && base && base[k] !== undefined) c[k] = base[k];
    });
    /* Guarantee clean fallbacks whenever user switches workMode dynamically inside My Day Settings */
    if (c.workStart === undefined) c.workStart = '08:00';
    if (c.workEnd === undefined) c.workEnd = '17:00';
    if (c.commuteOutStart === undefined) c.commuteOutStart = '04:30';
    if (c.siteArrive === undefined) c.siteArrive = '07:00';
    if (c.siteLeave === undefined) c.siteLeave = '12:30';
    if (c.commuteHomeArrive === undefined) c.commuteHomeArrive = '16:30';
    if (c.trainFaithMin === undefined) c.trainFaithMin = 30;
    if (c.trainOutGermanMin === undefined) c.trainOutGermanMin = c.workMode === 'work_trip' ? 30 : 60;
    if (c.trainRetGermanMin === undefined) c.trainRetGermanMin = c.workMode === 'work_commute' ? 30 : 0;
    if (c.tripSubType === undefined) c.tripSubType = 'overnight';
    if (c.tripOutStart === undefined) c.tripOutStart = '06:15';
    if (c.tripWorkStart === undefined) c.tripWorkStart = '09:00';
    if (c.tripWorkEnd === undefined) c.tripWorkEnd = '17:30';
    if (c.tripRetStart === undefined) c.tripRetStart = '17:30';
    if (c.tripRetEnd === undefined) c.tripRetEnd = '20:15';
    if (c.tripCallTime === undefined) c.tripCallTime = '19:30';
    if (c.tripCallMin === undefined) c.tripCallMin = 40;
    if (typeof c.postLunchBoys !== 'boolean') c.postLunchBoys = Boolean(c.workMode === 'none' && (d.isHoliday || isSun || (d.isLifeOnly && !isPostExam)));
    if (typeof c.kindleEveOn !== 'boolean') c.kindleEveOn = (c.workMode !== 'work_commute');
    return c;
  }

  /* __V221_MULTI_LINKS__ */
  var SUB_LBLS = {
    teachermode:'👩‍🏫 AI Teacher →', mockexams:'🏛️ Mock Exam →', vgm:'📘 Visual Maps →', grammar:'⚡ Grammar →',
    verbs:'🔥 Verbs →', sentbuilder:'🧱 Sentences →', vocab:'🎨 Vocab →', lessons:'🧩 SB Lessons →',
    cloze:'🧪 Cloze →', drills:'🛠️ 7 Cards →', write:'✍️ Briefe →', oral:'🎙️ Oral →', corrections:'🔧 Vault →', roadmap:'🗺️ Roadmap →'
  };
  function buildCardLinks(b, d, wk) {
    /* Q10(B): Merged Protected Evening Sanctuary Card exposes BOTH Family and 20:00 Faith shortcuts */
    if (b && b.id === 'fam_eve_sanctuary') {
      return [
        { tab:'family', sub:'', lbl:'👨‍👩‍👦‍👦 Family →', uid:'', oral:'', diag:'', fsec:'' },
        { tab:'faith', sub:'', lbl:'✝️ 20:00 Family Devo →', uid:'', oral:'', diag:'', fsec:'faith-sec-family' }
      ];
    }
    if (!b || !b.jTab || b.jTab === 'command') return [];
    var out = [], seen = {};
    function add(tab, sub, lbl, ex) {
      ex = ex || {}; var k = tab + ':' + (sub||'') + ':' + (ex.oral||'') + ':' + (ex.diag||'') + ':' + (ex.fsec||'');
      if (seen[k]) return; seen[k] = true;
      out.push({ tab:tab, sub:sub||'', lbl:lbl, uid:ex.uid||'', oral:ex.oral||'', diag:ex.diag||'', fsec:ex.fsec||'' });
    }
    if (!b.isStudy && !b.isKindleEve) {
      if (b.jTab === 'faith') {
        var fm = { faith:['faith-sec-morning','☀️ Morning Faith →'], church:['faith-sec-morning','⛪ Faith →'], faith_eve_devo:['faith-sec-evening','🌙 Evening Prayer →'] }[b.id] || ['faith-sec-morning', b.jLbl||'Faith →'];
        add('faith', '', fm[1], { fsec:fm[0] }); return out;
      }
      add(b.jTab, b.jSub, b.jLbl, { uid:b.targetUnitId });
      if (b.id === 'exercise' && /Family/i.test(b.title||'')) add('family', '', 'Family →');
      return out;
    }
    var topW = (wk && wk.ranked && wk.ranked[0]) || null, secW = (wk && wk.ranked && wk.ranked[1]) || null;
    var txt = (b.title||'') + ' | ' + (b.detail||'') + (baseId(b.id) === 'study_out1' && d ? (' | ' + (d.mockLabel||'') + ' | ' + (d.note||'')) : '');
    if (/Diagnostic/i.test(txt)) add('study', 'teachermode', '🩺 Diagnostic →', { diag:'1' });
    if (/Diagnostic|Mock|Test\s*[123]|WRITTEN EXAM|Bonus\s*0\d/i.test(txt)) add('study', 'mockexams', '🏛️ Mock Exam →');
    if (baseId(b.id) === 'study_teach') {
      add('study', 'teachermode', '👩‍🏫 Teacher →', { uid:b.targetUnitId || (topW && topW.target.unitId) || 'b1_u1' });
      if (topW && topW.target && topW.target.sub) add('study', topW.target.sub, SUB_LBLS[topW.target.sub] || '🎯 Weakness →');
    } else if (baseId(b.id) === 'study_drill') {
      if (topW && topW.target && topW.target.sub) add('study', topW.target.sub, SUB_LBLS[topW.target.sub] || '🎯 Top Drill →');
      if (secW && secW.target && secW.target.sub) add('study', secW.target.sub, SUB_LBLS[secW.target.sub] || '🎯 2nd Drill →');
    } else if (b.isKindleEve) { add('study', 'oral', '📖 Stories →', { oral:'stories' }); add('study', 'roadmap', '🗺️ Story Log →'); }
    else if (b.jSub) add(b.jTab, b.jSub, SUB_LBLS[b.jSub] || b.jLbl, { uid:b.targetUnitId });
    if (/Brief|Written|Write|Leitpunkte/i.test(txt)) add('study', 'write', '✍️ Briefe →');
    if (/\bOral\b|Speaking|Teil\s*1|Redemittel/i.test(txt)) add('study', 'oral', '🎙️ Oral →');
    if (/Story|Stories|Kindle|Retell/i.test(txt)) add('study', 'oral', '📖 Story Retell →', { oral:'stories' });
    if (/Grammar|Cases|Akkusativ|Dativ|Adjective|Konjunktiv|Passive/i.test(txt)) add('study', 'grammar', '⚡ Grammar →');
    if (/Verb|Perfekt|Präteritum|Modal|Conjugat|Separable|Reflexive/i.test(txt)) add('study', 'verbs', '🔥 Verbs →');
    if (/Sentence|Word Order|Inversion|Nebensatz|Connector|&\s*Flow/i.test(txt)) add('study', 'sentbuilder', '🧱 Sentences →');
    if (/Sprachbausteine|Signal|\b110\b/i.test(txt)) add('study', 'lessons', '🧩 SB Lessons →');
    if (/Cloze|Preposition|Nomen-Verb/i.test(txt)) add('study', 'cloze', '🧪 Cloze →');
    if (/7 Repair|Repair Cards/i.test(txt)) add('study', 'drills', '🛠️ 7 Cards →');
    if (/Visual Map|Mind Map|\bMaps?\b|#\d+/i.test(txt)) add('study', 'vgm', '📘 Visual Maps →');
    if (/Vocab|5-Color|Gender|Noun/i.test(txt)) add('study', 'vocab', '🎨 Vocab →');
    if (/Vault|Correction|active repairs|Weakness|Flagged/i.test(txt)) add('study', 'corrections', '🔧 Vault →');
    return out;
  }

  /* Materialize Today's Single + Recurring (Daily/Weekly) User Appointments, Tasks & Breaks (Q13:B) */
  function collectUserCardsForDay(dayId) {
    var st = TELC.state, out = [], wd = isoWeekday(dayId);
    ((st.dayUserCards && st.dayUserCards[dayId]) || []).forEach(function (u) {
      if (u && u.id && !u.deleted) out.push(Object.assign({ repeat:'once', sourceId:u.id }, u));
    });
    (st.recurringUserCards || []).forEach(function (rc) {
      if (!rc || !rc.id || rc.deleted) return;
      if (rc.startDate && dayId < rc.startDate) return;
      if (rc.repeat === 'weekly' && Number(rc.weekday) !== wd) return;
      var ex = (rc.exceptions && rc.exceptions[dayId]) || null;
      if (ex && ex.skipped) return;
      var inst = Object.assign({}, rc, ex || {}, { id:rc.id, sourceId:rc.id, isRecurring:true });
      out.push(inst);
    });
    return out;
  }

  /* =====================================================================
     CORE 3-STAGE HIERARCHICAL PIPELINE (Q1–Q14)
     ===================================================================== */
  /* __V238_MP1_SOLVER_ORDER_AND_START_NOW__ */
  function buildPreWindows(floorMin, cutoffMin, locked, pad) {
    var wins = [], cur = floorMin;
    locked.forEach(function (w) {
      if (w.start >= cutoffMin) return;
      if (w.end <= cur) { cur = Math.max(cur, w.end + (w.isBreak ? 0 : pad)); return; }
      if (w.start > cur) wins.push({ start:cur, end:Math.min(cutoffMin, w.start), blocker:w.title||'Hard Anchor', blockerEnd:w.end, blockerKind:w.kind||'HARD_ANCHOR' });
      cur = Math.max(cur, w.end + (w.isBreak ? 0 : pad));
    });
    if (cur < cutoffMin) wins.push({ start:cur, end:cutoffMin, blocker:'Protected Family Wall (' + m2hm(cutoffMin) + ')', blockerEnd:cutoffMin, blockerKind:'WALL' });
    return wins;
  }

  function handleHardAnchorCollisions(queue, locked, bounds) {
    var gap = bounds.gapMin, cutoff = bounds.cutoffMin, floorMin = bounds.flowFloorMin;
    /* Q5(A): BUFFER_BREAK absorbs adjacent transition gaps (0m extra gap cost!) */
    var demandOf = function (list, g) {
      return list.reduce(function (s, c, idx) {
        var nextIsBrk = list[idx + 1] && list[idx + 1].cardType === 'BUFFER_BREAK';
        var pad = (c.cardType === 'BUFFER_BREAK' || nextIsBrk) ? 0 : g;
        return s + c.dur + pad;
      }, 0);
    };

    var wins = buildPreWindows(floorMin, cutoff, locked, gap);
    var cap = wins.reduce(function (s, w) { return s + Math.max(0, w.end - w.start); }, 0);
    var dem = demandOf(queue, gap);
    var droppedBreaks = [];

    if (bounds.allowCompress !== false) {
      /* Step A1: Shrink transition gaps (20/15/10 -> 5 -> 0m) when total day demand exceeds capacity */
      if (dem > cap && gap > 5) { gap = 5; wins = buildPreWindows(floorMin, cutoff, locked, 5); cap = wins.reduce(function (s, w) { return s + Math.max(0, w.end - w.start); }, 0); dem = demandOf(queue, 5); }
      if (dem > cap && gap > 0) { gap = 0; wins = buildPreWindows(floorMin, cutoff, locked, 0); cap = wins.reduce(function (s, w) { return s + Math.max(0, w.end - w.start); }, 0); dem = demandOf(queue, 0); }

      /* Step A2: Shrink BUFFER_BREAK cards down to 5m minimum FIRST (Q5:A) */
      if (dem > cap) {
        var over = dem - cap;
        queue.forEach(function (c) {
          if (over <= 0 || c.cardType !== 'BUFFER_BREAK') return;
          var cut = Math.min(over, Math.max(0, c.dur - 5));
          if (cut > 0) { c.dur -= cut; c.compressed = true; over -= cut; }
        });
        dem = demandOf(queue, gap);
      }

      /* Step A3: Drop BUFFER_BREAKs to OVERRUN before compressing German STUDY_MODULEs (Q5:A, Q6) */
      if (dem > cap) {
        var kept = [];
        queue.forEach(function (c) {
          if (dem > cap && c.cardType === 'BUFFER_BREAK') {
            c.status = 'OVERRUN'; c.deferred = true; c.overrunReason = 'Buffer Break yielded to fit core tasks before ' + m2hm(cutoff);
            droppedBreaks.push(c); dem -= c.dur;
          } else kept.push(c);
        });
        queue = kept;
      }

      /* Step A4: Proportionally compress scalable STUDY_MODULEs toward 20m floor ONLY if total pre-18:15 capacity is still exceeded (Q6.1:B) */
      if (dem > cap) {
        var needCut = dem - cap;
        var scalables = queue.filter(function (c) { return c.scalable && !c.hasDurOverride; });
        var maxShrink = scalables.reduce(function (s, c) { return s + Math.max(0, c.dur - (c.floorDur || 20)); }, 0);
        if (maxShrink > 0) {
          var ratio = Math.min(1, needCut / maxShrink);
          scalables.forEach(function (c) {
            var fl = c.floorDur || 20, room = Math.max(0, c.dur - fl);
            var cut = Math.min(room, Math.ceil((room * ratio) / 5) * 5);
            if (cut > 0) { c.dur -= cut; c.compressed = true; }
          });
        }
      }
    }
    bounds.effGapMin = gap;

    /* Step B: Sequential Window Packing, <=30m SOFT_ANCHOR Collision Pull & Split-Before-Shrink */
    var placed = [], unplaced = queue.slice();
    var fitsMaxEnd = function (c, endMin) { return !(c.maxEndMin && endMin > c.maxEndMin); };

    for (var wi = 0; wi < wins.length && unplaced.length > 0; wi++) {
      var win = wins[wi], cur = win.start, lastWasBreak = false, guard = 0;
      while (cur + 5 <= win.end && unplaced.length > 0 && guard++ < 95) {
        var padBefore = lastWasBreak ? 0 : (cur > win.start ? gap : 0);
        var effCur = Math.min(win.end, cur + padBefore);
        var avail = win.end - effCur;
        if (avail < 5) break;

        /* Q3 Scenario 2(B): Check if any SOFT_ANCHOR is due now OR collides with the Hard Anchor right after win.end.
           v23.8 Shuffle Rule: When user has an explicit card order (`hasExplicitOrder`), never jump `si > 0` ahead of `unplaced[0]`! */
        var softIdx = -1;
        for (var si = 0; si < unplaced.length; si++) {
          if (bounds.hasExplicitOrder && si > 0) break;
          var sc = unplaced[si];
          if (sc.cardType !== 'SOFT_ANCHOR' || typeof sc.targetStartMin !== 'number') continue;
          var dueNow = (sc.targetStartMin <= effCur + 10 && sc.dur <= avail);
          var collidesNext = (win.blockerKind === 'HARD_ANCHOR' && sc.targetStartMin < (win.blockerEnd || win.end) && (sc.targetStartMin + sc.dur) > win.end);
          if (dueNow) { softIdx = si; break; }
          if (collidesNext && sc.dur <= avail) {
            var pulledStart = win.end - sc.dur;
            if (pulledStart >= effCur && (sc.targetStartMin - pulledStart) <= 30) {
              sc._pulledStart = pulledStart; softIdx = si; break;
            }
          }
        }

        var pIdx = softIdx !== -1 ? softIdx : 0;
        var cand = unplaced[pIdx];
        if (cand.cardType === 'BUFFER_BREAK') { effCur = cur; avail = win.end - effCur; }

        /* Q14(A): Holiday Morning Study cap (before Lunch 12:45) */
        if (!fitsMaxEnd(cand, effCur + Math.min(cand.dur, 20))) {
          cand.status = 'OVERRUN'; cand.deferred = true; cand.overrunReason = 'Holiday study capped before Lunch (' + m2hm(cand.maxEndMin) + ')';
          droppedBreaks.push(unplaced.splice(pIdx, 1)[0]);
          continue;
        }

        /* Q3 Scenario 1(A): SOFT_ANCHOR holds targetStartMin floor when earlier cards finish early.
           v23.8 Fix: ONLY pre-fill with cards already ordered BEFORE `pIdx` (`fi < pIdx`), NEVER yanking afternoon Vocab (`fi > pIdx`) ahead of Breakfast! */
        var targetS = cand._pulledStart != null ? cand._pulledStart : cand.targetStartMin;
        if (cand.cardType === 'SOFT_ANCHOR' && typeof targetS === 'number' && targetS > effCur + 5) {
          var gapPreSoft = targetS - effCur, fillIdx = -1;
          var canFillNow = !bounds.isToday || effCur >= (bounds.nowSnapMin || 0) - 5;
          if (canFillNow) {
            for (var fi = 0; fi < pIdx; fi++) {
              var fc = unplaced[fi];
              if (fc.cardType === 'SOFT_ANCHOR') continue;
              var need = (fc.cardType === 'BUFFER_BREAK' ? 5 : fc.dur) + (fc.cardType === 'BUFFER_BREAK' ? 0 : gap);
              if (need <= gapPreSoft && fitsMaxEnd(fc, effCur + fc.dur)) { fillIdx = fi; break; }
            }
          }
          if (fillIdx !== -1) { pIdx = fillIdx; cand = unplaced[pIdx]; if (cand.cardType === 'BUFFER_BREAK') { effCur = cur; avail = win.end - effCur; } }
          else if (targetS + cand.dur <= win.end) { effCur = targetS; avail = win.end - effCur; }
        }

        /* Case 1: Fits intact in current window */
        if (cand.dur <= avail && fitsMaxEnd(cand, effCur + cand.dur)) {
          cand.startMin = effCur; cand.endMin = effCur + cand.dur;
          if (cand._pulledStart != null) cand.pulledEarlyMin = cand.targetStartMin - effCur;
          placed.push(cand); unplaced.splice(pIdx, 1);
          cur = cand.endMin; lastWasBreak = (cand.cardType === 'BUFFER_BREAK');
          if (cand.id === 'lunch') {
            var pl = unplaced.findIndex(function (x) { return x.id === 'fam_post_lunch'; });
            if (pl > 0) unplaced.unshift(unplaced.splice(pl, 1)[0]);
          }
          continue;
        }

        /* Case 2: BUFFER_BREAK shrinks down to 5m in-place */
        if (cand.cardType === 'BUFFER_BREAK' && avail >= 5) {
          cand.dur = Math.max(5, avail); cand.compressed = true;
          cand.startMin = cur; cand.endMin = cur + cand.dur;
          placed.push(cand); unplaced.splice(pIdx, 1);
          cur = cand.endMin; lastWasBreak = true;
          continue;
        }

        /* Case 3 (Q4:A Step 1): Pack a shorter waiting card ONLY before a genuine HARD_ANCHOR on an unshuffled day, NEVER into a past clock window! */
        var packIdx = -1;
        var allowOutofOrderPack = !bounds.hasExplicitOrder && win.blockerKind === 'HARD_ANCHOR' && (!bounds.isToday || effCur >= (bounds.nowSnapMin || 0) - 5);
        if (allowOutofOrderPack) {
          for (var ki = 0; ki < unplaced.length; ki++) {
            if (ki === pIdx) continue;
            var alt = unplaced[ki], altStart = alt.cardType === 'BUFFER_BREAK' ? cur : effCur;
            var altAvail = win.end - altStart, altNeed = alt.cardType === 'BUFFER_BREAK' ? 5 : alt.dur;
            if (alt.cardType !== 'SOFT_ANCHOR' && altNeed <= altAvail && fitsMaxEnd(alt, altStart + Math.min(altAvail, alt.dur))) { packIdx = ki; break; }
          }
        }
        if (packIdx !== -1) {
          var pk = unplaced.splice(packIdx, 1)[0], ps = pk.cardType === 'BUFFER_BREAK' ? cur : effCur;
          if (pk.cardType === 'BUFFER_BREAK' && pk.dur > (win.end - ps)) { pk.dur = Math.max(5, win.end - ps); pk.compressed = true; }
          pk.startMin = ps; pk.endMin = ps + pk.dur;
          placed.push(pk); cur = pk.endMin; lastWasBreak = (pk.cardType === 'BUFFER_BREAK');
          continue;
        }

        /* Case 4 (Q4:A Step 2 + Q11): Split-Before-Shrink across Hard Anchor (Part 1/2 >=20m + Part 2/2 >=15m, independent checkboxes!) */
        var p2Id = baseId(cand.id) + '__part2';
        if (cand.cardType === 'STUDY_MODULE' && cand.allowSplit !== false && !cand.splitPart && !bounds.doneMap[p2Id] && avail >= 20 && (cand.dur - avail) >= 15 && wi + 1 < wins.length && fitsMaxEnd(cand, effCur + avail)) {
          var rem = cand.dur - avail, cleanT = cand.title.replace(/\s*\(Part \d\/\d\)$/, '');
          var part1 = Object.assign({}, cand, { dur:avail, totalSplitDur:cand.dur, splitRemDur:rem, startMin:effCur, endMin:effCur + avail, splitPart:'1/2', title:cleanT + ' (Part 1/2)' });
          cand.id = p2Id; cand.parentId = part1.id; cand.isSplitChild = true; cand.dur = rem; cand.baseDur = rem; cand.splitPart = '2/2'; cand.title = cleanT + ' (Part 2/2)';
          placed.push(part1); cur = part1.endMin;
          break;
        }

        break;
      }
    }

    unplaced.forEach(function (u) {
      u.status = 'OVERRUN'; u.deferred = true;
      u.overrunReason = 'Exceeded pre-' + m2hm(cutoff) + ' capacity (' + (wins.length ? wins[wins.length - 1].blocker : 'Protected Wall') + ')';
    });
    return { placed: placed, overrun: droppedBreaks.concat(unplaced) };
  }

  /* Stage 3 (Q6.2): Strict 1..7 Priority OVERRUN & Rescue Swap */
  function syncOverrunAndCatchUp(placed, overrun) {
    if (!overrun.length) return { placed: placed, overrun: overrun };
    overrun.sort(function (a, b) { return (b.priority || 4) - (a.priority || 4); });
    overrun.forEach(function (hi) {
      if (hi.status !== 'OVERRUN') return;
      var cands = placed.filter(function (ac) {
        return ac.status === 'ACTIVE' && ac.cardType !== 'HARD_ANCHOR' && !ac.manualAnchor && !ac.splitPart && (ac.priority || 4) < (hi.priority || 4) && ac.dur >= hi.dur && !(hi.maxEndMin && (ac.startMin + hi.dur) > hi.maxEndMin);
      }).sort(function (a, b) { return (a.priority || 4) - (b.priority || 4); });
      if (cands.length) {
        var lo = cands[0];
        hi.status = 'ACTIVE'; hi.deferred = false; delete hi.overrunReason;
        hi.startMin = lo.startMin; hi.endMin = lo.startMin + hi.dur;
        lo.status = 'OVERRUN'; lo.deferred = true; lo.overrunReason = 'Yielded slot to higher-priority (P' + hi.priority + '): ' + hi.title;
        placed.splice(placed.indexOf(lo), 1, hi);
        overrun.splice(overrun.indexOf(hi), 1, lo);
      }
    });
    return { placed: placed, overrun: overrun };
  }

  var _cache = {};
  function solve(d) {
    var st = TELC.state;
    /* __V2500_MP4_DAYSOLVER_ROUTINE_CACHE_GUARD__ */
    if (st) {
      var _did0 = (d && d.id) || (st.selectedDayId) || '';
      var _rc0 = (st.dayConfigs && _did0 && st.dayConfigs[_did0]) || {};
      var _fm0 = (st.familyHubV2451 && st.familyHubV2451.modeByDay && _did0 && st.familyHubV2451.modeByDay[_did0]) || '';
      var _rsig = [_did0, _rc0.hygieneOn, _rc0.hygieneAmMin, _rc0.choresMin, _rc0.hygienePmMin, _fm0].join('|');
      if (_cache._v2500RoutineSig !== _rsig) {
        _cache = { _v2500RoutineSig: _rsig };
      }
    }
    if (!d) d = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id:getTodayId(), label:'Today', scripture:'Psalm 103:1-5', devoTheme:'Daily Grace' };
    migrateDay(d.id);
    var c = ensureDayCfg(d), ovMap = getOvMap(d.id, false), doneM = st.dayBlocksDone[d.id] || {};
    var isSun = isSundayDate(d.id, d), holOv = Boolean(d.isHoliday && st.holidayStudyOverride && st.holidayStudyOverride[d.id]);
    var workMode = c.workMode || (PRESETS[c.id] && PRESETS[c.id].workMode) || 'none';
    var isCareerMode = (workMode === 'work_std' || workMode === 'work_commute' || workMode === 'work_trip');
    var examIso = st.examDate || '2027-01-16';
    var isPostExamDay = Boolean(d.isPostExam || d.id > examIso);
    var pauseStudyForLife = Boolean(d.isLifeOnly && !isPostExamDay && !isCareerMode);

    var isHolMode = !pauseStudyForLife && !isCareerMode && ((d.isHoliday && !holOv) || (c.id === 'holiday' && !holOv));
    var isSunMode = !pauseStudyForLife && !isCareerMode && !isHolMode && isSun && !d.isExamDay && c.id !== 'standard' && c.id !== 'allin';
    var defGapVal = isCareerMode ? 5 : 10;
    var baseGap = Object.prototype.hasOwnProperty.call(st.dayTransitionMin || {}, d.id) ? Math.max(0, Math.min(30, Number(st.dayTransitionMin[d.id]) || 0)) : defGapVal;
    var wakeMin = hm2m(c.wakeTime || (workMode === 'work_commute' ? '04:00' : workMode === 'work_trip' ? '05:30' : workMode === 'work_std' ? '06:00' : '06:30'));
    var bedMin = hm2m(c.bedTime || (workMode === 'work_commute' ? '21:30' : workMode === 'work_trip' ? '22:00' : '22:15'));
    if (bedMin <= wakeMin) bedMin += 1440;
    var cutoffMin = hm2m(c.dinnerTime || '18:15'); /* Q1(C): 18:15 Dinner begins Protected Evening Wall */
    var lunchHm = (isSun && !d.isExamDay && c.churchSlot === 'late' && hm2m(c.lunchTime||'12:30') < 785) ? '13:05' : (c.lunchTime||'12:30');
    var holStudyCap = isHolMode ? hm2m(lunchHm) : null;
    var isToday = (d.id === getTodayId()), nowM = getNowMin(), flowCur = (st.dayFlowCursor && st.dayFlowCursor[d.id]) || null;

    var wk = (typeof TELC.v19AnalyzeWeaknesses === 'function') ? TELC.v19AnalyzeWeaknesses() : { ranked:[] }, topW = (wk.ranked && wk.ranked[0]) || null;
    var hint = (typeof TELC.v19GetDayThemeHint === 'function') ? TELC.v19GetDayThemeHint(d.id) : 'C1 & Engineering Fachsprache';
    var rawSt = 0;
    if (!pauseStudyForLife) {
      if (workMode === 'work_std') rawSt = Math.max(0, c.studyMin !== undefined ? Number(c.studyMin) : 45);
      else if (workMode === 'work_commute') rawSt = Math.max(0, Number(c.trainOutGermanMin != null ? c.trainOutGermanMin : 60)) + Math.max(0, Number(c.trainRetGermanMin != null ? c.trainRetGermanMin : 30)) + Math.max(0, Number(c.studyMin) || 0);
      else if (workMode === 'work_trip') rawSt = Math.max(0, Number(c.trainOutGermanMin != null ? c.trainOutGermanMin : 30)) + (c.tripSubType === 'sameday' ? Math.max(0, Number(c.trainRetGermanMin) || 0) : 0) + Math.max(0, Number(c.studyMin) || 0);
      else if (isHolMode) rawSt = Math.min(90, Number(c.studyMin) || 75);
      else if (isSunMode) rawSt = Math.min(120, Number(c.studyMin) || 120);
      else rawSt = Math.max(0, c.studyMin === 0 ? 0 : Math.max(30, (holOv && Number(c.studyMin) <= 90) ? 240 : (Number(c.studyMin) || 240)));
    }

    /* __V236_MP2_SOAP_TTS_MULTISLOT__ */
    var pre = [], eve = [], trLbl = st.bibleTranslation || 'ESV';
    var exSoft = Boolean(st.exProtected && c.anchorMeals !== false);
    var BP23 = TELC.BiblePlans;
    var mDevo = (BP23 && BP23.resolveSlot) ? BP23.resolveSlot(d, 'morning') : null;
    var fDevo = (BP23 && BP23.resolveSlot) ? BP23.resolveSlot(d, 'family') : null;
    var eDevo = (BP23 && BP23.resolveSlot) ? BP23.resolveSlot(d, 'evening') : null;
    var mRef = (mDevo && mDevo.scripture) || d.scripture || 'Scripture';
    var mTheme = (mDevo && mDevo.planId !== 'plan_default_sprint') ? (mDevo.badge + ' • ' + mDevo.title) : (d.devoTheme || 'Morning meditation');
    var fRef = (fDevo && fDevo.scripture) || d.scripture || 'Scripture';
    var eRef = (eDevo && eDevo.scripture) ? (eDevo.scripture + ' (' + eDevo.badge + ')') : '';

    if (workMode === 'work_std') {
      /* ==================== MODE 1: STANDARD WORK DAY (08:00–17:00) ==================== */
      var wStart = hm2m(c.workStart || '08:00'), wEnd = Math.max(wStart + 120, hm2m(c.workEnd || '17:00'));
      var wLunS = Math.max(wStart + 60, Math.min(wEnd - 60, hm2m(c.lunchTime || '12:30')));
      var wLunDur = Math.max(30, Math.min(120, Number(c.lunchMin) || 60)), wLunE = Math.min(wEnd, wLunS + wLunDur);
      var bfHmStd = c.breakfastTime || '06:30';
      if ((Number(c.bibleMin) || 0) > 0) {
        pre.push({ id:'faith', cardType:'FLOATING', priority:7, cat:'Faith', col:'amber', dur:Number(c.bibleMin)||25, jTab:'faith', jLbl:'Faith →', title:trLbl+' Scripture & Prayer ('+mRef+')', detail:mTheme });
      }
      pre.push({ id:'breakfast', cardType:c.anchorMeals!==false?'SOFT_ANCHOR':'FLOATING', priority:7, cat:'Meal', col:'emerald', isMeal:true, softAnchorHm:bfHmStd, targetStartMin:hm2m(bfHmStd), dur:Number(c.breakfastMin)||30, jTab:'family', jLbl:'Family →', title:'Family Breakfast with Wife & Boys', detail:'Morning table before work ('+bfHmStd+')' });
      var stdDeMin = Math.max(0, c.studyMin !== undefined ? Number(c.studyMin) : 45);
      if (stdDeMin > 0) {
        pre.push({ id:'study_teach', cardType:'STUDY_MODULE', priority:6, allowSplit:true, scalable:true, floorDur:15, studyKind:'rep', cat:'C1 & Fachsprache', col:'indigo', isStudy:true, dur:stdDeMin, jTab:'study', jSub:'teachermode', targetUnitId:topW?topW.target.unitId:'b1_u1', jLbl:'AI Teacher →', title:'👩‍🏫 Daily C1 & Engineering Fachsprache', detail:'Morning prime focus • DIN VDE & C1 Runway ('+hint+')' });
      }
      if (wLunS > wStart) {
        pre.push({ id:'work_blk1', cardType:'HARD_ANCHOR', priority:7, cat:'Engineering Work', col:'sky', targetStartMin:wStart, dur:wLunS - wStart, jTab:'command', title:'💻 Engineering Work Block 1', detail:'Immovable morning shift ('+m2hm(wStart)+'–'+m2hm(wLunS)+')' });
      }
      pre.push({ id:'lunch', cardType:'HARD_ANCHOR', priority:7, cat:'Protected Lunch', col:'emerald', isMeal:true, targetStartMin:wLunS, dur:wLunE - wLunS, jTab:'command', title:'🍽️ Midday Lunch & Screen Reset', detail:'Protected '+(wLunE - wLunS)+'m midday break ('+m2hm(wLunS)+'–'+m2hm(wLunE)+')' });
      if (wEnd > wLunE) {
        pre.push({ id:'work_blk2', cardType:'HARD_ANCHOR', priority:7, cat:'Engineering Work', col:'sky', targetStartMin:wLunE, dur:wEnd - wLunE, jTab:'command', title:'💻 Engineering Work Block 2', detail:'Immovable afternoon shift ('+m2hm(wLunE)+'–'+m2hm(wEnd)+')' });
      }
      if (Number(c.napMin) > 0) pre.push({ id:'nap', cardType:'FLOATING', priority:6, cat:'Recovery', col:'sky', dur:Number(c.napMin), jTab:'exercise', jLbl:'Recovery →', title:'Power Nap Reset', detail:'Post-work cognitive reset' });
      var exHmStd = c.exerciseTime || m2hm(wEnd + 5);
      pre.push({ id:'exercise', cardType:exSoft?'SOFT_ANCHOR':'FLOATING', priority:7, cat:'Fitness', col:'rose', softAnchorHm:exSoft?exHmStd:'', targetStartMin:exSoft?hm2m(exHmStd):null, dur:Number(c.exerciseMin)||35, jTab:'exercise', jLbl:'Exercise →', title:'Training: '+(c.exerciseMode||'Crosstrainer + Power Tower'), detail:'Post-work brain oxygenation & strength ('+exHmStd+')' });
      var aftRoomStd = Math.max(20, Math.min(60, cutoffMin - (Math.max(wEnd + 5, hm2m(exHmStd)) + (Number(c.exerciseMin)||35) + 5)));
      pre.push({ id:'fam_aft', cardType:'FLOATING', priority:6, cat:'Family', col:'teal', dur:aftRoomStd, jTab:'family', jLbl:'Family →', title:'👦👶 Post-Work Boys Presence & Mom-Relief', detail:'Unplugged play with 12y, 8y & 5m Boys before Dinner' });

    } else if (workMode === 'work_commute') {
      /* ==================== MODE 2: TRAIN COMMUTE + SITE WORK ==================== */
      var outS = hm2m(c.commuteOutStart || '04:30'), siteArr = Math.max(outS + 30, hm2m(c.siteArrive || '07:00'));
      var outTot = siteArr - outS;
      var tFaith = Math.min(outTot, Math.max(0, c.trainFaithMin !== undefined ? Number(c.trainFaithMin) : 30));
      var tOutDe = Math.min(Math.max(0, outTot - tFaith), Math.max(0, c.trainOutGermanMin !== undefined ? Number(c.trainOutGermanMin) : 60));
      var tOutWork = Math.max(0, outTot - tFaith - tOutDe);

      if (tFaith > 0) {
        pre.push({ id:'faith', cardType:'HARD_ANCHOR', priority:7, cat:'Train Faith', col:'amber', targetStartMin:outS, dur:tFaith, jTab:'faith', jLbl:'Faith →', title:'✝️☕ Outbound Train: Coffee, '+trLbl+' Scripture & Prayer', detail:mRef+' • Unhurried morning train devotional ('+m2hm(outS)+'–'+m2hm(outS+tFaith)+')' });
      }
      if (tOutDe > 0) {
        pre.push({ id:'train_de_out', cardType:'HARD_ANCHOR', priority:7, cat:'Train German', col:'indigo', isStudy:true, studyKind:'rep', targetStartMin:outS + tFaith, dur:tOutDe, jTab:'study', jSub:'teachermode', targetUnitId:topW?topW.target.unitId:'b1_u1', jLbl:'AI Teacher →', title:'🚆👩‍🏫 Outbound Train: German C1 & Eng. Fachsprache', detail:'Deep C1 & DIN VDE study block on train ('+tOutDe+'m)' });
      }
      if (tOutWork > 0) {
        pre.push({ id:'train_work_out', cardType:'HARD_ANCHOR', priority:7, cat:'Train Work', col:'sky', targetStartMin:outS + tFaith + tOutDe, dur:tOutWork, jTab:'command', title:'🚆💻 Outbound Train: Mobile Engineering Work', detail:'Specs, emails & site prep on outbound train ('+tOutWork+'m)' });
      }

      var siteLv = Math.max(siteArr + 30, hm2m(c.siteLeave || '12:30'));
      pre.push({ id:'work_site', cardType:'HARD_ANCHOR', priority:7, cat:'On-Site Work', col:'sky', targetStartMin:siteArr, dur:siteLv - siteArr, jTab:'command', title:'🏭 On-Site Engineering & VDE Work', detail:'Immovable site shift ('+m2hm(siteArr)+'–'+m2hm(siteLv)+')' });

      var homeArr = Math.max(siteLv + 30, hm2m(c.commuteHomeArrive || '16:30')), retTot = homeArr - siteLv;
      var tRetDe = Math.min(retTot, Math.max(0, c.trainRetGermanMin !== undefined ? Number(c.trainRetGermanMin) : 30));
      var tRetWork = Math.max(0, retTot - tRetDe);
      if (tRetWork > 0) {
        pre.push({ id:'train_work_ret', cardType:'HARD_ANCHOR', priority:7, cat:'Return Train', col:'emerald', isMeal:true, targetStartMin:siteLv, dur:tRetWork, jTab:'command', title:'🚆🍽️ Return Train: Lunch & Mobile Engineering Work', detail:'On-board lunch reset + afternoon mobile engineering ('+tRetWork+'m)' });
      }
      if (tRetDe > 0) {
        pre.push({ id:'train_de_ret', cardType:'HARD_ANCHOR', priority:7, cat:'Train German', col:'cyan', isStudy:true, studyKind:'inp', targetStartMin:homeArr - tRetDe, dur:tRetDe, jTab:'study', jSub:'vocab', jLbl:'Anki Vocab →', title:'🚆🃏 Return Train: Visual Anki & Signal Review', detail:'Due Anki SM-2 & Sprachbausteine signals before home arrival ('+tRetDe+'m)' });
      }

      if (tFaith === 0 && (Number(c.bibleMin) || 0) > 0) {
        pre.push({ id:'faith', cardType:'FLOATING', priority:7, cat:'Faith', col:'amber', dur:Number(c.bibleMin)||20, jTab:'faith', jLbl:'Faith →', title:trLbl+' Scripture & Homecoming Reset ('+mRef+')', detail:mTheme });
      }
      if ((Number(c.studyMin) || 0) > 0) {
        pre.push({ id:'study_out1', cardType:'STUDY_MODULE', priority:5, allowSplit:true, scalable:true, floorDur:15, studyKind:'out', cat:'Extra German', col:'indigo', isStudy:true, dur:Number(c.studyMin), jTab:'study', jSub:'oral', jLbl:'Speaking →', title:'🎙️ Extra Home Speaking / Brief Practice', detail:'Optional post-commute output session' });
      }
      if (Number(c.napMin) > 0) pre.push({ id:'nap', cardType:'FLOATING', priority:6, cat:'Recovery', col:'sky', dur:Number(c.napMin), jTab:'exercise', jLbl:'Recovery →', title:'Commuter Power Nap', detail:'Early-wake recovery' });
      var exMinStartCom = Math.max(homeArr + 5, hm2m(c.exerciseTime || '16:40'));
      var exHmCom = m2hm(exMinStartCom);
      pre.push({ id:'exercise', cardType:exSoft?'SOFT_ANCHOR':'FLOATING', priority:7, cat:'Fitness', col:'rose', softAnchorHm:exSoft?exHmCom:'', targetStartMin:exSoft?exMinStartCom:null, dur:Number(c.exerciseMin)||30, jTab:'exercise', jLbl:'Exercise →', title:'Training: '+(c.exerciseMode||'Crosstrainer + Power Tower'), detail:'Post-train decompression & strength ('+exHmCom+')' });
      var famComDur = Math.max(25, Math.min(75, cutoffMin - (exMinStartCom + (Number(c.exerciseMin)||30) + 5)));
      pre.push({ id:'fam_aft', cardType:'FLOATING', priority:6, cat:'Family', col:'teal', dur:famComDur, jTab:'family', jLbl:'Family →', title:'👦👶 Homecoming Boys Presence & Wife Relief', detail:'Unplugged play with 12y, 8y & 5m Boys before Dinner' });

    } else if (workMode === 'work_trip') {
      /* ==================== MODE 3: BUSINESS TRIP (DIENSTREISE) ==================== */
      var isOvernight = (c.tripSubType !== 'sameday');
      var tOutS = hm2m(c.tripOutStart || '06:15'), tWorkS = Math.max(tOutS + 30, hm2m(c.tripWorkStart || '09:00'));
      var tWorkE = Math.max(tWorkS + 60, hm2m(c.tripWorkEnd || '17:30'));
      if ((Number(c.bibleMin) || 0) > 0) {
        pre.push({ id:'faith', cardType:'FLOATING', priority:7, cat:'Faith', col:'amber', dur:Number(c.bibleMin)||20, jTab:'faith', jLbl:'Faith →', title:trLbl+' Travel Scripture & Prayer ('+mRef+')', detail:mTheme });
      }
      if (tOutS - wakeMin >= 35) {
        pre.push({ id:'breakfast', cardType:'FLOATING', priority:6, cat:'Meal', col:'emerald', isMeal:true, dur:Math.min(25, Number(c.breakfastMin)||20), jTab:'command', title:'☕ Early Dienstreise Breakfast & Prep', detail:'Before '+m2hm(tOutS)+' departure' });
      }
      var outLegDur = tWorkS - tOutS;
      var tripOutDe = Math.min(outLegDur, Math.max(0, c.trainOutGermanMin !== undefined ? Number(c.trainOutGermanMin) : 30));
      var tripOutNav = Math.max(0, outLegDur - tripOutDe);
      if (tripOutNav > 0) {
        pre.push({ id:'trip_travel_out', cardType:'HARD_ANCHOR', priority:7, cat:'Dienstreise', col:'sky', targetStartMin:tOutS, dur:tripOutNav, jTab:'command', title:'✈️🚆 Outbound Dienstreise Travel', detail:'Transit to client / plant / supplier ('+m2hm(tOutS)+'–'+m2hm(tOutS+tripOutNav)+')' });
      }
      if (tripOutDe > 0) {
        pre.push({ id:'trip_de_out', cardType:'HARD_ANCHOR', priority:7, cat:'Travel German', col:'indigo', isStudy:true, studyKind:'inp', targetStartMin:tWorkS - tripOutDe, dur:tripOutDe, jTab:'study', jSub:'vocab', jLbl:'Anki Vocab →', title:'✈️🇩🇪 Travel German: Offline Anki & VDE Fachsprache', detail:'Offline C1 & technical German en route ('+tripOutDe+'m)' });
      }
      pre.push({ id:'trip_work_day', cardType:'HARD_ANCHOR', priority:7, cat:'Dienstreise Work', col:'sky', targetStartMin:tWorkS, dur:tWorkE - tWorkS, jTab:'command', title:'🏭🤝 Client / Plant / Supplier Engineering Day', detail:'On-site commissioning, audits & engineering meetings ('+m2hm(tWorkS)+'–'+m2hm(tWorkE)+')' });

      if ((Number(c.studyMin) || 0) > 0) {
        pre.push({ id:'study_out1', cardType:'STUDY_MODULE', priority:5, allowSplit:true, scalable:true, floorDur:15, studyKind:'out', cat:'Travel Study', col:'indigo', isStudy:true, dur:Number(c.studyMin), jTab:'study', jSub:'oral', jLbl:'Speaking →', title:'🎙️ Hotel / Travel Speaking Practice', detail:'Extra C1 & Fachsprache session' });
      }

      if (isOvernight) {
        var hExMin = Math.max(tWorkE + 5, hm2m(c.exerciseTime || '17:40'));
        if ((Number(c.exerciseMin) || 20) > 0 && hExMin + 15 <= cutoffMin + 15) {
          pre.push({ id:'exercise', cardType:exSoft?'SOFT_ANCHOR':'FLOATING', priority:6, cat:'Hotel Fitness', col:'rose', softAnchorHm:exSoft?m2hm(hExMin):'', targetStartMin:exSoft?hExMin:null, dur:Number(c.exerciseMin)||20, jTab:'exercise', jLbl:'Exercise →', title:'🏨💪 Hotel Room Mobility & Bodyweight Reset', detail:'Travel decompression & bodyweight movement' });
        }
      } else {
        var tRetS = Math.max(tWorkE, hm2m(c.tripRetStart || m2hm(tWorkE)));
        var tRetE = Math.max(tRetS + 30, hm2m(c.tripRetEnd || '20:15')), retLegDur = tRetE - tRetS;
        var tripRetDe = Math.min(retLegDur, Math.max(0, Number(c.trainRetGermanMin) || 0));
        var tripRetNav = Math.max(0, retLegDur - tripRetDe);
        if (tripRetNav > 0) {
          pre.push({ id:'trip_travel_ret', cardType:'HARD_ANCHOR', priority:7, cat:'Return Travel', col:'sky', targetStartMin:tRetS, dur:tripRetNav, eveningOverride:(tRetS + tripRetNav) > cutoffMin, zone:tRetS >= cutoffMin ? 'eve' : '', jTab:'command', title:'✈️🏡 Same-Day Return Travel Home', detail:'Evening return transit to Burglesum ('+m2hm(tRetS)+'–'+m2hm(tRetS+tripRetNav)+')' });
        }
        if (tripRetDe > 0) {
          var rDeS = tRetE - tripRetDe;
          pre.push({ id:'trip_de_ret', cardType:'HARD_ANCHOR', priority:7, cat:'Travel German', col:'cyan', isStudy:true, studyKind:'inp', targetStartMin:rDeS, dur:tripRetDe, eveningOverride:tRetE > cutoffMin, zone:rDeS >= cutoffMin ? 'eve' : '', jTab:'study', jSub:'vocab', jLbl:'Anki Vocab →', title:'✈️🃏 Return Travel: Visual Anki Review', detail:'Light Anki recall before arriving home ('+tripRetDe+'m)' });
        }
        if ((Number(c.exerciseMin) || 0) > 0 && tRetE + 20 <= cutoffMin) {
          pre.push({ id:'exercise', cardType:'FLOATING', priority:6, cat:'Fitness', col:'rose', dur:Number(c.exerciseMin)||20, jTab:'exercise', jLbl:'Exercise →', title:'💪 Post-Trip Mobility Reset', detail:'Shake off travel stiffness' });
        }
      }

    } else {
      /* ==================== SABBATICAL & FAMILY MODES ==================== */
      var earlyChurch = (isSun && !d.isExamDay && c.churchSlot !== 'late' && c.churchSlot !== 'none');
      var faithBlk = { id:'faith', cardType:'FLOATING', priority:7, cat:'Faith', col:'amber', dur:Number(c.bibleMin)||30, jTab:'faith', jLbl:'Faith →', title:trLbl+' Scripture & Prayer ('+mRef+')', detail:mTheme };
      var bfHm = earlyChurch && hm2m(c.breakfastTime||'07:15') > 425 ? '07:00' : (c.breakfastTime||'07:15');
      var bfBlk = { id:'breakfast', cardType:c.anchorMeals!==false?'SOFT_ANCHOR':'FLOATING', priority:7, cat:'Meal', col:'emerald', isMeal:true, softAnchorHm:bfHm, targetStartMin:hm2m(bfHm), dur:earlyChurch?Math.min(25,Number(c.breakfastMin)||25):(Number(c.breakfastMin)||30), jTab:'family', jLbl:'Family →', title:'Family Breakfast with Wife & Boys', detail:'Elastic Soft Anchor ('+bfHm+')' };
      if (earlyChurch && wakeMin + faithBlk.dur + bfBlk.dur + 5 > 450) pre.push(bfBlk, faithBlk); else pre.push(faithBlk, bfBlk);

      if (isSun && !d.isExamDay && c.churchSlot !== 'none') {
        var lateC = (c.churchSlot === 'late');
        pre.push({ id:'church', cardType:'HARD_ANCHOR', priority:7, cat:'Sunday Worship', col:'amber', isChurch:true, softAnchorHm:lateC?'10:30':'07:30', targetStartMin:hm2m(lateC?'10:30':'07:30'), dur:lateC?150:210, jTab:'faith', jLbl:'Faith →', title:lateC?'⛪ Sunday Church (10:30–13:00)':'⛪ Sunday Church (07:30–11:00)', detail:'Lord\'s Day worship & fellowship (Hard Anchor)' });
      }

      if (rawSt > 0) {
        if (isHolMode) {
          var ho1 = Math.round(rawSt * 0.6);
          pre.push({ id:'study_out1', cardType:'STUDY_MODULE', priority:6, allowSplit:true, maxEndMin:holStudyCap, cat:'Holiday Maint.', col:'indigo', isStudy:true, scalable:true, floorDur:20, studyKind:'out', dur:ho1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:'Light Morning Brief / Oral Review', detail:'Holiday morning maintenance (stops by Lunch)' });
          pre.push({ id:'study_vocab', cardType:'STUDY_MODULE', priority:3, allowSplit:false, maxEndMin:holStudyCap, cat:'Input 15%', col:'cyan', isStudy:true, scalable:true, floorDur:15, studyKind:'inp', dur:Math.max(15, rawSt - ho1), jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'Daily 5-Color Vocab Recall', detail:'Morning-only holiday vocabulary' });
        } else if (isSunMode) {
          var so1 = Math.round(rawSt * 0.4), st1 = Math.round(rawSt * 0.35);
          pre.push({ id:'study_out1', cardType:'STUDY_MODULE', priority:6, allowSplit:true, cat:'Output 60%', col:'indigo', isStudy:true, scalable:true, floorDur:20, studyKind:'out', dur:so1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:'Sunday Timed Brief & Oral Flow', detail:d.note||'Focused 2h max Sunday study' });
          pre.push({ id:'study_teach', cardType:'STUDY_MODULE', priority:5, allowSplit:true, cat:'Repair 25%', col:'violet', isStudy:true, scalable:true, floorDur:20, studyKind:'rep', dur:st1, jTab:'study', jSub:'teachermode', targetUnitId:topW?topW.target.unitId:'b1_u1', jLbl:'Teacher →', title:'👩‍🏫 AI Teacher & Vault Focus', detail:'Assigned: '+hint });
          pre.push({ id:'study_vocab', cardType:'STUDY_MODULE', priority:3, allowSplit:false, cat:'Input 15%', col:'cyan', isStudy:true, scalable:true, floorDur:15, studyKind:'inp', dur:Math.max(15, rawSt - so1 - st1), jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'🎨 Daily 5-Color Vocabulary', detail:'Active noun gender & plural recall' });
        } else {
          var o1 = Math.round(rawSt * (rawSt >= 140 ? 0.25 : 0.42)), tc = Math.round(rawSt * 0.25), o2 = rawSt >= 140 ? Math.round(rawSt * 0.19) : 0, dr = Math.round(rawSt * 0.21), vc = Math.max(15, rawSt - o1 - tc - o2 - dr);
          pre.push({ id:'study_out1', cardType:'STUDY_MODULE', priority:6, allowSplit:true, cat:'Output 60%', col:'indigo', isStudy:true, scalable:true, floorDur:20, studyKind:'out', dur:o1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:d.isExamDay?'TELC WRITTEN EXAM':d.isMock?d.mockLabel+': Written & 25m Brief':'Output Block 1: 25m Timed Brief + Oral', detail:d.note||'' });
          pre.push({ id:'study_teach', cardType:'STUDY_MODULE', priority:5, allowSplit:true, cat:'Repair 25%', col:'violet', isStudy:true, scalable:true, floorDur:20, studyKind:'rep', dur:tc, jTab:'study', jSub:'teachermode', targetUnitId:topW?topW.target.unitId:'b1_u1', jLbl:'Teacher →', title:'👩‍🏫 AI Teacher Training', detail:'Assigned: '+hint });
        }
      }

      pre.push({ id:'lunch', cardType:c.anchorMeals!==false?'SOFT_ANCHOR':'FLOATING', priority:7, cat:'Meal', col:'emerald', isMeal:true, softAnchorHm:lunchHm, targetStartMin:hm2m(lunchHm), dur:Number(c.lunchMin)||45, jTab:'family', jLbl:'Family →', title:'Midday Family Lunch & Reset', detail:'Elastic Soft Anchor ('+lunchHm+')' });
      if (c.postLunchBoys) pre.push({ id:'fam_post_lunch', cardType:'FLOATING', priority:6, cat:'Family', col:'teal', dur:Number(c.postLunchMin)||30, jTab:'family', jLbl:'Family →', title:'👦👶 Post-Lunch Boys & Mom-Relief Slot', detail:'Walk, play, or baby carrier so Mom rests' });
      if (Number(c.napMin) > 0) pre.push({ id:'nap', cardType:'FLOATING', priority:6, cat:'Recovery', col:'sky', dur:Number(c.napMin), jTab:'exercise', jLbl:'Recovery →', title:'Power Nap (Baby-Night Reset)', detail:'Cognitive recovery' });

      if (rawSt > 0 && !isHolMode && !isSunMode) {
        if (o2 > 0) pre.push({ id:'study_out2', cardType:'STUDY_MODULE', priority:6, allowSplit:true, cat:'Output 60%', col:'indigo', isStudy:true, scalable:true, floorDur:20, studyKind:'out', dur:o2, jTab:'study', jSub:'oral', jLbl:'Oral →', title:'Output Block 2: Oral Teil 1–3 & Flow', detail:'Zero-hesitation Redemittel speaking' });
        pre.push({ id:'study_drill', cardType:'STUDY_MODULE', priority:5, allowSplit:true, cat:'Repair 25%', col:'violet', isStudy:true, scalable:true, floorDur:20, studyKind:'rep', dur:dr, jTab:'study', jSub:topW?topW.target.sub:'corrections', jLbl:'Drills →', title:'🎯 AI Reinforcing Drills & Vault', detail:topW?topW.reason:'Targeted grammar, verbs & active repairs' });
        pre.push({ id:'study_vocab', cardType:'STUDY_MODULE', priority:3, allowSplit:false, cat:'Input 15%', col:'cyan', isStudy:true, scalable:true, floorDur:20, studyKind:'inp', dur:vc, jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'🎨 Daily 5-Color Vocab & Story Retell', detail:'Noun gender/plural + 90s retell' });
      }

      /* Q3: Exercise defaults to 15:30 SOFT_ANCHOR when Exercise Lock is ON */
      var exHm = c.exerciseTime || '15:30';
      pre.push({ id:'exercise', cardType:exSoft?'SOFT_ANCHOR':'FLOATING', priority:7, cat:'Fitness', col:'rose', softAnchorHm:exSoft?exHm:'', targetStartMin:exSoft?hm2m(exHm):null, dur:Number(c.exerciseMin)||45, jTab:'exercise', jLbl:'Exercise →', title:'Training: '+(c.exerciseMode||'Crosstrainer + Power Tower'), detail:exSoft?('Elastic Soft Anchor ('+exHm+')'):'42yo Dad brain oxygenation & strength' });

      var famTot = Number(c.familyMin)||150, fAft = Math.max(30, Math.round(famTot * 0.45) - (c.postLunchBoys ? Math.round((Number(c.postLunchMin)||30)*0.5) : 0));
      pre.push({ id:'fam_aft', cardType:'FLOATING', priority:6, cat:'Family', col:'teal', dur:fAft, jTab:'family', jLbl:'Family →', title:'Intentional Dad Presence (12y, 8y & 5m Boys)', detail:'Unplugged play & give wife a real break' });
    }
    /* __V237_MP2_FAMILY_ENROLLMENT_BIRTHDAYS__ */
    if (TELC.FamilyBirthdays && typeof TELC.FamilyBirthdays.getSolverBlocksForDate === 'function') {
      TELC.FamilyBirthdays.getSolverBlocksForDate(d.id).forEach(function (bb) { pre.push(bb); });
    }
    /* __V237_MP5_GOOGLE_CALENDAR_SYNC__ */
    if (TELC.GoogleCalSync && typeof TELC.GoogleCalSync.getSolverBlocksForDate === 'function') {
      TELC.GoogleCalSync.getSolverBlocksForDate(d.id, cutoffMin).forEach(function (gb) { pre.push(gb); });
    }

    /* Materialize persisted Part 2/2 child if Part 1/2 was already completed earlier today (Q11) */
    pre.slice().forEach(function (b) {
      var ov1 = ovMap[b.id];
      if (b.isStudy && doneM[b.id] && ov1 && typeof ov1.splitRemDur === 'number' && ov1.splitRemDur >= 10) {
        var p2Id = b.id + '__part2';
        pre.splice(pre.indexOf(b) + 1, 0, Object.assign({}, b, {
          id:p2Id, parentId:b.id, isSplitChild:true, splitPart:'2/2', dur:ov1.splitRemDur, baseDur:ov1.splitRemDur,
          title:b.title.replace(/\s*\(Part \d\/\d\)$/, '') + ' (Part 2/2)'
        }));
      }
    });

    /* User-Added Single & Recurring Appointments, Tasks, Breaks & Bonus Study (Q8, Q13) */
    var nextUpCards = [], endQueueCards = [];
    collectUserCardsForDay(d.id).forEach(function (u) {
      var ct = u.cardType || (u.kind === 'break' ? 'BUFFER_BREAK' : u.kind === 'appt' ? 'HARD_ANCHOR' : 'FLOATING');
      var isSt = (ct === 'STUDY_MODULE'), col = ct === 'HARD_ANCHOR' ? 'rose' : ct === 'BUFFER_BREAK' ? 'sky' : isSt ? 'indigo' : 'teal';
      var prio = Number(u.priority) || (ct === 'HARD_ANCHOR' ? 7 : ct === 'BUFFER_BREAK' ? 1 : 4);
      var eveAppt = (ct === 'HARD_ANCHOR' && typeof u.targetStartMin === 'number' && (u.targetStartMin + (Number(u.dur)||30)) > cutoffMin);
      var card = {
        id:u.id, sourceId:u.sourceId||u.id, repeat:u.repeat||'once', isRecurring:Boolean(u.isRecurring),
        cardType:ct, kind:u.kind||'task', priority:prio, cat:ct==='HARD_ANCHOR'?'Appointment':ct==='BUFFER_BREAK'?'Buffer Break':isSt?'Bonus Study':'Task',
        col:col, isBonus:true, isUserCard:true, isStudy:isSt, scalable:isSt, allowSplit:isSt, floorDur:ct==='BUFFER_BREAK'?5:20,
        studyKind:u.kind==='vocab'?'inp':'rep', dur:Math.max(5, Number(u.dur)||25),
        softAnchorHm:typeof u.targetStartMin==='number'?m2hm(u.targetStartMin):'',
        targetStartMin:typeof u.targetStartMin==='number'?u.targetStartMin:null,
        eveningOverride:eveAppt, zone:eveAppt && u.targetStartMin >= cutoffMin ? 'eve' : '',
        jTab:isSt?'study':'command', jSub:u.targetTab||'', targetUnitId:u.targetUnitId||'', jLbl:isSt?'Start →':'',
        title:u.title, detail:u.detail || (ct==='HARD_ANCHOR'?'Fixed Appointment (Immovable)':ct==='BUFFER_BREAK'?'Absorbs gaps • shrinks to 5m first':'Elastic task')
      };
      if (u.pos === 'next') nextUpCards.push(card); else endQueueCards.push(card);
    });
    if (nextUpCards.length) pre = nextUpCards.concat(pre);
    if (endQueueCards.length) pre = pre.concat(endQueueCards);

    /* Apply User Shuffle Order (Q8.3: order stays locked while times remain adaptive!) */
    var ord = (st.dayCardOrder && st.dayCardOrder[d.id]) || (st.dayBlockOrders && st.dayBlockOrders[d.id]);
    if (Array.isArray(ord) && ord.length) {
      var pm = {}, re = []; pre.forEach(function (b) { pm[b.id] = b; });
      ord.forEach(function (id) {
        if (pm[id]) { re.push(pm[id]); delete pm[id]; }
        if (pm[id + '__part2']) { re.push(pm[id + '__part2']); delete pm[id + '__part2']; }
      });
      pre.forEach(function (b) { if (pm[b.id]) re.push(b); }); pre = re;
    }

    /* Q1(C) + Q10(B) + v23.4 Overnight Trip Family Video Call Override */
    var eveDevoDur = Math.max(10, Math.min(15, Number(c.eveDevoMin) || 15));
    var kindleDur = c.kindleEveOn !== false ? Math.max(15, Math.min(30, Number(c.kindleEveMin) || 20)) : 0;
    var sancEnd = Math.max(cutoffMin + 60, bedMin - eveDevoDur - (kindleDur ? kindleDur + 5 : 0) - (kindleDur ? 5 : 0));
    var eveUserAppts = pre.filter(function (x) { return x.eveningOverride && !doneM[x.id] && !(ovMap[x.id] && ovMap[x.id].skipped); });
    var sancStart = cutoffMin, sancDur = Math.max(30, sancEnd - cutoffMin);

    if (workMode === 'work_trip' && c.tripSubType !== 'sameday') {
      var roadDinDur = Math.max(25, Math.min(75, Number(c.dinnerMin) || 45));
      eve.push({
        id:'trip_dinner', cardType:'HARD_ANCHOR', priority:6, cat:'Travel Meal', col:'emerald', zone:'eve',
        isMeal:true, targetStartMin:cutoffMin, dur:roadDinDur, jTab:'command',
        title:'🍽️ Dinner on the Road',
        detail:'Unhurried evening meal during Dienstreise (' + m2hm(cutoffMin) + '–' + m2hm(cutoffMin + roadDinDur) + ')'
      });
      var callS = Math.max(cutoffMin + roadDinDur + 5, hm2m(c.tripCallTime || '19:30'));
      var callDur = Math.max(15, Math.min(90, Number(c.tripCallMin) || 40));
      if (callS + callDur > bedMin - eveDevoDur) callS = Math.max(cutoffMin + 30, bedMin - eveDevoDur - callDur);
      sancStart = callS; sancDur = callDur;
      eve.push({
        id:'fam_eve_sanctuary', cardType:'HARD_ANCHOR', priority:7, cat:'Hotel Family Call', col:'teal', zone:'eve',
        isProtectedSanctuary:true, targetStartMin:callS, dur:callDur, jTab:'family', jLbl:'Family →',
        title:'📞 ' + m2hm(callS) + ' Family Video Call & Devo with Wife & Boys',
        detail:'Protected Dienstreise Sanctuary (' + callDur + 'm) • Catch up with Wife & 3 Boys + ' + fRef + ' Devo'
      });
    } else {
      eveUserAppts.forEach(function (ap) {
        var as = ap.targetStartMin, ae = as + ap.dur;
        if (as <= sancStart && ae > sancStart) { sancStart = Math.min(sancEnd - 15, ae); sancDur = Math.max(15, sancEnd - sancStart); }
        else if (as > sancStart && as < sancEnd) { sancDur = Math.max(15, as - sancStart); }
      });
      var lateHomeTrip = (workMode === 'work_trip' && c.tripSubType === 'sameday' && sancStart > cutoffMin);
      eve.push({
        id:'fam_eve_sanctuary', cardType:'HARD_ANCHOR', priority:7, cat:'Protected Sanctuary', col:'teal', zone:'eve',
        isProtectedSanctuary:true, targetStartMin:sancStart, dur:sancDur, jTab:'family', jLbl:'Family →',
        title:lateHomeTrip ? ('🏡 Late-Arrival Wife & Boys Check-In & Sanctuary') : ('🍽️🏡 Family Dinner, ' + (c.famDevoTime||'20:00') + ' Devo & Evening Sanctuary'),
        detail:lateHomeTrip ? ('Homecoming Sanctuary (' + m2hm(sancStart) + '+) • Unwind with Wife & ' + fRef + ' Devo') : ('Immovable Protected Wall (' + (c.dinnerTime||'18:15') + '+) • Wife & Boys Dinner, ' + fRef + ' Devo & Bedtime')
      });
    }
    if (c.kindleEveOn !== false) {
      eve.push({ id:'kindle_eve', cardType:'FLOATING', priority:2, cat:'Wind-Down', col:'cyan', zone:'eve', isKindleEve:true, dur:kindleDur, jTab:'study', jSub:'oral', jLbl:'Stories →', title:'📖 Light Kindle German Story Reading', detail:'Optional post-sanctuary wind-down (auto-trims first if tight)' });
    }
    eve.push({ id:'faith_eve_devo', cardType:'HARD_ANCHOR', priority:7, cat:'Final Anchor', col:'amber', zone:'eve', isFinalCard:true, targetStartMin:bedMin - eveDevoDur, dur:eveDevoDur, jTab:'faith', jLbl:'Evening Prayer →', title:'🙏 Evening Bible Devotional & Prayer' + (eDevo && eDevo.scripture ? (' (' + eDevo.scripture + ')') : ''), detail:(eRef ? (eRef + ' • ') : '') + 'Final anchor of the day • Target sleep '+(c.bedTime||'22:15') });

    /* __V2500_MP4_HYGIENE_AND_CHORES_BLOCKS__ */
    (function injectEverydayHygieneAndChores() {
      var hygOn = (c.hygieneOn !== false);
      if (!hygOn) return;
      var famModeToday = (st.familyHubV2451 && st.familyHubV2451.modeByDay && st.familyHubV2451.modeByDay[d.id]) || '';
      var isRecoveryOrSurvival = /^(?:sick|survival)$/i.test(famModeToday);

      /* Smart defaults tailored to Work / Train / Trip / Home days */
      var defAmMin = workMode === 'work_commute'
        ? Math.max(10, Math.min(15, hm2m(c.commuteOutStart || '04:30') - wakeMin - (Number(c.breakfastMin) || 15) - baseGap))
        : (workMode === 'work_trip' ? 15 : 20);
      var defChoresMin = (workMode === 'work_trip' && c.tripSubType !== 'sameday')
        ? 0
        : (isRecoveryOrSurvival ? 10 : ((workMode === 'work_std' || workMode === 'work_commute') ? 15 : 20));
      var defPmMin = 15;

      var amDur = (c.hygieneAmMin !== undefined && c.hygieneAmMin !== '')
        ? Math.max(0, Math.min(60, Number(c.hygieneAmMin) || 0))
        : defAmMin;
      var choresDur = d.isExamDay
        ? 0
        : ((c.choresMin !== undefined && c.choresMin !== '')
            ? Math.max(0, Math.min(90, Number(c.choresMin) || 0))
            : defChoresMin);
      var pmDur = (c.hygienePmMin !== undefined && c.hygienePmMin !== '')
        ? Math.max(0, Math.min(45, Number(c.hygienePmMin) || 0))
        : defPmMin;

      /* 1. Morning Hygiene & Grooming (Shower, Shave, Brush Teeth & Dress) */
      if (amDur > 0 && !pre.some(function (x) { return x && x.id === 'hygiene_am'; })) {
        var amBlk = {
          id: 'hygiene_am',
          cardType: 'FLOATING',
          priority: 6,
          cat: 'Routine',
          col: 'cyan',
          isRoutineV25: true,
          dur: amDur,
          minDur: 10,
          title: '🚿 Morning Hygiene & Grooming',
          detail: workMode === 'work_commute'
            ? 'Quick Wash • Brush Teeth • Get Dressed before Train'
            : 'Shower • Shave • Brush Teeth • Get Dressed (Realistic morning buffer)'
        };
        var faithPos = -1;
        for (var pi = 0; pi < pre.length; pi++) {
          if (pre[pi] && pre[pi].id === 'faith') { faithPos = pi; break; }
        }
        if (faithPos >= 0 && workMode !== 'work_commute') {
          pre.splice(faithPos + 1, 0, amBlk);
        } else {
          pre.unshift(amBlk);
        }
      }

      /* 2. Daily Household Chores & Pre-Dinner Reset (Before 18:15 Sanctuary) */
      if (choresDur > 0 && !pre.some(function (x) { return x && x.id === 'chores_daily'; })) {
        var chTargetMin = Math.max(wakeMin + 120, cutoffMin - choresDur - Math.min(10, baseGap));
        var softAnchorChores = (workMode === 'none' && c.anchorMeals !== false);
        pre.push({
          id: 'chores_daily',
          cardType: softAnchorChores ? 'SOFT_ANCHOR' : 'FLOATING',
          softAnchorHm: softAnchorChores ? m2hm(chTargetMin) : undefined,
          targetStartMin: softAnchorChores ? chTargetMin : undefined,
          priority: 5,
          cat: 'Chores',
          col: 'emerald',
          isRoutineV25: true,
          dur: choresDur,
          minDur: 10,
          title: '🧹 Daily Chores & Pre-Dinner Reset',
          detail: isRecoveryOrSurvival
            ? '10m Essential Kitchen & Surface Reset before Family Dinner'
            : 'Kitchen & Dishwasher • Trash & Surfaces • Help Wife & Boys Tidy before 18:15 Dinner'
        });
      }

      /* 3. Evening Hygiene & Next-Day Prep (Right Before Evening Devotional — 0m Bedtime Spill!) */
      if (pmDur > 0 && eve.length && !eve.some(function (x) { return x && x.id === 'hygiene_pm'; })) {
        var eveReserve = pmDur + eveDevoDur + (c.kindleEveOn !== false ? (Number(c.kindleEveMin) || 20) : 0) + Math.min(15, baseGap * 2);
        var maxSanctuaryDur = Math.max(75, (bedMin - cutoffMin) - eveReserve);
        if (eve[0] && eve[0].id !== 'faith_eve_devo' && eve[0].id !== 'kindle_eve' && eve[0].dur > maxSanctuaryDur) {
          eve[0].dur = maxSanctuaryDur;
        }
        var pmBlk = {
          id: 'hygiene_pm',
          cardType: 'FLOATING',
          priority: 6,
          cat: 'Routine',
          col: 'cyan',
          zone: 'eve',
          isRoutineV25: true,
          dur: pmDur,
          minDur: 10,
          title: '🪥 Evening Hygiene & Next-Day Prep',
          detail: 'Brush Teeth & Wash Up • Lay Out Tomorrow\'s Clothes & Bag'
        };
        var eveDevoIdx = eve.length - 1;
        for (var ei = 0; ei < eve.length; ei++) {
          if (eve[ei] && eve[ei].id === 'faith_eve_devo') { eveDevoIdx = ei; break; }
        }
        eve.splice(eveDevoIdx, 0, pmBlk);
      }
    })();

    /* Hydrate Overrides, Manual Anchors & Independent Split Completion */
    var allRaw = pre.concat(eve), locked = [];
    allRaw.forEach(function (b) {
      var ov = ovMap[b.id] || {};
      b.links = buildCardLinks(b, d, wk);
      b.baseDur = b.dur;
      var legacySancDone = (b.id === 'fam_eve_sanctuary' && doneM.dinner && doneM.faith_fam_devo);
      b.isDone = Boolean(doneM[b.id] || legacySancDone);
      b.skipped = !b.isDone && !b.isProtectedSanctuary && !b.isFinalCard && Boolean(ov.skipped);
      b.hasDurOverride = typeof ov.dur === 'number';
      if (b.hasDurOverride && !b.isDone && !b.skipped && !b.isProtectedSanctuary) b.dur = Math.max(5, Math.round(ov.dur));

      if (!b.isDone && !b.skipped && b.cardType === 'SOFT_ANCHOR' && typeof b.targetStartMin === 'number' && typeof ov.softFloorOverrideMin === 'number') {
        b.targetStartMin = Math.min(b.targetStartMin, ov.softFloorOverrideMin);
      }
      if (!b.isDone && !b.skipped && ov.hardPin && typeof ov.pinStartMin === 'number') {
        b.cardType = 'HARD_ANCHOR'; b.targetStartMin = ov.pinStartMin; b.userPinned = true;
      }
      var manMin = typeof ov.manualAnchorMin === 'number' ? ov.manualAnchorMin : (typeof ov.manualStartMin === 'number' ? ov.manualStartMin : (typeof ov.customAnchorMin === 'number' ? ov.customAnchorMin : null));
      if (!b.isDone && !b.skipped && b.cardType !== 'HARD_ANCHOR' && typeof manMin === 'number') {
        b.manualAnchor = true; b.manualOverride = true; b.manualAnchorMin = manMin;
      }

      /* __V233_MP2_TODAY_NOW_RECLAIM__ */
      if (b.isDone) {
        b.status = 'COMPLETED';
        b.completedAhead = Boolean(ov.completedAhead);
        b.startMin = typeof ov.frozenStartMin === 'number' ? ov.frozenStartMin : (typeof b.targetStartMin === 'number' ? b.targetStartMin : wakeMin);
        b.dur = typeof ov.frozenDur === 'number' ? Math.max(0, Math.round(ov.frozenDur)) : b.dur;
        b.freedMin = Math.max(0, (b.baseDur || 0) - b.dur);
        b.endMin = b.startMin + b.dur;
        if (ov.splitRemDur) b.title = b.title.replace(/\s*\(Part \d\/\d\)$/, '') + ' (Part 1/2)';
        /* Only occupy timeline window for actual elapsed pre-completion time — freed minutes open immediately! */
        if (!b.completedAhead && b.dur > 0) {
          locked.push({ start:b.startMin, end:b.endMin, id:b.id, kind:'COMPLETED', title:b.title, isBreak:b.cardType==='BUFFER_BREAK' });
        }
      } else if (b.skipped) {
        b.status = 'SKIPPED'; b.dur = 0; b.startMin = wakeMin; b.endMin = wakeMin;
      } else if (ov.manualOverrun) {
        b.status = 'OVERRUN'; b.deferred = true; b.overrunReason = ov.rolloverSource || 'Staged in Rollover Queue';
      } else {
        b.status = 'ACTIVE';
        if (b.cardType === 'HARD_ANCHOR') {
          b.startMin = b.targetStartMin; b.endMin = b.startMin + b.dur;
          locked.push({ start:b.startMin, end:b.endMin, id:b.id, kind:'HARD_ANCHOR', title:b.title });
        }
      }
    });

    /* Q8.3: Non-pinning Manual Time Edit Supremacy — overrides SOFT_ANCHORs, yields ONLY to immovable HARD_ANCHORs */
    locked.sort(function (a, b) { return a.start - b.start; });
    allRaw.forEach(function (b) {
      if (b.status !== 'ACTIVE' || !b.manualAnchor) return;
      var s = b.manualAnchorMin, hit = true, g = 0;
      while (hit && g++ < 25) {
        hit = false;
        for (var i = 0; i < locked.length; i++) {
          if (locked[i].kind === 'HARD_ANCHOR' && s < locked[i].end && (s + b.dur) > locked[i].start) { s = locked[i].end; hit = true; }
        }
      }
      b.startMin = s; b.endMin = s + b.dur;
      if (s >= cutoffMin) b.zone = 'eve';
      locked.push({ start:b.startMin, end:b.endMin, id:b.id, kind:'MANUAL_ANCHOR', title:b.title, isBreak:b.cardType==='BUFFER_BREAK' });
      locked.sort(function (a, b) { return a.start - b.start; });
    });

    var hasExplicitOrder = Boolean(Array.isArray(ord) && ord.length > 0);
    var hasActiveManual = allRaw.some(function (b) { return b.status === 'ACTIVE' && b.manualAnchor; });
    var allowCompress = !(st.dayCatchCompress && st.dayCatchCompress[d.id] === false);
    var nowSnapMin = getSnapNowMin();
    var preQueue = allRaw.filter(function (b) { return b.status === 'ACTIVE' && !b.zone && b.cardType !== 'HARD_ANCHOR' && !b.manualAnchor; });
    var flowFloor = (flowCur && typeof flowCur.startMin === 'number') ? Math.max(wakeMin, flowCur.startMin) : wakeMin;
    if (isToday && hasActiveManual && flowFloor < nowSnapMin) flowFloor = nowSnapMin;
    var bounds = {
      wakeMin:wakeMin, bedMin:bedMin, cutoffMin:cutoffMin, gapMin:baseGap, effGapMin:baseGap,
      flowFloorMin:flowFloor, doneMap:doneM, isToday:isToday, nowSnapMin:nowSnapMin,
      hasExplicitOrder:hasExplicitOrder, allowCompress:allowCompress
    };

    var preRes = handleHardAnchorCollisions(preQueue, locked, bounds);
    var rescued = syncOverrunAndCatchUp(preRes.placed, preRes.overrun);

    /* Evening Wind-Down Placement (Kindle auto-trims first if evening appointment compressed post-sanctuary room) */
    var eveFloat = allRaw.filter(function (b) { return b.status === 'ACTIVE' && b.zone === 'eve' && b.cardType !== 'HARD_ANCHOR' && !b.manualAnchor; });
    var eveCur = sancStart + sancDur;
    eveFloat.forEach(function (b) {
      var eveCeil = bedMin - eveDevoDur;
      for (var i = 0; i < locked.length; i++) {
        if (locked[i].start >= sancStart && eveCur < locked[i].end && (eveCur + 12) > locked[i].start) eveCur = Math.max(eveCur, locked[i].end);
      }
      var room = eveCeil - eveCur;
      if (b.isKindleEve && room < 12 && !b.hasDurOverride) {
        b.status = 'SKIPPED'; b.skipped = true; b.kindleAutoTrimmed = true; b.dur = 0; b.startMin = eveCur; b.endMin = eveCur; return;
      }
      if (b.isKindleEve && room < b.dur && !b.hasDurOverride) b.dur = Math.max(12, Math.floor(room / 5) * 5);
      b.startMin = eveCur; b.endMin = eveCur + b.dur; eveCur = b.endMin;
    });

    var lockedAndEve = allRaw.filter(function (b) { return b.status === 'COMPLETED' || b.status === 'SKIPPED' || b.status === 'OVERRUN' || b.cardType === 'HARD_ANCHOR' || b.manualAnchor || b.zone === 'eve'; });
    var seenOut = {}, finalCards = [];
    lockedAndEve.concat(rescued.placed, rescued.overrun).forEach(function (b) {
      if (!b || seenOut[b.id]) return; seenOut[b.id] = 1;
      b.hardPin = (b.cardType === 'HARD_ANCHOR'); b.pinned = b.hardPin; b.softAnchored = (b.cardType === 'SOFT_ANCHOR');
      b.hasOverride = Boolean(b.skipped || b.hasDurOverride || b.userPinned || b.manualAnchor);
      finalCards.push(b);
    });

    var active = [], completed = [], skipped = [], deferred = [], actOut = 0, actRep = 0, actInp = 0, nowWin = null;
    finalCards.forEach(function (b) {
      b.startHm = m2hm(b.startMin || wakeMin); b.endHm = m2hm(b.endMin || wakeMin); b.endLabel = m2hmLabel(b.endMin || wakeMin); b.isNow = false;
      if (b.status === 'COMPLETED') completed.push(b);
      else if (b.status === 'SKIPPED') skipped.push(b);
      else if (b.status === 'OVERRUN') { b.deferred = true; deferred.push(b); }
      else { b.deferred = false; active.push(b); }
      if (b.isStudy && (b.status === 'ACTIVE' || b.status === 'COMPLETED')) {
        if (b.studyKind === 'out') actOut += b.dur; else if (b.studyKind === 'rep') actRep += b.dur; else actInp += b.dur;
      }
    });

    active.sort(function (a, b) { return (a.isFinalCard ? 1 : 0) - (b.isFinalCard ? 1 : 0) || (a.startMin - b.startMin); });
    completed.sort(function (a, b) { return a.startMin - b.startMin; });
    if (isToday) { active.forEach(function (b) { if (nowM >= b.startMin && nowM < b.endMin) nowWin = b; }); if (nowWin) nowWin.isNow = true; }

    var freedTodayMin = 0;
    completed.forEach(function (b) { if (!b.zone && b.freedMin > 0) freedTodayMin += b.freedMin; });
    skipped.forEach(function (b) { if (!b.zone && b.baseDur > 0) freedTodayMin += b.baseDur; });
    var freeScanStart = isToday ? Math.max(wakeMin, getSnapNowMin()) : wakeMin;
    var busyPreMin = 0;
    active.forEach(function (b) {
      if (!b.zone && b.startMin < cutoffMin && b.endMin > freeScanStart) {
        busyPreMin += (Math.min(cutoffMin, b.endMin) - Math.max(freeScanStart, b.startMin)) + (b.cardType === 'BUFFER_BREAK' ? 0 : bounds.effGapMin);
      }
    });
    var preDinnerFreeMin = Math.max(0, (cutoffMin - freeScanStart) - busyPreMin);
        var lastAct = active.length ? active[active.length - 1] : (completed.length ? completed[completed.length - 1] : null);
    var eod = lastAct ? lastAct.endMin : wakeMin, firstP = active[0] || null;
    var hasAnyOv = Boolean(flowCur || Object.prototype.hasOwnProperty.call(st.dayTransitionMin||{}, d.id) || finalCards.some(function (b) { return b.hasOverride; }));
    var lateNeed = Boolean(isToday && !completed.length && !flowCur && !(st.lateStartDismissed && st.lateStartDismissed[d.id]) && nowM > wakeMin + 30 && nowM < cutoffMin - 60);

    var outObj = {
      blocks: completed.concat(active, skipped), allBlocks: finalCards,
      activeBlocks: active, completedBlocks: completed, skippedBlocks: skipped, deferredBlocks: deferred,
      split: { total:actOut+actRep+actInp, out:actOut, rep:actRep, inp:actInp, baseTotal:rawSt },
      meta: {
        isToday:isToday, isSunday:isSun, isHolidayMode:isHolMode, holidayOverridden:holOv, isSundayMode:isSunMode,
        churchSlot:c.churchSlot||'early', postLunchOn:!!c.postLunchBoys, postLunchMin:Number(c.postLunchMin)||30,
        kindleEveOn:c.kindleEveOn!==false, kindleEveMin:Number(c.kindleEveMin)||20, eveDevoMin:eveDevoDur,
        gapMin:baseGap, effGapMin:bounds.effGapMin, wakeMin:wakeMin, bedMin:bedMin, bedHm:c.bedTime||'22:15',
        workMode:workMode, isCareerMode:isCareerMode, isPostExam:isPostExamDay, tripSubType:c.tripSubType||'overnight',
        studyCutoffMin:cutoffMin, studyCutoffHm:m2hm(cutoffMin), freedTodayMin:freedTodayMin, preDinnerFreeMin:preDinnerFreeMin, coachQuiet:Boolean(pauseStudyForLife || isHolMode),
        endOfDayMin:eod, endOfDayLabel:m2hmLabel(eod), spillMin:eod - bedMin, driftMin:(isToday && firstP) ? (nowM - firstP.startMin) : 0,
        firstPending:firstP, activeCount:active.length + completed.length, completedCount:completed.length,
        skippedCount:skipped.length, deferredCount:deferred.length, hasAnyOverride:hasAnyOv, lateStartPromptNeeded:lateNeed
      }
    };
    _cache[d.id] = outObj;
    return outObj;
  }

  TELC.DaySolver = {
    invalidateCache: function () { _cache = {}; },
    hm2m:hm2m, m2hm:m2hm, m2hmLabel:m2hmLabel, getTodayId:getTodayId, getNowMin:getNowMin, getSnapNowMin:getSnapNowMin,
    baseId:baseId, isoWeekday:isoWeekday, isSundayDate:isSundayDate, ensureDayCfg:ensureDayCfg, getOvMap:getOvMap, getOv:getOv,
    collectUserCardsForDay:collectUserCardsForDay, handleHardAnchorCollisions:handleHardAnchorCollisions, syncOverrunAndCatchUp:syncOverrunAndCatchUp,
    solve:solve, getLastSolved:function (id) { return _cache[id] || null; }
  };

  /* __V227_MP3_MUTATIONS__ */
  var qaUi = { mode:'', editId:'', isRec:false, dateId:'', repeat:'once', title:'', detail:'', startHm:'10:00', endHm:'10:45', dur:25, targetHm:'', prio:4, pos:'end', err:'' };
  var WD_NAMES = ['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];

  function curDay() { return (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id:getTodayId(), label:'Today' }; }
  function findUserSingle(dayId, id) { return ((TELC.state.dayUserCards && TELC.state.dayUserCards[dayId]) || []).filter(function (x) { return x && !x.deleted && x.id === id; })[0] || null; }
  function findRecurring(id) { return (TELC.state.recurringUserCards || []).filter(function (x) { return x && !x.deleted && x.id === id; })[0] || null; }

  function findApptConflict(dayId, startM, endM, ignoreId) {
    var ovm = getOvMap(dayId, false), dn = TELC.state.dayBlocksDone[dayId] || {};
    var list = collectUserCardsForDay(dayId);
    for (var i = 0; i < list.length; i++) {
      var u = list[i];
      if (!u || u.cardType !== 'HARD_ANCHOR' || u.id === ignoreId || dn[u.id] || (ovm[u.id] && ovm[u.id].skipped)) continue;
      var us = u.targetStartMin, ue = us + (Number(u.dur) || 30);
      if (startM < ue && endM > us) return u;
    }
    return null;
  }

  function addUserCard(dayId, spec) {
    var st = TELC.state; dayId = dayId || (st && st.selectedDayId) || getTodayId();
    migrateDay(dayId);
    var rep = spec.repeat || 'once', now = Date.now();
    var rec = {
      id: spec.id || ((rep === 'once' ? 'uc_' : 'rc_') + (spec.kind || 'task') + '_' + now + '_' + Math.floor(Math.random() * 999)),
      cardType: spec.cardType || 'FLOATING', kind: spec.kind || 'task', repeat: rep,
      startDate: dayId, weekday: isoWeekday(dayId), pos: spec.pos || (spec.cardType === 'BUFFER_BREAK' ? 'next' : 'end'),
      title: spec.title || 'New Item', detail: spec.detail || '', dur: Math.max(5, Math.min(480, Number(spec.dur) || 25)),
      targetStartMin: typeof spec.targetStartMin === 'number' ? spec.targetStartMin : null,
      priority: Number(spec.priority) || (spec.cardType === 'HARD_ANCHOR' ? 7 : spec.cardType === 'BUFFER_BREAK' ? 1 : 4),
      targetTab: spec.targetTab || '', targetUnitId: spec.targetUnitId || '', updatedAt: now
    };
    if (rep === 'daily' || rep === 'weekly') {
      st.recurringUserCards = st.recurringUserCards || [];
      rec.exceptions = spec.exceptions || {};
      st.recurringUserCards.push(rec);
    } else {
      st.dayUserCards = st.dayUserCards || {};
      st.dayUserCards[dayId] = st.dayUserCards[dayId] || [];
      var normT23 = String(rec.title || '').replace(/\s*\(\d+m\)\s*$/i, '').replace(/\s*\(Remaining Partial\)\s*$/i, '').trim().toLowerCase();
      var doneD23 = (st.dayBlocksDone && st.dayBlocksDone[dayId]) || {};
      var dupUc = rec.cardType !== 'BUFFER_BREAK' ? st.dayUserCards[dayId].filter(function (x) {
        if (!x || x.deleted || doneD23[x.id]) return false;
        var xt = String(x.title || '').replace(/\s*\(\d+m\)\s*$/i, '').replace(/\s*\(Remaining Partial\)\s*$/i, '').trim().toLowerCase();
        return xt && xt === normT23;
      })[0] : null;
      if (dupUc) {
        dupUc.dur = rec.dur; dupUc.detail = rec.detail || dupUc.detail; dupUc.priority = Math.max(dupUc.priority || 4, rec.priority || 4); dupUc.updatedAt = now;
        rec = dupUc;
      } else {
        st.dayUserCards[dayId].push(rec);
      }
    }
    if (rec.cardType === 'BUFFER_BREAK' && rec.pos !== 'end' && dayId === curDay().id) {
      var sch = solve(curDay()), preIds = sch.allBlocks.filter(function (x) { return !x.zone && !x.isSplitChild && x.id !== rec.id; }).map(function (x) { return x.id; });
      var anchorBlk = sch.activeBlocks.filter(function (x) { return x.isNow && !x.zone; })[0] || sch.activeBlocks.filter(function (x) { return !x.zone; })[0];
      preIds.splice(anchorBlk ? Math.max(0, preIds.indexOf(baseId(anchorBlk.id)) + 1) : 0, 0, rec.id);
      st.dayCardOrder[dayId] = st.dayBlockOrders[dayId] = preIds;
    }
    TELC.saveState(true);
    return rec;
  }

  function addBonusBlock(dayId, opts) {
    opts = opts || {}; var k = opts.kind || 'break';
    var ct = k === 'break' ? 'BUFFER_BREAK' : k === 'appt' ? 'HARD_ANCHOR' : k === 'task' ? (typeof opts.targetStartMin === 'number' ? 'SOFT_ANCHOR' : 'FLOATING') : 'STUDY_MODULE';
    return addUserCard(dayId, { cardType:ct, kind:k, title:opts.title||'Added Block', detail:opts.sub||opts.detail||'', dur:opts.dur||15, targetStartMin:opts.targetStartMin, priority:opts.priority, pos:k==='break'?'next':'end', targetTab:opts.targetTab||'', targetUnitId:opts.targetUnitId||'' });
  }

  function removeBonusBlock(dayId, bid, todayOnly) {
    var clean = baseId(bid), rc = findRecurring(clean);
    if (rc) {
      if (todayOnly) { rc.exceptions = rc.exceptions || {}; rc.exceptions[dayId] = { skipped:true, updatedAt:Date.now() }; }
      else { rc.deleted = true; rc.updatedAt = Date.now(); }
    } else if (TELC.state.dayUserCards && Array.isArray(TELC.state.dayUserCards[dayId])) {
      TELC.state.dayUserCards[dayId] = TELC.state.dayUserCards[dayId].filter(function (x) { return x && x.id !== clean; });
    }
    if (TELC.state.dayBlockOverrides && TELC.state.dayBlockOverrides[dayId]) delete TELC.state.dayBlockOverrides[dayId][clean];
    TELC.saveState(true);
  }

  /* Q8.3: Non-pinning Manual Time Supremacy (overrides SOFT_ANCHORs without turning into a rigid HARD_ANCHOR) */
  function setStartTime(d, bid, newStartMin, optDur) {
    var sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid || baseId(x.id) === bid; })[0];
    if (!blk) return;
    var clean = baseId(bid); newStartMin = Math.max(0, Math.min(1435, Math.round(newStartMin)));
    var effDur = typeof optDur === 'number' ? Math.max(5, Math.min(420, Math.round(optDur))) : blk.dur;
    var uSingle = findUserSingle(d.id, clean), uRec = findRecurring(clean);

    if ((uSingle || uRec) && blk.cardType === 'HARD_ANCHOR' && !blk.isDone) {
      var hit = findApptConflict(d.id, newStartMin, newStartMin + effDur, clean);
      if (hit) { TELC.showToast('⚠️ Appointment Conflict', 'Overlaps "' + hit.title + '" (' + m2hm(hit.targetStartMin) + '–' + m2hm(hit.targetStartMin + hit.dur) + '). Adjust one first.', false); return; }
      if (uSingle) { uSingle.targetStartMin = newStartMin; uSingle.dur = effDur; uSingle.updatedAt = Date.now(); }
      else if (uRec) { uRec.exceptions = uRec.exceptions || {}; uRec.exceptions[d.id] = Object.assign({}, uRec.exceptions[d.id] || {}, { targetStartMin:newStartMin, dur:effDur, updatedAt:Date.now() }); uRec.updatedAt = Date.now(); }
      TELC.saveState(true); return;
    }

    var ov = getOv(d.id, blk.isSplitChild ? bid : clean, true);
    ov.skipped = false; delete ov.manualOverrun;
    if (blk.isDone) { ov.frozenStartMin = newStartMin; if (typeof optDur === 'number') ov.frozenDur = effDur; TELC.saveState(true); return; }
    if (typeof optDur === 'number') { if (uSingle) uSingle.dur = effDur; else ov.dur = effDur; }
    if (ov.hardPin) ov.pinStartMin = newStartMin;
    else {
      ov.manualAnchorMin = newStartMin;
      var preList = sch.allBlocks.filter(function (x) { return !x.zone && !x.isSplitChild && baseId(x.id) !== clean; }), nextOrd = [], ins = false;
      preList.forEach(function (x) { if (!ins && x.status === 'ACTIVE' && (x.startMin || 0) >= newStartMin) { nextOrd.push(clean); ins = true; } nextOrd.push(baseId(x.id)); });
      if (!ins) nextOrd.push(clean);
      TELC.state.dayCardOrder[d.id] = TELC.state.dayBlockOrders[d.id] = nextOrd;
    }
    TELC.saveState(true);
  }

  function shiftFlowFrom(d, bid, targetMin) { setStartTime(d, bid, targetMin); return solve(d).allBlocks.filter(function (x) { return x.id === bid || baseId(x.id) === baseId(bid); })[0] || null; }

  function setEndTime(d, bid, newEndMin) {
    var sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid || baseId(x.id) === bid; })[0]; if (!blk) return;
    if (blk.startMin >= 1200 && newEndMin < 300) newEndMin += 1440;
    if (newEndMin >= blk.startMin + 5) setStartTime(d, bid, blk.startMin, Math.min(420, newEndMin - blk.startMin));
    else setStartTime(d, bid, Math.max(0, newEndMin - blk.dur));
  }

  function nudgeDur(d, bid, delta) {
    var sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid || baseId(x.id) === bid; })[0]; if (!blk || blk.isProtectedSanctuary) return;
    var clean = baseId(bid), c = ensureDayCfg(d), uSingle = findUserSingle(d.id, clean), uRec = findRecurring(clean);
    var minD = clean === 'faith_eve_devo' ? 10 : (clean === 'kindle_eve' ? 15 : 5), maxD = clean === 'faith_eve_devo' ? 15 : (clean === 'kindle_eve' ? 30 : 420);
    var nxt = Math.max(minD, Math.min(maxD, (blk.dur || blk.baseDur || 25) + delta));
    if (blk.isDone) { var fov = getOv(d.id, bid, true); fov.frozenStartMin = blk.startMin; fov.frozenDur = nxt; }
    else if (uSingle) { if (uSingle.cardType === 'HARD_ANCHOR' && findApptConflict(d.id, blk.startMin, blk.startMin + nxt, clean)) { TELC.showToast('⚠️ Appointment Conflict', 'Duration overlaps another fixed appointment.', false); return; } uSingle.dur = nxt; uSingle.updatedAt = Date.now(); }
    else if (uRec) { uRec.exceptions = uRec.exceptions || {}; uRec.exceptions[d.id] = Object.assign({}, uRec.exceptions[d.id]||{}, { dur:nxt, updatedAt:Date.now() }); uRec.updatedAt = Date.now(); }
    else { getOv(d.id, blk.isSplitChild ? bid : clean, true).dur = nxt; if (clean === 'kindle_eve') c.kindleEveMin = nxt; if (clean === 'faith_eve_devo') c.eveDevoMin = nxt; }
    TELC.saveState(true);
  }

  function reorderCard(d, dragId, targetId, dropAfter) {
    var cleanD = baseId(dragId), cleanT = baseId(targetId);
    if (!cleanD || !cleanT || cleanD === cleanT) return;
    var sch = solve(d), dBlk = sch.allBlocks.filter(function (x) { return baseId(x.id) === cleanD; })[0];
    if (!dBlk || dBlk.isDone) return;
    if (dBlk.cardType === 'HARD_ANCHOR') { TELC.showToast('🔒 Hard Anchor Immovable', 'Work shifts, Trains, Appointments & Sanctuary hold fixed clock times.', false); return; }

    /* Clear non-pinned manualAnchorMin locks across movable pre-evening cards so zero ghost walls snap cards back! */
    var ovm = getOvMap(d.id, false), hadManual = false;
    (sch.allBlocks || []).forEach(function (x) {
      if (x.zone || x.isDone || x.cardType === 'HARD_ANCHOR') return;
      var k = baseId(x.id), o = ovm[k];
      if (o && (o.manualAnchorMin != null || o.manualStartMin != null || o.customAnchorMin != null)) {
        hadManual = true;
        delete o.manualAnchorMin; delete o.manualStartMin; delete o.customAnchorMin;
      }
      if (ovm[x.id] && ovm[x.id] !== o) {
        delete ovm[x.id].manualAnchorMin; delete ovm[x.id].manualStartMin; delete ovm[x.id].customAnchorMin;
      }
    });
    if (hadManual && sch.meta.isToday) {
      var curF = (TELC.state.dayFlowCursor && TELC.state.dayFlowCursor[d.id] && TELC.state.dayFlowCursor[d.id].startMin) || 0;
      if (curF < getSnapNowMin()) {
        TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {};
        TELC.state.dayFlowCursor[d.id] = { startMin: getSnapNowMin() };
      }
    }

    /* Build WYSIWYG chronological order from activeBlocks first so touch drag & ↑/↓ match screen 1:1 */
    var ids = [], seen = {};
    (sch.activeBlocks || []).concat(sch.allBlocks || []).forEach(function (x) {
      var id = baseId(x.id);
      if (!x.zone && id !== cleanD && !seen[id]) { seen[id] = 1; ids.push(id); }
    });
    var ti = ids.indexOf(cleanT); if (ti === -1) ids.push(cleanD); else ids.splice(dropAfter ? ti + 1 : ti, 0, cleanD);
    TELC.state.dayCardOrder[d.id] = TELC.state.dayBlockOrders[d.id] = ids;
    TELC.saveState(true); TELC.renderMain();
  }

  function catchBack(d) {
    var sch0 = solve(d); if (!sch0.activeBlocks.length) { TELC.showToast('All Blocks Complete', 'Nothing left to compress today.', false); return; }
    if (sch0.meta.isToday) { TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {}; TELC.state.dayFlowCursor[d.id] = { startMin:getSnapNowMin() }; }
    TELC.state.dayCatchCompress = TELC.state.dayCatchCompress || {};
    TELC.state.dayCatchCompress[d.id] = true;
    var ovm = getOvMap(d.id, false); Object.keys(ovm).forEach(function (k) { if (ovm[k]) delete ovm[k].manualOverrun; });
    var after = solve(d);
    TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {}; TELC.state.dayTransitionMin[d.id] = after.meta.effGapMin;
    TELC.saveState(true); TELC.renderMain();
    TELC.showToast('⚡ Caught Back Before ' + after.meta.studyCutoffHm, 'Breaks shrunk first • Gap ' + after.meta.effGapMin + 'm' + (after.deferredBlocks.length ? (' • ' + after.deferredBlocks.length + ' in Overrun.') : ' • Protected Sanctuary intact!'), false);
  }

  /* v23.8 Combined Card-Level "⏩ Start Now" Preview & Executor (Q1A + Q2A) */
  function previewStartCard(d, rawBid) {
    d = d || curDay();
    var cleanT = baseId(rawBid || '');
    var sch = solve(d);
    var blk = (sch.allBlocks || []).filter(function (x) { return x.id === rawBid || baseId(x.id) === cleanT; })[0] || null;
    var snap = sch.meta.isToday ? getSnapNowMin() : ((blk && blk.startMin) || sch.meta.wakeMin);
    var earlier = [];
    var seenTarget = false;
    (sch.activeBlocks || []).forEach(function (x) {
      if (x.zone || x.isDone) return;
      var cid = baseId(x.id);
      if (cid === cleanT) { seenTarget = true; return; }
      if (!seenTarget && x.cardType !== 'HARD_ANCHOR') earlier.push(x);
    });
    return {
      block: blk,
      cleanId: cleanT,
      snapMin: snap,
      snapHm: m2hm(snap),
      cutoffHm: sch.meta.studyCutoffHm || '18:15',
      gapMin: sch.meta.gapMin,
      earlierPending: earlier
    };
  }

  function startCardFromHere(d, rawBid, mode) {
    d = d || curDay();
    var cleanT = baseId(rawBid || '');
    var sch0 = solve(d);
    var blk = (sch0.allBlocks || []).filter(function (x) { return x.id === rawBid || baseId(x.id) === cleanT; })[0];
    if (!blk || blk.isDone) return null;
    if (blk.cardType === 'HARD_ANCHOR') {
      TELC.showToast('🔒 Hard Anchor Immovable', 'Fixed appointments, shifts & Sanctuary hold exact clock times.', false);
      return null;
    }

    var isCatchBack = (mode === 'catchback');
    var snap = sch0.meta.isToday ? getSnapNowMin() : (blk.startMin || sch0.meta.wakeMin);

    /* 1. Promote `cleanT` to #1 pending movable card & rotate earlier unchecked movable cards right behind it (Q2A) */
    var movBefore = [], movAfter = [], fixedSlots = [], allPreIds = [], seenPre = {};
    (sch0.activeBlocks || []).concat(sch0.allBlocks || []).forEach(function (x) {
      if (x.zone) return;
      var id = baseId(x.id);
      if (seenPre[id]) return;
      seenPre[id] = 1;
      allPreIds.push({ id: id, blk: x });
    });

    var hitTarget = false;
    allPreIds.forEach(function (entry) {
      var x = entry.blk, id = entry.id;
      if (id === cleanT) { hitTarget = true; return; }
      var isMovableActive = (!x.isDone && !x.skipped && x.cardType !== 'HARD_ANCHOR');
      if (!isMovableActive) {
        fixedSlots.push(id);
      } else if (!hitTarget) {
        movBefore.push(id);
      } else {
        movAfter.push(id);
      }
    });

    var nextOrder = fixedSlots.concat([cleanT], movBefore, movAfter);
    TELC.state.dayCardOrder[d.id] = TELC.state.dayBlockOrders[d.id] = nextOrder;

    /* 2. Clear non-pinned manualAnchorMin locks across movable cards & release Soft-Anchor floor if starting early */
    var ovm = getOvMap(d.id, true);
    Object.keys(ovm).forEach(function (k) {
      var o = ovm[k];
      if (!o) return;
      delete o.manualAnchorMin; delete o.manualStartMin; delete o.customAnchorMin;
      if (isCatchBack) delete o.manualOverrun;
    });
    var tOv = getOv(d.id, cleanT, true);
    tOv.skipped = false;
    delete tOv.manualOverrun;
    if (blk.cardType === 'SOFT_ANCHOR') {
      tOv.softFloorOverrideMin = snap;
    }

    /* 3. Advance flow cursor to `snap` & set compression policy (`resume` vs `catchback`) */
    TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {};
    TELC.state.dayFlowCursor[d.id] = { startMin: snap };
    TELC.state.dayCatchCompress = TELC.state.dayCatchCompress || {};
    TELC.state.dayCatchCompress[d.id] = isCatchBack;

    var after = solve(d);
    if (isCatchBack) {
      TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {};
      TELC.state.dayTransitionMin[d.id] = after.meta.effGapMin;
    }

    TELC.saveState(true);
    TELC.renderMain();

    var placed = (after.activeBlocks || []).filter(function (x) { return baseId(x.id) === cleanT; })[0];
    var rangeStr = placed ? (placed.startHm + '–' + placed.endLabel) : m2hm(snap);
    var rotNote = movBefore.length ? (' • Queued ' + movBefore.length + ' earlier card' + (movBefore.length > 1 ? 's' : '') + ' right after') : '';

    if (isCatchBack) {
      TELC.showToast(
        '⚡ Started at ' + rangeStr + ' & Caught Back',
        'Gap ' + after.meta.effGapMin + 'm' + rotNote + (after.deferredBlocks.length ? (' • ' + after.deferredBlocks.length + ' in Overrun.') : (' • Fits before ' + after.meta.studyCutoffHm + '!')),
        false
      );
    } else {
      TELC.showToast(
        '⏩ Started at ' + rangeStr,
        'Kept ' + after.meta.gapMin + 'm gaps & full durations' + rotNote + (after.deferredBlocks.length ? (' • ' + after.deferredBlocks.length + ' parked in Overrun.') : '.'),
        false
      );
    }
    return after;
  }

  function syncQaDom() {
    var g = function (id) { var e = document.getElementById(id); return e ? e.value : null; };
    if (g('v227-qa-title') !== null) qaUi.title = g('v227-qa-title');
    if (g('v227-qa-detail') !== null) qaUi.detail = g('v227-qa-detail');
    if (g('v227-qa-date') !== null) qaUi.dateId = g('v227-qa-date');
    if (g('v227-qa-rep') !== null) qaUi.repeat = g('v227-qa-rep');
    if (g('v227-qa-start') !== null) qaUi.startHm = g('v227-qa-start');
    if (g('v227-qa-end') !== null) qaUi.endHm = g('v227-qa-end');
    if (g('v227-qa-target') !== null) qaUi.targetHm = g('v227-qa-target');
    if (g('v227-qa-prio') !== null) qaUi.prio = Number(g('v227-qa-prio')) || 4;
    if (g('v227-qa-pos') !== null) qaUi.pos = g('v227-qa-pos') || 'end';
  }

  function renderQuickAddDrawer() {
    if (!qaUi.mode) return '';
    var d = curDay(), dateVal = qaUi.dateId || d.id, wdLbl = WD_NAMES[isoWeekday(dateVal)];
    if (qaUi.mode === 'break') {
      var bDur = [10, 15, 25].indexOf(Number(qaUi.dur)) !== -1 ? Number(qaUi.dur) : 15;
      var bPos = qaUi.pos === 'end' ? 'end' : 'next';
      return '<div class="mt-2 p-3 rounded-xl bg-sky-50/90 border border-sky-300 space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-sky-950">☕ Add Buffer Break (Absorbs adjacent gaps • shrinks to 5m first if tight)</span><button type="button" data-act="v227-qa-close" class="bg !py-0.5 !px-2">&times;</button></div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
          '<input id="v227-qa-title" type="text" value="' + esc(qaUi.title) + '" placeholder="Break label (optional: Coffee, Stretch, Baby Check)..." class="in sm:col-span-2" />' +
          '<select id="v227-qa-pos" class="sl"><option value="next" ' + (bPos==='next'?'selected':'') + '>Placement: Next Up (After Current Block)</option><option value="end" ' + (bPos==='end'?'selected':'') + '>Placement: Afternoon Queue</option></select>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5"><span class="text-[11px] font-bold text-slate-600">Duration:</span>' +
            [10, 15, 25].map(function (m) {
              return '<button type="button" data-act="v234-qa-brk-dur" data-dur="' + m + '" class="' + (bDur === m ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + m + 'm</button>';
            }).join('') +
          '</div>' +
          '<button type="button" data-act="v227-qa-save" class="bp !py-1 !px-3">☕ + Insert ' + bDur + 'm Break</button>' +
        '</div></div>';
    }
    var isAppt = (qaUi.mode === 'appt'), cutoffHm = ensureDayCfg(d).dinnerTime || '18:15';
    var eveWarn = isAppt && hm2m(qaUi.endHm) > hm2m(cutoffHm);
    var repSel = '<select id="v227-qa-rep" class="sl"><option value="once" ' + (qaUi.repeat==='once'?'selected':'') + '>Repeat: Once</option><option value="daily" ' + (qaUi.repeat==='daily'?'selected':'') + '>Repeat: Daily</option><option value="weekly" ' + (qaUi.repeat==='weekly'?'selected':'') + '>Repeat: Weekly (' + wdLbl + ')</option></select>';
    var errHtml = qaUi.err ? '<div class="p-2 rounded-lg bg-rose-100 border border-rose-300 text-rose-950 font-bold">⚠️ ' + esc(qaUi.err) + '</div>' : '';
    var eveHtml = eveWarn ? '<div class="p-1.5 rounded-lg bg-amber-100 border border-amber-300 text-amber-950 text-[11px] font-bold">⚠️ Evening Override: Carves into your ' + esc(cutoffHm) + '+ Protected Evening Sanctuary.</div>' : '';
    var recBtns = (qaUi.editId && qaUi.isRec) ? '<button type="button" data-act="v227-qa-save" data-scope="today" class="ba !py-1 !px-2.5">📌 Today Only</button><button type="button" data-act="v227-skip-occ" data-bid="' + esc(qaUi.editId) + '" class="bg !py-1 !px-2 !text-rose-700">⏭️ Skip Today</button>' : '';

    if (isAppt) {
      return '<div class="mt-2 p-3 rounded-xl bg-rose-50/85 border border-rose-300 space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-rose-950">' + (qaUi.editId ? '✏️ Edit Appointment' : '📅 Add Fixed Appointment') + ' (🔒 HARD_ANCHOR — Immovable)</span><button type="button" data-act="v227-qa-close" class="bg !py-0.5 !px-2">&times;</button></div>' + errHtml + eveHtml +
        '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2"><input id="v227-qa-title" type="text" value="' + esc(qaUi.title) + '" placeholder="Appointment title (e.g., Kinderarzt, Live Class)..." class="in sm:col-span-2" /><input id="v227-qa-date" type="date" value="' + esc(dateVal) + '" class="in font-mono" />' + repSel + '</div>' +
        '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2"><label class="flex items-center gap-1 font-bold"><span>Start</span><input id="v227-qa-start" type="time" value="' + esc(qaUi.startHm) + '" class="in font-mono" /></label><label class="flex items-center gap-1 font-bold"><span>End</span><input id="v227-qa-end" type="time" value="' + esc(qaUi.endHm) + '" class="in font-mono" /></label><input id="v227-qa-detail" type="text" value="' + esc(qaUi.detail) + '" placeholder="Location / note (optional)..." class="in col-span-2" /></div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-1"><span class="text-[11px] font-bold text-slate-600">Quick Dur:</span>' + [30,45,60,90].map(function (m) { return '<button type="button" data-act="v227-qa-appt-dur" data-dur="' + m + '" class="bg !py-1 !px-2 !text-[11px]">' + m + 'm</button>'; }).join('') + '</div><div class="flex flex-wrap gap-1.5">' + recBtns + '<button type="button" data-act="v227-qa-save" class="br !py-1 !px-3">🔒 ' + (qaUi.editId ? (qaUi.isRec ? 'Save Series' : 'Save Changes') : 'Lock Appointment') + '</button></div></div></div>';
    }
    return '<div class="mt-2 p-3 rounded-xl bg-teal-50/85 border border-teal-300 space-y-2 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-teal-950">' + (qaUi.editId ? '✏️ Edit Task' : '✅ Add Elastic Task') + ' (FLOATING if Target blank • SOFT_ANCHOR if Target set)</span><button type="button" data-act="v227-qa-close" class="bg !py-0.5 !px-2">&times;</button></div>' + errHtml +
      '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2"><input id="v227-qa-title" type="text" value="' + esc(qaUi.title) + '" placeholder="Task title (e.g., Pharmacy, Call Hausverwaltung)..." class="in sm:col-span-2" /><input id="v227-qa-date" type="date" value="' + esc(dateVal) + '" class="in font-mono" />' + repSel + '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2"><label class="flex items-center gap-1 font-bold"><span>Target</span><input id="v227-qa-target" type="time" value="' + esc(qaUi.targetHm) + '" class="in font-mono" /></label><select id="v227-qa-pos" class="sl"><option value="end" ' + (qaUi.pos==='end'?'selected':'') + '>Queue: End of Afternoon (Default)</option><option value="next" ' + (qaUi.pos==='next'?'selected':'') + '>Queue: Next Up</option></select><select id="v227-qa-prio" class="sl"><option value="2" ' + (qaUi.prio===2?'selected':'') + '>Priority: Low (Drops before Study)</option><option value="4" ' + (qaUi.prio===4?'selected':'') + '>Priority: Normal</option><option value="7" ' + (qaUi.prio===7?'selected':'') + '>Priority: High (Protected)</option></select></div>' +
      '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-1"><span class="text-[11px] font-bold text-slate-600">Duration:</span>' + [15,25,30,45,60].map(function (m) { return '<button type="button" data-act="v227-qa-task-dur" data-dur="' + m + '" class="' + (qaUi.dur===m?'bd':'bg') + ' !py-1 !px-2 !text-[11px]">' + m + 'm</button>'; }).join('') + '</div><div class="flex flex-wrap gap-1.5">' + recBtns + '<button type="button" data-act="v227-qa-save" class="bp !py-1 !px-3">' + (qaUi.editId ? (qaUi.isRec ? 'Save Series' : 'Save Task') : '+ Add Task') + '</button></div></div></div>';
  }

  /* AI-Teacher Controlled Duration & Highest-ROI Focus Sizer (`👩‍🏫 + Teacher Task`) */
  function addAiSizedTeacherTask(optDay) {
    var d = optDay || curDay(), st = TELC.state, sch = solve(d), meta = sch.meta;
    var freeMin = Number(meta.preDinnerFreeMin) || 0;
    var wm = meta.workMode || 'none';
    var heavyWork = (wm === 'work_commute' || wm === 'work_trip');
    var maxCap = heavyWork ? 30 : 45;
    var dur, fitNote;
    if (freeMin < 15) {
      /* Approved Q4A: Insert crisp 10–15m micro-session Next Up; DaySolver shrinks breaks/gaps first */
      dur = heavyWork ? 10 : 15;
      fitNote = 'Pre-' + meta.studyCutoffHm + ' window tight (' + freeMin + 'm open) → fit ' + dur + 'm micro-session by tightening breaks/gaps';
    } else {
      var buf = freeMin >= 35 ? 10 : 5;
      dur = Math.max(10, Math.min(maxCap, Math.floor((freeMin - buf) / 5) * 5));
      fitNote = freeMin + 'm open before ' + meta.studyCutoffHm + ' (kept ' + (freeMin - dur) + 'm buffer)';
    }

    var vocPlan = (TELC.VocabStudio && typeof TELC.VocabStudio.buildTodayAiQueue === 'function')
      ? TELC.VocabStudio.buildTodayAiQueue()
      : { dueCount: 0, cards: [] };
    var dueAnki = Number(vocPlan.dueCount) || 0;
    var coreLes = (TELC._coreRef && TELC._coreRef.lessons) || [];
    var sbDone = coreLes.filter(function (l) { return (st.sbLessonDone || {})[l.id]; }).length;
    var sbTotal = coreLes.length || 10;
    var met = (TELC.StudyTelemetry && typeof TELC.StudyTelemetry.getMetrics === 'function')
      ? TELC.StudyTelemetry.getMetrics(d.id)
      : { outMin: 0, repMin: 0, inpMin: 0, actVault: 0 };
    var wk = (typeof TELC.v19AnalyzeWeaknesses === 'function') ? TELC.v19AnalyzeWeaknesses() : { totalActive: 0, ranked: [] };
    var topW = (wk.ranked && wk.ranked[0]) || null;

    var pick = { kind:'teach', sub:'oral', uid:'', title:'👩‍🏫 AI Teacher: Speaking & Fachsprache (' + dur + 'm)', why:'Active C1 & Engineering/VDE speaking fluency' };
    if (dur <= 15 && dueAnki >= 3) {
      pick = { kind:'vocab', sub:'vocab', uid:'', title:'👩‍🏫 AI Teacher: Visual Anki Sprint (' + dur + 'm)', why:dueAnki + ' due Anki SM-2 cards fit cleanly in ' + dur + 'm' };
    } else if (topW && topW.weight >= 4) {
      pick = { kind:'drill', sub:topW.target.sub || 'corrections', uid:topW.target.unitId || '', title:'👩‍🏫 AI Teacher: ' + topW.cat + ' Vault Repair (' + dur + 'm)', why:topW.count + ' active ' + topW.cat + ' error(s) (' + topW.weight + '× weight)' };
    } else if (dur >= 25 && met.outMin === 0 && (sch.split.out || 0) < 25) {
      var useBrief = (isoWeekday(d.id) % 2 === 1);
      pick = useBrief
        ? { kind:'teach', sub:'write', uid:'', title:'👩‍🏫 AI Teacher: 25m Timed Brief (' + dur + 'm)', why:'0m written output logged today (60% exam weight)' }
        : { kind:'teach', sub:'oral', uid:'', title:'👩‍🏫 AI Teacher: Oral & Speaking Academy (' + dur + 'm)', why:'0m spoken output logged today (60% output balance)' };
    } else if (dueAnki >= 5) {
      pick = { kind:'vocab', sub:'vocab', uid:'', title:'👩‍🏫 AI Teacher: Visual Anki & Orbit (' + dur + 'm)', why:dueAnki + ' due Anki cards ready for spaced-repetition review' };
    } else if (sbDone < sbTotal && (dur <= 25 || (topW && /Word Order|Prepositions|Cases/.test(topW.cat)))) {
      pick = { kind:'teach', sub:'lessons', uid:'', title:'👩‍🏫 AI Teacher: SB Signal Lesson (' + dur + 'm)', why:sbDone + '/' + sbTotal + ' Sprachbausteine signal units mastered' };
    } else if (topW) {
      pick = { kind:'drill', sub:topW.target.sub || 'corrections', uid:topW.target.unitId || '', title:'👩‍🏫 AI Teacher: ' + topW.cat + ' Focus (' + dur + 'm)', why:'Targeted Vault repair (' + topW.cat + ')' };
    }

    var added = addUserCard(d.id, {
      cardType:'STUDY_MODULE', kind:pick.kind, title:pick.title,
      detail:'AI-Sized: ' + pick.why + ' • ' + fitNote,
      dur:dur, priority:5, pos:freeMin < 15 ? 'next' : 'end',
      targetTab:pick.sub, targetUnitId:pick.uid
    });
    TELC.renderMain();
    TELC.showToast('👩‍🏫 +' + dur + 'm Teacher Task Scheduled', pick.why + ' • ' + fitNote + '.', false);
    return added;
  }

  Object.assign(TELC.DaySolver, {
    findCustomPreset:findCustomPreset, addAiSizedTeacherTask:addAiSizedTeacherTask,
    addUserCard:addUserCard, addBonusBlock:addBonusBlock, removeBonusBlock:removeBonusBlock,
    shiftFlowFrom:shiftFlowFrom, setStartTime:setStartTime, setEndTime:setEndTime, nudgeDur:nudgeDur,
    catchBack:catchBack, reorderCard:reorderCard, renderQuickAddDrawer:renderQuickAddDrawer,
    previewStartCard:previewStartCard, startCardFromHere:startCardFromHere
  });

  TELC.v19AddScheduleBlock = function (opts) { var it = addBonusBlock(null, opts || {}); TELC.renderMain(); TELC.showToast('✓ Schedule Updated', it.title + ' (' + it.dur + 'm) cascaded cleanly.', false); return it; };
  TELC.v19GetExtraBlocksForDay = function (dayId) { migrateDay(dayId); return collectUserCardsForDay(dayId); };

  TELC.registerActions({
    'v227-qa-open': function (el) {
      var m = el.getAttribute('data-mode') || 'appt', d = curDay();
      if (qaUi.mode === m && !qaUi.editId) { qaUi.mode = ''; TELC.renderMain(); return; }
      var snap = Math.min(1050, Math.max(450, Math.ceil(getNowMin() / 15) * 15));
      qaUi = { mode:m, editId:'', isRec:false, dateId:d.id, repeat:'once', title:'', detail:'', startHm:m2hm(snap), endHm:m2hm(snap + 45), dur:m==='appt'?45:(m==='break'?15:25), targetHm:'', prio:m==='break'?1:4, pos:m==='break'?'next':'end', err:'' };
      TELC.renderMain(); var inp = document.getElementById('v227-qa-title'); if (inp) inp.focus();
    },
    'v234-qa-brk-dur': function (el) { syncQaDom(); qaUi.dur = Number(el.getAttribute('data-dur')) || 15; TELC.renderMain(); },
    'v234-add-teacher-task': function () { addAiSizedTeacherTask(curDay()); },
    'v227-edit-card': function (el) {
      var d = curDay(), clean = baseId(el.getAttribute('data-bid')), u = collectUserCardsForDay(d.id).filter(function (x) { return x.id === clean; })[0];
      if (!u) return;
      var isAp = (u.cardType === 'HARD_ANCHOR'), sM = typeof u.targetStartMin === 'number' ? u.targetStartMin : 600;
      qaUi = { mode:isAp?'appt':'task', editId:u.id, isRec:Boolean(u.isRecurring), dateId:d.id, repeat:u.repeat||'once', title:String(u.title||'').replace(/^[📅✅☕]\s*/, ''), detail:u.detail||'', startHm:m2hm(sM), endHm:m2hm(sM + (u.dur||30)), dur:u.dur||25, targetHm:(!isAp && typeof u.targetStartMin === 'number') ? m2hm(u.targetStartMin) : '', prio:u.priority||4, pos:u.pos||'end', err:'' };
      TELC.renderMain(); var inp = document.getElementById('v227-qa-title'); if (inp) inp.focus();
    },
    'v227-qa-close': function () { qaUi.mode = ''; qaUi.editId = ''; qaUi.err = ''; TELC.renderMain(); },
    'v227-qa-appt-dur': function (el) { syncQaDom(); qaUi.endHm = m2hm(hm2m(qaUi.startHm) + (Number(el.getAttribute('data-dur')) || 45)); TELC.renderMain(); },
    'v227-qa-task-dur': function (el) { syncQaDom(); qaUi.dur = Number(el.getAttribute('data-dur')) || 25; TELC.renderMain(); },
    'v227-skip-occ': function (el) { var d = curDay(); removeBonusBlock(d.id, el.getAttribute('data-bid'), true); qaUi.mode = ''; TELC.renderMain(); TELC.showToast('⏭️ Skipped Today Only', 'Recurring series stays active on future days.', false); },
    'v227-qa-save': function (el) {
      syncQaDom();
      var title = String(qaUi.title || '').trim(), targetDate = qaUi.dateId || curDay().id, scope = el && el.getAttribute('data-scope');
      if (qaUi.mode === 'break') {
        var bDur = [10, 15, 25].indexOf(Number(qaUi.dur)) !== -1 ? Number(qaUi.dur) : 15;
        var bPos = qaUi.pos === 'end' ? 'end' : 'next';
        var bLbl = title ? ('☕ ' + title) : ('☕ Buffer Break (' + bDur + 'm)');
        addUserCard(curDay().id, { cardType:'BUFFER_BREAK', kind:'break', title:bLbl, detail:'Absorbs adjacent gaps • shrinks to 5m first', dur:bDur, priority:1, pos:bPos });
        qaUi.mode = ''; qaUi.editId = ''; qaUi.err = '';
        TELC.renderMain();
        TELC.showToast('☕ +' + bDur + 'm Break Added', bPos === 'next' ? 'Slotted Next Up without extra gap padding.' : 'Queued into your afternoon flow.', false);
        return;
      }
      if (!title) { qaUi.err = 'Please enter a short title.'; TELC.renderMain(); return; }
      if (qaUi.mode === 'appt') {
        var sM = hm2m(qaUi.startHm), eM = hm2m(qaUi.endHm); if (eM <= sM) eM = sM + 30;
        var hit = findApptConflict(targetDate, sM, eM, qaUi.editId || '');
        if (hit) { qaUi.err = 'Time Conflict with "' + hit.title + '" (' + m2hm(hit.targetStartMin) + '–' + m2hm(hit.targetStartMin + hit.dur) + '). Adjust Start or End time.'; TELC.renderMain(); return; }
        var pfxTitle = '📅 ' + title, durA = eM - sM, now = Date.now();
        if (qaUi.editId) {
          var rc = findRecurring(qaUi.editId), sg = findUserSingle(curDay().id, qaUi.editId);
          if (rc && scope === 'today') { rc.exceptions = rc.exceptions || {}; rc.exceptions[targetDate] = { title:pfxTitle, detail:qaUi.detail, targetStartMin:sM, dur:durA, updatedAt:now }; rc.updatedAt = now; }
          else if (rc) { Object.assign(rc, { title:pfxTitle, detail:qaUi.detail, targetStartMin:sM, dur:durA, repeat:qaUi.repeat, weekday:isoWeekday(targetDate), updatedAt:now }); }
          else if (sg) {
            if (qaUi.repeat !== 'once' || targetDate !== curDay().id) { removeBonusBlock(curDay().id, sg.id, false); addUserCard(targetDate, { cardType:'HARD_ANCHOR', kind:'appt', repeat:qaUi.repeat, title:pfxTitle, detail:qaUi.detail||'Fixed Appointment', dur:durA, targetStartMin:sM, priority:7 }); }
            else Object.assign(sg, { title:pfxTitle, detail:qaUi.detail, targetStartMin:sM, dur:durA, updatedAt:now });
          }
        } else addUserCard(targetDate, { cardType:'HARD_ANCHOR', kind:'appt', repeat:qaUi.repeat, title:pfxTitle, detail:qaUi.detail||'Fixed Appointment (Immovable)', dur:durA, targetStartMin:sM, priority:7 });
        qaUi.mode = ''; qaUi.editId = ''; qaUi.err = ''; TELC.saveState(true); TELC.renderMain();
        TELC.showToast('🔒 Appointment Saved (' + m2hm(sM) + '–' + m2hm(eM) + ')', targetDate === curDay().id ? 'Schedule cascaded cleanly around your appointment.' : ('Scheduled on ' + targetDate + '.'), false);
      } else {
        var hasTg = Boolean(String(qaUi.targetHm || '').trim()), tgM = hasTg ? hm2m(qaUi.targetHm) : null, ct = hasTg ? 'SOFT_ANCHOR' : 'FLOATING', tTitle = '✅ ' + title, nowT = Date.now();
        if (qaUi.editId) {
          var rcT = findRecurring(qaUi.editId), sgT = findUserSingle(curDay().id, qaUi.editId);
          if (rcT && scope === 'today') { rcT.exceptions = rcT.exceptions || {}; rcT.exceptions[targetDate] = { title:tTitle, cardType:ct, targetStartMin:tgM, dur:qaUi.dur, priority:qaUi.prio, pos:qaUi.pos, updatedAt:nowT }; rcT.updatedAt = nowT; }
          else if (rcT) Object.assign(rcT, { title:tTitle, cardType:ct, targetStartMin:tgM, dur:qaUi.dur, priority:qaUi.prio, pos:qaUi.pos, repeat:qaUi.repeat, weekday:isoWeekday(targetDate), updatedAt:nowT });
          else if (sgT) {
            if (qaUi.repeat !== 'once' || targetDate !== curDay().id) { removeBonusBlock(curDay().id, sgT.id, false); addUserCard(targetDate, { cardType:ct, kind:'task', repeat:qaUi.repeat, title:tTitle, dur:qaUi.dur, targetStartMin:tgM, priority:qaUi.prio, pos:qaUi.pos }); }
            else Object.assign(sgT, { title:tTitle, cardType:ct, targetStartMin:tgM, dur:qaUi.dur, priority:qaUi.prio, pos:qaUi.pos, updatedAt:nowT });
          }
        } else addUserCard(targetDate, { cardType:ct, kind:'task', repeat:qaUi.repeat, title:tTitle, detail:hasTg?('Target ' + qaUi.targetHm + ' (Soft Anchor)'):'Floating Task', dur:qaUi.dur, targetStartMin:tgM, priority:qaUi.prio, pos:qaUi.pos });
        qaUi.mode = ''; qaUi.editId = ''; qaUi.err = ''; TELC.saveState(true); TELC.renderMain();
        TELC.showToast('✅ Task Saved', targetDate === curDay().id ? 'Slotted into your adaptive schedule.' : ('Scheduled on ' + targetDate + '.'), false);
      }
    },
    /* Q11 + Q12(A): Independent Part 1/2 & Part 2/2 Checkboxes + Instant Early-Finish Pull & OVERRUN Rescue */
    'toggle-block': function (el) {
      var d = curDay(), id = d.id, rawBid = el.getAttribute('data-bid');
      var sch = solve(d), prevDefCnt = (sch.deferredBlocks || []).length;
      var blk = sch.allBlocks.filter(function (x) { return x.id === rawBid; })[0];
      TELC.state.dayBlocksDone[id] = TELC.state.dayBlocksDone[id] || {};
      var nextDone = !TELC.state.dayBlocksDone[id][rawBid];
      TELC.state.dayBlocksDone[id][rawBid] = nextDone;
      if (!nextDone && blk && TELC.ScheduleAutoTimer && TELC.ScheduleAutoTimer.markFamilyReopened && TELC.ScheduleAutoTimer.isFamilyBlock(blk)) {
        TELC.ScheduleAutoTimer.markFamilyReopened(rawBid, blk.dur || 25, id);
      }
      if (rawBid === 'fam_eve_sanctuary') { delete TELC.state.dayBlocksDone[id].dinner; delete TELC.state.dayBlocksDone[id].faith_fam_devo; }
      var ov = getOv(id, rawBid, true), freedNow = 0;
      if (nextDone && blk && !blk.skipped) {
        var snap = getSnapNowMin();
        ov.completedAtMin = snap;
        if (!blk.zone && (!sch.meta.isToday || snap <= blk.startMin + 2)) {
          /* Completed ahead of scheduled window -> release 100% of its scheduled slot! */
          ov.completedAhead = true;
          ov.frozenStartMin = sch.meta.isToday ? snap : blk.startMin;
          ov.frozenDur = 0;
          freedNow = blk.dur;
        } else if (!blk.zone && sch.meta.isToday && snap < blk.endMin - 3) {
          /* Completed early mid-block -> freeze actual elapsed time & release unused remainder! */
          delete ov.completedAhead;
          ov.frozenStartMin = blk.startMin;
          ov.frozenDur = Math.max(5, snap - blk.startMin);
          freedNow = Math.max(0, blk.dur - ov.frozenDur);
          /* Pull flow cursor up if nothing else was holding it back */
          if (TELC.state.dayFlowCursor && TELC.state.dayFlowCursor[id] && TELC.state.dayFlowCursor[id].startMin > snap) {
            TELC.state.dayFlowCursor[id].startMin = snap;
          }
        } else if (!blk.zone && sch.meta.isToday && snap > blk.endMin + 2) {
          /* Completed late on Today -> freeze actual elapsed run & advance flow cursor to NOW so zero past holes open! */
          delete ov.completedAhead;
          ov.frozenStartMin = blk.startMin;
          ov.frozenDur = Math.max(blk.dur, Math.min(240, snap - blk.startMin));
          TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {};
          var prevCur = (TELC.state.dayFlowCursor[id] && typeof TELC.state.dayFlowCursor[id].startMin === 'number') ? TELC.state.dayFlowCursor[id].startMin : -1;
          ov.prevFlowCursorMin = prevCur;
          if (snap > prevCur) TELC.state.dayFlowCursor[id] = { startMin: snap };
        } else {
          delete ov.completedAhead;
          ov.frozenStartMin = blk.startMin;
          ov.frozenDur = blk.dur;
        }
        if (blk.splitPart === '1/2' && blk.splitRemDur) ov.splitRemDur = blk.splitRemDur;
      } else {
        if (typeof ov.prevFlowCursorMin === 'number' && TELC.state.dayFlowCursor) {
          if (ov.prevFlowCursorMin < 0) delete TELC.state.dayFlowCursor[id];
          else TELC.state.dayFlowCursor[id] = { startMin: ov.prevFlowCursorMin };
        }
        delete ov.prevFlowCursorMin;
        delete ov.frozenStartMin; delete ov.frozenDur; delete ov.completedAtMin; delete ov.completedAhead;
        if (!nextDone && ov.splitRemDur) { delete ov.splitRemDur; delete TELC.state.dayBlocksDone[id][rawBid + '__part2']; }
      }
      if (rawBid === 'faith') { TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; TELC.state.dayHabits[id].faith = nextDone; }
      if (rawBid === 'fam_eve_sanctuary') { TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; TELC.state.dayHabits[id].family = nextDone; }
      if (rawBid === 'faith_eve_devo') { TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; TELC.state.dayHabits[id].sleep = nextDone; }
      TELC.saveState(true);
      var afterSch = solve(d), rescuedN = Math.max(0, prevDefCnt - (afterSch.deferredBlocks || []).length);
      TELC.renderMain();
      if (nextDone && (freedNow >= 5 || rescuedN > 0)) {
        TELC.showToast('🟢 +' + freedNow + 'm Time Released!',
          rescuedN > 0 ? ('Auto-rescued ' + rescuedN + ' item(s) from Overrun into your freed window!') : 'Freed minutes are now open for extra tasks or earlier blocks.', false);
      }
    },
    'apply-preset': function (el) {
      var pid = el.getAttribute('data-preset'), d = curDay();
      var cust = findCustomPreset(pid);
      var p = PRESETS[pid] || (cust && Object.assign({}, cust.cfg, { id:cust.id, name:cust.name, desc:cust.desc, cat:cust.cat }));
      if (!p) return;
      TELC.state.dayConfigs[d.id] = JSON.parse(JSON.stringify(p));
      if (p.id === 'holiday' && TELC.state.holidayStudyOverride) delete TELC.state.holidayStudyOverride[d.id];
      if (TELC.state.dayFlowCursor) delete TELC.state.dayFlowCursor[d.id];
      if (TELC.state.dayCatchCompress) delete TELC.state.dayCatchCompress[d.id];
      if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
      var ovm = getOvMap(d.id, false), dn = TELC.state.dayBlocksDone[d.id] || {};
      Object.keys(ovm).forEach(function (k) { if (!dn[k]) delete ovm[k]; else ovm[k] = { frozenStartMin:ovm[k].frozenStartMin, frozenDur:ovm[k].frozenDur, splitRemDur:ovm[k].splitRemDur }; });
      TELC.saveState(true); TELC.renderMain();
    },
    'v234-save-custom-preset': function () {
      var d = curDay(), c = ensureDayCfg(d), inp = document.getElementById('v234-scen-name');
      var nm = String((inp && inp.value) || '').trim();
      if (!nm) { TELC.showToast('Name Your Scenario', 'Enter a short name (e.g., "Early Friday Site" or "Hannover Trip") before saving.', false); if (inp) inp.focus(); return; }
      var wm = c.workMode || 'none', cat = wm !== 'none' ? 'work' : 'sab', now = Date.now();
      var descParts = [ (c.wakeTime||'06:00') + '–' + (c.bedTime||'22:15') ];
      if (wm === 'work_std') descParts.push('Work ' + (c.workStart||'08:00') + '–' + (c.workEnd||'17:00'), (c.studyMin||0) + 'm DE');
      else if (wm === 'work_commute') descParts.push('Train ' + (c.commuteOutStart||'04:30'), ((Number(c.trainOutGermanMin)||0)+(Number(c.trainRetGermanMin)||0)+(Number(c.studyMin)||0)) + 'm DE');
      else if (wm === 'work_trip') descParts.push(c.tripSubType === 'sameday' ? 'Same-Day Return' : ('Hotel • 📞 ' + (c.tripCallTime||'19:30')));
      else descParts.push((c.studyMin||0) + 'm Study', 'Ex ' + (c.exerciseTime||'15:30'));
      var pid = 'cp_' + now + '_' + Math.floor(Math.random() * 999);
      var cfgSnap = JSON.parse(JSON.stringify(c));
      cfgSnap.id = pid; cfgSnap.name = nm; cfgSnap.cat = cat;
      TELC.state.customDayPresets = TELC.state.customDayPresets || [];
      TELC.state.customDayPresets.unshift({ id:pid, cat:cat, name:'⭐ ' + nm, desc:descParts.join(' • '), cfg:cfgSnap, updatedAt:now, deleted:false });
      c.id = pid;
      if (inp) inp.value = '';
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('💾 Custom Scenario Saved', 'Added "⭐ ' + nm + '" to your Adaptive Day Architecture shelf.', false);
    },
    'v234-del-custom-preset': function (el, ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      var pid = el.getAttribute('data-preset'), now = Date.now();
      (TELC.state.customDayPresets || []).forEach(function (p) {
        if (p && p.id === pid) { p.deleted = true; p.updatedAt = now; }
      });
      var d = curDay();
      if (TELC.state.dayConfigs[d.id] && TELC.state.dayConfigs[d.id].id === pid) TELC.state.dayConfigs[d.id].id = 'custom';
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('🗑️ Custom Scenario Removed', 'Removed from preset shelf.', false);
    },
    'v234-apply-mon-fri': function () {
      var d = curDay(), srcCfg = JSON.parse(JSON.stringify(ensureDayCfg(d)));
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.id);
      if (!m) return;
      var cursor = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
      var applied = [];
      for (var step = 0; step < 10 && applied.length < 5; step++) {
        var dt = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + step, 12, 0, 0);
        var wd = dt.getDay();
        if (wd >= 1 && wd <= 5) {
          var iso = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
          TELC.state.dayConfigs[iso] = JSON.parse(JSON.stringify(srcCfg));
          var ovm = getOvMap(iso, false), dn = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[iso]) || {};
          Object.keys(ovm).forEach(function (k) { if (!dn[k]) delete ovm[k]; });
          applied.push(iso);
        }
      }
      if (typeof TELC.rebuildDynamicSprintDays === 'function') TELC.rebuildDynamicSprintDays();
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('📅 Applied to ' + applied.length + ' Weekdays (Mon–Fri)', applied[0] + ' → ' + applied[applied.length - 1] + ' updated cleanly.', false);
    },
    'sched-pin': function (el) {
      var d = curDay(), clean = baseId(el.getAttribute('data-bid')), blk = solve(d).allBlocks.filter(function (x) { return baseId(x.id) === clean; })[0];
      if (!blk || blk.isDone || blk.isProtectedSanctuary || blk.isFinalCard) return;
      if (blk.isUserCard && blk.kind === 'appt') { TELC.showToast('🔒 Appointment Is Immovable', 'Tap ✏️ Edit on the appointment to adjust its time.', false); return; }
      var ov = getOv(d.id, clean, true);
      if (ov.hardPin) { delete ov.hardPin; delete ov.pinStartMin; TELC.showToast('🔓 Unpinned to Adaptive Flow', blk.title + ' can cascade again.', false); }
      else { ov.hardPin = true; ov.pinStartMin = blk.startMin; delete ov.manualAnchorMin; TELC.showToast('🔒 Hard-Pinned at ' + blk.startHm, blk.title + ' is now an immovable Hard Anchor.', false); }
      TELC.saveState(true); TELC.renderMain();
    },
    'sched-shift-now': function (el) { var d = curDay(), bid = el.getAttribute('data-bid'); setStartTime(d, bid, getSnapNowMin()); TELC.renderMain(); TELC.showToast('📍 Moved to ' + m2hm(getSnapNowMin()), 'Overrode Soft Anchors & cascaded downstream.', false); },
    'sched-start-now': function (el) {
      var d = curDay(), bid = el.getAttribute('data-bid'), snap = getSnapNowMin(); setStartTime(d, bid, snap);
      var blk = solve(d).allBlocks.filter(function (x) { return x.id === bid || baseId(x.id) === baseId(bid); })[0];
      if (blk) { var t = TELC.activeTimer; t.mode = 'run'; t.label = blk.title; t.totalSec = Math.round(blk.dur * 60); t.remainingSec = t.totalSec; t.running = true; }
      TELC.renderMain();
    },
    'sched-resume-now': function () {
      var d = curDay();
      TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {};
      TELC.state.dayFlowCursor[d.id] = { startMin: getSnapNowMin() };
      TELC.state.dayCatchCompress = TELC.state.dayCatchCompress || {};
      TELC.state.dayCatchCompress[d.id] = false;
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('⏩ Resumed Flow at ' + m2hm(getSnapNowMin()), 'Kept normal breathing room & full durations.', false);
    },
    'v238-start-here-exec': function (el) {
      var bid = el.getAttribute('data-bid') || '';
      var mode = el.getAttribute('data-mode') === 'catchback' ? 'catchback' : 'resume';
      if (bid) startCardFromHere(curDay(), bid, mode);
    },
    'v238-set-gap': function (el) {
      var d = curDay();
      var g = Math.max(0, Math.min(30, Number(el.getAttribute('data-gap')) || 0));
      TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {};
      TELC.state.dayTransitionMin[d.id] = g;
      TELC.saveState(true);
      TELC.renderMain();
    },
    'sched-catch-back': function () { catchBack(curDay()); },
    'v221-catch-from': function () { catchBack(curDay()); },
    'sched-skip': function (el) {
      var d = curDay(), clean = baseId(el.getAttribute('data-bid')), rc = findRecurring(clean);
      var beforeSch = solve(d), prevDef = (beforeSch.deferredBlocks || []).length;
      var blk = beforeSch.allBlocks.filter(function (x) { return baseId(x.id) === clean; })[0];
      var wasSkipped = Boolean(blk && blk.skipped), releasedM = (!wasSkipped && blk) ? (blk.dur || blk.baseDur || 0) : 0;
      if (rc) { removeBonusBlock(d.id, clean, true); }
      else { var ov = getOv(d.id, clean, true); ov.skipped = !ov.skipped; delete ov.manualOverrun; TELC.saveState(true); }
      var afterSch = solve(d), rescued = Math.max(0, prevDef - (afterSch.deferredBlocks || []).length);
      TELC.renderMain();
      if (!wasSkipped && releasedM > 0) {
        TELC.showToast('⏭️ Skipped • +' + releasedM + 'm Freed',
          rescued > 0 ? ('Auto-slotted ' + rescued + ' waiting Overrun item(s) into the freed time!') : ('+' + releasedM + 'm open before ' + afterSch.meta.studyCutoffHm + ' — add a task or pull work forward.'), false);
      }
    },
    'sched-reset-card': function (el) {
      var d = curDay(), bid = el.getAttribute('data-bid'), ovm = getOvMap(d.id, false);
      [bid, baseId(bid)].forEach(function (k) { if (ovm[k] && !(TELC.state.dayBlocksDone[d.id] && TELC.state.dayBlocksDone[d.id][k])) delete ovm[k]; });
      TELC.saveState(true); TELC.renderMain();
    },
    'v221-bonus-del': function (el) { removeBonusBlock(curDay().id, el.getAttribute('data-bid'), false); TELC.renderMain(); TELC.showToast('🗑️ Card Deleted', 'Freed minutes pulled tasks up & checked Overrun for auto-rescue.', false); },
    'sched-reset-times': function () {
      var d = curDay(), ovm = getOvMap(d.id, false), dn = TELC.state.dayBlocksDone[d.id] || {};
      if (TELC.state.dayFlowCursor) delete TELC.state.dayFlowCursor[d.id];
      if (TELC.state.dayCatchCompress) delete TELC.state.dayCatchCompress[d.id];
      if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
      Object.keys(ovm).forEach(function (k) { if (!dn[k]) delete ovm[k]; else ovm[k] = { frozenStartMin:ovm[k].frozenStartMin, frozenDur:ovm[k].frozenDur, splitRemDur:ovm[k].splitRemDur }; });
      TELC.saveState(true); TELC.renderMain(); TELC.showToast('↺ Times Reset', 'Restored Soft Anchors (07:15 / 12:30 / 15:30) • Appointments & Tasks kept.', false);
    },
    'reset-order': function () { var d = curDay(); if (TELC.state.dayCardOrder) delete TELC.state.dayCardOrder[d.id]; if (TELC.state.dayBlockOrders) delete TELC.state.dayBlockOrders[d.id]; TELC.actions['sched-reset-times'](); },
    'v221-scale-dur': function (el) { var d = curDay(), bid = el.getAttribute('data-bid'), m = Math.max(5, Number(el.getAttribute('data-dur'))||25); nudgeDur(d, bid, m - ((solve(d).allBlocks.filter(function(x){return x.id===bid;})[0]||{}).dur||m)); TELC.renderMain(); },
    'v221-tog-holiday-study': function () { var d = curDay(); TELC.state.holidayStudyOverride[d.id] = !TELC.state.holidayStudyOverride[d.id]; TELC.saveState(true); TELC.renderMain(); },
    'v221-church-slot': function (el) { var c = ensureDayCfg(curDay()); c.churchSlot = el.getAttribute('data-slot') || 'early'; TELC.saveState(true); TELC.renderMain(); },
    'v221-tog-postlunch': function () { var c = ensureDayCfg(curDay()); c.postLunchBoys = !c.postLunchBoys; TELC.saveState(true); TELC.renderMain(); },
    'v221-postlunch-dur': function (el) { var d = curDay(), c = ensureDayCfg(d), m = Number(el.getAttribute('data-dur'))||30; c.postLunchBoys = true; c.postLunchMin = m; if (getOv(d.id, 'fam_post_lunch', false)) delete getOv(d.id, 'fam_post_lunch', false).dur; TELC.saveState(true); TELC.renderMain(); },
    'v221-tog-kindle': function () { var c = ensureDayCfg(curDay()); c.kindleEveOn = (c.kindleEveOn === false); TELC.saveState(true); TELC.renderMain(); },
    'v221-kindle-dur': function (el) { var d = curDay(), c = ensureDayCfg(d), m = Number(el.getAttribute('data-dur'))||20; c.kindleEveOn = true; c.kindleEveMin = m; if (getOv(d.id, 'kindle_eve', false)) delete getOv(d.id, 'kindle_eve', false).dur; TELC.saveState(true); TELC.renderMain(); },
    'v221-defer-restore': function (el) { var d = curDay(); delete getOv(d.id, baseId(el.getAttribute('data-bid')), true).manualOverrun; catchBack(d); },
    'v221-defer-tomorrow': function (el) {
      var d = curDay(), clean = baseId(el.getAttribute('data-bid')), blk = solve(d).allBlocks.filter(function (x) { return baseId(x.id) === clean; })[0]; if (!blk) return;
      var days = (TELC._coreRef && TELC._coreRef.days) || [], nxt = days.filter(function (x) { return x.id > d.id && (!blk.isStudy || !x.isLifeOnly); })[0];
      if (!nxt) { TELC.showToast('No Next Day Found', 'Extend calendar range in Settings → Schedule.', false); return; }
      addUserCard(nxt.id, { cardType:blk.isStudy?'STUDY_MODULE':'FLOATING', kind:blk.isStudy?(blk.studyKind==='inp'?'vocab':'drill'):'task', title:blk.title.replace(/\s*\(Part \d\/\d\)$/, ''), detail:'Rolled from '+d.label, dur:Math.min(60, blk.baseDur||30), priority:blk.priority||4, targetTab:blk.jSub||'', targetUnitId:blk.targetUnitId||'' });
      if (blk.isUserCard) removeBonusBlock(d.id, clean, blk.isRecurring); else getOv(d.id, clean, true).skipped = true;
      TELC.saveState(true); TELC.renderMain(); TELC.showToast('📅 Rolled to ' + nxt.label, blk.title + ' queued on ' + nxt.shortDate + '.', false);
    },
    'v221-late-shift': function () { var d = curDay(); TELC.state.lateStartDismissed[d.id] = true; TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {}; TELC.state.dayFlowCursor[d.id] = { startMin:getSnapNowMin() }; TELC.saveState(true); TELC.renderMain(); },
    'v221-late-disrupted': function () { var d = curDay(); TELC.state.lateStartDismissed[d.id] = true; TELC.state.dayConfigs[d.id] = Object.assign({}, PRESETS.disrupted); TELC.saveState(true); TELC.renderMain(); },
    'v221-late-dismiss': function () { TELC.state.lateStartDismissed[curDay().id] = true; TELC.saveState(true); TELC.renderMain(); },
    'v20-toggle-ex-lock': function () { TELC.state.exProtected = !TELC.state.exProtected; TELC.saveState(true); TELC.renderMain(); TELC.showToast(TELC.state.exProtected ? '⚓ Exercise Soft-Anchored (15:30)' : '🔓 Exercise Floating', TELC.state.exProtected ? 'Holds 15:30 floor; pulls <=30m early or pushes after collisions.' : 'Floats sequentially.', false); },
    'v21-tog-completed': function () { TELC.state.v21CompletedExpanded = (TELC.state.v21CompletedExpanded === false); TELC.saveState(true); TELC.renderMain(); },
    'v20-add-break': function (el) { var m = Number(el.getAttribute('data-dur'))||15; TELC.v19AddScheduleBlock({ kind:'break', title:'☕ Buffer Break ('+m+'m)', sub:'Absorbs gaps • shrinks to 5m first', dur:m }); },
    'v20-add-teach': function (el) { var m = Number(el.getAttribute('data-dur'))||30; TELC.v19AddScheduleBlock({ kind:'teach', title:'👩‍🏫 Bonus AI Teacher ('+m+'m)', sub:TELC.v19GetDayThemeHint?TELC.v19GetDayThemeHint(curDay().id):'B1 Lesson', dur:m, targetTab:'teachermode' }); },
    'v20-add-drill': function (el) { var m = Number(el.getAttribute('data-dur'))||30; TELC.v19AddScheduleBlock({ kind:'drill', title:'🎯 Bonus Weakness Drills ('+m+'m)', sub:'Corrections Vault & Grammar', dur:m, targetTab:'corrections' }); },
    'v20-add-vocab': function (el) { var m = Number(el.getAttribute('data-dur'))||20; TELC.v19AddScheduleBlock({ kind:'vocab', title:'🎨 Bonus Vocab Sprint ('+m+'m)', sub:'5-Color Gender & Plural recall', dur:m, targetTab:'vocab' }); }
  });

  document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target && ev.target.id === 'v227-qa-title') { ev.preventDefault(); TELC.actions['v227-qa-save'](); } });
  document.addEventListener('change', function (ev) { var t = ev.target; if (t && (t.id === 'v227-qa-date' || t.id === 'v227-qa-start' || t.id === 'v227-qa-end')) { syncQaDom(); if (t.id === 'v227-qa-date' || qaUi.mode === 'appt') TELC.renderMain(); } });

  var _dragId = '';
  window.addEventListener('dragstart', function (ev) {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    if (ev.target && ev.target.closest && ev.target.closest('input, select, textarea, button, [data-no-drag]')) { ev.preventDefault(); return; }
    var c = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null;
    if (!c || c.classList.contains('is-skipped') || c.getAttribute('data-done') === '1') { ev.preventDefault(); return; }
    ev.stopImmediatePropagation(); _dragId = c.getAttribute('data-bid') || '';
    try { ev.dataTransfer.setData('text/plain', _dragId); ev.dataTransfer.effectAllowed = 'move'; } catch (e) {}
    c.classList.add('opacity-50');
  }, true);
  window.addEventListener('dragover', function (ev) {
    if (!_dragId || !TELC.state || TELC.state.activeTab !== 'command') return;
    var c = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null;
    if (!c || c.getAttribute('data-done') === '1' || c.classList.contains('is-skipped')) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var r = c.getBoundingClientRect(), aft = ev.clientY > (r.top + r.height / 2);
    c.classList.toggle('!border-b-4', aft); c.classList.toggle('!border-t-4', !aft); c.classList.add('!border-indigo-500');
  }, true);
  window.addEventListener('dragleave', function (ev) { var c = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null; if (c) c.classList.remove('!border-b-4', '!border-t-4', '!border-indigo-500'); }, true);
  window.addEventListener('dragend', function () { _dragId = ''; Array.prototype.forEach.call(document.querySelectorAll('.sched-card'), function (c) { c.classList.remove('opacity-50', '!border-b-4', '!border-t-4', '!border-indigo-500'); }); }, true);
  window.addEventListener('drop', function (ev) {
    if (!_dragId || !TELC.state || TELC.state.activeTab !== 'command') return;
    var c = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null, id = _dragId; _dragId = '';
    if (!c) return; ev.preventDefault(); ev.stopImmediatePropagation();
    reorderCard(curDay(), id, c.getAttribute('data-bid'), ev.clientY > (c.getBoundingClientRect().top + c.getBoundingClientRect().height / 2));
  }, true);

  /* =====================================================================
     v23.5 MOBILE TOUCH DRAG-AND-DROP + 400ms LONG-PRESS SHUFFLE ENGINE
     ===================================================================== */
  /* __V235_MP1_MOBILE_SHELL_AND_SHUFFLE__ */
  var shufState = {
    active: false,
    flashBid: '',
    dragging: false,
    ptrId: null,
    dragBid: '',
    targetBid: '',
    dropAfter: false,
    offsetY: 0,
    lastY: 0,
    ghostEl: null,
    lineEl: null,
    srcRow: null,
    scrollRaf: null,
    lpTimer: null,
    lpStartX: 0,
    lpStartY: 0,
    lpBid: ''
  };

  function pulseHaptic(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (e) {}
  }

  function renderShuffleList(d, sch) {
    d = d || curDay();
    sch = sch || solve(d);
    var preActive = (sch.activeBlocks || []).filter(function (b) { return !b.zone; });
    var movables = preActive.filter(function (b) { return b.cardType !== 'HARD_ANCHOR'; });

    var rowsHtml = preActive.length
      ? preActive.map(function (b) {
          var isHard = (b.cardType === 'HARD_ANCHOR');
          var clean = baseId(b.id);
          var movIdx = movables.indexOf(b);
          var flash = (shufState.flashBid && shufState.flashBid === clean);
          if (isHard) {
            return '<div class="v235-shuf-row is-locked" data-bid="' + esc(clean) + '" data-hard="1">' +
              '<span class="w-8 h-8 rounded-lg bg-slate-200/80 text-slate-600 flex items-center justify-center text-xs shrink-0">🔒</span>' +
              '<div class="min-w-0 flex-1">' +
                '<div class="flex items-center gap-1.5 text-[11px] font-mono font-extrabold text-slate-500"><span>' + esc(b.startHm + '–' + b.endLabel) + '</span><span>• Fixed Anchor</span></div>' +
                '<div class="text-xs font-bold text-slate-600 truncate">' + esc(b.title) + '</div>' +
              '</div></div>';
          }
          var softTag = b.cardType === 'SOFT_ANCHOR' ? ' <span class="text-[10px] text-emerald-700 font-extrabold">⚓</span>' : '';
          return '<div class="v235-shuf-row' + (flash ? ' is-flash-target' : '') + '" data-bid="' + esc(clean) + '" data-hard="0">' +
            '<span class="v235-drag-grip" data-touch-drag-grip="' + esc(clean) + '" title="Touch &amp; drag to reorder">☰</span>' +
            '<div class="min-w-0 flex-1">' +
              '<div class="flex items-center gap-1.5 text-[11px]">' +
                '<span class="font-mono font-extrabold text-indigo-700">' + esc(b.startHm + '–' + b.endLabel) + '</span>' +
                '<span class="text-slate-400">•</span>' +
                '<span class="font-bold text-slate-500">' + b.dur + 'm</span>' + softTag +
                (b.isNow ? '<span class="tg bg-indigo-600 text-white !py-0 !px-1.5 !text-[9px]">NOW</span>' : '') +
              '</div>' +
              '<div class="text-xs font-extrabold text-slate-900 truncate">' + esc(b.title) + '</div>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              '<button type="button" data-act="v235-shuf-step" data-bid="' + esc(clean) + '" data-dir="-1" class="bg !py-1.5 !px-2.5 !text-xs font-extrabold"' + (movIdx <= 0 ? ' disabled style="opacity:.38"' : '') + ' aria-label="Move up">&uarr;</button>' +
              '<button type="button" data-act="v235-shuf-step" data-bid="' + esc(clean) + '" data-dir="1" class="bg !py-1.5 !px-2.5 !text-xs font-extrabold"' + (movIdx >= movables.length - 1 ? ' disabled style="opacity:.38"' : '') + ' aria-label="Move down">&darr;</button>' +
            '</div></div>';
        }).join('')
      : '<div class="text-xs text-slate-500 text-center py-5">All pre-evening blocks are complete for ' + esc(d.label) + '!</div>';

    return '<section id="v235-shuffle-panel" class="v235-shuf-wrap cd !p-3 space-y-2">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-200/80">' +
        '<div class="min-w-0">' +
          '<div class="flex items-center gap-1.5"><span class="tg bg-indigo-600 text-white">🔀 SHUFFLE MODE</span><span class="text-xs font-extrabold text-slate-900">Drag ☰ by thumb or tap ↑↓</span></div>' +
          '<p class="text-[11px] text-slate-500">Times auto-cascade around 🔒 Hard Anchors • 18:15+ Sanctuary stays protected.</p>' +
        '</div>' +
        '<div class="flex items-center gap-1.5 shrink-0">' +
          '<button type="button" data-act="reset-order" class="bg !py-1.5 !px-2.5 !text-xs">↺ Reset</button>' +
          '<button type="button" data-act="v235-shuf-done" class="bp !py-1.5 !px-3.5 !text-xs">✓ Done</button>' +
        '</div>' +
      '</div>' +
      '<div id="v235-shuffle-list" class="space-y-1.5">' + rowsHtml + '</div>' +
    '</section>';
  }

  function stepShuffleCard(bid, dir) {
    var d = curDay(), sch = solve(d), clean = baseId(bid);
    var preActive = (sch.activeBlocks || []).filter(function (b) { return !b.zone; });
    var idx = -1;
    preActive.forEach(function (b, i) { if (baseId(b.id) === clean) idx = i; });
    if (idx === -1) return;
    var step = dir < 0 ? -1 : 1, targetIdx = idx + step;
    /* Step across any adjacent locked HARD_ANCHOR so ↑/↓ always produces a real move */
    while (targetIdx >= 0 && targetIdx < preActive.length && preActive[targetIdx].cardType === 'HARD_ANCHOR') {
      targetIdx += step;
    }
    if (targetIdx < 0 || targetIdx >= preActive.length) return;
    shufState.flashBid = clean;
    pulseHaptic(10);
    reorderCard(d, clean, baseId(preActive[targetIdx].id), step > 0);
    setTimeout(function () { shufState.flashBid = ''; }, 900);
  }

  function cleanupTouchDrag() {
    if (shufState.scrollRaf) { cancelAnimationFrame(shufState.scrollRaf); shufState.scrollRaf = null; }
    if (shufState.ghostEl && shufState.ghostEl.parentNode) shufState.ghostEl.parentNode.removeChild(shufState.ghostEl);
    if (shufState.lineEl && shufState.lineEl.parentNode) shufState.lineEl.parentNode.removeChild(shufState.lineEl);
    if (shufState.srcRow) shufState.srcRow.classList.remove('is-dragging-src');
    shufState.dragging = false;
    shufState.ptrId = null;
    shufState.ghostEl = null;
    shufState.lineEl = null;
    shufState.srcRow = null;
  }

  function updateTouchDropTarget(clientY) {
    var listEl = document.getElementById('v235-shuffle-list');
    if (!listEl || !shufState.lineEl) return;
    var rows = Array.prototype.slice.call(listEl.querySelectorAll('.v235-shuf-row[data-bid]'));
    if (!rows.length) return;

    var chosenRow = rows[rows.length - 1], after = true;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i].getBoundingClientRect();
      var mid = r.top + r.height / 2;
      if (clientY < mid) {
        chosenRow = rows[i];
        after = false;
        break;
      }
    }
    var rect = chosenRow.getBoundingClientRect();
    var nextBid = chosenRow.getAttribute('data-bid') || '';
    if (shufState.targetBid !== nextBid || shufState.dropAfter !== after) {
      if (shufState.targetBid) pulseHaptic(8);
      shufState.targetBid = nextBid;
      shufState.dropAfter = after;
    }
    var lineY = after ? (rect.bottom + 2) : (rect.top - 4);
    shufState.lineEl.style.top = Math.round(lineY) + 'px';
    shufState.lineEl.style.left = Math.round(rect.left) + 'px';
    shufState.lineEl.style.width = Math.round(rect.width) + 'px';
  }

  function runDragAutoScroll() {
    /* __V2354_MP1_DRAG_SCROLL_CLEARANCE__ */
    if (!shufState.dragging) { shufState.scrollRaf = null; return; }
    var vh = window.innerHeight || document.documentElement.clientHeight || 700;
    var fc = document.getElementById('v2353-flow-card');
    var topLim = fc ? Math.max(136, Math.round(fc.getBoundingClientRect().bottom + 26)) : 136;
    var y = shufState.lastY, edge = 76, delta = 0;
    if (y < topLim) delta = -Math.max(3, Math.round((topLim - y) * 0.16));
    else if (y > vh - edge) delta = Math.max(3, Math.round((y - (vh - edge)) * 0.16));
    if (delta !== 0) {
      window.scrollBy(0, delta);
      updateTouchDropTarget(shufState.lastY);
    }
    shufState.scrollRaf = requestAnimationFrame(runDragAutoScroll);
  }

  document.addEventListener('pointerdown', function (ev) {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var grip = ev.target && ev.target.closest ? ev.target.closest('[data-touch-drag-grip]') : null;
    if (grip && shufState.active) {
      var row = grip.closest('.v235-shuf-row[data-bid]');
      if (!row || row.getAttribute('data-hard') === '1') return;
      ev.preventDefault();
      cleanupTouchDrag();

      var rect = row.getBoundingClientRect();
      var ghost = row.cloneNode(true);
      ghost.className = 'v235-shuf-row v235-drag-ghost';
      ghost.style.width = Math.round(rect.width) + 'px';
      ghost.style.left = Math.round(rect.left) + 'px';
      ghost.style.top = Math.round(rect.top) + 'px';
      document.body.appendChild(ghost);

      var line = document.createElement('div');
      line.id = 'v235-drop-line';
      line.className = 'v235-drop-line';
      document.body.appendChild(line);

      row.classList.add('is-dragging-src');
      shufState.dragging = true;
      shufState.ptrId = ev.pointerId;
      shufState.dragBid = grip.getAttribute('data-touch-drag-grip') || '';
      shufState.targetBid = '';
      shufState.offsetY = ev.clientY - rect.top;
      shufState.lastY = ev.clientY;
      shufState.ghostEl = ghost;
      shufState.lineEl = line;
      shufState.srcRow = row;

      try { grip.setPointerCapture(ev.pointerId); } catch (e) {}
      pulseHaptic(14);
      updateTouchDropTarget(ev.clientY);
      shufState.scrollRaf = requestAnimationFrame(runDragAutoScroll);
      return;
    }

    /* Q1 (Both): 400ms Long-Press on normal phone .sched-card jumps straight into Shuffle Mode */
    if (shufState.lpTimer) { clearTimeout(shufState.lpTimer); shufState.lpTimer = null; }
    if (shufState.active || !(TELC.isPhone ? TELC.isPhone() : document.documentElement.getAttribute('data-device') === 'phone')) return;
    if (!TELC.DaySolver._mp2ShuffleMounted) return;
    if (ev.target && ev.target.closest && ev.target.closest('button, input, select, textarea, a, label, [data-no-drag]')) return;
    var card = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null;
    if (!card || card.getAttribute('data-done') === '1' || card.classList.contains('is-skipped') || card.getAttribute('data-hard') === '1') return;

    shufState.lpStartX = ev.clientX;
    shufState.lpStartY = ev.clientY;
    shufState.lpBid = baseId(card.getAttribute('data-bid') || '');
    shufState.lpTimer = setTimeout(function () {
      shufState.lpTimer = null;
      if (!shufState.lpBid) return;
      shufState.active = true;
      shufState.flashBid = shufState.lpBid;
      pulseHaptic(20);
      TELC.renderMain();
      TELC.showToast('🔀 Shuffle Mode Active', 'Drag ☰ by thumb or tap ↑↓ to reorder your day.', false);
      setTimeout(function () { shufState.flashBid = ''; }, 1400);
    }, 400);
  }, { passive: false });

  document.addEventListener('pointermove', function (ev) {
    if (shufState.lpTimer) {
      if (Math.abs(ev.clientX - shufState.lpStartX) > 10 || Math.abs(ev.clientY - shufState.lpStartY) > 10) {
        clearTimeout(shufState.lpTimer);
        shufState.lpTimer = null;
      }
    }
    if (!shufState.dragging || ev.pointerId !== shufState.ptrId) return;
    ev.preventDefault();
    shufState.lastY = ev.clientY;
    if (shufState.ghostEl) {
      shufState.ghostEl.style.top = Math.round(ev.clientY - shufState.offsetY) + 'px';
    }
    updateTouchDropTarget(ev.clientY);
  }, { passive: false });

  function finishPointerGesture(ev, cancelled) {
    if (shufState.lpTimer) { clearTimeout(shufState.lpTimer); shufState.lpTimer = null; }
    if (!shufState.dragging || (ev && ev.pointerId !== shufState.ptrId)) return;
    var dBid = shufState.dragBid, tBid = shufState.targetBid, aft = shufState.dropAfter;
    cleanupTouchDrag();
    if (!cancelled && dBid && tBid && dBid !== tBid) {
      shufState.flashBid = dBid;
      pulseHaptic(12);
      reorderCard(curDay(), dBid, tBid, aft);
      setTimeout(function () { shufState.flashBid = ''; }, 900);
    }
  }
  document.addEventListener('pointerup', function (ev) { finishPointerGesture(ev, false); });
  document.addEventListener('pointercancel', function (ev) { finishPointerGesture(ev, true); });

  Object.assign(TELC.DaySolver, {
    isShuffleMode: function () { return Boolean(shufState.active); },
    setShuffleMode: function (on) { shufState.active = Boolean(on); if (!on) cleanupTouchDrag(); },
    renderShuffleList: renderShuffleList,
    stepShuffleCard: stepShuffleCard,
    _mp2ShuffleMounted: false
  });

  TELC.registerActions({
    'v235-tog-shuffle': function () {
      shufState.active = !shufState.active;
      if (!shufState.active) cleanupTouchDrag();
      TELC.renderMain();
    },
    'v235-shuf-done': function () {
      shufState.active = false;
      cleanupTouchDrag();
      TELC.renderMain();
    },
    'v235-shuf-step': function (el) {
      stepShuffleCard(el.getAttribute('data-bid') || '', Number(el.getAttribute('data-dir')) || 1);
    }
  });
})();
