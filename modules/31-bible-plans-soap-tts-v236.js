/* =====================================================================
   MODULE 31 (Standfest v23.6): 3-SLOT BIBLE PLANS, PODCASTS, BIBLEPROJECT,
   GITHUB PLAN SCRAPER & AI PLAN CREATOR
   - Independent & Continuation Reading Plans for Morning, 20:00 Family & Evening
   - All-66-Book Chapter-Aware BibleProject Video (youtube-nocookie) & Guide Hub
   - Companion Podcasts (Bible Recap, BibleProject, Crossway, Custom Links)
   - Open-Source GitHub Plan Discovery, Gemini JSON Normalizer & /plans/ Committer
   ===================================================================== */
/* __V236_MP1_BIBLE_PLANS_BIBLEPROJECT__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var SYNC_CFG_KEY = 'telc_cloud_sync_v1';

  TELC.registerDefaults({
    faithBiblePlans: [],
    faithSlotConfig: {
      morning: { mode: 'plan', planId: 'plan_default_sprint', cursor: 0 },
      family:  { mode: 'plan', planId: 'plan_gospels_boys', cursor: 0 },
      evening: { mode: 'plan', contFallback: 'next_step', planId: 'plan_psalms_rest', cursor: 0 }
    },
    faithPlanDoneDays: {},
    faithSoapEntries: {},
    faithBpVideoOverrides: {},
    faithPlanPodcastOverrides: {}
  });

  /* Ephemeral UI closure state — zero passive Cloud Sync dirtying! */
  var ui = {
    studioOpen: false,
    studioTab: 'slots',
    bpOpenSlot: {},
    bpEditSlot: '',
    podEditPlanId: '',
    /* AI / Preset Plan Creator */
    genArchetype: 'ot_nt_split',
    genDuration: 14,
    genLoad: 'standard',
    genSlotTarget: 'morning',
    genPrompt: '',
    stagedPlan: null,
    /* GitHub & Web Scraper */
    ghQuery: 'bible reading plan json',
    ghResults: [],
    ghRawInput: '',
    ghSourceUrl: '',
    ghLicenseNote: '',
    ghGuideOpen: false,
    ghStatusMsg: '',
    delAskPlanId: ''
  };

  function isPhone() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  function todayIso() {
    return (TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }

  /* =====================================================================
     1. ALL-66-BOOK CHAPTER-AWARE BIBLEPROJECT & COMPANION MEDIA MAPPER
     ===================================================================== */
  var OT_PLAYLIST = 'PLH0Szn1yYNeeVFodkI9J_WEATHQCwRZ0u';
  var NT_PLAYLIST = 'PLH0Szn1yYNecanpQqdixWAm3zHdhY2kPR';

  /* [code, name, guideSlug, ntFlag, ytDefault, splitChapter, ytPart2] */
  var BP_RAW = [
    ['GEN','Genesis','genesis',0,'GQI72THyO5I',12,'F4isSyennFo'],
    ['EXO','Exodus','exodus',0,'jH_aojNJM3E',19,'oNpTha80yyE'],
    ['LEV','Leviticus','leviticus',0,'',0,''],
    ['NUM','Numbers','numbers',0,'tp5MIrMZFqo',0,''],
    ['DEU','Deuteronomy','deuteronomy',0,'',0,''],
    ['JOS','Joshua','joshua',0,'',0,''],
    ['JDG','Judges','judges',0,'',0,''],
    ['RUT','Ruth','ruth',0,'',0,''],
    ['1SA','1 Samuel','1-samuel',0,'',0,''],
    ['2SA','2 Samuel','2-samuel',0,'',0,''],
    ['1KI','1 Kings','1-and-2-kings',0,'',0,''],
    ['2KI','2 Kings','1-and-2-kings',0,'',0,''],
    ['1CH','1 Chronicles','1-and-2-chronicles',0,'',0,''],
    ['2CH','2 Chronicles','1-and-2-chronicles',0,'',0,''],
    ['EZR','Ezra','ezra-nehemiah',0,'',0,''],
    ['NEH','Nehemiah','ezra-nehemiah',0,'',0,''],
    ['EST','Esther','esther',0,'',0,''],
    ['JOB','Job','job',0,'',0,''],
    ['PSA','Psalms','psalms',0,'j9phNEaPrv8',0,''],
    ['PRO','Proverbs','proverbs',0,'AzmYV8GNAIM',0,''],
    ['ECC','Ecclesiastes','ecclesiastes',0,'',0,''],
    ['SNG','Song of Songs','song-of-songs',0,'',0,''],
    ['ISA','Isaiah','isaiah',0,'',40,''],
    ['JER','Jeremiah','jeremiah',0,'',0,''],
    ['LAM','Lamentations','lamentations',0,'',0,''],
    ['EZK','Ezekiel','ezekiel',0,'',34,''],
    ['DAN','Daniel','daniel',0,'',0,''],
    ['HOS','Hosea','hosea',0,'',0,''],
    ['JOL','Joel','joel',0,'',0,''],
    ['AMO','Amos','amos',0,'',0,''],
    ['OBA','Obadiah','obadiah',0,'',0,''],
    ['JON','Jonah','jonah',0,'',0,''],
    ['MIC','Micah','micah',0,'',0,''],
    ['NAM','Nahum','nahum',0,'',0,''],
    ['HAB','Habakkuk','habakkuk',0,'',0,''],
    ['ZEP','Zephaniah','zephaniah',0,'',0,''],
    ['HAG','Haggai','haggai',0,'',0,''],
    ['ZEC','Zechariah','zechariah',0,'',0,''],
    ['MAL','Malachi','malachi',0,'',0,''],
    ['MAT','Matthew','matthew',1,'3Dv4-n6OYGI',14,'GGCF3OPWN14'],
    ['MRK','Mark','mark',1,'HGHqu9-DtXk',0,''],
    ['LUK','Luke','luke',1,'XIb_dCIxzr0',10,''],
    ['JHN','John','john',1,'G-2e9mMf7E8',13,'RUfh_wOsauk'],
    ['ACT','Acts','acts',1,'CGbNw855ksw',13,''],
    ['ROM','Romans','romans',1,'ej_6dVdJSIU',5,'0SVTl4Xa5fY'],
    ['1CO','1 Corinthians','1-corinthians',1,'',0,''],
    ['2CO','2 Corinthians','2-corinthians',1,'',0,''],
    ['GAL','Galatians','galatians',1,'',0,''],
    ['EPH','Ephesians','ephesians',1,'Y71r-T98E2Q',0,''],
    ['PHP','Philippians','philippians',1,'oE9qqW1-BkU',0,''],
    ['COL','Colossians','colossians',1,'',0,''],
    ['1TH','1 Thessalonians','1-thessalonians',1,'',0,''],
    ['2TH','2 Thessalonians','2-thessalonians',1,'',0,''],
    ['1TI','1 Timothy','1-timothy',1,'',0,''],
    ['2TI','2 Timothy','2-timothy',1,'',0,''],
    ['TIT','Titus','titus',1,'',0,''],
    ['PHM','Philemon','philemon',1,'',0,''],
    ['HEB','Hebrews','hebrews',1,'1fNWTZZwgbs',0,''],
    ['JAS','James','james',1,'qn-hLHWwRYY',0,''],
    ['1PE','1 Peter','1-peter',1,'',0,''],
    ['2PE','2 Peter','2-peter',1,'',0,''],
    ['1JN','1 John','1-3-john',1,'',0,''],
    ['2JN','2 John','1-3-john',1,'',0,''],
    ['3JN','3 John','1-3-john',1,'',0,''],
    ['JUD','Jude','jude',1,'',0,''],
    ['REV','Revelation','revelation',1,'5nvVVcYD-0w',12,'']
  ];

  var BP_BY_CODE = {}, BOOK_LOOKUP = {};
  BP_RAW.forEach(function (r) {
    var obj = {
      code: r[0], name: r[1], slug: r[2], isNt: Boolean(r[3]),
      yt1: r[4], splitCh: r[5], yt2: r[6]
    };
    BP_BY_CODE[r[0]] = obj;
    BOOK_LOOKUP[r[1].toLowerCase()] = obj;
    BOOK_LOOKUP[r[0].toLowerCase()] = obj;
  });
  BOOK_LOOKUP['psalm'] = BP_BY_CODE.PSA;
  BOOK_LOOKUP['song of solomon'] = BP_BY_CODE.SNG;
  BOOK_LOOKUP['canticles'] = BP_BY_CODE.SNG;
  BOOK_LOOKUP['first samuel'] = BP_BY_CODE['1SA'];
  BOOK_LOOKUP['second samuel'] = BP_BY_CODE['2SA'];
  BOOK_LOOKUP['first kings'] = BP_BY_CODE['1KI'];
  BOOK_LOOKUP['second kings'] = BP_BY_CODE['2KI'];
  BOOK_LOOKUP['first corinthians'] = BP_BY_CODE['1CO'];
  BOOK_LOOKUP['second corinthians'] = BP_BY_CODE['2CO'];
  BOOK_LOOKUP['first peter'] = BP_BY_CODE['1PE'];
  BOOK_LOOKUP['second peter'] = BP_BY_CODE['2PE'];
  BOOK_LOOKUP['first john'] = BP_BY_CODE['1JN'];

  function parseRefHead(refStr) {
    var first = String(refStr || '').split(/[;|]/)[0].trim();
    var m = /^([1-3]?\s*[A-Za-z]+(?:\s+of\s+[A-Za-z]+)?)\s+(\d+)/.exec(first);
    if (!m) {
      var bOnly = BOOK_LOOKUP[first.toLowerCase()];
      return bOnly ? { book: bOnly, chapter: 1 } : { book: BP_BY_CODE.PSA, chapter: 1 };
    }
    var bName = m[1].replace(/\s+/g, ' ').trim().toLowerCase();
    var bk = BOOK_LOOKUP[bName];
    if (!bk) {
      Object.keys(BOOK_LOOKUP).some(function (k) {
        if (k.length >= 4 && bName.indexOf(k) === 0) { bk = BOOK_LOOKUP[k]; return true; }
        return false;
      });
    }
    return { book: bk || BP_BY_CODE.PSA, chapter: parseInt(m[2], 10) || 1 };
  }

  function resolveBibleProjectForRef(refStr) {
    var parsed = parseRefHead(refStr);
    var bk = parsed.book, ch = parsed.chapter;
    var ovMap = (TELC.state && TELC.state.faithBpVideoOverrides) || {};
    var isPart2 = Boolean(bk.splitCh && ch >= bk.splitCh);
    var ovKey = isPart2 ? (bk.code + '_2') : bk.code;
    var ytId = ovMap[ovKey] || ovMap[bk.code] || (isPart2 && bk.yt2 ? bk.yt2 : bk.yt1) || '';
    var partLabel = bk.splitCh
      ? (isPart2 ? (bk.name + ' ' + bk.splitCh + '+') : (bk.name + ' 1–' + (bk.splitCh - 1)))
      : bk.name;
    var embedUrl = ytId
      ? ('https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) + '?rel=0')
      : ('https://www.youtube-nocookie.com/embed/videoseries?list=' + (bk.isNt ? NT_PLAYLIST : OT_PLAYLIST));
    return {
      code: bk.code,
      ovKey: ovKey,
      bookName: bk.name,
      chapter: ch,
      label: partLabel,
      hasDirectVideo: Boolean(ytId),
      ytId: ytId,
      embedUrl: embedUrl,
      guideUrl: 'https://bibleproject.com/guides/book-of-' + bk.slug + '/',
      exploreVideoUrl: 'https://bibleproject.com/explore/book-overviews/',
      podcastUrl: 'https://bibleproject.com/podcasts/the-bible-project-podcast/'
    };
  }

  /* =====================================================================
     2. BUILT-IN CURATED BIBLE PLANS (WITH PODCASTS & SPLIT SUPPORT)
     ===================================================================== */
  var BUILTIN_PLANS = [
    {
      id: 'plan_default_sprint',
      builtin: true,
      title: '🌿 Standfest Daily Grace & Wisdom (Calendar Synced)',
      category: 'Daily Rhythm',
      audience: 'personal',
      splitSupport: false,
      license: 'Built-In Standfest',
      companionMedia: {
        podcastTitle: 'ESV Daily Office & Crossway Audio',
        listenUrl: 'https://www.esv.org/resources/audio-player/'
      },
      totalDays: 0,
      days: []
    },
    {
      id: 'plan_chrono_recap',
      builtin: true,
      title: '📖 Chronological Foundations + The Bible Recap Podcast',
      category: 'Chronological',
      audience: 'personal',
      splitSupport: true,
      license: 'CC0 / Public Domain References',
      companionMedia: {
        podcastTitle: 'The Bible Recap (Daily Chronological Podcast)',
        listenUrl: 'https://www.thebiblerecap.com/start',
        youtubeUrl: 'https://www.youtube.com/@TheBibleRecap/playlists'
      },
      totalDays: 14,
      days: [
        { day:1,  title:'Creation & Image of God', morningPassages:['Genesis 1', 'Genesis 2'], eveningPassages:['Genesis 3'], passages:['Genesis 1', 'Genesis 2', 'Genesis 3'], theme:'God brings order, delight, and redemptive promise out of chaos.' },
        { day:2,  title:'East of Eden & Noah\'s Ark', morningPassages:['Genesis 4', 'Genesis 6'], eveningPassages:['Genesis 7'], passages:['Genesis 4', 'Genesis 6', 'Genesis 7'], theme:'Mercy and covenant preservation amidst human brokenness.' },
        { day:3,  title:'Rainbow Covenant & Babel', morningPassages:['Genesis 8', 'Genesis 9'], eveningPassages:['Genesis 11'], passages:['Genesis 8', 'Genesis 9', 'Genesis 11'], theme:'God remembers His creation and scatters human pride.' },
        { day:4,  title:'Suffering & Sovereignty (Job)', morningPassages:['Job 1', 'Job 2'], eveningPassages:['Job 38'], passages:['Job 1', 'Job 2', 'Job 38'], theme:'Trusting the Creator\'s wisdom when circumstances hurt.' },
        { day:5,  title:'Call of Abram', morningPassages:['Genesis 12', 'Genesis 13'], eveningPassages:['Genesis 15'], passages:['Genesis 12', 'Genesis 13', 'Genesis 15'], theme:'Blessed to be a blessing; righteousness counted by faith.' },
        { day:6,  title:'El Roi — The God Who Sees', morningPassages:['Genesis 16', 'Genesis 17'], eveningPassages:['Genesis 18'], passages:['Genesis 16', 'Genesis 17', 'Genesis 18'], theme:'Nothing is too hard for the LORD.' },
        { day:7,  title:'Jehovah Jireh on Mount Moriah', morningPassages:['Genesis 21'], eveningPassages:['Genesis 22'], passages:['Genesis 21', 'Genesis 22'], theme:'The LORD Himself provides the lamb.' },
        { day:8,  title:'Jacob\'s Ladder at Bethel', morningPassages:['Genesis 27'], eveningPassages:['Genesis 28'], passages:['Genesis 27', 'Genesis 28'], theme:'Grace meets fugitive sinners with heaven\'s stairway.' },
        { day:9,  title:'Wrestling with God (Peniel)', morningPassages:['Genesis 32'], eveningPassages:['Genesis 33'], passages:['Genesis 32', 'Genesis 33'], theme:'Limping in humble dependence under a new name.' },
        { day:10, title:'Joseph in the Pit & Potiphar\'s House', morningPassages:['Genesis 37'], eveningPassages:['Genesis 39'], passages:['Genesis 37', 'Genesis 39'], theme:'The LORD was with Joseph in faithful integrity.' },
        { day:11, title:'From Prison to Palace Steward', morningPassages:['Genesis 40'], eveningPassages:['Genesis 41'], passages:['Genesis 40', 'Genesis 41'], theme:'Waiting on God\'s timing shapes wise leadership.' },
        { day:12, title:'Judah\'s Plea & Joseph\'s Tears', morningPassages:['Genesis 44'], eveningPassages:['Genesis 45'], passages:['Genesis 44', 'Genesis 45'], theme:'God sent me before you to preserve life.' },
        { day:13, title:'Meant for Good', morningPassages:['Genesis 50'], eveningPassages:['Psalm 105:1-22'], passages:['Genesis 50', 'Psalm 105:1-22'], theme:'God weaves human trials into covenant rescue.' },
        { day:14, title:'Burning Bush & I AM', morningPassages:['Exodus 2'], eveningPassages:['Exodus 3'], passages:['Exodus 2', 'Exodus 3'], theme:'God hears the groaning of His people and draws near.' }
      ]
    },
    {
      id: 'plan_ot_nt_split',
      builtin: true,
      title: '☀️+🌙 OT Morning & NT Evening Split (21 Days)',
      category: 'OT/NT Split',
      audience: 'personal',
      splitSupport: true,
      license: 'CC0 / Public Domain References',
      companionMedia: {
        podcastTitle: 'BibleProject ReadScripture Companion',
        listenUrl: 'https://bibleproject.com/podcasts/the-bible-project-podcast/'
      },
      totalDays: 21,
      days: [
        { day:1,  title:'Creation Word & Incarnate Word', morningPassages:['Genesis 1'], eveningPassages:['John 1:1-18'], passages:['Genesis 1', 'John 1:1-18'], theme:'Light shines in the darkness through Christ the Creator.' },
        { day:2,  title:'First Garden & True Vine', morningPassages:['Genesis 2'], eveningPassages:['John 15:1-17'], passages:['Genesis 2', 'John 15:1-17'], theme:'Abiding in life-giving communion with God.' },
        { day:3,  title:'First Adam & Second Adam', morningPassages:['Genesis 3'], eveningPassages:['Romans 5:12-21'], passages:['Genesis 3', 'Romans 5:12-21'], theme:'Where sin increased, grace abounded all the more.' },
        { day:4,  title:'Abraham\'s Faith & Justification', morningPassages:['Genesis 15'], eveningPassages:['Romans 4:1-25'], passages:['Genesis 15', 'Romans 4:1-25'], theme:'Faith in the God who gives life to the dead.' },
        { day:5,  title:'Passover Lamb & Behold the Lamb', morningPassages:['Exodus 12:1-28'], eveningPassages:['John 1:29-51'], passages:['Exodus 12:1-28', 'John 1:29-51'], theme:'Sheltered under the blood of the spotless Lamb.' },
        { day:6,  title:'Red Sea & New Exodus Baptism', morningPassages:['Exodus 14'], eveningPassages:['1 Corinthians 10:1-13'], passages:['Exodus 14', '1 Corinthians 10:1-13'], theme:'Stand firm and see the salvation of the LORD.' },
        { day:7,  title:'Sinai Law & Sermon on the Mount', morningPassages:['Exodus 20:1-21'], eveningPassages:['Matthew 5:1-20'], passages:['Exodus 20:1-21', 'Matthew 5:1-20'], theme:'Christ fulfills the Law from the inside out.' },
        { day:8,  title:'Shema Fatherhood & Household Grace', morningPassages:['Deuteronomy 6'], eveningPassages:['Ephesians 6:1-18'], passages:['Deuteronomy 6', 'Ephesians 6:1-18'], theme:'Diligently impressing God\'s love at home and on the road.' },
        { day:9,  title:'Courage for Joshua & Spirit of Power', morningPassages:['Joshua 1'], eveningPassages:['2 Timothy 1:1-14'], passages:['Joshua 1', '2 Timothy 1:1-14'], theme:'Not a spirit of fear, but power, love, and self-control.' },
        { day:10, title:'David\'s Shepherd Psalm & Good Shepherd', morningPassages:['Psalm 23'], eveningPassages:['John 10:1-18'], passages:['Psalm 23', 'John 10:1-18'], theme:'The Good Shepherd lays down His life for the sheep.' },
        { day:11, title:'Davidic Covenant & Son of David', morningPassages:['2 Samuel 7:1-17'], eveningPassages:['Luke 1:26-38'], passages:['2 Samuel 7:1-17', 'Luke 1:26-38'], theme:'Of His kingdom there will be no end.' },
        { day:12, title:'Clean Heart & Bold Throne of Grace', morningPassages:['Psalm 51'], eveningPassages:['Hebrews 4:14-16'], passages:['Psalm 51', 'Hebrews 4:14-16'], theme:'Mercy and grace to help in time of need.' },
        { day:13, title:'Fear of the Lord & Wisdom from Above', morningPassages:['Proverbs 3:1-26'], eveningPassages:['James 3:13-18'], passages:['Proverbs 3:1-26', 'James 3:13-18'], theme:'Peaceable, gentle wisdom sown in peace.' },
        { day:14, title:'Thrice-Holy King & Exalted Christ', morningPassages:['Isaiah 6'], eveningPassages:['Philippians 2:1-13'], passages:['Isaiah 6', 'Philippians 2:1-13'], theme:'Humble service flowing from seeing God\'s holiness.' },
        { day:15, title:'Comfort for the Weary & Easy Yoke', morningPassages:['Isaiah 40:12-31'], eveningPassages:['Matthew 11:25-30'], passages:['Isaiah 40:12-31', 'Matthew 11:25-30'], theme:'Renewed strength and soul-rest in Jesus.' },
        { day:16, title:'Suffering Servant & Cross of Christ', morningPassages:['Isaiah 53'], eveningPassages:['1 Peter 2:18-25'], passages:['Isaiah 53', '1 Peter 2:18-25'], theme:'By His wounds you have been healed.' },
        { day:17, title:'New Covenant Heart & Spirit Life', morningPassages:['Jeremiah 31:31-37'], eveningPassages:['Romans 8:1-17'], passages:['Jeremiah 31:31-37', 'Romans 8:1-17'], theme:'No condemnation; led by the Spirit as sons.' },
        { day:18, title:'Dry Bones & Resurrection Hope', morningPassages:['Ezekiel 37:1-14'], eveningPassages:['Romans 8:18-39'], passages:['Ezekiel 37:1-14', 'Romans 8:18-39'], theme:'Nothing can separate us from the love of God.' },
        { day:19, title:'New Mercies & Contentment in All Things', morningPassages:['Lamentations 3:19-33'], eveningPassages:['Philippians 4:4-13'], passages:['Lamentations 3:19-33', 'Philippians 4:4-13'], theme:'Steadfast mercies every morning; peace guarding the heart.' },
        { day:20, title:'Watchman\'s Faith & Armor of Light', morningPassages:['Habakkuk 3:17-19'], eveningPassages:['1 Thessalonians 5:1-24'], passages:['Habakkuk 3:17-19', '1 Thessalonians 5:1-24'], theme:'Rejoicing in the God of our salvation.' },
        { day:21, title:'Tree of Life Restored', morningPassages:['Isaiah 65:17-25'], eveningPassages:['Revelation 21:1-7'], passages:['Isaiah 65:17-25', 'Revelation 21:1-7'], theme:'Behold, I am making all things new.' }
      ]
    },
    {
      id: 'plan_mcheyne_core',
      builtin: true,
      title: '📜 M\'Cheyne Family & Secret Readings (4 Passages/Day)',
      category: 'M\'Cheyne',
      audience: 'personal',
      splitSupport: true,
      license: 'Public Domain (Robert Murray M\'Cheyne)',
      companionMedia: {
        podcastTitle: 'For the Love of God (D.A. Carson / TGC Podcast)',
        listenUrl: 'https://www.thegospelcoalition.org/podcasts/for-the-love-of-god/'
      },
      totalDays: 7,
      days: [
        { day:1, title:'M\'Cheyne Day 1 — Beginnings & Birth of Christ', morningPassages:['Genesis 1', 'Matthew 1'], eveningPassages:['Ezra 1', 'Acts 1'], passages:['Genesis 1', 'Matthew 1', 'Ezra 1', 'Acts 1'], theme:'God initiates creation, incarnation, return, and mission.' },
        { day:2, title:'M\'Cheyne Day 2 — Rest, Magi & Pentecost', morningPassages:['Genesis 2', 'Matthew 2'], eveningPassages:['Ezra 2', 'Acts 2'], passages:['Genesis 2', 'Matthew 2', 'Ezra 2', 'Acts 2'], theme:'Worshipping the newborn King and receiving the Spirit.' },
        { day:3, title:'M\'Cheyne Day 3 — Fall, Repentance & Healing', morningPassages:['Genesis 3', 'Matthew 3'], eveningPassages:['Ezra 3', 'Acts 3'], passages:['Genesis 3', 'Matthew 3', 'Ezra 3', 'Acts 3'], theme:'Repentance and restoration at the temple gate.' },
        { day:4, title:'M\'Cheyne Day 4 — Temptation & Bold Witness', morningPassages:['Genesis 4', 'Matthew 4'], eveningPassages:['Ezra 4', 'Acts 4'], passages:['Genesis 4', 'Matthew 4', 'Ezra 4', 'Acts 4'], theme:'Standing firm on Scripture under pressure.' },
        { day:5, title:'M\'Cheyne Day 5 — Beatitudes & Integrity', morningPassages:['Genesis 5', 'Matthew 5'], eveningPassages:['Ezra 5', 'Acts 5'], passages:['Genesis 5', 'Matthew 5', 'Ezra 5', 'Acts 5'], theme:'Kingdom character before God and people.' },
        { day:6, title:'M\'Cheyne Day 6 — Secret Prayer & Servant Care', morningPassages:['Genesis 6', 'Matthew 6'], eveningPassages:['Ezra 6', 'Acts 6'], passages:['Genesis 6', 'Matthew 6', 'Ezra 6', 'Acts 6'], theme:'Seeking first God\'s kingdom without anxiety.' },
        { day:7, title:'M\'Cheyne Day 7 — Wise Builders on the Rock', morningPassages:['Genesis 7', 'Matthew 7'], eveningPassages:['Ezra 7', 'Acts 7'], passages:['Genesis 7', 'Matthew 7', 'Ezra 7', 'Acts 7'], theme:'Building our household on the words of Christ.' }
      ]
    },
    {
      id: 'plan_gospels_boys',
      builtin: true,
      title: '👦 Miracles & Courage of Jesus (20:00 Family Plan for Juandré, Divan & Daniel)',
      category: 'Family Gospels',
      audience: 'family',
      splitSupport: false,
      license: 'Built-In Standfest Family',
      companionMedia: {
        podcastTitle: 'BibleProject Gospel of Mark & Luke Series',
        listenUrl: 'https://bibleproject.com/explore/book-overviews/'
      },
      totalDays: 14,
      days: [
        { day:1,  title:'Jesus Calms the Storm on Galilee', passages:['Mark 4:35-41'], theme:'Even the wind and waves obey Jesus when we feel afraid.' },
        { day:2,  title:'Four Friends Lower a Paralytic Through the Roof', passages:['Mark 2:1-12'], theme:'True friends bring one another to Jesus, who forgives and heals.' },
        { day:3,  title:'Five Loaves & Two Fish Feed 5,000', passages:['John 6:1-15'], theme:'Jesus multiplies small offerings given gladly to Him.' },
        { day:4,  title:'David & Goliath — Battle Belongs to the LORD', passages:['1 Samuel 17:32-50'], theme:'God gives courage to young hearts who trust His name.' },
        { day:5,  title:'Jesus Walks on Water & Catches Peter', passages:['Matthew 14:22-33'], theme:'Keep eyes on Jesus; cry "Lord, save me!" when sinking.' },
        { day:6,  title:'The Good Samaritan — Who Is My Neighbor?', passages:['Luke 10:25-37'], theme:'Mercy notices people in need and stops to help.' },
        { day:7,  title:'The Lost Son & Running Father', passages:['Luke 15:11-24'], theme:'Our Heavenly Father runs to welcome repentant hearts home.' },
        { day:8,  title:'Zacchaeus Climbs the Sycamore Tree', passages:['Luke 19:1-10'], theme:'Jesus knows your name and transforms greedy hearts into givers.' },
        { day:9,  title:'Blind Bartimaeus Calls Out to Jesus', passages:['Mark 10:46-52'], theme:'Never be too shy to ask Jesus for mercy.' },
        { day:10, title:'The Wise & Foolish Builders', passages:['Matthew 7:24-29'], theme:'Hearing AND doing Jesus\' words builds a storm-proof house.' },
        { day:11, title:'Jesus Blesses the Children', passages:['Mark 10:13-16'], theme:'Every boy — from 12yo to 5m baby — is welcomed in Jesus\' arms.' },
        { day:12, title:'Armor of God for Everyday Courage', passages:['Ephesians 6:10-18'], theme:'Putting on truth, righteousness, faith, and God\'s Word.' },
        { day:13, title:'Empty Tomb & Risen King', passages:['Luke 24:1-12'], theme:'He is not here, He has risen!' },
        { day:14, title:'Breakfast on the Beach with Jesus', passages:['John 21:1-17'], theme:'Jesus restores failures with warm grace and a mission.' }
      ]
    },
    {
      id: 'plan_psalms_rest',
      builtin: true,
      title: '🌙 Psalms of Peace & Nightly Rest (14 Evenings)',
      category: 'Evening Psalms',
      audience: 'evening',
      splitSupport: false,
      license: 'Built-In Standfest Evening',
      companionMedia: {
        podcastTitle: 'ESV Psalms Nightly Audio',
        listenUrl: 'https://www.esv.org/Psalm+4/'
      },
      totalDays: 14,
      days: [
        { day:1,  title:'Lie Down & Sleep in Safety', passages:['Psalm 4:1-8'], theme:'In peace I will both lie down and sleep; You alone make me dwell in safety.' },
        { day:2,  title:'The LORD Is My Shepherd', passages:['Psalm 23:1-6'], theme:'Resting beside quiet waters under the Shepherd\'s care.' },
        { day:3,  title:'He Who Keeps You Will Not Slumber', passages:['Psalm 121:1-8'], theme:'God stays awake over our household while we sleep.' },
        { day:4,  title:'Calm & Quiet My Soul', passages:['Psalm 131:1-3'], theme:'Like a weaned child with its mother, quieted from anxious ambition.' },
        { day:5,  title:'Under the Shadow of the Almighty', passages:['Psalm 91:1-16'], theme:'Refuge and fortress against night fears.' },
        { day:6,  title:'Unless the LORD Builds the House', passages:['Psalm 127:1-5'], theme:'Releasing anxious toil; He gives to His beloved sleep.' },
        { day:7,  title:'Search Me & Lead Me', passages:['Psalm 139:1-18'], theme:'Known completely and held securely by God\'s hand.' },
        { day:8,  title:'My Soul Waits in Silence', passages:['Psalm 62:1-8'], theme:'Pouring out our heart before our Rock and refuge.' },
        { day:9,  title:'Bless the LORD, O My Soul', passages:['Psalm 103:1-14'], theme:'Remembering every benefit and fatherly compassion.' },
        { day:10, title:'Be Still & Know That I Am God', passages:['Psalm 46:1-11'], theme:'Unshakable peace when the world feels loud.' },
        { day:11, title:'Steadfast Love Better Than Life', passages:['Psalm 63:1-8'], theme:'Remembering God upon my bed in the watches of the night.' },
        { day:12, title:'Light & Salvation — Whom Shall I Fear?', passages:['Psalm 27:1-8'], theme:'Gazing upon the beauty of the LORD.' },
        { day:13, title:'Weeping May Tarry for the Night', passages:['Psalm 30:1-12'], theme:'Joy comes with the morning.' },
        { day:14, title:'Into Your Hand I Commit My Spirit', passages:['Psalm 31:1-8'], theme:'My times are in Your hand.' }
      ]
    }
  ];

  /* =====================================================================
     3. PLAN REGISTRY & 3-SLOT RESOLVER (MORNING / FAMILY / EVENING)
     ===================================================================== */
  function getAllPlans() {
    var custom = ((TELC.state && TELC.state.faithBiblePlans) || []).filter(function (p) {
      return p && p.id && !p.deleted && Array.isArray(p.days) && p.days.length > 0;
    });
    return BUILTIN_PLANS.concat(custom);
  }

  function findPlan(planId) {
    var all = getAllPlans();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === planId) return all[i];
    }
    return BUILTIN_PLANS[0];
  }

  function ensureSlotCfg() {
    var st = TELC.state;
    if (!st.faithSlotConfig || typeof st.faithSlotConfig !== 'object') {
      st.faithSlotConfig = {};
    }
    var defs = {
      morning: { mode: 'plan', planId: 'plan_default_sprint', cursor: 0 },
      family:  { mode: 'plan', planId: 'plan_gospels_boys', cursor: 0 },
      evening: { mode: 'plan', contFallback: 'next_step', planId: 'plan_psalms_rest', cursor: 0 }
    };
    ['morning', 'family', 'evening'].forEach(function (sl) {
      if (!st.faithSlotConfig[sl] || typeof st.faithSlotConfig[sl] !== 'object') {
        st.faithSlotConfig[sl] = Object.assign({}, defs[sl]);
      } else {
        Object.keys(defs[sl]).forEach(function (k) {
          if (st.faithSlotConfig[sl][k] === undefined) st.faithSlotConfig[sl][k] = defs[sl][k];
        });
      }
    });
    return st.faithSlotConfig;
  }

  function getPlanCompanionMedia(plan, dayEntry) {
    var ov = ((TELC.state && TELC.state.faithPlanPodcastOverrides) || {})[plan.id] || '';
    var base = Object.assign({}, plan.companionMedia || {});
    if (dayEntry && dayEntry.podcastUrl) base.listenUrl = dayEntry.podcastUrl;
    if (dayEntry && dayEntry.episodeTitle) base.episodeTitle = dayEntry.episodeTitle;
    if (ov) {
      base.customUrl = ov;
      if (!base.listenUrl) base.listenUrl = ov;
      if (!base.podcastTitle) base.podcastTitle = 'Companion Podcast / Audio';
    }
    return base;
  }

  function clampIdx(cursor, total) {
    if (!total || total <= 0) return 0;
    var n = Number(cursor) || 0;
    return ((n % total) + total) % total;
  }

  /**
   * Resolves the active Scripture, plan step, theme, BibleProject links & companion
   * podcast for `morning`, `family`, or `evening` on a given day object `d`.
   */
  function resolveSlot(d, slot) {
    d = d || (TELC.getLifeDayObj ? TELC.getLifeDayObj() : { id: todayIso(), scripture: 'Psalm 103:1-5', devoTheme: 'Daily Grace' });
    slot = (slot === 'family' || slot === 'evening') ? slot : 'morning';
    var cfgMap = ensureSlotCfg();
    var mCfg = cfgMap.morning, fCfg = cfgMap.family, eCfg = cfgMap.evening;

    var calScripture = d.scripture || 'Psalm 103:1-5';
    var calTheme = d.devoTheme || 'Steadfast covenant grace for marriage, fatherhood, and daily work.';

    /* Helper to resolve any specific plan + step index */
    function buildFromPlan(plan, rawIdx, partMode, badgeText) {
      if (!plan || plan.id === 'plan_default_sprint' || !plan.days || !plan.days.length) {
        var bpCal = resolveBibleProjectForRef(calScripture);
        return {
          slot: slot,
          mode: partMode || 'calendar',
          planId: 'plan_default_sprint',
          planTitle: BUILTIN_PLANS[0].title,
          badge: badgeText || '🌿 Daily Rhythm',
          stepIdx: 0,
          stepNum: 1,
          totalDays: 0,
          scripture: calScripture,
          passages: [calScripture],
          title: d.label ? (d.label + ' Scripture') : 'Daily Scripture',
          theme: calTheme,
          companionMedia: getPlanCompanionMedia(BUILTIN_PLANS[0], null),
          bp: bpCal
        };
      }
      var idx = clampIdx(rawIdx, plan.days.length);
      var entry = plan.days[idx] || plan.days[0];
      var allP = Array.isArray(entry.passages) && entry.passages.length ? entry.passages : ['Psalm 103:1-5'];
      var chosenP = allP;

      if (partMode === 'split_morning') {
        if (Array.isArray(entry.morningPassages) && entry.morningPassages.length) chosenP = entry.morningPassages;
        else if (allP.length >= 2) chosenP = allP.slice(0, Math.ceil(allP.length / 2));
      } else if (partMode === 'split_evening') {
        if (Array.isArray(entry.eveningPassages) && entry.eveningPassages.length) chosenP = entry.eveningPassages;
        else if (allP.length >= 2) chosenP = allP.slice(Math.ceil(allP.length / 2));
      }

      var refJoined = chosenP.join('; ');
      return {
        slot: slot,
        mode: partMode || 'plan',
        planId: plan.id,
        planTitle: plan.title,
        badge: badgeText || ('Day ' + (idx + 1) + '/' + plan.days.length),
        stepIdx: idx,
        stepNum: idx + 1,
        totalDays: plan.days.length,
        scripture: refJoined,
        passages: chosenP,
        allDayPassages: allP,
        title: entry.title || ('Day ' + (idx + 1)),
        theme: entry.theme || calTheme,
        companionMedia: getPlanCompanionMedia(plan, entry),
        bp: resolveBibleProjectForRef(chosenP[0] || refJoined)
      };
    }

    var mPlan = findPlan(mCfg.planId);
    var mHasMulti = false;
    if (mPlan && mPlan.days && mPlan.days.length) {
      var mEntry = mPlan.days[clampIdx(mCfg.cursor, mPlan.days.length)];
      mHasMulti = Boolean(mEntry && ((Array.isArray(mEntry.eveningPassages) && mEntry.eveningPassages.length) || (Array.isArray(mEntry.passages) && mEntry.passages.length >= 2)));
    }
    var eveContinuesMorning = (eCfg.mode === 'continue');

    if (slot === 'morning') {
      var mPart = (eveContinuesMorning && mHasMulti) ? 'split_morning' : 'plan';
      var mBadge = (mPlan.days && mPlan.days.length)
        ? ('Day ' + (clampIdx(mCfg.cursor, mPlan.days.length) + 1) + '/' + mPlan.days.length + (mPart === 'split_morning' ? ' • Part 1 (AM)' : ''))
        : '🌿 Daily Grace';
      return buildFromPlan(mPlan, mCfg.cursor, mPart, mBadge);
    }

    if (slot === 'family') {
      if (fCfg.mode === 'link_morning') {
        var mRes = resolveSlot(d, 'morning');
        return Object.assign({}, mRes, { slot: 'family', mode: 'link_morning', badge: '🔗 Linked to Morning' });
      }
      var fPlan = findPlan(fCfg.planId);
      return buildFromPlan(fPlan, fCfg.cursor, 'plan');
    }

    /* Evening Position Resolution (Q2A: Smart Split / Next-Step Continuation / Separate Plan / Examen) */
    if (eCfg.mode === 'examen') {
      var amEx = resolveSlot(d, 'morning');
      return Object.assign({}, amEx, {
        slot: 'evening',
        mode: 'examen',
        badge: '🌙 Night Examen on Morning Word',
        theme: 'Peaceful night review, gratitude & surrender anchored in today\'s Morning Scripture (Psalm 4:8).'
      });
    }

    if (eCfg.mode === 'continue') {
      if (!mPlan || mPlan.id === 'plan_default_sprint' || !mPlan.days || !mPlan.days.length) {
        var amDef = resolveSlot(d, 'morning');
        return Object.assign({}, amDef, {
          slot: 'evening',
          mode: 'continue_examen',
          badge: '🔗 Morning Word Examen',
          theme: 'Continuing today\'s Scripture in quiet evening reflection & prayer.'
        });
      }
      if (mHasMulti) {
        var sIdx = clampIdx(mCfg.cursor, mPlan.days.length);
        return buildFromPlan(mPlan, sIdx, 'split_evening', '🔗 Day ' + (sIdx + 1) + '/' + mPlan.days.length + ' • Part 2 (PM)');
      }
      if (eCfg.contFallback === 'examen') {
        var amSingle = resolveSlot(d, 'morning');
        return Object.assign({}, amSingle, {
          slot: 'evening',
          mode: 'continue_examen',
          badge: '🔗 Examen (Day ' + amSingle.stepNum + ')',
          theme: 'Restful evening meditation on today\'s Morning chapter.'
        });
      }
      var nextStepIdx = clampIdx((Number(mCfg.cursor) || 0) + 1, mPlan.days.length);
      return buildFromPlan(mPlan, nextStepIdx, 'continue_next', '🔗 Step ' + (nextStepIdx + 1) + '/' + mPlan.days.length + ' (+1 Reading)');
    }

    /* Separate Evening Plan (Default: Psalms of Peace & Nightly Rest) */
    var ePlan = findPlan(eCfg.planId);
    return buildFromPlan(ePlan, eCfg.cursor, 'plan');
  }

  function stepSlotCursor(slot, delta) {
    var cfgMap = ensureSlotCfg();
    var sc = cfgMap[slot];
    if (!sc) return;
    if (slot === 'evening' && sc.mode === 'continue') {
      cfgMap.morning.cursor = Math.max(0, (Number(cfgMap.morning.cursor) || 0) + delta);
    } else if (slot === 'family' && sc.mode === 'link_morning') {
      cfgMap.morning.cursor = Math.max(0, (Number(cfgMap.morning.cursor) || 0) + delta);
    } else {
      sc.cursor = Math.max(0, (Number(sc.cursor) || 0) + delta);
    }
    TELC.saveState(true);
  }

  /* =====================================================================
     4. SLOT SELECTOR BAR & BIBLEPROJECT / PODCAST COMPANION RENDERER
     ===================================================================== */
  function renderSlotPlanBar(d, slot, res) {
    res = res || resolveSlot(d, slot);
    var cfgMap = ensureSlotCfg(), sc = cfgMap[slot];
    var plans = getAllPlans();
    var ph = isPhone();

    var slotOptionsHtml = '';
    if (slot === 'morning') {
      slotOptionsHtml = plans.map(function (p) {
        return '<option value="plan::' + esc(p.id) + '" ' + (sc.planId === p.id ? 'selected' : '') + '>' + esc(p.title) + '</option>';
      }).join('');
    } else if (slot === 'family') {
      slotOptionsHtml = '<option value="link_morning::" ' + (sc.mode === 'link_morning' ? 'selected' : '') + '>🔗 Follow Morning Devotional Passage</option>' +
        plans.map(function (p) {
          var sel = (sc.mode !== 'link_morning' && sc.planId === p.id);
          return '<option value="plan::' + esc(p.id) + '" ' + (sel ? 'selected' : '') + '>' + esc(p.title) + '</option>';
        }).join('');
    } else {
      slotOptionsHtml =
        '<optgroup label="🔗 Continuation &amp; Night Examen">' +
          '<option value="continue::next_step" ' + (sc.mode === 'continue' && sc.contFallback !== 'examen' ? 'selected' : '') + '>🔗 Continue Morning Plan (Part 2 / Next Step)</option>' +
          '<option value="continue::examen" ' + (sc.mode === 'continue' && sc.contFallback === 'examen' ? 'selected' : '') + '>🔗 Continue Morning Plan (Split or Night Examen)</option>' +
          '<option value="examen::" ' + (sc.mode === 'examen' ? 'selected' : '') + '>🌙 Evening Examen on Morning Scripture</option>' +
        '</optgroup>' +
        '<optgroup label="📚 Separate Evening Bible Plans">' +
          plans.map(function (p) {
            var sel = (sc.mode === 'plan' && sc.planId === p.id);
            return '<option value="plan::' + esc(p.id) + '" ' + (sel ? 'selected' : '') + '>' + esc(p.title) + '</option>';
          }).join('') +
        '</optgroup>';
    }

    var stepControls = res.totalDays > 0
      ? '<div class="inline-flex items-center gap-1 shrink-0">' +
          '<button type="button" data-act="bp31-step" data-slot="' + slot + '" data-d="-1" class="bg !py-1 !px-2 !text-[11px]" title="Previous Plan Day">&larr;</button>' +
          '<span class="tg bg-amber-100 text-amber-950 border border-amber-300 font-extrabold">' + esc(res.badge) + '</span>' +
          '<button type="button" data-act="bp31-step" data-slot="' + slot + '" data-d="1" class="bg !py-1 !px-2 !text-[11px]" title="Advance to Next Plan Day">&rarr;</button>' +
        '</div>'
      : '<span class="tg bg-amber-100 text-amber-950 border border-amber-300 shrink-0">' + esc(res.badge) + '</span>';

    return '<div class="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/90 space-y-2 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5 min-w-0 max-w-full">' +
        '<div class="flex items-center gap-1.5 flex-1 basis-full sm:basis-[220px] min-w-0 max-w-full">' +
          '<span class="text-[10px] font-extrabold uppercase text-amber-900 shrink-0">' + (ph ? 'Plan:' : 'Reading Plan:') + '</span>' +
          '<select data-bp31-slot-sel="' + slot + '" aria-label="Select Reading Plan for ' + slot + '" class="sl ' + (ph ? 'v235-mob-sel ' : '') + 'flex-1 w-full min-w-0 max-w-full !py-1">' +
            slotOptionsHtml +
          '</select>' +
        '</div>' +
        '<div class="flex items-center gap-1.5 shrink-0">' +
          stepControls +
          '<button type="button" data-act="bp31-open-studio" class="bg !py-1 !px-2 !text-[11px] !border-amber-300 !text-amber-950" title="Open Bible Plans Studio, AI Plan Creator &amp; GitHub Importer">📚 Plans</button>' +
        '</div>' +
      '</div>' +
      renderCompanionBar(slot, res) +
    '</div>';
  }

  function renderCompanionBar(slot, res) {
    var bp = res.bp || resolveBibleProjectForRef(res.scripture);
    var cm = res.companionMedia || {};
    var vidOpen = Boolean(ui.bpOpenSlot[slot]);
    var editVid = (ui.bpEditSlot === slot);
    var editPod = (ui.podEditPlanId && ui.podEditPlanId === res.planId);

    var rawPodUrl = cm.customUrl || cm.listenUrl || cm.spotifyUrl || cm.appleUrl || cm.youtubeUrl || '';
    var podUrl = TELC.kit.safeHttpsUrl ? TELC.kit.safeHttpsUrl(rawPodUrl, false, '') : rawPodUrl;
    /* Q3A: Official ESV Audio is now embedded directly in Scripture Reader; hide redundant developer-docs link */
    if (!cm.customUrl && /esv\.org\/resources/i.test(podUrl)) podUrl = '';
    var safeYtUrl = (cm.youtubeUrl && TELC.kit.safeHttpsUrl) ? TELC.kit.safeHttpsUrl(cm.youtubeUrl, false, '') : (cm.youtubeUrl || '');
    var podLabel = cm.episodeTitle || cm.podcastTitle || 'Companion Podcast';

    return '<div class="space-y-2 pt-1 border-t border-amber-200/60">' +
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<button type="button" data-act="bp31-tog-video" data-slot="' + slot + '" class="' + (vidOpen ? 'bd' : 'bg !border-indigo-300 !text-indigo-900') + ' !py-1 !px-2.5 !text-[11px] font-extrabold">' +
          '🎬 BibleProject: ' + esc(bp.label) + (vidOpen ? ' ▲' : ' ▾') +
        '</button>' +
        '<a href="' + esc(bp.guideUrl) + '" target="_blank" rel="noopener noreferrer" class="bg !py-1 !px-2.5 !text-[11px] font-bold">📘 Book Guide &nearr;</a>' +
        (podUrl
          ? '<a href="' + esc(podUrl) + '" target="_blank" rel="noopener noreferrer" class="ba !py-1 !px-2.5 !text-[11px]" title="' + esc(podLabel) + '">🎧 ' + esc(isPhone() ? 'Podcast' : podLabel) + ' &nearr;</a>'
          : '') +
        (safeYtUrl && safeYtUrl !== podUrl
          ? '<a href="' + esc(safeYtUrl) + '" target="_blank" rel="noopener noreferrer" class="bg !py-1 !px-2 !text-[11px]">▶️ Recap YT &nearr;</a>'
          : '') +
        '<button type="button" data-act="bp31-edit-pod-tog" data-pid="' + esc(res.planId) + '" class="bg !py-1 !px-2 !text-[10px]" title="Attach or edit a companion podcast / study link for this plan">🔗' + (podUrl ? '' : ' +Pod') + '</button>' +
      '</div>' +
      (!editPod ? '' :
        '<div class="p-2 rounded-xl bg-white border border-amber-300 flex flex-wrap items-center gap-1.5">' +
          '<input id="bp31-pod-url-in" type="url" value="' + esc(((TELC.state.faithPlanPodcastOverrides || {})[res.planId]) || podUrl) + '" placeholder="Paste Spotify, Apple Podcasts, YouTube or study guide URL..." class="in flex-1 min-w-[180px]" />' +
          '<button type="button" data-act="bp31-save-pod" data-pid="' + esc(res.planId) + '" class="bp !py-1 !px-2.5 !text-[11px]">💾 Save Link</button>' +
          '<button type="button" data-act="bp31-edit-pod-tog" data-pid="" class="bg !py-1 !px-2 !text-[11px]">&times;</button>' +
        '</div>') +
      (!vidOpen ? '' :
        '<div class="p-2.5 rounded-xl bg-slate-950 text-white space-y-2">' +
          '<div class="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">' +
            '<span class="font-extrabold text-amber-300">🎬 BibleProject Visual Overview — ' + esc(bp.label) + (bp.hasDirectVideo ? '' : ' (Playlist)') + '</span>' +
            '<div class="flex items-center gap-1.5">' +
              '<button type="button" data-act="bp31-edit-vid-tog" data-slot="' + slot + '" class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-200">✎ Pin YT ID</button>' +
              '<a href="' + esc(bp.guideUrl) + '" target="_blank" rel="noopener noreferrer" class="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-[10px] font-extrabold text-white">BibleProject.com &nearr;</a>' +
              '<button type="button" data-act="bp31-tog-video" data-slot="' + slot + '" class="px-2 py-0.5 rounded bg-slate-800 text-xs font-extrabold">&times;</button>' +
            '</div>' +
          '</div>' +
          (!editVid ? '' :
            '<div class="flex items-center gap-1.5 bg-slate-900 p-2 rounded-lg border border-slate-700">' +
              '<input id="bp31-vid-id-in" type="text" value="' + esc(bp.ytId) + '" placeholder="11-char YouTube ID or URL for ' + esc(bp.label) + '..." class="in flex-1 !bg-slate-800 !text-white !border-slate-600" />' +
              '<button type="button" data-act="bp31-save-vid" data-ovk="' + esc(bp.ovKey) + '" class="ba !py-1 !px-2.5 !text-[11px]">Save</button>' +
            '</div>') +
          '<div class="relative w-full overflow-hidden rounded-xl border border-slate-800" style="padding-top:56.25%">' +
            '<iframe src="' + esc(bp.embedUrl) + '" title="BibleProject ' + esc(bp.label) + ' Overview" class="absolute inset-0 w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>' +
          '</div>' +
        '</div>') +
    '</div>';
  }

  /* =====================================================================
     5. AI & PRESET PLAN CREATOR + CONFIRM / DECLINE STAGING
     ===================================================================== */
  var ARCHETYPES = {
    ot_nt_split:   { label: '☀️+🌙 OT Morning & NT Evening Split', split: true, aud: 'personal', prompt: 'Pair 1 rich Old Testament chapter/passage for Morning with 1 fulfilling New Testament passage for Evening each day.' },
    chronological: { label: '📖 Chronological Storyline + BibleProject', split: true, aud: 'personal', prompt: 'Chronological walk through key turning-point chapters of redemptive history.' },
    gospels_first: { label: '✝️ Gospels First — Life & Words of Jesus', split: false, aud: 'personal', prompt: 'Walk through the life, parables, miracles, cross, and resurrection of Jesus across Matthew, Mark, Luke, and John.' },
    mcheyne_mini:  { label: '📜 M\'Cheyne Style (2 AM + 2 PM Passages)', split: true, aud: 'personal', prompt: 'M\'Cheyne-inspired daily rhythm with 2 Morning passages (OT Law/History + Gospel) and 2 Evening passages (Wisdom/Prophets + Acts/Epistles).' },
    psalms_nightly:{ label: '🌙 Psalms & Wisdom for Peaceful Sleep', split: false, aud: 'evening', prompt: 'Calming evening Psalms and Wisdom passages focused on trust, gratitude, release of anxiety, and sleep in peace.' },
    family_boys:   { label: '👦 Family Table Plan (Juandré 12y, Divan 8y & Daniel 5m)', split: false, aud: 'family', prompt: 'Engaging, action-filled Bible narratives and parables ideal for reading aloud in 10-15 minutes at 20:00 with our 12-year-old and 8-year-old sons (with 5-month-old baby brother present).' },
    topical_custom:{ label: '🎯 Custom Thematic / Pastoral Topic', split: false, aud: 'personal', prompt: 'Topical Scripture reading plan tailored to the user\'s custom theme.' }
  };

  function buildOfflineArchetypePlan(archKey, totalDays, customTopic) {
    var arch = ARCHETYPES[archKey] || ARCHETYPES.gospels_first;
    var seedPool = archKey === 'family_boys' ? BUILTIN_PLANS[4].days
      : archKey === 'psalms_nightly' ? BUILTIN_PLANS[5].days
      : archKey === 'mcheyne_mini' ? BUILTIN_PLANS[3].days
      : archKey === 'chronological' ? BUILTIN_PLANS[1].days
      : BUILTIN_PLANS[2].days;
    var days = [];
    for (var i = 0; i < totalDays; i++) {
      var src = seedPool[i % seedPool.length];
      days.push({
        day: i + 1,
        title: (customTopic ? (customTopic + ' — ') : '') + (src.title || ('Day ' + (i + 1))),
        morningPassages: src.morningPassages ? src.morningPassages.slice() : [],
        eveningPassages: src.eveningPassages ? src.eveningPassages.slice() : [],
        passages: src.passages.slice(),
        theme: src.theme
      });
    }
    return {
      id: 'bp_usr_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      title: customTopic ? ('✨ ' + customTopic + ' (' + totalDays + 'd)') : (arch.label + ' (' + totalDays + 'd)'),
      category: archKey,
      audience: arch.aud,
      splitSupport: Boolean(arch.split),
      license: 'User / Standfest Generated',
      companionMedia: archKey === 'chronological'
        ? { podcastTitle: 'The Bible Recap', listenUrl: 'https://www.thebiblerecap.com/start' }
        : { podcastTitle: 'BibleProject Podcast', listenUrl: 'https://bibleproject.com/podcasts/the-bible-project-podcast/' },
      totalDays: totalDays,
      days: days,
      targetSlot: ui.genSlotTarget || 'morning',
      updatedAt: Date.now(),
      deleted: false
    };
  }

  function normalizeRawPlanObject(rawObj, fallbackTitle, licenseStr, srcUrl) {
    if (!rawObj || !Array.isArray(rawObj.days) || !rawObj.days.length) return null;
    var cleanDays = rawObj.days.map(function (d, idx) {
      var am = Array.isArray(d.morningPassages) ? d.morningPassages.map(String).filter(Boolean) : [];
      var pm = Array.isArray(d.eveningPassages) ? d.eveningPassages.map(String).filter(Boolean) : [];
      var all = Array.isArray(d.passages) ? d.passages.map(String).filter(Boolean) : [];
      if (!all.length && (am.length || pm.length)) all = am.concat(pm);
      if (!all.length && d.scripture) all = [String(d.scripture)];
      if (!all.length && d.reference) all = [String(d.reference)];
      return {
        day: Number(d.day) || (idx + 1),
        title: String(d.title || ('Day ' + (idx + 1))).trim(),
        morningPassages: am,
        eveningPassages: pm,
        passages: all,
        podcastUrl: String(d.podcastUrl || '').trim(),
        theme: String(d.theme || d.note || '').trim()
      };
    }).filter(function (d) { return d.passages.length > 0; });

    if (!cleanDays.length) return null;
    var hasSplit = cleanDays.some(function (d) { return d.eveningPassages.length > 0 || d.passages.length >= 2; });
    var cm = (rawObj.companionMedia && typeof rawObj.companionMedia === 'object') ? rawObj.companionMedia : {};
    return {
      id: 'bp_usr_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      title: String(rawObj.title || fallbackTitle || 'Imported Bible Plan').trim(),
      category: String(rawObj.category || 'Custom').trim(),
      audience: rawObj.audience === 'family' ? 'family' : (rawObj.audience === 'evening' ? 'evening' : 'personal'),
      splitSupport: Boolean(rawObj.splitSupport || hasSplit),
      license: String(licenseStr || rawObj.license || 'Open / User Imported').trim(),
      sourceUrl: String(srcUrl || rawObj.sourceUrl || '').trim(),
      companionMedia: {
        podcastTitle: String(cm.podcastTitle || '').trim(),
        listenUrl: String(cm.listenUrl || '').trim(),
        youtubeUrl: String(cm.youtubeUrl || '').trim()
      },
      totalDays: cleanDays.length,
      days: cleanDays,
      targetSlot: ui.genSlotTarget || 'morning',
      updatedAt: Date.now(),
      deleted: false
    };
  }

  function runAiPlanGenerator() {
    if (TELC.isBusy('bp-gen-ai')) return;
    var dur = Math.max(3, Math.min(365, Number(ui.genDuration) || 14));
    var archKey = ui.genArchetype || 'ot_nt_split';
    var arch = ARCHETYPES[archKey] || ARCHETYPES.ot_nt_split;
    var topic = String(ui.genPrompt || '').trim();
    var loadMap = { light: 'Light (1 short passage, ~5-10 min)', standard: 'Standard (1-2 chapters, ~15-20 min)', deep: 'Deep (3-4 chapters, ~30+ min)' };

    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      ui.stagedPlan = buildOfflineArchetypePlan(archKey, dur, topic);
      TELC.renderMain();
      TELC.showToast('✨ Preset Plan Staged for Review', 'Confirm to save & activate, or adjust settings and re-generate.', false);
      return;
    }

    /* For >45-day plans, generate a rich 30-day cycle or full requested span up to 45 AI entries + deterministic expansion */
    var aiDays = Math.min(dur, 35);
    var sys = 'You are a Reformed/evangelical biblical theologian and family pastor designing a structured Bible reading plan for a 42yo Christian husband and father of 3 boys (Juandré 12y, Divan 8y, baby Daniel 5m) in Bremen. ' +
      'Archetype: ' + arch.label + ' (' + arch.prompt + '). Daily load: ' + (loadMap[ui.genLoad] || loadMap.standard) + '. ' +
      (arch.split || ui.genSlotTarget === 'split' ? 'Populate BOTH "morningPassages" and "eveningPassages" arrays for each day so Morning and Evening split cleanly! ' : '') +
      'Return ONLY valid JSON: {"title":"Plan Title","category":"' + archKey + '","audience":"' + arch.aud + '","splitSupport":' + (arch.split || ui.genSlotTarget === 'split' ? 'true' : 'false') + ',"companionMedia":{"podcastTitle":"BibleProject or Bible Recap","listenUrl":"https://bibleproject.com/podcasts/the-bible-project-podcast/"},"days":[{"day":1,"title":"Concise Day Title","morningPassages":["Book Ch"],"eveningPassages":["Book Ch"],"passages":["Book Ch"],"theme":"1-sentence Christ-centered takeaway"}]} (' + aiDays + ' days).';

    TELC.callAI({
      taskId: 'bp-gen-ai',
      expectJson: true,
      temp: 0.4,
      maxTokens: 3200,
      system: sys,
      prompt: 'Build a ' + aiDays + '-day Bible plan' + (topic ? (' focused on: ' + topic) : (' using archetype: ' + arch.label))
    }, function (js, err) {
      var norm = normalizeRawPlanObject(js, topic || arch.label, 'AI Generated (Standfest)');
      if (!norm) {
        ui.stagedPlan = buildOfflineArchetypePlan(archKey, dur, topic);
        TELC.showToast('Offline Archetype Staged', err || 'Used deterministic Scripture preset.', false);
      } else {
        if (dur > norm.days.length) {
          var baseLen = norm.days.length;
          for (var k = baseLen; k < dur; k++) {
            var cloneSrc = norm.days[k % baseLen];
            norm.days.push(Object.assign({}, cloneSrc, { day: k + 1, title: cloneSrc.title + ' (Cycle ' + (Math.floor(k / baseLen) + 1) + ')' }));
          }
          norm.totalDays = norm.days.length;
        }
        norm.targetSlot = ui.genSlotTarget || 'morning';
        ui.stagedPlan = norm;
      }
      TELC.renderMain();
    });
  }

  function confirmStagedPlan() {
    var sp = ui.stagedPlan;
    if (!sp) return;
    var st = TELC.state;
    st.faithBiblePlans = st.faithBiblePlans || [];
    sp.updatedAt = Date.now();
    sp.deleted = false;
    st.faithBiblePlans.unshift(sp);

    var cfgMap = ensureSlotCfg();
    var tgt = sp.targetSlot || 'morning';
    if (tgt === 'split') {
      cfgMap.morning.mode = 'plan';
      cfgMap.morning.planId = sp.id;
      cfgMap.morning.cursor = 0;
      cfgMap.evening.mode = 'continue';
      cfgMap.evening.contFallback = 'next_step';
    } else if (tgt === 'family') {
      cfgMap.family.mode = 'plan';
      cfgMap.family.planId = sp.id;
      cfgMap.family.cursor = 0;
    } else if (tgt === 'evening') {
      cfgMap.evening.mode = 'plan';
      cfgMap.evening.planId = sp.id;
      cfgMap.evening.cursor = 0;
    } else {
      cfgMap.morning.mode = 'plan';
      cfgMap.morning.planId = sp.id;
      cfgMap.morning.cursor = 0;
    }

    ui.stagedPlan = null;
    ui.studioTab = 'slots';
    TELC.saveState(true);
    TELC.renderMain();
    TELC.showToast('✅ Bible Plan Saved & Activated!', sp.title + ' (' + sp.totalDays + ' days) is now active.', false);
  }

  /* =====================================================================
     6. GITHUB & OPEN-WEB BIBLE PLAN SCRAPER, NORMALIZER & /plans/ COMMITTER
     ===================================================================== */
  var SAFE_LICENSES = { 'mit':1, 'cc0-1.0':1, 'unlicense':1, '0bsd':1, 'bsd-2-clause':1, 'bsd-3-clause':1, 'apache-2.0':1, 'isc':1 };

  function loadIsolatedGithubCfg() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null;
      return raw ? (JSON.parse(raw) || {}) : {};
    } catch (e) { return {}; }
  }

  function deterministicParseTextPlan(rawText, fallbackTitle) {
    var txt = String(rawText || '').trim();
    if (!txt) return null;
    /* 1. Try direct JSON parse first */
    if (txt[0] === '{' || txt[0] === '[') {
      try {
        var parsed = JSON.parse(txt);
        if (Array.isArray(parsed)) {
          return normalizeRawPlanObject({
            title: fallbackTitle || 'Imported JSON Bible Plan',
            days: parsed.map(function (item, idx) {
              if (typeof item === 'string') return { day: idx + 1, passages: [item] };
              var pList = item.passages || item.readings || item.reading || item.scripture || item.verses || item.ref || [];
              if (typeof pList === 'string') pList = pList.split(/[;|]/).map(function (s) { return s.trim(); }).filter(Boolean);
              return {
                day: item.day || (idx + 1),
                title: item.title || ('Day ' + (idx + 1)),
                morningPassages: Array.isArray(item.morning) ? item.morning : (item.morning ? [String(item.morning)] : []),
                eveningPassages: Array.isArray(item.evening) ? item.evening : (item.evening ? [String(item.evening)] : []),
                passages: Array.isArray(pList) ? pList : []
              };
            })
          }, fallbackTitle, ui.ghLicenseNote);
        }
        if (parsed && Array.isArray(parsed.days || parsed.readings || parsed.schedule || parsed.data)) {
          parsed.days = parsed.days || parsed.readings || parsed.schedule || parsed.data;
          return normalizeRawPlanObject(parsed, fallbackTitle, ui.ghLicenseNote, ui.ghSourceUrl);
        }
      } catch (e) {}
    }

    /* 2. Regex line-by-line Scripture extractor for CSV / Markdown / Text reading lists (handles 365 days cleanly!) */
    var lines = txt.split(/\r?\n/);
    var refRe = /\b([1-3]?\s*(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Song of (?:Songs|Solomon)|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation)\s+\d+(?::\d+(?:-\d+)?)?(?:\s*-\s*\d+(?::\d+)?)?)/gi;
    var days = [];
    lines.forEach(function (ln) {
      var hits = [], m;
      refRe.lastIndex = 0;
      while ((m = refRe.exec(ln)) !== null) {
        hits.push(m[1].replace(/\s+/g, ' ').trim());
      }
      if (hits.length) {
        days.push({
          day: days.length + 1,
          title: 'Day ' + (days.length + 1) + ' (' + hits[0] + ')',
          morningPassages: hits.length >= 2 ? hits.slice(0, Math.ceil(hits.length / 2)) : [],
          eveningPassages: hits.length >= 2 ? hits.slice(Math.ceil(hits.length / 2)) : [],
          passages: hits
        });
      }
    });
    if (!days.length) return null;
    return normalizeRawPlanObject({ title: fallbackTitle || 'Imported Reading Plan', days: days }, fallbackTitle, ui.ghLicenseNote, ui.ghSourceUrl);
  }

  function searchGithubReadingPlans() {
    var q = String(ui.ghQuery || 'bible reading plan json').trim();
    ui.ghStatusMsg = '⏳ Searching GitHub open-source repositories…';
    TELC.renderMain();

    var ghCfg = loadIsolatedGithubCfg();
    var headers = { 'Accept': 'application/vnd.github+json' };
    if (ghCfg.token) headers['Authorization'] = 'Bearer ' + ghCfg.token;

    var url = 'https://api.github.com/search/repositories?q=' + encodeURIComponent(q + ' bible plan') + '&sort=stars&per_page=8';
    window.fetch(url, { method: 'GET', headers: headers }).then(function (r) {
      if (r.status === 403 || r.status === 429) throw new Error('GitHub public search rate limit hit. Add/connect your GitHub Sync token in Settings → Sync or paste a raw URL below.');
      if (!r.ok) throw new Error('GitHub search HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      var items = (data && Array.isArray(data.items)) ? data.items : [];
      ui.ghResults = items.map(function (repo) {
        var spdx = (repo.license && repo.license.spdx_id) ? String(repo.license.spdx_id) : 'Unspecified';
        var isSafe = Boolean(SAFE_LICENSES[spdx.toLowerCase()]);
        return {
          fullName: repo.full_name,
          desc: repo.description || 'Bible reading plan repository',
          stars: repo.stargazers_count || 0,
          branch: repo.default_branch || 'main',
          htmlUrl: repo.html_url,
          license: spdx,
          licenseSafe: isSafe
        };
      });
      ui.ghStatusMsg = ui.ghResults.length
        ? ('Found ' + ui.ghResults.length + ' repositories. Check license badge (🟢 Open License) and tap Scan JSON/MD.')
        : 'No matching repositories found. Try "chronological bible plan" or "mcheyne json".';
      TELC.renderMain();
    }).catch(function (err) {
      ui.ghStatusMsg = '⚠️ ' + (err && err.message ? err.message : String(err));
      TELC.renderMain();
    });
  }

  function scanGithubRepoForPlanFiles(fullName, branch, licenseSpdx) {
    ui.ghStatusMsg = '⏳ Scanning ' + fullName + ' for JSON / Markdown / CSV plan files…';
    TELC.renderMain();

    var ghCfg = loadIsolatedGithubCfg();
    var headers = { 'Accept': 'application/vnd.github+json' };
    if (ghCfg.token) headers['Authorization'] = 'Bearer ' + ghCfg.token;

    var treeUrl = 'https://api.github.com/repos/' + fullName + '/git/trees/' + encodeURIComponent(branch || 'main') + '?recursive=1';
    window.fetch(treeUrl, { method: 'GET', headers: headers }).then(function (r) {
      if (!r.ok) throw new Error('Could not list repository tree (HTTP ' + r.status + ')');
      return r.json();
    }).then(function (treeData) {
      var blobs = ((treeData && treeData.tree) || []).filter(function (node) {
        return node.type === 'blob' && /\.(json|csv|md|txt)$/i.test(node.path) &&
          !/package(-lock)?\.json|tsconfig|composer|eslintrc|README\.md/i.test(node.path) &&
          (node.size || 0) < 450000;
      });
      /* Prefer .json files with plan/bible/day/mcheyne/chrono in filename */
      blobs.sort(function (a, b) {
        var score = function (p) {
          return (/\.json$/i.test(p) ? 10 : 0) + (/(plan|bible|reading|mcheyne|chrono|schedule|days)/i.test(p) ? 8 : 0);
        };
        return score(b.path) - score(a.path);
      });
      if (!blobs.length) throw new Error('No candidate .json/.csv/.md plan files found in ' + fullName + '.');
      var pick = blobs[0];
      var rawUrl = 'https://raw.githubusercontent.com/' + fullName + '/' + encodeURIComponent(branch || 'main') + '/' + pick.path.split('/').map(encodeURIComponent).join('/');
      ui.ghSourceUrl = rawUrl;
      ui.ghLicenseNote = fullName + ' (' + (licenseSpdx || 'GitHub') + ')';
      return window.fetch(rawUrl).then(function (rr) {
        if (!rr.ok) throw new Error('Raw file fetch HTTP ' + rr.status);
        return rr.text();
      }).then(function (rawTxt) {
        ui.ghRawInput = rawTxt.slice(0, 120000);
        ui.ghStatusMsg = '✓ Loaded ' + pick.path + ' (' + Math.round(rawTxt.length / 1024) + ' KB). Normalizing into Standfest schema…';
        TELC.renderMain();
        normalizeAndStageImportedText(fullName.split('/')[1] + ' (' + pick.path.split('/').pop() + ')');
      });
    }).catch(function (err) {
      ui.ghStatusMsg = '⚠️ ' + (err && err.message ? err.message : String(err));
      TELC.renderMain();
    });
  }

  function fetchDirectRawPlanUrl() {
    var rawUrl = String(ui.ghSourceUrl || '').trim();
    if (!rawUrl || !/^https:\/\/(raw\.githubusercontent\.com|api\.github\.com)\//i.test(rawUrl)) {
      TELC.showToast('Use a raw.githubusercontent.com URL', 'For Strict-CSP security, direct fetches use raw.githubusercontent.com (or paste raw plan text directly below!).', false);
      return;
    }
    ui.ghStatusMsg = '⏳ Fetching raw plan file…';
    TELC.renderMain();
    window.fetch(rawUrl).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (txt) {
      ui.ghRawInput = txt.slice(0, 120000);
      ui.ghLicenseNote = ui.ghLicenseNote || 'raw.githubusercontent.com';
      normalizeAndStageImportedText(rawUrl.split('/').pop().replace(/\.[a-z]+$/i, ''));
    }).catch(function (err) {
      ui.ghStatusMsg = '⚠️ Fetch failed: ' + (err && err.message ? err.message : String(err));
      TELC.renderMain();
    });
  }

  function normalizeAndStageImportedText(fallbackTitle) {
    var raw = String(ui.ghRawInput || '').trim();
    if (!raw) {
      TELC.showToast('Paste or Fetch Plan Data First', 'Search a GitHub repo above, fetch a raw.githubusercontent.com URL, or paste JSON/Markdown/CSV readings.', false);
      return;
    }
    /* Fast deterministic pass first (preserves all 365 days intact without token truncation!) */
    var detPlan = deterministicParseTextPlan(raw, fallbackTitle);
    if (detPlan && detPlan.days.length >= 5 && !(TELC.hasPersonalKey && TELC.hasPersonalKey() && detPlan.days.length <= 40)) {
      ui.stagedPlan = detPlan;
      ui.ghStatusMsg = '✓ Normalized ' + detPlan.days.length + ' reading days! Review & Confirm below.';
      TELC.renderMain();
      return;
    }

    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      if (detPlan) {
        ui.stagedPlan = detPlan;
        ui.ghStatusMsg = '✓ Parsed ' + detPlan.days.length + ' reading days offline. Review & Confirm below.';
      } else {
        ui.ghStatusMsg = '⚠️ Could not detect Scripture references offline. Connect Gemini API Key for AI JSON normalization.';
      }
      TELC.renderMain();
      return;
    }

    if (TELC.isBusy('bp-norm-ai')) return;
    ui.ghStatusMsg = '⏳ Gemini AI normalizing raw plan into Standfest JSON schema…';
    TELC.renderMain();

    var snippet = raw.slice(0, 14000);
    var sys = 'Normalize the raw Bible reading plan text/JSON/CSV into Standfest\'s standardized JSON schema. Preserve accurate Scripture book/chapter references. If daily readings contain OT + NT or 2+ sections, populate "morningPassages" and "eveningPassages" as well as "passages". Return ONLY valid JSON: {"title":"Clean Plan Title","category":"Chronological|OT/NT Split|Gospels|Thematic|Custom","audience":"personal|family|evening","splitSupport":true,"companionMedia":{"podcastTitle":"","listenUrl":""},"days":[{"day":1,"title":"Day Title","morningPassages":["Gen 1"],"eveningPassages":["Matt 1"],"passages":["Gen 1","Matt 1"],"theme":"Short 8-word theme"}]}.';

    TELC.callAI({
      taskId: 'bp-norm-ai',
      expectJson: true,
      temp: 0.2,
      maxTokens: 3200,
      system: sys,
      prompt: 'Source: ' + (fallbackTitle || 'Imported Plan') + '\nRaw Content:\n' + snippet
    }, function (js, err) {
      var aiNorm = normalizeRawPlanObject(js, fallbackTitle, ui.ghLicenseNote, ui.ghSourceUrl);
      if (aiNorm && detPlan && detPlan.days.length > aiNorm.days.length) {
        /* Keep AI metadata + titles on first chunk while preserving full 90-365 day schedule! */
        for (var i = aiNorm.days.length; i < detPlan.days.length; i++) {
          aiNorm.days.push(detPlan.days[i]);
        }
        aiNorm.totalDays = aiNorm.days.length;
      }
      ui.stagedPlan = aiNorm || detPlan;
      ui.ghStatusMsg = ui.stagedPlan
        ? ('✓ AI Normalized "' + ui.stagedPlan.title + '" (' + ui.stagedPlan.totalDays + ' days)! Confirm below to save.')
        : ('⚠️ Normalization error: ' + (err || 'Unrecognized format'));
      TELC.renderMain();
    });
  }

  /* Q6A: Optional 1-Tap Commit Normalized Plan JSON to `/plans/<slug>.json` in User's GitHub Repo */
  function commitPlanToGithubRepo(planId) {
    var plan = findPlan(planId);
    if (!plan) return;
    var c = loadIsolatedGithubCfg();
    if (!c.token || !c.owner || !c.repo) {
      TELC.showToast('Connect GitHub Sync First', 'Add your GitHub repo & Personal Access Token in Settings → Cloud Sync to commit /plans/*.json files.', false);
      return;
    }
    var slug = String(plan.title || plan.id).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || plan.id;
    var relPath = 'plans/' + slug + '.json';
    var apiBase = 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + relPath.split('/').map(encodeURIComponent).join('/');
    var branch = c.branch || 'main';
    var headers = {
      'Authorization': 'Bearer ' + c.token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };

    TELC.showToast('📤 Committing to GitHub…', 'Uploading ' + relPath + ' to ' + c.owner + '/' + c.repo + '…', false);
    window.fetch(apiBase + '?ref=' + encodeURIComponent(branch) + '&_t=' + Date.now(), { method: 'GET', headers: headers }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (existing) {
      var payloadJson = JSON.stringify(plan, null, 2);
      var bytes = new TextEncoder().encode(payloadJson);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      var body = {
        message: 'Standfest Bible Plan: ' + plan.title + ' (' + plan.totalDays + 'd)',
        content: btoa(bin),
        branch: branch
      };
      if (existing && existing.sha) body.sha = existing.sha;
      return window.fetch(apiBase, {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
        body: JSON.stringify(body)
      });
    }).then(function (putResp) {
      if (!putResp.ok) throw new Error('GitHub PUT HTTP ' + putResp.status);
      TELC.showToast('✅ Committed to GitHub /' + relPath, 'Saved cleanly inside ' + c.owner + '/' + c.repo + '.', false);
    }).catch(function (err) {
      TELC.showToast('GitHub Commit Notice', err && err.message ? err.message : String(err), true);
    });
  }

  /* =====================================================================
     7. BIBLE PLANS STUDIO DRAWER UI (PHONE NATIVE <SELECT> + DESKTOP TABS)
     ===================================================================== */
  function renderStagedPlanPreview() {
    var sp = ui.stagedPlan;
    if (!sp) return '';
    var sample = (sp.days || []).slice(0, 4);
    return '<div class="p-3 rounded-xl bg-emerald-50/90 border-2 border-emerald-400 space-y-2 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><span class="tg bg-emerald-600 text-white mr-1.5">✨ CANDIDATE PLAN READY</span>' +
          '<strong class="text-slate-900">' + esc(sp.title) + '</strong> ' +
          '<span class="text-slate-600">(' + sp.totalDays + ' days • ' + (sp.splitSupport ? '☀️/🌙 Split-Ready' : esc(sp.audience)) + ' • ' + esc(sp.license) + ')</span></div>' +
        '<div class="flex items-center gap-1.5">' +
          '<select data-bp31-stage-slot="1" class="sl !py-1 !text-xs">' +
            [['morning','Assign: ☀️ Morning'],['family','Assign: 👨‍👩‍👦‍👦 20:00 Family'],['evening','Assign: 🌙 Evening'],['split','Assign: ☀️ AM + 🌙 PM Split']].map(function (o) {
              return '<option value="' + o[0] + '" ' + ((sp.targetSlot || 'morning') === o[0] ? 'selected' : '') + '>' + o[1] + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" data-act="bp31-stage-confirm" class="bp !py-1 !px-3">✅ Confirm &amp; Activate</button>' +
          '<button type="button" data-act="bp31-stage-decline" class="bg !py-1 !px-2.5 !text-rose-700">✕ Decline</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">' +
        sample.map(function (dy) {
          return '<div class="sc !p-2 !bg-white"><div class="text-[10px] font-extrabold text-indigo-800">Day ' + dy.day + ': ' + esc(dy.title) + '</div>' +
            '<div class="text-[11px] font-bold text-slate-800 mt-0.5">' + esc((dy.passages || []).join('; ')) + '</div>' +
            (dy.theme ? '<div class="text-[10px] text-slate-500 line-clamp-2">' + esc(dy.theme) + '</div>' : '') + '</div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function renderStudioDrawer(d) {
    if (!ui.studioOpen) return '';
    var ph = isPhone();
    var allPlans = getAllPlans();
    var tabList = [
      ['slots', '📋 1. My Plans & 3-Slot Assignments (' + allPlans.length + ')'],
      ['create', '✨ 2. AI Plan Creator & 1-Tap Presets'],
      ['github', '🌐 3. GitHub & Web Plan Scraper']
    ];

    var bodyHtml = '';
    if (ui.studioTab === 'slots') {
      var mRes = resolveSlot(d, 'morning'), fRes = resolveSlot(d, 'family'), eRes = resolveSlot(d, 'evening');
      bodyHtml = '<div class="space-y-3">' +
        '<div class="grid grid-cols-1 md:grid-cols-3 gap-2">' +
          [['☀️ Morning Position', mRes], ['👨‍👩‍👦‍👦 20:00 Family Position', fRes], ['🌙 Evening Position', eRes]].map(function (pair) {
            var r = pair[1];
            return '<div class="sc space-y-1"><div class="text-[11px] font-extrabold text-amber-900">' + pair[0] + '</div>' +
              '<div class="text-xs font-extrabold text-slate-900 truncate">' + esc(r.planTitle) + '</div>' +
              '<div class="text-[11px] text-indigo-800 font-bold">' + esc(r.badge) + ' &bull; ' + esc(r.scripture) + '</div></div>';
          }).join('') +
        '</div>' +
        '<div class="space-y-1.5">' +
          '<div class="text-[11px] font-extrabold uppercase text-slate-500">Available Library &amp; Saved Plans</div>' +
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' +
            allPlans.map(function (p) {
              var askDel = (!p.builtin && ui.delAskPlanId === p.id);
              return '<div class="sc flex flex-col justify-between gap-2">' +
                '<div><div class="flex flex-wrap items-center justify-between gap-1">' +
                  '<span class="text-xs font-extrabold text-slate-900">' + esc(p.title) + '</span>' +
                  '<span class="tg bg-slate-100 text-slate-700">' + (p.totalDays ? (p.totalDays + 'd') : '365d') + (p.splitSupport ? ' • AM/PM' : '') + '</span></div>' +
                  '<div class="text-[10px] text-slate-500 mt-0.5">' + esc(p.category || 'Plan') + ' &bull; ' + esc(p.license || 'Built-In') +
                    (p.companionMedia && p.companionMedia.podcastTitle ? (' &bull; 🎧 ' + esc(p.companionMedia.podcastTitle)) : '') + '</div></div>' +
                '<div class="flex flex-wrap items-center gap-1 pt-1 border-t border-slate-100">' +
                  '<button type="button" data-act="bp31-assign" data-slot="morning" data-pid="' + esc(p.id) + '" class="bg !py-0.5 !px-2 !text-[10px]">☀️ Morning</button>' +
                  '<button type="button" data-act="bp31-assign" data-slot="family" data-pid="' + esc(p.id) + '" class="bg !py-0.5 !px-2 !text-[10px]">👨‍👩‍👦‍👦 20:00</button>' +
                  '<button type="button" data-act="bp31-assign" data-slot="evening" data-pid="' + esc(p.id) + '" class="bg !py-0.5 !px-2 !text-[10px]">🌙 Evening</button>' +
                  (p.splitSupport ? '<button type="button" data-act="bp31-assign" data-slot="split" data-pid="' + esc(p.id) + '" class="ba !py-0.5 !px-2 !text-[10px]">☀️+🌙 Split</button>' : '') +
                  (p.days && p.days.length ? '<button type="button" data-act="bp31-commit-gh" data-pid="' + esc(p.id) + '" class="bg !py-0.5 !px-2 !text-[10px]" title="Commit clean JSON to /plans/ in your GitHub repo">📤 /plans/</button>' : '') +
                  (!p.builtin ? (askDel
                    ? '<button type="button" data-act="bp31-del-yes" data-pid="' + esc(p.id) + '" class="br !py-0.5 !px-2 !text-[10px]">Confirm</button><button type="button" data-act="bp31-del-no" class="bg !py-0.5 !px-1.5 !text-[10px]">No</button>'
                    : '<button type="button" data-act="bp31-del-ask" data-pid="' + esc(p.id) + '" class="bg !py-0.5 !px-1.5 !text-[10px] !text-rose-700 ml-auto">🗑️</button>') : '') +
                '</div></div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>';
    } else if (ui.studioTab === 'create') {
      bodyHtml = '<div class="space-y-2.5">' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">' +
          '<div><label class="block text-[10px] font-extrabold uppercase text-slate-500 mb-0.5">Plan Archetype</label>' +
            '<select id="bp31-gen-arch" class="sl w-full">' +
              Object.keys(ARCHETYPES).map(function (k) {
                return '<option value="' + k + '" ' + (ui.genArchetype === k ? 'selected' : '') + '>' + esc(ARCHETYPES[k].label) + '</option>';
              }).join('') +
            '</select></div>' +
          '<div><label class="block text-[10px] font-extrabold uppercase text-slate-500 mb-0.5">Duration</label>' +
            '<select id="bp31-gen-dur" class="sl w-full">' +
              [[7,'7 Days (1 Week)'],[14,'14 Days (2 Weeks)'],[21,'21 Days (3 Weeks)'],[30,'30 Days (1 Month)'],[90,'90 Days (Quarter)'],[365,'365 Days (Full Year)']].map(function (dOpt) {
                return '<option value="' + dOpt[0] + '" ' + (Number(ui.genDuration) === dOpt[0] ? 'selected' : '') + '>' + dOpt[1] + '</option>';
              }).join('') +
            '</select></div>' +
          '<div><label class="block text-[10px] font-extrabold uppercase text-slate-500 mb-0.5">Daily Reading Load</label>' +
            '<select id="bp31-gen-load" class="sl w-full">' +
              [['light','Light (5–10m • 1 Passage)'],['standard','Standard (15–20m • 1–2 Ch)'],['deep','Deep (30m+ • 3–4 Ch)']].map(function (lOpt) {
                return '<option value="' + lOpt[0] + '" ' + (ui.genLoad === lOpt[0] ? 'selected' : '') + '>' + lOpt[1] + '</option>';
              }).join('') +
            '</select></div>' +
          '<div><label class="block text-[10px] font-extrabold uppercase text-slate-500 mb-0.5">Target Devotional Slot</label>' +
            '<select id="bp31-gen-slot" class="sl w-full">' +
              [['morning','☀️ Morning Position'],['family','👨‍👩‍👦‍👦 20:00 Family Position'],['evening','🌙 Evening Position'],['split','☀️+🌙 Morning & Evening Split']].map(function (sOpt) {
                return '<option value="' + sOpt[0] + '" ' + (ui.genSlotTarget === sOpt[0] ? 'selected' : '') + '>' + sOpt[1] + '</option>';
              }).join('') +
            '</select></div>' +
        '</div>' +
        '<div class="flex flex-col sm:flex-row gap-2">' +
          '<input id="bp31-gen-prompt" type="text" value="' + esc(ui.genPrompt) + '" placeholder="Optional custom focus (e.g., Peaceful fatherhood, Wisdom in engineering work, Advent with boys)..." class="in flex-1" />' +
          '<button type="button" data-act="bp31-run-gen" class="bp !py-2 !px-4 shrink-0">' + (TELC.isBusy('bp-gen-ai') ? '⏳ Designing Plan…' : '✨ Generate Candidate Plan') + '</button>' +
        '</div>' +
      '</div>';
    } else {
      bodyHtml = '<div class="space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="text-[11px] text-slate-600">Search public open-license GitHub repositories or paste any raw reading plan (JSON / CSV / Markdown) to normalize with Gemini AI.</div>' +
          '<button type="button" data-act="bp31-tog-gh-guide" class="bg !py-1 !px-2.5 !text-[11px]">' + (ui.ghGuideOpen ? '▲ Hide Setup Guide' : 'ℹ️ Setup &amp; License Guide') + '</button>' +
        '</div>' +
        (!ui.ghGuideOpen ? '' :
          '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-700">' +
            '<div class="font-extrabold text-slate-900">🛡️ GitHub Scraper, CORS, Rate-Limit &amp; Open-License Guide</div>' +
            '<ul class="list-disc pl-4 space-y-1">' +
              '<li><strong>Rate Limits &amp; Auth:</strong> Unauthenticated GitHub Search allows ~10 searches/min. If you configured <em>Settings &rarr; Cloud Sync</em>, Standfest automatically reuses your isolated token in localStorage for 30+ searches/min and lets you commit normalized plans straight into <code>/plans/*.json</code> in your repo!</li>' +
              '<li><strong>License Safety:</strong> Prefer repositories marked <strong>🟢 MIT / CC0 / Unlicense / Public Domain</strong>. Note that bare Scripture verse references (e.g., <code>Genesis 1; Matthew 1</code>) are factual citations, while copyrighted devotional essays should not be scraped.</li>' +
              '<li><strong>Direct Raw Fetch &amp; Offline Parser:</strong> You can fetch any <code>https://raw.githubusercontent.com/...</code> file directly or paste a 365-day reading list below — Standfest chunks &amp; normalizes all 365 days without truncation.</li>' +
            '</ul>' +
          '</div>') +
        '<div class="flex flex-col sm:flex-row gap-1.5">' +
          '<input id="bp31-gh-q" type="text" value="' + esc(ui.ghQuery) + '" placeholder="Search GitHub (e.g., mcheyne bible plan json, chronological bible)..." class="in flex-1" />' +
          '<button type="button" data-act="bp31-gh-search" class="bd !py-1.5 !px-3 shrink-0">🔍 Search GitHub</button>' +
        '</div>' +
        (ui.ghStatusMsg ? '<div class="text-[11px] font-bold text-indigo-900 bg-indigo-50/80 border border-indigo-200 rounded-lg px-2.5 py-1.5">' + esc(ui.ghStatusMsg) + '</div>' : '') +
        (!ui.ghResults.length ? '' :
          '<div class="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto">' +
            ui.ghResults.map(function (r) {
              return '<div class="sc flex items-center justify-between gap-2">' +
                '<div class="min-w-0">' +
                  '<div class="flex flex-wrap items-center gap-1">' +
                    '<a href="' + esc(TELC.kit.safeHttpsUrl ? TELC.kit.safeHttpsUrl(r.htmlUrl, false, '#') : r.htmlUrl) + '" target="_blank" rel="noopener noreferrer" class="text-xs font-extrabold text-indigo-900 hover:underline truncate">' + esc(r.fullName) + ' &nearr;</a>' +
                    '<span class="tg ' + (r.licenseSafe ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900') + '">' + (r.licenseSafe ? '🟢 ' : '⚠️ ') + esc(r.license) + '</span>' +
                    '<span class="text-[10px] text-slate-400">★ ' + r.stars + '</span>' +
                  '</div>' +
                  '<div class="text-[10px] text-slate-500 truncate">' + esc(r.desc) + '</div>' +
                '</div>' +
                '<button type="button" data-act="bp31-gh-scan" data-repo="' + esc(r.fullName) + '" data-branch="' + esc(r.branch) + '" data-lic="' + esc(r.license) + '" class="bp !py-1 !px-2.5 !text-[11px] shrink-0">📥 Scan</button>' +
              '</div>';
            }).join('') +
          '</div>') +
        '<div class="flex flex-col sm:flex-row gap-1.5">' +
          '<input id="bp31-gh-url" type="url" value="' + esc(ui.ghSourceUrl) + '" placeholder="Or paste https://raw.githubusercontent.com/.../.json or .md URL..." class="in flex-1" />' +
          '<button type="button" data-act="bp31-gh-fetch-url" class="bg !py-1.5 !px-3 shrink-0">🌐 Fetch Raw URL</button>' +
        '</div>' +
        '<textarea id="bp31-gh-raw" rows="3" placeholder="Or paste raw JSON, CSV, or Markdown Bible reading list here (e.g., Day 1: Genesis 1-2; Matthew 1)..." class="ta !text-xs">' + esc(ui.ghRawInput) + '</textarea>' +
        '<div class="flex justify-end">' +
          '<button type="button" data-act="bp31-gh-normalize" class="ba !py-1.5 !px-3.5">' + (TELC.isBusy('bp-norm-ai') ? '⏳ Normalizing…' : '✨ Normalize &amp; Preview Plan') + '</button>' +
        '</div>' +
      '</div>';
    }

    return '<section id="bp31-studio-drawer" class="cd !border-amber-400 bg-gradient-to-br from-amber-50/80 via-white to-indigo-50/40 space-y-3 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-amber-200/80">' +
        '<div class="flex items-center gap-2 min-w-0">' +
          '<span class="tg bg-amber-500 text-slate-950 font-extrabold">📚 BIBLE PLANS STUDIO</span>' +
          (ph
            ? '<select data-bp31-studio-tab="1" class="sl v235-mob-sel flex-1 min-w-0">' +
                tabList.map(function (t) { return '<option value="' + t[0] + '" ' + (ui.studioTab === t[0] ? 'selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('') +
              '</select>'
            : '<div class="flex flex-wrap gap-1">' +
                tabList.map(function (t) {
                  return '<button type="button" data-act="bp31-tab" data-tab="' + t[0] + '" class="' + (ui.studioTab === t[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + esc(t[1]) + '</button>';
                }).join('') +
              '</div>') +
        '</div>' +
        '<button type="button" data-act="bp31-close-studio" class="bg !py-1 !px-2.5 font-extrabold">&times; Close</button>' +
      '</div>' +
      renderStagedPlanPreview() +
      bodyHtml +
    '</section>';
  }

  /* =====================================================================
     8. PUBLIC API & DELEGATED EVENT HANDLERS
     ===================================================================== */
  function syncStudioInputsFromDom() {
    var g = function (id) { var e = document.getElementById(id); return e ? e.value : null; };
    if (g('bp31-gen-arch') !== null) ui.genArchetype = g('bp31-gen-arch');
    if (g('bp31-gen-dur') !== null) ui.genDuration = Number(g('bp31-gen-dur')) || 14;
    if (g('bp31-gen-load') !== null) ui.genLoad = g('bp31-gen-load');
    if (g('bp31-gen-slot') !== null) ui.genSlotTarget = g('bp31-gen-slot');
    if (g('bp31-gen-prompt') !== null) ui.genPrompt = g('bp31-gen-prompt');
    if (g('bp31-gh-q') !== null) ui.ghQuery = g('bp31-gh-q');
    if (g('bp31-gh-url') !== null) ui.ghSourceUrl = g('bp31-gh-url');
    if (g('bp31-gh-raw') !== null) ui.ghRawInput = g('bp31-gh-raw');
  }

  TELC.BiblePlans = {
    getAllPlans: getAllPlans,
    findPlan: findPlan,
    resolveSlot: resolveSlot,
    resolveBibleProjectForRef: resolveBibleProjectForRef,
    stepSlotCursor: stepSlotCursor,
    renderSlotPlanBar: renderSlotPlanBar,
    renderCompanionBar: renderCompanionBar,
    renderStudioDrawer: renderStudioDrawer,
    isStudioOpen: function () { return Boolean(ui.studioOpen); },
    openStudio: function (optTab) { ui.studioOpen = true; if (optTab) ui.studioTab = optTab; TELC.renderMain(); }
  };

  TELC.registerActions({
    'bp31-open-studio': function (el) {
      var tb = el && el.getAttribute('data-tab');
      ui.studioOpen = !ui.studioOpen || Boolean(tb);
      if (tb) ui.studioTab = tb;
      TELC.renderMain();
    },
    'bp31-close-studio': function () {
      ui.studioOpen = false;
      TELC.renderMain();
    },
    'bp31-tab': function (el) {
      syncStudioInputsFromDom();
      ui.studioTab = el.getAttribute('data-tab') || 'slots';
      TELC.renderMain();
    },
    'bp31-step': function (el) {
      stepSlotCursor(el.getAttribute('data-slot') || 'morning', Number(el.getAttribute('data-d')) || 1);
      TELC.renderMain();
    },
    'bp31-assign': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning';
      var pid = el.getAttribute('data-pid') || 'plan_default_sprint';
      var cfgMap = ensureSlotCfg();
      if (sl === 'split') {
        cfgMap.morning.mode = 'plan'; cfgMap.morning.planId = pid; cfgMap.morning.cursor = 0;
        cfgMap.evening.mode = 'continue'; cfgMap.evening.contFallback = 'next_step';
      } else if (cfgMap[sl]) {
        cfgMap[sl].mode = 'plan';
        cfgMap[sl].planId = pid;
        cfgMap[sl].cursor = 0;
      }
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('📖 Plan Assigned', findPlan(pid).title + ' assigned to ' + sl.toUpperCase() + '.', false);
    },
    'bp31-tog-video': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning';
      ui.bpOpenSlot[sl] = !ui.bpOpenSlot[sl];
      ui.bpEditSlot = '';
      TELC.renderMain();
    },
    'bp31-edit-vid-tog': function (el) {
      var sl = el.getAttribute('data-slot') || '';
      ui.bpEditSlot = (ui.bpEditSlot === sl) ? '' : sl;
      TELC.renderMain();
    },
    'bp31-save-vid': function (el) {
      var ovk = el.getAttribute('data-ovk') || '';
      var inp = document.getElementById('bp31-vid-id-in');
      var raw = String((inp && inp.value) || '').trim();
      var m = /(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/.exec(raw);
      var cleanId = m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(raw) ? raw : '');
      TELC.state.faithBpVideoOverrides = TELC.state.faithBpVideoOverrides || {};
      if (cleanId) TELC.state.faithBpVideoOverrides[ovk] = cleanId;
      else delete TELC.state.faithBpVideoOverrides[ovk];
      ui.bpEditSlot = '';
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🎬 BibleProject Video Updated', cleanId ? ('Pinned video ID ' + cleanId + '.') : 'Restored default BibleProject embed.', false);
    },
    'bp31-edit-pod-tog': function (el) {
      var pid = el.getAttribute('data-pid') || '';
      ui.podEditPlanId = (ui.podEditPlanId === pid) ? '' : pid;
      TELC.renderMain();
    },
    'bp31-save-pod': function (el) {
      var pid = el.getAttribute('data-pid') || '';
      var inp = document.getElementById('bp31-pod-url-in');
      var url = String((inp && inp.value) || '').trim();
      if (!pid) return;
      TELC.state.faithPlanPodcastOverrides = TELC.state.faithPlanPodcastOverrides || {};
      if (url && /^https?:\/\//i.test(url)) {
        TELC.state.faithPlanPodcastOverrides[pid] = url;
      } else {
        delete TELC.state.faithPlanPodcastOverrides[pid];
      }
      ui.podEditPlanId = '';
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🎧 Companion Link Updated', url ? 'Saved companion podcast/resource URL.' : 'Cleared custom link.', false);
    },
    'bp31-run-gen': function () {
      syncStudioInputsFromDom();
      runAiPlanGenerator();
    },
    'bp31-stage-confirm': function () {
      confirmStagedPlan();
    },
    'bp31-stage-decline': function () {
      ui.stagedPlan = null;
      TELC.renderMain();
      TELC.showToast('Candidate Plan Declined', 'Adjust prompt, archetype, or raw text anytime.', false);
    },
    'bp31-tog-gh-guide': function () {
      syncStudioInputsFromDom();
      ui.ghGuideOpen = !ui.ghGuideOpen;
      TELC.renderMain();
    },
    'bp31-gh-search': function () {
      syncStudioInputsFromDom();
      searchGithubReadingPlans();
    },
    'bp31-gh-scan': function (el) {
      syncStudioInputsFromDom();
      scanGithubRepoForPlanFiles(
        el.getAttribute('data-repo') || '',
        el.getAttribute('data-branch') || 'main',
        el.getAttribute('data-lic') || ''
      );
    },
    'bp31-gh-fetch-url': function () {
      syncStudioInputsFromDom();
      fetchDirectRawPlanUrl();
    },
    'bp31-gh-normalize': function () {
      syncStudioInputsFromDom();
      normalizeAndStageImportedText('Imported Reading Plan');
    },
    'bp31-commit-gh': function (el) {
      commitPlanToGithubRepo(el.getAttribute('data-pid') || '');
    },
    'bp31-del-ask': function (el) {
      ui.delAskPlanId = el.getAttribute('data-pid') || '';
      TELC.renderMain();
    },
    'bp31-del-no': function () {
      ui.delAskPlanId = '';
      TELC.renderMain();
    },
    'bp31-del-yes': function (el) {
      var pid = el.getAttribute('data-pid') || '';
      var now = Date.now();
      (TELC.state.faithBiblePlans || []).forEach(function (p) {
        if (p && p.id === pid) { p.deleted = true; p.updatedAt = now; }
      });
      var cfgMap = ensureSlotCfg();
      ['morning', 'family', 'evening'].forEach(function (sl) {
        if (cfgMap[sl].planId === pid) cfgMap[sl].planId = sl === 'family' ? 'plan_gospels_boys' : (sl === 'evening' ? 'plan_psalms_rest' : 'plan_default_sprint');
      });
      ui.delAskPlanId = '';
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('🗑️ Plan Removed', 'Removed from your Bible Plans library.', false);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-bp31-slot-sel')) {
      var slot = t.getAttribute('data-bp31-slot-sel');
      var parts = String(t.value || '').split('::');
      var mode = parts[0] || 'plan', val = parts[1] || '';
      var cfgMap = ensureSlotCfg();
      if (!cfgMap[slot]) return;
      if (mode === 'continue') {
        cfgMap[slot].mode = 'continue';
        cfgMap[slot].contFallback = val === 'examen' ? 'examen' : 'next_step';
      } else if (mode === 'examen' || mode === 'link_morning') {
        cfgMap[slot].mode = mode;
      } else {
        cfgMap[slot].mode = 'plan';
        if (val && cfgMap[slot].planId !== val) {
          cfgMap[slot].planId = val;
          cfgMap[slot].cursor = 0;
        }
      }
      TELC.saveState(true);
      TELC.renderMain();
    } else if (t.hasAttribute('data-bp31-studio-tab')) {
      syncStudioInputsFromDom();
      ui.studioTab = t.value || 'slots';
      TELC.renderMain();
    } else if (t.hasAttribute('data-bp31-stage-slot')) {
      if (ui.stagedPlan) ui.stagedPlan.targetSlot = t.value || 'morning';
    } else if (t.id === 'bp31-gen-arch' || t.id === 'bp31-gen-dur' || t.id === 'bp31-gen-load' || t.id === 'bp31-gen-slot') {
      syncStudioInputsFromDom();
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' || !ev.target) return;
    if (ev.target.id === 'bp31-gh-q') {
      ev.preventDefault();
      syncStudioInputsFromDom();
      searchGithubReadingPlans();
    } else if (ev.target.id === 'bp31-gen-prompt') {
      ev.preventDefault();
      syncStudioInputsFromDom();
      runAiPlanGenerator();
    }
  });
})();

/* __V236_MP2_SOAP_TTS_MULTISLOT__ */
(function extendBiblePlansSoapAndPrompts() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || !TELC.BiblePlans) return;
  var esc = TELC.kit.esc;
  var BP = TELC.BiblePlans;

  function ensureSoapRec(dayId, slot) {
    var st = TELC.state;
    st.faithSoapEntries = st.faithSoapEntries || {};
    st.faithSoapEntries[dayId] = st.faithSoapEntries[dayId] || {};
    if (!st.faithSoapEntries[dayId][slot]) {
      st.faithSoapEntries[dayId][slot] = { keyVerse: '', aiQuestions: [] };
    }
    return st.faithSoapEntries[dayId][slot];
  }

  function defaultQuestionsForSlot(slot, res) {
    var ref = (res && res.scripture) || 'today\'s Scripture';
    if (slot === 'family') {
      return [
        '👦 For Juandré (12y): In ' + ref + ', what tough choice or test of trust stands out, and how does that connect to school or friendships this week?',
        '👦 For Divan (8y): If you were standing right in the middle of ' + ref + ', what would surprise you most about what God does?',
        '👶 Household Blessing: What is one way we can show God\'s kindness from ' + ref + ' to Mom and baby Daniel tomorrow?'
      ];
    }
    if (slot === 'evening') {
      return [
        '🌙 Examen on ' + ref + ': Where did you see God\'s quiet faithfulness or patience in our home today?',
        '🕊️ Surrender: Which unfinished task, exam pressure, or worry does ' + ref + ' invite you to hand over before sleep?',
        '🙏 Rest: How does ' + ref + ' point your heart to Christ\'s finished work as you close your eyes tonight?'
      ];
    }
    return [
      '📖 Observation (' + ref + '): What attribute of God\'s character or covenant promise anchors this passage?',
      '💍👦 Household Stewardship: How can this truth shape my tone and presence today with my wife, Juandré, Divan, and baby Daniel?',
      '⚒️ Work & Sabbatical Focus: What specific obedience, courage, or peace does ' + ref + ' call for in today\'s schedule?'
    ];
  }

  BP.getSoapRecord = ensureSoapRec;

  BP.renderSlotQuestionsBox = function (d, slot, res) {
    var rec = ensureSoapRec(d.id, slot);
    var qs = (Array.isArray(rec.aiQuestions) && rec.aiQuestions.length) ? rec.aiQuestions : defaultQuestionsForSlot(slot, res);
    var isBusy = Boolean(TELC.isBusy && TELC.isBusy('soap-q-ai'));
    var titleMap = {
      morning: '💡 Contextual Morning S.O.A.P. Reflection Prompts',
      family:  '👦 Family Space Discussion Questions (Juandré 12y, Divan 8y & Daniel 5m)',
      evening: '🌙 Restful Evening Examen & Surrender Prompts'
    };
    return '<div class="p-2.5 rounded-xl bg-indigo-50/55 border border-indigo-200/80 space-y-1.5 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<span class="text-[11px] font-extrabold text-indigo-950">' + (titleMap[slot] || titleMap.morning) + '</span>' +
        '<button type="button" data-act="bp31-gen-soap-q" data-slot="' + esc(slot) + '" class="bg !py-0.5 !px-2 !text-[11px] !border-indigo-300 !text-indigo-900">' +
          (isBusy ? '⏳ Tailoring…' : '✨ Fresh AI Questions') +
        '</button>' +
      '</div>' +
      '<ul class="space-y-1 text-[11px] text-slate-700 leading-snug">' +
        qs.map(function (q) {
          return '<li class="flex items-start justify-between gap-1.5 bg-white/85 rounded-lg px-2 py-1 border border-indigo-100">' +
            '<span class="flex-1">' + esc(q) + '</span>' +
            (slot === 'morning'
              ? '<button type="button" data-act="faith-ask" data-q="' + esc(q.replace(/^[^:]+:\s*/, '')) + '" class="text-[10px] font-extrabold text-indigo-700 hover:underline shrink-0">Ask &rarr;</button>'
              : '') +
          '</li>';
        }).join('') +
      '</ul>' +
    '</div>';
  };

  BP.renderCompleteStepBtn = function (d, slot, res) {
    if (!res || !res.totalDays || res.planId === 'plan_default_sprint') return '';
    var doneMap = ((TELC.state.faithPlanDoneDays || {})[res.planId]) || {};
    var isStepDone = Boolean(doneMap[res.stepNum]);
    return '<button type="button" data-act="bp31-complete-step" data-slot="' + esc(slot) + '" class="' + (isStepDone ? 'bp !bg-emerald-600' : 'ba') + ' !py-1 !px-2.5 !text-[11px]" title="Mark this reading step complete and advance to the next plan day">' +
      (isStepDone ? ('✓ Day ' + res.stepNum + ' Done (Next →)') : ('✓ Complete Day ' + res.stepNum + ' →')) +
    '</button>';
  };

  TELC.registerActions({
    'bp31-complete-step': function (el) {
      var slot = el.getAttribute('data-slot') || 'morning';
      var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : TELC.getCurrentDayObj();
      var res = BP.resolveSlot(d, slot);
      if (res && res.planId && res.totalDays) {
        TELC.state.faithPlanDoneDays = TELC.state.faithPlanDoneDays || {};
        TELC.state.faithPlanDoneDays[res.planId] = TELC.state.faithPlanDoneDays[res.planId] || {};
        TELC.state.faithPlanDoneDays[res.planId][res.stepNum] = true;
      }
      /* Also mark today's corresponding devotional habit/block complete */
      TELC.state.dayBlocksDone[d.id] = TELC.state.dayBlocksDone[d.id] || {};
      TELC.state.dayHabits[d.id] = TELC.state.dayHabits[d.id] || {};
      if (slot === 'morning') {
        TELC.state.dayHabits[d.id].faith = true;
        TELC.state.dayBlocksDone[d.id].faith = true;
      } else if (slot === 'family') {
        TELC.state.dayBlocksDone[d.id].faith_fam_devo = true;
      } else if (slot === 'evening') {
        TELC.state.dayBlocksDone[d.id].faith_eve_devo = true;
        TELC.state.dayHabits[d.id].sleep = true;
      }
      BP.stepSlotCursor(slot, 1);
      TELC.saveState(true);
      TELC.renderMain();
      TELC.showToast('✅ Reading Complete & Advanced', 'Marked Day ' + res.stepNum + ' complete and advanced to the next reading.', false);
    },
    'bp31-gen-soap-q': function (el) {
      if (TELC.isBusy('soap-q-ai')) return;
      var slot = el.getAttribute('data-slot') || 'morning';
      var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : TELC.getCurrentDayObj();
      var res = BP.resolveSlot(d, slot);
      var rec = ensureSoapRec(d.id, slot);
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        rec.aiQuestions = defaultQuestionsForSlot(slot, res);
        TELC.saveState();
        TELC.renderMain();
        TELC.openAiModal();
        return;
      }
      var tr = (TELC.BibleReader && TELC.BibleReader.getTr) ? TELC.BibleReader.getTr() : 'ESV';
      var posture = slot === 'family'
        ? '20:00 Family Table Devotional with wife and 3 sons: Juandré (12y), Divan (8y), and baby Daniel (5m). Question 1 specifically for Juandré (12y), Question 2 specifically for Divan (8y), Question 3 a short family action/blessing including Mom & baby Daniel.'
        : slot === 'evening'
          ? 'Restful 22:00 Evening Devotional & Night Examen before sleep. Question 1: gratitude/mercy noticed in light of the text; Question 2: anxious toil or burden to surrender tonight; Question 3: gospel assurance for peaceful rest.'
          : 'Morning Personal S.O.A.P. Devotional for a 42yo Christian husband, father of 3 boys (Juandré 12y, Divan 8y, Daniel 5m), engineer/electrician & German learner. Question 1: Observation of God\'s character/christocentric truth; Question 2: Marriage & fatherhood application today; Question 3: Steadfastness in work/study.';
      var sys = 'Generate 3 concise, spiritually rich S.O.A.P. reflection questions (<24 words each) tailored strictly to ' + res.scripture + ' (' + tr + '). Posture: ' + posture + ' Return ONLY valid JSON: {"questions":["Q1","Q2","Q3"]}.';
      TELC.callAI({
        taskId: 'soap-q-ai',
        expectJson: true,
        temp: 0.45,
        maxTokens: 500,
        system: sys,
        prompt: 'Passage: ' + res.scripture + ' | Theme: ' + (res.theme || '')
      }, function (js, err) {
        if (js && Array.isArray(js.questions) && js.questions.length >= 2) {
          rec.aiQuestions = js.questions.slice(0, 3).map(String);
          TELC.saveState(true);
          TELC.renderMain();
        } else {
          TELC.showToast('Reflection Coach Notice', err || 'Kept curated S.O.A.P. questions.', false);
        }
      });
    },
    'hoth-jump-bridge': function (el) {
      var targetSec = (el && el.getAttribute('data-hsec')) || 'liturgies';
      if (TELC.HabitsHousehold && typeof TELC.HabitsHousehold.openSection === 'function') {
        TELC.HabitsHousehold.openSection(targetSec);
        return;
      }
      TELC.state.lastPrimaryTab = 'family';
      TELC.state.activeTab = 'family';
      TELC.saveState();
      TELC.renderMain();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t || !t.hasAttribute('data-fsoap-kv')) return;
    var sl = t.getAttribute('data-fsoap-kv') || 'morning';
    var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : TELC.getCurrentDayObj();
    var rec = ensureSoapRec(d.id, sl);
    rec.keyVerse = t.value;
    TELC.saveState();
  });

  /* Refresh Daily Command or Faith view once on initial load so multi-slot plan titles appear immediately */
  if (TELC.state && (TELC.state.activeTab === 'command' || TELC.state.activeTab === 'faith') && typeof TELC.renderMain === 'function') {
    setTimeout(function () { TELC.renderMain(); }, 0);
  }
})();
