/* =====================================================================
   MODULE 23 (v21.9): DEEP-DEBUGGED UNIFIED SCHEDULE ENGINE
   (Atomic Synchronous Timeline, Overlap-Proof Anchor Reflow, Family-First
    Guard, Core + Extra Row 2 Controls, Midpoint Drag-Drop & Scroll Lock)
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

  var _v21Drag = null;
  var _v21BatchingRender = false;
  var _v21Busy = false;
  var _v21ObservedMain = null;

  function getDayId() {
    if (TELC.state && TELC.state.selectedDayId) return TELC.state.selectedDayId;
    var sel = document.getElementById('day-select');
    return (sel && sel.value) || '';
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

  /* Parse { start, end, dur } from any card; returns null for untimed skipped stubs */
  function parseCardRange(card) {
    if (!card) return null;
    var sAttr = card.getAttribute('data-v21-start');
    var dAttr = card.getAttribute('data-v21-dur');
    if (sAttr !== null && sAttr !== '') {
      var sNum = Number(sAttr);
      var dNum = Math.max(5, Number(dAttr) || 15);
      return { start: sNum, end: sNum + dNum, dur: dNum };
    }
    var m = (card.textContent || '').match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
    if (!m) return null;
    var st = Number(m[1]) * 60 + Number(m[2]);
    var en = Number(m[3]) * 60 + Number(m[4]);
    if (en < st) en += 1440;
    return { start: st, end: en, dur: Math.max(5, en - st) };
  }

  function parseCardStartMin(card) {
    var r = parseCardRange(card);
    return r ? r.start : 9999;
  }

  function isCardSkippedCoreStub(card) {
    if (!card || card.classList.contains('v21-extra-card')) return false;
    if (card.classList.contains('is-skipped')) return true;
    if (card.querySelector('[data-act="sched-restore"]')) return true;
    return /Skipped Today/i.test(card.textContent || '');
  }

  function isCardCompleted(card) {
    if (!card || isCardSkippedCoreStub(card)) return false;
    if (card.getAttribute('data-v21-done') === '1') return true;
    if (card.classList.contains('is-done') || card.classList.contains('is-completed')) return true;
    var chk = card.querySelector('input[type="checkbox"]');
    if (chk && chk.checked) return true;
    var tog = card.querySelector('[data-act="v20-tog-blk"]');
    if (tog && (tog.textContent || '').trim() === '✓') return true;
    var tags = card.querySelectorAll('.tg');
    for (var i = 0; i < tags.length; i++) {
      if (/✓\s*Frozen/i.test(tags[i].textContent || '')) return true;
    }
    return false;
  }

  function isCoreFamilyCard(card) {
    return Boolean(card && /Family|Meal|Breakfast|Lunch|Dinner|Bedtime|Dad Presence/i.test(card.textContent || ''));
  }

  function isCoreCardNativelyPinned(card) {
    if (!card || card.classList.contains('v21-extra-card')) return false;
    var tags = card.querySelectorAll('.tg');
    for (var i = 0; i < tags.length; i++) {
      if (/Pinned/i.test(tags[i].textContent || '')) return true;
    }
    return false;
  }

  function findCoreNativePinBtn(card) {
    if (!card) return null;
    var byAct = card.querySelector('button[data-act="sched-pin"], button[data-act="pin-block"], button[data-act="sched-toggle-pin"]');
    if (byAct && !byAct.closest('.v21-card-row2')) return byAct;
    var btns = card.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].closest('.v21-card-row2')) continue;
      if ((btns[i].textContent || '').trim() === '📌') return btns[i];
    }
    return null;
  }

  function findCoreOrderSelect(card) {
    if (!card || card.classList.contains('v21-extra-card')) return null;
    var sels = card.querySelectorAll('select');
    for (var i = 0; i < sels.length; i++) {
      var firstOpt = sels[i].options && sels[i].options[0];
      if (firstOpt && /^#\d+/.test((firstOpt.textContent || '').trim())) return sels[i];
    }
    return null;
  }

  function setCoreCardStartTime(bid, startMin) {
    if (!bid) return false;
    if (TELC._coreSched && typeof TELC._coreSched.setBlockStartTime === 'function') {
      var dObj = TELC._coreSched.curDay ? TELC._coreSched.curDay() : null;
      if (dObj) {
        TELC._coreSched.setBlockStartTime(dObj, bid, startMin);
        return true;
      }
    }
    return false;
  }

  function collectActiveFamilyWindows(coreCards) {
    var wins = [];
    (coreCards || []).forEach(function (cc) {
      if (isCardCompleted(cc) || isCardSkippedCoreStub(cc)) return;
      var txt = cc.textContent || '';
      if (!/Family|Meal|Breakfast|Lunch|Dinner|Bedtime|Dad Presence/i.test(txt)) return;
      var r = parseCardRange(cc);
      if (r) wins.push({ s: r.start, e: r.end });
    });
    wins.sort(function (a, b) { return a.s - b.s; });
    return wins;
  }

  function bumpPastFamily(startMin, dur, fams) {
    if (!fams || !fams.length) return startMin;
    var cur = startMin;
    for (var pass = 0; pass < 4; pass++) {
      var shifted = false;
      for (var i = 0; i < fams.length; i++) {
        var fw = fams[i];
        if (cur < fw.e && (cur + dur) > fw.s) {
          cur = fw.e + 5;
          shifted = true;
        }
      }
      if (!shifted) break;
    }
    return cur;
  }

  /* =====================================================================
     OVERLAP-PROOF AUTO-REFLOW (WITH ANCHOR PRIORITY & FAMILY GUARD)
     - When `anchorId` is given (Move to Now, Save Time, Drop, Quick Add):
       1. Cards that strictly FINISH at or before `anchor.startMin` stay untouched!
       2. Any card that OVERLAPS `anchor` (e.g. 20:10–21:10 when anchor moves
          to 20:40) OR starts after `anchor` shifts cleanly after `anchor` (+gap).
     - Family/Meal windows always retain highest priority.
     ===================================================================== */
  function reflowExtraBlocks(dayId, anchorId, gap, familyWindows) {
    var list = getDayExtras(dayId);
    if (!list.length) return false;
    var g = (typeof gap === 'number') ? gap : 10;
    var fams = Array.isArray(familyWindows)
      ? familyWindows
      : collectActiveFamilyWindows(Array.prototype.slice.call(document.querySelectorAll('.sched-card:not(.v21-extra-card)')));
    var changed = false;

    var active = list.filter(function (b) { return b && !b.done && !b.skipped; });
    if (!active.length) return false;

    var anchor = null;
    if (anchorId) {
      for (var ai = 0; ai < active.length; ai++) {
        if (active[ai].id === anchorId) { anchor = active[ai]; break; }
      }
    }

    if (anchor) {
      var aStart = Number(anchor.startMin) || 0;
      var aDur = Math.max(5, Number(anchor.dur) || 15);
      var safeAStart = bumpPastFamily(aStart, aDur, fams);
      if (safeAStart !== aStart) {
        anchor.startMin = safeAStart;
        aStart = safeAStart;
        changed = true;
      }

      var after = [];
      active.forEach(function (b) {
        if (b.id === anchor.id) return;
        var bs = Number(b.startMin) || 0;
        var bd = Math.max(5, Number(b.dur) || 15);
        /* Strictly finished at/before anchor start (with gap)? Leave untouched! */
        if (bs + bd + g <= aStart) return;
        after.push(b);
      });

      after.sort(function (a, b) {
        var sa = Number(a.startMin) || 0, sb = Number(b.startMin) || 0;
        return sa !== sb ? (sa - sb) : ((a.createdAt || 0) - (b.createdAt || 0));
      });

      var cursor = aStart + aDur + g;
      for (var j = 0; j < after.length; j++) {
        var item = after[j];
        var s = Number(item.startMin) || 0;
        var d = Math.max(5, Number(item.dur) || 15);
        var nextS = Math.max(s, cursor);
        nextS = bumpPastFamily(nextS, d, fams);
        if (nextS !== s) {
          item.startMin = nextS;
          changed = true;
        }
        cursor = nextS + d + g;
      }
    } else {
      active.sort(function (a, b) {
        var sa = Number(a.startMin) || 0, sb = Number(b.startMin) || 0;
        return sa !== sb ? (sa - sb) : ((a.createdAt || 0) - (b.createdAt || 0));
      });
      var prevEnd = -1;
      for (var i = 0; i < active.length; i++) {
        var it = active[i];
        var st = Number(it.startMin) || 0;
        var du = Math.max(5, Number(it.dur) || 15);
        var nxt = (prevEnd >= 0 && st < prevEnd + g) ? (prevEnd + g) : st;
        nxt = bumpPastFamily(nxt, du, fams);
        if (nxt !== st) {
          it.startMin = nxt;
          changed = true;
        }
        prevEnd = nxt + du;
      }
    }

    list.sort(function (a, b) { return (Number(a.startMin) || 0) - (Number(b.startMin) || 0); });
    return changed;
  }

  function ensureDailyCoreCards(dayId) {
    if (!dayId) return;
    if (!TELC.state.v19DailyTeachSeeded || typeof TELC.state.v19DailyTeachSeeded !== 'object') {
      TELC.state.v19DailyTeachSeeded = {};
    }
    var list = getDayExtras(dayId);
    if (TELC.state.v19DailyTeachSeeded[dayId] && list.length > 0) return;

    var weak = getPrimaryWeakness();
    var hint = (typeof TELC.v19GetDayThemeHint === 'function')
      ? TELC.v19GetDayThemeHint(dayId)
      : (weak ? (weak.cat + ' Focus → ' + weak.target.label) : 'Daily B1 Focus & Vault Repair');

    var changed = false;
    if (!list.some(function (x) { return x && x.kind === 'teach'; })) {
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
    if (!list.some(function (x) { return x && x.kind === 'drill'; })) {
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
    if (!list.some(function (x) { return x && x.kind === 'vocab'; })) {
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
    TELC.state.v19DailyTeachSeeded[dayId] = true;
    if (changed) {
      reflowExtraBlocks(dayId, null, 10);
      TELC.saveState(true);
    }
  }

  TELC.v19AddScheduleBlock = function (opts) {
    var dayId = getDayId();
    if (!dayId) return null;
    ensureDailyCoreCards(dayId);
    var list = getDayExtras(dayId);
    var startMin = (typeof opts.startMin === 'number') ? opts.startMin : getSnapNowMin();
    var dur = Math.max(5, Number(opts.dur) || 10);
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
    reflowExtraBlocks(dayId, item.id, 10);

    TELC.saveState(true);
    TELC.renderMain();
    TELC.showToast(
      (opts.icon || '⏱️') + ' ' + item.title,
      'Scheduled at ' + m2hm(item.startMin) + '–' + m2hm(item.startMin + dur) + ' • Overlapping & later cards shifted forward.',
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
    var bDur = Math.max(5, Number(b.dur) || 15);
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
    el.setAttribute('data-v21-dur', String(bDur));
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
            (isSkipped ? '<span class="tg bg-slate-200 text-slate-700">⏭️ Skipped</span>' : '') +
            (isNow ? '<span class="tg bg-indigo-600 text-white font-extrabold v21-now-badge">NOW</span>' : '') +
          '</div>' +
          '<div class="text-xs sm:text-sm font-extrabold text-slate-900 truncate mt-0.5 ' + ((isDone || isSkipped) ? 'line-through' : '') + '">' + esc(b.title) + '</div>' +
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
    /* Do not clutter collapsed "Skipped Today" core stubs — they already show ↺ Restore */
    if (isCardSkippedCoreStub(card)) return;

    var extraId = card.getAttribute('data-v21-extra') || '';
    var bid = card.getAttribute('data-bid') || '';
    if (!extraId && !bid) return;

    var dayId = getDayId();
    var isPinned = false;
    var isSkipped = false;

    if (extraId) {
      var found = getDayExtras(dayId).filter(function (x) { return x.id === extraId; })[0];
      isPinned = Boolean(found && found.pinned);
      isSkipped = Boolean(found && found.skipped);
    } else if (bid) {
      isPinned = isCoreCardNativelyPinned(card);
      isSkipped = isCardSkippedCoreStub(card);
    }

    /* For core cards, bind Move to Now directly to native `sched-shift-now` so it works
       even when the inline Time drawer is closed! */
    var moveBtnHtml = extraId
      ? '<button type="button" data-act="v21-move-now" data-extra="' + esc(extraId) + '" class="bg !py-1 !px-2 !text-[10px] font-extrabold">📍 Move to Now</button>'
      : '<button type="button" data-act="sched-shift-now" data-bid="' + esc(bid) + '" class="bg !py-1 !px-2 !text-[10px] font-extrabold">📍 Move to Now</button>';

    var row = document.createElement('div');
    row.className = 'v21-card-row2 w-full flex flex-wrap items-center gap-1.5 pt-2 mt-2 border-t border-slate-200/80';
    row.innerHTML =
      '<button type="button" data-act="v21-pin-card" data-extra="' + esc(extraId) + '" data-bid="' + esc(bid) + '" class="' + (isPinned ? 'ba' : 'bg') + ' !py-1 !px-2 !text-[10px] font-extrabold">' +
        (isPinned ? '📌 Pinned' : '📌 Pin Time') +
      '</button>' +
      moveBtnHtml +
      '<button type="button" data-act="v21-catch-from" data-extra="' + esc(extraId) + '" data-bid="' + esc(bid) + '" class="bg !py-1 !px-2 !text-[10px] font-extrabold">⚡ Catch Back From Here</button>' +
      '<button type="button" data-act="v21-skip-card" data-extra="' + esc(extraId) + '" data-bid="' + esc(bid) + '" class="' + (isSkipped ? 'br' : 'bg') + ' !py-1 !px-2 !text-[10px] font-extrabold ml-auto">' +
        (isSkipped ? '↩ Unskip' : '⏭️ Skip') +
      '</button>';
    card.appendChild(row);
    if (isSkipped) card.classList.add('opacity-55');
  }

  function renderUnifiedV21() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    if (_v21Busy) return;
    _v21Busy = true;
    try {
      var dayId = getDayId();
      if (!dayId) return;

      /* 1. Guarantee daily Teacher / Drill / Vocab cards exist on first load */
      ensureDailyCoreCards(dayId);
      syncExerciseShieldPill();

      var oldWrap = document.getElementById('v20-timeline-cards');
      if (oldWrap && oldWrap.parentNode) oldWrap.parentNode.removeChild(oldWrap);

      /* 2. Inject Row 2 Quick-Add Toolbar inside "Flexible Schedule & Catch Back" */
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

      /* 3. Hide legacy ANCHOR bar */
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

      /* 4. Gather core schedule cards & enforce non-overlap + Family-First on extra cards */
      var coreCards = Array.prototype.slice.call(document.querySelectorAll('.sched-card:not(.v21-extra-card)'));
      if (!coreCards.length) return;

      /* Always resolve the real active timeline container (not a stale #v21-completed-list) */
      var timelineContainer = null;
      for (var ci = 0; ci < coreCards.length; ci++) {
        var p = coreCards[ci].parentNode;
        if (p && p.id !== 'v21-completed-list') { timelineContainer = p; break; }
      }
      if (!timelineContainer) timelineContainer = coreCards[0].parentNode;
      if (!timelineContainer) return;

      Array.prototype.slice.call(document.querySelectorAll('.v21-extra-card')).forEach(function (n) {
        if (n.parentNode) n.parentNode.removeChild(n);
      });

      var famWins = collectActiveFamilyWindows(coreCards);
      if (reflowExtraBlocks(dayId, null, 10, famWins)) {
        TELC.saveState(true);
      }

      /* 5. Separate completed cards from active cards cleanly */
      var completedCore = coreCards.filter(isCardCompleted);
      var activeCore = coreCards.filter(function (c) { return !isCardCompleted(c); });

      var extraEls = getDayExtras(dayId).map(buildInlineExtraCardEl);
      var completedExtras = extraEls.filter(isCardCompleted);
      var activeExtras = extraEls.filter(function (c) { return !isCardCompleted(c); });
      activeExtras.sort(function (a, b) { return parseCardStartMin(a) - parseCardStartMin(b); });

      /* Keep active core cards in their EXACT native order (#1, #2, #3...) and slot
         timed extra cards before the first TIMED active core card whose start > extraStart
         (ignoring untimed "Skipped Today" stubs whose parseCardStartMin === 9999!) */
      var activeCards = activeCore.slice();
      activeExtras.forEach(function (eEl) {
        var eStart = parseCardStartMin(eEl);
        var inserted = false;
        for (var k = 0; k < activeCards.length; k++) {
          var cand = activeCards[k];
          if (cand.classList.contains('v21-extra-card') || isCardSkippedCoreStub(cand)) continue;
          var cStart = parseCardStartMin(cand);
          if (cStart < 9999 && cStart > eStart) {
            activeCards.splice(k, 0, eEl);
            inserted = true;
            break;
          }
        }
        if (!inserted) activeCards.push(eEl);
      });

      var completedCards = completedCore.concat(completedExtras);

      /* 6. Add Row 2 controls + single NOW highlight badge */
      var nowD = new Date();
      var curMin = nowD.getHours() * 60 + nowD.getMinutes();
      completedCards.concat(activeCards).forEach(function (card) {
        addCardControlsRow2(card);
        if (isCardCompleted(card) || isCardSkippedCoreStub(card) || card.classList.contains('opacity-55')) return;
        var r = parseCardRange(card);
        if (!r) return;
        if (curMin >= r.start && curMin < r.end) {
          card.classList.add('is-selected', '!border-indigo-600', 'ring-2', 'ring-indigo-500/35');
          var hasNow = Array.prototype.some.call(card.querySelectorAll('.tg'), function (tg) {
            return (tg.textContent || '').trim() === 'NOW';
          });
          if (!hasNow) {
            var host = card.querySelector('.sched-time-btn');
            if (host && host.parentNode) {
              var nb = document.createElement('span');
              nb.className = 'tg bg-indigo-600 text-white font-extrabold v21-now-badge';
              nb.textContent = 'NOW';
              host.parentNode.appendChild(nb);
            }
          }
        }
      });

      /* 7. Build "✅ Completed tasks" bar right below #v19-coach-banner and above timeline */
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
      if (coachBanner && coachBanner.parentNode && coachBanner.parentNode.id !== 'v21-completed-list') {
        coachBanner.parentNode.insertBefore(compBar, coachBanner.nextSibling);
      } else if (timelineContainer.parentNode) {
        timelineContainer.parentNode.insertBefore(compBar, timelineContainer);
      }

      /* If #v19-coach-banner accidentally sat below compBar, hoist it right above compBar */
      if (coachBanner && compBar.parentNode && coachBanner.parentNode === compBar.parentNode && coachBanner.nextSibling !== compBar) {
        compBar.parentNode.insertBefore(coachBanner, compBar);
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

      attachMainSafetyObserver();
    } finally {
      _v21Busy = false;
    }
  }

  /* Zero-loop safety observer on #app-main ONLY:
     Fires ONLY if #app-main gets replaced (e.g. boot or Cloud Sync pull)
     and `.sched-card` exists without `#v21-completed-bar`. Once mounted, never loops! */
  function attachMainSafetyObserver() {
    if (!window.MutationObserver) return;
    var mainEl = document.getElementById('app-main') || document.querySelector('main');
    if (!mainEl || mainEl === _v21ObservedMain) return;
    _v21ObservedMain = mainEl;
    new MutationObserver(function () {
      if (_v21Busy || _v21BatchingRender) return;
      if (!TELC.state || TELC.state.activeTab !== 'command') return;
      if (!document.getElementById('v21-completed-bar') && mainEl.querySelector('.sched-card')) {
        try { renderUnifiedV21(); } catch (e) {}
      }
    }).observe(mainEl, { childList: true });
  }

  function selectCoreCardIfNeeded(card) {
    if (!card || card.classList.contains('is-selected')) return;
    var selBtn = card.querySelector('button');
    var btns = card.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var t = (btns[i].textContent || '').trim();
      if (t === '○ Select' || /Select$/i.test(t)) { selBtn = btns[i]; break; }
    }
    if (selBtn && /Select/i.test(selBtn.textContent || '')) selBtn.click();
  }

  TELC.registerActions({
    'v20-toggle-ex-lock': function () {
      TELC.state.exProtected = !TELC.state.exProtected;
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast(
        TELC.state.exProtected ? '🛡️ Exercise Lock: ON' : '🔓 Exercise Lock: OFF',
        TELC.state.exProtected ? 'Exercise slots stay protected like Family.' : 'Exercise slots can shift & compress.',
        false
      );
    },
    'v20-add-break': function (el) {
      var dur = Number(el.getAttribute('data-dur')) || 10;
      TELC.v19AddScheduleBlock({ kind: 'break', badge: 'BREAK', icon: '☕', title: 'Reset Break (' + dur + 'm)', sub: 'Step away from screens', dur: dur });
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
      var id = el.getAttribute('data-id'), dayId = getDayId();
      getDayExtras(dayId).forEach(function (b) { if (b.id === id) b.done = !b.done; });
      reflowExtraBlocks(dayId, null, 10);
      TELC.saveState(true); TELC.renderMain();
    },
    'v20-shift-blk': function (el) {
      var id = el.getAttribute('data-id'), d = Number(el.getAttribute('data-d')) || 15, dayId = getDayId();
      getDayExtras(dayId).forEach(function (b) { if (b.id === id) b.startMin = (Number(b.startMin) || 0) + d; });
      reflowExtraBlocks(dayId, id, 10);
      TELC.saveState(true); TELC.renderMain();
    },
    'v20-del-blk': function (el) {
      var id = el.getAttribute('data-id'), dayId = getDayId();
      TELC.state.v19ExtraBlocks[dayId] = getDayExtras(dayId).filter(function (b) { return b.id !== id; });
      reflowExtraBlocks(dayId, null, 10);
      TELC.saveState(true); TELC.renderMain();
    },
    'v20-open-blk': function (el) {
      var tab = el.getAttribute('data-tab') || 'teachermode';
      var uid = el.getAttribute('data-uid') || '';
      TELC.state.lastPrimaryTab = 'study'; TELC.state.activeTab = 'study'; TELC.state.studySubTab = tab;
      if (uid && tab === 'teachermode') { TELC.state.tmActiveUnitId = uid; TELC.state.tmActiveView = 'lesson'; }
      TELC.saveState(true); TELC.renderMain();
    },
    'v21-sel-card': function (el) {
      var id = el.getAttribute('data-id') || '';
      TELC.state.v21SelectedCardId = (TELC.state.v21SelectedCardId === id) ? '' : id;
      TELC.saveState(true); TELC.renderMain();
    },
    'v21-edit-time': function (el) {
      var id = el.getAttribute('data-id') || '';
      TELC.state.v21EditingTimeId = (TELC.state.v21EditingTimeId === id) ? '' : id;
      TELC.saveState(true); TELC.renderMain();
    },
    'v21-apply-time': function (el) {
      var id = el.getAttribute('data-id') || '', dayId = getDayId();
      var sEl = document.querySelector('[data-v21-time-start="' + id + '"]');
      var dEl = document.querySelector('[data-v21-time-dur="' + id + '"]');
      var list = getDayExtras(dayId);
      var tgt = list.filter(function (x) { return x.id === id; })[0];
      if (tgt) {
        if (sEl && sEl.value && /^\d{1,2}:\d{2}$/.test(sEl.value)) {
          var p = sEl.value.split(':');
          tgt.startMin = Number(p[0]) * 60 + Number(p[1]);
        }
        if (dEl) tgt.dur = Math.max(5, Math.min(240, Number(dEl.value) || tgt.dur));
        tgt.pinned = true;
        reflowExtraBlocks(dayId, tgt.id, 10);
      }
      TELC.state.v21EditingTimeId = '';
      TELC.saveState(true); TELC.renderMain();
      if (tgt) {
        TELC.showToast('✏️ Time Updated to ' + m2hm(tgt.startMin) + '–' + m2hm(tgt.startMin + tgt.dur), 'Overlapping & later cards shifted forward.', false);
      }
    },
    'v21-tog-completed': function () {
      TELC.state.v21CompletedExpanded = (TELC.state.v21CompletedExpanded === false);
      TELC.saveState(true); TELC.renderMain();
    },
    'v21-pin-card': function (el) {
      var extraId = el.getAttribute('data-extra') || '', bid = el.getAttribute('data-bid') || '', dayId = getDayId();
      if (extraId) {
        getDayExtras(dayId).forEach(function (x) { if (x.id === extraId) x.pinned = !x.pinned; });
        TELC.saveState(true); TELC.renderMain();
      } else if (bid) {
        var card = el.closest ? el.closest('.sched-card') : null;
        var nativePin = findCoreNativePinBtn(card);
        if (nativePin) { nativePin.click(); return; }
      }
    },
    'v21-move-now': function (el) {
      var extraId = el.getAttribute('data-extra') || '', snap = getSnapNowMin(), dayId = getDayId();
      if (!extraId) return;
      var list = getDayExtras(dayId);
      var tgt = list.filter(function (x) { return x.id === extraId; })[0];
      if (!tgt) return;
      tgt.startMin = snap;
      tgt.pinned = true;
      tgt.skipped = false;
      reflowExtraBlocks(dayId, tgt.id, 10);
      var rangeLbl = m2hm(tgt.startMin) + '–' + m2hm(tgt.startMin + Math.max(5, Number(tgt.dur) || 15));
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('📍 Moved to ' + rangeLbl, 'Card moved to now & overlapping/later cards shifted forward.', false);
    },
    'v21-catch-from': function (el) {
      var extraId = el.getAttribute('data-extra') || '', bid = el.getAttribute('data-bid') || '', dayId = getDayId(), snap = getSnapNowMin();
      if (extraId) {
        var list = getDayExtras(dayId), tgt = list.filter(function (x) { return x.id === extraId; })[0];
        if (tgt) {
          tgt.startMin = snap;
          reflowExtraBlocks(dayId, tgt.id, 5);
        }
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('⚡ Caught Back From Card', 'Moved to ' + m2hm(tgt ? tgt.startMin : snap) + ' & compacted later cards (5m gaps).', false);
      } else if (bid) {
        var card = el.closest ? el.closest('.sched-card') : null;
        selectCoreCardIfNeeded(card);
        var nativeCb = document.querySelector('[data-act="v10-catch-here"], [data-act="sched-catch-back"], [data-act="catch-back"]');
        if (nativeCb) nativeCb.click();
      }
    },
    'v21-skip-card': function (el) {
      var extraId = el.getAttribute('data-extra') || '', bid = el.getAttribute('data-bid') || '', dayId = getDayId();
      if (extraId) {
        getDayExtras(dayId).forEach(function (x) { if (x.id === extraId) x.skipped = !x.skipped; });
        reflowExtraBlocks(dayId, null, 10);
        TELC.saveState(true); TELC.renderMain();
      } else if (bid) {
        var card = el.closest ? el.closest('.sched-card') : null;
        var nativeSkip = card && card.querySelector('[data-act="sched-skip"], [data-act="sched-restore"]');
        if (nativeSkip) { nativeSkip.click(); return; }
        selectCoreCardIfNeeded(card);
        var anchorSkip = document.querySelector('[data-act="v10-skip"]');
        if (anchorSkip) { anchorSkip.click(); return; }
      }
    }
  });

  function clearDragHighlights() {
    Array.prototype.forEach.call(document.querySelectorAll('.v21-drag-over'), function (el) {
      el.classList.remove(
        'v21-drag-over', '!border-indigo-500', 'ring-2', 'ring-indigo-400/40',
        '!border-t-4', '!border-t-indigo-600', '!border-b-4', '!border-b-indigo-600'
      );
    });
    Array.prototype.forEach.call(document.querySelectorAll('.sched-card.opacity-50'), function (el) {
      el.classList.remove('opacity-50');
    });
  }

  /* Unified Capture-Phase Drag-and-Drop across ALL Schedule Cards:
     Handles Core->Extra, Core->Core, Extra->Core, and Extra->Extra cleanly
     and prevents 03-app-views.js from misfiring on .v21-extra-card targets! */
  document.addEventListener('dragstart', function (ev) {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    if (ev.target && ev.target.closest && ev.target.closest('input, textarea, select')) return;
    var card = ev.target && ev.target.closest ? ev.target.closest('.sched-card') : null;
    if (!card || isCardCompleted(card) || isCardSkippedCoreStub(card)) return;

    var extraId = card.getAttribute('data-v21-extra') || '';
    var bid = card.getAttribute('data-bid') || '';
    if (!extraId && !bid) return;

    ev.stopImmediatePropagation();
    var rng = parseCardRange(card);
    _v21Drag = {
      kind: extraId ? 'extra' : 'core',
      id: extraId || bid,
      dur: rng ? rng.dur : 30,
      start: rng ? rng.start : getSnapNowMin(),
      isFamily: !extraId && isCoreFamilyCard(card),
      cardEl: card
    };
    try {
      ev.dataTransfer.setData('text/plain', _v21Drag.id);
      ev.dataTransfer.effectAllowed = 'move';
    } catch (e) {}
    card.classList.add('opacity-50');
  }, true);

  document.addEventListener('dragend', function () {
    _v21Drag = null;
    clearDragHighlights();
  }, true);

  document.addEventListener('dragover', function (ev) {
    if (!_v21Drag || !TELC.state || TELC.state.activeTab !== 'command') return;
    var target = ev.target && ev.target.closest ? ev.target.closest('.sched-card') : null;
    if (!target || isCardCompleted(target) || isCardSkippedCoreStub(target)) return;
    if (target.closest && target.closest('#v21-completed-list')) return;
    var tId = target.getAttribute('data-v21-extra') || target.getAttribute('data-bid') || '';
    if (!tId || tId === _v21Drag.id) return;

    ev.preventDefault();
    ev.stopImmediatePropagation();
    try { ev.dataTransfer.dropEffect = 'move'; } catch (e) {}

    var rect = target.getBoundingClientRect ? target.getBoundingClientRect() : null;
    var dropAfter = Boolean(rect && ev.clientY > (rect.top + rect.height / 2));

    Array.prototype.forEach.call(document.querySelectorAll('.v21-drag-over'), function (el) {
      if (el !== target) {
        el.classList.remove(
          'v21-drag-over', '!border-indigo-500', 'ring-2', 'ring-indigo-400/40',
          '!border-t-4', '!border-t-indigo-600', '!border-b-4', '!border-b-indigo-600'
        );
      }
    });
    target.classList.add('v21-drag-over', 'ring-2', 'ring-indigo-400/40');
    target.classList.toggle('!border-b-4', dropAfter);
    target.classList.toggle('!border-b-indigo-600', dropAfter);
    target.classList.toggle('!border-t-4', !dropAfter);
    target.classList.toggle('!border-t-indigo-600', !dropAfter);
  }, true);

  document.addEventListener('drop', function (ev) {
    if (!_v21Drag || !TELC.state || TELC.state.activeTab !== 'command') return;
    ev.preventDefault();
    ev.stopImmediatePropagation();

    var drag = _v21Drag;
    _v21Drag = null;
    clearDragHighlights();

    var target = ev.target && ev.target.closest ? ev.target.closest('.sched-card') : null;
    if (!target || isCardCompleted(target) || isCardSkippedCoreStub(target)) return;
    if (target.closest && target.closest('#v21-completed-list')) return;

    var tExtraId = target.getAttribute('data-v21-extra') || '';
    var tBid = target.getAttribute('data-bid') || '';
    var tId = tExtraId || tBid;
    if (!tId || tId === drag.id) return;

    var rng = parseCardRange(target);
    if (!rng) return;

    var rect = target.getBoundingClientRect ? target.getBoundingClientRect() : null;
    var dropAfter = Boolean(rect && ev.clientY > (rect.top + rect.height / 2));
    var dayId = getDayId();
    var list = getDayExtras(dayId);
    var toastTitle = '';
    var toastRange = '';

    if (drag.kind === 'extra') {
      /* --- CASE 1 & 2: Dragging an Extra card (Teacher / Drill / Vocab / Break) --- */
      var dragged = list.filter(function (x) { return x.id === drag.id; })[0];
      if (!dragged) return;
      var dDur = Math.max(5, Number(dragged.dur) || 15);

      if (tBid && !dropAfter && isCoreFamilyCard(target)) {
        /* Family-First Guard: place right after the Family block instead of overlapping it */
        dragged.startMin = rng.end + 5;
      } else if (dropAfter) {
        dragged.startMin = rng.end + 10;
      } else {
        dragged.startMin = rng.start;
        if (tExtraId) {
          var tEx = list.filter(function (x) { return x.id === tExtraId; })[0];
          if (tEx) tEx.startMin = Math.max(Number(tEx.startMin) || 0, dragged.startMin + dDur + 10);
        } else if (tBid) {
          _v21BatchingRender = true;
          try { setCoreCardStartTime(tBid, dragged.startMin + dDur + 10); }
          finally { _v21BatchingRender = false; }
        }
      }
      dragged.pinned = true;
      reflowExtraBlocks(dayId, dragged.id, 10);
      toastTitle = dragged.title;
      toastRange = m2hm(dragged.startMin) + '–' + m2hm(dragged.startMin + dDur);
    } else {
      /* --- CASE 3 & 4: Dragging a Core card (e.g. Boys Bedtime) onto Extra OR Core --- */
      var dragCard = drag.cardEl;
      var dragSel = findCoreOrderSelect(dragCard);
      var newCoreIdx = -1;

      if (dragSel) {
        if (tBid) {
          var tSel = findCoreOrderSelect(target);
          if (tSel) {
            var fromIdx = dragSel.selectedIndex;
            var toIdx = tSel.selectedIndex;
            if (fromIdx < toIdx) newCoreIdx = dropAfter ? toIdx : Math.max(0, toIdx - 1);
            else if (fromIdx > toIdx) newCoreIdx = dropAfter ? Math.min(dragSel.options.length - 1, toIdx + 1) : toIdx;
          }
        } else if (tExtraId && target.parentNode) {
          /* Dropping Core onto Extra: find first active Core card BELOW target in timeline */
          var siblings = Array.prototype.slice.call(target.parentNode.querySelectorAll('.sched-card'));
          var tDomIdx = siblings.indexOf(target);
          var nextCoreSel = null;
          for (var si = tDomIdx + 1; si < siblings.length; si++) {
            var cand = siblings[si];
            if (cand === dragCard || cand.classList.contains('v21-extra-card') || isCardSkippedCoreStub(cand)) continue;
            nextCoreSel = findCoreOrderSelect(cand);
            if (nextCoreSel) break;
          }
          if (nextCoreSel) {
            var nIdx = nextCoreSel.selectedIndex;
            newCoreIdx = (dragSel.selectedIndex < nIdx) ? Math.max(0, nIdx - 1) : nIdx;
          } else {
            newCoreIdx = dragSel.options.length - 1;
          }
        }
      }

      _v21BatchingRender = true;
      try {
        /* On Core -> Core drop, unpin old manual lock first so it flows naturally */
        if (tBid && isCoreCardNativelyPinned(dragCard)) {
          var pBtn = findCoreNativePinBtn(dragCard);
          if (pBtn) pBtn.click();
        }
        /* Move Core card to its new #1..#N slot using 03-app-views.js's native select */
        if (dragSel && newCoreIdx >= 0 && newCoreIdx < dragSel.options.length && newCoreIdx !== dragSel.selectedIndex) {
          dragSel.selectedIndex = newCoreIdx;
          dragSel.value = dragSel.options[newCoreIdx].value;
          dragSel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        /* On Core -> Extra drop, lock Core card to the Extra card's time slot & ripple Extras */
        if (tExtraId) {
          var desiredStart = dropAfter ? (rng.end + 10) : rng.start;
          setCoreCardStartTime(drag.id, desiredStart);
          var cEnd = desiredStart + drag.dur;
          if (!dropAfter) {
            var hitExtra = list.filter(function (x) { return x.id === tExtraId; })[0];
            if (hitExtra) hitExtra.startMin = Math.max(Number(hitExtra.startMin) || 0, cEnd + 10);
          }
          var otherCores = Array.prototype.slice.call(document.querySelectorAll('.sched-card:not(.v21-extra-card)')).filter(function (c) {
            return c !== dragCard;
          });
          var fWins = collectActiveFamilyWindows(otherCores);
          if (drag.isFamily) fWins.push({ s: desiredStart, e: cEnd });
          fWins.sort(function (a, b) { return a.s - b.s; });
          /* Shift any extra card overlapping the newly placed Core card */
          list.forEach(function (b) {
            if (!b || b.done || b.skipped) return;
            var bs = Number(b.startMin) || 0, bd = Math.max(5, Number(b.dur) || 15);
            if (bs < cEnd && (bs + bd) > desiredStart) {
              b.startMin = cEnd + 10;
            }
          });
          reflowExtraBlocks(dayId, !dropAfter ? tExtraId : null, 10, fWins);
          toastRange = m2hm(desiredStart) + '–' + m2hm(cEnd);
        }
      } finally {
        _v21BatchingRender = false;
      }

      var titleNode = dragCard && dragCard.querySelector('.font-extrabold.text-slate-900, h4, strong');
      toastTitle = (titleNode && titleNode.textContent.trim()) || 'Schedule Card';
    }

    TELC.saveState(true);
    TELC.renderMain();
    TELC.showToast(
      '↕️ Card Reordered',
      toastRange ? (toastTitle + ' → ' + toastRange) : (toastTitle + ' moved to new position.'),
      false
    );
  }, true);

  /* Intercept legacy Break Composer confirmation & Core Move-to-Now reflow */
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
        TELC.v19AddScheduleBlock({ kind: 'break', badge: 'BREAK', icon: '☕', title: nm + ' (' + dur + 'm)', sub: 'Added via Break Composer', dur: dur });
      }, 30);
    } else if (act === 'sched-shift-now') {
      var movedBid = btn.getAttribute('data-bid') || '';
      if (movedBid) {
        setTimeout(function () {
          var movedCard = document.querySelector('.sched-card[data-bid="' + movedBid + '"]');
          var mr = parseCardRange(movedCard);
          var dayId = getDayId();
          if (mr && dayId) {
            var changed = false;
            getDayExtras(dayId).forEach(function (b) {
              if (!b || b.done || b.skipped) return;
              var bs = Number(b.startMin) || 0, bd = Math.max(5, Number(b.dur) || 15);
              if (bs < mr.end && (bs + bd) > mr.start) {
                b.startMin = mr.end + 10;
                changed = true;
              }
            });
            if (changed) {
              reflowExtraBlocks(dayId, null, 10);
              TELC.saveState(true);
              TELC.renderMain();
            }
          }
        }, 20);
      }
    }
  });

  /* Synchronous Global Scroll-Lock wrapper around TELC.renderMain() */
  var _prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    if (_v21BatchingRender) return;
    var onCommand = Boolean(TELC.state && TELC.state.activeTab === 'command');
    var mainEl = onCommand ? (document.getElementById('app-main') || document.querySelector('main')) : null;
    var prevScrollY = onCommand ? (window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0) : 0;
    var prevMinH = '';
    if (mainEl && prevScrollY > 24) {
      prevMinH = mainEl.style.minHeight || '';
      mainEl.style.minHeight = Math.max(mainEl.offsetHeight || 0, prevScrollY + 450) + 'px';
    }

    _prevRenderMain();
    try { renderUnifiedV21(); } catch (err) { console.warn('[v21.9]', err); }

    if (onCommand && prevScrollY > 24) {
      var snapBack = function () {
        try { window.scrollTo({ top: prevScrollY, left: 0, behavior: 'instant' }); }
        catch (e) { window.scrollTo(0, prevScrollY); }
      };
      snapBack();
      requestAnimationFrame(function () {
        snapBack();
        if (mainEl) mainEl.style.minHeight = prevMinH;
      });
    }
  };

  /* Initial mount checks covering immediate boot + delayed hydration */
  try { attachMainSafetyObserver(); renderUnifiedV21(); } catch (e) {}
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      try { attachMainSafetyObserver(); renderUnifiedV21(); } catch (e) {}
    });
  }
  setTimeout(function () { try { attachMainSafetyObserver(); renderUnifiedV21(); } catch (e) {} }, 120);
})();
