/* =====================================================================
   MODULE 35 (Standfest v23.7): SPLIT DAY/NIGHT THEMES, OPEN-SOURCE UI
   STYLE PACKS, INTERACTIVE LIVE SANDBOX & ZERO-LAG THEME/STYLE SCRAPER
   - Independent Day Theme & Night Theme + Bremen Sunrise/Sunset Auto-Mode
   - 6 Offline Open-Source UI Style Packs + Custom Style Pack Builder
   - Open-Source Scraper (Tinted-Theming/Base16 Catalog, GitHub Repo Search,
     shadcn/Tailwind CSS & VS Code JSON -> Tiny ~320B Token Objects, <0.1ms)
   ===================================================================== */
/* __V237_MP3_THEMES_STYLES_SCRAPER__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var THEME_KEY = 'telc_theme_v1';
  var SYNC_CFG_KEY = 'telc_cloud_sync_v1';
  var htmlEl = document.documentElement;
  var osMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  /* =====================================================================
     1. CURATED BUILT-IN DAY THEMES (6) & NIGHT THEMES (6)
     ===================================================================== */
  var BUILTIN_DAY_THEMES = [
    {
      id: 'day_standfest', mode: 'light', builtin: true, isDefault: true,
      name: '🛡️ Standfest Indigo Daylight (Default)',
      desc: 'Crisp slate canvas with Standfest indigo shield & warm gold cross-pillar.',
      bg: '#f8fafc', cd: '#ffffff', sc: '#f8fafc', inp: '#ffffff', bdr: '#e2e8f0',
      txt: '#0f172a', mut: '#64748b', hdr1: '#1e1b4b', hdr2: '#17153b',
      pri: '#4f46e5', priH: '#4338ca', ring: '#6366f1', acc: '#fbbf24'
    },
    {
      id: 'day_parchment', mode: 'light', builtin: true,
      name: '📜 Warm ESV Parchment & Ink',
      desc: 'Low-glare warm cream paper & deep walnut ink — effortless for long Bible & German study.',
      bg: '#f6f1e7', cd: '#fcf9f2', sc: '#f0e9db', inp: '#ffffff', bdr: '#ded3be',
      txt: '#292218', mut: '#6e604d', hdr1: '#2c2219', hdr2: '#3d2f22',
      pri: '#9a5b13', priH: '#7c470c', ring: '#d97706', acc: '#fbbf24'
    },
    {
      id: 'day_nordic', mode: 'light', builtin: true,
      name: '❄️ Nordic Snow & Hanseatic Cobalt',
      desc: 'Clean Arctic daylight inspired by Nord Snow Storm & Bremen maritime cobalt.',
      bg: '#eceff4', cd: '#f8fafc', sc: '#e5e9f0', inp: '#ffffff', bdr: '#cfd8e3',
      txt: '#1e293b', mut: '#57687f', hdr1: '#0f172a', hdr2: '#1e3a8a',
      pri: '#2563eb', priH: '#1d4ed8', ring: '#60a5fa', acc: '#fde047'
    },
    {
      id: 'day_forest', mode: 'light', builtin: true,
      name: '🌿 Knoops Park Sage & Emerald',
      desc: 'Calming botanical sage surfaces with deep forest header & emerald controls.',
      bg: '#f1f7f4', cd: '#ffffff', sc: '#e6f2ec', inp: '#ffffff', bdr: '#c6dfd2',
      txt: '#0f291e', mut: '#496b5c', hdr1: '#091e2c', hdr2: '#063b2e',
      pri: '#059669', priH: '#047857', ring: '#10b981', acc: '#fcd34d'
    },
    {
      id: 'day_catppuccin_latte', mode: 'light', builtin: true,
      name: '☕ Catppuccin Latte (Open-Source)',
      desc: 'Beloved MIT open-source pastel daylight theme with lavender-mauve accents.',
      bg: '#eff1f5', cd: '#fafafa', sc: '#e6e9ef', inp: '#ffffff', bdr: '#ccd0da',
      txt: '#4c4f69', mut: '#6c6f85', hdr1: '#232634', hdr2: '#303446',
      pri: '#7287fd', priH: '#5c71eb', ring: '#8839ef', acc: '#df8e1d'
    },
    {
      id: 'day_solarized', mode: 'light', builtin: true,
      name: '☀️ Solarized Warm Light (Open-Source)',
      desc: 'Ethan Schoonover\'s precision contrast-calibrated warm daylight palette.',
      bg: '#fdf6e3', cd: '#fffbef', sc: '#eee8d5', inp: '#fffdf7', bdr: '#d9d1ba',
      txt: '#073642', mut: '#586e75', hdr1: '#002b36', hdr2: '#073642',
      pri: '#268bd2', priH: '#1c73b0', ring: '#2aa198', acc: '#b58900'
    }
  ];

  var BUILTIN_NIGHT_THEMES = [
    {
      id: 'night_standfest', mode: 'dark', builtin: true, isDefault: true,
      name: '🌙 Standfest Midnight Slate (Default)',
      desc: 'High-contrast deep navy slate engineered for evening clarity & 5-color German tokens.',
      bg: '#0b1120', cd: '#111827', sc: '#182235', inp: '#090e1a', bdr: '#26334d',
      txt: '#f1f5f9', mut: '#94a3b8', hdr1: '#1e1b4b', hdr2: '#17153b',
      pri: '#4f46e5', priH: '#4338ca', ring: '#6366f1', acc: '#fbbf24'
    },
    {
      id: 'night_oled', mode: 'dark', builtin: true,
      name: '🖤 True OLED Pitch Black (Battery Saver)',
      desc: 'Pure #000000 AMOLED canvas for late-night devotional reading & 04:30 train commutes.',
      bg: '#000000', cd: '#0a0d14', sc: '#121722', inp: '#05070b', bdr: '#222b3d',
      txt: '#f8fafc', mut: '#94a3b8', hdr1: '#050811', hdr2: '#0d1324',
      pri: '#6366f1', priH: '#4f46e5', ring: '#818cf8', acc: '#fbbf24'
    },
    {
      id: 'night_nord', mode: 'dark', builtin: true,
      name: '🌌 Nord Polar Night (Open-Source)',
      desc: 'Arctic frost blues over soft slate charcoal — zero eye strain in low light.',
      bg: '#242933', cd: '#2e3440', sc: '#3b4252', inp: '#1f242d', bdr: '#4c566a',
      txt: '#eceff4', mut: '#d8dee9', hdr1: '#1d212a', hdr2: '#2e3440',
      pri: '#5e81ac', priH: '#4c6d96', ring: '#88c0d0', acc: '#ebcb8b'
    },
    {
      id: 'night_catppuccin_mocha', mode: 'dark', builtin: true,
      name: '🍫 Catppuccin Mocha (Open-Source)',
      desc: 'Cozy deep mocha night palette with soft sapphire & warm peach highlights.',
      bg: '#181825', cd: '#1e1e2e', sc: '#313244', inp: '#11111b', bdr: '#45475a',
      txt: '#cdd6f4', mut: '#a6adc8', hdr1: '#11111b', hdr2: '#1e1e2e',
      pri: '#89b4fa', priH: '#74c7ec', ring: '#cba6f7', acc: '#f9e2af'
    },
    {
      id: 'night_tokyo', mode: 'dark', builtin: true,
      name: '🌃 Tokyo Night Storm (Open-Source)',
      desc: 'Clean downtown Tokyo indigo-night developer palette with crisp cyan accents.',
      bg: '#1a1b26', cd: '#24283b', sc: '#2f3549', inp: '#16161e', bdr: '#414868',
      txt: '#c0caf5', mut: '#9aa5ce', hdr1: '#16161e', hdr2: '#1f2335',
      pri: '#7aa2f7', priH: '#5d87e8', ring: '#7dcfff', acc: '#e0af68'
    },
    {
      id: 'night_gruvbox', mode: 'dark', builtin: true,
      name: '🕯️ Gruvbox Warm Hearth (Open-Source)',
      desc: 'Warm retro amber-charcoal night theme — zero harsh blue light before 22:15 sleep.',
      bg: '#1d2021', cd: '#282828', sc: '#32302f', inp: '#141617', bdr: '#504945',
      txt: '#ebdbb2', mut: '#bdae93', hdr1: '#141617', hdr2: '#282828',
      pri: '#d65d0e', priH: '#af3a03', ring: '#fe8019', acc: '#fabd2f'
    }
  ];

  /* =====================================================================
     2. BUILT-IN OPEN-SOURCE UI STYLE & TYPOGRAPHY PACKS (6)
     ===================================================================== */
  var BUILTIN_STYLE_PACKS = [
    {
      id: 'style_standfest', builtin: true, isDefault: true,
      name: '1. Standfest Modern Rounded (Default)',
      desc: 'Balanced 1.1rem cards, soft elevation, and clean Inter/System UI sans-serif.',
      radCd: '1.1rem', radSc: '0.75rem', radBtn: '0.75rem', bw: '1px',
      shd: '0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)',
      fontUi: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontHead: "inherit", numVar: 'normal', glass: false
    },
    {
      id: 'style_linear', builtin: true,
      name: '2. Linear / Shadcn Crisp Minimal',
      desc: 'Tight 0.55rem geometry, hairline 1px borders, flat precision surfaces & tabular numbers.',
      radCd: '0.55rem', radSc: '0.45rem', radBtn: '0.45rem', bw: '1px',
      shd: '0 1px 2px rgba(15,23,42,0.03)',
      fontUi: "-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', sans-serif",
      fontHead: "inherit", numVar: 'tabular-nums', glass: false
    },
    {
      id: 'style_glass', builtin: true,
      name: '3. Frosted Glass & Soft Depth',
      desc: 'Generous 1.35rem rounded corners, subtle backdrop blur, and floating card depth.',
      radCd: '1.35rem', radSc: '0.95rem', radBtn: '0.9rem', bw: '1px',
      shd: '0 10px 26px -8px rgba(15,23,42,0.12), 0 2px 6px rgba(15,23,42,0.04)',
      fontUi: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontHead: "inherit", numVar: 'normal', glass: true
    },
    {
      id: 'style_editorial', builtin: true,
      name: '4. Editorial Study & Devotional',
      desc: 'Book-like Georgia/Charter serif headings & Scripture verses paired with crisp sans UI.',
      radCd: '0.85rem', radSc: '0.65rem', radBtn: '0.65rem', bw: '1px',
      shd: '0 2px 6px rgba(15,23,42,0.05)',
      fontUi: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      fontHead: "Georgia, Cambria, 'Charter', 'Times New Roman', serif", numVar: 'normal', glass: false
    },
    {
      id: 'style_tactile', builtin: true,
      name: '5. High-Contrast Tactile (Outdoors)',
      desc: 'Bold 2px structural borders and tactile shadow contrast for bright daylight/train use.',
      radCd: '0.9rem', radSc: '0.7rem', radBtn: '0.7rem', bw: '2px',
      shd: '0 3px 0 rgba(15,23,42,0.12)',
      fontUi: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontHead: "inherit", numVar: 'tabular-nums', glass: false
    },
    {
      id: 'style_blueprint', builtin: true,
      name: '6. Swiss Engineering Blueprint',
      desc: 'Sharp 0.35rem technical corners, tabular numerals & crisp engineering clarity.',
      radCd: '0.35rem', radSc: '0.28rem', radBtn: '0.3rem', bw: '1.5px',
      shd: 'none',
      fontUi: "'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif",
      fontHead: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", numVar: 'tabular-nums', glass: false
    }
  ];

  /* 1-Tap MIT-Licensed Open-Source Catalog (Fetched on demand from raw.githubusercontent.com/tinted-theming/schemes) */
  var OS_CATALOG_PRESETS = [
    ['rose-pine-dawn',          '☀️ Rosé Pine Dawn (MIT)',          'light'],
    ['gruvbox-light-soft',      '☀️ Gruvbox Light Soft (MIT)',      'light'],
    ['ayu-light',               '☀️ Ayu Light (MIT)',               'light'],
    ['one-light',               '☀️ Atom One Light (MIT)',          'light'],
    ['everforest-light-medium', '☀️ Everforest Light (MIT)',        'light'],
    ['horizon-light',           '☀️ Horizon Warm Light (MIT)',      'light'],
    ['cupertino',               '☀️ Cupertino Clean Light (MIT)',   'light'],
    ['shapeshifter',            '☀️ Shapeshifter Minimal (MIT)',    'light'],
    ['rose-pine',               '🌙 Rosé Pine Main (MIT)',          'dark'],
    ['kanagawa',                '🌙 Kanagawa Wave (MIT)',           'dark'],
    ['dracula',                 '🌙 Dracula Official (MIT)',        'dark'],
    ['everforest',              '🌙 Everforest Dark (MIT)',         'dark'],
    ['ayu-mirage',              '🌙 Ayu Mirage (MIT)',              'dark'],
    ['onedark',                 '🌙 Atom OneDark (MIT)',            'dark'],
    ['material-palenight',      '🌙 Material Palenight (MIT)',      'dark'],
    ['monokai',                 '🌙 Monokai Classic (MIT)',         'dark'],
    ['horizon-dark',            '🌙 Horizon Dark (MIT)',            'dark'],
    ['zenburn',                 '🌙 Zenburn Low-Contrast (MIT)',    'dark']
  ];

  /* __V2411_PC_SIDEBAR_COLOR_STUDIO__ */
  var PC_RAIL_PRESETS = [
    ['stepped_hdr',     '✨ Stepped Header Shade (Default — Slightly Different)'],
    ['accent_wash',     '🎨 Soft Theme-Accent Wash / Deep Accent Slate'],
    ['exact_hdr',       '🛡️ Exact Top Header Match'],
    ['nordic_slate',    '❄️ Nordic Slate (#334155 / #1e293b)'],
    ['cobalt',          '🌊 Hanseatic Cobalt (#1e3a8a / #172554)'],
    ['forest_espresso', '🌲 Warm Espresso (Day) / Forest Pine (Night)'],
    ['card_surface',    '📄 Classic Content Card Surface'],
    ['custom',          '🖌️ Custom Color Picker (Hex)']
  ];

  function resolvePcRailSurface(th, mode, presetId, customHex) {
    var pid = presetId || 'stepped_hdr';
    var isDarkMode = (mode === 'dark');
    var bg1 = '', bg2 = '', bdr = '';

    if (pid === 'exact_hdr') {
      bg1 = th.hdr1 || '#1e1b4b';
      bg2 = th.hdr2 || '#17153b';
    } else if (pid === 'accent_wash') {
      bg1 = isDarkMode ? mixHex(th.cd || '#111827', th.pri || '#6366f1', 0.25) : mixHex(th.cd || '#ffffff', th.pri || '#4f46e5', 0.13);
      bg2 = isDarkMode ? mixHex(th.bg || '#0b1120', th.pri || '#6366f1', 0.18) : mixHex(th.sc || '#f8fafc', th.pri || '#4f46e5', 0.19);
    } else if (pid === 'nordic_slate') {
      bg1 = isDarkMode ? '#1e293b' : '#334155';
      bg2 = isDarkMode ? '#111827' : '#243044';
    } else if (pid === 'cobalt') {
      bg1 = isDarkMode ? '#172554' : '#1e3a8a';
      bg2 = isDarkMode ? '#0f172a' : '#172554';
    } else if (pid === 'forest_espresso') {
      bg1 = isDarkMode ? '#082f26' : '#3d2f24';
      bg2 = isDarkMode ? '#041f19' : '#2b2119';
    } else if (pid === 'card_surface') {
      bg1 = th.cd || (isDarkMode ? '#111827' : '#ffffff');
      bg2 = th.sc || bg1;
    } else if (pid === 'custom') {
      var cHex = normHex(customHex) || (isDarkMode ? '#18243d' : '#2b3558');
      bg1 = cHex;
      bg2 = mixHex(cHex, '#000000', 0.16);
    } else {
      /* Default `stepped_hdr`: noticeably stepped apart from BOTH the top header and content cards! */
      bg1 = isDarkMode
        ? mixHex(th.hdr1 || '#1e1b4b', '#3b4a6b', 0.34)
        : mixHex(th.hdr1 || '#1e1b4b', '#5b6b94', 0.30);
      bg2 = isDarkMode
        ? mixHex(th.hdr2 || '#17153b', '#26334d', 0.30)
        : mixHex(th.hdr2 || '#17153b', '#435175', 0.28);
    }

    var lum = hexLuminance(bg1);
    var tone = lum > 0.45 ? 'light' : 'dark';
    bdr = tone === 'light'
      ? mixHex(bg1, th.ring || th.pri || '#4f46e5', 0.36)
      : mixHex(bg1, th.ring || '#818cf8', 0.38);

    return {
      bg1: bg1,
      bg2: bg2,
      bdr: bdr,
      tone: tone,
      titleCol: tone === 'light' ? (th.pri || '#4f46e5') : (th.acc || '#fbbf24')
    };
  }

  TELC.registerDefaults({
    dayThemeId: 'day_standfest',
    nightThemeId: 'night_standfest',
    themeSwitchMode: 'manual',     /* 'manual' | 'auto' | 'sunset' */
    uiStylePackId: 'style_standfest',
    pcRailDayPreset: 'stepped_hdr',
    pcRailDayHex: '#2b3558',
    pcRailNightPreset: 'stepped_hdr',
    pcRailNightHex: '#18243d',
    customScrapedThemes: [],
    customStylePacks: []
  });

  /* Ephemeral Sandbox & Scraper UI State — ZERO passive Cloud Sync dirtying! */
  var ui = {
    sandboxMode: '',               /* '' (follow active) | 'light' | 'dark' */
    livePreviewApp: false,
    draftDayId: '',
    draftNightId: '',
    draftStyleId: '',
    draftSwitchMode: '',
    draftRailDayPreset: '',
    draftRailDayHex: '',
    draftRailNightPreset: '',
    draftRailNightHex: '',
    scraperOpen: false,
    scraperTab: 'catalog',         /* 'catalog' | 'github' | 'paste' | 'style_builder' */
    catalogPick: 'kanagawa',
    ghQuery: 'tinted-theming schemes base16',
    ghRepos: [],
    ghFiles: [],
    ghStatus: '',
    pasteUrl: '',
    pasteName: '',
    pasteRaw: '',
    stagedTheme: null,
    /* Custom Style Pack Builder */
    stName: '',
    stRad: '0.85rem',
    stBw: '1px',
    stFont: 'sans',
    stGlass: false
  };

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (htmlEl.getAttribute('data-device') === 'phone');
  }

  function getAllDayThemes() {
    var custom = ((TELC.state && TELC.state.customScrapedThemes) || []).filter(function (t) {
      return t && !t.deleted && t.mode === 'light';
    });
    return BUILTIN_DAY_THEMES.concat(custom);
  }

  function getAllNightThemes() {
    var custom = ((TELC.state && TELC.state.customScrapedThemes) || []).filter(function (t) {
      return t && !t.deleted && t.mode === 'dark';
    });
    return BUILTIN_NIGHT_THEMES.concat(custom);
  }

  function getAllStylePacks() {
    var custom = ((TELC.state && TELC.state.customStylePacks) || []).filter(function (s) {
      return s && !s.deleted;
    });
    return BUILTIN_STYLE_PACKS.concat(custom);
  }

  function findThemeById(id, mode) {
    var pool = mode === 'dark' ? getAllNightThemes() : getAllDayThemes();
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].id === id) return pool[i];
    }
    return pool[0];
  }

  function findStyleById(id) {
    var pool = getAllStylePacks();
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].id === id) return pool[i];
    }
    return pool[0];
  }

  /* =====================================================================
     3. ULTRA-FAST O(1) RUNTIME CSS TOKEN ENGINE (<0.1ms Execution)
     ===================================================================== */
  function isBremenAfterSunset() {
    var wx = (TELC.FamLocGames && TELC.FamLocGames.getWeather) ? TELC.FamLocGames.getWeather(false) : null;
    var now = new Date();
    var hm = now.getHours() * 60 + now.getMinutes();
    var mo = now.getMonth() + 1;
    var defRise = (mo === 12 || mo === 1) ? 515 : (mo >= 5 && mo <= 8 ? 320 : 420);
    var defSet = (mo === 12 || mo === 1) ? 980 : (mo >= 5 && mo <= 8 ? 1275 : 1110);
    var riseMin = defRise, setMin = defSet;
    if (wx && wx.sunrise && /^\d{2}:\d{2}$/.test(wx.sunrise)) {
      var rp = wx.sunrise.split(':');
      riseMin = Number(rp[0]) * 60 + Number(rp[1]);
    }
    if (wx && wx.sunset && /^\d{2}:\d{2}$/.test(wx.sunset)) {
      var sp = wx.sunset.split(':');
      setMin = Number(sp[0]) * 60 + Number(sp[1]);
    }
    return (hm < riseMin || hm >= setMin);
  }

  function resolveEffectiveLightDark(switchModeOverride) {
    var st = TELC.state || {};
    var sm = switchModeOverride || st.themeSwitchMode || 'manual';
    if (sm === 'sunset') return isBremenAfterSunset() ? 'dark' : 'light';
    if (sm === 'auto') return (osMq && osMq.matches) ? 'dark' : 'light';
    try {
      var saved = window.localStorage ? window.localStorage.getItem(THEME_KEY) : '';
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    return htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function hexToRgba(hex, alpha) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return 'rgba(30, 27, 75, ' + alpha + ')';
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  function applyVisualTokensToDom() {
    var st = TELC.state || {};
    var useDraft = Boolean(ui.livePreviewApp);
    var switchMode = (useDraft && ui.draftSwitchMode) ? ui.draftSwitchMode : (st.themeSwitchMode || 'manual');
    var effMode = (useDraft && ui.sandboxMode) ? ui.sandboxMode : resolveEffectiveLightDark(switchMode);

    var dayId = (useDraft && ui.draftDayId) ? ui.draftDayId : (st.dayThemeId || 'day_standfest');
    var nightId = (useDraft && ui.draftNightId) ? ui.draftNightId : (st.nightThemeId || 'night_standfest');
    var styleId = (useDraft && ui.draftStyleId) ? ui.draftStyleId : (st.uiStylePackId || 'style_standfest');

    var activeTheme = effMode === 'dark' ? findThemeById(nightId, 'dark') : findThemeById(dayId, 'light');
    var activeStyle = findStyleById(styleId);

    htmlEl.setAttribute('data-theme', effMode);
    htmlEl.setAttribute('data-theme-pref', switchMode === 'auto' ? 'auto' : effMode);

    var rootStyle = htmlEl.style;
    /* 1. Apply UI Style Pack variables */
    if (activeStyle && !activeStyle.isDefault) {
      htmlEl.setAttribute('data-sf-styled', '1');
      if (activeStyle.glass) htmlEl.setAttribute('data-sf-glass', '1');
      else htmlEl.removeAttribute('data-sf-glass');
      rootStyle.setProperty('--sf-rad-cd', activeStyle.radCd || '1.1rem');
      rootStyle.setProperty('--sf-rad-sc', activeStyle.radSc || '0.75rem');
      rootStyle.setProperty('--sf-rad-btn', activeStyle.radBtn || '0.75rem');
      rootStyle.setProperty('--sf-bw', activeStyle.bw || '1px');
      rootStyle.setProperty('--sf-shd', activeStyle.shd || 'none');
      rootStyle.setProperty('--sf-font-ui', activeStyle.fontUi || 'inherit');
      rootStyle.setProperty('--sf-font-head', activeStyle.fontHead || 'inherit');
      rootStyle.setProperty('--sf-num-var', activeStyle.numVar || 'normal');
    } else {
      htmlEl.removeAttribute('data-sf-styled');
      htmlEl.removeAttribute('data-sf-glass');
    }

    /* 2. Apply Day or Night Theme Tokens */
    var isLegacyDefault = Boolean(activeTheme && activeTheme.isDefault);
    if (!isLegacyDefault && activeTheme) {
      htmlEl.setAttribute('data-sf-tokens', '1');
      rootStyle.setProperty('--sf-bg', activeTheme.bg);
      rootStyle.setProperty('--sf-cd', activeStyle && activeStyle.glass ? hexToRgba(activeTheme.cd, effMode === 'dark' ? 0.84 : 0.88) : activeTheme.cd);
      rootStyle.setProperty('--sf-sc', activeTheme.sc);
      rootStyle.setProperty('--sf-in', activeTheme.inp || activeTheme.cd);
      rootStyle.setProperty('--sf-bdr', activeTheme.bdr);
      rootStyle.setProperty('--sf-txt', activeTheme.txt);
      rootStyle.setProperty('--sf-mut', activeTheme.mut);
      rootStyle.setProperty('--sf-hdr1', activeTheme.hdr1);
      rootStyle.setProperty('--sf-hdr2', activeTheme.hdr2);
      rootStyle.setProperty('--sf-nav-bg', hexToRgba(activeTheme.hdr2, 0.96));
      rootStyle.setProperty('--sf-pri', activeTheme.pri);
      rootStyle.setProperty('--sf-pri-h', activeTheme.priH || activeTheme.pri);
      rootStyle.setProperty('--sf-ring', activeTheme.ring || activeTheme.pri);
      rootStyle.setProperty('--sf-acc', activeTheme.acc || '#fbbf24');
    } else {
      htmlEl.removeAttribute('data-sf-tokens');
      ['--sf-bg','--sf-cd','--sf-sc','--sf-in','--sf-bdr','--sf-txt','--sf-mut',
       '--sf-hdr1','--sf-hdr2','--sf-nav-bg','--sf-pri','--sf-pri-h','--sf-ring','--sf-acc'].forEach(function (v) {
        rootStyle.removeProperty(v);
      });
    }

    /* 3. Apply PC Sidebar Color & Automatic Text-Contrast Tokens */
    var railPreset = effMode === 'dark'
      ? ((useDraft && ui.draftRailNightPreset) ? ui.draftRailNightPreset : (st.pcRailNightPreset || 'stepped_hdr'))
      : ((useDraft && ui.draftRailDayPreset) ? ui.draftRailDayPreset : (st.pcRailDayPreset || 'stepped_hdr'));
    var railHex = effMode === 'dark'
      ? ((useDraft && ui.draftRailNightHex) ? ui.draftRailNightHex : (st.pcRailNightHex || '#18243d'))
      : ((useDraft && ui.draftRailDayHex) ? ui.draftRailDayHex : (st.pcRailDayHex || '#2b3558'));
    var railSurf = resolvePcRailSurface(activeTheme || BUILTIN_DAY_THEMES[0], effMode, railPreset, railHex);

    htmlEl.setAttribute('data-sf-pc-rail-tone', railSurf.tone);
    rootStyle.setProperty('--sf-pc-rail-bg1', railSurf.bg1);
    rootStyle.setProperty('--sf-pc-rail-bg2', railSurf.bg2);
    rootStyle.setProperty('--sf-pc-rail-bdr', railSurf.bdr);
    rootStyle.setProperty('--sf-pc-rail-title', railSurf.titleCol);

    /* Update PWA status-bar theme-color meta cleanly */
    var metaTc = document.querySelector('meta[name="theme-color"]');
    if (metaTc && activeTheme) metaTc.setAttribute('content', activeTheme.hdr1 || '#0f172a');
  }

  /* =====================================================================
     4. ZERO-LAG OPEN-SOURCE THEME & STYLE COMPILER (YAML / CSS / JSON)
     ===================================================================== */
  function normHex(raw) {
    var s = String(raw || '').trim().replace(/^['"#]+|['";]+$/g, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) s = s[0]+s[0]+s[1]+s[1]+s[2]+s[2];
    if (/^[0-9a-fA-F]{6}$/.test(s)) return '#' + s.toLowerCase();
    if (/^[0-9a-fA-F]{8}$/.test(s)) return '#' + s.slice(0, 6).toLowerCase();
    return '';
  }

  function hslTokensToHex(hslStr) {
    /* Parses shadcn/Tailwind CSS variables like `222.2 84% 4.9%` or `hsl(222, 84%, 5%)` */
    var m = /([0-9.]+)[,\s]+([0-9.]+)%[,\s]+([0-9.]+)%/.exec(String(hslStr || ''));
    if (!m) return '';
    var h = (parseFloat(m[1]) % 360) / 360;
    var s = Math.max(0, Math.min(100, parseFloat(m[2]))) / 100;
    var l = Math.max(0, Math.min(100, parseFloat(m[3]))) / 100;
    var r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      var hue2rgb = function (p, q, t) {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    var toH = function (x) { return Math.round(x * 255).toString(16).padStart(2, '0'); };
    return '#' + toH(r) + toH(g) + toH(b);
  }

  function parseAnyColor(val) {
    var hx = normHex(val);
    if (hx) return hx;
    return hslTokensToHex(val);
  }

  function hexLuminance(hex) {
    var h = normHex(hex).replace('#', '');
    if (h.length !== 6) return 0.5;
    var r = parseInt(h.slice(0, 2), 16) / 255;
    var g = parseInt(h.slice(2, 4), 16) / 255;
    var b = parseInt(h.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function mixHex(hexA, hexB, weightB) {
    var a = normHex(hexA).replace('#', ''), b = normHex(hexB).replace('#', '');
    if (a.length !== 6) return normHex(hexB) || '#1e293b';
    if (b.length !== 6) return '#' + a;
    var w = Math.max(0, Math.min(1, Number(weightB) || 0.5));
    var c = [0, 2, 4].map(function (off) {
      var va = parseInt(a.slice(off, off + 2), 16);
      var vb = parseInt(b.slice(off, off + 2), 16);
      return Math.round(va * (1 - w) + vb * w).toString(16).padStart(2, '0');
    });
    return '#' + c.join('');
  }

  function compileOpenSourceThemeText(rawText, fallbackName, srcLabel) {
    var txt = String(rawText || '').trim();
    if (!txt) return null;

    /* A. Base16 / Base24 YAML or JSON (`base00` .. `base0F`) */
    var b16 = {};
    var bRe = /\b(base0[0-9A-Fa-f])\s*:\s*["']?#?([0-9a-fA-F]{6})["']?/g, bm;
    while ((bm = bRe.exec(txt)) !== null) {
      b16[bm[1].toUpperCase()] = '#' + bm[2].toLowerCase();
    }
    if (b16.BASE00 && b16.BASE05) {
      var nameMatch = /\b(?:scheme|name)\s*:\s*["']?([^"'\r\n]+)["']?/i.exec(txt);
      var authorMatch = /\bauthor\s*:\s*["']?([^"'\r\n]+)["']?/i.exec(txt);
      var bg0 = b16.BASE00;
      var isLight = hexLuminance(bg0) > 0.52;
      var cd0 = b16.BASE01 || mixHex(bg0, isLight ? '#ffffff' : '#ffffff', isLight ? 0.65 : 0.06);
      var sc0 = isLight ? mixHex(bg0, b16.BASE02 || '#cbd5e1', 0.35) : (b16.BASE01 || mixHex(bg0, '#ffffff', 0.08));
      var bdr0 = b16.BASE02 || mixHex(bg0, b16.BASE05, 0.22);
      var pri0 = b16.BASE0D || b16.BASE0E || '#4f46e5';
      var ring0 = b16.BASE0C || b16.BASE0E || pri0;
      var acc0 = b16.BASE0A || b16.BASE09 || '#fbbf24';
      var hdr1 = isLight ? mixHex(pri0, '#0f172a', 0.78) : mixHex(bg0, '#000000', 0.35);
      var hdr2 = isLight ? mixHex(pri0, '#1e1b4b', 0.68) : cd0;
      var title = (nameMatch ? nameMatch[1].trim() : (fallbackName || 'Base16 Theme'));
      return {
        id: 'os_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        mode: isLight ? 'light' : 'dark',
        name: (isLight ? '☀️ ' : '🌙 ') + title,
        desc: 'Scraped Open-Source Base16' + (authorMatch ? (' by ' + authorMatch[1].trim()) : '') + (srcLabel ? (' • ' + srcLabel) : ''),
        bg: bg0, cd: isLight ? mixHex(cd0, '#ffffff', 0.55) : cd0, sc: sc0,
        inp: isLight ? '#ffffff' : mixHex(bg0, '#000000', 0.25),
        bdr: bdr0, txt: b16.BASE05, mut: b16.BASE04 || mixHex(b16.BASE05, bg0, 0.42),
        hdr1: hdr1, hdr2: hdr2,
        pri: pri0, priH: mixHex(pri0, '#000000', 0.16), ring: ring0, acc: acc0,
        updatedAt: Date.now(), deleted: false
      };
    }

    /* B. VS Code Theme JSON (`colors["editor.background"]`, etc.) */
    if (txt[0] === '{') {
      try {
        var js = JSON.parse(txt);
        var cols = js.colors || js.palette || js;
        var eBg = parseAnyColor(cols['editor.background'] || cols.background || cols.bg);
        var eFg = parseAnyColor(cols['editor.foreground'] || cols.foreground || cols.text);
        if (eBg && eFg) {
          var vLight = hexLuminance(eBg) > 0.52;
          var vSide = parseAnyColor(cols['sideBar.background'] || cols.card) || mixHex(eBg, vLight ? '#ffffff' : '#ffffff', vLight ? 0.6 : 0.06);
          var vPri = parseAnyColor(cols['button.background'] || cols['activityBarBadge.background'] || cols.primary) || '#4f46e5';
          var vBdr = parseAnyColor(cols['panel.border'] || cols['editorGroup.border'] || cols.border) || mixHex(eBg, eFg, 0.2);
          return {
            id: 'os_' + Date.now() + '_' + Math.floor(Math.random() * 999),
            mode: vLight ? 'light' : 'dark',
            name: (vLight ? '☀️ ' : '🌙 ') + String(js.name || fallbackName || 'VS Code Theme').trim(),
            desc: 'Compiled from Open-Source JSON Theme' + (srcLabel ? (' • ' + srcLabel) : ''),
            bg: eBg, cd: vSide, sc: mixHex(eBg, vSide, 0.5),
            inp: parseAnyColor(cols['input.background']) || (vLight ? '#ffffff' : mixHex(eBg, '#000000', 0.2)),
            bdr: vBdr, txt: eFg, mut: parseAnyColor(cols['descriptionForeground']) || mixHex(eFg, eBg, 0.42),
            hdr1: parseAnyColor(cols['titleBar.activeBackground']) || (vLight ? mixHex(vPri, '#0f172a', 0.78) : mixHex(eBg, '#000000', 0.35)),
            hdr2: parseAnyColor(cols['activityBar.background']) || vSide,
            pri: vPri, priH: mixHex(vPri, '#000000', 0.16), ring: vPri,
            acc: parseAnyColor(cols['editorWarning.foreground'] || cols.accent) || '#fbbf24',
            updatedAt: Date.now(), deleted: false
          };
        }
      } catch (e) {}
    }

    /* C. shadcn/ui or CSS Custom Properties (`--background`, `--card`, `--primary`, `--border`, `--radius`) */
    var cssVars = {};
    var cRe = /--([a-zA-Z0-9_-]+)\s*:\s*([^;}\r\n]+)/g, cm;
    while ((cm = cRe.exec(txt)) !== null) {
      cssVars[cm[1].toLowerCase()] = cm[2].trim();
    }
    var cBg = parseAnyColor(cssVars.background || cssVars['sf-bg']);
    var cFg = parseAnyColor(cssVars.foreground || cssVars['sf-txt']);
    if (cBg && cFg) {
      var cLight = hexLuminance(cBg) > 0.52;
      var cCard = parseAnyColor(cssVars.card || cssVars['sf-cd']) || (cLight ? '#ffffff' : mixHex(cBg, '#ffffff', 0.06));
      var cPri = parseAnyColor(cssVars.primary || cssVars['sf-pri']) || '#4f46e5';
      var cMuted = parseAnyColor(cssVars.muted) || mixHex(cBg, cFg, 0.08);
      var cMutFg = parseAnyColor(cssVars['muted-foreground']) || mixHex(cFg, cBg, 0.42);
      var cBdr = parseAnyColor(cssVars.border) || mixHex(cBg, cFg, 0.18);
      var cAcc = parseAnyColor(cssVars.accent || cssVars.ring) || '#fbbf24';
      return {
        id: 'os_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        mode: cLight ? 'light' : 'dark',
        name: (cLight ? '☀️ ' : '🌙 ') + (fallbackName || 'shadcn / CSS Theme'),
        desc: 'Compiled from Open-Source CSS Variables' + (cssVars.radius ? (' (radius ' + cssVars.radius + ')') : ''),
        bg: cBg, cd: cCard, sc: cMuted,
        inp: cLight ? '#ffffff' : mixHex(cBg, '#000000', 0.2),
        bdr: cBdr, txt: cFg, mut: cMutFg,
        hdr1: cLight ? mixHex(cPri, '#0f172a', 0.78) : mixHex(cBg, '#000000', 0.35),
        hdr2: cLight ? mixHex(cPri, '#1e1b4b', 0.68) : cCard,
        pri: cPri, priH: mixHex(cPri, '#000000', 0.16),
        ring: parseAnyColor(cssVars.ring) || cPri,
        acc: cAcc,
        suggestedRadius: cssVars.radius || '',
        updatedAt: Date.now(), deleted: false
      };
    }
    return null;
  }

  /* =====================================================================
     5. NETWORK SCRAPER ACTIONS (TINTED-THEMING + GITHUB SEARCH + RAW URL)
     ===================================================================== */
  function loadIsolatedGithubToken() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null;
      var parsed = raw ? JSON.parse(raw) : null;
      return (parsed && parsed.token) ? String(parsed.token) : '';
    } catch (e) { return ''; }
  }

  function fetchCatalogScheme(slug) {
    var cleanSlug = String(slug || ui.catalogPick || 'kanagawa').trim();
    var url = 'https://raw.githubusercontent.com/tinted-theming/schemes/spec-0.11/base16/' + encodeURIComponent(cleanSlug) + '.yaml';
    ui.ghStatus = '⏳ Fetching ' + cleanSlug + '.yaml from tinted-theming/schemes…';
    TELC.renderMain();

    window.fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' fetching ' + cleanSlug);
      return r.text();
    }).then(function (yamlTxt) {
      var compiled = compileOpenSourceThemeText(yamlTxt, cleanSlug, 'tinted-theming/schemes (MIT)');
      if (!compiled) throw new Error('Could not parse Base16 tokens from ' + cleanSlug);
      ui.stagedTheme = compiled;
      ui.ghStatus = '✓ Compiled "' + compiled.name + '" (~320 bytes, 0ms runtime cost)! Preview or Save below.';
      TELC.renderMain();
    }).catch(function (err) {
      ui.ghStatus = '⚠️ ' + (err && err.message ? err.message : String(err));
      TELC.renderMain();
    });
  }

  function searchGithubThemeRepos() {
    var q = String(ui.ghQuery || 'base16 theme').trim();
    ui.ghStatus = '⏳ Searching open-source GitHub theme repositories…';
    TELC.renderMain();

    var tok = loadIsolatedGithubToken();
    var headers = { 'Accept': 'application/vnd.github+json' };
    if (tok) headers['Authorization'] = 'Bearer ' + tok;

    var url = 'https://api.github.com/search/repositories?q=' + encodeURIComponent(q) + '&sort=stars&per_page=6';
    window.fetch(url, { headers: headers }).then(function (r) {
      if (r.status === 403 || r.status === 429) throw new Error('GitHub public search rate limit reached — use 1-Tap Catalog or paste a raw.githubusercontent.com URL.');
      if (!r.ok) throw new Error('GitHub HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      ui.ghRepos = ((data && data.items) || []).map(function (repo) {
        return {
          fullName: repo.full_name,
          desc: repo.description || 'Open-source theme repository',
          branch: repo.default_branch || 'main',
          stars: repo.stargazers_count || 0,
          license: (repo.license && repo.license.spdx_id) || 'Open'
        };
      });
      ui.ghFiles = [];
      ui.ghStatus = ui.ghRepos.length
        ? ('Found ' + ui.ghRepos.length + ' repositories. Tap "Scan Themes" on any repo to list its scheme files.')
        : 'No repositories matched — try "base16", "catppuccin", or "vscode theme".';
      TELC.renderMain();
    }).catch(function (err) {
      ui.ghStatus = '⚠️ ' + (err && err.message ? err.message : String(err));
      TELC.renderMain();
    });
  }

  function scanGithubRepoThemeFiles(fullName, branch) {
    ui.ghStatus = '⏳ Scanning ' + fullName + ' for .yaml / .json / .css theme files…';
    TELC.renderMain();

    var tok = loadIsolatedGithubToken();
    var headers = { 'Accept': 'application/vnd.github+json' };
    if (tok) headers['Authorization'] = 'Bearer ' + tok;

    var url = 'https://api.github.com/repos/' + fullName + '/git/trees/' + encodeURIComponent(branch || 'main') + '?recursive=1';
    window.fetch(url, { headers: headers }).then(function (r) {
      if (!r.ok) throw new Error('Tree scan HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      var hits = ((data && data.tree) || []).filter(function (n) {
        return n.type === 'blob' &&
          /\.(ya?ml|json|css)$/i.test(n.path) &&
          !/package(-lock)?\.json|tsconfig|eslintrc|schema|template/i.test(n.path) &&
          (n.size || 0) > 120 && (n.size || 0) < 95000;
      });
      hits.sort(function (a, b) {
        var sc = function (p) { return (/(base16|themes?|schemes?|colors?|mocha|latte|nord|dracula|gruvbox)/i.test(p) ? 10 : 0) + (/\.ya?ml$/i.test(p) ? 5 : 0); };
        return sc(b.path) - sc(a.path);
      });
      ui.ghFiles = hits.slice(0, 30).map(function (f) {
        return {
          repo: fullName,
          branch: branch || 'main',
          path: f.path,
          rawUrl: 'https://raw.githubusercontent.com/' + fullName + '/' + encodeURIComponent(branch || 'main') + '/' + f.path.split('/').map(encodeURIComponent).join('/')
        };
      });
      ui.ghStatus = ui.ghFiles.length
        ? ('Found ' + hits.length + ' theme file(s) in ' + fullName + '! Pick one below to compile & preview.')
        : ('No .yaml/.json/.css theme files detected in ' + fullName + '.');
      TELC.renderMain();
    }).catch(function (err) {
      ui.ghStatus = '⚠️ ' + (err && err.message ? err.message : String(err));
      TELC.renderMain();
    });
  }

  function fetchAndCompileRawThemeUrl(rawUrl, fallbackLabel) {
    var u = String(rawUrl || '').trim();
    if (!/^https:\/\/raw\.githubusercontent\.com\//i.test(u)) {
      TELC.showToast('Use raw.githubusercontent.com URL', 'Direct fetches use raw.githubusercontent.com under Strict-CSP (or paste CSS/JSON/YAML text directly).', false);
      return;
    }
    ui.ghStatus = '⏳ Fetching & compiling ' + u.split('/').pop() + '…';
    TELC.renderMain();
    window.fetch(u).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (txt) {
      var nm = fallbackLabel || u.split('/').pop().replace(/\.[a-z0-9]+$/i, '');
      var compiled = compileOpenSourceThemeText(txt, nm, 'GitHub Raw');
      if (!compiled) throw new Error('File did not contain recognizable Base16 YAML, VS Code JSON, or shadcn CSS variables.');
      ui.stagedTheme = compiled;
      ui.ghStatus = '✓ Compiled "' + compiled.name + '"! Preview or Save to your Day/Night shelf below.';
      TELC.renderMain();
    }).catch(function (err) {
      ui.ghStatus = '⚠️ ' + (err && err.message ? err.message : String(err));
      TELC.renderMain();
    });
  }

  /* =====================================================================
     6. SETTINGS PANEL RENDERER (`theme` inside Domain 2)
     ===================================================================== */
  function ensureDraftsInitialized() {
    var st = TELC.state;
    if (!ui.draftDayId) ui.draftDayId = st.dayThemeId || 'day_standfest';
    if (!ui.draftNightId) ui.draftNightId = st.nightThemeId || 'night_standfest';
    if (!ui.draftStyleId) ui.draftStyleId = st.uiStylePackId || 'style_standfest';
    if (!ui.draftSwitchMode) ui.draftSwitchMode = st.themeSwitchMode || 'manual';
    if (!ui.draftRailDayPreset) ui.draftRailDayPreset = st.pcRailDayPreset || 'stepped_hdr';
    if (!ui.draftRailDayHex) ui.draftRailDayHex = st.pcRailDayHex || '#2b3558';
    if (!ui.draftRailNightPreset) ui.draftRailNightPreset = st.pcRailNightPreset || 'stepped_hdr';
    if (!ui.draftRailNightHex) ui.draftRailNightHex = st.pcRailNightHex || '#18243d';
  }

  function renderPcSidebarColorCard(selDay, selNight) {
    var ph = isPhone();
    var daySurf = resolvePcRailSurface(selDay, 'light', ui.draftRailDayPreset, ui.draftRailDayHex);
    var nightSurf = resolvePcRailSurface(selNight, 'dark', ui.draftRailNightPreset, ui.draftRailNightHex);

    function renderHalf(modeKey, label, presetVal, hexVal, surfObj, thObj) {
      var isNight = (modeKey === 'night');
      return '<div class="sc !p-3 space-y-2">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-extrabold ' + (isNight ? 'text-indigo-900' : 'text-amber-900') + '">' + label + '</span>' +
          '<div class="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500">' +
            '<span>Header vs Sidebar:</span>' +
            '<span class="w-4 h-4 rounded-full border border-slate-400/50" title="Top Header" style="background:' + esc(thObj.hdr1) + '"></span>' +
            '<span class="w-4 h-4 rounded-full border border-slate-400/50" title="PC Sidebar" style="background:' + esc(surfObj.bg1) + '"></span>' +
          '</div>' +
        '</div>' +
        '<select data-ts35-rail-preset="' + modeKey + '" aria-label="' + esc(label) + '" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
          PC_RAIL_PRESETS.map(function (p) {
            return '<option value="' + p[0] + '" ' + (presetVal === p[0] ? 'selected' : '') + '>' + esc(p[1]) + '</option>';
          }).join('') +
        '</select>' +
        '<div class="flex items-center justify-between gap-2 pt-0.5">' +
          '<div class="flex flex-wrap items-center gap-1">' +
            [['stepped_hdr','Stepped'],['accent_wash','Wash'],['nordic_slate','Slate'],['cobalt','Cobalt'],['forest_espresso',isNight?'Forest':'Espresso'],['card_surface','Card']].map(function (sw) {
              var swSurf = resolvePcRailSurface(thObj, isNight ? 'dark' : 'light', sw[0], hexVal);
              var isOn = (presetVal === sw[0]);
              return '<button type="button" data-act="ts35-pick-rail-preset" data-mode="' + modeKey + '" data-p="' + sw[0] + '" class="px-2 py-0.5 rounded-lg border text-[10px] font-extrabold transition ' + (isOn ? 'ring-2 ring-indigo-500 border-indigo-600' : 'border-slate-300 opacity-85 hover:opacity-100') + '" style="background:' + esc(swSurf.bg1) + ';color:' + (swSurf.tone === 'light' ? '#0f172a' : '#f8fafc') + ';">' + sw[1] + '</button>';
            }).join('') +
          '</div>' +
          '<label class="inline-flex items-center gap-1 shrink-0 cursor-pointer" title="Pick any custom PC sidebar color">' +
            '<input type="color" data-ts35-rail-color="' + modeKey + '" value="' + esc(normHex(hexVal) || '#2b3558') + '" class="w-7 h-7 rounded cursor-pointer border border-slate-300 p-0 bg-transparent" data-no-stt="1" />' +
            '<input type="text" data-ts35-rail-hex="' + modeKey + '" value="' + esc(hexVal) + '" maxlength="7" class="in !w-20 !py-1 !px-1.5 font-mono !text-[11px]" data-no-stt="1" />' +
          '</label>' +
        '</div>' +
      '</div>';
    }

    return '<div class="cd space-y-2.5">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<span class="font-extrabold text-slate-900">🖥️ 3. PC Sidebar Color &amp; Contrast (Applies to All 8 PC Sidebars)</span>' +
          '<p class="text-[11px] text-slate-500">Defaults to a stepped shade slightly distinct from your top header, with automatic light/dark text contrast.</p>' +
        '</div>' +
      '</div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-2.5">' +
        renderHalf('day', '☀️ Day View PC Sidebar', ui.draftRailDayPreset, ui.draftRailDayHex, daySurf, selDay) +
        renderHalf('night', '🌙 Night View PC Sidebar', ui.draftRailNightPreset, ui.draftRailNightHex, nightSurf, selNight) +
      '</div>' +
    '</div>';
  }

  function renderInteractiveSandboxCard(dayTheme, nightTheme, stylePack) {
    var effNow = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var pMode = ui.sandboxMode || effNow;
    var th = pMode === 'dark' ? nightTheme : dayTheme;
    var railPreset = pMode === 'dark' ? ui.draftRailNightPreset : ui.draftRailDayPreset;
    var railHex = pMode === 'dark' ? ui.draftRailNightHex : ui.draftRailDayHex;
    var rSurf = resolvePcRailSurface(th, pMode, railPreset, railHex);

    var boxStyle = [
      'background:' + esc(th.bg),
      'color:' + esc(th.txt),
      'border:2px solid ' + esc(th.ring || th.pri),
      'border-radius:' + esc(stylePack.radCd || '1rem'),
      'font-family:' + esc(stylePack.fontUi || 'inherit'),
      'padding:0.85rem'
    ].join(';');

    var railStyle = [
      'background:linear-gradient(180deg,' + esc(rSurf.bg1) + ',' + esc(rSurf.bg2) + ')',
      'color:' + (rSurf.tone === 'light' ? '#0f172a' : '#f8fafc'),
      'border:1.5px solid ' + esc(rSurf.bdr),
      'border-radius:' + esc(stylePack.radCd || '0.95rem'),
      'padding:0.6rem'
    ].join(';');

    var cardStyle = [
      'background:' + esc(th.cd),
      'color:' + esc(th.txt),
      'border:' + esc(stylePack.bw || '1px') + ' solid ' + esc(th.bdr),
      'border-radius:' + esc(stylePack.radCd || '1rem'),
      'box-shadow:' + esc(stylePack.shd || 'none'),
      'padding:0.75rem'
    ].join(';');

    var btnPriStyle = 'background:' + esc(th.pri) + ';color:#ffffff;border-radius:' + esc(stylePack.radBtn || '0.75rem') + ';padding:0.32rem 0.7rem;font-weight:800;font-size:11px;';
    var btnAccStyle = 'background:' + esc(th.acc) + ';color:#0f172a;border-radius:' + esc(stylePack.radBtn || '0.75rem') + ';padding:0.32rem 0.7rem;font-weight:800;font-size:11px;';
    var headFontStyle = 'font-family:' + esc(stylePack.fontHead || 'inherit') + ';';

    return '<div class="cd space-y-2.5 text-xs !border-indigo-300">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<span class="tg bg-indigo-600 text-white">👁️ 3-LAYER HEADER + SIDEBAR + CARD SANDBOX</span>' +
          '<span class="text-[11px] font-bold text-slate-600 ml-1.5">Previewing: <strong>' + esc(th.name) + '</strong> + <strong>' + esc(stylePack.name.replace(/^\d+\.\s*/, '')) + '</strong></span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="ts35-sbx-mode" data-m="light" class="' + (pMode === 'light' ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">☀️ Preview Day</button>' +
          '<button type="button" data-act="ts35-sbx-mode" data-m="dark" class="' + (pMode === 'dark' ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">🌙 Preview Night</button>' +
          '<button type="button" data-act="ts35-tog-live-app" class="' + (ui.livePreviewApp ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (ui.livePreviewApp ? '👁️ Whole-App Preview: ON' : '👁️ Test Across App') + '</button>' +
        '</div>' +
      '</div>' +

      /* 3-Layer Canvas: Top Header + Distinct Left PC Sidebar + Right Main Content Card (Q4A) */
      '<div style="' + boxStyle + '" class="space-y-2">' +
        '<div style="background:linear-gradient(90deg,' + esc(th.hdr1) + ',' + esc(th.hdr2) + ');border-radius:' + esc(stylePack.radSc || '0.75rem') + ';padding:0.5rem 0.75rem;color:#fff;" class="flex items-center justify-between gap-2">' +
          '<span style="' + headFontStyle + '" class="font-extrabold text-xs">🛡️ Standfest Top Header &bull; ' + (pMode === 'dark' ? 'Night View' : 'Day View') + '</span>' +
          '<span style="background:' + esc(th.acc) + ';color:#0f172a;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:900;">Exam &amp; C1</span>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2 items-stretch">' +
          '<div style="' + railStyle + '" class="space-y-1.5 flex flex-col justify-between">' +
            '<div class="space-y-1">' +
              '<div class="flex items-center justify-between pb-1" style="border-bottom:1px solid ' + (rSurf.tone === 'light' ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.16)') + ';">' +
                '<span style="color:' + esc(rSurf.titleCol) + ';font-size:9.5px;font-weight:900;letter-spacing:0.06em;">🎓 SIDEBAR</span>' +
                '<span style="font-size:10px;opacity:0.75;font-weight:900;">&laquo;</span>' +
              '</div>' +
              '<div style="' + btnPriStyle + ';display:block;">🎓 AI Teacher</div>' +
              '<div style="padding:0.25rem 0.5rem;font-size:11px;font-weight:700;opacity:0.86;">⚡ Daily Grammar</div>' +
              '<div style="padding:0.25rem 0.5rem;font-size:11px;font-weight:700;opacity:0.86;">🔥 Verb Mastery</div>' +
            '</div>' +
            '<div style="font-size:9.5px;opacity:0.7;font-weight:700;">Tone: ' + (rSurf.tone === 'light' ? 'Dark Ink' : 'Crisp Light') + '</div>' +
          '</div>' +
          '<div style="' + cardStyle + '" class="sm:col-span-3 space-y-1.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<span class="font-mono text-[11px] font-extrabold">07:05–07:50 &bull; 45m</span>' +
              '<div class="flex gap-1.5"><span style="' + btnPriStyle + '">▶ Start 45m</span><span style="' + btnAccStyle + '">⚡ Catch Back</span></div>' +
            '</div>' +
            '<div style="' + headFontStyle + '" class="text-sm font-extrabold">👩‍🏫 Daily C1 &amp; DIN VDE 0100 Engineering Fachsprache</div>' +
            '<div class="text-xs leading-relaxed">5-Color German: Ich <span class="cy">prüfe</span> <span class="cm">den Schutzleiter</span> mit <span class="cn">dem Messgerät</span> in <span class="cf">der Anlage</span>.</div>' +
            '<div style="' + headFontStyle + ';opacity:0.88;" class="text-[11px] italic pt-1 border-t border-slate-400/25">&ldquo;In peace I will both lie down and sleep; for you alone, O LORD, make me dwell in safety.&rdquo; — Psalm 4:8 (ESV)</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="flex flex-wrap items-center justify-between gap-2 pt-1">' +
        '<span class="text-[11px] text-slate-500">Zero performance penalty: themes &amp; sidebar colors compile to pure CSS variables (&lt;0.1ms).</span>' +
        '<div class="flex items-center gap-1.5">' +
          '<button type="button" data-act="ts35-revert" class="bg !py-1.5 !px-3">↩ Revert</button>' +
          '<button type="button" data-act="ts35-apply-save" class="bp !py-1.5 !px-4">✅ Apply &amp; Save Setup</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderScraperDrawer() {
    if (!ui.scraperOpen) return '';
    var ph = isPhone();
    var tabs = [
      ['catalog',       '⚡ 1-Tap Open-Source Catalog (18 MIT Schemes)'],
      ['github',        '🌐 GitHub Repo Scraper'],
      ['paste',         '📋 Raw URL / shadcn CSS / JSON Compiler'],
      ['style_builder', '📐 Custom UI Style Pack Builder']
    ];

    var stagedHtml = !ui.stagedTheme ? '' :
      '<div class="p-3 rounded-xl bg-emerald-50/90 border-2 border-emerald-400 space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-emerald-600 text-white">✨ COMPILED THEME READY</span>' +
            '<strong class="text-slate-900">' + esc(ui.stagedTheme.name) + '</strong>' +
            '<span class="tg bg-white border border-slate-200 text-slate-700">' + (ui.stagedTheme.mode === 'dark' ? '🌙 Night Shelf' : '☀️ Day Shelf') + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-1">' +
            [ui.stagedTheme.bg, ui.stagedTheme.cd, ui.stagedTheme.pri, ui.stagedTheme.ring, ui.stagedTheme.acc].map(function (c) {
              return '<span class="inline-block w-4 h-4 rounded-full border border-slate-400/50" style="background:' + esc(c) + '"></span>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="text-[11px] text-slate-600">' + esc(ui.stagedTheme.desc || '') + '</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-act="ts35-save-staged" data-as="auto" class="bp !py-1 !px-3">✅ Add to ' + (ui.stagedTheme.mode === 'dark' ? '🌙 Night' : '☀️ Day') + ' Themes &amp; Select</button>' +
          '<button type="button" data-act="ts35-save-staged" data-as="' + (ui.stagedTheme.mode === 'dark' ? 'light' : 'dark') + '" class="bg !py-1 !px-2.5">Save to ' + (ui.stagedTheme.mode === 'dark' ? '☀️ Day' : '🌙 Night') + ' Instead</button>' +
          '<button type="button" data-act="ts35-clear-staged" class="bg !py-1 !px-2 !text-rose-700">&times;</button>' +
        '</div>' +
      '</div>';

    var body = '';
    if (ui.scraperTab === 'catalog') {
      body = '<div class="space-y-2">' +
        '<div class="text-[11px] text-slate-600">Fetch official MIT-licensed community schemes from <code>tinted-theming/schemes</code> on GitHub and compile them into lightweight CSS variables:</div>' +
        '<div class="flex flex-col sm:flex-row gap-2">' +
          '<select id="ts35-cat-sel" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'flex-1">' +
            '<optgroup label="☀️ Open-Source Daylight Schemes">' +
              OS_CATALOG_PRESETS.filter(function (p) { return p[2] === 'light'; }).map(function (p) {
                return '<option value="' + p[0] + '" ' + (ui.catalogPick === p[0] ? 'selected' : '') + '>' + esc(p[1]) + '</option>';
              }).join('') +
            '</optgroup>' +
            '<optgroup label="🌙 Open-Source Night Schemes">' +
              OS_CATALOG_PRESETS.filter(function (p) { return p[2] === 'dark'; }).map(function (p) {
                return '<option value="' + p[0] + '" ' + (ui.catalogPick === p[0] ? 'selected' : '') + '>' + esc(p[1]) + '</option>';
              }).join('') +
            '</optgroup>' +
          '</select>' +
          '<button type="button" data-act="ts35-fetch-catalog" class="bp !py-2 !px-4 shrink-0">📥 Scrape &amp; Compile</button>' +
        '</div>' +
      '</div>';
    } else if (ui.scraperTab === 'github') {
      body = '<div class="space-y-2">' +
        '<div class="flex flex-col sm:flex-row gap-1.5">' +
          '<input id="ts35-gh-q" type="text" value="' + esc(ui.ghQuery) + '" placeholder="Search GitHub open-source themes (e.g., base16, catppuccin, vscode theme)..." class="in flex-1" />' +
          '<button type="button" data-act="ts35-gh-search" class="bd !py-1.5 !px-3 shrink-0">🔍 Search GitHub</button>' +
        '</div>' +
        (!ui.ghRepos.length ? '' :
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-1.5">' +
            ui.ghRepos.map(function (r) {
              return '<div class="sc !bg-white flex items-center justify-between gap-2">' +
                '<div class="min-w-0"><div class="text-xs font-extrabold text-slate-900 truncate">' + esc(r.fullName) + ' <span class="tg bg-emerald-100 text-emerald-900">' + esc(r.license) + '</span></div>' +
                '<div class="text-[10px] text-slate-500 truncate">★ ' + r.stars + ' &bull; ' + esc(r.desc) + '</div></div>' +
                '<button type="button" data-act="ts35-gh-scan" data-repo="' + esc(r.fullName) + '" data-branch="' + esc(r.branch) + '" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">Scan</button>' +
              '</div>';
            }).join('') +
          '</div>') +
        (!ui.ghFiles.length ? '' :
          '<div class="flex flex-col sm:flex-row gap-1.5 pt-1">' +
            '<select id="ts35-gh-file-sel" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'flex-1 min-w-0">' +
              ui.ghFiles.map(function (f) { return '<option value="' + esc(f.rawUrl) + '">' + esc(f.path) + '</option>'; }).join('') +
            '</select>' +
            '<button type="button" data-act="ts35-gh-compile-file" class="ba !py-1.5 !px-3 shrink-0">⚡ Compile Selected File</button>' +
          '</div>') +
      '</div>';
    } else if (ui.scraperTab === 'paste') {
      body = '<div class="space-y-2">' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">' +
          '<input id="ts35-paste-name" type="text" value="' + esc(ui.pasteName) + '" placeholder="Custom Theme Name..." class="in" />' +
          '<input id="ts35-paste-url" type="url" value="' + esc(ui.pasteUrl) + '" placeholder="Optional https://raw.githubusercontent.com/... URL" class="in sm:col-span-2" />' +
        '</div>' +
        '<textarea id="ts35-paste-raw" rows="3" placeholder="Or paste shadcn/ui CSS (:root { --background: ...; --primary: ... }), Base16 YAML (base00..base0F), or VS Code JSON..." class="ta font-mono !text-[11px]">' + esc(ui.pasteRaw) + '</textarea>' +
        '<div class="flex justify-end gap-1.5">' +
          '<button type="button" data-act="ts35-fetch-raw-url" class="bg !py-1 !px-3">🌐 Fetch Raw URL</button>' +
          '<button type="button" data-act="ts35-compile-paste" class="bp !py-1 !px-3.5">⚡ Compile Pasted Theme</button>' +
        '</div>' +
      '</div>';
    } else {
      body = '<div class="space-y-2">' +
        '<div class="text-[11px] text-slate-600">Create a custom zero-lag UI Style Pack (geometry, border weight, glass blur &amp; system/open-source font stack):</div>' +
        '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' +
          '<input id="ts35-st-name" type="text" value="' + esc(ui.stName) + '" placeholder="Style Pack Name..." class="in col-span-2 sm:col-span-1" />' +
          '<select id="ts35-st-rad" class="sl"><option value="0.3rem">Corners: Sharp (0.3rem)</option><option value="0.55rem">Corners: Crisp (0.55rem)</option><option value="0.9rem" selected>Corners: Balanced (0.9rem)</option><option value="1.35rem">Corners: Pill/Soft (1.35rem)</option></select>' +
          '<select id="ts35-st-bw" class="sl"><option value="1px">Borders: 1px Hairline</option><option value="1.5px">Borders: 1.5px Medium</option><option value="2px">Borders: 2px Tactile</option></select>' +
          '<select id="ts35-st-font" class="sl"><option value="sans">Font: Clean Sans UI</option><option value="serif_head">Font: Editorial Serif Headings</option><option value="mono_head">Font: Technical Mono Headings</option></select>' +
        '</div>' +
        '<div class="flex items-center justify-between pt-1">' +
          '<label class="inline-flex items-center gap-1.5 font-bold cursor-pointer"><input id="ts35-st-glass" type="checkbox" ' + (ui.stGlass ? 'checked' : '') + ' /> Frosted Backdrop Blur</label>' +
          '<button type="button" data-act="ts35-save-custom-style" class="bp !py-1 !px-3.5">💾 Save UI Style Pack</button>' +
        '</div>' +
      '</div>';
    }

    return '<div class="cd !border-amber-400 bg-amber-50/50 space-y-2.5 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-amber-200/80">' +
        '<div class="flex items-center gap-2 flex-1 min-w-[220px]">' +
          '<span class="tg bg-amber-500 text-slate-950 font-extrabold shrink-0">🌐 OPEN-SOURCE SCRAPER</span>' +
          (ph
            ? '<select data-ts35-scr-tab="1" class="sl v235-mob-sel flex-1 min-w-0">' +
                tabs.map(function (t) { return '<option value="' + t[0] + '" ' + (ui.scraperTab === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') +
              '</select>'
            : '<div class="flex flex-wrap gap-1">' +
                tabs.map(function (t) {
                  return '<button type="button" data-act="ts35-scr-tab" data-tab="' + t[0] + '" class="' + (ui.scraperTab === t[0] ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + esc(t[1]) + '</button>';
                }).join('') +
              '</div>') +
        '</div>' +
        '<button type="button" data-act="ts35-tog-scraper" class="bg !py-1 !px-2.5 font-extrabold">&times; Close</button>' +
      '</div>' +
      (ui.ghStatus ? '<div class="px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-slate-800">' + esc(ui.ghStatus) + '</div>' : '') +
      stagedHtml +
      body +
    '</div>';
  }

  function renderThemesAndStylesPanel() {
    ensureDraftsInitialized();
    var ph = isPhone();
    var dayList = getAllDayThemes();
    var nightList = getAllNightThemes();
    var styleList = getAllStylePacks();

    var selDay = findThemeById(ui.draftDayId, 'light');
    var selNight = findThemeById(ui.draftNightId, 'dark');
    var selStyle = findStyleById(ui.draftStyleId);
    var wx = (TELC.FamLocGames && TELC.FamLocGames.getWeather) ? TELC.FamLocGames.getWeather(false) : null;
    var sunHint = (wx && wx.sunrise && wx.sunset) ? ('Bremen ' + wx.sunrise + ' / ' + wx.sunset) : 'Bremen Sunrise/Sunset';

    return '<div class="space-y-3 text-xs">' +
      /* Top Switch Mode & Open-Source Scraper Trigger */
      '<div class="cd space-y-2.5 !border-indigo-200">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<h3 class="text-sm font-extrabold text-slate-900">🎨 Split Day / Night Themes &amp; Open-Source UI Style Studio</h3>' +
            '<p class="text-[11px] text-slate-500">Pick separate Day &amp; Night palettes, choose a UI geometry/font style, or scrape new open-source themes with zero app slowdown.</p>' +
          '</div>' +
          '<button type="button" data-act="ts35-tog-scraper" class="' + (ui.scraperOpen ? 'bd' : 'ba') + ' !py-1.5 !px-3">' +
            (ui.scraperOpen ? '▲ Hide Theme &amp; Style Scraper' : '🌐 + Scrape More Themes &amp; Styles') +
          '</button>' +
        '</div>' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">' +
          '<span class="font-extrabold text-slate-700">🌗 Day &harr; Night Switching Mode:</span>' +
          '<div class="flex flex-wrap gap-1.5">' +
            [['sunset', '🌅 Auto (' + sunHint + ')'], ['auto', '📱 Follow OS Theme'], ['manual', '🖐️ Manual Header Toggle']].map(function (m) {
              var on = (ui.draftSwitchMode === m[0]);
              return '<button type="button" data-act="ts35-set-switch" data-m="' + m[0] + '" class="' + (on ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + esc(m[1]) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +

      renderScraperDrawer() +

      /* 1. UI Design Style & Typography Pack Selector */
      '<div class="cd space-y-2">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-extrabold text-slate-900">📐 1. UI Design Style &amp; Typography Pack (' + styleList.length + ')</span>' +
          (!selStyle.builtin ? '<button type="button" data-act="ts35-del-style" data-id="' + esc(selStyle.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">🗑️ Delete Custom Style</button>' : '') +
        '</div>' +
        (ph
          ? '<select data-ts35-style-sel="1" aria-label="Select UI Style Pack" class="sl v235-mob-sel w-full">' +
              styleList.map(function (sp) {
                return '<option value="' + esc(sp.id) + '" ' + (sp.id === selStyle.id ? 'selected' : '') + '>' + esc(sp.name) + '</option>';
              }).join('') +
            '</select>' +
            '<div class="text-[11px] text-slate-500">' + esc(selStyle.desc) + '</div>'
          : '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' +
              styleList.map(function (sp) {
                var on = (sp.id === selStyle.id);
                return '<button type="button" data-act="ts35-pick-style" data-id="' + esc(sp.id) + '" class="text-left p-2.5 rounded-xl border transition ' +
                  (on ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : 'border-slate-200 bg-white hover:bg-slate-50') + '">' +
                  '<div class="font-extrabold text-slate-900 text-xs">' + esc(sp.name) + '</div>' +
                  '<div class="text-[10px] text-slate-500 mt-0.5 line-clamp-2">' + esc(sp.desc) + '</div>' +
                '</button>';
              }).join('') +
            '</div>') +
      '</div>' +

      /* 2. Side-by-Side Split Day Theme & Night Theme Selectors */
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
        /* Day Shelf */
        '<div class="cd space-y-2">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="font-extrabold text-amber-900">☀️ 2A. Day View Theme (' + dayList.length + ')</span>' +
            (!selDay.builtin ? '<button type="button" data-act="ts35-del-theme" data-id="' + esc(selDay.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">🗑️ Remove</button>' : '<span class="tg bg-amber-100 text-amber-950">Active in Light Mode</span>') +
          '</div>' +
          (ph
            ? '<select data-ts35-day-sel="1" aria-label="Select Day Theme" class="sl v235-mob-sel w-full">' +
                dayList.map(function (t) { return '<option value="' + esc(t.id) + '" ' + (t.id === selDay.id ? 'selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') +
              '</select>' +
              '<div class="text-[11px] text-slate-500">' + esc(selDay.desc || '') + '</div>'
            : '<div class="space-y-1.5 max-h-64 overflow-y-auto pr-0.5">' +
                dayList.map(function (t) {
                  var on = (t.id === selDay.id);
                  return '<button type="button" data-act="ts35-pick-day" data-id="' + esc(t.id) + '" class="w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ' +
                    (on ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : 'border-slate-200 bg-white hover:bg-slate-50') + '">' +
                    '<div class="min-w-0"><div class="font-extrabold text-xs text-slate-900 truncate">' + esc(t.name) + '</div><div class="text-[10px] text-slate-500 truncate">' + esc(t.desc || '') + '</div></div>' +
                    '<div class="flex items-center gap-1 shrink-0">' +
                      [t.bg, t.hdr1, t.pri, t.acc].map(function (c) { return '<span class="w-3.5 h-3.5 rounded-full border border-slate-400/40" style="background:' + esc(c) + '"></span>'; }).join('') +
                    '</div>' +
                  '</button>';
                }).join('') +
              '</div>') +
        '</div>' +

        /* Night Shelf */
        '<div class="cd space-y-2">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="font-extrabold text-indigo-900">🌙 2B. Night View Theme (' + nightList.length + ')</span>' +
            (!selNight.builtin ? '<button type="button" data-act="ts35-del-theme" data-id="' + esc(selNight.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">🗑️ Remove</button>' : '<span class="tg bg-indigo-100 text-indigo-900">Active in Dark Mode</span>') +
          '</div>' +
          (ph
            ? '<select data-ts35-night-sel="1" aria-label="Select Night Theme" class="sl v235-mob-sel w-full">' +
                nightList.map(function (t) { return '<option value="' + esc(t.id) + '" ' + (t.id === selNight.id ? 'selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') +
              '</select>' +
              '<div class="text-[11px] text-slate-500">' + esc(selNight.desc || '') + '</div>'
            : '<div class="space-y-1.5 max-h-64 overflow-y-auto pr-0.5">' +
                nightList.map(function (t) {
                  var on = (t.id === selNight.id);
                  return '<button type="button" data-act="ts35-pick-night" data-id="' + esc(t.id) + '" class="w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ' +
                    (on ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : 'border-slate-200 bg-white hover:bg-slate-50') + '">' +
                    '<div class="min-w-0"><div class="font-extrabold text-xs text-slate-900 truncate">' + esc(t.name) + '</div><div class="text-[10px] text-slate-500 truncate">' + esc(t.desc || '') + '</div></div>' +
                    '<div class="flex items-center gap-1 shrink-0">' +
                      [t.bg, t.cd, t.pri, t.acc].map(function (c) { return '<span class="w-3.5 h-3.5 rounded-full border border-slate-400/40" style="background:' + esc(c) + '"></span>'; }).join('') +
                    '</div>' +
                  '</button>';
                }).join('') +
              '</div>') +
        '</div>' +
      '</div>' +

      renderPcSidebarColorCard(selDay, selNight) +
      renderInteractiveSandboxCard(selDay, selNight, selStyle) +
    '</div>';
  }

  /* =====================================================================
     7. MOUNT IN SETTINGS HUB & HARMONIZE 1-TAP HEADER THEME BUTTON
     ===================================================================== */
  TELC.ThemesStudio = {
    handlesModeBar: true,
    applyVisualTokensToDom: applyVisualTokensToDom,
    getAllDayThemes: getAllDayThemes,
    getAllNightThemes: getAllNightThemes,
    getAllStylePacks: getAllStylePacks
  };

  TELC.SettingsHub = TELC.SettingsHub || {
    panels: {},
    registerPanel: function (id, fn) { if (id && typeof fn === 'function') this.panels[id] = fn; }
  };
  TELC.SettingsHub.registerPanel('theme', renderThemesAndStylesPanel);

  /* Upgrade `v15-toggle-theme` & `set-theme-mode` so 1-tap header Light/Dark activates the user's chosen Day vs. Night themes! */
  var prevHdrToggle = TELC.actions && TELC.actions['v15-toggle-theme'];
  TELC.registerActions({
    'v15-toggle-theme': function () {
      var cur = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var nxt = cur === 'dark' ? 'light' : 'dark';
      try { if (window.localStorage) (TELC.SafeStorage ? TELC.SafeStorage.setItem(THEME_KEY, nxt) : localStorage.setItem(THEME_KEY, nxt)); } catch (e) {}
      if (TELC.state) TELC.state.themeSwitchMode = 'manual';
      ui.draftSwitchMode = 'manual';
      ui.sandboxMode = '';
      if (prevHdrToggle && !TELC.ThemesStudio) prevHdrToggle();
      applyVisualTokensToDom();
      var chosen = nxt === 'dark' ? findThemeById(TELC.state.nightThemeId, 'dark') : findThemeById(TELC.state.dayThemeId, 'light');
      var hdrBtn = document.getElementById('btn-hdr-theme');
      if (hdrBtn) {
        hdrBtn.innerHTML = nxt === 'dark'
          ? ((TELC.icon ? TELC.icon('sun') : '<span>☀️</span>') + '<span id="hdr-theme-lbl">Light</span>')
          : ((TELC.icon ? TELC.icon('moon') : '<span>🌙</span>') + '<span id="hdr-theme-lbl">Dark</span>');
      }
      if (TELC.state && TELC.state.activeTab === 'settings') TELC.renderMain();
      TELC.showToast(nxt === 'dark' ? '🌙 Night View Active' : '☀️ Day View Active', chosen.name, false);
    },
    'ts35-pick-day': function (el) {
      ui.draftDayId = el.getAttribute('data-id') || 'day_standfest';
      ui.sandboxMode = 'light';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    },
    'ts35-pick-night': function (el) {
      ui.draftNightId = el.getAttribute('data-id') || 'night_standfest';
      ui.sandboxMode = 'dark';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    },
    'ts35-pick-style': function (el) {
      ui.draftStyleId = el.getAttribute('data-id') || 'style_standfest';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    },
    'ts35-set-switch': function (el) {
      ui.draftSwitchMode = el.getAttribute('data-m') || 'manual';
      ui.sandboxMode = '';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    },
    'ts35-sbx-mode': function (el) {
      ui.sandboxMode = el.getAttribute('data-m') === 'dark' ? 'dark' : 'light';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    },
    'ts35-tog-live-app': function () {
      ui.livePreviewApp = !ui.livePreviewApp;
      applyVisualTokensToDom();
      TELC.renderMain();
      TELC.showToast(
        ui.livePreviewApp ? '👁️ Whole-App Live Preview ON' : '↩ Live Preview Paused',
        ui.livePreviewApp ? 'Click "✅ Apply & Save Setup" to keep, or "↩ Revert" to restore.' : 'Preview confined to the Sandbox card.',
        false
      );
    },
    'ts35-pick-rail-preset': function (el) {
      ensureDraftsInitialized();
      var m = el.getAttribute('data-mode') === 'night' ? 'night' : 'day';
      var p = el.getAttribute('data-p') || 'stepped_hdr';
      if (m === 'night') { ui.draftRailNightPreset = p; ui.sandboxMode = 'dark'; }
      else { ui.draftRailDayPreset = p; ui.sandboxMode = 'light'; }
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    },
    'ts35-revert': function () {
      var st = TELC.state;
      ui.draftDayId = st.dayThemeId || 'day_standfest';
      ui.draftNightId = st.nightThemeId || 'night_standfest';
      ui.draftStyleId = st.uiStylePackId || 'style_standfest';
      ui.draftSwitchMode = st.themeSwitchMode || 'manual';
      ui.draftRailDayPreset = st.pcRailDayPreset || 'stepped_hdr';
      ui.draftRailDayHex = st.pcRailDayHex || '#2b3558';
      ui.draftRailNightPreset = st.pcRailNightPreset || 'stepped_hdr';
      ui.draftRailNightHex = st.pcRailNightHex || '#18243d';
      ui.sandboxMode = '';
      ui.livePreviewApp = false;
      applyVisualTokensToDom();
      TELC.renderMain();
      TELC.showToast('↩ Reverted Theme & Sidebar Colors', 'Restored your saved appearance settings.', false);
    },
    'ts35-apply-save': function () {
      ensureDraftsInitialized();
      var st = TELC.state;
      st.dayThemeId = ui.draftDayId;
      st.nightThemeId = ui.draftNightId;
      st.uiStylePackId = ui.draftStyleId;
      st.themeSwitchMode = ui.draftSwitchMode;
      st.pcRailDayPreset = ui.draftRailDayPreset || 'stepped_hdr';
      st.pcRailDayHex = normHex(ui.draftRailDayHex) || '#2b3558';
      st.pcRailNightPreset = ui.draftRailNightPreset || 'stepped_hdr';
      st.pcRailNightHex = normHex(ui.draftRailNightHex) || '#18243d';
      if (ui.sandboxMode && st.themeSwitchMode === 'manual') {
        try { if (window.localStorage) (TELC.SafeStorage ? TELC.SafeStorage.setItem(THEME_KEY, ui.sandboxMode) : localStorage.setItem(THEME_KEY, ui.sandboxMode)); } catch (e) {}
      }
      ui.livePreviewApp = false;
      ui.sandboxMode = '';
      applyVisualTokensToDom();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Appearance Setup Saved', 'Day Theme, Night Theme & UI Style Pack applied!', false);
    },
    'ts35-tog-scraper': function () {
      ui.scraperOpen = !ui.scraperOpen;
      TELC.renderMain();
    },
    'ts35-scr-tab': function (el) {
      ui.scraperTab = el.getAttribute('data-tab') || 'catalog';
      TELC.renderMain();
    },
    'ts35-fetch-catalog': function () {
      var sel = document.getElementById('ts35-cat-sel');
      if (sel) ui.catalogPick = sel.value;
      fetchCatalogScheme(ui.catalogPick);
    },
    'ts35-gh-search': function () {
      var qIn = document.getElementById('ts35-gh-q');
      if (qIn) ui.ghQuery = qIn.value;
      searchGithubThemeRepos();
    },
    'ts35-gh-scan': function (el) {
      scanGithubRepoThemeFiles(el.getAttribute('data-repo') || '', el.getAttribute('data-branch') || 'main');
    },
    'ts35-gh-compile-file': function () {
      var fSel = document.getElementById('ts35-gh-file-sel');
      if (fSel && fSel.value) fetchAndCompileRawThemeUrl(fSel.value, '');
    },
    'ts35-fetch-raw-url': function () {
      var uIn = document.getElementById('ts35-paste-url'), nIn = document.getElementById('ts35-paste-name');
      if (uIn) ui.pasteUrl = uIn.value;
      if (nIn) ui.pasteName = nIn.value;
      fetchAndCompileRawThemeUrl(ui.pasteUrl, ui.pasteName);
    },
    'ts35-compile-paste': function () {
      var rIn = document.getElementById('ts35-paste-raw'), nIn = document.getElementById('ts35-paste-name');
      if (rIn) ui.pasteRaw = rIn.value;
      if (nIn) ui.pasteName = nIn.value;
      var compiled = compileOpenSourceThemeText(ui.pasteRaw, ui.pasteName || 'Custom Open-Source Theme', 'Direct Compile');
      if (!compiled) {
        TELC.showToast('Could Not Parse Tokens', 'Paste Base16 YAML (base00..base0F), shadcn CSS (--background / --primary), or VS Code Theme JSON.', false);
        return;
      }
      ui.stagedTheme = compiled;
      ui.ghStatus = '✓ Compiled "' + compiled.name + '"! Save to Day or Night shelf below.';
      TELC.renderMain();
    },
    'ts35-save-staged': function (el) {
      var th = ui.stagedTheme;
      if (!th) return;
      var asMode = el.getAttribute('data-as') || 'auto';
      if (asMode === 'light' || asMode === 'dark') {
        th.mode = asMode;
        th.name = (asMode === 'dark' ? '🌙 ' : '☀️ ') + th.name.replace(/^[☀️🌙]\s*/, '');
      }
      TELC.state.customScrapedThemes = TELC.state.customScrapedThemes || [];
      th.updatedAt = Date.now();
      th.deleted = false;
      TELC.state.customScrapedThemes.unshift(th);
      if (th.mode === 'dark') {
        TELC.state.nightThemeId = th.id;
        ui.draftNightId = th.id;
        ui.sandboxMode = 'dark';
      } else {
        TELC.state.dayThemeId = th.id;
        ui.draftDayId = th.id;
        ui.sandboxMode = 'light';
      }
      ui.stagedTheme = null;
      applyVisualTokensToDom();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🎨 Open-Source Theme Added!', th.name + ' saved with zero runtime overhead.', false);
    },
    'ts35-clear-staged': function () {
      ui.stagedTheme = null;
      TELC.renderMain();
    },
    'ts35-del-theme': function (el) {
      var id = el.getAttribute('data-id') || '';
      (TELC.state.customScrapedThemes || []).forEach(function (t) {
        if (t && t.id === id) { t.deleted = true; t.updatedAt = Date.now(); }
      });
      if (TELC.state.dayThemeId === id) TELC.state.dayThemeId = 'day_standfest';
      if (TELC.state.nightThemeId === id) TELC.state.nightThemeId = 'night_standfest';
      if (ui.draftDayId === id) ui.draftDayId = 'day_standfest';
      if (ui.draftNightId === id) ui.draftNightId = 'night_standfest';
      applyVisualTokensToDom();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🗑️ Theme Removed', 'Removed from custom themes shelf.', false);
    },
    'ts35-save-custom-style': function () {
      var g = function (id) { var e = document.getElementById(id); return e ? e.value : ''; };
      var nm = String(g('ts35-st-name') || '').trim();
      if (!nm) { TELC.showToast('Name Style Pack', 'Enter a short name for your custom UI style pack.', false); return; }
      var rad = g('ts35-st-rad') || '0.9rem';
      var bw = g('ts35-st-bw') || '1px';
      var fnt = g('ts35-st-font') || 'sans';
      var glEl = document.getElementById('ts35-st-glass');
      var glass = Boolean(glEl && glEl.checked);
      var pack = {
        id: 'st_usr_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        builtin: false,
        name: '⭐ ' + nm,
        desc: 'Custom Style (' + rad + ' corners • ' + bw + ' border' + (glass ? ' • Frosted' : '') + ')',
        radCd: rad,
        radSc: rad,
        radBtn: rad,
        bw: bw,
        shd: glass ? '0 10px 24px -8px rgba(15,23,42,0.14)' : '0 1px 3px rgba(15,23,42,0.06)',
        fontUi: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontHead: fnt === 'serif_head' ? "Georgia, Cambria, 'Charter', serif" : (fnt === 'mono_head' ? "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" : 'inherit'),
        numVar: fnt === 'mono_head' ? 'tabular-nums' : 'normal',
        glass: glass,
        updatedAt: Date.now(),
        deleted: false
      };
      TELC.state.customStylePacks = TELC.state.customStylePacks || [];
      TELC.state.customStylePacks.unshift(pack);
      TELC.state.uiStylePackId = pack.id;
      ui.draftStyleId = pack.id;
      ui.stName = '';
      applyVisualTokensToDom();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('📐 Custom UI Style Saved!', pack.name + ' is now active.', false);
    },
    'ts35-del-style': function (el) {
      var id = el.getAttribute('data-id') || '';
      (TELC.state.customStylePacks || []).forEach(function (s) {
        if (s && s.id === id) { s.deleted = true; s.updatedAt = Date.now(); }
      });
      if (TELC.state.uiStylePackId === id) TELC.state.uiStylePackId = 'style_standfest';
      if (ui.draftStyleId === id) ui.draftStyleId = 'style_standfest';
      applyVisualTokensToDom();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🗑️ Style Pack Removed', 'Restored default Standfest geometry.', false);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-ts35-day-sel')) {
      ui.draftDayId = t.value || 'day_standfest';
      ui.sandboxMode = 'light';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    } else if (t.hasAttribute('data-ts35-night-sel')) {
      ui.draftNightId = t.value || 'night_standfest';
      ui.sandboxMode = 'dark';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    } else if (t.hasAttribute('data-ts35-style-sel')) {
      ui.draftStyleId = t.value || 'style_standfest';
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    } else if (t.hasAttribute('data-ts35-scr-tab')) {
      ui.scraperTab = t.value || 'catalog';
      TELC.renderMain();
    } else if (t.hasAttribute('data-ts35-rail-preset')) {
      ensureDraftsInitialized();
      var rm = t.getAttribute('data-ts35-rail-preset');
      if (rm === 'night') { ui.draftRailNightPreset = t.value || 'stepped_hdr'; ui.sandboxMode = 'dark'; }
      else { ui.draftRailDayPreset = t.value || 'stepped_hdr'; ui.sandboxMode = 'light'; }
      if (ui.livePreviewApp) applyVisualTokensToDom();
      TELC.renderMain();
    } else if (t.hasAttribute('data-ts35-rail-color') || t.hasAttribute('data-ts35-rail-hex')) {
      ensureDraftsInitialized();
      var cm = t.getAttribute('data-ts35-rail-color') || t.getAttribute('data-ts35-rail-hex');
      var hx = normHex(t.value);
      if (hx) {
        if (cm === 'night') { ui.draftRailNightHex = hx; ui.draftRailNightPreset = 'custom'; ui.sandboxMode = 'dark'; }
        else { ui.draftRailDayHex = hx; ui.draftRailDayPreset = 'custom'; ui.sandboxMode = 'light'; }
        if (ui.livePreviewApp) applyVisualTokensToDom();
        TELC.renderMain();
      }
    } else if (t.id === 'ts35-cat-sel') {
      ui.catalogPick = t.value;
    }
  });

  if (osMq && osMq.addEventListener) {
    osMq.addEventListener('change', function () {
      if (TELC.state && TELC.state.themeSwitchMode === 'auto') applyVisualTokensToDom();
    });
  }

  /* Re-check Bremen Sunrise/Sunset via TELC.Clock (also runs immediately on phone wake!) */
  function checkSunsetThemeSwitch() {
    if (document.visibilityState === 'hidden') return;
    if (TELC.state && TELC.state.themeSwitchMode === 'sunset' && !ui.livePreviewApp) {
      applyVisualTokensToDom();
    }
  }
  if (TELC.Clock && typeof TELC.Clock.subscribe === 'function') {
    TELC.Clock.subscribe('themes-sunset-check', 300000, checkSunsetThemeSwitch);
  } else {
    setInterval(checkSunsetThemeSwitch, 300000);
  }

  /* Ensure visual tokens re-apply cleanly after Cloud Sync hydration */
  if (typeof TELC.hydrateState === 'function' && !TELC.hydrateState._v237Themes) {
    var prevHydrate35 = TELC.hydrateState;
    var wrapHydrate35 = function () {
      var r = prevHydrate35.apply(TELC, arguments);
      ui.draftDayId = ''; ui.draftNightId = ''; ui.draftStyleId = ''; ui.draftSwitchMode = ''; ui.draftRailDayPreset = ''; ui.draftRailDayHex = ''; ui.draftRailNightPreset = ''; ui.draftRailNightHex = '';
      applyVisualTokensToDom();
      return r;
    };
    wrapHydrate35._v237Themes = true;
    TELC.hydrateState = wrapHydrate35;
  }

  applyVisualTokensToDom();
  setTimeout(applyVisualTokensToDom, 0);
})();
