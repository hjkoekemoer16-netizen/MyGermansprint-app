/* ============================================================================
   STANDFEST v24.6.0 — MODULE 03c: UNIFIED FLOW, START-NOW MODAL & RAIL ENGINE
   (Extracted cleanly from 03-command-and-shell.js L6137..L7797)
   ============================================================================ */
/* __V238_MP2_UNIFIED_FLOW_TEACHER_AND_SCROLL__ */
(function initV238UnifiedFlowTeacherAndScroll() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC.views || typeof TELC.views.command !== 'function') return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    phoneSchedActionsIcons: false
  });

  /* Pure ephemeral UI & Scroll-Physics state — ZERO passive Cloud Sync dirtying! */
  var flowUi = TELC.flowUi = {
    mini: false,
    gapOpen: false,
    phoneTeacherOpen: false,
    desktopTeacherManual: null,     /* null = auto (open at top, 1-line when scrolled), true = pinned open, false = hidden */
    restY: 0,
    lastScrollY: 0,
    layoutLockUntil: 0,
    touchDown: false,
    expandTimer: null,
    minTimer: null
  };

  function isPhoneDevice() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function nowHm() {
    var n = new Date();
    return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }

  function syncStickyTopOffset() {
    var hdr = document.querySelector('header.sticky');
    var topNav = document.getElementById('top-nav-wrap');
    var h = hdr ? hdr.offsetHeight : 96;
    if (topNav && topNav.offsetHeight > 0 && (!hdr || !hdr.contains(topNav))) {
      var stPos = window.getComputedStyle(topNav).position;
      if (stPos === 'sticky' || stPos === 'fixed') h += topNav.offsetHeight;
    }
    document.documentElement.style.setProperty('--sf-sticky-top', Math.max(48, h + 4) + 'px');
  }

  function getIco(name, fb) {
    return (TELC.icon ? TELC.icon(name) : fb);
  }

  function buildMiniBadgeHtml(rawIcon, rawVal, toneCls) {
    return '<span class="tg ' + toneCls + ' v2355-mini-badge">' +
      '<span class="v2355-mb-ico">' + esc(rawIcon) + '</span>' +
      '<span class="v2355-mb-val">' + esc(rawVal) + '</span>' +
    '</span>';
  }

  function buildGapButtonAndPopoverHtml(gapMin, compactMini) {
    var btnCls = compactMini
      ? ((flowUi.gapOpen ? 'bp' : 'bg') + ' sf-slim-act !px-2 font-mono')
      : ((flowUi.gapOpen ? 'bp' : 'bg') + ' sf-slim-act !px-2.5 font-mono');
    var lbl = compactMini ? ('↔ ' + gapMin + 'm') : ('↔ Gap: ' + gapMin + 'm ▾');
    var pop = !flowUi.gapOpen ? '' :
      '<div id="v238-gap-popover" class="v238-gap-pop" role="dialog" aria-label="Transition Gap Options">' +
        '<div class="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">' +
          '<span>↔ Transition Gap</span>' +
          '<button type="button" data-act="v238-tog-gap-pop" class="text-slate-400 hover:text-slate-700 px-1 text-xs font-black">&times;</button>' +
        '</div>' +
        '<div class="grid grid-cols-5 gap-1">' +
          [0, 5, 10, 15, 20].map(function (g) {
            var on = (Number(gapMin) === g);
            return '<button type="button" data-act="v238-pick-gap" data-gap="' + g + '" class="py-1.5 rounded-lg border text-[11px] font-mono font-extrabold transition ' +
              (on ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-indigo-50') + '">' +
              g + 'm</button>';
          }).join('') +
        '</div>' +
        '<div class="text-[10px] text-slate-500 mt-1.5 leading-snug">Breathing room inserted automatically between movable blocks.</div>' +
      '</div>';

    return '<div class="relative inline-flex shrink-0" data-v238-gap-wrap="1">' +
      '<button type="button" data-act="v238-tog-gap-pop" class="' + btnCls + '" title="Adjust breathing gap between schedule cards">' + esc(lbl) + '</button>' +
      pop +
    '</div>';
  }

  /* __V2395_PHONE_FLOW_LAYOUT_AND_TEACHER_ALERTS__ */
  var phAutoState = { lastAdaptSig: '', debriefCheckedDay: '' };

  function parsePhonePaceStripParts(paceStripHtml) {
    var out = { pills: [], buttons: [], adviceText: '', debriefHtml: '', debriefAct: '', debriefIsOpen: false };
    if (!paceStripHtml) return out;
    var tpl = document.createElement('template');
    tpl.innerHTML = String(paceStripHtml);
    var root = tpl.content.querySelector('.v228-pace-strip') || tpl.content;
    var topBar = root.firstElementChild || root;

    Array.prototype.slice.call(topBar.querySelectorAll('.tg')).forEach(function (tg) {
      var txt = (tg.textContent || '').trim();
      if (!txt || /AI TEACHER & PACE/i.test(txt) || /^🎯|→\s*(?:A2|B1|B2|C1)\b/i.test(txt) || /Balanced.*Sprint|4-Phase Sprint/i.test(txt)) return;
      out.pills.push(tg.outerHTML);
    });

    Array.prototype.slice.call(topBar.querySelectorAll('button[data-act]')).forEach(function (btn) {
      var act = btn.getAttribute('data-act') || '';
      var lbl = (btn.textContent || '').trim();
      if (/debrief/i.test(act) || /Pace Debrief|Hide Debrief/i.test(lbl)) {
        out.debriefAct = act;
        out.debriefIsOpen = /Hide/i.test(lbl);
        return;
      }
      if (act === 'v22-ai-adapt-plan') return;
      var clone = btn.cloneNode(true);
      var isPri = /\bbp\b|\bba\b/.test(clone.className || '');
      clone.className = (isPri ? 'bp' : 'bg') + ' sf-slim-act !px-3 w-full justify-center';
      out.buttons.push(clone.outerHTML);
    });

    Array.prototype.slice.call(root.children).forEach(function (ch) {
      if (ch.tagName === 'P') {
        var t = (ch.textContent || '').replace(/\s+/g, ' ').trim();
        if (t) out.adviceText += (out.adviceText ? ' ' : '') + t;
      } else if (ch !== topBar && ch.tagName === 'DIV') {
        out.debriefHtml += ch.outerHTML;
      }
    });

    if (!out.adviceText) {
      Array.prototype.slice.call(root.querySelectorAll('p')).forEach(function (p) {
        if (p.closest('.sc') && out.debriefHtml) return;
        var t2 = (p.textContent || '').replace(/\s+/g, ' ').trim();
        if (t2) out.adviceText += (out.adviceText ? ' ' : '') + t2;
      });
    }
    return out;
  }

  function buildPhonePaceDebriefFallback(dayId, sch, meta, tm) {
    var met = (TELC.StudyTelemetry && typeof TELC.StudyTelemetry.getMetrics === 'function')
      ? TELC.StudyTelemetry.getMetrics(dayId)
      : null;
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 240);
    var loggedOut = met ? (Number(met.outMin) || 0) : 0;
    var loggedRep = met ? (Number(met.repMin) || 0) : 0;
    var loggedInp = met ? (Number(met.inpMin) || 0) : 0;
    var loggedTot = loggedOut + loggedRep + loggedInp;
    var vaultCnt = Number(tm && tm.vaultCnt) || 0;
    var daysLeft = (tm && typeof tm.daysLeft === 'number') ? tm.daysLeft : 18;
    var statusLine = '';
    if (meta && meta.isToday && meta.driftMin >= 45) {
      statusLine = 'Schedule is ' + meta.driftMin + 'm behind clock — tap ⏩ on your next block (Fit before ' + esc(meta.studyCutoffHm || '18:15') + ') to compress gaps/breaks safely.';
    } else if (targetTot > 0 && loggedTot < Math.round(targetTot * 0.35) && (new Date().getHours() >= 12) && meta && meta.isToday) {
      statusLine = 'Logged ' + loggedTot + '/' + targetTot + 'm so far today. Prioritize 1 timed Output block (60% exam weight) + top Vault repair.';
    } else {
      statusLine = 'Logged ' + loggedTot + '/' + targetTot + 'm today (' + (daysLeft >= 0 ? (daysLeft + 'd to exam') : 'C1 Runway') + '). Keep your 60/25/15 Output/Repair/Input split steady.';
    }
    return '<div class="space-y-1 text-[11px] text-slate-700 leading-relaxed">' +
      '<div class="flex flex-wrap items-center justify-between gap-1">' +
        '<strong class="text-slate-900">📊 Pace Debrief:</strong>' +
        '<span class="font-mono text-[10px] text-slate-500">Out ' + loggedOut + 'm • Rep ' + loggedRep + 'm • Inp ' + loggedInp + 'm' + (vaultCnt ? (' • Vault ' + vaultCnt) : '') + '</span>' +
      '</div>' +
      '<div>' + statusLine + '</div>' +
    '</div>';
  }

  function maybeAutoTriggerPhoneAdaptAndDebrief(dayId, tm, parts) {
    if (!TELC.state || TELC.state.activeTab !== 'command' || !dayId || !tm || tm.isLifeOnly) return;
    var st = TELC.state;
    var ad = st.v22AiAdaptation;
    var datesNeedAdapt = Boolean(!ad || ad.start !== st.studyStartDate || ad.exam !== st.examDate);
    var adaptSig = String(st.studyStartDate || '') + '|' + String(st.examDate || '');
    if (datesNeedAdapt && phAutoState.lastAdaptSig !== adaptSig && TELC.hasPersonalKey && TELC.hasPersonalKey() && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
      phAutoState.lastAdaptSig = adaptSig;
      setTimeout(function () {
        if (typeof TELC.v22RunAiAdaptation === 'function' && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
          TELC.v22RunAiAdaptation();
        }
      }, 160);
    }
    if (parts && parts.debriefAct && !parts.debriefIsOpen && !parts.debriefHtml && phAutoState.debriefCheckedDay !== dayId) {
      phAutoState.debriefCheckedDay = dayId;
      var actFn = TELC.actions && TELC.actions[parts.debriefAct];
      if (typeof actFn === 'function') {
        setTimeout(function () {
          try { actFn(document.createElement('button')); } catch (e) {}
        }, 90);
      }
    }
  }

  function computePhoneTeacherUrgency(dayId, sch, meta, tm, parts) { /* __V2436_PURE_STUDY_URGENCY__ */ if (TELC.state && TELC.state.activeTab === 'command') { var _wk = (TELC.v19AnalyzeWeaknesses ? TELC.v19AnalyzeWeaknesses() : { totalActive: 0 }); return { urgent: false, critical: false, driftMin: 0, spillMin: 0, vaultCnt: _wk.totalActive || 0, label: '👩‍🏫 AI Teacher' }; }
    if (!tm || tm.isLifeOnly || tm.coachQuiet) return '';
    var combined = ((tm.sprintFocus || '') + ' ' + ((parts && parts.adviceText) || '') + ' ' + ((parts && parts.debriefHtml) || '')).replace(/<[^>]+>/g, ' ');
    if (meta && meta.spillMin > 0) return 'critical';
    if (meta && meta.isToday && meta.driftMin >= 60) return 'critical';
    if (/behind pace|critical|urgent|immediately|overrun|deficit/i.test(combined) && ((meta && meta.isToday && meta.driftMin >= 25) || Number(tm.vaultCnt) >= 25)) {
      return 'critical';
    }
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 0);
    if (meta && meta.isToday && targetTot >= 90 && (new Date().getHours() >= 13)) {
      var met = (TELC.StudyTelemetry && dayId && TELC.StudyTelemetry.getMetrics) ? TELC.StudyTelemetry.getMetrics(dayId) : null;
      var logged = met ? ((Number(met.outMin) || 0) + (Number(met.repMin) || 0) + (Number(met.inpMin) || 0)) : 0;
      if (logged < Math.round(targetTot * 0.25)) return 'critical';
    }
    if ((meta && meta.isToday && meta.driftMin >= 25) || (tm.sug && tm.sug.weight >= 10) || Number(tm.vaultCnt) >= 25 || /behind|shift your focus|weakness/i.test(combined)) {
      return 'important';
    }
    return '';
  }

  function buildTeacherSubDrawerInfo(dayId, isPh, scrollYNow, sch, meta) {
    if (typeof TELC.v238GetTeacherHubModel !== 'function') return { html: '', urgency: '' };
    var tm = TELC.v238GetTeacherHubModel(dayId);
    if (!tm || (tm.coachQuiet && !tm.isLifeOnly)) return { html: '', urgency: '' };

    var parts = tm.isLifeOnly ? null : parsePhonePaceStripParts(tm.paceStripHtml);
    if (isPh && !tm.isLifeOnly) {
      maybeAutoTriggerPhoneAdaptAndDebrief(dayId, tm, parts);
    }
    var urgency = computePhoneTeacherUrgency(dayId, sch, meta, tm, parts);

    var isOpen;
    if (isPh) {
      isOpen = Boolean(flowUi.phoneTeacherOpen);
    } else if (flowUi.desktopTeacherManual === true) {
      isOpen = true;
    } else if (flowUi.desktopTeacherManual === false) {
      isOpen = false;
    } else {
      isOpen = (scrollYNow <= 220);
    }

    var sug = tm.sug;
    var quickSugBtn = '';
    if (sug) {
      if (sug.fitsToday) {
        quickSugBtn = '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-toggle !px-2">✅ +' + sug.dur + 'm' + (isPh ? '' : (' ' + esc(sug.cat))) + '</button>';
      } else {
        quickSugBtn = '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-toggle !px-2">🔄 Swap 0m</button>';
      }
    }

    var exclDot = urgency === 'critical'
      ? '<span class="v2395-excl-dot is-critical" title="Critical AI Teacher &amp; Pace Alert">!</span>'
      : (urgency === 'important'
          ? '<span class="v2395-excl-dot is-important" title="Important AI Teacher Note">!</span>'
          : '');

    var openBtnCls = urgency === 'critical'
      ? 'br sf-slim-toggle !px-2'
      : (urgency === 'important' ? 'ba sf-slim-toggle !px-2' : 'bg sf-slim-toggle !px-2');
    var openBtnLbl = isPh
      ? (urgency === 'critical' ? '▾ Read !' : (urgency === 'important' ? '▾ Open !' : '▾ Open'))
      : '▾ Show Teacher';

    var condensedUrgCls = urgency === 'critical' ? ' is-urg-critical' : (urgency === 'important' ? ' is-urg-important' : '');
    var badgeCls = tm.isLifeOnly
      ? 'bg-emerald-600 text-white'
      : (urgency === 'critical' ? 'bg-rose-600 text-white' : 'bg-amber-300 text-slate-950');

    var condensedBar =
      '<div class="v238-teach-condensed flex items-center justify-between gap-1.5 text-xs' + condensedUrgCls + '">' +
        '<button type="button" data-act="v238-tog-teacher" class="flex items-center gap-1.5 min-w-0 flex-1 text-left" title="Expand Time-Aware AI Teacher &amp; Pace">' +
          '<span class="tg ' + badgeCls + ' shrink-0">' + (tm.isLifeOnly ? '🌿 Life' : '🎓 Teacher') + '</span>' +
          exclDot +
          '<span class="text-[11px] font-extrabold text-slate-900 truncate">' + esc(tm.oneLine) + '</span>' +
        '</button>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          quickSugBtn +
          '<button type="button" data-act="v238-tog-teacher" class="' + openBtnCls + '">' + openBtnLbl + '</button>' +
        '</div>' +
      '</div>';

    var expandedBody = '';
    if (tm.isLifeOnly) {
      expandedBody =
        '<div class="v238-teach-expanded v238-teach-box space-y-2 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<div class="flex items-center gap-1.5"><span class="tg bg-emerald-600 text-white">🌿 365-DAY DAILY LIFE COACH</span><span class="font-extrabold text-slate-900">Faith, Exercise &amp; Family Active</span></div>' +
            '<button type="button" data-act="v22-ai-adapt-plan" class="bp sf-slim-toggle !px-2.5">' + (tm.busyAdapt ? '⏳...' : '✨ Refresh Focus') + '</button>' +
          '</div>' +
          '<p class="text-[11px] text-slate-700 font-medium leading-relaxed">' + esc(tm.lifeNote) + '</p>' +
          '<div class="pt-1.5 border-t border-slate-200/80">' +
            '<button type="button" data-act="v238-tog-teacher" class="bg sf-slim-act w-full justify-center">▲ Hide AI Teacher</button>' +
          '</div>' +
        '</div>';
    } else if (isPh) {
      /* 4A: Clean Expanded Phone Teacher Drawer with Auto-Debrief & Full-Width Bottom Hide Button */
      var phSugRow = !sug ? '' :
        '<div class="p-2 rounded-xl bg-amber-50/90 border border-amber-300 space-y-1.5">' +
          '<div class="flex items-start justify-between gap-1.5">' +
            '<div class="min-w-0">' +
              '<span class="tg ' + (sug.fitsToday ? 'bg-amber-300 text-slate-950' : 'bg-indigo-600 text-white') + ' mr-1">🎯 ' + (sug.fitsToday ? 'TOP WEAKNESS' : 'GAP SWAP') + '</span>' +
              '<strong class="text-slate-900">' + esc(sug.cat) + ' (' + sug.weight + '×)</strong>' +
            '</div>' +
            '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="bg sf-slim-toggle !px-2" title="Dismiss">&times;</button>' +
          '</div>' +
          '<div class="text-[11px] text-slate-700 leading-snug">' +
            (sug.fitsToday
              ? ('~' + sug.todayFree + 'm open before ' + esc(sug.cutoffHm) + ' &bull; Slot ' + sug.dur + 'm ' + esc(sug.subName) + '?')
              : ('Pre-' + esc(sug.cutoffHm) + ' tight (~' + sug.todayFree + 'm left) &bull; Swap focus in-place (0m)?')) +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-act flex-1">🔄 Swap In-Place (0m)</button>' : '') +
            (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-act flex-1">' + (sug.fitsToday ? ('✅ +' + sug.dur + 'm Today') : ('✅ ' + esc(sug.altDay.id))) + '</button>' : '') +
          '</div>' +
        '</div>';

      var phDebriefHtml = (parts && parts.debriefHtml)
        ? '<div class="pt-1.5 border-t border-slate-200/80">' + parts.debriefHtml + '</div>'
        : '<div class="pt-1.5 border-t border-slate-200/80">' + buildPhonePaceDebriefFallback(dayId, sch, meta, tm) + '</div>';

      var urgHeaderBadge = urgency === 'critical'
        ? '<span class="tg bg-rose-600 text-white">👩‍🏫 AI Teacher Focus</span>'
        : (urgency === 'important' ? '<span class="tg bg-amber-400 text-slate-950">🟠 Important Focus !</span>' : '');

      expandedBody =
        '<div class="v238-teach-expanded v238-teach-box space-y-2 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<span class="tg bg-slate-900 text-white">🎓 AI TEACHER &amp; PACE</span>' +
            urgHeaderBadge +
          '</div>' +
          phSugRow +
          (parts && parts.pills.length ? '<div class="flex flex-wrap gap-1">' + parts.pills.join('') + '</div>' : '') +
          (parts && parts.buttons.length ? '<div class="space-y-1">' + parts.buttons.join('') + '</div>' : '') +
          '<div class="p-2.5 rounded-xl bg-slate-50/90 border ' + (urgency === 'critical' ? 'border-rose-300' : 'border-slate-200/90') + ' space-y-2 text-[11px] text-slate-700 leading-relaxed">' +
            (tm.sprintFocus ? '<div><strong class="text-indigo-950">Sprint Focus:</strong> ' + esc(tm.sprintFocus) + '</div>' : '') +
            (parts && parts.adviceText ? '<div><strong class="text-slate-900">Coach Advice:</strong> ' + esc(parts.adviceText) + '</div>' : '') +
            phDebriefHtml +
            '<div class="flex justify-end pt-1 border-t border-slate-200/60">' +
              '<button type="button" data-act="v22-ai-adapt-plan" class="text-[10px] font-extrabold text-indigo-700 hover:underline">' + (tm.busyAdapt ? '⏳ Adapting…' : '🔄 Re-check Dates &amp; Pace') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="pt-1 border-t border-slate-200/80">' +
            '<button type="button" data-act="v238-tog-teacher" class="bd sf-slim-act w-full justify-center !py-1.5">▲ Hide AI Teacher</button>' +
          '</div>' +
        '</div>';
    } else {
      var sugRow = !sug ? '' :
        '<div class="flex flex-wrap items-center justify-between gap-1.5 pb-1.5 mb-1.5 border-b border-amber-300/60">' +
          '<div class="min-w-0 flex-1">' +
            '<span class="tg ' + (sug.fitsToday ? 'bg-amber-200 text-amber-950' : 'bg-indigo-600 text-white') + ' mr-1.5">' + (sug.fitsToday ? 'TIME-AWARE AI TEACHER' : 'GAP SUGGESTION') + '</span>' +
            '<strong class="text-slate-900">Top Weakness: ' + esc(sug.cat) + ' (' + sug.weight + '×)</strong> ' +
            '<span class="text-[11px] text-slate-700">— ' +
              (sug.fitsToday
                ? ('~' + sug.todayFree + 'm open before ' + esc(sug.cutoffHm) + '. Slot ' + sug.dur + 'm ' + esc(sug.subName) + '?')
                : ('Pre-' + esc(sug.cutoffHm) + ' full (~' + sug.todayFree + 'm left). Swap focus in-place (0m)' + (sug.altDay ? (' or queue on ' + esc(sug.altDay.label)) : '') + '?')) +
            '</span>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1 shrink-0">' +
            (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-toggle !px-2.5">🔄 Swap In-Place (0m)</button>' : '') +
            (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-toggle !px-2.5">' + (sug.fitsToday ? ('✅ +' + sug.dur + 'm Today') : ('✅ ' + esc(sug.altDay.id))) + '</button>' : '') +
            '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="bg sf-slim-toggle !px-2" title="Dismiss suggestion">&times;</button>' +
          '</div>' +
        '</div>';

      expandedBody =
        '<div class="v238-teach-expanded v238-teach-box text-xs">' +
          sugRow +
          '<div class="flex flex-wrap items-start justify-between gap-2">' +
            '<div class="min-w-0 flex-1 text-[11px] leading-snug v238-clamp-2">' +
              '<span class="tg bg-indigo-100 text-indigo-900 mr-1.5">' + esc(tm.sprintBadge) + '</span>' +
              '<span class="text-slate-700 font-semibold">' + esc(tm.sprintFocus) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              '<button type="button" data-act="v22-ai-adapt-plan" class="bd sf-slim-toggle !px-2.5">' + (tm.busyAdapt ? '⏳ Adapting…' : '✨ Adapt Dates') + '</button>' +
            '</div>' +
          '</div>' +
          (tm.paceStripHtml || '') +
          '<div class="pt-1.5 mt-1.5 border-t border-amber-300/50 flex justify-end">' +
            '<button type="button" data-act="v238-tog-teacher" class="bg sf-slim-toggle !px-3">▲ Hide AI Teacher</button>' +
          '</div>' +
        '</div>';
    }

    return {
      urgency: urgency,
      html: '<div id="v238-teacher-subdrawer" class="v238-teach-wrap' + (isOpen ? '' : ' is-condensed') + '">' +
        condensedBar +
        expandedBody +
      '</div>'
    };
  }

  /* Wrap TELC.views.command to mount the Unified Lean Flow + Free Window + Gap Popover + AI Teacher Card */
  var prevCmdView = TELC.views.command;
  TELC.views.command = function () {
    var isPh = isPhoneDevice();
    if (!isPh) flowUi.mini = false;

    var html = prevCmdView.apply(this, arguments);
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = html;

      var flowSec = tpl.content.querySelector('#v234-sticky-flow') ||
                    (tpl.content.querySelector('[data-sched-gap]') && tpl.content.querySelector('[data-sched-gap]').closest('section, .cd'));
      if (!flowSec) return html;

      var prevSib = flowSec.previousElementSibling;
      if (prevSib && prevSib.id === 'v234-flow-sentinel') {
        prevSib.parentNode.removeChild(prevSib);
      }

      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      var sch = (TELC.DaySolver && d) ? (TELC.DaySolver.getLastSolved(d.id) || TELC.DaySolver.solve(d)) : null;
      var meta = (sch && sch.meta) || {
        isToday: true, gapMin: 10, studyCutoffHm: '18:15', bedHm: '22:15', endOfDayLabel: '22:15',
        spillMin: 0, driftMin: 0, firstPending: null, hasAnyOverride: false,
        preDinnerFreeMin: 0, freedTodayMin: 0, isPostExam: false, isCareerMode: false
      };

      var shufActive = Boolean(TELC.DaySolver && typeof TELC.DaySolver.isShuffleMode === 'function' && TELC.DaySolver.isShuffleMode());
      var drawerHtml = (TELC.DaySolver && typeof TELC.DaySolver.renderQuickAddDrawer === 'function')
        ? (TELC.DaySolver.renderQuickAddDrawer() || '')
        : '';
      if (drawerHtml || flowUi.gapOpen) flowUi.mini = false;

      var clockStr = nowHm();
      var scrollYNow = window.scrollY || window.pageYOffset || 0;
      var iconsOn = Boolean(TELC.state && TELC.state.phoneSchedActionsIcons);

      /* Build Teacher Sub-Drawer & Urgency State FIRST so Mini-Pill & Expanded Bar share it */
      var teacherInfo = buildTeacherSubDrawerInfo(d ? d.id : '', isPh, scrollYNow, sch, meta);
      var teachUrgency = teacherInfo.urgency;

      /* Merged Free Window Capacity Pill */
      var freeCapMin = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
      var showFreeBadge = Boolean((!d || !d.isLifeOnly || meta.isPostExam || meta.isCareerMode) && freeCapMin >= 15);
      var freeBadgeFull = showFreeBadge
        ? '<span class="tg bg-emerald-600 text-white shrink-0" title="' + (meta.preDinnerFreeMin || 0) + 'm unscheduled capacity before ' + esc(meta.studyCutoffHm) + '">🟢 +' + freeCapMin + 'm Free</span>'
        : '';
      var freeBadgeMini = showFreeBadge
        ? '<span class="tg bg-emerald-600 text-white shrink-0">+' + freeCapMin + 'm</span>'
        : '';

      /* Drift & Cutoff Badges (Locked Widths, Zero Jitter!) */
      var driftBadgeFull = !meta.firstPending
        ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">✓ Done</span>'
        : meta.isToday
          ? (meta.driftMin > 10
              ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300 shrink-0">⏳ ' + meta.driftMin + 'm Behind &bull; Next ' + esc(meta.firstPending.startHm) + '</span>'
              : meta.driftMin < -15
                ? '<span class="tg bg-indigo-100 text-indigo-800 border border-indigo-200 shrink-0">⚡ ' + Math.abs(meta.driftMin) + 'm Ahead &bull; Next ' + esc(meta.firstPending.startHm) + '</span>'
                : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">✓ On Track &bull; Next ' + esc(meta.firstPending.startHm) + '</span>')
          : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200 shrink-0">🗓️ Starts ' + esc(meta.firstPending.startHm) + '</span>';

      var miniCircleBadge = !meta.firstPending
        ? buildMiniBadgeHtml('✓', 'Done', 'bg-emerald-100 text-emerald-900 border border-emerald-300')
        : (meta.isToday && meta.driftMin > 10
            ? buildMiniBadgeHtml('⏳', '+' + meta.driftMin + 'm', 'bg-amber-100 text-amber-950 border border-amber-300')
            : buildMiniBadgeHtml('✓', meta.firstPending.startHm, 'bg-emerald-100 text-emerald-900 border border-emerald-300'));

      var spillBadge = meta.spillMin > 0
        ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300 shrink-0">⚠️ +' + meta.spillMin + 'm &gt;' + esc(meta.bedHm) + '</span>'
        : '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">🍽️ ' + esc(meta.studyCutoffHm) + (isPh ? '' : (' &bull; 🌙 ' + esc(meta.endOfDayLabel))) + '</span>';

      var miniTeacherAlertBtn = teachUrgency
        ? '<button type="button" data-act="v2395-open-phone-teacher" class="v2395-mini-teach-btn ' + (teachUrgency === 'critical' ? 'is-critical' : 'is-important') + '" title="Open AI Teacher Alert">🎓<span>!</span></button>'
        : '';

      var icoCoffee = getIco('coffee', '☕');
      var icoAppt = getIco('plusCal', '📅');
      var icoTask = getIco('plusChk', '✅');

      /* 1. Sticky Shuffle Morph Row (Phone Shuffle Mode) */
      var shuffleMorphRow =
        '<div class="v2354-flow-shuffle-row">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            '<span class="tg bg-indigo-600 text-white shrink-0">🔀 SHUFFLE</span>' +
            '<span class="text-[11px] font-extrabold text-slate-800 truncate">Drag ☰ or tap ↑↓</span>' +
          '</div>' +
          '<div class="flex items-center gap-1.5 shrink-0">' +
            '<button type="button" data-act="reset-order" class="bg sf-slim-act !px-2.5" title="Reset card order">↺ Reset</button>' +
            '<button type="button" data-act="v235-shuf-done" class="bp sf-slim-act !px-3" title="Finish shuffling">✓ Done</button>' +
          '</div>' +
        '</div>';

      /* 2. Active-Scroll Mini-Pill Row (Phone while scrolling — includes [🎓!] when urgent!) */
      var miniRowHtml =
        '<div class="v2353-flow-mini-row items-center justify-between gap-1.5 w-full">' +
          '<div class="v2355-mini-left">' +
            '<span id="sched-live-clock-mini" class="font-mono text-[11px] font-extrabold text-slate-800 shrink-0">⏱️ ' + esc(clockStr) + '</span>' +
            miniCircleBadge +
            freeBadgeMini +
            miniTeacherAlertBtn +
          '</div>' +
          '<div class="v2355-mini-btns">' +
            '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-icon" title="+ Add Break" aria-label="Add Break">' + icoCoffee + '</button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-icon" title="+ Add Appointment" aria-label="Add Appointment">' + icoAppt + '</button>' +
            '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-icon" title="+ Add Task" aria-label="Add Task">' + icoTask + '</button>' +
            buildGapButtonAndPopoverHtml(meta.gapMin, true) +
          '</div>' +
        '</div>';

      /* 3. Expanded Flow + Actions + Merged AI Teacher Body */
      var fullBodyHtml = '';
      if (isPh) {
        var phActionsRow = iconsOn
          ? '<div class="v238-act-row pt-1.5 border-t border-indigo-200/70">' +
              '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-icon v238-grow-btn" title="+ Add Break">' + icoCoffee + '</button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-icon v238-grow-btn" title="+ Add Appointment">' + icoAppt + '</button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-icon v238-grow-btn" title="+ Add Task">' + icoTask + '</button>' +
              '<button type="button" data-act="v2353-tog-act-icons" class="bg sf-slim-toggle shrink-0" title="Show text labels">🔤</button>' +
              (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg sf-slim-toggle !text-rose-700 !border-rose-200 shrink-0" title="Reset schedule overrides">↺</button>' : '') +
            '</div>'
          : '<div class="v238-act-row pt-1.5 border-t border-indigo-200/70">' +
              '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-act v238-grow-btn !border-sky-300 !text-sky-950">' + icoCoffee + '<span>+ Break</span></button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-act v238-grow-btn">' + icoAppt + '<span>+ Appt</span></button>' +
              '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-act v238-grow-btn">' + icoTask + '<span>+ Task</span></button>' +
              '<button type="button" data-act="v2353-tog-act-icons" class="bg sf-slim-toggle shrink-0" title="Compact icon buttons">🎛️</button>' +
              (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg sf-slim-toggle !text-rose-700 !border-rose-200 shrink-0" title="Reset schedule overrides">↺</button>' : '') +
            '</div>';

        /* Deterministic 2-Row Status Header on Phone:
           Row 1: Clock (Left) <---> Behind Pill (Flush Right!)
           Row 2: +Free & 18:15 (Left) <---> Gap Button (Flush Right!) — ZERO jumping! */
        fullBodyHtml =
          '<div class="v2353-flow-full-body space-y-1.5">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span id="sched-live-clock" class="font-mono text-xs font-extrabold text-slate-900 shrink-0">⏱️ ' + esc(clockStr) + '</span>' +
              driftBadgeFull +
            '</div>' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<div class="flex items-center gap-1.5 min-w-0">' +
                freeBadgeFull +
                spillBadge +
              '</div>' +
              buildGapButtonAndPopoverHtml(meta.gapMin, true) +
            '</div>' +
            phActionsRow +
            drawerHtml +
            teacherInfo.html +
          '</div>';
      } else {
        /* Desktop fallback (transformed into PC Left Flow Sidebar by Module 25/03) */
        fullBodyHtml =
          '<div class="v2353-flow-full-body space-y-1.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-2">' +
              '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
                '<span class="text-xs font-extrabold text-slate-900">⏱️ Flow</span>' +
                '<span id="sched-live-clock" class="font-mono text-[11px] font-bold text-slate-500">(' + esc(clockStr) + ')</span>' +
                driftBadgeFull +
                freeBadgeFull +
                spillBadge +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
                '<button type="button" data-act="v227-qa-open" data-mode="break" class="bg sf-slim-act !border-sky-300 !text-sky-950">' + icoCoffee + '<span>+ Add Break</span></button>' +
                '<button type="button" data-act="v227-qa-open" data-mode="appt" class="br sf-slim-act">' + icoAppt + '<span>+ Add Appointment</span></button>' +
                '<button type="button" data-act="v227-qa-open" data-mode="task" class="bp sf-slim-act">' + icoTask + '<span>+ Add Task</span></button>' +
                buildGapButtonAndPopoverHtml(meta.gapMin, false) +
                (meta.hasAnyOverride ? '<button type="button" data-act="sched-reset-times" class="bg sf-slim-act !text-rose-700 !border-rose-200" title="Restore default times &amp; gaps">↺ Reset</button>' : '') +
              '</div>' +
            '</div>' +
            drawerHtml +
            teacherInfo.html +
          '</div>';
      }

      var newFlowSec = document.createElement('section');
      newFlowSec.id = 'v2353-flow-card';
      newFlowSec.className = 'cd !py-2.5 !px-3 ' +
        (meta.spillMin > 0 ? 'is-spill-alert !border-rose-300 ' : '!border-slate-200 ') +
        (isPh && flowUi.mini && !shufActive ? 'is-flow-mini ' : '') +
        (isPh && shufActive ? 'is-shuffle-sticky ' : '') +
        (scrollYNow > 24 ? 'is-scrolled-stuck' : '');
      newFlowSec.innerHTML = shuffleMorphRow + miniRowHtml + fullBodyHtml;
      flowSec.parentNode.replaceChild(newFlowSec, flowSec);

      return tpl.innerHTML;
    } catch (err) {
      console.warn('[v238-unified-flow]', err);
      return html;
    }
  };

  /* =====================================================================
     OSCILLATION-PROOF PHONE SCROLL AUTO-MINIMISE / AUTO-EXPAND ENGINE
     ===================================================================== */
  function hasBlockingOverlayInFlow(card) {
    if (!card) return false;
    if (flowUi.gapOpen) return true;
    if (card.classList.contains('is-shuffle-sticky')) return true;
    if (card.querySelector('[data-act="v227-qa-close"], #v227-qa-title')) return true;
    var ae = document.activeElement;
    return Boolean(ae && card.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
  }

  function setPhoneFlowMiniDom(makeMini) {
    if (!isPhoneDevice()) makeMini = false;
    var nextMini = Boolean(makeMini);
    var card = document.getElementById('v2353-flow-card');
    if (flowUi.mini === nextMini && (!card || card.classList.contains('is-flow-mini') === nextMini)) {
      return;
    }
    /* Lock scroll listener for 280ms so sticky height change never triggers a feedback loop! */
    flowUi.layoutLockUntil = Date.now() + 280;
    flowUi.mini = nextMini;
    flowUi.restY = window.scrollY || window.pageYOffset || 0;
    if (card) {
      card.classList.toggle('is-flow-mini', nextMini);
    }
  }

  function scheduleAutoExpandOnIdle(delayMs) {
    if (flowUi.expandTimer) clearTimeout(flowUi.expandTimer);
    flowUi.expandTimer = setTimeout(function () {
      flowUi.expandTimer = null;
      if (!TELC.state || TELC.state.activeTab !== 'command' || !isPhoneDevice()) return;
      if (flowUi.touchDown) {
        /* Finger still touching screen -> wait until lifted */
        scheduleAutoExpandOnIdle(180);
        return;
      }
      var card = document.getElementById('v2353-flow-card');
      if (!card || card.classList.contains('is-shuffle-sticky')) return;
      setPhoneFlowMiniDom(false);
    }, delayMs || 340);
  }

  window.addEventListener('touchstart', function () {
    flowUi.touchDown = true;
    if (flowUi.expandTimer) { clearTimeout(flowUi.expandTimer); flowUi.expandTimer = null; }
  }, { passive: true });

  function onTouchRelease() {
    if (!flowUi.touchDown) return;
    flowUi.touchDown = false;
    if (isPhoneDevice() && flowUi.mini) {
      scheduleAutoExpandOnIdle(260);
    }
  }
  window.addEventListener('touchend', onTouchRelease, { passive: true });
  window.addEventListener('touchcancel', onTouchRelease, { passive: true });
  window.addEventListener('pointerup', onTouchRelease, { passive: true });

  window.addEventListener('scroll', function () {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    var card = document.getElementById('v2353-flow-card');
    if (!card) return;

    var y = window.scrollY || window.pageYOffset || 0;
    card.classList.toggle('is-scrolled-stuck', y > 24);

    if (!isPhoneDevice()) {
      /* Desktop: Flow stays expanded; auto-condense AI Teacher sub-drawer when scrolled deep down */
      if (card.classList.contains('is-flow-mini')) card.classList.remove('is-flow-mini');
      var tSub = document.getElementById('v238-teacher-subdrawer');
      if (tSub && flowUi.desktopTeacherManual === null) {
        if (y > 220 && !tSub.classList.contains('is-condensed')) {
          tSub.classList.add('is-condensed');
        } else if (y < 90 && tSub.classList.contains('is-condensed')) {
          tSub.classList.remove('is-condensed');
        }
      }
      flowUi.lastScrollY = y;
      return;
    }

    /* Phone Scroll Physics: ignore synthetic scroll events during layout-lock window */
    if (Date.now() < flowUi.layoutLockUntil) {
      flowUi.lastScrollY = y;
      flowUi.restY = y;
      return;
    }

    flowUi.lastScrollY = y;
    if (hasBlockingOverlayInFlow(card)) {
      flowUi.restY = y;
      return;
    }

    /* 1. Auto-minimise shortly after scrolling starts (>= 14px movement from rest) */
    if (!flowUi.mini && Math.abs(y - flowUi.restY) >= 14) {
      if (!flowUi.minTimer) {
        flowUi.minTimer = setTimeout(function () {
          flowUi.minTimer = null;
          var cNow = document.getElementById('v2353-flow-card');
          if (cNow && !hasBlockingOverlayInFlow(cNow)) {
            setPhoneFlowMiniDom(true);
            scheduleAutoExpandOnIdle(340);
          }
        }, 35);
      }
    }

    /* 2. Re-debounce auto-expand timer so it expands cleanly once scrolling stops */
    scheduleAutoExpandOnIdle(340);
  }, { passive: true });

  /* Auto-close Floating Gap Popover on outside tap or Escape, and auto-collapse Arch on preset change */
  document.addEventListener('pointerdown', function (ev) {
    if (!flowUi.gapOpen) return;
    var wrap = ev.target && ev.target.closest ? ev.target.closest('[data-v238-gap-wrap]') : null;
    if (!wrap) {
      flowUi.gapOpen = false;
      var pop = document.getElementById('v238-gap-popover');
      if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && flowUi.gapOpen) {
      flowUi.gapOpen = false;
      TELC.renderMain();
    }
  });

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'apply-preset') {
      v235CmdUi.archOpen = false;
    }
    if ((act === 'nav' && btn.getAttribute('data-tab') === 'command') ||
        act === 'day-step' || act === 'jump-day' || act === 'phone-jump-today') {
      flowUi.mini = false;
      flowUi.gapOpen = false;
      flowUi.restY = 0;
    }
  }, true);

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-v235-preset-sel')) {
      v235CmdUi.archOpen = false;
    } else if (t.id === 'day-select') {
      flowUi.mini = false;
      flowUi.gapOpen = false;
      flowUi.restY = 0;
    }
  }, true);

  TELC.v238FocusUnifiedTeacher = function () {
    if (isPhoneDevice()) {
      flowUi.mini = false;
      flowUi.phoneTeacherOpen = true;
    } else {
      flowUi.desktopTeacherManual = true;
    }
    TELC.renderMain();
    requestAnimationFrame(function () {
      var sub = document.getElementById('v238-teacher-subdrawer');
      if (sub) {
        sub.classList.remove('v2354-sprint-focus');
        void sub.offsetWidth;
        sub.classList.add('v2354-sprint-focus');
        setTimeout(function () { if (sub) sub.classList.remove('v2354-sprint-focus'); }, 2200);
      }
    });
  };

  TELC.registerActions({
    'v238-tog-arch': function () {
      v235CmdUi.archOpen = !v235CmdUi.archOpen;
      TELC.renderMain();
    },
    'v238-tog-gap-pop': function () {
      flowUi.gapOpen = !flowUi.gapOpen;
      if (flowUi.gapOpen) flowUi.mini = false;
      TELC.renderMain();
    },
    'v238-pick-gap': function (el) {
      var g = Math.max(0, Math.min(30, Number(el.getAttribute('data-gap')) || 0));
      flowUi.gapOpen = false;
      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (d) {
        TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {};
        TELC.state.dayTransitionMin[d.id] = g;
        TELC.saveState(true);
      }
      TELC.renderMain();
      TELC.showToast('↔ Transition Gap: ' + g + 'm', g === 0 ? 'Back-to-back blocks (0m gap).' : (g + 'm breathing room between movable blocks.'), false);
    },
    'v2395-open-phone-teacher': function () {
      flowUi.mini = false;
      flowUi.phoneTeacherOpen = true;
      TELC.renderMain();
    },
    'v238-tog-teacher': function () {
      if (isPhoneDevice()) {
        flowUi.phoneTeacherOpen = !flowUi.phoneTeacherOpen;
      } else {
        var sub = document.getElementById('v238-teacher-subdrawer');
        var curOpen = sub ? !sub.classList.contains('is-condensed') : true;
        flowUi.desktopTeacherManual = !curOpen;
      }
      TELC.renderMain();
    },
    'v2353-flow-collapse': function () {
      setPhoneFlowMiniDom(true);
    },
    'v2353-flow-expand': function () {
      setPhoneFlowMiniDom(false);
    },
    'v2353-tog-act-icons': function () {
      TELC.state.phoneSchedActionsIcons = !TELC.state.phoneSchedActionsIcons;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });

  /* Keep both live clocks synced cleanly */
  setInterval(function () {
    if (document.visibilityState === 'hidden') return;
    var hm = nowHm();
    var mc = document.getElementById('sched-live-clock-mini');
    if (mc) mc.textContent = '⏱️ ' + hm;
    var fc = document.getElementById('sched-live-clock');
    if (fc) fc.textContent = isPhoneDevice() ? ('⏱️ ' + hm) : hm;
  }, 10000);

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    syncStickyTopOffset();
    prevRenderMain.apply(this, arguments);
    syncStickyTopOffset();
  };

  window.addEventListener('resize', syncStickyTopOffset, { passive: true });
  setTimeout(syncStickyTopOffset, 60);
})();

