/* __V230_MP3_DUOTONE_UI__ */
(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    var THEME_KEY = 'telc_theme_v1';
    var htmlEl = document.documentElement;
    var recentSubs = ['roadmap', 'mockexams', 'grammar', 'verbs'];
    var paletteOpen = false, paletteQuery = '', paletteIdx = 0;

    var STUDY_GROUPS = {
      'roadmap': '🎯 Exams & Roadmap',
      'mockexams': '🎯 Exams & Roadmap',
      'vgm': '🎯 Exams & Roadmap',
      'grammar': '⚡ Core Builders',
      'verbs': '⚡ Core Builders',
      'sentbuilder': '⚡ Core Builders',
      'vocab': '⚡ Core Builders',
      'lessons': '✍️ Skills & Repair',
      'cloze': '✍️ Skills & Repair',
      'drills': '✍️ Skills & Repair',
      'write': '✍️ Skills & Repair',
      'oral': '✍️ Skills & Repair',
      'corrections': '✍️ Skills & Repair'
    };

    var PALETTE_ITEMS = [
      { id: 't_cmd', cat: 'Main Section', label: '📅 Daily Command & Flexible Schedule', kw: 'schedule timer blocks today catch back', run: function () { navMain('command'); } },
      { id: 't_fth', cat: 'Main Section', label: '✝️ Faith (ESV Devotional & Study Q&A)', kw: 'bible prayer journal esv scripture', run: function () { navMain('faith'); } },
      { id: 't_std', cat: 'Main Section', label: '🎓 German Study Hub', kw: 'study german hub drills', run: function () { navMain('study'); } },
      { id: 't_ex',  cat: 'Main Section', label: '💪 Exercise & Longevity Tracker', kw: 'workout crosstrainer power tower sleep', run: function () { navMain('exercise'); } },
      { id: 't_fam', cat: 'Main Section', label: '👨‍👩‍👦‍👦 Family & Fatherhood Stewardship', kw: 'wife boys baby highlights memories', run: function () { navMain('family'); } },
      { id: 's_me',  cat: 'Study Module', label: '🏛️ CEFR / telc-Format Mock Exams (A1–B2)', kw: 'mock exam test simulation lesen hoeren schreiben sprechen b1 b2', run: function () { navStudy('mockexams'); } },
      { id: 's_vgm', cat: 'Study Module', label: '📘 Visual Grammar Maps (120 Maps & Workbook)', kw: 'visual maps 120 rules bonus workbook', run: function () { navStudy('vgm'); } },
      { id: 's_gr',  cat: 'Study Module', label: '⚡ Daily AI Grammar Drills (Cases, Articles, Verbs)', kw: 'grammar cases akkusativ dativ genitiv articles', run: function () { navStudy('grammar'); } },
      { id: 's_vb',  cat: 'Study Module', label: '🔥 Verb Mastery & 69 Irregular Verbs', kw: 'verbs conjugation perfekt praeteritum modals irregular 69', run: function () { navStudy('verbs'); } },
      { id: 's_sb',  cat: 'Study Module', label: '🧱 Sentence Builder (Word-Order Mat & 30 Challenges)', kw: 'sentence builder word order mat tekamolo weil obwohl challenges', run: function () { navStudy('sentbuilder'); } },
      { id: 's_vc',  cat: 'Study Module', label: '🎨 A1–B2 Color-Coded Vocabulary (200 Nouns)', kw: 'vocab vocabulary words nouns gender plural 200', run: function () { navStudy('vocab'); } },
      { id: 's_ls',  cat: 'Study Module', label: '🧩 Sprachbausteine Signal Lessons', kw: 'sprachbausteine connectors prepositions signals', run: function () { navStudy('lessons'); } },
      { id: 's_cl',  cat: 'Study Module', label: '🧪 Exam Cloze Simulator', kw: 'cloze gap fill email sprachbausteine', run: function () { navStudy('cloze'); } },
      { id: 's_dr',  cat: 'Study Module', label: '🛠️ 7 Core Repair Cards', kw: 'repair cards syntax collocations false friends', run: function () { navStudy('drills'); } },
      { id: 's_wr',  cat: 'Study Module', label: '✍️ 25-Minute Timed Briefe (Writing)', kw: 'writing briefe letters email leitpunkte complaint', run: function () { navStudy('write'); } },
      { id: 's_spk_ac', cat: 'Speaking Studio', label: '🪜 Speaking Academy (Everyday → Engineering & VDE Fachsprache)', kw: 'speaking academy engineer electrician vde sps fmea standup interview fachsprache', run: function () { TELC.state.speakingSubTab = 'academy'; navStudy('oral'); } },
      { id: 's_spk_cp', cat: 'Speaking Studio', label: '🎙️ Speech Capture Lab & Everyday Speak Library', kw: 'record capture conversation family diarization otter everyday speak monologue', run: function () { TELC.state.speakingSubTab = 'capture'; navStudy('oral'); } },
      { id: 's_or',  cat: 'Study Module', label: '🎙️ Oral Exam Studio (Live Lukas/Julia & Langua)', kw: 'oral speaking teil 1 2 3 stories redemittel', run: function () { navStudy('oral'); } },
      { id: 's_cr',  cat: 'Study Module', label: '🔧 Master Corrections & Active Repair Vault', kw: 'corrections mistakes errors vault redrill', run: function () { navStudy('corrections'); } },
      { id: 's_rm',  cat: 'Study Module', label: '🗺️ 27-Day Roadmap, Mind Maps & Mock Log', kw: 'roadmap calendar phases mind maps mock scores', run: function () { navStudy('roadmap'); } },
      { id: 'a_pal', cat: 'Brand & Theme', label: '🎨 Standfest Color Themes (P1–P4)', kw: 'color theme palette standfest indigo emerald gold cobalt p1 p2 p3 p4', run: function () { navSettings('theme'); } },
      { id: 'a_th',  cat: 'Quick Action', label: '🌗 Toggle Light / Dark Theme', kw: 'dark light mode theme appearance contrast', run: function () { toggleQuickTheme(); } },
      { id: 'a_ai',  cat: 'Settings',     label: '✨ Personal Gemini AI Settings', kw: 'settings gemini api key model ai', run: function () { navSettings('ai'); } },
      { id: 'a_sy',  cat: 'Settings',     label: '☁️ Cross-Device Cloud Sync (GitHub)', kw: 'cloud sync github merge phone pc', run: function () { navSettings('sync'); } },
      { id: 'a_cal', cat: 'Settings',     label: '🗓️ Study Start & Exam Date Calendar', kw: 'calendar start date exam date schedule timeline', run: function () { navSettings('schedule'); } },
      { id: 'a_pw',  cat: 'Faith Wall',   label: '🙏 Prayer & Gratitude Wall (365-Day Faith)', kw: 'prayer gratitude wall answered praise faith', run: function () { navMain('faith'); } },
      /* __V234_MP4_SYNC_AND_CTRLK__ */
      { id: 'gb_open', cat: 'Geistesblitz', label: '💡 Open Geistesblitz Idea & Memory Vault (Ctrl+I)', kw: 'geistesblitz idea spark vault note reminder voice dictate upgrade memory', run: function () { if (TELC.Geistesblitz && TELC.Geistesblitz.open) TELC.Geistesblitz.open(); } },
      { id: 'gb_upg',  cat: 'Geistesblitz', label: '🛠️ Capture App Upgrade Idea in Geistesblitz', kw: 'app upgrade feature bug idea geistesblitz', run: function () { if (TELC.Geistesblitz && TELC.Geistesblitz.open) TELC.Geistesblitz.open('app'); } },
      { id: 'gb_cp',   cat: 'Geistesblitz', label: '📋 Copy All Open App Upgrade Ideas (Markdown)', kw: 'copy export app upgrades markdown geistesblitz', run: function () { if (TELC.Geistesblitz && TELC.Geistesblitz.copyUpgrades) TELC.Geistesblitz.copyUpgrades(); } },
      { id: 'cmd_mds', cat: 'Day Settings', label: '⚙️ Open My Day Settings (Work / Commute / Dienstreise Studio)', kw: 'my day settings fine tune work commute train business trip dienstreise wake sleep', run: function () { TELC.state.myDaySettingsOpen = true; TELC.state.activeTab = 'command'; TELC.state.lastPrimaryTab = 'command'; TELC.saveState(); TELC.renderMain(); } },
      { id: 'cmd_w1',  cat: 'Career Mode',  label: '💻 Apply Standard Work Day (08:00–17:00 + 45m C1/Fach)', kw: 'work standard 08:00 17:00 lunch career preset', run: function () { TELC.state.activeTab = 'command'; TELC.state.dayPresetFilter = 'work'; if (TELC.actions['apply-preset']) TELC.actions['apply-preset']({ getAttribute: function () { return 'work_std'; } }); } },
      { id: 'cmd_w2',  cat: 'Career Mode',  label: '🚆 Apply Train Commute + Site Work (04:30 Train • 90m DE)', kw: 'train commute 04:30 07:00 12:30 16:30 site career preset', run: function () { TELC.state.activeTab = 'command'; TELC.state.dayPresetFilter = 'work'; if (TELC.actions['apply-preset']) TELC.actions['apply-preset']({ getAttribute: function () { return 'work_commute'; } }); } },
      { id: 'cmd_w3',  cat: 'Career Mode',  label: '✈️ Apply Business Trip / Dienstreise (19:30 Family Call)', kw: 'business trip dienstreise hotel overnight sameday travel family call preset', run: function () { TELC.state.activeTab = 'command'; TELC.state.dayPresetFilter = 'work'; if (TELC.actions['apply-preset']) TELC.actions['apply-preset']({ getAttribute: function () { return 'work_trip'; } }); } },
      /* __V236_MP6_CTRLK_PALETTE__ */
      { id: 't_trp',   cat: 'Main Section', label: '🗺️ Trips & Travel — Bremen Explorer (FREE → €€€)', kw: 'trips travel bremen burglesum free outings events monthly family', run: function () { if (TELC.TripsTravel) TELC.TripsTravel.openTab('daily'); else navMain('trips'); } },
      { id: 'trp_gw',  cat: 'Trips & Travel', label: '🚗🚆 Day & Weekend Trip Family-of-5 Budget Planner', kw: 'day trip weekend getaway budget cost car train bremen northern germany', run: function () { if (TELC.TripsTravel) TELC.TripsTravel.openTab('getaways'); else navMain('trips'); } },
      { id: 'bp_std',  cat: 'Faith & Bible', label: '📚 Bible Plans Studio (Morning / 20:00 / Evening, AI & GitHub)', kw: 'bible plans morning evening continuation soap bibleproject podcast github scraper', run: function () { navMain('faith'); if (TELC.BiblePlans && TELC.BiblePlans.openStudio) TELC.BiblePlans.openStudio('slots'); } },
      /* __V239_MP2_HOTH_CTRLK__ */
      { id: 't_hoth',  cat: 'Main Section', label: '🕯️ Habits of the Household — Faith & Family Formation (Alt+6)', kw: 'habits household formation liturgies discipline screentime mealtimes rhythms', run: function () { navMain('household'); } },
      { id: 'hh_lit',  cat: 'Household Habits', label: '🌙 Bedtime Liturgies (Juandré, Divan & Daniel)', kw: 'bedtime liturgies blessing night grace juandre divan daniel', run: function () { if (TELC.HabitsHousehold) TELC.HabitsHousehold.openSection('liturgies'); else navMain('household'); } },
      { id: 'hh_meal', cat: 'Household Habits', label: '🍽️ Meaningful 18:15 Family Mealtimes & Table Spark Spinner', kw: '18:15 dinner table spark questions candle mealtime', run: function () { if (TELC.HabitsHousehold) TELC.HabitsHousehold.openSection('mealtimes'); else navMain('household'); } },
      { id: 'hh_disc', cat: 'Household Habits', label: '🧭 Discipline as Discipleship (4-Step Pause & Shepherd)', kw: 'discipline discipleship pause shepherd correction heart', run: function () { if (TELC.HabitsHousehold) TELC.HabitsHousehold.openSection('discipline'); else navMain('household'); } },
      { id: 'hh_cht',  cat: 'Household Habits', label: '📊 Years Under the Same Roof — Shared-Years Chart (Juandré, Divan & Daniel)', kw: 'years under same roof age chart summers juandre divan daniel psalm 90', run: function () { if (TELC.HabitsHousehold) TELC.HabitsHousehold.openSection('chart'); else navMain('family'); } },
      /* __V237_MP6_CTRLK_PALETTE__ */
      { id: 'set_fe',  cat: 'Settings Hub', label: '👨‍👩‍👦‍👦 Family Enrollment & Smart 30-Day Birthday AI (Hennie, Christelle & Boys)', kw: 'family enrollment birthdays anniversary hennie christelle juandre divan daniel gift countdown', run: function () { navSettings('family_enroll'); } },
      { id: 'set_gc',  cat: 'Settings Hub', label: '📅 Google Calendar Two-Way Family Sync (OAuth 2.0)', kw: 'google calendar sync gmail oauth family appointments birthdays two way', run: function () { navSettings('gcal'); } },
      { id: 'set_ts',  cat: 'Settings Hub', label: '🎨 Split Day/Night Themes, UI Style Packs & Open-Source Scraper', kw: 'day night theme style pack scraper base16 catppuccin nord oled parchment sandbox', run: function () { navSettings('theme'); } },
      { id: 'set_ps',  cat: 'Settings Hub', label: '📲 Mobile Background Push Notifications & Quiet Hours', kw: 'mobile push notifications background lock screen vapid cloudflare worker quiet hours', run: function () { navSettings('push'); } },
      { id: 'set_dl',  cat: 'Settings Hub', label: '📱 Adaptive Device Layout & Phone Bars', kw: 'device layout phone desktop habits bar schedule actions icons', run: function () { navSettings('device_layout'); } },
      /* __V240_MP3_CTRLK_SHORTCUTS__ */
      { id: 'v24_coach', cat: 'AI Teacher', label: '🎓 Open AI Teacher Priority Debrief & Pace Prompt', kw: 'ai teacher pace debrief coach advice critical important catch back modal', run: function () { navMain('command'); if (TELC.v240OpenCoachModal) setTimeout(function () { TELC.v240OpenCoachModal(); }, 40); } },
      { id: 'v24_fmorn', cat: 'Faith Spaces', label: '☀️ Faith: 1. Morning Devotional & S.O.A.P.', kw: 'faith morning devotional soap scripture', run: function () { navMain('faith'); if (TELC.scrollToFaithSection) TELC.scrollToFaithSection('morning'); } },
      { id: 'v24_ffam',  cat: 'Faith Spaces', label: '👨‍👩‍👦‍👦 Faith: 2. 20:00 Family Devotional Space', kw: 'faith 20:00 family devotional boys table', run: function () { navMain('faith'); if (TELC.scrollToFaithSection) TELC.scrollToFaithSection('family'); } },
      { id: 'v24_feve',  cat: 'Faith Spaces', label: '🌙 Faith: 3. Evening Devotional & Night Examen', kw: 'faith evening devotional examen sleep', run: function () { navMain('faith'); if (TELC.scrollToFaithSection) TELC.scrollToFaithSection('evening'); } },
      { id: 'v24_fstu',  cat: 'Family Hub',   label: '🎯 Family: Combined Family & Brothers Activity Studio', kw: 'family activity studio brothers board game outing', run: function () { navMain('family'); if (TELC.actions && TELC.actions['v240-fam-page']) TELC.actions['v240-fam-page']({ getAttribute: function () { return 'studio'; } }); } },
      { id: 'v24_fbdy',  cat: 'Family Hub',   label: '🎉 Family: Milestones, Anniversaries & Birthdays', kw: 'family birthday prep countdown gift plan anniversary', run: function () { navMain('family'); if (TELC.actions && TELC.actions['v240-fam-page']) TELC.actions['v240-fam-page']({ getAttribute: function () { return 'birthdays'; } }); } },
      /* __V241_MP3_VOICE_CTRLK__ */
      { id: 'v241_tts',   cat: 'Audio & Voice', label: '🔊 Hybrid Local-First TTS & Offline Neural Voices', kw: 'hybrid tts offline voice piper onnx lukas julia adpcm audio cache settings', run: function () { navSettings('hybrid_tts'); } },
      { id: 'v241_warm',  cat: 'Audio & Voice', label: '🔄 Pre-Warm Today\'s German & Study Audio Queue', kw: 'prewarm pre-warm audio cache offline tts words in orbit grammar speaking', run: function () { if (TELC.HybridTTS && TELC.HybridTTS.prewarmToday) TELC.HybridTTS.prewarmToday(); else navSettings('hybrid_tts'); } },
      { id: 'v241_async', cat: 'Audio & Voice', label: '☁️ Sync Compressed Audio Cache Across Devices (GitHub)', kw: 'sync audio cache github pack cross device phone pc tts', run: function () { if (TELC.HybridTTS && TELC.HybridTTS.syncGithubAudio) TELC.HybridTTS.syncGithubAudio(); else navSettings('hybrid_tts'); } },
      { id: 'v241_sttsp', cat: 'Audio & Voice', label: '🎙️ Stop Active Hands-Free Voice Dictation', kw: 'stop mic microphone speech to text dictation voice input', run: function () { if (TELC.VoiceInput && TELC.VoiceInput.stop) TELC.VoiceInput.stop(); } }
    ];

    function navMain(tab) {
      TELC.state.lastPrimaryTab = tab;
      TELC.state.activeTab = tab;
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function navStudy(sub) {
      trackRecentSub(sub);
      TELC.state.lastPrimaryTab = 'study';
      TELC.state.activeTab = 'study';
      TELC.state.studySubTab = sub;
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function navSettings(sub) {
      if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
      TELC.state.activeTab = 'settings';
      TELC.state.settingsSubTab = sub;
      TELC.saveState();
      TELC.renderMain();
    }
    function trackRecentSub(sub) {
      if (!sub) return;
      recentSubs = [sub].concat(recentSubs.filter(function (x) { return x !== sub; })).slice(0, 5);
    }

    function toggleQuickTheme() {
      var cur = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var nxt = cur === 'dark' ? 'light' : 'dark';
      try { if (window.localStorage) window.localStorage.setItem(THEME_KEY, nxt); } catch (e) {}
      htmlEl.setAttribute('data-theme', nxt);
      htmlEl.setAttribute('data-theme-pref', nxt);
      syncHeaderButtons();
      if (TELC.state.activeTab === 'settings') TELC.renderMain();
      TELC.showToast(nxt === 'dark' ? '🌙 Dark View Active' : '☀️ Light View Active', 'High-contrast palette applied. Auto mode remains available in ⚙️ Settings.', false);
    }

    function ensureHeaderAndFloatingUi() {
      var ctrls = document.getElementById('hdr-controls');
      var devBtn = document.getElementById('btn-hdr-device');
      if (ctrls && !document.getElementById('btn-hdr-jump')) {
        var jBtn = document.createElement('button');
        jBtn.id = 'btn-hdr-jump';
        jBtn.type = 'button';
        jBtn.setAttribute('data-act', 'v15-open-palette');
        jBtn.className = 'px-2.5 py-2 rounded-xl border border-indigo-400/50 bg-indigo-500/25 hover:bg-indigo-500/40 text-white text-xs font-extrabold transition flex items-center gap-1.5';
        jBtn.title = 'Quick Jump to any Study Module or Section (Ctrl/⌘ + K)';
        jBtn.innerHTML = (TELC.icon ? TELC.icon('search') : '<span>🔍</span>') + '<span id="hdr-jump-lbl">Jump</span>';
        ctrls.insertBefore(jBtn, devBtn || ctrls.lastElementChild);
      }
      if (ctrls && !document.getElementById('btn-hdr-theme')) {
        var tBtn = document.createElement('button');
        tBtn.id = 'btn-hdr-theme';
        tBtn.type = 'button';
        tBtn.setAttribute('data-act', 'v15-toggle-theme');
        tBtn.className = 'px-2.5 py-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-extrabold transition flex items-center gap-1';
        tBtn.title = '1-Tap Switch Light / Dark View';
        ctrls.insertBefore(tBtn, devBtn || ctrls.lastElementChild);
      }
      if (!document.getElementById('v15-top-fab')) {
        var fab = document.createElement('button');
        fab.id = 'v15-top-fab';
        fab.type = 'button';
        fab.setAttribute('data-act', 'v15-scroll-top');
        fab.className = 'bp !rounded-full !py-2 !px-3.5 shadow-xl border border-indigo-400/40';
        fab.title = 'Back to Top';
        fab.innerHTML = '↑ Top';
        document.body.appendChild(fab);
      }
      if (!document.getElementById('v15-palette-modal')) {
        var mod = document.createElement('div');
        mod.id = 'v15-palette-modal';
        mod.className = 'hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-3 sm:p-6 items-start justify-center pt-12 sm:pt-20';
        mod.innerHTML =
          '<div class="cd !p-0 max-w-xl w-full overflow-hidden shadow-2xl !border-indigo-400/50">' +
            '<div class="p-3 border-b border-slate-200 flex items-center gap-2">' +
              '<span class="text-indigo-500 inline-flex">' + (TELC.icon ? TELC.icon('search', 'sf-ico-lg') : '🔍') + '</span>' +
              '<input id="v15-palette-in" type="text" placeholder="Jump to Mock Exams, Verbs, Vocab, Corrections, Theme..." autocomplete="off" class="in !border-0 !shadow-none !text-sm !py-1.5 flex-1" />' +
              '<button type="button" data-act="v15-close-palette" class="bg !py-1 !px-2 !text-[11px]">Esc</button>' +
            '</div>' +
            '<div id="v15-palette-list" class="max-h-80 overflow-y-auto p-2 space-y-1"></div>' +
            '<div class="px-3 py-2 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-[11px] text-slate-500">' +
              '<span><strong>↑↓</strong> Navigate &bull; <strong>Enter</strong> Open</span>' +
              '<span>Shortcut: <strong>Ctrl/⌘ + K</strong></span>' +
            '</div>' +
          '</div>';
        mod.addEventListener('click', function (ev) { if (ev.target === mod) closePalette(); });
        document.body.appendChild(mod);
      }
      syncHeaderButtons();
    }

    function syncHeaderButtons() {
      var tBtn = document.getElementById('btn-hdr-theme');
      if (!tBtn) return;
      var isDark = htmlEl.getAttribute('data-theme') === 'dark';
      tBtn.innerHTML = isDark
        ? ((TELC.icon ? TELC.icon('sun') : '<span>☀️</span>') + '<span id="hdr-theme-lbl">Light</span>')
        : ((TELC.icon ? TELC.icon('moon') : '<span>🌙</span>') + '<span id="hdr-theme-lbl">Dark</span>');
    }

    function getAllPaletteItems() {
      var extras = [];
      var cat = TELC.pluginCatalog || {};
      Object.keys(cat).forEach(function (pid) {
        if (!STUDY_GROUPS[pid]) {
          extras.push({
            id: 'plug_' + pid,
            cat: cat[pid].group || 'Expansion Module',
            label: cat[pid].label || pid,
            kw: (cat[pid].keywords || '') + ' ' + pid,
            run: function () { navStudy(pid); }
          });
        }
      });
      return PALETTE_ITEMS.concat(extras);
    }
    function filteredPaletteItems() {
      var allItems = getAllPaletteItems();
      var q = paletteQuery.trim().toLowerCase();
      if (!q) return allItems;
      return allItems.filter(function (it) {
        return (it.label + ' ' + it.cat + ' ' + it.kw).toLowerCase().indexOf(q) !== -1;
      });
    }

    function renderPaletteList() {
      var box = document.getElementById('v15-palette-list');
      if (!box) return;
      var list = filteredPaletteItems();
      if (paletteIdx >= list.length) paletteIdx = 0;
      if (!list.length) {
        box.innerHTML = '<div class="text-xs text-slate-500 text-center py-6">No matching module found.</div>';
        return;
      }
      box.innerHTML = list.map(function (it, idx) {
        var active = idx === paletteIdx;
        return '<button type="button" data-act="v15-run-palette" data-idx="' + idx + '" class="w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition ' +
          (active ? 'bg-indigo-600 text-white font-extrabold' : 'hover:bg-slate-100 text-slate-800 font-semibold') + '">' +
          '<span class="truncate">' + esc(it.label) + '</span>' +
          '<span class="tg ' + (active ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-600') + ' shrink-0">' + esc(it.cat) + '</span></button>';
      }).join('');
    }

    function openPalette() {
      ensureHeaderAndFloatingUi();
      paletteOpen = true; paletteQuery = ''; paletteIdx = 0;
      var mod = document.getElementById('v15-palette-modal');
      var inp = document.getElementById('v15-palette-in');
      if (mod) { mod.classList.remove('hidden'); mod.classList.add('flex'); }
      renderPaletteList();
      if (inp) { inp.value = ''; setTimeout(function () { inp.focus(); }, 20); }
    }

    function closePalette() {
      paletteOpen = false;
      var mod = document.getElementById('v15-palette-modal');
      if (mod) { mod.classList.add('hidden'); mod.classList.remove('flex'); }
    }

    /* Decorate Study Hub with Categorized Sidebar Headers & Recent-Modules Breadcrumb Bar */
    /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
    function decorateStudyNavigation() {
      ensureHeaderAndFloatingUi();
      if (TELC.state.activeTab !== 'study') return;
      var curSub = TELC.state.studySubTab || 'roadmap';
      trackRecentSub(curSub);
      /* __V2381_MP2_SKIP_LEGACY_CRUMB__ */
      var staleCrumb = document.getElementById('v15-study-crumb');
      if (staleCrumb && staleCrumb.parentNode) staleCrumb.parentNode.removeChild(staleCrumb);
      if (document.getElementById('v2381-study-pulse-bar')) {
        return;
      }

      var subbar = document.getElementById('study-subbar');
      if (subbar) {
        Array.prototype.slice.call(subbar.querySelectorAll('.v15-nav-grp-hdr')).forEach(function (n) {
          if (n.parentNode) n.parentNode.removeChild(n);
        });
        var lastGrp = '';
        Array.prototype.slice.call(subbar.querySelectorAll('button[data-act="study-sub"]')).forEach(function (btn) {
          var sub = btn.getAttribute('data-sub') || '';
          var grp = STUDY_GROUPS[sub] || (TELC.pluginCatalog && TELC.pluginCatalog[sub] && TELC.pluginCatalog[sub].group) || '🧩 Expansion Modules';
          if (grp !== lastGrp) {
            var hdr = document.createElement('div');
            hdr.className = 'v15-nav-grp-hdr';
            hdr.textContent = grp;
            subbar.insertBefore(hdr, btn);
            lastGrp = grp;
          }
        });
      }

      /* Inject 1-tap Recent Modules & Quick-Jump Breadcrumb Strip above #study-workspace */
      var ws = document.getElementById('study-workspace') || subbar;
      if (!ws || !ws.parentNode) return;
      var oldCrumb = document.getElementById('v15-study-crumb');
      if (oldCrumb && oldCrumb.parentNode) oldCrumb.parentNode.removeChild(oldCrumb);

      var labelMap = {};
      if (subbar) {
        Array.prototype.slice.call(subbar.querySelectorAll('button[data-act="study-sub"]')).forEach(function (b) {
          labelMap[b.getAttribute('data-sub')] = b.textContent.trim();
        });
      }
      var curLabel = labelMap[curSub] || curSub;
      var others = recentSubs.filter(function (s) { return s !== curSub && labelMap[s]; }).slice(0, 3);

      var crumb = document.createElement('div');
      crumb.id = 'v15-study-crumb';
      crumb.className = 'cd !py-2 !px-3 flex flex-wrap items-center justify-between gap-2 text-xs';
      crumb.innerHTML =
        '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
          '<span class="text-[11px] font-bold text-slate-500 inline-flex items-center gap-1">' + (TELC.icon ? TELC.icon('study') : '🎓') + '<span>Study Hub</span></span>' +
          '<span class="text-slate-400">/</span>' +
          '<span class="tg bg-indigo-600 text-white !text-xs">' + esc(curLabel) + '</span>' +
          (others.length ? '<span class="text-[11px] font-bold text-slate-400 ml-1 hidden sm:inline">Recent:</span>' : '') +
          others.map(function (s) {
            return '<button type="button" data-act="study-sub" data-sub="' + esc(s) + '" class="bg !py-0.5 !px-2 !text-[11px]">' + esc(labelMap[s]) + '</button>';
          }).join('') +
        '</div>' +
        '<button type="button" data-act="v15-open-palette" class="bg !py-1 !px-2.5 !text-[11px]">' + (TELC.icon ? TELC.icon('search') : '🔍') + '<span>All Modules (Ctrl+K)</span></button>';
      ws.parentNode.insertBefore(crumb, ws);
    }

    TELC.registerActions({
      'v15-toggle-theme': function () { toggleQuickTheme(); },
      'v15-open-palette': function () { openPalette(); },
      'v15-close-palette': function () { closePalette(); },
      'v15-scroll-top': function () { window.scrollTo({ top: 0, behavior: 'smooth' }); },
      'v15-run-palette': function (el) {
        var idx = Number(el.getAttribute('data-idx')) || 0;
        var item = filteredPaletteItems()[idx];
        closePalette();
        if (item && item.run) item.run();
      }
    });

    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'v15-palette-in') {
        paletteQuery = ev.target.value;
        paletteIdx = 0;
        renderPaletteList();
      }
    });

    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'k' || ev.key === 'K')) {
        ev.preventDefault();
        if (paletteOpen) closePalette(); else openPalette();
        return;
      }
      if (!paletteOpen) return;
      var list = filteredPaletteItems();
      if (ev.key === 'Escape') { ev.preventDefault(); closePalette(); }
      else if (ev.key === 'ArrowDown' && list.length) { ev.preventDefault(); paletteIdx = (paletteIdx + 1) % list.length; renderPaletteList(); }
      else if (ev.key === 'ArrowUp' && list.length) { ev.preventDefault(); paletteIdx = (paletteIdx - 1 + list.length) % list.length; renderPaletteList(); }
      else if (ev.key === 'Enter' && list[paletteIdx]) {
        ev.preventDefault();
        var chosen = list[paletteIdx];
        closePalette();
        chosen.run();
      }
    });

    window.addEventListener('scroll', function () {
      var fab = document.getElementById('v15-top-fab');
      if (fab) fab.classList.toggle('is-vis', (window.scrollY || document.documentElement.scrollTop || 0) > 420);
    }, { passive: true });

    /* Hook renderMain & renderStudyStage non-destructively */
    var prevRenderMain = TELC.renderMain;
    TELC.renderMain = function () {
      prevRenderMain();
      try { decorateStudyNavigation(); } catch (err) { console.warn('[v15] nav:', err); }
    };
    var prevRenderStage = TELC.renderStudyStage;
    TELC.renderStudyStage = function () {
      prevRenderStage();
      try { decorateStudyNavigation(); } catch (err) { console.warn('[v15] stage-nav:', err); }
    };

    ensureHeaderAndFloatingUi();
  })();

