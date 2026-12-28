/* __V233_MP5_ORBIT_AND_SYNC__ */
(function () {
    'use strict';
    /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
    var TELC = window.TELC, K = TELC.kit, esc = K.esc, normAns = TELC.normAns, DE = TELC.DrillEngine;
    var v235SbUi = { phoneRulesOpen: false };
    function isPhoneSb() {
      return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
    }

    /* Preserve 100% of Pass 3 State Keys Non-Destructively */
    TELC.registerDefaults({
      sbTrainerSubTab: 'mat', sbRulesOpen: true, sbMatMode: 'main', sbActiveSlot: 'auto',
      sbDrawerCat: 'subj', sbPersonFilt: 'all',
      sbMatSlots: {
        pos1: [{ t:'Heute', cat:'time', tag:'Time' }],
        pos2: [{ t:'kaufe', cat:'verb', tag:'+Akk', p:'1s', inf:'kaufen', dom:'buy' }],
        mid:  [{ t:'ich', cat:'subj', tag:'1s', p:'1s' }, { t:'einen Apfel', cat:'akk', tag:'food,buy,have' }],
        end:  [], punct: [{ t:'.', cat:'punct', tag:'.' }],
        conn: [{ t:'weil', cat:'conn', tag:'vend' }],
        c2p1: [{ t:'ich', cat:'subj', tag:'1s', p:'1s' }], c2p2: [], c2mid: [{ t:'Hunger', cat:'akk', tag:'have' }], c2end: [{ t:'habe', cat:'verb', tag:'+Akk', p:'1s', inf:'haben', dom:'have' }]
      },
      sbCustomCards: [],
      sbSwapAnswers: {}, sbConnAnswers: {},
      sbChalTier: 'EASY', sbChalAnswers: {}, sbChalDone: {},
      sbReplayOn: false, sbReplaySubj: 'meine Freundin', sbReplayAnswers: {},
      sbArchFocus: 'All 6 Rules', sbArchAnswers: {}, sbAiChallenges: null
    });

    function loadPack() {
      return TELC.loadPack('sentences', function (raw) {
        var sec = {}, cur = '';
        raw.split('\n').forEach(function (l) {
          var t = l.trim(); if (!t) return;
          var m = t.match(/^\[(RULES|VERBS17|CARDS|SWAP|CONN|CHAL30|ARCH6)\]$/);
          if (m) { cur = m[1]; sec[cur] = []; } else if (cur) sec[cur].push(t);
        });
        var rules = (sec.RULES || []).map(function (r) { var p = r.split('|'); return { id:p[0], title:p[1], maps:p[2], desc:p[3], ex:p[4] }; });
        var pTags = ['1s','2s','3s','1p','2p','3p'], pLabels = ['ich','du','er/sie/es','wir','ihr','sie/Sie'];
        var verbMap = {}, deck = { subj:[], verb:[], modal:[], sep:[], time:[], place:[], akk:[], dat:[], neg:[], conn:[], qword:[], end:[], punct:[] };

        (sec.VERBS17 || []).forEach(function (line) {
          line.split(';').forEach(function (ch) {
            var p = ch.trim().split('|'); if (p.length < 5) return;
            var tp = p[0], inf = p[1], val = p[2], dom = p[3], forms = p[4].split(','), pref = p[5] || '';
            verbMap[inf] = { tp:tp, inf:inf, val:val, dom:dom, forms:forms, pref:pref };
            if (tp !== 'm') deck.end.push({ t:inf, cat:'end', tag:'infinitive' });
            if (pref && !deck.end.some(function (x) { return x.t === pref; })) deck.end.push({ t:pref, cat:'end', tag:'prefix:' + inf });
            var targetCat = tp === 'm' ? 'modal' : tp === 's' ? 'sep' : 'verb';
            forms.forEach(function (f, pi) {
              deck[targetCat].push({ t:f, cat:targetCat, tag:val + (pref ? ' ('+pref+'→end)' : ''), p:pTags[pi], pLbl:pLabels[pi], inf:inf, dom:dom, pref:pref });
            });
          });
        });

        (sec.CARDS || []).forEach(function (r) {
          var kv = r.split('|'), cat = kv[0];
          (kv[1] || '').split('~').forEach(function (item) {
            var sp = item.split(':'), txt = sp[0], tg = sp[1] || cat;
            var cleanTxt = txt.replace(/\s*\([^)]+\)/, '');
            deck[cat].push({ t:cleanTxt, label:txt, cat:cat, tag:tg, p:cat==='subj'?tg:'' });
          });
        });

        var parseDrill = function (rows) {
          return (rows || []).map(function (r) {
            var p = r.split('|');
            return { id:p[0], cat:p[1], meta:p[2], q:p[3], accepted:p[4].split('~'), tagged:p[5], why:p[6] };
          });
        };
        var chal30 = (sec.CHAL30 || []).map(function (r) {
          var p = r.split('|');
          return { id:'c'+p[0], num:p[0], tier:p[1], cat:p[2], meta:'#'+p[0]+' • '+p[1], cue:p[3], q:p[4], tiles:p[5].split('~'), accepted:p[6].split('~'), tagged:p[7], why:p[8], baseSubj:p[9], verbInf:p[10] };
        });
        var arch6 = (sec.ARCH6 || []).map(function (r) {
          var p = r.split('|');
          return { id:p[0], cat:p[1], meta:'telc Architect', cue:p[2], q:p[3], tiles:p[4].split('~'), accepted:p[5].split('~'), tagged:p[6], why:p[7] };
        });
        return { rules:rules, verbMap:verbMap, deck:deck, swap:parseDrill(sec.SWAP), conn:parseDrill(sec.CONN), chal30:chal30, arch6:arch6 };
      });
    }

    var CAT_STYLE = {
      subj: 'bg-sky-100 text-sky-950 border-sky-300',
      verb: 'bg-slate-900 text-white border-slate-700',
      modal:'bg-slate-900 text-white border-slate-700',
      sep:  'bg-slate-900 text-white border-slate-700',
      time: 'bg-amber-100 text-amber-950 border-amber-300',
      place:'bg-teal-100 text-teal-950 border-teal-300',
      akk:  'bg-emerald-100 text-emerald-950 border-emerald-300',
      dat:  'bg-purple-100 text-purple-950 border-purple-300',
      neg:  'bg-rose-100 text-rose-950 border-rose-300',
      conn: 'bg-orange-100 text-orange-950 border-orange-300',
      qword:'bg-indigo-100 text-indigo-950 border-indigo-300',
      end:  'bg-slate-200 text-slate-900 border-slate-400',
      punct:'bg-slate-100 text-slate-800 border-slate-300'
    };

    var DRAWERS = [
      ['subj','SUBJECT'],['verb','VERB pos. 2'],['modal','MODAL pos. 2'],['sep','SEPARABLE pos. 2'],
      ['time','TIME'],['place','PLACE (Wo?/Wohin?)'],['akk','OBJECT Akk'],['dat','OBJECT Dat'],
      ['neg','NEGATION'],['conn','CONNECTOR'],['end','END (Inf/Prefix)'],['qword','W-WORD & PUNCT']
    ];

    var DEMOS = {
      inv:  { mode:'main', label:'Rule 1: Time-First', slots:{ pos1:[{t:'Heute',cat:'time',tag:'Time'}], pos2:[{t:'gehe',cat:'verb',tag:'+Wohin?',p:'1s',inf:'gehen',dom:'dir'}], mid:[{t:'ich',cat:'subj',tag:'1s',p:'1s'},{t:'ins Kino',cat:'place',tag:'Wohin?'}], end:[], punct:[{t:'.',cat:'punct',tag:'.'}] } },
      mod:  { mode:'main', label:'Rule 3: Modal Bracket', slots:{ pos1:[{t:'Wir',cat:'subj',tag:'1p',p:'1p'}], pos2:[{t:'müssen',cat:'modal',tag:'+Inf',p:'1p',inf:'müssen',dom:'mod'}], mid:[{t:'heute',cat:'time',tag:'Time'},{t:'zur Arbeit',cat:'place',tag:'Wohin?'}], end:[{t:'fahren',cat:'end',tag:'infinitive'}], punct:[{t:'.',cat:'punct',tag:'.'}] } },
      sep:  { mode:'main', label:'Rule 3: Separable', slots:{ pos1:[{t:'Ich',cat:'subj',tag:'1s',p:'1s'}], pos2:[{t:'rufe',cat:'sep',tag:'+Akk (an→end)',p:'1s',inf:'anrufen',dom:'person',pref:'an'}], mid:[{t:'heute Abend',cat:'time',tag:'Time'},{t:'meine Eltern',cat:'akk',tag:'person,vis'}], end:[{t:'an',cat:'end',tag:'prefix:anrufen'}], punct:[{t:'.',cat:'punct',tag:'.'}] } },
      weil: { mode:'join', label:'Rule 5: weil Verb-End', slots:{ pos1:[{t:'Ich',cat:'subj',tag:'1s',p:'1s'}], pos2:[{t:'gehe',cat:'verb',tag:'+Wohin?',p:'1s',inf:'gehen',dom:'dir'}], mid:[{t:'in die Stadt',cat:'place',tag:'Wohin?'}], end:[], conn:[{t:'weil',cat:'conn',tag:'vend'}], c2p1:[{t:'ich',cat:'subj',tag:'1s',p:'1s'}], c2p2:[], c2mid:[{t:'eine Zeitung',cat:'akk',tag:'text,buy,have,vis'}], c2end:[{t:'brauche',cat:'verb',tag:'+Akk',p:'1s',inf:'brauchen',dom:'any'}], punct:[{t:'.',cat:'punct',tag:'.'}] } },
      vv:   { mode:'first', label:'Rule 6: "Verb, Verb"', slots:{ conn:[{t:'Wenn',cat:'conn',tag:'vend'}], c2p1:[{t:'ich',cat:'subj',tag:'1s',p:'1s'}], c2mid:[{t:'Zeit',cat:'akk',tag:'have'}], c2end:[{t:'habe',cat:'verb',tag:'+Akk',p:'1s',inf:'haben',dom:'have'}], pos2:[{t:'besuche',cat:'verb',tag:'+Akk',p:'1s',inf:'besuchen',dom:'person'}], mid:[{t:'ich',cat:'subj',tag:'1s',p:'1s'},{t:'meine Eltern',cat:'akk',tag:'person,vis'}], end:[], pos1:[], c2p2:[], punct:[{t:'.',cat:'punct',tag:'.'}] } },
      trap: { mode:'main', label:'Page 2 Meaning Trap!', slots:{ pos1:[{t:'Ich',cat:'subj',tag:'1s',p:'1s'}], pos2:[{t:'trinke',cat:'verb',tag:'+Akk',p:'1s',inf:'trinken',dom:'drink'}], mid:[{t:'das Buch',cat:'akk',tag:'text,buy,have,vis'}], end:[], punct:[{t:'.',cat:'punct',tag:'.'}] } }
    };

    var REPLAY_SUBJS = {
      'du':            { label:'du (2nd sg)', pIdx:1, pTag:'2s' },
      'meine Freundin':{ label:'meine Freundin (3rd sg)', pIdx:2, pTag:'3s' },
      'er':            { label:'er (3rd sg)', pIdx:2, pTag:'3s' },
      'wir':           { label:'wir (1st pl)', pIdx:3, pTag:'1p' },
      'ihr':           { label:'ihr (2nd pl)', pIdx:4, pTag:'2p' },
      'die Kinder':    { label:'die Kinder (3rd pl)', pIdx:5, pTag:'3p' }
    };

    /* __V228_MP5_SB_VGM__ */
    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.sentbuilder = function (slot) {
        if (slot && Array.isArray(slot.payload)) {
          TELC.state.sbAiChallenges = JSON.parse(JSON.stringify(slot.payload));
          TELC.state.sbTrainerSubTab = 'arch';
          delete TELC.aiOutputs.grades.sb_arch; delete TELC.aiOutputs.cells.sb_arch;
        }
      };
    }
    TELC.definePlugin('sentbuilder', {
      label: '🧱 Sentence Builder',
      factory: function () {
        var SB = loadPack();

        function ensureSlots() {
          var s = TELC.state.sbMatSlots || {};
          ['pos1','pos2','mid','end','punct','conn','c2p1','c2p2','c2mid','c2end'].forEach(function (k) { if (!Array.isArray(s[k])) s[k] = []; });
          TELC.state.sbMatSlots = s; return s;
        }

        function isVerbCard(c) { return c && (c.cat === 'verb' || c.cat === 'modal' || c.cat === 'sep'); }

        function buildMatSentence() {
          var st = TELC.state, s = ensureSlots(), m = st.sbMatMode || 'main', toks = [];
          var pushArr = function (arr) { (arr || []).forEach(function (c) { if (c && c.t) toks.push(c.t); }); };
          if (m === 'main') {
            pushArr(s.pos1); pushArr(s.pos2); pushArr(s.mid); pushArr(s.end);
          } else if (m === 'join') {
            pushArr(s.pos1); pushArr(s.pos2); pushArr(s.mid); pushArr(s.end);
            var cn = (s.conn[0] && s.conn[0].t) || '';
            if (cn) { if (cn !== 'und' && cn !== 'oder') toks.push(','); toks.push(cn); }
            pushArr(s.c2p1); pushArr(s.c2p2); pushArr(s.c2mid); pushArr(s.c2end);
          } else {
            pushArr(s.conn); pushArr(s.c2p1); pushArr(s.c2mid); pushArr(s.c2end);
            toks.push(','); pushArr(s.pos2); pushArr(s.mid); pushArr(s.end);
          }
          var punc = (s.punct[0] && s.punct[0].t) || '.';
          var out = '';
          toks.forEach(function (tk) {
            if (!out) out = tk.charAt(0).toUpperCase() + tk.slice(1);
            else if (tk === ',') out += ',';
            else out += ' ' + tk;
          });
          if (out && !/[.!?]$/.test(out)) out += punc;
          return out;
        }

        /* Live 5-Second Check + Page 2 Common-Sense Meaning Check */
        function evaluateMat() {
          var m = TELC.state.sbMatMode || 'main', s = ensureSlots(), checks = [];
          var allCards = [].concat(s.pos1, s.pos2, s.mid, s.end, m !== 'main' ? [].concat(s.conn, s.c2p1, s.c2p2, s.c2mid, s.c2end) : []);
          if (!allCards.length) return [{ ok:false, txt:'Tap cards below to lay them onto your Word-Order Mat.' }];

          /* 1. Verb Slot Check */
          var vOk = false, vMsg = '';
          if (m === 'main') {
            var isYN = s.pos1.length === 1 && isVerbCard(s.pos1[0]) && s.pos2.length === 0;
            var isStd = s.pos1.length === 1 && !isVerbCard(s.pos1[0]) && s.pos2.length === 1 && isVerbCard(s.pos2[0]);
            vOk = isYN || isStd;
            vMsg = vOk ? 'Verb Slot OK: Dark-navy verb locked in ' + (isYN ? 'Position 1 (Yes/No Question).' : 'Position 2 with 1 element in Position 1.') :
              (s.pos1.length > 1 ? 'Rule 1 Trap: Only ONE card may sit in Position 1 before the verb!' : 'Place 1 element in Position 1 and 1 dark-navy verb card in Position 2 (or Verb in Pos 1 for Yes/No ?).');
          } else if (m === 'join') {
            var cn = s.conn[0], cTag = cn ? cn.tag : '';
            var c1Ok = s.pos1.length === 1 && s.pos2.length === 1 && isVerbCard(s.pos2[0]);
            var c2Ok = cTag === 'vend' || cTag === 'start' ? (s.c2p2.length === 0 && s.c2end.some(isVerbCard)) :
                       cTag === 'pos1' ? (s.c2p2.length === 1 && isVerbCard(s.c2p2[0]) && s.c2p1.length === 0) :
                       (s.c2p1.length === 1 && s.c2p2.length === 1 && isVerbCard(s.c2p2[0]));
            vOk = c1Ok && !!cn && c2Ok;
            vMsg = vOk ? 'Two-Clause Verb Order OK for "' + cn.t + '"!' : 'Check connector rule: pos0 (aber/denn) = Subj+Verb; pos1 (deshalb/trotzdem) = Verb right after connector; vend (weil/dass/obwohl) = Verb at VERY END!';
          } else {
            var hasFrontEndV = s.c2end.some(isVerbCard), hasMainP2V = s.pos2.length === 1 && isVerbCard(s.pos2[0]);
            vOk = s.conn.length === 1 && hasFrontEndV && hasMainP2V;
            vMsg = vOk ? 'Rule 6 "Verb, Verb" Bridge OK across the comma!' : 'Clause-First needs: Connector (Wenn/Obwohl) → Clause-1 Verb at END → comma → Main Verb immediately first!';
          }
          checks.push({ ok:vOk, txt:vMsg });

          /* 2. Subject-Verb Person Tag Check */
          var checkClausePerson = function (subjs, verbs, lbl) {
            if (!subjs.length || !verbs.length) return { ok:false, txt:lbl + ': Add both a SUBJECT card and a VERB card.' };
            var sp = subjs[0].p, vp = verbs[0].p;
            var ok = sp === vp;
            return { ok:ok, txt: ok ? lbl + ' Person Match OK (' + subjs[0].t + ' + ' + verbs[0].t + ').' : lbl + ' Person Mismatch: "' + subjs[0].t + '" (' + sp + ') does not match "' + verbs[0].t + '" (' + vp + ')!' };
          };
          var c1Subjs = [].concat(s.pos1, s.mid).filter(function (c) { return c.cat === 'subj'; });
          var c1Verbs = [].concat(s.pos1, s.pos2).filter(isVerbCard);
          if (m !== 'first') checks.push(checkClausePerson(c1Subjs, c1Verbs, 'Main Clause'));
          else {
            checks.push(checkClausePerson(s.c2p1.filter(function(c){return c.cat==='subj';}), s.c2end.filter(isVerbCard), 'Front Clause'));
            checks.push(checkClausePerson(s.mid.filter(function(c){return c.cat==='subj';}), s.pos2.filter(isVerbCard), 'Main Clause'));
          }

          /* 3. Bracket (END Slot) & 4. Valency + Page-2 Meaning Check */
          var mainV = c1Verbs[0] || (s.c2end.filter(isVerbCard)[0]);
          var endInf = s.end.filter(function (c) { return c.tag === 'infinitive'; })[0];
          var endPref = s.end.filter(function (c) { return String(c.tag||'').indexOf('prefix:') === 0; })[0];
          var bOk = true, bMsg = 'Sentence Bracket OK.';
          if (mainV && mainV.cat === 'modal' && !endInf) { bOk = false; bMsg = 'Modal Bracket Missing: "' + mainV.t + '" needs an infinitive card in the END slot!'; }
          if (mainV && mainV.cat === 'sep' && (!endPref || endPref.t !== mainV.pref)) { bOk = false; bMsg = 'Separable Prefix Missing: "' + mainV.t + '" needs prefix "' + mainV.pref + '" in the END slot!'; }
          checks.push({ ok:bOk, txt:bMsg });

          var lexInf = (mainV && mainV.cat === 'modal' && endInf) ? endInf.t : (mainV ? mainV.inf : '');
          var lex = SB.verbMap[lexInf];
          var objs = [].concat(s.pos1, s.mid, s.c2mid);
          var akkCard = objs.filter(function (c) { return c.cat === 'akk' || (c.cat === 'neg' && c.tag !== 'adv'); })[0];
          var datCard = objs.filter(function (c) { return c.cat === 'dat'; })[0];
          var plcCard = objs.filter(function (c) { return c.cat === 'place'; })[0];
          var valOk = true, valMsg = 'Case & Place Tags Match.', semOk = true, semMsg = 'Common-Sense Meaning Check OK.';

          if (lex) {
            if (lex.val === '+Dat' && akkCard && !datCard) { valOk = false; valMsg = '"' + lex.inf + '" requires a purple OBJECT Dat card (+Dat), not Accusative "' + akkCard.t + '"!'; }
            if (lex.val === '+Wo?' && plcCard && plcCard.tag === 'Wohin?') { valOk = false; valMsg = '"' + lex.inf + '" requires a Wo? location card (e.g., im Büro), not Wohin? "' + plcCard.t + '"!'; }
            if (lex.val === '+Wohin?' && plcCard && plcCard.tag === 'Wo?') { valOk = false; valMsg = '"' + lex.inf + '" requires a Wohin? direction card (e.g., zur Arbeit / ins Kino), not Wo? "' + plcCard.t + '"!'; }
            if (akkCard && ['drink','food','text','person'].indexOf(lex.dom) !== -1 && String(akkCard.tag||'').indexOf(lex.dom) === -1) {
              semOk = false; semMsg = 'Page 2 Meaning Trap! "' + buildMatSentence() + '" has valid grammar slots, but "' + lex.inf + '" + "' + akkCard.t + '" makes no real-world sense!';
            }
          }
          checks.push({ ok:valOk, txt:valMsg });
          checks.push({ ok:semOk, txt:semMsg });
          return checks;
        }

        function placeCardOnMat(card) {
          var st = TELC.state, s = ensureSlots(), m = st.sbMatMode || 'main', target = st.sbActiveSlot || 'auto';
          var copy = Object.assign({}, card);
          if (target !== 'auto' && s[target]) {
            if (['pos1','pos2','punct','conn','c2p2'].indexOf(target) !== -1) s[target] = [copy];
            else s[target].push(copy);
            return;
          }
          if (copy.cat === 'punct') { s.punct = [copy]; return; }
          if (copy.cat === 'conn') {
            if (copy.tag === 'pos1' && m === 'main') {
              if (s.pos1[0] && s.pos1[0].cat === 'subj') s.mid.unshift(s.pos1[0]);
              s.pos1 = [copy];
            } else {
              if (m === 'main') st.sbMatMode = copy.tag === 'vend' ? 'join' : 'join';
              s.conn = [copy];
            }
            return;
          }
          if (m === 'main') {
            if (copy.cat === 'qword') { if (s.pos1[0] && s.pos1[0].cat === 'subj') s.mid.unshift(s.pos1[0]); s.pos1 = [copy]; s.punct = [{t:'?',cat:'punct',tag:'?'}]; }
            else if (isVerbCard(copy)) s.pos2 = [copy];
            else if (copy.cat === 'subj') { if (!s.pos1.length || s.pos1[0].cat === 'subj') s.pos1 = [copy]; else { s.mid = s.mid.filter(function(x){return x.cat!=='subj';}); s.mid.unshift(copy); } }
            else if (copy.cat === 'end') s.end.push(copy);
            else s.mid.push(copy);
          } else if (m === 'join') {
            var cTag = (s.conn[0] && s.conn[0].tag) || 'vend';
            if (isVerbCard(copy)) { if (!s.pos2.length) s.pos2 = [copy]; else if (cTag === 'vend' || cTag === 'start') s.c2end = [copy]; else s.c2p2 = [copy]; }
            else if (copy.cat === 'subj') { if (!s.pos1.length) s.pos1 = [copy]; else if (cTag === 'pos1') s.c2mid.unshift(copy); else s.c2p1 = [copy]; }
            else if (copy.cat === 'end') s.c2end.unshift(copy);
            else s.c2mid.push(copy);
          } else {
            if (copy.cat === 'subj') { if (!s.c2p1.length) s.c2p1 = [copy]; else s.mid.unshift(copy); }
            else if (isVerbCard(copy)) { if (!s.c2end.length) s.c2end = [copy]; else s.pos2 = [copy]; }
            else if (copy.cat === 'end') s.end.push(copy);
            else if (!s.c2end.length) s.c2mid.push(copy); else s.mid.push(copy);
          }
        }

        function renderSlotBox(slotKey, label, subHint) {
          var s = ensureSlots(), arr = s[slotKey] || [], active = TELC.state.sbActiveSlot === slotKey;
          var chips = arr.map(function (c, idx) {
            return '<button type="button" data-act="sb-rm-slot" data-sk="' + slotKey + '" data-i="' + idx + '" class="px-2.5 py-1 rounded-xl border text-xs font-extrabold shadow-sm flex items-center gap-1 ' + (CAT_STYLE[c.cat] || 'bg-white') + '" title="Click to remove">' +
              '<span>' + esc(c.t) + '</span><span class="opacity-60 text-[10px]">&times;</span></button>';
          }).join('');
          return '<div data-act="sb-pick-slot" data-sk="' + slotKey + '" class="p-2.5 rounded-xl border-2 cursor-pointer transition min-h-[74px] flex flex-col justify-between ' + (active ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20' : 'border-dashed border-slate-300 bg-slate-50/70 hover:border-slate-400') + '">' +
            '<div class="flex items-center justify-between gap-1"><span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">' + esc(label) + '</span>' + (active ? '<span class="tg bg-indigo-600 text-white">Target</span>' : '') + '</div>' +
            '<div class="flex flex-wrap gap-1 my-1">' + (chips || '<span class="text-[11px] text-slate-400">' + esc(subHint) + '</span>') + '</div></div>';
        }

        TELC.registerActions({
          'sbt-sub': function (el) { TELC.state.sbTrainerSubTab = el.getAttribute('data-sub'); TELC.saveState(); TELC.renderStudyStage(); },
          'sb-tog-rules': function () { TELC.state.sbRulesOpen = !TELC.state.sbRulesOpen; TELC.saveState(); TELC.renderStudyStage(); },
          'sb-mat-mode': function (el) { TELC.state.sbMatMode = el.getAttribute('data-m'); TELC.state.sbActiveSlot = 'auto'; TELC.saveState(); TELC.renderStudyStage(); },
          'sb-pick-slot': function (el, ev) {
            if (ev && ev.target && ev.target.closest('[data-act="sb-rm-slot"]')) return;
            var sk = el.getAttribute('data-sk');
            TELC.state.sbActiveSlot = TELC.state.sbActiveSlot === sk ? 'auto' : sk;
            TELC.saveState(); TELC.renderStudyStage();
          },
          'sb-auto-slot': function () { TELC.state.sbActiveSlot = 'auto'; TELC.saveState(); TELC.renderStudyStage(); },
          'sb-rm-slot': function (el) { var sk = el.getAttribute('data-sk'), i = Number(el.getAttribute('data-i')); ensureSlots()[sk].splice(i, 1); delete TELC.aiOutputs.grades.sb_mat; TELC.saveState(); TELC.renderStudyStage(); },
          'sb-clr-mat': function () { TELC.state.sbMatSlots = { pos1:[], pos2:[], mid:[], end:[], punct:[{t:'.',cat:'punct',tag:'.'}], conn:[], c2p1:[], c2p2:[], c2mid:[], c2end:[] }; delete TELC.aiOutputs.grades.sb_mat; TELC.saveState(); TELC.renderStudyStage(); },
          'sb-invert-pos1': function () {
            var s = ensureSlots(), idx = -1;
            s.mid.forEach(function (c, i) { if (idx === -1 && (c.cat === 'time' || c.cat === 'akk' || c.cat === 'place')) idx = i; });
            if (idx !== -1) {
              var front = s.mid.splice(idx, 1)[0];
              if (s.pos1[0]) s.mid.unshift(s.pos1[0]);
              s.pos1 = [front]; TELC.saveState(); TELC.renderStudyStage();
            } else TELC.showToast('Add Time or Object First', 'Place a Time, Object, or Place card in the Middle Field to swap it into Position 1.', false);
          },
          'sb-demo': function (el) {
            var d = DEMOS[el.getAttribute('data-d')]; if (!d) return;
            TELC.state.sbMatMode = d.mode; TELC.state.sbActiveSlot = 'auto';
            TELC.state.sbMatSlots = JSON.parse(JSON.stringify(d.slots));
            delete TELC.aiOutputs.grades.sb_mat; TELC.saveState(); TELC.renderStudyStage();
          },
          'sb-drawer': function (el) { TELC.state.sbDrawerCat = el.getAttribute('data-c'); TELC.saveState(); TELC.renderStudyStage(); },
          'sb-pfilt': function (el) { TELC.state.sbPersonFilt = el.getAttribute('data-p'); TELC.saveState(); TELC.renderStudyStage(); },
          'sb-add-card': function (el) {
            var cat = el.getAttribute('data-cat'), idx = Number(el.getAttribute('data-i')), custom = el.getAttribute('data-cust') === '1';
            var list = custom ? (TELC.state.sbCustomCards || []) : (cat === 'qword' ? [].concat(SB.deck.qword, SB.deck.punct) : SB.deck[cat] || []);
            var card = list[idx]; if (!card) return;
            placeCardOnMat(card); delete TELC.aiOutputs.grades.sb_mat; TELC.saveState(); TELC.renderStudyStage();
          },
          'sb-save-custom': function () {
            var txEl = document.getElementById('sb-cust-txt'), catEl = document.getElementById('sb-cust-cat'), tagEl = document.getElementById('sb-cust-tag');
            var txt = txEl ? txEl.value.trim() : ''; if (!txt) { TELC.showToast('Enter Card Text', 'Type a German word or phrase for your custom card.', false); return; }
            var cat = catEl ? catEl.value : 'time', tag = tagEl ? tagEl.value : 'Time';
            TELC.state.sbCustomCards = TELC.state.sbCustomCards || [];
            TELC.state.sbCustomCards.push({ t:txt, cat:cat, tag:tag, p:cat==='subj'?tag:(isVerbCard({cat:cat})?tag:''), inf:txt, dom:'any', custom:true });
            TELC.saveState(); TELC.renderStudyStage();
          },
          'sb-del-custom': function (el) { var i = Number(el.getAttribute('data-i')); (TELC.state.sbCustomCards || []).splice(i, 1); TELC.saveState(); TELC.renderStudyStage(); },
          'sb-grade-mat': function () {
            var sent = buildMatSentence(), checks = evaluateMat();
            if (!sent) { TELC.showToast('Empty Mat', 'Place cards on the mat first.', false); return; }
            var failed = checks.filter(function (c) { return !c.ok; });
            var loc = failed.length ? failed.map(function (f) {
              return { ok:false, category:'Word Order', original:sent, correctedTagged:sent, correctedPlain:sent, quizPrompt:'Fix sentence built on Mat: "' + sent + '"', quizAnswer:sent, explanation:f.txt };
            }) : null;
            TELC.gradeDrill({
              mod:'sentbuilder', source:'Sentence Builder: Word-Order Mat',
              taskContext:'Evaluate both German word-order/case accuracy AND real-world common-sense meaning (flag nonsense like "Ich trinke das Buch"). 5-Second Check diagnostics: ' + checks.map(function(c){return (c.ok?'[OK] ':'[ISSUE] ')+c.txt;}).join(' | '),
              userInput:sent, localItems:loc, hasFreeText:true, taskId:'sb-mat-g'
            }, function (html) { TELC.aiOutputs.grades.sb_mat = html; TELC.renderStudyStage(); });
          },
          'sb-chal-tier': function (el) { TELC.state.sbChalTier = el.getAttribute('data-t'); TELC.saveState(); TELC.renderStudyStage(); },
          'sb-tog-replay': function () { TELC.state.sbReplayOn = !TELC.state.sbReplayOn; delete TELC.aiOutputs.grades.sb_replay; TELC.saveState(); TELC.renderStudyStage(); },
          'sb-grade-replay': function () {
            var st = TELC.state, tier = st.sbChalTier || 'EASY';
            var list = SB.chal30.filter(function (c) { return tier === 'ALL' || c.tier === tier; });
            var ansMap = st.sbReplayAnswers || {}, tKey = st.sbReplaySubj || 'meine Freundin';
            var any = false, cMap = {};
            var loc = list.map(function (c) {
              var effKey = normAns(c.baseSubj) === normAns(tKey) ? (tKey === 'du' ? 'meine Freundin' : 'du') : tKey;
              var meta = REPLAY_SUBJS[effKey] || REPLAY_SUBJS['meine Freundin'];
              var vEntry = SB.verbMap[c.verbInf], expVerb = vEntry ? vEntry.forms[meta.pIdx] : '';
              var u = (ansMap[c.id + '_' + effKey] || '').trim(); if (u) any = true;
              var uLow = u.toLowerCase();
              var hasSubj = uLow.indexOf(effKey.toLowerCase()) !== -1;
              var hasVerb = !expVerb || uLow.indexOf(expVerb.toLowerCase()) !== -1 || (vEntry && vEntry.pref && uLow.indexOf((vEntry.pref + expVerb).toLowerCase()) !== -1);
              var ok = Boolean(u && hasSubj && hasVerb && u.split(/\s+/).length >= 3);
              cMap[c.id + '_' + effKey] = ok;
              return {
                ok:ok, category:'Conjugation',
                original: u || '(blank replay #' + c.num + ')',
                correctedTagged: 'Subject {y:' + effKey + '} + verb {y:' + (vEntry && vEntry.pref ? expVerb + ' ... ' + vEntry.pref + ' / ' + vEntry.pref + expVerb : expVerb) + '} (from: ' + c.accepted[0] + ')',
                correctedPlain: effKey + ' + ' + expVerb + ' (' + c.accepted[0] + ')',
                quizPrompt: 'Subject-Swap #' + c.num + ' (' + effKey + '): ' + c.accepted[0],
                quizAnswer: expVerb,
                explanation: 'Changing subject to "' + effKey + '" requires ' + meta.label + ' verb form "' + expVerb + '" while keeping ' + c.cue + ' word order.'
              };
            });
            if (!any) { TELC.showToast('Attempt Replay First', 'Rewrite at least one challenge with the swapped subject before grading.', false); return; }
            TELC.aiOutputs.cells.sb_replay = cMap;
            var uTxt = list.map(function (c, i) {
              var effKey = normAns(c.baseSubj) === normAns(tKey) ? (tKey === 'du' ? 'meine Freundin' : 'du') : tKey;
              return '#' + c.num + ' [Swap "' + c.baseSubj + '" -> "' + effKey + '" in "' + c.accepted[0] + '"]: ' + (ansMap[c.id + '_' + effKey] || '(blank)');
            }).join('\n');
            TELC.gradeDrill({ mod:'sentbuilder', source:'Sentence Builder: Subject-Swap Replay', taskContext:'Verify swapped subject, conjugated verb agreement, and German word order.', userInput:uTxt, localItems:loc, hasFreeText:true, taskId:'sb-rep-g' }, function (html) {
              TELC.aiOutputs.grades.sb_replay = html; TELC.renderStudyStage();
            });
          },
          'sb-arch-rst': function () {
            var st = TELC.state;
            if (TELC.StudySource) {
              TELC.StudySource.stashIfTeacher('sentbuilder', st.sbAiChallenges);
              var m = TELC.StudySource.get('sentbuilder'); m.override = false; m.preview = false; m.isTeacherActive = false;
            }
            st.sbAiChallenges = null; delete TELC.aiOutputs.grades.sb_arch; delete TELC.aiOutputs.cells.sb_arch;
            TELC.saveState(); TELC.renderStudyStage();
          },
          'sb-arch-gen': function () {
            var st = TELC.state, SS = TELC.StudySource, hasAi = Array.isArray(st.sbAiChallenges) && st.sbAiChallenges.length > 0;
            if (SS && SS.isLocked('sentbuilder', hasAi)) {
              TELC.showToast('🔒 Assigned Challenges Protected', 'Tap "🔓 Manual Override" first to unlock rule focus & generate new challenges.', false);
              return;
            }
            if (SS) SS.stashIfTeacher('sentbuilder', st.sbAiChallenges);
            var foc = st.sbArchFocus || 'All 6 Rules';
            TELC.callAI({
              taskId:'sb-arch-ai', expectJson:true, maxTokens:1700,
              system:'Create 8 telc A2-B2 German sentence-building challenges testing German word order (' + foc + '). Return ONLY JSON array: [{"id":"sa1","cat":"Word Order","cue":"Rule & Map hint","q":"Instruction + clauses/words to combine","tiles":["scrambled","word","cards","."],"accepted":["Primary correct sentence.","Optional valid word-order variant."],"tagged":"5-color tagged correct sentence using {m:...} {f:...} {n:...} {p:...} {y:...} {ym:...} {yf:...} {yn:...} {yp:...}","why":"1-line word-order rule explanation"}].',
              prompt:'Focus: ' + foc + ' | Context: 42yo dad in Germany (3 boys, telc B1/B2 sabbatical, appointments, emails, everyday family life).'
            }, function (raw, err) {
              if (err === 'NO_KEY') { TELC.openAiModal(); return; }
              var arr = Array.isArray(raw) ? raw : (raw && (raw.items || raw.challenges || raw.drills));
              if (Array.isArray(arr) && arr.length) {
                var ansMap = st.sbArchAnswers = st.sbArchAnswers || {};
                var clean = arr.map(function (x, i) {
                  var id = 'sai_' + i; delete ansMap[id];
                  var acc = Array.isArray(x.accepted) ? x.accepted.map(String) : (x.accepted || x.answer ? [String(x.accepted || x.answer)] : ['']);
                  return { id:id, cat:x.cat||'Word Order', meta:'AI #' + (i + 1), cue:String(x.cue||''), q:String(x.q||''), tiles:Array.isArray(x.tiles)?x.tiles.map(String):[], accepted:acc, tagged:String(x.tagged||acc[0]||''), why:String(x.why||'') };
                }).filter(function (x) { return x.q; });
                if (!clean.length) { TELC.showToast('AI Notice', 'Empty challenge set — please retry.', false); return; }
                st.sbAiChallenges = clean;
                if (SS) SS.assign('sentbuilder', '🧱 AI Sentence Architect (' + foc + ')', foc, false);
                delete TELC.aiOutputs.grades.sb_arch; delete TELC.aiOutputs.cells.sb_arch;
                TELC.saveState(true); TELC.renderStudyStage();
              } else TELC.showToast('AI Notice', err || 'Could not parse AI challenges.', false);
            });
          }
        });

        TELC.registerActions({
          'v235-sb-tog-phone-rules': function () {
            v235SbUi.phoneRulesOpen = !v235SbUi.phoneRulesOpen;
            TELC.renderStudyStage();
          }
        });

        document.addEventListener('change', function (ev) {
          var t = ev.target; if (!t) return;
          if (t.id === 'sb-replay-subj') { TELC.state.sbReplaySubj = t.value; delete TELC.aiOutputs.grades.sb_replay; TELC.saveState(); TELC.renderStudyStage(); }
          else if (t.id === 'sb-arch-foc') { if (TELC.StudySource && TELC.StudySource.isLocked('sentbuilder', Array.isArray(TELC.state.sbAiChallenges) && TELC.state.sbAiChallenges.length > 0)) return; TELC.state.sbArchFocus = t.value; TELC.saveState(); TELC.renderStudyStage(); }
          else if (t.hasAttribute('data-v235-sbt-sub')) { TELC.state.sbTrainerSubTab = t.value || 'mat'; TELC.saveState(); TELC.renderStudyStage(); }
          else if (t.hasAttribute('data-v235-sb-mode')) { TELC.state.sbMatMode = t.value || 'main'; TELC.state.sbActiveSlot = 'auto'; TELC.saveState(); TELC.renderStudyStage(); }
          else if (t.hasAttribute('data-v235-sb-demo')) {
            var dk = t.value;
            if (dk && DEMOS[dk] && TELC.actions['sb-demo']) {
              TELC.actions['sb-demo']({ getAttribute: function (a) { return a === 'data-d' ? dk : ''; } });
            }
          }
          else if (t.hasAttribute('data-v235-sb-drawer')) { TELC.state.sbDrawerCat = t.value || 'subj'; TELC.saveState(); TELC.renderStudyStage(); }
          else if (t.hasAttribute('data-v235-sb-pfilt')) { TELC.state.sbPersonFilt = t.value || 'all'; TELC.saveState(); TELC.renderStudyStage(); }
          else if (t.hasAttribute('data-v235-sb-tier')) { TELC.state.sbChalTier = t.value || 'EASY'; TELC.saveState(); TELC.renderStudyStage(); }
        });

        document.addEventListener('input', function (ev) {
          var t = ev.target; if (!t) return;
          if (t.hasAttribute('data-sbrep-id')) {
            TELC.state.sbReplayAnswers = TELC.state.sbReplayAnswers || {};
            TELC.state.sbReplayAnswers[t.getAttribute('data-sbrep-id')] = t.value;
            TELC.saveState();
          }
        });

        function renderMatTab() {
          var st = TELC.state, m = st.sbMatMode || 'main', sent = buildMatSentence(), checks = evaluateMat();
          var phSb = isPhoneSb();
          var showRulesNow = phSb ? Boolean(v235SbUi.phoneRulesOpen) : Boolean(st.sbRulesOpen);
          var rulesHtml = !showRulesNow ? '' : '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-slate-100">' +
            SB.rules.map(function (r) {
              return '<div class="sc space-y-1"><div class="flex justify-between items-center gap-1"><span class="text-xs font-extrabold text-indigo-950">' + esc(r.title) + '</span><span class="tg bg-indigo-100 text-indigo-800">' + esc(r.maps) + '</span></div><p class="text-[11px] text-slate-600 leading-snug">' + esc(r.desc) + '</p><div class="flex items-center justify-between gap-1.5 text-[11px] font-semibold"><span>' + TELC.highlightDE(r.ex) + '</span>' + (TELC.ttsBtn ? TELC.ttsBtn(r.ex, '', '!py-0 !px-1.5 !text-[10px] shrink-0') : '') + '</div></div>';
            }).join('') + '</div>';

          var matGrid = m === 'main'
            ? '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">' +
                renderSlotBox('pos1', 'Position 1', '1 card: Subj / Time / W-Word / deshalb') +
                renderSlotBox('pos2', 'Position 2 (Verb)', 'Dark-navy Verb / Modal / Separable') +
                renderSlotBox('mid', 'Middle Field (TeKaMoLo)', 'Subj (if inverted) → Time → Dat → Akk → Place') +
                renderSlotBox('end', 'End (Bracket)', 'Infinitive / Separable Prefix') +
                renderSlotBox('punct', 'Punctuation', '. or ?') + '</div>'
            : m === 'join'
            ? '<div class="space-y-2"><div class="text-[11px] font-extrabold uppercase text-slate-500">Clause 1 (Main Clause)</div><div class="grid grid-cols-2 lg:grid-cols-4 gap-2">' +
                renderSlotBox('pos1', 'C1 Position 1', 'Subject / Time') + renderSlotBox('pos2', 'C1 Pos 2 Verb', 'Conjugated Verb') + renderSlotBox('mid', 'C1 Middle Field', 'Time / Objects / Place') + renderSlotBox('end', 'C1 End', 'Infinitive / Prefix') +
              '</div><div class="text-[11px] font-extrabold uppercase text-indigo-700 pt-1">Clause 2 (Joined via Connector)</div><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">' +
                renderSlotBox('conn', 'Connector', 'aber / weil / deshalb / dass') + renderSlotBox('c2p1', 'C2 Subject', 'Subject (empty after deshalb)') + renderSlotBox('c2p2', 'C2 Pos 2 Verb', 'Only for aber/denn/deshalb!') + renderSlotBox('c2mid', 'C2 Middle Field', 'Subj / Time / Objects / Place') + renderSlotBox('c2end', 'C2 Verb at End', 'Verb at VERY END for weil/dass/obwohl') + '</div></div>'
            : '<div class="space-y-2"><div class="text-[11px] font-extrabold uppercase text-orange-700">Front Subordinate Clause (= Position 1)</div><div class="grid grid-cols-2 lg:grid-cols-4 gap-2">' +
                renderSlotBox('conn', 'Connector', 'Wenn / Obwohl') + renderSlotBox('c2p1', 'Subject', 'Right after connector') + renderSlotBox('c2mid', 'Middle Field', 'Time / Objects / Place') + renderSlotBox('c2end', 'Verb Before Comma', 'Conjugated verb at end ,') +
              '</div><div class="text-[11px] font-extrabold uppercase text-indigo-700 pt-1">Main Clause ("Verb, Verb" Bridge Across Comma!)</div><div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
                renderSlotBox('pos2', 'Main Verb First!', 'Verb immediately after comma') + renderSlotBox('mid', 'Subject + Middle Field', 'Subject → Time → Objects → Place') + renderSlotBox('end', 'Main End', 'Separable Prefix / Infinitive') + '</div></div>';

          var dCat = st.sbDrawerCat || 'subj', pFilt = st.sbPersonFilt || 'all';
          var rawCards = dCat === 'qword' ? [].concat(SB.deck.qword, SB.deck.punct) : (SB.deck[dCat] || []);
          var needsPerson = ['verb','modal','sep'].indexOf(dCat) !== -1;
          var shownCards = rawCards.map(function (c, i) { return { c:c, i:i }; }).filter(function (x) {
            return !needsPerson || pFilt === 'all' || x.c.p === pFilt;
          });

          return '<div class="space-y-3">' +
            '<div class="cd ' + (phSb ? '!p-2.5' : '') + ' space-y-2"><div class="flex items-center justify-between gap-2"><div class="min-w-0"><h3 class="text-xs sm:text-sm font-extrabold truncate">📐 The 6 Word-Order Rules &amp; "nicht / kein" Guide</h3>' + (phSb ? '' : '<p class="text-xs text-slate-500">Every card carries the colour of its slot and a person/case tag — read every assembled sentence aloud!</p>') + '</div><button type="button" data-act="' + (phSb ? 'v235-sb-tog-phone-rules' : 'sb-tog-rules') + '" class="bg !py-1 !px-2.5 !text-xs shrink-0">' + (showRulesNow ? '▲ Hide' : '▾ 6 Rules') + '</button></div>' + rulesHtml + '</div>' +
            '<div class="cd space-y-3">' +
              (phSb
                ? '<div class="grid grid-cols-2 gap-1.5">' +
                    '<select data-v235-sb-mode="1" aria-label="Word-Order Mat Mode" class="sl v235-mob-sel w-full">' +
                      [['main','1. Main Clause / ?'],['join','2. Two-Clause Join'],['first','3. Clause-First V,V']].map(function (x) { return '<option value="' + x[0] + '" ' + (m === x[0] ? 'selected' : '') + '>' + x[1] + '</option>'; }).join('') +
                    '</select>' +
                    '<select data-v235-sb-demo="1" aria-label="Load Rule Demo" class="sl v235-mob-sel w-full"><option value="">✨ Load Demo…</option>' +
                      Object.keys(DEMOS).map(function (dk) { return '<option value="' + dk + '">' + esc(DEMOS[dk].label) + '</option>'; }).join('') +
                    '</select></div>'
                : '<div class="flex flex-wrap items-center justify-between gap-2">' +
                    '<div class="flex flex-wrap gap-1.5">' + [['main','1. Main Clause / Question'],['join','2. Two-Clause Connector'],['first','3. Clause-First "Verb, Verb"']].map(function ( x) { return '<button type="button" data-act="sb-mat-mode" data-m="' + x[0] + '" class="' + (m === x[0] ? 'bd' : 'bg') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
                    '<div class="flex flex-wrap gap-1">' + Object.keys(DEMOS).map(function (dk) { return '<button type="button" data-act="sb-demo" data-d="' + dk + '" class="px-2.5 py-1 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-[11px] font-extrabold text-indigo-900">' + esc(DEMOS[dk].label) + '</button>'; }).join('') + '</div></div>') +
              matGrid +
              '<div class="p-3 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">' +
                '<div><div class="text-[10px] uppercase tracking-wider font-extrabold text-indigo-300">Assembled Mat Sentence (Read Aloud! • Target: ' + (st.sbActiveSlot === 'auto' ? 'Smart Auto-Slot' : st.sbActiveSlot.toUpperCase()) + ')</div><div class="text-base font-extrabold mt-0.5">' + esc(sent || 'Tap cards below...') + '</div></div>' +
                '<div class="flex flex-wrap gap-1.5 shrink-0">' +
                  (st.sbActiveSlot !== 'auto' ? '<button type="button" data-act="sb-auto-slot" class="bg !text-xs">Auto-Slot</button>' : '') +
                  (m === 'main' ? '<button type="button" data-act="sb-invert-pos1" class="ba !py-1.5 !px-2.5" title="Move Time/Object to Pos 1 & jump Subject behind Verb">⇄ Time/Obj → Pos 1</button>' : '') +
                  (sent && TELC.ttsBtn ? TELC.ttsBtn(sent, 'Speak Mat', '!bg-slate-800 !text-amber-300 !border-slate-700 !py-1.5 !px-2.5') : '') + '<button type="button" data-act="sb-clr-mat" class="bg !bg-slate-800 !text-slate-200 !border-slate-700">Clear Mat</button>' +
                  '<button type="button" data-act="sb-grade-mat" class="bp">' + (TELC.isBusy('sb-mat-g') ? '⏳ Grading...' : '✨ Grade Mat with AI') + '</button></div></div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5">' + checks.map(function (ck) {
                return '<div class="p-2 rounded-xl border text-[11px] font-semibold ' + (ck.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-300 text-amber-950') + '">' + (ck.ok ? '✓ ' : '⚠️ ') + esc(ck.txt) + '</div>';
              }).join('') + '</div>' + (TELC.aiOutputs.grades.sb_mat || '') + '</div>' +
            '<div class="cd space-y-2.5"><div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-extrabold">🗂️ 208 Colour-Coded Card Drawers (Tap a slot above to target it, or tap any card to place)</span>' + TELC.umlautBar() + '</div>' +
              (phSb
                ? '<div class="grid ' + (needsPerson ? 'grid-cols-2' : 'grid-cols-1') + ' gap-1.5">' +
                    '<select data-v235-sb-drawer="1" aria-label="Select Card Drawer" class="sl v235-mob-sel w-full">' +
                      DRAWERS.map(function (dr) { return '<option value="' + dr[0] + '" ' + (dCat === dr[0] ? 'selected' : '') + '>🗂️ ' + esc(dr[1]) + '</option>'; }).join('') +
                    '</select>' +
                    (!needsPerson ? '' :
                      '<select data-v235-sb-pfilt="1" aria-label="Filter Verb Person" class="sl v235-mob-sel w-full">' +
                        [['all','All 6 Persons'],['1s','ich (1s)'],['2s','du (2s)'],['3s','er/sie/es (3s)'],['1p','wir (1p)'],['2p','ihr (2p)'],['3p','sie/Sie (3p)']].map(function (pf) { return '<option value="' + pf[0] + '" ' + (pFilt === pf[0] ? 'selected' : '') + '>' + pf[1] + '</option>'; }).join('') +
                      '</select>') +
                  '</div>'
                : '<div class="flex flex-wrap gap-1">' + DRAWERS.map(function (dr) {
                    var on = dCat === dr[0];
                    return '<button type="button" data-act="sb-drawer" data-c="' + dr[0] + '" class="px-2.5 py-1 rounded-xl border text-xs font-extrabold ' + (on ? 'ring-2 ring-indigo-500 ' : 'opacity-80 hover:opacity-100 ') + (CAT_STYLE[dr[0]] || 'bg-white') + '">' + esc(dr[1]) + '</button>';
                  }).join('') + '</div>' +
                  (!needsPerson ? '' : '<div class="flex flex-wrap items-center gap-1 pt-1"><span class="text-[11px] font-bold text-slate-500 mr-1">Filter Person Tag:</span>' +
                    [['all','All 6 Persons'],['1s','ich (1s)'],['2s','du (2s)'],['3s','er/sie/es (3s)'],['1p','wir (1p)'],['2p','ihr (2p)'],['3p','sie/Sie (3p)']].map(function (pf) {
                      return '<button type="button" data-act="sb-pfilt" data-p="' + pf[0] + '" class="' + (pFilt === pf[0] ? 'bd' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + pf[1] + '</button>';
                    }).join('') + '</div>')) +
              '<div class="flex flex-wrap gap-1.5 pt-1 max-h-56 overflow-y-auto">' + shownCards.map(function (x) {
                var c = x.c;
                return '<button type="button" data-act="sb-add-card" data-cat="' + dCat + '" data-i="' + x.i + '" class="px-2.5 py-1.5 rounded-xl border text-left shadow-sm transition hover:scale-[1.02] ' + (CAT_STYLE[c.cat] || 'bg-white') + '">' +
                  '<div class="text-xs font-extrabold leading-tight">' + esc(c.label || c.t) + '</div>' +
                  '<div class="text-[9px] font-bold opacity-75">' + esc((c.pLbl ? c.pLbl + ' • ' : '') + (c.inf ? c.inf + ' ' : '') + c.tag) + '</div></button>';
              }).join('') + '</div>' +
              '<div class="pt-2.5 border-t border-slate-100 space-y-2"><div class="text-xs font-extrabold">➕ Make Your Own Cards (Page 13 — Saved to Your Deck)</div>' +
                '<div class="grid grid-cols-1 sm:grid-cols-4 gap-1.5">' +
                  '<input id="sb-cust-txt" type="text" placeholder="e.g., in Bremen / meinen drei Söhnen" class="in" />' +
                  '<select id="sb-cust-cat" class="sl">' + [['time','TIME (Amber)'],['place','PLACE (Teal)'],['akk','OBJECT Akk (Green)'],['dat','OBJECT Dat (Purple)'],['subj','SUBJECT (Sky)'],['verb','VERB pos. 2 (Navy)'],['end','END Infinitive/Prefix']].map(function(o){return '<option value="'+o[0]+'">'+o[1]+'</option>';}).join('') + '</select>' +
                  '<select id="sb-cust-tag" class="sl">' + ['Time','Wo?','Wohin?','person,vis','buy,have','food,buy,have','drink,buy,have','1s','3s','1p','infinitive'].map(function(tg){return '<option value="'+tg+'">Tag: '+tg+'</option>';}).join('') + '</select>' +
                  '<button type="button" data-act="sb-save-custom" class="bp">+ Save Custom Card</button></div>' +
                ((st.sbCustomCards && st.sbCustomCards.length) ? '<div class="flex flex-wrap gap-1.5">' + st.sbCustomCards.map(function (c, ci) {
                  return '<div class="inline-flex items-center rounded-xl border overflow-hidden ' + (CAT_STYLE[c.cat] || 'bg-white') + '"><button type="button" data-act="sb-add-card" data-cust="1" data-i="' + ci + '" class="px-2.5 py-1 text-xs font-extrabold">+ ' + esc(c.t) + ' <span class="text-[9px] opacity-75">(' + esc(c.tag) + ')</span></button><button type="button" data-act="sb-del-custom" data-i="' + ci + '" class="px-1.5 py-1 border-l border-black/10 text-xs font-bold">&times;</button></div>';
                }).join('') + '</div>' : '') + '</div></div></div>';
        }

        function renderChallengesTab() {
          var st = TELC.state, tier = st.sbChalTier || 'EASY', doneMap = st.sbChalDone || {};
          var doneCnt = SB.chal30.filter(function (c) { return doneMap[c.id]; }).length;
          var list = SB.chal30.filter(function (c) { return tier === 'ALL' || c.tier === tier; });

          var topStrip = '<div class="cd space-y-2.5"><div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><h3 class="text-sm font-extrabold">🏆 30 Official Build-a-Sentence Challenges (' + doneCnt + ' / 30 Mastered)</h3><p class="text-xs text-slate-500">Tap scrambled card tiles in slot order (or type directly). Review: Verb Pos Maps 073–074 • Questions 007–008 • Modals 053–054 • Separables 057 • Connectors 077–079, 107.</p></div>' +
            '<button type="button" data-act="sb-tog-replay" class="' + (st.sbReplayOn ? 'ba' : 'bg') + '">🔀 Subject-Swap Replay: ' + (st.sbReplayOn ? 'ON' : 'OFF') + '</button></div>' +
            '<div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">' +
              (isPhoneSb()
                ? '<select data-v235-sb-tier="1" aria-label="Challenge Difficulty Tier" class="sl v235-mob-sel w-full">' +
                    [['EASY','Tier: Easy 01–10'],['MEDIUM','Tier: Medium 11–20'],['HARD','Tier: Hard 21–30'],['ALL','Tier: All 30 Challenges']].map(function (t) { return '<option value="' + t[0] + '" ' + (tier === t[0] ? 'selected' : '') + '>' + t[1] + '</option>'; }).join('') +
                  '</select>'
                : '<div class="flex flex-wrap gap-1.5">' +
                    [['EASY','Easy 01–10'],['MEDIUM','Medium 11–20'],['HARD','Hard 21–30'],['ALL','All 30']].map(function (t) {
                      return '<button type="button" data-act="sb-chal-tier" data-t="' + t[0] + '" class="' + (tier === t[0] ? 'bp' : 'bg') + '">' + t[1] + '</button>';
                    }).join('') + '</div>' + TELC.umlautBar()) +
            '</div></div>';

          if (!st.sbReplayOn) {
            var items = list.map(function (c) {
              return Object.assign({}, c, { meta: (doneMap[c.id] ? '✓ ' : '') + c.meta });
            });
            var cfg = {
              unitKey: 'sb_chal_' + tier, stateKey: 'sbChalAnswers', source: 'Sentence Builder: 30 Challenges',
              title: 'Build-a-Sentence Challenges (' + tier + ' — ' + list.length + ' Tasks)',
              desc: 'Tap the colour-coded tiles to assemble each sentence, read it aloud, and grade to auto-tick mastered items!',
              items: items,
              onGraded: function (loc) {
                loc.forEach(function (res, idx) { if (res.ok && list[idx]) TELC.state.sbChalDone[list[idx].id] = true; });
                TELC.saveState();
              }
            };
            DE.activeConfigs[cfg.unitKey] = cfg;
            return '<div class="space-y-3">' + topStrip + DE.renderFillList(cfg) + '</div>';
          }

          /* Subject-Swap Replay Mode (Page 14 Mastery Drill) */
          var tKey = st.sbReplaySubj || 'meine Freundin', cMap = TELC.aiOutputs.cells.sb_replay || {};
          var rows = list.map(function (c) {
            var effKey = normAns(c.baseSubj) === normAns(tKey) ? (tKey === 'du' ? 'meine Freundin' : 'du') : tKey;
            var rk = c.id + '_' + effKey, val = (st.sbReplayAnswers || {})[rk] || '';
            var cls = Object.prototype.hasOwnProperty.call(cMap, rk) ? (cMap[rk] ? ' ok' : ' er') : '';
            return '<div class="sc space-y-1.5"><div class="flex justify-between items-center text-[11px]"><span class="font-extrabold text-indigo-950">#' + c.num + ' (' + c.tier + ') • Swap "' + esc(c.baseSubj) + '" &rarr; "' + esc(effKey) + '"</span><span class="tg bg-amber-100 text-amber-950">' + esc(c.cue) + '</span></div>' +
              '<div class="text-xs text-slate-600">Base Key: <strong class="text-slate-900">' + esc(c.accepted[0]) + '</strong></div>' +
              '<input type="text" data-sbrep-id="' + esc(rk) + '" value="' + esc(val) + '" placeholder="Rebuild with &quot;' + esc(effKey) + '&quot; + new verb form..." class="in' + cls + '" /></div>';
          }).join('');

          return '<div class="space-y-3">' + topStrip +
            '<div class="cd space-y-3 !border-amber-300 bg-amber-50/30"><div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-2"><span class="text-xs font-extrabold">🔀 Target Replay Subject:</span><select id="sb-replay-subj" class="sl">' +
                Object.keys(REPLAY_SUBJS).map(function (k) { return '<option value="' + esc(k) + '" ' + (tKey === k ? 'selected' : '') + '>' + esc(REPLAY_SUBJS[k].label) + '</option>'; }).join('') +
              '</select><span class="text-[11px] text-slate-600">(Page 14 Tip: Change the subject card — the verb card has to change with it!)</span></div>' +
              '<button type="button" data-act="sb-grade-replay" class="bp">' + (TELC.isBusy('sb-rep-g') ? '⏳ Grading...' : '✨ Grade Subject-Swap Replay') + '</button></div>' +
              '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + rows + '</div>' +
              (TELC.aiOutputs.grades.sb_replay || '') + '</div></div>';
        }

        return {
          render: function () {
            var st = TELC.state, sub = st.sbTrainerSubTab || 'mat';
            var doneCnt = SB.chal30.filter(function (c) { return (st.sbChalDone || {})[c.id]; }).length;
            var sbTabs = [['mat','📐 6 Rules & Word-Order Mat'],['drills','🔄 Swap & Connector Drills'],['chal','🏆 30 Challenges (' + doneCnt + '/30)'],['arch','✨ AI Sentence Architect']];
            var nav = isPhoneSb()
              ? '<select data-v235-sbt-sub="1" aria-label="Sentence Builder Mode" class="sl v235-mob-sel w-full">' +
                  sbTabs.map(function (t) { return '<option value="' + t[0] + '" ' + (sub === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') +
                '</select>'
              : sbTabs.map(function (t) {
                  return '<button type="button" data-act="sbt-sub" data-sub="' + t[0] + '" class="' + (sub === t[0] ? 'bd' : 'bg') + '">' + t[1] + '</button>';
                }).join('');

            var body = '';
            if (sub === 'mat') body = renderMatTab();
            else if (sub === 'drills') {
              var swCfg = { unitKey:'sb_swap', stateKey:'sbSwapAnswers', source:'Sentence Builder: Swap One Card', title:'Mode 2: "Swap One Card" Transformation Drills (8 Items)', desc:'Change ONLY the requested subject, Position-1 slot, negation, or modal bracket and adjust the verb automatically.', items:SB.swap };
              var cnCfg = { unitKey:'sb_conn', stateKey:'sbConnAnswers', source:'Sentence Builder: 4-Way Connectors', title:'Mode 3: Contrasting 4-Way Connector Drills (6 Pairs • 12 Sentences)', desc:'Contrast Position-0 (aber/denn), Verb-Final (weil/dass/obwohl), Position-1 Inversion (deshalb/trotzdem), and Clause-First ("verb, verb").', items:SB.conn };
              DE.activeConfigs.sb_swap = swCfg; DE.activeConfigs.sb_conn = cnCfg;
              body = '<div class="space-y-3"><div class="flex justify-end">' + TELC.umlautBar() + '</div>' + DE.renderFillList(swCfg) + DE.renderFillList(cnCfg) + '</div>';
            } else if (sub === 'chal') body = renderChallengesTab();
            else {
              var foci = ['All 6 Rules','Rule 1: Time/Object First Inversion','Rule 2: Yes/No & W-Questions','Rule 3: Modal & Separable Brackets','Rule 4: TeKaMoLo Middle Field','Rule 5: Position-0 vs. weil/dass/obwohl','Rule 6: deshalb/trotzdem & Clause-First "Verb, Verb"','Negation: nicht vs. kein'];
              var SS = TELC.StudySource, hasAi = Array.isArray(st.sbAiChallenges) && st.sbAiChallenges.length > 0;
              var mObj = SS ? SS.get('sentbuilder') : { override:false, preview:false }, isLocked = SS ? SS.isLocked('sentbuilder', hasAi) : false;
              var showBuiltIn = !hasAi || (mObj.override && mObj.preview);
              var archItems = showBuiltIn ? SB.arch6 : st.sbAiChallenges;
              var banner = SS ? SS.renderBanner({
                mod:'sentbuilder', hasCustom:hasAi, count:hasAi ? (st.sbAiChallenges.length + ' items') : '',
                fallbackCustomSrc:'🧱 AI Sentence Architect (' + (st.sbArchFocus || 'All 6 Rules') + ')',
                builtInLabel:'Starter 6 Sabbatical Exam Structures',
                hint:'Select any of the 6 word-order rules to generate 8 fresh scrambled-tile challenges.',
                clearAct:'sb-arch-rst'
              }) : '';
              var arCfg = { unitKey:'sb_arch', stateKey:'sbArchAnswers', source:'Sentence Builder: AI Architect', title:showBuiltIn ? '🏛️ telc Sabbatical Starter Sentence Pack (6 High-ROI Exam Structures)' : ('✨ Active AI Sentence Architect Challenges (' + archItems.length + ' Items)'), desc:'Tap the scrambled card tiles or type directly. Every mistake logs straight into your Corrections Vault.', items:archItems };
              DE.activeConfigs.sb_arch = arCfg;
              body = '<div class="space-y-3"><div class="cd space-y-2.5">' + banner + '<div class="flex flex-wrap items-center justify-between gap-2">' +
                '<div class="flex flex-wrap items-center gap-2"><span class="text-xs font-extrabold">Target Rule Focus:</span><select id="sb-arch-foc" class="sl"' + (isLocked ? ' disabled style="opacity:.5;cursor:not-allowed"' : '') + '>' + foci.map(function (f) { return '<option value="' + esc(f) + '" ' + (st.sbArchFocus === f ? 'selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select></div>' +
                '<div class="flex flex-wrap gap-1.5">' +
                  (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="sentbuilder" class="ba">🔓 Unlock Override to Customize</button>'
                            : '<button type="button" data-act="sb-arch-gen" class="ba">' + (TELC.isBusy('sb-arch-ai') ? '⏳ Generating...' : '✨ Generate 8 Fresh AI Challenges') + '</button>') +
                '</div></div></div>' +
                '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' + DE.renderFillList(arCfg) + '</div>';
            }

            return '<div class="space-y-3">' + TELC.renderLegend() + '<div class="cd !p-2.5 flex flex-wrap gap-1.5">' + nav + '</div>' + (TELC.LexiconBus && TELC.LexiconBus.renderOrbitStrip ? TELC.LexiconBus.renderOrbitStrip('', '🔄 Today\'s Words in Orbit (Active Across All Modules)', '') : '') + body +
              (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('sentbuilder', '🧱 Sentence Builder') : '') + '</div>';
          }
        };
      }
    });

    /* Refresh #study-stage immediately if user already has Sentence Builder selected */
    if (TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'sentbuilder') {
      TELC.renderStudyStage();
    }
  })();
