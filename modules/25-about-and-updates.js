/* =====================================================================
   MODULE 25: v20.2 ABOUT & UPDATES TAB + FORCE OFFLINE CACHE UPDATE
   (Displays live version number, module/pack counts, What's New summary,
    and a high-visibility 1-tap Force Offline Cache Update button that
    safely reloads the latest GitHub build without touching saved progress)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  /* __V234_MP5_RELEASE_V2340__ */
  /* __V235_MP5_RELEASE_V2350__ */
  /* __V2353_MP2_ABOUT_BACK_AND_VER__ */
  /* __V2354_MP1_RELEASE_VER__ */
  /* __V2355_HF1_VER__ */
  /* __V236_MP6_RELEASE_V2360__ */
  /* __V237_MP6_RELEASE_V2370__ */
  /* __V2371_HF1_VER__ */
  /* __V238_MP4_RELEASE_V2380__ */
  /* __V2381_MP2_RELEASE_V2381__ */
  /* __V239_MP2_RELEASE_V2390__ */
  /* __V2391_SETTINGS_FAR_LEFT_RAIL__ */
  /* __V2395_RELEASE_STAMP__ */
  /* __V2396_RELEASE_STAMP__ */
  /* __V240_MP3_RELEASE_V2400__ */
  /* __V241_MP3_RELEASE_V2410__ */
  /* __V2411_RELEASE_STAMP__ */
  var APP_VERSION = 'v24.6.0';
  var APP_BUILD_LABEL = 'Modular Micro-Kernel PWA (v24.6.0 — On-Demand Offline Pillar Loader, 03-Shell 4-Way Split, Coalesced rAF/DOM Bus & 365-Day IndexedDB Cold-Archive)';

  function getLoadedCounts() {
    var modCount = (TELC.PillarLoader && TELC.PillarLoader.getCounts) ? TELC.PillarLoader.getCounts().totalCount : document.querySelectorAll('script[data-module]').length;
    var packCount = TELC.packManifest ? Object.keys(TELC.packManifest).length : 0;
    return { mods: modCount, packs: packCount };
  }

  /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
  function isPhone25() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  /* __V237_MP1_GROUPED_SETTINGS_HUB__ */
  TELC.SettingsHub = TELC.SettingsHub || {
    panels: {},
    registerPanel: function (id, fn) {
      if (id && typeof fn === 'function') this.panels[id] = fn;
    }
  };

  /* __V2412_PHONE_SETTINGS_SIDEBAR__ */
  /* __V2413_FIX_PHONE_SETTINGS_DRAWER_AND_FULLWIDTH__ */
  var SET_PH_RAIL_LS_KEY = 'telc_ph_settings_rail_v1';
  TELC.registerDefaults({ phoneSettingsRailMode: 'icons' });
  var setPhUi = { drawerOpen: false };

  function getPhoneSettingsRailMode() {
    try {
      if (window.localStorage) {
        var sv = window.localStorage.getItem(SET_PH_RAIL_LS_KEY);
        if (sv === 'hidden' || sv === 'icons') {
          if (TELC.state) TELC.state.phoneSettingsRailMode = sv;
          return sv;
        }
      }
    } catch (e) {}
    return (TELC.state && TELC.state.phoneSettingsRailMode === 'hidden') ? 'hidden' : 'icons';
  }

  function savePhoneSettingsRailMode(mode) {
    var clean = (mode === 'hidden') ? 'hidden' : 'icons';
    try {
      if (window.localStorage) (TELC.SafeStorage ? TELC.SafeStorage.setItem(SET_PH_RAIL_LS_KEY, clean) : localStorage.setItem(SET_PH_RAIL_LS_KEY, clean));
    } catch (e) {}
    if (TELC.state) {
      TELC.state.phoneSettingsRailMode = clean;
      TELC.saveState(true, true);
    }
    return clean;
  }

  function buildPhoneSettingsSidebarBody(domains, activeSub, forDrawer) {
    return domains.map(function (dom, dIdx) {
      return (dIdx > 0 && !forDrawer ? '<div class="v2381-rail-sep" aria-hidden="true"></div>' : '') +
        '<div class="v2381-grp-hdr">' + esc(dom.label) + '</div>' +
        dom.items.map(function (it) {
          var isOn = (it[0] === activeSub);
          var rawLbl = String(it[1] || '').trim();
          var sp = rawLbl.indexOf(' ');
          var ico = (sp > 0 && sp <= 5) ? rawLbl.slice(0, sp).trim() : '⚙️';
          var txt = (sp > 0 && sp <= 5) ? rawLbl.slice(sp + 1).trim() : rawLbl;
          return '<button type="button" data-act="v2413-set-sub" data-sub="' + esc(it[0]) + '" aria-label="' + esc(rawLbl) + '" class="v2381-mod-btn' + (isOn ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico">' + esc(ico) + '</span>' +
            '<span class="v2381-mod-lbl truncate">' + esc(txt) + '</span>' +
          '</button>';
        }).join('');
    }).join('');
  }

  var SETTINGS_DOMAINS = [
    {
      id: 'dom_household',
      label: '👨‍👩‍👦‍👦 Household & Calendars',
      items: [
        ['family_enroll', '🎉 Family, Anniversaries & Events'],
        ['gcal',          '📅 Google Calendar Two-Way Sync'],
        ['family_loc',    '🏡 Location, Weather & Board Games']
      ]
    },
    {
      id: 'dom_appearance',
      label: '🎨 Appearance, Styles & Themes',
      items: [
        ['theme',         '🎨 Style Packs & Day / Night Themes'],
        ['device_layout', '📱 Device Layout & Phone Bars']
      ]
    },
    {
      id: 'dom_notify',
      label: '🔔 Notifications & Audio',
      items: [
        /* __V241_MP2_SETTINGS_HYBRID_TTS__ */
        ['hybrid_tts',    '🔊 Hybrid Local-First TTS & Offline Voices'],
        ['push',          '📲 Mobile Background Push & Quiet Hours'],
        ['audio',         '🔔 Gentle Chime, TTS Voice & Alerts']
      ]
    },
    {
      id: 'dom_study',
      label: '🎓 Study & AI Engine',
      items: [
        ['ai',            '✨ Personal Gemini API & Drive Vault'],
        ['goal',          '🎯 Exam & C1 Fachsprache Goal'],
        ['schedule',      '🗓️ Study Start & Exam Calendar']
      ]
    },
    {
      id: 'dom_system',
      label: '☁️ Sync, Backup & System',
      items: [
        ['recovery',      '🛟 Data Recovery & Deep History'],
        ['sync',          '☁️ GitHub Cross-Device Cloud Sync'],
        ['hosting',       '📲 App Installer & Offline Cache'],
        ['backup',        '💾 JSON Backup, Cartridges & Telemetry'],
        ['about',         'ℹ️ About Standfest & Release Notes']
      ]
    }
  ];

  function renderPendingModuleCard(icon, title, mpNum, summary) {
    return '<div class="cd !border-indigo-300 bg-indigo-50/40 space-y-2 text-xs">' +
      '<div class="flex items-center gap-2">' +
        '<span class="text-lg">' + icon + '</span>' +
        '<div><div class="text-sm font-extrabold text-slate-900">' + esc(title) + '</div>' +
        '<div class="text-[11px] text-indigo-800 font-bold">Ready for Standfest v23.7 Micro-Patch ' + mpNum + '</div></div>' +
      '</div>' +
      '<p class="text-slate-600 leading-relaxed">' + esc(summary) + '</p>' +
    '</div>';
  }

  function extractCleanSettingsStage(rawHtml) {
    var tpl = document.createElement('template');
    tpl.innerHTML = String(rawHtml || '');
    var discovered = [];

    /* 1. Capture any dynamic plugin set-sub tabs & remove legacy flat button bars */
    var subBtns = Array.prototype.slice.call(tpl.content.querySelectorAll('button[data-act="set-sub"]'));
    var barsToRemove = [];
    subBtns.forEach(function (btn) {
      var sid = btn.getAttribute('data-sub') || '';
      var lbl = (btn.textContent || '').replace(/←/g, '').trim();
      if (sid && lbl && lbl.toLowerCase().indexOf('back to settings') === -1) {
        discovered.push([sid, lbl]);
      }
      var parentBar = btn.parentElement;
      if (parentBar && barsToRemove.indexOf(parentBar) === -1) {
        barsToRemove.push(parentBar);
      }
    });
    barsToRemove.forEach(function (bar) {
      if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    });

    /* 2. Remove legacy dark top Settings banner (replaced by unified Hub Top Header) */
    Array.prototype.slice.call(tpl.content.querySelectorAll('button[data-act="toggle-settings"]')).forEach(function (backBtn) {
      var hdr = backBtn.closest('div.bg-slate-900');
      if (hdr && hdr.parentNode) hdr.parentNode.removeChild(hdr);
    });

    return {
      stageHtml: tpl.innerHTML,
      discovered: discovered
    };
  }

  function renderGroupedSettingsHub(activeSub, prevHtml) {
    var counts = getLoadedCounts();
    var ph = isPhone25();
    var panels = (TELC.SettingsHub && TELC.SettingsHub.panels) || {};

    /* Build working copy of 5 Domains & append any dynamically discovered plugin sub-tabs */
    var knownMap = {};
    var domains = SETTINGS_DOMAINS.map(function (d) {
      var copyItems = d.items.slice();
      copyItems.forEach(function (it) { knownMap[it[0]] = { domain: d.label, label: it[1] }; });
      return { id: d.id, label: d.label, items: copyItems };
    });

    var extracted = extractCleanSettingsStage(prevHtml);
    extracted.discovered.forEach(function (pair) {
      if (!knownMap[pair[0]]) {
        knownMap[pair[0]] = { domain: domains[4].label, label: pair[1] };
        domains[4].items.push(pair);
      }
    });

    if (!knownMap[activeSub]) activeSub = 'ai';
    var activeMeta = knownMap[activeSub] || { domain: domains[3].label, label: '✨ Personal Gemini API' };

    /* Resolve clean Stage HTML for the active sub-tab */
    var stageHtml = '';
    if (typeof panels[activeSub] === 'function') {
      stageHtml = panels[activeSub]();
    } else if (activeSub === 'about') {
      var cleanAbout = extractCleanSettingsStage(renderAboutPanel()).stageHtml;
      stageHtml = renderForceUpdateCard(false) + cleanAbout;
    } else if (activeSub === 'hosting') {
      stageHtml = renderForceUpdateCard(false) + extracted.stageHtml;
    } else if (activeSub === 'family_enroll') {
      stageHtml = renderPendingModuleCard('👨‍👩‍👦‍👦', 'Family Enrollment & Smart 30-Day Birthday AI', 2, 'Enrolls Hennie, Christelle, Juandré, Divan & Daniel (+ custom milestones), syncs Family Hub & Shared-Years ages, and activates the 30-day weekly AI birthday readiness tracker.');
    } else if (activeSub === 'push') {
      stageHtml = renderPendingModuleCard('📲', 'Mobile Background Push Notifications & Quiet Hours', 4, 'Configures Service Worker VAPID Web Push, Quiet Hours, 5-Second Lock-Screen Test, and your free Cloudflare Worker push relay.');
    } else if (activeSub === 'gcal') {
      stageHtml = renderPendingModuleCard('📅', 'Google Calendar Two-Way Family Sync', 5, 'Connects standard Google OAuth 2.0 in an isolated vault, lets you pick your Family Google Calendar, pulls timed events as HARD_ANCHOR blocks, and pushes Appointments, Trips & Birthdays.');
    } else {
      stageHtml = extracted.stageHtml;
    }

    var topHeader =
      '<div id="v237-settings-top-hdr" class="bg-slate-900 text-white rounded-2xl p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">' +
        '<div class="min-w-0">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<h2 class="text-sm sm:text-base font-extrabold text-white">⚙️ Standfest Settings</h2>' +
            '<span class="tg bg-indigo-500/30 text-indigo-100 border border-indigo-400/40 font-mono">' + esc(APP_VERSION) + ' &bull; ' + counts.mods + ' mods</span>' +
          '</div>' +
          '<div class="text-[11px] text-slate-300 truncate mt-0.5">' + esc(activeMeta.domain) + ' &rsaquo; <strong class="text-amber-300">' + esc(activeMeta.label) + '</strong></div>' +
        '</div>' +
        '<div class="flex items-center gap-1.5 shrink-0">' +
          '<button type="button" data-act="v20-force-cache-update" class="ba !py-1.5 !px-2.5 !text-[11px]" title="Force Offline Service Worker Cache Update">🔄 ' + (ph ? 'Cache' : 'Update Cache') + '</button>' +
          '<button type="button" data-act="toggle-settings" class="bg !bg-slate-800 !text-white !border-slate-700 !py-1.5 !px-3">&larr; Back</button>' +
        '</div>' +
      '</div>';

    if (ph) {
      var phMode = getPhoneSettingsRailMode();
      var rawActLbl = String(activeMeta.label || 'Settings').trim();
      var spAct = rawActLbl.indexOf(' ');
      var actIco = (spAct > 0 && spAct <= 5) ? rawActLbl.slice(0, spAct).trim() : '⚙️';
      var actTxt = (spAct > 0 && spAct <= 5) ? rawActLbl.slice(spAct + 1).trim() : rawActLbl;

      var phRailBody = buildPhoneSettingsSidebarBody(domains, activeSub, false);
      var phRailInner =
        '<button type="button" data-act="v2412-set-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand 5-Domain Settings Drawer">&raquo;</button>' +
        phRailBody +
        '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
        '<button type="button" data-act="v2412-set-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>';

      var phDrawerBody = buildPhoneSettingsSidebarBody(domains, activeSub, true);
      var phDrawerHtml = '';
      if (setPhUi.drawerOpen) {
        if (typeof TELC.v240BuildPhoneDrawerHtml === 'function') {
          phDrawerHtml = TELC.v240BuildPhoneDrawerHtml({
            title: '⚙️ Settings • ' + APP_VERSION,
            phMode: phMode,
            closeAct: 'v2412-set-close-drawer',
            setRailAct: 'v2412-set-phone-rail',
            bodyHtml: phDrawerBody
          });
        } else {
          phDrawerHtml =
            '<div class="v2381-ph-drawer-ov no-print" role="dialog" aria-modal="true" aria-label="Standfest Settings">' +
              '<div class="v2381-ph-drawer-bg" data-act="v2412-set-close-drawer"></div>' +
              '<aside class="v2381-ph-drawer-panel">' +
                '<div class="p-3 bg-slate-900 text-white flex items-center justify-between gap-2">' +
                  '<span class="text-xs font-extrabold truncate">⚙️ Settings • ' + esc(APP_VERSION) + '</span>' +
                  '<button type="button" data-act="v2412-set-close-drawer" class="bg !bg-slate-800 !text-white !border-slate-700 !py-0.5 !px-2 !text-xs font-black">&times;</button>' +
                '</div>' +
                '<div class="flex-1 overflow-y-auto p-2.5 space-y-1">' + phDrawerBody + '</div>' +
              '</aside>' +
            '</div>';
        }
      }

      var phLeftToggle = phMode === 'hidden'
        ? '<button type="button" data-act="v2412-set-open-drawer" class="bd sf-slim-act !px-2" title="Open 5-Domain Settings Drawer">☰ ' + esc(actIco) + '</button>' +
          '<button type="button" data-act="v2412-set-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
        : '<button type="button" data-act="v2412-set-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>';

      var phFloatingTopHdr =
        '<div id="v2412-set-ph-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            phLeftToggle +
            '<span class="font-extrabold text-slate-900 truncate">' + esc((phMode === 'hidden' ? '' : (actIco + ' ')) + actTxt) + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            '<button type="button" data-act="v20-force-cache-update" class="ba sf-slim-act !px-2" title="Force Offline Service Worker Cache Update (' + esc(APP_VERSION) + ')">🔄</button>' +
            '<button type="button" data-act="toggle-settings" class="bd sf-slim-act !px-2.5">&larr; Back</button>' +
          '</div>' +
        '</div>';

      return '<div id="v2412-set-ph-drawer-host">' + phDrawerHtml + '</div>' +
        '<div id="v2412-set-ph-workspace" class="v240-ws" data-phone-rail="' + phMode + '">' +
          phFloatingTopHdr +
          '<div class="v240-rail-slot">' +
            '<aside id="v2412-set-ph-subbar" aria-label="Settings Categories" class="v240-rail cd !p-2 flex flex-col gap-1">' +
              phRailInner +
            '</aside>' +
          '</div>' +
          '<div id="v237-settings-stage" class="v240-stage space-y-3 min-w-0">' + stageHtml + '</div>' +
        '</div>';
    }

    var setDeskMode = (TELC.RailLayout ? TELC.RailLayout.resolve('settingsDeskRailMode') : 'expanded');
    var setCollapsed = (setDeskMode === 'collapsed');
    var setAutoHover = Boolean(TELC.state && TELC.state.settingsRailAutoHover);

    var desktopSidebar =
      '<div id="v237-settings-rail-slot">' +
        '<aside id="v237-settings-sidebar" data-auto-hover="' + (setAutoHover ? '1' : '0') + '" class="cd !p-2 flex flex-col gap-1" aria-label="Settings Categories">' +
          '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-1 border-b border-slate-200/80">' +
            '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">⚙️ Settings</span>' +
            '<div class="flex items-center gap-1 shrink-0">' +
              (setCollapsed
                ? '<button type="button" data-act="v2391-set-autohover" class="' + (setAutoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Mouse Hover: ' + (setAutoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
                : '') +
              '<button type="button" data-act="v2391-set-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (setCollapsed ? 'Pin Full Settings Sidebar Open' : 'Collapse to 54px Icon-Only Rail') + '">' + (setCollapsed ? '&raquo;' : '&laquo;') + '</button>' +
            '</div>' +
          '</div>' +
          domains.map(function (dom, dIdx) {
            return (dIdx > 0 ? '<div class="v2381-rail-sep" aria-hidden="true"></div>' : '') +
              '<div class="v2381-grp-hdr">' + esc(dom.label) + '</div>' +
              dom.items.map(function (it) {
                var isOn = (it[0] === activeSub);
                var rawLbl = String(it[1] || '').trim();
                var sp = rawLbl.indexOf(' ');
                var ico = (sp > 0 && sp <= 5) ? rawLbl.slice(0, sp).trim() : '⚙️';
                var txt = (sp > 0 && sp <= 5) ? rawLbl.slice(sp + 1).trim() : rawLbl;
                return '<button type="button" data-act="set-sub" data-sub="' + esc(it[0]) + '" data-tip="' + esc(rawLbl) + '" aria-label="' + esc(rawLbl) + '" class="v2381-mod-btn' + (isOn ? ' is-active' : '') + '">' +
                  '<span class="v2381-mod-ico">' + esc(ico) + '</span>' +
                  '<span class="v2381-mod-lbl truncate">' + esc(txt) + '</span>' +
                '</button>';
              }).join('');
          }).join('') +
        '</aside>' +
      '</div>';

    return '<div id="v237-settings-grid" data-desk-rail="' + setDeskMode + '">' +
      topHeader +
      desktopSidebar +
      '<div id="v237-settings-stage" class="space-y-3 min-w-0">' + stageHtml + '</div>' +
    '</div>';
  }

  function renderForceUpdateCard(compact) {
    var counts = getLoadedCounts();
    if (compact && isPhone25()) {
      return '<div class="cd !py-2 !px-2.5 mb-2 !border-amber-400 bg-amber-50/40 flex items-center justify-between gap-1.5 text-xs">' +
        '<div class="flex items-center gap-1.5 min-w-0"><span class="tg bg-indigo-600 text-white font-mono">' + esc(APP_VERSION) + '</span><span class="text-[11px] font-bold text-slate-700 truncate">' + counts.mods + ' mods</span></div>' +
        '<div class="flex items-center gap-1 shrink-0">' +
          '<button type="button" data-act="v20-force-cache-update" class="ba !py-1 !px-2.5 !text-[11px]">🔄 Update Cache</button>' +
          '<button type="button" data-act="v20-open-about" class="bg !py-1 !px-2 !text-[11px]" title="About &amp; Version">ℹ️</button>' +
        '</div></div>';
    }
    return '<div class="cd !border-amber-400 bg-amber-50/40 space-y-2.5 ' + (compact ? '!p-3 mb-2.5' : 'mt-2') + '">' +
      '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">' +
        '<div class="space-y-1 text-xs">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-indigo-600 text-white font-mono">VERSION ' + esc(APP_VERSION) + '</span>' +
            '<span class="tg bg-slate-200 text-slate-800">' + counts.mods + ' modules • ' + counts.packs + ' packs</span>' +
            '<span class="font-extrabold text-slate-900">ℹ️ App Updates &amp; Offline Cache</span>' +
          '</div>' +
          '<p class="text-[11px] text-slate-700 font-semibold leading-relaxed">' +
            '<strong>Needed when updating:</strong> After uploading a new version to GitHub, tap <strong>Force Offline Cache Update</strong> so this device clears the old saved cache and loads the newest version right away. ' +
            '<span class="text-emerald-800">(Your study progress, Gemini key &amp; Cloud Sync stay 100% safe!)</span>' +
          '</p>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          '<button type="button" data-act="v20-force-cache-update" class="ba !py-2 !px-3.5 !text-xs font-extrabold shadow-sm whitespace-nowrap">' +
            '🔄 Force Offline Cache Update' +
          '</button>' +
          (compact ? '<button type="button" data-act="v20-open-about" class="bg !py-2 !px-3 !text-xs font-extrabold">ℹ️ About &amp; Version</button>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderAboutPanel() {
    var counts = getLoadedCounts();
    return '<div class="space-y-3 mt-2">' +
      '<div class="flex flex-wrap items-center gap-1.5 pb-1">' +
        '<button type="button" data-act="set-sub" data-sub="ai" class="bp !py-1.5 !px-3">← Back to Settings</button>' +
        '<button type="button" data-act="set-sub" data-sub="sync" class="bg !py-1.5 !px-3">☁️ Cloud Sync</button>' +
        '<button type="button" data-act="set-sub" data-sub="hosting" class="bg !py-1.5 !px-3">📲 Hosting &amp; Installer</button>' +
        '<button type="button" data-act="set-sub" data-sub="backup" class="bg !py-1.5 !px-3">💾 Backup</button>' +
        '<button type="button" data-act="set-sub" data-sub="about" class="bd !py-1.5 !px-3">ℹ️ About (' + esc(APP_VERSION) + ')</button>' +
      '</div>' +
      '<div class="cd space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-base font-extrabold text-slate-900">ℹ️ About Standfest — Faith, Family &amp; German Hub</h3>' +
            '<p class="text-xs text-slate-600">' + esc(APP_BUILD_LABEL) + '</p>' +
          '</div>' +
          '<span class="tg bg-indigo-600 text-white !text-xs font-mono">' + esc(APP_VERSION) + '</span>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">' +
          '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-indigo-700">Installed Version</div><div class="font-mono font-extrabold text-sm mt-0.5">' + esc(APP_VERSION) + '</div></div>' +
          '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-emerald-700">Active Modules</div><div class="font-extrabold text-sm mt-0.5">' + counts.mods + ' JS Modules</div></div>' +
          '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-amber-800">Lazy Data Packs</div><div class="font-extrabold text-sm mt-0.5">' + counts.packs + ' Packs (0 KB idle)</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="cd space-y-2 text-xs">' +
        '<h4 class="font-extrabold text-slate-900">✨ Included in ' + esc(APP_VERSION) + '</h4>' +
        '<ul class="list-disc pl-5 space-y-1 text-slate-700">' +
          '<li><strong>Micro-Kernel Architecture Refactor: On-Demand Pillar Loader, 03-Shell 4-Way Split, Coalesced Render/DOM Bus &amp; 365-Day Cold-Archive (v24.6.0):</strong> Defers ~1.15 MB of secondary pillar JS off cold boot (pre-cached 100% offline in <code>sw.js</code> for &lt;6ms tab mounts + idle warm-up), splits <code>03-command-and-shell.js</code> (-335 KB into <code>03c</code>/<code>03d</code>/<code>03e</code>), coalesces post-render &amp; timer-filtered DOM hooks into 1 frame, and archives logs older than 45 days into IndexedDB with transparent auto-hydration.</li>' +
          '<li><strong>Holiday/Event AI Context, 18+ Studio &amp; 🇿🇦 SA Voices, Dynamic Auto-Clear Drills &amp; AI Life Concierge (v24.5.2):</strong> Adds centralized public/school holiday, birthday &amp; 3-day lookahead awareness across live AI and Faith Devotion questions, 18+ Studio/HD &amp; South African (<code>en-ZA</code>) voices + a dedicated Study Listening Cards Voice Hub in Settings, non-repetitive auto-clearing drills, and a unified all-tabs floating <strong>🇩🇪⇄🇬🇧 Translate | 🤖 Life Concierge</strong> drawer with 1-tap <code>↩ Undo All</code>.</li>' +
          '<li><strong>Complete 10-Service Google Cloud Suite &amp; All-Service Euro (<code>€</code>) Cost Calculator (v24.4.0):</strong> Unlocks 10 browser-direct Google Cloud accelerators on a single <code>AIza…</code> key with a <strong>🛡️ 95% Free-Tier €0 Overage Guard</strong> &amp; <strong>🔒 1-Tap €0 Post-Trial Lock</strong>: <strong>📷 Handwritten 25m Brief &amp; Bremen Letter OCR</strong> (Cloud Vision), <strong>⚡ &lt;90ms Instant Translator + Case/POS Syntax</strong> (Cloud Translation v2 + Natural Language), <strong>🎯 Word-Confidence Pronunciation Coach</strong> (Cloud STT), <strong>🧠 2h Full-Library Explicit Context Caching</strong>, <strong>📞 Live 2-Way Voice Exam Call</strong> (Gemini Live WebSocket), <strong>🗺️ Verified Bremen Kid-Friendly Places + Weather Pairing</strong> (Places API New), <strong>🚗 Smart Burglesum Commute Buffers</strong> (Routes API), <strong>📺 Verified DaF Video Finder</strong> (YouTube v3), and opt-in <strong>📲 2-Way Android Google Tasks &amp; &lt;200ms Drive <code>appDataFolder</code> Sync</strong>.</li>' +
          '<li><strong>AI Teacher Directive Studio, Dedicated Teacher API Lane, Schedule Auto-Countdown &amp; Study-Only Pace (v24.3.6):</strong> Adds an interactive <strong>💬 AI Teacher Directives &amp; Official Rubric Research</strong> box (with 2-step <code>google_search</code> grounding), locks Pre-Exam study &amp; Visual Anki to <strong>100% Exam + Bremen Dad-of-3 Context</strong> (auto-graduating to B2&rarr;C1 + DIN VDE on <code>examDate + 1</code>), mounts a live <strong>🏆 Max-Score Examiner Boosters</strong> bar in Oral Sim, adds an isolated <strong>👩‍🏫 Dedicated AI Teacher API Lane</strong> (Gemini 2.5 Pro/Flash + OpenAI + live 90-Day Trial &amp; Monthly Euro <code>€</code> Cost Estimator), drives the sticky header countdown automatically from your active schedule slot (hands-free Family auto-close + 10-minute unanswered Auto-Partial), and restricts <strong>Pace</strong> 100% to German Study Hub data.</li>' +
          '<li><strong>Natural WaveNet HD Voice Casting, 4 Oral Exam Personas &amp; Devotional Scripture Voices (v24.3.5):</strong> Upgrades default voices app-wide to warm <strong>WaveNet HD</strong> (4M free chars/month) with exact-model <code>ht3_</code> cache keys, fixes the Words-in-Orbit <code>&ldquo;und&rdquo;</code> transcript-tag extraction bug, adds 4 selectable Oral Exam partners (<strong>Lukas</strong>, <strong>Julia</strong>, <strong>Markus</strong>, <strong>Sabine</strong> + <strong>🎲 Surprise</strong>) alongside a separate <strong>Official telc Examiner</strong> voice, auto-casts context-matched voices in <strong>Speaking Academy</strong>, and adds 8 natural UK/US WaveNet &amp; Studio HD devotional voices with seamless full-chapter reading in <strong>Faith Scripture</strong>.</li>' +
          '<li><strong>Schedule Rollover &amp; Anchor Override, 2-Line Geistesblitz, Pinned 5-Color Legend &amp; Study Translator (v24.3.4):</strong> Connects Study Hub manual/auto Partial closes &amp; Daily Command 2-stage safe Skips into a unified <strong>0-duplicate Rollover Queue</strong> with <strong>⚡ Do Now (Ignore Anchors)</strong> &amp; Hard-Anchor override confirmation, upgrades Geistesblitz with a permanently top-right <code>&times;</code> button and full-width 2-line composer + dedicated action bar, pins the <strong>5-Color German Code Legend</strong> to the sticky Study Hub header (eliminating mid-page duplicates), and adds a floating <strong>🇩🇪⇄🇬🇧 Quick Study Translator</strong> (0ms offline lexicon + Fast AI + Highlight-to-Translate + 1-tap Visual Anki save).</li>' +
          '<li><strong>Dedicated Google Cloud TTS, Anti-Timeout Router &amp; Zero-Clipping Audio (v24.3.3):</strong> Adds first-class <strong>Google Cloud Text-to-Speech API</strong> integration (1M–4M free HD characters/month in &lt;220ms), eliminates 25s TTS retry timeouts and bans 10-RPD experimental <code>3.8-tts</code> aliases with 6-hour persistent quota cooldowns, synthesizes full multi-sentence turns in 1 cohesive stream, pins <code>SpeechSynthesisUtterance</code> references against Chrome mid-sentence drops, and enforces a Waveform Duration &amp; RMS Sanity Gate that blocks and purges any short <code>&ldquo;tss&rdquo;</code> static clips.</li>' +
          '<li><strong>500 MB Mega-PDF Zero-RAM Slicer, Native <code>.epub</code> E-Book Studio &amp; Chapter RAG (v24.3.2):</strong> Streams huge 100–500 MB+ PDF textbooks via self-hosted PDF.js <code>File.slice</code> / HTTP <code>Range</code> transport (&lt;20 MB peak RAM) + companion <code>split_mega_pdf_for_drive.py</code> chapter splitter, reads <code>.epub</code> e-books 100% natively in-browser (<code>DecompressionStream</code> + Strict-CSP sanitizer) with 5-color German highlighting, paragraph <strong>🔊 Lukas/Julia HD</strong> audio, <strong>🃏 Harvest to Anki</strong> &amp; <strong>👩‍🏫 Teach &amp; Drill Chapter</strong>, and ranks the top 14 book chapters &amp; Drive visuals via BM25 + Vault-weakness RAG across all 12 Study AI generators with GitHub <code>/book-digests/</code> sidecar sync.</li>' +
          '<li><strong>Verbatim Anti-Clip TTS, Modular Rule+Example Boxes &amp; Auto-Timer Lifecycle (v24.3.1):</strong> Eliminates TTS question-answering hallucinations with strict verbatim transcript fencing &amp; clean <code>ht2_</code> cache keys, adds a 420ms sub-audible DAC-wake pilot &amp; pre-warmed microphone readiness gate so opening syllables are never clipped or dropped, activates local <strong>Piper VITS ONNX</strong> voices (<code>Lukas</code>, <code>Julia</code>, <code>Alba</code>) with strict male/female separation across Study &amp; Faith, renders every grammar/signal lesson in paired <strong>1-Rule-Per-Box + Example</strong> cards, feeds Google Drive digests into all 12 Study AI generators, adds the <strong>🎯 Train Now &amp; Next Priority</strong> Study Hub strip with automatic session/schedule completion on grading, and boots into Daily Command with an auto-starting Sticky Header Timer &amp; 3-choice Time-Up modal.</li>' +
          '<li><strong>App-Wide 250/500-Commit Deep History Recovery &amp; Saved Letters Studio (v24.3.0):</strong> Adds a dedicated <strong>🛟 Data Recovery &amp; Deep History</strong> tab in Settings (and 1-tap recovery triggers in <em>25m Briefe</em> &amp; <em>Corrections Vault</em>) powered by a single duplicate-proof content-signature merger. Unconditionally scans up to 250–500 GitHub commits across pre-reset &amp; daily checkpoints plus local <code>IndexedDB</code> snapshots, supports Dry-Run Previews, non-destructive Backup <code>.json</code> file merging, and an automatic <code>IndexedDB</code> Undo point—plus embeds Crossway&rsquo;s official 109px <strong>ESV.org Audio Player</strong> in Faith.</li>' +
          '<li><strong>Full-Codebase Engineering Refactor, 5-Domain Split &amp; Storage Quota Shield (v24.2.2):</strong> Replaces runtime Tailwind JIT with precompiled local stylesheets (<code>standfest-tailwind.css</code> &amp; <code>standfest-ui.css</code>) and parallel <code>defer</code> script loading, splits the 741 KB views monolith into 5 clean domain modules, unifies <code>TELC.CoachModel</code> &amp; <code>TELC.Sidebar</code> with zero fighting <code>MutationObserver</code>s, makes Gemini Auto-Router failovers 100% silent with persistent model-health memory &amp; a non-blocking <strong>✨ Thinking…</strong> pill, fixes lock-screen Focus Timer accuracy, eliminates duplicate uncompressed WAV databases, compacts GitHub sync payloads by ~30%, and activates <code>navigator.storage.persist()</code> + a 1-tap Storage Optimizer.</li>' +
          '<li><strong>Phone Settings Collapsible Sidebar &amp; Floating Sticky Top Bar (v24.1.2):</strong> Replaces the Phone Settings dropdown with the unified 3-state collapsible sidebar (<code>46px</code> fit-content icon rail, snug 5-domain slide-over drawer &amp; <code>0px</code> full-width stage) and pins a single floating sticky top bar with <strong>🔄 Cache Update</strong> and <strong>&larr; Back</strong> while scrolling.</li>' +
          '<li><strong>Floating Sticky Phone Top Bars &amp; Header-Themed PC Sidebars (v24.1.1):</strong> Frosted floating sidebar top bars stay pinned at the top while scrolling across all 7 Phone pillars (with automatic <code>Dock Icons</code> clearance and slim 1-line Trips header), and all 8 PC sidebars adopt the active Day/Night theme&rsquo;s top header surface so navigation stands out cleanly from content cards.</li>' +
          '<li><strong>3-Tier Cross-Platform Hybrid Local-First TTS Engine (v24.1):</strong> &lt;5ms offline playback via 4:1 IMA-ADPCM compressed IndexedDB vault, 1-tap <strong>🔄 Pre-Warm Today&rsquo;s Audio</strong>, cross-device audio cache sync via GitHub <code>/audio-cache/</code> &amp; portable <code>.sftts.json</code> packs, and a dedicated off-main-thread <strong>Piper VITS ONNX Web Worker</strong> (German <em>Lukas</em>/<em>Julia</em> &amp; English devotional voices + Browser Neural fallback).</li>' +
          '<li><strong>Platform-Wide Hands-Free Speech-to-Text &amp; Dedicated Milestones Page (v24.1):</strong> Corner <strong>🎙️</strong> voice dictation on every eligible text box across all 7 pillars with zero mobile keyboard pop-up, pillar-smart <code>🇩🇪 DE</code> / <code>🇬🇧 EN</code> switching, spoken punctuation &amp; 1-tap <strong>✨ Punctuate</strong> polish, plus a clean dedicated <strong>🎉 Milestones &amp; Events</strong> sidebar page in Family.</li>' +
          '<li><strong>Unified Collapsible Sidebars Across Every Pillar — PC &amp; Mobile (v24.0):</strong> Consistent flush-left collapsible PC sidebars (<code>248px</code> &harr; <code>54px</code> centered icons with <code>⚡</code> Auto-Hover Glide) and 3-state Mobile sidebars (<code>46px</code> fit-content icon rail, snug fit-content slide-over drawer &amp; <code>0px</code> full-width stage) across <em>Daily Command</em>, <em>Faith</em> (4 clean devotional pages), <em>German Study Hub</em>, <em>Exercise</em>, <em>Family</em> (3 pages + inline Birthday Prep), <em>Household Habits</em>, <em>Trips &amp; Travel</em>, and <em>Settings</em>.</li>' +
          '<li><strong>Centered Priority AI Teacher Prompt, Color-Coded Pace Bar &amp; Coach Notifications (v24.0):</strong> Priority-color-coded Pace Progress Bar (<code>🔴 Critical</code> / <code>🟠 Behind</code> / <code>🟢 Teacher Happy ✓</code>), centered floating Coach Advice &amp; Pace Debrief prompt with persistent sidebar alert until caught back, and smart checkpoint + hourly-while-behind + celebration notifications.</li>' +
          '<li><strong>Centered PC Flow Status Stack, Inline Gap Selector &amp; Lean Teacher Pills (v23.9.6):</strong> Top big bold PC clock, centered Amber <em>Behind</em> + Sky <em>Next</em> pills, split Emerald <code>🍽️ 18:15</code> + Indigo <code>🌙 22:15</code> pills, bottom-centered <code>🟢 +Free</code> pill, inline <code>0m–20m</code> Transition Gap bar (plus 1-click <code>↔10</code> cycle when minimised), and cleaner AI Teacher telemetry across PC &amp; Phone.</li>' +
          '<li><strong>Distinct Phone Flow Card, Teacher <code>!</code> Alerts &amp; Zero-Jitter Status Layout (v23.9.5):</strong> Distinct theme-adaptive command color on the Phone Flow card, right-aligned <em>Behind</em> badge with locked non-jumping <code>+Xm Free</code> row, pulsing Critical/Important AI Teacher <code>!</code> alerts (including <code>🎓!</code> on the scroll mini-pill), auto Pace Debrief, and a full-width bottom <strong>▲ Hide AI Teacher</strong> button.</li>' +
          '<li><strong>PC Collapsible &ldquo;Flow &amp; AI Teacher&rdquo; Left Sidebar &amp; Centered Vector Teacher Icon (v23.9.2):</strong> Converts the PC Daily Command Flow banner into a flush-left collapsible sidebar (<code>272px</code> &harr; <code>54px</code> icons with <code>⚡</code> Auto-Hover Glide, floating Quick-Add/Gap/Teacher popovers &amp; tucked Coach Advice), replaces the Study Hub AI Teacher emoji with a centered duotone vector crest, and stacks <code>[»]</code> / <code>[⚡]</code> dead-center when minimised.</li>' +
          '<li><strong>Dedicated &ldquo;🕯️ Habits of the Household&rdquo; Pillar &amp; Purpose-Built Layouts (v23.9):</strong> Promoted between <em>Family</em> and <em>Trips &amp; Travel</em> with its own Collapsible Icon-Only Sidebar, smart time-of-day landing, tucked AI/Custom drawers, Call-and-Response Bedtime Liturgy scripts, 18:15 Table Question Spinner, 4-Step <em>Pause &amp; Shepherd</em> Discipline stepper, 3-part Screen Covenant cards, and <em>Years Under Our Roof</em> SVG chart.</li>' +
          '<li><strong>Collapsible Icon-Only Study Sidebar &amp; Geistesblitz Mini-Bulb (v23.8.1):</strong> Semi-transparent 2D-draggable 💡 Geistesblitz lightbulb (with PC hover slide-out label &amp; Phone long-press drag), cleaner Daily Command top, zero-duplication Study Hub Pulse &amp; Auto-Start Re-Drill bar, Desktop 54px Icon Rail with <code>⚡</code> Auto-Hover Glide toggle, and Phone 3-State Icon/Drawer/Full-Width Sidebar.</li>' +
          '<li><strong>Unified Flow + Time-Aware AI Teacher Hub &amp; Scroll Auto-Expand (v23.8):</strong> Merges Zero-Pin Flow, <code>+Xm Free</code> capacity, a Floating <code>0m–20m</code> Gap Popover, and an independently collapsible AI Teacher &amp; Pace sub-drawer into one lean sticky hub that auto-minimises while scrolling on Phone and auto-expands in place when stopped.</li>' +
          '<li><strong>Combined &ldquo;⏩ Start Now&rdquo; Floating Prompt &amp; Past/Shuffle Lock (v23.8):</strong> Replaces <em>Move to Now</em> with a single <strong>⏩ Start Now</strong> card trigger opening a crystal-clear 2-choice prompt (<em>Keep normal breathing room &amp; durations</em> vs. <em>I&rsquo;m running behind — fit before 18:15</em>), eliminates late-completion past-window holes, locks Shuffle order 100%, and starts Adaptive Day Architecture minimised by default.</li>' +
          '<li><strong>5-Domain Grouped Settings Hub (v23.7):</strong> Clean 2-column categorized Settings Sidebar on Desktop and a single <code>&lt;optgroup&gt;</code> native dropdown on Phone, with 1-tap header cache refresh.</li>' +
          '<li><strong>Family Enrollment &amp; Smart 30-Day Weekly Birthday AI (v23.7):</strong> Pre-enrolls Hennie, Christelle, Juandré, Divan, Daniel &amp; 09.03.2013 Wedding Anniversary, syncs profiles across Family Hub &amp; Shared-Years SVG chart, slots 90m celebration blocks, and runs a 30-day Gift + Celebration tracker that silences weekly alerts once both are checked while preserving the mandatory <strong>T-1 Day</strong> final check.</li>' +
          '<li><strong>Split Day/Night Themes, UI Style Packs &amp; Zero-Lag Open-Source Scraper (v23.7):</strong> Independent Day &amp; Night palettes, Bremen Sunrise/Sunset auto-switching, 6 UI Style Packs, Interactive Live Sandbox, and an Open-Source Theme/Style Compiler (Base16, GitHub repos, shadcn CSS &amp; VS Code JSON in &lt;0.1ms).</li>' +
          '<li><strong>Mobile Background Push &amp; Google Calendar Two-Way Sync (v23.7):</strong> Browser VAPID generator, 5-Second Lock-Screen Test, Quiet Hours, downloadable zero-dependency Cloudflare Worker relay, and Strict-CSP Google OAuth 2.0 Two-Way Family Calendar Sync.</li>' +
          '<li><strong>3-Slot Bible Plans, BibleProject, Podcasts, S.O.A.P. &amp; English TTS (v23.6):</strong> Independent or continuation reading plans across Morning, 20:00 Family &amp; Evening devotions, all-66-book in-app BibleProject video summaries &amp; guides, companion podcasts, Guided S.O.A.P. journaling, English TTS verse highlighting, AI Plan Creator &amp; GitHub Plan Scraper.</li>' +
          '<li><strong>Time-Aware Family AI &amp; Accept/Reject Studio (v23.6):</strong> Per-person activity type pickers for Wife, Juandré, Divan &amp; Daniel, strict time-of-day/sunset/weather awareness, anti-cliché trope blacklist, and Confirm/Reject candidate preview staging.</li>' +
          '<li><strong>Habits of the Household &amp; Shared-Years SVG Chart (v23.6):</strong> AI-assisted Bedtime Liturgies, Discipline as Discipleship, Spiritual-Formation Screentime Rules, Work/Play/Rest Rhythms, 18:15 Table Practices, and your custom Years Under the Same Roof SVG chart.</li>' +
          '<li><strong>🗺️ Trips &amp; Travel Pillar (v23.6):</strong> Daily &amp; Monthly Bremen/Burglesum family activities sorted strictly from <strong>🟢 FREE (€0)</strong> to paid, plus the AI Day &amp; Weekend Trip Family-of-5 Itemized Budget Planner.</li>' +
          '<li><strong>Sticky Phone Shuffle Bar &amp; Sprint Jump (v23.5.4):</strong> Single-bar sticky <strong>🔀 SHUFFLE (↺ Reset &amp; ✓ Done)</strong> pill while scrolling on Phone, permanently expanded Zero-Pin Flow bar on PC, and instant <strong>👩‍🏫 + Teacher Task</strong> jump to your Balanced 4-Phase Sprint &amp; Pace card.</li>' +
          '<li><strong>Mobile Polish (v23.5.3):</strong> Auto-minimising Zero-Pin Flow bar on scroll, uniform slim 3+1 &amp; 1-line Icon-Only schedule action buttons, vertically draggable 💡 Geistesblitz edge tab, and 1-tap ← Back navigation in About &amp; Version.</li>' +
          '<li><strong>Touch Drag-and-Drop &ldquo;🔀 Shuffle Mode&rdquo;:</strong> Tap <strong>🔀 Shuffle</strong> (or hold any movable phone schedule card for 400ms) to condense your timeline into sleek 1-line rows and drag <strong>☰</strong> smoothly by thumb across fixed Hard Anchors.</li>' +
          '<li><strong>Lean 2-Row Phone Schedule Cards &amp; Ultra-Clean Header:</strong> Crisp 2-row schedule cards with a <strong>⋯</strong> options drawer, collapsed-by-default Daily Habits (with optional ✝️🎓💪 icon pills in Settings), and an ultra-clean Row-1 mobile header with a <strong>⋯</strong> Quick Tools popover.</li>' +
          '<li><strong>Smart Native <code>&lt;select&gt;</code> Dropdowns Across Every Module:</strong> Replaces multi-row button walls on phone across Study Hub, Settings, AI Teacher, Grammar, Verb Mastery, Sentence Builder, Visual Maps (120), Mock Exams, Speaking Studio, Visual Anki Vocab, Faith, Exercise &amp; Family while keeping Desktop widescreen views 100% intact.</li>' +
          '<li><strong>Post-Sabbatical Career, Train-Commute &amp; Dienstreise Modes:</strong> 1-tap presets for Standard Work (08:00–17:00 + 45m C1/Fachsprache), Train Commute (04:30 Train w/ 30m Faith + 60m DE + 60m Work &amp; 30m Return Anki), and Overnight/Same-Day Business Trips (📞 19:30 Family Video Call &amp; Devo).</li>' +
          '<li><strong>4-Zone &ldquo;⚙️ My Day Settings&rdquo; &amp; Custom Scenarios:</strong> Configure shift/train/trip legs, German C1 splits &amp; anchors, save Custom Scenarios to your shelf, or apply to upcoming Mon–Fri.</li>' +
          '<li><strong>Floating Sticky Flow Bar &amp; AI-Sized &ldquo;👩‍🏫 + Teacher Task&rdquo;:</strong> Auto-compact desktop bar &amp; expandable mobile mini-pill with 10/15/25m Break Drawer and AI-sized highest-ROI study tasks.</li>' +
          '<li><strong>Global &ldquo;💡 Geistesblitz&rdquo; Idea &amp; Memory Vault:</strong> Persistent floating edge drawer (Ctrl/⌘+I) with 6 tags (including 🛠️ App Upgrades Markdown exporter), EN/DE voice dictation &amp; 1-tap promotion to Schedule, Visual Anki, AI Teacher, Family &amp; Faith Wall.</li>' +
          '<li><strong>Dynamic Study &amp; Exam Calendar:</strong> Select Study Start &amp; Exam dates in Settings &rarr; Schedule; phases, mocks &amp; AI pacing adapt automatically.</li>' +
          '<li><strong>365-Day Independent Life Pillars:</strong> Faith, Exercise &amp; Family run daily by calendar date independent of study dates.</li>' +
          '<li><strong>Faith Prayer &amp; Gratitude Wall:</strong> Log prayers, celebrate answered prayers, search gratitude notes &amp; generate ESV reflections.</li>' +
          '<li><strong>Row 2 Quick-Add Toolbar:</strong> +10m Break, +20m Break, 👩‍🏫 +60m Teacher, 🎯 +60m Drills, 🎨 +30m Vocab &amp; 🔓 Exercise Lock toggle.</li>' +
          '<li><strong>Priority Rippling:</strong> Any added Break, Teacher, Drill, or Vocab card pushes overlapping and later cards down automatically.</li>' +
          '<li><strong>AI Teacher Driver:</strong> Daily 60m Teaching + 60m Drills aligned to your Corrections Vault weaknesses with Accept/Decline suggestions.</li>' +
          '<li><strong>TELC A1–B2 Teacher Mode:</strong> 24 micro-lessons, 6 SVG diagrams, inline DaF videos, 3-Part Diagnostic Auto-Skip &amp; AI Tutor.</li>' +
          '<li><strong>10 Full Mock Exams:</strong> A1, A2, A2·B1 (×3), B1 (×4), and B2 with timers, Bubble Sheet &amp; Cloud Sync.</li>' +
        '</ul>' +
      '</div>' +
    '</div>';
  }

  /* Add "ℹ️ About & Updates" pill inside Settings & render Force Update card */
  var prevSettings = TELC.views.settings;
  TELC.views.settings = function () {
    var html = prevSettings();
    var sub = TELC.state.settingsSubTab || 'ai';

    /* Inject the About tab button right next to the existing Settings sub-tabs */
    var aboutBtn = '<button type="button" data-act="set-sub" data-sub="about" class="' + (sub === 'about' ? 'bp' : 'bg') + ' !py-1.5 !px-3">ℹ️ About (' + esc(APP_VERSION) + ')</button>';
    var tabAnchor = '<button type="button" data-act="set-sub" data-sub="hosting"';
    if (html.indexOf('data-sub="about"') === -1) {
      var pos = html.indexOf(tabAnchor);
      if (pos !== -1) {
        var endPos = html.indexOf('</button>', pos);
        if (endPos !== -1) {
          html = html.slice(0, endPos + 9) + aboutBtn + html.slice(endPos + 9);
        }
      }
    }

    return renderGroupedSettingsHub(sub, html);
  };

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && (t.hasAttribute('data-v237-set-sel') || t.hasAttribute('data-v235-set-sel'))) {
      var targetSub = t.value || 'ai';
      if (TELC.actions && typeof TELC.actions['set-sub'] === 'function') {
        TELC.actions['set-sub']({ getAttribute: function (a) { return a === 'data-sub' ? targetSub : ''; } });
      } else {
        TELC.state.settingsSubTab = targetSub;
        TELC.saveState();
        TELC.renderMain();
      }
    }
  });

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act="set-sub"], [data-act="v2413-set-sub"], [data-act="toggle-settings"]') : null;
    if (btn && setPhUi.drawerOpen) {
      setPhUi.drawerOpen = false;
    }
  }, true);

  TELC.registerActions({
    'v2413-set-sub': function (el) {
      var nextSub = el.getAttribute('data-sub') || 'ai';
      setPhUi.drawerOpen = false;
      TELC.state.settingsSubTab = nextSub;
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'v2412-set-open-drawer': function () {
      setPhUi.drawerOpen = true;
      TELC.renderMain();
    },
    'v2412-set-close-drawer': function () {
      setPhUi.drawerOpen = false;
      TELC.renderMain();
    },
    'v2412-set-phone-rail': function (el) {
      var mode = (el && el.getAttribute('data-mode') === 'hidden') ? 'hidden' : 'icons';
      setPhUi.drawerOpen = false;
      savePhoneSettingsRailMode(mode);
      TELC.renderMain();
    },
    'v2391-set-desk-rail': function () {
      var tip = document.getElementById('v2381-rail-tip');
      if (tip) tip.classList.add('hidden');
      if (TELC.RailLayout) TELC.RailLayout.toggle('settingsDeskRailMode');
      TELC.renderMain();
    },
    'v2391-set-autohover': function () {
      var tip = document.getElementById('v2381-rail-tip');
      if (tip) tip.classList.add('hidden');
      TELC.state.settingsRailAutoHover = !TELC.state.settingsRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.settingsRailAutoHover ? '⚡ Settings Auto-Hover: ON' : '💬 Settings Auto-Hover: OFF',
        TELC.state.settingsRailAutoHover ? 'Hover the 54px icon rail to glide open full categories.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v20-open-about': function () {
      TELC.state.settingsSubTab = 'about';
      TELC.saveState();
      TELC.renderMain();
    },
    'v20-force-cache-update': function () {
      TELC.showToast('🔄 Updating Offline Cache…', 'Clearing old cache and loading latest version from GitHub. Your progress is safe.', false);
      var doReload = function () {
        setTimeout(function () { window.location.reload(); }, 450);
      };
      var tasks = [];
      try {
        if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
          tasks.push(
            navigator.serviceWorker.getRegistrations().then(function (regs) {
              return Promise.all(regs.map(function (r) { return r.unregister(); }));
            })
          );
        }
      } catch (e) {}
      try {
        if ('caches' in window && caches.keys) {
          tasks.push(
            caches.keys().then(function (keys) {
              return Promise.all(keys.map(function (k) { return caches.delete(k); }));
            })
          );
        }
      } catch (e) {}
      if (tasks.length) {
        Promise.all(tasks).then(doReload, doReload);
      } else {
        doReload();
      }
    }
  });
})();
/* __V2372_HF2_CLIENT_SW_HEALER__ */
(function initV2372ClientSwCacheHealer() {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  try {
    var kernelTag = document.querySelector('script[data-module="kernel"]');
    var srcAttr = (kernelTag && kernelTag.getAttribute('src')) || '';
    var m = /\?v=([^"&]+)/.exec(srcAttr);
    var expectedStamp = m ? m[1] : '';
    var expectedCache = expectedStamp ? ('telc-sprint-pwa-' + expectedStamp) : '';

    /* 1. Re-register sw.js with updateViaCache:'none' & immediately promote any waiting worker */
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
      if (reg.waiting) {
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            nw.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
      reg.update().catch(function () {});
    }).catch(function () {});

    /* 2. Prune older telc-sprint-pwa-* caches once the expected cache is present */
    if (expectedCache && 'caches' in window && caches.keys) {
      caches.keys().then(function (keys) {
        if (keys.indexOf(expectedCache) === -1) return;
        keys.forEach(function (k) {
          if (k.indexOf('telc-sprint-pwa-') === 0 && k !== expectedCache) {
            caches.delete(k).catch(function () {});
          }
        });
      }).catch(function () {});
    }
  } catch (e) {}
})();

/* __V242_OUTERMOST_VIEW_HOOKS_NO_OBSERVER__ */
(function initV242OutermostHooks() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  function ensureStudyTeacherBtnClean() {
    var bar = document.getElementById('study-subbar');
    if (!bar || !bar.hasAttribute('data-v2381-rail')) return;
    var ctrl = bar.querySelector('.v2381-rail-ctrl-row');
    var tmBtn = bar.querySelector('button[data-act="study-sub"][data-sub="teachermode"]');
    if (tmBtn) {
      if (ctrl && ctrl.nextElementSibling !== tmBtn) bar.insertBefore(tmBtn, ctrl.nextElementSibling);
      var isAct = Boolean(TELC.state && TELC.state.studySubTab === 'teachermode');
      var wantCls = 'v2381-mod-btn' + (isAct ? ' is-active' : '');
      if (tmBtn.className !== wantCls) tmBtn.className = wantCls;
      if (!tmBtn.querySelector('.v2381-mod-lbl')) {
        var svgHtml = TELC.v2392TeacherSvg || (TELC.icon ? TELC.icon('teacherCap') : '🎓');
        tmBtn.innerHTML = '<span class="v2381-mod-ico">' + svgHtml + '</span><span class="v2381-mod-lbl truncate">AI Teacher</span>';
      }
    }
  }

  function installOutermostCommandWrapper() {
    if (TELC.views && typeof TELC.views.command === 'function' && !TELC.views.command._v2392Outermost) {
      var innerCmd = TELC.views.command;
      var outerCmd = function () {
        var rawHtml = innerCmd.apply(this, arguments);
        if (typeof TELC.v2392TransformCommandPc === 'function') {
          return TELC.v2392TransformCommandPc(rawHtml);
        }
        return rawHtml;
      };
      outerCmd._v2392Outermost = true;
      TELC.views.command = outerCmd;
    }
    if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v242CleanBtn) {
      var innerRS = TELC.renderStudyStage;
      var outerRS = function () {
        var r = innerRS.apply(TELC, arguments);
        ensureStudyTeacherBtnClean();
        return r;
      };
      outerRS._v242CleanBtn = true;
      TELC.renderStudyStage = outerRS;
    }
  }

  installOutermostCommandWrapper();
  setTimeout(installOutermostCommandWrapper, 0);
})();

