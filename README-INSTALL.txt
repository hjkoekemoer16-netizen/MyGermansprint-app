TELC General Sprint & Life Command Center (v5) — PWA Installation Kit
======================================================================

Included Files (keep all 6 files together in one folder):
  1. index.html             — Full v5 app with In-Page Installer (Module 7)
  2. manifest.webmanifest   — Standalone PWA metadata & maskable icon map
  3. sw.js                  — Offline-first Service Worker (caches shell + Tailwind CDN, bypasses live Gemini API)
  4. icon-180.png           — Apple Touch Icon (iPhone / iPad Home Screen)
  5. icon-192.png           — Standard & Maskable Android / Desktop Icon
  6. icon-512.png           — High-DPI Splash & Maskable App Icon

HOW TO INSTALL ON PHONE + COMPUTER (Recommended — ~60 seconds, free):
  1. Unzip this folder.
  2. Drag the unzipped folder onto Netlify Drop (https://app.netlify.com/drop), Cloudflare Pages, or GitHub Pages.
  3. Open your new https:// link:
     - Android (Chrome/Edge): Tap the "📲" button in the top bar -> "Install App Now".
     - iPhone/iPad (Safari): Tap Share (⬆️) -> "Add to Home Screen" -> "Add".
     - Computer (Chrome/Edge/Brave): Click "📲 Install" in the top bar -> "Install".
     - Mac (Safari): Click File -> "Add to Dock...".

HOW TO RUN 100% LOCALLY ON YOUR COMPUTER (No Cloud Upload):
  1. Open a terminal inside the unzipped folder and run:
       python -m http.server 8080
  2. Open http://localhost:8080 in Chrome or Edge and click "📲 Install".

MIGRATING EXISTING PROGRESS:
  - Export your JSON backup from your previous browser tab (⚙️ Settings -> Backup -> Export Backup).
  - Open the installed app, click 📲 Install (or ⚙️ Settings -> Backup) -> Import Backup.
  - Paste your personal Gemini API key once in ⚙️ Settings -> AI Settings.