/* __V238_MP3_TIMELINE_HDR_AND_START_NOW_MODAL__ */
(function initV238StartNowDecisionModal() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var activeBid = '';

  function ensureModalHost() {
    var host = document.getElementById('v238-start-now-overlay');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v238-start-now-overlay';
      host.className = 'v238-sn-overlay hidden no-print';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      document.body.appendChild(host);

      host.addEventListener('click', function (ev) {
        if (ev.target === host) closeStartNowModal();
      });
    }
    return host;
  }

  function closeStartNowModal() {
    activeBid = '';
    var host = document.getElementById('v238-start-now-overlay');
    if (host) {
      host.classList.add('hidden');
      host.innerHTML = '';
    }
  }

  function openStartNowModal(bid) {
    if (!bid || !TELC.DaySolver || typeof TELC.DaySolver.previewStartCard !== 'function') return;
    var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
    var info = TELC.DaySolver.previewStartCard(d, bid);
    if (!info || !info.block) return;

    activeBid = bid;
    var host = ensureModalHost();
    var earlier = info.earlierPending || [];
    var earlierNames = earlier.slice(0, 2).map(function (x) { return x.title; }).join(', ');
    if (earlier.length > 2) earlierNames += ' +' + (earlier.length - 2) + ' more';

    var rotateBanner = !earlier.length ? '' :
      '<div class="p-2 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-950 font-semibold leading-snug">' +
        '🔄 Earlier unchecked card' + (earlier.length > 1 ? 's' : '') + ' (<strong>' + esc(earlierNames) + '</strong>) will queue right after this block.' +
      '</div>';

    host.innerHTML =
      '<div class="v238-sn-dialog space-y-3 text-xs">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white">⏩ START CARD NOW</span>' +
              '<span class="font-mono text-[11px] font-extrabold text-indigo-700">' + esc(info.snapHm) + '</span>' +
            '</div>' +
            '<h3 class="text-sm font-extrabold mt-1 leading-snug">' + esc(info.block.title) + '</h3>' +
          '</div>' +
          '<button type="button" data-act="v238-start-now-close" class="bg !py-0.5 !px-2 !text-sm font-black shrink-0" aria-label="Close">&times;</button>' +
        '</div>' +
        rotateBanner +
        '<div class="space-y-2">' +
          '<button type="button" data-act="v238-start-now-confirm" data-bid="' + esc(bid) + '" data-mode="resume" class="v238-sn-opt">' +
            '<span class="text-base leading-none mt-0.5 shrink-0">⏩</span>' +
            '<div class="min-w-0">' +
              '<div class="font-extrabold text-xs">Keep normal breathing room &amp; durations</div>' +
              '<div class="text-[11px] text-slate-600 mt-0.5 leading-snug">Starts at <strong>' + esc(info.snapHm) + '</strong> &bull; Preserves your <strong>' + info.gapMin + 'm</strong> gaps &amp; full study/break lengths.</div>' +
            '</div>' +
          '</button>' +
          '<button type="button" data-act="v238-start-now-confirm" data-bid="' + esc(bid) + '" data-mode="catchback" class="v238-sn-opt is-catch">' +
            '<span class="text-base leading-none mt-0.5 shrink-0">⚡</span>' +
            '<div class="min-w-0">' +
              '<div class="font-extrabold text-xs">I&rsquo;m running behind &mdash; fit everything before ' + esc(info.cutoffHm) + '</div>' +
              '<div class="text-[11px] text-slate-600 mt-0.5 leading-snug">Starts at <strong>' + esc(info.snapHm) + '</strong> &bull; Tightens gaps/breaks first &amp; scales study to protect Evening Sanctuary.</div>' +
            '</div>' +
          '</button>' +
        '</div>' +
        '<div class="flex justify-end pt-1">' +
          '<button type="button" data-act="v238-start-now-close" class="bg !py-1 !px-3">Cancel</button>' +
        '</div>' +
      '</div>';

    host.classList.remove('hidden');
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && activeBid) {
      ev.preventDefault();
      closeStartNowModal();
    }
  });

  TELC.openStartNowPrompt = openStartNowModal;

  TELC.registerActions({
    'v238-start-now-open': function (el) {
      var bid = el.getAttribute('data-bid') || '';
      openStartNowModal(bid);
    },
    'v238-start-now-close': function () {
      closeStartNowModal();
    },
    'v238-start-now-confirm': function (el) {
      var bid = el.getAttribute('data-bid') || activeBid;
      var mode = el.getAttribute('data-mode') === 'catchback' ? 'catchback' : 'resume';
      closeStartNowModal();
      if (TELC.actions && typeof TELC.actions['v238-clear-card-more'] === 'function') {
        TELC.actions['v238-clear-card-more']();
      }
      if (bid && TELC.DaySolver && typeof TELC.DaySolver.startCardFromHere === 'function') {
        var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
        TELC.DaySolver.startCardFromHere(d, bid, mode);
      }
    }
  });
})();

