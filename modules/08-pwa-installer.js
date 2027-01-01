(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    var SW_SOURCE = "/* =====================================================================\n   Standfest — Faith, Family & German Hub \u2014 Offline-First Service Worker\n   Version: v14.0.0 (CEFR A1-B2 Mock Exam Center, Strict AI Examiner & AI Exam Generator)\n   ===================================================================== */\nconst CACHE_NAME = 'telc-sprint-pwa-v22.0.0-20261223-212711';\nconst APP_SHELL = [\"./\", \"./index.html\", \"./manifest.webmanifest\", \"./icon-180.png\", \"./icon-192.png\", \"./icon-512.png\", \"./vendor/tailwindcss.js\", \"./packs/cefr-mock-exams.pack.js\", \"./packs/core.pack.js\", \"./packs/grammar-vocab.pack.js\", \"./packs/sentences.pack.js\", \"./packs/verbs.pack.js\", \"./packs/visual-maps-120.pack.js\", \"./modules/01-kernel.js\", \"./modules/02-v17-plugin-bridge.js\", \"./modules/03-app-views.js\", \"./modules/04-pass2-plugins.js\", \"./modules/05-pass3-sentence-builder.js\", \"./modules/06-personal-gemini-api.js\", \"./modules/07-adaptive-device-ui.js\", \"./modules/08-pwa-installer.js\", \"./modules/09-cloud-sync.js\", \"./modules/10-notifications-and-breaks.js\", \"./modules/11-pass4-visual-maps.js\", \"./modules/12-schedule-anchor-v10.js\", \"./modules/13-completed-top-and-sync-v11.js\", \"./modules/14-refresh-perf-v12.js\", \"./modules/15-theme-toggle-v13.js\", \"./modules/16-mock-exams-engine-v14.js\", \"./modules/17-mock-exams-ai-grader-v14.js\", \"./modules/18-mock-exams-generator-v14.js\", \"./modules/19-modern-nav-v15.js\", \"./modules/98-v17-security-and-quota.js\", \"./modules/99-boot-scheduler.js\"];\nconst RUNTIME_CDN_HOSTS = ['cdn.tailwindcss.com'];\n\nself.addEventListener('install', (event) => {\n  event.waitUntil(\n    caches.open(CACHE_NAME).then(async (cache) => {\n      for (const asset of APP_SHELL) {\n        try {\n          await cache.add(new Request(asset, { cache: 'reload' }));\n        } catch (err) {}\n      }\n      try {\n        const twReq = new Request('https://cdn.tailwindcss.com', { mode: 'no-cors' });\n        const twRes = await fetch(twReq);\n        if (twRes) await cache.put('https://cdn.tailwindcss.com', twRes);\n      } catch (err) {}\n    }).then(() => self.skipWaiting())\n  );\n});\n\nself.addEventListener('activate', (event) => {\n  event.waitUntil(\n    caches.keys().then((keys) =>\n      Promise.all(\n        keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : Promise.resolve()))\n      )\n    ).then(() => self.clients.claim())\n  );\n});\n\nself.addEventListener('message', (event) => {\n  if (event.data && event.data.type === 'SKIP_WAITING') {\n    self.skipWaiting();\n  }\n});\n\nself.addEventListener('notificationclick', (event) => {\n  event.notification.close();\n  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './index.html';\n  event.waitUntil(\n    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {\n      for (const client of clientList) {\n        if ('focus' in client) {\n          client.focus();\n          if (event.notification && event.notification.data && event.notification.data.tab && 'postMessage' in client) {\n            client.postMessage({ type: 'NAV_TAB', tab: event.notification.data.tab });\n          }\n          return;\n        }\n      }\n      if (self.clients.openWindow) {\n        return self.clients.openWindow(targetUrl);\n      }\n    })\n  );\n});\n\nself.addEventListener('fetch', (event) => {\n  const req = event.request;\n  if (req.method !== 'GET') return;\n\n  let url;\n  try { url = new URL(req.url); } catch (e) { return; }\n\n  if (url.hostname.includes('generativelanguage.googleapis.com') || url.hostname.includes('api.github.com')) {\n    return;\n  }\n\n  if (req.mode === 'navigate') {\n    event.respondWith(\n      caches.open(CACHE_NAME).then(async (cache) => {\n        const cached =\n          (await cache.match('./index.html')) ||\n          (await cache.match(req)) ||\n          (await cache.match('./'));\n\n        const scheduleBackgroundUpdate = () => {\n          setTimeout(() => {\n            fetch(req, { cache: 'no-cache' })\n              .then(async (netRes) => {\n                if (netRes && netRes.status === 200) {\n                  const netClone = netRes.clone();\n                  const prevLen = cached ? (cached.headers.get('content-length') || '') : '';\n                  const prevEtag = cached ? (cached.headers.get('etag') || '') : '';\n                  const nextLen = netRes.headers.get('content-length') || '';\n                  const nextEtag = netRes.headers.get('etag') || '';\n                  await cache.put('./index.html', netClone);\n                  const changed = (prevLen && nextLen && prevLen !== nextLen) || (prevEtag && nextEtag && prevEtag !== nextEtag);\n                  if (cached && changed) {\n                    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });\n                    for (const c of clients) {\n                      c.postMessage({ type: 'APP_UPDATED' });\n                    }\n                  }\n                }\n              })\n              .catch(() => {});\n          }, 1800);\n        };\n\n        if (cached) {\n          event.waitUntil(new Promise((resolve) => {\n            scheduleBackgroundUpdate();\n            resolve();\n          }));\n          return cached;\n        }\n        return fetch(req, { cache: 'no-cache' });\n      })\n    );\n    return;\n  }\n\n  if (url.origin === self.location.origin || RUNTIME_CDN_HOSTS.includes(url.hostname)) {\n    event.respondWith(\n      caches.open(CACHE_NAME).then(async (cache) => {\n        const cached = await cache.match(req) || (RUNTIME_CDN_HOSTS.includes(url.hostname) ? await cache.match('https://cdn.tailwindcss.com') : null);\n        const fetchPromise = fetch(req)\n          .then((netRes) => {\n            if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {\n              cache.put(req, netRes.clone());\n            }\n            return netRes;\n          })\n          .catch(() => cached);\n        return cached || fetchPromise;\n      })\n    );\n  }\n});\n";
    var MANIFEST_TEMPLATE = {
  "id": "./index.html",
  "name": "Standfest — Faith, Family & German Hub",
  "short_name": "Standfest",
  "description": "27-Day telc Deutsch A2-B1 / B2 Sabbatical & Family Command Center with Offline Rule Grader, ESV Study, Verb Mastery, Sentence Builder & Vocab.",
  "start_url": "./index.html",
  "scope": "./",
  "display": "standalone",
  "orientation": "any",
  "background_color": "#0f172a",
  "theme_color": "#0f172a",
  "categories": [
    "education",
    "productivity",
    "lifestyle"
  ],
  "icons": [
    {
      "src": "./icon-180.png",
      "sizes": "180x180",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "./icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "./icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
};

    var pwa = TELC.pwa = {
      deferredPrompt: null,
      isStandalone: false,
      swRegistered: false,
      swUpdateReady: false,
      swReg: null,
      protocol: window.location.protocol || 'file:',
      isSecureHost: false,
      detectedTab: 'desktop',
      activeTab: null,
      icons: {},
      modalOpen: false
    };

    /* 1. Detect Environment, OS/Browser & Standalone State */
    function detectEnvironment() {
      var ua = navigator.userAgent || '';
      var plat = navigator.platform || '';
      var isIOS = /iPhone|iPad|iPod/i.test(ua) || (plat === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
      var isAndroid = /Android/i.test(ua);
      var isMac = /Macintosh|Mac OS X/i.test(ua) && !isIOS;
      var isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|Edg|EdgiOS|FxiOS|OPR|Brave/i.test(ua);
      var isInAppWebView = isIOS && !/Safari/i.test(ua);

      var standalone = Boolean(
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) ||
        window.navigator.standalone === true
      );
      pwa.isStandalone = standalone;
      document.documentElement.setAttribute('data-standalone', standalone ? 'true' : 'false');

      var host = window.location.hostname || '';
      pwa.protocol = window.location.protocol || 'file:';
      pwa.isSecureHost = (pwa.protocol === 'https:' || host === 'localhost' || host === '127.0.0.1');

      if (pwa.protocol === 'file:') {
        pwa.detectedTab = isIOS ? 'ios' : isAndroid ? 'android' : 'hosting';
      } else if (isIOS) {
        pwa.detectedTab = 'ios';
      } else if (isAndroid) {
        pwa.detectedTab = 'android';
      } else if (isMac && isSafari) {
        pwa.detectedTab = 'macos';
      } else {
        pwa.detectedTab = 'desktop';
      }
      if (!pwa.activeTab) pwa.activeTab = pwa.detectedTab;

      pwa.envInfo = {
        isIOS: isIOS,
        isAndroid: isAndroid,
        isMac: isMac,
        isSafari: isSafari,
        isInAppWebView: isInAppWebView
      };
    }

    /* 2. Crisp Canvas PNG App Icon Generator (Safe-Zone Maskable 180 / 192 / 512) */
    function renderAppIconDataUrl(size) {
      try {
        var cv = document.createElement('canvas');
        cv.width = size;
        cv.height = size;
        var ctx = cv.getContext('2d');
        if (!ctx) return '';

        /* Full-bleed dark slate background so Android maskable crops have zero white letterboxing */
        var grad = ctx.createLinearGradient(0, 0, size, size);
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(0.55, '#1e1b4b');
        grad.addColorStop(1, '#0f172a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        /* Safe-zone inner card (center 76% box) */
        var pad = Math.round(size * 0.12);
        var box = size - pad * 2;
        var r = Math.round(size * 0.16);

        ctx.beginPath();
        ctx.moveTo(pad + r, pad);
        ctx.arcTo(pad + box, pad, pad + box, pad + box, r);
        ctx.arcTo(pad + box, pad + box, pad, pad + box, r);
        ctx.arcTo(pad, pad + box, pad, pad, r);
        ctx.arcTo(pad, pad, pad + box, pad, r);
        ctx.closePath();

        var innerGrad = ctx.createLinearGradient(pad, pad, pad + box, pad + box);
        innerGrad.addColorStop(0, 'rgba(79, 70, 229, 0.32)');
        innerGrad.addColorStop(1, 'rgba(16, 185, 129, 0.18)');
        ctx.fillStyle = innerGrad;
        ctx.fill();
        ctx.lineWidth = Math.max(2, Math.round(size * 0.022));
        ctx.strokeStyle = '#6366f1';
        ctx.stroke();

        /* Top gold accent bar (German sprint nod) */
        var barW = Math.round(box * 0.44);
        var barH = Math.max(3, Math.round(size * 0.028));
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(Math.round((size - barW) / 2), Math.round(pad + box * 0.15), barW, barH);

        /* Main "TELC" wordmark */
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 ' + Math.round(size * 0.23) + 'px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('TELC', size / 2, Math.round(size * 0.46));

        /* Emerald B1·B2 pill */
        var pillW = Math.round(box * 0.66);
        var pillH = Math.round(size * 0.15);
        var pillX = Math.round((size - pillW) / 2);
        var pillY = Math.round(size * 0.63);
        var pr = Math.round(pillH / 2);
        ctx.beginPath();
        ctx.moveTo(pillX + pr, pillY);
        ctx.arcTo(pillX + pillW, pillY, pillX + pillW, pillY + pillH, pr);
        ctx.arcTo(pillX + pillW, pillY + pillH, pillX, pillY + pillH, pr);
        ctx.arcTo(pillX, pillY + pillH, pillX, pillY, pr);
        ctx.arcTo(pillX, pillY, pillX + pillW, pillY, pr);
        ctx.closePath();
        ctx.fillStyle = '#10b981';
        ctx.fill();

        ctx.fillStyle = '#052e16';
        ctx.font = '800 ' + Math.round(size * 0.088) + 'px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('B1 · B2 SPRINT', size / 2, Math.round(pillY + pillH * 0.53));

        return cv.toDataURL('image/png');
      } catch (e) {
        return '';
      }
    }

    function initIconsAndFallbackManifest() {
      pwa.icons['180'] = renderAppIconDataUrl(180);
      pwa.icons['192'] = renderAppIconDataUrl(192);
      pwa.icons['512'] = renderAppIconDataUrl(512);

      var fav = document.getElementById('pwa-favicon-link');
      var appIcon = document.getElementById('pwa-apple-icon-link');
      var manLink = document.getElementById('pwa-manifest-link');

      if (!pwa.isSecureHost) {
        /* Single-file local mode: attach generated PNG data URLs & dynamic manifest blob so zero 404s occur */
        if (fav && pwa.icons['192']) fav.href = pwa.icons['192'];
        if (appIcon && pwa.icons['180']) appIcon.href = pwa.icons['180'];
        if (manLink && pwa.icons['192'] && pwa.icons['512']) {
          try {
            var inlineMan = JSON.parse(JSON.stringify(MANIFEST_TEMPLATE));
            inlineMan.start_url = window.location.href.split('#')[0];
            inlineMan.icons = [
              { src: pwa.icons['180'], sizes: '180x180', type: 'image/png', purpose: 'any' },
              { src: pwa.icons['192'], sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
              { src: pwa.icons['512'], sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
            ];
            var blob = new Blob([JSON.stringify(inlineMan)], { type: 'application/manifest+json' });
            manLink.href = URL.createObjectURL(blob);
          } catch (e) {}
        }
      } else {
        /* Secure HTTPS/localhost: verify if ./manifest.webmanifest exists; fall back to inline icons if hosted as a single HTML file */
        fetch('./manifest.webmanifest', { method: 'HEAD', cache: 'no-cache' }).then(function (r) {
          if (!r.ok) throw new Error('No external manifest');
        }).catch(function () {
          if (fav && pwa.icons['192']) fav.href = pwa.icons['192'];
          if (appIcon && pwa.icons['180']) appIcon.href = pwa.icons['180'];
          if (manLink && pwa.icons['192'] && pwa.icons['512']) {
            try {
              var singleHostMan = JSON.parse(JSON.stringify(MANIFEST_TEMPLATE));
              singleHostMan.start_url = window.location.pathname || './';
              singleHostMan.icons = [
                { src: pwa.icons['180'], sizes: '180x180', type: 'image/png', purpose: 'any' },
                { src: pwa.icons['192'], sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
                { src: pwa.icons['512'], sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
              ];
              var b = new Blob([JSON.stringify(singleHostMan)], { type: 'application/manifest+json' });
              manLink.href = URL.createObjectURL(b);
            } catch (e) {}
          }
        });
      }
    }

    /* 3. Sync Header Install Button & Pulsing Ready Dot */
    function syncInstallUi() {
      detectEnvironment();
      var dot = document.getElementById('hdr-install-dot');
      var btn = document.getElementById('btn-hdr-install');
      if (dot) {
        if (pwa.deferredPrompt && !pwa.isStandalone) dot.classList.remove('hidden');
        else dot.classList.add('hidden');
      }
      if (btn) {
        btn.title = pwa.deferredPrompt
          ? '1-Click App Install Ready! Click to install on your device'
          : 'Install App on Phone or Computer (Guides & Offline PWA Kit)';
      }
      if (pwa.modalOpen) renderInstallModal();
    }

    /* 4. Capture Native beforeinstallprompt & appinstalled Events */
    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      pwa.deferredPrompt = ev;
      syncInstallUi();
      if (TELC.state.activeTab === 'settings') TELC.renderMain();
    });

    window.addEventListener('appinstalled', function () {
      pwa.deferredPrompt = null;
      pwa.isStandalone = true;
      document.documentElement.setAttribute('data-standalone', 'true');
      syncInstallUi();
      closeInstallModal();
      TELC.showToast('App Installed!', 'TELC Sprint Command Center is now installed on your device.', false);
      if (TELC.state.activeTab === 'settings') TELC.renderMain();
    });

    if (window.matchMedia) {
      try {
        window.matchMedia('(display-mode: standalone)').addEventListener('change', function () {
          syncInstallUi();
        });
      } catch (e) {}
    }

    /* 5. Automatic Service Worker Registration on HTTPS / localhost */
    var _lastVisSwCheck = 0;
    function registerServiceWorker() {
      if (!pwa.isSecureHost || !('serviceWorker' in navigator)) return;
      navigator.serviceWorker.register('./sw.js?v=v24.6.0', { scope: './', updateViaCache: 'none' }).then(function (reg) {
        pwa.swRegistered = true;
        pwa.swReg = reg;
        try { reg.update(); } catch (e) {}
        if (reg.waiting) {
          pwa.swUpdateReady = true;
          try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
        }
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible' && Date.now() - _lastVisSwCheck > 30000) {
            _lastVisSwCheck = Date.now();
            try { reg.update(); } catch (e) {}
          }
        });
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              pwa.swUpdateReady = true;
              try { nw.postMessage({ type: 'SKIP_WAITING' }); } catch (e) {}
              syncInstallUi();
            }
          });
        });
        syncInstallUi();
      }).catch(function () {
        /* Running as a single hosted HTML file without sw.js uploaded yet — handled cleanly in modal */
        pwa.swRegistered = false;
      });
    }

    window.addEventListener('load', registerServiceWorker);

    /* 6. Download Helpers for Clean PWA Hosting Files Right From the Webpage */
    function triggerBlobDownload(filename, blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 400);
    }

    function dataUrlToBlob(dataUrl) {
      var parts = dataUrl.split(',');
      var mime = (parts[0].match(/:(.*?);/) || [null, 'image/png'])[1];
      var bin = atob(parts[1] || '');
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: mime });
    }

    function buildCleanIndexHtmlSnapshot() {
      var clone = document.documentElement.cloneNode(true);
      clone.removeAttribute('data-device');
      clone.removeAttribute('data-pointer');
      clone.removeAttribute('data-kb');
      clone.removeAttribute('data-dock');
      clone.removeAttribute('data-standalone');
      clone.removeAttribute('style');

      var resetMap = {
        'app-main': '<div class="cd text-sm text-slate-600">Booting Micro-Kernel Command Center...</div>',
        'top-nav': '',
        'bottom-nav': '',
        'day-select': '',
        'toast-container': '',
        'pwa-install-dialog': ''
      };
      Object.keys(resetMap).forEach(function (id) {
        var el = clone.querySelector('#' + id);
        if (el) el.innerHTML = resetMap[id];
      });

      var modal = clone.querySelector('#pwa-install-modal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
      var errB = clone.querySelector('#err-banner');
      if (errB) {
        errB.style.display = 'none';
        errB.textContent = '';
      }
      var man = clone.querySelector('#pwa-manifest-link');
      if (man) man.setAttribute('href', './manifest.webmanifest');
      var fav = clone.querySelector('#pwa-favicon-link');
      if (fav) fav.setAttribute('href', './icon-192.png');
      var apl = clone.querySelector('#pwa-apple-icon-link');
      if (apl) apl.setAttribute('href', './icon-180.png');

      return '<!DOCTYPE html>\n' + clone.outerHTML;
    }

    function downloadSinglePwaAsset(kind) {
      if (kind === 'manifest') {
        triggerBlobDownload('manifest.webmanifest', new Blob([JSON.stringify(MANIFEST_TEMPLATE, null, 2)], { type: 'application/manifest+json' }));
      } else if (kind === 'sw') {
        triggerBlobDownload('sw.js', new Blob([SW_SOURCE], { type: 'application/javascript' }));
      } else if (kind === 'index') {
        triggerBlobDownload('index.html', new Blob([buildCleanIndexHtmlSnapshot()], { type: 'text/html;charset=utf-8' }));
      } else if (kind === 'icon-180' && pwa.icons['180']) {
        triggerBlobDownload('icon-180.png', dataUrlToBlob(pwa.icons['180']));
      } else if (kind === 'icon-192' && pwa.icons['192']) {
        triggerBlobDownload('icon-192.png', dataUrlToBlob(pwa.icons['192']));
      } else if (kind === 'icon-512' && pwa.icons['512']) {
        triggerBlobDownload('icon-512.png', dataUrlToBlob(pwa.icons['512']));
      }
    }

    function downloadAllPwaAssets() {
      var queue = ['index', 'manifest', 'sw', 'icon-180', 'icon-192', 'icon-512'];
      queue.forEach(function (k, idx) {
        setTimeout(function () { downloadSinglePwaAsset(k); }, idx * 260);
      });
      TELC.showToast('Downloading 6 PWA Hosting Files', 'Allow multiple file downloads if your browser asks — put all 6 files in one folder!', false);
    }

    /* 7. Render Smart In-Page Installer Modal */
    function getStatusBadgeHtml() {
      if (pwa.isStandalone) {
        return '<span class="tg bg-emerald-100 text-emerald-900 border border-emerald-300">✓ Installed Standalone App</span>';
      }
      if (pwa.deferredPrompt) {
        return '<span class="tg bg-emerald-500 text-white">⚡ 1-Click Native Install Ready</span>';
      }
      if (pwa.protocol === 'file:') {
        return '<span class="tg bg-amber-100 text-amber-950 border border-amber-300">📂 Local File Mode (file://)</span>';
      }
      if (pwa.isSecureHost && pwa.swRegistered) {
        return '<span class="tg bg-indigo-100 text-indigo-900 border border-indigo-200">🌐 HTTPS + Offline Cache Active</span>';
      }
      return '<span class="tg bg-slate-100 text-slate-700 border border-slate-200">🌐 Browser Tab Mode</span>';
    }

    function renderTabGuideHtml(tab) {
      if (tab === 'ios') {
        var nonSafariWarn = (pwa.envInfo && pwa.envInfo.isIOS && !pwa.envInfo.isSafari)
          ? '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 font-semibold">⚠️ You appear to be in a non-Safari or in-app browser on iOS. For the most reliable full-screen installation, copy this URL and open it directly in <strong>Safari</strong>.</div>'
          : '';
        return '<div class="space-y-2.5">' +
          nonSafariWarn +
          (pwa.protocol === 'file:' ? '<div class="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950"><strong>First Step for iPhone/iPad:</strong> iOS cannot install a local <code>.html</code> attachment from the Files app onto the Home Screen. Host your PWA folder on a free private HTTPS link first (see the <strong>🌐 Host / Offline Files</strong> tab — takes ~60 seconds on Netlify Drop), then open that link in Safari.</div>' : '') +
          '<h4 class="text-sm font-extrabold text-slate-900">📱 Install on iPhone or iPad (Safari)</h4>' +
          '<ol class="space-y-2 text-xs text-slate-700 list-decimal pl-4">' +
            '<li>Open your hosted <code>https://</code> app URL in <strong>Safari</strong> on your iPhone or iPad.</li>' +
            '<li>Tap the <strong>Share</strong> button (<span class="px-1.5 py-0.5 rounded bg-slate-100 border font-bold">⬆️</span> square with an upward arrow in the Safari toolbar — or tap <strong>•••</strong> first on compact iOS 26 toolbars).</li>' +
            '<li>Scroll down the Share sheet and tap <strong>Add to Home Screen</strong> <em>(Zum Home-Bildschirm)</em>. If you do not see it, scroll to the bottom and tap <strong>Edit Actions</strong> to enable it.</li>' +
            '<li>Ensure <strong>Open as Web App</strong> is switched <strong>ON</strong> (if shown), keep the name <strong>TELC Sprint</strong>, and tap <strong>Add</strong> in the top-right corner.</li>' +
            '<li>Launch <strong>TELC Sprint</strong> from your Home Screen — it opens full-screen without Safari address bars, with safe-area padding for your bottom thumb bar!</li>' +
          '</ol>' +
        '</div>';
      }

      if (tab === 'android') {
        return '<div class="space-y-2.5">' +
          (pwa.protocol === 'file:' ? '<div class="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950"><strong>First Step for Android:</strong> Android Chrome requires an <code>https://</code> link to package an app into your App Drawer. Switch to the <strong>🌐 Host / Offline Files</strong> tab to deploy your 6 files to a free HTTPS link in ~60 seconds, then open that link in Chrome.</div>' : '') +
          '<h4 class="text-sm font-extrabold text-slate-900">🤖 Install on Android Phone or Tablet (Chrome / Edge)</h4>' +
          '<ol class="space-y-2 text-xs text-slate-700 list-decimal pl-4">' +
            '<li>Open your hosted <code>https://</code> app URL in <strong>Google Chrome</strong> (or Microsoft Edge).</li>' +
            '<li>Tap the green <strong>📲 Install App Now (1-Click)</strong> button above whenever shown, then confirm <strong>Install</strong>.</li>' +
            '<li><strong>Manual Menu Option:</strong> If no popup appears automatically, tap Chrome&rsquo;s <strong>⋮ (three-dot menu)</strong> in the top-right corner &rarr; tap <strong>Add to Home screen</strong> &rarr; choose <strong>Install</strong>.</li>' +
            '<li>Open <strong>TELC Sprint</strong> from your Home Screen or Android App Drawer for a full-screen standalone app with offline caching.</li>' +
          '</ol>' +
        '</div>';
      }

      if (tab === 'macos') {
        return '<div class="space-y-2.5">' +
          '<h4 class="text-sm font-extrabold text-slate-900">🍎 Install on Mac with Safari (macOS Sonoma or Newer)</h4>' +
          '<ol class="space-y-2 text-xs text-slate-700 list-decimal pl-4">' +
            '<li>Open your app URL (<code>https://...</code> or <code>http://localhost:8080</code>) in <strong>Safari</strong> on your Mac.</li>' +
            '<li>In the top Apple menu bar, click <strong>File &rarr; Add to Dock…</strong> <em>(Ablage &rarr; Zum Dock hinzufügen…)</em> — or click the <strong>Share</strong> button in the Safari toolbar and choose <strong>Add to Dock</strong>.</li>' +
            '<li>Confirm the title <strong>TELC Sprint</strong> and click <strong>Add</strong>.</li>' +
            '<li>Launch it anytime from your macOS Dock or Spotlight Search in its own standalone window!</li>' +
          '</ol>' +
          '<p class="text-[11px] text-slate-500">Tip: If you also use Google Chrome, Brave, or Microsoft Edge on your Mac, switch to the <strong>💻 Computer (Chrome/Edge)</strong> tab for 1-click installation.</p>' +
        '</div>';
      }

      if (tab === 'desktop') {
        return '<div class="space-y-3">' +
          '<h4 class="text-sm font-extrabold text-slate-900">💻 Install on Windows, Mac, Linux, or Chromebook (Chrome / Edge / Brave)</h4>' +
          '<div class="sc space-y-1.5">' +
            '<div class="text-xs font-extrabold text-indigo-950">Method A: Full Offline-Capable PWA (via HTTPS or localhost — Recommended)</div>' +
            '<ol class="space-y-1.5 text-xs text-slate-700 list-decimal pl-4">' +
              '<li>Open your hosted <code>https://</code> link (or <code>http://localhost:8080</code>) in <strong>Chrome, Edge, or Brave</strong>.</li>' +
              '<li>Click the <strong>📲 Install App Now (1-Click)</strong> button above — or click the <strong>Install icon</strong> (monitor with a downward arrow) on the right side of the browser address bar.</li>' +
              '<li>Click <strong>Install</strong>. The app opens in its own clean desktop window and can be pinned to your <strong>Windows Taskbar</strong> or <strong>macOS Dock</strong>.</li>' +
            '</ol>' +
          '</div>' +
          '<div class="sc space-y-1.5">' +
            '<div class="text-xs font-extrabold text-slate-800">Method B: Instant Local File Window (Zero Hosting Needed on Computer)</div>' +
            '<p class="text-xs text-slate-600">If you opened this <code>.html</code> file directly from your computer drive (<code>file://</code>) and just want a standalone desktop window right away:</p>' +
            '<ul class="space-y-1 text-xs text-slate-700 list-disc pl-4">' +
              '<li><strong>Microsoft Edge:</strong> Click <strong>⋯ (Menu) &rarr; Apps &rarr; Install this site as an app</strong>.</li>' +
              '<li><strong>Google Chrome:</strong> Click <strong>⋮ (Menu) &rarr; Cast, save, and share &rarr; Install page as app…</strong> (or <strong>Create shortcut…</strong> and tick <strong>Open as window</strong>).</li>' +
            '</ul>' +
          '</div>' +
        '</div>';
      }

      /* Hosting & Offline PWA Kit Tab */
      return '<div class="space-y-3">' +
        '<h4 class="text-sm font-extrabold text-slate-900">🌐 Generate Offline PWA Hosting Files (Phone + Computer)</h4>' +
        '<p class="text-xs text-slate-600 leading-relaxed">Browsers require <code>https://</code> (for phones &amp; computers) or <code>http://localhost</code> (computer-only) to activate 1-click PWA installers and offline Service Workers. Download the complete 6-file hosting kit right here:</p>' +
        '<div class="p-3 rounded-xl bg-indigo-50/80 border border-indigo-200 space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<span class="text-xs font-extrabold text-indigo-950">📦 Complete 6-File PWA Folder</span>' +
            '<button type="button" data-act="pwa-dl-all" class="bp">⬇️ Download All 6 PWA Files</button>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5 pt-1 border-t border-indigo-200/60">' +
            '<button type="button" data-act="pwa-dl-one" data-kind="index" class="bg !text-[11px]">index.html</button>' +
            '<button type="button" data-act="pwa-dl-one" data-kind="manifest" class="bg !text-[11px]">manifest.webmanifest</button>' +
            '<button type="button" data-act="pwa-dl-one" data-kind="sw" class="bg !text-[11px]">sw.js (Offline Worker)</button>' +
            '<button type="button" data-act="pwa-dl-one" data-kind="icon-180" class="bg !text-[11px]">icon-180.png</button>' +
            '<button type="button" data-act="pwa-dl-one" data-kind="icon-192" class="bg !text-[11px]">icon-192.png</button>' +
            '<button type="button" data-act="pwa-dl-one" data-kind="icon-512" class="bg !text-[11px]">icon-512.png</button>' +
          '</div>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">' +
          '<div class="sc space-y-1">' +
            '<div class="font-extrabold text-slate-900">☁️ Option 1: Phone + Computer (~60s Free HTTPS)</div>' +
            '<p class="text-slate-600">Put all 6 files in one folder and drag that folder onto <strong>Netlify Drop</strong> (<code>app.netlify.com/drop</code>), <strong>Cloudflare Pages</strong>, or <strong>GitHub Pages</strong>. Open the generated <code>https://</code> link on your phone &amp; computer to install!</p>' +
            '<p class="text-[11px] text-emerald-800 font-semibold">🔒 Privacy: Your sprint progress and personal Gemini key stay strictly in each device&rsquo;s local browser storage — never inside the HTML code.</p>' +
          '</div>' +
          '<div class="sc space-y-1.5">' +
            '<div class="font-extrabold text-slate-900">🖥️ Option 2: 100% Local Computer Server</div>' +
            '<p class="text-slate-600">Open a terminal in the folder with those 6 files, run this command, and visit <code>http://localhost:8080</code> in Chrome/Edge:</p>' +
            '<div class="flex items-center justify-between gap-1.5 bg-slate-900 text-emerald-300 font-mono text-[11px] px-2.5 py-1.5 rounded-lg">' +
              '<span>python -m http.server 8080</span>' +
              '<button type="button" data-act="pwa-copy-cmd" class="px-2 py-0.5 rounded bg-slate-800 text-white font-sans font-bold text-[10px] hover:bg-slate-700">Copy</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    function renderInstallModal() {
      var dlg = document.getElementById('pwa-install-dialog');
      if (!dlg) return;
      var curTab = pwa.activeTab || pwa.detectedTab || 'desktop';
      var tabs = [
        ['desktop', '💻 Computer (Chrome/Edge)'],
        ['macos', '🍎 Mac (Safari)'],
        ['android', '🤖 Android'],
        ['ios', '📱 iPhone / iPad'],
        ['hosting', '🌐 Host / Offline Files']
      ];

      var oneClickBanner = '';
      if (pwa.isStandalone) {
        oneClickBanner =
          '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-2 text-xs">' +
            '<div class="font-bold text-emerald-950">✓ You are currently running TELC Sprint as an installed standalone app!</div>' +
            (pwa.swUpdateReady ? '<button type="button" data-act="pwa-apply-update" class="bp !bg-emerald-600">🔄 Activate App Update</button>' : '') +
          '</div>';
      } else if (pwa.deferredPrompt) {
        oneClickBanner =
          '<div class="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-emerald-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">' +
            '<div class="flex items-center gap-3">' +
              (pwa.icons['192'] ? '<img src="' + pwa.icons['192'] + '" alt="TELC Icon" class="w-12 h-12 rounded-xl border border-indigo-400/40 shrink-0" />' : '') +
              '<div><div class="text-xs font-extrabold text-emerald-300 uppercase tracking-wider">⚡ Browser Install Ready</div>' +
              '<div class="text-sm font-extrabold mt-0.5">Install TELC Sprint Command Center with 1 Click</div>' +
              '<div class="text-[11px] text-slate-300">Launches in its own window, pins to your Home Screen / Taskbar / Dock &amp; works offline.</div></div>' +
            '</div>' +
            '<button type="button" data-act="pwa-trigger-prompt" class="bp !bg-emerald-500 hover:!bg-emerald-400 !text-slate-950 !text-xs !py-2.5 !px-4 shrink-0 shadow-lg">📲 Install App Now</button>' +
          '</div>';
      }

      dlg.innerHTML =
        '<div class="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between gap-3">' +
          '<div class="flex items-center gap-2.5 min-w-0">' +
            (pwa.icons['192'] ? '<img src="' + pwa.icons['192'] + '" alt="TELC Sprint" class="w-9 h-9 rounded-xl border border-indigo-400/40 shrink-0" />' : '<span class="text-xl">📲</span>') +
            '<div class="min-w-0"><h3 class="text-sm sm:text-base font-extrabold truncate">Install TELC Sprint on Phone &amp; Computer</h3>' +
            '<div class="text-[11px] text-slate-300 truncate">Standalone App Window &bull; Full-Screen Mobile Thumb Bar &bull; Offline Study Cache</div></div>' +
          '</div>' +
          '<button type="button" data-act="close-install-modal" class="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-extrabold shrink-0" aria-label="Close Installer">&times;</button>' +
        '</div>' +

        '<div class="p-4 space-y-3.5 max-h-[82vh] overflow-y-auto">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap items-center gap-1.5">' + getStatusBadgeHtml() +
              '<span class="tg bg-slate-100 text-slate-600">Detected: ' + esc(pwa.detectedTab.toUpperCase()) + '</span>' +
            '</div>' +
            (pwa.swRegistered ? '<button type="button" data-act="pwa-check-update" class="bg !py-1 !px-2.5 !text-[11px]">🔄 Check Offline Cache</button>' : '') +
          '</div>' +

          oneClickBanner +

          /* Switchable Platform Tabs */
          '<div class="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">' +
            tabs.map(function (t) {
              var on = curTab === t[0];
              var isDet = pwa.detectedTab === t[0];
              return '<button type="button" data-act="pwa-tab" data-tab="' + t[0] + '" class="' + (on ? 'bd' : 'bg') + ' !py-1.5 !px-2.5 !text-xs">' +
                t[1] + (isDet ? ' <span class="opacity-75 text-[10px]">• This Device</span>' : '') +
              '</button>';
            }).join('') +
          '</div>' +

          /* Active Platform Step-by-Step Instructions */
          '<div class="cd !p-3.5">' + renderTabGuideHtml(curTab) + '</div>' +

          /* Progress Migration Bridge */
          '<div class="sc !p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">' +
            '<div class="text-xs">' +
              '<div class="font-extrabold text-slate-900">🔄 Moving Progress Between Browser &amp; Installed App</div>' +
              '<div class="text-[11px] text-slate-600 mt-0.5">Browser storage does not carry over automatically from <code>file://</code> to an installed <code>https://</code> app (or from Safari tabs to an iOS Home Screen app). Export your JSON backup here first, import it inside the installed app, and paste your Gemini key once in <strong>⚙️ Settings &rarr; AI Settings</strong>.</div>' +
            '</div>' +
            '<div class="flex flex-wrap gap-1.5 shrink-0">' +
              '<button type="button" data-act="export-json" class="bp !py-1.5 !px-3">⬇️ Export Backup</button>' +
              '<label class="bg !py-1.5 !px-3 cursor-pointer">⬆️ Import Backup<input id="pwa-imp-json" type="file" accept="application/json" class="hidden" /></label>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    function openInstallModal(preferredTab) {
      detectEnvironment();
      pwa.activeTab = preferredTab || pwa.detectedTab;
      pwa.modalOpen = true;
      var modal = document.getElementById('pwa-install-modal');
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }
      renderInstallModal();
    }

    function closeInstallModal() {
      pwa.modalOpen = false;
      var modal = document.getElementById('pwa-install-modal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
    }

    /* Close modal on backdrop click or Escape key */
    var modalWrap = document.getElementById('pwa-install-modal');
    if (modalWrap) {
      modalWrap.addEventListener('click', function (ev) {
        if (ev.target === modalWrap) closeInstallModal();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && pwa.modalOpen) closeInstallModal();
    });

    /* Handle Backup JSON Import from inside the Installer Modal */
    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t && t.id === 'pwa-imp-json' && t.files && t.files[0]) {
        var r = new FileReader();
        r.onload = function (e) {
          try {
            TELC.hydrateState(JSON.parse(e.target.result));
            TELC.saveState(true);
            TELC.showToast('Backup Restored!', 'All 27-day sprint & study progress imported into this app.', false);
            TELC.renderMain();
            if (pwa.modalOpen) renderInstallModal();
          } catch (err) {
            TELC.showToast('Invalid JSON', 'Could not parse backup file.', false);
          }
        };
        r.readAsText(t.files[0]);
      }
    });

    /* 8. Non-Destructively Inject App Installation Card into ⚙️ Settings */
    var prevSettings = TELC.views.settings;
    TELC.views.settings = function () {
      var html = prevSettings();
      var installCard =
        '<div class="cd !p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 !border-emerald-200 bg-emerald-50/30">' +
          '<div class="text-xs">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="font-extrabold text-slate-900">📲 App Installation &amp; Offline PWA Kit</span>' +
              getStatusBadgeHtml() +
            '</div>' +
            '<div class="text-[11px] text-slate-600 mt-0.5">Install on iPhone, iPad, Android, Windows, or Mac — or export the 6-file offline PWA hosting package.</div>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5 shrink-0">' +
            (pwa.deferredPrompt && !pwa.isStandalone
              ? '<button type="button" data-act="pwa-trigger-prompt" class="bp !bg-emerald-600 !py-1.5 !px-3">📲 1-Click Install</button>'
              : '') +
            '<button type="button" data-act="open-install-modal" class="bd !py-1.5 !px-3">📲 Open Installer Guide</button>' +
            '<button type="button" data-act="open-install-hosting" class="bg !py-1.5 !px-3">📦 PWA Hosting Files</button>' +
          '</div>' +
        '</div>';

      var subTabsMarker = '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="set-sub"';
      var mrailMarker = '<div class="flex flex-wrap gap-1.5 m-rail"><button type="button" data-act="set-sub"';
      var pos = html.indexOf(subTabsMarker);
      if (pos === -1) pos = html.indexOf(mrailMarker);
      return pos !== -1 ? (html.slice(0, pos) + installCard + html.slice(pos)) : (installCard + html);
    };

    /* 9. Register Installer Actions in O(1) Action Router */
    TELC.registerActions({
      'open-install-modal': function () { openInstallModal(); },
      'open-install-hosting': function () { openInstallModal('hosting'); },
      'close-install-modal': function () { closeInstallModal(); },
      'pwa-tab': function (el) {
        pwa.activeTab = el.getAttribute('data-tab') || 'desktop';
        renderInstallModal();
      },
      'pwa-trigger-prompt': function () {
        if (!pwa.deferredPrompt) {
          openInstallModal();
          return;
        }
        var promptEvent = pwa.deferredPrompt;
        pwa.deferredPrompt = null;
        promptEvent.prompt();
        if (promptEvent.userChoice) {
          promptEvent.userChoice.then(function (choice) {
            if (choice && choice.outcome === 'accepted') {
              TELC.showToast('Installing TELC Sprint...', 'Check your Home Screen, Desktop, Taskbar, or Dock!', false);
              closeInstallModal();
            } else {
              syncInstallUi();
            }
          });
        }
      },
      'pwa-dl-one': function (el) {
        var kind = el.getAttribute('data-kind');
        downloadSinglePwaAsset(kind);
        TELC.showToast('Downloaded File', 'Saved ' + kind + ' from in-page PWA generator.', false);
      },
      'pwa-dl-all': function () {
        downloadAllPwaAssets();
      },
      'pwa-copy-cmd': function () {
        TELC.copyTextSafe('python -m http.server 8080');
        TELC.showToast('Command Copied', 'Copied "python -m http.server 8080" to clipboard.', false);
      },
      'pwa-check-update': function () {
        if (pwa.swReg && typeof pwa.swReg.update === 'function') {
          pwa.swReg.update().then(function () {
            TELC.showToast('Offline Cache Checked', pwa.swUpdateReady ? 'New version ready — click Activate!' : 'Offline cache is up to date.', false);
            renderInstallModal();
          });
        } else {
          TELC.showToast('Service Worker Inactive', 'Host sw.js over HTTPS or localhost to enable automatic offline caching.', false);
        }
      },
      'pwa-apply-update': function () {
        if (pwa.swReg && pwa.swReg.waiting) {
          pwa.swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
          setTimeout(function () { window.location.reload(); }, 350);
        }
      }
    });

    /* Boot Module 7 — lightweight startup; generate canvas PNG icons lazily on modal/download */
    detectEnvironment();
    var origOpenInstall = openInstallModal;
    openInstallModal = function (preferredTab) {
      if (!pwa.icons['192'] || !pwa.icons['512']) {
        pwa.icons['180'] = renderAppIconDataUrl(180);
        pwa.icons['192'] = renderAppIconDataUrl(192);
        pwa.icons['512'] = renderAppIconDataUrl(512);
      }
      return origOpenInstall(preferredTab);
    };
  })();
