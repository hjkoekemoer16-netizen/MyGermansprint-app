/* =====================================================================
   MODULE 30 (Standfest v23.4): GLOBAL FLOATING "💡 GEISTESBLITZ" VAULT
   - Persistent Right/Left Edge Tab & Slide-Out Idea/Memory Drawer
   - 6 Tags: App Upgrade, Home/General, Work/Eng., Family, Faith & German
   - Hands-Free EN/DE Voice Dictation, ⭐ Pinning & Non-Destructive Promote
   - Combined A+B AI Teacher Spark Studio (Explain, Cloze, 4-Step Speaking)
   ===================================================================== */
/* __V234_MP3_GEISTESBLITZ_VAULT__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    geistesblitzIdeas: [],
    geistesblitzOpen: false,
    geistesblitzSide: 'right',
    geistesblitzTagDraft: 'app',
    geistesblitzFilter: 'active',
    geistesblitzSearch: '',
    geistesblitzMicLang: 'en-US'
  });

  var TAG_META = {
    app:    { id:'app',    icon:'🛠️', short:'App',    label:'🛠️ App Upgrade',    cls:'bg-violet-100 text-violet-900 border-violet-300' },
    home:   { id:'home',   icon:'🏠', short:'Home',   label:'🏠 Home / General', cls:'bg-slate-100 text-slate-800 border-slate-300' },
    work:   { id:'work',   icon:'💼', short:'Work',   label:'💼 Work / Eng.',    cls:'bg-sky-100 text-sky-950 border-sky-300' },
    family: { id:'family', icon:'👨‍👩‍👦‍👦', short:'Family', label:'👨‍👩‍👦‍👦 Family',         cls:'bg-teal-100 text-teal-950 border-teal-300' },
    faith:  { id:'faith',  icon:'✝️', short:'Faith',  label:'✝️ Faith',          cls:'bg-amber-100 text-amber-950 border-amber-300' },
    german: { id:'german', icon:'🇩🇪', short:'German', label:'🇩🇪 German',         cls:'bg-indigo-100 text-indigo-900 border-indigo-300' }
  };
  var TAG_ORDER = ['app', 'home', 'work', 'family', 'faith', 'german'];

  var ui = {
    draftText: '',
    draftPinned: false,
    editId: '',
    editText: '',
    editTag: 'home',
    delAskId: '',
    micOn: false,
    sr: null,
    busyAnkiId: '',
    activeTeacherSpark: null,
    teacherExplainRes: null
  };

  function getTodayIso() {
    return (TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }

  function fmtShortDate(ts, fallbackIso) {
    if (ts && isFinite(ts)) {
      try {
        return new Date(Number(ts)).toLocaleDateString([], { month: 'short', day: 'numeric' });
      } catch (e) {}
    }
    return fallbackIso || getTodayIso();
  }

  function detectCurrentContextLabel() {
    var st = TELC.state || {};
    var tab = st.activeTab || 'command';
    if (tab === 'command') return 'Daily Command';
    if (tab === 'faith') return 'Faith';
    if (tab === 'exercise') return 'Exercise';
    if (tab === 'family') return 'Family';
    if (tab === 'household') return 'Habits of the Household';
    if (tab === 'trips') return 'Trips & Travel';
    if (tab === 'settings') return 'Settings';
    if (tab === 'study') {
      var sub = st.studySubTab || 'teachermode';
      var subNames = {
        teachermode:'AI Teacher', roadmap:'Roadmap', mockexams:'Mock Exams', vgm:'Visual Maps',
        grammar:'Grammar', verbs:'Verb Mastery', sentbuilder:'Sentence Builder', vocab:'Anki Vocab',
        lessons:'SB Signals', cloze:'Cloze Sim', drills:'7 Repair Cards', write:'25m Briefe',
        oral: st.speakingSubTab === 'academy' ? 'Speaking Academy' : (st.speakingSubTab === 'capture' ? 'Speech Capture' : 'Oral Studio'),
        corrections:'Corrections Vault'
      };
      return 'Study: ' + (subNames[sub] || sub);
    }
    return 'Standfest';
  }

  function getLiveIdeas() {
    var raw = (TELC.state && Array.isArray(TELC.state.geistesblitzIdeas)) ? TELC.state.geistesblitzIdeas : [];
    return raw.filter(function (it) { return it && it.id && !it.deleted; });
  }

  function getFilteredIdeas() {
    var st = TELC.state, flt = st.geistesblitzFilter || 'active';
    var q = String(st.geistesblitzSearch || '').trim().toLowerCase();
    var list = getLiveIdeas().filter(function (it) {
      var isDone = Boolean(it.done);
      if (flt === 'done') { if (!isDone) return false; }
      else if (flt === 'pinned') { if (isDone || !it.pinned) return false; }
      else if (flt === 'active') { if (isDone) return false; }
      else if (TAG_META[flt]) { if (isDone || it.tag !== flt) return false; }
      if (q) {
        var hay = (String(it.text || '') + ' ' + String(it.capturedIn || '') + ' ' + String((TAG_META[it.tag] && TAG_META[it.tag].label) || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (Number(b.createdAt || b.updatedAt) || 0) - (Number(a.createdAt || a.updatedAt) || 0);
    });
    return list;
  }

  /* ==================== VOICE-TO-IDEA DICTATION (EN / DE) ==================== */
  function stopGbMic() {
    ui.micOn = false;
    if (ui.sr) {
      var prevSr = ui.sr;
      ui.sr = null;
      try { prevSr.stop(); } catch (e) {}
    }
  }

  function toggleGbMic() {
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) {
      TELC.showToast('Voice Dictation Unavailable', 'Browser SpeechRecognition requires Chrome or Edge.', false);
      return;
    }
    if (ui.micOn) {
      stopGbMic();
      renderGeistesblitzShell(true);
      return;
    }
    stopGbMic();
    if (TELC.StudioTTS && TELC.StudioTTS.stop) TELC.StudioTTS.stop();
    try {
      var r = new Rec();
      r.lang = (TELC.state.geistesblitzMicLang === 'de-DE') ? 'de-DE' : 'en-US';
      r.continuous = true;
      r.interimResults = false;
      ui.sr = r;
      ui.micOn = true;
      renderGeistesblitzShell(true);

      r.addEventListener('result', function (ev) {
        if (ui.sr !== r) return;
        var chunk = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) chunk += ev.results[i][0].transcript + ' ';
        }
        if (chunk.trim()) {
          var inp = document.getElementById('gb-composer-in');
          var cur = inp ? inp.value : ui.draftText;
          ui.draftText = (String(cur || '').trim() + ' ' + chunk.trim()).trim();
          if (inp) inp.value = ui.draftText;
        }
      });
      r.addEventListener('error', function (ev) {
        if (ui.sr !== r) return;
        if (ev && ev.error === 'no-speech') return;
        stopGbMic();
        renderGeistesblitzShell(true);
      });
      r.addEventListener('end', function () {
        if (ui.sr !== r) return;
        if (ui.micOn) {
          try { r.start(); return; } catch (e) {}
        }
        stopGbMic();
        renderGeistesblitzShell(true);
      });
      r.start();
    } catch (e) {
      stopGbMic();
      renderGeistesblitzShell(true);
    }
  }

  /* ==================== CRUD & MARKDOWN EXPORT ==================== */
  function saveNewIdea() {
    var inp = document.getElementById('gb-composer-in');
    var txt = String((inp ? inp.value : ui.draftText) || '').trim();
    if (!txt) {
      TELC.showToast('Write or Dictate a Spark First', 'Type an idea/reminder or tap 🎙️ to dictate.', false);
      if (inp) inp.focus();
      return;
    }
    stopGbMic();
    var st = TELC.state, now = Date.now(), tag = TAG_META[st.geistesblitzTagDraft] ? st.geistesblitzTagDraft : 'home';
    var entry = {
      id: 'gb_' + now + '_' + Math.floor(Math.random() * 999),
      text: txt,
      tag: tag,
      pinned: Boolean(ui.draftPinned),
      done: false,
      capturedIn: detectCurrentContextLabel(),
      dateId: getTodayIso(),
      promoted: {},
      createdAt: now,
      updatedAt: now,
      deleted: false
    };
    st.geistesblitzIdeas = st.geistesblitzIdeas || [];
    st.geistesblitzIdeas.unshift(entry);
    if (st.geistesblitzFilter !== 'active' && st.geistesblitzFilter !== tag && !(st.geistesblitzFilter === 'pinned' && entry.pinned)) {
      st.geistesblitzFilter = 'active';
    }
    ui.draftText = '';
    ui.draftPinned = false;
    TELC.saveState(true);
    renderGeistesblitzShell(false);
    var nextIn = document.getElementById('gb-composer-in');
    if (nextIn) { nextIn.value = ''; nextIn.focus(); }
    TELC.showToast('💡 Geistesblitz Saved!', (TAG_META[tag].label) + ' stored safely across tabs & Cloud Sync.', false);
  }

  function copyAppUpgradesMarkdown() {
    var list = getLiveIdeas().filter(function (it) { return !it.done && it.tag === 'app'; });
    if (!list.length) {
      TELC.showToast('No Open App Upgrades Yet', 'Save an idea with the 🛠️ App tag first to export a batch.', false);
      return;
    }
    var lines = ['### 💡 Standfest App Upgrade Ideas (' + list.length + ')'];
    list.forEach(function (it, idx) {
      lines.push((idx + 1) + '. ' + (it.pinned ? '⭐ ' : '') + it.text + ' *(Captured in ' + (it.capturedIn || 'App') + ')*');
    });
    TELC.copyTextSafe(lines.join('\n'));
    TELC.showToast('📋 Copied ' + list.length + ' App Upgrade Idea(s)!', 'Clean numbered Markdown list ready to paste into chat.', false);
  }

  /* ==================== 1-TAP NON-DESTRUCTIVE PROMOTIONS ==================== */
  function findIdea(id) {
    return getLiveIdeas().filter(function (x) { return x.id === id; })[0] || null;
  }

  function markPromoted(it, key, label) {
    it.promoted = (it.promoted && typeof it.promoted === 'object') ? it.promoted : {};
    it.promoted[key] = label || true;
    it.updatedAt = Date.now();
  }

  function promoteToTodayTask(id) {
    var it = findIdea(id);
    if (!it || !TELC.DaySolver || typeof TELC.DaySolver.addUserCard !== 'function') return;
    var dayObj = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: getTodayIso() };
    var tMeta = TAG_META[it.tag] || TAG_META.home;
    TELC.DaySolver.addUserCard(dayObj.id, {
      cardType: 'FLOATING',
      kind: 'task',
      title: '💡 ' + it.text.slice(0, 88),
      detail: 'From Geistesblitz (' + tMeta.label + ' • ' + (it.capturedIn || 'Vault') + ')',
      dur: 25,
      priority: it.pinned ? 6 : 4,
      pos: 'end'
    });
    markPromoted(it, 'task', '✓ Scheduled');
    TELC.saveState(true);
    if (TELC.state.activeTab === 'command') TELC.renderMain();
    renderGeistesblitzShell(true);
    TELC.showToast('✅ Added to Schedule (' + dayObj.id + ')', '25m floating task slotted; spark kept in your Geistesblitz vault.', false);
  }

  function offlineBuildAnkiObj(rawText, tag) {
    var clean = String(rawText || '').trim().replace(/^["„“]+|["”]+$/g, '');
    var mArt = /^(der|die|das)\s+([A-ZÄÖÜ][a-zäöüßA-ZÄÖÜ0-9-]+)(?:\s*[,(/]\s*(?:die\s+)?([A-Za-zÄÖÜäöüß-]+))?(?:\s*[-–:=]\s*(.+))?$/i.exec(clean);
    var dom = tag === 'work' ? 'eng' : (tag === 'family' ? 'fam' : 'chunk');
    if (mArt) {
      var art = mArt[1].toLowerCase(), noun = mArt[2], pl = mArt[3] || noun, en = mArt[4] || 'from Geistesblitz';
      var g = art === 'der' ? 'm' : (art === 'das' ? 'n' : 'f');
      var tagged = '{' + g + ':' + art + ' ' + noun + '}';
      return {
        g: g, sg: noun, pl: pl, en: en, cefr: tag === 'work' ? 'B2–C1' : 'B1', dom: dom === 'chunk' ? 'obj' : dom,
        s1: 'Im Alltag {y:nutze} ich ' + (g === 'm' ? '{ym:den ' + noun + '}' : tagged) + ' regelmäßig.',
        s1En: 'I use this regularly in daily practice.'
      };
    }
    var parts = clean.split(/\s+[-–:=]\s+/);
    var dePart = parts[0].slice(0, 56), enPart = parts[1] || 'Saved from Geistesblitz Spark';
    return {
      g: 'x', sg: dePart, pl: tag === 'work' ? 'Engineering / VDE Expression' : 'Spoken Expression',
      en: enPart, cefr: tag === 'work' ? 'B2–C1' : 'B1–B2', dom: dom,
      s1: clean.length > 14 ? dePart : ('Ich {y:merke} mir den Ausdruck: {y:' + dePart + '}.'),
      s1En: enPart
    };
  }

  function pushWordToOrbitFallback(sgText) {
    if (!TELC.VocabStudio || !TELC.VocabStudio.getAllWords) return;
    var low = String(sgText || '').trim().toLowerCase();
    var hit = TELC.VocabStudio.getAllWords().filter(function (w) { return w && String(w.sg || '').trim().toLowerCase() === low; })[0];
    if (hit && hit.id) {
      var orb = (TELC.state.vocabOrbitIds || []).filter(function (x) { return x !== hit.id; });
      orb.unshift(hit.id);
      TELC.state.vocabOrbitIds = orb.slice(0, 8);
    }
  }

  function promoteToAnkiCard(id) {
    var it = findIdea(id);
    if (!it || !TELC.LexiconBus || typeof TELC.LexiconBus.harvestWords !== 'function') return;
    if (ui.busyAnkiId) return;

    var finishHarvest = function (cardObj, viaAi) {
      ui.busyAnkiId = '';
      var added = TELC.LexiconBus.harvestWords([cardObj], '💡 Geistesblitz');
      pushWordToOrbitFallback(cardObj.sg);
      markPromoted(it, 'anki', '✓ In Anki');
      TELC.saveState(true);
      if (TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'vocab' && TELC.renderStudyStage) {
        TELC.renderStudyStage();
      }
      renderGeistesblitzShell(true);
      TELC.showToast(
        added ? ('🃏 Added to Visual Anki & Orbit!' + (viaAi ? ' (AI Enriched)' : '')) : '🃏 Synced into Words in Orbit!',
        (cardObj.g === 'm' ? 'der ' : cardObj.g === 'f' ? 'die ' : cardObj.g === 'n' ? 'das ' : '') + cardObj.sg + ' — ' + (cardObj.en || ''),
        false
      );
    };

    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      finishHarvest(offlineBuildAnkiObj(it.text, it.tag), false);
      return;
    }

    ui.busyAnkiId = it.id;
    renderGeistesblitzShell(true);
    var sys = 'Convert the learner\'s raw German or English spark/phrase into 1 high-precision Visual Anki vocabulary or expression card (for a 42yo multidisciplinary engineer & DIN VDE installation electrician, father of 3 boys in Bremen). If the input is in English, translate it to the exact natural German noun or technical Fachbegriff! Return ONLY valid JSON: {"g":"m|f|n|p|x","sg":"German noun singular without article (or concise chunk if expression)","pl":"exact plural without article (or grammatical note for chunk)","en":"clear English meaning","cefr":"A2|B1|B2|C1","dom":"fam|plc|tim|obj|vde|eng|chunk","s1":"5-color tagged German sentence 1 using {m:..}{f:..}{n:..}{p:..}{y:..}","s1En":"English translation 1","s2":"5-color tagged German sentence 2","s2En":"English translation 2"}.';
    TELC.callAI({
      taskId: 'gb-anki-ai', expectJson: true, temp: 0.3, maxTokens: 650, system: sys,
      prompt: 'Tag: ' + it.tag + ' | Spark: ' + it.text
    }, function (js) {
      if (js && js.sg) {
        finishHarvest(js, true);
      } else {
        finishHarvest(offlineBuildAnkiObj(it.text, it.tag), false);
      }
    });
  }

  function promoteToFaithWall(id) {
    var it = findIdea(id);
    if (!it) return;
    var now = Date.now();
    var isGrat = /thank|grateful|dank|mercy|praise|blessing/i.test(it.text);
    var tagMap = { family:'3 Boys (12y, 8y, 5m)', work:'Sabbatical & Guidance', german:'Exam & Peace of Mind' };
    TELC.state.faithWallEntries = TELC.state.faithWallEntries || [];
    TELC.state.faithWallEntries.unshift({
      id: 'fw_' + now + '_' + Math.floor(Math.random() * 999),
      dateId: getTodayIso(),
      kind: isGrat ? 'gratitude' : 'prayer',
      tag: tagMap[it.tag] || (isGrat ? 'Praise & Mercy' : 'Marriage & Family'),
      title: '💡 Geistesblitz Spark (' + (TAG_META[it.tag] ? TAG_META[it.tag].short : 'Faith') + ')',
      body: it.text,
      answered: false,
      answeredDate: '',
      answerNote: '',
      updatedAt: now,
      deleted: false
    });
    markPromoted(it, 'faith', '✓ Faith Wall');
    TELC.saveState(true);
    if (TELC.state.activeTab === 'faith') TELC.renderMain();
    renderGeistesblitzShell(true);
    TELC.showToast('🙏 Sent to 365-Day Faith Wall', 'Added to your Prayer & Gratitude Wall while keeping your spark here.', false);
  }

  function promoteToFamilyChecklist(id) {
    var it = findIdea(id);
    if (!it) return;
    var dId = (TELC.getLifeDayObj && TELC.getLifeDayObj().id) || getTodayIso();
    var low = it.text.toLowerCase();
    var mk = /12|twelve|older/.test(low) ? 'son12' : (/8yo|eight/.test(low) ? 'son8' : (/baby|5m|stroller|diaper/.test(low) ? 'baby5m' : 'wife'));
    TELC.state.familyExtraTasks = TELC.state.familyExtraTasks || {};
    TELC.state.familyExtraTasks[dId] = TELC.state.familyExtraTasks[dId] || {};
    TELC.state.familyExtraTasks[dId][mk] = TELC.state.familyExtraTasks[dId][mk] || [];
    TELC.state.familyExtraTasks[dId][mk].push({
      id: 'ft_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      text: '💡 ' + it.text,
      src: 'user',
      updatedAt: Date.now()
    });
    markPromoted(it, 'family', '✓ Family Tab');
    TELC.saveState(true);
    if (TELC.state.activeTab === 'family') TELC.renderMain();
    renderGeistesblitzShell(true);
    TELC.showToast('👨‍👩‍👦‍👦 Added to Family Checklist', 'Slotted onto your ' + mk.toUpperCase() + ' card for ' + dId + '.', false);
  }

  function promoteToAiTeacher(id) {
    var it = findIdea(id);
    if (!it) return;
    stopGbMic();
    markPromoted(it, 'teacher', '✓ AI Teacher');
    ui.activeTeacherSpark = { id: it.id, text: it.text, tag: it.tag };
    ui.teacherExplainRes = null;
    TELC.state.geistesblitzOpen = false;
    TELC.state.tmTutorDraft = it.text;
    TELC.state.lastPrimaryTab = 'study';
    TELC.state.activeTab = 'study';
    TELC.state.studySubTab = 'teachermode';
    TELC.state.tmActiveView = 'plan';
    TELC.saveState(true);
    renderGeistesblitzShell(false);
    TELC.renderMain();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ==================== COMBINED A+B AI TEACHER SPARK BANNER ==================== */
  function runSparkExplain() {
    var sp = ui.activeTeacherSpark;
    if (!sp || TELC.isBusy('gb-teach-explain')) return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      TELC.state.tmActiveView = 'lesson';
      TELC.state.tmTutorDraft = sp.text;
      TELC.saveState();
      TELC.renderStudyStage();
      TELC.openAiModal();
      return;
    }
    var sys = 'You are the Standfest DaF, C1 & Engineering/DIN VDE Fachsprache AI Teacher. Explain the learner\'s Geistesblitz spark/question clearly in under 95 words (meaning, register, grammar/word-order rule, and any VDE/engineering nuance) and provide 3 practical 5-color German example sentences ({m:..}{f:..}{n:..}{p:..}{y:..}). Return ONLY valid JSON: {"title":"Concise Topic Heading","explanation":"clear coaching explanation","examples":[{"de":"5-color German sentence","en":"English translation"}]} (3 examples).';
    TELC.callAI({
      taskId: 'gb-teach-explain', expectJson: true, temp: 0.3, maxTokens: 900, system: sys,
      prompt: 'Learner Spark [' + sp.tag + ']: ' + sp.text
    }, function (js, err) {
      if (js && js.explanation) {
        ui.teacherExplainRes = js;
        TELC.renderStudyStage();
      } else {
        TELC.showToast('AI Teacher Notice', err || 'Could not generate explanation.', false);
      }
    });
  }

  function runSparkCloze() {
    var sp = ui.activeTeacherSpark;
    if (!sp || TELC.isBusy('gb-teach-cloze')) return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    var sys = 'Create 6 targeted German grammar/vocabulary cloze sentences built directly around the learner\'s Geistesblitz spark ("' + sp.text + '") for a 42yo engineer, DIN VDE electrician & father of 3 boys in Bremen. Return ONLY valid JSON: {"items":[{"cat":"Vocabulary|Word Order|Cases|Prepositions|Conjugation","lvl":"B1-C1","q":"German sentence with ___","cue":"base word + grammar hint","accepted":["exact answer"],"tagged":"full 5-color tagged sentence {m:..}{f:..}{n:..}{p:..}{y:..}","why":"1-line rule"}]} (6 items).';
    TELC.callAI({
      taskId: 'gb-teach-cloze', expectJson: true, temp: 0.35, maxTokens: 1600, system: sys,
      prompt: 'Build 6 interactive cloze drills for spark: ' + sp.text
    }, function (js, err) {
      if (js && Array.isArray(js.items) && js.items.length) {
        var srcTag = '💡 Geistesblitz Drill (' + sp.text.slice(0, 34) + ')';
        var clean = js.items.slice(0, 6).map(function (x, i) {
          delete (TELC.state.gramAnswers || {})['gai_' + i];
          return {
            id: 'gai_' + i, cat: x.cat || 'Vocabulary', lvl: x.lvl || 'B1–C1', meta: 'Spark #' + (i + 1),
            q: String(x.q || ''), cue: String(x.cue || ''),
            accepted: Array.isArray(x.accepted) ? x.accepted.map(String) : [String(x.accepted || '')],
            tagged: String(x.tagged || ''), why: String(x.why || '')
          };
        }).filter(function (x) { return x.q; });
        if (clean.length) {
          TELC.state.gramAiItems = clean;
          TELC.state.gramAiSource = srcTag;
          if (TELC.StudySource) TELC.StudySource.assign('grammar', srcTag, sp.text.slice(0, 40), true, clean);
          delete TELC.aiOutputs.grades.gram_core;
          delete TELC.aiOutputs.cells.gram_core;
          TELC.state.studySubTab = 'grammar';
          TELC.saveState(true);
          TELC.renderStudyStage();
          TELC.showToast('🧩 6-Item Spark Drill Ready!', 'Loaded into Daily AI Grammar.', false);
          return;
        }
      }
      TELC.showToast('AI Drill Notice', err || 'Could not build cloze drill.', false);
    });
  }

  function runSparkSpeakingScenario() {
    var sp = ui.activeTeacherSpark;
    if (!sp || TELC.isBusy('gb-teach-speak')) return;
    var SS = TELC.SpeakingStudio;
    if (!SS || typeof SS.mountCustomLesson !== 'function') return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      SS.mountCustomLesson({
        title: '💡 ' + sp.text.slice(0, 58),
        cefr: sp.tag === 'work' ? 'B2–C1 Fachsprache' : 'B1–B2',
        reg: sp.tag === 'work' ? 'Sie / du' : 'du',
        partner: sp.tag === 'work' ? 'lukas' : 'julia',
        partnerRole: sp.tag === 'work' ? 'Technischer Gesprächspartner' : 'Alltagspartner in Bremen',
        goal: 'Practice speaking naturally around: ' + sp.text,
        blocks: [
          { deTagged: 'Ich {y:möchte} kurz {m:einen wichtigen Punkt} {y:ansprechen}: ' + sp.text, dePlain: 'Ich möchte kurz einen wichtigen Punkt ansprechen: ' + sp.text, litEn: 'I would-like briefly an important point address.', natEn: 'I\'d like to briefly bring up an important point.' }
        ],
        drills: [
          { enGoal: 'Express your spark naturally in a complete spoken sentence:', starterDe: 'Mir ist dabei wichtig, dass…', targetDe: 'Mir ist dabei besonders wichtig, dass wir das sauber klären.', litEn: 'To-me is thereby important, that we that cleanly clarify.', keywords: ['wichtig', 'dass'] }
        ],
        soloPrompt: 'Speak freely for 30–45 seconds in German about: ' + sp.text,
        mustUse: []
      }, '💡 From Geistesblitz');
      TELC.state.studySubTab = 'oral';
      TELC.saveState(true);
      TELC.renderStudyStage();
      return;
    }

    var isWork = (sp.tag === 'work');
    var sys = 'Build a 4-step German Speaking Academy lesson from the learner\'s Geistesblitz spark ("' + sp.text + '") for a 42yo multidisciplinary engineer & DIN VDE installation electrician, father of 3 boys in Burglesum, Bremen. Return ONLY valid JSON: {"title":"Scenario Title","cefr":"' + (isWork ? 'B2–C1 Fachsprache' : 'B1–B2') + '","reg":"' + (isWork ? 'Sie / du' : 'du / Sie') + '","partner":"' + (isWork ? 'lukas' : 'julia') + '","partnerRole":"Role in German","goal":"1-line speaking goal","blocks":[{"deTagged":"5-color German sentence {m:..}{f:..}{n:..}{p:..}{y:..}","dePlain":"plain speakable German","litEn":"literal English","natEn":"natural English","slots":[["p1","Pos 1","..."],["v2","Pos 2","..."],["mid","Middle","..."],["ve","Verb-End","..."]]}],"drills":[{"enGoal":"Say/Ask: ...","starterDe":"First 3-4 words...","targetDe":"Full target German sentence","litEn":"literal English","keywords":["kw1","kw2"]}],"roleplayOpen":{"de":"2-sentence spoken German opening","en":"English translation","hints":[{"de":"Complete 2-sentence German reply 1","en":"English"},{"de":"Complete 2-sentence German reply 2","en":"English"}]},"soloPrompt":"30-60s solo prompt in English","mustUse":["Term1","Term2","Term3"]} (3-4 blocks, 3 drills).';
    TELC.callAI({
      taskId: 'gb-teach-speak', expectJson: true, temp: 0.4, maxTokens: 2100, system: sys,
      prompt: 'Build 4-step speaking scenario for Geistesblitz spark: ' + sp.text
    }, function (js, err) {
      if (js && js.title) {
        var les = SS.mountCustomLesson(js, '💡 Geistesblitz Spark');
        TELC.state.studySubTab = 'oral';
        TELC.saveState(true);
        TELC.renderStudyStage();
        TELC.showToast('🪜 4-Step Speaking Scenario Ready!', les.title, false);
      } else {
        TELC.showToast('Speaking Architect Notice', err || 'Could not build scenario.', false);
      }
    });
  }

  function renderTeacherSparkBanner() {
    var sp = ui.activeTeacherSpark;
    if (!sp) return '';
    var tMeta = TAG_META[sp.tag] || TAG_META.german;
    var isWork = (sp.tag === 'work');
    var exRes = ui.teacherExplainRes;
    return '<div class="cd !border-amber-400 bg-amber-50/80 space-y-2.5 text-xs mb-3">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div class="space-y-1 min-w-0">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-amber-300 text-slate-950">💡 GEISTESBLITZ SPARK IN AI TEACHER</span>' +
            '<span class="tg border ' + tMeta.cls + '">' + esc(tMeta.label) + '</span>' +
          '</div>' +
          '<div class="text-sm font-extrabold text-slate-900">„' + esc(sp.text) + '“</div>' +
        '</div>' +
        '<button type="button" data-act="gb-teach-dismiss" class="bg !py-0.5 !px-2">&times;</button>' +
      '</div>' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<span class="text-[11px] font-bold text-slate-600 mr-1">Choose how AI Teacher should teach this:</span>' +
        '<button type="button" data-act="gb-teach-explain" class="' + (!isWork ? 'bp' : 'bg') + ' !py-1 !px-2.5">' + (TELC.isBusy('gb-teach-explain') ? '⏳ Explaining…' : '💬 Explain &amp; Give 3 Examples') + '</button>' +
        '<button type="button" data-act="gb-teach-cloze" class="bd !py-1 !px-2.5">' + (TELC.isBusy('gb-teach-cloze') ? '⏳ Building Drill…' : '🧩 Build 6-Item Cloze Drill') + '</button>' +
        '<button type="button" data-act="gb-teach-speak" class="' + (isWork ? 'bp' : 'ba') + ' !py-1 !px-2.5">' + (TELC.isBusy('gb-teach-speak') ? '⏳ Building 4-Step Lesson…' : '🪜 4-Step Speaking Scenario') + '</button>' +
      '</div>' +
      (!exRes ? '' :
        '<div class="p-3 rounded-xl bg-white border border-amber-300 space-y-2">' +
          '<div class="font-extrabold text-indigo-950">👩‍🏫 ' + esc(exRes.title || 'AI Teacher Explanation') + '</div>' +
          '<p class="text-slate-700 leading-relaxed">' + esc(exRes.explanation) + '</p>' +
          (Array.isArray(exRes.examples) && exRes.examples.length
            ? '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' + exRes.examples.slice(0, 3).map(function (e, ei) {
                var plain = TELC.stripColorTags(e.de || '');
                return '<div class="sc space-y-1 flex flex-col justify-between"><div><div class="font-bold leading-relaxed">' + TELC.highlightDE(e.de || '') + '</div>' +
                  (e.en ? '<div class="text-[11px] text-slate-500">' + esc(e.en) + '</div>' : '') + '</div>' +
                  '<div class="flex justify-end">' + (TELC.ttsBtn ? TELC.ttsBtn(plain, 'Listen', '!py-0.5 !px-2 !text-[10px]', ei % 2 === 0 ? 'Kore' : 'Charon') : '') + '</div></div>';
              }).join('') + '</div>'
            : '') +
        '</div>') +
    '</div>';
  }

  /* Hook AI Teacher Holistic Bar so the Spark Banner appears right at the top */
  function installTeacherHook() {
    if (!TELC.teacherHooks || typeof TELC.teacherHooks.renderHolisticBar !== 'function' || TELC.teacherHooks.renderHolisticBar._v234GbWrapped) return;
    var origBar = TELC.teacherHooks.renderHolisticBar;
    var wrapped = function () {
      return renderTeacherSparkBanner() + origBar.apply(this, arguments);
    };
    wrapped._v234GbWrapped = true;
    TELC.teacherHooks.renderHolisticBar = wrapped;
  }
  installTeacherHook();
  setTimeout(installTeacherHook, 60);

  /* ==================== FLOATING TAB & SLIDE-OUT DRAWER DOM ==================== */
  function ensureDomHosts() {
    if (!document.getElementById('v234-gb-tab')) {
      var tabBtn = document.createElement('button');
      tabBtn.id = 'v234-gb-tab';
      tabBtn.type = 'button';
      tabBtn.setAttribute('data-act', 'gb-toggle');
      tabBtn.className = 'v234-gb-tab no-print';
      tabBtn.title = 'Open Geistesblitz Idea & Memory Vault (Ctrl/⌘ + I)';
      document.body.appendChild(tabBtn);
    }
    if (!document.getElementById('v234-gb-overlay')) {
      var ov = document.createElement('div');
      ov.id = 'v234-gb-overlay';
      ov.className = 'v234-gb-overlay hidden no-print';
      ov.innerHTML =
        '<div id="v234-gb-backdrop" data-act="gb-close" class="v234-gb-backdrop"></div>' +
        '<aside id="v234-gb-drawer" class="v234-gb-drawer" aria-label="Geistesblitz Idea &amp; Memory Vault">' +
          '<div id="v234-gb-head"></div>' +
          '<div id="v234-gb-composer"></div>' +
          '<div id="v234-gb-filters"></div>' +
          '<div id="v234-gb-list" class="v234-gb-list"></div>' +
        '</aside>';
      document.body.appendChild(ov);
    }
  }

  function renderIdeaListHtml() {
    var list = getFilteredIdeas();
    if (!list.length) {
      return '<div class="p-6 text-center text-xs text-slate-500 space-y-1.5">' +
        '<div class="text-base">💡</div>' +
        '<div class="font-extrabold text-slate-700">No sparks in this filter yet</div>' +
        '<div>Capture app upgrade ideas, engineering/VDE reminders, German phrases, family notes, or prayer thoughts above — via keyboard or 🎙️ voice!</div>' +
      '</div>';
    }

    return list.map(function (it) {
      var tMeta = TAG_META[it.tag] || TAG_META.home;
      var prom = it.promoted || {};
      var isEditing = (ui.editId === it.id);
      var isAskingDel = (ui.delAskId === it.id);
      var isBusyAnki = (ui.busyAnkiId === it.id);

      var promBadges = Object.keys(prom).map(function (pk) {
        return '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">' + esc(String(prom[pk])) + '</span>';
      }).join('');

      var actionsRow = '';
      if (it.tag === 'app') {
        actionsRow =
          '<button type="button" data-act="gb-prom-task" data-id="' + esc(it.id) + '" class="bp !py-0.5 !px-2 !text-[11px]">✅ &rarr; Today&rsquo;s Task</button>' +
          '<button type="button" data-act="gb-copy-one" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">📋 Copy</button>' +
          '<button type="button" data-act="gb-prom-teach" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">👩‍🏫 &rarr; AI Teacher</button>';
      } else if (it.tag === 'german') {
        actionsRow =
          '<button type="button" data-act="gb-prom-anki" data-id="' + esc(it.id) + '" class="ba !py-0.5 !px-2 !text-[11px]">' + (isBusyAnki ? '⏳ Enriching…' : '🃏 &rarr; Anki Card') + '</button>' +
          '<button type="button" data-act="gb-prom-teach" data-id="' + esc(it.id) + '" class="bp !py-0.5 !px-2 !text-[11px]">👩‍🏫 &rarr; AI Teacher</button>' +
          '<button type="button" data-act="gb-prom-task" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">✅ &rarr; Task</button>';
      } else if (it.tag === 'work') {
        actionsRow =
          '<button type="button" data-act="gb-prom-task" data-id="' + esc(it.id) + '" class="bp !py-0.5 !px-2 !text-[11px]">✅ &rarr; Today&rsquo;s Task</button>' +
          '<button type="button" data-act="gb-prom-teach" data-id="' + esc(it.id) + '" class="ba !py-0.5 !px-2 !text-[11px]">👩‍🏫 &rarr; AI Teacher / VDE</button>' +
          '<button type="button" data-act="gb-prom-anki" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">' + (isBusyAnki ? '⏳…' : '🃏 &rarr; Anki') + '</button>' +
          '<button type="button" data-act="gb-copy-one" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">📋</button>';
      } else if (it.tag === 'family') {
        actionsRow =
          '<button type="button" data-act="gb-prom-family" data-id="' + esc(it.id) + '" class="bp !py-0.5 !px-2 !text-[11px]">👨‍👩‍👦‍👦 &rarr; Family Tab</button>' +
          '<button type="button" data-act="gb-prom-task" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">✅ &rarr; Today&rsquo;s Task</button>' +
          '<button type="button" data-act="gb-prom-faith" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">🙏 &rarr; Faith Wall</button>';
      } else if (it.tag === 'faith') {
        actionsRow =
          '<button type="button" data-act="gb-prom-faith" data-id="' + esc(it.id) + '" class="ba !py-0.5 !px-2 !text-[11px]">🙏 &rarr; Faith Wall</button>' +
          '<button type="button" data-act="gb-prom-task" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">✅ &rarr; Today&rsquo;s Task</button>' +
          '<button type="button" data-act="gb-copy-one" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">📋 Copy</button>';
      } else {
        actionsRow =
          '<button type="button" data-act="gb-prom-task" data-id="' + esc(it.id) + '" class="bp !py-0.5 !px-2 !text-[11px]">✅ &rarr; Today&rsquo;s Task</button>' +
          '<button type="button" data-act="gb-prom-family" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">👨‍👩‍👦‍👦 &rarr; Family</button>' +
          '<button type="button" data-act="gb-prom-anki" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">' + (isBusyAnki ? '⏳…' : '🃏 &rarr; Anki') + '</button>' +
          '<button type="button" data-act="gb-prom-faith" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[11px]">🙏 &rarr; Wall</button>';
      }

      return '<div class="sc !bg-white space-y-2 text-xs ' + (it.pinned ? '!border-amber-400 ring-1 ring-amber-400/35' : '') + (it.done ? ' opacity-70' : '') + '">' +
        '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
          '<div class="flex flex-wrap items-center gap-1 min-w-0">' +
            '<button type="button" data-act="gb-pin-card" data-id="' + esc(it.id) + '" class="px-1 py-0.5 rounded text-xs ' + (it.pinned ? 'text-amber-500' : 'text-slate-300 hover:text-amber-500') + '" title="Pin to top">⭐</button>' +
            '<span class="tg border ' + tMeta.cls + '">' + esc(tMeta.label) + '</span>' +
            '<span class="text-[10px] text-slate-400 truncate">' + esc(fmtShortDate(it.createdAt, it.dateId)) + (it.capturedIn ? (' • ' + it.capturedIn) : '') + '</span>' +
            promBadges +
          '</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            '<button type="button" data-act="gb-edit-open" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px]" title="Edit spark">✎</button>' +
            '<button type="button" data-act="gb-tog-done" data-id="' + esc(it.id) + '" class="' + (it.done ? 'bp !bg-emerald-600' : 'bg') + ' !py-0.5 !px-2 !text-[10px]" title="Archive / mark done">' + (it.done ? '↺ Reopen' : '✓ Done') + '</button>' +
            (isAskingDel
              ? '<button type="button" data-act="gb-del-yes" data-id="' + esc(it.id) + '" class="br !py-0.5 !px-1.5 !text-[10px]">Yes</button><button type="button" data-act="gb-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button>'
              : '<button type="button" data-act="gb-del-ask" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px] !text-rose-700" title="Delete">🗑️</button>') +
          '</div>' +
        '</div>' +
        (isEditing
          ? '<div class="space-y-1.5 pt-1">' +
              '<div class="flex flex-wrap gap-1">' + TAG_ORDER.map(function (tk) {
                var tm = TAG_META[tk];
                return '<button type="button" data-act="gb-edit-tag" data-tag="' + tk + '" class="px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ' + (ui.editTag === tk ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-700') + '">' + esc(tm.icon + ' ' + tm.short) + '</button>';
              }).join('') + '</div>' +
              '<textarea id="gb-edit-ta" rows="2" class="ta !text-xs">' + esc(ui.editText) + '</textarea>' +
              '<div class="flex justify-end gap-1.5"><button type="button" data-act="gb-edit-cancel" class="bg !py-0.5 !px-2 !text-[11px]">Cancel</button><button type="button" data-act="gb-edit-save" data-id="' + esc(it.id) + '" class="bp !py-0.5 !px-2.5 !text-[11px]">💾 Save</button></div>' +
            '</div>'
          : '<div class="text-slate-900 font-semibold leading-relaxed whitespace-pre-wrap ' + (it.done ? 'line-through text-slate-400' : '') + '">' + esc(it.text) + '</div>') +
        (!isEditing ? '<div class="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-100">' + actionsRow + '</div>' : '') +
      '</div>';
    }).join('');
  }

  function renderFilterBarHtml(allLive) {
    var st = TELC.state, flt = st.geistesblitzFilter || 'active';
    var openItems = allLive.filter(function (x) { return !x.done; });
    var doneCnt = allLive.length - openItems.length;
    var pinCnt = openItems.filter(function (x) { return x.pinned; }).length;
    var pills = [
      ['active', 'Active (' + openItems.length + ')'],
      ['pinned', '⭐ Pinned (' + pinCnt + ')']
    ];
    TAG_ORDER.forEach(function (tk) {
      var c = openItems.filter(function (x) { return x.tag === tk; }).length;
      if (c > 0 || flt === tk || tk === 'app') {
        pills.push([tk, TAG_META[tk].icon + ' ' + TAG_META[tk].short + ' (' + c + ')']);
      }
    });
    pills.push(['done', '✓ Done (' + doneCnt + ')']);

    return '<div class="px-3.5 py-2 border-b border-slate-200 bg-slate-50/80 space-y-2 text-xs">' +
      '<div class="flex flex-wrap gap-1 m-rail">' +
        pills.map(function (p) {
          var on = (flt === p[0]);
          return '<button type="button" data-act="gb-filt" data-f="' + p[0] + '" class="px-2 py-0.5 rounded-lg border text-[11px] font-extrabold transition ' +
            (on ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100') + '">' + esc(p[1]) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="flex items-center gap-1.5">' +
        '<input id="gb-search-in" type="text" value="' + esc(st.geistesblitzSearch || '') + '" placeholder="🔍 Search ideas, upgrades, VDE terms, reminders..." class="in !py-1" />' +
        (st.geistesblitzSearch ? '<button type="button" data-act="gb-clr-search" class="bg !py-1 !px-2 !text-[11px]">&times;</button>' : '') +
      '</div>' +
    '</div>';
  }

  function renderGeistesblitzShell(preserveInputs) {
    ensureDomHosts();
    var st = TELC.state || {};
    var side = st.geistesblitzSide === 'left' ? 'left' : 'right';
    var isOpen = Boolean(st.geistesblitzOpen);
    var allLive = getLiveIdeas();
    var activeCnt = allLive.filter(function (x) { return !x.done; }).length;
    var appUpgradeCnt = allLive.filter(function (x) { return !x.done && x.tag === 'app'; }).length;

    /* 1. Floating Semi-Transparent Lightbulb Button (v23.8.1) */
    var tabBtn = document.getElementById('v234-gb-tab');
    if (tabBtn) {
      tabBtn.removeAttribute('title');
      tabBtn.setAttribute('aria-label', 'Geistesblitz Idea & Memory Vault (Ctrl+I)');
      tabBtn.setAttribute('data-side', side);
      tabBtn.innerHTML =
        '<svg class="v2381-gb-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
          '<path d="M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.8 10.65c.54.45.8 1.1.8 1.8V16h6v-.55c0-.7.26-1.35.8-1.8A6 6 0 0 0 12 3z" fill="#fbbf24" fill-opacity="0.34" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
        '<span class="v2381-gb-lbl">GEISTESBLITZ</span>';
    }

    /* 2. Slide-Out Overlay & Drawer */
    var ov = document.getElementById('v234-gb-overlay');
    var dr = document.getElementById('v234-gb-drawer');
    if (!ov || !dr) return;
    dr.setAttribute('data-side', side);
    if (!isOpen) {
      ov.classList.add('hidden');
      return;
    }
    ov.classList.remove('hidden');

    /* Header */
    var headEl = document.getElementById('v234-gb-head');
    if (headEl) {
      headEl.innerHTML =
        '<div class="p-3.5 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-1.5">' +
              '<span class="text-base">💡</span>' +
              '<h3 class="text-sm font-extrabold tracking-tight text-white">Geistesblitz — Spark &amp; Memory Vault</h3>' +
              '<span class="tg bg-amber-400 text-slate-950">' + activeCnt + '</span>' +
            '</div>' +
            '<p class="text-[11px] text-slate-300 truncate">Capturing from: <strong>' + esc(detectCurrentContextLabel()) + '</strong> &bull; Shortcut: Ctrl/⌘+I</p>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
            (appUpgradeCnt > 0 ? '<button type="button" data-act="gb-copy-upgrades" class="ba !py-1 !px-2 !text-[11px]" title="Copy all open App Upgrade ideas as numbered Markdown">📋 Upgrades (' + appUpgradeCnt + ')</button>' : '') +
            '<button type="button" data-act="gb-flip-side" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-extrabold text-slate-200" title="Dock tab &amp; drawer to ' + (side === 'right' ? 'Left' : 'Right') + ' edge">⇄ ' + (side === 'right' ? 'Left' : 'Right') + '</button>' +
            '<button type="button" data-act="gb-close" class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-600 border border-slate-700 text-xs font-extrabold text-white" aria-label="Close Geistesblitz">&times;</button>' +
          '</div>' +
        '</div>';
    }

    /* Composer */
    var compEl = document.getElementById('v234-gb-composer');
    var existingIn = document.getElementById('gb-composer-in');
    if (existingIn && preserveInputs) ui.draftText = existingIn.value;
    var curTag = TAG_META[st.geistesblitzTagDraft] ? st.geistesblitzTagDraft : 'app';
    var micDe = (st.geistesblitzMicLang === 'de-DE');

    if (compEl && !(preserveInputs && document.activeElement === existingIn)) {
      compEl.innerHTML =
        '<div class="p-3.5 border-b border-slate-200 space-y-2 text-xs">' +
          '<div class="flex flex-wrap gap-1">' +
            TAG_ORDER.map(function (tk) {
              var tm = TAG_META[tk], on = (curTag === tk);
              return '<button type="button" data-act="gb-tag-draft" data-tag="' + tk + '" class="px-2 py-1 rounded-xl border text-[11px] font-extrabold transition ' +
                (on ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100') + '">' +
                esc(tm.icon + ' ' + tm.short) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="flex items-center gap-1.5">' +
            '<textarea rows="2" id="gb-composer-in" placeholder="Capture an idea, upgrade, phrase, or reminder (Enter to save)..." autocomplete="off" class="in flex-1 !py-2 v2434-gb-ta w-full block resize-y" data-no-stt="1">' + esc(ui.draftText) + '</textarea>' +
            '<button type="button" data-act="gb-mic-lang" class="bg !py-2 !px-2 !text-[11px] shrink-0" title="Switch voice dictation language (English / German)">' + (micDe ? '🇩🇪 DE' : '🇬🇧 EN') + '</button>' +
            '<button type="button" data-act="gb-mic-tog" class="' + (ui.micOn ? 'br animate-pulse' : 'bd') + ' !py-2 !px-2.5 shrink-0" title="Dictate idea by voice">' + (ui.micOn ? '⏹' : '🎙️') + '</button>' +
            '<button type="button" data-act="gb-pin-draft" class="' + (ui.draftPinned ? 'ba' : 'bg') + ' !py-2 !px-2 shrink-0" title="Pin to top on save">⭐</button>' +
            '<button type="button" data-act="gb-save" class="bp !py-2 !px-3 shrink-0">+ Save</button>' +
          '</div>' +
          (ui.micOn ? '<div class="text-[11px] font-bold text-rose-700 animate-pulse">🎙️ Listening (' + (micDe ? 'Deutsch de-DE' : 'English en-US') + ')… speak freely, then press Enter or + Save!</div>' : '') +
        '</div>';
    }

    /* Filters & List */
    var filtEl = document.getElementById('v234-gb-filters');
    var searchIn = document.getElementById('gb-search-in');
    if (filtEl && !(preserveInputs && document.activeElement === searchIn)) {
      filtEl.innerHTML = renderFilterBarHtml(allLive);
    }
    var listEl = document.getElementById('v234-gb-list');
    if (listEl) {
      listEl.innerHTML = renderIdeaListHtml();
    }
  }

  function openDrawer(optTag) {
    if (optTag && TAG_META[optTag]) TELC.state.geistesblitzTagDraft = optTag;
    TELC.state.geistesblitzOpen = true;
    TELC.saveState();
    renderGeistesblitzShell(false);
    setTimeout(function () {
      var inp = document.getElementById('gb-composer-in');
      if (inp) inp.focus();
    }, 30);
  }

  function closeDrawer() {
    stopGbMic();
    TELC.state.geistesblitzOpen = false;
    ui.editId = '';
    ui.delAskId = '';
    TELC.saveState();
    renderGeistesblitzShell(false);
  }

  function toggleDrawer() {
    if (TELC.state.geistesblitzOpen) closeDrawer();
    else openDrawer();
  }

  TELC.Geistesblitz = {
    open: openDrawer,
    close: closeDrawer,
    toggle: toggleDrawer,
    refresh: function () { renderGeistesblitzShell(true); },
    copyUpgrades: copyAppUpgradesMarkdown
  };

  TELC.registerActions({
    'gb-toggle': function () { toggleDrawer(); },
    'gb-open': function (el) { openDrawer(el && el.getAttribute('data-tag')); },
    'gb-close': function () { closeDrawer(); },
    'gb-flip-side': function () {
      TELC.state.geistesblitzSide = (TELC.state.geistesblitzSide === 'left') ? 'right' : 'left';
      TELC.saveState();
      renderGeistesblitzShell(true);
    },
    'gb-tag-draft': function (el) {
      var tk = el.getAttribute('data-tag');
      if (TAG_META[tk]) TELC.state.geistesblitzTagDraft = tk;
      var inp = document.getElementById('gb-composer-in');
      if (inp) ui.draftText = inp.value;
      TELC.saveState();
      renderGeistesblitzShell(false);
      var nextIn = document.getElementById('gb-composer-in');
      if (nextIn) nextIn.focus();
    },
    'gb-pin-draft': function () {
      var inp = document.getElementById('gb-composer-in');
      if (inp) ui.draftText = inp.value;
      ui.draftPinned = !ui.draftPinned;
      renderGeistesblitzShell(false);
    },
    'gb-mic-lang': function () {
      var wasOn = ui.micOn;
      if (wasOn) stopGbMic();
      TELC.state.geistesblitzMicLang = (TELC.state.geistesblitzMicLang === 'de-DE') ? 'en-US' : 'de-DE';
      TELC.saveState();
      renderGeistesblitzShell(true);
      if (wasOn) toggleGbMic();
    },
    'gb-mic-tog': function () { toggleGbMic(); },
    'gb-save': function () { saveNewIdea(); },
    'gb-filt': function (el) {
      TELC.state.geistesblitzFilter = el.getAttribute('data-f') || 'active';
      TELC.saveState();
      renderGeistesblitzShell(true);
    },
    'gb-clr-search': function () {
      TELC.state.geistesblitzSearch = '';
      TELC.saveState();
      renderGeistesblitzShell(false);
    },
    'gb-pin-card': function (el) {
      var it = findIdea(el.getAttribute('data-id'));
      if (!it) return;
      it.pinned = !it.pinned;
      it.updatedAt = Date.now();
      TELC.saveState(true);
      renderGeistesblitzShell(true);
    },
    'gb-tog-done': function (el) {
      var it = findIdea(el.getAttribute('data-id'));
      if (!it) return;
      it.done = !it.done;
      it.updatedAt = Date.now();
      TELC.saveState(true);
      renderGeistesblitzShell(true);
    },
    'gb-edit-open': function (el) {
      var it = findIdea(el.getAttribute('data-id'));
      if (!it) return;
      ui.editId = it.id;
      ui.editText = it.text || '';
      ui.editTag = it.tag || 'home';
      renderGeistesblitzShell(true);
      var ta = document.getElementById('gb-edit-ta');
      if (ta) ta.focus();
    },
    'gb-edit-tag': function (el) {
      var ta = document.getElementById('gb-edit-ta');
      if (ta) ui.editText = ta.value;
      ui.editTag = el.getAttribute('data-tag') || 'home';
      renderGeistesblitzShell(true);
    },
    'gb-edit-cancel': function () {
      ui.editId = '';
      renderGeistesblitzShell(true);
    },
    'gb-edit-save': function (el) {
      var it = findIdea(el.getAttribute('data-id'));
      var ta = document.getElementById('gb-edit-ta');
      var nxt = String((ta ? ta.value : ui.editText) || '').trim();
      if (it && nxt) {
        it.text = nxt;
        it.tag = TAG_META[ui.editTag] ? ui.editTag : it.tag;
        it.updatedAt = Date.now();
        TELC.saveState(true);
      }
      ui.editId = '';
      renderGeistesblitzShell(true);
    },
    'gb-del-ask': function (el) {
      ui.delAskId = el.getAttribute('data-id') || '';
      renderGeistesblitzShell(true);
    },
    'gb-del-no': function () {
      ui.delAskId = '';
      renderGeistesblitzShell(true);
    },
    'gb-del-yes': function (el) {
      var it = findIdea(el.getAttribute('data-id'));
      if (it) {
        it.deleted = true;
        it.updatedAt = Date.now();
        TELC.saveState(true);
      }
      ui.delAskId = '';
      renderGeistesblitzShell(false);
    },
    'gb-copy-one': function (el) {
      var it = findIdea(el.getAttribute('data-id'));
      if (!it) return;
      TELC.copyTextSafe(it.text);
      TELC.showToast('📋 Spark Copied', 'Copied to clipboard.', false);
    },
    'gb-copy-upgrades': function () { copyAppUpgradesMarkdown(); },
    'gb-prom-task': function (el) { promoteToTodayTask(el.getAttribute('data-id')); },
    'gb-prom-anki': function (el) { promoteToAnkiCard(el.getAttribute('data-id')); },
    'gb-prom-faith': function (el) { promoteToFaithWall(el.getAttribute('data-id')); },
    'gb-prom-family': function (el) { promoteToFamilyChecklist(el.getAttribute('data-id')); },
    'gb-prom-teach': function (el) { promoteToAiTeacher(el.getAttribute('data-id')); },
    'gb-teach-dismiss': function () { ui.activeTeacherSpark = null; ui.teacherExplainRes = null; if (TELC.renderStudyStage) TELC.renderStudyStage(); },
    'gb-teach-explain': function () { runSparkExplain(); },
    'gb-teach-cloze': function () { runSparkCloze(); },
    'gb-teach-speak': function () { runSparkSpeakingScenario(); }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'gb-composer-in') {
      ui.draftText = t.value;
    } else if (t.id === 'gb-edit-ta') {
      ui.editText = t.value;
    } else if (t.id === 'gb-search-in') {
      TELC.state.geistesblitzSearch = t.value;
      TELC.saveState();
      var listEl = document.getElementById('v234-gb-list');
      if (listEl) listEl.innerHTML = renderIdeaListHtml();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && (ev.key === 'i' || ev.key === 'I')) {
      ev.preventDefault();
      toggleDrawer();
      return;
    }
    if (!TELC.state || !TELC.state.geistesblitzOpen) return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      closeDrawer();
    } else if (ev.key === 'Enter' && ev.target && ev.target.id === 'gb-composer-in') {
      ev.preventDefault();
      saveNewIdea();
    }
  });

  /* Keep floating badge & context subtitle synchronized across tab navigations & Cloud Sync */
  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v234GbSync) {
    var prevRM = TELC.renderMain;
    var wrapRM = function () {
      prevRM.apply(TELC, arguments);
      installTeacherHook();
      renderGeistesblitzShell(true);
    };
    wrapRM._v234GbSync = true;
    TELC.renderMain = wrapRM;
  }
  if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v234GbSync) {
    var prevRS = TELC.renderStudyStage;
    var wrapRS = function () {
      installTeacherHook();
      prevRS.apply(TELC, arguments);
      renderGeistesblitzShell(true);
    };
    wrapRS._v234GbSync = true;
    TELC.renderStudyStage = wrapRS;
  }

  renderGeistesblitzShell(false);
})();

