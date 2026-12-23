/* =====================================================================
   MODULE 23 (v20 Part 2): DIRECT BREAKS, PRIORITY RIPPLE, ROW 2 TOOLBAR
   & AUTOMATIC DAILY TEACHER / DRILL / VOCAB CARDS
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    exProtected: false,
    v19ExtraBlocks: {},      // dayId -> [{ id, title, sub, kind, badge, dur, startMin, done, pinned, targetTab, targetUnitId }]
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

  /* Ensure every Sprint Day automatically gets Teacher (60m), Drills (60m) & Vocab (25m) */
  function ensureDailyCoreCards(dayId) {
    if (!dayId) return;
    if (!TELC.state.v19DailyTeachSeeded) TELC.state.v19DailyTeachSeeded = {};
    var list = getDayExtras(dayId);
    var weak = getPrimaryWeakness();
    var hint = (typeof TELC.v19GetDayThemeHint === 'function')
      ? TELC.v19GetDayThemeHint(dayId)
      : (weak ? (weak.cat + ' Focus → ' + weak.target.label) : 'Daily B1 Focus & Vault Repair');

    var changed = false;
    if (!list.some(function (x) { return x.kind === 'teach'; })) {
      list.push({
        id: 'v20_teach_daily_' + dayId,
        title: '👩‍🏫 Teacher Training (60m)',
        sub: 'Assigned by AI Teacher: ' + hint,
        kind: 'teach',
        badge: 'TEACHER SCHEDULED',
        dur: 60,
        startMin: 15 * 60,
        pinned: false,
        targetTab: 'teachermode',
        targetUnitId: weak ? weak.target.unitId : 'b1_u1',
        done: false
      });
      changed = true;
    }
    if (!list.some(function (x) { return x.kind === 'drill'; })) {
      list.push({
        id: 'v20_drill_daily_' + dayId,
        title: '🎯 Reinforcing Drills (60m)',
        sub: weak ? ('Assigned by AI Teacher: ' + weak.cat + ' + Corrections Vault') : 'Assigned by AI Teacher: Memory lock + Vault repair',
        kind: 'drill',
        badge: 'TEACHER ASSIGNED DRILL',
        dur: 60,
        startMin: 16 * 60 + 10,
        pinned: false,
        targetTab: weak ? weak.target.sub : 'corrections',
        targetUnitId: '',
        done: false
      });
      changed = true;
    }
    if (!list.some(function (x) { return x.kind === 'vocab'; })) {
      list.push({
        id: 'v20_vocab_daily_' + dayId,
        title: '🎨 Daily Vocabulary (25m)',
        sub: '5-Color Noun Gender & Plural active recall',
        kind: 'vocab',
        badge: 'DAILY VOCAB',
        dur: 25,
        startMin: 17 * 60 + 20,
        pinned: false,
        targetTab: 'vocab',
        targetUnitId: '',
        done: false
      });
      changed = true;
    }
    if (changed) {
      TELC.state.v19DailyTeachSeeded[dayId] = true;
      list.sort(function (a, b) { return a.startMin - b.startMin; });
      TELC.saveState();
    }
  }

  /* Priority-based card insertion: pushes overlapping & later cards down automatically */
  TELC.v19AddScheduleBlock = function (opts) {
    var dayId = getDayId();
    if (!dayId) return null;
    var list = getDayExtras(dayId);
    var startMin = (typeof opts.startMin === 'number') ? opts.startMin : getSnapNowMin();
    var dur = Math.max(5, Number(opts.dur) || 10);
    var gap = 10;
    var newEnd = startMin + dur;

    /* 1. Push down existing extra cards that overlap or follow newStart */
    list.sort(function (a, b) { return a.startMin - b.startMin; });
    var cursor = newEnd + gap;
    list.forEach(function (ex) {
      if (ex.done) return;
      var exEnd = ex.startMin + (Number(ex.dur) || 15);
      if ((ex.startMin < newEnd && exEnd > startMin) || ex.startMin >= startMin) {
        if (ex.startMin < cursor) ex.startMin = cursor;
        cursor = ex.startMin + (Number(ex.dur) || 15) + gap;
      }
    });

    /* 2. Push down core schedule overrides respecting Exercise Lock toggle */
    try {
      TELC.state.schedOverrides = TELC.state.schedOverrides || {};
      var ovMap = TELC.state.schedOverrides[dayId] || {};
      var coreCursor = newEnd + gap;
      Object.keys(ovMap).forEach(function (bid) {
        var ov = ovMap[bid];
        if (!ov || typeof ov.startMin !== 'number') return;
        var bDur = Number(ov.dur) || 30;
        var bEnd = ov.startMin + bDur;
        var isEx = /exercise|workout|power tower|crosstrainer/i.test(bid);
        if (isEx && TELC.state.exProtected) return;
        if ((ov.startMin < newEnd && bEnd > startMin) || ov.startMin >= startMin) {
          ov.startMin = Math.max(ov.startMin + dur + gap, coreCursor);
        }
      });
      TELC.state.schedOverrides[dayId] = ovMap;
    } catch (e) {}

    var item = {
      id: 'v20_' + (opts.kind || 'blk') + '_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      title: opts.title || 'Reset Break',
      sub: opts.sub || 'Step away from screens',
      kind: opts.kind || 'break',
      badge: opts.badge || (opts.kind === 'teach' ? 'TEACHER SCHEDULED' : opts.kind === 'drill' ? 'TEACHER ASSIGNED DRILL' : opts.kind === 'vocab' ? 'DAILY VOCAB' : 'BREAK'),
      dur: dur,
      startMin: startMin,
      pinned: true,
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
      'Priority slot ' + m2hm(startMin) + '–' + m2hm(newEnd) + ' • Overlapping & later cards shifted down.',
      false
    );
    return item;
  };

  TELC.v19GetExtraBlocksForDay = function (dayId) {
    ensureDailyCoreCards(dayId);
    return getDayExtras(dayId);
  };

  function syncExerciseShieldPill() {
    var exLocked = Boolean(TELC.state.exProtected);
    var nodes = document.querySelectorAll('span, div');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.children && el.children.length > 0) continue;
      var txt = (el.textContent || '').trim();
      if (/Family\s*&\s*Ex\s*Protected|Family Protected • Exercise Flexible/i.test(txt)) {
        el.textContent = exLocked
          ? '🛡️ Family & Ex Protected'
          : '🛡️ Family Protected • Exercise Flexible';
      }
    }
  }

  function injectRow2AndTimelineCards() {
    if (TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    if (!dayId) return;
    ensureDailyCoreCards(dayId);
    syncExerciseShieldPill();

    var oldRow = document.getElementById('v20-flex-row2');
    if (oldRow && oldRow.parentNode) oldRow.parentNode.removeChild(oldRow);

    var oldBox = document.getElementById('v20-timeline-cards');
    if (oldBox && oldBox.parentNode) oldBox.parentNode.removeChild(oldBox);

    var anchorBtn = document.querySelector('[data-act="brk-open"], [data-act="open-break-composer"], [data-act="sched-catch-back"], [data-act="catch-back"]');
    var bar = anchorBtn && anchorBtn.closest ? anchorBtn.closest('.cd, section, div.rounded-2xl, div.border') : null;
    if (!bar) {
      var all = document.querySelectorAll('div, section');
      for (var i = 0; i < all.length; i++) {
        if ((all[i].textContent || '').indexOf('Flexible Schedule & Catch Back') !== -1) {
          bar = all[i];
          break;
        }
      }
    }

    var exLocked = Boolean(TELC.state.exProtected);
    if (bar) {
      var row2 = document.createElement('div');
      row2.id = 'v20-flex-row2';
      row2.className = 'flex flex-wrap items-center gap-1.5 pt-2 mt-2 border-t border-amber-300/60';
      row2.innerHTML =
        '<span class="text-[10px] font-extrabold uppercase tracking-wider text-amber-900 mr-1">Quick Add (Priority):</span>' +
        '<button type="button" data-act="v20-add-break" data-dur="10" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">☕ +10m Break</button>' +
        '<button type="button" data-act="v20-add-break" data-dur="20" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">🌿 +20m Break</button>' +
        '<button type="button" data-act="v20-add-teach" data-dur="60" class="bp !py-1 !px-2.5 !text-[11px] font-extrabold">👩‍🏫 +60m Teacher</button>' +
        '<button type="button" data-act="v20-add-drill" data-dur="60" class="ba !py-1 !px-2.5 !text-[11px] font-extrabold">🎯 +60m Drills</button>' +
        '<button type="button" data-act="v20-add-vocab" data-dur="30" class="bd !py-1 !px-2.5 !text-[11px] font-extrabold">🎨 +30m Vocab</button>' +
        '<button type="button" data-act="v20-toggle-ex-lock" class="' + (exLocked ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px] font-extrabold ml-auto">' +
          (exLocked ? '🛡️ Exercise Lock: ON' : '🔓 Exercise Lock: OFF (Flexible)') +
        '</button>';
      bar.appendChild(row2);
    }

    var list = getDayExtras(dayId);
    if (!list.length) return;

    var cardsHtml = list.map(function (b) {
      var isDone = Boolean(b.done);
      var badgeCls = b.kind === 'break'
        ? 'bg-amber-200 text-amber-950'
        : b.kind === 'teach'
          ? 'bg-indigo-600 text-white'
          : b.kind === 'drill'
            ? 'bg-emerald-600 text-white'
            : 'bg-purple-600 text-white';
      var badgeTxt = b.badge || (b.kind === 'break' ? 'BREAK' : b.kind === 'teach' ? 'TEACHER SCHEDULED' : b.kind === 'drill' ? 'TEACHER ASSIGNED DRILL' : 'DAILY VOCAB');
      var openBtn = b.targetTab
        ? '<button type="button" data-act="v20-open-blk" data-tab="' + esc(b.targetTab) + '" data-uid="' + esc(b.targetUnitId || '') + '" class="bp !py-1 !px-2.5 !text-[11px]">Start →</button>'
        : '';
      return '<div class="sc flex flex-wrap items-center justify-between gap-2 ' + (isDone ? 'opacity-60 !border-emerald-300' : '') + '">' +
        '<div class="flex items-center gap-2 min-w-0">' +
          '<button type="button" data-act="v20-tog-blk" data-id="' + esc(b.id) + '" class="w-6 h-6 rounded-lg border font-extrabold text-xs shrink-0 ' + (isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 text-slate-400') + '">' + (isDone ? '✓' : '') + '</button>' +
          '<div class="min-w-0">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="font-mono text-[11px] font-extrabold text-indigo-700">' + m2hm(b.startMin) + '–' + m2hm(b.startMin + b.dur) + '</span>' +
              '<span class="tg ' + badgeCls + '">' + esc(badgeTxt) + ' • ' + b.dur + 'm</span>' +
            '</div>' +
            '<div class="text-xs font-extrabold text-slate-900 truncate ' + (isDone ? 'line-through' : '') + '">' + esc(b.title) + '</div>' +
            '<div class="text-[11px] text-slate-500 truncate">' + esc(b.sub || '') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          openBtn +
          '<button type="button" data-act="v20-shift-blk" data-id="' + esc(b.id) + '" data-d="15" class="bg !py-1 !px-2 !text-[10px]" title="Shift +15m">+15m</button>' +
          '<button type="button" data-act="v20-del-blk" data-id="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[10px] text-rose-600" title="Remove">✕</button>' +
        '</div></div>';
    }).join('');

    var box = document.createElement('section');
    box.id = 'v20-timeline-cards';
    box.className = 'cd !border-indigo-400 space-y-2 my-2.5';
    box.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<span class="text-xs font-extrabold text-slate-900">📋 Teacher-Scheduled, Assigned Drills, Daily Vocab &amp; Breaks (' + list.length + ')</span>' +
        '<span class="text-[10px] font-bold text-slate-500">Priority cards automatically push overlapping items down</span>' +
      '</div>' +
      '<div class="space-y-1.5">' + cardsHtml + '</div>';

    if (bar && bar.parentNode) {
      bar.parentNode.insertBefore(box, bar.nextSibling);
    } else {
      var schedAnchor = document.querySelector('.sched-card');
      if (schedAnchor && schedAnchor.parentNode) schedAnchor.parentNode.insertBefore(box, schedAnchor);
    }
  }

  TELC.registerActions({
    'v20-toggle-ex-lock': function () {
      TELC.state.exProtected = !TELC.state.exProtected;
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.exProtected ? '🛡️ Exercise Lock: ON' : '🔓 Exercise Lock: OFF',
        TELC.state.exProtected
          ? 'Exercise slots stay protected just like Family blocks.'
          : 'Exercise slots can now shift & compress in Catch Back and Break rippling.',
        false
      );
    },
    'v20-add-break': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 10;
      TELC.v19AddScheduleBlock({ kind: 'break', badge: 'BREAK', icon: '☕', title: 'Reset Break (' + dur + 'm)', sub: 'Step away from screens • pushed overlapping items down', dur: dur });
    },
    'v20-add-teach': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 60;
      var weak = getPrimaryWeakness();
      var hint = (typeof TELC.v19GetDayThemeHint === 'function') ? TELC.v19GetDayThemeHint(getDayId()) : 'Daily B1 Teacher Mode Lesson';
      TELC.v19AddScheduleBlock({ kind: 'teach', badge: 'TEACHER SCHEDULED', icon: '👩‍🏫', title: 'Teacher Training (' + dur + 'm)', sub: 'Assigned by AI Teacher: ' + hint, dur: dur, targetTab: 'teachermode', targetUnitId: weak ? weak.target.unitId : 'b1_u1' });
    },
    'v20-add-drill': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 60;
      var weak = getPrimaryWeakness();
      TELC.v19AddScheduleBlock({ kind: 'drill', badge: 'TEACHER ASSIGNED DRILL', icon: '🎯', title: 'Reinforcing Drills (' + dur + 'm)', sub: weak ? ('Assigned by AI Teacher: ' + weak.cat + ' + Corrections Vault') : 'Assigned by AI Teacher: Memory lock + Vault repair', dur: dur, targetTab: weak ? weak.target.sub : 'corrections' });
    },
    'v20-add-vocab': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 30;
      TELC.v19AddScheduleBlock({ kind: 'vocab', badge: 'DAILY VOCAB', icon: '🎨', title: 'Daily Vocabulary (' + dur + 'm)', sub: '5-Color Noun Gender & Plural active recall', dur: dur, targetTab: 'vocab' });
    },
    'v20-tog-blk': function (el) {
      var id = el.getAttribute('data-id');
      getDayExtras(getDayId()).forEach(function (b) { if (b.id === id) b.done = !b.done; });
      TELC.saveState(); TELC.renderMain();
    },
    'v20-shift-blk': function (el) {
      var id = el.getAttribute('data-id'), d = Number(el.getAttribute('data-d')) || 15;
      var list = getDayExtras(getDayId());
      list.forEach(function (b) { if (b.id === id) b.startMin += d; });
      list.sort(function (a, b) { return a.startMin - b.startMin; });
      TELC.saveState(); TELC.renderMain();
    },
    'v20-del-blk': function (el) {
      var id = el.getAttribute('data-id'), dayId = getDayId();
      TELC.state.v19ExtraBlocks[dayId] = getDayExtras(dayId).filter(function (b) { return b.id !== id; });
      TELC.saveState(); TELC.renderMain();
    },
    'v20-open-blk': function (el) {
      var tab = el.getAttribute('data-tab') || 'teachermode';
      var uid = el.getAttribute('data-uid') || '';
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.activeTab = 'study';
      TELC.state.studySubTab = tab;
      if (uid && tab === 'teachermode') {
        TELC.state.tmActiveUnitId = uid;
        TELC.state.tmActiveView = 'lesson';
      }
      TELC.saveState(); TELC.renderMain();
    }
  });

  /* Intercept legacy Break Composer confirmation so breaks ALWAYS appear visibly */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (act === 'brk-add-confirm' || act === 'add-break-submit' || act === 'brk-add') {
      var titleEl = document.getElementById('brk-title') || document.querySelector('input[placeholder*="Break"]');
      var durEl = document.getElementById('brk-dur') || document.querySelector('select[id*="brk"]');
      var dur = durEl ? (Number(durEl.value) || 10) : 10;
      var nm = (titleEl && titleEl.value.trim()) ? titleEl.value.trim() : 'Reset Break';
      setTimeout(function () {
        TELC.v19AddScheduleBlock({ kind: 'break', badge: 'BREAK', icon: '☕', title: nm + ' (' + dur + 'm)', sub: 'Added via Break Composer • shifted overlapping items down', dur: dur });
      }, 40);
    }
  });

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    prevRenderMain();
    try { injectRow2AndTimelineCards(); } catch (err) { console.warn('[v20-p2]', err); }
  };

  try { injectRow2AndTimelineCards(); } catch (e) {}

  /* v20.1 Force-Mount Booster: ensure Row 2 & Cards always render on Daily Command */
  var _v20_raf = null;
  function scheduleV20Mount() {
    if (_v20_raf) return;
    _v20_raf = setTimeout(function () {
      _v20_raf = null;
      try {
        if (TELC.state && TELC.state.activeTab === 'command' && !document.getElementById('v20-timeline-cards')) {
          injectRow2AndTimelineCards();
        } else if (TELC.state && TELC.state.activeTab === 'command' && !document.getElementById('v20-flex-row2')) {
          injectRow2AndTimelineCards();
        }
      } catch (e) {}
    }, 80);
  }
  if (window.MutationObserver && document.body) {
    new MutationObserver(scheduleV20Mount).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleV20Mount);
  } else {
    scheduleV20Mount();
  }
  setTimeout(scheduleV20Mount, 350);
  setTimeout(scheduleV20Mount, 1000);

})();
