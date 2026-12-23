(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc, DE = TELC.DrillEngine;

    TELC.registerDefaults({
      vgmModuleFilter: 'All',
      vgmCefrFilter: 'All',
      vgmStatusFilter: 'all',
      vgmQuery: '',
      vgmActiveMap: '073',
      vgmMode: 'see',
      vgmMapMastered: {},
      vgmMapRevisit: {},
      vgmWorkbookAnswers: {},
      vgmWorkbookScores: {},
      vgmQuizPicked: {},
      vgmAiReDrillItems: null,
      vgmAiReDrillAnswers: {}
    });

    var MOD_NAMES = {
      '01': 'M01 Foundations (001–012)',
      '02': 'M02 Articles, Gender & Nouns (013–024)',
      '03': 'M03 The Four Cases (025–036)',
      '04': 'M04 Pronouns & Possessives (037–048)',
      '05': 'M05 Verbs & Conjugation (049–060)',
      '06': 'M06 German Tenses (061–072)',
      '07': 'M07 Sentence Structure & Word Order (073–084)',
      '08': 'M08 Adjectives, Adverbs & Comp. (085–096)',
      '09': 'M09 Prepositions & Connectors (097–108)',
      '10': 'M10 Everyday Grammar & Mistakes (109–120)'
    };

    var WORKBOOK_SAMPLE = [
      { id:'wb01', cat:'fill', meta:'M01 Fill • Map 005', cue:'sein / haben', map:'005', q:'Ich ___ heute sehr müde. (sein)', accepted:['bin'], tagged:'Ich {y:bin} heute sehr müde.', why:'ich form of sein is bin.' },
      { id:'wb02', cat:'choose', meta:'M01 Choose • Map 010', cue:'nicht / kein', map:'010', q:'Ich habe ___ Auto. (nicht / kein)', accepted:['kein'], tagged:'Ich habe {y:kein} Auto.', why:'ein/no-article noun takes kein.' },
      { id:'wb03', cat:'correct', meta:'M01 Correct • Map 012', cue:'es gibt + Akk', map:'012', q:'Fix: Gibt es hier ein Supermarkt?', accepted:['Gibt es hier einen Supermarkt?','Gibt es hier einen Supermarkt'], tagged:'Gibt es hier {ym:einen Supermarkt}?', why:'es gibt takes Akkusativ masc -> einen.' },
      { id:'wb04', cat:'fill', meta:'M02 Fill • Map 015', cue:'der / die / das', map:'015', q:'___ Zeitung (article)', accepted:['die'], tagged:'{f:die Zeitung}', why:'-ung endings are always feminine.' },
      { id:'wb05', cat:'transform', meta:'M02 Transform • Map 019', cue:'Plural', map:'019', q:'Plural with article: das Buch → ___', accepted:['die Bücher'], tagged:'{p:die} {yp:Bücher}', why:'Group -er + umlaut: die Bücher.' },
      { id:'wb06', cat:'correct', meta:'M02 Correct • Map 022', cue:'n-Declension', map:'022', q:'Fix: Ich kenne den Student.', accepted:['Ich kenne den Studenten.','Ich kenne den Studenten'], tagged:'Ich kenne {ym:den Studenten}.', why:'Weak masc nouns add -en outside NOM sg.' },
      { id:'wb07', cat:'fill', meta:'M03 Fill • Map 032', cue:'Dative verb', map:'032', q:'Das Buch gehört ___ Lehrerin. (die)', accepted:['der'], tagged:'Das Buch gehört {yf:der} Lehrerin.', why:'gehören takes dative; fem -> der.' },
      { id:'wb08', cat:'transform', meta:'M03 Transform • Map 031', cue:'Pronoun order', map:'031', q:'Replace "den Ball": Ich gebe dem Kind den Ball. → Ich gebe ___ .', accepted:['ihn dem Kind','Ich gebe ihn dem Kind.','Ich gebe ihn dem Kind'], tagged:'Ich gebe {ym:ihn} {yn:dem Kind}.', why:'Pronoun always comes before noun.' },
      { id:'wb09', cat:'correct', meta:'M03 Correct • Map 030', cue:'Dative plural -n', map:'030', q:'Fix: Ich spiele mit den Kinder.', accepted:['Ich spiele mit den Kindern.','Ich spiele mit den Kindern'], tagged:'Ich spiele mit {yp:den Kindern}.', why:'Dative plural adds -n to the noun.' },
      { id:'wb10', cat:'fill', meta:'M04 Fill • Map 045', cue:'Dative reflexive', map:'045', q:'Ich putze ___ die Zähne.', accepted:['mir'], tagged:'Ich putze {y:mir} {p:die Zähne}.', why:'Second Akk object (die Zähne) -> dative mir.' },
      { id:'wb11', cat:'fill', meta:'M05 Fill • Map 051', cue:'Stem change', map:'051', q:'Er ___ jeden Tag mit dem Rad. (fahren)', accepted:['fährt'], tagged:'Er {y:fährt} jeden Tag mit dem Rad.', why:'a->ä stem change in er form.' },
      { id:'wb12', cat:'correct', meta:'M05 Correct • Map 055', cue:'müssen vs dürfen', map:'055', q:'Fix ("You must not smoke"): Hier musst du nicht rauchen.', accepted:['Hier darfst du nicht rauchen.','Hier darfst du nicht rauchen'], tagged:'Hier {y:darfst du nicht} rauchen.', why:'Forbidden = nicht dürfen.' },
      { id:'wb13', cat:'fill', meta:'M06 Fill • Map 066', cue:'haben / sein', map:'066', q:'Ich ___ nach Berlin gefahren.', accepted:['bin'], tagged:'Ich {y:bin} nach Berlin {y:gefahren}.', why:'Movement A->B takes sein.' },
      { id:'wb14', cat:'fill', meta:'M06 Fill • Map 065', cue:'Partizip II', map:'065', q:'Partizip II of anrufen → ___', accepted:['angerufen'], tagged:'{y:angerufen}', why:'Separable verb puts ge- inside.' },
      { id:'wb15', cat:'transform', meta:'M07 Transform • Map 079', cue:'Front subclause', map:'079', q:'Start with Weil: Ich gehe ins Bett. Ich bin müde.', accepted:['Weil ich müde bin, gehe ich ins Bett.','Weil ich müde bin, gehe ich ins Bett'], tagged:'{y:Weil} ich müde {y:bin, gehe} ich ins Bett.', why:'Verb, verb across the comma.' },
      { id:'wb16', cat:'fill', meta:'M07 Fill • Map 082', cue:'Relative pronoun', map:'082', q:'Das sind die Kinder, mit ___ ich spiele.', accepted:['denen'], tagged:'Das sind die Kinder, mit {yp:denen} ich spiele.', why:'Dative plural relative -> denen.' },
      { id:'wb17', cat:'fill', meta:'M08 Fill • Map 087', cue:'Adj ending', map:'087', q:'Ich sehe den neu___ Film.', accepted:['en'], tagged:'Ich sehe {ym:den neuen} Film.', why:'Akk masc after den -> -en.' },
      { id:'wb18', cat:'fill', meta:'M09 Fill • Map 099', cue:'Two-way prep', map:'099', q:'Ich lege das Buch auf ___ Tisch. (Wohin?)', accepted:['den'], tagged:'Ich lege das Buch auf {ym:den} Tisch.', why:'Wohin? movement -> Akk masc den.' },
      { id:'wb19', cat:'choose', meta:'M09 Choose • Map 106', cue:'Als / Wenn / Wann', map:'106', q:'___ ich ein Kind war, wohnten wir in Graz.', accepted:['Als','als'], tagged:'{y:Als} ich ein Kind war...', why:'Single past period -> Als.' },
      { id:'wb20', cat:'correct', meta:'M10 Correct • Map 119', cue:'False friend', map:'119', q:'Fix: Ich bekomme müde.', accepted:['Ich werde müde.','Ich werde müde'], tagged:'Ich {y:werde} müde.', why:'to become = werden; bekommen = receive.' }
    ];

    function loadMaps() {
      return TELC.loadPack('visual-maps-120', function (raw) {
        return raw.split('\n').map(function (l) {
          var t = l.trim(); if (!t) return null;
          var p = t.split('|');
          if (p.length < 13) return null;
          var mq = p[12].split('~');
          return {
            code: p[0], mod: p[1], cefr: p[2], title: p[3],
            when: p[4], rule: p[5], how: p[6], patterns: p[7],
            watch: p[8], mistake: p[9], example: p[10], recap: p[11],
            quizQ: mq[0] || '', quizOpts: (mq[1] || '').split(','), quizAns: Number(mq[2] || 0), quizWhy: mq[3] || ''
          };
        }).filter(Boolean);
      });
    }

    function inferMapCodes(corr) {
      var text = ((corr.category || '') + ' ' + (corr.original || '') + ' ' + (corr.correctedPlain || '') + ' ' + (corr.explanation || '')).toLowerCase();
      var codes = [];
      var add = function (c) { if (codes.indexOf(c) === -1) codes.push(c); };
      if (/word order|pos(ition)?\s*2|inversion/.test(text)) { add('073'); add('074'); }
      if (/weil|dass|wenn|obwohl|subord|end/.test(text)) { add('078'); add('105'); }
      if (/verb,\s*verb|front clause/.test(text)) add('079');
      if (/ob |whether|indirect/.test(text)) add('080');
      if (/relativ|denen|dessen|deren/.test(text)) add('082');
      if (/deshalb|trotzdem|außerdem/.test(text)) add('107');
      if (/aber|denn|sondern|position 0/.test(text)) add('077');
      if (/akk|accusative|einen|keinen|den /.test(text)) { add('027'); add('028'); }
      if (/dat|dative|helfen|danken|gehören|gefallen|plural\s*-n|söhnen|kindern/.test(text)) { add('029'); add('030'); add('032'); }
      if (/genitiv|trotz|wegen|während/.test(text)) { add('033'); add('102'); }
      if (/reflexiv|mich |mir |dir |sich /.test(text)) { add('044'); add('045'); }
      if (/separab|anruf|aufsteh|einkauf|prefix/.test(text)) { add('057'); add('065'); }
      if (/inseparab|ver-|be-|er-|ge-/.test(text)) { add('058'); add('065'); }
      if (/perfekt|partizip|haben.*sein|bin .*ge/.test(text)) { add('062'); add('066'); }
      if (/präteritum|war |hatte |konnte |musste /.test(text)) add('067');
      if (/adjective|ending|-en |-es |-er /.test(text)) { add('087'); add('088'); add('090'); }
      if (/preposition|mit |für |ohne |auf |in |wo\?|wohin\?/.test(text)) { add('097'); add('098'); add('099'); }
      if (/bekomm|werde|false friend/.test(text)) add('119');
      if (/modal|müssen|dürfen|können/.test(text)) { add('053'); add('055'); }
      if (/stem|fährst|fährt|liest|nimmt|spricht/.test(text)) add('051');
      if (!codes.length) add('120');
      return codes.slice(0, 3);
    }

    function relatedStudySub(modCode) {
      if (modCode === '05' || modCode === '06') return ['verbs', '🔥 Verb Mastery'];
      if (modCode === '07') return ['sentbuilder', '🧱 Sentence Builder'];
      if (modCode === '09') return ['lessons', '🧩 SB Signal Lessons'];
      return ['grammar', '⚡ Daily AI Grammar'];
    }

    /* Hook TELC.logCorrections to tag mapCodes & auto-flag revisit maps */
    var origLog = TELC.logCorrections;
    TELC.logCorrections = function (source, list) {
      var captured = origLog(source, list);
      var rev = TELC.state.vgmMapRevisit = TELC.state.vgmMapRevisit || {};
      var changed = false;
      (captured || []).forEach(function (c) {
        if (!Array.isArray(c.mapCodes) || !c.mapCodes.length) {
          c.mapCodes = inferMapCodes(c);
          changed = true;
        }
        c.mapCodes.forEach(function (mc) {
          if (!rev[mc]) { rev[mc] = true; changed = true; }
        });
      });
      if (changed) TELC.saveState();
      return captured;
    };

    /* Hook TELC.renderGradeBox to inject clickable Map xxx chips */
    var origRenderGradeBox = TELC.renderGradeBox;
    TELC.renderGradeBox = function (res, captured) {
      var html = origRenderGradeBox(res, captured);
      var allCodes = [];
      (captured || []).forEach(function (c) {
        (c.mapCodes || inferMapCodes(c)).forEach(function (mc) {
          if (allCodes.indexOf(mc) === -1) allCodes.push(mc);
        });
      });
      if (!allCodes.length) return html;
      var strip = '<div class="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-indigo-200/70">' +
        '<span class="text-[11px] font-extrabold text-indigo-900">Reinforce Visual Maps:</span>' +
        allCodes.slice(0, 6).map(function (mc) {
          return '<button type="button" data-act="vgm-open-map" data-code="' + mc + '" class="px-2 py-0.5 rounded-lg bg-white border border-indigo-300 hover:bg-indigo-100 text-[11px] font-extrabold text-indigo-800">📘 Map ' + mc + '</button>';
        }).join('') +
        '</div>';
      var endIdx = html.lastIndexOf('</div>');
      return endIdx !== -1 ? (html.slice(0, endIdx) + strip + html.slice(endIdx)) : (html + strip);
    };

    /* Hook Cloud Sync Smart Merge to preserve vgm mastery/revisit/scores */
    if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
      var origMerge = TELC.sync.smartMergeStates;
      TELC.sync.smartMergeStates = function (local, remote) {
        var merged = origMerge(local, remote);
        ['vgmMapMastered', 'vgmMapRevisit'].forEach(function (k) {
          var m = {};
          var lm = (local && local[k]) || {}, rm = (remote && remote[k]) || {};
          Object.keys(rm).forEach(function (id) { if (rm[id]) m[id] = true; });
          Object.keys(lm).forEach(function (id) { if (lm[id]) m[id] = true; });
          merged[k] = m;
        });
        var sc = Object.assign({}, (remote && remote.vgmWorkbookScores) || {});
        var ls = (local && local.vgmWorkbookScores) || {};
        Object.keys(ls).forEach(function (k) { sc[k] = Math.max(Number(sc[k]) || 0, Number(ls[k]) || 0); });
        merged.vgmWorkbookScores = sc;
        return merged;
      };
    }

    TELC.definePlugin('vgm', {
      label: '📘 Visual Maps (120)',
      factory: function () {
        var MAPS = loadMaps();

        function findMap(code) {
          return MAPS.filter(function (x) { return x.code === code; })[0] || MAPS[0];
        }

        TELC.registerActions({
          'vgm-open-map': function (el) {
            var code = el.getAttribute('data-code') || '073';
            TELC.state.activeTab = 'study';
            TELC.state.lastPrimaryTab = 'study';
            TELC.state.studySubTab = 'vgm';
            TELC.state.vgmActiveMap = code;
            TELC.state.vgmMode = 'see';
            TELC.saveState();
            TELC.renderMain();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          },
          'vgm-mode': function (el) {
            TELC.state.vgmMode = el.getAttribute('data-m') || 'see';
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-pick': function (el) {
            TELC.state.vgmActiveMap = el.getAttribute('data-code');
            TELC.state.vgmMode = 'see';
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-mast': function (el) {
            var c = el.getAttribute('data-code');
            TELC.state.vgmMapMastered[c] = !TELC.state.vgmMapMastered[c];
            if (TELC.state.vgmMapMastered[c]) delete TELC.state.vgmMapRevisit[c];
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-rev': function (el) {
            var c = el.getAttribute('data-code');
            TELC.state.vgmMapRevisit[c] = !TELC.state.vgmMapRevisit[c];
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-quiz': function (el) {
            TELC.state.vgmQuizPicked[el.getAttribute('data-code')] = Number(el.getAttribute('data-oi'));
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-mod-f': function (el) {
            TELC.state.vgmModuleFilter = el.getAttribute('data-v');
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-stat-f': function (el) {
            TELC.state.vgmStatusFilter = el.getAttribute('data-v');
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-speak': function (el) {
            var txt = el.getAttribute('data-txt') || '';
            try {
              if ('speechSynthesis' in window && txt) {
                window.speechSynthesis.cancel();
                var u = new SpeechSynthesisUtterance(txt);
                u.lang = 'de-DE'; u.rate = 0.92;
                window.speechSynthesis.speak(u);
              }
            } catch (e) {}
          },
          'vgm-gen-ai': function () {
            var revCodes = Object.keys(TELC.state.vgmMapRevisit || {}).filter(function (k) { return TELC.state.vgmMapRevisit[k]; });
            var active = findMap(TELC.state.vgmActiveMap || '073');
            var targets = revCodes.length ? revCodes.slice(0, 6) : [active.code];
            var targetDesc = targets.map(function (c) { var m = findMap(c); return 'Map ' + m.code + ' (' + m.title + ')'; }).join(', ');

            TELC.callAI({
              taskId: 'vgm-ai', expectJson: true, maxTokens: 1600,
              system: 'Create 6 targeted German grammar practice drills reinforcing these Visual Grammar Maps: ' + targetDesc + '. Return ONLY JSON array: [{"id":"vg1","cat":"Grammar","meta":"Map xxx","cue":"hint","q":"German prompt with ___ or Fix:","accepted":["exact answer"],"tagged":"5-color tagged sentence","why":"1-line rule"}].',
              prompt: 'Focus strictly on: ' + targetDesc + ' | Level: A2-B2 practical everyday/telc exam German.'
            }, function (arr, err) {
              if (err === 'NO_KEY') { TELC.openAiModal(); return; }
              if (Array.isArray(arr) && arr.length) {
                arr.forEach(function (x, i) { x.id = 'vai_m_' + i; });
                TELC.state.vgmAiReDrillItems = arr;
                delete TELC.aiOutputs.grades.vgm_redrill;
                delete TELC.aiOutputs.cells.vgm_redrill;
                TELC.state.vgmMode = 'redrill';
                TELC.saveState();
                TELC.renderStudyStage();
              } else {
                TELC.showToast('AI Notice', err || 'Could not generate targeted drill.', false);
              }
            });
          }
        });

        document.addEventListener('input', function (ev) {
          var t = ev.target;
          if (t && t.id === 'vgm-search') {
            TELC.state.vgmQuery = t.value;
            TELC.saveState();
            TELC.renderStudyStage();
          }
        });

        return {
          render: function () {
            var st = TELC.state, mode = st.vgmMode || 'see';
            var q = (st.vgmQuery || '').trim().toLowerCase();
            var mast = st.vgmMapMastered || {}, rev = st.vgmMapRevisit || {};
            var mastCnt = MAPS.filter(function (m) { return mast[m.code]; }).length;
            var revCnt = MAPS.filter(function (m) { return rev[m.code]; }).length;

            var filtered = MAPS.filter(function (m) {
              var mOk = st.vgmModuleFilter === 'All' || m.mod === st.vgmModuleFilter;
              var sOk = st.vgmStatusFilter === 'all' ? true : st.vgmStatusFilter === 'revisit' ? !!rev[m.code] : st.vgmStatusFilter === 'mastered' ? !!mast[m.code] : !mast[m.code];
              var qOk = !q || m.code.indexOf(q) !== -1 || m.title.toLowerCase().indexOf(q) !== -1 || m.rule.toLowerCase().indexOf(q) !== -1;
              return mOk && sOk && qOk;
            });

            var active = findMap(st.vgmActiveMap || '073');
            var rel = relatedStudySub(active.mod);
            var qPick = Object.prototype.hasOwnProperty.call(st.vgmQuizPicked || {}, active.code) ? st.vgmQuizPicked[active.code] : null;

            var topBar = '<div class="cd space-y-2.5">' +
              '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div><h3 class="text-sm sm:text-base font-extrabold text-slate-900">📘 Visual Grammar Maps (120 Maps • See → Understand → Apply)</h3>' +
                '<p class="text-xs text-slate-500">Mastered: <strong class="text-emerald-700">' + mastCnt + '/120</strong> • Needs Revisit (AI-Linked): <strong class="text-rose-700">' + revCnt + '</strong></p></div>' +
                '<div class="flex flex-wrap gap-1.5">' +
                  [['see','1. See & Understand (Map)'],['workbook','2. Apply (Bonus 01 Workbook)'],['redrill','3. AI Re-Drill Queue (' + revCnt + ')']].map(function (tb) {
                    return '<button type="button" data-act="vgm-mode" data-m="' + tb[0] + '" class="' + (mode === tb[0] ? 'bp' : 'bg') + '">' + tb[1] + '</button>';
                  }).join('') +
                '</div>' +
              '</div></div>';

            var body = '';
            if (mode === 'see') {
              var mapListHtml = filtered.map(function (m) {
                var on = m.code === active.code;
                var cls = on ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-500' : rev[m.code] ? 'border-rose-300 bg-rose-50/70' : mast[m.code] ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-200 bg-white';
                return '<button type="button" data-act="vgm-pick" data-code="' + m.code + '" class="text-left p-2 rounded-xl border text-xs transition ' + cls + '">' +
                  '<div class="flex justify-between font-extrabold text-[10px]"><span>Map ' + m.code + ' • ' + m.cefr + '</span><span>' + (rev[m.code] ? '⚑' : mast[m.code] ? '✓' : '') + '</span></div>' +
                  '<div class="font-bold truncate mt-0.5">' + esc(m.title) + '</div></button>';
              }).join('');

              var mapCard = '<div class="cd space-y-3">' +
                '<div class="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-slate-100">' +
                  '<div><div class="flex flex-wrap gap-1.5"><span class="tg bg-indigo-600 text-white">MAP ' + active.code + '</span><span class="tg bg-slate-100 text-slate-800">Module ' + active.mod + '</span><span class="tg bg-amber-100 text-amber-950">' + active.cefr + '</span></div>' +
                  '<h4 class="text-base sm:text-lg font-extrabold mt-1 text-slate-900">' + esc(active.title) + '</h4></div>' +
                  '<div class="flex flex-wrap gap-1.5">' +
                    '<button type="button" data-act="vgm-mast" data-code="' + active.code + '" class="' + (mast[active.code] ? 'bp !bg-emerald-600' : 'bg') + '">' + (mast[active.code] ? '✓ Mastered' : 'Mark Mastered') + '</button>' +
                    '<button type="button" data-act="vgm-rev" data-code="' + active.code + '" class="' + (rev[active.code] ? 'br' : 'bg') + '">' + (rev[active.code] ? '⚑ Revisit' : 'Flag Revisit') + '</button>' +
                    '<button type="button" data-act="jump-study" data-sub="' + rel[0] + '" class="bd">' + rel[1] + ' →</button>' +
                  '</div></div>' +
                '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">' +
                  '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-slate-500">01 When to use it</div><p class="mt-0.5 font-medium">' + esc(active.when) + '</p></div>' +
                  '<div class="sc !bg-indigo-50/70 !border-indigo-200"><div class="text-[10px] font-extrabold uppercase text-indigo-800">02 The main rule</div><p class="mt-0.5 font-bold text-indigo-950">' + esc(active.rule) + '</p></div>' +
                  '<div class="sc md:col-span-2 !bg-slate-900 text-white"><div class="text-[10px] font-extrabold uppercase text-emerald-300">03 How it works (Visual Structure)</div><div class="mt-1 font-extrabold text-sm">' + esc(active.how) + '</div></div>' +
                  '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-slate-500">04 Key patterns</div><p class="mt-0.5">' + esc(active.patterns) + '</p></div>' +
                  '<div class="sc !bg-amber-50/70 !border-amber-200"><div class="text-[10px] font-extrabold uppercase text-amber-900">05 Watch out</div><p class="mt-0.5">' + esc(active.watch) + '</p></div>' +
                  '<div class="sc !bg-rose-50/70 !border-rose-200"><div class="text-[10px] font-extrabold uppercase text-rose-800">06 Common mistake (❌ → ✅)</div><p class="mt-0.5 font-bold text-rose-950">' + esc(active.mistake) + '</p></div>' +
                  '<div class="sc !bg-emerald-50/70 !border-emerald-200"><div class="flex justify-between items-center"><span class="text-[10px] font-extrabold uppercase text-emerald-800">07 Real-life example</span><button type="button" data-act="vgm-speak" data-txt="' + esc(active.example.split(' (')[0]) + '" class="bg !py-0.5 !px-2 !text-[10px]">🔊 Read DE</button></div><p class="mt-0.5 font-semibold text-emerald-950">' + TELC.highlightDE(active.example) + '</p></div>' +
                '</div>' +
                '<div class="sc !bg-violet-50/60 !border-violet-200 space-y-2"><div class="flex flex-wrap justify-between items-center gap-1"><span class="text-[10px] font-extrabold uppercase text-violet-900">08 Quick visual recap &amp; Mini Quiz</span><span class="tg bg-violet-200 text-violet-950">' + esc(active.recap) + '</span></div>' +
                  '<div class="text-xs font-bold text-slate-900">' + esc(active.quizQ) + '</div>' +
                  '<div class="flex flex-wrap gap-1.5">' + active.quizOpts.map(function (o, oi) {
                    var cls = qPick === null ? 'bg' : oi === active.quizAns ? 'bp !bg-emerald-600' : oi === qPick ? 'br' : 'bg opacity-60';
                    return '<button type="button" data-act="vgm-quiz" data-code="' + active.code + '" data-oi="' + oi + '" class="' + cls + '">' + esc(o) + '</button>';
                  }).join('') + '</div>' +
                  (qPick !== null ? '<div class="text-[11px] font-semibold ' + (qPick === active.quizAns ? 'text-emerald-800' : 'text-rose-800') + '">' + esc(active.quizWhy) + '</div>' : '') +
                '</div></div>';

              body = '<div class="space-y-3">' +
                mapCard +
                '<div class="cd space-y-2.5">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2">' +
                    '<div class="flex flex-wrap gap-1 m-rail">' +
                      '<button type="button" data-act="vgm-mod-f" data-v="All" class="' + (st.vgmModuleFilter === 'All' ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-xs">All 120</button>' +
                      Object.keys(MOD_NAMES).map(function (k) {
                        return '<button type="button" data-act="vgm-mod-f" data-v="' + k + '" class="' + (st.vgmModuleFilter === k ? 'bd' : 'bg') + ' !py-1 !px-2 !text-xs">M' + k + '</button>';
                      }).join('') +
                    '</div>' +
                    '<div class="flex gap-1.5 items-center">' +
                      [['all','All'],['revisit','⚑ Revisit'],['unmastered','Unmastered'],['mastered','✓ Mastered']].map(function (s) {
                        return '<button type="button" data-act="vgm-stat-f" data-v="' + s[0] + '" class="' + (st.vgmStatusFilter === s[0] ? 'bp' : 'bg') + ' !py-1 !px-2 !text-[11px]">' + s[1] + '</button>';
                      }).join('') +
                      '<input id="vgm-search" type="text" value="' + esc(st.vgmQuery || '') + '" placeholder="Search map..." class="in !w-36" />' +
                    '</div>' +
                  '</div>' +
                  '<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-80 overflow-y-auto">' + (mapListHtml || '<div class="col-span-full text-center text-xs text-slate-400 py-4">No maps match filter.</div>') + '</div>' +
                '</div></div>';
            } else if (mode === 'workbook') {
              var wbCfg = {
                unitKey: 'vgm_wb', stateKey: 'vgmWorkbookAnswers', source: 'Visual Maps Workbook (Bonus 01)',
                title: '✍️ Bonus 01 Integrated Practice Workbook (20 Core Items Across M01–M10)',
                desc: 'Fill, choose, transform, and correct. Missed items auto-flag their exact Visual Grammar Map for Revisit!',
                items: WORKBOOK_SAMPLE,
                onGraded: function (loc) {
                  var right = loc.filter(function (x) { return x.ok; }).length;
                  TELC.state.vgmWorkbookScores.bonus01 = Math.max(Number(TELC.state.vgmWorkbookScores.bonus01) || 0, Math.round((right / loc.length) * 100));
                  loc.forEach(function (res, idx) {
                    if (!res.ok && WORKBOOK_SAMPLE[idx]) TELC.state.vgmMapRevisit[WORKBOOK_SAMPLE[idx].map] = true;
                  });
                  TELC.saveState();
                }
              };
              DE.activeConfigs.vgm_wb = wbCfg;
              body = '<div class="space-y-3"><div class="flex justify-between items-center"><span class="tg bg-emerald-100 text-emerald-900">Best Score: ' + (TELC.state.vgmWorkbookScores.bonus01 || 0) + '%</span>' + TELC.umlautBar() + '</div>' + DE.renderFillList(wbCfg) + '</div>';
            } else {
              var revMaps = MAPS.filter(function (m) { return rev[m.code]; });
              var aiItems = Array.isArray(st.vgmAiReDrillItems) && st.vgmAiReDrillItems.length ? st.vgmAiReDrillItems : null;
              var aiHtml = '';
              if (aiItems) {
                var rCfg = { unitKey: 'vgm_redrill', stateKey: 'vgmAiReDrillAnswers', source: 'Visual Maps AI Re-Drill', title: '✨ Targeted AI Reinforcement Drill (' + aiItems.length + ' Items)', desc: 'Generated from your flagged Visual Grammar Maps.', items: aiItems };
                DE.activeConfigs.vgm_redrill = rCfg;
                aiHtml = DE.renderFillList(rCfg);
              }
              body = '<div class="space-y-3">' +
                '<div class="cd flex flex-wrap items-center justify-between gap-2">' +
                  '<div class="text-xs"><strong class="text-sm text-slate-900">🔁 AI-Linked Revisit Queue (' + revMaps.length + ' Maps Flagged)</strong><p class="text-slate-500 mt-0.5">Every missed item from Grammar, Verbs, Sentence Builder, Cloze, Briefe, or Oral auto-flags its Visual Map here.</p></div>' +
                  '<button type="button" data-act="vgm-gen-ai" class="ba">' + (TELC.isBusy('vgm-ai') ? '⏳ Generating...' : '✨ Generate Targeted AI Drill') + '</button>' +
                '</div>' +
                aiHtml +
                '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' +
                  (revMaps.length ? revMaps.map(function (m) {
                    return '<div class="sc flex items-center justify-between gap-2 text-xs"><div><button type="button" data-act="vgm-pick" data-code="' + m.code + '" class="font-extrabold text-indigo-800 hover:underline text-left">📘 Map ' + m.code + ': ' + esc(m.title) + '</button><div class="text-[11px] text-slate-500">' + esc(m.recap) + '</div></div><button type="button" data-act="vgm-mast" data-code="' + m.code + '" class="bg !py-1 !px-2 !text-[11px] shrink-0">✓ Clear</button></div>';
                  }).join('') : '<div class="cd col-span-full text-center text-xs text-slate-500 py-6">No maps flagged yet! Grade any AI drill or Workbook set to populate your targeted review queue.</div>') +
                '</div></div>';
            }

            return '<div class="space-y-3">' + TELC.renderLegend() + topBar + body + '</div>';
          }
        };
      }
    });
  })();
