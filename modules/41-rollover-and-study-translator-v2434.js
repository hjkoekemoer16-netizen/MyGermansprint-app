/* =====================================================================
   MODULE 41 (Standfest v24.3.4): UNIFIED ZERO-DUPLICATE SCHEDULE ROLLOVER,
   HARD-ANCHOR OVERRIDE ENGINE, PINNED 5-COLOR STUDY LEGEND & FLOATING
   GERMAN <-> ENGLISH QUICK STUDY TRANSLATOR (OFFLINE LEXICON + FAST AI)
   - 100% Strict-CSP Compliant (0 inline handlers, 0 eval, 0 alert/confirm)
   ===================================================================== */
/* __V2434_ROLLOVER_LEGEND_AND_TRANSLATOR__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2434RolloverAndTranslator) return;
  TELC._v2434RolloverAndTranslator = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  var STUDY_MOD_META = {
    teachermode: { title: '👩‍🏫 AI Teacher Lesson', dur: 25 },
    roadmap:     { title: '🗺️ Roadmap & Mind Maps', dur: 20 },
    mockexams:   { title: '🏛️ CEFR Mock Exam', dur: 30 },
    vgm:         { title: '📘 Visual Grammar Maps (120)', dur: 20 },
    grammar:     { title: '⚡ Daily AI Grammar', dur: 20 },
    verbs:       { title: '🔥 Verb Mastery', dur: 20 },
    sentbuilder: { title: '🧱 Sentence Builder', dur: 20 },
    vocab:       { title: '🎨 Visual Anki Vocab', dur: 15 },
    lessons:     { title: '🧩 SB Signal Lessons', dur: 20 },
    cloze:       { title: '🧪 Exam Cloze Sim', dur: 20 },
    drills:      { title: '🛠️ 7 Repair Cards', dur: 20 },
    write:       { title: '✍️ 25m Exam Brief', dur: 25 },
    oral:        { title: '🎙️ Oral & Speaking Studio', dur: 25 },
    corrections: { title: '🔧 Corrections Vault Re-Drill', dur: 15 }
  };

  function getTodayIso() {
    return (TELC.kit && TELC.kit.time && TELC.kit.time.todayIso)
      ? TELC.kit.time.todayIso()
      : new Date().toISOString().slice(0, 10);
  }

  function getSelectedDayId() {
    return (TELC.state && TELC.state.selectedDayId) || getTodayIso();
  }

  function hm2m(hm) {
    if (TELC.kit && TELC.kit.time && TELC.kit.time.hm2m) return TELC.kit.time.hm2m(hm);
    var p = String(hm || '06:30').split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }

  function m2hm(m) {
    if (TELC.kit && TELC.kit.time && TELC.kit.time.m2hm) return TELC.kit.time.m2hm(m);
    var n = ((Math.round(Number(m) || 0) % 1440) + 1440) % 1440;
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }

  function snapNowMin() {
    if (TELC.kit && TELC.kit.time && TELC.kit.time.snapNowMin) return TELC.kit.time.snapNowMin();
    var d = new Date();
    return Math.round((d.getHours() * 60 + d.getMinutes()) / 5) * 5;
  }

  function baseBlockId(bid) {
    return String(bid || '').replace(/__part\d+$/, '');
  }

  function ensureDayOverrides(dayId) {
    var st = TELC.state;
    st.dayBlockOverrides = st.dayBlockOverrides || {};
    st.dayBlockOverrides[dayId] = st.dayBlockOverrides[dayId] || {};
    return st.dayBlockOverrides[dayId];
  }

  /* Extract specific Study sub-module linked to a schedule block */
  function extractBlockStudyMod(b) {
    if (!b) return '';
    var bid = baseBlockId(b.id);
    var mRoll = /^rollover_study_([a-z0-9_-]+)$/i.exec(bid);
    if (mRoll) return mRoll[1];
    if (b.rolloverMod) return String(b.rolloverMod);
    if (b.targetTab && STUDY_MOD_META[b.targetTab]) return b.targetTab;
    if (b.studySub && STUDY_MOD_META[b.studySub]) return b.studySub;
    if (Array.isArray(b.links)) {
      for (var i = 0; i < b.links.length; i++) {
        var lk = b.links[i];
        if (lk && lk.tab === 'study' && lk.sub && STUDY_MOD_META[lk.sub]) return lk.sub;
      }
    }
    if (bid === 'study_vocab') return 'vocab';
    if (bid === 'study_out1') return 'write';
    if (bid === 'study_out2') return 'oral';
    return '';
  }

  /* =====================================================================
     1. UNIFIED ZERO-DUPLICATE ROLLOVER, SAFE SKIP & HARD-ANCHOR OVERRIDE
     ===================================================================== */
  var _pendingAnchorOverride = null; /* { bid, dayId, block, conflicts, nowMin, dur } */
  var _pendingAutoPartial = null;    /* { label, blockId, studyMod, pillarTab, dayId, remMin } */

  function isHardAnchorBlock(b) {
    if (!b) return false;
    var bid = baseBlockId(b.id);
    if (/^(?:study_|bonus_|rollover_)/i.test(bid)) return false;
    if (b.isAnchorOverride) return false;
    if (b.isHardAnchor || b.hard || b.fixed || b.locked) return true;
    if (b.kind === 'anchor' || b.kind === 'work' || b.kind === 'commute' || b.kind === 'meal' || b.kind === 'family' || b.kind === 'faith') return true;
    if (b.pillar === 'work' || b.pillar === 'family' || b.pillar === 'faith') return true;
    return /^(?:work|train|commute|lunch|dinner|fam_|faith_|church|pickup|kita|school|sleep|bed|appt|gcal)/i.test(bid);
  }

  /* Canonical deduplication signature for deferred / overrun / rollover items */
  function canonicalRolloverSig(b) {
    if (!b) return '';
    var bid = baseBlockId(b.id);
    var mod = extractBlockStudyMod(b);
    if (mod && (bid.indexOf('rollover_study_') === 0 || b.isRolloverPartial || bid === 'study_vocab' || bid === 'study_out1' || bid === 'study_out2')) {
      return 'mod::' + mod;
    }
    return 'blk::' + bid;
  }

  /* Post-process DaySolver output:
     1) Enforce `ov.forceDoNow` blocks into activeBlocks even past 18:15 cutoff / inside anchors!
     2) Strictly deduplicate `deferredBlocks` by canonical signature (`baseBlockId` / `studyMod`). */
  function postProcessSolvedSchedule(dayObj, solved) {
    if (!solved || typeof solved !== 'object' || !TELC.state) return solved;
    var dayId = (dayObj && dayObj.id) || getSelectedDayId();
    var ovMap = (TELC.state.dayBlockOverrides && TELC.state.dayBlockOverrides[dayId]) || {};
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};

    var rawDef = Array.isArray(solved.deferredBlocks) ? solved.deferredBlocks : [];
    var actList = Array.isArray(solved.activeBlocks) ? solved.activeBlocks.slice() : [];
    var allList = Array.isArray(solved.blocks) ? solved.blocks.slice() : [];

    /* Step A: Rescue any `ov.forceDoNow === true` blocks out of deferred/skipped into active schedule at `forceStartHm` */
    var forcedIds = {};
    Object.keys(ovMap).forEach(function (rawBid) {
      var bid = baseBlockId(rawBid);
      var ov = ovMap[rawBid];
      if (!ov || !ov.forceDoNow || ov.skipped || doneMap[bid]) return;
      forcedIds[bid] = ov;
    });

    if (Object.keys(forcedIds).length) {
      var keptDef = [];
      rawDef.forEach(function (db) {
        var bid = baseBlockId(db && db.id);
        if (forcedIds[bid]) {
          /* Promote straight into activeBlocks if not already active */
          if (!actList.some(function (ab) { return baseBlockId(ab.id) === bid; })) {
            var fov = forcedIds[bid];
            var sMin = hm2m(fov.forceStartHm || m2hm(snapNowMin()));
            var dur = Math.max(5, Number(fov.dur || db.dur) || 25);
            var eMin = sMin + dur;
            var promoted = Object.assign({}, db, {
              id: bid,
              startMin: sMin,
              endMin: eMin,
              startHm: m2hm(sMin),
              endHm: m2hm(eMin),
              dur: dur,
              isNow: true,
              isDeferred: false,
              deferred: false,
              isAnchorOverride: true
            });
            actList.push(promoted);
            if (!allList.some(function (xb) { return baseBlockId(xb.id) === bid; })) {
              allList.push(promoted);
            }
          }
        } else {
          keptDef.push(db);
        }
      });
      rawDef = keptDef;

      /* Also check bonus blocks with forceDoNow in case DaySolver dropped them past 18:15 */
      var bonusArr = (TELC.state.dayBonusBlocks && TELC.state.dayBonusBlocks[dayId]) || [];
      bonusArr.forEach(function (bb) {
        if (!bb || !bb.id) return;
        var bid = baseBlockId(bb.id);
        var fov = forcedIds[bid];
        if (!fov || actList.some(function (ab) { return baseBlockId(ab.id) === bid; })) return;
        var sMin = hm2m(fov.forceStartHm || m2hm(snapNowMin()));
        var dur = Math.max(5, Number(fov.dur || bb.dur) || 20);
        var promotedB = {
          id: bid,
          kind: bb.kind || 'drill',
          pillar: 'study',
          title: bb.title || '⚡ Catch-Back Focus',
          sub: (bb.sub || '⚡ Anchor Override Active'),
          dur: dur,
          startMin: sMin,
          endMin: sMin + dur,
          startHm: m2hm(sMin),
          endHm: m2hm(sMin + dur),
          targetTab: bb.targetTab || '',
          targetUnitId: bb.targetUnitId || '',
          links: bb.targetTab ? [{ tab: 'study', sub: bb.targetTab, uid: bb.targetUnitId || '', lbl: '▶ Open Study →' }] : [],
          isNow: true,
          isAnchorOverride: true
        };
        actList.push(promotedB);
        allList.push(promotedB);
      });

      actList.sort(function (a, b) { return (Number(a.startMin) || 0) - (Number(b.startMin) || 0); });
      allList.sort(function (a, b) { return (Number(a.startMin) || 0) - (Number(b.startMin) || 0); });
      solved.activeBlocks = actList;
      solved.blocks = allList;
    }

    /* Step B: Also ensure any `rollover_study_<mod>` bonus block with `manualOverrun` is present in rawDef */
    var bonusList = (TELC.state.dayBonusBlocks && TELC.state.dayBonusBlocks[dayId]) || [];
    bonusList.forEach(function (bb) {
      if (!bb || !bb.id) return;
      var bid = baseBlockId(bb.id);
      var ov = ovMap[bid];
      if (!ov || !ov.manualOverrun || ov.skipped || ov.forceDoNow || doneMap[bid]) return;
      var existsInDef = rawDef.some(function (d) { return baseBlockId(d.id) === bid; });
      if (!existsInDef) {
        rawDef.push({
          id: bid,
          kind: bb.kind || 'drill',
          pillar: 'study',
          title: bb.title || 'Study Partial Catch-Back',
          sub: ov.rolloverSource || bb.sub || 'Partial Close in Study Hub',
          dur: Math.max(5, Number(ov.dur || bb.dur) || 15),
          targetTab: bb.targetTab || '',
          targetUnitId: bb.targetUnitId || '',
          rolloverMod: bb.rolloverMod || bb.targetTab || '',
          isRolloverPartial: true,
          links: bb.targetTab ? [{ tab: 'study', sub: bb.targetTab, uid: bb.targetUnitId || '', lbl: '▶ Resume →' }] : []
        });
      }
    });

    /* Step C: Strict Canonical Zero-Duplicate Deduplication on `deferredBlocks` */
    var activeCanonSet = {};
    actList.forEach(function (ab) {
      activeCanonSet['blk::' + baseBlockId(ab.id)] = true;
    });

    var deduped = [];
    var bySig = {};
    var byBaseId = {};

    rawDef.forEach(function (item) {
      if (!item || !item.id) return;
      var cleanId = baseBlockId(item.id);
      var ov = ovMap[cleanId] || {};
      if (doneMap[cleanId] || ov.skipped || ov.forceDoNow) return;
      /* Never list a `__part2` fragment in Rollover if its base block is already active & overridden, or coalesce parts! */
      if (activeCanonSet['blk::' + cleanId] && item.id === cleanId) return;

      var sig = canonicalRolloverSig(item);
      var clone = Object.assign({}, item, {
        id: cleanId,
        dur: Math.max(5, Number(ov.dur || item.dur) || 15),
        rolloverSource: ov.rolloverSource || item.rolloverSource || (ov.manualOverrun ? 'Staged in Rollover' : 'Schedule Overrun')
      });

      var prev = byBaseId[cleanId] || (sig ? bySig[sig] : null);
      if (!prev) {
        byBaseId[cleanId] = clone;
        if (sig) bySig[sig] = clone;
        deduped.push(clone);
      } else {
        /* Merge in-place: prefer real schedule block ID over synthetic `rollover_study_*`, keep updated duration & source */
        if (prev.id.indexOf('rollover_study_') === 0 && cleanId.indexOf('rollover_study_') !== 0) {
          prev.id = cleanId;
        }
        if (item.id !== cleanId && /__part\d+$/.test(item.id)) {
          /* Sum split part2 remainder into canonical card */
          prev.dur = Math.min(120, (Number(prev.dur) || 0) + (Number(item.dur) || 0));
        } else if (ov.dur) {
          prev.dur = Math.max(5, Number(ov.dur));
        }
        if (ov.rolloverSource) prev.rolloverSource = ov.rolloverSource;
      }
    });

    solved.deferredBlocks = deduped;
    return solved;
  }

  function installDaySolverRolloverHooks() {
    if (!TELC.DaySolver || TELC.DaySolver._v2434Wrapped) return;
    TELC.DaySolver._v2434Wrapped = true;

    var _origSolve = TELC.DaySolver.solve;
    if (typeof _origSolve === 'function') {
      TELC.DaySolver.solve = function (dayObj) {
        var res = _origSolve.apply(TELC.DaySolver, arguments);
        return postProcessSolvedSchedule(dayObj, res);
      };
    }
    var _origLast = TELC.DaySolver.getLastSolved;
    if (typeof _origLast === 'function') {
      TELC.DaySolver.getLastSolved = function (dayId) {
        var res = _origLast.apply(TELC.DaySolver, arguments);
        return res ? postProcessSolvedSchedule({ id: dayId }, res) : res;
      };
    }
  }
  installDaySolverRolloverHooks();

  /* Stage or upsert a Study Hub Partial Close into today's Rollover Queue (0 duplicates!) */
  function stageStudyPartialToRollover(mod, opts) {
    if (!TELC.state || !mod) return null;
    opts = opts || {};
    var dayObj = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: getSelectedDayId() };
    var dayId = dayObj.id || getSelectedDayId();
    var ovDay = ensureDayOverrides(dayId);
    var doneMap = (TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};
    var meta = STUDY_MOD_META[mod] || { title: '🇩🇪 Study: ' + mod, dur: 20 };
    var remMin = Math.max(5, Math.min(90, Number(opts.remMin) || 15));
    var sourceLbl = opts.source || 'Partial Close in Study Hub';

    /* 1. Check if an active or deferred block on today's schedule already maps to `mod` */
    var matchedBid = '';
    if (TELC.DaySolver && typeof TELC.DaySolver.solve === 'function') {
      var solved = TELC.DaySolver.solve(dayObj);
      var pool = [].concat((solved && solved.activeBlocks) || [], (solved && solved.deferredBlocks) || []);
      for (var i = 0; i < pool.length; i++) {
        var b = pool[i];
        var bid = baseBlockId(b && b.id);
        if (!bid || doneMap[bid]) continue;
        if (extractBlockStudyMod(b) === mod) {
          matchedBid = bid;
          if (!opts.remMin && b.dur) {
            var lg = (TELC.StudyTelemetry && TELC.StudyTelemetry.ensureDayLog) ? TELC.StudyTelemetry.ensureDayLog(dayId) : null;
            var spent = (lg && lg.minByMod && Number(lg.minByMod[mod])) || 0;
            remMin = Math.max(10, Math.min(Number(b.dur) || 25, (Number(b.dur) || 25) - spent));
          }
          break;
        }
      }
    }

    if (matchedBid) {
      var ov = ovDay[matchedBid] = ovDay[matchedBid] || {};
      ov.manualOverrun = true;
      delete ov.skipped;
      delete ov.forceDoNow;
      delete ov.forceStartHm;
      delete ov.startHm;
      ov.dur = remMin;
      ov.rolloverSource = sourceLbl;
    } else {
      /* 2. Upsert canonical `rollover_study_<mod>` bonus block (never creates a second copy!) */
      var canonBid = 'rollover_study_' + mod;
      TELC.state.dayBonusBlocks = TELC.state.dayBonusBlocks || {};
      var arr = TELC.state.dayBonusBlocks[dayId] = Array.isArray(TELC.state.dayBonusBlocks[dayId]) ? TELC.state.dayBonusBlocks[dayId] : [];
      var existing = arr.filter(function (x) { return x && baseBlockId(x.id) === canonBid; })[0];
      if (existing) {
        existing.dur = remMin;
        existing.title = meta.title + ' (Remaining Partial)';
        existing.sub = sourceLbl;
        existing.targetTab = mod;
        existing.rolloverMod = mod;
      } else {
        arr.push({
          id: canonBid,
          kind: 'drill',
          title: meta.title + ' (Remaining Partial)',
          sub: sourceLbl,
          dur: remMin,
          targetTab: mod,
          rolloverMod: mod,
          isRolloverPartial: true
        });
      }
      var bov = ovDay[canonBid] = ovDay[canonBid] || {};
      bov.manualOverrun = true;
      delete bov.skipped;
      delete bov.forceDoNow;
      bov.dur = remMin;
      bov.rolloverSource = sourceLbl;
      matchedBid = canonBid;
    }

    TELC.saveState(true);
    if (!opts.silent) {
      TELC.showToast(
        '🔄 Staged in Today\'s Rollover Queue',
        meta.title + ' (' + remMin + 'm remaining) is ready in Daily Command → Rollover.',
        false
      );
    }
    return matchedBid;
  }

  function clearResolvedStudyRollover(mod) {
    if (!TELC.state || !mod) return;
    var dayId = getSelectedDayId();
    var canonBid = 'rollover_study_' + mod;
    var ovDay = (TELC.state.dayBlockOverrides && TELC.state.dayBlockOverrides[dayId]) || {};
    if (ovDay[canonBid]) {
      delete ovDay[canonBid].manualOverrun;
      delete ovDay[canonBid].forceDoNow;
    }
    if (TELC.state.dayBonusBlocks && Array.isArray(TELC.state.dayBonusBlocks[dayId])) {
      TELC.state.dayBonusBlocks[dayId] = TELC.state.dayBonusBlocks[dayId].filter(function (x) {
        return !x || baseBlockId(x.id) !== canonBid;
      });
    }
  }

  /* Non-blocking Modal A: Auto-Partial Close -> "Move Remaining Work to Schedule Rollover?" (`Q1A`) */
  function ensureModalHost(id) {
    var el = document.getElementById(id);
    if (el) return el;
    if (!document.body) return null;
    el = document.createElement('div');
    el.id = id;
    el.className = 'hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-3 flex items-center justify-center no-print';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    document.body.appendChild(el);
    return el;
  }

  function closeAutoPartialModal() {
    var el = document.getElementById('sf-autopartial-rollover-modal');
    if (el) { el.classList.add('hidden'); el.innerHTML = ''; }
    _pendingAutoPartial = null;
  }

  function promptAutoPartialRollover(snap) {
    var ctx = snap || {};
    var dayId = ctx.dayId || getSelectedDayId();
    var mod = ctx.studyMod || (TELC.state && TELC.state.activeTab === 'study' ? TELC.state.studySubTab : '');
    var bid = baseBlockId(ctx.blockId || '');
    var lbl = ctx.label || (mod && STUDY_MOD_META[mod] && STUDY_MOD_META[mod].title) || 'Active Task';
    var remMin = Math.max(10, Math.min(45, Number(ctx.remMin) || 15));

    _pendingAutoPartial = {
      label: lbl,
      blockId: bid,
      studyMod: mod,
      pillarTab: ctx.pillarTab || '',
      dayId: dayId,
      remMin: remMin
    };

    var host = ensureModalHost('sf-autopartial-rollover-modal');
    if (!host) return;
    host.classList.remove('hidden');
    renderAutoPartialModalInner(host);
  }

  function renderAutoPartialModalInner(host) {
    if (!host || !_pendingAutoPartial) return;
    var p = _pendingAutoPartial;
    host.innerHTML =
      '<div class="bg-white border-2 border-amber-400 rounded-2xl shadow-2xl max-w-md w-full p-4 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">⏳ PARTIAL CLOSE → SCHEDULE ROLLOVER</span>' +
          '<button type="button" data-act="v2434-ap-skip" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-slate-900">Move Remaining Work to Rollover?</h3>' +
          '<p class="text-slate-600 mt-1 leading-relaxed"><strong>' + esc(p.label) + '</strong> closed as Partial. Stage the unfinished portion in today&rsquo;s <strong>Rollover Queue</strong> so you can catch it back anytime (even ignoring anchors)?</p>' +
        '</div>' +
        '<div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">' +
          '<span class="font-bold text-slate-700">Remaining Catch-Back Time:</span>' +
          '<div class="flex gap-1">' +
            [10, 15, 25, 35].map(function (m) {
              return '<button type="button" data-act="v2434-ap-dur" data-min="' + m + '" class="' + (p.remMin === m ? 'bp' : 'bg') + ' !py-1 !px-2 !text-[11px]">' + m + 'm</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="space-y-2 pt-1">' +
          '<button type="button" data-act="v2434-ap-confirm" class="bp w-full !py-2.5 flex items-center justify-between">' +
            '<span>📥 Yes — Move Remaining ' + p.remMin + 'm to Rollover</span>' +
            '<span class="tg bg-white/20 text-white">0 Duplicates</span>' +
          '</button>' +
          '<button type="button" data-act="v2434-ap-skip" class="bg w-full !py-2 text-center font-bold">' +
            'Keep as Logged Partial Only (Don&rsquo;t Add to Rollover)' +
          '</button>' +
        '</div>' +
      '</div>';
  }

  /* Resolve block object & detect Hard-Anchor conflicts for "⚡ Do Now (Ignore Anchors)" (`Q3A`) */
  function resolveBlockForRollover(bid, dayId) {
    var cleanId = baseBlockId(bid);
    var dObj = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: dayId };
    if (dObj.id !== dayId && TELC._coreRef && Array.isArray(TELC._coreRef.days)) {
      dObj = TELC._coreRef.days.filter(function (x) { return x.id === dayId; })[0] || { id: dayId };
    }
    var solved = (TELC.DaySolver && TELC.DaySolver.solve) ? TELC.DaySolver.solve(dObj) : null;
    var found = null;
    if (solved) {
      var all = [].concat(solved.deferredBlocks || [], solved.activeBlocks || [], solved.blocks || [], solved.skippedBlocks || []);
      for (var i = 0; i < all.length; i++) {
        if (all[i] && baseBlockId(all[i].id) === cleanId) {
          found = all[i];
          break;
        }
      }
    }
    if (!found && TELC.state && TELC.state.dayBonusBlocks && Array.isArray(TELC.state.dayBonusBlocks[dayId])) {
      found = TELC.state.dayBonusBlocks[dayId].filter(function (x) { return x && baseBlockId(x.id) === cleanId; })[0] || null;
    }
    return { block: found, solved: solved, dayObj: dObj };
  }

  function detectOverlappingHardAnchors(solved, targetBid, startMin, durMin) {
    var conflicts = [];
    var endMin = startMin + durMin;
    var seenTitle = {};
    var cleanTarget = baseBlockId(targetBid);
    var dayId = getSelectedDayId();
    var doneMap = (TELC.state && TELC.state.dayBlocksDone && TELC.state.dayBlocksDone[dayId]) || {};

    var blocks = (solved && (solved.activeBlocks || solved.blocks)) || [];
    blocks.forEach(function (b) {
      if (!b || !b.id) return;
      var bid = baseBlockId(b.id);
      if (bid === cleanTarget || doneMap[bid] || b.skipped) return;
      if (!isHardAnchorBlock(b)) return;
      var bS = typeof b.startMin === 'number' ? b.startMin : hm2m(b.startHm || '00:00');
      var bE = typeof b.endMin === 'number' ? b.endMin : (bS + (Number(b.dur) || 30));
      if (bS < endMin && bE > startMin) {
        var key = (b.title || bid);
        if (!seenTitle[key]) {
          seenTitle[key] = true;
          conflicts.push({
            id: bid,
            time: (b.startHm || m2hm(bS)) + '–' + (b.endHm || m2hm(bE)),
            title: b.title || 'Protected Anchor'
          });
        }
      }
    });

    /* Also check 18:15 Evening Sanctuary cutoff wall if running past studyCutoffHm */
    var cutoffHm = (solved && solved.meta && solved.meta.studyCutoffHm) || '18:15';
    var cutoffMin = hm2m(cutoffHm);
    if (endMin > cutoffMin && !conflicts.length) {
      conflicts.push({
        id: 'evening_sanctuary_cutoff',
        time: cutoffHm + '–21:30',
        title: 'Family Dinner, 20:00 Devo & Evening Sanctuary (' + cutoffHm + ' Cutoff)'
      });
    }
    return conflicts;
  }

  function closeHardAnchorModal() {
    var el = document.getElementById('sf-hard-anchor-modal');
    if (el) { el.classList.add('hidden'); el.innerHTML = ''; }
    _pendingAnchorOverride = null;
  }

  function executeDoNowOverride(ctx) {
    if (!ctx || !TELC.state) return;
    var dayId = ctx.dayId || getSelectedDayId();
    var cleanId = baseBlockId(ctx.bid);
    var ovDay = ensureDayOverrides(dayId);
    var ov = ovDay[cleanId] = ovDay[cleanId] || {};

    /* Clear overrun/skip flags and pin block immediately to Now (bypassing cutoffs & anchors!) */
    delete ov.manualOverrun;
    delete ov.skipped;
    ov.forceDoNow = true;
    ov.forceStartHm = m2hm(ctx.nowMin);
    ov.startHm = ov.forceStartHm;
    ov.dur = ctx.dur;

    /* Determine destination tab / sub-tab (`Q3A`: jump straight into task & start Focus Timer!) */
    var b = ctx.block || {};
    var mod = extractBlockStudyMod(b);
    var lk = (Array.isArray(b.links) && b.links[0]) || null;
    var destTab = (lk && lk.tab) || (mod ? 'study' : (b.pillar && TELC.views && TELC.views[b.pillar] ? b.pillar : 'command'));
    var destSub = (lk && lk.sub) || mod || '';
    var destUid = (lk && lk.uid) || b.targetUnitId || '';

    if (destTab && TELC.views && TELC.views[destTab]) {
      TELC.state.activeTab = destTab;
      TELC.state.lastPrimaryTab = destTab;
      if (destTab === 'study' && destSub) {
        TELC.state.studySubTab = destSub;
        if (destSub === 'teachermode' && destUid) {
          TELC.state.tmActiveUnitId = destUid;
          TELC.state.tmActiveView = 'lesson';
        }
      }
    }

    if (typeof TELC.autoStartTaskTimer === 'function') {
      TELC.autoStartTaskTimer({
        blockId: cleanId,
        studyMod: destTab === 'study' ? destSub : '',
        pillarTab: destTab,
        durMin: ctx.dur,
        label: (b && b.title) || 'Catch-Back Session'
      });
    }

    TELC.saveState(true);
    closeHardAnchorModal();
    TELC.renderMain();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    TELC.showToast(
      '⚡ Launched Now (Anchors Overridden)',
      ((b && b.title) || 'Task') + ' pinned at ' + ov.forceStartHm + ' • Focus Timer running!',
      false
    );
  }

  function requestDoNowIgnoreAnchors(bid, optDayId) {
    if (!bid || !TELC.state) return;
    var dayId = optDayId || getSelectedDayId();
    var cleanId = baseBlockId(bid);
    var res = resolveBlockForRollover(cleanId, dayId);
    var blk = res.block || { id: cleanId, title: 'Rolled-Over Task', dur: 25 };
    var ovDay = ensureDayOverrides(dayId);
    var dur = Math.max(5, Number((ovDay[cleanId] && ovDay[cleanId].dur) || blk.dur) || 25);
    var nowM = snapNowMin();

    var conflicts = detectOverlappingHardAnchors(res.solved, cleanId, nowM, dur);
    var ctx = { bid: cleanId, dayId: dayId, block: blk, conflicts: conflicts, nowMin: nowM, dur: dur };

    if (!conflicts.length) {
      executeDoNowOverride(ctx);
      return;
    }

    /* Open non-blocking Hard-Anchor Conflict Confirmation Modal (`Q3A`) */
    _pendingAnchorOverride = ctx;
    var host = ensureModalHost('sf-hard-anchor-modal');
    if (!host) { executeDoNowOverride(ctx); return; }
    host.classList.remove('hidden');
    host.innerHTML =
      '<div class="bg-white border-2 border-rose-500 rounded-2xl shadow-2xl max-w-md w-full p-4 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">⚠️ HARD ANCHOR CONFLICT DETECTED</span>' +
          '<button type="button" data-act="v2434-ha-cancel" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-slate-900">Override Protected Hard Anchor Now?</h3>' +
          '<p class="text-slate-600 mt-1 leading-relaxed">Starting <strong>' + esc(blk.title || cleanId) + ' (' + dur + 'm)</strong> at <strong>' + esc(m2hm(nowM)) + '</strong> overlaps the following protected anchor' + (conflicts.length > 1 ? 's' : '') + ':</p>' +
        '</div>' +
        '<div class="space-y-1.5">' +
          conflicts.map(function (c) {
            return '<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 font-bold flex items-center gap-2">' +
              '<span>🔒</span><span>' + esc(c.time) + ' — ' + esc(c.title) + '</span>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="flex flex-col sm:flex-row gap-2 pt-1">' +
          '<button type="button" data-act="v2434-ha-confirm" class="bp !bg-rose-600 hover:!bg-rose-700 flex-1 !py-2.5 font-extrabold">' +
            '⚡ Yes, Override Anchor &amp; Do Now' +
          '</button>' +
          '<button type="button" data-act="v2434-ha-cancel" class="bg !py-2.5 !px-3.5 font-bold">' +
            'Cancel (Keep Protected)' +
          '</button>' +
        '</div>' +
      '</div>';
  }

  /* Two-Stage Safe Skip (`Q2A`):
     Stage 1 (Active Card -> Rollover) | Stage 2 (Inside Rollover -> Permanently Skipped Today) */
  function handleTwoStageSkip(bid, dayId, forcePermanent) {
    if (!bid || !TELC.state) return;
    var dId = dayId || getSelectedDayId();
    var cleanId = baseBlockId(bid);
    var ovDay = ensureDayOverrides(dId);
    var ov = ovDay[cleanId] = ovDay[cleanId] || {};

    /* Stop active timer if it was running on this block */
    if (TELC.activeTimer && TELC.activeTimer.mode && baseBlockId(TELC.activeTimer.blockId) === cleanId) {
      TELC.activeTimer.running = false;
      TELC.activeTimer.mode = null;
      TELC.activeTimer.blockId = '';
      if (TELC.syncGlobalHeaderTimerDom) TELC.syncGlobalHeaderTimerDom();
    }

    if (!forcePermanent && !ov.manualOverrun) {
      /* Stage 1: Move active block into Rollover Queue first! */
      ov.manualOverrun = true;
      delete ov.skipped;
      delete ov.forceDoNow;
      delete ov.forceStartHm;
      delete ov.startHm;
      ov.rolloverSource = 'Skipped from Active Schedule';
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast(
        '🔄 Moved to Rollover Queue',
        'Time slot freed! Launch anytime via "⚡ Do Now (Ignore Anchors)", roll to Tomorrow, or press "Skip Today" inside Rollover.',
        false
      );
    } else {
      /* Stage 2: Permanent Skip for Today */
      ov.skipped = true;
      delete ov.manualOverrun;
      delete ov.forceDoNow;
      delete ov.forceStartHm;
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('⏭️ Skipped for Today', 'Removed from today\'s Rollover queue (restore anytime from Skipped blocks).', false);
    }
  }

  /* Enhance `#v221-deferred-tray` in Daily Command DOM so every Rollover card exposes
     `⚡ Do Now (Ignore Anchors)` and `Skip Today` with clean zero-duplicate badges */
  function enhanceRolloverTrayDom() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var tray = document.getElementById('v221-deferred-tray');
    if (!tray || tray.getAttribute('data-v2434-enhanced') === '1') return;
    tray.setAttribute('data-v2434-enhanced', '1');

    /* Upgrade tray heading text to make Rollover crystal-clear */
    var firstStrong = tray.querySelector('strong, .font-extrabold, .font-black');
    if (firstStrong && /overrun|deferred|pre-dinner|pre-18/i.test(firstStrong.textContent || '')) {
      firstStrong.textContent = '🔄 Rollover & Overrun Queue (Catch Back Anytime)';
    }

    /* Upgrade action buttons inside Rollover cards */
    Array.prototype.forEach.call(tray.querySelectorAll('button[data-act]'), function (btn) {
      var act = btn.getAttribute('data-act') || '';
      var bid = btn.getAttribute('data-bid') || btn.getAttribute('data-id') || '';
      if (!bid) {
        var card = btn.closest('[data-bid]');
        if (card) bid = card.getAttribute('data-bid') || '';
      }
      if (/def-now|do-now|fit-now|rescue-now/i.test(act) && bid) {
        btn.setAttribute('data-act', 'v2434-rollover-donow');
        btn.setAttribute('data-bid', baseBlockId(bid));
        btn.textContent = '⚡ Do Now (Ignore Anchors)';
        btn.className = 'ba !py-1 !px-2.5 !text-[11px] font-extrabold';
      } else if ((act === 'sched-skip' || /def-skip|dismiss/i.test(act)) && bid) {
        btn.setAttribute('data-act', 'v2434-rollover-skiptoday');
        btn.setAttribute('data-bid', baseBlockId(bid));
        btn.textContent = 'Skip Today';
      }
    });
  }

  /* Intercept legacy Skip, Manual Partial, and Rollover Do-Now actions seamlessly */
  function installRolloverActionBridges() {
    if (!TELC.actions) return;

    /* 1. Override `'sched-skip'` with Two-Stage Safe Skip (`Q2A`) */
    if (!TELC.actions['sched-skip'] || !TELC.actions['sched-skip']._v2434SafeSkip) {
      var _safeSkipFn = function (el) {
        var bid = (el && (el.getAttribute('data-bid') || el.getAttribute('data-id'))) || '';
        if (!bid && el && el.closest) {
          var c = el.closest('[data-bid]');
          if (c) bid = c.getAttribute('data-bid') || '';
        }
        var inTray = Boolean(el && el.closest && el.closest('#v221-deferred-tray'));
        handleTwoStageSkip(bid, getSelectedDayId(), inTray);
      };
      _safeSkipFn._v2434SafeSkip = true;
      TELC.actions['sched-skip'] = _safeSkipFn;
    }

    /* 2. Wrap `'st-mod-part'` so manual Partial Close in Study Hub immediately stages to Rollover (`Q1A`) */
    if (typeof TELC.actions['st-mod-part'] === 'function' && !TELC.actions['st-mod-part']._v2434Rollover) {
      var _origModPart = TELC.actions['st-mod-part'];
      var _wrappedModPart = function (el) {
        var mod = (el && el.getAttribute('data-mod')) || (TELC.state && TELC.state.studySubTab) || '';
        var res = _origModPart.apply(this, arguments);
        if (mod && TELC.StudyTelemetry && TELC.StudyTelemetry.ensureDayLog) {
          var dId = getSelectedDayId();
          var lg = TELC.StudyTelemetry.ensureDayLog(dId);
          if (lg && lg.partial && lg.partial[mod]) {
            stageStudyPartialToRollover(mod, { source: 'Manual Partial in Study Hub' });
          } else if (lg) {
            clearResolvedStudyRollover(mod);
            TELC.saveState(true);
          }
        }
        return res;
      };
      _wrappedModPart._v2434Rollover = true;
      TELC.actions['st-mod-part'] = _wrappedModPart;
    }

    /* 3. Route any existing deferred-tray "Do Now" / "Skip" actions through our Hard-Anchor & Safe-Skip engine */
    ['v221-def-now', 'v19-def-now', 'sched-def-now'].forEach(function (actName) {
      if (TELC.actions[actName] && !TELC.actions[actName]._v2434Hooked) {
        var fn = function (el) {
          var bid = (el && (el.getAttribute('data-bid') || el.getAttribute('data-id'))) || '';
          requestDoNowIgnoreAnchors(bid, getSelectedDayId());
        };
        fn._v2434Hooked = true;
        TELC.actions[actName] = fn;
      }
    });
    ['v221-def-skip', 'v19-def-skip'].forEach(function (actName) {
      if (TELC.actions[actName] && !TELC.actions[actName]._v2434Hooked) {
        var fn = function (el) {
          var bid = (el && (el.getAttribute('data-bid') || el.getAttribute('data-id'))) || '';
          handleTwoStageSkip(bid, getSelectedDayId(), true);
        };
        fn._v2434Hooked = true;
        TELC.actions[actName] = fn;
      }
    });
  }

  TELC.RolloverEngine = {
    stageStudyPartial: stageStudyPartialToRollover,
    clearResolvedModule: clearResolvedStudyRollover,
    promptAutoPartialRollover: promptAutoPartialRollover,
    requestDoNowIgnoreAnchors: requestDoNowIgnoreAnchors,
    handleTwoStageSkip: handleTwoStageSkip,
    postProcessSolvedSchedule: postProcessSolvedSchedule
  };

  /* =====================================================================
     2. PINNED STICKY 5-COLOR LEGEND IN GERMAN STUDY HUB (`Q5A`)
     ===================================================================== */
  TELC._v2434StickyLegendActive = true;
  var _legendCollapsedPhone = false;

  /* Suppress duplicate mid-page `TELC.renderLegend()` boxes across all 11 Study modules */
  if (typeof TELC.renderLegend === 'function' && !TELC.renderLegend._v2434Deduped) {
    var _origRenderLegend = TELC.renderLegend;
    var _dedupedLegend = function (forceInline) {
      if (!forceInline && TELC._v2434StickyLegendActive && TELC.state && TELC.state.activeTab === 'study') {
        return '';
      }
      return _origRenderLegend.apply(TELC, arguments);
    };
    _dedupedLegend._v2434Deduped = true;
    _dedupedLegend._raw = _origRenderLegend;
    TELC.renderLegend = _dedupedLegend;
  }

  function buildPinnedStudyLegendHtml() {
    var isPh = TELC.isPhone ? TELC.isPhone() : false;
    if (isPh && _legendCollapsedPhone) {
      return '<div id="sf-pinned-5color-row" class="sf-pinned-legend-row flex items-center justify-between gap-1.5">' +
        '<button type="button" data-act="v2434-tog-legend" class="text-[10.5px] font-extrabold text-slate-600 flex items-center gap-1">' +
          '<span>🎨 5-Color Code</span><span class="cm">der</span><span class="cf">die</span><span class="cn">das</span><span class="cp">Pl</span><span class="cy">Δ</span><span>▾</span>' +
        '</button>' +
        '<button type="button" data-act="tr41-toggle" class="sf-hdr-trans-btn">🇩🇪⇄🇬🇧 Translate</button>' +
      '</div>';
    }
    return '<div id="sf-pinned-5color-row" class="sf-pinned-legend-row flex flex-wrap items-center justify-between gap-1.5">' +
      '<div class="flex flex-wrap items-center gap-1 text-[10.5px] sm:text-[11px]">' +
        '<span class="font-extrabold text-slate-700 mr-0.5">5-Color:</span>' +
        '<span class="cm">der Masc</span>' +
        '<span class="cf">die Fem</span>' +
        '<span class="cn">das Neut</span>' +
        '<span class="cp">die Plur</span>' +
        '<span class="cy"><span class="dt dm"></span><span class="dt df"></span><span class="dt dn"></span>Changed (Case / Umlaut / -n / Verb)</span>' +
        (isPh ? '<button type="button" data-act="v2434-tog-legend" class="bg !py-0 !px-1.5 !text-[10px] ml-0.5" title="Compact 5-Color Row">▲</button>' : '') +
      '</div>' +
      '<button type="button" data-act="tr41-toggle" class="sf-hdr-trans-btn" title="Quick German <-> English Translator (Alt+T or highlight text)">🇩🇪⇄🇬🇧 Translate</button>' +
    '</div>';
  }

  function ensurePinnedLegendInStudyTopBar() {
    if (!TELC.state || TELC.state.activeTab !== 'study') return;
    var bar = document.getElementById('v2381-study-pulse-bar') || document.querySelector('#study-workspace .v240-top-hdr');
    if (!bar) return;
    var existing = document.getElementById('sf-pinned-5color-row');
    var html = buildPinnedStudyLegendHtml();
    if (existing && existing.parentNode === bar) {
      var tmp = document.createElement('div');
      tmp.innerHTML = html;
      if (tmp.firstElementChild) bar.replaceChild(tmp.firstElementChild, existing);
    } else {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      var wrap = document.createElement('div');
      wrap.innerHTML = html;
      if (wrap.firstElementChild) bar.appendChild(wrap.firstElementChild);
    }
  }

  /* =====================================================================
     3. FLOATING GERMAN <-> ENGLISH STUDY QUICK TRANSLATOR (`Q5A`)
        - 0ms Offline Lexicon (Built-in Core/VDE + 200 Anki Nouns + 69 Verbs)
        - Live Contextual Fast Gemini AI Translation + 1-Tap Save to Visual Anki
        - Highlight-to-Translate Chip + Bottom-Left Pill + Header Button + Alt+T
     ===================================================================== */
  var TRANS_LS_KEY = 'telc_study_translator_v1';

  /* Built-in 0ms Core Exam Connectors, Verbs & DIN VDE / Engineering Lexicon */
  var BUILTIN_DE_EN_LEXICON = {
    'spannungsfreiheit': { g: 'f', sg: 'Spannungsfreiheit', pl: 'no plural', en: 'absence of voltage / de-energized state', cefr: 'C1', tagged: '{f:die Spannungsfreiheit}', note: 'DIN VDE Rule #3: Vor Arbeitsbeginn die Spannungsfreiheit allpolig feststellen.', ex: 'Vor der Prüfung {y:muss} {f:die Spannungsfreiheit} {y:festgestellt werden}.', exEn: 'Before testing, the absence of voltage must be verified.' },
    'verteilerkasten': { g: 'm', sg: 'Verteilerkasten', pl: 'Verteilerkästen', en: 'distribution board / breaker panel', cefr: 'B2', tagged: '{m:der Verteilerkasten}', note: 'Plural takes Umlaut: die Verteilerkästen. Dativ: im Verteilerkasten.', ex: '{m:Der Schutzschalter} sitzt {y:im Verteilerkasten}.', exEn: 'The circuit breaker sits in the distribution board.' },
    'schaltschrank': { g: 'm', sg: 'Schaltschrank', pl: 'Schaltschränke', en: 'control cabinet / switchgear cabinet', cefr: 'B2', tagged: '{m:der Schaltschrank}', note: 'Plural: die Schaltschränke.', ex: 'Bevor er {y:den Schaltschrank} {y:öffnet}, prüft er {f:die Anlage}.', exEn: 'Before he opens the control cabinet, he checks the system.' },
    'schutzleiter': { g: 'm', sg: 'Schutzleiter', pl: 'Schutzleiter', en: 'protective earth (PE) conductor', cefr: 'B2', tagged: '{m:der Schutzleiter}', note: 'Green-yellow PE wire in DIN VDE 0100.', ex: '{m:Der grün-gelbe Schutzleiter} {y:wurde} durchgehend {y:geprüft}.', exEn: 'The green-yellow PE conductor was tested continuously.' },
    'prüfprotokoll': { g: 'n', sg: 'Prüfprotokoll', pl: 'Prüfprotokolle', en: 'test report / inspection protocol', cefr: 'B2', tagged: '{n:das Prüfprotokoll}', note: 'Plural: die Prüfprotokolle.', ex: '{y:Könnten} Sie mir {n:das aktuelle Prüfprotokoll} {y:zusenden}?', exEn: 'Could you send me the current inspection report?' },
    'feststellen': { g: 'x', sg: 'feststellen', pl: 'stellte fest • hat festgestellt', en: 'to verify / determine / ascertain / establish', cefr: 'B1', tagged: '{y:fest·stellen}', note: 'Separable verb: fest- jumps to the right bracket in main clauses.', ex: 'Wir {y:stellen} {m:den Fehler} sofort {y:fest}.', exEn: 'We determine the fault immediately.' },
    'freischalten': { g: 'x', sg: 'freischalten', pl: 'schaltete frei • hat freigeschaltet', en: 'to isolate / disconnect from power / unlock', cefr: 'B2', tagged: '{y:frei·schalten}', note: 'DIN VDE Rule #1: Allpolig freischalten.', ex: 'Zuerst {y:schalten} wir {m:den Stromkreis} komplett {y:frei}.', exEn: 'First we isolate the circuit completely.' },
    'verschieben': { g: 'x', sg: 'verschieben', pl: 'verschob • hat verschoben', en: 'to postpone / reschedule / move', cefr: 'B1', tagged: '{y:verschieben}', note: 'Inseparable (ver-): no ge- in Perfekt (hat verschoben). Pattern: verschieben auf + Akk.', ex: '{y:Könnten} wir {y:unseren Termin} auf Freitag {y:verschieben}?', exEn: 'Could we postpone our appointment to Friday?' },
    'bescheid sagen': { g: 'x', sg: 'Bescheid sagen', pl: 'sagte Bescheid • hat Bescheid gesagt', en: 'to let someone know / notify (+ Dativ)', cefr: 'A2', tagged: '{y:Bescheid sagen}', note: 'Takes Dativ person: Ich sage Ihnen rechtzeitig Bescheid.', ex: 'Bitte {y:sagen} Sie {y:mir} bis Donnerstag {y:Bescheid}.', exEn: 'Please let me know by Thursday.' },
    'deshalb': { g: 'x', sg: 'deshalb', pl: 'Connector Adverb (Pos 1)', en: 'therefore / that is why', cefr: 'A2', tagged: '{y:deshalb}', note: 'Occupies Position 1 -> conjugated verb follows IMMEDIATELY in Position 2!', ex: 'Unser Sohn ist krank. {y:Deshalb} {y:bleibe} ich heute zu Hause.', exEn: 'Our son is sick. Therefore I am staying home today.' },
    'obwohl': { g: 'x', sg: 'obwohl', pl: 'Subordinating Connector (Verb-End)', en: 'although / even though', cefr: 'B1', tagged: '{y:obwohl}', note: 'Kicks the conjugated verb to the very end of the Nebensatz.', ex: 'Er geht joggen, {y:obwohl} es stark {y:regnet}.', exEn: 'He goes jogging although it is raining heavily.' },
    'sodass': { g: 'x', sg: 'sodass', pl: 'Subordinating Result Connector (Verb-End)', en: 'so that / with the result that', cefr: 'B1', tagged: '{y:sodass}', note: 'Introduces a consequence (not a reason!) and sends the verb to the very end.', ex: '{f:Die Bahn} hatte Verspätung, {y:sodass} ich zu spät {y:ankam}.', exEn: 'The train was delayed, so that I arrived too late.' },
    'trotzdem': { g: 'x', sg: 'trotzdem', pl: 'Concessive Adverb (Pos 1)', en: 'nevertheless / anyway / despite that', cefr: 'B1', tagged: '{y:trotzdem}', note: 'Position 1 adverb -> conjugated verb follows immediately in Position 2!', ex: 'Es regnet stark; {y:trotzdem} {y:fahren} wir mit dem Rad.', exEn: 'It is raining heavily; nevertheless we ride by bike.' },
    'während': { g: 'x', sg: 'während', pl: 'Connector (Verb-End) / Prep (+ Genitiv)', en: 'while / whereas (clause) • during (+ Genitive)', cefr: 'B1', tagged: '{y:während}', note: 'As preposition takes Genitiv: während der Prüfung / während des Urlaubs.', ex: '{y:Während} {y:der Besprechung} mache ich mir Notizen.', exEn: 'During the meeting I take notes.' }
  };

  var trState = {
    open: false,
    query: '',
    busyAi: false,
    result: null,    /* { source:'lexicon'|'ai', dePlain, deTagged, en, note, ex, exEn, ankiWord, savedAnki } */
    history: [],     /* [{ q, en, dePlain }] */
    selText: '',
    selX: 0,
    selY: 0
  };

  try {
    var savedTr = window.localStorage ? window.localStorage.getItem(TRANS_LS_KEY) : null;
    if (savedTr) {
      var parsedTr = JSON.parse(savedTr);
      if (parsedTr && Array.isArray(parsedTr.history)) trState.history = parsedTr.history.slice(0, 8);
    }
  } catch (e) {}

  function saveTrHistory() {
    try {
      var ser = JSON.stringify({ history: trState.history.slice(0, 8) });
      if (TELC.SafeStorage && TELC.SafeStorage.setItem) TELC.SafeStorage.setItem(TRANS_LS_KEY, ser);
      else if (window.localStorage) window.localStorage.setItem(TRANS_LS_KEY, ser);
    } catch (e) {}
  }

  function pushTrHistory(q, en, dePlain) {
    var cleanQ = String(q || '').trim();
    if (!cleanQ || !en) return;
    trState.history = [{ q: cleanQ.slice(0, 48), en: String(en).slice(0, 60), dePlain: String(dePlain || cleanQ).slice(0, 80) }]
      .concat(trState.history.filter(function (h) { return h && h.q.toLowerCase() !== cleanQ.toLowerCase(); }))
      .slice(0, 8);
    saveTrHistory();
  }

  function stripLeadingArticle(q) {
    return String(q || '').trim().replace(/^(?:der|die|das|den|dem|des|ein|eine|einen|einem|eines)\s+/i, '').trim();
  }

  /* 0ms Offline Lexicon Lookup across Built-in VDE/Core + 200 Anki Nouns + Custom Deck + 69 Verbs */
  function lookupOfflineLexicon(rawQuery) {
    var q = String(rawQuery || '').trim();
    if (!q) return null;
    var low = q.toLowerCase();
    var bare = stripLeadingArticle(q).toLowerCase();

    /* 1. Built-in high-yield telc & DIN VDE dictionary */
    var bHit = BUILTIN_DE_EN_LEXICON[low] || BUILTIN_DE_EN_LEXICON[bare];
    if (bHit) {
      return {
        source: '⚡ 0ms Lexicon',
        dePlain: (bHit.g === 'm' ? 'der ' : bHit.g === 'f' ? 'die ' : bHit.g === 'n' ? 'das ' : '') + bHit.sg,
        deTagged: bHit.tagged + (bHit.pl ? (' (' + bHit.pl + ' • ' + bHit.cefr + ')') : ''),
        en: bHit.en,
        note: bHit.note,
        ex: bHit.ex,
        exEn: bHit.exEn,
        ankiWord: { g: bHit.g, sg: bHit.sg, pl: bHit.pl, en: bHit.en, cefr: bHit.cefr, dom: 'study', s1: bHit.ex, s1En: bHit.exEn }
      };
    }

    /* 2. Search Custom Anki Deck + Orbit Words + Loaded `grammar-vocab` Pack */
    var vocabPool = [];
    if (TELC.state && Array.isArray(TELC.state.vocabCustomDeck)) {
      vocabPool = vocabPool.concat(TELC.state.vocabCustomDeck);
    }
    if (TELC.LexiconBus && typeof TELC.LexiconBus.getOrbitWords === 'function') {
      vocabPool = vocabPool.concat(TELC.LexiconBus.getOrbitWords() || []);
    }
    var gvPack = (TELC.getPack && TELC.getPack('grammar-vocab')) || (TELC._packs && TELC._packs['grammar-vocab']);
    if (gvPack && Array.isArray(gvPack.vocab)) {
      vocabPool = vocabPool.concat(gvPack.vocab);
    }

    for (var i = 0; i < vocabPool.length; i++) {
      var w = vocabPool[i];
      if (!w || w.deleted || !w.sg) continue;
      var sgLow = String(w.sg).toLowerCase();
      var plLow = String(w.pl || '').replace(/^die\s+/i, '').toLowerCase();
      var enLow = String(w.en || '').toLowerCase();
      if (sgLow === bare || sgLow === low || (plLow && plLow === bare) || enLow === low) {
        var g = w.g || 'm';
        var art = g === 'f' ? 'die ' : g === 'n' ? 'das ' : g === 'p' ? 'die ' : g === 'm' ? 'der ' : '';
        var tagKey = (g === 'f' || g === 'n' || g === 'p' || g === 'm') ? g : 'y';
        return {
          source: '⚡ 0ms Anki Deck',
          dePlain: art + w.sg,
          deTagged: '{' + tagKey + ':' + art + w.sg + '}' + (w.pl ? (' (Pl: {p:die ' + String(w.pl).replace(/^die\s+/i, '') + '})') : ''),
          en: w.en || '',
          note: (w.cefr ? (w.cefr + ' • ') : '') + (w.tip || w.cat || 'Standfest Visual Anki Vocabulary'),
          ex: w.s1 || w.ex || '',
          exEn: w.s1En || w.exEn || '',
          ankiWord: { g: g, sg: w.sg, pl: w.pl || '', en: w.en || '', cefr: w.cefr || 'B1', dom: w.dom || 'study', s1: w.s1 || w.ex || '', s1En: w.s1En || '' }
        };
      }
    }

    /* 3. Search Loaded `verbs` Pack (69 Irregular / Core Exam Verbs) */
    var vbPack = (TELC.getPack && TELC.getPack('verbs')) || (TELC._packs && TELC._packs.verbs);
    var vList = (vbPack && (vbPack.verbs69 || vbPack.verbs)) || [];
    for (var vi = 0; vi < vList.length; vi++) {
      var vb = vList[vi];
      if (!vb) continue;
      var inf = String(vb.inf || vb.v || '').toLowerCase();
      var enV = String(vb.en || '').toLowerCase();
      if (inf && (inf === low || inf === bare || enV === low || String(vb.past || '').toLowerCase() === low || String(vb.perf || '').toLowerCase().indexOf(low) !== -1)) {
        var infStr = vb.inf || vb.v;
        var forms = [vb.pres3 || '', vb.past || '', vb.perf || ''].filter(Boolean).join(' • ');
        return {
          source: '⚡ 0ms Verb Vault',
          dePlain: infStr,
          deTagged: '{y:' + infStr + '}',
          en: vb.en || '',
          note: forms ? ('Forms: ' + forms) : 'Core German Verb',
          ex: vb.ex || '',
          exEn: vb.exEn || '',
          ankiWord: { g: 'x', sg: infStr, pl: forms, en: vb.en || '', cefr: vb.cefr || 'B1', dom: 'verbs', s1: vb.ex || ('Ich übe das Verb {y:' + infStr + '}.'), s1En: vb.exEn || '' }
        };
      }
    }
    return null;
  }

  function runAiQuickTranslation(rawQuery) {
    var q = String(rawQuery || '').trim();
    if (!q) return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      trState.result = {
        source: '🔑 Offline Only',
        dePlain: q,
        deTagged: q,
        en: 'Connect your Gemini API key in Settings → AI Settings to translate arbitrary sentences & new words.',
        note: 'Offline dictionary searched 200+ Anki words, 69 verbs & DIN VDE terms (no exact offline match for "' + q + '").',
        ex: '',
        exEn: '',
        ankiWord: null
      };
      renderTranslatorDom();
      return;
    }

    trState.busyAi = true;
    renderTranslatorDom();

    var sys = 'You are an instant, ultra-accurate German <-> English Study Dictionary & Clause Breakdown Tutor (A2-C1 + DIN VDE / Engineering Fachsprache). ' +
      'Auto-detect whether the user query is German or English. ' +
      'If it is a noun, always provide exact gender article (der/die/das) and plural! If a verb, give 3rd-person, Präteritum & Perfekt! If a sentence/clause, give natural English + 1-line grammar/connector/case breakdown. ' +
      'Use Standfest 5-color tags {m:der ...} {f:die ...} {n:das ...} {p:die ...} {y:changed/verb/connector}. ' +
      'Return ONLY valid JSON: {"dePlain":"clean German word or sentence","deTagged":"5-color tagged headword or sentence","en":"clear natural English translation","note":"1-2 line gender/plural, compound breakdown, verb forms, or clause word-order note","ex":"1 short practical 5-color German example sentence","exEn":"English translation of example","anki":{"g":"m|f|n|p|x","sg":"noun without article or verb/phrase","pl":"plural or verb principal parts","en":"concise English meaning","cefr":"B1|B2|C1"}}';

    TELC.callAI({
      taskId: 'study-trans-ai',
      expectJson: true,
      maxTokens: 700,
      system: sys,
      prompt: 'Translate & break down: "' + q.slice(0, 360) + '"'
    }, function (js, err) {
      trState.busyAi = false;
      if (!js || typeof js !== 'object' || err) {
        trState.result = {
          source: '⚠️ Notice',
          dePlain: q,
          deTagged: q,
          en: err || 'Could not reach AI translator — please tap Translate again.',
          note: '',
          ex: '',
          exEn: '',
          ankiWord: null
        };
        renderTranslatorDom();
        return;
      }
      var ak = js.anki && typeof js.anki === 'object' ? js.anki : null;
      trState.result = {
        source: '✨ Fast Gemini AI',
        dePlain: String(js.dePlain || q).trim(),
        deTagged: String(js.deTagged || js.dePlain || q).trim(),
        en: String(js.en || '').trim(),
        note: String(js.note || '').trim(),
        ex: String(js.ex || '').trim(),
        exEn: String(js.exEn || '').trim(),
        ankiWord: ak ? {
          g: ak.g || 'x',
          sg: String(ak.sg || stripLeadingArticle(js.dePlain || q)).trim(),
          pl: String(ak.pl || '').trim(),
          en: String(ak.en || js.en || '').trim(),
          cefr: String(ak.cefr || 'B1').trim(),
          dom: 'translator',
          s1: String(js.ex || js.deTagged || '').trim(),
          s1En: String(js.exEn || js.en || '').trim()
        } : null
      };
      pushTrHistory(q, trState.result.en, trState.result.dePlain);
      renderTranslatorDom();
    });
  }

  function executeTranslationQuery(rawQuery, forceAi) {
    var q = String(rawQuery == null ? trState.query : rawQuery).trim();
    trState.query = q;
    if (!q) {
      trState.result = null;
      renderTranslatorDom();
      return;
    }
    if (!forceAi) {
      var offHit = lookupOfflineLexicon(q);
      if (offHit) {
        trState.result = offHit;
        pushTrHistory(q, offHit.en, offHit.dePlain);
        renderTranslatorDom();
        return;
      }
    }
    runAiQuickTranslation(q);
  }

  function saveCurrentResultToAnki() {
    var r = trState.result;
    if (!r || !r.ankiWord || r.savedAnki) return;
    var w = r.ankiWord;
    var added = 0;
    if (TELC.LexiconBus && typeof TELC.LexiconBus.harvestWords === 'function') {
      added = TELC.LexiconBus.harvestWords([w], '🇩🇪⇄🇬🇧 Study Translator');
    } else if (TELC.state) {
      TELC.state.vocabCustomDeck = Array.isArray(TELC.state.vocabCustomDeck) ? TELC.state.vocabCustomDeck : [];
      var exists = TELC.state.vocabCustomDeck.some(function (x) {
        return x && !x.deleted && String(x.sg || '').toLowerCase() === String(w.sg || '').toLowerCase();
      });
      if (!exists) {
        TELC.state.vocabCustomDeck.unshift(Object.assign({ id: 'tr_' + Date.now(), updatedAt: Date.now() }, w));
        added = 1;
        TELC.saveState(true);
      }
    }
    r.savedAnki = true;
    renderTranslatorDom();
    TELC.showToast(
      added > 0 ? '🃏 Saved to Visual Anki & Orbit!' : '✓ Already in Visual Anki Deck',
      (w.sg || r.dePlain) + ' → ' + (w.en || r.en),
      false
    );
  }

  function ensureTranslatorRoot() {
    var root = document.getElementById('sf-study-translator-root');
    if (root) return root;
    if (!document.body) return null;
    root = document.createElement('div');
    root.id = 'sf-study-translator-root';
    root.className = 'no-print';
    document.body.appendChild(root);
    return root;
  }

  function renderTranslatorDom() {
    var root = ensureTranslatorRoot();
    if (!root) return;
    var inStudy = Boolean(TELC.state && TELC.state.activeTab === 'study');
    /* Also allow when Book/Visual Studio Lightbox modal is open */
    var gdModal = document.getElementById('gdrive-map-modal');
    var modalOpen = Boolean(gdModal && !gdModal.classList.contains('hidden'));

    if (!inStudy && !modalOpen) {
      root.innerHTML = '';
      trState.selText = '';
      return;
    }

    var selChipHtml = !trState.selText ? '' :
      '<button type="button" data-act="tr41-translate-sel" class="sf-sel-trans-chip" style="left:' + Math.max(10, Math.min((window.innerWidth || 380) - 210, trState.selX)) + 'px;top:' + Math.max(58, trState.selY) + 'px">' +
        '<span>🇩🇪⇄🇬🇧 Translate &ldquo;' + esc(trState.selText.slice(0, 22) + (trState.selText.length > 22 ? '…' : '')) + '&rdquo;</span>' +
      '</button>';

    var fabHtml =
      '<button type="button" data-act="tr41-toggle" id="sf-study-trans-fab" class="sf-trans-fab' + (trState.open ? ' is-open' : '') + '" title="German <-> English Quick Translator (Alt+T)">' +
        '<span>🇩🇪⇄🇬🇧</span><span>' + (trState.open ? 'Close' : 'Translate') + '</span>' +
      '</button>';

    if (!trState.open) {
      root.innerHTML = selChipHtml + fabHtml;
      return;
    }

    var r = trState.result;
    var resHtml = '';
    if (trState.busyAi) {
      resHtml = '<div class="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-950 font-bold animate-pulse">✨ Translating &amp; tagging 5-color grammar…</div>';
    } else if (r) {
      var taggedHtml = /\{[mfnpy]:/.test(r.deTagged || '') && TELC.highlightDE
        ? TELC.highlightDE(r.deTagged)
        : ('<strong>' + esc(r.deTagged || r.dePlain) + '</strong>');
      var exHtml = r.ex
        ? ('<div class="p-2 rounded-lg bg-white border border-slate-200 space-y-0.5">' +
            '<div class="text-[11.5px] font-bold leading-snug">' + (/\{[mfnpy]:/.test(r.ex) && TELC.highlightDE ? TELC.highlightDE(r.ex) : esc(r.ex)) + '</div>' +
            (r.exEn ? '<div class="text-[10.5px] text-slate-500">🇬🇧 ' + esc(r.exEn) + '</div>' : '') +
          '</div>')
        : '';

      resHtml =
        '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">' +
          '<div class="flex items-start justify-between gap-2">' +
            '<div class="text-xs leading-snug">' + taggedHtml + '</div>' +
            '<span class="tg bg-emerald-100 text-emerald-900 shrink-0">' + esc(r.source || 'Translated') + '</span>' +
          '</div>' +
          '<div class="text-sm font-extrabold text-indigo-950 leading-snug">🇬🇧 ' + esc(r.en) + '</div>' +
          (r.note ? '<div class="text-[11px] text-slate-600 leading-relaxed">' + esc(r.note) + '</div>' : '') +
          exHtml +
          '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1">' +
            '<div class="flex items-center gap-1">' +
              '<button type="button" data-act="tr41-speak" class="bg !py-1 !px-2.5 !text-[11px]">🔊 Listen</button>' +
              (r.source.indexOf('0ms') !== -1 && TELC.hasPersonalKey && TELC.hasPersonalKey()
                ? '<button type="button" data-act="tr41-deep-ai" class="bg !py-1 !px-2 !text-[10.5px]" title="Ask Gemini for deeper nuance &amp; examples">✨ AI Nuance</button>'
                : '') +
            '</div>' +
            (r.ankiWord
              ? '<button type="button" data-act="tr41-save-anki" class="' + (r.savedAnki ? 'bg !border-emerald-300 !text-emerald-800' : 'ba') + ' !py-1 !px-2.5 !text-[11px]">' +
                  (r.savedAnki ? '✓ Saved in Anki' : '🃏 + Save to Visual Anki') +
                '</button>'
              : '') +
          '</div>' +
        '</div>';
    } else {
      resHtml = '<div class="text-[11px] text-slate-500 px-1">Type any German or English word, VDE term, or full sentence — or <strong>highlight German text</strong> on any study card!</div>';
    }

    var histHtml = !trState.history.length ? '' :
      '<div class="flex flex-wrap items-center gap-1 pt-0.5">' +
        '<span class="text-[10px] font-bold text-slate-400">Recent:</span>' +
        trState.history.slice(0, 5).map(function (h) {
          return '<button type="button" data-act="tr41-pick-hist" data-q="' + esc(h.q) + '" class="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-indigo-50 border border-slate-200 text-[10.5px] font-bold text-slate-700 truncate max-w-[130px]" title="' + esc(h.q + ' -> ' + h.en) + '">' + esc(h.q) + '</button>';
        }).join('') +
      '</div>';

    var popHtml =
      '<div id="sf-study-trans-pop" class="sf-trans-pop text-xs" role="dialog" aria-label="German to English Study Translator">' +
        '<div class="bg-slate-900 text-white px-3.5 py-2.5 flex items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            '<span>🇩🇪⇄🇬🇧</span>' +
            '<strong class="text-xs font-extrabold truncate">Study Quick Translator</strong>' +
            '<span class="text-[10px] text-slate-400 font-mono hidden sm:inline">Alt+T</span>' +
          '</div>' +
          '<button type="button" data-act="tr41-close" class="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-white font-black leading-none">&times;</button>' +
        '</div>' +
        '<div class="p-3 space-y-2">' +
          '<div class="flex gap-1.5">' +
            '<input id="tr41-query-in" type="text" value="' + esc(trState.query) + '" placeholder="German or English word / sentence…" autocomplete="off" data-no-stt="1" class="in flex-1 !py-1.5 !px-2.5 !text-xs font-semibold" />' +
            '<button type="button" data-act="tr41-run" class="bp !py-1.5 !px-3 shrink-0">Translate</button>' +
          '</div>' +
          histHtml +
          resHtml +
        '</div>' +
      '</div>';

    root.innerHTML = selChipHtml + popHtml + fabHtml;
  }

  function openTranslatorAndFocus(optText) {
    trState.open = true;
    trState.selText = '';
    if (typeof optText === 'string' && optText.trim()) {
      executeTranslationQuery(optText.trim(), false);
    } else {
      renderTranslatorDom();
    }
    setTimeout(function () {
      var inp = document.getElementById('tr41-query-in');
      if (inp) {
        inp.focus();
        try { inp.select(); } catch (e) {}
      }
    }, 30);
  }

  /* Highlight-to-Translate listener inside Study Workspace & Book/Visual Lightbox */
  function checkStudySelectionForChip() {
    if (!TELC.state || (TELC.state.activeTab !== 'study' && !(document.getElementById('gdrive-map-modal') && !document.getElementById('gdrive-map-modal').classList.contains('hidden')))) {
      return;
    }
    var ae = document.activeElement;
    if (ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable)) return;
    var sel = window.getSelection ? window.getSelection() : null;
    var txt = sel ? String(sel.toString() || '').replace(/\s+/g, ' ').trim() : '';
    if (!txt || txt.length < 2 || txt.length > 140 || !/[A-Za-zÄÖÜäöüß]/.test(txt)) {
      if (trState.selText) { trState.selText = ''; renderTranslatorDom(); }
      return;
    }
    var anchorNode = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!anchorNode || !anchorNode.closest) return;
    if (anchorNode.closest('#sf-study-translator-root') || anchorNode.closest('#study-subbar')) return;
    if (!anchorNode.closest('#study-workspace') && !anchorNode.closest('#gdrive-map-modal')) return;

    try {
      var rect = sel.getRangeAt(0).getBoundingClientRect();
      if (rect && (rect.width > 0 || rect.height > 0)) {
        trState.selText = txt;
        trState.selX = Math.round(rect.left);
        trState.selY = Math.round(Math.max(58, rect.top - 36));
        renderTranslatorDom();
      }
    } catch (e) {}
  }

  document.addEventListener('mouseup', function () { setTimeout(checkStudySelectionForChip, 40); });
  document.addEventListener('touchend', function () { setTimeout(checkStudySelectionForChip, 120); }, { passive: true });

  /* Instant live offline lookup as user types + Enter to run full lookup + Alt+T shortcut */
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t && t.id === 'tr41-query-in') {
      trState.query = t.value;
      var hit = lookupOfflineLexicon(t.value);
      if (hit) {
        trState.result = hit;
        /* Update result card without blurring the input */
      }
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.altKey && (ev.key === 't' || ev.key === 'T')) {
      if (TELC.state && TELC.state.activeTab === 'study') {
        ev.preventDefault();
        if (trState.open) { trState.open = false; renderTranslatorDom(); }
        else openTranslatorAndFocus('');
        return;
      }
    }
    var t = ev.target;
    if (t && t.id === 'tr41-query-in') {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        executeTranslationQuery(t.value, false);
      } else if (ev.key === 'Escape') {
        trState.open = false;
        renderTranslatorDom();
      }
    }
  });

  TELC.StudyTranslator = {
    open: openTranslatorAndFocus,
    close: function () { trState.open = false; renderTranslatorDom(); },
    lookupOffline: lookupOfflineLexicon,
    translate: executeTranslationQuery,
    refreshDom: renderTranslatorDom
  };

  /* =====================================================================
     4. REGISTER ALL `v24.3.4` ACTIONS & RENDER LIFECYCLE HOOKS
     ===================================================================== */
  TELC.registerActions({
    'v2434-rollover-donow': function (el) {
      var bid = (el && (el.getAttribute('data-bid') || el.getAttribute('data-id'))) || '';
      requestDoNowIgnoreAnchors(bid, getSelectedDayId());
    },
    'v2434-rollover-skiptoday': function (el) {
      var bid = (el && (el.getAttribute('data-bid') || el.getAttribute('data-id'))) || '';
      handleTwoStageSkip(bid, getSelectedDayId(), true);
    },
    'v2434-ha-confirm': function () {
      if (_pendingAnchorOverride) executeDoNowOverride(_pendingAnchorOverride);
    },
    'v2434-ha-cancel': function () {
      closeHardAnchorModal();
      TELC.showToast('🛡️ Hard Anchor Protected', 'Kept your protected anchor intact — task stays safely in Rollover.', false);
    },
    'v2434-ap-dur': function (el) {
      if (!_pendingAutoPartial) return;
      _pendingAutoPartial.remMin = Math.max(5, Number(el && el.getAttribute('data-min')) || 15);
      renderAutoPartialModalInner(document.getElementById('sf-autopartial-rollover-modal'));
    },
    'v2434-ap-confirm': function () {
      var p = _pendingAutoPartial;
      closeAutoPartialModal();
      if (!p) return;
      if (p.studyMod) {
        stageStudyPartialToRollover(p.studyMod, {
          remMin: p.remMin,
          source: '00:00 Timer Auto-Partial'
        });
      } else if (p.blockId) {
        var ovDay = ensureDayOverrides(p.dayId || getSelectedDayId());
        var ov = ovDay[p.blockId] = ovDay[p.blockId] || {};
        ov.manualOverrun = true;
        delete ov.skipped;
        delete ov.forceDoNow;
        ov.dur = p.remMin;
        ov.rolloverSource = '00:00 Timer Auto-Partial';
        TELC.saveState(true);
        TELC.showToast('🔄 Moved Remaining ' + p.remMin + 'm to Rollover', p.label + ' staged in today\'s Rollover queue.', false);
      }
      TELC.renderMain();
    },
    'v2434-ap-skip': function () {
      closeAutoPartialModal();
    },
    'v2434-tog-legend': function () {
      _legendCollapsedPhone = !_legendCollapsedPhone;
      ensurePinnedLegendInStudyTopBar();
    },
    'tr41-toggle': function () {
      if (trState.open) {
        trState.open = false;
        renderTranslatorDom();
      } else {
        openTranslatorAndFocus('');
      }
    },
    'tr41-close': function () {
      trState.open = false;
      renderTranslatorDom();
    },
    'tr41-translate-sel': function () {
      var txt = trState.selText;
      trState.selText = '';
      openTranslatorAndFocus(txt);
    },
    'tr41-run': function () {
      var inp = document.getElementById('tr41-query-in');
      executeTranslationQuery(inp ? inp.value : trState.query, false);
    },
    'tr41-deep-ai': function () {
      var inp = document.getElementById('tr41-query-in');
      executeTranslationQuery(inp ? inp.value : trState.query, true);
    },
    'tr41-pick-hist': function (el) {
      var q = (el && el.getAttribute('data-q')) || '';
      if (q) executeTranslationQuery(q, false);
    },
    'tr41-speak': function () {
      var r = trState.result;
      var txt = (r && r.dePlain) || trState.query || '';
      if (!txt) return;
      if (TELC.StudioTTS && typeof TELC.StudioTTS.speak === 'function') {
        TELC.StudioTTS.speak(txt, 'Kore');
      }
    },
    'tr41-save-anki': function () {
      saveCurrentResultToAnki();
    }
  });

  function runPostRenderEnhancements() {
    installDaySolverRolloverHooks();
    installRolloverActionBridges();
    enhanceRolloverTrayDom();
    ensurePinnedLegendInStudyTopBar();
    renderTranslatorDom();
  }

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2434Hooked) {
    var _prevRenderMain = TELC.renderMain;
    var _hookedRenderMain = function () {
      var r = _prevRenderMain.apply(TELC, arguments);
      runPostRenderEnhancements();
      return r;
    };
    _hookedRenderMain._v2434Hooked = true;
    TELC.renderMain = _hookedRenderMain;
  }

  if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v2434Hooked) {
    var _prevRenderStudyStage = TELC.renderStudyStage;
    var _hookedRenderStudyStage = function () {
      var r = _prevRenderStudyStage.apply(TELC, arguments);
      ensurePinnedLegendInStudyTopBar();
      renderTranslatorDom();
      return r;
    };
    _hookedRenderStudyStage._v2434Hooked = true;
    TELC.renderStudyStage = _hookedRenderStudyStage;
  }

  setTimeout(runPostRenderEnhancements, 0);
})();
