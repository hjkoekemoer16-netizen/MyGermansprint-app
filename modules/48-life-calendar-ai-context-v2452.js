/* ============================================================================
   STANDFEST v24.5.2 — MODULE 48: UNIFIED LIFE, HOLIDAY & EVENT AI CONTEXT BUS
   - Adapts Live AI Prompts (`TELC.callAI`) & Offline Faith Devotion Questions
     to Public Holidays (`Feiertage`), School Holidays (`Schulferien`),
     Birthdays, Anniversaries, Trips, Google Calendar & Family Situation Modes
   - Includes Same-Day Status + 3-Day Lookahead
   - Strictly Protects German Exam Graders & 100% Pure Study-Only Pace
   Strict-CSP • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2452_MP1_LIFE_CALENDAR_AI_CONTEXT__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2452LifeContextLoaded) return;
  TELC._v2452LifeContextLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  var BUILTIN_FAMILY_SEEDS = [{"id": "mem_hennie", "kind": "birthday", "name": "Hennie", "role": "Husband, Dad & Engineer", "dob": "1984-05-16"}, {"id": "mem_christelle", "kind": "birthday", "name": "Christelle", "role": "Wife & First Ministry", "dob": "1986-12-11"}, {"id": "mem_juandre", "kind": "birthday", "name": "Juandré", "role": "Eldest Son", "dob": "2015-01-10"}, {"id": "mem_divan", "kind": "birthday", "name": "Divan", "role": "Middle Son", "dob": "2018-08-10"}, {"id": "mem_daniel", "kind": "birthday", "name": "Daniel", "role": "Baby Son", "dob": "2026-07-13"}, {"id": "mem_anniversary", "kind": "anniversary", "name": "Hennie & Christelle Wedding Anniversary", "role": "Wedding Anniversary", "dob": "2013-03-09"}];

  /* Official KMK School Holiday Ranges (`Schulferien` 2025-2028) */
  var KMK_SCHULFERIEN = {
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

  var _gcalCacheMem = null;
  function warmGcalCacheOnce() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem('telc_google_cal_cache_v1') : null;
      if (raw) _gcalCacheMem = JSON.parse(raw);
    } catch (e) {}
    if (!_gcalCacheMem && TELC.IdbKV && typeof TELC.IdbKV.get === 'function') {
      TELC.IdbKV.get('telc_google_cal_cache_v1').then(function (obj) {
        if (obj && typeof obj === 'object') _gcalCacheMem = obj;
      }).catch(function () {});
    }
  }
  warmGcalCacheOnce();

  function todayRealIso() {
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  }

  function resolveActiveIsoDate(optIso) {
    if (optIso && /^\d{4}-\d{2}-\d{2}$/.test(optIso)) return optIso;
    if (TELC.getLifeDayObj) {
      var ld = TELC.getLifeDayObj();
      if (ld && ld.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(ld.isoDate)) return ld.isoDate;
      if (ld && ld.id && /^\d{4}-\d{2}-\d{2}$/.test(ld.id)) return ld.id;
    }
    var sel = TELC.state && TELC.state.selectedDayId;
    if (sel && /^\d{4}-\d{2}-\d{2}$/.test(sel)) return sel;
    return todayRealIso();
  }

  function shiftIsoDays(isoDate, deltaDays) {
    var parts = String(isoDate).split('-');
    var dt = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]) + deltaDays));
    return dt.toISOString().slice(0, 10);
  }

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

  function utcToIso(dt, offsetDays) {
    return new Date(dt.getTime() + (offsetDays || 0) * 86400000).toISOString().slice(0, 10);
  }

  function getBundesland() {
    var fh = TELC.state && TELC.state.familyHubV2451;
    return String((fh && fh.bundesland) || 'HB').toUpperCase();
  }

  function evaluateSingleDateCalendar(isoDate, blCode) {
    var st = String(blCode || 'HB').toUpperCase();
    var yr = Number(isoDate.slice(0, 4)) || new Date().getFullYear();
    var ea = easterUtc(yr);

    var pub = {};
    pub[yr + '-01-01'] = 'Neujahrstag (New Year's Day)';
    pub[utcToIso(ea, -2)] = 'Karfreitag (Good Friday)';
    pub[utcToIso(ea, 1)] = 'Ostermontag (Easter Monday)';
    pub[yr + '-05-01'] = 'Tag der Arbeit (May Day)';
    pub[utcToIso(ea, 39)] = 'Christi Himmelfahrt (Ascension Day)';
    pub[utcToIso(ea, 50)] = 'Pfingstmontag (Whit Monday)';
    pub[yr + '-10-03'] = 'Tag der Deutschen Einheit';
    pub[yr + '-12-25'] = '1. Weihnachtstag (Christmas Day)';
    pub[yr + '-12-26'] = '2. Weihnachtstag (Boxing Day)';

    if (['BB', 'HB', 'HH', 'MV', 'NI', 'SN', 'ST', 'SH', 'TH'].indexOf(st) !== -1) pub[yr + '-10-31'] = 'Reformationstag';
    if (['BW', 'BY', 'NW', 'RP', 'SL'].indexOf(st) !== -1) pub[yr + '-11-01'] = 'Allerheiligen';
    if (['BW', 'BY', 'HE', 'NW', 'RP', 'SL'].indexOf(st) !== -1) pub[utcToIso(ea, 60)] = 'Fronleichnam';
    if (['BW', 'BY', 'ST'].indexOf(st) !== -1) pub[yr + '-01-06'] = 'Heilige Drei Könige';
    if (['BE', 'MV'].indexOf(st) !== -1) pub[yr + '-03-08'] = 'Internationaler Frauentag';
    if (st === 'TH') pub[yr + '-09-20'] = 'Weltkindertag';

    var specialEve = '';
    if (isoDate.slice(5) === '12-24') specialEve = 'Heiligabend (Christmas Eve — shops close ~14:00)';
    else if (isoDate.slice(5) === '12-31') specialEve = 'Silvester (New Year's Eve — shops close ~14:00)';
    else if (isoDate === utcToIso(ea, 0)) specialEve = 'Ostersonntag (Easter Sunday)';

    var fh = (TELC.state && TELC.state.familyHubV2451) || {};
    var closures = Array.isArray(fh.customClosures) ? fh.customClosures : [];
    var customHit = '';
    for (var ci = 0; ci < closures.length; ci++) {
      var c = closures[ci];
      if (c && isoDate >= c.start && isoDate <= c.end) {
        customHit = c.label || 'Custom Family / School Closure';
        break;
      }
    }

    var synced = (fh.syncedRanges && fh.syncedRanges[st]) || [];
    var ferienPool = synced.concat(KMK_SCHULFERIEN[st] || KMK_SCHULFERIEN.HB);
    var ferienHit = null;
    for (var fi = 0; fi < ferienPool.length; fi++) {
      var rg = ferienPool[fi];
      if (rg && isoDate >= rg[0] && isoDate <= rg[1]) {
        ferienHit = { start: rg[0], end: rg[1], name: rg[2] };
        break;
      }
    }

    var wd = new Date(isoDate + 'T12:00:00').getDay();
    var isWeekend = (wd === 0 || wd === 6);
    var pubHit = pub[isoDate] || '';
    var isSchoolOff = Boolean(pubHit || ferienHit || customHit || isWeekend);
    var shopsClosed = Boolean(pubHit || wd === 0);

    return {
      iso: isoDate,
      weekday: wd,
      isWeekend: isWeekend,
      publicHoliday: pubHit,
      specialEve: specialEve,
      schoolHoliday: ferienHit,
      customClosure: customHit,
      isSchoolOff: isSchoolOff,
      shopsClosed: shopsClosed
    };
  }

  /* Merge Built-in Family Birthdays & Wedding Anniversary with `TELC.state.familyEnrolledMembers` */
  function getMergedFamilyMilestones() {
    var byId = {};
    BUILTIN_FAMILY_SEEDS.forEach(function (d) {
      byId[d.id] = Object.assign({}, d);
    });
    var stored = (TELC.state && Array.isArray(TELC.state.familyEnrolledMembers)) ? TELC.state.familyEnrolledMembers : [];
    stored.forEach(function (s) {
      if (!s || !s.id) return;
      byId[s.id] = Object.assign(byId[s.id] || {}, s);
    });
    return Object.keys(byId).map(function (k) { return byId[k]; }).filter(function (m) {
      return m && !m.deleted && m.dob && /^\d{4}-\d{2}-\d{2}$/.test(m.dob);
    });
  }

  function findMilestonesOnDate(isoDate, members) {
    var md = isoDate.slice(5);
    var yr = Number(isoDate.slice(0, 4));
    var hits = [];
    members.forEach(function (m) {
      var mMd = m.dob.slice(5);
      /* Leap-day safety: Feb 29celebrated Feb 28 on non-leap years */
      var isLeap = (yr % 4 === 0 && yr % 100 !== 0) || (yr % 400 === 0);
      if (mMd === '02-29' && !isLeap) mMd = '02-28';
      if (mMd === md) {
        var spanYears = Math.max(0, yr - Number(m.dob.slice(0, 4)));
        var desc = m.kind === 'anniversary'
          ? (m.name + ' (' + spanYears + ' years!)')
          : (m.kind === 'milestone' ? m.name : (m.name + ''s Birthday (turning ' + spanYears + '!)'));
        hits.push({ kind: m.kind || 'birthday', name: m.name, years: spanYears, label: desc });
      }
    });
    return hits;
  }

  function findTripsAndGcalEventsOnDate(isoDate) {
    var notes = [];
    var st = TELC.state || {};
    var savedTrips = Array.isArray(st.tripsSavedItems) ? st.tripsSavedItems : [];
    savedTrips.forEach(function (tr) {
      if (!tr || tr.deleted) return;
      var s = tr.startDate || tr.plannedDate || tr.date || '';
      var e = tr.endDate || s;
      if (s && isoDate >= s && isoDate <= e) {
        notes.push('Planned Family Trip/Outing: ' + (tr.title || 'Family Outing'));
      }
    });

    if (_gcalCacheMem) {
      var allDay = (_gcalCacheMem.allDayByDate && _gcalCacheMem.allDayByDate[isoDate]) || [];
      allDay.forEach(function (ev) {
        var sum = (ev && (ev.summary || ev.title)) || '';
        if (sum) notes.push('Calendar Event: ' + sum);
      });
    }
    return notes;
  }

  /* Master Context Snapshot for Any Date (`Today` / `selectedDayId`) + 3-Day Lookahead */
  function getLifeContextSnapshot(optIsoDate) {
    var iso = resolveActiveIsoDate(optIsoDate);
    var bl = getBundesland();
    var todayCal = evaluateSingleDateCalendar(iso, bl);
    var members = getMergedFamilyMilestones();
    var todayMilestones = findMilestonesOnDate(iso, members);
    var todayExternal = findTripsAndGcalEventsOnDate(iso);

    /* Active Family Situation Toggle from Module 47 */
    var fh = (TELC.state && TELC.state.familyHubV2451) || {};
    var rawMode = (fh.modeByDay && fh.modeByDay[iso]) || '';
    var sickWho = (fh.sickWhoByDay && fh.sickWhoByDay[iso]) || 'kid';
    var effectiveMode = rawMode || ((todayCal.publicHoliday || todayCal.schoolHoliday || todayCal.customClosure) ? 'holiday' : 'normal');

    /* 3-Day Lookahead (`+1`, `+2`, `+3` days) */
    var lookahead = [];
    var prevSchoolOff = todayCal.isSchoolOff;
    for (var d = 1; d <= 3; d++) {
      var fIso = shiftIsoDays(iso, d);
      var fCal = evaluateSingleDateCalendar(fIso, bl);
      var whenLbl = d === 1 ? 'Tomorrow (' + fIso + ')' : ('In ' + d + ' days (' + fIso + ')');

      if (fCal.publicHoliday) lookahead.push(whenLbl + ': Public Holiday — ' + fCal.publicHoliday + ' (shops closed)');
      else if (fCal.specialEve) lookahead.push(whenLbl + ': ' + fCal.specialEve);

      /* Detect school-vacation transition (e.g. last day of holidays before school resumes tomorrow!) */
      if (d === 1 && prevSchoolOff && !fCal.isSchoolOff) {
        lookahead.push('Tomorrow (' + fIso + '): Regular school resumes for Juandré (12y) & Divan (8y)');
      } else if (d === 1 && !prevSchoolOff && fCal.schoolHoliday) {
        lookahead.push('Tomorrow (' + fIso + '): School holidays begin (' + fCal.schoolHoliday.name + ')');
      }

      findMilestonesOnDate(fIso, members).forEach(function (ms) {
        lookahead.push(whenLbl + ': 🎉 ' + ms.label);
      });
      findTripsAndGcalEventsOnDate(fIso).forEach(function (evTxt) {
        lookahead.push(whenLbl + ': ' + evTxt);
      });
    }

    /* Crisp UI Badge */
    var badgeParts = [];
    if (todayMilestones.length) badgeParts.push('🎉 ' + todayMilestones[0].label);
    if (effectiveMode === 'sick') badgeParts.push('🤒 Sick / Recovery (' + sickWho + ')');
    else if (todayCal.publicHoliday) badgeParts.push('🇩🇪 ' + todayCal.publicHoliday);
    else if (todayCal.specialEve) badgeParts.push('✨ ' + todayCal.specialEve.split(' (')[0]);
    if (todayCal.schoolHoliday) badgeParts.push('🏖️ ' + todayCal.schoolHoliday.name);
    else if (todayCal.customClosure) badgeParts.push('📌 ' + todayCal.customClosure);
    else if (todayCal.isWeekend && !badgeParts.length) badgeParts.push('🏡 Weekend (No School)');
    if (!badgeParts.length) badgeParts.push('🎒 Regular Bremen School & Work Week');

    /* Build Authoritative Prompt Context Block for `TELC.callAI` */
    var lines = [
      '=== ACTIVE HOUSEHOLD, HOLIDAY & CALENDAR CONTEXT (' + iso + ' • DE-' + bl + ' Bremen-Burglesum) ==='
    ];
    if (todayCal.schoolHoliday) {
      lines.push('- SCHOOL VACATION ACTIVE: ' + todayCal.schoolHoliday.name + ' (' + todayCal.schoolHoliday.start + ' to ' + todayCal.schoolHoliday.end + '). Juandré (12y) & Divan (8y) are ON SCHOOL VACATION — do NOT reference attending school classes, school runs, or homework this week; connect instead to holiday time, home life, brothers, outings, or friendships!');
    } else if (todayCal.publicHoliday) {
      lines.push('- STATUTORY PUBLIC HOLIDAY TODAY: ' + todayCal.publicHoliday + '. Schools, offices, and supermarkets are CLOSED in DE-' + bl + '. No school today.');
    } else if (todayCal.customClosure) {
      lines.push('- CUSTOM SCHOOL/FAMILY CLOSURE TODAY: ' + todayCal.customClosure + '. Boys have no school today.');
    } else if (todayCal.isWeekend) {
      lines.push('- WEEKEND TODAY (' + (todayCal.weekday === 0 ? 'Sunday — Church, Family Rest & Shops Closed' : 'Saturday — Family Day, No School') + ').');
    } else {
      lines.push('- REGULAR SCHOOL & WORK WEEKDAY in DE-' + bl + ' (Juandré 12y & Divan 8y in school term).');
    }

    if (todayCal.specialEve) lines.push('- SEASONAL / SPECIAL DAY: ' + todayCal.specialEve + '.');
    if (effectiveMode === 'sick') {
      var sickTarget = sickWho === 'baby' ? 'baby Daniel (5m) / rough night' : (sickWho === 'parent' ? 'Mom or Dad recovering' : 'one of the older boys (Juandré 12y / Divan 8y)');
      lines.push('- ACTIVE FAMILY SITUATION = SICK / RECOVERY CARE (' + sickTarget + '): Keep suggestions, prayers, and questions extra gentle, restful, low-energy, and guilt-free.');
    } else if (effectiveMode && effectiveMode !== 'normal' && effectiveMode !== 'holiday') {
      lines.push('- ACTIVE FAMILY SITUATION MODE: ' + effectiveMode.toUpperCase() + '.');
    }

    todayMilestones.forEach(function (ms) {
      lines.push('- IMPORTANT FAMILY CELEBRATION TODAY: ' + ms.label + ' — celebrate and honor this warmly!');
    });
    todayExternal.forEach(function (ex) {
      lines.push('- SCHEDULED TODAY: ' + ex);
    });
    if (lookahead.length) {
      lines.push('- 3-DAY UPCOMING LOOKAHEAD: ' + lookahead.slice(0, 4).join(' | '));
    }

    return {
      iso: iso,
      bundesland: bl,
      calendar: todayCal,
      isSchoolOff: todayCal.isSchoolOff,
      shopsClosed: todayCal.shopsClosed,
      situationMode: effectiveMode,
      sickWho: sickWho,
      todayMilestones: todayMilestones,
      todayExternal: todayExternal,
      lookahead: lookahead,
      summaryBadge: badgeParts.join(' • '),
      promptBlock: lines.join('\n')
    };
  }

  /* ==========================================================================
     1. AUTOMATIC `TELC.callAI` SYSTEM-PROMPT INJECTOR (WITH EXAM RUBRIC GUARD)
     ========================================================================== */

  /* Strictly exclude German Study graders, mock exams & lexicon parsers (`Q2A`) */
  var PURE_STUDY_TASK_RE = /^(?:ai-ping|grade|de-|mock|me-|brief|write|voc-anki|study-trans|sf45-grammar|sf46-bidir|tm-diag|sb-|verb-)/i;

  function shouldInjectLifeContext(opts) {
    if (!opts || opts._skipLifeContext) return false;
    var tid = String(opts.taskId || '');
    if (PURE_STUDY_TASK_RE.test(tid)) return false;

    var sys = String(opts.system || '');
    /* Always inject into Faith, Family, Habits, Trips, Concierge, Exercise & Life Pacing */
    if (/^(?:soap-|bp-|faith|fam-|sf47-|sf51-|hoth|habit|trip|ex-|v22-adapt)/i.test(tid)) return true;
    if (/(?:Juandr|Divan|Family Table|Devotional|S\.O\.A\.P|Burglesum|Family Coach|Habits of the Household|Weekend Trip)/i.test(sys)) return true;

    /* Active non-study tabs automatically receive context */
    var tab = TELC.state && TELC.state.activeTab;
    if (tab && tab !== 'study' && tab !== 'settings') return true;
    return false;
  }

  function installCallAiContextHook() {
    if (typeof TELC.callAI !== 'function' || TELC.callAI._v2452LifeCtxWrapped) return;
    var origCallAI = TELC.callAI;
    var wrappedCallAI = function (opts, onDone) {
      if (opts && typeof opts === 'object' && shouldInjectLifeContext(opts)) {
        var ctx = getLifeContextSnapshot();
        var baseSys = String(opts.system || '');
        if (baseSys.indexOf('ACTIVE HOUSEHOLD, HOLIDAY & CALENDAR CONTEXT') === -1) {
          opts = Object.assign({}, opts, {
            system: baseSys + '\n\n' + ctx.promptBlock
          });
        }
      }
      return origCallAI.call(TELC, opts, onDone);
    };
    wrappedCallAI._v2452LifeCtxWrapped = true;
    TELC.callAI = wrappedCallAI;
  }

  /* ==========================================================================
     2. DYNAMIC OFFLINE FAITH DEVOTION QUESTIONS & TABLE GUIDE FIX (`Mod 31`)
     ========================================================================== */

  function buildContextAwareDevotionQuestions(slot, scriptureRef, ctx) {
    var ref = scriptureRef || 'today's Scripture';
    var c = ctx || getLifeContextSnapshot();

    if (slot === 'family') {
      var bdayToday = c.todayMilestones[0];
      var bdaySoon = (c.lookahead || []).filter(function (x) { return x.indexOf('🎉') !== -1; })[0] || '';

      var q1Juandre = '';
      if (bdayToday) {
        q1Juandre = '👦 For Juandré (12y): As we celebrate ' + bdayToday.label + ' today, what truth or promise in ' + ref + ' encourages you most for the year ahead?';
      } else if (c.situationMode === 'sick') {
        q1Juandre = '👦 For Juandré (12y): When someone at home is resting and recovering today, how does God's care and peace in ' + ref + ' encourage us tonight?';
      } else if (c.calendar.specialEve && /Silvester|Neujahr/i.test(c.calendar.specialEve + ' ' + c.calendar.publicHoliday)) {
        q1Juandre = '👦 For Juandré (12y): As we step from the Christmas holidays into a brand-new year, what test of trust in ' + ref + ' stands out for life at home or with friends?';
      } else if (c.calendar.schoolHoliday) {
        q1Juandre = '👦 For Juandré (12y): During your ' + c.calendar.schoolHoliday.name + ' break, what choice or test of trust stands out in ' + ref + ', and how does it connect to home life, brothers, or friendships?';
      } else if (c.isSchoolOff) {
        q1Juandre = '👦 For Juandré (12y): In ' + ref + ', what tough choice or test of trust stands out, and how can we live it out at home or with friends this weekend?';
      } else {
        q1Juandre = '👦 For Juandré (12y): In ' + ref + ', what tough choice or test of trust stands out, and how does that connect to school or friendships this week?';
      }

      var q2Divan = c.situationMode === 'sick'
        ? ('👦 For Divan (8y): What do you love most about how God brings comfort and help in ' + ref + '?')
        : ('👦 For Divan (8y): If you were standing right in the middle of ' + ref + ', what would surprise you most about what God does?');

      var q3Blessing = bdayToday
        ? ('🎉 Celebration Blessing: What is one thing we thank God for about ' + bdayToday.name + ' as we pray over Mom, Juandré, Divan, and baby Daniel tonight?')
        : (bdaySoon
          ? ('👶 Household Blessing (' + bdaySoon.replace(/^.*🎉\s*/, '') + ' coming up!): How can we show God's kindness from ' + ref + ' to Mom, baby Daniel, and each other tomorrow?')
          : (c.isSchoolOff
            ? ('👶 Holiday Household Blessing: What is one cheerful way we can show God's kindness from ' + ref + ' to Mom and baby Daniel during our day together tomorrow?')
            : ('👶 Household Blessing: What is one way we can show God's kindness from ' + ref + ' to Mom and baby Daniel tomorrow?')));

      return [q1Juandre, q2Divan, q3Blessing];
    }

    if (slot === 'evening') {
      return [
        '🌿 Gratitude (' + c.summaryBadge + '): Where did you trace God's quiet mercy with Christelle and the boys today in light of ' + ref + '?',
        '🕊️ Surrender: Which unfinished task, pressure, or tomorrow concern does ' + ref + ' invite you to hand over before sleep?',
        '🙏 Rest: How does ' + ref + ' anchor your heart in Christ's finished work as you close your eyes tonight?'
      ];
    }

    return [
      '📖 Observation (' + ref + '): What attribute of God's character or covenant promise anchors this passage?',
      '💍👦 Household Stewardship (' + c.summaryBadge + '): How can this truth shape my patience and presence today with Christelle, Juandré, Divan, and baby Daniel?',
      '⚒️ Calling & Rhythm: What specific obedience, peace, or focus does ' + ref + ' call for in today's schedule?'
    ];
  }

  var STALE_SCHOOL_RE = /how does that connect to school or friendships this week\?/i;

  function installBiblePlansOfflineTemplateHook() {
    var BP = TELC.BiblePlans;
    if (!BP || BP._v2452CtxHooked || typeof BP.renderSlotQuestionsBox !== 'function') return;
    BP._v2452CtxHooked = true;

    var origRenderBox = BP.renderSlotQuestionsBox;
    BP.renderSlotQuestionsBox = function (d, slot, res) {
      var ctx = getLifeContextSnapshot(d && (d.isoDate || d.id));
      var rec = BP.getSoapRecord ? BP.getSoapRecord(d.id, slot) : null;
      var hadSaved = Boolean(rec && Array.isArray(rec.aiQuestions) && rec.aiQuestions.length);
      var isStaleOfflineSchool = hadSaved && ctx.isSchoolOff && rec.aiQuestions.some(function (q) {
        return STALE_SCHOOL_RE.test(String(q || ''));
      });

      var tempInjected = false;
      if (rec && (!hadSaved || isStaleOfflineSchool)) {
        rec.aiQuestions = buildContextAwareDevotionQuestions(slot, res && res.scripture, ctx);
        tempInjected = !hadSaved;
      }

      var html = origRenderBox.apply(BP, arguments);

      /* Do not dirty Cloud Sync state passively on read; keep dynamic until user requests AI */
      if (tempInjected && rec) {
        rec.aiQuestions = [];
      }

      /* Add subtle Context Awareness Pill right inside the Devotion Questions box */
      var badgeHtml = '<div class="text-[10.5px] font-bold text-teal-900 bg-teal-50/90 border border-teal-200 rounded-lg px-2 py-0.5 inline-flex items-center gap-1">' +
        '<span>📅 Context:</span><span>' + esc(ctx.summaryBadge) + '</span></div>';
      return html.replace('</ul>', '</ul>' + badgeHtml);
    };
  }

  TELC.LifeContext = {
    getContext: getLifeContextSnapshot,
    evaluateDate: evaluateSingleDateCalendar,
    buildDevotionQuestions: buildContextAwareDevotionQuestions,
    shouldInject: shouldInjectLifeContext
  };

  function bootLifeContextHooks() {
    installCallAiContextHook();
    installBiblePlansOfflineTemplateHook();
  }

  bootLifeContextHooks();
  setTimeout(bootLifeContextHooks, 60);
})();
