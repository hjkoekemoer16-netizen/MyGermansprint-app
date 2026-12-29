/* =====================================================================
   MODULE 32 (Standfest v23.9): DEDICATED "🕯️ HABITS OF THE HOUSEHOLD"
   TOP-LEVEL MODULE & PURPOSE-BUILT SPIRITUAL FORMATION WORKSPACE
   - Collapsible Icon-Only Sidebar (Desktop 54px + ⚡ Auto-Hover Glide /
     Tooltips & Phone 3-State 46px Icons / Slide-Over / 0px Full-Width)
   - Smart Time-of-Day Default Section & Tucked AI / Custom Drawers
   - Purpose-Built Layouts:
       1. 🌙 Bedtime Liturgies (Son Filters + Dialogue Script Blocks)
       2. 🍽️ Meaningful 18:15 Mealtimes (Table Spark Spinner + 3-Beat Cards)
       3. 🧭 Discipline as Discipleship (4-Step "Pause & Shepherd" Stepper)
       4. 📱 Screentime Formation (Lens -> Covenant -> Joyful Replacement)
       5. ⚒️⚽🌿 Work, Play & Rest (3-Pillar Board + 1-Tap Schedule Push)
       6. 📊 Years Under Our Roof (Inline-SVG Shared-Years Timeline)
   ===================================================================== */
