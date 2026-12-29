/* =====================================================================
   MODULE 34 (Standfest v23.7): FAMILY ENROLLMENT DIRECTORY & SMART
   30-DAY WEEKLY AI BIRTHDAY COUNTDOWN ENGINE
   - Pre-Enrolled Household: Hennie (16.05.1984), Christelle (11.12.1986),
     Juandré (10.01.2015), Divan (10.08.2018) & Daniel (13.07.2026)
   - Syncs Names, Birthdates & Interests to Family Hub & Shared-Years Chart
   - Calendar 🎂 Markers, DaySolver 90m Birthday Block & T-30..T-1 Tracker
   - Auto-Stops Weekly Reminders When Gift + Plan Are Checked; Always Fires T-1!
   ===================================================================== */
/* __V237_MP2_FAMILY_ENROLLMENT_BIRTHDAYS__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  var DEFAULT_ENROLLED = [
    {
      id: 'mem_hennie',
      memberKey: 'self',
      kind: 'birthday',
      icon: '👨',
      name: 'Hennie',
      role: 'Husband, Dad & Engineer',
      dob: '1984-05-16',
      sizes: '',
      favTreat: 'Good coffee, grill/steak & unhurried family outing',
      interests: 'Multidisciplinary engineering, DIN VDE 0100, Crosstrainer & Power Tower fitness, Faith & German C1',
      wishlist: '',
      blessingNote: 'Steadfast, immovable, always abounding in the work of the Lord (1 Cor 15:58).',
      builtin: true,
      updatedAt: 1,
      deleted: false
    },
    {
      id: 'mem_christelle',
      memberKey: 'wife',
      kind: 'birthday',
      icon: '💍',
      name: 'Christelle',
      role: 'Wife & First Ministry',
      dob: '1986-12-11',
      sizes: '',
      favTreat: 'Quiet café coffee, dark chocolate & unhurried walk together',
      interests: 'Peaceful rest, thoughtful marriage connection, family memories & cosy home moments',
      wishlist: '',
      blessingNote: 'Her children rise up and call her blessed; her husband also, and he praises her (Prov 31:28).',
      builtin: true,
      updatedAt: 1,
      deleted: false
    },
    {
      id: 'mem_juandre',
      memberKey: 'son12',
      kind: 'birthday',
      icon: '👦',
      name: 'Juandré',
      role: 'Eldest Son',
      dob: '2015-01-10',
      sizes: '',
      favTreat: 'Homemade burgers & chocolate birthday cake',
      interests: 'Chess & strategy games, electronics/engineering curiosity, Power Tower fitness & tech projects',
      wishlist: '',
      blessingNote: 'Growing in wisdom, courage, and Christlike example as eldest brother.',
      builtin: true,
      updatedAt: 1,
      deleted: false
    },
    {
      id: 'mem_divan',
      memberKey: 'son8',
      kind: 'birthday',
      icon: '👦',
      name: 'Divan',
      role: 'Middle Son',
      dob: '2018-08-10',
      sizes: '',
      favTreat: 'Waffles / pancakes & ice cream',
      interests: 'Lego & Kapla invention builds, active ball/movement games, riddles, crafts & adventure stories',
      wishlist: '',
      blessingNote: 'Full of joyful imagination, big laughter, and a kind brotherly heart.',
      builtin: true,
      updatedAt: 1,
      deleted: false
    },
    {
      id: 'mem_daniel',
      memberKey: 'baby5m',
      kind: 'birthday',
      icon: '👶',
      name: 'Daniel',
      role: 'Baby Son',
      dob: '2026-07-13',
      sizes: '68 / 74',
      favTreat: 'Warm cuddles, songs & sensory playmat',
      interests: 'Grasping & crinkle sensory toys, playmat tummy time, stroller/carrier walks & big brothers\' smiles',
      wishlist: '',
      blessingNote: 'The Lord bless you and keep you and give you peace (Numbers 6:24–26).',
      builtin: true,
      updatedAt: 1,
      deleted: false
    },
    /* __V237_MP3_WEDDING_ANNIVERSARY_2013__ */
    {
      id: 'mem_anniversary',
      memberKey: 'anniversary',
      kind: 'anniversary',
      icon: '💍',
      name: 'Hennie & Christelle Wedding Anniversary',
      role: 'Wedding Anniversary',
      dob: '2013-03-09',
      sizes: '',
      favTreat: 'Special dinner date, flowers & unhurried evening together',
      interests: 'Marriage celebration, gratitude walk, favorite restaurant or romantic getaway',
      wishlist: '',
      blessingNote: 'Two are better than one... a threefold cord is not quickly broken (Ecclesiastes 4:9–12).',
      builtin: true,
      updatedAt: 1,
      deleted: false
    }
  ];

  TELC.registerDefaults({
    familyEnrolledMembers: [],
    familyBirthdayPrep: {}
  });

  /* Pure ephemeral UI state — never dirties Cloud Sync passively! */
  var ui = {
    selectedId: 'mem_juandre',
    addMode: '',            /* '' | 'anniversary' | 'milestone' */
    addName: '',
    addRole: '',
    addDob: '',
    addInterests: '',
    delAskId: '',
    aiFocusByKey: {},       /* { '2027_mem_juandre': 'both' | 'gift' | 'celebration' } */
    aiBudgetByKey: {},      /* { '2027_mem_juandre': '50' } */
    stagedAiByKey: {},      /* { '2027_mem_juandre': [ { kind, title, detail, estEur } ] } */
    rejectedIdeasByKey: {},
    expandedReadyMap: {},   /* toggle collapsed green 100%-ready card on Family Hub */
    toastedSessionMap: {}
  };

  function isPhone() {
    return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
  }

  function todayNoon() {
    var n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12, 0, 0);
  }

  function toIso(dt) {
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }

  function parseIsoNoon(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
  }

  function fmtDeDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? (m[3] + '.' + m[2] + '.' + m[1]) : String(iso || '');
  }

  function fmtShortDayMonth(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return String(iso || '');
    return Number(m[3]) + ' ' + (MONTHS_SHORT[Number(m[2]) - 1] || '');
  }

  function ordinal(n) {
    var num = Math.max(0, Number(n) || 0);
    var v = num % 100;
    if (v >= 11 && v <= 13) return num + 'th';
    var r = num % 10;
    return num + (r === 1 ? 'st' : r === 2 ? 'nd' : r === 3 ? 'rd' : 'th');
  }

  function isLeapYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  function buildOccurrenceDate(year, month, day) {
    var safeDay = (month === 2 && day === 29 && !isLeapYear(year)) ? 28 : day;
    return new Date(year, month - 1, safeDay, 12, 0, 0);
  }

  /* Merge stored `familyEnrolledMembers` over `DEFAULT_ENROLLED` without mutating state on boot */
  function getEnrolledMembers() {
    var stored = (TELC.state && Array.isArray(TELC.state.familyEnrolledMembers)) ? TELC.state.familyEnrolledMembers : [];
    var byId = {};
    DEFAULT_ENROLLED.forEach(function (d) {
      byId[d.id] = Object.assign({}, d);
    });
    stored.forEach(function (s) {
      if (!s || !s.id) return;
      if (byId[s.id]) {
        byId[s.id] = Object.assign({}, byId[s.id], s);
      } else {
        byId[s.id] = Object.assign({}, s);
      }
    });
    return Object.keys(byId)
      .map(function (id) { return byId[id]; })
      .filter(function (m) { return !m.deleted && m.dob && /^\d{4}-\d{2}-\d{2}$/.test(m.dob); });
  }

  function ensureWritableMembersList() {
    var st = TELC.state;
    if (!Array.isArray(st.familyEnrolledMembers) || !st.familyEnrolledMembers.length) {
      st.familyEnrolledMembers = getEnrolledMembers().map(function (m) { return Object.assign({}, m); });
    } else {
      /* Ensure all 5 built-ins are present if user previously added only a custom item */
      var existingIds = {};
      st.familyEnrolledMembers.forEach(function (m) { if (m && m.id) existingIds[m.id] = 1; });
      DEFAULT_ENROLLED.forEach(function (d) {
        if (!existingIds[d.id]) st.familyEnrolledMembers.push(Object.assign({}, d));
      });
    }
    return st.familyEnrolledMembers;
  }

  /* Compute live age, upcoming age, next occurrence date & daysUntil relative to refIso (defaults to real Today) */
  function computeMemberTimeline(member, optRefIso) {
    var refDt = (optRefIso && parseIsoNoon(optRefIso)) || todayNoon();
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(member.dob || ''));
    if (!m) return null;
    var bYear = Number(m[1]), bMonth = Number(m[2]), bDay = Number(m[3]);
    var dobDt = new Date(bYear, bMonth - 1, bDay, 12, 0, 0);

    /* Current lived age */
    var monthsLived = (refDt.getFullYear() - bYear) * 12 + (refDt.getMonth() - (bMonth - 1));
    if (refDt.getDate() < bDay) monthsLived--;
    var yearsCompleted = refDt.getFullYear() - bYear;
    if (refDt.getMonth() + 1 < bMonth || (refDt.getMonth() + 1 === bMonth && refDt.getDate() < bDay)) {
      yearsCompleted--;
    }
    /* __V2371_HF1_AGE_TRANSITION_FMT__ */
    yearsCompleted = Math.max(0, yearsCompleted);
    var curAgeLabel = (member.kind === 'anniversary')
      ? (yearsCompleted + 'y')
      : (monthsLived >= 0 && monthsLived < 12 ? (Math.max(0, monthsLived) + 'm') : (yearsCompleted + 'y'));

    /* Next occurrence on or after refDt */
    var candYear = refDt.getFullYear();
    var nextDt = buildOccurrenceDate(candYear, bMonth, bDay);
    if (nextDt.getTime() < refDt.getTime()) {
      candYear++;
      nextDt = buildOccurrenceDate(candYear, bMonth, bDay);
    }
    var daysUntil = Math.round((nextDt.getTime() - refDt.getTime()) / 86400000);
    var upcomingYears = Math.max(1, candYear - bYear);
    var nextAgeLabel = upcomingYears + 'y';
    var nextIso = toIso(nextDt);
    var prepKey = candYear + '_' + member.id;
    var transitionCompact = (daysUntil === 0)
      ? ('🎉 ' + nextAgeLabel + ' TODAY!')
      : (curAgeLabel + ' → ' + nextAgeLabel + ' in ' + daysUntil + 'd' + (daysUntil <= 30 ? (member.kind === 'anniversary' ? ' 💍' : ' 🎂') : ''));

    return {
      member: member,
      bYear: bYear,
      bMonth: bMonth,
      bDay: bDay,
      mmdd: String(bMonth).padStart(2, '0') + '-' + String(bDay).padStart(2, '0'),
      dobDe: fmtDeDate(member.dob),
      curAgeLabel: curAgeLabel,
      nextAgeLabel: nextAgeLabel,
      transitionCompact: transitionCompact,
      upcomingYears: upcomingYears,
      upcomingOrd: ordinal(upcomingYears),
      targetYear: candYear,
      nextIso: nextIso,
      nextDe: fmtDeDate(nextIso),
      nextShort: fmtShortDayMonth(nextIso),
      daysUntil: daysUntil,
      in30Window: (daysUntil >= 1 && daysUntil <= 30),
      isToday: (daysUntil === 0),
      isTomorrow: (daysUntil === 1),
      prepKey: prepKey
    };
  }

  function getAllTimelines(optRefIso) {
    var list = getEnrolledMembers().map(function (m) {
      return computeMemberTimeline(m, optRefIso);
    }).filter(Boolean);
    list.sort(function (a, b) { return a.daysUntil - b.daysUntil; });
    return list;
  }

  function getMatchesOnDate(dateIso) {
    var dt = parseIsoNoon(dateIso);
    if (!dt) return [];
    var y = dt.getFullYear(), mo = dt.getMonth() + 1, dy = dt.getDate();
    return getEnrolledMembers().filter(function (m) {
      var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(m.dob);
      if (!parts) return false;
      var bm = Number(parts[2]), bd = Number(parts[3]);
      if (bm === 2 && bd === 29 && !isLeapYear(y)) return (mo === 2 && dy === 28);
      return (bm === mo && bd === dy);
    }).map(function (m) {
      var bYear = Number(m.dob.slice(0, 4)) || y;
      var yrs = Math.max(0, y - bYear);
      return {
        member: m,
        years: yrs,
        ord: ordinal(yrs),
        isAnniv: m.kind === 'anniversary'
      };
    });
  }

  function getPrepRecord(prepKey, writeInit) {
    var map = (TELC.state && TELC.state.familyBirthdayPrep) || {};
    if (map[prepKey]) return map[prepKey];
    var blank = {
      giftDone: false,
      giftNote: '',
      planDone: false,
      planNote: '',
      budgetEur: 50,
      dismissedBucket: '',
      t1AckDate: '',
      updatedAt: 0
    };
    if (writeInit && TELC.state) {
      TELC.state.familyBirthdayPrep = TELC.state.familyBirthdayPrep || {};
      TELC.state.familyBirthdayPrep[prepKey] = blank;
    }
    return blank;
  }

  /* Weekly reminder cadence buckets (1 month out -> 3 weeks -> 2 weeks -> 1 week -> 3 days -> Mandatory T-1) */
  function getWeeklyReminderBucket(daysUntil) {
    if (daysUntil === 1) return { id: 'T1', label: '🔔 TOMORROW (T-1 Final Readiness Check!)' };
    if (daysUntil >= 2 && daysUntil <= 3) return { id: 'D3', label: '⏰ ' + daysUntil + ' Days Away — Final Week!' };
    if (daysUntil >= 4 && daysUntil <= 10) return { id: 'W1', label: '📅 1-Week Countdown (' + daysUntil + 'd left)' };
    if (daysUntil >= 11 && daysUntil <= 17) return { id: 'W2', label: '📅 2-Week Countdown (' + daysUntil + 'd left)' };
    if (daysUntil >= 18 && daysUntil <= 24) return { id: 'W3', label: '📅 3-Week Countdown (' + daysUntil + 'd left)' };
    if (daysUntil >= 25 && daysUntil <= 30) return { id: 'W4', label: '📅 1-Month Kickoff (' + daysUntil + 'd left)' };
    return null;
  }

  /**
   * Public Alert Resolver (used by Daily Command Banners, In-App Toasts,
   * Micro-Patch 4 Mobile Background Push & Micro-Patch 5 Google Calendar Sync):
   * - Stops weekly reminders IMMEDIATELY once BOTH `giftDone` and `planDone` are true.
   * - ALWAYS emits the `T-1 Day` Final Readiness Check (`daysUntil === 1`) even when both are true!
   */
  function getPendingAlerts(optTodayIso) {
    var refIso = optTodayIso || toIso(todayNoon());
    var timelines = getAllTimelines(refIso);
    var alerts = [];

    timelines.forEach(function (tl) {
      var m = tl.member, isAnniv = (m.kind === 'anniversary');
      var prep = getPrepRecord(tl.prepKey, false);
      var bothReady = Boolean(prep.giftDone && prep.planDone);

      if (tl.isToday) {
        alerts.push({
          kind: 'today',
          bucketId: 'T0',
          timeline: tl,
          prep: prep,
          bothReady: bothReady,
          title: isAnniv
            ? ('💍 Happy ' + tl.upcomingOrd + ' Anniversary — ' + m.name + '!')
            : ('🎂 Happy ' + tl.upcomingOrd + ' Birthday, ' + m.name + '!'),
          body: 'Protected 90m celebration block is ready on today\'s schedule!'
        });
        return;
      }

      if (tl.isTomorrow) {
        /* Mandatory T-1 Day Final Reminder Exception (fires even if bothReady === true!) */
        if (prep.t1AckDate === refIso) return;
        alerts.push({
          kind: 't1_final',
          bucketId: 'T1',
          timeline: tl,
          prep: prep,
          bothReady: bothReady,
          title: isAnniv
            ? ('💍 Tomorrow: ' + m.name + ' (' + tl.upcomingOrd + ' Anniversary)!')
            : ('🎂 Tomorrow is ' + m.name + '\'s ' + tl.upcomingOrd + ' Birthday!'),
          body: bothReady
            ? 'Gift & celebration are ✓ checked! Final T-1 check: gift wrapped, card written & tomorrow\'s schedule ready.'
            : ('Urgent T-1 check: ' + (!prep.giftDone && !prep.planDone ? 'Gift & Celebration still unchecked!' : (!prep.giftDone ? 'Gift still unchecked!' : 'Celebration plan still unchecked!')))
        });
        return;
      }

      if (tl.in30Window) {
        /* Immediate Silence Rule: stop all weekly reminders once BOTH checkboxes are checked! */
        if (bothReady) return;
        var bkt = getWeeklyReminderBucket(tl.daysUntil);
        if (!bkt || prep.dismissedBucket === bkt.id) return;
        var missing = [];
        if (!prep.giftDone) missing.push('🎁 Gift Chosen & Bought');
        if (!prep.planDone) missing.push('🎉 Celebration / Meal Planned');
        alerts.push({
          kind: 'weekly_prep',
          bucketId: bkt.id,
          bucketLabel: bkt.label,
          timeline: tl,
          prep: prep,
          bothReady: false,
          title: (isAnniv ? '💍 ' : '🎂 ') + m.name + (isAnniv ? (' (' + tl.upcomingOrd + ')') : (' turns ' + tl.upcomingYears)) + ' in ' + tl.daysUntil + ' days (' + tl.nextDe + ')',
          body: 'Still needed: ' + missing.join(' + ')
        });
      }
    });
    return alerts;
  }

  /* =====================================================================
     1. LIVE CROSS-MODULE PROFILE SYNC (FAMILY HUB + SHARED-YEARS SVG CHART)
     ===================================================================== */
  function syncEnrollmentToAppModels() {
    var members = getEnrolledMembers();
    var byKey = {};
    members.forEach(function (m) {
      if (m.memberKey) byKey[m.memberKey] = m;
    });

    /* A. Sync Christelle & the 3 Boys into Family Hub's FAM_META */
    if (TELC._famHub && Array.isArray(TELC._famHub.FAM_META)) {
      TELC._famHub.FAM_META.forEach(function (fm) {
        var em = byKey[fm.key];
        if (!em) return;
        fm.short = em.name;
        fm.dob = em.dob;
        var tlNow = computeMemberTimeline(em);
        var deDob = fmtDeDate(em.dob);
        var transBadge = tlNow ? (tlNow.transitionCompact + ' • ' + deDob) : deDob;
        if (fm.key === 'wife') {
          fm.title = '💍 ' + em.name + ' — Marriage & Relief';
          fm.badge = transBadge;
        } else if (fm.key === 'son12') {
          fm.title = '👦 ' + em.name + ' — ' + (em.role || 'Eldest Son');
          fm.badge = transBadge;
        } else if (fm.key === 'son8') {
          fm.title = '👦 ' + em.name + ' — ' + (em.role || 'Middle Son');
          fm.badge = transBadge;
        } else if (fm.key === 'baby5m') {
          fm.title = '👶 ' + em.name + ' — ' + (em.role || 'Baby Son');
          fm.badge = transBadge;
        }
        if (em.interests) {
          fm.role = em.name + ' (' + (em.role || fm.key) + ', born ' + deDob + ') — interests: ' + em.interests + (em.favTreat ? (' • loves: ' + em.favTreat) : '');
        }
      });
    }

    /* B. Sync Boys' Names & Birthdates into Habits of the Household Shared-Years Chart */
    var chartCfg = TELC.state && TELC.state.hothSharedYearsCfg;
    if (chartCfg && Array.isArray(chartCfg.kids)) {
      chartCfg.kids.forEach(function (kd) {
        var em = byKey[kd.id];
        if (em && em.name && em.dob) {
          kd.name = em.name;
          kd.dob = em.dob;
        }
      });
    }
  }

  /* =====================================================================
     2. DAYSOLVER BIRTHDAY CELEBRATION BLOCK PROVIDER (ZERO PASSIVE WRITES)
     ===================================================================== */
  function getSolverBlocksForDate(dateIso) {
    var hits = getMatchesOnDate(dateIso);
    if (!hits.length) return [];
    return hits.map(function (h) {
      var m = h.member;
      var title = h.isAnniv
        ? ('💍 ' + m.name + ' — ' + h.ord + ' Anniversary Celebration!')
        : ('🎂 ' + m.name + '\'s ' + h.ord + ' Birthday Celebration!');
      var detail = 'Special family celebration' + (m.favTreat ? (' • Fav treat: ' + m.favTreat) : '') + ' (Resizable / movable in schedule)';
      return {
        id: 'bday_' + m.id,
        cardType: 'FLOATING',
        priority: 7,
        cat: h.isAnniv ? 'Anniversary 💍' : 'Birthday 🎂',
        col: 'amber',
        dur: 90,
        jTab: 'family',
        jLbl: 'Celebrate →',
        title: title,
        detail: detail
      };
    });
  }

  /* =====================================================================
     3. AI GIFT & CELEBRATION PLANNER (ACCEPT / DECLINE STAGING)
     ===================================================================== */
  function buildOfflineBirthdayIdeas(tl, focus, budgetEur) {
    var m = tl.member, mo = tl.bMonth;
    var season = (mo === 12 || mo === 1 || mo === 2) ? 'winter indoor Bremen' : (mo >= 6 && mo <= 8 ? 'summer daylight Bremen' : 'spring/autumn Bremen');
    var budTxt = budgetEur <= 0 ? '€0 Homemade/Free' : ('~€' + budgetEur);
    var ideas = [];

    if (focus !== 'celebration') {
      ideas.push({
        kind: 'gift',
        title: m.memberKey === 'son12' ? 'Digital Multimeter / Electronics Starter Kit or Strategy Board Game'
          : m.memberKey === 'son8' ? 'Lego Technic / Creator 3-in-1 Engineering Set'
          : m.memberKey === 'baby5m' ? 'Wooden Montessori Sensory Activity Cube & Board Books'
          : m.memberKey === 'wife' ? 'Handwritten Gratitude Letter + Cozy Merino Scarf / Spa Voucher'
          : 'Quality EDC Tool / Engineering Book & Handwritten Family Cards',
        detail: 'Matched to ' + m.name + ' turning ' + tl.upcomingYears + (m.interests ? (' (' + m.interests.slice(0, 75) + ')') : '') + '.',
        estEur: Math.max(0, budgetEur)
      });
    }
    if (focus !== 'gift') {
      ideas.push({
        kind: 'celebration',
        title: (mo === 12 || mo === 1 || mo === 2)
          ? ('Universum Bremen / Klimahaus Afternoon + ' + (m.favTreat || 'Favorite Birthday Dinner') + ' at Home')
          : ('Knoops Park / Cuxhaven Outing + ' + (m.favTreat || 'Special Family Birthday Table')),
        detail: 'Tailored for ' + season + ' (' + budTxt + ' budget) with candle liturgy & spoken family blessings around the table.',
        estEur: Math.max(0, budgetEur)
      });
    }
    ideas.push({
      kind: focus === 'gift' ? 'gift' : 'celebration',
      title: focus === 'gift'
        ? ('Experience Voucher + Personalised Photo/Memory Card for ' + m.name)
        : ('Birthday Breakfast Table Crown + "' + tl.upcomingYears + ' Things We Love About ' + m.name + '" Circle'),
      detail: 'Everyone in the house shares 1 favorite memory & prayer blessing over ' + m.name + '\'s year ahead.',
      estEur: focus === 'gift' ? Math.round(budgetEur * 0.7) : 15
    });
    return ideas.slice(0, 3);
  }

  function generateBirthdayIdeas(prepKey) {
    if (TELC.isBusy('bday-prep-ai')) return;
    var tl = getAllTimelines().filter(function (x) { return x.prepKey === prepKey; })[0];
    if (!tl) return;
    var m = tl.member;
    var focus = ui.aiFocusByKey[prepKey] || 'both';
    var prep = getPrepRecord(prepKey, false);
    var bud = Number(ui.aiBudgetByKey[prepKey] != null ? ui.aiBudgetByKey[prepKey] : (prep.budgetEur || 50));
    var rej = (ui.rejectedIdeasByKey[prepKey] || []).slice(0, 8).join(' | ');

    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      ui.stagedAiByKey[prepKey] = buildOfflineBirthdayIdeas(tl, focus, bud);
      TELC.renderMain();
      TELC.showToast('✨ 3 Curated Birthday Ideas Ready', 'Connect Gemini API Key in Settings for bespoke AI suggestions.', false);
      return;
    }

    var monthName = MONTHS_SHORT[(tl.bMonth || 1) - 1] || 'Jan';
    var focusPrompt = focus === 'gift' ? 'Generate 3 thoughtful, concrete GIFT ideas'
      : focus === 'celebration' ? 'Generate 3 memorable, realistic Bremen/home CELEBRATION, OUTING, or SPECIAL MEAL ideas'
      : 'Generate 2 concrete GIFT ideas and 1 special Bremen/home CELEBRATION & MEAL idea (3 items total)';

    var sys = 'You are a warm, practical Christian family celebration & gift planner for a family of 5 in Burglesum, Bremen (Hennie 42y dad, Christelle mom, Juandré 12y, Divan 8y, baby Daniel 5m). ' +
      focusPrompt + ' for ' + m.name + ' (' + (m.role || 'Family') + ') who turns ' + tl.upcomingYears + ' on ' + tl.nextDe + ' (' + monthName + ' weather in Northern Germany). ' +
      'Target budget: ~€' + bud + '. ' +
      (m.interests ? ('Interests: ' + m.interests + '. ') : '') +
      (m.sizes ? ('Sizes: ' + m.sizes + '. ') : '') +
      (m.favTreat ? ('Favorite meal/treat: ' + m.favTreat + '. ') : '') +
      (m.wishlist ? ('Wishlist hints: ' + m.wishlist + '. ') : '') +
      'Return ONLY valid JSON: {"ideas":[{"kind":"gift|celebration","title":"Specific Gift or Celebration Title","detail":"1-2 sentence practical plan & why they will love it","estEur":' + bud + '}]} (3 items).';

    TELC.callAI({
      taskId: 'bday-prep-ai',
      expectJson: true,
      temp: 0.72,
      maxTokens: 850,
      system: sys,
      prompt: 'Person: ' + m.name + ' (Turns ' + tl.upcomingYears + ' in ' + tl.daysUntil + ' days)' + (rej ? ('\nDo NOT repeat declined ideas: ' + rej) : '')
    }, function (js, err) {
      if (js && Array.isArray(js.ideas) && js.ideas.length) {
        ui.stagedAiByKey[prepKey] = js.ideas.slice(0, 3).map(function (it) {
          return {
            kind: it.kind === 'celebration' ? 'celebration' : (focus === 'celebration' ? 'celebration' : 'gift'),
            title: String(it.title || 'Birthday Idea').trim(),
            detail: String(it.detail || '').trim(),
            estEur: Math.max(0, Math.round(Number(it.estEur) || bud))
          };
        });
      } else {
        ui.stagedAiByKey[prepKey] = buildOfflineBirthdayIdeas(tl, focus, bud);
        if (err) TELC.showToast('Birthday AI Notice', 'Used curated fallback (' + err + ').', false);
      }
      TELC.renderMain();
    });
  }

  /* =====================================================================
     4. UI RENDERERS: 30-DAY PREP CARD, DAILY COMMAND BANNERS & SETTINGS HUB
     ===================================================================== */
  function render30DayPrepCard(tl, contextLabel) {
    var m = tl.member, pk = tl.prepKey;
    var prep = getPrepRecord(pk, false);
    var bothReady = Boolean(prep.giftDone && prep.planDone);
    var isExpanded = !bothReady || Boolean(ui.expandedReadyMap[pk]) || tl.isTomorrow || contextLabel === 'settings';
    var isAnniv = (m.kind === 'anniversary');
    var ph = isPhone();

    if (bothReady && !isExpanded) {
      return '<section class="cd !py-2.5 !px-3 !border-emerald-300 bg-emerald-50/75 flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">' +
        '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
          '<span class="tg bg-emerald-600 text-white">🎂✓ 100% READY</span>' +
          '<strong class="text-slate-900">' + esc(m.icon + ' ' + m.name) + (isAnniv ? (' (' + tl.upcomingOrd + ')') : (' turns ' + tl.upcomingYears)) + ' in ' + tl.daysUntil + 'd (' + esc(tl.nextDe) + ')</strong>' +
          '<span class="text-[11px] text-emerald-900">• Weekly alerts paused • 🔔 T-1 Final Check active</span>' +
        '</div>' +
        '<button type="button" data-act="fb34-tog-ready-exp" data-pk="' + esc(pk) + '" class="bg !py-1 !px-2.5 !text-[11px] shrink-0">▾ View / Edit</button>' +
      '</section>';
    }

    var focusVal = ui.aiFocusByKey[pk] || 'both';
    var budVal = String(ui.aiBudgetByKey[pk] != null ? ui.aiBudgetByKey[pk] : (prep.budgetEur || 50));
    var staged = ui.stagedAiByKey[pk] || [];
    var bkt = getWeeklyReminderBucket(tl.daysUntil);

    return '<section class="cd !border-2 ' + (tl.isTomorrow ? '!border-rose-400 bg-rose-50/70' : (bothReady ? '!border-emerald-400 bg-emerald-50/45' : '!border-amber-400 bg-gradient-to-br from-amber-50/85 via-white to-indigo-50/40')) + ' space-y-2.5 text-xs mb-3">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg ' + (tl.isTomorrow ? 'bg-rose-600 text-white' : (bothReady ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-slate-950')) + ' font-extrabold">' +
              (tl.isTomorrow ? '🔔 TOMORROW (T-1 FINAL CHECK)' : ('🎂 IN ' + tl.daysUntil + ' DAYS • ' + esc(tl.nextDe))) +
            '</span>' +
            '<span class="tg bg-white border border-slate-200 text-slate-700">' +
              (bothReady ? '🔕 Weekly Reminders Paused (T-1 Armed)' : (bkt ? esc(bkt.label) : '🔔 Weekly Countdown Active')) +
            '</span>' +
          '</div>' +
          '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 mt-1">' +
            esc(m.icon + ' ' + m.name) + (isAnniv ? (' — ' + tl.upcomingOrd + ' Anniversary') : (' Turns ' + tl.upcomingYears + '!')) +
            (m.sizes ? (' <span class="text-xs font-semibold text-slate-500">(Sizes: ' + esc(m.sizes) + ')</span>') : '') +
          '</h3>' +
        '</div>' +
        '<div class="flex items-center gap-1.5">' +
          (contextLabel !== 'settings' ? '<button type="button" data-act="fb34-open-enroll" data-id="' + esc(m.id) + '" class="bg !py-1 !px-2.5 !text-[11px]">⚙️ Profile</button>' : '') +
          (bothReady && !tl.isTomorrow && contextLabel !== 'settings' ? '<button type="button" data-act="fb34-tog-ready-exp" data-pk="' + esc(pk) + '" class="bg !py-1 !px-2 !text-[11px]">▲ Collapse</button>' : '') +
        '</div>' +
      '</div>' +

      /* 2-Item Readiness Checklist (Gift Bought + Celebration Planned) */
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
        '<div class="sc !bg-white space-y-1.5 ' + (prep.giftDone ? '!border-emerald-300' : '!border-amber-300') + '">' +
          '<label class="flex items-center justify-between gap-2 cursor-pointer">' +
            '<span class="inline-flex items-center gap-2 font-extrabold ' + (prep.giftDone ? 'text-emerald-800' : 'text-slate-900') + '">' +
              '<input type="checkbox" data-fb34-chk="giftDone" data-pk="' + esc(pk) + '" ' + (prep.giftDone ? 'checked' : '') + ' />' +
              '<span>🎁 1. Gift Chosen &amp; Bought</span>' +
            '</span>' +
            (prep.giftDone ? '<span class="tg bg-emerald-100 text-emerald-900">✓ Ready</span>' : '<span class="tg bg-amber-100 text-amber-950">Pending</span>') +
          '</label>' +
          '<input type="text" data-fb34-note="giftNote" data-pk="' + esc(pk) + '" value="' + esc(prep.giftNote || '') + '" placeholder="Gift chosen, store/delivery status, wrapping..." class="in" />' +
        '</div>' +
        '<div class="sc !bg-white space-y-1.5 ' + (prep.planDone ? '!border-emerald-300' : '!border-amber-300') + '">' +
          '<label class="flex items-center justify-between gap-2 cursor-pointer">' +
            '<span class="inline-flex items-center gap-2 font-extrabold ' + (prep.planDone ? 'text-emerald-800' : 'text-slate-900') + '">' +
              '<input type="checkbox" data-fb34-chk="planDone" data-pk="' + esc(pk) + '" ' + (prep.planDone ? 'checked' : '') + ' />' +
              '<span>🎉 2. Celebration / Outing / Meal Planned</span>' +
            '</span>' +
            (prep.planDone ? '<span class="tg bg-emerald-100 text-emerald-900">✓ Planned</span>' : '<span class="tg bg-amber-100 text-amber-950">Pending</span>') +
          '</label>' +
          '<input type="text" data-fb34-note="planNote" data-pk="' + esc(pk) + '" value="' + esc(prep.planNote || '') + '" placeholder="Cake/treat (' + esc(m.favTreat || 'favorite meal') + '), outing or party plan..." class="in" />' +
        '</div>' +
      '</div>' +

      /* AI Gift & Celebration Generator Row */
      '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-amber-200/70">' +
        '<div class="text-[11px] text-slate-600">' +
          (bothReady
            ? '✅ Both items complete! Weekly reminders stopped — you will only get one final <strong>T-1 Day</strong> check before ' + esc(tl.nextShort) + '.'
            : '💡 Check off both boxes above to silence weekly reminders (until your T-1 Day final check).') +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          '<select data-fb34-ai-focus="' + esc(pk) + '" aria-label="AI Idea Focus" class="sl ' + (ph ? 'v235-mob-sel ' : '') + '!py-1 !text-xs">' +
            [['both','💝 Gift + Celebration'],['gift','🎁 Gift Ideas Only'],['celebration','🎉 Outing & Meal Only']].map(function (o) {
              return '<option value="' + o[0] + '" ' + (focusVal === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
            }).join('') +
          '</select>' +
          '<select data-fb34-ai-bud="' + esc(pk) + '" aria-label="Target Budget" class="sl ' + (ph ? 'v235-mob-sel ' : '') + '!py-1 !text-xs">' +
            [['0','€0 Free/Home'],['25','~€25'],['50','~€50'],['100','~€100'],['150','€150+']].map(function (b) {
              return '<option value="' + b[0] + '" ' + (budVal === b[0] ? 'selected' : '') + '>' + b[1] + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" data-act="fb34-ai-gen" data-pk="' + esc(pk) + '" class="bp !py-1.5 !px-3">' +
            (TELC.isBusy('bday-prep-ai') ? '⏳ Thinking…' : '✨ AI Ideas') +
          '</button>' +
        '</div>' +
      '</div>' +

      /* Staged AI Candidates (Accept / Decline) */
      (!staged.length ? '' :
        '<div class="p-2.5 rounded-xl bg-indigo-50/90 border-2 border-indigo-400 space-y-2">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<span class="tg bg-indigo-600 text-white">✨ AI CANDIDATES FOR ' + esc(m.name.toUpperCase()) + ' — ACCEPT OR DECLINE</span>' +
            '<div class="flex gap-1">' +
              '<button type="button" data-act="fb34-ai-reroll-all" data-pk="' + esc(pk) + '" class="ba !py-0.5 !px-2 !text-[11px]">🔄 Re-Roll All</button>' +
              '<button type="button" data-act="fb34-ai-clear" data-pk="' + esc(pk) + '" class="bg !py-0.5 !px-2 !text-[11px]">&times;</button>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
            staged.map(function (cand, cIdx) {
              var isGift = (cand.kind !== 'celebration');
              return '<div class="sc !bg-white flex flex-col justify-between gap-2">' +
                '<div>' +
                  '<div class="flex items-center justify-between gap-1">' +
                    '<span class="tg ' + (isGift ? 'bg-amber-100 text-amber-950' : 'bg-teal-100 text-teal-950') + '">' + (isGift ? '🎁 Gift' : '🎉 Celebration') + '</span>' +
                    '<span class="font-mono text-[11px] font-extrabold text-slate-600">~€' + (cand.estEur || 0) + '</span>' +
                  '</div>' +
                  '<div class="font-extrabold text-slate-900 mt-1">' + esc(cand.title) + '</div>' +
                  '<div class="text-[11px] text-slate-600 leading-snug mt-0.5">' + esc(cand.detail) + '</div>' +
                '</div>' +
                '<div class="flex flex-wrap gap-1 pt-1 border-t border-slate-100">' +
                  '<button type="button" data-act="fb34-ai-accept" data-pk="' + esc(pk) + '" data-idx="' + cIdx + '" data-dest="' + (isGift ? 'gift' : 'plan') + '" class="bp !py-0.5 !px-2 !text-[11px]">✅ Save to ' + (isGift ? 'Gift' : 'Plan') + '</button>' +
                  '<button type="button" data-act="fb34-ai-sched" data-pk="' + esc(pk) + '" data-idx="' + cIdx + '" class="bg !py-0.5 !px-2 !text-[11px] !border-indigo-300 !text-indigo-900">📅 + Task</button>' +
                  '<button type="button" data-act="fb34-ai-decline-one" data-pk="' + esc(pk) + '" data-idx="' + cIdx + '" class="bg !py-0.5 !px-1.5 !text-[11px] !text-rose-700" title="Decline">✕</button>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>') +
    '</section>';
  }

  function renderTodayCelebrationBanner(dateIso) {
    var hits = getMatchesOnDate(dateIso);
    if (!hits.length) return '';
    return hits.map(function (h) {
      var m = h.member;
      return '<section class="cd !p-3 !border-2 !border-amber-400 bg-gradient-to-r from-amber-100/90 via-amber-50 to-indigo-50/70 flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">' +
        '<div class="space-y-0.5">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-amber-500 text-slate-950 font-extrabold">' + (h.isAnniv ? '💍 ANNIVERSARY DAY!' : '🎂🎉 BIRTHDAY DAY!') + '</span>' +
            '<strong class="text-sm text-slate-900">' +
              (h.isAnniv
                ? ('Happy ' + h.ord + ' Anniversary — ' + esc(m.name) + '!')
                : ('Happy ' + h.ord + ' Birthday, ' + esc(m.icon + ' ' + m.name) + '!')) +
            '</strong>' +
          '</div>' +
          '<div class="text-[11px] text-slate-700">' +
            (m.blessingNote ? esc(m.blessingNote) : 'A 90m celebration block is slotted into today\'s schedule!') +
          '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="fb34-push-bday-prayer" data-id="' + esc(m.id) + '" class="ba !py-1 !px-2.5 !text-[11px]">🙏 Blessing &rarr; Faith Wall</button>' +
          (TELC.state.activeTab !== 'family' ? '<button type="button" data-act="nav" data-tab="family" class="bp !py-1 !px-2.5 !text-[11px]">👨‍👩‍👦‍👦 Family Hub &rarr;</button>' : '') +
        '</div>' +
      '</section>';
    }).join('');
  }

  function renderCommandAlertsStrip(selectedDateIso) {
    var html = renderTodayCelebrationBanner(selectedDateIso);
    var realToday = toIso(todayNoon());
    var pending = getPendingAlerts(realToday).filter(function (a) { return a.kind !== 'today'; });
    if (!pending.length) return html;

    var cards = pending.map(function (al) {
      var tl = al.timeline, m = tl.member, pk = tl.prepKey, prep = al.prep;
      var isT1 = (al.kind === 't1_final');

      /* Fire a gentle 1-time session toast so Hennie notices weekly / T-1 milestones right on open */
      var toastSig = pk + '::' + al.bucketId;
      if (!ui.toastedSessionMap[toastSig]) {
        ui.toastedSessionMap[toastSig] = 1;
        setTimeout(function () {
          TELC.showToast(al.title, al.body, false);
        }, 450);
      }

      return '<section class="cd !p-2.5 !border-2 ' + (isT1 ? '!border-rose-400 bg-rose-50/85' : '!border-amber-400 bg-amber-50/80') + ' flex flex-wrap items-center justify-between gap-2 text-xs mb-2">' +
        '<div class="min-w-0 space-y-0.5">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg ' + (isT1 ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950') + ' font-extrabold">' +
              (isT1 ? '🔔 T-1 FINAL CHECK' : esc(al.bucketLabel || '🎂 B-DAY PREP')) +
            '</span>' +
            '<strong class="text-slate-900">' + esc(al.title) + '</strong>' +
          '</div>' +
          '<div class="text-[11px] text-slate-700">' + esc(al.body) + '</div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
          (!prep.giftDone ? '<button type="button" data-act="fb34-quick-chk" data-pk="' + esc(pk) + '" data-field="giftDone" class="bg !py-1 !px-2 !text-[11px] font-extrabold">✓ Gift Bought</button>' : '') +
          (!prep.planDone ? '<button type="button" data-act="fb34-quick-chk" data-pk="' + esc(pk) + '" data-field="planDone" class="bg !py-1 !px-2 !text-[11px] font-extrabold">✓ Plan Ready</button>' : '') +
          '<button type="button" data-act="fb34-jump-prep" data-id="' + esc(m.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">✨ Prep Studio &rarr;</button>' +
          (isT1
            ? '<button type="button" data-act="fb34-ack-t1" data-pk="' + esc(pk) + '" class="ba !py-1 !px-2.5 !text-[11px]">✓ All Set for Tomorrow!</button>'
            : '<button type="button" data-act="fb34-snooze-week" data-pk="' + esc(pk) + '" data-bkt="' + esc(al.bucketId) + '" class="bg !py-1 !px-2 !text-[11px]" title="Dismiss this week\'s reminder (reminds again next week if still unchecked)">Snooze Wk</button>') +
        '</div>' +
      '</section>';
    }).join('');

    return html + cards;
  }

  /* =====================================================================
     5. SETTINGS HUB PANEL (`family_enroll` inside Domain 1)
     ===================================================================== */
  function renderFamilyEnrollmentSettingsPanel() {
    var ph = isPhone();
    var timelines = getAllTimelines();
    var rawMembers = getEnrolledMembers();
    if (!rawMembers.some(function (x) { return x.id === ui.selectedId; }) && rawMembers[0]) {
      ui.selectedId = rawMembers[0].id;
    }
    var selMember = rawMembers.filter(function (x) { return x.id === ui.selectedId; })[0] || rawMembers[0];
    var selTl = selMember ? computeMemberTimeline(selMember) : null;
    var active30 = timelines.filter(function (tl) { return tl.in30Window || tl.isToday; });

    var addDrawer = !ui.addMode ? '' :
      '<div class="cd !border-teal-400 bg-teal-50/75 space-y-2.5 text-xs">' +
        '<div class="flex items-center justify-between">' +
          '<span class="font-extrabold text-teal-950">' + (ui.addMode === 'anniversary' ? '💍 Add Wedding Anniversary' : (ui.addMode === 'event' ? '📅 Add Important Family Event / Milestone' : '🎂 Add Birthday')) + '</span>' +
          '<button type="button" data-act="fb34-add-close" class="bg !py-0.5 !px-2">&times;</button>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
          '<input id="fb34-add-name" type="text" value="' + esc(ui.addName || (ui.addMode === 'anniversary' ? 'Hennie & Christelle Anniversary' : '')) + '" placeholder="Name or Milestone Title..." class="in" />' +
          '<input id="fb34-add-role" type="text" value="' + esc(ui.addRole || (ui.addMode === 'anniversary' ? 'Wedding Anniversary' : 'Extended Family')) + '" placeholder="Relationship / Role..." class="in" />' +
          '<input id="fb34-add-dob" type="date" value="' + esc(ui.addDob) + '" class="in font-mono" />' +
        '</div>' +
        '<input id="fb34-add-int" type="text" value="' + esc(ui.addInterests) + '" placeholder="Gift preferences, favorite flowers/meal, or celebration notes..." class="in" />' +
        '<div class="flex justify-end gap-1.5">' +
          '<button type="button" data-act="fb34-add-close" class="bg !py-1 !px-2.5">Cancel</button>' +
          '<button type="button" data-act="fb34-add-save" class="bp !py-1 !px-3.5">💾 Enroll &amp; Arm 30-Day Countdown</button>' +
        '</div>' +
      '</div>';

    var directoryHtml = ph
      ? '<div class="cd !p-2.5 space-y-2 text-xs">' +
          '<div class="flex items-center justify-between gap-1.5">' +
            '<span class="text-[11px] font-extrabold uppercase text-slate-500">Enrolled Member (' + timelines.length + ')</span>' +
            '<div class="flex gap-1">' +
              '<button type="button" data-act="fb34-add-open" data-kind="anniversary" class="bg !py-1 !px-2 !text-[11px]">💍 +Anniv</button>' +
              '<button type="button" data-act="fb34-add-open" data-kind="milestone" class="bg !py-1 !px-2 !text-[11px]">🎂 +Person</button>' +
            '</div>' +
          '</div>' +
          '<select data-fb34-mem-sel="1" aria-label="Select Family Member" class="sl v235-mob-sel w-full">' +
            timelines.map(function (tl) {
              var m = tl.member;
              var shortNm = (m.kind === 'anniversary' && m.name.length > 22) ? 'Wedding Anniversary' : m.name;
              return '<option value="' + esc(m.id) + '" ' + (m.id === ui.selectedId ? 'selected' : '') + '>' +
                esc(m.icon + ' ' + shortNm + ': ' + tl.transitionCompact + ' (' + tl.dobDe + ')') +
              '</option>';
            }).join('') +
          '</select>' +
        '</div>'
      : '<div class="cd space-y-2.5 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div>' +
              '<h3 class="text-sm font-extrabold text-slate-900">👨‍👩‍👦‍👦 Enrolled Household &amp; Milestones (' + timelines.length + ' Sorted by Next Upcoming)</h3>' +
              '<p class="text-[11px] text-slate-500">Automatically syncs names &amp; birthdates to Family Hub, Years Under Our Roof SVG chart, Calendar 🎂 markers &amp; 30-day AI countdowns.</p>' +
            '</div>' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<button type="button" data-act="fb34-add-open" data-kind="anniversary" class="bg !py-1.5 !px-2.5 !text-[11px]">💍 + Wedding Anniversary</button>' +
              '<button type="button" data-act="fb34-add-open" data-kind="milestone" class="bp !py-1.5 !px-3 !text-[11px]">🎂 + Add Person / Milestone</button>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">' +
            timelines.map(function (tl) {
              var m = tl.member, on = (m.id === ui.selectedId);
              var prep = getPrepRecord(tl.prepKey, false);
              var ready = Boolean(prep.giftDone && prep.planDone);
              return '<button type="button" data-act="fb34-pick-mem" data-id="' + esc(m.id) + '" class="text-left p-3 rounded-xl border transition space-y-1.5 ' +
                (on ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500' : (tl.in30Window ? 'border-amber-400 bg-amber-50/40 hover:bg-amber-50/80' : 'border-slate-200 bg-white hover:bg-slate-50')) + '">' +
                '<div class="flex items-center justify-between gap-1.5">' +
                  '<span class="text-xs font-extrabold text-slate-900 truncate">' + esc(m.icon + ' ' + m.name) + '</span>' +
                  '<span class="tg ' + (tl.isToday ? 'bg-emerald-600 text-white' : tl.in30Window ? (ready ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-400 text-slate-950') : 'bg-slate-100 text-slate-700') + '">' +
                    esc(tl.transitionCompact) +
                  '</span>' +
                '</div>' +
                '<div class="text-[11px] text-slate-600 font-semibold">' + esc(m.role || 'Family') + ' &bull; ' + (m.kind === 'anniversary' ? 'Married ' : 'Born ') + esc(tl.dobDe) + '</div>' +
                '<div class="text-[10px] text-indigo-800 font-bold">Now ' + esc(tl.curAgeLabel) + ' &rarr; ' + esc(tl.nextAgeLabel) + ' in ' + tl.daysUntil + ' days (' + esc(tl.nextDe) + ')' + (ready ? ' ✓ Ready' : '') + '</div>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>';

    var editorHtml = !selMember ? '' :
      '<div class="cd space-y-3 text-xs !border-indigo-200">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">' +
          '<div>' +
            '<div class="text-sm font-extrabold text-slate-900">' + esc(selMember.icon + ' Edit Profile & Wishlist — ' + selMember.name) + '</div>' +
            (selTl ? '<div class="text-[11px] text-slate-500">Now <strong>' + esc(selTl.curAgeLabel) + '</strong> &rarr; <strong>' + esc(selTl.nextAgeLabel) + ' in ' + selTl.daysUntil + ' days</strong> (' + esc(selTl.nextDe) + ')</div>' : '') +
          '</div>' +
          (!selMember.builtin
            ? (ui.delAskId === selMember.id
                ? '<div class="flex items-center gap-1"><span class="text-[11px] font-bold text-rose-800">Remove?</span><button type="button" data-act="fb34-del-yes" data-id="' + esc(selMember.id) + '" class="br !py-1 !px-2.5 !text-[11px]">Yes, Remove</button><button type="button" data-act="fb34-del-no" class="bg !py-1 !px-2 !text-[11px]">No</button></div>'
                : '<button type="button" data-act="fb34-del-ask" data-id="' + esc(selMember.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700">🗑️ Remove Milestone</button>')
            : '<span class="tg bg-indigo-100 text-indigo-900">🏡 Core Household Member</span>') +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Name / Title</label><input id="fb34-ed-name" type="text" value="' + esc(selMember.name) + '" class="in" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">Role / Relationship</label><input id="fb34-ed-role" type="text" value="' + esc(selMember.role || '') + '" class="in" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">' + (selMember.kind === 'anniversary' ? 'Wedding / Milestone Date' : 'Birthdate') + '</label><input id="fb34-ed-dob" type="date" value="' + esc(selMember.dob) + '" class="in font-mono" /></div>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">👕👟 Clothing &amp; Shoe Sizes (Handy While Shopping)</label><input id="fb34-ed-sizes" type="text" value="' + esc(selMember.sizes || '') + '" placeholder="e.g., 152/158, Shoe EU 39..." class="in" /></div>' +
          '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🎂🍽️ Favorite Cake, Meal or Treat</label><input id="fb34-ed-treat" type="text" value="' + esc(selMember.favTreat || '') + '" placeholder="e.g., Chocolate cake, homemade burgers..." class="in" /></div>' +
        '</div>' +
        '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">⚡ Interests, Hobbies &amp; Passions (Guides Birthday AI &amp; Daily Family AI)</label>' +
          '<input id="fb34-ed-int" type="text" value="' + esc(selMember.interests || '') + '" placeholder="Hobbies, favorite themes, sports, books..." class="in" /></div>' +
        '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🎁 Running Gift Wishlist (Jot Ideas All Year Round)</label>' +
          '<textarea id="fb34-ed-wish" rows="2" placeholder="Ideas spotted during the year so birthdays are stress-free..." class="ta">' + esc(selMember.wishlist || '') + '</textarea></div>' +
        '<div><label class="block text-[11px] font-bold text-slate-600 mb-0.5">🙏 Scripture Blessing / Love Language Note</label>' +
          '<input id="fb34-ed-bless" type="text" value="' + esc(selMember.blessingNote || '') + '" class="in" /></div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2 pt-1">' +
          '<button type="button" data-act="fb34-open-prep-for-sel" class="bg !py-1.5 !px-3 !text-xs !border-amber-300 !text-amber-950">🎂 Preview ' + esc(selMember.name) + '&rsquo;s Birthday Prep Card</button>' +
          '<button type="button" data-act="fb34-save-member" data-id="' + esc(selMember.id) + '" class="bp !py-1.5 !px-4 !text-xs">💾 Save Profile &amp; Sync App</button>' +
        '</div>' +
      '</div>';

    /* Show all active 30-day countdowns at top + optionally the selected member's prep card if >30d out and requested */
    var prepCardsHtml = active30.map(function (tl) { return render30DayPrepCard(tl, 'settings'); }).join('');
    if (ui.expandedReadyMap['preview_' + ui.selectedId] && selTl && !selTl.in30Window) {
      prepCardsHtml += render30DayPrepCard(selTl, 'settings');
    }

    return '<div class="space-y-3">' +
      prepCardsHtml +
      addDrawer +
      directoryHtml +
      editorHtml +
    '</div>';
  }

  /* =====================================================================
     6. REGISTER SETTINGS PANEL, VIEW WRAPPERS & CALENDAR 🎂 MARKERS
     ===================================================================== */
  TELC.SettingsHub = TELC.SettingsHub || {
    panels: {},
    registerPanel: function (id, fn) { if (id && typeof fn === 'function') this.panels[id] = fn; }
  };
  TELC.SettingsHub.registerPanel('family_enroll', renderFamilyEnrollmentSettingsPanel);

  /* Decorate #day-select options with 🎂 / 💍 on any enrolled birthday or anniversary */
  function decorateCalendarSelectBirthdays() {
    var sel = document.getElementById('day-select');
    if (!sel || !sel.options) return;
    var mmddMap = {};
    getEnrolledMembers().forEach(function (m) {
      var mmdd = String(m.dob || '').slice(5);
      if (mmdd) mmddMap[mmdd] = (m.kind === 'anniversary' ? '💍 ' : '🎂 ') + m.name;
    });
    for (var i = 0; i < sel.options.length; i++) {
      var opt = sel.options[i];
      var val = String(opt.value || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) continue;
      var tag = mmddMap[val.slice(5)];
      if (tag && opt.text.indexOf('🎂') === -1 && opt.text.indexOf('💍') === -1) {
        opt.text = opt.text + ' • ' + tag;
      }
    }
  }

  /* __V241_MP1_MILESTONES_EVENTS_DEDICATED_PAGE__ */
  function renderDedicatedMilestonesPageTopHtml(optDateIso) {
    var dIso = optDateIso || toIso(todayNoon());
    var todayCelebration = renderTodayCelebrationBanner(dIso);
    var activePreps = getAllTimelines().filter(function (tl) { return tl.in30Window; }).map(function (tl) {
      return render30DayPrepCard(tl, 'settings');
    }).join('');
    var inlineAddDrawer = !ui.addMode ? '' :
      '<div class="cd !border-teal-400 bg-teal-50/75 space-y-2.5 text-xs mb-3">' +
        '<div class="flex items-center justify-between">' +
          '<span class="font-extrabold text-teal-950">' + (ui.addMode === 'anniversary' ? '💍 Add Anniversary' : (ui.addMode === 'event' ? '📅 Add Important Event / Milestone' : '🎂 Add Birthday')) + '</span>' +
          '<button type="button" data-act="fb34-add-close" class="bg !py-0.5 !px-2">&times;</button>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
          '<input id="fb34-add-name" type="text" value="' + esc(ui.addName) + '" placeholder="Person or Event Title..." class="in" />' +
          '<input id="fb34-add-role" type="text" value="' + esc(ui.addRole) + '" placeholder="Category / Relationship..." class="in" />' +
          '<input id="fb34-add-dob" type="date" value="' + esc(ui.addDob) + '" class="in font-mono" />' +
        '</div>' +
        '<input id="fb34-add-int" type="text" value="' + esc(ui.addInterests) + '" placeholder="Notes, gift ideas, or celebration plan..." class="in" />' +
        '<div class="flex justify-end gap-1.5">' +
          '<button type="button" data-act="fb34-add-close" class="bg !py-1 !px-2.5">Cancel</button>' +
          '<button type="button" data-act="fb34-add-save" class="bp !py-1 !px-3.5">💾 Save &amp; Arm 30-Day Countdown</button>' +
        '</div>' +
      '</div>';
    return inlineAddDrawer + todayCelebration + activePreps;
  }

  /* Sync profiles on Family render WITHOUT dumping top prep banners above the workspace! */
  if (TELC.views && typeof TELC.views.family === 'function' && !TELC.views.family._v237BdayWrapped) {
    var prevFamView = TELC.views.family;
    var wrappedFamView = function () {
      syncEnrollmentToAppModels();
      if (TELC.v240SidebarTabs && TELC.v240SidebarTabs.family) {
        return prevFamView.apply(this, arguments);
      }
      var html = prevFamView.apply(this, arguments);
      var d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : (TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: toIso(todayNoon()) }));
      var bdayBanner = renderTodayCelebrationBanner(d.id);
      var activePreps = getAllTimelines().filter(function (tl) { return tl.in30Window; }).map(function (tl) {
        return render30DayPrepCard(tl, 'family');
      }).join('');
      if (!bdayBanner && !activePreps) return html;
      return bdayBanner + activePreps + html;
    };
    wrappedFamView._v237BdayWrapped = true;
    TELC.views.family = wrappedFamView;
  }

  /* Wrap TELC.views.command to show Today Birthday Banner, Weekly Unfinished Prep Reminders & Mandatory T-1 Check */
  if (TELC.views && typeof TELC.views.command === 'function' && !TELC.views.command._v237BdayWrapped) {
    var prevCmdView34 = TELC.views.command;
    var wrappedCmdView34 = function () {
      var html = prevCmdView34.apply(this, arguments);
      var d = (TELC.getCurrentDayObj ? TELC.getCurrentDayObj() : { id: toIso(todayNoon()) });
      var strip = renderCommandAlertsStrip(d.id);
      return strip ? (strip + html) : html;
    };
    wrappedCmdView34._v237BdayWrapped = true;
    TELC.views.command = wrappedCmdView34;
  }

  if (typeof TELC.renderMain === 'function' && !TELC.renderMain._v237BdaySync) {
    var prevRM34 = TELC.renderMain;
    var wrappedRM34 = function () {
      syncEnrollmentToAppModels();
      prevRM34.apply(TELC, arguments);
      decorateCalendarSelectBirthdays();
    };
    wrappedRM34._v237BdaySync = true;
    TELC.renderMain = wrappedRM34;
  }

  /* =====================================================================
     7. ACTIONS & DELEGATED INPUT/CHANGE LISTENERS
     ===================================================================== */
  TELC.registerActions({
    'fb34-pick-mem': function (el) {
      ui.selectedId = el.getAttribute('data-id') || 'mem_hennie';
      ui.delAskId = '';
      TELC.renderMain();
    },
    'fb34-open-enroll': function (el) {
      var mid = el.getAttribute('data-id') || '';
      if (mid) ui.selectedId = mid;
      if (TELC.state.activeTab !== 'settings') TELC.state.lastPrimaryTab = TELC.state.activeTab;
      TELC.state.activeTab = 'settings';
      TELC.state.settingsSubTab = 'family_enroll';
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'fb34-jump-prep': function (el) {
      var mid = el.getAttribute('data-id') || '';
      if (mid) ui.selectedId = mid;
      TELC.state.lastPrimaryTab = 'family';
      TELC.state.activeTab = 'family';
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'fb34-open-prep-for-sel': function () {
      var key = 'preview_' + ui.selectedId;
      ui.expandedReadyMap[key] = !ui.expandedReadyMap[key];
      TELC.renderMain();
    },
    'fb34-save-member': function (el) {
      var id = el.getAttribute('data-id') || ui.selectedId;
      var list = ensureWritableMembersList();
      var target = list.filter(function (x) { return x && x.id === id; })[0];
      if (!target) return;
      var g = function (domId) { var e = document.getElementById(domId); return e ? String(e.value || '').trim() : null; };
      var nm = g('fb34-ed-name'), dob = g('fb34-ed-dob');
      if (!nm || !dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
        TELC.showToast('Check Name & Date', 'Please provide a valid name and YYYY-MM-DD date.', false);
        return;
      }
      target.name = nm;
      target.dob = dob;
      if (g('fb34-ed-role') !== null) target.role = g('fb34-ed-role');
      if (g('fb34-ed-sizes') !== null) target.sizes = g('fb34-ed-sizes');
      if (g('fb34-ed-treat') !== null) target.favTreat = g('fb34-ed-treat');
      if (g('fb34-ed-int') !== null) target.interests = g('fb34-ed-int');
      if (g('fb34-ed-wish') !== null) target.wishlist = g('fb34-ed-wish');
      if (g('fb34-ed-bless') !== null) target.blessingNote = g('fb34-ed-bless');
      target.updatedAt = Date.now();

      syncEnrollmentToAppModels();
      if (TELC.state.hothSharedYearsCfg) TELC.state.hothSharedYearsCfg.updatedAt = Date.now();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('💾 ' + target.name + ' Profile Saved', 'Synced across Family Hub, Shared-Years Chart & Birthday Calendar.', false);
    },
    'fb34-add-open': function (el) {
      var kind = el.getAttribute('data-kind') || 'milestone';
      ui.addMode = kind;
      ui.addName = kind === 'anniversary' ? 'Hennie & Christelle Anniversary' : '';
      ui.addRole = kind === 'anniversary' ? 'Wedding Anniversary' : (kind === 'event' ? 'Important Event' : 'Family Birthday');
      ui.addDob = '';
      ui.addInterests = '';
      TELC.renderMain();
    },
    'fb34-add-close': function () {
      ui.addMode = '';
      TELC.renderMain();
    },
    'fb34-add-save': function () {
      var g = function (domId) { var e = document.getElementById(domId); return e ? String(e.value || '').trim() : ''; };
      var nm = g('fb34-add-name'), rl = g('fb34-add-role'), db = g('fb34-add-dob'), intr = g('fb34-add-int');
      if (!nm || !/^\d{4}-\d{2}-\d{2}$/.test(db)) {
        TELC.showToast('Enter Name & Date', 'Please fill in both the name/title and exact date.', false);
        return;
      }
      var isAnniv = (ui.addMode === 'anniversary');
      var isEvt = (ui.addMode === 'event');
      var now = Date.now();
      var newId = 'mem_usr_' + now + '_' + Math.floor(Math.random() * 999);
      var list = ensureWritableMembersList();
      list.push({
        id: newId,
        memberKey: 'custom',
        kind: isAnniv ? 'anniversary' : (isEvt ? 'event' : 'birthday'),
        icon: isAnniv ? '💍' : (isEvt ? '📅' : '🎂'),
        name: nm,
        role: rl || (isAnniv ? 'Wedding Anniversary' : (isEvt ? 'Important Event' : 'Family Birthday')),
        dob: db,
        sizes: '',
        favTreat: '',
        interests: intr,
        wishlist: '',
        blessingNote: '',
        builtin: false,
        updatedAt: now,
        deleted: false
      });
      ui.addMode = '';
      ui.selectedId = newId;
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Enrolled ' + nm, '30-day weekly countdown & T-1 reminder armed automatically.', false);
    },
    'fb34-del-ask': function (el) { ui.delAskId = el.getAttribute('data-id') || ''; TELC.renderMain(); },
    'fb34-del-no': function () { ui.delAskId = ''; TELC.renderMain(); },
    'fb34-del-yes': function (el) {
      var id = el.getAttribute('data-id') || '';
      var list = ensureWritableMembersList();
      list.forEach(function (m) {
        if (m && m.id === id && !m.builtin) {
          m.deleted = true;
          m.updatedAt = Date.now();
        }
      });
      ui.delAskId = '';
      ui.selectedId = 'mem_hennie';
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🗑️ Milestone Removed', 'Removed from enrollment directory.', false);
    },
    'fb34-tog-ready-exp': function (el) {
      var pk = el.getAttribute('data-pk') || '';
      if (!pk) return;
      ui.expandedReadyMap[pk] = !ui.expandedReadyMap[pk];
      TELC.renderMain();
    },
    'fb34-quick-chk': function (el) {
      var pk = el.getAttribute('data-pk') || '', fld = el.getAttribute('data-field') || 'giftDone';
      if (!pk) return;
      var rec = getPrepRecord(pk, true);
      rec[fld] = true;
      rec.updatedAt = Date.now();
      var both = Boolean(rec.giftDone && rec.planDone);
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast(
        both ? '🎉 100% Birthday Ready! Weekly Alerts Silenced' : '✓ Progress Saved',
        both ? 'Weekly reminders stopped! You will only receive your T-1 Day Final Check.' : 'Check off the remaining item once planned to stop weekly reminders.',
        false
      );
    },
    'fb34-snooze-week': function (el) {
      var pk = el.getAttribute('data-pk') || '', bkt = el.getAttribute('data-bkt') || '';
      if (!pk || !bkt) return;
      var rec = getPrepRecord(pk, true);
      rec.dismissedBucket = bkt;
      rec.updatedAt = Date.now();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🔕 Snoozed for This Week', 'We\'ll remind you at next week\'s milestone if still unchecked.', false);
    },
    'fb34-ack-t1': function (el) {
      var pk = el.getAttribute('data-pk') || '';
      if (!pk) return;
      var rec = getPrepRecord(pk, true);
      rec.t1AckDate = toIso(todayNoon());
      rec.updatedAt = Date.now();
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🎂 All Set for Tomorrow!', 'Have a wonderful celebration tomorrow!', false);
    },
    'fb34-ai-gen': function (el) {
      generateBirthdayIdeas(el.getAttribute('data-pk') || '');
    },
    'fb34-ai-reroll-all': function (el) {
      var pk = el.getAttribute('data-pk') || '';
      var cur = ui.stagedAiByKey[pk] || [];
      if (cur.length) {
        ui.rejectedIdeasByKey[pk] = (ui.rejectedIdeasByKey[pk] || []).concat(cur.map(function (c) { return c.title; })).slice(-12);
      }
      delete ui.stagedAiByKey[pk];
      generateBirthdayIdeas(pk);
    },
    'fb34-ai-clear': function (el) {
      delete ui.stagedAiByKey[el.getAttribute('data-pk') || ''];
      TELC.renderMain();
    },
    'fb34-ai-decline-one': function (el) {
      var pk = el.getAttribute('data-pk') || '', idx = Number(el.getAttribute('data-idx')) || 0;
      var arr = ui.stagedAiByKey[pk] || [];
      if (arr[idx]) {
        ui.rejectedIdeasByKey[pk] = (ui.rejectedIdeasByKey[pk] || []).concat([arr[idx].title]).slice(-12);
        arr.splice(idx, 1);
      }
      TELC.renderMain();
    },
    'fb34-ai-accept': function (el) {
      var pk = el.getAttribute('data-pk') || '', idx = Number(el.getAttribute('data-idx')) || 0;
      var dest = el.getAttribute('data-dest') || 'gift';
      var arr = ui.stagedAiByKey[pk] || [], cand = arr[idx];
      if (!cand) return;
      var rec = getPrepRecord(pk, true);
      var line = cand.title + (cand.estEur ? (' (~€' + cand.estEur + ')') : '');
      if (dest === 'plan') {
        rec.planNote = rec.planNote ? (rec.planNote + ' • ' + line) : line;
      } else {
        rec.giftNote = rec.giftNote ? (rec.giftNote + ' • ' + line) : line;
      }
      rec.updatedAt = Date.now();
      arr.splice(idx, 1);
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Saved to ' + (dest === 'plan' ? 'Celebration Plan' : 'Gift Plan'), 'Check the box once bought/booked!', false);
    },
    'fb34-ai-sched': function (el) {
      var pk = el.getAttribute('data-pk') || '', idx = Number(el.getAttribute('data-idx')) || 0;
      var cand = (ui.stagedAiByKey[pk] || [])[idx];
      if (!cand || !TELC.DaySolver || typeof TELC.DaySolver.addUserCard !== 'function') return;
      var d = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: toIso(todayNoon()) };
      TELC.DaySolver.addUserCard(d.id, {
        cardType: 'FLOATING',
        kind: 'task',
        title: '🎂 Prep: ' + cand.title,
        detail: cand.detail || 'Birthday gift / celebration prep',
        dur: 25,
        priority: 6,
        pos: 'end'
      });
      TELC.saveState(true);
      TELC.showToast('📅 Scheduled on Daily Command (' + d.id + ')', 'Added 25m prep task: ' + cand.title, false);
    },
    'fb34-push-bday-prayer': function (el) {
      var id = el.getAttribute('data-id') || '';
      var m = getEnrolledMembers().filter(function (x) { return x.id === id; })[0];
      if (!m) return;
      var now = Date.now(), tIso = toIso(todayNoon());
      TELC.state.faithWallEntries = TELC.state.faithWallEntries || [];
      TELC.state.faithWallEntries.unshift({
        id: 'fw_' + now + '_' + Math.floor(Math.random() * 999),
        dateId: tIso,
        kind: 'gratitude',
        tag: m.memberKey === 'wife' ? 'Marriage & Wife' : 'Praise & Mercy',
        title: (m.kind === 'anniversary' ? '💍 Anniversary Praise: ' : '🎂 Birthday Blessing & Gratitude: ') + m.name,
        body: m.blessingNote || ('Thanking the Lord for another year of grace over ' + m.name + '\'s life!'),
        answered: false,
        answeredDate: '',
        answerNote: '',
        updatedAt: now,
        deleted: false
      });
      TELC.saveState(true);
      TELC.showToast('🙏 Added to Faith Wall!', 'Saved birthday blessing & gratitude for ' + m.name + '.', false);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-fb34-mem-sel')) {
      ui.selectedId = t.value || 'mem_hennie';
      ui.delAskId = '';
      TELC.renderMain();
    } else if (t.hasAttribute('data-fb34-chk')) {
      var pk = t.getAttribute('data-pk') || '', fld = t.getAttribute('data-fb34-chk');
      if (!pk || !fld) return;
      var rec = getPrepRecord(pk, true);
      rec[fld] = Boolean(t.checked);
      rec.updatedAt = Date.now();
      var both = Boolean(rec.giftDone && rec.planDone);
      TELC.saveState(true);
      TELC.renderMain();
      if (both) {
        TELC.showToast('🎉 Both Complete — Weekly Alerts Silenced!', 'Weekly reminders stopped! Your T-1 Day Final Check remains armed.', false);
      }
    } else if (t.hasAttribute('data-fb34-ai-focus')) {
      ui.aiFocusByKey[t.getAttribute('data-fb34-ai-focus')] = t.value || 'both';
    } else if (t.hasAttribute('data-fb34-ai-bud')) {
      var pkBud = t.getAttribute('data-fb34-ai-bud');
      ui.aiBudgetByKey[pkBud] = t.value || '50';
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t || !t.hasAttribute('data-fb34-note')) return;
    var pk = t.getAttribute('data-pk') || '', fld = t.getAttribute('data-fb34-note');
    if (!pk || !fld) return;
    var rec = getPrepRecord(pk, true);
    rec[fld] = t.value;
    rec.updatedAt = Date.now();
    TELC.saveState();
  });

  TELC.FamilyBirthdays = {
    getEnrolledMembers: getEnrolledMembers,
    getAllTimelines: getAllTimelines,
    getMatchesOnDate: getMatchesOnDate,
    getSolverBlocksForDate: getSolverBlocksForDate,
    getPendingAlerts: getPendingAlerts,
    syncEnrollmentToAppModels: syncEnrollmentToAppModels,
    renderDedicatedMilestonesPageTopHtml: renderDedicatedMilestonesPageTopHtml
  };

  syncEnrollmentToAppModels();
  setTimeout(function () {
    syncEnrollmentToAppModels();
    decorateCalendarSelectBirthdays();
    if (TELC.state && (TELC.state.activeTab === 'command' || TELC.state.activeTab === 'family') && typeof TELC.renderMain === 'function') {
      TELC.renderMain();
    }
  }, 0);
})();
