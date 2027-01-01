/* ============================================================================
   STANDFEST v24.5.2 — MODULE 46 (UPGRADED): UNIFIED ALL-TABS FLOATING DRAWER
   `[🇩🇪⇄🇬🇧 Translate | 🤖 Life Concierge]` + AUTO-VOCAB + STUDIO SHORTCUT
   - Replaces BOTH the retired inline Daily Command translator card AND Module
     41's Study-only popover with ONE unified floating pill & drawer across ALL
     7 primary tabs (`Command`, `Faith`, `Study`, `Fit`, `Family`, `Habits`,
     `Trips` + Book/Visual Lightbox modals; auto-hidden only inside `Settings`).
   - Removes duplicate `🇩🇪⇄🇬🇧 Translate` button from Study Hub's sticky 5-Color
     top bar (`#sf-pinned-5color-row`).
   - Full Command Translator features everywhere: `🇬🇧 EN→DE` / `🇩🇪 DE→EN` /
     `✨ Auto` + `⇄` Swap, `🎙️` Dictation, `🔊` Study Voice playback, Smart
     Auto-Add to `My Vocab` (`1–4` words) + `↩ Undo`, `🧪 Coach in Talking Studio →`,
     Highlight-to-Translate selection chip across all tabs, and `Alt+T` / `Alt+A`.
   Strict-CSP • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2452_MP5_UNIFIED_FLOATING_TRANSLATOR_AND_CONCIERGE__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2452UnifiedFloatingToolsLoaded) return;
  TELC._v2452UnifiedFloatingToolsLoaded = true;

  var VAULT_LS_KEY = 'telc_study_translator_v1';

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

  var state = {
    open: false,
    drawerTab: 'translate',  /* 'translate' | 'concierge' */
    dir: 'en-de',            /* 'en-de' | 'de-en' | 'auto' */
    autoVocab: true,
    query: '',
    busy: false,
    recOn: false,
    lastRes: null,
    lastAddedSg: '',
    history: [],
    selText: '',
    selX: 0,
    selY: 0
  };

  try {
    var raw = window.localStorage ? window.localStorage.getItem(VAULT_LS_KEY) : null;
    var obj = raw ? JSON.parse(raw) : null;
    if (obj && typeof obj === 'object') {
      if (obj.cmdDir) state.dir = obj.cmdDir;
      if (typeof obj.autoVocab === 'boolean') state.autoVocab = obj.autoVocab;
      if (obj.lastCmdQuery) state.query = String(obj.lastCmdQuery);
      if (obj.lastCmdRes) state.lastRes = obj.lastCmdRes;
      if (Array.isArray(obj.history)) state.history = obj.history.slice(0, 6);
    }
  } catch (e) {}

  function saveVault() {
    try {
      if (!window.localStorage) return;
      var cur = {};
      try { cur = JSON.parse(window.localStorage.getItem(VAULT_LS_KEY) || '{}') || {}; } catch (e2) {}
      cur.cmdDir = state.dir;
      cur.autoVocab = state.autoVocab;
      cur.lastCmdQuery = state.query;
      cur.lastCmdRes = state.lastRes;
      cur.history = state.history.slice(0, 6);
      window.localStorage.setItem(VAULT_LS_KEY, JSON.stringify(cur));
    } catch (e) {}
  }

  function pushHistory(q, en, dePlain) {
    var cleanQ = String(q || '').trim();
    if (!cleanQ || !en) return;
    state.history = [{ q: cleanQ.slice(0, 44), en: String(en).slice(0, 56), dePlain: String(dePlain || cleanQ).slice(0, 72) }]
      .concat(state.history.filter(function (h) { return h && String(h.q || '').toLowerCase() !== cleanQ.toLowerCase(); }))
      .slice(0, 6);
    saveVault();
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

  /* ==========================================================================
     1. VOCAB AUTO-HARVESTER + UNDO (`Visual Anki & Words in Orbit`)
     ========================================================================== */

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

    if (added > 0) state.lastAddedSg = cleanSg;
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
    var targetSg = state.lastAddedSg;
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
    state.lastAddedSg = '';
    if (state.lastRes) state.lastRes.autoSaved = false;
    saveVault();
    TELC.saveState(true);
    TELC.showToast('↩ Removed from My Vocab', targetSg + ' removed from custom deck.', false);
    renderUnifiedDrawerDom();
  }

  /* ==========================================================================
     2. BIDIRECTIONAL `EN <-> DE` ENGINE (`0ms` Offline -> `<80ms` Cloud -> Gemini)
     ========================================================================== */

  var _rawLookup41 = (TELC.StudyTranslator && TELC.StudyTranslator.lookupOffline) ? TELC.StudyTranslator.lookupOffline : null;

  function searchOfflineBidirectional(rawQ, dir) {
    var q = String(rawQ || '').trim();
    if (!q) return null;
    var low = q.toLowerCase().replace(/^(?:to|the|a|an|der|die|das|ein|eine)\s+/i, '').trim();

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

    if (typeof _rawLookup41 === 'function') {
      var hit41 = _rawLookup41(q) || _rawLookup41(low);
      if (hit41) {
        return Object.assign({
          dirUsed: String(hit41.en || '').toLowerCase() === low ? 'en-de' : 'de-en',
          isWord: true
        }, hit41);
      }
    }
    return null;
  }

  function runBidirectionalTranslate(rawQuery, forceDeepAi) {
    var q = String(rawQuery == null ? state.query : rawQuery).trim();
    state.query = q;
    if (!q) {
      state.lastRes = null;
      renderUnifiedDrawerDom();
      return;
    }

    var wc = q.split(/\s+/).filter(Boolean).length;
    var isShortWordOrChunk = wc <= 4 && !/[.?!]$/.test(q);

    if (!forceDeepAi) {
      var offHit = searchOfflineBidirectional(q, state.dir);
      if (offHit) {
        finalizeTranslation(q, offHit, isShortWordOrChunk);
        return;
      }
    }

    var CS = TELC.CloudSuite;
    var cloudKey = (!forceDeepAi && CS && CS.resolveKey) ? CS.resolveKey() : '';
    var looksEn = /\b(the|and|to|for|with|because|would|like|have|my|boys|today|sick|note|school|doctor|board|power|holiday|pharmacy)\b/i.test(q);
    var tgt = state.dir === 'en-de' ? 'de' : (state.dir === 'de-en' ? 'en' : (looksEn ? 'de' : 'en'));

    if (!forceDeepAi && cloudKey && CS.canConsumeFreeTier && CS.canConsumeFreeTier('translateChars', q.length)) {
      state.busy = true;
      renderUnifiedDrawerDom();

      var payload = { q: q, target: tgt, format: 'text' };
      if (state.dir === 'en-de') payload.source = 'en';
      else if (state.dir === 'de-en') payload.source = 'de';

      window.fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(cloudKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        var tr = j && j.data && j.data.translations && j.data.translations[0];
        if (!tr || !tr.translatedText) {
          runGeminiFallback(q, tgt, isShortWordOrChunk);
          return;
        }
        if (CS.recordUsage) CS.recordUsage('translateChars', q.length);
        var txtOut = tr.translatedText;
        var detSrc = tr.detectedSourceLanguage || '';

        if (state.dir === 'auto' && ((tgt === 'en' && /^en/i.test(detSrc)) || (tgt === 'de' && /^de/i.test(detSrc)))) {
          var flipTgt = tgt === 'de' ? 'en' : 'de';
          window.fetch('https://translation.googleapis.com/language/translate/v2?key=' + encodeURIComponent(cloudKey), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ q: q, target: flipTgt, format: 'text' })
          }).then(function (r2) { return r2.ok ? r2.json() : null; }).then(function (j2) {
            var tr2 = j2 && j2.data && j2.data.translations && j2.data.translations[0];
            enrichWithCloudNlAndFinish(q, (tr2 && tr2.translatedText) || txtOut, flipTgt, isShortWordOrChunk);
          }).catch(function () {
            enrichWithCloudNlAndFinish(q, txtOut, tgt, isShortWordOrChunk);
          });
          return;
        }
        enrichWithCloudNlAndFinish(q, txtOut, tgt, isShortWordOrChunk);
      }).catch(function () {
        runGeminiFallback(q, tgt, isShortWordOrChunk);
      });
      return;
    }

    runGeminiFallback(q, tgt, isShortWordOrChunk);
  }

  function enrichWithCloudNlAndFinish(rawQ, translatedStr, targetLang, isShort) {
    var deSide = targetLang === 'de' ? translatedStr : rawQ;
    var enSide = targetLang === 'de' ? rawQ : translatedStr;
    var CS = TELC.CloudSuite;
    var synP = (CS && typeof CS.analyzeSyntax === 'function') ? CS.analyzeSyntax(deSide).catch(function () { return null; }) : Promise.resolve(null);

    synP.then(function (syn) {
      state.busy = false;
      var pNoun = syn && syn.primaryNoun;
      var bareDe = deSide.replace(/^(?:der|die|das|ein|eine)\s+/i, '').trim();
      var isCapNoun = Boolean(pNoun) || (isShort && /^[A-ZÄÖÜ][a-zäöüß-]+$/.test(bareDe));
      var g = pNoun ? pNoun.g : (isCapNoun ? guessGender(bareDe) : 'x');
      var headDe = (isShort && isCapNoun && !/^(?:der|die|das)\s+/i.test(deSide)) ? (artForG(g) + (pNoun ? pNoun.sg : bareDe)) : deSide;

      finalizeTranslation(rawQ, {
        source: '⚡ <80ms Cloud + POS',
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

  function runGeminiFallback(rawQ, targetLang, isShort) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      state.busy = false;
      finalizeTranslation(rawQ, {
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

    state.busy = true;
    renderUnifiedDrawerDom();

    var sys = 'You are an instant bidirectional English <-> German dictionary & sentence tutor (A1-C1 + Bremen family/school + DIN VDE engineering). ' +
      'Preferred direction: ' + (state.dir === 'en-de' ? 'English to German' : (state.dir === 'de-en' ? 'German to English' : 'Auto-detect')) + '. ' +
      'Always include exact der/die/das article and plural for nouns, and 5-color tags {m:...} {f:...} {n:...} {p:...} {y:...}. ' +
      'Return ONLY valid JSON: {"dirUsed":"en-de|de-en","dePlain":"German word with article or full German sentence","deTagged":"5-color tagged German","en":"natural English","note":"concise gender/plural/verb/case note","ex":"5-color German example","exEn":"English example","anki":{"g":"m|f|n|p|x","sg":"singular or phrase","pl":"plural","en":"English meaning","cefr":"A2|B1|B2|C1"}}';

    TELC.callAI({
      taskId: 'sf46-bidir-trans',
      _skipLifeContext: true,
      expectJson: true,
      maxTokens: 700,
      system: sys,
      prompt: 'Translate: "' + rawQ.slice(0, 360) + '"'
    }, function (js, err) {
      state.busy = false;
      if (!js || typeof js !== 'object' || err) {
        finalizeTranslation(rawQ, {
          source: '⚠️ Retry Needed',
          dirUsed: targetLang === 'de' ? 'en-de' : 'de-en',
          isWord: isShort,
          dePlain: rawQ,
          deTagged: rawQ,
          en: err || 'Translation timed out — please tap Go again.',
          ankiWord: null
        }, false);
        return;
      }
      var ak = js.anki || {};
      finalizeTranslation(rawQ, {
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

  function finalizeTranslation(rawQ, res, shouldAutoVocab) {
    res.autoSaved = false;
    res.inVocab = false;
    if (shouldAutoVocab && state.autoVocab && res.ankiWord) {
      var added = harvestToMyVocab(res.ankiWord, true);
      res.autoSaved = added > 0;
      res.inVocab = added === 0;
    }
    state.lastRes = res;
    pushHistory(rawQ, res.en, res.dePlain);
    saveVault();
    renderUnifiedDrawerDom();
  }

  function startTranslatorDictation() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      TELC.showToast('🎙️ Mic Unavailable', 'Type your word or sentence directly.', false);
      return;
    }
    var sr = new SR();
    sr.lang = state.dir === 'en-de' ? 'en-GB' : 'de-DE';
    sr.interimResults = false;
    state.recOn = true;
    renderUnifiedDrawerDom();
    sr.onresult = function (ev) {
      state.recOn = false;
      var txt = ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript;
      if (txt && txt.trim()) runBidirectionalTranslate(txt.trim(), false);
      else renderUnifiedDrawerDom();
    };
    sr.onerror = function () { state.recOn = false; renderUnifiedDrawerDom(); };
    sr.onend = function () { if (state.recOn) { state.recOn = false; renderUnifiedDrawerDom(); } };
    try { sr.start(); } catch (e) { state.recOn = false; renderUnifiedDrawerDom(); }
  }

  /* ==========================================================================
     3. UNIFIED FLOATING PILL & DRAWER RENDERER (ALL 7 TABS!)
     ========================================================================== */

  function ensureDrawerRoot() {
    var root = document.getElementById('sf-study-translator-root');
    if (root) return root;
    if (!document.body) return null;
    root = document.createElement('div');
    root.id = 'sf-study-translator-root';
    root.className = 'no-print';
    document.body.appendChild(root);
    return root;
  }

  function stripDuplicateStudyHeaderBtn() {
    var row = document.getElementById('sf-pinned-5color-row');
    if (!row) return;
    var dupBtns = row.querySelectorAll('.sf-hdr-trans-btn, [data-act="tr41-toggle"]');
    Array.prototype.forEach.call(dupBtns, function (b) {
      if (b && b.parentNode) b.parentNode.removeChild(b);
    });
  }

  function removeRetiredCommandHost() {
    var oldHost = document.getElementById('sf46-cmd-translator-host');
    if (oldHost && oldHost.parentNode) oldHost.parentNode.removeChild(oldHost);
    document.documentElement.removeAttribute('data-sf46-cmd-trans');
  }

  function buildTranslatorPaneHtml() {
    var dirPill = function (k, lbl) {
      var on = state.dir === k;
      return '<button type="button" data-act="sf46-dir" data-dir="' + k + '" class="px-2 py-0.5 rounded-md text-[10.5px] font-extrabold transition ' +
        (on ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-indigo-50') + '">' + lbl + '</button>';
    };

    var custCnt = (TELC.state && Array.isArray(TELC.state.vocabCustomDeck))
      ? TELC.state.vocabCustomDeck.filter(function (w) { return w && !w.deleted; }).length
      : 0;

    var r = state.lastRes;
    var resHtml = '';
    if (state.busy) {
      resHtml = '<div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-950 animate-pulse">⚡ Translating &amp; tagging 5-color grammar…</div>';
    } else if (r) {
      var vocActionHtml = r.autoSaved
        ? '<span class="tg bg-emerald-100 text-emerald-900 font-extrabold">✓ Auto-Added</span>' +
          '<button type="button" data-act="sf46-undo-voc" class="bg !py-0.5 !px-1.5 !text-[10px]">↩ Undo</button>'
        : (r.inVocab
          ? '<span class="tg bg-slate-200 text-slate-700 font-bold">🃏 In Vocab</span>'
          : (r.ankiWord ? '<button type="button" data-act="sf46-add-voc" class="ba !py-0.5 !px-2 !text-[10.5px]">🃏 + Vocab</button>' : ''));

      resHtml =
        '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">' +
          '<div class="flex items-start justify-between gap-1.5">' +
            '<div class="text-xs font-extrabold leading-snug">' + renderTagged(r.deTagged || r.dePlain) + '</div>' +
            '<span class="tg bg-emerald-100 text-emerald-900 shrink-0">' + (r.dirUsed === 'en-de' ? '🇬🇧→🇩🇪 ' : '🇩🇪→🇬🇧 ') + esc(r.source || '') + '</span>' +
          '</div>' +
          '<div class="text-xs font-extrabold text-indigo-950 leading-snug">🇬🇧 ' + esc(r.en) + '</div>' +
          (r.note ? '<div class="text-[11px] text-slate-600 leading-relaxed">' + esc(r.note) + '</div>' : '') +
          (r.ex ? '<div class="p-2 rounded-lg bg-white border border-slate-200 text-[11px] space-y-0.5">' +
            '<div class="font-bold">' + renderTagged(r.ex) + '</div>' +
            (r.exEn ? '<div class="text-slate-500">🇬🇧 ' + esc(r.exEn) + '</div>' : '') +
          '</div>' : '') +
          '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-200/80">' +
            '<div class="flex items-center gap-1">' +
              '<button type="button" data-act="sf46-speak" data-txt="' + esc(r.dePlain) + '" class="bg !py-1 !px-2 !text-[11px]">🔊 Listen</button>' +
              ((String(r.source || '').indexOf('0ms') !== -1 || String(r.source || '').indexOf('<80ms') !== -1) && TELC.hasPersonalKey && TELC.hasPersonalKey()
                ? '<button type="button" data-act="sf46-deep-ai" class="bg !py-1 !px-2 !text-[10.5px]" title="Fetch 5-color example sentence &amp; deeper nuance">✨ Nuance</button>'
                : '') +
              vocActionHtml +
            '</div>' +
            '<button type="button" data-act="sf46-to-coach" data-seed="' + esc(r.dePlain) + '" class="bp !py-1 !px-2.5 !text-[11px] font-extrabold">🧪 Coach in Studio →</button>' +
          '</div>' +
        '</div>';
    } else {
      resHtml = '<div class="text-[11px] text-slate-500 px-0.5">Type or dictate any English or German word/sentence — or <strong>highlight text</strong> anywhere to translate!</div>';
    }

    var histHtml = !state.history.length ? '' :
      '<div class="flex flex-wrap items-center gap-1">' +
        '<span class="text-[10px] font-bold text-slate-400">Recent:</span>' +
        state.history.slice(0, 4).map(function (h) {
          return '<button type="button" data-act="sf46-pick-hist" data-q="' + esc(h.q) + '" class="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-indigo-50 border border-slate-200 text-[10.5px] font-bold text-slate-700 truncate max-w-[110px]">' + esc(h.q) + '</button>';
        }).join('') +
      '</div>';

    return '<div class="p-3 space-y-2 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="inline-flex items-center gap-1">' +
          dirPill('en-de', '🇬🇧 EN→DE') +
          dirPill('de-en', '🇩🇪 DE→EN') +
          dirPill('auto', '✨ Auto') +
          '<button type="button" data-act="sf46-swap" class="bg !py-0.5 !px-2 !text-xs font-black" title="Swap EN <-> DE">⇄</button>' +
        '</div>' +
        '<button type="button" data-act="sf46-tog-autovoc" class="px-2 py-0.5 rounded-md text-[10px] font-extrabold border ' +
          (state.autoVocab ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-slate-100 text-slate-600 border-slate-200') + '">' +
          (state.autoVocab ? ('✓ Auto-Vocab (' + custCnt + ')') : 'Auto-Vocab: OFF') +
        '</button>' +
      '</div>' +
      '<div class="flex gap-1.5">' +
        '<input id="sf46-float-in" type="text" value="' + esc(state.query) + '" data-no-stt="1" autocomplete="off" placeholder="English or German word / sentence…" class="in flex-1 !py-1.5 !px-2.5 !text-xs font-semibold" />' +
        '<button type="button" data-act="sf46-mic" class="' + (state.recOn ? 'br animate-pulse' : 'bg') + ' !py-1.5 !px-2 !text-xs font-bold shrink-0" title="Dictate word or sentence">🎙️</button>' +
        '<button type="button" data-act="sf46-run" class="bp !py-1.5 !px-3 !text-xs font-extrabold shrink-0">Go</button>' +
      '</div>' +
      histHtml +
      resHtml +
    '</div>';
  }

  function renderUnifiedDrawerDom() {
    removeRetiredCommandHost();
    stripDuplicateStudyHeaderBtn();

    var root = ensureDrawerRoot();
    if (!root) return;

    var activeTab = (TELC.state && TELC.state.activeTab) || 'command';
    var gdModal = document.getElementById('gdrive-map-modal');
    var modalOpen = Boolean(gdModal && !gdModal.classList.contains('hidden'));

    /* Auto-hide ONLY inside Settings (`C4`) unless a Book/Map modal is open */
    if (activeTab === 'settings' && !modalOpen) {
      root.innerHTML = '';
      state.selText = '';
      return;
    }

    var activeElId = document.activeElement && document.activeElement.id;
    var selStart = null;
    if (activeElId === 'sf46-float-in' || activeElId === 'sf51-msg-in') {
      try { selStart = document.activeElement.selectionStart; } catch (e) {}
    }

    var selChipHtml = !state.selText ? '' :
      '<button type="button" data-act="sf46-translate-sel" class="sf-sel-trans-chip" style="left:' + Math.max(10, Math.min((window.innerWidth || 380) - 215, state.selX)) + 'px;top:' + Math.max(58, state.selY) + 'px">' +
        '<span>🇩🇪⇄🇬🇧 Translate &ldquo;' + esc(state.selText.slice(0, 22) + (state.selText.length > 22 ? '…' : '')) + '&rdquo;</span>' +
      '</button>';

    var hasConcierge = Boolean(TELC.LifeConcierge && typeof TELC.LifeConcierge.renderPanelHtml === 'function');
    var fabHtml =
      '<button type="button" data-act="sf46-fab-tog" id="sf-study-trans-fab" class="sf-trans-fab' + (state.open ? ' is-open' : '') + '" title="EN⇄DE Translator (Alt+T) &amp; AI Life Concierge (Alt+A)">' +
        '<span>🇩🇪⇄🇬🇧</span>' +
        (hasConcierge ? '<span class="opacity-50">|</span><span>🤖</span>' : '') +
        '<span>' + (state.open ? 'Close' : (hasConcierge ? 'Tools' : 'Translate')) + '</span>' +
      '</button>';

    if (!state.open) {
      root.innerHTML = selChipHtml + fabHtml;
      return;
    }

    var isConcierge = (hasConcierge && state.drawerTab === 'concierge');
    var bodyHtml = isConcierge
      ? TELC.LifeConcierge.renderPanelHtml()
      : buildTranslatorPaneHtml();

    var popHtml =
      '<div id="sf-study-trans-pop" class="sf-trans-pop sf2452-unified-pop text-xs" role="dialog" aria-label="Standfest Translator and AI Life Concierge">' +
        '<div class="bg-slate-900 text-white px-2.5 py-2 flex items-center justify-between gap-1.5">' +
          '<div class="inline-flex rounded-xl bg-slate-800 p-0.5 gap-0.5">' +
            '<button type="button" data-act="sf46-tab" data-t="translate" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ' +
              (!isConcierge ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-300 hover:text-white') + '">🇩🇪⇄🇬🇧 Translate</button>' +
            (hasConcierge
              ? '<button type="button" data-act="sf46-tab" data-t="concierge" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ' +
                  (isConcierge ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-slate-300 hover:text-white') + '">🤖 Life Concierge</button>'
              : '') +
          '</div>' +
          '<button type="button" data-act="sf46-close" class="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-white font-black leading-none">&times;</button>' +
        '</div>' +
        bodyHtml +
      '</div>';

    root.innerHTML = selChipHtml + popHtml + fabHtml;

    if (isConcierge && TELC.LifeConcierge && TELC.LifeConcierge.scrollChatToBottom) {
      TELC.LifeConcierge.scrollChatToBottom();
    }
    if (activeElId === 'sf46-float-in' || activeElId === 'sf51-msg-in') {
      var restored = document.getElementById(activeElId);
      if (restored) {
        restored.focus();
        if (selStart != null) {
          try { restored.setSelectionRange(selStart, selStart); } catch (e2) {}
        }
      }
    }
  }

  function openTranslatorDrawer(optText) {
    state.open = true;
    state.drawerTab = 'translate';
    state.selText = '';
    if (typeof optText === 'string' && optText.trim()) {
      runBidirectionalTranslate(optText.trim(), false);
    } else {
      renderUnifiedDrawerDom();
    }
    setTimeout(function () {
      var inp = document.getElementById('sf46-float-in');
      if (inp) {
        inp.focus();
        try { inp.select(); } catch (e) {}
      }
    }, 30);
  }

  function openConciergeDrawer() {
    state.open = true;
    state.drawerTab = 'concierge';
    state.selText = '';
    renderUnifiedDrawerDom();
    setTimeout(function () {
      var inp = document.getElementById('sf51-msg-in');
      if (inp) inp.focus();
    }, 30);
  }

  /* ==========================================================================
     4. OVERRIDE `TELC.StudyTranslator` & WIRE HIGHLIGHT-TO-TRANSLATE ALL TABS
     ========================================================================== */

  function takeOverStudyTranslator() {
    TELC.StudyTranslator = {
      open: openTranslatorDrawer,
      close: function () { state.open = false; renderUnifiedDrawerDom(); },
      lookupOffline: searchOfflineBidirectional,
      translate: runBidirectionalTranslate,
      refreshDom: renderUnifiedDrawerDom
    };

    if (TELC.LifeConcierge && typeof TELC.LifeConcierge.setOnUiChange === 'function') {
      TELC.LifeConcierge.setOnUiChange(function () {
        if (state.open && state.drawerTab === 'concierge') renderUnifiedDrawerDom();
      });
    }
  }

  /* Highlight-to-Translate selection chip across ALL 7 tabs (`#app-main` & `#gdrive-map-modal`) */
  function checkGlobalSelectionForChip() {
    var activeTab = TELC.state && TELC.state.activeTab;
    var gdModal = document.getElementById('gdrive-map-modal');
    var modalOpen = Boolean(gdModal && !gdModal.classList.contains('hidden'));
    if (activeTab === 'settings' && !modalOpen) return;

    var ae = document.activeElement;
    if (ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable)) return;
    var sel = window.getSelection ? window.getSelection() : null;
    var txt = sel ? String(sel.toString() || '').replace(/\s+/g, ' ').trim() : '';
    if (!txt || txt.length < 2 || txt.length > 150 || !/[A-Za-zÄÖÜäöüß]/.test(txt)) {
      if (state.selText) { state.selText = ''; renderUnifiedDrawerDom(); }
      return;
    }
    var anchor = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!anchor || !anchor.closest) return;
    if (anchor.closest('#sf-study-translator-root') || anchor.closest('nav') || anchor.closest('header')) return;
    if (!anchor.closest('#app-main') && !anchor.closest('#gdrive-map-modal')) return;

    try {
      var rect = sel.getRangeAt(0).getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.height > 0)) {
        state.selText = txt;
        state.selX = Math.round(rect.left);
        state.selY = Math.round(Math.max(58, rect.top - 38));
        renderUnifiedDrawerDom();
      }
    } catch (e) {}
  }

  document.addEventListener('mouseup', function () { setTimeout(checkGlobalSelectionForChip, 45); });
  document.addEventListener('touchend', function () { setTimeout(checkGlobalSelectionForChip, 130); }, { passive: true });

  document.addEventListener('input', function (ev) {
    if (ev.target && ev.target.id === 'sf46-float-in') {
      state.query = ev.target.value;
    }
  });

  /* Capture `Alt+T` across ALL non-settings tabs before Module 41's Study-only handler */
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey && (ev.key === 't' || ev.key === 'T')) {
      var tab = TELC.state && TELC.state.activeTab;
      if (tab !== 'settings') {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        if (state.open && state.drawerTab === 'translate') {
          state.open = false;
          renderUnifiedDrawerDom();
        } else {
          openTranslatorDrawer('');
        }
        return;
      }
    }
    if (ev.target && ev.target.id === 'sf46-float-in') {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        runBidirectionalTranslate(ev.target.value, false);
      } else if (ev.key === 'Escape') {
        state.open = false;
        renderUnifiedDrawerDom();
      }
    }
  }, true);

  TELC.registerActions({
    /* Override legacy `tr41-toggle` / `tr41-close` so any trigger opens the unified drawer */
    'tr41-toggle': function () {
      if (state.open) { state.open = false; renderUnifiedDrawerDom(); }
      else openTranslatorDrawer('');
    },
    'tr41-close': function () {
      state.open = false;
      renderUnifiedDrawerDom();
    },
    'sf46-fab-tog': function () {
      if (state.open) { state.open = false; renderUnifiedDrawerDom(); }
      else {
        state.open = true;
        renderUnifiedDrawerDom();
        setTimeout(function () {
          var targetId = state.drawerTab === 'concierge' ? 'sf51-msg-in' : 'sf46-float-in';
          var el = document.getElementById(targetId);
          if (el) el.focus();
        }, 30);
      }
    },
    'sf46-close': function () {
      state.open = false;
      renderUnifiedDrawerDom();
    },
    'sf46-tab': function (el) {
      state.drawerTab = (el && el.getAttribute('data-t')) === 'concierge' ? 'concierge' : 'translate';
      renderUnifiedDrawerDom();
    },
    'sf46-translate-sel': function () {
      var txt = state.selText;
      state.selText = '';
      openTranslatorDrawer(txt);
    },
    'sf46-dir': function (el) {
      state.dir = (el && el.getAttribute('data-dir')) || 'en-de';
      saveVault();
      renderUnifiedDrawerDom();
    },
    'sf46-swap': function () {
      state.dir = state.dir === 'en-de' ? 'de-en' : 'en-de';
      saveVault();
      renderUnifiedDrawerDom();
    },
    'sf46-tog-autovoc': function () {
      state.autoVocab = !state.autoVocab;
      saveVault();
      renderUnifiedDrawerDom();
    },
    'sf46-run': function () {
      var inp = document.getElementById('sf46-float-in');
      runBidirectionalTranslate(inp ? inp.value : state.query, false);
    },
    'sf46-deep-ai': function () {
      var inp = document.getElementById('sf46-float-in');
      runBidirectionalTranslate(inp ? inp.value : state.query, true);
    },
    'sf46-pick-hist': function (el) {
      var q = (el && el.getAttribute('data-q')) || '';
      if (q) runBidirectionalTranslate(q, false);
    },
    'sf46-mic': function () {
      startTranslatorDictation();
    },
    'sf46-add-voc': function () {
      if (state.lastRes && state.lastRes.ankiWord) {
        harvestToMyVocab(state.lastRes.ankiWord, false);
        state.lastRes.autoSaved = true;
        saveVault();
        renderUnifiedDrawerDom();
      }
    },
    'sf46-undo-voc': function () {
      undoLastVocabAdd();
    },
    'sf46-speak': function (el) {
      var txt = (el && el.getAttribute('data-txt')) || (state.lastRes && state.lastRes.dePlain) || '';
      if (txt && TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
        TELC.StudioTTS.speak(txt, 'sf_study_card');
      }
    },
    'sf46-to-coach': function (el) {
      var inp = document.getElementById('sf46-float-in');
      var seed = (el && el.getAttribute('data-seed')) || (state.lastRes && state.lastRes.dePlain) || (inp && inp.value) || '';
      state.open = false;
      renderUnifiedDrawerDom();
      if (TELC.GrammarCoach && typeof TELC.GrammarCoach.openWithSentence === 'function') {
        TELC.GrammarCoach.openWithSentence(seed, true);
      }
    }
  });

  TELC.UnifiedFloatingTools = {
    openTranslator: openTranslatorDrawer,
    openConcierge: openConciergeDrawer,
    close: function () { state.open = false; renderUnifiedDrawerDom(); },
    refresh: renderUnifiedDrawerDom
  };

  function syncFloatingSurfaces() {
    takeOverStudyTranslator();
    renderUnifiedDrawerDom();
  }

  /* __V2460_BUS_MIGRATED_46__ */
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('sf46-floating-tools', 60, syncFloatingSurfaces);
    if (typeof TELC.onAfterStudyRender === 'function') {
      TELC.onAfterStudyRender('sf46-floating-tools-study', 60, syncFloatingSurfaces);
    }
  } else {
    if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2452Mp5Hooked) {
      var prevRM = TELC.renderMain;
      var wrappedRM = function () {
        var r = prevRM.apply(TELC, arguments);
        setTimeout(syncFloatingSurfaces, 15);
        return r;
      };
      wrappedRM._v2452Mp5Hooked = true;
      TELC.renderMain = wrappedRM;
    }
    if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v2452Mp5Hooked) {
      var prevRS = TELC.renderStudyStage;
      var wrappedRS = function () {
        var r = prevRS.apply(TELC, arguments);
        setTimeout(syncFloatingSurfaces, 15);
        return r;
      };
      wrappedRS._v2452Mp5Hooked = true;
      TELC.renderStudyStage = wrappedRS;
    }
  }

  syncFloatingSurfaces();
  setTimeout(syncFloatingSurfaces, 65);
})();
