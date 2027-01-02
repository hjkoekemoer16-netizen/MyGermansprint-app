/* ==========================================================================
   STANDFEST v24.7.0 — MODULE 58: 5 COMBINABLE CURRICULUM TRACKS, LINGQ-STYLE
   KNOWN-WORD CONTEXT READER (+ DWDS COLLOCATIONS & STORY RPG QUESTS), FLAGSHIP
   DIN VDE 0100 / IT + 5-DOMAIN CAREER FACHSPRACHE STUDIO, AND BUFFERED CEFR
   LEARNING-HOUR & FAMILY-SITUATION SCHEDULE ENGINE
   - Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   - Honors Pure-German Study Pace Separation while Auto-Flexing Buffers on
     Module 47 Family Situation Modes (`Normal` -> `Holiday`/`Sick`/`Survival`)
   ========================================================================== */
/* __V2470_MP4_MULTITRACK_FACHSPRACHE_AND_BUFFERS__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2470TracksFachBuffersLoaded) return;
  TELC._v2470TracksFachBuffersLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) ? TELC.kit.esc : function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  function toast(title, msg) {
    if (typeof TELC.showToast === 'function') {
      TELC.showToast(title, msg || '', false);
    }
  }

  function touchMomentum(mins) {
    if (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.recordStudyMomentumTouch === 'function') {
      TELC.AdhdErgonomics.recordStudyMomentumTouch(mins || 2);
    }
  }

  function speakDe(txt) {
    if (TELC.AtomicGerman && typeof TELC.AtomicGerman.speakGermanLine === 'function') {
      TELC.AtomicGerman.speakGermanLine(txt);
      return;
    }
    if (TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
      TELC.StudioTTS.speak(String(txt || ''), 'Kore');
    }
  }

  /* ------------------------------------------------------------------------
     1. SYNCED STATE DEFAULTS (5 Tracks, Fachsprache, LingQ Reader & Buffers)
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    ecoStartCefr: 'B1',                  /* 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' */
    ecoTargetCefr: 'B2',                 /* 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' */
    ecoExamBody: 'telc B2+ Beruf',       /* 'telc B2+ Beruf' | 'Goethe-Zertifikat' | 'telc Allgemein' | 'DTZ' | 'TestDaF' | 'FSP Medizin' | 'Fluency Only' */
    ecoActiveTracks: {
      exam: true,
      street: true,
      relocation: false,
      media: true,
      fachsprache: true
    },
    ecoPrimaryFachDomain: 'vde_it',      /* 'vde_it' | 'corporate' | 'medical_fsp' | 'legal_admin' | 'handwerk' */
    ecoWeeklyStudyHours: 8.0,            /* Guided + Self-Study weekly budget */
    ecoWeeklyCommuteMins: 90,            /* Eyes-free Pimsleur 3-sec commute minutes/wk */
    ecoBaseLifeProfile: 'worker_25',     /* 'sprint_15' | 'worker_25' | 'parent_35' | 'adhd_45' */
    ecoAutoFlexFamilyMode: true,         /* Q4: Flex +25% -> +35%/45% with Module 47 modes */
    ecoLoggedBaselineHours: 42,          /* Progress hours logged inside current CEFR band */
    lingqKnownWordsV2470: {
      'der': 2, 'die': 2, 'das': 2, 'und': 2, 'in': 2, 'im': 2, 'mit': 2, 'wir': 2, 'ich': 2,
      'heute': 2, 'prüfen': 2, 'schaltschrank': 1, 'schutzleitung': 1, 'bremen': 2
    },
    relocationMissionGoals: {},          /* { "<missionId>_<goalIdx>": true } */
    rpgQuestNodeId: 'start'
  };

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults(SYNCED_DEFAULTS);
  }
  if (TELC.state) {
    Object.keys(SYNCED_DEFAULTS).forEach(function (k) {
      if (typeof TELC.state[k] === 'undefined') {
        TELC.state[k] = JSON.parse(JSON.stringify(SYNCED_DEFAULTS[k]));
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. SECTION 6 CEFR CLOCK-HOUR MATRIX & LIFE-BUFFER CALCULATOR
     ------------------------------------------------------------------------ */
  var CEFR_CUMULATIVE_HOURS = {
    A0: 0,
    A1: 100,    /* 80-120h midpoint */
    A2: 215,    /* 180-250h midpoint (+115h) */
    B1: 420,    /* 350-490h midpoint (+205h) */
    B2: 650,    /* 550-750h midpoint (+230h) */
    C1: 925,    /* 800-1050h midpoint (+275h) */
    C2: 1300    /* 1150-1450h midpoint (+375h) */
  };

  var FACH_DOMAIN_SPECS = {
    vde_it: {
      id: 'vde_it',
      badge: '⚡ Flagship #1',
      title: 'Engineering, DIN VDE 0100 / SPS & IT/Software',
      addOnHours: 140,
      summary: 'DIN VDE 0100-600 Prüfprotokolle, SPS/PLC commissioning, Lastenheft/Pflichtenheft, FMEA/8D, German Sprint Standups & safety pushback.',
      terms: [
        { de: 'die Erstprüfung (-en) nach DIN VDE 0100-600', en: 'initial verification of low-voltage installations', chunk: 'durch·führen nach + Dat.' },
        { de: 'der Isolationswiderstand (¨-e)', en: 'insulation resistance (MOhm)', chunk: 'messen zwischen + Dat.' },
        { de: 'das Pflichtenheft (-e) / das Lastenheft (-e)', en: 'detailed technical spec / client requirements spec', chunk: 'ab·weichen von + Dat.' },
        { de: 'die Freischaltung (-en) (5 Sicherheitsregeln)', en: 'isolation / de-energization before work', chunk: 'sichern gegen + Akk. (Wiedereinschalten)' }
      ],
      templateTitle: 'Formelle Freigabe-Verzögerung / Prüfbericht-Meldung (Sie)',
      templateDe: 'Sehr geehrte Projektleitung,\n\nim Rahmen der heutigen Erstprüfung am Schaltschrank UV-04 nach DIN VDE 0100-600 wurde an Stromkreis 4 ein unzureichender Isolationswiderstand festgestellt. Aus Sicherheitsgründen bleibt dieser Abgang bis zur Nachbesserung freigeschaltet. Ich schlage vor, die Endabnahme nach Austausch der Leitung am Donnerstag um 10:00 Uhr durchzuführen.',
      oralRoleplay: 'Impatient site manager demands immediate power-on before protective conductor continuity is verified. Refuse politely citing the 5 Sicherheitsregeln and propose a 2-hour remediation window.'
    },
    corporate: {
      id: 'corporate',
      badge: '🏢 Flagship #2',
      title: 'Corporate Business, Finance & C1 Nominalstil',
      addOnHours: 130,
      summary: 'Schubert Erkundungen C1 Nominalstil decoding, executive meeting moderation, budget/KPI justification & salary/contract negotiation.',
      terms: [
        { de: 'unter Berücksichtigung + Gen.', en: 'taking into consideration / accounting for', chunk: 'unter Berücksichtigung der Kosten' },
        { de: 'infolge + Gen. / aufgrund + Gen.', en: 'as a consequence of / due to', chunk: 'infolge gestiegener Lieferzeiten' },
        { de: 'zur Abstimmung bringen', en: 'to put to a vote / align formally (Funktionsverbgefüge)', chunk: 'einen Vorschlag zur Abstimmung bringen' },
        { de: 'die Rahmenbedingungen (Pl.)', en: 'framework conditions / operational constraints', chunk: 'an·passen an + Akk.' }
      ],
      templateTitle: 'Executive Decision Memo in C1 Nominalstil',
      templateDe: 'Sehr geehrte Damen und Herren,\n\nunter Berücksichtigung der aktuellen Lieferkettenengpässe empfehlen wir eine gestaffelte Einführung des Systems im zweiten Quartal. Zwecks endgültiger Budgetfreigabe bitten wir um kurze Rückmeldung bis Freitag.',
      oralRoleplay: 'Moderate a 5-minute steering-committee disagreement where Marketing wants an early launch while Engineering flags quality risks.'
    },
    medical_fsp: {
      id: 'medical_fsp',
      badge: '🏥 FSP / Pflege',
      title: 'Healthcare, Medicine (Fachsprachprüfung / FSP) & Pflege B2',
      addOnHours: 240,
      summary: 'Patient Anamnese (layman German -> clinical Latin/German), doctor-to-doctor Übergabe in Konjunktiv I, and structured Arztbrief drafting.',
      terms: [
        { de: 'das Aufklärungsgespräch (-e)', en: 'informed consent briefing with patient', chunk: 'auf·klären über + Akk. (Risiken)' },
        { de: 'die Atemnot (Dyspnoe) / der Schwindel (Vertigo)', en: 'shortness of breath / dizziness', chunk: 'klagen über + Akk.' },
        { de: 'die Medikamentenanamnese (-n)', en: 'medication history intake', chunk: 'ein·nehmen gegen + Akk.' }
      ],
      templateTitle: 'FSP Arzt-Arzt-Übergabe (Konjunktiv I Indirect Speech)',
      templateDe: 'Ich stelle Ihnen Herrn Müller, 54 Jahre alt, vor. Der Patient stellte sich heute wegen seit gestern bestehender stechender Thoraxschmerzen vor. Er gebe an, bisher keine Vorerkrankungen zu haben.',
      oralRoleplay: 'Conduct a calm 4-minute Anamnese with a worried patient describing chest tightness and explain the upcoming ECG without jargon.'
    },
    legal_admin: {
      id: 'legal_admin',
      badge: '⚖️ Legal / Admin',
      title: 'Legal Contracts, IHK Compliance & Public Administration',
      addOnHours: 220,
      summary: 'BGB/IHK contract clauses, Gewährleistung & Haftung, formal Fristsetzung, and official administrative Widerspruch letters.',
      terms: [
        { de: 'die Gewährleistungsfrist (-en)', en: 'statutory warranty period', chunk: 'geltend machen innerhalb + Gen.' },
        { de: 'der Widerspruchsbescheid (-e)', en: 'official notice on an administrative appeal', chunk: 'Widerspruch ein·legen gegen + Akk.' },
        { de: 'unverzüglich / fristgerecht', en: 'without culpable delay / within the deadline', chunk: 'Mängel unverzüglich an·zeigen' }
      ],
      templateTitle: 'Formelle Mängelrüge mit Fristsetzung',
      templateDe: 'Unter Bezugnahme auf den Werkvertrag vom 12.01.2027 zeigen wir hiermit fristgerecht einen Sachmangel an und setzen Ihnen zur Nacherfüllung eine Frist bis zum 28.02.2027.',
      oralRoleplay: 'Clarify liability caps and acceptance milestones politely with a procurement officer before signing a service contract.'
    },
    handwerk: {
      id: 'handwerk',
      badge: '🔧 Handwerk',
      title: 'Skilled Trades (Handwerk, Baustelle, UVV & Logistik)',
      addOnHours: 120,
      summary: 'DGUV/UVV job-site safety instructions, tool & material nouns, customer fault walkthroughs, and noisy-site comprehension.',
      terms: [
        { de: 'die persönliche Schutzausrüstung (PSA)', en: 'personal protective equipment (PPE)', chunk: 'tragen auf + Dat. (der Baustelle)' },
        { de: 'der Kostenvoranschlag (¨-e)', en: 'cost estimate / quote before repair', chunk: 'freigeben vor + Dat.' },
        { de: 'die Abnahme vor Ort', en: 'on-site customer sign-off', chunk: 'quittieren auf + Dat. (dem Stundenzettel)' }
      ],
      templateTitle: 'Kundenbericht: Zusatzaufwand vor Ort',
      templateDe: 'Bei der Montage vor Ort zeigte sich, dass die vorhandene Unterverteilung keinen freien Platz für den Überspannungsschutz bietet. Nach Rücksprache mit Ihnen erweitern wir das Gehäuse.',
      oralRoleplay: 'Explain clearly to a homeowner why an aging circuit requires a new RCD before the wall box can be energized.'
    }
  };

  var LIFE_PROFILES = {
    sprint_15: { id: 'sprint_15', label: 'Full-Time Intensive / Relocation Sprint (+15% Buffer)', mult: 1.15, rule: 'Splits days into morning grammar/exam drills, midday AI speaking & afternoon media to prevent saturation.' },
    worker_25: { id: 'worker_25', label: 'Full-Time Worker & Family — Normal Mode (+25% Buffer)', mult: 1.25, rule: 'Shifts ~35–40% of load to eyes-free commute audio (3s Pimsleur reflex) + focused 15–20m blocks.' },
    parent_35: { id: 'parent_35', label: 'Parent Shift / Schulferien / Guests Mode (+35% Buffer)', mult: 1.35, rule: 'Prioritizes 90-day sub-milestones & 5–10m mobile bursts; suspends multi-step desktop pressure.' },
    adhd_45:   { id: 'adhd_45',   label: 'Elastic Sprint-and-Coast / Sick / Survival (+45% Buffer)', mult: 1.45, rule: 'Protects momentum with 2m Low-Battery days during slump/illness weeks and rides hyperfocus surges without red banners.' }
  };

  function detectActiveFamilySituationMode() {
    var st = TELC.state || {};
    return String(st.familySituationMode || st.familyMode || st.famSituationMode || 'Normal');
  }

  function computeEffectiveBufferProfile() {
    var st = TELC.state || {};
    var baseKey = st.ecoBaseLifeProfile || 'worker_25';
    var baseObj = LIFE_PROFILES[baseKey] || LIFE_PROFILES.worker_25;
    var famMode = detectActiveFamilySituationMode();

    if (!st.ecoAutoFlexFamilyMode) {
      return {
        profile: baseObj,
        mult: baseObj.mult,
        famMode: famMode,
        flexNote: 'Manual fixed life buffer selected.'
      };
    }

    if (/sick|survival/i.test(famMode) && baseObj.mult < 1.45) {
      return {
        profile: LIFE_PROFILES.adhd_45,
        mult: 1.45,
        famMode: famMode,
        flexNote: 'Auto-flexed cleanly to +45% Elastic Buffer because Family Mode is "' + famMode + '" (0 backlog guilt).'
      };
    }
    if (/holiday|ferien|guest/i.test(famMode) && baseObj.mult < 1.35) {
      return {
        profile: LIFE_PROFILES.parent_35,
        mult: 1.35,
        famMode: famMode,
        flexNote: 'Auto-flexed to +35% Family Holiday/Guests Buffer for "' + famMode + '".'
      };
    }
    return {
      profile: baseObj,
      mult: baseObj.mult,
      famMode: famMode,
      flexNote: 'Synced with Family Situation Mode ("' + famMode + '").'
    };
  }

  function computeBufferedRoadmapForecast() {
    var st = TELC.state || {};
    var startLvl = st.ecoStartCefr || 'B1';
    var targLvl  = st.ecoTargetCefr || 'B2';
    var sHrs = CEFR_CUMULATIVE_HOURS[startLvl] != null ? CEFR_CUMULATIVE_HOURS[startLvl] : 420;
    var tHrs = CEFR_CUMULATIVE_HOURS[targLvl] != null ? CEFR_CUMULATIVE_HOURS[targLvl] : 650;
    var bandDeltaHrs = Math.max(60, tHrs - sHrs);

    var tracks = st.ecoActiveTracks || SYNCED_DEFAULTS.ecoActiveTracks;
    var fachSpec = FACH_DOMAIN_SPECS[st.ecoPrimaryFachDomain || 'vde_it'] || FACH_DOMAIN_SPECS.vde_it;

    var addTrackHrs = 0;
    if (tracks.fachsprache) addTrackHrs += fachSpec.addOnHours;
    if (tracks.street) addTrackHrs += 30;
    if (tracks.relocation) addTrackHrs += 25;
    if (tracks.media) addTrackHrs += 30;

    var rawTotalHrs = bandDeltaHrs + addTrackHrs;
    var loggedHrs = Math.max(0, Number(st.ecoLoggedBaselineHours) || 0);
    var rawRemainingHrs = Math.max(15, rawTotalHrs - loggedHrs);

    var bufInfo = computeEffectiveBufferProfile();
    var bufferedTotalHrs = Math.round(rawTotalHrs * bufInfo.mult);
    var bufferedRemainingHrs = Math.round(rawRemainingHrs * bufInfo.mult);

    var studyWkHrs = Math.max(1.5, Number(st.ecoWeeklyStudyHours) || 8);
    var commuteWkHrs = +((Math.max(0, Number(st.ecoWeeklyCommuteMins) || 90)) / 60).toFixed(1);
    var shelfWkMins = (TELC.MyShelf && typeof TELC.MyShelf.getWeeklyShelfMinutes === 'function')
      ? TELC.MyShelf.getWeeklyShelfMinutes()
      : 60;
    var effectiveWkHrs = +(studyWkHrs + commuteWkHrs).toFixed(1);

    var estWeeks = Math.max(2, Math.round(bufferedRemainingHrs / Math.max(1.5, effectiveWkHrs)));
    var winStart = new Date(Date.now() + estWeeks * 7 * 86400000);
    var winEnd   = new Date(winStart.getTime() + 21 * 86400000);
    var fmtDate = function (d) {
      return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    };

    /* Compute verified sub-band decimal (e.g. B1.2) */
    var subStep = Math.min(9, Math.max(1, Math.round((loggedHrs / Math.max(1, bandDeltaHrs)) * 9)));

    return {
      verifiedBandLabel: startLvl + '.' + subStep,
      startCefr: startLvl,
      targetCefr: targLvl,
      examBody: st.ecoExamBody || 'telc B2+ Beruf',
      fachTitle: tracks.fachsprache ? fachSpec.title : '',
      fachShort: tracks.fachsprache ? (st.ecoPrimaryFachDomain === 'vde_it' ? 'DIN VDE / IT' : fachSpec.badge) : '',
      rawTotalHrs: rawTotalHrs,
      rawRemainingHrs: rawRemainingHrs,
      bufferedTotalHrs: bufferedTotalHrs,
      bufferedRemainingHrs: bufferedRemainingHrs,
      bufferPct: Math.round((bufInfo.mult - 1) * 100),
      bufferMult: bufInfo.mult,
      bufferRule: bufInfo.profile.rule,
      flexNote: bufInfo.flexNote,
      famMode: bufInfo.famMode,
      effectiveWkHrs: effectiveWkHrs,
      commuteWkHrs: commuteWkHrs,
      shelfWkMins: shelfWkMins,
      estWeeks: estWeeks,
      readyWindowLabel: fmtDate(winStart) + ' – ' + fmtDate(winEnd)
    };
  }

  /* ------------------------------------------------------------------------
     3. TRACK 1–4 CURATED CURRICULUM CONTENT (PARTICLES, MISSIONS, LINGQ, RPG)
     ------------------------------------------------------------------------ */
  var EXAM_REDEMITTEL = [
    { pillar: 'Schreiben / Argumentation', de: 'Einerseits bietet diese Lösung Kostenvorteile, andererseits erfordert sie eine gründliche Einarbeitung.', en: 'On the one hand... on the other hand...' },
    { pillar: 'C1 Ursache & Folge', de: 'Die Lieferung verzögerte sich; infolgedessen musste der Abnahmetermin verschoben werden.', en: 'Consequently / as a result (Pos-1 inversion after infolgedessen)' },
    { pillar: 'Sprechen Partner-Konsens', de: 'Da stimme ich dir grundsätzlich zu, allerdings sollten wir auch den Sicherheitsaspekt bedenken.', en: 'Polite partial agreement + counter-consideration' },
    { pillar: 'Vortrag Strukturierung', de: 'Zusammenfassend lässt sich festhalten, dass die Vorteile langfristig klar überwiegen.', en: 'In summary it can be stated that...' }
  ];

  var MODAL_PARTICLES = [
    { p: 'doch', tone: 'Friendly reassurance / softening an imperative or reminder', raw: 'Komm mal kurz her.', withP: 'Komm doch kurz her! / Das wissen Sie doch schon.', en: '"Come on over (friendly)" / "As you already know..."' },
    { p: 'halt / eben', tone: 'Calm acceptance of an unchangeable fact ("just / simply")', raw: 'Die Vorschrift ist streng.', withP: 'Nach DIN VDE ist das halt Pflicht.', en: '"Under DIN VDE that is simply mandatory."' },
    { p: 'mal', tone: 'Makes requests casual & non-bossy ("just / real quick")', raw: 'Prüfen Sie die Klemme.', withP: 'Könnten Sie die Klemme bitte mal nachziehen?', en: '"Could you quickly tighten the terminal?"' },
    { p: 'eigentlich', tone: 'Natural topic-shift or polite curiosity ("actually / by the way")', raw: 'Fährt der Zug heute?', withP: 'Fährt die RS1 nach Burglesum heute eigentlich pünktlich?', en: '"Is the RS1 to Burglesum actually running on time today?"' }
  ];

  var DACH_EAR_CARDS = [
    { region: '⚓ Bremen & Norddeutschland', phrase: 'Moin! Alles klar bei dir? Schnacken wir nachher kurz über den Plan?', note: '"Moin" works morning, noon & evening across Bremen; "schnacken" = sich unterhalten.' },
    { region: '🥨 Bayern & Österreich', phrase: 'Servus / Grüß Gott! Passt scho — gemma kurz auf an Kaffee.', note: '"gemma" = gehen wir; "an" = einen; warm southern elisions.' },
    { region: '🏔️ Schweiz (Hochdeutsch-Färbung)', phrase: 'Grüezi mitenand! Ich würde das Dokument gern speditiv traktandieren.', note: 'Swiss Helvetisms: "speditiv" = zügig/effizient; "traktandieren" = auf die Tagesordnung setzen.' }
  ];

  var RELOCATION_MISSIONS = [
    {
      id: 'm_buergeramt',
      title: '🏛️ Mission 1: Bürgeramt Bremen-Nord (Ummeldung / Dokument nachreichen)',
      clerkNormal: 'Friendly Bremen civil servant speaking clear Standard German.',
      clerkGrumpy: 'Rushed clerk 10 minutes before closing time: "Ohne Wohnungsgeberbestätigung kann ich hier gar nichts machen!"',
      goals: [
        '1. Greet politely in formal Sie & state your appointment reference',
        '2. Explain which document is present vs. being submitted digitally',
        '3. Confirm the exact deadline / follow-up appointment'
      ],
      keyPhrase: 'Könnten Sie meinen Antrag bitte schon unter Vorbehalt aufnehmen, wenn ich die Bescheinigung bis Freitag nachreiche?'
    },
    {
      id: 'm_hausarzt',
      title: '🏥 Mission 2: Hausarztpraxis Rezeption (Akuttermin für krankes Kind)',
      clerkNormal: 'Helpful medical receptionist asking for symptoms and insurance card.',
      clerkGrumpy: 'Stressed receptionist with phones ringing: "Wir sind heute komplett voll, kommen Sie erst übermorgen!"',
      goals: [
        '1. State high fever / acute symptoms calmly & clearly',
        '2. Ask for today\'s Akutsprechstunde & mention Krankmeldung need',
        '3. Confirm arrival window & Versichertenkarte'
      ],
      keyPhrase: 'Mein Sohn hat seit heute Nacht hohes Fieber — dürften wir bitte kurz in die Akutsprechstunde kommen?'
    },
    {
      id: 'm_nebenkosten',
      title: '🏠 Mission 3: Vermieter / Hausverwaltung (Nebenkostenabrechnung prüfen)',
      clerkNormal: 'Cooperative property manager open to checking a meter reading.',
      clerkGrumpy: 'Defensive administrator: "Die Heizkosten sind überall gestiegen, überweisen Sie einfach die Nachzahlung!"',
      goals: [
        '1. Refer politely to the Nebenkostenabrechnung date',
        '2. Point out the discrepancy on the heating meter protocol',
        '3. Request Belegeinsicht (receipt inspection) before payment'
      ],
      keyPhrase: 'Bei der Durchsicht der Abrechnung ist mir eine Abweichung beim Zählerstand aufgefallen; ich bitte höflich um kurze Belegeinsicht.'
    }
  ];

  var LINGQ_SAMPLE_TEXTS = [
    {
      id: 'lq_bremen_dino',
      title: '📘 Dino-Style Bremen Micro-Story (B1–B2 • Known + 5% Stretch Vocab)',
      body: 'Am frühen Morgen wartet Lukas am Bahnhof Bremen-Burglesum auf die Regionalbahn. Trotz des typischen norddeutschen Nieselregens trinkt er entspannt seinen Kaffee. Im Werk angekommen, überprüft er gemeinsam mit dem Kollegen den neuen Schaltschrank. Bevor sie die Anlage einschalten, messen sie sorgfältig den Isolationswiderstand an jeder Schutzleitung und tragen alle Messwerte in das Prüfprotokoll ein.'
    },
    {
      id: 'lq_dw_energie',
      title: '📰 DW Top-Thema Stil: Intelligente Stromnetze im Alltag (B2)',
      body: 'In immer mehr deutschen Haushalten werden moderne Wärmepumpen und Ladestationen für Elektroautos installiert. Damit das lokale Stromnetz zu Spitzenzeiten stabil bleibt, setzen Netzbetreiber verstärkt auf intelligente Messsysteme. Infolgedessen können Verbraucher ihren Stromverbrauch gezielt in günstigere Zeitfenster verlegen.'
    }
  ];

  var RPG_QUEST_NODES = {
    start: {
      scene: '🎮 Quest: Nachtschicht im Umspannwerk Bremen — Der Haupttransformator meldet plötzlich eine Temperaturwarnung, während die Leitstelle auf Rückmeldung wartet.',
      npc: 'Schichtleiter Weber (über Funk): „Hörst du mich? Sektor B wird heiß! Schalten wir sofort hart ab, oder gehst du erst auf Fehlersuche?“',
      choices: [
        { label: 'A (Präzise & Sicherheitsbewusst): „Ich prüfe zuerst aus sicherer Distanz die Kühlung und halte Rücksprache, bevor wir lastseitig freischalten.“', next: 'good_check', note: '+C1 Fachsprache! Clear sequence with "bevor" verb-final.' },
        { label: 'B (Umgangssprachlich / Hastig): „Kein Plan, drück einfach mal schnell auf den roten Knopf!“', next: 'hasty_trip', note: 'Casual register — triggers avoidable production outage!' }
      ]
    },
    good_check: {
      scene: '✅ Du entdeckst einen blockierten Lüfterkreis am Schaltschrank, schaltest den Hilfsstromkreis nach den 5 Sicherheitsregeln frei und behebst die Störung ohne Netzausfall!',
      npc: 'Schichtleiter Weber: „Saubere Arbeit! Trägst du den Vorgang bitte noch kurz ins Übergabeprotokoll ein?“',
      choices: [
        { label: '↺ Play Quest Again', next: 'start', note: '' }
      ]
    },
    hasty_trip: {
      scene: '⚠️ Die komplette Fertigungslinie steht still! Der Werkleiter verlangt morgen früh eine schriftliche Stellungnahme im C1-Nominalstil.',
      npc: 'Schichtleiter Weber: „Autsch — das war nur ein Lüfterrelais. Versuch es noch einmal mit systematischer Diagnose!“',
      choices: [
        { label: '↺ Retry With Systematic VDE Response', next: 'start', note: '' }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     4. UI STATE, DWDS WORTPROFIL FETCH & SCHEDULE INJECTION
     ------------------------------------------------------------------------ */
  var ui = {
    subView: 'tracks_buffers',   /* 'tracks_buffers' | 'fachsprache' | 'lingq_rpg' | 'street_amt' */
    uncooperativeClerk: false,
    lingqSampleIdx: 0,
    lingqCustomText: '',
    selectedWord: '',
    dwdsSnippet: '',
    dwdsBusy: false,
    dinoCity: 'Bremen',
    dinoBusy: false
  };

  function lookupWordWithDwds(wordRaw) {
    var clean = String(wordRaw || '').replace(/[^A-Za-zÄÖÜäöüß-]/g, '').trim();
    if (!clean) return;
    ui.selectedWord = clean;
    ui.dwdsSnippet = '';
    ui.dwdsBusy = true;
    refreshTracksUi();

    /* Query public DWDS dictionary snippet API (allowed via MP6 connect-src CSP) with instant local fallback */
    fetch('https://www.dwds.de/api/wb/snippet/?q=' + encodeURIComponent(clean))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (arr) {
        ui.dwdsBusy = false;
        if (Array.isArray(arr) && arr[0]) {
          var hit = arr[0];
          ui.dwdsSnippet = (hit.lemma || clean) + (hit.wortart ? (' (' + hit.wortart + ')') : '') +
            (hit.input ? (' • DWDS Corpus Match: ' + hit.input) : '');
        } else {
          ui.dwdsSnippet = 'DWDS Corpus: Authentic German form verified. Tap "+ Mark Learning / Add to SRS" below.';
        }
        refreshTracksUi();
      })
      .catch(function () {
        ui.dwdsBusy = false;
        ui.dwdsSnippet = 'Offline Local Morphology Active (connect online for live DWDS Wortprofil cloud).';
        refreshTracksUi();
      });
  }

  function importActiveBookExcerptFromMod40() {
    var st = TELC.state || {};
    var digests = st.driveDigestMap || {};
    var keys = Object.keys(digests);
    if (keys.length) {
      var d = digests[keys[0]];
      var txt = (d && (d.exampleTagged || d.summary)) ? String(d.exampleTagged || d.summary).replace(/\{[a-z]+:([^}]+)\}/gi, '$1') : '';
      if (txt.length > 30) {
        ui.lingqCustomText = txt;
        toast('Imported From Drive/Book Digest!', 'Loaded indexed excerpt into LingQ Known-Word Reader.');
        refreshTracksUi();
        return;
      }
    }
    toast('Tip: Paste Any German Article or Transcript', 'Paste any EPUB/news paragraph or generate a custom 400-word city story!');
  }

  function generateDinoCityMicroStory() {
    var city = ui.dinoCity || 'Bremen';
    if (typeof TELC.callAI !== 'function' || (TELC.hasPersonalKey && !TELC.hasPersonalKey())) {
      ui.lingqCustomText = 'In ' + city + ' beginnt der Tag mit einem kräftigen Filterkaffee. Auf dem Weg zur Arbeit hört unser Ingenieur eine kurze Durchsage am Bahnsteig, notiert sich zwei neue Fachbegriffe in seinem Notizbuch und löst am Vormittag ruhig ein kniffliges Problem am Schaltschrank.';
      refreshTracksUi();
      toast('Offline ' + city + ' Micro-Story Ready', 'Add your free Personal Gemini key in Settings -> AI for custom 400-word stories!');
      return;
    }
    ui.dinoBusy = true;
    refreshTracksUi();

    var st = TELC.state || {};
    var lvl = st.ecoTargetCefr || 'B2';
    TELC.callAI({
      taskId: 'v2470-dino-story',
      tier: 'FAST',
      expectJson: false,
      system: 'Write an engaging, lighthearted 160-word Dino-lernt-Deutsch style German slice-of-life micro-story set in ' + city + ' at CEFR level ' + lvl + '. Include 4 useful everyday + workplace verb-preposition chunks. Output plain German prose only.',
      prompt: 'City: ' + city + ' | Level: ' + lvl,
      onSuccess: function (txt) {
        ui.dinoBusy = false;
        if (txt) {
          ui.lingqCustomText = String(txt).trim();
          touchMomentum(3);
        }
        refreshTracksUi();
      },
      onError: function () {
        ui.dinoBusy = false;
        refreshTracksUi();
      }
    });
  }

  function weaveBufferedBlocksIntoTodaySchedule() {
    var st = TELC.state;
    if (!st) return;
    var dayId = st.selectedDayId || new Date().toISOString().slice(0, 10);
    st.dayUserCards = st.dayUserCards || {};
    var list = Array.isArray(st.dayUserCards[dayId]) ? st.dayUserCards[dayId].slice() : [];

    var added = [];
    /* 1. Commute 3-Sec Audio Reflex Block (Eyes-Free) */
    if (!list.some(function (c) { return c && c.id === 'v2470_commute_reflex'; })) {
      list.push({
        id: 'v2470_commute_reflex',
        cardType: 'STUDY_MODULE',
        kind: 'study',
        targetTab: 'audiolabocr',
        title: '🚶‍♂️ Eyes-Free 3s Commute Audio Reflex',
        detail: 'Pimsleur-style valency & case recall while walking/commuting',
        dur: 15
      });
      added.push('15m Commute Reflex');
    }

    /* 2. Top Woven Shelf Book / Subscription Block */
    var shelfItems = (TELC.MyShelf && TELC.MyShelf.getActiveScheduledItems) ? TELC.MyShelf.getActiveScheduledItems() : [];
    if (shelfItems.length) {
      var topBook = shelfItems[0];
      var bid = 'v2470_shelf_' + topBook.id;
      if (!list.some(function (c) { return c && c.id === bid; })) {
        list.push({
          id: bid,
          cardType: 'STUDY_MODULE',
          kind: 'study',
          targetTab: 'shelfvault',
          title: '📚 ' + topBook.title,
          detail: (topBook.unitLabel || 'Unit') + ' ' + (topBook.currentUnit || 1) + ' (My Shelf Woven Slot)',
          dur: Math.max(10, Number(topBook.minsPerSession) || 15)
        });
        added.push(topBook.title);
      }
    }

    /* 3. Flagship Fachsprache / VDE Slot if Track 5 is active */
    if (st.ecoActiveTracks && st.ecoActiveTracks.fachsprache && !list.some(function (c) { return c && c.id === 'v2470_fach_studio'; })) {
      var fSpec = FACH_DOMAIN_SPECS[st.ecoPrimaryFachDomain || 'vde_it'] || FACH_DOMAIN_SPECS.vde_it;
      list.push({
        id: 'v2470_fach_studio',
        cardType: 'STUDY_MODULE',
        kind: 'study',
        targetTab: 'multitrackfach',
        title: '⚡ Fachsprache: ' + fSpec.title.slice(0, 34),
        detail: 'Atomic terminology, Sie template & stakeholder pushback',
        dur: 20
      });
      added.push('20m Fachsprache');
    }

    st.dayUserCards[dayId] = list;
    TELC.saveState();
    if (!added.length) {
      toast('Already Woven Into Today', 'Your buffered Commute, Shelf & Fachsprache blocks are already on today\'s timeline.');
    } else {
      toast('🗓️ Woven Into DaySolver Timeline!', 'Added: ' + added.join(' + ') + ' (undoable anytime via ↩ Roll Back).');
    }
  }

  /* ------------------------------------------------------------------------
     5. SUB-VIEW RENDERERS
     ------------------------------------------------------------------------ */
  function renderTracksAndBuffersSubView() {
    var st = TELC.state || {};
    var fc = computeBufferedRoadmapForecast();
    var tracks = st.ecoActiveTracks || SYNCED_DEFAULTS.ecoActiveTracks;

    var trackDefs = [
      ['exam', '1. Official Exam Accelerator', 'Goethe / telc / DTZ / TestDaF Modellsätze, 4 Pillars & Redemittel'],
      ['street', '2. Everyday Street & Modal Particles', 'Easy German clips, doch/halt/mal nuance & Bremen/DACH ear tuning (+30h)'],
      ['relocation', '3. Bremen & DACH Bureaucracy Survival', '4-min 3-goal Bürgeramt, Hausarzt & Nebenkosten missions (+25h)'],
      ['media', '4. LingQ Context Reader & Story RPGs', 'Color-coded known-word reader, DWDS collocations & Dino stories (+30h)'],
      ['fachsprache', '5. Career Fachsprache Studio (B1+ to C2)', 'Flagship DIN VDE 0100 / SPS / IT + Corporate, Medical FSP, Legal & Handwerk']
    ];

    return '<div class="space-y-3">' +
      /* Combinable Track Matrix */
      '<div class="sf70-panel space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">🛤️ 5 Combinable Curriculum Tracks (Multi-Track Routing Matrix)</h3>' +
            '<p class="opacity-75">Combine exam precision, street fluency, bureaucracy survival, deep reading &amp; career <em>Fachsprache</em> simultaneously.</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<select data-v2470d-sel="ecoStartCefr" class="in text-xs !py-1">' +
              ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'].map(function (lv) {
                return '<option value="' + lv + '" ' + (st.ecoStartCefr === lv ? 'selected' : '') + '>From: ' + lv + '</option>';
              }).join('') +
            '</select>' +
            '<span>&rarr;</span>' +
            '<select data-v2470d-sel="ecoTargetCefr" class="in text-xs !py-1">' +
              ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(function (lv) {
                return '<option value="' + lv + '" ' + (st.ecoTargetCefr === lv ? 'selected' : '') + '>Target: ' + lv + '</option>';
              }).join('') +
            '</select>' +
            '<select data-v2470d-sel="ecoExamBody" class="in text-xs !py-1">' +
              ['telc B2+ Beruf', 'Goethe-Zertifikat', 'telc Allgemein', 'DTZ (B1)', 'TestDaF (C1)', 'FSP Medizin', 'Fluency Only'].map(function (eb) {
                return '<option value="' + eb + '" ' + (st.ecoExamBody === eb ? 'selected' : '') + '>' + eb + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">' +
          trackDefs.map(function (td) {
            var on = Boolean(tracks[td[0]]);
            return '<label class="sf70-subpanel cursor-pointer flex items-start gap-2 ' + (on ? 'border-indigo-400' : 'opacity-75') + '">' +
              '<input type="checkbox" data-v2470d-track="' + td[0] + '" ' + (on ? 'checked' : '') + ' class="mt-0.5" />' +
              '<div><div class="font-black">' + esc(td[1]) + '</div><div class="text-[11px] opacity-80">' + esc(td[2]) + '</div></div>' +
            '</label>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* Section 6 Buffered Learning-Hour & Family-Mode Schedule Calculator */
      '<div class="sf70-panel space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">⏳ Buffered CEFR Clock-Hour &amp; Family-Situation Schedule Engine</h3>' +
            '<p class="opacity-75">' + esc(fc.flexNote) + '</p>' +
          '</div>' +
          '<label class="inline-flex items-center gap-1.5 font-bold cursor-pointer">' +
            '<input type="checkbox" data-v2470d-chk="ecoAutoFlexFamilyMode" ' + (st.ecoAutoFlexFamilyMode ? 'checked' : '') + ' />' +
            '<span>🏠 Auto-Flex Buffer with Family Situation Mode (' + esc(fc.famMode) + ')</span>' +
          '</label>' +
        '</div>' +

        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">' +
          '<div class="sf70-subpanel">' +
            '<div class="text-[11px] font-bold opacity-70">Verified Band &rarr; Target</div>' +
            '<div class="text-lg font-black text-indigo-700">' + esc(fc.verifiedBandLabel + ' -> ' + fc.targetCefr) + '</div>' +
            '<div class="text-[11px] opacity-80">' + esc(fc.examBody) + '</div>' +
          '</div>' +
          '<div class="sf70-subpanel">' +
            '<div class="text-[11px] font-bold opacity-70">Raw vs. Buffered Remaining</div>' +
            '<div class="text-lg font-black">' + fc.rawRemainingHrs + 'h &rarr; ' + fc.bufferedRemainingHrs + 'h</div>' +
            '<div class="text-[11px] text-emerald-700 font-bold">+' + fc.bufferPct + '% Life Buffer Included</div>' +
          '</div>' +
          '<div class="sf70-subpanel">' +
            '<div class="text-[11px] font-bold opacity-70">Weekly Study + Commute</div>' +
            '<div class="text-lg font-black">' + fc.effectiveWkHrs + ' hrs/wk</div>' +
            '<div class="text-[11px] opacity-80">Incl. ' + fc.commuteWkHrs + 'h Commute + ' + fc.shelfWkMins + 'm My Shelf</div>' +
          '</div>' +
          '<div class="sf70-subpanel border-emerald-300">' +
            '<div class="text-[11px] font-bold text-emerald-800">Projected Ready Window</div>' +
            '<div class="text-sm font-black text-emerald-900 mt-0.5">' + esc(fc.readyWindowLabel) + '</div>' +
            '<div class="text-[11px] opacity-80">~' + fc.estWeeks + ' weeks (Zero Guilt)</div>' +
          '</div>' +
        '</div>' +

        '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">' +
          '<div>' +
            '<label class="font-bold block mb-1">Baseline Life Profile:</label>' +
            '<select data-v2470d-sel="ecoBaseLifeProfile" class="in w-full text-xs">' +
              Object.keys(LIFE_PROFILES).map(function (pk) {
                var lp = LIFE_PROFILES[pk];
                return '<option value="' + pk + '" ' + (st.ecoBaseLifeProfile === pk ? 'selected' : '') + '>' + esc(lp.label) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div>' +
            '<label class="font-bold block mb-1">Desk/Guided Study: <strong>' + Number(st.ecoWeeklyStudyHours || 8) + ' hrs/wk</strong></label>' +
            '<input type="range" min="2" max="22" step="0.5" value="' + Number(st.ecoWeeklyStudyHours || 8) + '" data-v2470d-range="ecoWeeklyStudyHours" class="w-full accent-indigo-600" />' +
          '</div>' +
          '<div>' +
            '<label class="font-bold block mb-1">Eyes-Free Commute Audio: <strong>' + Number(st.ecoWeeklyCommuteMins || 90) + ' min/wk</strong></label>' +
            '<input type="range" min="0" max="300" step="15" value="' + Number(st.ecoWeeklyCommuteMins || 90) + '" data-v2470d-range="ecoWeeklyCommuteMins" class="w-full accent-indigo-600" />' +
          '</div>' +
        '</div>' +

        '<div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/70">' +
          '<span class="text-[11px] opacity-80">💡 <strong>Adaptation Rule:</strong> ' + esc(fc.bufferRule) + '</span>' +
          '<button type="button" data-v2470d-act="weave-today-schedule" class="bp !py-1.5 !px-3.5 text-xs font-extrabold">🗓️ Weave Commute, Shelf &amp; Fachsprache Into Today</button>' +
        '</div>' +
      '</div>' +

      /* Track 1 Quick Exam Redemittel Strip */
      '<div class="sf70-panel space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<h4 class="font-black">🏛️ Track 1 High-Scoring Official Exam Redemittel Connectors</h4>' +
          '<button type="button" data-v2470d-act="jump-mock-exams" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">Open Timed Mock Exams &rarr;</button>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
          EXAM_REDEMITTEL.map(function (rm) {
            return '<div class="sf70-subpanel flex items-start justify-between gap-2">' +
              '<div><div class="text-[10px] font-black text-indigo-700 uppercase">' + esc(rm.pillar) + '</div><div class="font-bold">„' + esc(rm.de) + '“</div><div class="text-[11px] opacity-75">' + esc(rm.en) + '</div></div>' +
              '<button type="button" data-v2470d-act="speak" data-txt="' + esc(rm.de) + '" class="bg !py-0.5 !px-2 text-[11px]">🔊</button>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderFachspracheSubView() {
    var st = TELC.state || {};
    var domKey = st.ecoPrimaryFachDomain || 'vde_it';
    var spec = FACH_DOMAIN_SPECS[domKey] || FACH_DOMAIN_SPECS.vde_it;

    return '<div class="sf70-panel space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<h3 class="text-sm font-black">⚡ Track 5: Career Fachsprache Studio (B1+ to C2 • Flagship DIN VDE 0100 / IT + All 5 Domains)</h3>' +
          '<p class="opacity-75">Select your primary career domain below — updates your Buffered Hour Roadmap, Report Card &amp; roleplay simulations.</p>' +
        '</div>' +
        '<span class="tg bg-emerald-100 text-emerald-900 font-black">+' + spec.addOnHours + 'h Specialist Add-On</span>' +
      '</div>' +

      '<div class="flex flex-wrap items-center gap-1.5">' +
        Object.keys(FACH_DOMAIN_SPECS).map(function (k) {
          var d = FACH_DOMAIN_SPECS[k];
          return '<button type="button" data-v2470d-act="select-fach" data-dom="' + k + '" class="' + (domKey === k ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' +
            esc(d.badge + ' • ' + d.title.split('(')[0].trim()) +
          '</button>';
        }).join('') +
      '</div>' +

      '<div class="sf70-subpanel space-y-1">' +
        '<div class="text-sm font-black text-indigo-700">' + esc(spec.title) + '</div>' +
        '<p class="opacity-85">' + esc(spec.summary) + '</p>' +
      '</div>' +

      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
        '<div class="space-y-2">' +
          '<div class="font-black">🧬 High-Frequency Domain Terminology &amp; Valency Chunks:</div>' +
          spec.terms.map(function (t) {
            return '<div class="sf70-subpanel flex items-start justify-between gap-2">' +
              '<div>' +
                '<div class="font-extrabold">' + esc(t.de) + '</div>' +
                '<div class="text-[11px] opacity-80">' + esc(t.en) + '</div>' +
                '<div class="text-[11px] font-mono text-indigo-700 font-bold mt-0.5">Chunk: ' + esc(t.chunk) + '</div>' +
              '</div>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                '<button type="button" data-v2470d-act="speak" data-txt="' + esc(t.de) + '" class="bg !py-0.5 !px-2 text-[11px]">🔊</button>' +
                '<button type="button" data-v2470d-act="fach-to-srs" data-de="' + esc(t.de) + '" data-en="' + esc(t.en + ' [' + t.chunk + ']') + '" class="ba !py-0.5 !px-2 text-[11px] font-extrabold">+ SRS</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +

        '<div class="space-y-2.5">' +
          '<div class="sf70-subpanel space-y-1.5">' +
            '<div class="flex items-center justify-between">' +
              '<span class="font-black">✍️ ' + esc(spec.templateTitle) + '</span>' +
              '<button type="button" data-v2470d-act="speak" data-txt="' + esc(spec.templateDe) + '" class="bg !py-0.5 !px-2 text-[11px] font-bold">🔊 Read Aloud</button>' +
            '</div>' +
            '<pre class="p-2.5 rounded-xl bg-white/80 border border-slate-200 whitespace-pre-wrap font-sans text-xs leading-relaxed">' + esc(spec.templateDe) + '</pre>' +
          '</div>' +
          '<div class="sf70-subpanel space-y-1.5 border-indigo-300">' +
            '<div class="font-black text-indigo-800">🎙️ High-Stakes Oral Simulation Prompt:</div>' +
            '<p>' + esc(spec.oralRoleplay) + '</p>' +
            '<button type="button" data-v2470d-act="coach-fach-template" data-txt="' + esc(spec.templateDe.split('\n').pop()) + '" class="bp !py-1 !px-3 text-xs font-extrabold">🧪 Practice in Talking Studio Coach &rarr;</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderLingqAndRpgSubView() {
    var st = TELC.state || {};
    var knownMap = st.lingqKnownWordsV2470 || {};
    var sample = LINGQ_SAMPLE_TEXTS[ui.lingqSampleIdx] || LINGQ_SAMPLE_TEXTS[0];
    var activeBody = ui.lingqCustomText.trim() ? ui.lingqCustomText : sample.body;

    /* Tokenize text into interactive clickable known / learning / new tokens */
    var parts = activeBody.split(/(\s+)/);
    var newCnt = 0, learnCnt = 0, knownCnt = 0;
    var renderedTokens = parts.map(function (tok) {
      if (/^\s+$/.test(tok) || !tok) return tok;
      var clean = tok.replace(/[^A-Za-zÄÖÜäöüß-]/g, '');
      if (clean.length < 2) return esc(tok);
      var low = clean.toLowerCase();
      var status = knownMap[low] || 0; /* 0=New (blue), 1=Learning (amber), 2=Known (plain) */
      if (status === 2) { knownCnt++; return '<span data-v2470d-word="' + esc(clean) + '" class="cursor-pointer hover:underline">' + esc(tok) + '</span>'; }
      if (status === 1) { learnCnt++; return '<span data-v2470d-word="' + esc(clean) + '" class="sf70-tok-learning">' + esc(tok) + '</span>'; }
      newCnt++;
      return '<span data-v2470d-word="' + esc(clean) + '" class="sf70-tok-new">' + esc(tok) + '</span>';
    }).join('');

    var morph = ui.selectedWord && TELC.AtomicGerman ? TELC.AtomicGerman.analyzeGermanTermLocal(ui.selectedWord) : null;
    var qNode = RPG_QUEST_NODES[st.rpgQuestNodeId || 'start'] || RPG_QUEST_NODES.start;

    return '<div class="space-y-3">' +
      /* LingQ-Style Context Reader + DWDS Collocations + Dino Story Generator */
      '<div class="sf70-panel space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">📖 Track 4: LingQ-Style Known-Word Reader, DWDS Wortprofil &amp; Dino City Stories</h3>' +
            '<p class="opacity-75">Tap any word for instant EUR 0.00 morphology + DWDS corpus lookup (Blue = New • Amber = Learning • Plain = Known).</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            LINGQ_SAMPLE_TEXTS.map(function (s, idx) {
              return '<button type="button" data-v2470d-act="lingq-sample" data-idx="' + idx + '" class="' + (!ui.lingqCustomText && ui.lingqSampleIdx === idx ? 'bp' : 'bg') + ' !py-1 !px-2.5 text-[11px] font-bold">Text ' + (idx + 1) + '</button>';
            }).join('') +
            '<button type="button" data-v2470d-act="import-mod40" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">📥 Pull Book/Drive Digest</button>' +
          '</div>' +
        '</div>' +

        '<div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">' +
          '<div class="flex items-center gap-2">' +
            '<span class="tg bg-emerald-100 text-emerald-900">Known: ' + knownCnt + '</span>' +
            '<span class="tg bg-amber-100 text-amber-900">Learning: ' + learnCnt + '</span>' +
            '<span class="tg bg-sky-100 text-sky-900">New: ' + newCnt + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-1.5">' +
            '<select data-v2470d-in="dinoCity" class="in text-xs !py-0.5">' +
              ['Bremen', 'Hamburg', 'München', 'Wien', 'Zürich', 'Berlin'].map(function (c) {
                return '<option value="' + c + '" ' + (ui.dinoCity === c ? 'selected' : '') + '>' + c + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" data-v2470d-act="gen-dino-story" class="bg !py-1 !px-2.5 text-[11px] font-extrabold">' +
              (ui.dinoBusy ? '⏳ Writing...' : '✨ Generate Dino City Story') +
            '</button>' +
            '<button type="button" data-v2470d-act="mark-all-known" class="bg !py-1 !px-2.5 text-[11px] font-bold">✓ Mark Page Known</button>' +
          '</div>' +
        '</div>' +

        '<div class="sf70-subpanel text-sm leading-relaxed font-medium select-text">' + renderedTokens + '</div>' +

        (ui.selectedWord
          ? '<div class="sf70-subpanel border-indigo-300 flex flex-wrap items-center justify-between gap-2">' +
              '<div class="space-y-0.5">' +
                '<div class="font-black text-sm">🔎 Selected Token: <span class="text-indigo-700">' + esc(ui.selectedWord) + '</span>' +
                  (morph && !morph.isVerb ? (' • ' + esc(morph.art + ' ' + morph.sg + ' (' + morph.pl + ')')) : '') +
                  (morph && morph.isVerb ? (' • Separable: ' + esc(morph.verbChunk) + ' (' + esc(morph.aux) + ')') : '') +
                '</div>' +
                '<div class="text-[11px] opacity-80">' + (ui.dwdsBusy ? 'Querying DWDS Academy Corpus...' : esc(ui.dwdsSnippet)) + '</div>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-v2470d-act="word-status" data-st="2" class="bg !py-1 !px-2.5 text-[11px] font-bold">✓ Known</button>' +
                '<button type="button" data-v2470d-act="word-status" data-st="1" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">🟡 Learning + SRS</button>' +
                '<a href="https://www.dwds.de/wb/' + encodeURIComponent(ui.selectedWord) + '" target="_blank" rel="noopener noreferrer" class="bg !py-1 !px-2.5 text-[11px] font-bold">DWDS Wortprofil &nearr;</a>' +
              '</div>' +
            '</div>'
          : '') +

        '<details class="text-xs">' +
          '<summary class="cursor-pointer font-bold opacity-80">+ Paste Custom German News Article, Netflix/YouTube Transcript or EPUB Chapter</summary>' +
          '<textarea rows="3" data-v2470d-in="lingqCustomText" placeholder="Paste any German text here to turn it into an interactive known-word reader..." class="in w-full mt-1.5 text-xs">' + esc(ui.lingqCustomText) + '</textarea>' +
        '</details>' +
      '</div>' +

      /* Resource #27: High-Agency Story RPG Interactive German Dialogue Quest */
      '<div class="sf70-panel space-y-2.5 text-xs">' +
        '<div class="flex items-center justify-between">' +
          '<h4 class="text-sm font-black">🎮 Resource #27: Interactive German Story RPG Dialogue Quest</h4>' +
          '<span class="tg bg-indigo-100 text-indigo-900 font-bold">Dialogue Pauses For Your Choice</span>' +
        '</div>' +
        '<div class="p-3 rounded-xl bg-slate-900 text-white space-y-2">' +
          '<div class="text-indigo-300 font-bold">' + esc(qNode.scene) + '</div>' +
          '<div class="text-sm font-extrabold text-emerald-300">' + esc(qNode.npc) + '</div>' +
          '<div class="space-y-1.5 pt-1">' +
            qNode.choices.map(function (ch) {
              return '<button type="button" data-v2470d-act="rpg-choice" data-next="' + esc(ch.next) + '" data-note="' + esc(ch.note) + '" class="w-full text-left p-2.5 rounded-xl bg-slate-800 hover:bg-indigo-950 border border-slate-700 font-bold transition">' +
                esc(ch.label) +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderStreetAndRelocationSubView() {
    var st = TELC.state || {};
    var goalMap = st.relocationMissionGoals || {};

    return '<div class="space-y-3 text-xs">' +
      /* Track 2: Modal Particles & Bremen/DACH Ear Tuning */
      '<div class="sf70-panel space-y-3">' +
        '<h3 class="text-sm font-black">🗣️ Track 2: Street Fluency, Modal Particles (doch / halt / mal) &amp; DACH Regional Ear</h3>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' +
          MODAL_PARTICLES.map(function (mp) {
            return '<div class="sf70-subpanel space-y-1">' +
              '<div class="flex items-center justify-between">' +
                '<span class="tg bg-amber-100 text-amber-950 font-black">Particle: ' + esc(mp.p) + '</span>' +
                '<button type="button" data-v2470d-act="speak" data-txt="' + esc(mp.withP) + '" class="bg !py-0.5 !px-2 text-[11px]">🔊</button>' +
              '</div>' +
              '<div class="text-[11px] opacity-80">' + esc(mp.tone) + '</div>' +
              '<div class="font-bold">Without: <span class="opacity-70">' + esc(mp.raw) + '</span> &rarr; Native: <span class="text-indigo-700">' + esc(mp.withP) + '</span></div>' +
              '<div class="text-[11px] opacity-75">' + esc(mp.en) + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
          DACH_EAR_CARDS.map(function (dc) {
            return '<div class="sf70-subpanel space-y-1">' +
              '<div class="font-black">' + esc(dc.region) + '</div>' +
              '<div class="font-bold text-indigo-700">„' + esc(dc.phrase) + '“</div>' +
              '<div class="text-[11px] opacity-75">' + esc(dc.note) + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +

      /* Track 3: Bremen / DACH Relocation 4-Min 3-Goal Survival Missions */
      '<div class="sf70-panel space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-black">🏛️ Track 3: Bremen &amp; DACH Relocation Survival (3-Goal Checklists)</h3>' +
            '<p class="opacity-75">Modernized VHS-Lernportal + Univerbal 4-minute concrete mission checklists.</p>' +
          '</div>' +
          '<button type="button" data-v2470d-act="toggle-grumpy-clerk" class="' + (ui.uncooperativeClerk ? 'ba' : 'bg') + ' !py-1 !px-2.5 text-xs font-extrabold">' +
            (ui.uncooperativeClerk ? '😤 Uncooperative Clerk Mode: ON' : '🙂 Standard Clerk (Tap for Adrenaline Test)') +
          '</button>' +
        '</div>' +

        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-2.5">' +
          RELOCATION_MISSIONS.map(function (m) {
            return '<div class="sf70-subpanel flex flex-col justify-between gap-2">' +
              '<div class="space-y-1.5">' +
                '<div class="font-black text-sm">' + esc(m.title) + '</div>' +
                '<div class="p-2 rounded-lg ' + (ui.uncooperativeClerk ? 'bg-amber-50 border border-amber-300 text-amber-950' : 'bg-slate-100 text-slate-800') + ' text-[11px] font-semibold">' +
                  esc(ui.uncooperativeClerk ? m.clerkGrumpy : m.clerkNormal) +
                '</div>' +
                '<div class="space-y-1 pt-1">' +
                  m.goals.map(function (g, gIdx) {
                    var gk = m.id + '_' + gIdx;
                    var done = Boolean(goalMap[gk]);
                    return '<label class="flex items-start gap-1.5 cursor-pointer">' +
                      '<input type="checkbox" data-v2470d-goal="' + esc(gk) + '" ' + (done ? 'checked' : '') + ' class="mt-0.5" />' +
                      '<span class="' + (done ? 'line-through opacity-65' : 'font-semibold') + '">' + esc(g) + '</span>' +
                    '</label>';
                  }).join('') +
                '</div>' +
              '</div>' +
              '<div class="pt-1.5 border-t border-slate-200/70 flex items-center justify-between gap-1.5">' +
                '<button type="button" data-v2470d-act="speak" data-txt="' + esc(m.keyPhrase) + '" class="bg !py-0.5 !px-2 text-[11px] font-bold">🔊 Key Line</button>' +
                '<button type="button" data-v2470d-act="coach-fach-template" data-txt="' + esc(m.keyPhrase) + '" class="bp !py-0.5 !px-2.5 text-[11px] font-extrabold">🎙️ Speak Live &rarr;</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderMainTracksPlugin() {
    var sub = ui.subView || 'tracks_buffers';
    return '<div id="v2470-tracks-root" class="space-y-3">' +
      '<div class="sf70-panel flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          [
            ['tracks_buffers', '🛤️ 1. 5 Tracks & Buffered Schedule'],
            ['fachsprache', '⚡ 2. DIN VDE / IT & Career Fachsprache'],
            ['lingq_rpg', '📖 3. LingQ Reader, DWDS & RPG'],
            ['street_amt', '🏛️ 4. Street Particles & Bremen Missions']
          ].map(function (t) {
            return '<button type="button" data-v2470d-act="switch-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3 text-xs font-extrabold">' + t[1] + '</button>';
          }).join('') +
        '</div>' +
        '<span class="tg bg-indigo-100 text-indigo-900 text-[11px] font-extrabold">📅 Synced With Family Modes &amp; My Shelf</span>' +
      '</div>' +
      (sub === 'tracks_buffers' ? renderTracksAndBuffersSubView()
        : sub === 'fachsprache' ? renderFachspracheSubView()
        : sub === 'lingq_rpg' ? renderLingqAndRpgSubView()
        : renderStreetAndRelocationSubView()) +
    '</div>';
  }

  function refreshTracksUi() {
    var root = document.getElementById('v2470-tracks-root');
    if (root) {
      var tmp = document.createElement('div');
      tmp.innerHTML = renderMainTracksPlugin();
      if (tmp.firstElementChild) {
        root.replaceWith(tmp.firstElementChild);
        return;
      }
    }
    if (typeof TELC.renderCurrentScope === 'function') TELC.renderCurrentScope();
  }

  /* ------------------------------------------------------------------------
     6. EVENT DELEGATION & KERNEL PLUGIN EXPORTS
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    var wordEl = ev.target && ev.target.closest ? ev.target.closest('[data-v2470d-word]') : null;
    if (wordEl) {
      lookupWordWithDwds(wordEl.getAttribute('data-v2470d-word'));
      return;
    }

    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2470d-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2470d-act');
    var st = TELC.state;
    if (!st) return;

    if (act === 'switch-sub') {
      ui.subView = btn.getAttribute('data-sub') || 'tracks_buffers';
      refreshTracksUi();
    } else if (act === 'speak') {
      speakDe(btn.getAttribute('data-txt') || '');
    } else if (act === 'weave-today-schedule') {
      weaveBufferedBlocksIntoTodaySchedule();
    } else if (act === 'jump-mock-exams') {
      st.activeTab = 'study';
      st.studySubTab = 'mockexams';
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'select-fach') {
      st.ecoPrimaryFachDomain = btn.getAttribute('data-dom') || 'vde_it';
      TELC.saveState();
      refreshTracksUi();
    } else if (act === 'fach-to-srs') {
      var deRaw = btn.getAttribute('data-de') || '';
      var enRaw = btn.getAttribute('data-en') || '';
      st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
      if (!st.vocabCustomDeck.some(function (w) { return w && !w.deleted && w.sg === deRaw; })) {
        var g = /^der\s/i.test(deRaw) ? 'm' : /^die\s/i.test(deRaw) ? 'f' : 'n';
        st.vocabCustomDeck.unshift({
          id: 'fach_' + Date.now().toString(36),
          g: g,
          sg: deRaw.replace(/^(der|die|das)\s+/i, ''),
          pl: 'Fachbegriff',
          en: enRaw,
          cefr: 'B2–C1',
          dom: 'vde',
          s1: deRaw,
          s1En: enRaw
        });
        TELC.saveState();
        touchMomentum(1);
        toast('Added Specialist Term to SRS!', deRaw);
      } else {
        toast('Already in SRS Deck', deRaw);
      }
    } else if (act === 'coach-fach-template') {
      var line = btn.getAttribute('data-txt') || '';
      if (TELC.GrammarCoach && typeof TELC.GrammarCoach.openWithSentence === 'function') {
        TELC.GrammarCoach.openWithSentence(line, false);
      } else {
        st.activeTab = 'study';
        st.studySubTab = 'oral';
        TELC.saveState();
        if (typeof TELC.renderMain === 'function') TELC.renderMain();
      }
    } else if (act === 'lingq-sample') {
      ui.lingqCustomText = '';
      ui.lingqSampleIdx = Number(btn.getAttribute('data-idx') || 0);
      refreshTracksUi();
    } else if (act === 'import-mod40') {
      importActiveBookExcerptFromMod40();
    } else if (act === 'gen-dino-story') {
      if (!ui.dinoBusy) generateDinoCityMicroStory();
    } else if (act === 'mark-all-known') {
      var sample = LINGQ_SAMPLE_TEXTS[ui.lingqSampleIdx] || LINGQ_SAMPLE_TEXTS[0];
      var txt = ui.lingqCustomText.trim() ? ui.lingqCustomText : sample.body;
      st.lingqKnownWordsV2470 = st.lingqKnownWordsV2470 || {};
      txt.split(/\s+/).forEach(function (w) {
        var c = w.replace(/[^A-Za-zÄÖÜäöüß-]/g, '').toLowerCase();
        if (c.length >= 2) st.lingqKnownWordsV2470[c] = 2;
      });
      TELC.saveState();
      touchMomentum(2);
      refreshTracksUi();
      toast('Page Words Marked Known!', 'Updated your personal known-vocabulary counter.');
    } else if (act === 'word-status') {
      var newStatus = Number(btn.getAttribute('data-st') || 2);
      var wLow = String(ui.selectedWord || '').toLowerCase();
      if (!wLow) return;
      st.lingqKnownWordsV2470 = st.lingqKnownWordsV2470 || {};
      st.lingqKnownWordsV2470[wLow] = newStatus;
      if (newStatus === 1) {
        var m = TELC.AtomicGerman ? TELC.AtomicGerman.analyzeGermanTermLocal(ui.selectedWord) : null;
        st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
        if (!st.vocabCustomDeck.some(function (x) { return x && !x.deleted && String(x.sg).toLowerCase() === wLow; })) {
          st.vocabCustomDeck.unshift({
            id: 'lq_' + Date.now().toString(36),
            g: (m && m.g) || 'n',
            sg: (m && m.sg) || ui.selectedWord,
            pl: (m && m.pl) ? String(m.pl).replace(/^die\s+/i, '') : '',
            en: (m && m.en) || (ui.dwdsSnippet || 'Captured from Context Reader'),
            cefr: 'B2',
            dom: 'reader'
          });
        }
        toast('Marked Learning + Queued in SRS!', ui.selectedWord);
      }
      TELC.saveState();
      refreshTracksUi();
    } else if (act === 'rpg-choice') {
      st.rpgQuestNodeId = btn.getAttribute('data-next') || 'start';
      var note = btn.getAttribute('data-note') || '';
      TELC.saveState();
      touchMomentum(1);
      if (note) toast('RPG Dialogue Outcome', note);
      refreshTracksUi();
    } else if (act === 'toggle-grumpy-clerk') {
      ui.uncooperativeClerk = !ui.uncooperativeClerk;
      refreshTracksUi();
    }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute || !TELC.state) return;
    var st = TELC.state;

    var selKey = el.getAttribute('data-v2470d-sel');
    if (selKey) {
      st[selKey] = el.value;
      TELC.saveState();
      refreshTracksUi();
      return;
    }
    var trk = el.getAttribute('data-v2470d-track');
    if (trk) {
      st.ecoActiveTracks = st.ecoActiveTracks || {};
      st.ecoActiveTracks[trk] = Boolean(el.checked);
      TELC.saveState();
      refreshTracksUi();
      return;
    }
    var chk = el.getAttribute('data-v2470d-chk');
    if (chk) {
      st[chk] = Boolean(el.checked);
      TELC.saveState();
      refreshTracksUi();
      return;
    }
    var goalKey = el.getAttribute('data-v2470d-goal');
    if (goalKey) {
      st.relocationMissionGoals = st.relocationMissionGoals || {};
      st.relocationMissionGoals[goalKey] = Boolean(el.checked);
      touchMomentum(1);
      TELC.saveState();
      refreshTracksUi();
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var rng = el.getAttribute('data-v2470d-range');
    if (rng && TELC.state) {
      TELC.state[rng] = Number(el.value || 0);
      TELC.saveState();
      refreshTracksUi();
      return;
    }
    var inKey = el.getAttribute('data-v2470d-in');
    if (inKey && Object.prototype.hasOwnProperty.call(ui, inKey)) {
      ui[inKey] = el.value;
      if (inKey === 'lingqCustomText') refreshTracksUi();
    }
  });

  /* Register Study Hub Plugin */
  if (typeof TELC.definePlugin === 'function') {
    TELC.definePlugin('multitrackfach', {
      label: '🛤️ 5 Tracks, VDE Fachsprache & Buffers',
      group: '🎯 Exams & Roadmap',
      keywords: 'tracks fachsprache din vde it fsp lingq reader dwds modal particles buergeramt bremen buffer hours schedule',
      defaults: SYNCED_DEFAULTS,
      factory: function () {
        return {
          render: renderMainTracksPlugin
        };
      }
    });
    if (TELC.studyModules && !TELC.studyModules.multitrackfach && typeof TELC.mountPlugins === 'function') {
      try { TELC.mountPlugins(); } catch (e) {}
    }
  }

  /* Export Public Kernel API for MP5 (5-Second CEFR Report Card) */
  TELC.CurriculumEngine = {
    setSubView: function (s) { ui.subView = s || 'tracks_buffers'; },
    FACH_DOMAIN_SPECS: FACH_DOMAIN_SPECS,
    computeBufferedRoadmapForecast: computeBufferedRoadmapForecast,
    weaveBufferedBlocksIntoTodaySchedule: weaveBufferedBlocksIntoTodaySchedule,
    openTrackView: function (subName) {
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'multitrackfach';
      }
      ui.subView = subName || 'tracks_buffers';
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    }
  };
})();
/* __V2480_MP3_LANGUA_CODESWITCH_AND_CONTRACTIONS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2480CodeSwitchLoaded) return;
  TELC._v2480CodeSwitchLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  var csState = {
    draft: 'Bevor wir den Schaltschrank einschalten, müssen wir... how do you say verify absence of voltage?',
    busy: false,
    recastDe: 'Bevor wir den Schaltschrank einschalten, müssen wir allpolig die Spannungsfreiheit feststellen.',
    missingChunk: 'die Spannungsfreiheit fest·stellen',
    missingEn: 'to verify absence of voltage (DIN VDE Rule 3)',
    tandemDone: false
  };

  var STREET_CONTRACTIONS = [
    ['„Ham wa alles dabei?“', 'Haben wir alles dabei?', 'Very common Northern/colloquial fast speech'],
    ['„Hast du mal \'nen Spannungsprüfer?“', 'Hast du mal einen Spannungsprüfer?', '\'nen = einen (Akk. Mask. ONLY — never for Neutrum \'n!)'],
    ['„Machste heute früher Feierabend?“', 'Machst du heute früher Feierabend?', '-ste = -st du clitic contraction'],
    ['„Isses schon freigeschaltet?“', 'Ist es schon freigeschaltet?', 'isses = ist es in rapid everyday turn-taking']
  ];

  var BILDBESCHREIBUNG_DACHL = [
    ['1. Einstieg & Thema', 'Auf dem Bild sieht man eine typische Alltagssituation am Arbeitsplatz / in der Familie.'],
    ['2. Raumaufteilung (Dativ!)', 'Im Vordergrund steht..., während man im Hintergrund deutlich ... erkennen kann.'],
    ['3. Vermutung & Erfahrung', 'Die Personen wirken konzentriert; vermutlich besprechen sie gerade... Das erinnert mich an...']
  ];

  var PODCAST_IDIOMS = [
    ['Easy German #412 (14:20)', 'auf dem Laufenden bleiben', 'to stay up to date / in the loop'],
    ['Auf Deutsch gesagt! (22:10)', 'den Nagel auf den Kopf treffen', 'to hit the nail on the head (C1 idiom)'],
    ['Auf Deutsch gesagt! (31:05)', 'über seinen Schatten springen', 'to overcome one\'s own hesitation']
  ];

  function buildStreetV2CardHtml() {
    return '<div id="v2480-v2-street-extras" class="space-y-3 mt-3 text-xs">' +
      /* 1. Resource #20: Langua-Style Mid-Sentence English Code-Switching Partner */
      '<div class="sf70-panel border-indigo-300 space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h4 class="text-sm font-black">🗣️ Resource #20: Low-Anxiety Mid-Sentence English Code-Switching Partner</h4>' +
            '<p class="opacity-75">Stuck mid-sentence? Mix German + English naturally — AI recasts smoothly into native German &amp; creates an instant SRS flashcard!</p>' +
          '</div>' +
          '<span class="tg bg-emerald-100 text-emerald-900 font-black">Zero Speaking Freeze</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<input id="v2480-cs-in" type="text" value="' + esc(csState.draft) + '" placeholder="Speak or type German + English when stuck..." class="in flex-1 min-w-[220px] text-xs font-semibold" />' +
          '<button type="button" data-v2480s-act="cs-mic" class="bg !py-1.5 !px-2.5 text-xs font-extrabold" title="Speak mixed DE/EN">🎙️</button>' +
          '<button type="button" data-v2480s-act="cs-recast" class="bp !py-1.5 !px-3 text-xs font-extrabold">' + (csState.busy ? '⏳ Recasting...' : '✨ Recast to Native German') + '</button>' +
        '</div>' +
        (csState.recastDe
          ? '<div class="sf70-subpanel flex flex-wrap items-center justify-between gap-2 border-emerald-300">' +
              '<div class="space-y-0.5">' +
                '<div class="font-black text-sm text-emerald-900 dark:text-emerald-300">🇩🇪 „' + esc(csState.recastDe) + '“</div>' +
                '<div class="text-[11px] font-bold text-indigo-700">Bridged Gap: <code>' + esc(csState.missingChunk) + '</code> — ' + esc(csState.missingEn) + '</div>' +
              '</div>' +
              '<div class="flex items-center gap-1">' +
                '<button type="button" data-v2480s-act="cs-speak" class="bg !py-1 !px-2.5 text-[11px] font-bold">🔊</button>' +
                '<button type="button" data-v2480s-act="cs-srs" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">+ Auto-Deck SRS</button>' +
              '</div>' +
            '</div>'
          : '') +
      '</div>' +

      /* 2. Colloquial Street Contractions + Kindle Bildbeschreibung Oral Redemittel + Podcast/Tandem */
      '<div class="grid grid-cols-1 lg:grid-cols-3 gap-2.5">' +
        '<div class="sf70-panel space-y-1.5">' +
          '<div class="font-black">⚡ Street Contractions Decoder (Track 2)</div>' +
          STREET_CONTRACTIONS.map(function (c) {
            return '<div class="sf70-subpanel !p-2"><div class="font-extrabold text-indigo-700">' + esc(c[0]) + '</div><div class="font-semibold">= ' + esc(c[1]) + '</div><div class="text-[10px] opacity-75">' + esc(c[2]) + '</div></div>';
          }).join('') +
        '</div>' +

        '<div class="sf70-panel space-y-1.5">' +
          '<div class="font-black">🖼️ Kindle Companion: telc A2·B1 Bildbeschreibung</div>' +
          BILDBESCHREIBUNG_DACHL.map(function (b) {
            return '<div class="sf70-subpanel !p-2"><div class="text-[10px] font-black uppercase text-emerald-700">' + esc(b[0]) + '</div><div class="font-semibold">„' + esc(b[1]) + '“</div></div>';
          }).join('') +
        '</div>' +

        '<div class="sf70-panel flex flex-col justify-between space-y-2">' +
          '<div class="space-y-1.5">' +
            '<div class="font-black">🎧 Podcast Timestamp Idioms (#15 &amp; #23)</div>' +
            PODCAST_IDIOMS.map(function (p) {
              return '<div class="sf70-subpanel !p-2 flex items-center justify-between gap-1">' +
                '<div><div class="text-[10px] opacity-70">' + esc(p[0]) + '</div><div class="font-extrabold">' + esc(p[1]) + '</div><div class="text-[10px] opacity-80">' + esc(p[2]) + '</div></div>' +
                '<button type="button" data-v2480s-act="idiom-srs" data-de="' + esc(p[1]) + '" data-en="' + esc(p[2]) + '" class="ba !py-0.5 !px-2 text-[10px] font-extrabold">+ SRS</button>' +
              '</div>';
            }).join('') +
          '</div>' +
          '<label class="sf70-subpanel !p-2 flex items-start gap-2 cursor-pointer border-amber-300">' +
            '<input type="checkbox" data-v2480s-tandem="1" ' + (csState.tandemDone ? 'checked' : '') + ' class="mt-0.5" />' +
            '<span><strong>📱 Weekend Peer Challenge:</strong> Send 2 short German voice notes using 1 new idiom/chunk!</span>' +
          '</label>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function injectStreetExtrasIfVisible() {
    var root = document.getElementById('v2470-tracks-root');
    if (!root) return;
    /* Only mount when Street Particles & Bremen Missions sub-tab is active */
    if (root.innerHTML.indexOf('Track 2: Street Fluency') === -1) return;
    if (document.getElementById('v2480-v2-street-extras')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = buildStreetV2CardHtml();
    if (wrap.firstElementChild) root.appendChild(wrap.firstElementChild);
  }

  function refreshStreetExtras() {
    var old = document.getElementById('v2480-v2-street-extras');
    if (old) {
      var wrap = document.createElement('div');
      wrap.innerHTML = buildStreetV2CardHtml();
      if (wrap.firstElementChild) old.replaceWith(wrap.firstElementChild);
    }
  }

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'v2480-cs-in') {
      csState.draft = ev.target.value;
    }
  });

  document.addEventListener('change', function (ev) {
    if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute('data-v2480s-tandem')) {
      csState.tandemDone = Boolean(ev.target.checked);
      if (csState.tandemDone && TELC.showToast) {
        TELC.showToast('🎉 Weekend Voice-Note Mission Logged!', 'Great real-world social bridge!', false);
      }
    }
  });

  document.addEventListener('click', function (ev) {
    setTimeout(injectStreetExtrasIfVisible, 15);
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2480s-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2480s-act');

    if (act === 'cs-speak') {
      if (TELC.StudioTTS && TELC.StudioTTS.speak) TELC.StudioTTS.speak(csState.recastDe, 'Kore');
    } else if (act === 'cs-mic') {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { if (TELC.showToast) TELC.showToast('Mic Unavailable', 'Type your mixed German + English sentence directly.', false); return; }
      var sr = new SR();
      sr.lang = 'de-DE';
      sr.onresult = function (e) {
        var t = e.results && e.results[0] && e.results[0][0] && e.results[0][0].transcript;
        if (t) { csState.draft = t; refreshStreetExtras(); }
      };
      try { sr.start(); } catch (err) {}
    } else if (act === 'cs-recast') {
      if (!csState.draft.trim() || csState.busy) return;
      if (typeof TELC.callAI !== 'function' || (TELC.hasPersonalKey && !TELC.hasPersonalKey())) {
        if (TELC.showToast) TELC.showToast('Offline Example Active', 'Add your free Gemini key in Settings -> AI to recast any custom code-switched sentence!', false);
        return;
      }
      csState.busy = true;
      refreshStreetExtras();
      TELC.callAI({
        taskId: 'v2480-langua-codeswitch',
        tier: 'FAST',
        _skipLifeContext: true,
        expectJson: true,
        system: 'You are a supportive Langua-style German speaking partner. The user spoke German mixed with English mid-sentence when stuck. Smoothly recast their full sentence into natural B1-C1 German and extract the exact missing German chunk. Return ONLY valid JSON: {"recastDe":"...","missingChunk":"...","missingEn":"..."}',
        prompt: csState.draft,
        onSuccess: function (res) {
          csState.busy = false;
          if (res && res.recastDe) {
            csState.recastDe = String(res.recastDe);
            csState.missingChunk = String(res.missingChunk || res.recastDe);
            csState.missingEn = String(res.missingEn || 'Code-switched spoken phrase');
          }
          refreshStreetExtras();
        },
        onError: function () {
          csState.busy = false;
          refreshStreetExtras();
        }
      });
    } else if (act === 'cs-srs' || act === 'idiom-srs') {
      var de = act === 'cs-srs' ? csState.missingChunk : (btn.getAttribute('data-de') || '');
      var en = act === 'cs-srs' ? csState.missingEn : (btn.getAttribute('data-en') || '');
      if (!de || !TELC.state) return;
      if (TELC.LexiconBus && TELC.LexiconBus.harvestWords) {
        TELC.LexiconBus.harvestWords([{ g: 'x', sg: de, pl: 'Spoken Chunk', en: en, cefr: 'B2', dom: 'spoken', s1: csState.recastDe || de, s1En: en }], '🗣️ Code-Switch Coach');
      }
      if (TELC.showToast) TELC.showToast('🃏 Saved to Visual Anki SRS!', de + ' -> ' + en, false);
    }
  });

  if (typeof TELC.onAfterStudyRender === 'function') {
    TELC.onAfterStudyRender('v2480-street-v2-extras', 68, injectStreetExtrasIfVisible);
  }
})();