/* __V239_MP2_DEDICATED_HOUSEHOLD_PILLAR__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var DEFAULT_CHART_CFG = {
    launchAge: 18,
    kids: [
      { id: 'son12', name: 'Juandré', dob: '2015-01-10', color: '#4f46e5', trackBg: '#e0e7ff' },
      { id: 'son8',  name: 'Divan',   dob: '2018-08-10', color: '#0d9488', trackBg: '#ccfbf1' },
      { id: 'baby5m',name: 'Daniel',  dob: '2026-07-13', color: '#d97706', trackBg: '#fef3c7' }
    ],
    seasonNote: '',
    updatedAt: 0
  };

  var TABLE_SPARKS = [
    'Where did you spot someone showing patience or quiet courage today — and where do we need Jesus\' help tomorrow?',
    'What made you laugh hardest today, and what is one small mercy from God we almost overlooked?',
    'If our family could encourage or help one neighbor, friend, or classmate this week, who comes to mind?',
    'Juandré & Divan: What was the trickiest thing you had to figure out today, and what did it teach you?',
    'Which Bible story or promise feels most encouraging to remember around our table tonight?',
    'What is one thing Mom or a brother did today that you want to say "thank you" for right now?',
    'If Jesus sat physically in the chair next to us tonight, what question would you most love to ask Him?',
    'Where were you tempted to grumble or give up today — and how can we pray for strength tomorrow?',
    'What is something God created in nature or engineering/science that amazes you right now?',
    'What is one way we can make tomorrow morning calmer and kinder for Mom and baby Daniel?',
    'When you think about our home, what makes it feel safe and restful after a busy day?',
    'Share 1 High from today, 1 Hard moment, and 1 thing you are looking forward to this week!'
  ];

  var SEED_ITEMS = [
    /* 1. Bedtime Liturgies */
    {
      id: 'hl_seed_1', sec: 'liturgies', target: 'son12',
      title: 'Nightly Identity & Grace Blessing (Juandré • Pre-Teen)',
      scripture: 'Zephaniah 3:17 • Romans 8:1',
      lines: [
        'Dad: "Juandré, did your best moments today earn God\'s love, or did your mistakes lose it?"',
        'Juandré: "Neither — God\'s love for me rests on Jesus\' finished work."',
        'Dad: "You are deeply loved, trusted, and growing in wisdom. Sleep in peace, my son."'
      ],
      tip: 'Keep lights low; sit at the edge of his bed for 60 unhurried seconds with a hand on his shoulder.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hl_seed_2', sec: 'liturgies', target: 'son8',
      title: 'Shepherd\'s Courage & Joy Liturgy (Divan • 8y)',
      scripture: 'Psalm 121:3–4 • Psalm 4:8',
      lines: [
        'Dad: "Divan, who stays wide awake watching over our house while we sleep tonight?"',
        'Divan: "The Lord my Shepherd — He never slumbers or sleeps."',
        'Dad: "God delights in your big heart and creativity. Rest safe in His arms tonight."'
      ],
      tip: 'Follow a quick hug and laugh with this steady 3-line call-and-response every night.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hl_seed_3', sec: 'liturgies', target: 'baby5m',
      title: 'Spoken Crib Blessing Over Baby Daniel',
      scripture: 'Numbers 6:24–26',
      lines: [
        'Dad (whispered): "Daniel, the Lord bless you and keep you; the Lord make His face shine upon you and give you peace."',
        'Dad: "Before you understand a single rule, know that this home is a place of grace and safety in Jesus."'
      ],
      tip: 'Pray softly during his final evening hold or sleep-sack zip.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hl_seed_4', sec: 'liturgies', target: 'all_boys',
      title: 'Three-Brothers Peace & Brotherhood Blessing',
      scripture: 'Psalm 133:1 • Ephesians 4:32',
      lines: [
        'Dad: "Boys, whose family do we belong to before we close our eyes tonight?"',
        'Brothers: "We belong to Jesus — forgiven, safe, and brothers on the same team."',
        'Dad: "May the Lord guard Juandré, Divan, and baby Daniel with deep sleep and fresh joy tomorrow."'
      ],
      tip: 'Great for nights when all three boys wind down in the same room.',
      builtin: true, updatedAt: 1
    },
    /* 2. Meaningful 18:15 Family Mealtimes */
    {
      id: 'hm_seed_1', sec: 'mealtimes', target: 'weekday_1815',
      title: 'The 90-Second "Candle + High / Hard / Mercy" 18:15 Dinner Rhythm',
      scripture: 'Psalm 103:2 • Acts 2:46',
      lines: [
        '🕯️ Visual Cue: Light one small table candle at 18:15 ("Christ\'s light & peace are at our table — even when baby Daniel fusses!").',
        '💬 Three-Beat Round: Each person shares 1 High, 1 Hard moment, and 1 small Mercy/Kindness spotted today.',
        '🙌 Short Blessing: Hold hands for a 20-second thank-you prayer before eating — short, warm, and consistent beats long and rare.'
      ],
      tip: 'Expect spills and baby interruptions with humor; faithfulness at the table is measured over years, not perfection tonight.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hm_seed_2', sec: 'mealtimes', target: 'sunday_lunch',
      title: 'Sunday Lord\'s Day "Gratitude & Encouragement Cup" Table',
      scripture: '1 Thessalonians 5:11 • Psalm 92:1–2',
      lines: [
        '🕯️ Opening Cue: Phones docked away; pour a special Sunday drink or sparkling juice for the boys.',
        '💬 Honour Round: Go around the table naming one specific strength or kindness we appreciated in the person to our left this week.',
        '🙌 Closing Prayer: Thank God for Sunday rest, church fellowship, and ask His blessing on the week ahead.'
      ],
      tip: 'Turns Sunday lunch into the emotional anchor of the family week.',
      builtin: true, updatedAt: 1
    },
    /* 3. Discipline as Discipleship */
    {
      id: 'hd_seed_1', sec: 'discipline', target: 'brothers',
      title: 'Sibling Clash / Rough Words Between Brothers',
      scripture: 'Ephesians 4:29–32 • James 1:19–20',
      lines: [
        '1. Pause Dad\'s Tone (10s): Lower your voice below theirs — anger never produces God\'s righteousness.',
        '2. Shepherd the Heart: Ask privately, "What were you hoping for or protecting when you reacted like that?"',
        '3. Calm Restorative Action: Repair what was hurt — speak a real apology ("I was wrong to...") and serve the brother.',
        '4. Gospel Reconnection: Affirm full forgiveness in Christ and seal it with a warm hug so zero shame lingers.'
      ],
      tip: 'Correct to restore fellowship, never to vent frustration.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hd_seed_2', sec: 'discipline', target: 'son12',
      title: 'Pushback or Sharp Attitude When Asked to Help / Stop Screens',
      scripture: 'Proverbs 15:1 • Philippians 2:3–5',
      lines: [
        '1. Pause & Keep Dignity: Don\'t escalate across the room — step closer calmly and speak eye-to-eye.',
        '2. Uncover the Heart: "Let\'s hit pause and try that reply again with respect. What frustrated you just now?"',
        '3. Practice the Do-Over: Have him restate his response respectfully and complete the task before returning to free time.',
        '4. Gospel Reconnection: Thank him for owning the reset and remind him how much his example matters in our home.'
      ],
      tip: 'A calm "do-over" builds lifelong self-control far faster than a lecture.',
      builtin: true, updatedAt: 1
    },
    /* 4. Screentime Rules (Spiritual Formation Lens) */
    {
      id: 'hs_seed_1', sec: 'screentime', target: 'household',
      title: '18:15–20:30 Sanctuary Basket (Forming Presence Over Distraction)',
      scripture: 'Psalm 119:37 • Philippians 4:8',
      lines: [
        'Formation Lens: Screens don\'t just fill free minutes — they train what our hearts crave as "rest."',
        'Household Covenant: All phones, tablets & TV stay docked away from 18:15 Dinner through 20:00 Family Devo and bedtime liturgies.',
        'Joyful Replacement: Physical board games, Lego/Kapla builds, kitchen conversation, or reading aloud together.'
      ],
      tip: 'Dad models the rule first by docking his phone visibly at 18:10.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hs_seed_2', sec: 'screentime', target: 'older_boys',
      title: 'Creation Before Consumption & Shared-Space Screens (Juandré & Divan)',
      scripture: '1 Corinthians 6:12 • Proverbs 4:23',
      lines: [
        'Formation Lens: We were made in the Creator\'s image to build, move, and love neighbors before passively scrolling.',
        'Household Covenant: Screens happen only in shared family rooms (never bedrooms) and after real-world creation, movement, or responsibilities.',
        'Joyful Replacement: Power Tower sets, chess, Lego engineering, outdoor bike loops, or music/reading.'
      ],
      tip: 'Give a calm 5-minute transition warning before screen end rather than an abrupt cutoff.',
      builtin: true, updatedAt: 1
    },
    /* 5. Biblical Rhythms of Work, Play & Rest */
    {
      id: 'hr_seed_1', sec: 'rhythms', target: 'work',
      title: 'Saturday 25m "Side-by-Side Crew" Household Stewardship',
      scripture: 'Colossians 3:23 • Genesis 2:15',
      lines: [
        '⚒️ Side-by-Side Work: Dad, Juandré & Divan team up for 25 focused minutes on one real home/yard/tool project with upbeat music.',
        '🤝 Skill Transfer: Let Juandré & Divan use real age-appropriate tools and see tangible order created by their hands.',
        '☕ Celebration Finish: High-fives and a warm drink/snack together right as the timer rings.'
      ],
      tip: 'Working WITH the boys forms glad stewards; barking chores from the couch breeds resentment.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hr_seed_2', sec: 'rhythms', target: 'play',
      title: 'Guilt-Free Wholehearted Dad & Brothers Play Window',
      scripture: 'Zechariah 8:5 • Proverbs 17:22',
      lines: [
        '⚽ Unplugged Delight: 35–45 minutes where Dad\'s phone stays in another room and the boys pick the game, build, or park loop.',
        '👶 Whole-Family Inclusion: Baby Daniel joins on the rug/carrier while Mom enjoys genuine closed-door rest.',
        '😄 Heart Posture: Play is not wasted productivity — joyful laughter proclaims that God, not our to-do list, runs the world.'
      ],
      tip: 'Ten minutes of undivided eye-level enthusiasm beats two hours of half-distracted presence.',
      builtin: true, updatedAt: 1
    },
    {
      id: 'hr_seed_3', sec: 'rhythms', target: 'rest',
      title: 'Protected Lord\'s Day Sabbath Rhythm (Zero Catch-Up Guilt)',
      scripture: 'Genesis 2:2–3 • Mark 2:27',
      lines: [
        '🌿 Worship & Unhurried Table: Anchor Sunday around church worship, a relaxed midday meal, and gratitude.',
        '😴 Restful Afternoon: Nap, stroll, board game, or quiet reading without non-essential errands or study pressure.',
        '🕊️ Gospel Trust: Resting one day in seven teaches our boys that our family lives by God\'s grace, not anxious hustle.'
      ],
      tip: 'Prep Sunday breakfast/clothes Saturday evening so Sunday morning starts peacefully.',
      builtin: true, updatedAt: 1
    }
  ];

  TELC.registerDefaults({
    hothItems: [],
    hothSharedYearsCfg: DEFAULT_CHART_CFG,
    hothRejectedLog: [],
    hothRailCollapsed: true,
    hothRailAutoHover: false,
    phoneHothRailMode: 'icons'
  });

  function detectSmartInitialSection() {
    var n = new Date();
    var hm = n.getHours() * 60 + n.getMinutes();
    /* 17:00–19:15 -> Meaningful 18:15 Mealtimes; all evening/other hours -> Bedtime Liturgies */
    if (hm >= 1020 && hm <= 1155) return 'mealtimes';
    return 'liturgies';
  }

  /* Pure ephemeral UI state — ZERO passive Cloud Sync dirtying! */
  var ui = {
    activeSec: detectSmartInitialSection(),
    userPickedSec: false,
    aiOpen: false,
    ownOpen: false,
    phoneDrawerOpen: false,
    litFilter: 'all',
    rhyFilter: 'all',
    sparkIdx: (new Date().getDate() % TABLE_SPARKS.length),
    chartEditOpen: false,
    stagedBySec: {},
    stagedChartNote: '',
    /* Per-section AI generator inputs */
    litTarget: 'son12',
    litFocus: '',
    discTarget: 'brothers',
    discScenario: 'Sibling argument & frustration over a game/toy',
    scrTarget: 'older_boys',
    scrFocus: '',
    rhyFocus: 'work_play_rest',
    rhyNote: '',
    mealFocus: 'weekday_1815',
    mealNote: '',
    ownTitle: '',
    ownScripture: '',
    ownBody: '',
    delAskId: ''
  };

  /* __V2393_HOTH_SIDEBAR_ORDER__ */
  var SECTIONS = [
    ['discipline', '🧭', 'Discipline Coach',           '🧭 Discipline as Discipleship', '4-Step "Pause & Shepherd" framework turning correction into heart formation'],
    ['screentime', '📱', 'Screen Covenant',            '📱 Screentime Formation',       'Household tech rules shaped by spiritual formation & what we love'],
    ['rhythms',    '⚒️', 'Work, Play & Rest',          '⚒️⚽🌿 Work, Play & Rest',      'Biblical household rhythms of shared work, joyful play & Sabbath rest'],
    ['liturgies',  '🌙', 'Bedtime Liturgies',          '🌙 Bedtime Liturgies',          'Ground Juandré, Divan & Daniel nightly in God\'s unconditional love'],
    ['mealtimes',  '🍽️', '18:15 Mealtimes',            '🍽️ Meaningful 18:15 Meals',     'Baby-realistic dinner table liturgies & instant conversation sparks'],
    ['chart',      '📊', 'Years Under Our Roof',       '📊 Years Under Our Roof',       'Custom shared-years SVG timeline for Juandré, Divan & Daniel']
  ];

  var RAIL_GROUPS = [
    ['🧭 HEART & HABITS',  ['discipline', 'screentime', 'rhythms']],
    ['🕯️ DAILY LITURGIES', ['liturgies', 'mealtimes']],
    ['📊 PERSPECTIVE',     ['chart']]
  ];

  function isPhone() {
    return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
  }

  function ensureChartCfg() {
    var st = TELC.state;
    if (!st.hothSharedYearsCfg || !Array.isArray(st.hothSharedYearsCfg.kids) || st.hothSharedYearsCfg.kids.length < 3) {
      st.hothSharedYearsCfg = JSON.parse(JSON.stringify(DEFAULT_CHART_CFG));
    }
    if (TELC.FamilyBirthdays && typeof TELC.FamilyBirthdays.syncEnrollmentToAppModels === 'function') {
      TELC.FamilyBirthdays.syncEnrollmentToAppModels();
    }
    return st.hothSharedYearsCfg;
  }

  function getItemsForSection(sec) {
    var userList = ((TELC.state && TELC.state.hothItems) || []).filter(function (it) {
      return it && !it.deleted && it.sec === sec;
    });
    var seeds = SEED_ITEMS.filter(function (s) { return s.sec === sec; });
    return userList.concat(seeds);
  }

  function recordRejected(sec, title, lines) {
    var st = TELC.state;
    st.hothRejectedLog = Array.isArray(st.hothRejectedLog) ? st.hothRejectedLog : [];
    st.hothRejectedLog.unshift({
      sec: sec,
      summary: (String(title || '') + ' — ' + (Array.isArray(lines) ? lines.join(' ') : '')).slice(0, 160),
      ts: Date.now()
    });
    if (st.hothRejectedLog.length > 35) st.hothRejectedLog.length = 35;
    TELC.saveState();
  }

  /* =====================================================================
     1. SHARED-YEARS STATS & INLINE-SVG TIMELINE ("YEARS UNDER OUR ROOF")
     ===================================================================== */
  function parseIsoNoon(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return new Date(2020, 0, 1, 12, 0, 0);
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0);
  }

  function fmtDeDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? (m[3] + '.' + m[2] + '.' + m[1]) : String(iso || '');
  }

  function addYearsIso(iso, yrs) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '';
    return (Number(m[1]) + yrs) + '-' + m[2] + '-' + m[3];
  }

  function computeKidStats(kid, launchAge, nowDt) {
    var dobDt = parseIsoNoon(kid.dob);
    var launchIso = addYearsIso(kid.dob, launchAge);
    var launchDt = parseIsoNoon(launchIso);
    var totalMs = Math.max(86400000, launchDt.getTime() - dobDt.getTime());
    var livedMs = Math.max(0, Math.min(totalMs, nowDt.getTime() - dobDt.getTime()));
    var remMs = Math.max(0, launchDt.getTime() - nowDt.getTime());

    var livedYears = livedMs / (365.2425 * 86400000);
    var remYears = remMs / (365.2425 * 86400000);
    var pctLived = Math.round((livedMs / totalMs) * 1000) / 10;
    var pctRem = Math.max(0, Math.round((100 - pctLived) * 10) / 10);

    var monthsLived = (nowDt.getFullYear() - dobDt.getFullYear()) * 12 + (nowDt.getMonth() - dobDt.getMonth());
    if (nowDt.getDate() < dobDt.getDate()) monthsLived--;
    var ageLabel = monthsLived < 12
      ? (Math.max(0, monthsLived) + ' mos')
      : (Math.floor(livedYears) + ' yrs');

    var remSummers = Math.max(0, Math.ceil(remYears - 0.15));
    return {
      id: kid.id,
      name: kid.name,
      dob: kid.dob,
      dobDe: fmtDeDate(kid.dob),
      launchIso: launchIso,
      launchYear: launchDt.getFullYear(),
      launchDt: launchDt,
      color: kid.color || '#4f46e5',
      ageLabel: ageLabel,
      livedYears: livedYears,
      remYears: remYears,
      remSummers: remSummers,
      pctLived: pctLived,
      pctRem: pctRem
    };
  }

  function computeSharedOverlapSummary() {
    var cfg = ensureChartCfg();
    var launchAge = Math.max(16, Math.min(22, Number(cfg.launchAge) || 18));
    var nowDt = new Date();
    var stats = cfg.kids.map(function (k) { return computeKidStats(k, launchAge, nowDt); });
    var earliest = stats.reduce(function (minS, s) {
      return (!minS || s.launchDt.getTime() < minS.launchDt.getTime()) ? s : minS;
    }, null);
    var overlapYears = earliest ? Math.max(0, (earliest.launchDt.getTime() - nowDt.getTime()) / (365.2425 * 86400000)) : 0;
    return {
      cfg: cfg,
      launchAge: launchAge,
      stats: stats,
      earliest: earliest,
      overlapYears: overlapYears,
      overlapSummers: Math.max(0, Math.round(overlapYears))
    };
  }

  function renderSharedYearsChartSection() {
    var ov = computeSharedOverlapSummary();
    var cfg = ov.cfg, launchAge = ov.launchAge, stats = ov.stats, earliest = ov.earliest;

    var barX = 152, barW = 368, rowH = 54, topY = 26;
    var ticks = [0, 6, 12, launchAge];
    if (launchAge > 18 && ticks.indexOf(18) === -1) ticks = [0, 6, 12, 18, launchAge];

    var gridSvg = ticks.map(function (yr) {
      var x = Math.round(barX + (yr / launchAge) * barW);
      return '<line x1="' + x + '" y1="16" x2="' + x + '" y2="' + (topY + stats.length * rowH - 6) + '" stroke="#94a3b8" stroke-opacity="0.32" stroke-dasharray="3 3" />' +
        '<text x="' + x + '" y="' + (topY + stats.length * rowH + 12) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="currentColor" opacity="0.65">' + yr + 'y</text>';
    }).join('');

    var rowsSvg = stats.map(function (s, idx) {
      var y = topY + idx * rowH;
      var wLived = Math.max(6, Math.round((s.pctLived / 100) * barW));
      var segTicks = '';
      for (var yr = 1; yr < launchAge; yr++) {
        var sx = Math.round(barX + (yr / launchAge) * barW);
        segTicks += '<line x1="' + sx + '" y1="' + (y + 3) + '" x2="' + sx + '" y2="' + (y + 25) + '" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1" />';
      }
      return '<g>' +
        '<text x="8" y="' + (y + 13) + '" font-size="12.5" font-weight="800" fill="currentColor">' + esc(s.name) + ' (' + esc(s.ageLabel) + ')</text>' +
        '<text x="8" y="' + (y + 27) + '" font-size="10" font-weight="600" fill="currentColor" opacity="0.6">Born ' + esc(s.dobDe) + ' → ' + s.launchYear + '</text>' +
        '<rect x="' + barX + '" y="' + (y + 2) + '" width="' + barW + '" height="24" rx="8" fill="#94a3b8" fill-opacity="0.20" />' +
        '<rect x="' + barX + '" y="' + (y + 2) + '" width="' + wLived + '" height="24" rx="8" fill="' + esc(s.color) + '" />' +
        segTicks +
        '<text x="' + (barX + barW + 10) + '" y="' + (y + 13) + '" font-size="11.5" font-weight="800" fill="currentColor">~' + s.remYears.toFixed(1) + 'y left (' + Math.round(s.pctRem) + '%)</text>' +
        '<text x="' + (barX + barW + 10) + '" y="' + (y + 27) + '" font-size="10" font-weight="700" fill="' + esc(s.color) + '">☀️ ~' + s.remSummers + ' summers at home</text>' +
      '</g>';
    }).join('');

    var svgHtml = '<div class="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white p-2.5">' +
      '<svg viewBox="0 0 680 ' + (topY + stats.length * rowH + 22) + '" class="w-full h-auto min-w-[540px] text-slate-900" role="img" aria-label="Shared Years Under the Same Roof Age Chart">' +
        gridSvg + rowsSvg +
      '</svg>' +
    '</div>';

    var editDrawer = !ui.chartEditOpen ? '' :
      '<div class="p-3 rounded-xl bg-slate-50 border border-slate-300 space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<span class="font-extrabold text-slate-900">⚙️ Customize Names, Birthdates &amp; Home-Launch Horizon</span>' +
          '<label class="inline-flex items-center gap-1.5 font-bold"><span>Launch Horizon:</span>' +
            '<select id="hoth-chart-launch" class="sl !py-1">' +
              [17, 18, 19, 20, 21].map(function (a) { return '<option value="' + a + '" ' + (launchAge === a ? 'selected' : '') + '>Age ' + a + '</option>'; }).join('') +
            '</select></label>' +
        '</div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
          cfg.kids.map(function (k, idx) {
            return '<div class="sc !p-2 space-y-1.5">' +
              '<div class="text-[10px] font-extrabold uppercase text-slate-500">Son #' + (idx + 1) + '</div>' +
              '<input id="hoth-kid-nm-' + idx + '" type="text" value="' + esc(k.name) + '" class="in" />' +
              '<input id="hoth-kid-dob-' + idx + '" type="date" value="' + esc(k.dob) + '" class="in font-mono" />' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="flex justify-end gap-1.5">' +
          '<button type="button" data-act="hoth-chart-edit-tog" class="bg !py-1 !px-2.5">Cancel</button>' +
          '<button type="button" data-act="hoth-chart-save" class="bp !py-1 !px-3">💾 Save Family Chart</button>' +
        '</div>' +
      '</div>';

    var stagedChartHtml = !ui.stagedChartNote ? '' :
      '<div class="p-3 rounded-xl bg-emerald-50/90 border-2 border-emerald-400 space-y-2 text-xs">' +
        '<div class="flex items-center justify-between"><span class="tg bg-emerald-600 text-white">✨ AI SEASONAL STEWARDSHIP REFLECTION</span></div>' +
        '<p class="text-slate-900 font-medium leading-relaxed whitespace-pre-wrap">' + esc(ui.stagedChartNote) + '</p>' +
        '<div class="flex flex-wrap gap-1.5">' +
          '<button type="button" data-act="hoth-chart-note-confirm" class="bp !py-1 !px-3">✅ Confirm &amp; Pin to Chart</button>' +
          '<button type="button" data-act="hoth-chart-note-ai" class="ba !py-1 !px-3">' + (TELC.isBusy('hoth-gen-ai') ? '⏳…' : '🔄 Decline &amp; Try Another') + '</button>' +
          '<button type="button" data-act="hoth-chart-note-decline" class="bg !py-1 !px-2.5 !text-rose-700">✕ Decline</button>' +
        '</div>' +
      '</div>';

    return '<div class="cd !border-indigo-300 bg-gradient-to-br from-indigo-50/60 via-white to-amber-50/40 space-y-3">' +
      '<div class="flex flex-wrap items-start justify-between gap-2">' +
        '<div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-indigo-600 text-white">📊 YEARS UNDER THE SAME ROOF</span>' +
            '<span class="tg bg-amber-100 text-amber-950">Psalm 90:12 — Numbering Our Days</span>' +
          '</div>' +
          '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 mt-1">Shared Childhood Horizon with ' + esc(stats.map(function (x) { return x.name; }).join(', ')) + ' (0 &rarr; Age ' + launchAge + ')</h3>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="hoth-chart-note-ai" class="bp !py-1.5 !px-3 !text-xs">' + (TELC.isBusy('hoth-gen-ai') ? '⏳ Reflecting…' : '✨ AI Season Focus') + '</button>' +
          '<button type="button" data-act="hoth-chart-edit-tog" class="bg !py-1.5 !px-2.5 !text-xs">⚙️ Horizon &amp; Dates</button>' +
        '</div>' +
      '</div>' +
      editDrawer +
      svgHtml +
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">' +
        '<div class="p-2.5 rounded-xl bg-indigo-950 text-white md:col-span-2 flex flex-col justify-center">' +
          '<div class="text-[10px] font-extrabold uppercase text-amber-300">🏡 All 3 Brothers Together Under One Roof</div>' +
          '<div class="text-xs sm:text-sm font-extrabold mt-0.5">~' + ov.overlapYears.toFixed(1) + ' shared years (~' + ov.overlapSummers + ' summers) remain before ' + esc(earliest ? earliest.name : 'eldest') + ' turns ' + launchAge + ' (' + (earliest ? earliest.launchYear : '') + ').</div>' +
          '<div class="text-[11px] text-indigo-200 mt-0.5">Every protected 18:15 dinner, 20:00 family devotional, and 60-second bedtime liturgy compounds across this exact window.</div>' +
        '</div>' +
        '<div class="sc flex flex-col justify-center space-y-1">' +
          '<div class="text-[10px] font-extrabold uppercase text-teal-800">Today\'s High-Leverage Habit</div>' +
          '<div class="text-xs font-bold text-slate-800">Protect eye-level presence with ' + esc(stats[0].name) + ' (' + Math.round(stats[0].pctRem) + '% home window left) while savoring floor play with ' + esc(stats[1].name) + ' &amp; ' + esc(stats[2].name) + '.</div>' +
        '</div>' +
      '</div>' +
      stagedChartHtml +
      (cfg.seasonNote ? '<div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-300 text-xs text-slate-800 flex items-start justify-between gap-2"><div class="leading-relaxed"><strong class="text-amber-950">📌 Pinned Season Focus:</strong> ' + esc(cfg.seasonNote) + '</div><button type="button" data-act="hoth-chart-note-clear" class="text-slate-400 hover:text-rose-600 font-bold px-1">&times;</button></div>' : '') +
    '</div>';
  }

  /* =====================================================================
     2. AI GENERATOR + CONFIRM / DECLINE ENGINE
     ===================================================================== */
  function syncGeneratorControlsFromDom() {
    var g = function (id) { var e = document.getElementById(id); return e ? e.value : null; };
    if (g('hoth-lit-target') !== null) ui.litTarget = g('hoth-lit-target');
    if (g('hoth-lit-focus') !== null) ui.litFocus = g('hoth-lit-focus');
    if (g('hoth-disc-target') !== null) ui.discTarget = g('hoth-disc-target');
    if (g('hoth-disc-scen') !== null) ui.discScenario = g('hoth-disc-scen');
    if (g('hoth-scr-target') !== null) ui.scrTarget = g('hoth-scr-target');
    if (g('hoth-scr-focus') !== null) ui.scrFocus = g('hoth-scr-focus');
    if (g('hoth-rhy-focus') !== null) ui.rhyFocus = g('hoth-rhy-focus');
    if (g('hoth-rhy-note') !== null) ui.rhyNote = g('hoth-rhy-note');
    if (g('hoth-meal-focus') !== null) ui.mealFocus = g('hoth-meal-focus');
    if (g('hoth-meal-note') !== null) ui.mealNote = g('hoth-meal-note');
  }

  function generateSectionCandidate(sec) {
    if (TELC.isBusy('hoth-gen-ai')) return;
    syncGeneratorControlsFromDom();
    var rej = ((TELC.state.hothRejectedLog) || []).filter(function (r) { return r.sec === sec; }).slice(0, 8);
    var existing = getItemsForSection(sec).slice(0, 8).map(function (it) { return it.title; });
    var avoidStr = existing.concat(rej.map(function (r) { return r.summary; })).join(' | ');

    var specMap = {
      liturgies: {
        target: ui.litTarget,
        roleDesc: 'Create 1 original, warm 3-line call-and-response Christian bedtime liturgy & blessing (Line 1 starting "Dad: ...", Line 2 starting with child name response, Line 3 starting "Dad: ..." final blessing) grounding ' +
          (ui.litTarget === 'son12' ? 'Juandré (12-year-old eldest son) in identity in Christ, grace over performance, and courage'
            : ui.litTarget === 'son8' ? 'Divan (8-year-old middle son) in God\'s shepherd protection, joy, and belonging'
            : ui.litTarget === 'baby5m' ? 'Daniel (5-month-old baby boy) in a short whispered Scripture blessing over his crib'
            : 'all three brothers (Juandré, Divan & Daniel) together at bedtime') +
          (ui.litFocus ? (' with special focus on: ' + ui.litFocus) : '') + '.'
      },
      discipline: {
        target: ui.discTarget,
        roleDesc: 'Design a calm, gospel-centered 4-step "Discipline as Discipleship" shepherding response for a Christian dad addressing: "' + (ui.discScenario || 'sibling frustration') + '" (' +
          (ui.discTarget === 'son12' ? 'Juandré, 12y pre-teen' : ui.discTarget === 'son8' ? 'Divan, 8y son' : 'brothers together') +
          '). Return EXACTLY 4 numbered lines: 1. Dad\'s Heart & Tone Check, 2. Heart-Uncovering Question, 3. Calm Restorative Action, 4. Gospel Forgiveness & Reconnection.'
      },
      screentime: {
        target: ui.scrTarget,
        roleDesc: 'Design 1 practical household technology/screentime rule framed strictly through spiritual formation ("What is this habit training our hearts to love?" rather than legalism) for ' +
          (ui.scrTarget === 'parents' ? 'Dad & Christelle modeling phone freedom at home' : ui.scrTarget === 'son12' ? 'Juandré (pre-teen)' : ui.scrTarget === 'older_boys' ? 'Juandré & Divan' : 'our whole household of 5') +
          (ui.scrFocus ? (' addressing: ' + ui.scrFocus) : '') + '. Return EXACTLY 3 lines prefixed by "Formation Lens: ", "Household Covenant: ", and "Joyful Replacement: ".'
      },
      rhythms: {
        target: ui.rhyFocus === 'work_play_rest' ? 'work' : ui.rhyFocus,
        roleDesc: 'Design 1 concrete weekly family practice introducing our sons (Juandré, Divan, and baby Daniel alongside Christelle & Hennie) to biblical rhythms of ' +
          (ui.rhyFocus === 'work' ? 'meaningful side-by-side household Work & service'
            : ui.rhyFocus === 'play' ? 'wholehearted, unplugged family Play & delight'
            : ui.rhyFocus === 'rest' ? 'unhurried Sabbath / Lord\'s Day Rest & trust'
            : 'integrated Work, Play, and Sabbath Rest across the week') +
          (ui.rhyNote ? (' tailored to: ' + ui.rhyNote) : '') + ' in Bremen. Provide 3 actionable lines.'
      },
      mealtimes: {
        target: ui.mealFocus,
        roleDesc: 'Design 1 simple, realistic, non-fussy 2-to-5-minute family mealtime practice for our ' +
          (ui.mealFocus === 'breakfast' ? 'morning breakfast table before work/school'
            : ui.mealFocus === 'sunday_lunch' ? 'unhurried Sunday Lord\'s Day family lunch'
            : '18:15 weekday family dinner table') +
          ' that works joyfully with Juandré, Divan, and 5-month-old baby Daniel' +
          (ui.mealNote ? (' (' + ui.mealNote + ')') : '') + '. Return EXACTLY 3 lines: 1. Opening Visual/Table Cue, 2. Engaging Table Prompt/Round, 3. Short Closing Blessing.'
      }
    };

    var spec = specMap[sec] || specMap.liturgies;

    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      ui.stagedBySec[sec] = {
        sec: sec,
        target: spec.target,
        title: 'Fresh Household Practice (' + sec.charAt(0).toUpperCase() + sec.slice(1) + ')',
        scripture: 'Colossians 3:12–17',
        lines: [
          '1. Pause for 15 seconds of eye-level warmth before rushing the transition.',
          '2. Anchor the moment in grace: remind Juandré, Divan, and baby Daniel that Christ\'s peace rules our home.',
          '3. Close with one specific spoken affirmation or short prayer together.'
        ],
        tip: 'Connect your personal Gemini API key in Settings for bespoke AI-generated liturgies & coaching.'
      };
      renderHouseholdStageOnly();
      return;
    }

    var sys = 'You are a wise, warm Christian family formation pastor (using 100% original wording — NEVER quote copyrighted books). ' +
      'Household: Hennie (42yo dad) & Christelle in Bremen with 3 sons: Juandré (eldest), Divan (middle), and Daniel (baby). ' +
      spec.roleDesc + ' ' +
      'Return ONLY valid JSON: {"title":"Concise Practice Title","scripture":"1-2 ESV Scripture refs","lines":["Line 1","Line 2","Line 3"],"tip":"1-sentence practical dad tip"}.';

    TELC.callAI({
      taskId: 'hoth-gen-ai',
      expectJson: true,
      temp: 0.72,
      maxTokens: 750,
      system: sys,
      prompt: 'Section: ' + sec + (avoidStr ? ('\nDo NOT repeat existing/declined ideas: ' + avoidStr) : '')
    }, function (js, err) {
      if (js && js.title && Array.isArray(js.lines) && js.lines.length) {
        ui.stagedBySec[sec] = {
          sec: sec,
          target: spec.target,
          title: String(js.title).trim(),
          scripture: String(js.scripture || 'Psalm 103:2').trim(),
          lines: js.lines.slice(0, 4).map(String),
          tip: String(js.tip || '').trim()
        };
        renderHouseholdStageOnly();
      } else {
        TELC.showToast('Household AI Notice', err || 'Could not generate candidate — please retry.', false);
      }
    });
  }

  function confirmStagedSectionItem(sec) {
    var cand = ui.stagedBySec[sec];
    if (!cand) return;
    var st = TELC.state;
    st.hothItems = Array.isArray(st.hothItems) ? st.hothItems : [];
    st.hothItems.unshift({
      id: 'hi_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      sec: sec,
      target: cand.target || 'household',
      title: cand.title,
      scripture: cand.scripture || '',
      lines: cand.lines || [],
      tip: cand.tip || '',
      src: 'ai',
      updatedAt: Date.now(),
      deleted: false
    });
    delete ui.stagedBySec[sec];
    ui.aiOpen = false;
    TELC.saveState(true);
    renderHouseholdStageOnly();
    TELC.showToast('✅ Saved to Household Playbook!', cand.title + ' is now ready in your playbook.', false);
  }

  /* =====================================================================
     3. PURPOSE-BUILT SECTION CARD RENDERERS (`6A`)
     ===================================================================== */
  function renderCardHeaderActions(it, sec) {
    var askDel = (!it.builtin && ui.delAskId === it.id);
    return '<div class="flex items-center gap-1 shrink-0">' +
      '<button type="button" data-act="hoth-push-family" data-id="' + esc(it.id) + '" data-sec="' + esc(sec) + '" class="bg sf-slim-toggle !px-2 !border-teal-300 !text-teal-900" title="Add to today\'s Family checklist">+ Family</button>' +
      (sec === 'rhythms' || sec === 'mealtimes'
        ? '<button type="button" data-act="hoth-push-sched" data-id="' + esc(it.id) + '" data-sec="' + esc(sec) + '" class="bg sf-slim-toggle !px-2 !border-indigo-300 !text-indigo-900" title="Block 25m on Daily Command">+ Sched</button>'
        : '') +
      '<button type="button" data-act="hoth-copy-item" data-id="' + esc(it.id) + '" data-sec="' + esc(sec) + '" class="bg sf-slim-toggle !px-2" title="Copy to clipboard">📋</button>' +
      (!it.builtin
        ? (askDel
            ? '<button type="button" data-act="hoth-del-yes" data-id="' + esc(it.id) + '" class="br sf-slim-toggle !px-2">Del</button><button type="button" data-act="hoth-del-no" class="bg sf-slim-toggle !px-1.5">No</button>'
            : '<button type="button" data-act="hoth-del-ask" data-id="' + esc(it.id) + '" class="bg sf-slim-toggle !px-1.5 !text-rose-700" title="Delete">🗑️</button>')
        : '') +
    '</div>';
  }

  function renderSourceBadge(it) {
    if (it.src === 'ai') return '<span class="tg bg-indigo-100 text-indigo-800">✨ AI</span>';
    if (!it.builtin) return '<span class="tg bg-teal-100 text-teal-900">✍️ Custom</span>';
    return '';
  }

  /* 3A. Bedtime Liturgies — Son Filter Pills + Dialogue Script Layout */
  function renderLiturgiesSection(items) {
    var filt = ui.litFilter || 'all';
    var shown = items.filter(function (it) {
      if (filt === 'all') return true;
      return it.target === filt || it.target === 'all_boys';
    });
    var targetBadges = {
      son12: ['👦 Juandré', 'bg-indigo-100 text-indigo-900 border-indigo-200'],
      son8: ['👦 Divan', 'bg-teal-100 text-teal-950 border-teal-200'],
      baby5m: ['👶 Daniel', 'bg-amber-100 text-amber-950 border-amber-300'],
      all_boys: ['👨‍👦‍👦 All 3 Brothers', 'bg-violet-100 text-violet-900 border-violet-200']
    };

    var filterRow = '<div class="flex flex-wrap items-center justify-between gap-2">' +
      '<div class="flex flex-wrap gap-1.5">' +
        [['all','All Liturgies (' + items.length + ')'],['son12','👦 Juandré'],['son8','👦 Divan'],['baby5m','👶 Daniel']].map(function (f) {
          var on = (filt === f[0]);
          return '<button type="button" data-act="hoth-lit-filt" data-f="' + f[0] + '" class="' + (on ? 'bp' : 'bg') + ' sf-slim-act !px-2.5">' + esc(f[1]) + '</button>';
        }).join('') +
      '</div>' +
      '<span class="text-[11px] text-slate-500 font-semibold">Read calmly in dim light — 60 seconds each night</span>' +
    '</div>';

    var cards = shown.map(function (it) {
      var tb = targetBadges[it.target] || ['🕯️ Household', 'bg-amber-100 text-amber-950 border-amber-200'];
      var linesHtml = (it.lines || []).map(function (ln, idx) {
        var mSpeaker = /^([^:]{2,24}):\s*(.+)$/.exec(String(ln || '').trim());
        if (mSpeaker) {
          var spk = mSpeaker[1].trim();
          var quote = mSpeaker[2].trim();
          var isDad = /dad|hennie|father/i.test(spk);
          var isLastBless = isDad && idx === (it.lines.length - 1) && it.lines.length >= 2;
          var roleBadge = isLastBless
            ? '<span class="tg bg-amber-200 text-amber-950 shrink-0">🙌 Blessing</span>'
            : (isDad
                ? '<span class="tg bg-slate-800 text-white shrink-0">👨 ' + esc(spk) + '</span>'
                : '<span class="tg bg-indigo-600 text-white shrink-0">🗣️ ' + esc(spk) + '</span>');
          return '<div class="flex items-start gap-2 py-1 border-b border-amber-200/50 last:border-b-0">' +
            roleBadge +
            '<div class="text-xs sm:text-[13px] font-semibold leading-relaxed text-slate-900">' + esc(quote) + '</div>' +
          '</div>';
        }
        return '<div class="text-xs font-semibold leading-relaxed text-slate-800 py-0.5">' + esc(ln) + '</div>';
      }).join('');

      return '<div class="cd space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-start justify-between gap-1.5">' +
          '<div class="space-y-0.5 min-w-0">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg border ' + tb[1] + '">' + esc(tb[0]) + '</span>' +
              (it.scripture ? '<span class="text-[11px] font-bold text-amber-800">📖 ' + esc(it.scripture) + '</span>' : '') +
              renderSourceBadge(it) +
            '</div>' +
            '<h3 class="text-sm font-extrabold text-slate-900 pt-0.5">' + esc(it.title) + '</h3>' +
          '</div>' +
          renderCardHeaderActions(it, 'liturgies') +
        '</div>' +
        '<div class="v239-lit-script space-y-1">' + linesHtml + '</div>' +
        (it.tip ? '<div class="text-[11px] text-teal-950 bg-teal-50/75 rounded-lg px-2.5 py-1.5"><strong>💡 Bedtime Posture:</strong> ' + esc(it.tip) + '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="space-y-3">' + filterRow + '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' + cards + '</div></div>';
  }

  /* 3B. Meaningful 18:15 Mealtimes — Interactive Table Spark Spinner + 3-Beat Cards */
  function renderMealtimesSection(items) {
    var curSpark = TABLE_SPARKS[ui.sparkIdx % TABLE_SPARKS.length];
    var beatBadges = [
      ['🕯️ 1. Cue', 'bg-amber-100 text-amber-950 border-amber-300'],
      ['💬 2. Round', 'bg-indigo-100 text-indigo-900 border-indigo-200'],
      ['🙌 3. Blessing', 'bg-emerald-100 text-emerald-900 border-emerald-200']
    ];

    var sparkBanner =
      '<div class="cd !p-3 !border-amber-400 bg-gradient-to-r from-amber-50/90 via-white to-teal-50/50 space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex items-center gap-1.5">' +
            '<span class="tg bg-amber-500 text-slate-950 font-extrabold">🍽️ TONIGHT\'S 18:15 TABLE SPARK</span>' +
            '<span class="text-[11px] text-slate-500 font-semibold">1-tap conversation starter for Christelle, Juandré &amp; Divan</span>' +
          '</div>' +
          '<div class="flex items-center gap-1.5">' +
            '<button type="button" data-act="hoth-copy-spark" class="bg sf-slim-toggle !px-2">📋 Copy</button>' +
            '<button type="button" data-act="hoth-spin-spark" class="ba sf-slim-act !px-2.5">🎲 Spin Another Question</button>' +
          '</div>' +
        '</div>' +
        '<div class="p-2.5 rounded-xl bg-white border border-amber-200 text-xs sm:text-sm font-extrabold text-slate-900 leading-relaxed">&ldquo;' + esc(curSpark) + '&rdquo;</div>' +
      '</div>';

    var cards = items.map(function (it) {
      var beatsHtml = (it.lines || []).map(function (ln, idx) {
        var bb = beatBadges[idx] || ['• Step ' + (idx + 1), 'bg-slate-100 text-slate-800 border-slate-200'];
        var cleanLn = String(ln || '').replace(/^[🕯️💬🙌•\d.)\s]+(?:Visual Cue:|Opening Cue:|Three-Beat Round:|Honour Round:|Short Blessing:|Closing Prayer:)?\s*/i, '');
        return '<div class="v239-step-card flex items-start gap-2">' +
          '<span class="tg border ' + bb[1] + ' shrink-0 mt-0.5">' + bb[0] + '</span>' +
          '<div class="text-xs font-semibold text-slate-800 leading-relaxed">' + esc(cleanLn || ln) + '</div>' +
        '</div>';
      }).join('');

      return '<div class="cd space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-start justify-between gap-1.5">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="text-sm font-extrabold text-slate-900">' + esc(it.title) + '</span>' +
              renderSourceBadge(it) +
            '</div>' +
            (it.scripture ? '<div class="text-[11px] font-bold text-amber-800 mt-0.5">📖 ' + esc(it.scripture) + '</div>' : '') +
          '</div>' +
          renderCardHeaderActions(it, 'mealtimes') +
        '</div>' +
        '<div class="space-y-1.5">' + beatsHtml + '</div>' +
        (it.tip ? '<div class="text-[11px] text-teal-950 bg-teal-50/75 rounded-lg px-2.5 py-1.5"><strong>💡 Table Realism:</strong> ' + esc(it.tip) + '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="space-y-3">' + sparkBanner + '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' + cards + '</div></div>';
  }

  /* 3C. Discipline as Discipleship — 4-Step "Pause & Shepherd" Horizontal/Timeline Stepper */
  function renderDisciplineSection(items) {
    var stepThemes = [
      ['1. 🛑 Pause Tone',       'bg-amber-100 text-amber-950 border-amber-300'],
      ['2. 💬 Uncover Heart',    'bg-sky-100 text-sky-950 border-sky-300'],
      ['3. 🛠️ Calm Repair',      'bg-indigo-100 text-indigo-900 border-indigo-300'],
      ['4. 🤗 Gospel Reconnect', 'bg-emerald-100 text-emerald-950 border-emerald-300']
    ];

    var cards = items.map(function (it) {
      var lines = it.lines || [];
      var gridCols = lines.length >= 4 ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4' : 'grid-cols-1 md:grid-cols-3';
      var stepsHtml = lines.map(function (ln, idx) {
        var stMeta = stepThemes[idx] || [('Step ' + (idx + 1)), 'bg-slate-100 text-slate-800 border-slate-200'];
        var stripped = String(ln || '').replace(/^\d+\.\s*[^:]{3,28}:\s*/, '');
        return '<div class="v239-step-card space-y-1.5 flex flex-col justify-between">' +
          '<div class="space-y-1.5">' +
            '<span class="tg border ' + stMeta[1] + '">' + stMeta[0] + '</span>' +
            '<div class="text-xs font-semibold text-slate-800 leading-relaxed">' + esc(stripped || ln) + '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      return '<div class="cd space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-slate-800 text-white">🧭 PAUSE &amp; SHEPHERD</span>' +
              '<h3 class="text-sm font-extrabold text-slate-900">' + esc(it.title) + '</h3>' +
              renderSourceBadge(it) +
            '</div>' +
            (it.scripture ? '<div class="text-[11px] font-bold text-amber-800 mt-0.5">📖 ' + esc(it.scripture) + '</div>' : '') +
          '</div>' +
          renderCardHeaderActions(it, 'discipline') +
        '</div>' +
        '<div class="grid ' + gridCols + ' gap-2">' + stepsHtml + '</div>' +
        (it.tip ? '<div class="text-[11px] text-teal-950 bg-teal-50/75 rounded-lg px-2.5 py-1.5"><strong>💡 Fatherhood Anchor:</strong> ' + esc(it.tip) + '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="space-y-3">' + cards + '</div>';
  }

  /* 3D. Screentime Formation — 3-Column Lens -> Covenant -> Joyful Replacement */
  function renderScreentimeSection(items) {
    var colMeta = [
      ['💡 Formation Lens (Why)',    'bg-amber-100 text-amber-950 border-amber-300'],
      ['🛡️ Household Covenant',      'bg-indigo-100 text-indigo-900 border-indigo-300'],
      ['🌱 Joyful Replacement',      'bg-emerald-100 text-emerald-950 border-emerald-300']
    ];

    var cards = items.map(function (it) {
      var colsHtml = (it.lines || []).map(function (ln, idx) {
        var cm = colMeta[idx] || ['• Practice', 'bg-slate-100 text-slate-800 border-slate-200'];
        var stripped = String(ln || '').replace(/^(?:Formation Lens|Formation Why|Household Rule|Household Covenant|Positive Replacement|Joyful Replacement|Heart Check Question):\s*/i, '');
        return '<div class="v239-step-card space-y-1.5">' +
          '<span class="tg border ' + cm[1] + '">' + cm[0] + '</span>' +
          '<div class="text-xs font-semibold text-slate-800 leading-relaxed">' + esc(stripped || ln) + '</div>' +
        '</div>';
      }).join('');

      return '<div class="cd space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-start justify-between gap-2">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<h3 class="text-sm font-extrabold text-slate-900">📱 ' + esc(it.title) + '</h3>' +
              renderSourceBadge(it) +
            '</div>' +
            (it.scripture ? '<div class="text-[11px] font-bold text-amber-800 mt-0.5">📖 ' + esc(it.scripture) + '</div>' : '') +
          '</div>' +
          renderCardHeaderActions(it, 'screentime') +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' + colsHtml + '</div>' +
        (it.tip ? '<div class="text-[11px] text-teal-950 bg-teal-50/75 rounded-lg px-2.5 py-1.5"><strong>💡 Modeling First:</strong> ' + esc(it.tip) + '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="space-y-3">' + cards + '</div>';
  }

  /* 3E. Biblical Rhythms of Work, Play & Rest — Filterable 3-Pillar Board */
  function renderRhythmsSection(items) {
    var filt = ui.rhyFilter || 'all';
    var shown = items.filter(function (it) {
      if (filt === 'all') return true;
      return it.target === filt || it.target === 'work_play_rest';
    });
    var pillarBadges = {
      work: ['⚒️ Side-by-Side Work', 'bg-sky-100 text-sky-950 border-sky-300'],
      play: ['⚽ Wholehearted Play', 'bg-amber-100 text-amber-950 border-amber-300'],
      rest: ['🌿 Sabbath Rest',      'bg-emerald-100 text-emerald-950 border-emerald-300'],
      work_play_rest: ['⚒️⚽🌿 Work • Play • Rest', 'bg-indigo-100 text-indigo-900 border-indigo-200']
    };

    var filterBar = '<div class="flex flex-wrap items-center gap-1.5">' +
      [['all','All Rhythms (' + items.length + ')'],['work','⚒️ Work'],['play','⚽ Play'],['rest','🌿 Sabbath Rest']].map(function (f) {
        var on = (filt === f[0]);
        return '<button type="button" data-act="hoth-rhy-filt" data-f="' + f[0] + '" class="' + (on ? 'bp' : 'bg') + ' sf-slim-act !px-2.5">' + esc(f[1]) + '</button>';
      }).join('') +
    '</div>';

    var cards = shown.map(function (it) {
      var pb = pillarBadges[it.target] || pillarBadges.work_play_rest;
      return '<div class="cd space-y-2.5 text-xs flex flex-col justify-between">' +
        '<div class="space-y-2">' +
          '<div class="flex flex-wrap items-start justify-between gap-1.5">' +
            '<div class="space-y-0.5">' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg border ' + pb[1] + '">' + pb[0] + '</span>' +
                (it.scripture ? '<span class="text-[11px] font-bold text-amber-800">📖 ' + esc(it.scripture) + '</span>' : '') +
                renderSourceBadge(it) +
              '</div>' +
              '<h3 class="text-sm font-extrabold text-slate-900 pt-0.5">' + esc(it.title) + '</h3>' +
            '</div>' +
            renderCardHeaderActions(it, 'rhythms') +
          '</div>' +
          '<div class="space-y-1.5">' +
            (it.lines || []).map(function (ln) {
              return '<div class="v239-step-card text-xs font-semibold text-slate-800 leading-relaxed">' + esc(ln) + '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
        (it.tip ? '<div class="text-[11px] text-teal-950 bg-teal-50/75 rounded-lg px-2.5 py-1.5 mt-2"><strong>💡 Rhythm Tip:</strong> ' + esc(it.tip) + '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="space-y-3">' + filterBar + '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' + cards + '</div></div>';
  }

  /* =====================================================================
     4. TUCKED AI / CUSTOM TOOLBAR & COLLAPSIBLE ICON-ONLY SIDEBAR (`2A` & `5A`)
     ===================================================================== */
  function renderAiGeneratorDrawer(sec) {
    if (!ui.aiOpen || sec === 'chart') return '';
    var busy = TELC.isBusy('hoth-gen-ai');
    var btnLbl = busy ? '⏳ Designing…' : '✨ Generate Candidate';
    var controls = '';

    if (sec === 'liturgies') {
      controls = '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<select id="hoth-lit-target" class="sl">' +
          [['son12','👦 For Juandré (Pre-Teen)'],['son8','👦 For Divan (8y)'],['baby5m','👶 For Baby Daniel'],['all_boys','👨‍👦‍👦 All 3 Brothers Together']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.litTarget === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-lit-focus" type="text" value="' + esc(ui.litFocus) + '" placeholder="Optional theme (e.g., school nerves, hard day, courage)..." class="in" />' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="liturgies" class="bp">' + btnLbl + '</button>' +
      '</div>';
    } else if (sec === 'discipline') {
      var presets = [
        'Sibling argument & frustration over a game/toy',
        'Sharp / disrespectful reply when asked to help',
        'Pushback when screentime ends',
        'Hiding a mistake instead of telling the truth',
        'Bedtime stalling & rowdiness while baby sleeps'
      ];
      controls = '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2">' +
        '<select id="hoth-disc-target" class="sl">' +
          [['brothers','👦👦 Juandré & Divan'],['son12','👦 Juandré'],['son8','👦 Divan']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.discTarget === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-disc-scen" list="hoth-disc-list" type="text" value="' + esc(ui.discScenario) + '" placeholder="Describe the moment or struggle..." class="in sm:col-span-2" />' +
        '<datalist id="hoth-disc-list">' + presets.map(function (p) { return '<option value="' + esc(p) + '"></option>'; }).join('') + '</datalist>' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="discipline" class="bp">' + btnLbl + '</button>' +
      '</div>';
    } else if (sec === 'screentime') {
      controls = '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<select id="hoth-scr-target" class="sl">' +
          [['older_boys','👦👦 Juandré & Divan'],['son12','👦 Juandré (Pre-Teen)'],['parents','💍 Dad & Christelle Modeling'],['household','🏡 Whole Household of 5']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.scrTarget === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-scr-focus" type="text" value="' + esc(ui.scrFocus) + '" placeholder="Optional situation (e.g., YouTube, weekend gaming, dinner phones)..." class="in" />' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="screentime" class="bp">' + btnLbl + '</button>' +
      '</div>';
    } else if (sec === 'rhythms') {
      controls = '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<select id="hoth-rhy-focus" class="sl">' +
          [['work','⚒️ Side-by-Side Household Work'],['play','⚽ Unplugged Joyful Play'],['rest','🌿 Sunday Sabbath Rest'],['work_play_rest','⚒️⚽🌿 Integrated Weekly Rhythm']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.rhyFocus === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-rhy-note" type="text" value="' + esc(ui.rhyNote) + '" placeholder="Optional season/weather note (e.g., rainy Bremen Saturday)..." class="in" />' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="rhythms" class="bp">' + btnLbl + '</button>' +
      '</div>';
    } else {
      controls = '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<select id="hoth-meal-focus" class="sl">' +
          [['weekday_1815','🍽️ 18:15 Weekday Family Dinner'],['breakfast','☀️ Morning Breakfast Table'],['sunday_lunch','⛪ Sunday Lord\'s Day Lunch']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.mealFocus === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-meal-note" type="text" value="' + esc(ui.mealNote) + '" placeholder="Optional focus (e.g., gratitude, guests, fussy baby night)..." class="in" />' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="mealtimes" class="bp">' + btnLbl + '</button>' +
      '</div>';
    }

    return '<div class="cd !p-3 !border-indigo-300 bg-indigo-50/55 space-y-2 text-xs">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<span class="font-extrabold text-indigo-950">✨ AI Formation Architect — Generate &amp; Preview Before Saving</span>' +
        '<button type="button" data-act="hoth-tog-ai" class="bg sf-slim-toggle">&times; Close</button>' +
      '</div>' +
      controls +
    '</div>';
  }

  function renderOwnCustomDrawer(sec, secTitle) {
    if (!ui.ownOpen || sec === 'chart') return '';
    return '<div class="cd !p-3 !border-teal-300 bg-teal-50/65 space-y-2 text-xs">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<span class="font-extrabold text-teal-950">✍️ Write Custom ' + esc(secTitle) + '</span>' +
        '<button type="button" data-act="hoth-tog-own" class="bg sf-slim-toggle">&times; Close</button>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
        '<input id="hoth-own-title" type="text" value="' + esc(ui.ownTitle) + '" placeholder="Practice title..." class="in" />' +
        '<input id="hoth-own-scrip" type="text" value="' + esc(ui.ownScripture) + '" placeholder="Optional Scripture ref (e.g., Psalm 4:8)..." class="in" />' +
      '</div>' +
      '<textarea id="hoth-own-body" rows="3" placeholder="One line per step or dialogue turn (e.g., Dad: ... / Son: ...)..." class="ta">' + esc(ui.ownBody) + '</textarea>' +
      '<div class="flex justify-end gap-1.5">' +
        '<button type="button" data-act="hoth-tog-own" class="bg !py-1 !px-2.5">Cancel</button>' +
        '<button type="button" data-act="hoth-own-save" data-sec="' + esc(sec) + '" class="bp !py-1 !px-3.5">💾 Save to Playbook</button>' +
      '</div>' +
    '</div>';
  }

  function renderStagedCandidateCard(sec) {
    var cand = ui.stagedBySec[sec];
    if (!cand) return '';
    return '<div class="cd !p-3 bg-emerald-50/95 !border-2 !border-emerald-400 space-y-2 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-emerald-600 text-white">✨ AI CANDIDATE — CONFIRM OR DECLINE</span>' +
          '<strong class="text-slate-900">' + esc(cand.title) + '</strong>' +
        '</div>' +
        (cand.scripture ? '<span class="tg bg-amber-100 text-amber-950">📖 ' + esc(cand.scripture) + '</span>' : '') +
      '</div>' +
      '<div class="space-y-1 bg-white/90 rounded-xl p-2.5 border border-emerald-200">' +
        (cand.lines || []).map(function (ln) {
          return '<div class="text-slate-800 font-medium leading-relaxed">' + esc(ln) + '</div>';
        }).join('') +
      '</div>' +
      (cand.tip ? '<div class="text-[11px] text-emerald-950 font-semibold">💡 Dad Tip: ' + esc(cand.tip) + '</div>' : '') +
      '<div class="flex flex-wrap items-center gap-1.5 pt-1">' +
        '<button type="button" data-act="hoth-stage-confirm" data-sec="' + esc(sec) + '" class="bp !py-1 !px-3">✅ Confirm &amp; Save</button>' +
        '<button type="button" data-act="hoth-stage-reroll" data-sec="' + esc(sec) + '" class="ba !py-1 !px-3">' + (TELC.isBusy('hoth-gen-ai') ? '⏳ Re-Rolling…' : '🔄 Decline &amp; Try Another') + '</button>' +
        '<button type="button" data-act="hoth-stage-decline" data-sec="' + esc(sec) + '" class="bg !py-1 !px-2.5 !text-rose-700">✕ Decline</button>' +
      '</div>' +
    '</div>';
  }

  function buildRailItemsHtml(forSlideDrawer) {
    var byId = {};
    SECTIONS.forEach(function (s) { byId[s[0]] = s; });
    var out = '';
    RAIL_GROUPS.forEach(function (grp, gIdx) {
      if (gIdx > 0 && !forSlideDrawer) out += '<div class="v2381-rail-sep" aria-hidden="true"></div>';
      out += '<div class="v2381-grp-hdr">' + esc(grp[0]) + '</div>';
      grp[1].forEach(function (id) {
        var s = byId[id];
        if (!s) return;
        var isOn = (ui.activeSec === id);
        out += '<button type="button" data-act="hoth-sec" data-sec="' + esc(id) + '" data-tip="' + esc(s[3]) + '" aria-label="' + esc(s[3]) + '" class="v2381-mod-btn' + (isOn ? ' is-active' : '') + '">' +
          '<span class="v2381-mod-ico">' + esc(s[1]) + '</span>' +
          '<span class="v2381-mod-lbl truncate">' + esc(s[2]) + '</span>' +
        '</button>';
      });
    });
    return out;
  }

  function buildHothRailInnerHtml() {
    var st = TELC.state;
    if (isPhone()) {
      return '<button type="button" data-act="v239-hoth-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Section Titles">&raquo;</button>' +
        buildRailItemsHtml(false) +
        '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
        '<button type="button" data-act="v239-hoth-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Rail for Full-Width Screen">&laquo;</button>';
    }
    /* __V2391_HOTH_FAR_LEFT_GRID__ */
    var collapsed = (TELC.RailLayout ? TELC.RailLayout.resolve('hothDeskRailMode') : 'expanded') === 'collapsed';
    var autoHover = Boolean(st.hothRailAutoHover);
    return '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-1 border-b border-slate-200/80">' +
      '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">🕯️ Habits</span>' +
      '<div class="flex items-center gap-1 shrink-0">' +
        (collapsed
          ? '<button type="button" data-act="v239-hoth-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Mouse Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
          : '') +
        '<button type="button" data-act="v239-hoth-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open (228px)' : 'Collapse to Icon-Only Rail (54px)') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
      '</div>' +
    '</div>' +
    buildRailItemsHtml(false);
  }

  function buildPhoneSlideDrawerHtml() {
    if (!isPhone() || !ui.phoneDrawerOpen) return '';
    var phMode = TELC.state.phoneHothRailMode === 'hidden' ? 'hidden' : 'icons';
    return '<div class="v2381-ph-drawer-ov no-print" role="dialog" aria-modal="true" aria-label="Habits of the Household Sections">' +
      '<div class="v2381-ph-drawer-bg" data-act="v239-hoth-close-drawer"></div>' +
      '<aside class="v2381-ph-drawer-panel">' +
        '<div class="p-3 bg-slate-900 text-white flex items-center justify-between gap-2">' +
          '<span class="text-xs font-extrabold">🕯️ Habits of the Household</span>' +
          '<button type="button" data-act="v239-hoth-close-drawer" class="bg !bg-slate-800 !text-white !border-slate-700 !py-0.5 !px-2 !text-xs font-black">&times;</button>' +
        '</div>' +
        '<div class="flex-1 overflow-y-auto p-2.5 space-y-0.5">' +
          buildRailItemsHtml(true) +
        '</div>' +
        '<div class="p-2.5 border-t border-slate-200/80 flex items-center justify-between gap-1.5 text-[11px]">' +
          '<span class="font-bold text-slate-500">Sidebar:</span>' +
          '<div class="flex gap-1">' +
            '<button type="button" data-act="v239-hoth-phone-rail" data-mode="icons" class="' + (phMode === 'icons' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Dock Icons</button>' +
            '<button type="button" data-act="v239-hoth-phone-rail" data-mode="hidden" class="' + (phMode === 'hidden' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Full-Width</button>' +
          '</div>' +
        '</div>' +
      '</aside>' +
    '</div>';
  }

  function buildTopHeaderBarHtml() {
    var sec = ui.activeSec || 'liturgies';
    var secMeta = SECTIONS.filter(function (s) { return s[0] === sec; })[0] || SECTIONS[0];
    var ov = computeSharedOverlapSummary();
    var ph = isPhone();
    var phMode = TELC.state.phoneHothRailMode === 'hidden' ? 'hidden' : 'icons';

    if (ph) {
      var phLeft = phMode === 'hidden'
        ? '<button type="button" data-act="v239-hoth-open-drawer" class="bd sf-slim-act !px-2" title="Open Sections Drawer">☰ ' + esc(secMeta[1]) + '</button>' +
          '<button type="button" data-act="v239-hoth-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
        : '<button type="button" data-act="v239-hoth-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>';

      return '<div class="space-y-1.5 text-xs">' +
        '<div class="flex items-center justify-between gap-1.5">' +
          '<div class="flex items-center gap-1.5 min-w-0">' +
            phLeft +
            '<span class="font-extrabold text-slate-900 truncate">🕯️ ' + esc(secMeta[2]) + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            (sec !== 'chart'
              ? '<button type="button" data-act="hoth-tog-ai" class="' + (ui.aiOpen ? 'bp' : 'ba') + ' sf-slim-act !px-2">✨ AI</button>' +
                '<button type="button" data-act="hoth-tog-own" class="' + (ui.ownOpen ? 'bd' : 'bg') + ' sf-slim-act !px-2">✍️+</button>'
              : '') +
            '<button type="button" data-act="hoth-sec" data-sec="chart" class="tg bg-indigo-100 text-indigo-900 border border-indigo-200 cursor-pointer">📊 ~' + ov.overlapSummers + 'y</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    return '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
      '<div class="min-w-0">' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<h1 class="text-sm sm:text-base font-extrabold text-slate-900">🕯️ Habits of the Household — Faith &amp; Family Formation</h1>' +
          '<button type="button" data-act="hoth-sec" data-sec="chart" class="tg bg-indigo-100 text-indigo-900 border border-indigo-200 cursor-pointer hover:bg-indigo-200" title="Open Years Under Our Roof SVG Chart">📊 ~' + ov.overlapYears.toFixed(1) + ' shared summers together &rarr;</button>' +
        '</div>' +
        '<div class="text-[11px] text-slate-500 mt-0.5"><strong class="text-slate-800">' + esc(secMeta[3]) + ':</strong> ' + esc(secMeta[4]) + '</div>' +
      '</div>' +
      '<div class="flex flex-wrap items-center gap-1.5 shrink-0">' +
        (sec !== 'chart'
          ? '<button type="button" data-act="hoth-tog-ai" class="' + (ui.aiOpen ? 'bd' : 'bp') + ' sf-slim-act !px-3">' + (ui.aiOpen ? '▲ Hide AI' : '✨ AI Architect') + '</button>' +
            '<button type="button" data-act="hoth-tog-own" class="' + (ui.ownOpen ? 'bd' : 'bg') + ' sf-slim-act !px-2.5">✍️ + Add Own</button>'
          : '') +
        '<button type="button" data-act="nav" data-tab="faith" class="bg sf-slim-act !px-2.5 !border-amber-300 !text-amber-950">✝️ Faith</button>' +
        '<button type="button" data-act="nav" data-tab="family" class="bg sf-slim-act !px-2.5 !border-teal-300 !text-teal-950">👨‍👩‍👦‍👦 Family</button>' +
      '</div>' +
    '</div>';
  }

  function renderSectionStageHtml() {
    var sec = ui.activeSec || 'liturgies';
    if (sec === 'chart') {
      return renderSharedYearsChartSection();
    }
    var secMeta = SECTIONS.filter(function (s) { return s[0] === sec; })[0] || SECTIONS[0];
    var items = getItemsForSection(sec);
    var topDrawers =
      renderAiGeneratorDrawer(sec) +
      renderOwnCustomDrawer(sec, secMeta[2]) +
      renderStagedCandidateCard(sec);

    var body = '';
    if (sec === 'liturgies') body = renderLiturgiesSection(items);
    else if (sec === 'mealtimes') body = renderMealtimesSection(items);
    else if (sec === 'discipline') body = renderDisciplineSection(items);
    else if (sec === 'screentime') body = renderScreentimeSection(items);
    else body = renderRhythmsSection(items);

    return '<div class="space-y-3">' + topDrawers + body + '</div>';
  }

  function hideHothTooltip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  document.addEventListener('pointerover', function (ev) {
    if (isPhone()) return;
    var st = TELC.state;
    var effHothRail = TELC.RailLayout ? TELC.RailLayout.resolve('hothDeskRailMode') : 'expanded';
    if (!st || st.activeTab !== 'household' || effHothRail !== 'collapsed' || st.hothRailAutoHover) {
      return;
    }
    var btn = ev.target && ev.target.closest ? ev.target.closest('#hoth-subbar .v2381-mod-btn[data-tip]') : null;
    if (!btn) return;
    var tip = document.getElementById('v2381-rail-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v2381-rail-tip';
      tip.className = 'hidden no-print';
      document.body.appendChild(tip);
    }
    var rect = btn.getBoundingClientRect();
    tip.textContent = btn.getAttribute('data-tip') || '';
    tip.style.left = Math.round(rect.right + 10) + 'px';
    tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
    tip.classList.remove('hidden');
  });

  document.addEventListener('pointerout', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('#hoth-subbar .v2381-mod-btn[data-tip]') : null;
    if (btn) hideHothTooltip();
  });

  function renderHouseholdStageOnly() {
    hideHothTooltip();
    var ws = document.getElementById('hoth-workspace');
    var stg = document.getElementById('hoth-stage');
    if (!ws || !stg || !TELC.state || TELC.state.activeTab !== 'household') {
      TELC.renderMain();
      return;
    }
    var st = TELC.state;
    ws.setAttribute('data-desk-rail', TELC.RailLayout ? TELC.RailLayout.resolve('hothDeskRailMode') : 'expanded');
    ws.setAttribute('data-phone-rail', st.phoneHothRailMode === 'hidden' ? 'hidden' : 'icons');

    var bar = document.getElementById('hoth-subbar');
    if (bar) {
      bar.setAttribute('data-auto-hover', st.hothRailAutoHover ? '1' : '0');
      bar.innerHTML = buildHothRailInnerHtml();
    }
    var hdr = document.getElementById('v239-hoth-hdr');
    if (hdr) hdr.innerHTML = buildTopHeaderBarHtml();

    var drHost = document.getElementById('v239-hoth-drawer-host');
    if (drHost) drHost.innerHTML = buildPhoneSlideDrawerHtml();

    stg.innerHTML = renderSectionStageHtml();
  }

  TELC.views.household = function () {
    hideHothTooltip();
    if (!ui.userPickedSec) {
      ui.activeSec = detectSmartInitialSection();
    }
    var st = TELC.state;
    var deskAttr = TELC.RailLayout ? TELC.RailLayout.resolve('hothDeskRailMode') : 'expanded';
    var phAttr = st.phoneHothRailMode === 'hidden' ? 'hidden' : 'icons';

    return '<div id="v239-hoth-drawer-host">' + buildPhoneSlideDrawerHtml() + '</div>' +
      '<div id="hoth-workspace" data-desk-rail="' + deskAttr + '" data-phone-rail="' + phAttr + '">' +
        '<div id="v239-hoth-hdr" class="cd !py-2.5 !px-3.5 !border-amber-300 bg-gradient-to-r from-amber-50/75 via-white to-teal-50/45">' +
          buildTopHeaderBarHtml() +
        '</div>' +
        '<div id="hoth-rail-slot">' +
          '<nav id="hoth-subbar" data-auto-hover="' + (st.hothRailAutoHover ? '1' : '0') + '" aria-label="Habits of the Household Sections" class="cd !p-2 flex flex-col gap-1">' +
            buildHothRailInnerHtml() +
          '</nav>' +
        '</div>' +
        '<div id="hoth-stage" class="min-w-0">' + renderSectionStageHtml() + '</div>' +
      '</div>';
  };

  /* Keep Faith Tab Bridge Strip pointing cleanly to the new top-level `household` module */
  function renderFaithBridgeCard() {
    var ph = isPhone();
    return '<section class="cd !p-3 !border-teal-300 bg-gradient-to-r from-teal-50/70 via-white to-amber-50/50 flex flex-wrap items-center justify-between gap-2 text-xs mt-3">' +
      '<div class="min-w-0">' +
        '<span class="tg bg-teal-600 text-white mr-1.5">🕯️ HOUSEHOLD FORMATION</span>' +
        '<strong class="text-slate-900">Habits of the Household &amp; Shared-Years Chart</strong> ' +
        '<span class="hidden sm:inline text-slate-600">— Jump to Bedtime Liturgies, 18:15 Table, Discipline Coach, or Years Under Our Roof.</span>' +
      '</div>' +
      (ph
        ? '<select data-hoth-faith-jump="1" aria-label="Open Household Habit" class="sl v235-mob-sel w-full">' +
            '<option value="">🕯️ Open in Household Habits…</option>' +
            SECTIONS.map(function (s) { return '<option value="' + s[0] + '">' + esc(s[3]) + '</option>'; }).join('') +
          '</select>'
        : '<div class="flex flex-wrap gap-1">' +
            SECTIONS.map(function (s) {
              return '<button type="button" data-act="hoth-jump-bridge" data-hsec="' + s[0] + '" class="bg !py-1 !px-2.5 !text-[11px] font-bold">' + esc(s[3]) + '</button>';
            }).join('') +
          '</div>') +
    '</section>';
  }

  if (TELC.views && typeof TELC.views.faith === 'function' && !TELC.views.faith._v239HothBridge) {
    var prevFaithView = TELC.views.faith;
    var wrappedFaith = function () {
      var html = prevFaithView.apply(this, arguments);
      var wallIdx = html.indexOf('<section id="faith-sec-wall"');
      if (wallIdx !== -1) {
        return html.slice(0, wallIdx) + renderFaithBridgeCard() + html.slice(wallIdx);
      }
      return html + renderFaithBridgeCard();
    };
    wrappedFaith._v239HothBridge = true;
    TELC.views.faith = wrappedFaith;
  }

  function openSection(secKey) {
    if (secKey) {
      ui.activeSec = secKey;
      ui.userPickedSec = true;
    }
    ui.phoneDrawerOpen = false;
    TELC.state.lastPrimaryTab = 'household';
    TELC.state.activeTab = 'household';
    TELC.saveState();
    TELC.renderMain();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* Family Tab Clean-Up (`4A`): Family opens straight into Daily Family Cards with zero extra top sub-bar! */
  TELC.HabitsHousehold = {
    isDedicatedViewActive: function () { return false; },
    renderFamilyTopNav: function () { return ''; },
    renderActivePanel: renderSectionStageHtml,
    openSection: openSection
  };

  TELC.registerActions({
    'hoth-jump-bridge': function (el) {
      openSection((el && el.getAttribute('data-hsec')) || 'liturgies');
    },
    'hoth-sec': function (el) {
      syncGeneratorControlsFromDom();
      ui.activeSec = el.getAttribute('data-sec') || 'liturgies';
      ui.userPickedSec = true;
      ui.phoneDrawerOpen = false;
      ui.delAskId = '';
      renderHouseholdStageOnly();
    },
    'v239-hoth-desk-rail': function () {
      hideHothTooltip();
      if (TELC.RailLayout) TELC.RailLayout.toggle('hothDeskRailMode');
      else { TELC.state.hothRailCollapsed = (TELC.state.hothRailCollapsed === false); TELC.saveState(false, true); }
      renderHouseholdStageOnly();
    },
    'v239-hoth-autohover': function () {
      hideHothTooltip();
      TELC.state.hothRailAutoHover = !TELC.state.hothRailAutoHover;
      TELC.saveState(false, true);
      renderHouseholdStageOnly();
      TELC.showToast(
        TELC.state.hothRailAutoHover ? '⚡ Sidebar Auto-Hover: ON' : '💬 Sidebar Auto-Hover: OFF',
        TELC.state.hothRailAutoHover ? 'Hover the 54px icon rail to glide open full titles.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v239-hoth-open-drawer': function () {
      ui.phoneDrawerOpen = true;
      var drHost = document.getElementById('v239-hoth-drawer-host');
      if (drHost) drHost.innerHTML = buildPhoneSlideDrawerHtml();
      else renderHouseholdStageOnly();
    },
    'v239-hoth-close-drawer': function () {
      ui.phoneDrawerOpen = false;
      var drHost = document.getElementById('v239-hoth-drawer-host');
      if (drHost) drHost.innerHTML = '';
    },
    'v239-hoth-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      ui.phoneDrawerOpen = false;
      TELC.state.phoneHothRailMode = mode;
      TELC.saveState(false, true);
      renderHouseholdStageOnly();
    },
    'hoth-tog-ai': function () {
      ui.aiOpen = !ui.aiOpen;
      if (ui.aiOpen) ui.ownOpen = false;
      renderHouseholdStageOnly();
    },
    'hoth-tog-own': function () {
      ui.ownOpen = !ui.ownOpen;
      if (ui.ownOpen) ui.aiOpen = false;
      ui.ownTitle = ''; ui.ownScripture = ''; ui.ownBody = '';
      renderHouseholdStageOnly();
    },
    'hoth-lit-filt': function (el) {
      ui.litFilter = el.getAttribute('data-f') || 'all';
      renderHouseholdStageOnly();
    },
    'hoth-rhy-filt': function (el) {
      ui.rhyFilter = el.getAttribute('data-f') || 'all';
      renderHouseholdStageOnly();
    },
    'hoth-spin-spark': function () {
      ui.sparkIdx = (ui.sparkIdx + 1) % TABLE_SPARKS.length;
      renderHouseholdStageOnly();
    },
    'hoth-copy-spark': function () {
      var sp = TABLE_SPARKS[ui.sparkIdx % TABLE_SPARKS.length];
      TELC.copyTextSafe(sp);
      TELC.showToast('📋 Table Question Copied', sp, false);
    },
    'hoth-ai-gen': function (el) {
      generateSectionCandidate(el.getAttribute('data-sec') || ui.activeSec || 'liturgies');
    },
    'hoth-stage-confirm': function (el) {
      confirmStagedSectionItem(el.getAttribute('data-sec') || ui.activeSec);
    },
    'hoth-stage-reroll': function (el) {
      var sec = el.getAttribute('data-sec') || ui.activeSec;
      var cand = ui.stagedBySec[sec];
      if (cand) recordRejected(sec, cand.title, cand.lines);
      delete ui.stagedBySec[sec];
      generateSectionCandidate(sec);
    },
    'hoth-stage-decline': function (el) {
      var sec = el.getAttribute('data-sec') || ui.activeSec;
      var cand = ui.stagedBySec[sec];
      if (cand) recordRejected(sec, cand.title, cand.lines);
      delete ui.stagedBySec[sec];
      renderHouseholdStageOnly();
    },
    'hoth-own-save': function (el) {
      var sec = el.getAttribute('data-sec') || ui.activeSec || 'liturgies';
      var tIn = document.getElementById('hoth-own-title');
      var sIn = document.getElementById('hoth-own-scrip');
      var bIn = document.getElementById('hoth-own-body');
      var title = String((tIn && tIn.value) || '').trim();
      var scrip = String((sIn && sIn.value) || '').trim();
      var body = String((bIn && bIn.value) || '').trim();
      if (!title || !body) {
        TELC.showToast('Enter Title & Lines', 'Add a short title and at least one practice line.', false);
        return;
      }
      TELC.state.hothItems = Array.isArray(TELC.state.hothItems) ? TELC.state.hothItems : [];
      TELC.state.hothItems.unshift({
        id: 'hi_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        sec: sec,
        target: sec === 'liturgies' ? (ui.litFilter !== 'all' ? ui.litFilter : 'all_boys') : (sec === 'rhythms' && ui.rhyFilter !== 'all' ? ui.rhyFilter : 'household'),
        title: title,
        scripture: scrip,
        lines: body.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean),
        tip: '',
        src: 'user',
        updatedAt: Date.now(),
        deleted: false
      });
      ui.ownOpen = false; ui.ownTitle = ''; ui.ownScripture = ''; ui.ownBody = '';
      TELC.saveState(true);
      renderHouseholdStageOnly();
      TELC.showToast('✍️ Custom Habit Saved', 'Added to your household playbook.', false);
    },
    'hoth-copy-item': function (el) {
      var sec = el.getAttribute('data-sec') || ui.activeSec, id = el.getAttribute('data-id');
      var it = getItemsForSection(sec).filter(function (x) { return x.id === id; })[0];
      if (!it) return;
      TELC.copyTextSafe(it.title + (it.scripture ? ' (' + it.scripture + ')' : '') + '\n' + (it.lines || []).join('\n'));
      TELC.showToast('📋 Copied to Clipboard', it.title, false);
    },
    'hoth-push-family': function (el) {
      var sec = el.getAttribute('data-sec') || ui.activeSec, id = el.getAttribute('data-id');
      var it = getItemsForSection(sec).filter(function (x) { return x.id === id; })[0];
      if (!it) return;
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || { id: new Date().toISOString().slice(0, 10) };
      var mk = (it.target === 'son12' || it.target === 'son8' || it.target === 'baby5m') ? it.target : 'wife';
      var targets = (it.target === 'all_boys' || it.target === 'older_boys' || it.target === 'brothers')
        ? ['son12', 'son8']
        : (it.target === 'household' || it.target === 'weekday_1815' || it.target === 'sunday_lunch' || it.target === 'work_play_rest' || it.target === 'work' || it.target === 'play' || it.target === 'rest'
            ? ['wife', 'son12', 'son8']
            : [mk]);
      TELC.state.familyExtraTasks = TELC.state.familyExtraTasks || {};
      var dayMap = TELC.state.familyExtraTasks[d.id] = TELC.state.familyExtraTasks[d.id] || {};
      targets.forEach(function (k, idx) {
        dayMap[k] = dayMap[k] || [];
        dayMap[k].push({
          id: 'ft_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 99),
          text: '🕯️ ' + it.title,
          src: 'ai',
          updatedAt: Date.now()
        });
      });
      TELC.saveState(true);
      TELC.showToast('👨‍👩‍👦‍👦 Added to Today\'s Family Cards', it.title + ' slotted for today.', false);
    },
    'hoth-push-sched': function (el) {
      var sec = el.getAttribute('data-sec') || 'rhythms', id = el.getAttribute('data-id');
      var it = getItemsForSection(sec).filter(function (x) { return x.id === id; })[0];
      if (!it || !TELC.DaySolver || typeof TELC.DaySolver.addUserCard !== 'function') return;
      var d = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: new Date().toISOString().slice(0, 10) };
      TELC.DaySolver.addUserCard(d.id, {
        cardType: 'FLOATING', kind: 'task',
        title: '🕯️ ' + it.title,
        detail: (it.lines && it.lines[0]) || 'Habits of the Household Rhythm',
        dur: 25, priority: 5, pos: 'end'
      });
      TELC.saveState(true);
      TELC.showToast('📅 Scheduled on Daily Command', 'Added 25m block to ' + d.id + '.', false);
    },
    'hoth-del-ask': function (el) { ui.delAskId = el.getAttribute('data-id') || ''; renderHouseholdStageOnly(); },
    'hoth-del-no': function () { ui.delAskId = ''; renderHouseholdStageOnly(); },
    'hoth-del-yes': function (el) {
      var id = el.getAttribute('data-id');
      (TELC.state.hothItems || []).forEach(function (it) {
        if (it && it.id === id) { it.deleted = true; it.updatedAt = Date.now(); }
      });
      ui.delAskId = '';
      TELC.saveState(true);
      renderHouseholdStageOnly();
    },
    'hoth-chart-edit-tog': function () {
      ui.chartEditOpen = !ui.chartEditOpen;
      renderHouseholdStageOnly();
    },
    'hoth-chart-save': function () {
      var cfg = ensureChartCfg();
      var lEl = document.getElementById('hoth-chart-launch');
      if (lEl) cfg.launchAge = Math.max(16, Math.min(22, Number(lEl.value) || 18));
      cfg.kids.forEach(function (k, idx) {
        var nmEl = document.getElementById('hoth-kid-nm-' + idx);
        var dbEl = document.getElementById('hoth-kid-dob-' + idx);
        if (nmEl && nmEl.value.trim()) k.name = nmEl.value.trim();
        if (dbEl && /^\d{4}-\d{2}-\d{2}$/.test(dbEl.value)) k.dob = dbEl.value;
      });
      cfg.updatedAt = Date.now();
      ui.chartEditOpen = false;
      TELC.saveState(true);
      renderHouseholdStageOnly();
      TELC.showToast('📊 Shared-Years Chart Updated', 'Updated family timeline & summer horizon.', false);
    },
    'hoth-chart-note-ai': function () {
      if (TELC.isBusy('hoth-gen-ai')) return;
      var ov = computeSharedOverlapSummary();
      var summary = ov.stats.map(function (s) { return s.name + ' (' + s.ageLabel + ', ~' + s.remSummers + ' summers left at home)'; }).join('; ');
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        ui.stagedChartNote = 'With Juandré entering his final ~' + ov.overlapSummers + ' summers at home alongside Divan and baby Daniel, prioritize unhurried 1-on-1 eye-level conversations with Juandré while letting him co-lead brother traditions for his younger brothers.';
        renderHouseholdStageOnly();
        return;
      }
      var sys = 'Warm Christian fatherhood coach reflecting on Psalm 90:12 ("Teach us to number our days") for Hennie & Christelle in Bremen. Write a 2-to-3 sentence (<75 words, 100% original) seasonal stewardship reflection tailored to his sons\' exact ages and remaining summers under the same roof, naming 1 concrete habit to cherish right now.';
      TELC.callAI({
        taskId: 'hoth-gen-ai',
        temp: 0.7,
        maxTokens: 240,
        system: sys,
        prompt: 'Boys under our roof (Launch Age ' + ov.launchAge + '): ' + summary + (ui.stagedChartNote ? ' | Give a fresh angle different from: ' + ui.stagedChartNote : '')
      }, function (txt, err) {
        if (txt && !err) {
          ui.stagedChartNote = txt.trim();
          renderHouseholdStageOnly();
        } else {
          TELC.showToast('Chart AI Notice', err || 'Could not generate reflection.', false);
        }
      });
    },
    'hoth-chart-note-confirm': function () {
      if (!ui.stagedChartNote) return;
      var cfg = ensureChartCfg();
      cfg.seasonNote = ui.stagedChartNote;
      cfg.updatedAt = Date.now();
      ui.stagedChartNote = '';
      TELC.saveState(true);
      renderHouseholdStageOnly();
      TELC.showToast('📌 Season Focus Pinned', 'Saved below your Shared-Years Chart.', false);
    },
    'hoth-chart-note-decline': function () {
      ui.stagedChartNote = '';
      renderHouseholdStageOnly();
    },
    'hoth-chart-note-clear': function () {
      var cfg = ensureChartCfg();
      cfg.seasonNote = '';
      cfg.updatedAt = Date.now();
      TELC.saveState(true);
      renderHouseholdStageOnly();
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.hasAttribute('data-hoth-faith-jump')) {
      var sec = t.value;
      t.value = '';
      if (sec) openSection(sec);
    }
  });
})();
