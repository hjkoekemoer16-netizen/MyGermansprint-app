/* =====================================================================
   MODULE 23 (v21.1 CLEAN): UNIFIED TIMELINE, ROW 2 CARD CONTROLS,
   COMPLETED BAR, PRIORITY BREAKS & EXERCISE LOCK
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    exProtected: false,
    v19ExtraBlocks: {},
    v19DailyTeachSeeded: {},
    v21CompletedExpanded: true,
    v21SelectedCardId: '',
    v21EditingTimeId: ''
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

  function parseCardStartMin(card) {
    if (!card) return 9999;
    var attr = card.getAttribute('data-v21-start');
    if (attr !== null && attr !== '') return Number(attr);
    var m = (card.textContent || '').match(/(\d{1,2}):(\d{2})\s*[–-]\s*\d{1,2}:\d{2}/);
    if (m) return Number(m[1]) * 60 + Number(m[2]);
    return 9999;
  }

  function isCardCompleted(card) {
    if (!card) return false;
    if (card.getAttribute('data-v21-done') === '1') return true;
    if (card.classList.contains('is-done') || card.classList.contains('is-completed')) return true;
    var chk = card.querySelector('input[type="checkbox"]');
    if (chk && chk.checked) return true;
    var tog = card.querySelector('[data-act="v20-tog-blk"]');
    if (tog && (tog.textContent || '').trim() === '✓') return true;
    if (card.querySelector('.line-through')) return true;
    return false;
  }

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

  TELC.v19AddScheduleBlock = function (opts) {
    var dayId = getDayId();
    if (!dayId) return null;
    var list = getDayExtras(dayId);
    var startMin = (typeof opts.startMin === 'number') ? opts.startMin : getSnapNowMin();
    var dur = Math.max(5, Number(opts.dur) || 10);
    var gap = 10;
    var newEnd = startMin + dur;

    /* Priority ripple: push overlapping and later extra cards down */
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

    /* Priority ripple for core schedule overrides (respects Exercise Lock) */
    try {
      TELC.state.schedOverrides = TELC.state.schedOverrides || {};
      var ovMap = TELC.state.schedOverrides[dayId] || {};
      var coreCursor = newEnd + gap;
      Object.keys(ovMap).forEach(function (bid) {
        var ov = ovMap[bid];
        if (!ov || typeof ov.startMin !== 'number') return;
        var bDur = Number(ov.dur) || 30;
        var bEnd = ov.startMin + bDur;
        if (/exercise|workout|power tower|crosstrainer/i.test(bid) && TELC.state.exProtected) return;
        if ((ov.startMin < newEnd && bEnd > startMin) || ov.startMin >= startMin) {
          ov.startMin = Math.max(ov.startMin + dur + gap, coreCursor);
        }
      });
      TELC.state.schedOverrides[dayId] = ovMap;
    } catch (e) {}

    var item = {
      id: 'v21_' + (opts.kind || 'blk') + '_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      title: opts.title || 'Reset Break',
      sub: opts.sub || 'Step away from screens',
      kind: opts.kind || 'break',
      badge: opts.badge || (opts.kind === 'teach' ? 'TEACHER SCHEDULED' : opts.kind === 'drill' ? 'TEACHER ASSIGNED DRILL' : opts.kind === 'vocab' ? 'DAILY VOCAB' : 'BREAK'),
      dur: dur,
      startMin: startMin,
      pinned: true,
      skipped: false,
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

  function buildInlineExtraCardEl(b) {
    var isDone = Boolean(b.done);
    var isSkipped = Boolean(b.skipped);
    var isSelected = (TELC.state.v21SelectedCardId === b.id);
    var isEditingTime = (TELC.state.v21EditingTimeId === b.id);
    var nowDate = new Date();
    var nowMin = nowDate.getHours() * 60 + nowDate.getMinutes();
    var bStart = Number(b.startMin) || 0;
    var bDur = Number(b.dur) || 15;
    var isNow = !isDone && !isSkipped && nowMin >= bStart && nowMin < (bStart + bDur);

    var badgeCls = b.kind === 'break'
      ? 'bg-amber-200 text-amber-950'
      : b.kind === 'teach'
        ? 'bg-indigo-600 text-white'
        : b.kind === 'drill'
          ? 'bg-emerald-600 text-white'
          : 'bg-purple-600 text-white';
    var badgeTxt = b.badge || (
      b.kind === 'break' ? 'BREAK'
      : b.kind === 'teach' ? 'TEACHER SCHEDULED'
      : b.kind === 'drill' ? 'TEACHER ASSIGNED DRILL'
      : 'DAILY VOCAB'
    );
    var el = document.createElement('div');
    el.className = 'sched-card cd !p-3 v21-extra-card flex flex-wrap items-center justify-between gap-2 ' +
      (isDone ? 'opacity-65 !border-emerald-300 ' : '') +
      (isSkipped ? 'opacity-55 ' : '') +
      (isSelected ? 'is-selected !border-indigo-500 ring-2 ring-indigo-500/25 ' : '') +
      (isNow ? '!border-indigo-600 ring-2 ring-indigo-500/35 ' : '');
    el.setAttribute('draggable', 'true');
    el.setAttribute('data-v21-extra', b.id);
    el.setAttribute('data-v21-kind', b.kind || 'break');
    el.setAttribute('data-v21-start', String(bStart));
    el.setAttribute('data-v21-done', isDone ? '1' : '0');

    var openBtn = b.targetTab
      ? '<button type="button" data-act="v20-open-blk" data-tab="' + esc(b.targetTab) + '" data-uid="' + esc(b.targetUnitId || '') + '" class="bp !py-1 !px-2.5 !text-[11px]">Start →</button>'
      : '';

    var timeDrawerHtml = !isEditingTime ? '' :
      '<div class="w-full flex flex-wrap items-center gap-2 pt-2 mt-1 border-t border-indigo-200 bg-indigo-50/40 rounded-lg px-2.5 py-2 text-xs">' +
        '<label class="font-bold text-slate-700">Start <input type="time" data-v21-time-start="' + esc(b.id) + '" value="' + m2hm(bStart) + '" class="in !py-1 !px-2 !text-xs !w-28 ml-1" /></label>' +
        '<label class="font-bold text-slate-700">Duration (m) <input type="number" min="5" max="240" step="5" data-v21-time-dur="' + esc(b.id) + '" value="' + bDur + '" class="in !py-1 !px-2 !text-xs !w-20 ml-1" /></label>' +
        '<button type="button" data-act="v21-apply-time" data-id="' + esc(b.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">✓ Save Time</button>' +
        '<button type="button" data-act="v21-edit-time" data-id="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[11px]">Cancel</button>' +
      '</div>';

    el.innerHTML =
      '<div class="flex items-center gap-2.5 min-w-0 flex-1">' +
        '<span class="sched-drag-handle cursor-grab active:cursor-grabbing px-1 py-0.5 rounded text-slate-400 hover:text-indigo-600 font-extrabold select-none shrink-0" title="Drag to reorder">⋮⋮</span>' +
        '<button type="button" data-act="v20-tog-blk" data-id="' + esc(b.id) + '" class="w-6 h-6 rounded-lg border font-extrabold text-xs shrink-0 ' + (isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300 text-slate-400') + '">' + (isDone ? '✓' : '') + '</button>' +
        '<div class="min-w-0">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-act="v21-edit-time" data-id="' + esc(b.id) + '" class="sched-time-btn px-2 py-0.5 rounded-lg border font-mono text-[11px] font-extrabold text-indigo-700" title="Click to edit start time & duration">' + m2hm(bStart) + '–' + m2hm(bStart + bDur) + ' ✎</button>' +
            '<span class="tg ' + badgeCls + '">' + esc(badgeTxt) + ' • ' + bDur + 'm</span>' +
            (isNow ? '<span class="tg bg-indigo-600 text-white font-extrabold">NOW</span>' : '') +
          '</div>' +
          '<div class="text-xs sm:text-sm font-extrabold text-slate-900 truncate mt-0.5 ' + (isDone ? 'line-through' : '') + '">' + esc(b.title) + '</div>' +
          '<div class="text-[11px] text-slate-500 truncate">' + esc(b.sub || '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="flex flex-wrap items-center gap-1 shrink-0">' +
        '<button type="button" data-act="v21-sel-card" data-id="' + esc(b.id) + '" class="' + (isSelected ? 'bp' : 'bg') + ' !py-1 !px-2 !text-[10px] font-extrabold">' + (isSelected ? '• Selected' : '○ Select') + '</button>' +
        '<button type="button" data-act="v21-edit-time" data-id="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[10px] font-extrabold" title="Edit start time & duration">✏️ Time</button>' +
        openBtn +
        '<button type="button" data-act="v20-shift-blk" data-id="' + esc(b.id) + '" data-d="15" class="bg !py-1 !px-2 !text-[10px]" title="Shift +15m">+15m</button>' +
        '<button type="button" data-act="v20-del-blk" data-id="' + esc(b.id) + '" class="bg !py-1 !px-2 !text-[10px] text-rose-600" title="Remove">✕</button>' +
      '</div>' +
      timeDrawerHtml;
    return el;
  }

  function addCardControlsRow2(card) {
    if (!card || card.querySelector('.v21-card-row2')) return;
    var extraId = card.getAttribute('data-v21-extra') || '';
    var bid = card.getAttribute('data-bid') || '';
    var dayId = getDayId();
    var isPinned = false;
    var isSkipped = false;

    if (extraId) {
      var found = getDayExtras(dayId).filter(function (x) { return x.id === extraId; })[0];
      isPinned = Boolean(found && found.pinned);
      isSkipped = Boolean(found && found.skipped);
    } else if (bid) {
      var ov = (TELC.state.schedOverrides && TELC.state.schedOverrides[dayId] && TELC.state.schedOverrides[dayId][bid]) || {};
      isPinned = Boolean(ov.pinned);
      isSkipped = Boolean(ov.skipped || card.classList.contains('is-skipped'));
    }

    var row = document.createElement('div');
    row.className = 'v21-card-row2 w-full flex flex-wrap items-center gap-1.5 pt-2 mt-2 border-t border-slate-200/80';
    row.innerHTML =
      '<button type="button" data-act="v21-pin-card" data-extra="' + esc(extraId) + '" data-bid="' + esc(bid) + '" class="' + (isPinned ? 'ba' : 'bg') + ' !py-1 !px-2 !text-[10px] font-extrabold">' +
        (isPinned ? '📌 Pinned' : '📌 Pin Time') +
      '</button>' +
      '<button type="button" data-act="v21-move-now" data-extra="' + esc(extraId) + '" data-bid="' + esc(bid) + '" class="bg !py-1 !px-2 !text-[10px] font-extrabold">📍 Move to Now</button>' +
      '<button type="button" data-act="v21-catch-from" data-extra="' + esc(extraId) + '" data-bid="' + esc(bid) + '" class="bg !py-1 !px-2 !text-[10px] font-extrabold">⚡ Catch Back From Here</button>' +
      '<button type="button" data-act="v21-skip-card" data-extra="' + esc(extraId) + '" data-bid="' + esc(bid) + '" class="' + (isSkipped ? 'br' : 'bg') + ' !py-1 !px-2 !text-[10px] font-extrabold ml-auto">' +
        (isSkipped ? '↩ Unskip' : '⏭️ Skip') +
      '</button>';
    card.appendChild(row);
    if (isSkipped) card.classList.add('opacity-55');
  }

  /* SINGLE UNIFIED RENDER PASS:
     1) Toolbar Row 2  2) Remove old wrapper box  3) Merge extra cards chronologically
     4) Add Row 2 controls to EVERY card  5) Hide ANCHOR & build Completed bar */
  function renderUnifiedV21() {
    if (TELC.state.activeTab !== 'command') return;
    var dayId = getDayId();
    if (!dayId) return;

    ensureDailyCoreCards(dayId);
    syncExerciseShieldPill();

    /* Remove any legacy v20 separate wrapper box if it somehow exists */
    var oldWrap = document.getElementById('v20-timeline-cards');
    if (oldWrap && oldWrap.parentNode) oldWrap.parentNode.removeChild(oldWrap);

    /* 1. Toolbar Row 2 inside "Flexible Schedule & Catch Back" */
    var oldRow2 = document.getElementById('v20-flex-row2');
    if (oldRow2 && oldRow2.parentNode) oldRow2.parentNode.removeChild(oldRow2);

    var anchorBtn = document.querySelector('[data-act="brk-open"], [data-act="open-break-composer"], [data-act="sched-catch-back"], [data-act="catch-back"]');
    var flexBar = anchorBtn && anchorBtn.closest ? anchorBtn.closest('.cd, section, div.rounded-2xl, div.border') : null;
    if (!flexBar) {
      var divs = document.querySelectorAll('div, section');
      for (var d = 0; d < divs.length; d++) {
        if ((divs[d].textContent || '').indexOf('Flexible Schedule & Catch Back') !== -1) {
          flexBar = divs[d];
          break;
        }
      }
    }
    if (flexBar) {
      var exLocked = Boolean(TELC.state.exProtected);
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
      flexBar.appendChild(row2);
    }

    /* 2. Hide legacy ANCHOR bar */
    var allBars = document.querySelectorAll('div, section');
    for (var i = 0; i < allBars.length; i++) {
      var el = allBars[i];
      if (el.id === 'v21-completed-bar' || el.id === 'v19-coach-banner') continue;
      if (el.children && el.children.length > 16) continue;
      var txt = (el.textContent || '').trim();
      if (/ANCHOR/i.test(txt) && (/Move to Now|Catch Back From Here|Done at Top/i.test(txt))) {
        el.style.display = 'none';
      }
    }

    /* 3. Find main schedule cards container & merge extras chronologically */
    var coreCards = Array.prototype.slice.call(document.querySelectorAll('.sched-card:not(.v21-extra-card)'));
    if (!coreCards.length) return;
    var timelineContainer = coreCards[0].parentNode;
    if (!timelineContainer) return;

    Array.prototype.slice.call(document.querySelectorAll('.v21-extra-card')).forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });

    /* 3b. Family-First Priority: push any overlapping extra card after Family / Meal cards */
    var familyWindows = [];
    coreCards.forEach(function (cc) {
      if (isCardCompleted(cc) || cc.classList.contains('opacity-55')) return;
      var cTxt = cc.textContent || '';
      if (!/Family|Meal|Breakfast|Lunch|Dinner|Bedtime|Dad Presence/i.test(cTxt)) return;
      var tm = cTxt.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
      if (tm) {
        familyWindows.push({
          s: Number(tm[1]) * 60 + Number(tm[2]),
          e: Number(tm[3]) * 60 + Number(tm[4])
        });
      }
    });
    var extrasList = getDayExtras(dayId);
    var famShifted = false;
    familyWindows.sort(function (a, b) { return a.s - b.s; });
    extrasList.forEach(function (b) {
      if (!b || b.done || b.skipped) return;
      var bs = Number(b.startMin) || 0;
      var bd = Number(b.dur) || 15;
      var be = bs + bd;
      for (var fi = 0; fi < familyWindows.length; fi++) {
        var fw = familyWindows[fi];
        if (bs < fw.e && be > fw.s) {
          bs = fw.e + 5;
          be = bs + bd;
          b.startMin = bs;
          famShifted = true;
        }
      }
    });
    if (famShifted) {
      extrasList.sort(function (a, b) { return (a.startMin || 0) - (b.startMin || 0); });
      TELC.saveState();
    }

    /* v21.6: Keep core cards in their EXACT native order — never rip a moved card back up by clock time */
    var allCards = coreCards.slice();
    var extraEls = extrasList.map(function (b) { return buildInlineExtraCardEl(b); });
    extraEls.sort(function (a, b) { return parseCardStartMin(a) - parseCardStartMin(b); });
    extraEls.forEach(function (el) {
      var eStart = parseCardStartMin(el);
      var inserted = false;
      for (var k = 0; k < allCards.length; k++) {
        if (!allCards[k].classList.contains('v21-extra-card') && parseCardStartMin(allCards[k]) > eStart) {
          allCards.splice(k, 0, el);
          inserted = true;
          break;
        }
      }
      if (!inserted) allCards.push(el);
    });

    /* 4. Add Row 2 controls (Pin Time, Move to Now, Catch Back From Here, Skip) to EVERY card */
    allCards.forEach(addCardControlsRow2);

    /* 4b. Highlight any card whose time slot covers the current clock time with a SINGLE NOW badge */
    var nowD = new Date();
    var curMin = nowD.getHours() * 60 + nowD.getMinutes();
    allCards.forEach(function (card) {
      try {
        if (isCardCompleted(card) || card.classList.contains('opacity-55')) return;
        var txt = card.textContent || '';
        var tm = txt.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
        if (!tm) return;
        var sMin = Number(tm[1]) * 60 + Number(tm[2]);
        var eMin = Number(tm[3]) * 60 + Number(tm[4]);
        if (curMin >= sMin && curMin < eMin) {
          card.classList.add('is-selected', '!border-indigo-600', 'ring-2', 'ring-indigo-500/35');
          var hasNowBadge = Array.prototype.some.call(card.querySelectorAll('.tg'), function (tg) {
            return (tg.textContent || '').trim() === 'NOW';
          });
          if (!hasNowBadge) {
            var badgeHost = card.querySelector('.sched-time-btn');
            if (badgeHost && badgeHost.parentNode) {
              var nb = document.createElement('span');
              nb.className = 'tg bg-indigo-600 text-white font-extrabold v21-now-badge';
              nb.textContent = 'NOW';
              badgeHost.parentNode.appendChild(nb);
            }
          }
        }
      } catch (e) {}
    });

    var completedCards = allCards.filter(isCardCompleted);
    var activeCards = allCards.filter(function (c) { return !isCardCompleted(c); });

    /* 5. Rebuild "✅ Completed tasks" bar directly below the AI Teacher Suggestion banner */
    var oldBar = document.getElementById('v21-completed-bar');
    if (oldBar && oldBar.parentNode) oldBar.parentNode.removeChild(oldBar);

    var expanded = TELC.state.v21CompletedExpanded !== false;
    var compBar = document.createElement('section');
    compBar.id = 'v21-completed-bar';
    compBar.className = 'cd !p-3 !border-emerald-300 bg-emerald-50/35 space-y-2 my-2.5';
    compBar.innerHTML =
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex items-center gap-2">' +
          '<span class="tg bg-emerald-600 text-white">✅ Completed tasks</span>' +
          '<span class="text-xs font-extrabold text-slate-900">' +
            (completedCards.length
              ? (completedCards.length + ' finished task' + (completedCards.length === 1 ? '' : 's'))
              : 'No completed tasks yet today') +
          '</span>' +
        '</div>' +
        (completedCards.length
          ? '<button type="button" data-act="v21-tog-completed" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' +
              (expanded ? '▲ Hide Completed' : '▼ Show Completed (' + completedCards.length + ')') +
            '</button>'
          : '') +
      '</div>' +
      '<div id="v21-completed-list" class="space-y-1.5 ' + ((completedCards.length && expanded) ? '' : 'hidden') + '"></div>';

    var coachBanner = document.getElementById('v19-coach-banner');
    if (coachBanner && coachBanner.parentNode) {
      coachBanner.parentNode.insertBefore(compBar, coachBanner.nextSibling);
    } else if (timelineContainer.parentNode) {
      timelineContainer.parentNode.insertBefore(compBar, timelineContainer);
    }

    var compListEl = compBar.querySelector('#v21-completed-list');
    if (compListEl && completedCards.length) {
      var cFrag = document.createDocumentFragment();
      completedCards.forEach(function (c) { cFrag.appendChild(c); });
      compListEl.appendChild(cFrag);
    }

    var aFrag = document.createDocumentFragment();
    activeCards.forEach(function (c) { aFrag.appendChild(c); });
    timelineContainer.appendChild(aFrag);

    /* 5b. Guarantee AI Teacher Assignment Suggestion banner sits right above Completed tasks */
    if (!document.getElementById('v19-coach-banner') && compBar.parentNode) {
      var weak = getPrimaryWeakness();
      var sugCat = weak ? weak.cat : 'Word Order & Connectors';
      var sugLbl = weak ? weak.target.label : 'B1 #13 Clause-First & deshalb';
      var sugSub = weak ? weak.target.sub : 'sentbuilder';
      var sugDur = weak ? (Number(weak.target.mins) || 35) : 35;
      var cBan = document.createElement('section');
      cBan.id = 'v19-coach-banner';
      cBan.className = 'cd !border-amber-400 bg-amber-50/40 space-y-2 my-2.5';
      cBan.innerHTML =
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div class="space-y-0.5 min-w-0">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-amber-200 text-amber-950">AI TEACHER ASSIGNMENT</span>' +
              '<span class="text-xs font-extrabold text-slate-900">👩‍🏫 Recommended Focus: ' + esc(sugCat) + '</span>' +
            '</div>' +
            '<p class="text-[11px] text-slate-700 font-medium">Add a focused ' + sugDur + 'm drill aligned with ' + esc(sugLbl) + ' to reinforce this for B1?</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
            '<button type="button" data-act="v20-add-drill" data-dur="' + sugDur + '" class="bp !py-1 !px-2.5 !text-[11px]">✅ Accept: +' + sugDur + 'm Drill</button>' +
            '<button type="button" data-act="v20-open-blk" data-tab="' + esc(sugSub) + '" class="bg !py-1 !px-2 !text-[11px]">Open →</button>' +
          '</div>' +
        '</div>';
      compBar.parentNode.insertBefore(cBan, compBar);
    }
  }

  TELC.registerActions({
    'v20-toggle-ex-lock': function () {
      TELC.state.exProtected = !TELC.state.exProtected;
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast(TELC.state.exProtected ? '🛡️ Exercise Lock: ON' : '🔓 Exercise Lock: OFF',
        TELC.state.exProtected ? 'Exercise slots protected like Family.' : 'Exercise slots can now shift & compress.', false);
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
      if (uid && tab === 'teachermode') { TELC.state.tmActiveUnitId = uid; TELC.state.tmActiveView = 'lesson'; }
      TELC.saveState(); TELC.renderMain();
    },
    'v21-tog-completed': function () {
      TELC.state.v21CompletedExpanded = (TELC.state.v21CompletedExpanded === false);
      TELC.saveState(); TELC.renderMain();
    },
    'v21-pin-card': function (el) {
      var extraId = el.getAttribute('data-extra') || '', bid = el.getAttribute('data-bid') || '', dayId = getDayId();
      if (extraId) {
        getDayExtras(dayId).forEach(function (x) { if (x.id === extraId) x.pinned = !x.pinned; });
      } else if (bid) {
        TELC.state.schedOverrides = TELC.state.schedOverrides || {};
        TELC.state.schedOverrides[dayId] = TELC.state.schedOverrides[dayId] || {};
        var ov = TELC.state.schedOverrides[dayId][bid] || {};
        ov.pinned = !ov.pinned;
        TELC.state.schedOverrides[dayId][bid] = ov;
      }
      TELC.saveState(true); TELC.renderMain();
    },
    'v21-move-now': function (el) {
      var extraId = el.getAttribute('data-extra') || '', bid = el.getAttribute('data-bid') || '', snap = getSnapNowMin(), dayId = getDayId();
      if (extraId) {
        var list = getDayExtras(dayId);
        var tgt = list.filter(function (x) { return x.id === extraId; })[0];
        if (tgt) { tgt.startMin = snap; tgt.pinned = true; list.sort(function (a, b) { return a.startMin - b.startMin; }); }
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('📍 Moved to ' + m2hm(snap), 'Card pinned at current time.', false);
      } else if (bid) {
        var nativeBtn = document.querySelector('[data-act="sched-shift-now"][data-bid="' + bid + '"]');
        if (nativeBtn) { nativeBtn.click(); return; }
        TELC.state.schedOverrides = TELC.state.schedOverrides || {};
        TELC.state.schedOverrides[dayId] = TELC.state.schedOverrides[dayId] || {};
        var ov = TELC.state.schedOverrides[dayId][bid] || {};
        ov.startMin = snap; ov.pinned = true;
        TELC.state.schedOverrides[dayId][bid] = ov;
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('📍 Moved to ' + m2hm(snap), 'Core card pinned at current time.', false);
      }
    },
    'v21-catch-from': function (el) {
      var extraId = el.getAttribute('data-extra') || '', dayId = getDayId(), snap = getSnapNowMin();
      if (extraId) {
        var list = getDayExtras(dayId), idx = -1, cursor = snap;
        list.forEach(function (x, i) { if (x.id === extraId) idx = i; });
        if (idx >= 0) {
          for (var i = idx; i < list.length; i++) {
            if (list[i].done || list[i].pinned) continue;
            list[i].startMin = cursor;
            cursor += (Number(list[i].dur) || 15) + 5;
          }
        }
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('⚡ Caught Back From Card', 'Downstream unpinned items compacted.', false);
      } else {
        var nativeCb = document.querySelector('[data-act="v10-catch-here"], [data-act="sched-catch-back"], [data-act="catch-back"]');
        if (nativeCb) nativeCb.click();
        else TELC.showToast('⚡ Catch Back Ready', 'Schedule updated from selected block.', false);
      }
    }
  });

  /* v21.2 Drag-and-Drop Reordering for Teacher / Drill / Vocab / Break cards */
  var _v21DragId = '';
  document.addEventListener('dragstart', function (ev) {
    var card = ev.target && ev.target.closest ? ev.target.closest('.v21-extra-card') : null;
    if (!card) return;
    _v21DragId = card.getAttribute('data-v21-extra') || '';
    if (!_v21DragId) return;
    try { ev.dataTransfer.setData('text/plain', _v21DragId); ev.dataTransfer.effectAllowed = 'move'; } catch (e) {}
    card.classList.add('opacity-50');
  });
  document.addEventListener('dragend', function () {
    _v21DragId = '';
    Array.prototype.forEach.call(document.querySelectorAll('.v21-drag-over'), function (el) {
      el.classList.remove('v21-drag-over', '!border-indigo-500', 'ring-2', 'ring-indigo-400/40');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.v21-extra-card.opacity-50'), function (el) {
      el.classList.remove('opacity-50');
    });
  });
  document.addEventListener('dragover', function (ev) {
    if (!_v21DragId) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('.sched-card') : null;
    if (!target || target.getAttribute('data-v21-extra') === _v21DragId) return;
    ev.preventDefault();
    try { ev.dataTransfer.dropEffect = 'move'; } catch (e) {}
    Array.prototype.forEach.call(document.querySelectorAll('.v21-drag-over'), function (el) {
      if (el !== target) el.classList.remove('v21-drag-over', '!border-indigo-500', 'ring-2', 'ring-indigo-400/40');
    });
    target.classList.add('v21-drag-over', '!border-indigo-500', 'ring-2', 'ring-indigo-400/40');
  });
  document.addEventListener('drop', function (ev) {
    if (!_v21DragId) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('.sched-card') : null;
    if (!target || target.getAttribute('data-v21-extra') === _v21DragId) return;
    ev.preventDefault();
    var dragId = _v21DragId;
    _v21DragId = '';
    var dayId = getDayId();
    var list = getDayExtras(dayId);
    var dragged = list.filter(function (x) { return x.id === dragId; })[0];
    if (!dragged) return;
    var targetStart = parseCardStartMin(target);
    if (targetStart >= 9999) return;
    dragged.startMin = targetStart;
    dragged.pinned = true;
    list.sort(function (a, b) { return (a.startMin || 0) - (b.startMin || 0); });
    var _savedScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    TELC.saveState(true);
    TELC.renderMain();
    var restoreScroll = function () {
      try {
        window.scrollTo({ top: _savedScrollY, left: 0, behavior: 'instant' });
      } catch (e) {
        window.scrollTo(0, _savedScrollY);
      }
    };
    requestAnimationFrame(restoreScroll);
    setTimeout(restoreScroll, 60);
    setTimeout(restoreScroll, 180);
    setTimeout(restoreScroll, 320);
    TELC.showToast('↕️ Card Moved', dragged.title + ' → ' + m2hm(dragged.startMin) + '–' + m2hm(dragged.startMin + (Number(dragged.dur) || 15)), false);
  });

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    prevRenderMain();
    try { renderUnifiedV21(); } catch (err) { console.warn('[v21.1]', err); }
  };

  /* v21.2 Persistent Mount Guard: ensures Row 2 toolbar, unified Teacher/Drill/Vocab
     cards, per-card Row 2 controls & "✅ Completed tasks" bar stay mounted after ANY redraw */
  var _v21Busy = false;
  function ensureV21Mounted() {
    if (_v21Busy || (typeof _v21IsDragging !== 'undefined' && _v21IsDragging)) return;
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var needsMount = !document.getElementById('v20-flex-row2') ||
                     !document.getElementById('v21-completed-bar') ||
                     !document.querySelector('.v21-card-row2');
    if (!needsMount) return;
    _v21Busy = true;
    try { renderUnifiedV21(); } catch (err) { console.warn('[v21.2]', err); }
    setTimeout(function () { _v21Busy = false; }, 120);
  }
  if (window.MutationObserver && document.body) {
    new MutationObserver(ensureV21Mounted).observe(document.body, { childList: true, subtree: true });
  }
  setTimeout(ensureV21Mounted, 250);
  setTimeout(ensureV21Mounted, 750);
  /* v21.5: removed 1500ms polling loop to prevent drag/scroll disruption */

  /* =====================================================================
     v21.5: DRAG-AND-DROP SNAP-BACK FIX, OBSERVER PAUSE & SCROLL LOCK
     ===================================================================== */
  var _v21IsDragging = false;
  var _v21LockedScrollY = null;

  /* Pause DOM observer whenever a user is actively dragging a schedule card */
  document.addEventListener('dragstart', function (ev) {
    if (ev.target && ev.target.closest && ev.target.closest('.sched-card')) {
      _v21IsDragging = true;
    }
  }, true);

  document.addEventListener('dragend', function () {
    setTimeout(function () { _v21IsDragging = false; }, 120);
  }, true);

  document.addEventListener('drop', function () {
    setTimeout(function () { _v21IsDragging = false; }, 120);
  }, true);

  /* Global Scroll-Lock wrapper around TELC.renderMain() for the command tab:
     Prevents document height from collapsing to 0px during innerHTML replacement */
  var _v21_5_prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    var onCommand = Boolean(TELC.state && TELC.state.activeTab === 'command');
    var mainEl = onCommand ? (document.getElementById('app-main') || document.querySelector('main')) : null;
    var prevScrollY = onCommand ? (window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0) : 0;
    var prevMinH = '';

    if (mainEl && prevScrollY > 40) {
      prevMinH = mainEl.style.minHeight || '';
      mainEl.style.minHeight = Math.max(mainEl.offsetHeight || 0, prevScrollY + 400) + 'px';
    }

    _v21_5_prevRenderMain();

    if (onCommand && prevScrollY > 40) {
      var snapBack = function () {
        try {
          window.scrollTo({ top: prevScrollY, left: 0, behavior: 'instant' });
        } catch (e) {
          window.scrollTo(0, prevScrollY);
        }
      };
      snapBack();
      requestAnimationFrame(function () {
        snapBack();
        setTimeout(function () {
          snapBack();
          if (mainEl) mainEl.style.minHeight = prevMinH;
        }, 90);
      });
    }
  };

})();
