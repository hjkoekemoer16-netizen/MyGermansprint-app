/* =====================================================================
   MODULE 33 (Standfest v24.0): "🗺️ TRIPS & TRAVEL" — UNIFIED COLLAPSIBLE
   SIDEBAR (PC & 3-STATE MOBILE) + BREMEN FREE -> €€€ EXPLORER & BUDGET AI
   - Strictly Sorted Cheapest (🟢 FREE €0) -> Most Expensive for Family of 5:
     2 Adults + Juandré (12y) + Divan (8y) + Baby Daniel (5m, €0 infant)
   - Hero controls, Burglesum Weather, Sub-Tabs, +Add Own Spot & Life Date
     housed cleanly inside the Collapsible Sidebar (zero top banner clutter!)
   ===================================================================== */
/* __V236_MP5_TRIPS_TRAVEL_BREMEN__ */
/* __V240_MP1_TRIPS_UNIFIED_SIDEBAR__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  TELC.v240SidebarTabs = TELC.v240SidebarTabs || {};
  TELC.v240SidebarTabs.trips = 1;

  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  var SEED_LOCAL_ACTIVITIES = [
    {
      id: 'tr_loc_1', scope: 'daily', areaKey: 'north', indoor: false, tags: ['fam5','outdoor','date'],
      title: 'Knoops Park & Lesum Riverbank Daylight Trail',
      where: 'Burglesum (6m walk)', travelMin: 6, durMin: 45, familyCostEur: 0,
      costNote: 'FREE (€0)',
      boysNote: 'Juandré & Divan: river ships, bridges & sculpture trail • Daniel: smooth paved stroller paths.',
      bestWindow: 'Daylight 09:00–sunset'
    },
    {
      id: 'tr_loc_2', scope: 'daily', areaKey: 'north', indoor: true, tags: ['fam5','indoor','older_boys'],
      title: 'Stadtbibliothek Vegesack / Am Wall — Kids, Comics & Maker Floor',
      where: 'Vegesack (10m) or Bremen City (24m RS1)', travelMin: 12, durMin: 60, familyCostEur: 0,
      costNote: 'FREE (€0 browsing & reading)',
      boysNote: 'Juandré & Divan: German/English comics, board games & science books • Daniel: warm indoor stroller & nursing corner.',
      bestWindow: 'Tue–Sat 10:00–18:00 (100% Rain-Proof)'
    },
    {
      id: 'tr_loc_3', scope: 'daily', areaKey: 'north', indoor: false, tags: ['fam5','outdoor','older_boys'],
      title: 'Vegesacker Hafen, Museumshaven Ships & Maritime Mile',
      where: 'Bremen-Vegesack (11m car/bus)', travelMin: 11, durMin: 60, familyCostEur: 0,
      costNote: 'FREE (€0 harbor walk)',
      boysNote: 'Juandré & Divan: historic tall ships, lock gates & Weser ferries • Daniel: flat promenade stroller loop.',
      bestWindow: 'Daylight mornings or afternoons'
    },
    {
      id: 'tr_loc_4', scope: 'daily', areaKey: 'city', indoor: false, tags: ['fam5','outdoor'],
      title: 'Bürgerpark Bremen Animal Enclosure, Forest Playgrounds & Lakes',
      where: 'Bremen-Schwachhausen (20m drive)', travelMin: 20, durMin: 90, familyCostEur: 0,
      costNote: 'FREE (€0 • voluntary donation box)',
      boysNote: 'Juandré & Divan: adventure playground, alpacas/deer & rowing lake • Daniel: flat forest stroller paths.',
      bestWindow: 'Daylight 09:00–sunset'
    },
    {
      id: 'tr_loc_5', scope: 'daily', areaKey: 'city', indoor: false, tags: ['fam5','outdoor','date'],
      title: 'Bremen Town Musicians, Roland, Market Square & Schnoor Alleys',
      where: 'Bremen Altstadt (22m RS1 train)', travelMin: 22, durMin: 90, familyCostEur: 0,
      costNote: 'FREE (€0 walking tour)',
      boysNote: 'Juandré & Divan: medieval narrowest-alley quest & Dom cathedral • Daniel: front carrier recommended in narrow Schnoor lanes.',
      bestWindow: 'Mornings or dry afternoons'
    },
    {
      id: 'tr_loc_6', scope: 'daily', areaKey: 'nearby', indoor: false, tags: ['fam5','outdoor'],
      title: 'Rhododendron-Park Bremen Outdoor Botanical Gardens',
      where: 'Bremen-Horn (22m drive)', travelMin: 22, durMin: 75, familyCostEur: 0,
      costNote: 'FREE (€0 outdoor park)',
      boysNote: 'Juandré & Divan: bonsai garden, giant trees & explorer paths • Daniel: quiet paved stroller avenues.',
      bestWindow: 'Daylight year-round (peak bloom Apr–Jun)'
    },
    {
      id: 'tr_loc_7', scope: 'daily', areaKey: 'nearby', indoor: false, tags: ['fam5','outdoor'],
      title: 'Weser Ferry Farge–Berne Ride & Dyke Sheep Walk',
      where: 'Bremen-Farge (16m drive)', travelMin: 16, durMin: 60, familyCostEur: 7,
      costNote: '~€7 foot/family ferry crossing',
      boysNote: 'Juandré & Divan: real river vehicle ferry & container ship spotting • Daniel: carrier/stroller roll-on deck.',
      bestWindow: 'Dry daylight hours'
    },
    {
      id: 'tr_loc_8', scope: 'daily', areaKey: 'north', indoor: true, tags: ['fam5','indoor','older_boys'],
      title: 'Freizeitbad Vegesack — Warm Baby Pool & Swim Lanes',
      where: 'Bremen-Vegesack (11m drive)', travelMin: 11, durMin: 105, familyCostEur: 17,
      costNote: '~€17 Family (Daniel €0 infant)',
      boysNote: 'Juandré & Divan: lap/diving & play pool • Daniel: warm shallow baby splash pool & family changing room.',
      bestWindow: 'Rainy or cold afternoons / weekends'
    },
    {
      id: 'tr_loc_9', scope: 'daily', areaKey: 'city', indoor: true, tags: ['fam5','indoor','older_boys'],
      title: 'Focke-Museum & Haus Riensberg Children\'s History Discovery',
      where: 'Bremen-Schwachhausen (21m drive)', travelMin: 21, durMin: 90, familyCostEur: 18,
      costNote: '~€18 Family Ticket (Daniel €0)',
      boysNote: 'Juandré & Divan: Hanseatic ships, armor, aircraft & thatched cottage • Daniel: elevator & baby-change equipped.',
      bestWindow: 'Tue–Sun 10:00–17:00 (Indoor)'
    },
    {
      id: 'tr_loc_10', scope: 'daily', areaKey: 'city', indoor: true, tags: ['fam5','indoor','older_boys'],
      title: 'Übersee-Museum Bremen (World Cultures & Natural History)',
      where: 'Next to Bremen Hbf (20m RS1 train)', travelMin: 20, durMin: 120, familyCostEur: 26,
      costNote: '~€26 Familienkarte (Daniel €0)',
      boysNote: 'Juandré & Divan: Oceania boats, dinosaur/whale skeletons & interactive stations • Daniel: full stroller elevator access.',
      bestWindow: 'Tue–Sun 10:00–17:00 (100% Rain-Proof)'
    },
    {
      id: 'tr_loc_11', scope: 'daily', areaKey: 'city', indoor: true, tags: ['fam5','indoor','older_boys'],
      title: 'Botanika — Tropical Butterfly House & Asian Greenhouses',
      where: 'Rhododendron-Park (22m drive)', travelMin: 22, durMin: 105, familyCostEur: 28,
      costNote: '~€28 Familienkarte (Daniel €0)',
      boysNote: 'Juandré & Divan: live free-flying butterflies, waterfall & discovery center • Daniel: warm tropical indoor paths.',
      bestWindow: 'Year-round indoor warmth (10:00–17:00)'
    },
    {
      id: 'tr_loc_12', scope: 'daily', areaKey: 'city', indoor: true, tags: ['fam5','indoor','older_boys'],
      title: 'Universum Bremen — 250+ Hands-On Engineering & Physics Exhibits',
      where: 'Uni Bremen (20m drive via A27)', travelMin: 20, durMin: 180, familyCostEur: 48,
      costNote: '~€48 Familienkarte (Daniel €0)',
      boysNote: 'Juandré & Divan: electricity, earthquake room, mechanics & sky tower • Daniel: Milky Way toddler/baby zone & quiet nursing room.',
      bestWindow: 'Half-day indoor science treat (10:00–18:00)'
    }
  ];

  var SEED_MONTHLY = [
    { id:'tr_mo_1',  months:[12,1], areaKey:'city', indoor:false, tags:['fam5','outdoor','date'], title:'Lichter der City & Winter Promenade Lights (Bremen Altstadt / Schlachte)', where:'Bremen Altstadt (22m RS1)', travelMin:22, durMin:75, familyCostEur:0, costNote:'FREE (€0 walk • optional €10 warm cocoa)', boysNote:'Festive winter illuminations along Weser & Wallanlagen; paved stroller walkways.', bestWindow:'Late afternoon 16:00–18:00' },
    { id:'tr_mo_2',  months:[1,2],  areaKey:'city', indoor:false, tags:['fam5','outdoor'], title:'Bremer Eiswette Tradition & Winter Weser Dyke Walk', where:'Osterdeich / Punkendeich (24m)', travelMin:24, durMin:60, familyCostEur:0, costNote:'FREE (€0 historic Bremen tradition)', boysNote:'Historic tailor-checks-if-Weser-freezes January custom + brisk river walk.', bestWindow:'Mid-January & winter weekends' },
    { id:'tr_mo_3',  months:[1,2,3,11,12], areaKey:'nearby', indoor:true, tags:['fam5','indoor','older_boys'], title:'Olantis Huntebad Oldenburg — Warm Family Lagoon & Slides', where:'Oldenburg (34m drive via A28)', travelMin:34, durMin:150, familyCostEur:29, costNote:'~€29 Family Tariff (Daniel €0)', boysNote:'32°C parent-baby paddling lagoon for Daniel + big water slides for Juandré & Divan.', bestWindow:'Cold winter weekends' },
    { id:'tr_mo_4',  months:[3,4],  areaKey:'nearby', indoor:false, tags:['fam5','outdoor'], title:'Fischerhude & Wümmewiesen Spring Stork & Meadow Walk', where:'Fischerhude (30m drive)', travelMin:30, durMin:90, familyCostEur:0, costNote:'FREE (€0 nature village walk)', boysNote:'Spot returning storks, wooden bridges & streams; flat stroller-friendly village lanes.', bestWindow:'Spring daylight weekends' },
    { id:'tr_mo_5',  months:[4,5],  areaKey:'city', indoor:false, tags:['fam5','outdoor'], title:'Osterwiese Family Stroll & Peak Rhododendron Bloom', where:'Bürgerweide / Horn (22m)', travelMin:22, durMin:90, familyCostEur:0, costNote:'FREE (€0 entry • set €15 treat budget if riding)', boysNote:'10,000 blooming azaleas/rhododendrons in Horn (€0) or afternoon family walk.', bestWindow:'April–May afternoons' },
    { id:'tr_mo_6',  months:[5,6,7,8,9], areaKey:'north', indoor:false, tags:['fam5','outdoor'], title:'Vegesacker Hafenfest / Kajenmarkt Maritime Weekend', where:'Vegesack / Schlachte (11–22m)', travelMin:15, durMin:90, familyCostEur:0, costNote:'FREE (€0 open-air maritime festival)', boysNote:'Live shanty music, rescue boats & harbor ships right near Burglesum.', bestWindow:'Daytime family hours' },
    { id:'tr_mo_7',  months:[6,7,8], areaKey:'nearby', indoor:false, tags:['fam5','outdoor'], title:'Stadtwaldsee (Unisee) & Werdersee Sandy Family Beach', where:'Bremen-Horn / Neustadt (20m)', travelMin:20, durMin:120, familyCostEur:0, costNote:'FREE (€0 lake beach & playground)', boysNote:'Shallow sandy splash edge, shade trees for Daniel\'s nap & swimming for Juandré & Divan.', bestWindow:'Sunny summer mornings/afternoons' },
    { id:'tr_mo_8',  months:[7,8],  areaKey:'north', indoor:false, tags:['fam5','outdoor'], title:'Knoops Park Summer Open-Air Klassik / Picnic Lawn', where:'Burglesum (6m walk)', travelMin:6, durMin:90, familyCostEur:0, costNote:'FREE (€0 outer park meadow picnic)', boysNote:'Bring a picnic blanket right in your home park in Burglesum.', bestWindow:'Summer early evenings' },
    { id:'tr_mo_9',  months:[9,10], areaKey:'nearby', indoor:false, tags:['fam5','outdoor'], title:'Teufelsmoor & Worpswede Autumn Peat-Boat / Moor Boardwalk', where:'Worpswede (26m drive)', travelMin:26, durMin:105, familyCostEur:0, costNote:'FREE (€0 moor boardwalk & observation tower)', boysNote:'Wooden bog boardwalks, lookout tower & autumn colors near Bremen-Nord.', bestWindow:'Crisp autumn weekends' },
    { id:'tr_mo_10', months:[10,11], areaKey:'city', indoor:false, tags:['fam5','outdoor'], title:'Bremer Freimarkt — Afternoon Family Walk & Kleine Freimarkt', where:'Bürgerweide / Marktplatz (22m RS1)', travelMin:22, durMin:90, familyCostEur:0, costNote:'FREE (€0 entry • optional €15 snack/ride cap)', boysNote:'Germany\'s oldest folk festival — visit early afternoon for calm family atmosphere.', bestWindow:'Late October 13:00–16:30' }
  ];

  var SEED_GETAWAYS = [
    {
      id: 'tr_gw_1', tripKind: 'day', transport: 'car', indoor: false,
      title: 'Cuxhaven Duhnen, Wadden Sea UNESCO Mudflats & Kugelbake Ship Point',
      distLabel: '55m drive via A27 (78 km)',
      transportEur: 18, activityEur: 0, foodEur: 16, lodgingEur: 0, familyCostEur: 34,
      boysNote: 'Juandré & Divan: low-tide crab & shell exploring + giant Elbe container ships passing Kugelbake • Daniel: paved promenade stroller + front carrier on tidal sand.',
      tip: 'Check Cuxhaven low-tide table before leaving; pack windbreakers, towels & thermos tea!'
    },
    {
      id: 'tr_gw_2', tripKind: 'day', transport: 'car', indoor: false,
      title: 'Lüneburger Heide — Pietzmoor Wooden Boardwalk & Wilseder Berg',
      distLabel: '65m drive via A27/A7 (88 km)',
      transportEur: 20, activityEur: 0, foodEur: 16, lodgingEur: 0, familyCostEur: 36,
      boysNote: 'Juandré & Divan: 5km loop across dramatic bog boardwalks, sundew plants & Heidschnucken sheep • Daniel: carrier for boardwalk, stroller on wide heathland tracks.',
      tip: '100% free nature entry (only ~€4 parking at Niederhaverbeck); bring a hearty home picnic.'
    },
    {
      id: 'tr_gw_3', tripKind: 'day', transport: 'car', indoor: false,
      title: 'Bremerhaven Zoo am Meer + Container-Ship Observation Lock',
      distLabel: '38m drive north via A27 (52 km)',
      transportEur: 14, activityEur: 32, foodEur: 18, lodgingEur: 0, familyCostEur: 64,
      boysNote: 'Juandré & Divan: underwater polar bear, seal & penguin viewing windows + free harbour lock bridge • Daniel: €0 infant entry, compact stroller-friendly zoo.',
      tip: 'Easy half-day trip from Burglesum — Daniel naps smoothly on the 38-minute A27 drive!'
    },
    {
      id: 'tr_gw_4', tripKind: 'day', transport: 'car', indoor: true,
      title: 'Klimahaus Bremerhaven 8° Ost (100% Rain-Proof World Expedition)',
      distLabel: '38m drive north via A27 (52 km)',
      transportEur: 15, activityEur: 56, foodEur: 18, lodgingEur: 0, familyCostEur: 89,
      boysNote: 'Juandré & Divan: trek through Swiss glacier, Saharan heat, tropical reef & Antarctica along 8° East • Daniel: €0 entry, full elevator routing & family rest zones.',
      tip: 'Top rainy/winter day trip in Northern Germany; book Familienkarte online for fastest entry.'
    },
    {
      id: 'tr_gw_5', tripKind: 'day', transport: 'train', indoor: true,
      title: 'Hamburg Miniatur Wunderland, Speicherstadt & Elbphilharmonie Plaza',
      distLabel: '1h 25m train/drive (125 km)',
      transportEur: 28, activityEur: 62, foodEur: 25, lodgingEur: 0, familyCostEur: 115,
      boysNote: 'Juandré & Divan: world\'s largest model railway, working airport & engineering control room + FREE Elbphilharmonie viewing deck • Daniel: €0 entry, baby carrier ideal inside Wunderland.',
      tip: 'Reserve timed Miniatur Wunderland slots ahead and book free Elbphilharmonie Plaza tickets.'
    },
    {
      id: 'tr_gw_6', tripKind: 'weekend', transport: 'car', indoor: false,
      title: 'Norddeich / East Frisian Coast Seal Station & Dyke Weekend (1–2 Nights)',
      distLabel: '1h 45m drive west (155 km)',
      transportEur: 34, activityEur: 36, foodEur: 55, lodgingEur: 165, familyCostEur: 290,
      boysNote: 'Juandré & Divan: Seehundstation seal rescue center, wave pool & kite flying on the North Sea dyke • Daniel: sea-air stroller naps & family Ferienwohnung kitchen.',
      tip: 'Self-catering Ferienwohnung keeps meals easy and budget-friendly with a 5-month-old.'
    },
    {
      id: 'tr_gw_7', tripKind: 'weekend', transport: 'car', indoor: false,
      title: 'Harz Mountains — Wernigerode Castle, Steam Railway & Forest Weekend (2 Nights)',
      distLabel: '2h 25m drive south (230 km)',
      transportEur: 48, activityEur: 45, foodEur: 65, lodgingEur: 210, familyCostEur: 368,
      boysNote: 'Juandré & Divan: historic narrow-gauge steam locomotive, timbered castle town & suspension bridge • Daniel: cozy apartment base & scenic forest trails.',
      tip: 'Pack baby carrier for castle courtyard cobbles and pre-pack day-1 picnic lunches.'
    }
  ];

  TELC.registerDefaults({
    tripsDiscoveredLocal: [],
    tripsDiscoveredGetaways: [],
    tripsSavedItems: [],
    tripsDeskRailMode: 'auto',
    tripsRailAutoHover: false,
    phoneTripsRailMode: 'icons'
  });

  var ui = {
    tab: 'daily',         /* 'daily' | 'monthly' | 'getaways' | 'saved' */
    phoneDrawerOpen: false,
    audFilter: 'all',
    areaFilter: 'all',
    monthNum: (new Date().getMonth() + 1),
    gwKind: 'all',
    gwTrans: 'car',
    gwBudget: 'moderate',
    gwPrompt: '',
    stagedLocal: [],
    stagedGetaways: [],
    ownOpen: false,
    ownTitle: '',
    ownWhere: 'Burglesum / Bremen',
    ownCost: 0,
    ownNotes: '',
    delAskId: ''
  };

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function sortCheapestFirst(list) {
    return list.slice().sort(function (a, b) {
      var ca = Math.max(0, Number(a.familyCostEur) || 0);
      var cb = Math.max(0, Number(b.familyCostEur) || 0);
      if (ca !== cb) return ca - cb;
      return (Number(a.travelMin) || 30) - (Number(b.travelMin) || 30);
    });
  }

  function formatCostBadge(costEur, costNote, isWeekend) {
    var n = Math.max(0, Math.round(Number(costEur) || 0));
    if (n === 0) return '<span class="tg bg-emerald-600 text-white font-extrabold">🟢 FREE (€0)</span>';
    if (n <= 25) return '<span class="tg bg-emerald-100 text-emerald-950 border border-emerald-300 font-extrabold">🟢 ~€' + n + ' Family</span>';
    if (n <= 65) return '<span class="tg bg-amber-100 text-amber-950 border border-amber-300 font-extrabold">🟡 ~€' + n + ' Family</span>';
    if (n <= 140) return '<span class="tg bg-orange-100 text-orange-950 border border-orange-300 font-extrabold">🟠 ~€' + n + (isWeekend ? ' Total' : ' Family') + '</span>';
    return '<span class="tg bg-violet-100 text-violet-950 border border-violet-300 font-extrabold">🟣 ~€' + n + ' Total</span>';
  }

  function isSavedSig(title) {
    var sig = String(title || '').toLowerCase().trim();
    return ((TELC.state.tripsSavedItems) || []).some(function (s) {
      return s && !s.deleted && String(s.title || '').toLowerCase().trim() === sig;
    });
  }

  function getMergedLocalList(mode) {
    var customDisc = ((TELC.state.tripsDiscoveredLocal) || []).filter(function (x) {
      if (!x || x.deleted) return false;
      if (mode === 'monthly') return Array.isArray(x.months) && x.months.indexOf(Number(ui.monthNum)) !== -1;
      return x.scope !== 'monthly';
    });
    var seeds = (mode === 'monthly')
      ? SEED_MONTHLY.filter(function (m) { return m.months.indexOf(Number(ui.monthNum)) !== -1; })
      : SEED_LOCAL_ACTIVITIES;

    var all = customDisc.concat(seeds).filter(function (it) {
      if (ui.areaFilter !== 'all' && it.areaKey && it.areaKey !== ui.areaFilter) return false;
      if (ui.audFilter === 'indoor' && !it.indoor) return false;
      if (ui.audFilter === 'outdoor' && it.indoor) return false;
      if (ui.audFilter !== 'all' && ui.audFilter !== 'indoor' && ui.audFilter !== 'outdoor') {
        if (Array.isArray(it.tags) && it.tags.indexOf(ui.audFilter) === -1) return false;
      }
      return true;
    });
    return sortCheapestFirst(all);
  }

  function getMergedGetawaysList() {
    var customGw = ((TELC.state.tripsDiscoveredGetaways) || []).filter(function (x) { return x && !x.deleted; });
    var all = customGw.concat(SEED_GETAWAYS).filter(function (g) {
      if (ui.gwKind !== 'all' && g.tripKind !== ui.gwKind) return false;
      return true;
    });
    return sortCheapestFirst(all);
  }

  /* =====================================================================
     1. AI DISCOVERY & BUDGET PLANNER (CONFIRM / DECLINE STAGING)
     ===================================================================== */
  function runAiBremenDiscovery(isMonthly) {
    if (TELC.isBusy('trip-bremen-ai')) return;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    var FL = TELC.FamLocGames;
    var wx = FL ? FL.getWeather(true) : null;
    var moName = MONTHS[(Number(ui.monthNum) || 1) - 1] || 'Current Month';
    var existingTitles = getMergedLocalList(isMonthly ? 'monthly' : 'daily').slice(0, 14).map(function (x) { return x.title; }).join(' | ');

    var sys = 'You are a local Bremen & Northern Germany family outing expert helping a family of 5 in Burglesum, Bremen (28717): Dad, Christelle, Juandré (12y), Divan (8y), and baby Daniel (5m, €0 infant entry, stroller/carrier). ' +
      (isMonthly
        ? ('Suggest 4 distinct, real family activities, seasonal happenings, or venues in Bremen / Bremen-Nord / <=35km for the month of ' + moName + '. ')
        : ('Suggest 4 distinct, real family activities in Burglesum, Bremen-Nord, Bremen City, or <=30km matched to today\'s season & weather' + (wx ? (' (' + wx.badge + ')') : '') + '. ')) +
      'Include at least TWO 100% FREE (€0) options and TWO affordable/ticketed options, sorted from €0 FREE to most expensive! Calculate realistic total family cost in EUR for 2 adults + 12yo + 8yo + 5m baby (using Familienkarte where available). ' +
      'Return ONLY valid JSON: {"items":[{"title":"Venue / Activity Name","where":"District + travel time from Burglesum","areaKey":"north|city|nearby","indoor":true,"travelMin":15,"durMin":90,"familyCostEur":0,"costNote":"FREE (€0) or ~€24 Familienkarte","boysNote":"Why Juandré (12) & Divan (8) love it + stroller/baby logistics for Daniel (5m)","bestWindow":"Best time of day / opening hours"}]}.';

    TELC.callAI({
      taskId: 'trip-bremen-ai',
      expectJson: true,
      temp: 0.55,
      maxTokens: 1600,
      system: sys,
      prompt: (isMonthly ? ('Month: ' + moName) : 'Scope: Today & This Week in Bremen') +
        ' | Filter: ' + ui.audFilter + ' / ' + ui.areaFilter +
        (existingTitles ? ('\nDo NOT repeat already listed spots: ' + existingTitles) : '')
    }, function (js, err) {
      if (js && Array.isArray(js.items) && js.items.length) {
        var clean = js.items.map(function (it, idx) {
          return {
            id: 'tr_ai_' + Date.now() + '_' + idx,
            scope: isMonthly ? 'monthly' : 'daily',
            months: isMonthly ? [Number(ui.monthNum)] : [],
            areaKey: /^(north|city|nearby)$/.test(it.areaKey || '') ? it.areaKey : 'city',
            indoor: Boolean(it.indoor),
            tags: ['fam5', it.indoor ? 'indoor' : 'outdoor', 'older_boys'],
            title: String(it.title || 'Bremen Family Outing').trim(),
            where: String(it.where || 'Bremen').trim(),
            travelMin: Math.max(5, Number(it.travelMin) || 20),
            durMin: Math.max(30, Number(it.durMin) || 90),
            familyCostEur: Math.max(0, Math.round(Number(it.familyCostEur) || 0)),
            costNote: String(it.costNote || (Number(it.familyCostEur) ? ('~€' + Math.round(Number(it.familyCostEur))) : 'FREE (€0)')).trim(),
            boysNote: String(it.boysNote || '').trim(),
            bestWindow: String(it.bestWindow || '').trim(),
            src: 'ai',
            updatedAt: Date.now()
          };
        });
        ui.stagedLocal = sortCheapestFirst(clean);
        TELC.renderMain();
      } else {
        TELC.showToast('Trips AI Notice', err || 'Could not generate new Bremen activities — please retry.', false);
      }
    });
  }

  function runAiGetawayPlanner() {
    if (TELC.isBusy('trip-plan-ai')) return;
    var pIn = document.getElementById('tr33-gw-prompt');
    if (pIn) ui.gwPrompt = pIn.value;
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }

    var kindSpec = ui.gwKind === 'weekend' ? '1-to-2 Night Weekend Getaways (within 1.5 to 3 hours of Bremen)'
      : (ui.gwKind === 'day' ? 'Day Trips (within 40 to 150 minutes of Burglesum, Bremen, €0 lodging)' : '2 Day Trips and 1 Weekend Getaway from Burglesum, Bremen');
    var transSpec = ui.gwTrans === 'train' ? 'Regional Train / Deutschlandticket + stroller/carrier from Bremen-Burglesum station' : 'Family Car + stroller/carrier from Burglesum (28717)';
    var budSpec = ui.gwBudget === 'shoestring' ? 'Shoestring / Low-Cost (prioritize FREE nature, beaches, museums with free kids entry, and picnic meals)'
      : (ui.gwBudget === 'treat' ? 'Special Family Treat (top iconic Northern German attractions & comfortable family stay)' : 'Moderate Realistic Family Budget');
    var existingGw = getMergedGetawaysList().slice(0, 10).map(function (g) { return g.title; }).join(' | ');

    var sys = 'You are a Northern Germany family travel & budget planner designing realistic trips from Burglesum, Bremen (28717) for a family of 5: 2 Adults + Juandré (12y) + Divan (8y) + baby Daniel (5m, €0 infant). ' +
      'Scope: ' + kindSpec + '. Transport: ' + transSpec + '. Budget tier: ' + budSpec + '. ' +
      'Provide 3 distinct trip options sorted from CHEAPEST total EUR to highest, with realistic itemized EUR costs (`transportEur`, `activityEur`, `foodEur`, `lodgingEur`, and `familyCostEur` = exact sum). ' +
      'Return ONLY valid JSON: {"trips":[{"tripKind":"day|weekend","transport":"' + ui.gwTrans + '","indoor":false,"title":"Destination & Theme","distLabel":"Travel time & km from Burglesum","transportEur":20,"activityEur":0,"foodEur":20,"lodgingEur":0,"familyCostEur":40,"boysNote":"Highlights for Juandré (12) & Divan (8) + nap/stroller/carrier logistics for 5m Daniel","tip":"1-line money-saving or timing tip"}]}.';

    TELC.callAI({
      taskId: 'trip-plan-ai',
      expectJson: true,
      temp: 0.6,
      maxTokens: 1700,
      system: sys,
      prompt: (ui.gwPrompt ? ('Special Wish: ' + ui.gwPrompt + '\n') : '') + 'Avoid repeating: ' + existingGw
    }, function (js, err) {
      if (js && Array.isArray(js.trips) && js.trips.length) {
        var clean = js.trips.map(function (g, idx) {
          var trE = Math.max(0, Math.round(Number(g.transportEur) || 0));
          var acE = Math.max(0, Math.round(Number(g.activityEur) || 0));
          var fdE = Math.max(0, Math.round(Number(g.foodEur) || 0));
          var lgE = g.tripKind === 'weekend' ? Math.max(0, Math.round(Number(g.lodgingEur) || 0)) : 0;
          return {
            id: 'tr_gw_ai_' + Date.now() + '_' + idx,
            tripKind: g.tripKind === 'weekend' ? 'weekend' : 'day',
            transport: g.transport || ui.gwTrans,
            indoor: Boolean(g.indoor),
            title: String(g.title || 'Northern Germany Family Trip').trim(),
            distLabel: String(g.distLabel || 'From Burglesum').trim(),
            transportEur: trE, activityEur: acE, foodEur: fdE, lodgingEur: lgE,
            familyCostEur: trE + acE + fdE + lgE,
            boysNote: String(g.boysNote || '').trim(),
            tip: String(g.tip || '').trim(),
            src: 'ai',
            updatedAt: Date.now()
          };
        });
        ui.stagedGetaways = sortCheapestFirst(clean);
        TELC.renderMain();
      } else {
        TELC.showToast('Trip Planner Notice', err || 'Could not generate trip budgets — please retry.', false);
      }
    });
  }

  /* =====================================================================
     2. CARD & UNIFIED COLLAPSIBLE SIDEBAR RENDERERS
     ===================================================================== */
  function findItemAcrossPools(id) {
    var pools = [].concat(
      ui.stagedLocal || [],
      ui.stagedGetaways || [],
      TELC.state.tripsDiscoveredLocal || [],
      TELC.state.tripsDiscoveredGetaways || [],
      TELC.state.tripsSavedItems || [],
      SEED_LOCAL_ACTIVITIES,
      SEED_MONTHLY,
      SEED_GETAWAYS
    );
    for (var i = 0; i < pools.length; i++) {
      if (pools[i] && pools[i].id === id) return pools[i];
    }
    return null;
  }

  function renderLocalActivityCard(it, rankNum, isStaged) {
    var saved = isSavedSig(it.title);
    return '<div class="cd space-y-2 text-xs ' + (it.familyCostEur === 0 ? '!border-emerald-300' : '') + '">' +
      '<div class="flex flex-wrap items-start justify-between gap-1.5">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="font-mono text-[11px] font-extrabold text-slate-400">#' + rankNum + '</span>' +
          formatCostBadge(it.familyCostEur, it.costNote, false) +
          '<span class="tg ' + (it.indoor ? 'bg-sky-100 text-sky-950' : 'bg-teal-50 text-teal-900') + '">' + (it.indoor ? '🏠 Indoor' : '🌲 Outdoor') + '</span>' +
          (it.src === 'ai' ? '<span class="tg bg-indigo-100 text-indigo-800">✨ AI</span>' : '') +
        '</div>' +
        '<span class="text-[11px] font-bold text-slate-500">📍 ' + esc(it.where) + '</span>' +
      '</div>' +
      '<div>' +
        '<h3 class="text-sm font-extrabold text-slate-900">' + esc(it.title) + '</h3>' +
        '<div class="text-[11px] text-slate-500 font-semibold mt-0.5">' + esc(it.costNote || '') + (it.bestWindow ? (' &bull; 🕒 ' + esc(it.bestWindow)) : '') + '</div>' +
      '</div>' +
      (it.boysNote ? '<div class="sc !p-2 text-[11px] text-slate-700 leading-snug">' + esc(it.boysNote) + '</div>' : '') +
      (isStaged
        ? '<div class="flex flex-wrap items-center gap-1.5 pt-1">' +
            '<button type="button" data-act="tr33-confirm-one-local" data-id="' + esc(it.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">✅ Confirm &amp; Keep</button>' +
            '<button type="button" data-act="tr33-decline-one-local" data-id="' + esc(it.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700">✕ Decline</button>' +
          '</div>'
        : '<div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">' +
            '<button type="button" data-act="tr33-save-item" data-id="' + esc(it.id) + '" class="' + (saved ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (saved ? '⭐ Saved' : '☆ Save') + '</button>' +
            '<button type="button" data-act="tr33-push-sched" data-id="' + esc(it.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !border-indigo-300 !text-indigo-900">📅 + Schedule</button>' +
            '<button type="button" data-act="tr33-push-family" data-id="' + esc(it.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">👨‍👩‍👦‍👦 Do Today</button>' +
          '</div>') +
    '</div>';
  }

  function renderGetawayCard(g, rankNum, isStaged) {
    var saved = isSavedSig(g.title);
    var isWknd = (g.tripKind === 'weekend');
    return '<div class="cd space-y-2.5 text-xs ' + (g.familyCostEur <= 45 ? '!border-emerald-300' : '') + '">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="font-mono text-[11px] font-extrabold text-slate-400">#' + rankNum + '</span>' +
          formatCostBadge(g.familyCostEur, '', isWknd) +
          '<span class="tg ' + (isWknd ? 'bg-violet-100 text-violet-900' : 'bg-amber-100 text-amber-950') + '">' + (isWknd ? '🏡 Weekend (1–2 Nights)' : '☀️ Day Trip') + '</span>' +
          '<span class="tg bg-slate-100 text-slate-700">' + (g.transport === 'train' ? '🚆 Train' : '🚗 Car') + '</span>' +
        '</div>' +
        '<span class="text-[11px] font-bold text-slate-500">' + esc(g.distLabel) + '</span>' +
      '</div>' +
      '<h3 class="text-sm sm:text-base font-extrabold text-slate-900">' + esc(g.title) + '</h3>' +
      '<div class="grid grid-cols-5 gap-1 text-center bg-slate-50 border border-slate-200 rounded-xl p-2">' +
        '<div><div class="text-[9.5px] font-extrabold uppercase text-slate-500">' + (g.transport === 'train' ? '🚆 Rail' : '⛽ Fuel/Pk') + '</div><div class="font-mono font-extrabold text-slate-900 mt-0.5">€' + g.transportEur + '</div></div>' +
        '<div><div class="text-[9.5px] font-extrabold uppercase text-slate-500">🎟️ Entry</div><div class="font-mono font-extrabold ' + (g.activityEur === 0 ? 'text-emerald-700' : 'text-slate-900') + ' mt-0.5">' + (g.activityEur === 0 ? 'FREE' : ('€' + g.activityEur)) + '</div></div>' +
        '<div><div class="text-[9.5px] font-extrabold uppercase text-slate-500">🍽️ Food</div><div class="font-mono font-extrabold text-slate-900 mt-0.5">€' + g.foodEur + '</div></div>' +
        '<div><div class="text-[9.5px] font-extrabold uppercase text-slate-500">🏨 Stay</div><div class="font-mono font-extrabold text-slate-900 mt-0.5">' + (isWknd ? ('€' + g.lodgingEur) : '—') + '</div></div>' +
        '<div class="bg-white rounded-lg border border-indigo-200 py-0.5"><div class="text-[9.5px] font-extrabold uppercase text-indigo-800">💶 5p Est.</div><div class="font-mono font-extrabold text-indigo-950 mt-0.5">€' + g.familyCostEur + '</div></div>' +
      '</div>' +
      (g.boysNote ? '<div class="text-[11px] text-slate-700 leading-snug">' + esc(g.boysNote) + '</div>' : '') +
      (g.tip ? '<div class="text-[11px] text-amber-950 bg-amber-50/80 rounded-lg px-2.5 py-1"><strong>💡 Budget &amp; Baby Tip:</strong> ' + esc(g.tip) + '</div>' : '') +
      (isStaged
        ? '<div class="flex flex-wrap items-center gap-1.5 pt-1">' +
            '<button type="button" data-act="tr33-confirm-one-gw" data-id="' + esc(g.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">✅ Confirm Trip</button>' +
            '<button type="button" data-act="tr33-decline-one-gw" data-id="' + esc(g.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-rose-700">✕ Decline</button>' +
          '</div>'
        : '<div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">' +
            '<button type="button" data-act="tr33-save-item" data-id="' + esc(g.id) + '" class="' + (saved ? 'ba' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + (saved ? '⭐ Saved Itinerary' : '☆ Save Itinerary') + '</button>' +
            '<button type="button" data-act="tr33-push-sched" data-id="' + esc(g.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !border-indigo-300 !text-indigo-900">📅 Block on Schedule</button>' +
            '<button type="button" data-act="tr33-push-family" data-id="' + esc(g.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">👨‍👩‍👦‍👦 Send to Family</button>' +
          '</div>') +
    '</div>';
  }

  function buildTripsSidebarBodyHtml(savedCount, areaLbl, wx) {
    var wxSummary = '📍 ' + areaLbl + (wx ? (' • ' + wx.badge) : '') + ' • Sorted FREE (€0) → €€€';
    var navItems = [
      ['daily',    '📅', 'Today & This Week',     '📅 Today & This Week in Bremen'],
      ['monthly',  '🗓️', 'Monthly Highlights',    '🗓️ Monthly Bremen Highlights'],
      ['getaways', '🚗', 'Day & Weekend Trips',   '🚗🚆 Day & Weekend Trips (Budget AI)'],
      ['saved',    '⭐', 'Saved & Custom (' + savedCount + ')', '⭐ Saved & Custom (' + savedCount + ')']
    ];

    var dateWidget = (typeof TELC.renderSidebarLifeDateWidget === 'function')
      ? TELC.renderSidebarLifeDateWidget()
      : '';

    return '<div class="v240-only-mini flex flex-col items-center py-0.5" data-tip="' + esc(wxSummary) + '">' +
        '<span class="w-8 h-7 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-xs">📍</span>' +
      '</div>' +
      '<div class="v240-only-exp sc !p-2.5 space-y-1.5 text-xs">' +
        '<div class="flex items-center justify-between gap-1">' +
          '<span class="font-extrabold text-slate-900 truncate">📍 ' + esc(areaLbl) + '</span>' +
          '<button type="button" data-act="fl-wx-refresh" class="px-1.5 py-0.5 rounded-lg border border-sky-200 bg-white text-[10px] font-bold shrink-0" title="Refresh local weather">🔄</button>' +
        '</div>' +
        (wx ? '<div class="text-[11px] font-semibold text-sky-900 leading-snug">' + esc(wx.badge) + '</div>' : '') +
        '<div class="pt-1 border-t border-slate-200/70 flex items-center justify-between gap-1">' +
          '<span class="tg bg-emerald-100 text-emerald-950 border border-emerald-300">↕️ FREE (€0) &rarr; €€€</span>' +
          '<span class="text-[10px] font-bold text-slate-500">5p Family</span>' +
        '</div>' +
      '</div>' +
      '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<div class="v2381-grp-hdr">🧭 EXPLORE &amp; BUDGET</div>' +
      navItems.map(function (t) {
        var on = (ui.tab === t[0]);
        return '<button type="button" data-act="tr33-tab" data-tab="' + t[0] + '" data-tip="' + esc(t[3]) + '" aria-label="' + esc(t[3]) + '" class="v2381-mod-btn' + (on ? ' is-active' : '') + '">' +
          '<span class="v2381-mod-ico">' + t[1] + '</span>' +
          '<span class="v2381-mod-lbl truncate">' + esc(t[2]) + '</span>' +
        '</button>';
      }).join('') +
      '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
      '<div class="v2381-grp-hdr">➕ CUSTOM SPOT</div>' +
      '<button type="button" data-act="tr33-own-tog" data-tip="✍️ + Add Own Bremen Spot or Family Trip" aria-label="Add Own Spot" class="v2381-mod-btn' + (ui.ownOpen ? ' is-active' : '') + '">' +
        '<span class="v2381-mod-ico">✍️</span>' +
        '<span class="v2381-mod-lbl truncate">+ Add Own Spot</span>' +
      '</button>' +
      dateWidget;
  }

  function renderOwnSpotDrawerHtml() {
    if (!ui.ownOpen) return '';
    return '<div class="cd !p-3 !border-sky-400 bg-sky-50/70 space-y-2 text-xs">' +
      '<div class="flex items-center justify-between gap-2">' +
        '<span class="font-extrabold text-sky-950">✍️ Save Custom Bremen Spot or Family Trip</span>' +
        '<button type="button" data-act="tr33-own-tog" class="bg sf-slim-toggle">&times; Close</button>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
        '<input id="tr33-own-title" type="text" value="' + esc(ui.ownTitle) + '" placeholder="Activity or trip name..." class="in" />' +
        '<input id="tr33-own-where" type="text" value="' + esc(ui.ownWhere) + '" placeholder="Location / drive time..." class="in" />' +
        '<input id="tr33-own-cost" type="number" min="0" max="5000" value="' + (Number(ui.ownCost) || 0) + '" placeholder="Est. 5p Cost (€, 0 = FREE)" class="in font-mono" />' +
      '</div>' +
      '<input id="tr33-own-notes" type="text" value="' + esc(ui.ownNotes) + '" placeholder="Notes for Juandré, Divan & baby Daniel (stroller, hours, tip)..." class="in" />' +
      '<div class="flex justify-end gap-1.5">' +
        '<button type="button" data-act="tr33-own-tog" class="bg !py-1 !px-2.5">Cancel</button>' +
        '<button type="button" data-act="tr33-own-save" class="bp !py-1 !px-3.5">💾 Save to Trips</button>' +
      '</div>' +
    '</div>';
  }

  function renderTripsView() {
    var st = TELC.state;
    var ph = isPhone();
    var FL = TELC.FamLocGames;
    var loc = FL ? FL.getLoc() : {};
    var areaLbl = FL ? FL.areaLabel(loc) : 'Burglesum, Bremen';
    var wx = FL ? FL.getWeather(true) : null;
    var savedList = sortCheapestFirst(((st.tripsSavedItems) || []).filter(function (s) { return s && !s.deleted; }));

    var deskMode = TELC.RailLayout ? TELC.RailLayout.resolve('tripsDeskRailMode') : 'expanded';
    var collapsed = (deskMode === 'collapsed');
    var autoHover = Boolean(st.tripsRailAutoHover);
    var phMode = st.phoneTripsRailMode === 'hidden' ? 'hidden' : 'icons';

    var sidebarBody = buildTripsSidebarBodyHtml(savedList.length, areaLbl, wx);
    var railInner = ph
      ? '<button type="button" data-act="v240-trips-open-drawer" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Trips Sidebar">&raquo;</button>' +
        sidebarBody +
        '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
        '<button type="button" data-act="v240-trips-phone-rail" data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full-Width Screen">&laquo;</button>'
      : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-0.5 border-b border-slate-200/80">' +
          '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">🗺️ Trips &amp; Travel</span>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            (collapsed
              ? '<button type="button" data-act="v240-trips-autohover" class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
              : '') +
            '<button type="button" data-act="v240-trips-desk-rail" class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
          '</div>' +
        '</div>' +
        sidebarBody;

    var phoneDrawerHtml = (ph && ui.phoneDrawerOpen && typeof TELC.v240BuildPhoneDrawerHtml === 'function')
      ? TELC.v240BuildPhoneDrawerHtml({
          title: '🗺️ Trips & Travel — Bremen',
          phMode: phMode,
          closeAct: 'v240-trips-close-drawer',
          setRailAct: 'v240-trips-phone-rail',
          bodyHtml: sidebarBody
        })
      : '';

    var tabMeta = {
      daily:    ['📅', 'Today & This Week in Bremen'],
      monthly:  ['🗓️', 'Monthly Bremen Highlights'],
      getaways: ['🚗', 'Day & Weekend Trips (Budget AI)'],
      saved:    ['⭐', 'Saved & Custom (' + savedList.length + ')']
    }[ui.tab] || ['📅', 'Today & This Week in Bremen'];

    var phLeftToggle = !ph ? '' : (phMode === 'hidden'
      ? '<button type="button" data-act="v240-trips-open-drawer" class="bd sf-slim-act !px-2" title="Open Trips Sidebar">☰ ' + tabMeta[0] + '</button>' +
        '<button type="button" data-act="v240-trips-phone-rail" data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
      : '<button type="button" data-act="v240-trips-phone-rail" data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

    var topHdrHtml = '';
    var stageHtml = '';

    if (ui.tab === 'daily' || ui.tab === 'monthly') {
      var isMo = (ui.tab === 'monthly');
      var list = getMergedLocalList(isMo ? 'monthly' : 'daily');
      var freeCnt = list.filter(function (x) { return (Number(x.familyCostEur) || 0) === 0; }).length;

      /* __V2411_TRIPS_SLIM_PHONE_STICKY_HDR__ */
      var localFiltersInner =
        '<div class="grid grid-cols-1 sm:grid-cols-' + (isMo ? '4' : '3') + ' gap-1.5">' +
          (isMo
            ? '<select data-tr33-month="1" aria-label="Select Month" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
                MONTHS.map(function (mName, mi) {
                  return '<option value="' + (mi + 1) + '" ' + (Number(ui.monthNum) === (mi + 1) ? 'selected' : '') + '>🗓️ ' + mName + '</option>';
                }).join('') +
              '</select>'
            : '') +
          '<select data-tr33-aud="1" aria-label="Filter Audience or Weather" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
            [['all','👨‍👩‍👦‍👦 All Family Modes'],['indoor','🏠 Rainy-Day / After-Dark Indoor'],['outdoor','🌲 Daylight Outdoor'],['older_boys','👦👦 Juandré (12) & Divan (8)'],['date','💍 Marriage Walk / Date']].map(function (o) {
              return '<option value="' + o[0] + '" ' + (ui.audFilter === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
            }).join('') +
          '</select>' +
          '<select data-tr33-area="1" aria-label="Filter Bremen Radius" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
            [['all','📍 All Bremen & Nearby (≤35km)'],['north','🏡 Burglesum & Bremen-Nord'],['city','🏛️ Bremen City'],['nearby','🚗 Nearby Region (15–35km)']].map(function (o) {
              return '<option value="' + o[0] + '" ' + (ui.areaFilter === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" data-act="tr33-ai-local" data-mo="' + (isMo ? '1' : '0') + '" class="bp !py-2">' +
            (TELC.isBusy('trip-bremen-ai') ? '⏳ Discovering…' : ('✨ AI Discover (' + (isMo ? MONTHS[(ui.monthNum||1)-1].slice(0,3) : 'Today') + ')')) +
          '</button>' +
        '</div>' +
        '<div class="flex items-center justify-between text-[11px] text-slate-600 px-0.5">' +
          '<span>Showing <strong>' + list.length + '</strong> activities (<strong>' + freeCnt + ' FREE</strong> at top)</span>' +
          '<span class="font-bold text-emerald-800">🟢 €0 &rarr; 💶 Paid</span>' +
        '</div>';

      topHdrHtml = ph
        ? '<div id="v240-trips-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs">' +
            '<div class="flex items-center gap-1.5 min-w-0">' + phLeftToggle + '<span class="font-extrabold text-slate-900 truncate">' + esc(tabMeta[0] + ' ' + tabMeta[1]) + '</span></div>' +
            '<button type="button" data-act="tr33-own-tog" class="' + (ui.ownOpen ? 'bd' : 'bg') + ' sf-slim-act !px-2 shrink-0">✍️+</button>' +
          '</div>'
        : '<div id="v240-trips-hdr" class="v240-top-hdr cd !p-2.5 space-y-2 text-xs">' + localFiltersInner + '</div>';

      var stagedLocalBox = !ui.stagedLocal.length ? '' :
        '<div class="cd !border-2 !border-emerald-400 bg-emerald-50/80 space-y-2.5 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><span class="tg bg-emerald-600 text-white mr-1.5">✨ ' + ui.stagedLocal.length + ' AI CANDIDATES — SORTED FREE &rarr; PAID</span>' +
              '<strong class="text-slate-900">Confirm the ones you want to keep in your Bremen guide:</strong></div>' +
            '<div class="flex gap-1.5">' +
              '<button type="button" data-act="tr33-confirm-all-local" class="bp !py-1 !px-3">✅ Confirm All</button>' +
              '<button type="button" data-act="tr33-ai-local" data-mo="' + (isMo ? '1' : '0') + '" class="ba !py-1 !px-2.5">🔄 Re-Roll</button>' +
              '<button type="button" data-act="tr33-clear-staged-local" class="bg !py-1 !px-2 !text-rose-700">✕ Decline All</button>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' +
            ui.stagedLocal.map(function (it, idx) { return renderLocalActivityCard(it, idx + 1, true); }).join('') +
          '</div>' +
        '</div>';

      stageHtml = (ph ? ('<div class="cd !p-2.5 space-y-2 text-xs">' + localFiltersInner + '</div>') : '') + renderOwnSpotDrawerHtml() + stagedLocalBox +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
          (list.length
            ? list.map(function (it, idx) { return renderLocalActivityCard(it, idx + 1, false); }).join('')
            : '<div class="cd md:col-span-2 text-center text-xs text-slate-500 py-6">No activities match this filter — switch Radius/Audience to All or tap ✨ AI Discover!</div>') +
        '</div>';
    } else if (ui.tab === 'getaways') {
      var gwList = getMergedGetawaysList();
      var gwFiltersInner =
        '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
          '<select data-tr33-gw-kind="1" aria-label="Trip Duration Scope" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
            [['all','🗺️ All Day & Weekend Trips'],['day','☀️ Day Trips Only (1–2.5h • €0 Stay)'],['weekend','🏡 Weekend Getaways (1–2 Nights)']].map(function (o) {
              return '<option value="' + o[0] + '" ' + (ui.gwKind === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
            }).join('') +
          '</select>' +
          '<select data-tr33-gw-trans="1" aria-label="Transport Mode" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
            [['car','🚗 Family Car + Stroller'],['train','🚆 Regional Train / D-Ticket']].map(function (o) {
              return '<option value="' + o[0] + '" ' + (ui.gwTrans === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
            }).join('') +
          '</select>' +
          '<select data-tr33-gw-bud="1" aria-label="Target Budget Tier" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'w-full">' +
            [['shoestring','🟢 Shoestring / Nature Focus'],['moderate','🟡 Moderate Family Budget'],['treat','🟣 Special Family Treat']].map(function (o) {
              return '<option value="' + o[0] + '" ' + (ui.gwBudget === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="flex flex-col sm:flex-row gap-2">' +
          '<input id="tr33-gw-prompt" type="text" value="' + esc(ui.gwPrompt) + '" placeholder="Optional trip wish (e.g., North Sea beaches, steam trains, engineering museum, forest cabin)..." class="in flex-1" />' +
          '<button type="button" data-act="tr33-ai-gw" class="bp !py-2 !px-4 shrink-0">' + (TELC.isBusy('trip-plan-ai') ? '⏳ Pricing Trips…' : '✨ AI Plan &amp; Price 3 Trips') + '</button>' +
        '</div>';

      topHdrHtml = ph
        ? '<div id="v240-trips-hdr" class="v240-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs">' +
            '<div class="flex items-center gap-1.5 min-w-0">' + phLeftToggle + '<span class="font-extrabold text-slate-900 truncate">🚗 Day &amp; Weekend Trips</span></div>' +
            '<button type="button" data-act="tr33-own-tog" class="' + (ui.ownOpen ? 'bd' : 'bg') + ' sf-slim-act !px-2 shrink-0">✍️+</button>' +
          '</div>'
        : '<div id="v240-trips-hdr" class="v240-top-hdr cd !p-2.5 space-y-2 text-xs">' + gwFiltersInner + '</div>';

      var stagedGwBox = !ui.stagedGetaways.length ? '' :
        '<div class="cd !border-2 !border-emerald-400 bg-emerald-50/80 space-y-2.5 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div><span class="tg bg-emerald-600 text-white mr-1.5">✨ AI TRIP CANDIDATES — ITEMIZED 5-PERSON BUDGETS</span>' +
              '<strong class="text-slate-900">Confirm trips to add to your Getaways planner:</strong></div>' +
            '<div class="flex gap-1.5">' +
              '<button type="button" data-act="tr33-confirm-all-gw" class="bp !py-1 !px-3">✅ Confirm All</button>' +
              '<button type="button" data-act="tr33-ai-gw" class="ba !py-1 !px-2.5">🔄 Re-Roll</button>' +
              '<button type="button" data-act="tr33-clear-staged-gw" class="bg !py-1 !px-2 !text-rose-700">✕ Decline All</button>' +
            '</div>' +
          '</div>' +
          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
            ui.stagedGetaways.map(function (g, idx) { return renderGetawayCard(g, idx + 1, true); }).join('') +
          '</div>' +
        '</div>';

      stageHtml = (ph ? ('<div class="cd !p-2.5 space-y-2 text-xs">' + gwFiltersInner + '</div>') : '') + renderOwnSpotDrawerHtml() + stagedGwBox +
        '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
          gwList.map(function (g, idx) { return renderGetawayCard(g, idx + 1, false); }).join('') +
        '</div>';
    } else {
      topHdrHtml = '<div id="v240-trips-hdr" class="v240-top-hdr cd !py-2.5 !px-3.5 flex items-center justify-between gap-2 text-xs">' +
        '<div class="flex items-center gap-1.5 min-w-0">' +
          phLeftToggle +
          '<span class="font-extrabold text-slate-900 truncate">⭐ Saved Bremen Spots &amp; Trip Itineraries (' + savedList.length + ')</span>' +
        '</div>' +
        '<button type="button" data-act="tr33-own-tog" class="' + (ui.ownOpen ? 'bd' : 'bp') + ' sf-slim-act !px-2.5 shrink-0">✍️ + Add Own Spot</button>' +
      '</div>';

      stageHtml = renderOwnSpotDrawerHtml() +
        (savedList.length
          ? '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
              savedList.map(function (it, idx) {
                var askDel = (ui.delAskId === it.id);
                return '<div class="cd space-y-2 text-xs">' +
                  '<div class="flex items-center justify-between gap-1.5">' +
                    '<div class="flex items-center gap-1.5">' +
                      '<span class="font-mono text-[11px] font-extrabold text-slate-400">#' + (idx + 1) + '</span>' +
                      formatCostBadge(it.familyCostEur, it.costNote, it.tripKind === 'weekend') +
                    '</div>' +
                    (askDel
                      ? '<div class="flex gap-1"><button type="button" data-act="tr33-del-saved-yes" data-id="' + esc(it.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Remove</button><button type="button" data-act="tr33-del-saved-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button></div>'
                      : '<button type="button" data-act="tr33-del-saved-ask" data-id="' + esc(it.id) + '" class="bg !py-0.5 !px-2 !text-[10px] !text-rose-700">🗑️</button>') +
                  '</div>' +
                  '<h3 class="text-sm font-extrabold text-slate-900">' + esc(it.title) + '</h3>' +
                  '<div class="text-[11px] text-slate-500 font-semibold">📍 ' + esc(it.where || it.distLabel || 'Bremen') + '</div>' +
                  (it.boysNote ? '<div class="sc !p-2 text-[11px] text-slate-700">' + esc(it.boysNote) + '</div>' : '') +
                  '<div class="flex flex-wrap gap-1.5 pt-1">' +
                    '<button type="button" data-act="tr33-push-sched" data-id="' + esc(it.id) + '" class="bg !py-1 !px-2.5 !text-[11px] !border-indigo-300 !text-indigo-900">📅 + Schedule</button>' +
                    '<button type="button" data-act="tr33-push-family" data-id="' + esc(it.id) + '" class="bp !py-1 !px-2.5 !text-[11px]">👨‍👩‍👦‍👦 Do Today</button>' +
                  '</div>' +
                '</div>';
              }).join('') +
            '</div>'
          : '<div class="cd text-center text-xs text-slate-500 py-8">Star any Bremen outing or Weekend Getaway with <strong>☆ Save</strong> (or tap <strong>✍️ + Add Own Spot</strong>) to build your sorted family bucket list!</div>');
    }

    return '<div id="v240-trips-drawer-host">' + phoneDrawerHtml + '</div>' +
      '<div id="trips-workspace" class="v240-ws" data-desk-rail="' + deskMode + '" data-phone-rail="' + phMode + '">' +
        topHdrHtml +
        '<div class="v240-rail-slot">' +
          '<aside id="trips-subbar" data-auto-hover="' + (autoHover ? '1' : '0') + '" aria-label="Trips &amp; Travel Navigation" class="v240-rail cd !p-2 flex flex-col gap-1">' +
            railInner +
          '</aside>' +
        '</div>' +
        '<div id="trips-stage" class="v240-stage space-y-3 min-w-0">' + stageHtml + '</div>' +
      '</div>';
  }

  TELC.views.trips = renderTripsView;
  TELC.TripsTravel = {
    openTab: function (subTab) {
      if (subTab) ui.tab = subTab;
      ui.phoneDrawerOpen = false;
      TELC.state.lastPrimaryTab = 'trips';
      TELC.state.activeTab = 'trips';
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  TELC.registerActions({
    'tr33-tab': function (el) {
      ui.tab = el.getAttribute('data-tab') || 'daily';
      ui.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'tr33-own-tog': function () {
      ui.ownOpen = !ui.ownOpen;
      ui.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-trips-desk-rail': function () {
      var tip = document.getElementById('v2381-rail-tip');
      if (tip) tip.classList.add('hidden');
      if (TELC.RailLayout) TELC.RailLayout.toggle('tripsDeskRailMode');
      TELC.renderMain();
    },
    'v240-trips-autohover': function () {
      var tip = document.getElementById('v2381-rail-tip');
      if (tip) tip.classList.add('hidden');
      TELC.state.tripsRailAutoHover = !TELC.state.tripsRailAutoHover;
      TELC.saveState(false, true);
      TELC.renderMain();
      TELC.showToast(
        TELC.state.tripsRailAutoHover ? '⚡ Trips Sidebar Auto-Hover: ON' : '💬 Trips Sidebar Auto-Hover: OFF',
        TELC.state.tripsRailAutoHover ? 'Hover the 54px icon rail to glide open full titles.' : 'Stays 54px compact with floating icon tooltips.',
        false
      );
    },
    'v240-trips-open-drawer': function () {
      ui.phoneDrawerOpen = true;
      TELC.renderMain();
    },
    'v240-trips-close-drawer': function () {
      ui.phoneDrawerOpen = false;
      TELC.renderMain();
    },
    'v240-trips-phone-rail': function (el) {
      var mode = el.getAttribute('data-mode') === 'hidden' ? 'hidden' : 'icons';
      ui.phoneDrawerOpen = false;
      TELC.state.phoneTripsRailMode = mode;
      TELC.saveState(false, true);
      TELC.renderMain();
    },
    'tr33-own-save': function () {
      var tEl = document.getElementById('tr33-own-title');
      var wEl = document.getElementById('tr33-own-where');
      var cEl = document.getElementById('tr33-own-cost');
      var nEl = document.getElementById('tr33-own-notes');
      var title = String((tEl && tEl.value) || '').trim();
      if (!title) {
        TELC.showToast('Enter Spot or Trip Name', 'Add a title before saving.', false);
        return;
      }
      var cost = Math.max(0, Math.round(Number(cEl && cEl.value) || 0));
      var entry = {
        id: 'tr_usr_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        scope: 'daily', areaKey: 'north', indoor: false, tags: ['fam5','outdoor','indoor'],
        title: title,
        where: String((wEl && wEl.value) || 'Bremen').trim(),
        travelMin: 15, durMin: 90,
        familyCostEur: cost,
        costNote: cost === 0 ? 'FREE (€0)' : ('~€' + cost + ' Family'),
        boysNote: String((nEl && nEl.value) || '').trim(),
        src: 'user',
        updatedAt: Date.now(),
        deleted: false
      };
      TELC.state.tripsSavedItems = TELC.state.tripsSavedItems || [];
      TELC.state.tripsSavedItems.unshift(entry);
      TELC.state.tripsDiscoveredLocal = TELC.state.tripsDiscoveredLocal || [];
      TELC.state.tripsDiscoveredLocal.unshift(Object.assign({}, entry));
      ui.ownOpen = false; ui.ownTitle = ''; ui.ownCost = 0; ui.ownNotes = '';
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('⭐ Custom Spot Saved', 'Sorted by cost into your Bremen & Saved lists.', false);
    },
    'tr33-ai-local': function (el) {
      runAiBremenDiscovery(el && el.getAttribute('data-mo') === '1');
    },
    'tr33-confirm-one-local': function (el) {
      var id = el.getAttribute('data-id');
      var hit = ui.stagedLocal.filter(function (x) { return x.id === id; })[0];
      if (!hit) return;
      TELC.state.tripsDiscoveredLocal = TELC.state.tripsDiscoveredLocal || [];
      hit.updatedAt = Date.now();
      TELC.state.tripsDiscoveredLocal.unshift(hit);
      ui.stagedLocal = ui.stagedLocal.filter(function (x) { return x.id !== id; });
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Added to Bremen Explorer', hit.title + ' sorted by price.', false);
    },
    'tr33-decline-one-local': function (el) {
      var id = el.getAttribute('data-id');
      ui.stagedLocal = ui.stagedLocal.filter(function (x) { return x.id !== id; });
      TELC.renderMain();
    },
    'tr33-confirm-all-local': function () {
      if (!ui.stagedLocal.length) return;
      TELC.state.tripsDiscoveredLocal = TELC.state.tripsDiscoveredLocal || [];
      var cnt = ui.stagedLocal.length;
      ui.stagedLocal.forEach(function (it) {
        it.updatedAt = Date.now();
        TELC.state.tripsDiscoveredLocal.unshift(it);
      });
      ui.stagedLocal = [];
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Confirmed ' + cnt + ' Bremen Activities', 'Merged & sorted FREE -> Paid.', false);
    },
    'tr33-clear-staged-local': function () {
      ui.stagedLocal = [];
      TELC.renderMain();
    },
    'tr33-ai-gw': function () {
      runAiGetawayPlanner();
    },
    'tr33-confirm-one-gw': function (el) {
      var id = el.getAttribute('data-id');
      var hit = ui.stagedGetaways.filter(function (x) { return x.id === id; })[0];
      if (!hit) return;
      TELC.state.tripsDiscoveredGetaways = TELC.state.tripsDiscoveredGetaways || [];
      hit.updatedAt = Date.now();
      TELC.state.tripsDiscoveredGetaways.unshift(hit);
      ui.stagedGetaways = ui.stagedGetaways.filter(function (x) { return x.id !== id; });
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Trip Added to Getaways', hit.title + ' (€' + hit.familyCostEur + ').', false);
    },
    'tr33-decline-one-gw': function (el) {
      var id = el.getAttribute('data-id');
      ui.stagedGetaways = ui.stagedGetaways.filter(function (x) { return x.id !== id; });
      TELC.renderMain();
    },
    'tr33-confirm-all-gw': function () {
      if (!ui.stagedGetaways.length) return;
      TELC.state.tripsDiscoveredGetaways = TELC.state.tripsDiscoveredGetaways || [];
      var cnt = ui.stagedGetaways.length;
      ui.stagedGetaways.forEach(function (g) {
        g.updatedAt = Date.now();
        TELC.state.tripsDiscoveredGetaways.unshift(g);
      });
      ui.stagedGetaways = [];
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Confirmed ' + cnt + ' Priced Trips', 'Sorted cheapest first in your Getaways list.', false);
    },
    'tr33-clear-staged-gw': function () {
      ui.stagedGetaways = [];
      TELC.renderMain();
    },
    'tr33-save-item': function (el) {
      var it = findItemAcrossPools(el.getAttribute('data-id'));
      if (!it) return;
      var list = TELC.state.tripsSavedItems = TELC.state.tripsSavedItems || [];
      var sig = String(it.title || '').toLowerCase().trim();
      var existing = list.filter(function (s) { return s && String(s.title || '').toLowerCase().trim() === sig; })[0];
      var now = Date.now();
      if (existing && !existing.deleted) {
        existing.deleted = true;
        existing.updatedAt = now;
        TELC.showToast('Removed from Saved Trips', it.title, false);
      } else if (existing) {
        existing.deleted = false;
        existing.updatedAt = now;
        TELC.showToast('⭐ Restored to Saved Trips', it.title, false);
      } else {
        list.unshift(Object.assign({}, it, { id: 'tr_sv_' + now + '_' + Math.floor(Math.random() * 99), updatedAt: now, deleted: false }));
        TELC.showToast('⭐ Saved to Bucket List', it.title + ' (' + (it.familyCostEur === 0 ? 'FREE' : ('~€' + it.familyCostEur)) + ').', false);
      }
      TELC.saveState(true);
      TELC.renderMain();
    },
    'tr33-del-saved-ask': function (el) { ui.delAskId = el.getAttribute('data-id') || ''; TELC.renderMain(); },
    'tr33-del-saved-no': function () { ui.delAskId = ''; TELC.renderMain(); },
    'tr33-del-saved-yes': function (el) {
      var id = el.getAttribute('data-id');
      (TELC.state.tripsSavedItems || []).forEach(function (s) {
        if (s && s.id === id) { s.deleted = true; s.updatedAt = Date.now(); }
      });
      ui.delAskId = '';
      TELC.saveState(true);
      TELC.renderMain();
    },
    'tr33-push-sched': function (el) {
      var it = findItemAcrossPools(el.getAttribute('data-id'));
      if (!it || !TELC.DaySolver || typeof TELC.DaySolver.addUserCard !== 'function') return;
      var d = (TELC.getCurrentDayObj && TELC.getCurrentDayObj()) || { id: ((TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10)) };
      var dur = Math.min(240, Math.max(30, Number(it.durMin) || (it.tripKind ? 180 : 90)));
      var costStr = (Number(it.familyCostEur) || 0) === 0 ? 'FREE (€0)' : ('~€' + it.familyCostEur);
      TELC.DaySolver.addUserCard(d.id, {
        cardType: 'FLOATING', kind: 'task',
        title: '🗺️ ' + it.title + ' (' + costStr + ')',
        detail: (it.where || it.distLabel || 'Bremen') + (it.boysNote ? (' • ' + it.boysNote) : ''),
        dur: dur, priority: 6, pos: 'end'
      });
      TELC.saveState(true);
      TELC.showToast('📅 Added to Daily Command (' + d.id + ')', 'Slotted ' + dur + 'm block for ' + it.title + '.', false);
    },
    'tr33-push-family': function (el) {
      var it = findItemAcrossPools(el.getAttribute('data-id'));
      if (!it) return;
      var d = (TELC.getLifeDayObj && TELC.getLifeDayObj()) || { id: ((TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10)) };
      var costStr = (Number(it.familyCostEur) || 0) === 0 ? 'FREE (€0)' : ('~€' + it.familyCostEur);
      var fullTxt = '🗺️ ' + it.title + ' [' + costStr + ' • ' + (it.where || it.distLabel || 'Bremen') + ']: ' + (it.boysNote || '');
      var now = Date.now();
      TELC.state.familyComboHistory = TELC.state.familyComboHistory || {};
      var arr = TELC.state.familyComboHistory[d.id] = (TELC.state.familyComboHistory[d.id] || []).slice();
      arr.unshift({
        id: 'fc_' + now, type: 'local_area', dur: Number(it.durMin) || 60,
        text: fullTxt, src: 'user', meta: costStr, updatedAt: now, deleted: false
      });
      TELC.state.familyIdea = TELC.state.familyIdea || {};
      TELC.state.familyIdea[d.id] = fullTxt;
      if (TELC._famHub) TELC._famHub.ui.cIdx[d.id] = 0;
      TELC.saveState(true);
      TELC.showToast('👨‍👩‍👦‍👦 Sent to Today\'s Family Studio!', it.title + ' is ready on your Family tab.', false);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-tr33-month')) { ui.monthNum = Number(t.value) || 1; TELC.renderMain(); }
    else if (t.hasAttribute('data-tr33-aud')) { ui.audFilter = t.value || 'all'; TELC.renderMain(); }
    else if (t.hasAttribute('data-tr33-area')) { ui.areaFilter = t.value || 'all'; TELC.renderMain(); }
    else if (t.hasAttribute('data-tr33-gw-kind')) { ui.gwKind = t.value || 'all'; TELC.renderMain(); }
    else if (t.hasAttribute('data-tr33-gw-trans')) { ui.gwTrans = t.value || 'car'; TELC.renderMain(); }
    else if (t.hasAttribute('data-tr33-gw-bud')) { ui.gwBudget = t.value || 'moderate'; TELC.renderMain(); }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && ev.target && ev.target.id === 'tr33-gw-prompt') {
      ev.preventDefault();
      runAiGetawayPlanner();
    }
  });
})();
