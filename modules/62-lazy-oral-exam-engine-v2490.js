/* ============================================================================
   STANDFEST v24.9.0 — MODULE 62: ON-DEMAND ORAL EXAM BANK, LIVE SIMULATOR,
   PHASE 3 RUBRIC GRADER & BASE ORAL STUDIO UI (`[LAZY]` via `study_speaking`)
   - Extracted cleanly from `03-command-and-shell.js` (-131 KB off cold boot!)
   - Preserves 100% of `03e` Oral Persona, `28-` Speaking Studio & `45-` Coach
   Strict-CSP Compliant • Zero Inline Handlers • Zero Data Loss
   ============================================================================ */
/* __V2490_MP1_LAZY_ORAL_EXAM_ENGINE__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2490LazyOralEngineLoaded) return;
  TELC._v2490LazyOralEngineLoaded = true;

  var B = TELC._shellBridge || {};
  var K = B.K || TELC.kit;
  var esc = B.esc || (K && K.esc);
  var fmtBold = B.fmtBold || (K && K.fmtBold);
  var DE = B.DE || TELC.DrillEngine;
  var CORE = B.CORE || TELC._coreRef;
  var v235CmdUi = B.v235CmdUi || { oralCoachOpen: false };
  var isPhoneView = B.isPhoneView || function () {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  };
  var curDay = B.curDay || TELC.getCurrentDayObj;
  var dayCfg = B.dayCfg || TELC.getDayConfig;
  var fmtSec = B.fmtSec || function (s) {
    var v = Math.max(0, Math.floor(s));
    return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
  };
  var getTodayId = B.getTodayId || function () {
    return new Date().toISOString().slice(0, 10);
  };
  var resolveActiveOral = B.resolveActiveOral || function (st) {
    var hasAi = Boolean(st.oralAiPrompt && st.oralAiPrompt.title);
    var useAi = hasAi && !(TELC.StudySource && TELC.StudySource.isPreviewBuiltIn && TELC.StudySource.isPreviewBuiltIn('oral'));
    if (useAi) return { cur: st.oralAiPrompt, isAi: true };
    return { cur: null, isAi: false };
  };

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

  /* Hydrate any existing references held to early cold-boot TELC.OralBank stub */
  if (TELC._earlyOralBankRef && TELC._earlyOralBankRef !== ORAL_BANK) {
    TELC._earlyOralBankRef.levels = ORAL_BANK.levels;
    TELC._earlyOralBankRef.topics = ORAL_BANK.topics;
  }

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
    TELC._implStudyModules = TELC._implStudyModules || {};
    TELC._implStudyModules.oral = { id: 'oral', label: '🎙️ Oral & Speaking Studio', render: function () {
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

  TELC.registerActions({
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
    'oral-langua-copy': function () { var OS = TELC.OralStudio, rt = OS.resolveTopic(TELC.state); TELC.copyTextSafe(OS.buildMasterLanguaPrompt({ level:rt.lvl, cat:rt.cat, topic:rt.cur })); oralHub.showPrompt = true; TELC.showToast('📋 Master Langua Prompt Copied!', 'Paste into Langua Custom Roleplay & speak in German.', false); TELC.renderStudyStage(); },
    'oral-langua-prev': function () { oralHub.showPrompt = !oralHub.showPrompt; TELC.renderStudyStage(); },
    'oral-memo-rec': function () { toggleOralHubMemo(TELC.OralStudio.resolveTopic(TELC.state).ok); },
    'oral-memo-play': function () { playOralHubMemo(TELC.OralStudio.resolveTopic(TELC.state).ok); },
    'oral-dictate': function () { toggleOralHubDictation(TELC.OralStudio.resolveTopic(TELC.state).ok); },
    'oral-clr-note': function () { var ok = TELC.OralStudio.resolveTopic(TELC.state).ok; delete TELC.state.oralNotes[ok]; delete TELC.aiOutputs.grades['oral_' + ok]; TELC.saveState(); TELC.renderStudyStage(); }
  });

  if (typeof TELC._bindOral03e === 'function') {
    try { TELC._bindOral03e(); } catch (err) {
      if (window.console && console.warn) console.warn('[v24.9.0] _bindOral03e:', err);
    }
  }
})();
