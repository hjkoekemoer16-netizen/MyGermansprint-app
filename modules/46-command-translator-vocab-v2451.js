/* ============================================================================
   STANDFEST v24.5.1 — MODULE 46: PINNED COMMAND EN<->DE TRANSLATOR,
   AUTO-VOCAB HARVESTER & TALKING STUDIO GRAMMAR COACH SHORTCUT
   Strict-CSP • Zero Inline Handlers • Reuses <80ms Cloud Translate + NL POS
   ============================================================================ */
/* __V2451_MP2_COMMAND_TRANSLATOR_AND_AUTOVOCAB__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2451CommandTranslatorLoaded) return;
  TELC._v2451CommandTranslatorLoaded = true;

  var VAULT_LS_KEY = 'telc_study_translator_v1';

  /* High-frequency English <-> German everyday Bremen parent, school, medical & VDE terms */
  var BIDIR_SEED = [
    { g: 'f', sg: 'Krankmeldung', pl: 'Krankmeldungen', en: 'sick note', syn: ['absence note', 'school excuse'], cefr: 'B1', dom: 'fam', ex: 'Ich {y:schicke} {f:der Schule} heute Morgen {f:die Krankmeldung} für {m:unseren Sohn}.', exEn: 'I am sending the school the sick note for our son this morning.' },
    { g: 'm', sg: 'Kinderarzt', pl: 'Kinderärzte', en: 'pediatrician', syn: ['children doctor', 'kids doctor'], cefr: 'A2', dom: 'fam', ex: 'Wir {y:haben} um elf Uhr {m:einen Termin} beim {m:Kinderarzt} in Bremen-Nord.', exEn: 'We have an appointment at the pediatrician in Bremen-North at 11.' },
    { g: 'f', sg: 'Bereitschaftsapotheke', pl: 'Bereitschaftsapotheken', en: 'emergency pharmacy', syn: ['duty pharmacy', 'open pharmacy'], cefr: 'B1', dom: 'fam', ex: 'Am Feiertag {y:hat} {f:die Bereitschaftsapotheke} Notdienst.', exEn: 'On the public holiday, the emergency pharmacy is on duty.' },
    { g: 'f', sg: 'Brotdose', pl: 'Brotdosen', en: 'lunchbox', syn: ['lunch box'], cefr: 'A1', dom: 'fam', ex: 'Ich {y:packe} morgens {p:die Brotdosen} für {p:die Jungs}.', exEn: 'I pack the lunchboxes for the boys in the morning.' },
    { g: 'm', sg: 'Kinderwagen', pl: 'Kinderwagen', en: 'stroller', syn: ['pram', 'buggy', 'pushchair'], cefr: 'A2', dom: 'fam', ex: '{n:Das Baby} {y:schläft} ruhig im {m:Kinderwagen}.', exEn: 'The baby sleeps peacefully in the stroller.' },
    { g: 'm', sg: 'Verteilerkasten', pl: 'Verteilerkästen', en: 'distribution board', syn: ['breaker panel', 'sub-panel', 'electrical panel'], cefr: 'B2', dom: 'vde', ex: 'Am {m:Verteilerkasten} {y:löst} {m:der FI-Schalter} sofort {y:aus}.', exEn: 'At the distribution board, the RCD trips immediately.' },
    { g: 'm', sg: 'FI-Schutzschalter', pl: 'FI-Schutzschalter', en: 'rcd', syn: ['residual current device', 'gfci'], cefr: 'B2', dom: 'vde', ex: 'Wir {y:prüfen} {m:den FI-Schutzschalter} gemäß DIN VDE 0100.', exEn: 'We test the RCD according to DIN VDE 0100.' },
    { g: 'f', sg: 'Spannungsfreiheit', pl: 'no plural', en: 'absence of voltage', syn: ['de-energized state', 'zero voltage'], cefr: 'C1', dom: 'vde', ex: 'Vor Arbeitsbeginn {y:stellen} wir allpolig {f:die Spannungsfreiheit} {y:fest}.', exEn: 'Before starting work, we verify the absence of voltage on all poles.' },
    { g: 'm', sg: 'Feiertag', pl: 'Feiertage', en: 'public holiday', syn: ['bank holiday'], cefr: 'A2', dom: 'fam', ex: 'Am {m:Feiertag} {y:bleiben} {p:alle Supermärkte} in Bremen {y:geschlossen}.', exEn: 'On the public holiday, all supermarkets in Bremen stay closed.' },
    { g: 'p', sg: 'Schulferien', pl: 'Schulferien', en: 'school holidays', syn: ['school break', 'school vacation'], cefr: 'A2', dom: 'fam', ex: 'In {p:den Schulferien} {y:machen} wir {m:einen Familienausflug}.', exEn: 'During the school holidays, we take a family outing.' }
  ];

  var prefs = {
    dir: 'en-de',        /* 'en-de' | 'de-en' | 'auto' */
    folded: false,
    autoVocab: true,
    query: '',
    busy: false,
    lastRes: null,
    lastAddedSg: ''
  };

  try {
    var raw = window.localStorage ? window.localStorage.getItem(VAULT_LS_KEY) : null;
    var obj = raw ? JSON.parse(raw) : null;
    if (obj && typeof obj === 'object') {
      if (obj.cmdDir) prefs.dir = obj.cmdDir;
      if (typeof obj.cmdFolded === 'boolean') prefs.folded = obj.cmdFolded;
      if (typeof obj.autoVocab === 'boolean') prefs.autoVocab = obj.autoVocab;
      if (obj.lastCmdQuery) prefs.query = String(obj.lastCmdQuery);
      if (obj.lastCmdRes) prefs.lastRes = obj.lastCmdRes;
    }
  } catch (e) {}

  function savePrefs() {
    try {
      if (!window.localStorage) return;
      var cur = {};
      try { cur = JSON.parse(window.localStorage.getItem(VAULT_LS_KEY) || '{}') || {}; } catch (e2) {}
      cur.cmdDir = prefs.dir;
      cur.cmdFolded = prefs.folded;
      cur.autoVocab = prefs.autoVocab;
      cur.lastCmdQuery = prefs.query;
      cur.lastCmdRes = prefs.lastRes;
      window.localStorage.setItem(VAULT_LS_KEY, JSON.stringify(cur));
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function artForG(g) {
    return g === 'f' ? 'die ' : (g === 'n' ? 'das ' : (g === 'p' ? 'die ' : (g === 'm' ? 'der ' : '')));
  }

  function guessGender(word) {
    var w = String(word || '').trim().toLowerCase();
    if (/(ung|heit|keit|schaft|tion|tät|ik|ie|ur|küche|schule|praxis|apotheke|meldung|anlage)$/.test(w)) return 'f';
    if (/(chen|lein|ment|tum|um|nis|baby|kind|auto|haus|büro|protokoll)$/.test(w)) return 'n';
    if (/(ferien|eltern|kinder|jungs)$/.test(w)) return 'p';
    return 'm';
  }

  function renderTagged(s) {
    var str = String(s || '');
    if (/\{[mfnpy]:/.test(str) && typeof TELC.highlightDE === 'function') {
      return TELC.highlightDE(str);
    }
    return esc(str)
      .replace(/\{m:([^}]+)\}/g, '<span class="cm">$1</span>')
      .replace(/\{f:([^}]+)\}/g, '<span class="cf">$1</span>')
      .replace(/\{n:([^}]+)\}/g, '<span class="cn">$1</span>')
      .replace(/\{p:([^}]+)\}/g, '<span class="cp">$1</span>')
      .replace(/\{y:([^}]+)\}/g, '<span class="cy">$1</span>');
  }

  /* Add word/chunk to `My Vocab` (`LexiconBus.harvestWords` + `vocabCustomDeck` + `vocabOrbitIds`) */
  function harvestToMyVocab(ankiCard, silentToast) {
    if (!ankiCard || !ankiCard.sg || !TELC.state) return 0;
    var cleanSg = String(ankiCard.sg).replace(/^(?:der|die|das|ein|eine)\s+/i, '').trim();
    if (!cleanSg) return 0;

    var card = {
      g: ankiCard.g || (/^[A-ZÄÖÜ]/.test(cleanSg) ? guessGender(cleanSg) : 'x'),
      sg: cleanSg,
      pl: ankiCard.pl || '',
      en: ankiCard.en || '',
      cefr: ankiCard.cefr || 'B1',
      dom: ankiCard.dom || 'translator',
      s1: ankiCard.s1 || ('Im Alltag in Bremen sage ich: ' + cleanSg + '.'),
      s1En: ankiCard.s1En || ankiCard.en || ''
    };

    var added = 0;
    if (TELC.LexiconBus && typeof TELC.LexiconBus.harvestWords === 'function') {
      added = TELC.LexiconBus.harvestWords([card], '🇩🇪⇄🇬🇧 Translator');
    } else {
      TELC.state.vocabCustomDeck = Array.isArray(TELC.state.vocabCustomDeck) ? TELC.state.vocabCustomDeck : [];
      var dup = TELC.state.vocabCustomDeck.some(function (w) {
        return w && !w.deleted && String(w.sg || '').toLowerCase() === cleanSg.toLowerCase();
      });
      if (!dup) {
        var nid = 'tr46_' + Date.now();
        TELC.state.vocabCustomDeck.unshift(Object.assign({ id: nid, updatedAt: Date.now() }, card));
        TELC.state.vocabOrbitIds = [nid].concat((TELC.state.vocabOrbitIds || []).filter(function (x) { return x !== nid; })).slice(0, 8);
        added = 1;
        TELC.saveState(true);
      }
    }

    if (added > 0) prefs.lastAddedSg = cleanSg;
    if (!silentToast) {
      TELC.showToast(
        added > 0 ? '🃏 Added to My Vocab & Orbit!' : '✓ Already in My Vocab',
        artForG(card.g) + cleanSg + ' → ' + card.en,
        false
      );
    }
    return added;
  }

  function undoLastVocabAdd() {
    var targetSg = prefs.lastAddedSg;
    if (!targetSg || !TELC.state || !Array.isArray(TELC.state.vocabCustomDeck)) return;
    var removedId = '';
    TELC.state.vocabCustomDeck.forEach(function (w) {
      if (!removedId && w && !w.deleted && String(w.sg || '').toLowerCase() === targetSg.toLowerCase()) {
        w.deleted = true;
        w.updatedAt = Date.now();
        removedId = w.id || '';
      }
    });
    if (removedId && Array.isArray(TELC.state.vocabOrbitIds)) {
      TELC.state.vocabOrbitIds = TELC.state.vocabOrbitIds.filter(function (id) { return id !== removedId; });
    }
    prefs.lastAddedSg = '';
    if (prefs.lastRes) prefs.lastRes.autoSaved = false;
    savePrefs();
    TELC.saveState(true);
    TELC.showToast('↩ Removed from My Vocab', targetSg + ' removed from custom deck.', false);
    mountCommandTranslatorDom();
  }

  /* Offline Bidirectional Search (English <-> German) */
  function searchOfflineBidirectional(rawQ, dir) {
    var q = String(rawQ || '').trim();
    if (!q) return null;
    var low = q.toLowerCase().replace(/^(?:to|the|a|an|der|die|das|ein|eine)\s+/i, '').trim();

    /* 1. Built-in bidirectional seed */
    for (var i = 0; i < BIDIR_SEED.length; i++) {
      var b = BIDIR_SEED[i];
      var matchEn = (dir !== 'de-en') && (b.en.toLowerCase() === low || (b.syn || []).indexOf(low) !== -1);
      var matchDe = (dir !== 'en-de') && (b.sg.toLowerCase() === low || String(b.pl || '').toLowerCase() === low);
      if (matchEn || matchDe) {
        var art = artForG(b.g);
        return {
          source: '⚡ 0ms Lexicon',
          dirUsed: matchEn ? 'en-de' : 'de-en',
          isWord: true,
          dePlain: art + b.sg,
          deTagged: '{' + (b.g === 'x' ? 'y' : b.g) + ':' + art + b.sg + '}' + (b.pl ? ' (Pl: ' + b.pl + ')' : ''),
          en: b.en,
          note: (b.cefr || 'B1') + ' • Everyday Bremen & VDE Lexicon',
          ex: b.ex,
          exEn: b.exEn,
          ankiWord: { g: b.g, sg: b.sg, pl: b.pl, en: b.en, cefr: b.cefr, dom: b.dom, s1: b.ex, s1En: b.exEn }
        };
      }
    }

    /* 2. Delegate to Module 41's 200 Anki Nouns + 69 Verbs + Custom Deck lookup (matches both `sg` and `en`!) */
    var ST = TELC.StudyTranslator;
    if (ST && typeof ST.lookupOffline === 'function') {
      var hit41 = ST.lookupOffline(q) || ST.lookupOffline(low);
      if (hit41) {
        return Object.assign({
          dirUsed: String(hit41.en || '').toLowerCase() === low ? 'en-de' : 'de-en',
          isWord: true
        }, hit41);
      }
    }
    return null;
  }

  function runBidirectionalTranslate(rawQuery) {
    var q = String(rawQuery || '').trim();
    if (!q) return;
    prefs.query = q;
    var wc = q.split(/\s+/).filter(Boolean).length;
    var isShortWordOrChunk = wc <= 4 && !/[.?!]$/.test(q);

    /* 1. Try 0ms Offline Bidirectional Lexicon */
    var offHit = searchOfflineBidirectional(q, prefs.dir);
    if (offHit) {
      finalizeCommandTranslation(offHit, isShortWordOrChunk);
      return;
    }

    /* 2. Try <80ms Google Cloud Translate v2 + Cloud NL Case/Gender Analyzer */
    var CS = TELC.CloudSuite;
    var cloudKey = CS && CS.resolveKey ? CS.resolveKey() : '';
    var looksEn = /\b(the|and|to|for|with|because|would|like|have|my|boys|today|sick|note|school|doctor|board|power|holiday)\b/i.test(q);
    var tgt = prefs.dir === 'en-de' ? 'de' : (prefs.dir === 'de-en' ? 'en' : (looksEn ? 'de' : 'en'));

    if (cloudKey && CS.canConsumeFreeTier && CS.canConsumeFreeTier('translateChars', q.length)) {
      prefs.busy = true;
      mountCommandTranslatorDom();

      var payload = { q: q, target: tgt, format: 'text' };
      if (prefs.dir === 'en-de') payload.source = 'en';
      else if (prefs.dir === 'de-en') payload.source = 'de';

      window.fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(cloudKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var tr = j && j.data && j.data.translations && j.data.translations[0];
        if (!tr || !tr.translatedText) {
          runGeminiBidirectionalFallback(q, tgt, isShortWordOrChunk);
          return;
        }
        if (CS.recordUsage) CS.recordUsage('translateChars', q.length);
        var txtOut = tr.translatedText;
        var detSrc = tr.detectedSourceLanguage || '';

        /* If Auto mode translated EN->EN or DE->DE, flip target automatically */
        if (prefs.dir === 'auto' && ((tgt === 'en' && /^en/i.test(detSrc)) || (tgt === 'de' && /^de/i.test(detSrc)))) {
          var flipTgt = tgt === 'de' ? 'en' : 'de';
          window.fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(cloudKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ q: q, target: flipTgt, format: 'text' })
          }).then(function (r2) { return r2.ok ? r2.json() : null; }).then(function (j2) {
            var tr2 = j2 && j2.data && j2.data.translations && j2.data.translations[0];
            var finalOut = (tr2 && tr2.translatedText) || txtOut;
            enrichWithCloudNlAndFinish(q, finalOut, flipTgt, isShortWordOrChunk);
          }).catch(function () {
            enrichWithCloudNlAndFinish(q, txtOut, tgt, isShortWordOrChunk);
          });
          return;
        }
        enrichWithCloudNlAndFinish(q, txtOut, tgt, isShortWordOrChunk);
      }).catch(function () {
        runGeminiBidirectionalFallback(q, tgt, isShortWordOrChunk);
      });
      return;
    }

    /* 3. Fast Gemini AI Dictionary & Sentence Fallback */
    runGeminiBidirectionalFallback(q, tgt, isShortWordOrChunk);
  }

  function enrichWithCloudNlAndFinish(rawQ, translatedStr, targetLang, isShort) {
    var deSide = targetLang === 'de' ? translatedStr : rawQ;
    var enSide = targetLang === 'de' ? rawQ : translatedStr;
    var CS = TELC.CloudSuite;
    var synP = (CS && typeof CS.analyzeSyntax === 'function') ? CS.analyzeSyntax(deSide).catch(function () { return null; }) : Promise.resolve(null);

    synP.then(function (syn) {
      prefs.busy = false;
      var pNoun = syn && syn.primaryNoun;
      var bareDe = deSide.replace(/^(?:der|die|das|ein|eine)\s+/i, '').trim();
      var isCapNoun = Boolean(pNoun) || (isShort && /^[A-ZÄÖÜ][a-zäöüß-]+$/.test(bareDe));
      var g = pNoun ? pNoun.g : (isCapNoun ? guessGender(bareDe) : 'x');
      var headDe = (isShort && isCapNoun && !/^(?:der|die|das)\s+/i.test(deSide)) ? (artForG(g) + (pNoun ? pNoun.sg : bareDe)) : deSide;

      finalizeCommandTranslation({
        source: '⚡ <80ms Cloud Translate + NL',
        dirUsed: targetLang === 'de' ? 'en-de' : 'de-en',
        isWord: isShort,
        dePlain: headDe,
        deTagged: (syn && syn.taggedText) ? syn.taggedText : (isCapNoun && isShort ? ('{' + g + ':' + headDe + '}') : headDe),
        en: enSide,
        note: (syn && syn.syntaxNote) ? ('🧬 ' + syn.syntaxNote) : '',
        ex: '',
        exEn: '',
        ankiWord: {
          g: g,
          sg: pNoun ? pNoun.sg : bareDe.slice(0, 56),
          pl: '',
          en: enSide,
          cefr: 'B1',
          dom: 'translator',
          s1: (syn && syn.taggedText) || headDe,
          s1En: enSide
        }
      }, isShort);
    });
  }

  function runGeminiBidirectionalFallback(rawQ, targetLang, isShort) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      prefs.busy = false;
      finalizeCommandTranslation({
        source: '🔑 Offline Mode',
        dirUsed: targetLang === 'de' ? 'en-de' : 'de-en',
        isWord: isShort,
        dePlain: rawQ,
        deTagged: rawQ,
        en: 'Add your Gemini or Google Cloud key in Settings → Personal AI & Cloud Suite for arbitrary EN⇄DE translation.',
        note: '',
        ex: '',
        exEn: '',
        ankiWord: null
      }, false);
      return;
    }

    prefs.busy = true;
    mountCommandTranslatorDom();

    var sys = 'You are an instant bidirectional English <-> German dictionary & sentence tutor (A1-C1 + Bremen family/school + DIN VDE engineering). ' +
      'Preferred direction: ' + (prefs.dir === 'en-de' ? 'English to German' : (prefs.dir === 'de-en' ? 'German to English' : 'Auto-detect')) + '. ' +
      'Always include exact der/die/das article and plural for nouns, and 5-color tags {m:...} {f:...} {n:...} {p:...} {y:...}. ' +
      'Return ONLY valid JSON: {"dirUsed":"en-de|de-en","dePlain":"German word with article or full German sentence","deTagged":"5-color tagged German","en":"natural English","note":"concise gender/plural/verb/case note","ex":"5-color German example","exEn":"English example","anki":{"g":"m|f|n|p|x","sg":"singular or phrase","pl":"plural","en":"English meaning","cefr":"A2|B1|B2|C1"}}';

    TELC.callAI({
      taskId: 'sf46-bidir-trans',
      expectJson: true,
      maxTokens: 700,
      system: sys,
      prompt: 'Translate: "' + rawQ.slice(0, 360) + '"'
    }, function (js, err) {
      prefs.busy = false;
      if (!js || typeof js !== 'object' || err) {
        finalizeCommandTranslation({
          source: '⚠️ Retry Needed',
          dirUsed: targetLang === 'de' ? 'en-de' : 'de-en',
          isWord: isShort,
          dePlain: rawQ,
          deTagged: rawQ,
          en: err || 'Translation timed out — please tap Translate again.',
          ankiWord: null
        }, false);
        return;
      }
      var ak = js.anki || {};
      finalizeCommandTranslation({
        source: '✨ Gemini AI',
        dirUsed: js.dirUsed || (targetLang === 'de' ? 'en-de' : 'de-en'),
        isWord: isShort,
        dePlain: String(js.dePlain || rawQ).trim(),
        deTagged: String(js.deTagged || js.dePlain || rawQ).trim(),
        en: String(js.en || '').trim(),
        note: String(js.note || '').trim(),
        ex: String(js.ex || '').trim(),
        exEn: String(js.exEn || '').trim(),
        ankiWord: {
          g: ak.g || 'x',
          sg: String(ak.sg || js.dePlain || rawQ).replace(/^(?:der|die|das)\s+/i, '').trim(),
          pl: String(ak.pl || '').trim(),
          en: String(ak.en || js.en || '').trim(),
          cefr: String(ak.cefr || 'B1').trim(),
          dom: 'translator',
          s1: String(js.ex || js.deTagged || '').trim(),
          s1En: String(js.exEn || js.en || '').trim()
        }
      }, isShort);
    });
  }

  function finalizeCommandTranslation(res, shouldAutoVocab) {
    res.autoSaved = false;
    res.inVocab = false;
    if (shouldAutoVocab && prefs.autoVocab && res.ankiWord) {
      var added = harvestToMyVocab(res.ankiWord, true);
      res.autoSaved = added > 0;
      res.inVocab = added === 0;
    }
    prefs.lastRes = res;
    savePrefs();
    mountCommandTranslatorDom();
  }

  function renderCommandTranslatorInnerHtml() {
    var dirPill = function (k, lbl) {
      var on = prefs.dir === k;
      return '<button type="button" data-act="sf46-dir" data-dir="' + k + '" class="px-2 py-0.5 rounded-md text-[11px] font-extrabold transition ' +
        (on ? 'bg-indigo-600 text-white shadow-xs' : 'bg-white/80 text-slate-700 border border-slate-200 hover:bg-indigo-50') + '">' + lbl + '</button>';
    };

    var r = prefs.lastRes;
    var resHtml = '';
    if (prefs.busy) {
      resHtml = '<div class="mt-2 p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-900 animate-pulse">⚡ Translating &amp; checking 5-color grammar…</div>';
    } else if (r) {
      var vocBtn = r.autoSaved
        ? '<span class="tg bg-emerald-100 text-emerald-900 font-extrabold">✓ Auto-Added to My Vocab</span>' +
          '<button type="button" data-act="sf46-undo-voc" class="bg !py-0.5 !px-2 !text-[10.5px]">↩ Undo</button>'
        : (r.inVocab
          ? '<span class="tg bg-slate-200 text-slate-700 font-bold">🃏 In My Vocab</span>'
          : (r.ankiWord ? '<button type="button" data-act="sf46-add-voc" class="ba !py-0.5 !px-2.5 !text-[11px]">🃏 + Add to My Vocab</button>' : ''));

      resHtml =
        '<div class="mt-2 p-2.5 rounded-xl bg-white/95 border border-slate-200 space-y-1.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-slate-100 text-slate-700">' + (r.dirUsed === 'en-de' ? '🇬🇧 EN → 🇩🇪 DE' : '🇩🇪 DE → 🇬🇧 EN') + ' • ' + esc(r.source) + '</span>' +
              '<span class="text-xs sm:text-sm font-extrabold">' + renderTagged(r.deTagged || r.dePlain) + '</span>' +
              '<button type="button" data-act="sf46-speak" data-txt="' + esc(r.dePlain) + '" class="bg !py-0.5 !px-2 !text-[11px]" title="Listen with WaveNet HD">🔊</button>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1">' +
              vocBtn +
              '<button type="button" data-act="sf46-to-coach" data-seed="' + esc(r.dePlain) + '" class="bp !py-1 !px-2.5 !text-[11px] font-extrabold">🧪 Coach in Talking Studio →</button>' +
            '</div>' +
          '</div>' +
          '<div class="text-xs font-bold text-indigo-950">🇬🇧 ' + esc(r.en) + '</div>' +
          (r.note ? '<div class="text-[11px] text-slate-600">' + esc(r.note) + '</div>' : '') +
          (r.ex ? '<div class="p-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs space-y-0.5">' +
            '<div class="font-semibold">' + renderTagged(r.ex) + '</div>' +
            (r.exEn ? '<div class="text-[11px] text-slate-500">🇬🇧 ' + esc(r.exEn) + '</div>' : '') +
          '</div>' : '') +
        '</div>';
    }

    var custCnt = (TELC.state && Array.isArray(TELC.state.vocabCustomDeck))
      ? TELC.state.vocabCustomDeck.filter(function (w) { return w && !w.deleted; }).length
      : 0;

    return '<div class="sf2451-trans-card no-print">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-extrabold tracking-wide">📌 TRANSLATOR</span>' +
          dirPill('en-de', '🇬🇧 EN → 🇩🇪 DE') +
          dirPill('de-en', '🇩🇪 DE → 🇬🇧 EN') +
          dirPill('auto', '✨ Auto') +
          '<button type="button" data-act="sf46-swap" class="bg !py-0.5 !px-2 !text-xs font-black" title="Swap English <-> German">⇄</button>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="sf46-tog-autovoc" class="px-2 py-0.5 rounded-md text-[10.5px] font-bold border ' +
            (prefs.autoVocab ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-slate-100 text-slate-600 border-slate-200') + '">' +
            (prefs.autoVocab ? '✓ Auto-Vocab (' + custCnt + ')' : 'Auto-Vocab: OFF') +
          '</button>' +
          '<button type="button" data-act="sf46-to-coach" data-seed="' + esc((r && r.dePlain) || prefs.query || '') + '" class="ba !py-0.5 !px-2 !text-[11px]">🧪 Say-It Coach</button>' +
          '<button type="button" data-act="sf46-fold" class="bg !py-0.5 !px-2 !text-[11px]">' + (prefs.folded ? '▸ Expand' : '▾ Fold') + '</button>' +
        '</div>' +
      '</div>' +
      (prefs.folded ? '' :
        '<div class="mt-2">' +
          '<div class="flex gap-1.5">' +
            '<input id="sf46-cmd-in" type="text" value="' + esc(prefs.query) + '" placeholder="Type English or German word / sentence to translate &amp; save to My Vocab…" autocomplete="off" class="in flex-1 !py-1.5 !text-xs sm:!text-sm font-semibold" />' +
            '<button type="button" data-act="sf46-run" class="bp !py-1.5 !px-3.5 !text-xs font-extrabold shrink-0">Translate ⚡</button>' +
          '</div>' +
          resHtml +
        '</div>') +
    '</div>';
  }

  /* Mount Pinned Translator cleanly inside Daily Command `#app-main` (never touching 46px sticky header) */
  function mountCommandTranslatorDom() {
    if (!TELC.state || TELC.state.activeTab !== 'command') {
      document.documentElement.removeAttribute('data-sf46-cmd-trans');
      return;
    }
    var main = document.getElementById('app-main');
    if (!main) return;

    document.documentElement.setAttribute('data-sf46-cmd-trans', prefs.folded ? 'folded' : 'expanded');

    var host = document.getElementById('sf46-cmd-translator-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'sf46-cmd-translator-host';
      var flow = main.querySelector('#v234-sticky-flow');
      if (flow && flow.parentNode === main) {
        flow.insertAdjacentElement('afterend', host);
      } else if (main.firstElementChild) {
        main.insertBefore(host, main.firstElementChild);
      } else {
        main.appendChild(host);
      }
    }
    var activeId = document.activeElement && document.activeElement.id;
    host.innerHTML = renderCommandTranslatorInnerHtml();
    if (activeId === 'sf46-cmd-in') {
      var inp = document.getElementById('sf46-cmd-in');
      if (inp) inp.focus();
    }
  }

  /* Upgrade Floating Study Translator (`#sf-study-trans-pop`) with `🧪 Coach in Talking Studio ->` & Auto-Vocab */
  function enhanceFloatingStudyTranslator() {
    var ST = TELC.StudyTranslator;
    if (ST && !ST._v2451Enhanced && typeof ST.translate === 'function') {
      ST._v2451Enhanced = true;
      var origTr = ST.translate;
      ST.translate = function (rawQ, forceAi) {
        var q = String(rawQ || '').trim();
        var wc = q.split(/\s+/).filter(Boolean).length;
        /* If user enters an English word/phrase in Study Translator, feed our bidirectional engine too */
        if (q && wc <= 4 && prefs.autoVocab) {
          var biHit = searchOfflineBidirectional(q, 'auto');
          if (biHit && biHit.ankiWord) harvestToMyVocab(biHit.ankiWord, true);
        }
        var out = origTr.apply(ST, arguments);
        setTimeout(injectFloatingCoachShortcutButton, 40);
        return out;
      };
    }
    injectFloatingCoachShortcutButton();
  }

  function injectFloatingCoachShortcutButton() {
    var pop = document.getElementById('sf-study-trans-pop');
    if (!pop || pop.querySelector('#sf46-pop-coach-bar')) return;
    var body = pop.querySelector('.p-3');
    if (!body) return;
    var inp = document.getElementById('tr41-query-in');
    var fastHit = TELC.StudyTranslator && TELC.StudyTranslator._lastFastCloudHit;
    if (fastHit && fastHit.ankiWord && prefs.autoVocab && !fastHit._autoHarvested) {
      var wc = String(fastHit.dePlain || '').split(/\s+/).filter(Boolean).length;
      if (wc <= 4) {
        fastHit._autoHarvested = true;
        harvestToMyVocab(fastHit.ankiWord, true);
      }
    }
    var seed = (fastHit && fastHit.dePlain) || (inp && inp.value) || '';
    var bar = document.createElement('div');
    bar.id = 'sf46-pop-coach-bar';
    bar.className = 'pt-1.5 border-t border-slate-200 flex items-center justify-between gap-1.5';
    bar.innerHTML =
      '<span class="text-[10.5px] font-bold text-slate-500">EN⇄DE + Auto-Vocab Active</span>' +
      '<button type="button" data-act="sf46-pop-to-coach" data-seed="' + esc(seed) + '" class="bp !py-1 !px-2.5 !text-[11px] font-extrabold">🧪 Coach in Talking Studio →</button>';
    body.appendChild(bar);
  }

  TELC.registerActions({
    'sf46-dir': function (el) {
      prefs.dir = (el && el.getAttribute('data-dir')) || 'en-de';
      savePrefs();
      mountCommandTranslatorDom();
    },
    'sf46-swap': function () {
      prefs.dir = prefs.dir === 'en-de' ? 'de-en' : 'en-de';
      savePrefs();
      mountCommandTranslatorDom();
    },
    'sf46-tog-autovoc': function () {
      prefs.autoVocab = !prefs.autoVocab;
      savePrefs();
      mountCommandTranslatorDom();
    },
    'sf46-fold': function () {
      prefs.folded = !prefs.folded;
      savePrefs();
      mountCommandTranslatorDom();
    },
    'sf46-run': function () {
      var inp = document.getElementById('sf46-cmd-in');
      runBidirectionalTranslate(inp ? inp.value : prefs.query);
    },
    'sf46-add-voc': function () {
      if (prefs.lastRes && prefs.lastRes.ankiWord) {
        harvestToMyVocab(prefs.lastRes.ankiWord, false);
        prefs.lastRes.autoSaved = true;
        savePrefs();
        mountCommandTranslatorDom();
      }
    },
    'sf46-undo-voc': function () {
      undoLastVocabAdd();
    },
    'sf46-speak': function (el) {
      var txt = (el && el.getAttribute('data-txt')) || '';
      if (txt && TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
        TELC.StudioTTS.speak(txt, 'role:lukas');
      }
    },
    'sf46-to-coach': function (el) {
      var inp = document.getElementById('sf46-cmd-in');
      var seed = (el && el.getAttribute('data-seed')) || (inp && inp.value) || '';
      if (TELC.GrammarCoach && typeof TELC.GrammarCoach.openWithSentence === 'function') {
        TELC.GrammarCoach.openWithSentence(seed, true);
      }
    },
    'sf46-pop-to-coach': function (el) {
      var inp = document.getElementById('tr41-query-in');
      var fastHit = TELC.StudyTranslator && TELC.StudyTranslator._lastFastCloudHit;
      var seed = (fastHit && fastHit.dePlain) || (inp && inp.value) || (el && el.getAttribute('data-seed')) || '';
      if (TELC.StudyTranslator && typeof TELC.StudyTranslator.close === 'function') {
        TELC.StudyTranslator.close();
      }
      if (TELC.GrammarCoach && typeof TELC.GrammarCoach.openWithSentence === 'function') {
        TELC.GrammarCoach.openWithSentence(seed, true);
      }
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.target && ev.target.id === 'sf46-cmd-in' && ev.key === 'Enter') {
      ev.preventDefault();
      runBidirectionalTranslate(ev.target.value);
    }
  });

  function syncTranslatorSurfaces() {
    mountCommandTranslatorDom();
    enhanceFloatingStudyTranslator();
  }

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2451Mp2Hooked) {
    var prevRM = TELC.renderMain;
    var wrappedRM = function () {
      var r = prevRM.apply(TELC, arguments);
      syncTranslatorSurfaces();
      return r;
    };
    wrappedRM._v2451Mp2Hooked = true;
    TELC.renderMain = wrappedRM;
  }

  if (TELC.StudyTranslator && typeof TELC.StudyTranslator.refreshDom === 'function' && !TELC.StudyTranslator._v2451RefHooked) {
    TELC.StudyTranslator._v2451RefHooked = true;
    var prevRef = TELC.StudyTranslator.refreshDom;
    TELC.StudyTranslator.refreshDom = function () {
      var r = prevRef.apply(this, arguments);
      injectFloatingCoachShortcutButton();
      return r;
    };
  }

  setTimeout(syncTranslatorSurfaces, 40);
})();
