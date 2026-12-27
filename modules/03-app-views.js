(function () {
    'use strict';
    var TELC = window.TELC, K = TELC.kit, esc = K.esc, fmtBold = K.fmtBold, DE = TELC.DrillEngine;

    /* Parse Inert Core Pack Once */
    var CORE = TELC.loadPack('core', function (raw) {
      var sec = {}, cur = '';
      raw.split('\n').forEach(function (line) {
        var t = line.trim(); if (!t) return;
        var m = t.match(/^\[(DAYS|SBLESSONS|CARDS)\]$/);
        if (m) { cur = m[1]; sec[cur] = []; } else if (cur) sec[cur].push(t);
      });
      var hol = { '2026-12-24': 'Christmas Eve', '2026-12-25': 'Christmas Day', '2026-12-26': '2nd Christmas Day', '2026-12-31': "New Year's Eve", '2027-01-01': "New Year's Day" };
      var wd = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      var days = (sec.DAYS || []).map(function (r, i) {
        var dt = new Date(2026, 11, 21 + i, 12, 0, 0), p = r.split('|');
        var id = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
        return { id: id, idx: i, dayNum: i + 1, label: i === 26 ? 'Exam Day' : 'Day ' + (i + 1), shortDate: wd[dt.getDay()] + ', ' + mo[dt.getMonth()] + ' ' + dt.getDate(), phase: i < 7 ? 1 : i < 14 ? 2 : i < 21 ? 3 : 4, isHoliday: !!hol[id], holidayName: hol[id] || '', isMock: !!p[3], mockLabel: p[3], isExamDay: i === 26, note: p[0], scripture: p[1], devoTheme: p[2], esvSum: p[4], esvMed: p[5], esvRefs: p[6], esvCtx: p[7] };
      });
      var lessons = (sec.SBLESSONS || []).map(function (r) {
        var p = r.split('|');
        return { id: p[0], cat: p[1], label: p[2], title: p[3], signal: p[4], traps: p[5].split('~'),
          examples: p[6].split('~').map(function (e) { var x = e.split('^'); return { lvl: x[0], de: x[1], en: x[2] }; }),
          quiz: p[7].split('~').map(function (q) { var x = q.split('^'); return { q: x[0], opts: x[1].split(','), ans: Number(x[2]), why: x[3] }; }) };
      });
      var cards = (sec.CARDS || []).map(function (r) { var p = r.split('|'); return { id: p[0], tag: p[1], title: p[2], rule: p[3], ex: p[4], task: p[5] }; });
      return { days: days, lessons: lessons, cards: cards };
    });

    TELC._coreRef = CORE;
    var PRESETS = {
      standard: { id: 'standard', name: 'Standard Full-Time Sprint', desc: '06:30–22:15 • B 07:15 / L 12:30 / D 18:15 • 240m Study • 45m Ex • 30m Faith • 150m Fam', wakeTime: '06:30', bedTime: '22:15', breakfastTime: '07:15', breakfastMin: 30, lunchTime: '12:30', lunchMin: 45, dinnerTime: '18:15', dinnerMin: 45, anchorMeals: true, studyMin: 240, exerciseMin: 45, exerciseMode: 'Crosstrainer + Power Tower', bibleMin: 30, familyMin: 150, napMin: 0 },
      holiday:  { id: 'holiday', name: 'Holiday / Weekend Family Priority', desc: '07:00–22:15 • 75m Maint. • 30m Walk • 270m Family', wakeTime: '07:00', bedTime: '22:15', breakfastTime: '08:00', breakfastMin: 40, lunchTime: '12:45', lunchMin: 60, dinnerTime: '18:00', dinnerMin: 60, anchorMeals: true, studyMin: 75, exerciseMin: 30, exerciseMode: 'Family Walk / Bike', bibleMin: 30, familyMin: 270, napMin: 0 },
      disrupted:{ id: 'disrupted', name: 'Disrupted 5-Month-Old Night', desc: '07:30–22:00 (+60m) • +25m Nap • 150m Core Output', wakeTime: '07:30', bedTime: '22:00', breakfastTime: '08:00', breakfastMin: 30, lunchTime: '12:30', lunchMin: 45, dinnerTime: '18:15', dinnerMin: 45, anchorMeals: true, studyMin: 150, exerciseMin: 30, exerciseMode: 'Light Mobility / Crosstrainer', bibleMin: 30, familyMin: 150, napMin: 25 },
      allin:    { id: 'allin', name: 'All-In High-Output Day', desc: '06:30–22:15 • 360m (6h) Study • 45m Ex • 150m Fam', wakeTime: '06:30', bedTime: '22:15', breakfastTime: '07:15', breakfastMin: 30, lunchTime: '12:30', lunchMin: 45, dinnerTime: '18:30', dinnerMin: 45, anchorMeals: true, studyMin: 360, exerciseMin: 45, exerciseMode: 'Crosstrainer + Power Tower', bibleMin: 30, familyMin: 150, napMin: 0 }
    };
    var PHASES = [
      [1,'Phase 1 (Dec 21–27): Diagnostic & A1–A2 Core Repair','Christmas Priority Dec 24–26',['Day-1 Diagnostic: telc Test 1 + Bonus 01','Repair Verb Position 2, Inversion & Nebensatz Verb-End','Master Akkusativ/Dativ & Wechselpräpositionen','Establish Briefe structure & Small Talk starters','Protect Christmas Family Priority days (Dec 24–26)']],
      [2,'Phase 2 (Dec 28–Jan 3): High-Volume Output & Vocab Maps','New Year Buffer Dec 31–Jan 1',['Daily Timed Brief + Zero-Prep Speaking (60% weight)','Complete A2–B1 Vocab Maps (17–46 + 50)','Drill B1 Nomen-Verb-Verbindungen','Retell Kindle A2–B1 Stories aloud (closed book)','Pass 55/110 Sprachbausteine units']],
      [3,'Phase 3 (Jan 4–10): Full Timed Test 2 & B1/B2 Stretch','B1 Lock → B2 Stretch',['Complete Full Timed telc Test 2 (Jan 4)','Remediate flagged grammar maps (⚑)','Upgrade with obwohl, trotzdem, falls, sodass','Eliminate spoken hesitations with Redemittel','Reach 90+/110 Sprachbausteine units']],
      [4,'Phase 4 (Jan 11–16): Test 3, Oral Sims & Taper','Exam Day: Sat, Jan 16',['Complete Timed Test 3 Dress Rehearsal (Jan 11)','Daily zero-prep 3-part Oral simulations','Polish Redemittel, Nomen-Verb & False Friends','Jan 15 Taper: light walk, pack ID, early sleep','Jan 16 Execution: calm prayer, decisive B1/B2!']]
    ];
    var GMAPS = { 1:'Pronouns & Sein/Haben',2:'Present & Stem Change',3:'Separable & Modals',4:'Word Order & Inversion',5:'Accusative vs. Dative',6:'Prepositions',7:'Possessive Articles',8:'Perfekt (haben/sein)',9:'Präteritum Core',10:'Adjective Endings',11:'Comparatives',12:'Subordinate Clauses',13:'Reflexive Verbs',14:'Infinitive + um...zu',15:'Konjunktiv II Polite',16:'Passive & Relatives' };
    var WRITE_PROMPTS = [
      { id:'w1', lvl:'A2·B1 Informal', title:'Einladung zum Geburtstag + Familienalltag', desc:'Ihr Freund Markus hat Sie und Ihre Familie für Samstag zu seiner Feier eingeladen.', pts:['Herzlichen Dank für die Einladung','Zusagen oder höflich absagen (Prüfung / 5m Baby)','Kurz von Frau und drei Jungen erzählen','Treffen Mitte Januar nach der Prüfung vorschlagen'] },
      { id:'w2', lvl:'A2·B1 Semi-Formal', title:'Wichtigen Beratungstermin höflich verschieben', desc:'Sie haben am Donnerstag um 10:00 Uhr einen Termin, können aber familiär nicht kommen.', pts:['Höflich entschuldigen & Termin nennen','Grund kurz erklären','Zwei Ersatztermine nächste Woche vorschlagen','Um kurze Bestätigung bitten (Bescheid geben)'] },
      { id:'w3', lvl:'B1/B2 Formal Request', title:'Anfrage an Sportverein für Familiensportkurs', desc:'Sie haben eine Anzeige für Sport- und Schwimmkurse gelesen.', pts:['Interesse für sich & ältere Söhne (12 und 8) erklären','Nach Trainingszeiten fragen','Nach Preisen & Familienermäßigung fragen','Fragen, ob ein Probetraining zur Verfügung steht'] },
      { id:'w4', lvl:'B1/B2 Polite Complaint', title:'Höfliche Beschwerde an Hausverwaltung (Heizung)', desc:'Seit drei Tagen funktioniert die Heizung im Kinderzimmer nicht richtig.', pts:['Problem & Dauer genau beschreiben','Dringlichkeit erklären (Winterkälte & 5m Baby)','Um Handwerkertermin diese Woche bitten','Um rasche Rückmeldung bitten'] }
    ];
    var ORAL_PROMPTS = {
      teil1: [{ title:'Teil 1: Familie, Alltag & Wohnort', cue:'Stellen Sie sich natürlich vor und stellen Sie am Ende eine Rückfrage.', pts:['Name, Wohnort & Familie (Frau & drei Jungen: 12, 8, 5m)','Warum Sie intensiv Deutsch lernen','Sport & Ausgleich zu Hause'], rm:['Ich lebe mit meiner Frau und unseren drei Söhnen in...','Zurzeit nehme ich mir bewusst Zeit, um...','Und wie ist das bei Ihnen?'] }],
      teil2: [{ title:'Teil 2: Smartphones bei Kindern', cue:'„Kinder sollten erst ab 14 Jahren ein eigenes Smartphone besitzen.“', pts:['Aussage zusammenfassen','Erfahrung als Vater (12- und 8-jähriger Sohn)','Vor- und Nachteile abwägen + eigene Meinung'], rm:['In dem Zitat geht es um die Frage, ob...','Einerseits ist ein Handy praktisch, andererseits...','Meiner Meinung nach braucht man klare Regeln, weil...'] },
              { title:'Teil 2: Sport zu Hause oder im Studio?', cue:'„Ein Fitnessstudio kostet unnötig Geld – man kann genauso gut zu Hause trainieren.“', pts:['Standpunkt wiedergeben','Eigene Erfahrung (Crosstrainer & Power Tower)','Vor- und Nachteile + Fazit'], rm:['Dem kann ich größtenteils zustimmen, denn ich trainiere selbst zu Hause.','Auf der einen Seite spart man Fahrzeit, auf der anderen Seite...'] }],
      teil3: [{ title:'Teil 3: Familienausflug am Samstag planen', cue:'Planen Sie gemeinsam einen Tagesausflug für beide Familien.', pts:['Wohin? (See, Park, Zoo + Plan bei Regen)','Wann treffen & Verkehrsmittel?','Essen, Getränke & Kinderaktivitäten'], rm:['Hätten Sie am Samstag Lust auf einen gemeinsamen Ausflug?','Was halten Sie davon, wenn wir mit der Bahn fahren?','Was machen wir, falls es regnet?'] }],
      stories: [{ title:'Kindle A2–B1 Stories: 90s Closed-Book Retell', cue:'Kapitel lesen, Kindle schließen und 90 Sekunden frei nacherzählen!', pts:['Hauptpersonen & Ort','Problem oder Überraschung','Lösung im Perfekt + Präteritum (war/hatte/konnte)'], rm:['In der Geschichte, die ich heute gelesen habe, geht es um...','Plötzlich ist Folgendes passiert:...','Am Ende hat sich alles gut gelöst, weil...'] }]
    };
    var CLOZE = {
      title: 'telc Sprachbausteine Exam Cloze: Anfrage an Familienhotel',
      segs: ['Sehr geehrte Damen und Herren,\n\nim Februar möchten meine Frau und ich mit unseren drei Söhnen ein paar Tage im Harz verbringen, ',
        { id:'g1', opts:['denn','weil','deshalb'], ans:1, cat:'Word Order', cue:'..., ___ ich meine Prüfung abgeschlossen habe.', why:'Verb at clause end -> "weil".' },
        ' ich Mitte Januar meine Deutschprüfung abgeschlossen habe. Wir interessieren uns sehr ',
        { id:'g2', opts:['über','auf','für'], ans:2, cat:'Prepositions', cue:'interessieren uns ___ Ihr Angebot.', why:'sich interessieren für + Akk.' },
        ' Ihr Familienangebot, ',
        { id:'g3', opts:['das','was','dem'], ans:0, cat:'Articles', cue:'Angebot, ___ wir gelesen haben.', why:'Neuter Akk relative -> "das".' },
        ' wir auf Ihrer Webseite gelesen haben.\n\nKönnten Sie mir kurz mitteilen, ',
        { id:'g4', opts:['wenn','ob','als'], ans:1, cat:'Word Order', cue:'mitteilen, ___ Sie ein Babybett haben?', why:'Indirect yes/no ("whether") -> "ob".' },
        ' Sie auch ein Babybett für unseren fünf Monate alten Sohn zur Verfügung stellen können? ',
        { id:'g5', opts:['Obwohl','Trotzdem','Falls'], ans:2, cat:'Word Order', cue:'___ im Februar alles ausgebucht ist, käme März in Frage.', why:'Conditional "in case" -> "Falls".' },
        ' im Februar schon alle Zimmer ausgebucht sind, käme auch März in Frage.\n\nIch freue mich ',
        { id:'g6', opts:['über','auf','um'], ans:1, cat:'Prepositions', cue:'freue mich ___ Ihre Antwort!', why:'Future reply -> "auf".' },
        ' Ihre baldige Antwort!\n\nMit freundlichen Grüßen\nFamilie Weber']
    };

    function detectDay() {
      var sv = TELC.SafeStorage.get('telc_selected_day', null);
      if (sv && CORE.days.some(function (d) { return d.id === sv; })) return sv;
      var n = new Date(), id = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
      return CORE.days.some(function (d) { return d.id === id; }) ? id : CORE.days[0].id;
    }

    TELC.registerDefaults({
      activeTab: 'command', lastPrimaryTab: 'command', studySubTab: 'roadmap', settingsSubTab: 'ai',
      selectedDayId: detectDay(), chimeEnabled: true, geminiKey: '', geminiModel: 'gemini-2.5-flash', aiCoachNote: '',
      dayConfigs: {}, dayBlocksDone: {}, dayBlockOrders: {}, dayBlockOverrides: {}, dayTransitionMin: {}, dayHabits: {}, dayNotes: {},
      phaseChecks: {}, mapDone: {}, mapFlag: {}, sb70Count: 0, sb40Count: 0, storiesCount: 0, smallTalkCount: 0,
      mockScores: { t1:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''}, t2:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''}, t3:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''} },
      activeSbCat: 'cat1', activeSbLesson: 'l1a', sbLessonDone: {}, sbQuizAnswers: {}, sbClozeAnswers: {}, drillDone: {}, drillTexts: {},
      activeWritePrompt: 'w1', writeDrafts: {}, writeLeitpunkte: {}, savedLetters: [], activeOralCat: 'teil1', activeOralIdx: 0, oralNotes: {}, oralRubric: {},
      correctionsLog: [], corrFilterSrc: 'All', corrFilterCat: 'All', corrFilterStatus: 'active',
      faithJournal: {}, faithQA: {}, faithQuestionDraft: '', exerciseLogs: {}, exerciseAdvice: {}, familyChecks: {}, familyPersonNotes: {}, familyIdea: {},
      customCartridges: [], cartridgeAnswers: {}
    });

    var NAV = [
      { id: 'command', icon: '📅', short: 'Command', label: 'Daily Command' },
      { id: 'faith', icon: '✝️', short: 'Faith', label: 'Faith' },
      { id: 'study', icon: '🎓', short: 'Study', label: 'German Study Hub' },
      { id: 'exercise', icon: '💪', short: 'Exercise', label: 'Exercise' },
      { id: 'family', icon: '👨‍👩‍👦‍👦', short: 'Family', label: 'Family' }
    ];
    var showFineTune = false, showKeyPlain = false, aiTestMsg = '', redrill = { active: false, ids: [], answers: {}, results: null };
    var openSchedEditors = {}, schedBlurTimer = null;

    function curDay() { return CORE.days.filter(function (d) { return d.id === TELC.state.selectedDayId; })[0] || CORE.days[0]; }
    function dayCfg(d) {
      if (TELC.DaySolver && TELC.DaySolver.ensureDayCfg) return TELC.DaySolver.ensureDayCfg(d);
      if (!TELC.state.dayConfigs[d.id]) TELC.state.dayConfigs[d.id] = Object.assign({}, PRESETS[d.isHoliday ? 'holiday' : 'standard']);
      return TELC.state.dayConfigs[d.id];
    }
    TELC.getCurrentDayObj = curDay; TELC.getDayConfig = dayCfg;

    function hm2m(hm) { var p = String(hm || '06:30').split(':'); return (parseInt(p[0],10)||0)*60 + (parseInt(p[1],10)||0); }
    function m2hm(m) { var n = ((Math.round(m)%1440)+1440)%1440; return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'); }
    function m2hmLabel(m) { return m2hm(m) + (Math.round(m) >= 1440 ? ' (+1d)' : ''); }
    function fmtSec(s) { var v = Math.max(0, Math.floor(s)); return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0'); }
    function getTodayId() {
      var n = new Date();
      return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    }
    function getNowMin() { var n = new Date(); return n.getHours() * 60 + n.getMinutes(); }
    function getSnapNowMin() { return Math.round(getNowMin() / 5) * 5; }
    function getGapMin(dayId) {
      var map = TELC.state.dayTransitionMin || {};
      return Object.prototype.hasOwnProperty.call(map, dayId) ? Math.max(0, Math.min(60, Number(map[dayId]) || 0)) : 10;
    }
    function getDayOvMap(dayId, create) {
      if (!TELC.state.dayBlockOverrides) TELC.state.dayBlockOverrides = {};
      if (!TELC.state.dayBlockOverrides[dayId] && create) TELC.state.dayBlockOverrides[dayId] = {};
      return TELC.state.dayBlockOverrides[dayId] || {};
    }
    function getBlockOv(dayId, bid, create) {
      var m = getDayOvMap(dayId, create);
      if (!m[bid] && create) m[bid] = {};
      return m[bid] || {};
    }

    function buildSchedule(d) {
      if (TELC.DaySolver && TELC.DaySolver.solve) return TELC.DaySolver.solve(d);
      var c = dayCfg(d), stMin = Math.max(30, Number(c.studyMin)||240);
      var baseOut = Math.round(stMin*0.6), baseRep = Math.round(stMin*0.25), baseInp = Math.max(15, stMin-baseOut-baseRep);
      var out1 = stMin >= 180 ? Math.round(baseOut*0.55) : baseOut, out2 = stMin >= 180 ? baseOut-out1 : 0;
      if (d && d.isLifeOnly) { stMin = 0; baseOut = 0; baseRep = 0; baseInp = 0; out1 = 0; out2 = 0; }
      var fA = Math.round((Number(c.familyMin)||150)*0.45), fE = Math.max(30, (Number(c.familyMin)||150)-fA);
      var raw = [
        { id:'faith', cat:'Faith', col:'amber', dur:Number(c.bibleMin)||30, jTab:'faith', jLbl:'Faith →', title:'ESV Scripture & Prayer ('+d.scripture+')', detail:d.devoTheme },
        { id:'breakfast', cat:'Meal', col:'emerald', anchor:c.breakfastTime, dur:Number(c.breakfastMin)||30, jTab:'family', jLbl:'Family →', title:'Family Breakfast with Wife & Boys', detail:'Unhurried morning connection' },
        { id:'study_out1', cat:'Output 60%', col:'indigo', isStudy:true, studyKind:'out', dur:out1, jTab:'study', jSub:'write', jLbl:'Briefe →', title:d.isExamDay?'TELC WRITTEN EXAM':d.isMock?d.mockLabel+': Written & 25m Brief':'Output Block 1: 25m Timed Brief + Oral', detail:d.note },
        { id:'study_rep', cat:'Repair 25%', col:'violet', isStudy:true, studyKind:'rep', dur:baseRep, jTab:'study', jSub:'grammar', jLbl:'Drills →', title:'Targeted AI Grammar, Verbs, Sentences & Vault', detail:'Repair Cases, Verbs, Word Order & Corrections' },
        { id:'lunch', cat:'Meal', col:'emerald', anchor:c.lunchTime, dur:Number(c.lunchMin)||45, jTab:'family', jLbl:'Family →', title:'Midday Family Lunch & Reset', detail:'Step away from screens' }
      ];
      if (Number(c.napMin) > 0) raw.push({ id:'nap', cat:'Recovery', col:'sky', dur:Number(c.napMin), jTab:'exercise', jLbl:'Recovery →', title:'Power Nap (Baby-Night Reset)', detail:'25m cognitive recovery' });
      if (out2 > 0) raw.push({ id:'study_out2', cat:'Output 60%', col:'indigo', isStudy:true, studyKind:'out', dur:out2, jTab:'study', jSub:'oral', jLbl:'Oral →', title:'Output Block 2: Oral Teil 1–3 & Sentence Flow', detail:'Zero-hesitation Redemittel speaking' });
      raw.push(
        { id:'exercise', cat:'Fitness', col:'rose', dur:Number(c.exerciseMin)||45, jTab:'exercise', jLbl:'Exercise →', title:'Training: '+(c.exerciseMode||'Crosstrainer + Power Tower'), detail:'42yo Dad brain oxygenation & strength' },
        { id:'study_inp', cat:'Input 15%', col:'cyan', isStudy:true, studyKind:'inp', dur:baseInp, jTab:'study', jSub:'vocab', jLbl:'Vocab →', title:'A1–B2 Color Vocab & 90s Kindle Story Retell', detail:'50–200 color words + closed-book story retell' },
        { id:'fam_aft', cat:'Family', col:'teal', dur:fA, jTab:'family', jLbl:'Family →', title:'Intentional Dad Presence (12y, 8y & 5m Boys)', detail:'Unplugged play & give wife a real break' },
        { id:'dinner', cat:'Meal', col:'emerald', anchor:c.dinnerTime, dur:Number(c.dinnerMin)||45, jTab:'family', jLbl:'Family →', title:'Family Dinner Table', detail:'Gratitude & warmth together' },
        { id:'fam_eve', cat:'Family', col:'teal', dur:fE, jTab:'family', jLbl:'Family →', title:'Boys Bedtime & Marriage Catch-Up', detail:'Target sleep '+(c.bedTime||'22:15') }
      );

      if (d && d.isLifeOnly) raw = raw.filter(function (b) { return !b.isStudy; });
      var ord = TELC.state.dayBlockOrders[d.id];
      if (Array.isArray(ord) && ord.length) {
        var map = {}; raw.forEach(function (b) { map[b.id] = b; });
        var nxt = []; ord.forEach(function (id) { if (map[id]) { nxt.push(map[id]); delete map[id]; } });
        raw.forEach(function (b) { if (map[b.id]) nxt.push(b); }); raw = nxt;
      }

      var ovMap = getDayOvMap(d.id, false);
      var doneM = TELC.state.dayBlocksDone[d.id] || {};
      var gapMin = getGapMin(d.id);
      var wakeMin = hm2m(c.wakeTime || '06:30');
      var bedMin = hm2m(c.bedTime || '22:15');
      if (bedMin <= wakeMin) bedMin += 1440;
      var nowM = getNowMin();
      var isToday = (d.id === getTodayId());

      /* Pass 1: Hydrate effective durations, pins & reserve fixed windows in priority order */
      var occupied = [];
      function bumpPastOccupied(startVal, durVal, pad) {
        var t = startVal, bumped = true, guard = 0;
        while (bumped && guard < 35) {
          bumped = false; guard++;
          for (var i = 0; i < occupied.length; i++) {
            var occ = occupied[i];
            if (t < occ.end + pad && (t + durVal) > occ.start) {
              t = occ.end + pad;
              bumped = true;
            }
          }
        }
        return t;
      }

      raw.forEach(function (b, idx) {
        var ov = ovMap[b.id] || {};
        b.seqIdx = idx;
        b.baseDur = b.dur;
        b.isDone = !!doneM[b.id];
        b.skipped = !b.isDone && !!ov.skipped;
        b.defaultPinned = Boolean(b.anchor && c.anchorMeals);
        b.pinned = typeof ov.pinned === 'boolean' ? ov.pinned : b.defaultPinned;
        b.explicitPin = (typeof ov.pinned === 'boolean' && ov.pinned === true);

        if (b.skipped) {
          b.dur = 0;
        } else if (b.isDone && typeof ov.frozenDur === 'number') {
          b.dur = Math.max(5, Math.round(ov.frozenDur));
        } else if (typeof ov.dur === 'number') {
          b.dur = Math.max(5, Math.round(ov.dur));
        }

        b.hasOverride = Boolean(b.skipped || typeof ov.dur === 'number' || typeof ov.startMin === 'number' || (typeof ov.pinned === 'boolean' && ov.pinned !== b.defaultPinned));
        b.reserved = false;
      });

      /* 1A: Freeze completed blocks with recorded historical times */
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (!b.skipped && b.isDone && typeof ov.frozenStartMin === 'number') {
          b.startMin = ov.frozenStartMin;
          b.endMin = b.startMin + b.dur;
          b.reserved = true;
          occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
        }
      });

      /* 1B: Reserve explicitly user-pinned blocks */
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (!b.skipped && !b.reserved && b.explicitPin) {
          var p0 = typeof ov.startMin === 'number' ? ov.startMin : (b.anchor ? hm2m(b.anchor) : null);
          if (p0 !== null) {
            b.startMin = bumpPastOccupied(p0, b.dur, 0);
            b.endMin = b.startMin + b.dur;
            b.reserved = true;
            occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
          }
        }
      });

      /* 1C: Reserve default meal-anchored blocks (bumping cleanly if a completed/pinned block ran past meal time) */
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (!b.skipped && !b.reserved && b.pinned) {
          var p0 = typeof ov.startMin === 'number' ? ov.startMin : (b.anchor ? hm2m(b.anchor) : null);
          if (p0 !== null) {
            b.startMin = bumpPastOccupied(p0, b.dur, gapMin);
            b.endMin = b.startMin + b.dur;
            b.reserved = true;
            occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
          }
        }
      });

      /* Pass 2: Flow remaining unpinned blocks sequentially around reserved windows */
      var flowCur = wakeMin;
      raw.forEach(function (b) {
        var ov = ovMap[b.id] || {};
        if (b.skipped) {
          b.startMin = flowCur;
          b.endMin = flowCur;
          return;
        }
        if (b.reserved) {
          flowCur = Math.max(flowCur, b.endMin + gapMin);
          return;
        }
        var manual = typeof ov.startMin === 'number';
        var desired = manual ? ov.startMin : flowCur;
        var t = bumpPastOccupied(desired, b.dur, manual ? 0 : gapMin);
        b.startMin = t;
        b.endMin = t + b.dur;
        occupied.push({ start: b.startMin, end: b.endMin, id: b.id });
        flowCur = Math.max(flowCur, b.endMin + gapMin);
      });

      /* Pass 3: Sort active timeline chronologically while keeping skipped cards in relative position */
      var lastSortBase = wakeMin - 1;
      raw.forEach(function (b, idx) {
        if (b.skipped) {
          b.sortKey = lastSortBase + 0.01 * (idx + 1);
        } else {
          b.sortKey = b.startMin + 0.0001 * idx;
          lastSortBase = b.startMin;
        }
      });
      raw.sort(function (a, b) { return a.sortKey - b.sortKey; });

      /* Pass 4: Format HM strings, live NOW badge, actual study split & drift/spill telemetry */
      var actOut = 0, actRep = 0, actInp = 0;
      var firstPending = null, lastActive = null, activeCnt = 0, skippedCnt = 0;
      raw.forEach(function (b) {
        b.startHm = m2hm(b.startMin);
        b.endHm = m2hm(b.endMin);
        b.endLabel = m2hmLabel(b.endMin);
        b.isNow = !b.skipped && !b.isDone && isToday && nowM >= b.startMin && nowM < b.endMin;
        if (b.skipped) {
          skippedCnt++;
        } else {
          activeCnt++;
          lastActive = b;
          if (!b.isDone && !firstPending) firstPending = b;
          if (b.isStudy) {
            if (b.studyKind === 'out') actOut += b.dur;
            else if (b.studyKind === 'rep') actRep += b.dur;
            else if (b.studyKind === 'inp') actInp += b.dur;
          }
        }
      });

      var endOfDayMin = lastActive ? lastActive.endMin : wakeMin;
      var spillMin = endOfDayMin - bedMin;
      var driftMin = (isToday && firstPending) ? (nowM - firstPending.startMin) : 0;
      var hasAnyOverride = Object.keys(ovMap).some(function (k) {
        var o = ovMap[k];
        return o && (o.skipped || typeof o.dur === 'number' || typeof o.startMin === 'number' || typeof o.pinned === 'boolean');
      }) || Object.prototype.hasOwnProperty.call(TELC.state.dayTransitionMin || {}, d.id);

      return {
        blocks: raw,
        split: { total: actOut + actRep + actInp, out: actOut, rep: actRep, inp: actInp, baseTotal: stMin },
        meta: {
          isToday: isToday,
          gapMin: gapMin,
          wakeMin: wakeMin,
          bedMin: bedMin,
          bedHm: c.bedTime || '22:15',
          endOfDayMin: endOfDayMin,
          endOfDayLabel: m2hmLabel(endOfDayMin),
          spillMin: spillMin,
          driftMin: driftMin,
          firstPending: firstPending,
          activeCount: activeCnt,
          skippedCount: skippedCnt,
          hasAnyOverride: hasAnyOverride
        }
      };
    }

    /* ---------------- FLEXIBLE SCHEDULE MUTATION & CATCH-BACK SOLVER ---------------- */
    function clearDownstreamUnpinnedStarts(d, orderedBlocks, afterId) {
      var seen = false, ovMap = getDayOvMap(d.id, false);
      orderedBlocks.forEach(function (b) {
        if (b.id === afterId) { seen = true; return; }
        if (seen && !b.isDone && !b.pinned && ovMap[b.id]) {
          delete ovMap[b.id].startMin;
        }
      });
    }

        /* v21.9.2 Core Schedule Bridge for Unified Cross-Card Drag & Drop */
    TELC._coreSched = {
      curDay: function () { return typeof curDay === 'function' ? curDay() : null; },
      buildSchedule: function (d) { return typeof buildSchedule === 'function' ? buildSchedule(d) : null; },
      setBlockStartTime: function (d, bid, mins) {
        if (typeof setBlockStartTime === 'function') return setBlockStartTime(d, bid, mins);
      }
    };
    function setBlockStartTime(d, bid, newStartMin, optionalNewDur) {
      if (TELC.DaySolver && TELC.DaySolver.setStartTime) { TELC.DaySolver.setStartTime(d, bid, newStartMin, optionalNewDur); return; }
      newStartMin = Math.max(0, Math.min(1800, Math.round(newStartMin)));
      var sch = buildSchedule(d);
      var target = sch.blocks.filter(function (x) { return x.id === bid; })[0];
      if (!target) return;
      var ov = getBlockOv(d.id, bid, true);
      if (target.skipped) ov.skipped = false;
      var effDur = typeof optionalNewDur === 'number' ? Math.max(5, Math.min(480, Math.round(optionalNewDur))) : (target.dur || target.baseDur || 30);
      if (typeof optionalNewDur === 'number' && !target.isDone) ov.dur = effDur;
      if (target.isDone) {
        ov.frozenStartMin = newStartMin;
        ov.frozenDur = effDur;
        TELC.saveState();
        return;
      }
      ov.pinned = true;
      ov.startMin = newStartMin;
      var newEnd = newStartMin + effDur;
      var gap = getGapMin(d.id);

      /* Unpin any uncompleted pinned block that directly collides with this explicit user start edit */
      sch.blocks.forEach(function (b) {
        if (b.id !== bid && !b.isDone && !b.skipped && b.pinned && newStartMin < b.endMin && newEnd > b.startMin) {
          var po = getBlockOv(d.id, b.id, true);
          po.pinned = false;
          delete po.startMin;
        }
      });

      /* Reposition block in dayBlockOrders to match new chronological slot */
      var others = sch.blocks.filter(function (b) { return b.id !== bid; });
      var nextOrder = [], inserted = false;
      others.forEach(function (b) {
        if (!inserted && !b.isDone && !b.skipped && b.startMin >= newStartMin) {
          nextOrder.push(bid);
          inserted = true;
        }
        nextOrder.push(b.id);
      });
      if (!inserted) nextOrder.push(bid);
      TELC.state.dayBlockOrders[d.id] = nextOrder;

      /* Trim immediately preceding uncompleted unpinned block if it would overlap newStartMin */
      others.forEach(function (b) {
        if (!b.isDone && !b.skipped && !b.pinned && b.startMin < newStartMin && b.endMin > newStartMin) {
          var avail = newStartMin - b.startMin;
          var trimmed = (avail - gap >= 15) ? (avail - gap) : Math.max(5, avail);
          getBlockOv(d.id, b.id, true).dur = trimmed;
        }
      });

      /* Clear stale manual starts on all downstream uncompleted unpinned blocks so they ripple cleanly */
      var seen = false, ovMap = getDayOvMap(d.id, false);
      nextOrder.forEach(function (id) {
        if (id === bid) { seen = true; return; }
        if (!seen) return;
        var blk = sch.blocks.filter(function (x) { return x.id === id; })[0];
        if (blk && !blk.isDone && !blk.pinned && ovMap[id]) {
          delete ovMap[id].startMin;
        }
      });
      TELC.saveState();
    }

    function setBlockEndTime(d, bid, newEndMin) {
      if (TELC.DaySolver && TELC.DaySolver.setEndTime) { TELC.DaySolver.setEndTime(d, bid, newEndMin); return; }
      var sch = buildSchedule(d);
      var target = sch.blocks.filter(function (x) { return x.id === bid; })[0];
      if (!target) return;
      var curStart = target.startMin, curDur = target.dur || target.baseDur || 30;
      if (curStart >= 1200 && newEndMin < 300) newEndMin += 1440;
      var ov = getBlockOv(d.id, bid, true);
      if (target.skipped) ov.skipped = false;

      if (target.isDone) {
        if (newEndMin >= curStart + 5) {
          ov.frozenStartMin = curStart;
          ov.frozenDur = Math.min(480, newEndMin - curStart);
        } else {
          ov.frozenStartMin = Math.max(0, newEndMin - curDur);
          ov.frozenDur = curDur;
        }
        TELC.saveState();
        return;
      }

      if (newEndMin >= curStart + 5) {
        ov.startMin = curStart;
        ov.dur = Math.min(480, newEndMin - curStart);
        clearDownstreamUnpinnedStarts(d, sch.blocks, bid);
        TELC.saveState();
      } else {
        setBlockStartTime(d, bid, Math.max(0, newEndMin - curDur));
      }
    }

    function commitCardTimeInputs(bid) {
      var d = curDay();
      var stIn = document.querySelector('[data-sched-start="' + bid + '"]');
      var enIn = document.querySelector('[data-sched-end="' + bid + '"]');
      if (!stIn && !enIn) return false;
      var stVal = stIn && stIn.value ? stIn.value : null;
      var enVal = enIn && enIn.value ? enIn.value : null;
      var stOrig = stIn ? stIn.getAttribute('data-orig') : null;
      var enOrig = enIn ? enIn.getAttribute('data-orig') : null;
      var stChanged = Boolean(stVal && stVal !== stOrig);
      var enChanged = Boolean(enVal && enVal !== enOrig);
      if (!stChanged && !enChanged) return false;

      if (stIn) stIn.removeAttribute('data-dirty');
      if (enIn) enIn.removeAttribute('data-dirty');

      if (stChanged && enChanged) {
        var sM = hm2m(stVal), eM = hm2m(enVal);
        if (sM >= 1200 && eM < 300) eM += 1440;
        var durM = eM >= sM + 5 ? (eM - sM) : undefined;
        setBlockStartTime(d, bid, sM, durM);
      } else if (stChanged) {
        setBlockStartTime(d, bid, hm2m(stVal));
      } else if (enChanged) {
        setBlockEndTime(d, bid, hm2m(enVal));
      }
      return true;
    }

    function nudgeBlockDur(d, bid, delta) {
      if (TELC.DaySolver && TELC.DaySolver.nudgeDur) { TELC.DaySolver.nudgeDur(d, bid, delta); return; }
      var sch = buildSchedule(d);
      var target = sch.blocks.filter(function (x) { return x.id === bid; })[0];
      if (!target) return;
      var nextDur = Math.max(5, Math.min(420, (target.dur || target.baseDur || 30) + delta));
      var ov = getBlockOv(d.id, bid, true);
      if (target.skipped) ov.skipped = false;
      if (target.isDone) {
        ov.frozenStartMin = target.startMin;
        ov.frozenDur = nextDur;
      } else {
        ov.dur = nextDur;
        clearDownstreamUnpinnedStarts(d, sch.blocks, bid);
      }
      TELC.saveState();
    }

    function allocateWithFloors(origDurs, floors, targetTotal) {
      var n = origDurs.length;
      var minSum = floors.reduce(function (a, b) { return a + b; }, 0);
      var res = floors.slice();
      var remBudget = Math.max(0, targetTotal - minSum);
      var extras = origDurs.map(function (d, i) { return Math.max(0, d - floors[i]); });
      var sumExtras = extras.reduce(function (a, b) { return a + b; }, 0);
      if (remBudget <= 0 || sumExtras <= 0) return res;
      var rawAdd = extras.map(function (e) { return (e / sumExtras) * remBudget; });
      var floored = rawAdd.map(function (x) { return Math.floor(x / 5) * 5; });
      var left = remBudget - floored.reduce(function (a, b) { return a + b; }, 0);
      var order = rawAdd.map(function (x, i) { return { i: i, frac: x - floored[i] }; })
                        .sort(function (a, b) { return b.frac - a.frac; });
      var idx = 0;
      while (left >= 5 && idx < n * 6) {
        floored[order[idx % n].i] += 5;
        left -= 5;
        idx++;
      }
      idx = 0;
      while (left > 0 && idx < n * 6) {
        floored[order[idx % n].i] += 1;
        left -= 1;
        idx++;
      }
      return res.map(function (base, i) { return base + floored[i]; });
    }

    function resumeFromNow(d) {
      var sch = buildSchedule(d);
      var rem = sch.blocks.filter(function (b) { return !b.isDone && !b.skipped; });
      if (!rem.length) {
        TELC.showToast('All Blocks Completed', 'Every active block for ' + d.label + ' is already checked off!', false);
        return;
      }
      var snap = getSnapNowMin();
      rem.forEach(function (b, idx) {
        var o = getBlockOv(d.id, b.id, true);
        if (b.pinned && b.endMin <= snap) {
          o.pinned = false;
          delete o.startMin;
        } else if (!b.pinned && idx > 0) {
          delete o.startMin;
        }
      });
      var firstOv = getBlockOv(d.id, rem[0].id, true);
      if (rem[0].pinned && rem[0].startMin < snap) firstOv.pinned = false;
      firstOv.startMin = snap;
      TELC.saveState();
      var after = buildSchedule(d);
      TELC.renderMain();
      if (after.meta.spillMin > 0) {
        TELC.showToast('⏩ Resumed from ' + m2hm(snap), 'Spills +' + after.meta.spillMin + 'm past ' + after.meta.bedHm + ' — tap "⚡ Catch Back" to fit bedtime.', false);
      } else {
        TELC.showToast('⏩ Resumed from ' + m2hm(snap), 'Remaining blocks rippled cleanly — day ends at ' + after.meta.endOfDayLabel + '.', false);
      }
    }

    function catchBackSchedule(d) {
      var sch0 = buildSchedule(d);
      var rem = sch0.blocks.filter(function (b) { return !b.isDone && !b.skipped; });
      if (!rem.length) {
        TELC.showToast('All Blocks Completed', 'Nothing left to compress — enjoy your rest!', false);
        return;
      }
      var isToday = (d.id === getTodayId());
      var snap = getSnapNowMin();
      var startAnchor = (isToday && snap > rem[0].startMin) ? snap : rem[0].startMin;

      rem.forEach(function (b, idx) {
        var o = getBlockOv(d.id, b.id, true);
        if (b.pinned && b.endMin <= startAnchor) {
          o.pinned = false;
          delete o.startMin;
        } else if (!b.pinned && idx > 0) {
          delete o.startMin;
        }
      });
      var firstOv = getBlockOv(d.id, rem[0].id, true);
      if (!rem[0].pinned || startAnchor > rem[0].startMin) {
        if (rem[0].pinned && startAnchor > rem[0].startMin) firstOv.pinned = false;
        firstOv.startMin = startAnchor;
      }

      var sch1 = buildSchedule(d);
      var beforeEnd = sch1.meta.endOfDayMin;
      var spill = sch1.meta.spillMin;
      if (spill <= 0) {
        TELC.saveState();
        TELC.renderMain();
        TELC.showToast('✓ Fits Before ' + sch1.meta.bedHm, 'Resumed at ' + m2hm(startAnchor) + ' — finishes at ' + sch1.meta.endOfDayLabel + ' with no cuts needed!', false);
        return;
      }

      var stepsUsed = [];
      /* Step A: Shrink transition buffers (10m -> 5m -> 0m) */
      var initGap = getGapMin(d.id);
      if (!TELC.state.dayTransitionMin) TELC.state.dayTransitionMin = {};
      if (initGap > 5) {
        TELC.state.dayTransitionMin[d.id] = 5;
        spill = buildSchedule(d).meta.spillMin;
        if (spill <= 0) stepsUsed.push('5m buffers');
      }
      if (spill > 0 && getGapMin(d.id) > 0) {
        TELC.state.dayTransitionMin[d.id] = 0;
        spill = buildSchedule(d).meta.spillMin;
        stepsUsed.push('0m buffers');
      } else if (initGap > 5 && stepsUsed.indexOf('5m buffers') === -1) {
        stepsUsed.push('5m buffers');
      }

      /* Step B: Proportionally compress remaining uncompleted Study blocks (keeping 60/25/15 ratio, 15m floor) */
      if (spill > 0) {
        var studyRem = buildSchedule(d).blocks.filter(function (b) { return !b.isDone && !b.skipped && b.isStudy; });
        if (studyRem.length > 0) {
          var sOrig = studyRem.map(function (b) { return b.dur; });
          var sFloors = studyRem.map(function () { return 15; });
          var sCurTot = sOrig.reduce(function (a, b) { return a + b; }, 0);
          var sMinTot = sFloors.reduce(function (a, b) { return a + b; }, 0);
          if (sCurTot > sMinTot) {
            var appliedCut = 0;
            for (var cut = 5; cut <= (sCurTot - sMinTot) + 4; cut += 5) {
              var effCut = Math.min(cut, sCurTot - sMinTot);
              var alloc = allocateWithFloors(sOrig, sFloors, sCurTot - effCut);
              studyRem.forEach(function (b, i) { getBlockOv(d.id, b.id, true).dur = alloc[i]; });
              appliedCut = effCut;
              spill = buildSchedule(d).meta.spillMin;
              if (spill <= 0 || effCut >= (sCurTot - sMinTot)) break;
            }
            if (appliedCut > 0) stepsUsed.push('-' + appliedCut + 'm study (60/25/15 ratio)');
          }
        }
      }

      /* Protected Non-Negotiables: Faith, Meals, Family, Exercise & Recovery Nap durations stay untouched */
      TELC.saveState();
      var finalSch = buildSchedule(d);
      var reclaimed = Math.max(0, beforeEnd - finalSch.meta.endOfDayMin);
      TELC.renderMain();
      if (finalSch.meta.spillMin <= 0) {
        TELC.showToast('⚡ Caught Back to ' + finalSch.meta.bedHm + '!', 'Reclaimed ' + reclaimed + 'm (' + (stepsUsed.join(', ') || 'timeline shift') + '). Family & Exercise untouched • Ends ' + finalSch.meta.endOfDayLabel + '.', false);
      } else {
        var recMsg = stepsUsed.length ? ('Reclaimed ' + reclaimed + 'm (' + stepsUsed.join(', ') + '), ') : 'Study already at 15m floor & 0m gaps — ';
        TELC.showToast('🛡️ Family & Exercise Protected', recMsg + 'still +' + finalSch.meta.spillMin + 'm past ' + finalSch.meta.bedHm + ' with Family & Exercise kept at full duration.', false);
      }
    }

    function renderTimerBanner() {
      var t = TELC.activeTimer; if (!t.mode) return '';
      var pct = t.totalSec > 0 ? Math.min(100, Math.round(((t.totalSec - t.remainingSec) / t.totalSec) * 100)) : 0;
      return '<div class="bg-slate-900 text-white rounded-2xl p-3.5 border border-indigo-500/40 shadow-md flex flex-wrap items-center justify-between gap-3">' +
        '<div class="flex-1 min-w-[200px]"><div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full ' + (t.running ? 'bg-emerald-400 pulse-dot' : 'bg-amber-400') + '"></span><span class="text-[11px] uppercase font-bold text-indigo-300">Focus Clock</span><span class="text-xs font-bold truncate">' + esc(t.label) + '</span></div>' +
        '<div class="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden"><div id="live-timer-bar" class="bg-indigo-400 h-full" style="width:' + pct + '%"></div></div></div>' +
        '<div class="flex items-center gap-2"><span id="live-timer-readout" class="font-mono text-xl font-extrabold px-2">' + fmtSec(t.remainingSec) + '</span>' +
        '<button type="button" data-act="timer-toggle" class="bp">' + (t.running ? 'Pause' : 'Resume') + '</button><button type="button" data-act="timer-add5" class="bd">+5m</button><button type="button" data-act="timer-stop" class="br">Stop</button></div></div>';
    }

    /* ---------------- TAB 1: DAILY COMMAND ---------------- */
    /* __V221_CMD_VIEW__ */
    TELC.views.command = function () {
      var st = TELC.state, d = curDay(), cfg = dayCfg(d), sch = buildSchedule(d), meta = sch.meta;
      var doneM = st.dayBlocksDone[d.id] || {}, hab = st.dayHabits[d.id] || {}, pMap = TELC.PRESETS_V221 || PRESETS;
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
      var bCols = { indigo:'bg-indigo-100 text-indigo-800', violet:'bg-violet-100 text-violet-800', cyan:'bg-cyan-100 text-cyan-800', emerald:'bg-emerald-100 text-emerald-800', amber:'bg-amber-100 text-amber-900', rose:'bg-rose-100 text-rose-800', teal:'bg-teal-100 text-teal-900', sky:'bg-sky-100 text-sky-900' };
      var activeList = sch.activeBlocks || [], compList = sch.completedBlocks || [], skipList = sch.skippedBlocks || [], defList = sch.deferredBlocks || [];

      var lateBanner = !meta.lateStartPromptNeeded ? '' :
        '<div class="cd !p-3 !border-amber-300 bg-amber-50/70 flex flex-wrap items-center justify-between gap-2 text-xs">' +
          '<div><span class="tg bg-amber-200 text-amber-950 mr-1.5">🌅 LATE START DETECTED</span><strong>Morning Faith &amp; Breakfast stay protected.</strong> Shift today&rsquo;s flow to now or activate Disrupted Baby-Night Mode?</div>' +
          '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="v221-late-shift" class="bp !py-1 !px-2.5">⏩ Shift Morning to Now</button><button type="button" data-act="v221-late-disrupted" class="ba !py-1 !px-2.5">🌙 Disrupted Baby-Night Mode</button><button type="button" data-act="v221-late-dismiss" class="bg !py-1 !px-2">&times;</button></div></div>';

      var driftBadge = !meta.firstPending ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ All Active Blocks Complete</span>'
        : meta.isToday ? (meta.driftMin > 10 ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">⏳ ' + meta.driftMin + 'm Behind &bull; Next: ' + esc(meta.firstPending.startHm) + '</span>'
          : meta.driftMin < -15 ? '<span class="tg bg-indigo-100 text-indigo-800 border border-indigo-200">⚡ ' + Math.abs(meta.driftMin) + 'm Ahead &bull; Next: ' + esc(meta.firstPending.startHm) + '</span>'
          : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ On Track &bull; Next: ' + esc(meta.firstPending.startHm) + '</span>')
        : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200">🗓️ Starts ' + esc(meta.firstPending.startHm) + '</span>';
      var spillBadge = meta.spillMin > 0
        ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">⚠️ +' + meta.spillMin + 'm past ' + esc(meta.bedHm) + ' (Ends ' + esc(meta.endOfDayLabel) + ')</span>'
        : '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">🍽️ Study Cutoff ' + esc(meta.studyCutoffHm) + ' &bull; 🌙 Ends ' + esc(meta.endOfDayLabel) + '</span>';

      var rhythmPills = '<div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-[11px]">' +
        (d.isHoliday ? '<button type="button" data-act="v221-tog-holiday-study" class="px-2.5 py-1 rounded-xl border font-extrabold ' + (meta.holidayOverridden ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-emerald-50 border-emerald-300 text-emerald-900') + '">' + (meta.holidayOverridden ? '📚 Holiday Override: Regular Study ON (Tap for Family Mode)' : '🎄 Holiday Family Mode (1-Click Regular Study)') + '</button>' : '') +
        (meta.isSunday && !d.isExamDay ? '<div class="inline-flex items-center rounded-xl border border-amber-300 bg-amber-50/70 p-0.5 gap-0.5"><span class="px-2 font-extrabold text-amber-950">⛪ Church:</span>' +
          [['early','07:30–11:00'],['late','10:30–13:00'],['none','Off']].map(function (s) { return '<button type="button" data-act="v221-church-slot" data-slot="' + s[0] + '" class="px-2 py-0.5 rounded-lg font-extrabold ' + (meta.churchSlot === s[0] ? 'bg-amber-600 text-white' : 'text-amber-900 hover:bg-amber-100') + '">' + s[1] + '</button>'; }).join('') + '</div>' : '') +
        '<div class="inline-flex items-center rounded-xl border border-teal-200 bg-teal-50/60 p-0.5 gap-0.5">' +
          '<button type="button" data-act="v221-tog-postlunch" class="px-2 py-0.5 rounded-lg font-extrabold ' + (meta.postLunchOn ? 'bg-teal-600 text-white' : 'text-teal-900') + '">👦👶 Post-Lunch Boys: ' + (meta.postLunchOn ? 'ON' : 'OFF') + '</button>' +
          [20,30,45].map(function (m) { return '<button type="button" data-act="v221-postlunch-dur" data-dur="' + m + '" class="px-1.5 py-0.5 rounded-lg font-bold ' + (meta.postLunchOn && meta.postLunchMin === m ? 'bg-teal-100 text-teal-950 border border-teal-300' : 'text-slate-600 hover:bg-white') + '">' + m + 'm</button>'; }).join('') + '</div>' +
        '<div class="inline-flex items-center rounded-xl border border-cyan-200 bg-cyan-50/60 p-0.5 gap-0.5">' +
          '<button type="button" data-act="v221-tog-kindle" class="px-2 py-0.5 rounded-lg font-extrabold ' + (meta.kindleEveOn ? 'bg-cyan-700 text-white' : 'text-cyan-950') + '">📖 Eve Kindle: ' + (meta.kindleEveOn ? 'ON' : 'OFF') + '</button>' +
          [15,20,30].map(function (m) { return '<button type="button" data-act="v221-kindle-dur" data-dur="' + m + '" class="px-1.5 py-0.5 rounded-lg font-bold ' + (meta.kindleEveOn && meta.kindleEveMin === m ? 'bg-cyan-100 text-cyan-950 border border-cyan-300' : 'text-slate-600 hover:bg-white') + '">' + m + 'm</button>'; }).join('') + '</div>' +
        '<button type="button" data-act="v20-toggle-ex-lock" class="' + (st.exProtected ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px] ml-auto">' + (st.exProtected ? ('⚓ Exercise Soft Anchor (' + esc(cfg.exerciseTime||'15:30') + ')') : '🔓 Exercise Floating') + '</button></div>';

      var renderCard = function (b, idx, isDoneList) {
        var dn = !!b.isDone, editOpen = !!openSchedEditors[b.id];
        var durNote = (b.dur !== b.baseDur) ? ' (base ' + b.baseDur + 'm)' : '';
        var cls = dn ? 'opacity-70 bg-emerald-50/30 !border-emerald-200' : b.isNow ? '!border-indigo-600 ring-2 ring-indigo-500/25' : (b.hardPin ? 'is-pinned !border-amber-300' : '');
        var scaleChoices = b.scalable ? [15,20,30,45,60] : b.isKindleEve ? [15,20,25,30] : b.isFinalCard ? [10,15] : null;
        var scaleRow = (!dn && scaleChoices) ? '<div class="flex flex-wrap items-center gap-1">' +
          '<span class="text-[10px] font-extrabold uppercase text-slate-400">Scale:</span>' +
          scaleChoices.map(function (m) { return '<button type="button" data-act="v221-scale-dur" data-bid="' + b.id + '" data-dur="' + m + '" class="px-1.5 py-0.5 rounded-md border text-[10px] font-extrabold ' + (b.dur === m ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-indigo-50') + '">' + m + 'm</button>'; }).join('') + '</div>' : '';
        var editDrawer = !editOpen ? '' :
          '<div data-no-drag="1" class="sched-edit-drawer sc !p-2.5 !border-indigo-200/80 !bg-indigo-50/35 flex flex-col lg:flex-row lg:items-center justify-between gap-2 text-xs">' +
            '<div class="grid grid-cols-2 sm:flex sm:items-center gap-2">' +
              '<label class="flex items-center gap-1 font-bold text-slate-700"><span class="text-[10px] uppercase text-slate-500">Start</span><input type="time" value="' + b.startHm + '" data-orig="' + b.startHm + '" data-sched-start="' + b.id + '" class="in !w-auto font-mono !py-1 !px-2" /></label>' +
              '<label class="flex items-center gap-1 font-bold text-slate-700"><span class="text-[10px] uppercase text-slate-500">End</span><input type="time" value="' + b.endHm + '" data-orig="' + b.endHm + '" data-sched-end="' + b.id + '" class="in !w-auto font-mono !py-1 !px-2" /></label>' +
              '<button type="button" data-act="sched-apply-time" data-bid="' + b.id + '" class="bp !py-1 !px-2.5 !text-[11px] col-span-2 sm:col-span-1">✓ Apply</button></div>' +
            '<div class="flex flex-wrap items-center gap-1">' + [-15,-5,5,15].map(function (dl) { return '<button type="button" data-act="sched-nudge" data-bid="' + b.id + '" data-d="' + dl + '" class="bg !py-1 !px-2 !text-[11px] font-mono">' + (dl>0?'+':'') + dl + 'm</button>'; }).join('') + '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-act="sched-start-now" data-bid="' + b.id + '" class="bp !py-1 !px-2.5 !text-[11px]">▶ Start Now</button>' +
              (b.hasOverride ? '<button type="button" data-act="sched-reset-card" data-bid="' + b.id + '" class="bg !py-1 !px-2 !text-[11px]">↺ Reset Card</button>' : '') + '</div></div>';

        /* __V227_MP4_CMD_UI__ */
        return '<div draggable="' + (!dn && b.cardType !== 'HARD_ANCHOR' ? 'true' : 'false') + '" data-done="' + (dn?'1':'0') + '" data-bidx="' + idx + '" data-bid="' + esc(b.id) + '" class="sched-card cd !p-3 space-y-2 ' + cls + '">' +
          '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">' +
            '<div class="flex items-start gap-2.5 min-w-0">' +
              '<button type="button" data-act="toggle-block" data-bid="' + esc(b.id) + '" class="mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ' + (dn ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 text-transparent') + '">&check;</button>' +
              '<div class="min-w-0"><div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="sched-time-btn font-mono text-xs font-extrabold ' + (editOpen ? 'active' : '') + '"><span>' + b.startHm + '–' + b.endLabel + '</span><span class="text-[10px] opacity-70 ml-1">✎</span></button>' +
                '<span class="tg ' + (bCols[b.col]||'bg-slate-100') + '">' + esc(b.cat) + ' • ' + b.dur + 'm' + esc(durNote) + '</span>' +
                (b.isNow ? '<span class="tg bg-indigo-600 text-white">NOW</span>' : '') +
                (b.isProtectedSanctuary && !dn ? '<span class="tg bg-teal-100 text-teal-950 border border-teal-300">🛡️ Protected Wall</span>' : (b.cardType === 'HARD_ANCHOR' && !b.isFinalCard && !dn ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">' + (b.userPinned ? '📌 Pinned Hard Anchor' : '🔒 Hard Anchor') + '</span>' : '')) +
                (b.eveningOverride && !dn ? '<span class="tg bg-amber-200 text-amber-950">⚠️ Evening Override</span>' : '') +
                (b.manualAnchor && !dn ? '<span class="tg bg-indigo-100 text-indigo-900 border border-indigo-300">✍️ Manual Time</span>' : '') +
                (b.cardType === 'SOFT_ANCHOR' && !b.manualAnchor && !dn ? '<span class="tg bg-emerald-50 text-emerald-900 border border-emerald-200">⚓ Soft Anchor' + (b.pulledEarlyMin ? ' (-' + b.pulledEarlyMin + 'm)' : '') + '</span>' : '') +
                (b.cardType === 'BUFFER_BREAK' && !dn ? '<span class="tg bg-sky-100 text-sky-900 border border-sky-200">' + (b.compressed ? '☕ Shrunk (' + b.dur + 'm)' : '☕ Buffer (min 5m)') + '</span>' : '') +
                (b.splitPart ? '<span class="tg bg-violet-100 text-violet-900 border border-violet-300">✂️ Part ' + esc(b.splitPart) + '</span>' : '') +
                (b.isRecurring ? '<span class="tg bg-slate-100 text-slate-800 border border-slate-300">🔁 ' + (b.repeat === 'daily' ? 'Daily' : 'Weekly') + '</span>' : '') +
                (b.isFinalCard ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">🙏 Final Day Anchor</span>' : '') +
                (dn ? '<span class="tg bg-emerald-100 text-emerald-800">✓ Completed</span>' : '') +
              '</div><div class="text-sm font-bold mt-0.5 ' + (dn ? 'line-through text-slate-400' : '') + '">' + esc(b.title) + '</div><div class="text-xs text-slate-500">' + esc(b.detail) + '</div></div></div>' +
            '<div class="flex flex-wrap items-center justify-end gap-1 self-end sm:self-center sm:max-w-[60%]">' +
              (b.isUserCard && (b.kind === 'appt' || b.kind === 'task') && !dn ? '<button type="button" data-act="v227-edit-card" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !border-indigo-300 !text-indigo-900">✏️ Edit</button>' : '') +
              (!b.isProtectedSanctuary ? '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] ' + (editOpen ? '!bg-indigo-600 !text-white' : '') + '">🕒 Time</button>' : '') +
              /* __V221_MULTI_LINKS__ */ ((b.links && b.links.length) ? b.links : (b.jTab && b.jTab !== 'command' ? [{ tab:b.jTab, sub:b.jSub||'', lbl:b.jLbl, uid:b.targetUnitId||'' }] : [])).map(function (lk) { return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700 !border-indigo-200 hover:!bg-indigo-50">' + esc(lk.lbl) + '</button>'; }).join('') +
              (!isDoneList && b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="move-block" data-idx="' + idx + '" data-dir="-1" class="bg !px-2 !py-1" title="Shuffle earlier">&uarr;</button><button type="button" data-act="move-block" data-idx="' + idx + '" data-dir="1" class="bg !px-2 !py-1" title="Shuffle later">&darr;</button>' : '') +
              '<button type="button" data-act="start-timer" data-dur="' + b.dur + '" data-lbl="' + esc(b.title) + '" class="bd !py-1.5 !px-2.5">▶ ' + b.dur + 'm</button>' +
              (b.isRecurring && !dn ? '<button type="button" data-act="v227-skip-occ" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-amber-900" title="Skip today only">⏭️ Today</button>' : '') +
              (b.isBonus ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-rose-700" title="' + (b.isRecurring ? 'Delete entire recurring series' : 'Delete card') + '">🗑️</button>' : '') +
            '</div></div>' +
          (!dn && !b.isProtectedSanctuary && !b.isFinalCard ? '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-100">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              (!(b.isUserCard && b.kind === 'appt') ? '<button type="button" data-act="sched-pin" data-bid="' + esc(b.id) + '" class="' + (b.userPinned ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[10px] font-extrabold">' + (b.userPinned ? '📌 Pinned (Tap to Unpin)' : '📌 Pin as Hard Anchor') + '</button>' : '') +
              '<button type="button" data-act="sched-shift-now" data-bid="' + esc(b.id) + '" class="bg !py-0.5 !px-2 !text-[10px] font-extrabold">📍 Move to Now</button>' +
              scaleRow + '</div>' +
            '<button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">' + (b.isRecurring ? '⏭️ Skip Today' : '⏭️ Skip') + '</button></div>' : '') +
          editDrawer + '</div>';
      };

      var deferredTray = !defList.length ? '' :
        '<div id="v221-deferred-tray" class="cd !p-3 !border-amber-400 bg-amber-50/75 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs"><div><span class="tg bg-amber-300 text-amber-950 mr-1.5">📦 OVERRUN (' + defList.length + ')</span><strong>Auto-rescues back into your schedule</strong> whenever an earlier card finishes early, shortens, or is deleted before ' + esc(meta.studyCutoffHm) + '.</div></div>' +
          '<div class="space-y-1.5">' + defList.map(function (b) {
            return '<div class="sc !bg-white flex flex-wrap items-center justify-between gap-2 text-xs"><div><strong>' + esc(b.title) + '</strong> <span class="text-slate-500">(' + b.dur + 'm • Priority ' + (b.priority||4) + ')</span>' + (b.overrunReason ? '<div class="text-[11px] text-amber-900">' + esc(b.overrunReason) + '</div>' : '') + '</div>' +
              '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="v221-defer-restore" data-bid="' + esc(b.id) + '" class="ba !py-1 !px-2.5 !text-[11px]">⚡ Compress &amp; Fit</button>' +
              '<button type="button" data-act="v221-defer-tomorrow" data-bid="' + esc(b.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">📅 Roll to Next Day</button>' +
              (b.isUserCard ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">🗑️</button>' : '<button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">Skip</button>') + '</div></div>';
          }).join('') + '</div></div>';

      var activeHtml = '', eveHeaderShown = false;
      activeList.forEach(function (b, idx) {
        if (b.zone === 'eve' && !eveHeaderShown) {
          eveHeaderShown = true;
          activeHtml += deferredTray + '<div class="px-3 py-1.5 rounded-xl bg-teal-950 text-teal-100 text-[11px] font-extrabold flex flex-wrap items-center justify-between gap-2"><span>🏡 EVENING FAMILY &amp; FAITH SANCTUARY (Active German Study Stopped)</span><span class="text-teal-300">20:00 Family Devo &bull; Optional Kindle &bull; Final Evening Prayer</span></div>';
        }
        activeHtml += renderCard(b, idx, false);
      });
      if (!eveHeaderShown) activeHtml += deferredTray;

      var skippedHtml = skipList.map(function (b) {
        return '<div class="sched-card is-skipped cd !py-2 !px-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2 min-w-0"><span class="tg bg-slate-200 text-slate-600">' + (b.kindleAutoTrimmed ? '🌙 Auto-Trimmed for Sleep' : '⏭️ Skipped Today') + '</span><span class="text-xs font-bold text-slate-500 line-through truncate">' + esc(b.title) + '</span></div><button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700">↺ Restore (' + b.baseDur + 'm)</button></div>';
      }).join('');

      var compDrawer = '<section id="v21-completed-bar" class="cd !p-3 !border-emerald-300 bg-emerald-50/35 space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="tg bg-emerald-600 text-white">✅ Completed Tasks</span><span class="text-xs font-extrabold text-slate-900">' + (compList.length ? (compList.length + ' finished today') : 'No completed tasks yet today') + '</span></div>' +
        (compList.length ? '<button type="button" data-act="v21-tog-completed" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' + (st.v21CompletedExpanded !== false ? '▲ Hide' : '▼ Show (' + compList.length + ')') + '</button>' : '') + '</div>' +
        (compList.length && st.v21CompletedExpanded !== false ? '<div id="v21-completed-list" class="space-y-1.5">' + compList.map(function (b, i) { return renderCard(b, i, true); }).join('') + '</div>' : '') + '</section>';

      return renderTimerBanner() + lateBanner +
        '<div class="cd !border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"><div class="text-xs"><span class="tg bg-indigo-100 text-indigo-800 mr-1.5">DAILY DRILLS</span><strong>AI Teacher, Grammar, Verbs, Sentences &amp; ' + (st.vocabTargetCount||50) + '-Word Vocab</strong> <span class="text-slate-500">(' + vMast + '/200 words &bull; ' + actCorrs + ' active repairs)</span></div><div class="flex flex-wrap gap-1.5">' +
          [['teachermode','👩‍🏫 Teacher','bp'],['mockexams','🏛️ Mock Exam','ba'],['grammar','⚡ Grammar','bp'],['verbs','🔥 Verbs','br'],['sentbuilder','🧱 Sentences','bd'],['vocab','🎨 Vocab','bg']].map(function (b) { return '<button type="button" data-act="jump-study" data-sub="' + b[0] + '" class="' + b[2] + ' !py-1.5 !px-3">' + b[1] + '</button>'; }).join('') + '</div></div>' +
        (actCorrs ? '<div class="bg-violet-950 text-white rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs"><span><strong class="text-amber-300">🔧 25% Repair Radar:</strong> ' + actCorrs + ' active correction(s) ready for Re-Drill.</span><button type="button" data-act="open-corrections" class="ba !py-1 !px-3">🔄 Re-Drill Now &rarr;</button></div>' : '') +
        '<section class="grid grid-cols-1 lg:grid-cols-3 gap-3.5"><div class="lg:col-span-2 cd flex flex-col justify-between gap-3"><div><div class="flex flex-wrap gap-1.5"><span class="tg bg-indigo-100 text-indigo-800">' + esc(d.label + ' • ' + d.shortDate) + '</span>' +
          (d.isHoliday ? '<span class="tg bg-emerald-100 text-emerald-800">🎄 ' + esc(d.holidayName) + '</span>' : '') + (meta.isSunday ? '<span class="tg bg-amber-100 text-amber-900">⛪ Lord&rsquo;s Day</span>' : '') + (d.isMock ? '<span class="tg bg-rose-100 text-rose-800">🎯 ' + esc(d.mockLabel) + '</span>' : '') +
          '</div><h2 class="text-lg font-extrabold mt-1">' + esc(d.note) + '</h2><p class="text-xs text-slate-500">Integrated Pre-Dinner Budget: ' + sch.split.out + 'm Output &bull; ' + sch.split.rep + 'm AI Teacher/Repair &bull; ' + sch.split.inp + 'm Vocab (' + sch.split.total + 'm active)</p></div>' +
          '<div class="flex flex-wrap gap-1.5">' + [['faith','✝️ ' + (st.bibleTranslation||'ESV') + ' Devotional'],['study','🎓 German Sprint'],['fitness','💪 Exercise'],['family','👨‍👩‍👦‍👦 Wife & Boys'],['sleep','🙏 Eve Prayer & Sleep ('+(cfg.bedTime||'22:15')+')']].map(function (p) { var on = !!hab[p[0]]; return '<button type="button" data-act="toggle-habit" data-hk="' + p[0] + '" class="px-3 py-1.5 rounded-xl border text-xs font-bold ' + (on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">' + (on ? '✓ ' : '○ ') + esc(p[1]) + '</button>'; }).join('') + '</div></div>' +
          '<div class="cd bg-gradient-to-br from-amber-50 via-white to-indigo-50 !border-amber-200 flex flex-col justify-between"><div><div class="text-[11px] font-extrabold uppercase text-amber-800">Today&rsquo;s ' + esc(st.bibleTranslation||'ESV') + ' &amp; Family Faith</div><div class="text-sm font-extrabold mt-0.5">' + esc(d.scripture) + ' (ESV)</div><p class="text-xs text-slate-700 mt-1">' + esc(d.devoTheme) + '</p></div><div class="pt-2 mt-2 border-t border-amber-200/60 flex justify-between text-xs"><span class="font-bold text-slate-600">Done: ' + compList.length + '/' + meta.activeCount + '</span><button type="button" data-act="nav" data-tab="faith" class="font-extrabold text-amber-900 hover:underline">Morning + 20:00 + Eve Faith &rarr;</button></div></div></section>' +
        '<section class="cd space-y-2.5"><div class="flex flex-wrap items-center justify-between gap-2"><div class="text-xs"><strong class="text-sm text-slate-900">Adaptive Day Architecture</strong> <span class="text-slate-500">• Single-pass non-overlapping solver (zero auto-pins)</span></div><div class="flex gap-1.5"><button type="button" data-act="toggle-finetune" class="bg">' + (showFineTune ? 'Hide Sliders' : '⚙️ Fine-Tune') + '</button><button type="button" data-act="reset-order" class="bg">↺ Full Clean Slate</button></div></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">' + ['standard','holiday','sunday','disrupted','allin'].map(function (k) { var p = pMap[k]; if (!p) return ''; var on = cfg.id === p.id; return '<button type="button" data-act="apply-preset" data-preset="' + k + '" class="text-left p-2.5 rounded-xl border ' + (on ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : 'border-slate-200 bg-white') + '"><div class="text-xs font-extrabold flex justify-between"><span>' + esc(p.name) + '</span>' + (on ? '<span class="tg bg-indigo-600 text-white">Active</span>' : '') + '</div><div class="text-[11px] text-slate-500 mt-0.5 line-clamp-2">' + esc(p.desc) + '</div></button>'; }).join('') + '</div>' +
          rhythmPills +
          (!showFineTune ? '' : '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100 text-xs">' +
            '<div class="sc"><div class="font-bold flex justify-between"><span>Pre-Dinner Study</span><span class="text-indigo-700">' + cfg.studyMin + 'm</span></div><input type="range" min="45" max="390" step="15" value="' + cfg.studyMin + '" data-cfg="studyMin" class="w-full mt-1" /></div>' +
            '<div class="sc"><div class="font-bold flex justify-between"><span>Family</span><span class="text-teal-700">' + cfg.familyMin + 'm</span></div><input type="range" min="60" max="360" step="15" value="' + cfg.familyMin + '" data-cfg="familyMin" class="w-full mt-1" /></div>' +
            '<div class="sc"><div class="font-bold">Ex / Nap (min)</div><div class="flex gap-1.5 mt-1"><input type="number" value="' + cfg.exerciseMin + '" data-cfg="exerciseMin" class="in" /><input type="number" value="' + cfg.napMin + '" data-cfg="napMin" class="in" /></div></div>' +
            '<div class="sc"><div class="font-bold flex justify-between"><span>Wake/Bed</span><label class="text-[11px]"><input type="checkbox" data-cfg-bool="anchorMeals" ' + (cfg.anchorMeals ? 'checked' : '') + '/> Soft Anchors</label></div><div class="flex gap-1 mt-1"><input type="time" value="' + esc(cfg.wakeTime) + '" data-cfg="wakeTime" class="in !px-1.5" /><input type="time" value="' + esc(cfg.bedTime) + '" data-cfg="bedTime" class="in !px-1.5" /></div></div></div>') +
        '</section>' +
        '<section class="cd !p-3 space-y-2 ' + (meta.spillMin > 0 ? '!border-rose-300 bg-rose-50/30' : '!border-slate-200') + '"><div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5"><div class="space-y-1"><div class="flex flex-wrap items-center gap-1.5"><span class="text-xs font-extrabold text-slate-900">⏱️ Zero-Pin Flow &amp; Pre-Dinner Catch Back</span><span id="sched-live-clock" class="font-mono text-[11px] font-bold text-slate-500">(' + m2hm(getNowMin()) + ')</span>' + driftBadge + spillBadge + '</div><p class="text-[11px] text-slate-500">Shifting &amp; Catch Back move your flow cursor <strong>without pinning cards</strong>. Meals hold Soft Anchors (⚓); active study stops by Dinner.</p></div>' +
          '<div class="flex flex-wrap items-center gap-1.5 shrink-0"><button type="button" data-act="sched-resume-now" class="bg !border-indigo-300 !text-indigo-800 !font-extrabold">⏩ Resume Now</button><button type="button" data-act="sched-catch-back" class="ba">⚡ Catch Back (Fit ' + esc(meta.studyCutoffHm) + ')</button><label class="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-white border border-slate-200 rounded-xl px-2 py-1"><span>Gap</span><select data-sched-gap="1" class="bg-transparent font-extrabold text-slate-900">' + [0,5,10,15].map(function (g) { return '<option value="' + g + '" ' + (meta.gapMin === g ? 'selected' : '') + '>' + g + 'm</option>'; }).join('') + '</select></label>' +
          (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg !text-rose-700 !border-rose-200">↺ Reset Times</button>' : '') + '</div></div>' +
          '<div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70"><span class="text-[10px] font-extrabold uppercase text-slate-500 mr-1">+ Schedule Actions:</span><button type="button" data-act="v227-qa-open" data-mode="appt" class="br !py-1 !px-2.5 !text-[11px]">📅 + Add Appointment</button><button type="button" data-act="v227-qa-open" data-mode="task" class="bp !py-1 !px-2.5 !text-[11px]">✅ + Add Task</button><button type="button" data-act="v20-add-break" data-dur="10" class="bg !py-1 !px-2.5 !text-[11px]">☕ +10m Break</button><button type="button" data-act="v20-add-break" data-dur="15" class="bg !py-1 !px-2.5 !text-[11px]">🌿 +15m Break</button><span class="text-slate-300 mx-0.5">|</span><button type="button" data-act="v20-add-teach" data-dur="30" class="bg !py-1 !px-2 !text-[11px] !text-indigo-800">👩‍🏫 +30m Teacher</button><button type="button" data-act="v20-add-drill" data-dur="30" class="bg !py-1 !px-2 !text-[11px] !text-amber-900">🎯 +30m Drills</button><button type="button" data-act="v20-add-vocab" data-dur="20" class="bg !py-1 !px-2 !text-[11px]">🎨 +20m Vocab</button></div>' + (TELC.DaySolver && TELC.DaySolver.renderQuickAddDrawer ? TELC.DaySolver.renderQuickAddDrawer() : '') + '</section>' +
        compDrawer +
        '<section class="space-y-2">' + activeHtml + skippedHtml + '</section>';
    };

    /* ---------------- TAB 2: FAITH (ESV Study, Journal & Q&A) ---------------- */
    /* __V221_FAITH_HUB__ */
    /* __V224_FAITH_VIEW_DEDUPE__ */
    var _hiQaNorm = '';
    function normFaithQ(q) {
      return String(q || '').toLowerCase()
        .replace(/^which\s+(?:esv|niv|csb|nkjv|nrsvue|nasb)\s+cross-references/, 'which cross-references')
        .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function getCleanFaithQA(dayId) {
      var raw = (TELC.state.faithQA && TELC.state.faithQA[dayId]) || [], seen = {}, out = [];
      raw.forEach(function (it) {
        if (!it || !it.q) return;
        var k = normFaithQ(it.q); if (!k) return;
        if (!seen[k]) { seen[k] = it; out.push(it); }
        else if (!seen[k].ai && it.ai) { Object.assign(seen[k], it); }
      });
      if (out.length !== raw.length && TELC.state.faithQA) TELC.state.faithQA[dayId] = out;
      return out;
    }
    TELC.scrollToFaithSection = function (secId) {
      var targetId = secId || 'faith-sec-morning';
      if (targetId === 'top' || targetId === 'faith-sec-morning') {
        var mEl = document.getElementById('faith-sec-morning');
        if (!secId || targetId === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        if (mEl) {
          var hdr0 = document.querySelector('header.sticky'), off0 = (hdr0 ? hdr0.offsetHeight : 96) + 12;
          window.scrollTo({ top: Math.max(0, mEl.getBoundingClientRect().top + window.pageYOffset - off0), behavior: 'smooth' });
          return;
        }
      }
      var el = document.getElementById(targetId);
      if (!el) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var hdr = document.querySelector('header.sticky'), off = (hdr ? hdr.offsetHeight : 96) + 12;
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - off), behavior: 'smooth' });
      el.classList.add('ring-2', 'ring-amber-400');
      setTimeout(function () { el.classList.remove('ring-2', 'ring-amber-400'); }, 1800);
    };

    TELC.views.faith = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d);
      var BR = TELC.BibleReader, tr = (BR && BR.getTr) ? BR.getTr() : (st.bibleTranslation || 'ESV');
      var chips = [
        'What is the historical & literary context of today\'s passage?',
        'Which ' + tr + ' cross-references deepen today\'s theme?',
        'How can I live this out today with my wife & three boys (12y, 8y, 5m)?',
        'How does today\'s passage guard my mind against exam pressure?'
      ];
      var bDone = (st.dayBlocksDone && st.dayBlocksDone[d.id]) || {};
      var doneMorn = Boolean((st.dayHabits[d.id] && st.dayHabits[d.id].faith) || bDone.faith);
      var doneFam = Boolean(bDone.faith_fam_devo), doneEve = Boolean(bDone.faith_eve_devo || (st.dayHabits[d.id] && st.dayHabits[d.id].sleep));
      var jrn = st.faithJournal[d.id] || { obs: '', app: '', prayer: (st.dayNotes[d.id] && st.dayNotes[d.id].prayer) || '' };
      var famD = (st.faithFamilyDevo && st.faithFamilyDevo[d.id]) || { notes: '', prayer: '', aiPrompt: '' };
      var eveD = (st.faithEveningDevo && st.faithEveningDevo[d.id]) || { gratitude: '', surrender: '', prayer: '' };
      var qa = getCleanFaithQA(d.id), isDeep = Boolean(TELC.aiCfg && TELC.aiCfg.faithAiDepth === 'deep');
      var streak = Object.keys(st.dayHabits || {}).filter(function (k) { return st.dayHabits[k] && st.dayHabits[k].faith; }).length;
      var famMin = Number(cfg.famDevoMin) || 20, eveMin = Number(cfg.eveDevoMin) || 15;
      var defFamPrompt = 'Read 2–4 key verses from ' + d.scripture + ' (' + tr + ') aloud. Ask your 12yo & 8yo: "What stands out about God\'s character here, and how can our family practice \'' + d.devoTheme + '\' tomorrow?" Then pray briefly by name over your wife and all three boys (12y, 8y, 5m).';
      var togglePill = '<div class="inline-flex items-center rounded-xl border border-amber-300 bg-amber-50/80 p-0.5 text-[11px]">' +
        '<button type="button" data-act="faith-ai-depth" data-v="fast" class="px-2 py-0.5 rounded-lg font-extrabold ' + (!isDeep ? 'bg-amber-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Instant ~1–2s Flash model">⚡ Fast</button>' +
        '<button type="button" data-act="faith-ai-depth" data-v="deep" class="px-2 py-0.5 rounded-lg font-extrabold ' + (isDeep ? 'bg-indigo-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Deeper exegesis &amp; cross-reference synthesis">📖 Deep</button></div>';

      var jumpBar = '<div class="cd !p-2.5 !border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1.5 m-rail">' +
          '<span class="text-[10px] font-extrabold uppercase text-amber-900 px-1">Jump:</span>' +
          [['faith-sec-morning','☀️ 1. Morning'],['faith-sec-family','👨‍👩‍👦‍👦 2. 20:00 Family'],['faith-sec-evening','🌙 3. Evening'],['faith-sec-wall','🙏 Prayer Wall']].map(function (j) {
            return '<button type="button" data-act="faith-jump-sec" data-fsec="' + j[0] + '" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' + j[1] + '</button>';
          }).join('') +
        '</div>' + (BR ? BR.renderTranslationBar(d) : '') + '</div>';

      return renderTimerBanner() + jumpBar +
        '<section id="faith-sec-morning" class="faith-sec-anchor cd bg-gradient-to-br from-amber-50/90 via-white to-indigo-50/40 !border-amber-200 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap gap-1.5"><span class="tg bg-amber-200 text-amber-950 !text-xs">✝️ 1. Morning ' + esc(tr) + ' Bible Devotional • ' + esc(d.label + ' (' + d.shortDate + ')') + '</span><span class="tg bg-white border border-amber-200 text-slate-700">Completed: ' + streak + ' Days</span></div>' +
          '<div class="flex gap-2"><button type="button" data-act="start-timer" data-dur="' + (cfg.bibleMin||30) + '" data-lbl="Bible Devotional (' + esc(d.scripture) + ')" class="bd">▶ ' + (cfg.bibleMin||30) + 'm Timer</button><button type="button" data-act="toggle-habit" data-hk="faith" class="' + (doneMorn ? 'bp !bg-emerald-600' : 'bg') + '">' + (doneMorn ? '✓ Morning Faith Complete' : 'Mark Morning Complete') + '</button></div></div>' +
          '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3"><div class="lg:col-span-2 space-y-2"><h2 class="text-lg font-extrabold">' + esc(d.scripture) + ' (' + esc(tr) + ') — ' + esc(d.devoTheme) + '</h2>' +
            (BR ? BR.renderMorningReader(d) : '') +
            '<div class="sc !bg-white"><div class="text-[10px] font-extrabold uppercase text-slate-500">Passage Core Truth</div><p class="text-xs sm:text-sm font-medium mt-0.5">' + esc(d.esvSum) + '</p></div>' +
            '<div class="p-3 rounded-xl bg-indigo-950 text-white text-xs leading-relaxed"><div class="text-[10px] font-extrabold uppercase text-amber-300 mb-0.5">Husband &amp; Fatherhood Meditation</div>' + esc(d.esvMed) + '</div></div>' +
            '<div class="sc !bg-white flex flex-col justify-between gap-2"><div><div class="text-[10px] font-extrabold uppercase text-slate-500">Historical Setting</div><p class="text-xs text-slate-700 mt-1">' + esc(d.esvCtx) + '</p></div>' +
            (BR ? BR.renderCrossRefs(d) : '') + '</div></div></section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-2.5"><h3 class="text-sm font-extrabold">✍️ Guided Morning Reflection Journal (' + esc(tr) + ')</h3>' +
          [['obs','1. Observation & God\'s Character'],['app','2. Marriage & Fatherhood Application (Wife + 12y, 8y, 5m)'],['prayer','3. Written Prayer & Sabbatical Surrender']].map(function (f) {
            return '<div><label class="block text-xs font-bold text-slate-700 mb-1">' + f[1] + '</label><textarea rows="2" data-fjrn="' + f[0] + '" class="ta">' + esc(jrn[f[0]] || '') + '</textarea></div>';
          }).join('') + '</div>' +
          /* __V223_FAITH_TOGGLE__ */ '<div class="cd space-y-2.5"><div class="flex flex-wrap justify-between items-center gap-1.5"><h3 class="text-sm font-extrabold">💬 Interactive ' + esc(tr) + ' Bible Study Q&amp;A</h3><div class="flex items-center gap-1.5">' + togglePill + (qa.length ? '<button type="button" data-act="faith-clr-qa" class="bg !py-1">Clear</button>' : '') + '</div></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">' + chips.map(function (q) {
            var cached = qa.some(function (it) { return normFaithQ(it.q) === normFaithQ(q); });
            return '<button type="button" data-act="faith-ask" data-q="' + esc(q) + '" class="text-left p-2 rounded-xl border ' + (cached ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950' : 'border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-amber-950') + ' text-[11px] font-bold">' + (cached ? '✓ ' : '+ ') + esc(q) + '</button>';
          }).join('') + '</div>' +
          '<div class="flex gap-1.5"><input id="faith-q-in" type="text" value="' + esc(st.faithQuestionDraft || '') + '" placeholder="Ask about ' + esc(d.scripture) + ' (' + esc(tr) + ')..." class="in" /><button type="button" data-act="faith-ask" class="bp shrink-0">' + (TELC.isBusy('faith-qa') ? '⏳...' : '✨ Ask') + '</button></div>' +
          '<div class="space-y-2 max-h-72 overflow-y-auto">' + (qa.length ? qa.map(function (it) {
            var isHi = _hiQaNorm && normFaithQ(it.q) === _hiQaNorm;
            return '<div class="sc space-y-1 ' + (isHi ? 'ring-2 ring-amber-400 !border-amber-400' : '') + '"><div class="flex justify-between items-start gap-2 text-xs font-extrabold"><span>Q: ' + esc(it.q) + '</span><div class="flex items-center gap-1 shrink-0"><span class="tg ' + (it.ai ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-900') + '">' + (it.ai ? ('✨ ' + (it.tr ? esc(it.tr) + ' • ' : '') + (it.depth === 'deep' ? 'Deep' : 'AI') + (it.meta ? ' • ' + esc(it.meta) : '')) : '📘 Guide') + '</span><button type="button" data-act="faith-ask" data-force="1" data-q="' + esc(it.q) + '" class="px-1.5 py-0.5 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 text-[10px]" title="Regenerate answer in place">🔄</button></div></div><div class="text-xs text-slate-700 whitespace-pre-wrap">' + esc(it.a) + '</div></div>';
          }).join('') : '<div class="text-xs text-slate-400 text-center py-4">Tap a prompt chip above or ask any ' + esc(tr) + ' Bible study question.</div>') + '</div></div></section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mt-3.5">' +
          '<div id="faith-sec-family" class="faith-sec-anchor cd !border-teal-300 bg-gradient-to-br from-teal-50/70 via-white to-amber-50/40 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-teal-600 text-white">👨‍👩‍👦‍👦 2. 20:00 FAMILY DEVOTIONAL</span><span class="tg bg-amber-100 text-amber-950">⚓ ' + esc(cfg.famDevoTime||'20:00') + ' • ' + famMin + 'm</span></div>' +
              '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="start-timer" data-dur="' + famMin + '" data-lbl="20:00 Family Devotional & Prayer" class="bd !py-1 !px-2.5">▶ ' + famMin + 'm</button>' +
              '<button type="button" data-act="v221-tog-faith-blk" data-bid="faith_fam_devo" class="' + (doneFam ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneFam ? '✓ 20:00 Complete' : 'Mark Complete') + '</button></div></div>' +
            (BR ? BR.renderCompactDrawer(d, 'fam') : '') +
            '<div class="sc !bg-white space-y-1.5"><div class="flex items-center justify-between gap-2"><span class="text-[10px] font-extrabold uppercase text-teal-800">Wife &amp; Boys (12y, 8y, 5m) Table Guide — ' + esc(d.scripture) + ' (' + esc(tr) + ')</span>' +
              '<button type="button" data-act="v221-faith-fam-ai" class="bg !py-0.5 !px-2 !text-[11px]">' + (TELC.isBusy('faith-fam-ai') ? '⏳...' : '✨ AI Table Question') + '</button></div>' +
              '<p class="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">' + esc(famD.aiPrompt || defFamPrompt) + '</p></div>' +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1">Boys&rsquo; Questions &amp; Family Takeaway</label><textarea rows="2" data-ffam="notes" placeholder="Insights from your wife, 12yo &amp; 8yo tonight..." class="ta">' + esc(famD.notes || '') + '</textarea></div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700">Family Prayer Requests</label><button type="button" data-act="v221-wall-push" data-src="fam" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-800">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-ffam="prayer" placeholder="Prayers lifted together as a family at 20:00..." class="ta">' + esc(famD.prayer || '') + '</textarea></div></div>' +
          '<div id="faith-sec-evening" class="faith-sec-anchor cd !border-indigo-300 bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/40 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-indigo-900 text-white">🙏 3. EVENING BIBLE DEVOTIONAL &amp; PRAYER</span><span class="tg bg-amber-100 text-amber-950">' + eveMin + 'm • Final Day Anchor</span></div>' +
              '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="start-timer" data-dur="' + eveMin + '" data-lbl="Evening Bible Devotional & Prayer" class="bd !py-1 !px-2.5">▶ ' + eveMin + 'm</button>' +
              '<button type="button" data-act="v221-tog-faith-blk" data-bid="faith_eve_devo" class="' + (doneEve ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneEve ? '✓ Evening Complete' : 'Mark Complete') + '</button></div></div>' +
            (BR ? BR.renderCompactDrawer(d, 'eve') : '') +
            '<div class="p-2.5 rounded-xl bg-slate-900 text-slate-100 text-xs leading-relaxed"><strong class="text-amber-300">🌙 Peaceful Close (' + esc(cfg.bedTime||'22:15') + '):</strong> After optional light Kindle German reading, close screens in stillness with ' + esc(d.scripture) + ' (' + esc(tr) + ') — entrusting your marriage, boys, and exam preparation to the Lord before sleep (Psalm 4:8).</div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700">1. Evening Gratitude &amp; Mercies Seen Today</label><button type="button" data-act="v221-wall-push" data-src="eve" class="bg !py-0.5 !px-2 !text-[11px] !text-amber-900">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-feve="gratitude" placeholder="Three quiet mercies from God today..." class="ta">' + esc(eveD.gratitude || '') + '</textarea></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
              '<div><label class="block text-xs font-bold text-slate-700 mb-1">2. Surrender &amp; Rest</label><textarea rows="2" data-feve="surrender" placeholder="Burdens or exam pressure handed over tonight..." class="ta">' + esc(eveD.surrender || '') + '</textarea></div>' +
              '<div><label class="block text-xs font-bold text-slate-700 mb-1">3. Closing Night Prayer</label><textarea rows="2" data-feve="prayer" placeholder="Brief closing prayer before sleep..." class="ta">' + esc(eveD.prayer || '') + '</textarea></div></div></div>' +
        '</section>';
    };

    /* ---------------- TAB 3: UNIFIED GERMAN STUDY HUB ---------------- */
    TELC.studyModules.roadmap = { id: 'roadmap', label: '🗺️ Roadmap & Maps', render: function () {
      var st = TELC.state, sbT = (Number(st.sb70Count)||0) + (Number(st.sb40Count)||0), sbPct = Math.min(100, Math.round((sbT/110)*100));
      var vMaps = []; for (var i = 17; i <= 46; i++) vMaps.push(i); vMaps.push(50);
      var cntBox = function (lbl, ck, mx) { return '<div class="sc"><div class="font-bold text-xs">' + lbl + ': ' + st[ck] + (mx < 99 ? '/'+mx : '') + '</div><div class="flex gap-1 mt-1"><button type="button" data-act="step-cnt" data-ck="' + ck + '" data-mx="' + mx + '" data-d="-1" class="bg !px-2.5">-</button><button type="button" data-act="step-cnt" data-ck="' + ck + '" data-mx="' + mx + '" data-d="1" class="bp flex-1">+1</button></div></div>'; };
      return '<div class="space-y-3.5"><div class="grid grid-cols-1 md:grid-cols-3 gap-3"><div class="cd"><div class="flex justify-between text-xs font-extrabold"><span>110 Sprachbausteine</span><span class="text-indigo-700">' + sbT + '/110 (' + sbPct + '%)</span></div><div class="w-full bg-slate-100 h-2 rounded-full mt-1.5 overflow-hidden"><div class="bg-indigo-600 h-full" style="width:' + sbPct + '%"></div></div><div class="grid grid-cols-2 gap-2 mt-2.5">' + cntBox('70-Book','sb70Count',70) + cntBox('40-Book','sb40Count',40) + '</div></div>' +
        '<div class="cd"><div class="text-xs font-extrabold">Kindle Stories &amp; Small Talk</div><div class="grid grid-cols-2 gap-2 mt-3">' + cntBox('Stories','storiesCount',99) + cntBox('Small Talk','smallTalkCount',99) + '</div></div>' +
        '<div class="cd text-xs space-y-1.5"><div class="font-extrabold">Mind Maps Progress</div><div>Grammar Maps (1–16): <strong>' + Object.keys(GMAPS).filter(function (k) { return st.mapDone[k]; }).length + '/16</strong> • Flagged (⚑): <strong class="text-rose-600">' + Object.keys(GMAPS).filter(function (k) { return st.mapFlag[k]; }).length + '</strong></div><div>Vocab Maps (17–46, 50): <strong>' + vMaps.filter(function (k) { return st.mapDone[k]; }).length + '/31</strong></div></div></div>' +
        '<div class="cd space-y-3"><h4 class="text-xs font-extrabold uppercase text-slate-600">Grammar Mind Maps (1–16) &amp; Vocab Maps (17–46, 50)</h4><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">' + Object.keys(GMAPS).map(function (n) {
          var md = !!st.mapDone[n], mf = !!st.mapFlag[n];
          return '<div class="p-2 rounded-xl border flex justify-between items-center text-xs ' + (mf ? 'border-rose-300 bg-rose-50' : md ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50') + '"><button type="button" data-act="tog-map" data-m="' + n + '" class="font-bold truncate text-left flex-1">' + (md ? '✓ ' : '') + 'M' + n + ': ' + esc(GMAPS[n]) + '</button><button type="button" data-act="flg-map" data-m="' + n + '" class="px-1.5 rounded font-extrabold ' + (mf ? 'bg-rose-600 text-white' : 'text-slate-400') + '">⚑</button></div>';
        }).join('') + '</div><div class="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">' + vMaps.map(function (vn) {
          var vd = !!st.mapDone[vn], vf = !!st.mapFlag[vn];
          return '<div class="inline-flex rounded-xl border overflow-hidden text-xs ' + (vf ? 'border-rose-400 bg-rose-50' : vd ? 'border-emerald-400 bg-emerald-100' : 'border-slate-200 bg-white') + '"><button type="button" data-act="tog-map" data-m="' + vn + '" class="px-2 py-1 font-extrabold">' + (vd ? '✓ ' : '') + 'M' + vn + '</button><button type="button" data-act="flg-map" data-m="' + vn + '" class="px-1.5 border-l text-[10px] ' + (vf ? 'bg-rose-600 text-white' : 'text-slate-400') + '">⚑</button></div>';
        }).join('') + '</div></div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3"><div class="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">' + (TELC.v22GetDynamicPhases ? TELC.v22GetDynamicPhases(PHASES) : PHASES).map(function (ph) {
          return '<div class="cd space-y-1.5"><div class="flex justify-between items-center"><h4 class="text-xs font-extrabold">' + esc(ph[1]) + '</h4><span class="tg bg-indigo-50 text-indigo-700">' + esc(ph[2]) + '</span></div>' + ph[3].map(function (it, i) { var pk = ph[0]+'-'+i, ck = !!st.phaseChecks[pk]; return '<label class="flex items-start gap-2 text-xs py-0.5 cursor-pointer"><input type="checkbox" data-act="tog-phase" data-pk="' + pk + '" ' + (ck ? 'checked' : '') + ' /><span class="' + (ck ? 'line-through text-slate-400' : '') + '">' + esc(it) + '</span></label>'; }).join('') + '</div>';
        }).join('') + '</div><div class="cd space-y-2"><div class="flex items-center justify-between gap-2"><h4 class="text-xs font-extrabold">Timed Mock Exam Log &amp; 60% Hurdles</h4><button type="button" data-act="study-sub" data-sub="mockexams" class="text-[11px] font-extrabold text-indigo-700 hover:underline">📊 Charts →</button></div>' + /* __V222_SVG_ANALYTICS__ */ (TELC.mockAnalytics ? TELC.mockAnalytics.renderRoadmapCard() : '') + (TELC.v22GetMockLabels ? TELC.v22GetMockLabels() : [['t1','Test 1'],['t2','Test 2'],['t3','Test 3']]).map(function (m) {
          var sc = st.mockScores[m[0]] || {};
          return '<div class="sc space-y-1.5"><div class="text-xs font-extrabold">' + m[1] + '</div><div class="grid grid-cols-5 gap-1">' + ['lesen','sb','hoeren','brief','oral'].map(function (f) { return '<input type="text" placeholder="' + f + '" value="' + esc(sc[f]||'') + '" data-mock="' + m[0] + '" data-mf="' + f + '" class="in !px-1.5 !py-1 !text-[11px]" />'; }).join('') + '</div><input type="text" placeholder="Weaknesses to repair..." value="' + esc(sc.notes||'') + '" data-mock="' + m[0] + '" data-mf="notes" class="in !py-1" /></div>';
        }).join('') + '</div></div>' +
        '<div class="cd"><h4 class="text-xs font-extrabold mb-2">' + CORE.days.filter(function(x){return !x.isLifeOnly;}).length + '-Day Study Journey Calendar (' + esc(st.studyStartDate||'2026-12-21') + ' → ' + esc(st.examDate||'2027-01-16') + ' — Click to Jump)</h4><div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">' + CORE.days.map(function (dy) {
          var sel = dy.id === st.selectedDayId, dn = Object.keys(st.dayBlocksDone[dy.id]||{}).filter(function (k) { return st.dayBlocksDone[dy.id][k]; }).length;
          return '<button type="button" data-act="jump-day" data-dayid="' + dy.id + '" class="text-left p-2 rounded-xl border text-xs ' + (sel ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-500' : dy.isExamDay ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white') + '"><div class="flex justify-between font-extrabold text-[11px]"><span>' + esc(dy.label) + '</span><span class="text-slate-400">' + esc(dy.shortDate.split(',')[1]) + '</span></div><div class="text-[11px] text-slate-600 truncate mt-0.5">' + esc(dy.note) + '</div>' + (dn ? '<span class="tg bg-emerald-100 text-emerald-800 mt-1">✓ '+dn+'</span>' : '') + '</button>';
        }).join('') + '</div></div></div>';
    }};

    TELC.studyModules.lessons = { id: 'lessons', label: '🧩 SB Signal Lessons', render: function () {
      var st = TELC.state, cats = [['cat1','1. Connectors'],['cat2','2. Time/Cond.'],['cat3','3. Verb+Prep'],['cat4','4. Rel/Inf'],['cat5','5. Cases/Pairs']];
      var cLes = CORE.lessons.filter(function (l) { return l.cat === st.activeSbCat; }), act = cLes.filter(function (l) { return l.id === st.activeSbLesson; })[0] || cLes[0];
      return '<div class="space-y-3"><div class="grid grid-cols-2 sm:grid-cols-5 gap-1.5">' + cats.map(function (c) { return '<button type="button" data-act="sb-cat" data-cid="' + c[0] + '" class="p-2 rounded-xl border text-xs font-extrabold ' + (st.activeSbCat === c[0] ? 'border-violet-600 bg-violet-50 text-violet-950' : 'bg-white border-slate-200') + '">' + c[1] + '</button>'; }).join('') + '</div>' +
        '<div class="flex flex-wrap justify-between gap-2"><div class="flex flex-wrap gap-1.5">' + cLes.map(function (l) { return '<button type="button" data-act="sb-les" data-lid="' + l.id + '" class="' + (l.id === act.id ? 'bd' : 'bg') + '">' + (st.sbLessonDone[l.id] ? '✓ ' : '') + esc(l.label) + '</button>'; }).join('') + '</div><button type="button" data-act="tog-sbles" data-lid="' + act.id + '" class="' + (st.sbLessonDone[act.id] ? 'bp !bg-emerald-600' : 'bg') + '">' + (st.sbLessonDone[act.id] ? '✓ Mastered' : 'Mark Mastered') + '</button></div>' +
        '<div class="cd space-y-3.5"><h3 class="text-base font-extrabold">' + esc(act.title) + '</h3><div class="p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs leading-relaxed">' + fmtBold(act.signal) + '</div>' +
        '<div class="space-y-1.5">' + act.traps.map(function (t) { return '<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs">' + fmtBold(t) + '</div>'; }).join('') + '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + act.examples.map(function (e) { return '<div class="sc"><span class="tg bg-indigo-100 text-indigo-800">' + esc(e.lvl) + '</span><div class="text-xs font-bold mt-1">' + fmtBold(e.de) + '</div><div class="text-[11px] text-slate-500">' + esc(e.en) + '</div></div>'; }).join('') + '</div>' +
        '<div class="pt-2 border-t border-slate-100 space-y-2"><div class="flex justify-between items-center"><span class="text-xs font-extrabold text-indigo-700">2-Question Signal Check</span><button type="button" data-act="grade-sbq" data-lid="' + act.id + '" class="bp">' + (TELC.isBusy('sbq-'+act.id) ? '⏳...' : '✨ Grade & Log Corrections') + '</button></div><div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + act.quiz.map(function (q, qi) {
          var qk = act.id + '-' + qi, pk = Object.prototype.hasOwnProperty.call(st.sbQuizAnswers, qk) ? st.sbQuizAnswers[qk] : null;
          return '<div class="sc space-y-1.5"><div class="text-xs font-bold">' + (qi+1) + '. ' + esc(q.q) + '</div><div class="flex flex-wrap gap-1.5">' + q.opts.map(function (o, oi) {
            var cls = pk === null ? 'bg' : q.ans === oi ? 'bp !bg-emerald-600' : pk === oi ? 'br' : 'bg opacity-60';
            return '<button type="button" data-act="sbq-pick" data-qk="' + qk + '" data-oi="' + oi + '" class="' + cls + '">' + esc(o) + '</button>';
          }).join('') + '</div>' + (pk !== null ? '<div class="text-[11px] font-semibold ' + (pk === q.ans ? 'text-emerald-800' : 'text-rose-800') + '">' + esc(q.why) + '</div>' : '') + '</div>';
        }).join('') + '</div>' + (TELC.aiOutputs.grades['sbq_'+act.id] || '') + '</div></div></div>';
    }};

    TELC.studyModules.cloze = { id: 'cloze', label: '🧪 Exam Cloze Sim', render: function () {
      var st = TELC.state, right = 0;
      var body = CLOZE.segs.map(function (sg) {
        if (typeof sg === 'string') return esc(sg).replace(/\n/g, '<br/>');
        var cur = Object.prototype.hasOwnProperty.call(st.sbClozeAnswers, sg.id) ? st.sbClozeAnswers[sg.id] : '';
        if (cur !== '' && Number(cur) === sg.ans) right++;
        var cls = cur === '' ? 'border-indigo-400 bg-indigo-50' : Number(cur) === sg.ans ? 'ok' : 'er';
        return '<select data-cloze="' + sg.id + '" class="mx-1 rounded-lg border-2 px-2 py-0.5 text-xs font-extrabold ' + cls + '"><option value="">[ ___ ]</option>' + sg.opts.map(function (o, i) { return '<option value="' + i + '" ' + (String(cur) === String(i) ? 'selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
      }).join('');
      return '<div class="cd space-y-3.5"><div class="flex flex-wrap justify-between items-center gap-2"><h3 class="text-sm font-extrabold">' + esc(CLOZE.title) + '</h3><div class="flex gap-1.5 items-center"><span class="tg bg-indigo-100 text-indigo-800 !text-xs">Score: ' + right + '/6</span><button type="button" data-act="grade-cloze" class="bp">' + (TELC.isBusy('cloze-g') ? '⏳...' : '✨ Grade Cloze') + '</button><button type="button" data-act="rst-cloze" class="bg">Reset</button></div></div>' +
        '<div class="sc !p-4 text-sm leading-8 font-medium">' + body + '</div>' + (TELC.aiOutputs.grades.cloze || '') +
        '<div class="flex justify-between items-center pt-2 border-t border-slate-100"><span class="text-xs text-slate-500">Generate fresh telc Sprachbausteine email via Gemini:</span><button type="button" data-act="ai-cloze" class="ba">' + (TELC.isBusy('cloze-ai') ? '⏳...' : '✨ New AI Cloze') + '</button></div>' +
        (TELC.aiOutputs.sbCustom ? '<pre class="whitespace-pre-wrap text-xs bg-slate-900 text-slate-100 p-3.5 rounded-2xl">' + esc(TELC.aiOutputs.sbCustom) + '</pre>' : '') + '</div>';
    }};

    TELC.studyModules.drills = { id: 'drills', label: '🛠️ 7 Repair Cards', render: function () {
      var st = TELC.state;
      return '<div class="space-y-3">' + TELC.renderLegend() + '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' + CORE.cards.map(function (c) {
        var dn = !!st.drillDone[c.id];
        return '<div class="cd space-y-2"><div class="flex justify-between items-start"><div><span class="tg bg-indigo-100 text-indigo-800">' + esc(c.tag) + '</span><h4 class="text-sm font-extrabold mt-1">' + esc(c.title) + '</h4></div><button type="button" data-act="tog-card" data-cid="' + c.id + '" class="' + (dn ? 'bp !bg-emerald-600' : 'bg') + '">' + (dn ? '✓ Done' : 'Mark Done') + '</button></div>' +
          '<p class="text-xs text-slate-600">' + esc(c.rule) + '</p><div class="sc text-xs font-semibold">' + TELC.highlightDE(c.ex) + '</div><div class="text-xs font-bold">Task: ' + esc(c.task) + '</div>' +
          '<textarea rows="2" data-card-in="' + c.id + '" placeholder="Write your 3 German sentences..." class="ta">' + esc(st.drillTexts[c.id]||'') + '</textarea>' +
          '<div class="flex justify-end"><button type="button" data-act="grade-card" data-cid="' + c.id + '" class="bd">' + (TELC.isBusy('card-'+c.id) ? '⏳...' : '✨ Grade & Log Corrections') + '</button></div>' + (TELC.aiOutputs.grades['card_'+c.id] || '') + '</div>';
      }).join('') + '</div></div>';
    }};

    TELC.studyModules.write = { id: 'write', label: '✍️ 25m Briefe', render: function () {
      var st = TELC.state, wp = WRITE_PROMPTS.filter(function (w) { return w.id === st.activeWritePrompt; })[0] || WRITE_PROMPTS[0];
      var dr = st.writeDrafts[wp.id] || '', wc = dr.trim() ? dr.trim().split(/\s+/).length : 0;
      return '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3.5"><div class="cd space-y-2.5"><select id="sel-wp" class="sl w-full">' + WRITE_PROMPTS.map(function (w) { return '<option value="' + w.id + '" ' + (w.id === wp.id ? 'selected' : '') + '>' + esc(w.lvl + ' — ' + w.title) + '</option>'; }).join('') + '</select>' +
        '<div class="sc"><span class="tg bg-indigo-600 text-white">' + esc(wp.lvl) + '</span><h4 class="text-sm font-extrabold mt-1">' + esc(wp.title) + '</h4><p class="text-xs text-slate-600 mt-1">' + esc(wp.desc) + '</p></div>' +
        '<div><div class="text-xs font-extrabold mb-1">4 Leitpunkte:</div>' + wp.pts.map(function (p, i) { var lk = wp.id+'-'+i, on = !!st.writeLeitpunkte[lk]; return '<label class="flex items-start gap-2 text-xs py-0.5 cursor-pointer"><input type="checkbox" data-act="tog-lp" data-lk="' + lk + '" ' + (on ? 'checked' : '') + ' /><span class="' + (on ? 'line-through text-slate-400' : '') + '">' + (i+1) + '. ' + esc(p) + '</span></label>'; }).join('') + '</div>' +
        '<button type="button" data-act="start-timer" data-dur="25" data-lbl="telc Brief (25:00)" class="bd w-full">⏱️ Start 25:00 Brief Clock</button></div>' +
        '<div class="lg:col-span-2 cd space-y-2.5"><div class="flex flex-wrap justify-between items-center gap-2">' + TELC.umlautBar() + '<span id="write-wc" class="tg ' + (wc >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700') + ' !text-xs">' + wc + ' words (Target 80–120)</span></div>' +
        '<textarea id="write-ed" rows="10" placeholder="Sehr geehrte Damen und Herren, ..." class="ta !text-sm">' + esc(dr) + '</textarea>' +
        '<div class="flex flex-wrap justify-between gap-2"><div class="flex gap-1.5"><button type="button" data-act="save-brief" class="bg">💾 Save</button><button type="button" data-act="copy-brief" class="bg">📋 Copy</button></div><button type="button" data-act="grade-brief" class="bp">' + (TELC.isBusy('brief') ? '⏳...' : '✨ Grade Brief & Log Corrections') + '</button></div>' +
        (TELC.aiOutputs.grades.brief || '') +
        (st.savedLetters.length ? '<div class="pt-2 border-t border-slate-100 space-y-1.5">' + st.savedLetters.map(function (l) { return '<div class="sc text-xs"><div class="font-bold flex justify-between"><span>' + esc(l.title) + ' (' + l.words + 'w)</span><span class="text-slate-400">' + esc(l.date) + '</span></div><p class="text-slate-600 whitespace-pre-wrap mt-1">' + esc(l.text) + '</p></div>'; }).join('') + '</div>' : '') + '</div></div>';
    }};

    /* __V222_ORAL_HUB_LANGUA__ */
    var oralHub = { showPrompt:false, rec:null, stream:null, chunks:[], memos:{}, recKey:'', ctx:null, node:null, playingKey:'', sr:null, srKey:'' };
    function stopOralHubMedia() {
      if (oralHub.rec && oralHub.rec.state === 'recording') { try { oralHub.rec.stop(); } catch (e) {} }
      if (oralHub.stream) { try { oralHub.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} oralHub.stream = null; }
      if (oralHub.node) { try { oralHub.node.onended = null; oralHub.node.stop(); } catch (e) {} oralHub.node = null; }
      if (oralHub.sr) { try { oralHub.sr.stop(); } catch (e) {} oralHub.sr = null; }
      oralHub.rec = null; oralHub.recKey = ''; oralHub.playingKey = ''; oralHub.srKey = '';
    }
    function buildOralHubLanguaPrompt(cat, cur) {
      var isStory = (cat === 'stories'), isPlan = (cat === 'teil3');
      var role = isStory ? 'Du bist mein freundlicher, aber präziser telc-Deutschtrainer (Niveau B1/B2) für eine 90-Sekunden-Kindle-Nacherzählung ohne Buch.'
        : 'Du bist mein offizieller telc-Prüfer und Gesprächspartner (Niveau B1/B2) für „' + cur.title + '“.';
      var spec = isStory ? 'Höre meiner freien Nacherzählung im Perfekt/Präteritum zu und stelle mir danach 2 natürliche Verständnis- oder Detailfragen auf Deutsch.'
        : isPlan ? 'Plane aktiv mit mir auf Deutsch und bringe 1–2 realistische kleine Hindernisse ein (z. B. Uhrzeit, Wetter/Regenplan, Kindertransport), damit wir natürlich verhandeln.'
        : 'Führe ein natürliches Prüfungsgespräch auf Deutsch mit 2–3 authentischen Rückfragen zu meinen Punkten.';
      return role + '\nMein Hintergrund: 42 Jahre alt, verheiratet, Vater von drei Söhnen (12J, 8J, 5M) in Deutschland.\n\n' +
        'AUFGABE: ' + cur.title + '\nIMPULS: ' + cur.cue + '\nLEITPUNKTE: ' + (cur.pts || []).join(' • ') + '\nZIEL-REDEMITTEL: ' + (cur.rm || []).join(' | ') + '\n\n' +
        'GESPRÄCHSREGELN:\n1. Sprich während der Übung AUSSCHLIESSLICH natürlich auf Deutsch (keine englischen Zwischenkommentare!).\n' +
        '2. ' + spec + '\n3. Begrüße mich jetzt kurz als Gesprächspartner und starte sofort.\n' +
        '4. BEWERTUNG AM ENDE: Sobald ich „Prüfung beenden und bewerten“ sage, bewerte mich nach den 4 telc-Kriterien (Aufgabenbewältigung, Aussprache/Intonation, Flüssigkeit & Redemittel, Formale Richtigkeit) auf einer 75-Punkte-Skala (Bestehensgrenze 45 P. / 60%) und liste meine 5 wichtigsten Fehler als „Falsch -> Richtig (kurze Regel)“ auf.';
    }
    function toggleOralHubMemo(ok) {
      if (oralHub.recKey === ok) { stopOralHubMedia(); TELC.renderStudyStage(); return; }
      stopOralHubMedia();
      if (!navigator.mediaDevices || !window.MediaRecorder) { TELC.showToast('Voice Memo Info', 'Local audio recording is unavailable in this browser.', false); return; }
      navigator.mediaDevices.getUserMedia({ audio:true }).then(function (st) {
        oralHub.stream = st; oralHub.chunks = []; oralHub.recKey = ok;
        var mr = new window.MediaRecorder(st); oralHub.rec = mr;
        mr.ondataavailable = function (e) { if (e.data && e.data.size > 0) oralHub.chunks.push(e.data); };
        mr.onstop = function () {
          var blob = new Blob(oralHub.chunks, { type: mr.mimeType || 'audio/webm' }), rd = new FileReader();
          rd.onload = function (ev) { oralHub.memos[ok] = ev.target.result; TELC.showToast('🎤 Voice Memo Saved', 'Tap "▶ Self-Check" to listen back.', false); TELC.renderStudyStage(); };
          rd.readAsArrayBuffer(blob); stopOralHubMedia();
        };
        mr.start(); TELC.renderStudyStage();
      }).catch(function () { stopOralHubMedia(); TELC.showToast('Microphone Blocked', 'Allow microphone permission in browser settings.', false); });
    }
    function playOralHubMemo(ok) {
      if (oralHub.playingKey === ok) { stopOralHubMedia(); TELC.renderStudyStage(); return; }
      var raw = oralHub.memos[ok], Ctx = window.AudioContext || window.webkitAudioContext; if (!raw || !Ctx) return;
      stopOralHubMedia(); if (!oralHub.ctx) oralHub.ctx = new Ctx(); if (oralHub.ctx.state === 'suspended') oralHub.ctx.resume();
      oralHub.ctx.decodeAudioData(raw.slice(0), function (ab) {
        var nd = oralHub.ctx.createBufferSource(); nd.buffer = ab; nd.connect(oralHub.ctx.destination);
        oralHub.node = nd; oralHub.playingKey = ok; nd.onended = function () { oralHub.node = null; oralHub.playingKey = ''; TELC.renderStudyStage(); };
        nd.start(0); TELC.renderStudyStage();
      }, function () { TELC.showToast('Playback Notice', 'Could not decode recorded audio buffer.', false); });
    }
    function toggleOralHubDictation(ok) {
      var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) { TELC.showToast('Dictation Unavailable', 'Use Langua paste-back or type key spoken lines below.', false); return; }
      if (oralHub.srKey === ok) { stopOralHubMedia(); TELC.renderStudyStage(); return; }
      stopOralHubMedia();
      try {
        var r = new Rec(); r.lang = 'de-DE'; r.continuous = true; r.interimResults = false; oralHub.sr = r; oralHub.srKey = ok;
        r.onresult = function (ev) {
          var ch = ''; for (var i = ev.resultIndex; i < ev.results.length; i++) { if (ev.results[i].isFinal) ch += ev.results[i][0].transcript + ' '; }
          if (ch.trim()) { TELC.state.oralNotes[ok] = ((TELC.state.oralNotes[ok] || '').trim() + ' ' + ch.trim()).trim(); TELC.saveState(); var ta = document.getElementById('oral-ed'); if (ta) ta.value = TELC.state.oralNotes[ok]; }
        };
        r.onend = function () { oralHub.sr = null; oralHub.srKey = ''; TELC.renderStudyStage(); };
        r.start(); TELC.renderStudyStage();
      } catch (e) { stopOralHubMedia(); }
    }
    TELC.studyModules.oral = { id: 'oral', label: '🎙️ Oral & Stories', render: function () {
      var st = TELC.state, cat = st.activeOralCat || 'teil1', list = ORAL_PROMPTS[cat] || ORAL_PROMPTS.teil1;
      var idx = Math.min(list.length - 1, st.activeOralIdx || 0), cur = list[idx], ok = cat + '-' + idx;
      var lPrompt = buildOralHubLanguaPrompt(cat, cur), isRec = (oralHub.recKey === ok), isPlay = (oralHub.playingKey === ok), isDic = (oralHub.srKey === ok), hasMemo = Boolean(oralHub.memos[ok]);
      return '<div class="space-y-3">' +
        '<div class="flex flex-wrap justify-between items-center gap-2"><div class="flex flex-wrap gap-1.5">' + [['teil1','1. Teil 1 (Intro)'],['teil2','2. Teil 2 (Thema)'],['teil3','3. Teil 3 (Planen)'],['stories','📖 90s Story Retell']].map(function (c) { return '<button type="button" data-act="oral-cat" data-cat="' + c[0] + '" class="' + (cat === c[0] ? 'bd' : 'bg') + '">' + c[1] + '</button>'; }).join('') + '</div>' +
        '<div class="flex flex-wrap gap-1.5">' + (list.length > 1 ? '<button type="button" data-act="oral-next" class="bg">🔄 Next Topic (' + (idx + 1) + '/' + list.length + ')</button>' : '') +
        '<button type="button" data-act="step-cnt" data-ck="' + (cat === 'stories' ? 'storiesCount' : 'smallTalkCount') + '" data-mx="99" data-d="1" class="bg !text-emerald-800 !border-emerald-300">✓ Log +1 ' + (cat === 'stories' ? 'Story (' + (st.storiesCount||0) + ')' : 'Speaking (' + (st.smallTalkCount||0) + ')') + '</button></div></div>' +
        '<div class="cd !bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div><span class="tg bg-amber-400 text-slate-950">🗣️ LANGUA APP ROLEPLAY BRIDGE</span><h4 class="text-xs sm:text-sm font-extrabold mt-1">Practice this exact card aloud in Langua, then paste your transcript on the right for Vault repair</h4></div>' +
          '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="oral-langua-copy" class="ba !py-1.5 !px-3">📋 Copy Exact Langua Prompt</button><button type="button" data-act="oral-langua-prev" class="bg !bg-slate-800 !text-slate-100 !border-slate-700 !py-1.5 !px-2.5">' + (oralHub.showPrompt ? '▲ Hide Prompt' : '👁️ View Prompt &amp; Steps') + '</button></div></div>' +
          (!oralHub.showPrompt ? '' : '<div class="p-2.5 rounded-xl bg-slate-800/90 border border-slate-700 space-y-1.5 text-[11px]"><div class="font-bold text-amber-300">3-Step Langua Workflow:</div><div>1. Open <strong>Langua → Communicate → Roleplay / Custom Prompt</strong> and paste. 2. Speak naturally in German without reading full sentences. 3. Say <strong>„Prüfung beenden und bewerten“</strong> at the end, then paste Langua&rsquo;s transcript or feedback into the box on the right!</div><pre class="whitespace-pre-wrap bg-slate-950 p-2.5 rounded-lg text-[10px] text-slate-200 max-h-40 overflow-y-auto">' + esc(lPrompt) + '</pre></div>') +
        '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-2.5"><div class="flex flex-wrap items-center justify-between gap-2"><h4 class="text-sm font-extrabold">' + esc(cur.title) + '</h4><div class="flex gap-1.5"><button type="button" data-act="start-timer" data-dur="1.5" data-lbl="90s Oral Sprint" class="bd !py-1 !px-2.5">⏱️ 90s</button><button type="button" data-act="start-timer" data-dur="3" data-lbl="3:00 Oral Sim" class="bp !py-1 !px-2.5">⏱️ 3:00</button></div></div>' +
          '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold">' + esc(cur.cue) + '</div><ul class="text-xs text-slate-700 space-y-1">' + cur.pts.map(function (p) { return '<li>&bull; ' + esc(p) + '</li>'; }).join('') + '</ul>' +
          '<div class="pt-1"><div class="text-[11px] font-extrabold uppercase text-slate-500 mb-1">Tap Redemittel to insert:</div><div class="space-y-1">' + cur.rm.map(function (r) { return '<button type="button" data-act="ins-rm" data-rm="' + esc(r) + '" class="w-full text-left p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-950">+ „' + esc(r) + '“</button>'; }).join('') + '</div></div></div>' +
        '<div class="cd space-y-2.5"><div class="flex flex-wrap justify-between items-center gap-2"><span class="text-xs font-extrabold">📥 Langua Transcript / Spoken Scratchpad</span>' +
          '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="oral-memo-rec" class="' + (isRec ? 'br' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (isRec ? '⏹ Stop Memo' : '🎤 Voice Memo') + '</button>' +
          (hasMemo ? '<button type="button" data-act="oral-memo-play" class="' + (isPlay ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (isPlay ? '⏹ Stop' : '▶ Self-Check') + '</button>' : '') +
          '<button type="button" data-act="oral-dictate" class="' + (isDic ? 'br' : 'bd') + ' !py-1 !px-2.5 !text-[11px]">' + (isDic ? '⏹ Stop Mic' : '🎙️ Dictate (de-DE)') + '</button></div></div>' +
          '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
          '<textarea id="oral-ed" rows="7" placeholder="Paste your Langua conversation transcript / feedback here, or dictate/type your spoken German sentences…" class="ta">' + esc(st.oralNotes[ok]||'') + '</textarea>' +
          '<div class="flex flex-wrap justify-between items-center gap-2"><button type="button" data-act="oral-clr-note" class="bg !py-1 !px-2.5 !text-[11px]">Clear</button><button type="button" data-act="grade-oral" class="bp">' + (TELC.isBusy('oral') ? '⏳ Grading…' : '✨ Grade Transcript &amp; Sync Corrections Vault') + '</button></div>' + (TELC.aiOutputs.grades['oral_' + ok] || TELC.aiOutputs.grades.oral || '') + '</div></div></div>';
    }};
    TELC.studyModules.corrections = { id: 'corrections', label: '🔧 Corrections', render: function () {
      var st = TELC.state, log = st.correctionsLog || [], actList = log.filter(function (x) { return !x.mastered; });
      var srcs = ['All','Teacher Mode','Teacher Diagnostic','Mock Exam','Sentence Builder','Verb Mastery','Grammar Drills','Vocab Builder','Sprachbausteine','7 Repair Cards','Briefe','Oral','Cartridge'];
      var cats = ['All','Cases','Articles','Conjugation','Gender & Plural','Word Order','Prepositions','Vocabulary'];
      var filt = log.filter(function (x) {
        return (st.corrFilterSrc === 'All' || String(x.source||'').indexOf(st.corrFilterSrc) !== -1) &&
               (st.corrFilterCat === 'All' || String(x.category||'').toLowerCase().indexOf(st.corrFilterCat.toLowerCase()) !== -1) &&
               (st.corrFilterStatus === 'all' ? true : st.corrFilterStatus === 'mastered' ? !!x.mastered : !x.mastered);
      });
      var rdHtml = !redrill.active ? '' : '<div class="cd !border-amber-400 !bg-amber-50/50 space-y-2.5"><div class="flex justify-between items-center"><h4 class="text-sm font-extrabold">🔄 Re-Drill My Corrections</h4><button type="button" data-act="rd-close" class="bg">Close</button></div>' +
        redrill.ids.map(function (id, i) { var it = log.filter(function (x) { return x.id === id; })[0]; if (!it) return ''; var rs = redrill.results && redrill.results[id];
          return '<div class="sc !bg-white space-y-1"><div class="text-[11px] font-bold text-violet-800">' + (i+1) + '. ' + esc(it.category) + ' • ' + esc(it.explanation) + '</div><div class="text-xs font-bold">' + esc(it.quizPrompt) + '</div><input type="text" data-rd-id="' + id + '" value="' + esc(redrill.answers[id]||'') + '" class="in' + (rs ? (rs.ok ? ' ok' : ' er') : '') + '" />' + (rs ? '<div class="text-xs font-semibold">' + (rs.ok ? '✓ Mastered! ' : 'Answer: ') + TELC.highlightDE(it.correctedTagged) + '</div>' : '') + '</div>';
        }).join('') + '<div class="flex justify-end"><button type="button" data-act="rd-check" class="bp">✓ Check Re-Drill</button></div></div>';
      return '<div class="space-y-3"><div class="cd space-y-2.5"><div class="flex flex-wrap justify-between items-center gap-2"><div><h3 class="text-sm font-extrabold">🔧 Master Corrections &amp; Active Repair Vault</h3><p class="text-xs text-slate-500">Active: <strong class="text-rose-700">' + actList.length + '</strong> • Mastered: <strong class="text-emerald-700">' + (log.length - actList.length) + '</strong></p></div>' +
        '<div class="flex gap-1.5"><button type="button" data-act="rd-start" class="bp" ' + (!actList.length ? 'disabled style="opacity:.5"' : '') + '>🔄 Re-Drill (' + Math.min(10, actList.length) + ')</button>' + (!log.length ? '<button type="button" data-act="seed-corrs" class="bg">➕ Sample 3</button>' : '') + '</div></div>' + TELC.renderLegend() +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
          '<select data-cfilt="corrFilterSrc" class="sl">' + srcs.map(function (o) { return '<option value="' + o + '" ' + (st.corrFilterSrc === o ? 'selected' : '') + '>Source: ' + o + '</option>'; }).join('') + '</select>' +
          '<select data-cfilt="corrFilterCat" class="sl">' + cats.map(function (o) { return '<option value="' + o + '" ' + (st.corrFilterCat === o ? 'selected' : '') + '>Category: ' + o + '</option>'; }).join('') + '</select>' +
          '<select data-cfilt="corrFilterStatus" class="sl">' + [['active','Active Needs Repair'],['mastered','Mastered'],['all','All']].map(function (o) { return '<option value="' + o[0] + '" ' + (st.corrFilterStatus === o[0] ? 'selected' : '') + '>Status: ' + o[1] + '</option>'; }).join('') + '</select></div></div>' +
        rdHtml + '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + (filt.length ? filt.map(function (it) {
          return '<div class="cd space-y-1.5 ' + (it.mastered ? 'opacity-75 !bg-emerald-50/30' : '') + '"><div class="flex justify-between items-center"><div class="flex gap-1 flex-wrap"><span class="tg bg-violet-100 text-violet-900">' + esc(it.category) + '</span><span class="tg bg-slate-100 text-slate-700">' + esc(it.source) + '</span>' + ((it.repeatCount||1)>1 ? '<span class="tg bg-rose-100 text-rose-800">' + it.repeatCount + '&times;</span>' : '') + '</div><button type="button" data-act="tog-corr" data-id="' + it.id + '" class="bg !py-0.5 !px-2 !text-[11px]">' + (it.mastered ? '✓ Mastered' : 'Master') + '</button></div>' +
            '<div class="text-xs"><span class="text-rose-700 line-through">❌ ' + esc(it.original) + '</span> &rarr; <strong>✅ ' + TELC.highlightDE(it.correctedTagged) + '</strong></div><div class="text-[11px] text-slate-600">💡 ' + esc(it.explanation) + '</div></div>';
        }).join('') : '<div class="cd md:col-span-2 text-center text-xs text-slate-500 py-6">No corrections match this filter yet. Grade any drill to capture mistakes automatically!</div>') + '</div></div>';
    }};

    /* Dynamic JSON Cartridges & Pending Pass 2 / Pass 3 Plugin Slots */
    function renderPendingSlot(title, passLabel) {
      return '<div class="cd text-center py-8 space-y-2 border-dashed border-2 border-indigo-200"><span class="tg bg-indigo-100 text-indigo-800">' + esc(passLabel) + ' Lazy Plugin Slot Ready</span><h4 class="text-sm font-extrabold">' + esc(title) + '</h4><p class="text-xs text-slate-500 max-w-md mx-auto">Micro-Kernel &amp; Universal DrillEngine are live and preserving all your saved progress keys. Reply <strong>"Run ' + esc(passLabel) + '"</strong> in chat to mount this lazy data pack!</p></div>';
    }

    function getStudyTabList() {
      var actCorrs = (TELC.state.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      var order = [
        ['roadmap', '🗺️ Roadmap & Maps'],
        ['mockexams', '🏛️ Mock Exams'],
        ['teachermode', '👩‍🏫 Teacher Mode'],
        ['vgm', '📘 Visual Maps (120)'],
        ['grammar', '⚡ Daily AI Grammar', 'Pass 2'],
        ['verbs', '🔥 Verb Mastery', 'Pass 2'],
        ['sentbuilder', '🧱 Sentence Builder', 'Pass 3'],
        ['vocab', '🎨 A1–B2 Vocab (50–200)', 'Pass 2'],
        ['lessons', '🧩 SB Signal Lessons'],
        ['cloze', '🧪 Exam Cloze Sim'],
        ['drills', '🛠️ 7 Repair Cards'],
        ['write', '✍️ 25m Briefe'],
        ['oral', '🎙️ Oral & Stories'],
        ['corrections', '🔧 Corrections (' + actCorrs + ')']
      ];
      (TELC.state.customCartridges || []).forEach(function (c) {
        var cid = 'cart_' + String(c.id || '').replace(/[^a-zA-Z0-9_-]/g, '_');
        TELC.studyModules[cid] = { id: cid, label: '📦 ' + c.title, render: function () {
          var cfg = { unitKey: cid, stateKey: 'cartridgeAnswers', source: 'Cartridge: ' + c.title, title: c.title, desc: c.desc || 'Custom imported study pack', items: c.items || [] };
          DE.activeConfigs[cid] = cfg;
          return '<div class="space-y-2">' + TELC.umlautBar() + DE.renderFillList(cfg) + '</div>';
        }};
        order.push([cid, '📦 ' + c.title]);
      });
      Object.keys(TELC.plugins || {}).forEach(function (pid) {
        if (!order.some(function (x) { return x[0] === pid; })) {
          order.push([pid, (TELC.plugins[pid] && TELC.plugins[pid].label) || pid]);
        }
      });
      return order;
    }

    function renderStudyStageHTML() {
      var st = TELC.state, tabs = getStudyTabList();
      var cur = tabs.filter(function (t) { return t[0] === st.studySubTab; })[0] || tabs[0];
      st.studySubTab = cur[0];
      var mod = TELC.studyModules[cur[0]];
      return mod ? mod.render() : renderPendingSlot(cur[1], cur[2] || 'Pass 2');
    }

    TELC.renderStudyStage = function () {
      var el = document.getElementById('study-stage'), bar = document.getElementById('study-subbar');
      if (!el || TELC.state.activeTab !== 'study') { TELC.renderMain(); return; }
      var tabs = getStudyTabList();
      if (bar) bar.innerHTML = tabs.map(function (t) {
        var on = t[0] === TELC.state.studySubTab;
        return '<button type="button" data-act="study-sub" data-sub="' + t[0] + '" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ' + (on ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200') + '">' + esc(t[1]) + '</button>';
      }).join('');
      el.innerHTML = renderStudyStageHTML();
    };

    TELC.views.study = function () {
      var st = TELC.state, sch = buildSchedule(curDay());
      var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
      var sbU = (Number(st.sb70Count)||0) + (Number(st.sb40Count)||0);
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      var tabs = getStudyTabList();
      return renderTimerBanner() +
        '<div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">' +
          '<div class="cd !p-3"><div class="text-[10px] font-extrabold uppercase text-slate-500">Today\'s Split</div><div class="text-xs font-extrabold mt-0.5">' + sch.split.out + 'm Out • ' + sch.split.rep + 'm Rep • ' + sch.split.inp + 'm Inp</div></div>' +
          '<button type="button" data-act="study-sub" data-sub="vocab" class="cd !p-3 text-left hover:border-purple-400"><div class="text-[10px] font-extrabold uppercase text-purple-700">A1–B2 Vocab</div><div class="text-xs font-extrabold mt-0.5">' + vMast + ' / 200 Mastered &rarr;</div></button>' +
          '<button type="button" data-act="study-sub" data-sub="lessons" class="cd !p-3 text-left hover:border-indigo-400"><div class="text-[10px] font-extrabold uppercase text-indigo-700">Sprachbausteine</div><div class="text-xs font-extrabold mt-0.5">' + sbU + '/110 Units &rarr;</div></button>' +
          '<button type="button" data-act="study-sub" data-sub="corrections" class="cd !p-3 text-left ' + (actCorrs ? '!border-rose-300 !bg-rose-50/40' : '') + '"><div class="text-[10px] font-extrabold uppercase text-rose-700">Corrections Vault</div><div class="text-xs font-extrabold mt-0.5">' + actCorrs + ' Active Repair &rarr;</div></button></div>' +
        '<div id="study-subbar" class="cd !p-2 flex flex-wrap gap-1.5">' + tabs.map(function (t) {
          var on = t[0] === st.studySubTab;
          return '<button type="button" data-act="study-sub" data-sub="' + t[0] + '" class="px-3 py-1.5 rounded-xl text-xs font-extrabold transition ' + (on ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200') + '">' + esc(t[1]) + '</button>';
        }).join('') + '</div>' +
        '<div id="study-stage">' + renderStudyStageHTML() + '</div>';
    };

    /* ---------------- TAB 4: EXERCISE ---------------- */
    var EX_MODES = [
      ['Crosstrainer + Power Tower',45,'Cardio + Strength','25m Zone 2 Crosstrainer + 20m Power Tower circuit (Pull-Ups, Dips, Push-Ups, Knee Raises).'],
      ['Power Tower Strength',45,'Upper Body & Core','5m warm-up + 5 supersets on Power Tower + 5m dead-hang decompression.'],
      ['Family Walk / Bike',40,'Outdoor Recovery','35–45m brisk walk/bike with wife, 12yo & 8yo boys, and stroller/carrier for 5m baby.'],
      ['Light Mobility / Crosstrainer',25,'Rough-Night Reset','10m easy spin + 15m thoracic, hip flexor & shoulder mobility.']
    ];
    function exLog(d, cfg) {
      if (!TELC.state.exerciseLogs[d.id]) TELC.state.exerciseLogs[d.id] = { sleep:4, mode:cfg.exerciseMode||EX_MODES[0][0], min:Number(cfg.exerciseMin)||45, rpe:'Moderate', pullups:0, dips:0, pushups:0, core:0, notes:'', logged:false };
      return TELC.state.exerciseLogs[d.id];
    }
    TELC.views.exercise = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d), lg = exLog(d, cfg), done = !!((st.dayHabits[d.id] && st.dayHabits[d.id].fitness) || lg.logged);
      var totW = 0, totReps = 0;
      Object.keys(Object.assign({}, st.dayHabits||{}, st.exerciseLogs||{})).forEach(function (k) {
        var l = st.exerciseLogs && st.exerciseLogs[k];
        if ((st.dayHabits && st.dayHabits[k] && st.dayHabits[k].fitness) || (l && l.logged)) totW++;
        if (l) totReps += (Number(l.pullups)||0)+(Number(l.dips)||0)+(Number(l.pushups)||0)+(Number(l.core)||0);
      });
      var mObj = EX_MODES.filter(function (m) { return m[0] === (cfg.exerciseMode||lg.mode); })[0] || EX_MODES[0];
      var defAdv = d.idx === 25 ? '🌿 Taper Friday: 25m easy outdoor walk + gentle mobility only so your nervous system stays fresh for exam morning!' : Number(lg.sleep) <= 2 ? '🌙 Low-Sleep Fatherhood Reset: Keep heart rate in easy Zone 1–2 for 20–25m; leave 3 reps in reserve on Power Tower.' : '⚡ High-Readiness Session: 4 crisp Power Tower rounds + 20m Zone 2 Crosstrainer flush for peak BDNF brain oxygenation!';
      return renderTimerBanner() +
        '<section class="cd space-y-3"><div class="flex flex-wrap justify-between items-start gap-2"><div><span class="tg bg-rose-100 text-rose-900">💪 42yo Dad Longevity • ' + totW + ' Workouts • ' + totReps + ' Total Reps</span><h2 class="text-lg font-extrabold mt-1">' + esc(mObj[0]) + ' (' + lg.min + 'm)</h2><p class="text-xs text-slate-600">' + esc(mObj[3]) + '</p></div>' +
          '<div class="flex gap-2"><button type="button" data-act="start-timer" data-dur="' + lg.min + '" data-lbl="' + esc(mObj[0]) + '" class="bp">▶ ' + lg.min + 'm Timer</button><button type="button" data-act="ex-done" class="' + (done ? 'bp !bg-emerald-600' : 'bg') + '">' + (done ? '✓ Logged' : '✓ Log Workout') + '</button></div></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2">' + EX_MODES.map(function (m) { var on = m[0] === mObj[0]; return '<button type="button" data-act="ex-mode" data-mode="' + esc(m[0]) + '" data-min="' + m[1] + '" class="p-2.5 rounded-xl border text-left ' + (on ? 'border-rose-600 bg-rose-50' : 'bg-white border-slate-200') + '"><div class="text-[10px] font-extrabold text-rose-800">' + m[2] + ' • ' + m[1] + 'm</div><div class="text-xs font-extrabold mt-0.5">' + m[0] + '</div></button>'; }).join('') + '</div></section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-3 gap-3.5"><div class="lg:col-span-2 cd space-y-3"><div class="text-xs font-extrabold">Sleep &amp; Baby-Night Quality (1–5)</div><div class="flex gap-1.5">' + [1,2,3,4,5].map(function (n) { return '<button type="button" data-act="ex-sleep" data-v="' + n + '" class="flex-1 py-1.5 rounded-xl border text-xs font-extrabold ' + (Number(lg.sleep)===n ? 'bg-slate-900 text-white' : 'bg-white') + '">' + n + '/5</button>'; }).join('') + '</div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + [['pullups','Pull-Ups'],['dips','Dips'],['pushups','Push-Ups'],['core','Knee Raises']].map(function (r) {
            return '<div class="sc"><div class="text-[11px] font-extrabold">' + r[1] + '</div><div class="flex gap-1 mt-1"><button type="button" data-act="ex-rep" data-f="' + r[0] + '" data-d="-5" class="bg !px-2">-5</button><input type="number" data-ex-in="' + r[0] + '" value="' + (lg[r[0]]||0) + '" class="in text-center !px-1" /><button type="button" data-act="ex-rep" data-f="' + r[0] + '" data-d="5" class="br !px-2">+5</button></div></div>';
          }).join('') + '</div><textarea rows="2" data-ex-in="notes" placeholder="Session notes (Crosstrainer level, reps, walk)..." class="ta">' + esc(lg.notes||'') + '</textarea></div>' +
          '<div class="cd flex flex-col justify-between gap-3"><div class="space-y-2"><div class="flex justify-between items-center"><span class="tg bg-rose-100 text-rose-900">Smart Coach</span><button type="button" data-act="ex-adapt" class="bd">' + (TELC.isBusy('ex-ai') ? '⏳...' : '✨ Adapt') + '</button></div><div class="sc text-xs leading-relaxed whitespace-pre-wrap">' + esc(st.exerciseAdvice[d.id] || defAdv) + '</div></div>' +
          '<div><div class="text-xs font-extrabold mb-1.5">Daily Streak Grid</div><div class="grid grid-cols-9 gap-1">' + CORE.days.map(function (x) { var l = st.exerciseLogs[x.id], ok = !!((st.dayHabits[x.id]&&st.dayHabits[x.id].fitness)||(l&&l.logged)); return '<button type="button" data-act="jump-day-stay" data-dayid="' + x.id + '" class="h-8 rounded-lg border text-[11px] font-extrabold ' + (x.id===d.id?'ring-2 ring-indigo-500 ':'') + (ok?'bg-emerald-600 text-white':'bg-slate-50') + '">' + (x.isExamDay?'★':x.dayNum) + '</button>'; }).join('') + '</div></div></div></section>';
    };

    /* ---------------- TAB 5: FAMILY ---------------- */
    /* __V225_FAMILY_HUB_VIEW__ */
    /* __V226_LOC_GAMES_SETTINGS__ */
    var DEF_HOME_LOC = { city:'Bremen', district:'Burglesum', postalCountry:'28717, Germany', radius:'local_15km', transport:'Car + Stroller/Carrier', localNotes:'', lat:53.167, lon:8.733, resolvedLabel:'Burglesum, Bremen', updatedAt:0 };
    TELC.registerDefaults({ familyDailyPlans:{}, familyExtraTasks:{}, familyPinnedTasks:{}, familyComboHistory:{}, familyHomeLocation:DEF_HOME_LOC, familyBoardGames:[], familyComboFavorites:[] });

    var WX_LS_KEY = 'telc_local_weather_v1', _wxBusy = false, _lastRandGame = '';
    var RAD_LABELS = { walk_15m:'Walking / Stroller (15–20m)', local_15km:'Local Area (10–15 km)', region_40km:'Regional Outing (30–45 km)' };
    function wmoDesc(c) {
      var n = Number(c) || 0;
      if (n === 0) return '☀️ Clear'; if (n <= 3) return '⛅ Partly Cloudy'; if (n <= 48) return '🌫️ Foggy';
      if (n <= 57) return '🌦️ Drizzle'; if (n <= 67) return '🌧️ Rain'; if (n <= 77) return '❄️ Snow';
      if (n <= 82) return '🌦️ Rain Showers'; if (n <= 86) return '🌨️ Snow Showers'; return '⛈️ Stormy';
    }
    function getHomeLoc() { return Object.assign({}, DEF_HOME_LOC, (TELC.state && TELC.state.familyHomeLocation) || {}); }
    function getAreaLabel(loc) { var l = loc || getHomeLoc(); return [l.district, l.city].filter(Boolean).join(', ') || l.resolvedLabel || 'Local Area'; }
    function readWxCache() { try { var r = window.localStorage && window.localStorage.getItem(WX_LS_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
    function fetchLiveWeather(forceToast) {
      if (_wxBusy) return;
      var loc = getHomeLoc(), lat = Number(loc.lat) || 53.167, lon = Number(loc.lon) || 8.733;
      _wxBusy = true;
      var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(lat) + '&longitude=' + encodeURIComponent(lon) + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunset&timezone=auto&forecast_days=1';
      fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
        _wxBusy = false;
        var cur = d.current || {}, dy = d.daily || {}, t = Math.round(Number(cur.temperature_2m) || 0), fl = Math.round(Number(cur.apparent_temperature) || t);
        var hi = dy.temperature_2m_max ? Math.round(dy.temperature_2m_max[0]) : t, lo = dy.temperature_2m_min ? Math.round(dy.temperature_2m_min[0]) : t;
        var pop = dy.precipitation_probability_max ? Number(dy.precipitation_probability_max[0]) || 0 : 0, wnd = Math.round(Number(cur.wind_speed_10m) || 0);
        var sun = (dy.sunset && dy.sunset[0] && String(dy.sunset[0]).split('T')[1]) ? String(dy.sunset[0]).split('T')[1].slice(0, 5) : '';
        var cond = wmoDesc(cur.weather_code), wet = pop >= 45 || /Rain|Drizzle|Snow|Storm/i.test(cond);
        var snap = { ts:Date.now(), lat:lat, lon:lon, temp:t, feels:fl, hi:hi, lo:lo, pop:pop, wind:wnd, sunset:sun, cond:cond, wet:wet,
          badge:cond + ' ' + t + '°C (Max ' + hi + '° • Rain ' + pop + '%' + (sun ? ' • 🌇 ' + sun : '') + ')' };
        try { if (window.localStorage) window.localStorage.setItem(WX_LS_KEY, JSON.stringify(snap)); } catch (e) {}
        if (forceToast) TELC.showToast('🌦️ Local Weather Updated', getAreaLabel(loc) + ': ' + snap.badge, false);
        var ae = document.activeElement;
        if (!ae || (ae.tagName !== 'INPUT' && ae.tagName !== 'TEXTAREA')) { if (TELC.state.activeTab === 'family' || TELC.state.activeTab === 'settings') TELC.renderMain(); }
      }).catch(function () { _wxBusy = false; if (forceToast) TELC.showToast('Weather Offline', 'Could not reach Open-Meteo — check CSP or connection.', false); });
    }
    function getWeatherSnap(autoFetch) {
      var loc = getHomeLoc(), c = readWxCache();
      var fresh = c && Math.abs((c.lat||0) - (Number(loc.lat)||53.167)) < 0.05 && (Date.now() - (c.ts||0) < 2700000);
      if (!fresh && autoFetch !== false) setTimeout(function () { fetchLiveWeather(false); }, 60);
      return c;
    }
    function getBoardGames(onlyActive) {
      return (TELC.state.familyBoardGames || []).filter(function (g) { return g && !g.deleted && (!onlyActive || g.active !== false); });
    }
    function pickRandomBoardGame(prefDur, avoidName) {
      var act = getBoardGames(true); if (!act.length) return null;
      var pool = prefDur ? act.filter(function (g) { return Math.abs((Number(g.durTag)||35) - prefDur) <= 15; }) : [];
      if (!pool.length) pool = act;
      var nonRep = pool.filter(function (g) { return g.name !== (avoidName || _lastRandGame); });
      var chosen = (nonRep.length ? nonRep : pool)[Math.floor(Math.random() * (nonRep.length || pool.length))];
      if (chosen) _lastRandGame = chosen.name;
      return chosen;
    }
    function comboSig(type, text) { return String(type||'').toLowerCase() + '::' + String(text||'').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 90); }
    function getActiveFavorites() { return (TELC.state.familyComboFavorites || []).filter(function (f) { return f && !f.deleted; }); }

    TELC.FamLocGames = {
      RAD_LABELS:RAD_LABELS, getLoc:getHomeLoc, areaLabel:getAreaLabel, getWeather:getWeatherSnap, refreshWeather:fetchLiveWeather,
      getGames:getBoardGames, pickRandomGame:pickRandomBoardGame, sig:comboSig, getFavorites:getActiveFavorites, isWxBusy:function(){return _wxBusy;},
      promptContext: function () {
        var loc = getHomeLoc(), wx = getWeatherSnap(true), favs = getActiveFavorites().slice(0, 3);
        var parts = ['Home Area: ' + getAreaLabel(loc) + ' (' + (loc.postalCountry||'Germany') + '), Radius: ' + (RAD_LABELS[loc.radius]||loc.radius) + ', Transport: ' + (loc.transport||'Car/Walk')];
        if (loc.localNotes) parts.push('Favorite Nearby Spots: ' + loc.localNotes);
        if (wx) parts.push('Live Local Weather: ' + wx.badge + ', Wind ' + wx.wind + ' km/h (' + (wx.wet ? 'Wet/Cold — favor covered/indoor or brief rain-gear outing' : 'Good window for outdoor fresh air before ' + (wx.sunset||'dusk')) + ')');
        if (favs.length) parts.push('Family Favorites style: ' + favs.map(function (f) { return f.text.slice(0, 55); }).join(' | '));
        return parts.join(' | ');
      },
      renderSettingsPanel: function () {
        var loc = getHomeLoc(), wx = getWeatherSnap(true), games = getBoardGames(false), actCnt = getBoardGames(true).length;
        return '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">' +
          '<div class="cd space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-sm font-extrabold">📍 Home Location &amp; Live Weather</h3>' +
            '<span class="tg ' + (wx ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-950') + '">' + esc(wx ? (getAreaLabel(loc) + ' • ' + wx.badge) : (getAreaLabel(loc) + ' • Weather pending')) + '</span></div>' +
            '<p class="text-xs text-slate-500">Guides local surrounding-area outings, seasonal events, and weather-smart indoor/outdoor Family AI suggestions.</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">' +
              '<div><label class="font-bold block mb-1">City / Town</label><input id="fl-city" type="text" value="' + esc(loc.city) + '" placeholder="Bremen" class="in" /></div>' +
              '<div><label class="font-bold block mb-1">District / Area</label><input id="fl-dist" type="text" value="' + esc(loc.district) + '" placeholder="Burglesum" class="in" /></div>' +
              '<div><label class="font-bold block mb-1">Postal &amp; Country</label><input id="fl-post" type="text" value="' + esc(loc.postalCountry) + '" placeholder="28717, Germany" class="in" /></div></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">' +
              '<div><label class="font-bold block mb-1">Surrounding Radius</label><select id="fl-rad" class="sl w-full">' + Object.keys(RAD_LABELS).map(function (k) { return '<option value="' + k + '" ' + (loc.radius === k ? 'selected' : '') + '>' + esc(RAD_LABELS[k]) + '</option>'; }).join('') + '</select></div>' +
              '<div><label class="font-bold block mb-1">Transport &amp; Baby Gear</label><input id="fl-trans" type="text" value="' + esc(loc.transport) + '" placeholder="Car, Walk, Stroller / Carrier" class="in" /></div></div>' +
            '<div class="text-xs"><label class="font-bold block mb-1">Favorite Nearby Parks, Pools, Woods or Family Spots (Optional)</label><input id="fl-notes" type="text" value="' + esc(loc.localNotes) + '" placeholder="e.g., Knoops Park, Lesum riverfront, local library, indoor pool..." class="in" /></div>' +
            '<div class="flex flex-wrap justify-between items-center gap-2 pt-1"><span class="text-[11px] font-mono text-slate-400">Coords: ' + Number(loc.lat||0).toFixed(3) + ', ' + Number(loc.lon||0).toFixed(3) + '</span>' +
              '<div class="flex gap-1.5"><button type="button" data-act="fl-wx-refresh" class="bg">🔄 Weather</button><button type="button" data-act="fl-save-loc" class="bp">💾 Save Location &amp; Sync Weather</button></div></div></div>' +
          '<div class="cd space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-sm font-extrabold">🎲 Our Family Board Games Shelf (' + actCnt + '/' + games.length + ' Active)</h3>' +
            (!games.length ? '<button type="button" data-act="fl-bg-seed" class="ba !py-1 !px-2.5 !text-[11px]">✨ + Load 8 Classics</button>' : '') + '</div>' +
            '<p class="text-xs text-slate-500">Add one game or paste a comma-separated list (e.g., <em>Uno, Catan, Ticket to Ride, Dobble</em>). Used by <strong>🎲 Board Games</strong> (manual or random) and <strong>✨ Surprise Mix</strong>!</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-4 gap-1.5 text-xs">' +
              '<input id="fl-bg-name" type="text" placeholder="Game name (or comma-separated list)..." class="in sm:col-span-2" />' +
              '<select id="fl-bg-dur" class="sl"><option value="20">⚡ 15–20m</option><option value="35" selected>⏱️ 30–45m</option><option value="60">🌟 60m+</option></select>' +
              '<select id="fl-bg-vibe" class="sl">' + ['Family','Strategy','Quick / Card','Co-op / Team','Kids + Parents'].map(function (v) { return '<option value="' + v + '">' + v + '</option>'; }).join('') + '</select></div>' +
            '<div class="flex justify-between items-center"><button type="button" data-act="nav" data-tab="family" class="bg !py-1 !px-2.5 !text-[11px]">👨‍👩‍👦‍👦 Go to Family Tab →</button><button type="button" data-act="fl-bg-add" class="bp">+ Add to Shelf</button></div>' +
            '<div class="space-y-1.5 max-h-64 overflow-y-auto">' + (games.length ? games.map(function (g) {
              var on = g.active !== false;
              return '<div class="sc !p-2 flex items-center justify-between gap-2 text-xs ' + (on ? '' : 'opacity-55') + '"><div class="min-w-0 truncate"><button type="button" data-act="fl-bg-tog" data-id="' + esc(g.id) + '" class="mr-1.5 font-extrabold ' + (on ? 'text-emerald-700' : 'text-slate-400') + '" title="Toggle active in random picker">' + (on ? '✓' : '○') + '</button><strong>' + esc(g.name) + '</strong> <span class="tg bg-slate-100 text-slate-700 ml-1">' + (g.durTag||35) + 'm • ' + esc(g.vibe||'Family') + '</span></div><button type="button" data-act="fl-bg-del" data-id="' + esc(g.id) + '" class="bg !py-0.5 !px-2 !text-[11px] !text-rose-700 shrink-0" title="Remove game">🗑️</button></div>';
            }).join('') : '<div class="sc text-xs text-slate-400 text-center py-5">Your shelf is empty — type/paste your games above or tap ✨ + Load 8 Classics!</div>') + '</div></div></div>';
      }
    };

    var FAM_META = [
      { key:'wife', short:'Wife', title:'💍 Wife — Marriage & Relief', badge:'First Ministry', role:'Wife & mother of 3 boys (needs practical load-lifting, uninterrupted rest break, and warm marriage connection)',
        sets:[
          [['Warm morning check-in & prayer together','Give her a 30–45m uninterrupted break (take all 3 boys)','Unhurried evening catch-up (phones away)'],'Ask her: "What is one thing I can take completely off your plate before dinner?"'],
          [['Bring her a warm coffee/tea & specific word of gratitude','Handle kitchen reset + afternoon boys pickup/play solo','15m couch debrief listening without problem-solving'],'Send her a midday encouraging message thanking her for one unseen sacrifice today.'],
          [['Pray specifically for her energy & peace this morning','Take the 5m baby + older boys out for 35m fresh air so she rests','Plan a cozy post-bedtime tea or dessert together'],'Ask: "How can I protect 30 quiet minutes just for you this afternoon?"'],
          [['Morning hug & check how she slept with the baby','Own bedtime prep & teeth/pajamas for the 12yo & 8yo','Share 3 things you admire about her motherhood tonight'],'Leave a handwritten sticky note of encouragement where she will spot it.'],
          [['Check schedule together over breakfast so there are zero surprises','Run a 40m Mom-Relief block (all 3 boys with Dad)','Close the evening with a calm 5-minute marriage prayer'],'Ask her what would make tomorrow feel lighter for her.']
        ] },
      { key:'son12', short:'12yo Son', title:'👦 12-Year-Old Son', badge:'12 Years', role:'12-year-old pre-teen son (thrives on respect, strategy games, fitness/Power Tower challenges, real conversation, and character affirmation)',
        sets:[
          [['1-on-1 eye-level conversation about his current interests','Strategy game, walk, or Power Tower set together','Specific affirmation of his character & maturity'],'Invite him for 10m on the Power Tower or a brisk walk and ask his opinion on weekend plans.'],
          [['Ask what he is building, reading, or figuring out today','Friendly pull-up / push-up or logic challenge together','Thank him specifically for setting a strong example for his brothers'],'Let him teach or explain a tactic/topic he knows well while you listen with full attention.'],
          [['15m 1-on-1 hot drink or evening chat without little-brother interruptions','Collaborate on a practical household/tech mini-project','Speak blessing over his growing wisdom & leadership at bedtime'],'Ask him: "What was the best or funniest part of your day?"'],
          [['Quick chess/card round or outdoor ball/bike session','Ask his advice on a family outing or meal idea','Affirm his patience and kindness around the 5-month-old'],'Challenge him to a 2-round Power Tower + plank finisher together after your workout.'],
          [['Check in on his friendships, goals, or questions eye-to-eye','Team up together to build or cook something fun','Remind him how proud you are to be his dad'],'Give him real ownership in choosing tonight\'s family game or walk route.']
        ] },
      { key:'son8', short:'8yo Son', title:'👦 8-Year-Old Son', badge:'8 Years', role:'8-year-old son (high imagination, active hands-on play, Lego/building, park adventure, curious questions, humor, and big warmth)',
        sets:[
          [['20m undivided active play, Lego/building, or park adventure','Storytelling, riddle, or curious Q&A together','Big hug, laughter & bedtime blessing'],'Give undivided enthusiasm for 20 focused minutes of hands-on play right after afternoon study.'],
          [['Build a custom Lego/craft challenge or indoor obstacle course','Ask him 2 curious "would you rather" or adventure questions','Read or invent a 5-minute cliffhanger story at bedtime'],'Let him lead the game rules for 20 minutes while you play wholeheartedly on his level.'],
          [['Outdoor sprint, ball game, or nature/neighborhood treasure walk','Draw, build, or experiment with something hands-on together','Affirm his creativity, joy & big heart before sleep'],'Start a 15-minute speed-build challenge where you each build a creation and swap stories.'],
          [['Play his favorite board/card game or floor game together','Listen eagerly to his latest story, joke, or discovery','Warm shoulder squeeze, wrestle/laugh & nighttime prayer'],'Ask him to invent a fun challenge for the whole family before dinner.'],
          [['Team up as "assistant chef" or helper on a fun task','20m energetic outdoor or living-room movement game','Tell him one specific moment today when he made you smile'],'Hide a small clue/riddle leading to a 20-minute Dad-and-8yo play mission.']
        ] },
      { key:'baby5m', short:'5m Baby', title:'👶 5-Month-Old Baby Boy', badge:'5 Months', role:'5-month-old baby boy (sensory bonding, tummy time, carrier/stroller fresh air, songs/smiles, and hands-on diaper/soothing relief for Mom)',
        sets:[
          [['Carrier or stroller fresh-air walk so Mom rests','Tummy-time floor play with smiles, voices & songs','Hands-on diaper / burping / soothing relief shift'],'Pop him in the carrier/stroller for a 25m walk so Mom gets quiet rest while you get fresh air.'],
          [['15m unhurried floor play: eye contact, gentle songs & grasping toys','Take the post-feed burping, diaper & cuddle shift solo','Evening calm carry & gentle lullaby/blessing before crib'],'Get down at eye level on the playmat for 10 slow minutes of smiles and baby chatter.'],
          [['Front-carrier house tour or outdoor walk talking calmly to him','Sensory play with soft textures, mirror, or gentle rhythm','Handle evening bath/pajama/diaper prep to free up Mom'],'Hold him close in the carrier while doing a calm walk so Mom enjoys total quiet.'],
          [['Morning cuddles & cheerful songs right after wake/feed','Supervised older-brothers + baby giggle moment on the rug','Own two full diaper & soothing transitions proactively today'],'Sing a simple German or English song softly while walking him around the room.'],
          [['Stroller or carrier fresh-air loop in daylight','Supported sitting / tummy-time reach game on the mat','Quiet evening rock & prayer of gratitude over his life'],'Take him right after afternoon study so your wife gets an immediate exhale.']
        ] }
    ];

    /* __V226_FAMILY_COMBO_UI__ */
    var COMBO_TYPES = [
      ['mom_relief', '☕ Mom-Relief (Dad + 3 Boys)', 'Dad takes 12y, 8y & 5m baby so Wife gets uninterrupted quiet rest'],
      ['local_area', '🗺️ Local Area / Outing',       'Weather-smart nearby outing, park, venue, or seasonal local happening'],
      ['board_game', '🎲 Board Games',               'Play a random or manually chosen board game from our family shelf'],
      ['surprise',   '✨ Surprise Mix',              'Weather-smart surprise + a randomised board game option from our shelf'],
      ['indoor',     '🏠 Cozy Indoor',               'Warm indoor game, fort, or living-room challenge'],
      ['outdoor',    '🌲 Outdoor / Fresh Air',       'Walk, park adventure, or outdoor explore with stroller/carrier'],
      ['build',      '🛠️ Build & Creative',          'Lego, engineering challenge, craft, or kitchen project'],
      ['faith_story','📖 Faith & Story',             'Gratitude game, character story, or family encouragement']
    ];
    var COMBO_DURS = [[20,'⚡ 15–20m'],[35,'⏱️ 30–45m'],[60,'🌟 60m+ Outing']];
    var famUi = { cType:'mom_relief', cDur:35, cIdx:{}, drafts:{}, autoTried:{}, bgPick:'random',
      ownOpen:false, ownText:'', ownStar:false, editId:'', libOpen:false, libTab:'fav', libType:'ALL', libQ:'', favNoteId:'', delAskId:'' };

    function dayHash(iso) { var s = String(iso || ''), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
    function getMemberPlan(d, mObj, mIdx) {
      var dp = TELC.state.familyDailyPlans && TELC.state.familyDailyPlans[d.id], aiM = dp && dp.members && dp.members[mObj.key];
      var rot = mObj.sets[(dayHash(d.id) + mIdx) % mObj.sets.length];
      return { tasks:(aiM && Array.isArray(aiM.tasks) && aiM.tasks.length >= 3) ? aiM.tasks.slice(0, 3) : rot[0],
        idea:(aiM && aiM.idea) ? aiM.idea : rot[1], isAi:Boolean(aiM && Array.isArray(aiM.tasks) && aiM.tasks.length) };
    }
    function getComboList(d) {
      var raw = (TELC.state.familyComboHistory && TELC.state.familyComboHistory[d.id]) || [];
      var list = raw.filter(function (x) { return x && !x.deleted; });
      if (!list.length && !raw.length && TELC.state.familyIdea && TELC.state.familyIdea[d.id]) {
        return [{ id:'legacy_' + d.id, dayId:d.id, type:'mom_relief', dur:30, text:TELC.state.familyIdea[d.id], meta:'', src:'ai' }];
      }
      return list;
    }
    function getAllHistory() {
      var map = TELC.state.familyComboHistory || {}, out = [];
      Object.keys(map).sort().reverse().forEach(function (dId) {
        (map[dId] || []).forEach(function (it) { if (it && !it.deleted && it.text) out.push(Object.assign({ dayId:dId }, it)); });
      });
      return out;
    }
    function findFav(type, text) {
      var FL = TELC.FamLocGames, s = FL ? FL.sig(type, text) : (type + '::' + text);
      return (FL ? FL.getFavorites() : []).filter(function (f) { return f.sig === s; })[0] || null;
    }
    function typeLabel(k) { var h = COMBO_TYPES.filter(function (t) { return t[0] === k; })[0]; return h ? h[1] : '🎯 Family Activity'; }
    TELC._famHub = { FAM_META:FAM_META, COMBO_TYPES:COMBO_TYPES, COMBO_DURS:COMBO_DURS, ui:famUi, dayHash:dayHash,
      getMemberPlan:getMemberPlan, getComboList:getComboList, getAllHistory:getAllHistory, findFav:findFav, typeLabel:typeLabel };

    TELC.views.family = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d), FL = TELC.FamLocGames;
      var fChk = st.familyChecks[d.id] || {}, pNotes = st.familyPersonNotes[d.id] || {}, done = !!(st.dayHabits[d.id] && st.dayHabits[d.id].family);
      var dayPlan = st.familyDailyPlans && st.familyDailyPlans[d.id], extDay = (st.familyExtraTasks && st.familyExtraTasks[d.id]) || {}, hid = extDay.hiddenBase || {};
      var pinnedAll = st.familyPinnedTasks || {}, autoOn = Boolean(TELC.aiCfg && TELC.aiCfg.famAutoAi);
      var loc = FL ? FL.getLoc() : {}, areaLbl = FL ? FL.areaLabel(loc) : 'Local Area', wx = FL ? FL.getWeather(true) : null;
      var actGames = FL ? FL.getGames(true) : [], allGames = FL ? FL.getGames(false) : [], favs = FL ? FL.getFavorites() : [], allHist = getAllHistory();

      if (autoOn && TELC.hasPersonalKey && TELC.hasPersonalKey() && !dayPlan && !famUi.autoTried[d.id] && !TELC.isBusy('fam-daily-plan')) {
        famUi.autoTried[d.id] = true;
        setTimeout(function () { if (TELC.actions['fam-ai-daily']) TELC.actions['fam-ai-daily'](null, null, true); }, 90);
      }

      var totTasks = 0, doneTasks = 0;
      var cardsHtml = FAM_META.map(function (m, mIdx) {
        var mk = m.key, plan = getMemberPlan(d, m, mIdx), pins = pinnedAll[mk] || [], extras = extDay[mk] || [], rows = [];
        pins.forEach(function (p) {
          if (!p || p.deleted) return;
          var on = !!fChk[p.id]; totTasks++; if (on) doneTasks++;
          rows.push('<div class="flex items-start justify-between gap-1.5 py-0.5"><label class="flex items-start gap-2 text-xs cursor-pointer flex-1 min-w-0"><input type="checkbox" data-fchk="' + esc(p.id) + '" ' + (on ? 'checked' : '') + ' class="mt-0.5" /><span class="' + (on ? 'line-through text-slate-400' : 'font-medium') + '">' + esc(p.text) + ' <span class="tg bg-amber-100 text-amber-950 !text-[9px]">📌 Daily</span></span></label><button type="button" data-act="fam-unpin" data-m="' + mk + '" data-id="' + esc(p.id) + '" class="text-[10px] text-slate-400 hover:text-rose-600 px-1" title="Unpin">&times;</button></div>');
        });
        plan.tasks.forEach(function (c, i) {
          var ck = mk + '_' + i; if (hid[ck]) return;
          var on = !!fChk[ck]; totTasks++; if (on) doneTasks++;
          rows.push('<div class="flex items-start justify-between gap-1.5 py-0.5"><label class="flex items-start gap-2 text-xs cursor-pointer flex-1 min-w-0"><input type="checkbox" data-fchk="' + ck + '" ' + (on ? 'checked' : '') + ' class="mt-0.5" /><span class="' + (on ? 'line-through text-slate-400' : '') + '">' + esc(c) + (plan.isAi ? ' <span class="text-[10px] text-indigo-600 font-bold">✨</span>' : '') + '</span></label><div class="flex items-center gap-0.5 shrink-0"><button type="button" data-act="fam-pin-text" data-m="' + mk + '" data-txt="' + esc(c) + '" class="text-[10px] text-slate-400 hover:text-amber-700 px-1" title="Pin daily">📌</button>' + (!on ? '<button type="button" data-act="fam-hide-base" data-ck="' + ck + '" class="text-[10px] text-slate-400 hover:text-rose-600 px-1" title="Dismiss today">&times;</button>' : '') + '</div></div>');
        });
        extras.forEach(function (it) {
          if (!it || it.deleted) return;
          var on = !!fChk[it.id]; totTasks++; if (on) doneTasks++;
          var bdg = it.src === 'ai' ? '<span class="tg bg-indigo-100 text-indigo-800 !text-[9px]">✨ AI</span>' : '<span class="tg bg-teal-100 text-teal-900 !text-[9px]">✍️ Custom</span>';
          rows.push('<div class="flex items-start justify-between gap-1.5 py-0.5"><label class="flex items-start gap-2 text-xs cursor-pointer flex-1 min-w-0"><input type="checkbox" data-fchk="' + esc(it.id) + '" ' + (on ? 'checked' : '') + ' class="mt-0.5" /><span class="' + (on ? 'line-through text-slate-400' : 'font-medium') + '">' + esc(it.text) + ' ' + bdg + '</span></label><div class="flex items-center gap-0.5 shrink-0"><button type="button" data-act="fam-pin-text" data-m="' + mk + '" data-txt="' + esc(it.text) + '" class="text-[10px] text-slate-400 hover:text-amber-700 px-1" title="Pin daily">📌</button><button type="button" data-act="fam-del-task" data-m="' + mk + '" data-id="' + esc(it.id) + '" class="text-[10px] text-slate-400 hover:text-rose-600 px-1" title="Remove">&times;</button></div></div>');
        });
        return '<div class="cd space-y-2"><div class="flex flex-wrap justify-between items-center gap-1.5"><div class="flex items-center gap-1.5"><h3 class="text-sm font-extrabold">' + m.title + '</h3><span class="tg bg-teal-50 text-teal-900 border border-teal-200">' + m.badge + '</span></div><button type="button" data-act="fam-mem-ai" data-m="' + mk + '" class="bg !py-1 !px-2.5 !text-[11px] !border-indigo-200 !text-indigo-800">' + (TELC.isBusy('fam-mem-' + mk) ? '⏳ Adding...' : '✨ + AI Activity') + '</button></div><div class="sc space-y-0.5">' + (rows.length ? rows.join('') : '<div class="text-xs text-slate-400 py-1">No tasks active — tap ✨ + AI Activity or add below.</div>') + '</div><div class="flex gap-1.5"><input type="text" data-fam-draft="' + mk + '" value="' + esc(famUi.drafts[mk] || '') + '" placeholder="Add own activity/task for ' + esc(m.short) + '..." class="in flex-1" /><button type="button" data-act="fam-add-task" data-m="' + mk + '" class="bp !py-1 !px-2.5 shrink-0">+ Add</button></div><div class="text-[11px] text-teal-950 bg-teal-50/70 p-2 rounded-xl"><strong>💡 Spotlight:</strong> ' + esc(plan.idea) + '</div><input type="text" data-fpnote="' + mk + '" value="' + esc(pNotes[mk]||'') + '" placeholder="Personal note, interest, or prayer for ' + esc(m.short) + '..." class="in" /></div>';
      }).join('');

      var combos = getComboList(d), cPos = Math.max(0, Math.min(combos.length - 1, Number(famUi.cIdx[d.id]) || 0)), curCombo = combos[cPos] || null;
      var curFav = curCombo ? findFav(curCombo.type, curCombo.text) : null;
      var bgBar = famUi.cType !== 'board_game' ? '' : '<div class="p-2 rounded-xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1.5 flex-1 min-w-[210px]"><span class="font-extrabold text-indigo-950">🎲 Shelf Picker:</span>' +
        '<select id="fam-bg-sel" data-fam-bgsel="1" class="sl flex-1 min-w-[170px]"><option value="random" ' + (famUi.bgPick === 'random' ? 'selected' : '') + '>🎲 Pick Random Game from Our Shelf (' + actGames.length + ' active)</option>' +
        actGames.map(function (g) { return '<option value="' + esc(g.id) + '" ' + (famUi.bgPick === g.id ? 'selected' : '') + '>🎯 ' + esc(g.name) + ' (' + (g.durTag||35) + 'm • ' + esc(g.vibe||'Family') + ')</option>'; }).join('') + '</select></div>' +
        '<div class="flex flex-wrap items-center gap-1"><button type="button" data-act="fam-bg-play-now" class="bd !py-1 !px-2.5 !text-[11px]" title="Start without waiting for AI">▶ Play Now</button><button type="button" data-act="fl-open-settings" class="bg !py-1 !px-2.5 !text-[11px]">⚙️ Manage Shelf (' + allGames.length + ')</button></div></div>';

      var ownBar = !famUi.ownOpen ? '' : '<div class="p-2.5 rounded-xl bg-teal-50/80 border border-teal-300 space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-teal-950">' + (famUi.editId ? '✏️ Edit Combined Activity' : ('✍️ Add Own Combined Idea (' + esc(typeLabel(famUi.cType)) + ' • ' + famUi.cDur + 'm)')) + '</span>' +
        '<label class="inline-flex items-center gap-1.5 font-bold text-amber-950 cursor-pointer"><input type="checkbox" data-fam-ownstar="1" ' + (famUi.ownStar ? 'checked' : '') + ' /> ⭐ Also save to "Do Again"</label></div>' +
        '<textarea id="fam-own-ta" data-fam-ownta="1" rows="2" placeholder="Write your own family outing, game twist, or Dad + 3 boys mission..." class="ta">' + esc(famUi.ownText || '') + '</textarea>' +
        '<div class="flex justify-end gap-1.5"><button type="button" data-act="fam-own-cancel" class="bg !py-1 !px-2.5">Cancel</button><button type="button" data-act="fam-own-save" class="bp !py-1 !px-3">💾 Save Activity</button></div></div>';

      var qLow = String(famUi.libQ || '').trim().toLowerCase(), tFlt = famUi.libType || 'ALL';
      var libList = (famUi.libTab === 'fav' ? favs : allHist).filter(function (it) {
        if (tFlt !== 'ALL' && it.type !== tFlt) return false;
        if (qLow && ((it.text||'') + ' ' + (it.note||'') + ' ' + (it.gameName||'')).toLowerCase().indexOf(qLow) === -1) return false;
        return true;
      });
      var libDrawer = !famUi.libOpen ? '' : '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-300 space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap gap-1">' +
          '<button type="button" data-act="fam-lib-tab" data-tab="fav" class="' + (famUi.libTab === 'fav' ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">⭐ Do Again Favorites (' + favs.length + ')</button>' +
          '<button type="button" data-act="fam-lib-tab" data-tab="hist" class="' + (famUi.libTab === 'hist' ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">📜 Past History (' + allHist.length + ')</button></div>' +
          '<div class="flex flex-wrap items-center gap-1.5"><select data-fam-lib-type="1" class="sl !py-1 !px-2 !text-[11px]"><option value="ALL">All Types</option>' + COMBO_TYPES.map(function (t) { return '<option value="' + t[0] + '" ' + (tFlt === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') + '</select>' +
          '<input type="text" data-fam-lib-q="1" value="' + esc(famUi.libQ) + '" placeholder="Search saved ideas..." class="in !w-40 !py-1" /></div></div>' +
        '<div class="space-y-1.5 max-h-64 overflow-y-auto">' + (libList.length ? libList.slice(0, 40).map(function (it) {
          var isFavTab = (famUi.libTab === 'fav'), fMatch = isFavTab ? it : findFav(it.type, it.text);
          var noteOpen = isFavTab && famUi.favNoteId === it.id;
          var delControls = (!isFavTab && famUi.delAskId === it.id)
            ? '<button type="button" data-act="fam-hist-del-yes" data-day="' + esc(it.dayId) + '" data-id="' + esc(it.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Confirm</button><button type="button" data-act="fam-hist-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button>'
            : (!isFavTab ? '<button type="button" data-act="fam-hist-del-ask" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px] !text-rose-700" title="Delete">🗑️</button>' : '');
          return '<div class="sc !bg-white !p-2.5 space-y-1"><div class="flex flex-wrap items-center justify-between gap-1.5"><div class="flex flex-wrap items-center gap-1">' +
            '<span class="tg bg-amber-100 text-amber-950">' + esc(typeLabel(it.type)) + ' • ' + (it.dur||35) + 'm</span>' +
            (it.src === 'user' ? '<span class="tg bg-teal-100 text-teal-900">✍️ Custom</span>' : '') +
            (isFavTab ? '<span class="tg bg-emerald-100 text-emerald-900">Done ' + (it.timesDone||1) + '× • Last: ' + esc(it.lastDoneDate||'—') + '</span>' : '<span class="text-[11px] font-mono text-slate-400">' + esc(it.dayId||'') + '</span>') + '</div>' +
            '<div class="flex flex-wrap items-center gap-1"><button type="button" data-act="fam-do-today" data-kind="' + (isFavTab ? 'fav' : 'hist') + '" data-id="' + esc(it.id) + '" data-day="' + esc(it.dayId||'') + '" class="bp !py-0.5 !px-2 !text-[11px]">🚀 Do Today</button>' +
            (isFavTab ? '<button type="button" data-act="fam-fav-note-tog" data-fid="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[10px]">✏️ Tip</button><button type="button" data-act="fam-fav-unstar" data-fid="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-amber-900" title="Remove from Do Again">⭐ Unstar</button>'
                      : '<button type="button" data-act="fam-fav-tog" data-day="' + esc(it.dayId||'') + '" data-id="' + esc(it.id) + '" class="' + (fMatch ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[10px]">' + (fMatch ? '⭐ Starred' : '☆ Do Again') + '</button>' + delControls) + '</div></div>' +
            '<div class="text-slate-800 whitespace-pre-wrap leading-relaxed">' + esc(it.text) + '</div>' +
            (it.note ? '<div class="text-[11px] text-amber-950 bg-amber-50/80 border border-amber-200 rounded-lg px-2 py-1"><strong>💡 Family Tip:</strong> ' + esc(it.note) + '</div>' : '') +
            (noteOpen ? '<div class="flex gap-1.5 pt-1"><input id="fam-fav-note-in" type="text" value="' + esc(it.note||'') + '" placeholder="Why we loved it / house rule or tip for next time..." class="in flex-1" /><button type="button" data-act="fam-fav-note-save" data-fid="' + esc(it.id) + '" class="bp !py-1 !px-2.5">Save</button></div>' : '') + '</div>';
        }).join('') : '<div class="text-center text-slate-400 py-4">' + (famUi.libTab === 'fav' ? 'Star any great combined activity with "☆ Do Again" to build your permanent family favorites shelf!' : 'No past combined activities match this filter yet.') + '</div>') + '</div></div>';

      var mems = CORE.days.map(function (x) { var t = st.dayNotes[x.id] && st.dayNotes[x.id].familyWin; return t ? { d:x, t:t } : null; }).filter(Boolean);

      return renderTimerBanner() +
        '<section class="cd bg-gradient-to-br from-teal-50/80 via-white to-amber-50/40 !border-teal-200 space-y-3">' +
          '<div class="flex flex-wrap justify-between items-start gap-2"><div><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-teal-100 text-teal-900">👨‍👩‍👦‍👦 Wife &amp; 3 Sons (12y, 8y, 5m) • ' + (cfg.familyMin||150) + 'm</span><span class="tg bg-emerald-100 text-emerald-900">✓ ' + doneTasks + '/' + totTasks + ' Tasks</span>' +
            '<button type="button" data-act="fl-open-settings" class="tg bg-sky-100 text-sky-950 border border-sky-200 cursor-pointer hover:bg-sky-200" title="Edit Home Location &amp; Board Games in Settings">📍 ' + esc(areaLbl) + (wx ? ' • ' + esc(wx.badge) : '') + '</button>' +
            '<button type="button" data-act="fl-wx-refresh" class="px-1.5 py-0.5 rounded-full border border-sky-200 bg-white text-[10px] font-bold" title="Refresh local weather">🔄</button>' +
            (dayPlan ? '<span class="tg bg-indigo-100 text-indigo-900">✨ AI Plan' + (dayPlan.aiMeta ? ' • ' + esc(dayPlan.aiMeta) : '') + '</span>' : '') + '</div>' +
            '<h2 class="text-lg font-extrabold mt-1">Intentional Marriage &amp; Fatherhood Stewardship</h2></div>' +
            '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="fam-ai-daily" class="bp">' + (TELC.isBusy('fam-daily-plan') ? '⏳ Personalising...' : '✨ AI Refresh 4 Cards') + '</button><button type="button" data-act="fam-tog-auto-ai" class="' + (autoOn ? 'bd' : 'bg') + ' !py-1.5 !px-2.5 !text-[11px]">' + (autoOn ? '⚡ Auto-AI: ON' : '⚡ Auto-AI: OFF') + '</button><button type="button" data-act="rough-night" class="ba">🌙 Rough Night</button><button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" class="bd">▶ 45m</button><button type="button" data-act="toggle-habit" data-hk="family" class="' + (done ? 'bp !bg-emerald-600' : 'bg') + '">' + (done ? '✓ Complete' : 'Mark Complete') + '</button></div></div>' +
          '<div class="sc !bg-white/90 !border-teal-200 space-y-2">' +
            '<div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-extrabold text-slate-800">🎯 Combined Family &amp; Multi-Boy Activity Generator</span>' +
              '<div class="flex flex-wrap items-center gap-1">' + COMBO_DURS.map(function (dr) { return '<button type="button" data-act="fam-combo-dur" data-dur="' + dr[0] + '" class="' + (famUi.cDur === dr[0] ? 'bd' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + dr[1] + '</button>'; }).join('') +
              '<button type="button" data-act="fam-own-tog" class="' + (famUi.ownOpen ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">✍️ + Own Idea</button>' +
              '<button type="button" data-act="fam-lib-tog" class="' + (famUi.libOpen ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">⭐ Do Again (' + favs.length + ') &amp; 📜 (' + allHist.length + ')</button>' +
              '<button type="button" data-act="fam-idea" class="bp !py-1 !px-3">' + (TELC.isBusy('fam-ai') ? '⏳ Generating...' : '✨ Generate Combined Activity') + '</button></div></div>' +
            '<div class="flex flex-wrap gap-1 m-rail">' + COMBO_TYPES.map(function (tp) { return '<button type="button" data-act="fam-combo-type" data-t="' + tp[0] + '" class="' + (famUi.cType === tp[0] ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + tp[1] + '</button>'; }).join('') + '</div>' +
            bgBar + ownBar +
            (!curCombo ? '' : '<div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-300 space-y-2 text-xs"><div class="flex flex-wrap items-center justify-between gap-1.5"><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-amber-200 text-amber-950">' + esc(typeLabel(curCombo.type)) + ' • ' + (curCombo.dur||35) + 'm</span>' +
              (curCombo.src === 'user' ? '<span class="tg bg-teal-100 text-teal-900">✍️ Custom</span>' : curCombo.meta ? '<span class="tg bg-indigo-100 text-indigo-800">✨ ' + esc(curCombo.meta) + '</span>' : '') +
              (curFav ? '<span class="tg bg-emerald-100 text-emerald-900">Done ' + (curFav.timesDone||1) + '×</span>' : '') + '</div>' +
              '<div class="flex flex-wrap items-center gap-1">' +
                (combos.length > 1 ? '<button type="button" data-act="fam-combo-nav" data-d="-1" class="bg !py-0.5 !px-2 !text-[11px]">◀</button><span class="text-[11px] font-bold px-1">' + (cPos + 1) + '/' + combos.length + '</span><button type="button" data-act="fam-combo-nav" data-d="1" class="bg !py-0.5 !px-2 !text-[11px]">▶</button>' : '') +
                '<button type="button" data-act="fam-fav-tog" data-day="' + esc(d.id) + '" data-id="' + esc(curCombo.id) + '" class="' + (curFav ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + (curFav ? '⭐ Saved to Do Again' : '☆ Do Again') + '</button>' +
                (curCombo.type === 'board_game' ? '<button type="button" data-act="fam-bg-reroll" class="bg !py-0.5 !px-2 !text-[11px]" title="Pick a different random game">🎲 Re-Roll</button>' : '') +
                '<button type="button" data-act="fam-combo-edit" data-idx="' + cPos + '" class="bg !py-0.5 !px-2 !text-[11px]" title="Edit text">✏️</button>' +
                '<button type="button" data-act="start-timer" data-dur="' + (curCombo.dur||35) + '" data-lbl="' + esc(typeLabel(curCombo.type)) + '" class="bd !py-0.5 !px-2.5 !text-[11px]">▶ ' + (curCombo.dur||35) + 'm Timer</button>' +
                '<button type="button" data-act="fam-combo-push" data-idx="' + cPos + '" class="bp !py-0.5 !px-2.5 !text-[11px]">➕ Add to Checklists</button></div></div>' +
              '<div class="text-slate-800 leading-relaxed whitespace-pre-wrap">' + esc(curCombo.text) + '</div>' +
              (curFav && curFav.note ? '<div class="text-[11px] text-amber-950 bg-white/80 border border-amber-200 rounded-lg px-2 py-1"><strong>💡 Family Tip:</strong> ' + esc(curFav.note) + '</div>' : '') + '</div>') +
            libDrawer +
          '</div></section>' +
        '<section class="grid grid-cols-1 md:grid-cols-2 gap-3">' + cardsHtml + '</section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-2"><h3 class="text-sm font-extrabold">📸 Today\'s Family Highlight (' + esc(d.shortDate) + ')</h3><textarea rows="3" data-fwin="1" placeholder="Favorite laugh, walk, or moment with your wife & boys today..." class="ta">' + esc((st.dayNotes[d.id]&&st.dayNotes[d.id].familyWin)||'') + '</textarea></div>' +
          '<div class="cd space-y-2"><h3 class="text-sm font-extrabold">🗓️ Sabbatical Memories Timeline (' + mems.length + ')</h3><div class="space-y-1.5 max-h-48 overflow-y-auto">' + (mems.length ? mems.map(function (m) { return '<div class="sc text-xs"><strong>' + esc(m.d.label + ' • ' + m.d.shortDate) + ':</strong> ' + esc(m.t) + '</div>'; }).join('') : '<div class="text-xs text-slate-400 py-4 text-center">Highlights logged on the left build your timeline here.</div>') + '</div></div></section>';
    };

    /* ---------------- SEPARATE SETTINGS MENU (AI, Audio, Schedule, Backup & Telemetry) ---------------- */
    TELC.views.settings = function () {
      var st = TELC.state, d = curDay(), cfg = dayCfg(d), sub = st.settingsSubTab || 'ai', hk = !!(st.geminiKey && st.geminiKey.trim());
      var panel = '';
      if (sub === 'ai') {
        panel = '<div class="cd space-y-3.5"><div class="flex justify-between items-center"><span class="tg ' + (hk ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900') + '">' + (hk ? '✓ Gemini Connected (' + esc(st.geminiModel) + ')' : 'Offline Rule Grader Active') + '</span></div>' +
          '<h3 class="text-base font-extrabold">✨ AI Settings (Google Gemini Examiner &amp; Coach)</h3>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-3"><div><label class="block text-xs font-bold mb-1">Google Gemini API Key (Stored Locally Only)</label><div class="flex gap-1.5"><input id="set-key" type="' + (showKeyPlain ? 'text' : 'password') + '" value="' + esc(st.geminiKey||'') + '" placeholder="AIzaSy..." class="in font-mono" /><button type="button" data-act="tog-key" class="bg shrink-0">' + (showKeyPlain ? 'Hide' : 'Show') + '</button></div></div>' +
          '<div><label class="block text-xs font-bold mb-1">Gemini Model</label><select id="set-mod" class="sl w-full">' + ['gemini-2.5-flash','gemini-2.0-flash','gemini-2.5-pro'].map(function (m) { return '<option value="' + m + '" ' + (st.geminiModel===m?'selected':'') + '>' + m + '</option>'; }).join('') + '</select></div></div>' +
          '<div><label class="block text-xs font-bold mb-1">Personal Coaching Note</label><input id="set-note" type="text" value="' + esc(st.aiCoachNote||'') + '" placeholder="e.g., Focus on B1 lock + B2 connectors and practical family examples." class="in" /></div>' +
          '<div class="flex flex-wrap justify-between gap-2 pt-2 border-t border-slate-100"><div class="flex gap-2"><button type="button" data-act="save-ai" class="bp">💾 Save AI Settings</button><button type="button" data-act="test-ai" class="bd">' + (TELC.isBusy('ai-ping') ? '⏳ Testing...' : '⚡ Test Connection') + '</button></div><button type="button" data-act="clr-ai" class="bg !text-rose-700">Clear Key</button></div>' +
          (aiTestMsg ? '<div class="sc text-xs font-semibold">' + esc(aiTestMsg) + '</div>' : '') + '</div>';
      } else if (sub === 'family_loc') {
        panel = TELC.FamLocGames.renderSettingsPanel();
      } else if (sub === 'audio') {
        panel = '<div class="cd space-y-3"><h3 class="text-base font-extrabold">🔔 Gentle Chime, Snooze &amp; Notifications</h3><div class="flex flex-wrap gap-2">' +
          '<button type="button" data-act="toggle-chime" class="' + (st.chimeEnabled ? 'bp !bg-emerald-600' : 'bg') + '">' + (st.chimeEnabled ? '🔔 Gentle Chime: ON' : '🔕 Gentle Chime: OFF') + '</button>' +
          '<button type="button" data-act="test-toast" class="bp">🎵 Test Chime &amp; 10m Snooze Toast</button>' +
          '<button type="button" data-act="req-notif" class="bg">Browser Notifications (' + esc(TELC.getNotifStatus()) + ')</button></div></div>';
      } else if (sub === 'schedule') {
        panel = '<div class="cd space-y-3"><h3 class="text-base font-extrabold">🗓️ Schedule Anchors for ' + esc(d.label) + '</h3><div class="grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">' +
          [['wakeTime','Wake'],['breakfastTime','Breakfast'],['lunchTime','Lunch'],['exerciseTime','Exercise'],['dinnerTime','Protected Wall'],['bedTime','Bedtime']].map(function (f) { return '<div><label class="font-bold block mb-1">' + f[1] + '</label><input type="time" value="' + esc(cfg[f[0]]) + '" data-cfg="' + f[0] + '" class="in" /></div>'; }).join('') +
          '</div><label class="inline-flex items-center gap-2 text-xs font-bold"><input type="checkbox" data-cfg-bool="anchorMeals" ' + (cfg.anchorMeals ? 'checked' : '') + ' /> Lock Meals to Anchored Clock Times</label></div>';
      } else {
        var modRows = Array.prototype.slice.call(document.querySelectorAll('script[data-module]')).map(function (s) {
          var nm = s.getAttribute('data-module'), src = s.getAttribute('src') || ('module:' + nm);
          var kb = s.getAttribute('data-kb') || ((s.textContent || '').length / 1024).toFixed(1);
          var ms = TELC.metrics.pluginsMounted[nm];
          return '<div class="sc flex items-center justify-between text-xs"><span class="font-mono font-bold">module="' + esc(nm) + '" <span class="text-slate-400">(' + esc(kb) + ' KB' + (ms !== undefined ? ' • ' + ms + 'ms' : '') + ')</span></span><button type="button" data-act="copy-mod" data-kind="module" data-nm="' + esc(src) + '" class="bg !py-1 !px-2 !text-[11px]">📋 Path</button></div>';
        });
        var packMap = TELC.packManifest || {};
        var packRows = Object.keys(packMap).map(function (p) {
          var ms = TELC.metrics.packsLoaded[p], inRam = Object.prototype.hasOwnProperty.call(TELC.cache, p);
          return '<div class="sc flex items-center justify-between text-xs"><span class="font-mono font-bold">pack="' + esc(p) + '" <span class="text-slate-400">(' + packMap[p] + ' KB • ' + (inRam ? ('active ' + (ms || 0) + 'ms') : 'sleeping on disk — 0 KB RAM') + ')</span></span><button type="button" data-act="copy-mod" data-kind="pack" data-nm="./packs/' + esc(p) + '.pack.js" class="bg !py-1 !px-2 !text-[11px]">📋 Path</button></div>';
        });
        var scripts = packRows.concat(modRows).join('');
        panel = '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-3"><h3 class="text-sm font-extrabold">💾 Full JSON Backup, Restore &amp; Custom Study Cartridges</h3><p class="text-xs text-slate-500">Exports 100% of your 27-day sprint, vocab, verbs, sentences, faith, exercise &amp; family logs—or load a custom JSON drill cartridge into Study Hub!</p>' +
          '<div class="flex flex-wrap gap-2"><button type="button" data-act="export-json" class="bp">⬇️ Export Backup</button><label class="bg cursor-pointer">⬆️ Import Backup<input id="imp-json" type="file" accept="application/json" class="hidden" /></label><label class="ba cursor-pointer">📦 Load JSON Study Cartridge<input id="imp-cart" type="file" accept="application/json" class="hidden" /></label></div></div>' +
          '<div class="cd space-y-2"><div class="flex justify-between items-center"><h3 class="text-sm font-extrabold">⚡ Micro-Kernel Performance Telemetry</h3><span class="tg bg-emerald-100 text-emerald-900">Boot: ' + TELC.metrics.bootMs + 'ms • Writes: ' + TELC.metrics.writes + '</span></div><div class="space-y-1.5">' + scripts + '</div></div></div>';
      }
      return renderTimerBanner() + '<div class="space-y-3"><div class="bg-slate-900 text-white rounded-2xl p-3.5 flex justify-between items-center"><h2 class="text-base font-extrabold">⚙️ Command Center Settings</h2><button type="button" data-act="toggle-settings" class="bg !bg-slate-800 !text-white !border-slate-700">&larr; Back</button></div>' +
        '<div class="flex flex-wrap gap-1.5">' + [['ai','✨ AI Settings'],['family_loc','🏡 Location & Games'],['audio','🔔 Audio & Alerts'],['schedule','🗓️ Schedule'],['backup','💾 Backup, Cartridges & Telemetry']].map(function (t) { return '<button type="button" data-act="set-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bd' : 'bg') + '">' + t[1] + '</button>'; }).join('') + '</div>' + panel + '</div>';
    };

    /* ---------------- RENDER SHELL, ROUTER & SINGLE DELEGATED DRAG-DROP ---------------- */
    function renderShell() {
      var st = TELC.state, d = curDay();
      var b = document.getElementById('hdr-phase-badge'); if (b) b.textContent = d.isExamDay ? 'EXAM DAY • Phase 4' : 'Phase ' + d.phase + ' • ' + d.label;
      var sel = document.getElementById('day-select');
      var sig = CORE.days.length + ':' + (CORE.days[0] && CORE.days[0].id) + ':' + (CORE.days[CORE.days.length-1] && CORE.days[CORE.days.length-1].id);
      if (sel && sel.getAttribute('data-v22-sig') !== sig) {
        sel.setAttribute('data-v22-sig', sig);
        sel.innerHTML = CORE.days.map(function (x) { return '<option value="' + x.id + '">' + esc(x.label + ' • ' + x.shortDate + (x.isExamDay ? ' ★ EXAM' : x.isMock ? ' 🎯 ' + x.mockLabel : x.isHoliday ? ' 🎄 ' + x.holidayName : '')) + '</option>'; }).join('');
      }
      if (sel) sel.value = st.selectedDayId;
      var cb = document.getElementById('btn-hdr-chime'); if (cb) cb.textContent = st.chimeEnabled ? '🔔 ON' : '🔕 OFF';
      var dot = document.getElementById('hdr-ai-dot'); if (dot) dot.className = 'w-2 h-2 rounded-full ' + ((st.geminiKey && st.geminiKey.trim()) ? 'bg-emerald-400' : 'bg-amber-400');
      var top = document.getElementById('top-nav'), bot = document.getElementById('bottom-nav');
      if (top) top.innerHTML = NAV.map(function (t) { var on = st.activeTab === t.id; return '<button type="button" data-act="nav" data-tab="' + t.id + '" class="py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 ' + (on ? 'border-indigo-400 text-white bg-slate-900/80' : 'border-transparent text-slate-400 hover:text-slate-200') + '"><span>' + t.icon + '</span><span>' + esc(t.label) + '</span></button>'; }).join('');
      if (bot) bot.innerHTML = NAV.map(function (t) { var on = st.activeTab === t.id; return '<button type="button" data-act="nav" data-tab="' + t.id + '" class="py-2 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ' + (on ? 'text-indigo-300 bg-slate-900 border-t-2 border-indigo-400' : 'text-slate-400') + '"><span class="text-sm leading-none">' + t.icon + '</span><span>' + esc(t.short) + '</span></button>'; }).join('');
    }

    TELC.renderMain = function () {
      renderShell();
      var main = document.getElementById('app-main'); if (!main) return;
      try { main.innerHTML = (TELC.views[TELC.state.activeTab] || TELC.views.command)(); }
      catch (e) { main.innerHTML = '<div class="cd !border-rose-300 !bg-rose-50 text-xs space-y-2"><div class="font-extrabold text-rose-900">View Recovery (' + esc(TELC.state.activeTab) + ')</div><div>' + esc(e.message || String(e)) + '</div><button type="button" data-act="nav" data-tab="command" class="bp">Return to Command</button></div>'; }
    };
    TELC.renderCurrentScope = function () {
      if (TELC.state.activeTab === 'study' && document.getElementById('study-stage')) TELC.renderStudyStage();
      else TELC.renderMain();
    };

    function moveBlock(from, to) {
      if (TELC.DaySolver && TELC.DaySolver.reorderCard) { var d0 = curDay(), act = (TELC.DaySolver.solve(d0).activeBlocks || []); if (from >= 0 && to >= 0 && from < act.length && to < act.length && from !== to) TELC.DaySolver.reorderCard(d0, act[from].id, act[to].id, to > from); return; }
      var d = curDay(), sch = buildSchedule(d);
      if (to < 0 || to >= sch.blocks.length || from === to) return;
      var movedBlk = sch.blocks[from], crossedBlk = sch.blocks[to];
      var ids = sch.blocks.map(function (b) { return b.id; }), mv = ids.splice(from, 1)[0];
      ids.splice(to, 0, mv);
      TELC.state.dayBlockOrders[d.id] = ids;
      if (movedBlk) {
        var mo = getBlockOv(d.id, movedBlk.id, true);
        mo.pinned = false;
        delete mo.startMin;
      }
      if (crossedBlk && crossedBlk.pinned && !crossedBlk.isDone) {
        var co = getBlockOv(d.id, crossedBlk.id, true);
        co.pinned = false;
        delete co.startMin;
      }
      var ovMap = getDayOvMap(d.id, false);
      ids.forEach(function (id) {
        var blk = sch.blocks.filter(function (x) { return x.id === id; })[0];
        if (blk && !blk.isDone && !blk.pinned && ovMap[id]) delete ovMap[id].startMin;
      });
      TELC.saveState(); TELC.renderMain();
    }

    /* Single Delegated Drag-and-Drop on #app-main (With Interactive Control Guard!) */
    var dragIdx = null, noDragTarget = false, mainEl = document.getElementById('app-main');
    mainEl.addEventListener('pointerdown', function (e) {
      noDragTarget = Boolean(e.target && e.target.closest && e.target.closest('input, select, textarea, button, label, [data-no-drag]'));
    });
    mainEl.addEventListener('dragstart', function (e) {
      var c = e.target && e.target.closest ? e.target.closest('.sched-card') : null;
      if (noDragTarget || !c || c.classList.contains('is-skipped') || (e.target && e.target.closest && e.target.closest('input, select, textarea, button, [data-no-drag]'))) {
        e.preventDefault();
        return;
      }
      dragIdx = Number(c.getAttribute('data-bidx'));
      c.classList.add('dragging');
    });
    mainEl.addEventListener('dragover', function (e) { var c = e.target.closest('.sched-card'); if (c && dragIdx !== null) { e.preventDefault(); c.classList.add('drag-over'); } });
    mainEl.addEventListener('dragleave', function (e) { var c = e.target.closest('.sched-card'); if (c) c.classList.remove('drag-over'); });
    mainEl.addEventListener('dragend', function () { dragIdx = null; noDragTarget = false; Array.prototype.forEach.call(mainEl.querySelectorAll('.sched-card'), function (c) { c.classList.remove('dragging', 'drag-over'); }); });
    mainEl.addEventListener('drop', function (e) { var c = e.target.closest('.sched-card'); if (c && dragIdx !== null) { e.preventDefault(); c.classList.remove('drag-over'); moveBlock(dragIdx, Number(c.getAttribute('data-bidx'))); dragIdx = null; } });

    function syncAiDom() {
      var k = document.getElementById('set-key'), m = document.getElementById('set-mod'), n = document.getElementById('set-note');
      if (k) TELC.state.geminiKey = k.value.trim(); if (m) TELC.state.geminiModel = m.value; if (n) TELC.state.aiCoachNote = n.value.trim();
      TELC.saveState(true);
    }

    /* O(1) Action Router */
    TELC.registerActions({
      'nav': function (el) { var tb = el.getAttribute('data-tab'); TELC.state.lastPrimaryTab = tb; TELC.state.activeTab = tb; TELC.saveState(); TELC.renderMain(); window.scrollTo({top:0,behavior:'smooth'}); },
      'day-step': function (el) { var ni = Math.max(0, Math.min(CORE.days.length-1, curDay().idx + Number(el.getAttribute('data-d')))); TELC.state.selectedDayId = CORE.days[ni].id; TELC.saveState(); TELC.renderMain(); },
      'toggle-chime': function () { TELC.state.chimeEnabled = !TELC.state.chimeEnabled; TELC.saveState(); if (TELC.state.chimeEnabled) TELC.playGentleChime(); TELC.renderMain(); },
      'toggle-settings': function () { if (TELC.state.activeTab === 'settings') TELC.state.activeTab = TELC.state.lastPrimaryTab || 'command'; else { TELC.state.lastPrimaryTab = TELC.state.activeTab; TELC.state.activeTab = 'settings'; } TELC.saveState(); TELC.renderMain(); },
      'set-sub': function (el) { TELC.state.settingsSubTab = el.getAttribute('data-sub'); aiTestMsg = ''; TELC.saveState(); TELC.renderMain(); },
      'tog-key': function () { syncAiDom(); showKeyPlain = !showKeyPlain; TELC.renderMain(); },
      'save-ai': function () { syncAiDom(); aiTestMsg = TELC.state.geminiKey ? '✓ Saved Gemini API Key & Model.' : 'Saved (Offline Rule Mode).'; TELC.showToast('AI Settings Saved', aiTestMsg, false); TELC.renderMain(); },
      'clr-ai': function () { TELC.state.geminiKey = ''; aiTestMsg = 'Key cleared.'; TELC.saveState(true); TELC.renderMain(); },
      'test-ai': function () {
        syncAiDom(); if (!TELC.state.geminiKey) { aiTestMsg = '✗ Paste your Gemini API key first.'; TELC.renderMain(); return; }
        var t0 = Date.now();
        TELC.callAI({ taskId:'ai-ping', maxTokens:100, system:'Warm telc German coach.', prompt:'Reply in 1 short German sentence confirming connection.' }, function (txt, err) {
          aiTestMsg = err ? '✗ ' + err : '✓ Connected in ' + ((Date.now()-t0)/1000).toFixed(1) + 's: ' + txt; TELC.renderMain();
        });
      },
      'test-toast': function () { TELC.showToast('Block Complete!', 'Stand up, stretch, or snooze 10 minutes.', true); },
      'req-notif': function () { try { if (window.Notification) window.Notification.requestPermission().then(TELC.renderMain); } catch (e) {} },
      'study-sub': function (el) { TELC.state.studySubTab = el.getAttribute('data-sub'); TELC.saveState(); TELC.renderStudyStage(); },
      'jump-study': function (el) { TELC.state.activeTab = 'study'; TELC.state.lastPrimaryTab = 'study'; TELC.state.studySubTab = el.getAttribute('data-sub'); TELC.saveState(); TELC.renderMain(); window.scrollTo({top:0,behavior:'smooth'}); },
      /* __V224_FAITH_DEEPLINKS__ */
      'jump-dest': function (el) {
        var t = el.getAttribute('data-jtab'), s = el.getAttribute('data-jsub'), u = el.getAttribute('data-juid'), o = el.getAttribute('data-joral'), dg = el.getAttribute('data-jdiag'), fs = el.getAttribute('data-jfsec');
        TELC.state.activeTab = t; TELC.state.lastPrimaryTab = t;
        if (s) TELC.state.studySubTab = s;
        if (o && s === 'oral') { TELC.state.activeOralCat = o; TELC.state.activeOralIdx = 0; }
        if (s === 'teachermode') {
          if (dg === '1') { TELC.state.tmActiveView = 'diagnostic'; }
          else if (u) { TELC.state.tmActiveUnitId = u; TELC.state.tmActiveView = 'lesson'; }
        }
        TELC.saveState(); TELC.renderMain();
        if (t === 'faith' && fs && fs !== 'faith-sec-morning') {
          var tryScroll = function (attempt) {
            var targetEl = document.getElementById(fs);
            if (targetEl && TELC.scrollToFaithSection) TELC.scrollToFaithSection(fs);
            else if (attempt < 4) setTimeout(function () { tryScroll(attempt + 1); }, 35);
          };
          requestAnimationFrame(function () { tryScroll(0); });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        if (dg === '1' && s === 'teachermode') {
          var stg = document.getElementById('study-stage');
          if (stg && (stg.textContent || '').trim().length < 40) { TELC.state.tmActiveView = 'overview'; TELC.renderStudyStage(); stg = document.getElementById('study-stage'); }
          var dBtn = stg && stg.querySelector('[data-view="diagnostic"], [data-view="diag"], [data-tab="diagnostic"], [data-act="tm-diag"], [data-act="tm-diagnostic"], [data-act="tm-open-diag"]');
          if (!dBtn && stg) {
            var bs = stg.querySelectorAll('button[data-act]');
            for (var i = 0; i < bs.length; i++) {
              var bt = (bs[i].textContent || '').trim(), ba = bs[i].getAttribute('data-act') || '';
              if (/diagnostic/i.test(bt) && !/grade|submit|reset|clear|retake|finish/i.test(bt + ' ' + ba)) { dBtn = bs[i]; break; }
            }
          }
          if (dBtn) dBtn.click();
        }
      },
      'open-corrections': function () { TELC.state.activeTab = 'study'; TELC.state.studySubTab = 'corrections'; TELC.saveState(); TELC.renderMain(); },
      'apply-preset': function (el) {
        var p = PRESETS[el.getAttribute('data-preset')], d = curDay();
        if (p) {
          TELC.state.dayConfigs[d.id] = Object.assign({}, p);
          var ovMap = getDayOvMap(d.id, false), doneM = TELC.state.dayBlocksDone[d.id] || {};
          Object.keys(ovMap).forEach(function (bid) {
            if (!doneM[bid]) delete ovMap[bid];
            else { delete ovMap[bid].dur; delete ovMap[bid].startMin; delete ovMap[bid].pinned; delete ovMap[bid].skipped; }
          });
          if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
          TELC.saveState(); TELC.renderMain();
        }
      },
      'toggle-finetune': function () { showFineTune = !showFineTune; TELC.renderMain(); },
      'reset-order': function () {
        var d = curDay();
        delete TELC.state.dayBlockOrders[d.id];
        if (TELC.state.dayBlockOverrides) delete TELC.state.dayBlockOverrides[d.id];
        if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
        dayCfg(d).anchorMeals = true;
        TELC.saveState(); TELC.renderMain();
      },
      'toggle-block': function (el) {
        var d = curDay(), id = d.id, b = el.getAttribute('data-bid');
        var sch = buildSchedule(d), blk = (sch.allBlocks || sch.blocks).filter(function (x) { return x.id === b; })[0];
        TELC.state.dayBlocksDone[id] = TELC.state.dayBlocksDone[id] || {};
        var nextDone = !TELC.state.dayBlocksDone[id][b];
        TELC.state.dayBlocksDone[id][b] = nextDone;
        var ov = getBlockOv(id, b, true);
        if (nextDone && blk && !blk.skipped) { ov.frozenStartMin = blk.startMin; ov.frozenDur = blk.dur; ov.completedAtMin = getSnapNowMin(); } else { delete ov.frozenStartMin; delete ov.frozenDur; delete ov.completedAtMin; }
        if (b === 'faith') { TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; TELC.state.dayHabits[id].faith = nextDone; }
        if (b === 'faith_eve_devo') { TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; TELC.state.dayHabits[id].sleep = nextDone; }
        TELC.saveState(); TELC.renderMain();
      },
      'sched-tog-edit': function (el) {
        var bid = el.getAttribute('data-bid');
        if (openSchedEditors[bid]) commitCardTimeInputs(bid);
        openSchedEditors[bid] = !openSchedEditors[bid];
        TELC.renderMain();
      },
      'sched-apply-time': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var bid = el.getAttribute('data-bid');
        commitCardTimeInputs(bid);
        TELC.renderMain();
      },
      'sched-nudge': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var bid = el.getAttribute('data-bid');
        commitCardTimeInputs(bid);
        nudgeBlockDur(curDay(), bid, Number(el.getAttribute('data-d')) || 0);
        TELC.renderMain();
      },
      'sched-pin': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid');
        commitCardTimeInputs(bid);
        var sch = buildSchedule(d), blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        if (!blk) return;
        var ov = getBlockOv(d.id, bid, true), nextPin = !blk.pinned;
        ov.pinned = nextPin;
        if (nextPin) ov.startMin = blk.startMin;
        else delete ov.startMin;
        TELC.saveState(); TELC.renderMain();
      },
      'sched-skip': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), sch = buildSchedule(d);
        var blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        if (!blk) return;
        var ov = getBlockOv(d.id, bid, true), nextSkip = !blk.skipped;
        ov.skipped = nextSkip;
        if (!nextSkip && !ov.pinned) delete ov.startMin;
        clearDownstreamUnpinnedStarts(d, sch.blocks, bid);
        TELC.saveState(); TELC.renderMain();
      },
      'sched-shift-now': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), snap = getSnapNowMin();
        setBlockStartTime(d, bid, snap);
        var sch = buildSchedule(d), blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        var actualRange = blk ? (blk.startHm + '–' + blk.endLabel) : m2hm(snap);
        TELC.renderMain();
        TELC.showToast('📍 Block Moved to ' + actualRange, 'Downstream unpinned blocks rippled automatically.', false);
      },
      'sched-start-now': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), snap = getSnapNowMin();
        setBlockStartTime(d, bid, snap);
        var sch = buildSchedule(d), blk = sch.blocks.filter(function (x) { return x.id === bid; })[0];
        if (blk) {
          var t = TELC.activeTimer;
          t.mode = 'run'; t.label = blk.title; t.totalSec = Math.round(blk.dur * 60); t.remainingSec = t.totalSec; t.running = true;
        }
        TELC.renderMain();
        if (blk) TELC.showToast('▶ Started at ' + blk.startHm + '–' + blk.endLabel, blk.title + ' (' + blk.dur + 'm Focus Clock active).', false);
      },
      'sched-reset-card': function (el) {
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var d = curDay(), bid = el.getAttribute('data-bid'), ovMap = getDayOvMap(d.id, false);
        if (ovMap[bid]) {
          if (TELC.state.dayBlocksDone[d.id] && TELC.state.dayBlocksDone[d.id][bid]) {
            ovMap[bid] = { frozenStartMin: ovMap[bid].frozenStartMin, frozenDur: ovMap[bid].frozenDur };
          } else {
            delete ovMap[bid];
          }
        }
        TELC.saveState(); TELC.renderMain();
      },
      'sched-resume-now': function () { resumeFromNow(curDay()); },
      'sched-catch-back': function () { catchBackSchedule(curDay()); },
      'sched-reset-times': function () {
        var d = curDay();
        if (TELC.state.dayBlockOverrides) delete TELC.state.dayBlockOverrides[d.id];
        if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
        TELC.saveState(); TELC.renderMain();
        TELC.showToast('Schedule Times Reset', 'Restored preset block times and 10m buffers for ' + d.label + '.', false);
      },
      'move-block': function (el) { moveBlock(Number(el.getAttribute('data-idx')), Number(el.getAttribute('data-idx')) + Number(el.getAttribute('data-dir'))); },
      'toggle-habit': function (el) { var id = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()).id, hk = el.getAttribute('data-hk'); TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; var nx = !TELC.state.dayHabits[id][hk]; TELC.state.dayHabits[id][hk] = nx; if (hk === 'faith' || hk === 'sleep') { var bid = hk === 'faith' ? 'faith' : 'faith_eve_devo'; TELC.state.dayBlocksDone[id] = TELC.state.dayBlocksDone[id] || {}; TELC.state.dayBlocksDone[id][bid] = nx; } TELC.saveState(); TELC.renderMain(); },
      'start-timer': function (el) { var m = Number(el.getAttribute('data-dur'))||25, t = TELC.activeTimer; t.mode = 'run'; t.label = el.getAttribute('data-lbl'); t.totalSec = Math.round(m*60); t.remainingSec = t.totalSec; t.running = true; TELC.renderMain(); },
      'timer-toggle': function () { TELC.activeTimer.running = !TELC.activeTimer.running; TELC.renderMain(); },
      'timer-add5': function () { TELC.activeTimer.remainingSec += 300; TELC.activeTimer.totalSec += 300; TELC.renderMain(); },
      'timer-stop': function () { TELC.activeTimer.mode = null; TELC.activeTimer.running = false; TELC.renderMain(); },
      'ins-umlaut': function (el) {
        var ch = el.getAttribute('data-ch'), inp = TELC.lastDeInput;
        if (inp && document.body.contains(inp)) {
          var s = inp.selectionStart || inp.value.length, e = inp.selectionEnd || inp.value.length;
          inp.value = inp.value.slice(0, s) + ch + inp.value.slice(e);
          inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus();
          try { inp.setSelectionRange(s + 1, s + 1); } catch (err) {}
        }
      },
      'step-cnt': function (el) { var ck = el.getAttribute('data-ck'), mx = Number(el.getAttribute('data-mx'))||99; TELC.state[ck] = Math.max(0, Math.min(mx, (Number(TELC.state[ck])||0) + Number(el.getAttribute('data-d')))); TELC.saveState(); TELC.renderStudyStage(); },
      'tog-map': function (el) { var m = el.getAttribute('data-m'); TELC.state.mapDone[m] = !TELC.state.mapDone[m]; TELC.saveState(); TELC.renderStudyStage(); },
      'flg-map': function (el) { var m = el.getAttribute('data-m'); TELC.state.mapFlag[m] = !TELC.state.mapFlag[m]; TELC.saveState(); TELC.renderStudyStage(); },
      'tog-phase': function (el) { var pk = el.getAttribute('data-pk'); TELC.state.phaseChecks[pk] = !TELC.state.phaseChecks[pk]; TELC.saveState(); TELC.renderStudyStage(); },
      'jump-day': function (el) { TELC.state.selectedDayId = el.getAttribute('data-dayid'); TELC.state.activeTab = 'command'; TELC.saveState(); TELC.renderMain(); },
      'jump-day-stay': function (el) { TELC.state.selectedDayId = el.getAttribute('data-dayid'); TELC.saveState(); TELC.renderMain(); },
      'sb-cat': function (el) { var c = el.getAttribute('data-cid'); TELC.state.activeSbCat = c; var f = CORE.lessons.filter(function (l) { return l.cat === c; })[0]; if (f) TELC.state.activeSbLesson = f.id; TELC.saveState(); TELC.renderStudyStage(); },
      'sb-les': function (el) { TELC.state.activeSbLesson = el.getAttribute('data-lid'); TELC.saveState(); TELC.renderStudyStage(); },
      'tog-sbles': function (el) { var l = el.getAttribute('data-lid'); TELC.state.sbLessonDone[l] = !TELC.state.sbLessonDone[l]; TELC.saveState(); TELC.renderStudyStage(); },
      'sbq-pick': function (el) { TELC.state.sbQuizAnswers[el.getAttribute('data-qk')] = Number(el.getAttribute('data-oi')); TELC.saveState(); TELC.renderStudyStage(); },
      'grade-sbq': function (el) {
        var lid = el.getAttribute('data-lid'), les = CORE.lessons.filter(function (l) { return l.id === lid; })[0]; if (!les) return;
        var loc = les.quiz.map(function (q, qi) { var pk = TELC.state.sbQuizAnswers[lid+'-'+qi], ok = pk === q.ans; return { ok:ok, category:'Word Order', original:q.q.replace('___', pk!=null?q.opts[pk]:'(blank)'), correctedTagged:q.q.replace('___','{y:'+q.opts[q.ans]+'}'), correctedPlain:q.q.replace('___',q.opts[q.ans]), quizPrompt:q.q, quizAnswer:q.opts[q.ans], explanation:q.why }; });
        TELC.gradeDrill({ source:'Sprachbausteine: '+les.label, taskContext:les.title, userInput:loc.map(function(x){return x.original;}).join('\n'), localItems:loc, taskId:'sbq-'+lid }, function (html) { TELC.aiOutputs.grades['sbq_'+lid] = html; TELC.renderStudyStage(); });
      },
      'rst-cloze': function () { TELC.state.sbClozeAnswers = {}; delete TELC.aiOutputs.grades.cloze; TELC.saveState(); TELC.renderStudyStage(); },
      'grade-cloze': function () {
        var gaps = CLOZE.segs.filter(function (s) { return typeof s === 'object'; });
        var loc = gaps.map(function (g) { var c = TELC.state.sbClozeAnswers[g.id], ok = c !== undefined && Number(c) === g.ans; return { ok:ok, category:g.cat, original:g.cue.replace('___', c!==undefined?g.opts[c]:'(blank)'), correctedTagged:g.cue.replace('___','{y:'+g.opts[g.ans]+'}'), correctedPlain:g.cue.replace('___',g.opts[g.ans]), quizPrompt:g.cue, quizAnswer:g.opts[g.ans], explanation:g.why }; });
        TELC.gradeDrill({ source:'Sprachbausteine Cloze', taskContext:CLOZE.title, userInput:loc.map(function(x){return x.original;}).join('\n'), localItems:loc, taskId:'cloze-g' }, function (html) { TELC.aiOutputs.grades.cloze = html; TELC.renderStudyStage(); });
      },
      'ai-cloze': function () {
        TELC.callAI({ taskId:'cloze-ai', system:'telc A2-B1 Sprachbausteine author. Create a short German email with 5 gaps [1]..[5], 3 options each, and signal answer key.', prompt:'Create a fresh telc Sprachbausteine drill.' }, function (txt, err) { if (err === 'NO_KEY') TELC.openAiModal(); else { TELC.aiOutputs.sbCustom = txt || err; TELC.renderStudyStage(); } });
      },
      'tog-card': function (el) { var id = el.getAttribute('data-cid'); TELC.state.drillDone[id] = !TELC.state.drillDone[id]; TELC.saveState(); TELC.renderStudyStage(); },
      'grade-card': function (el) {
        var id = el.getAttribute('data-cid'), c = CORE.cards.filter(function (x) { return x.id === id; })[0], txt = (TELC.state.drillTexts[id]||'').trim();
        if (!txt) { TELC.showToast('Write Sentences First', 'Type 3 German sentences before grading.', false); return; }
        TELC.gradeDrill({ source:'7 Repair Cards: '+c.title, taskContext:c.task, userInput:txt, hasFreeText:true, taskId:'card-'+id }, function (html) { TELC.aiOutputs.grades['card_'+id] = html; TELC.renderStudyStage(); });
      },
      'tog-lp': function (el) { var lk = el.getAttribute('data-lk'); TELC.state.writeLeitpunkte[lk] = !TELC.state.writeLeitpunkte[lk]; TELC.saveState(); TELC.renderStudyStage(); },
      'save-brief': function () { var wp = WRITE_PROMPTS.filter(function (w) { return w.id === TELC.state.activeWritePrompt; })[0], tv = (TELC.state.writeDrafts[wp.id]||'').trim(); if (!tv) return; TELC.state.savedLetters.unshift({ title:wp.title, date:curDay().shortDate, words:tv.split(/\s+/).length, text:tv }); TELC.saveState(); TELC.renderStudyStage(); },
      'copy-brief': function () { TELC.copyTextSafe(TELC.state.writeDrafts[TELC.state.activeWritePrompt]||''); TELC.showToast('Copied', 'Brief copied to clipboard.', false); },
      'grade-brief': function () {
        var wp = WRITE_PROMPTS.filter(function (w) { return w.id === TELC.state.activeWritePrompt; })[0], tv = (TELC.state.writeDrafts[wp.id]||'').trim();
        if (!tv) { TELC.showToast('Empty Draft', 'Write your German email first.', false); return; }
        TELC.gradeDrill({ source:'Briefe: '+wp.title, taskContext:wp.desc+' | '+wp.pts.join('; '), userInput:tv, hasFreeText:true, taskId:'brief' }, function (html) { TELC.aiOutputs.grades.brief = html; TELC.renderStudyStage(); });
      },
      'oral-cat': function (el) { stopOralHubMedia(); TELC.state.activeOralCat = el.getAttribute('data-cat'); TELC.state.activeOralIdx = 0; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-next': function () { stopOralHubMedia(); var l = ORAL_PROMPTS[TELC.state.activeOralCat]||ORAL_PROMPTS.teil1; TELC.state.activeOralIdx = ((TELC.state.activeOralIdx||0)+1)%l.length; TELC.saveState(); TELC.renderStudyStage(); },
      'ins-rm': function (el) { var ok = (TELC.state.activeOralCat||'teil1')+'-'+(TELC.state.activeOralIdx||0); TELC.state.oralNotes[ok] = (TELC.state.oralNotes[ok] ? TELC.state.oralNotes[ok]+'\n' : '') + el.getAttribute('data-rm') + ' '; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-langua-copy': function () { var cat = TELC.state.activeOralCat||'teil1', l = ORAL_PROMPTS[cat]||ORAL_PROMPTS.teil1, cur = l[Math.min(l.length-1, TELC.state.activeOralIdx||0)]; TELC.copyTextSafe(buildOralHubLanguaPrompt(cat, cur)); oralHub.showPrompt = true; TELC.showToast('📋 Langua Prompt Copied!', 'Paste into Langua (Custom Roleplay) & speak in German.', false); TELC.renderStudyStage(); },
      'oral-langua-prev': function () { oralHub.showPrompt = !oralHub.showPrompt; TELC.renderStudyStage(); },
      'oral-memo-rec': function () { var cat = TELC.state.activeOralCat||'teil1', l = ORAL_PROMPTS[cat]||ORAL_PROMPTS.teil1; toggleOralHubMemo(cat+'-'+Math.min(l.length-1, TELC.state.activeOralIdx||0)); },
      'oral-memo-play': function () { var cat = TELC.state.activeOralCat||'teil1', l = ORAL_PROMPTS[cat]||ORAL_PROMPTS.teil1; playOralHubMemo(cat+'-'+Math.min(l.length-1, TELC.state.activeOralIdx||0)); },
      'oral-dictate': function () { var cat = TELC.state.activeOralCat||'teil1', l = ORAL_PROMPTS[cat]||ORAL_PROMPTS.teil1; toggleOralHubDictation(cat+'-'+Math.min(l.length-1, TELC.state.activeOralIdx||0)); },
      'oral-clr-note': function () { var cat = TELC.state.activeOralCat||'teil1', l = ORAL_PROMPTS[cat]||ORAL_PROMPTS.teil1, ok = cat+'-'+Math.min(l.length-1, TELC.state.activeOralIdx||0); delete TELC.state.oralNotes[ok]; delete TELC.aiOutputs.grades['oral_' + ok]; TELC.saveState(); TELC.renderStudyStage(); },
      'grade-oral': function () {
        var cat = TELC.state.activeOralCat||'teil1', l = ORAL_PROMPTS[cat]||ORAL_PROMPTS.teil1, idx = Math.min(l.length-1, TELC.state.activeOralIdx||0), ok = cat+'-'+idx, sp = (TELC.state.oralNotes[ok]||'').trim();
        if (!sp) { TELC.showToast('Paste Langua Transcript or Spoken Lines', 'Paste your Langua transcript or type 2–4 spoken sentences first.', false); return; }
        TELC.gradeDrill({ source:'Oral (' + l[idx].title + ')', taskContext:l[idx].cue + ' | Leitpunkte: ' + (l[idx].pts||[]).join('; ') + ' (Evaluate candidate lines / Langua transcript on telc B1/B2 4-criteria rubric and extract spoken grammar/word-order errors)', userInput:sp, hasFreeText:true, taskId:'oral' }, function (html) { TELC.aiOutputs.grades['oral_' + ok] = html; TELC.renderStudyStage(); });
      },
      'tog-corr': function (el) { var id = el.getAttribute('data-id'); (TELC.state.correctionsLog||[]).forEach(function (x) { if (x.id === id) x.mastered = !x.mastered; }); TELC.saveState(); TELC.renderStudyStage(); },
      'seed-corrs': function () {
        TELC.logCorrections('Briefe', [
          { category:'Cases', original:'mit meine drei Söhne', correctedTagged:'mit {yp:meinen drei Söhnen}', correctedPlain:'mit meinen drei Söhnen', quizPrompt:'Ich gehe mit ___ (meine drei Söhne) spazieren.', quizAnswer:'meinen drei Söhnen', explanation:'"mit" triggers Dativ Plural (-en + noun -n).' },
          { category:'Word Order', original:'weil unser Baby hat nicht geschlafen', correctedTagged:'{y:weil} {n:unser Baby} nicht {y:geschlafen hat}', correctedPlain:'weil unser Baby nicht geschlafen hat', quizPrompt:'..., weil unser Baby kaum geschlafen ___ (haben).', quizAnswer:'hat', explanation:'"weil" kicks auxiliary "hat" to the end.' },
          { category:'Prepositions', original:'freue mich über Ihre Antwort', correctedTagged:'freue mich {y:auf} {f:Ihre Antwort}', correctedPlain:'freue mich auf Ihre Antwort', quizPrompt:'Ich freue mich ___ Ihre baldige Antwort!', quizAnswer:'auf', explanation:'Future reply takes "sich freuen auf + Akk".' }
        ]); TELC.renderStudyStage();
      },
      'rd-start': function () { redrill = { active:true, ids:(TELC.state.correctionsLog||[]).filter(function(x){return !x.mastered;}).slice(0,10).map(function(x){return x.id;}), answers:{}, results:null }; TELC.renderStudyStage(); },
      'rd-close': function () { redrill.active = false; TELC.renderStudyStage(); },
      'rd-check': function () {
        var rm = {}, cnt = 0;
        (TELC.state.correctionsLog||[]).forEach(function (it) {
          if (redrill.ids.indexOf(it.id) === -1) return;
          var u = TELC.normAns(redrill.answers[it.id]||''), ok = u && (u === TELC.normAns(it.quizAnswer) || u === TELC.normAns(it.correctedPlain));
          rm[it.id] = { ok:ok }; if (ok) { it.mastered = true; cnt++; }
        });
        redrill.results = rm; TELC.saveState(); TELC.showToast('Re-Drill Checked', cnt + ' correction(s) mastered!', false); TELC.renderStudyStage();
      },
      /* Universal DrillEngine Actions */
      'de-clear': function (el) { var uk = el.getAttribute('data-uk'), cfg = DE.activeConfigs[uk]; if (!cfg) return; var m = TELC.state[cfg.stateKey]||{}; if (cfg.items) cfg.items.forEach(function(i){delete m[i.id];}); if (cfg.cols) cfg.cols.forEach(function(c){cfg.rows.forEach(function(_,ri){delete m[uk+'_'+c.id+'_'+ri];});}); delete TELC.aiOutputs.grades[uk]; delete TELC.aiOutputs.cells[uk]; TELC.saveState(); TELC.renderStudyStage(); },
      'de-grade': function (el) { var cfg = DE.activeConfigs[el.getAttribute('data-uk')]; if (cfg) DE.gradeFillList(cfg, cfg.onGraded); },
      'de-grade-grid': function (el) { var cfg = DE.activeConfigs[el.getAttribute('data-uk')]; if (cfg) DE.gradeGrid(cfg, cfg.onGraded); },
      'de-tile': function (el) {
        var sk = el.getAttribute('data-sk'), uk = el.getAttribute('data-uk'), id = el.getAttribute('data-id'), tok = el.getAttribute('data-tok');
        var cur = String((TELC.state[sk]||{})[id]||'').trim();
        var nxt = !cur ? tok.charAt(0).toUpperCase()+tok.slice(1) : /^[.,!?]$/.test(tok) ? cur+tok : tok==='/' ? cur+' /' : /[.!?\/]$/.test(cur) ? cur+' '+tok.charAt(0).toUpperCase()+tok.slice(1) : cur+' '+tok;
        TELC.state[sk] = TELC.state[sk] || {}; TELC.state[sk][id] = nxt;
        if (TELC.aiOutputs.cells[uk]) delete TELC.aiOutputs.cells[uk][id];
        TELC.saveState();
        var inp = document.querySelector('[data-de-in="'+sk+'"][data-de-id="'+id+'"]'); if (inp) { inp.value = nxt; inp.classList.remove('ok','er'); }
      },
      'de-tile-undo': function (el) {
        var sk = el.getAttribute('data-sk'), id = el.getAttribute('data-id'), cur = String((TELC.state[sk]||{})[id]||'').trim();
        var nxt = /[.,!?]$/.test(cur) && cur.length > 1 && cur.charAt(cur.length-2) !== ' ' ? cur.slice(0,-1).trim() : (cur.lastIndexOf(' ')===-1 ? '' : cur.slice(0,cur.lastIndexOf(' ')).trim());
        TELC.state[sk][id] = nxt; TELC.saveState();
        var inp = document.querySelector('[data-de-in="'+sk+'"][data-de-id="'+id+'"]'); if (inp) inp.value = nxt;
      },
      'de-tile-clr': function (el) { var sk = el.getAttribute('data-sk'), id = el.getAttribute('data-id'); if (TELC.state[sk]) TELC.state[sk][id] = ''; TELC.saveState(); var inp = document.querySelector('[data-de-in="'+sk+'"][data-de-id="'+id+'"]'); if (inp) inp.value = ''; },
      /* Faith, Exercise, Family & Backup Actions */
      'faith-ai-depth': function (el) {
        var mode = el.getAttribute('data-v') === 'deep' ? 'deep' : 'fast';
        if (TELC.aiCfg) TELC.aiCfg.faithAiDepth = mode;
        try {
          if (window.localStorage) {
            var cur = JSON.parse(window.localStorage.getItem('telc_personal_ai_v1') || '{}');
            cur.faithAiDepth = mode;
            window.localStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur));
          }
        } catch (e) {}
        TELC.showToast(mode === 'deep' ? '📖 Faith AI: Deep Study Mode' : '⚡ Faith AI: Fast Mode (~1–2s)', mode === 'deep' ? 'Routes ESV Q&A & Prayer Wall reflections to Balanced/Deep models.' : 'Uses fastest Flash model for quick questions & auto-escalates complex ones.', false);
        TELC.renderMain();
      },
      'faith-jump-sec': function (el) { TELC.scrollToFaithSection(el.getAttribute('data-fsec')); },
      'faith-ask': function (el) {
        if (TELC.isBusy('faith-qa')) return;
        var q = el.getAttribute('data-q') || (document.getElementById('faith-q-in') ? document.getElementById('faith-q-in').value : TELC.state.faithQuestionDraft);
        q = String(q || '').trim(); if (!q) return;
        var force = el.getAttribute('data-force') === '1', nq = normFaithQ(q);
        var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay());
        var list = TELC.state.faithQA[d.id] = getCleanFaithQA(d.id);
        var tr = (TELC.BibleReader && TELC.BibleReader.getTr) ? TELC.BibleReader.getTr() : (TELC.state.bibleTranslation || 'ESV');
        var isDeep = Boolean(TELC.aiCfg && TELC.aiCfg.faithAiDepth === 'deep');
        var hitIdx = -1;
        list.forEach(function (it, idx) { if (hitIdx === -1 && normFaithQ(it.q) === nq) hitIdx = idx; });
        var hit = hitIdx !== -1 ? list[hitIdx] : null;
        var canUpgrade = Boolean(hit && ((!hit.ai && TELC.hasPersonalKey && TELC.hasPersonalKey()) || (isDeep && hit.depth !== 'deep')));
        if (hit && !force && !canUpgrade) {
          if (hitIdx > 0) { list.splice(hitIdx, 1); list.unshift(hit); TELC.saveState(); }
          TELC.state.faithQuestionDraft = ''; _hiQaNorm = nq;
          TELC.renderMain(); setTimeout(function () { _hiQaNorm = ''; }, 1800);
          TELC.showToast('✓ Loaded from Saved Q&A', 'Instant cache recall — tap 🔄 on the card anytime to regenerate.', false);
          return;
        }
        var off = '📖 ' + d.scripture + ' (' + tr + ' — ' + d.devoTheme + ')\n• Context: ' + d.esvCtx + '\n• Summary: ' + d.esvSum + '\n• Fatherhood Application: ' + d.esvMed + '\n• Cross-Refs: ' + d.esvRefs;
        var sys = 'Warm orthodox Christian Bible study coach (' + tr + ' translation) for a 42yo husband and dad of 3 sons (12y, 8y, 5m) on German exam sabbatical. ' + (isDeep ? 'Provide rich historical/literary context, 2–3 synthesized ' + tr + ' cross-references, and thoughtful marriage & fatherhood application (<220 words)' : 'Explain context, ' + tr + ' cross-references, and practical application concisely (<130 words)') + ' without reproducing long copyrighted passages.';
        TELC.callAI({ taskId:'faith-qa', maxTokens:isDeep ? 1400 : 650, system:sys, prompt:'Translation: ' + tr + '. Passage: '+d.scripture+' ('+d.devoTheme+'). Question: '+q }, function (txt, err) {
          var meta = (txt && !err && TELC.aiCfg && TELC.aiCfg.lastModel) ? (TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
          var entry = { q:q, a:txt || (hit && hit.a) || off, ai:Boolean((txt && !err) || (hit && hit.ai)), depth:isDeep ? 'deep' : 'fast', tr:tr, meta:meta || (hit && hit.meta) || '' };
          var curList = TELC.state.faithQA[d.id] = getCleanFaithQA(d.id);
          var cIdx = -1; curList.forEach(function (it, idx) { if (cIdx === -1 && normFaithQ(it.q) === nq) cIdx = idx; });
          if (cIdx !== -1) curList.splice(cIdx, 1);
          curList.unshift(entry);
          TELC.state.faithQuestionDraft = ''; _hiQaNorm = nq;
          TELC.saveState(); TELC.renderMain(); setTimeout(function () { _hiQaNorm = ''; }, 1800);
        });
      },
      'faith-clr-qa': function () { TELC.state.faithQA[(TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()).id] = []; TELC.saveState(); TELC.renderMain(); },
      'v221-tog-faith-blk': function (el) {
        var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay(), bid = el.getAttribute('data-bid');
        TELC.state.dayBlocksDone[d.id] = TELC.state.dayBlocksDone[d.id] || {};
        var nx = !TELC.state.dayBlocksDone[d.id][bid]; TELC.state.dayBlocksDone[d.id][bid] = nx;
        var ov = getBlockOv(d.id, bid, true), sch = buildSchedule(d), blk = (sch.allBlocks || sch.blocks).filter(function (x) { return x.id === bid; })[0];
        if (nx && blk) { ov.frozenStartMin = blk.startMin; ov.frozenDur = blk.dur; ov.completedAtMin = getSnapNowMin(); } else { delete ov.frozenStartMin; delete ov.frozenDur; delete ov.completedAtMin; }
        if (bid === 'faith_eve_devo') { TELC.state.dayHabits[d.id] = TELC.state.dayHabits[d.id] || {}; TELC.state.dayHabits[d.id].sleep = nx; }
        TELC.saveState(true); TELC.renderMain();
      },
      'v221-faith-fam-ai': function () {
        var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay();
        TELC.state.faithFamilyDevo = TELC.state.faithFamilyDevo || {};
        var rec = TELC.state.faithFamilyDevo[d.id] = TELC.state.faithFamilyDevo[d.id] || { notes:'', prayer:'', aiPrompt:'' };
        var fb = 'Ask your 12yo & 8yo on ' + d.scripture + ': "Where do we see God\'s faithfulness in this passage, and what is one way we can encourage Mom tomorrow?" Close by praying together over your wife and 5m baby.';
        TELC.callAI({ taskId:'faith-fam-ai', maxTokens:320, system:'Warm Christian dad coach for a 20:00 family devotional with wife and 3 sons (12y, 8y, 5m). Give 1 engaging question for the 12yo & 8yo + 1 short family prayer focus (<75 words) on today\'s ESV passage.', prompt:'Passage: '+d.scripture+' ('+d.devoTheme+').' }, function (txt) {
          rec.aiPrompt = (txt && txt.trim()) ? txt.trim() : fb; TELC.saveState(true); TELC.renderMain();
        });
      },
      'v221-wall-push': function (el) {
        var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay(), srcK = el.getAttribute('data-src');
        var isFam = (srcK === 'fam');
        var txt = isFam ? (((TELC.state.faithFamilyDevo||{})[d.id]||{}).prayer||'') : (((TELC.state.faithEveningDevo||{})[d.id]||{}).gratitude||'');
        txt = String(txt).trim();
        if (!txt) { TELC.showToast('Write Note First', isFam ? 'Write a family prayer request first.' : 'Write an evening gratitude note first.', false); return; }
        TELC.state.faithWallEntries = TELC.state.faithWallEntries || [];
        TELC.state.faithWallEntries.unshift({ id:'fw_'+Date.now()+'_'+Math.floor(Math.random()*999), dateId:d.id, kind:isFam?'prayer':'gratitude', tag:isFam?'3 Boys (12y, 8y, 5m)':'Praise & Mercy', title:isFam?'20:00 Family Devotional Prayer':'Evening Devotional Gratitude', body:txt, answered:false, answeredDate:'', answerNote:'', updatedAt:Date.now(), deleted:false });
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast(isFam ? '🙏 Sent to Prayer Wall' : '🌿 Sent to Gratitude Wall', 'Saved to your 365-day Faith Wall below.', false);
      },
      'ex-mode': function (el) { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), c = dayCfg(d), lg = exLog(d, c); c.exerciseMode = lg.mode = el.getAttribute('data-mode'); c.exerciseMin = lg.min = Number(el.getAttribute('data-min'))||45; TELC.saveState(); TELC.renderMain(); },
      'ex-sleep': function (el) { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()); exLog(d, dayCfg(d)).sleep = Number(el.getAttribute('data-v'))||4; delete TELC.state.exerciseAdvice[d.id]; TELC.saveState(); TELC.renderMain(); },
      'ex-rep': function (el) { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), lg = exLog(d, dayCfg(d)), f = el.getAttribute('data-f'); lg[f] = Math.max(0, (Number(lg[f])||0) + Number(el.getAttribute('data-d'))); TELC.saveState(); TELC.renderMain(); },
      'ex-done': function () { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), lg = exLog(d, dayCfg(d)); TELC.state.dayHabits[d.id] = TELC.state.dayHabits[d.id]||{}; var nx = !lg.logged; lg.logged = TELC.state.dayHabits[d.id].fitness = nx; TELC.saveState(); TELC.renderMain(); },
      'ex-adapt': function () {
        var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), lg = exLog(d, dayCfg(d));
        TELC.callAI({ taskId:'ex-ai', maxTokens:380, system:'Concise 42yo dad fitness coach (Crosstrainer + Power Tower). Give a 4-bullet workout (<95 words) matched to sleep score.', prompt:'Day: '+d.label+', Sleep: '+lg.sleep+'/5, Mode: '+lg.mode+' ('+lg.min+'m).' }, function (txt) {
          TELC.state.exerciseAdvice[d.id] = txt || 'Steady 20m Zone 2 Crosstrainer + 3 clean Power Tower supersets leaving 2 reps in reserve.'; TELC.saveState(); TELC.renderMain();
        });
      },
      'rough-night': function () { var d = curDay(); TELC.state.dayConfigs[d.id] = Object.assign({}, PRESETS.disrupted); if (TELC.state.dayBlockOverrides) delete TELC.state.dayBlockOverrides[d.id]; if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id]; exLog(d, TELC.state.dayConfigs[d.id]).sleep = 2; TELC.state.activeTab = 'command'; TELC.saveState(); TELC.showToast('Disrupted-Night Schedule Active', '+60m morning rest, 25m midday power nap & 150m core output set.', false); TELC.renderMain(); },
      'fl-open-settings': function () { TELC.state.lastPrimaryTab = TELC.state.activeTab || 'family'; TELC.state.activeTab = 'settings'; TELC.state.settingsSubTab = 'family_loc'; TELC.saveState(); TELC.renderMain(); },
      'fl-wx-refresh': function () { TELC.FamLocGames.refreshWeather(true); },
      'fl-save-loc': function () {
        var g = function (id, fb) { var el = document.getElementById(id); return el ? el.value.trim() : fb; }, cur = TELC.FamLocGames.getLoc();
        var next = Object.assign({}, cur, { city:g('fl-city',cur.city), district:g('fl-dist',cur.district), postalCountry:g('fl-post',cur.postalCountry), radius:g('fl-rad',cur.radius), transport:g('fl-trans',cur.transport), localNotes:g('fl-notes',cur.localNotes), updatedAt:Date.now() });
        TELC.state.familyHomeLocation = next; TELC.saveState(true);
        var q = [next.district, next.city, String(next.postalCountry||'').split(',')[0]].filter(Boolean).join(' ') || next.city || 'Bremen';
        fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(q) + '&count=5&language=en&format=json').then(function (r) { return r.json(); }).then(function (d) {
          var hit = (d && d.results && d.results[0]) || null;
          if (!hit && next.city) return fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(next.city) + '&count=3&language=en&format=json').then(function (r2) { return r2.json(); }).then(function (d2) { return (d2 && d2.results && d2.results[0]) || null; });
          return hit;
        }).then(function (hit) {
          if (hit && typeof hit.latitude === 'number') { next.lat = hit.latitude; next.lon = hit.longitude; next.resolvedLabel = [next.district || hit.name, hit.admin1 || hit.country].filter(Boolean).join(', '); next.updatedAt = Date.now(); TELC.state.familyHomeLocation = next; TELC.saveState(true); }
          TELC.FamLocGames.refreshWeather(true); TELC.renderMain();
        }).catch(function () { TELC.FamLocGames.refreshWeather(true); TELC.renderMain(); });
      },
      'fl-bg-add': function () {
        var nEl = document.getElementById('fl-bg-name'), dEl = document.getElementById('fl-bg-dur'), vEl = document.getElementById('fl-bg-vibe');
        var raw = nEl ? nEl.value.trim() : ''; if (!raw) { TELC.showToast('Enter Game Name', 'Type one game or a comma-separated list of games.', false); return; }
        var dur = Number(dEl ? dEl.value : 35) || 35, vibe = vEl ? vEl.value : 'Family';
        TELC.state.familyBoardGames = TELC.state.familyBoardGames || [];
        var names = raw.split(/[,;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean), added = 0;
        names.forEach(function (nm, idx) {
          var ex = TELC.state.familyBoardGames.filter(function (g) { return g && String(g.name||'').toLowerCase() === nm.toLowerCase(); })[0];
          if (ex) { ex.deleted = false; ex.active = true; ex.durTag = dur; ex.vibe = vibe; ex.updatedAt = Date.now(); added++; }
          else { TELC.state.familyBoardGames.unshift({ id:'bg_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random()*999), name:nm, durTag:dur, vibe:vibe, active:true, updatedAt:Date.now(), deleted:false }); added++; }
        });
        if (nEl) nEl.value = ''; TELC.saveState(true); TELC.renderMain();
        TELC.showToast('🎲 Added ' + added + ' Game(s)', 'Ready for random or manual selection in Family Hub!', false);
      },
      'fl-bg-seed': function () {
        TELC.state.familyBoardGames = TELC.state.familyBoardGames || [];
        [['Uno',20,'Quick / Card'],['Dobble',20,'Quick / Card'],['Chess',35,'Strategy'],['Carcassonne',35,'Family'],['Labyrinth (Das verrückte Labyrinth)',35,'Family'],['Ticket to Ride (Zug um Zug)',60,'Strategy'],['Catan',60,'Strategy'],['Memory / Pairs',20,'Kids + Parents']].forEach(function (s, i) {
          TELC.state.familyBoardGames.push({ id:'bg_seed_' + i + '_' + Date.now(), name:s[0], durTag:s[1], vibe:s[2], active:true, updatedAt:Date.now(), deleted:false });
        });
        TELC.saveState(true); TELC.renderMain();
      },
      'fl-bg-tog': function (el) { var id = el.getAttribute('data-id'); (TELC.state.familyBoardGames||[]).forEach(function (g) { if (g && g.id === id) { g.active = (g.active === false); g.updatedAt = Date.now(); } }); TELC.saveState(true); TELC.renderMain(); },
      'fl-bg-del': function (el) { var id = el.getAttribute('data-id'); (TELC.state.familyBoardGames||[]).forEach(function (g) { if (g && g.id === id) { g.deleted = true; g.updatedAt = Date.now(); } }); TELC.saveState(true); TELC.renderMain(); },
      /* __V225_FAMILY_ACTIONS__ */
      'fam-tog-auto-ai': function () {
        var next = !(TELC.aiCfg && TELC.aiCfg.famAutoAi);
        if (TELC.aiCfg) TELC.aiCfg.famAutoAi = next;
        try {
          var cur = JSON.parse(window.localStorage.getItem('telc_personal_ai_v1') || '{}');
          cur.famAutoAi = next; window.localStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur));
        } catch (e) {}
        TELC.showToast(next ? '⚡ Family Auto-AI: ON' : '⚡ Family Auto-AI: OFF', next ? 'Auto-personalises your 4 cards on first visit each day.' : 'Uses instant daily rotation until you tap AI Refresh.', false);
        TELC.renderMain();
      },
      'fam-ai-daily': function (_el, _ev, isSilentAuto) {
        if (TELC.isBusy('fam-daily-plan')) return;
        var FH = TELC._famHub, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d), st = TELC.state;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { if (!isSilentAuto) TELC.openAiModal(); return; }
        var pNotes = st.familyPersonNotes[d.id] || {}, fChk = st.familyChecks[d.id] || {};
        var sleepSc = (st.exerciseLogs && st.exerciseLogs[d.id] && st.exerciseLogs[d.id].sleep) || 4;
        var prevIds = Object.keys(st.familyDailyPlans || {}).sort().slice(-2);
        var recentTxt = prevIds.map(function (pid) {
          var mp = (st.familyDailyPlans[pid] && st.familyDailyPlans[pid].members) || {};
          return Object.keys(mp).map(function (k) { return k + ': ' + ((mp[k].tasks || []).join('; ')); }).join(' | ');
        }).join('\n');
        var sys = 'Warm, practical Christian marriage & fatherhood coach for a 42yo dad in Germany with his wife and 3 sons (12y, 8y, 5m baby). Return ONLY valid JSON: {"wife":{"tasks":["task1","task2","task3"],"idea":"1-line spotlight tip"},"son12":{"tasks":["...3"],"idea":"..."},"son8":{"tasks":["...3"],"idea":"..."},"baby5m":{"tasks":["...3"],"idea":"..."}}. Keep each task concise (<13 words), specific, unplugged, and age-appropriate. Avoid repeating recent tasks.';
        var pr = 'Date: ' + d.shortDate + (d.isHoliday ? ' (' + d.holidayName + ')' : '') + ' | Planned Family Time: ' + (cfg.familyMin || 150) + 'm | Baby-Night Sleep: ' + sleepSc + '/5.\nPersonal Notes: ' + JSON.stringify(pNotes) + (recentTxt ? '\nAvoid repeating recent: ' + recentTxt : '') + (TELC.FamLocGames ? '\n' + TELC.FamLocGames.promptContext() : '');
        TELC.callAI({ taskId:'fam-daily-plan', expectJson:true, temp:0.55, maxTokens:2200, system:sys, prompt:pr }, function (js, err) {
          if (!js || typeof js !== 'object' || !js.wife) {
            if (!isSilentAuto) TELC.showToast('Family AI Notice', err || 'Kept curated daily rotation.', false);
            return;
          }
          var members = {};
          FH.FAM_META.forEach(function (m, idx) {
            var curP = FH.getMemberPlan(d, m, idx), inc = js[m.key] || {};
            var incT = Array.isArray(inc.tasks) ? inc.tasks : [];
            var mergedTasks = [0, 1, 2].map(function (slot) {
              return fChk[m.key + '_' + slot] ? curP.tasks[slot] : String(incT[slot] || curP.tasks[slot]).trim();
            });
            members[m.key] = { tasks:mergedTasks, idea:String(inc.idea || curP.idea).trim() };
          });
          st.familyDailyPlans = st.familyDailyPlans || {};
          var meta = (TELC.aiCfg && TELC.aiCfg.lastModel) ? (TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
          st.familyDailyPlans[d.id] = { updatedAt:Date.now(), aiMeta:meta, members:members };
          if (st.familyExtraTasks && st.familyExtraTasks[d.id]) st.familyExtraTasks[d.id].hiddenBase = {};
          var pKeys = Object.keys(st.familyDailyPlans).sort();
          while (pKeys.length > 21) delete st.familyDailyPlans[pKeys.shift()];
          TELC.saveState(true); TELC.renderMain();
          if (!isSilentAuto) TELC.showToast('✨ 4 Family Cards Personalised', 'Checked items, custom tasks & pinned routines preserved.', false);
        });
      },
      'fam-mem-ai': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', tid = 'fam-mem-' + mk;
        if (TELC.isBusy(tid)) return;
        var FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var mIdx = 0, mObj = FH.FAM_META.filter(function (x, i) { if (x.key === mk) mIdx = i; return x.key === mk; })[0] || FH.FAM_META[0];
        var plan = FH.getMemberPlan(d, mObj, mIdx), extDay = (st.familyExtraTasks && st.familyExtraTasks[d.id]) || {};
        var existing = [].concat(plan.tasks, ((st.familyPinnedTasks && st.familyPinnedTasks[mk]) || []).map(function (x) { return x.text; }), (extDay[mk] || []).map(function (x) { return x.text; }));
        var note = (st.familyPersonNotes[d.id] && st.familyPersonNotes[d.id][mk]) || '';
        var addExtra = function (txt, isAi) {
          st.familyExtraTasks = st.familyExtraTasks || {};
          st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
          st.familyExtraTasks[d.id][mk] = st.familyExtraTasks[d.id][mk] || [];
          st.familyExtraTasks[d.id][mk].push({ id:'ft_' + Date.now() + '_' + Math.floor(Math.random() * 999), text:txt, src:isAi ? 'ai' : 'user', updatedAt:Date.now() });
          TELC.saveState(true); TELC.renderMain();
        };
        var pickOffline = function () {
          var pool = []; mObj.sets.forEach(function (s) { pool = pool.concat(s[0], [s[1]]); });
          var fresh = pool.filter(function (t) { return existing.indexOf(t) === -1; });
          return fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : pool[0];
        };
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { addExtra(pickOffline(), false); return; }
        TELC.callAI({
          taskId:tid, temp:0.65, maxTokens:180,
          system:'Practical Christian husband & dad coach in Germany. Suggest ONE specific, actionable micro-activity or task (<16 words, plain text, no quotes or bullets) tailored strictly to: ' + mObj.role + '.',
          prompt:'Date: ' + d.shortDate + (note ? ' | Dad Note: ' + note : '') + ' | ' + (TELC.FamLocGames ? TELC.FamLocGames.promptContext() + ' | ' : '') + 'Already on card (do NOT duplicate): ' + existing.join(' ; ')
        }, function (txt, err) {
          var clean = String(txt || '').replace(/^[\s\-*•"']+|["'\s]+$/g, '').trim();
          addExtra((clean && !err) ? clean : pickOffline(), Boolean(clean && !err));
        });
      },
      'fam-add-task': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var inp = document.querySelector('[data-fam-draft="' + mk + '"]');
        var txt = String((inp ? inp.value : FH.ui.drafts[mk]) || '').trim();
        if (!txt) { TELC.showToast('Enter Activity First', 'Type a custom task or activity before clicking + Add.', false); return; }
        st.familyExtraTasks = st.familyExtraTasks || {};
        st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        st.familyExtraTasks[d.id][mk] = st.familyExtraTasks[d.id][mk] || [];
        st.familyExtraTasks[d.id][mk].push({ id:'ft_' + Date.now() + '_' + Math.floor(Math.random() * 999), text:txt, src:'user', updatedAt:Date.now() });
        FH.ui.drafts[mk] = ''; TELC.saveState(true); TELC.renderMain();
        var nextIn = document.querySelector('[data-fam-draft="' + mk + '"]'); if (nextIn) nextIn.focus();
      },
      'fam-del-task': function (el) {
        var mk = el.getAttribute('data-m'), id = el.getAttribute('data-id'), st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        if (st.familyExtraTasks && st.familyExtraTasks[d.id] && Array.isArray(st.familyExtraTasks[d.id][mk])) {
          st.familyExtraTasks[d.id][mk] = st.familyExtraTasks[d.id][mk].filter(function (x) { return x && x.id !== id; });
        }
        if (st.familyChecks && st.familyChecks[d.id]) delete st.familyChecks[d.id][id];
        TELC.saveState(true); TELC.renderMain();
      },
      'fam-hide-base': function (el) {
        var ck = el.getAttribute('data-ck'), st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        st.familyExtraTasks = st.familyExtraTasks || {};
        st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        st.familyExtraTasks[d.id].hiddenBase = st.familyExtraTasks[d.id].hiddenBase || {};
        st.familyExtraTasks[d.id].hiddenBase[ck] = true;
        TELC.saveState(true); TELC.renderMain();
      },
      'fam-pin-text': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', txt = String(el.getAttribute('data-txt') || '').trim(), st = TELC.state;
        if (!txt) return;
        st.familyPinnedTasks = st.familyPinnedTasks || {};
        var list = st.familyPinnedTasks[mk] = st.familyPinnedTasks[mk] || [];
        if (list.some(function (x) { return !x.deleted && String(x.text || '').toLowerCase() === txt.toLowerCase(); })) {
          TELC.showToast('Already Pinned', 'This task is already in your daily routine for this card.', false); return;
        }
        list.push({ id:'fp_' + Date.now() + '_' + Math.floor(Math.random() * 999), text:txt, updatedAt:Date.now() });
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('📌 Pinned to Daily Routine', 'Appears fresh every day until unpinned.', false);
      },
      'fam-unpin': function (el) {
        var mk = el.getAttribute('data-m'), id = el.getAttribute('data-id'), st = TELC.state;
        if (st.familyPinnedTasks && Array.isArray(st.familyPinnedTasks[mk])) {
          st.familyPinnedTasks[mk] = st.familyPinnedTasks[mk].filter(function (x) { return x && x.id !== id; });
          TELC.saveState(true); TELC.renderMain();
        }
      },
      'fam-combo-type': function (el) { TELC._famHub.ui.cType = el.getAttribute('data-t') || 'mom_relief'; TELC.renderMain(); },
      'fam-combo-dur': function (el) { TELC._famHub.ui.cDur = Number(el.getAttribute('data-dur')) || 35; TELC.renderMain(); },
      'fam-combo-nav': function (el) {
        var FH = TELC._famHub, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), list = FH.getComboList(d);
        if (!list.length) return;
        var cur = Number(FH.ui.cIdx[d.id]) || 0;
        FH.ui.cIdx[d.id] = (cur + (Number(el.getAttribute('data-d')) || 1) + list.length) % list.length;
        TELC.renderMain();
      },
      'fam-combo-push': function (el) {
        var FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var item = FH.getComboList(d)[Number(el.getAttribute('data-idx')) || 0]; if (!item) return;
        var shortTxt = String(item.text || '').split('\n')[0].slice(0, 96) + (String(item.text || '').length > 96 ? '…' : '');
        st.familyExtraTasks = st.familyExtraTasks || {};
        var dayMap = st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        var targets = item.type === 'mom_relief' ? [['wife','☕ Enjoy ' + (item.dur||35) + 'm uninterrupted quiet rest (Dad has all 3 boys)'],['son12',shortTxt],['son8',shortTxt],['baby5m',shortTxt]]
          : [['wife',shortTxt],['son12',shortTxt],['son8',shortTxt],['baby5m',shortTxt]];
        targets.forEach(function ( pair, idx) {
          dayMap[pair[0]] = dayMap[pair[0]] || [];
          dayMap[pair[0]].push({ id:'ft_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 99), text:pair[1], src:'ai', updatedAt:Date.now() });
        });
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('➕ Added to All 4 Cards', 'Check off as you enjoy the activity together!', false);
      },
      /* __V226_FAMILY_ACTIONS__ */
      'fam-own-tog': function () {
        var FH = TELC._famHub, FL = TELC.FamLocGames, ui = FH.ui;
        ui.ownOpen = !ui.ownOpen; ui.editId = '';
        if (ui.ownOpen && !ui.ownText && ui.cType === 'board_game' && ui.bgPick !== 'random' && FL) {
          var g = FL.getGames(false).filter(function (x) { return x.id === ui.bgPick; })[0];
          if (g) ui.ownText = '🎲 Family Board Game: ' + g.name + ' — ';
        }
        TELC.renderMain();
      },
      'fam-own-cancel': function () { var ui = TELC._famHub.ui; ui.ownOpen = false; ui.ownText = ''; ui.editId = ''; TELC.renderMain(); },
      'fam-combo-edit': function (el) {
        var FH = TELC._famHub, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), it = FH.getComboList(d)[Number(el.getAttribute('data-idx')) || 0];
        if (!it) return;
        FH.ui.ownOpen = true; FH.ui.editId = it.id; FH.ui.ownText = it.text || ''; FH.ui.cType = it.type || FH.ui.cType; FH.ui.cDur = it.dur || FH.ui.cDur;
        TELC.renderMain();
      },
      'fam-own-save': function () {
        var FH = TELC._famHub, FL = TELC.FamLocGames, ui = FH.ui, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var ta = document.getElementById('fam-own-ta'), txt = String((ta ? ta.value : ui.ownText) || '').trim();
        if (!txt) { TELC.showToast('Write Activity First', 'Enter your combined family activity idea before saving.', false); return; }
        st.familyComboHistory = st.familyComboHistory || {};
        var raw = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice(), now = Date.now(), saved = null;
        if (ui.editId) {
          raw.forEach(function (x) { if (x && x.id === ui.editId) { x.text = txt; x.type = ui.cType; x.dur = ui.cDur; x.updatedAt = now; saved = x; } });
        }
        if (!saved) {
          saved = { id:'fc_' + now + '_' + Math.floor(Math.random()*99), type:ui.cType, dur:ui.cDur, text:txt, src:'user', meta:'', updatedAt:now, deleted:false };
          raw.unshift(saved); ui.cIdx[d.id] = 0;
        }
        st.familyIdea[d.id] = txt;
        if (ui.ownStar && FL) {
          st.familyComboFavorites = st.familyComboFavorites || [];
          var sg = FL.sig(saved.type, txt), ex = st.familyComboFavorites.filter(function (f) { return f && f.sig === sg; })[0];
          if (ex) { ex.deleted = false; ex.text = txt; ex.updatedAt = now; }
          else st.familyComboFavorites.unshift({ id:'fav_' + now, sig:sg, type:saved.type, dur:saved.dur, text:txt, note:'', src:'user', timesDone:1, lastDoneDate:d.id, updatedAt:now, deleted:false });
        }
        ui.ownOpen = false; ui.ownText = ''; ui.ownStar = false; ui.editId = '';
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('✍️ Custom Activity Saved', 'Ready on today\'s card!', false);
      },
      'fam-bg-play-now': function () {
        var FH = TELC._famHub, FL = TELC.FamLocGames, ui = FH.ui, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var games = FL ? FL.getGames(true) : [];
        if (!games.length) { TELC.showToast('Board Games Shelf Empty', 'Add your family board games in ⚙️ Settings → 🏡 Location & Games first!', false); if (TELC.actions['fl-open-settings']) TELC.actions['fl-open-settings'](); return; }
        var g = ui.bgPick !== 'random' ? games.filter(function (x) { return x.id === ui.bgPick; })[0] : null;
        if (!g) g = FL.pickRandomGame(ui.cDur);
        var dur = Number(g.durTag) || ui.cDur || 35, now = Date.now();
        var txt = '🎲 Board Game Session: ' + g.name + ' (' + dur + 'm • ' + (g.vibe||'Family') + ') — 12yo & 8yo set up the board while 5m baby joins nearby on the playmat or in the carrier!';
        st.familyComboHistory = st.familyComboHistory || {};
        var arr = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice();
        arr.unshift({ id:'fc_' + now, type:'board_game', dur:dur, text:txt, gameName:g.name, src:'user', meta:'Shelf Pick', updatedAt:now, deleted:false });
        st.familyIdea[d.id] = txt; ui.cIdx[d.id] = 0;
        TELC.saveState(true); TELC.renderMain();
      },
      'fam-bg-reroll': function () { TELC._famHub.ui.cType = 'board_game'; TELC._famHub.ui.bgPick = 'random'; TELC.actions['fam-idea'](); },
      'fam-lib-tog': function () { TELC._famHub.ui.libOpen = !TELC._famHub.ui.libOpen; TELC.renderMain(); },
      'fam-lib-tab': function (el) { TELC._famHub.ui.libTab = el.getAttribute('data-tab') || 'fav'; TELC.renderMain(); },
      'fam-fav-tog': function (el) {
        var FH = TELC._famHub, FL = TELC.FamLocGames, st = TELC.state, dayId = el.getAttribute('data-day'), id = el.getAttribute('data-id');
        var list = (dayId && st.familyComboHistory && st.familyComboHistory[dayId]) ? st.familyComboHistory[dayId] : FH.getComboList(TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var it = (list || []).filter(function (x) { return x && x.id === id; })[0]; if (!it || !FL) return;
        st.familyComboFavorites = st.familyComboFavorites || [];
        var sg = FL.sig(it.type, it.text), ex = st.familyComboFavorites.filter(function (f) { return f && f.sig === sg; })[0], now = Date.now();
        if (ex && !ex.deleted) { ex.deleted = true; ex.updatedAt = now; TELC.showToast('Removed from Do Again', 'Unstarred from favorites.', false); }
        else if (ex) { ex.deleted = false; ex.updatedAt = now; TELC.showToast('⭐ Saved to Do Again!', 'Restored to your permanent favorites shelf.', false); }
        else { st.familyComboFavorites.unshift({ id:'fav_' + now + '_' + Math.floor(Math.random()*99), sig:sg, type:it.type||'mom_relief', dur:it.dur||35, text:it.text, note:'', gameName:it.gameName||'', src:it.src||'ai', timesDone:1, lastDoneDate:dayId||curDay().id, updatedAt:now, deleted:false }); TELC.showToast('⭐ Saved to "Do Again"!', 'Stored permanently in your family favorites library.', false); }
        TELC.saveState(true); TELC.renderMain();
      },
      'fam-fav-unstar': function (el) {
        var fid = el.getAttribute('data-fid');
        (TELC.state.familyComboFavorites || []).forEach(function (f) { if (f && f.id === fid) { f.deleted = true; f.updatedAt = Date.now(); } });
        TELC.saveState(true); TELC.renderMain();
      },
      'fam-fav-note-tog': function (el) { var ui = TELC._famHub.ui, fid = el.getAttribute('data-fid'); ui.favNoteId = ui.favNoteId === fid ? '' : fid; TELC.renderMain(); },
      'fam-fav-note-save': function (el) {
        var fid = el.getAttribute('data-fid'), inp = document.getElementById('fam-fav-note-in'), val = inp ? inp.value.trim() : '';
        (TELC.state.familyComboFavorites || []).forEach(function (f) { if (f && f.id === fid) { f.note = val; f.updatedAt = Date.now(); } });
        TELC._famHub.ui.favNoteId = ''; TELC.saveState(true); TELC.renderMain();
      },
      'fam-do-today': function (el) {
        var FH = TELC._famHub, FL = TELC.FamLocGames, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id'), dayId = el.getAttribute('data-day'), srcItem = null;
        if (kind === 'fav') srcItem = (st.familyComboFavorites || []).filter(function (f) { return f && f.id === id; })[0];
        else srcItem = ((st.familyComboHistory && st.familyComboHistory[dayId]) || []).filter(function (x) { return x && x.id === id; })[0];
        if (!srcItem) return;
        var now = Date.now(), fav = FL ? FH.findFav(srcItem.type, srcItem.text) : null;
        if (fav && fav.lastDoneDate !== d.id) { fav.timesDone = (Number(fav.timesDone) || 1) + 1; fav.lastDoneDate = d.id; fav.updatedAt = now; }
        st.familyComboHistory = st.familyComboHistory || {};
        var arr = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice();
        arr.unshift({ id:'fc_' + now, type:srcItem.type||'mom_relief', dur:srcItem.dur||35, text:srcItem.text, src:srcItem.src||'user', meta:'Replayed', updatedAt:now, deleted:false });
        st.familyIdea[d.id] = srcItem.text; FH.ui.cIdx[d.id] = 0;
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('🚀 Slotted for Today!', 'Loaded onto today\'s Combined Activity card.', false);
      },
      'fam-hist-del-ask': function (el) { TELC._famHub.ui.delAskId = el.getAttribute('data-id') || ''; TELC.renderMain(); },
      'fam-hist-del-no': function () { TELC._famHub.ui.delAskId = ''; TELC.renderMain(); },
      'fam-hist-del-yes': function (el) {
        var dayId = el.getAttribute('data-day'), id = el.getAttribute('data-id'), st = TELC.state;
        if (st.familyComboHistory && Array.isArray(st.familyComboHistory[dayId])) {
          st.familyComboHistory[dayId].forEach(function (x) { if (x && x.id === id) { x.deleted = true; x.updatedAt = Date.now(); } });
        }
        TELC._famHub.ui.delAskId = ''; TELC.saveState(true); TELC.renderMain();
      },
      'fam-idea': function () {
        if (TELC.isBusy('fam-ai')) return;
        var FH = TELC._famHub, FL = TELC.FamLocGames, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var tp = FH.COMBO_TYPES.filter(function (x) { return x[0] === FH.ui.cType; })[0] || FH.COMBO_TYPES[0], dur = FH.ui.cDur || 35;
        var loc = FL ? FL.getLoc() : {}, area = FL ? FL.areaLabel(loc) : 'Bremen', wx = FL ? FL.getWeather(true) : null, ctx = FL ? FL.promptContext() : '';
        var games = FL ? FL.getGames(true) : [], chosenGame = null, bonusGame = null;
        if (tp[0] === 'board_game') {
          if (!games.length) { TELC.showToast('Add Your Board Games First', 'Opening Settings → 🏡 Location & Games so you can add your shelf!', false); if (TELC.actions['fl-open-settings']) TELC.actions['fl-open-settings'](); return; }
          chosenGame = FH.ui.bgPick !== 'random' ? games.filter(function (g) { return g.id === FH.ui.bgPick; })[0] : null;
          if (!chosenGame) chosenGame = FL.pickRandomGame(dur);
        } else if (tp[0] === 'surprise' && games.length && FL) {
          bonusGame = FL.pickRandomGame(dur);
        }
        var wxHint = wx ? (' [' + wx.badge + ']') : '';
        var offMap = {
          mom_relief: '☕ Mom-Relief Mission (' + dur + 'm' + wxHint + '): Pop your 5m baby in the carrier/stroller and lead your 12yo & 8yo on a ' + (wx && wx.wet ? 'cozy indoor card tournament & snack mission' : 'brisk neighborhood scout walk around ' + area) + ' so Mom enjoys uninterrupted quiet!',
          local_area: '🗺️ Local Area Outing (' + dur + 'm • ' + area + wxHint + '): ' + (wx && wx.wet ? 'Visit a covered local spot (library, indoor pool, or cozy café/museum near ' + area + ')' : 'Explore a nearby park or river/woods trail around ' + (loc.localNotes || area)) + ' with stroller/carrier for the 5m baby and a landmark challenge for the 12yo & 8yo.',
          board_game: '🎲 Family Board Game (' + dur + 'm): Play "' + (chosenGame ? chosenGame.name : 'Family Favorite') + '"! Let the 12yo & 8yo set up teams or a fun house twist while the 5m baby relaxes right beside you on the playmat.',
          surprise: '✨ Option A (' + dur + 'm' + wxHint + '): Living-room adventure fort & hot drinks with Wife and all 3 boys.' + (bonusGame ? '\n🎲 Option B (Random Shelf Pick): Pull "' + bonusGame.name + '" (' + (bonusGame.durTag||35) + 'm) off your game shelf for a family round!' : ''),
          indoor: '🏠 Cozy Indoor Game (' + dur + 'm): Team charades or table challenge (12yo & 8yo vs. Parents) while 5m baby enjoys tummy-time beside you.',
          outdoor: '🌲 Fresh-Air Loop (' + dur + 'm • ' + area + wxHint + '): ' + (wx && wx.wet ? 'Rain-jacket puddle & umbrella walk (carrier under cover) followed by warm tea!' : 'Stroller/carrier walk around ' + area + ' — 12yo navigates, 8yo spots 5 nature finds.'),
          build: '🛠️ Build Challenge (' + dur + 'm): Lego/craft bridge or tower challenge for the 12yo & 8yo (judged by Mom & Dad) with 5m baby on the mat.',
          faith_story: '📖 Gratitude & Story Circle (' + dur + 'm): Share one mercy from today, co-invent a 3-brother adventure story, and close with a short family blessing.'
        };
        var prev = FH.getComboList(d).map(function (x) { return x.text; }).slice(0, 3).join(' | ');
        var saveCombo = function (txt, meta) {
          st.familyComboHistory = st.familyComboHistory || {};
          var arr = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice(), now = Date.now();
          arr.unshift({ id:'fc_' + now, type:tp[0], dur:dur, text:txt, gameName:chosenGame ? chosenGame.name : '', src:'ai', meta:meta||'', updatedAt:now, deleted:false });
          if (arr.length > 10) arr.length = 10;
          var dKeys = Object.keys(st.familyComboHistory).sort(); while (dKeys.length > 35) delete st.familyComboHistory[dKeys.shift()];
          st.familyIdea[d.id] = txt; FH.ui.cIdx[d.id] = 0;
          TELC.saveState(true); TELC.renderMain();
        };
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { saveCombo(offMap[tp[0]] || offMap.mom_relief, ''); return; }
        var extraSpec = tp[0] === 'board_game' && chosenGame
          ? ('Chosen Board Game from our shelf: "' + chosenGame.name + '" (' + (chosenGame.vibe||'Family') + '). Design a fun ' + dur + 'm family setup/team twist for our 12yo & 8yo, how Wife joins or rests, and how 5m baby is included nearby.')
          : tp[0] === 'surprise' && bonusGame
            ? ('Give TWO crisp options (<95 words total): Option A = a weather-smart surprise activity; Option B = playing our randomised shelf board game "' + bonusGame.name + '" with a fun family twist!')
            : tp[0] === 'local_area'
              ? ('Suggest a real, specific family-friendly venue, park, seasonal happening, or outing in/around ' + area + ' matched to today\'s live weather and stroller/carrier practicality for our 5m baby + 12yo & 8yo.')
              : ('Match today\'s live weather in ' + area + ' and explain how 12yo, 8yo, and 5m baby (carrier/stroller/playmat) participate.');
        TELC.callAI({
          taskId:'fam-ai', useSearch:(tp[0] === 'local_area'), temp:0.65, maxTokens:(dur >= 60 || bonusGame || tp[0] === 'local_area') ? 520 : 340,
          system:'Practical Christian dad coach with wife and 3 sons (12y, 8y, 5m baby). Suggest a ' + dur + '-minute activity (<95 words) for mode "' + tp[1] + '". ' + extraSpec,
          prompt:'Date: ' + d.shortDate + (d.isHoliday ? ' (' + d.holidayName + ')' : '') + ' | ' + ctx + (prev ? ' | Do not repeat: ' + prev : '')
        }, function (txt, err) {
          var meta = (txt && !err && TELC.aiCfg && TELC.aiCfg.lastModel) ? ((tp[0] === 'local_area' ? '🔍 ' : '') + TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
          saveCombo((txt && !err) ? txt.trim() : (offMap[tp[0]] || offMap.mom_relief), meta);
        });
      },
      'export-json': function () {
        TELC.SafeStorage.flushAll();
        try { var b = new Blob([JSON.stringify(TELC.state, null, 2)], {type:'application/json'}), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'telc-command-backup-' + TELC.state.selectedDayId + '.json'; document.body.appendChild(a); a.click(); document.body.removeChild(a); }
        catch (e) { TELC.copyTextSafe(JSON.stringify(TELC.state)); }
        TELC.showToast('Backup Ready', 'Full 27-day state exported.', false);
      },
      'copy-mod': function (el) {
        var nm = el.getAttribute('data-nm') || '';
        TELC.copyTextSafe(nm);
        TELC.showToast('File Path Copied', 'Copied "' + nm + '" — upload just this small file in AI chats!', false);
      }
    });

    /* Global Delegated Listeners */
    document.addEventListener('click', function (ev) {
      var el = ev.target.closest('[data-act]'); if (!el) return;
      var fn = TELC.actions[el.getAttribute('data-act')]; if (fn) fn(el, ev);
    });

    document.addEventListener('change', function (ev) {
      var t = ev.target; if (!t) return;
      var d = curDay();
      if (t.hasAttribute('data-mock')) { TELC.renderStudyStage(); }
      else if (t.id === 'day-select') { TELC.state.selectedDayId = t.value; TELC.saveState(); TELC.renderMain(); }
      else if (t.id === 'sel-wp') { TELC.state.activeWritePrompt = t.value; delete TELC.aiOutputs.grades.brief; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-cloze')) { var g = t.getAttribute('data-cloze'); if (t.value==='') delete TELC.state.sbClozeAnswers[g]; else TELC.state.sbClozeAnswers[g] = Number(t.value); TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-cfilt')) { TELC.state[t.getAttribute('data-cfilt')] = t.value; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-sched-gap')) {
        if (!TELC.state.dayTransitionMin) TELC.state.dayTransitionMin = {};
        TELC.state.dayTransitionMin[d.id] = Math.max(0, Number(t.value) || 0);
        TELC.saveState(); TELC.renderMain();
      }
      else if (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end')) {
        if (!t.value) return;
        t.setAttribute('data-dirty', '1');
        var sBid = t.getAttribute(t.hasAttribute('data-sched-start') ? 'data-sched-start' : 'data-sched-end');
        var onPhone = Boolean(TELC.device && TELC.device.mode === 'phone');
        if (onPhone || document.activeElement !== t) {
          if (commitCardTimeInputs(sBid)) TELC.renderMain();
        }
      }
      else if (t.hasAttribute('data-cfg')) {
        var c = dayCfg(d), k = t.getAttribute('data-cfg');
        c[k] = (t.type==='range'||t.type==='number') ? Number(t.value) : t.value;
        c.id = 'custom';
        var ovMap = getDayOvMap(d.id, false);
        if (k === 'breakfastTime' && ovMap.breakfast) { delete ovMap.breakfast.startMin; delete ovMap.breakfast.customAnchorMin; }
        if (k === 'lunchTime' && ovMap.lunch) { delete ovMap.lunch.startMin; delete ovMap.lunch.customAnchorMin; }
        if (k === 'dinnerTime' && ovMap.dinner) { delete ovMap.dinner.startMin; delete ovMap.dinner.customAnchorMin; }
        if (k === 'exerciseTime' && ovMap.exercise) { delete ovMap.exercise.startMin; delete ovMap.exercise.manualAnchorMin; }
        if (k === 'studyMin') ['study_out1','study_rep','study_teach','study_out2','study_drill','study_inp','study_vocab'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'familyMin') ['fam_aft','fam_eve'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'exerciseMin' && ovMap.exercise) delete ovMap.exercise.dur;
        if (k === 'napMin' && ovMap.nap) delete ovMap.nap.dur;
        TELC.saveState(); TELC.renderMain();
      }
      else if (t.hasAttribute('data-cfg-bool')) {
        var bk = t.getAttribute('data-cfg-bool');
        dayCfg(d)[bk] = !!t.checked;
        if (bk === 'anchorMeals') {
          var ovm = getDayOvMap(d.id, false);
          ['breakfast','lunch','dinner'].forEach(function (mid) { if (ovm[mid]) { delete ovm[mid].pinned; delete ovm[mid].startMin; } });
        }
        TELC.saveState(); TELC.renderMain();
      }
      else if (t.hasAttribute('data-fam-bgsel')) { var ui = TELC._famHub.ui; ui.bgPick = t.value; if (t.value !== 'random' && TELC.FamLocGames) { var g = TELC.FamLocGames.getGames(false).filter(function(x){return x.id===t.value;})[0]; if (g && g.durTag) ui.cDur = Number(g.durTag)||ui.cDur; } TELC.renderMain(); }
      else if (t.hasAttribute('data-fam-ownstar')) { TELC._famHub.ui.ownStar = !!t.checked; }
      else if (t.hasAttribute('data-fam-lib-type')) { TELC._famHub.ui.libType = t.value; TELC.renderMain(); }
      else if (t.hasAttribute('data-fchk')) { var ld = TELC.getActivePillarDay ? TELC.getActivePillarDay() : d; TELC.state.familyChecks[ld.id] = TELC.state.familyChecks[ld.id]||{}; TELC.state.familyChecks[ld.id][t.getAttribute('data-fchk')] = !!t.checked; TELC.saveState(); TELC.renderMain(); }
      else if (false) { TELC.state.familyChecks[d.id] = TELC.state.familyChecks[d.id]||{}; TELC.state.familyChecks[d.id][t.getAttribute('data-fchk')] = !!t.checked; TELC.saveState(); TELC.renderMain(); }
      else if (t.id === 'imp-json' && t.files && t.files[0]) {
        var r = new FileReader(); r.onload = function (e) { try { TELC.hydrateState(JSON.parse(e.target.result)); TELC.saveState(true); TELC.showToast('Backup Restored', 'All saved sprint & plugin progress hydrated.', false); TELC.renderMain(); } catch (err) { TELC.showToast('Invalid JSON', 'Could not parse backup.', false); } }; r.readAsText(t.files[0]);
      } else if (t.id === 'imp-cart' && t.files && t.files[0]) {
        var rc = new FileReader(); rc.onload = function (e) {
          try {
            var pack = JSON.parse(e.target.result);
            if (!pack.title || !Array.isArray(pack.items)) throw new Error('Cartridge needs "title" and "items" array.');
            pack.id = pack.id || ('c' + Date.now());
            TELC.state.customCartridges = (TELC.state.customCartridges || []).filter(function (x) { return x.id !== pack.id; });
            TELC.state.customCartridges.push(pack);
            TELC.state.activeTab = 'study'; TELC.state.studySubTab = 'cart_' + pack.id;
            TELC.saveState(true); TELC.showToast('Cartridge Mounted!', 'Loaded "' + pack.title + '" into Study Hub.', false); TELC.renderMain();
          } catch (err) { TELC.showToast('Cartridge Error', err.message, false); }
        }; rc.readAsText(t.files[0]);
      }
    });

    document.addEventListener('input', function (ev) {
      var t = ev.target; if (!t) return;
      var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay(), st = TELC.state;
      if (t.hasAttribute('data-de-in')) { var sk = t.getAttribute('data-de-in'); st[sk] = st[sk]||{}; st[sk][t.getAttribute('data-de-id')] = t.value; TELC.saveState(); }
      else if (t.id === 'write-ed') {
        st.writeDrafts[st.activeWritePrompt] = t.value; TELC.saveState();
        var wc = t.value.trim() ? t.value.trim().split(/\s+/).length : 0, b = document.getElementById('write-wc');
        if (b) { b.textContent = wc + ' words (Target 80–120)'; b.className = 'tg !text-xs ' + (wc >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'); }
      } else if (t.id === 'oral-ed') { st.oralNotes[st.activeOralCat+'-'+(st.activeOralIdx||0)] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-card-in')) { st.drillTexts[t.getAttribute('data-card-in')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-rd-id')) { redrill.answers[t.getAttribute('data-rd-id')] = t.value; }
      else if (t.hasAttribute('data-mock')) { var m = t.getAttribute('data-mock'); st.mockScores[m] = st.mockScores[m]||{}; st.mockScores[m][t.getAttribute('data-mf')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-fjrn')) { var fk = t.getAttribute('data-fjrn'); st.faithJournal[d.id] = st.faithJournal[d.id]||{obs:'',app:'',prayer:''}; st.faithJournal[d.id][fk] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-ffam')) { st.faithFamilyDevo = st.faithFamilyDevo||{}; st.faithFamilyDevo[d.id] = st.faithFamilyDevo[d.id]||{notes:'',prayer:'',aiPrompt:''}; st.faithFamilyDevo[d.id][t.getAttribute('data-ffam')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-feve')) { st.faithEveningDevo = st.faithEveningDevo||{}; st.faithEveningDevo[d.id] = st.faithEveningDevo[d.id]||{gratitude:'',surrender:'',prayer:''}; st.faithEveningDevo[d.id][t.getAttribute('data-feve')] = t.value; TELC.saveState(); }
      else if (t.id === 'faith-q-in') { st.faithQuestionDraft = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-ex-in')) { var ef = t.getAttribute('data-ex-in'), lg = exLog(d, dayCfg(d)); lg[ef] = ef==='notes' ? t.value : Math.max(0, Number(t.value)||0); TELC.saveState(); }
      else if (t.hasAttribute('data-fam-draft')) { if (TELC._famHub) TELC._famHub.ui.drafts[t.getAttribute('data-fam-draft')] = t.value; }
      else if (t.hasAttribute('data-fam-ownta')) { if (TELC._famHub) TELC._famHub.ui.ownText = t.value; }
      else if (t.hasAttribute('data-fam-lib-q')) { var pos = t.selectionStart || t.value.length; TELC._famHub.ui.libQ = t.value; TELC.renderMain(); var qEl = document.querySelector('[data-fam-lib-q="1"]'); if (qEl) { qEl.focus(); try { qEl.setSelectionRange(pos, pos); } catch (e) {} } }
      else if (t.hasAttribute('data-fpnote')) { st.familyPersonNotes[d.id] = st.familyPersonNotes[d.id]||{}; st.familyPersonNotes[d.id][t.getAttribute('data-fpnote')] = t.value; TELC.saveState(); }
      else if (t.hasAttribute('data-fwin')) { st.dayNotes[d.id] = st.dayNotes[d.id]||{}; st.dayNotes[d.id].familyWin = t.value; TELC.saveState(); }
    });

    /* Mark inline time inputs dirty on input & auto-commit cleanly after blur or Enter without swallowing button clicks */
    document.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t && (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end'))) {
        t.setAttribute('data-dirty', '1');
      }
    });
    document.addEventListener('focusout', function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute('data-dirty')) return;
      if (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end')) {
        var bid = t.getAttribute(t.hasAttribute('data-sched-start') ? 'data-sched-start' : 'data-sched-end');
        if (schedBlurTimer) clearTimeout(schedBlurTimer);
        if (!window._v227PtrHook) { window._v227PtrHook = 1; document.addEventListener('pointerdown', function () { window._v227PtrDown = true; setTimeout(function () { window._v227PtrDown = false; }, 250); }, true); }
        schedBlurTimer = setTimeout(function () {
          schedBlurTimer = null; if (window._v227PtrDown) return;
          var active = document.activeElement;
          if (active && (active.getAttribute('data-sched-start') === bid || active.getAttribute('data-sched-end') === bid)) return;
          if (commitCardTimeInputs(bid)) TELC.renderMain();
        }, 160);
      }
    });
    document.addEventListener('keydown', function (ev) {
      var t = ev.target;
      if (ev.key === 'Enter' && t && t.id === 'fl-bg-name') { ev.preventDefault(); if (TELC.actions['fl-bg-add']) TELC.actions['fl-bg-add'](); return; }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && t && t.id === 'fam-own-ta') { ev.preventDefault(); TELC.actions['fam-own-save'](); return; }
      if (ev.key === 'Enter' && t && t.id === 'fam-fav-note-in') { ev.preventDefault(); var sb = t.parentNode && t.parentNode.querySelector('[data-act="fam-fav-note-save"]'); if (sb) TELC.actions['fam-fav-note-save'](sb); return; }
      if (ev.key === 'Enter' && t && t.hasAttribute('data-fam-draft')) { ev.preventDefault(); if (TELC.actions['fam-add-task']) TELC.actions['fam-add-task']({ getAttribute: function () { return t.getAttribute('data-fam-draft'); } }); return; }
      if (ev.key === 'Enter' && t && t.value && (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end'))) {
        ev.preventDefault();
        if (schedBlurTimer) { clearTimeout(schedBlurTimer); schedBlurTimer = null; }
        var bid = t.getAttribute(t.hasAttribute('data-sched-start') ? 'data-sched-start' : 'data-sched-end');
        if (commitCardTimeInputs(bid)) TELC.renderMain();
      }
    });

    /* 1-Second Clock Tick (Updates DOM Badges Only — Never Rebuilds View) */
    function tickClock() {
      var lc = document.getElementById('sched-live-clock');
      if (lc) lc.textContent = '(' + m2hm(getNowMin()) + ')';
      var el = document.getElementById('hdr-countdown');
      if (el) {
        var exIso = (TELC.state && TELC.state.examDate) || '2027-01-16', exHm = (TELC.state && TELC.state.examTime) || '08:30';
        var ep = exIso.split('-'), tp = exHm.split(':');
        var exDt = new Date(Number(ep[0])||2027, (Number(ep[1])||1)-1, Number(ep[2])||16, Number(tp[0])||8, Number(tp[1])||30, 0);
        var lblEl = document.getElementById('hdr-exam-lbl');
        if (lblEl) lblEl.textContent = 'Exam ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][exDt.getMonth()] + ' ' + exDt.getDate() + ' • ' + exHm;
        var df = exDt.getTime() - Date.now();
        el.textContent = df <= 0 ? 'EXAM TIME!' : Math.floor(df/86400000)+'d '+Math.floor((df%86400000)/3600000)+'h '+Math.floor((df%3600000)/60000)+'m';
      }
      var tm = TELC.activeTimer;
      if (tm.mode && tm.running) {
        tm.remainingSec--;
        var ro = document.getElementById('live-timer-readout'), bar = document.getElementById('live-timer-bar');
        if (ro) ro.textContent = fmtSec(tm.remainingSec);
        if (bar && tm.totalSec > 0) bar.style.width = Math.min(100, Math.round(((tm.totalSec - tm.remainingSec)/tm.totalSec)*100)) + '%';
        if (tm.remainingSec <= 0) { var lb = tm.label; tm.running = false; tm.mode = null; TELC.showToast('Timer Complete!', lb + ' finished. Stretch or snooze 10m.', true); TELC.renderMain(); }
      }
      if (TELC.snoozedAlerts.length) {
        var now = Date.now(), due = [], kp = [];
        TELC.snoozedAlerts.forEach(function (a) { (a.fireAtMs <= now ? due : kp).push(a); });
        TELC.snoozedAlerts = kp; due.forEach(function (x) { TELC.showToast(x.title, x.subtitle, true); });
      }
    }

    /* Single Boot Render (`1x` instead of `5x`!) */
    var _tickCount = 0;
    function smartTick() {
      if (document.visibilityState === 'hidden') return;
      _tickCount++;
      var timerActive = Boolean(TELC.activeTimer && TELC.activeTimer.mode && TELC.activeTimer.running);
      if (timerActive || TELC.snoozedAlerts.length > 0 || (_tickCount % 30 === 1)) tickClock();
    }
    TELC.boot = function () { tickClock(); setInterval(smartTick, 1000); };
    TELC.boot();
  })();
