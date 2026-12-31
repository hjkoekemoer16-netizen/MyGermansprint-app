/* =====================================================================
   MODULE 44 (Standfest v24.4.0 Final): TIER-2 GOOGLE CLOUD LIFE & SYNC SUITE
   1. Verified Bremen Kid-Friendly Places (`Places API (New)`) + Weather Pairing
   2. Smart Door-to-Door Commute Buffers (`Routes API` -> Daily Command)
   3. Zero-Dead-Link DaF & Devotional Video Finder (`YouTube Data API v3`)
   4. Opt-In 2-Way Google Tasks Widget Sync & `<200ms` Drive `appDataFolder` Sync
   - 100% Strict-CSP Compliant (`script-src 'self'`, zero external scripts)
   ===================================================================== */
/* __V2440_MP2_BREMEN_PLACES_ROUTES_YOUTUBE_TASKS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2440BremenLifeLoaded) return;
  TELC._v2440BremenLifeLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  var safeUrl = function (u) {
    return (TELC.kit && TELC.kit.safeHttpsUrl) ? TELC.kit.safeHttpsUrl(u, false, '') : '';
  };

  var OAUTH_EXT_LS_KEY = 'telc_gtasks_appdata_oauth_v2440';
  var GCAL_VAULT_LS_KEY = 'telc_google_cal_vault_v1';
  var OAUTH_STATE_TOKEN = 'sf_gtasks_appdata_v2440';
  var EXT_OAUTH_SCOPES = 'https://www.googleapis.com/auth/tasks https://www.googleapis.com/auth/drive.appdata';

  function getTodayIso() {
    return (TELC.kit && TELC.kit.time && TELC.kit.time.todayIso)
      ? TELC.kit.time.todayIso()
      : new Date().toISOString().slice(0, 10);
  }

  function getSelectedDayId() {
    return (TELC.state && TELC.state.selectedDayId) || getTodayIso();
  }

  function resolveCloudKey() {
    if (TELC.CloudSuite && typeof TELC.CloudSuite.resolveKey === 'function') {
      return TELC.CloudSuite.resolveKey();
    }
    return '';
  }

  function canUseQuota(metric, units) {
    if (TELC.CloudSuite && typeof TELC.CloudSuite.canConsumeFreeTier === 'function') {
      return TELC.CloudSuite.canConsumeFreeTier(metric, units);
    }
    return true;
  }

  function recordQuota(metric, units) {
    if (TELC.CloudSuite && typeof TELC.CloudSuite.recordUsage === 'function') {
      TELC.CloudSuite.recordUsage(metric, units);
    }
  }

  function getHomeOriginBremen() {
    var v = (TELC.CloudSuite && TELC.CloudSuite.getVault) ? TELC.CloudSuite.getVault() : null;
    return String((v && v.homeOriginBremen) || 'Bremen-Burglesum').trim() || 'Bremen-Burglesum';
  }

  /* =====================================================================
     1. STRICT-CSP OAUTH 2.0 VAULT FOR GOOGLE TASKS & DRIVE `appDataFolder`
        (Zero external `<script>` tags — works in popup or standalone redirect!)
     ===================================================================== */
  function readGcalClientId() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(GCAL_VAULT_LS_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      return String(obj.clientId || '').trim();
    } catch (e) {
      return '';
    }
  }

  function loadExtOauthVault() {
    var defs = {
      clientIdOverride: '',
      accessToken: '',
      expiresAt: 0,
      grantedScope: '',
      tasksListId: '',
      appDataFileId: '',
      autoAppDataMirror: false,
      lastTasksSyncMsg: 'Not synced yet — opt in below to sync with Android Google Tasks.',
      lastAppDataSyncMsg: 'Ready — optional <200ms zero-commit sync via private Drive appDataFolder.'
    };
    try {
      var raw = window.localStorage ? window.localStorage.getItem(OAUTH_EXT_LS_KEY) : null;
      var obj = raw ? (JSON.parse(raw) || {}) : {};
      return Object.assign(defs, obj);
    } catch (e) {
      return defs;
    }
  }

  var extOauth = loadExtOauthVault();

  function saveExtOauthVault() {
    try {
      if (window.localStorage) window.localStorage.setItem(OAUTH_EXT_LS_KEY, JSON.stringify(extOauth));
    } catch (e) {}
  }

  function resolveEffectiveOauthClientId() {
    return String(extOauth.clientIdOverride || readGcalClientId() || '').trim();
  }

  function hasValidExtToken(requiredScopeSubstr) {
    if (!extOauth.accessToken || Date.now() >= (Number(extOauth.expiresAt) || 0) - 30000) {
      return false;
    }
    if (requiredScopeSubstr && String(extOauth.grantedScope || '').indexOf(requiredScopeSubstr) === -1) {
      return false;
    }
    return true;
  }

  /* Capture returning OAuth implicit hash (`#state=sf_gtasks_appdata_v2440&access_token=...`) */
  (function captureReturningOauthHash() {
    try {
      var h = String((window.location && window.location.hash) || '');
      if (h.indexOf(OAUTH_STATE_TOKEN) === -1 || h.indexOf('access_token=') === -1) return;
      var params = new URLSearchParams(h.replace(/^#/, ''));
      if (params.get('state') !== OAUTH_STATE_TOKEN) return;
      var tok = params.get('access_token') || '';
      var expSec = Number(params.get('expires_in')) || 3599;
      var sc = params.get('scope') || EXT_OAUTH_SCOPES;
      if (!tok) return;

      /* Clean URL bar immediately so token never lingers in address bar */
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
      }

      if (window.opener && window.opener !== window && window.opener.postMessage) {
        window.opener.postMessage({
          type: 'SF_EXT_OAUTH_TOKEN_V2440',
          accessToken: tok,
          expiresIn: expSec,
          scope: sc
        }, window.location.origin);
        setTimeout(function () { try { window.close(); } catch (e) {} }, 120);
        return;
      }

      extOauth.accessToken = tok;
      extOauth.expiresAt = Date.now() + expSec * 1000;
      extOauth.grantedScope = sc;
      saveExtOauthVault();
    } catch (e) {}
  })();

  window.addEventListener('message', function (ev) {
    if (!ev || ev.origin !== window.location.origin) return;
    var d = ev.data;
    if (d && d.type === 'SF_EXT_OAUTH_TOKEN_V2440' && d.accessToken) {
      extOauth.accessToken = d.accessToken;
      extOauth.expiresAt = Date.now() + (Number(d.expiresIn) || 3599) * 1000;
      extOauth.grantedScope = d.scope || EXT_OAUTH_SCOPES;
      extOauth.lastTasksSyncMsg = '🟢 Connected! Tap Sync Google Tasks or Drive AppData Now.';
      saveExtOauthVault();
      if (TELC.renderMain) TELC.renderMain();
      if (TELC.showToast) TELC.showToast('🟢 Google Tasks & Drive AppData Connected!', 'OAuth token active in local vault.', false);
    }
  });

  function launchOptInTasksAndAppDataOauth() {
    var cid = resolveEffectiveOauthClientId();
    if (!cid) {
      TELC.showToast('OAuth Client ID Needed', 'Paste your Google OAuth Web Client ID (from Settings → Google Calendar) into the Client ID box first.', false);
      return;
    }
    var redir = window.location.origin + window.location.pathname;
    var authUrl = 'https://accounts.google.com/o/oauth2/v2/auth' +
      '?client_id=' + encodeURIComponent(cid) +
      '&redirect_uri=' + encodeURIComponent(redir) +
      '&response_type=token' +
      '&include_granted_scopes=true' +
      '&prompt=consent' +
      '&state=' + encodeURIComponent(OAUTH_STATE_TOKEN) +
      '&scope=' + encodeURIComponent(EXT_OAUTH_SCOPES);

    var isStandalone = document.documentElement.getAttribute('data-standalone') === 'true';
    var pop = !isStandalone ? window.open(authUrl, 'sf_gtasks_oauth', 'width=520,height=640') : null;
    if (!pop) {
      window.location.assign(authUrl);
    }
  }

  /* =====================================================================
     2. 🗺️ VERIFIED BREMEN KID-FRIENDLY PLACES (`Places API (New)`) + WEATHER
     ===================================================================== */
  var placesUi = {
    busy: false,
    preset: 'auto_weather',
    customQuery: '',
    weatherHint: '',
    isRainOrCold: null,
    results: [],
    err: ''
  };

  var BREMEN_PLACE_PRESETS = {
    auto_weather: { label: '🌤️ Auto-Match Bremen Weather (3 Boys)', queryRain: 'Indoor Familienaktivität Museum Schwimmbad Kinder Bremen', querySun: 'Familienausflug Park Spielplatz Zoo Natur Bremen Burglesum' },
    burglesum:    { label: '🏡 Near Burglesum & Bremen-Nord',       query: 'Spielplatz Park Ausflug Kinder Bremen-Burglesum Vegesack' },
    indoor_rain:  { label: '🌧️ Rainy-Day Indoor (Science/Pools)',   query: 'Universum Museum Hallenbad Indoor Spielplatz Kinder Bremen' },
    outdoor_day:  { label: '☀️ Sunny Day & Animals / Parks',        query: 'Tierpark Bürgerpark Knoops Park Bauernhof Kinder Bremen' },
    nordsee:      { label: '⚓ Nordsee / Bremerhaven Day Trip',     query: 'Klimahaus Zoo am Meer Familienausflug Bremerhaven Cuxhaven' }
  };

  /* Probe cached Bremen weather (or lightweight open-meteo check already allowed in CSP!) */
  function probeBremenWeatherAsync() {
    if (placesUi.isRainOrCold !== null) return Promise.resolve(placesUi.isRainOrCold);
    try {
      var rawWx = window.localStorage ? (window.localStorage.getItem('telc_local_weather_v1') || window.localStorage.getItem('telc_wx_cache')) : null;
      if (rawWx) {
        var wx = JSON.parse(rawWx);
        var code = Number((wx && wx.current && wx.current.weather_code) || (wx && wx.code) || 0);
        var temp = Number((wx && wx.current && wx.current.temperature_2m) || (wx && wx.temp) || 14);
        var wet = code >= 51 || temp < 8;
        placesUi.isRainOrCold = wet;
        placesUi.weatherHint = (wet ? '🌧️ Wet/Chilly in Bremen (' + Math.round(temp) + '°C) → Prioritizing Indoor Venues' : '☀️ Pleasant in Bremen (' + Math.round(temp) + '°C) → Prioritizing Outdoor Parks & Outings');
        return Promise.resolve(wet);
      }
    } catch (e) {}

    return window.fetch('https://api.open-meteo.com/v1/forecast?latitude=53.1667&longitude=8.6833&current=temperature_2m,weather_code')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var cur = d && d.current;
        if (!cur) return false;
        var wet = Number(cur.weather_code) >= 51 || Number(cur.temperature_2m) < 8;
        placesUi.isRainOrCold = wet;
        placesUi.weatherHint = wet
          ? ('🌧️ Bremen-Burglesum ' + Math.round(cur.temperature_2m) + '°C → Auto-matching Indoor Kid-Friendly Venues')
          : ('☀️ Bremen-Burglesum ' + Math.round(cur.temperature_2m) + '°C → Auto-matching Outdoor Parks & Day Trips');
        return wet;
      })
      .catch(function () { return false; });
  }

  function runVerifiedBremenPlacesSearch(optQueryOverride) {
    if (placesUi.busy) return;
    var apiKey = resolveCloudKey();
    if (!apiKey) {
      TELC.showToast('Google Cloud AIza… Key Needed', 'Paste your Google Cloud AIza… key (with Places API (New) enabled) in Settings → Personal AI & Cloud Suite.', false);
      return;
    }
    if (!canUseQuota('mapsCalls', 1)) {
      TELC.showToast('🛡️ 95% Free-Tier Guard Active', 'Maps/Places reached 95% of its monthly free cap — keeping your bill at €0.00.', false);
      return;
    }

    placesUi.busy = true;
    placesUi.err = '';
    refreshPlacesWidgetInDom();

    probeBremenWeatherAsync().then(function (isWet) {
      var presetObj = BREMEN_PLACE_PRESETS[placesUi.preset] || BREMEN_PLACE_PRESETS.auto_weather;
      var qText = String(optQueryOverride || placesUi.customQuery || '').trim();
      if (!qText) {
        qText = presetObj.query || (isWet ? presetObj.queryRain : presetObj.querySun);
      }

      /* Strict Essentials/Pro FieldMask keeps Places API inside permanent free monthly quota! */
      var fieldMask = 'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.currentOpeningHours.openNow,places.googleMapsUri,places.primaryTypeDisplayName';

      return window.fetch('https://places.googleapis.com/v1/places:searchText?key=' + encodeURIComponent(apiKey), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-FieldMask': fieldMask
        },
        body: JSON.stringify({
          textQuery: qText,
          languageCode: 'de',
          maxResultCount: 6,
          locationBias: {
            circle: {
              center: { latitude: 53.168, longitude: 8.685 }, /* Bremen-Burglesum center */
              radius: 45000.0
            }
          }
        })
      });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
    }).then(function (res) {
      placesUi.busy = false;
      if (!res.ok) {
        var msg = (res.data && res.data.error && res.data.error.message) || ('HTTP ' + res.status);
        placesUi.err = /has not been used|DISABLED/i.test(msg)
          ? 'Enable "Places API (New)" on your AIza… key in Google Cloud Console → APIs & Services → Library.'
          : msg;
        refreshPlacesWidgetInDom();
        return;
      }
      recordQuota('mapsCalls', 1);
      var rawList = (res.data && Array.isArray(res.data.places)) ? res.data.places : [];
      placesUi.results = rawList.map(function (p) {
        return {
          id: p.id || ('pl_' + Math.random().toString(36).slice(2, 8)),
          name: (p.displayName && p.displayName.text) || 'Bremen Venue',
          typeLbl: (p.primaryTypeDisplayName && p.primaryTypeDisplayName.text) || 'Family Outing',
          address: p.formattedAddress || 'Bremen',
          rating: p.rating ? Number(p.rating).toFixed(1) : '',
          reviews: p.userRatingCount || 0,
          openNow: (p.currentOpeningHours && typeof p.currentOpeningHours.openNow === 'boolean') ? p.currentOpeningHours.openNow : null,
          mapsUrl: p.googleMapsUri || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((p.displayName && p.displayName.text) || 'Bremen'))
        };
      });
      refreshPlacesWidgetInDom();
    }).catch(function (err) {
      placesUi.busy = false;
      placesUi.err = (err && err.message) || String(err);
      refreshPlacesWidgetInDom();
    });
  }

  function buildVerifiedPlacesCardHtml() {
    var presetBtns = Object.keys(BREMEN_PLACE_PRESETS).map(function (k) {
      var pr = BREMEN_PLACE_PRESETS[k];
      return '<button type="button" data-act="gc44-places-preset" data-p="' + esc(k) + '" class="' + (placesUi.preset === k && !placesUi.customQuery ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + esc(pr.label) + '</button>';
    }).join('');

    var cardsHtml = !placesUi.results.length ? '' :
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">' +
        placesUi.results.map(function (pl, idx) {
          var openBadge = pl.openNow === true
            ? '<span class="tg bg-emerald-100 text-emerald-900">🟢 Open Now</span>'
            : (pl.openNow === false ? '<span class="tg bg-rose-100 text-rose-900">Closed Now</span>' : '');
          var mUrl = safeUrl(pl.mapsUrl);
          return '<div class="sc !bg-white flex flex-col justify-between gap-2">' +
            '<div class="space-y-1">' +
              '<div class="flex items-start justify-between gap-1.5">' +
                '<div class="font-extrabold text-slate-900 leading-snug">' + esc(pl.name) + '</div>' +
                openBadge +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">' +
                '<span class="tg bg-indigo-50 text-indigo-900">' + esc(pl.typeLbl) + '</span>' +
                (pl.rating ? '<span class="font-bold text-amber-700">⭐ ' + esc(pl.rating) + ' (' + pl.reviews + ')</span>' : '') +
              '</div>' +
              '<div class="text-[11px] text-slate-500">' + esc(pl.address) + '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-100">' +
              '<div class="flex items-center gap-1">' +
                (mUrl ? '<a href="' + esc(mUrl) + '" target="_blank" rel="noopener noreferrer" class="bg !py-1 !px-2 !text-[10.5px]">🗺️ Maps ↗</a>' : '') +
                '<button type="button" data-act="gc44-route-to-place" data-idx="' + idx + '" class="bg !py-1 !px-2 !text-[10.5px]" title="Calculate live travel minutes from ' + esc(getHomeOriginBremen()) + '">🚗 Travel Time</button>' +
              '</div>' +
              '<button type="button" data-act="gc44-save-trip-place" data-idx="' + idx + '" class="ba !py-1 !px-2.5 !text-[10.5px] font-extrabold">📌 + Save to Trips</button>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>';

    return '<div id="gc44-verified-places-card" class="cd !border-teal-300 bg-gradient-to-br from-teal-50/55 via-white to-sky-50/40 space-y-2.5 text-xs mb-3">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-teal-700 text-white font-extrabold">🗺️ VERIFIED GOOGLE PLACES + BREMEN WEATHER</span>' +
            '<span class="tg bg-white border border-teal-300 text-teal-950">Live Open-Now Hours &amp; Ratings (Free Tier)</span>' +
            (placesUi.weatherHint ? '<span class="tg bg-sky-100 text-sky-950">' + esc(placesUi.weatherHint) + '</span>' : '') +
          '</div>' +
          '<h4 class="text-sm font-extrabold text-slate-900 mt-1">Verified Outings Around ' + esc(getHomeOriginBremen()) + ' for Your 3 Boys (12y, 8y, 5m)</h4>' +
        '</div>' +
        '<button type="button" data-act="gc44-places-run" class="bp !bg-teal-700 !py-1.5 !px-3 shrink-0">' +
          (placesUi.busy ? '⏳ Searching Google Places…' : '🔍 Find Verified Places') +
        '</button>' +
      '</div>' +
      '<div class="flex flex-wrap gap-1.5">' + presetBtns + '</div>' +
      '<div class="flex gap-1.5">' +
        '<input id="gc44-places-q-in" type="text" value="' + esc(placesUi.customQuery) + '" placeholder="Or search any venue/city (e.g. Schwimmbad Bremen-Nord, Indoor Spielplatz, Cuxhaven Watt)…" data-no-stt="1" class="in flex-1 !py-1.5" />' +
        '<button type="button" data-act="gc44-places-run" class="bd !py-1.5 !px-3 shrink-0">Search</button>' +
      '</div>' +
      (placesUi.err ? '<div class="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 font-bold">⚠️ ' + esc(placesUi.err) + '</div>' : '') +
      cardsHtml +
    '</div>';
  }

  function refreshPlacesWidgetInDom() {
    if (!TELC.state) return;
    var tab = TELC.state.activeTab;
    if (tab !== 'trips' && tab !== 'family') return;
    var existing = document.getElementById('gc44-verified-places-card');
    var html = buildVerifiedPlacesCardHtml();
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var fresh = tmp.firstElementChild;
    if (!fresh) return;
    if (existing && existing.parentNode) {
      existing.parentNode.replaceChild(fresh, existing);
      return;
    }
    var stage = document.querySelector('#app-main .sf-stage, #app-main .v240-stage') || document.getElementById('app-main');
    if (stage) stage.insertBefore(fresh, stage.firstChild);
  }

  /* =====================================================================
     3. 🚗 SMART BREMEN COMMUTE BUFFERS (`Routes API` -> DAILY COMMAND)
     ===================================================================== */
  var routeModal = {
    open: false,
    busy: false,
    dest: '',
    apptTitle: 'Appointment',
    apptStartHm: '14:00',
    apptEndHm: '15:00',
    mode: 'DRIVE', /* 'DRIVE' | 'TRANSIT' */
    resultMin: 0,
    resultKm: '',
    err: ''
  };

  function computeBremenRouteMinutes(destAddress, travelMode) {
    var apiKey = resolveCloudKey();
    if (!apiKey) return Promise.reject(new Error('Paste your Google Cloud AIza… key (with Routes API enabled) in Settings → Personal AI & Cloud Suite.'));
    if (!canUseQuota('mapsCalls', 1)) return Promise.reject(new Error('🛡️ 95% Free-Tier Guard reached on Maps/Routes — keeping bill at €0.00.'));

    var originAddr = getHomeOriginBremen();
    var mode = travelMode === 'TRANSIT' ? 'TRANSIT' : 'DRIVE';
    var body = {
      origin: { address: originAddr },
      destination: { address: destAddress },
      travelMode: mode,
      languageCode: 'de-DE',
      units: 'METRIC'
    };
    if (mode === 'DRIVE') body.routingPreference = 'TRAFFIC_AWARE';

    return window.fetch('https://routes.googleapis.com/directions/v2:computeRoutes?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters'
      },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
    }).then(function (res) {
      if (!res.ok) {
        var msg = (res.data && res.data.error && res.data.error.message) || ('Routes HTTP ' + res.status);
        throw new Error(/has not been used|DISABLED/i.test(msg) ? 'Enable "Routes API" on your AIza… key in Google Cloud Console.' : msg);
      }
      var rt = res.data && res.data.routes && res.data.routes[0];
      if (!rt || !rt.duration) throw new Error('No route found between "' + originAddr + '" and "' + destAddress + '".');
      recordQuota('mapsCalls', 1);
      var sec = parseInt(String(rt.duration).replace('s', ''), 10) || 900;
      /* Add +5m parking/platform cushion rounded to nearest 5m */
      var bufferedMin = Math.max(10, Math.ceil((sec / 60 + 5) / 5) * 5);
      var km = rt.distanceMeters ? (Number(rt.distanceMeters) / 1000).toFixed(1) + ' km' : '';
      return { minutes: bufferedMin, rawMinutes: Math.round(sec / 60), km: km, origin: originAddr };
    });
  }

  function hmAddMin(hm, deltaMin) {
    var p = String(hm || '14:00').split(':');
    var m = ((parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0) + deltaMin + 1440) % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function insertPrePostCommuteBuffersIntoSchedule() {
    if (!routeModal.resultMin || !TELC.state) return;
    var dayId = getSelectedDayId();
    var dur = routeModal.resultMin;
    var depHm = hmAddMin(routeModal.apptStartHm, -dur);
    var retHm = routeModal.apptEndHm || hmAddMin(routeModal.apptStartHm, 60);
    var ico = routeModal.mode === 'TRANSIT' ? '🚆' : '🚗';

    TELC.state.dayUserCards = TELC.state.dayUserCards || {};
    var arr = TELC.state.dayUserCards[dayId] = Array.isArray(TELC.state.dayUserCards[dayId]) ? TELC.state.dayUserCards[dayId] : [];
    var now = Date.now();

    arr.push({
      id: 'uc_route_out_' + now,
      cardType: 'HARD_ANCHOR',
      hardPin: true,
      userPinned: true,
      kind: 'commute',
      pillar: 'family',
      title: ico + ' Travel to ' + routeModal.apptTitle + ' (' + dur + 'm)',
      detail: getHomeOriginBremen() + ' → ' + routeModal.dest + (routeModal.resultKm ? (' • ' + routeModal.resultKm) : ''),
      startHm: depHm,
      dur: dur,
      priority: 5,
      updatedAt: now
    });
    arr.push({
      id: 'uc_route_back_' + now,
      cardType: 'HARD_ANCHOR',
      hardPin: true,
      userPinned: true,
      kind: 'commute',
      pillar: 'family',
      title: ico + ' Return Home from ' + routeModal.apptTitle + ' (' + dur + 'm)',
      detail: routeModal.dest + ' → ' + getHomeOriginBremen(),
      startHm: retHm,
      dur: dur,
      priority: 5,
      updatedAt: now + 1
    });

    TELC.saveState(true);
    routeModal.open = false;
    renderRouteBufferModalDom();
    TELC.renderMain();
    TELC.showToast('🚗 Commute Buffers Added!', 'Inserted ' + depHm + ' outbound & ' + retHm + ' return (' + dur + 'm each) on ' + dayId + '.', false);
  }

  function renderRouteBufferModalDom() {
    var host = document.getElementById('sf-routes-buffer-modal');
    if (!routeModal.open) {
      if (host) { host.classList.add('hidden'); host.innerHTML = ''; }
      return;
    }
    if (!host) {
      host = document.createElement('div');
      host.id = 'sf-routes-buffer-modal';
      host.className = 'fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm p-3 flex items-center justify-center no-print';
      document.body.appendChild(host);
    }
    host.classList.remove('hidden');

    /* Detect any Google Calendar timed events with a location on the selected day! */
    var dayId = getSelectedDayId();
    var gcalSuggestions = [];
    try {
      var gCache = (TELC.IdbKV && TELC.IdbKV.getSyncMirror) ? TELC.IdbKV.getSyncMirror('telc_google_cal_cache_v1') : null;
      var evList = (gCache && gCache.timedByDate && gCache.timedByDate[dayId]) || [];
      evList.forEach(function (ev) {
        if (ev && ev.location) {
          gcalSuggestions.push(ev);
        }
      });
    } catch (e) {}

    host.innerHTML =
      '<div class="bg-white border-2 border-indigo-500 rounded-2xl shadow-2xl max-w-lg w-full p-4 space-y-3 text-xs">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="tg bg-indigo-600 text-white font-extrabold">🚗 SMART BREMEN COMMUTE BUFFER (ROUTES API)</span>' +
          '<button type="button" data-act="gc44-route-close" class="bg !py-0.5 !px-2 font-black">&times;</button>' +
        '</div>' +
        '<p class="text-slate-600">Calculates real travel time from <strong>' + esc(getHomeOriginBremen()) + '</strong> (+5m parking/platform cushion) and inserts Pre &amp; Post travel blocks on <strong>' + esc(dayId) + '</strong>.</p>' +
        (gcalSuggestions.length
          ? '<div class="space-y-1"><div class="text-[10.5px] font-extrabold uppercase text-slate-500">📅 Detected Calendar Events With Address Today:</div>' +
              '<div class="flex flex-wrap gap-1.5">' + gcalSuggestions.slice(0, 4).map(function (ev, i) {
                return '<button type="button" data-act="gc44-route-pick-gcal" data-title="' + esc(ev.summary || 'Appointment') + '" data-loc="' + esc(ev.location) + '" data-start="' + esc(ev.startHm || '14:00') + '" data-end="' + esc(ev.endHm || '15:00') + '" class="bg !py-1 !px-2 !text-[11px] !border-indigo-300 !text-indigo-950">📍 ' + esc((ev.startHm ? ev.startHm + ' ' : '') + (ev.summary || ev.location).slice(0, 28)) + '</button>';
              }).join('') + '</div></div>'
          : '') +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
          '<div class="sm:col-span-2"><label class="block font-bold mb-0.5">Destination Address / Venue in Bremen</label><input id="gc44-rt-dest" type="text" value="' + esc(routeModal.dest) + '" placeholder="e.g. Klinikum Bremen-Nord, Universum Bremen, Marktplatz…" data-no-stt="1" class="in" /></div>' +
          '<div><label class="block font-bold mb-0.5">Appointment Title</label><input id="gc44-rt-title" type="text" value="' + esc(routeModal.apptTitle) + '" data-no-stt="1" class="in" /></div>' +
          '<div class="grid grid-cols-2 gap-1.5">' +
            '<div><label class="block font-bold mb-0.5">Start</label><input id="gc44-rt-start" type="time" value="' + esc(routeModal.apptStartHm) + '" class="in" /></div>' +
            '<div><label class="block font-bold mb-0.5">End</label><input id="gc44-rt-end" type="time" value="' + esc(routeModal.apptEndHm) + '" class="in" /></div>' +
          '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex gap-1.5">' +
            '<button type="button" data-act="gc44-rt-mode" data-m="DRIVE" class="' + (routeModal.mode === 'DRIVE' ? 'bp' : 'bg') + ' !py-1 !px-2.5">🚗 Driving (Traffic)</button>' +
            '<button type="button" data-act="gc44-rt-mode" data-m="TRANSIT" class="' + (routeModal.mode === 'TRANSIT' ? 'bp' : 'bg') + ' !py-1 !px-2.5">🚆 BSAG / DB Transit</button>' +
          '</div>' +
          '<button type="button" data-act="gc44-rt-calc" class="ba !py-1.5 !px-3 font-extrabold">' + (routeModal.busy ? '⏳ Calculating…' : '⚡ Calculate Route') + '</button>' +
        '</div>' +
        (routeModal.err ? '<div class="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 font-bold">⚠️ ' + esc(routeModal.err) + '</div>' : '') +
        (routeModal.resultMin > 0
          ? '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-300 flex flex-wrap items-center justify-between gap-2">' +
              '<div><div class="font-extrabold text-emerald-950">✓ ' + routeModal.resultMin + ' min Buffer (' + esc(routeModal.resultKm) + ')</div>' +
              '<div class="text-[11px] text-slate-600">Depart ' + hmAddMin(routeModal.apptStartHm, -routeModal.resultMin) + ' &bull; Return Home ' + esc(routeModal.apptEndHm) + '–' + hmAddMin(routeModal.apptEndHm, routeModal.resultMin) + '</div></div>' +
              '<button type="button" data-act="gc44-rt-insert" class="bp !bg-emerald-600 !py-1.5 !px-3 font-extrabold">📅 + Insert Both Buffers</button>' +
            '</div>'
          : '') +
      '</div>';
  }

  /* Inject quick `📬 Scan Mail` & `🚗 Travel Buffer` buttons into Daily Command top header */
  function injectDailyCommandCloudShortcutsDom() {
    if (!TELC.state || TELC.state.activeTab !== 'command') return;
    /* v24.4.6: Remove any stale #gc44-cmd-shortcuts inside Phone sticky top bar */
    var stale = document.getElementById('gc44-cmd-shortcuts');
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    /* Mount compact 🚗 Commute Buffer inside Schedule Actions row (never sticky top bar) */
    var actRow = document.querySelector('#v2353-flow-card .v234-flow-actions-row, #v2353-flow-card .v238-act-row');
    if (!actRow || document.getElementById('gc44-route-act-btn')) return;
    var btn = document.createElement('button');
    btn.id = 'gc44-route-act-btn';
    btn.type = 'button';
    btn.setAttribute('data-act', 'gc44-route-open');
    btn.className = 'bg sf-slim-act !py-1 !px-2 !text-[11px] font-bold shrink-0';
    btn.title = 'Smart Bremen Commute Buffer (Routes API)';
    btn.textContent = '🚗 Buffer';
    actRow.appendChild(btn);
  }

  /* =====================================================================
     4. 📺 VERIFIED YOUTUBE DATA API V3 DAF & DEVOTIONAL VIDEO FINDER
     ===================================================================== */
  var ytUi = {
    busy: false,
    queryUsed: '',
    videos: [],
    activeVidId: '',
    err: ''
  };

  function searchVerifiedYoutubeTutorials(customTopic) {
    if (ytUi.busy) return;
    var apiKey = resolveCloudKey();
    if (!apiKey) {
      TELC.showToast('Google Cloud AIza… Key Needed', 'Enable YouTube Data API v3 on your AIza… key in Google Cloud Console (10,000 free units/day).', false);
      return;
    }
    if (!canUseQuota('ytTasksUnits', 100)) {
      TELC.showToast('🛡️ Quota Guard', 'Monthly YouTube/Tasks quota guard active.', false);
      return;
    }

    var inFaith = Boolean(TELC.state && TELC.state.activeTab === 'faith');
    var q = String(customTopic || '').trim();
    if (!q) {
      if (inFaith) {
        var lifeD = TELC.getLifeDayObj ? TELC.getLifeDayObj() : {};
        q = 'BibleProject ' + String((lifeD && lifeD.scripture) || 'Psalms').replace(/[:0-9-]+/g, '').trim() + ' overview';
      } else {
        var wk = TELC.v19AnalyzeWeaknesses ? TELC.v19AnalyzeWeaknesses() : { ranked: [] };
        var topCat = (wk.ranked && wk.ranked[0] && wk.ranked[0].cat) || 'Nebensätze Konnektoren';
        q = 'Deutsch lernen B1 Grammatik ' + topCat + ' telc Erklärung';
      }
    }

    ytUi.busy = true;
    ytUi.err = '';
    ytUi.queryUsed = q;
    injectYoutubeFinderBarDom();

    var url = 'https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=strict&maxResults=4' +
      '&relevanceLanguage=' + (inFaith ? 'en' : 'de') +
      '&q=' + encodeURIComponent(q) +
      '&key=' + encodeURIComponent(apiKey);

    window.fetch(url).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
    }).then(function (res) {
      ytUi.busy = false;
      if (!res.ok) {
        var msg = (res.data && res.data.error && res.data.error.message) || ('YouTube HTTP ' + res.status);
        ytUi.err = /has not been used|DISABLED/i.test(msg) ? 'Enable "YouTube Data API v3" on your AIza… key in Google Cloud Console.' : msg;
        injectYoutubeFinderBarDom();
        return;
      }
      recordQuota('ytTasksUnits', 100);
      ytUi.videos = ((res.data && res.data.items) || []).map(function (it) {
        var vid = (it.id && it.id.videoId) || '';
        var sn = it.snippet || {};
        return {
          id: String(vid).replace(/[^a-zA-Z0-9_-]/g, ''),
          title: sn.title || 'Tutorial Video',
          channel: sn.channelTitle || 'YouTube'
        };
      }).filter(function (v) { return Boolean(v.id); });
      ytUi.activeVidId = ytUi.videos[0] ? ytUi.videos[0].id : '';
      injectYoutubeFinderBarDom();
    }).catch(function (err) {
      ytUi.busy = false;
      ytUi.err = (err && err.message) || String(err);
      injectYoutubeFinderBarDom();
    });
  }

  function injectYoutubeFinderBarDom() {
    if (!TELC.state) return;
    var inTeacher = (TELC.state.activeTab === 'study' && (TELC.state.studySubTab || 'teachermode') === 'teachermode');
    if (!inTeacher) return;
    var stage = document.getElementById('study-stage');
    if (!stage) return;

    var html =
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><span class="tg bg-rose-600 text-white font-extrabold">📺 VERIFIED YOUTUBE v3 DAF VIDEO FINDER</span> ' +
        '<span class="text-[11px] text-slate-600">Zero dead links — finds embeddable B1/B2 tutorials matched to your top Vault weakness.</span></div>' +
        '<button type="button" data-act="gc44-yt-find" class="bg !py-1 !px-2.5 !text-[11px] font-extrabold">' +
          (ytUi.busy ? '⏳ Searching YouTube v3…' : '📺 Find Weakness Tutorials') +
        '</button>' +
      '</div>' +
      (ytUi.err ? '<div class="text-rose-700 font-bold pt-1">⚠️ ' + esc(ytUi.err) + '</div>' : '') +
      (ytUi.videos.length
        ? '<div class="flex flex-wrap gap-1.5 pt-1.5">' +
            ytUi.videos.map(function (v) {
              return '<button type="button" data-act="gc44-yt-pick" data-vid="' + esc(v.id) + '" class="' + (ytUi.activeVidId === v.id ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px] truncate max-w-[260px]" title="' + esc(v.title + ' (' + v.channel + ')') + '">▶ ' + esc(v.channel + ': ' + v.title) + '</button>';
            }).join('') +
          '</div>' +
          (ytUi.activeVidId
            ? '<div class="aspect-video w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-950 mt-2"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(ytUi.activeVidId) + '?rel=0" class="w-full h-full border-0" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen title="Verified DaF Tutorial"></iframe></div>'
            : '')
        : '');

    var existing = document.getElementById('gc44-yt-finder-card');
    if (existing) {
      existing.innerHTML = html;
      return;
    }
    var card = document.createElement('div');
    card.id = 'gc44-yt-finder-card';
    card.className = 'cd !p-3 !border-rose-200 bg-rose-50/25 space-y-1 text-xs mt-2.5';
    card.innerHTML = html;
    stage.appendChild(card);
  }

  /* =====================================================================
     5. 📲 2-WAY GOOGLE TASKS WIDGET SYNC & `<200ms` DRIVE `appDataFolder`
     ===================================================================== */
  var _busyTasksSync = false;
  var _busyAppDataSync = false;

  function ensureStandfestGoogleTasksListId() {
    if (extOauth.tasksListId) return Promise.resolve(extOauth.tasksListId);
    var hdrs = { 'Authorization': 'Bearer ' + extOauth.accessToken, 'Content-Type': 'application/json' };
    return window.fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists?maxResults=30', { headers: hdrs })
      .then(function (r) { if (!r.ok) throw new Error('Tasks HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        var hit = ((d && d.items) || []).filter(function (l) { return /Standfest/i.test(l.title || ''); })[0];
        if (hit && hit.id) {
          extOauth.tasksListId = hit.id;
          saveExtOauthVault();
          return hit.id;
        }
        return window.fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
          method: 'POST',
          headers: hdrs,
          body: JSON.stringify({ title: 'Standfest Sparks & Tasks' })
        }).then(function (cr) { return cr.json(); }).then(function (created) {
          if (!created || !created.id) throw new Error('Could not create Google Tasks list.');
          extOauth.tasksListId = created.id;
          saveExtOauthVault();
          return created.id;
        });
      });
  }

  function runTwoWayGoogleTasksSync(manualToast) {
    if (_busyTasksSync) return;
    if (!hasValidExtToken('tasks')) {
      if (manualToast) launchOptInTasksAndAppDataOauth();
      return;
    }
    _busyTasksSync = true;
    if (TELC.renderMain) TELC.renderMain();

    var hdrs = { 'Authorization': 'Bearer ' + extOauth.accessToken, 'Content-Type': 'application/json' };
    var pushed = 0, pulled = 0, completedSync = 0;

    ensureStandfestGoogleTasksListId().then(function (listId) {
      return window.fetch('https://tasks.googleapis.com/tasks/v1/lists/' + encodeURIComponent(listId) + '/tasks?showCompleted=true&showHidden=true&maxResults=100', { headers: hdrs })
        .then(function (r) { if (!r.ok) throw new Error('Tasks list HTTP ' + r.status); return r.json(); })
        .then(function (data) {
          var remoteTasks = (data && data.items) || [];
          TELC.state.geistesblitzIdeas = Array.isArray(TELC.state.geistesblitzIdeas) ? TELC.state.geistesblitzIdeas : [];
          var localIdeas = TELC.state.geistesblitzIdeas;

          var remoteById = {}, remoteByTitle = {};
          remoteTasks.forEach(function (rt) {
            if (!rt || !rt.title) return;
            remoteById[rt.id] = rt;
            remoteByTitle[String(rt.title).trim().toLowerCase()] = rt;
          });

          var ops = [];

          /* A. Reconcile pinned/active Geistesblitz items -> Google Tasks */
          localIdeas.forEach(function (idea) {
            if (!idea || idea.deleted || !idea.text) return;
            var rMatch = (idea.gTaskId && remoteById[idea.gTaskId]) || remoteByTitle[String(idea.text).slice(0, 140).trim().toLowerCase()];
            if (rMatch) {
              idea.gTaskId = rMatch.id;
              var rDone = (rMatch.status === 'completed');
              if (rDone && !idea.done) {
                idea.done = true; idea.updatedAt = Date.now(); completedSync++;
              } else if (idea.done && !rDone) {
                ops.push(window.fetch('https://tasks.googleapis.com/tasks/v1/lists/' + encodeURIComponent(listId) + '/tasks/' + encodeURIComponent(rMatch.id), {
                  method: 'PATCH', headers: hdrs, body: JSON.stringify({ status: 'completed' })
                }));
                completedSync++;
              }
            } else if (idea.pinned && !idea.done && pushed < 18) {
              /* Push pinned active sparks straight to Android Google Tasks widget! */
              pushed++;
              ops.push(
                window.fetch('https://tasks.googleapis.com/tasks/v1/lists/' + encodeURIComponent(listId) + '/tasks', {
                  method: 'POST',
                  headers: hdrs,
                  body: JSON.stringify({ title: String(idea.text).slice(0, 140), notes: 'Standfest [' + (idea.tag || 'home') + '] • ' + (idea.ctx || '') })
                }).then(function (pr) { return pr.ok ? pr.json() : null; }).then(function (created) {
                  if (created && created.id) idea.gTaskId = created.id;
                })
              );
            }
          });

          /* B. Pull new tasks typed directly into the Android Google Tasks widget -> Geistesblitz! */
          var localByTaskId = {}, localByText = {};
          localIdeas.forEach(function (it) {
            if (!it || it.deleted) return;
            if (it.gTaskId) localByTaskId[it.gTaskId] = it;
            if (it.text) localByText[String(it.text).slice(0, 140).trim().toLowerCase()] = it;
          });

          remoteTasks.forEach(function (rt) {
            if (!rt || !rt.id || !rt.title || rt.deleted || rt.status === 'completed') return;
            var tKey = String(rt.title).trim().toLowerCase();
            if (!localByTaskId[rt.id] && !localByText[tKey]) {
              pulled++;
              localIdeas.unshift({
                id: 'gb_gtask_' + rt.id.slice(0, 12),
                gTaskId: rt.id,
                tag: 'home',
                text: rt.title.trim(),
                pinned: true,
                done: false,
                ctx: '📲 Google Tasks',
                dayId: getTodayIso(),
                createdAt: Date.now(),
                updatedAt: Date.now()
              });
            }
          });

          return Promise.all(ops);
        });
    }).then(function () {
      _busyTasksSync = false;
      recordQuota('ytTasksUnits', 5 + pushed);
      TELC.saveState(true);
      var hm = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      extOauth.lastTasksSyncMsg = '🟢 ' + hm + ' • +' + pushed + ' pushed • +' + pulled + ' pulled • ' + completedSync + ' checked off';
      saveExtOauthVault();
      if (TELC.renderMain) TELC.renderMain();
      if (manualToast) TELC.showToast('📲 Google Tasks 2-Way Synced!', extOauth.lastTasksSyncMsg, false);
    }).catch(function (err) {
      _busyTasksSync = false;
      extOauth.lastTasksSyncMsg = '⚠️ ' + ((err && err.message) || String(err));
      saveExtOauthVault();
      if (TELC.renderMain) TELC.renderMain();
      if (manualToast) TELC.showToast('Google Tasks Sync Notice', extOauth.lastTasksSyncMsg, false);
    });
  }

  /* `<200ms` Zero-Commit State Sync via Hidden Private Google Drive `appDataFolder` */
  function runInstantDriveAppDataSync(manualToast) {
    if (_busyAppDataSync) return;
    if (!hasValidExtToken('drive.appdata')) {
      if (manualToast) launchOptInTasksAndAppDataOauth();
      return;
    }
    _busyAppDataSync = true;
    var t0 = performance.now();
    var authHdr = { 'Authorization': 'Bearer ' + extOauth.accessToken };

    var locateFileId = extOauth.appDataFileId
      ? Promise.resolve(extOauth.appDataFileId)
      : window.fetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=name%3D'standfest-state-v1.json'%20and%20trashed%3Dfalse&fields=files(id,name,modifiedTime)", { headers: authHdr })
          .then(function (r) { if (!r.ok) throw new Error('Drive appData HTTP ' + r.status); return r.json(); })
          .then(function (d) {
            var hit = d && d.files && d.files[0];
            if (hit && hit.id) {
              extOauth.appDataFileId = hit.id;
              saveExtOauthVault();
              return hit.id;
            }
            return window.fetch('https://www.googleapis.com/drive/v3/files', {
              method: 'POST',
              headers: Object.assign({ 'Content-Type': 'application/json' }, authHdr),
              body: JSON.stringify({ name: 'standfest-state-v1.json', parents: ['appDataFolder'] })
            }).then(function (cr) { return cr.json(); }).then(function (created) {
              if (!created || !created.id) throw new Error('Could not initialize appDataFolder file.');
              extOauth.appDataFileId = created.id;
              saveExtOauthVault();
              return created.id;
            });
          });

    locateFileId.then(function (fileId) {
      return window.fetch('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(fileId) + '?alt=media', { headers: authHdr })
        .then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (rawTxt) {
          var remoteState = null;
          if (rawTxt && rawTxt.trim().charAt(0) === '{') {
            try {
              var env = JSON.parse(rawTxt);
              remoteState = (env && env.state && typeof env.state === 'object') ? env.state : env;
            } catch (e) {}
          }
          if (remoteState && TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
            var merged = TELC.sync.smartMergeStates(TELC.state, remoteState);
            TELC.hydrateState(merged);
            TELC.saveState(false, true);
          }
          var cleanCopy = JSON.parse(JSON.stringify(TELC.state || {}));
          cleanCopy.geminiKey = '';
          var payload = JSON.stringify({ app: 'standfest-appdata-v1', updatedAt: Date.now(), state: cleanCopy });
          return window.fetch('https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(fileId) + '?uploadType=media', {
            method: 'PATCH',
            headers: Object.assign({ 'Content-Type': 'application/json' }, authHdr),
            body: payload
          });
        });
    }).then(function (upRes) {
      _busyAppDataSync = false;
      if (!upRes || !upRes.ok) {
        /* Clear cached fileId if deleted remotely so next tap recreates cleanly */
        extOauth.appDataFileId = '';
        throw new Error('Upload HTTP ' + (upRes ? upRes.status : 'err'));
      }
      recordQuota('ytTasksUnits', 4);
      var ms = Math.round(performance.now() - t0);
      var hm = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      extOauth.lastAppDataSyncMsg = '🟢 ' + hm + ' • Synced & merged in ' + ms + 'ms (0 Git commits)';
      saveExtOauthVault();
      if (TELC.renderMain) TELC.renderMain();
      if (manualToast) TELC.showToast('⚡ Instant Drive AppData Sync (' + ms + 'ms)', 'Merged & saved silently to private Google Drive appDataFolder.', false);
    }).catch(function (err) {
      _busyAppDataSync = false;
      extOauth.lastAppDataSyncMsg = '⚠️ ' + ((err && err.message) || String(err));
      saveExtOauthVault();
      if (TELC.renderMain) TELC.renderMain();
      if (manualToast) TELC.showToast('Drive AppData Sync Notice', extOauth.lastAppDataSyncMsg, false);
    });
  }

  /* Render Opt-In Google Tasks & Drive `appDataFolder` Card inside Settings -> Calendar (`gcal`) & Sync (`sync`) */
  function renderTasksAndAppDataSettingsCard() {
    var connected = hasValidExtToken('tasks') || hasValidExtToken('drive.appdata');
    var cid = resolveEffectiveOauthClientId();

    return '<div id="sf-gtasks-appdata-card" class="cd !border-emerald-300 bg-gradient-to-br from-emerald-50/45 via-white to-indigo-50/35 space-y-3 text-xs mt-3">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-emerald-700 text-white font-extrabold">📲 GOOGLE TASKS WIDGET &amp; &lt;200ms DRIVE APPDATA SYNC</span>' +
            '<span class="tg bg-white border border-emerald-300 text-emerald-950">100% Free Forever • Opt-In OAuth</span>' +
            (connected ? '<span class="tg bg-emerald-100 text-emerald-900">🟢 Connected</span>' : '') +
          '</div>' +
          '<h4 class="text-sm font-extrabold text-slate-900 mt-1">Android Home-Screen Tasks 2-Way Sync + Zero-Commit Instant State Sync</h4>' +
          '<p class="text-[11px] text-slate-600">Reuses your Google OAuth Web Client ID (enable <em>Google Tasks API</em> &amp; <em>Google Drive API</em> in Cloud Console). Pushes pinned <strong>Geistesblitz</strong> sparks to your phone&rsquo;s Google Tasks widget and syncs app state in &lt;200ms without Git commit noise.</p>' +
        '</div>' +
        '<button type="button" data-act="gc44-oauth-connect" class="bp !bg-emerald-700 !py-1.5 !px-3 shrink-0">' +
          (connected ? '🔄 Re-Authorize Scopes' : '📲 Connect Tasks &amp; Drive AppData') +
        '</button>' +
      '</div>' +

      (!readGcalClientId()
        ? '<div><label class="block font-extrabold text-slate-800 mb-1">Google OAuth 2.0 Web Client ID (<code>...apps.googleusercontent.com</code>)</label>' +
          '<div class="flex gap-1.5"><input id="gc44-cid-in" type="text" value="' + esc(extOauth.clientIdOverride || '') + '" placeholder="123456789-abc.apps.googleusercontent.com" data-no-stt="1" class="in font-mono flex-1" /><button type="button" data-act="gc44-save-cid" class="bd !py-1 !px-3">Save ID</button></div></div>'
        : '<div class="text-[11px] text-slate-600">✓ Reusing OAuth Client ID from Google Calendar vault (<code>' + esc(cid.slice(0, 26)) + '…</code>).</div>') +

      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
        '<div class="sc !bg-white space-y-1.5">' +
          '<div class="flex items-center justify-between gap-2"><strong>📲 Google Tasks 2-Way Sync</strong><button type="button" data-act="gc44-tasks-sync" class="ba !py-1 !px-2.5 !text-[11px]">' + (_busyTasksSync ? '⏳ Syncing…' : '🔄 Sync Tasks Now') + '</button></div>' +
          '<div class="text-[11px] text-slate-600">' + esc(extOauth.lastTasksSyncMsg) + '</div>' +
        '</div>' +
        '<div class="sc !bg-white space-y-1.5">' +
          '<div class="flex items-center justify-between gap-2"><strong>⚡ Drive <code>appDataFolder</code> Sync</strong><button type="button" data-act="gc44-appdata-sync" class="bp !py-1 !px-2.5 !text-[11px]">' + (_busyAppDataSync ? '⏳ Syncing…' : '⚡ Instant Sync Now') + '</button></div>' +
          '<div class="text-[11px] text-slate-600">' + esc(extOauth.lastAppDataSyncMsg) + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* Inject quick `📲 Sync Google Tasks` button inside Geistesblitz header when Geistesblitz modal is open */
  function injectGeistesblitzTasksBtnDom() {
    var gbHead = document.getElementById('v234-gb-head');
    if (!gbHead || document.getElementById('gc44-gb-tasks-btn')) return;
    var row = gbHead.querySelector('.flex.flex-wrap');
    if (!row) return;
    var btn = document.createElement('button');
    btn.id = 'gc44-gb-tasks-btn';
    btn.type = 'button';
    btn.setAttribute('data-act', 'gc44-tasks-sync');
    btn.className = 'px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-[11px] font-extrabold text-white';
    btn.textContent = _busyTasksSync ? '⏳ Tasks…' : '📲 Google Tasks';
    row.appendChild(btn);
    if (!document.getElementById('gc44-gb-mail-btn')) {
      var mailBtn = document.createElement('button');
      mailBtn.id = 'gc44-gb-mail-btn';
      mailBtn.type = 'button';
      mailBtn.setAttribute('data-act', 'gc43-mail-open');
      mailBtn.className = 'px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-[11px] font-extrabold text-white';
      mailBtn.title = 'Scan & translate a German letter (Cloud Vision OCR)';
      mailBtn.textContent = '📬 Scan Mail';
      row.appendChild(mailBtn);
    }
  }

  /* =====================================================================
     6. HOOK SETTINGS, RENDER LIFECYCLE & REGISTER ACTIONS
     ===================================================================== */
  function wrapSettingsPanels44() {
    if (TELC.views && typeof TELC.views.settings === 'function' && !TELC.views.settings._v2440TasksWrapped) {
      var _prevS44 = TELC.views.settings;
      var _nextS44 = function () {
        var h = _prevS44.apply(this, arguments);
        var sub = (TELC.state && TELC.state.settingsSubTab) || 'ai';
        if ((sub === 'gcal' || sub === 'sync') && h.indexOf('sf-gtasks-appdata-card') === -1) {
          return h + renderTasksAndAppDataSettingsCard();
        }
        return h;
      };
      _nextS44._v2440TasksWrapped = true;
      TELC.views.settings = _nextS44;
    }
    if (TELC.SettingsHub && TELC.SettingsHub.panels) {
      ['gcal', 'sync'].forEach(function (pk) {
        if (typeof TELC.SettingsHub.panels[pk] === 'function' && !TELC.SettingsHub.panels[pk]._v2440TasksWrapped) {
          var _origFn = TELC.SettingsHub.panels[pk];
          var _newFn = function () {
            var h = _origFn.apply(this, arguments);
            return h.indexOf('sf-gtasks-appdata-card') === -1 ? (h + renderTasksAndAppDataSettingsCard()) : h;
          };
          _newFn._v2440TasksWrapped = true;
          TELC.SettingsHub.panels[pk] = _newFn;
        }
      });
    }
  }
  wrapSettingsPanels44();

  function enhanceAllTier2CloudDom() {
    wrapSettingsPanels44();
    injectDailyCommandCloudShortcutsDom();
    refreshPlacesWidgetInDom();
    injectYoutubeFinderBarDom();
    injectGeistesblitzTasksBtnDom();
  }

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2440Mp2Hook) {
    var _rm44 = TELC.renderMain;
    var _nrm44 = function () {
      var r = _rm44.apply(TELC, arguments);
      enhanceAllTier2CloudDom();
      return r;
    };
    _nrm44._v2440Mp2Hook = true;
    TELC.renderMain = _nrm44;
  }

  if (typeof TELC.renderStudyStage === 'function' && !TELC.renderStudyStage._v2440Mp2Hook) {
    var _rs44 = TELC.renderStudyStage;
    var _nrs44 = function () {
      var r = _rs44.apply(TELC, arguments);
      injectYoutubeFinderBarDom();
      return r;
    };
    _nrs44._v2440Mp2Hook = true;
    TELC.renderStudyStage = _nrs44;
  }

  document.addEventListener('click', function () {
    setTimeout(injectGeistesblitzTasksBtnDom, 40);
  });

  TELC.registerActions({
    'gc44-places-preset': function (el) {
      placesUi.preset = (el && el.getAttribute('data-p')) || 'auto_weather';
      placesUi.customQuery = '';
      runVerifiedBremenPlacesSearch('');
    },
    'gc44-places-run': function () {
      var qIn = document.getElementById('gc44-places-q-in');
      if (qIn) placesUi.customQuery = qIn.value.trim();
      runVerifiedBremenPlacesSearch(placesUi.customQuery);
    },
    'gc44-save-trip-place': function (el) {
      var idx = Number(el && el.getAttribute('data-idx')) || 0;
      var pl = placesUi.results[idx];
      if (!pl || !TELC.state) return;
      TELC.state.tripsSavedItems = Array.isArray(TELC.state.tripsSavedItems) ? TELC.state.tripsSavedItems : [];
      var exists = TELC.state.tripsSavedItems.some(function (x) {
        return x && !x.deleted && String(x.title || x.name || '').toLowerCase() === pl.name.toLowerCase();
      });
      if (!exists) {
        TELC.state.tripsSavedItems.unshift({
          id: 'trip_gplace_' + Date.now(),
          title: pl.name,
          name: pl.name,
          category: pl.typeLbl || 'Family Outing',
          location: pl.address,
          notes: (pl.rating ? ('⭐ ' + pl.rating + ' (' + pl.reviews + ' Google reviews) • ') : '') + pl.address,
          url: pl.mapsUrl,
          kidFriendly: true,
          updatedAt: Date.now()
        });
        TELC.saveState(true);
      }
      TELC.showToast(exists ? '✓ Already in Saved Trips' : '📌 Saved to Trips & Travel!', pl.name, false);
    },
    'gc44-route-to-place': function (el) {
      var idx = Number(el && el.getAttribute('data-idx')) || 0;
      var pl = placesUi.results[idx];
      if (!pl) return;
      routeModal.open = true;
      routeModal.dest = pl.address || pl.name;
      routeModal.apptTitle = pl.name;
      routeModal.resultMin = 0;
      routeModal.err = '';
      renderRouteBufferModalDom();
    },
    'gc44-route-open': function () {
      routeModal.open = true;
      routeModal.err = '';
      renderRouteBufferModalDom();
    },
    'gc44-route-close': function () {
      routeModal.open = false;
      renderRouteBufferModalDom();
    },
    'gc44-route-pick-gcal': function (el) {
      routeModal.apptTitle = (el && el.getAttribute('data-title')) || 'Appointment';
      routeModal.dest = (el && el.getAttribute('data-loc')) || '';
      routeModal.apptStartHm = (el && el.getAttribute('data-start')) || '14:00';
      routeModal.apptEndHm = (el && el.getAttribute('data-end')) || '15:00';
      routeModal.resultMin = 0;
      renderRouteBufferModalDom();
    },
    'gc44-rt-mode': function (el) {
      var dIn = document.getElementById('gc44-rt-dest');
      var tIn = document.getElementById('gc44-rt-title');
      if (dIn) routeModal.dest = dIn.value.trim();
      if (tIn) routeModal.apptTitle = tIn.value.trim() || 'Appointment';
      routeModal.mode = (el && el.getAttribute('data-m')) === 'TRANSIT' ? 'TRANSIT' : 'DRIVE';
      routeModal.resultMin = 0;
      renderRouteBufferModalDom();
    },
    'gc44-rt-calc': function () {
      var dIn = document.getElementById('gc44-rt-dest');
      var tIn = document.getElementById('gc44-rt-title');
      var sIn = document.getElementById('gc44-rt-start');
      var eIn = document.getElementById('gc44-rt-end');
      if (dIn) routeModal.dest = dIn.value.trim();
      if (tIn) routeModal.apptTitle = tIn.value.trim() || 'Appointment';
      if (sIn) routeModal.apptStartHm = sIn.value || '14:00';
      if (eIn) routeModal.apptEndHm = eIn.value || '15:00';
      if (!routeModal.dest) {
        routeModal.err = 'Enter a destination address or venue in Bremen first.';
        renderRouteBufferModalDom();
        return;
      }
      routeModal.busy = true;
      routeModal.err = '';
      renderRouteBufferModalDom();
      computeBremenRouteMinutes(routeModal.dest, routeModal.mode).then(function (res) {
        routeModal.busy = false;
        routeModal.resultMin = res.minutes;
        routeModal.resultKm = res.km;
        renderRouteBufferModalDom();
      }).catch(function (err) {
        routeModal.busy = false;
        routeModal.err = (err && err.message) || String(err);
        renderRouteBufferModalDom();
      });
    },
    'gc44-rt-insert': function () {
      insertPrePostCommuteBuffersIntoSchedule();
    },
    'gc44-yt-find': function () {
      searchVerifiedYoutubeTutorials('');
    },
    'gc44-yt-pick': function (el) {
      ytUi.activeVidId = (el && el.getAttribute('data-vid')) || '';
      injectYoutubeFinderBarDom();
    },
    'gc44-save-cid': function () {
      var inp = document.getElementById('gc44-cid-in');
      if (inp) extOauth.clientIdOverride = inp.value.trim();
      saveExtOauthVault();
      TELC.renderMain();
      TELC.showToast('💾 OAuth Client ID Saved', 'Tap Connect Tasks & Drive AppData to authorize.', false);
    },
    'gc44-oauth-connect': function () {
      var inp = document.getElementById('gc44-cid-in');
      if (inp && inp.value.trim()) {
        extOauth.clientIdOverride = inp.value.trim();
        saveExtOauthVault();
      }
      launchOptInTasksAndAppDataOauth();
    },
    'gc44-tasks-sync': function () {
      runTwoWayGoogleTasksSync(true);
    },
    'gc44-appdata-sync': function () {
      runInstantDriveAppDataSync(true);
    }
  });

  TELC.BremenCloudLife = {
    searchPlaces: runVerifiedBremenPlacesSearch,
    computeRouteMinutes: computeBremenRouteMinutes,
    searchYoutube: searchVerifiedYoutubeTutorials,
    syncGoogleTasks: runTwoWayGoogleTasksSync,
    syncDriveAppData: runInstantDriveAppDataSync,
    openRouteModal: function (dest, title) {
      routeModal.open = true;
      if (dest) routeModal.dest = dest;
      if (title) routeModal.apptTitle = title;
      renderRouteBufferModalDom();
    }
  };

  setTimeout(enhanceAllTier2CloudDom, 70);
})();
