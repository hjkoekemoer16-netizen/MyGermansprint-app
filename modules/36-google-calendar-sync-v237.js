/* =====================================================================
   MODULE 36 (Standfest v23.7): GOOGLE SIGN-IN (OAUTH 2.0) & TWO-WAY
   FAMILY GOOGLE CALENDAR SYNC
   - Strict-CSP `script-src 'self'` Vanilla OAuth 2.0 (Popup + PWA Redirect)
   - Isolated Credential Vault: localStorage['telc_google_cal_vault_v1']
   - Family Calendar <select> Picker, DaySolver HARD_ANCHOR Pull &
     Deduplicated Appointment / Trip / Birthday Push + Native Android Alarms
   ===================================================================== */
/* __V237_MP5_GOOGLE_CALENDAR_SYNC__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var VAULT_KEY = 'telc_google_cal_vault_v1';
  var CACHE_KEY = 'telc_google_cal_cache_v1';
  var OAUTH_SCOPES = [
    'https://www.googleapis.com/auth/calendar.readonly',
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/userinfo.email'
  ].join(' ');

  var DEFAULT_VAULT = {
    clientId: '',
    accessToken: '',
    expiresAt: 0,
    email: '',
    selectedCalId: 'primary',
    selectedCalName: 'Primary Calendar',
    calendars: [],
    autoSyncMin: 15,        /* 0 (manual) | 15 | 30 | 60 */
    pullTimed: true,
    pullAllDay: true,
    pushApptsAndTrips: true,
    pushBirthdays: true,
    bdayNativeAlarms: true,
    oauthStateNonce: '',
    returnToSettings: false,
    lastSyncAt: 0,
    lastSyncSummary: 'Not synced yet'
  };

  /* Synced lightweight mapping metadata (contains NO tokens or secrets — only StandfestID -> GCalEventID) */
  TELC.registerDefaults({
    gcalEventMap: {}
  });

  function loadVault() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(VAULT_KEY) : null;
      return Object.assign({}, DEFAULT_VAULT, raw ? (JSON.parse(raw) || {}) : {});
    } catch (e) {
      return Object.assign({}, DEFAULT_VAULT);
    }
  }

  function saveVault(v) {
    try {
      if (window.localStorage) window.localStorage.setItem(VAULT_KEY, JSON.stringify(v));
    } catch (e) {}
  }

  function loadEventCache() {
    var mirror = (TELC.IdbKV && TELC.IdbKV.getSyncMirror) ? TELC.IdbKV.getSyncMirror(CACHE_KEY) : null;
    if (mirror && typeof mirror === 'object' && mirror.timedByDate) return mirror;
    try {
      var raw = window.localStorage ? window.localStorage.getItem(CACHE_KEY) : null;
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object') {
        if (TELC.IdbKV) {
          TELC.IdbKV.set(CACHE_KEY, parsed).then(function (ok) {
            if (ok && window.localStorage) { try { window.localStorage.removeItem(CACHE_KEY); } catch (e) {} }
          });
        }
        return parsed;
      }
    } catch (e) {}
    return { timedByDate: {}, allDayByDate: {} };
  }

  function saveEventCache(c) {
    if (TELC.IdbKV) {
      TELC.IdbKV.set(CACHE_KEY, c);
      try { if (window.localStorage) window.localStorage.removeItem(CACHE_KEY); } catch (e) {}
      return;
    }
    try {
      if (TELC.SafeStorage) TELC.SafeStorage.setItem(CACHE_KEY, JSON.stringify(c));
      else if (window.localStorage) window.localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch (e) {}
  }

  var vault = loadVault();
  var evCache = loadEventCache();
  if (TELC.IdbKV && !evCache.updatedAt) {
    TELC.IdbKV.get(CACHE_KEY).then(function (idbCached) {
      if (idbCached && typeof idbCached === 'object' && idbCached.timedByDate && !evCache.updatedAt) {
        evCache = idbCached;
        if (TELC.state && TELC.state.activeTab === 'command' && typeof TELC.renderMain === 'function') {
          TELC.renderMain();
        }
      }
    });
  }
  var ui = {
    guideOpen: !vault.clientId,
    busyAuth: false,
    busyList: false,
    busySync: false,
    popupRef: null
  };

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function isStandalonePwa() {
    return Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true ||
      document.documentElement.getAttribute('data-standalone') === 'true'
    );
  }

  function computeRedirectUri() {
    return window.location.origin + window.location.pathname;
  }

  function computeOriginUri() {
    return window.location.origin;
  }

  function hasValidToken() {
    return Boolean(vault.accessToken && vault.expiresAt > Date.now() + 30000);
  }

  function randomHex(n) {
    var b = new Uint8Array(n || 12);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
    else for (var i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(b, function (x) { return x.toString(16).padStart(2, '0'); }).join('');
  }

  /* =====================================================================
     1. BOOT-TIME OAUTH 2.0 CALLBACK INTERCEPTOR (POPUP & REDIRECT FLOWS)
     ===================================================================== */
  (function interceptOAuthHashOnBoot() {
    var h = String(window.location.hash || '');
    if (h.indexOf('access_token=') === -1 || h.indexOf('sf_gcal_') === -1) return;
    try {
      var params = new URLSearchParams(h.replace(/^#/, ''));
      var tok = params.get('access_token') || '';
      var stParam = params.get('state') || '';
      var expSec = Number(params.get('expires_in')) || 3599;
      if (!tok || stParam.indexOf('sf_gcal_') !== 0) return;

      /* Clean URL bar immediately so token never lingers in browser history */
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
      }

      /* If opened as a Desktop OAuth popup, hand token back to opener & close cleanly */
      if (window.opener && window.opener !== window && !window.opener.closed) {
        try {
          window.opener.postMessage({
            type: 'SF_GCAL_OAUTH_TOKEN',
            accessToken: tok,
            expiresIn: expSec,
            state: stParam
          }, window.location.origin);
          setTimeout(function () { window.close(); }, 120);
          return;
        } catch (e) {}
      }

      /* Full-page redirect flow (Android PWA / Mobile Chrome) */
      if (!vault.oauthStateNonce || stParam === vault.oauthStateNonce) {
        vault.accessToken = tok;
        vault.expiresAt = Date.now() + expSec * 1000;
        vault.oauthStateNonce = '';
        var reopenGcal = Boolean(vault.returnToSettings);
        vault.returnToSettings = false;
        saveVault(vault);

        setTimeout(function () {
          if (reopenGcal && TELC.state) {
            TELC.state.activeTab = 'settings';
            TELC.state.settingsSubTab = 'gcal';
          }
          completePostLoginSetup();
        }, 250);
      }
    } catch (e) {}
  })();

  window.addEventListener('message', function (ev) {
    if (ev.origin !== window.location.origin) return;
    var msg = ev.data || {};
    if (msg.type !== 'SF_GCAL_OAUTH_TOKEN' || !msg.accessToken) return;
    if (vault.oauthStateNonce && msg.state !== vault.oauthStateNonce) return;
    ui.busyAuth = false;
    vault.accessToken = String(msg.accessToken);
    vault.expiresAt = Date.now() + (Number(msg.expiresIn) || 3599) * 1000;
    vault.oauthStateNonce = '';
    saveVault(vault);
    completePostLoginSetup();
  });

  function startGoogleSignIn(useRedirectFallback) {
    syncDomInputsToVault();
    var cid = String(vault.clientId || '').trim();
    if (!cid || cid.indexOf('.apps.googleusercontent.com') === -1) {
      ui.guideOpen = true;
      TELC.renderMain();
      TELC.showToast('Paste Google OAuth Client ID First', 'Follow the 4-step guide below to create your free Web Client ID.', false);
      return;
    }

    var stateNonce = 'sf_gcal_' + randomHex(10);
    vault.oauthStateNonce = stateNonce;
    vault.returnToSettings = true;
    saveVault(vault);

    var authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' + [
      'client_id=' + encodeURIComponent(cid),
      'redirect_uri=' + encodeURIComponent(computeRedirectUri()),
      'response_type=token',
      'scope=' + encodeURIComponent(OAUTH_SCOPES),
      'include_granted_scopes=true',
      'state=' + encodeURIComponent(stateNonce),
      vault.email ? ('login_hint=' + encodeURIComponent(vault.email)) : 'prompt=select_account'
    ].join('&');

    if (useRedirectFallback || isPhone() || isStandalonePwa()) {
      window.location.assign(authUrl);
      return;
    }

    ui.busyAuth = true;
    TELC.renderMain();
    var w = 520, h = 640;
    var left = Math.max(0, Math.round(window.screenX + (window.outerWidth - w) / 2));
    var top = Math.max(0, Math.round(window.screenY + (window.outerHeight - h) / 2));
    var pop = window.open(authUrl, 'standfest_gcal_oauth', 'width=' + w + ',height=' + h + ',left=' + left + ',top=' + top);
    if (!pop) {
      /* Popup blocked -> smoothly fall back to standard redirect */
      window.location.assign(authUrl);
      return;
    }
    ui.popupRef = pop;
    var chk = setInterval(function () {
      if (!ui.popupRef || ui.popupRef.closed) {
        clearInterval(chk);
        if (ui.busyAuth) {
          ui.busyAuth = false;
          TELC.renderMain();
        }
      }
    }, 800);
  }

  function disconnectGoogleAccount() {
    var tok = vault.accessToken;
    vault.accessToken = '';
    vault.expiresAt = 0;
    vault.email = '';
    vault.lastSyncSummary = 'Disconnected';
    saveVault(vault);
    if (tok) {
      window.fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(tok), {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }).catch(function () {});
    }
    TELC.renderMain();
    TELC.showToast('🔌 Google Account Disconnected', 'Cleared OAuth token from local vault (cached schedule intact).', false);
  }

  function gcalFetch(url, opts) {
    if (!hasValidToken()) {
      return Promise.reject(new Error('Google session expired — tap "🔑 Sign In / Refresh Token" to reconnect in 1 tap.'));
    }
    var init = Object.assign({ method: 'GET' }, opts || {});
    init.headers = Object.assign({
      'Authorization': 'Bearer ' + vault.accessToken,
      'Accept': 'application/json'
    }, init.headers || {});
    return window.fetch(url, init).then(function (r) {
      if (r.status === 401) {
        vault.accessToken = '';
        vault.expiresAt = 0;
        saveVault(vault);
        throw new Error('Token expired (HTTP 401) — tap Sign In to refresh.');
      }
      if (r.status === 204) return null;
      return r.json().then(function (js) {
        if (!r.ok) {
          var msg = (js && js.error && js.error.message) ? js.error.message : ('Google API HTTP ' + r.status);
          throw new Error(msg);
        }
        return js;
      });
    });
  }

  function completePostLoginSetup() {
    /* 1. Fetch user email + 2. Fetch Calendar List + 3. Run initial Two-Way Sync */
    gcalFetch('https://www.googleapis.com/oauth2/v2/userinfo').then(function (u) {
      if (u && u.email) {
        vault.email = String(u.email);
        saveVault(vault);
      }
    }).catch(function () {}).then(function () {
      return fetchCalendarList(true);
    }).then(function () {
      TELC.showToast('🟢 Google Calendar Connected!', 'Select your Family Calendar below and tap Two-Way Sync.', false);
      runTwoWaySync(false);
    }).catch(function (err) {
      TELC.renderMain();
      TELC.showToast('Google Calendar Notice', err && err.message ? err.message : String(err), false);
    });
  }

  function fetchCalendarList(silent) {
    if (!hasValidToken()) return Promise.resolve();
    ui.busyList = true;
    if (!silent) TELC.renderMain();
    return gcalFetch('https://www.googleapis.com/calendar/v3/users/me/calendarList?minAccessRole=reader&maxResults=50').then(function (data) {
      ui.busyList = false;
      var items = (data && Array.isArray(data.items)) ? data.items : [];
      vault.calendars = items.map(function (c) {
        return {
          id: c.id,
          summary: c.summaryOverride || c.summary || c.id,
          role: c.accessRole || 'reader',
          primary: Boolean(c.primary),
          bg: c.backgroundColor || '#4f46e5'
        };
      });
      /* Smart auto-pick: if still on 'primary' and a calendar with 'Family' / 'Familie' exists, pre-select it! */
      var hasCur = vault.calendars.some(function (c) { return c.id === vault.selectedCalId; });
      if (!hasCur || vault.selectedCalId === 'primary') {
        var famHit = vault.calendars.filter(function (c) {
          return /family|familie|household|christelle|weber/i.test(c.summary) && (c.role === 'owner' || c.role === 'writer');
        })[0];
        var chosen = famHit || vault.calendars.filter(function (c) { return c.primary; })[0] || vault.calendars[0];
        if (chosen) {
          vault.selectedCalId = chosen.id;
          vault.selectedCalName = chosen.summary;
        }
      } else {
        var match = vault.calendars.filter(function (c) { return c.id === vault.selectedCalId; })[0];
        if (match) vault.selectedCalName = match.summary;
      }
      saveVault(vault);
      TELC.renderMain();
    }).catch(function (err) {
      ui.busyList = false;
      TELC.renderMain();
      if (!silent) TELC.showToast('Calendar List Error', err && err.message ? err.message : String(err), false);
    });
  }

  /* =====================================================================
     2. DATE HELPERS & TWO-WAY SYNC ENGINE (PULL + DEDUPLICATED PUSH)
     ===================================================================== */
  function toIsoDate(dt) {
    return (TELC.kit && TELC.kit.time) ? TELC.kit.time.toIso(dt) : dt.toISOString().slice(0, 10);
  }

  function addDaysIso(iso, deltaDays) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    var base = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0) : new Date();
    base.setDate(base.getDate() + deltaDays);
    return toIsoDate(base);
  }

  function localRfc3339(dateIso, totalMin) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateIso || ''));
    var base = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0) : new Date();
    var dt = new Date(base.getTime() + (Number(totalMin) || 0) * 60000);
    var offMin = -dt.getTimezoneOffset();
    var sign = offMin >= 0 ? '+' : '-';
    var absOff = Math.abs(offMin);
    var oh = String(Math.floor(absOff / 60)).padStart(2, '0');
    var om = String(absOff % 60).padStart(2, '0');
    return dt.getFullYear() + '-' +
      String(dt.getMonth() + 1).padStart(2, '0') + '-' +
      String(dt.getDate()).padStart(2, '0') + 'T' +
      String(dt.getHours()).padStart(2, '0') + ':' +
      String(dt.getMinutes()).padStart(2, '0') + ':00' + sign + oh + ':' + om;
  }

  function hm2m(hm) {
    var m = /^(\d{2}):(\d{2})$/.exec(String(hm || ''));
    return m ? (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) : 540;
  }

  /* Collect Standfest Appointments & Scheduled Trips in [-2d .. +28d] for Push */
  function collectOutgoingStandfestEvents(winStartIso, winEndIso) {
    var st = TELC.state || {};
    var out = [];

    if (vault.pushApptsAndTrips) {
      /* A. Single-date dayUserCards (Appointments & Scheduled 🗺️ Trips) */
      var dayCards = st.dayUserCards || {};
      Object.keys(dayCards).forEach(function (dIso) {
        if (dIso < winStartIso || dIso > winEndIso) return;
        (dayCards[dIso] || []).forEach(function (c) {
          if (!c || !c.id) return;
          var isTrip = String(c.title || '').indexOf('🗺️') !== -1;
          var isAppt = (c.kind === 'appt' || c.cardType === 'HARD_ANCHOR');
          if (!isAppt && !isTrip) return;
          var sMin = c.targetStartMin != null ? Number(c.targetStartMin) : (c.startHm ? hm2m(c.startHm) : 600);
          var dur = Math.max(15, Number(c.dur) || 60);
          out.push({
            sfId: 'sf_card_' + dIso + '_' + c.id,
            deleted: Boolean(c.deleted),
            body: {
              summary: String(c.title || 'Standfest Appointment'),
              description: (c.detail ? (c.detail + '\n') : '') + 'Synced from Standfest Hub',
              start: { dateTime: localRfc3339(dIso, sMin) },
              end: { dateTime: localRfc3339(dIso, sMin + dur) },
              extendedProperties: { private: { standfestSource: '1', standfestId: 'sf_card_' + dIso + '_' + c.id } }
            }
          });
        });
      });

      /* B. Recurring Appointments expanded onto upcoming 21 days */
      var recList = Array.isArray(st.recurringUserCards) ? st.recurringUserCards : [];
      for (var step = 0; step <= 21; step++) {
        var curIso = addDaysIso(toIsoDate(new Date()), step);
        var wd = new Date(Number(curIso.slice(0, 4)), Number(curIso.slice(5, 7)) - 1, Number(curIso.slice(8, 10)), 12, 0, 0).getDay();
        recList.forEach(function (rc) {
          if (!rc || !rc.id || rc.kind !== 'appt') return;
          if (rc.startDate && curIso < rc.startDate) return;
          if (rc.repeat === 'weekly' && Number(rc.weekday) !== wd) return;
          var ex = (rc.exceptions && rc.exceptions[curIso]) || null;
          var skipped = Boolean(rc.deleted || (ex && ex.skipped));
          var sHm = (ex && ex.startHm) || rc.startHm || '09:00';
          var sMin = hm2m(sHm);
          var dur = Math.max(15, Number((ex && ex.dur) || rc.dur) || 45);
          var sfKey = 'sf_rec_' + curIso + '_' + rc.id;
          out.push({
            sfId: sfKey,
            deleted: skipped,
            body: {
              summary: '🔁 ' + String((ex && ex.title) || rc.title || 'Recurring Appointment'),
              description: (rc.detail ? (rc.detail + '\n') : '') + 'Synced from Standfest Recurring Schedule',
              start: { dateTime: localRfc3339(curIso, sMin) },
              end: { dateTime: localRfc3339(curIso, sMin + dur) },
              extendedProperties: { private: { standfestSource: '1', standfestId: sfKey } }
            }
          });
        });
      }
    }

    /* C. Enrolled Family Birthdays & Wedding Anniversary (Annual All-Day Events + Native Android Popup Alarms!) */
    if (vault.pushBirthdays && TELC.FamilyBirthdays && typeof TELC.FamilyBirthdays.getAllTimelines === 'function') {
      TELC.FamilyBirthdays.getAllTimelines().forEach(function (tl) {
        var m = tl.member;
        var isAnniv = (m.kind === 'anniversary');
        var sfKey = 'sf_bday_' + m.id;
        var endNextDay = addDaysIso(tl.nextIso, 1);
        var reminders = vault.bdayNativeAlarms
          ? {
              useDefault: false,
              overrides: [
                { method: 'popup', minutes: 900 },  /* T-1 Day at 09:00 AM native Android Calendar alarm! */
                { method: 'popup', minutes: 9540 }  /* T-7 Days at 09:00 AM 1-week heads-up! */
              ]
            }
          : { useDefault: true };

        out.push({
          sfId: sfKey,
          deleted: Boolean(m.deleted),
          body: {
            summary: (isAnniv ? '💍 ' : '🎂 ') + m.name + (isAnniv ? ' (Wedding Anniversary)' : ' — Birthday'),
            description: (m.role ? (m.role + ' • Born ' + tl.dobDe + '\n') : '') +
              (m.favTreat ? ('Favorite treat: ' + m.favTreat + '\n') : '') +
              (m.interests ? ('Interests: ' + m.interests + '\n') : '') +
              (m.blessingNote ? (m.blessingNote + '\n') : '') +
              'Enrolled in Standfest Family Directory',
            start: { date: tl.nextIso },
            end: { date: endNextDay },
            recurrence: ['RRULE:FREQ=YEARLY'],
            transparency: 'transparent',
            reminders: reminders,
            extendedProperties: { private: { standfestSource: '1', standfestId: sfKey } }
          }
        });
      });
    }

    return out;
  }

  /* Upsert or delete a single outgoing Standfest item cleanly without duplicates */
  function syncSingleOutgoingItem(calIdEnc, item, remoteBySfId) {
    var map = TELC.state.gcalEventMap = TELC.state.gcalEventMap || {};
    var knownGcalId = remoteBySfId[item.sfId] || map[item.sfId] || '';

    if (item.deleted) {
      if (!knownGcalId) return Promise.resolve('noop');
      return gcalFetch(
        'https://www.googleapis.com/calendar/v3/calendars/' + calIdEnc + '/events/' + encodeURIComponent(knownGcalId),
        { method: 'DELETE' }
      ).catch(function () {}).then(function () {
        delete map[item.sfId];
        return 'deleted';
      });
    }

    if (knownGcalId) {
      return gcalFetch(
        'https://www.googleapis.com/calendar/v3/calendars/' + calIdEnc + '/events/' + encodeURIComponent(knownGcalId),
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.body)
        }
      ).then(function (evObj) {
        if (evObj && evObj.id) map[item.sfId] = evObj.id;
        return 'updated';
      }).catch(function () {
        /* Event was manually removed on Google Calendar -> re-insert cleanly */
        delete map[item.sfId];
        return insertFreshEvent(calIdEnc, item, map);
      });
    }

    /* Before inserting, query privateExtendedProperty once so cross-device pushes never duplicate! */
    return gcalFetch(
      'https://www.googleapis.com/calendar/v3/calendars/' + calIdEnc + '/events?privateExtendedProperty=' + encodeURIComponent('standfestId=' + item.sfId) + '&showDeleted=false'
    ).then(function (qData) {
      var match = (qData && Array.isArray(qData.items) && qData.items[0]) ? qData.items[0] : null;
      if (match && match.id) {
        map[item.sfId] = match.id;
        return gcalFetch(
          'https://www.googleapis.com/calendar/v3/calendars/' + calIdEnc + '/events/' + encodeURIComponent(match.id),
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item.body)
          }
        ).then(function () { return 'updated'; });
      }
      return insertFreshEvent(calIdEnc, item, map);
    });
  }

  function insertFreshEvent(calIdEnc, item, map) {
    return gcalFetch(
      'https://www.googleapis.com/calendar/v3/calendars/' + calIdEnc + '/events',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.body)
      }
    ).then(function (created) {
      if (created && created.id) map[item.sfId] = created.id;
      return 'inserted';
    });
  }

  function runTwoWaySync(showSuccessToast) {
    if (ui.busySync) return;
    if (!hasValidToken()) {
      if (showSuccessToast) TELC.showToast('Sign In First', 'Tap "🔑 Sign In with Google" to connect your Family Calendar.', false);
      return;
    }

    var calId = vault.selectedCalId || 'primary';
    var calMeta = (vault.calendars || []).filter(function (c) { return c.id === calId; })[0];
    var canWrite = !calMeta || calMeta.role === 'owner' || calMeta.role === 'writer';
    var calIdEnc = encodeURIComponent(calId);

    var todayStr = toIsoDate(new Date());
    var winStart = addDaysIso(todayStr, -3);
    var winEnd = addDaysIso(todayStr, 35);
    var timeMin = encodeURIComponent(localRfc3339(winStart, 0));
    var timeMax = encodeURIComponent(localRfc3339(winEnd, 1439));

    ui.busySync = true;
    TELC.renderMain();

    var listUrl = 'https://www.googleapis.com/calendar/v3/calendars/' + calIdEnc +
      '/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=' + timeMin + '&timeMax=' + timeMax;

    var pulledTimedCnt = 0, pulledAllDayCnt = 0, pushedCnt = 0;

    gcalFetch(listUrl).then(function (data) {
      var items = (data && Array.isArray(data.items)) ? data.items : [];
      var timedByDate = {}, allDayByDate = {}, remoteBySfId = {};

      items.forEach(function (ev) {
        if (!ev || ev.status === 'cancelled') return;
        var priv = (ev.extendedProperties && ev.extendedProperties.private) || {};
        if (priv.standfestId) {
          remoteBySfId[priv.standfestId] = ev.id;
        }
        /* Skip events created by Standfest itself so they don't double-render on Daily Command */
        if (priv.standfestSource === '1' || priv.standfestId) return;

        var title = String(ev.summary || '(Busy / Family Event)').trim();
        var loc = String(ev.location || '').trim();

        /* A. All-Day Event (`ev.start.date`) */
        if (ev.start && ev.start.date) {
          if (!vault.pullAllDay) return;
          var sDate = ev.start.date;
          var eDate = (ev.end && ev.end.date) ? ev.end.date : addDaysIso(sDate, 1);
          var cur = sDate;
          var guard = 0;
          while (cur < eDate && guard < 14) {
            allDayByDate[cur] = allDayByDate[cur] || [];
            allDayByDate[cur].push({
              id: 'gcal_ad_' + ev.id,
              title: title,
              loc: loc,
              htmlLink: ev.htmlLink || ''
            });
            pulledAllDayCnt++;
            cur = addDaysIso(cur, 1);
            guard++;
          }
          return;
        }

        /* B. Timed Event (`ev.start.dateTime`) -> DaySolver HARD_ANCHOR */
        if (ev.start && ev.start.dateTime && vault.pullTimed) {
          var sDt = new Date(ev.start.dateTime);
          var eDt = (ev.end && ev.end.dateTime) ? new Date(ev.end.dateTime) : new Date(sDt.getTime() + 3600000);
          if (isNaN(sDt.getTime())) return;
          var dKey = toIsoDate(sDt);
          var sMin = sDt.getHours() * 60 + sDt.getMinutes();
          var durMin = Math.max(15, Math.min(720, Math.round((eDt.getTime() - sDt.getTime()) / 60000)));
          timedByDate[dKey] = timedByDate[dKey] || [];
          timedByDate[dKey].push({
            id: 'gcal_' + String(ev.id).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28),
            gcalId: ev.id,
            title: title,
            loc: loc,
            startMin: sMin,
            dur: durMin,
            htmlLink: ev.htmlLink || ''
          });
          pulledTimedCnt++;
        }
      });

      evCache = {
        calName: vault.selectedCalName || 'Family Calendar',
        timedByDate: timedByDate,
        allDayByDate: allDayByDate,
        updatedAt: Date.now()
      };
      saveEventCache(evCache);

      if (!canWrite || (!vault.pushApptsAndTrips && !vault.pushBirthdays)) {
        return Promise.resolve();
      }

      /* Push outgoing Standfest Appointments, Trips & Birthdays sequentially in small batches */
      var outgoing = collectOutgoingStandfestEvents(winStart, winEnd);
      var chain = Promise.resolve();
      var mapBefore = JSON.stringify(TELC.state.gcalEventMap || {});
      outgoing.forEach(function (item) {
        chain = chain.then(function () {
          return syncSingleOutgoingItem(calIdEnc, item, remoteBySfId).then(function (res) {
            if (res === 'inserted' || res === 'updated') pushedCnt++;
          });
        });
      });
      return chain.then(function () {
        if (JSON.stringify(TELC.state.gcalEventMap || {}) !== mapBefore) {
          TELC.saveState(true);
        }
      });
    }).then(function () {
      ui.busySync = false;
      var tStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      vault.lastSyncAt = Date.now();
      vault.lastSyncSummary = tStr + ' • Pulled ' + pulledTimedCnt + ' timed + ' + pulledAllDayCnt + ' all-day • Pushed ' + pushedCnt + ' ✓';
      saveVault(vault);
      TELC.renderMain();
      if (showSuccessToast) {
        TELC.showToast('📅 Family Google Calendar Synced!', vault.lastSyncSummary, false);
      }
    }).catch(function (err) {
      ui.busySync = false;
      vault.lastSyncSummary = 'Sync Error: ' + (err && err.message ? err.message : String(err));
      saveVault(vault);
      TELC.renderMain();
      if (showSuccessToast) {
        TELC.showToast('Google Calendar Sync Failed', vault.lastSyncSummary, false);
      }
    });
  }

  /* Push any individual Daily Command block to the selected Family Google Calendar in 1 tap */
  function pushSingleBlockToGcal(dateIso, block) {
    if (!hasValidToken()) {
      TELC.showToast('Connect Google Calendar First', 'Sign in under Settings → Google Calendar Two-Way Sync.', false);
      return;
    }
    var calIdEnc = encodeURIComponent(vault.selectedCalId || 'primary');
    var sfId = 'sf_manual_' + dateIso + '_' + block.id;
    var item = {
      sfId: sfId,
      deleted: false,
      body: {
        summary: block.title,
        description: (block.detail ? (block.detail + '\n') : '') + 'Pushed from Standfest Daily Command',
        start: { dateTime: localRfc3339(dateIso, block.startMin) },
        end: { dateTime: localRfc3339(dateIso, block.startMin + (block.dur || 30)) },
        extendedProperties: { private: { standfestSource: '1', standfestId: sfId } }
      }
    };
    syncSingleOutgoingItem(calIdEnc, item, {}).then(function () {
      TELC.saveState(true);
      TELC.showToast('📅 Pushed to ' + (vault.selectedCalName || 'Google Calendar'), block.title + ' (' + block.startHm + ')', false);
    }).catch(function (err) {
      TELC.showToast('GCal Push Error', err && err.message ? err.message : String(err), false);
    });
  }

  /* =====================================================================
     3. DAYSOLVER HARD_ANCHOR PROVIDER & ALL-DAY TOP STRIP
     ===================================================================== */
  function getSolverBlocksForDate(dateIso, cutoffMin) {
    if (!vault.pullTimed) return [];
    var list = (evCache && evCache.timedByDate && evCache.timedByDate[dateIso]) || [];
    var cut = Number(cutoffMin) || 1095;
    return list.map(function (ev) {
      var sM = Number(ev.startMin) || 540;
      var dur = Math.max(15, Number(ev.dur) || 45);
      return {
        id: ev.id,
        cardType: 'HARD_ANCHOR',
        priority: 7,
        cat: '📅 GCal',
        col: 'sky',
        isGcalEvent: true,
        targetStartMin: sM,
        dur: dur,
        eveningOverride: (sM + dur) > cut,
        zone: sM >= cut ? 'eve' : '',
        jTab: 'settings',
        title: '📅 ' + ev.title,
        detail: (evCache.calName || 'Family Google Calendar') + (ev.loc ? (' • 📍 ' + ev.loc) : '') + ' (Immovable GCal Anchor)'
      };
    });
  }

  function renderAllDayEventsStrip(dateIso) {
    if (!vault.pullAllDay) return '';
    var list = (evCache && evCache.allDayByDate && evCache.allDayByDate[dateIso]) || [];
    if (!list.length) return '';
    return '<div class="cd !py-2 !px-3 !border-sky-300 bg-sky-50/70 flex flex-wrap items-center justify-between gap-2 text-xs mb-2">' +
      '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
        '<span class="tg bg-sky-700 text-white font-extrabold">📅 ' + esc(evCache.calName || 'Family Calendar') + ' (All-Day)</span>' +
        list.map(function (ev) {
          return '<span class="tg bg-white border border-sky-200 text-slate-900 font-bold">' + esc(ev.title) + (ev.loc ? (' • ' + esc(ev.loc)) : '') + '</span>';
        }).join('') +
      '</div>' +
      (hasValidToken() ? '<button type="button" data-act="gc36-sync-now" class="bg !py-0.5 !px-2 !text-[11px] shrink-0">🔄 Sync</button>' : '') +
    '</div>';
  }

  /* Prepend All-Day Family Google Calendar events strip onto Daily Command */
  if (TELC.views && typeof TELC.views.command === 'function' && !TELC.views.command._v237GcalStrip) {
    var prevCmd36 = TELC.views.command;
    var wrapCmd36 = function () {
      var html = prevCmd36.apply(this, arguments);
      var d = TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : null;
      if (!d) return html;
      var strip = renderAllDayEventsStrip(d.id);
      return strip ? (strip + html) : html;
    };
    wrapCmd36._v237GcalStrip = true;
    TELC.views.command = wrapCmd36;
  }

  /* =====================================================================
     4. SETTINGS PANEL RENDERER (`gcal` inside Domain 1)
     ===================================================================== */
  function syncDomInputsToVault() {
    var cIn = document.getElementById('gc36-client-id');
    if (cIn) vault.clientId = cIn.value.trim();
    saveVault(vault);
  }

  function renderGoogleCalendarSettingsPanel() {
    var ph = isPhone();
    var connected = hasValidToken();
    var redirUri = computeRedirectUri();
    var origUri = computeOriginUri();
    var expLeftMin = connected ? Math.max(1, Math.round((vault.expiresAt - Date.now()) / 60000)) : 0;

    return '<div class="space-y-3 text-xs">' +
      /* 1. Connection & OAuth 2.0 Sign-In Card */
      '<div class="cd !border-sky-300 bg-gradient-to-br from-sky-50/75 via-white to-indigo-50/40 space-y-2.5">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg ' + (connected ? 'bg-emerald-600 text-white' : (vault.email ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700')) + ' font-extrabold">' +
                (connected ? ('🟢 Connected' + (vault.email ? (': ' + esc(vault.email)) : '') + ' (' + expLeftMin + 'm)') : (vault.email ? ('🟡 Session Paused (' + esc(vault.email) + ')') : '⚪ Not Signed In')) +
              '</span>' +
              '<span class="tg bg-white border border-slate-200 text-slate-700">🔒 Isolated Vault (Zero Tokens in GitHub Sync)</span>' +
            '</div>' +
            '<h3 class="text-sm font-extrabold text-slate-900 mt-1.5">📅 Google Calendar Two-Way Family Cross-Sync</h3>' +
            '<p class="text-[11px] text-slate-600">Sign in with your Gmail account, pick your shared Family Calendar, flow daily study around real appointments, and sync Birthdays &amp; Trips.</p>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
            '<button type="button" data-act="gc36-signin" class="bp !py-1.5 !px-3.5">' +
              (ui.busyAuth ? '⏳ Signing In…' : (connected ? '🔄 Refresh Token' : (vault.email ? '🔑 1-Tap Reconnect' : '🔑 Sign In with Google'))) +
            '</button>' +
            (connected ? '<button type="button" data-act="gc36-sync-now" class="ba !py-1.5 !px-3">' + (ui.busySync ? '⏳ Syncing…' : '🔄 Two-Way Sync Now') + '</button>' : '') +
            ((connected || vault.email) ? '<button type="button" data-act="gc36-disconnect" class="bg !py-1.5 !px-2.5 !text-rose-700">Disconnect</button>' : '') +
          '</div>' +
        '</div>' +

        /* Web Client ID Input + 4-Step Free Setup Guide */
        '<div class="pt-2 border-t border-sky-200/70 space-y-2">' +
          '<div class="flex flex-col sm:flex-row sm:items-center gap-2">' +
            '<label class="text-[11px] font-extrabold text-slate-700 shrink-0">Google OAuth Web Client ID:</label>' +
            '<input id="gc36-client-id" type="text" value="' + esc(vault.clientId) + '" placeholder="1234567890-abcdefg.apps.googleusercontent.com" class="in font-mono flex-1 !text-[11px]" />' +
            '<button type="button" data-act="gc36-save-cid" class="bg !py-1.5 !px-2.5 shrink-0">💾 Save ID</button>' +
            '<button type="button" data-act="gc36-tog-guide" class="bg !py-1.5 !px-2.5 shrink-0">' + (ui.guideOpen ? '▲ Hide Guide' : 'ℹ️ 4-Step Setup') + '</button>' +
          '</div>' +
          (!ui.guideOpen ? '' :
            '<div class="p-3 rounded-xl bg-white border border-sky-200 space-y-1.5 text-[11px] text-slate-700">' +
              '<div class="font-extrabold text-slate-900">🛡️ 3-Minute Free Google Cloud OAuth Setup (Strict-CSP Safe, $0/month)</div>' +
              '<ol class="list-decimal pl-4 space-y-1">' +
                '<li>Open <a href="https://console.cloud.google.com/apis/library/calendar-json.googleapis.com" target="_blank" rel="noopener noreferrer" class="underline font-bold text-indigo-800">Google Cloud Console &rarr; Google Calendar API</a>, create/select a personal project, and click <strong>Enable</strong>.</li>' +
                '<li>In <strong>APIs &amp; Services &rarr; OAuth consent screen</strong> (External / Testing mode), add your Gmail address under <strong>Test users</strong>.</li>' +
                '<li>In <strong>Credentials &rarr; + Create Credentials &rarr; OAuth client ID</strong>, choose <strong>Web application</strong> and paste these exact URLs:</li>' +
              '</ol>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">' +
                '<div class="sc !p-2 flex items-center justify-between gap-1.5"><div class="min-w-0"><div class="text-[9.5px] font-extrabold uppercase text-slate-500">Authorized JS Origin</div><div class="font-mono text-[11px] truncate">' + esc(origUri) + '</div></div><button type="button" data-act="gc36-copy-uri" data-uri="' + esc(origUri) + '" class="bg !py-0.5 !px-2 !text-[10px] shrink-0">📋 Copy</button></div>' +
                '<div class="sc !p-2 flex items-center justify-between gap-1.5"><div class="min-w-0"><div class="text-[9.5px] font-extrabold uppercase text-slate-500">Authorized Redirect URI</div><div class="font-mono text-[11px] truncate">' + esc(redirUri) + '</div></div><button type="button" data-act="gc36-copy-uri" data-uri="' + esc(redirUri) + '" class="bg !py-0.5 !px-2 !text-[10px] shrink-0">📋 Copy</button></div>' +
              '</div>' +
              '<div>4. Copy the generated <code>...apps.googleusercontent.com</code> Client ID into the box above, click <strong>💾 Save ID</strong>, and tap <strong>🔑 Sign In with Google</strong>!</div>' +
            '</div>') +
        '</div>' +
      '</div>' +

      /* 2. Target Family Calendar Picker & Cadence */
      '<div class="cd space-y-2.5">' +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">' +
          '<div class="md:col-span-2">' +
            '<div class="flex items-center justify-between mb-1">' +
              '<label class="text-[11px] font-extrabold text-slate-800">👨‍👩‍👦‍👦 Target Family Google Calendar</label>' +
              (connected ? '<button type="button" data-act="gc36-refresh-cals" class="text-[10px] font-extrabold text-indigo-700 hover:underline">' + (ui.busyList ? '⏳ Loading…' : '🔄 Refresh Calendars') + '</button>' : '') +
            '</div>' +
            '<select data-gc36-cal-sel="1" aria-label="Select Family Google Calendar" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
              ((vault.calendars && vault.calendars.length)
                ? vault.calendars.map(function (c) {
                    var roleTag = (c.role === 'owner' || c.role === 'writer') ? 'Read & Write' : 'Read-Only';
                    return '<option value="' + esc(c.id) + '" ' + (c.id === vault.selectedCalId ? 'selected' : '') + '>' +
                      esc((c.primary ? '⭐ ' : '📅 ') + c.summary + ' (' + roleTag + ')') +
                    '</option>';
                  }).join('')
                : '<option value="' + esc(vault.selectedCalId) + '">' + esc(vault.selectedCalName || 'Sign in to load your Google Calendars…') + '</option>') +
            '</select>' +
          '</div>' +
          '<div>' +
            '<label class="block text-[11px] font-extrabold text-slate-800 mb-1">⏱️ Auto-Sync Cadence</label>' +
            '<select data-gc36-cadence="1" aria-label="Auto-Sync Interval" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
              [[15,'⚡ Every 15m + On Save'],[30,'Every 30 Minutes'],[60,'Every 60 Minutes'],[0,'Manual Sync Only']].map(function (o) {
                return '<option value="' + o[0] + '" ' + (Number(vault.autoSyncMin) === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
        '</div>' +

        /* 3. Two-Way Sync Scope Toggles (Q4A) */
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">' +
          '<label class="sc flex items-start gap-2 cursor-pointer"><input type="checkbox" data-gc36-bool="pullTimed" ' + (vault.pullTimed ? 'checked' : '') + ' class="mt-0.5" /><div><div class="font-extrabold text-slate-900">⬅️ Pull Timed GCal Events into DaySolver</div><div class="text-[11px] text-slate-500">Locks family appointments as immovable 📅 HARD_ANCHOR cards so study &amp; breaks flow around them.</div></div></label>' +
          '<label class="sc flex items-start gap-2 cursor-pointer"><input type="checkbox" data-gc36-bool="pullAllDay" ' + (vault.pullAllDay ? 'checked' : '') + ' class="mt-0.5" /><div><div class="font-extrabold text-slate-900">⬅️ Show All-Day GCal Events Banner</div><div class="text-[11px] text-slate-500">Displays school holidays, trips &amp; all-day notes cleanly at the top of Daily Command.</div></div></label>' +
          '<label class="sc flex items-start gap-2 cursor-pointer"><input type="checkbox" data-gc36-bool="pushApptsAndTrips" ' + (vault.pushApptsAndTrips ? 'checked' : '') + ' class="mt-0.5" /><div><div class="font-extrabold text-slate-900">➡️ Push Standfest Appointments &amp; Trips</div><div class="text-[11px] text-slate-500">Syncs user Appointments &amp; scheduled 🗺️ Trips up to your Family Calendar (zero duplicates).</div></div></label>' +
          '<label class="sc flex items-start gap-2 cursor-pointer"><input type="checkbox" data-gc36-bool="pushBirthdays" ' + (vault.pushBirthdays ? 'checked' : '') + ' class="mt-0.5" /><div><div class="font-extrabold text-slate-900">➡️ Push Family Birthdays &amp; 09.03 Anniversary</div><div class="text-[11px] text-slate-500">Creates annual recurring events for Hennie, Christelle, Juandré, Divan &amp; Daniel.</div></div></label>' +
        '</div>' +

        '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">' +
          '<label class="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">' +
            '<input type="checkbox" data-gc36-bool="bdayNativeAlarms" ' + (vault.bdayNativeAlarms ? 'checked' : '') + ' />' +
            '<span>📲 Attach Native Android Calendar Alarms (-7d &amp; T-1 Day at 09:00) to Synced Birthdays</span>' +
          '</label>' +
          '<span class="text-[11px] text-slate-500">Last Sync: <strong>' + esc(vault.lastSyncSummary) + '</strong></span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* =====================================================================
     5. REGISTER SETTINGS PANEL, AUTO-SYNC HOOKS & ACTIONS
     ===================================================================== */
  TELC.SettingsHub = TELC.SettingsHub || {
    panels: {},
    registerPanel: function (id, fn) { if (id && typeof fn === 'function') this.panels[id] = fn; }
  };
  TELC.SettingsHub.registerPanel('gcal', renderGoogleCalendarSettingsPanel);

  TELC.GoogleCalSync = {
    hasValidToken: hasValidToken,
    runTwoWaySync: runTwoWaySync,
    pushSingleBlockToGcal: pushSingleBlockToGcal,
    getSolverBlocksForDate: getSolverBlocksForDate,
    renderAllDayEventsStrip: renderAllDayEventsStrip
  };

  TELC.registerActions({
    'gc36-signin': function () { startGoogleSignIn(false); },
    'gc36-disconnect': function () { disconnectGoogleAccount(); },
    'gc36-save-cid': function () {
      syncDomInputsToVault();
      TELC.renderMain();
      TELC.showToast('💾 Google Client ID Saved', 'Stored strictly in your isolated local vault.', false);
    },
    'gc36-tog-guide': function () { syncDomInputsToVault(); ui.guideOpen = !ui.guideOpen; TELC.renderMain(); },
    'gc36-copy-uri': function (el) {
      var u = el.getAttribute('data-uri') || '';
      if (u) {
        TELC.copyTextSafe(u);
        TELC.showToast('📋 Copied URL', u, false);
      }
    },
    'gc36-refresh-cals': function () { fetchCalendarList(false); },
    'gc36-sync-now': function () { runTwoWaySync(true); }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-gc36-cal-sel')) {
      vault.selectedCalId = t.value || 'primary';
      var hit = (vault.calendars || []).filter(function (c) { return c.id === vault.selectedCalId; })[0];
      if (hit) vault.selectedCalName = hit.summary;
      saveVault(vault);
      runTwoWaySync(true);
    } else if (t.hasAttribute('data-gc36-cadence')) {
      vault.autoSyncMin = Number(t.value) || 0;
      saveVault(vault);
      TELC.renderMain();
    } else if (t.hasAttribute('data-gc36-bool')) {
      var k = t.getAttribute('data-gc36-bool');
      vault[k] = Boolean(t.checked);
      saveVault(vault);
      TELC.renderMain();
    }
  });

  /* Periodic background refresh via centralized visibility-aware TELC.Clock */
  function checkPeriodicGcalSync() {
    if (document.visibilityState === 'hidden') return;
    var mins = Number(vault.autoSyncMin) || 0;
    if (mins > 0 && hasValidToken() && Date.now() - (vault.lastSyncAt || 0) >= mins * 60000) {
      runTwoWaySync(false);
    }
  }
  if (TELC.Clock && typeof TELC.Clock.subscribe === 'function') {
    TELC.Clock.subscribe('gcal-autosync', 60000, checkPeriodicGcalSync);
  } else {
    setInterval(checkPeriodicGcalSync, 60000);
  }

  /* Auto-sync appointments/birthdays shortly after user saves an appointment or enrollment change */
  if (typeof TELC.saveState === 'function' && !TELC.saveState._v237GcalHook) {
    var _prevSave36 = TELC.saveState;
    var _gcalTimer = null;
    var _wrapSave36 = function (immediate, skipSync) {
      var r = _prevSave36.apply(TELC, arguments);
      if (!skipSync && Number(vault.autoSyncMin) > 0 && hasValidToken()) {
        clearTimeout(_gcalTimer);
        _gcalTimer = setTimeout(function () { runTwoWaySync(false); }, 3200);
      }
      return r;
    };
    _wrapSave36._v237GcalHook = true;
    TELC.saveState = _wrapSave36;
  }

  /* Initial silent pull on app open if token is still valid */
  setTimeout(function () {
    if (hasValidToken() && Number(vault.autoSyncMin) > 0) {
      runTwoWaySync(false);
    }
  }, 1600);
})();
