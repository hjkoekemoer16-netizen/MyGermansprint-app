/* ============================================================================
   STANDFEST v24.9.0 — MODULE 65: AI BOOK & CONTENT UPLOAD TRIAGE +
   MASTER-PROMPT-COMPLIANT APP UPDATE ARCHITECT (`[LAZY]` via `study_builders`)
   - Auto-monitors new book/cover additions on My Shelf (`55-`), PDF/EPUB file
     uploads (`40-`), and direct content paste/entry.
   - Evaluates every upload against Standfest's 65-module capabilities:
     * `DIRECT_IN_APP`  -> Applies Shelf companion link, schedule balance &
                           starter Anki SRS cards automatically (no code change needed).
     * `HYBRID`         -> Applies safe in-app wiring immediately AND informs you
                           why a targeted micro-module update unlocks higher ROI,
                           generating a ready-to-paste Master-Prompt Request.
     * `APP_UPDATE`     -> Saves safely in Reference Mode (0 schedule bloat),
                           explains the architectural gap, and generates the
                           full Master-Prompt-Compliant Engineering Request.
   - Includes 1-tap `📋 Copy Request Block`, `📋 Copy Full Master Prompt`,
     `💡 Save to Geistesblitz`, and `↩ Undo Triage Adjustments`.
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2490_MP4_AI_CONTENT_TRIAGE_AND_PROMPT_ARCHITECT__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2490ContentTriageLoaded) return;
  TELC._v2490ContentTriageLoaded = true;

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

  function copyTextStrictSafe(text) {
    var str = String(text || '');
    if (!str) return false;
    if (typeof TELC.copyTextSafe === 'function') {
      TELC.copyTextSafe(str);
      return true;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch (e) {
      return false;
    }
  }

  function detectInstalledAppVersion() {
    var kTag = document.querySelector('script[data-module="kernel"]');
    var src = (kTag && kTag.getAttribute('src')) || '';
    var m = /\?v=([^"&]+)/.exec(src);
    return m ? m[1] : 'v24.9.0';
  }

  /* ------------------------------------------------------------------------
     1. SYNCED STATE DEFAULTS (Lightweight Triage History & Last Receipt)
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    contentTriageHistoryV2490: [],   /* Last 15 upload triage receipts */
    contentTriageAutoOnUpload: true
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
     2. STANDFEST CAPABILITY MAP & DETERMINISTIC OFFLINE TRIAGE ENGINE
     ------------------------------------------------------------------------ */
  var COMPANION_ROUTING = [
    { rx: /sprachbaustein|cloze|lückentext/i, sub: 'cloze', label: '🧪 Cloze Studio', track: 'exam' },
    { rx: /wörterbuch|bildwörterbuch|dictionary|lexikon|collins/i, sub: 'ponsdict', label: '📖 PONS Visual Dict', track: 'exam' },
    { rx: /nomen-verb|funktionsverb|nominalstil|erkundungen|satzklammer|der,\s*die,\s*das|grammatik\s*aktiv/i, sub: 'atomicergo', label: '🧬 Atomic & Split Drills', track: 'exam' },
    { rx: /vde|elektro|schaltplan|sps|plc|ingenieur|technik|fsp|medizin|pflege|beruf|fachsprache/i, sub: 'multitrackfach', label: '⚡ Fachsprache Studio', track: 'fachsprache' },
    { rx: /story|stories|dino|roman|lese|reader|buch|artikel|epub/i, sub: 'multitrackfach', label: '📖 LingQ Context Reader', track: 'media' },
    { rx: /briefe|schreiben|e-mail|korrespondenz/i, sub: 'write', label: '✍️ 25m Timed Briefe', track: 'exam' },
    { rx: /modelltest|modellsatz|prüfungstraining|mock|testdaf|goethe-zertifikat|dtz/i, sub: 'mockexams', label: '🏛️ Timed Mock Exams', track: 'exam' },
    { rx: /aussprache|phonetik|ipa|shadow|hör|podcast|pimsleur|commute/i, sub: 'audiolabocr', label: '🎧 Audio & OCR Lab', track: 'street' },
    { rx: /small\s*talk|sprechen|oral|dialog|redemittel|bild\w*\s*beschreib/i, sub: 'oral', label: '🎙️ Speaking Studio', track: 'street' },
    { rx: /vokabel|wortschatz|anki|flashcard|frequency/i, sub: 'vocab', label: '🎨 Visual Anki SRS', track: 'exam' },
    { rx: /verb|konjugation/i, sub: 'verbs', label: '🔥 Verb Mastery', track: 'exam' },
    { rx: /video|youtube|easy\s*german|kurzgesagt|arte/i, sub: 'readinessreport', label: '📺 90/10 Dual-Sub Video', track: 'media' }
  ];

  /* Patterns that benefit from a dedicated new codebase micro-module or parser */
  var CODE_UPGRADE_SIGNALS = [
    {
      rx: /schaltplan|diagramm|symbol|cad|messprotokoll|kennlinie|zeichnung/i,
      verdict: 'HYBRID',
      views: 'German Study Hub -> Track 5 DIN VDE Fachsprache (`58-`, `53-`) — Phone & Desktop',
      whyUpdate: 'Standfest wired your Shelf entry, VDE Track 5 companion & starter terminology cards right away, but interactive SVG schematic/diagram hotspot drilling and automated VDE table validation require a dedicated `[LAZY]` visual trainer micro-module.',
      proposedBuild: 'Create a lean `[LAZY]` Interactive Schematic Hotspot & DIN VDE Messprotokoll Table Validator micro-module (`modules/66-vde-schematic-trainer.js`, ~22 KB) registered in `study_builders` (`53-`) with touch-friendly diagram pins on Phone (390px) & Desktop.'
    },
    {
      rx: /ipa|minimal[-\s]?pair|phonem|intonation|pitch|akzent|aussprache[-\s]?trainer/i,
      verdict: 'APP_UPDATE',
      views: 'German Study Hub -> Audio & OCR Lab (`57-audio-noise-commute-and-ocr-v2470.js`) — Phone & Desktop',
      whyUpdate: 'Saved safely in Reference Mode so your schedule stays uncluttered. True blind-ear IPA minimal-pair discrimination (u/ü, o/ö, e/ä, long vs. short vowels, Ich-Laut vs. Ach-Laut) needs a dedicated A/B acoustic ear-training state machine beyond general Shadow-Compare.',
      proposedBuild: 'Extend `AudioOcrLab` via a lean `[LAZY]` IPA Minimal-Pair & Vowel-Length Ear-Trainer micro-module (`modules/66-ipa-minimal-pair-trainer.js`) using offline Piper ONNX / StudioTTS pairs at EUR 0.00 API cost.'
    },
    {
      rx: /anki\s*\.apkg|\.apkg|csv\s*deck|tsv\s*import|zip\s*audio\s*pack/i,
      verdict: 'APP_UPDATE',
      views: 'German Study Hub -> Visual Anki Vocab (`29-`) & My Shelf (`55-`) — Phone & Desktop',
      whyUpdate: 'Binary `.apkg` / zipped SQLite media decks require a client-side ZIP/SQLite binary parser in IndexedDB so cards & audio import offline without bloating `localStorage` or GitHub Sync.',
      proposedBuild: 'Build a Strict-CSP client-side `.apkg` / `.tsv` Deck Importer micro-module (`modules/66-deck-importer.js` [LAZY]) piping cards into `vocabCustomDeck` under the No-Avalanche FSRS daily cap.'
    },
    {
      rx: /fsp|fachsprachprüfung|anamnese|arztbrief|pflege\s*prüfung/i,
      verdict: 'HYBRID',
      views: 'German Study Hub -> Track 5 Medical FSP (`58-`) & Speaking Studio (`28-`) — Phone & Desktop',
      whyUpdate: 'Wired starter Medical FSP terminology & Konjunktiv I templates immediately! However, an authentic 20-20-20 minute 3-Stage Approbation FSP Timer (Patient-Anamnese -> Timed Arztbrief -> Oberarzt-Übergabe) would be much stronger as a dedicated app update.',
      proposedBuild: 'Add a `[LAZY]` 3-Stage Timed Medical FSP Exam Simulator (`20m Anamnese + 20m Arztbrief + 20m Arzt-Arzt-Gespräch`) integrating with `58-` and `16-`.'
    },
    {
      rx: /hörspiel|audiobook|hörbuch|kapitel[-\s]?mp3|m4b|vtt\s*sync/i,
      verdict: 'HYBRID',
      views: 'German Study Hub -> Mega-PDF/EPUB Studio (`40-`) & Dual-Sub Player (`59-`) — Phone & Desktop',
      whyUpdate: 'Cataloged on My Shelf & linked to Context Reader, but synchronized long-form `.m4b` / chapter-MP3 bookmarking with live `.vtt` transcript follow-along benefits from a dedicated local audio-chapter player upgrade.',
      proposedBuild: 'Build a Zero-RAM IndexedDB Audiobook + `.vtt` Dual-Transcript Follow-Along Player micro-module (`[LAZY]`) paired with Module `40`.'
    }
  ];

  function inferStarterCardsOffline(title, notes, track) {
    var hay = (String(title || '') + ' ' + String(notes || '')).toLowerCase();
    if (/vde|elektro|schalt|technik|sps/i.test(hay) || track === 'fachsprache') {
      return [
        { g: 'm', sg: 'Schleifenimpedanz-Messwert', pl: 'Messwerte (-e)', en: 'loop impedance reading (DIN VDE 0100-600)', cefr: 'B2–C1', dom: 'vde', s1: 'Wir tragen den Schleifenimpedanz-Messwert direkt in das Prüfprotokoll ein.', s1En: 'We enter the loop impedance reading directly into the test report.' },
        { g: 'f', sg: 'Durchgängigkeit', pl: 'no plural', en: 'continuity (protective conductor)', cefr: 'B2', dom: 'vde', s1: 'Vor dem Einschalten prüfen wir die Durchgängigkeit des Schutzleiters.', s1En: 'Before switching on, we verify continuity of the protective conductor.' },
        { g: 'x', sg: 'außer Betrieb nehmen', pl: 'nahm außer Betrieb • hat außer Betrieb genommen', en: 'to decommission / take out of service (Nomen-Verb)', cefr: 'B2', dom: 'vde', s1: 'Bei einem Isolationsfehler nehmen wir den betroffenen Abgang sofort außer Betrieb.', s1En: 'In case of an insulation fault, we take the affected feeder out of service immediately.' }
      ];
    }
    if (/brief|schreib|amt|behörde|vertrag/i.test(hay)) {
      return [
        { g: 'x', sg: 'Bezug nehmen auf + Akk.', pl: 'nahm Bezug • hat Bezug genommen', en: 'to refer to (formal correspondence)', cefr: 'B2', dom: 'exam', s1: 'Ich nehme Bezug auf Ihr Schreiben vom vergangenen Dienstag.', s1En: 'I refer to your letter from last Tuesday.' },
        { g: 'f', sg: 'Stellungnahme', pl: 'Stellungnahmen (-n)', en: 'formal statement / written response', cefr: 'B2', dom: 'exam', s1: 'Bitte senden Sie uns bis Freitag eine kurze schriftliche Stellungnahme.', s1En: 'Please send us a brief written statement by Friday.' },
        { g: 'x', sg: 'in Betracht ziehen', pl: 'zog in Betracht • hat in Betracht gezogen', en: 'to take into consideration (Nomen-Verb)', cefr: 'B2', dom: 'exam', s1: 'Wir sollten auch eine schrittweise Lösung in Betracht ziehen.', s1En: 'We should also consider a phased solution.' }
      ];
    }
    return [
      { g: 'm', sg: 'Zusammenhang', pl: 'Zusammenhänge (¨-e)', en: 'context / connection', cefr: 'B1–B2', dom: 'reader', s1: 'Aus dem Zusammenhang versteht man neue Wörter viel leichter.', s1En: 'New words are much easier to understand from context.' },
      { g: 'f', sg: 'Redewendung', pl: 'Redewendungen (-en)', en: 'idiom / set expression', cefr: 'B1–B2', dom: 'reader', s1: 'Diese typische deutsche Redewendung notiere ich mir sofort.', s1En: 'I immediately note down this typical German expression.' },
      { g: 'x', sg: 'Fortschritte machen', pl: 'machte Fortschritte • hat Fortschritte gemacht', en: 'to make progress', cefr: 'B1', dom: 'reader', s1: 'Mit täglichem Lesen mache ich im Deutschen spürbare Fortschritte.', s1En: 'With daily reading I am making noticeable progress in German.' }
    ];
  }

  function evaluateOfflineDeterministic(meta) {
    var title = String(meta.title || 'Uploaded German Resource').trim();
    var notes = String(meta.notes || '').trim();
    var combined = title + ' ' + notes + ' ' + String(meta.kind || '');

    /* 1. Match best existing Standfest Companion Studio */
    var matchedRoute = { sub: 'multitrackfach', label: '📖 LingQ Context Reader', track: 'media' };
    for (var i = 0; i < COMPANION_ROUTING.length; i++) {
      if (COMPANION_ROUTING[i].rx.test(combined)) {
        matchedRoute = COMPANION_ROUTING[i];
        break;
      }
    }

    var cefrMatch = combined.match(/\b(A1\s*[-–/]\s*B1|B1\s*[-–/]\s*B2|B2\s*[-–/]\s*C1|A1\s*[-–/]\s*A2|A1|A2|B1|B2|C1|C2)\b/i);
    var cefr = cefrMatch ? cefrMatch[1].toUpperCase().replace(/\s+/g, '') : 'B1–B2';
    var isReferenceOnly = /wörterbuch|dictionary|lexikon|collins|reference|nachschlagewerk/i.test(combined);

    /* 2. Check if content triggers an App-Update / Hybrid recommendation */
    var upgHit = null;
    for (var j = 0; j < CODE_UPGRADE_SIGNALS.length; j++) {
      if (CODE_UPGRADE_SIGNALS[j].rx.test(combined)) {
        upgHit = CODE_UPGRADE_SIGNALS[j];
        break;
      }
    }

    var verdict = upgHit ? upgHit.verdict : 'DIRECT_IN_APP';
    var explanation = upgHit
      ? upgHit.whyUpdate
      : ('Good news, Hennie! Standfest already has the exact engines needed to get full value from "' + title + '" (' + matchedRoute.label + ', No-Avalanche Visual Anki SRS & Buffered Weekly Scheduler). I applied the adjustments directly — no codebase app update is required.');

    return {
      verdict: verdict, /* 'DIRECT_IN_APP' | 'HYBRID' | 'APP_UPDATE' */
      title: title,
      cefr: cefr,
      track: matchedRoute.track,
      companionSub: matchedRoute.sub,
      companionLabel: matchedRoute.label,
      isReferenceOnly: isReferenceOnly || verdict === 'APP_UPDATE',
      recommendedMins: 15,
      recommendedFreq: (isReferenceOnly || verdict === 'APP_UPDATE') ? 1 : 2,
      explanation: explanation,
      gapSummary: upgHit
        ? upgHit.proposedBuild
        : ('Optional Polish Only: Build a custom chapter-by-chapter interactive quiz cartridge tailored specifically to "' + title + '" inside a lean `[LAZY]` Study Hub micro-module.'),
      affectedViews: upgHit
        ? upgHit.views
        : ('German Study Hub -> ' + matchedRoute.label + ' & My Shelf (`55-`, `53-`) — Phone & Desktop'),
      starterCards: inferStarterCardsOffline(title, notes, matchedRoute.track)
    };
  }

  /* ------------------------------------------------------------------------
     3. IN-APP ADJUSTMENT EXECUTOR + 1-TAP SNAPSHOT UNDO
     ------------------------------------------------------------------------ */
  var _undoSnapshots = {}; /* receiptId -> { shelfExisted, prevShelfCopy, shelfId, addedVocabIds } */

  function applyDirectInAppAdjustments(plan, existingShelfId) {
    var st = TELC.state;
    if (!st) return { appliedBullets: [], receiptId: 'rcp_0' };

    var rcpId = 'triage_' + Date.now().toString(36);
    var bullets = [];
    st.myShelfItems = Array.isArray(st.myShelfItems) ? st.myShelfItems : [];

    var activeWovenCount = st.myShelfItems.filter(function (x) { return x && x.weaveInSchedule; }).length;
    var shouldWeave = !plan.isReferenceOnly && activeWovenCount < 7;

    var targetShelf = null;
    var prevShelfCopy = null;
    var shelfExisted = false;

    for (var i = 0; i < st.myShelfItems.length; i++) {
      var it = st.myShelfItems[i];
      if (!it) continue;
      if ((existingShelfId && it.id === existingShelfId) || String(it.title || '').toLowerCase() === plan.title.toLowerCase()) {
        targetShelf = it;
        shelfExisted = true;
        prevShelfCopy = JSON.parse(JSON.stringify(it));
        break;
      }
    }

    if (targetShelf) {
      targetShelf.companionSub = plan.companionSub;
      targetShelf.companionLabel = plan.companionLabel;
      if (!targetShelf.track) targetShelf.track = plan.track;
      if (!targetShelf.cefr) targetShelf.cefr = plan.cefr;
      if (plan.isReferenceOnly) {
        targetShelf.weaveInSchedule = false;
        bullets.push('Configured "' + plan.title + '" on 📚 My Shelf in Reference Mode (0 min/wk schedule bloat) -> paired with ' + plan.companionLabel + '.');
      } else {
        bullets.push('Linked "' + plan.title + '" on 📚 My Shelf directly to ' + plan.companionLabel + ' (' + plan.cefr + ' • Track: ' + plan.track + ').');
      }
    } else {
      var newSid = 'shelf_' + Date.now().toString(36);
      targetShelf = {
        id: newSid,
        resId: 'triage_' + newSid,
        title: plan.title,
        authorOrPlatform: 'AI Triage Auto-Configured Resource',
        itemType: 'workbook',
        formatTag: /kindle|epub/i.test(plan.title) ? 'kindle' : 'print',
        companionSub: plan.companionSub,
        companionLabel: plan.companionLabel,
        cefr: plan.cefr,
        track: plan.track,
        currentUnit: 1,
        totalUnits: 24,
        unitLabel: 'Unit',
        minsPerSession: plan.recommendedMins || 15,
        sessionsPerWeek: plan.recommendedFreq || 2,
        weaveInSchedule: shouldWeave,
        hasLocalCover: false,
        isbn: '',
        addedAt: new Date().toISOString().slice(0, 10)
      };
      st.myShelfItems.unshift(targetShelf);
      bullets.push(
        'Added "' + plan.title + '" to 📚 My Shelf -> paired with ' + plan.companionLabel +
        (shouldWeave
          ? (' & woven at ' + targetShelf.sessionsPerWeek + 'x ' + targetShelf.minsPerSession + 'm/wk.')
          : ' (kept on Shelf without inflating active weekly minutes because 7+ resources are already woven).')
      );
    }

    /* Seed 3 tailored starter cards into Visual Anki SRS (`vocabCustomDeck`) if DIRECT or HYBRID */
    var addedVocabIds = [];
    if (plan.verdict !== 'APP_UPDATE' && Array.isArray(plan.starterCards) && plan.starterCards.length) {
      st.vocabCustomDeck = Array.isArray(st.vocabCustomDeck) ? st.vocabCustomDeck : [];
      plan.starterCards.slice(0, 4).forEach(function (sc, idx) {
        if (!sc || !sc.sg) return;
        var cleanSg = String(sc.sg).trim();
        var exists = st.vocabCustomDeck.some(function (w) {
          return w && !w.deleted && String(w.sg || '').toLowerCase() === cleanSg.toLowerCase();
        });
        if (!exists) {
          var vid = 'trg65_' + Date.now().toString(36) + '_' + idx;
          st.vocabCustomDeck.unshift({
            id: vid,
            rank: 600 + st.vocabCustomDeck.length + 1,
            g: /^(m|f|n|p|x)$/.test(sc.g || '') ? sc.g : 'x',
            sg: cleanSg,
            pl: String(sc.pl || ''),
            en: String(sc.en || ''),
            cefr: String(sc.cefr || plan.cefr || 'B2'),
            dom: String(sc.dom || plan.track || 'triage'),
            cat: '🧠 AI Triage: ' + plan.title.slice(0, 28),
            s1: String(sc.s1 || ''),
            s1En: String(sc.s1En || '')
          });
          addedVocabIds.push(vid);
        }
      });
      if (addedVocabIds.length) {
        st.vocabOrbitIds = addedVocabIds.concat(st.vocabOrbitIds || []).slice(0, 8);
        bullets.push('Seeded ' + addedVocabIds.length + ' tailored starter card(s) into 🎨 Visual Anki SRS & Words in Orbit under your No-Avalanche FSRS cap.');
      }
    }

    _undoSnapshots[rcpId] = {
      shelfExisted: shelfExisted,
      prevShelfCopy: prevShelfCopy,
      shelfId: targetShelf.id,
      addedVocabIds: addedVocabIds
    };

    TELC.saveState();
    return { appliedBullets: bullets, receiptId: rcpId, shelfId: targetShelf.id };
  }

  function undoTriageReceipt(rcpId) {
    var snap = _undoSnapshots[rcpId];
    var st = TELC.state;
    if (!snap || !st) {
      toast('Nothing to Undo', 'Snapshot was from an earlier browser session.');
      return;
    }
    if (snap.shelfExisted && snap.prevShelfCopy) {
      st.myShelfItems = (st.myShelfItems || []).map(function (it) {
        return (it && it.id === snap.shelfId) ? snap.prevShelfCopy : it;
      });
    } else {
      st.myShelfItems = (st.myShelfItems || []).filter(function (it) {
        return it && it.id !== snap.shelfId;
      });
    }
    if (snap.addedVocabIds && snap.addedVocabIds.length && Array.isArray(st.vocabCustomDeck)) {
      var dropMap = {};
      snap.addedVocabIds.forEach(function (id) { dropMap[id] = true; });
      st.vocabCustomDeck = st.vocabCustomDeck.filter(function (w) { return !(w && dropMap[w.id]); });
      if (Array.isArray(st.vocabOrbitIds)) {
        st.vocabOrbitIds = st.vocabOrbitIds.filter(function (id) { return !dropMap[id]; });
      }
    }
    delete _undoSnapshots[rcpId];
    (st.contentTriageHistoryV2490 || []).forEach(function (r) {
      if (r && r.id === rcpId) r.undone = true;
    });
    TELC.saveState();
    refreshTriageUi();
    toast('↩ Undid AI Triage Adjustments', 'Restored My Shelf & Anki SRS deck to pre-triage state.');
  }

  /* ------------------------------------------------------------------------
     4. MASTER-PROMPT-COMPLIANT ENGINEERING REQUEST BUILDER
     ------------------------------------------------------------------------ */
  function nextPatchSlug(title) {
    var slug = String(title || 'content_upgrade')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 26);
    return slug || 'content_upgrade';
  }

  function buildMasterPromptEngineeringRequest(rec, requestBlockOnly) {
    var ver = detectInstalledAppVersion();
    var slug = nextPatchSlug(rec.title);
    var appliedLine = (rec.appliedBullets && rec.appliedBullets.length)
      ? rec.appliedBullets.join(' | ')
      : 'Saved safely to My Shelf.';

    var reqSection = [
      '## My Request for This Chat',
      '',
      '**Current Installed Version:** `' + ver + '` **Affected View(s):** `' + (rec.affectedViews || 'German Study Hub & My Shelf — Both Phone & Desktop') + '` **Screenshots Attached:** `No`',
      '',
      '**What I want to fix or build (Auto-Generated by Standfest AI Content Triage):**',
      '',
      '> **Newly Uploaded Book / Content:** `' + rec.title + '` (`' + (rec.cefr || 'B1–B2') + '`)',
      '> **AI Triage Verdict:** `' + rec.verdict + '` — ' + rec.explanation,
      '> **Already Configured Automatically In-App:** ' + appliedLine,
      '> **App Update Requested:** ' + rec.gapSummary,
      '> **Architecture & Safety Guardrails:** Ship new code as a lean `[LAZY]` micro-module (`~15–28 KB`) registered in `TELC.PillarLoader` (`53-`) and `TELC.onAfterStudyRender` (`52-`) without bloating `03-command-and-shell.js`, reuse `styles/standfest-extensions.css`, enforce Strict-CSP + 95% Free-Tier `€0.00` Guard + zero blocking dialogs (`alert`/`confirm`/`prompt`), and preserve the Phone `46px` sticky bar, pure `🇩🇪⇄🇬🇧 Translate` pill (`46-`), and Pinned Floating Top Concierge Bar (`61-`).',
      '',
      'Start with **Step 1 only** (the read-only Python 3 inspection script `inspect_next_' + slug + '.py`) — zero guessing!'
    ].join('\n');

    if (requestBlockOnly) return reqSection;

    return [
      '# Standfest (`' + ver + '`) — Master-Prompt-Compliant App Update Request',
      '',
      'Act as a Principal Vanilla JS Micro-Kernel, Mobile CSS, AI/Cloud API & PWA Architect working on **Standfest (`' + ver + '`)** — a Zero-Build, Offline-First, Strict-CSP Modular Micro-Kernel PWA hosted on GitHub Pages.',
      '',
      '## Non-Negotiable Workflow & Safety Rules (Follow Strictly in Order)',
      '',
      '1. **Step 1 Only (Diagnostic-First Inspection — Zero Guessing):** Generate a single read-only Python 3 script (`inspect_next_' + slug + '.py`) inspecting only the relevant live files/lines on disk and writing a compact `.txt` report. Wait for me to attach the `.txt` report before proposing code edits.',
      '2. **Step 2 (Root-Cause Audit, Pros/Cons, `€0.00` Cloud Check & Questions):** Quote exact file names/lines, check existing Google Cloud Suite APIs under the **95% Free-Tier `€0.00` Guard**, verify `PillarLoader` (`53-`), `RenderBus` (`52-`), `ColdArchive` (`54-`), `PinnedConciergeBar` (`61-`) & Phone `46px` UX health, and ask concise Clarifying Questions with **Recommended Defaults**.',
      '3. **Step 2B (Interactive Phone `390px` + Desktop `PC` HTML Preview):** Generate a compact interactive HTML preview for any UI/flow addition and wait for my explicit approval.',
      '4. **Step 3 (Sequential One-At-A-Time Raw-String Micro-Patches):**',
      '   - Deliver **STRICTLY ONE** idempotent Python 3 micro-patch script per message (`MP1 -> MP2 -> ... -> MPN`), waiting for `"ok"` / `"next"` between scripts.',
      '   - Always embed JS/CSS inside **raw triple-quoted Python strings (`r' + '""' + '"...' + '""' + '"`)** (never `f' + '""' + '"...' + '""' + '"`) and validate every `.js` file with **BOTH** `node --check` (auto-detecting Windows paths) AND a built-in Python lexical quote/apostrophe sanity check.',
      '   - Enforce Strict-CSP (zero inline handlers, zero `eval`, zero `alert`/`confirm`/`prompt`), local PII scrubbing (`57-`), and defer atomic `STAMP` bump, `index.html`, and `sw.js` `CACHE_NAME` + `APP_SHELL` 100% parity gates to the final `MPN`.',
      '5. **Post-Patch Deliverables (`MPN`):** Provide the grouped **Exact GitHub Upload Checklist**, automatically self-update `standfest-master-engineering-request-prompt-template.md` (prompting me to download), and give a brief **Proactive Architecture & Structure Advisory**.',
      '',
      '---',
      '',
      reqSection
    ].join('\n');
  }

  /* ------------------------------------------------------------------------
     5. LIVE GEMINI `FAST` TRIAGE ORCHESTRATOR (WITH INSTANT OFFLINE FALLBACK)
     ------------------------------------------------------------------------ */
  var ui = {
    busy: false,
    manualTitle: '',
    manualNotes: '',
    showPromptBox: false,
    promptMode: 'full',      /* 'full' | 'request_only' */
    lastKnownTopShelfId: ''
  };

  function finalizeAndStoreTriagePlan(plan, existingShelfId, silentIfDirect) {
    var execRes = applyDirectInAppAdjustments(plan, existingShelfId);
    var rec = {
      id: execRes.receiptId,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      verdict: plan.verdict,
      title: plan.title,
      cefr: plan.cefr,
      track: plan.track,
      companionSub: plan.companionSub,
      companionLabel: plan.companionLabel,
      explanation: plan.explanation,
      gapSummary: plan.gapSummary,
      affectedViews: plan.affectedViews,
      appliedBullets: execRes.appliedBullets,
      undone: false
    };

    if (TELC.state) {
      TELC.state.contentTriageHistoryV2490 = Array.isArray(TELC.state.contentTriageHistoryV2490)
        ? TELC.state.contentTriageHistoryV2490
        : [];
      TELC.state.contentTriageHistoryV2490.unshift(rec);
      if (TELC.state.contentTriageHistoryV2490.length > 15) {
        TELC.state.contentTriageHistoryV2490.length = 15;
      }
      TELC.saveState();
    }

    ui.showPromptBox = (rec.verdict !== 'DIRECT_IN_APP');
    refreshTriageUi();

    if (rec.verdict === 'DIRECT_IN_APP') {
      if (!silentIfDirect) {
        toast('🟢 AI Triage: Wired Directly In-App!', '"' + rec.title + '" linked to ' + rec.companionLabel + ' (no app update needed).');
      }
    } else if (rec.verdict === 'HYBRID') {
      toast('🟡 AI Triage: In-App Wired + App Update Available!', 'Applied Shelf & SRS setup now, and generated a Master-Prompt upgrade request.');
    } else {
      toast('🔵 AI Triage: App Update Recommended', 'Saved in Reference Mode & generated your exact Standfest Master Prompt!');
    }
    return rec;
  }

  function triageUploadedResource(meta, existingShelfId) {
    /* __V2500_MP1_TRIAGE_CALLAI_FIXED__ */
    var cleanTitle = String((meta && meta.title) || '').trim();
    if (!cleanTitle || ui.busy) return;

    var basePlan = evaluateOfflineDeterministic(meta);

    /* Sample Quick-Test Verdict buttons resolve instantaneously in 0ms (zero spinner wait, zero token spend) */
    if (meta && meta.kind === 'demo') {
      finalizeAndStoreTriagePlan(basePlan, existingShelfId, false);
      return;
    }

    /* Enhance real uploads/books via Personal Gemini FAST router with 2nd-arg callback + 12s watchdog */
    if (typeof TELC.callAI === 'function' && (!TELC.hasPersonalKey || TELC.hasPersonalKey())) {
      ui.busy = true;
      refreshTriageUi();

      var settled = false;
      var finishOnce = function (finalPlan) {
        if (settled) return;
        settled = true;
        clearTimeout(watchdogTimer);
        ui.busy = false;
        finalizeAndStoreTriagePlan(finalPlan || basePlan, existingShelfId, false);
      };

      var watchdogTimer = setTimeout(function () {
        finishOnce(basePlan);
      }, 12000);

      var sys = [
        'You are the Principal Curriculum & Micro-Kernel Triage Architect inside Standfest (a 68-module German learning PWA).',
        'Existing built-in Standfest studios (NO code update needed if these cover the upload):',
        '- `ponsdict`: PONS Visual Dictionary & lookups',
        '- `atomicergo`: Grammatik aktiv 2-page split drills, der/die/das spatial anchors, Nomen-Verb-Verbindungen, Satzklammer & C1/DIN VDE Register Transformer',
        '- `multitrackfach`: 5 Tracks, DIN VDE 0100/IT/Corporate/FSP/Legal/Handwerk Fachsprache, LingQ Known-Word Context Reader, DWDS & Story RPGs',
        '- `cloze` / `write` / `grammar` / `verbs` / `sentbuilder` / `vocab` (Visual Anki SRS) / `mockexams` (telc/Goethe timed exams) / `oral` (Speaking Studio & Grammar Coach)',
        '- `audiolabocr`: Street-Noise slider, 3s Pimsleur Commute Reflex, Shadow-Compare, 0-PII Behoerdenpost & Handwritten Paper Exam OCR',
        '- `readinessreport`: 5-Sec CEFR Report Card & 90/10 Dual-Transcript YouTube Wrapper',
        'Decide honestly:',
        '1. Set "verdict" to "DIRECT_IN_APP" if Standfest already supports this book/content well via existing studios.',
        '2. Set "verdict" to "HYBRID" if we should link it + seed starter SRS cards now, AND a specialized new `[LAZY]` micro-module would give meaningfully better ROI.',
        '3. Set "verdict" to "APP_UPDATE" if using it properly requires new UI/audio/binary-import code.',
        'Return ONLY valid JSON:',
        '{"verdict":"DIRECT_IN_APP"|"HYBRID"|"APP_UPDATE","cefr":"B1-B2","companionSub":"ponsdict"|"atomicergo"|"multitrackfach"|"cloze"|"write"|"grammar"|"verbs"|"vocab"|"mockexams"|"oral"|"audiolabocr"|"readinessreport","companionLabel":"short icon + studio name","isReferenceOnly":boolean,"explanation":"warm 2-sentence explanation to Hennie","gapSummary":"specific `[LAZY]` micro-module feature description for an app update","affectedViews":"exact Standfest views/modules affected","starterCards":[{"g":"m"|"f"|"n"|"x","sg":"German noun without article or chunk","pl":"plural or principal parts","en":"English meaning","s1":"German example sentence","s1En":"English translation"}]}'
      ].join('\n');

      TELC.callAI({
        taskId: 'v2490-content-triage',
        tier: 'FAST',
        _skipLifeContext: true,
        expectJson: true,
        system: sys,
        prompt: 'Newly uploaded book/content: "' + cleanTitle + '"\nNotes/Author/Format: ' + String((meta && meta.notes) || (meta && meta.kind) || 'User upload')
      }, function (res, err) {
        if (!err && res && /^(?:DIRECT_IN_APP|HYBRID|APP_UPDATE)$/.test(res.verdict || '')) {
          finishOnce(Object.assign({}, basePlan, {
            verdict: res.verdict,
            cefr: String(res.cefr || basePlan.cefr),
            companionSub: String(res.companionSub || basePlan.companionSub),
            companionLabel: String(res.companionLabel || basePlan.companionLabel),
            isReferenceOnly: typeof res.isReferenceOnly === 'boolean' ? res.isReferenceOnly : basePlan.isReferenceOnly,
            explanation: String(res.explanation || basePlan.explanation),
            gapSummary: String(res.gapSummary || basePlan.gapSummary),
            affectedViews: String(res.affectedViews || basePlan.affectedViews),
            starterCards: (Array.isArray(res.starterCards) && res.starterCards.length) ? res.starterCards : basePlan.starterCards
          }));
        } else {
          finishOnce(basePlan);
        }
      });
      return;
    }

    finalizeAndStoreTriagePlan(basePlan, existingShelfId, false);
  }

  /* ------------------------------------------------------------------------
     6. UI RENDERERS (EMBEDDED BANNER ON MY SHELF + FULL STUDIO PLUGIN)
     ------------------------------------------------------------------------ */
  function getVerdictTheme(verdict) {
    if (verdict === 'DIRECT_IN_APP') {
      return {
        badge: '🟢 VERDICT: 100% HANDLED DIRECTLY IN-APP (APPLIED AUTOMATICALLY!)',
        badgeCls: 'bg-emerald-600 text-white',
        borderCls: 'border-emerald-400'
      };
    }
    if (verdict === 'HYBRID') {
      return {
        badge: '🟡 VERDICT: HYBRID — IN-APP ADJUSTMENTS APPLIED + APP UPDATE PROMPT READY',
        badgeCls: 'bg-amber-400 text-slate-950',
        borderCls: 'border-amber-400'
      };
    }
    return {
      badge: '🔵 VERDICT: APP UPDATE RECOMMENDED (MASTER PROMPT GENERATED BELOW)',
      badgeCls: 'bg-sky-600 text-white',
      borderCls: 'border-sky-400'
    };
  }

  function renderLatestVerdictAndPromptHtml(compactMode) {
    var st = TELC.state || {};
    var hist = Array.isArray(st.contentTriageHistoryV2490) ? st.contentTriageHistoryV2490 : [];
    var latest = hist[0] || null;

    var quickInputHtml =
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<input type="text" data-v2490t-in="manualTitle" value="' + esc(ui.manualTitle) + '" placeholder="New book, Kindle title, PDF/EPUB or course name..." class="in flex-1 min-w-[195px] text-xs font-semibold" />' +
        (!compactMode
          ? '<input type="text" data-v2490t-in="manualNotes" value="' + esc(ui.manualNotes) + '" placeholder="Optional notes (e.g. IPA audio, VDE schematics, B2 stories)..." class="in flex-1 min-w-[195px] text-xs" />'
          : '') +
        '<button type="button" data-v2490t-act="run-manual-triage" class="bp !py-1.5 !px-3 text-xs font-extrabold">' +
          (ui.busy ? '⏳ Checking...' : '🧠 Check &amp; Adapt / Build Prompt') +
        '</button>' +
      '</div>';

    if (!latest) {
      /* __V2500_MP5_SLIM_IDLE_SHELF_TRIAGE__ */
      if (compactMode) {
        return '<div id="v2490-triage-card" class="sf70-subpanel flex flex-wrap items-center justify-between gap-2 text-xs border-indigo-200">' +
          '<span class="font-bold">🧠 <strong>AI Upload Triage Active:</strong> Auto-evaluates any new book cover or PDF/.EPUB you add.</span>' +
          '<button type="button" data-v2490t-act="open-companion" data-sub="triagearchitect" class="bg !py-0.5 !px-2.5 !text-[11px] font-extrabold">Open Triage Studio &rarr;</button>' +
        '</div>';
      }
      return '<div id="v2490-triage-card" class="sf70-panel space-y-2.5 text-xs border-indigo-300">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<div class="text-[10px] font-black uppercase tracking-wider text-indigo-600">AUTO-RUNS ON BOOK COVER SNAP, SHELF ADD &amp; PDF/.EPUB UPLOAD</div>' +
            '<h4 class="text-sm font-black">🧠 AI Content Upload Triage &amp; Master-Prompt Architect</h4>' +
            '<p class="opacity-75">Whenever you add a book or upload content, AI wires what Standfest can handle directly or informs you and builds a Master-Prompt-compliant app update request.</p>' +
          '</div>' +
        '</div>' +
        quickInputHtml +
      '</div>';
    }

    var th = getVerdictTheme(latest.verdict);
    var promptStr = buildMasterPromptEngineeringRequest(latest, ui.promptMode === 'request_only');
    var canUndo = Boolean(_undoSnapshots[latest.id] && !latest.undone);

    return '<div id="v2490-triage-card" class="sf70-panel border-2 ' + th.borderCls + ' space-y-2.5 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="px-2.5 py-1 rounded-lg font-black text-[11px] ' + th.badgeCls + '">' + esc(th.badge) + '</span>' +
          '<span class="text-[11px] font-mono opacity-70">' + esc(latest.createdAt) + '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          (latest.companionSub
            ? '<button type="button" data-v2490t-act="open-companion" data-sub="' + esc(latest.companionSub) + '" class="ba !py-1 !px-2.5 text-[11px] font-extrabold">🚀 ' + esc(latest.companionLabel || 'Open Studio') + ' &rarr;</button>'
            : '') +
          (canUndo
            ? '<button type="button" data-v2490t-act="undo-triage" data-id="' + esc(latest.id) + '" class="bg !py-1 !px-2.5 text-[11px] font-bold">↩ Undo</button>'
            : '') +
          '<button type="button" data-v2490t-act="toggle-prompt-pane" class="bp !py-1 !px-2.5 text-[11px] font-extrabold">' +
            (ui.showPromptBox ? '▴ Hide Update Prompt' : '🛠️ View / Copy App-Update Prompt ▾') +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="text-sm font-black">📘 Triaged Upload: ' + esc(latest.title) + ' <span class="tg bg-indigo-100 text-indigo-900 ml-1">' + esc(latest.cefr || 'B1–B2') + '</span></div>' +
      '<p class="font-medium leading-relaxed">' + esc(latest.explanation) + '</p>' +

      ((latest.appliedBullets && latest.appliedBullets.length)
        ? '<div class="sf70-subpanel space-y-1">' +
            '<div class="font-black text-[11px] uppercase text-emerald-700">✓ Direct Adjustments Applied Automatically In Standfest:</div>' +
            '<ul class="list-disc pl-4 space-y-0.5 font-semibold">' +
              latest.appliedBullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') +
            '</ul>' +
          '</div>'
        : '') +

      (ui.showPromptBox
        ? '<div class="p-3 rounded-2xl bg-slate-950 text-slate-100 border border-indigo-500/40 space-y-2">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div>' +
                '<span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-600 text-white">STANDFEST MASTER-PROMPT ARCHITECT • ALL 6 WORKFLOW RULES LOCKED</span>' +
                '<div class="font-black text-white mt-0.5">🛠️ Ready-to-Paste Engineering Prompt for App Update</div>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<button type="button" data-v2490t-act="copy-req-only" class="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-[11px]">📋 Copy Request Block</button>' +
                '<button type="button" data-v2490t-act="copy-full-prompt" class="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[11px]">📋 Copy Full Master Prompt</button>' +
                '<button type="button" data-v2490t-act="save-to-geistesblitz" class="px-2.5 py-1 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px]">💡 Save to Geistesblitz</button>' +
              '</div>' +
            '</div>' +
            '<textarea rows="10" readonly class="w-full p-2.5 rounded-xl bg-slate-900 text-emerald-300 border border-slate-800 font-mono text-[11px] leading-relaxed focus:outline-none">' +
              esc(promptStr) +
            '</textarea>' +
          '</div>'
        : '') +

      '<div class="pt-1.5 border-t border-slate-200/70">' + quickInputHtml + '</div>' +
    '</div>';
  }

  function renderFullTriageStudioPlugin() {
    var st = TELC.state || {};
    var hist = Array.isArray(st.contentTriageHistoryV2490) ? st.contentTriageHistoryV2490 : [];

    return '<div id="v2490-triage-studio-root" class="space-y-3">' +
      renderLatestVerdictAndPromptHtml(false) +

      /* Sample Test Scenarios + Auto-Upload Toggle */
      '<div class="sf70-panel space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="font-black">⚡ Quick-Test Sample Upload Verdicts (or Upload Any Book Cover / PDF / .EPUB):</div>' +
          '<label class="inline-flex items-center gap-1.5 font-bold cursor-pointer">' +
            '<input type="checkbox" data-v2490t-chk="autoUpload" ' + (st.contentTriageAutoOnUpload !== false ? 'checked' : '') + ' />' +
            '<span>Auto-Triage New Shelf Books &amp; PDF/EPUB Uploads</span>' +
          '</label>' +
        '</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-v2490t-act="demo-triage" data-title="Dino lernt Deutsch — Sturm auf Bremen (A2-B1 Reader)" data-notes="Short city story chapters with glossary" class="bg !py-1 !px-2.5 text-[11px] font-bold">🟢 Test 100% Direct In-App</button>' +
          '<button type="button" data-v2490t-act="demo-triage" data-title="VDE-Schriftenreihe: DIN VDE 0100-600 Schaltplan-Symbole & Messprotokolle" data-notes="Interactive schematic symbols and test report tables" class="bg !py-1 !px-2.5 text-[11px] font-bold">🟡 Test Hybrid + Update Prompt</button>' +
          '<button type="button" data-v2490t-act="demo-triage" data-title="Aussprache-Trainer Deutsch: IPA Minimal-Pair & Pitch Course" data-notes="Blind-ear IPA phoneme minimal pairs u/ü and o/ö" class="bg !py-1 !px-2.5 text-[11px] font-bold">🔵 Test App-Update Prompt</button>' +
        '</div>' +
      '</div>' +

      /* Recent Triage Log */
      (hist.length > 1
        ? '<div class="sf70-panel space-y-2 text-xs">' +
            '<div class="font-black">📜 Recent Content Upload Triage History (' + hist.length + '):</div>' +
            '<div class="space-y-1.5">' +
              hist.slice(1, 8).map(function (h, idx) {
                var t = getVerdictTheme(h.verdict);
                return '<div class="sf70-subpanel flex flex-wrap items-center justify-between gap-2">' +
                  '<div class="min-w-0 flex-1">' +
                    '<div class="font-extrabold truncate">' + esc(h.title) + ' <span class="px-1.5 py-0.5 rounded text-[10px] font-black ml-1 ' + t.badgeCls + '">' + esc(h.verdict) + '</span></div>' +
                    '<div class="text-[11px] opacity-75 truncate">' + esc(h.explanation) + '</div>' +
                  '</div>' +
                  '<button type="button" data-v2490t-act="promote-hist" data-idx="' + (idx + 1) + '" class="bg !py-1 !px-2.5 text-[11px] font-bold shrink-0">Inspect / Prompt</button>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>'
        : '') +
    '</div>';
  }

  function injectTriageBannerIntoShelfAndPdfStudios() {
    var st = TELC.state;
    /* __V2501_HOTFIX_65__ */\n    if (!st || st.activeTab !== 'study' || st.studyHubOverviewOpenV2500) return;

    /* Mount compact AI Triage Card inside My Shelf (`shelfvault`) right below its top nav bar */
    if (st.studySubTab === 'shelfvault') {
      var shelfRoot = document.getElementById('v2470-shelfvault-root');
      if (shelfRoot && !shelfRoot.querySelector('#v2490-triage-card')) {
        var wrap = document.createElement('div');
        wrap.innerHTML = renderLatestVerdictAndPromptHtml(true);
        if (wrap.firstElementChild) {
          if (shelfRoot.children.length > 1) {
            shelfRoot.insertBefore(wrap.firstElementChild, shelfRoot.children[1]);
          } else {
            shelfRoot.appendChild(wrap.firstElementChild);
          }
        }
      }
    }
  }

  function refreshTriageUi() {
    var studioRoot = document.getElementById('v2490-triage-studio-root');
    if (studioRoot) {
      var tmp = document.createElement('div');
      tmp.innerHTML = renderFullTriageStudioPlugin();
      if (tmp.firstElementChild) {
        studioRoot.replaceWith(tmp.firstElementChild);
        return;
      }
    }
    var cardEl = document.getElementById('v2490-triage-card');
    if (cardEl) {
      var tmp2 = document.createElement('div');
      tmp2.innerHTML = renderLatestVerdictAndPromptHtml(true);
      if (tmp2.firstElementChild) {
        cardEl.replaceWith(tmp2.firstElementChild);
        return;
      }
    }
    injectTriageBannerIntoShelfAndPdfStudios();
  }

  /* ------------------------------------------------------------------------
     7. AUTO-WATCHERS FOR NEW SHELF BOOKS (`55-`) & PDF/EPUB UPLOADS (`40-`)
     ------------------------------------------------------------------------ */
  function snapshotTopShelfId() {
    var items = (TELC.state && TELC.state.myShelfItems) || [];
    return (items[0] && items[0].id) ? String(items[0].id) : '';
  }
  ui.lastKnownTopShelfId = snapshotTopShelfId();

  /* Watch My Shelf Save & Catalog-Add clicks (non-intrusive capture -> post-save check) */
  document.addEventListener('click', function (ev) {
    var shelfBtn = ev.target && ev.target.closest
      ? ev.target.closest('[data-v2470-act="save-shelf-item"], [data-v2470-act="add-catalog-to-shelf"]')
      : null;
    if (shelfBtn && TELC.state && TELC.state.contentTriageAutoOnUpload !== false) {
      var beforeTop = snapshotTopShelfId();
      setTimeout(function () {
        var afterItems = (TELC.state && TELC.state.myShelfItems) || [];
        var newest = afterItems[0];
        if (newest && newest.id && newest.id !== beforeTop) {
          ui.lastKnownTopShelfId = newest.id;
          triageUploadedResource(
            {
              title: newest.title,
              notes: (newest.authorOrPlatform || '') + ' • ' + (newest.cefr || ''),
              kind: newest.itemType || 'book'
            },
            newest.id
          );
        }
      }, 60);
    }

    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2490t-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-v2490t-act');
    var st = TELC.state;
    if (!st) return;

    if (act === 'run-manual-triage') {
      if (!ui.manualTitle.trim()) {
        toast('Enter a Book or Content Title', 'Type the name of the book, PDF, EPUB, or course you uploaded.');
        return;
      }
      var t = ui.manualTitle.trim();
      var n = ui.manualNotes.trim();
      ui.manualTitle = '';
      ui.manualNotes = '';
      triageUploadedResource({ title: t, notes: n, kind: 'manual' }, '');
    } else if (act === 'demo-triage') {
      triageUploadedResource(
        {
          title: btn.getAttribute('data-title') || '',
          notes: btn.getAttribute('data-notes') || '',
          kind: 'demo'
        },
        ''
      );
    } else if (act === 'toggle-prompt-pane') {
      ui.showPromptBox = !ui.showPromptBox;
      refreshTriageUi();
    } else if (act === 'copy-full-prompt' || act === 'copy-req-only') {
      var rec = (st.contentTriageHistoryV2490 || [])[0];
      if (!rec) return;
      ui.promptMode = act === 'copy-req-only' ? 'request_only' : 'full';
      var outTxt = buildMasterPromptEngineeringRequest(rec, ui.promptMode === 'request_only');
      copyTextStrictSafe(outTxt);
      refreshTriageUi();
      toast(
        ui.promptMode === 'request_only' ? '📋 Copied Master-Prompt Request Block!' : '📋 Copied Full Master Engineering Prompt!',
        'Ready to paste directly into your AI coding chat to build this app update.'
      );
    } else if (act === 'save-to-geistesblitz') {
      var recGb = (st.contentTriageHistoryV2490 || [])[0];
      if (!recGb) return;
      var reqMd = buildMasterPromptEngineeringRequest(recGb, true);
      st.geistesblitzIdeas = Array.isArray(st.geistesblitzIdeas) ? st.geistesblitzIdeas : [];
      st.geistesblitzIdeas.unshift({
        id: 'gb_triage_' + Date.now().toString(36),
        cat: 'upgrade',
        ctx: '🧠 AI Content Triage',
        text: '[App Update for "' + recGb.title + '"] ' + recGb.gapSummary + '\n\n' + reqMd,
        done: false,
        createdAt: new Date().toISOString()
      });
      TELC.saveState(true);
      toast('💡 Saved to Geistesblitz App-Upgrades Vault!', 'Press Ctrl+I (or tap 💡) anytime to copy or review all queued app upgrades.');
    } else if (act === 'undo-triage') {
      undoTriageReceipt(btn.getAttribute('data-id') || '');
    } else if (act === 'open-companion') {
      var targetSub = btn.getAttribute('data-sub') || 'atomicergo';
      st.activeTab = 'study';
      st.studySubTab = targetSub;
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'promote-hist') {
      var hIdx = Number(btn.getAttribute('data-idx') || 0);
      var list = st.contentTriageHistoryV2490 || [];
      if (list[hIdx]) {
        var picked = list.splice(hIdx, 1)[0];
        list.unshift(picked);
        ui.showPromptBox = true;
        TELC.saveState();
        refreshTriageUi();
      }
    }
  });

  /* Auto-detect PDF / .EPUB file uploads across Study Hub (e.g. Module 40 Book Studio) */
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;

    if (el.getAttribute('data-v2490t-chk') === 'autoUpload' && TELC.state) {
      TELC.state.contentTriageAutoOnUpload = Boolean(el.checked);
      TELC.saveState();
      return;
    }

    if (el.tagName === 'INPUT' && el.type === 'file' && TELC.state && TELC.state.contentTriageAutoOnUpload !== false) {
      /* Skip camera OCR inputs handled separately (book-cover triggers on Shelf Save; mail/paper are exam/letter scans) */
      if (el.hasAttribute('data-v2470-file') || el.hasAttribute('data-v2470c-file') || el.hasAttribute('data-v2480d-file')) {
        return;
      }
      var f = el.files && el.files[0];
      if (!f || !f.name) return;
      if (/\.(?:pdf|epub|apkg|tsv|csv|txt|vtt|mp3|m4b)$/i.test(f.name)) {
        var cleanBookName = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        var ext = (f.name.split('.').pop() || '').toUpperCase();
        var mb = +(f.size / (1024 * 1024)).toFixed(1);
        setTimeout(function () {
          triageUploadedResource(
            {
              title: cleanBookName + ' (' + ext + ')',
              notes: 'Uploaded ' + ext + ' file (' + mb + ' MB) in Standfest Book/Media Studio',
              kind: ext
            },
            ''
          );
        }, 180);
      }
    }
  });

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var k = el.getAttribute('data-v2490t-in');
    if (k && Object.prototype.hasOwnProperty.call(ui, k)) {
      ui[k] = el.value;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.getAttribute && ev.target.getAttribute('data-v2490t-in')) {
      ev.preventDefault();
      if (ui.manualTitle.trim() && !ui.busy) {
        var t = ui.manualTitle.trim();
        var n = ui.manualNotes.trim();
        ui.manualTitle = '';
        ui.manualNotes = '';
        triageUploadedResource({ title: t, notes: n, kind: 'manual' }, '');
      }
    }
  });

  /* Register Dedicated Study Hub Plugin + Render Bus Hook on My Shelf */
  if (typeof TELC.definePlugin === 'function') {
    TELC.definePlugin('triagearchitect', {
      label: '🧠 AI Content Triage & Prompt Architect',
      group: '🎯 Exams & Roadmap',
      keywords: 'triage upload book pdf epub ai adapt update master prompt architect upgrade geistesblitz',
      defaults: SYNCED_DEFAULTS,
      factory: function () {
        return {
          render: renderFullTriageStudioPlugin
        };
      }
    });
    if (TELC.studyModules && !TELC.studyModules.triagearchitect && typeof TELC.mountPlugins === 'function') {
      try { TELC.mountPlugins(); } catch (e) {}
    }
  }

  if (typeof TELC.onAfterStudyRender === 'function') {
    TELC.onAfterStudyRender('v2490-shelf-triage-banner', 72, injectTriageBannerIntoShelfAndPdfStudios);
  }

  TELC.ContentTriageArchitect = {
    triageUploadedResource: triageUploadedResource,
    buildMasterPromptEngineeringRequest: buildMasterPromptEngineeringRequest,
    openStudio: function () {
      if (TELC.state) {
        TELC.state.activeTab = 'study';
        TELC.state.studySubTab = 'triagearchitect';
        TELC.saveState();
        if (typeof TELC.renderMain === 'function') TELC.renderMain();
      }
    }
  };
})();
