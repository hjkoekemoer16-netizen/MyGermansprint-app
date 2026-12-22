/* =====================================================================
   TELC General Sprint & Life Command Center — Offline-First Service Worker
   Version: v14.0.0 (CEFR A1-B2 Mock Exam Center, Strict AI Examiner & AI Exam Generator)
   ===================================================================== */
const CACHE_NAME = 'telc-sprint-pwa-v14';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];
const RUNTIME_CDN_HOSTS = ['cdn.tailwindcss.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const asset of APP_SHELL) {
        try {
          await cache.add(new Request(asset, { cache: 'reload' }));
        } catch (err) {}
      }
      try {
        const twReq = new Request('https://cdn.tailwindcss.com', { mode: 'no-cors' });
        const twRes = await fetch(twReq);
        if (twRes) await cache.put('https://cdn.tailwindcss.com', twRes);
      } catch (err) {}
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => (k !== CACHE_NAME ? caches.delete(k) : Promise.resolve()))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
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
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.hostname.includes('generativelanguage.googleapis.com') || url.hostname.includes('api.github.com')) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached =
          (await cache.match('./index.html')) ||
          (await cache.match(req)) ||
          (await cache.match('./'));

        const scheduleBackgroundUpdate = () => {
          setTimeout(() => {
            fetch(req, { cache: 'no-cache' })
              .then(async (netRes) => {
                if (netRes && netRes.status === 200) {
                  const netClone = netRes.clone();
                  const prevLen = cached ? (cached.headers.get('content-length') || '') : '';
                  const prevEtag = cached ? (cached.headers.get('etag') || '') : '';
                  const nextLen = netRes.headers.get('content-length') || '';
                  const nextEtag = netRes.headers.get('etag') || '';
                  await cache.put('./index.html', netClone);
                  const changed = (prevLen && nextLen && prevLen !== nextLen) || (prevEtag && nextEtag && prevEtag !== nextEtag);
                  if (cached && changed) {
                    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
                    for (const c of clients) {
                      c.postMessage({ type: 'APP_UPDATED' });
                    }
                  }
                }
              })
              .catch(() => {});
          }, 1800);
        };

        if (cached) {
          event.waitUntil(new Promise((resolve) => {
            scheduleBackgroundUpdate();
            resolve();
          }));
          return cached;
        }
        return fetch(req, { cache: 'no-cache' });
      })
    );
    return;
  }

  if (url.origin === self.location.origin || RUNTIME_CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req) || (RUNTIME_CDN_HOSTS.includes(url.hostname) ? await cache.match('https://cdn.tailwindcss.com') : null);
        const fetchPromise = fetch(req)
          .then((netRes) => {
            if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
              cache.put(req, netRes.clone());
            }
            return netRes;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
  }
});