/* ============================================================================
   STANDFEST v24.5.2 — MODULE 50: DYNAMIC AUTO-CLEARING DRILL ENGINE
   - Zero Parrot-Fashion Learning across Grammar, Verbs, Sentence Builder &
     AI Teacher 4-Point Lesson Checks
   - Instant Auto-Clear on Grade + Collapsible Last-Round Feedback Banner +
     0ms Rule-Matched Fresh Sentence Dealer + Background Gemini Pre-Fetcher
   Strict-CSP • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2452_MP3_DYNAMIC_DRILLS_ENGINE__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2452DynamicDrillsLoaded) return;
  TELC._v2452DynamicDrillsLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /* Ephemeral per-unit dynamic drill state (never bloats Cloud Sync JSON) */
  var dyn = {
    sigByUk: {},           /* base topic signature -> detects filter/unit changes */
    roundByUk: {},         /* current Set #N counter */
    activeItemsByUk: {},   /* current dealt fill-list items */
    activeGridByUk: {},    /* current dealt verb grid { rows, cols } */
    seenQuestionsByUk: {}, /* prevents repeating recent prompts */
    prefetchedBySig: {},   /* background AI-generated item queues */
    prefetchBusySig: {},
    lastBannerByUk: {},    /* { round, pct, right, total, html, open } */
    origItemsByUk: {}
  };

  /* ==========================================================================
     1. RICH OFFLINE RULE-MATCHED VARIATION BANK (`0ms` INSTANT DEAL)
     Categorized by grammar domain so fresh sentences match the active lesson!
     ========================================================================== */

  var VARIATION_BANK = [
    /* DATIVE PREPOSITIONS & DATIVE VERBS */
    { tags: 'dativ|mit|bei|nach|aus|seit|von|zu|helfen|danken|passen|gefallen', meta: 'mit + Dativ Plural', cue: 'mit + Dativ Plural', cat: 'Cases & Prepositions', q: 'In den Ferien bauen wir mit ___ eine große Brücke. (die Kinder)', accepted: ['den Kindern'], why: '"mit" always takes Dativ; Dativ Plural adds -n to the noun (den Kindern).' },
    { tags: 'dativ|bei|arzt|termin', meta: 'bei + Dativ Masc', cue: 'bei + Dativ', cat: 'Cases & Prepositions', q: 'Wir haben heute um elf Uhr einen Termin bei ___ . (der Kinderarzt)', accepted: ['dem Kinderarzt'], why: '"bei" governs Dativ: der Kinderarzt -> dem Kinderarzt.' },
    { tags: 'dativ|helfen|verb', meta: 'helfen + Dativ', cue: 'helfen + Dativ', cat: 'Dative Verbs', q: 'Der Vater hilft ___ geduldig bei dem Projekt. (seine Söhne)', accepted: ['seinen Söhnen'], why: '"helfen" takes a Dativ object + Dativ Plural -n (seinen Söhnen).' },
    { tags: 'dativ|danken|verb', meta: 'danken + Dativ', cue: 'danken + Dativ', cat: 'Dative Verbs', q: 'Ich danke ___ herzlich für die schnelle Rückmeldung. (Sie - formal)', accepted: ['Ihnen'], why: '"danken" requires Dativ; formal Sie -> Ihnen (capitalized).' },
    { tags: 'dativ|passen|verb', meta: 'passen + Dativ', cue: 'passen + Dativ', cat: 'Dative Verbs', q: 'Passt ___ der Freitagvormittag um neun Uhr besser? (du)', accepted: ['dir'], why: '"passen" takes Dativ person: du -> dir.' },
    { tags: 'dativ|aus|von|nach', meta: 'aus + Dativ Fem', cue: 'aus + Dativ', cat: 'Cases & Prepositions', q: 'Der Elektriker kommt gerade aus ___ zurück. (dieWerkstatt -> die Werkstatt)', accepted: ['der Werkstatt'], why: '"aus" always triggers Dativ: die Werkstatt -> der Werkstatt.' },
    { tags: 'dativ|seit|zeit', meta: 'seit + Dativ', cue: 'seit + Dativ', cat: 'Cases & Prepositions', q: 'Seit ___ wohnen wir hier in Bremen-Burglesum. (ein Jahr)', accepted: ['einem Jahr'], why: '"seit" always takes Dativ: das Jahr -> einem Jahr.' },
    { tags: 'dativ|nach|zeit', meta: 'nach + Dativ Neut', cue: 'nach + Dativ', cat: 'Cases & Prepositions', q: 'Nach ___ machen wir noch einen kurzen Spaziergang. (das Abendessen)', accepted: ['dem Abendessen'], why: '"nach" takes Dativ: das Abendessen -> dem Abendessen.' },
    { tags: 'dativ|gefallen|verb', meta: 'gefallen + Dativ', cue: 'gefallen + Dativ', cat: 'Dative Verbs', q: 'Wie gefällt ___ der Knoops Park im Frühling? (ihr - plural)', accepted: ['euch'], why: '"gefallen" takes Dativ: ihr -> euch.' },
    { tags: 'dativ|zu|schule', meta: 'zu + Dativ Fem', cue: 'zu + Dativ', cat: 'Cases & Prepositions', q: 'Morgens bringe ich die beiden Großen zu ___ . (die Schule)', accepted: ['der Schule'], why: '"zu" always takes Dativ: die Schule -> der Schule.' },

    /* ACCUSATIVE & WECHSELPRÄPOSITIONEN (WO vs WOHIN) */
    { tags: 'akkusativ|für|ohne|durch|gegen|um|wechsel|in|auf|an', meta: 'für + Akkusativ Masc', cue: 'für + Akkusativ', cat: 'Cases & Prepositions', q: 'Ich kaufe noch frisches Obst für ___ . (unser Ausflug)', accepted: ['unseren Ausflug'], why: '"für" always takes Akkusativ: der Ausflug -> unseren Ausflug.' },
    { tags: 'akkusativ|wechsel|wo|wohin|park', meta: 'Wo? (Dativ Location)', cue: 'in + Wo? (Dativ)', cat: 'Wechselpräpositionen', q: 'Unser Baby schläft ruhig in ___ . (der Kinderwagen)', accepted: ['dem Kinderwagen'], why: 'Static location (Wo?) with "in" takes Dativ: dem Kinderwagen.' },
    { tags: 'akkusativ|wechsel|wohin', meta: 'Wohin? (Akkusativ Motion)', cue: 'auf + Wohin? (Akk)', cat: 'Wechselpräpositionen', q: 'Ich lege das Prüfprotokoll direkt auf ___ . (der Schreibtisch)', accepted: ['den Schreibtisch'], why: 'Directed movement (Wohin? -> legen) takes Akkusativ: den Schreibtisch.' },
    { tags: 'akkusativ|ohne', meta: 'ohne + Akkusativ', cue: 'ohne + Akkusativ', cat: 'Cases & Prepositions', q: 'Ohne ___ dürfen wir die Anlage nicht einschalten. (der Schutzleiter)', accepted: ['den Schutzleiter'], why: '"ohne" always takes Akkusativ: der Schutzleiter -> den Schutzleiter.' },

    /* WORD ORDER, NEBENSATZ & CONNECTORS (WEIL, OBWOHL, TROTZDEM, DESHALB, BEVOR) */
    { tags: 'wortstellung|word order|nebensatz|weil|obwohl|dass|wenn|connector|verb', meta: 'weil + Verb-End', cue: 'Nebensatz Verb-End', cat: 'Word Order & Connectors', q: 'Wir bleiben heute zu Hause, weil unser Sohn Fieber ___ . (haben)', accepted: ['hat'], why: 'Subordinating "weil" sends the conjugated verb ("hat") to the very end.' },
    { tags: 'wortstellung|word order|trotzdem|deshalb|inversion|pos 2|connector', meta: 'deshalb + Inversion (Pos 2)', cue: 'Pos 1 Adverb -> Verb Pos 2', cat: 'Word Order & Connectors', q: 'Der Zug hat Verspätung; deshalb ___ ich zehn Minuten später an. (ankommen)', accepted: ['komme'], why: '"deshalb" occupies Position 1, so the conjugated verb ("komme") follows immediately!' },
    { tags: 'wortstellung|word order|obwohl|trotzdem|connector', meta: 'obwohl vs. trotzdem', cue: 'Verb-End Connector', cat: 'Word Order & Connectors', q: '___ es draußen leicht regnet, gehen wir an der Lesum spazieren. (Although)', accepted: ['Obwohl'], why: 'The conjugated verb "regnet" is at the end of the clause, requiring "Obwohl" (not trotzdem).' },
    { tags: 'wortstellung|word order|bevor|inversion', meta: 'Nebensatz-First Inversion', cue: 'Comma -> Verb, Subject', cat: 'Word Order & Connectors', q: 'Bevor wir am Schaltschrank arbeiten, ___ wir die Spannungsfreiheit prüfen. (müssen / wir)', accepted: ['müssen wir'], why: 'The Nebensatz fills Position 1, so the main verb comes immediately after the comma ("müssen wir").' },
    { tags: 'wortstellung|word order|damit|um zu|connector', meta: 'damit (Different Subjects)', cue: 'Purpose Connector', cat: 'Word Order & Connectors', q: 'Ich nehme das Baby in die Trage, ___ meine Frau in Ruhe Tee trinken kann. (so that)', accepted: ['damit'], why: 'Two different subjects (ich vs. meine Frau) require "damit" + verb-final.' },

    /* VERBS, PERFEKT (HABEN vs SEIN), SEPARABLE & KONJUNKTIV II */
    { tags: 'perfekt|verb|partizip|haben|sein|tense', meta: 'Perfekt Movement (sein)', cue: 'Perfektauxiliar + Partizip II', cat: 'Verbs & Perfekt', q: 'Gestern ___ wir gemeinsam nach Vegesack gefahren. (sein)', accepted: ['sind'], why: 'Change of location ("fahren") forms Perfekt with "sein": wir sind gefahren.' },
    { tags: 'perfekt|verb|partizip|trennbar', meta: 'Separable Partizip II', cue: 'anrufen -> Perfekt', cat: 'Verbs & Perfekt', q: 'Ich habe heute Morgen schon in der Kinderarztpraxis ___ . (anrufen)', accepted: ['angerufen'], why: 'Separable strong verb "an·rufen" inserts -ge- in the middle: angerufen.' },
    { tags: 'perfekt|verb|untrennbar', meta: 'Inseparable Partizip II (no ge-)', cue: 'verschieben -> Perfekt', cat: 'Verbs & Perfekt', q: 'Wir haben die Besprechung auf morgen früh ___ . (verschieben)', accepted: ['verschoben'], why: 'Inseparable prefix "ver-" takes NO ge- in Partizip II: verschoben.' },
    { tags: 'modal|konjunktiv|höflich|polite|würde|könnte', meta: 'Polite Request (Konjunktiv II)', cue: 'können -> Polite Sie', cat: 'Polite Requests', q: '___ Sie mir das Prüfprotokoll bitte kurz per E-Mail schicken? (Could)', accepted: ['Könnten'], why: 'Konjunktiv II "Könnten Sie..." is the gold-standard polite B1/B2 request.' },
    { tags: 'präteritum|modal|verb', meta: 'Modal Präteritum', cue: 'müssen -> Präteritum (ich)', cat: 'Verbs & Past', q: 'Gestern ___ ich unseren Sohn früher abholen. (müssen - Präteritum)', accepted: ['musste'], why: 'Modal verbs drop their Umlaut in Präteritum: ich musste.' },

    /* ADJECTIVES, RELATIVE PRONOUNS & GENITIVE / VDE */
    { tags: 'adjektiv|adjective|endung', meta: 'Weak Masculine Akkusativ (-en)', cue: 'einen neu___ Schalter', cat: 'Adjective Endings', q: 'Wir bauen im Verteilerkasten einen ___ FI-Schutzschalter ein. (neu)', accepted: ['neuen'], why: 'Masculine Akkusativ after "einen" always takes -en ("einen neuen").' },
    { tags: 'relativ|pronomen|relative', meta: 'Relative Pronoun (Dativ Masc)', cue: 'der Kollege, mit ___ ...', cat: 'Relative Clauses', q: 'Das ist der Nachbar, mit ___ ich gestern gesprochen habe. (who/whom)', accepted: ['dem'], why: 'Masculine antecedent ("der Nachbar") + Dativ preposition "mit" -> mit dem.' },
    { tags: 'genitiv|wegen|während|trotz|vde', meta: 'während + Genitiv', cue: 'während + Genitiv Fem', cat: 'Genitive & B2/C1', q: 'Während ___ bleiben alle Messgeräte angeschlossen. (die Inbetriebnahme)', accepted: ['der Inbetriebnahme'], why: '"während" governs Genitiv: die Inbetriebnahme -> während der Inbetriebnahme.' }
  ];

  /* Extra High-ROI Verb Conjugation Columns for Dynamic Verb Grids */
  var EXTRA_VERB_GRID_COLS = [
    { id: 'v50_helfen', label: 'helfen (Präsens)', answers: ['helfe', 'hilfst', 'hilft', 'helfen', 'helft', 'helfen'] },
    { id: 'v50_fahren', label: 'fahren (Präsens)', answers: ['fahre', 'fährst', 'fährt', 'fahren', 'fahrt', 'fahren'] },
    { id: 'v50_nehmen', label: 'nehmen (Präsens)', answers: ['nehme', 'nimmst', 'nimmt', 'nehmen', 'nehmt', 'nehmen'] },
    { id: 'v50_muessen_past', label: 'müssen (Präteritum)', answers: ['musste', 'musstest', 'musste', 'mussten', 'musstet', 'mussten'] },
    { id: 'v50_koennen_k2', label: 'können (Konjunktiv II)', answers: ['könnte', 'könntest', 'könnte', 'könnten', 'könntet', 'könnten'] },
    { id: 'v50_sein_past', label: 'sein (Präteritum)', answers: ['war', 'warst', 'war', 'waren', 'wart', 'waren'] }
  ];

  function computeBaseSig(items) {
    if (!Array.isArray(items) || !items.length) return 'empty';
    return items.length + ':' + items.slice(0, 3).map(function (x) { return (x && (x.id || x.q)) || ''; }).join('|');
  }

  function shuffleCopy(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /* Match target rules from current drill items + missed items to deal smart non-parrot replacements */
  function dealNextFillItems(uk, baseItems, missedLocs, cfgTitle) {
    var targetCount = Math.max(3, Math.min(baseItems.length || 4, 8));
    var seen = dyn.seenQuestionsByUk[uk] = dyn.seenQuestionsByUk[uk] || {};
    baseItems.forEach(function (it) { if (it && it.q) seen[it.q] = 1; });
    var curActive = dyn.activeItemsByUk[uk] || [];
    curActive.forEach(function (it) { if (it && it.q) seen[it.q] = 1; });

    var sig = dyn.sigByUk[uk] || uk;

    /* 1. Check if background AI pre-fetcher already queued a custom set for this topic! */
    var aiQueue = dyn.prefetchedBySig[sig];
    if (Array.isArray(aiQueue) && aiQueue.length >= 3) {
      dyn.prefetchedBySig[sig] = null;
      var fromAi = aiQueue.slice(0, targetCount).map(function (it, idx) {
        if (it.q) seen[it.q] = 1;
        return {
          id: uk + '_r' + (dyn.roundByUk[uk] || 2) + '_' + idx,
          meta: it.meta || ('Check #' + (idx + 1)),
          cue: it.cue || '',
          cat: it.cat || 'Grammar',
          q: it.q,
          accepted: Array.isArray(it.accepted) && it.accepted.length ? it.accepted : [String(it.ans || '')],
          why: it.why || '',
          tiles: Array.isArray(it.tiles) ? shuffleCopy(it.tiles) : undefined
        };
      });
      /* Trigger next background pre-fetch right away so the barrel never runs dry */
      triggerBackgroundAiPrefetch(uk, baseItems, missedLocs, cfgTitle);
      return fromAi;
    }

    /* 2. Instant `0ms` Rule-Matched Selection from `VARIATION_BANK` + Unseen Base Pool */
    var isTileMode = baseItems.some(function (x) { return x && Array.isArray(x.tiles) && x.tiles.length; });
    var focusText = (
      String(cfgTitle || '') + ' ' +
      (missedLocs || []).map(function (m) { return (m.category || '') + ' ' + (m.quizPrompt || '') + ' ' + (m.explanation || ''); }).join(' ') + ' ' +
      baseItems.map(function (b) { return (b.cat || '') + ' ' + (b.cue || '') + ' ' + (b.meta || '') + ' ' + (b.q || ''); }).join(' ')
    ).toLowerCase();

    var scored = VARIATION_BANK.map(function (cand) {
      var kws = cand.tags.split('|');
      var hits = 0;
      kws.forEach(function (kw) {
        if (kw && focusText.indexOf(kw) !== -1) hits += 2;
      });
      /* Deprioritize already-seen items until pool cycles */
      var freshBonus = seen[cand.q] ? -20 : 10;
      return { cand: cand, score: hits + freshBonus + Math.random() };
    }).sort(function (a, b) { return b.score - a.score; });

    /* Reset `seen` tracker if user worked through almost the entire bank */
    if (scored[0] && scored[0].score < 0) {
      dyn.seenQuestionsByUk[uk] = {};
      seen = dyn.seenQuestionsByUk[uk];
    }

    var roundNum = dyn.roundByUk[uk] || 2;
    var picked = scored.slice(0, targetCount).map(function (entry, idx) {
      var c = entry.cand;
      seen[c.q] = 1;
      var primaryAns = c.accepted[0];
      var fullSent = c.q.replace('___', primaryAns);
      var tiles = undefined;
      if (isTileMode) {
        tiles = shuffleCopy(fullSent.replace(/[.?!]+$/, '').split(/\s+/));
      }
      return {
        id: uk + '_dyn_' + roundNum + '_' + idx,
        meta: isTileMode ? ('Tile Rebuild #' + (idx + 1)) : ('Check #' + (idx + 1)),
        cue: c.cue,
        cat: c.cat,
        q: isTileMode ? ('Rebuild clean German order (' + c.cue + '):') : c.q,
        accepted: isTileMode ? [fullSent, fullSent.replace(/[.?!]+$/, '')] : c.accepted,
        why: c.why,
        tiles: tiles
      };
    });

    /* Kick off background Gemini pre-fetch for the FOLLOWING round (`0ms` blocking today!) */
    triggerBackgroundAiPrefetch(uk, baseItems, missedLocs, cfgTitle);
    return picked;
  }

  function triggerBackgroundAiPrefetch(uk, baseItems, missedLocs, cfgTitle) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey()) || typeof TELC.callAI !== 'function') return;
    var sig = dyn.sigByUk[uk] || uk;
    if (dyn.prefetchBusySig[sig] || (dyn.prefetchedBySig[sig] && dyn.prefetchedBySig[sig].length)) return;

    dyn.prefetchBusySig[sig] = true;
    var isTileMode = baseItems.some(function (x) { return x && Array.isArray(x.tiles) && x.tiles.length; });
    var count = Math.max(4, Math.min(baseItems.length || 4, 6));
    var missedRules = (missedLocs || []).filter(function (m) { return !m.ok; }).map(function (m) {
      return m.quizPrompt + ' -> ' + m.quizAnswer;
    }).slice(0, 3).join(' | ');

    var samplePrompts = baseItems.slice(0, 3).map(function (b) { return b.q + ' [' + (b.cue || '') + ']'; }).join('; ');
    var sys = 'You are the Standfest German Study Drill Designer generating ' + count + ' brand-new, non-repetitive German drill sentences testing the EXACT same grammar rules as the sample set (practical Bremen everyday life, family & B1/B2/VDE workplace contexts).\n' +
      (missedRules ? ('Prioritize fresh variations testing these missed patterns: ' + missedRules + '.\n') : '') +
      (isTileMode
        ? 'Format each item as a scrambled word-order challenge: "q" is the English/rule prompt, "accepted" has the exact correct German sentence, and "tiles" is an array of the shuffled German words.\n'
        : 'Format each item as a cloze sentence containing exactly one "___" blank and a parenthetical base-word hint at the end.\n') +
      'Return ONLY valid JSON: {"items":[{"q":"sentence with ___ (base hint)","cue":"short rule tag","cat":"Grammar","accepted":["exact answer"],"why":"1-line rule explanation"' + (isTileMode ? ',"tiles":["word1","word2"]' : '') + '}]}';

    TELC.callAI({
      taskId: 'de-prefetch-' + uk,
      _skipLifeContext: true,
      expectJson: true,
      temp: 0.55,
      maxTokens: 1100,
      system: sys,
      prompt: 'Drill Title: ' + (cfgTitle || uk) + '\nSample style (do NOT repeat these sentences): ' + samplePrompts
    }, function (js) {
      dyn.prefetchBusySig[sig] = false;
      if (js && Array.isArray(js.items) && js.items.length >= 3) {
        dyn.prefetchedBySig[sig] = js.items;
      }
    });
  }

  /* ==========================================================================
     2. CLEAR INPUTS & ROTATE VERB CONJUGATION GRIDS (`0ms`)
     ========================================================================== */

  function clearFillListAnswers(cfg) {
    if (!TELC.state || !cfg || !cfg.stateKey) return;
    var map = TELC.state[cfg.stateKey];
    if (map && typeof map === 'object') {
      (cfg.items || []).forEach(function (it) {
        if (it && it.id) delete map[it.id];
      });
    }
    if (cfg.unitKey === 'gram_core' && TELC.state.gramFreeText) {
      TELC.state.gramFreeText = '';
      var freeTa = document.getElementById('gram-free');
      if (freeTa) freeTa.value = '';
    }
    if (TELC.aiOutputs && TELC.aiOutputs.cells) delete TELC.aiOutputs.cells[cfg.unitKey];
    if (TELC.aiOutputs && TELC.aiOutputs.grades) delete TELC.aiOutputs.grades[cfg.unitKey];
    TELC.saveState();
  }

  function clearAndRotateVerbGrid(cfg) {
    if (!TELC.state || !cfg) return;
    var uk = cfg.unitKey;
    var map = TELC.state[cfg.stateKey];
    if (map && typeof map === 'object') {
      var prefix = uk + '_';
      Object.keys(map).forEach(function (k) {
        if (k.indexOf(prefix) === 0) delete map[k];
      });
    }
    if (TELC.aiOutputs && TELC.aiOutputs.cells) delete TELC.aiOutputs.cells[uk];
    if (TELC.aiOutputs && TELC.aiOutputs.grades) delete TELC.aiOutputs.grades[uk];

    /* Permute pronoun row order (keeping answers aligned!) and rotate in 1 fresh high-ROI verb column when standard 6-pronoun rows match */
    var baseRows = cfg.rows || [];
    var baseCols = cfg.cols || [];
    var indices = baseRows.map(function (_, i) { return i; });
    var shufIdx = shuffleCopy(indices);
    /* Guarantee order actually changed if >1 row */
    if (shufIdx.length > 1 && shufIdx.every(function (v, idx) { return v === idx; })) {
      var first = shufIdx.shift();
      shufIdx.push(first);
    }

    var newRows = shufIdx.map(function (ri) { return baseRows[ri]; });
    var roundNum = (dyn.roundByUk[uk] || 1) + 1;
    dyn.roundByUk[uk] = roundNum;

    var poolCols = baseCols.slice();
    if (baseRows.length === 6 && /ich/i.test(baseRows[0])) {
      var extra = EXTRA_VERB_GRID_COLS[(roundNum - 2) % EXTRA_VERB_GRID_COLS.length];
      if (extra && poolCols.length >= 2) {
        poolCols = poolCols.slice(0, poolCols.length - 1).concat([extra]);
      }
    }

    var newCols = poolCols.map(function (col) {
      return {
        id: col.id,
        label: col.label,
        answers: shufIdx.map(function (ri) { return col.answers[ri]; })
      };
    });

    dyn.activeGridByUk[uk] = { rows: newRows, cols: newCols };
    TELC.saveState();
  }

  /* ==========================================================================
     3. COMPACT COLLAPSIBLE LAST-ROUND FEEDBACK BANNER
     ========================================================================== */

  function renderLastRoundBannerHtml(uk) {
    var b = dyn.lastBannerByUk[uk];
    if (!b) return '';
    var isGood = b.pct >= 85;
    var boxCls = isGood
      ? 'border-emerald-300 bg-emerald-50/80 text-emerald-950'
      : 'border-amber-300 bg-amber-50/85 text-amber-950';

    return '<div class="rounded-2xl border-2 p-3 space-y-2 mb-2.5 text-xs ' + boxCls + '">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="px-2 py-0.5 rounded-md font-black text-white ' + (isGood ? 'bg-emerald-600' : 'bg-amber-600') + '">Set #' + b.round + ': ' + b.pct + '% (' + b.right + '/' + b.total + ')</span>' +
          '<span class="font-extrabold">Inputs auto-cleared &amp; fresh Set #' + (b.round + 1) + ' ready below!</span>' +
        '</div>' +
        '<div class="flex items-center gap-1.5">' +
          '<button type="button" data-act="sf50-tog-banner" data-uk="' + esc(uk) + '" class="bg !py-0.5 !px-2 !text-[11px] font-bold">' + (b.open ? '▲ Hide Details' : '▾ Review Feedback') + '</button>' +
          '<button type="button" data-act="sf50-dismiss-banner" data-uk="' + esc(uk) + '" class="bg !py-0.5 !px-2 !text-[11px] font-black" title="Dismiss">&times;</button>' +
        '</div>' +
      '</div>' +
      (b.open && b.html ? '<div class="pt-1">' + b.html + '</div>' : '') +
    '</div>';
  }

  /* ==========================================================================
     4. WRAP `TELC.DrillEngine` (`renderFillList`, `gradeFillList`, `renderGrid`, `gradeGrid`)
     ========================================================================== */

  function installDrillEngineHooks() {
    var DE = TELC.DrillEngine;
    if (!DE || DE._v2452DynamicWrapped) return;
    DE._v2452DynamicWrapped = true;

    var origRenderFill = DE.renderFillList;
    var origGradeFill = DE.gradeFillList;
    var origRenderGrid = DE.renderGrid;
    var origGradeGrid = DE.gradeGrid;

    DE.renderFillList = function (cfg) {
      var uk = cfg.unitKey;
      var baseSig = computeBaseSig(cfg.items);
      if (dyn.sigByUk[uk] !== baseSig) {
        dyn.sigByUk[uk] = baseSig;
        dyn.origItemsByUk[uk] = (cfg.items || []).slice();
        delete dyn.activeItemsByUk[uk];
        dyn.roundByUk[uk] = 1;
      }

      var round = dyn.roundByUk[uk] || 1;
      var effCfg = Object.assign({}, cfg);
      if (dyn.activeItemsByUk[uk] && dyn.activeItemsByUk[uk].length) {
        effCfg.items = dyn.activeItemsByUk[uk];
      }
      effCfg.title = cfg.title + (round > 1 ? (' • Dynamic Set #' + round) : '');

      /* Keep `DE.activeConfigs[uk]` synchronized with the active dealt items so `de-grade` grades the live set! */
      DE.activeConfigs[uk] = effCfg;

      var html = origRenderFill.call(DE, effCfg);

      /* Inject `🎲 New Set` button right beside `Clear` */
      var clearNeedle = 'data-act="de-clear" data-uk="' + uk + '"';
      var dealBtn = '<button type="button" data-act="sf50-deal-fresh" data-uk="' + esc(uk) + '" class="bg" title="Clear &amp; deal fresh non-repetitive sentences">🎲 New Set</button>';
      if (html.indexOf(clearNeedle) !== -1 && html.indexOf('data-act="sf50-deal-fresh"') === -1) {
        html = html.replace('<button type="button" ' + clearNeedle, dealBtn + '<button type="button" ' + clearNeedle);
      }

      return renderLastRoundBannerHtml(uk) + html;
    };

    DE.gradeFillList = function (cfg, onComplete) {
      var uk = cfg.unitKey;
      var liveCfg = DE.activeConfigs[uk] || cfg;
      var ansMap = (TELC.state && TELC.state[liveCfg.stateKey]) || {};
      var hasAny = (liveCfg.items || []).some(function (it) { return Boolean((ansMap[it.id] || '').trim()); });
      var freeTxt = liveCfg.freeText ? String(liveCfg.freeText).trim() : '';

      if (!hasAny && !freeTxt) {
        return origGradeFill.call(DE, liveCfg, onComplete);
      }

      var capturedLocs = [];
      var wrappedComplete = function (loc) {
        capturedLocs = Array.isArray(loc) ? loc : [];
        if (onComplete) onComplete(loc);
      };

      /* Intercept `TELC.gradeDrill` callback for this unit so auto-clear & fresh deal happen atomically when grading finishes! */
      var prevGradeDrill = TELC.gradeDrill;
      var intercepted = false;
      TELC.gradeDrill = function (gOpts, onHtmlDone) {
        if (!intercepted && gOpts && gOpts.taskId === 'de-' + uk) {
          intercepted = true;
          TELC.gradeDrill = prevGradeDrill;
          return prevGradeDrill.call(TELC, gOpts, function (gradeHtml, resObj, capCorrs) {
            var total = Math.max(1, capturedLocs.length);
            var right = capturedLocs.filter(function (x) { return x && x.ok; }).length;
            var pct = Math.round((right / total) * 100);
            var finishedRound = dyn.roundByUk[uk] || 1;

            /* 1. Save Last-Round Feedback Banner (expanded automatically if any mistake was made) */
            dyn.lastBannerByUk[uk] = {
              round: finishedRound,
              pct: pct,
              right: right,
              total: total,
              html: gradeHtml,
              open: right < total
            };

            /* 2. Auto-clear all input boxes & stale green/red cell states */
            clearFillListAnswers(liveCfg);

            /* 3. Immediately deal fresh rule-matched sentences for Set #(N+1) */
            dyn.roundByUk[uk] = finishedRound + 1;
            var baseSeed = dyn.origItemsByUk[uk] || liveCfg.items || [];
            dyn.activeItemsByUk[uk] = dealNextFillItems(uk, baseSeed, capturedLocs, liveCfg.title);

            if (TELC.renderCurrentScope) TELC.renderCurrentScope();
            else if (TELC.renderStudyStage) TELC.renderStudyStage();

            TELC.showToast(
              '✨ Set #' + finishedRound + ' Graded (' + pct + '%)!',
              'Inputs cleared & fresh Set #' + (finishedRound + 1) + ' dealt.',
              false
            );
          });
        }
        return prevGradeDrill.apply(TELC, arguments);
      };

      try {
        return origGradeFill.call(DE, liveCfg, wrappedComplete);
      } finally {
        if (TELC.gradeDrill !== prevGradeDrill) TELC.gradeDrill = prevGradeDrill;
      }
    };

    DE.renderGrid = function (cfg) {
      var uk = cfg.unitKey;
      var baseSig = (cfg.rows || []).join(',') + '::' + (cfg.cols || []).map(function (c) { return c.id; }).join(',');
      if (dyn.sigByUk[uk] !== baseSig) {
        dyn.sigByUk[uk] = baseSig;
        delete dyn.activeGridByUk[uk];
        dyn.roundByUk[uk] = 1;
      }

      var round = dyn.roundByUk[uk] || 1;
      var effCfg = Object.assign({}, cfg);
      if (dyn.activeGridByUk[uk]) {
        effCfg.rows = dyn.activeGridByUk[uk].rows;
        effCfg.cols = dyn.activeGridByUk[uk].cols;
      }
      effCfg.title = cfg.title + (round > 1 ? (' • Shuffled Round #' + round) : '');
      DE.activeConfigs[uk] = effCfg;

      var html = origRenderGrid.call(DE, effCfg);
      var clearNeedle = 'data-act="de-clear" data-uk="' + uk + '"';
      var dealBtn = '<button type="button" data-act="sf50-shuffle-grid" data-uk="' + esc(uk) + '" class="bg" title="Clear &amp; shuffle pronoun rows / deal fresh verb">🎲 Shuffle Grid</button>';
      if (html.indexOf(clearNeedle) !== -1 && html.indexOf('data-act="sf50-shuffle-grid"') === -1) {
        html = html.replace('<button type="button" ' + clearNeedle, dealBtn + '<button type="button" ' + clearNeedle);
      }

      return renderLastRoundBannerHtml(uk) + html;
    };

    DE.gradeGrid = function (cfg, onComplete) {
      var uk = cfg.unitKey;
      var liveCfg = DE.activeConfigs[uk] || cfg;
      var ansMap = (TELC.state && TELC.state[liveCfg.stateKey]) || {};
      var any = false;
      (liveCfg.cols || []).forEach(function (c) {
        (liveCfg.rows || []).forEach(function (_, ri) {
          if ((ansMap[uk + '_' + c.id + '_' + ri] || '').trim()) any = true;
        });
      });
      if (!any) return origGradeGrid.call(DE, liveCfg, onComplete);

      var capturedLocs = [];
      var wrappedComplete = function (loc) {
        capturedLocs = Array.isArray(loc) ? loc : [];
        if (onComplete) onComplete(loc);
      };

      var prevGradeDrill = TELC.gradeDrill;
      var intercepted = false;
      TELC.gradeDrill = function (gOpts, onHtmlDone) {
        if (!intercepted && gOpts && gOpts.taskId === 'de-' + uk) {
          intercepted = true;
          TELC.gradeDrill = prevGradeDrill;
          return prevGradeDrill.call(TELC, gOpts, function (gradeHtml) {
            var total = Math.max(1, capturedLocs.length);
            var right = capturedLocs.filter(function (x) { return x && x.ok; }).length;
            var pct = Math.round((right / total) * 100);
            var finishedRound = dyn.roundByUk[uk] || 1;

            dyn.lastBannerByUk[uk] = {
              round: finishedRound,
              pct: pct,
              right: right,
              total: total,
              html: gradeHtml,
              open: right < total
            };

            clearAndRotateVerbGrid(liveCfg);

            if (TELC.renderCurrentScope) TELC.renderCurrentScope();
            else if (TELC.renderStudyStage) TELC.renderStudyStage();

            TELC.showToast(
              '✨ Grid Round #' + finishedRound + ' Graded (' + pct + '%)!',
              'Cells cleared & rows shuffled so you master forms dynamically.',
              false
            );
          });
        }
        return prevGradeDrill.apply(TELC, arguments);
      };

      try {
        return origGradeGrid.call(DE, liveCfg, wrappedComplete);
      } finally {
        if (TELC.gradeDrill !== prevGradeDrill) TELC.gradeDrill = prevGradeDrill;
      }
    };
  }

  TELC.registerActions({
    'sf50-deal-fresh': function (el) {
      var uk = (el && el.getAttribute('data-uk')) || '';
      var DE = TELC.DrillEngine;
      var cfg = DE && DE.activeConfigs && DE.activeConfigs[uk];
      if (!cfg) return;
      clearFillListAnswers(cfg);
      dyn.roundByUk[uk] = (dyn.roundByUk[uk] || 1) + 1;
      var baseSeed = dyn.origItemsByUk[uk] || cfg.items || [];
      dyn.activeItemsByUk[uk] = dealNextFillItems(uk, baseSeed, [], cfg.title);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      else if (TELC.renderStudyStage) TELC.renderStudyStage();
      TELC.showToast('🎲 Fresh Set #' + dyn.roundByUk[uk] + ' Dealt!', 'New non-repetitive sentences loaded.', false);
    },
    'sf50-shuffle-grid': function (el) {
      var uk = (el && el.getAttribute('data-uk')) || '';
      var DE = TELC.DrillEngine;
      var cfg = DE && DE.activeConfigs && DE.activeConfigs[uk];
      if (!cfg) return;
      clearAndRotateVerbGrid(cfg);
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      else if (TELC.renderStudyStage) TELC.renderStudyStage();
      TELC.showToast('🎲 Grid Cleared & Shuffled!', 'Pronoun order & verb column rotated.', false);
    },
    'sf50-tog-banner': function (el) {
      var uk = (el && el.getAttribute('data-uk')) || '';
      if (dyn.lastBannerByUk[uk]) {
        dyn.lastBannerByUk[uk].open = !dyn.lastBannerByUk[uk].open;
        if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        else if (TELC.renderStudyStage) TELC.renderStudyStage();
      }
    },
    'sf50-dismiss-banner': function (el) {
      var uk = (el && el.getAttribute('data-uk')) || '';
      delete dyn.lastBannerByUk[uk];
      if (TELC.renderCurrentScope) TELC.renderCurrentScope();
      else if (TELC.renderStudyStage) TELC.renderStudyStage();
    }
  });

  installDrillEngineHooks();
  setTimeout(installDrillEngineHooks, 50);
})();
