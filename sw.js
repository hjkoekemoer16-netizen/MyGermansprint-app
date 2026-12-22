/* =====================================================================
   TELC General Sprint & Life Command Center — Offline-First Service Worker
   Version: v5.0.0
   ===================================================================== */
const CACHE_NAME = 'telc-sprint-pwa-v5';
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
        } catch (err) {
          /* Ignore optional missing asset during single-file testing */
        }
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

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }

  /* Strictly bypass live Gemini API requests so personal AI calls never cache */
  if (url.hostname.includes('generativelanguage.googleapis.com')) {
    return;
  }

  /* Navigation requests: Network-first with instant offline cached shell fallback */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return (
            (await cache.match(req)) ||
            (await cache.match('./index.html')) ||
            (await cache.match('./'))
          );
        })
    );
    return;
  }

  /* Same-origin assets & Tailwind CDN: Cache-first with background refresh */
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