/* __V2450_MOVE_TRAILING_SETTINGS_CARDS_INTO_STAGE__ */
(function initV2450MoveTrailingSettingsCards() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2450MoveCards) return;
  TELC._v2450MoveCards = true;

  function relocateIntoSettingsStage() {
    if (!TELC.state || TELC.state.activeTab !== 'settings') return;
    var grid = document.getElementById('v237-settings-grid');
    var stage = document.getElementById('v237-settings-stage');
    if (!grid || !stage) return;

    /* Move any trailing full-width cards rendered outside #v237-settings-grid directly into #v237-settings-stage */
    var next = grid.nextElementSibling;
    while (next) {
      var after = next.nextElementSibling;
      var txt = String(next.textContent || '');
      if (
        next.id === 'sf-gtasks-appdata-card' ||
        next.id === 'sf-gcloud-suite-master-card' ||
        next.id === 'sf-dedicated-teacher-api-card' ||
        /Storage,\s*Browser Quota|Android Home-Screen Tasks|Dedicated AI Teacher/i.test(txt)
      ) {
        stage.appendChild(next);
      }
      next = after;
    }
  }

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2450MoveHook) {
    var _prevRM = TELC.renderMain;
    var _nextRM = function () {
      var r = _prevRM.apply(TELC, arguments);
      relocateIntoSettingsStage();
      return r;
    };
    _nextRM._v2450MoveHook = true;
    TELC.renderMain = _nextRM;
  }
  setTimeout(relocateIntoSettingsStage, 60);
})();
