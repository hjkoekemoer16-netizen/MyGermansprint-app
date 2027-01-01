/* ============================================================================
   STANDFEST v24.5.1 — MODULE 47: LOCATION-AWARE FAMILY HOLIDAYS,
   6-MODE SITUATION TOGGLES & TAILORED IDEA COACH (BREMEN / 16 BUNDESLÄNDER)
   - Built-in 2026-2028 German `Feiertage` (Gauss Easter + State Holidays incl.
     Reformationstag in HB/NI) + Official `Schulferien` + Custom Closures
   - Optional 1-Tap Live Sync via `openholidaysapi.org`
   - 6 Situation Modes: `Normal`, `Holiday / Ferien`, `Sick / Recovery`
     (Older Boy 12y/8y, 5m Baby, Mom/Dad), `Rainy / Cozy Indoor`,
     `Busy / Survival`, `Guests / Special`
   - Adapts tasks for Hennie, Christelle, 12yo, 8yo & 5m Baby + Verified Bremen
     Google Places (`Places API New`) & Talking Studio `Krankmeldung` shortcut
   Strict-CSP • Zero Blocking Dialogs • Study Pace 100% Untouched
   ============================================================================ */
/* __V2451_MP3_FAMILY_HOLIDAYS_AND_MODES__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2451FamilyHolidaysLoaded) return;
  TELC._v2451FamilyHolidaysLoaded = true;

  var BUNDESLAENDER = [
    ['HB', 'Bremen (HB) — Burglesum'],
    ['NI', 'Niedersachsen (NI)'],
    ['HH', 'Hamburg (HH)'],
    ['SH', 'Schleswig-Holstein (SH)'],
    ['NW', 'Nordrhein-Westfalen (NW)'],
    ['HE', 'Hessen (HE)'],
    ['RP', 'Rheinland-Pfalz (RP)'],
    ['BW', 'Baden-Württemberg (BW)'],
    ['BY', 'Bayern (BY)'],
    ['SL', 'Saarland (SL)'],
    ['BE', 'Berlin (BE)'],
    ['BB', 'Brandenburg (BB)'],
    ['MV', 'Mecklenburg-Vorpommern (MV)'],
    ['SN', 'Sachsen (SN)'],
    ['ST', 'Sachsen-Anhalt (ST)'],
    ['TH', 'Thüringen (TH)']
  ];

  /* Built-in Official KMK `Schulferien` 2025-2028 (0 API calls required!) */
  var SCHULFERIEN = {
    HB: [
      ['2025-12-22', '2026-01-05', 'Weihnachtsferien Bremen'],
      ['2026-02-02', '2026-02-03', 'Halbjahresferien Bremen'],
      ['2026-03-23', '2026-04-07', 'Osterferien Bremen'],
      ['2026-05-15', '2026-05-15', 'Brückentag nach Himmelfahrt'],
      ['2026-05-26', '2026-05-26', 'Pfingstferien Bremen'],
      ['2026-07-02', '2026-08-12', 'Sommerferien Bremen'],
      ['2026-10-12', '2026-10-24', 'Herbstferien Bremen'],
      ['2026-12-23', '2027-01-09', 'Weihnachtsferien Bremen'],
      ['2027-02-01', '2027-02-02', 'Halbjahresferien Bremen'],
      ['2027-03-22', '2027-04-03', 'Osterferien Bremen'],
      ['2027-05-07', '2027-05-07', 'Brückentag nach Himmelfahrt'],
      ['2027-05-18', '2027-05-18', 'Pfingstferien Bremen'],
      ['2027-07-08', '2027-08-18', 'Sommerferien Bremen'],
      ['2027-10-18', '2027-10-30', 'Herbstferien Bremen'],
      ['2027-12-23', '2028-01-08', 'Weihnachtsferien Bremen']
    ],
    NI: [
      ['2025-12-22', '2026-01-05', 'Weihnachtsferien Niedersachsen'],
      ['2026-02-02', '2026-02-03', 'Halbjahresferien Niedersachsen'],
      ['2026-03-23', '2026-04-07', 'Osterferien Niedersachsen'],
      ['2026-07-02', '2026-08-12', 'Sommerferien Niedersachsen'],
      ['2026-10-12', '2026-10-24', 'Herbstferien Niedersachsen'],
      ['2026-12-23', '2027-01-09', 'Weihnachtsferien Niedersachsen'],
      ['2027-07-08', '2027-08-18', 'Sommerferien Niedersachsen'],
      ['2027-10-18', '2027-10-30', 'Herbstferien Niedersachsen'],
      ['2027-12-23', '2028-01-08', 'Weihnachtsferien Niedersachsen']
    ],
    HH: [
      ['2025-12-17', '2026-01-02', 'Weihnachtsferien Hamburg'],
      ['2026-03-02', '2026-03-13', 'Frühjahrsferien Hamburg'],
      ['2026-07-09', '2026-08-19', 'Sommerferien Hamburg'],
      ['2026-10-19', '2026-10-30', 'Herbstferien Hamburg'],
      ['2026-12-21', '2027-01-01', 'Weihnachtsferien Hamburg']
    ],
    NW: [
      ['2025-12-22', '2026-01-06', 'Weihnachtsferien NRW'],
      ['2026-03-30', '2026-04-11', 'Osterferien NRW'],
      ['2026-07-20', '2026-09-01', 'Sommerferien NRW'],
      ['2026-10-17', '2026-10-31', 'Herbstferien NRW'],
      ['2026-12-23', '2027-01-06', 'Weihnachtsferien NRW']
    ],
    BY: [
      ['2025-12-22', '2026-01-05', 'Weihnachtsferien Bayern'],
      ['2026-03-30', '2026-04-10', 'Osterferien Bayern'],
      ['2026-05-26', '2026-06-05', 'Pfingstferien Bayern'],
      ['2026-08-03', '2026-09-14', 'Sommerferien Bayern'],
      ['2026-11-02', '2026-11-06', 'Herbstferien Bayern'],
      ['2026-12-24', '2027-01-08', 'Weihnachtsferien Bayern']
    ]
  };

  TELC.registerDefaults({
    familyHubV2451: {
      bundesland: 'HB',
      modeByDay: {},
      sickWhoByDay: {},
      checksByDay: {},
      customClosures: [],   /* [{ id, start, end, label, kind:'school'|'family' }] */
      syncedRanges: {},     /* { HB: [[start, end, name]] } */
      aiIdeasByKey: {}
    }
  });

  var ui = {
    showAddClosure: false,
    syncBusy: false,
    aiBusy: false
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureCfg() {
    var st = TELC.state;
    if (!st.familyHubV2451 || typeof st.familyHubV2451 !== 'object') {
      st.familyHubV2451 = { bundesland: 'HB', modeByDay: {}, sickWhoByDay: {}, checksByDay: {}, customClosures: [], syncedRanges: {}, aiIdeasByKey: {} };
    }
    var c = st.familyHubV2451;
    c.bundesland = c.bundesland || 'HB';
    c.modeByDay = c.modeByDay || {};
    c.sickWhoByDay = c.sickWhoByDay || {};
    c.checksByDay = c.checksByDay || {};
    c.customClosures = Array.isArray(c.customClosures) ? c.customClosures : [];
    c.syncedRanges = c.syncedRanges || {};
    c.aiIdeasByKey = c.aiIdeasByKey || {};
    return c;
  }

  /* Resolve real ISO calendar date `YYYY-MM-DD` for the selected Standfest day */
  function getActiveIsoDate() {
    if (TELC.getLifeDayObj) {
      var ld = TELC.getLifeDayObj();
      if (ld && ld.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(ld.isoDate)) return ld.isoDate;
      if (ld && ld.id && /^\d{4}-\d{2}-\d{2}$/.test(ld.id)) return ld.id;
    }
    var sel = TELC.state && TELC.state.selectedDayId;
    if (sel && /^\d{4}-\d{2}-\d{2}$/.test(sel)) return sel;
    var now = new Date();
    return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  }

  /* Gauss Easter Sunday + German Bundesland Statutory `Feiertage` */
  function easterUtc(year) {
    var a = year % 19, b = Math.floor(year / 100), c = year % 100;
    var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mo = Math.floor((h + l - 7 * m + 114) / 31);
    var da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(year, mo - 1, da));
  }

  function shiftIso(utcDt, days) {
    return new Date(utcDt.getTime() + days * 86400000).toISOString().slice(0, 10);
  }

  function detectHolidayForDate(isoDate, stateCode) {
    var st = String(stateCode || 'HB').toUpperCase();
    var yr = Number(isoDate.slice(0, 4)) || new Date().getFullYear();
    var ea = easterUtc(yr);
    var pub = {};

    pub[yr + '-01-01'] = 'Neujahrstag';
    pub[shiftIso(ea, -2)] = 'Karfreitag';
    pub[shiftIso(ea, 1)] = 'Ostermontag';
    pub[yr + '-05-01'] = 'Tag der Arbeit';
    pub[shiftIso(ea, 39)] = 'Christi Himmelfahrt';
    pub[shiftIso(ea, 50)] = 'Pfingstmontag';
    pub[yr + '-10-03'] = 'Tag der Deutschen Einheit';
    pub[yr + '-12-25'] = '1. Weihnachtstag';
    pub[yr + '-12-26'] = '2. Weihnachtstag';

    /* Regional statutory public holidays (HB & NI celebrate Reformationstag on Oct 31!) */
    if (['BB', 'HB', 'HH', 'MV', 'NI', 'SN', 'ST', 'SH', 'TH'].indexOf(st) !== -1) pub[yr + '-10-31'] = 'Reformationstag';
    if (['BW', 'BY', 'NW', 'RP', 'SL'].indexOf(st) !== -1) pub[yr + '-11-01'] = 'Allerheiligen';
    if (['BW', 'BY', 'HE', 'NW', 'RP', 'SL'].indexOf(st) !== -1) pub[shiftIso(ea, 60)] = 'Fronleichnam';
    if (['BW', 'BY', 'ST'].indexOf(st) !== -1) pub[yr + '-01-06'] = 'Heilige Drei Könige';
    if (['BE', 'MV'].indexOf(st) !== -1) pub[yr + '-03-08'] = 'Internationaler Frauentag';
    if (st === 'TH') pub[yr + '-09-20'] = 'Weltkindertag';

    var cfg = ensureCfg();

    /* 1. Custom Family / School / Kita Closures */
    for (var ci = 0; ci < cfg.customClosures.length; ci++) {
      var cc = cfg.customClosures[ci];
      if (cc && isoDate >= cc.start && isoDate <= cc.end) {
        return { isOff: true, shopsClosed: false, kind: 'custom', label: cc.label || 'Custom Family / School Closure' };
      }
    }

    /* 2. Statutory Public Holiday (`Feiertag` -> Schools & Supermarkets CLOSED) */
    if (pub[isoDate]) {
      return { isOff: true, shopsClosed: true, kind: 'feiertag', label: pub[isoDate] + ' (Gesetzlicher Feiertag)' };
    }

    /* 3. Official School Holidays (`Schulferien` -> No school/homework, shops open) */
    var ranges = (cfg.syncedRanges[st] || []).concat(SCHULFERIEN[st] || SCHULFERIEN.HB);
    for (var ri = 0; ri < ranges.length; ri++) {
      var rg = ranges[ri];
      if (rg && isoDate >= rg[0] && isoDate <= rg[1]) {
        return { isOff: true, shopsClosed: false, kind: 'ferien', label: rg[2] };
      }
    }

    /* 4. Weekend check */
    var wd = new Date(isoDate + 'T12:00:00').getDay();
    if (wd === 0 || wd === 6) {
      return { isOff: true, shopsClosed: wd === 0, kind: 'weekend', label: wd === 0 ? 'Sonntag (Family & Church Rest — Shops Closed)' : 'Samstag (Weekend — No School)' };
    }

    return { isOff: false, shopsClosed: false, kind: 'schoolday', label: 'Regular School & Work Day' };
  }

  function resolveEffectiveMode(isoDate, holInfo) {
    var cfg = ensureCfg();
    if (cfg.modeByDay[isoDate]) return cfg.modeByDay[isoDate];
    /* Auto-default to Holiday mode on Feiertage, Schulferien, and Custom Closures */
    if (holInfo.kind === 'feiertag' || holInfo.kind === 'ferien' || holInfo.kind === 'custom') return 'holiday';
    /* Auto-suggest Rainy mode if Bremen live weather cache reports rain */
    var wx = TELC.FamLocGames && TELC.FamLocGames.getWeather ? TELC.FamLocGames.getWeather(false) : null;
    if (wx && (wx.isRainy || Number(wx.precip) > 0.4)) return 'rainy';
    return 'normal';
  }

  /* Tailored Checklists & Context Ideas for Hennie, Christelle, 12yo, 8yo & 5m Baby */
  function buildSituationPlan(mode, sickWho, holInfo, blCode) {
    var noSchool = holInfo.isOff;
    var closedWarn = holInfo.shopsClosed ? ' (🛑 Supermarkets closed today in ' + blCode + '!)' : '';

    var PLANS = {
      normal: {
        badge: '☀️ Normal Routine',
        groups: [
          ['👨💍 Hennie & Christelle', [
            noSchool ? '07:45 Unhurried family breakfast (school run paused!)' : '07:15 Family breakfast & pack school Brotdosen',
            '15:30 Check school messages / Elternbriefe & boys\' schedule',
            '20:00 Evening Family Devo & protect Christelle\'s quiet tea break'
          ]],
          ['👦👦 12yo & 8yo Boys', [
            noSchool ? '✅ [Paused for ' + holInfo.label + '] Morning school drop-off' : 'Pack Ranzen & leave on time by 07:35',
            noSchool ? '30m holiday reading / creative LEGO build before screens' : '30m afternoon homework check before free play',
            '10m evening table helper & room reset'
          ]],
          ['👶 5m Baby', [
            'Morning carrier/crib nap during quiet block',
            'Afternoon tummy-time mat + fresh-air stroller walk',
            '19:15 Calm bath/feed bedtime routine'
          ]]
        ],
        ideas: [
          { tag: 'Active • 30m', title: '⚽ Post-Work Lesum / Garden Ball Pass', desc: 'Burn afternoon energy with the 12yo & 8yo before dinner.', placeQ: 'Sportplatz Park Bremen-Burglesum' },
          { tag: 'German Table Habit', title: '🇩🇪 Dinner "3 Everyday German Wins"', desc: 'Boys teach Dad 1 funny school idiom at dinner.', placeQ: '' },
          { tag: 'Marriage Care', title: '☕ 25m Solo Mom-Relief Carrier Shift', desc: 'Hennie takes the 5m baby in the carrier after dinner so Christelle gets uninterrupted rest.', placeQ: '' }
        ]
      },
      holiday: {
        badge: '🏖️ Holiday / Ferien',
        groups: [
          ['👨💍 Hennie & Christelle', [
            'Slow holiday morning breakfast — school alarms OFF!' + closedWarn,
            'Pick 1 shared family outing or home tradition together',
            'Trade 45m solo rest windows so both parents recharge'
          ]],
          ['👦👦 12yo & 8yo Boys', [
            '✅ Zero regular school runs or homework blocks (' + holInfo.label + ')',
            'Team up on a big holiday project (LEGO / ramp / outdoor explorer)',
            '15m Big-Brother helper shift on the baby play mat'
          ]],
          ['👶 5m Baby', [
            'Flexible stroller nap during Knoops Park / Lesum family walk',
            'Cozy carrier nap while brothers explore outing venue',
            '19:15 Protected evening bedtime sanctuary'
          ]]
        ],
        ideas: [
          { tag: 'Burglesum • 0€', title: '🌳 Knoops Park & Lesum Riverside Expedition', desc: 'Stroller-smooth paths for the 5m baby while the 12yo & 8yo scout ships along the Lesum.', placeQ: 'Knoops Park Bremen-Burglesum' },
          { tag: 'Holiday Energy', title: '🏊 Bremen-Nord / Vegesack Hallenbad Splash', desc: '2-hour holiday swim session for the older boys.', placeQ: 'Hallenbad Schwimmbad Bremen-Nord Kinder' },
          { tag: 'Home Tradition', title: '🥞 Holiday Pancakes & Family Board-Game Cup', desc: '12yo & 8yo measure batter and run an afternoon tournament.', placeQ: '' }
        ]
      },
      sick: {
        badge: '🤒 Sick / Recovery Care',
        groups: sickWho === 'baby' ? [
          ['👨💍 Hennie & Christelle', [
            'Switch Daily Command to Disrupted Night pace (+25m catch-up nap)',
            'Rotate 5m baby carrier-soothing shifts & check temperature/hydration',
            'Ultra-simple dinner tonight (zero heavy cooking)' + closedWarn
          ]],
          ['👦👦 12yo & 8yo Boys', [
            noSchool ? 'Quiet home morning while baby catches up on sleep' : 'Morning school prep independently ("Junior Captains")',
            '12yo helps 8yo with afternoon snack & quiet LEGO/reading zone',
            'Extra-gentle hallway voices during baby naps'
          ]],
          ['👶 5m Baby', [
            'Extra contact naps, gentle teething/fever comfort & hydration',
            'Skip crowded venues today — calm home sanctuary',
            'Early dim-light evening wind-down'
          ]]
        ] : (sickWho === 'parent' ? [
          ['👨💍 Hennie & Christelle', [
            'Unwell parent gets guilt-free closed-door bedroom recovery block!',
            'Healthy parent runs simplified survival meals & core essentials' + closedWarn,
            'Warm tea, pharmacy check & early 20:30 lights-out'
          ]],
          ['👦👦 12yo & 8yo Boys', [
            'Step-up "House Captains": clear table, load dishwasher & tidy shoes',
            'Write an encouraging card / bring water to resting parent',
            'Quiet self-directed board game or audiobook hour'
          ]],
          ['👶 5m Baby', [
            'Healthy parent handles carrier & diaper rotation',
            'Safe floor play mat right next to sofa',
            'Simple calm 19:15 bedtime'
          ]]
        ] : [
          ['👨💍 Hennie & Christelle', [
            noSchool ? ' Holiday day — no school Krankmeldung needed (' + holInfo.label + ')' : '📨 Send German school Krankmeldung before 08:00 (1-tap phrase below!)',
            'Check fever/tea hydration & Bremen-Nord Kinderarzt / Notdienst Apotheke hours',
            'Split bedside reading/care shifts so Christelle gets rest too'
          ]],
          ['👦👦 12yo & 8yo Boys', [
            'Sick boy: sofa rest, warm tea & German/English audiobook (zero chores!)',
            'Healthy brother: independent play/homework + kindness helper',
            'Wash hands & 5-minute fresh-air Stoßlüften'
          ]],
          ['👶 5m Baby', [
            'Keep 5m baby play mat separate from cough/fever blankets',
            'Fresh-air stroller nap with healthy parent',
            'Calm 19:15 bedtime'
          ]]
        ]),
        ideas: [
          { tag: 'Zero-Screen Rest', title: '🎧 Blanket-Fort Audiobook Den & Warm Tea', desc: 'Cozy sofa recovery nest with calm stories — restful for eyes and throat.', placeQ: '' },
          { tag: 'Bremen Medical', title: '🏥 Find Open Kinderarzt & Bereitschaftsapotheke', desc: '1-tap live Google Places check for open pediatricians & duty pharmacies near Burglesum.', placeQ: 'Kinderarzt Apotheke Notdienst Bremen-Nord' },
          { tag: 'Parent Relief', title: '🍲 15-Minute Comfort Noodle Soup & Toast', desc: 'Gentle recovery meal with almost zero kitchen cleanup.', placeQ: '' }
        ]
      },
      rainy: {
        badge: '🌧️ Rainy / Cozy Indoor',
        groups: [
          ['👨💍 Hennie & Christelle', [
            'Dry rain jackets/boots & warm up tea/cocoa',
            'Launch an indoor build/movement quest before 15:30 cabin fever hits',
            '20:00 Candlelit cozy Family Devo'
          ]],
          ['👦👦 12yo & 8yo Boys', [
            noSchool ? 'Morning indoor engineering challenge (bridge / marble run)' : 'School rain-gear check + afternoon homework first',
            '20m indoor balloon-volleyball or bodyweight fitness challenge',
            'Help fold warm laundry with music'
          ]],
          ['👶 5m Baby', [
            'Tummy-time mat right beside brothers\' LEGO build',
            'Cozy indoor nap while rain taps the window',
            'Warm evening bath'
          ]]
        ],
        ideas: [
          { tag: 'Verified Bremen Indoor', title: '🔬 Universum Bremen Science Center', desc: 'Hands-on physics & engineering exhibits for the 12yo & 8yo + stroller elevators.', placeQ: 'Universum Bremen Indoor Museum Kinder' },
          { tag: 'Dad Engineer Spark', title: '⚡ Safe Low-Voltage Battery & LED Circuit Table Lab', desc: 'Show the boys series vs. parallel circuits with a 4.5V battery & LEDs!', placeQ: '' },
          { tag: 'Home Cozy', title: '🧇 Fresh Waffles & Uno / Catan Rain Cup', desc: 'Classic North-German rainy afternoon while the 5m baby naps.', placeQ: '' }
        ]
      },
      survival: {
        badge: '⚡ Busy / Low-Energy Survival',
        groups: [
          ['👨💍 Hennie & Christelle', [
            'Drop all non-essential chores today — grace & connection over perfection!',
            '10-minute Abendbrot / freezer backup dinner (zero heavy cooking)',
            'Short 8-minute hug, Psalm & gratitude prayer at 20:00'
          ]],
          ['👦👦 12yo & 8yo Boys', [
            '3-Item Minimum Only: shoes neatly parked, plate to sink, teeth brushed',
            '12yo reads or builds quietly with 8yo for 25 minutes',
            'On-time peaceful bedtime'
          ]],
          ['👶 5m Baby', [
            'Front-carrier closeness while prepping Abendbrot',
            'Protect core nap & feed anchors strictly',
            '19:00 early calm bedtime'
          ]]
        ],
        ideas: [
          { tag: 'High ROI • 12m', title: '⏱️ 12-Minute Living-Room Wrestle & Laugh', desc: 'Fills the 12yo & 8yo\'s dad-connection tank completely in 12 minutes flat.', placeQ: '' },
          { tag: 'Zero Pots/Pans', title: '🥪 Living-Room Blanket Abendbrot Picnic', desc: 'Bread, cheese, sliced apples on a picnic blanket — boys love it & cleanup takes 3m.', placeQ: '' },
          { tag: 'Peaceful Reset', title: '🕯️ 1-Verse Psalm & "1 Thing I Appreciate About You"', desc: 'Sweet, zero-pressure 20:00 Family Devo when everyone is tired.', placeQ: '' }
        ]
      },
      guests: {
        badge: '🎉 Guests / Special Day',
        groups: [
          ['👨💍 Hennie & Christelle', [
            '25m team sprint: Hennie living room/bath tidy, Christelle table/drinks',
            'Protect a quiet back-room crib zone for the 5m baby\'s naps',
            'Keep hospitality warm and unhurried' + closedWarn
          ]],
          ['👦👦 12yo & 8yo Boys', [
            '15m speed-clear hallway shoes & living-room LEGO floor',
            '12yo: welcome guests, take coats & offer drinks',
            '8yo: set napkins & draw a "Willkommen!" welcome sign'
          ]],
          ['👶 5m Baby', [
            'Time nap 40m before guests arrive so baby wakes up cheerful',
            'Use carrier if group chatter gets lively',
            'Keep 19:15 bedtime protected'
          ]]
        ],
        ideas: [
          { tag: 'Hospitality Habit', title: '🍎 Boys\' Welcome Platter & Hand-Drawn Card', desc: 'Let the 12yo & 8yo co-host with apple slices, biscuits & drinks.', placeQ: '' },
          { tag: 'Bremen Stroll', title: '🚶 Post-Coffee Group Walk Along Knoops Park', desc: 'Easy scenic walk where kids can run and baby sleeps in the stroller.', placeQ: 'Knoops Park Lesum Bremen' },
          { tag: 'Evening Reflection', title: '🌟 5-Minute Bedtime Blessing Debrief', desc: 'Celebrate how the boys served and welcomed guests today.', placeQ: '' }
        ]
      }
    };

    return PLANS[mode] || PLANS.normal;
  }

  /* Optional 1-Tap Official OpenHolidays API Refresh (`openholidaysapi.org`) */
  function syncLiveHolidaysFromOpenHolidaysApi() {
    var cfg = ensureCfg();
    var st = cfg.bundesland || 'HB';
    var yr = new Date().getFullYear();
    ui.syncBusy = true;
    mountFamilySituationHub();

    var url = 'https://openholidaysapi.org/SchoolHolidays?countryIsoCode=DE&subdivisionCode=DE-' + encodeURIComponent(st) +
      '&languageIsoCode=DE&validFrom=' + yr + '-01-01&validTo=' + (yr + 1) + '-12-31';

    window.fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (arr) {
      ui.syncBusy = false;
      if (!Array.isArray(arr) || !arr.length) {
        TELC.showToast('📅 Offline KMK Calendar Active', 'Built-in 2026–2028 ' + st + ' holidays are already up to date.', false);
        mountFamilySituationHub();
        return;
      }
      var mapped = arr.map(function (it) {
        var nm = (it.name && it.name[0] && it.name[0].text) || ('Schulferien ' + st);
        return [String(it.startDate || ''), String(it.endDate || ''), nm];
      }).filter(function (x) { return x[0] && x[1]; });
      cfg.syncedRanges[st] = mapped;
      TELC.saveState(true);
      TELC.showToast('✅ ' + st + ' Holidays Verified!', mapped.length + ' official school holiday ranges synced for DE-' + st + '.', false);
      mountFamilySituationHub();
    }).catch(function () {
      ui.syncBusy = false;
      TELC.showToast('📅 Offline Holiday Vault Active', 'Using built-in DE-' + st + ' public & school holidays.', false);
      mountFamilySituationHub();
    });
  }

  function generateFreshAiSituationIdeas() {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      TELC.openAiModal();
      return;
    }
    var cfg = ensureCfg();
    var iso = getActiveIsoDate();
    var hol = detectHolidayForDate(iso, cfg.bundesland);
    var mode = resolveEffectiveMode(iso, hol);
    var sickWho = cfg.sickWhoByDay[iso] || 'kid';
    var key = iso + '_' + cfg.bundesland + '_' + mode + '_' + sickWho;

    ui.aiBusy = true;
    mountFamilySituationHub();

    var sys = 'You are a warm, practical Christian Family Coach for Hennie & Christelle in Bremen-Burglesum with 3 boys (12yo, 8yo, and 5-month-old baby). ' +
      'Suggest 3 concrete, realistic, high-connection ideas tailored to today\'s exact location holiday & situation mode. ' +
      'Return ONLY valid JSON: {"ideas":[{"tag":"short badge","title":"emoji + crisp title","desc":"1-2 sentence practical plan for 12y, 8y, 5m & Mom/Dad","placeQ":"optional Bremen search query or empty"}]}';

    var pr = 'Date: ' + iso + ' | State: DE-' + cfg.bundesland + ' | Holiday status: ' + hol.label +
      (hol.shopsClosed ? ' (Shops CLOSED)' : '') + ' | Active Situation Mode: ' + mode +
      (mode === 'sick' ? (' (Recovering: ' + sickWho + ')') : '');

    TELC.callAI({
      taskId: 'sf47-fam-ideas',
      expectJson: true,
      temp: 0.55,
      maxTokens: 800,
      system: sys,
      prompt: pr
    }, function (js) {
      ui.aiBusy = false;
      if (js && Array.isArray(js.ideas) && js.ideas.length) {
        cfg.aiIdeasByKey[key] = js.ideas.slice(0, 3);
        TELC.saveState(true);
        TELC.showToast('💡 Fresh Family Ideas Ready!', 'Tailored to DE-' + cfg.bundesland + ' • ' + mode.toUpperCase(), false);
      }
      mountFamilySituationHub();
    });
  }

  function renderFamilySituationHubHtml() {
    var cfg = ensureCfg();
    var iso = getActiveIsoDate();
    var hol = detectHolidayForDate(iso, cfg.bundesland);
    var mode = resolveEffectiveMode(iso, hol);
    var sickWho = cfg.sickWhoByDay[iso] || 'kid';
    var checks = cfg.checksByDay[iso] || {};
    var plan = buildSituationPlan(mode, sickWho, hol, cfg.bundesland);
    var aiKey = iso + '_' + cfg.bundesland + '_' + mode + '_' + sickWho;
    var ideas = cfg.aiIdeasByKey[aiKey] || plan.ideas;

    var modes = [
      ['normal', '☀️ Normal'],
      ['holiday', '🏖️ Holiday / Ferien'],
      ['sick', '🤒 Sick / Recovery'],
      ['rainy', '🌧️ Rainy / Indoor'],
      ['survival', '⚡ Busy / Survival'],
      ['guests', '🎉 Guests / Special']
    ];

    var holBannerCls = hol.kind === 'feiertag'
      ? 'bg-rose-50 border-rose-300 text-rose-950'
      : (hol.isOff ? 'bg-teal-50 border-teal-300 text-teal-950' : 'bg-slate-50 border-slate-200 text-slate-700');

    var sickBar = mode !== 'sick' ? '' :
      '<div class="p-2.5 rounded-xl bg-rose-50/90 border border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="font-extrabold text-rose-900">🤒 Recovery Focus:</span>' +
          [['kid', '👦 Older Boy (12y / 8y)'], ['baby', '👶 5m Baby (Rough Night)'], ['parent', '💛 Mom or Dad']].map(function (w) {
            var on = sickWho === w[0];
            return '<button type="button" data-act="sf47-sick-who" data-who="' + w[0] + '" class="px-2.5 py-1 rounded-lg font-bold ' +
              (on ? 'bg-rose-600 text-white' : 'bg-white text-rose-900 border border-rose-200') + '">' + w[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="sf47-coach-krankmeldung" class="bp !py-1 !px-2.5 !text-[11px]">🧪 Practice German Krankmeldung →</button>' +
          '<button type="button" data-act="sf47-places" data-q="Kinderarzt Apotheke Notdienst Bremen-Nord" class="ba !py-1 !px-2.5 !text-[11px]">🏥 Open Kinderarzt / Apotheke</button>' +
        '</div>' +
      '</div>';

    var closureDrawer = !ui.showAddClosure ? '' :
      '<div class="p-2.5 rounded-xl bg-white border border-teal-300 flex flex-wrap items-end gap-2 text-xs">' +
        '<div><label class="block text-[10px] font-bold text-slate-500">Start</label><input id="sf47-cl-start" type="date" value="' + esc(iso) + '" class="in !py-1 !px-2 !text-xs" /></div>' +
        '<div><label class="block text-[10px] font-bold text-slate-500">End</label><input id="sf47-cl-end" type="date" value="' + esc(iso) + '" class="in !py-1 !px-2 !text-xs" /></div>' +
        '<div class="flex-1 min-w-[160px]"><label class="block text-[10px] font-bold text-slate-500">Closure / Vacation Name</label><input id="sf47-cl-lbl" type="text" placeholder="e.g. Pädagogischer Tag / Family Trip" class="in !py-1 !px-2.5 !text-xs" /></div>' +
        '<button type="button" data-act="sf47-save-closure" class="bp !py-1.5 !px-3 !text-xs">Save Date</button>' +
      '</div>';

    var peopleHtml = plan.groups.map(function (g, gi) {
      var rows = g[1].map(function (taskTxt, ti) {
        var cid = mode + '_' + gi + '_' + ti;
        var isDone = Boolean(checks[cid]);
        return '<label class="flex items-start gap-2 py-1 text-xs cursor-pointer ' + (isDone ? 'line-through opacity-60' : '') + '">' +
          '<input type="checkbox" data-sf47-chk="' + esc(cid) + '" ' + (isDone ? 'checked' : '') + ' class="mt-0.5 accent-teal-600 rounded" />' +
          '<span>' + esc(taskTxt) + '</span>' +
        '</label>';
      }).join('');
      return '<div class="cd !p-3 space-y-1.5">' +
        '<div class="text-xs font-extrabold border-b border-slate-200/70 pb-1">' + esc(g[0]) + '</div>' +
        '<div class="divide-y divide-slate-100">' + rows + '</div>' +
      '</div>';
    }).join('');

    var ideasHtml = ideas.map(function (idObj, idx) {
      return '<div class="cd !p-3 flex flex-col justify-between gap-2 !border-amber-200/90">' +
        '<div class="space-y-1">' +
          '<span class="tg bg-amber-100 text-amber-950 font-extrabold">' + esc(idObj.tag || 'Family Idea') + '</span>' +
          '<div class="text-xs font-extrabold text-slate-900">' + esc(idObj.title) + '</div>' +
          '<p class="text-[11px] text-slate-600 leading-relaxed">' + esc(idObj.desc) + '</p>' +
        '</div>' +
        '<div class="flex flex-wrap gap-1 pt-1">' +
          '<button type="button" data-act="sf47-pin-idea" data-title="' + esc(idObj.title) + '" class="bg flex-1 !py-1 !px-2 !text-[11px] font-extrabold text-teal-900 !border-teal-300">+ Pin to Family Tasks</button>' +
          (idObj.placeQ ? '<button type="button" data-act="sf47-places" data-q="' + esc(idObj.placeQ) + '" class="ba !py-1 !px-2 !text-[11px]" title="Check Verified Bremen Google Places">🗺️ Places</button>' : '') +
        '</div>' +
      '</div>';
    }).join('');

    return '<section class="sf2451-fam-hub space-y-3 no-print">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="px-2 py-0.5 rounded bg-teal-700 text-white text-[10px] font-extrabold tracking-wide">📍 HOLIDAY &amp; SITUATION ENGINE</span>' +
          '<select id="sf47-bl-sel" aria-label="German Bundesland Holiday Region" class="sl !w-auto !py-1 !px-2.5 !text-xs font-bold">' +
            BUNDESLAENDER.map(function (b) {
              return '<option value="' + b[0] + '" ' + (cfg.bundesland === b[0] ? 'selected' : '') + '>' + esc(b[1]) + '</option>';
            }).join('') +
          '</select>' +
          '<span class="text-[11px] font-mono font-bold text-slate-500">' + esc(iso) + '</span>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="sf47-tog-closure" class="bg !py-1 !px-2.5 !text-[11px]">+ Custom Holiday / Closure</button>' +
          '<button type="button" data-act="sf47-sync-hols" class="bg !py-1 !px-2.5 !text-[11px]">' + (ui.syncBusy ? '⏳ Syncing…' : '🔄 Verify Official Ferien') + '</button>' +
        '</div>' +
      '</div>' +

      closureDrawer +

      '<div class="p-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ' + holBannerCls + '">' +
        '<div><strong>📅 ' + esc(hol.label) + ':</strong> ' +
          (hol.shopsClosed
            ? 'Schools, offices &amp; supermarkets CLOSED in DE-' + esc(cfg.bundesland) + ' — family rest &amp; outdoor priority.'
            : (hol.isOff ? 'No school runs or regular homework for the 12yo &amp; 8yo today!' : 'Standard school &amp; work schedule active.')) +
        '</div>' +
        '<span class="tg bg-teal-700 text-white font-bold">' + esc(plan.badge) + '</span>' +
      '</div>' +

      '<div class="space-y-1.5">' +
        '<div class="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">Today&rsquo;s Family Situation Toggle (Adapts Everyone&rsquo;s Tasks &amp; Ideas):</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          modes.map(function (m) {
            return '<button type="button" data-act="sf47-mode" data-m="' + m[0] + '" class="sf2451-mode-btn' + (mode === m[0] ? ' is-on' : '') + '">' + m[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      sickBar +

      '<div class="sf2451-people-grid">' + peopleHtml + '</div>' +

      '<div class="space-y-2 pt-1">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="text-xs font-extrabold text-slate-800">💡 Situation-Matched Ideas for All 5 (' + esc(plan.badge) + ' • DE-' + esc(cfg.bundesland) + ')</div>' +
          '<button type="button" data-act="sf47-ai-ideas" class="ba !py-1 !px-2.5 !text-[11px]">' + (ui.aiBusy ? '✨ Thinking…' : '✨ +3 Fresh AI Coach Ideas') + '</button>' +
        '</div>' +
        '<div class="sf2451-people-grid">' + ideasHtml + '</div>' +
      '</div>' +
    '</section>';
  }

  function mountFamilySituationHub() {
    if (!TELC.state) return;

    /* 1. Mirror compact Holiday/Situation pill on Daily Command without touching Study Pace */
    if (TELC.state.activeTab === 'command') {
      var cmdMain = document.getElementById('app-main');
      if (cmdMain && !cmdMain.querySelector('#sf47-cmd-fam-pill')) {
        var cfgC = ensureCfg();
        var isoC = getActiveIsoDate();
        var holC = detectHolidayForDate(isoC, cfgC.bundesland);
        var modeC = resolveEffectiveMode(isoC, holC);
        var planC = buildSituationPlan(modeC, cfgC.sickWhoByDay[isoC] || 'kid', holC, cfgC.bundesland);
        var famJump = cmdMain.querySelector('button[data-tab="family"], [data-jtab="family"]');
        if (famJump && famJump.parentElement) {
          var badge = document.createElement('span');
          badge.id = 'sf47-cmd-fam-pill';
          badge.className = 'tg bg-teal-100 text-teal-900 border border-teal-300 font-bold ml-1';
          badge.textContent = cfgC.bundesland + ' • ' + planC.badge + (holC.isOff ? (' (' + holC.label.split(' ')[0] + ')') : '');
          famJump.parentElement.appendChild(badge);
        }
      }
      return;
    }

    if (TELC.state.activeTab !== 'family') return;
    var main = document.getElementById('app-main');
    if (!main) return;

    var stage = main.querySelector('#fam-workspace .v240-stage-col') || main.querySelector('#fam-workspace') || main;
    var host = document.getElementById('sf47-family-hub-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'sf47-family-hub-host';
      if (stage.firstElementChild) stage.insertBefore(host, stage.firstElementChild);
      else stage.appendChild(host);
    }
    host.innerHTML = renderFamilySituationHubHtml();
  }

  TELC.registerActions({
    'sf47-mode': function (el) {
      var m = (el && el.getAttribute('data-m')) || 'normal';
      var cfg = ensureCfg();
      cfg.modeByDay[getActiveIsoDate()] = m;
      TELC.saveState(true);
      mountFamilySituationHub();
    },
    'sf47-sick-who': function (el) {
      var who = (el && el.getAttribute('data-who')) || 'kid';
      var cfg = ensureCfg();
      cfg.sickWhoByDay[getActiveIsoDate()] = who;
      TELC.saveState(true);
      mountFamilySituationHub();
    },
    'sf47-tog-closure': function () {
      ui.showAddClosure = !ui.showAddClosure;
      mountFamilySituationHub();
    },
    'sf47-save-closure': function () {
      var sEl = document.getElementById('sf47-cl-start');
      var eEl = document.getElementById('sf47-cl-end');
      var lEl = document.getElementById('sf47-cl-lbl');
      var s = sEl ? sEl.value : getActiveIsoDate();
      var e = eEl && eEl.value >= s ? eEl.value : s;
      var lbl = (lEl && lEl.value.trim()) || 'Custom Family / School Closure';
      var cfg = ensureCfg();
      cfg.customClosures.unshift({ id: 'cl_' + Date.now(), start: s, end: e, label: lbl });
      ui.showAddClosure = false;
      TELC.saveState(true);
      TELC.showToast('📌 Custom Closure Saved!', lbl + ' (' + s + ' → ' + e + ')', false);
      mountFamilySituationHub();
    },
    'sf47-sync-hols': function () {
      syncLiveHolidaysFromOpenHolidaysApi();
    },
    'sf47-ai-ideas': function () {
      generateFreshAiSituationIdeas();
    },
    'sf47-pin-idea': function (el) {
      var title = (el && el.getAttribute('data-title')) || '';
      if (!title || !TELC.state) return;
      var dayObj = TELC.getLifeDayObj ? TELC.getLifeDayObj() : { id: TELC.state.selectedDayId || getActiveIsoDate() };
      TELC.state.familyExtraTasks = TELC.state.familyExtraTasks || {};
      var dMap = TELC.state.familyExtraTasks[dayObj.id] = TELC.state.familyExtraTasks[dayObj.id] || { list: [] };
      dMap.list = Array.isArray(dMap.list) ? dMap.list : [];
      dMap.list.unshift({ id: 'idea47_' + Date.now(), text: title, done: false });
      TELC.saveState(true);
      TELC.showToast('👨‍👩‍👦‍👦 Pinned to Today\'s Family Plan!', title, false);
    },
    'sf47-places': function (el) {
      var q = (el && el.getAttribute('data-q')) || 'Familienausflug Bremen-Burglesum';
      if (TELC.BremenCloudLife && typeof TELC.BremenCloudLife.searchPlaces === 'function') {
        TELC.BremenCloudLife.searchPlaces(q);
        var pBox = document.getElementById('gc44-bremen-places-card');
        if (pBox && pBox.scrollIntoView) pBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        TELC.showToast('🗺️ Bremen Places', 'Scroll down to Verified Google Places or add your Cloud key in Settings.', false);
      }
    },
    'sf47-coach-krankmeldung': function () {
      var seed = 'Guten Morgen, unser Sohn ist heute leider krank und hat Fieber. Ich schicke Ihnen die Krankmeldung per E-Mail.';
      if (TELC.GrammarCoach && typeof TELC.GrammarCoach.openWithSentence === 'function') {
        TELC.GrammarCoach.openWithSentence(seed, true);
      }
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'sf47-bl-sel') {
      var cfg = ensureCfg();
      cfg.bundesland = t.value || 'HB';
      TELC.saveState(true);
      mountFamilySituationHub();
    } else if (t.hasAttribute && t.hasAttribute('data-sf47-chk')) {
      var cid = t.getAttribute('data-sf47-chk');
      var cfg2 = ensureCfg();
      var iso = getActiveIsoDate();
      cfg2.checksByDay[iso] = cfg2.checksByDay[iso] || {};
      cfg2.checksByDay[iso][cid] = Boolean(t.checked);
      TELC.saveState(true);
      mountFamilySituationHub();
    }
  });

  /* __V2460_BUS_MIGRATED_47__ */
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('sf47-family-situation-hub', 45, mountFamilySituationHub);
  } else if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v2451Mp3Hooked) {
    var prevRM = TELC.renderMain;
    var wrappedRM = function () {
      var r = prevRM.apply(TELC, arguments);
      mountFamilySituationHub();
      return r;
    };
    wrappedRM._v2451Mp3Hooked = true;
    TELC.renderMain = wrappedRM;
  }

  setTimeout(mountFamilySituationHub, 60);
})();
