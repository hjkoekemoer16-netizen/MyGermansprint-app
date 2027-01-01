/* ==========================================================================
   STANDFEST v24.8.0 — MODULE 60: STUDY HUB GERMAN DICTIONARY & OWNED PONS
   BILDWOERTERBUCH DEUTSCH ALS FREMDSPRACHE VISUAL COMPANION
   - 3-Tier Bidirectional Lookup (DE <-> EN):
     1. 0ms Local Pack + Morphology (PONS Visual Cards + 200 Core Nouns +
        69 Irregular/Core Verbs + Atomic Valency Deck + Personal My Vocab)
     2. EUR 0.00 Wikimedia Visual Object Thumbnails + DWDS Wortprofil Corpus
     3. <90ms Cloud Translate v2 / Personal Gemini Deep Dictionary Card
        (Protected under Module 43's 95% Free-Tier EUR 0.00 Guard)
   - All 13 PONS Bildwoerterbuch DaF Thematic Chapters + Camera PONS-Page OCR
     (Snap any physical PONS page -> auto-extract der/die/das nouns ->
      1-Tap Spatial Gender Quiz & Batch Anki SRS Harvester!)
   - Auto-seeds owned "PONS Bildwoerterbuch Deutsch als Fremdsprache" on My Shelf
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ========================================================================== */
/* __V2480_MP1_GERMAN_DICTIONARY_AND_PONS__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2480PonsDictionaryLoaded) return;
  TELC._v2480PonsDictionaryLoaded = true;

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

  function speakDe(txt) {
    var clean = String(txt || '').replace(/\{[a-z]+:([^}]+)\}/gi, '$1').trim();
    if (!clean) return;
    if (TELC.AtomicGerman && typeof TELC.AtomicGerman.speakGermanLine === 'function') {
      TELC.AtomicGerman.speakGermanLine(clean);
      return;
    }
    if (TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
      TELC.StudioTTS.speak(clean, 'Kore');
      return;
    }
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(clean);
        u.lang = 'de-DE';
        u.rate = 0.96;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  function touchMomentum(mins) {
    if (TELC.AdhdErgonomics && typeof TELC.AdhdErgonomics.recordStudyMomentumTouch === 'function') {
      TELC.AdhdErgonomics.recordStudyMomentumTouch(mins || 1);
    }
  }

  /* ------------------------------------------------------------------------
     1. SYNCED STATE DEFAULTS & AUTO-SEED OWNED PONS BOOK ON MY SHELF
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    ponsShelfSeededV2480: false,
    ponsSavedEntriesV2480: [],    /* Custom AI/OCR dictionary cards saved by user */
    ponsRecentSearchesV2480: []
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

  function ensureOwnedPonsOnShelf() {
    var st = TELC.state;
    if (!st) return;
    st.myShelfItems = Array.isArray(st.myShelfItems) ? st.myShelfItems : [];
    var hasPons = st.myShelfItems.some(function (it) {
      return it && (it.id === 'shelf_pons_bildwoerterbuch_daf' || /pons\s+bildw/i.test(String(it.title || '')));
    });
    if (!hasPons && !st.ponsShelfSeededV2480) {
      st.myShelfItems.unshift({
        id: 'shelf_pons_bildwoerterbuch_daf',
        resId: 'custom_pons_bildwoerterbuch',
        title: 'PONS Bildwörterbuch Deutsch als Fremdsprache',
        authorOrPlatform: 'PONS GmbH • 16.000 Begriffe in 13 Bildkapiteln (Owned)',
        itemType: 'workbook',
        cefr: 'A1–B2+',
        track: 'exam',
        currentUnit: 1,
        totalUnits: 13,
        unitLabel: 'Kapitel',
        minsPerSession: 15,
        sessionsPerWeek: 2,
        weaveInSchedule: true,
        hasLocalCover: false,
        isbn: '978-3125161450',
        addedAt: '2027-01-01'
      });
      st.ponsShelfSeededV2480 = true;
      TELC.saveState();
    } else if (hasPons && !st.ponsShelfSeededV2480) {
      st.ponsShelfSeededV2480 = true;
    }
  }
  ensureOwnedPonsOnShelf();

  /* ------------------------------------------------------------------------
     2. 13 PONS BILDWÖRTERBUCH DAF THEMATIC CHAPTERS & VISUAL CORE ENTRIES
     ------------------------------------------------------------------------ */
  var PONS_CHAPTERS = [
    { id: 'ALL',  short: 'All Chapters',              title: 'All 13 PONS Chapters & Full Lexicon', icon: '📖' },
    { id: 'ch01', short: '1. Mensch & Familie',       title: 'Kapitel 1: Mensch, Körper, Kleidung & Familie', icon: '👨‍👩‍👦‍👦' },
    { id: 'ch02', short: '2. Haus & Haustechnik',     title: 'Kapitel 2: Haus, Wohnung, Werkzeuge & Haustechnik', icon: '🏠' },
    { id: 'ch03', short: '3. Essen & Einkauf',        title: 'Kapitel 3: Ernährung, Bäckerei, Küche & Supermarkt', icon: '🥖' },
    { id: 'ch04', short: '4. Behörden & Bank',        title: 'Kapitel 4: Alltag, Bürgeramt, Post, Bank & Verträge', icon: '🏛️' },
    { id: 'ch05', short: '5. Schule & Büro',          title: 'Kapitel 5: Bildung, Schule, Studium & Büroalltag', icon: '🎒' },
    { id: 'ch06', short: '6. Gesundheit & Arzt',      title: 'Kapitel 6: Gesundheit, Kinderarzt, Klinik & Apotheke', icon: '🩺' },
    { id: 'ch07', short: '7. Stadt, Bahn & Verkehr',  title: 'Kapitel 7: Stadt, Bahnhof, ÖPNV, Fahrrad & Auto', icon: '🚆' },
    { id: 'ch08', short: '8. Freizeit & Sport',       title: 'Kapitel 8: Freizeit, Fitness, Park & Wetter', icon: '💪' },
    { id: 'ch09', short: '9. Handwerk & Elektro/VDE', title: 'Kapitel 9: Arbeit, Handwerk, Baustelle & Elektrotechnik', icon: '⚡' },
    { id: 'ch10', short: '10. Technik, IT & SPS',     title: 'Kapitel 10: Technik, Software, Sensorik & Kommunikation', icon: '💻' },
    { id: 'ch11', short: '11. Umwelt & Energie',      title: 'Kapitel 11: Stromnetz, Wärmepumpe, Umwelt & Natur', icon: '🔋' },
    { id: 'ch12', short: '12. Reise & Dienstreise',   title: 'Kapitel 12: Reisen, Hotel, Flughafen & Unterkunft', icon: '🧳' },
    { id: 'ch13', short: '13. Zahlen, Maße & Zeit',   title: 'Kapitel 13: Zahlen, Maßeinheiten, Geometrie & Zeit', icon: '📐' }
  ];

  var PONS_VISUAL_SEED = [
    /* Ch 09: Arbeit, Handwerk & Elektrotechnik (Flagship VDE) */
    { id: 'pons_01', g: 'm', sg: 'Schutzleiter', pl: 'Schutzleiter (-)', en: 'protective earthing conductor (PE)', syn: 'earth wire ground conductor', cefr: 'B2 · VDE', ch: 'ch09', icon: '⚡', wiki: 'Schutzleiter', chunk: 'an·schließen an + Akk. (haben)', ex: 'Vor der Inbetriebnahme prüfen wir die Durchgängigkeit des grün-gelben Schutzleiters.', exEn: 'Before commissioning we verify continuity of the green-yellow protective conductor.' },
    { id: 'pons_02', g: 'm', sg: 'Schaltschrank', pl: 'Schaltschränke (¨-e)', en: 'control cabinet / switchgear enclosure', syn: 'electrical cabinet panel', cefr: 'B1–B2', ch: 'ch09', icon: '🗄️', wiki: 'Schaltschrank', chunk: 'verdrahten in + Dat. / ein·bauen in + Akk.', ex: 'Alle Klemmen im Schaltschrank sind sauber nach Schaltplan beschriftet.', exEn: 'All terminals in the control cabinet are cleanly labeled according to the schematic.' },
    { id: 'pons_03', g: 'm', sg: 'Spannungsprüfer', pl: 'Spannungsprüfer (-)', en: 'two-pole voltage tester (Duspol)', syn: 'voltage detector meter', cefr: 'B2 · VDE', ch: 'ch09', icon: '📟', wiki: 'Spannungsprüfer', chunk: 'Spannungsfreiheit fest·stellen mit + Dat.', ex: 'Mit dem zweipoligen Spannungsprüfer stellen wir allpolig die Spannungsfreiheit fest.', exEn: 'Using the two-pole voltage tester we verify absence of voltage across all poles.' },
    { id: 'pons_04', g: 'f', sg: 'Abisolierzange', pl: 'Abisolierzangen (-n)', en: 'wire-stripping pliers', syn: 'wire stripper tool', cefr: 'B1', ch: 'ch09', icon: '🔧', wiki: 'Abisolierzange', chunk: 'ab·isolieren mit + Dat.', ex: 'Die Abisolierzange liegt griffbereit rechts auf der Werkbank.', exEn: 'The wire-stripping pliers are within reach on the right of the workbench.' },
    { id: 'pons_05', g: 'm', sg: 'Schutzhelm', pl: 'Schutzhelme (-e)', en: 'safety helmet / hard hat (PSA)', syn: 'ppe hard hat construction', cefr: 'A2–B1', ch: 'ch09', icon: '👷', wiki: 'Schutzhelm', chunk: 'auf·setzen vor + Dat.', ex: 'Auf der gesamten Baustelle besteht Pflicht zum Tragen eines Schutzhelms.', exEn: 'Wearing a hard hat is mandatory across the entire construction site.' },

    /* Ch 02: Haus, Wohnung & Haustechnik */
    { id: 'pons_06', g: 'f', sg: 'Steckdose', pl: 'Steckdosen (-n)', en: 'wall socket / power outlet', syn: 'plug receptacle outlet', cefr: 'A2', ch: 'ch02', icon: '🔌', wiki: 'Steckdose', chunk: 'ein·stecken in + Akk. / stecken in + Dat.', ex: 'Im Kinderzimmer installieren wir Steckdosen mit erhöhtem Berührungsschutz.', exEn: 'In the children\'s room we install sockets with increased touch protection.' },
    { id: 'pons_07', g: 'm', sg: 'Sicherungskasten', pl: 'Sicherungskästen (¨)', en: 'fuse box / domestic consumer unit', syn: 'breaker box distribution panel', cefr: 'A2–B1', ch: 'ch02', icon: '🧰', wiki: 'Verteiler_(Elektroinstallation)', chunk: 'aus·schalten am + Dat.', ex: 'Bei einem Kurzschluss löst der Leitungsschutzschalter im Sicherungskasten sofort aus.', exEn: 'During a short circuit, the miniature circuit breaker in the fuse box trips immediately.' },
    { id: 'pons_08', g: 'm', sg: 'Wasserhahn', pl: 'Wasserhähne (¨-e)', en: 'water tap / faucet', syn: 'kitchen sink tap', cefr: 'A1–A2', ch: 'ch02', icon: '🚰', wiki: 'Wasserhahn', chunk: 'auf·drehen / zu·drehen (+ Akk.)', ex: 'Der Wasserhahn im Badezimmer tropft seit gestern leicht.', exEn: 'The tap in the bathroom has been dripping slightly since yesterday.' },
    { id: 'pons_09', g: 'm', sg: 'Rauchmelder', pl: 'Rauchmelder (-)', en: 'smoke detector / alarm', syn: 'fire alarm smoke sensor', cefr: 'B1', ch: 'ch02', icon: '🚨', wiki: 'Rauchwarnmelder', chunk: 'montieren an + Dat. (der Decke)', ex: 'Einmal im Jahr prüfen wir die Batterien aller Rauchmelder im Haus.', exEn: 'Once a year we test the batteries of all smoke detectors in the house.' },

    /* Ch 01, 03, 05, 06: Familie, Einkauf, Schule & Gesundheit */
    { id: 'pons_10', g: 'm', sg: 'Kinderwagen', pl: 'Kinderwagen (-)', en: 'stroller / pram / baby carriage', syn: 'pushchair buggy baby', cefr: 'A2', ch: 'ch01', icon: '👶', wiki: 'Kinderwagen', chunk: 'schieben durch + Akk. (den Park)', ex: 'Unser Baby schläft beim Spaziergang im Kinderwagen sofort ruhig ein.', exEn: 'Our baby falls asleep peacefully right away in the stroller on walks.' },
    { id: 'pons_11', g: 'n', sg: 'Brötchen', pl: 'Brötchen (-)', en: 'bread roll (bakery)', syn: 'roll bun semmel', cefr: 'A1', ch: 'ch03', icon: '🥐', wiki: 'Brötchen', chunk: 'holen beim + Dat. (Bäcker)', ex: 'Am Samstagmorgen hole ich frische Brötchen bei der Bäckerei in Burglesum.', exEn: 'On Saturday morning I pick up fresh bread rolls at the bakery in Burglesum.' },
    { id: 'pons_12', g: 'm', sg: 'Stundenplan', pl: 'Stundenpläne (¨-e)', en: 'school timetable / class schedule', syn: 'school schedule', cefr: 'A2', ch: 'ch05', icon: '📅', wiki: 'Stundenplan', chunk: 'nach·schauen auf + Dat. (dem Stundenplan)', ex: 'Die Jungs schauen morgens auf dem Stundenplan nach, wann Sportunterricht ist.', exEn: 'In the morning the boys check the timetable to see when PE class is.' },
    { id: 'pons_13', g: 'f', sg: 'Versichertenkarte', pl: 'Versichertenkarten (-n)', en: 'health insurance chip card', syn: 'medical card krankenkasse', cefr: 'A2–B1', ch: 'ch06', icon: '💳', wiki: 'Elektronische_Gesundheitskarte', chunk: 'vor·zeigen an + Dat. (der Rezeption)', ex: 'Bitte legen Sie an der Anmeldung zuerst Ihre elektronische Versichertenkarte vor.', exEn: 'Please present your electronic health insurance card at reception first.' },
    { id: 'pons_14', g: 'n', sg: 'Fieberthermometer', pl: 'Fieberthermometer (-)', en: 'clinical fever thermometer', syn: 'temperature thermometer', cefr: 'A2', ch: 'ch06', icon: '🌡️', wiki: 'Fieberthermometer', chunk: 'Fieber messen mit + Dat.', ex: 'Das Fieberthermometer zeigt achtunddreißig Komma neun Grad an.', exEn: 'The thermometer reads 38.9 degrees.' },

    /* Ch 04, 07, 08, 10, 11, 12, 13 */
    { id: 'pons_15', g: 'n', sg: 'Einschreiben', pl: 'Einschreiben (-)', en: 'registered letter / certified mail', syn: 'registered post', cefr: 'B1–B2', ch: 'ch04', icon: '✉️', wiki: 'Einschreiben', chunk: 'versenden per + Akk. (Einschreiben)', ex: 'Wichtige Kündigungen verschickt man in Deutschland am besten per Einschreiben.', exEn: 'Important cancellations in Germany are best sent via registered mail.' },
    { id: 'pons_16', g: 'm', sg: 'Bahnsteig', pl: 'Bahnsteige (-e)', en: 'railway platform', syn: 'train platform gleis', cefr: 'A2', ch: 'ch07', icon: '🚆', wiki: 'Bahnsteig', chunk: 'warten auf + Dat. (dem Bahnsteig)', ex: 'Am Bahnsteig zwei in Bremen-Burglesum läuft gerade eine Durchsage.', exEn: 'An announcement is currently playing on platform 2 in Bremen-Burglesum.' },
    { id: 'pons_17', g: 'm', sg: 'Fahrradweg', pl: 'Fahrradwege (-e)', en: 'cycle path / bike lane', syn: 'radweg bicycle lane', cefr: 'A2', ch: 'ch07', icon: '🚲', wiki: 'Radverkehrsanlage', chunk: 'fahren auf + Dat. (dem Fahrradweg)', ex: 'Entlang der Lesum führt ein ruhiger Fahrradweg direkt ins Grüne.', exEn: 'A quiet cycle path leads straight into the greenery along the Lesum river.' },
    { id: 'pons_18', g: 'f', sg: 'Regenjacke', pl: 'Regenjacken (-n)', en: 'raincoat / waterproof jacket', syn: 'rain jacket', cefr: 'A1–A2', ch: 'ch08', icon: '🧥', wiki: 'Regenjacke', chunk: 'an·ziehen bei + Dat. (Schauerwetter)', ex: 'In Bremen sollte man fast immer eine winddichte Regenjacke dabeihaben.', exEn: 'In Bremen you should almost always carry a windproof rain jacket.' },
    { id: 'pons_19', g: 'f', sg: 'Schnittstelle', pl: 'Schnittstellen (-n)', en: 'interface / port (IT & SPS/PLC)', syn: 'api connector port', cefr: 'B2', ch: 'ch10', icon: '🔗', wiki: 'Schnittstelle', chunk: 'verbinden über + Akk. (eine Schnittstelle)', ex: 'Die Steuerung kommuniziert über eine industrielle Ethernet-Schnittstelle mit dem Sensor.', exEn: 'The controller communicates with the sensor via an industrial Ethernet interface.' },
    { id: 'pons_20', g: 'f', sg: 'Wärmepumpe', pl: 'Wärmepumpen (-n)', en: 'heat pump', syn: 'heating pump energy', cefr: 'B2', ch: 'ch11', icon: '♨️', wiki: 'Wärmepumpe', chunk: 'an·schließen an + Akk. (den Zählerschrank)', ex: 'Für die neue Wärmepumpe erweitern wir heute den Zählerschrank im Keller.', exEn: 'Today we are expanding the meter cabinet in the basement for the new heat pump.' },
    { id: 'pons_21', g: 'f', sg: 'Buchungsbestätigung', pl: 'Buchungsbestätigungen (-en)', en: 'booking / reservation confirmation', syn: 'hotel confirmation Dienstreise', cefr: 'B1', ch: 'ch12', icon: '🏨', wiki: 'Buchung', chunk: 'vor·legen beim + Dat. (Check-in)', ex: 'Für die Dienstreise speichere ich die Buchungsbestätigung offline auf dem Handy.', exEn: 'For the business trip I save the booking confirmation offline on my phone.' },
    { id: 'pons_22', g: 'm', sg: 'Querschnitt', pl: 'Querschnitte (-e)', en: 'cross-section / conductor gauge (mm²)', syn: 'wire gauge cross section area', cefr: 'B2 · VDE', ch: 'ch13', icon: '📐', wiki: 'Querschnitt_(Geometrie)', chunk: 'dimensionieren nach + Dat. (Strombelastbarkeit)', ex: 'Der Leiterquerschnitt von zwei Komma fünf Quadratmillimetern passt zur Absicherung.', exEn: 'The conductor cross-section of 2.5 mm² matches the fuse rating.' }
  ];

  /* ------------------------------------------------------------------------
     3. STRICT-CSP WIKIMEDIA VISUAL THUMBNAIL ENGINE (ZERO INLINE onerror=!)
     ------------------------------------------------------------------------ */
  var _thumbMem = {};
  var _thumbMiss = {};
  var _thumbInflight = {};

  document.addEventListener('error', function (ev) {
    var img = ev.target;
    if (img && img.tagName === 'IMG' && img.hasAttribute('data-sf80-thumb')) {
      var key = img.getAttribute('data-sf80-thumb');
      _thumbMiss[key] = true;
      img.style.display = 'none';
      var fb = img.parentNode && img.parentNode.querySelector('.sf80-thumb-fb');
      if (fb) fb.style.display = 'flex';
    }
  }, true);

  function requestWikiThumb(entry) {
    if (!entry || entry.isVerb) return '';
    var key = entry.id || entry.sg;
    if (_thumbMem[key]) return _thumbMem[key];
    if (_thumbMiss[key] || _thumbInflight[key]) return '';
    var title = String(entry.wiki || entry.sg || '').split(' ')[0].replace(/[^A-Za-zÄÖÜäöüß_-]/g, '');
    if (title.length < 3) {
      _thumbMiss[key] = true;
      return '';
    }
    _thumbInflight[key] = true;
    fetch('https://de.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        delete _thumbInflight[key];
        var src = d && d.thumbnail && d.thumbnail.source;
        if (src && /^https:\/\/upload\.wikimedia\.org\//i.test(src)) {
          _thumbMem[key] = src;
          var imgs = document.querySelectorAll('img[data-sf80-thumb="' + key.replace(/"/g, '') + '"]');
          Array.prototype.forEach.call(imgs, function (im) {
            im.src = src;
            im.style.display = 'block';
            var fb = im.parentNode && im.parentNode.querySelector('.sf80-thumb-fb');
            if (fb) fb.style.display = 'none';
          });
        } else {
          _thumbMiss[key] = true;
        }
      })
      .catch(function () {
        delete _thumbInflight[key];
        _thumbMiss[key] = true;
      });
    return '';
  }

  /* ------------------------------------------------------------------------
     4. UNIFIED OFFLINE LEXICON AGGREGATOR (PONS + 200 NOUNS + 69 VERBS + MY VOCAB)
     ------------------------------------------------------------------------ */
  var _cachedPackEntries = null;

  function mapDomainToPonsChapter(dom, sg, en) {
    var hay = (String(dom || '') + ' ' + String(sg || '') + ' ' + String(en || '')).toLowerCase();
    if (/vde|strom|schalt|kabel|schutz|elektro|werk|montage|prüf/.test(hay)) return 'ch09';
    if (/it|software|sps|sensor|daten|system|schnittstelle/.test(hay)) return 'ch10';
    if (/arzt|krank|fieber|klinik|apotheke|gesund|schmerz/.test(hay)) return 'ch06';
    if (/bahn|zug|gleis|auto|fahrrad|verkehr|bus|flug|hotel|reise/.test(hay)) return /hotel|reise|urlaub/.test(hay) ? 'ch12' : 'ch07';
    if (/amt|behörde|steuer|vertrag|antrag|frist|post|bank|konto/.test(hay)) return 'ch04';
    if (/schule|lehrer|unterricht|büro|studium|prüfung/.test(hay)) return 'ch05';
    if (/essen|brot|kaffee|küche|supermarkt|kaufen/.test(hay)) return 'ch03';
    if (/haus|wohnung|zimmer|kühlschrank|steckdose|heiz|tür|fenster/.test(hay)) return 'ch02';
    if (/sport|park|wetter|regen|freizeit/.test(hay)) return 'ch08';
    if (/energie|umwelt|solar|wärme/.test(hay)) return 'ch11';
    if (/kind|baby|familie|mutter|vater|sohn/.test(hay)) return 'ch01';
    return 'ch04';
  }

  function loadAllOfflineLexiconEntries() {
    if (!_cachedPackEntries) {
      _cachedPackEntries = [];
      /* A. 200 Core Nouns from grammar-vocab.pack.js */
      if (typeof TELC.loadPack === 'function') {
        try {
          var gv = TELC.loadPack('grammar-vocab', function (raw) {
            var out = [], inVoc = false, idx = 0;
            String(raw || '').split('\n').forEach(function (line) {
              var t = line.trim();
              if (!t) return;
              if (t === '[VOCAB200]') { inVoc = true; return; }
              if (/^\[[A-Z0-9_]+\]$/.test(t)) { inVoc = false; return; }
              if (inVoc) {
                t.split(';').forEach(function (chunk) {
                  var p = chunk.trim().split('|');
                  if (p.length < 6) return;
                  idx++;
                  var weak = p[5].slice(-1) === '*';
                  var dom = weak ? p[5].slice(0, -1) : p[5];
                  out.push({
                    id: 'gv_' + idx,
                    g: p[0],
                    sg: p[1],
                    pl: p[2],
                    en: p[3],
                    cefr: p[4],
                    weakN: weak,
                    ch: mapDomainToPonsChapter(dom, p[1], p[3]),
                    icon: p[0] === 'm' ? '🟦' : p[0] === 'n' ? '🟩' : '🟥',
                    wiki: p[1]
                  });
                });
              }
            });
            return out;
          });
          if (Array.isArray(gv)) _cachedPackEntries = _cachedPackEntries.concat(gv);
        } catch (e) {}

        /* B. 69 Irregular & Core Verbs from verbs.pack.js */
        try {
          var vp = TELC.loadPack('verbs', function (raw) {
            var vList = [], cur = '';
            String(raw || '').split('\n').forEach(function (line) {
              var t = line.trim();
              if (!t) return;
              var m = t.match(/^\[([A-Z0-9_]+)\]$/);
              if (m) { cur = m[1]; return; }
              if (cur === 'VERBS69' || cur === 'V69' || t.split('|').length === 6) {
                var p = t.split('|');
                if (p.length >= 6 && /^[a-zäöüß·-]+$/i.test(p[0].trim())) {
                  vList.push({
                    id: 'vb69_' + vList.length,
                    isVerb: true,
                    g: 'v',
                    sg: p[0].trim(),
                    pres3: p[1].trim(),
                    praet: p[2].trim(),
                    part2: p[3].trim(),
                    aux: p[4].trim(),
                    en: p[5].trim(),
                    cefr: 'A2–B2',
                    ch: mapDomainToPonsChapter('verb', p[0], p[5]),
                    icon: '🔥'
                  });
                }
              }
            });
            return vList;
          });
          if (Array.isArray(vp)) _cachedPackEntries = _cachedPackEntries.concat(vp);
        } catch (e2) {}
      }
    }

    /* Combine PONS Visual Seed + Atomic Deck + Saved PONS OCR/AI Cards + User My Vocab + Pack Entries */
    var seen = {};
    var combined = [];
    var pushUnique = function (item) {
      if (!item || !item.sg) return;
      var k = (item.isVerb ? 'v:' : 'n:') + String(item.sg).toLowerCase().trim();
      if (seen[k]) return;
      seen[k] = true;
      combined.push(item);
    };

    var st = TELC.state || {};
    (st.ponsSavedEntriesV2480 || []).forEach(pushUnique);
    PONS_VISUAL_SEED.forEach(pushUnique);

    if (TELC.AtomicGerman && Array.isArray(TELC.AtomicGerman.ATOMIC_CARDS)) {
      TELC.AtomicGerman.ATOMIC_CARDS.forEach(function (c) {
        pushUnique({
          id: 'at_' + c.id,
          g: c.g,
          sg: c.sg,
          pl: String(c.pl || '').replace(/^die\s+/i, ''),
          en: c.en,
          cefr: c.cefr,
          weakN: Boolean(c.weakN),
          ch: mapDomainToPonsChapter(c.dom, c.sg, c.en),
          icon: c.dom === 'vde' ? '⚡' : c.dom === 'amt' ? '🏛️' : '🏠',
          wiki: c.sg,
          chunk: c.verbChunk ? (c.verbChunk + ' (' + (c.aux || 'haben') + ')') : '',
          ex: c.exDe,
          exEn: c.exEn
        });
      });
    }

    ((st.vocabCustomDeck || []).filter(function (w) { return w && !w.deleted; })).forEach(function (w) {
      pushUnique({
        id: 'my_' + (w.id || w.sg),
        g: w.g === 'm' || w.g === 'f' || w.g === 'n' ? w.g : 'n',
        sg: w.sg,
        pl: w.pl || '',
        en: w.en || '',
        cefr: w.cefr || 'B1',
        weakN: Boolean(w.weak),
        ch: mapDomainToPonsChapter(w.dom, w.sg, w.en),
        icon: '🃏',
        wiki: w.wiki || w.sg,
        ex: w.s1 ? String(w.s1).replace(/\{[a-z]+:([^}]+)\}/gi, '$1') : '',
        exEn: w.s1En || ''
      });
    });

    _cachedPackEntries.forEach(pushUnique);
    return combined;
  }

  function searchDictionaryOffline(queryRaw, chapterFilter) {
    var all = loadAllOfflineLexiconEntries();
    var q = String(queryRaw || '').trim().toLowerCase().replace(/^(der|die|das|to)\s+/i, '');
    var ch = chapterFilter || 'ALL';

    var filtered = all.filter(function (it) {
      if (ch !== 'ALL' && it.ch !== ch) return false;
      if (!q) return true;
      var hay = [it.sg, it.pl, it.en, it.syn, it.chunk, it.pres3, it.part2].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (q) {
      filtered.sort(function (a, b) {
        var aExact = String(a.sg).toLowerCase() === q || String(a.en).toLowerCase() === q ? 0 : 1;
        var bExact = String(b.sg).toLowerCase() === q || String(b.en).toLowerCase() === q ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        var aPre = String(a.sg).toLowerCase().indexOf(q) === 0 ? 0 : 1;
        var bPre = String(b.sg).toLowerCase().indexOf(q) === 0 ? 0 : 1;
        return aPre - bPre;
      });
    }

    return filtered.slice(0, q ? 36 : 24);
  }

  /* ------------------------------------------------------------------------
     5. TIER 3 CLOUD TRANSLATE V2 + GEMINI DEEP LOOKUP & PONS PAGE CAMERA OCR
     ------------------------------------------------------------------------ */
  var GCLOUD_SUITE_LS = 'telc_gcloud_suite_v2440';
  var GCLOUD_SESS_KEY = 'telc_gcloud_suite_sess_key_v2440';
  var GCLOUD_USAGE_LS = 'telc_gcloud_usage_v2440';

  function readLocalJson(k, fb) {
    try { var r = window.localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; }
  }
  function writeLocalJson(k, v) {
    try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }

  function resolveGCloudKeyWithGuard(serviceName, unitsNeeded) {
    var sessKey = '';
    try { sessKey = window.sessionStorage.getItem(GCLOUD_SESS_KEY) || ''; } catch (e) {}
    var cfg = readLocalJson(GCLOUD_SUITE_LS, {}) || {};
    var key = String(sessKey || cfg.apiKey || cfg.gcloudKey || cfg.key || '').trim();
    if (!key || cfg.postTrialFreeLock) return '';
    if (serviceName === 'visionPages' && cfg.visionEnabled === false) return '';
    if (serviceName === 'translateChars' && cfg.fastTranslateEnabled === false) return '';

    var caps95 = { visionPages: 950, translateChars: 475000 };
    var usg = readLocalJson(GCLOUD_USAGE_LS, {}) || {};
    var curMonth = new Date().toISOString().slice(0, 7);
    var curVal = (usg.month === curMonth) ? Number(usg[serviceName] || 0) : 0;
    if (caps95[serviceName] && (curVal + (unitsNeeded || 1)) > caps95[serviceName]) return '';
    return key;
  }

  function recordGCloudUsage(serviceName, delta) {
    var usg = readLocalJson(GCLOUD_USAGE_LS, {}) || {};
    var curMonth = new Date().toISOString().slice(0, 7);
    if (usg.month !== curMonth) {
      usg = { month: curMonth };
    }
    usg[serviceName] = Number(usg[serviceName] || 0) + (Number(delta) || 1);
    writeLocalJson(GCLOUD_USAGE_LS, usg);
  }

  var ui = {
    query: '',
    chapter: 'ALL',
    deepBusy: false,
    deepCard: null,
    dwdsWord: '',
    dwdsInfo: '',
    dwdsBusy: false,
    ocrBusy: false,
    ocrPageItems: [],         /* [{ g, art, sg, pl, en, quizGuess }] */
    ocrQuizMode: false
  };

  function runDeepBidirectionalLookup() {
    var q = String(ui.query || '').trim();
    if (!q) {
      toast('Type a German or English Term', 'Enter any word or technical term to run a deep dictionary lookup.');
      return;
    }

    var st = TELC.state;
    if (st) {
      st.ponsRecentSearchesV2480 = [q].concat((st.ponsRecentSearchesV2480 || []).filter(function (x) { return x !== q; })).slice(0, 8);
      TELC.saveState();
    }

    /* Prefer Personal Gemini FAST JSON card for rich plural + valency + PONS chapter mapping */
    if (typeof TELC.callAI === 'function' && (!TELC.hasPersonalKey || TELC.hasPersonalKey())) {
      ui.deepBusy = true;
      refreshDictUi();
      var sys = 'You are a PONS DaF & DIN VDE German-English Visual Dictionary lexicographer. Given a German or English query, return ONLY valid JSON for the best German headword: {"isVerb":boolean,"g":"m"|"f"|"n"|"v","sg":"German noun without article OR verb infinitive","pl":"plural form with ending hint e.g. Steckdosen (-n) or verb principal parts","weakN":boolean,"en":"concise English meaning","cefr":"A1"|"A2"|"B1"|"B2"|"C1","ch":"ch01".."ch13","chunk":"verb-preposition-case chunk or collocation","ex":"natural German example sentence","exEn":"English translation"}';
      TELC.callAI({
        taskId: 'v2480-pons-deep-dict',
        tier: 'FAST',
        _skipLifeContext: true,
        expectJson: true,
        system: sys,
        prompt: 'Lookup term: ' + q,
        onSuccess: function (res) {
          ui.deepBusy = false;
          if (res && res.sg) {
            ui.deepCard = {
              id: 'deep_' + Date.now().toString(36),
              isVerb: Boolean(res.isVerb || res.g === 'v'),
              g: /^(m|f|n|v)$/.test(res.g || '') ? res.g : 'n',
              sg: String(res.sg).replace(/^(der|die|das)\s+/i, '').trim(),
              pl: String(res.pl || ''),
              weakN: Boolean(res.weakN),
              en: String(res.en || ''),
              cefr: String(res.cefr || 'B2'),
              ch: /^ch(0[1-9]|1[0-3])$/.test(res.ch || '') ? res.ch : mapDomainToPonsChapter('', res.sg, res.en),
              icon: '✨',
              wiki: String(res.sg).replace(/^(der|die|das)\s+/i, '').trim(),
              chunk: String(res.chunk || ''),
              ex: String(res.ex || ''),
              exEn: String(res.exEn || '')
            };
            touchMomentum(1);
          }
          refreshDictUi();
        },
        onError: function () {
          ui.deepBusy = false;
          runCloudTranslateFallbackLookup(q);
        }
      });
      return;
    }
    runCloudTranslateFallbackLookup(q);
  }

  function runCloudTranslateFallbackLookup(q) {
    var tKey = resolveGCloudKeyWithGuard('translateChars', q.length);
    if (!tKey) {
      var localGuess = (TELC.AtomicGerman && TELC.AtomicGerman.analyzeGermanTermLocal)
        ? TELC.AtomicGerman.analyzeGermanTermLocal(q)
        : null;
      if (localGuess) {
        ui.deepCard = {
          id: 'heur_' + Date.now().toString(36),
          isVerb: Boolean(localGuess.isVerb),
          g: localGuess.isVerb ? 'v' : (localGuess.g || 'n'),
          sg: localGuess.sg || localGuess.verbChunk || q,
          pl: localGuess.pl || '',
          weakN: Boolean(localGuess.weakN),
          en: localGuess.en || 'Offline morphological match (connect Cloud Translate / Gemini for English gloss)',
          cefr: localGuess.cefr || 'B1–B2',
          ch: 'ch09',
          icon: '🔎',
          chunk: localGuess.verbChunk || ''
        };
        refreshDictUi();
      } else {
        toast('Offline Dictionary Active', 'Connect your free Gemini API key or Cloud Translate key in Settings -> AI / Cloud to look up rare external words.');
      }
      return;
    }

    ui.deepBusy = true;
    refreshDictUi();
    var looksEn = /\b(the|to|wire|socket|switch|doctor|train|invoice|report)\b/i.test(q) || !/[äöüßÄÖÜ]/.test(q) && /^[a-z\s-]+$/.test(q);
    var target = looksEn ? 'de' : 'en';

    fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(tKey), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: q, target: target, format: 'text' })
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        ui.deepBusy = false;
        var tr = d && d.data && d.data.translations && d.data.translations[0] && d.data.translations[0].translatedText;
        if (tr) {
          recordGCloudUsage('translateChars', q.length);
          var deSide = target === 'de' ? tr : q;
          var enSide = target === 'de' ? q : tr;
          var cleanNoun = deSide.replace(/^(der|die|das|ein|eine)\s+/i, '').trim();
          var morph = (TELC.AtomicGerman && TELC.AtomicGerman.analyzeGermanTermLocal)
            ? TELC.AtomicGerman.analyzeGermanTermLocal(cleanNoun)
            : null;
          var g = /^der\s/i.test(deSide) ? 'm' : /^die\s/i.test(deSide) ? 'f' : /^das\s/i.test(deSide) ? 'n' : ((morph && morph.g) || 'n');
          ui.deepCard = {
            id: 'trv2_' + Date.now().toString(36),
            isVerb: Boolean(morph && morph.isVerb),
            g: (morph && morph.isVerb) ? 'v' : g,
            sg: cleanNoun,
            pl: (morph && morph.pl) ? String(morph.pl).replace(/^die\s+/i, '') : '',
            weakN: Boolean(morph && morph.weakN),
            en: enSide,
            cefr: 'B1–B2',
            ch: mapDomainToPonsChapter('', cleanNoun, enSide),
            icon: '⚡',
            wiki: cleanNoun,
            chunk: (morph && morph.verbChunk) || ''
          };
        }
        refreshDictUi();
      })
      .catch(function () {
        ui.deepBusy = false;
        refreshDictUi();
      });
  }

  /* PONS Physical Page Camera Scanner: Extracts printed "der/die/das Noun" labels */
  function downscalePageImageToBase64(file) {
    return new Promise(function (resolve, reject) {
      var rd = new FileReader();
      rd.onerror = function () { reject(new Error('Could not read PONS page photo.')); };
      rd.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { reject(new Error('Invalid image format.')); };
        img.onload = function () {
          var scale = Math.min(1, 1280 / Math.max(img.width || 900, img.height || 1200));
          var w = Math.max(1, Math.round(img.width * scale));
          var h = Math.max(1, Math.round(img.height * scale));
          var cv = document.createElement('canvas');
          cv.width = w;
          cv.height = h;
          cv.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL('image/jpeg', 0.84).replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, ''));
        };
        img.src = ev.target.result;
      };
      rd.readAsDataURL(file);
    });
  }

  function parsePonsPageGermanNouns(ocrText) {
    var found = [];
    var seen = {};
    /* Matches PONS Bildwoerterbuch printed labels such as "12 der Sicherungskasten" or "die Steckdose, -n" */
    var rx = /\b(der|die|das)\s+([A-ZÄÖÜ][A-Za-zÄÖÜäöüß-]{2,34})(?:\s*[,(]\s*([¨a-zA-Zäöüß-]{1,8})[)]?)?/g;
    var m;
    while ((m = rx.exec(String(ocrText || ''))) !== null) {
      var art = m[1].toLowerCase();
      var sg = m[2].trim();
      if (/^(Mann|Frau|Kind|Seite|Kapitel|Bild|Deutsch)$/i.test(sg) && found.length > 4) continue;
      var low = sg.toLowerCase();
      if (seen[low]) continue;
      seen[low] = true;
      var g = art === 'der' ? 'm' : art === 'die' ? 'f' : 'n';
      found.push({
        g: g,
        art: art,
        sg: sg,
        pl: m[3] ? ('(' + m[3] + ')') : '',
        en: '',
        quizGuess: ''
      });
      if (found.length >= 16) break;
    }
    return found;
  }

  function handlePonsBookPagePhoto(file) {
    if (!file) return;
    var vKey = resolveGCloudKeyWithGuard('visionPages', 1);
    if (!vKey) {
      toast('Cloud Vision Key Needed', 'Enable Cloud Vision API on your AIza... key in Settings -> Cloud (1,000 free pages/mo) to scan physical PONS book spreads.');
      return;
    }
    ui.ocrBusy = true;
    ui.ocrPageItems = [];
    refreshDictUi();

    downscalePageImageToBase64(file)
      .then(function (b64) {
        return fetch('https://vision.googleapis.com/v1/images:annotate?key=' + encodeURIComponent(vKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requests: [{
              image: { content: b64 },
              features: [{ type: 'DOCUMENT_TEXT_DETECTION', maxResults: 1 }]
            }]
          })
        });
      })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (res) {
        var txt = (res && res.responses && res.responses[0] && res.responses[0].fullTextAnnotation && res.responses[0].fullTextAnnotation.text) || '';
        if (txt) recordGCloudUsage('visionPages', 1);
        var items = parsePonsPageGermanNouns(txt);
        if (!items.length) {
          ui.ocrBusy = false;
          refreshDictUi();
          toast('No Printed der/die/das Labels Found', 'Hold the camera flat above a numbered PONS Bildwörterbuch spread in good light.');
          return null;
        }
        /* Batch-enrich English meanings via Cloud Translate v2 under 95% EUR 0.00 Guard */
        var words = items.map(function (it) { return it.art + ' ' + it.sg; });
        var charCount = words.join(' ').length;
        var tKey = resolveGCloudKeyWithGuard('translateChars', charCount);
        if (!tKey) {
          ui.ocrPageItems = items;
          ui.ocrBusy = false;
          refreshDictUi();
          toast('Extracted ' + items.length + ' PONS Visual Nouns!', 'Tap Gender Quiz or + Harvest All to Anki SRS.');
          return null;
        }
        return fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(tKey), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: words, source: 'de', target: 'en', format: 'text' })
        })
          .then(function (trRes) { return trRes.ok ? trRes.json() : null; })
          .then(function (trData) {
            var trs = (trData && trData.data && trData.data.translations) || [];
            if (trs.length) recordGCloudUsage('translateChars', charCount);
            items.forEach(function (it, idx) {
              var rawEn = (trs[idx] && trs[idx].translatedText) || '';
              it.en = rawEn.replace(/^the\s+/i, '').trim();
            });
            ui.ocrPageItems = items;
            ui.ocrBusy = false;
            touchMomentum(3);
            refreshDictUi();
            toast('📷 Scanned PONS Spread (' + items.length + ' Nouns)!', 'Auto-translated under EUR 0.00 Free Tier. Try the 1-Tap Gender Quiz or Harvest to SRS!');
          });
      })
      .catch(function (err) {
        ui.ocrBusy = false;
        refreshDictUi();
        toast('PONS Page Scan Notice', (err && err.message) || 'Could not complete Vision OCR.');
      });
  }

  function harvestEntryToSrsAndDict(entry, silent) {
    if (!entry || !entry.sg || !TELC.state) return false;
    var st = TELC.state;
    var card = {
      g: entry.isVerb ? 'x' : (entry.g || 'n'),
      sg: entry.sg,
      pl: entry.pl || (entry.part2 ? (entry.pres3 + ' • ' + entry.praet + ' • ' + (entry.aux === 'sein' ? 'ist ' : 'hat ') + entry.part2) : ''),
      en: entry.en || '',
      cefr: entry.cefr || 'B1–B2',
      dom: entry.ch === 'ch09' ? 'vde' : 'pons',
      s1: entry.ex || ('Im PONS Bildwörterbuch lerne ich: ' + (entry.isVerb ? entry.sg : ((entry.g === 'm' ? 'der ' : entry.g === 'f' ? 'die ' : 'das ') + entry.sg)) + '.'),
      s1En: entry.exEn || entry.en || ''
    };

    var added = 0;
    if (TELC.LexiconBus && typeof TELC.LexiconBus.harvestWords === 'function') {
      added = TELC.LexiconBus.harvestWords([card], '📖 PONS Dictionary');
    } else {
      st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
      var dup = st.vocabCustomDeck.some(function (w) { return w && !w.deleted && String(w.sg).toLowerCase() === String(card.sg).toLowerCase(); });
      if (!dup) {
        st.vocabCustomDeck.unshift(Object.assign({ id: 'pons_' + Date.now().toString(36) }, card));
        added = 1;
      }
    }

    /* Also persist deep/OCR cards inside ponsSavedEntriesV2480 */
    if (String(entry.id || '').indexOf('deep_') === 0 || String(entry.id || '').indexOf('trv2_') === 0 || String(entry.id || '').indexOf('ocr_') === 0) {
      st.ponsSavedEntriesV2480 = Array.isArray(st.ponsSavedEntriesV2480) ? st.ponsSavedEntriesV2480 : [];
      if (!st.ponsSavedEntriesV2480.some(function (x) { return x && String(x.sg).toLowerCase() === String(entry.sg).toLowerCase(); })) {
        st.ponsSavedEntriesV2480.unshift(entry);
      }
    }
    TELC.saveState();
    if (!silent) {
      toast(added ? '🃏 Added to Visual Anki SRS & Orbit!' : '✓ Already in Visual Anki SRS', card.sg + (card.en ? (' -> ' + card.en) : ''));
    }
    return added > 0;
  }

  function queryDwdsForEntry(wordRaw) {
    var w = String(wordRaw || '').trim();
    if (!w) return;
    ui.dwdsWord = w;
    ui.dwdsBusy = true;
    ui.dwdsInfo = '';
    refreshDictUi();

    fetch('https://www.dwds.de/api/wb/snippet/?q=' + encodeURIComponent(w))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (arr) {
        ui.dwdsBusy = false;
        if (Array.isArray(arr) && arr[0]) {
          ui.dwdsInfo = (arr[0].lemma || w) + (arr[0].wortart ? (' • ' + arr[0].wortart) : '') + ' — Verified in Academy of Sciences DWDS Corpus.';
        } else {
          ui.dwdsInfo = w + ' — Compound/technical term ready for DWDS Wortprofil lookup.';
        }
        refreshDictUi();
      })
      .catch(function () {
        ui.dwdsBusy = false;
        ui.dwdsInfo = 'Offline mode — connect online to query live DWDS Wortprofil collocations.';
        refreshDictUi();
      });
  }

  /* ------------------------------------------------------------------------
     6. UI RENDERERS
     ------------------------------------------------------------------------ */
  function chapterShortLabel(chId) {
    for (var i = 0; i < PONS_CHAPTERS.length; i++) {
      if (PONS_CHAPTERS[i].id === chId) return PONS_CHAPTERS[i].short;
    }
    return 'PONS DaF';
  }

  function renderDictionaryEntryCard(e) {
    if (e.isVerb || e.g === 'v') {
      var auxBadge = e.aux === 'sein' ? 'ist (sein)' : 'hat (haben)';
      return '<div class="sf80-verb-card flex gap-3 items-start text-xs">' +
        '<div class="sf80-thumb-frame">' +
          '<span class="text-2xl">' + esc(e.icon || '🔥') + '</span>' +
          '<span class="text-[9px] font-black text-amber-800 mt-0.5">VERB</span>' +
        '</div>' +
        '<div class="min-w-0 flex-1 space-y-1">' +
          '<div class="flex items-center justify-between gap-1">' +
            '<span class="tg bg-amber-500 text-slate-950 font-black">VERB • ' + esc(auxBadge) + '</span>' +
            '<span class="text-[10px] font-bold opacity-75 truncate">' + esc(chapterShortLabel(e.ch)) + ' • ' + esc(e.cefr || 'A2–B2') + '</span>' +
          '</div>' +
          '<div class="text-sm font-black">' + esc(e.sg) + '</div>' +
          (e.part2
            ? '<div class="text-[11px] font-mono font-bold text-amber-900 dark:text-amber-300">' +
                esc(e.pres3 + ' • ' + e.praet + ' • ' + (e.aux === 'sein' ? 'ist ' : 'hat ') + e.part2) +
              '</div>'
            : (e.pl ? '<div class="text-[11px] font-mono font-bold">' + esc(e.pl) + '</div>' : '')) +
          '<div class="font-extrabold">🇬🇧 ' + esc(e.en) + '</div>' +
          (e.chunk ? '<div class="text-[11px] font-mono text-indigo-700 font-bold">🔗 ' + esc(e.chunk) + '</div>' : '') +
          '<div class="pt-1 flex flex-wrap items-center justify-between gap-1">' +
            '<div class="flex items-center gap-1">' +
              '<button type="button" data-v2480d-act="speak" data-txt="' + esc(e.sg + (e.part2 ? (', ' + e.pres3 + ', ' + e.part2) : '')) + '" class="bg !py-0.5 !px-2 text-[11px] font-bold">🔊</button>' +
              '<button type="button" data-v2480d-act="dwds" data-w="' + esc(e.sg.replace(/·/g, '')) + '" class="bg !py-0.5 !px-2 text-[10px] font-bold">DWDS</button>' +
            '</div>' +
            '<button type="button" data-v2480d-act="add-srs" data-id="' + esc(e.id) + '" class="bp !py-0.5 !px-2.5 text-[10px] font-extrabold">+ SRS</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    var art = e.g === 'm' ? 'der' : e.g === 'f' ? 'die' : 'das';
    var cardCls = e.g === 'm' ? 'sf70-gender-der' : e.g === 'n' ? 'sf70-gender-das' : 'sf70-gender-die';
    var badgeCls = e.g === 'm' ? 'bg-blue-600 text-white' : e.g === 'n' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white';
    var thumbKey = String(e.id || e.sg);
    var thumbSrc = requestWikiThumb(e);

    return '<div class="' + cardCls + ' flex gap-3 items-start text-xs !text-left">' +
      '<div class="sf80-thumb-frame">' +
        '<img data-sf80-thumb="' + esc(thumbKey) + '" src="' + esc(thumbSrc || '') + '" alt="' + esc(e.sg) + '" style="display:' + (thumbSrc ? 'block' : 'none') + ';" />' +
        '<div class="sf80-thumb-fb flex-col items-center justify-center" style="display:' + (thumbSrc ? 'none' : 'flex') + ';">' +
          '<span class="text-2xl">' + esc(e.icon || '📘') + '</span>' +
          '<span class="text-[8px] font-black opacity-65 mt-0.5">PONS</span>' +
        '</div>' +
      '</div>' +
      '<div class="min-w-0 flex-1 space-y-1">' +
        '<div class="flex flex-wrap items-center justify-between gap-1">' +
          '<div class="flex items-center gap-1">' +
            '<span class="px-1.5 py-0.5 rounded text-[10px] font-black ' + badgeCls + '">' + art.toUpperCase() + '</span>' +
            (e.weakN ? '<span class="px-1.5 py-0.5 rounded text-[10px] font-black bg-amber-200 text-amber-950">n-Dekl. (-en)</span>' : '') +
          '</div>' +
          '<span class="text-[10px] font-bold opacity-80 truncate">' + esc(chapterShortLabel(e.ch)) + ' • ' + esc(e.cefr || 'B1') + '</span>' +
        '</div>' +
        '<div class="text-sm font-black">' + esc(art + ' ' + e.sg) + (e.pl ? (' <span class="text-xs font-bold opacity-80">• ' + esc(e.pl) + '</span>') : '') + '</div>' +
        '<div class="font-extrabold">🇬🇧 ' + esc(e.en) + '</div>' +
        (e.chunk ? '<div class="text-[11px] font-mono font-bold opacity-90">🔗 ' + esc(e.chunk) + '</div>' : '') +
        (e.ex ? '<div class="text-[11px] italic opacity-85 leading-snug">„' + esc(e.ex) + '“</div>' : '') +
        '<div class="pt-1 flex flex-wrap items-center justify-between gap-1">' +
          '<div class="flex items-center gap-1">' +
            '<button type="button" data-v2480d-act="speak" data-txt="' + esc(art + ' ' + e.sg + (e.ex ? ('. ' + e.ex) : '')) + '" class="bg !py-0.5 !px-2 text-[11px] font-bold">🔊</button>' +
            '<button type="button" data-v2480d-act="dwds" data-w="' + esc(e.sg) + '" class="bg !py-0.5 !px-2 text-[10px] font-bold">DWDS</button>' +
          '</div>' +
          '<button type="button" data-v2480d-act="add-srs" data-id="' + esc(e.id) + '" class="bp !py-0.5 !px-2.5 text-[10px] font-extrabold">+ SRS</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderOcrWorkbenchHtml() {
    if (!ui.ocrPageItems.length && !ui.ocrBusy) return '';
    if (ui.ocrBusy) {
      return '<div class="sf70-panel border-indigo-400 text-xs font-extrabold">⏳ Scanning your PONS Bildwörterbuch spread &amp; fetching English glosses under the 95% EUR 0.00 Free-Tier Guard...</div>';
    }

    return '<div class="sf70-panel border-2 border-indigo-400 space-y-2.5 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<div class="font-black text-sm">📷 Scanned PONS Bildwörterbuch Spread (' + ui.ocrPageItems.length + ' Visual Nouns Extracted)</div>' +
          '<div class="opacity-75">Test your spatial der/die/das recall on this physical book page or harvest all nouns straight into Anki SRS!</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-v2480d-act="tog-ocr-quiz" class="' + (ui.ocrQuizMode ? 'bp' : 'ba') + ' !py-1 !px-2.5 text-xs font-extrabold">🎯 ' + (ui.ocrQuizMode ? 'Show Articles' : '1-Tap Gender Quiz') + '</button>' +
          '<button type="button" data-v2480d-act="harvest-all-ocr" class="bp !py-1 !px-3 text-xs font-extrabold">+ Harvest All ' + ui.ocrPageItems.length + ' to SRS</button>' +
          '<button type="button" data-v2480d-act="clear-ocr" class="bg !py-1 !px-2 text-xs font-bold">&times;</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' +
        ui.ocrPageItems.map(function (it, idx) {
          if (ui.ocrQuizMode) {
            var guessed = it.quizGuess;
            var ok = guessed && guessed === it.art;
            return '<div class="sf70-subpanel space-y-1.5">' +
              '<div class="font-black text-sm">' + (ok ? esc(it.art + ' ') : '___ ') + esc(it.sg) + '</div>' +
              (it.en ? '<div class="text-[11px] opacity-80">🇬🇧 ' + esc(it.en) + '</div>' : '') +
              '<div class="flex items-center gap-1">' +
                ['der', 'das', 'die'].map(function (artOpt) {
                  var activeCls = guessed === artOpt ? (artOpt === it.art ? 'bg-emerald-600 text-white' : 'bg-amber-200 text-amber-950') : 'bg-slate-100 text-slate-800';
                  return '<button type="button" data-v2480d-act="ocr-guess" data-idx="' + idx + '" data-art="' + artOpt + '" class="px-2.5 py-1 rounded-lg text-[11px] font-black ' + activeCls + '">' + artOpt + '</button>';
                }).join('') +
              '</div>' +
            '</div>';
          }
          return '<div class="sf70-subpanel flex items-center justify-between gap-2">' +
            '<div class="min-w-0">' +
              '<div class="font-black truncate">' + esc(it.art + ' ' + it.sg + ' ' + it.pl) + '</div>' +
              (it.en ? '<div class="text-[11px] opacity-80 truncate">🇬🇧 ' + esc(it.en) + '</div>' : '') +
            '</div>' +
            '<button type="button" data-v2480d-act="harvest-one-ocr" data-idx="' + idx + '" class="ba !py-0.5 !px-2 text-[10px] font-extrabold shrink-0">+ SRS</button>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function renderMainPonsDictionaryPlugin() {
    ensureOwnedPonsOnShelf();
    var hits = searchDictionaryOffline(ui.query, ui.chapter);
    var activeChapterObj = PONS_CHAPTERS.filter(function (c) { return c.id === ui.chapter; })[0] || PONS_CHAPTERS[0];
    var recents = (TELC.state && TELC.state.ponsRecentSearchesV2480) || [];

    return '<div id="v2480-ponsdict-root" class="space-y-3">' +
      /* Header & Owned PONS Book Companion Bar */
      '<div class="sf70-panel space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<div class="text-[10px] font-black uppercase tracking-wider text-indigo-600">⚡ CORE BUILDERS • BIDIRECTIONAL VISUAL LEXICON</div>' +
            '<h3 class="text-sm sm:text-base font-black">📖 German Dictionary &amp; PONS Bildwörterbuch Deutsch als Fremdsprache</h3>' +
            '<p class="text-xs opacity-75">Search 300+ offline nouns, 69 verb grids &amp; VDE terms in 0ms, or run a Deep DE&harr;EN Lookup &amp; snap any page of your physical PONS book!</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-emerald-100 text-emerald-900 font-extrabold text-[11px]">✓ Owned on My Shelf (13 Kapitel)</span>' +
            '<label class="cursor-pointer bp !py-1.5 !px-3 text-xs font-extrabold inline-flex items-center gap-1.5">' +
              '<span>📷 Snap PONS Book Page</span>' +
              '<input type="file" accept="image/*" capture="environment" data-v2480d-file="pons-page" class="hidden" />' +
            '</label>' +
          '</div>' +
        '</div>' +

        /* Search Input + Deep Lookup Action */
        '<div class="flex flex-wrap items-center gap-2">' +
          '<input id="v2480-dict-in" type="text" data-v2480d-in="query" value="' + esc(ui.query) + '" placeholder="Search German or English (e.g. Schutzleiter, Steckdose, pediatrician, anschließen)..." class="in flex-1 min-w-[215px] text-xs sm:text-sm font-semibold" />' +
          (ui.query
            ? '<button type="button" data-v2480d-act="clear-q" class="bg !py-2 !px-2.5 text-xs font-bold" title="Clear search">&times;</button>'
            : '') +
          '<button type="button" data-v2480d-act="deep-lookup" class="bp !py-2 !px-3.5 text-xs font-extrabold">' +
            (ui.deepBusy ? '⏳ Looking up...' : '✨ Deep Lookup (DE ⇄ EN)') +
          '</button>' +
        '</div>' +

        (recents.length
          ? '<div class="flex flex-wrap items-center gap-1 text-[11px]">' +
              '<span class="font-bold opacity-65">Recent:</span>' +
              recents.map(function (r) {
                return '<button type="button" data-v2480d-act="recent-q" data-q="' + esc(r) + '" class="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-50 text-slate-700 font-semibold">' + esc(r) + '</button>';
              }).join('') +
            '</div>'
          : '') +

        /* 13 PONS Bildwoerterbuch Thematic Chapter Chips */
        '<div class="sf80-pons-rail">' +
          PONS_CHAPTERS.map(function (ch) {
            var on = ui.chapter === ch.id;
            return '<button type="button" data-v2480d-act="set-ch" data-ch="' + ch.id + '" class="sf80-pons-chip ' + (on ? 'bp' : 'bg') + '">' +
              esc(ch.icon + ' ' + ch.short) +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      renderOcrWorkbenchHtml() +

      /* Deep AI / Cloud Translate Lookup Result Card */
      (ui.deepCard
        ? '<div class="sf70-panel border-2 border-emerald-400 space-y-2">' +
            '<div class="flex items-center justify-between text-xs">' +
              '<span class="tg bg-emerald-600 text-white font-black">✨ LIVE DEEP DICTIONARY RESULT</span>' +
              '<button type="button" data-v2480d-act="close-deep" class="bg !py-0.5 !px-2 text-xs font-bold">&times;</button>' +
            '</div>' +
            renderDictionaryEntryCard(ui.deepCard) +
          '</div>'
        : '') +

      /* DWDS Academy Corpus Strip (When DWDS clicked on any entry) */
      (ui.dwdsWord
        ? '<div class="sf70-subpanel border-indigo-300 flex flex-wrap items-center justify-between gap-2 text-xs">' +
            '<div><strong>📚 DWDS Academy Corpus (' + esc(ui.dwdsWord) + '):</strong> ' + (ui.dwdsBusy ? 'Querying dwds.de...' : esc(ui.dwdsInfo)) + '</div>' +
            '<div class="flex items-center gap-1.5">' +
              '<a href="https://www.dwds.de/wb/' + encodeURIComponent(ui.dwdsWord) + '" target="_blank" rel="noopener noreferrer" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">Open DWDS Wortprofil Cloud &nearr;</a>' +
              '<button type="button" data-v2480d-act="close-dwds" class="bg !py-0.5 !px-2 text-xs font-bold">&times;</button>' +
            '</div>' +
          '</div>'
        : '') +

      /* Results Grid */
      '<div class="sf70-panel space-y-2.5">' +
        '<div class="flex items-center justify-between text-xs">' +
          '<span class="font-black">' + esc(activeChapterObj.icon + ' ' + activeChapterObj.title) + '</span>' +
          '<span class="font-bold opacity-70">' + hits.length + ' visual entry card(s) shown</span>' +
        '</div>' +
        (hits.length
          ? '<div class="sf80-dict-grid">' + hits.map(renderDictionaryEntryCard).join('') + '</div>'
          : '<div class="sf70-subpanel text-xs flex flex-wrap items-center justify-between gap-2">' +
              '<span>No offline pack match for <strong>"' + esc(ui.query) + '"</strong> in this chapter. Tap <strong>✨ Deep Lookup (DE ⇄ EN)</strong> to fetch it instantly!</span>' +
              '<button type="button" data-v2480d-act="deep-lookup" class="bp !py-1 !px-3 text-xs font-extrabold">✨ Deep Lookup Now</button>' +
            '</div>') +
      '</div>' +
    '</div>';
  }

  function refreshDictUi() {
    var root = document.getElementById('v2480-ponsdict-root');
    if (root) {
      var activeEl = document.activeElement;
      var wasInSearch = activeEl && activeEl.id === 'v2480-dict-in';
      var cursor = wasInSearch ? activeEl.selectionStart : null;

      var tmp = document.createElement('div');
      tmp.innerHTML = renderMainPonsDictionaryPlugin();
      if (tmp.firstElementChild) {
        root.replaceWith(tmp.firstElementChild);
        if (wasInSearch) {
          var inp = document.getElementById('v2480-dict-in');
          if (inp) {
            inp.focus();
            if (cursor != null) {
              try { inp.setSelectionRange(cursor, cursor); } catch (e) {}
            }
          }
        }
        return;
      }
    }
    if (typeof TELC.renderCurrentScope === 'function') TELC.renderCurrentScope();
  }

  /* ------------------------------------------------------------------------
     7. EVENT DELEGATION, STUDY TOP-BAR SHORTCUT & KERNEL EXPORTS
     ------------------------------------------------------------------------ */
  function findEntryById(entryId) {
    if (ui.deepCard && ui.deepCard.id === entryId) return ui.deepCard;
    var all = loadAllOfflineLexiconEntries();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === entryId) return all[i];
    }
    return null;
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2480d-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2480d-act');

    if (act === 'set-ch') {
      ui.chapter = btn.getAttribute('data-ch') || 'ALL';
      refreshDictUi();
    } else if (act === 'clear-q') {
      ui.query = '';
      refreshDictUi();
    } else if (act === 'recent-q') {
      ui.query = btn.getAttribute('data-q') || '';
      ui.chapter = 'ALL';
      refreshDictUi();
    } else if (act === 'deep-lookup') {
      if (!ui.deepBusy) runDeepBidirectionalLookup();
    } else if (act === 'close-deep') {
      ui.deepCard = null;
      refreshDictUi();
    } else if (act === 'speak') {
      speakDe(btn.getAttribute('data-txt') || '');
    } else if (act === 'dwds') {
      queryDwdsForEntry(btn.getAttribute('data-w') || '');
    } else if (act === 'close-dwds') {
      ui.dwdsWord = '';
      refreshDictUi();
    } else if (act === 'add-srs') {
      var entry = findEntryById(btn.getAttribute('data-id'));
      if (entry) {
        harvestEntryToSrsAndDict(entry, false);
        touchMomentum(1);
      }
    } else if (act === 'tog-ocr-quiz') {
      ui.ocrQuizMode = !ui.ocrQuizMode;
      refreshDictUi();
    } else if (act === 'clear-ocr') {
      ui.ocrPageItems = [];
      ui.ocrQuizMode = false;
      refreshDictUi();
    } else if (act === 'ocr-guess') {
      var gIdx = Number(btn.getAttribute('data-idx') || 0);
      var gArt = btn.getAttribute('data-art') || '';
      if (ui.ocrPageItems[gIdx]) {
        ui.ocrPageItems[gIdx].quizGuess = gArt;
        if (gArt === ui.ocrPageItems[gIdx].art) {
          speakDe(gArt + ' ' + ui.ocrPageItems[gIdx].sg);
          touchMomentum(1);
        }
        refreshDictUi();
      }
    } else if (act === 'harvest-one-ocr') {
      var oIdx = Number(btn.getAttribute('data-idx') || 0);
      var it = ui.ocrPageItems[oIdx];
      if (it) {
        harvestEntryToSrsAndDict({
          id: 'ocr_' + Date.now().toString(36) + '_' + oIdx,
          g: it.g,
          sg: it.sg,
          pl: it.pl,
          en: it.en || 'From PONS Bildwörterbuch page scan',
          cefr: 'B1',
          ch: ui.chapter === 'ALL' ? 'ch02' : ui.chapter,
          icon: '📷'
        }, false);
      }
    } else if (act === 'harvest-all-ocr') {
      var cnt = 0;
      ui.ocrPageItems.forEach(function (item, idx) {
        var ok = harvestEntryToSrsAndDict({
          id: 'ocr_' + Date.now().toString(36) + '_' + idx,
          g: item.g,
          sg: item.sg,
          pl: item.pl,
          en: item.en || 'From PONS Bildwörterbuch page scan',
          cefr: 'B1',
          ch: ui.chapter === 'ALL' ? 'ch02' : ui.chapter,
          icon: '📷'
        }, true);
        if (ok) cnt++;
      });
      touchMomentum(2);
      toast('🃏 Harvested ' + cnt + ' PONS Visual Nouns!', 'Queued cleanly under your No-Avalanche FSRS daily cap.');
    } else if (act === 'open-pons-dict') {
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'ponsdict';
        TELC.saveState();
        if (typeof TELC.renderMain === 'function') TELC.renderMain();
      }
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (el && el.getAttribute && el.getAttribute('data-v2480d-in') === 'query') {
      ui.query = el.value;
      refreshDictUi();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.target && ev.target.id === 'v2480-dict-in' && ev.key === 'Enter') {
      ev.preventDefault();
      var offlineHits = searchDictionaryOffline(ui.query, ui.chapter);
      if (!offlineHits.length && !ui.deepBusy) {
        runDeepBidirectionalLookup();
      }
    }
  });

  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el && el.getAttribute && el.getAttribute('data-v2480d-file') === 'pons-page') {
      var f = el.files && el.files[0];
      if (f) handlePonsBookPagePhoto(f);
      el.value = '';
    }
  });

  /* Register Study Hub Plugin under ⚡ Core Builders */
  if (typeof TELC.definePlugin === 'function') {
    TELC.definePlugin('ponsdict', {
      label: '📖 German Dictionary & PONS',
      group: '⚡ Core Builders',
      keywords: 'dictionary woerterbuch pons bildwoerterbuch lookup translate gender plural verbs dwds visual picture ocr',
      defaults: SYNCED_DEFAULTS,
      factory: function () {
        return {
          render: renderMainPonsDictionaryPlugin
        };
      }
    });
    if (TELC.studyModules && !TELC.studyModules.ponsdict && typeof TELC.mountPlugins === 'function') {
      try { TELC.mountPlugins(); } catch (e) {}
    }
  }

  /* Add compact 1-tap `📖 Dictionary` pill inside Study Hub's Top ADHD Energy Bar via Render Bus (52-) */
  if (typeof TELC.onAfterStudyRender === 'function') {
    TELC.onAfterStudyRender('v2480-study-bar-dict-pill', 62, function () {
      var st = TELC.state;
      if (!st || st.activeTab !== 'study' || st.studySubTab === 'ponsdict') return;
      var bar = document.getElementById('v2470-adhd-ergo-bar');
      if (!bar || bar.querySelector('[data-v2480d-act="open-pons-dict"]')) return;
      var energyWrap = bar.querySelector('.sf70-energy-bar');
      if (!energyWrap) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-v2480d-act', 'open-pons-dict');
      btn.className = 'sf70-energy-pill bg';
      btn.title = 'Open German Dictionary & PONS Bildwörterbuch DaF';
      btn.textContent = '📖 PONS Dict';
      energyWrap.appendChild(btn);
    });
  }

  TELC.GermanDictionary = {
    PONS_CHAPTERS: PONS_CHAPTERS,
    searchOffline: searchDictionaryOffline,
    openWithQuery: function (seedQuery, chapterId) {
      ui.query = String(seedQuery || '').trim();
      ui.chapter = chapterId || 'ALL';
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'ponsdict';
        TELC.saveState();
        if (typeof TELC.renderMain === 'function') TELC.renderMain();
      }
    }
  };
})();