/* __V2391_RAIL_LAYOUT_ENGINE__ */
(function initV2391ResponsiveRailEngine() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  TELC.registerDefaults({
    studyDeskRailMode: 'auto',
    hothDeskRailMode: 'auto',
    settingsDeskRailMode: 'auto',
    settingsRailAutoHover: false
  });

  var PC_WIDE_BREAKPOINT = 960;
  var PC_CMD_BREAKPOINT = 1100;
  var lastWasWide = (window.innerWidth || 1280) >= PC_WIDE_BREAKPOINT;
  var lastWasCmdWide = (window.innerWidth || 1280) >= PC_CMD_BREAKPOINT;

  function isDesktopMode() {
    return document.documentElement.getAttribute('data-device') === 'desktop';
  }

  function resolveDeskRailMode(prefKey, optBp) {
    var st = TELC.state || {};
    var val = st[prefKey] || 'auto';
    if (val === 'expanded' || val === 'collapsed') return val;
    var bp = Number(optBp) || (prefKey === 'commandDeskRailMode' ? PC_CMD_BREAKPOINT : PC_WIDE_BREAKPOINT);
    var w = window.innerWidth || document.documentElement.clientWidth || 1280;
    return w >= bp ? 'expanded' : 'collapsed';
  }

  function toggleDeskRailMode(prefKey, optBp) {
    var st = TELC.state;
    if (!st) return 'expanded';
    var cur = resolveDeskRailMode(prefKey, optBp);
    var next = (cur === 'expanded') ? 'collapsed' : 'expanded';
    st[prefKey] = next;
    TELC.saveState(false, true);
    requestAnimationFrame(function () {
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    });
    return next;
  }

  /* Belt-and-suspenders guard: ensure #study-subbar buttons keep centered icon + hidden label spans */
  function healStudySubbarDom() {
    var bar = document.getElementById('study-subbar');
    if (!bar || !bar.hasAttribute('data-v2381-rail')) return;
    var ctrl = bar.querySelector('.v2381-rail-ctrl-row');
    if (ctrl && bar.firstElementChild !== ctrl) {
      bar.insertBefore(ctrl, bar.firstElementChild);
    }
    Array.prototype.forEach.call(bar.querySelectorAll('button[data-act="study-sub"]'), function (btn) {
      if (!btn.classList.contains('v2381-mod-btn')) {
        var isAct = btn.className.indexOf('is-active') !== -1 || (TELC.state && btn.getAttribute('data-sub') === TELC.state.studySubTab);
        btn.className = 'v2381-mod-btn' + (isAct ? ' is-active' : '');
      }
      if (!btn.querySelector('.v2381-mod-lbl')) {
        var raw = (btn.getAttribute('data-tip') || btn.textContent || '').trim();
        var sp = raw.indexOf(' ');
        var ico = (sp > 0 && sp <= 5) ? raw.slice(0, sp).trim() : '👩‍🏫';
        var txt = (sp > 0 && sp <= 5) ? raw.slice(sp + 1).trim() : (raw || 'AI Teacher');
        btn.setAttribute('data-tip', ico + ' ' + txt);
        btn.innerHTML = '<span class="v2381-mod-ico">' + TELC.kit.esc(ico) + '</span><span class="v2381-mod-lbl truncate">' + TELC.kit.esc(txt) + '</span>';
      }
    });
  }

  function syncActiveTabAttr() {
    var tab = (TELC.state && TELC.state.activeTab) || 'command';
    document.documentElement.setAttribute('data-active-tab', tab);
    healStudySubbarDom();
  }

  TELC.RailLayout = {
    resolve: resolveDeskRailMode,
    toggle: toggleDeskRailMode,
    syncActiveTabAttr: syncActiveTabAttr,
    healStudySubbarDom: healStudySubbarDom
  };

  /* Auto-detect screen size changes across the 960px PC split-screen threshold (3B) */
  var rTimer = null;
  window.addEventListener('resize', function () {
    if (rTimer) clearTimeout(rTimer);
    rTimer = setTimeout(function () {
      rTimer = null;
      if (!isDesktopMode() || !TELC.state) return;
      var wNow = window.innerWidth || 1280;
      var nowWide = wNow >= PC_WIDE_BREAKPOINT;
      var nowCmdWide = wNow >= PC_CMD_BREAKPOINT;
      var crossed = (nowWide !== lastWasWide);
      var crossedCmd = (nowCmdWide !== lastWasCmdWide);
      lastWasWide = nowWide;
      lastWasCmdWide = nowCmdWide;
      if (crossed) {
        TELC.state.studyDeskRailMode = 'auto';
        TELC.state.hothDeskRailMode = 'auto';
        TELC.state.settingsDeskRailMode = 'auto';
      }
      if (crossedCmd) {
        TELC.state.commandDeskRailMode = 'auto';
      }
      var tab = TELC.state.activeTab;
      if ((crossed && (tab === 'study' || tab === 'household' || tab === 'settings')) || (crossedCmd && tab === 'command')) {
        TELC.renderMain();
      }
    }, 110);
  }, { passive: true });

  /* Wrap renderMain & renderStudyStage so data-active-tab and rail healing always stay in sync */
  var prevRM = TELC.renderMain;
  TELC.renderMain = function () {
    syncActiveTabAttr();
    prevRM.apply(this, arguments);
    syncActiveTabAttr();
  };

  if (typeof TELC.renderStudyStage === 'function') {
    var prevRS = TELC.renderStudyStage;
    TELC.renderStudyStage = function () {
      prevRS.apply(this, arguments);
      syncActiveTabAttr();
    };
  }

  syncActiveTabAttr();
  setTimeout(syncActiveTabAttr, 50);
})();

