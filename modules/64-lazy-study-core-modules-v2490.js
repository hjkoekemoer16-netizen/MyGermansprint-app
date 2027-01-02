/* ============================================================================
   STANDFEST v24.9.0 — MODULE 64: ON-DEMAND BUILT-IN STUDY CORE SUB-MODULES
   (`roadmap`, `lessons`, `cloze`, `drills`, `write`, `corrections` + `WRITE_PROMPTS`)
   - Extracted cleanly from `03-command-and-shell.js` (`[LAZY]` via `study_builders`)
   - Completes the 3-way cold-boot decomposition of `03-command-and-shell.js`!
   Strict-CSP Compliant • Zero Inline Handlers • Zero Data Loss
   ============================================================================ */
/* __V2490_MP3_LAZY_STUDY_CORE_MODULES__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2490LazyStudyCoreLoaded) return;
  TELC._v2490LazyStudyCoreLoaded = true;

  var B = TELC._shellBridge || {};
  var K = B.K || TELC.kit;
  var esc = B.esc || (K && K.esc);
  var fmtBold = B.fmtBold || (K && K.fmtBold);
  var DE = B.DE || TELC.DrillEngine;
  var CORE = B.CORE || TELC._coreRef;
  var PRESETS = B.PRESETS || TELC.PRESETS_V221 || {};
  var GMAPS = B.GMAPS || {};
  /* __V2500_MP1_PHASES_AND_BRIEFUI_FIX__ */
  var PHASES = B.PHASES || [
    [1, 'Phase 1: Diagnostic & A1–A2 Core Repair', 'Core Foundation', ['Day-1 Diagnostic: telc Test 1 + Bonus 01', 'Repair Verb Position 2, Inversion & Nebensatz Verb-End', 'Master Core Grammar Maps 1–16']],
    [2, 'Phase 2: High-Volume Output & Vocab Maps', 'Output & Vocab', ['Daily Timed Brief + Zero-Prep Speaking (60% weight)', 'Complete A2–B1 Vocab Maps (17–46 + 50)', 'Drill B1 Signal Connectors']],
    [3, 'Phase 3: Full Timed Test 2 & B1/B2 Stretch', 'B1 Lock -> B2 Stretch', ['Complete Full Timed telc Test 2', 'Remediate flagged grammar maps (⚑)', 'Upgrade with obwohl, trotzdem, falls, sodass']],
    [4, 'Phase 4: Test 3, Oral Sims & Taper', 'Exam Readiness', ['Complete Timed Test 3 Dress Rehearsal', 'Daily zero-prep 3-part Oral simulations', 'Polish Redemittel & Nomen-Verb-Verbindungen']]
  ];
  var briefUi = B.briefUi = B.briefUi || { openGrade: {}, delId: '' };
  var WRITE_PROMPTS = B.WRITE_PROMPTS || [];
  var v235CmdUi = B.v235CmdUi || {};
  var redrill = B.redrill || { active: false, ids: [], answers: {}, results: null };
  var isPhoneView = B.isPhoneView || function () {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  };
  var curDay = B.curDay || TELC.getCurrentDayObj;
  var dayCfg = B.dayCfg || TELC.getDayConfig;
  var hm2m = B.hm2m;
  var m2hm = B.m2hm;
  var fmtSec = B.fmtSec;
  var getTodayId = B.getTodayId;
  var getNowMin = B.getNowMin;
  var buildSchedule = B.buildSchedule;
  var renderTimerBanner = B.renderTimerBanner || function () { return ''; };
  var renderPendingSlot = B.renderPendingSlot;

  /* Fallback bindings for any Study helpers kept in 03- */
  var resolveActiveCloze = B.resolveActiveCloze;
  var clozeSolvedText = B.clozeSolvedText;
  var resolveActiveCards = B.resolveActiveCards;
  var resolveActiveOral = B.resolveActiveOral;
  var resolveActiveSbLesson = B.resolveActiveSbLesson;
  var briefSig = B.briefSig;
  var dedupeSavedLetters = B.dedupeSavedLetters;
  var upsertSavedLetter = B.upsertSavedLetter;
  var resolveActiveBrief = B.resolveActiveBrief;

  /* Hydrate shared WRITE_PROMPTS array in-place so all references see full 16 themes */
  var FULL_WRITE_PROMPTS = [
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
  if (Array.isArray(WRITE_PROMPTS) && FULL_WRITE_PROMPTS.length) {
    WRITE_PROMPTS.length = 0;
    Array.prototype.push.apply(WRITE_PROMPTS, FULL_WRITE_PROMPTS);
  } else {
    WRITE_PROMPTS = FULL_WRITE_PROMPTS;
  }
  B.WRITE_PROMPTS = WRITE_PROMPTS;

    function clozeSolvedText(cObj) {
      return (cObj.segs || []).map(function (sg) { return typeof sg === 'string' ? sg : (sg.opts[sg.ans] || ''); }).join('');
    }
  B.clozeSolvedText = clozeSolvedText;

    function resolveActiveSbLesson(st) {
      var SS = TELC.StudySource, hasAi = Boolean(st.sbAiLesson && st.sbAiLesson.title);
      var m = SS ? SS.get('lessons') : { override: false, preview: false };
      if (hasAi && !(m.override && m.preview)) return { act: st.sbAiLesson, isAi: true };
      var cLes = CORE.lessons.filter(function (l) { return l.cat === st.activeSbCat; });
      var hit = cLes.filter(function (l) { return l.id === st.activeSbLesson; })[0] || cLes[0] || CORE.lessons[0];
      return { act: hit, isAi: false, cLes: cLes };
    }
  B.resolveActiveSbLesson = resolveActiveSbLesson;

  /* Re-bind write restoreHandler if StudySource is active */
  if (TELC.StudySource && TELC.StudySource.restoreHandlers && !TELC.StudySource.restoreHandlers.write) {
    TELC.StudySource.restoreHandlers.write = function (slot) {
      if (slot && slot.payload) {
        TELC.state.writeAiPrompt = JSON.parse(JSON.stringify(slot.payload));
      }
    };
  }

  TELC._implStudyModules = TELC._implStudyModules || {};

  TELC._implStudyModules.roadmap = { id: 'roadmap', label: '🗺️ Roadmap & Maps', render: function () {
      var st = TELC.state, sbT = (Number(st.sb70Count)||0) + (Number(st.sb40Count)||0), sbPct = Math.min(100, Math.round((sbT/110)*100));
      var vMaps = []; for (var i = 17; i <= 46; i++) vMaps.push(i); vMaps.push(50);
      var cntBox = function (lbl, ck, mx) { return '<div class="sc"><div class="font-bold text-xs">' + lbl + ': ' + st[ck] + (mx < 99 ? '/'+mx : '') + '</div><div class="flex gap-1 mt-1"><button type="button" data-act="step-cnt" data-ck="' + ck + '" data-mx="' + mx + '" data-d="-1" class="bg !px-2.5">-</button><button type="button" data-act="step-cnt" data-ck="' + ck + '" data-mx="' + mx + '" data-d="1" class="bp flex-1">+1</button></div></div>'; };
      return '<div class="space-y-3.5"><div class="grid grid-cols-1 md:grid-cols-3 gap-3"><div class="cd"><div class="flex justify-between text-xs font-extrabold"><span>110 Sprachbausteine</span><span class="text-indigo-700">' + sbT + '/110 (' + sbPct + '%)</span></div><div class="w-full bg-slate-100 h-2 rounded-full mt-1.5 overflow-hidden"><div class="bg-indigo-600 h-full" style="width:' + sbPct + '%"></div></div><div class="grid grid-cols-2 gap-2 mt-2.5">' + cntBox('70-Book','sb70Count',70) + cntBox('40-Book','sb40Count',40) + '</div></div>' +
        '<div class="cd"><div class="text-xs font-extrabold">Kindle Stories &amp; Small Talk</div><div class="grid grid-cols-2 gap-2 mt-3">' + cntBox('Stories','storiesCount',99) + cntBox('Small Talk','smallTalkCount',99) + '</div></div>' +
        '<div class="cd text-xs space-y-1.5"><div class="flex flex-wrap items-center justify-between gap-1.5"><span class="font-extrabold">Mind Maps &amp; 120 Visual Maps</span><button type="button" data-act="study-sub" data-sub="vgm" id="v2500-open-vgm-from-roadmap" class="bp !py-0.5 !px-2.5 !text-[11px] font-extrabold">📘 Open 120 Maps &rarr;</button></div><div>Grammar Maps (1–16): <strong>' + Object.keys(GMAPS).filter(function (k) { return st.mapDone[k]; }).length + '/16</strong> • Flagged (⚑): <strong class="text-rose-600">' + Object.keys(GMAPS).filter(function (k) { return st.mapFlag[k]; }).length + '</strong></div><div>Vocab Maps (17–46, 50): <strong>' + vMaps.filter(function (k) { return st.mapDone[k]; }).length + '/31</strong></div></div></div>' +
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

  TELC._implStudyModules.lessons = { id: 'lessons', label: '🧩 SB Signal Lessons', render: function () {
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

  TELC._implStudyModules.cloze = { id: 'cloze', label: '🧪 Exam Cloze Sim', render: function () {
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

  TELC._implStudyModules.drills = { id: 'drills', label: '🛠️ 7 Repair Cards', render: function () {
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

  TELC._implStudyModules.write = { id: 'write', label: '✍️ 25m Briefe', render: function () {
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

  TELC._implStudyModules.corrections = { id: 'corrections', label: '🔧 Corrections', render: function () {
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

  TELC.registerActions({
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
    'cloze-rst-ai': function () {
        if (TELC.StudySource) TELC.StudySource.stashIfTeacher('cloze', TELC.state.clozeAiData);
        TELC.state.clozeAiData = null; TELC.state.sbClozeAnswers = {};
        if (TELC.StudySource) { var m = TELC.StudySource.get('cloze'); m.override = false; m.preview = false; m.isTeacherActive = false; }
        delete TELC.aiOutputs.grades.cloze; TELC.saveState(); TELC.renderStudyStage();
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
      }
  });
})();
