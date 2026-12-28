/* __V233_MP5_ORBIT_AND_SYNC__ */
(function () {
    'use strict';
    /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
    var TELC = window.TELC, K = TELC.kit, esc = K.esc, DE = TELC.DrillEngine;
    var v235P2Ui = { verbRulesOpen: false };
    function isPhoneP2() {
      return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
    }

    /* Preserve 100% of Pass 2 State Keys Non-Destructively */
    TELC.registerDefaults({
      gramFocus: 'All', gramLevel: 'All', gramAnswers: {}, gramFreeText: '', gramAiItems: null,
      vocabTargetCount: 50, vocabCefr: 'All', vocabStatus: 'unmastered', vocabPage: 0, vocabShowEn: true, vocabQuery: '',
      vocabMastered: {}, vocabAiSentences: {}, vocabDrillIds: [], vocabDrillAnswers: {}, vocabDrillFree: '',
      verbSubTab: 'p1', verbGridAnswers: {}, verbDrillAnswers: {}, verbRoutineChecks: {}, verbPerfektJournal: '',
      verbMastered69: {}, verb69Filter: 'all', verb69Query: '', verbChainVerbs: [], verbAiSets: {}
    });

    /* __V2271_UNWRAP_DRILLS__ */
    function unwrapAiArray(res) {
      if (Array.isArray(res)) return res;
      if (res && typeof res === 'object') {
        var keys = ['items', 'drills', 'questions', 'data', 'exercises', 'set'];
        for (var i = 0; i < keys.length; i++) { if (Array.isArray(res[keys[i]])) return res[keys[i]]; }
        for (var k in res) { if (Object.prototype.hasOwnProperty.call(res, k) && Array.isArray(res[k])) return res[k]; }
      }
      return null;
    }
    function normDrillItem(x, id, defCat, defLvl) {
      var acc = Array.isArray(x.accepted) ? x.accepted.map(String) : (x.accepted ? [String(x.accepted)] : (x.answer ? [String(x.answer)] : ['']));
      return { id: id, cat: x.cat || defCat, lvl: x.lvl || defLvl, meta: (x.cat || defCat) + (defLvl ? ' • ' + (x.lvl || defLvl) : ''), q: String(x.q || x.prompt || ''), cue: String(x.cue || x.hint || ''), accepted: acc, tagged: String(x.tagged || x.q || ''), why: String(x.why || x.explanation || '') };
    }

    function loadGV() {
      return TELC.loadPack('grammar-vocab', function (raw) {
        var sec = {}, cur = '';
        raw.split('\n').forEach(function (l) {
          var t = l.trim(); if (!t) return;
          var m = t.match(/^\[(GRAMMAR|VOCAB200)\]$/);
          if (m) { cur = m[1]; sec[cur] = []; } else if (cur) sec[cur].push(t);
        });
        var gram = (sec.GRAMMAR || []).map(function (r) {
          var p = r.split('|');
          return { id: p[0], cat: p[1], lvl: p[2], meta: p[1] + ' • ' + p[2], q: p[3], cue: p[4], accepted: p[5].split('~'), tagged: p[6], why: p[7] };
        });
        var vocab = [], idx = 0;
        (sec.VOCAB200 || []).forEach(function (line) {
          line.split(';').forEach(function (chunk) {
            var p = chunk.trim().split('|'); if (p.length < 6) return;
            idx++;
            var weak = p[5].slice(-1) === '*';
            vocab.push({ id: 'v' + idx, rank: idx, g: p[0], sg: p[1], pl: p[2], en: p[3], cefr: p[4], dom: weak ? p[5].slice(0, -1) : p[5], weak: weak });
          });
        });
        return { gram: gram, vocab: vocab };
      });
    }

    /* ---------------- PLUGIN 1: DAILY CORE AI GRAMMAR DRILLS ---------------- */
    /* __V228_MP4_PASS2_UNIFIED__ */
    TELC.registerDefaults({ vocabAiActive: false });
    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.grammar = function (slot) {
        if (slot && Array.isArray(slot.payload)) {
          TELC.state.gramAiItems = JSON.parse(JSON.stringify(slot.payload));
          delete TELC.aiOutputs.grades.gram_core; delete TELC.aiOutputs.cells.gram_core;
        }
      };
    }

    TELC.definePlugin('grammar', {
      label: '⚡ Daily AI Grammar',
      factory: function () {
        var GV = loadGV();
        TELC.registerActions({
          'gram-filt': function (el) {
            var st = TELC.state, hasAi = Array.isArray(st.gramAiItems) && st.gramAiItems.length > 0;
            if (TELC.StudySource && TELC.StudySource.isLocked('grammar', hasAi)) {
              TELC.showToast('🔒 Assigned AI Set Active', 'Tap "🔓 Manual Override" first to unlock Focus & Tier filters.', false);
              return;
            }
            st[el.getAttribute('data-fk')] = el.getAttribute('data-v');
            TELC.saveState(); TELC.renderStudyStage();
          },
          'gram-rst-ai': function () {
            var st = TELC.state;
            if (TELC.StudySource) {
              TELC.StudySource.stashIfTeacher('grammar', st.gramAiItems);
              var m = TELC.StudySource.get('grammar'); m.override = false; m.preview = false; m.isTeacherActive = false;
            }
            st.gramAiItems = null; st.gramAiSource = '';
            delete TELC.aiOutputs.grades.gram_core; delete TELC.aiOutputs.cells.gram_core;
            TELC.saveState(); TELC.renderStudyStage();
          },
          'gram-gen-ai': function () {
            var st = TELC.state, SS = TELC.StudySource, hasAi = Array.isArray(st.gramAiItems) && st.gramAiItems.length > 0;
            if (SS && SS.isLocked('grammar', hasAi)) {
              TELC.showToast('🔒 Assigned AI Set Protected', 'Tap "🔓 Manual Override" first to generate a new custom AI set.', false);
              return;
            }
            if (SS) SS.stashIfTeacher('grammar', st.gramAiItems);
            var foc = st.gramFocus === 'All' ? 'Cases, Articles & Verb Conjugation' : st.gramFocus;
            var lv = st.gramLevel === 'All' ? 'A2–B2' : st.gramLevel;
            var tag = (st.gramFocus === 'All' ? 'Mixed Core' : st.gramFocus) + ' • ' + (st.gramLevel === 'All' ? 'All Tiers' : st.gramLevel);
            TELC.callAI({
              taskId: 'gram-ai', expectJson: true, maxTokens: 1500,
              system: 'Create 10 high-ROI telc German grammar cloze drills. Return ONLY JSON array: [{"id":"ai1","cat":"Cases|Articles|Conjugation","lvl":"A1-A2|B1-B2","q":"German sentence with ___","cue":"base word + hint","accepted":["exact answer"],"tagged":"full 5-color tagged sentence using {m:...} {f:...} {n:...} {p:...} {y:...} {ym:...} {yf:...} {yn:...} {yp:...}","why":"1-line rule"}].',
              prompt: 'Focus: ' + foc + ' | Level: ' + lv + ' | Context: 42yo dad in Germany preparing for telc B1/B2.'
            }, function (raw, err) {
              if (err === 'NO_KEY') { TELC.openAiModal(); return; }
              var arr = Array.isArray(raw) ? raw : (raw && (raw.items || raw.drills || raw.questions || raw.set));
              if (Array.isArray(arr) && arr.length) {
                var ansMap = st.gramAnswers = st.gramAnswers || {};
                var clean = arr.map(function (x, i) {
                  var id = 'gai_' + i; delete ansMap[id];
                  var acc = Array.isArray(x.accepted) ? x.accepted.map(String) : (x.accepted || x.answer ? [String(x.accepted || x.answer)] : ['']);
                  return { id:id, cat:x.cat||'Grammar', lvl:x.lvl||lv, meta:(x.cat||'Grammar') + ' • ' + (x.lvl||lv), q:String(x.q||x.prompt||''), cue:String(x.cue||x.hint||''), accepted:acc, tagged:String(x.tagged||x.q||''), why:String(x.why||x.explanation||'') };
                }).filter(function (x) { return x.q; });
                if (!clean.length) { TELC.showToast('AI Notice', 'Empty AI set — please retry.', false); return; }
                st.gramAiItems = clean; st.gramAiSource = '⚡ Daily AI Grammar (' + tag + ')';
                if (SS) SS.assign('grammar', st.gramAiSource, tag, false);
                delete TELC.aiOutputs.grades.gram_core; delete TELC.aiOutputs.cells.gram_core;
                TELC.saveState(true); TELC.renderStudyStage();
              } else TELC.showToast('AI Notice', err || 'Could not parse AI grammar set.', false);
            });
          }
        });
        return {
          render: function () {
            var st = TELC.state, SS = TELC.StudySource, hasAi = Array.isArray(st.gramAiItems) && st.gramAiItems.length > 0;
            if (SS && hasAi && !SS.get('grammar').src && st.gramAiSource) SS.get('grammar').src = st.gramAiSource;
            var m = SS ? SS.get('grammar') : { override:false, preview:false }, isLocked = SS ? SS.isLocked('grammar', hasAi) : false;
            var showBuiltIn = !hasAi || (m.override && m.preview);
            var selTag = (st.gramFocus === 'All' ? 'Mixed Core' : st.gramFocus) + ' • ' + (st.gramLevel === 'All' ? 'All Tiers' : st.gramLevel);
            var base = showBuiltIn ? GV.gram.filter(function (x) {
              return (st.gramFocus === 'All' || x.cat === st.gramFocus) && (st.gramLevel === 'All' || x.lvl === st.gramLevel);
            }) : st.gramAiItems;
            var banner = SS ? SS.renderBanner({
              mod:'grammar', hasCustom:hasAi, count:hasAi ? (st.gramAiItems.length + ' items') : '',
              fallbackCustomSrc:st.gramAiSource || '⚡ Daily AI Grammar',
              builtInLabel:'Built-In 24 Core Drills (' + selTag + ')',
              hint:'Pick Focus & Tier below to filter Built-In 24 or generate a 10-item AI set.',
              clearAct:'gram-rst-ai'
            }) : '';
            var dis = isLocked ? ' disabled style="opacity:.48;cursor:not-allowed"' : '';
            var extra = '<div class="sc space-y-1.5 mt-2"><label class="block text-xs font-extrabold text-slate-800">✍️ Active Production Bonus (Optional — Graded by AI alongside drill):</label>' +
              (TELC.LexiconBus && TELC.LexiconBus.renderOrbitStrip ? TELC.LexiconBus.renderOrbitStrip(st.gramFreeText || '', '🔄 Use 1–2 Orbit Words in Your Bonus Sentences', '#gram-free') : '') + '<textarea id="gram-free" rows="2" placeholder="Write 2–3 own German sentences applying Cases, Articles & Conjugation..." class="ta">' + esc(st.gramFreeText || '') + '</textarea></div>';
            var cfg = { unitKey:'gram_core', stateKey:'gramAnswers', source:'Grammar Drills', title:showBuiltIn ? ('⚡ Built-In Core Grammar — ' + selTag + ' (' + base.length + ' Items)') : ('✨ Active AI Grammar Set (' + base.length + ' Items)'), desc:'Fill the inflected article, noun case, or conjugated verb. Every error logs straight to your Corrections Vault.', items:base, freeText:st.gramFreeText, extraHtml:extra };
            DE.activeConfigs.gram_core = cfg;
            return '<div class="space-y-3">' + TELC.renderLegend() +
              '<div class="cd space-y-2.5">' + banner +
                (isPhoneP2()
                  ? '<div class="space-y-2">' +
                      '<div class="grid grid-cols-2 gap-1.5">' +
                        '<select data-v235-gram-filt="gramFocus" aria-label="Grammar Focus" class="sl v235-mob-sel w-full"' + dis + '>' +
                          ['All','Cases','Articles','Conjugation'].map(function (f) { return '<option value="' + f + '" ' + (st.gramFocus === f ? 'selected' : '') + '>Focus: ' + (f === 'All' ? 'Mixed Core' : f) + '</option>'; }).join('') +
                        '</select>' +
                        '<select data-v235-gram-filt="gramLevel" aria-label="Grammar Tier" class="sl v235-mob-sel w-full"' + dis + '>' +
                          ['All','A1-A2','B1-B2'].map(function (l) { return '<option value="' + l + '" ' + (st.gramLevel === l ? 'selected' : '') + '>Tier: ' + (l === 'All' ? 'All Tiers' : l) + '</option>'; }).join('') +
                        '</select>' +
                      '</div>' +
                      (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="grammar" class="ba w-full">🔓 Unlock Override to Customize</button>'
                                : '<button type="button" data-act="gram-gen-ai" class="ba w-full">' + (TELC.isBusy('gram-ai') ? '⏳ Generating...' : ('✨ Generate AI Set (' + esc(selTag) + ')')) + '</button>') +
                    '</div>'
                  : '<div class="flex flex-wrap items-center justify-between gap-2">' +
                      '<div class="flex flex-wrap gap-1.5 items-center">' +
                        ['All','Cases','Articles','Conjugation'].map(function (f) { return '<button type="button" data-act="gram-filt" data-fk="gramFocus" data-v="' + f + '" class="' + (!isLocked && st.gramFocus === f ? 'bd' : 'bg') + '"' + dis + '>' + (f === 'All' ? 'Mixed Core' : f) + '</button>'; }).join('') +
                        '<span class="text-slate-300">|</span>' +
                        ['All','A1-A2','B1-B2'].map(function (l) { return '<button type="button" data-act="gram-filt" data-fk="gramLevel" data-v="' + l + '" class="' + (!isLocked && st.gramLevel === l ? 'bp' : 'bg') + '"' + dis + '>' + (l === 'All' ? 'All Tiers' : l) + '</button>'; }).join('') +
                      '</div>' +
                      '<div class="flex flex-wrap gap-1.5">' +
                        (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="grammar" class="ba">🔓 Unlock Override to Customize</button>'
                                  : '<button type="button" data-act="gram-gen-ai" class="ba">' + (TELC.isBusy('gram-ai') ? '⏳ Generating...' : ('✨ Generate AI Set (' + esc(selTag) + ')')) + '</button>') +
                      '</div></div>') +
              '</div>' +
              '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' + DE.renderFillList(cfg) +
              (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('grammar', '⚡ Daily AI Grammar') : '') + '</div>';
          }
        };
      }
    });

    /* ---------------- PLUGIN 2: 200-WORD A1-B2 COLOR-CODED VOCAB BUILDER ---------------- */
    function build5Sentences(w) {
      var custom = (TELC.state.vocabAiSentences || {})[w.id];
      if (Array.isArray(custom) && custom.length) return custom;
      var art = w.g === 'm' ? 'Der ' : w.g === 'f' ? 'Die ' : 'Das ', artLow = art.toLowerCase();
      var akkN = (w.g === 'm' && w.weak) ? w.pl : w.sg, datN = akkN;
      var dPl = /[ns]$/i.test(w.pl) ? w.pl : w.pl + 'n';
      var nomU = '{' + w.g + ':' + art + w.sg + '}', nomL = '{' + w.g + ':' + artLow + w.sg + '}';
      var akkD = w.g === 'm' ? '{ym:den ' + akkN + '}' : w.g === 'f' ? '{f:die ' + w.sg + '}' : '{n:das ' + w.sg + '}';
      var akkI = w.g === 'm' ? '{ym:einen ' + akkN + '}' : w.g === 'f' ? '{f:eine ' + w.sg + '}' : '{n:ein ' + w.sg + '}';
      var datD = w.g === 'm' ? '{ym:dem ' + datN + '}' : w.g === 'f' ? '{yf:der ' + w.sg + '}' : '{yn:dem ' + w.sg + '}';
      var nomPl = w.pl === w.sg ? '{p:Die ' + w.pl + '}' : '{p:Die} {yp:' + w.pl + '}', datPl = '{yp:den ' + dPl + '}';
      var e = w.en.split(' / ')[0];
      if (w.dom === 'per') return [
        { lvl:'A1 Nom', de: nomU + ' {y:wohnt} in unserer Nähe und {y:ist} sehr hilfsbereit.', en:'The ' + e + ' lives nearby and is very helpful.' },
        { lvl:'A2 Akk', de:'Ich {y:treffe} heute Nachmittag ' + akkD + ' zu einem kurzen Gespräch.', en:'I am meeting the ' + e + ' this afternoon for a brief talk.' },
        { lvl:'A2 Dat', de:'Wir {y:sprechen} gerade mit ' + datD + ' über die nächste Woche.', en:'We are speaking with the ' + e + ' right now about next week.' },
        { lvl:'B1 Pl/Dat', de: nomPl + ' {y:sind} schon da; ich {y:helfe} ' + datPl + ' sehr gern.', en:'The ' + e + 's are already here; I gladly help them.' },
        { lvl:'B2 Clause', de:'Ich {y:gebe} Ihnen sofort Bescheid, {y:sobald} ' + nomL + ' mich {y:anruft}.', en:'I will let you know right away as soon as the ' + e + ' calls me.' }
      ];
      if (w.dom === 'tim') return [
        { lvl:'A1 Nom', de: nomU + ' {y:passt} unserer Familie in dieser Woche sehr gut.', en:'The ' + e + ' suits our family very well this week.' },
        { lvl:'A2 Akk', de:'Wir {y:planen} für Januar ' + akkI + ' ohne Stress.', en:'We are planning a stress-free ' + e + ' for January.' },
        { lvl:'A2 Dat', de:'Nach ' + datD + ' {y:habe} ich wieder mehr Ruhe zum Üben.', en:'After the ' + e + ', I have more quiet time to practice again.' },
        { lvl:'B1 Pl/Dat', de: nomPl + ' {y:sind} eng, {y:deshalb} {y:lernen} wir zwischen ' + datPl + '.', en:'The ' + e + 's are tight, so we study between them.' },
        { lvl:'B2 Clause', de:'{y:Obwohl} ' + nomL + ' schnell {y:vergeht}, {y:bleibe} ich jeden Tag fokussiert.', en:'Although the ' + e + ' passes quickly, I stay focused every day.' }
      ];
      if (w.dom === 'plc') return [
        { lvl:'A1 Nom', de: nomU + ' {y:liegt} zentral und {y:ist} gut mit dem Bus erreichbar.', en:'The ' + e + ' is centrally located and easy to reach by bus.' },
        { lvl:'A2 Akk', de:'Am Samstag {y:besuchen} wir ' + akkD + ' mit unseren drei Söhnen.', en:'On Saturday we are visiting the ' + e + ' with our three sons.' },
        { lvl:'A2 Dat', de:'In ' + datD + ' {y:erledige} ich heute Morgen einen wichtigen Termin.', en:'In the ' + e + ', I am taking care of an important appointment this morning.' },
        { lvl:'B1 Pl/Dat', de: nomPl + ' {y:öffnen} um acht Uhr; vor ' + datPl + ' {y:hält} die Bahn.', en:'The ' + e + 's open at eight; the train stops in front of them.' },
        { lvl:'B2 Clause', de:'Wir {y:sind} froh, {y:weil} ' + nomL + ' ruhig und familienfreundlich {y:ist}.', en:'We are glad because the ' + e + ' is quiet and family-friendly.' }
      ];
      if (w.dom === 'obj') return [
        { lvl:'A1 Nom', de: nomU + ' {y:liegt} schon bereit auf dem Tisch im Flur.', en:'The ' + e + ' is already lying ready on the hall table.' },
        { lvl:'A2 Akk', de:'Ich {y:brauche} für morgen früh unbedingt ' + akkD + '.', en:'I definitely need the ' + e + ' for tomorrow morning.' },
        { lvl:'A2 Dat', de:'Mit ' + datD + ' {y:funktioniert} die Anmeldung deutlich schneller.', en:'With the ' + e + ', registration works much faster.' },
        { lvl:'B1 Pl/Dat', de: nomPl + ' {y:fehlen} noch; bitte {y:achten} Sie genau auf ' + datPl + '!', en:'The ' + e + 's are still missing; please pay close attention to them!' },
        { lvl:'B2 Clause', de:'Könnten Sie prüfen, {y:ob} ' + nomL + ' vollständig bei Ihnen {y:eingegangen ist}?', en:'Could you check whether the ' + e + ' arrived completely?' }
      ];
      return [
        { lvl:'A1 Nom', de: nomU + ' {y:ist} für unsere Prüfung und den Alltag sehr wichtig.', en:'The ' + e + ' is very important for our exam and daily life.' },
        { lvl:'A2 Akk', de:'Könnten Sie mir bitte ' + akkD + ' kurz schriftlich erklären?', en:'Could you please briefly explain the ' + e + ' to me in writing?' },
        { lvl:'A2 Dat', de:'Bei ' + datD + ' {y:nehme} ich mir bewusst Zeit zum Überlegen.', en:'With the ' + e + ', I deliberately take time to think carefully.' },
        { lvl:'B1 Pl/Dat', de: nomPl + ' {y:helfen} uns sehr; aus ' + datPl + ' {y:lernen} wir jeden Tag.', en:'The ' + e + 's help us greatly; we learn from them every day.' },
        { lvl:'B2 Clause', de:'Ich {y:schreibe} Ihnen, {y:weil} ' + nomL + ' für unsere Familie in Frage {y:kommt}.', en:'I am writing to you because the ' + e + ' is a viable option for our family.' }
      ];
    }

    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.vocab = function (slot) {
        if (slot && slot.payload) {
          var p = slot.payload;
          if (Array.isArray(p.drillIds)) TELC.state.vocabDrillIds = p.drillIds.slice();
          if (p.cefr) TELC.state.vocabCefr = p.cefr;
          if (p.sentences) TELC.state.vocabAiSentences = Object.assign({}, TELC.state.vocabAiSentences || {}, p.sentences);
          TELC.state.vocabAiActive = true;
        }
      };
    }

    TELC.definePlugin('vocab', {
      label: '🎨 A1–B2 Vocab (50–200)',
      factory: function () {
        var GV = loadGV();
        function filteredBatch() {
          var st = TELC.state, q = (st.vocabQuery || '').trim().toLowerCase(), mast = st.vocabMastered || {};
          var pool = GV.vocab.filter(function (w) {
            var mOk = st.vocabStatus === 'all' ? true : st.vocabStatus === 'mastered' ? !!mast[w.id] : !mast[w.id];
            var cOk = st.vocabCefr === 'All' || w.cefr === st.vocabCefr;
            var qOk = !q || w.sg.toLowerCase().indexOf(q) !== -1 || w.pl.toLowerCase().indexOf(q) !== -1 || w.en.toLowerCase().indexOf(q) !== -1;
            return mOk && cOk && qOk;
          });
          pool.sort(function (a, b) { return (!!mast[a.id] === !!mast[b.id]) ? (a.rank - b.rank) : (mast[a.id] ? 1 : -1); });
          return pool.slice(0, Number(st.vocabTargetCount) || 50);
        }
        function ensureVocabQuiz(batch) {
          var st = TELC.state, valid = (st.vocabDrillIds || []).filter(function (id) { return GV.vocab.some(function (w) { return w.id === id; }); });
          if (valid.length === 5) return valid;
          var pick = (batch.length ? batch : GV.vocab).slice(0, 5).map(function (w) { return w.id; });
          st.vocabDrillIds = pick; return pick;
        }
        function renderGridOnly() {
          var st = TELC.state, batch = filteredBatch(), per = 25, pages = Math.max(1, Math.ceil(batch.length / per));
          var pg = Math.max(0, Math.min(pages - 1, Number(st.vocabPage) || 0)); st.vocabPage = pg;
          var slice = batch.slice(pg * per, (pg + 1) * per), mast = st.vocabMastered || {};
          var gCls = { m:'cm', f:'cf', n:'cn' }, gArt = { m:'der', f:'die', n:'das' };
          var cards = slice.map(function (w) {
            var isM = !!mast[w.id], headDe = gArt[w.g] + ' ' + w.sg + ', die ' + w.pl;
            var plHtml = w.pl === w.sg ? '<span class="cp">die ' + esc(w.pl) + '</span>' : '<span class="cp">die</span> <span class="cy"><span class="dt dp"></span>' + esc(w.pl) + '</span>';
            var sents = build5Sentences(w).map(function (s, si) {
              return '<div class="text-xs leading-relaxed py-0.5 border-b border-slate-100 last:border-0"><div class="flex items-start justify-between gap-1.5"><div><span class="text-[10px] font-extrabold text-slate-400 mr-1">' + (si + 1) + '. [' + esc(s.lvl) + ']</span>' + TELC.highlightDE(s.de) + '</div>' + (TELC.ttsBtn ? TELC.ttsBtn(s.de, '', '!py-0 !px-1.5 !text-[10px] shrink-0') : '') + '</div>' +
                (st.vocabShowEn ? '<div class="text-[11px] text-slate-500 pl-3">' + esc(s.en) + '</div>' : '') + '</div>';
            }).join('');
            return '<div class="cd space-y-2 ' + (isM ? '!bg-emerald-50/30 !border-emerald-300' : '') + '">' +
              '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
                '<div class="flex flex-wrap items-center gap-1.5"><span class="text-[10px] font-mono font-bold text-slate-400">#' + w.rank + '</span>' +
                '<span class="' + gCls[w.g] + ' text-xs">' + gArt[w.g] + ' ' + esc(w.sg) + (w.weak ? ' (n-Dekl.)' : '') + '</span>' +
                '<span class="text-xs text-slate-400">&rarr;</span>' + plHtml + '<span class="tg bg-slate-100 text-slate-700">' + w.cefr + '</span></div>' +
                '<div class="flex items-center gap-1">' + (TELC.ttsBtn ? TELC.ttsBtn(headDe, '', '!py-0.5 !px-1.5 !text-[10px]') : '') +
                '<button type="button" data-act="voc-mast" data-id="' + w.id + '" class="' + (isM ? 'bp !bg-emerald-600' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + (isM ? '✓ Mastered' : 'Master') + '</button></div></div>' +
              '<div class="text-xs font-extrabold text-indigo-950">🇬🇧 ' + esc(w.en) + ((st.vocabAiSentences||{})[w.id] ? ' <span class="tg bg-amber-100 text-amber-900">✨ AI</span>' : '') + '</div>' +
              '<div class="sc !p-2 space-y-0.5">' + sents + '</div></div>';
          }).join('');
          var pager = pages <= 1 ? '' : '<div class="flex flex-wrap items-center justify-between gap-2 cd !p-2.5 text-xs">' +
            '<span class="font-bold text-slate-600">Showing ' + (pg * per + 1) + '–' + Math.min(batch.length, (pg + 1) * per) + ' of ' + batch.length + ' selected words</span>' +
            '<div class="flex gap-1">' + Array.apply(null, Array(pages)).map(function (_, i) { return '<button type="button" data-act="voc-pg" data-p="' + i + '" class="' + (i === pg ? 'bp' : 'bg') + ' !py-1 !px-2.5">Page ' + (i + 1) + '</button>'; }).join('') + '</div></div>';
          return pager + '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' + (cards || '<div class="cd lg:col-span-2 text-center text-xs text-slate-500 py-6">No words match your current filter. Switch Status to "All" or clear search.</div>') + '</div>' + pager;
        }
        function guardVocLock() {
          if (TELC.StudySource && TELC.StudySource.isLocked('vocab', Boolean(TELC.state.vocabAiActive))) {
            TELC.showToast('🔒 Vocab Focus Protected', 'Search & EN toggle work anytime — tap "🔓 Manual Override" to change batch filters.', false);
            return true;
          }
          return false;
        }

        TELC.registerActions({
          'voc-cnt': function (el) { if (guardVocLock()) return; TELC.state.vocabTargetCount = Number(el.getAttribute('data-n')) || 50; TELC.state.vocabPage = 0; TELC.state.vocabDrillIds = []; TELC.saveState(); TELC.renderStudyStage(); },
          'voc-cefr': function (el) { if (guardVocLock()) return; TELC.state.vocabCefr = el.getAttribute('data-c'); TELC.state.vocabPage = 0; TELC.saveState(); TELC.renderStudyStage(); },
          'voc-stat': function (el) { if (guardVocLock()) return; TELC.state.vocabStatus = el.getAttribute('data-s'); TELC.state.vocabPage = 0; TELC.saveState(); TELC.renderStudyStage(); },
          'voc-en': function () { TELC.state.vocabShowEn = !TELC.state.vocabShowEn; TELC.saveState(); var w = document.getElementById('vocab-grid-wrap'); if (w) w.innerHTML = renderGridOnly(); else TELC.renderStudyStage(); },
          'voc-pg': function (el) { TELC.state.vocabPage = Number(el.getAttribute('data-p')) || 0; TELC.saveState(); var w = document.getElementById('vocab-grid-wrap'); if (w) w.innerHTML = renderGridOnly(); },
          'voc-mast': function (el) { var id = el.getAttribute('data-id'); TELC.state.vocabMastered[id] = !TELC.state.vocabMastered[id]; TELC.saveState(); TELC.renderStudyStage(); },
          'voc-rst-ai': function () {
            if (TELC.StudySource) {
              TELC.StudySource.stashIfTeacher('vocab', { drillIds:TELC.state.vocabDrillIds, cefr:TELC.state.vocabCefr });
              var m = TELC.StudySource.get('vocab'); m.override = false; m.preview = false; m.isTeacherActive = false;
            }
            TELC.state.vocabAiActive = false; TELC.saveState(); TELC.renderStudyStage();
          },
          'voc-new-quiz': function () {
            if (guardVocLock()) return;
            var b = filteredBatch(), pool = b.length ? b.slice() : GV.vocab.slice(), pick = [];
            while (pool.length && pick.length < 5) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
            TELC.state.vocabDrillIds = pick; delete TELC.aiOutputs.grades.voc_quiz; delete TELC.aiOutputs.cells.voc_quiz;
            TELC.saveState(); TELC.renderStudyStage();
          },
          'voc-ai-batch': function () {
            if (guardVocLock()) return;
            var b = filteredBatch(), start = (Number(TELC.state.vocabPage) || 0) * 25;
            var targets = b.slice(start, start + 25).filter(function (w) { return !(TELC.state.vocabAiSentences || {})[w.id]; }).slice(0, 12);
            if (!targets.length) targets = b.slice(0, 12);
            if (!targets.length) return;
            if (TELC.StudySource) TELC.StudySource.stashIfTeacher('vocab', { drillIds:TELC.state.vocabDrillIds, cefr:TELC.state.vocabCefr });
            var listStr = targets.map(function (w) { return w.id + ': ' + (w.g==='m'?'der':w.g==='f'?'die':'das') + ' ' + w.sg + ' (Pl: die ' + w.pl + ', ' + w.en + ')'; }).join('\n');
            TELC.callAI({
              taskId: 'voc-ai12', expectJson: true, maxTokens: 2200,
              system: 'Create 5 natural A1->B2 German example sentences for each listed noun (showing Nom, Akk, Dat, Plural/Dat-Pl, and B1/B2 clause). Use 5-color tags {m:der N} {f:die N} {n:das N} {p:die Pl} and {y:...}/{ym:...}/{yf:...}/{yn:...}/{yp:...} for declined/plural/verb shifts. Return ONLY JSON object: {"v1":[{"lvl":"A1 Nom","de":"...","en":"..."}, ...5 items]}.',
              prompt: 'Customise 5 sentences each for these 12 nouns:\n' + listStr
            }, function (obj, err) {
              if (err === 'NO_KEY') { TELC.openAiModal(); return; }
              if (obj && typeof obj === 'object') {
                TELC.state.vocabAiSentences = Object.assign({}, TELC.state.vocabAiSentences || {}, obj);
                TELC.state.vocabDrillIds = targets.slice(0, 5).map(function (w) { return w.id; });
                TELC.state.vocabAiActive = true;
                if (TELC.StudySource) TELC.StudySource.assign('vocab', '🎨 Custom AI 12-Word Batch (' + TELC.state.vocabCefr + ')', '12 nouns', false);
                TELC.saveState(true); TELC.showToast('✨ 12 Words Customised!', 'Saved bespoke 5-color AI sentences & locked 5-word recall quiz.', false); TELC.renderStudyStage();
              } else TELC.showToast('AI Notice', err || 'Could not parse AI batch.', false);
            });
          }
        });

        var vocTimer = null;
        document.addEventListener('input', function (ev) {
          var t = ev.target; if (!t) return;
          if (t.id === 'vocab-search') {
            TELC.state.vocabQuery = t.value; TELC.state.vocabPage = 0; TELC.saveState();
            if (vocTimer) clearTimeout(vocTimer);
            vocTimer = setTimeout(function () { var w = document.getElementById('vocab-grid-wrap'); if (w) w.innerHTML = renderGridOnly(); }, 140);
          } else if (t.id === 'gram-free') { TELC.state.gramFreeText = t.value; TELC.saveState(); if (TELC.LexiconBus && TELC.LexiconBus.refreshOrbitDomForInput) TELC.LexiconBus.refreshOrbitDomForInput(t); }
          else if (t.id === 'vocab-free') { TELC.state.vocabDrillFree = t.value; TELC.saveState(); }
        });

        return {
          render: function () {
            var st = TELC.state, SS = TELC.StudySource, hasAi = Boolean(st.vocabAiActive);
            var isLocked = SS ? SS.isLocked('vocab', hasAi) : false, dis = isLocked ? ' disabled style="opacity:.48;cursor:not-allowed"' : '';
            var batch = filteredBatch(), totM = Object.keys(st.vocabMastered || {}).filter(function (k) { return st.vocabMastered[k]; }).length;
            var qIds = ensureVocabQuiz(batch), gArt = { m:'der', f:'die', n:'das' };
            var qItems = qIds.map(function (id) {
              var w = GV.vocab.filter(function (x) { return x.id === id; })[0] || GV.vocab[0];
              var primary = gArt[w.g] + ' ' + w.sg + ', die ' + w.pl;
              var tagAns = '{' + w.g + ':' + gArt[w.g] + ' ' + w.sg + '}, ' + (w.pl === w.sg ? '{p:die ' + w.pl + '}' : '{p:die} {yp:' + w.pl + '}');
              return { id:'vq_' + w.id, cat:'Gender & Plural', meta:w.cefr + ' Recall', cue:'der/die/das + Singular, die + Plural', q:'🇬🇧 "' + w.en + '" → Article + Singular & Plural:', accepted:[primary, gArt[w.g] + ' ' + w.sg + ' / die ' + w.pl, gArt[w.g] + ' ' + w.sg + ' die ' + w.pl], tagged:tagAns, why:'Memorize noun with gender article & plural: ' + primary };
            });
            var vExtra = '<div class="sc space-y-1.5 mt-2"><div class="flex justify-between items-center"><label class="text-xs font-extrabold">✍️ Write 1–2 German Sentences Using Words Above (AI-Graded):</label><button type="button" data-act="voc-new-quiz" class="bg !py-0.5 !px-2 !text-[11px]"' + dis + '>🔄 Sample 5 New Words</button></div>' +
              '<textarea id="vocab-free" rows="2" placeholder="e.g., Wegen eines dringenden Termins rufe ich heute meinen Nachbarn an..." class="ta">' + esc(st.vocabDrillFree || '') + '</textarea></div>';
            var vCfg = { unitKey:'voc_quiz', stateKey:'vocabDrillAnswers', source:'Vocab Builder', title:'🎯 Active Vocab Recall & Sentence Mini-Drill (5 Words from Batch)', desc:'Type "der/die/das Singular, die Plural" (e.g., der Sohn, die Söhne) + optional sentence below.', placeholder:'e.g., der Sohn, die Söhne', items:qItems, freeText:st.vocabDrillFree, extraHtml:vExtra };
            DE.activeConfigs.voc_quiz = vCfg;

            var banner = SS ? SS.renderBanner({
              mod:'vocab', hasCustom:hasAi, allowPreview:false,
              fallbackCustomSrc:'🎨 Custom AI Vocab Focus',
              builtInLabel:'200-Word Deck (' + st.vocabTargetCount + ' Words • ' + st.vocabCefr + ')',
              lockHint:'Batch filters locked to protect your assigned 5-word quiz — Search & EN toggle stay unlocked!',
              hint:'Prioritizes unmastered nouns first with 5 color-coded sentences & Studio Voices.',
              clearAct:'voc-rst-ai'
            }) : '';

            return '<div class="space-y-3">' + TELC.renderLegend() +
              '<div class="cd space-y-2.5">' + banner +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div><h3 class="text-sm font-extrabold">🎨 High-Frequency A1–B2 Vocabulary Builder (' + totM + ' / 200 Mastered)</h3><p class="text-xs text-slate-500">Tap 🔊 on any word or sentence for natural Gemini Studio pronunciation (cached offline).</p></div>' +
                  '<div class="flex flex-wrap gap-1.5">' + [50,100,150,200].map(function (n) { return '<button type="button" data-act="voc-cnt" data-n="' + n + '" class="' + (!isLocked && Number(st.vocabTargetCount) === n ? 'bp' : 'bg') + '"' + dis + '>' + n + ' Words</button>'; }).join('') + '</div></div>' +
                '<div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">' +
                  '<div class="flex flex-wrap gap-1">' +
                    ['All','A1','A2','B1','B2'].map(function (c) { return '<button type="button" data-act="voc-cefr" data-c="' + c + '" class="' + (!isLocked && st.vocabCefr === c ? 'bd' : 'bg') + ' !py-1 !px-2.5"' + dis + '>' + c + '</button>'; }).join('') +
                    [['unmastered','New / Needs Review'],['all','All 200'],['mastered','Mastered']].map(function (s) { return '<button type="button" data-act="voc-stat" data-s="' + s[0] + '" class="' + (!isLocked && st.vocabStatus === s[0] ? 'bp !bg-violet-600' : 'bg') + ' !py-1 !px-2.5"' + dis + '>' + s[1] + '</button>'; }).join('') +
                  '</div>' +
                  '<div class="flex flex-wrap items-center gap-1.5 flex-1 sm:flex-initial justify-end">' +
                    '<input id="vocab-search" type="text" value="' + esc(st.vocabQuery || '') + '" placeholder="Search German or English..." class="in sm:!w-48" />' +
                    '<button type="button" data-act="voc-en" class="bg !py-1.5">' + (st.vocabShowEn ? '🇬🇧 EN: ON' : '🇬🇧 EN: OFF') + '</button>' +
                    (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="vocab" class="ba !py-1.5">🔓 Unlock Batch</button>'
                              : '<button type="button" data-act="voc-ai-batch" class="ba !py-1.5">' + (TELC.isBusy('voc-ai12') ? '⏳ Batching...' : '✨ AI-Customise 12') + '</button>') +
                  '</div></div></div>' +
              '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
              DE.renderFillList(vCfg) +
              '<div id="vocab-grid-wrap" class="space-y-3">' + renderGridOnly() + '</div>' +
              (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('vocab', '🎨 A1–B2 Vocab (50–200)') : '') + '</div>';
          }
        };
      }
    });

    /* ---------------- PLUGIN 3: GERMAN VERB MASTERY (PARTS 1-7 & 69 IRREGULARS) ---------------- */
    TELC.definePlugin('verbs', {
      label: '🔥 Verb Mastery',
      factory: function () {
        var VP = TELC.loadPack('verbs', function (raw) {
          var sec = {}, cur = '';
          raw.split('\n').forEach(function (l) {
            var t = l.trim(); if (!t) return;
            var m = t.match(/^\[(GRIDS|DRILLS|V69)\]$/);
            if (m) { cur = m[1]; sec[cur] = []; } else if (cur) sec[cur].push(t);
          });
          var persons = ['ich', 'du', 'er / sie / es', 'wir', 'ihr', 'sie / Sie'];
          var grids = (sec.GRIDS || []).map(function (r) {
            var p = r.split('|');
            var cols = p[4].split('~').map(function (c) {
              var kv = c.split(':');
              return { id: kv[0], label: kv[0], answers: kv[1].split(',').map(function (cell) { return cell.indexOf('/') !== -1 ? cell.split('/') : cell; }) };
            });
            return { id: p[0], part: p[1], title: p[2], note: p[3], rows: persons, cols: cols };
          });
          var drills = [];
          (sec.DRILLS || []).forEach(function (line) {
            line.split(';;').forEach(function (ch) {
              var p = ch.trim().split('|'); if (p.length < 8) return;
              drills.push({ id: p[0], letter: p[1], part: p[2], cat: p[3], q: p[4], cue: p[5], accepted: p[6].split('~'), tagged: p[7], why: p[8] });
            });
          });
          var v69 = [];
          (sec.V69 || []).forEach(function (line) {
            line.split(';;').forEach(function (ch) {
              var p = ch.trim().split('|'); if (p.length < 6) return;
              v69.push({ inf: p[0], pres: p[1], praet: p[2], part2: p[3], aux: p[4], en: p[5] });
            });
          });
          return { grids: grids, drills: drills, v69: v69 };
        });

        var PART_META = {
          p1: ['1. Präsens', 'Part 1: Present Tense & Imperative (Maps 049–052)', 'Regular endings (-e, -st, -t, -en, -t, -en) • -t/-d stem adds -e- (du arbeitest) • -s/-ß/-z du adds -t (du heißt) • Stem-vowel shift ONLY in du & er/sie/es (du fährst, du sprichst, du liest) • -eln drops e in ich (ich sammle). Say every corrected form aloud!', { A: 'Drill A: Present Tense in Context (14 Items)', B: 'Drill B: Imperative — du, ihr & Sie (4 Items)' }],
          p2: ['2. Modals', 'Part 2: Modal Verbs + möchten (Maps 053–056)', 'Modal sits conjugated in Position 2; main verb goes to the end as an infinitive (Ich kann heute nicht kommen). ich = er/sie/es (no ending: ich kann, er kann); singular has NO umlaut (ich muss vs. wir müssen). Contrast: nicht müssen = not necessary • nicht dürfen = not allowed!', { C: 'Drill C: Modal Verbs in Sentences (10 Items)' }],
          p3: ['3. Separable', 'Part 3: Separable & Inseparable Verbs (Maps 057–058)', 'Separable prefixes (an-, auf-, aus-, ein-, mit-, vor-, zu-, zurück-, fern-, los-) jump to the end (Ich rufe dich an), reunite after a modal (muss anrufen), at the end of a Nebensatz (weil ich anrufe), and take -ge- (angerufen). Inseparable (be-, emp-, ent-, er-, ge-, miss-, ver-, zer-) stay attached and take NO ge- (verstanden, bezahlt, erklärt)!', { D: 'Drill D: Separable Verbs — Build the Sentence (10 Items)', E: 'Drill E: Separable (S) or Inseparable (I) + Partizip II (8 Items)' }],
          p4: ['4. Reflexive', 'Part 4: Reflexive Verbs — Accusative vs. Dative (Maps 044–045)', 'Accusative: mich, dich, sich, uns, euch, sich (Ich wasche mich). Dative: mir, dir, sich, uns, euch, sich whenever the sentence ALREADY has an accusative object (Ich wasche mir die Hände)! Perfekt is ALWAYS formed with haben (Ich habe mich gefreut).', { F: 'Drill F: Reflexive Pronouns in Context (11 Items)' }],
          p5: ['5. Perfekt', 'Part 5: Perfekt — haben vs. sein + Partizip II (Maps 062–066)', 'Use SEIN for movement A→B (gehen, fahren, fliegen, kommen), change of state (aufstehen, einschlafen, werden, sterben) + sein, bleiben, passieren; HABEN for everything else. Participles: regular ge-...-t, irregular ge-...-en, separable prefix+ge-..., inseparable NO ge-, -ieren NO ge- (telefoniert).', { G: 'Drill G: Partizip II Sprint (18 Verbs)', H: 'Drill H: Rewrite Present → Perfekt (14 Sentences)' }],
          p6: ['6. Präteritum', 'Part 6: Präteritum — Spoken Auxiliaries/Modals & Written Past (Maps 067–069)', 'In speech, use Präteritum mainly for sein, haben & modals (war, hatte, konnte, musste). Regular: stem + -te (-ete after -t/-d: arbeitete, öffnete). Irregular: new stem, ich & er/sie/es take NO ending (ich ging, er ging). Modals drop umlaut!', { I: 'Drill I: Präteritum in Context (14 Items)' }],
          p7: ['7. Error Clinic', 'Part 7: Teacher Error Clinic & Weekly 10-Min Verb Routine', 'Find the single classic verb mistake in each sentence, write the full corrected German sentence, and read it aloud.', { J: 'Drill J: Error Clinic — Fix 12 Classic Verb Mistakes' }]
        };

        if (TELC.StudySource) {
          TELC.StudySource.restoreHandlers.verbs = function (slot) {
            if (slot && slot.payload && slot.payload.part && Array.isArray(slot.payload.items)) {
              TELC.state.verbSubTab = slot.payload.part;
              TELC.state.verbAiSets = TELC.state.verbAiSets || {};
              TELC.state.verbAiSets[slot.payload.part] = JSON.parse(JSON.stringify(slot.payload.items));
            }
          };
        }

        function sampleChain10() {
          var mast = TELC.state.verbMastered69 || {}, pool = VP.v69.filter(function (v) { return !mast[v.inf]; });
          if (pool.length < 10) pool = VP.v69.slice(); else pool = pool.slice();
          var out = []; while (pool.length && out.length < 10) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].inf);
          TELC.state.verbChainVerbs = out;
        }
        function verbChainSpoken(v) {
          var auxClean = v.aux.replace('*', '').split(' / ')[0].trim();
          return v.inf + ', er ' + v.pres + ', er ' + v.praet + ', er ' + auxClean + ' ' + v.part2;
        }
        function render69RowsOnly() {
          var st = TELC.state, q = (st.verb69Query || '').trim().toLowerCase(), f = st.verb69Filter || 'all', mast = st.verbMastered69 || {};
          var list = VP.v69.filter(function (v) {
            var fOk = f === 'all' ? true : f === 'unmastered' ? !mast[v.inf] : f === 'ist' ? v.aux.indexOf('ist') !== -1 : f === 'hat' ? v.aux.indexOf('hat') === 0 : /^(an|auf|ein|fern|be|emp|ent|er|ge|ver)/.test(v.inf);
            var qOk = !q || v.inf.toLowerCase().indexOf(q) !== -1 || v.praet.toLowerCase().indexOf(q) !== -1 || v.part2.toLowerCase().indexOf(q) !== -1 || v.en.toLowerCase().indexOf(q) !== -1;
            return fOk && qOk;
          });
          return list.map(function (v) {
            var m = !!mast[v.inf];
            return '<tr class="border-t border-slate-100 text-xs ' + (m ? 'bg-emerald-50/40' : '') + '">' +
              '<td class="p-2 font-extrabold">' + esc(v.inf) + '</td>' +
              '<td class="p-2">' + TELC.highlightDE('{y:' + v.pres + '}') + '</td>' +
              '<td class="p-2">' + TELC.highlightDE('{y:' + v.praet + '}') + '</td>' +
              '<td class="p-2">' + TELC.highlightDE('{y:' + v.aux + ' ' + v.part2 + '}') + '</td>' +
              '<td class="p-2 text-slate-600">' + esc(v.en) + '</td>' +
              '<td class="p-2 text-right whitespace-nowrap"><span class="inline-flex items-center gap-1">' +
                (TELC.ttsBtn ? TELC.ttsBtn(verbChainSpoken(v), '', '!py-0.5 !px-1.5 !text-[10px]', 'Charon') : '') +
                '<button type="button" data-act="v69-mast" data-inf="' + esc(v.inf) + '" class="' + (m ? 'bp !bg-emerald-600' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + (m ? '✓ By Heart' : 'Tick') + '</button></span></td></tr>';
          }).join('') || '<tr><td colspan="6" class="p-4 text-center text-xs text-slate-400">No irregular verbs match this search.</td></tr>';
        }

        TELC.registerActions({
          'verb-sub': function (el) {
            var sub = TELC.state.verbSubTab || 'p1', hasAi = sub !== 'v69' && Array.isArray((TELC.state.verbAiSets || {})[sub]) && TELC.state.verbAiSets[sub].length > 0;
            if (TELC.StudySource && TELC.StudySource.isLocked('verbs', hasAi)) {
              TELC.showToast('🔒 Assigned Verb Set Active', 'Tap "🔓 Manual Override" first to switch Verb parts.', false);
              return;
            }
            TELC.state.verbSubTab = el.getAttribute('data-sub'); TELC.saveState(); TELC.renderStudyStage();
          },
          'verb-rst-ai': function () {
            var sub = TELC.state.verbSubTab || 'p1', curArr = (TELC.state.verbAiSets || {})[sub];
            if (TELC.StudySource) {
              TELC.StudySource.stashIfTeacher('verbs', curArr ? { part:sub, items:curArr } : null);
              var m = TELC.StudySource.get('verbs'); m.override = false; m.preview = false; m.isTeacherActive = false;
            }
            if (TELC.state.verbAiSets) delete TELC.state.verbAiSets[sub];
            delete TELC.aiOutputs.grades['vai_' + sub]; delete TELC.aiOutputs.cells['vai_' + sub];
            TELC.saveState(); TELC.renderStudyStage();
          },
          'verb-rout': function (el) { var k = el.getAttribute('data-rk'); TELC.state.verbRoutineChecks[k] = !TELC.state.verbRoutineChecks[k]; TELC.saveState(); TELC.renderStudyStage(); },
          'verb-grade-jrn': function () {
            var txt = (TELC.state.verbPerfektJournal || '').trim();
            if (!txt) { TELC.showToast('Write 5 Sentences First', 'Write 5 German sentences about your day in the Perfekt.', false); return; }
            TELC.gradeDrill({ mod:'verbs', source:'Verb Mastery: Perfekt Journal', taskContext:'Write 5 sentences about your day in the Perfekt (checking haben vs. sein and Partizip II).', userInput:txt, hasFreeText:true, taskId:'verb-jrn' }, function (html) {
              TELC.aiOutputs.grades.verb_jrn = html; TELC.renderStudyStage();
            });
          },
          'v69-filt': function (el) { TELC.state.verb69Filter = el.getAttribute('data-f'); TELC.saveState(); TELC.renderStudyStage(); },
          'v69-mast': function (el) { var inf = el.getAttribute('data-inf'); TELC.state.verbMastered69[inf] = !TELC.state.verbMastered69[inf]; TELC.saveState(); TELC.renderStudyStage(); },
          'v69-new-chain': function () { sampleChain10(); delete TELC.aiOutputs.grades.v69_chain; delete TELC.aiOutputs.cells.v69_chain; TELC.saveState(); TELC.renderStudyStage(); },
          'verb-ai-gen': function (el) {
            var pt = el.getAttribute('data-pt') || TELC.state.verbSubTab || 'p1', meta = PART_META[pt] || PART_META.p1;
            var curArr = (TELC.state.verbAiSets || {})[pt], SS = TELC.StudySource;
            if (SS && SS.isLocked('verbs', Array.isArray(curArr) && curArr.length > 0)) {
              TELC.showToast('🔒 Assigned Verb Set Protected', 'Tap "🔓 Manual Override" first to generate a replacement AI set.', false);
              return;
            }
            if (SS && curArr) SS.stashIfTeacher('verbs', { part:pt, items:curArr });
            TELC.callAI({
              taskId: 'verb-ai-' + pt, expectJson: true, maxTokens: 1400,
              system: 'Create 8 telc A2-B2 German verb cloze drills for "' + meta[1] + '". Return ONLY JSON array: [{"id":"va1","cat":"Conjugation","q":"German sentence with ___","cue":"infinitive / hint","accepted":["exact answer"],"tagged":"5-color tagged full sentence","why":"1-line verb rule"}].',
              prompt: 'Generate 8 practical family/work/exam German verb drills for ' + meta[1]
            }, function (raw, err) {
              if (err === 'NO_KEY') { TELC.openAiModal(); return; }
              var arr = Array.isArray(raw) ? raw : (raw && (raw.items || raw.drills || raw.questions || raw.set));
              if (Array.isArray(arr) && arr.length) {
                var ansMap = TELC.state.verbDrillAnswers = TELC.state.verbDrillAnswers || {};
                var clean = arr.map(function (x, i) {
                  var id = 'vai_' + pt + '_' + i; delete ansMap[id];
                  var acc = Array.isArray(x.accepted) ? x.accepted.map(String) : (x.accepted || x.answer ? [String(x.accepted || x.answer)] : ['']);
                  return { id:id, cat:x.cat||'Conjugation', meta:meta[0] + ' • AI', q:String(x.q||x.prompt||''), cue:String(x.cue||x.hint||''), accepted:acc, tagged:String(x.tagged||x.q||''), why:String(x.why||'') };
                }).filter(function (x) { return x.q; });
                if (!clean.length) { TELC.showToast('AI Notice', 'Empty AI verb set — please retry.', false); return; }
                TELC.state.verbAiSets = TELC.state.verbAiSets || {};
                TELC.state.verbAiSets[pt] = clean;
                if (SS) SS.assign('verbs', '🔥 Verb Mastery AI (' + meta[0] + ')', meta[0], false);
                delete TELC.aiOutputs.grades['vai_' + pt]; delete TELC.aiOutputs.cells['vai_' + pt];
                TELC.saveState(true); TELC.renderStudyStage();
              } else TELC.showToast('AI Notice', err || 'Could not generate AI verb set.', false);
            });
          }
        });

        var v69Timer = null;
        document.addEventListener('input', function (ev) {
          var t = ev.target; if (!t) return;
          if (t.id === 'verb69-search') {
            TELC.state.verb69Query = t.value; TELC.saveState();
            if (v69Timer) clearTimeout(v69Timer);
            v69Timer = setTimeout(function () { var tb = document.getElementById('verb69-tbody'); if (tb) tb.innerHTML = render69RowsOnly(); }, 140);
          } else if (t.id === 'verb-journal') { TELC.state.verbPerfektJournal = t.value; TELC.saveState(); if (TELC.LexiconBus && TELC.LexiconBus.refreshOrbitDomForInput) TELC.LexiconBus.refreshOrbitDomForInput(t); }
        });

        return {
          render: function () {
            var st = TELC.state, sub = st.verbSubTab || 'p1', SS = TELC.StudySource;
            var m69 = Object.keys(st.verbMastered69 || {}).filter(function (k) { return st.verbMastered69[k]; }).length;
            var aiArr = sub !== 'v69' ? (st.verbAiSets || {})[sub] : null, hasAi = Array.isArray(aiArr) && aiArr.length > 0;
            var isLocked = SS ? SS.isLocked('verbs', hasAi) : false, dis = isLocked ? ' disabled style="opacity:.48;cursor:not-allowed"' : '';
            var verbTabs = [['p1','1. Präsens'],['p2','2. Modals'],['p3','3. Separable'],['p4','4. Reflexive'],['p5','5. Perfekt'],['p6','6. Präteritum'],['p7','7. Error Clinic'],['v69','★ 69 Irregulars (' + m69 + '/69)']];
            var nav = isPhoneP2()
              ? '<select data-v235-verb-sub="1" aria-label="Verb Mastery Part" class="sl v235-mob-sel w-full"' + dis + '>' +
                  verbTabs.map(function (t) { return '<option value="' + t[0] + '" ' + (sub === t[0] ? 'selected' : '') + '>🔥 ' + esc(t[1]) + '</option>'; }).join('') +
                '</select>'
              : verbTabs.map(function (t) {
                  var on = sub === t[0];
                  return '<button type="button" data-act="verb-sub" data-sub="' + t[0] + '" class="' + (on ? 'br' : 'bg') + '"' + (!on ? dis : '') + '>' + t[1] + '</button>';
                }).join('');

            if (sub === 'v69') {
              if (!Array.isArray(st.verbChainVerbs) || st.verbChainVerbs.length < 5) sampleChain10();
              var cVerbs = st.verbChainVerbs.map(function (inf) { return VP.v69.filter(function (v) { return v.inf === inf; })[0]; }).filter(Boolean);
              var chainSeq = cVerbs.map(verbChainSpoken).join('||');
              var chainCfg = {
                unitKey:'v69_chain', stateKey:'verbGridAnswers', source:'Verb Mastery: 69 Irregulars',
                title:'⛓️ 10-Verb Principal Parts Chain Quiz (30 Forms — Auto-Ticks Mastered Verbs!)',
                note:'Speak all 4 forms aloud as a chain (gehen – geht – ging – ist gegangen). Tap 🔊 Listen All 10 to shadow!',
                rowHeader:'Infinitive (Meaning)',
                rows:cVerbs.map(function (v) { return v.inf + ' (' + v.en + ')'; }),
                cols:[
                  { id:'pres', label:'er / sie / es', answers:cVerbs.map(function (v) { return v.pres; }) },
                  { id:'praet', label:'Präteritum', answers:cVerbs.map(function (v) { return v.praet; }) },
                  { id:'perf', label:'Aux + Partizip II', answers:cVerbs.map(function (v) {
                    var a0 = v.aux.replace('*', '').split(' / ')[0].trim(), a1 = v.aux.indexOf('/') !== -1 ? v.aux.split(' / ')[1].trim() : null;
                    var acc = [a0 + ' ' + v.part2, v.part2]; if (a1) acc.unshift(a1 + ' ' + v.part2); if (v.aux === 'hat*') acc.push('ist ' + v.part2);
                    return acc;
                  }) }
                ],
                onGraded: function () {
                  var cm = TELC.aiOutputs.cells.v69_chain || {};
                  cVerbs.forEach(function (v, ri) { if (cm['v69_chain_pres_' + ri] && cm['v69_chain_praet_' + ri] && cm['v69_chain_perf_' + ri]) TELC.state.verbMastered69[v.inf] = true; });
                  TELC.saveState();
                }
              };
              DE.activeConfigs.v69_chain = chainCfg;

              return '<div class="space-y-3">' + TELC.renderLegend() + '<div class="cd !p-2.5 flex flex-wrap gap-1.5">' + nav + '</div>' +
                '<div class="flex justify-between items-center flex-wrap gap-2"><div class="flex flex-wrap gap-1.5"><button type="button" data-act="v69-new-chain" class="ba">🎲 Sample 10 Unmastered Irregular Verbs</button><button type="button" data-act="studio-tts-seq" data-txts="' + esc(chainSeq) + '" data-v="Charon" class="bd">🎧 Shadow All 10 Chains (Studio AI)</button></div>' + TELC.umlautBar() + '</div>' +
                DE.renderGrid(chainCfg) +
                '<div class="cd space-y-2.5"><div class="flex flex-wrap justify-between items-center gap-2"><div><h4 class="text-sm font-extrabold">★ Reference: The 69 Irregular &amp; Mixed Verbs (' + m69 + ' / 69 Known by Heart)</h4><p class="text-[11px] text-slate-500">Tap 🔊 on any row to hear all 4 principal forms in Studio German. <strong>ist / hat:</strong> hat with direct object.</p></div>' +
                  '<input id="verb69-search" type="text" value="' + esc(st.verb69Query || '') + '" placeholder="Search 69 verbs..." class="in sm:!w-48" /></div>' +
                  (isPhoneP2()
                    ? '<select data-v235-v69-filt="1" aria-label="Filter 69 Irregular Verbs" class="sl v235-mob-sel w-full">' +
                        [['all','Filter: All 69 Verbs'],['unmastered','Filter: Unmastered'],['ist','Filter: sein (ist) Verbs'],['hat','Filter: haben (hat) Verbs'],['sep','Filter: Prefix Verbs']].map(function (f) { return '<option value="' + f[0] + '" ' + (st.verb69Filter === f[0] ? 'selected' : '') + '>' + f[1] + '</option>'; }).join('') +
                      '</select>'
                    : '<div class="flex flex-wrap gap-1">' + [['all','All 69'],['unmastered','Unmastered'],['ist','sein (ist) Verbs'],['hat','haben (hat) Verbs'],['sep','Prefix Verbs']].map(function (f) { return '<button type="button" data-act="v69-filt" data-f="' + f[0] + '" class="' + (st.verb69Filter === f[0] ? 'bd' : 'bg') + ' !py-1 !px-2.5">' + f[1] + '</button>'; }).join('') + '</div>') +
                  '<div class="overflow-x-auto max-h-[28rem] overflow-y-auto"><table class="w-full border-collapse text-left"><thead><tr class="bg-slate-50 text-[11px] font-extrabold text-slate-600 sticky top-0"><th class="p-2">Infinitive</th><th class="p-2">er/sie/es</th><th class="p-2">Präteritum</th><th class="p-2">Perfekt</th><th class="p-2">Meaning</th><th class="p-2 text-right">Audio / Heart</th></tr></thead><tbody id="verb69-tbody">' + render69RowsOnly() + '</tbody></table></div></div>' +
                (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('verbs', '🔥 Verb Mastery') : '') + '</div>';
            }

            var meta = PART_META[sub] || PART_META.p1;
            var mObj = SS ? SS.get('verbs') : { override:false, preview:false };
            var showBuiltIn = !hasAi || (mObj.override && mObj.preview);
            var banner = SS ? SS.renderBanner({
              mod:'verbs', hasCustom:hasAi, count:hasAi ? (aiArr.length + ' items') : '',
              fallbackCustomSrc:'🔥 Verb Mastery AI (' + meta[0] + ')',
              builtInLabel:'Built-In Grids & Drills (' + meta[0] + ')',
              lockHint:'Focused AI Drill View active — tap "🔓 Manual Override" -> "📘 Preview Built-In" anytime to see grids.',
              hint:'Complete the conjugation grid & context drill or generate 8 fresh AI sentences.',
              clearAct:'verb-rst-ai'
            }) : '';

            var pGrids = !showBuiltIn ? '' : VP.grids.filter(function (g) { return g.part === sub; }).map(function (g) {
              var gCfg = { unitKey:'vg_' + g.id, stateKey:'verbGridAnswers', source:'Verb Mastery: ' + meta[0], title:g.title, note:g.note, rows:g.rows, cols:g.cols };
              DE.activeConfigs[gCfg.unitKey] = gCfg; return DE.renderGrid(gCfg);
            }).join('');

            var pDrills = !showBuiltIn ? '' : Object.keys(meta[3]).map(function (ltr) {
              var items = VP.drills.filter(function (d) { return d.letter === ltr; });
              var dCfg = { unitKey:'vd_' + ltr, stateKey:'verbDrillAnswers', source:'Verb Mastery: Drill ' + ltr, title:meta[3][ltr], cols:ltr === 'G' ? 3 : 2, items:items };
              DE.activeConfigs[dCfg.unitKey] = dCfg; return DE.renderFillList(dCfg);
            }).join('');

            var aiHtml = '';
            if (hasAi && (!mObj.override || !mObj.preview)) {
              var aiCfg = { unitKey:'vai_' + sub, stateKey:'verbDrillAnswers', source:'Verb Mastery AI: ' + meta[0], title:'✨ Active AI Verb Drill Set — ' + meta[0] + ' (' + aiArr.length + ' Items)', desc:'Focused view — every error routes directly to your Corrections Vault & Visual Maps.', items:aiArr };
              DE.activeConfigs[aiCfg.unitKey] = aiCfg; aiHtml = DE.renderFillList(aiCfg);
            }

            var p7Extra = (sub !== 'p7' || !showBuiltIn) ? '' :
              '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
                '<div class="cd space-y-2"><h4 class="text-sm font-extrabold">🗓️ Weekly 10-Minute Verb Routine</h4>' +
                  ['Day 1: Fill one conjugation grid + one context drill','Day 2: Speak 10 irregular verbs aloud (all 4 chain forms)','Day 3: Repeat yesterday\'s drill from memory without looking','Day 4: Write 5 sentences about your day in the Perfekt & grade below','Day 5: Complete Error Clinic & tick mastered verbs in 69-Table'].map(function (tx, i) {
                    var rk = 'r' + i, on = !!st.verbRoutineChecks[rk];
                    return '<label class="flex items-start gap-2 text-xs py-0.5 cursor-pointer"><input type="checkbox" data-act="verb-rout" data-rk="' + rk + '" ' + (on ? 'checked' : '') + ' /><span class="' + (on ? 'line-through text-slate-400' : 'font-medium') + '">' + esc(tx) + '</span></label>';
                  }).join('') + '</div>' +
                '<div class="cd space-y-2"><div class="flex justify-between items-center"><h4 class="text-sm font-extrabold">✍️ 5-Sentence Perfekt Daily Journal</h4><button type="button" data-act="verb-grade-jrn" class="bp">' + (TELC.isBusy('verb-jrn') ? '⏳ Grading...' : '✨ Grade 5 Sentences') + '</button></div>' +
                  (TELC.LexiconBus && TELC.LexiconBus.renderOrbitStrip ? TELC.LexiconBus.renderOrbitStrip(st.verbPerfektJournal || '', '🔄 Use 1–2 Orbit Words in Your Perfekt Journal', '#verb-journal') : '') + '<textarea id="verb-journal" rows="4" placeholder="Write 5 German sentences in the Perfekt about your day (testing haben vs. sein + Partizip II)..." class="ta">' + esc(st.verbPerfektJournal || '') + '</textarea>' +
                  (TELC.aiOutputs.grades.verb_jrn || '') + '</div></div>';

            return '<div class="space-y-3">' + TELC.renderLegend() + '<div class="cd !p-2.5 space-y-2">' + banner + '<div class="flex flex-wrap gap-1.5">' + nav + '</div></div>' +
              '<div class="cd bg-gradient-to-r from-rose-50/70 via-white to-indigo-50/40 !border-rose-200 space-y-2">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<h3 class="text-xs sm:text-base font-extrabold text-slate-900 flex-1 min-w-0">' + esc(meta[1]) + '</h3>' +
                  '<div class="flex items-center gap-1.5 shrink-0">' +
                    (isPhoneP2() ? '<button type="button" data-act="v235-tog-verb-rules" class="bg !py-1 !px-2 !text-[11px]">' + (v235P2Ui.verbRulesOpen ? '▲ Rules' : '▾ Rules') + '</button>' : '') +
                    (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="verbs" class="ba !py-1.5 !px-2.5">🔓 Unlock</button>'
                              : '<button type="button" data-act="verb-ai-gen" data-pt="' + sub + '" class="ba !py-1.5 !px-2.5">' + (TELC.isBusy('verb-ai-' + sub) ? '⏳...' : (isPhoneP2() ? '✨ 8 AI Verbs' : '✨ Generate 8 Fresh AI Verb Sentences')) + '</button>') +
                  '</div>' +
                '</div>' +
                ((!isPhoneP2() || v235P2Ui.verbRulesOpen) ? '<p class="text-xs text-slate-700 leading-relaxed">' + esc(meta[2]) + '</p>' : '') +
              '</div>' +
              '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
              aiHtml + pGrids + pDrills + p7Extra +
              (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('verbs', '🔥 Verb Mastery') : '') + '</div>';
          }
        };
      }
    });

    TELC.registerActions({
      'v235-tog-verb-rules': function () {
        v235P2Ui.verbRulesOpen = !v235P2Ui.verbRulesOpen;
        TELC.renderStudyStage();
      }
    });

    document.addEventListener('change', function (ev) {
      var t = ev.target; if (!t) return;
      if (t.hasAttribute('data-v235-gram-filt')) {
        var fk = t.getAttribute('data-v235-gram-filt'), fv = t.value;
        if (TELC.actions['gram-filt']) {
          TELC.actions['gram-filt']({ getAttribute: function (a) { return a === 'data-fk' ? fk : (a === 'data-v' ? fv : ''); } });
        }
      } else if (t.hasAttribute('data-v235-verb-sub')) {
        var vs = t.value;
        if (TELC.actions['verb-sub']) {
          TELC.actions['verb-sub']({ getAttribute: function (a) { return a === 'data-sub' ? vs : ''; } });
        }
      } else if (t.hasAttribute('data-v235-v69-filt')) {
        TELC.state.verb69Filter = t.value || 'all';
        TELC.saveState();
        TELC.renderStudyStage();
      }
    });

    /* Refresh #study-stage only if user opened a Pass-2 Study Sub-Tab */
    if (TELC.state.activeTab === 'study' && ['grammar','vocab','verbs'].indexOf(TELC.state.studySubTab) !== -1) {
      TELC.renderStudyStage();
    }
  })();
