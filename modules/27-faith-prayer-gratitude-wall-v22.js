/* =====================================================================
   MODULE 27 (v22.0): FAITH PRAYER & GRATITUDE WALL (365-DAY DAILY LIFE)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;
  var esc = TELC.kit.esc;

  var TAGS = ['Marriage & Wife', '3 Boys (12y, 8y, 5m)', 'Exam Peace', 'Health & Rest', 'Provision & Home', 'Praise & Mercy'];
  var OFFLINE_SEEDS = [
    'Philippians 4:6–7 (ESV) — Bring every request to God with thanksgiving; His peace will guard your heart and mind in Christ Jesus.',
    '1 Thessalonians 5:16–18 (ESV) — Rejoice always, pray without ceasing, give thanks in all circumstances.',
    'Lamentations 3:22–23 (ESV) — The steadfast love of the Lord never ceases; His mercies are new every morning.',
    'Psalm 103:2 (ESV) — Bless the Lord, O my soul, and forget not all His benefits toward your marriage and sons.',
    '1 Peter 5:7 (ESV) — Cast all your anxieties on Him, because He cares personally for you and your household.'
  ];

  /* __V224_BIBLE_READER__ */
  TELC.registerDefaults({ bibleTranslation: 'ESV', bibleAutoExpand: true });
  var TR_META = {
    ESV:    { code:'ESV',    yv:59,   bolls:'ESV',    fb:'BSB',    name:'English Standard Version' },
    NIV:    { code:'NIV',    yv:111,  bolls:'NIV',    fb:'BSB',    name:'New International Version' },
    CSB:    { code:'CSB',    yv:1713, bolls:'CSB17',  fb:'BSB',    name:'Christian Standard Bible' },
    NKJV:   { code:'NKJV',   yv:114,  bolls:'NKJV',   fb:'BSB',    name:'New King James Version' },
    NRSVue: { code:'NRSVue', yv:3523, bolls:'NRSVCE', fb:'BSB',    name:'New Revised Standard (NRSVue)' },
    NASB:   { code:'NASB',   yv:2692, bolls:'NASB',   fb:'BSB',    name:'New American Standard Bible' }
  };
  var BOOKS_RAW = 'Genesis:GEN:50|Exodus:EXO:40|Leviticus:LEV:27|Numbers:NUM:36|Deuteronomy:DEU:34|Joshua:JOS:24|Judges:JDG:21|Ruth:RUT:4|1 Samuel:1SA:31|2 Samuel:2SA:24|1 Kings:1KI:22|2 Kings:2KI:25|1 Chronicles:1CH:29|2 Chronicles:2CH:36|Ezra:EZR:10|Nehemiah:NEH:13|Esther:EST:10|Job:JOB:42|Psalms:PSA:150:Psalm:Ps|Proverbs:PRO:31:Prov|Ecclesiastes:ECC:12|Song of Solomon:SNG:8:Song of Songs|Isaiah:ISA:66:Isa|Jeremiah:JER:52:Jer|Lamentations:LAM:5:Lam|Ezekiel:EZK:48:Ezek|Daniel:DAN:12:Dan|Hosea:HOS:14|Joel:JOL:3|Amos:AMO:9|Obadiah:OBA:1|Jonah:JON:4|Micah:MIC:7|Nahum:NAM:3|Habakkuk:HAB:3|Zephaniah:ZEP:3|Haggai:HAG:2|Zechariah:ZEC:14|Malachi:MAL:4|Matthew:MAT:28:Matt|Mark:MRK:16|Luke:LUK:24|John:JHN:21:Jn|Acts:ACT:28|Romans:ROM:16:Rom|1 Corinthians:1CO:16:1 Cor|2 Corinthians:2CO:13:2 Cor|Galatians:GAL:6:Gal|Ephesians:EPH:6:Eph|Philippians:PHP:4:Phil|Colossians:COL:4:Col|1 Thessalonians:1TH:5:1 Thess|2 Thessalonians:2TH:3:2 Thess|1 Timothy:1TI:6:1 Tim|2 Timothy:2TI:4:2 Tim|Titus:TIT:3|Philemon:PHM:1|Hebrews:HEB:13:Heb|James:JAS:5:Jas|1 Peter:1PE:5:1 Pet|2 Peter:2PE:3:2 Pet|1 John:1JN:5|2 John:2JN:1|3 John:3JN:1|Jude:JUD:1|Revelation:REV:22:Rev';
  var BOOKS = BOOKS_RAW.split('|').map(function (s, idx) { var p = s.split(':'); return { num:idx+1, name:p[0], osis:p[1], maxCh:Number(p[2])||1, aliases:[p[0].toLowerCase()].concat(p.slice(3).map(function(a){return a.toLowerCase();})) }; });
  var rdr = { dayId:'', open:true, fullCh:false, bNum:0, ch:0, xref:'', xrefOpen:false, subOpen:{}, yvCfg:false, mem:{}, loading:{}, err:{} };

  function getTr() { var t = (TELC.state && TELC.state.bibleTranslation) || 'ESV'; return TR_META[t] ? t : 'ESV'; }
  function getYvpKey() { try { return String((JSON.parse(window.localStorage.getItem('telc_personal_ai_v1') || '{}')).yvpKey || '').trim(); } catch (e) { return ''; } }
  function setYvpKey(k) { try { var c = JSON.parse(window.localStorage.getItem('telc_personal_ai_v1') || '{}'); c.yvpKey = String(k||'').trim(); window.localStorage.setItem('telc_personal_ai_v1', JSON.stringify(c)); } catch (e) {} }
  function cleanVerseTxt(s) {
    return String(s || '').replace(/<S>[^<]*<\/S>/gi, '').replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '').replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }
  function parseRef(raw) {
    var s = String(raw || '').trim().replace(/[–—]/g, '-'), m = /^([1-3]?\s*[A-Za-z][A-Za-z\s]+?)\s+(\d+)(?::([\d,\s-]+))?$/.exec(s);
    if (!m) return null;
    var bn = m[1].trim().toLowerCase().replace(/\.$/, ''), ch = Number(m[2]) || 1, vStr = (m[3] || '').trim();
    var bk = BOOKS.filter(function (b) { return b.aliases.indexOf(bn) !== -1 || b.name.toLowerCase().indexOf(bn) === 0; })[0];
    if (!bk) return null;
    var vSet = {}, vMin = 0, vMax = 0;
    if (vStr) vStr.split(',').forEach(function (seg) {
      var r = seg.trim().split('-'), a = Number(r[0]) || 0, b = Number(r[1] || r[0]) || a;
      if (a > 0) { if (!vMin || a < vMin) vMin = a; if (b > vMax) vMax = b; for (var v = a; v <= b; v++) vSet[v] = 1; }
    });
    return { raw:String(raw||'').trim(), book:bk, ch:Math.max(1, Math.min(bk.maxCh, ch)), vMin:vMin, vMax:vMax, vSet:vSet, hasVerses:vMin > 0 };
  }
  function yvUrl(p, trCode, fullCh) {
    if (!p) return 'https://www.bible.com';
    var tm = TR_META[trCode] || TR_META.ESV, ref = p.book.osis + '.' + p.ch + (!fullCh && p.hasVerses ? ('.' + p.vMin + (p.vMax > p.vMin ? '-' + p.vMax : '')) : '');
    return 'https://www.bible.com/bible/' + tm.yv + '/' + ref + '.' + tm.code;
  }
  var _bibleDbPromise = null;
  var _rdrMemOrder = [];
  function putRdrMem(key, pack) {
    if (!Object.prototype.hasOwnProperty.call(rdr.mem, key)) {
      _rdrMemOrder.push(key);
      while (_rdrMemOrder.length > 32) {
        var oldK = _rdrMemOrder.shift();
        delete rdr.mem[oldK];
      }
    }
    rdr.mem[key] = pack;
  }
  function idbBible(mode, fn) {
    if (!window.indexedDB) { fn(null); return; }
    if (!_bibleDbPromise) {
      _bibleDbPromise = new Promise(function (resolve) {
        try {
          var rq = window.indexedDB.open('telc_bible_cache_v1', 1);
          rq.onupgradeneeded = function (e) {
            var db = e.target.result;
            if (!db.objectStoreNames.contains('chapters')) db.createObjectStore('chapters');
          };
          rq.onsuccess = function (e) {
            var db = e.target.result;
            db.addEventListener('versionchange', function () { try { db.close(); } catch (err) {} _bibleDbPromise = null; });
            db.addEventListener('close', function () { _bibleDbPromise = null; });
            resolve(db);
          };
          rq.onerror = function () { _bibleDbPromise = null; resolve(null); };
          rq.onblocked = function () { _bibleDbPromise = null; resolve(null); };
        } catch (err) { _bibleDbPromise = null; resolve(null); }
      });
    }
    _bibleDbPromise.then(function (db) {
      if (!db) { fn(null); return; }
      try { fn(db.transaction('chapters', mode).objectStore('chapters')); }
      catch (err) { _bibleDbPromise = null; fn(null); }
    });
  }
  function fetchHelloAo(osis, ch) {
    return fetch('https://bible.helloao.org/api/BSB/' + osis + '/' + ch + '.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
      var out = []; ((d && d.chapter && d.chapter.content) || []).forEach(function (it) {
        if (it && it.type === 'verse') {
          var txt = (it.content || []).map(function (c) { return typeof c === 'string' ? c : (c && typeof c.text === 'string' ? c.text : ''); }).join(' ');
          if (cleanVerseTxt(txt)) out.push({ v:Number(it.number)||out.length+1, t:cleanVerseTxt(txt) });
        }
      });
      if (!out.length) throw new Error('Empty chapter');
      return { verses:out, note:'Showing Berean Standard (BSB) in-app • Tap YouVersion for licensed text' };
    });
  }
  function fetchChapterNet(trCode, bk, ch) {
    var tm = TR_META[trCode] || TR_META.ESV, yk = getYvpKey();
    var tryBolls = function () {
      return fetch('https://bolls.life/get-text/' + tm.bolls + '/' + bk.num + '/' + ch + '/').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (arr) {
        if (!Array.isArray(arr) || !arr.length) throw new Error('Empty response');
        var vs = arr.map(function (x) { return { v:Number(x.verse)||0, t:cleanVerseTxt(x.text) }; }).filter(function (x) { return x.v > 0 && x.t; });
        var joined = vs.slice(0, 3).map(function (x) { return x.t; }).join(' ');
        if (!vs.length || (vs.length <= 2 && bk.maxCh > 1 && /copyright|unavailable|permission|biblica|not available/i.test(joined))) return fetchHelloAo(bk.osis, ch);
        return { verses:vs, note:trCode === 'NRSVue' ? 'NRSV text loaded • Tap YouVersion for NRSVue' : '' };
      }).catch(function () { return fetchHelloAo(bk.osis, ch); });
    };
    if (!yk) return tryBolls();
    return fetch('https://api.youversion.com/v1/bibles/' + tm.yv + '/passages/' + bk.osis + '.' + ch, { headers:{ 'X-YVP-App-Key':yk, 'Accept':'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('YVP'); return r.json(); })
      .then(function (d) {
        var raw = (d && (d.content || (d.data && d.data.content))) || '';
        if (!raw) throw new Error('No YVP content');
        return { verses:[{ v:1, t:cleanVerseTxt(raw) }], note:'Loaded via Official YouVersion Platform API' };
      }).catch(tryBolls);
  }
  function refreshReaderDom() {
    if (TELC.state && TELC.state.activeTab === 'faith') {
      var ae = document.activeElement;
      if (ae && (ae.tagName === 'TEXTAREA' || (ae.tagName === 'INPUT' && ae.id !== 'yv-api-key-in'))) return;
      TELC.renderMain();
    }
  }
  function ensureChapter(trCode, bk, ch, forceNet) {
    var key = trCode + ':' + bk.num + ':' + ch;
    if (!forceNet && rdr.mem[key]) return rdr.mem[key];
    if (rdr.loading[key]) return null;
    rdr.loading[key] = true; delete rdr.err[key];
    var loadNet = function () {
      fetchChapterNet(trCode, bk, ch).then(function (pack) {
        delete rdr.loading[key]; putRdrMem(key, pack);
        idbBible('readwrite', function (st) { if (st) st.put(pack, key); });
        refreshReaderDom();
      }).catch(function (e) { delete rdr.loading[key]; rdr.err[key] = (e && e.message) || 'Offline'; refreshReaderDom(); });
    };
    if (forceNet) { loadNet(); return null; }
    idbBible('readonly', function (st) {
      if (!st) { loadNet(); return; }
      var g = st.get(key);
      g.onsuccess = function () { if (g.result && Array.isArray(g.result.verses) && g.result.verses.length) { delete rdr.loading[key]; putRdrMem(key, g.result); refreshReaderDom(); } else loadNet(); };
      g.onerror = loadNet;
    });
    return null;
  }
  /* __V236_MP2_SOAP_TTS_MULTISLOT__ */
  function isPhone27() {
    return TELC.isPhone ? TELC.isPhone() : (document.documentElement.getAttribute('data-device') === 'phone');
  }

  var slotStates = {
    morning: { sig:'', open:true,  pIdx:0, fullCh:false, bNum:19, ch:1 },
    family:  { sig:'', open:false, pIdx:0, fullCh:false, bNum:41, ch:4 },
    evening: { sig:'', open:false, pIdx:0, fullCh:false, bNum:19, ch:4 }
  };

  var tts = {
    slot: '',
    playing: false,
    paused: false,
    busyHd: false,
    rate: 1.0,
    voiceChoice: 'auto_gb',
    voices: [],
    verses: [],
    vIdx: 0,
    activeVerseNum: 0,
    ctx: null,
    hdNode: null,
    genToken: 0
  };

  function refreshEnVoices() {
    if (!('speechSynthesis' in window)) return;
    try {
      var all = window.speechSynthesis.getVoices() || [];
      var en = all.filter(function (v) { return /^en[-_]/i.test(v.lang || ''); });
      en.sort(function (a, b) {
        var sa = (/natural|neural|online|google|premium|siri/i.test(a.name) ? 10 : 0) + (/gb|uk/i.test(a.lang) ? 2 : 0);
        var sb = (/natural|neural|online|google|premium|siri/i.test(b.name) ? 10 : 0) + (/gb|uk/i.test(b.lang) ? 2 : 0);
        return sb - sa;
      });
      tts.voices = en.slice(0, 12);
    } catch (e) {}
  }
  refreshEnVoices();
  if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshEnVoices);
  }

  /* Persistent audio compression is handled 100% by Module 38's 4:1 IMA-ADPCM vault via TELC.callGeminiTTS;
     clean up retired uncompressed 'telc_bible_tts_v1' once at boot to reclaim disk space */
  setTimeout(function () {
    try {
      if (window.indexedDB && window.indexedDB.deleteDatabase && window.localStorage && !window.localStorage.getItem('telc_retired_bible_wav_v242')) {
        var dr = window.indexedDB.deleteDatabase('telc_bible_tts_v1');
        dr.addEventListener('success', function () {
          try { window.localStorage.setItem('telc_retired_bible_wav_v242', '1'); } catch (e) {}
        });
      }
    } catch (e) {}
  }, 1100);
  function idbBibleTts(mode, fn) { fn(null); }

  function pcmToWav27(b64, mime) {
    if (TELC.Audio && TELC.Audio.pcmToAntiClipWav) return TELC.Audio.pcmToAntiClipWav(b64, mime);
    var bin = atob(String(b64 || '').replace(/\s+/g, '')), len = bin.length, pcm = new Uint8Array(len);
    for (var i = 0; i < len; i++) pcm[i] = bin.charCodeAt(i);
    if (/wav|mpeg|mp3|ogg/i.test(mime || '')) return pcm.buffer;
    var m = /rate=(\d+)/i.exec(mime || ''), sr = m ? Number(m[1]) : 24000;
    var leadBytes = Math.round(sr * 0.24) * 2, totalLen = leadBytes + len;
    var wav = new ArrayBuffer(44 + totalLen), v = new DataView(wav);
    var wr = function (o, s) { for (var j = 0; j < s.length; j++) v.setUint8(o + j, s.charCodeAt(j)); };
    wr(0, 'RIFF'); v.setUint32(4, 36 + totalLen, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    wr(36, 'data'); v.setUint32(40, totalLen, true);
    new Uint8Array(wav, 44 + leadBytes).set(pcm);
    return wav;
  }

  function updateVerseHighlightDom() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-bverse]'), function (el) {
      var tag = el.getAttribute('data-bverse') || '';
      var isAct = Boolean(tts.playing && tag === (tts.slot + ':' + tts.activeVerseNum));
      el.classList.toggle('v236-tts-active-verse', isAct);
      if (isAct && el.scrollIntoView) {
        var box = el.closest('.v236-verse-scroll');
        if (box) {
          var topOff = el.offsetTop - box.offsetTop - Math.round(box.clientHeight * 0.32);
          box.scrollTo({ top: Math.max(0, topOff), behavior: 'smooth' });
        }
      }
    });
    var prog = document.getElementById('v236-tts-prog-' + tts.slot);
    if (prog && tts.verses.length) {
      prog.textContent = tts.busyHd ? '⏳ HD Audio…' : ('v.' + (tts.activeVerseNum || tts.verses[0].v) + ' (' + (tts.vIdx + 1) + '/' + tts.verses.length + ')');
    }
  }

  function stopBibleTts(silent) {
    tts.genToken++;
    tts.playing = false;
    tts.paused = false;
    tts.busyHd = false;
    tts.activeVerseNum = 0;
    if (tts.hdNode) {
      try { tts.hdNode.stop(); } catch (e) {}
      tts.hdNode = null;
    }
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    updateVerseHighlightDom();
    if (!silent && TELC.state && TELC.state.activeTab === 'faith') refreshReaderDom();
  }

  function speakBrowserVerseAt(slot, idx) {
    if (!('speechSynthesis' in window)) {
      TELC.showToast('Speech Unavailable', 'Browser SpeechSynthesis is not supported on this device.', false);
      stopBibleTts(false);
      return;
    }
    if (idx < 0 || idx >= tts.verses.length) {
      stopBibleTts(false);
      return;
    }
    var myTok = ++tts.genToken;
    tts.slot = slot;
    tts.vIdx = idx;
    tts.playing = true;
    tts.paused = false;
    var row = tts.verses[idx];
    tts.activeVerseNum = row.v;
    updateVerseHighlightDom();

    try { window.speechSynthesis.cancel(); } catch (e) {}
    var u = new SpeechSynthesisUtterance(' ' + row.t);
    if (TELC.Audio && TELC.Audio.pinUtterance) TELC.Audio.pinUtterance(u);
    u.rate = tts.rate;
    refreshEnVoices();
    if (tts.voiceChoice === 'auto_us') {
      u.lang = 'en-US';
      var vUs = tts.voices.filter(function (v) { return /us/i.test(v.lang); })[0] || tts.voices[0];
      if (vUs) u.voice = vUs;
    } else if (tts.voiceChoice === 'auto_gb') {
      u.lang = 'en-GB';
      var vGb = tts.voices.filter(function (v) { return /gb|uk/i.test(v.lang); })[0] || tts.voices[0];
      if (vGb) u.voice = vGb;
    } else {
      var picked = tts.voices.filter(function (v) { return v.name === tts.voiceChoice; })[0];
      if (picked) { u.voice = picked; u.lang = picked.lang || 'en-US'; }
      else u.lang = 'en-GB';
    }

    u.addEventListener('end', function () {
      if (myTok !== tts.genToken || !tts.playing) return;
      if (idx + 1 < tts.verses.length) speakBrowserVerseAt(slot, idx + 1);
      else stopBibleTts(false);
    });
    u.addEventListener('error', function () {
      if (myTok !== tts.genToken) return;
      stopBibleTts(false);
    });
    setTimeout(function () {
      if (myTok !== tts.genToken) return;
      try { window.speechSynthesis.speak(u); } catch (e) { stopBibleTts(false); }
    }, 200);
  }

  function unlockFaithAudioCtxSync() {
    var sharedCtx = (TELC.Audio && TELC.Audio.getContext) ? TELC.Audio.getContext() : null;
    if (sharedCtx) {
      tts.ctx = sharedCtx;
    } else {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!tts.ctx || tts.ctx.state === 'closed') tts.ctx = new Ctx();
    }
    try {
      if (tts.ctx.state === 'suspended') tts.ctx.resume();
      var sil = tts.ctx.createBuffer(1, 64, tts.ctx.sampleRate || 24000);
      var sNode = tts.ctx.createBufferSource();
      sNode.buffer = sil;
      sNode.connect(tts.ctx.destination);
      sNode.start(0);
    } catch (e) {}
    return tts.ctx;
  }

  /* __V2435_FAITH_NATURAL_HD_VOICES__ */
  var FAITH_CLOUD_VOICES = [
    ['en-GB-Wavenet-B',       '🇬🇧 WaveNet HD — Oliver (Warm UK Male)'],
    ['en-GB-Wavenet-F',       '🇬🇧 WaveNet HD — Charlotte (Warm UK Female)'],
    ['en-US-Wavenet-D',       '🇺🇸 WaveNet HD — David (Reverent US Male)'],
    ['en-US-Wavenet-F',       '🇺🇸 WaveNet HD — Grace (Warm US Female)'],
    ['en-US-Studio-Q',        '✨ Studio HD — Devotional Narrator (Male)'],
    ['en-US-Studio-O',        '✨ Studio HD — Devotional Narrator (Female)'],
    ['en-US-Chirp3-HD-Aoede', '🎭 Chirp 3 HD — Aoede (Expressive Female)'],
    ['en-US-Chirp3-HD-Charon','🎭 Chirp 3 HD — Charon (Expressive Male)']
  ];

  function isCloudHdFaithChoice(val) {
    var s = String(val || '');
    return s === '__gemini_hd__' || /^en-(?:GB|US)-/i.test(s);
  }

  function isCloudOrPiperFaithChoice(val) {
    return isCloudHdFaithChoice(val) || val === '__piper_en__';
  }

  function buildScriptureChunks(rows) {
    var chunks = [], curVerses = [], curLen = 0;
    (rows || []).forEach(function (r) {
      var t = String((r && r.t) || '').trim();
      if (!t) return;
      if (curVerses.length > 0 && (curVerses.length >= 12 || (curLen + t.length) > 1550)) {
        chunks.push(curVerses);
        curVerses = [];
        curLen = 0;
      }
      curVerses.push(r);
      curLen += t.length + 1;
    });
    if (curVerses.length) chunks.push(curVerses);
    return chunks;
  }

  function playGeminiHdPassage(slot, rows, refLabel, optExplicitVoice) {
    var hasAnyKey = Boolean((TELC.hasPersonalKey && TELC.hasPersonalKey()) || (TELC.HybridTTS && TELC.HybridTTS.hasCloudKey && TELC.HybridTTS.hasCloudKey()));
    if (!hasAnyKey || typeof TELC.callGeminiTTS !== 'function') {
      TELC.showToast('Connect Cloud TTS or Gemini Key', 'Add your AIza… Cloud TTS key in Settings → Hybrid TTS for WaveNet HD Scripture voices (reading with Browser Neural now).', false);
      speakBrowserVerseAt(slot, 0);
      refreshReaderDom();
      return;
    }
    var chunks = buildScriptureChunks(rows);
    if (!chunks.length) return;
    var unlockedCtx = unlockFaithAudioCtxSync();
    if (!unlockedCtx) {
      speakBrowserVerseAt(slot, 0);
      refreshReaderDom();
      return;
    }
    var chosenVoice = optExplicitVoice || ( /^en-(?:GB|US)-/i.test(tts.voiceChoice || '') ? tts.voiceChoice : 'role:faith_hd' );
    var gemPrebuilt = /(?:-F|-O|Aoede)$/i.test(chosenVoice) ? 'Aoede' : 'Charon';

    var myTok = ++tts.genToken;
    tts.slot = slot;
    tts.playing = true;
    tts.paused = false;
    tts.busyHd = true;
    tts.vIdx = 0;
    tts.activeVerseNum = rows[0] ? rows[0].v : 1;
    refreshReaderDom();

    var fetchChunkWav = function (chunkRows, cb) {
      var joined = chunkRows.map(function (r) { return r.t; }).join(' ');
      var cKey = TELC.computeCanonicalTtsKey
        ? TELC.computeCanonicalTtsKey(joined, chosenVoice, 'en-GB')
        : ('en_hd3_' + chosenVoice + '_' + joined.length);
      var ramHit = (TELC.Audio && TELC.Audio.getRamClip) ? TELC.Audio.getRamClip(cKey) : null;
      if (ramHit) { cb(ramHit); return; }
      var body = {
        _sfSkipBrowserSpeech: true,
        _sfVoiceToken: chosenVoice,
        contents: [{ role: 'user', parts: [{ text: TELC.buildVerbatimTtsPrompt ? TELC.buildVerbatimTtsPrompt(joined, true, refLabel) : joined }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: gemPrebuilt } } } }
      };
      TELC.callGeminiTTS(body, function (d, err) {
        var parts = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts;
        var audPart = Array.isArray(parts) ? parts.filter(function (p) { return p && p.inlineData && p.inlineData.data; })[0] : null;
        var inl = audPart && audPart.inlineData;
        if (err || !inl || !inl.data) { cb(null); return; }
        var wav = pcmToWav27(inl.data, inl.mimeType || '');
        if (TELC.Audio && TELC.Audio.isValidSpeechWav && !TELC.Audio.isValidSpeechWav(wav, joined)) { cb(null); return; }
        if (TELC.Audio && TELC.Audio.putRamClip) TELC.Audio.putRamClip(cKey, wav);
        cb(wav);
      });
    };

    var playChunkAt = function (cIdx, rowOffset) {
      if (myTok !== tts.genToken) return;
      if (cIdx >= chunks.length) { stopBibleTts(false); return; }
      var curChunk = chunks[cIdx];
      tts.vIdx = rowOffset;
      tts.activeVerseNum = curChunk[0] ? curChunk[0].v : 1;
      tts.busyHd = true;
      updateVerseHighlightDom();
      fetchChunkWav(curChunk, function (wavBuf) {
        if (myTok !== tts.genToken) return;
        if (!wavBuf) {
          tts.busyHd = false;
          speakBrowserVerseAt(slot, rowOffset);
          refreshReaderDom();
          return;
        }
        if (!tts.ctx || tts.ctx.state === 'closed') unlockFaithAudioCtxSync();
        if (tts.ctx && tts.ctx.state === 'suspended' && !tts.paused) {
          try { tts.ctx.resume(); } catch (e) {}
        }
        /* Pre-warm next chunk silently in background while current chunk plays! */
        if (cIdx + 1 < chunks.length) {
          setTimeout(function () { if (myTok === tts.genToken) fetchChunkWav(chunks[cIdx + 1], function () {}); }, 120);
        }
        tts.ctx.decodeAudioData(wavBuf.slice(0), function (ab) {
          if (myTok !== tts.genToken) return;
          tts.busyHd = false;
          var nd = tts.ctx.createBufferSource();
          nd.buffer = ab;
          nd.playbackRate.value = tts.rate;
          nd.connect(tts.ctx.destination);
          tts.hdNode = nd;
          nd.addEventListener('ended', function () {
            if (myTok !== tts.genToken) return;
            playChunkAt(cIdx + 1, rowOffset + curChunk.length);
          });
          nd.start(0);
          refreshReaderDom();
        }, function () {
          tts.busyHd = false;
          speakBrowserVerseAt(slot, rowOffset);
          refreshReaderDom();
        });
      });
    };

    playChunkAt(0, 0);
  }

  function parseRefMultiSafe(raw) {
    var firstSeg = String(raw || '').split(/[;|]/)[0].trim();
    var p = parseRef(firstSeg);
    if (p) return p;
    /* Handle multi-chapter shorthand like "Genesis 1-2" */
    var mChRange = /^([1-3]?\s*[A-Za-z][A-Za-z\s]+?)\s+(\d+)\s*[-–—]\s*(\d+)$/.exec(firstSeg);
    if (mChRange) return parseRef(mChRange[1] + ' ' + mChRange[2]);
    return null;
  }

  function expandPassagesList(rawPassages, fallbackRef) {
    var src = (Array.isArray(rawPassages) && rawPassages.length) ? rawPassages : String(fallbackRef || 'Psalm 103:1-5').split(/[;|]/);
    var out = [];
    src.forEach(function (item) {
      var s = String(item || '').trim();
      if (!s) return;
      var mRange = /^([1-3]?\s*[A-Za-z][A-Za-z\s]+?)\s+(\d+)\s*[-–—]\s*(\d+)$/.exec(s);
      if (mRange) {
        var bName = mRange[1].trim(), c1 = Number(mRange[2]) || 1, c2 = Number(mRange[3]) || c1;
        for (var c = c1; c <= Math.min(c1 + 4, c2); c++) out.push(bName + ' ' + c);
      } else {
        out.push(s);
      }
    });
    return out.length ? out : ['Psalm 103:1-5'];
  }

  function getVisibleVerses(pack, parsed, fullCh) {
    if (!pack || !Array.isArray(pack.verses)) return [];
    var rows = pack.verses.filter(function (v) { return fullCh || !parsed.hasVerses || parsed.vSet[v.v]; });
    return rows.length ? rows : pack.verses;
  }

  function renderVersesHtml(pack, parsed, fullCh, fallbackSum, optSlot) {
    if (!pack || !Array.isArray(pack.verses)) return '<div class="text-xs text-slate-500 py-2">⏳ Loading ' + esc(getTr()) + ' Scripture text…</div>';
    var rows = getVisibleVerses(pack, parsed, fullCh);
    var slotTag = optSlot || 'morning';
    return (pack.note ? '<div class="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 mb-2">ℹ️ ' + esc(pack.note) + '</div>' : '') +
      '<div class="v236-verse-scroll text-xs sm:text-sm leading-relaxed text-slate-800 space-y-1 max-h-72 overflow-y-auto pr-1">' +
      rows.map(function (v) {
        var hi = fullCh && parsed.hasVerses && parsed.vSet[v.v];
        var ttsOn = Boolean(tts.playing && tts.slot === slotTag && tts.activeVerseNum === v.v);
        return '<span data-bverse="' + esc(slotTag + ':' + v.v) + '" class="' + (ttsOn ? 'v236-tts-active-verse ' : (hi ? 'bg-amber-100/80 text-slate-950 px-1 py-0.5 rounded font-medium ' : '')) + '"><sup class="font-extrabold text-[10px] text-amber-800 mr-1">' + v.v + '</sup>' + esc(v.t) + ' </span>';
      }).join('') + '</div>';
  }

  function ensureSlotSynced(d, slot, slotRes) {
    var stObj = slotStates[slot] || slotStates.morning;
    var refStr = (slotRes && slotRes.scripture) || (d && d.scripture) || 'Psalm 103:1-5';
    var passages = expandPassagesList(slotRes && slotRes.passages, refStr);
    var sig = (d ? d.id : '') + '::' + passages.join('|');
    if (stObj.sig !== sig) {
      stObj.sig = sig;
      stObj.pIdx = 0;
      stObj.fullCh = false;
      stObj.open = (slot === 'morning') ? (TELC.state.bibleAutoExpand !== false) : stObj.open;
      var p0 = parseRefMultiSafe(passages[0]) || { book: BOOKS[18], ch: 1 };
      stObj.bNum = p0.book.num;
      stObj.ch = p0.ch;
    }
    return { st: stObj, passages: passages };
  }

  /* __V2429_OFFICIAL_ESV_ORG_AUDIO_PLAYER__ */
  var FAITH_VOICE_LS_KEY = 'telc_faith_tts_voice_v1';
  var _faithVoiceHydrated = false;

  function ensureFaithVoiceHydrated() {
    if (_faithVoiceHydrated) return;
    _faithVoiceHydrated = true;
    var saved = '';
    try {
      saved = (TELC.SafeStorage && TELC.SafeStorage.getItem)
        ? (TELC.SafeStorage.getItem(FAITH_VOICE_LS_KEY) || '')
        : (window.localStorage ? (window.localStorage.getItem(FAITH_VOICE_LS_KEY) || '') : '');
    } catch (e) {}
    if (saved) {
      tts.voiceChoice = saved;
    } else if (getTr() === 'ESV') {
      tts.voiceChoice = '__esv_org__';
    }
  }

  function saveFaithVoicePref(val) {
    try {
      if (TELC.SafeStorage && TELC.SafeStorage.setItem) TELC.SafeStorage.setItem(FAITH_VOICE_LS_KEY, val);
      else if (window.localStorage) window.localStorage.setItem(FAITH_VOICE_LS_KEY, val);
    } catch (e) {}
  }

  function buildEsvAudioEmbedUrl(rawRef) {
    var clean = String(rawRef || 'Psalm 23')
      .replace(/\s*\([A-Za-z0-9_-]+\)\s*$/g, '')
      .replace(/[–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) clean = 'Psalm 23';
    return 'https://www.esv.org/audio-player/' + encodeURIComponent(clean).replace(/%20/g, '+') + '/';
  }

  function renderEnglishTtsBar(slot, rows, hdrLbl) {
    ensureFaithVoiceHydrated();
    refreshEnVoices();
    var isEsvVoice = (tts.voiceChoice === '__esv_org__');
    var isEsvOpen = Boolean(isEsvVoice && tts.esvOpenSlot === slot);
    var isThis = (!isEsvVoice && tts.slot === slot && tts.playing);
    var rateLbl = tts.rate === 0.85 ? '0.85×' : (tts.rate === 1.15 ? '1.15×' : '1.0×');
    var idleListenLbl = isEsvVoice ? '🔊 Listen (ESV)' : '🔊 Listen (EN)';
    var mainBtnCls = isEsvVoice ? (isEsvOpen ? 'ba' : 'bp') : (isThis && !tts.paused ? 'ba' : 'bp');
    var mainBtnLbl = isEsvVoice
      ? (isEsvOpen ? '✕ Hide Player' : idleListenLbl)
      : (tts.busyHd && isThis ? '⏳ HD…' : (isThis && !tts.paused ? '⏸ Pause' : (isThis && tts.paused ? '▶ Resume' : idleListenLbl)));
    var esvEmbedHtml = !isEsvOpen ? '' :
      '<div class="esv-audio-frame-wrap">' +
        '<iframe src="' + esc(buildEsvAudioEmbedUrl(hdrLbl)) + '" class="esv-audio-frame" title="' + esc('Official ESV Audio: ' + (hdrLbl || 'Scripture')) + '"></iframe>' +
      '</div>';

    return '<div class="p-2 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2 text-[11px]">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<div class="flex flex-wrap items-center gap-1">' +
          '<button type="button" data-act="faith-tts-toggle" data-slot="' + esc(slot) + '" class="' + mainBtnCls + ' !py-1 !px-2.5 !text-[11px]">' +
            mainBtnLbl +
          '</button>' +
          (!isEsvVoice && isThis ? '<button type="button" data-act="faith-tts-stop" class="bg !py-1 !px-2 !text-[11px]" title="Stop Audio">⏹</button>' : '') +
          (!isEsvVoice && isThis && (!isCloudOrPiperFaithChoice(tts.voiceChoice))
            ? '<button type="button" data-act="faith-tts-step" data-slot="' + esc(slot) + '" data-d="-1" class="bg !py-1 !px-2 !text-[11px]" title="Previous Verse">⏮</button>' +
              '<button type="button" data-act="faith-tts-step" data-slot="' + esc(slot) + '" data-d="1" class="bg !py-1 !px-2 !text-[11px]" title="Next Verse">⏭</button>'
            : '') +
          (!isEsvVoice ? '<button type="button" data-act="faith-tts-rate" class="bg !py-1 !px-2 !text-[11px] font-mono" title="Cycle Playback Speed">' + rateLbl + '</button>' : '') +
          '<span id="v236-tts-prog-' + esc(slot) + '" class="font-mono font-bold text-indigo-800 px-1">' +
            (isEsvOpen
              ? ('📖 ' + esc(hdrLbl || 'ESV Audio'))
              : (isThis ? (tts.busyHd ? '⏳ HD Audio…' : ('v.' + (tts.activeVerseNum || (rows[0] && rows[0].v) || 1) + ' (' + (tts.vIdx + 1) + '/' + (rows.length || 1) + ')')) : ((rows.length ? rows.length + ' verses' : '')))) +
          '</span>' +
        '</div>' +
        '<select data-faith-tts-voice="1" data-slot="' + esc(slot) + '" aria-label="Select English Scripture Voice" class="sl !py-0.5 !px-2 !text-[11px] max-w-[245px]">' +
          '<option value="__esv_org__" ' + (tts.voiceChoice === '__esv_org__' ? 'selected' : '') + '>📖 Official ESV.org Audio</option>' +
          FAITH_CLOUD_VOICES.map(function (fv) {
            return '<option value="' + esc(fv[0]) + '" ' + (tts.voiceChoice === fv[0] ? 'selected' : '') + '>' + esc(fv[1]) + '</option>';
          }).join('') +
          '<option value="__gemini_hd__" ' + (tts.voiceChoice === '__gemini_hd__' ? 'selected' : '') + '>✨ Default HD Devotional Voice</option>' +
          '<option value="__piper_en__" ' + (tts.voiceChoice === '__piper_en__' ? 'selected' : '') + '>🎙️ Alba Devotional (Offline Piper)</option>' +
          '<option value="auto_gb" ' + (tts.voiceChoice === 'auto_gb' ? 'selected' : '') + '>🇬🇧 English Neural (UK)</option>' +
          '<option value="auto_us" ' + (tts.voiceChoice === 'auto_us' ? 'selected' : '') + '>🇺🇸 English Neural (US)</option>' +
          tts.voices.map(function (v) {
            return '<option value="' + esc(v.name) + '" ' + (tts.voiceChoice === v.name ? 'selected' : '') + '>🗣️ ' + esc(v.name.replace(/Microsoft |Google /g, '')) + '</option>';
          }).join('') +
        '</select>' +
      '</div>' +
      esvEmbedHtml +
    '</div>';
  }

  function renderSlotReader(d, slot, slotRes) {
    ensureFaithVoiceHydrated();
    slot = (slot === 'family' || slot === 'evening') ? slot : 'morning';
    var synced = ensureSlotSynced(d, slot, slotRes);
    var sObj = synced.st, passages = synced.passages;
    var activeRef = passages[Math.min(passages.length - 1, sObj.pIdx || 0)] || passages[0];
    var tr = getTr();
    var baseP = parseRefMultiSafe(activeRef) || { book: BOOKS[18], ch: 1, vMin: 0, vMax: 0, vSet: {}, hasVerses: false };
    var actBk = BOOKS[(sObj.bNum || baseP.book.num) - 1] || baseP.book;
    var actCh = sObj.ch || baseP.ch;
    var sameCh = (actBk.num === baseP.book.num && actCh === baseP.ch);
    var effFull = Boolean(sObj.fullCh || !sameCh || !baseP.hasVerses);
    var viewP = sameCh ? baseP : { book: actBk, ch: actCh, vMin: 0, vMax: 0, vSet: {}, hasVerses: false };
    var cKey = tr + ':' + actBk.num + ':' + actCh;
    var pack = sObj.open ? ensureChapter(tr, actBk, actCh, false) : null;
    var err = rdr.err[cKey];
    var hdrLbl = (sameCh && !effFull) ? activeRef : (actBk.name + ' ' + actCh + ' (Full Ch)');
    var visibleRows = pack ? getVisibleVerses(pack, viewP, effFull) : [];

    var multiPassageBar = passages.length <= 1 ? '' :
      '<div class="flex flex-wrap items-center gap-1 pb-1 border-b border-amber-100">' +
        '<span class="text-[10px] font-extrabold uppercase text-amber-900 mr-1">Passages:</span>' +
        passages.map(function (pStr, pi) {
          var on = (pi === (sObj.pIdx || 0));
          return '<button type="button" data-act="faith-slot-pidx" data-slot="' + slot + '" data-pidx="' + pi + '" class="' + (on ? 'bp !bg-amber-600' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + (pi + 1) + '. ' + esc(pStr) + '</button>';
        }).join('') +
      '</div>';

    var yvDrawer = (!rdr.yvCfg || slot !== 'morning') ? '' :
      '<div class="p-2.5 rounded-xl bg-slate-900 text-white text-xs space-y-1.5">' +
        '<div class="flex justify-between items-center"><span class="font-extrabold text-amber-300">🔑 Optional YouVersion Platform Key (Isolated Vault)</span><span class="text-[10px] text-slate-300">platform.youversion.com</span></div>' +
        '<div class="flex gap-1.5"><input id="yv-api-key-in" type="password" value="' + esc(getYvpKey()) + '" placeholder="Paste optional X-YVP-App-Key for direct licensed NIV/NASB REST..." class="in !bg-slate-950 !text-white !border-slate-700" /><button type="button" data-act="faith-yv-save" class="bp shrink-0">Save</button></div>' +
      '</div>';

    return '<div class="sc !bg-white !border-amber-300 space-y-2" data-reader-slot="' + esc(slot) + '">' +
      multiPassageBar +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="faith-slot-tog" data-slot="' + slot + '" class="' + (sObj.open ? 'bd' : 'bp') + ' !py-1 !px-2.5 !text-[11px]">' + (sObj.open ? '▲ Hide Scripture' : ('📖 Read ' + esc(activeRef))) + '</button>' +
          (!sObj.open ? '<button type="button" data-act="faith-tts-open-play" data-slot="' + slot + '" class="ba !py-1 !px-2.5 !text-[11px]">' + (tts.voiceChoice === '__esv_org__' ? '🔊 Listen (ESV)' : '🔊 Listen (EN)') + '</button>' : '') +
          (slot === 'morning' ? '<button type="button" data-act="faith-rdr-autopin" class="bg !py-1 !px-2 !text-[10px]" title="Choose whether Morning Scripture starts open">' + (TELC.state.bibleAutoExpand !== false ? '📌 Auto-Open' : '📌 Collapsed') + '</button>' : '') +
          '<span class="text-xs font-extrabold text-slate-800">' + esc(hdrLbl) + ' (' + esc(tr) + ')</span>' +
        '</div>' +
        (sObj.open
          ? '<div class="flex flex-wrap items-center gap-1">' +
              '<button type="button" data-act="faith-slot-ch" data-slot="' + slot + '" data-d="-1" class="bg !py-0.5 !px-2 !text-[11px]">&larr; Ch</button>' +
              '<button type="button" data-act="faith-slot-full" data-slot="' + slot + '" class="' + (effFull ? 'ba' : 'bg') + ' !py-0.5 !px-2 !text-[11px]">' + (effFull ? '✓ Ch ' + actCh : 'Full Ch') + '</button>' +
              '<button type="button" data-act="faith-slot-ch" data-slot="' + slot + '" data-d="1" class="bg !py-0.5 !px-2 !text-[11px]">Ch &rarr;</button>' +
              (!sameCh || sObj.fullCh ? '<button type="button" data-act="faith-slot-reset" data-slot="' + slot + '" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-700">↺ Passage</button>' : '') +
              '<a href="' + esc(yvUrl(viewP, tr, effFull)) + '" target="_blank" rel="noopener noreferrer" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-800">YV &nearr;</a>' +
            '</div>'
          : '<a href="' + esc(yvUrl(viewP, tr, false)) + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-extrabold text-indigo-800 hover:underline">YouVersion &nearr;</a>') +
      '</div>' +
      yvDrawer +
      (!sObj.open ? '' :
        renderEnglishTtsBar(slot, visibleRows, hdrLbl) +
        (err
          ? '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1.5"><div class="font-bold text-amber-950">Offline Passage Summary (' + esc(err) + '):</div><p class="text-slate-700">' + esc((slotRes && slotRes.theme) || d.esvSum || '') + '</p><button type="button" data-act="faith-slot-retry" data-slot="' + slot + '" class="bg !py-1 !px-2.5">🔄 Retry Live Text</button></div>'
          : renderVersesHtml(pack, viewP, effFull, (slotRes && slotRes.theme) || d.esvSum, slot))) +
    '</div>';
  }

  function startOrToggleSlotTts(slot) {
    ensureFaithVoiceHydrated();
    var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : TELC.getCurrentDayObj();
    var slotRes = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, slot) : null;
    var synced = ensureSlotSynced(d, slot, slotRes);
    var sObj = synced.st, passages = synced.passages;
    var wasClosed = !sObj.open;
    sObj.open = true;

    /* 1. If local/HD audio is currently active on this slot (including offline fallback), handle Pause/Resume */
    if (tts.slot === slot && tts.playing && (!isCloudOrPiperFaithChoice(tts.voiceChoice)) && 'speechSynthesis' in window) {
      if (!tts.paused) {
        tts.paused = true;
        try { window.speechSynthesis.pause(); } catch (e) {}
      } else {
        tts.paused = false;
        try { window.speechSynthesis.resume(); } catch (e) {}
      }
      refreshReaderDom();
      return;
    }
    if (tts.slot === slot && tts.playing && isCloudOrPiperFaithChoice(tts.voiceChoice)) {
      if (tts.busyHd) {
        stopBibleTts(false);
        return;
      }
      if (tts.ctx && tts.hdNode) {
        if (!tts.paused) {
          tts.paused = true;
          try { tts.ctx.suspend(); } catch (e) {}
        } else {
          tts.paused = false;
          try { tts.ctx.resume(); } catch (e) {}
        }
        refreshReaderDom();
        return;
      }
      stopBibleTts(false);
      return;
    }

    /* 2. Official Crossway ESV.org Embedded Player (Q2A Compact Toggle + Q4A Offline Fallback) */
    var offlineEsvFallback = false;
    if (tts.voiceChoice === '__esv_org__') {
      var isOffline = (typeof navigator !== 'undefined' && navigator.onLine === false);
      if (!isOffline) {
        stopBibleTts(true);
        tts.esvOpenSlot = (tts.esvOpenSlot === slot && !wasClosed) ? '' : slot;
        if (wasClosed) TELC.renderMain();
        else refreshReaderDom();
        return;
      }
      tts.esvOpenSlot = '';
      offlineEsvFallback = true;
      TELC.showToast('📴 Offline — Using Local Voice', 'ESV.org audio needs internet. Playing local offline voice instead.', false);
    } else {
      tts.esvOpenSlot = '';
    }

    stopBibleTts(true);
    var activeRef = passages[Math.min(passages.length - 1, sObj.pIdx || 0)] || passages[0];
    var baseP = parseRefMultiSafe(activeRef) || { book: BOOKS[18], ch: 1, vMin: 0, vMax: 0, vSet: {}, hasVerses: false };
    var actBk = BOOKS[(sObj.bNum || baseP.book.num) - 1] || baseP.book;
    var actCh = sObj.ch || baseP.ch;
    var sameCh = (actBk.num === baseP.book.num && actCh === baseP.ch);
    var effFull = Boolean(sObj.fullCh || !sameCh || !baseP.hasVerses);
    var viewP = sameCh ? baseP : { book: actBk, ch: actCh, vMin: 0, vMax: 0, vSet: {}, hasVerses: false };
    var pack = ensureChapter(getTr(), actBk, actCh, false);

    if (!pack) {
      TELC.showToast('⏳ Loading Passage Text…', 'Tap Listen again in a moment once verses appear.', false);
      refreshReaderDom();
      return;
    }
    var rows = getVisibleVerses(pack, viewP, effFull);
    if (!rows.length) return;
    tts.verses = rows;
    if (isCloudOrPiperFaithChoice(tts.voiceChoice) || (offlineEsvFallback && ((TELC.hasPersonalKey && TELC.hasPersonalKey()) || (TELC.HybridTTS && TELC.HybridTTS.hasCloudKey && TELC.HybridTTS.hasCloudKey())))) {
      if (wasClosed) TELC.renderMain();
      if (tts.voiceChoice === '__piper_en__' && TELC.HybridTTS && TELC.HybridTTS.synthesizeOffline) {
        unlockFaithAudioCtxSync();
        var pJoined = rows.slice(0, 18).map(function (r) { return r.t; }).join(' ').slice(0, 2200);
        var pTok = ++tts.genToken; tts.slot = slot; tts.playing = true; tts.paused = false; tts.busyHd = true; refreshReaderDom();
        TELC.HybridTTS.synthesizeOffline('en_devo', pJoined, tts.rate, function (wavBuf, _err, wsDone) {
          if (pTok !== tts.genToken) return;
          tts.busyHd = false;
          if (wsDone) { refreshReaderDom(); return; }
          if (wavBuf && tts.ctx) {
            tts.ctx.decodeAudioData(wavBuf.slice(0), function (ab) {
              if (pTok !== tts.genToken) return;
              var nd = tts.ctx.createBufferSource(); nd.buffer = ab; nd.playbackRate.value = tts.rate; nd.connect(tts.ctx.destination);
              tts.hdNode = nd; nd.onended = function () { if (pTok === tts.genToken) stopBibleTts(false); };
              nd.start(tts.ctx.currentTime + 0.04); refreshReaderDom();
            }, function () { speakBrowserVerseAt(slot, 0); refreshReaderDom(); });
          } else { speakBrowserVerseAt(slot, 0); refreshReaderDom(); }
        });
      } else {
        playGeminiHdPassage(slot, rows, activeRef);
      }
    } else {
      speakBrowserVerseAt(slot, 0);
      if (wasClosed) TELC.renderMain();
      else refreshReaderDom();
    }
  }

  TELC.BibleReader = {
    getTr: getTr, parseRef: parseRefMultiSafe, yvUrl: yvUrl,
    stopTts: function () { tts.esvOpenSlot = ''; stopBibleTts(true); },
    syncDay: function (d) {
      if (!d || rdr.dayId === d.id) return;
      stopBibleTts(true);
      rdr.dayId = d.id; rdr.xref = ''; rdr.xrefOpen = false;
    },
    renderTranslationBar: function (d) {
      var tr = getTr();
      var mRes = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'morning') : null;
      var p = parseRefMultiSafe((mRes && mRes.scripture) || (d && d.scripture));
      if (isPhone27()) {
        return '<div class="inline-flex items-center gap-1 shrink-0">' +
          '<select data-faith-tr-sel="1" aria-label="Bible Translation" class="sl v235-mob-sel !py-1 !px-2">' +
            Object.keys(TR_META).map(function (k) { return '<option value="' + k + '" ' + (tr === k ? 'selected' : '') + '>' + k + '</option>'; }).join('') +
          '</select>' +
          '<button type="button" data-act="faith-yv-cfg" class="bg !py-1.5 !px-2 !text-xs" title="Optional YouVersion Key">🔑</button>' +
        '</div>';
      }
      return '<div class="flex flex-wrap items-center gap-1">' +
        Object.keys(TR_META).map(function (k) { return '<button type="button" data-act="faith-set-tr" data-tr="' + k + '" class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold border ' + (tr === k ? 'bg-amber-600 border-amber-600 text-white' : 'bg-white border-amber-200 text-amber-950 hover:bg-amber-50') + '">' + k + '</button>'; }).join('') +
        '<a href="' + esc(yvUrl(p, tr, false)) + '" target="_blank" rel="noopener noreferrer" class="px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-extrabold text-indigo-900 hover:bg-indigo-100">📖 YouVersion ↗</a>' +
        '<button type="button" data-act="faith-yv-cfg" class="px-1.5 py-0.5 rounded-lg border border-slate-200 bg-white text-[11px]" title="Optional YouVersion Platform API Key">⚙️</button></div>';
    },
    renderSlotReader: renderSlotReader,
    renderMorningReader: function (d) {
      var mRes = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, 'morning') : null;
      return renderSlotReader(d, 'morning', mRes);
    },
    renderCrossRefs: function (d) {
      var tr = getTr(), refs = String((d && d.esvRefs) || '').split('; ').filter(Boolean), xp = rdr.xrefOpen && rdr.xref ? parseRefMultiSafe(rdr.xref) : null;
      var xPack = xp ? ensureChapter(tr, xp.book, xp.ch, false) : null, xErr = xp ? rdr.err[tr + ':' + xp.book.num + ':' + xp.ch] : '';
      return '<div class="pt-2 border-t border-slate-100 space-y-2"><div class="text-[10px] font-extrabold uppercase text-amber-800">Cross-References (Tap to Read in ' + esc(tr) + ')</div>' +
        '<div class="flex flex-wrap gap-1">' + refs.map(function (r) { var on = rdr.xrefOpen && rdr.xref === r; return '<button type="button" data-act="faith-xref" data-ref="' + esc(r) + '" class="tg cursor-pointer border transition ' + (on ? 'bg-amber-600 text-white border-amber-600' : 'bg-amber-100 text-amber-950 border-amber-200 hover:bg-amber-200') + '">📖 ' + esc(r) + '</button>'; }).join('') + '</div>' +
        (!xp ? '' : '<div class="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1.5"><div class="flex items-center justify-between gap-2 text-xs"><strong class="text-amber-950">📖 ' + esc(rdr.xref) + ' (' + esc(tr) + ')</strong><div class="flex items-center gap-1.5"><a href="' + esc(yvUrl(xp, tr, false)) + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-extrabold text-indigo-800 hover:underline">YouVersion ↗</a><button type="button" data-act="faith-xref-close" class="px-1.5 rounded bg-white border text-xs font-bold">&times;</button></div></div>' + (xErr ? '<div class="text-xs text-rose-800">Offline — tap YouVersion ↗ or retry when online.</div>' : renderVersesHtml(xPack, xp, false, '', 'xref')) + '</div>') + '</div>';
    },
    renderCompactDrawer: function (d, slot) {
      var mapped = (slot === 'fam' || slot === 'family') ? 'family' : 'evening';
      var sRes = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, mapped) : null;
      return renderSlotReader(d, mapped, sRes);
    }
  };

  TELC.registerActions({
    'faith-set-tr': function (el) { var t = el.getAttribute('data-tr'); if (TR_META[t]) { stopBibleTts(true); TELC.state.bibleTranslation = t; TELC.saveState(); TELC.renderMain(); } },
    'faith-rdr-autopin': function () { TELC.state.bibleAutoExpand = (TELC.state.bibleAutoExpand === false); slotStates.morning.open = TELC.state.bibleAutoExpand; TELC.saveState(); TELC.renderMain(); },
    'faith-slot-tog': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning';
      var stObj = slotStates[sl] || slotStates.morning;
      stObj.open = !stObj.open;
      if (!stObj.open && tts.slot === sl) stopBibleTts(true);
      TELC.renderMain();
    },
    'faith-slot-pidx': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning', pi = Number(el.getAttribute('data-pidx')) || 0;
      var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : TELC.getCurrentDayObj();
      var slotRes = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, sl) : null;
      var synced = ensureSlotSynced(d, sl, slotRes);
      stopBibleTts(true);
      synced.st.pIdx = pi;
      synced.st.fullCh = false;
      synced.st.open = true;
      var p = parseRefMultiSafe(synced.passages[pi]) || { book: BOOKS[18], ch: 1 };
      synced.st.bNum = p.book.num;
      synced.st.ch = p.ch;
      TELC.renderMain();
    },
    'faith-slot-full': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning', stObj = slotStates[sl] || slotStates.morning;
      stopBibleTts(true);
      stObj.open = true; stObj.fullCh = !stObj.fullCh;
      TELC.renderMain();
    },
    'faith-slot-reset': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning';
      var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : TELC.getCurrentDayObj();
      var slotRes = (TELC.BiblePlans && TELC.BiblePlans.resolveSlot) ? TELC.BiblePlans.resolveSlot(d, sl) : null;
      var synced = ensureSlotSynced(d, sl, slotRes);
      stopBibleTts(true);
      synced.st.fullCh = false;
      var p = parseRefMultiSafe(synced.passages[synced.st.pIdx || 0]) || { book: BOOKS[18], ch: 1 };
      synced.st.bNum = p.book.num; synced.st.ch = p.ch;
      TELC.renderMain();
    },
    'faith-slot-retry': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning', stObj = slotStates[sl] || slotStates.morning;
      var bk = BOOKS[(stObj.bNum || 19) - 1] || BOOKS[18];
      ensureChapter(getTr(), bk, stObj.ch || 1, true);
      TELC.renderMain();
    },
    'faith-slot-ch': function (el) {
      var sl = el.getAttribute('data-slot') || 'morning', stObj = slotStates[sl] || slotStates.morning;
      stopBibleTts(true);
      stObj.open = true; stObj.fullCh = true;
      var dl = Number(el.getAttribute('data-d')) || 1, bk = BOOKS[(stObj.bNum || 19) - 1] || BOOKS[18], nc = (stObj.ch || 1) + dl;
      if (nc < 1 && bk.num > 1) { var pb = BOOKS[bk.num - 2]; stObj.bNum = pb.num; stObj.ch = pb.maxCh; }
      else if (nc > bk.maxCh && bk.num < 66) { var nb = BOOKS[bk.num]; stObj.bNum = nb.num; stObj.ch = 1; }
      else stObj.ch = Math.max(1, Math.min(bk.maxCh, nc));
      TELC.renderMain();
    },
    'faith-tts-open-play': function (el) {
      startOrToggleSlotTts(el.getAttribute('data-slot') || 'morning');
    },
    'faith-tts-toggle': function (el) {
      startOrToggleSlotTts(el.getAttribute('data-slot') || 'morning');
    },
    'faith-tts-stop': function () {
      tts.esvOpenSlot = '';
      stopBibleTts(false);
    },
    'faith-tts-step': function (el) {
      var sl = el.getAttribute('data-slot') || tts.slot || 'morning';
      var dl = Number(el.getAttribute('data-d')) || 1;
      if (tts.slot === sl && tts.verses.length) {
        var nextIdx = Math.max(0, Math.min(tts.verses.length - 1, tts.vIdx + dl));
        speakBrowserVerseAt(sl, nextIdx);
      }
    },
    'faith-tts-rate': function () {
      tts.rate = tts.rate === 1.0 ? 1.15 : (tts.rate === 1.15 ? 0.85 : 1.0);
      if (tts.hdNode) tts.hdNode.playbackRate.value = tts.rate;
      else if (tts.playing && (!isCloudOrPiperFaithChoice(tts.voiceChoice))) speakBrowserVerseAt(tts.slot, tts.vIdx);
      refreshReaderDom();
    },
    'faith-xref': function (el) { var r = el.getAttribute('data-ref') || ''; if (rdr.xrefOpen && rdr.xref === r) rdr.xrefOpen = false; else { rdr.xref = r; rdr.xrefOpen = true; } TELC.renderMain(); },
    'faith-xref-close': function () { rdr.xrefOpen = false; TELC.renderMain(); },
    'faith-yv-cfg': function () { rdr.yvCfg = !rdr.yvCfg; slotStates.morning.open = true; TELC.renderMain(); },
    'faith-yv-save': function () { var inp = document.getElementById('yv-api-key-in'); setYvpKey(inp ? inp.value : ''); rdr.yvCfg = false; rdr.mem = {}; TELC.showToast('🔑 YouVersion Key Updated', 'Stored safely in isolated browser vault.', false); TELC.renderMain(); }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.hasAttribute('data-faith-tr-sel')) {
      var nextTr = t.value;
      if (TR_META[nextTr]) {
        stopBibleTts(true);
        TELC.state.bibleTranslation = nextTr;
        TELC.saveState();
        TELC.renderMain();
      }
    } else if (t.hasAttribute('data-faith-tts-voice')) {
      var prevChoice = tts.voiceChoice;
      var changedSlot = t.getAttribute('data-slot') || tts.esvOpenSlot || tts.slot || 'morning';
      tts.voiceChoice = t.value || 'auto_gb';
      saveFaithVoicePref(tts.voiceChoice);
      if (tts.voiceChoice === '__esv_org__') {
        if (tts.playing) {
          var actSlot = tts.slot || changedSlot;
          stopBibleTts(true);
          if (typeof navigator === 'undefined' || navigator.onLine !== false) {
            tts.esvOpenSlot = actSlot;
          }
        }
        refreshReaderDom();
      } else {
        var wasEsvOpen = Boolean(prevChoice === '__esv_org__' && tts.esvOpenSlot);
        var targetSlot = tts.esvOpenSlot || tts.slot || changedSlot;
        tts.esvOpenSlot = '';
        if (tts.playing || wasEsvOpen) {
          stopBibleTts(true);
          startOrToggleSlotTts(targetSlot);
        } else {
          refreshReaderDom();
        }
      }
    }
  });

  document.addEventListener('click', function (ev) {
    var navBtn = ev.target && ev.target.closest ? ev.target.closest('[data-act="nav"]') : null;
    if (navBtn && navBtn.getAttribute('data-tab') !== 'faith' && (tts.playing || tts.esvOpenSlot)) {
      tts.esvOpenSlot = '';
      stopBibleTts(true);
    }
  }, true);

  TELC.registerDefaults({
    faithWallEntries: [],
    faithWallDraft: { kind: 'prayer', tag: TAGS[0], title: '', body: '' },
    faithWallFilter: 'all',
    faithWallSearch: '',
    faithWallReflect: ''
  });

  var _ansEditId = '', _confirmDelId = '', _seedIdx = 0;

  function lifeIso() {
    var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : null;
    if (d && d.id) return d.id;
    return (TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
  }

  function activeEntries() {
    return (TELC.state.faithWallEntries || []).filter(function (e) { return e && !e.deleted; });
  }

  function renderPrayerGratitudeWall() {
    var st = TELC.state, dr = st.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
    var list = activeEntries(), flt = st.faithWallFilter || 'all', q = String(st.faithWallSearch || '').trim().toLowerCase();
    var cntPrayer = list.filter(function (e) { return e.kind === 'prayer' && !e.answered; }).length;
    var cntAns = list.filter(function (e) { return e.kind === 'prayer' && e.answered; }).length;
    var cntGrat = list.filter(function (e) { return e.kind !== 'prayer'; }).length;

    var shown = list.filter(function (e) {
      if (flt === 'active' && (e.kind !== 'prayer' || e.answered)) return false;
      if (flt === 'answered' && !(e.kind === 'prayer' && e.answered)) return false;
      if (flt === 'gratitude' && e.kind === 'prayer') return false;
      if (q && ((e.title || '') + ' ' + (e.body || '') + ' ' + (e.tag || '') + ' ' + (e.answerNote || '')).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    var cardsHtml = shown.length ? shown.map(function (e) {
      var isPrayer = (e.kind === 'prayer'), isAns = Boolean(isPrayer && e.answered);
      var bCls = isAns ? 'border-emerald-300 bg-emerald-50/40' : isPrayer ? 'border-indigo-200 bg-white' : 'border-amber-300 bg-amber-50/35';
      var badge = isAns ? '<span class="tg bg-emerald-600 text-white">✨ Answered (' + esc(e.answeredDate || e.dateId) + ')</span>'
        : isPrayer ? '<span class="tg bg-indigo-100 text-indigo-900">🙏 Prayer Request</span>'
        : (e.kind === 'scripture' ? '<span class="tg bg-violet-100 text-violet-900">📖 Scripture Praise</span>' : '<span class="tg bg-amber-200 text-amber-950">🌿 Gratitude</span>');
      var ansDrawer = (_ansEditId === e.id)
        ? '<div class="pt-2 mt-2 border-t border-emerald-200 flex flex-wrap gap-1.5 items-center">' +
            '<input type="text" data-v22-ansnote="' + esc(e.id) + '" value="' + esc(e.answerNote || '') + '" placeholder="How God answered / praise note..." class="in flex-1 min-w-[180px]" />' +
            '<button type="button" data-act="v22-wall-save-ans" data-id="' + esc(e.id) + '" class="bp !bg-emerald-600 !py-1 !px-2.5">✓ Save Answered</button>' +
            '<button type="button" data-act="v22-wall-cancel-ans" class="bg !py-1 !px-2">Cancel</button></div>'
        : '';
      var delCtrl = (_confirmDelId === e.id)
        ? '<button type="button" data-act="v22-wall-del-yes" data-id="' + esc(e.id) + '" class="br !py-0.5 !px-2 !text-[11px]">Confirm</button>' +
          '<button type="button" data-act="v22-wall-del-no" class="bg !py-0.5 !px-2 !text-[11px]">Cancel</button>'
        : '<button type="button" data-act="v22-wall-del-ask" data-id="' + esc(e.id) + '" class="bg !py-0.5 !px-2 !text-[11px] !text-rose-700" title="Remove">🗑️</button>';

      return '<div class="cd !p-3 space-y-1.5 ' + bCls + '">' +
        '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
          '<div class="flex flex-wrap items-center gap-1.5">' + badge +
            '<span class="tg bg-slate-100 text-slate-700">' + esc(e.tag || 'General') + '</span>' +
            '<span class="text-[11px] font-mono text-slate-500">' + esc(e.dateId || '') + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-1">' +
            (isPrayer ? '<button type="button" data-act="v22-wall-tog-ans" data-id="' + esc(e.id) + '" class="' + (isAns ? 'bg !text-emerald-800' : 'ba') + ' !py-0.5 !px-2 !text-[11px]">' + (isAns ? '↩ Reopen' : '✨ Mark Answered') + '</button>' : '') +
            delCtrl +
          '</div>' +
        '</div>' +
        (e.title ? '<div class="text-xs sm:text-sm font-extrabold text-slate-900">' + esc(e.title) + '</div>' : '') +
        '<p class="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">' + esc(e.body || '') + '</p>' +
        (isAns && e.answerNote ? '<div class="p-2 rounded-xl bg-emerald-100/70 border border-emerald-300 text-xs text-emerald-950"><strong>🙌 Praise Note:</strong> ' + esc(e.answerNote) + '</div>' : '') +
        ansDrawer +
      '</div>';
    }).join('') : '<div class="sc text-xs text-slate-500 text-center py-6 md:col-span-2">No entries match this view yet. Add a daily prayer request or gratitude note above!</div>';

    return '<section id="faith-sec-wall" class="faith-sec-anchor cd !border-amber-300 bg-gradient-to-br from-amber-50/60 via-white to-emerald-50/40 space-y-3 mt-3.5">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div><div class="flex flex-wrap items-center gap-1.5">' +
          '<span class="tg bg-amber-200 text-amber-950 !text-xs">🙏 PRAYER &amp; 🌿 GRATITUDE WALL</span>' +
          '<span class="tg bg-indigo-100 text-indigo-900">' + cntPrayer + ' Active Prayers</span>' +
          '<span class="tg bg-emerald-100 text-emerald-900">✨ ' + cntAns + ' Answered</span>' +
          '<span class="tg bg-amber-100 text-amber-900">🌿 ' + cntGrat + ' Gratitude</span>' +
        '</div><p class="text-xs text-slate-600 mt-1">Runs every calendar day (' + esc(lifeIso()) + ') independent of study dates — record prayers, celebrate answered prayers, and practice daily gratitude.</p></div>' +
        /* __V223_FAITH_TOGGLE__ */ '<div class="flex flex-wrap items-center gap-1.5">' + '<div class="inline-flex items-center rounded-xl border border-amber-300 bg-amber-50/80 p-0.5 text-[11px]">' + '<button type="button" data-act="faith-ai-depth" data-v="fast" class="px-2 py-0.5 rounded-lg font-extrabold ' + (((TELC.aiCfg && TELC.aiCfg.faithAiDepth) || 'fast') !== 'deep' ? 'bg-amber-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Instant ~1–2s Flash model (auto-escalates on complex questions)">⚡ Fast</button>' + '<button type="button" data-act="faith-ai-depth" data-v="deep" class="px-2 py-0.5 rounded-lg font-extrabold ' + ((TELC.aiCfg && TELC.aiCfg.faithAiDepth) === 'deep' ? 'bg-indigo-600 text-white' : 'text-amber-950 hover:bg-amber-100') + '" title="Deeper ESV exegesis &amp; cross-reference synthesis">📖 Deep</button></div>' + '<button type="button" data-act="v22-wall-ai-reflect" class="bd !py-1.5 !px-3">' + (TELC.isBusy && TELC.isBusy('v22-wall-ai') ? '⏳ Reflecting...' : '✨ AI Scripture Encouragement') + '</button>' + '</div>' +
      '</div>' +
      (st.faithWallReflect ? '<div class="p-3 rounded-xl bg-indigo-950 text-white text-xs leading-relaxed flex justify-between items-start gap-2"><div class="whitespace-pre-wrap"><strong class="text-amber-300">📖 Daily Wall Reflection:</strong> ' + esc(st.faithWallReflect) + '</div><button type="button" data-act="v22-wall-clr-ref" class="text-slate-300 hover:text-white font-bold px-1">&times;</button></div>' : '') +
      '<div class="sc !bg-white space-y-2.5">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap gap-1.5">' +
            [['prayer','🙏 Prayer Request'],['gratitude','🌿 Daily Gratitude'],['scripture','📖 Scripture / Praise']].map(function (k) {
              return '<button type="button" data-act="v22-wall-kind" data-k="' + k[0] + '" class="' + (dr.kind === k[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5">' + k[1] + '</button>';
            }).join('') +
          '</div>' +
          '<select data-v22-wall-in="tag" class="sl">' + TAGS.map(function (t) { return '<option value="' + esc(t) + '" ' + (dr.tag === t ? 'selected' : '') + '>Focus: ' + esc(t) + '</option>'; }).join('') + '</select>' +
        '</div>' +
        '<input type="text" data-v22-wall-in="title" value="' + esc(dr.title || '') + '" placeholder="Short title (optional — e.g., Peace for wife &amp; boys, Grateful for quiet morning)..." class="in" />' +
        '<div class="flex flex-col sm:flex-row gap-2">' +
          '<textarea rows="2" data-v22-wall-in="body" placeholder="' + (dr.kind === 'prayer' ? 'Write your prayer request to bring before the Lord...' : 'Write a specific mercy or gratitude from today...') + '" class="ta flex-1">' + esc(dr.body || '') + '</textarea>' +
          '<button type="button" data-act="v22-wall-add" class="bp sm:self-end shrink-0 !py-2.5 !px-4">+ Add to Wall</button>' +
        '</div>' +
      '</div>' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<div class="flex flex-wrap gap-1.5">' +
          [['all','All (' + list.length + ')'],['active','🙏 Active (' + cntPrayer + ')'],['answered','✨ Answered (' + cntAns + ')'],['gratitude','🌿 Gratitude (' + cntGrat + ')']].map(function (f) {
            return '<button type="button" data-act="v22-wall-flt" data-f="' + f[0] + '" class="' + (flt === f[0] ? 'bd' : 'bg') + ' !py-1 !px-2.5">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
        '<input type="text" data-v22-wall-search="1" value="' + esc(st.faithWallSearch || '') + '" placeholder="Search prayers &amp; gratitude..." class="in !w-full sm:!w-56" />' +
      '</div>' +
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + cardsHtml + '</div>' +
    '</section>';
  }

  var prevFaithView = TELC.views.faith;
  TELC.views.faith = function () { return prevFaithView() + renderPrayerGratitudeWall(); };

  TELC.registerActions({
    'v22-wall-kind': function (el) {
      TELC.state.faithWallDraft = TELC.state.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
      TELC.state.faithWallDraft.kind = el.getAttribute('data-k') || 'prayer';
      TELC.saveState(); TELC.renderMain();
    },
    'v22-wall-add': function () {
      var dr = TELC.state.faithWallDraft || {};
      var body = String(dr.body || '').trim(), title = String(dr.title || '').trim();
      if (!body && !title) { TELC.showToast('Write Entry First', 'Enter a prayer request or gratitude note before adding.', false); return; }
      TELC.state.faithWallEntries = TELC.state.faithWallEntries || [];
      TELC.state.faithWallEntries.unshift({
        id: 'fw_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        dateId: lifeIso(), kind: dr.kind || 'prayer', tag: dr.tag || TAGS[0],
        title: title, body: body || title, answered: false, answeredDate: '', answerNote: '',
        updatedAt: Date.now(), deleted: false
      });
      TELC.state.faithWallDraft = { kind: dr.kind || 'prayer', tag: dr.tag || TAGS[0], title: '', body: '' };
      TELC.saveState(true); TELC.renderMain();
      TELC.showToast(dr.kind === 'prayer' ? '🙏 Prayer Added to Wall' : '🌿 Gratitude Logged', 'Saved to your 365-day Faith Wall (' + lifeIso() + ').', false);
    },
    'v22-wall-flt': function (el) { TELC.state.faithWallFilter = el.getAttribute('data-f') || 'all'; TELC.saveState(); TELC.renderMain(); },
    'v22-wall-tog-ans': function (el) {
      var id = el.getAttribute('data-id') || '';
      var it = activeEntries().filter(function (x) { return x.id === id; })[0];
      if (!it) return;
      if (it.answered) { it.answered = false; it.updatedAt = Date.now(); _ansEditId = ''; TELC.saveState(true); TELC.renderMain(); }
      else { _ansEditId = (_ansEditId === id) ? '' : id; TELC.renderMain(); }
    },
    'v22-wall-cancel-ans': function () { _ansEditId = ''; TELC.renderMain(); },
    'v22-wall-save-ans': function (el) {
      var id = el.getAttribute('data-id') || '';
      var inp = document.querySelector('[data-v22-ansnote="' + id + '"]');
      var it = activeEntries().filter(function (x) { return x.id === id; })[0];
      if (it) {
        it.answered = true; it.answeredDate = lifeIso();
        it.answerNote = inp ? inp.value.trim() : (it.answerNote || '');
        it.updatedAt = Date.now();
      }
      _ansEditId = ''; TELC.saveState(true); TELC.renderMain();
      TELC.showToast('✨ Answered Prayer Celebrated!', 'Marked answered on ' + lifeIso() + '.', false);
    },
    'v22-wall-del-ask': function (el) { _confirmDelId = el.getAttribute('data-id') || ''; TELC.renderMain(); },
    'v22-wall-del-no': function () { _confirmDelId = ''; TELC.renderMain(); },
    'v22-wall-del-yes': function (el) {
      var id = el.getAttribute('data-id') || '';
      (TELC.state.faithWallEntries || []).forEach(function (x) { if (x && x.id === id) { x.deleted = true; x.updatedAt = Date.now(); } });
      _confirmDelId = ''; TELC.saveState(true); TELC.renderMain();
    },
    'v22-wall-clr-ref': function () { TELC.state.faithWallReflect = ''; TELC.saveState(); TELC.renderMain(); },
    'v22-wall-ai-reflect': function () {
      var list = activeEntries().slice(0, 6);
      var summary = list.map(function (e) { return '[' + e.kind + (e.answered ? ':answered' : '') + ' | ' + e.tag + '] ' + (e.title ? e.title + ': ' : '') + e.body; }).join('\n');
      var fb = OFFLINE_SEEDS[_seedIdx++ % OFFLINE_SEEDS.length];
      if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
        TELC.state.faithWallReflect = fb; TELC.saveState(); TELC.renderMain(); return;
      }
      var ld = TELC.getLifeDayObj ? TELC.getLifeDayObj() : { scripture: 'Philippians 4:6–7' };
      TELC.callAI({
        taskId: 'v22-wall-ai', maxTokens: 420,
        system: 'Warm orthodox Christian ESV Bible encourager for a 42yo husband and dad of 3 sons (12y, 8y, 5m). Share 1 concise ' + getTr() + ' Scripture reference + a 2-3 sentence prayerful encouragement (<90 words) connecting his active prayer requests and gratitude notes.',
        prompt: 'Today passage: ' + (ld.scripture || 'Psalm 103:1-5') + '\nRecent Prayer & Gratitude Wall items:\n' + (summary || 'Marriage, three sons, peaceful daily stewardship & gratitude.')
      }, function (txt) {
        TELC.state.faithWallReflect = (txt && txt.trim()) ? txt.trim() : fb;
        TELC.saveState(); TELC.renderMain();
      });
    }
  });

  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t) return;
    if (t.hasAttribute('data-v22-wall-in')) {
      var k = t.getAttribute('data-v22-wall-in');
      TELC.state.faithWallDraft = TELC.state.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
      TELC.state.faithWallDraft[k] = t.value;
      TELC.saveState();
    } else if (t.hasAttribute('data-v22-wall-search')) {
      var pos = t.selectionStart || t.value.length;
      TELC.state.faithWallSearch = t.value;
      TELC.saveState(); TELC.renderMain();
      var sEl = document.querySelector('[data-v22-wall-search="1"]');
      if (sEl) { sEl.focus(); try { sEl.setSelectionRange(pos, pos); } catch (e) {} }
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t && t.tagName === 'SELECT' && t.hasAttribute('data-v22-wall-in')) {
      TELC.state.faithWallDraft = TELC.state.faithWallDraft || { kind: 'prayer', tag: TAGS[0], title: '', body: '' };
      TELC.state.faithWallDraft[t.getAttribute('data-v22-wall-in')] = t.value;
      TELC.saveState();
    }
  });
})();
