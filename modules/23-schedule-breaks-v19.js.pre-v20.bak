/* =====================================================================
   MODULE 23 (v19.1): DIRECT SCHEDULE BREAKS & TEACHER-DRIVEN ENGINE
   (Real card injection into Daily Command + automatic ripple shifting +
    +10m Break / +60m Teach / +60m Drill toolbar buttons)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    v19ExtraBlocks: {},      // dayId -> [{ id, title, sub, kind, dur, startMin, done, targetTab, targetUnitId }]
    v19DailyTeachSeeded: {}  // dayId -> true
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

  function getPrimaryWeakness() {
    if (typeof TELC.v19AnalyzeWeaknesses === 'function') {
      var a = TELC.v19AnalyzeWeaknesses();
      if (a && a.ranked && a.ranked.length) return a.ranked[0];
    }
    return null;
  }

  /* Ensure every Sprint Day automatically has 60m Teacher Training + 60m Reinforcing Drills */
  function ensureDailyTeacherPair(dayId) {
    if (!dayId) return;
    if (!TELC.state.v19DailyTeachSeeded) TELC.state.v19DailyTeachSeeded = {};
    if (TELC.state.v19DailyTeachSeeded[dayId]) return;
    TELC.state.v19DailyTeachSeeded[dayId] = true;

    var list = getDayExtras(dayId);
    var weak = getPrimaryWeakness();
    var themeHint = (typeof TELC.v19GetDayThemeHint === 'function')
      ? TELC.v19GetDayThemeHint(dayId)
      : (weak ? (weak.cat + ' Focus → ' + weak.target.label) : 'Daily B1 Focus & Vault Repair');

    if (!list.some(function (x) { return x.kind === 'teach'; })) {
      list.push({
        id: 'v19_teach_daily_' + dayId,
        title: '👩‍🏫 Teacher Training (60m)',
        sub: 'Teacher-driven focus: ' + themeHint,
        kind: 'teach',
        dur: 60,
        startMin: 15 * 60,
        targetTab: 'teachermode',
        targetUnitId: weak ? weak.target.unitId : 'b1_u1',
        done: false
      });
    }
    if (!list.some(function (x) { return x.kind === 'drill'; })) {
      list.push({
        id: 'v19_drill_daily_' + dayId,
        title: '🎯 Reinforcing Drills (60m)',
        sub: weak ? ('Target weakness: ' + weak.cat + ' + Corrections Vault') : 'Memory lock + Corrections Vault repair',
        kind: 'drill',
        dur: 60,
        startMin: 16 * 60 + 10,
        targetTab: weak ? weak.target.sub : 'corrections',
        targetUnitId: '',
        done: false
      });
    }
    list.sort(function (a, b) { return a.startMin - b.startMin; });
    TELC.saveState();
  }

  /* Add a Break / Teaching / Drill card & ripple all downstream unpinned blocks forward */
  TELC.v19AddScheduleBlock = function (opts) {
    var dayId = getDayId();
    if (!dayId) return null;
    var list = getDayExtras(dayId);
    var startMin = (typeof opts.startMin === 'number') ? opts.startMin : getSnapNowMin();
    var dur = Math.max(5, Number(opts.dur) || 10);
    var gap = 10;

    /* Ripple existing extra blocks that start at or after this new block */
    list.forEach(function (ex) {
      if (!ex.done && ex.startMin >= startMin) {
        ex.startMin += (dur + gap);
      }
    });

    /* Ripple core schedule overrides forward so the main timeline shifts cleanly */
    try {
      TELC.state.schedOverrides = TELC.state.schedOverrides || {};
      var ovMap = TELC.state.schedOverrides[dayId] || {};
      Object.keys(ovMap).forEach(function (bid) {
        var ov = ovMap[bid];
        if (ov && !ov.pinned && typeof ov.startMin === 'number' && ov.startMin >= startMin) {
          ov.startMin += (dur + gap);
        }
      });
      TELC.state.schedOverrides[dayId] = ovMap;
    } catch (e) {}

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

    TELC.saveState(true);
    TELC.renderMain();
    TELC.showToast(
      (opts.icon || '⏱️') + ' ' + item.title + ' (' + dur + 'm)',
      'Added at ' + m2hm(startMin) + '–' + m2hm(startMin + dur) + ' • Downstream items shifted.',
      false
    );
    return item;
  };

  /* Expose extra blocks to `03-app-views.js` buildSchedule() if hooked */
  TELC.v19GetExtraBlocksForDay = function (dayId) {
    ensureDailyTeacherPair(dayId);
    return getDayExtras(dayId);
  };

  function renderToolbarButtons() {
    return (
      '<button type="button" data-act="v19-add-break" data-dur="10" class="bg !py-1.5 !px-2.5 !text-xs font-extrabold">+ 10m Break</button>' +
      '<button type="button" data-act="v19-add-break" data-dur="20" class="bg !py-1.5 !px-2.5 !text-xs font-extrabold">+ 20m Break</button>' +
      '<button type="button" data-act="v19-add-teach" data-dur="60" class="bp !py-1.5 !px-3 !text-xs font-extrabold">👩‍🏫 +60m Teach</button>' +
      '<button type="button" data-act="v19-add-drill" data-dur="60" class="ba !py-1.5 !px-3 !text-xs font-extrabold">🎯 +60m Drill</button>'
    );
  }

  /* Render Teacher-Driven Schedule Panel right at the top of Daily Command */
  function injectTeacherSchedulePanel() {
    if (TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    if (!dayId) return;
    ensureDailyTeacherPair(dayId);

    var root = document.getElementById('app-main') || document.querySelector('main');
    if (!root) return;

    var old = document.getElementById('v19-visible-blocks-box');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var list = getDayExtras(dayId);
    var weak = getPrimaryWeakness();

    var rowsHtml = list.map(function (b) {
      var isDone = Boolean(b.done);
      var badgeCls = b.kind === 'break'
        ? 'bg-amber-200 text-amber-950'
        : b.kind === 'teach'
          ? 'bg-indigo-600 text-white'
          : 'bg-emerald-600 text-white';
      var kindLbl = b.kind === 'break' ? 'Break' : b.kind === 'teach' ? 'Teacher' : 'Drills';
      var openBtn = b.targetTab
        ? '<button type="button" data-act="v19-open-blk" data-tab="' + esc(b.targetTab) + '" data-uid="' + esc(b.targetUnitId || '') + '" class="bp !py-1 !px-2.5 !text-[11px]">Start →</button>'
        : '';
      return '<div class="sc flex flex-wrap items-center justify-between gap-2 ' + (isDone ? 'opacity-60 !border-emerald-300' : '') + '">' +
        '<div class="flex items-center gap-2 min-w-0">' +
          '<button type="button" data-act="v19-tog-blk" data-id="' + esc(b.id) + '" class="w-6 h-6 rounded-lg border font-extrabold text-xs shrink-0 ' + (isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 text-slate-400') + '">' + (isDone ? '✓' : '') + '</button>' +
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
    box.className = 'cd !border-indigo-400 space-y-2.5 my-2.5';
    box.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<span class="tg bg-indigo-600 text-white mr-1.5">TEACHER-DRIVEN SCHEDULE</span>' +
          '<span class="text-xs font-extrabold text-slate-900">' +
            (weak ? ('Priority Weakness: ' + esc(weak.cat) + ' → ' + esc(weak.target.label)) : 'Daily 60m Teaching + 60m Drills + Breaks') +
          '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' + renderToolbarButtons() + '</div>' +
      '</div>' +
      '<div class="space-y-1.5">' + rowsHtml + '</div>';

    /* Always insert directly into the main view so it can never be missed */
    var schedAnchor = document.querySelector('.sched-card');
    if (schedAnchor && schedAnchor.parentNode) {
      schedAnchor.parentNode.insertBefore(box, schedAnchor);
    } else if (root.firstElementChild) {
      root.insertBefore(box, root.firstElementChild);
    } else {
      root.appendChild(box);
    }
  }

  TELC.registerActions({
    'v19-add-break': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 10;
      TELC.v19AddScheduleBlock({
        kind: 'break',
        icon: '☕',
        title: 'Reset Break',
        sub: 'Hydrate, stretch & shift later blocks forward',
        dur: dur
      });
    },
    'v19-add-teach': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 60;
      var weak = getPrimaryWeakness();
      var hint = (typeof TELC.v19GetDayThemeHint === 'function')
        ? TELC.v19GetDayThemeHint(getDayId())
        : 'Theme-aligned Teacher Mode lesson';
      TELC.v19AddScheduleBlock({
        kind: 'teach',
        icon: '👩‍🏫',
        title: 'Teacher Training (' + dur + 'm)',
        sub: hint,
        dur: dur,
        targetTab: 'teachermode',
        targetUnitId: weak ? weak.target.unitId : 'b1_u1'
      });
    },
    'v19-add-drill': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 60;
      var weak = getPrimaryWeakness();
      TELC.v19AddScheduleBlock({
        kind: 'drill',
        icon: '🎯',
        title: 'Reinforcing Drills (' + dur + 'm)',
        sub: weak ? ('Target weakness: ' + weak.cat + ' + Corrections Vault') : 'Memory lock + active Vault weaknesses',
        dur: dur,
        targetTab: weak ? weak.target.sub : 'corrections'
      });
    },
    'v19-tog-blk': function (el) {
      var id = el.getAttribute('data-id');
      getDayExtras(getDayId()).forEach(function (b) { if (b.id === id) b.done = !b.done; });
      TELC.saveState();
      TELC.renderMain();
    },
    'v19-shift-blk': function (el) {
      var id = el.getAttribute('data-id'), d = Number(el.getAttribute('data-d')) || 15;
      var list = getDayExtras(getDayId());
      list.forEach(function (b) { if (b.id === id) b.startMin += d; });
      list.sort(function (a, b) { return a.startMin - b.startMin; });
      TELC.saveState();
      TELC.renderMain();
    },
    'v19-del-blk': function (el) {
      var id = el.getAttribute('data-id'), dayId = getDayId();
      TELC.state.v19ExtraBlocks[dayId] = getDayExtras(dayId).filter(function (b) { return b.id !== id; });
      TELC.saveState();
      TELC.renderMain();
    },
    'v19-open-blk': function (el) {
      var tab = el.getAttribute('data-tab') || 'teachermode';
      var uid = el.getAttribute('data-uid') || '';
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.activeTab = 'study';
      TELC.state.studySubTab = tab;
      if (uid && tab === 'teachermode') {
        TELC.state.tmActiveUnitId = uid;
        TELC.state.tmActiveView = 'lesson';
      }
      TELC.saveState();
      TELC.renderMain();
    }
  });

  /* Intercept ANY "+ Add Break" button click in the legacy Break Composer */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!btn) return;
    var txt = (btn.textContent || '').trim();
    if (btn.getAttribute('data-act') === 'brk-add' || /Add Break/i.test(txt) && btn.closest && btn.closest('#break-composer, .break-composer')) {
      var titleEl = document.getElementById('brk-title') || document.querySelector('input[placeholder*="Break"]');
      var durEl = document.getElementById('brk-dur') || document.querySelector('select[id*="brk"]');
      var dur = durEl ? (Number(durEl.value) || 10) : 10;
      var nm = (titleEl && titleEl.value.trim()) ? titleEl.value.trim() : 'Reset Break';
      TELC.v19AddScheduleBlock({ kind: 'break', icon: '☕', title: nm, sub: 'Added break — downstream items shifted', dur: dur });
    }
  });

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    prevRenderMain();
    try { injectTeacherSchedulePanel(); } catch (err) { console.warn('[v19.1]', err); }
  };

  try { injectTeacherSchedulePanel(); } catch (e) {}
})();
