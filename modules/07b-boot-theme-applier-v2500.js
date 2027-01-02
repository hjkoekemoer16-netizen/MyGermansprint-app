/* ============================================================================
   STANDFEST v25.0.0 — MODULE 07b: ZERO-FOUC SYNCHRONOUS BOOT THEME APPLIER
   - Paints saved Split Day/Night Themes, Custom Scraped Tokens & Bremen Sunset
     Auto-Mode in <0.5ms at cold boot so `35-themes-and-styles-studio-v237.js`
     (81.4 KB Scraper/Sandbox UI) can load lazily via `TELC.PillarLoader`!
   - Hands off seamlessly as soon as Module 35 mounts its full Studio engine.
   Strict-CSP Compliant • Zero Inline Handlers • Zero Network Calls
   ============================================================================ */
/* __V2500_MP2_BOOT_THEME_APPLIER__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2500BootThemeApplierLoaded) return;
  TELC._v2500BootThemeApplierLoaded = true;

  var THEME_KEY = 'telc_theme_v1';
  var htmlEl = document.documentElement;
  var osMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults({
      dayThemeId: 'day_standfest',
      nightThemeId: 'night_standfest',
      themeSwitchMode: 'manual',
      uiStylePackId: 'style_standfest',
      customScrapedThemes: [],
      customStylePacks: []
    });
  }

  var BOOT_THEMES = {
    day_standfest:         { mode: 'light', bg: '#f8fafc', cd: '#ffffff', sc: '#f8fafc', inp: '#ffffff', bdr: '#e2e8f0', txt: '#0f172a', mut: '#64748b', hdr1: '#1e1b4b', hdr2: '#17153b', pri: '#4f46e5', priH: '#4338ca', ring: '#6366f1', acc: '#fbbf24' },
    day_parchment:         { mode: 'light', bg: '#f6f1e7', cd: '#fcf9f2', sc: '#f0e9db', inp: '#ffffff', bdr: '#ded3be', txt: '#292218', mut: '#6e604d', hdr1: '#2c2219', hdr2: '#3d2f22', pri: '#9a5b13', priH: '#7c470c', ring: '#d97706', acc: '#fbbf24' },
    day_nordic:            { mode: 'light', bg: '#eceff4', cd: '#f8fafc', sc: '#e5e9f0', inp: '#ffffff', bdr: '#cfd8e3', txt: '#1e293b', mut: '#57687f', hdr1: '#0f172a', hdr2: '#1e3a8a', pri: '#2563eb', priH: '#1d4ed8', ring: '#60a5fa', acc: '#fde047' },
    day_forest:            { mode: 'light', bg: '#f1f7f4', cd: '#ffffff', sc: '#e6f2ec', inp: '#ffffff', bdr: '#c6dfd2', txt: '#0f291e', mut: '#496b5c', hdr1: '#091e2c', hdr2: '#063b2e', pri: '#059669', priH: '#047857', ring: '#10b981', acc: '#fcd34d' },
    day_catppuccin_latte:  { mode: 'light', bg: '#eff1f5', cd: '#fafafa', sc: '#e6e9ef', inp: '#ffffff', bdr: '#ccd0da', txt: '#4c4f69', mut: '#6c6f85', hdr1: '#232634', hdr2: '#303446', pri: '#7287fd', priH: '#5c71eb', ring: '#8839ef', acc: '#df8e1d' },
    day_solarized:         { mode: 'light', bg: '#fdf6e3', cd: '#fffbef', sc: '#eee8d5', inp: '#fffdf7', bdr: '#d9d1ba', txt: '#073642', mut: '#586e75', hdr1: '#002b36', hdr2: '#073642', pri: '#268bd2', priH: '#1c73b0', ring: '#2aa198', acc: '#b58900' },
    night_standfest:       { mode: 'dark',  bg: '#0b1120', cd: '#111827', sc: '#182235', inp: '#090e1a', bdr: '#26334d', txt: '#f1f5f9', mut: '#94a3b8', hdr1: '#1e1b4b', hdr2: '#17153b', pri: '#4f46e5', priH: '#4338ca', ring: '#6366f1', acc: '#fbbf24' },
    night_oled:            { mode: 'dark',  bg: '#000000', cd: '#0a0d14', sc: '#121722', inp: '#05070b', bdr: '#222b3d', txt: '#f8fafc', mut: '#94a3b8', hdr1: '#050811', hdr2: '#0d1324', pri: '#6366f1', priH: '#4f46e5', ring: '#818cf8', acc: '#fbbf24' },
    night_nord:            { mode: 'dark',  bg: '#242933', cd: '#2e3440', sc: '#3b4252', inp: '#1f242d', bdr: '#4c566a', txt: '#eceff4', mut: '#d8dee9', hdr1: '#1d212a', hdr2: '#2e3440', pri: '#5e81ac', priH: '#4c6d96', ring: '#88c0d0', acc: '#ebcb8b' },
    night_catppuccin_mocha:{ mode: 'dark',  bg: '#181825', cd: '#1e1e2e', sc: '#313244', inp: '#11111b', bdr: '#45475a', txt: '#cdd6f4', mut: '#a6adc8', hdr1: '#11111b', hdr2: '#1e1e2e', pri: '#89b4fa', priH: '#74c7ec', ring: '#cba6f7', acc: '#f9e2af' },
    night_tokyo:           { mode: 'dark',  bg: '#1a1b26', cd: '#24283b', sc: '#2f3549', inp: '#16161e', bdr: '#414868', txt: '#c0caf5', mut: '#9aa5ce', hdr1: '#16161e', hdr2: '#1f2335', pri: '#7aa2f7', priH: '#5d87e8', ring: '#7dcfff', acc: '#e0af68' },
    night_gruvbox:         { mode: 'dark',  bg: '#1d2021', cd: '#282828', sc: '#32302f', inp: '#141617', bdr: '#504945', txt: '#ebdbb2', mut: '#a89984', hdr1: '#1d2021', hdr2: '#282828', pri: '#d79921', priH: '#b57614', ring: '#fabd2f', acc: '#fe8019' }
  };

  function isBremenNightNow() {
    var now = new Date();
    var m = now.getMonth(); /* 0..11 */
    var mins = now.getHours() * 60 + now.getMinutes();
    var rise = (m >= 4 && m <= 8) ? 345 : (m >= 10 || m <= 1) ? 495 : 420;
    var set  = (m >= 4 && m <= 8) ? 1275 : (m >= 10 || m <= 1) ? 990 : 1140;
    return mins < rise || mins >= set;
  }

  function resolveBootLightDark() {
    var st = TELC.state || {};
    var sm = st.themeSwitchMode || 'manual';
    if (sm === 'sunset') return isBremenNightNow() ? 'dark' : 'light';
    if (sm === 'system' || sm === 'auto') return (osMq && osMq.matches) ? 'dark' : 'light';
    try {
      var saved = window.localStorage ? window.localStorage.getItem(THEME_KEY) : '';
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    return htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function findThemeObj(id, mode) {
    if (id && BOOT_THEMES[id]) return BOOT_THEMES[id];
    var custom = (TELC.state && TELC.state.customScrapedThemes) || [];
    for (var i = 0; i < custom.length; i++) {
      if (custom[i] && !custom[i].deleted && custom[i].id === id) return custom[i];
    }
    return mode === 'dark' ? BOOT_THEMES.night_standfest : BOOT_THEMES.day_standfest;
  }

  var _syncLock = false;
  function applyBootThemeTokens() {
    /* Defer cleanly once full Module 35 Studio style sheet has mounted */
    if (_syncLock || document.getElementById('v237-theme-pack-style')) {
      var bootStyle = document.getElementById('v2500-boot-theme-style');
      if (bootStyle && document.getElementById('v237-theme-pack-style')) {
        bootStyle.parentNode.removeChild(bootStyle);
      }
      return;
    }
    _syncLock = true;
    try {
      var st = TELC.state || {};
      var mode = resolveBootLightDark();
      if (htmlEl.getAttribute('data-theme') !== mode) {
        htmlEl.setAttribute('data-theme', mode);
      }
      var tid = mode === 'dark' ? (st.nightThemeId || 'night_standfest') : (st.dayThemeId || 'day_standfest');
      var t = findThemeObj(tid, mode);
      var isDefault = (mode === 'light' && tid === 'day_standfest') || (mode === 'dark' && tid === 'night_standfest');

      htmlEl.style.setProperty('--sf-hdr1', t.hdr1 || '#1e1b4b');
      htmlEl.style.setProperty('--sf-hdr2', t.hdr2 || '#17153b');
      htmlEl.style.setProperty('--sf-pri', t.pri || '#4f46e5');
      htmlEl.style.setProperty('--sf-pri-h', t.priH || '#4338ca');
      htmlEl.style.setProperty('--sf-ring', t.ring || '#6366f1');
      htmlEl.style.setProperty('--sf-acc', t.acc || '#fbbf24');

      var stTag = document.getElementById('v2500-boot-theme-style');
      if (isDefault) {
        if (stTag && stTag.parentNode) stTag.parentNode.removeChild(stTag);
      } else {
        if (!stTag && document.head) {
          stTag = document.createElement('style');
          stTag.id = 'v2500-boot-theme-style';
          document.head.appendChild(stTag);
        }
        if (stTag) {
          stTag.textContent =
            'body { background-color: ' + t.bg + ' !important; color: ' + t.txt + ' !important; }' +
            '.cd { background-color: ' + t.cd + ' !important; border-color: ' + t.bdr + ' !important; color: ' + t.txt + ' !important; }' +
            '.sc { background-color: ' + t.sc + ' !important; border-color: ' + t.bdr + ' !important; }' +
            '.in, .sl, .ta { background-color: ' + t.inp + ' !important; border-color: ' + t.bdr + ' !important; color: ' + t.txt + ' !important; }';
        }
      }
    } finally {
      _syncLock = false;
    }
  }

  applyBootThemeTokens();

  if (window.MutationObserver) {
    var obs = new MutationObserver(function () { applyBootThemeTokens(); });
    obs.observe(htmlEl, { attributes: true, attributeFilter: ['data-theme'] });
  }
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2500-07b-boot-theme', 14, applyBootThemeTokens);
  }
})();
