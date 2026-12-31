/* =====================================================================
   STANDFEST v24.2 DOMAIN MODULE: APP SHELL, CORE DATA & DAILY COMMAND
   (Split cleanly from 03-app-views.js • 8 top-level unit(s))
   ===================================================================== */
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
    /* __V228_MP2_BRIEFE_SYNC__ */
    var WRITE_PROMPTS = [
      { id:'w1',  lvl:'A2·B1 Informal',      title:'Einladung zum Geburtstag + Familienalltag', desc:'Ihr Freund Markus hat Sie und Ihre Familie für Samstag zu seiner Feier eingeladen.', pts:['Herzlichen Dank für die Einladung','Zusagen oder höflich absagen (Prüfung / 5m Baby)','Kurz von Frau und drei Jungen erzählen','Treffen Mitte Januar nach der Prüfung vorschlagen'] },
      { id:'w5',  lvl:'A2·B1 Informal',      title:'Freund um Hilfe beim Möbeltransport bitten', desc:'Sie haben ein neues Kinderbett und ein Regal gekauft und brauchen kurz Hilfe beim Transport.', pts:['Grund des Schreibens & Einkauf nennen','Wann genau Sie Hilfe brauchen (Tag & Uhrzeit)','Wie lange es dauert & was zu tragen ist','Als Dankeschön zum gemeinsamen Abendessen einladen'] },
      { id:'w6',  lvl:'A2·B1 Informal',      title:'Urlaubsbericht & Fotos nach Familienausflug', desc:'Sie waren am Wochenende mit Ihrer Familie unterwegs und schreiben einem guten Freund.', pts:['Wohin Sie gefahren sind & wie das Wetter war','Was Ihren Söhnen besonders gefallen hat','Eine kleine Überraschung oder Planänderung erzählen','Gemeinsames Kaffeetreffen nächste Woche vorschlagen'] },
      { id:'w2',  lvl:'A2·B1 Semi-Formal',   title:'Wichtigen Beratungstermin höflich verschieben', desc:'Sie haben am Donnerstag um 10:00 Uhr einen Termin, können aber familiär nicht kommen.', pts:['Höflich entschuldigen & Termin nennen','Grund kurz erklären','Zwei Ersatztermine nächste Woche vorschlagen','Um kurze Bestätigung bitten (Bescheid geben)'] },
      { id:'w7',  lvl:'A2·B1 Semi-Formal',   title:'Entschuldigung an die Klassenlehrerin (Sohn krank)', desc:'Ihr 8-jähriger Sohn hat Fieber und kann drei Tage nicht am Unterricht teilnehmen.', pts:['Fehlen des Sohnes & voraussichtliche Dauer mitteilen','Kurzen Grund nennen (Arztbesuch / Fieber)','Nach Hausaufgaben und Arbeitsblättern fragen','Anbieten, das ärztliche Attest mitzugeben'] },
      { id:'w8',  lvl:'A2·B1 Semi-Formal',   title:'Nachbarn über Familienfest informieren & einladen', desc:'Am kommenden Samstag feiern Sie zu Hause Geburtstag mit Familie und Kindern.', pts:['Anlass, Datum und Uhrzeit der Feier nennen','Um Verständnis bitten, falls es etwas lauter wird','Die Nachbarn herzlich auf Kaffee & Kuchen einladen','Handynummer für eventuelle Rückfragen angeben'] },
      { id:'w9',  lvl:'B1 Semi-Formal',      title:'Nachbarschaftshilfe im Urlaub (Pakete & Pflanzen)', desc:'Ihre Familie verreist für fünf Tage. Sie bitten Ihre Nachbarin Frau Keller um Unterstützung.', pts:['Reisezeitraum genau nennen','Bitten, Blumen zu gießen und ein Paket anzunehmen','Erklären, wo der Ersatzschlüssel liegt','Sich bedanken und Gegenhilfe anbieten'] },
      { id:'w16', lvl:'B1 Semi-Formal',      title:'Mithilfe beim Schulfest / Sommerfest anbieten', desc:'Die Schule Ihrer Söhne plant ein Sommerfest und sucht Eltern, die helfen.', pts:['Teilnahme der ganzen Familie zusagen','Anbieten, einen Kuchen mitzubringen oder einen Stand zu betreuen','Nach Uhrzeit für den Aufbau fragen','Fragen, ob der Hof mit Kinderwagen gut erreichbar ist'] },
      { id:'w3',  lvl:'B1/B2 Formal Request',title:'Anfrage an Sportverein für Familiensportkurs', desc:'Sie haben eine Anzeige für Sport- und Schwimmkurse gelesen.', pts:['Interesse für sich & ältere Söhne (12 und 8) erklären','Nach Trainingszeiten fragen','Nach Preisen & Familienermäßigung fragen','Fragen, ob ein Probetraining zur Verfügung steht'] },
      { id:'w10', lvl:'B1/B2 Formal Request',title:'Reservierungsanfrage an ein Familienhotel', desc:'Sie planen im Frühjahr vier Übernachtungen mit Ihrer Frau und Ihren drei Kindern.', pts:['Reisedatum und gewünschte Zimmergröße (5 Personen) nennen','Nach einem Babybett und Halbpension fragen','Nach Parkplatz sowie Ausflugsmöglichkeiten bei Regen fragen','Um ein schriftliches Angebot mit Gesamtpreis bitten'] },
      { id:'w13', lvl:'B1/B2 Formal Request',title:'Anfrage zu Weiterbildungs- / B2-Sprachkurs (VHS)', desc:'Nach Ihrer B1-Prüfung möchten Sie einen berufsorientierten B2-Kurs besuchen.', pts:['Aktuelles Sprachniveau und Ihr Lernziel kurz vorstellen','Nach Kurszeiten (vor- oder nachmittags) fragen','Nach Prüfungsgebühren und Fördermöglichkeiten fragen','Fragen, welche Unterlagen für die Anmeldung nötig sind'] },
      { id:'w4',  lvl:'B1/B2 Polite Complaint',title:'Höfliche Beschwerde an Hausverwaltung (Heizung)', desc:'Seit drei Tagen funktioniert die Heizung im Kinderzimmer nicht richtig.', pts:['Problem & Dauer genau beschreiben','Dringlichkeit erklären (Winterkälte & 5m Baby)','Um Handwerkertermin diese Woche bitten','Um rasche Rückmeldung bitten'] },
      { id:'w11', lvl:'B1/B2 Formal Complaint',title:'Reklamation einer Online-Bestellung (Defekte Ware)', desc:'Sie haben online einen Kinderwagen/Haushaltsartikel bestellt, der beschädigt ankam.', pts:['Bestellnummer, Kaufdatum und Produkt nennen','Den genauen Defekt sachlich beschreiben','Um kostenlosen Umtausch oder Rückerstattung bitten','Nach dem Rücksendeetikett (Retourenschein) fragen'] },
      { id:'w12', lvl:'B1 Formal Inquiry',   title:'Verlorener Rucksack im Regionalzug (Fundbüro)', desc:'Gestern haben Sie im Regionalzug nach Bremen eine Tasche liegen lassen.', pts:['Zuglinie, Datum, Uhrzeit und Fahrtrichtung angeben','Aussehen und wichtigen Inhalt der Tasche genau beschreiben','Erklären, warum der Inhalt dringend benötigt wird','Kontaktdaten nennen und um schnelle Nachricht bitten'] },
      { id:'w14', lvl:'B1/B2 Formal Notice', title:'Fristgerechte Kündigung eines Vertrags / Abos', desc:'Sie möchten Ihre Mitgliedschaft oder ein Abonnement fristgerecht beenden.', pts:['Vertrags- bzw. Kundennummer klar angeben','Kündigung zum nächstmöglichen Termin aussprechen','Kurzen Grund nennen und Lastschrifteinzug widerrufen','Um eine schriftliche Kündigungsbestätigung bitten'] },
      { id:'w15', lvl:'B1/B2 Formal Application',title:'Kurzbewerbung / Anfrage zu Stelle oder Praktikum', desc:'Sie haben eine interessante Stellenanzeige gelesen und schreiben an die Personalabteilung.', pts:['Bezug auf die Anzeige und eigene Motivation nennen','Berufserfahrung und Stärken kurz darstellen','Aktuelle Deutschkenntnisse und Verfügbarkeit erwähnen','Um ein persönliches Vorstellungsgespräch bitten'] }
    ];
    /* __V229_MP1_ORAL_BANK__ */
    var ORAL_BANK = TELC.OralBank = {
      levels: {
        'A1':    { id:'A1', label:'telc Deutsch A1', prepMin:0, examMin:15, maxPts:15, passPts:9, reg:'du & Sie', parts:[['teil1','Teil 1: Sich vorstellen, Buchstabieren & Zahlen',3],['teil2','Teil 2: Um Informationen bitten & geben',6],['teil3','Teil 3: Bitten formulieren & reagieren',6]], rules:'Very slow, clear simple A1 everyday sentences. Practice both du and polite Sie. Include spelling a name/street and saying a phone or house number aloud in Teil 1.' },
        'A2-B1': { id:'A2-B1', label:'telc Deutsch A2·B1 (Allgemein)', prepMin:20, examMin:15, maxPts:60, passPts:36, reg:'du (Partner)', parts:[['teil1','Teil 1: Kontaktaufnahme (15P)',15],['teil2','Teil 2: Gespräch über ein Thema (22,5P)',22.5],['teil3','Teil 3: Gemeinsam etwas planen (22,5P)',22.5]], rules:'Official General telc Deutsch A2-B1 scaled exam (NOT DTZ). Clear everyday conversational German bridging A2 and B1: Teil 1 Kontaktaufnahme with partner counter-questions, Teil 2 Gespräch über ein Thema based on a short opinion/topic text, and Teil 3 Gemeinsam etwas planen.' },
        'B1':    { id:'B1', label:'telc Deutsch B1 (Zertifikat Deutsch)', prepMin:20, examMin:15, maxPts:75, passPts:45, reg:'du (Partner)', parts:[['teil1','Teil 1: Kontaktaufnahme (15P)',15],['teil2','Teil 2: Gespräch über ein Thema (30P)',30],['teil3','Teil 3: Gemeinsam eine Aufgabe lösen (30P)',30]], rules:'Natural everyday spoken German ("du" with fellow candidate), spoken Perfekt + modal particles (halt, eigentlich, doch, mal, eben). Teil 2 + Teil 3 carry 60 of the 75 total oral points!' },
        'B2':    { id:'B2', label:'telc Deutsch B2 (Allgemein)', prepMin:20, examMin:16, maxPts:75, passPts:45, reg:'du (Partner)', parts:[['teil1','Teil 1: Präsentation (7 Wahlthemen • 25P)',25],['teil2','Teil 2: Diskussion (25P)',25],['teil3','Teil 3: Problemlösung / Planen (25P)',25]], rules:'Idiomatic, nuanced spoken B2 German with subordinate clauses, modal particles, constructive pushback in Teil 2, and Konjunktiv II polite compromise negotiation in Teil 3.' },
        'C1':    { id:'C1', label:'telc Deutsch C1 / C1 Hochschule', prepMin:20, examMin:16, maxPts:48, passPts:29, reg:'Sie / du', parts:[['teil1','Teil 1: Präsentation & Partner-Zusammenfassung (24P)',24],['teil2','Teil 2: Tiefgehende Diskussion & Stellungnahme (24P)',24]], rules:'Sophisticated yet natural spoken German—precise hedging, effortless connectors, partner summarizes key points and asks probing critical questions.' }
      },
      topics: {
        teil1: [
          { id:'t1_fam', lvls:['A2-B1','B1'], title:'Kontaktaufnahme: Familie, Wohnort & Alltag', cue:'Lernen Sie Ihren Gesprächspartner kennen und stellen Sie natürliche Gegenfragen.', pts:['Name, Wohnort (z. B. Bremen) & Familiensituation','Wie Ihr typischer Tagesablauf aussieht','Freizeit, Sport oder Ausgleich zu Hause','Mindestens 2 natürliche Rückfragen an den Partner'], rm:['Ich lebe mit meiner Frau und unseren drei Jungs in Bremen.','Eigentlich ist bei uns zu Hause immer was los, weil…','Und wie sieht das bei dir aus? Wohnst du schon lange hier?'] },
          { id:'t1_de', lvls:['A2-B1','B1'], title:'Kontaktaufnahme: Deutschlernen, Methoden & Ziele', cue:'Tauschen Sie sich über das Sprachenlernen, Erfahrungen und Ziele nach der Prüfung aus.', pts:['Seit wann und warum Sie intensiv Deutsch lernen','Was Ihnen leichtfällt und was noch schwierig ist','Wie Sie im Alltag üben (Hören, Lesen, Sprechen)','Rückfrage nach den Lernzielen des Partners'], rm:['Zurzeit nehme ich mir bewusst Zeit, um mein Deutsch auf B1 und B2 zu bringen.','Am meisten hilft es mir eigentlich, wenn ich laut spreche.','Wie bereitest du dich denn auf die Prüfung vor?'] },
          { id:'t1_work', lvls:['A2-B1','B1'], title:'Kontaktaufnahme: Beruf, Auszeit & Zukunftspläne', cue:'Sprechen Sie über Arbeit, Ihre aktuelle Situation und Pläne nach der Prüfung.', pts:['Beruflicher Hintergrund & bisherige Aufgaben','Aktuelle Lernphase / Sabbatical & Familienzeit','Pläne für die Zeit nach der telc-Prüfung','Interessierte Rückfrage stellen'], rm:['Im Moment mache ich eine kleine Auszeit, damit ich mich voll auf Deutsch und die Familie konzentrieren kann.','Nach der Prüfung würde ich gern…','Was machst du beruflich, wenn ich fragen darf?'] },
          { id:'t1_reise', lvls:['A2-B1','B1'], title:'Kontaktaufnahme: Reisen, Ausflüge & Erholung', cue:'Unterhalten Sie sich über Urlaube, Wochenendausflüge und Erholung.', pts:['Wohin Sie mit der Familie gern fahren','Was Ihnen im Urlaub wichtig ist (Natur, Ruhe, Kinderprogramm)','Letzter schöner Ausflug in der Umgebung','Gegenfrage nach dem Lieblingsreiseziel'], rm:['Mit drei Kindern machen wir am liebsten Urlaub in der Natur, wo…','Letzten Sommer sind wir zum Beispiel… gefahren.','Bist du eher der Typ für Strandurlaub oder Städtetrips?'] },
          { id:'t1_a1', lvls:['A1'], title:'A1 Teil 1: Sich vorstellen, Buchstabieren & Telefonnummer', cue:'Stellen Sie sich kurz vor. Buchstabieren Sie Ihren Familiennamen/Wohnort und nennen Sie Ihre Handynummer.', pts:['Name, Alter, Herkunftsland & Wohnort','Sprachen, Beruf & Hobbys','Nachnamen oder Straße buchstabieren','Postleitzahl und Handynummer langsam sprechen'], rm:['Hallo, ich heiße… und ich wohne in Bremen.','Ich spreche Englisch und ich lerne Deutsch.','Mein Familienname ist… Ich buchstabiere: … Meine Nummer ist…'] },
          { id:'t1_b2_1', lvls:['B2'], title:'B2 Wahlthema 1: Eine besondere Reise, die Sie gemacht haben', cue:'Halten Sie eine kurze Präsentation (~1,5–2 Min.) über eine prägende Reise und beantworten Sie Partnerfragen.', pts:['Wohin, mit wem und warum genau dieses Ziel?','Was hat diese Reise unvergesslich gemacht?','Gab es eine unerwartete Herausforderung?','Warum würden Sie das Ziel (nicht) weiterempfehlen?'], rm:['Ich möchte dir heute kurz von einer Reise erzählen, die mir besonders im Gedächtnis geblieben ist.','Was mich dabei am meisten beeindruckt hat, war…','Rückblickend würde ich sagen, dass sich die Reise absolut gelohnt hat.'] },
          { id:'t1_b2_2', lvls:['B2'], title:'B2 Wahlthema 2: Eine wichtige Erfahrung oder Entscheidung in Ihrem Leben', cue:'Präsentieren Sie (~1,5–2 Min.) ein wichtiges persönliches Ereignis (z. B. Umzug nach Deutschland, Vatersein, Sabbatical).', pts:['Worum ging es und wie war die Ausgangssituation?','Welche Zweifel oder Hürden gab es anfangs?','Was hat sich dadurch in Ihrem Alltag verändert?','Was haben Sie persönlich daraus gelernt?'], rm:['Heute würde ich gern über eine Entscheidung sprechen, die meinen Alltag stark geprägt hat.','Anfangs war ich ehrlich gesagt unsicher, ob…','Im Nachhinein bin ich total froh darüber, weil…'] },
          { id:'t1_b2_3', lvls:['B2'], title:'B2 Wahlthema 3: Eine Person, die für Sie besonders wichtig ist', cue:'Stellen Sie eine Person vor (~1,5–2 Min.), die Sie beeindruckt oder geprägt hat.', pts:['Wer ist die Person und wie stehen Sie zu ihr?','Welche Eigenschaften schätzen Sie besonders?','Ein konkretes Erlebnis, das diese Stärke zeigt','Welchen Einfluss hat sie auf Ihr heutiges Leben?'], rm:['Wenn ich an eine Person denke, die mich wirklich geprägt hat, fällt mir sofort… ein.','Besonders bewundere ich an ihr, dass sie selbst in stressigen Momenten…','Ohne ihre Unterstützung hätte ich vieles sicher anders gemacht.'] },
          { id:'t1_b2_4', lvls:['B2'], title:'B2 Wahlthema 4: Ein Buch, das Sie gelesen haben', cue:'Präsentieren Sie (~1,5–2 Min.) ein Sachbuch oder einen Roman, der Sie zum Nachdenken gebracht hat.', pts:['Titel, Genre & worum es im Kern geht','Welche Idee oder Figur fanden Sie besonders spannend?','Was hat Ihnen sprachlich oder inhaltlich gefallen?','Für wen lohnt sich dieses Buch?'], rm:['Ich möchte dir heute ein Buch vorstellen, das mich wirklich gefesselt hat.','Im Mittelpunkt steht die Frage, wie…','Besonders lesenswert finde ich es für alle, die…'] },
          { id:'t1_b2_5', lvls:['B2'], title:'B2 Wahlthema 5: Ein Film oder eine Serie, die Sie gesehen haben', cue:'Stellen Sie (~1,5–2 Min.) einen Film vor, der Ihnen in Erinnerung geblieben ist (ohne das Ende zu verraten).', pts:['Handlung & Hauptfiguren kurz skizzieren','Atmosphäre, Musik oder schauspielerische Leistung','Welche Botschaft steckt hinter der Geschichte?','Würden Sie den Film weiterempfehlen?'], rm:['Vor Kurzem habe ich einen Film gesehen, über den ich noch lange nachgedacht habe.','Ohne zu viel zu verraten: Es geht um…','Mich hat vor allem überzeugt, wie realistisch… dargestellt wird.'] },
          { id:'t1_b2_6', lvls:['B2'], title:'B2 Wahlthema 6: Ein Konzert oder Kulturereignis, das Sie besucht haben', cue:'Erzählen Sie (~1,5–2 Min.) von einem besonderen Konzert, Festival, Theater- oder Museumsbesuch.', pts:['Wann, wo und mit wem waren Sie dort?','Wie war die Stimmung vor Ort?','Welcher Moment war das absolute Highlight?','Warum bleibt Ihnen dieses Erlebnis im Kopf?'], rm:['Ich erinnere mich noch total gern an eine Veranstaltung, die ich… besucht habe.','Schon beim Reinkommen war die Atmosphäre außergewöhnlich, weil…','Live vor Ort ist das einfach ein ganz anderes Erlebnis als zu Hause.'] },
          { id:'t1_b2_7', lvls:['B2'], title:'B2 Wahlthema 7: Ein Sportereignis oder sportliches Ziel', cue:'Präsentieren Sie (~1,5–2 Min.) ein spannendes Sportereignis (live/TV) oder eine eigene sportliche Herausforderung.', pts:['Um welche Sportart / welches Ereignis ging es?','Was machte die Spannung oder Herausforderung aus?','Welche Rolle spielt Sport generell in Ihrem Alltag?','Ihr persönliches Fazit'], rm:['Ich habe mich für ein sportliches Erlebnis entschieden, das mich echt begeistert hat.','Was mich daran fasziniert, ist die Mischung aus Disziplin und Teamgeist.','Für mich selbst nehme ich daraus immer viel Motivation fürs eigene Training mit.'] },
          { id:'t1_c1', lvls:['C1'], title:'C1 Teil 1: Leistungsdruck vs. Lebensqualität in der modernen Arbeitswelt', cue:'Halten Sie einen strukturierten 2–3-minütigen Kurzvortrag; Ihr Partner fasst zusammen und hakt kritisch nach.', pts:['These & gesellschaftliche Relevanz umreißen','Vorteile flexibler Arbeitsmodelle / Auszeiten analysieren','Wirtschaftliche & Karriere-Risiken abwägen','Differenziertes Fazit ziehen'], rm:['Ich möchte der Frage nachgehen, inwieweit flexible Auszeiten heute realistisch sind.','Zwar wird häufig argumentiert, dass…, doch greift diese Sichtweise zu kurz.','Unterm Strich lässt sich festhalten, dass…'] }
        ],
        teil2: [
          { id:'t2_phone', lvls:['A2-B1','B1','B2'], title:'Thema 1: Smartphones & Bildschirmzeit bei Kindern', cue:'„Kinder sollten erst ab 14 Jahren ein eigenes Smartphone besitzen — vorher schadet es nur.“', pts:['Aussage in eigenen Worten aufgreifen','Eigene Erfahrung (z. B. mit 12- und 8-jährigem Sohn)','Vor- und Nachteile (Erreichbarkeit vs. Ablenkung) abwägen','Auf Gegenargumente des Partners eingehen'], rm:['In dem Zitat geht es um die Frage, ab welchem Alter ein Smartphone sinnvoll ist.','Als Vater von drei Jungs erlebe ich das Thema jeden Tag.','Einerseits ist Erreichbarkeit praktisch, andererseits braucht man feste Regeln.'] },
          { id:'t2_shop', lvls:['A2-B1','B1','B2'], title:'Thema 2: Online einkaufen vs. Geschäfte in der Innenstadt', cue:'„Ich bestelle fast alles im Internet. In die Stadt zu fahren kostet nur Zeit und Nerven.“', pts:['Meinung des Sprechers zusammenfassen','Eigenes Einkaufsverhalten im Familienalltag schildern','Vorteile Online (Auswahl, Zeit) vs. Lokal (Beratung, lebendige Stadt)','Partner nach seiner Erfahrung fragen'], rm:['Da ist schon was dran, gerade wenn man mit kleinem Baby wenig Zeit hat.','Trotzdem gehe ich für bestimmte Sachen lieber ins Geschäft, weil…','Wie machst du das denn meistens — bestellst du viel online?'] },
          { id:'t2_sport', lvls:['A2-B1','B1','B2'], title:'Thema 3: Sport zu Hause vs. Fitnessstudio oder Sportverein', cue:'„Ein Fitnessstudio kostet unnötig Geld — man kann sich genauso gut zu Hause fit halten.“', pts:['Standpunkt kurz wiedergeben','Eigene Routine beschreiben (z. B. Crosstrainer & Power Tower zu Hause)','Motivation & Gemeinschaft im Verein dagegenhalten','Eigene Schlussfolgerung formulieren'], rm:['Dem kann ich größtenteils zustimmen, denn ich trainiere selbst zu Hause.','Man spart halt enorm viel Fahrzeit, allerdings fehlt manchmal die Gruppe.','Was liegt dir mehr — alleine trainieren oder im Verein?'] },
          { id:'t2_home', lvls:['B1','B2','C1'], title:'Thema 4: Homeoffice — Segen für Familien oder Dauerstress?', cue:'„Im Homeoffice verschwimmt die Grenze zwischen Beruf und Privatleben völlig.“', pts:['Kernaussage aufgreifen','Chancen für Eltern (Pendelzeit sparen, Flexibilität)','Risiken (ständige Erreichbarkeit, fehlender Austausch)','Bedingungen für gutes Gelingen nennen'], rm:['Ich sehe das ein bisschen differenzierter als in dem Zitat.','Wenn man klare Zeiten vereinbart, überwiegen für Familien oft die Vorteile.','Siehst du da eher die Freiheit oder die Gefahr, nie abzuschalten?'] },
          { id:'t2_urlaub', lvls:['A2-B1','B1'], title:'Thema 5: Urlaub zu Hause („Balkonien“) vs. Fernreisen', cue:'„Man muss im Urlaub nicht weit wegfliegen — zu Hause oder in der Region erholt man sich viel besser.“', pts:['Position zusammenfassen','Eigene Urlaubserfahrungen mit Kindern teilen','Kosten, Umwelt & Reisestress vs. neue Kulturen abwägen','Partnermeinung einholen'], rm:['Gerade mit kleinen Kindern hat Urlaub in der Nähe echt große Vorteile.','Auf der anderen Seite lernt man auf Reisen natürlich ganz neue Perspektiven kennen.','Wie verbringst du deinen Urlaub am liebsten?'] },
          { id:'t2_stadt', lvls:['A2-B1','B1','B2'], title:'Thema 6: Leben im Stadtzentrum vs. ruhig am Stadtrand / auf dem Land', cue:'„Mit Familie gehört man an den grünen Stadtrand — mitten in der Großstadt ist es viel zu hektisch.“', pts:['Aussage einordnen','Eigene Wohnsituation (z. B. ruhiger Stadtteil mit Parks) beschreiben','Kurze Wege & Kultur vs. Platz, Ruhe & Natur vergleichen','Auf Partner eingehen'], rm:['Für uns als fünfköpfige Familie ist ein grüner, ruhiger Stadtteil ideal.','Allerdings verstehe ich jeden, der kurze Wege ohne Auto schätzt.','Wo fühlst du dich denn wohler — mitten im Trubel oder eher ruhig?'] },
          { id:'t2_kochen', lvls:['A2-B1','B1'], title:'Thema 7: Jeden Tag frisch kochen vs. Lieferdienst & Fertiggerichte', cue:'„Nach einem langen Tag habe ich keine Lust zu kochen — Fertiggerichte sparen einfach enorm viel Zeit.“', pts:['Meinung wiedergeben','Wie das Essen in Ihrer Familie organisiert wird','Gesundheit & gemeinsamer Esstisch vs. Zeitersparnis','Kompromiss für stressige Tage vorschlagen'], rm:['Bei uns ist das gemeinsame Abendessen um Viertel nach sechs fast heilig.','Klar, wenn die Nacht mit dem Baby kurz war, muss es auch mal schnell gehen.','Kochst du unter der Woche gern selbst?'] },
          { id:'t2_cash', lvls:['B1','B2','C1'], title:'Thema 8: Bargeld abschaffen — nur noch mit Karte und Handy zahlen?', cue:'„Bargeld ist unpraktisch und veraltet. In anderen Ländern zahlt man längst jedes Brötchen digital.“', pts:['These aufgreifen','Bequemlichkeit & Tempo beim digitalen Zahlen','Datenschutz, Ausfälle & Taschengeld/Überblick bei Kindern','Eigenes Fazit ziehen'], rm:['Im Alltag zahle ich zwar fast alles kontaktlos, aber…','Gerade damit Kinder den Wert von Geld begreifen, finde ich Bargeld noch wichtig.','Wie stehst du dazu — hättest du ein Problem ganz ohne Bargeld?'] },
          { id:'t2_a1', lvls:['A1'], title:'A1 Teil 2: Thema „Einkaufen & Essen“ (Fragen stellen & antworten)', cue:'Stellen Sie Ihrem Partner 3 einfache Fragen zum Thema Einkaufen & Lieblingsessen (Wortkarten: Supermarkt • Wochenende • Obst • kochen) und antworten Sie.', pts:['Wo kaufen Sie am Wochenende ein?','Was essen und kochen Sie gern?','Obst oder Gemüse: Was kaufen Sie oft?'], rm:['Wo kaufst du am Wochenende ein?','Kochst du gern zu Hause?','Ich kaufe oft Obst im Supermarkt.'] }
        ],
        teil3: [
          { id:'t3_ausflug', lvls:['A2-B1','B1','B2'], title:'Planen 1: Gemeinsamer Familienausflug am Wochenende', cue:'Planen Sie gemeinsam einen Tagesausflug für beide Familien — inklusive Plan B bei schlechtem Wetter!', pts:['Wohin? (Park, See, Zoo + überdachte Regen-Alternative)','Wann treffen & welches Verkehrsmittel (Kinderwagen/Auto/Bahn)?','Verpflegung (Picknick mitbringen oder einkehren?)','Wer kümmert sich um was?'], rm:['Hätten wir am Samstag Lust auf einen gemeinsamen Ausflug?','Falls es regnet, könnten wir stattdessen ins Hallenbad oder Museum gehen.','Sollen wir das so festhalten — ich kümmere mich um die Getränke?'] },
          { id:'t3_krank', lvls:['A2-B1','B1'], title:'Planen 2: Kranken Kurskollegen besuchen & im Alltag helfen', cue:'Ein gemeinsamer Freund aus dem Deutschkurs liegt mit Grippe/Beinbruch zu Hause. Organisieren Sie Besuch und Hilfe.', pts:['Wann passt der Besuch am besten?','Wie kommen wir hin?','Was bringen wir mit (Einkauf, Suppe, Kursnotizen)?','Wie teilen wir die Aufgaben fair auf?'], rm:['Hast du schon gehört, dass Markus krank ist? Wir sollten ihm unbedingt helfen.','Bei mir ginge es am Donnerstagvormittag gut — passt dir das auch?','Ich könnte vorher beim Supermarkt vorbeigehen, wenn du die Kursunterlagen mitbringst.'] },
          { id:'t3_abschied', lvls:['A2-B1','B1'], title:'Planen 3: Überraschungs-Abschiedsfest für die Deutschlehrerin', cue:'Ihr Deutschkurs endet nächste Woche. Planen Sie eine kleine Feier und ein gemeinsames Geschenk für die Lehrerin.', pts:['Wann und wo feiern (im Kursraum, Café oder Park)?','Welches Geschenk passt und wie viel Geld sammeln wir ein?','Essen, Getränke & Karte mit Unterschriften','Aufgabenverteilung im Kurs'], rm:['Was hältst du davon, wenn wir pro Person fünf Euro einsammeln?','Eine persönliche Karte mit Fotos vom Kurs fände sie bestimmt toll.','Abgemacht! Dann schreibe ich heute Abend in unsere Kursgruppe.'] },
          { id:'t3_nachbar', lvls:['B1','B2'], title:'Planen 4: Nachbarschaftsfest & Kinder-Flohmarkt im Hof organisieren', cue:'Sie möchten im Frühling ein Nachbarschaftsfest mit kleinem Kinder-Flohmarkt organisieren.', pts:['Termin & Uhrzeit (Rücksicht auf Mittagsruhe / Abend)','Tische, Musik & Kinderprogramm (Spiele / Flohmarktdecken)','Essen & Getränke (Buffet, Grillen, Geschirr)','Einladungszettel & Aufräumen regeln'], rm:['Wenn wir um vierzehn Uhr starten, passt das super für Familien mit kleinen Kindern.','Wäre es nicht einfacher, wenn jeder Nachbar eine Kleinigkeit fürs Buffet mitbringt?','Super, das klingt nach einem runden Plan!'] },
          { id:'t3_umzug', lvls:['A2-B1','B1'], title:'Planen 5: Umzugshilfe & Kinderbetreuung am Samstag koordinieren', cue:'Eine befreundete Familie zieht um. Planen Sie, wer beim Tragen/Transporter hilft und wer die Kinder betreut.', pts:['Uhrzeit & Treffpunkt am Samstagmorgen','Transporter, Werkzeug & Kartons','Kinderbetreuung während des Umzugs sichern','Warme Mahlzeit für alle Helfer organisieren'], rm:['Da wir ein fünf Monate altes Baby haben, könnte meine Frau oder ich die Kinder übernehmen.','Oder ich helfe vormittags drei Stunden beim Tragen und löse sie mittags ab.','Einverstanden, so machen wir das!'] },
          { id:'t3_b2_medien', lvls:['B2','C1'], title:'B2 Problemlösung: Eltern-Informationsabend „Sichere Mediennutzung“', cue:'Organisieren Sie für die Schule Ihrer Kinder einen praxisnahen Infoabend für Eltern und Schüler.', pts:['Format & Referent (Experte, Polizei oder Workshop?)','Termin, Einladung & Kinderbetreuung vor Ort','Finanzierung / kleines Budget der Schule lösen','Nachbereitung & Handout für Familien'], rm:['Ich würde vorschlagen, dass wir keinen trockenen Vortrag machen, sondern interaktive Workshops.','Falls das Budget für einen externen Referenten nicht reicht, könnten wir…','Damit hätten wir einen tragfähigen Kompromiss gefunden.'] },
          { id:'t3_a1', lvls:['A1'], title:'A1 Teil 3: Höfliche Bitten im Alltag formulieren & reagieren', cue:'Formulieren Sie 3 höfliche Bitten (Situationen: Fenster öffnen • Stift leihen • Kinderwagen helfen • Uhrzeit fragen) und reagieren Sie auf Ihren Partner.', pts:['Höflich mit „Könnten Sie bitte…“ / „Kannst du bitte…“ bitten','Positiv reagieren („Ja, gern!“ / „Kein Problem!“)','Einmal höflich ablehnen („Tut mir leid, ich habe leider keinen…“)'], rm:['Könnten Sie mir bitte kurz mit dem Kinderwagen helfen?','Kannst du mir bitte einen Stift geben? — Ja, natürlich, bitte schön!'] }
        ],
        stories: [
          { id:'st_kindle', lvls:['A1','A2-B1','B1','B2','C1'], title:'Optional Bonus: 90s Kindle A2–B1 Story Closed-Book Retell', cue:'Kapitel lesen, Kindle schließen und 90 Sekunden frei im gesprochenen Perfekt nacherzählen!', pts:['Hauptpersonen & Ort kurz nennen','Welches Problem oder welche Überraschung ist passiert?','Wie ist die Geschichte ausgegangen?'], rm:['In dem Kapitel, das ich heute gelesen habe, geht es um…','Plötzlich ist etwas Unerwartetes passiert: …','Am Ende hat sich zum Glück alles geklärt, weil…'] }
        ]
      },
      redemittelSheets: {
        'A1': [
          ['Teil 1: Sich vorstellen, Buchstabieren & Zahlen', [['Hallo, ich heiße … und komme aus …','Greeting & origin'],['Ich wohne jetzt in Bremen.','Stating city'],['Ich bin verheiratet und habe drei Kinder.','Family status'],['Ich buchstabiere meinen Namen: …','Spelling aloud'],['Meine Telefonnummer / Postleitzahl ist …','Saying numbers clearly']]],
          ['Teil 2: Um Informationen bitten & antworten', [['Wo kaufst du am Wochenende ein?','W-question (du)'],['Wann beginnt der Deutschkurs?','Asking about time'],['Kochst du gern am Abend?','Yes/No question'],['Ja, sehr gern. / Nein, nicht so oft.','Natural short reply']]],
          ['Teil 3: Höfliche Bitten & Reaktionen', [['Könnten Sie mir bitte helfen?','Polite formal request (Sie)'],['Kannst du bitte das Fenster aufmachen?','Informal request (du)'],['Ja, natürlich, sehr gern!','Accepting politely'],['Tut mir leid, das geht gerade leider nicht.','Declining politely']]],
          ['Natural Stalling & Partner Recovery', [['Moment bitte, wie heißt das auf Deutsch?','Buying a second to think'],['Können Sie das bitte noch einmal sagen?','Asking partner to repeat']]]
        ],
        'A2-B1': [
          ['Teil 1: Kontaktaufnahme (Gespräch mit Partner)', [['Ich lebe seit … mit meiner Familie in …','Introducing life & home'],['In meiner Freizeit mache ich gern …, weil …','Hobbies with reason'],['Und wie ist das bei dir? Was machst du gern?','Passing the ball naturally'],['Ach echt? Seit wann machst du das schon?','Interested follow-up']]],
          ['Teil 2: Gespräch über ein Thema', [['In dem kurzen Text geht es um das Thema …','Summarizing topic card'],['Die Person meint, dass …','Reporting opinion'],['Bei mir / In unserer Familie ist das ähnlich, denn …','Sharing own experience'],['Ich finde das gut / schwierig, weil …','Giving clear opinion']]],
          ['Teil 3: Gemeinsam etwas planen', [['Wollen wir uns am Samstagvormittag treffen?','Suggesting a time'],['Was hältst du davon, wenn wir … mitbringen?','Proposing an idea'],['Am Samstag klappt es bei mir leider nicht. Geht auch Sonntag?','Negotiating obstacle'],['Super, dann machen wir das genau so!','Reaching clear agreement']]],
          ['Natural Stalling & Cutoff Recovery', [['Lass mich kurz überlegen …','Natural thinking pause'],['Wie sagt man das am besten auf Deutsch?','Word-search rescue'],['Entschuldigung, ich war noch nicht ganz fertig — ich wollte noch sagen, dass …','Recovering after pause']]]
        ],
        'B1': [
          ['Teil 1: Kontaktaufnahme (15 Punkte)', [['Eigentlich ist bei uns zu Hause immer viel los, weil wir drei Jungs haben.','Authentic spoken opener'],['Zurzeit bereite ich mich intensiv auf die B1-Prüfung vor.','Current focus'],['Und wie sieht dein Alltag so aus?','Natural du counter-question'],['Ach so, interessant! Und macht dir das Spaß?','Active listening reaction']]],
          ['Teil 2: Gespräch über ein Thema (30 Punkte!)', [['In dem Beitrag wird die Meinung vertreten, dass …','Summarizing stimulus'],['Aus meiner eigenen Erfahrung als Vater kann ich sagen, dass …','Personal anchor'],['Einerseits ist es total praktisch, andererseits muss man aufpassen, dass …','Weighing pros & cons'],['Da bin ich ehrlich gesagt etwas anderer Meinung, weil …','Polite pushback']]],
          ['Teil 3: Gemeinsam eine Aufgabe lösen (30 Punkte!)', [['Hättest du Lust, das zusammen am Wochenende zu organisieren?','Opening planning'],['Was hältst du davon, wenn ich … übernehme und du …?','Splitting responsibilities'],['Guter Punkt! Falls das Wetter schlecht ist, könnten wir stattdessen …','Solving a complication'],['Alles klar, abgemacht — dann halten wir das so fest!','Closing Einigung']]],
          ['Natural Stalling, Particles & Cutoff Recovery', [['Na ja, das kommt eigentlich ganz darauf an …','Buying thinking time naturally'],['Genau / Stimmt schon / Da hast du recht, aber …','Spoken partner glue'],['Warte kurz, ein Gedanke noch dazu: …','Cutoff recovery']]]
        ],
        'B2': [
          ['Teil 1: Kurzpräsentation — 7 Wahlthemen (25 Punkte)', [['Ich möchte dir heute von … erzählen, weil mich das nachhaltig geprägt hat.','Engaging presentation hook'],['Besonders hervorheben möchte ich dabei, dass …','Highlighting core point'],['Rückblickend lässt sich sagen, dass sich diese Erfahrung absolut gelohnt hat.','Reflective closing'],['Hast du dazu Fragen oder hast du schon mal etwas Ähnliches erlebt?','Inviting partner Q&A']]],
          ['Teil 2: Kontroverse Diskussion (25 Punkte)', [['Der Text wirft die spannende Frage auf, ob …','Framing debate'],['Zwar leuchtet mir dein Argument ein, dennoch darf man nicht übersehen, dass …','Idiomatic B2 counter'],['Meines Erachtens überwiegen langfristig die Vorteile, vorausgesetzt, dass …','Nuanced stance']]],
          ['Teil 3: Problemlösung & Verhandlung (25 Punkte)', [['Wäre es nicht sinnvoller, wenn wir zunächst … klären würden?','Konjunktiv II proposal'],['Da stoßen wir allerdings auf ein praktisches Problem: Was machen wir, falls …?','Addressing obstacle'],['Könnten wir uns als Kompromiss darauf einigen, dass …?','Securing B2 compromise']]],
          ['Spoken Authenticity, Hedging & Cutoff Recovery', [['Ehrlich gesagt bin ich da etwas hin- und hergerissen …','Idiomatic stalling'],['Das ist zwar ein berechtigter Einwand, allerdings …','Smooth turn-taking'],['Lass mich den Gedanken eben noch zu Ende führen: …','Cutoff recovery']]]
        ],
        'C1': [
          ['Teil 1: Analytische Präsentation & Partner-Zusammenfassung', [['Im Folgenden möchte ich der Frage nachgehen, inwieweit …','Analytical framing'],['Wenn ich deine Ausführungen richtig zusammengefasst habe, plädierst du vor allem dafür, dass …','Partner summary'],['Mich würde in diesem Zusammenhang noch interessieren, wie du … einschätzt.','Probing question']]],
          ['Teil 2: Differenzierte Stellungnahme & Debatte', [['So nachvollziehbar diese These auf den ersten Blick scheint, greift sie meines Erachtens zu kurz.','Challenging premise'],['Man muss hier klar zwischen kurzfristigen Effekten und langfristigen Folgen differenzieren.','Nuanced synthesis'],['Unterm Strich läuft es doch auf einen Interessenausgleich zwischen … und … hinaus.','High-level conclusion']]],
          ['Natural Hedging & Turn Recovery', [['Das lässt sich pauschal kaum beantworten, zumal …','Sophisticated thinking time'],['Darf ich den Punkt kurz noch präzisieren, bevor wir weitergehen?','Polite cutoff recovery']]]
        ]
      }
    };
    var ORAL_PROMPTS = ORAL_BANK.topics;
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
      activeTab: 'command', lastPrimaryTab: 'command', studySubTab: 'teachermode', settingsSubTab: 'ai',
      selectedDayId: detectDay(), chimeEnabled: true, geminiKey: '', geminiModel: 'gemini-2.5-flash', aiCoachNote: '',
      dayConfigs: {}, dayBlocksDone: {}, dayBlockOrders: {}, dayBlockOverrides: {}, dayTransitionMin: {}, dayHabits: {}, dayNotes: {},
      phaseChecks: {}, mapDone: {}, mapFlag: {}, sb70Count: 0, sb40Count: 0, storiesCount: 0, smallTalkCount: 0,
      mockScores: { t1:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''}, t2:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''}, t3:{lesen:'',sb:'',hoeren:'',brief:'',oral:'',notes:''} },
      activeSbCat: 'cat1', activeSbLesson: 'l1a', sbLessonDone: {}, sbQuizAnswers: {}, sbClozeAnswers: {}, clozeAiData: null, drillDone: {}, drillTexts: {}, drillsAiCards: null, oralAiPrompt: null,
      activeWritePrompt: 'w1', writeAiPrompt: null, writeDrafts: {}, writeLeitpunkte: {}, savedLetters: [], activeOralCat: 'teil1', activeOralIdx: 0, oralNotes: {}, oralRubric: {},
      oralExamLevel: 'B1', oralBerufMode: false, oralPartner: 'lukas', oralCoachMode: 'flow', oralFeedbackLang: 'en', oralGuidedPrompts: true, oralEarMode: false, oralHandsFree: false, oralStoryOpen: false, oralPrepNotes: {}, oralLiveSession: null, oralCustomRm: {},
      correctionsLog: [], corrFilterSrc: 'All', corrFilterCat: 'All', corrFilterStatus: 'active',
      faithJournal: {}, faithQA: {}, faithQuestionDraft: '', exerciseLogs: {}, exerciseAdvice: {}, familyChecks: {}, familyPersonNotes: {}, familyIdea: {},
      customCartridges: [], cartridgeAnswers: {}
    });

    /* __V239_MP1_NAV7_HOUSEHOLD__ */
    var NAV = [
      { id: 'command', icon: '📅', short: 'Command', label: 'Daily Command' },
      { id: 'faith', icon: '✝️', short: 'Faith', label: 'Faith' },
      { id: 'study', icon: '🎓', short: 'Study', label: 'German Study Hub' },
      { id: 'exercise', icon: '💪', short: 'Fit', label: 'Exercise' },
      { id: 'family', icon: '👨‍👩‍👦‍👦', short: 'Family', label: 'Family' },
      { id: 'household', icon: '🕯️', short: 'Habits', label: 'Household Habits', title: 'Habits of the Household — Faith & Family Formation' },
      { id: 'trips', icon: '🗺️', short: 'Trips', label: 'Trips & Travel' }
    ];
    /* __V234_MP2_STICKY_FLOW_AND_DAY_SETTINGS__ */
    var showFineTune = false, showKeyPlain = false, aiTestMsg = '', redrill = { active: false, ids: [], answers: {}, results: null };
    var v234FlowWasStuck = false, v234DesktopMini = false, v234FlowObserver = null, v234HdrResizeObs = null;
    /* __V235_MP2_LEAN_COMMAND_AND_CARDS__ */
    /* __V235_MP4_SPEAKING_ANKI_LIFE_MOBILE__ */
    var v235CmdUi = { briefOpen: false, rhythmOpen: false, compOpen: false, cardMore: {}, oralCoachOpen: false, famToolsOpen: false, archOpen: false };
    function isPhoneView() {
      return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
    }
    /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
    if (typeof TELC.renderLegend === 'function' && !TELC.renderLegend._v235Compact) {
      var _origRenderLegend = TELC.renderLegend;
      var _compactLegend = function () {
        if (!isPhoneView()) return _origRenderLegend.apply(TELC, arguments);
        return '<div class="cd !py-1.5 !px-2.5 flex items-center justify-between gap-1 text-[10px] font-extrabold">' +
          '<span class="text-slate-500 uppercase tracking-wide">5-Color:</span>' +
          '<div class="flex items-center gap-1">' +
            '<span class="cm">der</span><span class="cf">die</span><span class="cn">das</span><span class="cp">die (Pl)</span><span class="cy">Changed</span>' +
          '</div></div>';
      };
      _compactLegend._v235Compact = true;
      TELC.renderLegend = _compactLegend;
    }

    var PHONE_STUDY_GROUPS = [
      ['👩‍🏫 Head Coach & Exams', ['teachermode', 'roadmap', 'mockexams', 'vgm']],
      ['⚡ Core Builders', ['grammar', 'verbs', 'sentbuilder', 'vocab']],
      ['✍️ Skills, Speaking & Vault', ['lessons', 'cloze', 'drills', 'write', 'oral', 'corrections']]
    ];
    function buildPhoneStudyBarInner(tabs) {
      var st = TELC.state, sch = buildSchedule(curDay());
      var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
      var sbU = (Number(st.sb70Count)||0) + (Number(st.sb40Count)||0);
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      var byId = {}, used = {};
      tabs.forEach(function (t) { byId[t[0]] = t; });
      var groupsHtml = PHONE_STUDY_GROUPS.map(function (grp) {
        var opts = grp[1].filter(function (id) { return Boolean(byId[id]); }).map(function (id) {
          used[id] = 1;
          var item = byId[id];
          return '<option value="' + esc(item[0]) + '" ' + (item[0] === st.studySubTab ? 'selected' : '') + '>' + esc(item[1]) + '</option>';
        }).join('');
        return opts ? ('<optgroup label="' + esc(grp[0]) + '">' + opts + '</optgroup>') : '';
      }).join('');
      var extras = tabs.filter(function (t) { return !used[t[0]]; });
      if (extras.length) {
        groupsHtml += '<optgroup label="📦 Custom &amp; Expansions">' + extras.map(function (item) {
          return '<option value="' + esc(item[0]) + '" ' + (item[0] === st.studySubTab ? 'selected' : '') + '>' + esc(item[1]) + '</option>';
        }).join('') + '</optgroup>';
      }
      return '<div class="flex items-center gap-1.5">' +
          '<select id="v235-phone-study-sel" data-v235-study-sel="1" aria-label="Select German Study Module" class="sl v235-mob-sel flex-1 min-w-0">' + groupsHtml + '</select>' +
          '<button type="button" data-act="v15-open-palette" class="bd !py-2 !px-2.5 !text-xs shrink-0" title="Quick Jump">🔍</button>' +
        '</div>' +
        '<div class="flex items-center justify-between gap-1.5 text-[11px] px-0.5">' +
          '<span class="font-bold text-slate-600 truncate">⏱️ ' + sch.split.total + 'm (' + sch.split.out + '/' + sch.split.rep + '/' + sch.split.inp + ') &bull; 🃏 ' + vMast + ' &bull; 🧩 ' + sbU + '/110</span>' +
          '<button type="button" data-act="study-sub" data-sub="corrections" class="tg shrink-0 ' + (actCorrs ? 'bg-rose-100 text-rose-900 border border-rose-300' : 'bg-emerald-100 text-emerald-900') + '">🔧 ' + actCorrs + ' Vault</button>' +
        '</div>';
    }

    function updateStickyHeaderOffset() {
      var hdr = document.querySelector('header.sticky');
      if (!hdr) return 112;
      var h = Math.ceil(hdr.getBoundingClientRect().height) + 4;
      document.documentElement.style.setProperty('--sf-sticky-top', h + 'px');
      return h;
    }

    function checkV234FlowStuckState() {
      var bar = document.getElementById('v234-sticky-flow');
      var sent = document.getElementById('v234-flow-sentinel');
      if (!bar || !sent) return;
      var topLim = updateStickyHeaderOffset();
      var stuck = sent.getBoundingClientRect().top < (topLim - 1);
      v234FlowWasStuck = stuck;
      bar.classList.toggle('is-stuck', stuck);
    }

    function syncV234StickyFlow() {
      var hdr = document.querySelector('header.sticky');
      if (hdr && !v234HdrResizeObs && typeof ResizeObserver === 'function') {
        v234HdrResizeObs = new ResizeObserver(function () { updateStickyHeaderOffset(); checkV234FlowStuckState(); });
        v234HdrResizeObs.observe(hdr);
      }
      var topLim = updateStickyHeaderOffset();
      if (v234FlowObserver) { try { v234FlowObserver.disconnect(); } catch (e) {} v234FlowObserver = null; }
      var sent = document.getElementById('v234-flow-sentinel');
      var bar = document.getElementById('v234-sticky-flow');
      if (!sent || !bar) return;
      checkV234FlowStuckState();
      if (typeof IntersectionObserver === 'function') {
        v234FlowObserver = new IntersectionObserver(function () {
          checkV234FlowStuckState();
        }, { root: null, threshold: [0, 1], rootMargin: '-' + topLim + 'px 0px 0px 0px' });
        v234FlowObserver.observe(sent);
      }
    }
    window.addEventListener('scroll', function () {
      if (TELC.state && TELC.state.activeTab === 'command') checkV234FlowStuckState();
    }, { passive: true });
    window.addEventListener('resize', function () {
      if (TELC.state && TELC.state.activeTab === 'command') { updateStickyHeaderOffset(); checkV234FlowStuckState(); }
    }, { passive: true });

    function renderMyDaySettingsStudio(d, cfg, meta) {
      var wm = cfg.workMode || 'none';
      var exModes = [
        'Crosstrainer + Power Tower',
        'Power Tower Strength',
        'Family Walk / Bike',
        'Light Mobility / Crosstrainer',
        'Hotel Room Bodyweight & Mobility'
      ];
      if (cfg.exerciseMode && exModes.indexOf(cfg.exerciseMode) === -1) exModes.unshift(cfg.exerciseMode);

      var zone1 = '<div class="v234-zone-card space-y-2">' +
        '<div class="flex items-center justify-between gap-1"><span class="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">1. Day Mode, Wake &amp; Sleep</span>' +
        '<span class="tg bg-indigo-100 text-indigo-900">' + esc(d.shortDate || d.id) + '</span></div>' +
        '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Work / Sabbatical Architecture</label>' +
          '<select data-cfg-workmode="1" class="sl w-full">' +
            '<option value="none" ' + (wm === 'none' ? 'selected' : '') + '>🎓 Sabbatical / Family Day (No Work Shift)</option>' +
            '<option value="work_std" ' + (wm === 'work_std' ? 'selected' : '') + '>💻 Standard Work Day (08:00–17:00)</option>' +
            '<option value="work_commute" ' + (wm === 'work_commute' ? 'selected' : '') + '>🚆 Train Commute + Site Work</option>' +
            '<option value="work_trip" ' + (wm === 'work_trip' ? 'selected' : '') + '>✈️ Business Trip (Dienstreise)</option>' +
          '</select></div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Wake Time</label><input type="time" value="' + esc(cfg.wakeTime || '06:00') + '" data-cfg="wakeTime" class="in font-mono" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Target Sleep</label><input type="time" value="' + esc(cfg.bedTime || '22:15') + '" data-cfg="bedTime" class="in font-mono" /></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-2">' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Breakfast Time</label><input type="time" value="' + esc(cfg.breakfastTime || '06:30') + '" data-cfg="breakfastTime" class="in font-mono" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Breakfast (min)</label><input type="number" min="0" max="90" step="5" value="' + (Number(cfg.breakfastMin) || 30) + '" data-cfg="breakfastMin" class="in" /></div>' +
        '</div></div>';

      var zone2Body = '';
      if (wm === 'work_std') {
        zone2Body = '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Work Start</label><input type="time" value="' + esc(cfg.workStart || '08:00') + '" data-cfg="workStart" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Work End</label><input type="time" value="' + esc(cfg.workEnd || '17:00') + '" data-cfg="workEnd" class="in font-mono" /></div>' +
          '</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Protected Lunch</label><input type="time" value="' + esc(cfg.lunchTime || '12:30') + '" data-cfg="lunchTime" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Lunch (min)</label><input type="number" min="30" max="120" step="5" value="' + (Number(cfg.lunchMin) || 60) + '" data-cfg="lunchMin" class="in" /></div>' +
          '</div>' +
          '<div class="text-[11px] text-slate-500">Splits your shift cleanly into Morning &amp; Afternoon Hard Anchors around Lunch.</div>';
      } else if (wm === 'work_commute') {
        var outTotM = Math.max(30, hm2m(cfg.siteArrive || '07:00') - hm2m(cfg.commuteOutStart || '04:30'));
        var tfM = Math.min(outTotM, Math.max(0, cfg.trainFaithMin !== undefined ? Number(cfg.trainFaithMin) : 30));
        var tdOutM = Math.min(Math.max(0, outTotM - tfM), Math.max(0, cfg.trainOutGermanMin !== undefined ? Number(cfg.trainOutGermanMin) : 60));
        var twOutM = Math.max(0, outTotM - tfM - tdOutM);
        var retTotM = Math.max(30, hm2m(cfg.commuteHomeArrive || '16:30') - hm2m(cfg.siteLeave || '12:30'));
        var tdRetM = Math.min(retTotM, Math.max(0, cfg.trainRetGermanMin !== undefined ? Number(cfg.trainRetGermanMin) : 30));
        var twRetM = Math.max(0, retTotM - tdRetM);
        zone2Body = '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🚆 Outbound Train</label><input type="time" value="' + esc(cfg.commuteOutStart || '04:30') + '" data-cfg="commuteOutStart" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🏭 Site Arrival</label><input type="time" value="' + esc(cfg.siteArrive || '07:00') + '" data-cfg="siteArrive" class="in font-mono" /></div>' +
          '</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🏭 Site Leave (12–13h)</label><input type="time" value="' + esc(cfg.siteLeave || '12:30') + '" data-cfg="siteLeave" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🏡 Home Arrival (16–17h)</label><input type="time" value="' + esc(cfg.commuteHomeArrive || '16:30') + '" data-cfg="commuteHomeArrive" class="in font-mono" /></div>' +
          '</div>' +
          '<div class="p-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 leading-snug">' +
            '<strong>Train Auto-Split:</strong> Out (' + outTotM + 'm) = <strong>' + tfM + 'm</strong> Faith + <strong>' + tdOutM + 'm</strong> DE + <strong>' + twOutM + 'm</strong> Work &bull; Back (' + retTotM + 'm) = <strong>' + twRetM + 'm</strong> Lunch/Work + <strong>' + tdRetM + 'm</strong> Anki.' +
          '</div>';
      } else if (wm === 'work_trip') {
        var isOv = (cfg.tripSubType !== 'sameday');
        zone2Body = '<div class="flex gap-1.5">' +
            '<button type="button" data-act="v234-trip-sub" data-sub="overnight" class="flex-1 !py-1 !px-2 !text-[11px] ' + (isOv ? 'bp' : 'bg') + '">🏨 Overnight Hotel</button>' +
            '<button type="button" data-act="v234-trip-sub" data-sub="sameday" class="flex-1 !py-1 !px-2 !text-[11px] ' + (!isOv ? 'bp' : 'bg') + '">🚄 Same-Day Return</button>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-1.5">' +
            '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Travel Start</label><input type="time" value="' + esc(cfg.tripOutStart || '06:15') + '" data-cfg="tripOutStart" class="in !px-1.5 font-mono" /></div>' +
            '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Plant Start</label><input type="time" value="' + esc(cfg.tripWorkStart || '09:00') + '" data-cfg="tripWorkStart" class="in !px-1.5 font-mono" /></div>' +
            '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Plant End</label><input type="time" value="' + esc(cfg.tripWorkEnd || '17:30') + '" data-cfg="tripWorkEnd" class="in !px-1.5 font-mono" /></div>' +
          '</div>' +
          (isOv
            ? '<div class="grid grid-cols-2 gap-2">' +
                '<div><label class="block text-[11px] font-bold text-teal-800 mb-0.5">📞 Family Call &amp; Devo</label><input type="time" value="' + esc(cfg.tripCallTime || '19:30') + '" data-cfg="tripCallTime" class="in font-mono" /></div>' +
                '<div><label class="block text-[11px] font-bold text-teal-800 mb-0.5">Call Duration (min)</label><input type="number" min="15" max="90" step="5" value="' + (Number(cfg.tripCallMin) || 40) + '" data-cfg="tripCallMin" class="in" /></div>' +
              '</div>'
            : '<div class="grid grid-cols-2 gap-2">' +
                '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Return Depart</label><input type="time" value="' + esc(cfg.tripRetStart || '17:30') + '" data-cfg="tripRetStart" class="in font-mono" /></div>' +
                '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Home Arrival</label><input type="time" value="' + esc(cfg.tripRetEnd || '20:15') + '" data-cfg="tripRetEnd" class="in font-mono" /></div>' +
              '</div>');
      } else {
        zone2Body = '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Midday Lunch</label><input type="time" value="' + esc(cfg.lunchTime || '12:30') + '" data-cfg="lunchTime" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Lunch (min)</label><input type="number" min="20" max="120" step="5" value="' + (Number(cfg.lunchMin) || 45) + '" data-cfg="lunchMin" class="in" /></div>' +
          '</div>' +
          '<div><div class="flex justify-between text-[11px] font-bold text-slate-700"><span>Wife &amp; Boys Presence Budget</span><span class="text-teal-700">' + (Number(cfg.familyMin) || 150) + 'm</span></div>' +
            '<input type="range" min="60" max="360" step="15" value="' + (Number(cfg.familyMin) || 150) + '" data-cfg="familyMin" class="w-full mt-1" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Evening Family Devo Time</label><input type="time" value="' + esc(cfg.famDevoTime || '20:00') + '" data-cfg="famDevoTime" class="in font-mono" /></div>';
      }

      var zone2 = '<div class="v234-zone-card space-y-2">' +
        '<div class="text-[11px] font-extrabold uppercase tracking-wide text-sky-900">' +
          (wm === 'work_std' ? '2. Work Shift &amp; Protected Lunch' : wm === 'work_commute' ? '2. Train Commute &amp; On-Site Legs' : wm === 'work_trip' ? '2. Dienstreise Travel &amp; Family Call' : '2. Sabbatical Meals &amp; Family Rhythm') +
        '</div>' + zone2Body + '</div>';

      var totDeToday = wm === 'work_commute'
        ? ((Number(cfg.trainOutGermanMin != null ? cfg.trainOutGermanMin : 60)) + (Number(cfg.trainRetGermanMin != null ? cfg.trainRetGermanMin : 30)) + (Number(cfg.studyMin) || 0))
        : wm === 'work_trip'
          ? ((Number(cfg.trainOutGermanMin != null ? cfg.trainOutGermanMin : 30)) + (cfg.tripSubType === 'sameday' ? (Number(cfg.trainRetGermanMin) || 0) : 0) + (Number(cfg.studyMin) || 0))
          : (Number(cfg.studyMin) || 0);

      var zone3 = '<div class="v234-zone-card space-y-2">' +
        '<div class="flex items-center justify-between gap-1"><span class="text-[11px] font-extrabold uppercase tracking-wide text-violet-900">3. German C1/Fach, Fitness &amp; Recovery</span>' +
          '<span class="tg bg-indigo-600 text-white">' + totDeToday + 'm DE</span></div>' +
        ((wm === 'work_commute' || wm === 'work_trip')
          ? '<div class="grid ' + (wm === 'work_commute' ? 'grid-cols-3' : 'grid-cols-2') + ' gap-1.5">' +
              (wm === 'work_commute' ? '<div><label class="block text-[10px] font-bold text-amber-900 mb-0.5">Train Faith (m)</label><input type="number" min="0" max="90" step="5" value="' + (cfg.trainFaithMin != null ? cfg.trainFaithMin : 30) + '" data-cfg="trainFaithMin" class="in !px-1.5" /></div>' : '') +
              '<div><label class="block text-[10px] font-bold text-indigo-900 mb-0.5">Out DE (m)</label><input type="number" min="0" max="180" step="5" value="' + (cfg.trainOutGermanMin != null ? cfg.trainOutGermanMin : (wm === 'work_trip' ? 30 : 60)) + '" data-cfg="trainOutGermanMin" class="in !px-1.5" /></div>' +
              '<div><label class="block text-[10px] font-bold text-cyan-900 mb-0.5">Return DE (m)</label><input type="number" min="0" max="120" step="5" value="' + (cfg.trainRetGermanMin != null ? cfg.trainRetGermanMin : (wm === 'work_commute' ? 30 : 0)) + '" data-cfg="trainRetGermanMin" class="in !px-1.5" /></div>' +
            '</div>'
          : '') +
        '<div><div class="flex justify-between text-[11px] font-bold text-slate-700"><span>' + ((wm === 'work_commute' || wm === 'work_trip') ? 'Extra Home / Hotel German' : 'Dedicated German Study') + '</span><span class="text-indigo-700">' + (Number(cfg.studyMin) || 0) + 'm</span></div>' +
          '<input type="range" min="0" max="390" step="15" value="' + (Number(cfg.studyMin) || 0) + '" data-cfg="studyMin" class="w-full mt-1" /></div>' +
        '<div class="grid grid-cols-3 gap-1.5">' +
          '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Ex (min)</label><input type="number" min="0" max="120" step="5" value="' + (Number(cfg.exerciseMin) || 35) + '" data-cfg="exerciseMin" class="in !px-1.5" /></div>' +
          '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Ex Time</label><input type="time" value="' + esc(cfg.exerciseTime || '15:30') + '" data-cfg="exerciseTime" class="in !px-1 font-mono" /></div>' +
          '<div><label class="block text-[10px] font-bold text-slate-600 mb-0.5">Nap (m)</label><input type="number" min="0" max="90" step="5" value="' + (Number(cfg.napMin) || 0) + '" data-cfg="napMin" class="in !px-1.5" /></div>' +
        '</div>' +
        '<div><select data-cfg="exerciseMode" class="sl w-full">' + exModes.map(function (m) {
          return '<option value="' + esc(m) + '" ' + (cfg.exerciseMode === m ? 'selected' : '') + '>' + esc(m) + '</option>';
        }).join('') + '</select></div></div>';

      var zone4 = '<div class="v234-zone-card space-y-2 flex flex-col justify-between">' +
        '<div class="space-y-2">' +
          '<div class="text-[11px] font-extrabold uppercase tracking-wide text-teal-900">4. Sanctuary, Faith &amp; Scenarios</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Protected Wall</label><input type="time" value="' + esc(cfg.dinnerTime || '18:15') + '" data-cfg="dinnerTime" class="in font-mono" /></div>' +
            '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Morning Faith (m)</label><input type="number" min="0" max="90" step="5" value="' + (cfg.bibleMin != null ? cfg.bibleMin : 30) + '" data-cfg="bibleMin" class="in" /></div>' +
          '</div>' +
          '<label class="inline-flex items-center gap-2 text-[11px] font-bold text-slate-700 cursor-pointer pt-0.5">' +
            '<input type="checkbox" data-cfg-bool="anchorMeals" ' + (cfg.anchorMeals !== false ? 'checked' : '') + ' /> Soft-Anchor Meals &amp; Exercise (⚓)' +
          '</label>' +
        '</div>' +
        '<div class="space-y-1.5 pt-2 border-t border-slate-200/80">' +
          '<div class="flex gap-1.5"><input id="v234-scen-name" type="text" placeholder="Custom scenario name..." class="in flex-1" />' +
            '<button type="button" data-act="v234-save-custom-preset" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">💾 Save</button></div>' +
          '<button type="button" data-act="v234-apply-mon-fri" class="bd w-full !py-1.5 !text-[11px]">📅 Apply This Setup to Upcoming Mon–Fri</button>' +
        '</div></div>';

      return '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-2.5 border-t border-slate-200/80 text-xs">' +
        zone1 + zone2 + zone3 + zone4 + '</div>';
    }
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
      if (document.getElementById('sf-global-hdr-timer')) return '';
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
      if (TELC.DaySolver) TELC.DaySolver._mp2ShuffleMounted = true;
      var isPhone = isPhoneView();
      var shufOn = Boolean(TELC.DaySolver && TELC.DaySolver.isShuffleMode && TELC.DaySolver.isShuffleMode());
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

      var firstMovablePending = activeList.filter(function (x) { return !x.isDone && !x.zone && x.cardType !== 'HARD_ANCHOR'; })[0] || null;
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
              '<button type="button" data-act="sched-start-now" data-bid="' + b.id + '" class="bp !py-1 !px-2.5 !text-[11px]">▶ Timer Now</button>' +
              (b.hasOverride ? '<button type="button" data-act="sched-reset-card" data-bid="' + b.id + '" class="bg !py-1 !px-2 !text-[11px]">↺ Reset Card</button>' : '') + '</div></div>';

        var cardLinks = (b.links && b.links.length) ? b.links : (b.jTab && b.jTab !== 'command' ? [{ tab:b.jTab, sub:b.jSub||'', lbl:b.jLbl, uid:b.targetUnitId||'' }] : []);
        if (isPhone) {
          var moreOpen = Boolean(v235CmdUi.cardMore[b.id]);
          var primaryLinks = cardLinks.slice(0, b.id === 'fam_eve_sanctuary' ? 2 : 1);
          var extraLinks = cardLinks.slice(b.id === 'fam_eve_sanctuary' ? 2 : 1);
          var phStatus = dn
            ? '<span class="tg bg-emerald-100 text-emerald-800">✓' + (b.freedMin > 0 ? ' +' + b.freedMin + 'm' : '') + '</span>'
            : (b.isProtectedSanctuary ? '<span class="text-xs" title="Protected Sanctuary">🛡️</span>'
              : b.cardType === 'HARD_ANCHOR' ? '<span class="text-xs" title="Hard Anchor">🔒</span>'
              : b.cardType === 'SOFT_ANCHOR' ? '<span class="text-[11px] font-extrabold text-emerald-700" title="Soft Anchor">⚓</span>'
              : b.splitPart ? '<span class="tg bg-violet-100 text-violet-900">✂️ ' + esc(b.splitPart) + '</span>'
              : b.manualAnchor ? '<span class="text-[11px]" title="Manual Time">✍️</span>' : '');

          var phMoreDrawer = !moreOpen ? '' :
            '<div data-no-drag="1" class="pt-2 border-t border-slate-200/80 space-y-2 text-xs">' +
              '<div class="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-600">' +
                '<span class="tg ' + (bCols[b.col] || 'bg-slate-100') + '">' + esc(b.cat) + ' • ' + b.dur + 'm' + esc(durNote) + '</span>' +
                (b.isRecurring ? '<span class="tg bg-slate-100 text-slate-800">🔁 ' + (b.repeat === 'daily' ? 'Daily' : 'Weekly') + '</span>' : '') +
              '</div>' +
              (b.detail ? '<div class="text-[11px] text-slate-500 leading-snug">' + esc(b.detail) + '</div>' : '') +
              (extraLinks.length ? '<div class="flex flex-wrap gap-1.5">' + extraLinks.map(function (lk) {
                return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700 !border-indigo-200">' + esc(lk.lbl) + '</button>';
              }).join('') + '</div>' : '') +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                (!isDoneList && !dn && !b.isProtectedSanctuary && !b.isFinalCard && b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="v238-start-now-open" data-bid="' + esc(b.id) + '" class="bp !py-1 !px-2.5 !text-[11px] font-extrabold">⏩ Start Now</button>' : '') +
                (!b.isProtectedSanctuary ? '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="' + (editOpen ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">🕒 Time</button>' : '') +
                (!dn && !b.isProtectedSanctuary && !b.isFinalCard && !(b.isUserCard && b.kind === 'appt') ? '<button type="button" data-act="sched-pin" data-bid="' + esc(b.id) + '" class="' + (b.userPinned ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">📌 ' + (b.userPinned ? 'Unpin' : 'Pin') + '</button>' : '') +
                (!isDoneList && !dn && b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="v235-tog-shuffle" class="bg !py-1 !px-2.5 !text-[11px] !border-indigo-300 !text-indigo-900">🔀 Shuffle</button>' : '') +
                (b.isUserCard && (b.kind === 'appt' || b.kind === 'task') && !dn ? '<button type="button" data-act="v227-edit-card" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2.5 !text-[11px]">✏️ Edit</button>' : '') +
                (!dn && !b.isProtectedSanctuary && !b.isFinalCard ? '<button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700">⏭️ ' + (b.isRecurring ? 'Skip Today' : 'Skip') + '</button>' : '') +
                (b.isBonus ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">🗑️</button>' : '') +
              '</div>' +
              scaleRow +
            '</div>';

          return '<div draggable="false" data-hard="' + (b.cardType === 'HARD_ANCHOR' ? '1' : '0') + '" data-done="' + (dn?'1':'0') + '" data-now="' + (b.isNow?'1':'0') + '" data-startmin="' + (b.startMin||0) + '" data-endmin="' + (b.endMin||0) + '" data-bidx="' + idx + '" data-bid="' + esc(b.id) + '" class="sched-card cd !p-2.5 space-y-1.5 ' + cls + '">' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<div class="flex items-center gap-1.5 min-w-0">' +
                '<button type="button" data-act="toggle-block" data-bid="' + esc(b.id) + '" class="w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ' + (dn ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 text-transparent') + '">&check;</button>' +
                '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="sched-time-btn font-mono text-[11px] font-extrabold !py-0.5 !px-2 ' + (editOpen ? 'active' : '') + '">' + b.startHm + '–' + b.endLabel + '</button>' +
                '<span class="tg ' + (bCols[b.col] || 'bg-slate-100') + '">' + b.dur + 'm</span>' +
                (b.isNow ? '<span class="tg bg-indigo-600 text-white">NOW</span>' : '') +
                phStatus +
              '</div>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                (!isDoneList && !dn && meta.isToday && meta.driftMin > 10 && firstMovablePending && firstMovablePending.id === b.id ? '<button type="button" data-act="v238-start-now-open" data-bid="' + esc(b.id) + '" class="ba !py-1 !px-2 !text-[11px]" title="Start Now (Normal Flow or Catch Back)">⏩</button>' : '') +
                '<button type="button" data-act="start-timer" data-dur="' + b.dur + '" data-lbl="' + esc(b.title) + '" class="bd !py-1 !px-2 !text-[11px]" title="Start Focus Timer">▶</button>' +
                '<button type="button" data-act="v235-card-more" data-bid="' + esc(b.id) + '" class="' + (moreOpen ? 'bp' : 'bg') + ' !py-1 !px-2 !text-xs font-black" aria-label="More card options">⋯</button>' +
              '</div>' +
            '</div>' +
            (primaryLinks.length > 1
              ? '<div class="pl-7 space-y-1.5">' +
                  '<div class="text-xs font-extrabold leading-snug ' + (dn ? 'line-through text-slate-400' : 'text-slate-900') + '">' + esc(b.title) + '</div>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' + primaryLinks.map(function (lk) {
                    return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-700 !border-indigo-200">' + esc(lk.lbl) + '</button>';
                  }).join('') + '</div>' +
                '</div>'
              : '<div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pl-7">' +
                  '<div class="text-xs font-extrabold leading-snug flex-1 basis-[58%] min-w-0 ' + (dn ? 'line-through text-slate-400' : 'text-slate-900') + '">' + esc(b.title) + '</div>' +
                  (primaryLinks.length ? '<div class="flex items-center gap-1 shrink-0 ml-auto">' + primaryLinks.map(function (lk) {
                    return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-700 !border-indigo-200">' + esc(lk.lbl) + '</button>';
                  }).join('') + '</div>' : '') +
                '</div>') +
            phMoreDrawer +
            editDrawer +
          '</div>';
        }
        /* __V227_MP4_CMD_UI__ */
        return '<div draggable="' + (!dn && b.cardType !== 'HARD_ANCHOR' ? 'true' : 'false') + '" data-hard="' + (b.cardType === 'HARD_ANCHOR' ? '1' : '0') + '" data-done="' + (dn?'1':'0') + '" data-now="' + (b.isNow?'1':'0') + '" data-startmin="' + (b.startMin||0) + '" data-endmin="' + (b.endMin||0) + '" data-bidx="' + idx + '" data-bid="' + esc(b.id) + '" class="sched-card cd !p-3 space-y-2 ' + cls + '">' +
          '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">' +
            '<div class="flex items-start gap-2.5 min-w-0">' +
              '<button type="button" data-act="toggle-block" data-bid="' + esc(b.id) + '" class="mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ' + (dn ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 text-transparent') + '">&check;</button>' +
              '<div class="min-w-0"><div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="sched-time-btn font-mono text-xs font-extrabold ' + (editOpen ? 'active' : '') + '"><span>' + b.startHm + '–' + b.endLabel + '</span><span class="opacity-75 ml-0.5">' + (TELC.icon ? TELC.icon('clock') : '&#9998;') + '</span></button>' +
                '<span class="tg ' + (bCols[b.col]||'bg-slate-100') + '">' + esc(b.cat) + ' • ' + b.dur + 'm' + esc(durNote) + '</span>' +
                (b.isNow ? '<span class="tg bg-indigo-600 text-white">NOW</span>' : '') +
                (b.isProtectedSanctuary && !dn ? '<span class="tg bg-teal-100 text-teal-950 border border-teal-300">' + (TELC.icon ? TELC.icon('shield') : '🛡️') + ' <span class="ml-0.5">Protected Wall</span></span>' : (b.cardType === 'HARD_ANCHOR' && !b.isFinalCard && !dn ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">' + (b.userPinned ? ((TELC.icon ? TELC.icon('pin') : '📌') + ' Pinned Anchor') : ((TELC.icon ? TELC.icon('lock') : '🔒') + ' Hard Anchor')) + '</span>' : '')) +
                (b.eveningOverride && !dn ? '<span class="tg bg-amber-200 text-amber-950">⚠️ Evening Override</span>' : '') +
                (b.manualAnchor && !dn ? '<span class="tg bg-indigo-100 text-indigo-900 border border-indigo-300">✍️ Manual Time</span>' : '') +
                (b.cardType === 'SOFT_ANCHOR' && !b.manualAnchor && !dn ? '<span class="tg bg-emerald-50 text-emerald-900 border border-emerald-200">⚓ Soft Anchor' + (b.pulledEarlyMin ? ' (-' + b.pulledEarlyMin + 'm)' : '') + '</span>' : '') +
                (b.cardType === 'BUFFER_BREAK' && !dn ? '<span class="tg bg-sky-100 text-sky-900 border border-sky-200">' + (b.compressed ? '☕ Shrunk (' + b.dur + 'm)' : '☕ Buffer (min 5m)') + '</span>' : '') +
                (b.splitPart ? '<span class="tg bg-violet-100 text-violet-900 border border-violet-300">✂️ Part ' + esc(b.splitPart) + '</span>' : '') +
                (b.isRecurring ? '<span class="tg bg-slate-100 text-slate-800 border border-slate-300">🔁 ' + (b.repeat === 'daily' ? 'Daily' : 'Weekly') + '</span>' : '') +
                (b.isFinalCard ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">🙏 Final Day Anchor</span>' : '') +
                (dn ? '<span class="tg bg-emerald-100 text-emerald-800">✓ Completed' + (b.freedMin > 0 ? ' (+' + b.freedMin + 'm freed)' : '') + '</span>' : '') +
              '</div><div class="text-sm font-bold mt-0.5 ' + (dn ? 'line-through text-slate-400' : '') + '">' + esc(b.title) + '</div><div class="text-xs text-slate-500">' + esc(b.detail) + '</div></div></div>' +
            '<div class="flex flex-wrap items-center justify-end gap-1 self-end sm:self-center sm:max-w-[60%]">' +
              (b.isUserCard && (b.kind === 'appt' || b.kind === 'task') && !dn ? '<button type="button" data-act="v227-edit-card" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !border-indigo-300 !text-indigo-900">' + (TELC.icon ? TELC.icon('edit') : '✏️') + '<span>Edit</span></button>' : '') +
              (!b.isProtectedSanctuary ? '<button type="button" data-act="sched-tog-edit" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] ' + (editOpen ? '!bg-indigo-600 !text-white' : '') + '">' + (TELC.icon ? TELC.icon('clock') : '🕒') + '<span>Time</span></button>' : '') +
              /* __V221_MULTI_LINKS__ */ ((b.links && b.links.length) ? b.links : (b.jTab && b.jTab !== 'command' ? [{ tab:b.jTab, sub:b.jSub||'', lbl:b.jLbl, uid:b.targetUnitId||'' }] : [])).map(function (lk) { return '<button type="button" data-act="jump-dest" data-jtab="' + esc(lk.tab) + '" data-jsub="' + esc(lk.sub||'') + '" data-juid="' + esc(lk.uid||'') + '" data-joral="' + esc(lk.oral||'') + '" data-jdiag="' + esc(lk.diag||'') + '" data-jfsec="' + esc(lk.fsec||'') + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700 !border-indigo-200 hover:!bg-indigo-50">' + esc(lk.lbl) + '</button>'; }).join('') +
              (!isDoneList && b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="move-block" data-idx="' + idx + '" data-dir="-1" class="bg !px-2 !py-1" title="Shuffle earlier">&uarr;</button><button type="button" data-act="move-block" data-idx="' + idx + '" data-dir="1" class="bg !px-2 !py-1" title="Shuffle later">&darr;</button>' : '') +
              '<button type="button" data-act="start-timer" data-dur="' + b.dur + '" data-lbl="' + esc(b.title) + '" class="bd !py-1.5 !px-2.5">' + (TELC.icon ? TELC.icon('play') : '▶') + '<span>' + b.dur + 'm</span></button>' +
              (b.isRecurring && !dn ? '<button type="button" data-act="v227-skip-occ" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-amber-900" title="Skip today only">' + (TELC.icon ? TELC.icon('skip') : '⏭️') + '<span>Today</span></button>' : '') +
              (b.isBonus ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-rose-700" title="' + (b.isRecurring ? 'Delete entire recurring series' : 'Delete card') + '">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' : '') +
            '</div></div>' +
          (!dn && !b.isProtectedSanctuary && !b.isFinalCard ? '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-100">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              (b.cardType !== 'HARD_ANCHOR' ? '<button type="button" data-act="v238-start-now-open" data-bid="' + esc(b.id) + '" class="bg !border-indigo-300 !text-indigo-900 !py-0.5 !px-2.5 !text-[10px] font-extrabold">⏩ Start Now ▾</button>' : '') +
              (!(b.isUserCard && b.kind === 'appt') ? '<button type="button" data-act="sched-pin" data-bid="' + esc(b.id) + '" class="' + (b.userPinned ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[10px] font-extrabold">' + ((TELC.icon ? TELC.icon('pin') : '📌') + '<span>' + (b.userPinned ? 'Pinned (Unpin)' : 'Pin Hard Anchor') + '</span>') + '</button>' : '') +
              scaleRow + '</div>' +
            '<button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">' + ((TELC.icon ? TELC.icon('skip') : '⏭️') + '<span>' + (b.isRecurring ? 'Skip Today' : 'Skip') + '</span>') + '</button></div>' : '') +
          editDrawer + '</div>';
      };

      var deferredTray = !defList.length ? '' :
        '<div id="v221-deferred-tray" class="cd !p-3 !border-amber-400 bg-amber-50/75 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 text-xs"><div><span class="tg bg-amber-400 text-slate-950 font-black mr-1.5">🔄 ROLLOVER &amp; OVERRUN (' + defList.length + ')</span><strong>Catch back anytime</strong> — tap <strong>⚡ Do Now (Ignore Anchors)</strong> to run immediately in any free pocket, or auto-rescue when time opens before ' + esc(meta.studyCutoffHm) + '.</div></div>' +
          '<div class="space-y-1.5">' + defList.map(function (b) {
            var reasonTxt = b.rolloverSource || b.overrunReason || '';
            return '<div class="sc !bg-white flex flex-wrap items-center justify-between gap-2 text-xs" data-bid="' + esc(b.id) + '">' +
              '<div class="min-w-0"><strong>' + esc(b.title) + '</strong> <span class="text-slate-500">(' + b.dur + 'm • Priority ' + (b.priority||4) + ')</span>' + (reasonTxt ? '<div class="text-[11px] text-amber-900 font-semibold">' + esc(reasonTxt) + '</div>' : '') + '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="v2434-rollover-donow" data-bid="' + esc(b.id) + '" class="ba !py-1 !px-2.5 !text-[11px] font-extrabold" title="Move to NOW and ignore all soft anchors &amp; cutoffs (asks confirmation only if a Hard Anchor is active)">⚡ Do Now (Ignore Anchors)</button>' +
                '<button type="button" data-act="v221-defer-restore" data-bid="' + esc(b.id) + '" class="bg !border-amber-300 !text-amber-950 !py-1 !px-2.5 !text-[11px]">⚡ Compress &amp; Fit</button>' +
                '<button type="button" data-act="v221-defer-tomorrow" data-bid="' + esc(b.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">📅 Roll to Next Day</button>' +
                '<button type="button" data-act="v2434-rollover-skiptoday" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">⏭️ Skip Today</button>' +
                (b.isUserCard ? '<button type="button" data-act="v221-bonus-del" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700" title="Delete custom card">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' : '') +
              '</div></div>';
          }).join('') + '</div></div>';

      var activeHtml = '', eveHeaderShown = false;
      if (shufOn && TELC.DaySolver && typeof TELC.DaySolver.renderShuffleList === 'function') {
        activeHtml += TELC.DaySolver.renderShuffleList(d, sch);
      } else {
        activeHtml +=
          '<div class="flex items-center justify-between gap-2 px-1 pt-0.5 text-xs">' +
            '<span class="font-extrabold text-slate-800 truncate">📋 ' +
              (isPhone
                ? ('Today\u2019s Schedule (' + activeList.length + ')')
                : ('Today\u2019s Schedule (' + activeList.length + ' Remaining \u2022 Protected Wall ' + esc(meta.studyCutoffHm) + ')')) +
            '</span>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              (!meta.isToday ? '<button type="button" data-act="v233-jump-today-now" class="bg sf-slim-toggle !px-2.5" title="Jump back to Today">🎯 Today</button>' : '') +
              '<button type="button" data-act="v235-tog-shuffle" class="bg sf-slim-act !px-2.5 !border-indigo-300 !text-indigo-900" title="Reorder movable schedule cards">🔀 ' + (isPhone ? 'Shuffle' : 'Shuffle Order') + '</button>' +
            '</div>' +
          '</div>';
      }
      activeList.forEach(function (b, idx) {
        if (b.zone === 'eve' && !eveHeaderShown) {
          eveHeaderShown = true;
          activeHtml += deferredTray + '<div class="px-3 py-1.5 rounded-xl bg-teal-950 text-teal-100 text-[11px] font-extrabold flex flex-wrap items-center justify-between gap-2"><span>🏡 EVENING FAMILY &amp; FAITH SANCTUARY</span><span class="text-teal-300">20:00 Devo &bull; Kindle &bull; Prayer</span></div>';
        }
        if (shufOn && !b.zone) return;
        activeHtml += renderCard(b, idx, false);
      });
      if (!eveHeaderShown) activeHtml += deferredTray;

      var skippedHtml = skipList.map(function (b) {
        return '<div class="sched-card is-skipped cd !py-2 !px-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2 min-w-0"><span class="tg bg-slate-200 text-slate-600">' + (b.kindleAutoTrimmed ? '🌙 Auto-Trimmed for Sleep' : '⏭️ Skipped Today') + '</span><span class="text-xs font-bold text-slate-500 line-through truncate">' + esc(b.title) + '</span></div><button type="button" data-act="sched-skip" data-bid="' + esc(b.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-indigo-700">↺ Restore (' + b.baseDur + 'm)</button></div>';
      }).join('');

      var showCompCards = isPhone ? Boolean(v235CmdUi.compOpen) : (st.v21CompletedExpanded !== false);
      var compToggleAct = isPhone ? 'v235-tog-phone-comp' : 'v21-tog-completed';
      var compDrawer = (isPhone && !compList.length) ? '' :
        '<section id="v21-completed-bar" class="cd ' + (isPhone ? '!py-2 !px-3' : '!p-3') + ' !border-emerald-300 bg-emerald-50/35 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="tg bg-emerald-600 text-white">✅ Completed</span><span class="text-xs font-extrabold text-slate-900">' + (compList.length ? (compList.length + ' finished today') : 'No completed tasks yet today') + '</span></div>' +
          (compList.length ? '<button type="button" data-act="' + compToggleAct + '" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' + (showCompCards ? '▲ Hide' : '▼ Show (' + compList.length + ')') + '</button>' : '') + '</div>' +
          (compList.length && showCompCards ? '<div id="v21-completed-list" class="space-y-1.5">' + compList.map(function (b, i) { return renderCard(b, i, true); }).join('') + '</div>' : '') + '</section>';

      var habitDefs = [
        ['faith', '✝️', '✝️ ' + (st.bibleTranslation||'ESV') + ' Devotional'],
        ['study', '🎓', '🎓 German Sprint'],
        ['fitness', '💪', '💪 Exercise'],
        ['family', '👨‍👩‍👦‍👦', '👨‍👩‍👦‍👦 Wife & Boys'],
        ['sleep', '🙏', '🙏 Eve Prayer & Sleep (' + (cfg.bedTime||'22:15') + ')']
      ];
      var topOverviewHtml = '';
      if (isPhone) {
        var useIconPills = (st.phoneHabitDisplay === 'icons');
        var iconHabitRow = '<div class="grid grid-cols-5 gap-1 pt-1">' + habitDefs.map(function (p) {
          var on = !!hab[p[0]];
          return '<button type="button" data-act="toggle-habit" data-hk="' + p[0] + '" title="' + esc(p[2]) + '" class="py-1.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-0.5 ' + (on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-700') + '"><span>' + p[1] + '</span><span class="text-[10px]">' + (on ? '✓' : '') + '</span></button>';
        }).join('') + '</div>';

        topOverviewHtml = '<section class="cd !p-2.5 space-y-2">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<div class="flex flex-wrap items-center gap-1 min-w-0">' +
              '<span class="tg bg-indigo-100 text-indigo-800">' + esc(d.label + ' • ' + d.shortDate) + '</span>' +
              '<span class="tg bg-emerald-100 text-emerald-900">✓ ' + compList.length + '/' + meta.activeCount + '</span>' +
              (sch.split.total > 0 ? '<span class="tg bg-slate-100 text-slate-700">' + sch.split.total + 'm DE</span>' : '') +
              (actCorrs ? '<button type="button" data-act="v2381-open-redrill" class="tg bg-rose-100 text-rose-900 border border-rose-300" title="Auto-Start 10-Item Vault Re-Drill">🔧 ' + actCorrs + '</button>' : '') +
            '</div>' +
            '<button type="button" data-act="v235-tog-cmd-brief" class="' + (v235CmdUi.briefOpen ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px] font-extrabold shrink-0">' + (v235CmdUi.briefOpen ? '▲ Hide' : '▾ Habits &amp; Faith') + '</button>' +
          '</div>' +
          (useIconPills ? iconHabitRow : '') +
          (!v235CmdUi.briefOpen ? '' :
            '<div class="pt-2 border-t border-slate-200/80 space-y-2.5 text-xs">' +
              '<div><div class="font-extrabold text-slate-900">' + esc(d.note) + '</div>' +
                '<div class="text-[11px] text-slate-500">Split: ' + sch.split.out + 'm Out &bull; ' + sch.split.rep + 'm Teacher/Repair &bull; ' + sch.split.inp + 'm Vocab</div></div>' +
              (!useIconPills ? '<div class="flex flex-wrap gap-1.5">' + habitDefs.map(function (p) {
                var on = !!hab[p[0]];
                return '<button type="button" data-act="toggle-habit" data-hk="' + p[0] + '" class="px-2.5 py-1 rounded-xl border text-[11px] font-bold ' + (on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">' + (on ? '✓ ' : '○ ') + esc(p[2]) + '</button>';
              }).join('') + '</div>' : '') +
              (function () {
                var BP = TELC.BiblePlans, mS = BP ? BP.resolveSlot(d, 'morning') : null, fS = BP ? BP.resolveSlot(d, 'family') : null, eS = BP ? BP.resolveSlot(d, 'evening') : null;
                var line1 = mS ? ('☀️ ' + mS.scripture + ' (' + (st.bibleTranslation||'ESV') + ')') : (d.scripture + ' (' + (st.bibleTranslation||'ESV') + ')');
                var line2 = (fS && eS) ? ('👨‍👩‍👦‍👦 20:00 ' + fS.scripture + ' • 🌙 ' + eS.scripture) : d.devoTheme;
                return '<div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-2">' +
                  '<div class="min-w-0"><div class="text-[10px] font-extrabold uppercase text-amber-900 truncate">' + esc(line1) + '</div><div class="text-[11px] text-slate-700 truncate">' + esc(line2) + '</div></div>' +
                  '<button type="button" data-act="nav" data-tab="faith" class="ba !py-1 !px-2.5 !text-[11px] shrink-0">Faith &rarr;</button>' +
                '</div>';
              })() +
            '</div>') +
        '</section>';
      } else {
        /* __V2381_MP1_CLEAN_CMD_TOP__ */
        topOverviewHtml =
          '<section class="grid grid-cols-1 lg:grid-cols-3 gap-3.5"><div class="lg:col-span-2 cd flex flex-col justify-between gap-3"><div><div class="flex flex-wrap gap-1.5"><span class="tg bg-indigo-100 text-indigo-800">' + esc(d.label + ' • ' + d.shortDate) + '</span>' +
            (d.isHoliday ? '<span class="tg bg-emerald-100 text-emerald-800">🎄 ' + esc(d.holidayName) + '</span>' : '') + (meta.isSunday ? '<span class="tg bg-amber-100 text-amber-900">⛪ Lord&rsquo;s Day</span>' : '') + (d.isMock ? '<span class="tg bg-rose-100 text-rose-800">🎯 ' + esc(d.mockLabel) + '</span>' : '') +
            '</div><h2 class="text-lg font-extrabold mt-1">' + esc(d.note) + '</h2><p class="text-xs text-slate-500">Integrated Pre-Dinner Budget: ' + sch.split.out + 'm Output &bull; ' + sch.split.rep + 'm AI Teacher/Repair &bull; ' + sch.split.inp + 'm Vocab (' + sch.split.total + 'm active)</p></div>' +
            '<div class="flex flex-wrap gap-1.5">' + habitDefs.map(function (p) { var on = !!hab[p[0]]; return '<button type="button" data-act="toggle-habit" data-hk="' + p[0] + '" class="px-3 py-1.5 rounded-xl border text-xs font-bold ' + (on ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-slate-700') + '">' + (on ? '✓ ' : '○ ') + esc(p[2]) + '</button>'; }).join('') + '</div></div>' +
            (function () {
              var BP = TELC.BiblePlans, mS = BP ? BP.resolveSlot(d, 'morning') : null, fS = BP ? BP.resolveSlot(d, 'family') : null, eS = BP ? BP.resolveSlot(d, 'evening') : null;
              var trCode = st.bibleTranslation || 'ESV';
              var subSlots = (fS && eS)
                ? '<div class="text-[11px] text-slate-700 mt-1.5 space-y-0.5"><div><strong>👨‍👩‍👦‍👦 20:00 Family:</strong> ' + esc(fS.scripture) + '</div><div><strong>🌙 Evening:</strong> ' + esc(eS.scripture) + '</div></div>'
                : ('<p class="text-xs text-slate-700 mt-1">' + esc(d.devoTheme) + '</p>');
              return '<div class="cd bg-gradient-to-br from-amber-50 via-white to-indigo-50 !border-amber-200 flex flex-col justify-between"><div><div class="text-[11px] font-extrabold uppercase text-amber-800">Today&rsquo;s 3-Slot ' + esc(trCode) + ' &amp; Family Faith</div><div class="text-sm font-extrabold mt-0.5">☀️ ' + esc(mS ? mS.scripture : d.scripture) + ' (' + esc(trCode) + ')</div>' + subSlots + '</div><div class="pt-2 mt-2 border-t border-amber-200/60 flex justify-between text-xs"><span class="font-bold text-slate-600">Done: ' + compList.length + '/' + meta.activeCount + '</span><button type="button" data-act="nav" data-tab="faith" class="font-extrabold text-amber-900 hover:underline">Morning + 20:00 + Eve Faith &rarr;</button></div></div></section>';
            })();
      }

      return renderTimerBanner() + lateBanner + topOverviewHtml +
        (function () {
          var isPostExNow = getTodayId() > (st.examDate || '2027-01-16');
          var rawF = st.dayPresetFilter || 'auto';
          var pFilt = rawF === 'auto' ? (isPostExNow ? 'work' : 'all') : rawF;
          var workKeys = ['work_std', 'work_commute', 'work_trip'].filter(function (k) { return Boolean(pMap[k]); });
          var sabKeys = ['standard', 'holiday', 'sunday', 'disrupted', 'allin'].filter(function (k) { return Boolean(pMap[k]); });
          var custList = (st.customDayPresets || []).filter(function (cp) { return cp && !cp.deleted; });
          var custWork = custList.filter(function (cp) { return cp.cat === 'work'; });
          var custSab = custList.filter(function (cp) { return cp.cat !== 'work'; });
          var workCnt = workKeys.length + custWork.length, sabCnt = sabKeys.length + custSab.length, allCnt = workCnt + sabCnt;
          var settingsOpen = Boolean(st.myDaySettingsOpen || showFineTune);

          var shelfItems = [];
          if (pFilt === 'all' || pFilt === 'work') {
            workKeys.forEach(function (k) { shelfItems.push({ kind:'builtin', key:k, obj:pMap[k] }); });
            custWork.forEach(function (cp) { shelfItems.push({ kind:'custom', key:cp.id, obj:cp }); });
          }
          if (pFilt === 'all' || pFilt === 'sab') {
            if (pFilt === 'sab') custSab.forEach(function (cp) { shelfItems.push({ kind:'custom', key:cp.id, obj:cp }); });
            sabKeys.forEach(function (k) { shelfItems.push({ kind:'builtin', key:k, obj:pMap[k] }); });
            if (pFilt === 'all') custSab.forEach(function (cp) { shelfItems.push({ kind:'custom', key:cp.id, obj:cp }); });
          }

          var renderPresetCard = function (item) {
            var p = item.obj, on = (cfg.id === item.key) || (cfg.id === 'custom' && p.workMode && cfg.workMode === p.workMode && item.kind === 'builtin' && p.workMode !== 'none');
            var activeExact = (cfg.id === item.key);
            var cls = activeExact ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : (on ? 'border-indigo-400 bg-indigo-50/40' : 'border-slate-200 bg-white');
            if (item.kind === 'custom') {
              return '<div class="p-2.5 rounded-xl border flex flex-col justify-between ' + cls + '">' +
                '<div class="flex items-start justify-between gap-1.5">' +
                  '<button type="button" data-act="apply-preset" data-preset="' + esc(item.key) + '" class="text-left flex-1 min-w-0">' +
                    '<div class="text-xs font-extrabold flex flex-wrap items-center gap-1"><span>' + esc(p.name) + '</span>' + (activeExact ? '<span class="tg bg-indigo-600 text-white">Active</span>' : '') + '</div>' +
                    '<div class="text-[11px] text-slate-500 mt-0.5 line-clamp-2">' + esc(p.desc || 'Custom Scenario') + '</div>' +
                  '</button>' +
                  '<button type="button" data-act="v234-del-custom-preset" data-preset="' + esc(item.key) + '" class="px-1.5 py-0.5 rounded-lg border border-transparent hover:border-rose-200 hover:bg-rose-50 text-[11px] text-rose-700 shrink-0" title="Delete Custom Scenario">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' +
                '</div></div>';
            }
            return '<button type="button" data-act="apply-preset" data-preset="' + esc(item.key) + '" class="text-left p-2.5 rounded-xl border ' + cls + '">' +
              '<div class="text-xs font-extrabold flex justify-between gap-1"><span>' + esc(p.name) + '</span>' + (activeExact ? '<span class="tg bg-indigo-600 text-white shrink-0">Active</span>' : (on ? '<span class="tg bg-indigo-100 text-indigo-800 shrink-0">Edited</span>' : '')) + '</div>' +
              '<div class="text-[11px] text-slate-500 mt-0.5 line-clamp-2">' + esc(p.desc) + '</div></button>';
          };

          var qaHtml = (TELC.DaySolver && TELC.DaySolver.renderQuickAddDrawer) ? TELC.DaySolver.renderQuickAddDrawer() : '';
          var hasDrawer = Boolean(qaHtml);
          var miniDriftBadge = !meta.firstPending ? '<span class="tg bg-emerald-100 text-emerald-900">✓ Done</span>'
            : ((meta.preDinnerFreeMin || 0) >= 20 ? '<span class="tg bg-emerald-100 text-emerald-900">🟢 +' + meta.preDinnerFreeMin + 'm</span>'
            : (meta.isToday && meta.driftMin > 10 ? '<span class="tg bg-amber-100 text-amber-950">⏳ +' + meta.driftMin + 'm</span>'
            : '<span class="tg bg-indigo-100 text-indigo-800">✓ ' + esc(meta.firstPending.startHm) + '</span>'));

          var schedActionsRow =
            '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg !py-1 !px-2.5 !text-[11px] !border-sky-300 !text-sky-950">' + (TELC.icon ? TELC.icon('coffee') : '☕') + '<span>+ Add Break</span></button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br !py-1 !px-2.5 !text-[11px]">' + (TELC.icon ? TELC.icon('plusCal') : '📅') + '<span>+ Add Appointment</span></button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp !py-1 !px-2.5 !text-[11px]">' + (TELC.icon ? TELC.icon('plusChk') : '✅') + '<span>+ Add Task</span></button>' +
            '<span class="text-slate-300 mx-0.5">|</span>' +
            '<button type="button" data-act="v234-add-teacher-task" class="ba !py-1 !px-2.5 !text-[11px]" title="AI Teacher inspects your open window, due Anki cards, SB Signals &amp; Vault to pick the ideal duration and focus">👩‍🏫 + Teacher Task</button>';

          var activeCustPreset = custList.filter(function (cp) { return cp.id === cfg.id; })[0] || null;
          var activePresetObj = pMap[cfg.id] || activeCustPreset || null;
          var activeArchTitle = cfg.id === 'custom'
            ? ('✍️ Custom Edited (' + (cfg.wakeTime || '06:00') + '–' + (cfg.bedTime || '22:15') + ')')
            : (activePresetObj ? activePresetObj.name : 'Standard Full-Time Sprint');
          var activeArchHours = (cfg.wakeTime || '06:30') + '–' + (cfg.bedTime || '22:15');
          var archExpanded = Boolean(v235CmdUi.archOpen);

          var archSection = '';
          if (isPhone) {
            archSection = !archExpanded
              ? '<section class="cd !py-2 !px-2.5 space-y-2">' +
                  '<div class="flex items-center justify-between gap-1.5 text-xs">' +
                    '<button type="button" data-act="v238-tog-arch" class="flex items-center gap-1.5 min-w-0 flex-1 text-left" title="Expand Day Architecture &amp; Rhythm">' +
                      '<span class="shrink-0">🏗️</span>' +
                      '<span class="font-extrabold text-slate-900 truncate">' + esc(activeArchTitle) + '</span>' +
                    '</button>' +
                    '<div class="flex items-center gap-1 shrink-0">' +
                      '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' sf-slim-act !px-2">' + (settingsOpen ? '▲ Day' : '⚙️ Day') + '</button>' +
                      '<button type="button" data-act="v238-tog-arch" class="bg sf-slim-act !px-2">▾ Mode</button>' +
                    '</div>' +
                  '</div>' +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>'
              : '<section class="cd !p-2.5 space-y-2">' +
                  '<div class="flex items-center justify-between gap-1.5 text-[11px]">' +
                    '<span class="font-extrabold text-slate-700">🏗️ Adaptive Day Architecture</span>' +
                    '<button type="button" data-act="v238-tog-arch" class="bg sf-slim-toggle">▲ Minimise</button>' +
                  '</div>' +
                  '<div class="flex items-center gap-1.5">' +
                    '<select data-v235-preset-sel="1" aria-label="Select Day Scenario" class="sl v235-mob-sel flex-1 min-w-0">' +
                      (cfg.id === 'custom' ? '<option value="__custom__" selected>✍️ Custom Edited (' + esc((cfg.wakeTime||'06:00') + '–' + (cfg.bedTime||'22:15')) + ')</option>' : '') +
                      '<optgroup label="💼 Work &amp; Travel">' +
                        workKeys.map(function (k) { return '<option value="' + esc(k) + '" ' + (cfg.id === k ? 'selected' : '') + '>' + esc(pMap[k].name) + '</option>'; }).join('') +
                      '</optgroup>' +
                      '<optgroup label="🎓 Sabbatical &amp; Family">' +
                        sabKeys.map(function (k) { return '<option value="' + esc(k) + '" ' + (cfg.id === k ? 'selected' : '') + '>' + esc(pMap[k].name) + '</option>'; }).join('') +
                      '</optgroup>' +
                      (custList.length ? '<optgroup label="⭐ Custom Scenarios">' +
                        custList.map(function (cp) { return '<option value="' + esc(cp.id) + '" ' + (cfg.id === cp.id ? 'selected' : '') + '>' + esc(cp.name) + '</option>'; }).join('') +
                      '</optgroup>' : '') +
                    '</select>' +
                    '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' !py-2 !px-2.5 !text-xs shrink-0">' + (settingsOpen ? '▲ Day' : '⚙️ Day') + '</button>' +
                    '<button type="button" data-act="v235-tog-cmd-rhythm" class="' + (v235CmdUi.rhythmOpen ? 'bd' : 'bg') + ' !py-2 !px-2 !text-xs shrink-0" title="Boys, Kindle, Exercise Anchor &amp; Clean Slate">▾</button>' +
                  '</div>' +
                  (v235CmdUi.rhythmOpen ? '<div class="space-y-2">' + rhythmPills +
                    '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-100">' +
                      (activeCustPreset ? '<button type="button" data-act="v234-del-custom-preset" data-preset="' + esc(activeCustPreset.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700">🗑️ Delete "' + esc(activeCustPreset.name) + '"</button>' : '<span class="text-[11px] text-slate-400">Day Rhythm &amp; Reset</span>') +
                      '<button type="button" data-act="reset-order" class="bg !py-1 !px-2.5 !text-[11px]">↺ Clean Slate</button>' +
                    '</div></div>' : '') +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>';
          } else {
            archSection = !archExpanded
              ? '<section class="cd !py-2.5 !px-3.5 space-y-2.5">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
                    '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
                      '<span class="font-extrabold text-slate-900">🏗️ Day Architecture:</span>' +
                      '<button type="button" data-act="v238-tog-arch" class="tg bg-indigo-100 text-indigo-900 border border-indigo-200 !text-xs !py-0.5 !px-2.5 cursor-pointer hover:bg-indigo-200" title="Click to switch Day Architecture preset">' +
                        esc(activeArchTitle) + ' &bull; ' + esc(activeArchHours) +
                      '</button>' +
                      '<span class="text-[11px] text-slate-500 font-semibold">' +
                        (st.exProtected ? ('⚓ Ex ' + esc(cfg.exerciseTime || '15:30')) : '🔓 Ex Float') +
                        (meta.kindleEveOn ? (' &bull; 📖 Kindle ' + meta.kindleEveMin + 'm') : '') +
                        (meta.postLunchOn ? (' &bull; 👦 Boys ' + meta.postLunchMin + 'm') : '') +
                      '</span>' +
                    '</div>' +
                    '<div class="flex items-center gap-1.5 shrink-0">' +
                      '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' !py-1 !px-2.5 !text-xs">' + (settingsOpen ? '▲ Hide Day Settings' : '⚙️ My Day Settings') + '</button>' +
                      '<button type="button" data-act="reset-order" class="bg !py-1 !px-2.5 !text-xs">↺ Clean Slate</button>' +
                      '<button type="button" data-act="v238-tog-arch" class="bg !py-1 !px-2.5 !text-xs font-extrabold">▾ Change Mode</button>' +
                    '</div>' +
                  '</div>' +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>'
              : '<section class="cd space-y-2.5">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2">' +
                    '<div class="flex flex-wrap items-center gap-2 text-xs">' +
                      '<strong class="text-sm text-slate-900">🏗️ Adaptive Day Architecture</strong>' +
                      '<div class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 gap-0.5 m-rail">' +
                        [['all', 'All (' + allCnt + ')'], ['work', '💼 Work & Travel (' + workCnt + ')'], ['sab', '🎓 Sabbatical & Family (' + sabCnt + ')']].map(function (fp) {
                          var onF = (pFilt === fp[0]);
                          return '<button type="button" data-act="v234-preset-filt" data-filt="' + fp[0] + '" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ' + (onF ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white') + '">' + esc(fp[1]) + '</button>';
                        }).join('') +
                      '</div>' +
                    '</div>' +
                    '<div class="flex gap-1.5">' +
                      '<button type="button" data-act="toggle-finetune" class="' + (settingsOpen ? 'bd' : 'bp') + ' !py-1.5 !px-3">' + (settingsOpen ? '▲ Hide My Day Settings' : '⚙️ My Day Settings') + '</button>' +
                      '<button type="button" data-act="reset-order" class="bg">↺ Clean Slate</button>' +
                      '<button type="button" data-act="v238-tog-arch" class="bg !py-1.5 !px-2.5 font-extrabold">▲ Minimise</button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' + shelfItems.map(renderPresetCard).join('') + '</div>' +
                  rhythmPills +
                  (settingsOpen ? renderMyDaySettingsStudio(d, cfg, meta) : '') +
                '</section>';
          }

          var stickyFlowSection =
            '<div id="v234-flow-sentinel" class="h-px w-full -mb-px pointer-events-none" aria-hidden="true"></div>' +
            '<section id="v234-sticky-flow" class="v234-flow-bar cd !p-3 space-y-2 ' +
              (v234FlowWasStuck ? 'is-stuck ' : '') +
              (st.stickyFlowExpanded ? 'is-phone-expanded ' : '') +
              (v234DesktopMini ? 'is-mini-forced ' : '') +
              (hasDrawer ? 'has-open-drawer ' : '') +
              (meta.spillMin > 0 ? '!border-rose-300 bg-rose-50/30' : '!border-slate-200') + '">' +
              /* Mobile / Collapsed Single-Row Sticky Mini-Pill (Mode C) */
              '<div class="v234-flow-mini">' +
                '<div class="flex items-center gap-1.5 min-w-0 shrink-0">' +
                  '<span id="sched-live-clock-mini" class="font-mono text-xs font-extrabold text-slate-900">⏱️ ' + m2hm(getNowMin()) + '</span>' +
                  miniDriftBadge +
                '</div>' +
                '<div class="flex items-center gap-1 shrink-0">' +
                  '<button type="button" data-act="v233-jump-today-now" class="bp !py-1 !px-2 !text-[11px]" title="Scroll to current time slot">🎯</button>' +
                  '<button type="button" data-act="sched-catch-back" class="ba !py-1 !px-2 !text-[11px]" title="Compress breaks &amp; fit before Dinner">⚡</button>' +
                  '<button type="button" data-act="v235-tog-shuffle" class="' + (shufOn ? 'bp !bg-amber-500 !text-slate-950' : 'bg') + ' !py-1 !px-2 !text-[11px] font-extrabold" title="Touch Drag-and-Drop Shuffle Mode">🔀</button>' +
                  '<button type="button" data-act="v234-tog-sticky-exp" class="bd !py-1 !px-2 !text-[11px]">▼ +Act</button>' +
                '</div>' +
              '</div>' +
              /* Full / Desktop Auto-Compact Flow & Reordered Schedule Actions (Mode A) */
              '<div class="v234-flow-full space-y-2">' +
                '<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2">' +
                  '<div class="space-y-1">' +
                    '<div class="flex flex-wrap items-center gap-1.5">' +
                      '<span class="text-xs font-extrabold text-slate-900">⏱️ Zero-Pin Flow &amp; Pre-Dinner Catch Back</span>' +
                      '<span id="sched-live-clock" class="font-mono text-[11px] font-bold text-slate-500">(' + m2hm(getNowMin()) + ')</span>' +
                      driftBadge + spillBadge +
                    '</div>' +
                    '<p class="v234-flow-sub text-[11px] text-slate-500">Shifting &amp; Catch Back move your flow cursor <strong>without pinning cards</strong>. Meals hold Soft Anchors (⚓); active study stops by Dinner.</p>' +
                  '</div>' +
                  '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
                    '<button type="button" data-act="v233-jump-today-now" class="bp !py-1 !px-2.5 !text-[11px]" title="Jump to Today and scroll straight to the current time slot">🎯 ' + (meta.isToday ? 'NOW' : 'Today &amp; NOW') + '</button>' +
                    '<button type="button" data-act="sched-resume-now" class="bg !border-indigo-300 !text-indigo-800 !font-extrabold !py-1 !px-2.5 !text-[11px]">⏩ Resume</button>' +
                    '<button type="button" data-act="sched-catch-back" class="ba !py-1 !px-2.5 !text-[11px]">⚡ Catch Back (' + esc(meta.studyCutoffHm) + ')</button>' +
                    '<button type="button" data-act="v235-tog-shuffle" class="' + (shufOn ? 'bp' : 'bg !border-indigo-300 !text-indigo-900') + ' !py-1 !px-2.5 !text-[11px] font-extrabold" title="Reorder cards via drag-and-drop">🔀 ' + (shufOn ? 'Done' : 'Shuffle') + '</button>' +
                    '<label class="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-white border border-slate-200 rounded-xl px-2 py-1"><span>Gap</span><select data-sched-gap="1" class="bg-transparent font-extrabold text-slate-900">' + [0,5,10,15].map(function (g) { return '<option value="' + g + '" ' + (meta.gapMin === g ? 'selected' : '') + '>' + g + 'm</option>'; }).join('') + '</select></label>' +
                    (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg !py-1 !px-2 !text-[11px] !text-rose-700 !border-rose-200">↺ Reset Times</button>' : '') +
                    '<button type="button" data-act="v234-tog-sticky-exp" class="v234-only-when-stuck bg !py-1 !px-2 !text-[11px]" title="Condense into single-row Sticky Mini-Pill">▲ Mini</button>' +
                  '</div>' +
                '</div>' +
                '<div class="v234-flow-actions-row flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70">' +
                  '<span class="text-[10px] font-extrabold uppercase text-slate-500 mr-1">+ Schedule Actions:</span>' +
                  schedActionsRow +
                '</div>' +
                qaHtml +
              '</div>' +
            '</section>';

          var freeWinBanner = '';

          return archSection + stickyFlowSection + compDrawer + freeWinBanner + '<section class="space-y-2">' + activeHtml + skippedHtml + '</section>';
        })();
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

    /* __V236_MP2_SOAP_TTS_MULTISLOT__ */
    TELC.views.faith = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d);
      var BR = TELC.BibleReader, BP = TELC.BiblePlans;
      if (BR && BR.syncDay) BR.syncDay(d);
      var tr = (BR && BR.getTr) ? BR.getTr() : (st.bibleTranslation || 'ESV');

      var mRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'morning') : { scripture: d.scripture, title: d.devoTheme, theme: d.esvSum, totalDays: 0, planId: 'plan_default_sprint' };
      var fRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'family')  : { scripture: d.scripture, title: d.devoTheme, theme: d.devoTheme, totalDays: 0, planId: 'plan_default_sprint' };
      var eRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'evening') : { scripture: d.scripture, title: d.devoTheme, theme: d.devoTheme, totalDays: 0, planId: 'plan_default_sprint' };
      var isDefaultMorning = (mRes.planId === 'plan_default_sprint');

      var chips = [
        'What is the historical & literary context of ' + mRes.scripture + '?',
        'Which ' + tr + ' cross-references deepen ' + mRes.scripture + '?',
        'How can I live out ' + mRes.scripture + ' today with my wife, Juandré (12), Divan (8) & baby Daniel (5m)?',
        'How does ' + mRes.scripture + ' guard my mind with steadfast peace in work & German study?'
      ];

      var bDone = (st.dayBlocksDone && st.dayBlocksDone[d.id]) || {};
      var doneMorn = Boolean((st.dayHabits[d.id] && st.dayHabits[d.id].faith) || bDone.faith);
      var doneFam = Boolean(bDone.faith_fam_devo), doneEve = Boolean(bDone.faith_eve_devo || (st.dayHabits[d.id] && st.dayHabits[d.id].sleep));
      var jrn = st.faithJournal[d.id] || { obs: '', app: '', prayer: (st.dayNotes[d.id] && st.dayNotes[d.id].prayer) || '' };
      var mSoap = (BP && BP.getSoapRecord) ? BP.getSoapRecord(d.id, 'morning') : { keyVerse: '' };
      var eSoap = (BP && BP.getSoapRecord) ? BP.getSoapRecord(d.id, 'evening') : { keyVerse: '' };
      var famD = (st.faithFamilyDevo && st.faithFamilyDevo[d.id]) || { notes: '', prayer: '', aiPrompt: '' };
      var eveD = (st.faithEveningDevo && st.faithEveningDevo[d.id]) || { gratitude: '', surrender: '', prayer: '' };
      var qa = getCleanFaithQA(d.id), isDeep = Boolean(TELC.aiCfg && TELC.aiCfg.faithAiDepth === 'deep');
      var streak = Object.keys(st.dayHabits || {}).filter(function (k) { return st.dayHabits[k] && st.dayHabits[k].faith; }).length;
      var famMin = Number(cfg.famDevoMin) || 20, eveMin = Number(cfg.eveDevoMin) || 15;
      var defFamPrompt = 'Read ' + fRes.scripture + ' (' + tr + ') aloud together. Ask Juandré (12y) & Divan (8y): "What stands out about Jesus & God\'s character here, and how can we live out \'' + (fRes.theme || fRes.title) + '\' as brothers tomorrow?" Close by praying by name over Mom, Juandré, Divan, and baby Daniel.';

      var togglePill = '<div class="inline-flex items-center rounded-xl border border-amber-300 bg-amber-50/80 p-0.5 text-[11px]">' +
        '<button type="button" data-act="faith-ai-depth" data-v="fast" class="px-2 py-0.5 rounded-lg font-extrabold ' + (!isDeep ? 'bg-amber-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Instant ~1–2s Flash model">⚡ Fast</button>' +
        '<button type="button" data-act="faith-ai-depth" data-v="deep" class="px-2 py-0.5 rounded-lg font-extrabold ' + (isDeep ? 'bg-indigo-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Deeper exegesis &amp; cross-reference synthesis">📖 Deep</button></div>';

      var studioOpen = Boolean(BP && BP.isStudioOpen && BP.isStudioOpen());
      var faithSecs = [['faith-sec-morning','☀️ 1. Morning S.O.A.P.'],['faith-sec-family','👨‍👩‍👦‍👦 2. 20:00 Family Space'],['faith-sec-evening','🌙 3. Evening Devo'],['faith-sec-wall','🙏 4. Prayer & Gratitude Wall']];
      var jumpBar = isPhoneView()
        ? '<div class="cd !p-2 !border-amber-200 flex items-center justify-between gap-1.5 text-xs">' +
            '<select data-v235-faith-jump="1" aria-label="Jump to Faith Section" class="sl v235-mob-sel flex-1 min-w-0">' +
              faithSecs.map(function (j) { return '<option value="' + j[0] + '">' + j[1] + '</option>'; }).join('') +
            '</select>' +
            '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' !py-2 !px-2.5 !text-xs shrink-0">📚 Plans</button>' +
            (BR ? BR.renderTranslationBar(d) : '') +
          '</div>'
        : '<div class="cd !p-2.5 !border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
            '<div class="flex flex-wrap items-center gap-1.5 m-rail">' +
              '<span class="text-[10px] font-extrabold uppercase text-amber-900 px-1">Jump:</span>' +
              [['faith-sec-morning','☀️ 1. Morning'],['faith-sec-family','👨‍👩‍👦‍👦 2. 20:00 Family'],['faith-sec-evening','🌙 3. Evening'],['faith-sec-wall','🙏 Prayer Wall']].map(function (j) {
                return '<button type="button" data-act="faith-jump-sec" data-fsec="' + j[0] + '" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' + j[1] + '</button>';
              }).join('') +
              '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' !py-1 !px-2.5 !text-[11px] font-extrabold">📚 Bible Plans Studio (AI &amp; GitHub)</button>' +
              '<button type="button" data-act="hoth-jump-bridge" data-hsec="liturgies" class="bg !py-1 !px-2.5 !text-[11px] !border-teal-300 !text-teal-900 font-extrabold">🕯️ Household Habits &rarr;</button>' +
            '</div>' + (BR ? BR.renderTranslationBar(d) : '') + '</div>';

      return renderTimerBanner() + jumpBar + (BP ? BP.renderStudioDrawer(d) : '') +
        /* ==================== POSITION 1: MORNING S.O.A.P. DEVOTIONAL ==================== */
        '<section id="faith-sec-morning" class="faith-sec-anchor cd bg-gradient-to-br from-amber-50/90 via-white to-indigo-50/40 !border-amber-200 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<span class="tg bg-amber-200 text-amber-950 !text-xs">☀️ 1. Morning ' + esc(tr) + ' Devotional • ' + esc(d.shortDate) + '</span>' +
              '<span class="tg bg-white border border-amber-200 text-slate-700">Streak: ' + streak + 'd</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              (BP ? BP.renderCompleteStepBtn(d, 'morning', mRes) : '') +
              '<button type="button" data-act="start-timer" data-dur="' + (cfg.bibleMin||30) + '" data-lbl="Morning Bible Devotional (' + esc(mRes.scripture) + ')" class="bd !py-1 !px-2.5">▶ ' + (cfg.bibleMin||30) + 'm</button>' +
              '<button type="button" data-act="toggle-habit" data-hk="faith" class="' + (doneMorn ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneMorn ? '✓ Morning Done' : 'Mark Complete') + '</button>' +
            '</div>' +
          '</div>' +
          (BP ? BP.renderSlotPlanBar(d, 'morning', mRes) : '') +
          '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3">' +
            '<div class="lg:col-span-2 space-y-2">' +
              '<h2 class="text-base sm:text-lg font-extrabold text-slate-900">' + esc(mRes.scripture) + ' (' + esc(tr) + ') — ' + esc(isDefaultMorning ? d.devoTheme : mRes.title) + '</h2>' +
              (BR && BR.renderSlotReader ? BR.renderSlotReader(d, 'morning', mRes) : (BR ? BR.renderMorningReader(d) : '')) +
              '<div class="sc !bg-white"><div class="text-[10px] font-extrabold uppercase text-slate-500">' + (isDefaultMorning ? 'Passage Core Truth' : 'Plan Theme &amp; Christocentric Focus') + '</div><p class="text-xs sm:text-sm font-medium mt-0.5">' + esc(isDefaultMorning ? d.esvSum : mRes.theme) + '</p></div>' +
              (isDefaultMorning
                ? '<div class="p-3 rounded-xl bg-indigo-950 text-white text-xs leading-relaxed"><div class="text-[10px] font-extrabold uppercase text-amber-300 mb-0.5">Husband &amp; Fatherhood Meditation</div>' + esc(d.esvMed) + '</div>'
                : '') +
            '</div>' +
            '<div class="sc !bg-white flex flex-col justify-between gap-2">' +
              '<div class="space-y-2">' +
                '<div class="text-[10px] font-extrabold uppercase text-slate-500">' + (isDefaultMorning ? 'Historical Setting' : 'Active Plan Overview') + '</div>' +
                '<p class="text-xs text-slate-700">' + esc(isDefaultMorning ? d.esvCtx : (mRes.planTitle + ' (' + mRes.badge + ') — Use the BibleProject video & book guide above for full literary structure and historical context.')) + '</p>' +
                (BP ? BP.renderSlotQuestionsBox(d, 'morning', mRes) : '') +
              '</div>' +
              (isDefaultMorning && BR ? BR.renderCrossRefs(d) : '') +
            '</div>' +
          '</div>' +
        '</section>' +

        /* ==================== MORNING GUIDED S.O.A.P. + AI STUDY Q&A ==================== */
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">' +
          '<div class="cd space-y-2.5">' +
            '<div class="flex items-start sm:items-center justify-between gap-2">' +
              '<h3 class="text-sm font-extrabold min-w-0 flex-1 leading-snug">✍️ Guided Morning S.O.A.P. Journal (' + esc(mRes.scripture) + ')</h3>' +
              '<span class="tg bg-amber-100 text-amber-950 shrink-0 whitespace-nowrap">S &bull; O &bull; A &bull; P</span>' +
            '</div>' +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-amber-500 text-slate-950 mr-1">S</span>Scripture — Key Verse or Phrase That Stood Out</label>' +
              '<input type="text" data-fsoap-kv="morning" value="' + esc(mSoap.keyVerse || '') + '" placeholder="e.g., ' + esc(mRes.scripture) + ' — copy or note 1 anchoring verse..." class="in" /></div>' +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-indigo-600 text-white mr-1">O</span>Observation — What Do You Notice About God&rsquo;s Character &amp; Truth?</label>' +
              '<textarea rows="2" data-fjrn="obs" placeholder="Key truths, promises, commands, or gospel connections..." class="ta">' + esc(jrn.obs || '') + '</textarea></div>' +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-emerald-600 text-white mr-1">A</span>Application — Wife, Juandré (12), Divan (8), Daniel (5m) &amp; Work/Study</label>' +
              '<textarea rows="2" data-fjrn="app" placeholder="One concrete way to live this out today at home and work..." class="ta">' + esc(jrn.app || '') + '</textarea></div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700"><span class="tg bg-violet-600 text-white mr-1">P</span>Prayer — Written Prayer Response</label>' +
              '<button type="button" data-act="v221-wall-push" data-src="morn" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-800">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-fjrn="prayer" placeholder="Lord, anchor my heart in Your Word today..." class="ta">' + esc(jrn.prayer || '') + '</textarea></div>' +
          '</div>' +

          '<div class="cd space-y-2.5">' +
            '<div class="flex flex-wrap justify-between items-center gap-1.5"><h3 class="text-sm font-extrabold">💬 Interactive ' + esc(tr) + ' Study Q&amp;A (' + esc(mRes.scripture) + ')</h3><div class="flex items-center gap-1.5">' + togglePill + (qa.length ? '<button type="button" data-act="faith-clr-qa" class="bg !py-1">Clear</button>' : '') + '</div></div>' +
            (isPhoneView()
              ? '<select data-v235-faith-chip="1" aria-label="Quick Bible Study Questions" class="sl v235-mob-sel w-full">' +
                  '<option value="">💡 Quick Study Questions on ' + esc(mRes.scripture) + '…</option>' +
                  chips.map(function (q) {
                    var cached = qa.some(function (it) { return normFaithQ(it.q) === normFaithQ(q); });
                    return '<option value="' + esc(q) + '">' + (cached ? '✓ ' : '+ ') + esc(q) + '</option>';
                  }).join('') +
                '</select>'
              : '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">' + chips.map(function (q) {
                  var cached = qa.some(function (it) { return normFaithQ(it.q) === normFaithQ(q); });
                  return '<button type="button" data-act="faith-ask" data-q="' + esc(q) + '" class="text-left p-2 rounded-xl border ' + (cached ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950' : 'border-amber-200 bg-amber-50/70 hover:bg-amber-100 text-amber-950') + ' text-[11px] font-bold">' + (cached ? '✓ ' : '+ ') + esc(q) + '</button>';
                }).join('') + '</div>') +
            '<div class="flex gap-1.5"><input id="faith-q-in" type="text" value="' + esc(st.faithQuestionDraft || '') + '" placeholder="Ask about ' + esc(mRes.scripture) + ' (' + esc(tr) + ')..." class="in" /><button type="button" data-act="faith-ask" class="bp shrink-0">' + (TELC.isBusy('faith-qa') ? '⏳...' : '✨ Ask') + '</button></div>' +
            '<div class="space-y-2 max-h-72 overflow-y-auto">' + (qa.length ? qa.map(function (it) {
              var isHi = _hiQaNorm && normFaithQ(it.q) === _hiQaNorm;
              return '<div class="sc space-y-1 ' + (isHi ? 'ring-2 ring-amber-400 !border-amber-400' : '') + '"><div class="flex justify-between items-start gap-2 text-xs font-extrabold"><span>Q: ' + esc(it.q) + '</span><div class="flex items-center gap-1 shrink-0"><span class="tg ' + (it.ai ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-900') + '">' + (it.ai ? ('✨ ' + (it.tr ? esc(it.tr) + ' • ' : '') + (it.depth === 'deep' ? 'Deep' : 'AI') + (it.meta ? ' • ' + esc(it.meta) : '')) : '📘 Guide') + '</span><button type="button" data-act="faith-ask" data-force="1" data-q="' + esc(it.q) + '" class="px-1.5 py-0.5 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 text-[10px]" title="Regenerate answer in place">🔄</button></div></div><div class="text-xs text-slate-700 whitespace-pre-wrap">' + esc(it.a) + '</div></div>';
            }).join('') : '<div class="text-xs text-slate-400 text-center py-4">Select a reflection question or ask anything about ' + esc(mRes.scripture) + '.</div>') + '</div>' +
          '</div>' +
        '</section>' +

        /* ==================== POSITIONS 2 & 3: 20:00 FAMILY SPACE & EVENING DEVOTIONAL ==================== */
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5 mt-3.5">' +
          '<div id="faith-sec-family" class="faith-sec-anchor cd !border-teal-300 bg-gradient-to-br from-teal-50/70 via-white to-amber-50/40 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-teal-600 text-white">👨‍👩‍👦‍👦 2. 20:00 FAMILY DEVOTIONAL SPACE</span>' +
                '<span class="tg bg-amber-100 text-amber-950">⚓ ' + esc(cfg.famDevoTime||'20:00') + ' • ' + famMin + 'm</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5">' +
                (BP ? BP.renderCompleteStepBtn(d, 'family', fRes) : '') +
                '<button type="button" data-act="start-timer" data-dur="' + famMin + '" data-lbl="20:00 Family Devotional (' + esc(fRes.scripture) + ')" class="bd !py-1 !px-2.5">▶ ' + famMin + 'm</button>' +
                '<button type="button" data-act="v221-tog-faith-blk" data-bid="faith_fam_devo" class="' + (doneFam ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneFam ? '✓ 20:00 Done' : 'Mark Complete') + '</button>' +
              '</div>' +
            '</div>' +
            (BP ? BP.renderSlotPlanBar(d, 'family', fRes) : '') +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<div class="text-xs font-extrabold text-teal-950">📖 ' + esc(fRes.scripture) + ' — ' + esc(fRes.title) + '</div>' +
              '<button type="button" data-act="hoth-jump-bridge" data-hsec="liturgies" class="bg !py-0.5 !px-2 !text-[11px] !border-teal-300 !text-teal-900">🕯️ Bedtime Liturgies &rarr;</button>' +
            '</div>' +
            (BR && BR.renderSlotReader ? BR.renderSlotReader(d, 'family', fRes) : (BR ? BR.renderCompactDrawer(d, 'fam') : '')) +
            '<div class="sc !bg-white space-y-1.5">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="text-[10px] font-extrabold uppercase text-teal-800">Table Guide (Wife, Juandré 12y, Divan 8y &amp; Daniel 5m)</span>' +
                '<button type="button" data-act="v221-faith-fam-ai" class="bg !py-0.5 !px-2 !text-[11px]">' + (TELC.isBusy('faith-fam-ai') ? '⏳...' : '✨ AI Table Guide') + '</button>' +
              '</div>' +
              '<p class="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">' + esc(famD.aiPrompt || defFamPrompt) + '</p>' +
            '</div>' +
            (BP ? BP.renderSlotQuestionsBox(d, 'family', fRes) : '') +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1">Boys&rsquo; Questions &amp; Family Takeaway</label><textarea rows="2" data-ffam="notes" placeholder="Insights from your wife, Juandré &amp; Divan tonight..." class="ta">' + esc(famD.notes || '') + '</textarea></div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700">Family Prayer Requests</label><button type="button" data-act="v221-wall-push" data-src="fam" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-800">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-ffam="prayer" placeholder="Prayers lifted together as a family at 20:00..." class="ta">' + esc(famD.prayer || '') + '</textarea></div>' +
          '</div>' +

          '<div id="faith-sec-evening" class="faith-sec-anchor cd !border-indigo-300 bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/40 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-indigo-900 text-white">🌙 3. EVENING DEVOTIONAL &amp; PRAYER</span>' +
                '<span class="tg bg-amber-100 text-amber-950">' + eveMin + 'm • ' + esc(cfg.bedTime||'22:15') + '</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5">' +
                (BP ? BP.renderCompleteStepBtn(d, 'evening', eRes) : '') +
                '<button type="button" data-act="start-timer" data-dur="' + eveMin + '" data-lbl="Evening Devotional (' + esc(eRes.scripture) + ')" class="bd !py-1 !px-2.5">▶ ' + eveMin + 'm</button>' +
                '<button type="button" data-act="v221-tog-faith-blk" data-bid="faith_eve_devo" class="' + (doneEve ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5">' + (doneEve ? '✓ Evening Done' : 'Mark Complete') + '</button>' +
              '</div>' +
            '</div>' +
            (BP ? BP.renderSlotPlanBar(d, 'evening', eRes) : '') +
            '<div class="text-xs font-extrabold text-indigo-950">📖 ' + esc(eRes.scripture) + ' (' + esc(tr) + ') — ' + esc(eRes.title) + '</div>' +
            (BR && BR.renderSlotReader ? BR.renderSlotReader(d, 'evening', eRes) : (BR ? BR.renderCompactDrawer(d, 'eve') : '')) +
            '<div class="p-2.5 rounded-xl bg-slate-900 text-slate-100 text-xs leading-relaxed"><strong class="text-amber-300">🌙 Peaceful Close:</strong> ' + esc(eRes.theme || ('Close screens in stillness with ' + eRes.scripture + ' — entrusting your marriage, boys, and tomorrow to the Lord before sleep (Psalm 4:8).')) + '</div>' +
            (BP ? BP.renderSlotQuestionsBox(d, 'evening', eRes) : '') +
            '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-amber-500 text-slate-950 mr-1">S</span>Evening Key Verse / Anchoring Promise</label>' +
              '<input type="text" data-fsoap-kv="evening" value="' + esc(eSoap.keyVerse || '') + '" placeholder="e.g., ' + esc(eRes.scripture) + ' — promise to rest on tonight..." class="in" /></div>' +
            '<div><div class="flex items-center justify-between mb-1"><label class="text-xs font-bold text-slate-700"><span class="tg bg-indigo-600 text-white mr-1">O</span>Observation &amp; Evening Gratitude (Mercies Seen Today)</label><button type="button" data-act="v221-wall-push" data-src="eve" class="bg !py-0.5 !px-2 !text-[11px] !text-amber-900">+ Send to Faith Wall</button></div>' +
              '<textarea rows="2" data-feve="gratitude" placeholder="Three quiet mercies from God today..." class="ta">' + esc(eveD.gratitude || '') + '</textarea></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
              '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-emerald-600 text-white mr-1">A</span>Surrender &amp; Rest</label><textarea rows="2" data-feve="surrender" placeholder="Burdens or unfinished tasks handed over tonight..." class="ta">' + esc(eveD.surrender || '') + '</textarea></div>' +
              '<div><label class="block text-xs font-bold text-slate-700 mb-1"><span class="tg bg-violet-600 text-white mr-1">P</span>Closing Night Prayer</label><textarea rows="2" data-feve="prayer" placeholder="Brief closing prayer before sleep..." class="ta">' + esc(eveD.prayer || '') + '</textarea></div>' +
            '</div>' +
          '</div>' +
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
        /* __V231_MP3_ROADMAP_GALLERY_VGM__ */
        (function renderDriveRoadmapSection() {
          var DS = TELC.DriveSync, files = (DS && DS.getFiles) ? DS.getFiles() : [];
          var pend = (DS && DS.getPendingAiFiles) ? DS.getPendingAiFiles() : [];
          var cat = (DS && DS.getCatalog) ? DS.getCatalog() : { syncedAt: 0 };
          var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { folderId: '', apiKey: '' };
          var p1 = files.filter(function (f) { return f.role === 'part1'; })[0];
          var p2 = files.filter(function (f) { return f.role === 'part2'; })[0];
          var ageMin = cat.syncedAt ? Math.max(0, Math.round((Date.now() - cat.syncedAt) / 60000)) : -1;
          var ageLbl = ageMin < 0 ? 'Not synced yet' : (ageMin < 2 ? 'Synced just now' : ageMin < 60 ? ('Synced ' + ageMin + 'm ago') : ('Synced ' + Math.round(ageMin / 60) + 'h ago'));

          var mapsGrid = '<div class="cd space-y-3">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div><h4 class="text-xs font-extrabold uppercase text-slate-600">Grammar Mind Maps (1–16) &amp; Vocab Maps (17–46, 50)</h4>' +
              '<p class="text-[11px] text-slate-500">Tap any <strong>Map Title</strong> to open its visual diagram in-app &bull; Tap <strong>&check;</strong> to mark mastered &bull; Tap <strong>⚑</strong> to flag</p></div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                (p1 ? '<button type="button" data-act="gd-open-map" data-fid="' + esc(p1.id) + '" data-title="Part 1 (Maps 001–060)" class="bg !py-1 !px-2.5 !text-[11px]">📘 Part 1 (001–060)</button>' : '') +
                (p2 ? '<button type="button" data-act="gd-open-map" data-fid="' + esc(p2.id) + '" data-title="Part 2 (Maps 061–120)" class="bg !py-1 !px-2.5 !text-[11px]">📗 Part 2 (061–120)</button>' : '') +
                '<button type="button" data-act="gd-sync-now" class="bp !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('gdrive-sync') ? '⏳ Scanning…' : '🔄 Sync Drive') + '</button>' +
              '</div></div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">' + Object.keys(GMAPS).map(function (n) {
              var md = !!st.mapDone[n], mf = !!st.mapFlag[n], vCode = (DS && DS.ROADMAP_TO_VGM && DS.ROADMAP_TO_VGM[n]) || '';
              return '<div class="p-1.5 rounded-xl border flex items-center gap-1.5 text-xs ' + (mf ? 'border-rose-300 bg-rose-50' : md ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50') + '">' +
                '<button type="button" data-act="tog-map" data-m="' + n + '" class="w-5 h-5 rounded-md border flex items-center justify-center text-[11px] font-extrabold shrink-0 ' + (md ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 text-transparent hover:border-indigo-400') + '" title="Toggle Mastered">&check;</button>' +
                '<button type="button" data-act="gd-open-map" data-rm="' + n + '" data-code="' + esc(vCode) + '" data-title="' + esc('M' + n + ': ' + GMAPS[n]) + '" class="font-bold truncate text-left flex-1 hover:text-indigo-700 hover:underline" title="Open Visual Map in App">M' + n + ': ' + esc(GMAPS[n]) + '</button>' +
                '<button type="button" data-act="flg-map" data-m="' + n + '" class="px-1.5 py-0.5 rounded font-extrabold shrink-0 ' + (mf ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-rose-600') + '" title="Flag for Review">⚑</button></div>';
            }).join('') + '</div>' +
            '<div class="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">' + vMaps.map(function (vn) {
              var vd = !!st.mapDone[vn], vf = !!st.mapFlag[vn];
              return '<div class="inline-flex items-center rounded-xl border overflow-hidden text-xs ' + (vf ? 'border-rose-400 bg-rose-50' : vd ? 'border-emerald-400 bg-emerald-100' : 'border-slate-200 bg-white') + '">' +
                '<button type="button" data-act="tog-map" data-m="' + vn + '" class="px-1.5 py-1 border-r text-[10px] font-extrabold ' + (vd ? 'bg-emerald-600 text-white border-emerald-600' : 'text-slate-400 hover:text-emerald-700') + '" title="Toggle Mastered">&check;</button>' +
                '<button type="button" data-act="gd-open-map" data-rm="' + vn + '" data-title="' + esc('Vocab Mind Map M' + vn) + '" class="px-2 py-1 font-extrabold hover:text-indigo-700 hover:underline" title="Open Vocab Map M' + vn + '">M' + vn + '</button>' +
                '<button type="button" data-act="flg-map" data-m="' + vn + '" class="px-1.5 py-1 border-l text-[10px] ' + (vf ? 'bg-rose-600 text-white' : 'text-slate-400') + '" title="Flag">⚑</button></div>';
            }).join('') + '</div></div>';

          if (pend.length > 0 && DS && DS.scheduleAutoIndex) DS.scheduleAutoIndex(450);
          var stAutoRm = (DS && DS.getAutoIndexStatus) ? DS.getAutoIndexStatus() : { autoEnabled: true, running: TELC.isBusy('gdrive-digest-ai'), batchCap: 6 };
          var newBanner = !pend.length ? '' :
            '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 flex flex-wrap items-center justify-between gap-2 text-xs">' +
              '<div><span class="tg bg-amber-300 text-amber-950 mr-1.5">' + (stAutoRm.running ? ('⏳ AUTO-INDEXING (' + pend.length + ' LEFT)') : ('🔄 ' + pend.length + ' QUEUED FOR AI')) + '</span>' +
              '<strong>Autonomous AI Batch Indexer (' + stAutoRm.batchCap + ' files/batch):</strong> Automatically extracting &amp; saving grammar/vocab digests in the background.</div>' +
              '<div class="flex items-center gap-1.5">' +
                '<button type="button" data-act="gd-tog-auto-index" class="bg !py-1 !px-2.5">' + (stAutoRm.autoEnabled ? '⏸ Pause' : '▶ Resume Auto') + '</button>' +
                (!stAutoRm.running ? '<button type="button" data-act="gd-index-new" class="ba !py-1 !px-3">⚡ Run Batch Now</button>' : '') +
              '</div></div>';

          var galleryShelf = '<div class="cd space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-indigo-600 text-white">📂 GOOGLE DRIVE STUDY LIBRARY</span>' +
                '<span class="text-xs font-extrabold text-slate-900">' + files.length + ' Linked Resource' + (files.length === 1 ? '' : 's') + '</span>' +
                '<span class="text-[11px] text-slate-400">&bull; ' + esc(ageLbl) + ' (Auto-checks every 6h)</span></div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="open-personal-ai" class="bg !py-1 !px-2.5 !text-[11px]">⚙️ Drive Vault</button>' +
                (auth.folderId ? '<a href="https://drive.google.com/drive/folders/' + esc(auth.folderId) + '" target="_blank" rel="noopener noreferrer" class="bg !py-1 !px-2.5 !text-[11px]">↗ Open Drive Folder</a>' : '') +
              '</div></div>' +
            newBanner +
            (files.length ? '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' + files.slice(0, 24).map(function (f) {
              var badge = f.role === 'part1' ? '<span class="tg bg-indigo-100 text-indigo-900">📘 Maps 001–060</span>'
                : f.role === 'part2' ? '<span class="tg bg-emerald-100 text-emerald-900">📗 Maps 061–120</span>'
                : f.role === 'workbook' ? '<span class="tg bg-violet-100 text-violet-900">✍️ Workbook</span>'
                : f.isImg ? '<span class="tg bg-sky-100 text-sky-900">🖼️ Picture</span>'
                : '<span class="tg bg-slate-100 text-slate-700">📄 Study PDF</span>';
              var thumb = (f.isImg && f.thumbnailLink) ? '<img src="' + esc(f.thumbnailLink) + '" alt="" loading="lazy" class="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />' : '';
              return '<div class="sc !bg-white flex items-center justify-between gap-2 text-xs">' +
                '<div class="flex items-center gap-2 min-w-0 flex-1">' + thumb +
                  '<div class="min-w-0"><div class="flex flex-wrap items-center gap-1">' + badge +
                    (f.cached ? '<span class="tg bg-emerald-50 text-emerald-800">⚡ Offline</span>' : '') +
                    (f.digest ? '<span class="tg bg-amber-100 text-amber-950">👩‍🏫 AI Indexed</span>' : (f.isNewForAi ? '<span class="tg bg-rose-100 text-rose-900">🆕 New</span>' : '')) +
                  '</div><button type="button" data-act="gd-open-map" data-fid="' + esc(f.id) + '" data-title="' + esc(f.cleanTitle) + '" class="font-bold text-slate-900 hover:text-indigo-700 hover:underline truncate block text-left w-full mt-0.5">' + esc(f.cleanTitle) + '</button>' +
                  (f.parentName ? '<div class="text-[10px] text-slate-400 truncate">📁 ' + esc(f.parentName) + '</div>' : '') +
                '</div></div>' +
                '<button type="button" data-act="gd-open-map" data-fid="' + esc(f.id) + '" data-title="' + esc(f.cleanTitle) + '" class="bd !py-1 !px-2.5 !text-[11px] shrink-0">View</button></div>';
            }).join('') + '</div>'
            : '<div class="sc text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2"><span>' + (!auth.apiKey ? 'Enable "Google Drive API" on your API key in ⚙️ Settings → ✨ AI Settings, then click Sync Drive.' : 'Click "🔄 Sync Drive" above to index Part 1 (001–060), Part 2 (061–120), and your folder pictures.') + '</span><button type="button" data-act="gd-sync-now" class="bp !py-1 !px-3">🔄 Scan Folder Now</button></div>') +
          '</div>';

          return mapsGrid + galleryShelf;
        })() +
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

    /* __V228_MP3_CLOZE_ORAL_AUDIO__ */
    TELC.compileClozeJson = function (js) {
      if (!js || typeof js !== 'object') return null;
      if (Array.isArray(js.segs) && js.segs.some(function (x) { return typeof x === 'object'; })) {
        return { title: String(js.title || '✨ Custom AI Sprachbausteine Cloze'), src: js.src || '', segs: js.segs };
      }
      var body = String(js.emailWithMarkers || js.email || js.text || '');
      var gaps = Array.isArray(js.gaps) ? js.gaps : [];
      if (!body || !gaps.length) return null;
      var byNum = {};
      gaps.forEach(function (g, i) {
        var n = String(g.num || (i + 1)), opts = Array.isArray(g.opts) ? g.opts.slice(0, 3).map(String) : ['weil','denn','deshalb'];
        var ans = typeof g.ans === 'number' ? Math.max(0, Math.min(opts.length - 1, g.ans)) : Math.max(0, opts.indexOf(String(g.answer || opts[0])));
        byNum[n] = { id:'ai_g' + n, opts:opts, ans:ans, cat:String(g.cat || 'Word Order'), cue:String(g.cue || ('Lücke [' + n + ']: ___')), why:String(g.why || 'Check connector/preposition signal.') };
      });
      var parts = body.split(/(?:\{\{\s*(\d+)\s*\}\}|\[\s*(\d+)\s*\])/), segs = [], used = 0;
      for (var i = 0; i < parts.length; i += 3) {
        if (parts[i]) segs.push(parts[i]);
        var mk = parts[i + 1] || parts[i + 2];
        if (mk && byNum[mk]) { segs.push(byNum[mk]); used++; }
      }
      return used >= 3 ? { title: String(js.title || '✨ Custom AI Sprachbausteine Cloze'), src: js.src || '', segs: segs } : null;
    };

    function resolveActiveCloze(st) {
      var SS = TELC.StudySource, hasAi = Boolean(st.clozeAiData && Array.isArray(st.clozeAiData.segs));
      var m = SS ? SS.get('cloze') : { override:false, preview:false };
      return (hasAi && !(m.override && m.preview)) ? st.clozeAiData : CLOZE;
    }
    function clozeSolvedText(cObj) {
      return (cObj.segs || []).map(function (sg) { return typeof sg === 'string' ? sg : (sg.opts[sg.ans] || ''); }).join('');
    }
    function resolveActiveCards(st) {
      var SS = TELC.StudySource, hasAi = Boolean(Array.isArray(st.drillsAiCards) && st.drillsAiCards.length);
      var m = SS ? SS.get('drills') : { override:false, preview:false };
      return (hasAi && !(m.override && m.preview)) ? st.drillsAiCards : CORE.cards;
    }
    function resolveActiveOral(st) {
      var cat = st.activeOralCat || 'teil1', list = ORAL_PROMPTS[cat] || ORAL_PROMPTS.teil1;
      var idx = Math.min(list.length - 1, st.activeOralIdx || 0);
      var SS = TELC.StudySource, hasAi = Boolean(st.oralAiPrompt && st.oralAiPrompt.title);
      var m = SS ? SS.get('oral') : { override:false, preview:false };
      if (hasAi && !(m.override && m.preview)) {
        return { cur: st.oralAiPrompt, ok: st.oralAiPrompt.id || 'oral_ai', cat: st.oralAiPrompt.cat || cat, isAi: true, list: list, idx: idx };
      }
      return { cur: list[idx], ok: cat + '-' + idx, cat: cat, isAi: false, list: list, idx: idx };
    }
    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.lessons = function (slot) { if (slot && slot.payload) TELC.state.sbAiLesson = JSON.parse(JSON.stringify(slot.payload)); };
      TELC.StudySource.restoreHandlers.cloze = function (slot) { if (slot && slot.payload) { TELC.state.clozeAiData = JSON.parse(JSON.stringify(slot.payload)); TELC.state.sbClozeAnswers = {}; } };
      TELC.StudySource.restoreHandlers.drills = function (slot) { if (slot && slot.payload) TELC.state.drillsAiCards = JSON.parse(JSON.stringify(slot.payload)); };
      TELC.StudySource.restoreHandlers.oral = function (slot) { if (slot && slot.payload) TELC.state.oralAiPrompt = JSON.parse(JSON.stringify(slot.payload)); };
    }

    function resolveActiveSbLesson(st) {
      var SS = TELC.StudySource, hasAi = Boolean(st.sbAiLesson && st.sbAiLesson.title);
      var m = SS ? SS.get('lessons') : { override: false, preview: false };
      if (hasAi && !(m.override && m.preview)) return { act: st.sbAiLesson, isAi: true };
      var cLes = CORE.lessons.filter(function (l) { return l.cat === st.activeSbCat; });
      var hit = cLes.filter(function (l) { return l.id === st.activeSbLesson; })[0] || cLes[0] || CORE.lessons[0];
      return { act: hit, isAi: false, cLes: cLes };
    }

    TELC.studyModules.lessons = { id: 'lessons', label: '🧩 SB Signal Lessons', render: function () {
      var st = TELC.state, SS = TELC.StudySource;
      var hasAi = Boolean(st.sbAiLesson && st.sbAiLesson.title);
      var isLocked = SS ? SS.isLocked('lessons', hasAi) : false;
      var dis = isLocked ? ' disabled style="opacity:.48;cursor:not-allowed"' : '';
      var cats = [['cat1','1. Connectors'],['cat2','2. Time/Cond.'],['cat3','3. Verb+Prep'],['cat4','4. Rel/Inf'],['cat5','5. Cases/Pairs']];
      var res = resolveActiveSbLesson(st), act = res.act;
      var cLes = res.cLes || CORE.lessons.filter(function (l) { return l.cat === st.activeSbCat; });
      var mastCnt = CORE.lessons.filter(function (l) { return st.sbLessonDone[l.id]; }).length;

      var banner = SS ? SS.renderBanner({
        mod: 'lessons', hasCustom: hasAi, count: hasAi ? ((act.quiz || []).length + ' checks') : '',
        fallbackCustomSrc: (st.sbAiLesson && st.sbAiLesson.src) || '👩‍🏫 AI Teacher Signal Lesson',
        builtInLabel: 'Built-In Signal Lessons (' + mastCnt + '/' + CORE.lessons.length + ' Mastered)',
        hint: 'Controlled by 👩‍🏫 AI Teacher — master A2·B1 Sprachbausteine signals & C1/Fachsprache connectors.',
        clearAct: 'sb-rst-ai'
      }) : '';

      var sbPickerHtml = isPhoneView()
        ? '<div class="grid grid-cols-2 gap-1.5">' +
            '<select data-v235-sb-cat="1" aria-label="Signal Category" class="sl v235-mob-sel w-full"' + dis + '>' +
              cats.map(function (c) { return '<option value="' + c[0] + '" ' + (st.activeSbCat === c[0] ? 'selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') +
            '</select>' +
            (!res.isAi
              ? '<select data-v235-sb-les="1" aria-label="Signal Lesson" class="sl v235-mob-sel w-full"' + dis + '>' +
                  cLes.map(function (l) { return '<option value="' + esc(l.id) + '" ' + (l.id === act.id ? 'selected' : '') + '>' + (st.sbLessonDone[l.id] ? '✓ ' : '') + esc(l.label) + '</option>'; }).join('') +
                '</select>'
              : '<div class="flex items-center"><span class="tg bg-indigo-100 text-indigo-900 truncate">✨ ' + esc(act.label || 'AI Signal Unit') + '</span></div>') +
          '</div>' +
          '<div class="flex flex-wrap justify-between items-center gap-1.5">' +
            '<span class="text-[11px] font-bold text-slate-500">Mastered: ' + mastCnt + '/' + CORE.lessons.length + '</span>'
        : '<div class="grid grid-cols-2 sm:grid-cols-5 gap-1.5">' + cats.map(function (c) {
            var on = !res.isAi && st.activeSbCat === c[0];
            return '<button type="button" data-act="sb-cat" data-cid="' + c[0] + '" class="p-2 rounded-xl border text-xs font-extrabold ' + (on ? 'border-violet-600 bg-violet-50 text-violet-950' : 'bg-white border-slate-200') + '"' + dis + '>' + c[1] + '</button>';
          }).join('') + '</div>' +
          '<div class="flex flex-wrap justify-between items-center gap-2">' +
            '<div class="flex flex-wrap gap-1.5">' + (!res.isAi ? cLes.map(function (l) {
              return '<button type="button" data-act="sb-les" data-lid="' + l.id + '" class="' + (l.id === act.id ? 'bd' : 'bg') + '"' + dis + '>' + (st.sbLessonDone[l.id] ? '✓ ' : '') + esc(l.label) + '</button>';
            }).join('') : '<span class="tg bg-indigo-100 text-indigo-900">✨ ' + esc(act.label || 'AI Signal Unit') + '</span>') + '</div>';

      return '<div class="space-y-3">' +
        '<div class="cd space-y-2.5">' + banner + sbPickerHtml +
            '<div class="flex flex-wrap gap-1.5">' +
              (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="lessons" class="ba">🔓 Unlock Built-In Lessons</button>'
                        : '<button type="button" data-act="sb-gen-ai" class="ba">' + (TELC.isBusy('sb-lesson-ai') ? '⏳ Authoring…' : '✨ AI Signal Lesson (Exam + C1 Fach)') + '</button>') +
              '<button type="button" data-act="tog-sbles" data-lid="' + esc(act.id) + '" class="' + (st.sbLessonDone[act.id] ? 'bp !bg-emerald-600' : 'bg') + '">' + (st.sbLessonDone[act.id] ? '✓ Mastered' : 'Mark Mastered') + '</button>' +
            '</div></div></div>' +
        '<div class="cd space-y-3.5"><div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-base font-extrabold">' + esc(act.title) + '</h3><span class="tg bg-indigo-50 text-indigo-900 border border-indigo-200">📦 1 Rule = 1 Box + Example</span></div>' +
          (TELC.TeachingBoxes
            ? TELC.TeachingBoxes.render(TELC.TeachingBoxes.fromSignalLesson(act), { traps: act.traps || [] })
            : ('<div class="p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs leading-relaxed">' + fmtBold(act.signal) + '</div>')) +
          '<div class="pt-2 border-t border-slate-100 space-y-2"><div class="flex justify-between items-center"><span class="text-xs font-extrabold text-indigo-700">' + (act.quiz || []).length + '-Question Signal Check</span><button type="button" data-act="grade-sbq" data-lid="' + esc(act.id) + '" class="bp">' + (TELC.isBusy('sbq-' + act.id) ? '⏳...' : '✨ Grade &amp; Log Corrections') + '</button></div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + (act.quiz || []).map(function (q, qi) {
            var qk = act.id + '-' + qi, pk = Object.prototype.hasOwnProperty.call(st.sbQuizAnswers, qk) ? st.sbQuizAnswers[qk] : null;
            return '<div class="sc space-y-1.5"><div class="text-xs font-bold">' + (qi + 1) + '. ' + esc(q.q) + '</div><div class="flex flex-wrap gap-1.5">' + (q.opts || []).map(function (o, oi) {
              var cls = pk === null ? 'bg' : q.ans === oi ? 'bp !bg-emerald-600' : pk === oi ? 'br' : 'bg opacity-60';
              return '<button type="button" data-act="sbq-pick" data-qk="' + esc(qk) + '" data-oi="' + oi + '" class="' + cls + '">' + esc(o) + '</button>';
            }).join('') + '</div>' + (pk !== null ? '<div class="text-[11px] font-semibold ' + (pk === q.ans ? 'text-emerald-800' : 'text-rose-800') + '">' + esc(q.why) + '</div>' : '') + '</div>';
          }).join('') + '</div>' + (TELC.aiOutputs.grades['sbq_' + act.id] || '') + '</div></div>' +
        (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('lessons', '🧩 SB Signal Lessons') : '') + '</div>';
    }};

    TELC.studyModules.cloze = { id: 'cloze', label: '🧪 Exam Cloze Sim', render: function () {
      var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(st.clozeAiData && Array.isArray(st.clozeAiData.segs));
      var isLocked = SS ? SS.isLocked('cloze', hasAi) : false, activeC = resolveActiveCloze(st);
      var gaps = (activeC.segs || []).filter(function (s) { return typeof s === 'object'; }), right = 0;
      var body = (activeC.segs || []).map(function (sg) {
        if (typeof sg === 'string') return esc(sg).replace(/\n/g, '<br/>');
        var cur = Object.prototype.hasOwnProperty.call(st.sbClozeAnswers, sg.id) ? st.sbClozeAnswers[sg.id] : '';
        if (cur !== '' && Number(cur) === sg.ans) right++;
        var cls = cur === '' ? 'border-indigo-400 bg-indigo-50' : Number(cur) === sg.ans ? 'ok' : 'er';
        return '<select data-cloze="' + esc(sg.id) + '" class="mx-1 rounded-lg border-2 px-2 py-0.5 text-xs font-extrabold ' + cls + '"><option value="">[ ___ ]</option>' + sg.opts.map(function (o, i) { return '<option value="' + i + '" ' + (String(cur) === String(i) ? 'selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
      }).join('');
      var banner = SS ? SS.renderBanner({
        mod:'cloze', hasCustom:hasAi, count:hasAi ? (gaps.length + ' gaps') : '',
        fallbackCustomSrc:(st.clozeAiData && st.clozeAiData.src) || '🧪 Custom AI Sprachbausteine Cloze',
        builtInLabel:'Built-In Exam Cloze (Familienhotel)',
        hint:'Interactive 6-gap dropdown simulation — generate weakness-targeted AI clozes anytime.',
        clearAct:'cloze-rst-ai'
      }) : '';
      var gradedHtml = TELC.aiOutputs.grades.cloze || '';
      return '<div class="space-y-3"><div class="cd space-y-3.5">' + banner +
        '<div class="flex flex-wrap justify-between items-center gap-2"><h3 class="text-sm font-extrabold">' + esc(activeC.title) + '</h3>' +
        '<div class="flex flex-wrap gap-1.5 items-center"><span class="tg bg-indigo-100 text-indigo-800 !text-xs">Score: ' + right + '/' + gaps.length + '</span>' +
          (gradedHtml && TELC.ttsBtn ? TELC.ttsBtn(clozeSolvedText(activeC), 'Read Solved Email') : '') +
          '<button type="button" data-act="grade-cloze" class="bp">' + (TELC.isBusy('cloze-g') ? '⏳...' : '✨ Grade Cloze') + '</button>' +
          '<button type="button" data-act="rst-cloze" class="bg">Reset</button>' +
          (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="cloze" class="ba">🔓 Unlock to Generate New</button>'
                    : '<button type="button" data-act="ai-cloze" class="ba">' + (TELC.isBusy('cloze-ai') ? '⏳ Authoring...' : '✨ Interactive AI Cloze (6 Gaps)') + '</button>') +
        '</div></div>' +
        '<div class="sc !p-4 text-sm leading-8 font-medium">' + body + '</div>' + gradedHtml + '</div>' +
        (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('cloze', '🧪 Exam Cloze Sim') : '') + '</div>';
    }};

    TELC.studyModules.drills = { id: 'drills', label: '🛠️ 7 Repair Cards', render: function () {
      var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(Array.isArray(st.drillsAiCards) && st.drillsAiCards.length);
      var isLocked = SS ? SS.isLocked('drills', hasAi) : false, cards = resolveActiveCards(st);
      var banner = SS ? SS.renderBanner({
        mod:'drills', hasCustom:hasAi, count:hasAi ? (st.drillsAiCards.length + ' cards') : '',
        fallbackCustomSrc:'🛠️ Custom AI Repair Cards', builtInLabel:'Built-In 7 Core Repair Cards',
        hint:'Active 3-sentence production cards — or generate bespoke AI Repair Cards from your Vault.',
        clearAct:'drills-rst-ai'
      }) : '';
      return '<div class="space-y-3">' + TELC.renderLegend() +
        '<div class="cd space-y-2">' + banner + '<div class="flex justify-end">' +
          (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="drills" class="ba">🔓 Unlock Override</button>'
                    : '<button type="button" data-act="drills-gen-ai" class="ba">' + (TELC.isBusy('card-ai') ? '⏳ Building Cards...' : '✨ Generate 4 Vault Repair Cards (AI)') + '</button>') +
        '</div></div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' + cards.map(function (c) {
          var dn = !!st.drillDone[c.id];
          return '<div class="cd space-y-2"><div class="flex justify-between items-start gap-2"><div><span class="tg bg-indigo-100 text-indigo-800">' + esc(c.tag) + '</span><h4 class="text-sm font-extrabold mt-1">' + esc(c.title) + '</h4></div><button type="button" data-act="tog-card" data-cid="' + esc(c.id) + '" class="' + (dn ? 'bp !bg-emerald-600' : 'bg') + '">' + (dn ? '✓ Done' : 'Mark Done') + '</button></div>' +
            '<p class="text-xs text-slate-600">' + esc(c.rule) + '</p><div class="sc text-xs font-semibold flex items-center justify-between gap-2"><span>' + TELC.highlightDE(c.ex) + '</span>' + (TELC.ttsBtn ? TELC.ttsBtn(c.ex, 'Listen') : '') + '</div><div class="text-xs font-bold">Task: ' + esc(c.task) + '</div>' +
            '<textarea rows="2" data-card-in="' + esc(c.id) + '" placeholder="Write your German sentences..." class="ta">' + esc(st.drillTexts[c.id]||'') + '</textarea>' +
            '<div class="flex justify-end"><button type="button" data-act="grade-card" data-cid="' + esc(c.id) + '" class="bd">' + (TELC.isBusy('card-'+c.id) ? '⏳...' : '✨ Grade & Log Corrections') + '</button></div>' + (TELC.aiOutputs.grades['card_'+c.id] || '') + '</div>';
        }).join('') + '</div>' +
        (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('drills', '🛠️ 7 Repair Cards') : '') + '</div>';
    }};

    var briefUi = { openGrade: {}, delAsk: '' };
    function briefSig(promptId, title, text) {
      var body = TELC.normAns(String(text || ''));
      var head = promptId ? String(promptId) : TELC.normAns(String(title || ''));
      return head + '::' + body;
    }
    function dedupeSavedLetters() {
      var raw = Array.isArray(TELC.state.savedLetters) ? TELC.state.savedLetters : [], byBody = {}, out = [], dirty = false;
      raw.forEach(function (l, idx) {
        if (!l || l.deleted) { if (l && l.deleted) out.push(l); return; }
        var bodyNorm = TELC.normAns(l.text || ''); if (!bodyNorm) { dirty = true; return; }
        if (!l.id) { l.id = 'brf_' + (l.ts || (Date.now() - idx * 1000)); dirty = true; }
        var k = bodyNorm.length > 30 ? bodyNorm : briefSig(l.promptId, l.title, l.text);
        var prev = byBody[k];
        if (!prev) {
          byBody[k] = l; out.push(l);
        } else {
          dirty = true;
          if (!prev.grade && l.grade) prev.grade = l.grade;
          if (!prev.promptId && l.promptId) prev.promptId = l.promptId;
          if ((l.updatedAt || 0) > (prev.updatedAt || 0) && l.grade) prev.grade = l.grade;
        }
      });
      if (dirty) TELC.state.savedLetters = out;
      return out.filter(function (x) { return x && !x.deleted; });
    }
    function upsertSavedLetter(wp, text, gradeSnap) {
      var tv = String(text || '').trim(); if (!tv) return { added: false, item: null };
      dedupeSavedLetters();
      var list = TELC.state.savedLetters = TELC.state.savedLetters || [];
      var bodyNorm = TELC.normAns(tv), sig = briefSig(wp.id, wp.title, tv), now = Date.now(), hit = null;
      list.forEach(function (l) {
        if (hit || !l || l.deleted) return;
        var lBody = TELC.normAns(l.text || '');
        if ((bodyNorm.length > 30 && lBody === bodyNorm) || briefSig(l.promptId, l.title, l.text) === sig) hit = l;
      });
      var dObj = curDay(), wc = tv.split(/\s+/).length;
      if (hit) {
        hit.title = wp.title; hit.lvl = wp.lvl; hit.promptId = wp.id; hit.words = wc; hit.text = tv; hit.updatedAt = now;
        if (gradeSnap) hit.grade = gradeSnap;
        var idx = list.indexOf(hit); if (idx > 0) { list.splice(idx, 1); list.unshift(hit); }
        return { added: false, item: hit };
      }
      var entry = { id:'brf_' + now + '_' + Math.floor(Math.random()*99), ts:now, updatedAt:now, promptId:wp.id, lvl:wp.lvl, title:wp.title, date:dObj.shortDate, dayId:dObj.id, words:wc, text:tv, grade:gradeSnap || null, deleted:false };
      list.unshift(entry);
      var actCnt = 0;
      for (var i = 0; i < list.length; i++) { if (!list[i].deleted && ++actCnt > 35) list[i].deleted = true; }
      return { added: true, item: entry };
    }
    function resolveActiveBrief(st) {
      var SS = TELC.StudySource, hasAi = Boolean(st.writeAiPrompt && st.writeAiPrompt.title);
      var m = SS ? SS.get('write') : { override:false, preview:false };
      var useAi = hasAi && !(m.override && m.preview);
      return useAi ? st.writeAiPrompt : (WRITE_PROMPTS.filter(function (w) { return w.id === st.activeWritePrompt; })[0] || WRITE_PROMPTS[0]);
    }
    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.write = function (slot) {
        if (slot && slot.payload) { TELC.state.writeAiPrompt = JSON.parse(JSON.stringify(slot.payload)); }
      };
    }

    TELC.studyModules.write = { id: 'write', label: '✍️ 25m Briefe', render: function () {
      var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(st.writeAiPrompt && st.writeAiPrompt.title);
      var isLocked = SS ? SS.isLocked('write', hasAi) : false;
      var wp = resolveActiveBrief(st), dr = st.writeDrafts[wp.id] || '', wc = dr.trim() ? dr.trim().split(/\s+/).length : 0;
      var saved = dedupeSavedLetters();
      var srcBanner = SS ? SS.renderBanner({
        mod: 'write', hasCustom: hasAi, count: hasAi ? '4 Leitpunkte' : '',
        fallbackCustomSrc: (st.writeAiPrompt && st.writeAiPrompt.src) || '✨ Custom AI Exam Brief',
        builtInLabel: '16 Exam Themes (' + wp.lvl + ')',
        hint: 'Choose from 16 official-style themes or generate a weakness-targeted AI Brief.',
        clearAct: 'write-rst-ai'
      }) : '';

      var savedHtml =
        '<div class="pt-3 border-t border-slate-200 space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<h4 class="text-xs font-extrabold uppercase text-slate-600">📜 Saved Letters &amp; Grading History (' + saved.length + ' Unique)</h4>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<button type="button" data-act="v2426-recover-vault" class="bg !py-0.5 !px-2.5 !text-[11px] font-extrabold !border-amber-300 !text-amber-950" title="Scan up to 250 GitHub commits &amp; local backups to restore missing Saved Letters &amp; Study History (0 duplicates)">' + (TELC.isBusy('vault-recovery') ? '⏳ Scanning History…' : '🛟 Recover Lost Letters') + '</button>' +
              '<span class="text-[11px] text-slate-400">Auto-deduplicated • Syncs PC &amp; Phone</span>' +
            '</div>' +
          '</div>' +
          (!saved.length ? '<div class="text-xs text-slate-500 py-2">No saved letters in active view yet — write &amp; grade above, or tap <strong>🛟 Recover Lost Letters</strong> to restore previous letters from Cloud Sync history.</div>' : '') +
          saved.map(function (l) {
            var g = l.grade, openG = Boolean(briefUi.openGrade[l.id]), askDel = (briefUi.delAsk === l.id);
            return '<div class="sc !bg-white space-y-2 text-xs">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
                  (l.lvl ? '<span class="tg bg-slate-100 text-slate-700">' + esc(l.lvl) + '</span>' : '') +
                  '<strong class="text-slate-900">' + esc(l.title) + ' (' + l.words + 'w)</strong>' +
                  '<span class="text-[11px] text-slate-400">• ' + esc(l.date || '') + '</span>' +
                  (g ? '<span class="tg ' + (g.score >= 75 ? 'bg-emerald-100 text-emerald-900' : g.score >= 60 ? 'bg-amber-100 text-amber-950' : 'bg-rose-100 text-rose-900') + '">Score: ' + g.score + '%</span><span class="tg bg-indigo-50 text-indigo-800">' + esc(g.band) + '</span>' + (g.errs && g.errs.length ? '<span class="tg bg-rose-50 text-rose-800">' + g.errs.length + ' Fix' + (g.errs.length === 1 ? '' : 'es') + '</span>' : '<span class="tg bg-emerald-50 text-emerald-800">✓ 0 Errors</span>') : '<span class="tg bg-slate-100 text-slate-500">Ungraded Draft</span>') +
                '</div>' +
                '<div class="flex flex-wrap items-center gap-1">' +
                  (TELC.ttsBtn ? TELC.ttsBtn((g && g.upg) ? g.upg : l.text, (g && g.upg) ? 'Model' : 'Read') : '') +
                  '<button type="button" data-act="write-load-saved" data-id="' + esc(l.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">📂 Load</button>' +
                  (g ? '<button type="button" data-act="write-tog-saved-g" data-id="' + esc(l.id) + '" class="' + (openG ? 'bd' : 'bp') + ' !py-0.5 !px-2.5 !text-[11px]">' + (openG ? '▲ Hide Grading' : '📋 Grading &amp; Fixes') + '</button>' : '') +
                  (askDel ? '<button type="button" data-act="write-del-yes" data-id="' + esc(l.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Confirm</button><button type="button" data-act="write-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button>'
                          : '<button type="button" data-act="write-del-ask" data-id="' + esc(l.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px] !text-rose-700" title="Delete saved letter">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>') +
                '</div></div>' +
              '<p class="text-slate-600 whitespace-pre-wrap leading-relaxed">' + esc(l.text) + '</p>' +
              (!(g && openG) ? '' : '<div class="p-2.5 rounded-xl bg-indigo-50/50 border border-indigo-200 space-y-2">' +
                '<div class="flex flex-wrap justify-between items-center gap-1 text-[11px]"><span class="font-extrabold text-indigo-950">👩‍🏫 Examiner Feedback (' + esc(g.aiMeta || 'Graded') + ')</span></div>' +
                (g.sum ? '<p class="text-slate-700">' + esc(g.sum) + '</p>' : '') +
                (g.upg ? '<div class="p-2 rounded-xl bg-white border border-emerald-200 flex items-start justify-between gap-2"><div><div class="text-[10px] font-extrabold uppercase text-emerald-800 mb-0.5">✨ B1/B2 Model Upgrade</div><div class="leading-relaxed">' + TELC.highlightDE(g.upg) + '</div></div>' + (TELC.ttsBtn ? TELC.ttsBtn(g.upg, 'Listen') : '') + '</div>' : '') +
                ((g.errs && g.errs.length) ? '<div class="space-y-1">' + g.errs.map(function (e) {
                  return '<div class="p-2 rounded-lg bg-white border border-slate-200 flex items-start justify-between gap-2"><div class="space-y-0.5"><span class="tg bg-violet-100 text-violet-900 mr-1">' + esc(e[0]) + '</span><span class="line-through text-rose-700">❌ ' + esc(e[1]) + '</span> &rarr; <strong>✅ ' + TELC.highlightDE(e[2]) + '</strong>' + (e[3] ? '<div class="text-[11px] text-slate-500">💡 ' + esc(e[3]) + '</div>' : '') + '</div>' + (TELC.ttsBtn ? TELC.ttsBtn(e[2], '', '!py-0 !px-1.5 !text-[10px] shrink-0') : '') + '</div>';
                }).join('') + '</div>' : '<div class="text-emerald-800 font-bold">✓ Clean accuracy — zero errors logged!</div>') +
              '</div>') +
            '</div>';
          }).join('') + '</div>';

      return '<div class="space-y-3">' +
        '<div class="cd space-y-2">' + srcBanner +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<select id="sel-wp" class="sl flex-1 min-w-0 sm:min-w-[240px] max-w-full"' + (isLocked ? ' disabled style="opacity:.5;cursor:not-allowed"' : '') + '>' +
              WRITE_PROMPTS.map(function (w, idx) { return '<option value="' + w.id + '" ' + (w.id === st.activeWritePrompt ? 'selected' : '') + '>' + (idx + 1) + '. [' + esc(w.lvl) + '] ' + esc(w.title) + '</option>'; }).join('') +
            '</select>' +
            (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="write" class="ba">🔓 Unlock to Switch Theme</button>'
                      : '<button type="button" data-act="write-gen-ai" class="ba">' + (TELC.isBusy('brief-ai') ? '⏳ Creating Brief...' : '✨ Generate Custom AI Exam Brief') + '</button>') +
          '</div></div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-3 gap-3.5">' +
          '<div class="cd space-y-2.5">' +
            '<div class="sc"><span class="tg bg-indigo-600 text-white">' + esc(wp.lvl) + '</span><h4 class="text-sm font-extrabold mt-1">' + esc(wp.title) + '</h4><p class="text-xs text-slate-600 mt-1">' + esc(wp.desc) + '</p></div>' +
            '<div><div class="text-xs font-extrabold mb-1">4 Leitpunkte (Check off as you write):</div>' + (wp.pts || []).map(function (p, i) { var lk = wp.id + '-' + i, on = !!st.writeLeitpunkte[lk]; return '<label class="flex items-start gap-2 text-xs py-0.5 cursor-pointer"><input type="checkbox" data-act="tog-lp" data-lk="' + esc(lk) + '" ' + (on ? 'checked' : '') + ' /><span class="' + (on ? 'line-through text-slate-400' : '') + '">' + (i + 1) + '. ' + esc(p) + '</span></label>'; }).join('') + '</div>' +
            '<button type="button" data-act="start-timer" data-dur="25" data-lbl="telc Brief (25:00)" class="bd w-full">⏱️ Start 25:00 Brief Clock</button></div>' +
          '<div class="lg:col-span-2 cd space-y-2.5">' +
            '<div class="flex flex-wrap justify-between items-center gap-2">' + TELC.umlautBar() + '<span id="write-wc" class="tg ' + (wc >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700') + ' !text-xs">' + wc + ' words (Target 80–120)</span></div>' +
            /* __V233_MP5_ORBIT_AND_SYNC__ */ (TELC.LexiconBus && TELC.LexiconBus.renderOrbitStrip ? TELC.LexiconBus.renderOrbitStrip(dr, '🔄 Ecosystem Compounding: Weave 2–3 Orbit Words into Your Brief', '#write-ed') : '') +
            '<textarea id="write-ed" rows="10" placeholder="Sehr geehrte Damen und Herren, / Liebe(r) ..." class="ta !text-sm">' + esc(dr) + '</textarea>' +
            '<div class="flex flex-wrap justify-between gap-2"><div class="flex flex-wrap gap-1.5"><button type="button" data-act="save-brief" class="bg">💾 Save Draft</button><button type="button" data-act="copy-brief" class="bg">📋 Copy</button>' + (dr.trim() && TELC.ttsBtn ? TELC.ttsBtn(dr, 'Read My Draft') : '') + '</div><button type="button" data-act="grade-brief" class="bp">' + (TELC.isBusy('brief') ? '⏳ Grading...' : '✨ Grade Brief &amp; Save History') + '</button></div>' +
            (TELC.aiOutputs.grades['brief_' + wp.id] || TELC.aiOutputs.grades.brief || '') +
            savedHtml +
          '</div></div>' +
        (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('write', '✍️ 25m Briefe') : '') +
      '</div>';
    }};

    /* __V229_MP2_ORAL_ENGINE__ */
    /* __V2313_ORAL_FAST_MIC_AND_GUIDED_ANSWERS__ */
    (function initOralStudioEngine() {
      var ui = {
        mode: 'live', draft: '', interim: '', howToOpen: false, howToQ: '', howToRes: null,
        micOn: false, micReady: false, warmStream: null, sr: null, silenceTimer: null,
        autoResumeAfterTts: false, hintsLoading: false, revTurns: {},
        printOpen: false, prepOpen: false, languaOpen: false
      };

      var PARTNERS = {
        lukas:  { id:'lukas',  name:'Lukas',  icon:'👨',   voice:'role:lukas',  roleTag:'Warm Peer • Schwachhausen', bio:'Du bist Lukas (34, Logistikplaner aus Bremen-Schwachhausen, gehst gern an der Weser joggen und hast einen Hund). Du sprichst warm, natürlich und kollegial. Du hast KEINE drei Söhne — der LERNENDE hat drei Söhne!' },
        julia:  { id:'julia',  name:'Julia',  icon:'👩',   voice:'role:julia',  roleTag:'Expressive • Findorff',     bio:'Du bist Julia (32, Physiotherapeutin aus Bremen-Findorff, fährst gern Rad im Bürgerpark und kochst gern). Du sprichst lebendig, freundlich und natürlich. Du hast KEINE drei Söhne — der LERNENDE hat drei Söhne!' },
        markus: { id:'markus', name:'Markus', icon:'👨‍🔧', voice:'role:markus', roleTag:'Technical / Beruf • Nord', bio:'Du bist Markus (39, Projektingenieur aus Bremen-Nord, strukturiert, praxisnah und lösungsorientiert, ideal für Beruf & Planung). Du hast KEINE drei Söhne — der LERNENDE hat drei Söhne!' },
        sabine: { id:'sabine', name:'Sabine', icon:'👩‍💼', voice:'role:sabine', roleTag:'Articulate • Horn',        bio:'Du bist Sabine (41, Architektin aus Bremen-Horn, klar artikuliert, freundlich aber mit durchdachten Gegenargumenten in Diskussionen). Du hast KEINE drei Söhne — der LERNENDE hat drei Söhne!' }
      };

      function getPartner() {
        var k = String((TELC.state && TELC.state.oralPartner) || 'lukas');
        return PARTNERS[k] || PARTNERS.lukas;
      }

      function getLevelSpec(lvl) {
        var B = TELC.OralBank || { levels:{} };
        return B.levels[lvl || (TELC.state && TELC.state.oralExamLevel) || 'B1'] || B.levels.B1;
      }

      function getTopicsFor(lvl, cat) {
        var B = TELC.OralBank || { topics:{} }, all = (B.topics && B.topics[cat]) || [];
        if (cat === 'stories') return all;
        var hit = all.filter(function (t) { return !Array.isArray(t.lvls) || t.lvls.indexOf(lvl) !== -1; });
        return hit.length ? hit : all;
      }

      function resolveTopic(st) {
        st = st || TELC.state;
        var lvl = st.oralExamLevel || 'B1', cat = st.activeOralCat || 'teil1';
        if (lvl === 'C1' && cat === 'teil3') cat = 'teil2';
        var SS = TELC.StudySource, hasAi = Boolean(st.oralAiPrompt && st.oralAiPrompt.title);
        var m = SS ? SS.get('oral') : { override:false, preview:false };
        var list = getTopicsFor(lvl, cat), idx = Math.min(Math.max(0, list.length - 1), Number(st.activeOralIdx) || 0);
        if (hasAi && !(m.override && m.preview)) {
          return { cur:st.oralAiPrompt, ok:st.oralAiPrompt.id || 'oral_ai', cat:st.oralAiPrompt.cat || cat, lvl:lvl, isAi:true, list:list, idx:idx };
        }
        var cur = list[idx] || { id:'def_t1', title:'Teil 1: Kontaktaufnahme', cue:'Stellen Sie sich natürlich vor.', pts:['Familie & Alltag','Deutschlernen'], rm:['Ich lebe mit meiner Familie in Bremen.'] };
        return { cur:cur, ok:lvl + '_' + cat + '_' + (cur.id || idx), cat:cat, lvl:lvl, isAi:false, list:list, idx:idx };
      }

      function sanitizeSpokenDE(raw) {
        var s = String(raw || '').replace(/```[\s\S]*?```/g, ' ')
          .replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1')
          .replace(/^[\s\-*•#\d.)]+/gm, '').replace(/\[[^\]]*\]/g, ' ')
          .replace(/\([^)]{1,45}\)/g, ' ').replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
          .replace(/\bz\.\s*B\./gi, 'zum Beispiel').replace(/\bd\.\s*h\./gi, 'das heißt')
          .replace(/\bbzw\./gi, 'beziehungsweise').replace(/\bca\./gi, 'zirka')
          .replace(/\s+/g, ' ').trim();
        return s.replace(/^["„“]+|["”]+$/g, '').trim();
      }

      function isCutoffInput(raw) {
        var t = String(raw || '').trim();
        if (!t) return false;
        var wc = t.split(/\s+/).length;
        if (/(\.\.\.|…|[-–—]|,)\s*$/.test(t)) return true;
        if (wc <= 22 && /\b(weil|dass|obwohl|wenn|falls|damit|sodass|indem|während|bevor|ob|mit|für|von|zu|bei|nach|aus|über|auf|um|ohne|gegen|trotz|wegen|und|oder|aber|denn|sondern|der|die|das|den|dem|ein|eine|einen|einem|mein|meine|meinem|meinen|unser|unsere)\s*$/i.test(t)) {
          return true;
        }
        return wc <= 2 && !/[.!?]$/.test(t) && !/^(ja|nein|genau|stimmt|okay|klar|danke|tschüss|hallo|moin)\b/i.test(t);
      }

      /* Rich Beginner-Friendly Complete-Answer Fallback Prompts (2-3 full sentences + full EN translation) */
      function defaultHintsFor(lvl, cat, cur) {
        if (cat === 'teil3') {
          return [
            {
              de: 'Ja, das ist eine super Idee! Lass uns gern am Samstagvormittag um zehn Uhr losgehen, weil unser Baby da am besten gelaunt ist. Falls es regnet, könnten wir stattdessen ins Hallenbad oder ins Museum gehen — was meinst du?',
              en: 'Complete Proposal + Rain Plan: "Yes, that\'s a great idea! Let\'s head out Saturday morning at 10 because our baby is in the best mood then. If it rains, we could go to the indoor pool or museum instead — what do you think?"'
            },
            {
              de: 'Am Samstag klappt es bei mir leider erst ab Mittag, weil unsere beiden älteren Jungs morgens noch Sport haben. Ich kann aber sehr gern mit dem Auto fahren und Getränke sowie Snacks für alle mitbringen. Passt dir dreizehn Uhr?',
              en: 'Complete Time Negotiation + Task Offer: "On Saturday I can unfortunately only make it from noon, because our two older boys have sports in the morning. But I\'d gladly drive and bring drinks and snacks for everyone. Does 1 PM suit you?"'
            },
            {
              de: 'Das klingt nach einem richtig guten Plan, dann halten wir das genauso fest! Ich kümmere mich um die Tickets und schreibe dir am Freitagabend noch kurz eine Nachricht. Sollen wir uns direkt vor dem Eingang treffen?',
              en: 'Complete Agreement + Follow-Up: "That sounds like a really good plan, let\'s lock it in just like that! I\'ll take care of the tickets and send you a quick message Friday evening. Shall we meet right in front of the entrance?"'
            }
          ];
        }
        if (cat === 'teil2') {
          return [
            {
              de: 'Ich stimme dieser Aussage teilweise zu, weil ich das als Vater von drei Söhnen jeden Tag zu Hause erlebe. Einerseits ist es im Alltag enorm praktisch, aber andererseits braucht man klare Regeln. Wie siehst du das aus deiner eigenen Erfahrung?',
              en: 'Complete Balanced Opinion: "I partly agree with this statement because as a father of three sons I experience this every day at home. On one hand it\'s super practical in daily life, but on the other hand you need clear rules. How do you see it from your own experience?"'
            },
            {
              de: 'Ehrlich gesagt sehe ich das ein bisschen anders, denn für Familien spart das unter der Woche extrem viel Zeit und Stress. Natürlich gibt es auch Nachteile, trotzdem überwiegen für mich die Vorteile. Machst du das im Alltag genauso oder eher nicht?',
              en: 'Complete Polite Counter-View: "Honestly I see that a bit differently, because for families it saves a ton of time and stress during the week. Of course there are downsides too, yet for me the advantages outweigh them. Do you do it the same way in daily life or not really?"'
            },
            {
              de: 'Da sprichst du einen wichtigen Punkt an! Bei uns in der Familie versuchen wir immer, eine gesunde Mischung zu finden, damit niemand zu kurz kommt. Glaubst du, dass sich das in Zukunft noch stärker verändern wird?',
              en: 'Complete Agreement + Extension Question: "You\'re raising an important point there! In our family we always try to find a healthy balance so nobody misses out. Do you think this will change even more in the future?"'
            }
          ];
        }
        return [
          {
            de: 'Hallo! Ich wohne mit meiner Frau und unseren drei Jungs in Bremen-Burglesum, ganz in der Nähe vom Knoops Park. Im Moment mache ich ein Sabbatical, damit ich intensiv Deutsch für meine Prüfung lernen kann. Und was machst du beruflich oder in deiner Freizeit?',
            en: 'Complete Personal Introduction: "Hello! I live with my wife and our three boys in Bremen-Burglesum, very close to Knoops Park. Right now I\'m taking a sabbatical so I can study German intensively for my exam. And what do you do for work or in your free time?"'
          },
          {
            de: 'Bei uns zu Hause ist mit zwei großen Söhnen und einem fünf Monate alten Baby natürlich immer viel los! Zum Ausgleich gehe ich gern im Knoops Park spazieren oder trainiere zu Hause am Crosstrainer. Wie entspannst du dich denn nach einem langen Tag?',
            en: 'Complete Family & Routine Answer: "At our home things are naturally always lively with two older sons and a five-month-old baby! For balance I like going for walks in Knoops Park or working out at home on the cross-trainer. How do you relax after a long day?"'
          },
          {
            de: 'Mir macht das Deutschlernen gerade richtig Spaß, vor allem wenn ich frei sprechen und neue Redemittel ausprobieren kann. Mein Ziel ist es, im Januar die telc-Prüfung sicher zu bestehen. Seit wann wohnst du eigentlich schon hier in Bremen?',
            en: 'Complete German-Learning Answer: "I\'m really enjoying learning German right now, especially when I can speak freely and try out new phrases. My goal is to confidently pass the telc exam in January. How long have you actually been living here in Bremen?"'
          }
        ];
      }

      function getFullSpokenDraft() {
        var inp = document.getElementById('oral-live-in');
        var domVal = inp ? String(inp.value || '').trim() : '';
        var memVal = ((ui.draft || '').trim() + ' ' + (ui.interim || '').trim()).trim();
        return domVal.length >= memVal.length ? domVal : memVal;
      }

      function releaseWarmStream() {
        if (ui.warmStream) {
          try { ui.warmStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
          ui.warmStream = null;
        }
      }

      /* Keeps hardware mic stream warm during active sessions so 0 opening words get cut off! */
      function ensureWarmMicStream(cb) {
        if (ui.warmStream) {
          var live = ui.warmStream.getAudioTracks && ui.warmStream.getAudioTracks()[0];
          if (live && live.readyState === 'live') { if (cb) cb(); return; }
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { if (cb) cb(); return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          ui.warmStream = stream;
          if (cb) cb();
        }).catch(function () { if (cb) cb(); });
      }

      function speakPartnerTurn(txt) {
        if (!txt || !TELC.StudioTTS) return;
        TELC.StudioTTS.speak(txt, getPartner().voice, function () {
          /* Hands-Free Continuous Loop: Auto-open user's mic right after Lukas/Julia finishes speaking! */
          if (ui.autoResumeAfterTts && TELC.state && TELC.state.oralHandsFree && !ui.micOn) {
            ui.autoResumeAfterTts = false;
            setTimeout(function () {
              if (TELC.state.oralHandsFree && !ui.micOn && !TELC.isBusy('oral-turn-ai')) {
                startMicCapture();
              }
            }, 220);
          }
        });
      }

      function stopMic(preserveStream) {
        if (ui.silenceTimer) { clearTimeout(ui.silenceTimer); ui.silenceTimer = null; }
        /* Flush any unfinalized interim speech into draft BEFORE stopping so zero words are ever lost! */
        if (ui.interim && ui.interim.trim()) {
          ui.draft = ((ui.draft || '').trim() + ' ' + ui.interim.trim()).trim() + ' ';
          ui.interim = '';
          var inp = document.getElementById('oral-live-in');
          if (inp) inp.value = ui.draft;
        }
        ui.micOn = false; ui.micReady = false;
        if (ui.sr) {
          try { ui.sr.onend = null; ui.sr.onerror = null; ui.sr.stop(); } catch (e) {}
          ui.sr = null;
        }
        if (!preserveStream) releaseWarmStream();
      }

      function scheduleHandsFreeSend() {
        if (ui.silenceTimer) clearTimeout(ui.silenceTimer);
        if (!TELC.state.oralHandsFree) return;
        ui.silenceTimer = setTimeout(function () {
          ui.silenceTimer = null;
          var fullTxt = getFullSpokenDraft();
          if (fullTxt.length >= 3 && !TELC.isBusy('oral-turn-ai')) {
            stopMic(true);
            ui.autoResumeAfterTts = true;
            sendUserTurn(fullTxt);
          }
        }, 2600);
      }

      function updateMicBadgeDom() {
        var btn = document.querySelector('[data-act="oral-live-mic"]');
        if (!btn) return;
        if (!ui.micOn) {
          btn.className = 'bd !py-1.5 !px-3';
          btn.textContent = '🎙️ Speak (de-DE)';
        } else if (!ui.micReady) {
          btn.className = 'ba !py-1.5 !px-3 animate-pulse';
          btn.textContent = '🟡 Mic Warming…';
        } else {
          btn.className = 'bp !bg-emerald-600 !py-1.5 !px-3';
          btn.textContent = '🟢 Speak Now (Tap to Pause)';
        }
      }

      function startMicCapture() {
        var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Rec) { TELC.showToast('Mic Dictation Unavailable', 'Type your German turn in the box below or use Chrome/Edge.', false); return; }
        if (TELC.StudioTTS) { TELC.StudioTTS.stop(); TELC.StudioTTS.warmUp(); }
        stopMic(true);
        ui.micOn = true; ui.micReady = false;
        updateMicBadgeDom();

        ensureWarmMicStream(function () {
          if (!ui.micOn) return;
          try {
            var r = new Rec();
            r.lang = 'de-DE'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
            ui.sr = r;

            r.onaudiostart = function () {
              ui.micReady = true;
              if (TELC.Audio && TELC.Audio.playMicReadyTick) TELC.Audio.playMicReadyTick();
              updateMicBadgeDom();
            };

            r.onresult = function (ev) {
              ui.micReady = true;
              var addFinal = '', inter = '';
              for (var i = ev.resultIndex; i < ev.results.length; i++) {
                if (ev.results[i].isFinal) addFinal += ev.results[i][0].transcript + ' ';
                else inter += ev.results[i][0].transcript;
              }
              if (addFinal.trim()) ui.draft = ((ui.draft || '').trim() + ' ' + addFinal.trim()).trim() + ' ';
              ui.interim = inter;
              var inp = document.getElementById('oral-live-in');
              if (inp) inp.value = ((ui.draft || '') + (inter || '')).trimStart();
              if (addFinal.trim() || inter.trim()) scheduleHandsFreeSend();
            };

            r.onerror = function (ev) {
              var code = (ev && ev.error) || '';
              /* Ignore benign 'no-speech' timeout — let onend seamlessly restart listening! */
              if (code === 'no-speech') return;
              stopMic(false);
              if (TELC.renderCurrentScope) TELC.renderCurrentScope();
            };

            r.onend = function () {
              /* Commit any trailing interim words before restarting so zero syllables are dropped */
              if (ui.interim && ui.interim.trim()) {
                ui.draft = ((ui.draft || '').trim() + ' ' + ui.interim.trim()).trim() + ' ';
                ui.interim = '';
                var inp = document.getElementById('oral-live-in');
                if (inp) inp.value = ui.draft;
              }
              /* Keep restarting smoothly even when Auto-Send is ON until silenceTimer actually fires! */
              if (ui.micOn && !TELC.isBusy('oral-turn-ai')) {
                try { r.start(); return; } catch (e) {
                  setTimeout(function () {
                    if (ui.micOn && !TELC.isBusy('oral-turn-ai')) startMicCapture();
                  }, 150);
                  return;
                }
              }
              ui.micOn = false; ui.micReady = false; ui.sr = null;
              updateMicBadgeDom();
            };

            r.start();
          } catch (e) {
            stopMic(false);
            if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          }
        });
      }

      function toggleMic() {
        if (ui.micOn) {
          ui.autoResumeAfterTts = false;
          stopMic(false);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          return;
        }
        startMicCapture();
      }

      function buildSystemPrompt(sess) {
        var p = PARTNERS[sess.partner] || PARTNERS.lukas, spec = getLevelSpec(sess.level);
        var beruf = sess.beruf ? ' (mit leichtem Berufs-/Arbeitsplatzbezug, telc Beruf)' : '';
        var partTask = sess.cat === 'teil3'
          ? 'TASK MECHANIC (TEIL 3 PLANNING): Negotiate naturally with me. Introduce ONE realistic everyday complication (schedule clash, bad-weather backup, budget, or transport) so we negotiate a compromise.'
          : sess.cat === 'teil2'
            ? 'TASK MECHANIC (TEIL 2 DISCUSSION): Push back constructively at least once with a friendly counterargument or personal example so I justify my opinion.'
            : sess.cat === 'stories'
              ? 'TASK MECHANIC (90s STORY RETELL): Listen to my story retell in spoken Perfekt and ask 1-2 natural follow-up questions.'
              : (sess.level === 'B2' || sess.level === 'C1')
                ? 'TASK MECHANIC (TEIL 1 PRESENTATION): Let me deliver my presentation completely, then react briefly and ask 1-2 authentic follow-up questions.'
                : 'TASK MECHANIC (TEIL 1 KONTAKTAUFNAHME): Warm getting-to-know-you dialogue ("' + spec.reg + '"), share one brief detail from YOUR own persona, and ask me an engaging everyday question.';

        return 'ROLE: ' + p.bio + ' You are my native-level German speaking partner in the ' + spec.label + beruf + ' oral exam.\n' +
          'ABOUT ME (THE USER YOU ARE TALKING TO — NEVER CLAIM MY BIO AS YOUR OWN!): I am a 42-year-old married father of 3 sons (12y, 8y, 5m baby) living in Burglesum, Bremen (near Knoops Park and the Lesum river), currently on sabbatical preparing for my telc exam. Note: Speech-to-text may slightly misspell Bremen landmarks (e.g. "knoopspark" -> Knoops Park, "burglesum" -> Burglesum) — always recognize them naturally as Bremen places!\n' +
          'ACTIVE TOPIC: ' + sess.topicTitle + ' | PROMPT: ' + sess.topicCue + ' | CUES: ' + (sess.topicPts || []).join(' • ') + '\n' +
          'LEVEL: ' + spec.rules + '\n' + partTask + '\n' +
          'STRICT SPOKEN GERMAN & SPEED RULES FOR "spoken":\n' +
          '1. Output ONLY 2 to 3 concise, natural spoken German sentences (22-42 words max so responses return fast and give me maximum speaking time). Zero markdown, zero asterisks, zero emojis, zero stage directions. Spell numbers out as words.\n' +
          '2. Use authentic everyday spoken German: natural modal particles (halt, eben, ja, mal, eigentlich, doch), brief active-listening reactions (Ach schön, Genau, Stimmt, Verstehe), and spoken Perfekt.\n' +
          '3. CUTOFF-RECOVERY: If my turn is marked [CUTOFF_DETECTED] or ends mid-clause on weil/dass/obwohl/mit, DO NOT change the topic — reply only with a short warm prompt like "Ja, sprich ruhig weiter — was wolltest du gerade noch sagen?"\n' +
          '4. COACHING MODE: ' + (sess.coachMode === 'micro' ? 'MICRO-COACH — if my last turn had an obvious grammar/word-order error, put ONE short friendly recasting tip in "microTip" (in ' + (sess.fbLang === 'de' ? 'simple German' : 'English') + '); else "".' : 'FLOW MODE — recast errors naturally inside your German reply and leave "microTip" as "".');
      }

      /* Parallel Background Generator: Detailed 2-3 Sentence Beginner-Friendly Complete Answers! */
      function refreshGuidedHints(silentBackground) {
        var st = TELC.state, sess = st.oralLiveSession, rt = resolveTopic(st);
        if (!sess || !st.oralGuidedPrompts) return;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          sess.hints = defaultHintsFor(st.oralExamLevel, rt.cat, rt.cur);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          return;
        }
        var p = PARTNERS[sess.partner] || getPartner(), lvl = sess.level || st.oralExamLevel || 'B1';
        var lastPartner = sess.turns.filter(function (t) { return t.role === 'partner'; }).slice(-1)[0];
        var recent = sess.turns.slice(-6).map(function (t) { return (t.role === 'user' ? 'Ich (Kandidat)' : p.name) + ': ' + t.text; }).join('\n');

        ui.hintsLoading = true;
        if (!silentBackground && TELC.renderCurrentScope) TELC.renderCurrentScope();

        var sys = 'You are an in-app German speaking coach helping a learner who wants COMPLETE, detailed, ready-to-speak German answers (as if speaking German for the first time) during a live ' + lvl + ' telc oral conversation.\n' +
          'LEARNER REAL-LIFE PROFILE (write from "Ich" perspective): 42-year-old married dad of 3 boys (12y, 8y, 5m baby) living in Bremen-Burglesum (near Knoops Park), wife at home, exercises on cross-trainer/Power Tower, currently on sabbatical studying German.\n' +
          'CRITICAL RULES FOR ALL 3 SUGGESTED RESPONSES:\n' +
          '1. Directly answer and react to ' + p.name + '\'s EXACT last question/statement ("' + ((lastPartner && lastPartner.text) || sess.topicCue) + '") so the conversation flows logically!\n' +
          '2. Give 3 different, COMPLETE 2-to-3-sentence spoken German answers (22 to 38 words each, calibrated to ' + lvl + '): [Sentence 1: direct natural reaction/answer] + [Sentence 2: concrete personal detail/reason with weil/denn/deshalb/obwohl] + [Sentence 3: natural follow-up question or planning proposal back to ' + p.name + '].\n' +
          '3. In "en", provide the COMPLETE word-for-word English translation of the entire German response (prefixed by a 2-word angle like "Option 1 (Family): ...") so a beginner knows 100% of what they are saying.\n' +
          'Return ONLY valid JSON: {"hints":[{"de":"Full 2-3 sentence German response 1","en":"Angle: \\"Full English translation\\""},{"de":"Full 2-3 sentence German response 2","en":"Angle: \\"Full English translation\\""},{"de":"Full 2-3 sentence German response 3","en":"Angle: \\"Full English translation\\""}]}';

        TELC.callAI({
          taskId: 'oral-hint-ai', expectJson: true, temp: 0.5, maxTokens: 900, system: sys,
          prompt: 'Exam Task: ' + sess.topicTitle + ' (' + sess.topicCue + ')\nRecent Conversation:\n' + recent + '\n\nGenerate 3 complete, detailed German responses I can say right now to answer ' + p.name + ':'
        }, function (js) {
          ui.hintsLoading = false;
          if (js && Array.isArray(js.hints) && js.hints.length) {
            sess.hints = js.hints.slice(0, 3);
            TELC.saveState();
          }
          /* Only re-render if user isn't mid-keystroke in the text box */
          var ae = document.activeElement;
          if (!ae || ae.id !== 'oral-live-in') {
            if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          }
        });
      }

      function startSpokenOnboarding() {
        stopMic(false);
        if (TELC.StudioTTS) TELC.StudioTTS.warmUp();
        var st = TELC.state, p = getPartner(), spec = getLevelSpec(st.oralExamLevel);
        var greet = 'Hallo und herzlich willkommen! Ich bin ' + p.name + ', dein Trainingspartner für die mündliche telc Prüfung. Aktuell habe ich ' + spec.label.replace('·', ' bis ') + ' eingestellt. Sag mir einfach kurz: Welches Niveau und welchen Teil wollen wir heute zusammen üben?';
        st.oralLiveSession = {
          id: 'os_' + Date.now(), phase: 'onboarding', level: st.oralExamLevel || 'B1', beruf: !!st.oralBerufMode,
          partner: p.id, coachMode: st.oralCoachMode || 'flow', fbLang: st.oralFeedbackLang || 'en',
          cat: st.activeOralCat || 'teil1', topicId: 'onboard', topicTitle: 'Phase 1: Spoken Setup & Onboarding',
          topicCue: 'Answer in German or English to configure & launch your live simulation.', topicPts: [],
          turns: [{ role:'partner', speaker:p.name, text:greet, ts:Date.now() }],
          hints: [
            { de:'Hallo ' + p.name + '! Ich bereite mich auf die telc B1 Prüfung vor und möchte heute gern Teil eins im Flow-Modus üben.', en:'Setup B1 Teil 1: "Hello! I am preparing for the telc B1 exam and would like to practice Part 1 in Flow Mode today."' },
            { de:'Lass uns bitte direkt mit Teil zwei auf Niveau B1 starten, damit ich das Diskutieren mit Redemitteln üben kann!', en:'Setup B1 Teil 2: "Let\'s start right away with Part 2 at B1 level so I can practice discussing with phrases!"' },
            { de:'Ich möchte heute Teil drei Gemeinsam etwas planen auf B1 üben, bitte mit Mikro-Tipps zwischendurch.', en:'Setup B1 Teil 3: "I would like to practice Part 3 Planning Together at B1 today, please with Micro-Tips along the way."' }
          ],
          report: null
        };
        ui.mode = 'live'; ui.revTurns = {};
        TELC.saveState(true);
        if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        speakPartnerTurn(greet);
      }

      function startLiveSim(customOpts) {
        stopMic(false);
        if (TELC.StudioTTS) TELC.StudioTTS.warmUp();
        var st = TELC.state, p = getPartner(), rt = resolveTopic(st);
        var lvl = (customOpts && customOpts.level) || st.oralExamLevel || 'B1';
        var cat = (customOpts && customOpts.cat) || rt.cat;
        var cur = (customOpts && customOpts.topic) || rt.cur;
        var sess = {
          id: 'os_' + Date.now(), phase: 'live', mockExamId: (customOpts && customOpts.mockExamId) || '',
          mockPartId: (customOpts && customOpts.mockPartId) || '',
          level: lvl, beruf: !!st.oralBerufMode, partner: p.id,
          coachMode: st.oralCoachMode || 'flow', fbLang: st.oralFeedbackLang || 'en',
          cat: cat, topicId: cur.id || rt.ok, topicTitle: cur.title, topicCue: cur.cue, topicPts: cur.pts || [],
          turns: [], hints: defaultHintsFor(lvl, cat, cur), report: null
        };
        st.oralLiveSession = sess; ui.mode = 'live'; ui.revTurns = {};
        var offOpen = cat === 'teil3'
          ? 'Hallo! Schön, dass wir zusammen in der Prüfung sind. Wir sollen ja gemeinsam Folgendes planen: ' + sanitizeSpokenDE(cur.title.split(':').slice(1).join(':') || cur.title) + '. Hast du schon eine Idee, wann und wo wir das am besten machen könnten?'
          : cat === 'teil2'
            ? 'Hallo! Ich habe mir gerade unser Thema ' + sanitizeSpokenDE(cur.title.split(':').slice(1).join(':') || cur.title) + ' durchgelesen. Wie siehst du das denn aus deiner eigenen Erfahrung — stimmst du der Aussage zu?'
            : (lvl === 'B2' || lvl === 'C1')
              ? 'Hallo! Ich bin schon sehr gespannt auf deine kurze Präsentation. Leg gern einfach in Ruhe los, und danach stelle ich dir ein paar Fragen dazu!'
              : 'Hallo, ich bin ' + p.name + ', freut mich sehr dich kennenzulernen! Ich komme hier aus Bremen. Erzähl doch gern mal ein bisschen von dir: Wo wohnst du genau und wie sieht dein Alltag so aus?';

        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          sess.turns.push({ role:'partner', speaker:p.name, text:offOpen, ts:Date.now() });
          TELC.saveState(true); if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          speakPartnerTurn(offOpen); return;
        }
        /* Ultra-fast opening turn (~0.9s): fetch ONLY spoken line first, then generate tailored 3-sentence hints in parallel! */
        var sys = buildSystemPrompt(sess) + '\nReturn ONLY JSON: {"spoken":"warm 2-sentence spoken German opening from YOUR own persona to kick off this exam task and ask me the first natural question"}';
        TELC.callAI({ taskId:'oral-turn-ai', expectJson:true, temp:0.45, maxTokens:260, system:sys, prompt:'Start Phase 2 exam simulation now.' }, function (js) {
          var sp = sanitizeSpokenDE((js && js.spoken) || offOpen) || offOpen;
          sess.turns.push({ role:'partner', speaker:p.name, text:sp, ts:Date.now() });
          TELC.saveState(true);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          speakPartnerTurn(sp);
          if (st.oralGuidedPrompts) refreshGuidedHints(true);
        });
      }

      function syncToMockOralIfLinked(sess, userTxt) {
        if (!sess || !sess.mockPartId || !TELC.state.mockExamRun) return;
        var r = TELC.state.mockExamRun;
        r.oralTexts = r.oralTexts || {};
        r.oralTexts[sess.mockPartId] = ((r.oralTexts[sess.mockPartId] || '').trim() + '\nKandidat: ' + userTxt).trim();
      }

      function sendUserTurn(explicitText) {
        if (TELC.isBusy('oral-turn-ai') || TELC.isBusy('oral-phase3-ai')) return;
        if (TELC.StudioTTS) TELC.StudioTTS.warmUp();
        var wasHandsFree = Boolean(TELC.state && TELC.state.oralHandsFree && (ui.micOn || ui.autoResumeAfterTts));
        var captured = String(explicitText != null ? explicitText : getFullSpokenDraft()).trim();
        stopMic(wasHandsFree);
        if (!captured) { TELC.showToast('Speak or Type First', 'Tap 🎙️ Speak or choose a Guided Prompt below.', false); return; }
        ui.draft = ''; ui.interim = '';
        var inp = document.getElementById('oral-live-in'); if (inp) inp.value = '';
        if (wasHandsFree) ui.autoResumeAfterTts = true;

        var st = TELC.state, sess = st.oralLiveSession;
        if (!sess) { startLiveSim(); sess = st.oralLiveSession; }
        var p = PARTNERS[sess.partner] || getPartner();
        sess.turns.push({ role:'user', speaker:'Du', text:captured, ts:Date.now() });
        syncToMockOralIfLinked(sess, captured);

        if (/redemittel\s+drucken|print\s+redemittel/i.test(captured)) {
          ui.printOpen = true;
          var rmAck = 'Klar, ich habe dein druckbares Redemittelblatt geöffnet! Sag einfach Weiter gehts, sobald wir weitersprechen wollen.';
          sess.turns.push({ role:'partner', speaker:p.name, text:rmAck, ts:Date.now() });
          TELC.saveState(true); if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          return;
        }
        if (/weiter\s+geht'?s/i.test(captured) && ui.printOpen) ui.printOpen = false;
        if (/stopp,?\s*feedback|feedback\s+bitte|prüfung\s+beenden/i.test(captured)) {
          ui.autoResumeAfterTts = false; releaseWarmStream();
          TELC.saveState(true);
          if (typeof TELC.OralStudio.runPhase3Feedback === 'function') TELC.OralStudio.runPhase3Feedback();
          else if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          return;
        }

        if (sess.phase === 'onboarding') {
          if (/\bc1\b/i.test(captured)) st.oralExamLevel = 'C1';
          else if (/\bb2\b/i.test(captured)) st.oralExamLevel = 'B2';
          else if (/a2[\s\-·/]*b1/i.test(captured)) st.oralExamLevel = 'A2-B1';
          else if (/\ba1\b/i.test(captured)) st.oralExamLevel = 'A1';
          else if (/\bb1\b/i.test(captured)) st.oralExamLevel = 'B1';
          if (/teil\s*3|planen|drei/i.test(captured)) st.activeOralCat = 'teil3';
          else if (/teil\s*2|thema|diskussion|zwei/i.test(captured)) st.activeOralCat = 'teil2';
          else if (/teil\s*1|vorstellen|kontakt|präsentation|eins/i.test(captured)) st.activeOralCat = 'teil1';
          if (/mikro|micro/i.test(captured)) st.oralCoachMode = 'micro';
          else if (/flow/i.test(captured)) st.oralCoachMode = 'flow';
          TELC.saveState(true);
          startLiveSim();
          return;
        }

        var cutoff = isCutoffInput(captured);
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          var offReply = cutoff
            ? 'Ja, sprich ruhig in Ruhe weiter — was wolltest du gerade noch sagen?'
            : 'Das klingt wirklich schön im Knoops Park! Und nehmt ihr bei euren Spaziergängen meistens alle drei Jungs mit, oder gehst du manchmal auch allein los?';
          sess.turns.push({ role:'partner', speaker:p.name, text:offReply, ts:Date.now() });
          TELC.saveState(true); if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          speakPartnerTurn(offReply); return;
        }

        var histStr = sess.turns.slice(-8).map(function (t) { return (t.role === 'user' ? 'Kandidat' : p.name) + ': ' + t.text; }).join('\n');
        /* Fast Turn Call: ONLY spoken + optional microTip (~280 maxTokens -> sub-1.2s response!) */
        var jsonSpec = 'Return ONLY JSON: {"spoken":"2-3 concise spoken German sentences reacting naturally and asking/proposing the next conversational step (no markdown/emojis, numbers as words)","microTip":"' + (sess.coachMode === 'micro' ? 'optional 1-line natural phrasing tip or empty string' : '') + '"}';

        TELC.callAI({
          taskId:'oral-turn-ai', expectJson:true, temp:0.46, maxTokens:320,
          system:buildSystemPrompt(sess) + '\n' + jsonSpec,
          prompt:(cutoff ? '[CUTOFF_DETECTED — learner paused mid-thought! Encourage them briefly to finish without taking over]\n' : '') + 'Conversation so far:\n' + histStr
        }, function (js, err) {
          var sp = sanitizeSpokenDE(js && js.spoken);
          if (!sp) sp = cutoff ? 'Nimm dir ruhig Zeit — sprich deinen Satz gern noch zu Ende!' : 'Ach schön, das klingt total gut! Und wie macht ihr das dann meistens am Wochenende?';
          var tip = (sess.coachMode === 'micro' && js && js.microTip) ? String(js.microTip).trim() : '';
          sess.turns.push({ role:'partner', speaker:p.name, text:sp, tip:tip, ts:Date.now() });
          if (sess.mockPartId && TELC.state.mockExamRun) {
            TELC.state.mockExamRun.oralTexts[sess.mockPartId] = ((TELC.state.mockExamRun.oralTexts[sess.mockPartId] || '') + '\n' + p.name + ': ' + sp).trim();
          }
          TELC.saveState(true);
          if (err && err !== 'NO_KEY') TELC.showToast('Partner Notice', 'Used smooth local turn recovery.', false);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          /* 1. Start speaking immediately! 2. Generate updated 2-3 sentence Guided Prompts in parallel! */
          speakPartnerTurn(sp);
          if (st.oralGuidedPrompts && !cutoff) refreshGuidedHints(true);
        });
      }

      function askHowToSay(rawQ) {
        var q = String(rawQ != null ? rawQ : ui.howToQ || '').trim();
        if (!q) { TELC.showToast('Type Word or Idea', 'Enter an English idea to get a complete spoken German answer.', false); return; }
        ui.howToQ = q;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
        var lvl = (TELC.state && TELC.state.oralExamLevel) || 'B1';
        var sys = 'Turn the learner\'s English/partial idea into a complete, natural spoken German response (' + lvl + ' level, 1-2 full sentences) plus a simpler beginner alternative. Return ONLY JSON: {"primary":"complete natural spoken German response","alt":"simpler easy-to-pronounce German version","note":"literal English translation"}.';
        TELC.callAI({ taskId:'oral-hint-ai', expectJson:true, temp:0.3, maxTokens:420, system:sys, prompt:'How do I say this complete thought in spoken German (' + lvl + '): ' + q }, function (js) {
          if (js && js.primary) { ui.howToRes = js; if (TELC.renderCurrentScope) TELC.renderCurrentScope(); }
        });
      }

      TELC.OralStudio = {
        ui: ui, PARTNERS: PARTNERS, getPartner: getPartner, getLevelSpec: getLevelSpec,
        getTopicsFor: getTopicsFor, resolveTopic: resolveTopic, sanitizeSpokenDE: sanitizeSpokenDE,
        isCutoffInput: isCutoffInput, defaultHintsFor: defaultHintsFor, stopMic: stopMic,
        toggleMic: toggleMic, startSpokenOnboarding: startSpokenOnboarding, startLiveSim: startLiveSim,
        sendUserTurn: sendUserTurn, refreshGuidedHints: refreshGuidedHints, askHowToSay: askHowToSay
      };
    })();

    /* __V229_MP3_PHASE3_PRINT_LANGUA__ */
    (function extendOralStudioPhase3AndPrint() {
      var OS = TELC.OralStudio;
      if (!OS) return;

      function snap05(v, mx) {
        return Math.max(0, Math.min(Number(mx) || 0, Math.round((Number(v) || 0) * 2) / 2));
      }

      /* 1. Parallel Langua Master Roleplay Prompt (Full Lukas/Julia Spec + Active Exam Topic) */
      OS.buildMasterLanguaPrompt = function (custom) {
        var st = TELC.state, rt = OS.resolveTopic(st);
        var lvl = (custom && custom.level) || st.oralExamLevel || 'B1';
        var spec = OS.getLevelSpec(lvl), p = OS.getPartner();
        var cur = (custom && custom.topic) || rt.cur, cat = (custom && custom.cat) || rt.cat;
        var coachMode = st.oralCoachMode === 'micro' ? 'Micro-Coach Mode (one brief sentence offering a more natural phrasing before continuing)' : 'Flow Mode (recast errors naturally in your spoken German reply and save full corrections for Phase 3)';
        var fbLang = st.oralFeedbackLang === 'de' ? 'simple, clear German' : 'English';
        var beruf = st.oralBerufMode ? ' (telc Beruf workplace context)' : ' (General telc exam)';

        return '# ROLE & CORE OBJECTIVE\n' +
          'You are "' + p.name + '", my native-level German speaking partner and telc oral exam coach (' + spec.label + beruf + ').\n' +
          'My background: 42-year-old married father of three sons (12y, 8y, 5m baby) living in Bremen, Germany.\n\n' +
          '# ACTIVE EXAM TASK (' + spec.label + ' — Max ' + spec.maxPts + ' pts, Pass ' + spec.passPts + ' pts)\n' +
          '- Part / Title: ' + cur.title + '\n' +
          '- Prompt / Stimulus: ' + cur.cue + '\n' +
          '- Cue Points: ' + (cur.pts || []).join(' • ') + '\n' +
          '- Coaching Preference: ' + coachMode + ' | End-of-Session Feedback Language: ' + fbLang + '\n\n' +
          '# STRICT VOICE & TTS RULES\n' +
          '- Output ONLY plain spoken German sentences during our simulation (2 to 4 short sentences per turn so I get maximum speaking time). No asterisks, bullets, markdown, emojis, or stage directions. Spell numbers and abbreviations out as spoken words.\n' +
          '- Cutoff-Recovery Rule: If my audio cuts off mid-thought or trails off on a connector/preposition (weil, dass, obwohl, mit...), DO NOT take over the turn — say briefly "Ja, sprich ruhig weiter — was wolltest du noch sagen?" so I can finish.\n' +
          '- Spoken Authenticity: Speak natural everyday German (not stiff Schriftsprache) using modal particles (halt, eben, ja, mal, eigentlich, doch), active listening reactions (Ach so, Genau, Stimmt schon, Na ja), and spoken Perfekt (plus war/hatte/konnte/musste/wollte).\n' +
          '- Level Calibration: ' + spec.rules + '\n\n' +
          '# SIMULATION MECHANICS & RESCUE TRIGGERS\n' +
          '- Greet me briefly in German as "' + p.name + '" and start this task right away.\n' +
          '- Push back constructively in discussions (Teil 2), and introduce at least ONE natural everyday complication (schedule clash, bad weather backup, budget, or transport) during planning/requests (Teil 3) so we negotiate a real compromise.\n' +
          '- If I ask "Wie sagt man..." or use an English word, give me the natural spoken German phrase, let me repeat it, and continue.\n' +
          '- If I say "Redemittel drucken", temporarily suspend voice rules and output a printable Redemittel sheet for ' + spec.label + '.\n' +
          '- PHASE 3 FEEDBACK: When I say "Stopp, Feedback bitte" or "Prüfung beenden und bewerten", switch to clean Markdown and provide:\n' +
          '  1. 4 to 5 Natural German & Redemittel Upgrades (what I said -> natural native phrasing at ' + lvl + ').\n' +
          '  2. Top 2 Level-Critical Grammar Fixes (Falsch -> Richtig with short rule).\n' +
          '  3. Official telc 4-Criteria Rubric Score out of ' + spec.maxPts + ' points (Aufgabenbewältigung/Kontaktfähigkeit, Ausdrucksfähigkeit & Redemittel, Formale Richtigkeit, Aussprache/Flüssigkeit) + 3 spoken Redemittel for next session.';
      };

      /* 2. Phase-3 telc Examiner Feedback & Numeric Rubric Scorer */
      OS.runPhase3Feedback = function () {
        if (TELC.isBusy('oral-phase3-ai')) return;
        OS.stopMic(false);
        var st = TELC.state, sess = st.oralLiveSession, rt = OS.resolveTopic(st);
        var lvl = (sess && sess.level) || st.oralExamLevel || 'B1', spec = OS.getLevelSpec(lvl);
        var userTurns = sess ? (sess.turns || []).filter(function (t) { return t.role === 'user'; }) : [];
        var transcript = '';
        if (sess && (sess.turns || []).length >= 2 && userTurns.length >= 1) {
          transcript = sess.turns.map(function (t) { return (t.role === 'user' ? 'Kandidat' : t.speaker) + ': ' + t.text; }).join('\n');
        } else {
          transcript = String((st.oralNotes && st.oralNotes[rt.ok]) || '').trim();
        }
        if (!transcript) {
          TELC.showToast('Speak at Least 1 Turn First', 'Exchange at least one spoken turn with ' + OS.getPartner().name + ' (or paste a Langua transcript) before requesting Phase-3 Feedback.', false);
          return;
        }
        var maxP = spec.maxPts || 75, qMax = maxP / 4, fbLang = st.oralFeedbackLang === 'de' ? 'simple, encouraging German' : 'clear English';
        var topicTitle = (sess && sess.topicTitle) || rt.cur.title;

        function finalizeReport(repObj, corrs, isAi) {
          var c1 = snap05(repObj.c1, qMax), c2 = snap05(repObj.c2, qMax), c3 = snap05(repObj.c3, qMax), c4 = snap05(repObj.c4, qMax);
          var tot = snap05(c1 + c2 + c3 + c4, maxP), pct = Math.round((tot / Math.max(1, maxP)) * 100);
          var passed = tot >= (spec.passPts || Math.round(maxP * 0.6));
          var cleanRep = {
            ts: Date.now(), level: lvl, levelLabel: spec.label, topicTitle: topicTitle,
            total: tot, max: maxP, passPts: spec.passPts, pct: pct, passed: passed, ai: isAi,
            aiMeta: isAi && TELC.aiCfg && TELC.aiCfg.lastModel ? (TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : 'Offline Heuristic',
            c1: c1, c2: c2, c3: c3, c4: c4, qMax: qMax,
            cNotes: repObj.cNotes || {}, summary: repObj.summary || '',
            upgrades: Array.isArray(repObj.upgrades) ? repObj.upgrades.slice(0, 5) : [],
            topFixes: Array.isArray(repObj.topFixes) ? repObj.topFixes.slice(0, 2) : [],
            nextRm: Array.isArray(repObj.nextRm) ? repObj.nextRm.slice(0, 3) : []
          };
          if (!st.oralLiveSession) {
            st.oralLiveSession = { id:'os_' + Date.now(), phase:'feedback', level:lvl, partner:OS.getPartner().id, cat:rt.cat, topicTitle:topicTitle, topicCue:rt.cur.cue, turns:[], hints:[] };
          }
          st.oralLiveSession.phase = 'feedback';
          st.oralLiveSession.report = cleanRep;

          var cap = TELC.logCorrections('Oral Studio (' + lvl + '): ' + topicTitle, corrs || []);
          var upg0 = cleanRep.upgrades[0] ? cleanRep.upgrades[0].nativeDe : '';
          if (TELC.StudyTelemetry) {
            TELC.StudyTelemetry.recordGrade({ mod:'oral', source:'Oral Studio (' + spec.label + ')', taskContext:topicTitle }, {
              score: pct, band: passed ? (lvl + ' Oral Pass (' + tot + '/' + maxP + 'P)') : ('Below 60% (' + tot + '/' + maxP + 'P)'),
              offline: !isAi, _aiMeta: cleanRep.aiMeta, summary: cleanRep.summary, modelUpgradeTagged: upg0, corrections: cap
            }, cap);
          }
          if (rt.cat === 'stories') st.storiesCount = (Number(st.storiesCount) || 0) + 1;
          else st.smallTalkCount = (Number(st.smallTalkCount) || 0) + 1;

          /* Sync straight into active Mock Exam oral run if launched from Mock Exams */
          if (st.oralLiveSession.mockExamId && st.mockExamRun && st.mockExamRun.examId === st.oralLiveSession.mockExamId) {
            st.mockExamRun.languaEval = { c1:c1, c2:c2, c3:c3, c4:c4, total:tot, max:maxP, note:cleanRep.summary, upgradeTagged:upg0 };
          }
          TELC.saveState(true);
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          TELC.showToast(passed ? ('🏆 Oral Pass: ' + tot + '/' + maxP + ' P. (' + pct + '%)') : ('📋 Phase-3 Report: ' + tot + '/' + maxP + ' P.'), cap.length + ' spoken fix(es) synced to Corrections Vault.', false);
        }

        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          var wc = transcript.split(/\s+/).length, est = snap05(maxP * Math.min(0.82, 0.42 + wc / 220), maxP), q = snap05(est / 4, qMax);
          finalizeReport({
            c1:q, c2:q, c3:q, c4:snap05(est - 3 * q, qMax),
            summary:'Offline estimate based on turn length. Connect your personal Gemini key in Settings for full native Redemittel upgrades and grammar extraction.',
            upgrades:[], topFixes:[], nextRm:(rt.cur.rm || []).slice(0, 3).map(function (r) { return { de:r, cue:'Practice aloud' }; })
          }, [], false);
          return;
        }

        var sys = 'You are a licensed telc Deutsch Oral Examiner (' + spec.label + ') delivering the Phase 3 Feedback Report. Write explanations in ' + fbLang + '. Score each of the 4 official telc oral criteria (c1: Task Completion & Partner Interaction / Aufgabenbewältigung & Kontaktfähigkeit, c2: Spoken Expression & Redemittel / Ausdrucksfähigkeit, c3: Formal Grammar Accuracy / Formale Richtigkeit, c4: Pronunciation, Intonation & Natural Flow) out of ' + qMax + ' points in 0.5-point steps (total max ' + maxP + ').\n' +
          'Return ONLY valid JSON:\n' +
          '{"c1":number,"c2":number,"c3":number,"c4":number,"cNotes":{"c1":"1 short line","c2":"1 short line","c3":"1 short line","c4":"1 short line"},"summary":"2 encouraging coaching sentences","upgrades":[{"said":"exact or paraphrased learner line","nativeDe":"natural spoken German upgrade at ' + lvl + ' level","whyRm":"which spoken Redemittel/particle makes this shine"}],"topFixes":[{"pattern":"Recurring Pattern Name","rule":"clear 1-line fix rule","exampleTagged":"5-color corrected example using {m:..}{f:..}{n:..}{p:..}{y:..}"}],"nextRm":[{"de":"spoken German Redemittel phrase","cue":"when to use it"}],"corrections":[{"category":"Word Order|Cases|Conjugation|Prepositions|Vocabulary|Articles","original":"spoken error","correctedTagged":"5-color fix","correctedPlain":"plain fix","quizPrompt":"German cloze with ___","quizAnswer":"exact word(s)","explanation":"1-line rule"}]} (provide 4-5 upgrades, 2 topFixes, and 3 nextRm).';

        TELC.callAI({
          taskId:'oral-phase3-ai', expectJson:true, temp:0.25, maxTokens:2600, system:sys,
          prompt:'Exam Level: ' + spec.label + ' | Task: ' + topicTitle + ' (' + rt.cur.cue + ')\n\nSpoken Session Transcript:\n' + transcript
        }, function (js, err) {
          if (!js || typeof js !== 'object') {
            TELC.showToast('Phase-3 Grader Notice', err || 'Could not parse AI rubric — please retry.', false);
            return;
          }
          finalizeReport(js, js.corrections || [], true);
        });
      };

      OS.renderPhase3Report = function (rep) {
        if (!rep) return '';
        var crits = [
          ['1. Aufgabenbewältigung & Kontakt', rep.c1, (rep.cNotes && rep.cNotes.c1) || 'Task & partner interaction'],
          ['2. Ausdruck & Redemittel', rep.c2, (rep.cNotes && rep.cNotes.c2) || 'Spoken range & particles'],
          ['3. Formale Richtigkeit', rep.c3, (rep.cNotes && rep.cNotes.c3) || 'Verb placement & cases'],
          ['4. Aussprache & Flüssigkeit', rep.c4, (rep.cNotes && rep.cNotes.c4) || 'Natural spoken flow']
        ];
        return '<div class="cd !border-2 ' + (rep.passed ? '!border-emerald-400 bg-emerald-50/30' : '!border-amber-400 bg-amber-50/30') + ' space-y-3 oral-non-print">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg ' + (rep.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white') + ' !text-xs">' + (rep.passed ? '✓ PASSED ORAL HURDLE' : '⚠️ BELOW 60% HURDLE') + '</span>' +
              '<span class="tg bg-indigo-100 text-indigo-900">' + esc(rep.levelLabel) + '</span>' +
              '<span class="tg bg-slate-100 text-slate-700">' + esc(rep.aiMeta || '') + '</span></div>' +
              '<h4 class="text-sm sm:text-base font-extrabold text-slate-900 mt-1">📋 Phase 3 Examiner Report — ' + esc(rep.topicTitle) + '</h4></div>' +
            '<div class="text-right font-mono"><div class="text-xl font-extrabold text-slate-900">' + rep.total + ' / ' + rep.max + ' P. (' + rep.pct + '%)</div>' +
              '<div class="text-[11px] text-slate-500">Pass Mark: ' + rep.passPts + ' P. (60%)</div></div></div>' +
          (rep.summary ? '<p class="text-xs font-medium text-slate-800 leading-relaxed">👩‍🏫 ' + esc(rep.summary) + '</p>' : '') +
          '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' + crits.map(function (c) {
            return '<div class="sc !bg-white space-y-0.5"><div class="flex justify-between items-center text-[11px] font-extrabold"><span>' + esc(c[0]) + '</span><span class="font-mono text-indigo-700">' + c[1] + '/' + rep.qMax + '</span></div><div class="text-[11px] text-slate-500">' + esc(c[2]) + '</div></div>';
          }).join('') + '</div>' +
          (rep.upgrades && rep.upgrades.length ? '<div class="space-y-1.5"><div class="text-xs font-extrabold uppercase text-emerald-900">✨ 1. Natural Spoken German &amp; Redemittel Upgrades</div>' +
            rep.upgrades.map(function (u) {
              return '<div class="sc !bg-white space-y-1 text-xs"><div class="flex items-start justify-between gap-2"><div><div class="text-slate-500">🗣️ You said: <span class="italic">„' + esc(u.said || '') + '“</span></div>' +
                '<div class="font-extrabold text-emerald-950 mt-0.5">✅ Native (' + esc(rep.level) + '): „' + esc(u.nativeDe || '') + '“</div>' +
                (u.whyRm ? '<div class="text-[11px] text-indigo-800">💡 ' + esc(u.whyRm) + '</div>' : '') + '</div>' +
                (TELC.ttsBtn ? TELC.ttsBtn(u.nativeDe, 'Listen', 'shrink-0', OS.getPartner().voice) : '') + '</div></div>';
            }).join('') + '</div>' : '') +
          (rep.topFixes && rep.topFixes.length ? '<div class="space-y-1.5"><div class="text-xs font-extrabold uppercase text-rose-900">🔧 2. Top 2 Level-Critical Grammar Fixes (Synced to Vault)</div><div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
            rep.topFixes.map(function (f) {
              return '<div class="sc !bg-white space-y-1 text-xs"><div class="flex justify-between items-center"><span class="tg bg-rose-100 text-rose-900">' + esc(f.pattern || 'Grammar') + '</span>' + (TELC.ttsBtn && f.exampleTagged ? TELC.ttsBtn(f.exampleTagged, '', '!py-0 !px-1.5 !text-[10px]') : '') + '</div><div class="text-slate-700">' + esc(f.rule || '') + '</div>' + (f.exampleTagged ? '<div class="font-semibold">' + TELC.highlightDE(f.exampleTagged) + '</div>' : '') + '</div>';
            }).join('') + '</div></div>' : '') +
          (rep.nextRm && rep.nextRm.length ? '<div class="space-y-1.5"><div class="text-xs font-extrabold uppercase text-indigo-900">🎯 3. Three Spoken Redemittel to Practice Next Session</div><div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
            rep.nextRm.map(function (r) {
              return '<div class="sc !bg-indigo-50/60 !border-indigo-200 flex items-start justify-between gap-1.5 text-xs"><div><div class="font-extrabold text-indigo-950">„' + esc(r.de || '') + '“</div><div class="text-[11px] text-slate-600">' + esc(r.cue || '') + '</div></div>' + (TELC.ttsBtn ? TELC.ttsBtn(r.de, '', '!py-0.5 !px-1.5 !text-[10px] shrink-0') : '') + '</div>';
            }).join('') + '</div></div>' : '') +
        '</div>';
      };

      /* 3. Printable 1-2 Page Spoken Redemittel Cheat Sheet + AI Personaliser */
      OS.personaliseRedemittelAI = function () {
        if (TELC.isBusy('oral-rm-ai')) return;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
        var st = TELC.state, lvl = st.oralExamLevel || 'B1', spec = OS.getLevelSpec(lvl), rt = OS.resolveTopic(st);
        var wk = (TELC.v19AnalyzeWeaknesses && TELC.v19AnalyzeWeaknesses()) || { ranked:[] };
        var topW = (wk.ranked || []).slice(0, 2).map(function (x) { return x.cat; }).join(' & ') || 'Natural Spoken Connectors';
        var sys = 'Create 6 concise, natural spoken German Redemittel phrases calibrated strictly to ' + spec.label + ' for a 42yo dad of 3 sons in Bremen, tailored to the active topic and his Vault weakness (' + topW + '). Return ONLY JSON: {"items":[["Natural spoken German phrase","Short English cue / when to use it"]]} (6 items, no emojis).';
        TELC.callAI({ taskId:'oral-rm-ai', expectJson:true, temp:0.35, maxTokens:900, system:sys, prompt:'Active Topic: ' + rt.cur.title + ' — ' + rt.cur.cue }, function (js, err) {
          if (js && Array.isArray(js.items) && js.items.length) {
            st.oralCustomRm = st.oralCustomRm || {};
            st.oralCustomRm[lvl] = { topic:rt.cur.title, items:js.items.slice(0, 6) };
            TELC.saveState(true);
            if (TELC.renderCurrentScope) TELC.renderCurrentScope();
            TELC.showToast('✨ Redemittel Sheet Personalised', 'Added 6 bespoke spoken phrases for ' + spec.label + '.', false);
          } else TELC.showToast('AI Notice', err || 'Could not personalise Redemittel.', false);
        });
      };

      OS.buildRedemittelMarkdown = function () {
        var st = TELC.state, lvl = st.oralExamLevel || 'B1', spec = OS.getLevelSpec(lvl);
        var base = ((TELC.OralBank && TELC.OralBank.redemittelSheets) || {})[lvl] || [];
        var cust = st.oralCustomRm && st.oralCustomRm[lvl];
        var lines = ['# Printable Spoken Redemittel Cheat Sheet — ' + spec.label, ''];
        base.forEach(function (sec) {
          lines.push('## ' + sec[0]);
          (sec[1] || []).forEach(function (row) { lines.push('- ' + row[0] + ' — ' + row[1]); });
          lines.push('');
        });
        if (cust && Array.isArray(cust.items) && cust.items.length) {
          lines.push('## Bespoke Topic & Vault Phrases (' + cust.topic + ')');
          cust.items.forEach(function (row) { lines.push('- ' + row[0] + ' — ' + row[1]); });
          lines.push('');
        }
        lines.push("Ready to continue our voice practice? Just say 'Weiter geht's'!");
        return lines.join('\n');
      };

      OS.printRedemittel = function () {
        OS.ui.printOpen = true;
        if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        document.body.classList.add('printing-redemittel');
        setTimeout(function () {
          try { window.print(); } finally {
            setTimeout(function () { document.body.classList.remove('printing-redemittel'); }, 450);
          }
        }, 120);
      };

      OS.renderPrintSheet = function () {
        if (!OS.ui.printOpen) return '';
        var st = TELC.state, lvl = st.oralExamLevel || 'B1', spec = OS.getLevelSpec(lvl);
        var secs = (((TELC.OralBank && TELC.OralBank.redemittelSheets) || {})[lvl] || []).slice();
        var cust = st.oralCustomRm && st.oralCustomRm[lvl];
        if (cust && Array.isArray(cust.items) && cust.items.length) {
          secs.push(['Personalised Phrases: ' + cust.topic, cust.items]);
        }
        return '<div id="oral-print-sheet" class="cd !border-slate-400 !bg-white text-slate-950 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-slate-900">' +
            '<div><h3 class="text-base font-extrabold text-black">Printable Spoken Redemittel Cheat Sheet — ' + esc(spec.label) + '</h3>' +
            '<p class="text-[11px] text-slate-600">Exam Format: ' + spec.prepMin + 'm Prep • ' + spec.examMin + 'm Speaking • Max ' + spec.maxPts + ' pts (Pass ' + spec.passPts + ' pts / 60%) • Register: ' + esc(spec.reg) + '</p></div>' +
            '<div class="flex flex-wrap gap-1.5 no-print">' +
              '<button type="button" data-act="oral-rm-ai-gen" class="ba !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('oral-rm-ai') ? '⏳ Personalising...' : '✨ Personalise with AI') + '</button>' +
              '<button type="button" data-act="oral-rm-copy" class="bg !py-1 !px-2.5 !text-[11px]">📋 Copy Markdown</button>' +
              '<button type="button" data-act="oral-rm-print-now" class="bp !py-1 !px-3 !text-[11px]">🖨️ Print / Save PDF</button>' +
              '<button type="button" data-act="oral-rm-close" class="bd !py-1 !px-2.5 !text-[11px]">▶ Weiter geht&rsquo;s!</button></div></div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + secs.map(function (sec) {
            return '<div class="rm-sec p-2.5 rounded-lg border border-slate-300 space-y-1">' +
              '<div class="text-xs font-extrabold uppercase tracking-wide border-b border-slate-200 pb-1 text-black">' + esc(sec[0]) + '</div>' +
              '<div class="space-y-1 text-xs">' + (sec[1] || []).map(function (row) {
                return '<div class="flex items-start justify-between gap-2 py-0.5 border-b border-slate-100 last:border-0">' +
                  '<div><span class="font-bold text-black">' + esc(row[0]) + '</span> <span class="text-slate-600">— ' + esc(row[1]) + '</span></div>' +
                  '<span class="no-print shrink-0">' + (TELC.ttsBtn ? TELC.ttsBtn(row[0], '', '!py-0 !px-1.5 !text-[10px]') : '') + '</span></div>';
              }).join('') + '</div></div>';
          }).join('') + '</div>' +
          '<div class="pt-1 border-t border-slate-300 flex items-center justify-between text-xs">' +
            '<span class="font-semibold text-slate-800">Ready to continue our voice practice? Just say &ldquo;Weiter geht&rsquo;s!&rdquo;</span>' +
            '<button type="button" data-act="oral-rm-close" class="bp !py-1 !px-3 no-print">🗣️ Weiter geht&rsquo;s (Resume Voice)</button></div>' +
        '</div>';
      };
    })();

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
    /* __V229_MP4_ORAL_STUDIO_UI__ */
    TELC.studyModules.oral = { id: 'oral', label: '🎙️ Oral & Speaking Studio', render: function () {
      var st = TELC.state, OS = TELC.OralStudio, SS = TELC.StudySource;
      var ui = OS.ui, lvl = st.oralExamLevel || 'B1', spec = OS.getLevelSpec(lvl), p = OS.getPartner();
      var hasAi = Boolean(st.oralAiPrompt && st.oralAiPrompt.title), isLocked = SS ? SS.isLocked('oral', hasAi) : false;
      var dis = isLocked ? ' disabled style="opacity:.48;cursor:not-allowed"' : '';
      var rt = OS.resolveTopic(st), cur = rt.cur, ok = rt.ok, cat = rt.cat, list = rt.list, idx = rt.idx;
      var sess = st.oralLiveSession, isRec = (oralHub.recKey === ok), isPlay = (oralHub.playingKey === ok), isDic = (oralHub.srKey === ok), hasMemo = Boolean(oralHub.memos[ok]);
      var banner = SS ? SS.renderBanner({
        mod:'oral', hasCustom:hasAi, count:hasAi ? esc(cur.cat || lvl) : '',
        fallbackCustomSrc:(st.oralAiPrompt && st.oralAiPrompt.src) || '🎙️ AI Speaking Assignment',
        builtInLabel:spec.label + ' (' + spec.maxPts + 'P • Pass ' + spec.passPts + 'P)',
        hint:'Exam-focused speaking studio with live Lukas/Julia voice simulation & parallel Langua roleplay.',
        clearAct:'oral-rst-ai'
      }) : '';

      var levelBar = '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1">' +
          '<span class="text-[10px] font-extrabold uppercase text-slate-500 mr-1">Exam:</span>' +
          [['A1','A1'],['A2-B1','A2·B1 (Allg.)'],['B1','B1'],['B2','B2'],['C1','C1']].map(function (lv) {
            return '<button type="button" data-act="oral-set-lvl" data-lvl="' + lv[0] + '" class="' + (lvl === lv[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-xs"' + dis + '>' + lv[1] + '</button>';
          }).join('') +
          (lvl === 'B1' || lvl === 'B2' ? '<button type="button" data-act="oral-tog-beruf" class="' + (st.oralBerufMode ? 'bd' : 'bg') + ' !py-1 !px-2 !text-[11px]" title="Toggle workplace/Beruf context">💼 Beruf: ' + (st.oralBerufMode ? 'ON' : 'OFF') + '</button>' : '') +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="oral-mode" data-m="live" class="' + (ui.mode !== 'langua' ? 'bp !bg-indigo-600' : 'bg') + ' !py-1 !px-3 !text-xs">🗣️ Live Partner (' + esc(p.name) + ')</button>' +
          '<button type="button" data-act="oral-mode" data-m="langua" class="' + (ui.mode === 'langua' ? 'ba' : 'bg') + ' !py-1 !px-3 !text-xs">📱 Parallel Langua App</button>' +
          '<button type="button" data-act="oral-rm-open" class="' + (ui.printOpen ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-xs">🖨️ Printable Redemittel</button>' +
        '</div></div>';

      var coachBar = '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-slate-100 text-[11px]">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          (function () {
          var VC = TELC.VoiceCasting, cp = VC ? VC.getPrefs() : {};
          var curModel = cp[p.id] || 'de-DE-Wavenet-D';
          var exModel = cp.examiner || 'de-DE-Wavenet-C';
          return '<select data-oral-partner-sel="1" aria-label="Select Oral Exam Partner Persona" class="sl !py-1 !px-2 !text-[11px] font-extrabold">' +
            Object.keys(OS.PARTNERS).map(function (pk) {
              var po = OS.PARTNERS[pk];
              return '<option value="' + esc(pk) + '" ' + (p.id === pk ? 'selected' : '') + '>' + po.icon + ' Partner: ' + esc(po.name + ' (' + po.roleTag + ')') + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" data-act="oral-surprise-partner" class="bg !py-1 !px-2 !text-[11px]" title="Pick a surprise exam partner to simulate real exam day">🎲</button>' +
          (VC ? '<select data-oral-voice-model="' + esc(p.id) + '" aria-label="Partner Natural Voice Model" class="sl !py-1 !px-2 !text-[11px] max-w-[195px]">' +
            VC.DE_VOICES.map(function (v) { return '<option value="' + esc(v.id) + '" ' + (curModel === v.id ? 'selected' : '') + '>' + esc(v.label) + '</option>'; }).join('') +
          '</select>' : '') +
          '<button type="button" data-act="oral-audition-partner" class="bg !py-1 !px-2 !text-[11px]" title="Preview active partner voice">🔊</button>' +
          (VC ? '<select data-oral-examiner-voice="1" aria-label="Official Examiner Voice" class="sl !py-1 !px-2 !text-[11px] max-w-[185px]" title="Separate Official telc Examiner Voice">' +
            [['de-DE-Wavenet-C','🧐 Prüferin (WaveNet-C)'],['de-DE-Wavenet-B','🧐 Prüfer (WaveNet-B)'],['de-DE-Studio-C','🧐 Prüferin (Studio-C)'],['de-DE-Studio-B','🧐 Prüfer (Studio-B)']].map(function (ev) {
              return '<option value="' + ev[0] + '" ' + (exModel === ev[0] ? 'selected' : '') + '>' + ev[1] + '</option>';
            }).join('') +
          '</select>' : '');
        })() +
          '<button type="button" data-act="oral-tog-coach" class="bg !py-1 !px-2.5 font-extrabold">' + (st.oralCoachMode === 'micro' ? '🎯 Micro-Coach (1-line tip)' : '🌊 Flow Mode (Recast)') + '</button>' +
          '<button type="button" data-act="oral-tog-fblang" class="bg !py-1 !px-2">' + (st.oralFeedbackLang === 'de' ? '🇩🇪 Feedback: DE' : '🇬🇧 Feedback: EN') + '</button></div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="oral-tog-guided" class="' + (st.oralGuidedPrompts ? 'ba' : 'bg') + ' !py-1 !px-2.5 font-extrabold" title="Show Langua-style suggested German replies &amp; rescue prompts, or turn OFF to practice solo">' + (st.oralGuidedPrompts ? '💡 Guided Prompts: ON' : '💡 Guided Prompts: OFF (Solo)') + '</button>' +
          '<button type="button" data-act="oral-tog-ear" class="' + (st.oralEarMode ? 'bd' : 'bg') + ' !py-1 !px-2.5" title="Blur partner text so you rely on your ears first">' + (st.oralEarMode ? '🙈 Ear-Blur: ON' : '👁️ Text: Visible') + '</button></div></div>';

      var partTabs = (spec.parts || []).map(function (pt) {
        var on = !isLocked && cat === pt[0];
        return '<button type="button" data-act="oral-cat" data-cat="' + pt[0] + '" class="' + (on ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-xs"' + dis + '>' + esc(pt[1]) + '</button>';
      }).join('');

      var topicRow = '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">' +
        '<div class="flex flex-wrap items-center gap-1.5">' + partTabs +
          '<button type="button" data-act="oral-tog-story" class="' + (cat === 'stories' ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px] !border-dashed" title="Optional closed-book Kindle story retell">' + (cat === 'stories' ? '📖 Optional Story Retell (Active)' : '📖 + Optional Story Retell') + '</button></div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          (!rt.isAi && list.length > 1 ? '<select id="oral-topic-sel" class="sl !py-1 !text-xs max-w-[230px]"' + dis + '>' + list.map(function (t, ti) { return '<option value="' + ti + '" ' + (ti === idx ? 'selected' : '') + '>' + (ti + 1) + '. ' + esc(t.title) + '</option>'; }).join('') + '</select><button type="button" data-act="oral-next" class="bg !py-1 !px-2 !text-xs"' + dis + ' title="Next theme">🔄</button>' : '') +
          (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="oral" class="ba !py-1 !px-2.5 !text-xs">🔓 Unlock</button>'
                    : '<button type="button" data-act="oral-gen-ai" class="ba !py-1 !px-2.5 !text-xs">' + (TELC.isBusy('oral-ai') ? '⏳...' : '✨ AI Exam Topic') + '</button>') +
        '</div></div>';

      /* Left Card: Official Exam Prompt Sheet, Timers, 20m Stichwort-Notizzettel & Spoken Redemittel */
      var leftSheet = '<div class="cd space-y-2.5 oral-non-print">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><h4 class="text-sm font-extrabold text-slate-900">' + esc(cur.title) + '</h4>' +
          '<div class="flex flex-wrap gap-1">' +
            (TELC.ttsBtn ? TELC.ttsBtn(cur.cue, 'Examiner Prompt', '', 'role:examiner') : '') +
            (spec.prepMin ? '<button type="button" data-act="start-timer" data-dur="' + spec.prepMin + '" data-lbl="' + esc(lvl + ' Oral Prep (' + spec.prepMin + 'm)') + '" class="bg !py-1 !px-2 !text-[11px]">⏱️ ' + spec.prepMin + 'm Prep</button>' : '') +
            '<button type="button" data-act="start-timer" data-dur="4" data-lbl="' + esc(cur.title) + '" class="bd !py-1 !px-2 !text-[11px]">⏱️ 4:00</button>' +
            '<button type="button" data-act="start-timer" data-dur="' + spec.examMin + '" data-lbl="' + esc(spec.label + ' Full Oral') + '" class="bp !py-1 !px-2 !text-[11px]">⏱️ ' + spec.examMin + 'm Sim</button></div></div>' +
        '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold leading-relaxed">' + esc(cur.cue) + '</div>' +
        '<ul class="text-xs text-slate-700 space-y-1 pl-1">' + (cur.pts || []).map(function (pt) { return '<li>&bull; ' + esc(pt) + '</li>'; }).join('') + '</ul>' +
        '<div class="pt-1 border-t border-slate-100 space-y-1.5">' +
          '<div class="flex items-center justify-between"><button type="button" data-act="oral-tog-prep" class="text-[11px] font-extrabold text-indigo-800 hover:underline">' + (ui.prepOpen ? '▲ Hide 20m Prep Notizzettel' : '📝 Open 20m Prep Notizzettel (Keywords Only — No Full Sentences!)') + '</button>' +
            '<button type="button" data-act="step-cnt" data-ck="' + (cat === 'stories' ? 'storiesCount' : 'smallTalkCount') + '" data-mx="99" data-d="1" class="text-[11px] font-extrabold text-emerald-800 hover:underline">✓ Log +1 (' + (cat === 'stories' ? (st.storiesCount||0) : (st.smallTalkCount||0)) + ')</button></div>' +
          (!ui.prepOpen ? '' : '<textarea id="oral-prep-ed" rows="3" placeholder="Jot short German bullet keywords only (just like the official 20-minute telc Vorbereitungsraum sheet)…" class="ta !text-xs">' + esc((st.oralPrepNotes && st.oralPrepNotes[ok]) || '') + '</textarea>') +
        '</div>' +
        '<div class="pt-1"><div class="text-[11px] font-extrabold uppercase text-slate-500 mb-1">Key Spoken Redemittel (Tap + to insert or 🔊 to shadow):</div><div class="space-y-1">' +
          (cur.rm || []).map(function (r) {
            return '<div class="flex items-center gap-1.5"><button type="button" data-act="ins-rm" data-rm="' + esc(r) + '" class="flex-1 text-left p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold text-emerald-950">+ „' + esc(r) + '“</button>' + (TELC.ttsBtn ? TELC.ttsBtn(r, '', '!py-1.5 !px-2 shrink-0', p.voice) : '') + '</div>';
          }).join('') + '</div></div></div>';

      /* Right Card: Mode A (Live Lukas/Julia Voice Partner) OR Mode B (Parallel Langua Bridge) */
      var rightCol = '';
      if (ui.mode !== 'langua') {
        var turns = (sess && Array.isArray(sess.turns)) ? sess.turns : [];
        var hints = (sess && Array.isArray(sess.hints) && sess.hints.length) ? sess.hints : OS.defaultHintsFor(lvl, cat, cur);
        var chatHtml = turns.length ? turns.map(function (t, ti) {
          var isU = (t.role === 'user'), blur = (!isU && st.oralEarMode && !ui.revTurns[ti]);
          return '<div class="flex flex-col ' + (isU ? 'items-end' : 'items-start') + '">' +
            '<div class="max-w-[92%] rounded-2xl px-3 py-2 text-xs space-y-1 ' + (isU ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-900 shadow-sm') + '">' +
              '<div class="flex items-center justify-between gap-2 text-[10px] font-extrabold ' + (isU ? 'text-indigo-200' : 'text-indigo-900') + '">' +
                '<span>' + (isU ? '🗣️ Du' : (p.icon + ' ' + esc(t.speaker || p.name))) + '</span>' +
                (!isU ? '<div class="flex items-center gap-1">' + (st.oralEarMode ? '<button type="button" data-act="oral-rev-turn" data-ti="' + ti + '" class="underline text-[10px]">' + (blur ? '👁️ Reveal' : 'Hide') + '</button>' : '') + (TELC.ttsBtn ? TELC.ttsBtn(t.text, 'Replay', '!py-0 !px-1.5 !text-[10px]', p.voice) : '') + '</div>' : '') +
              '</div>' +
              '<div ' + (blur ? 'data-act="oral-rev-turn" data-ti="' + ti + '" title="Tap to reveal German text"' : '') + ' class="leading-relaxed ' + (blur ? 'oral-ear-blur' : '') + '">' + esc(t.text) + '</div>' +
              (t.tip ? '<div class="p-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-950 font-semibold">🎯 Micro-Coach: ' + esc(t.tip) + '</div>' : '') +
            '</div></div>';
        }).join('') : '<div class="text-xs text-slate-500 text-center py-8 space-y-2"><div class="font-extrabold text-slate-800">' + p.icon + ' Ready to speak with ' + esc(p.name) + ' (' + esc(spec.label) + ')!</div><div>Tap <strong>▶️ Start Live Simulation</strong> for this task, or <strong>👋 Spoken Onboarding</strong> for a guided voice check-in.</div></div>';

        var guidedHtml = st.oralGuidedPrompts
          ? '<div class="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 space-y-2 text-xs">' +
              '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
                '<span class="font-extrabold text-amber-950">💡 Guided Prompts (What you can say next)</span>' +
                '<div class="flex items-center gap-1">' +
                  '<button type="button" data-act="oral-howto-tog" class="' + (ui.howToOpen ? 'bd' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">🆘 „Wie sagt man…?“</button>' +
                  '<button type="button" data-act="oral-refresh-hints" class="bg !py-0.5 !px-2 !text-[11px]">' + (TELC.isBusy('oral-hint-ai') ? '⏳...' : '🔄 New Ideas') + '</button>' +
                  '<button type="button" data-act="oral-tog-guided" class="bg !py-0.5 !px-2 !text-[10px] !text-slate-500" title="Hide prompts for solo practice">Hide</button></div></div>' +
              (!ui.howToOpen ? '' : '<div class="p-2 rounded-lg bg-white border border-amber-300 space-y-1.5"><div class="flex gap-1.5"><input id="oral-howto-in" type="text" value="' + esc(ui.howToQ || '') + '" placeholder="Type English or partial thought (e.g. How do I suggest Sunday instead?)..." class="in !py-1" /><button type="button" data-act="oral-howto-ask" class="bp !py-1 !px-2.5 shrink-0">Translate</button></div>' +
                (ui.howToRes ? '<div class="space-y-1 text-[11px] pt-1"><div class="flex items-center justify-between gap-1.5 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1"><button type="button" data-act="oral-use-hint" data-de="' + esc(ui.howToRes.primary) + '" class="text-left font-bold text-emerald-950 flex-1">+ „' + esc(ui.howToRes.primary) + '“</button>' + (TELC.ttsBtn ? TELC.ttsBtn(ui.howToRes.primary, '', '!py-0 !px-1.5 !text-[10px]', p.voice) : '') + '</div>' +
                (ui.howToRes.alt ? '<div class="flex items-center justify-between gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1"><button type="button" data-act="oral-use-hint" data-de="' + esc(ui.howToRes.alt) + '" class="text-left font-semibold text-slate-800 flex-1">+ Alt: „' + esc(ui.howToRes.alt) + '“</button>' + (TELC.ttsBtn ? TELC.ttsBtn(ui.howToRes.alt, '', '!py-0 !px-1.5 !text-[10px]', p.voice) : '') + '</div>' : '') + '</div>' : '') + '</div>') +
              '<div class="space-y-1.5">' + (ui.hintsLoading ? '<div class="text-[11px] font-bold text-amber-900 animate-pulse py-1">⏳ Tailoring 3 complete German answers to ' + esc(p.name) + '&rsquo;s question…</div>' : '') + hints.map(function (h, hi) {
                return '<div class="bg-white border border-amber-200/90 rounded-xl p-2.5 space-y-1.5 shadow-sm">' +
                  '<div class="text-xs font-extrabold text-slate-900 leading-relaxed">Option ' + (hi + 1) + ': „' + esc(h.de) + '“</div>' +
                  (h.en ? '<div class="text-[11px] text-slate-600 leading-snug bg-slate-50 rounded-lg px-2 py-1 border border-slate-100">🇬🇧 ' + esc(h.en) + '</div>' : '') +
                  '<div class="flex flex-wrap items-center justify-end gap-1.5 pt-0.5">' +
                    (TELC.ttsBtn ? TELC.ttsBtn(h.de, 'Hear Answer', '!py-0.5 !px-2 !text-[10px]', p.voice) : '') +
                    '<button type="button" data-act="oral-use-hint" data-de="' + esc(h.de) + '" class="bg !py-0.5 !px-2 !text-[10px]">➕ Edit in Box</button>' +
                    '<button type="button" data-act="oral-send-hint" data-de="' + esc(h.de) + '" class="bp !py-0.5 !px-2.5 !text-[10px]">🗣️ Speak / Send This</button>' +
                  '</div></div>';
              }).join('') + '</div></div>'
          : '<div class="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between text-[11px] text-slate-600"><span>🎯 <strong>Solo Exam Readiness Mode:</strong> Guided reply prompts hidden.</span><button type="button" data-act="oral-tog-guided" class="font-extrabold text-indigo-700 hover:underline">💡 Turn Prompts ON</button></div>';

        rightCol = '<div class="cd space-y-2.5 oral-non-print">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-slate-100">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-act="oral-live-start" class="bp !py-1.5 !px-3">' + (TELC.isBusy('oral-turn-ai') && !turns.length ? '⏳ Starting...' : (turns.length ? '🔄 Restart Sim' : ('▶️ Start Live Sim with ' + esc(p.name)))) + '</button>' +
              '<button type="button" data-act="oral-live-onboard" class="bg !py-1.5 !px-2.5 !text-[11px]">👋 Phase-1 Onboarding</button></div>' +
            '<button type="button" data-act="oral-phase3-run" class="ba !py-1.5 !px-3"' + (!turns.length ? ' disabled style="opacity:.5"' : '') + '>' + (TELC.isBusy('oral-phase3-ai') ? '⏳ Grading Rubric...' : '🏁 Stopp, Feedback bitte') + '</button></div>' +
          '<div class="sc !bg-slate-50 space-y-2 max-h-80 overflow-y-auto p-3">' + chatHtml +
            (TELC.isBusy('oral-turn-ai') && turns.length ? '<div class="text-xs text-indigo-700 font-bold animate-pulse">' + p.icon + ' ' + esc(p.name) + ' antwortet…</div>' : '') + '</div>' +
          guidedHtml +
          '<div class="space-y-2 pt-1">' +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-act="oral-live-mic" class="' + (!ui.micOn ? 'bd' : (ui.micReady ? 'bp !bg-emerald-600' : 'ba animate-pulse')) + ' !py-1.5 !px-3">' + (!ui.micOn ? '🎙️ Speak (de-DE)' : (ui.micReady ? '🟢 Speak Now (Tap to Pause)' : '🟡 Mic Warming…')) + '</button>' +
                '<button type="button" data-act="oral-tog-handsfree" class="' + (st.oralHandsFree ? 'bp !bg-emerald-600' : 'bg') + ' !py-1 !px-2.5 !text-[11px]" title="Auto-send your turn after 2.5 seconds of silence">' + (st.oralHandsFree ? '⚡ Auto-Send: ON' : '⚡ Auto-Send: OFF') + '</button>' +
                '<button type="button" data-act="oral-memo-rec" class="' + (isRec ? 'br' : 'bg') + ' !py-1 !px-2 !text-[11px]" title="Record your own voice locally to check pronunciation">' + (isRec ? '⏹ Memo' : '🎤 Self-Memo') + '</button>' +
                (hasMemo ? '<button type="button" data-act="oral-memo-play" class="' + (isPlay ? 'ba' : 'bg') + ' !py-1 !px-2 !text-[11px]">' + (isPlay ? '⏹' : '▶ Hear Self') + '</button>' : '') +
              '</div>' + TELC.umlautBar() + '</div>' +
            '<div class="flex gap-1.5"><textarea id="oral-live-in" rows="2" placeholder="Speak via 🎙️ Mic or type your spoken German response (Enter to send)…" class="ta flex-1">' + esc((ui.draft + (ui.interim || '')).trimStart()) + '</textarea>' +
              '<button type="button" data-act="oral-live-send" class="bp !px-4 shrink-0"' + (TELC.isBusy('oral-turn-ai') ? ' disabled' : '') + '>📤 Send</button></div>' +
          '</div></div>';
      } else {
        var mPrompt = OS.buildMasterLanguaPrompt({ level:lvl, cat:cat, topic:cur });
        rightCol = '<div class="cd space-y-2.5 oral-non-print">' +
          '<div class="p-3 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white space-y-2">' +
            '<div class="flex flex-wrap items-center justify-between gap-2"><div><span class="tg bg-amber-400 text-slate-950">📱 PARALLEL LANGUA APP BRIDGE</span><div class="text-xs font-extrabold mt-1">Full ' + esc(p.name) + ' (' + esc(spec.label) + ') Master Prompt with Cutoff-Recovery &amp; Phase-3 Rubric</div></div>' +
              '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="oral-langua-copy" class="ba !py-1.5 !px-3">📋 Copy Langua Prompt</button><button type="button" data-act="oral-langua-prev" class="bg !bg-slate-800 !text-slate-100 !border-slate-700 !py-1.5 !px-2.5">' + (oralHub.showPrompt ? '▲ Hide' : '👁️ View Prompt') + '</button></div></div>' +
            (!oralHub.showPrompt ? '' : '<pre class="whitespace-pre-wrap bg-slate-950 p-2.5 rounded-xl text-[10px] text-slate-200 max-h-44 overflow-y-auto border border-slate-800">' + esc(mPrompt) + '</pre>') +
          '</div>' +
          '<div class="flex flex-wrap justify-between items-center gap-2"><span class="text-xs font-extrabold">📥 Paste Langua Transcript / Spoken Scratchpad</span>' +
            '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="oral-memo-rec" class="' + (isRec ? 'br' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (isRec ? '⏹ Stop Memo' : '🎤 Voice Memo') + '</button>' +
            (hasMemo ? '<button type="button" data-act="oral-memo-play" class="' + (isPlay ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (isPlay ? '⏹ Stop' : '▶ Self-Check') + '</button>' : '') +
            '<button type="button" data-act="oral-dictate" class="' + (isDic ? 'br' : 'bd') + ' !py-1 !px-2.5 !text-[11px]">' + (isDic ? '⏹ Stop Mic' : '🎙️ Dictate') + '</button></div></div>' +
          '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
          '<textarea id="oral-ed" rows="7" placeholder="Paste your Langua conversation transcript here, then tap Phase-3 Examiner Rubric below to score out of ' + spec.maxPts + ' pts &amp; sync fixes to your Corrections Vault…" class="ta">' + esc(st.oralNotes[ok]||'') + '</textarea>' +
          '<div class="flex flex-wrap justify-between items-center gap-2"><button type="button" data-act="oral-clr-note" class="bg !py-1 !px-2.5 !text-[11px]">Clear</button>' +
            '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="grade-oral" class="bg !py-1.5 !px-2.5 !text-xs">' + (TELC.isBusy('oral') ? '⏳...' : '⚡ Quick Grade') + '</button>' +
            '<button type="button" data-act="oral-phase3-run" class="bp">' + (TELC.isBusy('oral-phase3-ai') ? '⏳ Scoring Rubric…' : ('🏆 Phase-3 Rubric (' + spec.maxPts + 'P) &amp; Vault Sync')) + '</button></div></div>' +
          (TELC.aiOutputs.grades['oral_' + ok] || TELC.aiOutputs.grades.oral || '') +
        '</div>';
      }

      var phoneOralControls = '';
      if (isPhoneView()) {
        var phPartOpts = (spec.parts || []).concat([['stories', '📖 Optional 90s Story Retell']]);
        phoneOralControls = '<div class="cd !p-2.5 space-y-2 oral-non-print">' + banner +
          '<div class="flex items-center gap-1.5">' +
            '<select data-v235-oral-lvl="1" aria-label="Oral Exam Level" class="sl v235-mob-sel flex-1 min-w-0"' + dis + '>' +
              [['A1','telc A1'],['A2-B1','telc A2·B1'],['B1','telc B1'],['B2','telc B2'],['C1','telc C1']].map(function (lv) {
                return '<option value="' + lv[0] + '" ' + (lvl === lv[0] ? 'selected' : '') + '>' + lv[1] + '</option>';
              }).join('') +
            '</select>' +
            '<select data-v235-oral-mode="1" aria-label="Practice Mode" class="sl v235-mob-sel flex-1 min-w-0">' +
              '<option value="live" ' + (ui.mode !== 'langua' ? 'selected' : '') + '>🗣️ Live (' + esc(p.name) + ')</option>' +
              '<option value="langua" ' + (ui.mode === 'langua' ? 'selected' : '') + '>📱 Langua App</option>' +
            '</select>' +
            '<button type="button" data-act="v235-tog-oral-coach" class="' + (v235CmdUi.oralCoachOpen ? 'bd' : 'bg') + ' !py-2 !px-2.5 !text-xs shrink-0" title="Partner, Prompts &amp; Print Settings">⚙️</button>' +
          '</div>' +
          (!v235CmdUi.oralCoachOpen ? '' :
            '<div class="p-2 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap gap-1.5 text-[11px]">' +
              '<button type="button" data-act="oral-set-partner" data-p="' + (p.id === 'lukas' ? 'julia' : 'lukas') + '" class="bg !py-1 !px-2 font-extrabold">' + p.icon + ' ' + esc(p.name) + '</button>' +
              '<button type="button" data-act="oral-tog-guided" class="' + (st.oralGuidedPrompts ? 'ba' : 'bg') + ' !py-1 !px-2 font-extrabold">' + (st.oralGuidedPrompts ? '💡 Prompts: ON' : '💡 Prompts: OFF') + '</button>' +
              '<button type="button" data-act="oral-tog-coach" class="bg !py-1 !px-2">' + (st.oralCoachMode === 'micro' ? '🎯 Micro-Tip' : '🌊 Flow') + '</button>' +
              '<button type="button" data-act="oral-tog-ear" class="' + (st.oralEarMode ? 'bd' : 'bg') + ' !py-1 !px-2">' + (st.oralEarMode ? '🙈 Blur: ON' : '👁️ Text') + '</button>' +
              '<button type="button" data-act="oral-tog-fblang" class="bg !py-1 !px-2">' + (st.oralFeedbackLang === 'de' ? '🇩🇪 DE' : '🇬🇧 EN') + '</button>' +
              ((lvl === 'B1' || lvl === 'B2') ? '<button type="button" data-act="oral-tog-beruf" class="' + (st.oralBerufMode ? 'bd' : 'bg') + ' !py-1 !px-2">💼 Beruf</button>' : '') +
              '<button type="button" data-act="oral-rm-open" class="' + (ui.printOpen ? 'bd' : 'bg') + ' !py-1 !px-2">🖨️ Redemittel</button>' +
            '</div>') +
          '<div class="flex items-center gap-1.5">' +
            '<select data-v235-oral-cat="1" aria-label="Exam Part" class="sl v235-mob-sel flex-1 min-w-0"' + dis + '>' +
              phPartOpts.map(function (pt) { return '<option value="' + pt[0] + '" ' + (cat === pt[0] ? 'selected' : '') + '>' + esc(pt[1]) + '</option>'; }).join('') +
            '</select>' +
            (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="oral" class="ba !py-2 !px-2.5 !text-xs shrink-0">🔓</button>'
                      : '<button type="button" data-act="oral-gen-ai" class="ba !py-2 !px-2.5 !text-xs shrink-0" title="Generate AI Exam Topic">' + (TELC.isBusy('oral-ai') ? '⏳' : '✨ AI') + '</button>') +
          '</div>' +
          (!rt.isAi && list.length > 1
            ? '<div class="flex items-center gap-1.5"><select id="oral-topic-sel" class="sl v235-mob-sel flex-1 min-w-0"' + dis + '>' +
                list.map(function (t, ti) { return '<option value="' + ti + '" ' + (ti === idx ? 'selected' : '') + '>' + (ti + 1) + '. ' + esc(t.title) + '</option>'; }).join('') +
              '</select><button type="button" data-act="oral-next" class="bg !py-2 !px-2.5 !text-xs shrink-0"' + dis + '>🔄</button></div>'
            : '') +
        '</div>';
      }

      return '<div class="space-y-3">' +
        (isPhoneView() ? phoneOralControls : ('<div class="cd space-y-2.5 oral-non-print">' + banner + levelBar + coachBar + topicRow + '</div>')) +
        '<div class="oral-print-host">' + OS.renderPrintSheet() + '</div>' +
        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5 oral-non-print">' + leftSheet + rightCol + '</div>' +
        (sess && sess.report ? OS.renderPhase3Report(sess.report) : '') +
        '<div class="oral-non-print">' + (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('oral', '🎙️ Oral Exam Studio') : '') + '</div>' +
      '</div>';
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
          return '<div class="sc !bg-white space-y-1"><div class="flex justify-between items-center text-[11px]"><span class="font-bold text-violet-800">' + (i+1) + '. ' + esc(it.category) + ' • ' + esc(it.explanation) + '</span>' + (rs && TELC.ttsBtn ? TELC.ttsBtn(it.correctedTagged || it.correctedPlain, 'Listen') : '') + '</div><div class="text-xs font-bold">' + esc(it.quizPrompt) + '</div><input type="text" data-rd-id="' + id + '" value="' + esc(redrill.answers[id]||'') + '" class="in' + (rs ? (rs.ok ? ' ok' : ' er') : '') + '" />' + (rs ? '<div class="text-xs font-semibold">' + (rs.ok ? '✓ Mastered! ' : 'Answer: ') + TELC.highlightDE(it.correctedTagged) + '</div>' : '') + '</div>';
        }).join('') + '<div class="flex justify-end"><button type="button" data-act="rd-check" class="bp">✓ Check Re-Drill</button></div></div>';
      return '<div class="space-y-3"><div class="cd space-y-2.5"><div class="flex flex-wrap justify-between items-center gap-2"><div><h3 class="text-sm font-extrabold">🔧 Master Corrections &amp; Active Repair Vault</h3><p class="text-xs text-slate-500">Active: <strong class="text-rose-700">' + actList.length + '</strong> • Mastered: <strong class="text-emerald-700">' + (log.length - actList.length) + '</strong></p></div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-act="rd-start" class="bp" ' + (!actList.length ? 'disabled style="opacity:.5"' : '') + '>🔄 Re-Drill (' + Math.min(10, actList.length) + ')</button>' +
          '<button type="button" data-act="v2426-recover-vault" class="' + (!log.length ? 'ba' : 'bg') + '" title="Deep-scan up to 250 GitHub commits &amp; local snapshots to restore Corrections, Saved Letters, Digests &amp; History (0 duplicates)">' + (TELC.isBusy('vault-recovery') ? '⏳ Scanning History…' : '🛟 Recover Vault') + '</button>' +
          (!log.length ? '<button type="button" data-act="seed-corrs" class="bg">➕ Sample 3</button>' : '') +
        '</div></div>' + TELC.renderLegend() +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
          '<select data-cfilt="corrFilterSrc" class="sl">' + srcs.map(function (o) { return '<option value="' + o + '" ' + (st.corrFilterSrc === o ? 'selected' : '') + '>Source: ' + o + '</option>'; }).join('') + '</select>' +
          '<select data-cfilt="corrFilterCat" class="sl">' + cats.map(function (o) { return '<option value="' + o + '" ' + (st.corrFilterCat === o ? 'selected' : '') + '>Category: ' + o + '</option>'; }).join('') + '</select>' +
          '<select data-cfilt="corrFilterStatus" class="sl">' + [['active','Active Needs Repair'],['mastered','Mastered'],['all','All']].map(function (o) { return '<option value="' + o[0] + '" ' + (st.corrFilterStatus === o[0] ? 'selected' : '') + '>Status: ' + o[1] + '</option>'; }).join('') + '</select></div></div>' +
        rdHtml + '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + (filt.length ? filt.map(function (it) {
          return '<div class="cd space-y-1.5 ' + (it.mastered ? 'opacity-75 !bg-emerald-50/30' : '') + '"><div class="flex justify-between items-center gap-1"><div class="flex gap-1 flex-wrap"><span class="tg bg-violet-100 text-violet-900">' + esc(it.category) + '</span><span class="tg bg-slate-100 text-slate-700">' + esc(it.source) + '</span>' + ((it.repeatCount||1)>1 ? '<span class="tg bg-rose-100 text-rose-800">' + it.repeatCount + '&times;</span>' : '') + '</div><div class="flex items-center gap-1 shrink-0">' + (TELC.ttsBtn ? TELC.ttsBtn(it.correctedTagged || it.correctedPlain, 'Listen') : '') + '<button type="button" data-act="tog-corr" data-id="' + it.id + '" class="bg !py-0.5 !px-2 !text-[11px]">' + (it.mastered ? '✓ Mastered' : 'Master') + '</button></div></div>' +
            '<div class="text-xs"><span class="text-rose-700 line-through">❌ ' + esc(it.original) + '</span> &rarr; <strong>✅ ' + TELC.highlightDE(it.correctedTagged) + '</strong></div><div class="text-[11px] text-slate-600">💡 ' + esc(it.explanation) + '</div></div>';
        }).join('') : '<div class="cd md:col-span-2 text-center text-xs text-slate-500 py-6">No corrections match this filter yet. Grade any drill to capture mistakes automatically!</div>') + '</div>' +
        (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('corrections', '🔧 Corrections Vault') : '') + '</div>';
    }};

    /* Dynamic JSON Cartridges & Pending Pass 2 / Pass 3 Plugin Slots */
    function renderPendingSlot(title, passLabel) {
      return '<div class="cd text-center py-8 space-y-2 border-dashed border-2 border-indigo-200"><span class="tg bg-indigo-100 text-indigo-800">' + esc(passLabel) + ' Lazy Plugin Slot Ready</span><h4 class="text-sm font-extrabold">' + esc(title) + '</h4><p class="text-xs text-slate-500 max-w-md mx-auto">Micro-Kernel &amp; Universal DrillEngine are live and preserving all your saved progress keys. Reply <strong>"Run ' + esc(passLabel) + '"</strong> in chat to mount this lazy data pack!</p></div>';
    }

    function getStudyTabList() {
      var actCorrs = (TELC.state.correctionsLog || []).filter(function (x) { return !x.mastered; }).length;
      /* __V233_MP4_AI_TEACHER_TOP_AND_SB__ */
      var order = [
        ['teachermode', '👩‍🏫 AI Teacher'],
        ['roadmap', '🗺️ Roadmap & Maps'],
        ['mockexams', '🏛️ Mock Exams'],
        ['vgm', '📘 Visual Maps (120)'],
        ['grammar', '⚡ Daily AI Grammar', 'Pass 2'],
        ['verbs', '🔥 Verb Mastery', 'Pass 2'],
        ['sentbuilder', '🧱 Sentence Builder', 'Pass 3'],
        ['vocab', '🎨 Visual Anki Vocab', 'Pass 2'],
        ['lessons', '🧩 SB Signal Lessons'],
        ['cloze', '🧪 Exam Cloze Sim'],
        ['drills', '🛠️ 7 Repair Cards'],
        ['write', '✍️ 25m Briefe'],
        ['oral', '🎙️ Oral & Speaking Studio'],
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

    /* __V2381_MP2_STUDY_PULSE_AND_ICON_RAIL__ */
    TELC.registerDefaults({
      studyRailCollapsed: true,
      studyRailAutoHover: false,
      phoneStudyRailMode: 'icons'
    });
    var v2381StudyUi = { phoneDrawerOpen: false };

    var STUDY_RAIL_GROUPS = [
      ['', ['teachermode']],
      ['🎯 EXAMS & ROADMAP', ['roadmap', 'mockexams', 'vgm']],
      ['⚡ CORE BUILDERS', ['grammar', 'verbs', 'sentbuilder', 'vocab']],
      ['✍️ SKILLS & REPAIR', ['lessons', 'cloze', 'drills', 'write', 'oral', 'corrections']]
    ];

    function splitTabIconAndLabel(rawLabel) {
      var s = String(rawLabel || '').trim();
      var sp = s.indexOf(' ');
      if (sp > 0 && sp <= 5) {
        return { icon: s.slice(0, sp).trim(), text: s.slice(sp + 1).trim(), full: s };
      }
      return { icon: '📘', text: s, full: s };
    }

    function buildMergedStudyPulseBarHtml(tabs) {
      var st = TELC.state, sch = buildSchedule(curDay());
      var vMast = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
      var sbU = (Number(st.sb70Count) || 0) + (Number(st.sb40Count) || 0);
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).length;
      var isPh = isPhoneView();

      if (isPh) {
        var phMode = st.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons';
        var curTab = tabs.filter(function (t) { return t[0] === st.studySubTab; })[0] || tabs[0];
        var curParsed = splitTabIconAndLabel(curTab ? curTab[1] : '👩‍🏫 AI Teacher');
        var leftCtrl = phMode === 'hidden'
          ? '<button type="button" data-act="v2381-phone-open-drawer" class="bd sf-slim-act !px-2" title="Open Study Modules Drawer">☰ ' + esc(curParsed.icon) + '</button>' +
            '<button type="button" data-act="v2381-phone-set-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
          : '<button type="button" data-act="v2381-phone-set-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Icon Sidebar for 100% Full Width">&laquo;</button>';

        return '<div class="flex items-center justify-between gap-1.5 text-xs">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            leftCtrl +
            '<span class="text-[11px] font-extrabold text-slate-700 truncate">⏱️ ' + sch.split.total + 'm &bull; 🎨 ' + vMast + ' &bull; 🧩 ' + sbU + '/110</span>' +
          '</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            (actCorrs > 0
              ? '<button type="button" data-act="v2381-open-redrill" class="ba sf-slim-act !px-2" title="Auto-Start 10-Item Vault Re-Drill">🔄 ' + actCorrs + '</button>'
              : '<button type="button" data-act="study-sub" data-sub="corrections" class="bg sf-slim-toggle !px-2 !text-emerald-800">✓ 0</button>') +
            '<button type="button" data-act="v15-open-palette" class="bd sf-slim-icon !min-w-[30px] !px-2" title="Search All Modules">🔍</button>' +
          '</div>' +
        '</div>';
      }

      /* Desktop Zero-Duplication Merged Study Pulse & 25% Repair Radar Bar */
      return '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
          '<span class="tg bg-indigo-100 text-indigo-900 border border-indigo-200 !text-xs !py-0.5 !px-2.5">⏱️ Split: ' + sch.split.out + 'm Out &bull; ' + sch.split.rep + 'm Rep &bull; ' + sch.split.inp + 'm Inp</span>' +
          '<button type="button" data-act="study-sub" data-sub="vocab" class="bg sf-slim-act !px-2.5" title="Open Visual Anki Vocab">🎨 Vocab: <strong>' + vMast + '/200</strong> &nearr;</button>' +
          '<button type="button" data-act="study-sub" data-sub="lessons" class="bg sf-slim-act !px-2.5" title="Open Sprachbausteine Signal Lessons">🧩 SB: <strong>' + sbU + '/110</strong> &nearr;</button>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          (actCorrs > 0
            ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300 !text-xs !py-0.5 !px-2.5">🔧 25% Repair Radar: ' + actCorrs + ' active</span>' +
              '<button type="button" data-act="v2381-open-redrill" class="ba sf-slim-act !px-3" title="Open Corrections &amp; Auto-Start 10-Item Re-Drill">🔄 Re-Drill Now &rarr;</button>'
            : '<button type="button" data-act="study-sub" data-sub="corrections" class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 !text-xs !py-0.5 !px-2.5 cursor-pointer">✓ Vault Clear (0 active)</button>') +
          '<button type="button" data-act="v15-open-palette" class="bg sf-slim-act !px-2.5" title="Quick-Jump Command Palette (Ctrl/⌘+K)">🔍 All (Ctrl+K)</button>' +
        '</div>' +
      '</div>';
    }

    function buildGroupedRailItemsHtml(tabs, forSlideDrawer) {
      var st = TELC.state;
      var actCorrs = (st.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).length;
      var byId = {}, used = {};
      tabs.forEach(function (t) { byId[t[0]] = t; });

      var groups = STUDY_RAIL_GROUPS.slice();
      var extras = tabs.filter(function (t) {
        return !STUDY_RAIL_GROUPS.some(function (g) { return g[1].indexOf(t[0]) !== -1; });
      }).map(function (t) { return t[0]; });
      if (extras.length) groups.push(['📦 CUSTOM PACKS', extras]);

      var out = '';
      groups.forEach(function (grp, gIdx) {
        var ids = grp[1].filter(function (id) { return Boolean(byId[id]); });
        if (!ids.length) return;
        if (grp[0]) {
          if (!forSlideDrawer) out += '<div class="v2381-rail-sep" aria-hidden="true"></div>';
          out += '<div class="v2381-grp-hdr">' + esc(grp[0]) + '</div>';
        }
        ids.forEach(function (id) {
          used[id] = 1;
          var item = byId[id];
          var parsed = splitTabIconAndLabel(item[1]);
          var isOn = (id === st.studySubTab);
          var hasVaultDot = (id === 'corrections' && actCorrs > 0 && !isOn);
          var iconFace = (id === 'teachermode')
            ? '<svg class="v2392-teacher-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M12 3L2.5 8l9.5 5 9.5-5L12 3z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/><path d="M6.5 10.4v4.8c0 1.9 2.5 3.5 5.5 3.5s5.5-1.6 5.5-3.5v-4.8" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.5 8.5v5.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/><circle cx="20.5" cy="14.6" r="1.25" fill="currentColor"/></svg>'
            : esc(parsed.icon);
          var tipFace = (id === 'teachermode') ? '🎓 AI Teacher' : parsed.full;
          var lblFace = (id === 'teachermode') ? 'AI Teacher' : parsed.text;
          out += '<button type="button" data-act="study-sub" data-sub="' + esc(id) + '" data-tip="' + esc(tipFace) + '" aria-label="' + esc(lblFace) + '" class="v2381-mod-btn' + (isOn ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico">' + iconFace + '</span>' +
            '<span class="v2381-mod-lbl truncate">' + esc(lblFace) + '</span>' +
            (hasVaultDot ? '<span class="v2381-vault-dot" aria-hidden="true"></span>' : '') +
          '</button>';
        });
      });
      return out;
    }

    function buildStudyRailInnerHtml(tabs) {
      var st = TELC.state;
      if (isPhoneView()) {
        return '<button type="button" data-act="v2381-phone-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Full Module Titles">&raquo;</button>' +
          buildGroupedRailItemsHtml(tabs, false) +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v2381-phone-set-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Rail for 100% Full-Width Screen">&laquo;</button>';
      }

      var collapsed = (TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : (st.studyRailCollapsed !== false ? 'collapsed' : 'expanded')) === 'collapsed';
      var autoHover = Boolean(st.studyRailAutoHover);
      return '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-1 border-b border-slate-200/80">' +
        '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">🎓 Modules</span>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          (collapsed
            ? '<button type="button" data-act="v2381-tog-rail-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Mouse Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
            : '') +
          '<button type="button" data-act="v2381-tog-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open (228px)' : 'Collapse to Icon-Only Rail (54px)') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
        '</div>' +
      '</div>' +
      buildGroupedRailItemsHtml(tabs, false);
    }

    function buildPhoneSlideDrawerInnerHtml(tabs) {
      if (!isPhoneView() || !v2381StudyUi.phoneDrawerOpen) return '';
      var phMode = TELC.state.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons';
      return '<div id="v2381-phone-drawer-overlay" class="v2381-ph-drawer-ov no-print" role="dialog" aria-modal="true" aria-label="German Study Modules">' +
        '<div class="v2381-ph-drawer-bg" data-act="v2381-phone-close-drawer"></div>' +
        '<aside class="v2381-ph-drawer-panel">' +
          '<div class="p-3 bg-slate-900 text-white flex items-center justify-between gap-2">' +
            '<span class="text-xs font-extrabold">🎓 German Study Modules</span>' +
            '<button type="button" data-act="v2381-phone-close-drawer" class="bg !bg-slate-800 !text-white !border-slate-700 !py-0.5 !px-2 !text-xs font-black">&times;</button>' +
          '</div>' +
          '<div class="flex-1 overflow-y-auto p-2.5 space-y-0.5">' +
            buildGroupedRailItemsHtml(tabs, true) +
          '</div>' +
          '<div class="p-2.5 border-t border-slate-200/80 flex items-center justify-between gap-1.5 text-[11px]">' +
            '<span class="font-bold text-slate-500">Sidebar:</span>' +
            '<div class="flex gap-1">' +
              '<button type="button" data-act="v2381-phone-set-rail" data-mode="icons" class="' + (phMode === 'icons' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Dock Icons</button>' +
              '<button type="button" data-act="v2381-phone-set-rail" data-mode="hidden" class="' + (phMode === 'hidden' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Full-Width</button>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>';
    }

    /* Fixed-position Desktop 9A Icon Tooltip Pill (Zero overflow clipping) */
    function hideStudyRailTooltip() {
      var tip = document.getElementById('v2381-rail-tip');
      if (tip) tip.classList.add('hidden');
    }

    document.addEventListener('pointerover', function (ev) {
      if (isPhoneView()) return;
      var st = TELC.state;
      var effStudyRail = TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : 'expanded';
      if (!st || st.activeTab !== 'study' || effStudyRail !== 'collapsed' || st.studyRailAutoHover) {
        hideStudyRailTooltip();
        return;
      }
      var btn = ev.target && ev.target.closest ? ev.target.closest('#study-subbar .v2381-mod-btn[data-tip]') : null;
      if (!btn) return;
      var tip = document.getElementById('v2381-rail-tip');
      if (!tip) {
        tip = document.createElement('div');
        tip.id = 'v2381-rail-tip';
        tip.className = 'hidden no-print';
        document.body.appendChild(tip);
      }
      var rect = btn.getBoundingClientRect();
      tip.textContent = btn.getAttribute('data-tip') || '';
      tip.style.left = Math.round(rect.right + 10) + 'px';
      tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
      tip.classList.remove('hidden');
    });

    document.addEventListener('pointerout', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('#study-subbar .v2381-mod-btn[data-tip]') : null;
      if (btn) hideStudyRailTooltip();
    });
    window.addEventListener('scroll', hideStudyRailTooltip, { passive: true });

    TELC.renderStudyStage = function () {
      hideStudyRailTooltip();
      v2381StudyUi.phoneDrawerOpen = false;
      var el = document.getElementById('study-stage'), bar = document.getElementById('study-subbar');
      var ws = document.getElementById('study-workspace');
      if (!el || !ws || TELC.state.activeTab !== 'study') { TELC.renderMain(); return; }

      var stageHtml = renderStudyStageHTML();
      var tabs = getStudyTabList();
      var st = TELC.state;

      ws.setAttribute('data-desk-rail', TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : (st.studyRailCollapsed !== false ? 'collapsed' : 'expanded'));
      ws.setAttribute('data-phone-rail', st.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons');

      if (bar) {
        bar.setAttribute('data-auto-hover', st.studyRailAutoHover ? '1' : '0');
        bar.innerHTML = buildStudyRailInnerHtml(tabs);
      }
      var pulseEl = document.getElementById('v2381-study-pulse-bar');
      if (pulseEl) pulseEl.innerHTML = buildMergedStudyPulseBarHtml(tabs);

      var drHost = document.getElementById('v2381-phone-drawer-host');
      if (drHost) drHost.innerHTML = buildPhoneSlideDrawerInnerHtml(tabs);

      el.innerHTML = (TELC.renderStudyPriorityStrip ? TELC.renderStudyPriorityStrip() : '') + stageHtml;
      if (TELC.StudioTTS && TELC.StudioTTS.schedulePrewarm) TELC.StudioTTS.schedulePrewarm();
    };

    TELC.views.study = function () {
      hideStudyRailTooltip();
      var st = TELC.state;
      var stageHtml = renderStudyStageHTML();
      var tabs = getStudyTabList();
      var deskAttr = TELC.RailLayout ? TELC.RailLayout.resolve('studyDeskRailMode') : (st.studyRailCollapsed !== false ? 'collapsed' : 'expanded');
      var phAttr = st.phoneStudyRailMode === 'hidden' ? 'hidden' : 'icons';

      return renderTimerBanner() +
        '<div id="v2381-phone-drawer-host">' + buildPhoneSlideDrawerInnerHtml(tabs) + '</div>' +
        '<div id="study-workspace" data-desk-rail="' + deskAttr + '" data-phone-rail="' + phAttr + '">' +
          '<div id="v2381-study-pulse-bar" class="cd !py-2 !px-3">' + buildMergedStudyPulseBarHtml(tabs) + '</div>' +
          '<div id="study-rail-slot">' +
            '<nav id="study-subbar" data-v2381-rail="1" data-auto-hover="' + (st.studyRailAutoHover ? '1' : '0') + '" aria-label="German Study Modules" class="cd !p-2 flex flex-col gap-1">' +
              buildStudyRailInnerHtml(tabs) +
            '</nav>' +
          '</div>' +
          '<div id="study-stage" class="min-w-0">' + (TELC.renderStudyPriorityStrip ? TELC.renderStudyPriorityStrip() : '') + stageHtml + '</div>' +
        '</div>';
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
          (isPhoneView()
            ? '<select data-v235-ex-mode="1" aria-label="Select Workout Mode" class="sl v235-mob-sel w-full">' +
                EX_MODES.map(function (m) {
                  return '<option value="' + esc(m[0]) + '" data-min="' + m[1] + '" ' + (m[0] === mObj[0] ? 'selected' : '') + '>💪 ' + esc(m[0] + ' (' + m[1] + 'm • ' + m[2] + ')') + '</option>';
                }).join('') +
              '</select>'
            : '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2">' + EX_MODES.map(function (m) { var on = m[0] === mObj[0]; return '<button type="button" data-act="ex-mode" data-mode="' + esc(m[0]) + '" data-min="' + m[1] + '" class="p-2.5 rounded-xl border text-left ' + (on ? 'border-rose-600 bg-rose-50' : 'bg-white border-slate-200') + '"><div class="text-[10px] font-extrabold text-rose-800">' + m[2] + ' • ' + m[1] + 'm</div><div class="text-xs font-extrabold mt-0.5">' + m[0] + '</div></button>'; }).join('') + '</div>') +
        '</section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-3 gap-3.5"><div class="lg:col-span-2 cd space-y-3"><div class="text-xs font-extrabold">Sleep &amp; Baby-Night Quality (1–5)</div><div class="flex gap-1.5">' + [1,2,3,4,5].map(function (n) { return '<button type="button" data-act="ex-sleep" data-v="' + n + '" class="flex-1 py-1.5 rounded-xl border text-xs font-extrabold ' + (Number(lg.sleep)===n ? 'bg-slate-900 text-white' : 'bg-white') + '">' + n + '/5</button>'; }).join('') + '</div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + [['pullups','Pull-Ups'],['dips','Dips'],['pushups','Push-Ups'],['core','Knee Raises']].map(function (r) {
            return '<div class="sc"><div class="text-[11px] font-extrabold">' + r[1] + '</div><div class="flex gap-1 mt-1"><button type="button" data-act="ex-rep" data-f="' + r[0] + '" data-d="-5" class="bg !px-2">-5</button><input type="number" data-ex-in="' + r[0] + '" value="' + (lg[r[0]]||0) + '" class="in text-center !px-1" /><button type="button" data-act="ex-rep" data-f="' + r[0] + '" data-d="5" class="br !px-2">+5</button></div></div>';
          }).join('') + '</div><textarea rows="2" data-ex-in="notes" placeholder="Session notes (Crosstrainer level, reps, walk)..." class="ta">' + esc(lg.notes||'') + '</textarea></div>' +
          '<div class="cd flex flex-col justify-between gap-3"><div class="space-y-2"><div class="flex justify-between items-center"><span class="tg bg-rose-100 text-rose-900">Smart Coach</span><button type="button" data-act="ex-adapt" class="bd">' + (TELC.isBusy('ex-ai') ? '⏳...' : '✨ Adapt') + '</button></div><div class="sc text-xs leading-relaxed whitespace-pre-wrap">' + esc(st.exerciseAdvice[d.id] || defAdv) + '</div></div>' +
          '<div><div class="text-xs font-extrabold mb-1.5">Daily Streak Grid</div><div class="grid grid-cols-7 sm:grid-cols-9 gap-1">' + CORE.days.map(function (x) { var l = st.exerciseLogs[x.id], ok = !!((st.dayHabits[x.id]&&st.dayHabits[x.id].fitness)||(l&&l.logged)); return '<button type="button" data-act="jump-day-stay" data-dayid="' + x.id + '" class="h-8 rounded-lg border text-[11px] font-extrabold ' + (x.id===d.id?'ring-2 ring-indigo-500 ':'') + (ok?'bg-emerald-600 text-white':'bg-slate-50') + '">' + (x.isExamDay?'★':x.dayNum) + '</button>'; }).join('') + '</div></div></div></section>';
    };

    /* ---------------- TAB 5: FAMILY ---------------- */
    /* __V225_FAMILY_HUB_VIEW__ */
    /* __V226_LOC_GAMES_SETTINGS__ */
    var DEF_HOME_LOC = { city:'Bremen', district:'Burglesum', postalCountry:'28717, Germany', radius:'local_15km', transport:'Car + Stroller/Carrier', localNotes:'', lat:53.167, lon:8.733, resolvedLabel:'Burglesum, Bremen', updatedAt:0 };
    TELC.registerDefaults({ familyDailyPlans:{}, familyExtraTasks:{}, familyPinnedTasks:{}, familyComboHistory:{}, familyHomeLocation:DEF_HOME_LOC, familyBoardGames:[], familyComboFavorites:[], familyRejectedIdeas:[] });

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
        try { if (window.localStorage) (TELC.SafeStorage ? TELC.SafeStorage.setItem(WX_LS_KEY, JSON.stringify(snap)) : localStorage.setItem(WX_LS_KEY, JSON.stringify(snap))); } catch (e) {}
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
              return '<div class="sc !p-2 flex items-center justify-between gap-2 text-xs ' + (on ? '' : 'opacity-55') + '"><div class="min-w-0 truncate"><button type="button" data-act="fl-bg-tog" data-id="' + esc(g.id) + '" class="mr-1.5 font-extrabold ' + (on ? 'text-emerald-700' : 'text-slate-400') + '" title="Toggle active in random picker">' + (on ? '✓' : '○') + '</button><strong>' + esc(g.name) + '</strong> <span class="tg bg-slate-100 text-slate-700 ml-1">' + (g.durTag||35) + 'm • ' + esc(g.vibe||'Family') + '</span></div><button type="button" data-act="fl-bg-del" data-id="' + esc(g.id) + '" class="bg !py-0.5 !px-2 !text-[11px] !text-rose-700 shrink-0" title="Remove game">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button></div>';
            }).join('') : '<div class="sc text-xs text-slate-400 text-center py-5">Your shelf is empty — type/paste your games above or tap ✨ + Load 8 Classics!</div>') + '</div></div></div>';
      }
    };

    /* __V236_MP3_TIME_AWARE_FAMILY_STUDIO__ */
    /* __V2371_HF1_EXACT_AGE_BADGE__ */
    function calcMemberAgeBadge(dobIso, fallback) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dobIso || ''));
      if (!m) return fallback;
      var by = Number(m[1]), bm = Number(m[2]), bd = Number(m[3]);
      var now = new Date();
      var months = (now.getFullYear() - by) * 12 + (now.getMonth() - (bm - 1));
      if (now.getDate() < bd) months--;
      if (months < 0) return fallback;
      if (months < 12) return Math.max(0, months) + 'm';
      var yrs = now.getFullYear() - by;
      if ((now.getMonth() + 1) < bm || ((now.getMonth() + 1) === bm && now.getDate() < bd)) yrs--;
      return Math.max(0, yrs) + 'y';
    }

    var MEMBER_ACT_TYPES = {
      wife: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Best practical relief or connection matched to the current hour'],
        ['load_lift',     '🧹 Chore & Kitchen Load-Lift',   'Take a concrete household, kitchen, or logistics load completely off her plate'],
        ['solo_rest',     '☕ Quiet Solo Break',            'Give her 30–45m of genuinely uninterrupted quiet rest while Dad owns all 3 boys'],
        ['appreciation',  '💌 Encouragement & Gratitude',   'Specific spoken or written affirmation noticing her unseen sacrifices'],
        ['marriage_conn', '💍 Marriage Catch-Up & Prayer',  'Unhurried 1-on-1 couch check-in, listening, and brief prayer together'],
        ['evening_reset', '🕯️ Smooth Evening Transition',   'Own dinner cleanup, boys pajamas/teeth, or diaper station reset for a calm night']
      ],
      son12: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Age-calibrated activity for Juandré matched to current time & weather'],
        ['talk_mentor',   '💬 1-on-1 Eye-Level Chat',       'Real conversation about his thoughts, school, friendships, or questions'],
        ['strategy_tech', '♟️ Strategy, Logic & Tech',      'Chess, tactical card/board round, coding/engineering puzzle, or design'],
        ['fitness_skill', '💪 Power Tower & Athletics',     'Friendly pull-up/dip/plank set, ball skill, or daylight bike/jog'],
        ['project_cook',  '🛠️ Hands-On Project / Cooking',  'Team up on a real household fix, tool skill, or cooking component'],
        ['affirm_lead',   '🙏 Character & Leadership',      'Affirm his maturity, brotherhood example, and pray for courage']
      ],
      son8: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Energetic, imaginative activity for Divan matched to current time & weather'],
        ['build_create',  '🧱 Lego, Kapla & Invention',     'Speed-build challenge, marble/bridge engineering, drawing, or craft'],
        ['active_game',   '⚡ Movement & Action Game',      'Indoor reflex/obstacle challenge or daylight outdoor ball/park sprint'],
        ['story_riddle',  '📖 Story, Riddles & Humor',      'Cliffhanger adventure story, brain-teaser riddles, or curious Q&A'],
        ['helper_mission','🎯 Special Helper Mission',      'Team up with Dad as co-chef, gear scout, or family game master'],
        ['warmth_bless',  '🤗 Laughter & Bedtime Blessing', 'Playful wrestle/laugh, big hug, and specific spoken encouragement']
      ],
      baby5m: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Gentle bonding with Daniel + Mom-relief matched to the current hour'],
        ['mom_shift',     '🍼 Full Diaper & Soothing Shift','Proactively own feeding burp, diaper change, and soothing so Mom exhales'],
        ['playmat_sense', '🧸 Playmat & Tummy-Time',        'Eye-level floor play with smiles, reaching grasps, mirror, and textures'],
        ['carrier_loop',  '🚼 Carrier / Stroller Walk',     'Calm front-carrier tour (daylight outdoor stroll or cozy house walk)'],
        ['songs_talk',    '🎵 Songs & Gentle Chatter',      'Sing hymns/lullabies and narrate objects warmly in English & German'],
        ['bedtime_calm',  '🌙 Evening Bath/Pajama & Blessing','Gentle evening wind-down hold and quiet prayer over his life']
      ]
    };

    var FAM_META = [
      { key:'wife', short:'Wife', title:'💍 Wife — Marriage & Relief', badge:'First Ministry', dob:'',
        role:'Wife & mother of 3 boys (Juandré 12y, Divan 8y, baby Daniel 5m) — needs practical load-lifting, real quiet breaks without nagging, and warm marriage connection',
        sets:[
          [['Warm morning check-in & prayer together','Take Juandré, Divan & Daniel for 35m so she gets real quiet rest','Unhurried evening catch-up (phones away)'],'Ask her: "What is one thing I can take completely off your plate before 18:15 dinner?"'],
          [['Reset the kitchen counter & prep baby bottle/diaper station','Own afternoon boys play & homework check solo','15m couch debrief listening without problem-solving'],'Thank her specifically for one unseen way she cared for Daniel and the older boys today.'],
          [['Pray specifically for her energy & peace today','Handle dinner table clear-up & dishwasher load solo at 18:45','Plan a calm post-bedtime tea & conversation together'],'Ask: "Which 35-minute window today would feel best as quiet solo time for you?"'],
          [['Check how she slept with Daniel & adjust today\'s expectations','Own bedtime teeth, pajamas & liturgies for Juandré & Divan','Share 3 specific things you admire about her motherhood'],'Write a 2-sentence appreciation note and leave it beside her mug or phone.'],
          [['Review today\'s schedule together so there are zero surprises','Run a 40m Dad + 3 Boys block so she rests uninterrupted','Close the evening with a calm 3-minute marriage prayer'],'Ask her what would make tomorrow morning feel lighter for her.']
        ] },
      { key:'son12', short:'Juandré', title:'👦 Juandré — Pre-Teen Son', badge:'12y • 10.01.2015', dob:'2015-01-10',
        role:'Juandré (12-year-old eldest son, born Jan 2015) — thrives on adult-level respect, strategy/logic, engineering curiosity, Power Tower fitness, and genuine 1-on-1 conversation',
        sets:[
          [['1-on-1 eye-level chat about what he is thinking or building','Quick chess, strategy card round, or Power Tower set together','Affirm his maturity & example for Divan and baby Daniel'],'Invite Juandré to a 10-minute Power Tower or logic challenge and ask his input on weekend plans.'],
          [['Ask his honest perspective on a current project or book','Teach him one practical engineering / electrical or household skill','Thank him specifically for how patiently he treats his younger brothers'],'Let Juandré explain a strategy or topic he enjoys while you listen with zero distractions.'],
          [['15m 1-on-1 hot cocoa or couch chat without interruptions','Team up on preparing part of dinner or fixing something at home','Speak a bedtime blessing over his wisdom and courage'],'Ask Juandré: "What was the most interesting or challenging part of your day?"'],
          [['2-round pull-up / push-up / plank challenge together','Ask his advice on a Bremen family outing or game night pick','Affirm his character growth & trustworthiness'],'Give Juandré real ownership in choosing tonight\'s table question or weekend route.'],
          [['Check in on his friendships, goals, and questions eye-to-eye','Play a fast 20-minute 2-player strategy or trivia duel','Remind him clearly how proud you are to be his dad'],'Share one real-life lesson from your own engineering work and ask what he would do.']
        ] },
      { key:'son8', short:'Divan', title:'👦 Divan — Builder & Explorer', badge:'8y • 10.08.2018', dob:'2018-08-10',
        role:'Divan (8-year-old middle son, born Aug 2018) — high imagination, hands-on Lego/building, active games, riddles, big humor, and thrives on undivided Dad enthusiasm',
        sets:[
          [['20m undivided Lego/building challenge or active floor game','Swap riddles, jokes, or a 5-minute adventure story','Big hug, laughter & bedtime liturgy blessing'],'Give Divan 20 focused minutes of hands-on building or active play where he sets the rules.'],
          [['Design a paper-bridge, marble-run, or cushion-agility challenge','Ask him 2 fun "what would you invent" questions','Invent a cliffhanger 3-brother adventure story at bedtime'],'Start a 15-minute speed-build where you and Divan each build a vehicle and test it.'],
          [['Recruit him as Dad\'s special co-chef or mission helper','Play a fast reflex, card, or target-toss game together','Affirm his creativity, kindness & joy before sleep'],'Tell Divan one specific moment today when his energy or kindness made you smile.'],
          [['20m energetic ball/movement game or neighborhood scout mission','Listen eagerly to his latest discovery, drawing, or funny story','Warm shoulder squeeze & nighttime prayer together'],'Hide a 2-clue paper treasure note leading to a 15-minute Dad-and-Divan game.'],
          [['Build a tower/structure together and test how much weight it holds','Practice a fun coordination or balance skill together','Remind him how deeply loved he is in God\'s family'],'Let Divan be the official referee or scorekeeper for tonight\'s family activity.']
        ] },
      { key:'baby5m', short:'Daniel', title:'👶 Daniel — Baby Boy', badge:'5m • 13.07.2026', dob:'2026-07-13',
        role:'Daniel (5-month-old baby boy, born July 2026) — sensory bonding, playmat tummy time, smiles/songs, front-carrier/stroller walks, and proactive diaper/soothing shifts to give Mom relief',
        sets:[
          [['15m eye-level playmat & tummy-time with smiles and gentle songs','Own two full diaper, burping & soothing shifts proactively','Calm evening hold & spoken blessing over his life'],'Get down at eye level on the playmat with Daniel for 12 unhurried minutes so Mom can rest.'],
          [['Front-carrier walk (daylight outdoor loop or cozy room-to-room tour)','Gentle sensory play with crinkle/grasping toy & Dad\'s voice','Take the pre-dinner soothing & cuddle shift solo'],'Carry Daniel calmly in the sling/carrier while narrating objects in warm German & English.'],
          [['Cheerful songs, facial expressions & baby giggles after feed','Supervise a sweet 5-minute big-brothers moment with Juandré & Divan','Handle evening pajama, sleep-sack & diaper prep'],'Take Daniel right after your afternoon block so your wife gets an immediate breather.'],
          [['Supported lap bounce & gentle hymn humming together','Restock diapers, wipes & clean cloths before evening rush','Quiet rocking & prayer of gratitude before crib'],'Sing a slow hymn or psalm chorus over Daniel as the house winds down.'],
          [['15m tummy-time reach & roll encouragement on the rug','Take the post-meal burp and upright cuddle shift','Speak Numbers 6:24–26 blessing softly over him at bedtime'],'Let Juandré and Divan make Daniel laugh on the playmat while you spot right beside him.']
        ] }
    ];

    var COMBO_TYPES = [
      ['mom_relief', '☕ Mom-Relief (Dad + All 3 Boys)', 'Dad takes Juandré (12), Divan (8) & baby Daniel (5m) so Wife gets uninterrupted rest'],
      ['local_area', '🗺️ Local Bremen / Burglesum Outing','Time- & weather-smart nearby park, library, pool, or venue for all 5'],
      ['board_game', '🎲 Family Board Game',             'Play a random or chosen game from our shelf while Daniel joins beside us'],
      ['surprise',   '✨ Time-Smart Surprise Mix',       'Fresh idea calibrated to current clock hour, daylight & live weather'],
      ['indoor',     '🏠 Cozy Indoor Mission',           'Warm living-room challenge, quiz, or team game (ideal after dark / rain)'],
      ['outdoor',    '🌲 Daylight Fresh-Air Loop',       'Walk, bike/scooter, or nature scout with stroller/carrier during daylight'],
      ['build',      '🛠️ Engineering & Creative Build',  'Lego, Kapla, paper-bridge, or kitchen bake with Juandré & Divan'],
      ['faith_story','📖 Family Story & Gratitude',      'Interactive Bible/character story, highs-and-lows, or blessing circle']
    ];
    var COMBO_DURS = [[20,'⚡ 20m'],[35,'⏱️ 35m'],[60,'🌟 60m+']];

    var TROPE_PATTERNS = [
      ['knoops park',    /knoops\s*park/i],
      ['blanket fort',   /blanket\s*fort|pillow\s*fort/i],
      ['shadow theater', /shadow\s*theat/i],
      ['hot bath',       /\b(hot|long|warm|bubble)\s+bath\b/i],
      ['tea in bed',     /\b(mug|cup)\s+of\s+tea|tea\s+in\s+bed|brew\s+her\s+favorite\s+tea\b/i],
      ['hide chocolate', /\b(hide|stash)\b[\s\S]{0,25}\bchocolate\b|\bfavorite\s+(?:german\s+)?chocolate\b/i],
      ['wine & candles', /\b(glass\s+of\s+wine|light[\s\S]{0,20}candles)\b/i],
      ['uninterrupted nap', /\buninterrupted\s+nap\b/i]
    ];

    /* Time-of-Day Safe Offline Curated Pool per Member (Used offline or if AI ever repeats a trope) */
    var TIME_SAFE_POOL = {
      wife: {
        morning: [
          'Pack the diaper caddy and clear the breakfast dishes solo so her morning starts unhurried.',
          'Write a specific 2-line thank-you sticky note and leave it on her mirror before work/study.',
          'Take Daniel for 25 minutes after his morning feed so she can get ready in total peace.',
          'Ask over breakfast which single chore or errand you can completely own for her today.'
        ],
        midday: [
          'Clear and wipe down the lunch counters solo while she enjoys 20 quiet minutes off her feet.',
          'Take Daniel in the carrier for a 25-minute midday soothing shift so she gets a real break.',
          'Send or speak a warm midday encouragement affirming one specific strength in her motherhood.',
          'Prep afternoon fruit/snacks for Juandré and Divan ahead of time so she doesn\'t have to.'
        ],
        afternoon_day: [
          'Take Juandré, Divan, and Daniel outside for 35 minutes of daylight air so she gets a quiet house.',
          'Handle afternoon homework/reading check with the boys while she rests uninterrupted.',
          'Fold and put away one full laundry load before 17:30 without being asked.',
          'Restock Daniel\'s changing station and prep the 18:15 dinner table early.'
        ],
        afternoon_dark: [
          'Clear the kitchen counters and set the 18:15 dinner table early so she walks into calm.',
          'Run a 35-minute indoor Lego/card session downstairs with all 3 boys so she rests upstairs.',
          'Fold a basket of laundry and tidy the entryway shoes/coats before dinner.',
          'Take baby Daniel for his late-afternoon fussy window so she can exhale before dinner.'
        ],
        evening: [
          'Own 100% of post-dinner dishes and kitchen reset while she relaxes off her feet.',
          'Lead teeth, pajamas, and bedtime liturgies for Juandré and Divan from start to finish.',
          'Handle Daniel\'s evening diaper, sleep-sack, and soothing settle so she can unwind.',
          'Thank her aloud in front of the boys at dinner for how she cared for the family today.'
        ],
        night: [
          'Sit together phones-away for 15 unhurried minutes to listen to her heart and pray together.',
          'Quietly reset the living room and prep tomorrow\'s coffee/breakfast counter before bed.',
          'Give her a 10-minute shoulder/neck rub while catching up calmly after the boys are asleep.',
          'Pray aloud by name over her rest, peace, and tomorrow\'s rhythm before lights out.'
        ]
      },
      son12: {
        morning: [
          'Check in eye-to-eye with Juandré for 5 focused minutes on his top goal for today.',
          'Do a crisp 2-set morning pull-up or push-up wakeup challenge together.',
          'Speak a brief word of confidence over Juandré\'s leadership as eldest brother today.'
        ],
        midday: [
          'Play a fast 15-minute chess or tactical card round with Juandré after lunch.',
          'Ask Juandré\'s opinion on a real engineering/tech topic over midday break.'
        ],
        afternoon_day: [
          'Run a 15-minute Power Tower superset (pull-ups, dips, knee raises) side-by-side with Juandré.',
          'Go for a brisk 25-minute daylight walk or bike loop 1-on-1 to talk about life and interests.',
          'Team up with Juandré using real tools/multimeter to inspect or fix a household item.'
        ],
        afternoon_dark: [
          'Challenge Juandré to a 20-minute chess, logic puzzle, or strategy duel indoors.',
          'Invite Juandré to co-cook or season part of tonight\'s dinner side-by-side.',
          'Do a 12-minute indoor Power Tower & plank finisher together before dinner.'
        ],
        evening: [
          'Ask Juandré at the dinner table what made him think hardest today and listen deeply.',
          'Share a 10-minute 1-on-1 evening debrief in his room and speak a father\'s blessing.'
        ],
        night: [
          'Step into Juandré\'s room for a quiet 5-minute check-in and pray over his future and rest.'
        ]
      },
      son8: {
        morning: [
          'Share a funny morning riddle with Divan at breakfast and cheer him on for the day.',
          'Give Divan a high-five mission to spot 3 things to be thankful for today.'
        ],
        midday: [
          'Do a 15-minute speed-sketch or paper-airplane distance test with Divan after lunch.',
          'Swap 3 brain-teaser riddles with Divan during midday reset.'
        ],
        afternoon_day: [
          'Head outside for 20 minutes of ball skills, tag, or nature-spotting with Divan.',
          'Run a 20-minute Lego vehicle or bridge load-test challenge with Divan on the floor.'
        ],
        afternoon_dark: [
          'Build a 20-minute indoor Lego/Kapla engineering challenge with Divan (he picks the theme!).',
          'Recruit Divan as Dad\'s official sous-chef to prep salad/table for 18:15 dinner.',
          'Set up a 15-minute hallway cup-target toss or balance game together indoors.'
        ],
        evening: [
          'Tell Divan a 5-minute custom cliffhanger adventure story starring three brothers.',
          'Give Divan a warm hug, affirm his creativity & big heart, and pray his bedtime liturgy.'
        ],
        night: [
          'Check on Divan quietly and whisper a short scripture blessing over his sleep.'
        ]
      },
      baby5m: {
        morning: [
          'Enjoy 12 minutes of cheerful morning smiles, songs, and playmat tummy-time with Daniel.',
          'Own Daniel\'s morning diaper change and post-feed burp shift with warm chatter.'
        ],
        midday: [
          'Carry Daniel in the front carrier for 20 calm minutes while humming softly.',
          'Do 10 minutes of gentle grasping-toy and mirror discovery with Daniel on the rug.'
        ],
        afternoon_day: [
          'Pop Daniel in the stroller or carrier for a 25-minute daylight fresh-air loop.',
          'Sit on the floor with Daniel while Juandré and Divan make him giggle for 10 minutes.'
        ],
        afternoon_dark: [
          'Take Daniel\'s late-afternoon witching-hour carry and soothing walk through the house.',
          'Get down eye-to-eye on the playmat for 15 minutes of gentle German & English naming.'
        ],
        evening: [
          'Handle Daniel\'s evening bath/warm wipe, fresh pajamas, and sleep-sack routine.',
          'Rock Daniel quietly after his evening feed and speak Numbers 6:24–26 over him.'
        ],
        night: [
          'Prep Daniel\'s night diaper/burp-cloth station neatly and pray quietly beside his crib.'
        ]
      }
    };

    var famUi = {
      cType:'mom_relief', cDur:35, cIdx:{}, drafts:{}, autoTried:{}, bgPick:'random',
      memTypes:{ wife:'mixed', son12:'mixed', son8:'mixed', baby5m:'mixed' },
      stagedMember:{}, stagedCombo:null,
      ownOpen:false, ownText:'', ownStar:false, editId:'',
      libOpen:false, libTab:'fav', libType:'ALL', libQ:'', favNoteId:'', delAskId:''
    };

    function getTimeAndDaylightContext(d) {
      var FL = TELC.FamLocGames;
      var wx = FL ? FL.getWeather(true) : null;
      var loc = FL ? FL.getLoc() : DEF_HOME_LOC;
      var area = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen';
      var now = new Date();
      var todayId = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      var isToday = (!d || d.id === todayId);
      var hm = now.getHours() * 60 + now.getMinutes();
      var hmStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      var mo = now.getMonth() + 1;
      var defSunset = (mo === 12 || mo === 1) ? '16:20' : (mo === 11 || mo === 2) ? '17:15' : (mo >= 5 && mo <= 8) ? '21:15' : '19:15';
      var sunsetHm = (wx && wx.sunset) ? wx.sunset : defSunset;
      var sParts = sunsetHm.split(':');
      var sunsetMin = (parseInt(sParts[0], 10) || 16) * 60 + (parseInt(sParts[1], 10) || 20);
      var isAfterDark = isToday ? (hm >= sunsetMin - 10 || hm < 405) : false;
      var wet = Boolean(wx && wx.wet);

      var bucket = 'afternoon_day', label = '🌤️ Daytime', rule = '';
      if (!isToday) {
        bucket = wet ? 'afternoon_dark' : 'afternoon_day';
        label = '🗓️ Planning for ' + (d ? d.shortDate : 'Selected Day');
        rule = 'Date is ' + (d ? d.shortDate : '') + ' (planned ahead). Match weather if available and keep ideas fresh.';
      } else if (hm >= 300 && hm < 690) {
        bucket = 'morning';
        label = '☀️ Morning (' + hmStr + ')';
        rule = 'Current local time is ' + hmStr + ' (MORNING). Suggest ONLY morning-appropriate actions. DO NOT suggest bedtime, dinner cleanup, candles/wine, or night routines.';
      } else if (hm >= 690 && hm < 870) {
        bucket = 'midday';
        label = '🌤️ Midday (' + hmStr + ')';
        rule = 'Current local time is ' + hmStr + ' (MIDDAY). Suggest midday/early-afternoon actions. DO NOT suggest morning-in-bed coffee/tea or late-night routines.';
      } else if (hm >= 870 && hm < 1080) {
        if (isAfterDark) {
          bucket = 'afternoon_dark';
          label = '🌆 Late Afternoon • After Sunset (' + hmStr + ')';
          rule = 'Current local time is ' + hmStr + ' and IT IS ALREADY DARK OUTSIDE (sunset was ' + sunsetHm + '). STRICTLY FORBID outdoor parks, woods, playgrounds, or Knoops Park! Focus on indoor home activities or pre-18:15 dinner relief.';
        } else {
          bucket = 'afternoon_day';
          label = '🕓 Afternoon Daylight (' + hmStr + ' • 🌇 ' + sunsetHm + ')';
          rule = 'Current local time is ' + hmStr + ' (AFTERNOON, daylight until ' + sunsetHm + '). ' + (wet ? 'Weather is wet/rainy — favor indoor or covered ideas.' : 'Daylight outdoor or indoor pre-dinner ideas both work.') + ' DO NOT suggest morning-in-bed routines.';
        }
      } else if (hm >= 1080 && hm < 1230) {
        bucket = 'evening';
        label = '🕯️ Evening Table & Sanctuary (' + hmStr + ' • Dark)';
        rule = 'Current local time is ' + hmStr + ' (EVENING DINNER & BEDTIME WINDOW, dark outside). STRICTLY FORBID outdoor parks/walks or morning tasks! Focus ONLY on post-dinner relief, calm indoor family warmth, 20:00 devo, or bedtime prep.';
      } else {
        bucket = 'night';
        label = '🌙 Quiet Post-Bedtime (' + hmStr + ' • Boys Asleep)';
        rule = 'Current local time is ' + hmStr + ' (LATE EVENING / POST-BEDTIME — the 3 boys are asleep or in bed!). STRICTLY FORBID outdoor outings, active kids games, or daytime chores! Focus ONLY on quiet marriage connection, prayer, whisper blessing, or silent next-day prep.';
      }

      return {
        isToday: isToday, hm: hm, hmStr: hmStr, sunsetHm: sunsetHm,
        isAfterDark: isAfterDark, wet: wet, bucket: bucket,
        badge: label, promptRule: rule, area: area, wxBadge: wx ? wx.badge : ''
      };
    }

    function wordTokens(s) {
      return String(s || '').toLowerCase()
        .replace(/[^a-z0-9äöüß\s]/g, ' ')
        .split(/\s+/)
        .filter(function (w) { return w.length > 2 && !/^(the|and|for|her|his|him|you|our|with|while|from|into|that|this|now|get|gets|take|all|three|boys|son|wife|mom|dad)$/.test(w); });
    }

    function jaccardOverlap(a, b) {
      var ta = wordTokens(a), tb = wordTokens(b);
      if (!ta.length || !tb.length) return 0;
      var setA = {}, setB = {}, inter = 0, union = 0;
      ta.forEach(function (w) { setA[w] = 1; });
      tb.forEach(function (w) { setB[w] = 1; });
      Object.keys(setA).forEach(function (w) { union++; if (setB[w]) inter++; });
      Object.keys(setB).forEach(function (w) { if (!setA[w]) union++; });
      return union > 0 ? (inter / union) : 0;
    }

    function detectTropesInText(txt) {
      var hits = [];
      TROPE_PATTERNS.forEach(function (tp) {
        if (tp[1].test(txt || '')) hits.push(tp[0]);
      });
      return hits;
    }

    function collectRecentHistoryAndTropes(d, optMemberKey) {
      var st = TELC.state, texts = [], tropeMap = {};
      var dayIds = Object.keys(Object.assign({}, st.familyExtraTasks || {}, st.familyDailyPlans || {}, st.familyComboHistory || {})).sort().slice(-6);
      if (d && d.id && dayIds.indexOf(d.id) === -1) dayIds.push(d.id);

      dayIds.forEach(function (id) {
        var ext = (st.familyExtraTasks && st.familyExtraTasks[id]) || {};
        var keys = optMemberKey ? [optMemberKey] : ['wife', 'son12', 'son8', 'baby5m'];
        keys.forEach(function (k) {
          (ext[k] || []).forEach(function (it) {
            if (it && !it.deleted && it.text) texts.push(it.text);
          });
        });
        var dp = st.familyDailyPlans && st.familyDailyPlans[id];
        if (dp && dp.members) {
          keys.forEach(function (k) {
            if (dp.members[k] && Array.isArray(dp.members[k].tasks)) {
              texts = texts.concat(dp.members[k].tasks);
            }
          });
        }
        ((st.familyComboHistory && st.familyComboHistory[id]) || []).forEach(function (c) {
          if (c && !c.deleted && c.text) texts.push(c.text);
        });
      });

      ((st.familyRejectedIdeas) || []).slice(0, 45).forEach(function (r) {
        if (r && r.text && (!optMemberKey || !r.target || r.target === optMemberKey || r.target === 'combo')) {
          texts.push(r.text);
        }
      });

      texts.forEach(function (t) {
        detectTropesInText(t).forEach(function (tr) { tropeMap[tr] = 1; });
      });

      return {
        texts: texts.slice(-45),
        bannedTropes: Object.keys(tropeMap)
      };
    }

    function recordRejectedIdea(targetKey, text) {
      if (!text) return;
      var st = TELC.state;
      st.familyRejectedIdeas = Array.isArray(st.familyRejectedIdeas) ? st.familyRejectedIdeas : [];
      st.familyRejectedIdeas.unshift({
        id: 'fr_' + Date.now() + '_' + Math.floor(Math.random() * 99),
        target: targetKey || 'combo',
        text: String(text).slice(0, 180),
        tropes: detectTropesInText(text),
        ts: Date.now()
      });
      if (st.familyRejectedIdeas.length > 60) st.familyRejectedIdeas.length = 60;
      TELC.saveState();
    }

    function isCandidateBlocked(candText, historyObj, tCtx) {
      var s = String(candText || '').trim();
      if (!s) return true;
      /* Hard daylight / time guard */
      if (tCtx && (tCtx.isAfterDark || tCtx.bucket === 'evening' || tCtx.bucket === 'night')) {
        if (/\b(knoops\s*park|playground|riverbank|woods\s+trail|drive\s+the\s+boys\s+to|stroller\s+loop\s+in\s+the\s+park)\b/i.test(s)) return true;
      }
      if (tCtx && tCtx.bucket !== 'morning' && /\btea\s+in\s+bed|coffee\s+in\s+bed|morning\s+wake\b/i.test(s)) return true;

      var candTropes = detectTropesInText(s);
      for (var i = 0; i < candTropes.length; i++) {
        if (historyObj.bannedTropes.indexOf(candTropes[i]) !== -1) return true;
      }
      for (var j = 0; j < historyObj.texts.length; j++) {
        if (jaccardOverlap(s, historyObj.texts[j]) >= 0.46) return true;
      }
      return false;
    }

    function pickTimeSafeFallback(mk, tCtx, historyObj) {
      var memberPool = TIME_SAFE_POOL[mk] || TIME_SAFE_POOL.wife;
      var bucketList = (memberPool[tCtx.bucket] || memberPool.afternoon_dark || []).slice();
      var extraList = (memberPool.afternoon_dark || []).concat(memberPool.evening || []);
      var all = bucketList.concat(extraList);
      var fresh = all.filter(function (txt) { return !isCandidateBlocked(txt, historyObj, tCtx); });
      var pool = fresh.length ? fresh : (bucketList.length ? bucketList : all);
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function countCardDuplicates(extras, fChk) {
      if (!Array.isArray(extras) || extras.length < 2) return 0;
      var kept = [], dupCnt = 0;
      /* Sort checked items first so we never delete a checked-off task */
      var ordered = extras.filter(function (x) { return x && !x.deleted; }).slice().sort(function (a, b) {
        return (fChk[b.id] ? 1 : 0) - (fChk[a.id] ? 1 : 0);
      });
      ordered.forEach(function (it) {
        var isDup = kept.some(function (k) { return jaccardOverlap(it.text, k.text) >= 0.52; });
        if (isDup) dupCnt++;
        else kept.push(it);
      });
      return dupCnt;
    }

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

    TELC._famHub = {
      FAM_META:FAM_META, MEMBER_ACT_TYPES:MEMBER_ACT_TYPES, COMBO_TYPES:COMBO_TYPES, COMBO_DURS:COMBO_DURS,
      ui:famUi, dayHash:dayHash, calcMemberAgeBadge:calcMemberAgeBadge,
      getTimeAndDaylightContext:getTimeAndDaylightContext, collectRecentHistoryAndTropes:collectRecentHistoryAndTropes,
      recordRejectedIdea:recordRejectedIdea, isCandidateBlocked:isCandidateBlocked,
      pickTimeSafeFallback:pickTimeSafeFallback, jaccardOverlap:jaccardOverlap,
      getMemberPlan:getMemberPlan, getComboList:getComboList, getAllHistory:getAllHistory, findFav:findFav, typeLabel:typeLabel
    };

    TELC.views.family = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d), FL = TELC.FamLocGames;
      var fChk = st.familyChecks[d.id] || {}, pNotes = st.familyPersonNotes[d.id] || {}, done = !!(st.dayHabits[d.id] && st.dayHabits[d.id].family);
      var dayPlan = st.familyDailyPlans && st.familyDailyPlans[d.id], extDay = (st.familyExtraTasks && st.familyExtraTasks[d.id]) || {}, hid = extDay.hiddenBase || {};
      var pinnedAll = st.familyPinnedTasks || {}, autoOn = Boolean(TELC.aiCfg && TELC.aiCfg.famAutoAi);
      var loc = FL ? FL.getLoc() : {}, areaLbl = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen', wx = FL ? FL.getWeather(true) : null;
      var actGames = FL ? FL.getGames(true) : [], allGames = FL ? FL.getGames(false) : [], favs = FL ? FL.getFavorites() : [], allHist = getAllHistory();
      var tCtx = getTimeAndDaylightContext(d);
      var ph = isPhoneView();

      if (autoOn && TELC.hasPersonalKey && TELC.hasPersonalKey() && !dayPlan && !famUi.autoTried[d.id] && !TELC.isBusy('fam-daily-plan')) {
        famUi.autoTried[d.id] = true;
        setTimeout(function () { if (TELC.actions['fam-ai-daily']) TELC.actions['fam-ai-daily'](null, null, true); }, 90);
      }

      /* Optional Top Sub-Navigation Bridge for Micro-Patch 4 (Habits of the Household + Shared-Years Chart) */
      var hothHeaderBridge = (TELC.HabitsHousehold && typeof TELC.HabitsHousehold.renderFamilyTopNav === 'function')
        ? TELC.HabitsHousehold.renderFamilyTopNav(d)
        : '';
      if (TELC.HabitsHousehold && typeof TELC.HabitsHousehold.isDedicatedViewActive === 'function' && TELC.HabitsHousehold.isDedicatedViewActive()) {
        return renderTimerBanner() + hothHeaderBridge + TELC.HabitsHousehold.renderActivePanel(d);
      }

      var totTasks = 0, doneTasks = 0;
      var cardsHtml = FAM_META.map(function (m, mIdx) {
        var mk = m.key, plan = getMemberPlan(d, m, mIdx), pins = pinnedAll[mk] || [], extras = extDay[mk] || [], rows = [];
        var liveAgeBadge = (TELC.FamilyBirthdays && m.badge && m.badge.indexOf('→') !== -1) ? m.badge : (m.dob ? (calcMemberAgeBadge(m.dob, '') + ' • ' + m.dob.split('-').reverse().join('.')) : m.badge);
        var actOpts = MEMBER_ACT_TYPES[mk] || MEMBER_ACT_TYPES.wife;
        var curMemType = famUi.memTypes[mk] || 'mixed';
        var staged = famUi.stagedMember[mk] || null;
        var dupCount = countCardDuplicates(extras, fChk);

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

        var stagedHtml = !staged ? '' :
          '<div class="p-2.5 rounded-xl bg-indigo-50/90 border-2 border-indigo-400 space-y-2 text-xs">' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white">✨ Candidate (' + esc(staged.typeLbl || 'Time-Smart') + ')</span>' +
              '<span class="text-[10px] font-bold text-indigo-900 truncate">' + esc(staged.windowLbl || tCtx.badge) + '</span>' +
            '</div>' +
            '<div class="font-bold text-slate-900 leading-snug">' + esc(staged.text) + '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-act="fam-mem-accept" data-m="' + mk + '" class="bp !py-1 !px-2.5 !text-[11px]">✅ Accept &amp; Add</button>' +
              '<button type="button" data-act="fam-mem-reject" data-m="' + mk + '" class="ba !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('fam-mem-' + mk) ? '⏳ Re-Rolling…' : '🔄 Reject &amp; Try Another') + '</button>' +
              '<button type="button" data-act="fam-mem-dismiss" data-m="' + mk + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">✕</button>' +
            '</div>' +
          '</div>';

        return '<div class="cd space-y-2">' +
          '<div class="flex flex-wrap justify-between items-center gap-1.5">' +
            '<div class="flex flex-wrap items-center gap-1.5"><h3 class="text-sm font-extrabold">' + m.title + '</h3><span class="tg bg-teal-50 text-teal-900 border border-teal-200">' + esc(liveAgeBadge) + '</span></div>' +
            (dupCount > 0 ? '<button type="button" data-act="fam-dedupe-card" data-m="' + mk + '" class="ba !py-0.5 !px-2 !text-[10px]" title="Remove repeated items on this card">🧹 Clean ' + dupCount + ' Dup' + (dupCount > 1 ? 's' : '') + '</button>' : '') +
          '</div>' +
          /* Per-Member Activity Type Picker + Suggest Trigger */
          '<div class="flex items-center gap-1.5">' +
            '<select data-fam-mem-type="' + mk + '" aria-label="Activity Type for ' + esc(m.short) + '" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'flex-1 min-w-0 !py-1">' +
              actOpts.map(function (o) {
                return '<option value="' + o[0] + '" ' + (curMemType === o[0] ? 'selected' : '') + '>' + esc(o[1]) + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" data-act="fam-mem-ai" data-m="' + mk + '" class="bp !py-1.5 !px-3 !text-[11px] shrink-0">' +
              (TELC.isBusy('fam-mem-' + mk) ? '⏳…' : '✨ Suggest') +
            '</button>' +
          '</div>' +
          stagedHtml +
          '<div class="sc space-y-0.5">' + (rows.length ? rows.join('') : '<div class="text-xs text-slate-400 py-1">No tasks active — choose a type above &amp; tap ✨ Suggest or add below.</div>') + '</div>' +
          '<div class="flex gap-1.5"><input type="text" data-fam-draft="' + mk + '" value="' + esc(famUi.drafts[mk] || '') + '" placeholder="Add own activity/task for ' + esc(m.short) + '..." class="in flex-1" /><button type="button" data-act="fam-add-task" data-m="' + mk + '" class="bg !border-teal-300 !text-teal-950 !py-1 !px-2.5 shrink-0">+ Add</button></div>' +
          '<div class="text-[11px] text-teal-950 bg-teal-50/70 p-2 rounded-xl"><strong>💡 Spotlight:</strong> ' + esc(plan.idea) + '</div>' +
          '<input type="text" data-fpnote="' + mk + '" value="' + esc(pNotes[mk]||'') + '" placeholder="Personal note, interest, or prayer for ' + esc(m.short) + '..." class="in" />' +
        '</div>';
      }).join('');

      var combos = getComboList(d), cPos = Math.max(0, Math.min(combos.length - 1, Number(famUi.cIdx[d.id]) || 0)), curCombo = combos[cPos] || null;
      var curFav = curCombo ? findFav(curCombo.type, curCombo.text) : null;
      var stgCombo = famUi.stagedCombo;

      var bgBar = famUi.cType !== 'board_game' ? '' : '<div class="p-2 rounded-xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1.5 flex-1 min-w-[210px]"><span class="font-extrabold text-indigo-950">🎲 Shelf Picker:</span>' +
        '<select id="fam-bg-sel" data-fam-bgsel="1" class="sl flex-1 min-w-[170px]"><option value="random" ' + (famUi.bgPick === 'random' ? 'selected' : '') + '>🎲 Pick Random Game from Our Shelf (' + actGames.length + ' active)</option>' +
        actGames.map(function (g) { return '<option value="' + esc(g.id) + '" ' + (famUi.bgPick === g.id ? 'selected' : '') + '>🎯 ' + esc(g.name) + ' (' + (g.durTag||35) + 'm • ' + esc(g.vibe||'Family') + ')</option>'; }).join('') + '</select></div>' +
        '<div class="flex flex-wrap items-center gap-1"><button type="button" data-act="fam-bg-play-now" class="bd !py-1 !px-2.5 !text-[11px]" title="Start without waiting for AI">▶ Play Now</button><button type="button" data-act="fl-open-settings" class="bg !py-1 !px-2.5 !text-[11px]">⚙️ Shelf (' + allGames.length + ')</button></div></div>';

      var ownBar = !famUi.ownOpen ? '' : '<div class="p-2.5 rounded-xl bg-teal-50/80 border border-teal-300 space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-teal-950">' + (famUi.editId ? '✏️ Edit Combined Activity' : ('✍️ Add Own Combined Idea (' + esc(typeLabel(famUi.cType)) + ' • ' + famUi.cDur + 'm)')) + '</span>' +
        '<label class="inline-flex items-center gap-1.5 font-bold text-amber-950 cursor-pointer"><input type="checkbox" data-fam-ownstar="1" ' + (famUi.ownStar ? 'checked' : '') + ' /> ⭐ Also save to "Do Again"</label></div>' +
        '<textarea id="fam-own-ta" data-fam-ownta="1" rows="2" placeholder="Write your own family outing, game twist, or Dad + 3 boys mission..." class="ta">' + esc(famUi.ownText || '') + '</textarea>' +
        '<div class="flex justify-end gap-1.5"><button type="button" data-act="fam-own-cancel" class="bg !py-1 !px-2.5">Cancel</button><button type="button" data-act="fam-own-save" class="bp !py-1 !px-3">💾 Save Activity</button></div></div>';

      var stagedComboHtml = !stgCombo ? '' :
        '<div class="p-3 rounded-xl bg-emerald-50/90 border-2 border-emerald-400 space-y-2 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-emerald-600 text-white">✨ CANDIDATE ACTIVITY</span>' +
              '<span class="tg bg-amber-100 text-amber-950">' + esc(typeLabel(stgCombo.type)) + ' • ' + (stgCombo.dur || 35) + 'm</span>' +
              '<span class="text-[11px] font-bold text-emerald-950">' + esc(stgCombo.windowLbl || tCtx.badge) + '</span>' +
            '</div>' +
            (stgCombo.meta ? '<span class="text-[10px] font-mono text-slate-500">' + esc(stgCombo.meta) + '</span>' : '') +
          '</div>' +
          '<div class="text-slate-900 font-semibold leading-relaxed whitespace-pre-wrap">' + esc(stgCombo.text) + '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5 pt-1">' +
            '<button type="button" data-act="fam-combo-accept" data-push="0" class="bp !py-1 !px-3">✅ Accept Activity</button>' +
            '<button type="button" data-act="fam-combo-accept" data-push="1" class="bd !py-1 !px-3">➕ Accept &amp; Add to All 4 Cards</button>' +
            '<button type="button" data-act="fam-combo-reject" class="ba !py-1 !px-3">' + (TELC.isBusy('fam-ai') ? '⏳ Re-Rolling…' : '🔄 Reject &amp; Try Another') + '</button>' +
            '<button type="button" data-act="fam-combo-dismiss" class="bg !py-1 !px-2.5 !text-rose-700">✕ Dismiss</button>' +
          '</div>' +
        '</div>';

      var qLow = String(famUi.libQ || '').trim().toLowerCase(), tFlt = famUi.libType || 'ALL';
      var libList = (famUi.libTab === 'fav' ? favs : allHist).filter(function (it) {
        if (tFlt !== 'ALL' && it.type !== tFlt) return false;
        if (qLow && ((it.text||'') + ' ' + (it.note||'') + ' ' + (it.gameName||'')).toLowerCase().indexOf(qLow) === -1) return false;
        return true;
      });
      var libDrawer = !famUi.libOpen ? '' : '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-300 space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap gap-1">' +
          '<button type="button" data-act="fam-lib-tab" data-tab="fav" class="' + (famUi.libTab === 'fav' ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">⭐ Do Again (' + favs.length + ')</button>' +
          '<button type="button" data-act="fam-lib-tab" data-tab="hist" class="' + (famUi.libTab === 'hist' ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">📜 History (' + allHist.length + ')</button></div>' +
          '<div class="flex flex-wrap items-center gap-1.5"><select data-fam-lib-type="1" class="sl !py-1 !px-2 !text-[11px]"><option value="ALL">All Types</option>' + COMBO_TYPES.map(function (t) { return '<option value="' + t[0] + '" ' + (tFlt === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') + '</select>' +
          '<input type="text" data-fam-lib-q="1" value="' + esc(famUi.libQ) + '" placeholder="Search saved ideas..." class="in !w-40 !py-1" /></div></div>' +
        '<div class="space-y-1.5 max-h-64 overflow-y-auto">' + (libList.length ? libList.slice(0, 40).map(function (it) {
          var isFavTab = (famUi.libTab === 'fav'), fMatch = isFavTab ? it : findFav(it.type, it.text);
          var noteOpen = isFavTab && famUi.favNoteId === it.id;
          var delControls = (!isFavTab && famUi.delAskId === it.id)
            ? '<button type="button" data-act="fam-hist-del-yes" data-day="' + esc(it.dayId) + '" data-id="' + esc(it.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Confirm</button><button type="button" data-act="fam-hist-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button>'
            : (!isFavTab ? '<button type="button" data-act="fam-hist-del-ask" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px] !text-rose-700" title="Delete">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' : '');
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

      var activeModeDesc = (COMBO_TYPES.filter(function (x) { return x[0] === famUi.cType; })[0] || COMBO_TYPES[0])[2];
      var mems = CORE.days.map(function (x) { var t = st.dayNotes[x.id] && st.dayNotes[x.id].familyWin; return t ? { d:x, t:t } : null; }).filter(Boolean);

      return renderTimerBanner() + hothHeaderBridge +
        '<section class="cd bg-gradient-to-br from-teal-50/80 via-white to-amber-50/40 !border-teal-200 space-y-3">' +
          '<div class="flex flex-wrap justify-between items-start gap-2">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-teal-100 text-teal-900">👨‍👩‍👦‍👦 Wife, Juandré, Divan &amp; Daniel • ' + (cfg.familyMin||150) + 'm</span>' +
                '<span class="tg bg-emerald-100 text-emerald-900">✓ ' + doneTasks + '/' + totTasks + ' Tasks</span>' +
                '<span class="tg ' + (tCtx.isAfterDark ? 'bg-slate-800 text-amber-300' : 'bg-amber-100 text-amber-950') + '">' + esc(tCtx.badge) + '</span>' +
                '<button type="button" data-act="fl-open-settings" class="tg bg-sky-100 text-sky-950 border border-sky-200 cursor-pointer hover:bg-sky-200" title="Edit Home Location &amp; Board Games in Settings">📍 ' + esc(areaLbl) + (wx ? ' • ' + esc(wx.badge) : '') + '</button>' +
                '<button type="button" data-act="fl-wx-refresh" class="px-1.5 py-0.5 rounded-full border border-sky-200 bg-white text-[10px] font-bold" title="Refresh local weather">🔄</button>' +
              '</div>' +
              '<h2 class="text-base sm:text-lg font-extrabold mt-1">Intentional Marriage &amp; Fatherhood Stewardship</h2>' +
            '</div>' +
            (ph
              ? '<div class="w-full space-y-1.5">' +
                  '<div class="flex items-center gap-1.5">' +
                    '<button type="button" data-act="fam-ai-daily" class="bp flex-1 !py-1.5">' + (TELC.isBusy('fam-daily-plan') ? '⏳ Personalising…' : '✨ AI Refresh 4 Cards') + '</button>' +
                    '<button type="button" data-act="toggle-habit" data-hk="family" class="' + (done ? 'bp !bg-emerald-600' : 'bg') + ' !py-1.5 !px-2.5">' + (done ? '✓ Done' : '✓ Mark') + '</button>' +
                    '<button type="button" data-act="v235-tog-fam-tools" class="' + (v235CmdUi.famToolsOpen ? 'bd' : 'bg') + ' !py-1.5 !px-2.5" title="Rough Night, Timer &amp; Auto-AI">⚙️</button>' +
                  '</div>' +
                  (!v235CmdUi.famToolsOpen ? '' : '<div class="flex flex-wrap gap-1.5 pt-1">' +
                    '<button type="button" data-act="rough-night" class="ba !py-1 !px-2.5 !text-[11px]">🌙 Rough Night</button>' +
                    '<button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" class="bd !py-1 !px-2.5 !text-[11px]">▶ 45m Timer</button>' +
                    '<button type="button" data-act="fam-tog-auto-ai" class="' + (autoOn ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (autoOn ? '⚡ Auto-AI: ON' : '⚡ Auto-AI: OFF') + '</button>' +
                  '</div>') +
                '</div>'
              : '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="fam-ai-daily" class="bp">' + (TELC.isBusy('fam-daily-plan') ? '⏳ Personalising...' : '✨ AI Refresh 4 Cards') + '</button><button type="button" data-act="fam-tog-auto-ai" class="' + (autoOn ? 'bd' : 'bg') + ' !py-1.5 !px-2.5 !text-[11px]">' + (autoOn ? '⚡ Auto-AI: ON' : '⚡ Auto-AI: OFF') + '</button><button type="button" data-act="rough-night" class="ba">🌙 Rough Night</button><button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" class="bd">▶ 45m</button><button type="button" data-act="toggle-habit" data-hk="family" class="' + (done ? 'bp !bg-emerald-600' : 'bg') + '">' + (done ? '✓ Complete' : 'Mark Complete') + '</button></div>') +
          '</div>' +

          /* Redesigned Clean Combined Family & Brothers Studio (Phone & Desktop) */
          '<div class="sc !bg-white/95 !border-teal-300 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<div class="min-w-0">' +
                '<span class="text-xs font-extrabold text-slate-900">🎯 Combined Family &amp; Brothers Activity Studio</span>' +
                '<span class="hidden sm:inline text-[11px] text-slate-500 ml-2">— ' + esc(activeModeDesc) + '</span>' +
              '</div>' +
              '<div class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 gap-0.5">' +
                COMBO_DURS.map(function (dr) {
                  var onD = (famUi.cDur === dr[0]);
                  return '<button type="button" data-act="fam-combo-dur" data-dur="' + dr[0] + '" class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold transition ' + (onD ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-white') + '">' + dr[1] + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="flex flex-col sm:flex-row sm:items-center gap-1.5">' +
              '<select data-v235-fam-type="1" aria-label="Combined Family Activity Mode" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'flex-1 min-w-0">' +
                COMBO_TYPES.map(function (tp) {
                  return '<option value="' + tp[0] + '" ' + (famUi.cType === tp[0] ? 'selected' : '') + '>' + esc(tp[1]) + '</option>';
                }).join('') +
              '</select>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<button type="button" data-act="fam-idea" class="bp flex-1 sm:flex-initial !py-1.5 !px-3.5">' + (TELC.isBusy('fam-ai') ? '⏳ Suggesting…' : '✨ Suggest Idea') + '</button>' +
                '<button type="button" data-act="fam-own-tog" class="' + (famUi.ownOpen ? 'bd' : 'bg') + ' !py-1.5 !px-2.5 !text-[11px]">✍️ Own</button>' +
                '<button type="button" data-act="fam-lib-tog" class="' + (famUi.libOpen ? 'ba' : 'bg') + ' !py-1.5 !px-2.5 !text-[11px]">⭐ ' + (ph ? favs.length : ('Saved (' + favs.length + ')')) + '</button>' +
              '</div>' +
            '</div>' +
            bgBar + ownBar + stagedComboHtml +
            (!curCombo ? '' : '<div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-300 space-y-2 text-xs"><div class="flex flex-wrap items-center justify-between gap-1.5"><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-amber-200 text-amber-950">' + esc(typeLabel(curCombo.type)) + ' • ' + (curCombo.dur||35) + 'm</span>' +
              (curCombo.src === 'user' ? '<span class="tg bg-teal-100 text-teal-900">✍️ Custom</span>' : curCombo.meta ? '<span class="tg bg-indigo-100 text-indigo-800">✨ ' + esc(curCombo.meta) + '</span>' : '') +
              (curFav ? '<span class="tg bg-emerald-100 text-emerald-900">Done ' + (curFav.timesDone||1) + '×</span>' : '') + '</div>' +
              '<div class="flex flex-wrap items-center gap-1">' +
                (combos.length > 1 ? '<button type="button" data-act="fam-combo-nav" data-d="-1" class="bg !py-0.5 !px-2 !text-[11px]">◀</button><span class="text-[11px] font-bold px-1">' + (cPos + 1) + '/' + combos.length + '</span><button type="button" data-act="fam-combo-nav" data-d="1" class="bg !py-0.5 !px-2 !text-[11px]">▶</button>' : '') +
                '<button type="button" data-act="fam-fav-tog" data-day="' + esc(d.id) + '" data-id="' + esc(curCombo.id) + '" class="' + (curFav ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + (curFav ? '⭐ Saved' : '☆ Do Again') + '</button>' +
                (curCombo.type === 'board_game' ? '<button type="button" data-act="fam-bg-reroll" class="bg !py-0.5 !px-2 !text-[11px]" title="Pick a different random game">🎲 Re-Roll</button>' : '') +
                '<button type="button" data-act="fam-combo-edit" data-idx="' + cPos + '" class="bg !py-0.5 !px-2 !text-[11px]" title="Edit text">✏️</button>' +
                '<button type="button" data-act="start-timer" data-dur="' + (curCombo.dur||35) + '" data-lbl="' + esc(typeLabel(curCombo.type)) + '" class="bd !py-0.5 !px-2.5 !text-[11px]">▶ ' + (curCombo.dur||35) + 'm</button>' +
                '<button type="button" data-act="fam-combo-push" data-idx="' + cPos + '" class="bp !py-0.5 !px-2.5 !text-[11px]">➕ To 4 Cards</button></div></div>' +
              '<div class="text-slate-800 leading-relaxed whitespace-pre-wrap">' + esc(curCombo.text) + '</div>' +
              (curFav && curFav.note ? '<div class="text-[11px] text-amber-950 bg-white/80 border border-amber-200 rounded-lg px-2 py-1"><strong>💡 Family Tip:</strong> ' + esc(curFav.note) + '</div>' : '') + '</div>') +
            libDrawer +
          '</div>' +
        '</section>' +
        '<section class="grid grid-cols-1 md:grid-cols-2 gap-3">' + cardsHtml + '</section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-2"><h3 class="text-sm font-extrabold">📸 Today\'s Family Highlight (' + esc(d.shortDate) + ')</h3><textarea rows="3" data-fwin="1" placeholder="Favorite laugh, walk, or moment with your wife, Juandré, Divan &amp; Daniel today..." class="ta">' + esc((st.dayNotes[d.id]&&st.dayNotes[d.id].familyWin)||'') + '</textarea></div>' +
          '<div class="cd space-y-2"><h3 class="text-sm font-extrabold">🗓️ Family Memories Timeline (' + mems.length + ')</h3><div class="space-y-1.5 max-h-48 overflow-y-auto">' + (mems.length ? mems.map(function (m) { return '<div class="sc text-xs"><strong>' + esc(m.d.label + ' • ' + m.d.shortDate) + ':</strong> ' + esc(m.t) + '</div>'; }).join('') : '<div class="text-xs text-slate-400 py-4 text-center">Highlights logged on the left build your timeline here.</div>') + '</div></div></section>';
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
      /* __V230_MP2_ICONS_AND_BRAND__ */
      /* __V233_MP1_GOAL_LEXICON_PREWARM__ */
      } else if (sub === 'goal') {
        panel = TELC.GoalEngine ? TELC.GoalEngine.renderSettingsPanel() : '';
      } else if (sub === 'theme') {
        panel = TELC.Brand ? TELC.Brand.renderSettingsPanel() : '';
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
      return renderTimerBanner() + '<div class="space-y-3"><div class="bg-slate-900 text-white rounded-2xl p-3.5 flex justify-between items-center"><h2 class="text-base font-extrabold">⚙️ Standfest Settings</h2><button type="button" data-act="toggle-settings" class="bg !bg-slate-800 !text-white !border-slate-700">&larr; Back</button></div>' +
        '<div class="flex flex-wrap gap-1.5">' + [['ai','✨ AI Settings'],['goal','🎯 Exam & C1 Goal'],['theme','🎨 Theme & Brand'],['family_loc','🏡 Location & Games'],['audio','🔔 Audio & Alerts'],['schedule','🗓️ Schedule'],['backup','💾 Backup, Cartridges & Telemetry']].map(function (t) { return '<button type="button" data-act="set-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bd' : 'bg') + '">' + t[1] + '</button>'; }).join('') + '</div>' + panel + '</div>';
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
      /* __V230_MP3_DUOTONE_UI__ */
      var cb = document.getElementById('btn-hdr-chime');
      if (cb) cb.innerHTML = (TELC.icon ? TELC.icon(st.chimeEnabled ? 'bell' : 'bellOff') : (st.chimeEnabled ? '🔔' : '🔕')) + '<span>' + (st.chimeEnabled ? 'ON' : 'OFF') + '</span>';
      var dot = document.getElementById('hdr-ai-dot'); if (dot) dot.className = 'w-2 h-2 rounded-full ' + ((st.geminiKey && st.geminiKey.trim()) ? 'bg-emerald-400' : 'bg-amber-400');
      var top = document.getElementById('top-nav'), bot = document.getElementById('bottom-nav');
      if (top) top.innerHTML = NAV.map(function (t) { var on = st.activeTab === t.id, ic = TELC.icon ? TELC.icon(t.id, 'sf-ico-lg') : t.icon; return '<button type="button" data-act="nav" data-tab="' + t.id + '" title="' + esc(t.title || t.label) + '" class="py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 ' + (on ? 'border-indigo-400 text-white bg-slate-900/80' : 'border-transparent text-slate-400 hover:text-slate-200') + '"><span class="inline-flex items-center">' + ic + '</span><span>' + esc(t.label) + '</span></button>'; }).join('');
      if (bot) bot.innerHTML = NAV.map(function (t) { var on = st.activeTab === t.id, ic = TELC.icon ? TELC.icon(t.id, 'sf-ico-lg') : t.icon; return '<button type="button" data-act="nav" data-tab="' + t.id + '" class="py-2 px-1 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ' + (on ? 'text-indigo-300 bg-slate-900 border-t-2 border-indigo-400' : 'text-slate-400') + '"><span class="text-sm leading-none inline-flex items-center">' + ic + '</span><span>' + esc(t.short) + '</span></button>'; }).join('');
    }

    TELC.renderMain = function () {
      renderShell();
      if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
      var main = document.getElementById('app-main'); if (!main) return;
      try {
        main.innerHTML = (TELC.views[TELC.state.activeTab] || TELC.views.command)();
        if (TELC.state.activeTab === 'command') syncV234StickyFlow();
        if (TELC.state.activeTab === 'study' && TELC.StudioTTS && TELC.StudioTTS.schedulePrewarm) TELC.StudioTTS.schedulePrewarm();
      }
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
      /* __V233_MP2_TODAY_NOW_RECLAIM__ */
      'nav': function (el) {
        var tb = el.getAttribute('data-tab');
        TELC.state.lastPrimaryTab = tb; TELC.state.activeTab = tb;
        if (tb === 'study') TELC.state.studySubTab = 'teachermode';
        TELC.saveState(); TELC.renderMain();
        if (tb === 'command' && TELC.state.selectedDayId === getTodayId() && TELC.scheduleScrollToNowSlot) {
          TELC.scheduleScrollToNowSlot(true);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
      'v233-jump-today-now': function () {
        var today = getTodayId();
        if (TELC.rebuildDynamicSprintDays) TELC.rebuildDynamicSprintDays();
        if (CORE.days.some(function (d) { return d.id === today; })) TELC.state.selectedDayId = today;
        TELC.state.v22LifeDateId = today;
        TELC.state.activeTab = 'command'; TELC.state.lastPrimaryTab = 'command';
        TELC.saveState(); TELC.renderMain();
        if (TELC.scheduleScrollToNowSlot) TELC.scheduleScrollToNowSlot(true);
      },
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
      'v2381-tog-desk-rail': function () {
        hideStudyRailTooltip();
        if (TELC.RailLayout) TELC.RailLayout.toggle('studyDeskRailMode');
        else { TELC.state.studyRailCollapsed = (TELC.state.studyRailCollapsed === false); TELC.saveState(false, true); }
        TELC.renderStudyStage();
      },
      'v2381-tog-rail-autohover': function () {
        hideStudyRailTooltip();
        TELC.state.studyRailAutoHover = !TELC.state.studyRailAutoHover;
        TELC.saveState(false, true);
        TELC.renderStudyStage();
        TELC.showToast(
          TELC.state.studyRailAutoHover ? '⚡ Sidebar Auto-Hover: ON' : '💬 Sidebar Auto-Hover: OFF',
          TELC.state.studyRailAutoHover ? 'Hover the 54px icon rail to glide open full titles.' : 'Stays 54px compact with floating icon tooltips.',
          false
        );
      },
      'v2381-phone-open-drawer': function () {
        v2381StudyUi.phoneDrawerOpen = true;
        var drHost = document.getElementById('v2381-phone-drawer-host');
        if (drHost) drHost.innerHTML = buildPhoneSlideDrawerInnerHtml(getStudyTabList());
        else TELC.renderMain();
      },
      'v2381-phone-close-drawer': function () {
        v2381StudyUi.phoneDrawerOpen = false;
        var drHost = document.getElementById('v2381-phone-drawer-host');
        if (drHost) drHost.innerHTML = '';
      },
      'v2381-phone-set-rail': function (el) {
        var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
        v2381StudyUi.phoneDrawerOpen = false;
        TELC.state.phoneStudyRailMode = mode;
        TELC.saveState(false, true);
        TELC.renderStudyStage();
      },
      'jump-study': function (el) {
        var sub = el.getAttribute('data-sub') || 'teachermode';
        TELC.state.activeTab = 'study'; TELC.state.lastPrimaryTab = 'study'; TELC.state.studySubTab = sub;
        if (TELC.autoStartTaskTimer) {
          var d0 = curDay(), sch0 = buildSchedule(d0), b0 = (sch0.activeBlocks || []).filter(function (x) { return x.pillar === 'study' && !(TELC.state.dayBlocksDone[d0.id] || {})[x.id]; })[0];
          TELC.autoStartTaskTimer({ blockId: b0 ? b0.id : '', studyMod: sub, pillarTab: 'study', durMin: b0 ? b0.dur : 25, label: b0 ? b0.title : ('German Study: ' + sub) });
        }
        TELC.saveState(); TELC.renderMain(); window.scrollTo({top:0,behavior:'smooth'});
      },
      /* __V224_FAITH_DEEPLINKS__ */
      'jump-dest': function (el) {
        var t = el.getAttribute('data-jtab'), s = el.getAttribute('data-jsub'), u = el.getAttribute('data-juid'), o = el.getAttribute('data-joral'), dg = el.getAttribute('data-jdiag'), fs = el.getAttribute('data-jfsec');
        /* Q5A: Automatically start sticky top header Focus Timer for the schedule card being entered! */
        try {
          var cardEl = el && el.closest ? el.closest('.sched-card[data-bid]') : null;
          var bid = (el && el.getAttribute('data-bid')) || (cardEl && cardEl.getAttribute('data-bid')) || '';
          var dNow = curDay(), doneNow = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dNow.id]) || {};
          if (TELC.autoStartTaskTimer) {
            var schNow = buildSchedule(dNow);
            var blkObj = bid ? (schNow.blocks || []).filter(function (x) { return x.id === bid; })[0] : null;
            if (!blkObj && t) {
              blkObj = (schNow.activeBlocks || []).filter(function (x) {
                return !doneNow[x.id] && Array.isArray(x.links) && x.links.some(function (lk) { return lk.tab === t && (!s || lk.sub === s); });
              })[0] || null;
            }
            if (blkObj && !doneNow[blkObj.id]) {
              TELC.autoStartTaskTimer({ blockId: blkObj.id, studyMod: s || '', pillarTab: t || 'command', durMin: blkObj.dur || 25, label: blkObj.title });
            } else if (t === 'study' && s) {
              TELC.autoStartTaskTimer({ blockId: '', studyMod: s, pillarTab: 'study', durMin: 25, label: 'German Study: ' + s });
            }
          }
        } catch (e) {}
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
      'v2381-open-redrill': function () {
        var actIds = (TELC.state.correctionsLog || []).filter(function (x) { return x && !x.mastered; }).slice(0, 10).map(function (x) { return x.id; });
        TELC.state.activeTab = 'study';
        TELC.state.lastPrimaryTab = 'study';
        TELC.state.studySubTab = 'corrections';
        redrill = actIds.length
          ? { active: true, ids: actIds, answers: {}, results: null }
          : { active: false, ids: [], answers: {}, results: null };
        TELC.saveState();
        TELC.renderMain();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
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
      'toggle-finetune': function () {
        TELC.state.myDaySettingsOpen = !Boolean(TELC.state.myDaySettingsOpen || showFineTune);
        showFineTune = TELC.state.myDaySettingsOpen;
        TELC.saveState();
        TELC.renderMain();
      },
      'v234-preset-filt': function (el) {
        TELC.state.dayPresetFilter = el.getAttribute('data-filt') || 'all';
        TELC.saveState();
        TELC.renderMain();
      },
      'v234-trip-sub': function (el) {
        var d = curDay(), c = dayCfg(d);
        c.tripSubType = el.getAttribute('data-sub') === 'sameday' ? 'sameday' : 'overnight';
        c.id = 'custom';
        TELC.saveState(true);
        TELC.renderMain();
      },
      'v235-tog-cmd-brief': function () {
        v235CmdUi.briefOpen = !v235CmdUi.briefOpen;
        TELC.renderMain();
      },
      'v235-tog-cmd-rhythm': function () {
        v235CmdUi.rhythmOpen = !v235CmdUi.rhythmOpen;
        TELC.renderMain();
      },
      'v235-tog-phone-comp': function () {
        v235CmdUi.compOpen = !v235CmdUi.compOpen;
        TELC.renderMain();
      },
      'v235-tog-oral-coach': function () {
        v235CmdUi.oralCoachOpen = !v235CmdUi.oralCoachOpen;
        TELC.renderStudyStage();
      },
      'v235-tog-fam-tools': function () {
        v235CmdUi.famToolsOpen = !v235CmdUi.famToolsOpen;
        TELC.renderMain();
      },
      'v238-clear-card-more': function () {
        v235CmdUi.cardMore = {};
      },
      'v235-card-more': function (el) {
        var bid = el.getAttribute('data-bid') || '';
        if (!bid) return;
        v235CmdUi.cardMore[bid] = !v235CmdUi.cardMore[bid];
        TELC.renderMain();
      },
      'v234-tog-sticky-exp': function () {
        var isPhone = document.documentElement.getAttribute('data-device') === 'phone';
        var bar = document.getElementById('v234-sticky-flow');
        if (isPhone) {
          TELC.state.stickyFlowExpanded = !TELC.state.stickyFlowExpanded;
          if (bar) bar.classList.toggle('is-phone-expanded', Boolean(TELC.state.stickyFlowExpanded));
          TELC.saveState();
        } else {
          v234DesktopMini = !v234DesktopMini;
          if (bar) bar.classList.toggle('is-mini-forced', v234DesktopMini);
        }
      },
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
          var lk0 = (blk.links || [])[0]; t.mode = 'run'; t.label = blk.title; t.blockId = blk.id; t.studyMod = (lk0 && lk0.tab === 'study' ? lk0.sub : '') || blk.targetTab || ''; t.pillarTab = (lk0 && lk0.tab) || blk.pillar || 'command'; t.dayId = d.id; t.totalSec = Math.round(blk.dur * 60); t.remainingSec = t.totalSec; t.running = true;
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
        if (TELC.SchedHistory && TELC.SchedHistory.fullResetToStartOfDay) {
          TELC.SchedHistory.fullResetToStartOfDay(d.id, d.label);
          return;
        }
        if (TELC.state.dayBlockOverrides) delete TELC.state.dayBlockOverrides[d.id];
        if (TELC.state.dayTransitionMin) delete TELC.state.dayTransitionMin[d.id];
        if (TELC.state.dayFlowCursor) delete TELC.state.dayFlowCursor[d.id];
        if (TELC.state.dayCatchCompress) delete TELC.state.dayCatchCompress[d.id];
        if (TELC.state.dayCardOrder) delete TELC.state.dayCardOrder[d.id];
        if (TELC.state.dayBlockOrders) delete TELC.state.dayBlockOrders[d.id];
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('↺ Schedule Times Reset', 'Restored preset times, anchors & cleared Rollover overrides for ' + d.label + '.', false);
      },
      'move-block': function (el) { moveBlock(Number(el.getAttribute('data-idx')), Number(el.getAttribute('data-idx')) + Number(el.getAttribute('data-dir'))); },
      'toggle-habit': function (el) { var id = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()).id, hk = el.getAttribute('data-hk'); TELC.state.dayHabits[id] = TELC.state.dayHabits[id] || {}; var nx = !TELC.state.dayHabits[id][hk]; TELC.state.dayHabits[id][hk] = nx; if (hk === 'faith' || hk === 'sleep') { var bid = hk === 'faith' ? 'faith' : 'faith_eve_devo'; TELC.state.dayBlocksDone[id] = TELC.state.dayBlocksDone[id] || {}; TELC.state.dayBlocksDone[id][bid] = nx; } TELC.saveState(); TELC.renderMain(); },
      'start-timer': function (el) { var m = Number(el.getAttribute('data-dur'))||25; if (TELC.autoStartTaskTimer) TELC.autoStartTaskTimer({ durMin: m, label: el.getAttribute('data-lbl') || 'Focus Timer', studyMod: TELC.state.activeTab === 'study' ? TELC.state.studySubTab : '', pillarTab: TELC.state.activeTab }); TELC.renderMain(); },
      'timer-toggle': function () { TELC.activeTimer.running = !TELC.activeTimer.running; TELC.renderMain(); },
      'timer-add5': function () { TELC.activeTimer.remainingSec += 300; TELC.activeTimer.totalSec += 300; TELC.renderMain(); },
      'timer-stop': function () { TELC.activeTimer.mode = null; TELC.activeTimer.running = false; TELC.activeTimer.blockId = ''; TELC.activeTimer.studyMod = ''; if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom(); TELC.renderMain(); },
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
      'sb-cat': function (el) {
        if (TELC.StudySource && TELC.StudySource.isLocked('lessons', Boolean(TELC.state.sbAiLesson))) return;
        var c = el.getAttribute('data-cid'); TELC.state.activeSbCat = c;
        var f = CORE.lessons.filter(function (l) { return l.cat === c; })[0];
        if (f) TELC.state.activeSbLesson = f.id;
        if (TELC.StudySource && TELC.state.sbAiLesson) TELC.StudySource.get('lessons').preview = true;
        TELC.saveState(); TELC.renderStudyStage();
      },
      'sb-les': function (el) {
        if (TELC.StudySource && TELC.StudySource.isLocked('lessons', Boolean(TELC.state.sbAiLesson))) return;
        TELC.state.activeSbLesson = el.getAttribute('data-lid');
        if (TELC.StudySource && TELC.state.sbAiLesson) TELC.StudySource.get('lessons').preview = true;
        TELC.saveState(); TELC.renderStudyStage();
      },
      'sb-rst-ai': function () {
        if (TELC.StudySource) {
          TELC.StudySource.stashIfTeacher('lessons', TELC.state.sbAiLesson);
          var m = TELC.StudySource.get('lessons'); m.override = false; m.preview = false; m.isTeacherActive = false;
        }
        TELC.state.sbAiLesson = null;
        TELC.saveState(); TELC.renderStudyStage();
      },
      'sb-gen-ai': function () {
        var st = TELC.state, SS = TELC.StudySource;
        if (SS && SS.isLocked('lessons', Boolean(st.sbAiLesson))) return;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
        if (SS) SS.stashIfTeacher('lessons', st.sbAiLesson);
        var wk = (TELC.v19AnalyzeWeaknesses && TELC.v19AnalyzeWeaknesses()) || { ranked: [] };
        var focus = (wk.ranked || []).slice(0, 2).map(function (x) { return x.cat; }).join(' & ') || 'Connectors, Prepositions & C1 Genitive Signals';
        var sys = 'Author 1 high-clarity telc Sprachbausteine & C1/Fachsprache Signal Lesson targeting "' + focus + '". Use **bold** around key German signal words in "signal" and "traps". Return ONLY valid JSON: {"label":"Short Badge","title":"Signal Lesson Title","signal":"Core decision rule with **bold** signal words","traps":["⚠️ Trap 1 with **bold** contrast","⚠️ Trap 2"],"examples":[{"lvl":"A2·B1 Exam","de":"5-color sentence {m:..}{f:..}{n:..}{p:..}{y:..}","en":"English"},{"lvl":"B1 Family","de":"...","en":"..."},{"lvl":"B2 VDE/SPS","de":"...","en":"..."},{"lvl":"C1 Engineering","de":"...","en":"..."}],"quiz":[{"q":"German cloze with ___","opts":["optA","optB","optC"],"ans":0,"why":"1-line signal explanation"}]} (4 examples, 4 quiz items).';
        TELC.callAI({ taskId: 'sb-lesson-ai', expectJson: true, maxTokens: 1800, system: sys, prompt: 'Build a bespoke Signal Lesson targeting: ' + focus }, function (js, err) {
          if (js && js.title && Array.isArray(js.quiz)) {
            var lid = 'sbai_' + Date.now();
            st.sbAiLesson = { id: lid, label: js.label || focus, title: js.title, signal: js.signal || '', traps: js.traps || [], examples: js.examples || [], quiz: js.quiz.slice(0, 4), src: '🧩 AI Signal Lesson (' + focus + ')' };
            if (SS) SS.assign('lessons', st.sbAiLesson.src, focus, false);
            TELC.saveState(true); TELC.renderStudyStage();
            TELC.showToast('✨ AI Signal Lesson Ready', js.title, false);
          } else TELC.showToast('AI Signal Notice', err || 'Could not build signal lesson.', false);
        });
      },
      'tog-sbles': function (el) { var l = el.getAttribute('data-lid'); TELC.state.sbLessonDone[l] = !TELC.state.sbLessonDone[l]; TELC.saveState(); TELC.renderStudyStage(); },
      'sbq-pick': function (el) { TELC.state.sbQuizAnswers[el.getAttribute('data-qk')] = Number(el.getAttribute('data-oi')); TELC.saveState(); TELC.renderStudyStage(); },
      'grade-sbq': function (el) {
        var lid = el.getAttribute('data-lid');
        var pool = (TELC.state.sbAiLesson ? [TELC.state.sbAiLesson] : []).concat(CORE.lessons);
        var les = pool.filter(function (l) { return l && l.id === lid; })[0]; if (!les) return;
        var loc = (les.quiz || []).map(function (q, qi) {
          var pk = TELC.state.sbQuizAnswers[lid + '-' + qi], ok = pk === q.ans;
          return { ok: ok, category: 'Word Order', original: q.q.replace('___', pk != null ? q.opts[pk] : '(blank)'), correctedTagged: q.q.replace('___', '{y:' + q.opts[q.ans] + '}'), correctedPlain: q.q.replace('___', q.opts[q.ans]), quizPrompt: q.q, quizAnswer: q.opts[q.ans], explanation: q.why };
        });
        TELC.gradeDrill({ mod: 'lessons', source: 'Sprachbausteine: ' + (les.label || les.title), taskContext: les.title, userInput: loc.map(function (x) { return x.original; }).join('\n'), localItems: loc, taskId: 'sbq-' + lid }, function (html) { TELC.aiOutputs.grades['sbq_' + lid] = html; TELC.renderStudyStage(); });
      },
      'rst-cloze': function () { TELC.state.sbClozeAnswers = {}; delete TELC.aiOutputs.grades.cloze; TELC.saveState(); TELC.renderStudyStage(); },
      'cloze-rst-ai': function () {
        if (TELC.StudySource) TELC.StudySource.stashIfTeacher('cloze', TELC.state.clozeAiData);
        TELC.state.clozeAiData = null; TELC.state.sbClozeAnswers = {};
        if (TELC.StudySource) { var m = TELC.StudySource.get('cloze'); m.override = false; m.preview = false; m.isTeacherActive = false; }
        delete TELC.aiOutputs.grades.cloze; TELC.saveState(); TELC.renderStudyStage();
      },
      'grade-cloze': function () {
        var actC = resolveActiveCloze(TELC.state), gaps = (actC.segs || []).filter(function (s) { return typeof s === 'object'; });
        var loc = gaps.map(function (g) { var c = TELC.state.sbClozeAnswers[g.id], ok = c !== undefined && Number(c) === g.ans; return { ok:ok, category:g.cat, original:g.cue.replace('___', c!==undefined?g.opts[c]:'(blank)'), correctedTagged:g.cue.replace('___','{y:'+g.opts[g.ans]+'}'), correctedPlain:g.cue.replace('___',g.opts[g.ans]), quizPrompt:g.cue, quizAnswer:g.opts[g.ans], explanation:g.why }; });
        TELC.gradeDrill({ mod:'cloze', source:'Sprachbausteine Cloze', taskContext:actC.title, userInput:loc.map(function(x){return x.original;}).join('\n'), localItems:loc, taskId:'cloze-g' }, function (html) { TELC.aiOutputs.grades.cloze = html; TELC.renderStudyStage(); });
      },
      'ai-cloze': function () {
        var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(st.clozeAiData && Array.isArray(st.clozeAiData.segs));
        if (SS && SS.isLocked('cloze', hasAi)) { TELC.showToast('🔒 Assigned Cloze Protected', 'Tap "🔓 Manual Override" first to generate a new AI Cloze.', false); return; }
        if (SS) SS.stashIfTeacher('cloze', st.clozeAiData);
        var wk = (TELC.v19AnalyzeWeaknesses && TELC.v19AnalyzeWeaknesses()) || { ranked:[] };
        var focus = (wk.ranked || []).slice(0, 2).map(function (x) { return x.cat; }).join(' & ') || 'Connectors, Prepositions & Relative Pronouns';
        var sys = 'Create 1 realistic telc Deutsch B1/B2 Sprachbausteine Teil 1 email with exactly 6 numbered markers {{1}} .. {{6}} testing "' + focus + '". Return ONLY JSON: {"title":"telc Sprachbausteine: <topic>","emailWithMarkers":"Sehr geehrte ... {{1}} ... {{6}} ... Mit freundlichen Grüßen","gaps":[{"num":1,"opts":["optA","optB","optC"],"ans":0,"cat":"Word Order|Prepositions|Cases|Articles|Conjugation","cue":"short clause with ___","why":"1-line grammar signal"}]}.';
        TELC.callAI({ taskId:'cloze-ai', expectJson:true, maxTokens:1600, system:sys, prompt:'Author an interactive 6-gap German email (housing, school, travel, club, work, or appointment) targeting: ' + focus }, function (js, err) {
          if (err === 'NO_KEY') { TELC.openAiModal(); return; }
          var compiled = TELC.compileClozeJson(js);
          if (compiled) {
            compiled.src = '🧪 Custom AI Cloze (' + focus + ')';
            st.clozeAiData = compiled; st.sbClozeAnswers = {}; delete TELC.aiOutputs.grades.cloze;
            if (SS) SS.assign('cloze', compiled.src, compiled.title, false);
            TELC.saveState(true); TELC.renderStudyStage();
            TELC.showToast('✨ Interactive 6-Gap Cloze Ready', compiled.title, false);
          } else TELC.showToast('AI Cloze Notice', err || 'Could not compile interactive gaps — please retry.', false);
        });
      },
      'drills-rst-ai': function () {
        if (TELC.StudySource) TELC.StudySource.stashIfTeacher('drills', TELC.state.drillsAiCards);
        TELC.state.drillsAiCards = null;
        if (TELC.StudySource) { var m = TELC.StudySource.get('drills'); m.override = false; m.preview = false; m.isTeacherActive = false; }
        TELC.saveState(); TELC.renderStudyStage();
      },
      'drills-gen-ai': function () {
        var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(Array.isArray(st.drillsAiCards) && st.drillsAiCards.length);
        if (SS && SS.isLocked('drills', hasAi)) { TELC.showToast('🔒 Assigned Cards Protected', 'Tap "🔓 Manual Override" first.', false); return; }
        if (SS) SS.stashIfTeacher('drills', st.drillsAiCards);
        var activeV = (st.correctionsLog || []).filter(function (c) { return c && !c.mastered; }).slice(0, 6).map(function (c) { return '[' + c.category + '] ❌ ' + c.original + ' -> ✅ ' + c.correctedPlain; }).join('\n');
        var sys = 'Create 4 high-impact German active-production Repair Cards tailored to the student\'s Vault mistakes. Return ONLY JSON array: [{"id":"rc_ai_1","tag":"Category • Level","title":"Card Title","rule":"1-sentence clear rule","ex":"5-color example sentence using {m:..}{f:..}{n:..}{p:..}{y:..}","task":"Write 3 German sentences applying..."}].';
        TELC.callAI({ taskId:'card-ai', expectJson:true, maxTokens:1500, system:sys, prompt:'Vault Mistakes:\n' + (activeV || 'Focus on B1 Nebensatz Verb-End, Dativ Plural -n, Wechselpräpositionen & Polite Konjunktiv II.') }, function (raw, err) {
          if (err === 'NO_KEY') { TELC.openAiModal(); return; }
          var arr = Array.isArray(raw) ? raw : (raw && (raw.cards || raw.items));
          if (Array.isArray(arr) && arr.length) {
            arr.forEach(function (c, i) { c.id = 'rcai_' + i; delete st.drillTexts[c.id]; delete st.drillDone[c.id]; delete TELC.aiOutputs.grades['card_' + c.id]; });
            st.drillsAiCards = arr;
            if (SS) SS.assign('drills', '🛠️ Custom AI Vault Repair Cards', arr.length + ' cards', false);
            TELC.saveState(true); TELC.renderStudyStage();
          } else TELC.showToast('AI Notice', err || 'Could not generate AI Repair Cards.', false);
        });
      },
      'tog-card': function (el) { var id = el.getAttribute('data-cid'); TELC.state.drillDone[id] = !TELC.state.drillDone[id]; TELC.saveState(); TELC.renderStudyStage(); },
      'grade-card': function (el) {
        var id = el.getAttribute('data-cid'), pool = resolveActiveCards(TELC.state).concat(CORE.cards);
        var c = pool.filter(function (x) { return x && x.id === id; })[0], txt = (TELC.state.drillTexts[id]||'').trim();
        if (!c || !txt) { TELC.showToast('Write Sentences First', 'Type your German sentences before grading.', false); return; }
        TELC.gradeDrill({ mod:'drills', source:'7 Repair Cards: '+c.title, taskContext:c.rule + ' | ' + c.task, userInput:txt, hasFreeText:true, taskId:'card-'+id }, function (html) { TELC.aiOutputs.grades['card_'+id] = html; TELC.renderStudyStage(); });
      },
      'tog-lp': function (el) { var lk = el.getAttribute('data-lk'); TELC.state.writeLeitpunkte[lk] = !TELC.state.writeLeitpunkte[lk]; TELC.saveState(); TELC.renderStudyStage(); },
      'save-brief': function () {
        var wp = resolveActiveBrief(TELC.state), tv = (TELC.state.writeDrafts[wp.id] || '').trim();
        if (!tv) { TELC.showToast('Empty Draft', 'Write your German letter first before saving.', false); return; }
        var res = upsertSavedLetter(wp, tv, null);
        TELC.saveState(true); TELC.renderStudyStage();
        TELC.showToast(res.added ? '💾 Letter Saved' : '✓ Already Saved (Updated)', res.added ? 'Added to your Saved Letters vault.' : 'Exact letter already exists — updated timestamp without duplicating!', false);
      },
      'copy-brief': function () { var wp = resolveActiveBrief(TELC.state); TELC.copyTextSafe(TELC.state.writeDrafts[wp.id] || ''); TELC.showToast('Copied', 'Brief copied to clipboard.', false); },
      'grade-brief': function () {
        var wp = resolveActiveBrief(TELC.state), tv = (TELC.state.writeDrafts[wp.id] || '').trim();
        if (!tv) { TELC.showToast('Empty Draft', 'Write your German email first.', false); return; }
        TELC.gradeDrill({ mod:'write', source:'Briefe: ' + wp.title, taskContext:wp.lvl + ' — ' + wp.desc + ' | 4 Leitpunkte: ' + (wp.pts || []).join('; '), userInput:tv, hasFreeText:true, taskId:'brief' }, function (html, res, cap) {
          TELC.aiOutputs.grades['brief_' + wp.id] = html; TELC.aiOutputs.grades.brief = html;
          var gSnap = res ? {
            score: Math.round(Number(res.score) || 0), band: String(res.band || 'B1 Track'),
            aiMeta: String(res._aiMeta || (res.offline ? 'Offline Rule' : 'Gemini AI')),
            sum: String(res.summary || '').slice(0, 260), upg: String(res.modelUpgradeTagged || '').slice(0, 620),
            errs: (cap || res.corrections || []).slice(0, 12).map(function (c) { return [String(c.category||'Grammar'), String(c.original||''), String(c.correctedTagged||c.correctedPlain||''), String(c.explanation||'')]; })
          } : null;
          var sv = upsertSavedLetter(wp, tv, gSnap);
          if (sv.item) briefUi.openGrade[sv.item.id] = true;
          TELC.saveState(true); TELC.renderStudyStage();
        });
      },
      'write-gen-ai': function () {
        var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(st.writeAiPrompt && st.writeAiPrompt.title);
        if (SS && SS.isLocked('write', hasAi)) { TELC.showToast('🔒 Assigned Brief Protected', 'Tap "🔓 Manual Override" first to generate a replacement Brief.', false); return; }
        if (SS) SS.stashIfTeacher('write', st.writeAiPrompt);
        var wk = (TELC.v19AnalyzeWeaknesses && TELC.v19AnalyzeWeaknesses()) || { ranked:[] };
        var topCats = (wk.ranked || []).slice(0, 2).map(function (x) { return x.cat; }).join(' & ') || 'Connectors, Dative & Polite Sie-Register';
        TELC.callAI({
          taskId:'brief-ai', expectJson:true, maxTokens:1200,
          system:'Create 1 realistic official-style telc Deutsch B1/B2 email writing task (Schriftlicher Ausdruck, 25 min) tailored to test "' + topCats + '". Return ONLY JSON: {"lvl":"B1 Semi-Formal | B1/B2 Formal Request | B1/B2 Formal Complaint | A2·B1 Informal","title":"short German topic title","desc":"2-sentence German situation stimulus","pts":["Leitpunkt 1","Leitpunkt 2","Leitpunkt 3","Leitpunkt 4"]}.',
          prompt:'Learner context: 42yo dad of 3 sons in Germany (housing, school, clubs, travel, customer service, appointments, work). Target weakness repair: ' + topCats
        }, function (js, err) {
          if (err === 'NO_KEY') { TELC.openAiModal(); return; }
          if (js && js.title && Array.isArray(js.pts) && js.pts.length >= 3) {
            var pid = 'wai_' + Date.now();
            st.writeAiPrompt = { id:pid, lvl:js.lvl || 'B1/B2 Exam Brief', title:String(js.title), desc:String(js.desc || ''), pts:js.pts.slice(0, 4).map(String), src:'✍️ Custom AI Brief (' + topCats + ')' };
            if (SS) SS.assign('write', st.writeAiPrompt.src, st.writeAiPrompt.title, false);
            delete TELC.aiOutputs.grades.brief; TELC.saveState(true); TELC.renderStudyStage();
            TELC.showToast('✨ Custom Exam Brief Ready', st.writeAiPrompt.title, false);
          } else TELC.showToast('AI Notice', err || 'Could not generate AI Brief prompt.', false);
        });
      },
      'write-rst-ai': function () {
        if (TELC.StudySource) TELC.StudySource.stashIfTeacher('write', TELC.state.writeAiPrompt);
        TELC.state.writeAiPrompt = null;
        if (TELC.StudySource) { var m = TELC.StudySource.get('write'); m.override = false; m.preview = false; m.isTeacherActive = false; }
        delete TELC.aiOutputs.grades.brief; TELC.saveState(); TELC.renderStudyStage();
      },
      'write-load-saved': function (el) {
        var id = el.getAttribute('data-id'), hit = (TELC.state.savedLetters || []).filter(function (x) { return x && x.id === id; })[0];
        if (!hit) return;
        var pid = hit.promptId || (WRITE_PROMPTS.filter(function (w) { return w.title === hit.title; })[0] || WRITE_PROMPTS[0]).id;
        if (WRITE_PROMPTS.some(function (w) { return w.id === pid; })) {
          TELC.state.activeWritePrompt = pid;
          if (TELC.state.writeAiPrompt && TELC.StudySource) { var m = TELC.StudySource.get('write'); m.override = true; m.preview = true; }
        }
        TELC.state.writeDrafts[pid] = hit.text;
        TELC.saveState(); TELC.renderStudyStage();
        TELC.showToast('📂 Letter Loaded into Editor', hit.title + ' (' + hit.words + 'w)', false);
      },
      'write-tog-saved-g': function (el) { var id = el.getAttribute('data-id'); briefUi.openGrade[id] = !briefUi.openGrade[id]; TELC.renderStudyStage(); },
      'write-del-ask': function (el) { briefUi.delAsk = el.getAttribute('data-id') || ''; TELC.renderStudyStage(); },
      'write-del-no': function () { briefUi.delAsk = ''; TELC.renderStudyStage(); },
      'write-del-yes': function (el) {
        var id = el.getAttribute('data-id');
        (TELC.state.savedLetters || []).forEach(function (l) { if (l && l.id === id) { l.deleted = true; l.updatedAt = Date.now(); } });
        briefUi.delAsk = ''; TELC.saveState(true); TELC.renderStudyStage();
      },
      'oral-mode': function (el) { stopOralHubMedia(); TELC.OralStudio.stopMic(false); TELC.OralStudio.ui.mode = el.getAttribute('data-m') || 'live'; TELC.renderStudyStage(); },
      'oral-set-lvl': function (el) {
        if (TELC.StudySource && TELC.StudySource.isLocked('oral', Boolean(TELC.state.oralAiPrompt))) return;
        stopOralHubMedia(); TELC.OralStudio.stopMic(false);
        var nv = el.getAttribute('data-lvl') || 'B1'; TELC.state.oralExamLevel = nv; TELC.state.activeOralIdx = 0;
        if (nv === 'C1' && TELC.state.activeOralCat === 'teil3') TELC.state.activeOralCat = 'teil2';
        TELC.saveState(); TELC.renderStudyStage();
      },
      'oral-tog-beruf': function () { TELC.state.oralBerufMode = !TELC.state.oralBerufMode; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-set-partner': function (el) { TELC.state.oralPartner = el.getAttribute('data-p') === 'julia' ? 'julia' : 'lukas'; if (TELC.state.oralLiveSession) TELC.state.oralLiveSession.partner = TELC.state.oralPartner; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-tog-coach': function () { TELC.state.oralCoachMode = TELC.state.oralCoachMode === 'micro' ? 'flow' : 'micro'; if (TELC.state.oralLiveSession) TELC.state.oralLiveSession.coachMode = TELC.state.oralCoachMode; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-tog-fblang': function () { TELC.state.oralFeedbackLang = TELC.state.oralFeedbackLang === 'de' ? 'en' : 'de'; if (TELC.state.oralLiveSession) TELC.state.oralLiveSession.fbLang = TELC.state.oralFeedbackLang; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-tog-guided': function () {
        TELC.state.oralGuidedPrompts = !TELC.state.oralGuidedPrompts; TELC.saveState();
        TELC.showToast(TELC.state.oralGuidedPrompts ? '💡 Guided Prompts: ON' : '🎯 Solo Exam Mode (Prompts OFF)', TELC.state.oralGuidedPrompts ? 'Suggested German replies & rescue helper visible.' : 'Practicing without hints — toggle back ON anytime.', false);
        TELC.renderStudyStage();
      },
      'oral-tog-ear': function () { TELC.state.oralEarMode = !TELC.state.oralEarMode; TELC.OralStudio.ui.revTurns = {}; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-rev-turn': function (el) { var ti = el.getAttribute('data-ti'); TELC.OralStudio.ui.revTurns[ti] = !TELC.OralStudio.ui.revTurns[ti]; TELC.renderStudyStage(); },
      'oral-tog-handsfree': function () { TELC.state.oralHandsFree = !TELC.state.oralHandsFree; TELC.saveState(); TELC.renderStudyStage(); },
      'oral-tog-prep': function () { TELC.OralStudio.ui.prepOpen = !TELC.OralStudio.ui.prepOpen; TELC.renderStudyStage(); },
      'oral-tog-story': function () {
        if (TELC.StudySource && TELC.StudySource.isLocked('oral', Boolean(TELC.state.oralAiPrompt))) return;
        TELC.state.activeOralCat = TELC.state.activeOralCat === 'stories' ? 'teil1' : 'stories';
        TELC.state.activeOralIdx = 0; TELC.saveState(); TELC.renderStudyStage();
      },
      'oral-rm-open': function () { TELC.OralStudio.ui.printOpen = !TELC.OralStudio.ui.printOpen; TELC.renderStudyStage(); },
      'oral-rm-close': function () { TELC.OralStudio.ui.printOpen = false; TELC.renderStudyStage(); },
      'oral-rm-print-now': function () { TELC.OralStudio.printRedemittel(); },
      'oral-rm-copy': function () { TELC.copyTextSafe(TELC.OralStudio.buildRedemittelMarkdown()); TELC.showToast('📋 Redemittel Markdown Copied', 'Ready to paste or save.', false); },
      'oral-rm-ai-gen': function () { TELC.OralStudio.personaliseRedemittelAI(); },
      'oral-live-start': function () { TELC.OralStudio.startLiveSim(); },
      'oral-live-onboard': function () { TELC.OralStudio.startSpokenOnboarding(); },
      'oral-live-mic': function () { TELC.OralStudio.toggleMic(); },
      'oral-live-send': function () { TELC.OralStudio.sendUserTurn(); },
      'oral-phase3-run': function () { TELC.OralStudio.runPhase3Feedback(); },
      'oral-refresh-hints': function () { TELC.OralStudio.refreshGuidedHints(); },
      'oral-howto-tog': function () { TELC.OralStudio.ui.howToOpen = !TELC.OralStudio.ui.howToOpen; TELC.renderStudyStage(); },
      'oral-howto-ask': function () { var inp = document.getElementById('oral-howto-in'); TELC.OralStudio.askHowToSay(inp ? inp.value : ''); },
      'oral-tog-fastvoice': function () { if (TELC.StudioTTS && TELC.StudioTTS.toggleFastLocal) TELC.StudioTTS.toggleFastLocal(); },
      'oral-use-hint': function (el) {
        var de = el.getAttribute('data-de') || '', OS = TELC.OralStudio;
        OS.ui.draft = ((OS.ui.draft || '').trim() + ' ' + de).trim() + ' ';
        var inp = document.getElementById('oral-live-in');
        if (inp) { inp.value = OS.ui.draft; inp.focus(); } else TELC.renderStudyStage();
      },
      'oral-send-hint': function (el) {
        var de = el.getAttribute('data-de') || '';
        if (de) TELC.OralStudio.sendUserTurn(de);
      },
      'oral-cat': function (el) {
        if (TELC.StudySource && TELC.StudySource.isLocked('oral', Boolean(TELC.state.oralAiPrompt))) return;
        stopOralHubMedia(); TELC.OralStudio.stopMic(false);
        TELC.state.activeOralCat = el.getAttribute('data-cat'); TELC.state.activeOralIdx = 0;
        if (TELC.StudySource && TELC.state.oralAiPrompt) TELC.StudySource.get('oral').preview = true;
        TELC.saveState(); TELC.renderStudyStage();
      },
      'oral-next': function () {
        if (TELC.StudySource && TELC.StudySource.isLocked('oral', Boolean(TELC.state.oralAiPrompt))) return;
        stopOralHubMedia(); var rt = TELC.OralStudio.resolveTopic(TELC.state);
        TELC.state.activeOralIdx = ((TELC.state.activeOralIdx || 0) + 1) % Math.max(1, rt.list.length);
        TELC.saveState(); TELC.renderStudyStage();
      },
      'oral-rst-ai': function () {
        if (TELC.StudySource) TELC.StudySource.stashIfTeacher('oral', TELC.state.oralAiPrompt);
        TELC.state.oralAiPrompt = null;
        if (TELC.StudySource) { var m = TELC.StudySource.get('oral'); m.override = false; m.preview = false; m.isTeacherActive = false; }
        TELC.saveState(); TELC.renderStudyStage();
      },
      'oral-gen-ai': function () {
        var st = TELC.state, SS = TELC.StudySource, OS = TELC.OralStudio, hasAi = Boolean(st.oralAiPrompt && st.oralAiPrompt.title);
        if (SS && SS.isLocked('oral', hasAi)) { TELC.showToast('🔒 Assigned Oral Topic Protected', 'Tap "🔓 Manual Override" first.', false); return; }
        if (SS) SS.stashIfTeacher('oral', st.oralAiPrompt);
        var lvl = st.oralExamLevel || 'B1', spec = OS.getLevelSpec(lvl), cat = st.activeOralCat || 'teil2';
        var wk = (TELC.v19AnalyzeWeaknesses && TELC.v19AnalyzeWeaknesses()) || { ranked:[] };
        var focus = (wk.ranked || []).slice(0, 2).map(function (x) { return x.cat; }).join(' & ') || 'Spoken Connectors & Natural Redemittel';
        var sys = 'Create 1 official-style ' + spec.label + ' oral exam task for "' + cat + '" tailored to test "' + focus + '" (General telc format, NOT DTZ). Return ONLY JSON: {"title":"Teil X: <German topic>","cue":"German quote, presentation theme, or planning task","pts":["Cue 1","Cue 2","Cue 3","Cue 4"],"rm":["Natural spoken Redemittel 1","Redemittel 2","Redemittel 3"]}.';
        TELC.callAI({ taskId:'oral-ai', expectJson:true, maxTokens:1100, system:sys, prompt:'Candidate: 42yo dad of 3 sons in Bremen. Level: ' + spec.label + '. Part: ' + cat + '. Target repair: ' + focus }, function (js, err) {
          if (err === 'NO_KEY') { TELC.openAiModal(); return; }
          if (js && js.title && Array.isArray(js.rm)) {
            st.oralAiPrompt = { id:'oai_' + Date.now(), cat:cat, lvls:[lvl], title:String(js.title), cue:String(js.cue||''), pts:(js.pts||[]).map(String), rm:js.rm.slice(0, 4).map(String), src:'🎙️ AI Exam Topic (' + lvl + ' • ' + focus + ')' };
            if (SS) SS.assign('oral', st.oralAiPrompt.src, st.oralAiPrompt.title, false);
            TELC.saveState(true); TELC.renderStudyStage();
          } else TELC.showToast('AI Notice', err || 'Could not generate AI Oral card.', false);
        });
      },
      'ins-rm': function (el) {
        var rm = el.getAttribute('data-rm') || '', OS = TELC.OralStudio;
        if (OS.ui.mode !== 'langua') {
          OS.ui.draft = ((OS.ui.draft || '').trim() + ' ' + rm).trim() + ' ';
          var li = document.getElementById('oral-live-in'); if (li) { li.value = OS.ui.draft; li.focus(); return; }
        } else {
          var ok = OS.resolveTopic(TELC.state).ok;
          TELC.state.oralNotes[ok] = (TELC.state.oralNotes[ok] ? TELC.state.oralNotes[ok] + '\n' : '') + rm + ' ';
          TELC.saveState();
        }
        TELC.renderStudyStage();
      },
      'oral-langua-copy': function () { var OS = TELC.OralStudio, rt = OS.resolveTopic(TELC.state); TELC.copyTextSafe(OS.buildMasterLanguaPrompt({ level:rt.lvl, cat:rt.cat, topic:rt.cur })); oralHub.showPrompt = true; TELC.showToast('📋 Master Langua Prompt Copied!', 'Paste into Langua Custom Roleplay & speak in German.', false); TELC.renderStudyStage(); },
      'oral-langua-prev': function () { oralHub.showPrompt = !oralHub.showPrompt; TELC.renderStudyStage(); },
      'oral-memo-rec': function () { toggleOralHubMemo(TELC.OralStudio.resolveTopic(TELC.state).ok); },
      'oral-memo-play': function () { playOralHubMemo(TELC.OralStudio.resolveTopic(TELC.state).ok); },
      'oral-dictate': function () { toggleOralHubDictation(TELC.OralStudio.resolveTopic(TELC.state).ok); },
      'oral-clr-note': function () { var ok = TELC.OralStudio.resolveTopic(TELC.state).ok; delete TELC.state.oralNotes[ok]; delete TELC.aiOutputs.grades['oral_' + ok]; TELC.saveState(); TELC.renderStudyStage(); },
      'grade-oral': function () {
        var rt = TELC.OralStudio.resolveTopic(TELC.state), ok = rt.ok, cur = rt.cur, sp = (TELC.state.oralNotes[ok]||'').trim();
        if (!sp) { TELC.showToast('Paste Langua Transcript First', 'Paste your Langua transcript or spoken lines first.', false); return; }
        TELC.gradeDrill({ mod:'oral', source:'Oral (' + rt.lvl + ' ' + cur.title + ')', taskContext:cur.cue + ' | Cues: ' + (cur.pts||[]).join('; '), userInput:sp, hasFreeText:true, taskId:'oral' }, function (html) { TELC.aiOutputs.grades['oral_' + ok] = html; TELC.renderStudyStage(); });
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
        redrill.results = rm; TELC.saveState(); if (TELC.completeStudySessionAuto) TELC.completeStudySessionAuto('corrections', 85, { silentToast: true }); TELC.showToast('Re-Drill Checked', cnt + ' correction(s) mastered & session marked complete!', false); TELC.renderStudyStage();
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
            (TELC.SafeStorage ? TELC.SafeStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)) : localStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)));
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
        var mSlotQ = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'morning') : null;
        var actScripture = (mSlotQ && mSlotQ.scripture) || d.scripture;
        var actTheme = (mSlotQ && mSlotQ.planId !== 'plan_default_sprint') ? (mSlotQ.title + ' — ' + mSlotQ.theme) : d.devoTheme;
        var off = '📖 ' + actScripture + ' (' + tr + ' — ' + actTheme + ')\n• Theme: ' + ((mSlotQ && mSlotQ.theme) || d.esvSum) + '\n• Fatherhood Application: ' + d.esvMed;
        var sys = 'Warm orthodox Christian Bible study coach (' + tr + ' translation) for a 42yo husband and dad of 3 sons (Juandré 12y, Divan 8y, baby Daniel 5m) in Bremen. ' + (isDeep ? 'Provide rich historical/literary context, 2–3 synthesized ' + tr + ' cross-references, and thoughtful marriage & fatherhood application (<220 words)' : 'Explain context, ' + tr + ' cross-references, and practical application concisely (<130 words)') + ' without reproducing long copyrighted passages.';
        TELC.callAI({ taskId:'faith-qa', maxTokens:isDeep ? 1400 : 650, system:sys, prompt:'Translation: ' + tr + '. Passage: ' + actScripture + ' (' + actTheme + '). Question: ' + q }, function (txt, err) {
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
        var fSlot = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'family') : null;
        var fRef = (fSlot && fSlot.scripture) || d.scripture;
        var fThm = (fSlot && (fSlot.theme || fSlot.title)) || d.devoTheme;
        var tr = (TELC.BibleReader && TELC.BibleReader.getTr) ? TELC.BibleReader.getTr() : 'ESV';
        TELC.state.faithFamilyDevo = TELC.state.faithFamilyDevo || {};
        var rec = TELC.state.faithFamilyDevo[d.id] = TELC.state.faithFamilyDevo[d.id] || { notes:'', prayer:'', aiPrompt:'' };
        var fb = 'Ask Juandré (12y) & Divan (8y) on ' + fRef + ': "Where do we see God\'s faithfulness in this passage, and what is one way we can encourage Mom tomorrow?" Close by praying together over your wife, Juandré, Divan, and baby Daniel.';
        TELC.callAI({ taskId:'faith-fam-ai', maxTokens:340, system:'Warm Christian dad coach for a 20:00 family devotional with wife and 3 sons: Juandré (12y), Divan (8y), and baby Daniel (5m). Give 1 engaging question for Juandré & Divan + 1 short family prayer focus (<80 words) on today\'s ' + tr + ' passage.', prompt:'Passage: ' + fRef + ' (' + fThm + ').' }, function (txt) {
          rec.aiPrompt = (txt && txt.trim()) ? txt.trim() : fb; TELC.saveState(true); TELC.renderMain();
        });
      },
      'v221-wall-push': function (el) {
        var d = TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay(), srcK = el.getAttribute('data-src');
        var isMorn = (srcK === 'morn'), isFam = (srcK === 'fam');
        var txt = isMorn
          ? (((TELC.state.faithJournal||{})[d.id]||{}).prayer||'')
          : isFam
            ? (((TELC.state.faithFamilyDevo||{})[d.id]||{}).prayer||'')
            : (((TELC.state.faithEveningDevo||{})[d.id]||{}).gratitude||'');
        txt = String(txt).trim();
        if (!txt) { TELC.showToast('Write Note First', isMorn ? 'Write a Morning S.O.A.P. prayer first.' : isFam ? 'Write a family prayer request first.' : 'Write an evening gratitude note first.', false); return; }
        var mRef = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'morning').scripture : d.scripture;
        TELC.state.faithWallEntries = TELC.state.faithWallEntries || [];
        TELC.state.faithWallEntries.unshift({
          id:'fw_'+Date.now()+'_'+Math.floor(Math.random()*999), dateId:d.id,
          kind:(isMorn || isFam) ? 'prayer' : 'gratitude',
          tag:isMorn ? 'Marriage & Wife' : (isFam ? '3 Boys (12y, 8y, 5m)' : 'Praise & Mercy'),
          title:isMorn ? ('Morning S.O.A.P. Prayer (' + mRef + ')') : (isFam ? '20:00 Family Devotional Prayer' : 'Evening Devotional Gratitude'),
          body:txt, answered:false, answeredDate:'', answerNote:'', updatedAt:Date.now(), deleted:false
        });
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast((isMorn || isFam) ? '🙏 Sent to Prayer Wall' : '🌿 Sent to Gratitude Wall', 'Saved to your 365-day Faith Wall below.', false);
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
      /* __V236_MP3_TIME_AWARE_FAMILY_STUDIO__ */
      'fam-tog-auto-ai': function () {
        var next = !(TELC.aiCfg && TELC.aiCfg.famAutoAi);
        if (TELC.aiCfg) TELC.aiCfg.famAutoAi = next;
        try {
          var cur = JSON.parse(window.localStorage.getItem('telc_personal_ai_v1') || '{}');
          cur.famAutoAi = next; (TELC.SafeStorage ? TELC.SafeStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)) : localStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)));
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
        var tCtx = FH.getTimeAndDaylightContext(d);
        var hist = FH.collectRecentHistoryAndTropes(d, '');
        var sys = 'Warm, practical Christian marriage & fatherhood coach for a 42yo dad in Burglesum, Bremen with his wife and 3 sons: Juandré (12y), Divan (8y), and Daniel (5m baby). ' +
          'TIME & DAYLIGHT RULE: ' + tCtx.promptRule + ' ' +
          (hist.bannedTropes.length ? ('BANNED OVERUSED CLICHÉS (DO NOT MENTION): ' + hist.bannedTropes.join(', ') + '. ') : '') +
          'Return ONLY valid JSON: {"wife":{"tasks":["task1","task2","task3"],"idea":"1-line spotlight tip"},"son12":{"tasks":["...3"],"idea":"..."},"son8":{"tasks":["...3"],"idea":"..."},"baby5m":{"tasks":["...3"],"idea":"..."}}. Keep each task concise (<14 words), concrete, unplugged, and distinct.';
        var pr = 'Date: ' + d.shortDate + (d.isHoliday ? ' (' + d.holidayName + ')' : '') + ' | Time Window: ' + tCtx.badge + ' | Planned Family Time: ' + (cfg.familyMin || 150) + 'm | Baby-Night Sleep: ' + sleepSc + '/5.\nPersonal Notes: ' + JSON.stringify(pNotes) + (hist.texts.length ? '\nDo NOT repeat recent tasks: ' + hist.texts.slice(-16).join(' ; ') : '') + (TELC.FamLocGames ? '\n' + TELC.FamLocGames.promptContext() : '');
        TELC.callAI({ taskId:'fam-daily-plan', expectJson:true, temp:0.7, maxTokens:2200, system:sys, prompt:pr }, function (js, err) {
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
          if (!isSilentAuto) TELC.showToast('✨ 4 Family Cards Personalised', 'Time-of-day & weather calibrated; checked items preserved.', false);
        });
      },
      'fam-mem-ai': function (el) {
        var mk = (el && el.getAttribute('data-m')) || 'wife', tid = 'fam-mem-' + mk;
        if (TELC.isBusy(tid)) return;
        var FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var mObj = FH.FAM_META.filter(function (x) { return x.key === mk; })[0] || FH.FAM_META[0];
        var tCtx = FH.getTimeAndDaylightContext(d);
        var hist = FH.collectRecentHistoryAndTropes(d, mk);
        var typeList = FH.MEMBER_ACT_TYPES[mk] || FH.MEMBER_ACT_TYPES.wife;
        var pickedKey = FH.ui.memTypes[mk] || 'mixed';
        var typeObj = typeList.filter(function (o) { return o[0] === pickedKey; })[0] || typeList[0];
        /* When 'mixed' is selected, pick a concrete non-mixed category randomly so AI explores diverse angles! */
        var effTypeObj = pickedKey === 'mixed'
          ? typeList[1 + Math.floor(Math.random() * Math.max(1, typeList.length - 1))]
          : typeObj;
        var note = (st.familyPersonNotes[d.id] && st.familyPersonNotes[d.id][mk]) || '';

        var stageCandidate = function (txt, isAi) {
          FH.ui.stagedMember[mk] = {
            text: txt,
            src: isAi ? 'ai' : 'curated',
            typeKey: effTypeObj[0],
            typeLbl: effTypeObj[1].replace(/^[^\s]+\s+/, ''),
            windowLbl: tCtx.badge
          };
          TELC.renderMain();
        };

        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          stageCandidate(FH.pickTimeSafeFallback(mk, tCtx, hist), false);
          return;
        }

        var sys = 'Practical Christian husband & fatherhood coach in Burglesum, Bremen. Suggest ONE specific, fresh, actionable micro-activity (<17 words, plain single sentence, no quotes or bullets) for: ' + mObj.role + '.\n' +
          'ACTIVITY FOCUS: ' + effTypeObj[1] + ' (' + effTypeObj[2] + ').\n' +
          'STRICT TIME & DAYLIGHT CONSTRAINT: ' + tCtx.promptRule + '\n' +
          'ANTI-CLICHÉ BAN: Never repeat or paraphrase any of these overused tropes: ' +
          (hist.bannedTropes.length ? hist.bannedTropes.join(', ') + ', ' : '') +
          'tea in bed, hide chocolate, blanket fort, shadow theater, long bath' + (tCtx.isAfterDark ? ', Knoops Park, outdoor parks' : '') + '.';

        var pr = 'Date: ' + d.shortDate + ' | Local Clock: ' + tCtx.badge +
          (tCtx.wxBadge ? (' | Weather: ' + tCtx.wxBadge) : '') +
          (note ? (' | Dad Note: ' + note) : '') +
          '\nAlready done / rejected (DO NOT REPEAT OR REWORD): ' + hist.texts.slice(-18).join(' | ');

        TELC.callAI({
          taskId: 'fam-cand-ai',
          temp: 0.85,
          maxTokens: 160,
          system: sys,
          prompt: pr
        }, function (txt, err) {
          var clean = String(txt || '').replace(/^[\s\-*•"']+|["'\s]+$/g, '').split('\n')[0].trim();
          if (!clean || err || FH.isCandidateBlocked(clean, hist, tCtx)) {
            stageCandidate(FH.pickTimeSafeFallback(mk, tCtx, hist), false);
          } else {
            stageCandidate(clean, true);
          }
        });
      },
      'fam-mem-accept': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub, st = TELC.state;
        var cand = FH.ui.stagedMember[mk];
        if (!cand || !cand.text) return;
        var d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        st.familyExtraTasks = st.familyExtraTasks || {};
        st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        st.familyExtraTasks[d.id][mk] = st.familyExtraTasks[d.id][mk] || [];
        st.familyExtraTasks[d.id][mk].push({
          id: 'ft_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          text: cand.text,
          src: 'ai',
          updatedAt: Date.now()
        });
        delete FH.ui.stagedMember[mk];
        TELC.saveState(true);
        TELC.renderMain();
        TELC.showToast('✅ Activity Added', 'Added to ' + mk.toUpperCase() + ' checklist for ' + d.shortDate + '.', false);
      },
      'fam-mem-reject': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub;
        var cand = FH.ui.stagedMember[mk];
        if (cand && cand.text) FH.recordRejectedIdea(mk, cand.text);
        delete FH.ui.stagedMember[mk];
        if (TELC.actions['fam-mem-ai']) TELC.actions['fam-mem-ai'](el);
      },
      'fam-mem-dismiss': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub;
        var cand = FH.ui.stagedMember[mk];
        if (cand && cand.text) FH.recordRejectedIdea(mk, cand.text);
        delete FH.ui.stagedMember[mk];
        TELC.renderMain();
      },
      'fam-dedupe-card': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub, st = TELC.state;
        var d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var list = (st.familyExtraTasks && st.familyExtraTasks[d.id] && st.familyExtraTasks[d.id][mk]) || [];
        if (list.length < 2) return;
        var fChk = (st.familyChecks && st.familyChecks[d.id]) || {};
        var ordered = list.filter(function (x) { return x && !x.deleted; }).slice().sort(function (a, b) {
          return (fChk[b.id] ? 1 : 0) - (fChk[a.id] ? 1 : 0);
        });
        var kept = [], removed = 0;
        ordered.forEach(function (it) {
          var dup = kept.some(function (k) { return FH.jaccardOverlap(it.text, k.text) >= 0.52; });
          if (dup) removed++;
          else kept.push(it);
        });
        st.familyExtraTasks[d.id][mk] = kept;
        TELC.saveState(true);
        TELC.renderMain();
        TELC.showToast('🧹 Cleaned ' + removed + ' Duplicate(s)', 'Kept unique & checked items intact.', false);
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
        var targets = item.type === 'mom_relief'
          ? [['wife','☕ Enjoy ' + (item.dur||35) + 'm uninterrupted quiet rest (Dad has Juandré, Divan & Daniel)'],['son12',shortTxt],['son8',shortTxt],['baby5m',shortTxt]]
          : [['wife',shortTxt],['son12',shortTxt],['son8',shortTxt],['baby5m',shortTxt]];
        targets.forEach(function (pair, idx) {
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
        var txt = '🎲 Board Game Session: ' + g.name + ' (' + dur + 'm • ' + (g.vibe||'Family') + ') — Juandré & Divan set up the board while baby Daniel joins nearby on the playmat!';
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
        var FH = TELC._famHub, FL = TELC.FamLocGames, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var tp = FH.COMBO_TYPES.filter(function (x) { return x[0] === FH.ui.cType; })[0] || FH.COMBO_TYPES[0], dur = FH.ui.cDur || 35;
        var tCtx = FH.getTimeAndDaylightContext(d);
        var hist = FH.collectRecentHistoryAndTropes(d, '');
        var loc = FL ? FL.getLoc() : {}, area = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen', wx = FL ? FL.getWeather(true) : null, ctx = FL ? FL.promptContext() : '';
        var games = FL ? FL.getGames(true) : [], chosenGame = null, bonusGame = null;

        if (tp[0] === 'board_game') {
          if (!games.length) { TELC.showToast('Add Your Board Games First', 'Opening Settings → 🏡 Location & Games so you can add your shelf!', false); if (TELC.actions['fl-open-settings']) TELC.actions['fl-open-settings'](); return; }
          chosenGame = FH.ui.bgPick !== 'random' ? games.filter(function (g) { return g.id === FH.ui.bgPick; })[0] : null;
          if (!chosenGame) chosenGame = FL.pickRandomGame(dur);
        } else if (tp[0] === 'surprise' && games.length && FL) {
          bonusGame = FL.pickRandomGame(dur);
        }

        var darkOrWet = Boolean(tCtx.isAfterDark || tCtx.wet || tCtx.bucket === 'evening' || tCtx.bucket === 'night');
        var wxHint = wx ? (' [' + wx.badge + ']') : '';
        var offMap = {
          mom_relief: '☕ Mom-Relief Mission (' + dur + 'm • ' + tCtx.badge + '): ' + (darkOrWet
            ? 'Run a downstairs Lego bridge & card tournament with Juandré (12) and Divan (8) while baby Daniel (5m) plays on the rug right beside you — Mom gets ' + dur + 'm of closed-door quiet rest!'
            : 'Pop Daniel (5m) in the front carrier and lead Juandré & Divan on a brisk neighborhood compass/landmark walk around ' + area + ' so Mom gets ' + dur + 'm of quiet house peace!'),
          local_area: '🗺️ Local Bremen Outing (' + dur + 'm • ' + area + wxHint + '): ' + (darkOrWet
            ? 'Head to a warm indoor Bremen-Nord / Bremen venue (Stadtbibliothek Vegesack/Am Wall, Freizeitbad Vegesack warm baby pool, or Universum) — stroller/baby-change ready!'
            : 'Daylight family loop around ' + area + ' — Juandré & Divan lead route navigation while Daniel rides comfortably in the stroller/carrier.'),
          board_game: '🎲 Family Board Game (' + dur + 'm): Play "' + (chosenGame ? chosenGame.name : 'Family Shelf Pick') + '"! Juandré & Divan set up a team or handicap twist while Daniel relaxes right beside the table on his playmat.',
          surprise: '✨ Time-Smart Option A (' + dur + 'm • ' + tCtx.badge + '): ' + (darkOrWet ? 'Kitchen waffle/toastie team challenge + table trivia round with Juandré & Divan (Daniel in high-chair/playmat).' : 'Daylight backyard/street scooter & stopwatch relay with Juandré & Divan while Daniel watches from the carrier.') +
            (bonusGame ? ('\n🎲 Option B (Shelf Pick): Pull "' + bonusGame.name + '" (' + (bonusGame.durTag||35) + 'm) off your shelf!') : ''),
          indoor: '🏠 Indoor Team Mission (' + dur + 'm): Paper-tower load test or charades/trivia tournament (Juandré & Divan vs. Parents) while Daniel enjoys tummy-time beside you.',
          outdoor: darkOrWet
            ? '🌆 After-Dark / Rain Pivot (' + dur + 'm): Since it is dark/wet outside (' + tCtx.hmStr + '), run a 10-minute flashlight balcony/porch weather observation + warm indoor hallway target relay!'
            : '🌲 Daylight Fresh-Air Loop (' + dur + 'm • ' + area + '): Stroller/carrier walk before ' + tCtx.sunsetHm + ' sunset — Juandré tracks pace, Divan spots 5 nature/architecture details.',
          build: '🛠️ Engineering & Build Challenge (' + dur + 'm): Span a 40cm gap between two chairs using Lego, Kapla, or folded paper to hold a toy car — Juandré & Divan engineer, Daniel watches nearby.',
          faith_story: '📖 Story & Gratitude Circle (' + dur + 'm): Share High/Low/God\'s Mercy from today, co-tell a 3-brother courage story, and pray a brief blessing over Mom, Juandré, Divan & Daniel.'
        };

        var stageCombo = function (txt, meta) {
          FH.ui.stagedCombo = {
            type: tp[0],
            dur: dur,
            text: txt,
            gameName: chosenGame ? chosenGame.name : '',
            meta: meta || '',
            windowLbl: tCtx.badge
          };
          TELC.renderMain();
        };

        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          stageCombo(offMap[tp[0]] || offMap.mom_relief, 'Curated Time-Smart');
          return;
        }

        var extraSpec = tp[0] === 'board_game' && chosenGame
          ? ('Chosen Board Game from our shelf: "' + chosenGame.name + '" (' + (chosenGame.vibe||'Family') + '). Design a fun ' + dur + 'm family setup/team twist for Juandré (12) & Divan (8), how Wife joins or rests, and how baby Daniel (5m) is included nearby.')
          : tp[0] === 'surprise' && bonusGame
            ? ('Give TWO crisp options (<95 words total): Option A = a time-of-day & weather-smart activity; Option B = playing our randomised shelf board game "' + bonusGame.name + '" with a fun brother twist!')
            : tp[0] === 'local_area'
              ? ('Suggest a real, open, time-appropriate family venue or outing in/around ' + area + ' matched strictly to current clock time (' + tCtx.badge + '), live weather, and stroller/carrier practicality for baby Daniel (5m) + Juandré (12) & Divan (8). If after sunset/evening, ONLY suggest open indoor evening-appropriate spots or planning tomorrow\'s outing!')
              : ('Match current time (' + tCtx.badge + ') & weather in ' + area + ' and explain how Juandré (12), Divan (8), and baby Daniel (5m) participate.');

        var sys = 'Practical Christian dad coach in Burglesum, Bremen with wife and 3 sons: Juandré (12y), Divan (8y), and Daniel (5m baby). Suggest a ' + dur + '-minute activity (<90 words) for mode "' + tp[1] + '". ' +
          'STRICT TIME & DAYLIGHT RULE: ' + tCtx.promptRule + ' ' +
          (hist.bannedTropes.length ? ('DO NOT use overused clichés: ' + hist.bannedTropes.join(', ') + ', blanket fort, shadow theater. ') : 'Avoid clichés like blanket fort or shadow theater. ') +
          extraSpec;

        TELC.callAI({
          taskId: 'fam-ai',
          useSearch: (tp[0] === 'local_area'),
          temp: 0.78,
          maxTokens: (dur >= 60 || bonusGame || tp[0] === 'local_area') ? 520 : 340,
          system: sys,
          prompt: 'Date: ' + d.shortDate + (d.isHoliday ? ' (' + d.holidayName + ')' : '') + ' | Clock: ' + tCtx.badge + ' | ' + ctx + (hist.texts.length ? ' | Do NOT repeat: ' + hist.texts.slice(-10).join(' | ') : '')
        }, function (txt, err) {
          var clean = (txt && !err) ? txt.trim() : '';
          var meta = (clean && TELC.aiCfg && TELC.aiCfg.lastModel) ? ((tp[0] === 'local_area' ? '🔍 ' : '') + TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
          if (!clean || FH.isCandidateBlocked(clean, hist, tCtx)) {
            stageCombo(offMap[tp[0]] || offMap.mom_relief, 'Time-Safe Fallback');
          } else {
            stageCombo(clean, meta);
          }
        });
      },
      'fam-combo-accept': function (el) {
        var FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var cand = FH.ui.stagedCombo;
        if (!cand || !cand.text) return;
        var alsoPush = (el && el.getAttribute('data-push') === '1');
        var now = Date.now();
        st.familyComboHistory = st.familyComboHistory || {};
        var arr = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice();
        arr.unshift({
          id: 'fc_' + now,
          type: cand.type,
          dur: cand.dur,
          text: cand.text,
          gameName: cand.gameName || '',
          src: 'ai',
          meta: cand.meta || '',
          updatedAt: now,
          deleted: false
        });
        if (arr.length > 10) arr.length = 10;
        var dKeys = Object.keys(st.familyComboHistory).sort();
        while (dKeys.length > 35) delete st.familyComboHistory[dKeys.shift()];
        st.familyIdea[d.id] = cand.text;
        FH.ui.cIdx[d.id] = 0;
        FH.ui.stagedCombo = null;
        TELC.saveState(true);
        if (alsoPush && TELC.actions['fam-combo-push']) {
          TELC.actions['fam-combo-push']({ getAttribute: function () { return '0'; } });
        } else {
          TELC.renderMain();
          TELC.showToast('✅ Combined Activity Accepted', 'Saved to today\'s Family Studio card.', false);
        }
      },
      'fam-combo-reject': function () {
        var FH = TELC._famHub;
        if (FH.ui.stagedCombo && FH.ui.stagedCombo.text) {
          FH.recordRejectedIdea('combo', FH.ui.stagedCombo.text);
        }
        FH.ui.stagedCombo = null;
        if (TELC.actions['fam-idea']) TELC.actions['fam-idea']();
      },
      'fam-combo-dismiss': function () {
        var FH = TELC._famHub;
        if (FH.ui.stagedCombo && FH.ui.stagedCombo.text) {
          FH.recordRejectedIdea('combo', FH.ui.stagedCombo.text);
        }
        FH.ui.stagedCombo = null;
        TELC.renderMain();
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
      else if (t.hasAttribute('data-v235-preset-sel')) {
        if (t.value && t.value !== '__custom__' && TELC.actions['apply-preset']) {
          var val = t.value;
          TELC.actions['apply-preset']({ getAttribute: function (a) { return a === 'data-preset' ? val : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-study-sel')) {
        TELC.state.studySubTab = t.value || 'teachermode';
        TELC.saveState();
        TELC.renderStudyStage();
      }
      else if (t.hasAttribute('data-v235-sb-cat')) {
        if (TELC.actions['sb-cat']) {
          var cid = t.value;
          TELC.actions['sb-cat']({ getAttribute: function (a) { return a === 'data-cid' ? cid : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-sb-les')) {
        if (TELC.actions['sb-les']) {
          var lid = t.value;
          TELC.actions['sb-les']({ getAttribute: function (a) { return a === 'data-lid' ? lid : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-faith-jump')) {
        if (t.value && TELC.scrollToFaithSection) TELC.scrollToFaithSection(t.value);
      }
      else if (t.hasAttribute('data-v235-faith-chip')) {
        var fq = t.value;
        t.value = '';
        if (fq && TELC.actions['faith-ask']) {
          TELC.actions['faith-ask']({ getAttribute: function (a) { return a === 'data-q' ? fq : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-oral-lvl')) {
        var olvl = t.value || 'B1';
        if (TELC.actions['oral-set-lvl']) {
          TELC.actions['oral-set-lvl']({ getAttribute: function (a) { return a === 'data-lvl' ? olvl : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-oral-mode')) {
        var om = t.value || 'live';
        if (TELC.actions['oral-mode']) {
          TELC.actions['oral-mode']({ getAttribute: function (a) { return a === 'data-m' ? om : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-oral-cat')) {
        var ocat = t.value || 'teil1';
        if (TELC.actions['oral-cat']) {
          TELC.actions['oral-cat']({ getAttribute: function (a) { return a === 'data-cat' ? ocat : ''; } });
        }
      }
      else if (t.hasAttribute('data-v235-ex-mode')) {
        var emName = t.value;
        var emHit = EX_MODES.filter(function (m) { return m[0] === emName; })[0];
        if (emHit && TELC.actions['ex-mode']) {
          TELC.actions['ex-mode']({ getAttribute: function (a) { return a === 'data-mode' ? emHit[0] : (a === 'data-min' ? String(emHit[1]) : ''); } });
        }
      }
      else if (t.hasAttribute('data-fam-mem-type')) {
        var mkSel = t.getAttribute('data-fam-mem-type');
        if (mkSel && TELC._famHub) TELC._famHub.ui.memTypes[mkSel] = t.value || 'mixed';
      }
      else if (t.hasAttribute('data-v235-fam-type')) {
        TELC._famHub.ui.cType = t.value || 'mom_relief';
        TELC.renderMain();
      }
      else if (t.hasAttribute('data-v235-fam-dur')) {
        TELC._famHub.ui.cDur = Number(t.value) || 35;
        TELC.renderMain();
      }
      else if (t.id === 'day-select') { TELC.state.selectedDayId = t.value; TELC.saveState(); TELC.renderMain(); }
      else if (t.id === 'oral-topic-sel') { TELC.state.activeOralIdx = Number(t.value) || 0; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.id === 'sel-wp') { if (TELC.StudySource && TELC.StudySource.isLocked('write', Boolean(TELC.state.writeAiPrompt))) return; TELC.state.activeWritePrompt = t.value; if (TELC.StudySource && TELC.state.writeAiPrompt) TELC.StudySource.get('write').preview = true; delete TELC.aiOutputs.grades.brief; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-cloze')) { var g = t.getAttribute('data-cloze'); if (t.value==='') delete TELC.state.sbClozeAnswers[g]; else TELC.state.sbClozeAnswers[g] = Number(t.value); TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-cfilt')) { TELC.state[t.getAttribute('data-cfilt')] = t.value; TELC.saveState(); TELC.renderStudyStage(); }
      else if (t.hasAttribute('data-sched-gap')) {
        if (!TELC.state.dayTransitionMin) TELC.state.dayTransitionMin = {};
        TELC.state.dayTransitionMin[d.id] = Math.max(0, Number(t.value) || 0);
        TELC.saveState(); TELC.renderMain();
      }
      else if (t.hasAttribute('data-sched-start') || t.hasAttribute('data-sched-end')) {
        /* v24.4.4: Wait for explicit '✓ Apply' button (or Enter) — never auto-commit while editing! */
        if (t.value) t.setAttribute('data-dirty', '1');
      }
      else if (t.hasAttribute('data-cfg-workmode')) {
        var nextWm = t.value || 'none';
        var pSrc = (TELC.PRESETS_V221 && TELC.PRESETS_V221[nextWm === 'none' ? 'standard' : nextWm]) || PRESETS.standard;
        var prevCfg = dayCfg(d);
        TELC.state.dayConfigs[d.id] = Object.assign({}, JSON.parse(JSON.stringify(pSrc)), {
          id: nextWm === 'none' ? 'standard' : nextWm,
          workMode: nextWm,
          bibleMin: nextWm === 'work_commute' ? 30 : (prevCfg.bibleMin != null ? prevCfg.bibleMin : pSrc.bibleMin),
          anchorMeals: prevCfg.anchorMeals !== false
        });
        var ovmWm = getDayOvMap(d.id, false), dnWm = TELC.state.dayBlocksDone[d.id] || {};
        Object.keys(ovmWm).forEach(function (bid) {
          if (!dnWm[bid]) delete ovmWm[bid];
        });
        TELC.saveState(true); TELC.renderMain();
      }
      else if (t.hasAttribute('data-cfg')) {
        var c = dayCfg(d), k = t.getAttribute('data-cfg');
        c[k] = (t.type==='range'||t.type==='number') ? Number(t.value) : t.value;
        c.id = 'custom';
        var ovMap = getDayOvMap(d.id, false);
        if (k === 'breakfastTime' && ovMap.breakfast) { delete ovMap.breakfast.startMin; delete ovMap.breakfast.customAnchorMin; delete ovMap.breakfast.manualAnchorMin; }
        if (k === 'breakfastMin' && ovMap.breakfast) delete ovMap.breakfast.dur;
        if ((k === 'lunchTime' || k === 'lunchMin') && ovMap.lunch) { delete ovMap.lunch.startMin; delete ovMap.lunch.customAnchorMin; delete ovMap.lunch.manualAnchorMin; delete ovMap.lunch.dur; }
        if (k === 'dinnerTime' && ovMap.dinner) { delete ovMap.dinner.startMin; delete ovMap.dinner.customAnchorMin; }
        if (k === 'exerciseTime' && ovMap.exercise) { delete ovMap.exercise.startMin; delete ovMap.exercise.manualAnchorMin; }
        if (k === 'studyMin') ['study_out1','study_rep','study_teach','study_out2','study_drill','study_inp','study_vocab'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'trainFaithMin' && ovMap.faith) delete ovMap.faith.dur;
        if (k === 'bibleMin' && ovMap.faith) delete ovMap.faith.dur;
        if (k === 'trainOutGermanMin') ['train_de_out','trip_de_out','train_work_out','trip_travel_out'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'trainRetGermanMin') ['train_de_ret','trip_de_ret','train_work_ret','trip_travel_ret'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'familyMin') ['fam_aft','fam_eve'].forEach(function (id) { if (ovMap[id]) delete ovMap[id].dur; });
        if (k === 'exerciseMin' && ovMap.exercise) delete ovMap.exercise.dur;
        if (k === 'napMin' && ovMap.nap) delete ovMap.nap.dur;
        TELC.saveState(true); TELC.renderMain();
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
        st.writeDrafts[resolveActiveBrief(st).id] = t.value; TELC.saveState();
        if (TELC.LexiconBus && TELC.LexiconBus.refreshOrbitDomForInput) TELC.LexiconBus.refreshOrbitDomForInput(t);
        var wc = t.value.trim() ? t.value.trim().split(/\s+/).length : 0, b = document.getElementById('write-wc');
        if (b) { b.textContent = wc + ' words (Target 80–120)'; b.className = 'tg !text-xs ' + (wc >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'); }
      } else if (t.id === 'oral-ed') { st.oralNotes[TELC.OralStudio.resolveTopic(st).ok] = t.value; TELC.saveState(); }
      else if (t.id === 'oral-live-in') { TELC.OralStudio.ui.draft = t.value; TELC.OralStudio.ui.interim = ''; }
      else if (t.id === 'oral-howto-in') { TELC.OralStudio.ui.howToQ = t.value; }
      else if (t.id === 'oral-prep-ed') { st.oralPrepNotes = st.oralPrepNotes || {}; st.oralPrepNotes[TELC.OralStudio.resolveTopic(st).ok] = t.value; TELC.saveState(); }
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
      /* v24.4.4: Intentional no-op for data-sched-start/end so blur never triggers Rollover cascades. */
    });
    document.addEventListener('keydown', function (ev) {
      var t = ev.target;
      if (ev.key === 'Enter' && !ev.shiftKey && t && t.id === 'oral-live-in') { ev.preventDefault(); TELC.OralStudio.sendUserTurn(t.value); return; }
      if (ev.key === 'Enter' && t && t.id === 'oral-howto-in') { ev.preventDefault(); TELC.OralStudio.askHowToSay(t.value); return; }
      if (ev.key === 'Enter' && t && t.id === 'v234-scen-name') { ev.preventDefault(); if (TELC.actions['v234-save-custom-preset']) TELC.actions['v234-save-custom-preset'](); return; }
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
      var nowHm = m2hm(getNowMin());
      var lc = document.getElementById('sched-live-clock');
      if (lc) lc.textContent = isPhoneView() ? ('⏱️ ' + nowHm) : nowHm;
      var lcm = document.getElementById('sched-live-clock-mini');
      if (lcm) lcm.textContent = '⏱️ ' + nowHm;
      var el = document.getElementById('hdr-countdown');
      if (el) {
        var exIso = (TELC.state && TELC.state.examDate) || '2027-01-16', exHm = (TELC.state && TELC.state.examTime) || '08:30';
        var ep = exIso.split('-'), tp = exHm.split(':');
        var exDt = new Date(Number(ep[0])||2027, (Number(ep[1])||1)-1, Number(ep[2])||16, Number(tp[0])||8, Number(tp[1])||30, 0);
        var lblEl = document.getElementById('hdr-exam-lbl');
        if (lblEl) lblEl.textContent = 'Exam ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][exDt.getMonth()] + ' ' + exDt.getDate() + ' • ' + exHm;
        var df = exDt.getTime() - Date.now();
        el.textContent = df <= 0 ? 'EXAM TIME!' : Math.floor(df/86400000)+'d '+Math.floor((df%86400000)/3600000)+'h '+Math.floor((df%3600000)/60000)+'m';
        var _exBox = el.parentElement;
        if (_exBox && _exBox.setAttribute) {
          var _dRem = df / 86400000;
          var _stage = _dRem <= 1 ? '1d' : _dRem <= 3 ? '3d' : _dRem <= 7 ? '7d' : _dRem <= 14 ? '14d' : 'normal';
          if (_exBox.getAttribute('data-exam-stage') !== _stage) _exBox.setAttribute('data-exam-stage', _stage);
        }
      }
      var tm = TELC.activeTimer;
      if (tm.mode && tm.running) {
        tm.remainingSec--;
        if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
        var ro = document.getElementById('live-timer-readout'), bar = document.getElementById('live-timer-bar');
        if (ro) ro.textContent = fmtSec(tm.remainingSec);
        if (bar && tm.totalSec > 0) bar.style.width = Math.min(100, Math.round(((tm.totalSec - tm.remainingSec)/tm.totalSec)*100)) + '%';
        if (tm.remainingSec <= 0) {
          var snap = { label: tm.label, blockId: tm.blockId || '', studyMod: tm.studyMod || '', pillarTab: tm.pillarTab || '', dayId: tm.dayId || '', totalSec: tm.totalSec || 1500 };
          tm.running = false; tm.mode = null; tm.blockId = ''; tm.studyMod = '';
          if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
          if (TELC.openTimeUpPromptModal) TELC.openTimeUpPromptModal(snap);
          else TELC.showToast('Timer Complete!', snap.label + ' finished.', true);
          TELC.renderMain();
        }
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
    /* Smooth Auto-Scroll to Current Clock Time Slot (`NOW` or Next Active Card) */
    var _initialNowScrolled = false;
    TELC.scrollToNowSlot = function () {
      if (!TELC.state || TELC.state.activeTab !== 'command' || TELC.state.selectedDayId !== getTodayId()) return false;
      var target = document.querySelector('.sched-card[data-now="1"][data-done="0"]');
      if (!target) {
        var nowM = getNowMin();
        var cards = Array.prototype.slice.call(document.querySelectorAll('.sched-card[data-done="0"]'));
        for (var i = 0; i < cards.length; i++) {
          if ((Number(cards[i].getAttribute('data-endmin')) || 0) >= nowM) {
            target = cards[i]; break;
          }
        }
      }
      if (!target) return false;
      var hdr = document.querySelector('header.sticky');
      var flowSticky = document.getElementById('v2353-flow-card') || document.getElementById('v234-sticky-flow');
      var flowAllowance = flowSticky ? Math.min(118, Math.max(54, flowSticky.offsetHeight)) : 0;
      var off = (hdr ? hdr.offsetHeight : 88) + flowAllowance + 14;
      var destY = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - off);
      window.scrollTo({ top: destY, behavior: 'smooth' });
      target.classList.add('ring-2', 'ring-indigo-500');
      setTimeout(function () { target.classList.remove('ring-2', 'ring-indigo-500'); }, 2000);
      return true;
    };

    TELC.scheduleScrollToNowSlot = function (force) {
      if (!force && _initialNowScrolled) return;
      _initialNowScrolled = true;
      requestAnimationFrame(function () {
        setTimeout(function () { TELC.scrollToNowSlot(); }, 75);
      });
    };

    TELC.boot = function () { tickClock(); setInterval(smartTick, 1000); };
    TELC.boot();
  })();

/* __V238_MP2_UNIFIED_FLOW_TEACHER_AND_SCROLL__ */
(function initV238UnifiedFlowTeacherAndScroll() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC.views || typeof TELC.views.command !== 'function') return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    phoneSchedActionsIcons: false
  });

  /* Pure ephemeral UI & Scroll-Physics state — ZERO passive Cloud Sync dirtying! */
  var flowUi = TELC.flowUi = {
    mini: false,
    gapOpen: false,
    phoneTeacherOpen: false,
    desktopTeacherManual: null,     /* null = auto (open at top, 1-line when scrolled), true = pinned open, false = hidden */
    restY: 0,
    lastScrollY: 0,
    layoutLockUntil: 0,
    touchDown: false,
    expandTimer: null,
    minTimer: null
  };

  function isPhoneDevice() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function nowHm() {
    var n = new Date();
    return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }

  function syncStickyTopOffset() {
    var hdr = document.querySelector('header.sticky');
    var topNav = document.getElementById('top-nav-wrap');
    var h = hdr ? hdr.offsetHeight : 96;
    if (topNav && topNav.offsetHeight > 0 && (!hdr || !hdr.contains(topNav))) {
      var stPos = window.getComputedStyle(topNav).position;
      if (stPos === 'sticky' || stPos === 'fixed') h += topNav.offsetHeight;
    }
    document.documentElement.style.setProperty('--sf-sticky-top', Math.max(48, h + 4) + 'px');
  }

  function getIco(name, fb) {
    return (TELC.icon ? TELC.icon(name) : fb);
  }

  function buildMiniBadgeHtml(rawIcon, rawVal, toneCls) {
    return '<span class="tg ' + toneCls + ' v2355-mini-badge">' +
      '<span class="v2355-mb-ico">' + esc(rawIcon) + '</span>' +
      '<span class="v2355-mb-val">' + esc(rawVal) + '</span>' +
    '</span>';
  }

  function buildGapButtonAndPopoverHtml(gapMin, compactMini) {
    var btnCls = compactMini
      ? ((flowUi.gapOpen ? 'bp' : 'bg') + ' sf-slim-act !px-2 font-mono')
      : ((flowUi.gapOpen ? 'bp' : 'bg') + ' sf-slim-act !px-2.5 font-mono');
    var lbl = compactMini ? ('↔ ' + gapMin + 'm') : ('↔ Gap: ' + gapMin + 'm ▾');
    var pop = !flowUi.gapOpen ? '' :
      '<div id="v238-gap-popover" class="v238-gap-pop" role="dialog" aria-label="Transition Gap Options">' +
        '<div class="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">' +
          '<span>↔ Transition Gap</span>' +
          '<button type="button" data-act="v238-tog-gap-pop" class="text-slate-400 hover:text-slate-700 px-1 text-xs font-black">&times;</button>' +
        '</div>' +
        '<div class="grid grid-cols-5 gap-1">' +
          [0, 5, 10, 15, 20].map(function (g) {
            var on = (Number(gapMin) === g);
            return '<button type="button" data-act="v238-pick-gap" data-gap="' + g + '" class="py-1.5 rounded-lg border text-[11px] font-mono font-extrabold transition ' +
              (on ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-indigo-50') + '">' +
              g + 'm</button>';
          }).join('') +
        '</div>' +
        '<div class="text-[10px] text-slate-500 mt-1.5 leading-snug">Breathing room inserted automatically between movable blocks.</div>' +
      '</div>';

    return '<div class="relative inline-flex shrink-0" data-v238-gap-wrap="1">' +
      '<button type="button" data-act="v238-tog-gap-pop" class="' + btnCls + '" title="Adjust breathing gap between schedule cards">' + esc(lbl) + '</button>' +
      pop +
    '</div>';
  }

  /* __V2395_PHONE_FLOW_LAYOUT_AND_TEACHER_ALERTS__ */
  var phAutoState = { lastAdaptSig: '', debriefCheckedDay: '' };

  function parsePhonePaceStripParts(paceStripHtml) {
    var out = { pills: [], buttons: [], adviceText: '', debriefHtml: '', debriefAct: '', debriefIsOpen: false };
    if (!paceStripHtml) return out;
    var tpl = document.createElement('template');
    tpl.innerHTML = String(paceStripHtml);
    var root = tpl.content.querySelector('.v228-pace-strip') || tpl.content;
    var topBar = root.firstElementChild || root;

    Array.prototype.slice.call(topBar.querySelectorAll('.tg')).forEach(function (tg) {
      var txt = (tg.textContent || '').trim();
      if (!txt || /AI TEACHER & PACE/i.test(txt) || /^🎯|→\s*(?:A2|B1|B2|C1)\b/i.test(txt) || /Balanced.*Sprint|4-Phase Sprint/i.test(txt)) return;
      out.pills.push(tg.outerHTML);
    });

    Array.prototype.slice.call(topBar.querySelectorAll('button[data-act]')).forEach(function (btn) {
      var act = btn.getAttribute('data-act') || '';
      var lbl = (btn.textContent || '').trim();
      if (/debrief/i.test(act) || /Pace Debrief|Hide Debrief/i.test(lbl)) {
        out.debriefAct = act;
        out.debriefIsOpen = /Hide/i.test(lbl);
        return;
      }
      if (act === 'v22-ai-adapt-plan') return;
      var clone = btn.cloneNode(true);
      var isPri = /\bbp\b|\bba\b/.test(clone.className || '');
      clone.className = (isPri ? 'bp' : 'bg') + ' sf-slim-act !px-3 w-full justify-center';
      out.buttons.push(clone.outerHTML);
    });

    Array.prototype.slice.call(root.children).forEach(function (ch) {
      if (ch.tagName === 'P') {
        var t = (ch.textContent || '').replace(/\s+/g, ' ').trim();
        if (t) out.adviceText += (out.adviceText ? ' ' : '') + t;
      } else if (ch !== topBar && ch.tagName === 'DIV') {
        out.debriefHtml += ch.outerHTML;
      }
    });

    if (!out.adviceText) {
      Array.prototype.slice.call(root.querySelectorAll('p')).forEach(function (p) {
        if (p.closest('.sc') && out.debriefHtml) return;
        var t2 = (p.textContent || '').replace(/\s+/g, ' ').trim();
        if (t2) out.adviceText += (out.adviceText ? ' ' : '') + t2;
      });
    }
    return out;
  }

  function buildPhonePaceDebriefFallback(dayId, sch, meta, tm) {
    var met = (TELC.StudyTelemetry && typeof TELC.StudyTelemetry.getMetrics === 'function')
      ? TELC.StudyTelemetry.getMetrics(dayId)
      : null;
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 240);
    var loggedOut = met ? (Number(met.outMin) || 0) : 0;
    var loggedRep = met ? (Number(met.repMin) || 0) : 0;
    var loggedInp = met ? (Number(met.inpMin) || 0) : 0;
    var loggedTot = loggedOut + loggedRep + loggedInp;
    var vaultCnt = Number(tm && tm.vaultCnt) || 0;
    var daysLeft = (tm && typeof tm.daysLeft === 'number') ? tm.daysLeft : 18;
    var statusLine = '';
    if (meta && meta.isToday && meta.driftMin >= 45) {
      statusLine = 'Schedule is ' + meta.driftMin + 'm behind clock — tap ⏩ on your next block (Fit before ' + esc(meta.studyCutoffHm || '18:15') + ') to compress gaps/breaks safely.';
    } else if (targetTot > 0 && loggedTot < Math.round(targetTot * 0.35) && (new Date().getHours() >= 12) && meta && meta.isToday) {
      statusLine = 'Logged ' + loggedTot + '/' + targetTot + 'm so far today. Prioritize 1 timed Output block (60% exam weight) + top Vault repair.';
    } else {
      statusLine = 'Logged ' + loggedTot + '/' + targetTot + 'm today (' + (daysLeft >= 0 ? (daysLeft + 'd to exam') : 'C1 Runway') + '). Keep your 60/25/15 Output/Repair/Input split steady.';
    }
    return '<div class="space-y-1 text-[11px] text-slate-700 leading-relaxed">' +
      '<div class="flex flex-wrap items-center justify-between gap-1">' +
        '<strong class="text-slate-900">📊 Pace Debrief:</strong>' +
        '<span class="font-mono text-[10px] text-slate-500">Out ' + loggedOut + 'm • Rep ' + loggedRep + 'm • Inp ' + loggedInp + 'm' + (vaultCnt ? (' • Vault ' + vaultCnt) : '') + '</span>' +
      '</div>' +
      '<div>' + statusLine + '</div>' +
    '</div>';
  }

  function maybeAutoTriggerPhoneAdaptAndDebrief(dayId, tm, parts) {
    if (!TELC.state || TELC.state.activeTab !== 'command' || !dayId || !tm || tm.isLifeOnly) return;
    var st = TELC.state;
    var ad = st.v22AiAdaptation;
    var datesNeedAdapt = Boolean(!ad || ad.start !== st.studyStartDate || ad.exam !== st.examDate);
    var adaptSig = String(st.studyStartDate || '') + '|' + String(st.examDate || '');
    if (datesNeedAdapt && phAutoState.lastAdaptSig !== adaptSig && TELC.hasPersonalKey && TELC.hasPersonalKey() && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
      phAutoState.lastAdaptSig = adaptSig;
      setTimeout(function () {
        if (typeof TELC.v22RunAiAdaptation === 'function' && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
          TELC.v22RunAiAdaptation();
        }
      }, 160);
    }
    if (parts && parts.debriefAct && !parts.debriefIsOpen && !parts.debriefHtml && phAutoState.debriefCheckedDay !== dayId) {
      phAutoState.debriefCheckedDay = dayId;
      var actFn = TELC.actions && TELC.actions[parts.debriefAct];
      if (typeof actFn === 'function') {
        setTimeout(function () {
          try { actFn(document.createElement('button')); } catch (e) {}
        }, 90);
      }
    }
  }

  function computePhoneTeacherUrgency(dayId, sch, meta, tm, parts) { /* __V2436_PURE_STUDY_URGENCY__ */ if (TELC.state && TELC.state.activeTab === 'command') { var _wk = (TELC.v19AnalyzeWeaknesses ? TELC.v19AnalyzeWeaknesses() : { totalActive: 0 }); return { urgent: false, critical: false, driftMin: 0, spillMin: 0, vaultCnt: _wk.totalActive || 0, label: '👩‍🏫 AI Teacher' }; }
    if (!tm || tm.isLifeOnly || tm.coachQuiet) return '';
    var combined = ((tm.sprintFocus || '') + ' ' + ((parts && parts.adviceText) || '') + ' ' + ((parts && parts.debriefHtml) || '')).replace(/<[^>]+>/g, ' ');
    if (meta && meta.spillMin > 0) return 'critical';
    if (meta && meta.isToday && meta.driftMin >= 60) return 'critical';
    if (/behind pace|critical|urgent|immediately|overrun|deficit/i.test(combined) && ((meta && meta.isToday && meta.driftMin >= 25) || Number(tm.vaultCnt) >= 25)) {
      return 'critical';
    }
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 0);
    if (meta && meta.isToday && targetTot >= 90 && (new Date().getHours() >= 13)) {
      var met = (TELC.StudyTelemetry && dayId && TELC.StudyTelemetry.getMetrics) ? TELC.StudyTelemetry.getMetrics(dayId) : null;
      var logged = met ? ((Number(met.outMin) || 0) + (Number(met.repMin) || 0) + (Number(met.inpMin) || 0)) : 0;
      if (logged < Math.round(targetTot * 0.25)) return 'critical';
    }
    if ((meta && meta.isToday && meta.driftMin >= 25) || (tm.sug && tm.sug.weight >= 10) || Number(tm.vaultCnt) >= 25 || /behind|shift your focus|weakness/i.test(combined)) {
      return 'important';
    }
    return '';
  }

  function buildTeacherSubDrawerInfo(dayId, isPh, scrollYNow, sch, meta) {
    if (typeof TELC.v238GetTeacherHubModel !== 'function') return { html: '', urgency: '' };
    var tm = TELC.v238GetTeacherHubModel(dayId);
    if (!tm || (tm.coachQuiet && !tm.isLifeOnly)) return { html: '', urgency: '' };

    var parts = tm.isLifeOnly ? null : parsePhonePaceStripParts(tm.paceStripHtml);
    if (isPh && !tm.isLifeOnly) {
      maybeAutoTriggerPhoneAdaptAndDebrief(dayId, tm, parts);
    }
    var urgency = computePhoneTeacherUrgency(dayId, sch, meta, tm, parts);

    var isOpen;
    if (isPh) {
      isOpen = Boolean(flowUi.phoneTeacherOpen);
    } else if (flowUi.desktopTeacherManual === true) {
      isOpen = true;
    } else if (flowUi.desktopTeacherManual === false) {
      isOpen = false;
    } else {
      isOpen = (scrollYNow <= 220);
    }

    var sug = tm.sug;
    var quickSugBtn = '';
    if (sug) {
      if (sug.fitsToday) {
        quickSugBtn = '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-toggle !px-2">✅ +' + sug.dur + 'm' + (isPh ? '' : (' ' + esc(sug.cat))) + '</button>';
      } else {
        quickSugBtn = '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-toggle !px-2">🔄 Swap 0m</button>';
      }
    }

    var exclDot = urgency === 'critical'
      ? '<span class="v2395-excl-dot is-critical" title="Critical AI Teacher &amp; Pace Alert">!</span>'
      : (urgency === 'important'
          ? '<span class="v2395-excl-dot is-important" title="Important AI Teacher Note">!</span>'
          : '');

    var openBtnCls = urgency === 'critical'
      ? 'br sf-slim-toggle !px-2'
      : (urgency === 'important' ? 'ba sf-slim-toggle !px-2' : 'bg sf-slim-toggle !px-2');
    var openBtnLbl = isPh
      ? (urgency === 'critical' ? '▾ Read !' : (urgency === 'important' ? '▾ Open !' : '▾ Open'))
      : '▾ Show Teacher';

    var condensedUrgCls = urgency === 'critical' ? ' is-urg-critical' : (urgency === 'important' ? ' is-urg-important' : '');
    var badgeCls = tm.isLifeOnly
      ? 'bg-emerald-600 text-white'
      : (urgency === 'critical' ? 'bg-rose-600 text-white' : 'bg-amber-300 text-slate-950');

    var condensedBar =
      '<div class="v238-teach-condensed flex items-center justify-between gap-1.5 text-xs' + condensedUrgCls + '">' +
        '<button type="button" data-act="v238-tog-teacher" class="flex items-center gap-1.5 min-w-0 flex-1 text-left" title="Expand Time-Aware AI Teacher &amp; Pace">' +
          '<span class="tg ' + badgeCls + ' shrink-0">' + (tm.isLifeOnly ? '🌿 Life' : '🎓 Teacher') + '</span>' +
          exclDot +
          '<span class="text-[11px] font-extrabold text-slate-900 truncate">' + esc(tm.oneLine) + '</span>' +
        '</button>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          quickSugBtn +
          '<button type="button" data-act="v238-tog-teacher" class="' + openBtnCls + '">' + openBtnLbl + '</button>' +
        '</div>' +
      '</div>';

    var expandedBody = '';
    if (tm.isLifeOnly) {
      expandedBody =
        '<div class="v238-teach-expanded v238-teach-box space-y-2 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<div class="flex items-center gap-1.5"><span class="tg bg-emerald-600 text-white">🌿 365-DAY DAILY LIFE COACH</span><span class="font-extrabold text-slate-900">Faith, Exercise &amp; Family Active</span></div>' +
            '<button type="button" data-act="v22-ai-adapt-plan" class="bp sf-slim-toggle !px-2.5">' + (tm.busyAdapt ? '⏳...' : '✨ Refresh Focus') + '</button>' +
          '</div>' +
          '<p class="text-[11px] text-slate-700 font-medium leading-relaxed">' + esc(tm.lifeNote) + '</p>' +
          '<div class="pt-1.5 border-t border-slate-200/80">' +
            '<button type="button" data-act="v238-tog-teacher" class="bg sf-slim-act w-full justify-center">▲ Hide AI Teacher</button>' +
          '</div>' +
        '</div>';
    } else if (isPh) {
      /* 4A: Clean Expanded Phone Teacher Drawer with Auto-Debrief & Full-Width Bottom Hide Button */
      var phSugRow = !sug ? '' :
        '<div class="p-2 rounded-xl bg-amber-50/90 border border-amber-300 space-y-1.5">' +
          '<div class="flex items-start justify-between gap-1.5">' +
            '<div class="min-w-0">' +
              '<span class="tg ' + (sug.fitsToday ? 'bg-amber-300 text-slate-950' : 'bg-indigo-600 text-white') + ' mr-1">🎯 ' + (sug.fitsToday ? 'TOP WEAKNESS' : 'GAP SWAP') + '</span>' +
              '<strong class="text-slate-900">' + esc(sug.cat) + ' (' + sug.weight + '×)</strong>' +
            '</div>' +
            '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="bg sf-slim-toggle !px-2" title="Dismiss">&times;</button>' +
          '</div>' +
          '<div class="text-[11px] text-slate-700 leading-snug">' +
            (sug.fitsToday
              ? ('~' + sug.todayFree + 'm open before ' + esc(sug.cutoffHm) + ' &bull; Slot ' + sug.dur + 'm ' + esc(sug.subName) + '?')
              : ('Pre-' + esc(sug.cutoffHm) + ' tight (~' + sug.todayFree + 'm left) &bull; Swap focus in-place (0m)?')) +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-act flex-1">🔄 Swap In-Place (0m)</button>' : '') +
            (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-act flex-1">' + (sug.fitsToday ? ('✅ +' + sug.dur + 'm Today') : ('✅ ' + esc(sug.altDay.id))) + '</button>' : '') +
          '</div>' +
        '</div>';

      var phDebriefHtml = (parts && parts.debriefHtml)
        ? '<div class="pt-1.5 border-t border-slate-200/80">' + parts.debriefHtml + '</div>'
        : '<div class="pt-1.5 border-t border-slate-200/80">' + buildPhonePaceDebriefFallback(dayId, sch, meta, tm) + '</div>';

      var urgHeaderBadge = urgency === 'critical'
        ? '<span class="tg bg-rose-600 text-white">👩‍🏫 AI Teacher Focus</span>'
        : (urgency === 'important' ? '<span class="tg bg-amber-400 text-slate-950">🟠 Important Focus !</span>' : '');

      expandedBody =
        '<div class="v238-teach-expanded v238-teach-box space-y-2 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<span class="tg bg-slate-900 text-white">🎓 AI TEACHER &amp; PACE</span>' +
            urgHeaderBadge +
          '</div>' +
          phSugRow +
          (parts && parts.pills.length ? '<div class="flex flex-wrap gap-1">' + parts.pills.join('') + '</div>' : '') +
          (parts && parts.buttons.length ? '<div class="space-y-1">' + parts.buttons.join('') + '</div>' : '') +
          '<div class="p-2.5 rounded-xl bg-slate-50/90 border ' + (urgency === 'critical' ? 'border-rose-300' : 'border-slate-200/90') + ' space-y-2 text-[11px] text-slate-700 leading-relaxed">' +
            (tm.sprintFocus ? '<div><strong class="text-indigo-950">Sprint Focus:</strong> ' + esc(tm.sprintFocus) + '</div>' : '') +
            (parts && parts.adviceText ? '<div><strong class="text-slate-900">Coach Advice:</strong> ' + esc(parts.adviceText) + '</div>' : '') +
            phDebriefHtml +
            '<div class="flex justify-end pt-1 border-t border-slate-200/60">' +
              '<button type="button" data-act="v22-ai-adapt-plan" class="text-[10px] font-extrabold text-indigo-700 hover:underline">' + (tm.busyAdapt ? '⏳ Adapting…' : '🔄 Re-check Dates &amp; Pace') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="pt-1 border-t border-slate-200/80">' +
            '<button type="button" data-act="v238-tog-teacher" class="bd sf-slim-act w-full justify-center !py-1.5">▲ Hide AI Teacher</button>' +
          '</div>' +
        '</div>';
    } else {
      var sugRow = !sug ? '' :
        '<div class="flex flex-wrap items-center justify-between gap-1.5 pb-1.5 mb-1.5 border-b border-amber-300/60">' +
          '<div class="min-w-0 flex-1">' +
            '<span class="tg ' + (sug.fitsToday ? 'bg-amber-200 text-amber-950' : 'bg-indigo-600 text-white') + ' mr-1.5">' + (sug.fitsToday ? 'TIME-AWARE AI TEACHER' : 'GAP SUGGESTION') + '</span>' +
            '<strong class="text-slate-900">Top Weakness: ' + esc(sug.cat) + ' (' + sug.weight + '×)</strong> ' +
            '<span class="text-[11px] text-slate-700">— ' +
              (sug.fitsToday
                ? ('~' + sug.todayFree + 'm open before ' + esc(sug.cutoffHm) + '. Slot ' + sug.dur + 'm ' + esc(sug.subName) + '?')
                : ('Pre-' + esc(sug.cutoffHm) + ' full (~' + sug.todayFree + 'm left). Swap focus in-place (0m)' + (sug.altDay ? (' or queue on ' + esc(sug.altDay.label)) : '') + '?')) +
            '</span>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1 shrink-0">' +
            (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-toggle !px-2.5">🔄 Swap In-Place (0m)</button>' : '') +
            (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-toggle !px-2.5">' + (sug.fitsToday ? ('✅ +' + sug.dur + 'm Today') : ('✅ ' + esc(sug.altDay.id))) + '</button>' : '') +
            '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="bg sf-slim-toggle !px-2" title="Dismiss suggestion">&times;</button>' +
          '</div>' +
        '</div>';

      expandedBody =
        '<div class="v238-teach-expanded v238-teach-box text-xs">' +
          sugRow +
          '<div class="flex flex-wrap items-start justify-between gap-2">' +
            '<div class="min-w-0 flex-1 text-[11px] leading-snug v238-clamp-2">' +
              '<span class="tg bg-indigo-100 text-indigo-900 mr-1.5">' + esc(tm.sprintBadge) + '</span>' +
              '<span class="text-slate-700 font-semibold">' + esc(tm.sprintFocus) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              '<button type="button" data-act="v22-ai-adapt-plan" class="bd sf-slim-toggle !px-2.5">' + (tm.busyAdapt ? '⏳ Adapting…' : '✨ Adapt Dates') + '</button>' +
            '</div>' +
          '</div>' +
          (tm.paceStripHtml || '') +
          '<div class="pt-1.5 mt-1.5 border-t border-amber-300/50 flex justify-end">' +
            '<button type="button" data-act="v238-tog-teacher" class="bg sf-slim-toggle !px-3">▲ Hide AI Teacher</button>' +
          '</div>' +
        '</div>';
    }

    return {
      urgency: urgency,
      html: '<div id="v238-teacher-subdrawer" class="v238-teach-wrap' + (isOpen ? '' : ' is-condensed') + '">' +
        condensedBar +
        expandedBody +
      '</div>'
    };
  }

  /* Wrap TELC.views.command to mount the Unified Lean Flow + Free Window + Gap Popover + AI Teacher Card */
  var prevCmdView = TELC.views.command;
  TELC.views.command = function () {
    var isPh = isPhoneDevice();
    if (!isPh) flowUi.mini = false;

    var html = prevCmdView.apply(this, arguments);
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = html;

      var flowSec = tpl.content.querySelector('#v234-sticky-flow') ||
                    (tpl.content.querySelector('[data-sched-gap]') && tpl.content.querySelector('[data-sched-gap]').closest('section, .cd'));
      if (!flowSec) return html;

      var prevSib = flowSec.previousElementSibling;
      if (prevSib && prevSib.id === 'v234-flow-sentinel') {
        prevSib.parentNode.removeChild(prevSib);
      }

      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      var sch = (TELC.DaySolver && d) ? (TELC.DaySolver.getLastSolved(d.id) || TELC.DaySolver.solve(d)) : null;
      var meta = (sch && sch.meta) || {
        isToday: true, gapMin: 10, studyCutoffHm: '18:15', bedHm: '22:15', endOfDayLabel: '22:15',
        spillMin: 0, driftMin: 0, firstPending: null, hasAnyOverride: false,
        preDinnerFreeMin: 0, freedTodayMin: 0, isPostExam: false, isCareerMode: false
      };

      var shufActive = Boolean(TELC.DaySolver && typeof TELC.DaySolver.isShuffleMode === 'function' && TELC.DaySolver.isShuffleMode());
      var drawerHtml = (TELC.DaySolver && typeof TELC.DaySolver.renderQuickAddDrawer === 'function')
        ? (TELC.DaySolver.renderQuickAddDrawer() || '')
        : '';
      if (drawerHtml || flowUi.gapOpen) flowUi.mini = false;

      var clockStr = nowHm();
      var scrollYNow = window.scrollY || window.pageYOffset || 0;
      var iconsOn = Boolean(TELC.state && TELC.state.phoneSchedActionsIcons);

      /* Build Teacher Sub-Drawer & Urgency State FIRST so Mini-Pill & Expanded Bar share it */
      var teacherInfo = buildTeacherSubDrawerInfo(d ? d.id : '', isPh, scrollYNow, sch, meta);
      var teachUrgency = teacherInfo.urgency;

      /* Merged Free Window Capacity Pill */
      var freeCapMin = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
      var showFreeBadge = Boolean((!d || !d.isLifeOnly || meta.isPostExam || meta.isCareerMode) && freeCapMin >= 15);
      var freeBadgeFull = showFreeBadge
        ? '<span class="tg bg-emerald-600 text-white shrink-0" title="' + (meta.preDinnerFreeMin || 0) + 'm unscheduled capacity before ' + esc(meta.studyCutoffHm) + '">🟢 +' + freeCapMin + 'm Free</span>'
        : '';
      var freeBadgeMini = showFreeBadge
        ? '<span class="tg bg-emerald-600 text-white shrink-0">+' + freeCapMin + 'm</span>'
        : '';

      /* Drift & Cutoff Badges (Locked Widths, Zero Jitter!) */
      var driftBadgeFull = !meta.firstPending
        ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">✓ Done</span>'
        : meta.isToday
          ? (meta.driftMin > 10
              ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300 shrink-0">⏳ ' + meta.driftMin + 'm Behind &bull; Next ' + esc(meta.firstPending.startHm) + '</span>'
              : meta.driftMin < -15
                ? '<span class="tg bg-indigo-100 text-indigo-800 border border-indigo-200 shrink-0">⚡ ' + Math.abs(meta.driftMin) + 'm Ahead &bull; Next ' + esc(meta.firstPending.startHm) + '</span>'
                : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">✓ On Track &bull; Next ' + esc(meta.firstPending.startHm) + '</span>')
          : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200 shrink-0">🗓️ Starts ' + esc(meta.firstPending.startHm) + '</span>';

      var miniCircleBadge = !meta.firstPending
        ? buildMiniBadgeHtml('✓', 'Done', 'bg-emerald-100 text-emerald-900 border border-emerald-300')
        : (meta.isToday && meta.driftMin > 10
            ? buildMiniBadgeHtml('⏳', '+' + meta.driftMin + 'm', 'bg-amber-100 text-amber-950 border border-amber-300')
            : buildMiniBadgeHtml('✓', meta.firstPending.startHm, 'bg-emerald-100 text-emerald-900 border border-emerald-300'));

      var spillBadge = meta.spillMin > 0
        ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300 shrink-0">⚠️ +' + meta.spillMin + 'm &gt;' + esc(meta.bedHm) + '</span>'
        : '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">🍽️ ' + esc(meta.studyCutoffHm) + (isPh ? '' : (' &bull; 🌙 ' + esc(meta.endOfDayLabel))) + '</span>';

      var miniTeacherAlertBtn = teachUrgency
        ? '<button type="button" data-act="v2395-open-phone-teacher" class="v2395-mini-teach-btn ' + (teachUrgency === 'critical' ? 'is-critical' : 'is-important') + '" title="Open AI Teacher Alert">🎓<span>!</span></button>'
        : '';

      var icoCoffee = getIco('coffee', '☕');
      var icoAppt = getIco('plusCal', '📅');
      var icoTask = getIco('plusChk', '✅');

      /* 1. Sticky Shuffle Morph Row (Phone Shuffle Mode) */
      var shuffleMorphRow =
        '<div class="v2354-flow-shuffle-row">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            '<span class="tg bg-indigo-600 text-white shrink-0">🔀 SHUFFLE</span>' +
            '<span class="text-[11px] font-extrabold text-slate-800 truncate">Drag ☰ or tap ↑↓</span>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
            '<button type="button" data-act="reset-order" class="bg sf-slim-act !px-2.5" title="Reset card order">↺ Reset</button>' +
            '<button type="button" data-act="v235-shuf-done" class="bp sf-slim-act !px-3" title="Finish shuffling">✓ Done</button>' +
          '</div>' +
        '</div>';

      /* 2. Active-Scroll Mini-Pill Row (Phone while scrolling — includes [🎓!] when urgent!) */
      var miniRowHtml =
        '<div class="v2353-flow-mini-row items-center justify-between gap-1.5 w-full">' +
          '<div class="v2355-mini-left">' +
            '<span id="sched-live-clock-mini" class="font-mono text-[11px] font-extrabold text-slate-800 shrink-0">⏱️ ' + esc(clockStr) + '</span>' +
            miniCircleBadge +
            freeBadgeMini +
            miniTeacherAlertBtn +
          '</div>' +
          '<div class="v2355-mini-btns">' +
            '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-icon" title="+ Add Break" aria-label="Add Break">' + icoCoffee + '</button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-icon" title="+ Add Appointment" aria-label="Add Appointment">' + icoAppt + '</button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-icon" title="+ Add Task" aria-label="Add Task">' + icoTask + '</button>' +
            buildGapButtonAndPopoverHtml(meta.gapMin, true) +
          '</div>' +
        '</div>';

      /* 3. Expanded Flow + Actions + Merged AI Teacher Body */
      var fullBodyHtml = '';
      if (isPh) {
        var phActionsRow = iconsOn
          ? '<div class="v238-act-row pt-1.5 border-t border-indigo-200/70">' +
              '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-icon v238-grow-btn" title="+ Add Break">' + icoCoffee + '</button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-icon v238-grow-btn" title="+ Add Appointment">' + icoAppt + '</button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-icon v238-grow-btn" title="+ Add Task">' + icoTask + '</button>' +
              '<button type="button" data-act="v2353-tog-act-icons" class="bg sf-slim-toggle shrink-0" title="Show text labels">🔤</button>' +
              (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg sf-slim-toggle !text-rose-700 !border-rose-200 shrink-0" title="Reset schedule overrides">↺</button>' : '') +
            '</div>'
          : '<div class="v238-act-row pt-1.5 border-t border-indigo-200/70">' +
              '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-act v238-grow-btn !border-sky-300 !text-sky-950">' + icoCoffee + '<span>+ Break</span></button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-act v238-grow-btn">' + icoAppt + '<span>+ Appt</span></button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-act v238-grow-btn">' + icoTask + '<span>+ Task</span></button>' +
              '<button type="button" data-act="v2353-tog-act-icons" class="bg sf-slim-toggle shrink-0" title="Compact icon buttons">🎛️</button>' +
              (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg sf-slim-toggle !text-rose-700 !border-rose-200 shrink-0" title="Reset schedule overrides">↺</button>' : '') +
            '</div>';

        /* Deterministic 2-Row Status Header on Phone:
           Row 1: Clock (Left) <---> Behind Pill (Flush Right!)
           Row 2: +Free & 18:15 (Left) <---> Gap Button (Flush Right!) — ZERO jumping! */
        fullBodyHtml =
          '<div class="v2353-flow-full-body space-y-1.5">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span id="sched-live-clock" class="font-mono text-xs font-extrabold text-slate-900 shrink-0">⏱️ ' + esc(clockStr) + '</span>' +
              driftBadgeFull +
            '</div>' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<div class="flex items-center gap-1.5 min-w-0">' +
                freeBadgeFull +
                spillBadge +
              '</div>' +
              buildGapButtonAndPopoverHtml(meta.gapMin, true) +
            '</div>' +
            phActionsRow +
            drawerHtml +
            teacherInfo.html +
          '</div>';
      } else {
        /* Desktop fallback (transformed into PC Left Flow Sidebar by Module 25/03) */
        fullBodyHtml =
          '<div class="v2353-flow-full-body space-y-1.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
                '<span class="text-xs font-extrabold text-slate-900">⏱️ Flow</span>' +
                '<span id="sched-live-clock" class="font-mono text-[11px] font-bold text-slate-500">(' + esc(clockStr) + ')</span>' +
                driftBadgeFull +
                freeBadgeFull +
                spillBadge +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
                '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-act !border-sky-300 !text-sky-950">' + icoCoffee + '<span>+ Add Break</span></button>' +
                '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-act">' + icoAppt + '<span>+ Add Appointment</span></button>' +
                '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-act">' + icoTask + '<span>+ Add Task</span></button>' +
                buildGapButtonAndPopoverHtml(meta.gapMin, false) +
                (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg sf-slim-act !text-rose-700 !border-rose-200" title="Restore default times &amp; gaps">↺ Reset</button>' : '') +
              '</div>' +
            '</div>' +
            drawerHtml +
            teacherInfo.html +
          '</div>';
      }

      var newFlowSec = document.createElement('section');
      newFlowSec.id = 'v2353-flow-card';
      newFlowSec.className = 'cd !py-2.5 !px-3 ' +
        (meta.spillMin > 0 ? 'is-spill-alert !border-rose-300 ' : '!border-slate-200 ') +
        (isPh && flowUi.mini && !shufActive ? 'is-flow-mini ' : '') +
        (isPh && shufActive ? 'is-shuffle-sticky ' : '') +
        (scrollYNow > 24 ? 'is-scrolled-stuck' : '');
      newFlowSec.innerHTML = shuffleMorphRow + miniRowHtml + fullBodyHtml;
      flowSec.parentNode.replaceChild(newFlowSec, flowSec);

      return tpl.innerHTML;
    } catch (err) {
      console.warn('[v238-unified-flow]', err);
      return html;
    }
  };

  /* =====================================================================
     OSCILLATION-PROOF PHONE SCROLL AUTO-MINIMISE / AUTO-EXPAND ENGINE
     ===================================================================== */
  function hasBlockingOverlayInFlow(card) {
    if (!card) return false;
    if (flowUi.gapOpen) return true;
    if (card.classList.contains('is-shuffle-sticky')) return true;
    if (card.querySelector('[data-act="v227-qa-close"], #v227-qa-title')) return true;
    var ae = document.activeElement;
    return Boolean(ae && card.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
  }

  function setPhoneFlowMiniDom(makeMini) {
    if (!isPhoneDevice()) makeMini = false;
    var nextMini = Boolean(makeMini);
    var card = document.getElementById('v2353-flow-card');
    if (flowUi.mini === nextMini && (!card || card.classList.contains('is-flow-mini') === nextMini)) {
      return;
    }
    /* Lock scroll listener for 280ms so sticky height change never triggers a feedback loop! */
    flowUi.layoutLockUntil = Date.now() + 280;
    flowUi.mini = nextMini;
    flowUi.restY = window.scrollY || window.pageYOffset || 0;
    if (card) {
      card.classList.toggle('is-flow-mini', nextMini);
    }
  }

  function scheduleAutoExpandOnIdle(delayMs) {
    if (flowUi.expandTimer) clearTimeout(flowUi.expandTimer);
    flowUi.expandTimer = setTimeout(function () {
      flowUi.expandTimer = null;
      if (!TELC.state || TELC.state.activeTab !== 'command' || !isPhoneDevice()) return;
      if (flowUi.touchDown) {
        /* Finger still touching screen -> wait until lifted */
        scheduleAutoExpandOnIdle(180);
        return;
      }
      var card = document.getElementById('v2353-flow-card');
      if (!card || card.classList.contains('is-shuffle-sticky')) return;
      setPhoneFlowMiniDom(false);
    }, delayMs || 340);
  }

  window.addEventListener('touchstart', function () {
    flowUi.touchDown = true;
    if (flowUi.expandTimer) { clearTimeout(flowUi.expandTimer); flowUi.expandTimer = null; }
  }, { passive: true });

  function onTouchRelease() {
    if (!flowUi.touchDown) return;
    flowUi.touchDown = false;
    if (isPhoneDevice() && flowUi.mini) {
      scheduleAutoExpandOnIdle(260);
    }
  }
  window.addEventListener('touchend', onTouchRelease, { passive: true });
  window.addEventListener('touchcancel', onTouchRelease, { passive: true });
  window.addEventListener('pointerup', onTouchRelease, { passive: true });

  window.addEventListener('scroll', function () {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var card = document.getElementById('v2353-flow-card');
    if (!card) return;

    var y = window.scrollY || window.pageYOffset || 0;
    card.classList.toggle('is-scrolled-stuck', y > 24);

    if (!isPhoneDevice()) {
      /* Desktop: Flow stays expanded; auto-condense AI Teacher sub-drawer when scrolled deep down */
      if (card.classList.contains('is-flow-mini')) card.classList.remove('is-flow-mini');
      var tSub = document.getElementById('v238-teacher-subdrawer');
      if (tSub && flowUi.desktopTeacherManual === null) {
        if (y > 220 && !tSub.classList.contains('is-condensed')) {
          tSub.classList.add('is-condensed');
        } else if (y < 90 && tSub.classList.contains('is-condensed')) {
          tSub.classList.remove('is-condensed');
        }
      }
      flowUi.lastScrollY = y;
      return;
    }

    /* Phone Scroll Physics: ignore synthetic scroll events during layout-lock window */
    if (Date.now() < flowUi.layoutLockUntil) {
      flowUi.lastScrollY = y;
      flowUi.restY = y;
      return;
    }

    flowUi.lastScrollY = y;
    if (hasBlockingOverlayInFlow(card)) {
      flowUi.restY = y;
      return;
    }

    /* 1. Auto-minimise shortly after scrolling starts (>= 14px movement from rest) */
    if (!flowUi.mini && Math.abs(y - flowUi.restY) >= 14) {
      if (!flowUi.minTimer) {
        flowUi.minTimer = setTimeout(function () {
          flowUi.minTimer = null;
          var cNow = document.getElementById('v2353-flow-card');
          if (cNow && !hasBlockingOverlayInFlow(cNow)) {
            setPhoneFlowMiniDom(true);
            scheduleAutoExpandOnIdle(340);
          }
        }, 35);
      }
    }

    /* 2. Re-debounce auto-expand timer so it expands cleanly once scrolling stops */
    scheduleAutoExpandOnIdle(340);
  }, { passive: true });

  /* Auto-close Floating Gap Popover on outside tap or Escape, and auto-collapse Arch on preset change */
  document.addEventListener('pointerdown', function (ev) {
    if (!flowUi.gapOpen) return;
    var wrap = ev.target && ev.target.closest ? ev.target.closest('[data-v238-gap-wrap]') : null;
    if (!wrap) {
      flowUi.gapOpen = false;
      var pop = document.getElementById('v238-gap-popover');
      if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && flowUi.gapOpen) {
      flowUi.gapOpen = false;
      TELC.renderMain();
    }
  });

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'apply-preset') {
      v235CmdUi.archOpen = false;
    }
    if ((act === 'nav' && btn.getAttribute('data-tab') === 'command') ||
        act === 'day-step' || act === 'jump-day' || act === 'phone-jump-today') {
      flowUi.mini = false;
      flowUi.gapOpen = false;
      flowUi.restY = 0;
    }
  }, true);

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-v235-preset-sel')) {
      v235CmdUi.archOpen = false;
    } else if (t.id === 'day-select') {
      flowUi.mini = false;
      flowUi.gapOpen = false;
      flowUi.restY = 0;
    }
  }, true);

  TELC.v238FocusUnifiedTeacher = function () {
    if (isPhoneDevice()) {
      flowUi.mini = false;
      flowUi.phoneTeacherOpen = true;
    } else {
      flowUi.desktopTeacherManual = true;
    }
    TELC.renderMain();
    requestAnimationFrame(function () {
      var sub = document.getElementById('v238-teacher-subdrawer');
      if (sub) {
        sub.classList.remove('v2354-sprint-focus');
        void sub.offsetWidth;
        sub.classList.add('v2354-sprint-focus');
        setTimeout(function () { if (sub) sub.classList.remove('v2354-sprint-focus'); }, 2200);
      }
    });
  };

  TELC.registerActions({
    'v238-tog-arch': function () {
      v235CmdUi.archOpen = !v235CmdUi.archOpen;
      TELC.renderMain();
    },
    'v238-tog-gap-pop': function () {
      flowUi.gapOpen = !flowUi.gapOpen;
      if (flowUi.gapOpen) flowUi.mini = false;
      TELC.renderMain();
    },
    'v238-pick-gap': function (el) {
      var g = Math.max(0, Math.min(30, Number(el.getAttribute('data-gap')) || 0));
      flowUi.gapOpen = false;
      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (d) {
        TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {};
        TELC.state.dayTransitionMin[d.id] = g;
        TELC.saveState(true);
      }
      TELC.renderMain();
      TELC.showToast('↔ Transition Gap: ' + g + 'm', g === 0 ? 'Back-to-back blocks (0m gap).' : (g + 'm breathing room between movable blocks.'), false);
    },
    'v2395-open-phone-teacher': function () {
      flowUi.mini = false;
      flowUi.phoneTeacherOpen = true;
      TELC.renderMain();
    },
    'v238-tog-teacher': function () {
      if (isPhoneDevice()) {
        flowUi.phoneTeacherOpen = !flowUi.phoneTeacherOpen;
      } else {
        var sub = document.getElementById('v238-teacher-subdrawer');
        var curOpen = sub ? !sub.classList.contains('is-condensed') : true;
        flowUi.desktopTeacherManual = !curOpen;
      }
      TELC.renderMain();
    },
    'v2353-flow-collapse': function () {
      setPhoneFlowMiniDom(true);
    },
    'v2353-flow-expand': function () {
      setPhoneFlowMiniDom(false);
    },
    'v2353-tog-act-icons': function () {
      TELC.state.phoneSchedActionsIcons = !TELC.state.phoneSchedActionsIcons;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });

  /* Keep both live clocks synced cleanly */
  setInterval(function () {
    if (document.visibilityState === 'hidden') return;
    var hm = nowHm();
    var mc = document.getElementById('sched-live-clock-mini');
    if (mc) mc.textContent = '⏱️ ' + hm;
    var fc = document.getElementById('sched-live-clock');
    if (fc) fc.textContent = isPhoneDevice() ? ('⏱️ ' + hm) : hm;
  }, 10000);

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    syncStickyTopOffset();
    prevRenderMain.apply(this, arguments);
    syncStickyTopOffset();
  };

  window.addEventListener('resize', syncStickyTopOffset, { passive: true });
  setTimeout(syncStickyTopOffset, 60);
})();

/* __V238_MP3_TIMELINE_HDR_AND_START_NOW_MODAL__ */
(function initV238StartNowDecisionModal() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var activeBid = '';

  function ensureModalHost() {
    var host = document.getElementById('v238-start-now-overlay');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v238-start-now-overlay';
      host.className = 'v238-sn-overlay hidden no-print';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      document.body.appendChild(host);

      host.addEventListener('click', function (ev) {
        if (ev.target === host) closeStartNowModal();
      });
    }
    return host;
  }

  function closeStartNowModal() {
    activeBid = '';
    var host = document.getElementById('v238-start-now-overlay');
    if (host) {
      host.classList.add('hidden');
      host.innerHTML = '';
    }
  }

  function openStartNowModal(bid) {
    if (!bid || !TELC.DaySolver || typeof TELC.DaySolver.previewStartCard !== 'function') return;
    var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
    var info = TELC.DaySolver.previewStartCard(d, bid);
    if (!info || !info.block) return;

    activeBid = bid;
    var host = ensureModalHost();
    var earlier = info.earlierPending || [];
    var earlierNames = earlier.slice(0, 2).map(function (x) { return x.title; }).join(', ');
    if (earlier.length > 2) earlierNames += ' +' + (earlier.length - 2) + ' more';

    var rotateBanner = !earlier.length ? '' :
      '<div class="p-2 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-950 font-semibold leading-snug">' +
        '🔄 Earlier unchecked card' + (earlier.length > 1 ? 's' : '') + ' (<strong>' + esc(earlierNames) + '</strong>) will queue right after this block.' +
      '</div>';

    host.innerHTML =
      '<div class="v238-sn-dialog space-y-3 text-xs">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white">⏩ START CARD NOW</span>' +
              '<span class="font-mono text-[11px] font-extrabold text-indigo-700">' + esc(info.snapHm) + '</span>' +
            '</div>' +
            '<h3 class="text-sm font-extrabold mt-1 leading-snug">' + esc(info.block.title) + '</h3>' +
          '</div>' +
          '<button type="button" data-act="v238-start-now-close" class="bg !py-0.5 !px-2 !text-sm font-black shrink-0" aria-label="Close">&times;</button>' +
        '</div>' +
        rotateBanner +
        '<div class="space-y-2">' +
          '<button type="button" data-act="v238-start-now-confirm" data-bid="' + esc(bid) + '" data-mode="resume" class="v238-sn-opt">' +
            '<span class="text-base leading-none mt-0.5 shrink-0">⏩</span>' +
            '<div class="min-w-0">' +
              '<div class="font-extrabold text-xs">Keep normal breathing room &amp; durations</div>' +
              '<div class="text-[11px] text-slate-600 mt-0.5 leading-snug">Starts at <strong>' + esc(info.snapHm) + '</strong> &bull; Preserves your <strong>' + info.gapMin + 'm</strong> gaps &amp; full study/break lengths.</div>' +
            '</div>' +
          '</button>' +
          '<button type="button" data-act="v238-start-now-confirm" data-bid="' + esc(bid) + '" data-mode="catchback" class="v238-sn-opt is-catch">' +
            '<span class="text-base leading-none mt-0.5 shrink-0">⚡</span>' +
            '<div class="min-w-0">' +
              '<div class="font-extrabold text-xs">I&rsquo;m running behind &mdash; fit everything before ' + esc(info.cutoffHm) + '</div>' +
              '<div class="text-[11px] text-slate-600 mt-0.5 leading-snug">Starts at <strong>' + esc(info.snapHm) + '</strong> &bull; Tightens gaps/breaks first &amp; scales study to protect Evening Sanctuary.</div>' +
            '</div>' +
          '</button>' +
        '</div>' +
        '<div class="flex justify-end pt-1">' +
          '<button type="button" data-act="v238-start-now-close" class="bg !py-1 !px-3">Cancel</button>' +
        '</div>' +
      '</div>';

    host.classList.remove('hidden');
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && activeBid) {
      ev.preventDefault();
      closeStartNowModal();
    }
  });

  TELC.openStartNowPrompt = openStartNowModal;

  TELC.registerActions({
    'v238-start-now-open': function (el) {
      var bid = el.getAttribute('data-bid') || '';
      openStartNowModal(bid);
    },
    'v238-start-now-close': function () {
      closeStartNowModal();
    },
    'v238-start-now-confirm': function (el) {
      var bid = el.getAttribute('data-bid') || activeBid;
      var mode = el.getAttribute('data-mode') === 'catchback' ? 'catchback' : 'resume';
      closeStartNowModal();
      if (TELC.actions && typeof TELC.actions['v238-clear-card-more'] === 'function') {
        TELC.actions['v238-clear-card-more']();
      }
      if (bid && TELC.DaySolver && typeof TELC.DaySolver.startCardFromHere === 'function') {
        var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
        TELC.DaySolver.startCardFromHere(d, bid, mode);
      }
    }
  });
})();

/* __V2391_RAIL_LAYOUT_ENGINE__ */
(function initV2391ResponsiveRailEngine() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  TELC.registerDefaults({
    studyDeskRailMode: 'auto',
    hothDeskRailMode: 'auto',
    settingsDeskRailMode: 'auto',
    settingsRailAutoHover: false
  });

  var PC_WIDE_BREAKPOINT = 960;
  var PC_CMD_BREAKPOINT = 1100;
  var lastWasWide = (window.innerWidth || 1280) >= PC_WIDE_BREAKPOINT;
  var lastWasCmdWide = (window.innerWidth || 1280) >= PC_CMD_BREAKPOINT;

  function isDesktopMode() {
    return document.documentElement.getAttribute('data-device') === 'desktop';
  }

  function resolveDeskRailMode(prefKey, optBp) {
    var st = TELC.state || {};
    var val = st[prefKey] || 'auto';
    if (val === 'expanded' || val === 'collapsed') return val;
    var bp = Number(optBp) || (prefKey === 'commandDeskRailMode' ? PC_CMD_BREAKPOINT : PC_WIDE_BREAKPOINT);
    var w = window.innerWidth || document.documentElement.clientWidth || 1280;
    return w >= bp ? 'expanded' : 'collapsed';
  }

  function toggleDeskRailMode(prefKey, optBp) {
    var st = TELC.state;
    if (!st) return 'expanded';
    var cur = resolveDeskRailMode(prefKey, optBp);
    var next = (cur === 'expanded') ? 'collapsed' : 'expanded';
    st[prefKey] = next;
    TELC.saveState(false, true);
    requestAnimationFrame(function () {
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    });
    return next;
  }

  /* Belt-and-suspenders guard: ensure #study-subbar buttons keep centered icon + hidden label spans */
  function healStudySubbarDom() {
    var bar = document.getElementById('study-subbar');
    if (!bar || !bar.hasAttribute('data-v2381-rail')) return;
    var ctrl = bar.querySelector('.v2381-rail-ctrl-row');
    if (ctrl && bar.firstElementChild !== ctrl) {
      bar.insertBefore(ctrl, bar.firstElementChild);
    }
    Array.prototype.forEach.call(bar.querySelectorAll('button[data-act="study-sub"]'), function (btn) {
      if (!btn.classList.contains('v2381-mod-btn')) {
        var isAct = btn.className.indexOf('is-active') !== -1 || (TELC.state && btn.getAttribute('data-sub') === TELC.state.studySubTab);
        btn.className = 'v2381-mod-btn' + (isAct ? ' is-active' : '');
      }
      if (!btn.querySelector('.v2381-mod-lbl')) {
        var raw = (btn.getAttribute('data-tip') || btn.textContent || '').trim();
        var sp = raw.indexOf(' ');
        var ico = (sp > 0 && sp <= 5) ? raw.slice(0, sp).trim() : '👩‍🏫';
        var txt = (sp > 0 && sp <= 5) ? raw.slice(sp + 1).trim() : (raw || 'AI Teacher');
        btn.setAttribute('data-tip', ico + ' ' + txt);
        btn.innerHTML = '<span class="v2381-mod-ico">' + TELC.kit.esc(ico) + '</span><span class="v2381-mod-lbl truncate">' + TELC.kit.esc(txt) + '</span>';
      }
    });
  }

  function syncActiveTabAttr() {
    var tab = (TELC.state && TELC.state.activeTab) || 'command';
    document.documentElement.setAttribute('data-active-tab', tab);
    healStudySubbarDom();
  }

  TELC.RailLayout = {
    resolve: resolveDeskRailMode,
    toggle: toggleDeskRailMode,
    syncActiveTabAttr: syncActiveTabAttr,
    healStudySubbarDom: healStudySubbarDom
  };

  /* Auto-detect screen size changes across the 960px PC split-screen threshold (3B) */
  var rTimer = null;
  window.addEventListener('resize', function () {
    if (rTimer) clearTimeout(rTimer);
    rTimer = setTimeout(function () {
      rTimer = null;
      if (!isDesktopMode() || !TELC.state) return;
      var wNow = window.innerWidth || 1280;
      var nowWide = wNow >= PC_WIDE_BREAKPOINT;
      var nowCmdWide = wNow >= PC_CMD_BREAKPOINT;
      var crossed = (nowWide !== lastWasWide);
      var crossedCmd = (nowCmdWide !== lastWasCmdWide);
      lastWasWide = nowWide;
      lastWasCmdWide = nowCmdWide;
      if (crossed) {
        TELC.state.studyDeskRailMode = 'auto';
        TELC.state.hothDeskRailMode = 'auto';
        TELC.state.settingsDeskRailMode = 'auto';
      }
      if (crossedCmd) {
        TELC.state.commandDeskRailMode = 'auto';
      }
      var tab = TELC.state.activeTab;
      if ((crossed && (tab === 'study' || tab === 'household' || tab === 'settings')) || (crossedCmd && tab === 'command')) {
        TELC.renderMain();
      }
    }, 110);
  }, { passive: true });

  /* Wrap renderMain & renderStudyStage so data-active-tab and rail healing always stay in sync */
  var prevRM = TELC.renderMain;
  TELC.renderMain = function () {
    syncActiveTabAttr();
    prevRM.apply(this, arguments);
    syncActiveTabAttr();
  };

  if (typeof TELC.renderStudyStage === 'function') {
    var prevRS = TELC.renderStudyStage;
    TELC.renderStudyStage = function () {
      prevRS.apply(this, arguments);
      syncActiveTabAttr();
    };
  }

  syncActiveTabAttr();
  setTimeout(syncActiveTabAttr, 50);
})();

/* __V2392_PC_FLOW_SIDEBAR_AND_SVG__ */
/* __V2394_FLOW_STATUS_AUTO_DEBRIEF__ */
/* __V2396_PC_FLOW_INLINE_GAP_AND_LEAN_TEACHER__ */
(function initV2392PcFlowSidebar() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    commandDeskRailMode: 'auto',
    commandRailAutoHover: false
  });

  var TEACHER_SVG = '<svg class="v2392-teacher-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">' +
    '<path d="M12 3L2.5 8l9.5 5 9.5-5L12 3z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>' +
    '<path d="M6.5 10.4v4.8c0 1.9 2.5 3.5 5.5 3.5s5.5-1.6 5.5-3.5v-4.8" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M20.5 8.5v5.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/>' +
    '<circle cx="20.5" cy="14.6" r="1.25" fill="currentColor"/>' +
  '</svg>';

  TELC.v2392TeacherSvg = TEACHER_SVG;

  /* Ephemeral PC Flow Sidebar UI & Auto-Check state — zero passive Cloud Sync dirtying! */
  var pcUi = TELC.v2392PcFlowUi = {
    coachAdviceOpen: false,
    teacherPopOpen: false,
    lastAdaptSig: '',
    debriefCheckedDay: ''
  };

  function isPhoneDevice() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function nowHm() {
    var n = new Date();
    return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }

  function getIco(name, fb) {
    return (TELC.icon ? TELC.icon(name) : fb);
  }

  function isStaticGoalOrSprintPill(txt) {
    if (!txt) return true;
    if (/AI TEACHER & PACE/i.test(txt)) return true;
    if (/^🎯/.test(txt) || /→\s*(?:A2|B1|B2|C1)\b/i.test(txt)) return true;
    if (/Balanced.*Sprint|4-Phase Sprint/i.test(txt)) return true;
    return false;
  }

  /* Parse renderCommandPaceStrip() cleanly: omit static Goal/Sprint pills (1B), extract telemetry pills, homework button & Pace Debrief */
  function extractPaceStripParts(paceStripHtml) {
    var out = { pills: [], buttons: [], adviceText: '', debriefHtml: '', debriefAct: '', debriefIsOpen: false };
    if (!paceStripHtml) return out;
    var tpl = document.createElement('template');
    tpl.innerHTML = String(paceStripHtml);

    var root = tpl.content.querySelector('.v228-pace-strip') || tpl.content;
    var topBar = root.firstElementChild || root;

    Array.prototype.slice.call(topBar.querySelectorAll('.tg')).forEach(function (tg) {
      var txt = (tg.textContent || '').trim();
      if (isStaticGoalOrSprintPill(txt)) return;
      out.pills.push(tg.outerHTML);
    });

    Array.prototype.slice.call(topBar.querySelectorAll('button[data-act]')).forEach(function (btn) {
      var act = btn.getAttribute('data-act') || '';
      var lbl = (btn.textContent || '').trim();
      if (/debrief/i.test(act) || /Pace Debrief|Hide Debrief/i.test(lbl)) {
        out.debriefAct = act;
        out.debriefIsOpen = /Hide/i.test(lbl);
        return;
      }
      if (act === 'v22-ai-adapt-plan') return;
      var clone = btn.cloneNode(true);
      var isPri = /\bbp\b|\bba\b/.test(clone.className || '');
      clone.className = (isPri ? 'bp' : 'bg') + ' sf-slim-act !px-2.5 flex-1';
      out.buttons.push(clone.outerHTML);
    });

    Array.prototype.slice.call(root.children).forEach(function (ch) {
      if (ch.tagName === 'P') {
        var t = (ch.textContent || '').replace(/\s+/g, ' ').trim();
        if (t) out.adviceText += (out.adviceText ? ' ' : '') + t;
      } else if (ch !== topBar && ch.tagName === 'DIV') {
        out.debriefHtml += ch.outerHTML;
      }
    });

    if (!out.adviceText) {
      Array.prototype.slice.call(root.querySelectorAll('p')).forEach(function (p) {
        if (p.closest('.sc') && out.debriefHtml) return;
        var t2 = (p.textContent || '').replace(/\s+/g, ' ').trim();
        if (t2) out.adviceText += (out.adviceText ? ' ' : '') + t2;
      });
    }

    return out;
  }

  function buildLivePaceDebriefFallback(d, sch, meta, tm) {
    var dayId = (d && d.id) || '';
    var met = (TELC.StudyTelemetry && typeof TELC.StudyTelemetry.getMetrics === 'function')
      ? TELC.StudyTelemetry.getMetrics(dayId)
      : null;
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 240);
    var loggedOut = met ? (Number(met.outMin) || 0) : 0;
    var loggedRep = met ? (Number(met.repMin) || 0) : 0;
    var loggedInp = met ? (Number(met.inpMin) || 0) : 0;
    var loggedTot = loggedOut + loggedRep + loggedInp;
    var vaultCnt = Number(tm && tm.vaultCnt) || 0;
    var daysLeft = (tm && typeof tm.daysLeft === 'number') ? tm.daysLeft : 18;

    var statusLine = '';
    if (meta && meta.isToday && meta.driftMin >= 45) {
      statusLine = 'Schedule is ' + meta.driftMin + 'm behind clock — use ⏩ Start Now (Fit before ' + esc(meta.studyCutoffHm || '18:15') + ') on your next block to compress gaps/breaks without touching Sanctuary.';
    } else if (targetTot > 0 && loggedTot < Math.round(targetTot * 0.35) && (new Date().getHours() >= 12) && meta && meta.isToday) {
      statusLine = 'Logged ' + loggedTot + '/' + targetTot + 'm so far today (' + Math.round((loggedTot / Math.max(1, targetTot)) * 100) + '%). Prioritize 1 timed Output block (60% weight) + top Vault repair.';
    } else {
      statusLine = 'Pacing is stable (' + loggedTot + '/' + targetTot + 'm logged • ' + (daysLeft >= 0 ? (daysLeft + 'd to exam') : 'C1 Runway') + '). Maintain your 60/25/15 Output/Repair/Input balance.';
    }

    return '<div class="space-y-1 text-[11px] text-slate-700 leading-relaxed">' +
      '<div class="flex flex-wrap items-center justify-between gap-1">' +
        '<strong class="text-slate-900">📊 Pace Debrief:</strong>' +
        '<span class="font-mono text-[10px] text-slate-500">Out ' + loggedOut + 'm • Rep ' + loggedRep + 'm • Inp ' + loggedInp + 'm' + (vaultCnt ? (' • Vault ' + vaultCnt) : '') + '</span>' +
      '</div>' +
      '<div>' + statusLine + '</div>' +
    '</div>';
  }

  function maybeAutoTriggerAdaptAndDebrief(d, meta, tm, parts) {
    if (!TELC.state || TELC.state.activeTab !== 'command' || !d || !tm || tm.isLifeOnly) return;
    var st = TELC.state;

    var ad = st.v22AiAdaptation;
    var datesNeedAdapt = Boolean(!ad || ad.start !== st.studyStartDate || ad.exam !== st.examDate);
    var adaptSig = String(st.studyStartDate || '') + '|' + String(st.examDate || '');
    if (datesNeedAdapt && pcUi.lastAdaptSig !== adaptSig && TELC.hasPersonalKey && TELC.hasPersonalKey() && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
      pcUi.lastAdaptSig = adaptSig;
      setTimeout(function () {
        if (typeof TELC.v22RunAiAdaptation === 'function' && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
          TELC.v22RunAiAdaptation();
        }
      }, 140);
    }

    if (parts && parts.debriefAct && !parts.debriefIsOpen && !parts.debriefHtml && pcUi.debriefCheckedDay !== d.id) {
      pcUi.debriefCheckedDay = d.id;
      var actFn = TELC.actions && TELC.actions[parts.debriefAct];
      if (typeof actFn === 'function') {
        setTimeout(function () {
          try { actFn(document.createElement('button')); } catch (e) {}
        }, 80);
      }
    }
  }

  function evaluateCoachUrgency(sch, meta, tm, parts) { /* __V2436_COACH_NO_CMD_DRIFT__ */ if (TELC.state && TELC.state.activeTab === 'command') { return { level: 'calm', urgent: false, critical: false, badge: '👩‍🏫 AI Teacher', reason: '' }; }
    if (!tm || tm.isLifeOnly) return '';
    var combined = ((tm.sprintFocus || '') + ' ' + ((parts && parts.adviceText) || '') + ' ' + ((parts && parts.debriefHtml) || '')).replace(/<[^>]+>/g, ' ');
    if (meta && meta.spillMin > 0) return 'critical';
    if (meta && meta.isToday && meta.driftMin >= 60) return 'critical';
    if (/behind pace|critical|urgent|immediately|overrun|deficit/i.test(combined) && ((meta && meta.isToday && meta.driftMin >= 25) || Number(tm.vaultCnt) >= 25)) {
      return 'critical';
    }
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 0);
    if (meta && meta.isToday && targetTot >= 90 && (new Date().getHours() >= 13)) {
      var met = (TELC.StudyTelemetry && TELC.getCurrentDayObj && TELC.StudyTelemetry.getMetrics)
        ? TELC.StudyTelemetry.getMetrics(TELC.getCurrentDayObj().id)
        : null;
      var logged = met ? ((Number(met.outMin) || 0) + (Number(met.repMin) || 0) + (Number(met.inpMin) || 0)) : 0;
      if (logged < Math.round(targetTot * 0.25)) return 'critical';
    }
    if ((meta && meta.isToday && meta.driftMin >= 25) || (tm.sug && tm.sug.weight >= 10) || Number(tm.vaultCnt) >= 25 || /behind|shift your focus|weakness/i.test(combined)) {
      return 'important';
    }
    return '';
  }

  function buildCompactTeacherCardBody(d, sch, meta, tm, inPopover) {
    if (!tm || (tm.coachQuiet && !tm.isLifeOnly)) return { html: '', urgency: '' };
    if (tm.isLifeOnly) {
      return {
        urgency: '',
        html: '<div class="sc !p-2.5 space-y-2 text-xs">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<span class="tg bg-emerald-600 text-white">🌿 365-Day Life Mode</span>' +
          '</div>' +
          '<p class="text-[11px] text-slate-600 leading-snug">' + esc(tm.lifeNote) + '</p>' +
        '</div>'
      };
    }

    var parts = extractPaceStripParts(tm.paceStripHtml);
    maybeAutoTriggerAdaptAndDebrief(d, meta, tm, parts);
    var urgency = evaluateCoachUrgency(sch, meta, tm, parts);

    var sug = tm.sug;
    var sugCard = !sug ? '' :
      '<div class="p-2 rounded-xl bg-amber-50/90 border border-amber-300 space-y-1.5 text-[11px]">' +
        '<div class="flex items-start justify-between gap-1">' +
          '<div class="font-extrabold text-amber-950 leading-tight">🎯 Weakness: ' + esc(sug.cat) + ' (' + sug.weight + '×)</div>' +
          '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="text-slate-400 hover:text-slate-700 font-black px-1 leading-none" title="Dismiss">&times;</button>' +
        '</div>' +
        '<div class="text-[10.5px] text-slate-700 leading-snug">' +
          (sug.fitsToday
            ? ('~' + sug.todayFree + 'm open &lt;' + esc(sug.cutoffHm) + ' &bull; Slot ' + sug.dur + 'm ' + esc(sug.subName) + '?')
            : ('Pre-' + esc(sug.cutoffHm) + ' tight (~' + sug.todayFree + 'm) &bull; Swap 0m in-place?')) +
        '</div>' +
        '<div class="flex flex-wrap gap-1">' +
          (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-toggle !px-2 flex-1">🔄 Swap 0m</button>' : '') +
          (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-toggle !px-2 flex-1">' + (sug.fitsToday ? ('✅ +' + sug.dur + 'm Today') : ('✅ ' + esc(sug.altDay.id))) + '</button>' : '') +
        '</div>' +
      '</div>';

    var showAdvice = inPopover || Boolean(pcUi.coachAdviceOpen);
    var exclBadge = urgency === 'critical'
      ? '<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-black leading-none shadow-sm shrink-0" title="Critical Pace / Drift Alert">!</span>'
      : (urgency === 'important'
          ? '<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black leading-none shadow-sm shrink-0" title="Important Coach &amp; Pace Note">!</span>'
          : '');

    var debriefSectionHtml = parts.debriefHtml
      ? '<div class="pt-1.5 border-t border-slate-200/80">' + parts.debriefHtml + '</div>'
      : '<div class="pt-1.5 border-t border-slate-200/80">' + buildLivePaceDebriefFallback(d, sch, meta, tm) + '</div>';

    /* 1B: Lean live telemetry pills only (Balanced 4-Phase Sprint & A2-B1->C1 pills omitted!) */
    var html = '<div class="sc !p-2.5 space-y-2 text-xs">' +
      sugCard +
      (parts.pills.length ? '<div class="flex flex-wrap gap-1">' + parts.pills.join('') + '</div>' : '') +
      (parts.buttons.length ? '<div class="flex flex-wrap gap-1">' + parts.buttons.join('') + '</div>' : '') +
      (inPopover
        ? ''
        : '<button type="button" data-act="v2392-tog-coach-advice" class="w-full inline-flex items-center gap-1.5 text-left text-[11px] font-extrabold ' + (urgency === 'critical' ? 'text-rose-700' : 'text-indigo-700') + ' hover:underline pt-0.5">' +
            '<span>' + (showAdvice ? '▲ Hide Coach Advice' : '▾ Read Coach Advice') + '</span>' +
            exclBadge +
          '</button>') +
      (showAdvice
        ? '<div class="p-2 rounded-lg bg-white/85 border ' + (urgency === 'critical' ? 'border-rose-300' : 'border-slate-200/80') + ' space-y-2 text-[11px] text-slate-700 leading-relaxed">' +
            (tm.sprintFocus ? '<div><strong class="text-indigo-950">Sprint Focus:</strong> ' + esc(tm.sprintFocus) + '</div>' : '') +
            (parts.adviceText ? '<div><strong class="text-slate-900">Coach Advice:</strong> ' + esc(parts.adviceText) + '</div>' : '') +
            debriefSectionHtml +
            '<div class="flex justify-end pt-1 border-t border-slate-100">' +
              '<button type="button" data-act="v22-ai-adapt-plan" class="text-[10px] font-extrabold text-indigo-700 hover:underline">' + (tm.busyAdapt ? '⏳ Adapting…' : '🔄 Re-check Dates &amp; Pace') + '</button>' +
            '</div>' +
          '</div>'
        : '') +
    '</div>';

    return { html: html, urgency: urgency };
  }

  /* PC Floating Side Popover: ONLY for Quick-Add Forms (+Break/+Appt/+Task) & Minimised 54px Teacher Icon (ZERO Gap popup!) */
  function buildFloatingSidePopoverHtml(d, sch, meta, drawerHtml, tm, collapsed) {
    if (drawerHtml) {
      return '<div id="v2392-pc-flow-popover" class="v2392-pc-side-popover" role="dialog" aria-label="Quick Schedule Form">' +
        drawerHtml +
      '</div>';
    }
    if (collapsed && pcUi.teacherPopOpen && tm) {
      return '<div id="v2392-pc-flow-popover" class="v2392-pc-side-popover space-y-2 text-xs" style="width:min(380px, calc(100vw - 120px));" role="dialog" aria-label="AI Teacher &amp; Pace">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5 font-extrabold text-slate-900">' + TEACHER_SVG + '<span>AI Teacher &amp; Pace</span></div>' +
          '<button type="button" data-act="v2392-close-teacher-pop" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        buildCompactTeacherCardBody(d, sch, meta, tm, true).html +
      '</div>';
    }
    return '';
  }

  TELC.v2392TransformCommandPc = function (html) {
    if (isPhoneDevice()) return html;
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = html;

      var oldFlow = tpl.content.querySelector('#v2353-flow-card') || tpl.content.querySelector('#v234-sticky-flow');
      if (oldFlow && oldFlow.parentNode) {
        oldFlow.parentNode.removeChild(oldFlow);
      }

      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      var sch = (TELC.DaySolver && d) ? (TELC.DaySolver.getLastSolved(d.id) || TELC.DaySolver.solve(d)) : null;
      var meta = (sch && sch.meta) || {
        isToday: true, gapMin: 10, studyCutoffHm: '18:15', bedHm: '22:15', endOfDayLabel: '22:15',
        spillMin: 0, driftMin: 0, firstPending: null, hasAnyOverride: false,
        preDinnerFreeMin: 0, freedTodayMin: 0, isPostExam: false, isCareerMode: false
      };

      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('commandDeskRailMode', 1100) : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(TELC.state && TELC.state.commandRailAutoHover);

      var drawerHtml = (TELC.DaySolver && typeof TELC.DaySolver.renderQuickAddDrawer === 'function')
        ? (TELC.DaySolver.renderQuickAddDrawer() || '')
        : '';
      var tm = (typeof TELC.v238GetTeacherHubModel === 'function')
        ? TELC.v238GetTeacherHubModel(d ? d.id : '')
        : null;

      var clockStr = nowHm();
      var freeCapMin = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
      var showFree = Boolean((!d || !d.isLifeOnly || meta.isPostExam || meta.isCareerMode) && freeCapMin >= 15);

      var statusTip = clockStr + ' • ' +
        (!meta.firstPending ? 'All Complete' : (meta.isToday && meta.driftMin > 10 ? (meta.driftMin + 'm Behind (Next ' + meta.firstPending.startHm + ')') : ('On Track (Next ' + meta.firstPending.startHm + ')'))) +
        (showFree ? (' • +' + freeCapMin + 'm Free') : '') +
        ' • Wall ' + meta.studyCutoffHm + ' • Sleep ' + meta.endOfDayLabel;

      /* Distinctly Colored Status Pills for PC Status Box */
      var driftPill = !meta.firstPending
        ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ All Done</span>'
        : meta.isToday
          ? (meta.driftMin > 10
              ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">⏳ ' + meta.driftMin + 'm Behind</span>'
              : meta.driftMin < -15
                ? '<span class="tg bg-indigo-100 text-indigo-800 border border-indigo-200">⚡ ' + Math.abs(meta.driftMin) + 'm Ahead</span>'
                : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ On Track</span>')
          : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200">🗓️ Planned</span>';

      var nextPill = meta.firstPending
        ? '<span class="tg v2396-pill-next" title="Next scheduled block start time">Next ' + esc(meta.firstPending.startHm) + '</span>'
        : '';

      var dinnerWallPill = '<span class="tg v2396-pill-wall" title="Protected Evening Family Sanctuary">🍽️ ' + esc(meta.studyCutoffHm) + '</span>';
      var sleepTargetPill = meta.spillMin > 0
        ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300" title="Schedule spills past target sleep">⚠️ +' + meta.spillMin + 'm &gt;' + esc(meta.bedHm) + '</span>'
        : '<span class="tg v2396-pill-sleep" title="Target End-of-Day / Sleep">🌙 ' + esc(meta.endOfDayLabel) + '</span>';

      var miniTone = !meta.firstPending
        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
        : (meta.spillMin > 0
            ? 'bg-rose-100 text-rose-900 border-rose-300'
            : (meta.isToday && meta.driftMin > 10
                ? 'bg-amber-100 text-amber-950 border-amber-300'
                : 'bg-emerald-100 text-emerald-900 border-emerald-300'));
      var miniSym = !meta.firstPending ? '✓' : (meta.spillMin > 0 ? '⚠️' : (meta.isToday && meta.driftMin > 10 ? '⏳' : '🟢'));

      var activeQaMode = '';
      if (drawerHtml) {
        if (/Buffer Break/i.test(drawerHtml)) activeQaMode = 'break';
        else if (/Appointment|Hard Anchor/i.test(drawerHtml)) activeQaMode = 'appt';
        else activeQaMode = 'task';
      }

      var icoCoffee = getIco('coffee', '☕');
      var icoAppt = getIco('plusCal', '📅');
      var icoTask = getIco('plusChk', '✅');
      var teacherRender = (!tm || (tm.coachQuiet && !tm.isLifeOnly))
        ? { html: '', urgency: '' }
        : buildCompactTeacherCardBody(d, sch, meta, tm, false);
      var hasTeacherDot = Boolean((tm && tm.sug) || teacherRender.urgency);

      /* Inline 0m–20m Gap Segmented Bar (1A + 3A) + Minimised 54px 1-Click Cycle Button (2A) */
      var inlineGapHtml =
        '<button type="button" data-act="v2396-cycle-gap" data-tip="↔ Transition Gap: ' + meta.gapMin + 'm (Click to cycle 0m → 20m)" aria-label="Cycle Transition Gap" class="v2392-rail-only-mini v2381-mod-btn">' +
          '<span class="v2381-mod-ico v2396-gap-mini-ico font-mono">↔' + meta.gapMin + '</span>' +
        '</button>' +
        '<div class="v2392-rail-only-exp v2396-gap-bar" title="Breathing room inserted automatically between movable schedule cards.">' +
          '<span class="text-[11px] font-extrabold text-slate-700 pl-1 shrink-0">↔ Gap</span>' +
          '<div class="flex items-center gap-0.5">' +
            [0, 5, 10, 15, 20].map(function (g) {
              var on = (Number(meta.gapMin) === g);
              return '<button type="button" data-act="v238-pick-gap" data-gap="' + g + '" class="v2396-gap-seg font-mono' + (on ? ' is-active' : '') + '">' + g + 'm</button>';
            }).join('') +
          '</div>' +
        '</div>';

      var railHtml =
        '<aside id="v2392-pc-flow-rail" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Flow &amp; AI Teacher Sidebar" class="cd !p-2 flex flex-col gap-1 ' + (meta.spillMin > 0 ? '!border-rose-300' : '') + '">' +
          /* Top Controls Row */
          '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">⏱️ Flow &amp; Coach</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v2392-cmd-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Flow Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v2392-cmd-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Flow Sidebar Open (272px)' : 'Minimise to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +

          /* Minimised 54px Clock + Status Icon */
          '<div class="v2392-rail-only-mini flex flex-col items-center gap-1 py-0.5" data-tip="' + esc(statusTip) + '">' +
            '<span id="sched-live-clock-pc-mini" class="font-mono text-[10.5px] font-black text-slate-900 leading-none tabular-nums">' + esc(clockStr) + '</span>' +
            '<span class="w-8 h-7 rounded-lg border flex items-center justify-center text-xs ' + miniTone + '">' + miniSym + '</span>' +
          '</div>' +

          /* Expanded PC 4-Row Centered Status Stack:
             Row 1 (Top): Big Bold Clock (No Parentheses)
             Row 2 (Middle): [⏳ Behind] (Amber) + [Next HH:MM] (Sky Blue)
             Row 3 (Middle): [🍽️ 18:15] (Emerald) + [🌙 22:15] (Indigo)
             Row 4 (Bottom Middle): [🟢 +117m Free] (Vibrant Emerald) */
          '<div class="v2392-rail-only-exp sc !p-2.5 space-y-2 text-xs">' +
            '<div class="text-center pt-0.5">' +
              '<span id="sched-live-clock" class="v2396-pc-big-clock font-mono text-slate-900">' + esc(clockStr) + '</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-center gap-1.5">' +
              driftPill +
              nextPill +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-center gap-2">' +
              dinnerWallPill +
              sleepTargetPill +
            '</div>' +
            (showFree
              ? '<div class="flex items-center justify-center pt-1.5 border-t border-slate-200/70">' +
                  '<span class="tg bg-emerald-600 text-white shadow-sm" title="Unscheduled capacity before ' + esc(meta.studyCutoffHm) + '">🟢 +' + freeCapMin + 'm Free</span>' +
                '</div>'
              : '') +
          '</div>' +

          /* Quick Schedule Actions + Inline Segmented Gap Bar */
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<div class="v2381-grp-hdr">+ QUICK SCHEDULE</div>' +
          '<button type="button" data-act="v227-qa-open" data-mode="break" data-tip="☕ + Add Buffer Break (10/15/25m)" aria-label="Add Break" class="v2381-mod-btn' + (activeQaMode === 'break' ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico text-sky-700">' + icoCoffee + '</span>' +
            '<span class="v2381-mod-lbl truncate">+ Add Break</span>' +
          '</button>' +
          '<button type="button" data-act="v227-qa-open" data-mode="appt" data-tip="📅 + Add Fixed Appointment (Hard Anchor)" aria-label="Add Appointment" class="v2381-mod-btn' + (activeQaMode === 'appt' ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico text-rose-600">' + icoAppt + '</span>' +
            '<span class="v2381-mod-lbl truncate">+ Add Appointment</span>' +
          '</button>' +
          '<button type="button" data-act="v227-qa-open" data-mode="task" data-tip="✅ + Add Floating Task" aria-label="Add Task" class="v2381-mod-btn' + (activeQaMode === 'task' ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico text-indigo-600">' + icoTask + '</span>' +
            '<span class="v2381-mod-lbl truncate">+ Add Task</span>' +
          '</button>' +
          inlineGapHtml +
          (meta.hasAnyOverride
            ? '<button type="button" data-act="sched-reset-times" data-tip="↺ Reset Time &amp; Gap Overrides" aria-label="Reset Times" class="v2381-mod-btn !text-rose-700">' +
                '<span class="v2381-mod-ico font-black">↺</span>' +
                '<span class="v2381-mod-lbl truncate">Reset Times</span>' +
              '</button>'
            : '') +

          /* AI Teacher & Pace */
          (!teacherRender.html ? '' :
            '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
            '<div class="v2381-grp-hdr">🎓 AI TEACHER &amp; PACE</div>' +
            '<button type="button" data-act="v2392-tog-teacher-pop" data-tip="🎓 AI Teacher' + (teacherRender.urgency ? ' (!)' : '') + ': ' + esc(tm.oneLine || 'Pace & Weakness Coach') + '" aria-label="AI Teacher &amp; Pace" class="v2392-rail-only-mini v2381-mod-btn' + (pcUi.teacherPopOpen ? ' is-active' : '') + '">' +
              '<span class="v2381-mod-ico">' + TEACHER_SVG + '</span>' +
              (hasTeacherDot ? '<span class="v2381-vault-dot ' + (teacherRender.urgency === 'critical' ? '!bg-rose-600' : '!bg-amber-500') + '" aria-hidden="true"></span>' : '') +
            '</button>' +
            '<div class="v2392-rail-only-exp">' +
              teacherRender.html +
            '</div>') +
        '</aside>';

      var popoverHtml = buildFloatingSidePopoverHtml(d, sch, meta, drawerHtml, tm, collapsed);

      return '<div id="cmd-pc-workspace" data-desk-rail="' + deskMode + '">' +
        '<div id="cmd-pc-rail-slot">' +
          railHtml +
          '<div id="v2392-pc-flow-popover-host">' + popoverHtml + '</div>' +
        '</div>' +
        '<div id="cmd-pc-stage" class="space-y-3 min-w-0">' + tpl.innerHTML + '</div>' +
      '</div>';
    } catch (err) {
      console.warn('[v2396-pc-flow-rail]', err);
      return html;
    }
  };

  function hideRailTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  document.addEventListener('pointerover', function (ev) {
    if (isPhoneDevice() || !TELC.state || TELC.state.activeTab !== 'command') return;
    var eff = TELC.RailLayout ? TELC.RailLayout.resolve('commandDeskRailMode', 1100) : 'expanded';
    if (eff !== 'collapsed' || TELC.state.commandRailAutoHover) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('#v2392-pc-flow-rail [data-tip]') : null;
    if (!target) return;
    var tip = document.getElementById('v2381-rail-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v2381-rail-tip';
      tip.className = 'hidden no-print';
      document.body.appendChild(tip);
    }
    var rect = target.getBoundingClientRect();
    tip.textContent = target.getAttribute('data-tip') || '';
    tip.style.left = Math.round(rect.right + 10) + 'px';
    tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
    tip.classList.remove('hidden');
  });

  document.addEventListener('pointerout', function (ev) {
    var target = ev.target && ev.target.closest ? ev.target.closest('#v2392-pc-flow-rail [data-tip]') : null;
    if (target) hideRailTip();
  });

  document.addEventListener('pointerdown', function (ev) {
    if (isPhoneDevice() || !TELC.state || TELC.state.activeTab !== 'command') return;
    var inSlot = ev.target && ev.target.closest ? ev.target.closest('#cmd-pc-rail-slot') : null;
    if (inSlot) return;
    if (pcUi.teacherPopOpen) {
      pcUi.teacherPopOpen = false;
      var popHost = document.getElementById('v2392-pc-flow-popover-host');
      if (popHost) popHost.innerHTML = '';
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || isPhoneDevice() || !TELC.state || TELC.state.activeTab !== 'command') return;
    if (pcUi.teacherPopOpen) {
      pcUi.teacherPopOpen = false;
      TELC.renderMain();
    } else if (document.querySelector('#v2392-pc-flow-popover [data-act="v227-qa-close"]') && TELC.actions['v227-qa-close']) {
      TELC.actions['v227-qa-close']();
    }
  });

  document.addEventListener('click', function (ev) {
    if (isPhoneDevice()) return;
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'v227-qa-open' || act === 'v227-edit-card') {
      pcUi.teacherPopOpen = false;
      if (TELC.flowUi) TELC.flowUi.gapOpen = false;
      setTimeout(function () {
        var inp = document.getElementById('v227-qa-title');
        if (inp) inp.focus();
      }, 20);
    }
  }, true);

  setInterval(function () {
    if (document.visibilityState === 'hidden') return;
    var pcMini = document.getElementById('sched-live-clock-pc-mini');
    if (pcMini) pcMini.textContent = nowHm();
  }, 10000);

  TELC.registerActions({
    'v2392-cmd-desk-rail': function () {
      hideRailTip();
      pcUi.teacherPopOpen = false;
      if (TELC.RailLayout) TELC.RailLayout.toggle('commandDeskRailMode', 1100);
      TELC.renderMain();
    },
    'v2392-cmd-autohover': function () {
      hideRailTip();
      TELC.state.commandRailAutoHover = !TELC.state.commandRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.commandRailAutoHover ? '⚡ Flow Sidebar Auto-Hover: ON' : '💬 Flow Sidebar Auto-Hover: OFF',
        TELC.state.commandRailAutoHover ? 'Hover the 54px Flow rail to glide open full controls.' : 'Stays 54px compact with floating icon tooltips & popovers.',
        false
      );
    },
    'v2396-cycle-gap': function () {
      hideRailTip();
      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (!d) return;
      var sch = (TELC.DaySolver && (TELC.DaySolver.getLastSolved(d.id) || TELC.DaySolver.solve(d))) || null;
      var curG = (sch && sch.meta && typeof sch.meta.gapMin === 'number') ? sch.meta.gapMin : 10;
      var steps = [0, 5, 10, 15, 20];
      var nextG = steps[(steps.indexOf(curG) + 1) % steps.length];
      TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {};
      TELC.state.dayTransitionMin[d.id] = nextG;
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('↔ Transition Gap: ' + nextG + 'm', nextG === 0 ? 'Back-to-back blocks (0m gap).' : (nextG + 'm breathing room between movable schedule cards.'), false);
    },
    'v2392-tog-coach-advice': function () {
      pcUi.coachAdviceOpen = !pcUi.coachAdviceOpen;
      TELC.renderMain();
    },
    'v2392-tog-teacher-pop': function () {
      hideRailTip();
      if (TELC.flowUi) TELC.flowUi.gapOpen = false;
      pcUi.teacherPopOpen = !pcUi.teacherPopOpen;
      TELC.renderMain();
    },
    'v2392-close-teacher-pop': function () {
      pcUi.teacherPopOpen = false;
      TELC.renderMain();
    }
  });
})();

/* __V240_MP1_UNIVERSAL_RAIL_AND_EXERCISE__ */
(function initV240UniversalSidebarAndExercise() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.v240SidebarTabs = TELC.v240SidebarTabs || {};
  TELC.v240SidebarTabs.exercise = 1;

  TELC.registerDefaults({
    faithDeskRailMode: 'auto',
    faithRailAutoHover: false,
    phoneFaithRailMode: 'icons',
    exDeskRailMode: 'auto',
    exRailAutoHover: false,
    phoneExRailMode: 'icons',
    famDeskRailMode: 'auto',
    famRailAutoHover: false,
    phoneFamRailMode: 'icons',
    tripsDeskRailMode: 'auto',
    tripsRailAutoHover: false,
    phoneTripsRailMode: 'icons',
    phoneCmdRailMode: 'hidden'
  });

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  /* 1. Shared Snug Fit-Content Phone Slide-Over Drawer Builder */
  TELC.v240BuildPhoneDrawerHtml = function (cfg) {
    var phMode = cfg.phMode === 'hidden' ? 'hidden' : 'icons';
    return '<div class="v2381-ph-drawer-ov no-print" role="dialog" aria-modal="true" aria-label="' + esc(cfg.title || 'Module Navigation') + '">' +
      '<div class="v2381-ph-drawer-bg" data-act="' + esc(cfg.closeAct) + '"></div>' +
      '<aside class="v2381-ph-drawer-panel">' +
        '<div class="p-3 bg-slate-900 text-white flex items-center justify-between gap-2">' +
          '<span class="text-xs font-extrabold truncate">' + esc(cfg.title || 'Navigation') + '</span>' +
          '<button type="button" data-act="' + esc(cfg.closeAct) + '" class="bg !bg-slate-800 !text-white !border-slate-700 !py-0.5 !px-2 !text-xs font-black">&times;</button>' +
        '</div>' +
        '<div class="flex-1 overflow-y-auto p-2.5 space-y-1">' +
          (cfg.bodyHtml || '') +
        '</div>' +
        '<div class="p-2.5 border-t border-slate-200/80 flex items-center justify-between gap-1.5 text-[11px]">' +
          '<span class="font-bold text-slate-500">Sidebar:</span>' +
          '<div class="flex gap-1">' +
            '<button type="button" data-act="' + esc(cfg.setRailAct) + '" data-mode="icons" class="' + (phMode === 'icons' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Dock Icons</button>' +
            '<button type="button" data-act="' + esc(cfg.setRailAct) + '" data-mode="hidden" class="' + (phMode === 'hidden' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Full-Width</button>' +
          '</div>' +
        '</div>' +
      '</aside>' +
    '</div>';
  };

  /* 2. Universal Floating Tooltips for ANY Collapsed 54px Desktop .v240-rail (when Auto-Hover is OFF) */
  function hideUniversalTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  document.addEventListener('pointerover', function (ev) {
    if (isPhone()) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('.v240-ws[data-desk-rail="collapsed"] .v240-rail[data-auto-hover="0"] [data-tip]') : null;
    if (!target) return;
    var tip = document.getElementById('v2381-rail-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v2381-rail-tip';
      tip.className = 'hidden no-print';
      document.body.appendChild(tip);
    }
    var rect = target.getBoundingClientRect();
    tip.textContent = target.getAttribute('data-tip') || '';
    tip.style.left = Math.round(rect.right + 10) + 'px';
    tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
    tip.classList.remove('hidden');
  });

  document.addEventListener('pointerout', function (ev) {
    var target = ev.target && ev.target.closest ? ev.target.closest('.v240-ws .v240-rail [data-tip]') : null;
    if (target) hideUniversalTip();
  });

  /* Reset v24.0 desktop rails to 'auto' when crossing the 960px split-screen window threshold */
  var lastWide960 = (window.innerWidth || 1280) >= 960;
  window.addEventListener('resize', function () {
    if (isPhone() || !TELC.state) return;
    var nowWide = (window.innerWidth || 1280) >= 960;
    if (nowWide !== lastWide960) {
      lastWide960 = nowWide;
      TELC.state.faithDeskRailMode = 'auto';
      TELC.state.exDeskRailMode = 'auto';
      TELC.state.famDeskRailMode = 'auto';
      TELC.state.tripsDeskRailMode = 'auto';
      var tb = TELC.state.activeTab;
      if (tb === 'faith' || tb === 'exercise' || tb === 'family' || tb === 'trips') {
        TELC.renderMain();
      }
    }
  }, { passive: true });

  /* =====================================================================
     3. EXERCISE UNIFIED COLLAPSIBLE SIDEBAR (PC & 3-STATE MOBILE)
     - Moves top workout mode card (image_1740bb.png) into the sidebar
     ===================================================================== */
  var exUi = { phoneDrawerOpen: false };
  var EX_MODE_META = [
    ['Crosstrainer + Power Tower',   45, 'Cardio + Strength',  '🔥', 'Cross + Tower (45m)'],
    ['Power Tower Strength',         45, 'Upper Body & Core',  '💪', 'Power Tower (45m)'],
    ['Family Walk / Bike',           40, 'Outdoor Recovery',   '🚲', 'Family Walk (40m)'],
    ['Light Mobility / Crosstrainer',25, 'Rough-Night Reset',  '🌿', 'Light Mobility (25m)']
  ];

  function serializeDataAttrsOnly(el, fallback) {
    if (!el || !el.attributes) return fallback || '';
    var out = [];
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a && a.name.indexOf('data-') === 0) {
        out.push(a.name + '="' + esc(a.value) + '"');
      }
    }
    return out.length ? out.join(' ') : (fallback || '');
  }

  if (TELC.views && typeof TELC.views.exercise === 'function' && !TELC.views.exercise._v240ExSidebar) {
    var prevExView = TELC.views.exercise;
    var wrappedExView = function () {
      var rawHtml = prevExView.apply(this, arguments);
      try {
        var tpl = document.createElement('template');
        tpl.innerHTML = rawHtml;

        var modeEl = tpl.content.querySelector('[data-act="ex-mode"], [data-v235-ex-mode]');
        var heroSec = modeEl ? modeEl.closest('section, .cd') : null;
        if (!heroSec) return rawHtml;

        /* Extract live stats badge, active workout title/subtitle, timer & log buttons */
        var tgEl = heroSec.querySelector('.tg');
        var badgeTxt = tgEl ? (tgEl.textContent || '').trim() : '💪 42yo Dad Longevity';
        var titleEl = heroSec.querySelector('h2, h3');
        var activeTitle = titleEl ? (titleEl.textContent || '').trim() : 'Crosstrainer + Power Tower (45m)';
        var descEl = heroSec.querySelector('p');
        var activeDesc = descEl ? (descEl.textContent || '').trim() : '';

        var timerBtn = heroSec.querySelector('button[data-act="start-timer"]');
        var timerAttrs = serializeDataAttrsOnly(timerBtn, 'data-act="start-timer" data-dur="45" data-lbl="Exercise"');
        var timerLbl = timerBtn ? (timerBtn.textContent || '').trim() : '▶ 45m Timer';

        var logBtn = Array.prototype.slice.call(heroSec.querySelectorAll('button[data-act]')).filter(function (b) {
          var a = b.getAttribute('data-act');
          return a && a !== 'start-timer' && a !== 'ex-mode';
        })[0] || null;
        var logAttrs = serializeDataAttrsOnly(logBtn, 'data-act="toggle-habit" data-hk="fitness"');
        var logLbl = logBtn ? (logBtn.textContent || '').trim() : '✓ Log Workout';
        var isLogged = Boolean(logBtn && (/bg-emerald|\bbp\b/.test(logBtn.className || '') || /Logged|Done|Complete/i.test(logLbl) && !/Log Workout|Mark/i.test(logLbl)));

        var dObj = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || null;
        var dCfg = (dObj && TELC.getDayConfig) ? TELC.getDayConfig(dObj) : {};
        var curModeName = dCfg.exerciseMode || '';
        if (!curModeName) {
          EX_MODE_META.forEach(function (m) {
            if (activeTitle.indexOf(m[0]) === 0) curModeName = m[0];
          });
        }
        if (!curModeName) curModeName = EX_MODE_META[0][0];
        var curMeta = EX_MODE_META.filter(function (m) { return m[0] === curModeName; })[0] || EX_MODE_META[0];

        /* Remove bulky top hero card from stage */
        heroSec.parentNode.removeChild(heroSec);

        var st = TELC.state;
        var ph = isPhone();
        var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('exDeskRailMode') : 'expanded';
        var collapsed = (deskMode === 'collapsed');
        var autoHover = Boolean(st.exRailAutoHover);
        var phMode = st.phoneExRailMode === 'hidden' ? 'hidden' : 'icons';

        var dateWidget = (typeof TELC.renderSidebarLifeDateWidget === 'function')
          ? TELC.renderSidebarLifeDateWidget()
          : '';

        var sidebarBody =
          /* Mini-Rail Timer & Log Quick Icons */
          '<button type="button" ' + timerAttrs + ' data-tip="' + esc(timerLbl + ' (' + activeTitle + ')') + '" aria-label="' + esc(timerLbl) + '" class="v240-only-mini v2381-mod-btn">' +
            '<span class="v2381-mod-ico text-indigo-600">▶</span>' +
          '</button>' +
          '<button type="button" ' + logAttrs + ' data-tip="' + esc(logLbl) + '" aria-label="' + esc(logLbl) + '" class="v240-only-mini v2381-mod-btn' + (isLogged ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico">' + (isLogged ? '✅' : '✓') + '</span>' +
          '</button>' +

          /* Expanded Longevity Stats & Quick Session Controls */
          '<div class="v240-only-exp sc !p-2.5 space-y-2 text-xs">' +
            '<div class="tg bg-rose-100 text-rose-900 border border-rose-200 w-full justify-center text-center truncate">' + esc(badgeTxt) + '</div>' +
            '<div class="flex gap-1.5">' +
              '<button type="button" ' + timerAttrs + ' class="bp sf-slim-act flex-1">' + esc(timerLbl) + '</button>' +
              '<button type="button" ' + logAttrs + ' class="' + (isLogged ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act flex-1">' + esc(logLbl) + '</button>' +
            '</div>' +
          '</div>' +

          /* 4 Workout Modes */
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<div class="v2381-grp-hdr">🏋️ WORKOUT MODES</div>' +
          EX_MODE_META.map(function (m) {
            var on = (m[0] === curModeName);
            var tip = m[3] + ' ' + m[0] + ' (' + m[1] + 'm • ' + m[2] + ')';
            return '<button type="button" data-act="ex-mode" data-mode="' + esc(m[0]) + '" data-min="' + m[1] + '" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '" class="v2381-mod-btn' + (on ? ' is-active' : '') + '">' +
              '<span class="v2381-mod-ico">' + m[3] + '</span>' +
              '<span class="v2381-mod-lbl truncate">' + esc(m[4]) + '</span>' +
            '</button>';
          }).join('') +
          dateWidget;

        var railInner = ph
          ? '<button type="button" data-act="v240-ex-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Exercise Sidebar">&raquo;</button>' +
            sidebarBody +
            '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
            '<button type="button" data-act="v240-ex-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>'
          : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
              '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">💪 Exercise</span>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                (collapsed
                  ? '<button type="button" data-act="v240-ex-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                  : '') +
                '<button type="button" data-act="v240-ex-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
              '</div>' +
            '</div>' +
            sidebarBody;

        var phoneDrawerHtml = (ph && exUi.phoneDrawerOpen)
          ? TELC.v240BuildPhoneDrawerHtml({
              title: '💪 Exercise & Longevity',
              phMode: phMode,
              closeAct: 'v240-ex-close-drawer',
              setRailAct: 'v240-ex-phone-rail',
              bodyHtml: sidebarBody
            })
          : '';

        var phLeftToggle = !ph ? '' : (phMode === 'hidden'
          ? '<button type="button" data-act="v240-ex-open-drawer" class="bd sf-slim-act !px-2" title="Open Exercise Sidebar">☰ ' + curMeta[3] + '</button>' +
            '<button type="button" data-act="v240-ex-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
          : '<button type="button" data-act="v240-ex-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

        var topHdrHtml = ph
          ? '<div id="v240-ex-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs">' +
              '<div class="flex items-center gap-1.5 min-w-0">' +
                phLeftToggle +
                '<span class="font-extrabold text-slate-900 truncate">' + esc(activeTitle) + '</span>' +
              '</div>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                '<button type="button" ' + timerAttrs + ' class="bp sf-slim-act !px-2">▶</button>' +
                '<button type="button" ' + logAttrs + ' class="' + (isLogged ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-2">' + (isLogged ? '✓' : 'Log') + '</button>' +
              '</div>' +
            '</div>'
          : '<div id="v240-ex-hdr" class="v240-top-hdr cd !py-2.5 !px-3.5 flex flex-wrap items-center justify-between gap-2 text-xs !border-rose-200 bg-gradient-to-r from-rose-50/60 via-white to-slate-50/50">' +
              '<div class="min-w-0">' +
                '<div class="flex flex-wrap items-center gap-2">' +
                  '<h1 class="text-sm sm:text-base font-extrabold text-slate-900">' + esc(curMeta[3] + ' ' + activeTitle) + '</h1>' +
                  '<span class="tg bg-rose-100 text-rose-900 border border-rose-200">' + esc(curMeta[2]) + '</span>' +
                '</div>' +
                (activeDesc ? '<div class="text-[11px] text-slate-500 mt-0.5">' + esc(activeDesc) + '</div>' : '') +
              '</div>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<button type="button" ' + timerAttrs + ' class="bp sf-slim-act !px-3">' + esc(timerLbl) + '</button>' +
                '<button type="button" ' + logAttrs + ' class="' + (isLogged ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-3">' + esc(logLbl) + '</button>' +
              '</div>' +
            '</div>';

        return '<div id="v240-ex-drawer-host">' + phoneDrawerHtml + '</div>' +
          '<div id="ex-workspace" class="v240-ws" data-desk-rail="' + deskMode + '" data-phone-rail="' + phMode + '">' +
            topHdrHtml +
            '<div class="v240-rail-slot">' +
              '<aside id="ex-subbar" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Exercise Workout Modes" class="v240-rail cd !p-2 flex flex-col gap-1">' +
                railInner +
              '</aside>' +
            '</div>' +
            '<div id="ex-stage" class="v240-stage space-y-3 min-w-0">' + tpl.innerHTML + '</div>' +
          '</div>';
      } catch (err) {
        console.warn('[v240-exercise-sidebar]', err);
        return rawHtml;
      }
    };
    wrappedExView._v240ExSidebar = true;
    TELC.views.exercise = wrappedExView;
  }

  /* Auto-close Phone Exercise Drawer whenever a workout mode is tapped */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act="ex-mode"]') : null;
    if (btn && exUi.phoneDrawerOpen) {
      exUi.phoneDrawerOpen = false;
    }
  }, true);

  TELC.registerActions({
    'v240-ex-desk-rail': function () {
      hideUniversalTip();
      if (TELC.RailLayout) TELC.RailLayout.toggle('exDeskRailMode');
      TELC.renderMain();
    },
    'v240-ex-autohover': function () {
      hideUniversalTip();
      TELC.state.exRailAutoHover = !TELC.state.exRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.exRailAutoHover ? '⚡ Exercise Sidebar Auto-Hover: ON' : '💬 Exercise Sidebar Auto-Hover: OFF',
        TELC.state.exRailAutoHover ? 'Hover the 54px icon rail to glide open workout modes.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v240-ex-open-drawer': function () {
      exUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-ex-close-drawer': function () {
      exUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-ex-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      exUi.phoneDrawerOpen = false;
      TELC.state.phoneExRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });
})();

/* __V240_MP2_FAITH_AND_FAMILY_SIDEBARS__ */
(function initV240FaithAndFamilySidebars() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  /* Suppress wide top green Life Date banner on Faith & Family (moved into sidebars — Q5A) */
  TELC.v240SidebarTabs = TELC.v240SidebarTabs || {};
  TELC.v240SidebarTabs.faith = 1;
  TELC.v240SidebarTabs.family = 1;

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function hideUniversalTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  /* =====================================================================
     1. FAITH MINIMALIST 4-PAGE COLLAPSIBLE SIDEBAR (PC & 3-STATE MOBILE)
     ===================================================================== */
  function detectSmartInitialFaithPage() {
    var n = new Date();
    var hm = n.getHours() * 60 + n.getMinutes();
    if (hm >= 1125 && hm < 1260) return 'family';   /* 18:45–20:59 -> 20:00 Family Devo */
    if (hm >= 1260 || hm < 240) return 'evening';   /* 21:00–03:59 -> Evening Devotional */
    return 'morning';                               /* 04:00–18:44 -> Morning Devotional */
  }

  var faithUi = {
    page: detectSmartInitialFaithPage(), /* 'morning' | 'family' | 'evening' | 'wall' */
    userPicked: false,
    phoneDrawerOpen: false
  };

  function mapSecIdToFaithPage(secId) {
    var s = String(secId || '').toLowerCase();
    if (s.indexOf('family') !== -1 || s === 'fam') return 'family';
    if (s.indexOf('evening') !== -1 || s === 'eve') return 'evening';
    if (s.indexOf('wall') !== -1 || s === 'prayer') return 'wall';
    return 'morning';
  }

  function extractFaithTranslations(d) {
    var BR = TELC.BibleReader;
    var curTr = (BR && BR.getTr) ? BR.getTr() : ((TELC.state && TELC.state.bibleTranslation) || 'ESV');
    var codes = ['ESV', 'NIV', 'CSB', 'NLT', 'NASB', 'BSB', 'KJV'];
    var yvHref = '';
    if (BR && typeof BR.renderTranslationBar === 'function') {
      var barHtml = BR.renderTranslationBar(d);
      var tpl = document.createElement('template');
      tpl.innerHTML = barHtml;
      var found = [];
      Array.prototype.forEach.call(tpl.content.querySelectorAll('[data-tr], option[value]'), function (el) {
        var v = el.getAttribute('data-tr') || el.getAttribute('value') || '';
        if (v && found.indexOf(v) === -1) found.push(v);
      });
      if (found.length >= 2) codes = found;
      var aEl = tpl.content.querySelector('a[href]');
      if (aEl) yvHref = aEl.getAttribute('href') || '';
    }
    return { curTr: curTr, codes: codes, yvHref: yvHref };
  }

  function buildFaithSidebarBodyHtml(d, meta) {
    var BP = TELC.BiblePlans;
    var studioOpen = Boolean(BP && BP.isStudioOpen && BP.isStudioOpen());
    var trInfo = extractFaithTranslations(d);

    var pages = [
      ['morning', '☀️', 'Morning Devotional', '☀️ 1. Morning Devotional (' + meta.mRef + ')', meta.doneMorn],
      ['family',  '👨‍👩‍👦‍👦', '20:00 Family Devo',  '👨‍👩‍👦‍👦 2. 20:00 Family Devo (' + meta.fRef + ')',  meta.doneFam],
      ['evening', '🌙', 'Evening Devotional', '🌙 3. Evening Devotional (' + meta.eRef + ')', meta.doneEve],
      ['wall',    '🙏', 'Prayer Wall (' + meta.openPrayers + ')', '🙏 4. Prayer & Gratitude Wall (' + meta.openPrayers + ' active)', false]
    ];

    var dateWidget = (typeof TELC.renderSidebarLifeDateWidget === 'function')
      ? TELC.renderSidebarLifeDateWidget()
      : '';

    return '<div class="v2381-grp-hdr">📖 DEVOTIONAL SPACES</div>' +
      pages.map(function (p) {
        var on = (faithUi.page === p[0]);
        return '<button type="button" data-act="v240-faith-page" data-page="' + p[0] + '" data-tip="' + esc(p[3] + (p[4] ? ' ✓' : '')) + '" aria-label="' + esc(p[3]) + '" class="v2381-mod-btn' + (on ? ' is-active' : '') + '">' +
          '<span class="v2381-mod-ico">' + p[1] + '</span>' +
          '<span class="v2381-mod-lbl truncate flex-1">' + esc(p[2]) + (p[4] ? ' ✓' : '') + '</span>' +
          (p[4] && !on ? '<span class="v2381-vault-dot !bg-emerald-500" aria-hidden="true"></span>' : '') +
        '</button>';
      }).join('') +

      '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<div class="v2381-grp-hdr">📚 PLANS &amp; TRANSLATION</div>' +
      '<button type="button" data-act="bp31-open-studio" data-tip="📚 Bible Plans Studio (AI Creator &amp; GitHub Scraper)" aria-label="Bible Plans Studio" class="v2381-mod-btn' + (studioOpen ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico">📚</span>' +
        '<span class="v2381-mod-lbl truncate">Bible Plans Studio</span>' +
      '</button>' +

      /* Minimised 54px/46px Translation Cycle Button */
      '<button type="button" data-act="v240-faith-cycle-tr" data-tip="📖 Bible Translation: ' + esc(trInfo.curTr) + ' (Click to cycle)" aria-label="Cycle Bible Translation" class="v240-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico font-mono !text-[10px] font-black">' + esc(trInfo.curTr) + '</span>' +
      '</button>' +

      /* Expanded Translation & YouVersion Box */
      '<div class="v240-only-exp sc !p-2 space-y-1.5 text-xs">' +
        '<div class="flex items-center justify-between gap-1">' +
          '<span class="text-[10px] font-extrabold uppercase text-amber-900">📖 Translation</span>' +
          (trInfo.yvHref ? '<a href="' + esc(trInfo.yvHref) + '" target="_blank" rel="noopener noreferrer" class="text-[10px] font-extrabold text-indigo-800 hover:underline">YouVersion &nearr;</a>' : '') +
        '</div>' +
        '<div class="flex items-center gap-1">' +
          '<select data-faith-tr-sel="1" aria-label="Select Bible Translation" class="sl !py-1 !px-2 !text-xs flex-1 min-w-0 font-extrabold">' +
            trInfo.codes.map(function (c) {
              return '<option value="' + esc(c) + '" ' + (c === trInfo.curTr ? 'selected' : '') + '>' + esc(c) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" data-act="faith-yv-cfg" class="bg !py-1 !px-2 !text-xs shrink-0" title="Optional YouVersion Platform Key">🔑</button>' +
        '</div>' +
      '</div>' +

      '<button type="button" data-act="hoth-jump-bridge" data-hsec="liturgies" data-tip="🕯️ Open Habits of the Household" aria-label="Household Habits" class="v2381-mod-btn">' +
        '<span class="v2381-mod-ico">🕯️</span>' +
        '<span class="v2381-mod-lbl truncate">Household Habits &rarr;</span>' +
      '</button>' +
      dateWidget;
  }

  function transformFaithToMultiPageWorkspace(rawHtml) {
    if (!faithUi.userPicked) {
      faithUi.page = detectSmartInitialFaithPage();
    }
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = rawHtml;

      var st = TELC.state;
      var ph = isPhone();
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: '', shortDate: 'Today', scripture: 'Scripture' };
      var BP = TELC.BiblePlans;
      var mRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'morning') : { scripture: d.scripture || 'Morning', badge: 'Daily' };
      var fRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'family')  : { scripture: d.scripture || '20:00',   badge: '20:00' };
      var eRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'evening') : { scripture: d.scripture || 'Evening', badge: 'Evening' };

      var bDone = (st.dayBlocksDone && st.dayBlocksDone[d.id]) || {};
      var doneMorn = Boolean((st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].faith) || bDone.faith);
      var doneFam = Boolean(bDone.faith_fam_devo);
      var doneEve = Boolean(bDone.faith_eve_devo || (st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].sleep));
      var openPrayers = ((st.faithWallEntries) || []).filter(function (w) {
        return w && !w.deleted && w.kind !== 'gratitude' && !w.answered;
      }).length;

      var meta = {
        mRef: mRes.scripture || 'Morning',
        fRef: fRes.scripture || '20:00 Family',
        eRef: eRes.scripture || 'Evening',
        doneMorn: doneMorn,
        doneFam: doneFam,
        doneEve: doneEve,
        openPrayers: openPrayers
      };

      /* Extract canonical sections cleanly from rendered DOM */
      var studioDrawerEl = tpl.content.querySelector('#bp31-studio-drawer');
      var mornSecEl = tpl.content.querySelector('#faith-sec-morning');
      var soapQaSecEl = mornSecEl ? mornSecEl.nextElementSibling : null;
      if (soapQaSecEl && (soapQaSecEl.id === 'faith-sec-family' || soapQaSecEl.id === 'faith-sec-wall' || !soapQaSecEl.querySelector('[data-fjrn], #faith-q-in'))) {
        soapQaSecEl = null;
      }
      var famSecEl = tpl.content.querySelector('#faith-sec-family');
      var eveSecEl = tpl.content.querySelector('#faith-sec-evening');
      var wallSecEl = tpl.content.querySelector('#faith-sec-wall');

      if (!mornSecEl && !wallSecEl) return rawHtml;

      /* Preserve active focus timer banner if running */
      var timerBannerHtml = '';
      var firstChild = tpl.content.firstElementChild;
      if (firstChild && firstChild.querySelector && firstChild.querySelector('[data-act*="timer"]')) {
        timerBannerHtml = firstChild.outerHTML;
      }

      var studioHtml = studioDrawerEl ? studioDrawerEl.outerHTML : '';
      var stagePageHtml = '';
      if (faithUi.page === 'family' && famSecEl) {
        stagePageHtml = famSecEl.outerHTML;
      } else if (faithUi.page === 'evening' && eveSecEl) {
        stagePageHtml = eveSecEl.outerHTML;
      } else if (faithUi.page === 'wall' && wallSecEl) {
        wallSecEl.classList.remove('mt-3.5', 'mt-3');
        stagePageHtml = wallSecEl.outerHTML;
      } else {
        stagePageHtml = (mornSecEl ? mornSecEl.outerHTML : '') + (soapQaSecEl ? soapQaSecEl.outerHTML : '');
      }

      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('faithDeskRailMode') : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(st.faithRailAutoHover);
      var phMode = st.phoneFaithRailMode === 'hidden' ? 'hidden' : 'icons';

      var sidebarBody = buildFaithSidebarBodyHtml(d, meta);
      var railInner = ph
        ? '<button type="button" data-act="v240-faith-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Faith Sidebar">&raquo;</button>' +
          sidebarBody +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v240-faith-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>'
        : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">✝️ Faith</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v240-faith-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v240-faith-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +
          sidebarBody;

      var phoneDrawerHtml = (ph && faithUi.phoneDrawerOpen && typeof TELC.v240BuildPhoneDrawerHtml === 'function')
        ? TELC.v240BuildPhoneDrawerHtml({
            title: '✝️ Faith & Devotionals',
            phMode: phMode,
            closeAct: 'v240-faith-close-drawer',
            setRailAct: 'v240-faith-phone-rail',
            bodyHtml: sidebarBody
          })
        : '';

      var pageHeadMeta = {
        morning: ['☀️', 'Morning Devotional & S.O.A.P.', meta.mRef],
        family:  ['👨‍👩‍👦‍👦', '20:00 Family Devotional Space', meta.fRef],
        evening: ['🌙', 'Evening Devotional & Night Examen', meta.eRef],
        wall:    ['🙏', '365-Day Prayer & Gratitude Wall', openPrayers + ' active prayer' + (openPrayers === 1 ? '' : 's')]
      }[faithUi.page] || ['☀️', 'Morning Devotional', meta.mRef];

      var trInfo = extractFaithTranslations(d);
      var studioOpen = Boolean(BP && BP.isStudioOpen && BP.isStudioOpen());

      var phLeftToggle = !ph ? '' : (phMode === 'hidden'
        ? '<button type="button" data-act="v240-faith-open-drawer" class="bd sf-slim-act !px-2" title="Open Faith Sidebar">☰ ' + pageHeadMeta[0] + '</button>' +
          '<button type="button" data-act="v240-faith-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
        : '<button type="button" data-act="v240-faith-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

      var topHdrHtml = ph
        ? '<div id="v240-faith-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs !border-amber-200">' +
            '<div class="flex items-center gap-1.5 min-w-0">' +
              phLeftToggle +
              '<span class="font-extrabold text-slate-900 truncate">' + esc(pageHeadMeta[0] + ' ' + pageHeadMeta[1]) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' sf-slim-act !px-2">📚</button>' +
              '<select data-faith-tr-sel="1" aria-label="Bible Translation" class="sl !py-0.5 !px-1.5 !text-[11px] !w-auto font-extrabold">' +
                trInfo.codes.map(function (c) { return '<option value="' + esc(c) + '" ' + (c === trInfo.curTr ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
              '</select>' +
            '</div>' +
          '</div>'
        : '<div id="v240-faith-hdr" class="v240-top-hdr cd !py-2.5 !px-3.5 flex flex-wrap items-center justify-between gap-2 text-xs !border-amber-200 bg-gradient-to-r from-amber-50/70 via-white to-indigo-50/35">' +
            '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
              '<h1 class="text-sm sm:text-base font-extrabold text-slate-900">' + esc(pageHeadMeta[0] + ' ' + pageHeadMeta[1]) + '</h1>' +
              '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">' + esc(pageHeadMeta[2]) + '</span>' +
              '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">🌿 ' + esc(d.shortDate || d.id) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' sf-slim-act !px-3">📚 ' + (studioOpen ? 'Close Plans Studio' : 'Bible Plans Studio') + '</button>' +
            '</div>' +
          '</div>';

      return timerBannerHtml +
        '<div id="v240-faith-drawer-host">' + phoneDrawerHtml + '</div>' +
        '<div id="faith-workspace" class="v240-ws" data-desk-rail="' + deskMode + '" data-phone-rail="' + phMode + '">' +
          topHdrHtml +
          '<div class="v240-rail-slot">' +
            '<aside id="faith-subbar" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Faith Devotional Spaces" class="v240-rail cd !p-2 flex flex-col gap-1">' +
              railInner +
            '</aside>' +
          '</div>' +
          '<div id="faith-stage" class="v240-stage space-y-3.5 min-w-0">' +
            studioHtml +
            stagePageHtml +
          '</div>' +
        '</div>';
    } catch (err) {
      console.warn('[v240-faith-sidebar]', err);
      return rawHtml;
    }
  }

  /* =====================================================================
     2. FAMILY MINIMALIST 3-PAGE COLLAPSIBLE SIDEBAR (PC & 3-STATE MOBILE)
     ===================================================================== */
  var famSideUi = {
    page: 'cards', /* 'cards' | 'studio' | 'birthdays' */
    phoneDrawerOpen: false
  };

  function getFamilyBirthdaySidebarModel() {
    var FB = TELC.FamilyBirthdays;
    if (!FB || typeof FB.getAllTimelines !== 'function') {
      return { allTimelines: [], active30: [], hasUnfinished30: false };
    }
    var timelines = FB.getAllTimelines();
    var active30 = timelines.filter(function (tl) { return tl.in30Window || tl.isToday; });
    var prepMap = (TELC.state && TELC.state.familyBirthdayPrep) || {};
    var hasUnfinished = active30.some(function (tl) {
      var rec = prepMap[tl.prepKey] || {};
      return !(rec.giftDone && rec.planDone);
    });
    return {
      allTimelines: timelines,
      active30: active30,
      hasUnfinished30: hasUnfinished
    };
  }

  /* __V241_MP1_MILESTONES_EVENTS_AND_OUTER_LOCK__ */
  function renderFullBirthdaysPageHtml(dId, extractedPrepHtml, bdayModel) {
    var timelines = bdayModel.allTimelines || [];
    var prepMap = (TELC.state && TELC.state.familyBirthdayPrep) || {};
    var dedicatedTopHtml = (TELC.FamilyBirthdays && typeof TELC.FamilyBirthdays.renderDedicatedMilestonesPageTopHtml === 'function')
      ? TELC.FamilyBirthdays.renderDedicatedMilestonesPageTopHtml(dId)
      : (extractedPrepHtml || '');

    var directoryGrid =
      '<section class="cd space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-extrabold text-slate-900">🎉 Anniversaries, Birthdays &amp; Important Events (' + timelines.length + ')</h3>' +
            '<p class="text-[11px] text-slate-500">30-day weekly AI gift &amp; celebration countdowns activate automatically 1 month before each date.</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-act="fb34-add-open" data-kind="birthday" class="bg sf-slim-act !px-2.5">🎂 + Birthday</button>' +
            '<button type="button" data-act="fb34-add-open" data-kind="anniversary" class="bg sf-slim-act !px-2.5">💍 + Anniversary</button>' +
            '<button type="button" data-act="fb34-add-open" data-kind="event" class="ba sf-slim-act !px-2.5">📅 + Event</button>' +
            '<button type="button" data-act="fb34-open-enroll" data-id="" class="bp sf-slim-act !px-3">⚙️ Profiles &amp; Sizes</button>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
          timelines.map(function (tl) {
            var m = tl.member;
            var rec = prepMap[tl.prepKey] || {};
            var ready = Boolean(rec.giftDone && rec.planDone);
            return '<div class="sc !p-3 flex flex-col justify-between gap-2 ' + (tl.in30Window || tl.isToday ? '!border-amber-400 bg-amber-50/40' : '') + '">' +
              '<div class="space-y-1">' +
                '<div class="flex items-center justify-between gap-1.5">' +
                  '<span class="text-xs font-extrabold text-slate-900 truncate">' + esc(m.icon + ' ' + m.name) + '</span>' +
                  '<span class="tg ' + (tl.isToday ? 'bg-emerald-600 text-white' : (tl.in30Window ? (ready ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-400 text-slate-950') : 'bg-slate-100 text-slate-700')) + '">' +
                    esc(tl.transitionCompact || ('in ' + tl.daysUntil + 'd')) +
                  '</span>' +
                '</div>' +
                '<div class="text-[11px] text-slate-600 font-semibold">' + esc(m.role || 'Family') + ' &bull; ' + esc(tl.dobDe) + '</div>' +
                (m.favTreat ? '<div class="text-[11px] text-amber-900">🎂 <strong>Treat:</strong> ' + esc(m.favTreat) + '</div>' : '') +
                (m.wishlist ? '<div class="text-[11px] text-indigo-900 line-clamp-2">🎁 <strong>Wishlist:</strong> ' + esc(m.wishlist) + '</div>' : '') +
              '</div>' +
              '<div class="flex items-center justify-between gap-1.5 pt-1.5 border-t border-slate-200/70">' +
                '<span class="text-[10px] font-bold text-slate-500">Next: ' + esc(tl.nextDe) + '</span>' +
                '<button type="button" data-act="fb34-open-enroll" data-id="' + esc(m.id) + '" class="bg sf-slim-toggle !px-2.5">✎ Profile &amp; Sizes</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</section>';

    return dedicatedTopHtml + directoryGrid;
  }

  function buildFamilySidebarBodyHtml(d, bdayModel, taskSummary) {
    var st = TELC.state;
    var FH = TELC._famHub;
    var FL = TELC.FamLocGames;
    var tCtx = (FH && FH.getTimeAndDaylightContext) ? FH.getTimeAndDaylightContext(d) : { badge: 'Daytime', isAfterDark: false };
    var loc = FL ? FL.getLoc() : {};
    var areaLbl = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen';
    var wx = FL ? FL.getWeather(true) : null;
    var doneFam = Boolean(st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].family);
    var autoOn = Boolean(TELC.aiCfg && TELC.aiCfg.famAutoAi);
    var prepMap = st.familyBirthdayPrep || {};

    var bdayCountBadge = bdayModel.active30.length ? (' (' + bdayModel.active30.length + ')') : '';
    var navPages = [
      ['cards',     '👨‍👩‍👦‍👦', 'Daily Family Cards',          '👨‍👩‍👦‍👦 Daily Family Cards (' + taskSummary + ')'],
      ['studio',    '🎯',     'Activity Studio',             '🎯 Combined Family & Brothers Activity Studio'],
      ['birthdays', '🎉',     'Milestones & Events' + bdayCountBadge, '🎉 Anniversaries, Birthdays & Important Events']
    ];

    /* Compact Interactive Upcoming Event / Anniversary / Birthday Prep Inside Expanded Sidebar */
    var inlineBdayWidgets = bdayModel.active30.map(function (tl) {
      var m = tl.member;
      var rec = prepMap[tl.prepKey] || {};
      var both = Boolean(rec.giftDone && rec.planDone);
      var shortNm = (m.kind === 'anniversary' && m.name.length > 18) ? 'Anniversary' : m.name;
      return '<div class="v240-only-exp pt-1">' +
        '<div class="v2381-grp-hdr">🎉 UPCOMING (' + (tl.isToday ? 'TODAY!' : ('IN ' + tl.daysUntil + 'D')) + ')</div>' +
        '<div class="sc !p-2.5 space-y-1.5 text-xs ' + (both ? '!border-emerald-300 bg-emerald-50/60' : '!border-amber-400 bg-amber-50/75') + '">' +
          '<div class="flex items-center justify-between gap-1">' +
            '<span class="font-extrabold text-slate-900 truncate">' + esc(m.icon + ' ' + shortNm) + (m.kind === 'anniversary' ? '' : (' → ' + tl.upcomingYears)) + '</span>' +
            '<span class="tg ' + (both ? 'bg-emerald-600 text-white' : 'bg-amber-400 text-slate-950') + ' shrink-0">' + (tl.isToday ? '🎉 Today' : (tl.daysUntil + 'd')) + '</span>' +
          '</div>' +
          '<label class="flex items-center gap-1.5 text-[11px] font-bold cursor-pointer">' +
            '<input type="checkbox" data-fb34-chk="giftDone" data-pk="' + esc(tl.prepKey) + '" ' + (rec.giftDone ? 'checked' : '') + ' />' +
            '<span class="' + (rec.giftDone ? 'line-through text-slate-400' : 'text-slate-800') + '">🎁 1. Gift Bought</span>' +
          '</label>' +
          '<label class="flex items-center gap-1.5 text-[11px] font-bold cursor-pointer">' +
            '<input type="checkbox" data-fb34-chk="planDone" data-pk="' + esc(tl.prepKey) + '" ' + (rec.planDone ? 'checked' : '') + ' />' +
            '<span class="' + (rec.planDone ? 'line-through text-slate-400' : 'text-slate-800') + '">🎉 2. Meal / Plan</span>' +
          '</label>' +
          '<button type="button" data-act="v240-fam-page" data-page="birthdays" class="' + (both ? 'bg' : 'bp') + ' sf-slim-toggle w-full justify-center !py-1">' +
            (both ? '✓ Ready (View Notes →)' : '✨ AI Ideas &amp; Notes &rarr;') +
          '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var dateWidget = (typeof TELC.renderSidebarLifeDateWidget === 'function')
      ? TELC.renderSidebarLifeDateWidget()
      : '';

    return '<div class="v2381-grp-hdr">🏡 FAMILY WORKSPACE</div>' +
      navPages.map(function (p) {
        var on = (famSideUi.page === p[0]);
        var showDot = (p[0] === 'birthdays' && bdayModel.hasUnfinished30 && !on);
        return '<button type="button" data-act="v240-fam-page" data-page="' + p[0] + '" data-tip="' + esc(p[3]) + '" aria-label="' + esc(p[3]) + '" class="v2381-mod-btn' + (on ? ' is-active' : '') + '">' +
          '<span class="v2381-mod-ico">' + p[1] + '</span>' +
          '<span class="v2381-mod-lbl truncate">' + esc(p[2]) + '</span>' +
          (showDot ? '<span class="v2381-vault-dot !bg-amber-500" aria-hidden="true"></span>' : '') +
        '</button>';
      }).join('') +

      inlineBdayWidgets +

      /* Quick Stewardship Actions & Local Burglesum Weather Context */
      '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<button type="button" data-act="fam-ai-daily" data-tip="✨ AI Refresh All 4 Family Cards" aria-label="AI Refresh 4 Cards" class="v240-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico">✨</span>' +
      '</button>' +
      '<button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" data-tip="▶ Start 45m Family Presence Timer" aria-label="45m Timer" class="v240-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico text-indigo-600">▶</span>' +
      '</button>' +
      '<button type="button" data-act="toggle-habit" data-hk="family" data-tip="' + (doneFam ? '✓ Family Habit Complete' : 'Mark Family Habit Complete') + '" aria-label="Toggle Family Complete" class="v240-only-mini v2381-mod-btn' + (doneFam ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico">' + (doneFam ? '✅' : '✓') + '</span>' +
      '</button>' +

      '<div class="v240-only-exp pt-1">' +
        '<div class="v2381-grp-hdr">⚡ STEWARDSHIP &amp; WEATHER</div>' +
        '<div class="sc !p-2.5 space-y-2 text-xs">' +
          '<div class="space-y-1">' +
            '<div class="flex items-center justify-between gap-1">' +
              '<button type="button" data-act="fl-open-settings" class="font-extrabold text-slate-900 truncate hover:underline text-left" title="Edit Location &amp; Board Games Shelf">📍 ' + esc(areaLbl) + '</button>' +
              '<button type="button" data-act="fl-wx-refresh" class="px-1.5 py-0.5 rounded-lg border border-sky-200 bg-white text-[10px] font-bold shrink-0" title="Refresh Weather">🔄</button>' +
            '</div>' +
            (wx ? '<div class="text-[11px] font-semibold text-sky-900">' + esc(wx.badge) + '</div>' : '') +
            '<div class="tg ' + (tCtx.isAfterDark ? 'bg-slate-800 text-amber-300' : 'bg-amber-100 text-amber-950') + ' w-full justify-center">' + esc(tCtx.badge) + '</div>' +
          '</div>' +
          '<div class="flex gap-1">' +
            '<button type="button" data-act="fam-ai-daily" class="bp sf-slim-act flex-1">' + (TELC.isBusy('fam-daily-plan') ? '⏳…' : '✨ AI 4 Cards') + '</button>' +
            '<button type="button" data-act="toggle-habit" data-hk="family" class="' + (doneFam ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-2.5">' + (doneFam ? '✓ Done' : '✓ Mark') + '</button>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-1">' +
            '<button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" class="bd sf-slim-toggle justify-center">▶ 45m</button>' +
            '<button type="button" data-act="rough-night" class="ba sf-slim-toggle justify-center" title="Switch today to Disrupted Baby-Night Mode">🌙 Rough</button>' +
            '<button type="button" data-act="fam-tog-auto-ai" class="' + (autoOn ? 'bd' : 'bg') + ' sf-slim-toggle justify-center" title="Toggle Daily Auto-AI">' + (autoOn ? '⚡ Auto' : '⚡ Off') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      dateWidget;
  }

  function transformFamilyToMultiPageWorkspace(rawHtml) {
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = rawHtml;

      var st = TELC.state;
      var ph = isPhone();
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: '', shortDate: 'Today' };

      var topChildren = Array.prototype.slice.call(tpl.content.children);
      var timerHtml = '';
      var todayCelebrationHtml = '';
      var bdayPrepSectionsHtml = '';
      var heroSectionEl = null;
      var memberCardsSecEl = null;
      var memoriesSecEl = null;

      topChildren.forEach(function (el) {
        if (!timerHtml && el.querySelector && el.querySelector('[data-act*="timer"]') && !el.querySelector('[data-v235-fam-type]')) {
          timerHtml += el.outerHTML;
        } else if (el.querySelector && el.querySelector('[data-act="fb34-push-bday-prayer"]')) {
          todayCelebrationHtml += el.outerHTML;
        } else if (el.querySelector && (el.querySelector('[data-fb34-chk]') || el.querySelector('[data-act="fb34-tog-ready-exp"]'))) {
          bdayPrepSectionsHtml += el.outerHTML;
        } else if (!heroSectionEl && el.querySelector && el.querySelector('[data-v235-fam-type]')) {
          heroSectionEl = el;
        } else if (!memberCardsSecEl && el.querySelector && el.querySelector('[data-fam-mem-type]')) {
          memberCardsSecEl = el;
        } else if (!memoriesSecEl && el.querySelector && el.querySelector('[data-fwin]')) {
          memoriesSecEl = el;
        }
      });

      if (!heroSectionEl || !memberCardsSecEl) return rawHtml;

      /* Extract task completion counter badge & Combined Studio card from heroSectionEl */
      var taskSummary = '4 Cards';
      Array.prototype.forEach.call(heroSectionEl.querySelectorAll('.tg'), function (tg) {
        var txt = (tg.textContent || '').trim();
        if (/Tasks$/i.test(txt)) taskSummary = txt;
      });

      var comboSel = heroSectionEl.querySelector('[data-v235-fam-type]');
      var comboStudioBox = comboSel ? comboSel.closest('.sc') : null;
      var dedicatedStudioHtml = '';
      if (comboStudioBox) {
        var cloneStudio = comboStudioBox.cloneNode(true);
        cloneStudio.className = 'cd !border-teal-300 space-y-3';
        dedicatedStudioHtml = cloneStudio.outerHTML;
      }

      var bdayModel = getFamilyBirthdaySidebarModel();
      var stageHtml = '';
      if (famSideUi.page === 'studio') {
        stageHtml = dedicatedStudioHtml;
      } else if (famSideUi.page === 'birthdays') {
        stageHtml = renderFullBirthdaysPageHtml(d.id, bdayPrepSectionsHtml, bdayModel);
      } else {
        stageHtml = memberCardsSecEl.outerHTML +
          (memoriesSecEl ? memoriesSecEl.outerHTML : '');
      }

      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('famDeskRailMode') : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(st.famRailAutoHover);
      var phMode = st.phoneFamRailMode === 'hidden' ? 'hidden' : 'icons';

      var sidebarBody = buildFamilySidebarBodyHtml(d, bdayModel, taskSummary);
      var railInner = ph
        ? '<button type="button" data-act="v240-fam-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Family Sidebar">&raquo;</button>' +
          sidebarBody +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v240-fam-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>'
        : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">👨‍👩‍👦‍👦 Family</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v240-fam-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v240-fam-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +
          sidebarBody;

      var phoneDrawerHtml = (ph && famSideUi.phoneDrawerOpen && typeof TELC.v240BuildPhoneDrawerHtml === 'function')
        ? TELC.v240BuildPhoneDrawerHtml({
            title: '👨‍👩‍👦‍👦 Family Stewardship',
            phMode: phMode,
            closeAct: 'v240-fam-close-drawer',
            setRailAct: 'v240-fam-phone-rail',
            bodyHtml: sidebarBody
          })
        : '';

      var pageMeta = {
        cards:     ['👨‍👩‍👦‍👦', 'Daily Family Stewardship Cards', taskSummary],
        studio:    ['🎯',     'Combined Family & Brothers Activity Studio', 'Time- & Weather-Smart'],
        birthdays: ['🎉',     'Milestones, Anniversaries & Birthdays', bdayModel.active30.length ? (bdayModel.active30.length + ' Active Countdown') : 'All Enrolled Dates']
      }[famSideUi.page] || ['👨‍👩‍👦‍👦', 'Daily Family Cards', taskSummary];

      var doneFam = Boolean(st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].family);
      var phLeftToggle = !ph ? '' : (phMode === 'hidden'
        ? '<button type="button" data-act="v240-fam-open-drawer" class="bd sf-slim-act !px-2" title="Open Family Sidebar">☰ ' + pageMeta[0] + '</button>' +
          '<button type="button" data-act="v240-fam-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
        : '<button type="button" data-act="v240-fam-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

      var topHdrHtml = ph
        ? '<div id="v240-fam-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs !border-teal-200">' +
            '<div class="flex items-center gap-1.5 min-w-0">' +
              phLeftToggle +
              '<span class="font-extrabold text-slate-900 truncate">' + esc(pageMeta[0] + ' ' + pageMeta[1]) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (bdayModel.active30.length && famSideUi.page !== 'birthdays'
                ? '<button type="button" data-act="v240-fam-page" data-page="birthdays" class="' + (bdayModel.hasUnfinished30 ? 'ba' : 'bg') + ' sf-slim-act !px-2" title="Open Milestones &amp; Events Prep">🎉</button>'
                : '') +
              '<button type="button" data-act="fam-ai-daily" class="bp sf-slim-act !px-2" title="AI Refresh 4 Cards">✨</button>' +
              '<button type="button" data-act="toggle-habit" data-hk="family" class="' + (doneFam ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-2">' + (doneFam ? '✓' : 'Done') + '</button>' +
            '</div>' +
          '</div>'
        : '<div id="v240-fam-hdr" class="v240-top-hdr cd !py-2.5 !px-3.5 flex flex-wrap items-center justify-between gap-2 text-xs !border-teal-200 bg-gradient-to-r from-teal-50/70 via-white to-amber-50/35">' +
            '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
              '<h1 class="text-sm sm:text-base font-extrabold text-slate-900">' + esc(pageMeta[0] + ' ' + pageMeta[1]) + '</h1>' +
              '<span class="tg bg-teal-100 text-teal-900 border border-teal-200">' + esc(pageMeta[2]) + '</span>' +
              '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">🌿 ' + esc(d.shortDate || d.id) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              (famSideUi.page === 'cards'
                ? '<button type="button" data-act="v240-fam-page" data-page="studio" class="bg sf-slim-act !px-2.5 !border-teal-300 !text-teal-950">🎯 Activity Studio &rarr;</button>'
                : '<button type="button" data-act="v240-fam-page" data-page="cards" class="bg sf-slim-act !px-2.5">&larr; 4 Member Cards</button>') +
              '<button type="button" data-act="fl-open-settings" class="bg sf-slim-act !px-2.5" title="Board Games Shelf &amp; Home Location">🎲 Games Shelf</button>' +
            '</div>' +
          '</div>';

      return timerHtml +
        '<div id="v240-fam-drawer-host">' + phoneDrawerHtml + '</div>' +
        '<div id="fam-workspace" class="v240-ws" data-desk-rail="' + deskMode + '" data-phone-rail="' + phMode + '">' +
          topHdrHtml +
          '<div class="v240-rail-slot">' +
            '<aside id="fam-subbar" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Family Stewardship Navigation" class="v240-rail cd !p-2 flex flex-col gap-1">' +
              railInner +
            '</aside>' +
          '</div>' +
          '<div id="fam-stage" class="v240-stage space-y-3 min-w-0">' + stageHtml + '</div>' +
        '</div>';
    } catch (err) {
      console.warn('[v240-family-sidebar]', err);
      return rawHtml;
    }
  }

  /* =====================================================================
     3. OUTERMOST WRAPPER INSTALLER (RUNS AFTER MODULES 26, 27, 32 & 34)
     ===================================================================== */
  function ensureOutermostFaithAndFamilyWrappers() {
    if (!TELC.views) return;

    if (typeof TELC.views.faith === 'function' && !TELC.views.faith._v240IsTopmostFaith) {
      var innerFaith = TELC.views.faith;
      var outerFaith = function () {
        var html = innerFaith.apply(this, arguments);
        if (String(html || '').indexOf('id="faith-workspace"') !== -1) return html;
        return transformFaithToMultiPageWorkspace(html);
      };
      outerFaith._v240IsTopmostFaith = true;
      TELC.views.faith = outerFaith;
    }

    if (typeof TELC.views.family === 'function' && !TELC.views.family._v240IsTopmostFamily) {
      var innerFamily = TELC.views.family;
      var outerFamily = function () {
        var html = innerFamily.apply(this, arguments);
        if (String(html || '').indexOf('id="fam-workspace"') !== -1) return html;
        return transformFamilyToMultiPageWorkspace(html);
      };
      outerFamily._v240IsTopmostFamily = true;
      TELC.views.family = outerFamily;
    }

    /* Route programmatic scrollToFaithSection calls straight to the matching Faith sub-page */
    TELC.scrollToFaithSection = function (secId) {
      var nextPg = mapSecIdToFaithPage(secId);
      faithUi.page = nextPg;
      faithUi.userPicked = true;
      faithUi.phoneDrawerOpen = false;
      if (TELC.BibleReader && TELC.BibleReader.stopTts) TELC.BibleReader.stopTts();
      if (TELC.state && TELC.state.activeTab === 'faith') {
        TELC.renderMain();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }

  /* Hook renderMain so wrappers attach right after all synchronous module scripts finish */
  var prevRenderMainMp2 = TELC.renderMain;
  TELC.renderMain = function () {
    if (document.readyState !== 'loading') {
      ensureOutermostFaithAndFamilyWrappers();
    }
    return prevRenderMainMp2.apply(this, arguments);
  };

  document.addEventListener('DOMContentLoaded', ensureOutermostFaithAndFamilyWrappers);
  setTimeout(function () {
    ensureOutermostFaithAndFamilyWrappers();
    if (TELC.state && (TELC.state.activeTab === 'faith' || TELC.state.activeTab === 'family')) {
      TELC.renderMain();
    }
  }, 0);

  /* Intercept cross-tab schedule/birthday/trips jumps in capture phase so target sub-page opens on first paint */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (act === 'jump-dest' && btn.getAttribute('data-jtab') === 'faith') {
      var jfsec = btn.getAttribute('data-jfsec') || '';
      if (jfsec) {
        faithUi.page = mapSecIdToFaithPage(jfsec);
        faithUi.userPicked = true;
      }
    } else if (act === 'faith-yv-cfg') {
      faithUi.page = 'morning';
      faithUi.userPicked = true;
      faithUi.phoneDrawerOpen = false;
    } else if (act === 'fb34-jump-prep') {
      famSideUi.page = 'birthdays';
      famSideUi.phoneDrawerOpen = false;
    } else if (act === 'tr33-push-family') {
      famSideUi.page = 'studio';
    }
  }, true);

  /* =====================================================================
     4. REGISTERED ACTIONS FOR FAITH & FAMILY SIDEBARS
     ===================================================================== */
  TELC.registerActions({
    'v240-faith-page': function (el) {
      var pg = el.getAttribute('data-page') || 'morning';
      if (TELC.BibleReader && TELC.BibleReader.stopTts) TELC.BibleReader.stopTts();
      faithUi.page = pg;
      faithUi.userPicked = true;
      faithUi.phoneDrawerOpen = false;
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'faith-jump-sec': function (el) {
      var sec = (el && el.getAttribute('data-fsec')) || 'faith-sec-morning';
      TELC.scrollToFaithSection(sec);
    },
    'v240-faith-cycle-tr': function () {
      hideUniversalTip();
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || null;
      var trInfo = extractFaithTranslations(d);
      var nextTr = trInfo.codes[(trInfo.codes.indexOf(trInfo.curTr) + 1) % trInfo.codes.length] || 'ESV';
      if (TELC.BibleReader && TELC.BibleReader.stopTts) TELC.BibleReader.stopTts();
      TELC.state.bibleTranslation = nextTr;
      TELC.saveState();
      TELC.renderMain();
      TELC.showToast('📖 Translation: ' + nextTr, 'Switched active Scripture translation to ' + nextTr + '.', false);
    },
    'v240-faith-desk-rail': function () {
      hideUniversalTip();
      if (TELC.RailLayout) TELC.RailLayout.toggle('faithDeskRailMode');
      TELC.renderMain();
    },
    'v240-faith-autohover': function () {
      hideUniversalTip();
      TELC.state.faithRailAutoHover = !TELC.state.faithRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.faithRailAutoHover ? '⚡ Faith Sidebar Auto-Hover: ON' : '💬 Faith Sidebar Auto-Hover: OFF',
        TELC.state.faithRailAutoHover ? 'Hover the 54px icon rail to glide open devotional spaces.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v240-faith-open-drawer': function () {
      faithUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-faith-close-drawer': function () {
      faithUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-faith-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      faithUi.phoneDrawerOpen = false;
      TELC.state.phoneFaithRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    },

    /* Family Multi-Page Sidebar Actions */
    'v240-fam-page': function (el) {
      famSideUi.page = el.getAttribute('data-page') || 'cards';
      famSideUi.phoneDrawerOpen = false;
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'v240-fam-desk-rail': function () {
      hideUniversalTip();
      if (TELC.RailLayout) TELC.RailLayout.toggle('famDeskRailMode');
      TELC.renderMain();
    },
    'v240-fam-autohover': function () {
      hideUniversalTip();
      TELC.state.famRailAutoHover = !TELC.state.famRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.famRailAutoHover ? '⚡ Family Sidebar Auto-Hover: ON' : '💬 Family Sidebar Auto-Hover: OFF',
        TELC.state.famRailAutoHover ? 'Hover the 54px icon rail to glide open Family tools & Birthday prep.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v240-fam-open-drawer': function () {
      famSideUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-fam-close-drawer': function () {
      famSideUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-fam-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      famSideUi.phoneDrawerOpen = false;
      TELC.state.phoneFamRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });
})();

/* __V240_MP3_COMMAND_SIDEBAR_AND_COACH_MODAL__ */
(function initV240CommandSidebarAndPriorityCoachModal() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var TEACHER_SVG = TELC.v2392TeacherSvg ||
    '<svg class="v2392-teacher-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">' +
      '<path d="M12 3L2.5 8l9.5 5 9.5-5L12 3z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>' +
      '<path d="M6.5 10.4v4.8c0 1.9 2.5 3.5 5.5 3.5s5.5-1.6 5.5-3.5v-4.8" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M20.5 8.5v5.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/>' +
      '<circle cx="20.5" cy="14.6" r="1.25" fill="currentColor"/>' +
    '</svg>';

  var cmdUi = {
    phoneDrawerOpen: false,
    sprintFocusOpen: false,
    modalOpen: false,
    autoShownBySig: {},
    lastAdaptSig: '',
    debriefCheckedDay: '',
    autoPopTimer: null
  };

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function nowHm() {
    var n = new Date();
    return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }

  function getTodayIso() {
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }

  function getIco(name, fb) {
    return (TELC.icon ? TELC.icon(name) : fb);
  }

  function hideTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  function isRedundantGoalOrMinutesPill(txt) {
    if (!txt) return true;
    if (/AI TEACHER & PACE/i.test(txt)) return true;
    if (/^🎯/.test(txt) || /→\s*(?:A2|B1|B2|C1)\b/i.test(txt)) return true;
    if (/Balanced.*Sprint|4-Phase Sprint/i.test(txt)) return true;
    /* Omit raw `15/240m` pill only when it has no `Due` count, since 13A Pace Bar displays X/Ym (Z%) prominently */
    if (/^\s*⏱️\s*\d+\s*\/\s*\d+m\s*$/i.test(txt)) return true;
    return false;
  }

  function parsePaceStripClean(paceStripHtml) {
    var out = { pills: [], buttons: [], adviceText: '', debriefHtml: '', debriefAct: '', debriefIsOpen: false };
    if (!paceStripHtml) return out;
    var tpl = document.createElement('template');
    tpl.innerHTML = String(paceStripHtml);
    var root = tpl.content.querySelector('.v228-pace-strip') || tpl.content;
    var topBar = root.firstElementChild || root;

    Array.prototype.slice.call(topBar.querySelectorAll('.tg')).forEach(function (tg) {
      var txt = (tg.textContent || '').trim();
      if (isRedundantGoalOrMinutesPill(txt)) return;
      /* If combined `⏱️ 15/240m • 🃏 0 Due`, trim the duplicate `⏱️ 15/240m •` prefix so `🃏 0 Due` stays crisp! */
      if (/Due/i.test(txt) && /•/.test(txt)) {
        var cloneTg = tg.cloneNode(true);
        var parts = txt.split('•');
        cloneTg.textContent = parts[parts.length - 1].trim();
        out.pills.push(cloneTg.outerHTML);
        return;
      }
      out.pills.push(tg.outerHTML);
    });

    Array.prototype.slice.call(topBar.querySelectorAll('button[data-act]')).forEach(function (btn) {
      var act = btn.getAttribute('data-act') || '';
      var lbl = (btn.textContent || '').trim();
      if (/debrief/i.test(act) || /Pace Debrief|Hide Debrief/i.test(lbl)) {
        out.debriefAct = act;
        out.debriefIsOpen = /Hide/i.test(lbl);
        return;
      }
      if (act === 'v22-ai-adapt-plan') return;
      var clone = btn.cloneNode(true);
      var isPri = /\bbp\b|\bba\b/.test(clone.className || '');
      clone.className = (isPri ? 'bp' : 'bg') + ' sf-slim-act !px-2.5 w-full justify-center';
      out.buttons.push(clone.outerHTML);
    });

    Array.prototype.slice.call(root.children).forEach(function (ch) {
      if (ch.tagName === 'P') {
        var t = (ch.textContent || '').replace(/\s+/g, ' ').trim();
        if (t) out.adviceText += (out.adviceText ? ' ' : '') + t;
      } else if (ch !== topBar && ch.tagName === 'DIV') {
        out.debriefHtml += ch.outerHTML;
      }
    });

    if (!out.adviceText) {
      Array.prototype.slice.call(root.querySelectorAll('p')).forEach(function (p) {
        if (p.closest('.sc') && out.debriefHtml) return;
        var t2 = (p.textContent || '').replace(/\s+/g, ' ').trim();
        if (t2) out.adviceText += (out.adviceText ? ' ' : '') + t2;
      });
    }
    return out;
  }

  function maybeAutoAdaptAndComputeDebrief(dayId, tm, parts) {
    if (!TELC.state || TELC.state.activeTab !== 'command' || !dayId || !tm || tm.isLifeOnly) return;
    var st = TELC.state;
    var ad = st.v22AiAdaptation;
    var needAdapt = Boolean(!ad || ad.start !== st.studyStartDate || ad.exam !== st.examDate);
    var adaptSig = String(st.studyStartDate || '') + '|' + String(st.examDate || '');
    if (needAdapt && cmdUi.lastAdaptSig !== adaptSig && TELC.hasPersonalKey && TELC.hasPersonalKey() && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
      cmdUi.lastAdaptSig = adaptSig;
      setTimeout(function () {
        if (typeof TELC.v22RunAiAdaptation === 'function' && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
          TELC.v22RunAiAdaptation();
        }
      }, 150);
    }
    if (parts && parts.debriefAct && !parts.debriefIsOpen && !parts.debriefHtml && cmdUi.debriefCheckedDay !== dayId) {
      cmdUi.debriefCheckedDay = dayId;
      var actFn = TELC.actions && TELC.actions[parts.debriefAct];
      if (typeof actFn === 'function') {
        setTimeout(function () {
          try { actFn(document.createElement('button')); } catch (e) {}
        }, 85);
      }
    }
  }

  /* =====================================================================
     1. UNIFIED 3-TIER PRIORITY & PACE PROGRESS ENGINE (`critical`|`important`|`happy`)
     ===================================================================== */
  function getCoachPrioritySnapshot(optDayObj) {
    var d = optDayObj || (TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: getTodayIso(), shortDate: 'Today' });
    var dayId = (d && d.id) || getTodayIso();
    var sch = (TELC.DaySolver && d) ? (TELC.DaySolver.getLastSolved(dayId) || TELC.DaySolver.solve(d)) : null;
    var meta = (sch && sch.meta) || {
      isToday: (dayId === getTodayIso()), gapMin: 10, studyCutoffHm: '18:15', bedHm: '22:15',
      endOfDayLabel: '22:15', spillMin: 0, driftMin: 0, firstPending: null,
      hasAnyOverride: false, preDinnerFreeMin: 0, freedTodayMin: 0, coachQuiet: false
    };
    var tm = (typeof TELC.v238GetTeacherHubModel === 'function') ? TELC.v238GetTeacherHubModel(dayId) : null;
    var parts = (tm && !tm.isLifeOnly) ? parsePaceStripClean(tm.paceStripHtml) : { pills: [], buttons: [], adviceText: '', debriefHtml: '' };

    if (tm && !tm.isLifeOnly) {
      maybeAutoAdaptAndComputeDebrief(dayId, tm, parts);
    }

    var met = (TELC.StudyTelemetry && typeof TELC.StudyTelemetry.getMetrics === 'function')
      ? TELC.StudyTelemetry.getMetrics(dayId)
      : null;
    var outMin = met ? (Number(met.outMin) || 0) : 0;
    var repMin = met ? (Number(met.repMin) || 0) : 0;
    var inpMin = met ? (Number(met.inpMin) || 0) : 0;
    var telemetryTot = outMin + repMin + inpMin;

    /* Count checked-off study blocks on Daily Command too so checking [✓] immediately advances Pace! */
    var allStudyBlocks = (sch && Array.isArray(sch.allBlocks))
      ? sch.allBlocks.filter(function (b) { return b && b.isStudy && !b.skipped; })
      : [];
    var doneSchedStudyMin = allStudyBlocks.filter(function (b) { return b.isDone; }).reduce(function (s, b) {
      return s + (Number(b.dur) || 0);
    }, 0);
    var totalSchedStudyMin = allStudyBlocks.reduce(function (s, b) {
      return s + (Number(b.dur) || 0);
    }, 0);

    var targetMin = Math.max(Number(sch && sch.split && sch.split.total) || 0, totalSchedStudyMin);
    var loggedMin = Math.max(telemetryTot, doneSchedStudyMin);
    var pct = targetMin > 0 ? Math.min(100, Math.round((loggedMin / targetMin) * 100)) : 100;

    var now = new Date();
    var hm = now.getHours() * 60 + now.getMinutes();
    var dayFrac = Math.max(0, Math.min(1, (hm - 480) / 600)); /* 08:00 -> 18:00 */
    var expectedMinNow = meta.isToday ? Math.round(targetMin * dayFrac * 0.85) : 0;
    var deficitMin = Math.max(0, expectedMinNow - loggedMin);
    var remStudyMin = Math.max(0, targetMin - loggedMin);

    var prio = 'happy';
    var reasonShort = 'Teacher Happy ✓';
    var paceStatusLbl = 'ON TRACK';

    if (tm && !tm.isLifeOnly && !meta.coachQuiet) {
      var combinedTxt = ((tm.sprintFocus || '') + ' ' + (parts.adviceText || '') + ' ' + (parts.debriefHtml || '')).replace(/<[^>]+>/g, ' ');
      if (meta.spillMin > 0) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = '+' + meta.spillMin + 'm past ' + meta.bedHm + ' — Catch Back!';
      } else if (meta.isToday && meta.driftMin >= 60) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = meta.driftMin + 'm behind schedule!';
      } else if (meta.isToday && targetMin >= 60 && hm >= 810 && pct < 25) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = 'Only ' + pct + '% logged this afternoon!';
      } else if (meta.isToday && targetMin >= 60 && hm >= 960 && pct < 50) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = remStudyMin + 'm left before ' + meta.studyCutoffHm + '!';
      } else if (/behind pace|critical|urgent|immediately/i.test(combinedTxt) && meta.isToday && (meta.driftMin >= 25 || (pct < 40 && hm >= 720))) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = 'Behind exam sprint pace!';
      } else if (meta.isToday && meta.driftMin >= 20) {
        prio = 'important';
        paceStatusLbl = 'BEHIND';
        reasonShort = meta.driftMin + 'm behind clock';
      } else if (meta.isToday && targetMin >= 45 && hm >= 660 && deficitMin >= 30 && pct < 85) {
        prio = 'important';
        paceStatusLbl = 'BEHIND';
        reasonShort = '+' + deficitMin + 'm needed to match pace';
      } else if (tm.sug && tm.sug.weight >= 10 && pct < 85) {
        prio = 'important';
        paceStatusLbl = 'FOCUS DUE';
        reasonShort = 'Weakness: ' + tm.sug.cat + ' (' + tm.sug.weight + '×)';
      } else if (Number(tm.vaultCnt) >= 35 && pct < 75 && meta.isToday && hm >= 630) {
        prio = 'important';
        paceStatusLbl = 'VAULT DUE';
        reasonShort = tm.vaultCnt + ' active Vault repairs';
      }
    }

    var fallbackDebriefHtml = (function () {
      var line = '';
      if (prio === 'critical') {
        line = (meta.isToday && meta.driftMin >= 45)
          ? ('Schedule is ' + meta.driftMin + 'm behind clock with ' + loggedMin + '/' + targetMin + 'm logged. Tap "⚡ Catch Back Before ' + esc(meta.studyCutoffHm) + '" below (or ⏩ Start Now on your next card) to tighten breaks/gaps without touching Evening Sanctuary.')
          : ('Logged ' + loggedMin + '/' + targetMin + 'm (' + pct + '%) so far today. Start 1 timed Output block (60% exam weight) + top Vault repair right away before ' + esc(meta.studyCutoffHm) + '.');
      } else if (prio === 'important') {
        line = 'Logged ' + loggedMin + '/' + targetMin + 'm (' + pct + '%). ' +
          (deficitMin >= 20 ? ('Complete ~' + deficitMin + 'm of focused German next to pull even with today\'s pace curve.') : 'Slot your top weakness drill while pre-dinner capacity is open.');
      } else {
        line = 'Strong momentum (' + loggedMin + '/' + targetMin + 'm • ' + pct + '%). Your schedule and 60/25/15 study pace are right on track — AI Teacher is happy!';
      }
      return '<div class="space-y-1 text-xs text-slate-700 leading-relaxed">' +
        '<div class="flex flex-wrap items-center justify-between gap-1">' +
          '<strong class="text-slate-900">📊 Live Pace Debrief</strong>' +
          '<span class="font-mono text-[10.5px] text-slate-500">Out ' + outMin + 'm • Rep ' + repMin + 'm • Inp ' + inpMin + 'm' + (tm && tm.vaultCnt ? (' • Vault ' + tm.vaultCnt) : '') + '</span>' +
        '</div>' +
        '<div>' + line + '</div>' +
      '</div>';
    })();

    return {
      day: d,
      dayId: dayId,
      sch: sch,
      meta: meta,
      tm: tm,
      parts: parts,
      isLifeOnly: Boolean(!tm || tm.isLifeOnly),
      coachQuiet: Boolean(meta.coachQuiet && (!tm || !tm.isLifeOnly)),
      prio: prio,                    /* 'critical' | 'important' | 'happy' */
      paceStatusLbl: paceStatusLbl,  /* 'CRITICAL' | 'BEHIND' | 'FOCUS DUE' | 'ON TRACK' */
      reasonShort: reasonShort,
      loggedMin: loggedMin,
      targetMin: targetMin,
      remStudyMin: remStudyMin,
      pct: pct,
      outMin: outMin,
      repMin: repMin,
      inpMin: inpMin,
      debriefHtml: parts.debriefHtml || fallbackDebriefHtml
    };
  }

  TELC.v240GetCoachPrioritySnapshot = getCoachPrioritySnapshot;

  /* =====================================================================
     2. CENTERED PRIORITY FLOATING AI TEACHER MODAL (`Q8A` — PC & PHONE)
     ===================================================================== */
  function ensureCoachModalHost() {
    var host = document.getElementById('v240-coach-modal-overlay');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v240-coach-modal-overlay';
      host.className = 'v240-coach-ov hidden no-print';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      document.body.appendChild(host);
      host.addEventListener('click', function (ev) {
        if (ev.target === host) closeCoachModal();
      });
    }
    return host;
  }

  function renderPaceIndicatorBoxHtml(snap) { if (TELC.state && TELC.state.activeTab === 'command') return '';
    if (snap.isLifeOnly) {
      return '<div class="v240-pace-box" data-prio="happy">' +
        '<div class="flex items-center justify-between gap-1 font-extrabold"><span>🌿 365-DAY LIFE MODE</span><span>Study Paused</span></div>' +
      '</div>';
    }
    var dot = snap.prio === 'critical' ? '🔴' : (snap.prio === 'important' ? '🟠' : '🟢');
    var barW = snap.targetMin > 0 ? Math.max(snap.loggedMin > 0 ? 6 : 2, snap.pct) : 100;
    return '<div class="v240-pace-box" data-prio="' + snap.prio + '">' +
      '<div class="flex items-center justify-between gap-1.5">' +
        '<span class="font-black tracking-tight">' + dot + ' PACE: ' + esc(snap.paceStatusLbl) + '</span>' +
        '<span class="font-mono font-black">' + snap.loggedMin + '/' + snap.targetMin + 'm (' + snap.pct + '%)</span>' +
      '</div>' +
      '<div class="v240-pace-track"><div class="v240-pace-fill" style="width:' + barW + '%"></div></div>' +
      '<div class="flex items-center justify-between gap-1 text-[10px] font-bold opacity-90">' +
        '<span class="truncate">' + esc(snap.reasonShort) + '</span>' +
        (snap.meta && snap.meta.isToday && snap.remStudyMin > 0 ? '<span class="font-mono shrink-0">-' + snap.remStudyMin + 'm</span>' : '<span class="shrink-0">✓</span>') +
      '</div>' +
    '</div>';
  }

  function openCoachModal(optSnap) {
    var snap = (optSnap && optSnap.dayId) ? optSnap : getCoachPrioritySnapshot();
    if (!snap || !snap.tm) return;
    cmdUi.modalOpen = true;
    var host = ensureCoachModalHost();
    var tm = snap.tm, meta = snap.meta, sug = tm.sug;

    var hdrTitle = snap.prio === 'critical'
      ? '🔴 CRITICAL: AI TEACHER & PACE ALERT'
      : (snap.prio === 'important'
          ? '🟠 IMPORTANT: AI TEACHER PACE CHECK-IN'
          : '🟢 AI TEACHER & PACE — ON TRACK ✓');

    var sugCardHtml = !sug ? '' :
      '<div class="p-3 rounded-xl bg-amber-50/95 border border-amber-300 space-y-2 text-xs">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div><span class="tg bg-amber-400 text-slate-950 mr-1.5">🎯 TOP WEAKNESS</span>' +
            '<strong class="text-slate-900">' + esc(sug.cat) + ' (' + sug.weight + '× weight)</strong></div>' +
          '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="bg !py-0.5 !px-2 !text-[11px]" title="Dismiss suggestion">&times;</button>' +
        '</div>' +
        '<div class="text-slate-700 leading-snug">' +
          (sug.fitsToday
            ? ('~' + sug.todayFree + 'm unscheduled capacity open before ' + esc(sug.cutoffHm) + '. Slot a ' + sug.dur + 'm ' + esc(sug.subName) + ' repair block?')
            : ('Pre-' + esc(sug.cutoffHm) + ' window is tight (~' + sug.todayFree + 'm left). Swap focus in-place (0m added)?')) +
        '</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-act !px-3">🔄 Swap Focus In-Place (0m)</button>' : '') +
          (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-act !px-3">' + (sug.fitsToday ? ('✅ Slot +' + sug.dur + 'm Today') : ('✅ Queue on ' + esc(sug.altDay.id))) + '</button>' : '') +
        '</div>' +
      '</div>';

    var showCatchBack = Boolean(meta && meta.isToday && (meta.driftMin > 10 || meta.spillMin > 0));

    host.innerHTML =
      '<div class="v240-coach-card text-xs" data-prio="' + snap.prio + '">' +
        '<div class="v240-coach-hdr">' +
          '<div class="flex items-center gap-2 min-w-0">' +
            TEACHER_SVG +
            '<span class="text-xs sm:text-sm truncate">' + esc(hdrTitle) + '</span>' +
          '</div>' +
          '<button type="button" data-act="v240-coach-modal-close" class="px-2 py-0.5 rounded-lg bg-black/20 hover:bg-black/30 text-current text-sm font-black shrink-0" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="v240-coach-body">' +
          renderPaceIndicatorBoxHtml(snap) +
          sugCardHtml +
          (snap.parts.adviceText
            ? '<div class="sc !p-3 space-y-1">' +
                '<div class="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">🎓 AI Teacher Coach Advice</div>' +
                '<p class="text-xs text-slate-800 leading-relaxed">' + esc(snap.parts.adviceText) + '</p>' +
              '</div>'
            : '') +
          '<div class="sc !p-3">' + snap.debriefHtml + '</div>' +
          (snap.prio !== 'happy'
            ? '<div class="text-[11px] text-slate-500 font-semibold">🔔 This alert stays docked in your <strong>Flow &amp; Coach</strong> sidebar until your work is caught back and the AI Teacher turns <strong>🟢 Happy</strong>.</div>'
            : '') +
        '</div>' +
        '<div class="v240-coach-ftr">' +
          '<div class="flex items-center gap-1.5">' +
            '<button type="button" data-act="v22-ai-adapt-plan" class="bg sf-slim-act !px-2.5">' + (tm.busyAdapt ? '⏳ Adapting…' : '🔄 Re-check Pace') + '</button>' +
            '<button type="button" data-act="jump-study" data-sub="teachermode" class="bg sf-slim-act !px-2.5">🎓 Open Studio &rarr;</button>' +
          '</div>' +
          '<div class="flex items-center gap-1.5">' +
            (showCatchBack
              ? '<button type="button" data-act="v240-modal-catch-back" class="ba sf-slim-act !px-3">⚡ Catch Back (' + esc(meta.studyCutoffHm) + ')</button>'
              : '') +
            '<button type="button" data-act="v240-coach-modal-close" class="bp sf-slim-act !px-3.5">Got It</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    host.classList.remove('hidden');
  }

  function closeCoachModal() {
    cmdUi.modalOpen = false;
    var host = document.getElementById('v240-coach-modal-overlay');
    if (host) {
      host.classList.add('hidden');
      host.innerHTML = '';
    }
  }

  TELC.v240OpenCoachModal = function () { openCoachModal(); };
  TELC.v238FocusUnifiedTeacher = function () { openCoachModal(); };

  function evaluateAutoPopCoachModal(snap) {
    if (!snap || snap.isLifeOnly || snap.coachQuiet) return;
    if (!TELC.state || TELC.state.activeTab !== 'command' || !snap.meta || !snap.meta.isToday) return;

    /* Reset auto-pop memory once user catches back to 🟢 Happy so a later afternoon slip can alert cleanly */
    if (snap.prio === 'happy') {
      delete cmdUi.autoShownBySig[snap.dayId + '::important'];
      delete cmdUi.autoShownBySig[snap.dayId + '::critical'];
      return;
    }

    var sig = snap.dayId + '::' + snap.prio;
    if (cmdUi.autoShownBySig[sig]) return;
    if (snap.prio === 'important' && cmdUi.autoShownBySig[snap.dayId + '::critical']) return;

    cmdUi.autoShownBySig[sig] = 1;
    if (cmdUi.autoPopTimer) clearTimeout(cmdUi.autoPopTimer);
    cmdUi.autoPopTimer = setTimeout(function () {
      cmdUi.autoPopTimer = null;
      if (TELC.state && TELC.state.activeTab === 'command') {
        openCoachModal();
      }
    }, 160);
  }

  /* =====================================================================
     3. SHARED SIDEBAR TEACHER & FLOW BUILDERS (PC & 3-STATE MOBILE)
     ===================================================================== */
  function buildSidebarTeacherSectionHtml(snap) {
    var tm = snap.tm;
    if (!tm || (snap.coachQuiet && !snap.isLifeOnly)) return '';

    var prioDotCls = snap.prio === 'critical'
      ? '!bg-rose-600'
      : (snap.prio === 'important' ? '!bg-amber-500' : '!bg-emerald-500');

    var miniTip = '🎓 AI Teacher (' + snap.paceStatusLbl + ' • ' + snap.loggedMin + '/' + snap.targetMin + 'm • ' + snap.pct + '%) — Click for Coach Advice & Debrief';

    var alertBtnLbl = snap.prio === 'critical'
      ? '🔴 Critical Coach Alert — Open !'
      : (snap.prio === 'important'
          ? '🟠 Important Coach Note — Open !'
          : '🟢 Teacher Happy ✓ (View Debrief)');

    return '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<div class="v2381-grp-hdr">🎓 AI TEACHER &amp; PACE</div>' +

      /* Minimised 54px (PC) / 46px (Phone) Teacher Crest + Color-Coded Pace Dot */
      '<button type="button" data-act="v240-coach-modal-open" data-tip="' + esc(miniTip) + '" aria-label="' + esc(miniTip) + '" class="v240-only-mini v2392-rail-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico">' + TEACHER_SVG + '</span>' +
        '<span class="v2381-vault-dot ' + prioDotCls + '" aria-hidden="true"></span>' +
      '</button>' +

      /* Expanded Sidebar Box: 13A Pace Progress Bar + Persistent Alert + Homework + Sprint Focus (NO raw Coach Advice!) */
      '<div class="v240-only-exp v2392-rail-only-exp sc !p-2.5 space-y-2 text-xs">' +
        renderPaceIndicatorBoxHtml(snap) +
        '<button type="button" data-act="v240-coach-modal-open" class="v240-rail-alert-btn" data-prio="' + snap.prio + '">' +
          '<span class="truncate">' + esc(alertBtnLbl) + '</span>' +
          '<span class="shrink-0">&rarr;</span>' +
        '</button>' +
        (snap.parts.pills.length ? '<div class="flex flex-wrap gap-1">' + snap.parts.pills.join('') + '</div>' : '') +
        (snap.parts.buttons.length ? '<div class="space-y-1">' + snap.parts.buttons.join('') + '</div>' : '') +
        (!snap.isLifeOnly && tm.sprintFocus
          ? '<div class="pt-1 border-t border-slate-200/70">' +
              '<button type="button" data-act="v240-tog-sprint-focus" class="text-[11px] font-extrabold text-indigo-700 hover:underline">' +
                (cmdUi.sprintFocusOpen ? '▲ Hide Sprint Focus' : '▾ Sprint Focus') +
              '</button>' +
              (cmdUi.sprintFocusOpen
                ? '<p class="mt-1.5 p-2 rounded-lg bg-white/85 border border-slate-200/80 text-[11px] text-slate-700 leading-relaxed">' + esc(tm.sprintFocus) + '</p>'
                : '') +
            '</div>'
          : '') +
      '</div>';
  }

  function buildFlowStatusAndActionsHtml(snap, clockStr, activeQaMode) {
    var meta = snap.meta;
    var freeCapMin = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
    var showFree = Boolean((!snap.day || !snap.day.isLifeOnly || meta.isPostExam || meta.isCareerMode) && freeCapMin >= 15);

    var statusTip = clockStr + ' • ' +
      (!meta.firstPending ? 'All Complete' : (meta.isToday && meta.driftMin > 10 ? (meta.driftMin + 'm Behind (Next ' + meta.firstPending.startHm + ')') : ('On Track (Next ' + meta.firstPending.startHm + ')'))) +
      (showFree ? (' • +' + freeCapMin + 'm Free') : '') +
      ' • Wall ' + meta.studyCutoffHm + ' • Sleep ' + meta.endOfDayLabel;

    var driftPill = !meta.firstPending
      ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ All Done</span>'
      : meta.isToday
        ? (meta.driftMin > 10
            ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">⏳ ' + meta.driftMin + 'm Behind</span>'
            : meta.driftMin < -15
              ? '<span class="tg bg-indigo-100 text-indigo-800 border border-indigo-200">⚡ ' + Math.abs(meta.driftMin) + 'm Ahead</span>'
              : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ On Track</span>')
        : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200">🗓️ Planned</span>';

    var nextPill = meta.firstPending
      ? '<span class="tg v2396-pill-next" title="Next scheduled block start time">Next ' + esc(meta.firstPending.startHm) + '</span>'
      : '';
    var dinnerWallPill = '<span class="tg v2396-pill-wall" title="Protected Evening Family Sanctuary">🍽️ ' + esc(meta.studyCutoffHm) + '</span>';
    var sleepTargetPill = meta.spillMin > 0
      ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">⚠️ +' + meta.spillMin + 'm &gt;' + esc(meta.bedHm) + '</span>'
      : '<span class="tg v2396-pill-sleep">🌙 ' + esc(meta.endOfDayLabel) + '</span>';

    var miniTone = !meta.firstPending
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : (meta.spillMin > 0
          ? 'bg-rose-100 text-rose-900 border-rose-300'
          : (meta.isToday && meta.driftMin > 10
              ? 'bg-amber-100 text-amber-950 border-amber-300'
              : 'bg-emerald-100 text-emerald-900 border-emerald-300'));
    var miniSym = !meta.firstPending ? '✓' : (meta.spillMin > 0 ? '⚠️' : (meta.isToday && meta.driftMin > 10 ? '⏳' : '🟢'));

    var icoCoffee = getIco('coffee', '☕');
    var icoAppt = getIco('plusCal', '📅');
    var icoTask = getIco('plusChk', '✅');

    var inlineGapHtml =
      '<button type="button" data-act="v2396-cycle-gap" data-tip="↔ Transition Gap: ' + meta.gapMin + 'm (Tap to cycle 0m → 20m)" aria-label="Cycle Transition Gap" class="v240-only-mini v2392-rail-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico v2396-gap-mini-ico font-mono">↔' + meta.gapMin + '</span>' +
      '</button>' +
      '<div class="v240-only-exp v2392-rail-only-exp v2396-gap-bar" title="Breathing room inserted automatically between movable schedule cards.">' +
        '<span class="text-[11px] font-extrabold text-slate-700 pl-1 shrink-0">↔ Gap</span>' +
        '<div class="flex items-center gap-0.5">' +
          [0, 5, 10, 15, 20].map(function (g) {
            var on = (Number(meta.gapMin) === g);
            return '<button type="button" data-act="v238-pick-gap" data-gap="' + g + '" class="v2396-gap-seg font-mono' + (on ? ' is-active' : '') + '">' + g + 'm</button>';
          }).join('') +
        '</div>' +
      '</div>';

    return '<div class="v240-only-mini v2392-rail-only-mini flex flex-col items-center gap-1 py-0.5" data-tip="' + esc(statusTip) + '">' +
        '<span id="sched-live-clock-pc-mini" class="font-mono text-[10px] font-black text-slate-900 leading-none tabular-nums">' + esc(clockStr) + '</span>' +
        '<span class="w-8 h-7 rounded-lg border flex items-center justify-center text-xs ' + miniTone + '">' + miniSym + '</span>' +
      '</div>' +
      '<div class="v240-only-exp v2392-rail-only-exp sc !p-2.5 space-y-2 text-xs">' +
        '<div class="text-center pt-0.5">' +
          '<span id="sched-live-clock" class="v2396-pc-big-clock font-mono text-slate-900">' + esc(clockStr) + '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-center gap-1.5">' + driftPill + nextPill + '</div>' +
        '<div class="flex flex-wrap items-center justify-center gap-2">' + dinnerWallPill + sleepTargetPill + '</div>' +
        (showFree
          ? '<div class="flex items-center justify-center pt-1.5 border-t border-slate-200/70">' +
              '<span class="tg bg-emerald-600 text-white shadow-sm">🟢 +' + freeCapMin + 'm Free</span>' +
            '</div>'
          : '') +
      '</div>' +
      '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<div class="v2381-grp-hdr">+ QUICK SCHEDULE</div>' +
      '<button type="button" data-act="v227-qa-open" data-mode="break" data-tip="☕ + Add Buffer Break (10/15/25m)" aria-label="Add Break" class="v2381-mod-btn' + (activeQaMode === 'break' ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico text-sky-700">' + icoCoffee + '</span>' +
        '<span class="v2381-mod-lbl truncate">+ Add Break</span>' +
      '</button>' +
      '<button type="button" data-act="v227-qa-open" data-mode="appt" data-tip="📅 + Add Fixed Appointment (Hard Anchor)" aria-label="Add Appointment" class="v2381-mod-btn' + (activeQaMode === 'appt' ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico text-rose-600">' + icoAppt + '</span>' +
        '<span class="v2381-mod-lbl truncate">+ Add Appointment</span>' +
      '</button>' +
      '<button type="button" data-act="v227-qa-open" data-mode="task" data-tip="✅ + Add Floating Task" aria-label="Add Task" class="v2381-mod-btn' + (activeQaMode === 'task' ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico text-indigo-600">' + icoTask + '</span>' +
        '<span class="v2381-mod-lbl truncate">+ Add Task</span>' +
      '</button>' +
      inlineGapHtml +
      (meta.hasAnyOverride
        ? '<button type="button" data-act="sched-reset-times" data-tip="↺ Reset Time &amp; Gap Overrides" aria-label="Reset Times" class="v2381-mod-btn !text-rose-700">' +
            '<span class="v2381-mod-ico font-black">↺</span>' +
            '<span class="v2381-mod-lbl truncate">Reset Times</span>' +
          '</button>'
        : '') +
      buildSidebarTeacherSectionHtml(snap);
  }

  /* =====================================================================
     4. UNIFIED DAILY COMMAND TRANSFORMER (PC & 3-STATE MOBILE)
     ===================================================================== */
  TELC.v2392TransformCommandPc = function (html) {
    try {
      var ph = isPhone();
      var shufActive = Boolean(TELC.DaySolver && typeof TELC.DaySolver.isShuffleMode === 'function' && TELC.DaySolver.isShuffleMode());

      /* Keep single-bar sticky Shuffle morph untouched on Phone while shuffling cards by thumb! */
      if (ph && shufActive) {
        return html;
      }

      var tpl = document.createElement('template');
      tpl.innerHTML = html;
      var oldFlow = tpl.content.querySelector('#v2353-flow-card') || tpl.content.querySelector('#v234-sticky-flow');
      if (oldFlow && oldFlow.parentNode) {
        oldFlow.parentNode.removeChild(oldFlow);
      }

      var snap = getCoachPrioritySnapshot();
      evaluateAutoPopCoachModal(snap);

      var drawerHtml = (TELC.DaySolver && typeof TELC.DaySolver.renderQuickAddDrawer === 'function')
        ? (TELC.DaySolver.renderQuickAddDrawer() || '')
        : '';
      var activeQaMode = '';
      if (drawerHtml) {
        if (/Buffer Break/i.test(drawerHtml)) activeQaMode = 'break';
        else if (/Appointment|Hard Anchor/i.test(drawerHtml)) activeQaMode = 'appt';
        else activeQaMode = 'task';
      }

      var clockStr = nowHm();
      var sidebarBody = buildFlowStatusAndActionsHtml(snap, clockStr, activeQaMode);
      var meta = snap.meta;

      /* ---------------- A. PHONE 3-STATE COMMAND SIDEBAR ---------------- */
      if (ph) {
        if (TELC.state && !TELC.state._v2423CmdRailClean) {
          TELC.state._v2423CmdRailClean = true;
          if (!TELC.state.phoneCmdRailMode || TELC.state.phoneCmdRailMode === 'icons') {
            TELC.state.phoneCmdRailMode = 'hidden';
          }
        }
        var phMode = (TELC.state && TELC.state.phoneCmdRailMode === 'icons') ? 'icons' : 'hidden';
        var railInnerPh =
          '<button type="button" data-act="v240-cmd-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Flow &amp; Coach Sidebar">&raquo;</button>' +
          sidebarBody +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v240-cmd-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>';

        var phoneDrawerHtml = (cmdUi.phoneDrawerOpen && typeof TELC.v240BuildPhoneDrawerHtml === 'function')
          ? TELC.v240BuildPhoneDrawerHtml({
              title: '⏱️ Flow & AI Teacher',
              phMode: phMode,
              closeAct: 'v240-cmd-close-drawer',
              setRailAct: 'v240-cmd-phone-rail',
              bodyHtml: sidebarBody
            })
          : '';

        var phLeftToggle = phMode === 'hidden'
          ? '<button type="button" data-act="v240-cmd-open-drawer" class="bd sf-slim-act !px-2" title="Open Flow &amp; Coach Drawer">☰ ⏱️</button>' +
            '<button type="button" data-act="v240-cmd-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Flow Icon Sidebar">&raquo;</button>'
          : '<button type="button" data-act="v240-cmd-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>';

        var freeCap = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
        var phDriftChip = !meta.firstPending
          ? '<span class="tg bg-emerald-100 text-emerald-900">✓ Done</span>'
          : (meta.isToday && meta.driftMin > 10
              ? '<span class="tg bg-amber-100 text-amber-950">⏳ +' + meta.driftMin + 'm</span>'
              : (freeCap >= 15
                  ? '<span class="tg bg-emerald-600 text-white">🟢 +' + freeCap + 'm</span>'
                  : '<span class="tg bg-emerald-100 text-emerald-900">✓ ' + esc(meta.firstPending.startHm) + '</span>'));

        var phCoachBtnCls = snap.prio === 'critical'
          ? 'v2395-mini-teach-btn is-critical'
          : (snap.prio === 'important'
              ? 'v2395-mini-teach-btn is-important'
              : 'tg bg-emerald-100 text-emerald-900 border border-emerald-300 cursor-pointer !py-1 !px-2');
        var phCoachBtnLbl = snap.prio === 'critical'
          ? ('🎓 ' + snap.pct + '% !')
          : (snap.prio === 'important'
              ? ('🎓 ' + snap.pct + '% !')
              : ('🎓 ' + snap.pct + '% ✓'));

        var phTopHdr =
          '<div id="v240-cmd-ph-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs !border-indigo-300">' +
            '<div class="flex items-center gap-1.5 min-w-0">' +
              phLeftToggle +
              '<span id="sched-live-clock-mini" class="font-mono text-xs font-black text-slate-900 tabular-nums shrink-0">⏱️ ' + esc(clockStr) + '</span>' +
              phDriftChip +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              '<button type="button" data-act="v240-coach-modal-open" class="' + phCoachBtnCls + '" title="Open AI Teacher Pace &amp; Advice">' + esc(phCoachBtnLbl) + '</button>' +
              '<button type="button" data-act="v235-tog-shuffle" class="bg sf-slim-icon !min-w-[30px] !px-1.5 !border-indigo-300 !text-indigo-900" title="Shuffle Card Order">🔀</button>' +
            '</div>' +
          '</div>';

        var phQaCard = drawerHtml
          ? '<div id="v240-ph-qa-card" class="cd !p-2.5 !border-2 !border-indigo-400">' + drawerHtml + '</div>'
          : '';

        return '<div id="v240-cmd-ph-drawer-host">' + phoneDrawerHtml + '</div>' +
          '<div id="cmd-ph-workspace" class="v240-ws" data-phone-rail="' + phMode + '">' +
            phTopHdr +
            '<div class="v240-rail-slot">' +
              '<aside id="cmd-ph-subbar" aria-label="Flow &amp; Coach Sidebar" class="v240-rail cd !p-2 flex flex-col gap-1">' +
                railInnerPh +
              '</aside>' +
            '</div>' +
            '<div id="cmd-ph-stage" class="v240-stage space-y-2.5 min-w-0">' +
              phQaCard +
              tpl.innerHTML +
            '</div>' +
          '</div>';
      }

      /* ---------------- B. DESKTOP COLLAPSIBLE LEFT FLOW SIDEBAR ---------------- */
      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('commandDeskRailMode', 1100) : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(TELC.state && TELC.state.commandRailAutoHover);

      var railHtmlPc =
        '<aside id="v2392-pc-flow-rail" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Flow &amp; AI Teacher Sidebar" class="cd !p-2 flex flex-col gap-1 ' + (meta.spillMin > 0 ? '!border-rose-300' : '') + '">' +
          '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">⏱️ Flow &amp; Coach</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v2392-cmd-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Flow Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v2392-cmd-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Flow Sidebar Open (272px)' : 'Minimise to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +
          sidebarBody +
        '</aside>';

      var pcPopoverHtml = drawerHtml
        ? '<div id="v2392-pc-flow-popover" class="v2392-pc-side-popover" role="dialog" aria-label="Quick Schedule Form">' + drawerHtml + '</div>'
        : '';

      return '<div id="cmd-pc-workspace" data-desk-rail="' + deskMode + '">' +
        '<div id="cmd-pc-rail-slot">' +
          railHtmlPc +
          '<div id="v2392-pc-flow-popover-host">' + pcPopoverHtml + '</div>' +
        '</div>' +
        '<div id="cmd-pc-stage" class="space-y-3 min-w-0">' + tpl.innerHTML + '</div>' +
      '</div>';
    } catch (err) {
      console.warn('[v240-cmd-sidebar]', err);
      return html;
    }
  };

  /* Auto-close Phone Slide-Over Drawer when opening Quick-Add Break/Appt/Task so form focuses cleanly */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (isPhone() && (act === 'v227-qa-open' || act === 'v227-edit-card')) {
      cmdUi.phoneDrawerOpen = false;
      setTimeout(function () {
        var inp = document.getElementById('v227-qa-title');
        if (inp) inp.focus();
      }, 25);
    } else if (cmdUi.modalOpen && (act === 'v21-coach-accept' || act === 'v221-coach-swap' || act === 'v19-coach-decline' || act === 'jump-study')) {
      closeCoachModal();
    }
  }, true);

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && cmdUi.modalOpen) {
      ev.preventDefault();
      closeCoachModal();
    }
  });

  TELC.registerActions({
    'v240-coach-modal-open': function () {
      hideTip();
      cmdUi.phoneDrawerOpen = false;
      openCoachModal();
    },
    'v240-coach-modal-close': function () {
      closeCoachModal();
    },
    'v240-modal-catch-back': function () {
      closeCoachModal();
      if (TELC.actions && typeof TELC.actions['sched-catch-back'] === 'function') {
        TELC.actions['sched-catch-back']();
      }
    },
    'v240-tog-sprint-focus': function () {
      cmdUi.sprintFocusOpen = !cmdUi.sprintFocusOpen;
      TELC.renderMain();
    },
    'v240-cmd-open-drawer': function () {
      cmdUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-cmd-close-drawer': function () {
      cmdUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-cmd-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      cmdUi.phoneDrawerOpen = false;
      TELC.state.phoneCmdRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });
})();

/* __V2435_ORAL_PERSONA_VOICE_HANDLERS__ */
(function initV2435OralPersonaVoiceHandlers() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var SAMPLES = {
    lukas: 'Hallo! Ich bin Lukas aus Schwachhausen. Wollen wir direkt mit unserer Prüfungsaufgabe loslegen?',
    julia: 'Hallo, ich bin Julia aus Findorff! Ich freue mich auf unser gemeinsames Prüfungsgespräch.',
    markus: 'Guten Tag, Markus hier. Lass uns die Punkte strukturiert durchgehen und eine gute Lösung finden.',
    sabine: 'Guten Tag, ich bin Sabine! Ich bin gespannt auf deine Argumente und Ideen zu unserem Thema.'
  };
  TELC.registerActions({
    'oral-surprise-partner': function () {
      var keys = ['lukas', 'julia', 'markus', 'sabine'].filter(function (k) { return k !== TELC.state.oralPartner; });
      var pick = keys[Math.floor(Math.random() * keys.length)] || 'markus';
      TELC.state.oralPartner = pick;
      if (TELC.state.oralLiveSession) TELC.state.oralLiveSession.partner = pick;
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      if (TELC.StudioTTS) TELC.StudioTTS.speak(SAMPLES[pick], 'role:' + pick);
    },
    'oral-audition-partner': function () {
      var pid = (TELC.state && TELC.state.oralPartner) || 'lukas';
      if (TELC.StudioTTS) TELC.StudioTTS.speak(SAMPLES[pid] || SAMPLES.lukas, 'role:' + pid);
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-oral-partner-sel')) {
      var nxt = t.value || 'lukas';
      TELC.state.oralPartner = nxt;
      if (TELC.state.oralLiveSession) TELC.state.oralLiveSession.partner = nxt;
      TELC.saveState(true);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
    } else if (t.hasAttribute('data-oral-voice-model')) {
      var role = t.getAttribute('data-oral-voice-model') || 'lukas';
      if (TELC.VoiceCasting) TELC.VoiceCasting.setRoleVoice(role, t.value);
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      if (TELC.StudioTTS) TELC.StudioTTS.speak(SAMPLES[role] || SAMPLES.lukas, 'role:' + role);
    } else if (t.hasAttribute('data-oral-examiner-voice')) {
      if (TELC.VoiceCasting) TELC.VoiceCasting.setRoleVoice('examiner', t.value);
      if (TELC.StudioTTS && TELC.StudioTTS.clearMemCache) TELC.StudioTTS.clearMemCache();
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      if (TELC.StudioTTS) TELC.StudioTTS.speak('Guten Tag und herzlich willkommen zur mündlichen Prüfung.', 'role:examiner');
    }
  });
})();

/* __V2444_SCHED_HISTORY_TRACKER__ */
(function initV2444ScheduleHistoryTracker() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC.SchedHistory) return;
  var LS_KEY = 'telc_sched_history_v2444';
  var MAX_STEPS = 25;
  var TRACK_KEYS = ['dayBlockOverrides', 'dayTransitionMin', 'dayFlowCursor', 'dayCatchCompress', 'dayCardOrder', 'dayBlockOrders', 'dayBlocksDone'];
  var MUTATING_ACTS = /^(?:sched-apply-time|sched-shift-now|sched-start-now|sched-reset-card|sched-resume-now|sched-catch-back|sched-reset-times|move-block|toggle-block|v221-scale-dur|v221-defer-restore|v221-defer-tomorrow|v2434-rollover-donow|v2434-rollover-skiptoday|v235-tog-shuffle)$/;
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveStore(stObj) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(stObj)); } catch (e) {}
  }
  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function takeDaySnap(dayId) {
    var s = TELC.state || {}, out = { ts: Date.now() };
    TRACK_KEYS.forEach(function (k) {
      var map = s[k];
      if (map && typeof map === 'object' && Object.prototype.hasOwnProperty.call(map, dayId)) {
        out[k] = clone(map[dayId]);
      }
    });
    return out;
  }
  function applyDaySnap(dayId, snap) {
    if (!snap || !TELC.state) return;
    TRACK_KEYS.forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(snap, k) && snap[k] !== undefined) {
        TELC.state[k] = TELC.state[k] || {};
        TELC.state[k][dayId] = clone(snap[k]);
      } else if (TELC.state[k]) {
        delete TELC.state[k][dayId];
      }
    });
  }
  function getDayBucket(store, dayId) {
    if (!store[dayId]) store[dayId] = { baseline: takeDaySnap(dayId), undo: [] };
    return store[dayId];
  }
  function recordBeforeChange(dayId) {
    if (!dayId) return;
    var store = loadStore(), b = getDayBucket(store, dayId);
    var snap = takeDaySnap(dayId);
    var last = b.undo.length ? b.undo[b.undo.length - 1] : null;
    if (!last || JSON.stringify(last) !== JSON.stringify(snap)) {
      b.undo.push(snap);
      if (b.undo.length > MAX_STEPS) b.undo.shift();
      saveStore(store);
    }
  }
  function rollbackOneStep(dayId) {
    var store = loadStore(), b = store[dayId];
    if (!b || !b.undo || !b.undo.length) {
      TELC.showToast('Nothing to Roll Back', 'Already at the earliest tracked state for today.', false);
      return;
    }
    var prev = b.undo.pop();
    saveStore(store);
    applyDaySnap(dayId, prev);
    TELC.saveState(true); TELC.renderMain();
    TELC.showToast('↩ Rolled Back 1 Step', 'Restored the previous schedule state (' + b.undo.length + ' step(s) left).', false);
  }
  function fullResetToStartOfDay(dayId, label) {
    recordBeforeChange(dayId);
    var store = loadStore(), b = getDayBucket(store, dayId);
    if (b.baseline) applyDaySnap(dayId, b.baseline);
    else {
      TRACK_KEYS.forEach(function (k) { if (TELC.state[k]) delete TELC.state[k][dayId]; });
    }
    TELC.saveState(true); TELC.renderMain();
    TELC.showToast('↺ Full Reset Complete', 'Restored ' + (label || dayId) + ' to its start-of-day baseline (tap ↩ Roll Back to undo).', false);
  }
  /* Capture baseline early & snapshot before every mutating schedule action */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (MUTATING_ACTS.test(act) && act !== 'sched-reset-times' && TELC.state && TELC.state.selectedDayId) {
      recordBeforeChange(TELC.state.selectedDayId);
    }
  }, true);
  /* Inject compact ↩ Roll Back button right beside ↺ Reset Times in Daily Command */
  function injectRollbackBtn() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var rBtns = document.querySelectorAll('[data-act="sched-reset-times"]');
    Array.prototype.forEach.call(rBtns, function (rb) {
      if (!rb.parentNode || rb.parentNode.querySelector('[data-act="sched-rollback-1"]')) return;
      var ub = document.createElement('button');
      ub.type = 'button'; ub.setAttribute('data-act', 'sched-rollback-1');
      ub.className = 'bg !py-1 !px-2 !text-[11px] !text-indigo-700 !border-indigo-200 font-bold';
      ub.title = 'Undo last schedule change (Roll Back 1 Step)';
      ub.textContent = '↩ Roll Back';
      rb.parentNode.insertBefore(ub, rb);
    });
  }
  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2444Hist) {
    var _prevRM = TELC.renderMain;
    var _nextRM = function () {
      var r = _prevRM.apply(TELC, arguments);
      if (TELC.state && TELC.state.selectedDayId) { var s = loadStore(); getDayBucket(s, TELC.state.selectedDayId); saveStore(s); }
      injectRollbackBtn();
      return r;
    };
    _nextRM._v2444Hist = true;
    TELC.renderMain = _nextRM;
  }
  TELC.registerActions({
    'sched-rollback-1': function () { if (TELC.state && TELC.state.selectedDayId) rollbackOneStep(TELC.state.selectedDayId); }
  });
  TELC.SchedHistory = { record: recordBeforeChange, rollback: rollbackOneStep, fullResetToStartOfDay: fullResetToStartOfDay };
  setTimeout(injectRollbackBtn, 80);
})();

/* __V2445_SMART_ROLLOVER_RESTORE_AND_FAMILY_BUDGET__ */
(function initV2445SmartRolloverRestore() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2445SmartRestore) return;
  TELC._v2445SmartRestore = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var HIST_LS_KEY = 'telc_sched_history_v2444';

  TELC.registerDefaults({
    familyReallocLimitMin: 30,
    familyReallocUsedByDay: {}
  });

  function todayIso() {
    return (TELC.kit && TELC.kit.time && TELC.kit.time.todayIso) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }
  function activeDayId() {
    return (TELC.state && TELC.state.selectedDayId) || todayIso();
  }
  function baseId(bid) {
    return String(bid || '').replace(/__part\d+$/, '');
  }
  function hm2m(hm) {
    var p = String(hm || '08:00').split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }
  function m2hm(m) {
    var n = ((Math.round(Number(m) || 0) % 1440) + 1440) % 1440;
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  function nowSnapMin() {
    var d = new Date();
    return Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5;
  }
  function isStudyBlock(b) {
    if (!b) return false;
    var bid = baseId(b.id);
    return b.pillar === 'study' || b.isStudy || /^(?:study_|rollover_study_)/i.test(bid);
  }
  function isFamilyBlock(b) {
    if (!b) return false;
    if (TELC.ScheduleAutoTimer && typeof TELC.ScheduleAutoTimer.isFamilyBlock === 'function') {
      return TELC.ScheduleAutoTimer.isFamilyBlock(b);
    }
    var bid = baseId(b.id);
    return b.pillar === 'family' || b.cat === 'Family' || /^fam_/i.test(bid);
  }
  function isChurchOrFixedAppt(b) {
    if (!b) return false;
    var bid = baseId(b.id);
    var txt = (String(b.title || '') + ' ' + String(b.cat || '')).toLowerCase();
    if (/church|gottesdienst|worship/.test(bid) || /church|gottesdienst/.test(txt)) return true;
    if (b.isUserCard && b.kind === 'appt') return true;
    if (b.cardType === 'HARD_ANCHOR' || b.isProtectedSanctuary || b.isFinalCard || b.hardPin || b.userPinned) return true;
    return false;
  }
  function minDurFor(b) {
    return isStudyBlock(b) ? 15 : 10;
  }
  function getFamLimitMin() {
    var v = Number(TELC.state && TELC.state.familyReallocLimitMin);
    return isFinite(v) && v >= 0 ? Math.round(v) : 30;
  }
  function getFamUsedMin(dayId) {
    var map = (TELC.state && TELC.state.familyReallocUsedByDay) || {};
    return Math.max(0, Math.round(Number(map[dayId]) || 0));
  }
  function addFamUsedMin(dayId, delta) {
    if (!delta || delta <= 0) return;
    TELC.state.familyReallocUsedByDay = TELC.state.familyReallocUsedByDay || {};
    TELC.state.familyReallocUsedByDay[dayId] = getFamUsedMin(dayId) + Math.round(delta);
  }
  function getUndoCount(dayId) {
    try {
      var st = JSON.parse(localStorage.getItem(HIST_LS_KEY) || '{}') || {};
      var b = st[dayId];
      return (b && Array.isArray(b.undo)) ? b.undo.length : 0;
    } catch (e) {
      return 0;
    }
  }
  function ensureDayOv(dayId) {
    TELC.state.dayBlockOverrides = TELC.state.dayBlockOverrides || {};
    TELC.state.dayBlockOverrides[dayId] = TELC.state.dayBlockOverrides[dayId] || {};
    return TELC.state.dayBlockOverrides[dayId];
  }
  function ensureModalEl() {
    var el = document.getElementById('sf-v2445-restore-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sf-v2445-restore-modal';
      el.className = 'hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-3 flex items-center justify-center no-print';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      document.body.appendChild(el);
    }
    return el;
  }
  function closeModal() {
    var el = document.getElementById('sf-v2445-restore-modal');
    if (el) { el.classList.add('hidden'); el.innerHTML = ''; }
    _ctx = null;
  }
  var _ctx = null;

  /* Scan free gaps between NOW (if today) and cutoffMin (`18:15` default) */
  function findFreeGaps(solved, dayId, excludeBid) {
    var isToday = (dayId === todayIso());
    var meta = (solved && solved.meta) || {};
    var wakeMin = Number(meta.wakeMin) || 390;
    var cutoffMin = hm2m(meta.studyCutoffHm || '18:15');
    var startFloor = isToday ? Math.max(wakeMin, nowSnapMin()) : wakeMin;
    var gapBuf = Math.max(0, Number(meta.effGapMin != null ? meta.effGapMin : 5) || 0);
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
    var cleanEx = baseId(excludeBid);

    var busy = [];
    ((solved && solved.activeBlocks) || []).forEach(function (b) {
      if (!b || !b.id) return;
      var bid = baseId(b.id);
      if (bid === cleanEx || doneMap[bid] || b.skipped) return;
      var s = Number(b.startMin), e = Number(b.endMin);
      if (!isFinite(s) || !isFinite(e) || e <= s) return;
      busy.push([s, e + gapBuf]);
    });
    busy.sort(function (a, b) { return a[0] - b[0]; });

    var gaps = [];
    var cur = startFloor;
    busy.forEach(function (iv) {
      if (iv[0] > cur) {
        var gEnd = Math.min(iv[0], cutoffMin);
        if (gEnd - cur >= 10) gaps.push({ start: cur, end: gEnd, dur: gEnd - cur });
      }
      if (iv[1] > cur) cur = iv[1];
    });
    if (cutoffMin - cur >= 10) {
      gaps.push({ start: cur, end: cutoffMin, dur: cutoffMin - cur });
    }
    return gaps;
  }

  function placeRestoredBlock(dayId, bid, startMin, newDur) {
    if (TELC.SchedHistory && TELC.SchedHistory.record) TELC.SchedHistory.record(dayId);
    var ovDay = ensureDayOv(dayId);
    var cleanId = baseId(bid);
    var ov = ovDay[cleanId] = ovDay[cleanId] || {};
    delete ov.manualOverrun;
    delete ov.skipped;
    delete ov.forceDoNow;
    ov.dur = Math.max(10, Math.round(newDur));
    ov.manualAnchorMin = Math.round(startMin);
    TELC.saveState(true);
    if (TELC.ScheduleAutoTimer && TELC.ScheduleAutoTimer.tickNow) TELC.ScheduleAutoTimer.tickNow();
    TELC.renderMain();
  }

  function openShrinkModal(ctx) {
    _ctx = ctx;
    var el = ensureModalEl();
    el.classList.remove('hidden');
    var g = ctx.bestGap;
    el.innerHTML =
      '<div class="bg-white border-2 border-indigo-500 rounded-2xl shadow-2xl max-w-md w-full p-4 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-indigo-100 text-indigo-950 font-extrabold">↩ RESTORE &amp; FIT</span>' +
          '<button type="button" data-act="v2445-close" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-slate-900">Should I shrink it to fit?</h3>' +
          '<p class="text-slate-600 mt-1"><strong>' + esc(ctx.card.title) + '</strong> needs <strong>' + ctx.cardDur + 'm</strong>, but the largest open slot is <strong>' + g.dur + 'm</strong> (' + m2hm(g.start) + '–' + m2hm(g.end) + ').</p>' +
        '</div>' +
        '<div class="space-y-2 pt-1">' +
          '<button type="button" data-act="v2445-shrink-confirm" class="bp w-full !py-2.5 font-extrabold">✂️ Shrink to ' + g.dur + 'm &amp; Fit (' + m2hm(g.start) + '–' + m2hm(g.end) + ')</button>' +
          '<button type="button" data-act="v2445-go-displace" class="ba w-full !py-2.5 font-extrabold">🔄 No — Remove or Shrink a Lower-Priority Task Instead</button>' +
          '<button type="button" data-act="v2445-close" class="bg w-full !py-2 font-bold">Cancel</button>' +
        '</div>' +
      '</div>';
  }

  function openDisplaceModal(ctx) {
    _ctx = ctx;
    var el = ensureModalEl();
    el.classList.remove('hidden');
    var dayId = ctx.dayId;
    var famLimit = getFamLimitMin();
    var famUsed = getFamUsedMin(dayId);
    var famWarnBanner = '';
    if (famLimit > 0 && famUsed >= Math.round(famLimit * 0.8)) {
      var exceeded = famUsed >= famLimit;
      famWarnBanner =
        '<div class="p-2.5 rounded-xl border ' + (exceeded ? 'bg-rose-50 border-rose-400 text-rose-950' : 'bg-amber-50 border-amber-400 text-amber-950') + ' font-bold">' +
          (exceeded
            ? ('⚠️ Family Time Limit Exceeded: ' + famUsed + 'm / ' + famLimit + 'm used today. Only displace Family time if truly needed (⚡ Do Now remains exempt for emergencies).')
            : ('⚠️ Approaching Family Time Limit: ' + famUsed + 'm / ' + famLimit + 'm used today.')) +
        '</div>';
    }

    var rowsHtml = !ctx.candidates.length
      ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-center">No eligible non-protected tasks available (Church &amp; fixed Appointments are excluded). Try <strong>⚡ Do Now (Ignore Anchors)</strong> for emergencies.</div>'
      : ctx.candidates.map(function (c, i) {
          var isFam = isFamilyBlock(c.block);
          var famTag = isFam ? '<span class="tg bg-teal-100 text-teal-900">Family • Counts vs ' + famLimit + 'm Limit</span>' : '';
          var canShrink = c.canShrink;
          var shrinkNote = isFam ? (' (-' + c.shrinkDelta + 'm vs limit)') : '';
          return '<div class="sc !bg-white space-y-1.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-1">' +
              '<div><strong class="text-slate-900">' + esc(c.block.title) + '</strong> <span class="text-slate-500">(' + esc(c.block.startHm) + '–' + esc(c.block.endHm) + ' • ' + c.block.dur + 'm • P' + (c.block.priority || 4) + ')</span></div>' +
              famTag +
            '</div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              (canShrink ? '<button type="button" data-act="v2445-disp-shrink" data-idx="' + i + '" class="bp !py-1 !px-2.5 !text-[11px]">✂️ Shrink to ' + c.newDur + 'm' + shrinkNote + '</button>' : '') +
              '<button type="button" data-act="v2445-disp-remove" data-idx="' + i + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700 !border-rose-300 font-bold">📥 Move to Rollover (' + c.block.dur + 'm)</button>' +
            '</div>' +
          '</div>';
        }).join('');

    el.innerHTML =
      '<div class="bg-white border-2 border-amber-400 rounded-2xl shadow-2xl max-w-lg w-full p-4 space-y-3 text-xs max-h-[88vh] overflow-y-auto">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-amber-200 text-amber-950 font-extrabold">↩ RESTORE &amp; FIT — MAKE SPACE</span>' +
          '<button type="button" data-act="v2445-close" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-slate-900">Should I remove or shrink a lower-priority task?</h3>' +
          '<p class="text-slate-700 font-semibold mt-0.5">Select a task to remove or shrink <span class="text-slate-500 font-normal">(Church &amp; fixed Appointments are protected):</span></p>' +
        '</div>' +
        famWarnBanner +
        '<div class="space-y-2">' + rowsHtml + '</div>' +
        '<div class="flex justify-end pt-1"><button type="button" data-act="v2445-close" class="bg !py-1.5 !px-3 font-bold">Cancel</button></div>' +
      '</div>';
  }

  function startSmartRestore(rawBid) {
    var dayId = activeDayId();
    var cleanId = baseId(rawBid);
    var dObj = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: dayId };
    if (!TELC.DaySolver || typeof TELC.DaySolver.solve !== 'function') return;
    var solved = TELC.DaySolver.solve(dObj);
    var card = ((solved && solved.deferredBlocks) || []).filter(function (b) { return baseId(b.id) === cleanId; })[0];
    if (!card) return;

    var cardDur = Math.max(10, Number(card.dur) || 25);
    var cardMin = minDurFor(card);
    var gaps = findFreeGaps(solved, dayId, cleanId);

    /* Step 1: Full-duration gap available? Place immediately! */
    var fullGap = gaps.filter(function (g) { return g.dur >= cardDur; })[0];
    if (fullGap) {
      placeRestoredBlock(dayId, cleanId, fullGap.start, cardDur);
      TELC.showToast('↩ Restored to ' + m2hm(fullGap.start) + '–' + m2hm(fullGap.start + cardDur), card.title + ' fit into the next open slot!', false);
      return;
    }

    /* Prepare eligible displacement candidates (2B: exclude HARD_ANCHOR, Church, fixed Appointments) */
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
    var candidates = [];
    ((solved && solved.activeBlocks) || []).forEach(function (b) {
      if (!b || !b.id) return;
      var bid = baseId(b.id);
      if (bid === cleanId || doneMap[bid] || b.skipped || isChurchOrFixedAppt(b)) return;
      var bMin = minDurFor(b);
      var bDur = Number(b.dur) || 0;
      var canShrink = (bDur - cardDur) >= bMin;
      var newDur = canShrink ? (bDur - cardDur) : bMin;
      candidates.push({
        block: b,
        canShrink: canShrink,
        newDur: newDur,
        shrinkDelta: bDur - newDur
      });
    });
    candidates.sort(function (a, b) { return (a.block.priority || 4) - (b.block.priority || 4); });

    /* Step 2: Shrinkable gap exists? Ask "Should I shrink it to fit?" */
    var bestGap = gaps.slice().sort(function (a, b) { return b.dur - a.dur; })[0];
    var ctx = { dayId: dayId, card: card, cardDur: cardDur, cardMin: cardMin, bestGap: bestGap, candidates: candidates };
    if (bestGap && bestGap.dur >= cardMin) {
      openShrinkModal(ctx);
      return;
    }

    /* Step 3: No usable gap -> Ask "Should I remove or shrink a lower-priority task?" */
    openDisplaceModal(ctx);
  }

  /* Inject `↩ Restore / Fit` on Rollover cards + Always-Visible `↩ Roll Back (N)` + Family Limit Input */
  function enhanceDailyCommandV2445() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var dayId = activeDayId();

    /* 1. Per-card `↩ Restore / Fit` inside `#v221-deferred-tray` */
    var tray = document.getElementById('v221-deferred-tray');
    if (tray) {
      Array.prototype.forEach.call(tray.querySelectorAll('[data-bid]'), function (row) {
        var bid = row.getAttribute('data-bid');
        if (!bid || row.querySelector('[data-act="v2445-restore-fit"]')) return;
        var btnBar = row.querySelector('.flex.flex-wrap.items-center.gap-1\\.5') || row.lastElementChild;
        if (!btnBar) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-act', 'v2445-restore-fit');
        btn.setAttribute('data-bid', baseId(bid));
        btn.className = 'bp !py-1 !px-2.5 !text-[11px] font-extrabold';
        btn.textContent = '↩ Restore / Fit';
        btnBar.insertBefore(btn, btnBar.firstChild);
      });
    }

    /* 2. Always-visible `↩ Roll Back (N)` (3A) & Family Time Reallocation Limit control */
    var flowBar = document.querySelector('#v2353-flow-card .flex.flex-wrap.items-center.gap-1\\.5, #v2353-flow-card .v234-flow-actions-row, #v2353-flow-card > div > div:last-child');
    if (!flowBar) return;

    var undoN = getUndoCount(dayId);
    var existingRb = document.querySelector('[data-act="sched-rollback-1"]');
    if (undoN > 0 && !existingRb) {
      var rb = document.createElement('button');
      rb.type = 'button';
      rb.setAttribute('data-act', 'sched-rollback-1');
      rb.className = 'bg !py-1 !px-2 !text-[11px] !text-indigo-700 !border-indigo-300 font-extrabold';
      rb.title = 'Undo last schedule change (Roll Back 1 Step)';
      rb.textContent = '↩ Roll Back (' + undoN + ')';
      flowBar.appendChild(rb);
    } else if (existingRb && undoN > 0) {
      existingRb.textContent = '↩ Roll Back (' + undoN + ')';
    }

    if (!document.getElementById('sf-fam-realloc-wrap')) {
      var famLimit = getFamLimitMin();
      var famUsed = getFamUsedMin(dayId);
      var warnCls = famLimit > 0 && famUsed >= famLimit ? 'border-rose-400 bg-rose-50 text-rose-900' : (famLimit > 0 && famUsed >= Math.round(famLimit * 0.8) ? 'border-amber-400 bg-amber-50 text-amber-950' : 'border-teal-300 bg-teal-50/70 text-teal-950');
      var wrap = document.createElement('label');
      wrap.id = 'sf-fam-realloc-wrap';
      wrap.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-xl border text-[10.5px] font-bold ' + warnCls;
      wrap.title = 'Max Family time (minutes/day) that Restore/Fit can shrink or move (⚡ Do Now is exempt for emergencies)';
      wrap.innerHTML =
        '<span>👨‍👩‍👦‍👦 Fam Limit: ' + famUsed + '/</span>' +
        '<input id="sf-fam-limit-in" type="number" min="0" max="240" step="5" value="' + famLimit + '" data-no-stt="1" class="w-11 bg-white border border-slate-300 rounded px-1 py-0 text-center font-mono font-extrabold text-slate-900" />' +
        '<span>m</span>';
      flowBar.appendChild(wrap);
    }
  }

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.id === 'sf-fam-limit-in') {
      var v = Math.max(0, Math.min(240, Math.round(Number(t.value) || 0)));
      TELC.state.familyReallocLimitMin = v;
      TELC.saveState(true);
      TELC.showToast('👨‍👩‍👦‍👦 Family Time Limit Updated', 'Max daily reallocation set to ' + v + 'm (⚡ Do Now remains exempt).', false);
    }
  });

  TELC.registerActions({
    'v2445-restore-fit': function (el) {
      var bid = el && el.getAttribute('data-bid');
      if (bid) startSmartRestore(bid);
    },
    'v2445-close': function () { closeModal(); },
    'v2445-shrink-confirm': function () {
      if (!_ctx || !_ctx.bestGap) return;
      var c = _ctx;
      closeModal();
      placeRestoredBlock(c.dayId, c.card.id, c.bestGap.start, c.bestGap.dur);
      TELC.showToast('✂️ Shrunk & Restored', c.card.title + ' set to ' + c.bestGap.dur + 'm at ' + m2hm(c.bestGap.start) + '–' + m2hm(c.bestGap.end) + '.', false);
    },
    'v2445-go-displace': function () {
      if (_ctx) openDisplaceModal(_ctx);
    },
    'v2445-disp-shrink': function (el) {
      if (!_ctx) return;
      var idx = Number(el && el.getAttribute('data-idx')) || 0;
      var item = _ctx.candidates[idx];
      if (!item) return;
      if (TELC.SchedHistory && TELC.SchedHistory.record) TELC.SchedHistory.record(_ctx.dayId);
      var ovDay = ensureDayOv(_ctx.dayId);
      var tBid = baseId(item.block.id);
      ovDay[tBid] = ovDay[tBid] || {};
      ovDay[tBid].dur = item.newDur;
      if (isFamilyBlock(item.block)) addFamUsedMin(_ctx.dayId, item.shrinkDelta);
      var c = _ctx;
      closeModal();
      placeRestoredBlock(c.dayId, c.card.id, item.block.startMin + item.newDur, c.cardDur);
      TELC.showToast('✂️ Task Shrunk & Restored', 'Shrunk "' + item.block.title + '" to ' + item.newDur + 'm to fit "' + c.card.title + '".', false);
    },
    'v2445-disp-remove': function (el) {
      if (!_ctx) return;
      var idx = Number(el && el.getAttribute('data-idx')) || 0;
      var item = _ctx.candidates[idx];
      if (!item) return;
      if (TELC.SchedHistory && TELC.SchedHistory.record) TELC.SchedHistory.record(_ctx.dayId);
      var ovDay = ensureDayOv(_ctx.dayId);
      var tBid = baseId(item.block.id);
      ovDay[tBid] = ovDay[tBid] || {};
      ovDay[tBid].manualOverrun = true;
      ovDay[tBid].rolloverSource = 'Displaced to fit ' + _ctx.card.title;
      if (isFamilyBlock(item.block)) addFamUsedMin(_ctx.dayId, item.block.dur);
      var c = _ctx;
      closeModal();
      placeRestoredBlock(c.dayId, c.card.id, item.block.startMin, c.cardDur);
      TELC.showToast('🔄 Swapped & Restored', 'Moved "' + item.block.title + '" to Rollover and restored "' + c.card.title + '".', false);
    }
  });

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2445Hook) {
    var _prevRM = TELC.renderMain;
    var _nextRM = function () {
      var r = _prevRM.apply(TELC, arguments);
      enhanceDailyCommandV2445();
      return r;
    };
    _nextRM._v2445Hook = true;
    TELC.renderMain = _nextRM;
  }

  TELC.SmartRolloverRestore = { start: startSmartRestore, enhanceDom: enhanceDailyCommandV2445 };
  setTimeout(enhanceDailyCommandV2445, 90);
})();
