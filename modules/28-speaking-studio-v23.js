/* =====================================================================
   MODULE 28 (Standfest v23.2): ORAL EXAM & SPEAKING STUDIO
   1. 🏛️ Exam Simulator (Official telc A1–C1 Live Lukas/Julia & Langua)
   2. 🪜 Speaking Academy (Everyday Family -> Engineering & VDE Fachsprache)
   3. 🎙️ Speech Capture Lab & "Everyday Speak" Library (Consented Multimodal)
   ===================================================================== */
/* __V232_MP1_SHELL__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC.studyModules || !TELC.studyModules.oral) return;
  /* __V235_MP4_SPEAKING_ANKI_LIFE_MOBILE__ */
  var esc = TELC.kit.esc;
  function isPhoneSpk() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  TELC.registerDefaults({
    speakingSubTab: 'exam',
    spkShowEnAndSlots: true,
    spkActiveTier: 't1',
    spkActiveScenId: 't1_morn',
    spkStepIdx: 1,
    spkAcademyDone: {},
    spkCustomLessons: [],
    spkSlotAnswers: {},
    spkRoleplayMap: {},
    everydaySpeakSessions: [],
    spkActiveCapId: '',
    spkLibFilter: 'ALL',
    spkLibQuery: ''
  });

  var SS = TELC.SpeakingStudio = TELC.SpeakingStudio || {
    TIERS: [],
    SCENARIOS: [],
    CAPTURE_TOPICS: [],
    renderAcademy: function () {
      return '<div class="cd text-xs text-slate-500 py-6 text-center">Loading 6-Tier Everyday &rarr; Engineering Fachsprache Speaking Academy…</div>';
    },
    renderCaptureLab: function () {
      return '<div class="cd text-xs text-slate-500 py-6 text-center">Loading Consented Speech Capture Lab &amp; Everyday Speak Library…</div>';
    },
    onLeaveCapture: function () {}
  };

  /* Helper: Format Word-Order Slot Blocks ([Pos 1] [Pos 2: Verb] [Middle] [Verb-End]) */
  SS.renderWordOrderSlots = function (slots) {
    if (!Array.isArray(slots) || !slots.length || !TELC.state.spkShowEnAndSlots) return '';
    var clsMap = { p1:'spk-slot-p1', v2:'spk-slot-v2', mid:'spk-slot-mid', ve:'spk-slot-ve' };
    return '<div class="flex flex-wrap items-stretch gap-1.5 pt-1">' +
      slots.map(function (s) {
        var k = s[0] || 'mid', lbl = s[1] || 'Slot', val = s[2] || '';
        if (!val) return '';
        return '<span class="spk-slot ' + (clsMap[k] || 'spk-slot-mid') + '">' +
          '<span class="spk-slot-lbl">' + esc(lbl) + '</span>' +
          '<span class="spk-slot-val">' + esc(val) + '</span></span>';
      }).join('') + '</div>';
  };

  /* Preserve 100% of v23.1.3 Oral Exam Simulator under Sub-Tab 1 */
  var origExamRender = TELC.studyModules.oral.render;
  TELC.studyModules.oral.label = '🎙️ Oral & Speaking Studio';

  TELC.studyModules.oral.render = function () {
    var st = TELC.state;
    var sub = st.speakingSubTab || 'exam';
    var doneCnt = Object.keys(st.spkAcademyDone || {}).filter(function (k) { return st.spkAcademyDone[k]; }).length;
    var totalScen = (SS.SCENARIOS ? SS.SCENARIOS.length : 0) + ((st.spkCustomLessons || []).filter(function (x) { return x && !x.deleted; }).length);
    var capCnt = (st.everydaySpeakSessions || []).filter(function (x) { return x && !x.deleted; }).length;

    var tabs = [
      ['exam', '🏛️ 1. Oral Exam Simulator', 'telc A1–C1 • Lukas/Julia & Langua'],
      ['academy', '🪜 2. Speaking Academy' + (totalScen ? ' (' + doneCnt + '/' + totalScen + ')' : ''), 'Step-by-Step: Family → Engineer/VDE'],
      ['capture', '🎙️ 3. Speech Capture Lab' + (capCnt ? ' (' + capCnt + ')' : ''), 'Consented Recorder & Everyday Speak']
    ];

    var switcher = isPhoneSpk()
      ? '<div class="cd !p-2 !border-indigo-300 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white oral-non-print flex items-center gap-2">' +
          '<span class="text-[11px] font-extrabold text-amber-300 shrink-0">🎙️ Studio:</span>' +
          '<select data-v235-spk-sub="1" aria-label="Select Speaking Studio Mode" class="sl v235-mob-sel flex-1 min-w-0 !bg-slate-800 !text-white !border-slate-700">' +
            tabs.map(function (t) {
              return '<option value="' + t[0] + '" ' + (sub === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>';
            }).join('') +
          '</select>' +
        '</div>'
      : '<div class="cd !p-2.5 !border-indigo-300 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white oral-non-print">' +
          '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
          tabs.map(function (t) {
            var on = (sub === t[0]);
            return '<button type="button" data-act="spk-sub-tab" data-sub="' + t[0] + '" class="text-left px-3 py-2 rounded-xl border transition flex flex-col justify-between ' +
              (on ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md' : 'bg-slate-800/80 text-slate-100 border-slate-700 hover:bg-slate-800') + '">' +
              '<span class="text-xs font-extrabold">' + esc(t[1]) + '</span>' +
              '<span class="text-[10px] font-semibold ' + (on ? 'text-slate-800' : 'text-indigo-200') + '">' + esc(t[2]) + '</span></button>';
          }).join('') +
          '</div></div>';

    var stage = '';
    if (sub === 'academy') stage = SS.renderAcademy();
    else if (sub === 'capture') stage = SS.renderCaptureLab();
    else stage = origExamRender();

    return '<div class="space-y-3">' + switcher + stage + '</div>';
  };

  TELC.registerActions({
    'spk-sub-tab': function (el) {
      var nxt = el.getAttribute('data-sub') || 'exam';
      if (TELC.state.speakingSubTab === 'capture' && nxt !== 'capture' && typeof SS.onLeaveCapture === 'function') {
        SS.onLeaveCapture();
      }
      if (TELC.state.speakingSubTab === 'exam' && nxt !== 'exam' && TELC.OralStudio && TELC.OralStudio.stopMic) {
        TELC.OralStudio.stopMic(false);
      }
      TELC.state.speakingSubTab = nxt;
      TELC.saveState();
      TELC.renderStudyStage();
    },
    'spk-tog-en-slots': function () {
      TELC.state.spkShowEnAndSlots = !TELC.state.spkShowEnAndSlots;
      TELC.saveState();
      TELC.renderStudyStage();
    }
  });

/* __V232_MP2_CURRICULUM__ */
  SS.TIERS = [
    { id:'t1', badge:'Tier 1 • A1–A2', short:'1. Family & Home', title:'Home & Family Table (Burglesum Alltag)', desc:'Natural everyday "du/ihr" German with your wife and three boys (12y, 8y, 5m).' },
    { id:'t2', badge:'Tier 2 • A2–B1', short:'2. Errands & Doctors', title:'Bremen Errands, School & Healthcare', desc:'Polite "Sie" German for Kinderarzt, teachers, Bürgeramt, pharmacy, and tradespeople.' },
    { id:'t3', badge:'Tier 3 • B1', short:'3. Neighbors & Social', title:'Neighbors, Vereine & Expressing Opinions', desc:'Natural connectors, modal particles, small talk, and polite disagreement.' },
    { id:'t4', badge:'Tier 4 • B1–B2 Beruf', short:'4. Career & Standups', title:'Engineering Career, Standups & Management', desc:'Job interviews, daily project standups, schedule blockers, and stakeholder meetings.' },
    { id:'t5', badge:'Tier 5 • B1–B2 VDE/SPS', short:'5. Electrician & SPS', title:'Installation Electrician (DIN VDE) & Automation', desc:'5 Sicherheitsregeln, Schaltplan/Klemmplan, FI/RCD, DIN VDE 0100 Prüfprotokoll & SPS/PLC.' },
    { id:'t6', badge:'Tier 6 • B2–C1 Eng.', short:'6. Mech, QA & Aero', title:'Mechanical, Quality (FMEA/8D) & Aero/Auto', desc:'Root-cause 8D troubleshooting, Lastenheft/Pflichtenheft tolerances, Prüfstand & supplier audits.' },
    { id:'custom', badge:'My Custom Lessons', short:'✨ Captured & AI', title:'Captured Discussions & Custom AI Scenarios', desc:'Lessons generated from your Speech Capture Lab recordings or custom engineering prompts.' }
  ];

  SS.SCENARIOS = [
    /* ==================== TIER 1: HOME & FAMILY TABLE ==================== */
    {
      id:'t1_morn', tier:'t1', cefr:'A1–A2', reg:'du / ihr', partner:'julia',
      partnerRole:'Deine Frau beim Frühstück in Burglesum',
      title:'Morning Routine, Breakfast & School Prep with the Boys',
      goal:'Coordinate breakfast, school backpacks for the 12yo & 8yo, and caring for the 5m baby.',
      blocks:[
        {
          deTagged:'{y:Ich} {y:mache} schnell {m:den Kaffee}, während du {n:das Baby} fütterst.',
          dePlain:'Ich mache schnell den Kaffee, während du das Baby fütterst.',
          litEn:'I make quickly the coffee, while you the baby feed.',
          natEn:'I\'ll quickly make the coffee while you feed the baby.',
          slots:[['p1','Pos 1','Ich'],['v2','Pos 2 (Verb)','mache'],['mid','Middle + Connector','schnell den Kaffee, während du das Baby'],['ve','Verb-End','fütterst']]
        },
        {
          deTagged:'Jungs, {y:zieht} bitte {p:eure Schuhe} {y:an}, {y:weil} wir in zehn Minuten {y:losmüssen}!',
          dePlain:'Jungs, zieht bitte eure Schuhe an, weil wir in zehn Minuten losmüssen!',
          litEn:'Boys, pull please your shoes on, because we in ten minutes away-must!',
          natEn:'Boys, please put your shoes on because we have to leave in ten minutes!',
          slots:[['p1','Imperative','Zieht'],['mid','Middle','bitte eure Schuhe'],['ve','Prefix + weil-End','an, weil wir in 10 Min. losmüssen']]
        },
        {
          deTagged:'{y:Hast} du {f:die Sporttasche} für {ym:unseren Achtjährigen} schon {y:eingepackt}?',
          dePlain:'Hast du die Sporttasche für unseren Achtjährigen schon eingepackt?',
          litEn:'Have you the sports-bag for our eight-year-old already packed-in?',
          natEn:'Have you already packed the gym bag for our eight-year-old?',
          slots:[['v2','Pos 1 (Q-Verb)','Hast'],['p1','Subject','du'],['mid','Middle (Object)','die Sporttasche schon'],['ve','Partizip II','eingepackt?']]
        },
        {
          deTagged:'Nach {yf:der Schule} {y:hole} ich {yp:die beiden Großen} mit {yn:dem Auto} {y:ab}.',
          dePlain:'Nach der Schule hole ich die beiden Großen mit dem Auto ab.',
          litEn:'After the school fetch I the two big-ones with the car off.',
          natEn:'After school I\'ll pick up the two older boys by car.',
          slots:[['p1','Pos 1 (Time)','Nach der Schule'],['v2','Pos 2 (Verb)','hole'],['mid','Subj + Object','ich die beiden Großen mit dem Auto'],['ve','Prefix','ab']]
        }
      ],
      drills:[
        { enGoal:'Say: "I\'ll quickly make breakfast while you dress the baby."', starterDe:'Ich mache schnell das Frühstück, während du…', targetDe:'Ich mache schnell das Frühstück, während du das Baby anziehst.', litEn:'I make quickly the breakfast, while you the baby on-dress.', keywords:['frühstück','während','baby','anziehst'] },
        { enGoal:'Ask: "Have the boys packed their backpacks already?"', starterDe:'Haben die Jungs ihre Rucksäcke…', targetDe:'Haben die Jungs ihre Rucksäcke schon eingepackt?', litEn:'Have the boys their backpacks already in-packed?', keywords:['haben','jungs','schon','eingepackt'] },
        { enGoal:'Say: "After lunch I am taking all three boys so you can rest."', starterDe:'Nach dem Mittagessen nehme ich…', targetDe:'Nach dem Mittagessen nehme ich alle drei Jungs, damit du dich ausruhen kannst.', litEn:'After the lunch take I all three boys, so-that you yourself rest can.', keywords:['mittagessen','nehme','drei','ausruhen'] }
      ],
      roleplayOpen:{
        de:'Guten Morgen! Das Baby war heute Nacht zweimal wach, und die großen Jungs müssen gleich zur Schule. Wie teilen wir uns den Morgen am besten auf?',
        en:'Good morning! The baby was awake twice last night, and the older boys need to leave for school soon. How should we split up the morning?',
        hints:[
          { de:'Guten Morgen! Ich mache jetzt sofort das Frühstück und die Brotdosen für die Jungs, damit du in Ruhe einen Kaffee trinken kannst.', en:'Offer to make breakfast & lunchboxes so she can drink coffee in peace.' },
          { de:'Kein Problem, ich bringe die beiden Großen um halb acht zur Schule und nehme danach das Baby in der Trage mit.', en:'Offer to take the older two to school at 7:30 and carry the baby afterwards.' },
          { de:'Ruh dich heute Mittag gern eine Stunde aus — nach meiner Lernzeit gehe ich mit allen drei Jungs spazieren!', en:'Promise a 1-hour midday rest break and a walk with all three boys.' }
        ]
      },
      soloPrompt:'Explain your typical family morning routine in Burglesum in 3–4 spoken sentences (waking up, helping with the 3 boys, breakfast, and starting your German study block).',
      mustUse:['Frühstück','Jungs','während','damit']
    },
    {
      id:'t1_park', tier:'t1', cefr:'A2', reg:'du', partner:'lukas',
      partnerRole:'Freund beim Spaziergang im Knoops Park',
      title:'Afternoon Walk in Knoops Park & Weekend Family Plan',
      goal:'Talk naturally about unwinding outdoors along the Lesum, stroller walks, and weekend family plans.',
      blocks:[
        {
          deTagged:'Am Nachmittag {y:gehen} wir gern im {ym:Knoops Park} {y:spazieren}, {y:damit} alle an {f:die frische Luft} {y:kommen}.',
          dePlain:'Am Nachmittag gehen wir gern im Knoops Park spazieren, damit alle an die frische Luft kommen.',
          litEn:'On-the afternoon go we gladly in-the Knoops Park walking, so-that all to the fresh air come.',
          natEn:'In the afternoon we like going for a walk in Knoops Park so everyone gets fresh air.',
          slots:[['p1','Pos 1 (Time)','Am Nachmittag'],['v2','Pos 2 (Verb)','gehen'],['mid','Subj + Place','wir gern im Knoops Park'],['ve','Infinitiv + damit-End','spazieren, … kommen']]
        },
        {
          deTagged:'{n:Unser Baby} {y:schläft} im {ym:Kinderwagen} meistens sofort {y:ein}.',
          dePlain:'Unser Baby schläft im Kinderwagen meistens sofort ein.',
          litEn:'Our baby sleeps in-the stroller mostly immediately in.',
          natEn:'Our baby usually falls asleep right away in the stroller.',
          slots:[['p1','Pos 1 (Subj)','Unser Baby'],['v2','Pos 2 (Verb)','schläft'],['mid','Place + Manner','im Kinderwagen meistens sofort'],['ve','Prefix','ein']]
        },
        {
          deTagged:'{y:Falls} es am Samstag {y:regnet}, {y:spielen} wir zu Hause ein Brettspiel.',
          dePlain:'Falls es am Samstag regnet, spielen wir zu Hause ein Brettspiel.',
          litEn:'In-case it on Saturday rains, play we at home a board-game.',
          natEn:'If it rains on Saturday, we\'ll play a board game at home.',
          slots:[['p1','Clause 1 (Verb-End)','Falls es am Samstag regnet,'],['v2','Verb, Verb!','spielen'],['mid','Subj + Place + Obj','wir zu Hause ein Brettspiel'],['ve','End','']]
        }
      ],
      drills:[
        { enGoal:'Say: "We often walk along the Lesum because it is nice and quiet there."', starterDe:'Wir gehen oft an der Lesum spazieren, weil…', targetDe:'Wir gehen oft an der Lesum spazieren, weil es dort schön ruhig ist.', litEn:'We go often along the Lesum walking, because it there nicely quiet is.', keywords:['lesum','spazieren','weil','ruhig','ist'] },
        { enGoal:'Say: "If the weather stays dry, the boys will ride their bikes."', starterDe:'Falls das Wetter trocken bleibt, fahren…', targetDe:'Falls das Wetter trocken bleibt, fahren die Jungs mit ihren Fahrrädern.', litEn:'In-case the weather dry stays, ride the boys with their bicycles.', keywords:['falls','bleibt','fahren','jungs'] }
      ],
      roleplayOpen:{
        de:'Moin! Schön, euch hier im Knoops Park zu treffen! Das Wetter ist heute endlich mal trocken. Was habt ihr am Wochenende mit den Jungs vor?',
        en:'Hi there! Nice running into you here in Knoops Park! The weather is finally dry today. What plans do you have with the boys this weekend?',
        hints:[
          { de:'Moin! Ja, die frische Luft tut uns allen richtig gut. Am Samstag wollen wir eine Radtour machen, falls es nicht regnet. Und was habt ihr geplant?', en:'Greet him, mention a Saturday bike ride if dry, and ask about his plans.' },
          { de:'Hallo! Unser Kleiner schläft im Kinderwagen gerade tief und fest. Wenn es morgen regnet, machen wir zu Hause einen gemütlichen Spieleabend.', en:'Mention the baby sleeping in the stroller and a cozy board-game night if it rains.' },
          { de:'Schön dich zu sehen! Wir überlegen noch, ob wir ins Hallenbad fahren oder hier in Burglesum bleiben. Hast du einen guten Tipp für Kinder?', en:'Mention deciding between the indoor pool or staying in Burglesum, and ask for a tip.' }
        ]
      },
      soloPrompt:'Describe what your family likes to do outdoors in Burglesum when the weather is good versus your backup plan when it rains in Bremen.',
      mustUse:['Knoops Park','Kinderwagen','falls','Wochenende']
    },

    /* ==================== TIER 2: BREMEN ERRANDS, SCHOOL & HEALTHCARE ==================== */
    {
      id:'t2_arzt', tier:'t2', cefr:'A2–B1', reg:'Sie (Polite)', partner:'julia',
      partnerRole:'Praxisassistentin / Kinderärztin in Bremen-Nord',
      title:'Pediatrician (Kinderarzt) Appointment & Pharmacy',
      goal:'Schedule or move a doctor visit politely in Sie-form, describe symptoms clearly, and ask pharmacy dosage questions.',
      blocks:[
        {
          deTagged:'Guten Tag, ich {y:möchte} bitte {ym:einen Termin} für {ym:meinen achtjährigen Sohn} {y:vereinbaren}.',
          dePlain:'Guten Tag, ich möchte bitte einen Termin für meinen achtjährigen Sohn vereinbaren.',
          litEn:'Good day, I would-like please an appointment for my eight-year-old son arrange.',
          natEn:'Good day, I would like to schedule an appointment for my eight-year-old son, please.',
          slots:[['p1','Pos 1','Ich'],['v2','Modal (Pos 2)','möchte'],['mid','Akk + Recipient','bitte einen Termin für meinen Sohn'],['ve','Infinitiv','vereinbaren']]
        },
        {
          deTagged:'Er {y:hat} seit gestern Abend {n:hohes Fieber} und {m:starken Husten}.',
          dePlain:'Er hat seit gestern Abend hohes Fieber und starken Husten.',
          litEn:'He has since yesterday evening high fever and strong cough.',
          natEn:'He has had a high fever and a bad cough since last night.',
          slots:[['p1','Subject','Er'],['v2','Verb (Present!)','hat'],['mid','seit + Time + Symptoms','seit gestern Abend hohes Fieber und starken Husten'],['ve','End','']]
        },
        {
          deTagged:'{y:Könnten} Sie mir bitte sagen, wie oft er {m:diesen Saft} {y:einnehmen soll}?',
          dePlain:'Könnten Sie mir bitte sagen, wie oft er diesen Saft einnehmen soll?',
          litEn:'Could you to-me please say, how often he this syrup take-in should?',
          natEn:'Could you please tell me how often he should take this syrup?',
          slots:[['v2','Polite Konj. II','Könnten'],['p1','Sie + Dativ','Sie mir bitte sagen,'],['mid','Indirect Q','wie oft er diesen Saft'],['ve','Verb-End','einnehmen soll?']]
        }
      ],
      drills:[
        { enGoal:'Polite request: "Could we come by today before noon?"', starterDe:'Könnten wir vielleicht heute…', targetDe:'Könnten wir vielleicht heute noch vor Mittag vorbeikommen?', litEn:'Could we perhaps today still before noon come-by?', keywords:['könnten','heute','vorbeikommen'] },
        { enGoal:'Symptom with seit: "Our baby has barely slept since two days."', starterDe:'Unser Baby schläft seit zwei Tagen…', targetDe:'Unser Baby schläft seit zwei Tagen kaum und trinkt weniger als sonst.', litEn:'Our baby sleeps since two days barely and drinks less than usual.', keywords:['baby','seit','zwei','tagen'] },
        { enGoal:'Ask for school note: "Do we also get a medical certificate for school?"', starterDe:'Bekommen wir auch eine…', targetDe:'Bekommen wir auch eine Krankmeldung für die Schule?', litEn:'Receive we also a sick-notice for the school?', keywords:['bekommen','schule'] }
      ],
      roleplayOpen:{
        de:'Kinderarztpraxis Bremen-Nord, guten Tag! Was kann ich für Sie und Ihr Kind tun?',
        en:'Pediatric practice Bremen-North, good day! What can I do for you and your child?',
        hints:[
          { de:'Guten Tag! Mein achtjähriger Sohn hat seit gestern Abend Fieber und Halsschmerzen. Hätten Sie heute Vormittag noch einen kurzen Termin für uns frei?', en:'Explain 8yo son\'s fever & sore throat since last night and ask for a morning slot.' },
          { de:'Guten Morgen! Es geht um unseren fünf Monate alten Sohn — wir brauchen einen Termin für die nächste Vorsorgeuntersuchung. Wann passt es im Januar?', en:'Ask for a check-up appointment (U-Untersuchung) for your 5-month-old in January.' },
          { de:'Hallo! Wir haben morgen um zehn Uhr einen Termin, aber ich muss ihn leider verschieben. Ging es stattdessen am Donnerstag?', en:'Politely reschedule tomorrow\'s 10:00 appointment to Thursday.' }
        ]
      },
      soloPrompt:'Call a pediatrician\'s office in polite "Sie" form: state which of your three sons needs an appointment, describe 2 symptoms with "seit", and ask what documents (Versichertenkarte / U-Heft) to bring.',
      mustUse:['Termin','Sohn','seit','Könnten Sie']
    },
    {
      id:'t2_schule', tier:'t2', cefr:'B1', reg:'Sie (Polite)', partner:'lukas',
      partnerRole:'Klassenlehrer / Sachbearbeiter im Bürgeramt',
      title:'School Parent-Teacher Talk & Bürgeramt Registration',
      goal:'Discuss your sons\' progress at school and handle official documents/appointments calmly in polite German.',
      blocks:[
        {
          deTagged:'Ich {y:wollte} mich kurz {y:erkundigen}, wie {m:unser Sohn} im Unterricht {y:mitkommt}.',
          dePlain:'Ich wollte mich kurz erkundigen, wie unser Sohn im Unterricht mitkommt.',
          litEn:'I wanted myself briefly inquire, how our son in-the lessons along-comes.',
          natEn:'I wanted to briefly check in on how our son is keeping up in class.',
          slots:[['p1','Subject','Ich'],['v2','Verb','wollte'],['mid','Reflexive + Inf','mich kurz erkundigen, wie unser Sohn im Unterricht'],['ve','Verb-End','mitkommt']]
        },
        {
          deTagged:'Ich {y:habe} {p:alle Unterlagen} {y:ausgefüllt} und {m:meinen Ausweis} {y:mitgebracht}.',
          dePlain:'Ich habe alle Unterlagen ausgefüllt und meinen Ausweis mitgebracht.',
          litEn:'I have all documents out-filled and my ID with-brought.',
          natEn:'I have filled out all the documents and brought my ID along.',
          slots:[['p1','Subject','Ich'],['v2','Aux (Pos 2)','habe'],['mid','Objects','alle Unterlagen ausgefüllt und meinen Ausweis'],['ve','Partizip II','mitgebracht']]
        },
        {
          deTagged:'{y:Wäre} es möglich, dass Sie mir {f:die Bestätigung} per E-Mail {y:zuschicken}?',
          dePlain:'Wäre es möglich, dass Sie mir die Bestätigung per E-Mail zuschicken?',
          litEn:'Would-be it possible, that you to-me the confirmation via email to-send?',
          natEn:'Would it be possible for you to email me the confirmation?',
          slots:[['v2','Polite Opener','Wäre'],['p1','es möglich,','dass Sie mir'],['mid','Object','die Bestätigung per E-Mail'],['ve','Verb-End','zuschicken?']]
        }
      ],
      drills:[
        { enGoal:'Ask the teacher: "In which subjects does he still need a bit of support?"', starterDe:'In welchen Fächern braucht er…', targetDe:'In welchen Fächern braucht er noch ein bisschen Unterstützung zu Hause?', litEn:'In which subjects needs he still a bit support at home?', keywords:['welchen','fächern','braucht','unterstützung'] },
        { enGoal:'At Bürgeramt: "Could you tell me which form I need to sign here?"', starterDe:'Könnten Sie mir kurz zeigen, welches Formular…', targetDe:'Könnten Sie mir kurz zeigen, welches Formular ich hier unterschreiben muss?', litEn:'Could you to-me briefly show, which form I here sign must?', keywords:['könnten','welches','formular','unterschreiben'] }
      ],
      roleplayOpen:{
        de:'Guten Tag, schön dass Sie zum Elternsprechtag gekommen sind! Wollen wir zuerst über Mathematik und Deutsch sprechen, oder haben Sie ein besonderes Anliegen?',
        en:'Good day, glad you could make it to parent-teacher day! Shall we talk about math and German first, or do you have a specific question?',
        hints:[
          { de:'Vielen Dank für Ihre Zeit! Mich interessiert vor allem, wie er im Deutschunterricht mitkommt und wie wir ihn zu Hause gut unterstützen können.', en:'Thank the teacher and ask how he is doing in German class and how to support him at home.' },
          { de:'Ja, sehr gern! Er geht wirklich gern in Ihre Klasse. Gibt es vor den nächsten Prüfungen Themen, die wir gemeinsam wiederholen sollten?', en:'Share that he enjoys the class and ask which topics to review before upcoming tests.' }
        ]
      },
      soloPrompt:'Introduce yourself politely at a parent-teacher meeting as the father, thank the teacher, and ask two clear questions about your son\'s participation and homework.',
      mustUse:['Unterricht','unterstützen','Frage','vielen Dank']
    },

    /* ==================== TIER 3: NEIGHBORS, SOCIAL & OPINIONS ==================== */
    {
      id:'t3_nachbar', tier:'t3', cefr:'B1', reg:'du / Sie', partner:'lukas',
      partnerRole:'Nachbar Herr Meyer über den Gartenzaun in Burglesum',
      title:'Burglesum Neighbor Chat, Parcels & Lending a Tool',
      goal:'Build warm neighborhood rapport, accept/ask for parcel help, and offer electrical/DIY help naturally.',
      blocks:[
        {
          deTagged:'Vielen Dank, dass du gestern {n:unser Paket} {y:angenommen hast}!',
          dePlain:'Vielen Dank, dass du gestern unser Paket angenommen hast!',
          litEn:'Many thanks, that you yesterday our parcel accepted have!',
          natEn:'Thanks so much for accepting our parcel yesterday!',
          slots:[['p1','Thanks','Vielen Dank,'],['mid','dass + Subj + Obj','dass du gestern unser Paket'],['ve','Partizip II + Aux','angenommen hast!']]
        },
        {
          deTagged:'{y:Sag} jederzeit {y:Bescheid}, falls du mal {n:ein Werkzeug} oder Hilfe bei {yf:der Elektrik} {y:brauchst}.',
          dePlain:'Sag jederzeit Bescheid, falls du mal ein Werkzeug oder Hilfe bei der Elektrik brauchst.',
          litEn:'Say anytime notice, in-case you sometime a tool or help with the electrics need.',
          natEn:'Let me know anytime if you ever need a tool or a hand with electrical work.',
          slots:[['v2','Imperative','Sag'],['mid','jederzeit Bescheid,','falls du mal ein Werkzeug oder Hilfe'],['ve','Verb-End','brauchst']]
        },
        {
          deTagged:'Wir {y:sind} übers Wochenende {y:unterwegs} — {y:könntest} du vielleicht kurz nach {yn:dem Briefkasten} {y:schauen}?',
          dePlain:'Wir sind übers Wochenende unterwegs — könntest du vielleicht kurz nach dem Briefkasten schauen?',
          litEn:'We are over-the weekend away — could you perhaps briefly after the mailbox look?',
          natEn:'We\'re away for the weekend — could you maybe keep an eye on the mailbox?',
          slots:[['p1','Main Clause','Wir sind unterwegs —'],['v2','Konj. II','könntest'],['mid','Subj + Prep','du kurz nach dem Briefkasten'],['ve','Infinitiv','schauen?']]
        }
      ],
      drills:[
        { enGoal:'Say: "Give us a heads-up if the boys are ever too loud in the yard."', starterDe:'Sag uns gern Bescheid, falls…', targetDe:'Sag uns gern Bescheid, falls die Jungs im Garten mal zu laut sind.', litEn:'Say to-us gladly notice, in-case the boys in-the garden sometime too loud are.', keywords:['bescheid','falls','jungs','laut'] },
        { enGoal:'Offer help: "As an electrician I can gladly measure that socket for you."', starterDe:'Als Elektriker kann ich…', targetDe:'Als Elektriker kann ich die Steckdose gern kurz für dich durchmessen.', litEn:'As electrician can I the socket gladly briefly for you through-measure.', keywords:['elektriker','kann','steckdose'] }
      ],
      roleplayOpen:{
        de:'Moin Nachbar! Ich habe vorhin ein großes Paket für euch angenommen. Außerdem flackert bei mir im Schuppen seit gestern die Lampe — kennst du dich damit zufällig aus?',
        en:'Hi neighbor! Earlier I accepted a big parcel for you guys. Also, the light in my shed has been flickering since yesterday — do you happen to know anything about that?',
        hints:[
          { de:'Moin! Super, vielen Dank fürs Annehmen! Und ja, klar — ich bin gelernter Elektriker und Ingenieur. Wenn du magst, schaue ich mir die Lampe gleich mal mit dem Messgerät an!', en:'Thank him for the parcel and offer to inspect the flickering light with your meter.' },
          { de:'Ach klasse, danke dir! Ich bringe das Paket eben rein und hole meinen Spannungsprüfer, dann prüfen wir sofort, ob nur eine Klemme locker ist.', en:'Thank him, put the parcel inside, grab your voltage tester, and check for a loose terminal.' }
        ]
      },
      soloPrompt:'Greet a neighbor in Burglesum, thank them for taking a package while you were out with your boys, and offer to return the favor anytime.',
      mustUse:['Paket','vielen Dank','Bescheid','falls']
    },

    /* ==================== TIER 4: ENGINEERING CAREER, STANDUPS & MANAGEMENT ==================== */
    {
      id:'t4_interview', tier:'t4', cefr:'B1–B2 Beruf', reg:'Sie (Professional)', partner:'julia',
      partnerRole:'Abteilungsleiterin Engineering & HR im Vorstellungsgespräch',
      title:'Engineering & Qualified Electrician Job Interview (Vorstellungsgespräch)',
      goal:'Pitch your unique dual background: multidisciplinary engineer (Mech/Elec/Auto/SW/QA/Aero) + hands-on qualified installation electrician.',
      blocks:[
        {
          deTagged:'{f:Meine besondere Stärke} {y:ist} {f:die Kombination} aus {yn:breitem Ingenieurwissen} und {yf:praktischer Erfahrung} als {m:ausgebildeter Elektroinstallateur}.',
          dePlain:'Meine besondere Stärke ist die Kombination aus breitem Ingenieurwissen und praktischer Erfahrung als ausgebildeter Elektroinstallateur.',
          litEn:'My special strength is the combination out-of broad engineering-knowledge and practical experience as trained electrical-installer.',
          natEn:'My particular strength is combining broad engineering knowledge with hands-on experience as a qualified installation electrician.',
          slots:[['p1','Topic (Pos 1)','Meine besondere Stärke'],['v2','Verb (Pos 2)','ist'],['mid','Core Pitch','die Kombination aus Ingenieurwissen und Praxis als Elektroinstallateur'],['ve','End','']]
        },
        {
          deTagged:'In {yp:meinen bisherigen Projekten} {y:habe} ich {f:Mechanik}, {f:Automatisierung} und {n:Qualitätsmanagement} erfolgreich {y:verknüpft}.',
          dePlain:'In meinen bisherigen Projekten habe ich Mechanik, Automatisierung und Qualitätsmanagement erfolgreich verknüpft.',
          litEn:'In my previous projects have I mechanics, automation and quality-management successfully linked.',
          natEn:'In my previous projects I successfully bridged mechanical engineering, automation, and quality management.',
          slots:[['p1','Pos 1 (Prep)','In meinen bisherigen Projekten'],['v2','Aux (Pos 2)','habe'],['mid','Subj + Domains','ich Mechanik, Automatisierung und Qualität erfolgreich'],['ve','Partizip II','verknüpft']]
        },
        {
          deTagged:'{y:Weil} ich sowohl {m:den Schaltplan} am Schreibtisch als auch {f:die Anlage} vor Ort {y:verstehe}, {y:lassen} sich Fehler deutlich schneller {y:beheben}.',
          dePlain:'Weil ich sowohl den Schaltplan am Schreibtisch als auch die Anlage vor Ort verstehe, lassen sich Fehler deutlich schneller beheben.',
          litEn:'Because I both the circuit-diagram at-the desk and the system on site understand, let themselves faults significantly faster remedy.',
          natEn:'Because I understand both the schematic at the desk and the equipment on the shop floor, faults can be resolved much faster.',
          slots:[['p1','Weil-Clause (Verb-End)','Weil ich Schaltplan und Anlage verstehe,'],['v2','Verb, Verb!','lassen'],['mid','sich Fehler','deutlich schneller'],['ve','Infinitiv','beheben']]
        },
        {
          deTagged:'Zurzeit {y:nutze} ich {n:mein Sabbatical} gezielt, {y:um} {n:mein Fachdeutsch} für {f:den Einsatz} im deutschen Team {y:zu perfektionieren}.',
          dePlain:'Zurzeit nutze ich mein Sabbatical gezielt, um mein Fachdeutsch für den Einsatz im deutschen Team zu perfektionieren.',
          litEn:'Currently use I my sabbatical purposefully, in-order my technical-German for the deployment in-the German team to perfect.',
          natEn:'Right now I\'m purposefully using my sabbatical to bring my technical German up to speed for working in a German engineering team.',
          slots:[['p1','Time','Zurzeit'],['v2','Verb','nutze'],['mid','ich mein Sabbatical,','um mein Fachdeutsch im Team'],['ve','um…zu End','zu perfektionieren']]
        }
      ],
      drills:[
        { enGoal:'Pitch your dual qualification: "I am not only an engineer, but also a qualified installation electrician."', starterDe:'Ich bin nicht nur Ingenieur, sondern auch…', targetDe:'Ich bin nicht nur Ingenieur, sondern auch voll ausgebildeter Elektroinstallateur.', litEn:'I am not only engineer, but-rather also fully qualified installation-electrician.', keywords:['nicht nur','ingenieur','sondern','elektroinstallateur'] },
        { enGoal:'Highlight cross-industry range: "I have worked across automotive, aerospace, automation, and quality systems."', starterDe:'Ich habe bereits an Schnittstellen zwischen…', targetDe:'Ich habe bereits in der Automatisierung, der Fertigungsqualität sowie im Automotive- und Luftfahrtbereich gearbeitet.', litEn:'I have already in automation, manufacturing-quality as-well-as automotive and aerospace worked.', keywords:['automatisierung','gearbeitet'] },
        { enGoal:'Ask a smart closing interview question: "What are the biggest technical challenges for this team in the first six months?"', starterDe:'Welche technischen Herausforderungen…', targetDe:'Welche technischen Herausforderungen stehen für Ihr Team in den ersten sechs Monaten im Mittelpunkt?', litEn:'Which technical challenges stand for your team in the first six months in-the center-point?', keywords:['welche','technischen','herausforderungen','team'] }
      ],
      roleplayOpen:{
        de:'Herzlich willkommen zum Vorstellungsgespräch! Ihr Lebenslauf ist sehr spannend, weil Sie mehrere Ingenieurdisziplinen und sogar eine Ausbildung als Elektroinstallateur mitbringen. Erzählen Sie uns doch kurz, was Sie fachlich auszeichnet!',
        en:'Welcome to the interview! Your CV is very exciting because you bring multiple engineering disciplines plus training as an installation electrician. Tell us briefly what sets you apart professionally!',
        hints:[
          { de:'Vielen Dank für die Einladung! Meine größte Stärke ist die Brücke zwischen Theorie und Praxis: Als Ingenieur und ausgebildeter Elektroinstallateur verstehe ich komplexe Systeme vom Lastenheft bis zum Schaltschrank in der Fertigung.', en:'Bridge theory & shop floor: from specification sheet (Lastenheft) right down to the control cabinet.' },
          { de:'Sehr gern! Ich habe in Mechanik, Automatisierung, Software-Systemen und Qualitätssicherung gearbeitet. Dadurch erkenne ich Schnittstellenprobleme frühzeitig und löse Störungen direkt gemeinsam mit den Technikern vor Ort.', en:'Highlight cross-disciplinary interface problem-solving together with shop-floor technicians.' }
        ]
      },
      soloPrompt:'Deliver a crisp 45–60 second German interview self-introduction ("Selbstpräsentation") covering your multidisciplinary engineering background, your hands-on electrician qualification, and why you took a focused sabbatical in Bremen to master German.',
      mustUse:['Ingenieur','Elektroinstallateur','Schnittstelle','Praxis']
    },
    {
      id:'t4_standup', tier:'t4', cefr:'B1–B2 Beruf', reg:'du / ihr (Engineering Team)', partner:'lukas',
      partnerRole:'Projektleiter im täglichen Engineering-Standup',
      title:'Daily Engineering Standup, Milestones & Blockers',
      goal:'Give crisp 60-second German standup updates: completed work, today\'s focus, dependencies, and schedule risks.',
      blocks:[
        {
          deTagged:'Gestern {y:habe} ich {f:die Schnittstellenprüfung} zwischen {yf:der Steuerung} und {ym:dem Prüfstand} {y:abgeschlossen}.',
          dePlain:'Gestern habe ich die Schnittstellenprüfung zwischen der Steuerung und dem Prüfstand abgeschlossen.',
          litEn:'Yesterday have I the interface-test between the controller and the test-bench completed.',
          natEn:'Yesterday I completed the interface test between the controller and the test bench.',
          slots:[['p1','Pos 1 (Time)','Gestern'],['v2','Aux','habe'],['mid','Subj + Technical Object','ich die Schnittstellenprüfung am Prüfstand'],['ve','Partizip II','abgeschlossen']]
        },
        {
          deTagged:'Heute {y:konzentriere} ich mich auf {f:die Freigabe} {yp:der Schaltpläne}, {y:damit} {f:die Fertigung} pünktlich {y:starten kann}.',
          dePlain:'Heute konzentriere ich mich auf die Freigabe der Schaltpläne, damit die Fertigung pünktlich starten kann.',
          litEn:'Today concentrate I myself on the release of-the schematics, so-that the production on-time start can.',
          natEn:'Today I\'m focusing on releasing the schematics so manufacturing can start on schedule.',
          slots:[['p1','Time','Heute'],['v2','Verb','konzentriere'],['mid','sich auf + Akk','ich mich auf die Freigabe der Schaltpläne,'],['ve','damit-End','… starten kann']]
        },
        {
          deTagged:'Aktuell {y:gibt} es {ym:einen Engpass} bei {yf:der Sensorlieferung}, {y:weshalb} wir {m:einen Verzug} von zwei Tagen {y:riskieren}.',
          dePlain:'Aktuell gibt es einen Engpass bei der Sensorlieferung, weshalb wir einen Verzug von zwei Tagen riskieren.',
          litEn:'Currently gives it a bottleneck with the sensor-delivery, which-is-why we a delay of two days risk.',
          natEn:'Right now there\'s a bottleneck with the sensor delivery, which puts us at risk of a two-day delay.',
          slots:[['p1','Time','Aktuell'],['v2','gibt es + Akk','gibt es'],['mid','einen Engpass,','weshalb wir zwei Tage Verzug'],['ve','Verb-End','riskieren']]
        }
      ],
      drills:[
        { enGoal:'Report blocker: "I am still waiting for feedback from software validation."', starterDe:'Ich warte aktuell noch auf…', targetDe:'Ich warte aktuell noch auf die Rückmeldung aus der Software-Validierung.', litEn:'I wait currently still on the feedback out-of the software-validation.', keywords:['warte','auf','rückmeldung','software'] },
        { enGoal:'Propose mitigation: "To keep the milestone, we can test with a replacement module first."', starterDe:'Um den Meilenstein zu halten, können wir…', targetDe:'Um den Meilenstein zu halten, können wir vorerst mit einem Ersatzmodul testen.', litEn:'In-order the milestone to hold, can we for-now with a replacement-module test.', keywords:['meilenstein','halten','können','testen'] }
      ],
      roleplayOpen:{
        de:'Guten Morgen ins Standup! Wie ist der aktuelle Stand bei deinem Arbeitspaket, und gibt es irgendwelche Blocker für den Meilenstein am Freitag?',
        en:'Good morning everyone! What\'s the current status on your work package, and are there any blockers for Friday\'s milestone?',
        hints:[
          { de:'Guten Morgen! Gestern habe ich die Tests am Prototyp abgeschlossen. Heute prüfe ich die letzten Schaltpläne. Einen kleinen Blocker gibt es bei einem Sensor, aber ich kläre heute Vormittag eine Alternative mit dem Einkauf.', en:'Report prototype tests done, today reviewing schematics, and proactively resolving a sensor blocker with procurement.' },
          { de:'Moin! Softwareseitig liegen wir im Zeitplan, allerdings fehlt noch die Freigabe für das Gehäuse. Könnten wir nach dem Standup zehn Minuten zu zweit auf die Toleranzen schauen?', en:'On schedule for software, waiting on housing sign-off, and request a 10-minute 1-on-1 tolerance sync.' }
        ]
      },
      soloPrompt:'Give a realistic 3-part German Daily Standup update (1. What you finished yesterday, 2. Your top technical priority today, 3. One hardware/supply blocker and your proposed workaround).',
      mustUse:['abgeschlossen','heute','Engpass','Meilenstein']
    },
    {
      id:'t4_mgmt', tier:'t4', cefr:'B2 Beruf', reg:'Sie / du', partner:'julia',
      partnerRole:'Technische Direktorin im Management-Review',
      title:'Management & Stakeholder Decision Meeting',
      goal:'Present engineering trade-offs (cost vs. quality vs. lead time) and recommend a clear technical decision.',
      blocks:[
        {
          deTagged:'Aus {yf:technischer Sicht} {y:empfehle} ich Option B, {y:obwohl} {p:die Anschaffungskosten} leicht höher {y:liegen}.',
          dePlain:'Aus technischer Sicht empfehle ich Option B, obwohl die Anschaffungskosten leicht höher liegen.',
          litEn:'Out-of technical view recommend I Option B, although the acquisition-costs slightly higher lie.',
          natEn:'From a technical standpoint I recommend Option B, even though upfront costs are slightly higher.',
          slots:[['p1','Framing','Aus technischer Sicht'],['v2','Verb','empfehle'],['mid','Subj + Obj','ich Option B, obwohl die Kosten höher'],['ve','Verb-End','liegen']]
        },
        {
          deTagged:'Langfristig {y:reduzieren} wir dadurch {f:die Ausfallrate} und {y:vermeiden} teure Nacharbeit in {yf:der Serie}.',
          dePlain:'Langfristig reduzieren wir dadurch die Ausfallrate und vermeiden teure Nacharbeit in der Serie.',
          litEn:'Long-term reduce we thereby the failure-rate and avoid expensive rework in the series-production.',
          natEn:'In the long run this reduces our failure rate and avoids costly rework in series production.',
          slots:[['p1','Adverb','Langfristig'],['v2','Verb','reduzieren'],['mid','Subj + Benefit','wir dadurch die Ausfallrate und vermeiden Nacharbeit'],['ve','End','']]
        }
      ],
      drills:[
        { enGoal:'Weigh risk: "If we skip this endurance test, we risk field failures."', starterDe:'Falls wir diesen Dauerlauftest überspringen, riskieren…', targetDe:'Falls wir diesen Dauerlauftest überspringen, riskieren wir Ausfälle beim Kunden.', litEn:'In-case we this endurance-test skip, risk we failures at-the customer.', keywords:['falls','riskieren','ausfälle'] },
        { enGoal:'Ask for sign-off: "May we release the budget for the retrofit today?"', starterDe:'Dürfen wir das Budget für…', targetDe:'Dürfen wir das Budget für die Nachrüstung heute offiziell freigeben?', litEn:'May we the budget for the retrofit today officially release?', keywords:['budget','freigeben'] }
      ],
      roleplayOpen:{
        de:'Wir müssen heute entscheiden: Gehen wir mit dem günstigeren Standardantrieb in Serie oder investieren wir zwei Wochen mehr in die robustere Lösung? Wie ist Ihre Empfehlung?',
        en:'We have to decide today: Do we go into series production with the cheaper standard drive, or invest two extra weeks in the more robust solution? What is your recommendation?',
        hints:[
          { de:'Aus Qualitäts- und Zuverlässigkeitssicht empfehle ich klar die robustere Lösung. Zwar verzögert sich der Start um zwei Wochen, aber wir vermeiden damit hohe Garantiekosten und Stillstände beim Kunden.', en:'Recommend the robust solution using zwar…aber to weigh 2-week delay against warranty/downtime savings.' },
          { de:'Als Kompromiss könnten wir die Vorserie mit dem aktuellen Antrieb testen und parallel die Freigabe für die verstärkte Variante abschließen.', en:'Propose a parallel pre-series compromise.' }
        ]
      },
      soloPrompt:'Present a 45-second executive recommendation in a management meeting weighing two technical options (cost/timeline vs. reliability/safety) and ask for a decision.',
      mustUse:['empfehle','obwohl','Ausfallrate','Entscheidung']
    },

    /* ==================== TIER 5: INSTALLATION ELECTRICIAN (DIN VDE) & SPS ==================== */
    {
      id:'t5_vde', tier:'t5', cefr:'B1–B2 Fachsprache', reg:'du / Sie (Baustelle & Werkhalle)', partner:'lukas',
      partnerRole:'Elektromeister / Sicherheitsbeauftragter vor Ort',
      title:'DIN VDE 0100, Die 5 Sicherheitsregeln & Electrical Safety Handover',
      goal:'Speak fluent German installation-electrician Fachsprache: 5 Sicherheitsregeln, Verteilerkasten, FI/RCD, Schaltplan & Prüfprotokoll.',
      blocks:[
        {
          deTagged:'Bevor wir am {ym:Verteilerkasten} {y:arbeiten}, {y:wenden} wir strikt {p:die fünf Sicherheitsregeln} {y:an}: {y:Freischalten}, gegen Wiedereinschalten {y:sichern} und {f:Spannungsfreiheit} allpolig {y:feststellen}.',
          dePlain:'Bevor wir am Verteilerkasten arbeiten, wenden wir strikt die fünf Sicherheitsregeln an: Freischalten, gegen Wiedereinschalten sichern und Spannungsfreiheit allpolig feststellen.',
          litEn:'Before we at-the distribution-board work, apply we strictly the five safety-rules on: isolate, against re-switching secure, and voltage-freedom all-poles verify.',
          natEn:'Before working on the distribution board, we strictly apply the 5 safety rules: isolate, lock out against re-closing, and verify dead across all poles.',
          slots:[['p1','Bevor-Clause','Bevor wir am Verteiler arbeiten,'],['v2','Verb','wenden'],['mid','wir strikt','die 5 Sicherheitsregeln'],['ve','Prefix','an']]
        },
        {
          deTagged:'Laut {yf:DIN VDE 0100} {y:muss} {m:der FI-Schutzschalter} bei spätestens dreißig Milliampere Fehlerstrom zuverlässig {y:auslösen}.',
          dePlain:'Laut DIN VDE null hundert muss der FI-Schutzschalter bei spätestens dreißig Milliampere Fehlerstrom zuverlässig auslösen.',
          litEn:'According-to DIN VDE 0100 must the RCD-breaker at latest 30 mA fault-current reliably trip.',
          natEn:'According to DIN VDE 0100, the RCD must trip reliably at no more than 30 mA fault current.',
          slots:[['p1','Standard','Laut DIN VDE 0100'],['v2','Modal','muss'],['mid','Subject + Spec','der FI-Schutzschalter bei 30 mA'],['ve','Infinitiv','auslösen']]
        },
        {
          deTagged:'Ich {y:habe} {m:den Isolationswiderstand} sowie {m:den Schutzleiter} {y:durchgemessen} und alle Werte im {yn:Prüfprotokoll} {y:dokumentiert}.',
          dePlain:'Ich habe den Isolationswiderstand sowie den Schutzleiter durchgemessen und alle Werte im Prüfprotokoll dokumentiert.',
          litEn:'I have the insulation-resistance as-well-as the protective-earth measured-through and all values in-the test-protocol documented.',
          natEn:'I measured the insulation resistance and protective earth conductor and recorded all readings in the VDE test report.',
          slots:[['p1','Subject','Ich'],['v2','Aux','habe'],['mid','Measurements','Isolationswiderstand & Schutzleiter gemessen und im Prüfprotokoll'],['ve','Partizip II','dokumentiert']]
        },
        {
          deTagged:'Im {ym:Klemmplan} {y:stimmt} {f:die Aderkennzeichnung} an Klemme X2 nicht mit {ym:dem Schaltplan} {y:überein}.',
          dePlain:'Im Klemmplan stimmt die Aderkennzeichnung an Klemme X zwei nicht mit dem Schaltplan überein.',
          litEn:'In-the terminal-diagram matches the wire-labeling at terminal X2 not with the circuit-diagram over-one.',
          natEn:'On the terminal plan, the wire labeling at terminal X2 doesn\'t match the circuit schematic.',
          slots:[['p1','Location','Im Klemmplan'],['v2','Verb','stimmt'],['mid','Subject + Prep','die Kennzeichnung nicht mit dem Schaltplan'],['ve','Prefix','überein']]
        }
      ],
      drills:[
        { enGoal:'Safety first: "Have you already isolated the circuit and locked the main switch?"', starterDe:'Hast du den Stromkreis schon freigeschaltet und…', targetDe:'Hast du den Stromkreis schon freigeschaltet und den Hauptschalter gegen Wiedereinschalten gesichert?', litEn:'Have you the circuit already isolated and the main-switch against re-closing secured?', keywords:['freigeschaltet','gesichert'] },
        { enGoal:'Report RCD fault: "The RCD trips immediately as soon as we switch on the drive."', starterDe:'Der FI-Schutzschalter löst sofort aus, sobald…', targetDe:'Der FI-Schutzschalter löst sofort aus, sobald wir den Antrieb einschalten.', litEn:'The RCD-switch trips immediately out, as-soon-as we the drive switch-on.', keywords:['fi','löst','aus','sobald','einschalten'] },
        { enGoal:'Handover: "All measurements meet DIN VDE 0100; the installation is ready for handover."', starterDe:'Alle Messwerte entsprechen der DIN VDE…', targetDe:'Alle Messwerte entsprechen der DIN VDE 0100, sodass wir die Anlage übergeben können.', litEn:'All measured-values correspond to-the DIN VDE 0100, so-that we the installation hand-over can.', keywords:['messwerte','vde','übergeben'] }
      ],
      roleplayOpen:{
        de:'Moin! Am Unterverteiler in Halle zwei löst ständig der FI-Schutzschalter aus, sobald die Lüftungsanlage anläuft. Wie gehst du bei der Fehlersuche und Absicherung vor?',
        en:'Morning! At the sub-distribution board in Hall 2, the RCD keeps tripping as soon as the ventilation unit starts up. How do you proceed with safety isolation and troubleshooting?',
        hints:[
          { de:'Zuerst wende ich die fünf Sicherheitsregeln an: Ich schalte den Abgang frei, sichere ihn mit einem Schloss gegen Wiedereinschalten und stelle allpolig die Spannungsfreiheit fest. Danach messe ich den Isolationswiderstand der Zuleitung und des Motors.', en:'Apply the 5 safety rules (lockout + verify dead), then measure insulation resistance on cable and motor.' },
          { de:'Ich prüfe zuerst im Schaltplan und am Klemmkasten, ob Neutralleiter und Schutzleiter irgendwo vertauscht oder beschädigt sind, und dokumentiere die Leckstrommessung sauber im Prüfprotokoll.', en:'Check schematic & terminal box for N/PE fault or moisture, and log leakage current in the VDE test protocol.' }
        ]
      },
      soloPrompt:'Walk an apprentice or site foreman through how you safely isolate a 400V sub-distribution board ("Unterverteiler") using the 5 Sicherheitsregeln and verify the circuit according to DIN VDE 0100.',
      mustUse:['Freischalten','Spannungsfreiheit','FI-Schutzschalter','Prüfprotokoll']
    },
    {
      id:'t5_sps', tier:'t5', cefr:'B2 Fachsprache', reg:'du / Sie', partner:'lukas',
      partnerRole:'Automatisierungsingenieur bei der SPS-Inbetriebnahme',
      title:'SPS / PLC Commissioning (Inbetriebnahme), Sensors & Software Systems',
      goal:'Coordinate PLC/SPS logic, fieldbus I/O checks, sensor/actuator diagnostics, and safe software rollbacks.',
      blocks:[
        {
          deTagged:'Bei {yf:der Inbetriebnahme} {y:liefert} {m:der induktive Näherungsschalter} am Eingang E4.2 {n:kein stabiles Signal} an {f:die SPS}.',
          dePlain:'Bei der Inbetriebnahme liefert der induktive Näherungsschalter am Eingang E vier Punkt zwei kein stabiles Signal an die SPS.',
          litEn:'During the commissioning delivers the inductive proximity-switch at input E4.2 no stable signal to the PLC.',
          natEn:'During commissioning, the inductive proximity sensor at input I4.2 isn\'t delivering a stable signal to the PLC.',
          slots:[['p1','Context','Bei der Inbetriebnahme'],['v2','Verb','liefert'],['mid','Subject + I/O','der Sensor am Eingang E4.2 kein Signal an die SPS'],['ve','End','']]
        },
        {
          deTagged:'{y:Lass} uns zuerst {f:die 24-Volt-Versorgung} an {yf:der Klemme} {y:messen}, bevor wir {m:den Funktionsbaustein} in {yf:der Software} {y:anpassen}.',
          dePlain:'Lass uns zuerst die vierundzwanzig Volt Versorgung an der Klemme messen, bevor wir den Funktionsbaustein in der Software anpassen.',
          litEn:'Let us first the 24V-supply at the terminal measure, before we the function-block in the software adjust.',
          natEn:'Let\'s measure the 24V supply at the terminal first before modifying the function block in software.',
          slots:[['v2','Proposal','Lass uns'],['mid','Hardware First','zuerst die 24V-Versorgung messen, bevor wir die Software'],['ve','Verb-End','anpassen']]
        },
        {
          deTagged:'{y:Falls} {n:das Firmware-Update} {f:die Zykluszeit} negativ {y:beeinflusst}, {y:spielen} wir sofort {m:den letzten stabilen Softwarestand} {y:zurück}.',
          dePlain:'Falls das Firmware-Update die Zykluszeit negativ beeinflusst, spielen wir sofort den letzten stabilen Softwarestand zurück.',
          litEn:'In-case the firmware-update the cycle-time negatively affects, play we immediately the last stable software-version back.',
          natEn:'If the firmware update hurts cycle time, we\'ll immediately roll back to the last stable software build.',
          slots:[['p1','Falls-Clause','Falls das Update die Zykluszeit beeinflusst,'],['v2','Verb, Verb!','spielen'],['mid','wir sofort','den stabilen Softwarestand'],['ve','Prefix','zurück']]
        }
      ],
      drills:[
        { enGoal:'Check safety interlock: "The safety relay hasn\'t released the enable signal yet."', starterDe:'Das Sicherheitsrelais hat das Freigabesignal…', targetDe:'Das Sicherheitsrelais hat das Freigabesignal für den Antrieb noch nicht freigegeben.', litEn:'The safety-relay has the enable-signal for the drive still not released.', keywords:['sicherheitsrelais','freigabesignal','noch nicht'] },
        { enGoal:'Verify I/O wiring: "Let\'s compare the I/O list with the actual terminal wiring."', starterDe:'Vergleichen wir kurz die E/A-Liste mit…', targetDe:'Vergleichen wir kurz die E/A-Liste mit der tatsächlichen Verdrahtung im Schaltschrank.', litEn:'Compare we briefly the I/O-list with the actual wiring in-the control-cabinet.', keywords:['verdrahtung','schaltschrank'] }
      ],
      roleplayOpen:{
        de:'Wir hängen gerade bei der Inbetriebnahme der Förderstrecke: Die SPS meldet eine Zeitüberschreitung am Zylinder zwei, obwohl das Ventil angesteuert wird. Liegt es an der Software, der Pneumatik oder der Verdrahtung?',
        en:'We\'re stuck commissioning the conveyor line: the PLC reports a timeout on Cylinder 2 even though the valve output is energized. Is it software, pneumatics, or wiring?',
        hints:[
          { de:'Gehen wir systematisch vor: Ich messe zuerst direkt an der Ausgangsklemme im Schaltschrank, ob die vierundzwanzig Volt am Magnetventil ankommen, und prüfe danach, ob der Endlagensensor korrekt justiert ist.', en:'Measure 24V directly at the output terminal/solenoid valve first, then check limit-switch alignment.' },
          { de:'Der Ausgang in der SPS ist gesetzt, also schließe ich einen Logikfehler fast aus. Schauen wir im Klemmplan nach, ob die Rückmeldung vom Reedkontakt auf den richtigen SPS-Eingang verdrahtet wurde.', en:'Rule out PLC logic since output is high; verify reed-switch feedback wiring on the terminal plan.' }
        ]
      },
      soloPrompt:'Explain step-by-step how you troubleshoot a missing sensor feedback signal during PLC/SPS commissioning (bridging electrical terminal measurement and software I/O diagnostics).',
      mustUse:['Inbetriebnahme','SPS','Klemme','Signal']
    },

    /* ==================== TIER 6: MECHANICAL, QUALITY (FMEA/8D) & AERO/AUTO ==================== */
    {
      id:'t6_8d', tier:'t6', cefr:'B2–C1 Fachsprache', reg:'Sie / du', partner:'julia',
      partnerRole:'Qualitätsleiterin (Automotive / Luftfahrt) im 8D-Review',
      title:'Root-Cause Analysis (Ursachenanalyse), FMEA & 8D-Report',
      goal:'Lead structured engineering root-cause investigations: Sofortmaßnahmen, 5-Why, Grundursache, FMEA & Abstellmaßnahmen.',
      blocks:[
        {
          deTagged:'Als {f:Sofortmaßnahme} (D3) {y:haben} wir {m:den betroffenen Lagerbestand} {y:gesperrt} und {f:eine hundertprozentige Sicht- und Funktionsprüfung} {y:eingeführt}.',
          dePlain:'Als Sofortmaßnahme D drei haben wir den betroffenen Lagerbestand gesperrt und eine hundertprozentige Sicht- und Funktionsprüfung eingeführt.',
          litEn:'As immediate-containment (D3) have we the affected stock quarantined and a 100% visual- and functional-inspection introduced.',
          natEn:'As D3 containment action, we quarantined the affected stock and implemented 100% visual and functional inspection.',
          slots:[['p1','8D Step','Als Sofortmaßnahme (D3)'],['v2','Aux','haben'],['mid','Containment','wir den Bestand gesperrt und eine 100%-Prüfung'],['ve','Partizip II','eingeführt']]
        },
        {
          deTagged:'{f:Die Ursachenanalyse} am {ym:Prüfstand} {y:hat ergeben}, dass {n:ein falsches Anzugsdrehmoment} zu {yf:einer thermischen Überlastung} {y:geführt hat}.',
          dePlain:'Die Ursachenanalyse am Prüfstand hat ergeben, dass ein falsches Anzugsdrehmoment zu einer thermischen Überlastung geführt hat.',
          litEn:'The root-cause-analysis on-the test-bench has yielded, that an incorrect tightening-torque to a thermal overload led has.',
          natEn:'Root-cause testing on the test bench showed that incorrect tightening torque caused thermal overload.',
          slots:[['p1','Subject','Die Ursachenanalyse'],['v2','hat ergeben,','dass ein falsches Drehmoment'],['mid','Effect','zu thermischer Überlastung'],['ve','Verb-End','geführt hat']]
        },
        {
          deTagged:'Um {n:ein Wiederauftreten} dauerhaft {y:auszuschließen}, {y:aktualisieren} wir {f:die Prozess-FMEA} und {y:überwachen} {n:das Drehmoment} automatisch in {yf:der Linie}.',
          dePlain:'Um ein Wiederauftreten dauerhaft auszuschließen, aktualisieren wir die Prozess-FMEA und überwachen das Drehmoment automatisch in der Linie.',
          litEn:'In-order a recurrence permanently to-rule-out, update we the Process-FMEA and monitor the torque automatically in the line.',
          natEn:'To permanently prevent recurrence, we\'re updating the Process FMEA and adding automated in-line torque monitoring.',
          slots:[['p1','um…zu Clause','Um ein Wiederauftreten auszuschließen,'],['v2','Verb, Verb!','aktualisieren'],['mid','wir die FMEA','und überwachen das Drehmoment in der Linie'],['ve','End','']]
        }
      ],
      drills:[
        { enGoal:'State root cause (D4): "The root cause lies in a tolerance deviation on the connector housing."', starterDe:'Die Grundursache liegt in einer…', targetDe:'Die Grundursache liegt in einer Toleranzabweichung am Steckergehäuse.', litEn:'The root-cause lies in a tolerance-deviation at-the connector-housing.', keywords:['grundursache','toleranzabweichung'] },
        { enGoal:'Verify effectiveness (D6): "We verified the corrective action across 500 test cycles on the test bench."', starterDe:'Wir haben die Wirksamkeit der Abstellmaßnahme…', targetDe:'Wir haben die Wirksamkeit der Abstellmaßnahme über fünfhundert Zyklen am Prüfstand nachgewiesen.', litEn:'We have the effectiveness of-the corrective-action over 500 cycles at-the test-bench proven.', keywords:['wirksamkeit','abstellmaßnahme','prüfstand'] }
      ],
      roleplayOpen:{
        de:'Beim Endkunden sind drei Steuergeräte wegen einer überhitzten Kontaktstelle ausgefallen. Können Sie mir für unseren 8D-Report kurz Ihre Sofortmaßnahme und die vermutete Grundursache zusammenfassen?',
        en:'Three control units failed at the end customer due to an overheated contact point. For our 8D report, could you summarize your containment action and suspected root cause?',
        hints:[
          { de:'Selbstverständlich. Als Sofortmaßnahme haben wir die betroffene Charge sofort gesperrt. Am Prüfstand zeigte sich als Grundursache ein zu geringes Anzugsdrehmoment an der Schraubklemme, was den Übergangswiderstand erhöht hat.', en:'Report batch quarantine (D3) and explain how low terminal torque increased contact resistance (Übergangswiderstand).' },
          { de:'Als dauerhafte Abstellmaßnahme führen wir elektronisch überwachte Drehmomentschrauber in der Fertigung ein und ergänzen diesen Fehlerpfad in unserer Prozess-FMEA.', en:'Propose electronically monitored torque drivers (D5) and updating the Process FMEA (D7).' }
        ]
      },
      soloPrompt:'Present a concise 8D Root-Cause summary in German: 1) D3 Containment (Sofortmaßnahme), 2) D4 Technical Root Cause (Grundursache), and 3) D5/D7 Permanent Corrective Action & FMEA update.',
      mustUse:['Sofortmaßnahme','Grundursache','Abstellmaßnahme','FMEA']
    },
    {
      id:'t6_spec', tier:'t6', cefr:'B2–C1 Fachsprache', reg:'Sie / du', partner:'lukas',
      partnerRole:'Systemarchitekt im Design- & Spezifikations-Review',
      title:'Design & Spec Review: Lastenheft, Pflichtenheft & Tolerances',
      goal:'Clarify customer requirements (Lastenheft) vs. engineering implementation (Pflichtenheft), mechanical tolerances, and test-bench validation.',
      blocks:[
        {
          deTagged:'Laut {yn:Lastenheft} {y:fordert} {m:der Kunde} {f:Schutzart IP67} sowie {m:einen Temperaturbereich} bis fünfundachtzig Grad Celsius.',
          dePlain:'Laut Lastenheft fordert der Kunde Schutzart IP siebenundsechzig sowie einen Temperaturbereich bis fünfundachtzig Grad Celsius.',
          litEn:'According-to requirement-spec demands the customer ingress-protection IP67 as-well-as a temperature-range up-to 85 degrees Celsius.',
          natEn:'According to the customer requirements spec (Lastenheft), IP67 protection and a temperature rating up to 85°C are required.',
          slots:[['p1','Spec Source','Laut Lastenheft'],['v2','Verb','fordert'],['mid','Subj + Spec','der Kunde Schutzart IP67 bis 85 °C'],['ve','End','']]
        },
        {
          deTagged:'Im {yn:Pflichtenheft} {y:sollten} wir {f:die Fertigungstoleranz} an {yf:der Dichtfläche} enger {y:auslegen}, {y:damit} {f:die Dichtheit} dauerhaft {y:gewährleistet ist}.',
          dePlain:'Im Pflichtenheft sollten wir die Fertigungstoleranz an der Dichtfläche enger auslegen, damit die Dichtheit dauerhaft gewährleistet ist.',
          litEn:'In-the functional-spec should we the manufacturing-tolerance at the sealing-surface tighter design, so-that tightness permanently ensured is.',
          natEn:'In our implementation spec (Pflichtenheft) we should tighten the machining tolerance on the sealing surface to guarantee long-term sealing.',
          slots:[['p1','Location','Im Pflichtenheft'],['v2','Modal','sollten'],['mid','wir die Toleranz','enger auslegen, damit Dichtheit'],['ve','Verb-End','gewährleistet ist']]
        }
      ],
      drills:[
        { enGoal:'Point out spec conflict: "There is a discrepancy between the CAD drawing and the bill of materials (Stückliste)."', starterDe:'Es gibt eine Abweichung zwischen…', targetDe:'Es gibt eine Abweichung zwischen der aktuellen CAD-Zeichnung und der Stückliste.', litEn:'There gives a deviation between the current CAD-drawing and the bill-of-materials.', keywords:['abweichung','zeichnung','stückliste'] },
        { enGoal:'Suggest EMV/vibration check: "We must validate vibration resistance on the test bench."', starterDe:'Wir müssen die Vibrationsfestigkeit…', targetDe:'Wir müssen die Vibrationsfestigkeit und die EMV noch am Prüfstand nachweisen.', litEn:'We must the vibration-resistance and the EMC still on-the test-bench verify.', keywords:['müssen','prüfstand','nachweisen'] }
      ],
      roleplayOpen:{
        de:'Im Design-Review für das neue Gehäuse sehen wir, dass die geforderte IP67-Dichtheit mit der aktuellen Wandstärke knapp wird. Wie wollen wir das im Pflichtenheft lösen?',
        en:'In the design review for the new housing, we see that meeting IP67 sealing with the current wall thickness is tight. How should we address this in the implementation spec?',
        hints:[
          { de:'Ich schlage vor, dass wir die Wandstärke am Flansch um null Komma fünf Millimeter erhöhen und die Toleranz der Nut enger fassen, damit die Dichtung gleichmäßig verpresst wird.', en:'Propose increasing flange wall thickness by 0.5 mm and tightening groove tolerance for uniform gasket compression.' },
          { de:'Zusätzlich sollten wir vor der Werkzeugfreigabe drei gefräste Muster auf dem Klimaprüfstand unter Temperaturwechsel testen.', en:'Propose testing 3 machined prototypes in thermal-cycling on the environmental test bench before tooling release.' }
        ]
      },
      soloPrompt:'Explain in 45 seconds the difference between a critical requirement in the customer\'s Lastenheft and how you will verify your engineering solution on the Prüfstand.',
      mustUse:['Lastenheft','Pflichtenheft','Toleranz','Prüfstand']
    },
    {
      id:'t6_supplier', tier:'t6', cefr:'B2–C1 Fachsprache', reg:'Sie (External Supplier/Client)', partner:'julia',
      partnerRole:'Technische Vertriebsleiterin eines Zulieferers',
      title:'Supplier & Client Technical Call: Spec Deviations & Delivery',
      goal:'Negotiate firmly yet politely with German suppliers or clients regarding spec deviations, certificates, and delivery commitments.',
      blocks:[
        {
          deTagged:'Bei {yf:der Wareneingangsprüfung} {y:haben} wir {y:festgestellt}, dass {p:die gelieferten Bauteile} außerhalb {yf:der vereinbarten Toleranz} {y:liegen}.',
          dePlain:'Bei der Wareneingangsprüfung haben wir festgestellt, dass die gelieferten Bauteile außerhalb der vereinbarten Toleranz liegen.',
          litEn:'During incoming-goods-inspection have we established, that the delivered components outside of-the agreed tolerance lie.',
          natEn:'During incoming goods inspection we found that the delivered parts are out of the agreed tolerance.',
          slots:[['p1','Context','Bei der Wareneingangsprüfung'],['v2','Aux','haben'],['mid','wir festgestellt,','dass die Bauteile außerhalb der Toleranz'],['ve','Verb-End','liegen']]
        },
        {
          deTagged:'{y:Könnten} Sie uns bis morgen zwölf Uhr verbindlich {y:bestätigen}, wann {f:die geprüfte Ersatzlieferung} unser Werk in Bremen {y:erreicht}?',
          dePlain:'Könnten Sie uns bis morgen zwölf Uhr verbindlich bestätigen, wann die geprüfte Ersatzlieferung unser Werk in Bremen erreicht?',
          litEn:'Could you to-us until tomorrow twelve o\'clock bindingly confirm, when the inspected replacement-delivery our plant in Bremen reaches?',
          natEn:'Could you give us binding confirmation by noon tomorrow on when the inspected replacement shipment will reach our plant in Bremen?',
          slots:[['v2','Polite Firm','Könnten'],['p1','Sie uns bis morgen','verbindlich bestätigen,'],['mid','Indirect Q','wann die Ersatzlieferung unser Werk'],['ve','Verb-End','erreicht?']]
        }
      ],
      drills:[
        { enGoal:'Request concession permit: "Without a written deviation approval (Sonderfreigabe), we cannot install these parts."', starterDe:'Ohne eine schriftliche Sonderfreigabe…', targetDe:'Ohne eine schriftliche Sonderfreigabe dürfen wir diese Bauteile nicht in der Linie verbauen.', litEn:'Without a written special-release may we these components not in the line install.', keywords:['sonderfreigabe','dürfen','bauteile','verbauen'] }
      ],
      roleplayOpen:{
        de:'Guten Tag! Sie hatten uns wegen der Maßabweichung an der letzten Lieferung kontaktiert. Unsere Nachmessung läuft gerade — wie dringend benötigen Sie die Teile in Ihrer Montage?',
        en:'Good day! You contacted us regarding the dimensional deviation on the last shipment. Our re-measurement is underway — how urgently do you need the parts on your assembly line?',
        hints:[
          { de:'Guten Tag! Unsere Endmontage steht ab Donnerstagmittag still, falls wir keinen maßhaltigen Ersatz bekommen. Könnten Sie heute noch eine geprüfte Teilmenge per Express nach Bremen schicken?', en:'Explain assembly stops Thursday noon without conforming parts and request an inspected express partial shipment today.' },
          { de:'Bitte senden Sie uns bis heute Nachmittag auch das Messprotokoll und Ihren D3-Sofortmaßnahmenbericht zu, damit unsere Qualitätssicherung entscheiden kann, ob eine Sonderfreigabe möglich ist.', en:'Request their dimensional test report & D3 containment report this afternoon to evaluate a concession permit (Sonderfreigabe).' }
        ]
      },
      soloPrompt:'Call a supplier politely in "Sie" form: report an incoming-inspection tolerance issue, explain the impact on your Bremen assembly schedule, and request an express replacement plus a written 8D containment report.',
      mustUse:['Wareneingangsprüfung','Toleranz','Ersatzlieferung','verbindlich']
    }
  ];

  /* ==================== SPEECH CAPTURE INSPIRATION DECK (Q3: C) ==================== */
  SS.CAPTURE_TOPICS = [
    { id:'ct_fam1', cat:'Family & Home', tag:'Planning Together', mode:'en2de', title:'Weekend Knoops Park & Bremen Errands Plan', prompt:'Talk with your wife (or boys) for 3–5 minutes about this weekend: outdoor time in Knoops Park, grocery shopping, a rainy-weather board-game backup, and who takes which shift with the 5m baby.' },
    { id:'ct_fam2', cat:'Family & Home', tag:'Daily Routines', mode:'mix', title:'Dinner Table Highlight & Tomorrow\'s School Plan', prompt:'At dinner, each person shares one good thing from today and what\'s coming up tomorrow (school sports, homework, appointments). Try dropping in German phrases you already know!' },
    { id:'ct_fam3', cat:'Family & Home', tag:'Food & Holidays', mode:'en2de', title:'Planning a Family Meal, Birthday or Trip', prompt:'Discuss what meals to cook this week or plan a small family outing/celebration—great raw material for telc Speaking Part 3 (Gemeinsam etwas planen)!' },
    { id:'ct_fam4', cat:'Family & Home', tag:'Health', mode:'en2de', title:'Kids\' Sleep, Health & Exercise Check-In', prompt:'Talk through how the baby slept, any doctor/dentist errands to book, and carving out 45 minutes for your Crosstrainer + Power Tower workout.' },
    { id:'ct_telc1', cat:'telc Exam Themes', tag:'Family & Kids', mode:'mix', title:'Debate: Screen Time & Smartphones for 8–12yo Kids', prompt:'Discuss pros and cons of phones/games for older kids and what rules work best in your house—maps 1:1 to telc Speaking Part 2 (Gespräch über ein Thema)!' },
    { id:'ct_telc2', cat:'telc Exam Themes', tag:'Planning Together', mode:'de2up', title:'All-German Trial: Organize Help for a Sick Friend / Neighbor', prompt:'Try speaking 2–4 minutes in German (solo or with a partner) planning when to visit a sick friend, who drives, and what food/groceries to bring.' },
    { id:'ct_eng1', cat:'Solo Engineering & VDE', tag:'Engineering & Electrical', mode:'en2de', title:'Solo Monologue: Walk Through a Real Root-Cause / 8D Fix', prompt:'Select "Solo Voice Journal" consent and explain out loud (in English or mixed EN/DE) a real mechanical, electrical, or quality failure you solved—symptom, root cause, and permanent fix.' },
    { id:'ct_eng2', cat:'Solo Engineering & VDE', tag:'Engineering & Electrical', mode:'en2de', title:'Solo Monologue: DIN VDE 0100 Isolation & Troubleshooting', prompt:'Talk through isolating a 400V distribution board (5 Sicherheitsregeln), checking an RCD/FI trip or loose terminal, and logging VDE measurements—AI turns YOUR exact workflow into German Fachsprache!' },
    { id:'ct_eng3', cat:'Solo Engineering & VDE', tag:'Engineering & Electrical', mode:'mix', title:'Solo Monologue: 2-Minute Daily Engineering Standup', prompt:'Speak a 2-minute project update out loud: what you completed yesterday, what spec/PLC/CAD task is next today, and one supplier or testing blocker.' },
    { id:'ct_eng4', cat:'Solo Engineering & VDE', tag:'Engineering & Electrical', mode:'en2de', title:'Solo Monologue: My Engineer + Electrician Career Story', prompt:'Tell your own career story naturally in 2–3 minutes (multidisciplinary engineering + installation electrician hands-on skill) so AI builds your personal German interview pitch!' }
  ];
/* __V232_MP3_ACADEMY_ENGINE__ */
  (function initSpeakingAcademyEngine() {
    var acUi = {
      genOpen: false, genTopic: '', genTier: 't5',
      showStarter: {}, checkMap: {},
      rpDraft: '', soloDraft: '', soloEvalMap: {},
      micTarget: '', micReady: false, sr: null, warmStream: null,
      delAskId: ''
    };

    function getAllScenarios() {
      var custom = ((TELC.state && TELC.state.spkCustomLessons) || []).filter(function (x) { return x && !x.deleted; });
      return (SS.SCENARIOS || []).concat(custom);
    }

    function getScenariosForTier(tierId) {
      var all = getAllScenarios();
      if (tierId === 'custom') return all.filter(function (s) { return s.tier === 'custom'; });
      var list = all.filter(function (s) { return s.tier === tierId; });
      return list.length ? list : all.slice(0, 1);
    }

    function getActiveScenario() {
      var st = TELC.state, all = getAllScenarios();
      var hit = all.filter(function (s) { return s.id === st.spkActiveScenId; })[0];
      if (hit) return hit;
      var tList = getScenariosForTier(st.spkActiveTier || 't1');
      return tList[0] || all[0];
    }

    function resolveAutoRoleForScenario(scen) {
      if (!scen) return 'role:lukas';
      var roleStr = String(scen.partnerRole || '') + ' ' + String(scen.title || '');
      var isFem = (scen.partner === 'julia') || /frau|ärztin|leiterin|direktorin|assistentin|mutter|kollegin/i.test(roleStr);
      var isFormalOrTech = /^(?:t4|t5|t6)$/.test(scen.tier || '') || /meister|ingenieur|projektleiter|architekt|qualität|zulieferer|vorstellungsgespräch|8d|vde|sps/i.test(roleStr);
      if (isFem) return isFormalOrTech ? 'role:sabine' : 'role:julia';
      return isFormalOrTech ? 'role:markus' : 'role:lukas';
    }

    function voiceFor(scen) {
      var ov = TELC.state && TELC.state.spkVoiceOverride;
      if (ov && ov !== 'auto') return ov;
      return resolveAutoRoleForScenario(scen);
    }

    function speakHD(text, scen) {
      if (!text || !TELC.StudioTTS) return;
      TELC.StudioTTS.speak(text, voiceFor(scen));
    }

    /* Shared de-DE Mic Dictation for Step 2 Drills, Step 3 Roleplay & Step 4 Solo */
    function stopAcadMic(keepStream) {
      acUi.micTarget = ''; acUi.micReady = false;
      if (acUi.sr) {
        try { acUi.sr.onend = null; acUi.sr.onerror = null; acUi.sr.stop(); } catch (e) {}
        acUi.sr = null;
      }
      if (!keepStream && acUi.warmStream) {
        try { acUi.warmStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        acUi.warmStream = null;
      }
    }

    function applyTranscriptToTarget(targetKey, chunk) {
      if (!chunk) return;
      var st = TELC.state, scen = getActiveScenario();
      if (targetKey.indexOf('slot:') === 0) {
        var sk = targetKey.slice(5);
        st.spkSlotAnswers = st.spkSlotAnswers || {};
        st.spkSlotAnswers[sk] = ((st.spkSlotAnswers[sk] || '').trim() + ' ' + chunk).trim();
        TELC.saveState();
        var el = document.querySelector('[data-spk-slot-in="' + sk + '"]');
        if (el) el.value = st.spkSlotAnswers[sk];
      } else if (targetKey === 'rp') {
        acUi.rpDraft = ((acUi.rpDraft || '').trim() + ' ' + chunk).trim();
        var rEl = document.getElementById('spk-rp-in');
        if (rEl) rEl.value = acUi.rpDraft;
      } else if (targetKey === 'solo') {
        var cur = acUi.soloDraft || '';
        acUi.soloDraft = (cur.trim() + ' ' + chunk).trim();
        var sEl = document.getElementById('spk-solo-in');
        if (sEl) sEl.value = acUi.soloDraft;
      }
    }

    function toggleAcadMic(targetKey) {
      var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) {
        TELC.showToast('Mic Dictation Unavailable', 'Type your German sentences directly or open in Chrome/Edge.', false);
        return;
      }
      if (acUi.micTarget === targetKey) {
        stopAcadMic(false);
        TELC.renderStudyStage();
        return;
      }
      if (TELC.StudioTTS) { TELC.StudioTTS.stop(); TELC.StudioTTS.warmUp(); }
      stopAcadMic(true);
      acUi.micTarget = targetKey; acUi.micReady = false;
      TELC.renderStudyStage();

      var launch = function () {
        if (acUi.micTarget !== targetKey) return;
        try {
          var r = new Rec();
          r.lang = 'de-DE'; r.continuous = true; r.interimResults = false;
          acUi.sr = r;
          r.onaudiostart = function () { acUi.micReady = true; if (TELC.Audio && TELC.Audio.playMicReadyTick) TELC.Audio.playMicReadyTick(); TELC.renderStudyStage(); };
          r.onresult = function (ev) {
            var add = '';
            for (var i = ev.resultIndex; i < ev.results.length; i++) {
              if (ev.results[i].isFinal) add += ev.results[i][0].transcript + ' ';
            }
            if (add.trim()) applyTranscriptToTarget(targetKey, add.trim());
          };
          r.onerror = function (ev) {
            if (ev && ev.error === 'no-speech') return;
            stopAcadMic(false); TELC.renderStudyStage();
          };
          r.onend = function () {
            if (acUi.micTarget === targetKey) {
              try { r.start(); return; } catch (e) {}
            }
            stopAcadMic(false); TELC.renderStudyStage();
          };
          r.start();
        } catch (e) {
          stopAcadMic(false); TELC.renderStudyStage();
        }
      };

      if (acUi.warmStream) { launch(); return; }
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stStream) {
          acUi.warmStream = stStream; launch();
        }).catch(launch);
      } else launch();
    }

    /* Ensure Roleplay Session Exists for Step 3 */
    function ensureRoleplaySession(scen, forceReset) {
      var st = TELC.state;
      st.spkRoleplayMap = st.spkRoleplayMap || {};
      if (forceReset || !st.spkRoleplayMap[scen.id] || !Array.isArray(st.spkRoleplayMap[scen.id].turns)) {
        var ro = scen.roleplayOpen || { de: 'Hallo! Wollen wir kurz über dieses Thema sprechen?', en: 'Hello! Shall we talk briefly about this topic?', hints: [] };
        st.spkRoleplayMap[scen.id] = {
          turns: [{ role: 'partner', de: ro.de, en: ro.en || '' }],
          hints: Array.isArray(ro.hints) && ro.hints.length ? ro.hints.slice(0, 3) : []
        };
      }
      return st.spkRoleplayMap[scen.id];
    }

    /* Step 2 Coach: Check User's Slot-Swap Spoken Attempt */
    function checkSlotDrill(scen, idx) {
      var dr = (scen.drills || [])[idx]; if (!dr) return;
      var sk = scen.id + '_' + idx;
      var userTxt = String(((TELC.state.spkSlotAnswers || {})[sk]) || '').trim();
      if (!userTxt) {
        TELC.showToast('Speak or Type First', 'Tap 🎙️ Speak or type your German sentence before checking.', false);
        return;
      }
      stopAcadMic(true);
      var low = TELC.normAns(userTxt);
      var kws = Array.isArray(dr.keywords) ? dr.keywords : [];
      var hitCnt = kws.filter(function (k) { return low.indexOf(TELC.normAns(k)) !== -1; }).length;
      var exact = (low === TELC.normAns(dr.targetDe));

      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey()) || exact) {
        var ok = exact || (kws.length ? (hitCnt >= Math.ceil(kws.length * 0.7)) : (userTxt.split(/\s+/).length >= 4));
        acUi.checkMap[sk] = {
          ok: ok,
          tip: exact ? 'Spot-on native German sentence!' : (ok ? 'Great job — key structure & terms hit! Compare with the model phrasing below:' : 'Almost there! Watch the verb position & key terms in the model answer:'),
          modelDe: dr.targetDe,
          litEn: dr.litEn || ''
        };
        TELC.renderStudyStage();
        speakHD(dr.targetDe, scen);
        return;
      }

      var sys = 'You are a supportive German speaking coach (' + (scen.cefr || 'B1') + ', register: ' + (scen.reg || 'du') + '). Compare the learner\'s spoken/typed German attempt to the English goal and model sentence. Ignore minor speech-to-text punctuation differences. Return ONLY JSON: {"ok":boolean,"tip":"1 concise encouraging tip in English explaining any word-order, verb, case, or Fachbegriff improvement","betterTagged":"natural German sentence using 5-color tags {m:..}{f:..}{n:..}{p:..}{y:..}","betterPlain":"plain German sentence"}.';
      TELC.callAI({
        taskId: 'spk-acad-check', expectJson: true, temp: 0.25, maxTokens: 380, system: sys,
        prompt: 'Scenario: ' + scen.title + '\nEnglish Goal: ' + dr.enGoal + '\nReference Model: ' + dr.targetDe + '\nLearner Said: ' + userTxt
      }, function (js) {
        var mPlain = (js && js.betterPlain) ? String(js.betterPlain) : dr.targetDe;
        acUi.checkMap[sk] = {
          ok: Boolean(js && js.ok),
          tip: (js && js.tip) ? String(js.tip) : 'Compare your sentence with the natural German phrasing:',
          modelTagged: (js && js.betterTagged) || mPlain,
          modelDe: mPlain,
          litEn: dr.litEn || ''
        };
        TELC.renderStudyStage();
      });
    }

    /* Step 3 Coach: Send 1 Turn in the 4-Turn Scenario Roleplay */
    function sendRoleplayTurn(explicitDe) {
      if (TELC.isBusy('spk-acad-turn')) return;
      stopAcadMic(true);
      var scen = getActiveScenario(), rp = ensureRoleplaySession(scen, false);
      var inp = document.getElementById('spk-rp-in');
      var txt = String(explicitDe != null ? explicitDe : (inp ? inp.value : acUi.rpDraft) || '').trim();
      if (!txt) {
        TELC.showToast('Speak or Pick a Reply', 'Speak via 🎙️ Mic, type, or tap one of the suggested German responses.', false);
        return;
      }
      acUi.rpDraft = ''; if (inp) inp.value = '';
      rp.turns.push({ role: 'user', de: txt });

      var userTurnCnt = rp.turns.filter(function (t) { return t.role === 'user'; }).length;
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        var offDe = userTurnCnt >= 4
          ? 'Vielen Dank, das war sehr klar und überzeugend besprochen! Du bist jetzt bereit für Schritt vier, die freie Solo-Übung.'
          : 'Verstehe, das klingt sehr sinnvoll! Und wie sollen wir den nächsten konkreten Schritt dazu abstimmen?';
        rp.turns.push({ role: 'partner', de: offDe, en: userTurnCnt >= 4 ? 'Great job — ready for Step 4 Solo Challenge!' : 'Understood, that makes sense! How should we coordinate the next step?' });
        TELC.saveState(); TELC.renderStudyStage();
        speakHD(offDe, scen);
        return;
      }

      var hist = rp.turns.slice(-8).map(function (t) { return (t.role === 'user' ? 'Ich (Lernender)' : 'Partner') + ': ' + t.de; }).join('\n');
      var closingNote = userTurnCnt >= 4 ? 'This is turn 4 of 4: wrap up the conversation warmly and naturally in 2 sentences.' : 'React naturally in 2 concise spoken German sentences and ask 1 realistic follow-up question fitting your role.';
      var sys = 'You are playing the role of "' + (scen.partnerRole || 'Gesprächspartner') + '" in a step-by-step German speaking scenario ("' + scen.title + '", level ' + (scen.cefr || 'B1') + ', register: ' + (scen.reg || 'du') + ').\n' +
        'Learner background: 42yo multidisciplinary engineer & qualified installation electrician, father of 3 boys in Burglesum, Bremen.\n' +
        closingNote + '\n' +
        'Also provide:\n' +
        '- "en": full clear English translation of your German reply.\n' +
        '- "recast": if my last turn had a grammar, word-order, or Fachsprache error, give 1 brief gentle upgrade ("Natural phrasing: ..."); otherwise "".\n' +
        '- "hints": 3 COMPLETE, detailed 2-sentence spoken German replies I could say next (with full English translations in "en").\n' +
        'Return ONLY JSON: {"spoken":"2 pure spoken German sentences (no markdown/emojis)","en":"English translation","recast":"","hints":[{"de":"Full German reply 1","en":"Full English translation"},{"de":"Full German reply 2","en":"Full English translation"},{"de":"Full German reply 3","en":"Full English translation"}]}';

      TELC.callAI({
        taskId: 'spk-acad-turn', expectJson: true, temp: 0.45, maxTokens: 850, system: sys,
        prompt: 'Scenario Goal: ' + scen.goal + '\nDialogue so far:\n' + hist
      }, function (js) {
        var sp = (js && js.spoken) ? String(js.spoken).replace(/[\u{1F300}-\u{1FAFF}*#]/gu, '').trim() : 'Das klingt gut! Wie wollen wir weiter vorgehen?';
        rp.turns.push({ role: 'partner', de: sp, en: (js && js.en) || '', recast: (js && js.recast) || '' });
        if (js && Array.isArray(js.hints) && js.hints.length) rp.hints = js.hints.slice(0, 3);
        TELC.saveState(true); TELC.renderStudyStage();
        speakHD(sp, scen);
      });
    }

    /* Step 4 Coach: Evaluate Solo Spoken Summary, Sync Vault & Unlock Mastery */
    function evaluateSoloChallenge() {
      if (TELC.isBusy('spk-acad-solo')) return;
      stopAcadMic(false);
      var scen = getActiveScenario();
      var sEl = document.getElementById('spk-solo-in');
      var txt = String((sEl ? sEl.value : acUi.soloDraft) || '').trim();
      if (txt.split(/\s+/).length < 6) {
        TELC.showToast('Speak 2–4 Sentences First', 'Deliver a 2–4 sentence spoken summary via 🎙️ Mic or keyboard before evaluating.', false);
        return;
      }
      acUi.soloDraft = txt;

      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        var kws = scen.mustUse || [], hits = kws.filter(function (k) { return txt.toLowerCase().indexOf(k.toLowerCase()) !== -1; }).length;
        var sc = Math.min(95, 68 + hits * 7);
        acUi.soloEvalMap[scen.id] = { score: sc, summary: 'Offline check complete (' + hits + '/' + kws.length + ' target terms used). Connect Gemini key for full native Fachsprache upgrades!', upgradeTagged: (scen.blocks && scen.blocks[0] && scen.blocks[0].deTagged) || '', fixes: [] };
        TELC.state.spkAcademyDone[scen.id] = true;
        TELC.saveState(true); TELC.renderStudyStage();
        return;
      }

      var sys = 'You are an encouraging DaF & Technical German (*Fachsprache*) speaking coach evaluating a Step-4 Solo Speaking Challenge (' + (scen.cefr || 'B1–B2') + ', register: ' + (scen.reg || 'Sie/du') + '). Ignore minor speech-to-text punctuation quirks.\n' +
        'Return ONLY valid JSON:\n' +
        '{"score":number,"summary":"2 encouraging coaching sentences on clarity, register, and technical accuracy","upgradeTagged":"polished native-level 3-sentence German model answer for this exact task using 5-color tags {m:..}{f:..}{n:..}{p:..}{y:..}","upgradeEn":"full English translation of the model answer","corrections":[{"category":"Word Order|Cases|Conjugation|Prepositions|Vocabulary","original":"learner slip","correctedTagged":"5-color fix","correctedPlain":"plain fix","quizPrompt":"German cloze with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}]}';

      TELC.callAI({
        taskId: 'spk-acad-solo', expectJson: true, temp: 0.3, maxTokens: 1500, system: sys,
        prompt: 'Scenario: ' + scen.title + '\nChallenge Prompt: ' + scen.soloPrompt + '\nRecommended Terms: ' + (scen.mustUse || []).join(', ') + '\nLearner Spoken Submission:\n' + txt
      }, function (js, err) {
        if (!js || typeof js !== 'object') {
          TELC.showToast('Coach Notice', err || 'Could not evaluate solo turn — please retry.', false);
          return;
        }
        var sc = Math.max(40, Math.min(100, Math.round(Number(js.score) || 80)));
        var cap = TELC.logCorrections('Speaking Academy: ' + scen.title, js.corrections || []);
        if (TELC.StudyTelemetry) {
          TELC.StudyTelemetry.recordGrade({ mod: 'oral', source: 'Speaking Academy (' + scen.cefr + ')', taskContext: scen.title }, {
            score: sc, band: sc >= 75 ? (scen.cefr + ' Mastered') : 'Developing Fluency',
            summary: js.summary || '', modelUpgradeTagged: js.upgradeTagged || '', corrections: cap
          }, cap);
        }
        acUi.soloEvalMap[scen.id] = {
          score: sc, summary: js.summary || '', upgradeTagged: js.upgradeTagged || '',
          upgradeEn: js.upgradeEn || '', fixes: cap
        };
        if (sc >= 65) TELC.state.spkAcademyDone[scen.id] = true;
        TELC.saveState(true);
        TELC.showToast(sc >= 65 ? ('🏆 Scenario Mastered (' + sc + '%)!') : ('📋 Coach Feedback (' + sc + '%)'), cap.length + ' speaking fix(es) synced to Corrections Vault.', false);
        TELC.renderStudyStage();
      });
    }

    /* Public Bridge: Mount a Custom 4-Step Lesson (from AI Architect OR Speech Capture Lab!) */
    SS.mountCustomLesson = function (rawObj, sourceLabel) {
      if (!rawObj || !rawObj.title) return null;
      var st = TELC.state;
      st.spkCustomLessons = st.spkCustomLessons || [];
      var id = rawObj.id || ('cust_spk_' + Date.now());
      var blocks = (Array.isArray(rawObj.blocks) ? rawObj.blocks : []).slice(0, 5).map(function (b) {
        return {
          deTagged: String(b.deTagged || b.dePlain || ''),
          dePlain: String(b.dePlain || TELC.stripColorTags(b.deTagged || '')),
          litEn: String(b.litEn || b.natEn || ''),
          natEn: String(b.natEn || b.litEn || ''),
          slots: Array.isArray(b.slots) ? b.slots : []
        };
      });
      var drills = (Array.isArray(rawObj.drills) ? rawObj.drills : []).slice(0, 4).map(function (d) {
        return {
          enGoal: String(d.enGoal || 'Say this naturally in German:'),
          starterDe: String(d.starterDe || ''),
          targetDe: String(d.targetDe || ''),
          litEn: String(d.litEn || ''),
          keywords: Array.isArray(d.keywords) ? d.keywords.map(String) : []
        };
      });
      var lesson = {
        id: id, tier: 'custom', cefr: String(rawObj.cefr || 'B1–B2'), reg: String(rawObj.reg || 'du / Sie'),
        partner: rawObj.partner === 'julia' ? 'julia' : 'lukas',
        partnerRole: String(rawObj.partnerRole || 'Deutscher Gesprächspartner'),
        sourceBadge: sourceLabel || '✨ Custom AI Scenario',
        title: String(rawObj.title),
        goal: String(rawObj.goal || 'Speak confidently through this real-life scenario.'),
        blocks: blocks,
        drills: drills,
        roleplayOpen: rawObj.roleplayOpen || {
          de: 'Hallo! Lass uns diese Situation direkt gemeinsam auf Deutsch durchspielen. Wie würdest du anfangen?',
          en: 'Hello! Let\'s roleplay this situation together in German. How would you start?',
          hints: blocks.slice(0, 3).map(function (b) { return { de: b.dePlain, en: b.natEn }; })
        },
        soloPrompt: String(rawObj.soloPrompt || ('Summarize your key points for "' + rawObj.title + '" freely in 3–4 spoken German sentences.')),
        mustUse: Array.isArray(rawObj.mustUse) ? rawObj.mustUse.slice(0, 5).map(String) : [],
        updatedAt: Date.now(), deleted: false
      };
      st.spkCustomLessons = [lesson].concat(st.spkCustomLessons.filter(function (x) { return x && x.id !== id; })).slice(0, 25);
      st.speakingSubTab = 'academy';
      st.spkActiveTier = 'custom';
      st.spkActiveScenId = id;
      st.spkStepIdx = 1;
      TELC.saveState(true);
      return lesson;
    };

    /* Custom AI Scenario Architect */
    function generateCustomScenarioAI() {
      if (TELC.isBusy('spk-acad-gen')) return;
      var topicInp = document.getElementById('spk-gen-topic');
      var tierSel = document.getElementById('spk-gen-tier');
      var topic = String((topicInp ? topicInp.value : acUi.genTopic) || '').trim();
      var tierKey = (tierSel ? tierSel.value : acUi.genTier) || 't5';
      if (!topic) {
        TELC.showToast('Describe Scenario First', 'Enter any family, Bremen errand, DIN VDE electrical, or engineering situation to build!', false);
        return;
      }
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
      acUi.genTopic = topic; acUi.genTier = tierKey;

      var tierObj = (SS.TIERS || []).filter(function (t) { return t.id === tierKey; })[0] || { badge: 'B1–B2', title: 'Custom Scenario' };
      var sys = 'You are a German DaF & Engineering/Electrical *Fachsprache* curriculum architect building a 4-step beginner-friendly speaking lesson for a 42yo multidisciplinary engineer (Mech/Elec/Automation/Software/Quality/Aero/Auto) & qualified installation electrician (DIN VDE), husband and father of 3 sons (12y, 8y, 5m) in Burglesum, Bremen.\n' +
        'Target Tier Style: ' + tierObj.badge + ' — ' + tierObj.title + '.\n' +
        'Return ONLY valid JSON:\n' +
        '{"title":"Scenario Title","cefr":"A2|B1|B1–B2|B2 Fachsprache","reg":"du|Sie","partner":"lukas|julia","partnerRole":"Role in German","goal":"1-line learning goal","blocks":[{"deTagged":"5-color tagged German sentence {m:..}{f:..}{n:..}{p:..}{y:..}","dePlain":"plain speakable German","litEn":"word-for-word literal English","natEn":"natural English translation","slots":[["p1","Pos 1","..."],["v2","Pos 2 (Verb)","..."],["mid","Middle","..."],["ve","Verb-End","..."]]}],"drills":[{"enGoal":"Say/Ask: ...","starterDe":"First 3-4 German words...","targetDe":"Full target German sentence","litEn":"literal English","keywords":["kw1","kw2","kw3"]}],"roleplayOpen":{"de":"2-sentence spoken German opening from partner","en":"English translation","hints":[{"de":"Complete 2-sentence German reply 1","en":"Full English translation"},{"de":"Complete 2-sentence German reply 2","en":"Full English translation"},{"de":"Complete 2-sentence German reply 3","en":"Full English translation"}]},"soloPrompt":"30-60s solo speaking challenge prompt in English","mustUse":["Term1","Term2","Term3","Term4"]} (4 blocks, 3 drills).';

      TELC.callAI({
        taskId: 'spk-acad-gen', expectJson: true, temp: 0.4, maxTokens: 2400, system: sys,
        prompt: 'Build a complete 4-Step German Speaking Lesson for: ' + topic
      }, function (js, err) {
        if (!js || !js.title) {
          TELC.showToast('Generator Notice', err || 'Could not build scenario — please retry.', false);
          return;
        }
        acUi.genOpen = false; acUi.genTopic = '';
        var les = SS.mountCustomLesson(js, '✨ Custom AI (' + tierObj.short + ')');
        TELC.showToast('🪜 4-Step Speaking Lesson Ready!', les.title, false);
        TELC.renderStudyStage();
      });
    }

    /* ==================== MAIN ACADEMY RENDERER ==================== */
    SS.renderAcademy = function () {
      var st = TELC.state, showHelp = Boolean(st.spkShowEnAndSlots);
      var curTier = st.spkActiveTier || 't1';
      var tierScens = getScenariosForTier(curTier);
      var scen = getActiveScenario();
      if (scen && scen.tier !== curTier && tierScens.length) {
        scen = tierScens[0]; st.spkActiveScenId = scen.id;
      }
      var step = Math.max(1, Math.min(4, Number(st.spkStepIdx) || 1));
      var isDone = Boolean(scen && (st.spkAcademyDone || {})[scen.id]);
      var vVoice = voiceFor(scen);

      /* 1. Tier Bar + Scaffold Toggle + Custom Scenario Builder */
      var tierBar = '<div class="cd space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div><span class="tg bg-indigo-600 text-white">🪜 STEP-BY-STEP SPEAKING ACADEMY</span>' +
          '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">Everyday Family Life &rarr; Installation Electrician (DIN VDE) &amp; Engineering Fachsprache</h3></div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            (function () {
              var VC = TELC.VoiceCasting, curOv = st.spkVoiceOverride || 'auto';
              var autoRole = resolveAutoRoleForScenario(scen).replace('role:', '');
              var autoLbl = autoRole.charAt(0).toUpperCase() + autoRole.slice(1);
              var rateNow = (TELC.StudioTTS && TELC.StudioTTS.getRate) ? TELC.StudioTTS.getRate() : 1;
              return '<select data-spk-voice-sel="1" aria-label="Speaking Academy Partner Voice" class="sl !py-1 !px-2 !text-[11px] max-w-[215px]">' +
                '<option value="auto" ' + (curOv === 'auto' ? 'selected' : '') + '>🎭 Auto-Cast (' + esc(autoLbl) + ')</option>' +
                '<option value="role:lukas" ' + (curOv === 'role:lukas' ? 'selected' : '') + '>👨 Lukas (Warm Male)</option>' +
                '<option value="role:julia" ' + (curOv === 'role:julia' ? 'selected' : '') + '>👩 Julia (Warm Female)</option>' +
                '<option value="role:markus" ' + (curOv === 'role:markus' ? 'selected' : '') + '>👨‍🔧 Markus (VDE / Beruf Male)</option>' +
                '<option value="role:sabine" ' + (curOv === 'role:sabine' ? 'selected' : '') + '>👩‍💼 Sabine (Articulate Female)</option>' +
                (VC ? VC.DE_VOICES.map(function (v) { return '<option value="' + esc(v.id) + '" ' + (curOv === v.id ? 'selected' : '') + '>' + esc(v.label) + '</option>'; }).join('') : '') +
              '</select>' +
              '<button type="button" data-act="spk-ac-voice-preview" class="bg !py-1 !px-2 !text-[11px]" title="Preview active scenario voice">🔊</button>' +
              '<button type="button" data-act="spk-ac-rate-tog" class="bg !py-1 !px-2 !text-[11px] font-mono" title="Toggle speaking speed">' + rateNow + '×</button>';
            })() +
            '<button type="button" data-act="spk-tog-en-slots" class="' + (showHelp ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-xs" title="Toggle Literal + Natural English translations and Word-Order Slot Blocks">' + (showHelp ? '👁️ EN + Blocks: ON' : '🎯 Immersion Mode') + '</button>' +
            '<button type="button" data-act="spk-ac-gen-tog" class="' + (acUi.genOpen ? 'bd' : 'bp') + ' !py-1 !px-3 !text-xs">✨ + Custom Scenario</button>' +
          '</div></div>' +
        (!acUi.genOpen ? '' :
          '<div class="p-3 rounded-xl bg-indigo-50/80 border border-indigo-300 space-y-2 text-xs">' +
            '<div class="font-extrabold text-indigo-950">✨ Build Any Custom 4-Step Speaking Scenario (Family, Errands, VDE Electrical, PLC/SPS, 8D/FMEA, Client Call)</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2">' +
              '<input id="spk-gen-topic" type="text" value="' + esc(acUi.genTopic) + '" placeholder="e.g., Explaining a 400V VDE insulation fault & motor replacement to plant manager..." class="in sm:col-span-3" />' +
              '<select id="spk-gen-tier" class="sl">' + (SS.TIERS || []).filter(function (t) { return t.id !== 'custom'; }).map(function (t) {
                return '<option value="' + t.id + '" ' + (acUi.genTier === t.id ? 'selected' : '') + '>' + esc(t.short) + '</option>';
              }).join('') + '</select></div>' +
            '<div class="flex justify-end gap-1.5"><button type="button" data-act="spk-ac-gen-tog" class="bg !py-1 !px-2.5">Cancel</button>' +
              '<button type="button" data-act="spk-ac-gen-run" class="bp !py-1 !px-3">' + (TELC.isBusy('spk-acad-gen') ? '⏳ Building 4-Step Lesson…' : '🪜 Generate 4-Step Lesson') + '</button></div></div>') +
        '<div class="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100 m-rail">' +
          (SS.TIERS || []).map(function (t) {
            var list = getScenariosForTier(t.id), dn = list.filter(function (s) { return (st.spkAcademyDone || {})[s.id]; }).length;
            var cnt = t.id === 'custom' ? ((st.spkCustomLessons || []).filter(function (x) { return x && !x.deleted; }).length) : list.length;
            var on = (curTier === t.id);
            return '<button type="button" data-act="spk-ac-tier" data-tier="' + t.id + '" class="' + (on ? 'bd' : 'bg') + ' !py-1.5 !px-2.5 !text-xs">' +
              esc(t.short) + ' <span class="opacity-75 text-[10px] ml-0.5">(' + (t.id === 'custom' ? cnt : (dn + '/' + cnt)) + ')</span></button>';
          }).join('') +
        '</div>';

      if (curTier === 'custom' && !((st.spkCustomLessons || []).filter(function (x) { return x && !x.deleted; }).length)) {
        return tierBar + '</div><div class="cd text-center py-8 space-y-2.5 text-xs">' +
          '<div class="text-sm font-extrabold text-slate-900">✨ Your Custom &amp; Captured Speaking Lessons Shelf</div>' +
          '<p class="text-slate-500 max-w-lg mx-auto">Record a real conversation or engineering monologue in <strong>🎙️ 3. Speech Capture Lab</strong> and tap <strong>🪜 Teach Me to Speak This</strong>, OR tap <strong>✨ + Custom Scenario</strong> above to build any bespoke lesson!</p>' +
          '<div class="flex justify-center gap-2 pt-1"><button type="button" data-act="spk-sub-tab" data-sub="capture" class="bp">🎙️ Open Speech Capture Lab &rarr;</button><button type="button" data-act="spk-ac-gen-tog" class="ba">✨ Build Custom Scenario</button></div></div>';
      }

      if (!scen) return tierBar + '</div>';

      var scenCards = '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">' +
        tierScens.map(function (s) {
          var on = (s.id === scen.id), dn = Boolean((st.spkAcademyDone || {})[s.id]);
          var askDel = (s.tier === 'custom' && acUi.delAskId === s.id);
          return '<div class="p-2.5 rounded-xl border text-left transition flex flex-col justify-between gap-1.5 ' +
            (on ? 'border-indigo-600 bg-indigo-50/75 ring-1 ring-indigo-500' : dn ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white') + '">' +
            '<div class="flex items-center justify-between gap-1"><div class="flex flex-wrap items-center gap-1">' +
              '<span class="tg ' + (on ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700') + '">' + esc(s.cefr) + ' • ' + esc(s.reg) + '</span>' +
              (s.sourceBadge ? '<span class="tg bg-amber-100 text-amber-950">' + esc(s.sourceBadge) + '</span>' : '') +
              (dn ? '<span class="tg bg-emerald-600 text-white">✓ Mastered</span>' : '') + '</div>' +
              (s.tier === 'custom' ? (askDel
                ? '<div class="flex gap-1"><button type="button" data-act="spk-ac-del-yes" data-id="' + esc(s.id) + '" class="br !py-0 !px-1.5 !text-[10px]">Del</button><button type="button" data-act="spk-ac-del-no" class="bg !py-0 !px-1.5 !text-[10px]">No</button></div>'
                : '<button type="button" data-act="spk-ac-del-ask" data-id="' + esc(s.id) + '" class="text-slate-400 hover:text-rose-600 text-xs px-1" title="Delete custom lesson">&times;</button>') : '') +
            '</div>' +
            '<button type="button" data-act="spk-ac-scen" data-id="' + esc(s.id) + '" class="text-left">' +
              '<div class="text-xs font-extrabold text-slate-900">' + esc(s.title) + '</div>' +
              '<div class="text-[11px] text-slate-500 line-clamp-2 mt-0.5">' + esc(s.goal) + '</div></button></div>';
        }).join('') + '</div></div>';

      if (isPhoneSpk()) {
        var phGenDrawer = !acUi.genOpen ? '' :
          '<div class="p-2.5 rounded-xl bg-indigo-50/80 border border-indigo-300 space-y-2 text-xs">' +
            '<div class="font-extrabold text-indigo-950">✨ Build Custom 4-Step Speaking Scenario</div>' +
            '<input id="spk-gen-topic" type="text" value="' + esc(acUi.genTopic) + '" placeholder="e.g., 400V VDE fault handover or Kinderarzt..." class="in" />' +
            '<div class="flex items-center gap-1.5">' +
              '<select id="spk-gen-tier" class="sl flex-1">' + (SS.TIERS || []).filter(function (t) { return t.id !== 'custom'; }).map(function (t) {
                return '<option value="' + t.id + '" ' + (acUi.genTier === t.id ? 'selected' : '') + '>' + esc(t.short) + '</option>';
              }).join('') + '</select>' +
              '<button type="button" data-act="spk-ac-gen-run" class="bp !py-1.5 !px-3 shrink-0">' + (TELC.isBusy('spk-acad-gen') ? '⏳…' : '🪜 Build') + '</button>' +
            '</div></div>';

        tierBar = '<div class="cd !p-2.5 space-y-2">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<span class="tg bg-indigo-600 text-white">🪜 Speaking Academy</span>' +
            '<div class="flex items-center gap-1">' +
              '<button type="button" data-act="spk-tog-en-slots" class="' + (showHelp ? 'ba' : 'bg') + ' !py-1 !px-2 !text-[11px]" title="Toggle English &amp; Word-Order Slots">' + (showHelp ? '👁️ EN: ON' : '🎯 Solo') + '</button>' +
              '<button type="button" data-act="spk-ac-gen-tog" class="' + (acUi.genOpen ? 'bd' : 'bp') + ' !py-1 !px-2.5 !text-[11px]">✨ + Custom</button>' +
            '</div></div>' +
          phGenDrawer +
          '<select data-v235-ac-tier="1" aria-label="Select Speaking Tier" class="sl v235-mob-sel w-full">' +
            (SS.TIERS || []).map(function (t) {
              var list = getScenariosForTier(t.id), dn = list.filter(function (s) { return (st.spkAcademyDone || {})[s.id]; }).length;
              var cnt = t.id === 'custom' ? ((st.spkCustomLessons || []).filter(function (x) { return x && !x.deleted; }).length) : list.length;
              return '<option value="' + t.id + '" ' + (curTier === t.id ? 'selected' : '') + '>' + esc(t.short + ' (' + (t.id === 'custom' ? cnt : (dn + '/' + cnt)) + ')') + '</option>';
            }).join('') +
          '</select>' +
          '<div class="flex items-center gap-1.5">' +
            '<select data-v235-ac-scen="1" aria-label="Select Scenario" class="sl v235-mob-sel flex-1 min-w-0">' +
              tierScens.map(function (s) {
                var dn = Boolean((st.spkAcademyDone || {})[s.id]);
                return '<option value="' + esc(s.id) + '" ' + (s.id === scen.id ? 'selected' : '') + '>' + (dn ? '✓ ' : '') + '[' + esc(s.cefr) + '] ' + esc(s.title) + '</option>';
              }).join('') +
            '</select>' +
            (scen.tier === 'custom' ? '<button type="button" data-act="spk-ac-del-yes" data-id="' + esc(scen.id) + '" class="bg !py-2 !px-2.5 !text-rose-700 shrink-0" title="Delete custom scenario">🗑️</button>' : '') +
          '</div>';
        scenCards = '</div>';
      }

      /* 2. Active Scenario Header & 4-Step Rung Bar */
      var stepsMeta = [
        [1, '1. Building Blocks & Shadowing', (scen.blocks || []).length + ' Frames'],
        [2, '2. "Say-It-With-Me" Slot-Swap', (scen.drills || []).length + ' Prompts'],
        [3, '3. Guided 4-Turn Roleplay', esc(scen.partnerRole || 'Partner')],
        [4, '4. Solo Mastery Check', isDone ? '✓ Mastered' : '30–60s Solo']
      ];

      var stepHeader = '<div class="cd space-y-3">' +
        '<div class="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-slate-100">' +
          '<div><div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-amber-100 text-amber-950">' + esc(scen.cefr) + '</span>' +
            '<span class="tg bg-indigo-50 text-indigo-900">Register: ' + esc(scen.reg) + '</span>' +
            '<span class="tg bg-slate-100 text-slate-700">👤 ' + esc(scen.partnerRole || 'Partner') + '</span></div>' +
            '<h4 class="text-base font-extrabold text-slate-900 mt-1">' + esc(scen.title) + '</h4>' +
            '<p class="text-xs text-slate-600">' + esc(scen.goal) + '</p></div>' +
          '<button type="button" data-act="spk-ac-tog-done" data-id="' + esc(scen.id) + '" class="' + (isDone ? 'bp !bg-emerald-600' : 'bg') + ' !py-1.5 !px-3">' + (isDone ? '✓ Scenario Mastered' : 'Mark Mastered') + '</button></div>' +
        (isPhoneSpk()
          ? '<div class="grid grid-cols-4 gap-1">' +
              [[1,'1. Blocks'],[2,'2. Drills'],[3,'3. Roleplay'],[4,'4. Solo']].map(function (sm) {
                var on = (step === sm[0]);
                return '<button type="button" data-act="spk-ac-step" data-step="' + sm[0] + '" class="py-2 px-1 rounded-xl border text-center text-[11px] font-extrabold transition ' +
                  (on ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-slate-50 text-slate-800 border-slate-200') + '">' + sm[1] + '</button>';
              }).join('') +
            '</div>'
          : '<div class="grid grid-cols-2 lg:grid-cols-4 gap-2">' +
              stepsMeta.map(function (sm) {
                var on = (step === sm[0]);
                return '<button type="button" data-act="spk-ac-step" data-step="' + sm[0] + '" class="p-2.5 rounded-xl border text-left transition ' +
                  (on ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200') + '">' +
                  '<div class="text-xs font-extrabold">' + sm[1] + '</div>' +
                  '<div class="text-[10px] font-semibold ' + (on ? 'text-indigo-200' : 'text-slate-500') + '">' + sm[2] + '</div></button>';
              }).join('') +
            '</div>') +
      '</div>';

      /* 3. Render Active Step Body */
      var body = '';
      if (step === 1) {
        var allDe = (scen.blocks || []).map(function (b) { return b.dePlain; }).join('||');
        body = '<div class="cd space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><h4 class="text-sm font-extrabold text-slate-900">🧱 Step 1: Core Spoken Sentence Frames &amp; Word-Order Slots</h4>' +
            '<p class="text-xs text-slate-500">Listen to the HD Studio AI Voice and repeat each chunk out loud twice before moving to Step 2.</p></div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              (allDe ? '<button type="button" data-act="studio-tts-seq" data-txts="' + esc(allDe) + '" data-v="' + vVoice + '" class="bd !py-1.5 !px-3">🎧 Shadow All ' + (scen.blocks || []).length + ' Sentences (HD Studio)</button>' : '') +
              '<button type="button" data-act="spk-ac-step" data-step="2" class="bp !py-1.5 !px-3">Next: Step 2 Slot-Swap &rarr;</button></div></div>' +
          TELC.renderLegend() +
          '<div class="space-y-2.5">' + (scen.blocks || []).map(function (b, bi) {
            return '<div class="sc !bg-white space-y-2 p-3">' +
              '<div class="flex items-start justify-between gap-2">' +
                '<div class="text-sm font-bold leading-relaxed text-slate-900"><span class="text-xs font-mono text-indigo-600 mr-1.5">#' + (bi + 1) + '</span>' + TELC.highlightDE(b.deTagged || b.dePlain) + '</div>' +
                (TELC.ttsBtn ? TELC.ttsBtn(b.dePlain, 'Shadow', 'shrink-0 !py-1 !px-2.5', vVoice) : '') +
              '</div>' +
              SS.renderWordOrderSlots(b.slots) +
              (!showHelp ? '' :
                '<div class="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1 text-xs">' +
                  '<div class="px-2.5 py-1.5 rounded-lg bg-amber-50/75 border border-amber-200/80 text-amber-950"><span class="font-extrabold text-[10px] uppercase mr-1">Literal Word-by-Word:</span>' + esc(b.litEn) + '</div>' +
                  '<div class="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700"><span class="font-extrabold text-[10px] uppercase mr-1">🇬🇧 Natural English:</span>' + esc(b.natEn) + '</div></div>') +
            '</div>';
          }).join('') + '</div></div>';
      } else if (step === 2) {
        body = '<div class="cd space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><h4 class="text-sm font-extrabold text-slate-900">🗣️ Step 2: Guided "Say-It-With-Me" Speaking Drills</h4>' +
            '<p class="text-xs text-slate-500">Read the English goal, speak your German sentence aloud via <strong>🎙️ Speak</strong> (or type), and get instant phrasing feedback.</p></div>' +
            '<div class="flex items-center gap-1.5">' + TELC.umlautBar() +
              '<button type="button" data-act="spk-ac-step" data-step="3" class="bp !py-1.5 !px-3">Next: Step 3 Roleplay &rarr;</button></div></div>' +
          '<div class="space-y-2.5">' + (scen.drills || []).map(function (dr, di) {
            var sk = scen.id + '_' + di, ans = ((st.spkSlotAnswers || {})[sk]) || '';
            var chk = acUi.checkMap[sk], micAct = (acUi.micTarget === 'slot:' + sk);
            var revStarter = showHelp || acUi.showStarter[sk];
            return '<div class="sc !bg-white space-y-2 p-3">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div class="text-xs font-extrabold text-indigo-950">' + (di + 1) + '. 🇬🇧 ' + esc(dr.enGoal) + '</div>' +
                '<button type="button" data-act="spk-ac-starter-tog" data-sk="' + esc(sk) + '" class="bg !py-0.5 !px-2 !text-[11px]">' + (revStarter ? 'Hide Starter' : '💡 Starter Hint') + '</button></div>' +
              (revStarter && dr.starterDe ? '<div class="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1"><strong>Starter Frame:</strong> „' + esc(dr.starterDe) + '“</div>' : '') +
              '<div class="flex flex-wrap sm:flex-nowrap gap-1.5">' +
                '<button type="button" data-act="spk-ac-mic" data-target="slot:' + esc(sk) + '" class="' + (micAct ? (acUi.micReady ? 'bp !bg-emerald-600' : 'ba animate-pulse') : 'bd') + ' !py-1.5 !px-2.5 shrink-0">' + (micAct ? (acUi.micReady ? '🟢 Speak Now' : '🟡 Warming…') : '🎙️ Speak') + '</button>' +
                '<input type="text" data-spk-slot-in="' + esc(sk) + '" value="' + esc(ans) + '" placeholder="Speak or type your complete German sentence..." class="in flex-1' + (chk ? (chk.ok ? ' ok' : ' er') : '') + '" />' +
                '<button type="button" data-act="spk-ac-check-slot" data-idx="' + di + '" class="bp !py-1.5 !px-3 shrink-0">' + (TELC.isBusy('spk-acad-check') ? '⏳…' : '✨ Check') + '</button></div>' +
              (!chk ? '' :
                '<div class="p-2.5 rounded-xl border text-xs space-y-1 ' + (chk.ok ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950' : 'bg-amber-50/80 border-amber-300 text-slate-900') + '">' +
                  '<div class="font-bold">' + (chk.ok ? '✓ ' : '💡 ') + esc(chk.tip) + '</div>' +
                  '<div class="flex items-center justify-between gap-2 pt-0.5"><div><strong>Model German:</strong> ' + TELC.highlightDE(chk.modelTagged || chk.modelDe) +
                    (showHelp && chk.litEn ? '<div class="text-[11px] text-slate-600">Literal EN: ' + esc(chk.litEn) + '</div>' : '') + '</div>' +
                    (TELC.ttsBtn ? TELC.ttsBtn(chk.modelDe, 'Shadow HD', 'shrink-0', vVoice) : '') + '</div></div>') +
            '</div>';
          }).join('') + '</div></div>';
      } else if (step === 3) {
        var rp = ensureRoleplaySession(scen, false);
        var micRp = (acUi.micTarget === 'rp');
        var userCnt = rp.turns.filter(function (t) { return t.role === 'user'; }).length;
        body = '<div class="cd space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">' +
            '<div><h4 class="text-sm font-extrabold text-slate-900">🎭 Step 3: 4-Turn Guided Scenario Roleplay (' + Math.min(4, userCnt) + '/4 Turns)</h4>' +
            '<p class="text-xs text-slate-500">Partner Role: <strong>' + esc(scen.partnerRole) + '</strong> &bull; Every reply includes HD Studio Voice &amp; complete beginner-ready options.</p></div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<button type="button" data-act="spk-ac-rp-reset" class="bg !py-1 !px-2.5 !text-xs">🔄 Restart Dialogue</button>' +
              '<button type="button" data-act="spk-ac-step" data-step="4" class="bp !py-1 !px-3 !text-xs">Next: Step 4 Solo &rarr;</button></div></div>' +
          '<div class="sc !bg-slate-50 space-y-2 max-h-80 overflow-y-auto p-3">' +
            rp.turns.map(function (t) {
              var isU = (t.role === 'user');
              return '<div class="flex flex-col ' + (isU ? 'items-end' : 'items-start') + '">' +
                '<div class="max-w-[92%] rounded-2xl px-3 py-2 text-xs space-y-1 ' + (isU ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-900 shadow-sm') + '">' +
                  '<div class="flex items-center justify-between gap-2 text-[10px] font-extrabold ' + (isU ? 'text-indigo-200' : 'text-indigo-900') + '">' +
                    '<span>' + (isU ? '🗣️ Du' : ('👤 ' + esc(scen.partnerRole))) + '</span>' +
                    (!isU && TELC.ttsBtn ? TELC.ttsBtn(t.de, 'Listen HD', '!py-0 !px-1.5 !text-[10px]', vVoice) : '') + '</div>' +
                  '<div class="font-semibold leading-relaxed">' + esc(t.de) + '</div>' +
                  (!isU && showHelp && t.en ? '<div class="text-[11px] text-slate-500 border-t border-slate-100 pt-1">🇬🇧 ' + esc(t.en) + '</div>' : '') +
                  (!isU && t.recast ? '<div class="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950 font-semibold">💡 ' + esc(t.recast) + '</div>' : '') +
                '</div></div>';
            }).join('') +
            (TELC.isBusy('spk-acad-turn') ? '<div class="text-xs font-bold text-indigo-700 animate-pulse">👤 ' + esc(scen.partnerRole) + ' antwortet…</div>' : '') +
          '</div>' +
          (!showHelp || !(rp.hints && rp.hints.length) ? '' :
            '<div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 space-y-1.5 text-xs">' +
              '<div class="font-extrabold text-amber-950">💡 Complete Suggested German Responses (Shadow first, edit, or speak/send):</div>' +
              rp.hints.map(function (h, hi) {
                return '<div class="bg-white border border-amber-200 rounded-xl p-2 space-y-1">' +
                  '<div class="font-bold text-slate-900">Option ' + (hi + 1) + ': „' + esc(h.de) + '“</div>' +
                  (h.en ? '<div class="text-[11px] text-slate-600">🇬🇧 ' + esc(h.en) + '</div>' : '') +
                  '<div class="flex justify-end gap-1.5">' +
                    (TELC.ttsBtn ? TELC.ttsBtn(h.de, 'Hear', '!py-0.5 !px-2 !text-[10px]', vVoice) : '') +
                    '<button type="button" data-act="spk-ac-rp-insert" data-de="' + esc(h.de) + '" class="bg !py-0.5 !px-2 !text-[10px]">➕ Edit</button>' +
                    '<button type="button" data-act="spk-ac-rp-send" data-de="' + esc(h.de) + '" class="bp !py-0.5 !px-2.5 !text-[10px]">🗣️ Speak / Send</button></div></div>';
              }).join('') + '</div>') +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<button type="button" data-act="spk-ac-mic" data-target="rp" class="' + (micRp ? (acUi.micReady ? 'bp !bg-emerald-600' : 'ba animate-pulse') : 'bd') + ' !py-1.5 !px-3">' + (micRp ? (acUi.micReady ? '🟢 Speak Now (Tap to Stop)' : '🟡 Mic Warming…') : '🎙️ Speak German') + '</button>' +
            TELC.umlautBar() + '</div>' +
          '<div class="flex gap-1.5"><textarea id="spk-rp-in" rows="2" placeholder="Speak via 🎙️ Mic or type your German turn (Enter to send)..." class="ta flex-1">' + esc(acUi.rpDraft) + '</textarea>' +
            '<button type="button" data-act="spk-ac-rp-send" class="bp !px-4 shrink-0">📤 Send</button></div></div>';
      } else {
        var micSolo = (acUi.micTarget === 'solo'), evObj = acUi.soloEvalMap[scen.id];
        var must = Array.isArray(scen.mustUse) ? scen.mustUse : [];
        var curSoloLow = String(acUi.soloDraft || '').toLowerCase();
        body = '<div class="cd space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><span class="tg bg-amber-200 text-amber-950">🏆 STEP 4: SOLO SPOKEN MASTERY CHALLENGE (NO HINTS)</span>' +
            '<h4 class="text-sm font-extrabold text-slate-900 mt-1">' + esc(scen.soloPrompt) + '</h4></div>' +
            '<button type="button" data-act="start-timer" data-dur="1" data-lbl="60s Solo Speaking Challenge" class="bd !py-1 !px-2.5 !text-xs">⏱️ 60s Clock</button></div>' +
          (must.length ? '<div class="flex flex-wrap items-center gap-1.5 text-xs"><span class="font-bold text-slate-600">Target Key Terms to Include:</span>' +
            must.map(function (kw) {
              var hit = curSoloLow.indexOf(kw.toLowerCase()) !== -1;
              return '<span class="tg ' + (hit ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200') + '">' + (hit ? '✓ ' : '○ ') + esc(kw) + '</span>';
            }).join('') + '</div>' : '') +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<button type="button" data-act="spk-ac-mic" data-target="solo" class="' + (micSolo ? (acUi.micReady ? 'bp !bg-emerald-600' : 'ba animate-pulse') : 'bd') + ' !py-1.5 !px-3">' + (micSolo ? (acUi.micReady ? '🟢 Recording Solo Speech… (Tap to Stop)' : '🟡 Mic Warming…') : '🎙️ Speak 30–60s Solo Summary') + '</button>' +
            TELC.umlautBar() + '</div>' +
          '<textarea id="spk-solo-in" rows="4" placeholder="Speak freely out loud without looking at Step 1 notes (or type your 3–4 German sentences here)..." class="ta">' + esc(acUi.soloDraft) + '</textarea>' +
          '<div class="flex justify-between items-center">' +
            '<button type="button" data-act="spk-ac-solo-clr" class="bg !py-1 !px-2.5 !text-xs">Clear</button>' +
            '<button type="button" data-act="spk-ac-solo-eval" class="bp">' + (TELC.isBusy('spk-acad-solo') ? '⏳ Evaluating Fluency & Fachsprache…' : '🏆 Evaluate Solo &amp; Sync Corrections Vault') + '</button></div>' +
          (!evObj ? '' :
            '<div class="p-3 rounded-2xl border-2 ' + (evObj.score >= 70 ? 'border-emerald-400 bg-emerald-50/40' : 'border-amber-400 bg-amber-50/40') + ' space-y-2.5 text-xs">' +
              '<div class="flex flex-wrap items-center justify-between gap-2"><span class="tg ' + (evObj.score >= 70 ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950') + ' !text-xs">Fluency &amp; Fachsprache Score: ' + evObj.score + '%</span>' +
              (evObj.score >= 65 ? '<span class="font-extrabold text-emerald-800">✓ Scenario Mastered!</span>' : '') + '</div>' +
              '<p class="text-slate-800 font-medium">👩‍🏫 ' + esc(evObj.summary) + '</p>' +
              (evObj.upgradeTagged ? '<div class="p-2.5 rounded-xl bg-white border border-emerald-200 space-y-1"><div class="flex items-center justify-between gap-2"><span class="text-[10px] font-extrabold uppercase text-emerald-800">✨ Native Model Answer (Shadow Aloud)</span>' + (TELC.ttsBtn ? TELC.ttsBtn(evObj.upgradeTagged, 'Shadow Model HD', '', vVoice) : '') + '</div><div class="font-semibold leading-relaxed">' + TELC.highlightDE(evObj.upgradeTagged) + '</div>' + (showHelp && evObj.upgradeEn ? '<div class="text-[11px] text-slate-500">🇬🇧 ' + esc(evObj.upgradeEn) + '</div>' : '') + '</div>' : '') +
            '</div>') +
        '</div>';
      }

      /* __V233_MP5_ORBIT_AND_SYNC__ */
      var orbitAcBar = (TELC.LexiconBus && TELC.LexiconBus.renderOrbitStrip) ? TELC.LexiconBus.renderOrbitStrip((acUi.rpDraft || '') + ' ' + (acUi.soloDraft || ''), '🔄 Active Words in Orbit (Try weaving 1–2 into your spoken turns!)', step === 3 ? '#spk-rp-in' : (step === 4 ? '#spk-solo-in' : '')) : '';
      return '<div class="space-y-3">' + tierBar + scenCards + stepHeader + orbitAcBar + body +
        (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('oral', '🪜 Speaking Academy') : '') + '</div>';
    };

    TELC.registerActions({
      'spk-ac-tier': function (el) {
        stopAcadMic(false);
        var tid = el.getAttribute('data-tier') || 't1';
        TELC.state.spkActiveTier = tid;
        var list = getScenariosForTier(tid);
        if (list[0]) TELC.state.spkActiveScenId = list[0].id;
        TELC.state.spkStepIdx = 1;
        TELC.saveState(); TELC.renderStudyStage();
      },
      'spk-ac-scen': function (el) {
        stopAcadMic(false);
        TELC.state.spkActiveScenId = el.getAttribute('data-id');
        TELC.state.spkStepIdx = 1;
        TELC.saveState(); TELC.renderStudyStage();
      },
      'spk-ac-step': function (el) {
        stopAcadMic(false);
        var nx = Math.max(1, Math.min(4, Number(el.getAttribute('data-step')) || 1));
        TELC.state.spkStepIdx = nx;
        var scen = getActiveScenario();
        if (nx === 3 && scen) {
          var rp = ensureRoleplaySession(scen, false);
          if (rp.turns.length === 1) speakHD(rp.turns[0].de, scen);
        }
        TELC.saveState(); TELC.renderStudyStage();
      },
      'spk-ac-tog-done': function (el) {
        var id = el.getAttribute('data-id');
        TELC.state.spkAcademyDone = TELC.state.spkAcademyDone || {};
        TELC.state.spkAcademyDone[id] = !TELC.state.spkAcademyDone[id];
        TELC.saveState(true); TELC.renderStudyStage();
      },
      'spk-ac-voice-preview': function () {
        var sc = getActiveScenario();
        var sample = (sc && sc.roleplayOpen && sc.roleplayOpen.de) || (sc && sc.blocks && sc.blocks[0] && sc.blocks[0].dePlain) || 'Guten Tag! Lass uns diese Szene gemeinsam natürlich auf Deutsch üben.';
        speakHD(sample, sc);
      },
      'spk-ac-rate-tog': function () {
        if (TELC.StudioTTS && TELC.StudioTTS.toggleRate) TELC.StudioTTS.toggleRate();
        TELC.renderStudyStage();
      },
      'spk-ac-gen-tog': function () { acUi.genOpen = !acUi.genOpen; TELC.renderStudyStage(); },
      'spk-ac-gen-run': function () { generateCustomScenarioAI(); },
      'spk-ac-del-ask': function (el) { acUi.delAskId = el.getAttribute('data-id') || ''; TELC.renderStudyStage(); },
      'spk-ac-del-no': function () { acUi.delAskId = ''; TELC.renderStudyStage(); },
      'spk-ac-del-yes': function (el) {
        var id = el.getAttribute('data-id');
        (TELC.state.spkCustomLessons || []).forEach(function (x) { if (x && x.id === id) { x.deleted = true; x.updatedAt = Date.now(); } });
        acUi.delAskId = '';
        TELC.saveState(true); TELC.renderStudyStage();
      },
      'spk-ac-starter-tog': function (el) { var k = el.getAttribute('data-sk'); acUi.showStarter[k] = !acUi.showStarter[k]; TELC.renderStudyStage(); },
      'spk-ac-mic': function (el) { toggleAcadMic(el.getAttribute('data-target') || ''); },
      'spk-ac-check-slot': function (el) { checkSlotDrill(getActiveScenario(), Number(el.getAttribute('data-idx')) || 0); },
      'spk-ac-rp-reset': function () {
        var scen = getActiveScenario();
        var rp = ensureRoleplaySession(scen, true);
        TELC.saveState(); TELC.renderStudyStage();
        if (rp.turns[0]) speakHD(rp.turns[0].de, scen);
      },
      'spk-ac-rp-insert': function (el) {
        acUi.rpDraft = el.getAttribute('data-de') || '';
        var inp = document.getElementById('spk-rp-in');
        if (inp) { inp.value = acUi.rpDraft; inp.focus(); } else TELC.renderStudyStage();
      },
      'spk-ac-rp-send': function (el) {
        var de = el && el.getAttribute('data-de');
        sendRoleplayTurn(de != null ? de : null);
      },
      'spk-ac-solo-clr': function () { acUi.soloDraft = ''; TELC.renderStudyStage(); },
      'spk-ac-solo-eval': function () { evaluateSoloChallenge(); }
    });

    document.addEventListener('input', function (ev) {
      var t = ev.target; if (!t) return;
      if (t.hasAttribute('data-spk-slot-in')) {
        var sk = t.getAttribute('data-spk-slot-in');
        TELC.state.spkSlotAnswers = TELC.state.spkSlotAnswers || {};
        TELC.state.spkSlotAnswers[sk] = t.value;
        TELC.saveState();
      } else if (t.id === 'spk-rp-in') { acUi.rpDraft = t.value; }
      else if (t.id === 'spk-solo-in') { acUi.soloDraft = t.value; }
      else if (t.id === 'spk-gen-topic') { acUi.genTopic = t.value; }
    });

    document.addEventListener('keydown', function (ev) {
      var t = ev.target; if (!t) return;
      if (ev.key === 'Enter' && !ev.shiftKey && t.id === 'spk-rp-in') {
        ev.preventDefault(); sendRoleplayTurn(t.value);
      } else if (ev.key === 'Enter' && t.id === 'spk-gen-topic') {
        ev.preventDefault(); generateCustomScenarioAI();
      } else if (ev.key === 'Enter' && t.hasAttribute('data-spk-slot-in')) {
        ev.preventDefault();
        var sk = t.getAttribute('data-spk-slot-in') || '', parts = sk.split('_'), idx = Number(parts[parts.length - 1]) || 0;
        checkSlotDrill(getActiveScenario(), idx);
      }
    });
  })();
/* __V232_MP4_CAPTURE_LAB__ */
  TELC.registerDefaults({ spkCapClozeAnswers: {} });

  (function initSpeechCaptureLab() {
    var PARTICIPANTS = [
      { id:'wife',   lbl:'💍 Wife',                       spk:'Wife' },
      { id:'son12',  lbl:'👦 12yo Son',                   spk:'12yo Son' },
      { id:'son8',   lbl:'👦 8yo Son',                    spk:'8yo Son' },
      { id:'guest',  lbl:'🏡 Family / Guest',             spk:'Guest' },
      { id:'work',   lbl:'💼 Work Colleague',             spk:'Colleague' },
      { id:'solo',   lbl:'🧠 Solo Voice Journal / Eng.',  spk:'Me (Solo)' }
    ];

    var LANG_MODES = [
      ['en2de', '🇬🇧 → 🇩🇪 English to German', 'Speak freely in English; AI transcribes, diarizes & teaches natural German'],
      ['mix',   '🇬🇧/🇩🇪 Mixed EN & DE',        'Speak German + drop English when stuck; AI translates EN & repairs your DE'],
      ['de2up', '🇩🇪 → ✨ All German Coach',   'Speak in German; AI diarizes, fixes slips & upgrades to B1/B2/Fachsprache']
    ];

    var THEME_TAGS = ['ALL', 'Planning Together', 'Daily Routines', 'Family & Kids', 'Food & Holidays', 'Health', 'Engineering & Electrical'];

    var capUi = {
      consents: {}, babyNearby: false, langMode: 'en2de',
      deckOpen: false, deckCat: 'All',
      customTitle: '', customCue: '', selectedTopicId: 'ct_fam1',
      manualOpen: false, manualTranscript: '',
      recState: 'idle', /* 'idle' | 'recording' | 'paused' | 'processing' */
      elapsedSec: 0, warned10m: false,
      rec: null, stream: null, chunks: [], mimeClean: 'audio/webm',
      timerId: null, wakeLock: null,
      editSpkSessionId: '', editSpkKey: '', editSpkVal: '',
      delAskId: ''
    };

    function fmtMMSS(sec) {
      if (TELC.kit && TELC.kit.time) return TELC.kit.time.fmtMMSS(sec);
      var s = Math.max(0, Math.floor(Number(sec) || 0));
      return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }

    function hasValidConsent() {
      return Object.keys(capUi.consents).some(function (k) { return Boolean(capUi.consents[k]); });
    }

    function activeParticipantNames() {
      var list = ['Me'];
      PARTICIPANTS.forEach(function (p) {
        if (capUi.consents[p.id] && p.id !== 'solo') list.push(p.spk);
      });
      if (capUi.babyNearby) list.push('(5m Baby nearby)');
      return list;
    }

    /* Screen Wake Lock (Android Chrome anti-sleep during 5-12m table talks) */
    function acquireWakeLock() {
      if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') return;
      try {
        navigator.wakeLock.request('screen').then(function (wl) {
          capUi.wakeLock = wl;
          wl.addEventListener('release', function () {
            if (capUi.wakeLock === wl) capUi.wakeLock = null;
          });
        }).catch(function () {});
      } catch (e) {}
    }

    function releaseWakeLock() {
      if (capUi.wakeLock) {
        try { capUi.wakeLock.release(); } catch (e) {}
        capUi.wakeLock = null;
      }
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && capUi.recState === 'recording' && !capUi.wakeLock) {
        acquireWakeLock();
      }
    });

    /* Privacy-First Raw Audio Cleanup: zeroes chunks & stops hardware mic tracks immediately */
    function wipeRawAudioAndStopHardware() {
      if (capUi.timerId) { clearInterval(capUi.timerId); capUi.timerId = null; }
      if (capUi.rec) {
        try { capUi.rec.ondataavailable = null; capUi.rec.onstop = null; if (capUi.rec.state !== 'inactive') capUi.rec.stop(); } catch (e) {}
        capUi.rec = null;
      }
      if (capUi.stream) {
        try { capUi.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        capUi.stream = null;
      }
      capUi.chunks = [];
      releaseWakeLock();
    }

    SS.onLeaveCapture = function () {
      if (capUi.recState === 'recording' || capUi.recState === 'paused') {
        wipeRawAudioAndStopHardware();
        capUi.recState = 'idle'; capUi.elapsedSec = 0;
      }
    };

    function arrayBufferToBase64(ab) {
      var bytes = new Uint8Array(ab), len = bytes.length, chunk = 8192, bin = '';
      for (var i = 0; i < len; i += chunk) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(len, i + chunk)));
      }
      return btoa(bin);
    }

    function pickSupportedAudioMime() {
      if (!window.MediaRecorder || typeof window.MediaRecorder.isTypeSupported !== 'function') {
        return { recMime: '', cleanMime: 'audio/webm' };
      }
      var candidates = [
        ['audio/webm;codecs=opus', 'audio/webm'],
        ['audio/webm', 'audio/webm'],
        ['audio/mp4', 'audio/mp4'],
        ['audio/ogg;codecs=opus', 'audio/ogg']
      ];
      for (var i = 0; i < candidates.length; i++) {
        if (window.MediaRecorder.isTypeSupported(candidates[i][0])) {
          return { recMime: candidates[i][0], cleanMime: candidates[i][1] };
        }
      }
      return { recMime: '', cleanMime: 'audio/webm' };
    }

    function startRecordingSession() {
      if (!hasValidConsent()) {
        TELC.showToast('Consent Required First', 'Tick at least one participant checkbox (or Solo Voice Journal) to unlock the microphone.', false);
        return;
      }
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        TELC.openAiModal();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
        TELC.showToast('Recorder Unavailable', 'Browser MediaRecorder requires HTTPS or localhost in Chrome/Edge/Safari.', false);
        return;
      }
      if (TELC.StudioTTS) TELC.StudioTTS.stop();
      wipeRawAudioAndStopHardware();

      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var mInfo = pickSupportedAudioMime();
        var opts = { audioBitsPerSecond: 28000 };
        if (mInfo.recMime) opts.mimeType = mInfo.recMime;
        var mr;
        try { mr = new window.MediaRecorder(stream, opts); }
        catch (e1) { mr = new window.MediaRecorder(stream); }

        capUi.stream = stream;
        capUi.rec = mr;
        capUi.chunks = [];
        capUi.mimeClean = mInfo.cleanMime || String(mr.mimeType || 'audio/webm').split(';')[0] || 'audio/webm';
        capUi.recState = 'recording';
        capUi.elapsedSec = 0;
        capUi.warned10m = false;
        acquireWakeLock();

        mr.ondataavailable = function (ev) {
          if (ev.data && ev.data.size > 0) capUi.chunks.push(ev.data);
        };

        /* 250ms timeslice + hardware ready tick after 180ms AGC settle so word 1 is 100% captured! */
        setTimeout(function () {
          if (capUi.rec !== mr || capUi.recState !== 'recording') return;
          try { mr.start(250); } catch (e) {}
          if (TELC.Audio && TELC.Audio.playMicReadyTick) TELC.Audio.playMicReadyTick();
        }, 180);
        capUi.timerId = setInterval(function () {
          if (capUi.recState !== 'recording') return;
          capUi.elapsedSec++;
          var tEl = document.getElementById('spk-rec-timer');
          if (tEl) tEl.textContent = fmtMMSS(capUi.elapsedSec);
          if (capUi.elapsedSec === 630 && !capUi.warned10m) {
            capUi.warned10m = true;
            TELC.showToast('⏱️ 10:30 Recorded', 'Auto-wrapping at 12:00 so mobile multimodal upload stays fast & reliable.', false);
          }
          if (capUi.elapsedSec >= 720) {
            finishAndProcessRecording();
          }
        }, 1000);

        TELC.renderStudyStage();
      }).catch(function () {
        wipeRawAudioAndStopHardware();
        capUi.recState = 'idle';
        TELC.showToast('Microphone Permission Needed', 'Allow microphone access in your browser bar to record.', false);
        TELC.renderStudyStage();
      });
    }

    function togglePauseRecording() {
      if (!capUi.rec) return;
      try {
        if (capUi.recState === 'recording' && capUi.rec.state === 'recording') {
          capUi.rec.pause();
          capUi.recState = 'paused';
          releaseWakeLock();
        } else if (capUi.recState === 'paused' && capUi.rec.state === 'paused') {
          capUi.rec.resume();
          capUi.recState = 'recording';
          acquireWakeLock();
        }
      } catch (e) {}
      TELC.renderStudyStage();
    }

    function discardRecording() {
      wipeRawAudioAndStopHardware();
      capUi.recState = 'idle';
      capUi.elapsedSec = 0;
      TELC.showToast('🗑️ Recording Discarded', 'Raw audio cleared immediately from browser memory.', false);
      TELC.renderStudyStage();
    }

    function getActiveTopicMeta() {
      var list = SS.CAPTURE_TOPICS || [];
      var hit = list.filter(function (t) { return t.id === capUi.selectedTopicId; })[0];
      var cTitle = String(capUi.customTitle || '').trim();
      var cCue = String(capUi.customCue || '').trim();
      if (cTitle) return { title: cTitle, cue: cCue || 'Custom discussion / engineering monologue', tag: /vde|sps|fmea|8d|engineer|circuit|plc|standup|spec|supplier/i.test(cTitle + ' ' + cCue) ? 'Engineering & Electrical' : 'Planning Together' };
      if (hit) return { title: hit.title, cue: hit.prompt, tag: hit.tag };
      return { title: 'Everyday Family & Engineering Session', cue: 'General conversation', tag: 'Daily Routines' };
    }

    function processWithGeminiMultimodal(mediaPart, textFallback, durSec) {
      var tMeta = getActiveTopicMeta();
      var partsList = activeParticipantNames();
      var isSolo = Boolean(capUi.consents.solo && partsList.length <= 2);
      var modeDesc = capUi.langMode === 'de2up'
        ? 'MODE: ALL GERMAN -> UPGRADE & COACH. Transcribe the German speech accurately, preserve speaker turns, gently repair any grammar/word-order slips in "repairTip" and "corrections", and show polished natural everyday German in "deDu".'
        : capUi.langMode === 'mix'
          ? 'MODE: MIXED ENGLISH & GERMAN. Speakers mix English and German. Transcribe what was actually said in "orig", translate all English parts into natural spoken German in "deDu", AND gently repair/upgrade any German lines spoken by the learner in "repairTip" and "corrections".'
          : 'MODE: ENGLISH -> NATURAL GERMAN. Speakers talked in English. Transcribe & diarize in "orig", and translate every turn into natural, idiomatic everyday spoken German ("du"/"ihr") in "deDu".';

      var defaultSpkObj = {};
      partsList.filter(function (p) { return p.indexOf('(') !== 0; }).forEach(function (nm, idx) {
        defaultSpkObj['S' + (idx + 1)] = isSolo && idx === 0 ? 'Me' : nm;
      });

      var sys = 'You are an expert German DaF, telc Deutsch A2-B1/B2 examiner, and Multidisciplinary Engineering / DIN VDE Installation Electrician *Fachsprache* coach.\n' +
        'LEARNER PROFILE: 42yo engineer (Mechanical, Electrical/Automation, Software/Systems, Quality, Aero/Auto) & qualified installation electrician, married father of 3 boys (12y, 8y, 5m) in Burglesum, Bremen.\n' +
        'CONSENTED PARTICIPANTS PRESENT: ' + partsList.join(', ') + '.\n' +
        'TOPIC CONTEXT: ' + tMeta.title + ' — ' + tMeta.cue + '\n' +
        modeDesc + '\n' +
        'Return ONLY valid JSON matching this exact structure:\n' +
        '{"title":"Concise descriptive session title","themeTag":"Planning Together|Daily Routines|Family & Kids|Food & Holidays|Health|Engineering & Electrical","speakerMap":' + JSON.stringify(defaultSpkObj) + ',"turns":[{"spk":"S1","orig":"transcribed original line","deDu":"natural spoken everyday German (du/ihr)","en":"clear English meaning","repairTip":"optional 1-line fix if learner spoke German with a slip, else empty string"}],"formalSie":[{"context":"telc Exam / Workplace Sie","deSie":"Polite Sie or Engineering/VDE Fachsprache version of key line","en":"English meaning"}],"highlights":[{"cat":"Connector|Separable Verb|Perfekt|Fachsprache","orig":"original English or raw German phrase","deTagged":"5-color B1/B2 German upgrade using {m:..}{f:..}{n:..}{p:..}{y:..}","rule":"1-line grammar or Fachbegriff rule"}],"teil3Plan":[{"move":"Vorschlag|Zustimmung|Gegenvorschlag|Einigung","de":"High-scoring telc Teil 3 / Meeting Redemittel sentence fitting this talk","en":"English cue"}],"cloze":[{"q":"German sentence from this session with ___ (targeting weil/dass/wenn verb-end, Perfekt, or Fachbegriff)","cue":"base word + grammar hint","accepted":["exact missing word(s)"],"tagged":"full 5-color solved sentence","why":"1-line rule"}],"corrections":[{"category":"Word Order|Cases|Conjugation|Prepositions|Vocabulary","original":"spoken German slip","correctedTagged":"5-color fix","correctedPlain":"plain fix","quizPrompt":"German cloze with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}],"newVocab":[{"g":"m|f|n|p|x","sg":"German noun singular (no article) or chunk","pl":"plural (or chunk forms)","en":"English meaning","cefr":"A2|B1|B2|C1","dom":"fam|vde|eng|chunk","s1":"5-color example sentence from this talk"}],"teacherDigest":"2-sentence summary of topics, vocabulary, and grammar structures covered for AI Teacher Mode"} (6-14 diarized turns, 3-4 formalSie, 5-7 highlights, 3-4 teil3Plan, and 5 cloze items).';

      var promptTxt = mediaPart
        ? 'Transcribe, diarize (' + (isSolo ? 'S1 = Me' : 'S1, S2, ...') + '), and generate the complete German speaking & telc study package from this recorded audio session.'
        : ('Diarize and generate the complete German speaking & telc study package from this conversation/monologue text:\n' + textFallback);

      capUi.recState = 'processing';
      TELC.renderStudyStage();

      TELC.callAI({
        taskId: 'spk-cap-diarize',
        expectJson: true,
        temp: 0.32,
        maxTokens: 4200,
        mediaParts: mediaPart ? [mediaPart] : null,
        system: sys,
        prompt: promptTxt
      }, function (js, err) {
        /* Privacy Guarantee (Q4: A): Null out mediaPart reference immediately! */
        mediaPart = null;
        capUi.recState = 'idle';
        capUi.elapsedSec = 0;

        if (!js || typeof js !== 'object' || !Array.isArray(js.turns) || !js.turns.length) {
          TELC.showToast('Speech Processing Notice', err || 'Could not parse audio session — try a shorter 2–6 min clip or check connection.', false);
          TELC.renderStudyStage();
          return;
        }

        var now = Date.now(), sid = 'cap_' + now + '_' + Math.floor(Math.random() * 99);
        var dObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: '2026-12-28', shortDate: 'Today' };
        var validTag = THEME_TAGS.indexOf(js.themeTag) > 0 ? js.themeTag : tMeta.tag;
        var clozeItems = (Array.isArray(js.cloze) ? js.cloze : []).slice(0, 5).map(function (c, ci) {
          var cid = sid + '_c' + ci;
          var acc = Array.isArray(c.accepted) ? c.accepted.map(String) : [String(c.accepted || '')];
          return {
            id: cid, cat: 'Word Order', meta: 'Session Cloze #' + (ci + 1),
            cue: String(c.cue || 'weil/Perfekt'), q: String(c.q || ''),
            accepted: acc, tagged: String(c.tagged || acc[0] || ''), why: String(c.why || '')
          };
        }).filter(function (x) { return x.q; });

        var capCorrs = [];
        if (Array.isArray(js.corrections) && js.corrections.length && capUi.langMode !== 'en2de') {
          capCorrs = TELC.logCorrections('Speech Capture: ' + (js.title || tMeta.title), js.corrections);
        }

        var sessionRec = {
          id: sid, ts: now, updatedAt: now, dayId: dObj.id, dateLbl: dObj.shortDate || dObj.id,
          durSec: durSec || 0, langMode: capUi.langMode,
          title: String(js.title || tMeta.title).slice(0, 110),
          themeTag: validTag,
          speakerMap: (js.speakerMap && typeof js.speakerMap === 'object') ? js.speakerMap : defaultSpkObj,
          turns: js.turns.slice(0, 18).map(function (t) {
            return { spk: String(t.spk || 'S1'), orig: String(t.orig || ''), deDu: String(t.deDu || ''), en: String(t.en || ''), repairTip: String(t.repairTip || '') };
          }),
          formalSie: (Array.isArray(js.formalSie) ? js.formalSie : []).slice(0, 5).map(function (f) {
            return { context: String(f.context || 'Sie-Form'), deSie: String(f.deSie || ''), en: String(f.en || '') };
          }),
          highlights: (Array.isArray(js.highlights) ? js.highlights : []).slice(0, 8).map(function (h) {
            return { cat: String(h.cat || 'B1 Upgrade'), orig: String(h.orig || ''), deTagged: String(h.deTagged || ''), rule: String(h.rule || '') };
          }),
          teil3Plan: (Array.isArray(js.teil3Plan) ? js.teil3Plan : []).slice(0, 4).map(function (p) {
            return { move: String(p.move || 'Redemittel'), de: String(p.de || ''), en: String(p.en || '') };
          }),
          cloze: clozeItems,
          teacherDigest: String(js.teacherDigest || '').slice(0, 260),
          deleted: false
        };

        var st = TELC.state;
        st.everydaySpeakSessions = st.everydaySpeakSessions || [];
        st.everydaySpeakSessions.unshift(sessionRec);
        var actCnt = 0;
        st.everydaySpeakSessions.forEach(function (s) { if (s && !s.deleted && ++actCnt > 30) s.deleted = true; });
        var harvestedN = (TELC.LexiconBus && Array.isArray(js.newVocab) && js.newVocab.length) ? TELC.LexiconBus.harvestWords(js.newVocab, '🎙️ Captured: ' + sessionRec.title) : 0;
        sessionRec.ankiHarvested = harvestedN;
        st.spkActiveCapId = sid;
        capUi.manualOpen = false; capUi.manualTranscript = '';
        TELC.saveState(true);

        TELC.showToast('✨ Session Added to Everyday Speak!',
          'Raw audio auto-deleted • ' + sessionRec.turns.length + ' turns & ' + clozeItems.length + ' drills ready' + (capCorrs.length ? (' • ' + capCorrs.length + ' fixes in Vault.') : '.'), false);
        TELC.renderStudyStage();
      });
    }

    function finishAndProcessRecording() {
      if (!capUi.rec || (capUi.recState !== 'recording' && capUi.recState !== 'paused')) return;
      var dur = capUi.elapsedSec, cleanMime = capUi.mimeClean || 'audio/webm';
      var mr = capUi.rec;
      if (capUi.timerId) { clearInterval(capUi.timerId); capUi.timerId = null; }
      capUi.recState = 'processing';

      mr.onstop = function () {
        var blob = new Blob(capUi.chunks, { type: cleanMime });
        /* Immediately stop mic tracks & clear raw chunk array */
        wipeRawAudioAndStopHardware();
        if (!blob || blob.size < 800) {
          capUi.recState = 'idle';
          TELC.showToast('Audio Too Short', 'Record at least a few seconds of speech before processing.', false);
          TELC.renderStudyStage();
          return;
        }
        var rd = new FileReader();
        rd.onload = function (ev) {
          var b64 = arrayBufferToBase64(ev.target.result);
          blob = null;
          processWithGeminiMultimodal({ inlineData: { mimeType: cleanMime, data: b64 } }, '', dur);
        };
        rd.onerror = function () {
          capUi.recState = 'idle';
          TELC.showToast('Audio Read Error', 'Could not encode audio buffer.', false);
          TELC.renderStudyStage();
        };
        rd.readAsArrayBuffer(blob);
      };

      try {
        if (mr.state === 'recording') { try { mr.requestData(); } catch (e0) {} }
        setTimeout(function () {
          try { if (mr.state !== 'inactive') mr.stop(); } catch (e1) { wipeRawAudioAndStopHardware(); capUi.recState = 'idle'; TELC.renderStudyStage(); }
        }, 140);
      } catch (e) { wipeRawAudioAndStopHardware(); capUi.recState = 'idle'; TELC.renderStudyStage(); }
    }

    /* Convert Any Captured Session into a 4-Step Lesson in Speaking Academy (`Q6: A`) */
    function convertSessionToAcademyLesson(sess) {
      if (!sess || typeof SS.mountCustomLesson !== 'function') return;
      var isEng = (sess.themeTag === 'Engineering & Electrical');
      var blocks = [];
      (sess.highlights || []).slice(0, 3).forEach(function (h) {
        var plain = TELC.stripColorTags(h.deTagged || '');
        if (plain) blocks.push({ deTagged: h.deTagged, dePlain: plain, litEn: h.rule || h.orig, natEn: h.orig || h.rule, slots: [] });
      });
      (sess.turns || []).slice(0, 3).forEach(function (t) {
        if (blocks.length < 5 && t.deDu) {
          blocks.push({ deTagged: t.deDu, dePlain: t.deDu, litEn: t.en || t.orig, natEn: t.orig || t.en, slots: [] });
        }
      });
      var drills = (sess.turns || []).filter(function (t) { return t.deDu && (t.en || t.orig); }).slice(0, 3).map(function (t) {
        var words = t.deDu.split(/\s+/);
        return {
          enGoal: 'Say in German: "' + (t.en || t.orig) + '"',
          starterDe: words.slice(0, Math.min(4, words.length)).join(' ') + '…',
          targetDe: t.deDu,
          litEn: t.en || t.orig,
          keywords: words.filter(function (w) { return w.length >= 4; }).slice(0, 3).map(function (w) { return w.replace(/[.,!?]/g, ''); })
        };
      });
      var openLine = (sess.teil3Plan && sess.teil3Plan[0] && sess.teil3Plan[0].de) || (sess.turns[0] && sess.turns[0].deDu) || 'Lass uns unser Gespräch direkt auf Deutsch durchspielen!';
      var les = SS.mountCustomLesson({
        id: 'from_' + sess.id,
        title: '🎙️ ' + sess.title,
        cefr: isEng ? 'B1–B2 Fachsprache' : 'A2–B1 Everyday',
        reg: isEng ? 'Sie / du' : 'du & Sie',
        partner: isEng ? 'lukas' : 'julia',
        partnerRole: isEng ? 'Technischer Gesprächspartner' : 'Gesprächspartner aus deinem Alltag',
        goal: 'Master the exact German sentences, connectors & Redemittel from your captured discussion (' + sess.dateLbl + ').',
        blocks: blocks,
        drills: drills,
        roleplayOpen: {
          de: openLine,
          en: (sess.teil3Plan && sess.teil3Plan[0] && sess.teil3Plan[0].en) || 'Let\'s practice this exact discussion together in German!',
          hints: (sess.turns || []).slice(0, 3).map(function (t) { return { de: t.deDu, en: t.en || t.orig }; })
        },
        soloPrompt: 'Summarize or roleplay the key points of "' + sess.title + '" freely in 3–4 spoken German sentences!',
        mustUse: (sess.highlights || []).slice(0, 4).map(function (h) {
          var p = TELC.stripColorTags(h.deTagged || '').split(/\s+/)[0] || '';
          return p.replace(/[.,!?]/g, '');
        }).filter(Boolean)
      }, '🎙️ From Speech Capture');

      if (les) {
        TELC.showToast('🪜 Loaded into Speaking Academy!', 'Step-by-step 4-rung lesson created from "' + sess.title + '".', false);
        TELC.renderStudyStage();
      }
    }

    /* Feed Latest Captured Session Digests into AI Teacher Mode (`tm-*`) Automatically (`Q6: A`) */
    if (typeof TELC.callAI === 'function' && !TELC.callAI._v232SpkTeacherHooked) {
      var prevCallAI = TELC.callAI;
      var spkHookedCallAI = function (opts, onDone) {
        if (opts && typeof opts === 'object' && /^tm-/.test(String(opts.taskId || ''))) {
          var list = ((TELC.state && TELC.state.everydaySpeakSessions) || []).filter(function (s) { return s && !s.deleted && s.teacherDigest; }).slice(0, 4);
          if (list.length && String(opts.system || '').indexOf('CAPTURED EVERYDAY SPEAK SESSIONS') === -1) {
            var lines = list.map(function (s) { return '- [' + s.themeTag + ' • ' + s.dateLbl + '] "' + s.title + '": ' + s.teacherDigest; }).join('\n');
            opts = Object.assign({}, opts, { system: String(opts.system || '') + '\nCAPTURED EVERYDAY SPEAK SESSIONS (Personalize examples & drills with these real learner discussions):\n' + lines });
          }
        }
        return prevCallAI.call(TELC, opts, onDone);
      };
      spkHookedCallAI._v232SpkTeacherHooked = true;
      TELC.callAI = spkHookedCallAI;
    }

    /* ==================== RENDER SPEECH CAPTURE LAB & LIBRARY ==================== */
    SS.renderCaptureLab = function () {
      var st = TELC.state, DE = TELC.DrillEngine;
      var sessions = (st.everydaySpeakSessions || []).filter(function (s) { return s && !s.deleted; });
      var activeSess = sessions.filter(function (s) { return s.id === st.spkActiveCapId; })[0] || sessions[0] || null;
      if (activeSess && st.spkActiveCapId !== activeSess.id) st.spkActiveCapId = activeSess.id;

      var tMeta = getActiveTopicMeta();
      var consentOk = hasValidConsent();
      var isRecording = (capUi.recState === 'recording' || capUi.recState === 'paused');
      var isProcessing = (capUi.recState === 'processing' || TELC.isBusy('spk-cap-diarize'));

      /* 1. High-Visibility Active Recording Banner (Visible to everyone at the table!) */
      var activeBanner = !isRecording ? '' :
        '<div class="spk-rec-banner rounded-2xl p-4 shadow-xl space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex items-center gap-2.5">' +
              '<span class="w-4 h-4 rounded-full bg-white spk-rec-dot inline-block"></span>' +
              '<div><div class="text-xs font-extrabold uppercase tracking-wider text-rose-100">' + (capUi.recState === 'paused' ? '⏸️ RECORDING PAUSED' : '🔴 RECORDING ACTIVE — MICROPHONE LIVE FOR PERSONAL GERMAN STUDY') + '</div>' +
              '<div class="text-sm font-extrabold text-white">' + esc(tMeta.title) + ' &bull; Consented: ' + esc(activeParticipantNames().join(', ')) + '</div></div></div>' +
            '<div class="flex items-center gap-2">' +
              '<span id="spk-rec-timer" class="font-mono text-2xl font-extrabold px-3 py-1 rounded-xl bg-black/30 border border-white/20">' + fmtMMSS(capUi.elapsedSec) + '</span>' +
              '<span class="text-[11px] font-bold text-rose-100">/ 12:00 max</span></div></div>' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/20 text-xs">' +
            '<span class="text-rose-100">📱 Screen Wake Lock active &bull; Raw audio is auto-deleted immediately after AI diarization.</span>' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" data-act="spk-cap-pause" class="ba !py-1.5 !px-3">' + (capUi.recState === 'paused' ? '▶️ Resume Recording' : '⏸️ Pause') + '</button>' +
              '<button type="button" data-act="spk-cap-stop" class="bp !bg-emerald-600 !py-1.5 !px-4">⏹️ Finish &amp; Build German Study Pack</button>' +
              '<button type="button" data-act="spk-cap-discard" class="bg !bg-black/30 !text-white !border-white/30 !py-1.5 !px-2.5">✕ Discard</button></div></div></div>';

      /* 2. Consent Gate, Language Mode & Discussion Topic Inspiration Deck */
      var setupCard = '<div class="cd space-y-3">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div><span class="tg bg-rose-100 text-rose-900">🔒 PRIVACY-FIRST CONSENT &amp; RECORDING GATE</span>' +
          '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">Capture Real Family Talks or Solo Engineering Monologues &rarr; Learn to Speak Them in German</h3>' +
          '<p class="text-xs text-slate-500">Tick everyone participating to unlock the microphone. Audio is processed in one multimodal step and <strong>immediately deleted from memory</strong>.</p></div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            '<button type="button" data-act="spk-cap-deck-tog" class="' + (capUi.deckOpen ? 'bd' : 'ba') + ' !py-1 !px-2.5 !text-xs">' + (capUi.deckOpen ? '▲ Hide Topic Ideas' : '💡 Topic &amp; Monologue Ideas (10)') + '</button>' +
            '<button type="button" data-act="spk-cap-manual-tog" class="bg !py-1 !px-2.5 !text-xs">' + (capUi.manualOpen ? '▲ Hide Text Paste' : '⌨️ Type/Paste Text Instead') + '</button></div></div>' +

        /* Household & Colleague Checkboxes */
        '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">' +
          '<div class="text-xs font-extrabold text-slate-800">1. Who is aware &amp; consenting to this study recording? (Required to unlock Start)</div>' +
          '<div class="flex flex-wrap gap-2">' +
            PARTICIPANTS.map(function (p) {
              var on = Boolean(capUi.consents[p.id]);
              return '<label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition ' +
                (on ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm' : 'bg-white border-slate-300 text-slate-700 hover:border-indigo-400') + '">' +
                '<input type="checkbox" data-act="spk-cap-consent" data-pid="' + p.id + '" ' + (on ? 'checked' : '') + ' class="sr-only" />' +
                '<span>' + (on ? '✓ ' : '○ ') + esc(p.lbl) + '</span></label>';
            }).join('') +
            '<label class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-dashed text-xs font-semibold cursor-pointer ' +
              (capUi.babyNearby ? 'bg-amber-100 border-amber-400 text-amber-950' : 'bg-white border-slate-300 text-slate-500') + '">' +
              '<input type="checkbox" data-act="spk-cap-baby" ' + (capUi.babyNearby ? 'checked' : '') + ' /> 👶 5m Baby nearby</label>' +
          '</div></div>' +

        /* Language Mode Selector */
        (isPhoneSpk()
          ? '<select data-v235-cap-lmode="1" aria-label="Recording Language Mode" class="sl v235-mob-sel w-full">' +
              LANG_MODES.map(function (lm) {
                return '<option value="' + lm[0] + '" ' + (capUi.langMode === lm[0] ? 'selected' : '') + '>' + esc(lm[1]) + '</option>';
              }).join('') +
            '</select>'
          : '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
              LANG_MODES.map(function (lm) {
                var on = (capUi.langMode === lm[0]);
                return '<button type="button" data-act="spk-cap-lmode" data-m="' + lm[0] + '" class="p-2.5 rounded-xl border text-left transition ' +
                  (on ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : 'border-slate-200 bg-white') + '">' +
                  '<div class="text-xs font-extrabold text-slate-900">' + esc(lm[1]) + '</div>' +
                  '<div class="text-[11px] text-slate-500 mt-0.5">' + esc(lm[2]) + '</div></button>';
              }).join('') +
            '</div>') +

        /* Topic Inspiration Deck Drawer */
        (!capUi.deckOpen ? '' :
          '<div class="p-3 rounded-xl bg-amber-50/75 border border-amber-300 space-y-2 text-xs">' +
            '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-amber-950">💡 Suggested Family Table, telc Exam &amp; Solo Engineering Topics (Tap to Load)</span>' +
              '<div class="flex flex-wrap gap-1">' +
                ['All', 'Family & Home', 'telc Exam Themes', 'Solo Engineering & VDE'].map(function (c) {
                  return '<button type="button" data-act="spk-cap-deck-cat" data-cat="' + esc(c) + '" class="' + (capUi.deckCat === c ? 'bd' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + esc(c) + '</button>';
                }).join('') +
              '</div></div>' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto">' +
              (SS.CAPTURE_TOPICS || []).filter(function (t) { return capUi.deckCat === 'All' || t.cat === capUi.deckCat; }).map(function (t) {
                var on = (!capUi.customTitle && capUi.selectedTopicId === t.id);
                return '<button type="button" data-act="spk-cap-pick-topic" data-id="' + esc(t.id) + '" class="p-2.5 rounded-xl border text-left ' +
                  (on ? 'border-indigo-600 bg-white ring-1 ring-indigo-500' : 'border-amber-200 bg-white/90 hover:border-amber-400') + '">' +
                  '<div class="flex items-center justify-between gap-1"><span class="tg bg-amber-100 text-amber-950">' + esc(t.cat) + '</span><span class="text-[10px] font-bold text-indigo-700">' + esc(t.tag) + '</span></div>' +
                  '<div class="font-extrabold text-slate-900 mt-1">' + esc(t.title) + '</div>' +
                  '<div class="text-[11px] text-slate-600 mt-0.5">' + esc(t.prompt) + '</div></button>';
              }).join('') +
            '</div></div>') +

        /* Active / Custom Topic & Start Recording Bar */
        '<div class="p-3 rounded-xl bg-white border border-slate-200 space-y-2 text-xs">' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
            '<div><label class="font-extrabold text-slate-700 block mb-1">Active Discussion / Monologue Topic (Or Type Your Own)</label>' +
              '<input id="spk-cap-title-in" type="text" value="' + esc(capUi.customTitle) + '" placeholder="Selected: ' + esc(tMeta.title) + ' (or type your own topic)..." class="in" /></div>' +
            '<div><label class="font-extrabold text-slate-700 block mb-1">Optional Context / Specific Technical Terms to Include</label>' +
              '<input id="spk-cap-cue-in" type="text" value="' + esc(capUi.customCue) + '" placeholder="e.g., Knoops Park outing, 400V FI-Schutzschalter trip, 8D customer call..." class="in" /></div></div>' +
          '<div class="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100"><strong> Discussion Prompt:</strong> ' + esc(tMeta.cue) + '</div>' +
          (!capUi.manualOpen ? '' :
            '<div class="space-y-1.5 pt-1"><textarea id="spk-cap-manual-ta" rows="3" placeholder="Optional fallback: paste or type an English/German conversation or engineering notes here to generate a study session without recording audio..." class="ta">' + esc(capUi.manualTranscript) + '</textarea>' +
              '<div class="flex justify-end"><button type="button" data-act="spk-cap-process-text" class="bd !py-1 !px-3"' + (isProcessing ? ' disabled' : '') + '>✨ Generate Study Session from Text</button></div></div>') +
          '<div class="flex flex-wrap items-center justify-between gap-2 pt-1">' +
            '<span class="text-[11px] font-bold ' + (consentOk ? 'text-emerald-700' : 'text-rose-700') + '">' +
              (consentOk ? ('✓ Microphone unlocked (' + esc(activeParticipantNames().join(', ')) + ')') : '⚠️ Tick at least one consent box above to unlock Start Recording') + '</span>' +
            '<button type="button" data-act="spk-cap-start" class="' + (consentOk && !isRecording && !isProcessing ? 'br' : 'bg opacity-50 cursor-not-allowed') + ' !py-2 !px-4 !text-xs"' + (!consentOk || isRecording || isProcessing ? ' disabled' : '') + '>' +
              (isProcessing ? '⏳ Gemini Diarizing &amp; Building German Lesson…' : '🔴 Start Consented Recording (5–10 min)') + '</button></div></div></div>';

      /* 3. Active Session Study Package Viewer */
      var viewerHtml = '';
      if (activeSess) {
        var smap = activeSess.speakerMap || {};
        var spkKeys = Object.keys(smap);
        (activeSess.turns || []).forEach(function (t) { if (spkKeys.indexOf(t.spk) === -1) spkKeys.push(t.spk); });
        var fullDialogueDe = (activeSess.turns || []).map(function (t) { return t.deDu; }).filter(Boolean).join('||');

        var clozeHtml = '';
        if (Array.isArray(activeSess.cloze) && activeSess.cloze.length && DE) {
          var cCfg = {
            unitKey: 'cap_clz_' + activeSess.id,
            stateKey: 'spkCapClozeAnswers',
            source: 'Everyday Speak Cloze: ' + activeSess.title,
            title: '✍️ 5. Interactive Fill-in-the-Blank Practice (From Your Conversation)',
            desc: 'Targets Nebensatz verb-end (weil/dass/wenn), Perfekt past participles & key phrases from your talk.',
            items: activeSess.cloze
          };
          DE.activeConfigs[cCfg.unitKey] = cCfg;
          clozeHtml = '<div class="space-y-2"><div class="flex justify-end">' + TELC.umlautBar() + '</div>' + DE.renderFillList(cCfg) + '</div>';
        }

        viewerHtml = '<div class="cd !border-indigo-300 space-y-4">' +
          '<div class="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-200">' +
            '<div><div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white">' + esc(activeSess.themeTag) + '</span>' +
              '<span class="tg bg-slate-100 text-slate-700">' + esc(activeSess.dateLbl) + (activeSess.durSec ? ' • ' + fmtMMSS(activeSess.durSec) : '') + '</span>' +
              '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">🔒 Audio Auto-Deleted</span></div>' +
              '<h4 class="text-base sm:text-lg font-extrabold text-slate-900 mt-1">' + esc(activeSess.title) + '</h4></div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              (fullDialogueDe ? '<button type="button" data-act="studio-tts-seq" data-txts="' + esc(fullDialogueDe) + '" data-v="Kore" class="bd !py-1.5 !px-3">🎧 Play Full German Dialogue (HD)</button>' : '') +
              '<button type="button" data-act="spk-cap-to-anki" data-id="' + esc(activeSess.id) + '" class="ba !py-1.5 !px-3">🃏 + Add Highlights to Anki Vocab</button>' +
              '<button type="button" data-act="spk-cap-to-academy" data-id="' + esc(activeSess.id) + '" class="bp !py-1.5 !px-3">🪜 Teach Me to Speak This (4-Step Academy) &rarr;</button></div></div>' +

          /* Editable Speaker Pills */
          '<div class="flex flex-wrap items-center gap-1.5 text-xs">' +
            '<span class="font-extrabold text-slate-600 mr-1">👥 Speakers (Tap to Rename):</span>' +
            spkKeys.map(function (sk) {
              var disp = smap[sk] || sk;
              var editing = (capUi.editSpkSessionId === activeSess.id && capUi.editSpkKey === sk);
              if (editing) {
                return '<span class="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-300 rounded-xl px-2 py-0.5">' +
                  '<span class="font-mono text-[10px] font-bold text-indigo-700">' + esc(sk) + ':</span>' +
                  '<input id="spk-edit-lbl-in" type="text" value="' + esc(capUi.editSpkVal) + '" class="in !w-28 !py-0.5 !px-1.5 !text-xs" />' +
                  '<button type="button" data-act="spk-cap-spk-save" class="bp !py-0.5 !px-2 !text-[10px]">Save</button></span>';
              }
              return '<button type="button" data-act="spk-cap-spk-edit" data-sid="' + esc(activeSess.id) + '" data-sk="' + esc(sk) + '" class="bg !py-0.5 !px-2.5 !text-xs">' +
                '<strong>' + esc(disp) + '</strong> <span class="text-[10px] text-slate-400">(' + esc(sk) + ' ✎)</span></button>';
            }).join('') +
          '</div>' +

          /* Section 1: Diarized Natural Everyday German (du/ihr) */
          '<div class="space-y-2">' +
            '<div class="text-xs font-extrabold uppercase text-indigo-900">🗣️ 1. Natural Everyday Spoken German (du / ihr) — Shadow Out Loud</div>' +
            '<div class="space-y-2 max-h-96 overflow-y-auto pr-1">' +
              (activeSess.turns || []).map(function (t, ti) {
                var spkName = smap[t.spk] || t.spk;
                var vName = (ti % 2 === 0) ? 'Charon' : 'Kore';
                return '<div class="sc !bg-white space-y-1 text-xs">' +
                  '<div class="flex items-start justify-between gap-2">' +
                    '<div class="space-y-0.5"><span class="tg bg-indigo-100 text-indigo-900 mr-1.5">' + esc(spkName) + '</span>' +
                      '<span class="font-extrabold text-slate-900 text-sm leading-relaxed">„' + esc(t.deDu) + '“</span></div>' +
                    (TELC.ttsBtn ? TELC.ttsBtn(t.deDu, 'Listen HD', 'shrink-0', vName) : '') +
                  '</div>' +
                  '<div class="text-[11px] text-slate-500 pl-1">🎙️ Original: ' + esc(t.orig) + (t.en && t.en !== t.orig ? (' &bull; 🇬🇧 ' + esc(t.en)) : '') + '</div>' +
                  (t.repairTip ? '<div class="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950 font-semibold">💡 German Upgrade Note: ' + esc(t.repairTip) + '</div>' : '') +
                '</div>';
              }).join('') +
            '</div></div>' +

          /* Section 2 & 4: Formal Exam/Workplace Sie + telc Teil 3 Planning Redemittel */
          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
            '<div class="sc space-y-2">' +
              '<div class="text-xs font-extrabold uppercase text-slate-800">🎩 2. Polite Exam &amp; Workplace Equivalent (Sie / Fachsprache)</div>' +
              (activeSess.formalSie || []).map(function (f) {
                return '<div class="p-2 rounded-xl bg-white border border-slate-200 space-y-1 text-xs">' +
                  '<div class="flex items-start justify-between gap-2"><div><span class="tg bg-slate-100 text-slate-700 mr-1">' + esc(f.context) + '</span>' +
                  '<span class="font-bold text-slate-900">„' + esc(f.deSie) + '“</span></div>' +
                  (TELC.ttsBtn ? TELC.ttsBtn(f.deSie, '', '!py-0.5 !px-1.5 !text-[10px] shrink-0', 'Kore') : '') + '</div>' +
                  '<div class="text-[11px] text-slate-500">🇬🇧 ' + esc(f.en) + '</div></div>';
              }).join('') +
            '</div>' +
            '<div class="sc !bg-emerald-50/50 !border-emerald-200 space-y-2">' +
              '<div class="text-xs font-extrabold uppercase text-emerald-900">🤝 3. telc Speaking Part 3 (Gemeinsam planen) &amp; Meeting Redemittel</div>' +
              (activeSess.teil3Plan || []).map(function (p) {
                return '<div class="p-2 rounded-xl bg-white border border-emerald-200 space-y-1 text-xs">' +
                  '<div class="flex items-start justify-between gap-2"><div><span class="tg bg-emerald-100 text-emerald-900 mr-1">' + esc(p.move) + '</span>' +
                  '<span class="font-bold text-slate-900">„' + esc(p.de) + '“</span></div>' +
                  (TELC.ttsBtn ? TELC.ttsBtn(p.de, '', '!py-0.5 !px-1.5 !text-[10px] shrink-0', 'Charon') : '') + '</div>' +
                  '<div class="text-[11px] text-slate-500">🇬🇧 ' + esc(p.en) + '</div></div>';
              }).join('') +
            '</div></div>' +

          /* Section 3: 5-8 B1/B2 Connector, Perfekt, Separable Verb & Fachbegriff Highlights */
          '<div class="space-y-2">' +
            '<div class="text-xs font-extrabold uppercase text-violet-900">⚡ 4. B1/B2 Connectors, Separable Verbs, Perfekt &amp; Fachsprache Highlights</div>' +
            TELC.renderLegend() +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
              (activeSess.highlights || []).map(function (h) {
                return '<div class="sc !bg-white space-y-1 text-xs">' +
                  '<div class="flex items-center justify-between gap-1.5"><span class="tg bg-violet-100 text-violet-900">' + esc(h.cat) + '</span>' +
                    (TELC.ttsBtn ? TELC.ttsBtn(h.deTagged, 'Listen', '!py-0 !px-1.5 !text-[10px]') : '') + '</div>' +
                  '<div class="text-[11px] text-slate-500">Original: ' + esc(h.orig) + '</div>' +
                  '<div class="font-bold text-slate-900 leading-relaxed">' + TELC.highlightDE(h.deTagged) + '</div>' +
                  '<div class="text-[11px] text-indigo-800">💡 ' + esc(h.rule) + '</div></div>';
              }).join('') +
            '</div></div>' +

          /* Section 5: Interactive Cloze */
          clozeHtml +
        '</div>';
      }

      /* 4. Searchable "Everyday Speak" Personal Library */
      var qLow = String(st.spkLibQuery || '').trim().toLowerCase();
      var tagF = st.spkLibFilter || 'ALL';
      var filteredLib = sessions.filter(function (s) {
        if (tagF !== 'ALL' && s.themeTag !== tagF) return false;
        if (!qLow) return true;
        var hay = (s.title + ' ' + s.themeTag + ' ' + (s.teacherDigest || '') + ' ' + (s.turns || []).map(function (t) { return t.deDu + ' ' + t.orig; }).join(' ')).toLowerCase();
        return hay.indexOf(qLow) !== -1;
      });

      var libraryHtml = '<div class="cd space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div><span class="tg bg-amber-100 text-amber-950">📚 "EVERYDAY SPEAK" PERSONAL LIBRARY (' + sessions.length + ')</span>' +
          '<h4 class="text-sm font-extrabold text-slate-900 mt-0.5">Searchable Archive of Your Captured Family &amp; Engineering Sessions</h4></div>' +
          '<input id="spk-lib-search" type="text" value="' + esc(st.spkLibQuery || '') + '" placeholder="Search German/English phrases or topics..." class="in sm:!w-64" /></div>' +
        (isPhoneSpk()
          ? '<select data-v235-cap-tag="1" aria-label="Filter Everyday Speak Theme" class="sl v235-mob-sel w-full">' +
              THEME_TAGS.map(function (tg) {
                return '<option value="' + esc(tg) + '" ' + (tagF === tg ? 'selected' : '') + '>' + (tg === 'ALL' ? 'Theme: All Captured Sessions' : ('Theme: ' + esc(tg))) + '</option>';
              }).join('') +
            '</select>'
          : '<div class="flex flex-wrap gap-1 m-rail">' +
              THEME_TAGS.map(function (tg) {
                return '<button type="button" data-act="spk-lib-tag" data-tag="' + esc(tg) + '" class="' + (tagF === tg ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (tg === 'ALL' ? 'All Themes' : esc(tg)) + '</button>';
              }).join('') +
            '</div>') +
        (filteredLib.length ? '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
          filteredLib.map(function (s) {
            var on = (activeSess && activeSess.id === s.id), askDel = (capUi.delAskId === s.id);
            return '<div class="sc !bg-white flex flex-col justify-between gap-2 text-xs ' + (on ? 'ring-2 ring-indigo-500 !border-indigo-500' : '') + '">' +
              '<div><div class="flex flex-wrap items-center justify-between gap-1">' +
                '<span class="tg bg-indigo-50 text-indigo-900">' + esc(s.themeTag) + '</span>' +
                '<span class="text-[11px] text-slate-400">' + esc(s.dateLbl) + ' • ' + (s.turns || []).length + ' turns</span></div>' +
                '<button type="button" data-act="spk-lib-open" data-id="' + esc(s.id) + '" class="text-left font-extrabold text-slate-900 hover:text-indigo-700 mt-1 block">' + esc(s.title) + '</button>' +
                (s.teacherDigest ? '<p class="text-[11px] text-slate-500 line-clamp-2 mt-0.5">' + esc(s.teacherDigest) + '</p>' : '') +
              '</div>' +
              '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-100">' +
                '<div class="flex gap-1.5">' +
                  '<button type="button" data-act="spk-lib-open" data-id="' + esc(s.id) + '" class="' + (on ? 'bd' : 'bg') + ' !py-0.5 !px-2.5 !text-[11px]">' + (on ? '✓ Viewing' : '📂 Open') + '</button>' +
                  '<button type="button" data-act="spk-cap-to-academy" data-id="' + esc(s.id) + '" class="bp !py-0.5 !px-2.5 !text-[11px]">🪜 Teach Me</button></div>' +
                (askDel
                  ? '<div class="flex gap-1"><button type="button" data-act="spk-lib-del-yes" data-id="' + esc(s.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Confirm</button><button type="button" data-act="spk-lib-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button></div>'
                  : '<button type="button" data-act="spk-lib-del-ask" data-id="' + esc(s.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">🗑️</button>') +
              '</div></div>';
          }).join('') + '</div>'
        : '<div class="text-xs text-slate-400 text-center py-6">No captured sessions match this filter yet. Tick a consent box above and record a 2–5 minute table chat or solo engineering walkthrough!</div>') +
      '</div>';

      return '<div class="space-y-3">' + activeBanner + setupCard + viewerHtml + libraryHtml +
        (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('oral', '🎙️ Speech Capture Lab') : '') + '</div>';
    };

    TELC.registerActions({
      'spk-cap-consent': function (el) {
        var pid = el.getAttribute('data-pid') || 'solo';
        capUi.consents[pid] = !capUi.consents[pid];
        TELC.renderStudyStage();
      },
      'spk-cap-baby': function () { capUi.babyNearby = !capUi.babyNearby; TELC.renderStudyStage(); },
      'spk-cap-lmode': function (el) { capUi.langMode = el.getAttribute('data-m') || 'en2de'; TELC.renderStudyStage(); },
      'spk-cap-deck-tog': function () { capUi.deckOpen = !capUi.deckOpen; TELC.renderStudyStage(); },
      'spk-cap-deck-cat': function (el) { capUi.deckCat = el.getAttribute('data-cat') || 'All'; TELC.renderStudyStage(); },
      'spk-cap-pick-topic': function (el) {
        var id = el.getAttribute('data-id');
        var hit = (SS.CAPTURE_TOPICS || []).filter(function (t) { return t.id === id; })[0];
        if (hit) {
          capUi.selectedTopicId = hit.id;
          capUi.customTitle = '';
          capUi.customCue = '';
          if (hit.mode) capUi.langMode = hit.mode;
          if (hit.cat === 'Solo Engineering & VDE') capUi.consents.solo = true;
          capUi.deckOpen = false;
        }
        TELC.renderStudyStage();
      },
      'spk-cap-manual-tog': function () { capUi.manualOpen = !capUi.manualOpen; TELC.renderStudyStage(); },
      'spk-cap-process-text': function () {
        var ta = document.getElementById('spk-cap-manual-ta');
        var txt = String((ta ? ta.value : capUi.manualTranscript) || '').trim();
        if (txt.split(/\s+/).length < 6) {
          TELC.showToast('Enter Conversation or Notes', 'Type or paste at least 1–2 sentences to generate a study pack.', false);
          return;
        }
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
        processWithGeminiMultimodal(null, txt, 0);
      },
      'spk-cap-start': function () { startRecordingSession(); },
      'spk-cap-pause': function () { togglePauseRecording(); },
      'spk-cap-stop': function () { finishAndProcessRecording(); },
      'spk-cap-discard': function () { discardRecording(); },
      'spk-cap-spk-edit': function (el) {
        var sid = el.getAttribute('data-sid'), sk = el.getAttribute('data-sk');
        var sess = (TELC.state.everydaySpeakSessions || []).filter(function (s) { return s && s.id === sid; })[0];
        if (!sess) return;
        capUi.editSpkSessionId = sid;
        capUi.editSpkKey = sk;
        capUi.editSpkVal = (sess.speakerMap && sess.speakerMap[sk]) || sk;
        TELC.renderStudyStage();
        var inp = document.getElementById('spk-edit-lbl-in'); if (inp) inp.focus();
      },
      'spk-cap-spk-save': function () {
        var inp = document.getElementById('spk-edit-lbl-in');
        var val = String((inp ? inp.value : capUi.editSpkVal) || '').trim();
        var sess = (TELC.state.everydaySpeakSessions || []).filter(function (s) { return s && s.id === capUi.editSpkSessionId; })[0];
        if (sess && capUi.editSpkKey && val) {
          sess.speakerMap = sess.speakerMap || {};
          sess.speakerMap[capUi.editSpkKey] = val;
          sess.updatedAt = Date.now();
          TELC.saveState(true);
        }
        capUi.editSpkSessionId = ''; capUi.editSpkKey = '';
        TELC.renderStudyStage();
      },
      'spk-cap-to-anki': function (el) {
        var id = el.getAttribute('data-id');
        var sess = (TELC.state.everydaySpeakSessions || []).filter(function (s) { return s && !s.deleted && s.id === id; })[0];
        if (!sess || !TELC.LexiconBus) return;
        var items = (sess.highlights || []).map(function (h) {
          var plain = TELC.stripColorTags(h.deTagged || '');
          var mNoun = /\b(der|die|das)\s+([A-ZÄÖÜ][a-zäöüßA-ZÄÖÜ-]+)/.exec(plain);
          if (mNoun) {
            var g = mNoun[1] === 'der' ? 'm' : mNoun[1] === 'das' ? 'n' : 'f';
            return { g: g, sg: mNoun[2], pl: mNoun[2], en: h.orig || h.rule || '', cefr: 'B1–B2', dom: sess.themeTag === 'Engineering & Electrical' ? 'eng' : 'fam', s1: h.deTagged, s1En: h.orig || '' };
          }
          return { g: 'x', sg: plain.slice(0, 48), pl: h.cat || 'Expression', en: h.orig || h.rule || '', cefr: 'B1–B2', dom: 'chunk', s1: h.deTagged, s1En: h.orig || '' };
        });
        var cnt = TELC.LexiconBus.harvestWords(items, '🎙️ ' + sess.title);
        TELC.showToast(cnt ? ('🃏 +' + cnt + ' Cards Added to Visual Anki Vocab!') : '✓ Already in Your Anki Deck', 'Synced into Today\'s Anki Queue & Words in Orbit.', false);
        TELC.renderStudyStage();
      },
      'spk-cap-to-academy': function (el) {
        var id = el.getAttribute('data-id');
        var sess = (TELC.state.everydaySpeakSessions || []).filter(function (s) { return s && !s.deleted && s.id === id; })[0];
        if (sess) convertSessionToAcademyLesson(sess);
      },
      'spk-lib-tag': function (el) { TELC.state.spkLibFilter = el.getAttribute('data-tag') || 'ALL'; TELC.saveState(); TELC.renderStudyStage(); },
      'spk-lib-open': function (el) { TELC.state.spkActiveCapId = el.getAttribute('data-id') || ''; TELC.saveState(); TELC.renderStudyStage(); },
      'spk-lib-del-ask': function (el) { capUi.delAskId = el.getAttribute('data-id') || ''; TELC.renderStudyStage(); },
      'spk-lib-del-no': function () { capUi.delAskId = ''; TELC.renderStudyStage(); },
      'spk-lib-del-yes': function (el) {
        var id = el.getAttribute('data-id');
        (TELC.state.everydaySpeakSessions || []).forEach(function (s) {
          if (s && s.id === id) { s.deleted = true; s.updatedAt = Date.now(); }
        });
        capUi.delAskId = '';
        TELC.saveState(true); TELC.renderStudyStage();
      }
    });

    document.addEventListener('input', function (ev) {
      var t = ev.target; if (!t) return;
      if (t.id === 'spk-cap-title-in') capUi.customTitle = t.value;
      else if (t.id === 'spk-cap-cue-in') capUi.customCue = t.value;
      else if (t.id === 'spk-cap-manual-ta') capUi.manualTranscript = t.value;
      else if (t.id === 'spk-edit-lbl-in') capUi.editSpkVal = t.value;
      else if (t.id === 'spk-lib-search') {
        var pos = t.selectionStart || t.value.length;
        TELC.state.spkLibQuery = t.value;
        TELC.renderStudyStage();
        var sEl = document.getElementById('spk-lib-search');
        if (sEl) { sEl.focus(); try { sEl.setSelectionRange(pos, pos); } catch (e) {} }
      }
    });

    document.addEventListener('change', function (ev) {
      var t = ev.target; if (!t) return;
      if (t.hasAttribute('data-v235-spk-sub')) {
        var sub = t.value || 'exam';
        if (TELC.actions['spk-sub-tab']) {
          TELC.actions['spk-sub-tab']({ getAttribute: function (a) { return a === 'data-sub' ? sub : ''; } });
        }
      } else if (t.hasAttribute('data-v235-ac-tier')) {
        var tid = t.value || 't1';
        if (TELC.actions['spk-ac-tier']) {
          TELC.actions['spk-ac-tier']({ getAttribute: function (a) { return a === 'data-tier' ? tid : ''; } });
        }
      } else if (t.hasAttribute('data-v235-ac-scen')) {
        var sid = t.value || '';
        if (sid && TELC.actions['spk-ac-scen']) {
          TELC.actions['spk-ac-scen']({ getAttribute: function (a) { return a === 'data-id' ? sid : ''; } });
        }
      } else if (t.hasAttribute('data-v235-cap-lmode')) {
        capUi.langMode = t.value || 'en2de';
        TELC.renderStudyStage();
      } else if (t.hasAttribute('data-v235-cap-tag')) {
        TELC.state.spkLibFilter = t.value || 'ALL';
        TELC.saveState();
        TELC.renderStudyStage();
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && ev.target && ev.target.id === 'spk-edit-lbl-in') {
        ev.preventDefault();
        TELC.actions['spk-cap-spk-save']();
      }
    });
  })();
})();
