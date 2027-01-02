/* =====================================================================
   TELC General Sprint & Life Command Center — Atomic Multi-File Service Worker
   Version: v17.0.0 (Modular Zero-Build Architecture & Security Hardening)
   ===================================================================== */
const CACHE_NAME = 'telc-sprint-pwa-v25.0.3';
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./styles/standfest-tailwind.css",
  "./styles/standfest-ui.css",
  "./styles/standfest-extensions.css",
  "./vendor/tts/ort.min.js",
  "./vendor/tts/ort-wasm-simd-threaded.wasm",
  "./vendor/tts/ort-wasm-simd-threaded.mjs",
  "./vendor/pdf/pdf.min.js",
  "./vendor/pdf/pdf.worker.min.js",
  "./packs/cefr-mock-exams.pack.js",
  "./packs/core.pack.js",
  "./packs/grammar-vocab.pack.js",
  "./packs/sentences.pack.js",
  "./packs/teacher-curriculum.pack.js",
  "./packs/verbs.pack.js",
  "./packs/visual-maps-120.pack.js",
  "./modules/01-kernel.js",
  "./modules/02-v17-plugin-bridge.js",
  "./modules/03-command-and-shell.js",
  "./modules/54-cold-archive-and-telemetry-v2460.js",
  "./modules/53-lazy-pillar-loader-v2460.js",
  "./modules/03e-oral-and-sched-restore.js",
  "./modules/03d-life-pillar-sidebars.js",
  "./modules/03c-command-flow-and-rails.js",
  "./modules/52-render-and-dom-bus-v2460.js",
  "./modules/03b-faith-view.js",
  "./modules/04-pass2-plugins.js",
  "./modules/05-pass3-sentence-builder.js",
  "./modules/06-personal-gemini-api.js",
  "./modules/07-adaptive-device-ui.js",
  "./modules/08-pwa-installer.js",
  "./modules/09-cloud-sync.js",
  "./modules/10-notifications-and-breaks.js",
  "./modules/40-mega-pdf-and-epub-studio-v2432.js",
  "./modules/11-pass4-visual-maps.js",
  "./modules/13-completed-top-and-sync-v11.js",
  "./modules/16-mock-exams-engine-v14.js",
  "./modules/17-mock-exams-ai-grader-v14.js",
  "./modules/18-mock-exams-generator-v14.js",
  "./modules/19-modern-nav-v15.js",
  "./modules/20-phone-calendar-bar.js",
  "./modules/21-teacher-mode.js",
  "./modules/22-teacher-diagnostics-ai.js",
  "./modules/23-schedule-breaks-v19.js",
  "./modules/24-adaptive-coach-v19.js",
  "./modules/26-dynamic-calendar-v22.js",
  "./modules/27-faith-prayer-gratitude-wall-v22.js",
  "./modules/29-visual-anki-vocab-v23.js",
  "./modules/28-speaking-studio-v23.js",
  "./modules/30-geistesblitz-ideas-v23.js",
  "./modules/31-bible-plans-soap-tts-v236.js",
  "./modules/32-habits-household-v236.js",
  "./modules/33-trips-travel-bremen-v236.js",
  "./modules/34-family-enrollment-birthdays-v237.js",
  "./modules/35-themes-and-styles-studio-v237.js",
  "./modules/36-google-calendar-sync-v237.js",
  "./modules/37-universal-voice-input-v241.js",
  "./modules/38-hybrid-local-first-tts-v241.js",
  "./modules/25-about-and-updates.js",
  "./modules/41-rollover-and-study-translator-v2434.js",
  "./modules/42-teacher-directives-timer-pace-v2436.js",
  "./modules/43-gcloud-suite-and-exam-accelerators-v2440.js",
  "./modules/44-bremen-maps-youtube-tasks-v2440.js",
  "./modules/47-family-holidays-modes-v2451.js",
  "./modules/51-ai-life-concierge-v2452.js",
  "./modules/50-dynamic-drills-engine-v2452.js",
  "./modules/49-voices-scripture-and-study-v2452.js",
  "./modules/48-life-calendar-ai-context-v2452.js",
  "./modules/46-command-translator-vocab-v2451.js",
  "./modules/45-studio-grammar-coach-v2451.js",
  "./modules/98-v17-security-and-quota.js",
  "./modules/99-boot-scheduler.js",
  "./modules/39-piper-onnx-worker-v241.js",
  "./modules/55-ecosystem-vault-and-shelf-v2470.js",
  "./modules/56-atomic-german-adhd-and-bridges-v2470.js",
  "./modules/57-audio-noise-commute-and-ocr-v2470.js",
  "./modules/58-multitrack-fachsprache-and-buffers-v2470.js",
  "./modules/59-dual-transcript-video-and-report-card-v2470.js",
  "./modules/60-german-dictionary-pons-v2480.js",
  "./modules/61-pinned-floating-concierge-checkin-v2480.js",
  "./modules/62-lazy-oral-exam-engine-v2490.js",
  "./modules/63-lazy-family-and-exercise-views-v2490.js",
  "./modules/64-lazy-study-core-modules-v2490.js",
  "./modules/65-ai-content-triage-and-prompt-architect-v2490.js",
  "./modules/07b-boot-theme-applier-v2500.js",
  "./modules/66-faith-selfpaced-family-ai-v2500.js",
  "./modules/67-daily-hygiene-and-chores-v2500.js",
  "./modules/68-study-hub-3path-architecture-v2500.js",
  "./modules/69-draggable-dock-and-phone-backstack-v2500.js"
];
const RUNTIME_CDN_HOSTS = [];
let lastSwUpdateCheckMs = 0;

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
    caches.keys().then(async (keys) => {
      const stale = keys.filter((k) => k !== CACHE_NAME);
      await Promise.all(stale.map((k) => caches.delete(k)));
      await self.clients.claim();
      if (stale.length > 0) {
        const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const c of clients) {
          c.postMessage({ type: 'APP_UPDATED', version: CACHE_NAME });
          c.postMessage({ type: 'SW_ACTIVATED_RELOAD', version: CACHE_NAME });
        }
      }
    })
  );
});