/* __V233_MP4_AI_TEACHER_TOP_AND_SB__ */
(function pinAiTeacherTopOfSidebar() {
  var TELC = window.TELC;
  if (!TELC) return;

  function hoistAiTeacherInDom() {
    if (!TELC.state || TELC.state.activeTab !== 'study') return;
    var bar = document.getElementById('study-subbar');
    if (bar) {
      var tmBtn = bar.querySelector('[data-act="study-sub"][data-sub="teachermode"]');
      if (tmBtn) {
        var on = (TELC.state.studySubTab === 'teachermode');
        tmBtn.innerHTML = '<span>👩‍🏫 AI Teacher</span>';
        if (on) {
          tmBtn.style.background = 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)';
          tmBtn.style.color = '#ffffff';
          tmBtn.style.borderColor = '#fbbf24';
        } else {
          tmBtn.style.background = '';
          tmBtn.style.color = '';
          tmBtn.style.borderColor = '';
        }
        /* If inside a grouped sidebar container, move AI Teacher above the very first group! */
        var groupWrap = tmBtn.parentNode;
        if (groupWrap && groupWrap !== bar && bar.firstElementChild !== tmBtn) {
          bar.insertBefore(tmBtn, bar.firstElementChild);
          tmBtn.classList.add('w-full', 'mb-1.5', 'justify-between');
        } else if (groupWrap === bar && bar.firstElementChild !== tmBtn) {
          bar.insertBefore(tmBtn, bar.firstElementChild);
        }
      }
    }
  }

  /* Also ensure clicking top/bottom nav "Study" always resets studySubTab to "teachermode" */
  document.addEventListener('click', function (ev) {
    var navBtn = ev.target && ev.target.closest ? ev.target.closest('[data-act="nav"][data-tab="study"]') : null;
    if (navBtn && TELC.state) {
      TELC.state.studySubTab = 'teachermode';
    }
  }, true);

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v233PinTm) {
    var origRM = TELC.renderMain;
    var wrapRM = function () { origRM.apply(TELC, arguments); hoistAiTeacherInDom(); };
    wrapRM._v233PinTm = true;
    TELC.renderMain = wrapRM;
  }
  if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v233PinTm) {
    var origRS = TELC.renderStudyStage;
    var wrapRS = function () { origRS.apply(TELC, arguments); hoistAiTeacherInDom(); };
    wrapRS._v233PinTm = true;
    TELC.renderStudyStage = wrapRS;
  }
  setTimeout(hoistAiTeacherInDom, 60);
})();
