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

  var APP_VERSION = 'v22.0.0';
  var APP_BUILD_LABEL = 'Modular PWA (v22.0.0 — Dynamic Study/Exam Calendar, 365-Day Life Mode & Faith Prayer/Gratitude Wall)';

  function getLoadedCounts() {
    var modCount = document.querySelectorAll('script[data-module]').length;
    var packCount = TELC.packManifest ? Object.keys(TELC.packManifest).length : 0;
    return { mods: modCount, packs: packCount };
  }

  function renderForceUpdateCard(compact) {
    var counts = getLoadedCounts();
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
            '<h3 class="text-base font-extrabold text-slate-900">ℹ️ About TELC General Sprint &amp; Life Command Center</h3>' +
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
      return renderForceUpdateCard(false) + renderAboutPanel();
    }
    return renderForceUpdateCard(true) + html;
  };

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
