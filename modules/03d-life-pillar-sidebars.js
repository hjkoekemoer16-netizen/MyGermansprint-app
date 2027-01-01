/* ============================================================================
   STANDFEST v24.6.0 — MODULE 03d: UNIVERSAL EXERCISE, FAITH, FAMILY & COMMAND SIDEBARS
   (Extracted cleanly from 03-command-and-shell.js L7799..L9716)
   ============================================================================ */
/* __V240_MP1_UNIVERSAL_RAIL_AND_EXERCISE__ */
(function initV240UniversalSidebarAndExercise() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.v240SidebarTabs = TELC.v240SidebarTabs || {};
  TELC.v240SidebarTabs.exercise = 1;

  TELC.registerDefaults({
    faithDeskRailMode: 'auto',
    faithRailAutoHover: false,
    phoneFaithRailMode: 'icons',
    exDeskRailMode: 'auto',
    exRailAutoHover: false,
    phoneExRailMode: 'icons',
    famDeskRailMode: 'auto',
    famRailAutoHover: false,
    phoneFamRailMode: 'icons',
    tripsDeskRailMode: 'auto',
    tripsRailAutoHover: false,
    phoneTripsRailMode: 'icons',
    phoneCmdRailMode: 'hidden'
  });

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  /* 1. Shared Snug Fit-Content Phone Slide-Over Drawer Builder */
  TELC.v240BuildPhoneDrawerHtml = function (cfg) {
    var phMode = cfg.phMode === 'hidden' ? 'hidden' : 'icons';
    return '<div class="v2381-ph-drawer-ov no-print" role="dialog" aria-modal="true" aria-label="' + esc(cfg.title || 'Module Navigation') + '">' +
      '<div class="v2381-ph-drawer-bg" data-act="' + esc(cfg.closeAct) + '"></div>' +
      '<aside class="v2381-ph-drawer-panel">' +
        '<div class="p-3 bg-slate-900 text-white flex items-center justify-between gap-2">' +
          '<span class="text-xs font-extrabold truncate">' + esc(cfg.title || 'Navigation') + '</span>' +
          '<button type="button" data-act="' + esc(cfg.closeAct) + '" class="bg !bg-slate-800 !text-white !border-slate-700 !py-0.5 !px-2 !text-xs font-black">&times;</button>' +
        '</div>' +
        '<div class="flex-1 overflow-y-auto p-2.5 space-y-1">' +
          (cfg.bodyHtml || '') +
        '</div>' +
        '<div class="p-2.5 border-t border-slate-200/80 flex items-center justify-between gap-1.5 text-[11px]">' +
          '<span class="font-bold text-slate-500">Sidebar:</span>' +
          '<div class="flex gap-1">' +
            '<button type="button" data-act="' + esc(cfg.setRailAct) + '" data-mode="icons" class="' + (phMode === 'icons' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Dock Icons</button>' +
            '<button type="button" data-act="' + esc(cfg.setRailAct) + '" data-mode="hidden" class="' + (phMode === 'hidden' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Full-Width</button>' +
          '</div>' +
        '</div>' +
      '</aside>' +
    '</div>';
  };

  /* 2. Universal Floating Tooltips for ANY Collapsed 54px Desktop .v240-rail (when Auto-Hover is OFF) */
  function hideUniversalTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  document.addEventListener('pointerover', function (ev) {
    if (isPhone()) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('.v240-ws[data-desk-rail="collapsed"] .v240-rail[data-auto-hover="0"] [data-tip]') : null;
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
    var target = ev.target && ev.target.closest ? ev.target.closest('.v240-ws .v240-rail [data-tip]') : null;
    if (target) hideUniversalTip();
  });

  /* Reset v24.0 desktop rails to 'auto' when crossing the 960px split-screen window threshold */
  var lastWide960 = (window.innerWidth || 1280) >= 960;
  window.addEventListener('resize', function () {
    if (isPhone() || !TELC.state) return;
    var nowWide = (window.innerWidth || 1280) >= 960;
    if (nowWide !== lastWide960) {
      lastWide960 = nowWide;
      TELC.state.faithDeskRailMode = 'auto';
      TELC.state.exDeskRailMode = 'auto';
      TELC.state.famDeskRailMode = 'auto';
      TELC.state.tripsDeskRailMode = 'auto';
      var tb = TELC.state.activeTab;
      if (tb === 'faith' || tb === 'exercise' || tb === 'family' || tb === 'trips') {
        TELC.renderMain();
      }
    }
  }, { passive: true });

  /* =====================================================================
     3. EXERCISE UNIFIED COLLAPSIBLE SIDEBAR (PC & 3-STATE MOBILE)
     - Moves top workout mode card (image_1740bb.png) into the sidebar
     ===================================================================== */
  var exUi = { phoneDrawerOpen: false };
  var EX_MODE_META = [
    ['Crosstrainer + Power Tower',   45, 'Cardio + Strength',  '🔥', 'Cross + Tower (45m)'],
    ['Power Tower Strength',         45, 'Upper Body & Core',  '💪', 'Power Tower (45m)'],
    ['Family Walk / Bike',           40, 'Outdoor Recovery',   '🚲', 'Family Walk (40m)'],
    ['Light Mobility / Crosstrainer',25, 'Rough-Night Reset',  '🌿', 'Light Mobility (25m)']
  ];

  function serializeDataAttrsOnly(el, fallback) {
    if (!el || !el.attributes) return fallback || '';
    var out = [];
    for (var i = 0; i < el.attributes.length; i++) {
      var a = el.attributes[i];
      if (a && a.name.indexOf('data-') === 0) {
        out.push(a.name + '="' + esc(a.value) + '"');
      }
    }
    return out.length ? out.join(' ') : (fallback || '');
  }

  if (TELC.views && typeof TELC.views.exercise === 'function' && !TELC.views.exercise._v240ExSidebar) {
    var prevExView = TELC.views.exercise;
    var wrappedExView = function () {
      var rawHtml = prevExView.apply(this, arguments);
      try {
        var tpl = document.createElement('template');
        tpl.innerHTML = rawHtml;

        var modeEl = tpl.content.querySelector('[data-act="ex-mode"], [data-v235-ex-mode]');
        var heroSec = modeEl ? modeEl.closest('section, .cd') : null;
        if (!heroSec) return rawHtml;

        /* Extract live stats badge, active workout title/subtitle, timer & log buttons */
        var tgEl = heroSec.querySelector('.tg');
        var badgeTxt = tgEl ? (tgEl.textContent || '').trim() : '💪 42yo Dad Longevity';
        var titleEl = heroSec.querySelector('h2, h3');
        var activeTitle = titleEl ? (titleEl.textContent || '').trim() : 'Crosstrainer + Power Tower (45m)';
        var descEl = heroSec.querySelector('p');
        var activeDesc = descEl ? (descEl.textContent || '').trim() : '';

        var timerBtn = heroSec.querySelector('button[data-act="start-timer"]');
        var timerAttrs = serializeDataAttrsOnly(timerBtn, 'data-act="start-timer" data-dur="45" data-lbl="Exercise"');
        var timerLbl = timerBtn ? (timerBtn.textContent || '').trim() : '▶ 45m Timer';

        var logBtn = Array.prototype.slice.call(heroSec.querySelectorAll('button[data-act]')).filter(function (b) {
          var a = b.getAttribute('data-act');
          return a && a !== 'start-timer' && a !== 'ex-mode';
        })[0] || null;
        var logAttrs = serializeDataAttrsOnly(logBtn, 'data-act="toggle-habit" data-hk="fitness"');
        var logLbl = logBtn ? (logBtn.textContent || '').trim() : '✓ Log Workout';
        var isLogged = Boolean(logBtn && (/bg-emerald|\bbp\b/.test(logBtn.className || '') || /Logged|Done|Complete/i.test(logLbl) && !/Log Workout|Mark/i.test(logLbl)));

        var dObj = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || null;
        var dCfg = (dObj && TELC.getDayConfig) ? TELC.getDayConfig(dObj) : {};
        var curModeName = dCfg.exerciseMode || '';
        if (!curModeName) {
          EX_MODE_META.forEach(function (m) {
            if (activeTitle.indexOf(m[0]) === 0) curModeName = m[0];
          });
        }
        if (!curModeName) curModeName = EX_MODE_META[0][0];
        var curMeta = EX_MODE_META.filter(function (m) { return m[0] === curModeName; })[0] || EX_MODE_META[0];

        /* Remove bulky top hero card from stage */
        heroSec.parentNode.removeChild(heroSec);

        var st = TELC.state;
        var ph = isPhone();
        var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('exDeskRailMode') : 'expanded';
        var collapsed = (deskMode === 'collapsed');
        var autoHover = Boolean(st.exRailAutoHover);
        var phMode = st.phoneExRailMode === 'hidden' ? 'hidden' : 'icons';

        var dateWidget = (typeof TELC.renderSidebarLifeDateWidget === 'function')
          ? TELC.renderSidebarLifeDateWidget()
          : '';

        var sidebarBody =
          /* Mini-Rail Timer & Log Quick Icons */
          '<button type="button" ' + timerAttrs + ' data-tip="' + esc(timerLbl + ' (' + activeTitle + ')') + '" aria-label="' + esc(timerLbl) + '" class="v240-only-mini v2381-mod-btn">' +
            '<span class="v2381-mod-ico text-indigo-600">▶</span>' +
          '</button>' +
          '<button type="button" ' + logAttrs + ' data-tip="' + esc(logLbl) + '" aria-label="' + esc(logLbl) + '" class="v240-only-mini v2381-mod-btn' + (isLogged ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico">' + (isLogged ? '✅' : '✓') + '</span>' +
          '</button>' +

          /* Expanded Longevity Stats & Quick Session Controls */
          '<div class="v240-only-exp sc !p-2.5 space-y-2 text-xs">' +
            '<div class="tg bg-rose-100 text-rose-900 border border-rose-200 w-full justify-center text-center truncate">' + esc(badgeTxt) + '</div>' +
            '<div class="flex gap-1.5">' +
              '<button type="button" ' + timerAttrs + ' class="bp sf-slim-act flex-1">' + esc(timerLbl) + '</button>' +
              '<button type="button" ' + logAttrs + ' class="' + (isLogged ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act flex-1">' + esc(logLbl) + '</button>' +
            '</div>' +
          '</div>' +

          /* 4 Workout Modes */
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<div class="v2381-grp-hdr">🏋️ WORKOUT MODES</div>' +
          EX_MODE_META.map(function (m) {
            var on = (m[0] === curModeName);
            var tip = m[3] + ' ' + m[0] + ' (' + m[1] + 'm • ' + m[2] + ')';
            return '<button type="button" data-act="ex-mode" data-mode="' + esc(m[0]) + '" data-min="' + m[1] + '" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '" class="v2381-mod-btn' + (on ? ' is-active' : '') + '">' +
              '<span class="v2381-mod-ico">' + m[3] + '</span>' +
              '<span class="v2381-mod-lbl truncate">' + esc(m[4]) + '</span>' +
            '</button>';
          }).join('') +
          dateWidget;

        var railInner = ph
          ? '<button type="button" data-act="v240-ex-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Exercise Sidebar">&raquo;</button>' +
            sidebarBody +
            '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
            '<button type="button" data-act="v240-ex-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>'
          : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
              '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">💪 Exercise</span>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                (collapsed
                  ? '<button type="button" data-act="v240-ex-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                  : '') +
                '<button type="button" data-act="v240-ex-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
              '</div>' +
            '</div>' +
            sidebarBody;

        var phoneDrawerHtml = (ph && exUi.phoneDrawerOpen)
          ? TELC.v240BuildPhoneDrawerHtml({
              title: '💪 Exercise & Longevity',
              phMode: phMode,
              closeAct: 'v240-ex-close-drawer',
              setRailAct: 'v240-ex-phone-rail',
              bodyHtml: sidebarBody
            })
          : '';

        var phLeftToggle = !ph ? '' : (phMode === 'hidden'
          ? '<button type="button" data-act="v240-ex-open-drawer" class="bd sf-slim-act !px-2" title="Open Exercise Sidebar">☰ ' + curMeta[3] + '</button>' +
            '<button type="button" data-act="v240-ex-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
          : '<button type="button" data-act="v240-ex-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

        var topHdrHtml = ph
          ? '<div id="v240-ex-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs">' +
              '<div class="flex items-center gap-1.5 min-w-0">' +
                phLeftToggle +
                '<span class="font-extrabold text-slate-900 truncate">' + esc(activeTitle) + '</span>' +
              '</div>' +
              '<div class="flex items-center gap-1 shrink-0">' +
                '<button type="button" ' + timerAttrs + ' class="bp sf-slim-act !px-2">▶</button>' +
                '<button type="button" ' + logAttrs + ' class="' + (isLogged ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-2">' + (isLogged ? '✓' : 'Log') + '</button>' +
              '</div>' +
            '</div>'
          : '<div id="v240-ex-hdr" class="v240-top-hdr cd !py-2.5 !px-3.5 flex flex-wrap items-center justify-between gap-2 text-xs !border-rose-200 bg-gradient-to-r from-rose-50/60 via-white to-slate-50/50">' +
              '<div class="min-w-0">' +
                '<div class="flex flex-wrap items-center gap-2">' +
                  '<h1 class="text-sm sm:text-base font-extrabold text-slate-900">' + esc(curMeta[3] + ' ' + activeTitle) + '</h1>' +
                  '<span class="tg bg-rose-100 text-rose-900 border border-rose-200">' + esc(curMeta[2]) + '</span>' +
                '</div>' +
                (activeDesc ? '<div class="text-[11px] text-slate-500 mt-0.5">' + esc(activeDesc) + '</div>' : '') +
              '</div>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<button type="button" ' + timerAttrs + ' class="bp sf-slim-act !px-3">' + esc(timerLbl) + '</button>' +
                '<button type="button" ' + logAttrs + ' class="' + (isLogged ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-3">' + esc(logLbl) + '</button>' +
              '</div>' +
            '</div>';

        return '<div id="v240-ex-drawer-host">' + phoneDrawerHtml + '</div>' +
          '<div id="ex-workspace" class="v240-ws" data-desk-rail="' + deskMode + '" data-phone-rail="' + phMode + '">' +
            topHdrHtml +
            '<div class="v240-rail-slot">' +
              '<aside id="ex-subbar" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Exercise Workout Modes" class="v240-rail cd !p-2 flex flex-col gap-1">' +
                railInner +
              '</aside>' +
            '</div>' +
            '<div id="ex-stage" class="v240-stage space-y-3 min-w-0">' + tpl.innerHTML + '</div>' +
          '</div>';
      } catch (err) {
        console.warn('[v240-exercise-sidebar]', err);
        return rawHtml;
      }
    };
    wrappedExView._v240ExSidebar = true;
    TELC.views.exercise = wrappedExView;
  }

  /* Auto-close Phone Exercise Drawer whenever a workout mode is tapped */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act="ex-mode"]') : null;
    if (btn && exUi.phoneDrawerOpen) {
      exUi.phoneDrawerOpen = false;
    }
  }, true);

  TELC.registerActions({
    'v240-ex-desk-rail': function () {
      hideUniversalTip();
      if (TELC.RailLayout) TELC.RailLayout.toggle('exDeskRailMode');
      TELC.renderMain();
    },
    'v240-ex-autohover': function () {
      hideUniversalTip();
      TELC.state.exRailAutoHover = !TELC.state.exRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.exRailAutoHover ? '⚡ Exercise Sidebar Auto-Hover: ON' : '💬 Exercise Sidebar Auto-Hover: OFF',
        TELC.state.exRailAutoHover ? 'Hover the 54px icon rail to glide open workout modes.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v240-ex-open-drawer': function () {
      exUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-ex-close-drawer': function () {
      exUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-ex-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      exUi.phoneDrawerOpen = false;
      TELC.state.phoneExRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });
})();

/* __V240_MP2_FAITH_AND_FAMILY_SIDEBARS__ */
(function initV240FaithAndFamilySidebars() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  /* Suppress wide top green Life Date banner on Faith & Family (moved into sidebars — Q5A) */
  TELC.v240SidebarTabs = TELC.v240SidebarTabs || {};
  TELC.v240SidebarTabs.faith = 1;
  TELC.v240SidebarTabs.family = 1;

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function hideUniversalTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  /* =====================================================================
     1. FAITH MINIMALIST 4-PAGE COLLAPSIBLE SIDEBAR (PC & 3-STATE MOBILE)
     ===================================================================== */
  function detectSmartInitialFaithPage() {
    var n = new Date();
    var hm = n.getHours() * 60 + n.getMinutes();
    if (hm >= 1125 && hm < 1260) return 'family';   /* 18:45–20:59 -> 20:00 Family Devo */
    if (hm >= 1260 || hm < 240) return 'evening';   /* 21:00–03:59 -> Evening Devotional */
    return 'morning';                               /* 04:00–18:44 -> Morning Devotional */
  }

  var faithUi = {
    page: detectSmartInitialFaithPage(), /* 'morning' | 'family' | 'evening' | 'wall' */
    userPicked: false,
    phoneDrawerOpen: false
  };

  function mapSecIdToFaithPage(secId) {
    var s = String(secId || '').toLowerCase();
    if (s.indexOf('family') !== -1 || s === 'fam') return 'family';
    if (s.indexOf('evening') !== -1 || s === 'eve') return 'evening';
    if (s.indexOf('wall') !== -1 || s === 'prayer') return 'wall';
    return 'morning';
  }

  function extractFaithTranslations(d) {
    var BR = TELC.BibleReader;
    var curTr = (BR && BR.getTr) ? BR.getTr() : ((TELC.state && TELC.state.bibleTranslation) || 'ESV');
    var codes = ['ESV', 'NIV', 'CSB', 'NLT', 'NASB', 'BSB', 'KJV'];
    var yvHref = '';
    if (BR && typeof BR.renderTranslationBar === 'function') {
      var barHtml = BR.renderTranslationBar(d);
      var tpl = document.createElement('template');
      tpl.innerHTML = barHtml;
      var found = [];
      Array.prototype.forEach.call(tpl.content.querySelectorAll('[data-tr], option[value]'), function (el) {
        var v = el.getAttribute('data-tr') || el.getAttribute('value') || '';
        if (v && found.indexOf(v) === -1) found.push(v);
      });
      if (found.length >= 2) codes = found;
      var aEl = tpl.content.querySelector('a[href]');
      if (aEl) yvHref = aEl.getAttribute('href') || '';
    }
    return { curTr: curTr, codes: codes, yvHref: yvHref };
  }

  function buildFaithSidebarBodyHtml(d, meta) {
    var BP = TELC.BiblePlans;
    var studioOpen = Boolean(BP && BP.isStudioOpen && BP.isStudioOpen());
    var trInfo = extractFaithTranslations(d);

    var pages = [
      ['morning', '☀️', 'Morning Devotional', '☀️ 1. Morning Devotional (' + meta.mRef + ')', meta.doneMorn],
      ['family',  '👨‍👩‍👦‍👦', '20:00 Family Devo',  '👨‍👩‍👦‍👦 2. 20:00 Family Devo (' + meta.fRef + ')',  meta.doneFam],
      ['evening', '🌙', 'Evening Devotional', '🌙 3. Evening Devotional (' + meta.eRef + ')', meta.doneEve],
      ['wall',    '🙏', 'Prayer Wall (' + meta.openPrayers + ')', '🙏 4. Prayer & Gratitude Wall (' + meta.openPrayers + ' active)', false]
    ];

    var dateWidget = (typeof TELC.renderSidebarLifeDateWidget === 'function')
      ? TELC.renderSidebarLifeDateWidget()
      : '';

    return '<div class="v2381-grp-hdr">📖 DEVOTIONAL SPACES</div>' +
      pages.map(function (p) {
        var on = (faithUi.page === p[0]);
        return '<button type="button" data-act="v240-faith-page" data-page="' + p[0] + '" data-tip="' + esc(p[3] + (p[4] ? ' ✓' : '')) + '" aria-label="' + esc(p[3]) + '" class="v2381-mod-btn' + (on ? ' is-active' : '') + '">' +
          '<span class="v2381-mod-ico">' + p[1] + '</span>' +
          '<span class="v2381-mod-lbl truncate flex-1">' + esc(p[2]) + (p[4] ? ' ✓' : '') + '</span>' +
          (p[4] && !on ? '<span class="v2381-vault-dot !bg-emerald-500" aria-hidden="true"></span>' : '') +
        '</button>';
      }).join('') +

      '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<div class="v2381-grp-hdr">📚 PLANS &amp; TRANSLATION</div>' +
      '<button type="button" data-act="bp31-open-studio" data-tip="📚 Bible Plans Studio (AI Creator &amp; GitHub Scraper)" aria-label="Bible Plans Studio" class="v2381-mod-btn' + (studioOpen ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico">📚</span>' +
        '<span class="v2381-mod-lbl truncate">Bible Plans Studio</span>' +
      '</button>' +

      /* Minimised 54px/46px Translation Cycle Button */
      '<button type="button" data-act="v240-faith-cycle-tr" data-tip="📖 Bible Translation: ' + esc(trInfo.curTr) + ' (Click to cycle)" aria-label="Cycle Bible Translation" class="v240-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico font-mono !text-[10px] font-black">' + esc(trInfo.curTr) + '</span>' +
      '</button>' +

      /* Expanded Translation & YouVersion Box */
      '<div class="v240-only-exp sc !p-2 space-y-1.5 text-xs">' +
        '<div class="flex items-center justify-between gap-1">' +
          '<span class="text-[10px] font-extrabold uppercase text-amber-900">📖 Translation</span>' +
          (trInfo.yvHref ? '<a href="' + esc(trInfo.yvHref) + '" target="_blank" rel="noopener noreferrer" class="text-[10px] font-extrabold text-indigo-800 hover:underline">YouVersion &nearr;</a>' : '') +
        '</div>' +
        '<div class="flex items-center gap-1">' +
          '<select data-faith-tr-sel="1" aria-label="Select Bible Translation" class="sl !py-1 !px-2 !text-xs flex-1 min-w-0 font-extrabold">' +
            trInfo.codes.map(function (c) {
              return '<option value="' + esc(c) + '" ' + (c === trInfo.curTr ? 'selected' : '') + '>' + esc(c) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" data-act="faith-yv-cfg" class="bg !py-1 !px-2 !text-xs shrink-0" title="Optional YouVersion Platform Key">🔑</button>' +
        '</div>' +
      '</div>' +

      '<button type="button" data-act="hoth-jump-bridge" data-hsec="liturgies" data-tip="🕯️ Open Habits of the Household" aria-label="Household Habits" class="v2381-mod-btn">' +
        '<span class="v2381-mod-ico">🕯️</span>' +
        '<span class="v2381-mod-lbl truncate">Household Habits &rarr;</span>' +
      '</button>' +
      dateWidget;
  }

  function transformFaithToMultiPageWorkspace(rawHtml) {
    if (!faithUi.userPicked) {
      faithUi.page = detectSmartInitialFaithPage();
    }
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = rawHtml;

      var st = TELC.state;
      var ph = isPhone();
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: '', shortDate: 'Today', scripture: 'Scripture' };
      var BP = TELC.BiblePlans;
      var mRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'morning') : { scripture: d.scripture || 'Morning', badge: 'Daily' };
      var fRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'family')  : { scripture: d.scripture || '20:00',   badge: '20:00' };
      var eRes = (BP && BP.resolveSlot) ? BP.resolveSlot(d, 'evening') : { scripture: d.scripture || 'Evening', badge: 'Evening' };

      var bDone = (st.dayBlocksDone && st.dayBlocksDone[d.id]) || {};
      var doneMorn = Boolean((st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].faith) || bDone.faith);
      var doneFam = Boolean(bDone.faith_fam_devo);
      var doneEve = Boolean(bDone.faith_eve_devo || (st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].sleep));
      var openPrayers = ((st.faithWallEntries) || []).filter(function (w) {
        return w && !w.deleted && w.kind !== 'gratitude' && !w.answered;
      }).length;

      var meta = {
        mRef: mRes.scripture || 'Morning',
        fRef: fRes.scripture || '20:00 Family',
        eRef: eRes.scripture || 'Evening',
        doneMorn: doneMorn,
        doneFam: doneFam,
        doneEve: doneEve,
        openPrayers: openPrayers
      };

      /* Extract canonical sections cleanly from rendered DOM */
      var studioDrawerEl = tpl.content.querySelector('#bp31-studio-drawer');
      var mornSecEl = tpl.content.querySelector('#faith-sec-morning');
      var soapQaSecEl = mornSecEl ? mornSecEl.nextElementSibling : null;
      if (soapQaSecEl && (soapQaSecEl.id === 'faith-sec-family' || soapQaSecEl.id === 'faith-sec-wall' || !soapQaSecEl.querySelector('[data-fjrn], #faith-q-in'))) {
        soapQaSecEl = null;
      }
      var famSecEl = tpl.content.querySelector('#faith-sec-family');
      var eveSecEl = tpl.content.querySelector('#faith-sec-evening');
      var wallSecEl = tpl.content.querySelector('#faith-sec-wall');

      if (!mornSecEl && !wallSecEl) return rawHtml;

      /* Preserve active focus timer banner if running */
      var timerBannerHtml = '';
      var firstChild = tpl.content.firstElementChild;
      if (firstChild && firstChild.querySelector && firstChild.querySelector('[data-act*="timer"]')) {
        timerBannerHtml = firstChild.outerHTML;
      }

      var studioHtml = studioDrawerEl ? studioDrawerEl.outerHTML : '';
      var stagePageHtml = '';
      if (faithUi.page === 'family' && famSecEl) {
        stagePageHtml = famSecEl.outerHTML;
      } else if (faithUi.page === 'evening' && eveSecEl) {
        stagePageHtml = eveSecEl.outerHTML;
      } else if (faithUi.page === 'wall' && wallSecEl) {
        wallSecEl.classList.remove('mt-3.5', 'mt-3');
        stagePageHtml = wallSecEl.outerHTML;
      } else {
        stagePageHtml = (mornSecEl ? mornSecEl.outerHTML : '') + (soapQaSecEl ? soapQaSecEl.outerHTML : '');
      }

      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('faithDeskRailMode') : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(st.faithRailAutoHover);
      var phMode = st.phoneFaithRailMode === 'hidden' ? 'hidden' : 'icons';

      var sidebarBody = buildFaithSidebarBodyHtml(d, meta);
      var railInner = ph
        ? '<button type="button" data-act="v240-faith-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Faith Sidebar">&raquo;</button>' +
          sidebarBody +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v240-faith-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>'
        : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">✝️ Faith</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v240-faith-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v240-faith-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +
          sidebarBody;

      var phoneDrawerHtml = (ph && faithUi.phoneDrawerOpen && typeof TELC.v240BuildPhoneDrawerHtml === 'function')
        ? TELC.v240BuildPhoneDrawerHtml({
            title: '✝️ Faith & Devotionals',
            phMode: phMode,
            closeAct: 'v240-faith-close-drawer',
            setRailAct: 'v240-faith-phone-rail',
            bodyHtml: sidebarBody
          })
        : '';

      var pageHeadMeta = {
        morning: ['☀️', 'Morning Devotional & S.O.A.P.', meta.mRef],
        family:  ['👨‍👩‍👦‍👦', '20:00 Family Devotional Space', meta.fRef],
        evening: ['🌙', 'Evening Devotional & Night Examen', meta.eRef],
        wall:    ['🙏', '365-Day Prayer & Gratitude Wall', openPrayers + ' active prayer' + (openPrayers === 1 ? '' : 's')]
      }[faithUi.page] || ['☀️', 'Morning Devotional', meta.mRef];

      var trInfo = extractFaithTranslations(d);
      var studioOpen = Boolean(BP && BP.isStudioOpen && BP.isStudioOpen());

      var phLeftToggle = !ph ? '' : (phMode === 'hidden'
        ? '<button type="button" data-act="v240-faith-open-drawer" class="bd sf-slim-act !px-2" title="Open Faith Sidebar">☰ ' + pageHeadMeta[0] + '</button>' +
          '<button type="button" data-act="v240-faith-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
        : '<button type="button" data-act="v240-faith-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

      var topHdrHtml = ph
        ? '<div id="v240-faith-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs !border-amber-200">' +
            '<div class="flex items-center gap-1.5 min-w-0">' +
              phLeftToggle +
              '<span class="font-extrabold text-slate-900 truncate">' + esc(pageHeadMeta[0] + ' ' + pageHeadMeta[1]) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' sf-slim-act !px-2">📚</button>' +
              '<select data-faith-tr-sel="1" aria-label="Bible Translation" class="sl !py-0.5 !px-1.5 !text-[11px] !w-auto font-extrabold">' +
                trInfo.codes.map(function (c) { return '<option value="' + esc(c) + '" ' + (c === trInfo.curTr ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
              '</select>' +
            '</div>' +
          '</div>'
        : '<div id="v240-faith-hdr" class="v240-top-hdr cd !py-2.5 !px-3.5 flex flex-wrap items-center justify-between gap-2 text-xs !border-amber-200 bg-gradient-to-r from-amber-50/70 via-white to-indigo-50/35">' +
            '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
              '<h1 class="text-sm sm:text-base font-extrabold text-slate-900">' + esc(pageHeadMeta[0] + ' ' + pageHeadMeta[1]) + '</h1>' +
              '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">' + esc(pageHeadMeta[2]) + '</span>' +
              '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">🌿 ' + esc(d.shortDate || d.id) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              '<button type="button" data-act="bp31-open-studio" class="' + (studioOpen ? 'bd' : 'ba') + ' sf-slim-act !px-3">📚 ' + (studioOpen ? 'Close Plans Studio' : 'Bible Plans Studio') + '</button>' +
            '</div>' +
          '</div>';

      return timerBannerHtml +
        '<div id="v240-faith-drawer-host">' + phoneDrawerHtml + '</div>' +
        '<div id="faith-workspace" class="v240-ws" data-desk-rail="' + deskMode + '" data-phone-rail="' + phMode + '">' +
          topHdrHtml +
          '<div class="v240-rail-slot">' +
            '<aside id="faith-subbar" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Faith Devotional Spaces" class="v240-rail cd !p-2 flex flex-col gap-1">' +
              railInner +
            '</aside>' +
          '</div>' +
          '<div id="faith-stage" class="v240-stage space-y-3.5 min-w-0">' +
            studioHtml +
            stagePageHtml +
          '</div>' +
        '</div>';
    } catch (err) {
      console.warn('[v240-faith-sidebar]', err);
      return rawHtml;
    }
  }

  /* =====================================================================
     2. FAMILY MINIMALIST 3-PAGE COLLAPSIBLE SIDEBAR (PC & 3-STATE MOBILE)
     ===================================================================== */
  var famSideUi = {
    page: 'cards', /* 'cards' | 'studio' | 'birthdays' */
    phoneDrawerOpen: false
  };

  function getFamilyBirthdaySidebarModel() {
    var FB = TELC.FamilyBirthdays;
    if (!FB || typeof FB.getAllTimelines !== 'function') {
      return { allTimelines: [], active30: [], hasUnfinished30: false };
    }
    var timelines = FB.getAllTimelines();
    var active30 = timelines.filter(function (tl) { return tl.in30Window || tl.isToday; });
    var prepMap = (TELC.state && TELC.state.familyBirthdayPrep) || {};
    var hasUnfinished = active30.some(function (tl) {
      var rec = prepMap[tl.prepKey] || {};
      return !(rec.giftDone && rec.planDone);
    });
    return {
      allTimelines: timelines,
      active30: active30,
      hasUnfinished30: hasUnfinished
    };
  }

  /* __V241_MP1_MILESTONES_EVENTS_AND_OUTER_LOCK__ */
  function renderFullBirthdaysPageHtml(dId, extractedPrepHtml, bdayModel) {
    var timelines = bdayModel.allTimelines || [];
    var prepMap = (TELC.state && TELC.state.familyBirthdayPrep) || {};
    var dedicatedTopHtml = (TELC.FamilyBirthdays && typeof TELC.FamilyBirthdays.renderDedicatedMilestonesPageTopHtml === 'function')
      ? TELC.FamilyBirthdays.renderDedicatedMilestonesPageTopHtml(dId)
      : (extractedPrepHtml || '');

    var directoryGrid =
      '<section class="cd space-y-3 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-extrabold text-slate-900">🎉 Anniversaries, Birthdays &amp; Important Events (' + timelines.length + ')</h3>' +
            '<p class="text-[11px] text-slate-500">30-day weekly AI gift &amp; celebration countdowns activate automatically 1 month before each date.</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<button type="button" data-act="fb34-add-open" data-kind="birthday" class="bg sf-slim-act !px-2.5">🎂 + Birthday</button>' +
            '<button type="button" data-act="fb34-add-open" data-kind="anniversary" class="bg sf-slim-act !px-2.5">💍 + Anniversary</button>' +
            '<button type="button" data-act="fb34-add-open" data-kind="event" class="ba sf-slim-act !px-2.5">📅 + Event</button>' +
            '<button type="button" data-act="fb34-open-enroll" data-id="" class="bp sf-slim-act !px-3">⚙️ Profiles &amp; Sizes</button>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
          timelines.map(function (tl) {
            var m = tl.member;
            var rec = prepMap[tl.prepKey] || {};
            var ready = Boolean(rec.giftDone && rec.planDone);
            return '<div class="sc !p-3 flex flex-col justify-between gap-2 ' + (tl.in30Window || tl.isToday ? '!border-amber-400 bg-amber-50/40' : '') + '">' +
              '<div class="space-y-1">' +
                '<div class="flex items-center justify-between gap-1.5">' +
                  '<span class="text-xs font-extrabold text-slate-900 truncate">' + esc(m.icon + ' ' + m.name) + '</span>' +
                  '<span class="tg ' + (tl.isToday ? 'bg-emerald-600 text-white' : (tl.in30Window ? (ready ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-400 text-slate-950') : 'bg-slate-100 text-slate-700')) + '">' +
                    esc(tl.transitionCompact || ('in ' + tl.daysUntil + 'd')) +
                  '</span>' +
                '</div>' +
                '<div class="text-[11px] text-slate-600 font-semibold">' + esc(m.role || 'Family') + ' &bull; ' + esc(tl.dobDe) + '</div>' +
                (m.favTreat ? '<div class="text-[11px] text-amber-900">🎂 <strong>Treat:</strong> ' + esc(m.favTreat) + '</div>' : '') +
                (m.wishlist ? '<div class="text-[11px] text-indigo-900 line-clamp-2">🎁 <strong>Wishlist:</strong> ' + esc(m.wishlist) + '</div>' : '') +
              '</div>' +
              '<div class="flex items-center justify-between gap-1.5 pt-1.5 border-t border-slate-200/70">' +
                '<span class="text-[10px] font-bold text-slate-500">Next: ' + esc(tl.nextDe) + '</span>' +
                '<button type="button" data-act="fb34-open-enroll" data-id="' + esc(m.id) + '" class="bg sf-slim-toggle !px-2.5">✎ Profile &amp; Sizes</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</section>';

    return dedicatedTopHtml + directoryGrid;
  }

  function buildFamilySidebarBodyHtml(d, bdayModel, taskSummary) {
    var st = TELC.state;
    var FH = TELC._famHub;
    var FL = TELC.FamLocGames;
    var tCtx = (FH && FH.getTimeAndDaylightContext) ? FH.getTimeAndDaylightContext(d) : { badge: 'Daytime', isAfterDark: false };
    var loc = FL ? FL.getLoc() : {};
    var areaLbl = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen';
    var wx = FL ? FL.getWeather(true) : null;
    var doneFam = Boolean(st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].family);
    var autoOn = Boolean(TELC.aiCfg && TELC.aiCfg.famAutoAi);
    var prepMap = st.familyBirthdayPrep || {};

    var bdayCountBadge = bdayModel.active30.length ? (' (' + bdayModel.active30.length + ')') : '';
    var navPages = [
      ['cards',     '👨‍👩‍👦‍👦', 'Daily Family Cards',          '👨‍👩‍👦‍👦 Daily Family Cards (' + taskSummary + ')'],
      ['studio',    '🎯',     'Activity Studio',             '🎯 Combined Family & Brothers Activity Studio'],
      ['birthdays', '🎉',     'Milestones & Events' + bdayCountBadge, '🎉 Anniversaries, Birthdays & Important Events']
    ];

    /* Compact Interactive Upcoming Event / Anniversary / Birthday Prep Inside Expanded Sidebar */
    var inlineBdayWidgets = bdayModel.active30.map(function (tl) {
      var m = tl.member;
      var rec = prepMap[tl.prepKey] || {};
      var both = Boolean(rec.giftDone && rec.planDone);
      var shortNm = (m.kind === 'anniversary' && m.name.length > 18) ? 'Anniversary' : m.name;
      return '<div class="v240-only-exp pt-1">' +
        '<div class="v2381-grp-hdr">🎉 UPCOMING (' + (tl.isToday ? 'TODAY!' : ('IN ' + tl.daysUntil + 'D')) + ')</div>' +
        '<div class="sc !p-2.5 space-y-1.5 text-xs ' + (both ? '!border-emerald-300 bg-emerald-50/60' : '!border-amber-400 bg-amber-50/75') + '">' +
          '<div class="flex items-center justify-between gap-1">' +
            '<span class="font-extrabold text-slate-900 truncate">' + esc(m.icon + ' ' + shortNm) + (m.kind === 'anniversary' ? '' : (' → ' + tl.upcomingYears)) + '</span>' +
            '<span class="tg ' + (both ? 'bg-emerald-600 text-white' : 'bg-amber-400 text-slate-950') + ' shrink-0">' + (tl.isToday ? '🎉 Today' : (tl.daysUntil + 'd')) + '</span>' +
          '</div>' +
          '<label class="flex items-center gap-1.5 text-[11px] font-bold cursor-pointer">' +
            '<input type="checkbox" data-fb34-chk="giftDone" data-pk="' + esc(tl.prepKey) + '" ' + (rec.giftDone ? 'checked' : '') + ' />' +
            '<span class="' + (rec.giftDone ? 'line-through text-slate-400' : 'text-slate-800') + '">🎁 1. Gift Bought</span>' +
          '</label>' +
          '<label class="flex items-center gap-1.5 text-[11px] font-bold cursor-pointer">' +
            '<input type="checkbox" data-fb34-chk="planDone" data-pk="' + esc(tl.prepKey) + '" ' + (rec.planDone ? 'checked' : '') + ' />' +
            '<span class="' + (rec.planDone ? 'line-through text-slate-400' : 'text-slate-800') + '">🎉 2. Meal / Plan</span>' +
          '</label>' +
          '<button type="button" data-act="v240-fam-page" data-page="birthdays" class="' + (both ? 'bg' : 'bp') + ' sf-slim-toggle w-full justify-center !py-1">' +
            (both ? '✓ Ready (View Notes →)' : '✨ AI Ideas &amp; Notes &rarr;') +
          '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var dateWidget = (typeof TELC.renderSidebarLifeDateWidget === 'function')
      ? TELC.renderSidebarLifeDateWidget()
      : '';

    return '<div class="v2381-grp-hdr">🏡 FAMILY WORKSPACE</div>' +
      navPages.map(function (p) {
        var on = (famSideUi.page === p[0]);
        var showDot = (p[0] === 'birthdays' && bdayModel.hasUnfinished30 && !on);
        return '<button type="button" data-act="v240-fam-page" data-page="' + p[0] + '" data-tip="' + esc(p[3]) + '" aria-label="' + esc(p[3]) + '" class="v2381-mod-btn' + (on ? ' is-active' : '') + '">' +
          '<span class="v2381-mod-ico">' + p[1] + '</span>' +
          '<span class="v2381-mod-lbl truncate">' + esc(p[2]) + '</span>' +
          (showDot ? '<span class="v2381-vault-dot !bg-amber-500" aria-hidden="true"></span>' : '') +
        '</button>';
      }).join('') +

      inlineBdayWidgets +

      /* Quick Stewardship Actions & Local Burglesum Weather Context */
      '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<button type="button" data-act="fam-ai-daily" data-tip="✨ AI Refresh All 4 Family Cards" aria-label="AI Refresh 4 Cards" class="v240-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico">✨</span>' +
      '</button>' +
      '<button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" data-tip="▶ Start 45m Family Presence Timer" aria-label="45m Timer" class="v240-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico text-indigo-600">▶</span>' +
      '</button>' +
      '<button type="button" data-act="toggle-habit" data-hk="family" data-tip="' + (doneFam ? '✓ Family Habit Complete' : 'Mark Family Habit Complete') + '" aria-label="Toggle Family Complete" class="v240-only-mini v2381-mod-btn' + (doneFam ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico">' + (doneFam ? '✅' : '✓') + '</span>' +
      '</button>' +

      '<div class="v240-only-exp pt-1">' +
        '<div class="v2381-grp-hdr">⚡ STEWARDSHIP &amp; WEATHER</div>' +
        '<div class="sc !p-2.5 space-y-2 text-xs">' +
          '<div class="space-y-1">' +
            '<div class="flex items-center justify-between gap-1">' +
              '<button type="button" data-act="fl-open-settings" class="font-extrabold text-slate-900 truncate hover:underline text-left" title="Edit Location &amp; Board Games Shelf">📍 ' + esc(areaLbl) + '</button>' +
              '<button type="button" data-act="fl-wx-refresh" class="px-1.5 py-0.5 rounded-lg border border-sky-200 bg-white text-[10px] font-bold shrink-0" title="Refresh Weather">🔄</button>' +
            '</div>' +
            (wx ? '<div class="text-[11px] font-semibold text-sky-900">' + esc(wx.badge) + '</div>' : '') +
            '<div class="tg ' + (tCtx.isAfterDark ? 'bg-slate-800 text-amber-300' : 'bg-amber-100 text-amber-950') + ' w-full justify-center">' + esc(tCtx.badge) + '</div>' +
          '</div>' +
          '<div class="flex gap-1">' +
            '<button type="button" data-act="fam-ai-daily" class="bp sf-slim-act flex-1">' + (TELC.isBusy('fam-daily-plan') ? '⏳…' : '✨ AI 4 Cards') + '</button>' +
            '<button type="button" data-act="toggle-habit" data-hk="family" class="' + (doneFam ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-2.5">' + (doneFam ? '✓ Done' : '✓ Mark') + '</button>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-1">' +
            '<button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" class="bd sf-slim-toggle justify-center">▶ 45m</button>' +
            '<button type="button" data-act="rough-night" class="ba sf-slim-toggle justify-center" title="Switch today to Disrupted Baby-Night Mode">🌙 Rough</button>' +
            '<button type="button" data-act="fam-tog-auto-ai" class="' + (autoOn ? 'bd' : 'bg') + ' sf-slim-toggle justify-center" title="Toggle Daily Auto-AI">' + (autoOn ? '⚡ Auto' : '⚡ Off') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      dateWidget;
  }

  function transformFamilyToMultiPageWorkspace(rawHtml) {
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = rawHtml;

      var st = TELC.state;
      var ph = isPhone();
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: '', shortDate: 'Today' };

      var topChildren = Array.prototype.slice.call(tpl.content.children);
      var timerHtml = '';
      var todayCelebrationHtml = '';
      var bdayPrepSectionsHtml = '';
      var heroSectionEl = null;
      var memberCardsSecEl = null;
      var memoriesSecEl = null;

      topChildren.forEach(function (el) {
        if (!timerHtml && el.querySelector && el.querySelector('[data-act*="timer"]') && !el.querySelector('[data-v235-fam-type]')) {
          timerHtml += el.outerHTML;
        } else if (el.querySelector && el.querySelector('[data-act="fb34-push-bday-prayer"]')) {
          todayCelebrationHtml += el.outerHTML;
        } else if (el.querySelector && (el.querySelector('[data-fb34-chk]') || el.querySelector('[data-act="fb34-tog-ready-exp"]'))) {
          bdayPrepSectionsHtml += el.outerHTML;
        } else if (!heroSectionEl && el.querySelector && el.querySelector('[data-v235-fam-type]')) {
          heroSectionEl = el;
        } else if (!memberCardsSecEl && el.querySelector && el.querySelector('[data-fam-mem-type]')) {
          memberCardsSecEl = el;
        } else if (!memoriesSecEl && el.querySelector && el.querySelector('[data-fwin]')) {
          memoriesSecEl = el;
        }
      });

      if (!heroSectionEl || !memberCardsSecEl) return rawHtml;

      /* Extract task completion counter badge & Combined Studio card from heroSectionEl */
      var taskSummary = '4 Cards';
      Array.prototype.forEach.call(heroSectionEl.querySelectorAll('.tg'), function (tg) {
        var txt = (tg.textContent || '').trim();
        if (/Tasks$/i.test(txt)) taskSummary = txt;
      });

      var comboSel = heroSectionEl.querySelector('[data-v235-fam-type]');
      var comboStudioBox = comboSel ? comboSel.closest('.sc') : null;
      var dedicatedStudioHtml = '';
      if (comboStudioBox) {
        var cloneStudio = comboStudioBox.cloneNode(true);
        cloneStudio.className = 'cd !border-teal-300 space-y-3';
        dedicatedStudioHtml = cloneStudio.outerHTML;
      }

      var bdayModel = getFamilyBirthdaySidebarModel();
      var stageHtml = '';
      if (famSideUi.page === 'studio') {
        stageHtml = dedicatedStudioHtml;
      } else if (famSideUi.page === 'birthdays') {
        stageHtml = renderFullBirthdaysPageHtml(d.id, bdayPrepSectionsHtml, bdayModel);
      } else {
        stageHtml = memberCardsSecEl.outerHTML +
          (memoriesSecEl ? memoriesSecEl.outerHTML : '');
      }

      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('famDeskRailMode') : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(st.famRailAutoHover);
      var phMode = st.phoneFamRailMode === 'hidden' ? 'hidden' : 'icons';

      var sidebarBody = buildFamilySidebarBodyHtml(d, bdayModel, taskSummary);
      var railInner = ph
        ? '<button type="button" data-act="v240-fam-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Family Sidebar">&raquo;</button>' +
          sidebarBody +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v240-fam-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>'
        : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">👨‍👩‍👦‍👦 Family</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v240-fam-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v240-fam-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +
          sidebarBody;

      var phoneDrawerHtml = (ph && famSideUi.phoneDrawerOpen && typeof TELC.v240BuildPhoneDrawerHtml === 'function')
        ? TELC.v240BuildPhoneDrawerHtml({
            title: '👨‍👩‍👦‍👦 Family Stewardship',
            phMode: phMode,
            closeAct: 'v240-fam-close-drawer',
            setRailAct: 'v240-fam-phone-rail',
            bodyHtml: sidebarBody
          })
        : '';

      var pageMeta = {
        cards:     ['👨‍👩‍👦‍👦', 'Daily Family Stewardship Cards', taskSummary],
        studio:    ['🎯',     'Combined Family & Brothers Activity Studio', 'Time- & Weather-Smart'],
        birthdays: ['🎉',     'Milestones, Anniversaries & Birthdays', bdayModel.active30.length ? (bdayModel.active30.length + ' Active Countdown') : 'All Enrolled Dates']
      }[famSideUi.page] || ['👨‍👩‍👦‍👦', 'Daily Family Cards', taskSummary];

      var doneFam = Boolean(st.dayHabits && st.dayHabits[d.id] && st.dayHabits[d.id].family);
      var phLeftToggle = !ph ? '' : (phMode === 'hidden'
        ? '<button type="button" data-act="v240-fam-open-drawer" class="bd sf-slim-act !px-2" title="Open Family Sidebar">☰ ' + pageMeta[0] + '</button>' +
          '<button type="button" data-act="v240-fam-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
        : '<button type="button" data-act="v240-fam-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

      var topHdrHtml = ph
        ? '<div id="v240-fam-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs !border-teal-200">' +
            '<div class="flex items-center gap-1.5 min-w-0">' +
              phLeftToggle +
              '<span class="font-extrabold text-slate-900 truncate">' + esc(pageMeta[0] + ' ' + pageMeta[1]) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (bdayModel.active30.length && famSideUi.page !== 'birthdays'
                ? '<button type="button" data-act="v240-fam-page" data-page="birthdays" class="' + (bdayModel.hasUnfinished30 ? 'ba' : 'bg') + ' sf-slim-act !px-2" title="Open Milestones &amp; Events Prep">🎉</button>'
                : '') +
              '<button type="button" data-act="fam-ai-daily" class="bp sf-slim-act !px-2" title="AI Refresh 4 Cards">✨</button>' +
              '<button type="button" data-act="toggle-habit" data-hk="family" class="' + (doneFam ? 'bp !bg-emerald-600' : 'bg') + ' sf-slim-act !px-2">' + (doneFam ? '✓' : 'Done') + '</button>' +
            '</div>' +
          '</div>'
        : '<div id="v240-fam-hdr" class="v240-top-hdr cd !py-2.5 !px-3.5 flex flex-wrap items-center justify-between gap-2 text-xs !border-teal-200 bg-gradient-to-r from-teal-50/70 via-white to-amber-50/35">' +
            '<div class="flex flex-wrap items-center gap-2 min-w-0">' +
              '<h1 class="text-sm sm:text-base font-extrabold text-slate-900">' + esc(pageMeta[0] + ' ' + pageMeta[1]) + '</h1>' +
              '<span class="tg bg-teal-100 text-teal-900 border border-teal-200">' + esc(pageMeta[2]) + '</span>' +
              '<span class="tg bg-emerald-50 text-emerald-800 border border-emerald-200">🌿 ' + esc(d.shortDate || d.id) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-1.5 shrink-0">' +
              (famSideUi.page === 'cards'
                ? '<button type="button" data-act="v240-fam-page" data-page="studio" class="bg sf-slim-act !px-2.5 !border-teal-300 !text-teal-950">🎯 Activity Studio &rarr;</button>'
                : '<button type="button" data-act="v240-fam-page" data-page="cards" class="bg sf-slim-act !px-2.5">&larr; 4 Member Cards</button>') +
              '<button type="button" data-act="fl-open-settings" class="bg sf-slim-act !px-2.5" title="Board Games Shelf &amp; Home Location">🎲 Games Shelf</button>' +
            '</div>' +
          '</div>';

      return timerHtml +
        '<div id="v240-fam-drawer-host">' + phoneDrawerHtml + '</div>' +
        '<div id="fam-workspace" class="v240-ws" data-desk-rail="' + deskMode + '" data-phone-rail="' + phMode + '">' +
          topHdrHtml +
          '<div class="v240-rail-slot">' +
            '<aside id="fam-subbar" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Family Stewardship Navigation" class="v240-rail cd !p-2 flex flex-col gap-1">' +
              railInner +
            '</aside>' +
          '</div>' +
          '<div id="fam-stage" class="v240-stage space-y-3 min-w-0">' + stageHtml + '</div>' +
        '</div>';
    } catch (err) {
      console.warn('[v240-family-sidebar]', err);
      return rawHtml;
    }
  }

  /* =====================================================================
     3. OUTERMOST WRAPPER INSTALLER (RUNS AFTER MODULES 26, 27, 32 & 34)
     ===================================================================== */
  function ensureOutermostFaithAndFamilyWrappers() {
    if (!TELC.views) return;

    if (typeof TELC.views.faith === 'function' && !TELC.views.faith._v240IsTopmostFaith) {
      var innerFaith = TELC.views.faith;
      var outerFaith = function () {
        var html = innerFaith.apply(this, arguments);
        if (String(html || '').indexOf('id="faith-workspace"') !== -1) return html;
        return transformFaithToMultiPageWorkspace(html);
      };
      outerFaith._v240IsTopmostFaith = true;
      TELC.views.faith = outerFaith;
    }

    if (typeof TELC.views.family === 'function' && !TELC.views.family._v240IsTopmostFamily) {
      var innerFamily = TELC.views.family;
      var outerFamily = function () {
        var html = innerFamily.apply(this, arguments);
        if (String(html || '').indexOf('id="fam-workspace"') !== -1) return html;
        return transformFamilyToMultiPageWorkspace(html);
      };
      outerFamily._v240IsTopmostFamily = true;
      TELC.views.family = outerFamily;
    }

    /* Route programmatic scrollToFaithSection calls straight to the matching Faith sub-page */
    TELC.scrollToFaithSection = function (secId) {
      var nextPg = mapSecIdToFaithPage(secId);
      faithUi.page = nextPg;
      faithUi.userPicked = true;
      faithUi.phoneDrawerOpen = false;
      if (TELC.BibleReader && TELC.BibleReader.stopTts) TELC.BibleReader.stopTts();
      if (TELC.state && TELC.state.activeTab === 'faith') {
        TELC.renderMain();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }

  /* Hook renderMain so wrappers attach right after all synchronous module scripts finish */
  var prevRenderMainMp2 = TELC.renderMain;
  TELC.renderMain = function () {
    if (document.readyState !== 'loading') {
      ensureOutermostFaithAndFamilyWrappers();
    }
    return prevRenderMainMp2.apply(this, arguments);
  };

  document.addEventListener('DOMContentLoaded', ensureOutermostFaithAndFamilyWrappers);
  setTimeout(function () {
    ensureOutermostFaithAndFamilyWrappers();
    if (TELC.state && (TELC.state.activeTab === 'faith' || TELC.state.activeTab === 'family')) {
      TELC.renderMain();
    }
  }, 0);

  /* Intercept cross-tab schedule/birthday/trips jumps in capture phase so target sub-page opens on first paint */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (act === 'jump-dest' && btn.getAttribute('data-jtab') === 'faith') {
      var jfsec = btn.getAttribute('data-jfsec') || '';
      if (jfsec) {
        faithUi.page = mapSecIdToFaithPage(jfsec);
        faithUi.userPicked = true;
      }
    } else if (act === 'faith-yv-cfg') {
      faithUi.page = 'morning';
      faithUi.userPicked = true;
      faithUi.phoneDrawerOpen = false;
    } else if (act === 'fb34-jump-prep') {
      famSideUi.page = 'birthdays';
      famSideUi.phoneDrawerOpen = false;
    } else if (act === 'tr33-push-family') {
      famSideUi.page = 'studio';
    }
  }, true);

  /* =====================================================================
     4. REGISTERED ACTIONS FOR FAITH & FAMILY SIDEBARS
     ===================================================================== */
  TELC.registerActions({
    'v240-faith-page': function (el) {
      var pg = el.getAttribute('data-page') || 'morning';
      if (TELC.BibleReader && TELC.BibleReader.stopTts) TELC.BibleReader.stopTts();
      faithUi.page = pg;
      faithUi.userPicked = true;
      faithUi.phoneDrawerOpen = false;
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'faith-jump-sec': function (el) {
      var sec = (el && el.getAttribute('data-fsec')) || 'faith-sec-morning';
      TELC.scrollToFaithSection(sec);
    },
    'v240-faith-cycle-tr': function () {
      hideUniversalTip();
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || null;
      var trInfo = extractFaithTranslations(d);
      var nextTr = trInfo.codes[(trInfo.codes.indexOf(trInfo.curTr) + 1) % trInfo.codes.length] || 'ESV';
      if (TELC.BibleReader && TELC.BibleReader.stopTts) TELC.BibleReader.stopTts();
      TELC.state.bibleTranslation = nextTr;
      TELC.saveState();
      TELC.renderMain();
      TELC.showToast('📖 Translation: ' + nextTr, 'Switched active Scripture translation to ' + nextTr + '.', false);
    },
    'v240-faith-desk-rail': function () {
      hideUniversalTip();
      if (TELC.RailLayout) TELC.RailLayout.toggle('faithDeskRailMode');
      TELC.renderMain();
    },
    'v240-faith-autohover': function () {
      hideUniversalTip();
      TELC.state.faithRailAutoHover = !TELC.state.faithRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.faithRailAutoHover ? '⚡ Faith Sidebar Auto-Hover: ON' : '💬 Faith Sidebar Auto-Hover: OFF',
        TELC.state.faithRailAutoHover ? 'Hover the 54px icon rail to glide open devotional spaces.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v240-faith-open-drawer': function () {
      faithUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-faith-close-drawer': function () {
      faithUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-faith-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      faithUi.phoneDrawerOpen = false;
      TELC.state.phoneFaithRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    },

    /* Family Multi-Page Sidebar Actions */
    'v240-fam-page': function (el) {
      famSideUi.page = el.getAttribute('data-page') || 'cards';
      famSideUi.phoneDrawerOpen = false;
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'v240-fam-desk-rail': function () {
      hideUniversalTip();
      if (TELC.RailLayout) TELC.RailLayout.toggle('famDeskRailMode');
      TELC.renderMain();
    },
    'v240-fam-autohover': function () {
      hideUniversalTip();
      TELC.state.famRailAutoHover = !TELC.state.famRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.famRailAutoHover ? '⚡ Family Sidebar Auto-Hover: ON' : '💬 Family Sidebar Auto-Hover: OFF',
        TELC.state.famRailAutoHover ? 'Hover the 54px icon rail to glide open Family tools & Birthday prep.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v240-fam-open-drawer': function () {
      famSideUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-fam-close-drawer': function () {
      famSideUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-fam-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      famSideUi.phoneDrawerOpen = false;
      TELC.state.phoneFamRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });
})();

/* __V240_MP3_COMMAND_SIDEBAR_AND_COACH_MODAL__ */
(function initV240CommandSidebarAndPriorityCoachModal() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var TEACHER_SVG = TELC.v2392TeacherSvg ||
    '<svg class="v2392-teacher-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">' +
      '<path d="M12 3L2.5 8l9.5 5 9.5-5L12 3z" fill="currentColor" fill-opacity="0.26" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round"/>' +
      '<path d="M6.5 10.4v4.8c0 1.9 2.5 3.5 5.5 3.5s5.5-1.6 5.5-3.5v-4.8" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M20.5 8.5v5.5" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/>' +
      '<circle cx="20.5" cy="14.6" r="1.25" fill="currentColor"/>' +
    '</svg>';

  var cmdUi = {
    phoneDrawerOpen: false,
    sprintFocusOpen: false,
    modalOpen: false,
    autoShownBySig: {},
    lastAdaptSig: '',
    debriefCheckedDay: '',
    autoPopTimer: null
  };

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function nowHm() {
    var n = new Date();
    return String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  }

  function getTodayIso() {
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }

  function getIco(name, fb) {
    return (TELC.icon ? TELC.icon(name) : fb);
  }

  function hideTip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  function isRedundantGoalOrMinutesPill(txt) {
    if (!txt) return true;
    if (/AI TEACHER & PACE/i.test(txt)) return true;
    if (/^🎯/.test(txt) || /→\s*(?:A2|B1|B2|C1)\b/i.test(txt)) return true;
    if (/Balanced.*Sprint|4-Phase Sprint/i.test(txt)) return true;
    /* Omit raw `15/240m` pill only when it has no `Due` count, since 13A Pace Bar displays X/Ym (Z%) prominently */
    if (/^\s*⏱️\s*\d+\s*\/\s*\d+m\s*$/i.test(txt)) return true;
    return false;
  }

  function parsePaceStripClean(paceStripHtml) {
    var out = { pills: [], buttons: [], adviceText: '', debriefHtml: '', debriefAct: '', debriefIsOpen: false };
    if (!paceStripHtml) return out;
    var tpl = document.createElement('template');
    tpl.innerHTML = String(paceStripHtml);
    var root = tpl.content.querySelector('.v228-pace-strip') || tpl.content;
    var topBar = root.firstElementChild || root;

    Array.prototype.slice.call(topBar.querySelectorAll('.tg')).forEach(function (tg) {
      var txt = (tg.textContent || '').trim();
      if (isRedundantGoalOrMinutesPill(txt)) return;
      /* If combined `⏱️ 15/240m • 🃏 0 Due`, trim the duplicate `⏱️ 15/240m •` prefix so `🃏 0 Due` stays crisp! */
      if (/Due/i.test(txt) && /•/.test(txt)) {
        var cloneTg = tg.cloneNode(true);
        var parts = txt.split('•');
        cloneTg.textContent = parts[parts.length - 1].trim();
        out.pills.push(cloneTg.outerHTML);
        return;
      }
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
      clone.className = (isPri ? 'bp' : 'bg') + ' sf-slim-act !px-2.5 w-full justify-center';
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

  function maybeAutoAdaptAndComputeDebrief(dayId, tm, parts) {
    if (!TELC.state || TELC.state.activeTab !== 'command' || !dayId || !tm || tm.isLifeOnly) return;
    var st = TELC.state;
    var ad = st.v22AiAdaptation;
    var needAdapt = Boolean(!ad || ad.start !== st.studyStartDate || ad.exam !== st.examDate);
    var adaptSig = String(st.studyStartDate || '') + '|' + String(st.examDate || '');
    if (needAdapt && cmdUi.lastAdaptSig !== adaptSig && TELC.hasPersonalKey && TELC.hasPersonalKey() && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
      cmdUi.lastAdaptSig = adaptSig;
      setTimeout(function () {
        if (typeof TELC.v22RunAiAdaptation === 'function' && !(TELC.isBusy && TELC.isBusy('v22-adapt'))) {
          TELC.v22RunAiAdaptation();
        }
      }, 150);
    }
    if (parts && parts.debriefAct && !parts.debriefIsOpen && !parts.debriefHtml && cmdUi.debriefCheckedDay !== dayId) {
      cmdUi.debriefCheckedDay = dayId;
      var actFn = TELC.actions && TELC.actions[parts.debriefAct];
      if (typeof actFn === 'function') {
        setTimeout(function () {
          try { actFn(document.createElement('button')); } catch (e) {}
        }, 85);
      }
    }
  }

  /* =====================================================================
     1. UNIFIED 3-TIER PRIORITY & PACE PROGRESS ENGINE (`critical`|`important`|`happy`)
     ===================================================================== */
  function getCoachPrioritySnapshot(optDayObj) {
    var d = optDayObj || (TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: getTodayIso(), shortDate: 'Today' });
    var dayId = (d && d.id) || getTodayIso();
    var sch = (TELC.DaySolver && d) ? (TELC.DaySolver.getLastSolved(dayId) || TELC.DaySolver.solve(d)) : null;
    var meta = (sch && sch.meta) || {
      isToday: (dayId === getTodayIso()), gapMin: 10, studyCutoffHm: '18:15', bedHm: '22:15',
      endOfDayLabel: '22:15', spillMin: 0, driftMin: 0, firstPending: null,
      hasAnyOverride: false, preDinnerFreeMin: 0, freedTodayMin: 0, coachQuiet: false
    };
    var tm = (typeof TELC.v238GetTeacherHubModel === 'function') ? TELC.v238GetTeacherHubModel(dayId) : null;
    var parts = (tm && !tm.isLifeOnly) ? parsePaceStripClean(tm.paceStripHtml) : { pills: [], buttons: [], adviceText: '', debriefHtml: '' };

    if (tm && !tm.isLifeOnly) {
      maybeAutoAdaptAndComputeDebrief(dayId, tm, parts);
    }

    var met = (TELC.StudyTelemetry && typeof TELC.StudyTelemetry.getMetrics === 'function')
      ? TELC.StudyTelemetry.getMetrics(dayId)
      : null;
    var outMin = met ? (Number(met.outMin) || 0) : 0;
    var repMin = met ? (Number(met.repMin) || 0) : 0;
    var inpMin = met ? (Number(met.inpMin) || 0) : 0;
    var telemetryTot = outMin + repMin + inpMin;

    /* Count checked-off study blocks on Daily Command too so checking [✓] immediately advances Pace! */
    var allStudyBlocks = (sch && Array.isArray(sch.allBlocks))
      ? sch.allBlocks.filter(function (b) { return b && b.isStudy && !b.skipped; })
      : [];
    var doneSchedStudyMin = allStudyBlocks.filter(function (b) { return b.isDone; }).reduce(function (s, b) {
      return s + (Number(b.dur) || 0);
    }, 0);
    var totalSchedStudyMin = allStudyBlocks.reduce(function (s, b) {
      return s + (Number(b.dur) || 0);
    }, 0);

    var targetMin = Math.max(Number(sch && sch.split && sch.split.total) || 0, totalSchedStudyMin);
    var loggedMin = Math.max(telemetryTot, doneSchedStudyMin);
    var pct = targetMin > 0 ? Math.min(100, Math.round((loggedMin / targetMin) * 100)) : 100;

    var now = new Date();
    var hm = now.getHours() * 60 + now.getMinutes();
    var dayFrac = Math.max(0, Math.min(1, (hm - 480) / 600)); /* 08:00 -> 18:00 */
    var expectedMinNow = meta.isToday ? Math.round(targetMin * dayFrac * 0.85) : 0;
    var deficitMin = Math.max(0, expectedMinNow - loggedMin);
    var remStudyMin = Math.max(0, targetMin - loggedMin);

    var prio = 'happy';
    var reasonShort = 'Teacher Happy ✓';
    var paceStatusLbl = 'ON TRACK';

    if (tm && !tm.isLifeOnly && !meta.coachQuiet) {
      var combinedTxt = ((tm.sprintFocus || '') + ' ' + (parts.adviceText || '') + ' ' + (parts.debriefHtml || '')).replace(/<[^>]+>/g, ' ');
      if (meta.spillMin > 0) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = '+' + meta.spillMin + 'm past ' + meta.bedHm + ' — Catch Back!';
      } else if (meta.isToday && meta.driftMin >= 60) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = meta.driftMin + 'm behind schedule!';
      } else if (meta.isToday && targetMin >= 60 && hm >= 810 && pct < 25) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = 'Only ' + pct + '% logged this afternoon!';
      } else if (meta.isToday && targetMin >= 60 && hm >= 960 && pct < 50) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = remStudyMin + 'm left before ' + meta.studyCutoffHm + '!';
      } else if (/behind pace|critical|urgent|immediately/i.test(combinedTxt) && meta.isToday && (meta.driftMin >= 25 || (pct < 40 && hm >= 720))) {
        prio = 'critical';
        paceStatusLbl = 'CRITICAL';
        reasonShort = 'Behind exam sprint pace!';
      } else if (meta.isToday && meta.driftMin >= 20) {
        prio = 'important';
        paceStatusLbl = 'BEHIND';
        reasonShort = meta.driftMin + 'm behind clock';
      } else if (meta.isToday && targetMin >= 45 && hm >= 660 && deficitMin >= 30 && pct < 85) {
        prio = 'important';
        paceStatusLbl = 'BEHIND';
        reasonShort = '+' + deficitMin + 'm needed to match pace';
      } else if (tm.sug && tm.sug.weight >= 10 && pct < 85) {
        prio = 'important';
        paceStatusLbl = 'FOCUS DUE';
        reasonShort = 'Weakness: ' + tm.sug.cat + ' (' + tm.sug.weight + '×)';
      } else if (Number(tm.vaultCnt) >= 35 && pct < 75 && meta.isToday && hm >= 630) {
        prio = 'important';
        paceStatusLbl = 'VAULT DUE';
        reasonShort = tm.vaultCnt + ' active Vault repairs';
      }
    }

    var fallbackDebriefHtml = (function () {
      var line = '';
      if (prio === 'critical') {
        line = (meta.isToday && meta.driftMin >= 45)
          ? ('Schedule is ' + meta.driftMin + 'm behind clock with ' + loggedMin + '/' + targetMin + 'm logged. Tap "⚡ Catch Back Before ' + esc(meta.studyCutoffHm) + '" below (or ⏩ Start Now on your next card) to tighten breaks/gaps without touching Evening Sanctuary.')
          : ('Logged ' + loggedMin + '/' + targetMin + 'm (' + pct + '%) so far today. Start 1 timed Output block (60% exam weight) + top Vault repair right away before ' + esc(meta.studyCutoffHm) + '.');
      } else if (prio === 'important') {
        line = 'Logged ' + loggedMin + '/' + targetMin + 'm (' + pct + '%). ' +
          (deficitMin >= 20 ? ('Complete ~' + deficitMin + 'm of focused German next to pull even with today\'s pace curve.') : 'Slot your top weakness drill while pre-dinner capacity is open.');
      } else {
        line = 'Strong momentum (' + loggedMin + '/' + targetMin + 'm • ' + pct + '%). Your schedule and 60/25/15 study pace are right on track — AI Teacher is happy!';
      }
      return '<div class="space-y-1 text-xs text-slate-700 leading-relaxed">' +
        '<div class="flex flex-wrap items-center justify-between gap-1">' +
          '<strong class="text-slate-900">📊 Live Pace Debrief</strong>' +
          '<span class="font-mono text-[10.5px] text-slate-500">Out ' + outMin + 'm • Rep ' + repMin + 'm • Inp ' + inpMin + 'm' + (tm && tm.vaultCnt ? (' • Vault ' + tm.vaultCnt) : '') + '</span>' +
        '</div>' +
        '<div>' + line + '</div>' +
      '</div>';
    })();

    return {
      day: d,
      dayId: dayId,
      sch: sch,
      meta: meta,
      tm: tm,
      parts: parts,
      isLifeOnly: Boolean(!tm || tm.isLifeOnly),
      coachQuiet: Boolean(meta.coachQuiet && (!tm || !tm.isLifeOnly)),
      prio: prio,                    /* 'critical' | 'important' | 'happy' */
      paceStatusLbl: paceStatusLbl,  /* 'CRITICAL' | 'BEHIND' | 'FOCUS DUE' | 'ON TRACK' */
      reasonShort: reasonShort,
      loggedMin: loggedMin,
      targetMin: targetMin,
      remStudyMin: remStudyMin,
      pct: pct,
      outMin: outMin,
      repMin: repMin,
      inpMin: inpMin,
      debriefHtml: parts.debriefHtml || fallbackDebriefHtml
    };
  }

  TELC.v240GetCoachPrioritySnapshot = getCoachPrioritySnapshot;

  /* =====================================================================
     2. CENTERED PRIORITY FLOATING AI TEACHER MODAL (`Q8A` — PC & PHONE)
     ===================================================================== */
  function ensureCoachModalHost() {
    var host = document.getElementById('v240-coach-modal-overlay');
    if (!host) {
      host = document.createElement('div');
      host.id = 'v240-coach-modal-overlay';
      host.className = 'v240-coach-ov hidden no-print';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      document.body.appendChild(host);
      host.addEventListener('click', function (ev) {
        if (ev.target === host) closeCoachModal();
      });
    }
    return host;
  }

  function renderPaceIndicatorBoxHtml(snap) { if (TELC.state && TELC.state.activeTab === 'command') return '';
    if (snap.isLifeOnly) {
      return '<div class="v240-pace-box" data-prio="happy">' +
        '<div class="flex items-center justify-between gap-1 font-extrabold"><span>🌿 365-DAY LIFE MODE</span><span>Study Paused</span></div>' +
      '</div>';
    }
    var dot = snap.prio === 'critical' ? '🔴' : (snap.prio === 'important' ? '🟠' : '🟢');
    var barW = snap.targetMin > 0 ? Math.max(snap.loggedMin > 0 ? 6 : 2, snap.pct) : 100;
    return '<div class="v240-pace-box" data-prio="' + snap.prio + '">' +
      '<div class="flex items-center justify-between gap-1.5">' +
        '<span class="font-black tracking-tight">' + dot + ' PACE: ' + esc(snap.paceStatusLbl) + '</span>' +
        '<span class="font-mono font-black">' + snap.loggedMin + '/' + snap.targetMin + 'm (' + snap.pct + '%)</span>' +
      '</div>' +
      '<div class="v240-pace-track"><div class="v240-pace-fill" style="width:' + barW + '%"></div></div>' +
      '<div class="flex items-center justify-between gap-1 text-[10px] font-bold opacity-90">' +
        '<span class="truncate">' + esc(snap.reasonShort) + '</span>' +
        (snap.meta && snap.meta.isToday && snap.remStudyMin > 0 ? '<span class="font-mono shrink-0">-' + snap.remStudyMin + 'm</span>' : '<span class="shrink-0">✓</span>') +
      '</div>' +
    '</div>';
  }

  function openCoachModal(optSnap) {
    var snap = (optSnap && optSnap.dayId) ? optSnap : getCoachPrioritySnapshot();
    if (!snap || !snap.tm) return;
    cmdUi.modalOpen = true;
    var host = ensureCoachModalHost();
    var tm = snap.tm, meta = snap.meta, sug = tm.sug;

    var hdrTitle = snap.prio === 'critical'
      ? '🔴 CRITICAL: AI TEACHER & PACE ALERT'
      : (snap.prio === 'important'
          ? '🟠 IMPORTANT: AI TEACHER PACE CHECK-IN'
          : '🟢 AI TEACHER & PACE — ON TRACK ✓');

    var sugCardHtml = !sug ? '' :
      '<div class="p-3 rounded-xl bg-amber-50/95 border border-amber-300 space-y-2 text-xs">' +
        '<div class="flex items-start justify-between gap-2">' +
          '<div><span class="tg bg-amber-400 text-slate-950 mr-1.5">🎯 TOP WEAKNESS</span>' +
            '<strong class="text-slate-900">' + esc(sug.cat) + ' (' + sug.weight + '× weight)</strong></div>' +
          '<button type="button" data-act="v19-coach-decline" data-sid="' + esc(sug.sid) + '" class="bg !py-0.5 !px-2 !text-[11px]" title="Dismiss suggestion">&times;</button>' +
        '</div>' +
        '<div class="text-slate-700 leading-snug">' +
          (sug.fitsToday
            ? ('~' + sug.todayFree + 'm unscheduled capacity open before ' + esc(sug.cutoffHm) + '. Slot a ' + sug.dur + 'm ' + esc(sug.subName) + ' repair block?')
            : ('Pre-' + esc(sug.cutoffHm) + ' window is tight (~' + sug.todayFree + 'm left). Swap focus in-place (0m added)?')) +
        '</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          (!sug.fitsToday ? '<button type="button" data-act="v221-coach-swap" data-sid="' + esc(sug.sid) + '" data-sub="' + esc(sug.sub) + '" data-uid="' + esc(sug.uid) + '" data-cat="' + esc(sug.cat) + '" class="ba sf-slim-act !px-3">🔄 Swap Focus In-Place (0m)</button>' : '') +
          (sug.fitsToday || sug.altDay ? '<button type="button" data-act="v21-coach-accept" data-sid="' + esc(sug.sid) + '" data-tday="' + esc(sug.targetDayId) + '" data-tlabel="' + esc(sug.targetDayLabel) + '" data-cat="' + esc(sug.cat) + '" data-dur="' + sug.dur + '" data-sub="' + esc(sug.sub) + '" data-subname="' + esc(sug.subName) + '" data-uid="' + esc(sug.uid) + '" class="bp sf-slim-act !px-3">' + (sug.fitsToday ? ('✅ Slot +' + sug.dur + 'm Today') : ('✅ Queue on ' + esc(sug.altDay.id))) + '</button>' : '') +
        '</div>' +
      '</div>';

    var showCatchBack = Boolean(meta && meta.isToday && (meta.driftMin > 10 || meta.spillMin > 0));

    host.innerHTML =
      '<div class="v240-coach-card text-xs" data-prio="' + snap.prio + '">' +
        '<div class="v240-coach-hdr">' +
          '<div class="flex items-center gap-2 min-w-0">' +
            TEACHER_SVG +
            '<span class="text-xs sm:text-sm truncate">' + esc(hdrTitle) + '</span>' +
          '</div>' +
          '<button type="button" data-act="v240-coach-modal-close" class="px-2 py-0.5 rounded-lg bg-black/20 hover:bg-black/30 text-current text-sm font-black shrink-0" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="v240-coach-body">' +
          renderPaceIndicatorBoxHtml(snap) +
          sugCardHtml +
          (snap.parts.adviceText
            ? '<div class="sc !p-3 space-y-1">' +
                '<div class="text-[11px] font-extrabold uppercase tracking-wide text-indigo-800">🎓 AI Teacher Coach Advice</div>' +
                '<p class="text-xs text-slate-800 leading-relaxed">' + esc(snap.parts.adviceText) + '</p>' +
              '</div>'
            : '') +
          '<div class="sc !p-3">' + snap.debriefHtml + '</div>' +
          (snap.prio !== 'happy'
            ? '<div class="text-[11px] text-slate-500 font-semibold">🔔 This alert stays docked in your <strong>Flow &amp; Coach</strong> sidebar until your work is caught back and the AI Teacher turns <strong>🟢 Happy</strong>.</div>'
            : '') +
        '</div>' +
        '<div class="v240-coach-ftr">' +
          '<div class="flex items-center gap-1.5">' +
            '<button type="button" data-act="v22-ai-adapt-plan" class="bg sf-slim-act !px-2.5">' + (tm.busyAdapt ? '⏳ Adapting…' : '🔄 Re-check Pace') + '</button>' +
            '<button type="button" data-act="jump-study" data-sub="teachermode" class="bg sf-slim-act !px-2.5">🎓 Open Studio &rarr;</button>' +
          '</div>' +
          '<div class="flex items-center gap-1.5">' +
            (showCatchBack
              ? '<button type="button" data-act="v240-modal-catch-back" class="ba sf-slim-act !px-3">⚡ Catch Back (' + esc(meta.studyCutoffHm) + ')</button>'
              : '') +
            '<button type="button" data-act="v240-coach-modal-close" class="bp sf-slim-act !px-3.5">Got It</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    host.classList.remove('hidden');
  }

  function closeCoachModal() {
    cmdUi.modalOpen = false;
    var host = document.getElementById('v240-coach-modal-overlay');
    if (host) {
      host.classList.add('hidden');
      host.innerHTML = '';
    }
  }

  TELC.v240OpenCoachModal = function () { openCoachModal(); };
  TELC.v238FocusUnifiedTeacher = function () { openCoachModal(); };

  function evaluateAutoPopCoachModal(snap) {
    if (!snap || snap.isLifeOnly || snap.coachQuiet) return;
    if (!TELC.state || TELC.state.activeTab !== 'command' || !snap.meta || !snap.meta.isToday) return;

    /* Reset auto-pop memory once user catches back to 🟢 Happy so a later afternoon slip can alert cleanly */
    if (snap.prio === 'happy') {
      delete cmdUi.autoShownBySig[snap.dayId + '::important'];
      delete cmdUi.autoShownBySig[snap.dayId + '::critical'];
      return;
    }

    var sig = snap.dayId + '::' + snap.prio;
    if (cmdUi.autoShownBySig[sig]) return;
    if (snap.prio === 'important' && cmdUi.autoShownBySig[snap.dayId + '::critical']) return;

    cmdUi.autoShownBySig[sig] = 1;
    if (cmdUi.autoPopTimer) clearTimeout(cmdUi.autoPopTimer);
    cmdUi.autoPopTimer = setTimeout(function () {
      cmdUi.autoPopTimer = null;
      if (TELC.state && TELC.state.activeTab === 'command') {
        openCoachModal();
      }
    }, 160);
  }

  /* =====================================================================
     3. SHARED SIDEBAR TEACHER & FLOW BUILDERS (PC & 3-STATE MOBILE)
     ===================================================================== */
  function buildSidebarTeacherSectionHtml(snap) {
    var tm = snap.tm;
    if (!tm || (snap.coachQuiet && !snap.isLifeOnly)) return '';

    var prioDotCls = snap.prio === 'critical'
      ? '!bg-rose-600'
      : (snap.prio === 'important' ? '!bg-amber-500' : '!bg-emerald-500');

    var miniTip = '🎓 AI Teacher (' + snap.paceStatusLbl + ' • ' + snap.loggedMin + '/' + snap.targetMin + 'm • ' + snap.pct + '%) — Click for Coach Advice & Debrief';

    var alertBtnLbl = snap.prio === 'critical'
      ? '🔴 Critical Coach Alert — Open !'
      : (snap.prio === 'important'
          ? '🟠 Important Coach Note — Open !'
          : '🟢 Teacher Happy ✓ (View Debrief)');

    return '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<div class="v2381-grp-hdr">🎓 AI TEACHER &amp; PACE</div>' +

      /* Minimised 54px (PC) / 46px (Phone) Teacher Crest + Color-Coded Pace Dot */
      '<button type="button" data-act="v240-coach-modal-open" data-tip="' + esc(miniTip) + '" aria-label="' + esc(miniTip) + '" class="v240-only-mini v2392-rail-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico">' + TEACHER_SVG + '</span>' +
        '<span class="v2381-vault-dot ' + prioDotCls + '" aria-hidden="true"></span>' +
      '</button>' +

      /* Expanded Sidebar Box: 13A Pace Progress Bar + Persistent Alert + Homework + Sprint Focus (NO raw Coach Advice!) */
      '<div class="v240-only-exp v2392-rail-only-exp sc !p-2.5 space-y-2 text-xs">' +
        renderPaceIndicatorBoxHtml(snap) +
        '<button type="button" data-act="v240-coach-modal-open" class="v240-rail-alert-btn" data-prio="' + snap.prio + '">' +
          '<span class="truncate">' + esc(alertBtnLbl) + '</span>' +
          '<span class="shrink-0">&rarr;</span>' +
        '</button>' +
        (snap.parts.pills.length ? '<div class="flex flex-wrap gap-1">' + snap.parts.pills.join('') + '</div>' : '') +
        (snap.parts.buttons.length ? '<div class="space-y-1">' + snap.parts.buttons.join('') + '</div>' : '') +
        (!snap.isLifeOnly && tm.sprintFocus
          ? '<div class="pt-1 border-t border-slate-200/70">' +
              '<button type="button" data-act="v240-tog-sprint-focus" class="text-[11px] font-extrabold text-indigo-700 hover:underline">' +
                (cmdUi.sprintFocusOpen ? '▲ Hide Sprint Focus' : '▾ Sprint Focus') +
              '</button>' +
              (cmdUi.sprintFocusOpen
                ? '<p class="mt-1.5 p-2 rounded-lg bg-white/85 border border-slate-200/80 text-[11px] text-slate-700 leading-relaxed">' + esc(tm.sprintFocus) + '</p>'
                : '') +
            '</div>'
          : '') +
      '</div>';
  }

  function buildFlowStatusAndActionsHtml(snap, clockStr, activeQaMode) {
    var meta = snap.meta;
    var freeCapMin = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
    var showFree = Boolean((!snap.day || !snap.day.isLifeOnly || meta.isPostExam || meta.isCareerMode) && freeCapMin >= 15);

    var statusTip = clockStr + ' • ' +
      (!meta.firstPending ? 'All Complete' : (meta.isToday && meta.driftMin > 10 ? (meta.driftMin + 'm Behind (Next ' + meta.firstPending.startHm + ')') : ('On Track (Next ' + meta.firstPending.startHm + ')'))) +
      (showFree ? (' • +' + freeCapMin + 'm Free') : '') +
      ' • Wall ' + meta.studyCutoffHm + ' • Sleep ' + meta.endOfDayLabel;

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
      ? '<span class="tg bg-rose-100 text-rose-900 border border-rose-300">⚠️ +' + meta.spillMin + 'm &gt;' + esc(meta.bedHm) + '</span>'
      : '<span class="tg v2396-pill-sleep">🌙 ' + esc(meta.endOfDayLabel) + '</span>';

    var miniTone = !meta.firstPending
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : (meta.spillMin > 0
          ? 'bg-rose-100 text-rose-900 border-rose-300'
          : (meta.isToday && meta.driftMin > 10
              ? 'bg-amber-100 text-amber-950 border-amber-300'
              : 'bg-emerald-100 text-emerald-900 border-emerald-300'));
    var miniSym = !meta.firstPending ? '✓' : (meta.spillMin > 0 ? '⚠️' : (meta.isToday && meta.driftMin > 10 ? '⏳' : '🟢'));

    var icoCoffee = getIco('coffee', '☕');
    var icoAppt = getIco('plusCal', '📅');
    var icoTask = getIco('plusChk', '✅');

    var inlineGapHtml =
      '<button type="button" data-act="v2396-cycle-gap" data-tip="↔ Transition Gap: ' + meta.gapMin + 'm (Tap to cycle 0m → 20m)" aria-label="Cycle Transition Gap" class="v240-only-mini v2392-rail-only-mini v2381-mod-btn">' +
        '<span class="v2381-mod-ico v2396-gap-mini-ico font-mono">↔' + meta.gapMin + '</span>' +
      '</button>' +
      '<div class="v240-only-exp v2392-rail-only-exp v2396-gap-bar" title="Breathing room inserted automatically between movable schedule cards.">' +
        '<span class="text-[11px] font-extrabold text-slate-700 pl-1 shrink-0">↔ Gap</span>' +
        '<div class="flex items-center gap-0.5">' +
          [0, 5, 10, 15, 20].map(function (g) {
            var on = (Number(meta.gapMin) === g);
            return '<button type="button" data-act="v238-pick-gap" data-gap="' + g + '" class="v2396-gap-seg font-mono' + (on ? ' is-active' : '') + '">' + g + 'm</button>';
          }).join('') +
        '</div>' +
      '</div>';

    return '<div class="v240-only-mini v2392-rail-only-mini flex flex-col items-center gap-1 py-0.5" data-tip="' + esc(statusTip) + '">' +
        '<span id="sched-live-clock-pc-mini" class="font-mono text-[10px] font-black text-slate-900 leading-none tabular-nums">' + esc(clockStr) + '</span>' +
        '<span class="w-8 h-7 rounded-lg border flex items-center justify-center text-xs ' + miniTone + '">' + miniSym + '</span>' +
      '</div>' +
      '<div class="v240-only-exp v2392-rail-only-exp sc !p-2.5 space-y-2 text-xs">' +
        '<div class="text-center pt-0.5">' +
          '<span id="sched-live-clock" class="v2396-pc-big-clock font-mono text-slate-900">' + esc(clockStr) + '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-center gap-1.5">' + driftPill + nextPill + '</div>' +
        '<div class="flex flex-wrap items-center justify-center gap-2">' + dinnerWallPill + sleepTargetPill + '</div>' +
        (showFree
          ? '<div class="flex items-center justify-center pt-1.5 border-t border-slate-200/70">' +
              '<span class="tg bg-emerald-600 text-white shadow-sm">🟢 +' + freeCapMin + 'm Free</span>' +
            '</div>'
          : '') +
      '</div>' +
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
      buildSidebarTeacherSectionHtml(snap);
  }

  /* =====================================================================
     4. UNIFIED DAILY COMMAND TRANSFORMER (PC & 3-STATE MOBILE)
     ===================================================================== */
  TELC.v2392TransformCommandPc = function (html) {
    try {
      var ph = isPhone();
      var shufActive = Boolean(TELC.DaySolver && typeof TELC.DaySolver.isShuffleMode === 'function' && TELC.DaySolver.isShuffleMode());

      /* Keep single-bar sticky Shuffle morph untouched on Phone while shuffling cards by thumb! */
      if (ph && shufActive) {
        return html;
      }

      var tpl = document.createElement('template');
      tpl.innerHTML = html;
      var oldFlow = tpl.content.querySelector('#v2353-flow-card') || tpl.content.querySelector('#v234-sticky-flow');
      if (oldFlow && oldFlow.parentNode) {
        oldFlow.parentNode.removeChild(oldFlow);
      }

      var snap = getCoachPrioritySnapshot();
      evaluateAutoPopCoachModal(snap);

      var drawerHtml = (TELC.DaySolver && typeof TELC.DaySolver.renderQuickAddDrawer === 'function')
        ? (TELC.DaySolver.renderQuickAddDrawer() || '')
        : '';
      var activeQaMode = '';
      if (drawerHtml) {
        if (/Buffer Break/i.test(drawerHtml)) activeQaMode = 'break';
        else if (/Appointment|Hard Anchor/i.test(drawerHtml)) activeQaMode = 'appt';
        else activeQaMode = 'task';
      }

      var clockStr = nowHm();
      var sidebarBody = buildFlowStatusAndActionsHtml(snap, clockStr, activeQaMode);
      var meta = snap.meta;

      /* ---------------- A. PHONE 3-STATE COMMAND SIDEBAR ---------------- */
      if (ph) {
        if (TELC.state && !TELC.state._v2423CmdRailClean) {
          TELC.state._v2423CmdRailClean = true;
          if (!TELC.state.phoneCmdRailMode || TELC.state.phoneCmdRailMode === 'icons') {
            TELC.state.phoneCmdRailMode = 'hidden';
          }
        }
        var phMode = (TELC.state && TELC.state.phoneCmdRailMode === 'icons') ? 'icons' : 'hidden';
        var railInnerPh =
          '<button type="button" data-act="v240-cmd-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Flow &amp; Coach Sidebar">&raquo;</button>' +
          sidebarBody +
          '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
          '<button type="button" data-act="v240-cmd-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>';

        var phoneDrawerHtml = (cmdUi.phoneDrawerOpen && typeof TELC.v240BuildPhoneDrawerHtml === 'function')
          ? TELC.v240BuildPhoneDrawerHtml({
              title: '⏱️ Flow & AI Teacher',
              phMode: phMode,
              closeAct: 'v240-cmd-close-drawer',
              setRailAct: 'v240-cmd-phone-rail',
              bodyHtml: sidebarBody
            })
          : '';

        var phLeftToggle = phMode === 'hidden'
          ? '<button type="button" data-act="v240-cmd-open-drawer" class="bd sf-slim-act !px-2" title="Open Flow &amp; Coach Drawer">☰ ⏱️</button>' +
            '<button type="button" data-act="v240-cmd-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Flow Icon Sidebar">&raquo;</button>'
          : '<button type="button" data-act="v240-cmd-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>';

        var freeCap = Math.max(Number(meta.preDinnerFreeMin) || 0, Number(meta.freedTodayMin) || 0);
        var phDriftChip = !meta.firstPending
          ? '<span class="tg bg-emerald-100 text-emerald-900">✓ Done</span>'
          : (meta.isToday && meta.driftMin > 10
              ? '<span class="tg bg-amber-100 text-amber-950">⏳ +' + meta.driftMin + 'm</span>'
              : (freeCap >= 15
                  ? '<span class="tg bg-emerald-600 text-white">🟢 +' + freeCap + 'm</span>'
                  : '<span class="tg bg-emerald-100 text-emerald-900">✓ ' + esc(meta.firstPending.startHm) + '</span>'));

        var phCoachBtnCls = snap.prio === 'critical'
          ? 'v2395-mini-teach-btn is-critical'
          : (snap.prio === 'important'
              ? 'v2395-mini-teach-btn is-important'
              : 'tg bg-emerald-100 text-emerald-900 border border-emerald-300 cursor-pointer !py-1 !px-2');
        var phCoachBtnLbl = snap.prio === 'critical'
          ? ('🎓 ' + snap.pct + '% !')
          : (snap.prio === 'important'
              ? ('🎓 ' + snap.pct + '% !')
              : ('🎓 ' + snap.pct + '% ✓'));

        var phTopHdr =
          '<div id="v240-cmd-ph-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs !border-indigo-300">' +
            '<div class="flex items-center gap-1.5 min-w-0">' +
              phLeftToggle +
              '<span id="sched-live-clock-mini" class="font-mono text-xs font-black text-slate-900 tabular-nums shrink-0">⏱️ ' + esc(clockStr) + '</span>' +
              phDriftChip +
            '</div>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              '<button type="button" data-act="v240-coach-modal-open" class="' + phCoachBtnCls + '" title="Open AI Teacher Pace &amp; Advice">' + esc(phCoachBtnLbl) + '</button>' +
              '<button type="button" data-act="v235-tog-shuffle" class="bg sf-slim-icon !min-w-[30px] !px-1.5 !border-indigo-300 !text-indigo-900" title="Shuffle Card Order">🔀</button>' +
            '</div>' +
          '</div>';

        var phQaCard = drawerHtml
          ? '<div id="v240-ph-qa-card" class="cd !p-2.5 !border-2 !border-indigo-400">' + drawerHtml + '</div>'
          : '';

        return '<div id="v240-cmd-ph-drawer-host">' + phoneDrawerHtml + '</div>' +
          '<div id="cmd-ph-workspace" class="v240-ws" data-phone-rail="' + phMode + '">' +
            phTopHdr +
            '<div class="v240-rail-slot">' +
              '<aside id="cmd-ph-subbar" aria-label="Flow &amp; Coach Sidebar" class="v240-rail cd !p-2 flex flex-col gap-1">' +
                railInnerPh +
              '</aside>' +
            '</div>' +
            '<div id="cmd-ph-stage" class="v240-stage space-y-2.5 min-w-0">' +
              phQaCard +
              tpl.innerHTML +
            '</div>' +
          '</div>';
      }

      /* ---------------- B. DESKTOP COLLAPSIBLE LEFT FLOW SIDEBAR ---------------- */
      var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('commandDeskRailMode', 1100) : 'expanded';
      var collapsed = (deskMode === 'collapsed');
      var autoHover = Boolean(TELC.state && TELC.state.commandRailAutoHover);

      var railHtmlPc =
        '<aside id="v2392-pc-flow-rail" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Flow &amp; AI Teacher Sidebar" class="cd !p-2 flex flex-col gap-1 ' + (meta.spillMin > 0 ? '!border-rose-300' : '') + '">' +
          '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">⏱️ Flow &amp; Coach</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (collapsed
                ? '<button type="button" data-act="v2392-cmd-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Flow Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v2392-cmd-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Flow Sidebar Open (272px)' : 'Minimise to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +
          sidebarBody +
        '</aside>';

      var pcPopoverHtml = drawerHtml
        ? '<div id="v2392-pc-flow-popover" class="v2392-pc-side-popover" role="dialog" aria-label="Quick Schedule Form">' + drawerHtml + '</div>'
        : '';

      return '<div id="cmd-pc-workspace" data-desk-rail="' + deskMode + '">' +
        '<div id="cmd-pc-rail-slot">' +
          railHtmlPc +
          '<div id="v2392-pc-flow-popover-host">' + pcPopoverHtml + '</div>' +
        '</div>' +
        '<div id="cmd-pc-stage" class="space-y-3 min-w-0">' + tpl.innerHTML + '</div>' +
      '</div>';
    } catch (err) {
      console.warn('[v240-cmd-sidebar]', err);
      return html;
    }
  };

  /* Auto-close Phone Slide-Over Drawer when opening Quick-Add Break/Appt/Task so form focuses cleanly */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (isPhone() && (act === 'v227-qa-open' || act === 'v227-edit-card')) {
      cmdUi.phoneDrawerOpen = false;
      setTimeout(function () {
        var inp = document.getElementById('v227-qa-title');
        if (inp) inp.focus();
      }, 25);
    } else if (cmdUi.modalOpen && (act === 'v21-coach-accept' || act === 'v221-coach-swap' || act === 'v19-coach-decline' || act === 'jump-study')) {
      closeCoachModal();
    }
  }, true);

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && cmdUi.modalOpen) {
      ev.preventDefault();
      closeCoachModal();
    }
  });

  TELC.registerActions({
    'v240-coach-modal-open': function () {
      hideTip();
      cmdUi.phoneDrawerOpen = false;
      openCoachModal();
    },
    'v240-coach-modal-close': function () {
      closeCoachModal();
    },
    'v240-modal-catch-back': function () {
      closeCoachModal();
      if (TELC.actions && typeof TELC.actions['sched-catch-back'] === 'function') {
        TELC.actions['sched-catch-back']();
      }
    },
    'v240-tog-sprint-focus': function () {
      cmdUi.sprintFocusOpen = !cmdUi.sprintFocusOpen;
      TELC.renderMain();
    },
    'v240-cmd-open-drawer': function () {
      cmdUi.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-cmd-close-drawer': function () {
      cmdUi.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-cmd-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      cmdUi.phoneDrawerOpen = false;
      TELC.state.phoneCmdRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    }
  });
})();