/* __V2381_MP1_MINIBULB_2D_DRAG__ */
(function initV2381MiniBulb2dDrag() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  var GB_TOP_LS_KEY = 'telc_gb_top_pct_v1';
  var GB_SIDE_LS_KEY = 'telc_gb_side_v1';

  var drag = {
    active: false,
    unlocked: false,
    moved: false,
    ptrId: null,
    isMouse: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lpTimer: null,
    suppressClickUntil: 0
  };

  TELC.registerDefaults({
    geistesblitzTopPct: 0
  });

  function isPhoneMode() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function pulseHaptic(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 14); } catch (e) {}
  }

  function clampTopPct(pct) {
    var vh = Math.max(420, window.innerHeight || document.documentElement.clientHeight || 780);
    var hdr = document.querySelector('header.sticky');
    var hdrH = hdr ? hdr.offsetHeight : (isPhoneMode() ? 96 : 84);
    var minPct = Math.max(13, Math.min(35, Math.round(((hdrH + 30) / vh) * 100)));
    var maxPct = isPhoneMode() ? 84 : 89;
    var num = Number(pct);
    if (!num || !isFinite(num)) return isPhoneMode() ? 46 : 50;
    return Math.max(minPct, Math.min(maxPct, Math.round(num * 10) / 10));
  }

  function getSavedTopPct() {
    try {
      if (window.localStorage) {
        var raw = Number(window.localStorage.getItem(GB_TOP_LS_KEY));
        if (raw && isFinite(raw) && raw >= 10 && raw <= 93) return clampTopPct(raw);
      }
    } catch (e) {}
    var stPct = Number(TELC.state && TELC.state.geistesblitzTopPct);
    if (stPct && isFinite(stPct) && stPct >= 10 && stPct <= 93) return clampTopPct(stPct);
    return isPhoneMode() ? 46 : 50;
  }

  function saveTopPct(pct) {
    var clean = clampTopPct(pct);
    try {
      if (window.localStorage) (TELC.SafeStorage ? TELC.SafeStorage.setItem(GB_TOP_LS_KEY, String(clean)) : localStorage.setItem(GB_TOP_LS_KEY, String(clean)));
    } catch (e) {}
    if (TELC.state) {
      TELC.state.geistesblitzTopPct = clean;
      TELC.saveState(false, true);
    }
    return clean;
  }

  function getSavedSide() {
    try {
      if (window.localStorage) {
        var sv = window.localStorage.getItem(GB_SIDE_LS_KEY);
        if (sv === 'left' || sv === 'right') {
          if (TELC.state) TELC.state.geistesblitzSide = sv;
          return sv;
        }
      }
    } catch (e) {}
    return (TELC.state && TELC.state.geistesblitzSide === 'left') ? 'left' : 'right';
  }

  function saveSide(side) {
    var clean = (side === 'left') ? 'left' : 'right';
    try {
      if (window.localStorage) (TELC.SafeStorage ? TELC.SafeStorage.setItem(GB_SIDE_LS_KEY, clean) : localStorage.setItem(GB_SIDE_LS_KEY, clean));
    } catch (e) {}
    if (TELC.state) {
      TELC.state.geistesblitzSide = clean;
      TELC.saveState(false, true);
    }
    return clean;
  }

  function applyBulbDockedPosition() {
    if (drag.active && drag.moved) return;
    var side = getSavedSide();
    var pct = getSavedTopPct();
    var tabBtn = document.getElementById('v234-gb-tab');
    if (tabBtn) {
      tabBtn.removeAttribute('title');
      tabBtn.setAttribute('aria-label', 'Geistesblitz Idea & Memory Vault (Ctrl+I)');
      tabBtn.setAttribute('data-side', side);
      tabBtn.style.left = '';
      tabBtn.style.right = '';
      tabBtn.style.top = pct + '%';
    }
    var dr = document.getElementById('v234-gb-drawer');
    if (dr) dr.setAttribute('data-side', side);
  }

  function clearLpTimer() {
    if (drag.lpTimer) {
      clearTimeout(drag.lpTimer);
      drag.lpTimer = null;
    }
  }

  function moveFloatingBulbTo(clientX, clientY) {
    var tab = document.getElementById('v234-gb-tab');
    if (!tab) return;
    var vw = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 390);
    var vh = Math.max(420, window.innerHeight || document.documentElement.clientHeight || 780);
    var hdr = document.querySelector('header.sticky');
    var minY = (hdr ? hdr.offsetHeight : 84) + 22;
    var maxY = vh - (isPhoneMode() ? 74 : 36);
    var cx = Math.max(18, Math.min(vw - 18, Math.round(clientX)));
    var cy = Math.max(minY, Math.min(maxY, Math.round(clientY)));
    tab.style.right = 'auto';
    tab.style.left = cx + 'px';
    tab.style.top = cy + 'px';
  }

  /* Block synthetic click after releasing a drag gesture */
  document.addEventListener('click', function (ev) {
    var tab = ev.target && ev.target.closest ? ev.target.closest('#v234-gb-tab') : null;
    if (tab && Date.now() < drag.suppressClickUntil) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
    }
  }, true);

  document.addEventListener('contextmenu', function (ev) {
    var tab = ev.target && ev.target.closest ? ev.target.closest('#v234-gb-tab') : null;
    if (tab) ev.preventDefault();
  });

  document.addEventListener('pointerdown', function (ev) {
    var tab = ev.target && ev.target.closest ? ev.target.closest('#v234-gb-tab') : null;
    if (!tab) return;
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;

    clearLpTimer();
    var isMouse = (ev.pointerType === 'mouse' && !isPhoneMode());
    drag.active = true;
    drag.isMouse = isMouse;
    drag.unlocked = isMouse; /* PC unlocks drag immediately on movement; Phone unlocks after 350ms hold */
    drag.moved = false;
    drag.ptrId = ev.pointerId;
    drag.startX = ev.clientX;
    drag.startY = ev.clientY;
    drag.lastX = ev.clientX;
    drag.lastY = ev.clientY;

    if (!isMouse) {
      drag.lpTimer = setTimeout(function () {
        drag.lpTimer = null;
        if (!drag.active) return;
        drag.unlocked = true;
        drag.moved = true;
        pulseHaptic(18);
        var tNow = document.getElementById('v234-gb-tab');
        if (tNow) {
          tNow.classList.add('is-gb-dragging');
          try { tNow.setPointerCapture(drag.ptrId); } catch (e) {}
          moveFloatingBulbTo(drag.lastX, drag.lastY);
        }
      }, 350);
    }
  });

  document.addEventListener('pointermove', function (ev) {
    if (!drag.active || ev.pointerId !== drag.ptrId) return;
    drag.lastX = ev.clientX;
    drag.lastY = ev.clientY;
    var dist = Math.hypot(ev.clientX - drag.startX, ev.clientY - drag.startY);

    if (!drag.unlocked) {
      /* Phone: if user swipes finger >10px before 350ms elapses, cancel long-press */
      if (dist > 10) {
        clearLpTimer();
        drag.active = false;
      }
      return;
    }

    var tab = document.getElementById('v234-gb-tab');
    if (!tab) return;

    if (!drag.moved) {
      if (dist < 6) return;
      drag.moved = true;
      tab.classList.add('is-gb-dragging');
      try { tab.setPointerCapture(ev.pointerId); } catch (e) {}
    }

    ev.preventDefault();
    moveFloatingBulbTo(ev.clientX, ev.clientY);
  }, { passive: false });

  function finishBulbDrag(ev, cancelled) {
    if (!drag.active || (ev && ev.pointerId !== drag.ptrId)) return;
    clearLpTimer();
    var wasMoved = drag.moved;
    var finalX = (ev && typeof ev.clientX === 'number') ? ev.clientX : drag.lastX;
    var finalY = (ev && typeof ev.clientY === 'number') ? ev.clientY : drag.lastY;

    drag.active = false;
    drag.unlocked = false;
    drag.moved = false;
    drag.ptrId = null;

    var tab = document.getElementById('v234-gb-tab');
    if (tab) {
      tab.classList.remove('is-gb-dragging');
      try {
        if (ev && tab.hasPointerCapture && tab.hasPointerCapture(ev.pointerId)) {
          tab.releasePointerCapture(ev.pointerId);
        }
      } catch (e) {}
    }

    if (wasMoved) {
      drag.suppressClickUntil = Date.now() + 450;
      if (!cancelled) {
        var vw = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 390);
        var vh = Math.max(420, window.innerHeight || document.documentElement.clientHeight || 780);
        var nextSide = (finalX < vw / 2) ? 'left' : 'right';
        saveSide(nextSide);
        saveTopPct((finalY / vh) * 100);
        if (!drag.isMouse) pulseHaptic(10);
      }
      applyBulbDockedPosition();
    }
  }

  document.addEventListener('pointerup', function (ev) { finishBulbDrag(ev, false); });
  document.addEventListener('pointercancel', function (ev) { finishBulbDrag(ev, true); });
  window.addEventListener('resize', applyBulbDockedPosition, { passive: true });

  /* Keep drawer `⇄ Left/Right` button in sync with localStorage side preference */
  document.addEventListener('click', function (ev) {
    var flip = ev.target && ev.target.closest ? ev.target.closest('[data-act="gb-flip-side"]') : null;
    if (flip) {
      setTimeout(function () {
        if (TELC.state && TELC.state.geistesblitzSide) {
          saveSide(TELC.state.geistesblitzSide);
        }
        applyBulbDockedPosition();
      }, 0);
    }
  });

  if (TELC.Geistesblitz && typeof TELC.Geistesblitz.refresh === 'function' && !TELC.Geistesblitz.refresh._v2381Bulb) {
    var origRefresh = TELC.Geistesblitz.refresh;
    var wrapRefresh = function () {
      origRefresh.apply(this, arguments);
      applyBulbDockedPosition();
    };
    wrapRefresh._v2381Bulb = true;
    TELC.Geistesblitz.refresh = wrapRefresh;
  }

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2381Bulb) {
    var prevRM = TELC.renderMain;
    var wrapRM = function () {
      prevRM.apply(TELC, arguments);
      applyBulbDockedPosition();
    };
    wrapRM._v2381Bulb = true;
    TELC.renderMain = wrapRM;
  }

  applyBulbDockedPosition();
  setTimeout(applyBulbDockedPosition, 60);
})();

/* __V2434_GB_ENTER_AND_HEADER_GUARD__ */
(function initV2434GbComposerKeyboardGuard() {
  'use strict';
  document.addEventListener('keydown', function (ev) {
    var t = ev.target;
    if (!t || t.id !== 'gb-composer-in') return;
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) {
      ev.preventDefault();
      var TELC = window.TELC;
      var saveBtn = document.querySelector('#v234-gb-modal button[data-act*="save"], [id*="gb"] button[data-act="gb-save"]');
      if (saveBtn) { saveBtn.click(); }
      else if (TELC && TELC.actions && typeof TELC.actions['gb-save'] === 'function') { TELC.actions['gb-save'](); }
    }
  }, true);
})();