/* __V237_MP4_SW_WEB_PUSH__ */
self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (msg.type === 'SW_DELAYED_NOTIFY') {
    const delayMs = Math.max(250, Math.min(120000, Number(msg.delayMs) || 5000));
    const title = String(msg.title || '🛡️ Standfest Background Alert');
    const body = String(msg.body || 'Lock-screen background notification delivered.');
    const tag = String(msg.tag || 'standfest-bg-test');
    const data = Object.assign({ url: './index.html', tab: 'command' }, msg.data || {});
    const actions = Array.isArray(msg.actions) ? msg.actions : [
      { action: 'open', title: '📅 Open Standfest' },
      { action: 'snooze10', title: '⏰ Snooze 10m' }
    ];
    event.waitUntil(
      new Promise((resolve) => setTimeout(resolve, delayMs)).then(() =>
        self.registration.showNotification(title, {
          body: body,
          tag: tag,
          renotify: true,
          vibrate: [160, 80, 180],
          icon: './icon-192.png',
          badge: './icon-192.png',
          data: data,
          actions: actions
        })
      )
    );
  }
});

self.addEventListener('push', (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json() || {};
    } catch (e) {
      payload = { title: '🛡️ Standfest Reminder', body: event.data.text() || '' };
    }
  }
  const title = String(payload.title || '🛡️ Standfest Schedule Reminder');
  const body = String(payload.body || 'Tap to view your active Standfest schedule.');
  const tag = String(payload.tag || ('sf-push-' + Date.now()));
  const data = Object.assign(
    {
      url: './index.html',
      tab: payload.tab || 'command',
      blockId: payload.blockId || '',
      dayId: payload.dayId || ''
    },
    payload.data || {}
  );
  const defaultActions = data.blockId
    ? [
        { action: 'open', title: '📅 Open' },
        { action: 'mark_done', title: '✓ Mark Done' },
        { action: 'snooze10', title: '⏰ +10m' }
      ]
    : [
        { action: 'open', title: '📅 Open Standfest' },
        { action: 'snooze10', title: '⏰ Snooze 10m' }
      ];
  const opts = {
    body: body,
    tag: tag,
    renotify: true,
    vibrate: [180, 90, 200],
    icon: payload.icon || './icon-192.png',
    badge: payload.badge || './icon-192.png',
    data: data,
    actions: Array.isArray(payload.actions) ? payload.actions : defaultActions
  };
  event.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', (event) => {
  const notif = event.notification;
  const nData = (notif && notif.data) || {};
  const action = event.action || 'open';
  const origTitle = (notif && notif.title) || 'Standfest Reminder';
  const origBody = (notif && notif.body) || '';
  notif.close();

  if (action === 'snooze10') {
    event.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
        if (clientList.length) {
          for (const c of clientList) {
            c.postMessage({ type: 'PUSH_SNOOZE_10M', title: origTitle, body: origBody, data: nData });
          }
          return;
        }
        /* If no client window is open, hold a short SW timer or re-notify notice */
        return self.registration.showNotification('⏰ Snoozed 10m: ' + origTitle, {
          body: 'Open Standfest or keep Web Push Relay active for 10m snooze.',
          tag: 'sf-snooze-ack',
          icon: './icon-192.png',
          badge: './icon-192.png',
          data: nData
        });
      })
    );
    return;
  }

  let targetUrl = nData.url || './index.html';
  if (action === 'mark_done' && nData.blockId) {
    const sep = targetUrl.includes('?') ? '&' : '?';
    targetUrl = targetUrl + sep + 'sfDoneBlock=' + encodeURIComponent(nData.blockId) +
      (nData.dayId ? ('&sfDay=' + encodeURIComponent(nData.dayId)) : '');
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('postMessage' in client) {
            if (action === 'mark_done' && nData.blockId) {
              client.postMessage({ type: 'PUSH_MARK_DONE', blockId: nData.blockId, dayId: nData.dayId || '', tab: nData.tab || 'command' });
            } else if (nData.tab) {
              client.postMessage({ type: 'NAV_TAB', tab: nData.tab });
            }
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
  if (url.hostname.endsWith('googleapis.com') || url.hostname.includes('api.openai.com') || url.hostname.includes('texttospeech.googleapis.com') || url.hostname.includes('api.github.com') || url.hostname.includes('huggingface.co') || url.hostname.endsWith('.hf.co') || url.hostname.includes('www.googleapis.com') || url.hostname.includes('oauth2.googleapis.com') || url.hostname.includes('accounts.google.com') || url.hostname.endsWith('.workers.dev') || url.hostname.endsWith('esv.org') || url.hostname.endsWith('esvmedia.org')) {
    return;
  }

  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = (await cache.match('./index.html')) || (await cache.match(req)) || (await cache.match('./'));
        try {
          const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
          const tId = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 1800) : null;
          const netRes = await fetch(req, { cache: 'no-cache', signal: ctrl ? ctrl.signal : undefined });
          if (tId) clearTimeout(tId);
          if (netRes && netRes.status === 200) {
            await cache.put('./index.html', netRes.clone());
            return netRes;
          }
        } catch (e) {}
        return cached || fetch(req, { cache: 'no-cache' });
      })
    );
    return;
  }

  /* __V2372_HF2_SW_VERSION_SAFE__ */
  if (url.origin === self.location.origin || RUNTIME_CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const reqVer = url.searchParams.get('v') || '';
        const swStamp = CACHE_NAME.replace(/^telc-sprint-pwa-/, '');
        const versionMismatch = Boolean(
          reqVer && swStamp && reqVer !== swStamp &&
          (url.pathname.includes('/modules/') || url.pathname.includes('/styles/') || url.pathname.includes('/packs/'))
        );
        if (versionMismatch) {
          if (Date.now() - lastSwUpdateCheckMs > 15000) {
            lastSwUpdateCheckMs = Date.now();
            try { self.registration.update(); } catch (e) {}
          }
          return fetch(req, { cache: 'no-cache' });
        }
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
