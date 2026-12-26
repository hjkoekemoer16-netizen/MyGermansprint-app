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
  function idbBible(mode, fn) {
    if (!window.indexedDB) { fn(null); return; }
    var rq = window.indexedDB.open('telc_bible_cache_v1', 1);
    rq.onupgradeneeded = function (e) { var db = e.target.result; if (!db.objectStoreNames.contains('chapters')) db.createObjectStore('chapters'); };
    rq.onsuccess = function (e) { try { fn(e.target.result.transaction('chapters', mode).objectStore('chapters')); } catch (err) { fn(null); } };
    rq.onerror = function () { fn(null); };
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
        delete rdr.loading[key]; rdr.mem[key] = pack;
        idbBible('readwrite', function (st) { if (st) st.put(pack, key); });
        refreshReaderDom();
      }).catch(function (e) { delete rdr.loading[key]; rdr.err[key] = (e && e.message) || 'Offline'; refreshReaderDom(); });
    };
    if (forceNet) { loadNet(); return null; }
    idbBible('readonly', function (st) {
      if (!st) { loadNet(); return; }
      var g = st.get(key);
      g.onsuccess = function () { if (g.result && Array.isArray(g.result.verses) && g.result.verses.length) { delete rdr.loading[key]; rdr.mem[key] = g.result; refreshReaderDom(); } else loadNet(); };
      g.onerror = loadNet;
    });
    return null;
  }
  function renderVersesHtml(pack, parsed, fullCh, fallbackSum) {
    if (!pack || !Array.isArray(pack.verses)) return '<div class="text-xs text-slate-500 py-2">⏳ Loading ' + esc(getTr()) + ' Scripture text…</div>';
    var rows = pack.verses.filter(function (v) { return fullCh || !parsed.hasVerses || parsed.vSet[v.v]; });
    if (!rows.length) rows = pack.verses;
    return (pack.note ? '<div class="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 mb-2">ℹ️ ' + esc(pack.note) + '</div>' : '') +
      '<div class="text-xs sm:text-sm leading-relaxed text-slate-800 space-y-1 max-h-72 overflow-y-auto pr-1">' +
      rows.map(function (v) {
        var hi = fullCh && parsed.hasVerses && parsed.vSet[v.v];
        return '<span class="' + (hi ? 'bg-amber-100/80 text-slate-950 px-1 py-0.5 rounded font-medium' : '') + '"><sup class="font-extrabold text-[10px] text-amber-800 mr-1">' + v.v + '</sup>' + esc(v.t) + ' </span>';
      }).join('') + '</div>';
  }
  TELC.BibleReader = {
    getTr: getTr, parseRef: parseRef, yvUrl: yvUrl,
    syncDay: function (d) {
      if (!d || rdr.dayId === d.id) return;
      var p = parseRef(d.scripture);
      rdr.dayId = d.id; rdr.open = (TELC.state.bibleAutoExpand !== false); rdr.fullCh = false;
      rdr.bNum = p ? p.book.num : 19; rdr.ch = p ? p.ch : 1; rdr.xref = ''; rdr.xrefOpen = false;
    },
    renderTranslationBar: function (d) {
      var tr = getTr(), p = parseRef(d && d.scripture);
      return '<div class="flex flex-wrap items-center gap-1">' +
        Object.keys(TR_META).map(function (k) { return '<button type="button" data-act="faith-set-tr" data-tr="' + k + '" class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold border ' + (tr === k ? 'bg-amber-600 border-amber-600 text-white' : 'bg-white border-amber-200 text-amber-950 hover:bg-amber-50') + '">' + k + '</button>'; }).join('') +
        '<a href="' + esc(yvUrl(p, tr, false)) + '" target="_blank" rel="noopener noreferrer" class="px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] font-extrabold text-indigo-900 hover:bg-indigo-100">📖 YouVersion ↗</a>' +
        '<button type="button" data-act="faith-yv-cfg" class="px-1.5 py-0.5 rounded-lg border border-slate-200 bg-white text-[11px]" title="Optional YouVersion Platform API Key">⚙️</button></div>';
    },
    renderMorningReader: function (d) {
      this.syncDay(d);
      var tr = getTr(), baseP = parseRef(d.scripture) || { book:BOOKS[18], ch:1, vMin:0, vMax:0, vSet:{}, hasVerses:false };
      var actBk = BOOKS[(rdr.bNum || baseP.book.num) - 1] || baseP.book, actCh = rdr.ch || baseP.ch;
      var sameCh = (actBk.num === baseP.book.num && actCh === baseP.ch), effFull = Boolean(rdr.fullCh || !sameCh || !baseP.hasVerses);
      var viewP = sameCh ? baseP : { book:actBk, ch:actCh, vMin:0, vMax:0, vSet:{}, hasVerses:false };
      var cKey = tr + ':' + actBk.num + ':' + actCh, pack = rdr.open ? ensureChapter(tr, actBk, actCh, false) : null, err = rdr.err[cKey];
      var hdrLbl = sameCh && !effFull ? d.scripture : (actBk.name + ' ' + actCh + ' (Full Chapter)');
      var yvDrawer = !rdr.yvCfg ? '' : '<div class="p-2.5 rounded-xl bg-slate-900 text-white text-xs space-y-1.5"><div class="flex justify-between items-center"><span class="font-extrabold text-amber-300">🔑 Optional YouVersion Platform Key (Isolated Vault)</span><span class="text-[10px] text-slate-300">platform.youversion.com</span></div><div class="flex gap-1.5"><input id="yv-api-key-in" type="password" value="' + esc(getYvpKey()) + '" placeholder="Paste optional X-YVP-App-Key for direct licensed NIV/NASB REST..." class="in !bg-slate-950 !text-white !border-slate-700" /><button type="button" data-act="faith-yv-save" class="bp shrink-0">Save</button></div></div>';
      return '<div class="sc !bg-white !border-amber-300 space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap items-center gap-1.5"><button type="button" data-act="faith-rdr-tog" class="' + (rdr.open ? 'bd' : 'bp') + ' !py-1 !px-2.5 !text-[11px]">' + (rdr.open ? '▲ Hide Scripture' : ('📖 Read ' + esc(d.scripture))) + '</button>' +
          '<button type="button" data-act="faith-rdr-autopin" class="bg !py-1 !px-2 !text-[10px]" title="Choose whether Scripture starts open or collapsed">' + (TELC.state.bibleAutoExpand !== false ? '📌 Auto-Open: ON' : '📌 Auto-Open: OFF') + '</button>' +
          '<span class="text-xs font-extrabold text-slate-800">' + esc(hdrLbl) + ' (' + esc(tr) + ')</span></div>' +
          (rdr.open ? '<div class="flex flex-wrap items-center gap-1"><button type="button" data-act="faith-ch-step" data-d="-1" class="bg !py-0.5 !px-2 !text-[11px]">← Prev Ch</button>' +
            '<button type="button" data-act="faith-rdr-full" class="' + (effFull ? 'ba' : 'bg') + ' !py-0.5 !px-2.5 !text-[11px]">' + (effFull ? '✓ Full Ch ' + actCh : '📖 Full Chapter') + '</button>' +
            '<button type="button" data-act="faith-ch-step" data-d="1" class="bg !py-0.5 !px-2 !text-[11px]">Next Ch →</button>' +
            (!sameCh || rdr.fullCh ? '<button type="button" data-act="faith-rdr-reset" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-700">↺ Today</button>' : '') +
            '<a href="' + esc(yvUrl(viewP, tr, effFull)) + '" target="_blank" rel="noopener noreferrer" class="bg !py-0.5 !px-2 !text-[11px] !text-indigo-800">YouVersion ↗</a></div>' : '') +
        '</div>' + yvDrawer +
        (!rdr.open ? '' : (err ? '<div class="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1.5"><div class="font-bold text-amber-950">Offline Passage Summary (' + esc(err) + '):</div><p class="text-slate-700">' + esc(d.esvSum) + '</p><button type="button" data-act="faith-rdr-retry" class="bg !py-1 !px-2.5">🔄 Retry Live Text</button></div>' : renderVersesHtml(pack, viewP, effFull, d.esvSum))) +
      '</div>';
    },
    renderCrossRefs: function (d) {
      var tr = getTr(), refs = String((d && d.esvRefs) || '').split('; ').filter(Boolean), xp = rdr.xrefOpen && rdr.xref ? parseRef(rdr.xref) : null;
      var xPack = xp ? ensureChapter(tr, xp.book, xp.ch, false) : null, xErr = xp ? rdr.err[tr + ':' + xp.book.num + ':' + xp.ch] : '';
      return '<div class="pt-2 border-t border-slate-100 space-y-2"><div class="text-[10px] font-extrabold uppercase text-amber-800">Cross-References (Tap to Read in ' + esc(tr) + ')</div>' +
        '<div class="flex flex-wrap gap-1">' + refs.map(function (r) { var on = rdr.xrefOpen && rdr.xref === r; return '<button type="button" data-act="faith-xref" data-ref="' + esc(r) + '" class="tg cursor-pointer border transition ' + (on ? 'bg-amber-600 text-white border-amber-600' : 'bg-amber-100 text-amber-950 border-amber-200 hover:bg-amber-200') + '">📖 ' + esc(r) + '</button>'; }).join('') + '</div>' +
        (!xp ? '' : '<div class="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1.5"><div class="flex items-center justify-between gap-2 text-xs"><strong class="text-amber-950">📖 ' + esc(rdr.xref) + ' (' + esc(tr) + ')</strong><div class="flex items-center gap-1.5"><a href="' + esc(yvUrl(xp, tr, false)) + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-extrabold text-indigo-800 hover:underline">YouVersion ↗</a><button type="button" data-act="faith-xref-close" class="px-1.5 rounded bg-white border text-xs font-bold">&times;</button></div></div>' + (xErr ? '<div class="text-xs text-rose-800">Offline — tap YouVersion ↗ or retry when online.</div>' : renderVersesHtml(xPack, xp, false, '')) + '</div>') + '</div>';
    },
    renderCompactDrawer: function (d, slot) {
      var open = Boolean(rdr.subOpen[slot]), tr = getTr(), p = parseRef(d && d.scripture);
      var pack = (open && p) ? ensureChapter(tr, p.book, p.ch, false) : null;
      return '<div class="space-y-1.5"><div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<button type="button" data-act="faith-sub-rdr" data-slot="' + esc(slot) + '" class="bg !py-1 !px-2.5 !text-[11px] !text-amber-950 !border-amber-300">' + (open ? '▲ Hide ' + esc(d.scripture) : ('📖 Read ' + esc(d.scripture) + ' (' + esc(tr) + ')')) + '</button>' +
        '<a href="' + esc(yvUrl(p, tr, false)) + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-extrabold text-indigo-800 hover:underline">Open in YouVersion ↗</a></div>' +
        (!open || !p ? '' : '<div class="sc !bg-white !border-amber-200">' + renderVersesHtml(pack, p, false, d.esvSum) + '</div>') + '</div>';
    }
  };
  TELC.registerActions({
    'faith-set-tr': function (el) { var t = el.getAttribute('data-tr'); if (TR_META[t]) { TELC.state.bibleTranslation = t; TELC.saveState(); TELC.renderMain(); } },
    'faith-rdr-tog': function () { rdr.open = !rdr.open; TELC.renderMain(); },
    'faith-rdr-autopin': function () { TELC.state.bibleAutoExpand = (TELC.state.bibleAutoExpand === false); rdr.open = TELC.state.bibleAutoExpand; TELC.saveState(); TELC.renderMain(); },
    'faith-rdr-full': function () { rdr.open = true; rdr.fullCh = !rdr.fullCh; TELC.renderMain(); },
    'faith-rdr-reset': function () { var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : TELC.getCurrentDayObj(), p = parseRef(d && d.scripture); rdr.fullCh = false; if (p) { rdr.bNum = p.book.num; rdr.ch = p.ch; } TELC.renderMain(); },
    'faith-rdr-retry': function () { var bk = BOOKS[(rdr.bNum||19)-1] || BOOKS[18]; ensureChapter(getTr(), bk, rdr.ch||1, true); TELC.renderMain(); },
    'faith-ch-step': function (el) {
      rdr.open = true; rdr.fullCh = true; var dl = Number(el.getAttribute('data-d')) || 1, bk = BOOKS[(rdr.bNum||19)-1] || BOOKS[18], nc = (rdr.ch||1) + dl;
      if (nc < 1 && bk.num > 1) { var pb = BOOKS[bk.num - 2]; rdr.bNum = pb.num; rdr.ch = pb.maxCh; }
      else if (nc > bk.maxCh && bk.num < 66) { var nb = BOOKS[bk.num]; rdr.bNum = nb.num; rdr.ch = 1; }
      else rdr.ch = Math.max(1, Math.min(bk.maxCh, nc));
      TELC.renderMain();
    },
    'faith-xref': function (el) { var r = el.getAttribute('data-ref') || ''; if (rdr.xrefOpen && rdr.xref === r) rdr.xrefOpen = false; else { rdr.xref = r; rdr.xrefOpen = true; } TELC.renderMain(); },
    'faith-xref-close': function () { rdr.xrefOpen = false; TELC.renderMain(); },
    'faith-sub-rdr': function (el) { var s = el.getAttribute('data-slot') || 'fam'; rdr.subOpen[s] = !rdr.subOpen[s]; TELC.renderMain(); },
    'faith-yv-cfg': function () { rdr.yvCfg = !rdr.yvCfg; TELC.renderMain(); },
    'faith-yv-save': function () { var inp = document.getElementById('yv-api-key-in'); setYvpKey(inp ? inp.value : ''); rdr.yvCfg = false; rdr.mem = {}; TELC.showToast('🔑 YouVersion Key Updated', 'Stored safely in isolated browser vault.', false); TELC.renderMain(); }
  });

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
    var n = new Date();
    return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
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