/* __V2392_PC_FLOW_SIDEBAR_AND_SVG__ */
/* __V2394_FLOW_STATUS_AUTO_DEBRIEF__ */
/* __V2396_PC_FLOW_INLINE_GAP_AND_LEAN_TEACHER__ */
(function initV2392PcFlowSidebar() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.registerDefaults({
    commandDeskRailMode: 'auto',
    commandRailAutoHover: false
  });

  var TEACHER_SVG = '<svg class="v2392-teacher-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">' +
    '<path d="M12 3L2.5 8l9.5 5 9.5-5L12 3z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>' +
    '<path d="M6.5 10.4v4.8c0 1.9 2.5 3.5 5.5 3.5s5.5-1.6 5.5-3.5v-4.8" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M20.5 8.5v5.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/>' +
    '<circle cx="20.5" cy="14.6" r="1.25" fill="currentColor"/>' +
  '</svg>';

  TELC.v2392TeacherSvg = TEACHER_SVG;

  /* Ephemeral PC Flow Sidebar UI & Auto-Check state — zero passive Cloud Sync dirtying! */
  var pcUi = TELC.v2392PcFlowUi = {
    coachAdviceOpen: false,
    teacherPopOpen: false,
    lastAdaptSig: '',
    debriefCheckedDay: ''
  };

  function isPhoneDevice() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function nowHm() {
    var n = new Date();
    return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }

  function getIco(name, fb) {
    return (TELC.icon ? TELC.icon(name) : fb);
  }

  function isStaticGoalOrSprintPill(txt) {
    if (!txt) return true;
    if (/AI TEACHER & PACE/i.test(txt)) return true;
    if (/^🎯/.test(txt) || /→\s*(?:A2|B1|B2|C1)\b/i.test(txt)) return true;
    if (/Balanced.*Sprint|4-Phase Sprint/i.test(txt)) return true;
    return false;
  }

  /* Parse renderCommandPaceStrip() cleanly: omit static Goal/Sprint pills (1B), extract telemetry pills, homework button & Pace Debrief */
  function extractPaceStripParts(paceStripHtml) {
    var out = { pills: [], buttons: [], adviceText: '', debriefHtml: '', debriefAct: '', debriefIsOpen: false };
    if (!paceStripHtml) return out;
    var tpl = document.createElement('template');
    tpl.innerHTML = String(paceStripHtml);

    var root = tpl.content.querySelector('.v228-pace-strip') || tpl.content;
    var topBar = root.firstElementChild || root;

    Array.prototype.slice.call(topBar.querySelectorAll('.tg')).forEach(function (tg) {
      var txt = (tg.textContent || '').trim();
      if (isStaticGoalOrSprintPill(txt)) return;
      out.pills.push(tg.outerHTML);
    });

    Array.prototype.slice.call(topBar.querySelectorAll('button[data-act]')).forEach(function (btn) {
      var act = btn.getAttribute('data-act') || '';
      var lbl = (btn.textContent || '').trim();
      if (/debrief/i.test(act) || /Pace Debrief|Hide Debrief/i.test(lbl)) {
        out.debriefAct = act;
        out.debriefIsOpen = /Hide/i.test(lbl);
        return;
      }
      if (act === 'v22-ai-adapt-plan') return;
      var clone = btn.cloneNode(true);
      var isPri = /\bbp\b|\bba\b/.test(clone.className || '');
      clone.className = (isPri ? 'bp' : 'bg') + ' sf-slim-act !px-2.5 flex-1';
      out.buttons.push(clone.outerHTML);
    });

    Array.prototype.slice.call(root.children).forEach(function (ch) {
      if (ch.tagName === 'P') {
        var t = (ch.textContent || '').replace(/\s+/g, ' ').trim();
        if (t) out.adviceText += (out.adviceText ? ' ' : '') + t;
      } else if (ch !== topBar && ch.tagName === 'DIV') {
        out.debriefHtml += ch.outerHTML;
      }
    });

    if (!out.adviceText) {
      Array.prototype.slice.call(root.querySelectorAll('p')).forEach(function (p) {
        if (p.closest('.sc') && out.debriefHtml) return;
        var t2 = (p.textContent || '').replace(/\s+/g, ' ').trim();
        if (t2) out.adviceText += (out.adviceText ? ' ' : '') + t2;
      });
    }

    return out;
  }

  function buildLivePaceDebriefFallback(d, sch, meta, tm) {
    var dayId = (d && d.id) || '';
    var met = (TELC.StudyTelemetry && typeof TELC.StudyTelemetry.getMetrics === 'function')
      ? TELC.StudyTelemetry.getMetrics(dayId)
      : null;
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 240);
    var loggedOut = met ? (Number(met.outMin) || 0) : 0;
    var loggedRep = met ? (Number(met.repMin) || 0) : 0;
    var loggedInp = met ? (Number(met.inpMin) || 0) : 0;
    var loggedTot = loggedOut + loggedRep + loggedInp;
    var vaultCnt = Number(tm && tm.vaultCnt) || 0;
    var daysLeft = (tm && typeof tm.daysLeft === 'number') ? tm.daysLeft : 18;

    var statusLine = '';
    if (meta && meta.isToday && meta.driftMin >= 45) {
      statusLine = 'Schedule is ' + meta.driftMin + 'm behind clock — use ⏩ Start Now (Fit before ' + esc(meta.studyCutoffHm || '18:15') + ') on your next block to compress gaps/breaks without touching Sanctuary.';
    } else if (targetTot > 0 && loggedTot < Math.round(targetTot * 0.35) && (new Date().getHours() >= 12) && meta && meta.isToday) {
      statusLine = 'Logged ' + loggedTot + '/' + targetTot + 'm so far today (' + Math.round((loggedTot / Math.max(1, targetTot)) * 100) + '%). Prioritize 1 timed Output block (60% weight) + top Vault repair.';
    } else {
      statusLine = 'Pacing is stable (' + loggedTot + '/' + targetTot + 'm logged • ' + (daysLeft >= 0 ? (daysLeft + 'd to exam') : 'C1 Runway') + '). Maintain your 60/25/15 Output/Repair/Input balance.';
    }

    return '<div class="space-y-1 text-[11px] text-slate-700 leading-relaxed">' +
      '<div class="flex flex-wrap items-center justify-between gap-1">' +
        '<strong class="text-slate-900">📊 Pace Debrief:</strong>' +
        '<span class="font-mono text-[10px] text-slate-500">Out ' + loggedOut + 'm • Rep ' + loggedRep + 'm • Inp ' + loggedInp + 'm' + (vaultCnt ? (' • Vault ' + vaultCnt) : '') + '</span>' +
      '</div>' +
      '<div>' + statusLine + '</div>' +
    '</div>';
  }

  function maybeAutoTriggerAdaptAndDebrief(d, meta, tm, parts) {
    if (!TELC.state || TELC.state.activeTab !== 'command' || !d || !tm || tm.isLifeOnly) return;
    var st = TELC.state;

    var ad = st.v22AiAdaptation;
    var datesNeedAdapt = Boolean(!ad || ad.start !== st.studyStartDate || ad.exam !== st.examDate);
    var adaptSig = String(st.studyStartDate || '') + '|' + String(st.examDate || '');
    if (datesNeedAdapt && pcUi.lastAdaptSig !== adaptSig && TELC.hasPersonalKey && TELC.hasPersonalKey() && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
      pcUi.lastAdaptSig = adaptSig;
      setTimeout(function () {
        if (typeof TELC.v22RunAiAdaptation === 'function' && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
          TELC.v22RunAiAdaptation();
        }
      }, 140);
    }

    if (parts && parts.debriefAct && !parts.debriefIsOpen && !parts.debriefHtml && pcUi.debriefCheckedDay !== d.id) {
      pcUi.debriefCheckedDay = d.id;
      var actFn = TELC.actions && TELC.actions[parts.debriefAct];
      if (typeof actFn === 'function') {
        setTimeout(function () {
          try { actFn(document.createElement('button')); } catch (e) {}
        }, 80);
      }
    }
  }

  function evaluateCoachUrgency(sch, meta, tm, parts) { /* __V2436_COACH_NO_CMD_DRIFT__ */ if (TELC.state && TELC.state.activeTab === 'command') { return { level: 'calm', urgent: false, critical: false, badge: '👩‍🏫 AI Teacher', reason: '' }; }
    if (!tm || tm.isLifeOnly) return '';
    var combined = ((tm.sprintFocus || '') + ' ' + ((parts && parts.adviceText) || '') + ' ' + ((parts && parts.debriefHtml) || '')).replace(/<[^>]+>/g, ' ');
    if (meta && meta.spillMin > 0) return 'critical';
    if (meta && meta.isToday && meta.driftMin >= 60) return 'critical';
    if (/behind pace|critical|urgent|immediately|overrun|deficit/i.test(combined) && ((meta && meta.isToday && meta.driftMin >= 25) || Number(tm.vaultCnt) >= 25)) {
      return 'critical';
    }
    var targetTot = Math.max(0, Number(sch && sch.split && sch.split.total) || 0);
    if (meta && meta.isToday && targetTot >= 90 && (new Date().getHours() >= 13)) {
      var met = (TELC.StudyTelemetry && TELC.getCurrentDayObj && TELC.StudyTelemetry.getMetrics)
        ? TELC.StudyTelemetry.getMetrics(TELC.getCurrentDayObj().id)
        : null;
      var logged = met ? ((Number(met.outMin) || 0) + (Number(met.repMin) || 0) + (Number(met.inpMin) || 0)) : 0;
      if (logged < Math.round(targetTot * 0.25)) return 'critical';
    }
    if ((meta && meta.isToday && meta.driftMin >= 25) || (tm.sug && tm.sug.weight >= 10) || Number(tm.vaultCnt) >= 25 || /behind|shift your focus|weakness/i.test(combined)) {
      return 'important';
    }
    return '';
  }

  function buildCompactTeacherCardBody(d, sch, meta, tm, inPopover) {
    if (!tm || (tm.coachQuiet && !tm.isLifeOnly)) return { html: '', urgency: '' };
    if (tm.isLifeOnly) {
      return {
        urgency: '',
        html: '<div class="sc !p-2.5 space-y-2 text-xs">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<span class="tg bg-emerald-600 text-white">🌿 365-Day Life Mode</span>' +
          '</div>' +
          '<p class="text-[11px] text-slate-600 leading-snug">' + esc(tm.lifeNote) + '</p>' +
        '</div>'
      };
    }

    var parts = extractPaceStripParts(tm.paceStripHtml);
    maybeAutoTriggerAdaptAndDebrief(d, meta, tm, parts);
    var urgency = evaluateCoachUrgency(sch, meta, tm, parts);

    var sug = tm.sug;
    var sugCard = !sug ? '' :
      '<div class="p-2 rounded-xl bg-amber-50/90 border border-amber-300 space-y-1.5 text-[11px]">' +
        '<div class="flex items-start justify-between gap-1">' +
          '<div class="font-extrabold text-amber-950 leading-tight">🎯 Weakness: ' + esc(sug.cat) + ' (' + sug.weight + '×)</div>' +
          '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="text-slate-400 hover:text-slate-700 font-black px-1 leading-none" title="Dismiss">&times;</button>' +
        '</div>' +
        '<div class="text-[10.5px] text-slate-700 leading-snug">' +
          (sug.fitsToday
            ? ('~' + sug.todayFree + 'm open &lt;' + esc(sug.cutoffHm) + ' &bull; Slot ' + sug.dur + 'm ' + esc(sug.subName) + '?')
            : ('Pre-' + esc(sug.cutoffHm) + ' tight (~' + sug.todayFree + 'm) &bull; Swap 0m in-place?')) +
        '</div>' +
        '<div class="flex flex-wrap gap-1">' +
          (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-toggle !px-2 flex-1">🔄 Swap 0m</button>' : '') +
          (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-toggle !px-2 flex-1">' + (sug.fitsToday ? ('✅ +' + sug.dur + 'm Today') : ('✅ ' + esc(sug.altDay.id))) + '</button>' : '') +
        '</div>' +
      '</div>';

    var showAdvice = inPopover || Boolean(pcUi.coachAdviceOpen);
    var exclBadge = urgency === 'critical'
      ? '<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-black leading-none shadow-sm shrink-0" title="Critical Pace / Drift Alert">!</span>'
      : (urgency === 'important'
          ? '<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black leading-none shadow-sm shrink-0" title="Important Coach &amp; Pace Note">!</span>'
          : '');

    var debriefSectionHtml = parts.debriefHtml
      ? '<div class="pt-1.5 border-t border-slate-200/80">' + parts.debriefHtml + '</div>'
      : '<div class="pt-1.5 border-t border-slate-200/80">' + buildLivePaceDebriefFallback(d, sch, meta, tm) + '</div>';

    /* 1B: Lean live telemetry pills only (Balanced 4-Phase Sprint & A2-B1->C1 pills omitted!) */
    var html = '<div class="sc !p-2.5 space-y-2 text-xs">' +
      sugCard +
      (parts.pills.length ? '<div class="flex flex-wrap gap-1">' + parts.pills.join('') + '</div>' : '') +
      (parts.buttons.length ? '<div class="flex flex-wrap gap-1">' + parts.buttons.join('') + '</div>' : '') +
      (inPopover
        ? ''
        : '<button type="button" data-act="v2392-tog-coach-advice" class="w-full inline-flex items-center gap-1.5 text-left text-[11px] font-extrabold ' + (urgency === 'critical' ? 'text-rose-700' : 'text-indigo-700') + ' hover:underline pt-0.5">' +
            '<span>' + (showAdvice ? '▲ Hide Coach Advice' : '▾ Read Coach Advice') + '</span>' +
            exclBadge +
          '</button>') +
      (showAdvice
        ? '<div class="p-2 rounded-lg bg-white/85 border ' + (urgency === 'critical' ? 'border-rose-300' : 'border-slate-200/80') + ' space-y-2 text-[11px] text-slate-700 leading-relaxed">' +
            (tm.sprintFocus ? '<div><strong class="text-indigo-950">Sprint Focus:</strong> ' + esc(tm.sprintFocus) + '</div>' : '') +
            (parts.adviceText ? '<div><strong class="text-slate-900">Coach Advice:</strong> ' + esc(parts.adviceText) + '</div>' : '') +
            debriefSectionHtml +
            '<div class="flex justify-end pt-1 border-t border-slate-100">' +
              '<button type="button" data-act="v22-ai-adapt-plan" class="text-[10px] font-extrabold text-indigo-700 hover:underline">' + (tm.busyAdapt ? '⏳ Adapting…' : '🔄 Re-check Dates &amp; Pace') + '</button>' +
            '</div>' +
          '</div>'
        : '') +
    '</div>';

    return { html: html, urgency: urgency };
  }

  /* PC Floating Side Popover: ONLY for Quick-Add Forms (+Break/+Appt/+Task) & Minimised 54px Teacher Icon (ZERO Gap popup!) */
  function buildFloatingSidePopoverHtml(d, sch, meta, drawerHtml, tm, collapsed) {
    if (drawerHtml) {
      return '<div id="v2392-pc-flow-popover" class="v2392-pc-side-popover" role="dialog" aria-label="Quick Schedule Form">' +
        drawerHtml +
      '</div>';
    }
    if (collapsed && pcUi.teacherPopOpen && tm) {
      return '<div id="v2392-pc-flow-popover" class="v2392-pc-side-popover space-y-2 text-xs" style="width:min(380px, calc(100vw - 120px));" role="dialog" aria-label="AI Teacher &amp; Pace">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5 font-extrabold text-slate-900">' + TEACHER_SVG + '<span>AI Teacher &amp; Pace</span></div>' +
          '<button type="button" data-act="v2392-close-teacher-pop" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        buildCompactTeacherCardBody(d, sch, meta, tm, true).html +
      '</div>';
    }
    return '';
  }

  TELC.v2392TransformCommandPc = function (html) {
    if (isPhoneDevice()) return html;
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = html;

      var oldFlow = tpl.content.querySelector('#v2353-flow-card') || tpl.content.querySelector('#v234-sticky-flow');
      if (oldFlow && oldFlow.parentNode) {
        oldFlow.parentNode.removeChild(oldFlow);
      }

      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      var sch = (TELC.DaySolver && d) ? (TELC.DaySolver.getLastSolved(d.id) || TELC.DaySolver.solve(d)) : null;
      var meta = (sch && sch.meta) || {
        isToday: true, gapMin: 10, studyCutoffHm: '18:15', bedHm: '22:15', endOfDayLabel: '22:15',
        spillMin: 0, driftMin: 0, firstPending: null, hasAnyOverride: false,
        preDinnerFreeMin: 0, freedTodayMin: 0, isPostExam: false, isCareerMode: false
      };

      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('commandDeskRailMode', 1100) : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(TELC.state && TELC.state.commandRailAutoHover);

      var drawerHtml = (TELC.DaySolver && typeof TELC.DaySolver.renderQuickAddDrawer === 'function')
        ? (TELC.DaySolver.renderQuickAddDrawer() || '')
        : '';
      var tm = (typeof TELC.v238GetTeacherHubModel === 'function')
        ? TELC.v238GetTeacherHubModel(d ? d.id : '')
        : null;

      var clockStr = nowHm();
      var freeCapMin = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
      var showFree = Boolean((!d || !d.isLifeOnly || meta.isPostExam || meta.isCareerMode) && freeCapMin >= 15);

      var statusTip = clockStr + ' • ' +
        (!meta.firstPending ? 'All Complete' : (meta.isToday && meta.driftMin > 10 ? (meta.driftMin + 'm Behind (Next ' + meta.firstPending.startHm + ')') : ('On Track (Next ' + meta.firstPending.startHm + ')'))) +
        (showFree ? (' • +' + freeCapMin + 'm Free') : '') +
        ' • Wall ' + meta.studyCutoffHm + ' • Sleep ' + meta.endOfDayLabel;

      /* Distinctly Colored Status Pills for PC Status Box */
      var driftPill = !meta.firstPending
        ? '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ All Done</span>'
        : meta.isToday
          ? (meta.driftMin > 10
              ? '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">⏳ ' + meta.driftMin + 'm Behind</span>'
              : meta.driftMin < -15
                ? '<span class="tg bg-indigo-100 text-indigo-800 border border-indigo-200">⚡ ' + Math.abs(meta.driftMin) + 'm Ahead</span>'
                : '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ On Track</span>')
          : '<span class="tg bg-slate-100 text-slate-700 border border-slate-200">🗓️ Planned</span>';

      var nextPill = meta.firstPending
        ? '<span class="tg v2396-pill-next" title="Next scheduled block start time">Next ' + esc(meta.firstPending.startHm) + '</span>'
        : '';

      var dinnerWallPill = '<span class="tg v2396-pill-wall" title="Protected Evening Family Sanctuary">🍽️ ' + esc(meta.studyCutoffHm) + '</span>';
      var sleepTargetPill = meta.spillMin > 0
        ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300" title="Schedule spills past target sleep">⚠️ +' + meta.spillMin + 'm &gt;' + esc(meta.bedHm) + '</span>'
        : '<span class="tg v2396-pill-sleep" title="Target End-of-Day / Sleep">🌙 ' + esc(meta.endOfDayLabel) + '</span>';

      var miniTone = !meta.firstPending
        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
        : (meta.spillMin > 0
            ? 'bg-rose-100 text-rose-900 border-rose-300'
            : (meta.isToday && meta.driftMin > 10
                ? 'bg-amber-100 text-amber-950 border-amber-300'
                : 'bg-emerald-100 text-emerald-900 border-emerald-300'));
      var miniSym = !meta.firstPending ? '✓' : (meta.spillMin > 0 ? '⚠️' : (meta.isToday && meta.driftMin > 10 ? '⏳' : '🟢'));

      var activeQaMode = '';
      if (drawerHtml) {
        if (/Buffer Break/i.test(drawerHtml)) activeQaMode = 'break';
        else if (/Appointment|Hard Anchor/i.test(drawerHtml)) activeQaMode = 'appt';
        else activeQaMode = 'task';
      }

      var icoCoffee = getIco('coffee', '☕');
      var icoAppt = getIco('plusCal', '📅');
      var icoTask = getIco('plusChk', '✅');
      var teacherRender = (!tm || (tm.coachQuiet && !tm.isLifeOnly))
        ? { html: '', urgency: '' }
        : buildCompactTeacherCardBody(d, sch, meta, tm, false);
      var hasTeacherDot = Boolean((tm && tm.sug) || teacherRender.urgency);

      /* Inline 0m–20m Gap Segmented Bar (1A + 3A) + Minimised 54px 1-Click Cycle Button (2A) */
      var inlineGapHtml =
        '<button type="button" data-act="v2396-cycle-gap" data-tip="↔ Transition Gap: ' + meta.gapMin + 'm (Click to cycle 0m → 20m)" aria-label="Cycle Transition Gap" class="v2392-rail-only-mini v2381-mod-btn">' +
          '<span class="v2381-mod-ico v2396-gap-mini-ico font-mono">↔' + meta.gapMin + '</span>' +
        '</button>' +
        '<div class="v2392-rail-only-exp v2396-gap-bar" title="Breathing room inserted automatically between movable schedule cards.">' +
          '<span class="text-[11px] font-extrabold text-slate-700 pl-1 shrink-0">↔ Gap</span>' +
          '<div class="flex items-center gap-0.5">' +
            [0, 5, 10, 15, 20].map(function (g) {
              var on = (Number(meta.gapMin) === g);
              return '<button type="button" data-act="v238-pick-gap" data-gap="' + g + '" class="v2396-gap-seg font-mono' + (on ? ' is-active' : '') + '">' + g + 'm</button>';
            }).join('') +
          '</div>' +
        '</div>';

      var railHtml =
        '<aside id="v2392-pc-flow-rail" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Flow &amp; AI Teacher Sidebar" class="cd !p-2 flex flex-col gap-1 ' + (meta.spillMin > 0 ? '!border-rose-300' : '') + '">' +
          /* Top Controls Row */
          '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">⏱️ Flow &amp; Coach</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v2392-cmd-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Flow Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v2392-cmd-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Flow Sidebar Open (272px)' : 'Minimise to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +

          /* Minimised 54px Clock + Status Icon */
          '<div class="v2392-rail-only-mini flex flex-col items-center gap-1 py-0.5" data-tip="' + esc(statusTip) + '">' +
            '<span id="sched-live-clock-pc-mini" class="font-mono text-[10.5px] font-black text-slate-900 leading-none tabular-nums">' + esc(clockStr) + '</span>' +
            '<span class="w-8 h-7 rounded-lg border flex items-center justify-center text-xs ' + miniTone + '">' + miniSym + '</span>' +
          '</div>' +

          /* Expanded PC 4-Row Centered Status Stack:
             Row 1 (Top): Big Bold Clock (No Parentheses)
             Row 2 (Middle): [⏳ Behind] (Amber) + [Next HH:MM] (Sky Blue)
             Row 3 (Middle): [🍽️ 18:15] (Emerald) + [🌙 22:15] (Indigo)
             Row 4 (Bottom Middle): [🟢 +117m Free] (Vibrant Emerald) */
          '<div class="v2392-rail-only-exp sc !p-2.5 space-y-2 text-xs">' +
            '<div class="text-center pt-0.5">' +
              '<span id="sched-live-clock" class="v2396-pc-big-clock font-mono text-slate-900">' + esc(clockStr) + '</span>' +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-center gap-1.5">' +
              driftPill +
              nextPill +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-center gap-2">' +
              dinnerWallPill +
              sleepTargetPill +
            '</div>' +
            (showFree
              ? '<div class="flex items-center justify-center pt-1.5 border-t border-slate-200/70">' +
                  '<span class="tg bg-emerald-600 text-white shadow-sm" title="Unscheduled capacity before ' + esc(meta.studyCutoffHm) + '">🟢 +' + freeCapMin + 'm Free</span>' +
                '</div>'
              : '') +
          '</div>' +

          /* Quick Schedule Actions + Inline Segmented Gap Bar */
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<div class="v2381-grp-hdr">+ QUICK SCHEDULE</div>' +
          '<button type="button" data-act="v227-qa-open" data-mode="break" data-tip="☕ + Add Buffer Break (10/15/25m)" aria-label="Add Break" class="v2381-mod-btn' + (activeQaMode === 'break' ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico text-sky-700">' + icoCoffee + '</span>' +
            '<span class="v2381-mod-lbl truncate">+ Add Break</span>' +
          '</button>' +
          '<button type="button" data-act="v227-qa-open" data-mode="appt" data-tip="📅 + Add Fixed Appointment (Hard Anchor)" aria-label="Add Appointment" class="v2381-mod-btn' + (activeQaMode === 'appt' ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico text-rose-600">' + icoAppt + '</span>' +
            '<span class="v2381-mod-lbl truncate">+ Add Appointment</span>' +
          '</button>' +
          '<button type="button" data-act="v227-qa-open" data-mode="task" data-tip="✅ + Add Floating Task" aria-label="Add Task" class="v2381-mod-btn' + (activeQaMode === 'task' ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico text-indigo-600">' + icoTask + '</span>' +
            '<span class="v2381-mod-lbl truncate">+ Add Task</span>' +
          '</button>' +
          inlineGapHtml +
          (meta.hasAnyOverride
            ? '<button type="button" data-act="sched-reset-times" data-tip="↺ Reset Time &amp; Gap Overrides" aria-label="Reset Times" class="v2381-mod-btn !text-rose-700">' +
                '<span class="v2381-mod-ico font-black">↺</span>' +
                '<span class="v2381-mod-lbl truncate">Reset Times</span>' +
              '</button>'
            : '') +

          /* AI Teacher & Pace */
          (!teacherRender.html ? '' :
            '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
            '<div class="v2381-grp-hdr">🎓 AI TEACHER &amp; PACE</div>' +
            '<button type="button" data-act="v2392-tog-teacher-pop" data-tip="🎓 AI Teacher' + (teacherRender.urgency ? ' (!)' : '') + ': ' + esc(tm.oneLine || 'Pace & Weakness Coach') + '" aria-label="AI Teacher &amp; Pace" class="v2392-rail-only-mini v2381-mod-btn' + (pcUi.teacherPopOpen ? ' is-active' : '') + '">' +
              '<span class="v2381-mod-ico">' + TEACHER_SVG + '</span>' +
              (hasTeacherDot ? '<span class="v2381-vault-dot ' + (teacherRender.urgency === 'critical' ? '!bg-rose-600' : '!bg-amber-500') + '" aria-hidden="true"></span>' : '') +
            '</button>' +
            '<div class="v2392-rail-only-exp">' +
              teacherRender.html +
            '</div>') +
        '</aside>';

      var popoverHtml = buildFloatingSidePopoverHtml(d, sch, meta, drawerHtml, tm, collapsed);

      return '<div id="cmd-pc-workspace" data-desk-rail="' + deskMode + '">' +
        '<div id="cmd-pc-rail-slot">' +
          railHtml +
          '<div id="v2392-pc-flow-popover-host">' + popoverHtml + '</div>' +
        '</div>' +
        '<div id="cmd-pc-stage" class="space-y-3 min-w-0">' + tpl.innerHTML + '</div>' +
      '</div>';
    } catch (err) {
      console.warn('[v2396-pc-flow-rail]', err);
      return html;
    }
  };

  function hideRailTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  document.addEventListener('pointerover', function (ev) {
    if (isPhoneDevice() || !TELC.state || TELC.state.activeTab !== 'command') return;
    var eff = TELC.RailLayout ? TELC.RailLayout.resolve('commandDeskRailMode', 1100) : 'expanded';
    if (eff !== 'collapsed' || TELC.state.commandRailAutoHover) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('#v2392-pc-flow-rail [data-tip]') : null;
    if (!target) return;
    var tip = document.getElementById('v2381-rail-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v2381-rail-tip';
      tip.className = 'hidden no-print';
      document.body.appendChild(tip);
    }
    var rect = target.getBoundingClientRect();
    tip.textContent = target.getAttribute('data-tip') || '';
    tip.style.left = Math.round(rect.right + 10) + 'px';
    tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
    tip.classList.remove('hidden');
  });

  document.addEventListener('pointerout', function (ev) {
    var target = ev.target && ev.target.closest ? ev.target.closest('#v2392-pc-flow-rail [data-tip]') : null;
    if (target) hideRailTip();
  });

  document.addEventListener('pointerdown', function (ev) {
    if (isPhoneDevice() || !TELC.state || TELC.state.activeTab !== 'command') return;
    var inSlot = ev.target && ev.target.closest ? ev.target.closest('#cmd-pc-rail-slot') : null;
    if (inSlot) return;
    if (pcUi.teacherPopOpen) {
      pcUi.teacherPopOpen = false;
      var popHost = document.getElementById('v2392-pc-flow-popover-host');
      if (popHost) popHost.innerHTML = '';
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || isPhoneDevice() || !TELC.state || TELC.state.activeTab !== 'command') return;
    if (pcUi.teacherPopOpen) {
      pcUi.teacherPopOpen = false;
      TELC.renderMain();
    } else if (document.querySelector('#v2392-pc-flow-popover [data-act="v227-qa-close"]') && TELC.actions['v227-qa-close']) {
      TELC.actions['v227-qa-close']();
    }
  });

  document.addEventListener('click', function (ev) {
    if (isPhoneDevice()) return;
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    if (act === 'v227-qa-open' || act === 'v227-edit-card') {
      pcUi.teacherPopOpen = false;
      if (TELC.flowUi) TELC.flowUi.gapOpen = false;
      setTimeout(function () {
        var inp = document.getElementById('v227-qa-title');
        if (inp) inp.focus();
      }, 20);
    }
  }, true);

  setInterval(function () {
    if (document.visibilityState === 'hidden') return;
    var pcMini = document.getElementById('sched-live-clock-pc-mini');
    if (pcMini) pcMini.textContent = nowHm();
  }, 10000);

  TELC.registerActions({
    'v2392-cmd-desk-rail': function () {
      hideRailTip();
      pcUi.teacherPopOpen = false;
      if (TELC.RailLayout) TELC.RailLayout.toggle('commandDeskRailMode', 1100);
      TELC.renderMain();
    },
    'v2392-cmd-autohover': function () {
      hideRailTip();
      TELC.state.commandRailAutoHover = !TELC.state.commandRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.commandRailAutoHover ? '⚡ Flow Sidebar Auto-Hover: ON' : '💬 Flow Sidebar Auto-Hover: OFF',
        TELC.state.commandRailAutoHover ? 'Hover the 54px Flow rail to glide open full controls.' : 'Stays 54px compact with floating icon tooltips & popovers.',
        false
      );
    },
    'v2396-cycle-gap': function () {
      hideRailTip();
      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (!d) return;
      var sch = (TELC.DaySolver && (TELC.DaySolver.getLastSolved(d.id) || TELC.DaySolver.solve(d))) || null;
      var curG = (sch && sch.meta && typeof sch.meta.gapMin === 'number') ? sch.meta.gapMin : 10;
      var steps = [0, 5, 10, 15, 20];
      var nextG = steps[(steps.indexOf(curG) + 1) % steps.length];
      TELC.state.dayTransitionMin = TELC.state.dayTransitionMin || {};
      TELC.state.dayTransitionMin[d.id] = nextG;
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('↔ Transition Gap: ' + nextG + 'm', nextG === 0 ? 'Back-to-back blocks (0m gap).' : (nextG + 'm breathing room between movable schedule cards.'), false);
    },
    'v2392-tog-coach-advice': function () {
      pcUi.coachAdviceOpen = !pcUi.coachAdviceOpen;
      TELC.renderMain();
    },
    'v2392-tog-teacher-pop': function () {
      hideRailTip();
      if (TELC.flowUi) TELC.flowUi.gapOpen = false;
      pcUi.teacherPopOpen = !pcUi.teacherPopOpen;
      TELC.renderMain();
    },
    'v2392-close-teacher-pop': function () {
      pcUi.teacherPopOpen = false;
      TELC.renderMain();
    }
  });
})();
