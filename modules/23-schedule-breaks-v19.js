/* =====================================================================
   MODULE 23 (v22.1): UNIFIED SINGLE-PASS DAY SOLVER & ZERO-PIN ENGINE
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  TELC.registerDefaults({
    holidayStudyOverride: {}, dayFlowCursor: {}, dayCardOrder: {}, dayBonusBlocks: {},
    dayCatchCompress: {}, lateStartDismissed: {}, faithFamilyDevo: {}, faithEveningDevo: {},
    exProtected: false, v21CompletedExpanded: true, v221Migrated: {}
  });

  var PRESETS = TELC.PRESETS_V221 = {
    standard:  { id:'standard', name:'Standard Full-Time Sprint', desc:'06:30–22:15 • B 07:15 / L 12:30 / D 18:15 • 240m Integrated Study • 45m Ex • Eve Sanctuary', wakeTime:'06:30', bedTime:'22:15', breakfastTime:'07:15', breakfastMin:30, lunchTime:'12:30', lunchMin:45, dinnerTime:'18:15', dinnerMin:45, anchorMeals:true, studyMin:240, exerciseMin:45, exerciseMode:'Crosstrainer + Power Tower', bibleMin:30, familyMin:150, napMin:0, churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 },
    holiday:   { id:'holiday', name:'Holiday / Family Priority', desc:'07:00–22:15 • 75m Morning Maint. • Post-Lunch Boys • Free Afternoon • Eve Sanctuary', wakeTime:'07:00', bedTime:'22:15', breakfastTime:'08:00', breakfastMin:40, lunchTime:'12:45', lunchMin:60, dinnerTime:'18:00', dinnerMin:60, anchorMeals:true, studyMin:75, exerciseMin:30, exerciseMode:'Family Walk / Bike', bibleMin:30, familyMin:270, napMin:0, churchSlot:'early', postLunchBoys:true, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 },
    sunday:    { id:'sunday', name:'Sunday Church & Family Rest', desc:'Church (07:30–11:00 or 10:30–13:00) • Max 120m Study • Post-Lunch Boys • Family Rest', wakeTime:'06:45', bedTime:'22:15', breakfastTime:'07:00', breakfastMin:25, lunchTime:'12:30', lunchMin:45, dinnerTime:'18:00', dinnerMin:50, anchorMeals:true, studyMin:120, exerciseMin:30, exerciseMode:'Family Walk / Mobility', bibleMin:25, familyMin:240, napMin:0, churchSlot:'early', postLunchBoys:true, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 },
    disrupted: { id:'disrupted', name:'Disrupted 5-Month-Old Night', desc:'07:30–22:00 (+60m) • +25m Nap • 150m Core Study • Protected Evening', wakeTime:'07:30', bedTime:'22:00', breakfastTime:'08:00', breakfastMin:30, lunchTime:'12:30', lunchMin:45, dinnerTime:'18:15', dinnerMin:45, anchorMeals:true, studyMin:150, exerciseMin:30, exerciseMode:'Light Mobility / Crosstrainer', bibleMin:30, familyMin:150, napMin:25, churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:15, eveDevoMin:10, famDevoTime:'20:00', famDevoMin:20 },
    allin:     { id:'allin', name:'All-In High-Output Day', desc:'06:30–22:15 • 360m (6h) Pre-Dinner Study • 45m Ex • Protected Evening', wakeTime:'06:30', bedTime:'22:15', breakfastTime:'07:15', breakfastMin:30, lunchTime:'12:30', lunchMin:45, dinnerTime:'18:30', dinnerMin:45, anchorMeals:true, studyMin:360, exerciseMin:45, exerciseMode:'Crosstrainer + Power Tower', bibleMin:30, familyMin:150, napMin:0, churchSlot:'early', postLunchBoys:false, postLunchMin:30, kindleEveOn:true, kindleEveMin:20, eveDevoMin:15, famDevoTime:'20:00', famDevoMin:20 }
  };

  function hm2m(hm) { var p = String(hm || '06:30').split(':'); return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0); }
  function m2hm(m) { var n = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }
  function m2hmLabel(m) { return m2hm(m) + (Math.round(m) >= 1440 ? ' (+1d)' : ''); }
  function getTodayId() { var n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }
  function getNowMin() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
  function getSnapNowMin() { return Math.round(getNowMin() / 5) * 5; }
  function isSundayDate(iso, d) {
    if (d && typeof d.isSunday === 'boolean') return d.isSunday;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0).getDay() === 0 : false;
  }

  function getOvMap(dayId, create) {
    if (!TELC.state.dayBlockOverrides) TELC.state.dayBlockOverrides = {};
    if (!TELC.state.dayBlockOverrides[dayId] && create) TELC.state.dayBlockOverrides[dayId] = {};
    return TELC.state.dayBlockOverrides[dayId] || {};
  }
  function getOv(dayId, bid, create) { var m = getOvMap(dayId, create); if (!m[bid] && create) m[bid] = {}; return m[bid] || {}; }

  function migrateDay(dayId) {
    var st = TELC.state; if (!dayId || (st.v221Migrated && st.v221Migrated[dayId])) return;
    st.v221Migrated = st.v221Migrated || {}; st.dayBonusBlocks = st.dayBonusBlocks || {};
    var out = Array.isArray(st.dayBonusBlocks[dayId]) ? st.dayBonusBlocks[dayId].slice() : [], seen = {};
    out.forEach(function (x) { if (x && x.id) seen[x.id] = true; });
    ((st.dayCustomBreaks && st.dayCustomBreaks[dayId]) || []).forEach(function (b) {
      if (b && b.id && !seen[b.id]) { seen[b.id] = true; out.push({ id:b.id, kind:'break', title:b.title||'Break', sub:b.detail||'Custom break', dur:Number(b.dur)||10, targetTab:'', targetUnitId:'' }); }
    });
    ((st.v19ExtraBlocks && st.v19ExtraBlocks[dayId]) || []).forEach(function (b) {
      if (!b || !b.id || seen[b.id] || /^v20_(teach|drill|vocab)_daily_/.test(b.id)) return;
      seen[b.id] = true;
      if (b.done) { st.dayBlocksDone[dayId] = st.dayBlocksDone[dayId] || {}; st.dayBlocksDone[dayId][b.id] = true; }
      out.push({ id:b.id, kind:b.kind||'break', title:b.title||'Bonus Block', sub:b.sub||'', dur:Number(b.dur)||20, targetTab:b.targetTab||'', targetUnitId:b.targetUnitId||'' });
    });
    if (out.length) st.dayBonusBlocks[dayId] = out;
    st.v221Migrated[dayId] = true;
  }

  function ensureDayCfg(d) {
    var st = TELC.state, isSun = isSundayDate(d.id, d);
    var defKey = d.isHoliday ? 'holiday' : (isSun && !d.isExamDay ? 'sunday' : 'standard');
    if (!st.dayConfigs[d.id]) st.dayConfigs[d.id] = Object.assign({}, PRESETS[defKey]);
    var c = st.dayConfigs[d.id], base = PRESETS[c.id] || PRESETS[defKey];
    ['churchSlot','postLunchMin','kindleEveMin','eveDevoMin','famDevoTime','famDevoMin'].forEach(function (k) { if (c[k] === undefined) c[k] = base[k]; });
    if (typeof c.postLunchBoys !== 'boolean') c.postLunchBoys = Boolean(d.isHoliday || isSun || d.isLifeOnly);
    if (typeof c.kindleEveOn !== 'boolean') c.kindleEveOn = true;
    return c;
  }

  function allocateWithFloors(orig, floors, target) {
    var minSum = floors.reduce(function (a, b) { return a + b; }, 0), rem = Math.max(0, target - minSum);
    var ext = orig.map(function (d, i) { return Math.max(0, d - floors[i]); }), sumE = ext.reduce(function (a, b) { return a + b; }, 0);
    if (rem <= 0 || sumE <= 0) return floors.slice();
    var add = ext.map(function (e) { return Math.floor(((e / sumE) * rem) / 5) * 5; });
    var left = rem - add.reduce(function (a, b) { return a + b; }, 0), i = 0;
    while (left >= 5 && i < orig.length * 8) { add[i % orig.length] += 5; left -= 5; i++; }
    return floors.map(function (f, idx) { return f + add[idx]; });
  }

  /* __V221_MULTI_LINKS__ */
  var SUB_LBLS = {
    teachermode:'👩‍🏫 Teacher →', mockexams:'🏛️ Mock Exam →', vgm:'📘 Visual Maps →',
    grammar:'⚡ Grammar →', verbs:'🔥 Verbs →', sentbuilder:'🧱 Sentences →',
    vocab:'🎨 Vocab →', lessons:'🧩 SB Lessons →', cloze:'🧪 Cloze →',
    drills:'🛠️ 7 Cards →', write:'✍️ Briefe →', oral:'🎙️ Oral →',
    corrections:'🔧 Vault →', roadmap:'🗺️ Roadmap →'
  };
  function buildCardLinks(b, d, wk) {
    if (!b || !b.jTab || b.jTab === 'command') return [];
    var out = [], seen = {};
    /* __V224_FAITH_DEEPLINKS__ */
    function add(tab, sub, lbl, ex) {
      ex = ex || {};
      var k = tab + ':' + (sub||'') + ':' + (ex.oral||'') + ':' + (ex.diag||'') + ':' + (ex.fsec||'');
      if (seen[k]) return;
      seen[k] = true;
      out.push({ tab:tab, sub:sub||'', lbl:lbl, uid:ex.uid||'', oral:ex.oral||'', diag:ex.diag||'', fsec:ex.fsec||'' });
    }
    if (!b.isStudy && !b.isKindleEve) {
      if (b.jTab === 'faith') {
        var fMap = {
          faith: ['faith-sec-morning', '☀️ Morning Faith →'],
          church: ['faith-sec-morning', '⛪ Faith →'],
          faith_fam_devo: ['faith-sec-family', '👨‍👩‍👦‍👦 Family Devo →'],
          faith_eve_devo: ['faith-sec-evening', '🌙 Evening Prayer →']
        }[b.id] || ['faith-sec-morning', b.jLbl || 'Faith →'];
        add('faith', '', fMap[1], { fsec: fMap[0] });
        return out;
      }
      add(b.jTab, b.jSub, b.jLbl, { uid:b.targetUnitId });
      if (b.id === 'exercise' && /Family/i.test(b.title||'')) add('family', '', 'Family →');
      return out;
    }
    var topW = (wk && wk.ranked && wk.ranked[0]) || null;
    var secW = (wk && wk.ranked && wk.ranked[1]) || null;
    var txt = (b.title||'') + ' | ' + (b.detail||'') + (b.id === 'study_out1' && d ? (' | ' + (d.mockLabel||'') + ' | ' + (d.note||'')) : '');
    if (/Diagnostic/i.test(txt)) add('study', 'teachermode', '🩺 Diagnostic →', { diag:'1' });
    if (/Diagnostic|Mock|Test\s*[123]|WRITTEN EXAM|Bonus\s*0\d/i.test(txt)) add('study', 'mockexams', '🏛️ Mock Exam →');
    if (b.id === 'study_teach') {
      add('study', 'teachermode', '👩‍🏫 Teacher →', { uid:b.targetUnitId || (topW && topW.target.unitId) || 'b1_u1' });
      if (topW && topW.target && topW.target.sub) add('study', topW.target.sub, SUB_LBLS[topW.target.sub] || '🎯 Weakness →');
    } else if (b.id === 'study_drill') {
      if (topW && topW.target && topW.target.sub) add('study', topW.target.sub, SUB_LBLS[topW.target.sub] || '🎯 Top Drill →');
      if (secW && secW.target && secW.target.sub) add('study', secW.target.sub, SUB_LBLS[secW.target.sub] || '🎯 2nd Drill →');
    } else if (b.isKindleEve) {
      add('study', 'oral', '📖 Stories →', { oral:'stories' });
      add('study', 'roadmap', '🗺️ Story Log →');
    } else if (b.jSub) {
      add(b.jTab, b.jSub, SUB_LBLS[b.jSub] || b.jLbl, { uid:b.targetUnitId });
    }
    if (/Brief|Written|Write|Leitpunkte/i.test(txt)) add('study', 'write', '✍️ Briefe →');
    if (/\bOral\b|Speaking|Teil\s*1|Redemittel/i.test(txt)) add('study', 'oral', '🎙️ Oral →');
    if (/Story|Stories|Kindle|Retell/i.test(txt)) add('study', 'oral', '📖 Story Retell →', { oral:'stories' });
    if (/Teacher/i.test(txt) && !seen['study:teachermode::'] && !seen['study:teachermode::1']) {
      add('study', 'teachermode', '👩‍🏫 Teacher →', { uid:b.targetUnitId || (topW && topW.target.unitId) || 'b1_u1' });
    }
    if (/Grammar|Cases|Akkusativ|Accusative|Dativ|Dative|Adjective|Konjunktiv|Passive/i.test(txt)) add('study', 'grammar', '⚡ Grammar →');
    if (/Verb|Perfekt|Präteritum|Modal|Conjugat|Separable|Reflexive/i.test(txt)) add('study', 'verbs', '🔥 Verbs →');
    if (/Sentence|Word Order|Inversion|Nebensatz|Connector|Subordinate|obwohl|trotzdem|&\s*Flow/i.test(txt)) add('study', 'sentbuilder', '🧱 Sentences →');
    if (/Sprachbausteine|Signal|\b110\b/i.test(txt)) add('study', 'lessons', '🧩 SB Lessons →');
    if (/Cloze|Preposition|Wechselpräposition|Nomen-Verb/i.test(txt)) add('study', 'cloze', '🧪 Cloze →');
    if (/7 Repair|Repair Cards|Mixed Challenge|active repairs/i.test(txt)) add('study', 'drills', '🛠️ 7 Cards →');
    if (/Visual Map|Mind Map|\bMaps?\b|#\d+/i.test(txt)) add('study', 'vgm', '📘 Visual Maps →');
    if (/Vocab|5-Color|Gender|Noun/i.test(txt)) add('study', 'vocab', '🎨 Vocab →');
    if (/Vault|Correction|active repairs|Weakness|mistake|Flagged/i.test(txt)) add('study', 'corrections', '🔧 Vault →');
    return out;
  }
  var _cache = {};
  function solve(d) {
    var st = TELC.state;
    if (!d) d = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id:getTodayId(), label:'Today', scripture:'Psalm 103:1-5', devoTheme:'Daily Grace' };
    migrateDay(d.id);
    var c = ensureDayCfg(d), ovMap = getOvMap(d.id, false), doneM = st.dayBlocksDone[d.id] || {};
    var isSun = isSundayDate(d.id, d), holOv = Boolean(d.isHoliday && st.holidayStudyOverride && st.holidayStudyOverride[d.id]);
    var isHolMode = !d.isLifeOnly && ((d.isHoliday && !holOv) || (c.id === 'holiday' && !holOv));
    var isSunMode = !d.isLifeOnly && !isHolMode && isSun && !d.isExamDay && c.id !== 'standard' && c.id !== 'allin';
    var baseGap = Object.prototype.hasOwnProperty.call(st.dayTransitionMin || {}, d.id) ? Math.max(0, Math.min(30, Number(st.dayTransitionMin[d.id]) || 0)) : 10;
    var wakeMin = hm2m(c.wakeTime || '06:30'), bedMin = hm2m(c.bedTime || '22:15'); if (bedMin <= wakeMin) bedMin += 1440;
    var isToday = (d.id === getTodayId()), nowM = getNowMin(), flowCur = (st.dayFlowCursor && st.dayFlowCursor[d.id]) || null;

    var wk = (typeof TELC.v19AnalyzeWeaknesses === 'function') ? TELC.v19AnalyzeWeaknesses() : { ranked:[] };
    var topW = (wk.ranked && wk.ranked[0]) || null;
    var hint = (typeof TELC.v19GetDayThemeHint === 'function') ? TELC.v19GetDayThemeHint(d.id) : 'Daily B1 Core Focus';
    var rawSt = d.isLifeOnly ? 0 : (isHolMode ? Math.min(90, Number(c.studyMin)||75) : (isSunMode ? Math.min(120, Number(c.studyMin)||120) : Math.max(45, (holOv && Number(c.studyMin) <= 90) ? 240 : (Number(c.studyMin)||240))));

    var pre = [], eve = [], earlyChurch = (isSun && !d.isExamDay && c.churchSlot !== 'late' && c.churchSlot !== 'none');
    var faithBlk = { id:'faith', cat:'Faith', col:'amber', dur:Number(c.bibleMin)||30, jTab:'faith', jLbl:'Faith →', title:(st.bibleTranslation||'ESV')+' Scripture & Prayer ('+(d.scripture||'Scripture')+')', detail:d.devoTheme||'Morning meditation' };
    var bfAnchor = earlyChurch && hm2m(c.breakfastTime||'07:15') > 425 ? '07:00' : (c.breakfastTime||'07:15');
    var bfBlk = { id:'breakfast', cat:'Meal', col:'emerald', isMeal:true, softAnchorHm:bfAnchor, dur:earlyChurch?Math.min(25,Number(c.breakfastMin)||25):(Number(c.breakfastMin)||30), jTab:'family', jLbl:'Family →', title:'Family Breakfast with Wife & Boys', detail:'Unhurried morning connection' };
    if (earlyChurch && wakeMin + faithBlk.dur + bfBlk.dur + 5 > 450) { pre.push(bfBlk, faithBlk); } else { pre.push(faithBlk, bfBlk); }
    if (isSun && !d.isExamDay && c.churchSlot !== 'none') {
      var lateC = (c.churchSlot === 'late');
      pre.push({ id:'church', cat:'Sunday Worship', col:'amber', isChurch:true, softAnchorHm:lateC?'10:30':'07:30', dur:lateC?150:210, jTab:'faith', jLbl:'Faith →', title:lateC?'⛪ Sunday Church (10:30–13:00 incl. Prep & Travel)':'⛪ Sunday Church (07:30–11:00 incl. Prep & Travel)', detail:'Lord\'s Day worship & family fellowship' });
    }
    if (rawSt > 0) {
      if (isHolMode) {
        var ho1 = Math.round(rawSt * 0.6);
        pre.push({ id:'study_out1', cat:'Holiday Maint.', col:'indigo', isStudy:true, scalable:true, floorDur:15, studyKind:'out', dur:ho1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:'Light Morning Brief / Oral Review', detail:'Morning-only holiday maintenance (afternoons free)' });
        pre.push({ id:'study_vocab', cat:'Input', col:'cyan', isStudy:true, scalable:true, floorDur:15, studyKind:'inp', dur:Math.max(15, rawSt - ho1), jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'Daily 5-Color Vocab Recall', detail:'Light gender & plural maintenance' });
      } else if (isSunMode) {
        var so1 = Math.round(rawSt * 0.4), st1 = Math.round(rawSt * 0.35);
        pre.push({ id:'study_out1', cat:'Output', col:'indigo', isStudy:true, scalable:true, floorDur:20, studyKind:'out', dur:so1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:'Sunday Timed Brief & Oral Flow', detail:d.note||'Focused 2h max Sunday study' });
        pre.push({ id:'study_teach', cat:'AI Teacher', col:'violet', isStudy:true, scalable:true, floorDur:20, studyKind:'rep', dur:st1, jTab:'study', jSub:'teachermode', targetUnitId:topW?topW.target.unitId:'b1_u1', jLbl:'Teacher →', title:'👩‍🏫 AI Teacher & Vault Focus', detail:'Assigned: '+hint });
        pre.push({ id:'study_vocab', cat:'Vocab', col:'cyan', isStudy:true, scalable:true, floorDur:15, studyKind:'inp', dur:Math.max(15, rawSt - so1 - st1), jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'🎨 Daily 5-Color Vocabulary', detail:'Active noun gender & plural recall' });
      } else {
        var o1 = Math.round(rawSt * (rawSt >= 140 ? 0.25 : 0.42)), tc = Math.round(rawSt * 0.25), o2 = rawSt >= 140 ? Math.round(rawSt * 0.19) : 0, dr = Math.round(rawSt * 0.21), vc = Math.max(15, rawSt - o1 - tc - o2 - dr);
        pre.push({ id:'study_out1', cat:'Output 60%', col:'indigo', isStudy:true, scalable:true, floorDur:20, studyKind:'out', dur:o1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:d.isExamDay?'TELC WRITTEN EXAM':d.isMock?d.mockLabel+': Written & 25m Brief':'Output Block 1: 25m Timed Brief + Oral', detail:d.note||'' });
        pre.push({ id:'study_teach', cat:'AI Teacher', col:'violet', isStudy:true, scalable:true, floorDur:20, studyKind:'rep', dur:tc, jTab:'study', jSub:'teachermode', targetUnitId:topW?topW.target.unitId:'b1_u1', jLbl:'Teacher →', title:'👩‍🏫 AI Teacher Training', detail:'Assigned: '+hint });
      }
    }
    var lunchHm = (isSun && !d.isExamDay && c.churchSlot === 'late' && hm2m(c.lunchTime||'12:30') < 785) ? '13:05' : (c.lunchTime||'12:30');
    pre.push({ id:'lunch', cat:'Meal', col:'emerald', isMeal:true, softAnchorHm:lunchHm, dur:Number(c.lunchMin)||45, jTab:'family', jLbl:'Family →', title:'Midday Family Lunch & Reset', detail:'Step away from screens together' });
    if (c.postLunchBoys) pre.push({ id:'fam_post_lunch', cat:'Family', col:'teal', dur:Number(c.postLunchMin)||30, jTab:'family', jLbl:'Family →', title:'👦👶 Post-Lunch Boys & Mom-Relief Slot', detail:'Walk, play, or baby carrier so Mom rests' });
    if (Number(c.napMin) > 0) pre.push({ id:'nap', cat:'Recovery', col:'sky', dur:Number(c.napMin), jTab:'exercise', jLbl:'Recovery →', title:'Power Nap (Baby-Night Reset)', detail:'Cognitive recovery' });
    if (rawSt > 0 && !isHolMode && !isSunMode) {
      if (o2 > 0) pre.push({ id:'study_out2', cat:'Output 60%', col:'indigo', isStudy:true, scalable:true, floorDur:20, studyKind:'out', dur:o2, jTab:'study', jSub:'oral', jLbl:'Oral →', title:'Output Block 2: Oral Teil 1–3 & Flow', detail:'Zero-hesitation Redemittel speaking' });
      pre.push({ id:'study_drill', cat:'AI Drills 25%', col:'violet', isStudy:true, scalable:true, floorDur:20, studyKind:'rep', dur:dr, jTab:'study', jSub:topW?topW.target.sub:'corrections', jLbl:'Drills →', title:'🎯 AI Reinforcing Drills & Vault', detail:topW?topW.reason:'Targeted grammar, verbs & active repairs' });
      pre.push({ id:'study_vocab', cat:'Input 15%', col:'cyan', isStudy:true, scalable:true, floorDur:15, studyKind:'inp', dur:vc, jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'🎨 Daily 5-Color Vocab & Story Retell', detail:'Noun gender/plural + 90s retell' });
    }
    pre.push({ id:'exercise', cat:'Fitness', col:'rose', dur:Number(c.exerciseMin)||45, jTab:'exercise', jLbl:'Exercise →', title:'Training: '+(c.exerciseMode||'Crosstrainer + Power Tower'), detail:'42yo Dad brain oxygenation & strength' });
    var famTot = Number(c.familyMin)||150, fAft = Math.max(30, Math.round(famTot * 0.45) - (c.postLunchBoys ? Math.round((Number(c.postLunchMin)||30)*0.5) : 0));
    pre.push({ id:'fam_aft', cat:'Family', col:'teal', dur:fAft, jTab:'family', jLbl:'Family →', title:'Intentional Dad Presence (12y, 8y & 5m Boys)', detail:'Unplugged play & give wife a real break' });
    ((st.dayBonusBlocks && st.dayBonusBlocks[d.id]) || []).forEach(function (b) {
      if (!b || !b.id || (d.isLifeOnly && b.kind !== 'break')) return;
      var isSt = b.kind !== 'break';
      pre.push({ id:b.id, cat:isSt?'Bonus Study':'Break', col:isSt?'indigo':'sky', isBonus:true, isStudy:isSt, scalable:isSt, floorDur:15, studyKind:b.kind==='vocab'?'inp':'rep', dur:Math.max(5,Number(b.dur)||15), jTab:isSt?'study':'command', jSub:b.targetTab||'', targetUnitId:b.targetUnitId||'', jLbl:isSt?'Start →':'Break', title:b.title, detail:b.sub||'Added block' });
    });

    var ord = (st.dayCardOrder && st.dayCardOrder[d.id]) || (st.dayBlockOrders && st.dayBlockOrders[d.id]);
    if (Array.isArray(ord) && ord.length) {
      var pm = {}, re = []; pre.forEach(function (b) { pm[b.id] = b; });
      ord.forEach(function (id) { if (pm[id]) { re.push(pm[id]); delete pm[id]; } });
      pre.forEach(function (b) { if (pm[b.id]) re.push(b); }); pre = re;
      var lIdx = pre.findIndex(function (x) { return x.id === 'lunch'; }), plIdx = pre.findIndex(function (x) { return x.id === 'fam_post_lunch'; });
      if (lIdx !== -1 && plIdx !== -1 && ord.indexOf('fam_post_lunch') === -1) { var pl = pre.splice(plIdx, 1)[0]; pre.splice(lIdx + (plIdx < lIdx ? 0 : 1), 0, pl); }
    }

    eve.push({ id:'dinner', cat:'Meal', col:'emerald', zone:'eve', isMeal:true, softAnchorHm:c.dinnerTime||'18:15', dur:Number(c.dinnerMin)||45, jTab:'family', jLbl:'Family →', title:'Family Dinner Table', detail:'Active study cutoff • Gratitude & warmth together' });
    eve.push({ id:'fam_eve_play', cat:'Family', col:'teal', zone:'eve', dur:50, jTab:'family', jLbl:'Family →', title:'Evening Boys & Family Time', detail:'Unplugged evening presence before 20:00 devotional' });
    eve.push({ id:'faith_fam_devo', cat:'Family Faith', col:'amber', zone:'eve', softAnchorHm:c.famDevoTime||'20:00', dur:Number(c.famDevoMin)||20, jTab:'faith', jLbl:'Faith →', title:'👨‍👩‍👦‍👦 20:00 Family Daily Devotional & Prayer', detail:'Gather wife & boys around '+(d.scripture||'Scripture') });
    eve.push({ id:'fam_unwind', cat:'Evening Sanctuary', col:'teal', zone:'eve', dur:Math.max(45, famTot - fAft - 40), jTab:'family', jLbl:'Family →', title:'Boys Bedtime & Marriage Catch-Up', detail:'Unhurried evening unwinding (locked to evening zone)' });
    var eveOverrides = [];
    pre = pre.filter(function (b) { var o = ovMap[b.id]; if (o && o.allowEvening && !doneM[b.id]) { b.zone = 'eve'; eveOverrides.push(b); return false; } return true; });
    eveOverrides.forEach(function (b) { eve.push(b); });
    if (c.kindleEveOn !== false) eve.push({ id:'kindle_eve', cat:'Light Reading', col:'cyan', zone:'eve', isKindleEve:true, dur:Math.max(15, Math.min(30, Number(c.kindleEveMin)||20)), jTab:'study', jSub:'oral', jLbl:'Stories →', title:'📖 Light Kindle German Story Reading', detail:'Low-stress evening reading wind-down (15–30m)' });
    eve.push({ id:'faith_eve_devo', cat:'Evening Faith', col:'amber', zone:'eve', isFinalCard:true, dur:Math.max(10, Math.min(15, Number(c.eveDevoMin)||15)), jTab:'faith', jLbl:'Faith →', title:'🙏 Evening Bible Devotional & Prayer', detail:'Final anchor of the day • Target sleep '+(c.bedTime||'22:15') });

    var all = pre.concat(eve), completed = [], skipped = [], deferred = [];
    all.forEach(function (b) {
      var ov = ovMap[b.id] || {};
      b.links = buildCardLinks(b, d, wk);
      b.baseDur = b.dur; b.isDone = Boolean(doneM[b.id]); b.completedAtMin = ov.completedAtMin;
      b.skipped = !b.isDone && Boolean(ov.skipped); b.deferred = !b.isDone && !b.skipped && Boolean(ov.deferred);
      b.hardPin = !b.isDone && !b.skipped && !b.deferred && Boolean(ov.hardPin && typeof ov.pinStartMin === 'number');
      b.pinned = b.hardPin; b.softAnchored = Boolean(!b.hardPin && b.softAnchorHm && c.anchorMeals !== false);
      if (b.skipped) b.dur = 0;
      else if (b.isDone && typeof ov.frozenDur === 'number') b.dur = Math.max(5, Math.round(ov.frozenDur));
      else if (typeof ov.dur === 'number') b.dur = Math.max(5, Math.round(ov.dur));
      b.workDur = b.dur;
      b.hasOverride = Boolean(b.skipped || b.deferred || typeof ov.dur === 'number' || b.hardPin || typeof ov.customAnchorMin === 'number' || ov.allowEvening);
    });

    var fixedOcc = [];
    function bump(t, dur, occ, pad) {
      var cur = t, hit = true, g = 0;
      while (hit && g++ < 40) { hit = false; for (var i = 0; i < occ.length; i++) { if (cur < occ[i].e + pad && cur + dur > occ[i].s) { cur = occ[i].e + pad; hit = true; } } }
      return cur;
    }
    all.forEach(function (b) {
      var ov = ovMap[b.id] || {};
      if (b.isDone) { b.startMin = typeof ov.frozenStartMin === 'number' ? ov.frozenStartMin : (b.softAnchorHm ? hm2m(b.softAnchorHm) : wakeMin); b.endMin = b.startMin + b.dur; fixedOcc.push({ s:b.startMin, e:b.endMin }); completed.push(b); }
      else if (b.skipped) { b.startMin = wakeMin; b.endMin = wakeMin; skipped.push(b); }
      else if (b.deferred) { b.startMin = hm2m(c.dinnerTime||'18:15'); b.endMin = b.startMin + b.dur; deferred.push(b); }
      else if (b.hardPin) { b.startMin = bump(ov.pinStartMin, b.dur, fixedOcc, 0); b.endMin = b.startMin + b.dur; fixedOcc.push({ s:b.startMin, e:b.endMin }); }
      else if (b.isChurch) { var ca = typeof ov.customAnchorMin === 'number' ? ov.customAnchorMin : hm2m(b.softAnchorHm); b.startMin = bump(ca, b.dur, fixedOcc, 0); b.endMin = b.startMin + b.dur; fixedOcc.push({ s:b.startMin, e:b.endMin }); }
    });

    var dinBlk = eve[0], dinOv = ovMap.dinner || {}, dinBase = typeof dinOv.customAnchorMin === 'number' ? dinOv.customAnchorMin : hm2m(c.dinnerTime||'18:15');
    var dinTarget = dinBlk.isDone || dinBlk.hardPin ? dinBlk.startMin : ((flowCur && flowCur.startMin >= dinBase - 15 && flowCur.startMin <= dinBase + 15) ? Math.min(dinBase + 15, flowCur.startMin) : dinBase);
    var dinnerAnchorMin = bump(dinTarget, dinBlk.dur || 45, fixedOcc, 0);
    var lunchBase = hm2m(lunchHm), flowStartEst = flowCur ? flowCur.startMin : wakeMin;
    var studyCutoffMin = (isHolMode && flowStartEst < lunchBase - 30) ? lunchBase : dinnerAnchorMin;

    /* __V221_DONE_CURSOR_FIX__ */
    var seqPre = pre.filter(function (b) { return !b.skipped && !b.deferred; });
    if (isHolMode && studyCutoffMin < dinnerAnchorMin) {
      var lPos = seqPre.findIndex(function (b) { return b.id === 'lunch'; });
      if (lPos !== -1) {
        seqPre.slice(lPos + 1).forEach(function (b) {
          if (b.isStudy && !b.isDone) { b.deferred = true; b.autoDeferred = true; deferred.push(b); }
        });
        seqPre = seqPre.filter(function (b) { return !b.deferred; });
      }
    }
    var flowPre = seqPre.filter(function (b) { return !b.isDone && !b.hardPin && !b.isChurch; });
    function placePre(list, gap) {
      var occ = fixedOcc.slice(), q = list.slice(), cur = (flowCur && !flowCur.fromBlockId) ? Math.max(wakeMin, flowCur.startMin) : wakeMin;
      q.forEach(function (b) { if (b.isMeal) { var o = ovMap[b.id]||{}; b._anc = typeof o.customAnchorMin === 'number' ? o.customAnchorMin : hm2m(b.softAnchorHm); } });
      var guard = 0;
      while (q.length && guard++ < 60) {
        var b = q[0];
        if (flowCur && flowCur.fromBlockId === b.id) cur = Math.max(wakeMin, flowCur.startMin);
        if (b.isDone || b.hardPin || b.isChurch) {
          var nxtM = q.slice(1).filter(function (x) { return !x.isDone && !x.hardPin && x.isMeal && c.anchorMeals !== false; })[0];
          if (!nxtM || b.startMin <= nxtM._anc + 30) cur = Math.max(cur, b.endMin + gap);
          q.shift();
          if (b.id === 'lunch') { var pi0 = q.findIndex(function (x) { return x.id === 'fam_post_lunch'; }); if (pi0 > 0) q.unshift(q.splice(pi0, 1)[0]); }
          continue;
        }
        if (b.isMeal && c.anchorMeals !== false) {
          var stM = bump(cur <= b._anc ? b._anc : cur, b.workDur, occ, 0);
          b.startMin = stM; b.endMin = stM + b.workDur; occ.push({ s:b.startMin, e:b.endMin }); cur = b.endMin + gap; q.shift();
          if (b.id === 'lunch') { var pi = q.findIndex(function (x) { return x.id === 'fam_post_lunch'; }); if (pi > 0) q.unshift(q.splice(pi, 1)[0]); }
          continue;
        }
        var cand = bump(cur, b.workDur, occ, gap), nmIdx = q.findIndex(function (x) { return !x.isDone && !x.hardPin && x.isMeal && c.anchorMeals !== false; });
        if (nmIdx > 0) {
          var nm = q[nmIdx];
          if (cur <= nm._anc + 30 && cand + b.workDur > nm._anc + 30) { q.unshift(q.splice(nmIdx, 1)[0]); continue; }
        }
        b.startMin = cand; b.endMin = cand + b.workDur; occ.push({ s:b.startMin, e:b.endMin }); cur = b.endMin + gap; q.shift();
      }
      var maxPre = wakeMin, maxSt = 0;
      list.forEach(function (x) { if (x.isDone) return; if (x.endMin > maxPre) maxPre = x.endMin; if (x.isStudy && x.endMin > maxSt) maxSt = x.endMin; });
      return { maxPre:maxPre, maxSt:maxSt, occ:occ };
    }
    var effGap = baseGap, catchMode = Boolean(st.dayCatchCompress && st.dayCatchCompress[d.id]);
    var res = placePre(seqPre, effGap);
    if ((res.maxPre > dinnerAnchorMin || res.maxSt > studyCutoffMin) && effGap > 5) { effGap = 5; res = placePre(seqPre, effGap); }
    if ((res.maxPre > dinnerAnchorMin || res.maxSt > studyCutoffMin) && catchMode && effGap > 0) { effGap = 0; res = placePre(seqPre, effGap); }
    if (res.maxPre > dinnerAnchorMin || res.maxSt > studyCutoffMin) {
      var lBlk = seqPre.filter(function (b) { return b.id === 'lunch'; })[0], preLMax = 0;
      if (lBlk) seqPre.forEach(function (b) { if (b !== lBlk && b.endMin <= lBlk.startMin && b.endMin > preLMax) preLMax = b.endMin; });
      var skipPreL = Boolean(lBlk && lBlk.softAnchored && preLMax + effGap < lBlk.startMin && res.maxSt > lBlk.startMin);
      var comp = flowPre.filter(function (b) { return b.isStudy && b.scalable && (!skipPreL || b.startMin >= lBlk.endMin); });
      if (comp.length) {
        var origD = comp.map(function (b) { return b.workDur; }), flrs = comp.map(function (b) { return Math.min(b.workDur, b.floorDur || 15); });
        var curSum = origD.reduce(function (a, b) { return a + b; }, 0), minSum = flrs.reduce(function (a, b) { return a + b; }, 0);
        var needCut = Math.ceil(Math.max(res.maxPre - dinnerAnchorMin, res.maxSt - studyCutoffMin) / 5) * 5;
        if (curSum > minSum && needCut > 0) {
          var alloc = allocateWithFloors(origD, flrs, Math.max(minSum, curSum - needCut));
          comp.forEach(function (b, idx) { b.workDur = alloc[idx]; });
          res = placePre(seqPre, effGap);
        }
      }
      var defGuard = 0;
      while ((res.maxPre > dinnerAnchorMin || res.maxSt > studyCutoffMin) && defGuard++ < 12) {
        var candList = flowPre.filter(function (b) { return b.isStudy; });
        if (!candList.length) break;
        var drop = candList.filter(function (b) { return b.isBonus; }).pop() || candList[candList.length - 1];
        drop.deferred = true; drop.autoDeferred = true; deferred.push(drop);
        seqPre = seqPre.filter(function (b) { return b !== drop; });
        flowPre = flowPre.filter(function (b) { return b !== drop; });
        res = placePre(seqPre, effGap);
      }
      var fa = flowPre.filter(function (b) { return b.id === 'fam_aft'; })[0];
      if (fa && res.maxPre > dinnerAnchorMin && fa.workDur > 20) {
        fa.workDur = Math.max(20, fa.workDur - (res.maxPre - dinnerAnchorMin));
        res = placePre(seqPre, effGap);
      }
    }
    flowPre.forEach(function (b) { b.dur = b.workDur; });

    /* Evening Sanctuary Pass (Dinner -> Family -> 20:00 Family Devo -> Unwind -> Kindle -> Final Prayer) */
    var eveOcc = res.occ.slice(), eveCur = Math.max(dinnerAnchorMin, res.maxPre > dinnerAnchorMin ? res.maxPre : dinnerAnchorMin);
    var famDevoAnchor = typeof (ovMap.faith_fam_devo||{}).customAnchorMin === 'number' ? ovMap.faith_fam_devo.customAnchorMin : hm2m(c.famDevoTime||'20:00');
    eve.forEach(function (b) {
      if (b.skipped || b.deferred) return;
      if (flowCur && flowCur.fromBlockId === b.id) eveCur = Math.max(eveCur, flowCur.startMin);
      if (b.isDone || b.hardPin) { eveCur = Math.max(eveCur, b.endMin + 5); return; }
      if (b.id === 'dinner') { b.startMin = bump(eveCur <= dinnerAnchorMin ? dinnerAnchorMin : eveCur, b.dur, eveOcc, 0); b.endMin = b.startMin + b.dur; eveCur = b.endMin + 5; }
      else if (b.id === 'fam_eve_play') {
        var avail = famDevoAnchor - eveCur - 5;
        if (avail < 15) { b.dur = 15; } else { b.dur = Math.min(b.dur, avail); }
        b.startMin = eveCur; b.endMin = b.startMin + b.dur; eveCur = b.endMin + 5;
      } else if (b.id === 'faith_fam_devo') { b.startMin = Math.max(famDevoAnchor, eveCur); b.endMin = b.startMin + b.dur; eveCur = b.endMin + 5; }
      else if (b.id === 'fam_unwind') {
        var tailNeed = (c.kindleEveOn !== false ? (Number(c.kindleEveMin)||20) + 5 : 0) + (Number(c.eveDevoMin)||15) + 5;
        var floorStart = Math.max(famDevoAnchor + 20, eveCur), idealDur = Math.max(35, bedMin - tailNeed - floorStart);
        b.startMin = floorStart; b.dur = typeof (ovMap.fam_unwind||{}).dur === 'number' ? b.dur : Math.min(Math.max(35, b.dur), Math.max(35, idealDur));
        b.endMin = b.startMin + b.dur; eveCur = b.endMin + 5;
      } else if (b.isKindleEve) {
        var prayNeed = (Number(c.eveDevoMin)||15) + 5, room = bedMin - prayNeed - eveCur;
        if (room < 15 && typeof (ovMap.kindle_eve||{}).dur !== 'number') { b.skipped = true; b.kindleAutoTrimmed = true; b.dur = 0; b.startMin = eveCur; b.endMin = eveCur; skipped.push(b); return; }
        if (room < b.dur && typeof (ovMap.kindle_eve||{}).dur !== 'number') b.dur = Math.max(15, Math.floor(room / 5) * 5);
        b.startMin = eveCur; b.endMin = b.startMin + b.dur; eveCur = b.endMin + 5;
      } else if (b.isFinalCard) {
        var prayFloor = Math.max(eveCur, bedMin - b.dur);
        b.startMin = eveCur > bedMin - b.dur ? eveCur : prayFloor; b.endMin = b.startMin + b.dur; eveCur = b.endMin;
      } else { b.startMin = eveCur; b.endMin = b.startMin + b.dur; eveCur = b.endMin + 5; }
      eveOcc.push({ s:b.startMin, e:b.endMin });
    });

    var active = all.filter(function (b) { return !b.isDone && !b.skipped && !b.deferred; });
    active.sort(function (a, b) { return (a.isFinalCard ? 1 : 0) - (b.isFinalCard ? 1 : 0) || (a.startMin - b.startMin); });
    completed.sort(function (a, b) { return a.startMin - b.startMin; });
    var timeline = completed.concat(active, skipped);
    var actOut = 0, actRep = 0, actInp = 0, nowWinner = null;
    all.forEach(function (b) {
      b.startHm = m2hm(b.startMin || wakeMin); b.endHm = m2hm(b.endMin || wakeMin); b.endLabel = m2hmLabel(b.endMin || wakeMin); b.isNow = false;
      if (!b.skipped && !b.deferred && b.isStudy) {
        if (b.studyKind === 'out') actOut += b.dur; else if (b.studyKind === 'rep') actRep += b.dur; else actInp += b.dur;
      }
    });
    if (isToday) {
      active.forEach(function (b) { if (nowM >= b.startMin && nowM < b.endMin) nowWinner = b; });
      if (nowWinner) nowWinner.isNow = true;
    }
    var winS = isToday ? Math.max(wakeMin, getSnapNowMin()) : wakeMin, usedPre = 0;
    active.forEach(function (b) { if (b.startMin < studyCutoffMin && b.endMin > winS) usedPre += Math.min(studyCutoffMin, b.endMin) - Math.max(winS, b.startMin) + 5; });
    var preFree = Math.max(0, (studyCutoffMin - winS) - usedPre);
    var lastAct = active.length ? active[active.length - 1] : (completed.length ? completed[completed.length - 1] : null);
    var eod = lastAct ? lastAct.endMin : wakeMin, firstP = active[0] || null;
    var hasAnyOv = Boolean(flowCur || catchMode || Object.prototype.hasOwnProperty.call(st.dayTransitionMin||{}, d.id) || all.some(function (b) { return b.hasOverride; }));
    var lateNeed = Boolean(isToday && !completed.length && !flowCur && !(st.lateStartDismissed && st.lateStartDismissed[d.id]) && nowM > wakeMin + 30 && nowM < dinnerAnchorMin);

    var outObj = {
      blocks: timeline, allBlocks: all, activeBlocks: active, completedBlocks: completed, skippedBlocks: skipped, deferredBlocks: deferred,
      split: { total: actOut + actRep + actInp, out: actOut, rep: actRep, inp: actInp, baseTotal: rawSt },
      meta: {
        isToday:isToday, isSunday:isSun, isHolidayMode:isHolMode, holidayOverridden:holOv, isSundayMode:isSunMode,
        churchSlot:c.churchSlot||'early', postLunchOn:!!c.postLunchBoys, postLunchMin:Number(c.postLunchMin)||30,
        kindleEveOn:c.kindleEveOn!==false, kindleEveMin:Number(c.kindleEveMin)||20, eveDevoMin:Number(c.eveDevoMin)||15,
        gapMin:baseGap, effGapMin:effGap, wakeMin:wakeMin, bedMin:bedMin, bedHm:c.bedTime||'22:15',
        studyCutoffMin:studyCutoffMin, studyCutoffHm:m2hm(studyCutoffMin), preDinnerFreeMin:preFree, coachQuiet:Boolean(d.isLifeOnly || isHolMode),
        endOfDayMin:eod, endOfDayLabel:m2hmLabel(eod), spillMin:eod - bedMin, driftMin:(isToday && firstP) ? (nowM - firstP.startMin) : 0,
        firstPending:firstP, activeCount:active.length + completed.length, completedCount:completed.length,
        skippedCount:skipped.length, deferredCount:deferred.length, hasAnyOverride:hasAnyOv, lateStartPromptNeeded:lateNeed
      }
    };
    _cache[d.id] = outObj;
    return outObj;
  }

  function addBonusBlock(dayId, opts) {
    if (!dayId) dayId = (TELC.state && TELC.state.selectedDayId) || getTodayId();
    migrateDay(dayId);
    TELC.state.dayBonusBlocks = TELC.state.dayBonusBlocks || {};
    var list = TELC.state.dayBonusBlocks[dayId] = TELC.state.dayBonusBlocks[dayId] || [];
    var item = { id:'v221_'+(opts.kind||'break')+'_'+Date.now()+'_'+Math.floor(Math.random()*999), kind:opts.kind||'break', title:opts.title||'Reset Break', sub:opts.sub||'Added block', dur:Math.max(5, Number(opts.dur)||15), targetTab:opts.targetTab||'', targetUnitId:opts.targetUnitId||'' };
    list.push(item); TELC.saveState(true); return item;
  }
  function removeBonusBlock(dayId, bid) {
    if (!dayId || !TELC.state.dayBonusBlocks || !TELC.state.dayBonusBlocks[dayId]) return;
    TELC.state.dayBonusBlocks[dayId] = TELC.state.dayBonusBlocks[dayId].filter(function (x) { return x && x.id !== bid; });
    if (TELC.state.dayBlockOverrides && TELC.state.dayBlockOverrides[dayId]) delete TELC.state.dayBlockOverrides[dayId][bid];
    if (TELC.state.dayCardOrder && Array.isArray(TELC.state.dayCardOrder[dayId])) TELC.state.dayCardOrder[dayId] = TELC.state.dayCardOrder[dayId].filter(function (x) { return x !== bid; });
    TELC.saveState(true);
  }

  TELC.DaySolver = { hm2m:hm2m, m2hm:m2hm, m2hmLabel:m2hmLabel, getTodayId:getTodayId, getNowMin:getNowMin, getSnapNowMin:getSnapNowMin, isSundayDate:isSundayDate, ensureDayCfg:ensureDayCfg, getOvMap:getOvMap, getOv:getOv, solve:solve, getLastSolved:function (id) { return _cache[id] || null; }, addBonusBlock:addBonusBlock, removeBonusBlock:removeBonusBlock };
  TELC.v19AddScheduleBlock = function (opts) { var it = addBonusBlock(null, opts || {}); TELC.renderMain(); TELC.showToast('✓ Added to Schedule', it.title + ' (' + it.dur + 'm) slotted cleanly before Dinner.', false); return it; };
  TELC.v19GetExtraBlocksForDay = function (dayId) { migrateDay(dayId); return (TELC.state.dayBonusBlocks && TELC.state.dayBonusBlocks[dayId]) || []; };

  /* __V221_PART_B_DONE__ */
  function curDay() { return (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: getTodayId(), label: 'Today' }; }

  function shiftFlowFrom(d, bid, targetMin) {
    var sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid; })[0];
    if (!blk) return null;
    targetMin = Math.max(0, Math.min(1435, Math.round(targetMin)));
    var ov = getOv(d.id, bid, true);
    ov.skipped = false; delete ov.deferred;
    if (blk.isDone) { ov.frozenStartMin = targetMin; TELC.saveState(true); return blk; }
    if (blk.hardPin) { ov.pinStartMin = targetMin; }
    else if (blk.isMeal || blk.isChurch || bid === 'faith_fam_devo') { ov.customAnchorMin = targetMin; }
    else {
      TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {};
      TELC.state.dayFlowCursor[d.id] = { fromBlockId: bid, startMin: targetMin };
    }
    TELC.saveState(true);
    return blk;
  }

  function setStartTime(d, bid, newStartMin, optDur) {
    var sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid; })[0];
    if (!blk) return;
    var ov = getOv(d.id, bid, true);
    if (typeof optDur === 'number') {
      var cl = Math.max(5, Math.min(360, Math.round(optDur)));
      if (blk.isDone) ov.frozenDur = cl; else ov.dur = cl;
    }
    shiftFlowFrom(d, bid, newStartMin);
  }

  function setEndTime(d, bid, newEndMin) {
    var sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid; })[0];
    if (!blk) return;
    if (blk.startMin >= 1200 && newEndMin < 300) newEndMin += 1440;
    var ov = getOv(d.id, bid, true);
    if (newEndMin >= blk.startMin + 5) {
      var dur = Math.min(360, newEndMin - blk.startMin);
      if (blk.isDone) ov.frozenDur = dur; else ov.dur = dur;
      TELC.saveState(true);
    } else {
      setStartTime(d, bid, Math.max(0, newEndMin - blk.dur));
    }
  }

  function nudgeDur(d, bid, delta) {
    var sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid; })[0];
    if (!blk) return;
    var c = ensureDayCfg(d), ov = getOv(d.id, bid, true);
    var minD = bid === 'faith_eve_devo' ? 10 : (bid === 'kindle_eve' ? 15 : 5);
    var maxD = bid === 'faith_eve_devo' ? 15 : (bid === 'kindle_eve' ? 30 : 360);
    var nxt = Math.max(minD, Math.min(maxD, (blk.dur || blk.baseDur || 25) + delta));
    ov.skipped = false;
    if (blk.isDone) { ov.frozenStartMin = blk.startMin; ov.frozenDur = nxt; }
    else {
      ov.dur = nxt;
      if (bid === 'kindle_eve') c.kindleEveMin = nxt;
      if (bid === 'faith_eve_devo') c.eveDevoMin = nxt;
    }
    TELC.saveState(true);
  }

  function catchBack(d, optBid) {
    var sch0 = solve(d), target = optBid ? sch0.allBlocks.filter(function (x) { return x.id === optBid; })[0] : sch0.activeBlocks[0];
    if (!target) { TELC.showToast('All Blocks Complete', 'Nothing left to compress today.', false); return; }
    var snap = getSnapNowMin(), anchorMin = (sch0.meta.isToday && snap > target.startMin) ? snap : target.startMin;
    if (!target.isMeal && !target.isChurch && target.id !== 'faith_fam_devo' && !target.hardPin) {
      TELC.state.dayFlowCursor = TELC.state.dayFlowCursor || {};
      TELC.state.dayFlowCursor[d.id] = { fromBlockId: target.id, startMin: anchorMin };
    } else if (optBid && sch0.meta.isToday) {
      shiftFlowFrom(d, target.id, snap);
    }
    var ovMap = getOvMap(d.id, false);
    Object.keys(ovMap).forEach(function (k) { if (ovMap[k] && ovMap[k].deferred) delete ovMap[k].deferred; });
    TELC.state.dayCatchCompress = TELC.state.dayCatchCompress || {};
    TELC.state.dayCatchCompress[d.id] = true;
    var after = solve(d);
    TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {};
    TELC.state.dayTransitionMin[d.id] = after.meta.effGapMin;
    TELC.saveState(true); TELC.renderMain();
    var defN = after.deferredBlocks.length;
    TELC.showToast('⚡ Caught Back Before ' + after.meta.studyCutoffHm,
      'Zero pins added • Gap ' + after.meta.effGapMin + 'm' + (defN ? (' • ' + defN + ' overflow card(s) parked in Deferred Tray.') : ' • Evening Sanctuary untouched.'), false);
  }

  function appendToastOverrideBtn(bid) {
    var tc = document.getElementById('toast-container');
    if (!tc || !tc.lastElementChild) return;
    var row = tc.lastElementChild.querySelector('.flex.justify-end');
    if (!row) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ba !py-1 !px-2.5 !text-[11px]';
    b.setAttribute('data-act', 'v221-allow-eve'); b.setAttribute('data-bid', bid);
    b.textContent = 'Allow Evening Override';
    row.insertBefore(b, row.firstChild);
  }

  function reorderCard(d, dragId, targetId, dropAfter) {
    if (!dragId || !targetId || dragId === targetId) return;
    var sch = solve(d);
    var dragBlk = sch.allBlocks.filter(function (x) { return x.id === dragId; })[0];
    var tgtBlk = sch.allBlocks.filter(function (x) { return x.id === targetId; })[0];
    if (!dragBlk || !tgtBlk || dragBlk.isDone) return;
    if (dragBlk.isFinalCard) {
      TELC.showToast('🙏 Final Anchor Locked', 'Evening Bible Devotional & Prayer stays the final card of the day.', false);
      return;
    }
    if (tgtBlk.isFinalCard && dropAfter) dropAfter = false;
    var intoEve = (tgtBlk.zone === 'eve') && !(tgtBlk.id === 'dinner' && !dropAfter);
    if (intoEve && !dragBlk.zone && !(getOv(d.id, dragId, false).allowEvening)) {
      var preIds = sch.allBlocks.filter(function (x) { return !x.zone && x.id !== dragId; }).map(function (x) { return x.id; });
      preIds.push(dragId);
      TELC.state.dayCardOrder[d.id] = TELC.state.dayBlockOrders[d.id] = preIds;
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('🛡️ Evening Sanctuary Guard', 'Snapped to last pre-Dinner slot so active study stops by Dinner.', false);
      appendToastOverrideBtn(dragId);
      return;
    }
    if (!intoEve && getOv(d.id, dragId, false).allowEvening) delete getOv(d.id, dragId, true).allowEvening;
    var ids = sch.allBlocks.filter(function (x) { return !x.zone && x.id !== dragId; }).map(function (x) { return x.id; });
    var ti = ids.indexOf(targetId);
    if (ti === -1) ids.push(dragId); else ids.splice(dropAfter ? ti + 1 : ti, 0, dragId);
    TELC.state.dayCardOrder[d.id] = TELC.state.dayBlockOrders[d.id] = ids;
    TELC.saveState(true); TELC.renderMain();
  }

  Object.assign(TELC.DaySolver, { shiftFlowFrom:shiftFlowFrom, setStartTime:setStartTime, setEndTime:setEndTime, nudgeDur:nudgeDur, catchBack:catchBack, reorderCard:reorderCard });

  TELC.registerActions({
    'apply-preset': function (el) {
      var p = PRESETS[el.getAttribute('data-preset')], d = curDay(); if (!p) return;
      TELC.state.dayConfigs[d.id] = Object.assign({}, p);
      if (p.id === 'holiday' && TELC.state.holidayStudyOverride) delete TELC.state.holidayStudyOverride[d.id];
      if (TELC.state.dayFlowCursor) delete TELC.state.dayFlowCursor[d.id];
      if (TELC.state.dayCatchCompress) delete TELC.state.dayCatchCompress[d.id];
      if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
      var ovm = getOvMap(d.id, false), dn = TELC.state.dayBlocksDone[d.id] || {};
      Object.keys(ovm).forEach(function (k) { if (!dn[k]) delete ovm[k]; else ovm[k] = { frozenStartMin:ovm[k].frozenStartMin, frozenDur:ovm[k].frozenDur, completedAtMin:ovm[k].completedAtMin }; });
      TELC.saveState(true); TELC.renderMain();
    },
    'sched-pin': function (el) {
      var d = curDay(), bid = el.getAttribute('data-bid') || el.getAttribute('data-extra'), sch = solve(d);
      var blk = sch.allBlocks.filter(function (x) { return x.id === bid; })[0]; if (!blk || blk.isDone) return;
      var ov = getOv(d.id, bid, true);
      if (blk.hardPin) { delete ov.hardPin; delete ov.pinStartMin; TELC.showToast('🔓 Unpinned into Current Flow', blk.title + ' stays in today\'s flow.', false); }
      else { ov.hardPin = true; ov.pinStartMin = blk.startMin; TELC.showToast('📌 Hard-Pinned at ' + blk.startHm, blk.title + ' locked at ' + blk.startHm + '.', false); }
      TELC.saveState(true); TELC.renderMain();
    },
    'sched-shift-now': function (el) { var d = curDay(), bid = el.getAttribute('data-bid') || el.getAttribute('data-extra'); shiftFlowFrom(d, bid, getSnapNowMin()); TELC.renderMain(); TELC.showToast('📍 Flow Shifted to ' + m2hm(getSnapNowMin()), 'Rippled cleanly around Soft Anchors with zero pins.', false); },
    'sched-start-now': function (el) {
      var d = curDay(), bid = el.getAttribute('data-bid'), snap = getSnapNowMin(); shiftFlowFrom(d, bid, snap);
      var blk = solve(d).allBlocks.filter(function (x) { return x.id === bid; })[0];
      if (blk) { var t = TELC.activeTimer; t.mode = 'run'; t.label = blk.title; t.totalSec = Math.round(blk.dur * 60); t.remainingSec = t.totalSec; t.running = true; }
      TELC.renderMain();
    },
    'sched-resume-now': function () { var d = curDay(), sch = solve(d); if (!sch.activeBlocks.length) return; shiftFlowFrom(d, sch.activeBlocks[0].id, getSnapNowMin()); TELC.renderMain(); TELC.showToast('⏩ Resumed from ' + m2hm(getSnapNowMin()), 'Flow shifted with zero pins.', false); },
    'sched-catch-back': function () { catchBack(curDay(), null); },
    'v221-catch-from': function (el) { catchBack(curDay(), el.getAttribute('data-bid')); },
    'sched-skip': function (el) { var d = curDay(), bid = el.getAttribute('data-bid'), ov = getOv(d.id, bid, true); ov.skipped = !ov.skipped; delete ov.deferred; TELC.saveState(true); TELC.renderMain(); },
    'v221-bonus-del': function (el) { removeBonusBlock(curDay().id, el.getAttribute('data-bid')); TELC.renderMain(); },
    'sched-reset-times': function () {
      var d = curDay(), ovm = getOvMap(d.id, false), dn = TELC.state.dayBlocksDone[d.id] || {};
      if (TELC.state.dayFlowCursor) delete TELC.state.dayFlowCursor[d.id];
      if (TELC.state.dayCatchCompress) delete TELC.state.dayCatchCompress[d.id];
      if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
      Object.keys(ovm).forEach(function (k) { if (!dn[k]) delete ovm[k]; else ovm[k] = { frozenStartMin:ovm[k].frozenStartMin, frozenDur:ovm[k].frozenDur, completedAtMin:ovm[k].completedAtMin }; });
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast('↺ Unified Schedule Reset', 'Preset times & Soft Anchors restored • Completed blocks & bonus cards preserved.', false);
    },
    'reset-order': function () {
      var d = curDay();
      if (TELC.state.dayCardOrder) delete TELC.state.dayCardOrder[d.id];
      if (TELC.state.dayBlockOrders) delete TELC.state.dayBlockOrders[d.id];
      if (TELC.state.dayBonusBlocks) delete TELC.state.dayBonusBlocks[d.id];
      TELC.actions['sched-reset-times']();
    },
    'v221-scale-dur': function (el) { var d = curDay(), bid = el.getAttribute('data-bid'), dur = Math.max(5, Number(el.getAttribute('data-dur'))||25), c = ensureDayCfg(d); getOv(d.id, bid, true).dur = dur; if (bid === 'kindle_eve') c.kindleEveMin = dur; if (bid === 'faith_eve_devo') c.eveDevoMin = dur; TELC.saveState(true); TELC.renderMain(); },
    'v221-tog-holiday-study': function () { var d = curDay(); TELC.state.holidayStudyOverride[d.id] = !TELC.state.holidayStudyOverride[d.id]; TELC.saveState(true); TELC.renderMain(); TELC.showToast(TELC.state.holidayStudyOverride[d.id] ? '📚 Regular Study Mode Active' : '🎄 Holiday Family Priority Active', TELC.state.holidayStudyOverride[d.id] ? 'Full pre-Dinner study unlocked for today.' : '75m morning maintenance & free afternoon restored.', false); },
    'v221-church-slot': function (el) { var d = curDay(), c = ensureDayCfg(d); c.churchSlot = el.getAttribute('data-slot') || 'early'; if (getOv(d.id, 'church', false)) delete getOv(d.id, 'church', false).customAnchorMin; if (getOv(d.id, 'lunch', false)) delete getOv(d.id, 'lunch', false).customAnchorMin; TELC.saveState(true); TELC.renderMain(); },
    'v221-tog-postlunch': function () { var c = ensureDayCfg(curDay()); c.postLunchBoys = !c.postLunchBoys; TELC.saveState(true); TELC.renderMain(); },
    'v221-postlunch-dur': function (el) { var d = curDay(), c = ensureDayCfg(d), m = Number(el.getAttribute('data-dur'))||30; c.postLunchBoys = true; c.postLunchMin = m; if (getOv(d.id, 'fam_post_lunch', false)) delete getOv(d.id, 'fam_post_lunch', false).dur; TELC.saveState(true); TELC.renderMain(); },
    'v221-tog-kindle': function () { var c = ensureDayCfg(curDay()); c.kindleEveOn = (c.kindleEveOn === false); TELC.saveState(true); TELC.renderMain(); },
    'v221-kindle-dur': function (el) { var d = curDay(), c = ensureDayCfg(d), m = Number(el.getAttribute('data-dur'))||20; c.kindleEveOn = true; c.kindleEveMin = m; if (getOv(d.id, 'kindle_eve', false)) delete getOv(d.id, 'kindle_eve', false).dur; TELC.saveState(true); TELC.renderMain(); },
    'v221-defer-restore': function (el) { var d = curDay(), bid = el.getAttribute('data-bid'); delete getOv(d.id, bid, true).deferred; catchBack(d, null); },
    'v221-defer-tomorrow': function (el) {
      var d = curDay(), bid = el.getAttribute('data-bid'), sch = solve(d), blk = sch.allBlocks.filter(function (x) { return x.id === bid; })[0]; if (!blk) return;
      var days = (TELC._coreRef && TELC._coreRef.days) || [], nxt = days.filter(function (x) { return x.id > d.id && !x.isLifeOnly; })[0];
      if (!nxt) { TELC.showToast('No Upcoming Sprint Day', 'Extend Exam Date in Settings → Schedule to roll forward.', false); return; }
      addBonusBlock(nxt.id, { kind:blk.studyKind==='inp'?'vocab':'drill', title:blk.title, sub:'Rolled from '+d.label, dur:Math.min(45, blk.baseDur||30), targetTab:blk.jSub||'corrections', targetUnitId:blk.targetUnitId||'' });
      if (blk.isBonus) removeBonusBlock(d.id, bid); else { var ov = getOv(d.id, bid, true); ov.skipped = true; delete ov.deferred; }
      TELC.saveState(true); TELC.renderMain(); TELC.showToast('📅 Rolled to ' + nxt.label, blk.title + ' queued before Dinner on ' + nxt.shortDate + '.', false);
    },
    'v221-allow-eve': function (el) { var d = curDay(), bid = el.getAttribute('data-bid'); getOv(d.id, bid, true).allowEvening = true; TELC.saveState(true); TELC.renderMain(); TELC.showToast('🌙 Evening Override Enabled', 'Slotted above Kindle & Evening Prayer for tonight.', false); },
    'v221-late-shift': function () { var d = curDay(), sch = solve(d); TELC.state.lateStartDismissed[d.id] = true; if (sch.activeBlocks[0]) shiftFlowFrom(d, sch.activeBlocks[0].id, getSnapNowMin()); TELC.renderMain(); },
    'v221-late-disrupted': function () { var d = curDay(); TELC.state.lateStartDismissed[d.id] = true; TELC.state.dayConfigs[d.id] = Object.assign({}, PRESETS.disrupted); TELC.saveState(true); TELC.renderMain(); },
    'v221-late-dismiss': function () { TELC.state.lateStartDismissed[curDay().id] = true; TELC.saveState(true); TELC.renderMain(); },
    'v20-toggle-ex-lock': function () { TELC.state.exProtected = !TELC.state.exProtected; TELC.saveState(true); TELC.renderMain(); },
    'v21-tog-completed': function () { TELC.state.v21CompletedExpanded = (TELC.state.v21CompletedExpanded === false); TELC.saveState(true); TELC.renderMain(); },
    'v20-add-break': function (el) { var m = Number(el.getAttribute('data-dur'))||10; TELC.v19AddScheduleBlock({ kind:'break', title:'☕ Reset Break ('+m+'m)', sub:'Step away from screens', dur:m }); },
    'v20-add-teach': function (el) { var m = Number(el.getAttribute('data-dur'))||30; TELC.v19AddScheduleBlock({ kind:'teach', title:'👩‍🏫 Bonus AI Teacher ('+m+'m)', sub:TELC.v19GetDayThemeHint?TELC.v19GetDayThemeHint(curDay().id):'B1 Lesson', dur:m, targetTab:'teachermode' }); },
    'v20-add-drill': function (el) { var m = Number(el.getAttribute('data-dur'))||30; TELC.v19AddScheduleBlock({ kind:'drill', title:'🎯 Bonus Weakness Drills ('+m+'m)', sub:'Corrections Vault & Grammar', dur:m, targetTab:'corrections' }); },
    'v20-add-vocab': function (el) { var m = Number(el.getAttribute('data-dur'))||20; TELC.v19AddScheduleBlock({ kind:'vocab', title:'🎨 Bonus Vocab Sprint ('+m+'m)', sub:'5-Color Gender & Plural recall', dur:m, targetTab:'vocab' }); }
  });

  /* Unified Guarded Drag-and-Drop (Capture Phase — supersedes legacy unpinning drag) */
  var _dragId = '';
  window.addEventListener('dragstart', function (ev) {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    if (ev.target && ev.target.closest && ev.target.closest('input, select, textarea, button, [data-no-drag]')) { ev.preventDefault(); return; }
    var c = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null;
    if (!c || c.classList.contains('is-skipped') || c.getAttribute('data-done') === '1') { ev.preventDefault(); return; }
    ev.stopImmediatePropagation();
    _dragId = c.getAttribute('data-bid') || '';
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
  window.addEventListener('dragleave', function (ev) {
    var c = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null;
    if (c) c.classList.remove('!border-b-4', '!border-t-4', '!border-indigo-500');
  }, true);
  window.addEventListener('dragend', function () {
    _dragId = '';
    Array.prototype.forEach.call(document.querySelectorAll('.sched-card'), function (c) { c.classList.remove('opacity-50', '!border-b-4', '!border-t-4', '!border-indigo-500'); });
  }, true);
  window.addEventListener('drop', function (ev) {
    if (!_dragId || !TELC.state || TELC.state.activeTab !== 'command') return;
    var c = ev.target && ev.target.closest ? ev.target.closest('.sched-card[data-bid]') : null;
    var id = _dragId; _dragId = '';
    if (!c) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var r = c.getBoundingClientRect();
    reorderCard(curDay(), id, c.getAttribute('data-bid'), ev.clientY > (r.top + r.height / 2));
  }, true);
})();
