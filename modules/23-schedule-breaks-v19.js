/* =====================================================================
   MODULE 23: v19 VISIBLE BREAK INJECTION, RIPPLE SHIFT & BONUS BLOCKS
   (Fixes missing Break cards on Daily Command, ripples downstream blocks,
    and adds +60m Teacher Training & +60m Reinforcing Drills quick buttons)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    v19ExtraBlocks: {},      // dayId -> [ { id, title, sub, type, dur, startMin, done, isBreak } ]
    v19DailyTeachSeeded: {}  // dayId -> true once 60m Teach + 60m Drill added
  });

  function getDayId() {
    return (TELC.state && TELC.state.selectedDayId) || '';
  }

  function getSnapNowMin() {
    var n = new Date();
    return Math.ceil((n.getHours() * 60 + n.getMinutes()) / 5) * 5;
  }

  function m2hm(min) {
    var m = ((Math.round(min) % 1440) + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function getDayExtras(dayId) {
    if (!TELC.state.v19ExtraBlocks || typeof TELC.state.v19ExtraBlocks !== 'object') {
      TELC.state.v19ExtraBlocks = {};
    }
    if (!Array.isArray(TELC.state.v19ExtraBlocks[dayId])) {
      TELC.state.v19ExtraBlocks[dayId] = [];
    }
    return TELC.state.v19ExtraBlocks[dayId];
  }

  /* Push a visible card into today's list & ripple all later unpinned cards forward */
  TELC.v19AddScheduleBlock = function (opts) {
    var dayId = getDayId();
    if (!dayId) return;
    var list = getDayExtras(dayId);
    var startMin = (typeof opts.startMin === 'number') ? opts.startMin : getSnapNowMin();
    var dur = Math.max(5, Number(opts.dur) || 10);
    var item = {
      id: 'v19_' + (opts.kind || 'blk') + '_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      title: opts.title || 'Reset Break',
      sub: opts.sub || 'Step away from screens',
      kind: opts.kind || 'break',
      dur: dur,
      startMin: startMin,
      targetTab: opts.targetTab || '',
      targetUnitId: opts.targetUnitId || '',
      done: false,
      createdAt: Date.now()
    };
    list.push(item);
    list.sort(function (a, b) { return a.startMin - b.startMin; });

    /* Also mirror into legacy schedule overrides if available so ripple clocks stay aligned */
    try {
      var ovMap = (TELC.state.schedOverrides && TELC.state.schedOverrides[dayId]) || {};
      var shiftEnd = startMin + dur + 10;
      Object.keys(ovMap).forEach(function (bid) {
        var ov = ovMap[bid];
        if (ov && !ov.pinned && typeof ov.startMin === 'number' && ov.startMin >= startMin) {
          ov.startMin = Math.max(ov.startMin + dur + 10, shiftEnd);
        }
      });
    } catch (e) {}

    TELC.saveState(true);
    TELC.renderMain();
    TELC.showToast(
      (opts.icon || '⏱️') + ' ' + item.title + ' Added (' + dur + 'm)',
      'Scheduled at ' + m2hm(startMin) + '–' + m2hm(startMin + dur) + ' • Downstream items shifted.',
      false
    );
    return item;
  };

  /* Ensure every active day has the recommended 60m Teacher + 60m Drill pair ready */
  function ensureDailyTeacherPair(dayId) {
    if (!dayId || !TELC.state.v19DailyTeachSeeded) return;
    if (TELC.state.v19DailyTeachSeeded[dayId]) return;
    TELC.state.v19DailyTeachSeeded[dayId] = true;
    var list = getDayExtras(dayId);
    var hasTeach = list.some(function (x) { return x.kind === 'teach'; });
    var hasDrill = list.some(function (x) { return x.kind === 'drill'; });
    var themeHint = (typeof TELC.v19GetDayThemeHint === 'function') ? TELC.v19GetDayThemeHint(dayId) : 'Daily B1 Focus & Vault Repair';
    if (!hasTeach) {
      list.push({
        id: 'v19_teach_daily_' + dayId,
        title: '👩‍🏫 Teacher Training (60m)',
        sub: 'Theme-aligned: ' + themeHint,
        kind: 'teach',
        dur: 60,
        startMin: 15 * 60,
        targetTab: 'teachermode',
        done: false
      });
    }
    if (!hasDrill) {
      list.push({
        id: 'v19_drill_daily_' + dayId,
        title: '🎯 Reinforcing Drills (60m)',
        sub: 'Memory lock + Corrections Vault weaknesses',
        kind: 'drill',
        dur: 60,
        startMin: 16 * 60 + 10,
        targetTab: 'corrections',
        done: false
      });
    }
    list.sort(function (a, b) { return a.startMin - b.startMin; });
    TELC.saveState();
  }

  /* Render visible Break / Bonus Teaching / Bonus Drill strip right inside Daily Command */
  function injectVisibleBlocksIntoCommand() {
    if (TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    if (!dayId) return;
    ensureDailyTeacherPair(dayId);

    var mainEl = document.getElementById('app-main') || document.querySelector('main');
    if (!mainEl) return;

    /* 1. Add quick +60m Teach & +60m Drill buttons right next to "+ Add Break" */
    var addBreakBtn = document.querySelector('[data-act="brk-open"], [data-act="open-break-composer"]');
    if (addBreakBtn && !document.getElementById('v19-quick-bonus-wrap')) {
      var wrap = document.createElement('span');
      wrap.id = 'v19-quick-bonus-wrap';
      wrap.className = 'inline-flex flex-wrap items-center gap-1';
      wrap.innerHTML =
        '<button type="button" data-act="v19-add-break" data-dur="10" class="bg !py-1 !px-2 !text-[11px]" title="Insert a visible 10m break & shift later items">+ 10m Break</button>' +
        '<button type="button" data-act="v19-add-teach" data-dur="60" class="bp !py-1 !px-2.5 !text-[11px]" title="Add 60m Teacher Training">+60m Teach</button>' +
        '<button type="button" data-act="v19-add-drill" data-dur="60" class="ba !py-1 !px-2.5 !text-[11px]" title="Add 60m Reinforcing Drills">+60m Drill</button>';
      if (addBreakBtn.parentNode) {
        addBreakBtn.parentNode.insertBefore(wrap, addBreakBtn.nextSibling);
      }
    }

    /* 2. Remove old container before re-rendering */
    var oldBox = document.getElementById('v19-visible-blocks-box');
    if (oldBox && oldBox.parentNode) oldBox.parentNode.removeChild(oldBox);

    var list = getDayExtras(dayId);
    if (!list.length) return;

    var cardsHtml = list.map(function (b) {
      var isDone = Boolean(b.done);
      var badgeCls = b.kind === 'break'
        ? 'bg-amber-200 text-amber-950'
        : b.kind === 'teach'
          ? 'bg-indigo-600 text-white'
          : 'bg-emerald-600 text-white';
      var kindLbl = b.kind === 'break' ? 'Break' : b.kind === 'teach' ? 'Teacher' : 'Drills';
      var openBtn = b.targetTab
        ? '<button type="button" data-act="v19-open-blk" data-tab="' + esc(b.targetTab) + '" data-uid="' + esc(b.targetUnitId || '') + '" class="bp !py-1 !px-2.5 !text-[11px]">Open →</button>'
        : '';
      return '<div class="sc flex flex-wrap items-center justify-between gap-2 ' + (isDone ? 'opacity-65 !border-emerald-300' : '') + '">' +
        '<div class="flex items-center gap-2 min-w-0">' +
          '<button type="button" data-act="v19-tog-blk" data-id="' + esc(b.id) + '" class="w-6 h-6 rounded-lg border font-extrabold text-xs ' + (isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 text-slate-400') + '">' + (isDone ? '✓' : '') + '</button>' +
          '<div class="min-w-0">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="font-mono text-[11px] font-extrabold text-indigo-700">' + m2hm(b.startMin) + '–' + m2hm(b.startMin + b.dur) + '</span>' +
              '<span class="tg ' + badgeCls + '">' + kindLbl + ' • ' + b.dur + 'm</span>' +
            '</div>' +
            '<div class="text-xs font-extrabold text-slate-900 truncate ' + (isDone ? 'line-through' : '') + '">' + esc(b.title) + '</div>' +
            '<div class="text-[11px] text-slate-500 truncate">' + esc(b.sub || '') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          openBtn +
          '<button type="button" data-act="v19-shift-blk" data-id="' + esc(b.id) + '" data-d="15" class="bg !py-1 !px-2 !text-[10px]" title="Shift +15m">+15m</button>' +
          '<button type="button" data-act="v19-del-blk" data-id="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[10px] text-rose-600" title="Remove">✕</button>' +
        '</div></div>';
    }).join('');

    var box = document.createElement('section');
    box.id = 'v19-visible-blocks-box';
    box.className = 'cd !border-indigo-300 space-y-2 my-2.5';
    box.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><span class="tg bg-indigo-100 text-indigo-900 mr-1.5">DAILY TEACHER &amp; BREAKS</span>' +
        '<span class="text-xs font-extrabold text-slate-900">Active Breaks, 60m Teaching &amp; 60m Reinforcing Drills (' + list.length + ')</span></div>' +
        '<div class="flex flex-wrap gap-1">' +
          '<button type="button" data-act="v19-add-break" data-dur="10" class="bg !py-1 !px-2 !text-[11px]">☕ +10m Break</button>' +
          '<button type="button" data-act="v19-add-break" data-dur="20" class="bg !py-1 !px-2 !text-[11px]">🌿 +20m Break</button>' +
          '<button type="button" data-act="v19-add-teach" data-dur="60" class="bp !py-1 !px-2 !text-[11px]">👩‍🏫 +60m Teach</button>' +
          '<button type="button" data-act="v19-add-drill" data-dur="60" class="ba !py-1 !px-2 !text-[11px]">🎯 +60m Drill</button>' +
        '</div>' +
      '</div>' +
      '<div class="space-y-1.5">' + cardsHtml + '</div>';

    var anchorBar = document.querySelector('.sched-card') || mainEl.firstElementChild;
    if (anchorBar && anchorBar.parentNode) {
      anchorBar.parentNode.insertBefore(box, anchorBar);
    } else {
      mainEl.appendChild(box);
    }
  }

  TELC.registerActions({
    'v19-add-break': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 10;
      TELC.v19AddScheduleBlock({ kind: 'break', icon: '☕', title: 'Reset Break', sub: 'Rest eyes, hydrate & shift later blocks', dur: dur });
    },
    'v19-add-teach': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 60;
      var hint = (typeof TELC.v19GetDayThemeHint === 'function') ? TELC.v19GetDayThemeHint(getDayId()) : 'Theme-aligned Teacher Mode lesson';
      TELC.v19AddScheduleBlock({ kind: 'teach', icon: '👩‍🏫', title: 'Teacher Training (' + dur + 'm)', sub: hint, dur: dur, targetTab: 'teachermode' });
    },
    'v19-add-drill': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 60;
      TELC.v19AddScheduleBlock({ kind: 'drill', icon: '🎯', title: 'Reinforcing Drills (' + dur + 'm)', sub: 'Memory lock + active Vault weaknesses', dur: dur, targetTab: 'corrections' });
    },
    'v19-tog-blk': function (el) {
      var id = el.getAttribute('data-id');
      getDayExtras(getDayId()).forEach(function (b) { if (b.id === id) b.done = !b.done; });
      TELC.saveState(); TELC.renderMain();
    },
    'v19-shift-blk': function (el) {
      var id = el.getAttribute('data-id'), d = Number(el.getAttribute('data-d')) || 15;
      var list = getDayExtras(getDayId());
      list.forEach(function (b) { if (b.id === id) b.startMin += d; });
      list.sort(function (a, b) { return a.startMin - b.startMin; });
      TELC.saveState(); TELC.renderMain();
    },
    'v19-del-blk': function (el) {
      var id = el.getAttribute('data-id'), dayId = getDayId();
      TELC.state.v19ExtraBlocks[dayId] = getDayExtras(dayId).filter(function (b) { return b.id !== id; });
      TELC.saveState(); TELC.renderMain();
    },
    'v19-open-blk': function (el) {
      var tab = el.getAttribute('data-tab') || 'teachermode';
      var uid = el.getAttribute('data-uid') || '';
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.activeTab = 'study';
      TELC.state.studySubTab = tab;
      if (uid && tab === 'teachermode' && TELC.teacherHooks && typeof TELC.teacherHooks.openUnit === 'function') {
        TELC.state.tmActiveUnitId = uid;
        TELC.state.tmActiveView = 'lesson';
      }
      TELC.saveState(); TELC.renderMain();
    }
  });

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    prevRenderMain();
    try { injectVisibleBlocksIntoCommand(); } catch (err) { console.warn('[v19-breaks]', err); }
  };

  /* Intercept legacy break button confirmation to ensure breaks ALWAYS appear visibly */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act="brk-add-confirm"], [data-act="add-break-submit"]') : null;
    if (!btn) return;
    setTimeout(function () {
      try {
        var nm = (document.getElementById('brk-title') && document.getElementById('brk-title').value) || 'Reset Break';
        var dm = Number(document.getElementById('brk-dur') && document.getElementById('brk-dur').value) || 10;
        TELC.v19AddScheduleBlock({ kind: 'break', icon: '☕', title: nm, sub: 'Added break — downstream items shifted', dur: dm });
      } catch (e) {}
    }, 60);
  });

  try { injectVisibleBlocksIntoCommand(); } catch (e) {}
})();
