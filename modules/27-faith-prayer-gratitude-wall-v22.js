/* =====================================================================
   MODULE 27 (v22.0): FAITH PRAYER & GRATITUDE WALL (365-DAY DAILY LIFE)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var TAGS = ['Marriage & Wife', '3 Boys (12y, 8y, 5m)', 'Exam Peace', 'Health & Rest', 'Provision & Home', 'Praise & Mercy'];
  var OFFLINE_SEEDS = [
    'Philippians 4:6–7 (ESV) — Bring every request to God with thanksgiving; His peace will guard your heart and mind in Christ Jesus.',
    '1 Thessalonians 5:16–18 (ESV) — Rejoice always, pray without ceasing, give thanks in all circumstances.',
    'Lamentations 3:22–23 (ESV) — The steadfast love of the Lord never ceases; His mercies are new every morning.',
    'Psalm 103:2 (ESV) — Bless the Lord, O my soul, and forget not all His benefits toward your marriage and sons.',
    '1 Peter 5:7 (ESV) — Cast all your anxieties on Him, because He cares personally for you and your household.'
  ];

  TELC.registerDefaults({
    faithWallEntries: [],
    faithWallDraft: { kind: 'prayer', tag: TAGS[0], title: '', body: '' },
    faithWallFilter: 'all',
    faithWallSearch: '',
    faithWallReflect: ''
  });

  var _ansEditId = '', _confirmDelId = '', _seedIdx = 0;

  function lifeIso() {
    var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : null;
    if (d && d.id) return d.id;
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }

  function activeEntries() {
    return (TELC.state.faithWallEntries || []).filter(function (e) { return e && !e.deleted; });
  }

  function renderPrayerGratitudeWall() {
    var st = TELC.state, dr = st.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
    var list = activeEntries(), flt = st.faithWallFilter || 'all', q = String(st.faithWallSearch || '').trim().toLowerCase();
    var cntPrayer = list.filter(function (e) { return e.kind === 'prayer' && !e.answered; }).length;
    var cntAns = list.filter(function (e) { return e.kind === 'prayer' && e.answered; }).length;
    var cntGrat = list.filter(function (e) { return e.kind !== 'prayer'; }).length;

    var shown = list.filter(function (e) {
      if (flt === 'active' && (e.kind !== 'prayer' || e.answered)) return false;
      if (flt === 'answered' && !(e.kind === 'prayer' && e.answered)) return false;
      if (flt === 'gratitude' && e.kind === 'prayer') return false;
      if (q && ((e.title || '') + ' ' + (e.body || '') + ' ' + (e.tag || '') + ' ' + (e.answerNote || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var cardsHtml = shown.length ? shown.map(function (e) {
      var isPrayer = (e.kind === 'prayer'), isAns = Boolean(isPrayer && e.answered);
      var bCls = isAns ? 'border-emerald-300 bg-emerald-50/40' : isPrayer ? 'border-indigo-200 bg-white' : 'border-amber-300 bg-amber-50/35';
      var badge = isAns ? '<span class="tg bg-emerald-600 text-white">✨ Answered (' + esc(e.answeredDate || e.dateId) + ')</span>'
        : isPrayer ? '<span class="tg bg-indigo-100 text-indigo-900">🙏 Prayer Request</span>'
        : (e.kind === 'scripture' ? '<span class="tg bg-violet-100 text-violet-900">📖 Scripture Praise</span>' : '<span class="tg bg-amber-200 text-amber-950">🌿 Gratitude</span>');
      var ansDrawer = (_ansEditId === e.id)
        ? '<div class="pt-2 mt-2 border-t border-emerald-200 flex flex-wrap gap-1.5 items-center">' +
            '<input type="text" data-v22-ansnote="' + esc(e.id) + '" value="' + esc(e.answerNote || '') + '" placeholder="How God answered / praise note..." class="in flex-1 min-w-[180px]" />' +
            '<button type="button" data-act="v22-wall-save-ans" data-id="' + esc(e.id) + '" class="bp !bg-emerald-600 !py-1 !px-2.5">✓ Save Answered</button>' +
            '<button type="button" data-act="v22-wall-cancel-ans" class="bg !py-1 !px-2">Cancel</button></div>'
        : '';
      var delCtrl = (_confirmDelId === e.id)
        ? '<button type="button" data-act="v22-wall-del-yes" data-id="' + esc(e.id) + '" class="br !py-0.5 !px-2 !text-[11px]">Confirm</button>' +
          '<button type="button" data-act="v22-wall-del-no" class="bg !py-0.5 !px-2 !text-[11px]">Cancel</button>'
        : '<button type="button" data-act="v22-wall-del-ask" data-id="' + esc(e.id) + '" class="bg !py-0.5 !px-2 !text-[11px] !text-rose-700" title="Remove">🗑️</button>';

      return '<div class="cd !p-3 space-y-1.5 ' + bCls + '">' +
        '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
          '<div class="flex flex-wrap items-center gap-1.5">' + badge +
            '<span class="tg bg-slate-100 text-slate-700">' + esc(e.tag || 'General') + '</span>' +
            '<span class="text-[11px] font-mono text-slate-500">' + esc(e.dateId || '') + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-1">' +
            (isPrayer ? '<button type="button" data-act="v22-wall-tog-ans" data-id="' + esc(e.id) + '" class="' + (isAns ? 'bg !text-emerald-800' : 'ba') + ' !py-0.5 !px-2 !text-[11px]">' + (isAns ? '↩ Reopen' : '✨ Mark Answered') + '</button>' : '') +
            delCtrl +
          '</div>' +
        '</div>' +
        (e.title ? '<div class="text-xs sm:text-sm font-extrabold text-slate-900">' + esc(e.title) + '</div>' : '') +
        '<p class="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">' + esc(e.body || '') + '</p>' +
        (isAns && e.answerNote ? '<div class="p-2 rounded-xl bg-emerald-100/70 border border-emerald-300 text-xs text-emerald-950"><strong>🙌 Praise Note:</strong> ' + esc(e.answerNote) + '</div>' : '') +
        ansDrawer +
      '</div>';
    }).join('') : '<div class="sc text-xs text-slate-500 text-center py-6 md:col-span-2">No entries match this view yet. Add a daily prayer request or gratitude note above!</div>';

    return '<section class="cd !border-amber-300 bg-gradient-to-br from-amber-50/60 via-white to-emerald-50/40 space-y-3 mt-3.5">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-amber-200 text-amber-950 !text-xs">🙏 PRAYER &amp; 🌿 GRATITUDE WALL</span>' +
          '<span class="tg bg-indigo-100 text-indigo-900">' + cntPrayer + ' Active Prayers</span>' +
          '<span class="tg bg-emerald-100 text-emerald-900">✨ ' + cntAns + ' Answered</span>' +
          '<span class="tg bg-amber-100 text-amber-900">🌿 ' + cntGrat + ' Gratitude</span>' +
        '</div><p class="text-xs text-slate-600 mt-1">Runs every calendar day (' + esc(lifeIso()) + ') independent of study dates — record prayers, celebrate answered prayers, and practice daily gratitude.</p></div>' +
        /* __V223_FAITH_TOGGLE__ */ '<div class="flex flex-wrap items-center gap-1.5">' + '<div class="inline-flex items-center rounded-xl border border-amber-300 bg-amber-50/80 p-0.5 text-[11px]">' + '<button type="button" data-act="faith-ai-depth" data-v="fast" class="px-2 py-0.5 rounded-lg font-extrabold ' + (((TELC.aiCfg && TELC.aiCfg.faithAiDepth) || 'fast') !== 'deep' ? 'bg-amber-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Instant ~1–2s Flash model (auto-escalates on complex questions)">⚡ Fast</button>' + '<button type="button" data-act="faith-ai-depth" data-v="deep" class="px-2 py-0.5 rounded-lg font-extrabold ' + ((TELC.aiCfg && TELC.aiCfg.faithAiDepth) === 'deep' ? 'bg-indigo-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Deeper ESV exegesis &amp; cross-reference synthesis">📖 Deep</button></div>' + '<button type="button" data-act="v22-wall-ai-reflect" class="bd !py-1.5 !px-3">' + (TELC.isBusy && TELC.isBusy('v22-wall-ai') ? '⏳ Reflecting...' : '✨ AI Scripture Encouragement') + '</button>' + '</div>' +
      '</div>' +
      (st.faithWallReflect ? '<div class="p-3 rounded-xl bg-indigo-950 text-white text-xs leading-relaxed flex justify-between items-start gap-2"><div class="whitespace-pre-wrap"><strong class="text-amber-300">📖 Daily Wall Reflection:</strong> ' + esc(st.faithWallReflect) + '</div><button type="button" data-act="v22-wall-clr-ref" class="text-slate-300 hover:text-white font-bold px-1">&times;</button></div>' : '') +
      '<div class="sc !bg-white space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap gap-1.5">' +
            [['prayer','🙏 Prayer Request'],['gratitude','🌿 Daily Gratitude'],['scripture','📖 Scripture / Praise']].map(function (k) {
              return '<button type="button" data-act="v22-wall-kind" data-k="' + k[0] + '" class="' + (dr.kind === k[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5">' + k[1] + '</button>';
            }).join('') +
          '</div>' +
          '<select data-v22-wall-in="tag" class="sl">' + TAGS.map(function (t) { return '<option value="' + esc(t) + '" ' + (dr.tag === t ? 'selected' : '') + '>Focus: ' + esc(t) + '</option>'; }).join('') + '</select>' +
        '</div>' +
        '<input type="text" data-v22-wall-in="title" value="' + esc(dr.title || '') + '" placeholder="Short title (optional — e.g., Peace for wife &amp; boys, Grateful for quiet morning)..." class="in" />' +
        '<div class="flex flex-col sm:flex-row gap-2">' +
          '<textarea rows="2" data-v22-wall-in="body" placeholder="' + (dr.kind === 'prayer' ? 'Write your prayer request to bring before the Lord...' : 'Write a specific mercy or gratitude from today...') + '" class="ta flex-1">' + esc(dr.body || '') + '</textarea>' +
          '<button type="button" data-act="v22-wall-add" class="bp sm:self-end shrink-0 !py-2.5 !px-4">+ Add to Wall</button>' +
        '</div>' +
      '</div>' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap gap-1.5">' +
          [['all','All (' + list.length + ')'],['active','🙏 Active (' + cntPrayer + ')'],['answered','✨ Answered (' + cntAns + ')'],['gratitude','🌿 Gratitude (' + cntGrat + ')']].map(function (f) {
            return '<button type="button" data-act="v22-wall-flt" data-f="' + f[0] + '" class="' + (flt === f[0] ? 'bd' : 'bg') + ' !py-1 !px-2.5">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
        '<input type="text" data-v22-wall-search="1" value="' + esc(st.faithWallSearch || '') + '" placeholder="Search prayers &amp; gratitude..." class="in !w-full sm:!w-56" />' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + cardsHtml + '</div>' +
    '</section>';
  }

  var prevFaithView = TELC.views.faith;
  TELC.views.faith = function () { return prevFaithView() + renderPrayerGratitudeWall(); };

  TELC.registerActions({
    'v22-wall-kind': function (el) {
      TELC.state.faithWallDraft = TELC.state.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
      TELC.state.faithWallDraft.kind = el.getAttribute('data-k') || 'prayer';
      TELC.saveState(); TELC.renderMain();
    },
    'v22-wall-add': function () {
      var dr = TELC.state.faithWallDraft || {};
      var body = String(dr.body || '').trim(), title = String(dr.title || '').trim();
      if (!body && !title) { TELC.showToast('Write Entry First', 'Enter a prayer request or gratitude note before adding.', false); return; }
      TELC.state.faithWallEntries = TELC.state.faithWallEntries || [];
      TELC.state.faithWallEntries.unshift({
        id: 'fw_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        dateId: lifeIso(), kind: dr.kind || 'prayer', tag: dr.tag || TAGS[0],
        title: title, body: body || title, answered: false, answeredDate: '', answerNote: '',
        updatedAt: Date.now(), deleted: false
      });
      TELC.state.faithWallDraft = { kind: dr.kind || 'prayer', tag: dr.tag || TAGS[0], title: '', body: '' };
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast(dr.kind === 'prayer' ? '🙏 Prayer Added to Wall' : '🌿 Gratitude Logged', 'Saved to your 365-day Faith Wall (' + lifeIso() + ').', false);
    },
    'v22-wall-flt': function (el) { TELC.state.faithWallFilter = el.getAttribute('data-f') || 'all'; TELC.saveState(); TELC.renderMain(); },
    'v22-wall-tog-ans': function (el) {
      var id = el.getAttribute('data-id') || '';
      var it = activeEntries().filter(function (x) { return x.id === id; })[0];
      if (!it) return;
      if (it.answered) { it.answered = false; it.updatedAt = Date.now(); _ansEditId = ''; TELC.saveState(true); TELC.renderMain(); }
      else { _ansEditId = (_ansEditId === id) ? '' : id; TELC.renderMain(); }
    },
    'v22-wall-cancel-ans': function () { _ansEditId = ''; TELC.renderMain(); },
    'v22-wall-save-ans': function (el) {
      var id = el.getAttribute('data-id') || '';
      var inp = document.querySelector('[data-v22-ansnote="' + id + '"]');
      var it = activeEntries().filter(function (x) { return x.id === id; })[0];
      if (it) {
        it.answered = true; it.answeredDate = lifeIso();
        it.answerNote = inp ? inp.value.trim() : (it.answerNote || '');
        it.updatedAt = Date.now();
      }
      _ansEditId = ''; TELC.saveState(true); TELC.renderMain();
      TELC.showToast('✨ Answered Prayer Celebrated!', 'Marked answered on ' + lifeIso() + '.', false);
    },
    'v22-wall-del-ask': function (el) { _confirmDelId = el.getAttribute('data-id') || ''; TELC.renderMain(); },
    'v22-wall-del-no': function () { _confirmDelId = ''; TELC.renderMain(); },
    'v22-wall-del-yes': function (el) {
      var id = el.getAttribute('data-id') || '';
      (TELC.state.faithWallEntries || []).forEach(function (x) { if (x && x.id === id) { x.deleted = true; x.updatedAt = Date.now(); } });
      _confirmDelId = ''; TELC.saveState(true); TELC.renderMain();
    },
    'v22-wall-clr-ref': function () { TELC.state.faithWallReflect = ''; TELC.saveState(); TELC.renderMain(); },
    'v22-wall-ai-reflect': function () {
      var list = activeEntries().slice(0, 6);
      var summary = list.map(function (e) { return '[' + e.kind + (e.answered ? ':answered' : '') + ' | ' + e.tag + '] ' + (e.title ? e.title + ': ' : '') + e.body; }).join('\n');
      var fb = OFFLINE_SEEDS[_seedIdx++ % OFFLINE_SEEDS.length];
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        TELC.state.faithWallReflect = fb; TELC.saveState(); TELC.renderMain(); return;
      }
      var ld = TELC.getLifeDayObj ? TELC.getLifeDayObj() : { scripture: 'Philippians 4:6–7' };
      TELC.callAI({
        taskId: 'v22-wall-ai', maxTokens: 420,
        system: 'Warm orthodox Christian ESV Bible encourager for a 42yo husband and dad of 3 sons (12y, 8y, 5m). Share 1 concise ESV Scripture reference + a 2-3 sentence prayerful encouragement (<90 words) connecting his active prayer requests and gratitude notes.',
        prompt: 'Today passage: ' + (ld.scripture || 'Psalm 103:1-5') + '\nRecent Prayer & Gratitude Wall items:\n' + (summary || 'Marriage, three sons, peaceful daily stewardship & gratitude.')
      }, function (txt) {
        TELC.state.faithWallReflect = (txt && txt.trim()) ? txt.trim() : fb;
        TELC.saveState(); TELC.renderMain();
      });
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t) return;
    if (t.hasAttribute('data-v22-wall-in')) {
      var k = t.getAttribute('data-v22-wall-in');
      TELC.state.faithWallDraft = TELC.state.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
      TELC.state.faithWallDraft[k] = t.value;
      TELC.saveState();
    } else if (t.hasAttribute('data-v22-wall-search')) {
      var pos = t.selectionStart || t.value.length;
      TELC.state.faithWallSearch = t.value;
      TELC.saveState(); TELC.renderMain();
      var sEl = document.querySelector('[data-v22-wall-search="1"]');
      if (sEl) { sEl.focus(); try { sEl.setSelectionRange(pos, pos); } catch (e) {} }
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.tagName === 'SELECT' && t.hasAttribute('data-v22-wall-in')) {
      TELC.state.faithWallDraft = TELC.state.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
      TELC.state.faithWallDraft[t.getAttribute('data-v22-wall-in')] = t.value;
      TELC.saveState();
    }
  });
})();
