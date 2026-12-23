/* =====================================================================
   MODULE 24: v19 ADAPTIVE B1 COACH, WEAKNESS ANALYZER & SUGGESTIONS
   (Reads Corrections Vault & Visual Maps to tell you what to drill next,
    aligns 60m Teaching to the day's theme, and offers Accept/Decline
    schedule adaptations on Daily Command and Teacher Mode)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    v19DismissedSug: {} // dayId|sugId -> true
  });

  var CAT_TO_UNIT = {
    'Word Order':     { unitId: 'b1_u1', label: 'B1 #13 Clause-First & Deshalb', sub: 'sentbuilder', mins: 35 },
    'Prepositions':   { unitId: 'b1_u3', label: 'B1 #15 Verb + Preposition + da(r)-', sub: 'cloze', mins: 35 },
    'Cases':          { unitId: 'a2_u1', label: 'A2 #7 Dativ & Plural -n', sub: 'grammar', mins: 35 },
    'Articles':       { unitId: 'b1_u5', label: 'B1 #17 Adjective Endings & K-II', sub: 'grammar', mins: 30 },
    'Conjugation':    { unitId: 'a2_u4', label: 'A2 #10 Perfekt & Modals', sub: 'verbs', mins: 35 },
    'Gender & Plural':{ unitId: 'a1_u2', label: 'A1 #2 Gender Suffix Shortcuts', sub: 'vocab', mins: 25 },
    'Vocabulary':     { unitId: 'b1_u6', label: 'B1 #18 Reading & SB Tactics', sub: 'vocab', mins: 30 }
  };

  function getDayId() {
    return (TELC.state && TELC.state.selectedDayId) || '';
  }

  /* Analyze active Corrections Vault items to rank #1 and #2 weaknesses */
  TELC.v19AnalyzeWeaknesses = function () {
    var log = (TELC.state.correctionsLog || []).filter(function (c) { return c && !c.mastered; });
    var scores = {};
    log.forEach(function (c) {
      var cat = c.category || 'Word Order';
      var wt = (Number(c.repeatCount) || 1) >= 2 ? (Number(c.repeatCount) || 2) * 2 : 1;
      scores[cat] = (scores[cat] || 0) + wt;
    });
    var ranked = Object.keys(scores).map(function (cat) {
      return { cat: cat, weight: scores[cat], target: CAT_TO_UNIT[cat] || CAT_TO_UNIT['Word Order'] };
    }).sort(function (a, b) { return b.weight - a.weight; });
    return { totalActive: log.length, ranked: ranked };
  };

  /* Return a concise theme hint aligned with the current Sprint Day */
  TELC.v19GetDayThemeHint = function (dayId) {
    var analysis = TELC.v19AnalyzeWeaknesses();
    if (analysis.ranked.length) {
      var top = analysis.ranked[0];
      return top.cat + ' Focus → ' + top.target.label;
    }
    var n = Number(String(dayId || '').slice(-2)) || 1;
    var cycle = [
      'Cases & Prepositions (B1 #15)',
      'Word Order & Connectors (B1 #13)',
      'Perfekt, Modals & Verbs (A2 #10)',
      'Briefe & 4 Leitpunkte (B1 #19)',
      'Oral Teil 1–3 & Flow (B1 #19)'
    ];
    return cycle[n % cycle.length];
  };

  function buildSuggestions() {
    var dayId = getDayId();
    var dismissed = TELC.state.v19DismissedSug || {};
    var analysis = TELC.v19AnalyzeWeaknesses();
    var out = [];

    if (analysis.ranked.length) {
      var top = analysis.ranked[0];
      var sid = dayId + '|weak_' + top.cat;
      if (!dismissed[sid]) {
        out.push({
          id: sid,
          badge: 'WEAKNESS ADAPTATION',
          title: 'Top Weakness: ' + top.cat + ' (' + top.weight + '× error weight)',
          desc: 'Add a focused ' + top.target.mins + 'm ' + top.cat + ' Repair Drill & open ' + top.target.label + ' to lock this in for B1?',
          acceptLabel: '✅ Accept: Add ' + top.target.mins + 'm Drill',
          kind: 'drill',
          dur: top.target.mins,
          targetTab: 'teachermode',
          targetUnitId: top.target.unitId,
          blockTitle: '🎯 Repair Drill: ' + top.cat + ' (' + top.target.mins + 'm)'
        });
      }
    }

    var earlyId = dayId + '|bonus_teach_30';
    if (!dismissed[earlyId]) {
      out.push({
        id: earlyId,
        badge: 'TIME-SAVING BOOST',
        title: 'Have Extra Time Today?',
        desc: 'Add a bonus +30m Teacher Mode micro-session aligned with "' + TELC.v19GetDayThemeHint(dayId) + '".',
        acceptLabel: '✅ Accept: +30m Teaching',
        kind: 'teach',
        dur: 30,
        targetTab: 'teachermode',
        targetUnitId: (analysis.ranked[0] && analysis.ranked[0].target.unitId) || 'b1_u1',
        blockTitle: '👩‍🏫 Bonus Teacher Session (30m)'
      });
    }
    return out;
  }

  function renderCoachBannerHtml() {
    var sugs = buildSuggestions();
    if (!sugs.length) return '';
    var s = sugs[0];
    return '<section id="v19-coach-banner" class="cd !border-amber-400 bg-amber-50/40 space-y-2 my-2.5">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div class="space-y-0.5 min-w-0">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-amber-200 text-amber-950">' + esc(s.badge) + '</span>' +
            '<span class="text-xs font-extrabold text-slate-900">👩‍🏫 ' + esc(s.title) + '</span>' +
          '</div>' +
          '<p class="text-[11px] text-slate-700 font-medium">' + esc(s.desc) + '</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          '<button type="button" data-act="v19-coach-accept" data-sid="' + esc(s.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">' + esc(s.acceptLabel) + '</button>' +
          '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(s.id) + '" class="bg !py-1 !px-2 !text-[11px]">✕ Decline</button>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function injectCoachBanner() {
    if (TELC.state.activeTab !== 'command') return;
    var old = document.getElementById('v19-coach-banner');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var html = renderCoachBannerHtml();
    if (!html) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = html;
    var node = wrap.firstElementChild;
    var target = document.getElementById('v19-visible-blocks-box') || document.querySelector('.sched-card');
    if (target && target.parentNode) {
      target.parentNode.insertBefore(node, target);
    }
  }

  TELC.registerActions({
    'v19-coach-accept': function (el) {
      var sid = el.getAttribute('data-sid');
      var sugs = buildSuggestions();
      var chosen = sugs.filter(function (x) { return x.id === sid; })[0];
      if (!chosen) return;
      TELC.state.v19DismissedSug[sid] = true;
      if (typeof TELC.v19AddScheduleBlock === 'function') {
        TELC.v19AddScheduleBlock({
          kind: chosen.kind,
          icon: chosen.kind === 'teach' ? '👩‍🏫' : '🎯',
          title: chosen.blockTitle,
          sub: chosen.desc,
          dur: chosen.dur,
          targetTab: chosen.targetTab,
          targetUnitId: chosen.targetUnitId
        });
      }
      TELC.saveState(true);
      TELC.renderMain();
    },
    'v19-coach-decline': function (el) {
      var sid = el.getAttribute('data-sid');
      TELC.state.v19DismissedSug[sid] = true;
      TELC.saveState();
      TELC.renderMain();
      TELC.showToast('Suggestion Dismissed', 'Your schedule stays unchanged for today.', false);
    }
  });

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    prevRenderMain();
    try { injectCoachBanner(); } catch (err) { console.warn('[v19-coach]', err); }
  };

  try { injectCoachBanner(); } catch (e) {}

  /* v19 Part 3: Cross-Device Cloud Sync merge for extra blocks & dismissed suggestions */
  if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
    var prevV19Merge = TELC.sync.smartMergeStates;
    TELC.sync.smartMergeStates = function (local, remote) {
      var merged = prevV19Merge(local, remote);
      var outBlk = {};
      var allDays = Object.assign({}, (remote && remote.v19ExtraBlocks) || {}, (local && local.v19ExtraBlocks) || {});
      Object.keys(allDays).forEach(function (dayId) {
        var seen = {}, arr = [];
        [].concat((local && local.v19ExtraBlocks && local.v19ExtraBlocks[dayId]) || [], (remote && remote.v19ExtraBlocks && remote.v19ExtraBlocks[dayId]) || []).forEach(function (it) {
          if (it && it.id && !seen[it.id]) { seen[it.id] = true; arr.push(it); }
        });
        arr.sort(function (a, b) { return (a.startMin || 0) - (b.startMin || 0); });
        outBlk[dayId] = arr;
      });
      merged.v19ExtraBlocks = outBlk;
      merged.v19DismissedSug = Object.assign({}, (remote && remote.v19DismissedSug) || {}, (local && local.v19DismissedSug) || {});
      merged.v19DailyTeachSeeded = Object.assign({}, (remote && remote.v19DailyTeachSeeded) || {}, (local && local.v19DailyTeachSeeded) || {});
      return merged;
    };
  }

})();
