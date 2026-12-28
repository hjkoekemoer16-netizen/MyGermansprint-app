/* =====================================================================
   TELC General Sprint & Life Command Center — Atomic Multi-File Service Worker
   Version: v17.0.0 (Modular Zero-Build Architecture & Security Hardening)
   ===================================================================== */
const CACHE_NAME = 'telc-sprint-pwa-v23.6.0-23600';
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon.svg", "./icon-192.png",
  "./icon-512.png",
  "./vendor/tailwindcss.js",
  "./packs/cefr-mock-exams.pack.js",
  "./packs/core.pack.js",
  "./packs/grammar-vocab.pack.js",
  "./packs/sentences.pack.js",
  "./packs/teacher-curriculum.pack.js",
  "./packs/verbs.pack.js",
  "./packs/visual-maps-120.pack.js",
  "./modules/01-kernel.js",
  "./modules/02-v17-plugin-bridge.js",
  "./modules/03-app-views.js",
  "./modules/04-pass2-plugins.js",
  "./modules/05-pass3-sentence-builder.js",
  "./modules/06-personal-gemini-api.js",
  "./modules/07-adaptive-device-ui.js",
  "./modules/08-pwa-installer.js",
  "./modules/09-cloud-sync.js",
  "./modules/10-notifications-and-breaks.js",
  "./modules/11-pass4-visual-maps.js",
  "./modules/12-schedule-anchor-v10.js",
  "./modules/13-completed-top-and-sync-v11.js",
  "./modules/14-refresh-perf-v12.js",
  "./modules/15-theme-toggle-v13.js",
  "./modules/16-mock-exams-engine-v14.js",
  "./modules/17-mock-exams-ai-grader-v14.js",
  "./modules/18-mock-exams-generator-v14.js",
  "./modules/19-modern-nav-v15.js",
  "./modules/20-phone-calendar-bar.js",
  "./modules/21-teacher-mode.js",
  "./modules/22-teacher-diagnostics-ai.js",
  "./modules/23-schedule-breaks-v19.js",
  "./modules/24-adaptive-coach-v19.js",
  "./modules/25-about-and-updates.js",
  "./modules/26-dynamic-calendar-v22.js",
  "./modules/27-faith-prayer-gratitude-wall-v22.js",
  "./modules/28-speaking-studio-v23.js",
  "./modules/29-visual-anki-vocab-v23.js",
  "./modules/30-geistesblitz-ideas-v23.js",
  "./modules/31-bible-plans-soap-tts-v236.js",
  "./modules/32-habits-household-v236.js",
  "./modules/33-trips-travel-bremen-v236.js",
  "./modules/98-v17-security-and-quota.js",
  "./modules/99-boot-scheduler.js"
];
const RUNTIME_CDN_HOSTS = [];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      const requiredAssets = APP_SHELL.filter((u) => u !== './');
      /* Atomic install: ensure every module & pack is cached together so no partial update occurs */
      await Promise.all(
        requiredAssets.map((asset) =>
          fetch(new Request(asset, { cache: 'reload' })).then((res) => {
            if (!res || !res.ok) throw new Error('Failed to cache ' + asset);
            return cache.put(asset, res);
          })
        )
      );
      try { await cache.add(new Request('./', { cache: 'reload' })); } catch (e) {}
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : Promise.resolve())))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './index.html';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if (event.notification && event.notification.data && event.notification.data.tab && 'postMessage' in client) {
            client.postMessage({ type: 'NAV_TAB', tab: event.notification.data.tab });
          }
          return;
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  /* Never intercept live AI or GitHub Sync API requests */
  if (url.hostname.includes('generativelanguage.googleapis.com') || url.hostname.includes('api.github.com') || url.hostname.includes('www.googleapis.com')) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = (await cache.match('./index.html')) || (await cache.match(req)) || (await cache.match('./'));
        fetch(req, { cache: 'no-cache' }).then(async (netRes) => {
          if (netRes && netRes.status === 200) {
            const prevEtag = cached ? (cached.headers.get('etag') || '') : '';
            const nextEtag = netRes.headers.get('etag') || '';
            await cache.put('./index.html', netRes.clone());
            if (cached && prevEtag && nextEtag && prevEtag !== nextEtag) {
              const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
              for (const c of clients) c.postMessage({ type: 'APP_UPDATED' });
            }
          }
        }).catch(() => {});
        return cached || fetch(req, { cache: 'no-cache' });
      })
    );
    return;
  }

  if (url.origin === self.location.origin || RUNTIME_CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;
        const netRes = await fetch(req);
        if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
          cache.put(req, netRes.clone());
        }
        return netRes;
      })
    );
  }
});
