/* =====================================================================
   MODULE 32 (Standfest v23.6): FAITH <-> FAMILY FORMATION BRIDGE
   - Custom Inline-SVG "Years Under the Same Roof" Shared-Years Age Chart
     (Juandré 10.01.2015 • Divan 10.08.2018 • Daniel 13.07.2026)
   - AI-Driven Formation Tools with Confirm / Decline Staging:
     1. Bedtime Liturgies   2. Discipline as Discipleship
     3. Screentime Rules    4. Work, Play & Rest Rhythms
     5. Meaningful 18:15 Family Mealtimes
   ===================================================================== */
/* __V236_MP4_HABITS_HOUSEHOLD__ */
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
    /* 2. Discipline as Discipleship */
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
    /* 3. Screentime Rules (Spiritual Formation Lens) */
    {
      id: 'hs_seed_1', sec: 'screentime', target: 'household',
      title: '18:15–20:30 Sanctuary Basket (Forming Presence Over Distraction)',
      scripture: 'Psalm 119:37 • Philippians 4:8',
      lines: [
        'Formation Lens: Screens don\'t just fill free minutes — they train what our hearts crave as "rest."',
        'Household Rule: All phones, tablets & TV stay docked away from 18:15 Dinner through 20:00 Family Devo and bedtime liturgies.',
        'Positive Replacement: Physical board games, Lego/Kapla, kitchen conversation, or reading aloud together.'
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
        'Household Rule: Screens happen only in shared family rooms (never bedrooms) and after real-world creation, movement, or responsibilities.',
        'Heart Check Question: "Did this game/video leave me more patient and grateful toward my brothers, or more irritable?"'
      ],
      tip: 'Give a calm 5-minute transition warning before screen end rather than an abrupt cutoff.',
      builtin: true, updatedAt: 1
    },
    /* 4. Biblical Rhythms of Work, Play & Rest */
    {
      id: 'hr_seed_1', sec: 'rhythms', target: 'work_play_rest',
      title: 'Saturday Morning 25m "Side-by-Side Work" -> Guilt-Free Adventure Play',
      scripture: 'Genesis 2:2–3 • Colossians 3:23',
      lines: [
        '⚒️ Work as Stewardship (25m): Dad, Juandré & Divan tackle one real household job side-by-side with upbeat music (tools, bikes, kitchen, yard).',
        '⚽ Play as Delight: Transition straight into wholehearted outdoor/board-game play where Dad is 100% present.',
        '🌿 Sunday Lord\'s Day Rest: Protect Sunday from catch-up pressure — worship, unhurried lunch, nap, and gratitude.'
      ],
      tip: 'Working WITH the boys builds brotherhood far better than assigning chores from across the room.',
      builtin: true, updatedAt: 1
    },
    /* 5. Meaningful Family Mealtimes */
    {
      id: 'hm_seed_1', sec: 'mealtimes', target: 'dinner_1815',
      title: 'The 90-Second "Candle + High / Low / Mercy" 18:15 Dinner Rhythm',
      scripture: 'Psalm 103:2 • Acts 2:46',
      lines: [
        '🕯️ 1. Visual Cue: Light one small table candle at 18:15 ("Christ\'s light & peace are at our table — even when baby Daniel fusses!").',
        '💬 2. Three-Beat Round: Each person shares 1 High, 1 Hard moment, and 1 small Mercy/Kindness spotted today.',
        '🙌 3. Short Blessing: Hold hands for a 20-second thank-you prayer before eating — short, warm, and consistent beats long and rare.'
      ],
      tip: 'Expect spills and baby interruptions with humor; faithfulness at the table is measured over years, not perfection tonight.',
      builtin: true, updatedAt: 1
    }
  ];

  TELC.registerDefaults({
    hothItems: [],
    hothSharedYearsCfg: DEFAULT_CHART_CFG,
    hothRejectedLog: []
  });

  /* Ephemeral UI state — never dirties Cloud Sync! */
  var ui = {
    famMode: 'daily',     /* 'daily' | 'habits' | 'chart' */
    activeSec: 'liturgies',
    chartEditOpen: false,
    stagedBySec: {},      /* { liturgies: {...}, discipline: {...}, ... } */
    stagedChartNote: '',
    /* Per-section AI prompt controls */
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
    ownOpenSec: '',
    ownTitle: '',
    ownBody: '',
    delAskId: ''
  };

  var SECTIONS = [
    ['liturgies',  '🌙 Bedtime Liturgies',          'Ground Juandré, Divan & Daniel nightly in God\'s unconditional love'],
    ['discipline', '🧭 Discipline as Discipleship', 'Pause & Shepherd framework turning correction into heart formation'],
    ['screentime', '📱 Screentime Formation',       'Technology rules shaped by spiritual formation & what we love'],
    ['rhythms',    '⚒️⚽🌿 Work, Play & Rest',      'Biblical household rhythms of shared work, joyful play & Sabbath rest'],
    ['mealtimes',  '🍽️ Meaningful 18:15 Meals',     'Simple, baby-realistic dinner table liturgies & conversation sparks'],
    ['chart',      '📊 Years Under Our Roof',       'Custom shared-years SVG chart for Juandré, Divan & Daniel']
  ];

  function isPhone() {
    return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
  }

  function ensureChartCfg() {
    var st = TELC.state;
    if (!st.hothSharedYearsCfg || !Array.isArray(st.hothSharedYearsCfg.kids) || st.hothSharedYearsCfg.kids.length < 3) {
      st.hothSharedYearsCfg = JSON.parse(JSON.stringify(DEFAULT_CHART_CFG));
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
     1. CUSTOM INLINE-SVG "YEARS UNDER THE SAME ROOF" AGE CHART (Q7)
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
    var ageLabel = monthsLived < 24
      ? (Math.max(0, monthsLived) + ' mos')
      : (livedYears.toFixed(1) + ' yrs');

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

  function renderSharedYearsChartPanel() {
    var cfg = ensureChartCfg();
    var launchAge = Math.max(16, Math.min(22, Number(cfg.launchAge) || 18));
    var nowDt = new Date();
    var stats = cfg.kids.map(function (k) { return computeKidStats(k, launchAge, nowDt); });

    /* Calculate "All 3 Brothers Under One Roof" shared overlap window (until earliest launch date) */
    var earliestLaunch = stats.reduce(function (minS, s) {
      return (!minS || s.launchDt.getTime() < minS.launchDt.getTime()) ? s : minS;
    }, null);
    var overlapYears = earliestLaunch ? Math.max(0, (earliestLaunch.launchDt.getTime() - nowDt.getTime()) / (365.2425 * 86400000)) : 0;
    var overlapSummers = Math.max(0, Math.round(overlapYears));

    /* Build crisp responsive Inline-SVG Chart (ViewBox 680 x 238) */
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
      /* Year segment ticks inside remaining bar for tactile "summers left" visualization */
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
          '<h3 class="text-sm sm:text-base font-extrabold text-slate-900 mt-1">Shared Childhood Horizon with Juandré, Divan &amp; Daniel (0 &rarr; Age ' + launchAge + ')</h3>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="hoth-chart-note-ai" class="bp !py-1.5 !px-3 !text-xs">' + (TELC.isBusy('hoth-gen-ai') ? '⏳ Reflecting…' : '✨ AI Season Focus') + '</button>' +
          '<button type="button" data-act="hoth-chart-edit-tog" class="bg !py-1.5 !px-2.5 !text-xs">⚙️ Edit Dates</button>' +
        '</div>' +
      '</div>' +
      editDrawer +
      svgHtml +
      '<div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">' +
        '<div class="p-2.5 rounded-xl bg-indigo-950 text-white md:col-span-2 flex flex-col justify-center">' +
          '<div class="text-[10px] font-extrabold uppercase text-amber-300">🏡 All 3 Brothers Together Under One Roof</div>' +
          '<div class="text-xs sm:text-sm font-extrabold mt-0.5">~' + overlapYears.toFixed(1) + ' shared years (~' + overlapSummers + ' summers) remain before ' + esc(earliestLaunch ? earliestLaunch.name : 'eldest') + ' turns ' + launchAge + ' (' + (earliestLaunch ? earliestLaunch.launchYear : '') + ').</div>' +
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
     2. AI GENERATOR + CONFIRM / DECLINE ENGINE FOR ALL 5 FORMATION SUITES
     ===================================================================== */
  function generateSectionCandidate(sec) {
    if (TELC.isBusy('hoth-gen-ai')) return;
    syncGeneratorControlsFromDom();
    var rej = ((TELC.state.hothRejectedLog) || []).filter(function (r) { return r.sec === sec; }).slice(0, 8);
    var existing = getItemsForSection(sec).slice(0, 8).map(function (it) { return it.title; });
    var avoidStr = existing.concat(rej.map(function (r) { return r.summary; })).join(' | ');

    var specMap = {
      liturgies: {
        target: ui.litTarget,
        roleDesc: 'Create 1 original, warm 3-line call-and-response Christian bedtime liturgy & blessing (Dad + child response + final spoken blessing) grounding ' +
          (ui.litTarget === 'son12' ? 'Juandré (12-year-old eldest son) in identity in Christ, grace over performance, and courage'
            : ui.litTarget === 'son8' ? 'Divan (8-year-old middle son) in God\'s shepherd protection, joy, and belonging'
            : ui.litTarget === 'baby5m' ? 'Daniel (5-month-old baby boy) in a short whispered Scripture blessing over his crib'
            : 'all three brothers (Juandré 12y, Divan 8y, Daniel 5m) together at bedtime') +
          (ui.litFocus ? (' with special focus on: ' + ui.litFocus) : '') + '.'
      },
      discipline: {
        target: ui.discTarget,
        roleDesc: 'Design a calm, gospel-centered 4-step "Discipline as Discipleship" shepherding response for a Christian dad addressing: "' + (ui.discScenario || 'sibling frustration') + '" (' +
          (ui.discTarget === 'son12' ? 'Juandré, 12y pre-teen' : ui.discTarget === 'son8' ? 'Divan, 8y son' : 'brothers together') +
          '). Include 4 numbered lines: 1. Dad\'s Heart & Tone Check, 2. Heart-Uncovering Question, 3. Calm Restorative Consequence, 4. Gospel Forgiveness & Reconnection.'
      },
      screentime: {
        target: ui.scrTarget,
        roleDesc: 'Design 1 practical household technology/screentime rule framed strictly through spiritual formation ("What is this habit training our hearts to love?" rather than legalism) for ' +
          (ui.scrTarget === 'parents' ? 'Dad & Mom modeling phone freedom at home' : ui.scrTarget === 'son12' ? 'Juandré (12y pre-teen)' : ui.scrTarget === 'older_boys' ? 'Juandré (12y) & Divan (8y)' : 'our whole household of 5') +
          (ui.scrFocus ? (' addressing: ' + ui.scrFocus) : '') + '. Give 3 clear lines: Formation Why, Concrete Household Rule, and Joyful Real-World Replacement.'
      },
      rhythms: {
        target: ui.rhyFocus,
        roleDesc: 'Design 1 concrete weekly family practice introducing our sons (Juandré 12y, Divan 8y, and baby Daniel 5m alongside Mom & Dad) to biblical rhythms of ' +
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
          ' that works joyfully with Juandré (12y), Divan (8y), and 5-month-old baby Daniel' +
          (ui.mealNote ? (' (' + ui.mealNote + ')') : '') + '. Provide 3 crisp lines (Opening Cue, Engaging Table Prompt/Action, Short Closing Blessing).'
      }
    };

    var spec = specMap[sec] || specMap.liturgies;

    /* Offline fallback candidate if no personal API key is configured */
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
      TELC.renderMain();
      return;
    }

    var sys = 'You are a wise, warm Christian family formation pastor (inspired by historic household liturgies and spiritual formation, using 100% original wording — NEVER quote copyrighted books). ' +
      'Household: 42yo dad & wife in Bremen with 3 sons: Juandré (12y), Divan (8y), and Daniel (5m baby). ' +
      spec.roleDesc + ' ' +
      'Return ONLY valid JSON: {"title":"Concise Practice Title","scripture":"1-2 ESV Scripture refs","lines":["Line 1","Line 2","Line 3"],"tip":"1-sentence practical dad tip"}.';

    TELC.callAI({
      taskId: 'hoth-gen-ai',
      expectJson: true,
      temp: 0.72,
      maxTokens: 700,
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
        TELC.renderMain();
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
    TELC.saveState(true);
    TELC.renderMain();
    TELC.showToast('✅ Saved to Household Playbook!', cand.title + ' is now part of your household habits.', false);
  }

  /* =====================================================================
     3. SECTION RENDERERS (PHONE NATIVE <SELECT> + DESKTOP TABS)
     ===================================================================== */
  function renderControlsForSection(sec) {
    var busy = TELC.isBusy('hoth-gen-ai');
    var btnLbl = busy ? '⏳ Generating Idea…' : '✨ AI Generate Idea';
    if (sec === 'liturgies') {
      return '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<select id="hoth-lit-target" class="sl">' +
          [['son12','👦 For Juandré (12y)'],['son8','👦 For Divan (8y)'],['baby5m','👶 For Baby Daniel (5m)'],['all_boys','👨‍👦‍👦 All 3 Brothers Together']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.litTarget === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-lit-focus" type="text" value="' + esc(ui.litFocus) + '" placeholder="Optional theme (e.g., exam/school nerves, bad day, gratitude)..." class="in" />' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="liturgies" class="bp">' + btnLbl + '</button>' +
      '</div>';
    }
    if (sec === 'discipline') {
      var presets = [
        'Sibling argument & frustration over a game/toy',
        'Sharp / disrespectful reply when asked to help',
        'Pushback when screentime ends',
        'Hiding a mistake instead of telling the truth',
        'Bedtime stalling & rowdiness while baby sleeps'
      ];
      return '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2">' +
        '<select id="hoth-disc-target" class="sl">' +
          [['brothers','👦👦 Juandré & Divan'],['son12','👦 Juandré (12y)'],['son8','👦 Divan (8y)']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.discTarget === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-disc-scen" list="hoth-disc-list" type="text" value="' + esc(ui.discScenario) + '" placeholder="Describe the moment or struggle..." class="in sm:col-span-2" />' +
        '<datalist id="hoth-disc-list">' + presets.map(function (p) { return '<option value="' + esc(p) + '"></option>'; }).join('') + '</datalist>' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="discipline" class="bp">' + btnLbl + '</button>' +
      '</div>';
    }
    if (sec === 'screentime') {
      return '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<select id="hoth-scr-target" class="sl">' +
          [['older_boys','👦👦 Juandré (12y) & Divan (8y)'],['son12','👦 Juandré (12y Pre-Teen)'],['parents','💍 Dad & Mom Phone Modeling'],['household','🏡 Whole Household of 5']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.scrTarget === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-scr-focus" type="text" value="' + esc(ui.scrFocus) + '" placeholder="Optional situation (e.g., YouTube, weekend gaming, dinner phones)..." class="in" />' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="screentime" class="bp">' + btnLbl + '</button>' +
      '</div>';
    }
    if (sec === 'rhythms') {
      return '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<select id="hoth-rhy-focus" class="sl">' +
          [['work_play_rest','⚒️⚽🌿 Balanced Work • Play • Rest'],['work','⚒️ Side-by-Side Household Work'],['play','⚽ Unplugged Joyful Play'],['rest','🌿 Sunday Sabbath Rest']].map(function (o) {
            return '<option value="' + o[0] + '" ' + (ui.rhyFocus === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
          }).join('') +
        '</select>' +
        '<input id="hoth-rhy-note" type="text" value="' + esc(ui.rhyNote) + '" placeholder="Optional season/weather note (e.g., winter Saturday indoors)..." class="in" />' +
        '<button type="button" data-act="hoth-ai-gen" data-sec="rhythms" class="bp">' + btnLbl + '</button>' +
      '</div>';
    }
    return '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      '<select id="hoth-meal-focus" class="sl">' +
        [['weekday_1815','🍽️ 18:15 Weekday Family Dinner'],['breakfast','☀️ Morning Breakfast Table'],['sunday_lunch','⛪ Sunday Lord\'s Day Lunch']].map(function (o) {
          return '<option value="' + o[0] + '" ' + (ui.mealFocus === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
        }).join('') +
      '</select>' +
      '<input id="hoth-meal-note" type="text" value="' + esc(ui.mealNote) + '" placeholder="Optional focus (e.g., gratitude, guests, tired baby evening)..." class="in" />' +
      '<button type="button" data-act="hoth-ai-gen" data-sec="mealtimes" class="bp">' + btnLbl + '</button>' +
    '</div>';
  }

  function renderStagedCandidateCard(sec) {
    var cand = ui.stagedBySec[sec];
    if (!cand) return '';
    return '<div class="p-3 rounded-xl bg-emerald-50/95 border-2 border-emerald-400 space-y-2 text-xs">' +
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

  function renderActivePanel(d) {
    if (ui.famMode === 'chart' || (ui.famMode === 'habits' && ui.activeSec === 'chart')) {
      return renderSharedYearsChartPanel();
    }
    var sec = ui.activeSec || 'liturgies';
    var secMeta = SECTIONS.filter(function (s) { return s[0] === sec; })[0] || SECTIONS[0];
    var items = getItemsForSection(sec);
    var ph = isPhone();

    var secSwitcher = ph
      ? '<select data-hoth-sec-sel="1" aria-label="Select Household Habit Section" class="sl v235-mob-sel w-full">' +
          SECTIONS.map(function (s) { return '<option value="' + s[0] + '" ' + (sec === s[0] ? 'selected' : '') + '>' + esc(s[1]) + '</option>'; }).join('') +
        '</select>'
      : '<div class="flex flex-wrap gap-1.5">' +
          SECTIONS.map(function (s) {
            return '<button type="button" data-act="hoth-sec" data-sec="' + s[0] + '" class="' + (sec === s[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-xs">' + esc(s[1]) + '</button>';
          }).join('') +
        '</div>';

    var ownDrawer = (ui.ownOpenSec !== sec) ? '' :
      '<div class="p-2.5 rounded-xl bg-teal-50/80 border border-teal-300 space-y-2 text-xs">' +
        '<div class="font-extrabold text-teal-950">✍️ Write Custom ' + esc(secMeta[1]) + '</div>' +
        '<input id="hoth-own-title" type="text" value="' + esc(ui.ownTitle) + '" placeholder="Short title..." class="in" />' +
        '<textarea id="hoth-own-body" rows="3" placeholder="Write lines (one line per step or call-and-response)..." class="ta">' + esc(ui.ownBody) + '</textarea>' +
        '<div class="flex justify-end gap-1.5">' +
          '<button type="button" data-act="hoth-own-tog" data-sec="" class="bg !py-1 !px-2.5">Cancel</button>' +
          '<button type="button" data-act="hoth-own-save" data-sec="' + esc(sec) + '" class="bp !py-1 !px-3">💾 Save</button>' +
        '</div>' +
      '</div>';

    var cardsHtml = items.map(function (it) {
      var askDel = (!it.builtin && ui.delAskId === it.id);
      return '<div class="cd space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-start justify-between gap-1.5">' +
          '<div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="text-xs sm:text-sm font-extrabold text-slate-900">' + esc(it.title) + '</span>' +
              (it.src === 'ai' ? '<span class="tg bg-indigo-100 text-indigo-800">✨ Confirmed AI</span>' : (!it.builtin ? '<span class="tg bg-teal-100 text-teal-900">✍️ Custom</span>' : '<span class="tg bg-slate-100 text-slate-700">🕯️ Core Guide</span>')) +
            '</div>' +
            (it.scripture ? '<div class="text-[11px] font-bold text-amber-800 mt-0.5">📖 ' + esc(it.scripture) + '</div>' : '') +
          '</div>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            '<button type="button" data-act="hoth-push-family" data-id="' + esc(it.id) + '" data-sec="' + esc(sec) + '" class="bg !py-0.5 !px-2 !text-[11px] !border-teal-300 !text-teal-900" title="Add to today\'s Family checklist">+ Today</button>' +
            (sec === 'rhythms' ? '<button type="button" data-act="hoth-push-sched" data-id="' + esc(it.id) + '" data-sec="' + esc(sec) + '" class="bg !py-0.5 !px-2 !text-[11px] !border-indigo-300 !text-indigo-900" title="Block 25m on Daily Command">+ Schedule</button>' : '') +
            '<button type="button" data-act="hoth-copy-item" data-id="' + esc(it.id) + '" data-sec="' + esc(sec) + '" class="bg !py-0.5 !px-2 !text-[11px]">📋</button>' +
            (!it.builtin ? (askDel
              ? '<button type="button" data-act="hoth-del-yes" data-id="' + esc(it.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Del</button><button type="button" data-act="hoth-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button>'
              : '<button type="button" data-act="hoth-del-ask" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px] !text-rose-700">🗑️</button>') : '') +
          '</div>' +
        '</div>' +
        '<div class="sc !bg-slate-50/90 space-y-1.5">' +
          (it.lines || []).map(function (ln) {
            return '<div class="leading-relaxed font-medium text-slate-800">' + esc(ln) + '</div>';
          }).join('') +
        '</div>' +
        (it.tip ? '<div class="text-[11px] text-teal-950 bg-teal-50/70 rounded-lg px-2.5 py-1.5"><strong>💡 Practice Tip:</strong> ' + esc(it.tip) + '</div>' : '') +
      '</div>';
    }).join('');

    return '<div class="space-y-3">' +
      '<div class="cd !border-amber-300 bg-gradient-to-br from-amber-50/75 via-white to-teal-50/40 space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div>' +
            '<span class="tg bg-amber-200 text-amber-950">🕯️ HABITS OF THE HOUSEHOLD — FAITH &amp; FAMILY FORMATION</span>' +
            '<h2 class="text-base font-extrabold text-slate-900 mt-1">' + esc(secMeta[1]) + '</h2>' +
            '<p class="text-[11px] text-slate-600">' + esc(secMeta[2]) + ' &bull; Generate AI ideas and Confirm or Decline before saving.</p>' +
          '</div>' +
          '<button type="button" data-act="hoth-own-tog" data-sec="' + esc(ui.ownOpenSec === sec ? '' : sec) + '" class="bg !py-1 !px-2.5 !text-[11px]">✍️ + Write Own</button>' +
        '</div>' +
        secSwitcher +
        '<div class="pt-1 border-t border-amber-200/70">' + renderControlsForSection(sec) + '</div>' +
        ownDrawer +
        renderStagedCandidateCard(sec) +
      '</div>' +
      '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' + cardsHtml + '</div>' +
    '</div>';
  }

  function renderFamilyTopNav() {
    var ph = isPhone();
    var modes = [
      ['daily',  '👨‍👩‍👦‍👦 Daily Family Cards'],
      ['habits', '🕯️ Habits of the Household'],
      ['chart',  '📊 Years Under Our Roof']
    ];
    return '<div class="cd !p-2 !border-teal-300 bg-white flex items-center justify-between gap-2 text-xs">' +
      (ph
        ? '<select data-hoth-fammode-sel="1" aria-label="Select Family View" class="sl v235-mob-sel flex-1 min-w-0">' +
            modes.map(function (m) { return '<option value="' + m[0] + '" ' + (ui.famMode === m[0] ? 'selected' : '') + '>' + esc(m[1]) + '</option>'; }).join('') +
          '</select>'
        : '<div class="flex flex-wrap items-center gap-1.5">' +
            modes.map(function (m) {
              return '<button type="button" data-act="hoth-fammode" data-m="' + m[0] + '" class="' + (ui.famMode === m[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3">' + esc(m[1]) + '</button>';
            }).join('') +
          '</div>') +
      '<button type="button" data-act="nav" data-tab="faith" class="bg !py-1.5 !px-2.5 !text-[11px] !border-amber-300 !text-amber-950 shrink-0">✝️ Faith &rarr;</button>' +
    '</div>';
  }

  function renderFaithBridgeCard() {
    var ph = isPhone();
    return '<section class="cd !p-3 !border-teal-300 bg-gradient-to-r from-teal-50/70 via-white to-amber-50/50 flex flex-wrap items-center justify-between gap-2 text-xs mt-3">' +
      '<div class="min-w-0">' +
        '<span class="tg bg-teal-600 text-white mr-1.5">🕯️ FAITH &harr; FAMILY BRIDGE</span>' +
        '<strong class="text-slate-900">Habits of the Household &amp; Shared-Years Chart</strong> ' +
        '<span class="hidden sm:inline text-slate-600">— Bedtime Liturgies, Discipline as Discipleship, Screen Formation, Rhythms &amp; 18:15 Table.</span>' +
      '</div>' +
      (ph
        ? '<select data-hoth-faith-jump="1" aria-label="Open Household Habit from Faith" class="sl v235-mob-sel w-full">' +
            '<option value="">🕯️ Open a Household Formation Tool…</option>' +
            SECTIONS.map(function (s) { return '<option value="' + s[0] + '">' + esc(s[1]) + '</option>'; }).join('') +
          '</select>'
        : '<div class="flex flex-wrap gap-1">' +
            SECTIONS.map(function (s) {
              return '<button type="button" data-act="hoth-jump-bridge" data-hsec="' + s[0] + '" class="bg !py-1 !px-2.5 !text-[11px] font-bold">' + esc(s[1]) + '</button>';
            }).join('') +
          '</div>') +
    '</section>';
  }

  /* Mount Faith <-> Family Bridge Strip inside Faith Tab non-destructively */
  if (TELC.views && typeof TELC.views.faith === 'function' && !TELC.views.faith._v236HothBridge) {
    var prevFaithView32 = TELC.views.faith;
    var wrappedFaith32 = function () {
      var html = prevFaithView32.apply(this, arguments);
      var wallIdx = html.indexOf('<section id="faith-sec-wall"');
      if (wallIdx !== -1) {
        return html.slice(0, wallIdx) + renderFaithBridgeCard() + html.slice(wallIdx);
      }
      return html + renderFaithBridgeCard();
    };
    wrappedFaith32._v236HothBridge = true;
    TELC.views.faith = wrappedFaith32;
  }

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

  function openSection(secKey) {
    if (secKey === 'chart') {
      ui.famMode = 'chart';
    } else {
      ui.famMode = 'habits';
      if (secKey) ui.activeSec = secKey;
    }
    TELC.state.lastPrimaryTab = 'family';
    TELC.state.activeTab = 'family';
    TELC.saveState();
    TELC.renderMain();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  TELC.HabitsHousehold = {
    isDedicatedViewActive: function () { return ui.famMode === 'habits' || ui.famMode === 'chart'; },
    renderFamilyTopNav: renderFamilyTopNav,
    renderActivePanel: renderActivePanel,
    openSection: openSection
  };

  TELC.registerActions({
    'hoth-fammode': function (el) {
      ui.famMode = el.getAttribute('data-m') || 'daily';
      TELC.renderMain();
    },
    'hoth-sec': function (el) {
      syncGeneratorControlsFromDom();
      var sc = el.getAttribute('data-sec') || 'liturgies';
      if (sc === 'chart') ui.famMode = 'chart';
      else { ui.famMode = 'habits'; ui.activeSec = sc; }
      TELC.renderMain();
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
      TELC.renderMain();
    },
    'hoth-own-tog': function (el) {
      ui.ownOpenSec = el.getAttribute('data-sec') || '';
      ui.ownTitle = ''; ui.ownBody = '';
      TELC.renderMain();
    },
    'hoth-own-save': function (el) {
      var sec = el.getAttribute('data-sec') || ui.activeSec || 'liturgies';
      var tIn = document.getElementById('hoth-own-title'), bIn = document.getElementById('hoth-own-body');
      var title = String((tIn && tIn.value) || '').trim();
      var body = String((bIn && bIn.value) || '').trim();
      if (!title || !body) {
        TELC.showToast('Enter Title & Lines', 'Add a short title and at least one practice line.', false);
        return;
      }
      TELC.state.hothItems = Array.isArray(TELC.state.hothItems) ? TELC.state.hothItems : [];
      TELC.state.hothItems.unshift({
        id: 'hi_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        sec: sec, target: 'household', title: title, scripture: '',
        lines: body.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean),
        tip: '', src: 'user', updatedAt: Date.now(), deleted: false
      });
      ui.ownOpenSec = ''; ui.ownTitle = ''; ui.ownBody = '';
      TELC.saveState(true);
      TELC.renderMain();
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
        : (it.target === 'household' || it.target === 'dinner_1815' || it.target === 'work_play_rest' ? ['wife', 'son12', 'son8'] : [mk]);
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
    'hoth-del-ask': function (el) { ui.delAskId = el.getAttribute('data-id') || ''; TELC.renderMain(); },
    'hoth-del-no': function () { ui.delAskId = ''; TELC.renderMain(); },
    'hoth-del-yes': function (el) {
      var id = el.getAttribute('data-id');
      (TELC.state.hothItems || []).forEach(function (it) {
        if (it && it.id === id) { it.deleted = true; it.updatedAt = Date.now(); }
      });
      ui.delAskId = '';
      TELC.saveState(true);
      TELC.renderMain();
    },
    'hoth-chart-edit-tog': function () {
      ui.chartEditOpen = !ui.chartEditOpen;
      TELC.renderMain();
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
      TELC.renderMain();
      TELC.showToast('📊 Shared-Years Chart Updated', 'Updated family timeline & summer horizon.', false);
    },
    'hoth-chart-note-ai': function () {
      if (TELC.isBusy('hoth-gen-ai')) return;
      var cfg = ensureChartCfg(), nowDt = new Date();
      var stats = cfg.kids.map(function (k) { return computeKidStats(k, cfg.launchAge || 18, nowDt); });
      var summary = stats.map(function (s) { return s.name + ' (' + s.ageLabel + ', ~' + s.remSummers + ' summers left at home)'; }).join('; ');
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        ui.stagedChartNote = 'With Juandré entering his final ~6 summers at home alongside Divan (8y) and baby Daniel, prioritize unhurried 1-on-1 eye-level conversations with Juandré while letting him co-lead brother traditions for his younger brothers.';
        TELC.renderMain();
        return;
      }
      var sys = 'Warm Christian fatherhood coach reflecting on Psalm 90:12 ("Teach us to number our days") for a 42yo dad & wife in Bremen. Write a 2-to-3 sentence (<75 words, 100% original) seasonal stewardship reflection tailored to his sons\' exact ages and remaining summers under the same roof, naming 1 concrete habit to cherish right now.';
      TELC.callAI({
        taskId: 'hoth-gen-ai',
        temp: 0.7,
        maxTokens: 240,
        system: sys,
        prompt: 'Boys under our roof (Launch Age ' + (cfg.launchAge || 18) + '): ' + summary + (ui.stagedChartNote ? ' | Give a fresh angle different from: ' + ui.stagedChartNote : '')
      }, function (txt, err) {
        if (txt && !err) {
          ui.stagedChartNote = txt.trim();
          TELC.renderMain();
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
      TELC.renderMain();
      TELC.showToast('📌 Season Focus Pinned', 'Saved below your Shared-Years Chart.', false);
    },
    'hoth-chart-note-decline': function () {
      ui.stagedChartNote = '';
      TELC.renderMain();
    },
    'hoth-chart-note-clear': function () {
      var cfg = ensureChartCfg();
      cfg.seasonNote = '';
      cfg.updatedAt = Date.now();
      TELC.saveState(true);
      TELC.renderMain();
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-hoth-fammode-sel')) {
      ui.famMode = t.value || 'daily';
      TELC.renderMain();
    } else if (t.hasAttribute('data-hoth-sec-sel')) {
      var v = t.value || 'liturgies';
      if (v === 'chart') ui.famMode = 'chart';
      else { ui.famMode = 'habits'; ui.activeSec = v; }
      TELC.renderMain();
    } else if (t.hasAttribute('data-hoth-faith-jump')) {
      var sec = t.value;
      t.value = '';
      if (sec) openSection(sec);
    }
  });
})();
