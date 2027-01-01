/* ============================================================================
   STANDFEST v24.9.0 — MODULE 63: ON-DEMAND EXERCISE LONGEVITY VIEW &
   TIME-AWARE FAMILY ACTIVITY STUDIO (`[LAZY]` via `life_extensions`)
   - Extracted cleanly from `03-command-and-shell.js` (-115 KB off cold boot!)
   - Preserves 100% of `03d` Life Sidebars, `26-` Date Bar & `34-` Birthdays
   Strict-CSP Compliant • Zero Inline Handlers • Zero Data Loss
   ============================================================================ */
/* __V2490_MP2_LAZY_FAMILY_AND_EXERCISE_VIEWS__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2490LazyFamilyExerciseLoaded) return;
  TELC._v2490LazyFamilyExerciseLoaded = true;

  var B = TELC._shellBridge || {};
  var K = B.K || TELC.kit;
  var esc = B.esc || (K && K.esc);
  var fmtBold = B.fmtBold || (K && K.fmtBold);
  var DE = B.DE || TELC.DrillEngine;
  var CORE = B.CORE || TELC._coreRef;
  var PRESETS = B.PRESETS || TELC.PRESETS_V221 || {};
  var v235CmdUi = B.v235CmdUi || { famToolsOpen: false };
  var isPhoneView = B.isPhoneView || function () {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  };
  var curDay = B.curDay || TELC.getCurrentDayObj;
  var dayCfg = B.dayCfg || TELC.getDayConfig;
  var hm2m = B.hm2m;
  var m2hm = B.m2hm;
  var fmtSec = B.fmtSec;
  var getTodayId = B.getTodayId;
  var getNowMin = B.getNowMin;
  var buildSchedule = B.buildSchedule;
  var renderTimerBanner = B.renderTimerBanner || function () { return ''; };
  var EX_MODES = B.EX_MODES || [];
  var exLog = B.exLog;
  var DEF_HOME_LOC = B.DEF_HOME_LOC;
  var WX_LS_KEY = B.WX_LS_KEY || 'telc_local_weather_v1';
  var RAD_LABELS = B.RAD_LABELS || {};
  var wmoDesc = B.wmoDesc;
  var getHomeLoc = B.getHomeLoc;
  var getAreaLabel = B.getAreaLabel;
  var readWxCache = B.readWxCache;
  var fetchLiveWeather = B.fetchLiveWeather;
  var getWeatherSnap = B.getWeatherSnap;
  var getBoardGames = B.getBoardGames;
  var pickRandomBoardGame = B.pickRandomBoardGame;
  var comboSig = B.comboSig;
  var getActiveFavorites = B.getActiveFavorites;

  TELC._implViews = TELC._implViews || {};
  TELC._implViews.exercise = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d), lg = exLog(d, cfg), done = !!((st.dayHabits[d.id] && st.dayHabits[d.id].fitness) || lg.logged);
      var totW = 0, totReps = 0;
      Object.keys(Object.assign({}, st.dayHabits||{}, st.exerciseLogs||{})).forEach(function (k) {
        var l = st.exerciseLogs && st.exerciseLogs[k];
        if ((st.dayHabits && st.dayHabits[k] && st.dayHabits[k].fitness) || (l && l.logged)) totW++;
        if (l) totReps += (Number(l.pullups)||0)+(Number(l.dips)||0)+(Number(l.pushups)||0)+(Number(l.core)||0);
      });
      var mObj = EX_MODES.filter(function (m) { return m[0] === (cfg.exerciseMode||lg.mode); })[0] || EX_MODES[0];
      var defAdv = d.idx === 25 ? '🌿 Taper Friday: 25m easy outdoor walk + gentle mobility only so your nervous system stays fresh for exam morning!' : Number(lg.sleep) <= 2 ? '🌙 Low-Sleep Fatherhood Reset: Keep heart rate in easy Zone 1–2 for 20–25m; leave 3 reps in reserve on Power Tower.' : '⚡ High-Readiness Session: 4 crisp Power Tower rounds + 20m Zone 2 Crosstrainer flush for peak BDNF brain oxygenation!';
      return renderTimerBanner() +
        '<section class="cd space-y-3"><div class="flex flex-wrap justify-between items-start gap-2"><div><span class="tg bg-rose-100 text-rose-900">💪 42yo Dad Longevity • ' + totW + ' Workouts • ' + totReps + ' Total Reps</span><h2 class="text-lg font-extrabold mt-1">' + esc(mObj[0]) + ' (' + lg.min + 'm)</h2><p class="text-xs text-slate-600">' + esc(mObj[3]) + '</p></div>' +
          '<div class="flex gap-2"><button type="button" data-act="start-timer" data-dur="' + lg.min + '" data-lbl="' + esc(mObj[0]) + '" class="bp">▶ ' + lg.min + 'm Timer</button><button type="button" data-act="ex-done" class="' + (done ? 'bp !bg-emerald-600' : 'bg') + '">' + (done ? '✓ Logged' : '✓ Log Workout') + '</button></div></div>' +
          (isPhoneView()
            ? '<select data-v235-ex-mode="1" aria-label="Select Workout Mode" class="sl v235-mob-sel w-full">' +
                EX_MODES.map(function (m) {
                  return '<option value="' + esc(m[0]) + '" data-min="' + m[1] + '" ' + (m[0] === mObj[0] ? 'selected' : '') + '>💪 ' + esc(m[0] + ' (' + m[1] + 'm • ' + m[2] + ')') + '</option>';
                }).join('') +
              '</select>'
            : '<div class="grid grid-cols-1 sm:grid-cols-4 gap-2">' + EX_MODES.map(function (m) { var on = m[0] === mObj[0]; return '<button type="button" data-act="ex-mode" data-mode="' + esc(m[0]) + '" data-min="' + m[1] + '" class="p-2.5 rounded-xl border text-left ' + (on ? 'border-rose-600 bg-rose-50' : 'bg-white border-slate-200') + '"><div class="text-[10px] font-extrabold text-rose-800">' + m[2] + ' • ' + m[1] + 'm</div><div class="text-xs font-extrabold mt-0.5">' + m[0] + '</div></button>'; }).join('') + '</div>') +
        '</section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-3 gap-3.5"><div class="lg:col-span-2 cd space-y-3"><div class="text-xs font-extrabold">Sleep &amp; Baby-Night Quality (1–5)</div><div class="flex gap-1.5">' + [1,2,3,4,5].map(function (n) { return '<button type="button" data-act="ex-sleep" data-v="' + n + '" class="flex-1 py-1.5 rounded-xl border text-xs font-extrabold ' + (Number(lg.sleep)===n ? 'bg-slate-900 text-white' : 'bg-white') + '">' + n + '/5</button>'; }).join('') + '</div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + [['pullups','Pull-Ups'],['dips','Dips'],['pushups','Push-Ups'],['core','Knee Raises']].map(function (r) {
            return '<div class="sc"><div class="text-[11px] font-extrabold">' + r[1] + '</div><div class="flex gap-1 mt-1"><button type="button" data-act="ex-rep" data-f="' + r[0] + '" data-d="-5" class="bg !px-2">-5</button><input type="number" data-ex-in="' + r[0] + '" value="' + (lg[r[0]]||0) + '" class="in text-center !px-1" /><button type="button" data-act="ex-rep" data-f="' + r[0] + '" data-d="5" class="br !px-2">+5</button></div></div>';
          }).join('') + '</div><textarea rows="2" data-ex-in="notes" placeholder="Session notes (Crosstrainer level, reps, walk)..." class="ta">' + esc(lg.notes||'') + '</textarea></div>' +
          '<div class="cd flex flex-col justify-between gap-3"><div class="space-y-2"><div class="flex justify-between items-center"><span class="tg bg-rose-100 text-rose-900">Smart Coach</span><button type="button" data-act="ex-adapt" class="bd">' + (TELC.isBusy('ex-ai') ? '⏳...' : '✨ Adapt') + '</button></div><div class="sc text-xs leading-relaxed whitespace-pre-wrap">' + esc(st.exerciseAdvice[d.id] || defAdv) + '</div></div>' +
          '<div><div class="text-xs font-extrabold mb-1.5">Daily Streak Grid</div><div class="grid grid-cols-7 sm:grid-cols-9 gap-1">' + CORE.days.map(function (x) { var l = st.exerciseLogs[x.id], ok = !!((st.dayHabits[x.id]&&st.dayHabits[x.id].fitness)||(l&&l.logged)); return '<button type="button" data-act="jump-day-stay" data-dayid="' + x.id + '" class="h-8 rounded-lg border text-[11px] font-extrabold ' + (x.id===d.id?'ring-2 ring-indigo-500 ':'') + (ok?'bg-emerald-600 text-white':'bg-slate-50') + '">' + (x.isExamDay?'★':x.dayNum) + '</button>'; }).join('') + '</div></div></div></section>';
    };

/* __V236_MP3_TIME_AWARE_FAMILY_STUDIO__ */
    /* __V2371_HF1_EXACT_AGE_BADGE__ */
    function calcMemberAgeBadge(dobIso, fallback) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dobIso || ''));
      if (!m) return fallback;
      var by = Number(m[1]), bm = Number(m[2]), bd = Number(m[3]);
      var now = new Date();
      var months = (now.getFullYear() - by) * 12 + (now.getMonth() - (bm - 1));
      if (now.getDate() < bd) months--;
      if (months < 0) return fallback;
      if (months < 12) return Math.max(0, months) + 'm';
      var yrs = now.getFullYear() - by;
      if ((now.getMonth() + 1) < bm || ((now.getMonth() + 1) === bm && now.getDate() < bd)) yrs--;
      return Math.max(0, yrs) + 'y';
    }

    var MEMBER_ACT_TYPES = {
      wife: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Best practical relief or connection matched to the current hour'],
        ['load_lift',     '🧹 Chore & Kitchen Load-Lift',   'Take a concrete household, kitchen, or logistics load completely off her plate'],
        ['solo_rest',     '☕ Quiet Solo Break',            'Give her 30–45m of genuinely uninterrupted quiet rest while Dad owns all 3 boys'],
        ['appreciation',  '💌 Encouragement & Gratitude',   'Specific spoken or written affirmation noticing her unseen sacrifices'],
        ['marriage_conn', '💍 Marriage Catch-Up & Prayer',  'Unhurried 1-on-1 couch check-in, listening, and brief prayer together'],
        ['evening_reset', '🕯️ Smooth Evening Transition',   'Own dinner cleanup, boys pajamas/teeth, or diaper station reset for a calm night']
      ],
      son12: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Age-calibrated activity for Juandré matched to current time & weather'],
        ['talk_mentor',   '💬 1-on-1 Eye-Level Chat',       'Real conversation about his thoughts, school, friendships, or questions'],
        ['strategy_tech', '♟️ Strategy, Logic & Tech',      'Chess, tactical card/board round, coding/engineering puzzle, or design'],
        ['fitness_skill', '💪 Power Tower & Athletics',     'Friendly pull-up/dip/plank set, ball skill, or daylight bike/jog'],
        ['project_cook',  '🛠️ Hands-On Project / Cooking',  'Team up on a real household fix, tool skill, or cooking component'],
        ['affirm_lead',   '🙏 Character & Leadership',      'Affirm his maturity, brotherhood example, and pray for courage']
      ],
      son8: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Energetic, imaginative activity for Divan matched to current time & weather'],
        ['build_create',  '🧱 Lego, Kapla & Invention',     'Speed-build challenge, marble/bridge engineering, drawing, or craft'],
        ['active_game',   '⚡ Movement & Action Game',      'Indoor reflex/obstacle challenge or daylight outdoor ball/park sprint'],
        ['story_riddle',  '📖 Story, Riddles & Humor',      'Cliffhanger adventure story, brain-teaser riddles, or curious Q&A'],
        ['helper_mission','🎯 Special Helper Mission',      'Team up with Dad as co-chef, gear scout, or family game master'],
        ['warmth_bless',  '🤗 Laughter & Bedtime Blessing', 'Playful wrestle/laugh, big hug, and specific spoken encouragement']
      ],
      baby5m: [
        ['mixed',         '🎲 Mixed (Time-Smart)',          'Gentle bonding with Daniel + Mom-relief matched to the current hour'],
        ['mom_shift',     '🍼 Full Diaper & Soothing Shift','Proactively own feeding burp, diaper change, and soothing so Mom exhales'],
        ['playmat_sense', '🧸 Playmat & Tummy-Time',        'Eye-level floor play with smiles, reaching grasps, mirror, and textures'],
        ['carrier_loop',  '🚼 Carrier / Stroller Walk',     'Calm front-carrier tour (daylight outdoor stroll or cozy house walk)'],
        ['songs_talk',    '🎵 Songs & Gentle Chatter',      'Sing hymns/lullabies and narrate objects warmly in English & German'],
        ['bedtime_calm',  '🌙 Evening Bath/Pajama & Blessing','Gentle evening wind-down hold and quiet prayer over his life']
      ]
    };

    var FAM_META = [
      { key:'wife', short:'Wife', title:'💍 Wife — Marriage & Relief', badge:'First Ministry', dob:'',
        role:'Wife & mother of 3 boys (Juandré 12y, Divan 8y, baby Daniel 5m) — needs practical load-lifting, real quiet breaks without nagging, and warm marriage connection',
        sets:[
          [['Warm morning check-in & prayer together','Take Juandré, Divan & Daniel for 35m so she gets real quiet rest','Unhurried evening catch-up (phones away)'],'Ask her: "What is one thing I can take completely off your plate before 18:15 dinner?"'],
          [['Reset the kitchen counter & prep baby bottle/diaper station','Own afternoon boys play & homework check solo','15m couch debrief listening without problem-solving'],'Thank her specifically for one unseen way she cared for Daniel and the older boys today.'],
          [['Pray specifically for her energy & peace today','Handle dinner table clear-up & dishwasher load solo at 18:45','Plan a calm post-bedtime tea & conversation together'],'Ask: "Which 35-minute window today would feel best as quiet solo time for you?"'],
          [['Check how she slept with Daniel & adjust today\'s expectations','Own bedtime teeth, pajamas & liturgies for Juandré & Divan','Share 3 specific things you admire about her motherhood'],'Write a 2-sentence appreciation note and leave it beside her mug or phone.'],
          [['Review today\'s schedule together so there are zero surprises','Run a 40m Dad + 3 Boys block so she rests uninterrupted','Close the evening with a calm 3-minute marriage prayer'],'Ask her what would make tomorrow morning feel lighter for her.']
        ] },
      { key:'son12', short:'Juandré', title:'👦 Juandré — Pre-Teen Son', badge:'12y • 10.01.2015', dob:'2015-01-10',
        role:'Juandré (12-year-old eldest son, born Jan 2015) — thrives on adult-level respect, strategy/logic, engineering curiosity, Power Tower fitness, and genuine 1-on-1 conversation',
        sets:[
          [['1-on-1 eye-level chat about what he is thinking or building','Quick chess, strategy card round, or Power Tower set together','Affirm his maturity & example for Divan and baby Daniel'],'Invite Juandré to a 10-minute Power Tower or logic challenge and ask his input on weekend plans.'],
          [['Ask his honest perspective on a current project or book','Teach him one practical engineering / electrical or household skill','Thank him specifically for how patiently he treats his younger brothers'],'Let Juandré explain a strategy or topic he enjoys while you listen with zero distractions.'],
          [['15m 1-on-1 hot cocoa or couch chat without interruptions','Team up on preparing part of dinner or fixing something at home','Speak a bedtime blessing over his wisdom and courage'],'Ask Juandré: "What was the most interesting or challenging part of your day?"'],
          [['2-round pull-up / push-up / plank challenge together','Ask his advice on a Bremen family outing or game night pick','Affirm his character growth & trustworthiness'],'Give Juandré real ownership in choosing tonight\'s table question or weekend route.'],
          [['Check in on his friendships, goals, and questions eye-to-eye','Play a fast 20-minute 2-player strategy or trivia duel','Remind him clearly how proud you are to be his dad'],'Share one real-life lesson from your own engineering work and ask what he would do.']
        ] },
      { key:'son8', short:'Divan', title:'👦 Divan — Builder & Explorer', badge:'8y • 10.08.2018', dob:'2018-08-10',
        role:'Divan (8-year-old middle son, born Aug 2018) — high imagination, hands-on Lego/building, active games, riddles, big humor, and thrives on undivided Dad enthusiasm',
        sets:[
          [['20m undivided Lego/building challenge or active floor game','Swap riddles, jokes, or a 5-minute adventure story','Big hug, laughter & bedtime liturgy blessing'],'Give Divan 20 focused minutes of hands-on building or active play where he sets the rules.'],
          [['Design a paper-bridge, marble-run, or cushion-agility challenge','Ask him 2 fun "what would you invent" questions','Invent a cliffhanger 3-brother adventure story at bedtime'],'Start a 15-minute speed-build where you and Divan each build a vehicle and test it.'],
          [['Recruit him as Dad\'s special co-chef or mission helper','Play a fast reflex, card, or target-toss game together','Affirm his creativity, kindness & joy before sleep'],'Tell Divan one specific moment today when his energy or kindness made you smile.'],
          [['20m energetic ball/movement game or neighborhood scout mission','Listen eagerly to his latest discovery, drawing, or funny story','Warm shoulder squeeze & nighttime prayer together'],'Hide a 2-clue paper treasure note leading to a 15-minute Dad-and-Divan game.'],
          [['Build a tower/structure together and test how much weight it holds','Practice a fun coordination or balance skill together','Remind him how deeply loved he is in God\'s family'],'Let Divan be the official referee or scorekeeper for tonight\'s family activity.']
        ] },
      { key:'baby5m', short:'Daniel', title:'👶 Daniel — Baby Boy', badge:'5m • 13.07.2026', dob:'2026-07-13',
        role:'Daniel (5-month-old baby boy, born July 2026) — sensory bonding, playmat tummy time, smiles/songs, front-carrier/stroller walks, and proactive diaper/soothing shifts to give Mom relief',
        sets:[
          [['15m eye-level playmat & tummy-time with smiles and gentle songs','Own two full diaper, burping & soothing shifts proactively','Calm evening hold & spoken blessing over his life'],'Get down at eye level on the playmat with Daniel for 12 unhurried minutes so Mom can rest.'],
          [['Front-carrier walk (daylight outdoor loop or cozy room-to-room tour)','Gentle sensory play with crinkle/grasping toy & Dad\'s voice','Take the pre-dinner soothing & cuddle shift solo'],'Carry Daniel calmly in the sling/carrier while narrating objects in warm German & English.'],
          [['Cheerful songs, facial expressions & baby giggles after feed','Supervise a sweet 5-minute big-brothers moment with Juandré & Divan','Handle evening pajama, sleep-sack & diaper prep'],'Take Daniel right after your afternoon block so your wife gets an immediate breather.'],
          [['Supported lap bounce & gentle hymn humming together','Restock diapers, wipes & clean cloths before evening rush','Quiet rocking & prayer of gratitude before crib'],'Sing a slow hymn or psalm chorus over Daniel as the house winds down.'],
          [['15m tummy-time reach & roll encouragement on the rug','Take the post-meal burp and upright cuddle shift','Speak Numbers 6:24–26 blessing softly over him at bedtime'],'Let Juandré and Divan make Daniel laugh on the playmat while you spot right beside him.']
        ] }
    ];

    var COMBO_TYPES = [
      ['mom_relief', '☕ Mom-Relief (Dad + All 3 Boys)', 'Dad takes Juandré (12), Divan (8) & baby Daniel (5m) so Wife gets uninterrupted rest'],
      ['local_area', '🗺️ Local Bremen / Burglesum Outing','Time- & weather-smart nearby park, library, pool, or venue for all 5'],
      ['board_game', '🎲 Family Board Game',             'Play a random or chosen game from our shelf while Daniel joins beside us'],
      ['surprise',   '✨ Time-Smart Surprise Mix',       'Fresh idea calibrated to current clock hour, daylight & live weather'],
      ['indoor',     '🏠 Cozy Indoor Mission',           'Warm living-room challenge, quiz, or team game (ideal after dark / rain)'],
      ['outdoor',    '🌲 Daylight Fresh-Air Loop',       'Walk, bike/scooter, or nature scout with stroller/carrier during daylight'],
      ['build',      '🛠️ Engineering & Creative Build',  'Lego, Kapla, paper-bridge, or kitchen bake with Juandré & Divan'],
      ['faith_story','📖 Family Story & Gratitude',      'Interactive Bible/character story, highs-and-lows, or blessing circle']
    ];
    var COMBO_DURS = [[20,'⚡ 20m'],[35,'⏱️ 35m'],[60,'🌟 60m+']];

    var TROPE_PATTERNS = [
      ['knoops park',    /knoops\s*park/i],
      ['blanket fort',   /blanket\s*fort|pillow\s*fort/i],
      ['shadow theater', /shadow\s*theat/i],
      ['hot bath',       /\b(hot|long|warm|bubble)\s+bath\b/i],
      ['tea in bed',     /\b(mug|cup)\s+of\s+tea|tea\s+in\s+bed|brew\s+her\s+favorite\s+tea\b/i],
      ['hide chocolate', /\b(hide|stash)\b[\s\S]{0,25}\bchocolate\b|\bfavorite\s+(?:german\s+)?chocolate\b/i],
      ['wine & candles', /\b(glass\s+of\s+wine|light[\s\S]{0,20}candles)\b/i],
      ['uninterrupted nap', /\buninterrupted\s+nap\b/i]
    ];

    /* Time-of-Day Safe Offline Curated Pool per Member (Used offline or if AI ever repeats a trope) */
    var TIME_SAFE_POOL = {
      wife: {
        morning: [
          'Pack the diaper caddy and clear the breakfast dishes solo so her morning starts unhurried.',
          'Write a specific 2-line thank-you sticky note and leave it on her mirror before work/study.',
          'Take Daniel for 25 minutes after his morning feed so she can get ready in total peace.',
          'Ask over breakfast which single chore or errand you can completely own for her today.'
        ],
        midday: [
          'Clear and wipe down the lunch counters solo while she enjoys 20 quiet minutes off her feet.',
          'Take Daniel in the carrier for a 25-minute midday soothing shift so she gets a real break.',
          'Send or speak a warm midday encouragement affirming one specific strength in her motherhood.',
          'Prep afternoon fruit/snacks for Juandré and Divan ahead of time so she doesn\'t have to.'
        ],
        afternoon_day: [
          'Take Juandré, Divan, and Daniel outside for 35 minutes of daylight air so she gets a quiet house.',
          'Handle afternoon homework/reading check with the boys while she rests uninterrupted.',
          'Fold and put away one full laundry load before 17:30 without being asked.',
          'Restock Daniel\'s changing station and prep the 18:15 dinner table early.'
        ],
        afternoon_dark: [
          'Clear the kitchen counters and set the 18:15 dinner table early so she walks into calm.',
          'Run a 35-minute indoor Lego/card session downstairs with all 3 boys so she rests upstairs.',
          'Fold a basket of laundry and tidy the entryway shoes/coats before dinner.',
          'Take baby Daniel for his late-afternoon fussy window so she can exhale before dinner.'
        ],
        evening: [
          'Own 100% of post-dinner dishes and kitchen reset while she relaxes off her feet.',
          'Lead teeth, pajamas, and bedtime liturgies for Juandré and Divan from start to finish.',
          'Handle Daniel\'s evening diaper, sleep-sack, and soothing settle so she can unwind.',
          'Thank her aloud in front of the boys at dinner for how she cared for the family today.'
        ],
        night: [
          'Sit together phones-away for 15 unhurried minutes to listen to her heart and pray together.',
          'Quietly reset the living room and prep tomorrow\'s coffee/breakfast counter before bed.',
          'Give her a 10-minute shoulder/neck rub while catching up calmly after the boys are asleep.',
          'Pray aloud by name over her rest, peace, and tomorrow\'s rhythm before lights out.'
        ]
      },
      son12: {
        morning: [
          'Check in eye-to-eye with Juandré for 5 focused minutes on his top goal for today.',
          'Do a crisp 2-set morning pull-up or push-up wakeup challenge together.',
          'Speak a brief word of confidence over Juandré\'s leadership as eldest brother today.'
        ],
        midday: [
          'Play a fast 15-minute chess or tactical card round with Juandré after lunch.',
          'Ask Juandré\'s opinion on a real engineering/tech topic over midday break.'
        ],
        afternoon_day: [
          'Run a 15-minute Power Tower superset (pull-ups, dips, knee raises) side-by-side with Juandré.',
          'Go for a brisk 25-minute daylight walk or bike loop 1-on-1 to talk about life and interests.',
          'Team up with Juandré using real tools/multimeter to inspect or fix a household item.'
        ],
        afternoon_dark: [
          'Challenge Juandré to a 20-minute chess, logic puzzle, or strategy duel indoors.',
          'Invite Juandré to co-cook or season part of tonight\'s dinner side-by-side.',
          'Do a 12-minute indoor Power Tower & plank finisher together before dinner.'
        ],
        evening: [
          'Ask Juandré at the dinner table what made him think hardest today and listen deeply.',
          'Share a 10-minute 1-on-1 evening debrief in his room and speak a father\'s blessing.'
        ],
        night: [
          'Step into Juandré\'s room for a quiet 5-minute check-in and pray over his future and rest.'
        ]
      },
      son8: {
        morning: [
          'Share a funny morning riddle with Divan at breakfast and cheer him on for the day.',
          'Give Divan a high-five mission to spot 3 things to be thankful for today.'
        ],
        midday: [
          'Do a 15-minute speed-sketch or paper-airplane distance test with Divan after lunch.',
          'Swap 3 brain-teaser riddles with Divan during midday reset.'
        ],
        afternoon_day: [
          'Head outside for 20 minutes of ball skills, tag, or nature-spotting with Divan.',
          'Run a 20-minute Lego vehicle or bridge load-test challenge with Divan on the floor.'
        ],
        afternoon_dark: [
          'Build a 20-minute indoor Lego/Kapla engineering challenge with Divan (he picks the theme!).',
          'Recruit Divan as Dad\'s official sous-chef to prep salad/table for 18:15 dinner.',
          'Set up a 15-minute hallway cup-target toss or balance game together indoors.'
        ],
        evening: [
          'Tell Divan a 5-minute custom cliffhanger adventure story starring three brothers.',
          'Give Divan a warm hug, affirm his creativity & big heart, and pray his bedtime liturgy.'
        ],
        night: [
          'Check on Divan quietly and whisper a short scripture blessing over his sleep.'
        ]
      },
      baby5m: {
        morning: [
          'Enjoy 12 minutes of cheerful morning smiles, songs, and playmat tummy-time with Daniel.',
          'Own Daniel\'s morning diaper change and post-feed burp shift with warm chatter.'
        ],
        midday: [
          'Carry Daniel in the front carrier for 20 calm minutes while humming softly.',
          'Do 10 minutes of gentle grasping-toy and mirror discovery with Daniel on the rug.'
        ],
        afternoon_day: [
          'Pop Daniel in the stroller or carrier for a 25-minute daylight fresh-air loop.',
          'Sit on the floor with Daniel while Juandré and Divan make him giggle for 10 minutes.'
        ],
        afternoon_dark: [
          'Take Daniel\'s late-afternoon witching-hour carry and soothing walk through the house.',
          'Get down eye-to-eye on the playmat for 15 minutes of gentle German & English naming.'
        ],
        evening: [
          'Handle Daniel\'s evening bath/warm wipe, fresh pajamas, and sleep-sack routine.',
          'Rock Daniel quietly after his evening feed and speak Numbers 6:24–26 over him.'
        ],
        night: [
          'Prep Daniel\'s night diaper/burp-cloth station neatly and pray quietly beside his crib.'
        ]
      }
    };

    var famUi = (B.famUi || {
      cType:'mom_relief', cDur:35, cIdx:{}, drafts:{}, autoTried:{}, bgPick:'random',
      memTypes:{ wife:'mixed', son12:'mixed', son8:'mixed', baby5m:'mixed' },
      stagedMember:{}, stagedCombo:null,
      ownOpen:false, ownText:'', ownStar:false, editId:'',
      libOpen:false, libTab:'fav', libType:'ALL', libQ:'', favNoteId:'', delAskId:''
    });

    function getTimeAndDaylightContext(d) {
      var FL = TELC.FamLocGames;
      var wx = FL ? FL.getWeather(true) : null;
      var loc = FL ? FL.getLoc() : DEF_HOME_LOC;
      var area = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen';
      var now = new Date();
      var todayId = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      var isToday = (!d || d.id === todayId);
      var hm = now.getHours() * 60 + now.getMinutes();
      var hmStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      var mo = now.getMonth() + 1;
      var defSunset = (mo === 12 || mo === 1) ? '16:20' : (mo === 11 || mo === 2) ? '17:15' : (mo >= 5 && mo <= 8) ? '21:15' : '19:15';
      var sunsetHm = (wx && wx.sunset) ? wx.sunset : defSunset;
      var sParts = sunsetHm.split(':');
      var sunsetMin = (parseInt(sParts[0], 10) || 16) * 60 + (parseInt(sParts[1], 10) || 20);
      var isAfterDark = isToday ? (hm >= sunsetMin - 10 || hm < 405) : false;
      var wet = Boolean(wx && wx.wet);

      var bucket = 'afternoon_day', label = '🌤️ Daytime', rule = '';
      if (!isToday) {
        bucket = wet ? 'afternoon_dark' : 'afternoon_day';
        label = '🗓️ Planning for ' + (d ? d.shortDate : 'Selected Day');
        rule = 'Date is ' + (d ? d.shortDate : '') + ' (planned ahead). Match weather if available and keep ideas fresh.';
      } else if (hm >= 300 && hm < 690) {
        bucket = 'morning';
        label = '☀️ Morning (' + hmStr + ')';
        rule = 'Current local time is ' + hmStr + ' (MORNING). Suggest ONLY morning-appropriate actions. DO NOT suggest bedtime, dinner cleanup, candles/wine, or night routines.';
      } else if (hm >= 690 && hm < 870) {
        bucket = 'midday';
        label = '🌤️ Midday (' + hmStr + ')';
        rule = 'Current local time is ' + hmStr + ' (MIDDAY). Suggest midday/early-afternoon actions. DO NOT suggest morning-in-bed coffee/tea or late-night routines.';
      } else if (hm >= 870 && hm < 1080) {
        if (isAfterDark) {
          bucket = 'afternoon_dark';
          label = '🌆 Late Afternoon • After Sunset (' + hmStr + ')';
          rule = 'Current local time is ' + hmStr + ' and IT IS ALREADY DARK OUTSIDE (sunset was ' + sunsetHm + '). STRICTLY FORBID outdoor parks, woods, playgrounds, or Knoops Park! Focus on indoor home activities or pre-18:15 dinner relief.';
        } else {
          bucket = 'afternoon_day';
          label = '🕓 Afternoon Daylight (' + hmStr + ' • 🌇 ' + sunsetHm + ')';
          rule = 'Current local time is ' + hmStr + ' (AFTERNOON, daylight until ' + sunsetHm + '). ' + (wet ? 'Weather is wet/rainy — favor indoor or covered ideas.' : 'Daylight outdoor or indoor pre-dinner ideas both work.') + ' DO NOT suggest morning-in-bed routines.';
        }
      } else if (hm >= 1080 && hm < 1230) {
        bucket = 'evening';
        label = '🕯️ Evening Table & Sanctuary (' + hmStr + ' • Dark)';
        rule = 'Current local time is ' + hmStr + ' (EVENING DINNER & BEDTIME WINDOW, dark outside). STRICTLY FORBID outdoor parks/walks or morning tasks! Focus ONLY on post-dinner relief, calm indoor family warmth, 20:00 devo, or bedtime prep.';
      } else {
        bucket = 'night';
        label = '🌙 Quiet Post-Bedtime (' + hmStr + ' • Boys Asleep)';
        rule = 'Current local time is ' + hmStr + ' (LATE EVENING / POST-BEDTIME — the 3 boys are asleep or in bed!). STRICTLY FORBID outdoor outings, active kids games, or daytime chores! Focus ONLY on quiet marriage connection, prayer, whisper blessing, or silent next-day prep.';
      }

      return {
        isToday: isToday, hm: hm, hmStr: hmStr, sunsetHm: sunsetHm,
        isAfterDark: isAfterDark, wet: wet, bucket: bucket,
        badge: label, promptRule: rule, area: area, wxBadge: wx ? wx.badge : ''
      };
    }

    function wordTokens(s) {
      return String(s || '').toLowerCase()
        .replace(/[^a-z0-9äöüß\s]/g, ' ')
        .split(/\s+/)
        .filter(function (w) { return w.length > 2 && !/^(the|and|for|her|his|him|you|our|with|while|from|into|that|this|now|get|gets|take|all|three|boys|son|wife|mom|dad)$/.test(w); });
    }

    function jaccardOverlap(a, b) {
      var ta = wordTokens(a), tb = wordTokens(b);
      if (!ta.length || !tb.length) return 0;
      var setA = {}, setB = {}, inter = 0, union = 0;
      ta.forEach(function (w) { setA[w] = 1; });
      tb.forEach(function (w) { setB[w] = 1; });
      Object.keys(setA).forEach(function (w) { union++; if (setB[w]) inter++; });
      Object.keys(setB).forEach(function (w) { if (!setA[w]) union++; });
      return union > 0 ? (inter / union) : 0;
    }

    function detectTropesInText(txt) {
      var hits = [];
      TROPE_PATTERNS.forEach(function (tp) {
        if (tp[1].test(txt || '')) hits.push(tp[0]);
      });
      return hits;
    }

    function collectRecentHistoryAndTropes(d, optMemberKey) {
      var st = TELC.state, texts = [], tropeMap = {};
      var dayIds = Object.keys(Object.assign({}, st.familyExtraTasks || {}, st.familyDailyPlans || {}, st.familyComboHistory || {})).sort().slice(-6);
      if (d && d.id && dayIds.indexOf(d.id) === -1) dayIds.push(d.id);

      dayIds.forEach(function (id) {
        var ext = (st.familyExtraTasks && st.familyExtraTasks[id]) || {};
        var keys = optMemberKey ? [optMemberKey] : ['wife', 'son12', 'son8', 'baby5m'];
        keys.forEach(function (k) {
          (ext[k] || []).forEach(function (it) {
            if (it && !it.deleted && it.text) texts.push(it.text);
          });
        });
        var dp = st.familyDailyPlans && st.familyDailyPlans[id];
        if (dp && dp.members) {
          keys.forEach(function (k) {
            if (dp.members[k] && Array.isArray(dp.members[k].tasks)) {
              texts = texts.concat(dp.members[k].tasks);
            }
          });
        }
        ((st.familyComboHistory && st.familyComboHistory[id]) || []).forEach(function (c) {
          if (c && !c.deleted && c.text) texts.push(c.text);
        });
      });

      ((st.familyRejectedIdeas) || []).slice(0, 45).forEach(function (r) {
        if (r && r.text && (!optMemberKey || !r.target || r.target === optMemberKey || r.target === 'combo')) {
          texts.push(r.text);
        }
      });

      texts.forEach(function (t) {
        detectTropesInText(t).forEach(function (tr) { tropeMap[tr] = 1; });
      });

      return {
        texts: texts.slice(-45),
        bannedTropes: Object.keys(tropeMap)
      };
    }

    function recordRejectedIdea(targetKey, text) {
      if (!text) return;
      var st = TELC.state;
      st.familyRejectedIdeas = Array.isArray(st.familyRejectedIdeas) ? st.familyRejectedIdeas : [];
      st.familyRejectedIdeas.unshift({
        id: 'fr_' + Date.now() + '_' + Math.floor(Math.random() * 99),
        target: targetKey || 'combo',
        text: String(text).slice(0, 180),
        tropes: detectTropesInText(text),
        ts: Date.now()
      });
      if (st.familyRejectedIdeas.length > 60) st.familyRejectedIdeas.length = 60;
      TELC.saveState();
    }

    function isCandidateBlocked(candText, historyObj, tCtx) {
      var s = String(candText || '').trim();
      if (!s) return true;
      /* Hard daylight / time guard */
      if (tCtx && (tCtx.isAfterDark || tCtx.bucket === 'evening' || tCtx.bucket === 'night')) {
        if (/\b(knoops\s*park|playground|riverbank|woods\s+trail|drive\s+the\s+boys\s+to|stroller\s+loop\s+in\s+the\s+park)\b/i.test(s)) return true;
      }
      if (tCtx && tCtx.bucket !== 'morning' && /\btea\s+in\s+bed|coffee\s+in\s+bed|morning\s+wake\b/i.test(s)) return true;

      var candTropes = detectTropesInText(s);
      for (var i = 0; i < candTropes.length; i++) {
        if (historyObj.bannedTropes.indexOf(candTropes[i]) !== -1) return true;
      }
      for (var j = 0; j < historyObj.texts.length; j++) {
        if (jaccardOverlap(s, historyObj.texts[j]) >= 0.46) return true;
      }
      return false;
    }

    function pickTimeSafeFallback(mk, tCtx, historyObj) {
      var memberPool = TIME_SAFE_POOL[mk] || TIME_SAFE_POOL.wife;
      var bucketList = (memberPool[tCtx.bucket] || memberPool.afternoon_dark || []).slice();
      var extraList = (memberPool.afternoon_dark || []).concat(memberPool.evening || []);
      var all = bucketList.concat(extraList);
      var fresh = all.filter(function (txt) { return !isCandidateBlocked(txt, historyObj, tCtx); });
      var pool = fresh.length ? fresh : (bucketList.length ? bucketList : all);
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function countCardDuplicates(extras, fChk) {
      if (!Array.isArray(extras) || extras.length < 2) return 0;
      var kept = [], dupCnt = 0;
      /* Sort checked items first so we never delete a checked-off task */
      var ordered = extras.filter(function (x) { return x && !x.deleted; }).slice().sort(function (a, b) {
        return (fChk[b.id] ? 1 : 0) - (fChk[a.id] ? 1 : 0);
      });
      ordered.forEach(function (it) {
        var isDup = kept.some(function (k) { return jaccardOverlap(it.text, k.text) >= 0.52; });
        if (isDup) dupCnt++;
        else kept.push(it);
      });
      return dupCnt;
    }

    function dayHash(iso) { var s = String(iso || ''), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
    function getMemberPlan(d, mObj, mIdx) {
      var dp = TELC.state.familyDailyPlans && TELC.state.familyDailyPlans[d.id], aiM = dp && dp.members && dp.members[mObj.key];
      var rot = mObj.sets[(dayHash(d.id) + mIdx) % mObj.sets.length];
      return { tasks:(aiM && Array.isArray(aiM.tasks) && aiM.tasks.length >= 3) ? aiM.tasks.slice(0, 3) : rot[0],
        idea:(aiM && aiM.idea) ? aiM.idea : rot[1], isAi:Boolean(aiM && Array.isArray(aiM.tasks) && aiM.tasks.length) };
    }
    function getComboList(d) {
      var raw = (TELC.state.familyComboHistory && TELC.state.familyComboHistory[d.id]) || [];
      var list = raw.filter(function (x) { return x && !x.deleted; });
      if (!list.length && !raw.length && TELC.state.familyIdea && TELC.state.familyIdea[d.id]) {
        return [{ id:'legacy_' + d.id, dayId:d.id, type:'mom_relief', dur:30, text:TELC.state.familyIdea[d.id], meta:'', src:'ai' }];
      }
      return list;
    }
    function getAllHistory() {
      var map = TELC.state.familyComboHistory || {}, out = [];
      Object.keys(map).sort().reverse().forEach(function (dId) {
        (map[dId] || []).forEach(function (it) { if (it && !it.deleted && it.text) out.push(Object.assign({ dayId:dId }, it)); });
      });
      return out;
    }
    function findFav(type, text) {
      var FL = TELC.FamLocGames, s = FL ? FL.sig(type, text) : (type + '::' + text);
      return (FL ? FL.getFavorites() : []).filter(function (f) { return f.sig === s; })[0] || null;
    }
    function typeLabel(k) { var h = COMBO_TYPES.filter(function (t) { return t[0] === k; })[0]; return h ? h[1] : '🎯 Family Activity'; }

    TELC._famHub = {
      FAM_META:FAM_META, MEMBER_ACT_TYPES:MEMBER_ACT_TYPES, COMBO_TYPES:COMBO_TYPES, COMBO_DURS:COMBO_DURS,
      ui:famUi, dayHash:dayHash, calcMemberAgeBadge:calcMemberAgeBadge,
      getTimeAndDaylightContext:getTimeAndDaylightContext, collectRecentHistoryAndTropes:collectRecentHistoryAndTropes,
      recordRejectedIdea:recordRejectedIdea, isCandidateBlocked:isCandidateBlocked,
      pickTimeSafeFallback:pickTimeSafeFallback, jaccardOverlap:jaccardOverlap,
      getMemberPlan:getMemberPlan, getComboList:getComboList, getAllHistory:getAllHistory, findFav:findFav, typeLabel:typeLabel
    };

    TELC._implViews = TELC._implViews || {};
    TELC._implViews.family = function () {
      var st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d), FL = TELC.FamLocGames;
      var fChk = st.familyChecks[d.id] || {}, pNotes = st.familyPersonNotes[d.id] || {}, done = !!(st.dayHabits[d.id] && st.dayHabits[d.id].family);
      var dayPlan = st.familyDailyPlans && st.familyDailyPlans[d.id], extDay = (st.familyExtraTasks && st.familyExtraTasks[d.id]) || {}, hid = extDay.hiddenBase || {};
      var pinnedAll = st.familyPinnedTasks || {}, autoOn = Boolean(TELC.aiCfg && TELC.aiCfg.famAutoAi);
      var loc = FL ? FL.getLoc() : {}, areaLbl = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen', wx = FL ? FL.getWeather(true) : null;
      var actGames = FL ? FL.getGames(true) : [], allGames = FL ? FL.getGames(false) : [], favs = FL ? FL.getFavorites() : [], allHist = getAllHistory();
      var tCtx = getTimeAndDaylightContext(d);
      var ph = isPhoneView();

      if (autoOn && TELC.hasPersonalKey && TELC.hasPersonalKey() && !dayPlan && !famUi.autoTried[d.id] && !TELC.isBusy('fam-daily-plan')) {
        famUi.autoTried[d.id] = true;
        setTimeout(function () { if (TELC.actions['fam-ai-daily']) TELC.actions['fam-ai-daily'](null, null, true); }, 90);
      }

      /* Optional Top Sub-Navigation Bridge for Micro-Patch 4 (Habits of the Household + Shared-Years Chart) */
      var hothHeaderBridge = (TELC.HabitsHousehold && typeof TELC.HabitsHousehold.renderFamilyTopNav === 'function')
        ? TELC.HabitsHousehold.renderFamilyTopNav(d)
        : '';
      if (TELC.HabitsHousehold && typeof TELC.HabitsHousehold.isDedicatedViewActive === 'function' && TELC.HabitsHousehold.isDedicatedViewActive()) {
        return renderTimerBanner() + hothHeaderBridge + TELC.HabitsHousehold.renderActivePanel(d);
      }

      var totTasks = 0, doneTasks = 0;
      var cardsHtml = FAM_META.map(function (m, mIdx) {
        var mk = m.key, plan = getMemberPlan(d, m, mIdx), pins = pinnedAll[mk] || [], extras = extDay[mk] || [], rows = [];
        var liveAgeBadge = (TELC.FamilyBirthdays && m.badge && m.badge.indexOf('→') !== -1) ? m.badge : (m.dob ? (calcMemberAgeBadge(m.dob, '') + ' • ' + m.dob.split('-').reverse().join('.')) : m.badge);
        var actOpts = MEMBER_ACT_TYPES[mk] || MEMBER_ACT_TYPES.wife;
        var curMemType = famUi.memTypes[mk] || 'mixed';
        var staged = famUi.stagedMember[mk] || null;
        var dupCount = countCardDuplicates(extras, fChk);

        pins.forEach(function (p) {
          if (!p || p.deleted) return;
          var on = !!fChk[p.id]; totTasks++; if (on) doneTasks++;
          rows.push('<div class="flex items-start justify-between gap-1.5 py-0.5"><label class="flex items-start gap-2 text-xs cursor-pointer flex-1 min-w-0"><input type="checkbox" data-fchk="' + esc(p.id) + '" ' + (on ? 'checked' : '') + ' class="mt-0.5" /><span class="' + (on ? 'line-through text-slate-400' : 'font-medium') + '">' + esc(p.text) + ' <span class="tg bg-amber-100 text-amber-950 !text-[9px]">📌 Daily</span></span></label><button type="button" data-act="fam-unpin" data-m="' + mk + '" data-id="' + esc(p.id) + '" class="text-[10px] text-slate-400 hover:text-rose-600 px-1" title="Unpin">&times;</button></div>');
        });
        plan.tasks.forEach(function (c, i) {
          var ck = mk + '_' + i; if (hid[ck]) return;
          var on = !!fChk[ck]; totTasks++; if (on) doneTasks++;
          rows.push('<div class="flex items-start justify-between gap-1.5 py-0.5"><label class="flex items-start gap-2 text-xs cursor-pointer flex-1 min-w-0"><input type="checkbox" data-fchk="' + ck + '" ' + (on ? 'checked' : '') + ' class="mt-0.5" /><span class="' + (on ? 'line-through text-slate-400' : '') + '">' + esc(c) + (plan.isAi ? ' <span class="text-[10px] text-indigo-600 font-bold">✨</span>' : '') + '</span></label><div class="flex items-center gap-0.5 shrink-0"><button type="button" data-act="fam-pin-text" data-m="' + mk + '" data-txt="' + esc(c) + '" class="text-[10px] text-slate-400 hover:text-amber-700 px-1" title="Pin daily">📌</button>' + (!on ? '<button type="button" data-act="fam-hide-base" data-ck="' + ck + '" class="text-[10px] text-slate-400 hover:text-rose-600 px-1" title="Dismiss today">&times;</button>' : '') + '</div></div>');
        });
        extras.forEach(function (it) {
          if (!it || it.deleted) return;
          var on = !!fChk[it.id]; totTasks++; if (on) doneTasks++;
          var bdg = it.src === 'ai' ? '<span class="tg bg-indigo-100 text-indigo-800 !text-[9px]">✨ AI</span>' : '<span class="tg bg-teal-100 text-teal-900 !text-[9px]">✍️ Custom</span>';
          rows.push('<div class="flex items-start justify-between gap-1.5 py-0.5"><label class="flex items-start gap-2 text-xs cursor-pointer flex-1 min-w-0"><input type="checkbox" data-fchk="' + esc(it.id) + '" ' + (on ? 'checked' : '') + ' class="mt-0.5" /><span class="' + (on ? 'line-through text-slate-400' : 'font-medium') + '">' + esc(it.text) + ' ' + bdg + '</span></label><div class="flex items-center gap-0.5 shrink-0"><button type="button" data-act="fam-pin-text" data-m="' + mk + '" data-txt="' + esc(it.text) + '" class="text-[10px] text-slate-400 hover:text-amber-700 px-1" title="Pin daily">📌</button><button type="button" data-act="fam-del-task" data-m="' + mk + '" data-id="' + esc(it.id) + '" class="text-[10px] text-slate-400 hover:text-rose-600 px-1" title="Remove">&times;</button></div></div>');
        });

        var stagedHtml = !staged ? '' :
          '<div class="p-2.5 rounded-xl bg-indigo-50/90 border-2 border-indigo-400 space-y-2 text-xs">' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white">✨ Candidate (' + esc(staged.typeLbl || 'Time-Smart') + ')</span>' +
              '<span class="text-[10px] font-bold text-indigo-900 truncate">' + esc(staged.windowLbl || tCtx.badge) + '</span>' +
            '</div>' +
            '<div class="font-bold text-slate-900 leading-snug">' + esc(staged.text) + '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<button type="button" data-act="fam-mem-accept" data-m="' + mk + '" class="bp !py-1 !px-2.5 !text-[11px]">✅ Accept &amp; Add</button>' +
              '<button type="button" data-act="fam-mem-reject" data-m="' + mk + '" class="ba !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('fam-mem-' + mk) ? '⏳ Re-Rolling…' : '🔄 Reject &amp; Try Another') + '</button>' +
              '<button type="button" data-act="fam-mem-dismiss" data-m="' + mk + '" class="bg !py-1 !px-2 !text-[11px] !text-rose-700">✕</button>' +
            '</div>' +
          '</div>';

        return '<div class="cd space-y-2">' +
          '<div class="flex flex-wrap justify-between items-center gap-1.5">' +
            '<div class="flex flex-wrap items-center gap-1.5"><h3 class="text-sm font-extrabold">' + m.title + '</h3><span class="tg bg-teal-50 text-teal-900 border border-teal-200">' + esc(liveAgeBadge) + '</span></div>' +
            (dupCount > 0 ? '<button type="button" data-act="fam-dedupe-card" data-m="' + mk + '" class="ba !py-0.5 !px-2 !text-[10px]" title="Remove repeated items on this card">🧹 Clean ' + dupCount + ' Dup' + (dupCount > 1 ? 's' : '') + '</button>' : '') +
          '</div>' +
          /* Per-Member Activity Type Picker + Suggest Trigger */
          '<div class="flex items-center gap-1.5">' +
            '<select data-fam-mem-type="' + mk + '" aria-label="Activity Type for ' + esc(m.short) + '" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'flex-1 min-w-0 !py-1">' +
              actOpts.map(function (o) {
                return '<option value="' + o[0] + '" ' + (curMemType === o[0] ? 'selected' : '') + '>' + esc(o[1]) + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" data-act="fam-mem-ai" data-m="' + mk + '" class="bp !py-1.5 !px-3 !text-[11px] shrink-0">' +
              (TELC.isBusy('fam-mem-' + mk) ? '⏳…' : '✨ Suggest') +
            '</button>' +
          '</div>' +
          stagedHtml +
          '<div class="sc space-y-0.5">' + (rows.length ? rows.join('') : '<div class="text-xs text-slate-400 py-1">No tasks active — choose a type above &amp; tap ✨ Suggest or add below.</div>') + '</div>' +
          '<div class="flex gap-1.5"><input type="text" data-fam-draft="' + mk + '" value="' + esc(famUi.drafts[mk] || '') + '" placeholder="Add own activity/task for ' + esc(m.short) + '..." class="in flex-1" /><button type="button" data-act="fam-add-task" data-m="' + mk + '" class="bg !border-teal-300 !text-teal-950 !py-1 !px-2.5 shrink-0">+ Add</button></div>' +
          '<div class="text-[11px] text-teal-950 bg-teal-50/70 p-2 rounded-xl"><strong>💡 Spotlight:</strong> ' + esc(plan.idea) + '</div>' +
          '<input type="text" data-fpnote="' + mk + '" value="' + esc(pNotes[mk]||'') + '" placeholder="Personal note, interest, or prayer for ' + esc(m.short) + '..." class="in" />' +
        '</div>';
      }).join('');

      var combos = getComboList(d), cPos = Math.max(0, Math.min(combos.length - 1, Number(famUi.cIdx[d.id]) || 0)), curCombo = combos[cPos] || null;
      var curFav = curCombo ? findFav(curCombo.type, curCombo.text) : null;
      var stgCombo = famUi.stagedCombo;

      var bgBar = famUi.cType !== 'board_game' ? '' : '<div class="p-2 rounded-xl bg-indigo-50/70 border border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1.5 flex-1 min-w-[210px]"><span class="font-extrabold text-indigo-950">🎲 Shelf Picker:</span>' +
        '<select id="fam-bg-sel" data-fam-bgsel="1" class="sl flex-1 min-w-[170px]"><option value="random" ' + (famUi.bgPick === 'random' ? 'selected' : '') + '>🎲 Pick Random Game from Our Shelf (' + actGames.length + ' active)</option>' +
        actGames.map(function (g) { return '<option value="' + esc(g.id) + '" ' + (famUi.bgPick === g.id ? 'selected' : '') + '>🎯 ' + esc(g.name) + ' (' + (g.durTag||35) + 'm • ' + esc(g.vibe||'Family') + ')</option>'; }).join('') + '</select></div>' +
        '<div class="flex flex-wrap items-center gap-1"><button type="button" data-act="fam-bg-play-now" class="bd !py-1 !px-2.5 !text-[11px]" title="Start without waiting for AI">▶ Play Now</button><button type="button" data-act="fl-open-settings" class="bg !py-1 !px-2.5 !text-[11px]">⚙️ Shelf (' + allGames.length + ')</button></div></div>';

      var ownBar = !famUi.ownOpen ? '' : '<div class="p-2.5 rounded-xl bg-teal-50/80 border border-teal-300 space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-teal-950">' + (famUi.editId ? '✏️ Edit Combined Activity' : ('✍️ Add Own Combined Idea (' + esc(typeLabel(famUi.cType)) + ' • ' + famUi.cDur + 'm)')) + '</span>' +
        '<label class="inline-flex items-center gap-1.5 font-bold text-amber-950 cursor-pointer"><input type="checkbox" data-fam-ownstar="1" ' + (famUi.ownStar ? 'checked' : '') + ' /> ⭐ Also save to "Do Again"</label></div>' +
        '<textarea id="fam-own-ta" data-fam-ownta="1" rows="2" placeholder="Write your own family outing, game twist, or Dad + 3 boys mission..." class="ta">' + esc(famUi.ownText || '') + '</textarea>' +
        '<div class="flex justify-end gap-1.5"><button type="button" data-act="fam-own-cancel" class="bg !py-1 !px-2.5">Cancel</button><button type="button" data-act="fam-own-save" class="bp !py-1 !px-3">💾 Save Activity</button></div></div>';

      var stagedComboHtml = !stgCombo ? '' :
        '<div class="p-3 rounded-xl bg-emerald-50/90 border-2 border-emerald-400 space-y-2 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-emerald-600 text-white">✨ CANDIDATE ACTIVITY</span>' +
              '<span class="tg bg-amber-100 text-amber-950">' + esc(typeLabel(stgCombo.type)) + ' • ' + (stgCombo.dur || 35) + 'm</span>' +
              '<span class="text-[11px] font-bold text-emerald-950">' + esc(stgCombo.windowLbl || tCtx.badge) + '</span>' +
            '</div>' +
            (stgCombo.meta ? '<span class="text-[10px] font-mono text-slate-500">' + esc(stgCombo.meta) + '</span>' : '') +
          '</div>' +
          '<div class="text-slate-900 font-semibold leading-relaxed whitespace-pre-wrap">' + esc(stgCombo.text) + '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5 pt-1">' +
            '<button type="button" data-act="fam-combo-accept" data-push="0" class="bp !py-1 !px-3">✅ Accept Activity</button>' +
            '<button type="button" data-act="fam-combo-accept" data-push="1" class="bd !py-1 !px-3">➕ Accept &amp; Add to All 4 Cards</button>' +
            '<button type="button" data-act="fam-combo-reject" class="ba !py-1 !px-3">' + (TELC.isBusy('fam-ai') ? '⏳ Re-Rolling…' : '🔄 Reject &amp; Try Another') + '</button>' +
            '<button type="button" data-act="fam-combo-dismiss" class="bg !py-1 !px-2.5 !text-rose-700">✕ Dismiss</button>' +
          '</div>' +
        '</div>';

      var qLow = String(famUi.libQ || '').trim().toLowerCase(), tFlt = famUi.libType || 'ALL';
      var libList = (famUi.libTab === 'fav' ? favs : allHist).filter(function (it) {
        if (tFlt !== 'ALL' && it.type !== tFlt) return false;
        if (qLow && ((it.text||'') + ' ' + (it.note||'') + ' ' + (it.gameName||'')).toLowerCase().indexOf(qLow) === -1) return false;
        return true;
      });
      var libDrawer = !famUi.libOpen ? '' : '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-300 space-y-2.5 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap gap-1">' +
          '<button type="button" data-act="fam-lib-tab" data-tab="fav" class="' + (famUi.libTab === 'fav' ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">⭐ Do Again (' + favs.length + ')</button>' +
          '<button type="button" data-act="fam-lib-tab" data-tab="hist" class="' + (famUi.libTab === 'hist' ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">📜 History (' + allHist.length + ')</button></div>' +
          '<div class="flex flex-wrap items-center gap-1.5"><select data-fam-lib-type="1" class="sl !py-1 !px-2 !text-[11px]"><option value="ALL">All Types</option>' + COMBO_TYPES.map(function (t) { return '<option value="' + t[0] + '" ' + (tFlt === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') + '</select>' +
          '<input type="text" data-fam-lib-q="1" value="' + esc(famUi.libQ) + '" placeholder="Search saved ideas..." class="in !w-40 !py-1" /></div></div>' +
        '<div class="space-y-1.5 max-h-64 overflow-y-auto">' + (libList.length ? libList.slice(0, 40).map(function (it) {
          var isFavTab = (famUi.libTab === 'fav'), fMatch = isFavTab ? it : findFav(it.type, it.text);
          var noteOpen = isFavTab && famUi.favNoteId === it.id;
          var delControls = (!isFavTab && famUi.delAskId === it.id)
            ? '<button type="button" data-act="fam-hist-del-yes" data-day="' + esc(it.dayId) + '" data-id="' + esc(it.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Confirm</button><button type="button" data-act="fam-hist-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button>'
            : (!isFavTab ? '<button type="button" data-act="fam-hist-del-ask" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px] !text-rose-700" title="Delete">' + (TELC.icon ? TELC.icon('trash') : '🗑️') + '</button>' : '');
          return '<div class="sc !bg-white !p-2.5 space-y-1"><div class="flex flex-wrap items-center justify-between gap-1.5"><div class="flex flex-wrap items-center gap-1">' +
            '<span class="tg bg-amber-100 text-amber-950">' + esc(typeLabel(it.type)) + ' • ' + (it.dur||35) + 'm</span>' +
            (it.src === 'user' ? '<span class="tg bg-teal-100 text-teal-900">✍️ Custom</span>' : '') +
            (isFavTab ? '<span class="tg bg-emerald-100 text-emerald-900">Done ' + (it.timesDone||1) + '× • Last: ' + esc(it.lastDoneDate||'—') + '</span>' : '<span class="text-[11px] font-mono text-slate-400">' + esc(it.dayId||'') + '</span>') + '</div>' +
            '<div class="flex flex-wrap items-center gap-1"><button type="button" data-act="fam-do-today" data-kind="' + (isFavTab ? 'fav' : 'hist') + '" data-id="' + esc(it.id) + '" data-day="' + esc(it.dayId||'') + '" class="bp !py-0.5 !px-2 !text-[11px]">🚀 Do Today</button>' +
            (isFavTab ? '<button type="button" data-act="fam-fav-note-tog" data-fid="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[10px]">✏️ Tip</button><button type="button" data-act="fam-fav-unstar" data-fid="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-amber-900" title="Remove from Do Again">⭐ Unstar</button>'
                      : '<button type="button" data-act="fam-fav-tog" data-day="' + esc(it.dayId||'') + '" data-id="' + esc(it.id) + '" class="' + (fMatch ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[10px]">' + (fMatch ? '⭐ Starred' : '☆ Do Again') + '</button>' + delControls) + '</div></div>' +
            '<div class="text-slate-800 whitespace-pre-wrap leading-relaxed">' + esc(it.text) + '</div>' +
            (it.note ? '<div class="text-[11px] text-amber-950 bg-amber-50/80 border border-amber-200 rounded-lg px-2 py-1"><strong>💡 Family Tip:</strong> ' + esc(it.note) + '</div>' : '') +
            (noteOpen ? '<div class="flex gap-1.5 pt-1"><input id="fam-fav-note-in" type="text" value="' + esc(it.note||'') + '" placeholder="Why we loved it / house rule or tip for next time..." class="in flex-1" /><button type="button" data-act="fam-fav-note-save" data-fid="' + esc(it.id) + '" class="bp !py-1 !px-2.5">Save</button></div>' : '') + '</div>';
        }).join('') : '<div class="text-center text-slate-400 py-4">' + (famUi.libTab === 'fav' ? 'Star any great combined activity with "☆ Do Again" to build your permanent family favorites shelf!' : 'No past combined activities match this filter yet.') + '</div>') + '</div></div>';

      var activeModeDesc = (COMBO_TYPES.filter(function (x) { return x[0] === famUi.cType; })[0] || COMBO_TYPES[0])[2];
      var mems = CORE.days.map(function (x) { var t = st.dayNotes[x.id] && st.dayNotes[x.id].familyWin; return t ? { d:x, t:t } : null; }).filter(Boolean);

      return renderTimerBanner() + hothHeaderBridge +
        '<section class="cd bg-gradient-to-br from-teal-50/80 via-white to-amber-50/40 !border-teal-200 space-y-3">' +
          '<div class="flex flex-wrap justify-between items-start gap-2">' +
            '<div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                '<span class="tg bg-teal-100 text-teal-900">👨‍👩‍👦‍👦 Wife, Juandré, Divan &amp; Daniel • ' + (cfg.familyMin||150) + 'm</span>' +
                '<span class="tg bg-emerald-100 text-emerald-900">✓ ' + doneTasks + '/' + totTasks + ' Tasks</span>' +
                '<span class="tg ' + (tCtx.isAfterDark ? 'bg-slate-800 text-amber-300' : 'bg-amber-100 text-amber-950') + '">' + esc(tCtx.badge) + '</span>' +
                '<button type="button" data-act="fl-open-settings" class="tg bg-sky-100 text-sky-950 border border-sky-200 cursor-pointer hover:bg-sky-200" title="Edit Home Location &amp; Board Games in Settings">📍 ' + esc(areaLbl) + (wx ? ' • ' + esc(wx.badge) : '') + '</button>' +
                '<button type="button" data-act="fl-wx-refresh" class="px-1.5 py-0.5 rounded-full border border-sky-200 bg-white text-[10px] font-bold" title="Refresh local weather">🔄</button>' +
              '</div>' +
              '<h2 class="text-base sm:text-lg font-extrabold mt-1">Intentional Marriage &amp; Fatherhood Stewardship</h2>' +
            '</div>' +
            (ph
              ? '<div class="w-full space-y-1.5">' +
                  '<div class="flex items-center gap-1.5">' +
                    '<button type="button" data-act="fam-ai-daily" class="bp flex-1 !py-1.5">' + (TELC.isBusy('fam-daily-plan') ? '⏳ Personalising…' : '✨ AI Refresh 4 Cards') + '</button>' +
                    '<button type="button" data-act="toggle-habit" data-hk="family" class="' + (done ? 'bp !bg-emerald-600' : 'bg') + ' !py-1.5 !px-2.5">' + (done ? '✓ Done' : '✓ Mark') + '</button>' +
                    '<button type="button" data-act="v235-tog-fam-tools" class="' + (v235CmdUi.famToolsOpen ? 'bd' : 'bg') + ' !py-1.5 !px-2.5" title="Rough Night, Timer &amp; Auto-AI">⚙️</button>' +
                  '</div>' +
                  (!v235CmdUi.famToolsOpen ? '' : '<div class="flex flex-wrap gap-1.5 pt-1">' +
                    '<button type="button" data-act="rough-night" class="ba !py-1 !px-2.5 !text-[11px]">🌙 Rough Night</button>' +
                    '<button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" class="bd !py-1 !px-2.5 !text-[11px]">▶ 45m Timer</button>' +
                    '<button type="button" data-act="fam-tog-auto-ai" class="' + (autoOn ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (autoOn ? '⚡ Auto-AI: ON' : '⚡ Auto-AI: OFF') + '</button>' +
                  '</div>') +
                '</div>'
              : '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="fam-ai-daily" class="bp">' + (TELC.isBusy('fam-daily-plan') ? '⏳ Personalising...' : '✨ AI Refresh 4 Cards') + '</button><button type="button" data-act="fam-tog-auto-ai" class="' + (autoOn ? 'bd' : 'bg') + ' !py-1.5 !px-2.5 !text-[11px]">' + (autoOn ? '⚡ Auto-AI: ON' : '⚡ Auto-AI: OFF') + '</button><button type="button" data-act="rough-night" class="ba">🌙 Rough Night</button><button type="button" data-act="start-timer" data-dur="45" data-lbl="Unplugged Family Presence" class="bd">▶ 45m</button><button type="button" data-act="toggle-habit" data-hk="family" class="' + (done ? 'bp !bg-emerald-600' : 'bg') + '">' + (done ? '✓ Complete' : 'Mark Complete') + '</button></div>') +
          '</div>' +

          /* Redesigned Clean Combined Family & Brothers Studio (Phone & Desktop) */
          '<div class="sc !bg-white/95 !border-teal-300 space-y-2.5">' +
            '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
              '<div class="min-w-0">' +
                '<span class="text-xs font-extrabold text-slate-900">🎯 Combined Family &amp; Brothers Activity Studio</span>' +
                '<span class="hidden sm:inline text-[11px] text-slate-500 ml-2">— ' + esc(activeModeDesc) + '</span>' +
              '</div>' +
              '<div class="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 gap-0.5">' +
                COMBO_DURS.map(function (dr) {
                  var onD = (famUi.cDur === dr[0]);
                  return '<button type="button" data-act="fam-combo-dur" data-dur="' + dr[0] + '" class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold transition ' + (onD ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-white') + '">' + dr[1] + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="flex flex-col sm:flex-row sm:items-center gap-1.5">' +
              '<select data-v235-fam-type="1" aria-label="Combined Family Activity Mode" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'flex-1 min-w-0">' +
                COMBO_TYPES.map(function (tp) {
                  return '<option value="' + tp[0] + '" ' + (famUi.cType === tp[0] ? 'selected' : '') + '>' + esc(tp[1]) + '</option>';
                }).join('') +
              '</select>' +
              '<div class="flex items-center gap-1.5 shrink-0">' +
                '<button type="button" data-act="fam-idea" class="bp flex-1 sm:flex-initial !py-1.5 !px-3.5">' + (TELC.isBusy('fam-ai') ? '⏳ Suggesting…' : '✨ Suggest Idea') + '</button>' +
                '<button type="button" data-act="fam-own-tog" class="' + (famUi.ownOpen ? 'bd' : 'bg') + ' !py-1.5 !px-2.5 !text-[11px]">✍️ Own</button>' +
                '<button type="button" data-act="fam-lib-tog" class="' + (famUi.libOpen ? 'ba' : 'bg') + ' !py-1.5 !px-2.5 !text-[11px]">⭐ ' + (ph ? favs.length : ('Saved (' + favs.length + ')')) + '</button>' +
              '</div>' +
            '</div>' +
            bgBar + ownBar + stagedComboHtml +
            (!curCombo ? '' : '<div class="p-2.5 rounded-xl bg-amber-50/90 border border-amber-300 space-y-2 text-xs"><div class="flex flex-wrap items-center justify-between gap-1.5"><div class="flex flex-wrap items-center gap-1.5"><span class="tg bg-amber-200 text-amber-950">' + esc(typeLabel(curCombo.type)) + ' • ' + (curCombo.dur||35) + 'm</span>' +
              (curCombo.src === 'user' ? '<span class="tg bg-teal-100 text-teal-900">✍️ Custom</span>' : curCombo.meta ? '<span class="tg bg-indigo-100 text-indigo-800">✨ ' + esc(curCombo.meta) + '</span>' : '') +
              (curFav ? '<span class="tg bg-emerald-100 text-emerald-900">Done ' + (curFav.timesDone||1) + '×</span>' : '') + '</div>' +
              '<div class="flex flex-wrap items-center gap-1">' +
                (combos.length > 1 ? '<button type="button" data-act="fam-combo-nav" data-d="-1" class="bg !py-0.5 !px-2 !text-[11px]">◀</button><span class="text-[11px] font-bold px-1">' + (cPos + 1) + '/' + combos.length + '</span><button type="button" data-act="fam-combo-nav" data-d="1" class="bg !py-0.5 !px-2 !text-[11px]">▶</button>' : '') +
                '<button type="button" data-act="fam-fav-tog" data-day="' + esc(d.id) + '" data-id="' + esc(curCombo.id) + '" class="' + (curFav ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + (curFav ? '⭐ Saved' : '☆ Do Again') + '</button>' +
                (curCombo.type === 'board_game' ? '<button type="button" data-act="fam-bg-reroll" class="bg !py-0.5 !px-2 !text-[11px]" title="Pick a different random game">🎲 Re-Roll</button>' : '') +
                '<button type="button" data-act="fam-combo-edit" data-idx="' + cPos + '" class="bg !py-0.5 !px-2 !text-[11px]" title="Edit text">✏️</button>' +
                '<button type="button" data-act="start-timer" data-dur="' + (curCombo.dur||35) + '" data-lbl="' + esc(typeLabel(curCombo.type)) + '" class="bd !py-0.5 !px-2.5 !text-[11px]">▶ ' + (curCombo.dur||35) + 'm</button>' +
                '<button type="button" data-act="fam-combo-push" data-idx="' + cPos + '" class="bp !py-0.5 !px-2.5 !text-[11px]">➕ To 4 Cards</button></div></div>' +
              '<div class="text-slate-800 leading-relaxed whitespace-pre-wrap">' + esc(curCombo.text) + '</div>' +
              (curFav && curFav.note ? '<div class="text-[11px] text-amber-950 bg-white/80 border border-amber-200 rounded-lg px-2 py-1"><strong>💡 Family Tip:</strong> ' + esc(curFav.note) + '</div>' : '') + '</div>') +
            libDrawer +
          '</div>' +
        '</section>' +
        '<section class="grid grid-cols-1 md:grid-cols-2 gap-3">' + cardsHtml + '</section>' +
        '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3.5"><div class="cd space-y-2"><h3 class="text-sm font-extrabold">📸 Today\'s Family Highlight (' + esc(d.shortDate) + ')</h3><textarea rows="3" data-fwin="1" placeholder="Favorite laugh, walk, or moment with your wife, Juandré, Divan &amp; Daniel today..." class="ta">' + esc((st.dayNotes[d.id]&&st.dayNotes[d.id].familyWin)||'') + '</textarea></div>' +
          '<div class="cd space-y-2"><h3 class="text-sm font-extrabold">🗓️ Family Memories Timeline (' + mems.length + ')</h3><div class="space-y-1.5 max-h-48 overflow-y-auto">' + (mems.length ? mems.map(function (m) { return '<div class="sc text-xs"><strong>' + esc(m.d.label + ' • ' + m.d.shortDate) + ':</strong> ' + esc(m.t) + '</div>'; }).join('') : '<div class="text-xs text-slate-400 py-4 text-center">Highlights logged on the left build your timeline here.</div>') + '</div></div></section>';
    };

  if (TELC._earlyFamHubRef && TELC._famHub && TELC._earlyFamHubRef !== TELC._famHub) {
    Object.assign(TELC._earlyFamHubRef, TELC._famHub);
  }

  TELC.registerActions({
    'ex-mode': function (el) { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), c = dayCfg(d), lg = exLog(d, c); c.exerciseMode = lg.mode = el.getAttribute('data-mode'); c.exerciseMin = lg.min = Number(el.getAttribute('data-min'))||45; TELC.saveState(); TELC.renderMain(); },
    'ex-sleep': function (el) { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()); exLog(d, dayCfg(d)).sleep = Number(el.getAttribute('data-v'))||4; delete TELC.state.exerciseAdvice[d.id]; TELC.saveState(); TELC.renderMain(); },
    'ex-rep': function (el) { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), lg = exLog(d, dayCfg(d)), f = el.getAttribute('data-f'); lg[f] = Math.max(0, (Number(lg[f])||0) + Number(el.getAttribute('data-d'))); TELC.saveState(); TELC.renderMain(); },
    'ex-done': function () { var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), lg = exLog(d, dayCfg(d)); TELC.state.dayHabits[d.id] = TELC.state.dayHabits[d.id]||{}; var nx = !lg.logged; lg.logged = TELC.state.dayHabits[d.id].fitness = nx; TELC.saveState(); TELC.renderMain(); },
    'ex-adapt': function () {
        var d = (TELC.getActivePillarDay ? TELC.getActivePillarDay() : curDay()), lg = exLog(d, dayCfg(d));
        TELC.callAI({ taskId:'ex-ai', maxTokens:380, system:'Concise 42yo dad fitness coach (Crosstrainer + Power Tower). Give a 4-bullet workout (<95 words) matched to sleep score.', prompt:'Day: '+d.label+', Sleep: '+lg.sleep+'/5, Mode: '+lg.mode+' ('+lg.min+'m).' }, function (txt) {
          TELC.state.exerciseAdvice[d.id] = txt || 'Steady 20m Zone 2 Crosstrainer + 3 clean Power Tower supersets leaving 2 reps in reserve.'; TELC.saveState(); TELC.renderMain();
        });
      },
    /* __V225_FAMILY_ACTIONS__ */
      /* __V236_MP3_TIME_AWARE_FAMILY_STUDIO__ */
      'fam-tog-auto-ai': function () {
        var next = !(TELC.aiCfg && TELC.aiCfg.famAutoAi);
        if (TELC.aiCfg) TELC.aiCfg.famAutoAi = next;
        try {
          var cur = JSON.parse(window.localStorage.getItem('telc_personal_ai_v1') || '{}');
          cur.famAutoAi = next; (TELC.SafeStorage ? TELC.SafeStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)) : localStorage.setItem('telc_personal_ai_v1', JSON.stringify(cur)));
        } catch (e) {}
        TELC.showToast(next ? '⚡ Family Auto-AI: ON' : '⚡ Family Auto-AI: OFF', next ? 'Auto-personalises your 4 cards on first visit each day.' : 'Uses instant daily rotation until you tap AI Refresh.', false);
        TELC.renderMain();
      },
    'fam-ai-daily': function (_el, _ev, isSilentAuto) {
        if (TELC.isBusy('fam-daily-plan')) return;
        var FH = TELC._famHub, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), cfg = dayCfg(d), st = TELC.state;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { if (!isSilentAuto) TELC.openAiModal(); return; }
        var pNotes = st.familyPersonNotes[d.id] || {}, fChk = st.familyChecks[d.id] || {};
        var sleepSc = (st.exerciseLogs && st.exerciseLogs[d.id] && st.exerciseLogs[d.id].sleep) || 4;
        var tCtx = FH.getTimeAndDaylightContext(d);
        var hist = FH.collectRecentHistoryAndTropes(d, '');
        var sys = 'Warm, practical Christian marriage & fatherhood coach for a 42yo dad in Burglesum, Bremen with his wife and 3 sons: Juandré (12y), Divan (8y), and Daniel (5m baby). ' +
          'TIME & DAYLIGHT RULE: ' + tCtx.promptRule + ' ' +
          (hist.bannedTropes.length ? ('BANNED OVERUSED CLICHÉS (DO NOT MENTION): ' + hist.bannedTropes.join(', ') + '. ') : '') +
          'Return ONLY valid JSON: {"wife":{"tasks":["task1","task2","task3"],"idea":"1-line spotlight tip"},"son12":{"tasks":["...3"],"idea":"..."},"son8":{"tasks":["...3"],"idea":"..."},"baby5m":{"tasks":["...3"],"idea":"..."}}. Keep each task concise (<14 words), concrete, unplugged, and distinct.';
        var pr = 'Date: ' + d.shortDate + (d.isHoliday ? ' (' + d.holidayName + ')' : '') + ' | Time Window: ' + tCtx.badge + ' | Planned Family Time: ' + (cfg.familyMin || 150) + 'm | Baby-Night Sleep: ' + sleepSc + '/5.\nPersonal Notes: ' + JSON.stringify(pNotes) + (hist.texts.length ? '\nDo NOT repeat recent tasks: ' + hist.texts.slice(-16).join(' ; ') : '') + (TELC.FamLocGames ? '\n' + TELC.FamLocGames.promptContext() : '');
        TELC.callAI({ taskId:'fam-daily-plan', expectJson:true, temp:0.7, maxTokens:2200, system:sys, prompt:pr }, function (js, err) {
          if (!js || typeof js !== 'object' || !js.wife) {
            if (!isSilentAuto) TELC.showToast('Family AI Notice', err || 'Kept curated daily rotation.', false);
            return;
          }
          var members = {};
          FH.FAM_META.forEach(function (m, idx) {
            var curP = FH.getMemberPlan(d, m, idx), inc = js[m.key] || {};
            var incT = Array.isArray(inc.tasks) ? inc.tasks : [];
            var mergedTasks = [0, 1, 2].map(function (slot) {
              return fChk[m.key + '_' + slot] ? curP.tasks[slot] : String(incT[slot] || curP.tasks[slot]).trim();
            });
            members[m.key] = { tasks:mergedTasks, idea:String(inc.idea || curP.idea).trim() };
          });
          st.familyDailyPlans = st.familyDailyPlans || {};
          var meta = (TELC.aiCfg && TELC.aiCfg.lastModel) ? (TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
          st.familyDailyPlans[d.id] = { updatedAt:Date.now(), aiMeta:meta, members:members };
          if (st.familyExtraTasks && st.familyExtraTasks[d.id]) st.familyExtraTasks[d.id].hiddenBase = {};
          var pKeys = Object.keys(st.familyDailyPlans).sort();
          while (pKeys.length > 21) delete st.familyDailyPlans[pKeys.shift()];
          TELC.saveState(true); TELC.renderMain();
          if (!isSilentAuto) TELC.showToast('✨ 4 Family Cards Personalised', 'Time-of-day & weather calibrated; checked items preserved.', false);
        });
      },
    'fam-mem-ai': function (el) {
        var mk = (el && el.getAttribute('data-m')) || 'wife', tid = 'fam-mem-' + mk;
        if (TELC.isBusy(tid)) return;
        var FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var mObj = FH.FAM_META.filter(function (x) { return x.key === mk; })[0] || FH.FAM_META[0];
        var tCtx = FH.getTimeAndDaylightContext(d);
        var hist = FH.collectRecentHistoryAndTropes(d, mk);
        var typeList = FH.MEMBER_ACT_TYPES[mk] || FH.MEMBER_ACT_TYPES.wife;
        var pickedKey = FH.ui.memTypes[mk] || 'mixed';
        var typeObj = typeList.filter(function (o) { return o[0] === pickedKey; })[0] || typeList[0];
        /* When 'mixed' is selected, pick a concrete non-mixed category randomly so AI explores diverse angles! */
        var effTypeObj = pickedKey === 'mixed'
          ? typeList[1 + Math.floor(Math.random() * Math.max(1, typeList.length - 1))]
          : typeObj;
        var note = (st.familyPersonNotes[d.id] && st.familyPersonNotes[d.id][mk]) || '';

        var stageCandidate = function (txt, isAi) {
          FH.ui.stagedMember[mk] = {
            text: txt,
            src: isAi ? 'ai' : 'curated',
            typeKey: effTypeObj[0],
            typeLbl: effTypeObj[1].replace(/^[^\s]+\s+/, ''),
            windowLbl: tCtx.badge
          };
          TELC.renderMain();
        };

        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          stageCandidate(FH.pickTimeSafeFallback(mk, tCtx, hist), false);
          return;
        }

        var sys = 'Practical Christian husband & fatherhood coach in Burglesum, Bremen. Suggest ONE specific, fresh, actionable micro-activity (<17 words, plain single sentence, no quotes or bullets) for: ' + mObj.role + '.\n' +
          'ACTIVITY FOCUS: ' + effTypeObj[1] + ' (' + effTypeObj[2] + ').\n' +
          'STRICT TIME & DAYLIGHT CONSTRAINT: ' + tCtx.promptRule + '\n' +
          'ANTI-CLICHÉ BAN: Never repeat or paraphrase any of these overused tropes: ' +
          (hist.bannedTropes.length ? hist.bannedTropes.join(', ') + ', ' : '') +
          'tea in bed, hide chocolate, blanket fort, shadow theater, long bath' + (tCtx.isAfterDark ? ', Knoops Park, outdoor parks' : '') + '.';

        var pr = 'Date: ' + d.shortDate + ' | Local Clock: ' + tCtx.badge +
          (tCtx.wxBadge ? (' | Weather: ' + tCtx.wxBadge) : '') +
          (note ? (' | Dad Note: ' + note) : '') +
          '\nAlready done / rejected (DO NOT REPEAT OR REWORD): ' + hist.texts.slice(-18).join(' | ');

        TELC.callAI({
          taskId: 'fam-cand-ai',
          temp: 0.85,
          maxTokens: 160,
          system: sys,
          prompt: pr
        }, function (txt, err) {
          var clean = String(txt || '').replace(/^[\s\-*•"']+|["'\s]+$/g, '').split('\n')[0].trim();
          if (!clean || err || FH.isCandidateBlocked(clean, hist, tCtx)) {
            stageCandidate(FH.pickTimeSafeFallback(mk, tCtx, hist), false);
          } else {
            stageCandidate(clean, true);
          }
        });
      },
    'fam-mem-accept': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub, st = TELC.state;
        var cand = FH.ui.stagedMember[mk];
        if (!cand || !cand.text) return;
        var d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        st.familyExtraTasks = st.familyExtraTasks || {};
        st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        st.familyExtraTasks[d.id][mk] = st.familyExtraTasks[d.id][mk] || [];
        st.familyExtraTasks[d.id][mk].push({
          id: 'ft_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          text: cand.text,
          src: 'ai',
          updatedAt: Date.now()
        });
        delete FH.ui.stagedMember[mk];
        TELC.saveState(true);
        TELC.renderMain();
        TELC.showToast('✅ Activity Added', 'Added to ' + mk.toUpperCase() + ' checklist for ' + d.shortDate + '.', false);
      },
    'fam-mem-reject': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub;
        var cand = FH.ui.stagedMember[mk];
        if (cand && cand.text) FH.recordRejectedIdea(mk, cand.text);
        delete FH.ui.stagedMember[mk];
        if (TELC.actions['fam-mem-ai']) TELC.actions['fam-mem-ai'](el);
      },
    'fam-mem-dismiss': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub;
        var cand = FH.ui.stagedMember[mk];
        if (cand && cand.text) FH.recordRejectedIdea(mk, cand.text);
        delete FH.ui.stagedMember[mk];
        TELC.renderMain();
      },
    'fam-dedupe-card': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub, st = TELC.state;
        var d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var list = (st.familyExtraTasks && st.familyExtraTasks[d.id] && st.familyExtraTasks[d.id][mk]) || [];
        if (list.length < 2) return;
        var fChk = (st.familyChecks && st.familyChecks[d.id]) || {};
        var ordered = list.filter(function (x) { return x && !x.deleted; }).slice().sort(function (a, b) {
          return (fChk[b.id] ? 1 : 0) - (fChk[a.id] ? 1 : 0);
        });
        var kept = [], removed = 0;
        ordered.forEach(function (it) {
          var dup = kept.some(function (k) { return FH.jaccardOverlap(it.text, k.text) >= 0.52; });
          if (dup) removed++;
          else kept.push(it);
        });
        st.familyExtraTasks[d.id][mk] = kept;
        TELC.saveState(true);
        TELC.renderMain();
        TELC.showToast('🧹 Cleaned ' + removed + ' Duplicate(s)', 'Kept unique & checked items intact.', false);
      },
    'fam-add-task': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var inp = document.querySelector('[data-fam-draft="' + mk + '"]');
        var txt = String((inp ? inp.value : FH.ui.drafts[mk]) || '').trim();
        if (!txt) { TELC.showToast('Enter Activity First', 'Type a custom task or activity before clicking + Add.', false); return; }
        st.familyExtraTasks = st.familyExtraTasks || {};
        st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        st.familyExtraTasks[d.id][mk] = st.familyExtraTasks[d.id][mk] || [];
        st.familyExtraTasks[d.id][mk].push({ id:'ft_' + Date.now() + '_' + Math.floor(Math.random() * 999), text:txt, src:'user', updatedAt:Date.now() });
        FH.ui.drafts[mk] = ''; TELC.saveState(true); TELC.renderMain();
        var nextIn = document.querySelector('[data-fam-draft="' + mk + '"]'); if (nextIn) nextIn.focus();
      },
    'fam-del-task': function (el) {
        var mk = el.getAttribute('data-m'), id = el.getAttribute('data-id'), st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        if (st.familyExtraTasks && st.familyExtraTasks[d.id] && Array.isArray(st.familyExtraTasks[d.id][mk])) {
          st.familyExtraTasks[d.id][mk] = st.familyExtraTasks[d.id][mk].filter(function (x) { return x && x.id !== id; });
        }
        if (st.familyChecks && st.familyChecks[d.id]) delete st.familyChecks[d.id][id];
        TELC.saveState(true); TELC.renderMain();
      },
    'fam-hide-base': function (el) {
        var ck = el.getAttribute('data-ck'), st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        st.familyExtraTasks = st.familyExtraTasks || {};
        st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        st.familyExtraTasks[d.id].hiddenBase = st.familyExtraTasks[d.id].hiddenBase || {};
        st.familyExtraTasks[d.id].hiddenBase[ck] = true;
        TELC.saveState(true); TELC.renderMain();
      },
    'fam-pin-text': function (el) {
        var mk = el.getAttribute('data-m') || 'wife', txt = String(el.getAttribute('data-txt') || '').trim(), st = TELC.state;
        if (!txt) return;
        st.familyPinnedTasks = st.familyPinnedTasks || {};
        var list = st.familyPinnedTasks[mk] = st.familyPinnedTasks[mk] || [];
        if (list.some(function (x) { return !x.deleted && String(x.text || '').toLowerCase() === txt.toLowerCase(); })) {
          TELC.showToast('Already Pinned', 'This task is already in your daily routine for this card.', false); return;
        }
        list.push({ id:'fp_' + Date.now() + '_' + Math.floor(Math.random() * 999), text:txt, updatedAt:Date.now() });
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('📌 Pinned to Daily Routine', 'Appears fresh every day until unpinned.', false);
      },
    'fam-unpin': function (el) {
        var mk = el.getAttribute('data-m'), id = el.getAttribute('data-id'), st = TELC.state;
        if (st.familyPinnedTasks && Array.isArray(st.familyPinnedTasks[mk])) {
          st.familyPinnedTasks[mk] = st.familyPinnedTasks[mk].filter(function (x) { return x && x.id !== id; });
          TELC.saveState(true); TELC.renderMain();
        }
      },
    'fam-combo-type': function (el) { TELC._famHub.ui.cType = el.getAttribute('data-t') || 'mom_relief'; TELC.renderMain(); },
    'fam-combo-dur': function (el) { TELC._famHub.ui.cDur = Number(el.getAttribute('data-dur')) || 35; TELC.renderMain(); },
    'fam-combo-nav': function (el) {
        var FH = TELC._famHub, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), list = FH.getComboList(d);
        if (!list.length) return;
        var cur = Number(FH.ui.cIdx[d.id]) || 0;
        FH.ui.cIdx[d.id] = (cur + (Number(el.getAttribute('data-d')) || 1) + list.length) % list.length;
        TELC.renderMain();
      },
    'fam-combo-push': function (el) {
        var FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var item = FH.getComboList(d)[Number(el.getAttribute('data-idx')) || 0]; if (!item) return;
        var shortTxt = String(item.text || '').split('\n')[0].slice(0, 96) + (String(item.text || '').length > 96 ? '…' : '');
        st.familyExtraTasks = st.familyExtraTasks || {};
        var dayMap = st.familyExtraTasks[d.id] = st.familyExtraTasks[d.id] || {};
        var targets = item.type === 'mom_relief'
          ? [['wife','☕ Enjoy ' + (item.dur||35) + 'm uninterrupted quiet rest (Dad has Juandré, Divan & Daniel)'],['son12',shortTxt],['son8',shortTxt],['baby5m',shortTxt]]
          : [['wife',shortTxt],['son12',shortTxt],['son8',shortTxt],['baby5m',shortTxt]];
        targets.forEach(function (pair, idx) {
          dayMap[pair[0]] = dayMap[pair[0]] || [];
          dayMap[pair[0]].push({ id:'ft_' + Date.now() + '_' + idx + '_' + Math.floor(Math.random() * 99), text:pair[1], src:'ai', updatedAt:Date.now() });
        });
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('➕ Added to All 4 Cards', 'Check off as you enjoy the activity together!', false);
      },
    /* __V226_FAMILY_ACTIONS__ */
      'fam-own-tog': function () {
        var FH = TELC._famHub, FL = TELC.FamLocGames, ui = FH.ui;
        ui.ownOpen = !ui.ownOpen; ui.editId = '';
        if (ui.ownOpen && !ui.ownText && ui.cType === 'board_game' && ui.bgPick !== 'random' && FL) {
          var g = FL.getGames(false).filter(function (x) { return x.id === ui.bgPick; })[0];
          if (g) ui.ownText = '🎲 Family Board Game: ' + g.name + ' — ';
        }
        TELC.renderMain();
      },
    'fam-own-cancel': function () { var ui = TELC._famHub.ui; ui.ownOpen = false; ui.ownText = ''; ui.editId = ''; TELC.renderMain(); },
    'fam-combo-edit': function (el) {
        var FH = TELC._famHub, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay()), it = FH.getComboList(d)[Number(el.getAttribute('data-idx')) || 0];
        if (!it) return;
        FH.ui.ownOpen = true; FH.ui.editId = it.id; FH.ui.ownText = it.text || ''; FH.ui.cType = it.type || FH.ui.cType; FH.ui.cDur = it.dur || FH.ui.cDur;
        TELC.renderMain();
      },
    'fam-own-save': function () {
        var FH = TELC._famHub, FL = TELC.FamLocGames, ui = FH.ui, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var ta = document.getElementById('fam-own-ta'), txt = String((ta ? ta.value : ui.ownText) || '').trim();
        if (!txt) { TELC.showToast('Write Activity First', 'Enter your combined family activity idea before saving.', false); return; }
        st.familyComboHistory = st.familyComboHistory || {};
        var raw = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice(), now = Date.now(), saved = null;
        if (ui.editId) {
          raw.forEach(function (x) { if (x && x.id === ui.editId) { x.text = txt; x.type = ui.cType; x.dur = ui.cDur; x.updatedAt = now; saved = x; } });
        }
        if (!saved) {
          saved = { id:'fc_' + now + '_' + Math.floor(Math.random()*99), type:ui.cType, dur:ui.cDur, text:txt, src:'user', meta:'', updatedAt:now, deleted:false };
          raw.unshift(saved); ui.cIdx[d.id] = 0;
        }
        st.familyIdea[d.id] = txt;
        if (ui.ownStar && FL) {
          st.familyComboFavorites = st.familyComboFavorites || [];
          var sg = FL.sig(saved.type, txt), ex = st.familyComboFavorites.filter(function (f) { return f && f.sig === sg; })[0];
          if (ex) { ex.deleted = false; ex.text = txt; ex.updatedAt = now; }
          else st.familyComboFavorites.unshift({ id:'fav_' + now, sig:sg, type:saved.type, dur:saved.dur, text:txt, note:'', src:'user', timesDone:1, lastDoneDate:d.id, updatedAt:now, deleted:false });
        }
        ui.ownOpen = false; ui.ownText = ''; ui.ownStar = false; ui.editId = '';
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('✍️ Custom Activity Saved', 'Ready on today\'s card!', false);
      },
    'fam-bg-play-now': function () {
        var FH = TELC._famHub, FL = TELC.FamLocGames, ui = FH.ui, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var games = FL ? FL.getGames(true) : [];
        if (!games.length) { TELC.showToast('Board Games Shelf Empty', 'Add your family board games in ⚙️ Settings → 🏡 Location & Games first!', false); if (TELC.actions['fl-open-settings']) TELC.actions['fl-open-settings'](); return; }
        var g = ui.bgPick !== 'random' ? games.filter(function (x) { return x.id === ui.bgPick; })[0] : null;
        if (!g) g = FL.pickRandomGame(ui.cDur);
        var dur = Number(g.durTag) || ui.cDur || 35, now = Date.now();
        var txt = '🎲 Board Game Session: ' + g.name + ' (' + dur + 'm • ' + (g.vibe||'Family') + ') — Juandré & Divan set up the board while baby Daniel joins nearby on the playmat!';
        st.familyComboHistory = st.familyComboHistory || {};
        var arr = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice();
        arr.unshift({ id:'fc_' + now, type:'board_game', dur:dur, text:txt, gameName:g.name, src:'user', meta:'Shelf Pick', updatedAt:now, deleted:false });
        st.familyIdea[d.id] = txt; ui.cIdx[d.id] = 0;
        TELC.saveState(true); TELC.renderMain();
      },
    'fam-bg-reroll': function () { TELC._famHub.ui.cType = 'board_game'; TELC._famHub.ui.bgPick = 'random'; TELC.actions['fam-idea'](); },
    'fam-lib-tog': function () { TELC._famHub.ui.libOpen = !TELC._famHub.ui.libOpen; TELC.renderMain(); },
    'fam-lib-tab': function (el) { TELC._famHub.ui.libTab = el.getAttribute('data-tab') || 'fav'; TELC.renderMain(); },
    'fam-fav-tog': function (el) {
        var FH = TELC._famHub, FL = TELC.FamLocGames, st = TELC.state, dayId = el.getAttribute('data-day'), id = el.getAttribute('data-id');
        var list = (dayId && st.familyComboHistory && st.familyComboHistory[dayId]) ? st.familyComboHistory[dayId] : FH.getComboList(TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var it = (list || []).filter(function (x) { return x && x.id === id; })[0]; if (!it || !FL) return;
        st.familyComboFavorites = st.familyComboFavorites || [];
        var sg = FL.sig(it.type, it.text), ex = st.familyComboFavorites.filter(function (f) { return f && f.sig === sg; })[0], now = Date.now();
        if (ex && !ex.deleted) { ex.deleted = true; ex.updatedAt = now; TELC.showToast('Removed from Do Again', 'Unstarred from favorites.', false); }
        else if (ex) { ex.deleted = false; ex.updatedAt = now; TELC.showToast('⭐ Saved to Do Again!', 'Restored to your permanent favorites shelf.', false); }
        else { st.familyComboFavorites.unshift({ id:'fav_' + now + '_' + Math.floor(Math.random()*99), sig:sg, type:it.type||'mom_relief', dur:it.dur||35, text:it.text, note:'', gameName:it.gameName||'', src:it.src||'ai', timesDone:1, lastDoneDate:dayId||curDay().id, updatedAt:now, deleted:false }); TELC.showToast('⭐ Saved to "Do Again"!', 'Stored permanently in your family favorites library.', false); }
        TELC.saveState(true); TELC.renderMain();
      },
    'fam-fav-unstar': function (el) {
        var fid = el.getAttribute('data-fid');
        (TELC.state.familyComboFavorites || []).forEach(function (f) { if (f && f.id === fid) { f.deleted = true; f.updatedAt = Date.now(); } });
        TELC.saveState(true); TELC.renderMain();
      },
    'fam-fav-note-tog': function (el) { var ui = TELC._famHub.ui, fid = el.getAttribute('data-fid'); ui.favNoteId = ui.favNoteId === fid ? '' : fid; TELC.renderMain(); },
    'fam-fav-note-save': function (el) {
        var fid = el.getAttribute('data-fid'), inp = document.getElementById('fam-fav-note-in'), val = inp ? inp.value.trim() : '';
        (TELC.state.familyComboFavorites || []).forEach(function (f) { if (f && f.id === fid) { f.note = val; f.updatedAt = Date.now(); } });
        TELC._famHub.ui.favNoteId = ''; TELC.saveState(true); TELC.renderMain();
      },
    'fam-do-today': function (el) {
        var FH = TELC._famHub, FL = TELC.FamLocGames, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var kind = el.getAttribute('data-kind'), id = el.getAttribute('data-id'), dayId = el.getAttribute('data-day'), srcItem = null;
        if (kind === 'fav') srcItem = (st.familyComboFavorites || []).filter(function (f) { return f && f.id === id; })[0];
        else srcItem = ((st.familyComboHistory && st.familyComboHistory[dayId]) || []).filter(function (x) { return x && x.id === id; })[0];
        if (!srcItem) return;
        var now = Date.now(), fav = FL ? FH.findFav(srcItem.type, srcItem.text) : null;
        if (fav && fav.lastDoneDate !== d.id) { fav.timesDone = (Number(fav.timesDone) || 1) + 1; fav.lastDoneDate = d.id; fav.updatedAt = now; }
        st.familyComboHistory = st.familyComboHistory || {};
        var arr = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice();
        arr.unshift({ id:'fc_' + now, type:srcItem.type||'mom_relief', dur:srcItem.dur||35, text:srcItem.text, src:srcItem.src||'user', meta:'Replayed', updatedAt:now, deleted:false });
        st.familyIdea[d.id] = srcItem.text; FH.ui.cIdx[d.id] = 0;
        TELC.saveState(true); TELC.renderMain();
        TELC.showToast('🚀 Slotted for Today!', 'Loaded onto today\'s Combined Activity card.', false);
      },
    'fam-hist-del-ask': function (el) { TELC._famHub.ui.delAskId = el.getAttribute('data-id') || ''; TELC.renderMain(); },
    'fam-hist-del-no': function () { TELC._famHub.ui.delAskId = ''; TELC.renderMain(); },
    'fam-hist-del-yes': function (el) {
        var dayId = el.getAttribute('data-day'), id = el.getAttribute('data-id'), st = TELC.state;
        if (st.familyComboHistory && Array.isArray(st.familyComboHistory[dayId])) {
          st.familyComboHistory[dayId].forEach(function (x) { if (x && x.id === id) { x.deleted = true; x.updatedAt = Date.now(); } });
        }
        TELC._famHub.ui.delAskId = ''; TELC.saveState(true); TELC.renderMain();
      },
    'fam-idea': function () {
        if (TELC.isBusy('fam-ai')) return;
        var FH = TELC._famHub, FL = TELC.FamLocGames, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var tp = FH.COMBO_TYPES.filter(function (x) { return x[0] === FH.ui.cType; })[0] || FH.COMBO_TYPES[0], dur = FH.ui.cDur || 35;
        var tCtx = FH.getTimeAndDaylightContext(d);
        var hist = FH.collectRecentHistoryAndTropes(d, '');
        var loc = FL ? FL.getLoc() : {}, area = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen', wx = FL ? FL.getWeather(true) : null, ctx = FL ? FL.promptContext() : '';
        var games = FL ? FL.getGames(true) : [], chosenGame = null, bonusGame = null;

        if (tp[0] === 'board_game') {
          if (!games.length) { TELC.showToast('Add Your Board Games First', 'Opening Settings → 🏡 Location & Games so you can add your shelf!', false); if (TELC.actions['fl-open-settings']) TELC.actions['fl-open-settings'](); return; }
          chosenGame = FH.ui.bgPick !== 'random' ? games.filter(function (g) { return g.id === FH.ui.bgPick; })[0] : null;
          if (!chosenGame) chosenGame = FL.pickRandomGame(dur);
        } else if (tp[0] === 'surprise' && games.length && FL) {
          bonusGame = FL.pickRandomGame(dur);
        }

        var darkOrWet = Boolean(tCtx.isAfterDark || tCtx.wet || tCtx.bucket === 'evening' || tCtx.bucket === 'night');
        var wxHint = wx ? (' [' + wx.badge + ']') : '';
        var offMap = {
          mom_relief: '☕ Mom-Relief Mission (' + dur + 'm • ' + tCtx.badge + '): ' + (darkOrWet
            ? 'Run a downstairs Lego bridge & card tournament with Juandré (12) and Divan (8) while baby Daniel (5m) plays on the rug right beside you — Mom gets ' + dur + 'm of closed-door quiet rest!'
            : 'Pop Daniel (5m) in the front carrier and lead Juandré & Divan on a brisk neighborhood compass/landmark walk around ' + area + ' so Mom gets ' + dur + 'm of quiet house peace!'),
          local_area: '🗺️ Local Bremen Outing (' + dur + 'm • ' + area + wxHint + '): ' + (darkOrWet
            ? 'Head to a warm indoor Bremen-Nord / Bremen venue (Stadtbibliothek Vegesack/Am Wall, Freizeitbad Vegesack warm baby pool, or Universum) — stroller/baby-change ready!'
            : 'Daylight family loop around ' + area + ' — Juandré & Divan lead route navigation while Daniel rides comfortably in the stroller/carrier.'),
          board_game: '🎲 Family Board Game (' + dur + 'm): Play "' + (chosenGame ? chosenGame.name : 'Family Shelf Pick') + '"! Juandré & Divan set up a team or handicap twist while Daniel relaxes right beside the table on his playmat.',
          surprise: '✨ Time-Smart Option A (' + dur + 'm • ' + tCtx.badge + '): ' + (darkOrWet ? 'Kitchen waffle/toastie team challenge + table trivia round with Juandré & Divan (Daniel in high-chair/playmat).' : 'Daylight backyard/street scooter & stopwatch relay with Juandré & Divan while Daniel watches from the carrier.') +
            (bonusGame ? ('\n🎲 Option B (Shelf Pick): Pull "' + bonusGame.name + '" (' + (bonusGame.durTag||35) + 'm) off your shelf!') : ''),
          indoor: '🏠 Indoor Team Mission (' + dur + 'm): Paper-tower load test or charades/trivia tournament (Juandré & Divan vs. Parents) while Daniel enjoys tummy-time beside you.',
          outdoor: darkOrWet
            ? '🌆 After-Dark / Rain Pivot (' + dur + 'm): Since it is dark/wet outside (' + tCtx.hmStr + '), run a 10-minute flashlight balcony/porch weather observation + warm indoor hallway target relay!'
            : '🌲 Daylight Fresh-Air Loop (' + dur + 'm • ' + area + '): Stroller/carrier walk before ' + tCtx.sunsetHm + ' sunset — Juandré tracks pace, Divan spots 5 nature/architecture details.',
          build: '🛠️ Engineering & Build Challenge (' + dur + 'm): Span a 40cm gap between two chairs using Lego, Kapla, or folded paper to hold a toy car — Juandré & Divan engineer, Daniel watches nearby.',
          faith_story: '📖 Story & Gratitude Circle (' + dur + 'm): Share High/Low/God\'s Mercy from today, co-tell a 3-brother courage story, and pray a brief blessing over Mom, Juandré, Divan & Daniel.'
        };

        var stageCombo = function (txt, meta) {
          FH.ui.stagedCombo = {
            type: tp[0],
            dur: dur,
            text: txt,
            gameName: chosenGame ? chosenGame.name : '',
            meta: meta || '',
            windowLbl: tCtx.badge
          };
          TELC.renderMain();
        };

        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          stageCombo(offMap[tp[0]] || offMap.mom_relief, 'Curated Time-Smart');
          return;
        }

        var extraSpec = tp[0] === 'board_game' && chosenGame
          ? ('Chosen Board Game from our shelf: "' + chosenGame.name + '" (' + (chosenGame.vibe||'Family') + '). Design a fun ' + dur + 'm family setup/team twist for Juandré (12) & Divan (8), how Wife joins or rests, and how baby Daniel (5m) is included nearby.')
          : tp[0] === 'surprise' && bonusGame
            ? ('Give TWO crisp options (<95 words total): Option A = a time-of-day & weather-smart activity; Option B = playing our randomised shelf board game "' + bonusGame.name + '" with a fun brother twist!')
            : tp[0] === 'local_area'
              ? ('Suggest a real, open, time-appropriate family venue or outing in/around ' + area + ' matched strictly to current clock time (' + tCtx.badge + '), live weather, and stroller/carrier practicality for baby Daniel (5m) + Juandré (12) & Divan (8). If after sunset/evening, ONLY suggest open indoor evening-appropriate spots or planning tomorrow\'s outing!')
              : ('Match current time (' + tCtx.badge + ') & weather in ' + area + ' and explain how Juandré (12), Divan (8), and baby Daniel (5m) participate.');

        var sys = 'Practical Christian dad coach in Burglesum, Bremen with wife and 3 sons: Juandré (12y), Divan (8y), and Daniel (5m baby). Suggest a ' + dur + '-minute activity (<90 words) for mode "' + tp[1] + '". ' +
          'STRICT TIME & DAYLIGHT RULE: ' + tCtx.promptRule + ' ' +
          (hist.bannedTropes.length ? ('DO NOT use overused clichés: ' + hist.bannedTropes.join(', ') + ', blanket fort, shadow theater. ') : 'Avoid clichés like blanket fort or shadow theater. ') +
          extraSpec;

        TELC.callAI({
          taskId: 'fam-ai',
          useSearch: (tp[0] === 'local_area'),
          temp: 0.78,
          maxTokens: (dur >= 60 || bonusGame || tp[0] === 'local_area') ? 520 : 340,
          system: sys,
          prompt: 'Date: ' + d.shortDate + (d.isHoliday ? ' (' + d.holidayName + ')' : '') + ' | Clock: ' + tCtx.badge + ' | ' + ctx + (hist.texts.length ? ' | Do NOT repeat: ' + hist.texts.slice(-10).join(' | ') : '')
        }, function (txt, err) {
          var clean = (txt && !err) ? txt.trim() : '';
          var meta = (clean && TELC.aiCfg && TELC.aiCfg.lastModel) ? ((tp[0] === 'local_area' ? '🔍 ' : '') + TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
          if (!clean || FH.isCandidateBlocked(clean, hist, tCtx)) {
            stageCombo(offMap[tp[0]] || offMap.mom_relief, 'Time-Safe Fallback');
          } else {
            stageCombo(clean, meta);
          }
        });
      },
    'fam-combo-accept': function (el) {
        var FH = TELC._famHub, st = TELC.state, d = (TELC.getLifeDayObj ? TELC.getLifeDayObj() : curDay());
        var cand = FH.ui.stagedCombo;
        if (!cand || !cand.text) return;
        var alsoPush = (el && el.getAttribute('data-push') === '1');
        var now = Date.now();
        st.familyComboHistory = st.familyComboHistory || {};
        var arr = st.familyComboHistory[d.id] = (st.familyComboHistory[d.id] || FH.getComboList(d)).slice();
        arr.unshift({
          id: 'fc_' + now,
          type: cand.type,
          dur: cand.dur,
          text: cand.text,
          gameName: cand.gameName || '',
          src: 'ai',
          meta: cand.meta || '',
          updatedAt: now,
          deleted: false
        });
        if (arr.length > 10) arr.length = 10;
        var dKeys = Object.keys(st.familyComboHistory).sort();
        while (dKeys.length > 35) delete st.familyComboHistory[dKeys.shift()];
        st.familyIdea[d.id] = cand.text;
        FH.ui.cIdx[d.id] = 0;
        FH.ui.stagedCombo = null;
        TELC.saveState(true);
        if (alsoPush && TELC.actions['fam-combo-push']) {
          TELC.actions['fam-combo-push']({ getAttribute: function () { return '0'; } });
        } else {
          TELC.renderMain();
          TELC.showToast('✅ Combined Activity Accepted', 'Saved to today\'s Family Studio card.', false);
        }
      },
    'fam-combo-reject': function () {
        var FH = TELC._famHub;
        if (FH.ui.stagedCombo && FH.ui.stagedCombo.text) {
          FH.recordRejectedIdea('combo', FH.ui.stagedCombo.text);
        }
        FH.ui.stagedCombo = null;
        if (TELC.actions['fam-idea']) TELC.actions['fam-idea']();
      },
    'fam-combo-dismiss': function () {
        var FH = TELC._famHub;
        if (FH.ui.stagedCombo && FH.ui.stagedCombo.text) {
          FH.recordRejectedIdea('combo', FH.ui.stagedCombo.text);
        }
        FH.ui.stagedCombo = null;
        TELC.renderMain();
      }
  });
})();
