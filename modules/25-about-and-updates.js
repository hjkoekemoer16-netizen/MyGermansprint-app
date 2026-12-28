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
  var APP_VERSION = 'v23.6.0';
  var APP_BUILD_LABEL = 'Modular PWA (v23.6.0 — 3-Slot Bible Plans + S.O.A.P. + BibleProject + English TTS, Time-Aware Family Accept/Reject AI, Habits of the Household & Trips & Travel)';

  function getLoadedCounts() {
    var modCount = document.querySelectorAll('script[data-module]').length;
    var packCount = TELC.packManifest ? Object.keys(TELC.packManifest).length : 0;
    return { mods: modCount, packs: packCount };
  }

  /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
  function isPhone25() {
    return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
  }

  function convertSettingsSubnavToPhoneDropdown(html, activeSub) {
    if (!isPhone25()) return html;
    var canonical = [
      ['ai', '✨ AI & Drive Vault'],
      ['sync', '☁️ Cloud Sync (GitHub)'],
      ['hosting', '📲 App Installer & Offline Kit'],
      ['goal', '🎯 Exam & C1 Goal'],
      ['theme', '🎨 Theme & Brand'],
      ['family_loc', '🏡 Location & Board Games'],
      ['audio', '🔔 Audio & Alerts'],
      ['schedule', '🗓️ Study & Exam Calendar'],
      ['backup', '💾 Backup, Cartridges & Telemetry'],
      ['about', 'ℹ️ About & Version (' + APP_VERSION + ')']
    ];
    var seen = {};
    canonical.forEach(function (c) { seen[c[0]] = 1; });
    var btnRe = /data-act="set-sub"[^>]*data-sub="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g, bm;
    while ((bm = btnRe.exec(html)) !== null) {
      var sid = bm[1], lbl = bm[2].replace(/<[^>]+>/g, '').replace(/&larr;|←/g, '').trim();
      if (sid && !seen[sid] && lbl) {
        seen[sid] = 1;
        canonical.push([sid, lbl]);
      }
    }
    var selCard = '<div class="cd !p-2.5 flex items-center gap-2">' +
      '<span class="text-[11px] font-extrabold uppercase text-slate-500 shrink-0">Section:</span>' +
      '<select data-v235-set-sel="1" aria-label="Select Settings Section" class="sl v235-mob-sel flex-1 min-w-0">' +
        canonical.map(function (c) {
          return '<option value="' + esc(c[0]) + '" ' + (c[0] === activeSub ? 'selected' : '') + '>' + esc(c[1]) + '</option>';
        }).join('') +
      '</select></div>';
    return html.replace(
      /<div class="flex flex-wrap[^"]*">(?:(?!<\/div>)[\s\S])*?data-act="set-sub"(?:(?!<\/div>)[\s\S])*?<\/div>/,
      selCard
    );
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

    if (sub === 'about') {
      var topSettingsHdr = '<div class="bg-slate-900 text-white rounded-2xl p-3.5 flex justify-between items-center mb-2.5"><h2 class="text-base font-extrabold">⚙️ Standfest Settings</h2><button type="button" data-act="toggle-settings" class="bg !bg-slate-800 !text-white !border-slate-700">&larr; Back</button></div>';
      return topSettingsHdr + renderForceUpdateCard(false) + convertSettingsSubnavToPhoneDropdown(renderAboutPanel(), sub);
    }
    return renderForceUpdateCard(true) + convertSettingsSubnavToPhoneDropdown(html, sub);
  };

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.hasAttribute('data-v235-set-sel')) {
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

  TELC.registerActions({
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
