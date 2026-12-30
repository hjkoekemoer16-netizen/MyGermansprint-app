/* =====================================================================
   MODULE 29 (Standfest v23.3): AI-TEACHER VISUAL ANKI VOCAB STUDIO
   - Gender-Colored Mnemonic Picture Headers (SVG + IndexedDB Wikimedia)
   - Dual 3D Anki Flip (Study->Flip & Recall Quiz) + SM-2 Memory Rating
   - Sentence Pronunciation & Grammar Coach (`🎙️ Speak` + Deep 4s Multimodal)
   - A1 -> C1 + DIN VDE Electrician & Engineering Fachsprache + Orbit Bus
   ===================================================================== */
/* __V233_MP3_VISUAL_ANKI_VOCAB__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  /* __V235_MP4_SPEAKING_ANKI_LIFE_MOBILE__ */
  var esc = TELC.kit.esc;
  var v235VocUi = { orbitOpen: false };
  function isPhoneVoc() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  TELC.registerDefaults({
    vocabViewMode: 'focus',
    vocabDeckFilter: 'ai_today',
    vocabFocusIdx: 0,
    vocabCustomSentence: {}
  });

  /* Built-In B2–C1 + DIN VDE 0100 Electrician & Multidisciplinary Engineering Extension Pack */
  var FACH_C1_EXT = [
    { id:'vf1',  rank:201, g:'m', sg:'FI-Schutzschalter', pl:'FI-Schutzschalter', en:'residual-current circuit breaker (RCD)', cefr:'B2', dom:'vde', wiki:'Fehlerstrom-Schutzschalter',
      s1:'Laut DIN VDE 0100 muss {m:der FI-Schutzschalter} bei dreißig Milliampere sofort {y:auslösen}.', s1En:'According to DIN VDE 0100, the RCD must trip immediately at 30 mA.',
      s2:'Ich {y:prüfe} {ym:den FI-Schutzschalter} im Verteilerkasten mit {yn:dem Messgerät}.', s2En:'I test the RCD in the distribution board with the meter.' },
    { id:'vf2',  rank:202, g:'m', sg:'Verteilerkasten', pl:'Verteilerkästen', en:'electrical distribution board / panel', cefr:'B1', dom:'vde', wiki:'Verteiler_(Elektroinstallation)',
      s1:'Bevor wir am {ym:Verteilerkasten} {y:arbeiten}, {y:schalten} wir {m:den Stromkreis} {y:frei}.', s1En:'Before working on the distribution board, we isolate the circuit.',
      s2:'{m:Der Verteilerkasten} in Halle zwei {y:wurde} nach {yf:DIN VDE} {y:beschriftet}.', s2En:'The distribution panel in Hall 2 was labeled according to DIN VDE.' },
    { id:'vf3',  rank:203, g:'f', sg:'Spannungsfreiheit', pl:'Spannungsfreiheiten', en:'absence of voltage (verified dead)', cefr:'B2', dom:'vde', wiki:'Fünf_Sicherheitsregeln',
      s1:'Wir {y:stellen} {f:die Spannungsfreiheit} allpolig mit {ym:dem zweipoligen Spannungsprüfer} {y:fest}.', s1En:'We verify the absence of voltage across all poles using a two-pole tester.',
      s2:'Ohne nachgewiesene {f:Spannungsfreiheit} {y:darf} niemand an {yf:der Anlage} {y:arbeiten}.', s2En:'Without verified absence of voltage, nobody may work on the system.' },
    { id:'vf4',  rank:204, g:'n', sg:'Prüfprotokoll', pl:'Prüfprotokolle', en:'inspection & test report (VDE / QA)', cefr:'B2', dom:'vde', wiki:'Prüfprotokoll',
      s1:'Ich {y:habe} alle Isolationswerte sauber im {yn:Prüfprotokoll} {y:dokumentiert}.', s1En:'I documented all insulation readings cleanly in the test report.',
      s2:'Könnten Sie mir {n:das unterschriebene Prüfprotokoll} bitte vor {yf:der Übergabe} {y:zusenden}?', s2En:'Could you please send me the signed test report before handover?' },
    { id:'vf5',  rank:205, g:'m', sg:'Schaltplan', pl:'Schaltpläne', en:'circuit schematic / wiring diagram', cefr:'B1', dom:'vde', wiki:'Schaltplan',
      s1:'Im {ym:Schaltplan} {y:sehen} wir genau, wo {m:der Schutzleiter} {y:angeschlossen ist}.', s1En:'In the circuit schematic we see exactly where the protective earth is connected.',
      s2:'Heute {y:gleiche} ich {yp:die Schaltpläne} mit {yf:der Verdrahtung} im Schaltschrank {y:ab}.', s2En:'Today I am cross-checking the schematics against the control-cabinet wiring.' },
    { id:'vf6',  rank:206, g:'p', sg:'Sicherheitsregeln', pl:'fünf Sicherheitsregeln', en:'the 5 electrical safety rules', cefr:'B2', dom:'vde', wiki:'Fünf_Sicherheitsregeln',
      s1:'Vor Arbeitsbeginn {y:wenden} wir konsequent {p:die fünf Sicherheitsregeln} {y:an}.', s1En:'Before starting work, we consistently apply the five safety rules.',
      s2:'Dank {yp:den fünf Sicherheitsregeln} {y:vermeiden} wir gefährliche Stromunfälle.', s2En:'Thanks to the five safety rules, we prevent dangerous electrical accidents.' },
    { id:'vf7',  rank:207, g:'f', sg:'Inbetriebnahme', pl:'Inbetriebnahmen', en:'commissioning / startup (SPS & systems)', cefr:'B2', dom:'eng', wiki:'Inbetriebnahme',
      s1:'Bei {yf:der Inbetriebnahme} {y:prüfen} wir jedes Signal zwischen Sensor und SPS.', s1En:'During commissioning we verify every signal between sensor and PLC.',
      s2:'{f:Die erfolgreiche Inbetriebnahme} {y:findet} nächste Woche direkt beim Kunden {y:statt}.', s2En:'The successful commissioning takes place next week directly at the customer site.' },
    { id:'vf8',  rank:208, g:'f', sg:'Schnittstelle', pl:'Schnittstellen', en:'interface (system / software / mechanical)', cefr:'B2', dom:'eng', wiki:'Schnittstelle',
      s1:'An {yf:dieser Schnittstelle} zwischen Mechanik und Software {y:müssen} wir eng {y:zusammenarbeiten}.', s1En:'At this interface between mechanics and software we must collaborate closely.',
      s2:'{p:Alle Schnittstellen} {y:wurden} vor {ym:dem Systemtest} eindeutig {y:definiert}.', s2En:'All interfaces were clearly defined prior to system testing.' },
    { id:'vf9',  rank:209, g:'n', sg:'Lastenheft', pl:'Lastenhefte', en:'customer requirements specification', cefr:'C1', dom:'eng', wiki:'Lastenheft',
      s1:'Laut {yn:Lastenheft} {y:fordert} {m:der Auftraggeber} Schutzart IP67 für {n:das Gehäuse}.', s1En:'According to the requirements spec, the client requires IP67 protection for the housing.',
      s2:'Wir {y:prüfen}, ob alle Punkte aus {yn:dem Lastenheft} im {yn:Pflichtenheft} {y:erfüllt sind}.', s2En:'We check whether all items from the requirements spec are met in the functional spec.' },
    { id:'vf10', rank:210, g:'n', sg:'Pflichtenheft', pl:'Pflichtenhefte', en:'engineering functional / implementation spec', cefr:'C1', dom:'eng', wiki:'Pflichtenheft',
      s1:'Im {yn:Pflichtenheft} {y:legen} wir konkret {y:fest}, wie wir {f:die Anforderung} technisch {y:umsetzen}.', s1En:'In the functional spec we define concretely how we implement the requirement technically.',
      s2:'Nach Freigabe {yn:des Pflichtenhefts} {y:startet} {f:die Konstruktion} {yp:der Prototypen}.', s2En:'Following approval of the functional spec, prototype design begins.' },
    { id:'vf11', rank:211, g:'f', sg:'Ursachenanalyse', pl:'Ursachenanalysen', en:'root-cause analysis (8D / 5-Why)', cefr:'B2', dom:'eng', wiki:'Ursachenanalyse',
      s1:'{f:Die Ursachenanalyse} im 8D-Report {y:ergab}, dass {n:das Drehmoment} zu niedrig {y:war}.', s1En:'Root-cause analysis in the 8D report showed that tightening torque was too low.',
      s2:'Für {f:eine saubere Ursachenanalyse} {y:werten} wir {p:die Messdaten} vom Prüfstand {y:aus}.', s2En:'For a clean root-cause analysis we evaluate the test-bench measurement data.' },
    { id:'vf12', rank:212, g:'f', sg:'Abstellmaßnahme', pl:'Abstellmaßnahmen', en:'corrective action (8D D5 / quality)', cefr:'C1', dom:'eng', wiki:'8D-Report',
      s1:'Als dauerhafte {f:Abstellmaßnahme} {y:überwachen} wir {n:das Anzugsdrehmoment} automatisch.', s1En:'As a permanent corrective action, we monitor tightening torque automatically.',
      s2:'Wir {y:haben} {f:die Wirksamkeit} {yp:der Abstellmaßnahmen} über fünfhundert Zyklen {y:nachgewiesen}.', s2En:'We verified the effectiveness of the corrective actions across 500 cycles.' },
    { id:'vf13', rank:213, g:'m', sg:'Prüfstand', pl:'Prüfstände', en:'test bench / test rig', cefr:'B2', dom:'eng', wiki:'Prüfstand',
      s1:'Am {ym:Prüfstand} {y:testen} wir {m:den Antrieb} unter realistischer Dauerlast.', s1En:'On the test bench we test the drive under realistic continuous load.',
      s2:'{m:Der neue Klimaprüfstand} {y:steht} ab Montag für {f:die Validierung} {y:zur Verfügung}.', s2En:'The new environmental test rig is available for validation starting Monday.' },
    { id:'vf14', rank:214, g:'f', sg:'Toleranzabweichung', pl:'Toleranzabweichungen', en:'tolerance deviation (machining / QA)', cefr:'C1', dom:'eng', wiki:'Toleranz_(Technik)',
      s1:'Bei {yf:der Wareneingangsprüfung} {y:fiel} {f:eine Toleranzabweichung} am Flansch {y:auf}.', s1En:'During incoming goods inspection, a tolerance deviation on the flange was noticed.',
      s2:'Wegen {yf:dieser Toleranzabweichung} {y:benötigen} wir {f:eine schriftliche Sonderfreigabe}.', s2En:'Because of this tolerance deviation, we require a written concession permit.' },
    { id:'vf15', rank:215, g:'m', sg:'Kinderwagen', pl:'Kinderwagen', en:'stroller / baby carriage', cefr:'A2', dom:'fam', wiki:'Kinderwagen',
      s1:'Unser fünf Monate altes Baby {y:schläft} im {ym:Kinderwagen} meistens sofort {y:ein}.', s1En:'Our five-month-old baby usually falls asleep right away in the stroller.',
      s2:'Könnten Sie mir bitte kurz mit {ym:dem Kinderwagen} an {yf:der Treppe} {y:helfen}?', s2En:'Could you please briefly help me with the stroller at the stairs?' },
    { id:'vf16', rank:216, g:'f', sg:'Krankmeldung', pl:'Krankmeldungen', en:'sick note / medical excuse notice', cefr:'B1', dom:'fam', wiki:'Arbeitsunfähigkeitsbescheinigung',
      s1:'Ich {y:schicke} {yf:der Klassenlehrerin} heute Morgen {f:die Krankmeldung} für {ym:unseren Sohn}.', s1En:'I am sending the class teacher the sick note for our son this morning.',
      s2:'Ab {ym:dem dritten Tag} {y:braucht} {f:die Schule} {f:eine ärztliche Krankmeldung}.', s2En:'From the third day onward, the school requires a doctor\'s sick note.' },
    { id:'vf17', rank:217, g:'x', sg:'zur Verfügung stehen', pl:'stand zur Verfügung • hat zur Verfügung gestanden', en:'to be available / at one\'s disposal', cefr:'B1', dom:'chunk', wiki:'',
      s1:'Für Rückfragen {y:stehe} ich Ihnen jederzeit gern telefonisch {y:zur Verfügung}.', s1En:'I am gladly available by phone at any time for follow-up questions.',
      s2:'Steht im Hotel auch {n:ein Babybett} für unseren jüngsten Sohn {y:zur Verfügung}?', s2En:'Is a baby cot also available at the hotel for our youngest son?' },
    { id:'vf18', rank:218, g:'x', sg:'in Frage kommen', pl:'kam in Frage • ist in Frage gekommen', en:'to be a viable option / under consideration', cefr:'B2', dom:'chunk', wiki:'',
      s1:'{y:Falls} am Dienstag alles belegt ist, {y:käme} für uns auch Donnerstag {y:in Frage}.', s1En:'If Tuesday is fully booked, Thursday would also be an option for us.',
      s2:'Aus Sicherheitsgründen {y:kommt} {m:dieser Umbau} ohne VDE-Prüfung nicht {y:in Frage}.', s2En:'For safety reasons, this modification is out of the question without VDE testing.' },
    { id:'vf19', rank:219, g:'x', sg:'trotz + Genitiv (trotz des / der)', pl:'C1 Preposition & Concession', en:'despite / in spite of (+ Genitive)', cefr:'C1', dom:'chunk', wiki:'',
      s1:'{y:Trotz} {yn:des engen Zeitplans} {y:halten} wir alle Qualitätsstandards konsequent {y:ein}.', s1En:'Despite the tight schedule, we uphold all quality standards consistently.',
      s2:'Wir {y:gingen} {y:trotz} {ym:des starken Regens} eine Runde im Knoops Park {y:spazieren}.', s2En:'Despite the heavy rain, we went for a walk in Knoops Park.' },
    { id:'vf20', rank:220, g:'x', sg:'infolgedessen (Pos 1 + Verb)', pl:'C1 Cause-Effect Connector', en:'consequently / as a result of this', cefr:'C1', dom:'chunk', wiki:'',
      s1:'{m:Der Sensor} {y:fiel} aus; {y:infolgedessen} {y:musste} {f:die Linie} kurz {y:gestoppt werden}.', s1En:'The sensor failed; consequently, the line had to be stopped briefly.',
      s2:'Unser Baby {y:schlief} kaum, {y:infolgedessen} {y:plane} ich heute {m:einen ruhigeren Lerntag}.', s2En:'Our baby barely slept; consequently, I am planning a calmer study day today.' }
  ];

  function loadCoreVocab200() {
    var gv = TELC.loadPack('grammar-vocab', function (raw) {
      var sec = {}, cur = '';
      raw.split('\n').forEach(function (l) {
        var t = l.trim(); if (!t) return;
        var m = t.match(/^\[(GRAMMAR|VOCAB200)\]$/);
        if (m) { cur = m[1]; sec[cur] = []; } else if (cur) sec[cur].push(t);
      });
      var gram = (sec.GRAMMAR || []).map(function (r) {
        var p = r.split('|');
        return { id:p[0], cat:p[1], lvl:p[2], meta:p[1] + ' • ' + p[2], q:p[3], cue:p[4], accepted:p[5].split('~'), tagged:p[6], why:p[7] };
      });
      var vocab = [], idx = 0;
      (sec.VOCAB200 || []).forEach(function (line) {
        line.split(';').forEach(function (chunk) {
          var p = chunk.trim().split('|'); if (p.length < 6) return;
          idx++;
          var weak = p[5].slice(-1) === '*';
          vocab.push({ id:'v' + idx, rank:idx, g:p[0], sg:p[1], pl:p[2], en:p[3], cefr:p[4], dom:weak ? p[5].slice(0, -1) : p[5], weak:weak });
        });
      });
      return { gram:gram, vocab:vocab };
    });
    return (gv && gv.vocab) ? gv.vocab : [];
  }

  function getAllWords() {
    var core = loadCoreVocab200();
    var cust = ((TELC.state && TELC.state.vocabCustomDeck) || []).filter(function (w) { return w && !w.deleted; });
    return cust.concat(core, FACH_C1_EXT);
  }

  function findWord(id) {
    var all = getAllWords();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* Build 3 Rich Color-Coded Context Sentences for Any Word */
  function getWordSentences(w) {
    var aiCustom = (TELC.state.vocabAiSentences || {})[w.id];
    if (Array.isArray(aiCustom) && aiCustom.length) return aiCustom.slice(0, 4);
    if (w.s1) {
      var out = [{ lvl: w.cefr + ' Context 1', de: w.s1, en: w.s1En || '' }];
      if (w.s2) out.push({ lvl: w.cefr + ' Context 2', de: w.s2, en: w.s2En || '' });
      return out;
    }
    var art = w.g === 'm' ? 'Der ' : w.g === 'f' ? 'Die ' : 'Das ', artLow = art.toLowerCase();
    var akkN = (w.g === 'm' && w.weak) ? w.pl : w.sg;
    var dPl = /[ns]$/i.test(w.pl) ? w.pl : w.pl + 'n';
    var nomU = '{' + w.g + ':' + art + w.sg + '}', nomL = '{' + w.g + ':' + artLow + w.sg + '}';
    var akkD = w.g === 'm' ? '{ym:den ' + akkN + '}' : w.g === 'f' ? '{f:die ' + w.sg + '}' : '{n:das ' + w.sg + '}';
    var datD = w.g === 'm' ? '{ym:dem ' + akkN + '}' : w.g === 'f' ? '{yf:der ' + w.sg + '}' : '{yn:dem ' + w.sg + '}';
    var datPl = '{yp:den ' + dPl + '}';
    var e = (w.en || '').split(' / ')[0];
    if (w.dom === 'per') return [
      { lvl:'Nom / Alltag', de:nomU + ' {y:wohnt} in unserer Nähe und {y:ist} sehr hilfsbereit.', en:'The ' + e + ' lives nearby and is very helpful.' },
      { lvl:'Dativ + Prep', de:'Ich {y:spreche} heute Nachmittag kurz mit ' + datD + '.', en:'I am speaking briefly with the ' + e + ' this afternoon.' },
      { lvl:'B1/B2 Nebensatz', de:'Ich {y:gebe} Ihnen sofort Bescheid, {y:sobald} ' + nomL + ' mich {y:anruft}.', en:'I will let you know right away as soon as the ' + e + ' calls me.' }
    ];
    if (w.dom === 'tim') return [
      { lvl:'Akk / Planen', de:'Könnten wir ' + akkD + ' bitte auf nächste Woche {y:verschieben}?', en:'Could we please postpone the ' + e + ' to next week?' },
      { lvl:'Dativ + Prep', de:'Nach ' + datD + ' {y:habe} ich wieder mehr Zeit für {f:die Familie}.', en:'After the ' + e + ', I have more time for the family again.' },
      { lvl:'B1/B2 Nebensatz', de:'{y:Obwohl} ' + nomL + ' eng {y:ist}, {y:schließen} wir {n:das Projekt} pünktlich {y:ab}.', en:'Although the ' + e + ' is tight, we complete the project on time.' }
    ];
    if (w.dom === 'plc') return [
      { lvl:'Akk / Ziel', de:'Am Samstag {y:besuchen} wir ' + akkD + ' mit {yp:unseren drei Söhnen}.', en:'On Saturday we visit the ' + e + ' with our three sons.' },
      { lvl:'Dativ / Ort', de:'In ' + datD + ' {y:erledige} ich heute Morgen {ym:einen wichtigen Termin}.', en:'In the ' + e + ', I take care of an important appointment this morning.' },
      { lvl:'B1/B2 Nebensatz', de:'Wir {y:sind} froh, {y:weil} ' + nomL + ' gut mit {ym:dem Kinderwagen} erreichbar {y:ist}.', en:'We are glad because the ' + e + ' is easily accessible with the stroller.' }
    ];
    return [
      { lvl:'Akk / Anfrage', de:'Könnten Sie mir bitte ' + akkD + ' kurz per E-Mail {y:bestätigen}?', en:'Could you please confirm the ' + e + ' to me briefly by email?' },
      { lvl:'Dativ + Plural', de:'Bei ' + datPl + ' {y:achten} wir besonders auf hohe Qualität.', en:'With the ' + e + 's, we pay special attention to high quality.' },
      { lvl:'B1/B2 Nebensatz', de:'Ich {y:schreibe} Ihnen, {y:weil} ' + nomL + ' für uns sehr wichtig {y:ist}.', en:'I am writing to you because the ' + e + ' is very important for us.' }
    ];
  }

  /* ==================== GENDER-COLORED SVG + WIKIMEDIA PICTURE ENGINE ==================== */
  var imgMem = {}, imgMiss = {}, imgFetching = {}, _imgMemOrder = [];
  var _vocabMediaDbPromise = null;
  function putImgMem(wid, url) {
    if (!Object.prototype.hasOwnProperty.call(imgMem, wid)) {
      _imgMemOrder.push(wid);
      while (_imgMemOrder.length > 160) {
        var oldId = _imgMemOrder.shift();
        delete imgMem[oldId];
      }
    }
    imgMem[wid] = url;
  }

  function idbMedia(mode, fn) {
    if (!window.indexedDB) { fn(null); return; }
    if (!_vocabMediaDbPromise) {
      _vocabMediaDbPromise = new Promise(function (resolve) {
        try {
          var rq = window.indexedDB.open('telc_vocab_media_v1', 1);
          rq.onupgradeneeded = function (e) {
            var db = e.target.result;
            if (!db.objectStoreNames.contains('thumbs')) db.createObjectStore('thumbs');
          };
          rq.onsuccess = function (e) {
            var db = e.target.result;
            db.addEventListener('versionchange', function () { try { db.close(); } catch (err) {} _vocabMediaDbPromise = null; });
            db.addEventListener('close', function () { _vocabMediaDbPromise = null; });
            resolve(db);
          };
          rq.onerror = function () { _vocabMediaDbPromise = null; resolve(null); };
          rq.onblocked = function () { _vocabMediaDbPromise = null; resolve(null); };
        } catch (err) { _vocabMediaDbPromise = null; resolve(null); }
      });
    }
    _vocabMediaDbPromise.then(function (db) {
      if (!db) { fn(null); return; }
      try { fn(db.transaction('thumbs', mode).objectStore('thumbs')); }
      catch (err) { _vocabMediaDbPromise = null; fn(null); }
    });
  }

  /* Strict-CSP Safe Image Load Error Fallback (Capture-phase listener — ZERO inline onerror=!) */
  document.addEventListener('error', function (ev) {
    var t = ev.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-voc-thumb')) {
      var wid = t.getAttribute('data-voc-thumb');
      imgMiss[wid] = true;
      t.style.display = 'none';
      var sib = t.parentNode && t.parentNode.querySelector('.voc-svg-fallback');
      if (sib) sib.style.display = 'flex';
    }
  }, true);

  function ensureWikiThumb(w) {
    if (!w || w.g === 'x' || imgMem[w.id] || imgMiss[w.id] || imgFetching[w.id]) return imgMem[w.id] || '';
    var title = w.wiki || w.sg.split(' ')[0];
    if (!title || title.length < 3) { imgMiss[w.id] = true; return ''; }
    imgFetching[w.id] = true;

    idbMedia('readonly', function (store) {
      var fetchApi = function () {
        fetch('https://de.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            delete imgFetching[w.id];
            var src = d && d.thumbnail && d.thumbnail.source;
            if (src && /^https:\/\/upload\.wikimedia\.org\//i.test(src)) {
              putImgMem(w.id, src);
              idbMedia('readwrite', function (ws) { if (ws) ws.put({ url: src, ts: Date.now() }, w.id); });
              var domImg = document.querySelector('img[data-voc-thumb="' + w.id + '"]');
              var domSvg = domImg && domImg.parentNode && domImg.parentNode.querySelector('.voc-svg-fallback');
              if (domImg) { domImg.src = src; domImg.style.display = 'block'; if (domSvg) domSvg.style.display = 'none'; }
            } else {
              imgMiss[w.id] = true;
            }
          }).catch(function () { delete imgFetching[w.id]; imgMiss[w.id] = true; });
      };
      if (!store) { fetchApi(); return; }
      var g = store.get(w.id);
      g.onsuccess = function () {
        if (g.result && g.result.url) {
          delete imgFetching[w.id];
          putImgMem(w.id, g.result.url);
          var domImg = document.querySelector('img[data-voc-thumb="' + w.id + '"]');
          var domSvg = domImg && domImg.parentNode && domImg.parentNode.querySelector('.voc-svg-fallback');
          if (domImg) { domImg.src = g.result.url; domImg.style.display = 'block'; if (domSvg) domSvg.style.display = 'none'; }
        } else fetchApi();
      };
      g.onerror = fetchApi;
    });
    return imgMem[w.id] || '';
  }

  function renderMnemonicSvg(w) {
    var dom = w.dom || 'abs';
    if (dom === 'vde') {
      return '<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><rect x="12" y="8" width="40" height="48" rx="7" fill="#fff" fill-opacity=".92"/><path d="M35 16L22 34h10l-3 14 13-18H32l3-14z" fill="#f59e0b" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/></svg>';
    }
    if (dom === 'eng') {
      return '<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#fff" fill-opacity=".92"/><circle cx="32" cy="32" r="8" stroke="#1e3a8a" stroke-width="4"/><path d="M32 13v6M32 45v6M13 32h6M45 32h6M19 19l4 4M41 41l4 4M45 19l-4 4M23 41l-4 4" stroke="#2563eb" stroke-width="3.5" stroke-linecap="round"/></svg>';
    }
    if (dom === 'per' || dom === 'fam') {
      return '<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="22" r="10" fill="#fff" fill-opacity=".94"/><path d="M16 50c0-9 7.2-15 16-15s16 6 16 15" fill="#fff" fill-opacity=".92"/></svg>';
    }
    if (dom === 'tim') {
      return '<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="21" fill="#fff" fill-opacity=".93"/><path d="M32 19v14l9 6" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/></svg>';
    }
    if (dom === 'plc') {
      return '<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><path d="M14 30L32 14l18 16v20H14V30z" fill="#fff" fill-opacity=".93"/><rect x="27" y="36" width="10" height="14" rx="2" fill="#334155"/></svg>';
    }
    if (dom === 'obj') {
      return '<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><rect x="14" y="18" width="36" height="28" rx="5" fill="#fff" fill-opacity=".93"/><path d="M14 27h36M26 18v-4h12v4" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/></svg>';
    }
    return '<svg width="58" height="58" viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="9" fill="#fff" fill-opacity=".92"/><path d="M23 26h18M23 33h14M23 40h10" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round"/></svg>';
  }

  /* ==================== AI TEACHER TIME-SIZED QUEUE BUILDER ==================== */
  function getPlannedVocabMinutes() {
    if (TELC.DaySolver && TELC.getCurrentDayObj) {
      var d = TELC.getCurrentDayObj();
      var sch = TELC.DaySolver.getLastSolved(d.id) || TELC.DaySolver.solve(d);
      var vBlk = (sch.allBlocks || []).filter(function (b) { return b.id === 'study_vocab' && !b.skipped; })[0];
      if (vBlk && vBlk.dur) return Math.max(10, vBlk.dur);
      if (sch.split && sch.split.inp) return Math.max(10, sch.split.inp);
    }
    return 20;
  }

  function buildTodayAiQueue() {
    var st = TELC.state, LB = TELC.LexiconBus, GE = TELC.GoalEngine;
    var prof = GE ? GE.getProfile() : { primaryExam:'A2-B1', primaryWeight:80, stretchWeight:20 };
    var mins = getPlannedVocabMinutes();
    var targetTotal = Math.max(8, Math.min(28, Math.round(mins * 0.75)));
    var all = getAllWords(), now = Date.now();
    var srsMap = st.vocabSrsMap || {}, mast = st.vocabMastered || {};

    var dueList = all.filter(function (w) { return LB && LB.isDue(w.id, now); });
    dueList.sort(function (a, b) { return ((srsMap[a.id] && srsMap[a.id].dueTs) || 0) - ((srsMap[b.id] && srsMap[b.id].dueTs) || 0); });

    var newSlots = Math.max(4, targetTotal - Math.min(dueList.length, Math.round(targetTotal * 0.65)));
    var stretchQuota = Math.round((newSlots * (prof.stretchWeight || 0)) / 100);
    if (prof.mode === 'general_c1') stretchQuota = Math.ceil(newSlots * 0.55);
    var examQuota = Math.max(1, newSlots - stretchQuota);

    var unseen = all.filter(function (w) { return !mast[w.id] && !srsMap[w.id]; });
    var examPool = unseen.filter(function (w) {
      if (prof.primaryExam === 'A1') return w.cefr === 'A1';
      if (prof.primaryExam === 'A2-B1' || prof.primaryExam === 'B1') return /^(A1|A2|B1)$/.test(w.cefr) && w.dom !== 'vde' && w.dom !== 'eng';
      return true;
    });
    var stretchPool = unseen.filter(function (w) {
      return w.dom === 'vde' || w.dom === 'eng' || w.dom === 'chunk' || /^(B2|C1)/.test(w.cefr);
    });

    var picked = dueList.slice(0, targetTotal), seen = {};
    picked.forEach(function (w) { seen[w.id] = 1; });

    examPool.slice(0, examQuota).forEach(function (w) { if (!seen[w.id] && picked.length < targetTotal) { seen[w.id] = 1; picked.push(w); } });
    stretchPool.slice(0, stretchQuota).forEach(function (w) { if (!seen[w.id] && picked.length < targetTotal) { seen[w.id] = 1; picked.push(w); } });
    unseen.forEach(function (w) { if (!seen[w.id] && picked.length < targetTotal) { seen[w.id] = 1; picked.push(w); } });

    /* Ensure Words in Orbit stays fresh with top active items */
    if (LB && (!st.vocabOrbitIds || !st.vocabOrbitIds.length) && picked.length) {
      st.vocabOrbitIds = picked.slice(0, 6).map(function (w) { return w.id; });
    }
    return {
      cards: picked.length ? picked : all.slice(0, 12),
      dueCount: dueList.length,
      budgetMin: mins,
      targetTotal: targetTotal,
      profile: prof
    };
  }

  /* ==================== SENTENCE PRONUNCIATION & ACCENT COACH (`🎙️ Speak`) ==================== */
  var ui = {
    flippedMap: {},
    lastRated: '',
    pronTargetKey: '',
    pronTargetDe: '',
    pronMicOn: false,
    pronDeepBusy: false,
    pronResults: {},
    sr: null,
    deepRec: null,
    deepStream: null
  };

  function stopPronMedia() {
    ui.pronMicOn = false;
    if (ui.sr) { try { ui.sr.onend = null; ui.sr.onerror = null; ui.sr.stop(); } catch (e) {} ui.sr = null; }
    if (ui.deepRec) { try { ui.deepRec.ondataavailable = null; ui.deepRec.onstop = null; if (ui.deepRec.state !== 'inactive') ui.deepRec.stop(); } catch (e) {} ui.deepRec = null; }
    if (ui.deepStream) { try { ui.deepStream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} ui.deepStream = null; }
  }

  function cleanPlainSentence(raw) {
    return TELC.stripColorTags(String(raw || '')).replace(/\s+/g, ' ').trim();
  }

  function scoreWordDiff(targetDe, spokenDe) {
    var normTok = function (s) { return s.toLowerCase().replace(/[.,!?;:"„“”()]/g, '').trim(); };
    var tWords = cleanPlainSentence(targetDe).split(/\s+/).filter(Boolean);
    var sWords = String(spokenDe || '').trim().split(/\s+/).map(normTok).filter(Boolean);
    var hits = 0;
    var badges = tWords.map(function (tw) {
      var nt = normTok(tw);
      var ok = sWords.indexOf(nt) !== -1 || sWords.some(function (sw) { return sw.length >= 4 && (nt.indexOf(sw) === 0 || sw.indexOf(nt) === 0); });
      if (ok) hits++;
      return { word: tw, ok: ok };
    });
    var pct = tWords.length ? Math.round((hits / tWords.length) * 100) : 0;
    var missed = badges.filter(function (b) { return !b.ok; }).map(function (b) { return b.word; });
    var tip = pct >= 92
      ? 'Excellent German pronunciation & word order! Every key word came through clearly.'
      : missed.some(function (m) { return /[äöüÄÖÜ]/.test(m); })
        ? ('Watch rounded Umlaut vowels on: ' + missed.slice(0, 3).join(', ') + '. Tap 🔊 HD Audio once and try again, or run Deep Accent Check!')
        : ('Focus clearly on: ' + missed.slice(0, 4).join(', ') + ' (' + pct + '% word match).');
    return { pct: pct, spoken: spokenDe, badges: badges, tip: tip, isDeep: false };
  }

  function startInstantSentenceSpeak(key, targetSentence) {
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (ui.pronMicOn && ui.pronTargetKey === key) {
      stopPronMedia();
      TELC.renderStudyStage();
      return;
    }
    stopPronMedia();
    if (!Rec) {
      /* Fallback straight to 4s Gemini Multimodal Audio Check if browser lacks WebSpeech STT */
      runDeepMultimodalPronCheck(key, targetSentence);
      return;
    }
    if (TELC.StudioTTS) TELC.StudioTTS.stop();
    ui.pronTargetKey = key;
    ui.pronTargetDe = cleanPlainSentence(targetSentence);
    ui.pronMicOn = true;
    TELC.renderStudyStage();

    try {
      var r = new Rec();
      r.lang = 'de-DE'; r.continuous = false; r.interimResults = false;
      ui.sr = r;
      r.onaudiostart = function () { if (TELC.Audio && TELC.Audio.playMicReadyTick) TELC.Audio.playMicReadyTick(); };
      r.onresult = function (ev) {
        var said = (ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript) || '';
        stopPronMedia();
        if (said.trim()) {
          ui.pronResults[key] = scoreWordDiff(ui.pronTargetDe, said.trim());
        }
        TELC.renderStudyStage();
      };
      r.onerror = function () { stopPronMedia(); TELC.renderStudyStage(); };
      r.onend = function () { if (ui.pronMicOn) { stopPronMedia(); TELC.renderStudyStage(); } };
      r.start();
    } catch (e) {
      stopPronMedia();
      TELC.renderStudyStage();
    }
  }

  /* 4-Second Gemini Multimodal Audio Pronunciation, Umlaut & Stress Coach (Auto-deletes raw audio!) */
  function runDeepMultimodalPronCheck(key, targetSentence, isOwnFreeSentence, wordLabel) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      TELC.showToast('Audio Capture Unavailable', 'Use Chrome/Edge over HTTPS or localhost for microphone capture.', false);
      return;
    }
    if (ui.pronDeepBusy) return;
    stopPronMedia();
    if (TELC.StudioTTS) TELC.StudioTTS.stop();

    ui.pronTargetKey = key;
    ui.pronDeepBusy = true;
    TELC.renderStudyStage();

    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      ui.deepStream = stream;
      var chunks = [];
      var mime = (window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) ? 'audio/webm;codecs=opus' : '';
      var mr = mime ? new window.MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 28000 }) : new window.MediaRecorder(stream);
      ui.deepRec = mr;
      var cleanMime = String(mr.mimeType || 'audio/webm').split(';')[0] || 'audio/webm';

      mr.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      mr.onstop = function () {
        var blob = new Blob(chunks, { type: cleanMime });
        chunks = [];
        stopPronMedia();
        var rd = new FileReader();
        rd.onload = function (ev) {
          var bytes = new Uint8Array(ev.target.result), bin = '', step = 8192;
          for (var i = 0; i < bytes.length; i += step) bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(bytes.length, i + step)));
          var b64 = btoa(bin);
          blob = null;

          var sys = 'You are a German phonetics, pronunciation, and grammar coach. Listen directly to the learner\'s short German audio clip (raw audio is deleted immediately after your response). Evaluate pronunciation clarity (especially Umlauts ä/ö/ü, ch, r, long/short vowels, and compound-word stress) plus grammatical accuracy.\n' +
            'Return ONLY valid JSON: {"pct":number,"heard":"exact German words heard","tip":"2 concise, encouraging coaching sentences on pronunciation/stress & grammar","correctedDe":"natural corrected German sentence if own sentence had a grammar slip, else empty string","corrObj":null}';
          var pr = isOwnFreeSentence
            ? ('Learner invented and spoke their own German sentence using "' + (wordLabel || targetSentence) + '". Transcribe, check grammar & coach pronunciation!')
            : ('Target Sentence to shadow: "' + cleanPlainSentence(targetSentence) + '". Compare their spoken pronunciation, stress, and accuracy.');

          TELC.callAI({
            taskId: 'voc-pron-ai', expectJson: true, temp: 0.25, maxTokens: 500,
            mediaParts: [{ inlineData: { mimeType: cleanMime, data: b64 } }],
            system: sys, prompt: pr
          }, function (js, err) {
            ui.pronDeepBusy = false;
            if (js && typeof js === 'object') {
              ui.pronResults[key] = {
                pct: Math.max(40, Math.min(100, Math.round(Number(js.pct) || 85))),
                spoken: js.heard || '',
                badges: [],
                tip: js.tip || 'Clear pronunciation!',
                correctedDe: js.correctedDe || '',
                isDeep: true
              };
            } else {
              TELC.showToast('Accent Check Notice', err || 'Could not analyze audio clip.', false);
            }
            TELC.renderStudyStage();
          });
        };
        rd.readAsArrayBuffer(blob);
      };

      mr.start();
      setTimeout(function () {
        if (mr && mr.state === 'recording') { try { mr.stop(); } catch (e) {} }
      }, 4600);
    }).catch(function () {
      ui.pronDeepBusy = false;
      stopPronMedia();
      TELC.showToast('Microphone Blocked', 'Allow microphone access in your browser settings.', false);
      TELC.renderStudyStage();
    });
  }

  /* ==================== AI TEACHER NEW WORD & FACHSPRACHE GENERATOR ==================== */
  function assignAiVocabBatch(customTopic) {
    if (TELC.isBusy('voc-anki-ai')) return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    var GE = TELC.GoalEngine, prof = GE ? GE.getProfile() : { shortBadge: 'A2·B1 -> C1' };
    var wk = (TELC.v19AnalyzeWeaknesses && TELC.v19AnalyzeWeaknesses()) || { ranked: [] };
    var weakFocus = (wk.ranked || []).slice(0, 2).map(function (x) { return x.cat; }).join(' & ') || 'Cases, Connectors & Technical Precision';
    var existing = getAllWords().slice(0, 45).map(function (w) { return w.sg; }).join(', ');

    var sys = 'You are the Standfest AI Teacher curating 6 high-impact German Anki vocabulary/chunk cards tailored to the learner\'s Goal Profile and Vault weaknesses (' + weakFocus + ').\n' +
      'Mix practical exam nouns (with exact gender m/f/n & plural) and B2/C1 or DIN VDE Electrician / Multidisciplinary Engineering Fachsprache terms.\n' +
      'Return ONLY valid JSON: {"cards":[{"g":"m|f|n|p|x","sg":"Singular or Chunk","pl":"Plural without article (or principal parts for chunk)","en":"clear English meaning","cefr":"A2|B1|B2|C1","dom":"fam|plc|tim|obj|vde|eng|chunk","s1":"5-color tagged German sentence 1 using {m:..}{f:..}{n:..}{p:..}{y:..}","s1En":"English translation 1","s2":"5-color tagged German sentence 2","s2En":"English translation 2"}]} (6 cards, do NOT duplicate: ' + existing + ').';

    TELC.callAI({
      taskId: 'voc-anki-ai', expectJson: true, temp: 0.45, maxTokens: 2000, system: sys,
      prompt: customTopic ? ('Topic focus: ' + customTopic) : ('Curate 6 high-ROI Anki cards for ' + prof.shortBadge + ' + weakness repair: ' + weakFocus)
    }, function (js, err) {
      var arr = js && Array.isArray(js.cards) ? js.cards : null;
      if (!arr || !arr.length) {
        TELC.showToast('AI Teacher Vocab Notice', err || 'Could not generate new cards — please retry.', false);
        return;
      }
      var added = TELC.LexiconBus ? TELC.LexiconBus.harvestWords(arr, '👩‍🏫 AI Teacher (' + prof.shortBadge + ')') : 0;
      TELC.state.vocabDeckFilter = 'ai_today';
      TELC.state.vocabFocusIdx = 0;
      TELC.saveState(true);
      TELC.showToast('✨ +' + added + ' AI Teacher Cards Added!', 'Added to Today\'s Anki Queue & synced into Words in Orbit!', false);
      TELC.renderStudyStage();
    });
  }

  /* ==================== RENDER SINGLE 3D ANKI CARD ==================== */
  function renderPronFeedbackBox(pKey, targetPlain, isOwn, wordLabel) {
    var res = ui.pronResults[pKey];
    var recLive = (ui.pronMicOn && ui.pronTargetKey === pKey);
    var deepLive = (ui.pronDeepBusy && ui.pronTargetKey === pKey);
    if (recLive) {
      return '<div class="p-2 rounded-xl bg-rose-50 border border-rose-300 text-xs font-bold text-rose-900 animate-pulse">🎙️ Listening in German (de-DE)… Speak the sentence clearly now!</div>';
    }
    if (deepLive) {
      return '<div class="p-2 rounded-xl bg-indigo-50 border border-indigo-300 text-xs font-bold text-indigo-900 animate-pulse">🎧 Recording 4.5s HD Audio for Gemini Accent &amp; Umlaut Analysis (auto-deletes raw audio)… Speak now!</div>';
    }
    if (!res) return '';
    return '<div class="p-2.5 rounded-xl border text-xs space-y-1.5 ' + (res.pct >= 85 ? 'bg-emerald-50/80 border-emerald-300' : 'bg-amber-50/85 border-amber-300') + '">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<span class="font-extrabold ' + (res.pct >= 85 ? 'text-emerald-900' : 'text-amber-950') + '">' + (res.isDeep ? '🎧 Multimodal Accent Score: ' : '🎙️ Speech Match: ') + res.pct + '%</span>' +
        '<button type="button" data-act="voc23-pron-deep" data-pkey="' + esc(pKey) + '" data-txt="' + esc(targetPlain) + '" data-own="' + (isOwn ? '1' : '0') + '" data-wlbl="' + esc(wordLabel || '') + '" class="bg !py-0.5 !px-2 !text-[10px] !border-indigo-300 !text-indigo-900">🎧 Deep 4s Accent &amp; Umlaut Check</button></div>' +
      (res.badges && res.badges.length
        ? '<div class="flex flex-wrap gap-1">' + res.badges.map(function (b) {
            return '<span class="px-1.5 py-0.5 rounded font-bold text-[11px] ' + (b.ok ? 'bg-emerald-200/75 text-emerald-950' : 'bg-amber-200/80 text-amber-950 underline') + '">' + esc(b.word) + '</span>';
          }).join('') + '</div>'
        : (res.spoken ? '<div class="text-slate-700">Heard: <em>„' + esc(res.spoken) + '“</em></div>' : '')) +
      '<div class="text-slate-800">💡 ' + esc(res.tip) + '</div>' +
      (res.correctedDe ? '<div class="font-bold text-emerald-900">✅ Polished German: „' + esc(res.correctedDe) + '“</div>' : '') +
    '</div>';
  }

  function renderAnkiCard(w, isFocusHero) {
    var st = TELC.state, LB = TELC.LexiconBus;
    var srs = LB ? LB.getSrs(w.id) : null;
    var ivls = LB ? LB.previewIntervals(w.id) : null;
    var isDueCard = LB ? LB.isDue(w.id) : false;
    var isMast = Boolean((st.vocabMastered || {})[w.id]);
    var flipPref = st.vocabFlipStyle || 'auto';
    /* Dual Flip Logic (`Q2: C`): Auto uses Study->Flip for new cards, Recall Quiz Flip for due/review cards */
    var useQuizFront = flipPref === 'quiz' || (flipPref === 'auto' && Boolean(srs && (isDueCard || isMast)));
    var isFlipped = Boolean(ui.flippedMap[w.id]);

    var artMeta = {
      m: ['der', 'anki-art-m', 'DER • Masculine (Blue)'],
      f: ['die', 'anki-art-f', 'DIE • Feminine (Crimson)'],
      n: ['das', 'anki-art-n', 'DAS • Neuter (Emerald)'],
      p: ['die', 'anki-art-p', 'DIE • Plural (Purple)'],
      x: ['',    'anki-art-x', 'CHUNK / CONNECTOR (Gold)']
    }[w.g] || ['', 'anki-art-x', 'Expression'];

    var thumbUrl = ensureWikiThumb(w);
    var headSpoken = w.g === 'x' ? w.sg.replace(/\+.*$/, '').trim() : (w.g === 'p' ? ('die ' + w.pl) : (artMeta[0] + ' ' + w.sg + ', die ' + w.pl));
    var sents = getWordSentences(w);
    var ownKey = 'own_' + w.id, ownTxt = ((st.vocabCustomSentence || {})[w.id]) || '';

    var renderVisualHeader = function (hideArticleQuiz) {
      return '<div class="' + artMeta[1] + ' p-4 flex items-center gap-3.5">' +
        '<div class="w-20 h-20 rounded-2xl bg-white/15 border-2 border-white/35 overflow-hidden flex items-center justify-center shrink-0 shadow-inner">' +
          '<img data-voc-thumb="' + esc(w.id) + '" src="' + esc(thumbUrl || '') + '" alt="" style="display:' + (thumbUrl ? 'block' : 'none') + '" class="w-full h-full object-cover" />' +
          '<div class="voc-svg-fallback items-center justify-center" style="display:' + (thumbUrl ? 'none' : 'flex') + '">' + renderMnemonicSvg(w) + '</div>' +
        '</div>' +
        '<div class="min-w-0 flex-1">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="px-2 py-0.5 rounded-full bg-black/30 text-[10px] font-extrabold uppercase tracking-wider">' + esc(hideArticleQuiz ? ('Recall Gender & Plural • ' + w.cefr) : (artMeta[2] + ' • ' + w.cefr)) + '</span>' +
            (isDueCard ? '<span class="px-2 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-extrabold">⏰ Due Now</span>' : '') +
            (srs && srs.ivlDays ? '<span class="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold">Ivl: ' + srs.ivlDays + 'd</span>' : '') +
          '</div>' +
          '<div class="text-lg sm:text-xl font-extrabold tracking-tight mt-1 truncate">' +
            (hideArticleQuiz ? ('___ ' + esc(w.sg)) : esc((artMeta[0] ? artMeta[0] + ' ' : '') + w.sg + (w.weak ? ' (n-Dekl.)' : ''))) +
          '</div>' +
          '<div class="text-xs font-semibold opacity-95 truncate">' +
            (hideArticleQuiz ? ('🇬🇧 ' + esc(w.en)) : ((w.g !== 'x' && w.g !== 'p' ? ('Plural: die ' + esc(w.pl) + ' • ') : (w.pl ? esc(w.pl) + ' • ' : '')) + (st.vocabShowEn !== false ? ('🇬🇧 ' + esc(w.en)) : ''))) +
          '</div>' +
        '</div>' +
        (!hideArticleQuiz && TELC.ttsBtn ? '<div class="shrink-0">' + TELC.ttsBtn(headSpoken, 'Word', '!bg-white/90 !text-slate-900 !border-white !py-1 !px-2.5', 'Charon') + '</div>' : '') +
      '</div>';
    };

    var sentencesBlock = '<div class="space-y-2">' +
      sents.map(function (s, si) {
        var plainS = cleanPlainSentence(s.de);
        var pKey = w.id + '_s' + si;
        var isRecThis = (ui.pronMicOn && ui.pronTargetKey === pKey);
        return '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">' +
          '<div class="flex items-start justify-between gap-2.5">' +
            '<div class="space-y-0.5 flex-1 min-w-0">' +
              '<div class="text-[10px] font-extrabold uppercase text-slate-400">' + (si + 1) + '. ' + esc(s.lvl || w.cefr) + '</div>' +
              '<div class="text-xs sm:text-sm font-bold leading-relaxed text-slate-900">' + TELC.highlightDE(s.de) + '</div>' +
              (st.vocabShowEn !== false && s.en ? '<div class="text-[11px] text-slate-500">🇬🇧 ' + esc(s.en) + '</div>' : '') +
            '</div>' +
            /* Stacked Audio (`🔊`) + Immediate Speech Analysis (`🎙️ Speak`) right below it! */
            '<div class="flex flex-col gap-1 shrink-0">' +
              (TELC.ttsBtn ? TELC.ttsBtn(plainS, 'HD', '!py-1 !px-2.5 w-full justify-center', si % 2 === 0 ? 'Kore' : 'Charon') : '') +
              '<button type="button" data-act="voc23-pron" data-pkey="' + esc(pKey) + '" data-txt="' + esc(plainS) + '" class="' + (isRecThis ? 'br' : 'bg !border-indigo-300 !text-indigo-900') + ' !py-1 !px-2 !text-[11px] font-extrabold">' + (isRecThis ? '⏹ Stop' : '🎙️ Speak') + '</button>' +
            '</div>' +
          '</div>' +
          renderPronFeedbackBox(pKey, plainS, false, artMeta[0] + ' ' + w.sg) +
        '</div>';
      }).join('') +
      /* Own Sentence Active Production + Speech Analysis */
      (isFocusHero ? '<div class="p-2.5 rounded-xl bg-indigo-50/45 border border-indigo-200/80 space-y-1.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
          '<span class="font-extrabold text-indigo-950">🗣️ Use "' + esc((artMeta[0] ? artMeta[0] + ' ' : '') + w.sg) + '" in Your Own Spoken Sentence:</span>' +
          '<button type="button" data-act="voc23-pron-deep" data-pkey="' + esc(ownKey) + '" data-txt="' + esc(ownTxt || headSpoken) + '" data-own="1" data-wlbl="' + esc((artMeta[0] ? artMeta[0] + ' ' : '') + w.sg) + '" class="bp !py-1 !px-2.5 !text-[11px]">🎙️ Speak My Own Sentence (4s AI Check)</button></div>' +
        '<div class="flex gap-1.5"><input type="text" data-voc23-own="' + esc(w.id) + '" value="' + esc(ownTxt) + '" placeholder="Or type your own German sentence with ' + esc(w.sg) + ' & click Grade..." class="in flex-1" />' +
          '<button type="button" data-act="voc23-grade-own" data-wid="' + esc(w.id) + '" class="bd !py-1 !px-2.5 !text-[11px]">✨ Check</button></div>' +
        renderPronFeedbackBox(ownKey, ownTxt || headSpoken, true, (artMeta[0] ? artMeta[0] + ' ' : '') + w.sg) +
      '</div>' : '') +
    '</div>';

    var ankiButtons = !ivls ? '' :
      '<div class="grid grid-cols-4 gap-1.5 p-3 bg-slate-100 border-t border-slate-200 text-xs">' +
        [['again','1. Again',ivls.again.ivlText,'bg-rose-100 hover:bg-rose-200 text-rose-950 border-rose-300',1],
         ['hard', '2. Hard', ivls.hard.ivlText, 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300',2],
         ['good', '3. Good', ivls.good.ivlText, 'bg-emerald-100 hover:bg-emerald-200 text-emerald-950 border-emerald-300',3],
         ['easy', '4. Easy', ivls.easy.ivlText, 'bg-sky-100 hover:bg-sky-200 text-sky-950 border-sky-300',4]].map(function (b) {
          return '<button type="button" data-act="voc23-rate" data-wid="' + esc(w.id) + '" data-r="' + b[4] + '" class="p-2 rounded-xl border font-extrabold flex flex-col items-center transition ' + b[3] + '">' +
            '<span>' + b[1] + '</span><span class="text-[10px] opacity-80">' + esc(b[2]) + '</span></button>';
        }).join('') +
      '</div>';

    var frontHtml = '', backHtml = '';
    if (!useQuizFront) {
      /* Style B: Study Full Card on Front -> Tapping "Mark Learned" Flips 180° to Anki Memory Rating Back! */
      frontHtml = renderVisualHeader(false) +
        '<div class="p-3.5 space-y-2.5">' + sentencesBlock + '</div>' +
        '<div class="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
          '<span class="text-slate-500 font-semibold">Shadow 🔊 &amp; test 🎙️ Speak, then flip to schedule Anki memory:</span>' +
          '<button type="button" data-act="voc23-flip" data-wid="' + esc(w.id) + '" class="bp !py-1.5 !px-3.5">✓ Mark Learned &amp; Flip to Rate &rarr;</button></div>';

      backHtml = renderVisualHeader(false) +
        '<div class="p-5 flex-1 flex flex-col items-center justify-center text-center space-y-3">' +
          '<span class="tg bg-emerald-100 text-emerald-900 !text-xs">🔄 Anki Spaced-Repetition Memory Check</span>' +
          '<div class="text-sm font-extrabold text-slate-900 max-w-md">How easily do you remember <em>' + esc((artMeta[0] ? artMeta[0] + ' ' : '') + w.sg) + '</em>' + (w.g !== 'x' ? (' (Pl: <em>die ' + esc(w.pl) + '</em>)') : '') + ' and using it in a spoken sentence?</div>' +
          '<p class="text-xs text-slate-500 max-w-md">Rating this card schedules your next review AND circulates this word into <strong>Speaking Academy, 25m Briefe, Sentence Builder &amp; Verbs</strong>!</p>' +
          '<button type="button" data-act="voc23-flip" data-wid="' + esc(w.id) + '" class="bg !py-1 !px-3 !text-xs">&larr; Flip Back to Sentences</button>' +
        '</div>' + ankiButtons;
    } else {
      /* Style A: Recall Quiz Front (Hides Gender Article & Plural) -> Tap to Flip 180° to Full Answer + Rating */
      frontHtml = renderVisualHeader(true) +
        '<div class="p-6 flex-1 flex flex-col items-center justify-center text-center space-y-3 min-h-[220px]">' +
          '<span class="tg bg-indigo-100 text-indigo-900">🧠 Active Recall Due</span>' +
          '<div class="text-sm font-extrabold text-slate-800 max-w-md">Say the gender article (<em>der / die / das</em>), plural form, and one German sentence with <strong>' + esc(w.sg) + '</strong> out loud!</div>' +
          '<button type="button" data-act="voc23-flip" data-wid="' + esc(w.id) + '" class="bp !py-2 !px-5">🔄 Flip Card to Check Answer &amp; Rate</button>' +
        '</div>';

      backHtml = renderVisualHeader(false) +
        '<div class="p-3.5 space-y-2.5">' + sentencesBlock +
          '<div class="flex justify-end"><button type="button" data-act="voc23-flip" data-wid="' + esc(w.id) + '" class="bg !py-1 !px-2.5 !text-[11px]">&larr; Hide Answer</button></div>' +
        '</div>' + ankiButtons;
    }

    return '<div class="anki-scene">' +
      '<div class="anki-card-3d ' + (isFlipped ? 'is-flipped' : '') + '">' +
        '<div class="anki-face cd !p-0 overflow-hidden flex flex-col justify-between min-h-[380px]">' + frontHtml + '</div>' +
        '<div class="anki-face anki-face-back cd !p-0 flex flex-col justify-between">' + backHtml + '</div>' +
      '</div></div>';
  }

  /* ==================== MOUNT UPGRADED `vocab` PLUGIN ==================== */
  TELC.VocabStudio = {
    getAllWords: getAllWords,
    findWord: findWord,
    getDefaultOrbitWords: function () { return [FACH_C1_EXT[0], FACH_C1_EXT[7], FACH_C1_EXT[14], FACH_C1_EXT[16]].filter(Boolean); },
    buildTodayAiQueue: buildTodayAiQueue,
    assignAiVocabBatch: assignAiVocabBatch
  };

  TELC.definePlugin('vocab', {
    label: '🎨 Visual Anki Vocab',
    group: '⚡ Core Builders',
    keywords: 'vocab anki 200 nouns gender plural c1 vde fachsprache',
    sync: { boolMaps: ['vocabMastered'] },
    factory: function () {
      function getFilteredDeck(aiPlan) {
        var st = TELC.state, LB = TELC.LexiconBus;
        var q = String(st.vocabQuery || '').trim().toLowerCase();
        var flt = st.vocabDeckFilter || 'ai_today';
        var all = getAllWords(), mast = st.vocabMastered || {}, now = Date.now();
        var base = flt === 'ai_today' ? aiPlan.cards
          : flt === 'due' ? all.filter(function (w) { return LB && LB.isDue(w.id, now); })
          : flt === 'fach_c1' ? all.filter(function (w) { return w.dom === 'vde' || w.dom === 'eng' || w.dom === 'chunk' || /^(B2|C1)/.test(w.cefr); })
          : flt === 'mastered' ? all.filter(function (w) { return Boolean(mast[w.id]); })
          : all;
        if (!q) return base;
        return base.filter(function (w) {
          return (w.sg + ' ' + w.pl + ' ' + w.en + ' ' + w.cefr).toLowerCase().indexOf(q) !== -1;
        });
      }

      TELC.registerActions({
        'voc23-view': function (el) { stopPronMedia(); TELC.state.vocabViewMode = el.getAttribute('data-v') || 'focus'; TELC.saveState(); TELC.renderStudyStage(); },
        'voc23-filt': function (el) { stopPronMedia(); TELC.state.vocabDeckFilter = el.getAttribute('data-f') || 'ai_today'; TELC.state.vocabFocusIdx = 0; TELC.state.vocabPage = 0; TELC.saveState(); TELC.renderStudyStage(); },
        'voc23-flipstyle': function () {
          var order = ['auto', 'study', 'quiz'];
          var cur = TELC.state.vocabFlipStyle || 'auto';
          TELC.state.vocabFlipStyle = order[(order.indexOf(cur) + 1) % order.length];
          ui.flippedMap = {};
          TELC.saveState(); TELC.renderStudyStage();
        },
        'voc23-flip': function (el) {
          var wid = el.getAttribute('data-wid');
          ui.flippedMap[wid] = !ui.flippedMap[wid];
          TELC.renderStudyStage();
        },
        'voc23-step': function (el) {
          stopPronMedia();
          var d = Number(el.getAttribute('data-d')) || 1;
          var deck = getFilteredDeck(buildTodayAiQueue());
          if (!deck.length) return;
          TELC.state.vocabFocusIdx = ((Number(TELC.state.vocabFocusIdx) || 0) + d + deck.length) % deck.length;
          TELC.saveState(); TELC.renderStudyStage();
        },
        'voc23-rate': function (el) {
          stopPronMedia();
          var wid = el.getAttribute('data-wid'), r = Number(el.getAttribute('data-r')) || 3;
          var rec = TELC.LexiconBus ? TELC.LexiconBus.rateCard(wid, r) : null;
          delete ui.flippedMap[wid];
          var w = findWord(wid);
          var lbls = { 1:'Again (<10m)', 2:'Hard (' + (rec ? rec.ivlDays + 'd' : '1d') + ')', 3:'Good (' + (rec ? rec.ivlDays + 'd' : '3d') + ')', 4:'Easy (' + (rec ? rec.ivlDays + 'd' : '7d') + ')' };
          ui.lastRated = (w ? w.sg : 'Card') + ' → ' + (lbls[r] || 'Scheduled');
          if (TELC.state.vocabViewMode !== 'grid') {
            TELC.state.vocabFocusIdx = Math.max(0, Number(TELC.state.vocabFocusIdx) || 0);
          }
          TELC.renderStudyStage();
        },
        'voc23-pron': function (el) {
          startInstantSentenceSpeak(el.getAttribute('data-pkey') || '', el.getAttribute('data-txt') || '');
        },
        'voc23-pron-deep': function (el) {
          runDeepMultimodalPronCheck(
            el.getAttribute('data-pkey') || '',
            el.getAttribute('data-txt') || '',
            el.getAttribute('data-own') === '1',
            el.getAttribute('data-wlbl') || ''
          );
        },
        'voc23-grade-own': function (el) {
          var wid = el.getAttribute('data-wid'), w = findWord(wid);
          var txt = String(((TELC.state.vocabCustomSentence || {})[wid]) || '').trim();
          if (!w || !txt) { TELC.showToast('Write or Speak Sentence First', 'Type a German sentence using "' + (w ? w.sg : 'this word') + '" or tap Speak My Own Sentence.', false); return; }
          TELC.gradeDrill({
            mod: 'vocab', source: 'Visual Anki Vocab: ' + w.sg,
            taskContext: 'Write a natural, grammatically accurate German sentence using "' + w.sg + ' (' + w.en + ')".',
            userInput: txt, hasFreeText: true, taskId: 'voc-own-' + wid
          }, function (html) {
            TELC.aiOutputs.grades['voc_own_' + wid] = html;
            TELC.renderStudyStage();
          });
        },
        'voc23-ai-curate': function () { assignAiVocabBatch(''); },
        'voc-en': function () { TELC.state.vocabShowEn = (TELC.state.vocabShowEn === false); TELC.saveState(); TELC.renderStudyStage(); },
        'voc-pg': function (el) { TELC.state.vocabPage = Number(el.getAttribute('data-p')) || 0; TELC.saveState(); TELC.renderStudyStage(); },
        'v235-voc-tog-orbit': function () { v235VocUi.orbitOpen = !v235VocUi.orbitOpen; TELC.renderStudyStage(); },
        'v235-voc-tog-view': function () {
          stopPronMedia();
          TELC.state.vocabViewMode = (TELC.state.vocabViewMode === 'grid') ? 'focus' : 'grid';
          TELC.saveState(); TELC.renderStudyStage();
        }
      });

      document.addEventListener('change', function (ev) {
        var t = ev.target; if (!t) return;
        if (t.hasAttribute('data-v235-voc-filt')) {
          stopPronMedia();
          TELC.state.vocabDeckFilter = t.value || 'ai_today';
          TELC.state.vocabFocusIdx = 0;
          TELC.state.vocabPage = 0;
          TELC.saveState();
          TELC.renderStudyStage();
        }
      });

      document.addEventListener('input', function (ev) {
        var t = ev.target; if (!t) return;
        if (t.id === 'vocab23-search') {
          var pos = t.selectionStart || t.value.length;
          TELC.state.vocabQuery = t.value; TELC.state.vocabPage = 0; TELC.state.vocabFocusIdx = 0;
          TELC.renderStudyStage();
          var sEl = document.getElementById('vocab23-search');
          if (sEl) { sEl.focus(); try { sEl.setSelectionRange(pos, pos); } catch (e) {} }
        } else if (t.hasAttribute('data-voc23-own')) {
          var wid = t.getAttribute('data-voc23-own');
          TELC.state.vocabCustomSentence = TELC.state.vocabCustomSentence || {};
          TELC.state.vocabCustomSentence[wid] = t.value;
          TELC.saveState();
        }
      });

      return {
        render: function () {
          var st = TELC.state, LB = TELC.LexiconBus;
          var aiPlan = buildTodayAiQueue();
          var deck = getFilteredDeck(aiPlan);
          var all = getAllWords();
          var totMast = all.filter(function (w) { return (st.vocabMastered || {})[w.id]; }).length;
          var orbitWords = LB ? LB.getOrbitWords() : [];
          var flipLbl = { auto:'🔄 Flip: Smart Auto', study:'📖 Flip: Study → Rate', quiz:'🧠 Flip: Recall Quiz' }[st.vocabFlipStyle || 'auto'];

          var deckFilters = [
            ['ai_today','🎯 Today\'s AI Queue (' + aiPlan.cards.length + ')'],
            ['due',     '⏰ Due Anki (' + aiPlan.dueCount + ')'],
            ['fach_c1', '⚙️ C1 & VDE/Eng. Fachsprache'],
            ['all',     '📚 All Cards (' + all.length + ')'],
            ['mastered','✓ Learned (' + totMast + ')']
          ];
          var phVoc = isPhoneVoc();
          var topOrchestrator = phVoc
            ? '<div class="cd !p-2.5 !border-indigo-300 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white space-y-2">' +
                '<div class="flex items-center justify-between gap-1.5">' +
                  '<div class="flex flex-wrap items-center gap-1 min-w-0">' +
                    '<span class="tg bg-amber-400 text-slate-950">👩‍🏫 Anki</span>' +
                    '<span class="tg bg-slate-800 text-indigo-200 border border-slate-700">' + aiPlan.budgetMin + 'm • ' + aiPlan.dueCount + ' Due</span>' +
                    '<span class="tg bg-slate-800 text-emerald-300 border border-slate-700">✓ ' + totMast + '/' + all.length + '</span>' +
                  '</div>' +
                  '<div class="flex items-center gap-1 shrink-0">' +
                    (orbitWords.length ? '<button type="button" data-act="v235-voc-tog-orbit" class="bg !bg-slate-800 !text-amber-300 !border-slate-700 !py-1 !px-2 !text-[11px]">🔄 ' + orbitWords.length + '</button>' : '') +
                    '<button type="button" data-act="voc23-ai-curate" class="ba !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('voc-anki-ai') ? '⏳…' : '✨ +6 AI') + '</button>' +
                  '</div>' +
                '</div>' +
                (ui.lastRated ? '<div class="text-[11px] text-emerald-300 font-bold">✓ ' + esc(ui.lastRated) + '</div>' : '') +
                (v235VocUi.orbitOpen && orbitWords.length ? '<div class="pt-1.5 border-t border-white/10 flex flex-wrap gap-1 text-[11px]">' +
                  orbitWords.slice(0, 6).map(function (ow) {
                    return '<span class="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 font-bold text-white">' + esc(LB.formatWordDisplay(ow)) + '</span>';
                  }).join('') + '</div>' : '') +
              '</div>'
            : '<div class="cd !border-indigo-300 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white space-y-2.5">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div><div class="flex flex-wrap items-center gap-1.5">' +
                    '<span class="tg bg-amber-400 text-slate-950">👩‍🏫 AI-TEACHER ANKI VOCAB STUDIO</span>' +
                    '<span class="tg bg-slate-800 text-indigo-200 border border-slate-700">⏱️ Sized to ' + aiPlan.budgetMin + 'm Today → ' + aiPlan.cards.length + ' Cards (' + aiPlan.dueCount + ' Due)</span>' +
                    '<span class="tg bg-emerald-900/80 text-emerald-200 border border-emerald-500/40">' + esc(aiPlan.profile.shortBadge) + '</span>' +
                    '<span class="tg bg-slate-800 text-slate-200 border border-slate-700">✓ ' + totMast + '/' + all.length + ' Learned</span></div>' +
                    '<h3 class="text-sm sm:text-base font-extrabold mt-1">Gender-Colored Visual Cards &bull; 3D Anki Spaced Repetition &bull; Live Sentence Speech Coach</h3></div>' +
                  '<div class="flex flex-wrap gap-1.5">' +
                    '<button type="button" data-act="voc23-ai-curate" class="ba !py-1.5 !px-3">' + (TELC.isBusy('voc-anki-ai') ? '⏳ Curating 6 Cards…' : '✨ +6 AI Teacher Cards (Exam + C1 Fach)') + '</button>' +
                  '</div></div>' +
                (orbitWords.length ? '<div class="pt-2 border-t border-white/10 flex flex-wrap items-center gap-1.5 text-[11px]">' +
                  '<span class="font-extrabold text-amber-300">🔄 Active Words in Orbit (Compounding in Speaking, Briefe, Sentences &amp; Verbs):</span>' +
                  orbitWords.slice(0, 6).map(function (ow) {
                    var dotCls = ow.g === 'm' ? 'bg-blue-400' : ow.g === 'f' ? 'bg-rose-400' : ow.g === 'n' ? 'bg-emerald-400' : ow.g === 'p' ? 'bg-purple-400' : 'bg-amber-400';
                    return '<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 font-bold text-white"><span class="w-2 h-2 rounded-full ' + dotCls + '"></span>' + esc(LB.formatWordDisplay(ow)) + '</span>';
                  }).join('') +
                  (ui.lastRated ? '<span class="ml-auto tg bg-emerald-500/25 text-emerald-200 border border-emerald-400/40">✓ ' + esc(ui.lastRated) + '</span>' : '') +
                '</div>' : '') +
              '</div>';

          var shortFlipIcon = { auto:'🔄 Auto', study:'📖 Study', quiz:'🧠 Quiz' }[st.vocabFlipStyle || 'auto'];
          var controlBar = phVoc
            ? '<div class="cd !p-2.5 space-y-1.5">' +
                '<div class="flex items-center gap-1.5">' +
                  '<select data-v235-voc-filt="1" aria-label="Select Vocabulary Deck" class="sl v235-mob-sel flex-1 min-w-0">' +
                    deckFilters.map(function (f) { return '<option value="' + f[0] + '" ' + ((st.vocabDeckFilter || 'ai_today') === f[0] ? 'selected' : '') + '>' + esc(f[1]) + '</option>'; }).join('') +
                  '</select>' +
                  '<button type="button" data-act="v235-voc-tog-view" class="bp !py-2 !px-2.5 !text-xs shrink-0" title="Switch 1-Card Deck / Browse Grid">' + (st.vocabViewMode === 'grid' ? '🃏' : '⊞') + '</button>' +
                  '<button type="button" data-act="voc23-flipstyle" class="bg !py-2 !px-2 !text-[11px] shrink-0" title="Cycle Flip Style">' + shortFlipIcon + '</button>' +
                  '<button type="button" data-act="voc-en" class="bg !py-2 !px-2 !text-[11px] shrink-0" title="Toggle English">' + (st.vocabShowEn !== false ? '🇬🇧' : '🇩🇪') + '</button>' +
                '</div>' +
                '<input id="vocab23-search" type="text" value="' + esc(st.vocabQuery || '') + '" placeholder="🔍 Search DE / EN / VDE..." class="in !py-1.5" />' +
              '</div>'
            : '<div class="cd !p-3 space-y-2.5">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div class="flex flex-wrap gap-1">' +
                    deckFilters.map(function (f) {
                      return '<button type="button" data-act="voc23-filt" data-f="' + f[0] + '" class="' + ((st.vocabDeckFilter || 'ai_today') === f[0] ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-xs">' + esc(f[1]) + '</button>';
                    }).join('') +
                  '</div>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' +
                    '<button type="button" data-act="voc23-view" data-v="focus" class="' + (st.vocabViewMode !== 'grid' ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-xs">🃏 1-Card Anki Deck</button>' +
                    '<button type="button" data-act="voc23-view" data-v="grid" class="' + (st.vocabViewMode === 'grid' ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-xs">⊞ Browse Grid</button>' +
                    '<button type="button" data-act="voc23-flipstyle" class="bg !py-1 !px-2.5 !text-xs" title="Cycle between Smart Auto, Study-then-Flip, and Classic Recall Quiz Flip">' + esc(flipLbl) + '</button>' +
                    '<button type="button" data-act="voc-en" class="bg !py-1 !px-2 !text-xs">' + (st.vocabShowEn !== false ? '🇬🇧 EN: ON' : '🇬🇧 EN: OFF') + '</button>' +
                    '<input id="vocab23-search" type="text" value="' + esc(st.vocabQuery || '') + '" placeholder="Search DE / EN / VDE..." class="in !w-40 !py-1" />' +
                  '</div></div></div>';

          var stageHtml = '';
          if (!deck.length) {
            stageHtml = '<div class="cd text-center py-8 space-y-2 text-xs">' +
              '<div class="text-sm font-extrabold text-emerald-800">🎉 Queue Clear — Zero Cards Waiting in This Filter!</div>' +
              '<p class="text-slate-500">Switch to <strong>Today\'s AI Queue</strong>, <strong>C1 &amp; VDE/Eng. Fachsprache</strong>, or tap <strong>✨ +6 AI Teacher Cards</strong> above.</p></div>';
          } else if (st.vocabViewMode !== 'grid') {
            var idx = Math.max(0, Math.min(deck.length - 1, Number(st.vocabFocusIdx) || 0));
            st.vocabFocusIdx = idx;
            var curW = deck[idx];
            stageHtml = '<div class="space-y-2.5 max-w-3xl mx-auto">' +
              '<div class="flex items-center justify-between gap-2 text-xs px-1">' +
                '<button type="button" data-act="voc23-step" data-d="-1" class="bg !py-1 !px-3">&larr; Prev Card</button>' +
                '<span class="font-extrabold text-slate-700">Card ' + (idx + 1) + ' of ' + deck.length + '</span>' +
                '<button type="button" data-act="voc23-step" data-d="1" class="bg !py-1 !px-3">Next Card &rarr;</button></div>' +
              renderAnkiCard(curW, true) +
              (TELC.aiOutputs.grades['voc_own_' + curW.id] || '') +
            '</div>';
          } else {
            var per = 12, pages = Math.max(1, Math.ceil(deck.length / per));
            var pg = Math.max(0, Math.min(pages - 1, Number(st.vocabPage) || 0));
            var slice = deck.slice(pg * per, (pg + 1) * per);
            var pager = pages <= 1 ? '' : '<div class="cd !p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">' +
              '<span class="font-bold text-slate-600">Showing ' + (pg * per + 1) + '–' + Math.min(deck.length, (pg + 1) * per) + ' of ' + deck.length + '</span>' +
              '<div class="flex flex-wrap gap-1">' + Array.apply(null, Array(pages)).map(function (_, i) {
                return '<button type="button" data-act="voc-pg" data-p="' + i + '" class="' + (i === pg ? 'bp' : 'bg') + ' !py-1 !px-2.5">' + (i + 1) + '</button>';
              }).join('') + '</div></div>';
            stageHtml = pager + '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3.5">' +
              slice.map(function (w) { return renderAnkiCard(w, false); }).join('') +
            '</div>' + pager;
          }

          return '<div class="space-y-3">' + topOrchestrator + TELC.renderLegend() + controlBar +
            '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
            stageHtml +
            (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('vocab', '🎨 Visual Anki Vocab') : '') +
          '</div>';
        }
      };
    }
  });

  if (TELC.state && TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'vocab') {
    if (TELC.renderStudyStage) TELC.renderStudyStage();
  }
})();
