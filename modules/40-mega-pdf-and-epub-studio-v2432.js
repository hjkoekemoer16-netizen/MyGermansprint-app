/* =====================================================================
   MODULE 40 (Standfest v24.3.2): 500 MB MEGA-PDF ZERO-RAM CHUNKER,
   NATIVE ZERO-CDN `.EPUB` E-BOOK READER STUDIO, CHAPTER-LEVEL AI
   BATCH INDEXER, BM25 RAG-LITE RETRIEVAL & SIDECAR CLOUD SYNC
   - Strict-CSP Compliant (`script-src 'self' 'wasm-unsafe-eval'`)
   - Zero `localStorage` / `telc-state.json` bloat (`telc_books_media_v1` IDB
     + `/book-digests/standfest-book-digests-v1.json` GitHub sidecar sync)
   ===================================================================== */
/* __V2432_MEGA_PDF_AND_EPUB_STUDIO__ */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v2432BookStudio) return;
  TELC._v2432BookStudio = true;

  var esc = TELC.kit.esc;
  var MEGA_PDF_THRESHOLD_BYTES = 20 * 1024 * 1024; /* 20 MB threshold */
  var PDF_CHUNK_PAGES = 15;                        /* 15 pages per chunk window */
  var BOOK_DB_NAME = 'telc_books_media_v1';
  var BOOK_DB_VER = 1;
  var SYNC_CFG_KEY = 'telc_cloud_sync_v1';
  var SYNC_SESSION_TOKEN_KEY = 'telc_cloud_sync_token_session_v1';
  var BOOK_META_LS_KEY = 'telc_book_studio_meta_v1';

  TELC.registerDefaults({
    bookReadingPins: {} /* Lightweight {<fileId>: { ch: 0, pg: 1, updatedAt }} (< 1 KB synced) */
  });

  /* Ephemeral UI & Streaming Handle State — zero passive Cloud Sync dirtying */
  var bsUi = {
    localBooks: [],           /* Local-only opened EPUB/PDF descriptors [{ id, name, size, mimeType, isEpub, isPdf, isMegaPdf }] */
    localFileHandles: {},     /* { <fileId>: File } — 0 MB RAM OS file handle for 500 MB slicing! */
    parsedBooksMem: {},       /* { <fileId>: { title, author, chapters:[{idx,title,paras,wordCount}] } } */
    chapterDigests: {},       /* { "<fileId>::ch00": { id, bookId, bookTitle, chIdx, chTitle, topic, cefr, summary, keyPoints, exampleTagged, vgmCodes, updatedAt } } */
    pdfDocByFileId: {},       /* Active PDFDocumentProxy handles */
    pdfPageCounts: {},        /* { <fileId>: totalPages } */
    activeChIdx: 0,
    highlight5Col: true,
    fontIdx: 0,               /* 0=14.5px, 1=16.5px, 2=18.5px */
    progressivePdfAuto: {},   /* { <fileId>: boolean } */
    busyChunkKey: '',
    busyHarvestId: '',
    busySync: false,
    lastSyncMsg: '',
    pdfEngineReady: false,
    pdfEngineLoading: false,
    renderSeq: 0
  };

  var FONT_SIZES_PX = [14.5, 16.5, 18.5];

  try {
    var rawMeta = window.localStorage ? window.localStorage.getItem(BOOK_META_LS_KEY) : null;
    if (rawMeta) {
      var pm = JSON.parse(rawMeta);
      if (pm && typeof pm === 'object') {
        if (typeof pm.highlight5Col === 'boolean') bsUi.highlight5Col = pm.highlight5Col;
        if (typeof pm.fontIdx === 'number') bsUi.fontIdx = Math.max(0, Math.min(2, pm.fontIdx));
        if (pm.lastSyncMsg) bsUi.lastSyncMsg = String(pm.lastSyncMsg);
      }
    }
  } catch (e) {}

  function saveBookUiPrefs() {
    try {
      var ser = JSON.stringify({
        highlight5Col: bsUi.highlight5Col,
        fontIdx: bsUi.fontIdx,
        lastSyncMsg: bsUi.lastSyncMsg
      });
      if (TELC.SafeStorage && TELC.SafeStorage.setItem) TELC.SafeStorage.setItem(BOOK_META_LS_KEY, ser);
      else if (window.localStorage) window.localStorage.setItem(BOOK_META_LS_KEY, ser);
    } catch (e) {}
  }

  function fmtBytes(bytes) {
    var b = Number(bytes) || 0;
    if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(1) + ' MB';
    if (b >= 1024) return Math.round(b / 1024) + ' KB';
    return b + ' B';
  }

  /* =====================================================================
     1. SINGLETON INDEXEDDB (`telc_books_media_v1`: `books`, `chapters`, `digests`)
     ===================================================================== */
  var _bookDbPromise = null;
  function openBookDb() {
    if (_bookDbPromise) return _bookDbPromise;
    _bookDbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var rq = window.indexedDB.open(BOOK_DB_NAME, BOOK_DB_VER);
        rq.onupgradeneeded = function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains('books')) db.createObjectStore('books', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('chapters')) db.createObjectStore('chapters', { keyPath: 'key' });
          if (!db.objectStoreNames.contains('digests')) db.createObjectStore('digests', { keyPath: 'id' });
        };
        rq.onsuccess = function (e) {
          var db = e.target.result;
          db.addEventListener('versionchange', function () { try { db.close(); } catch (err) {} _bookDbPromise = null; });
          db.addEventListener('close', function () { _bookDbPromise = null; });
          resolve(db);
        };
        rq.onerror = function () { _bookDbPromise = null; resolve(null); };
        rq.onblocked = function () { _bookDbPromise = null; resolve(null); };
      } catch (err) {
        _bookDbPromise = null;
        resolve(null);
      }
    });
    return _bookDbPromise;
  }

  function idbBookGet(storeName, key) {
    return openBookDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var r = db.transaction(storeName, 'readonly').objectStore(storeName).get(key);
          r.onsuccess = function () { resolve(r.result || null); };
          r.onerror = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }

  function idbBookPut(storeName, val) {
    return openBookDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(val);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (e) { resolve(false); }
      });
    });
  }

  function idbBookGetAll(storeName) {
    return openBookDb().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve) {
        try {
          var r = db.transaction(storeName, 'readonly').objectStore(storeName).getAll();
          r.onsuccess = function () { resolve(r.result || []); };
          r.onerror = function () { resolve([]); };
        } catch (e) { resolve([]); }
      });
    });
  }

  /* Hydrate saved chapter digests & local book descriptors into RAM on boot */
  function hydrateChapterDigestsAtBoot() {
    idbBookGetAll('digests').then(function (rows) {
      var map = {};
      (rows || []).forEach(function (r) {
        if (r && r.id && r.topic) map[r.id] = r;
      });
      bsUi.chapterDigests = Object.assign(map, bsUi.chapterDigests);
      if (Object.keys(map).length && TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) {
        TELC.DriveSync.refreshBarsInPlace();
      }
    });
    idbBookGetAll('books').then(function (bks) {
      (bks || []).forEach(function (b) {
        if (!b || !b.id) return;
        if (b.chaptersMeta && !bsUi.parsedBooksMem[b.id]) {
          bsUi.parsedBooksMem[b.id] = {
            id: b.id,
            title: b.title || b.name || 'E-Book',
            author: b.author || '',
            totalPages: b.totalPages || 0,
            chapters: b.chaptersMeta
          };
          if (b.totalPages) bsUi.pdfPageCounts[b.id] = b.totalPages;
        }
        if (b.isLocalOnly && !bsUi.localBooks.some(function (x) { return x.id === b.id; })) {
          bsUi.localBooks.push({
            id: b.id,
            name: b.name || b.title,
            cleanTitle: b.title || b.name,
            size: b.size || 0,
            mimeType: b.mimeType || (b.isEpub ? 'application/epub+zip' : 'application/pdf'),
            isEpub: Boolean(b.isEpub),
            isPdf: Boolean(b.isPdf),
            isMegaPdf: Boolean(b.isMegaPdf),
            isLocalOnly: true
          });
        }
      });
    });
  }
  hydrateChapterDigestsAtBoot();

  /* =====================================================================
     2. 100% NATIVE BROWSER ZIP + `.EPUB` PARSER (0 CDN, STRICT-CSP SAFE)
     ===================================================================== */
  function decompressDeflateRaw(compBytes) {
    if (typeof window.DecompressionStream !== 'function') {
      return Promise.reject(new Error('Browser lacks native DecompressionStream for EPUB ZIP deflate.'));
    }
    var ds = new window.DecompressionStream('deflate-raw');
    var blob = new Blob([compBytes]);
    var stream = blob.stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer().then(function (ab) {
      return new Uint8Array(ab);
    });
  }

  function parseZipArchiveEntries(arrayBuffer) {
    var u8 = new Uint8Array(arrayBuffer);
    var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var len = u8.byteLength;
    if (len < 22) throw new Error('File too small to be a valid EPUB/ZIP archive.');

    /* Locate End of Central Directory (EOCD: 0x06054b50) scanning backwards up to 65 KB */
    var eocdPos = -1;
    var minSearch = Math.max(0, len - 65558);
    for (var i = len - 22; i >= minSearch; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocdPos = i;
        break;
      }
    }
    if (eocdPos === -1) throw new Error('Could not locate ZIP Central Directory in EPUB file.');

    var totalEntries = dv.getUint16(eocdPos + 10, true);
    var cdSize = dv.getUint32(eocdPos + 12, true);
    var cdOffset = dv.getUint32(eocdPos + 16, true);
    var utf8Dec = new TextDecoder('utf-8');

    var entries = {};
    var ptr = cdOffset;
    var endCd = Math.min(len, cdOffset + cdSize);

    for (var eIdx = 0; eIdx < totalEntries && ptr + 46 <= endCd; eIdx++) {
      if (dv.getUint32(ptr, true) !== 0x02014b50) break;
      var method = dv.getUint16(ptr + 10, true);
      var compSize = dv.getUint32(ptr + 20, true);
      var uncompSize = dv.getUint32(ptr + 24, true);
      var nameLen = dv.getUint16(ptr + 28, true);
      var extraLen = dv.getUint16(ptr + 30, true);
      var commentLen = dv.getUint16(ptr + 32, true);
      var localHdrOff = dv.getUint32(ptr + 42, true);

      var nameBytes = u8.subarray(ptr + 46, ptr + 46 + nameLen);
      var fileName = utf8Dec.decode(nameBytes).replace(/\\/g, '/').replace(/^\/+/, '');
      entries[fileName] = {
        name: fileName,
        method: method,
        compSize: compSize,
        uncompSize: uncompSize,
        localHdrOff: localHdrOff
      };
      ptr += 46 + nameLen + extraLen + commentLen;
    }

    function readEntryBytes(entryPath) {
      var clean = String(entryPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
      var ent = entries[clean];
      if (!ent) {
        var low = clean.toLowerCase();
        Object.keys(entries).some(function (k) {
          if (k.toLowerCase() === low) { ent = entries[k]; return true; }
          return false;
        });
      }
      if (!ent) return Promise.resolve(null);
      var lh = ent.localHdrOff;
      if (lh + 30 > len || dv.getUint32(lh, true) !== 0x04034b50) return Promise.resolve(null);
      var lNameLen = dv.getUint16(lh + 26, true);
      var lExtraLen = dv.getUint16(lh + 28, true);
      var dataStart = lh + 30 + lNameLen + lExtraLen;
      var slice = u8.subarray(dataStart, Math.min(len, dataStart + ent.compSize));
      if (ent.method === 0) return Promise.resolve(slice);
      if (ent.method === 8) return decompressDeflateRaw(slice);
      return Promise.resolve(null);
    }

    function readEntryText(entryPath) {
      return readEntryBytes(entryPath).then(function (b) {
        return b ? utf8Dec.decode(b) : '';
      });
    }

    return { entries: entries, readBytes: readEntryBytes, readText: readEntryText };
  }

  function resolveRelativeZipPath(baseDir, relHref) {
    var href = String(relHref || '').split('#')[0].split('?')[0].trim();
    if (!href) return '';
    try { href = decodeURIComponent(href); } catch (e) {}
    var combined = (baseDir ? (baseDir + '/' + href) : href).replace(/\\/g, '/');
    var parts = combined.split('/');
    var stack = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!p || p === '.') continue;
      if (p === '..') stack.pop();
      else stack.push(p);
    }
    return stack.join('/');
  }

  /* Strict-CSP Sanitizer & Paragraph Extractor for EPUB XHTML Chapters */
  function extractCleanParagraphsFromXhtml(rawXhtml, fallbackTitle) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(String(rawXhtml || ''), 'application/xhtml+xml');
    if (!doc || !doc.body || doc.querySelector('parsererror')) {
      doc = parser.parseFromString(String(rawXhtml || ''), 'text/html');
    }
    if (!doc || !doc.body) return { heading: fallbackTitle || '', paras: [], wordCount: 0 };

    /* Strip dangerous or non-content nodes completely */
    Array.prototype.slice.call(doc.querySelectorAll('script, style, iframe, object, embed, form, nav, svg, head')).forEach(function (n) {
      if (n.parentNode) n.parentNode.removeChild(n);
    });

    var heading = '';
    var hEl = doc.querySelector('h1, h2, h3, title');
    if (hEl) heading = String(hEl.textContent || '').replace(/\s+/g, ' ').trim();

    var blocks = Array.prototype.slice.call(doc.body.querySelectorAll('h1, h2, h3, h4, p, li, blockquote'));
    var paras = [];
    var seenPrev = '';

    if (!blocks.length) {
      var rawLines = String(doc.body.textContent || '').split(/\n{2,}/);
      rawLines.forEach(function (ln) {
        var t = ln.replace(/\s+/g, ' ').trim();
        if (t.length >= 2) paras.push({ kind: 'p', text: t });
      });
    } else {
      blocks.forEach(function (el) {
        /* Skip outer blockquotes/lists if they contain inner <p>/<li> children we will visit anyway */
        if ((el.tagName === 'BLOCKQUOTE' || el.tagName === 'LI') && el.querySelector('p, li')) return;
        var txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
        if (!txt || txt === seenPrev) return;
        seenPrev = txt;
        var isHdr = /^H[1-4]$/i.test(el.tagName);
        paras.push({ kind: isHdr ? 'h' : 'p', text: txt });
      });
    }

    var wc = paras.reduce(function (acc, p) {
      return acc + p.text.split(/\s+/).filter(Boolean).length;
    }, 0);

    return {
      heading: heading || fallbackTitle || '',
      paras: paras,
      wordCount: wc
    };
  }

  function parseFullEpubBuffer(fileId, fileTitle, arrayBuffer) {
    var zip = parseZipArchiveEntries(arrayBuffer);
    return zip.readText('META-INF/container.xml').then(function (containerXml) {
      var opfPath = '';
      var mRoot = /full-path\s*=\s*["']([^"']+\.opf)["']/i.exec(containerXml || '');
      if (mRoot) opfPath = mRoot[1];
      else {
        Object.keys(zip.entries).some(function (k) {
          if (/\.opf$/i.test(k)) { opfPath = k; return true; }
          return false;
        });
      }
      if (!opfPath) throw new Error('EPUB package (.opf) not found inside archive.');

      var opfDir = opfPath.indexOf('/') !== -1 ? opfPath.slice(0, opfPath.lastIndexOf('/')) : '';
      return zip.readText(opfPath).then(function (opfXml) {
        var parser = new DOMParser();
        var opfDoc = parser.parseFromString(opfXml || '', 'application/xml');
        var titleEl = opfDoc.querySelector('title, dc\\:title');
        var creatorEl = opfDoc.querySelector('creator, dc\\:creator');
        var bookTitle = (titleEl && titleEl.textContent.trim()) || fileTitle || 'German E-Book';
        var bookAuthor = (creatorEl && creatorEl.textContent.trim()) || '';

        var manifest = {};
        var ncxPath = '', navPath = '';
        Array.prototype.slice.call(opfDoc.querySelectorAll('manifest > item, item')).forEach(function (it) {
          var id = it.getAttribute('id') || '';
          var href = it.getAttribute('href') || '';
          var mt = String(it.getAttribute('media-type') || '').toLowerCase();
          var props = String(it.getAttribute('properties') || '').toLowerCase();
          if (!id || !href) return;
          var fullPath = resolveRelativeZipPath(opfDir, href);
          manifest[id] = { id: id, href: href, path: fullPath, mediaType: mt };
          if (mt.indexOf('dtbncx') !== -1 || /\.ncx$/i.test(href)) ncxPath = fullPath;
          if (props.indexOf('nav') !== -1) navPath = fullPath;
        });

        var spinePaths = [];
        Array.prototype.slice.call(opfDoc.querySelectorAll('spine > itemref, itemref')).forEach(function (ir) {
          if (ir.getAttribute('linear') === 'no') return;
          var idref = ir.getAttribute('idref') || '';
          var mItem = manifest[idref];
          if (mItem && /html|xml/i.test(mItem.mediaType)) {
            spinePaths.push(mItem.path);
          }
        });

        /* Read human-friendly ToC labels from EPUB3 nav.xhtml or EPUB2 toc.ncx */
        var tocPromise = navPath
          ? zip.readText(navPath).then(function (navTxt) {
              var map = {};
              var nDoc = parser.parseFromString(navTxt || '', 'text/html');
              var navDir = navPath.indexOf('/') !== -1 ? navPath.slice(0, navPath.lastIndexOf('/')) : '';
              Array.prototype.slice.call(nDoc.querySelectorAll('nav a[href], a[href]')).forEach(function (a) {
                var p = resolveRelativeZipPath(navDir, a.getAttribute('href') || '');
                var lbl = String(a.textContent || '').replace(/\s+/g, ' ').trim();
                if (p && lbl && !map[p]) map[p] = lbl;
              });
              return map;
            })
          : (ncxPath
              ? zip.readText(ncxPath).then(function (ncxTxt) {
                  var map = {};
                  var xDoc = parser.parseFromString(ncxTxt || '', 'application/xml');
                  var ncxDir = ncxPath.indexOf('/') !== -1 ? ncxPath.slice(0, ncxPath.lastIndexOf('/')) : '';
                  Array.prototype.slice.call(xDoc.querySelectorAll('navPoint')).forEach(function (np) {
                    var tEl = np.querySelector('navLabel > text, text');
                    var cEl = np.querySelector('content');
                    var p = cEl ? resolveRelativeZipPath(ncxDir, cEl.getAttribute('src') || '') : '';
                    var lbl = tEl ? String(tEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
                    if (p && lbl && !map[p]) map[p] = lbl;
                  });
                  return map;
                })
              : Promise.resolve({}));

        return tocPromise.then(function (tocMap) {
          /* Extract spine chapters sequentially without spiking memory */
          var rawChapters = [];
          var sIdx = 0;
          function nextSpine() {
            if (sIdx >= spinePaths.length) return Promise.resolve();
            var sp = spinePaths[sIdx++];
            return zip.readText(sp).then(function (xhtml) {
              var parsed = extractCleanParagraphsFromXhtml(xhtml, tocMap[sp] || '');
              /* Filter out tiny copyright/cover stubs (< 25 words) unless book has <= 2 spine items */
              if (parsed.wordCount >= 25 || spinePaths.length <= 2) {
                rawChapters.push({
                  path: sp,
                  title: tocMap[sp] || parsed.heading || ('Kapitel ' + (rawChapters.length + 1)),
                  paras: parsed.paras,
                  wordCount: parsed.wordCount
                });
              }
              return nextSpine();
            });
          }

          return nextSpine().then(function () {
            if (!rawChapters.length) {
              throw new Error('No readable text chapters found in this EPUB (may be DRM-protected or image-only).');
            }
            var chaptersMeta = [];
            var saveChain = Promise.resolve();

            rawChapters.forEach(function (ch, idx) {
              var chKey = fileId + '::ch' + String(idx).padStart(3, '0');
              var meta = {
                idx: idx,
                key: chKey,
                title: ch.title,
                wordCount: ch.wordCount,
                preview: ch.paras.slice(0, 2).map(function (p) { return p.text; }).join(' ').slice(0, 180)
              };
              chaptersMeta.push(meta);
              saveChain = saveChain.then(function () {
                return idbBookPut('chapters', {
                  key: chKey,
                  bookId: fileId,
                  idx: idx,
                  title: ch.title,
                  wordCount: ch.wordCount,
                  paras: ch.paras,
                  ts: Date.now()
                });
              });
            });

            return saveChain.then(function () {
              var bookRecord = {
                id: fileId,
                isEpub: true,
                isPdf: false,
                title: bookTitle,
                author: bookAuthor,
                chaptersMeta: chaptersMeta,
                ts: Date.now()
              };
              return idbBookPut('books', bookRecord).then(function () {
                bsUi.parsedBooksMem[fileId] = {
                  id: fileId,
                  title: bookTitle,
                  author: bookAuthor,
                  chapters: chaptersMeta
                };
                return bsUi.parsedBooksMem[fileId];
              });
            });
          });
        });
      });
    });
  }

  function ensureEpubParsed(file, optLocalFile) {
    if (!file || !file.id) return Promise.reject(new Error('No EPUB file selected.'));
    if (bsUi.parsedBooksMem[file.id] && Array.isArray(bsUi.parsedBooksMem[file.id].chapters) && bsUi.parsedBooksMem[file.id].chapters.length) {
      return Promise.resolve(bsUi.parsedBooksMem[file.id]);
    }
    return idbBookGet('books', file.id).then(function (cachedBk) {
      if (cachedBk && Array.isArray(cachedBk.chaptersMeta) && cachedBk.chaptersMeta.length) {
        bsUi.parsedBooksMem[file.id] = {
          id: file.id,
          title: cachedBk.title || file.cleanTitle || file.name,
          author: cachedBk.author || '',
          chapters: cachedBk.chaptersMeta
        };
        return bsUi.parsedBooksMem[file.id];
      }
      var localHandle = optLocalFile || bsUi.localFileHandles[file.id];
      if (localHandle && typeof localHandle.arrayBuffer === 'function') {
        return localHandle.arrayBuffer().then(function (ab) {
          return parseFullEpubBuffer(file.id, file.cleanTitle || file.name, ab);
        });
      }
      var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { apiKey: '' };
      if (!auth.apiKey) return Promise.reject(new Error('Connect your Google Drive / Gemini API key in Settings first, or open the local .epub file.'));
      var url = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) + '?alt=media&acknowledgeAbuse=true&supportsAllDrives=true&key=' + encodeURIComponent(auth.apiKey);
      return window.fetch(url).then(function (r) {
        if (!r.ok) throw new Error('Drive EPUB download HTTP ' + r.status);
        return r.arrayBuffer();
      }).then(function (ab) {
        return parseFullEpubBuffer(file.id, file.cleanTitle || file.name, ab);
      });
    });
  }

  /* =====================================================================
     3. SELF-HOSTED PDF.JS LAZY LOADER & 500 MB ZERO-RAM `File.slice` ENGINE
     ===================================================================== */
  var _pdfScriptPromise = null;
  function ensurePdfJsLoaded() {
    if (window.pdfjsLib) {
      bsUi.pdfEngineReady = true;
      return Promise.resolve(window.pdfjsLib);
    }
    if (_pdfScriptPromise) return _pdfScriptPromise;
    bsUi.pdfEngineLoading = true;
    _pdfScriptPromise = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = './vendor/pdf/pdf.min.js';
      s.onload = function () {
        bsUi.pdfEngineLoading = false;
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = './vendor/pdf/pdf.worker.min.js';
          bsUi.pdfEngineReady = true;
          resolve(window.pdfjsLib);
        } else {
          _pdfScriptPromise = null;
          resolve(null);
        }
      };
      s.onerror = function () {
        bsUi.pdfEngineLoading = false;
        _pdfScriptPromise = null;
        resolve(null);
      };
      document.head.appendChild(s);
    });
    return _pdfScriptPromise;
  }

  /* Zero-RAM PDFDocumentProxy opener using File.slice(begin, end) OR Drive HTTP Range requests! */
  function openChunkedPdfDocument(file) {
    if (!file || !file.id) return Promise.resolve(null);
    if (bsUi.pdfDocByFileId[file.id]) return Promise.resolve(bsUi.pdfDocByFileId[file.id]);

    return ensurePdfJsLoaded().then(function (pdfjsLib) {
      if (!pdfjsLib) return null;
      var localFile = bsUi.localFileHandles[file.id];

      /* PATH A: Local 500 MB File Handle -> `File.slice(begin, end)` uses <18 MB peak RAM! */
      if (localFile && typeof localFile.slice === 'function') {
        var fSize = localFile.size;
        var initLen = Math.min(65536, fSize);
        return localFile.slice(0, initLen).arrayBuffer().then(function (initAb) {
          var transport = new pdfjsLib.PDFDataRangeTransport(fSize, new Uint8Array(initAb));
          transport.requestDataRange = function (begin, end) {
            localFile.slice(begin, end).arrayBuffer().then(function (chunkAb) {
              transport.onDataRange(begin, new Uint8Array(chunkAb));
            });
          };
          return pdfjsLib.getDocument({ range: transport, length: fSize, disableAutoFetch: true, disableStream: true }).promise;
        }).then(function (doc) {
          bsUi.pdfDocByFileId[file.id] = doc;
          bsUi.pdfPageCounts[file.id] = doc.numPages;
          return doc;
        }).catch(function () { return null; });
      }

      /* PATH B: Google Drive HTTP Range Transport (`Range: bytes=begin-end`) */
      var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { apiKey: '' };
      var driveSize = Number(file.size) || 0;
      if (!auth.apiKey || !driveSize || file.isLocalOnly) return null;

      var mediaUrl = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) +
        '?alt=media&acknowledgeAbuse=true&supportsAllDrives=true&key=' + encodeURIComponent(auth.apiKey);
      var firstEnd = Math.min(65535, driveSize - 1);

      return window.fetch(mediaUrl, {
        headers: { 'Range': 'bytes=0-' + firstEnd }
      }).then(function (r) {
        if (r.status !== 206 && !(r.ok && driveSize <= 4 * 1024 * 1024)) {
          throw new Error('Range unsupported (HTTP ' + r.status + ')');
        }
        return r.arrayBuffer();
      }).then(function (initAb) {
        var transport = new pdfjsLib.PDFDataRangeTransport(driveSize, new Uint8Array(initAb));
        transport.requestDataRange = function (begin, end) {
          window.fetch(mediaUrl, {
            headers: { 'Range': 'bytes=' + begin + '-' + Math.max(begin, end - 1) }
          }).then(function (rr) {
            if (!rr.ok && rr.status !== 206) throw new Error('Chunk HTTP ' + rr.status);
            return rr.arrayBuffer();
          }).then(function (chunkAb) {
            transport.onDataRange(begin, new Uint8Array(chunkAb));
          }).catch(function () {
            transport.abort();
          });
        };
        return pdfjsLib.getDocument({ range: transport, length: driveSize, disableAutoFetch: true, disableStream: true }).promise;
      }).then(function (doc) {
        bsUi.pdfDocByFileId[file.id] = doc;
        bsUi.pdfPageCounts[file.id] = doc.numPages;
        return doc;
      }).catch(function () {
        return null;
      });
    });
  }

  function renderMegaPdfPageToCanvas(file, pageNum) {
    var seq = ++bsUi.renderSeq;
    openChunkedPdfDocument(file).then(function (doc) {
      if (!doc || seq !== bsUi.renderSeq) return;
      var safePg = Math.max(1, Math.min(doc.numPages, Number(pageNum) || 1));
      doc.getPage(safePg).then(function (page) {
        if (seq !== bsUi.renderSeq) return;
        var canvas = document.getElementById('bs40-pdf-canvas');
        var statusEl = document.getElementById('bs40-pdf-status');
        if (!canvas) return;
        var baseVp = page.getViewport({ scale: 1.0 });
        var targetW = Math.min(920, Math.max(340, (canvas.parentElement ? canvas.parentElement.clientWidth - 16 : 760)));
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var scale = (targetW / Math.max(1, baseVp.width)) * dpr;
        var vp = page.getViewport({ scale: scale });
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        canvas.style.width = Math.floor(vp.width / dpr) + 'px';
        canvas.style.height = Math.floor(vp.height / dpr) + 'px';
        var ctx = canvas.getContext('2d');
        page.render({ canvasContext: ctx, viewport: vp }).promise.then(function () {
          if (statusEl) {
            statusEl.textContent = '✓ Streamed Page ' + safePg + ' / ' + doc.numPages + ' via Zero-RAM Range Slicer (' + fmtBytes(file.size) + ' file untouched in RAM)';
          }
          try { page.cleanup(); } catch (e) {}
        });
      });
    });
  }

  /* Extract text (plus up to 3 compact JPEG page snapshots if scanned/image-based!) for a 15-page window */
  function extractPdfWindowPayload(file, startPage, endPage) {
    return openChunkedPdfDocument(file).then(function (doc) {
      if (!doc) throw new Error('Link your local 500 MB PDF file (or use Companion Python Splitter) so pages can be sliced with 0 RAM load.');
      var pStart = Math.max(1, startPage);
      var pEnd = Math.min(doc.numPages, endPage);
      var texts = [];
      var mediaSnapshots = [];
      var cur = pStart;

      function stepPage() {
        if (cur > pEnd) {
          return Promise.resolve({
            totalPages: doc.numPages,
            startPage: pStart,
            endPage: pEnd,
            combinedText: texts.join('\n\n'),
            mediaParts: mediaSnapshots
          });
        }
        var pgNo = cur++;
        return doc.getPage(pgNo).then(function (page) {
          return page.getTextContent().then(function (tc) {
            var pgStr = (tc && Array.isArray(tc.items))
              ? tc.items.map(function (it) { return it.str || ''; }).join(' ').replace(/\s+/g, ' ').trim()
              : '';
            if (pgStr.length >= 25) {
              texts.push('[Page ' + pgNo + '] ' + pgStr.slice(0, 1800));
              try { page.cleanup(); } catch (e) {}
              return stepPage();
            }
            /* Scanned page with little/no selectable text -> capture crisp low-byte JPEG (~110 KB) for Gemini Vision! */
            if (mediaSnapshots.length >= 4) {
              try { page.cleanup(); } catch (e) {}
              return stepPage();
            }
            var vp = page.getViewport({ scale: 1.15 });
            var offCanvas = document.createElement('canvas');
            offCanvas.width = Math.floor(vp.width);
            offCanvas.height = Math.floor(vp.height);
            return page.render({ canvasContext: offCanvas.getContext('2d'), viewport: vp }).promise.then(function () {
              var dataUrl = offCanvas.toDataURL('image/jpeg', 0.72);
              var b64 = dataUrl.split(',')[1] || '';
              if (b64) {
                mediaSnapshots.push({ inlineData: { mimeType: 'image/jpeg', data: b64 } });
              }
              offCanvas.width = 1; offCanvas.height = 1;
              try { page.cleanup(); } catch (e) {}
              return stepPage();
            });
          });
        });
      }

      return stepPage();
    });
  }

  /* =====================================================================
     4. CHAPTER-LEVEL AI INDEXER (EPUB CHAPTERS & 15-PAGE MEGA-PDF CHUNKS)
     ===================================================================== */
  function storeChapterDigestRecord(rec) {
    if (!rec || !rec.id || !rec.topic) return Promise.resolve(false);
    rec.updatedAt = Date.now();
    bsUi.chapterDigests[rec.id] = rec;
    return idbBookPut('digests', rec);
  }

  function indexEpubChaptersBatch(file, maxChaptersInCall, onDone) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
      if (onDone) onDone(0, 'NO_KEY');
      return;
    }
    ensureEpubParsed(file).then(function (bk) {
      var pending = (bk.chapters || []).filter(function (ch) {
        return !bsUi.chapterDigests[ch.key];
      }).slice(0, Math.max(1, Math.min(3, maxChaptersInCall || 3)));

      if (!pending.length) {
        if (onDone) onDone(0, null);
        return;
      }

      Promise.all(pending.map(function (ch) {
        return idbBookGet('chapters', ch.key);
      })).then(function (chDocs) {
        var valid = chDocs.filter(function (d) { return d && Array.isArray(d.paras) && d.paras.length; });
        if (!valid.length) { if (onDone) onDone(0, null); return; }

        var promptBlocks = valid.map(function (d) {
          var bodyTxt = d.paras.map(function (p) { return p.text; }).join('\n').slice(0, 4800);
          return '=== CHAPTER id="' + d.key + '" | title="' + d.title + '" ===\n' + bodyTxt;
        }).join('\n\n');

        var sys = 'You are a DaF, telc A2-C1 & Engineering/VDE Fachsprache curriculum indexer. Extract 1 structured teaching digest for EACH chapter of E-Book "' + bk.title + '". Return ONLY valid JSON: {"items":[{"id":"exact chapter id","topic":"specific German grammar, vocabulary, or story theme","cefr":"A2|B1|B2|C1","summary":"2-sentence teaching takeaway & key vocabulary/grammar signals","keyPoints":["rule or high-value phrase 1","point 2","point 3"],"exampleTagged":"1 model German sentence from/inspired by this chapter using 5-color tags {m:..}{f:..}{n:..}{p:..}{y:..}","vgmCodes":["073"]}]}';

        TELC.callAI({
          taskId: 'gdrive-digest-ai',
          expectJson: true,
          maxTokens: 2400,
          system: sys,
          prompt: promptBlocks
        }, function (raw, err) {
          var arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : []);
          if (!arr.length || err) {
            if (onDone) onDone(0, err || 'empty_epub_batch');
            return;
          }
          var byId = {};
          arr.forEach(function (it) { if (it && it.id) byId[String(it.id).trim()] = it; });
          var saved = 0;
          var chain = Promise.resolve();
          valid.forEach(function (d, idx) {
            var hit = byId[d.key] || (arr.length === valid.length ? arr[idx] : null);
            if (!hit) return;
            saved++;
            chain = chain.then(function () {
              return storeChapterDigestRecord({
                id: d.key,
                bookId: file.id,
                bookTitle: bk.title,
                kind: 'epub',
                chIdx: d.idx,
                chTitle: d.title,
                topic: String(hit.topic || d.title).slice(0, 88),
                cefr: String(hit.cefr || 'B1').slice(0, 12),
                summary: String(hit.summary || '').slice(0, 260),
                keyPoints: Array.isArray(hit.keyPoints) ? hit.keyPoints.slice(0, 4).map(function (s) { return String(s).slice(0, 125); }) : [],
                exampleTagged: String(hit.exampleTagged || '').slice(0, 210),
                vgmCodes: Array.isArray(hit.vgmCodes) ? hit.vgmCodes.slice(0, 3).map(String) : []
              });
            });
          });
          chain.then(function () {
            /* Also ensure top-level Drive summary exists so Drive bar counts this E-Book as AI-Indexed once all chapters finish */
            var remAfter = (bk.chapters || []).filter(function (ch) { return !bsUi.chapterDigests[ch.key]; }).length;
            if (remAfter === 0 && TELC.state) {
              TELC.state.driveDigestMap = TELC.state.driveDigestMap || {};
              TELC.state.driveDigestMap[file.id] = {
                id: file.id,
                title: bk.title,
                rev: (TELC.DriveSync && TELC.DriveSync.getFileRev) ? TELC.DriveSync.getFileRev(file) : 'v1',
                fp: (TELC.DriveSync && TELC.DriveSync.getFileFingerprint) ? TELC.DriveSync.getFileFingerprint(file) : '',
                topic: '📖 ' + bk.title + ' (' + bk.chapters.length + ' Ch)',
                cefr: 'B1–C1',
                summary: 'Full E-Book indexed across ' + bk.chapters.length + ' chapters in Book Chapter RAG Vault.',
                keyPoints: [],
                updatedAt: Date.now()
              };
              if (TELC.DriveSync && TELC.DriveSync.persistDigestVault) TELC.DriveSync.persistDigestVault(TELC.state.driveDigestMap);
              TELC.saveState(true);
            }
            if (TELC.TeacherPlanSync && TELC.TeacherPlanSync.notifyResourceOrGradeShift) {
              TELC.TeacherPlanSync.notifyResourceOrGradeShift('indexed ' + saved + ' EPUB chapter(s)');
            }
            if (onDone) onDone(saved, null);
          });
        });
      });
    }).catch(function (err) {
      if (onDone) onDone(0, (err && err.message) || String(err));
    });
  }

  function indexMegaPdfChunkWindow(file, chunkIdx, autoContinue) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    if (bsUi.busyChunkKey) return;
    var startPg = chunkIdx * PDF_CHUNK_PAGES + 1;
    var endPg = startPg + PDF_CHUNK_PAGES - 1;
    var chunkKey = file.id + '::pdf_p' + String(startPg).padStart(4, '0');

    bsUi.busyChunkKey = chunkKey;
    if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();

    extractPdfWindowPayload(file, startPg, endPg).then(function (win) {
      var actualEnd = win.endPage;
      var sys = 'You are a DaF & telc A1-C1 Textbook Chapter Indexer. Analyze Pages ' + win.startPage + '–' + actualEnd + ' of "' + (file.cleanTitle || file.name) + '" and extract a rich teaching digest for AI Teacher Mode. Return ONLY valid JSON: {"topic":"specific grammar/vocab topic covered in these pages","cefr":"A2|B1|B2|C1","summary":"2-sentence summary of rules, tables & exam signals on pages ' + win.startPage + '-' + actualEnd + '","keyPoints":["key rule or pattern 1","point 2","point 3","point 4"],"exampleTagged":"1 model German sentence using 5-color tags {m:..}{f:..}{n:..}{p:..}{y:..}","vgmCodes":["073"]}';

      var promptTxt = 'Textbook: "' + (file.cleanTitle || file.name) + '" (Pages ' + win.startPage + '–' + actualEnd + ' of ' + win.totalPages + ')\n' +
        (win.combinedText ? ('Extracted Page Text:\n' + win.combinedText.slice(0, 9500)) : 'Inspect the attached scanned textbook page snapshots directly.');

      TELC.callAI({
        taskId: 'gdrive-digest-ai',
        expectJson: true,
        maxTokens: 1300,
        mediaParts: win.mediaParts && win.mediaParts.length ? win.mediaParts : null,
        system: sys,
        prompt: promptTxt
      }, function (js, err) {
        bsUi.busyChunkKey = '';
        if (!js || typeof js !== 'object' || err) {
          bsUi.progressivePdfAuto[file.id] = false;
          TELC.showToast('PDF Chunk Index Notice', err || 'Could not index page chunk.', false);
          if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
          return;
        }
        storeChapterDigestRecord({
          id: chunkKey,
          bookId: file.id,
          bookTitle: file.cleanTitle || file.name,
          kind: 'pdf_chunk',
          chIdx: chunkIdx,
          chTitle: 'Pages ' + win.startPage + '–' + actualEnd,
          topic: String(js.topic || ('Pages ' + win.startPage + '–' + actualEnd)).slice(0, 88),
          cefr: String(js.cefr || 'B1').slice(0, 12),
          summary: String(js.summary || '').slice(0, 260),
          keyPoints: Array.isArray(js.keyPoints) ? js.keyPoints.slice(0, 4).map(function (s) { return String(s).slice(0, 125); }) : [],
          exampleTagged: String(js.exampleTagged || '').slice(0, 210),
          vgmCodes: Array.isArray(js.vgmCodes) ? js.vgmCodes.slice(0, 3).map(String) : []
        }).then(function () {
          if (TELC.TeacherPlanSync && TELC.TeacherPlanSync.notifyResourceOrGradeShift) {
            TELC.TeacherPlanSync.notifyResourceOrGradeShift('indexed PDF Pg ' + win.startPage + '–' + actualEnd);
          }
          if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
          if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();

          if (autoContinue && bsUi.progressivePdfAuto[file.id]) {
            var totalChunks = Math.ceil(win.totalPages / PDF_CHUNK_PAGES);
            var nextUnindexed = -1;
            for (var c = 0; c < totalChunks; c++) {
              var ck = file.id + '::pdf_p' + String(c * PDF_CHUNK_PAGES + 1).padStart(4, '0');
              if (!bsUi.chapterDigests[ck]) { nextUnindexed = c; break; }
            }
            if (nextUnindexed !== -1) {
              setTimeout(function () {
                if (bsUi.progressivePdfAuto[file.id]) indexMegaPdfChunkWindow(file, nextUnindexed, true);
              }, 1600);
            } else {
              bsUi.progressivePdfAuto[file.id] = false;
              TELC.showToast('✅ Entire Mega-PDF Textbook Indexed!', totalChunks + ' chapter windows indexed with zero RAM spikes.', false);
            }
          } else {
            TELC.showToast('⚡ Indexed Pages ' + win.startPage + '–' + actualEnd, js.topic || 'Saved to Book Chapter RAG Vault.', false);
          }
        });
      });
    }).catch(function (e) {
      bsUi.busyChunkKey = '';
      bsUi.progressivePdfAuto[file.id] = false;
      TELC.showToast('Mega-PDF Slicer Notice', (e && e.message) || String(e), false);
      if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
    });
  }

  /* =====================================================================
     5. BM25 / KEYWORD + WEAKNESS RAG-LITE RETRIEVAL RANKER (Q4A)
     ===================================================================== */
  var TASK_DOMAIN_HINTS = {
    'verb':    ['verb', 'perfekt', 'präteritum', 'modal', 'konjunktiv', 'passiv', 'trennbar', 'partizip', 'konjugation'],
    'gram':    ['kasus', 'dativ', 'akkusativ', 'genitiv', 'adjektiv', 'artikel', 'präposition', 'wechsel'],
    'sb-arch': ['wortstellung', 'nebensatz', 'konnektor', 'weil', 'obwohl', 'deshalb', 'sodass', 'satzklammer', 'inversion'],
    'sb-les':  ['konnektor', 'signal', 'sprachbausteine', 'präposition', 'relativ', 'infinitiv'],
    'cloze':   ['sprachbausteine', 'brief', 'konnektor', 'präposition', 'relativ', 'adjektiv'],
    'brief':   ['brief', 'schreiben', 'e-mail', 'anrede', 'beschwerde', 'bitte', 'höflich', 'konjunktiv', 'leitpunkt'],
    'oral':    ['sprechen', 'dialog', 'meinung', 'planen', 'vorschlag', 'redemittel', 'alltag'],
    'spk':     ['sprechen', 'dialog', 'alltag', 'vde', 'technik', 'elektro', 'schaltschrank'],
    'voc':     ['wortschatz', 'nomen', 'plural', 'fachsprache', 'vde', 'beruf', 'familie']
  };

  function tokenizeQueryTerms(opts) {
    var terms = {};
    var tid = String((opts && opts.taskId) || '').toLowerCase();
    Object.keys(TASK_DOMAIN_HINTS).forEach(function (prefix) {
      if (tid.indexOf(prefix) !== -1) {
        TASK_DOMAIN_HINTS[prefix].forEach(function (w) { terms[w] = 3; });
      }
    });

    /* Add top Vault Weaknesses */
    var wk = TELC.v19AnalyzeWeaknesses ? TELC.v19AnalyzeWeaknesses() : { ranked: [] };
    ((wk && wk.ranked) || []).slice(0, 2).forEach(function (r) {
      String(r.cat || '').toLowerCase().split(/\W+/).forEach(function (w) {
        if (w.length >= 3) terms[w] = Math.max(terms[w] || 0, 4);
      });
    });

    /* Add Words in Orbit stems */
    if (TELC.LexiconBus && TELC.LexiconBus.getOrbitWords) {
      TELC.LexiconBus.getOrbitWords().slice(0, 5).forEach(function (ow) {
        var sg = String((ow && ow.sg) || '').toLowerCase();
        if (sg.length >= 4) terms[sg.slice(0, 6)] = 2;
      });
    }

    /* Extract meaningful tokens from opts.prompt */
    var pr = String((opts && opts.prompt) || '').toLowerCase();
    pr.split(/[^a-zäöüß0-9]+/).forEach(function (tok) {
      if (tok.length >= 4 && !/^(return|only|json|german|sentence|create|items|student|learner|with|from|this|that)$/.test(tok)) {
        terms[tok] = Math.max(terms[tok] || 0, 3);
      }
    });
    return terms;
  }

  function buildRankedPromptContext(opts, enrichedFiles) {
    var files = enrichedFiles || ((TELC.DriveSync && TELC.DriveSync.getFiles) ? TELC.DriveSync.getFiles() : []);
    var hasCoreBooks = files.some(function (f) { return f.role === 'part1' || f.role === 'part2'; });

    var pool = [];
    var seenSig = {};

    /* 1. Include all Chapter-Level EPUB & Mega-PDF Digests */
    Object.keys(bsUi.chapterDigests).forEach(function (cid) {
      var cd = bsUi.chapterDigests[cid];
      if (!cd || !cd.topic) return;
      var sig = (cd.bookTitle + '|' + cd.chTitle + '|' + cd.topic).toLowerCase();
      if (seenSig[sig]) return;
      seenSig[sig] = 1;
      pool.push({
        isChapter: true,
        label: 'Book "' + (cd.bookTitle || 'Study Book') + '" (' + (cd.chTitle || ('Ch ' + (cd.chIdx + 1))) + ')',
        topic: cd.topic,
        cefr: cd.cefr || 'B1',
        summary: cd.summary || '',
        keyPoints: cd.keyPoints || [],
        exampleTagged: cd.exampleTagged || '',
        vgmCodes: cd.vgmCodes || []
      });
    });

    /* 2. Include all Top-Level Drive Visual / PDF Digests */
    var rawMap = (TELC.state && TELC.state.driveDigestMap) || {};
    Object.keys(rawMap).forEach(function (fid) {
      var d = rawMap[fid];
      if (!d || !d.topic || /^📖 /.test(d.topic)) return;
      var sig = String(d.topic).toLowerCase();
      if (seenSig[sig]) return;
      seenSig[sig] = 1;
      pool.push({
        isChapter: false,
        label: 'Drive Visual "' + (d.title || fid) + '"',
        topic: d.topic,
        cefr: d.cefr || 'B1',
        summary: d.summary || '',
        keyPoints: d.keyPoints || [],
        exampleTagged: d.exampleTagged || '',
        vgmCodes: d.vgmCodes || []
      });
    });

    if (!pool.length && !hasCoreBooks) return '';

    var queryTerms = tokenizeQueryTerms(opts);
    var qKeys = Object.keys(queryTerms);
    var revMap = (TELC.state && TELC.state.vgmMapRevisit) || {};

    pool.forEach(function (item) {
      var hay = (item.label + ' ' + item.topic + ' ' + item.summary + ' ' + item.keyPoints.join(' ')).toLowerCase();
      var sc = item.isChapter ? 2.5 : 2.0;
      if (/B1|B2|C1/i.test(item.cefr)) sc += 1.5;
      if ((item.vgmCodes || []).some(function (c) { return revMap[String(c).padStart(3, '0')]; })) sc += 4.0;
      for (var i = 0; i < qKeys.length; i++) {
        var tk = qKeys[i];
        if (hay.indexOf(tk) !== -1) sc += queryTerms[tk];
      }
      item._score = sc;
    });

    pool.sort(function (a, b) { return b._score - a._score; });

    var lines = [];
    if (hasCoreBooks) {
      lines.push('- Linked Visual Books: "German Grammar Made Visual - 120 Visual Grammar Maps (Part 1: Maps 001-060; Part 2: Maps 061-120)". Cite exact Map numbers (001-120) when relevant.');
    }
    pool.slice(0, 14).forEach(function (it) {
      var kp = it.keyPoints.length ? (' | Rules: ' + it.keyPoints.slice(0, 3).join('; ')) : '';
      var ex = it.exampleTagged ? (' | Ex: ' + TELC.stripColorTags(it.exampleTagged)) : '';
      lines.push('- ' + it.label + ' [' + it.cefr + ' • ' + it.topic + ']: ' + it.summary + kp + ex);
    });

    var chTotal = Object.keys(bsUi.chapterDigests).length;
    return lines.length
      ? ('\nLINKED GOOGLE DRIVE & E-BOOK LIBRARY (' + pool.length + ' AI-indexed resources / ' + chTotal + ' book chapters in vault; top ' + Math.min(14, pool.length) + ' topic-matched for this task):\n' + lines.join('\n'))
      : '';
  }

  /* =====================================================================
     6. GITHUB SIDECAR SYNC (`book-digests/standfest-book-digests-v1.json`)
     ===================================================================== */
  function readIsolatedGithubAuth() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SYNC_CFG_KEY) : null;
      var saved = raw ? (JSON.parse(raw) || {}) : {};
      var sessTok = window.sessionStorage ? (window.sessionStorage.getItem(SYNC_SESSION_TOKEN_KEY) || '') : '';
      var token = String(saved.token || sessTok || '').trim();
      if (saved.owner && saved.repo && token) {
        return { owner: saved.owner.trim(), repo: saved.repo.trim(), branch: (saved.branch || 'main').trim(), token: token };
      }
    } catch (e) {}
    return null;
  }

  function syncBookDigestsViaGithub(manualToast) {
    if (bsUi.busySync) return;
    var auth = readIsolatedGithubAuth();
    if (!auth) {
      if (manualToast) TELC.showToast('Connect GitHub Cloud Sync First', 'Configure your repo & PAT in Settings → Cloud Sync to sync book digests across PC & Phone.', false);
      return;
    }
    bsUi.busySync = true;
    if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();

    var relPath = 'book-digests/standfest-book-digests-v1.json';
    var apiBase = 'https://api.github.com/repos/' + encodeURIComponent(auth.owner) + '/' + encodeURIComponent(auth.repo) + '/contents/' + relPath;
    var headers = {
      'Authorization': 'Bearer ' + auth.token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };

    var remoteSha = '';
    var pulledNew = 0;

    window.fetch(apiBase + '?ref=' + encodeURIComponent(auth.branch) + '&_t=' + Date.now(), { method: 'GET', headers: headers })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (meta) {
        if (!meta) return null;
        remoteSha = meta.sha || '';
        if (meta.content) {
          var bin = window.atob(String(meta.content).replace(/\s+/g, ''));
          var u8 = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          return JSON.parse(new TextDecoder().decode(u8));
        }
        if (meta.download_url) {
          return window.fetch(meta.download_url).then(function (rr) { return rr.json(); });
        }
        return null;
      })
      .then(function (remotePack) {
        var inc = (remotePack && Array.isArray(remotePack.digests)) ? remotePack.digests : [];
        var chain = Promise.resolve();
        inc.forEach(function (d) {
          if (!d || !d.id || !d.topic) return;
          var cur = bsUi.chapterDigests[d.id];
          if (!cur || (Number(d.updatedAt) || 0) > (Number(cur.updatedAt) || 0)) {
            pulledNew++;
            bsUi.chapterDigests[d.id] = d;
            chain = chain.then(function () { return idbBookPut('digests', d); });
          }
        });
        return chain;
      })
      .then(function () {
        var allList = Object.keys(bsUi.chapterDigests).map(function (k) { return bsUi.chapterDigests[k]; });
        allList.sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
        /* Cap sidecar pack at 450 chapter digests (~240 KB JSON — well under GitHub 1 MB Contents API limit) */
        var capped = allList.slice(0, 450);
        var pack = { format: 'standfest-book-digests-v1', updatedAt: Date.now(), count: capped.length, digests: capped };
        var utf8 = new TextEncoder().encode(JSON.stringify(pack));
        var parts = [], CH = 0x8000;
        for (var i = 0; i < utf8.length; i += CH) parts.push(String.fromCharCode.apply(null, utf8.subarray(i, i + CH)));
        var b64 = window.btoa(parts.join(''));

        var body = {
          message: 'Standfest Book & Chapter RAG Digest Sync (' + capped.length + ' chapters)',
          content: b64,
          branch: auth.branch
        };
        if (remoteSha) body.sha = remoteSha;

        return window.fetch(apiBase, {
          method: 'PUT',
          headers: Object.assign({ 'Content-Type': 'application/json' }, headers),
          body: JSON.stringify(body)
        }).then(function (pr) {
          if (!pr.ok) throw new Error('GitHub PUT HTTP ' + pr.status);
          return capped.length;
        });
      })
      .then(function (syncedTotal) {
        bsUi.busySync = false;
        var hm = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        bsUi.lastSyncMsg = hm + ' • +' + pulledNew + ' pulled • ' + syncedTotal + ' chapters synced ✓';
        saveBookUiPrefs();
        if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();
        if (manualToast) TELC.showToast('☁️ Book Chapter Digests Synced!', bsUi.lastSyncMsg, false);
      })
      .catch(function (err) {
        bsUi.busySync = false;
        if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();
        if (manualToast) TELC.showToast('Book Digest Sync Notice', (err && err.message) || String(err), false);
      });
  }

  /* =====================================================================
     7. INTERACTIVE IN-APP `.EPUB` & `MEGA-PDF` STUDIO RENDERERS
     ===================================================================== */
  var _activeChCache = { key: '', doc: null };

  function renderEpubStudioStage(file, modalUi) {
    var bk = bsUi.parsedBooksMem[file.id];
    if (!bk) {
      ensureEpubParsed(file).then(function (parsed) {
        var pin = ((TELC.state && TELC.state.bookReadingPins) || {})[file.id];
        bsUi.activeChIdx = pin && typeof pin.ch === 'number' ? Math.min(parsed.chapters.length - 1, Math.max(0, pin.ch)) : 0;
        loadAndPaintActiveChapter(file, bsUi.activeChIdx);
      }).catch(function (err) {
        modalUi.err = (err && err.message) || String(err);
        if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
      });
      return '<div class="py-14 text-center text-xs text-indigo-200 space-y-2">' +
        '<div class="text-sm font-extrabold animate-pulse">📖 Opening &amp; Extracting Native EPUB Chapters for "' + esc(file.cleanTitle || file.name) + '"…</div>' +
        '<div class="text-slate-400">100% in-browser ZIP Deflate + Strict-CSP Sanitizer (0 external CDN scripts).</div>' +
        (modalUi.err ? '<div class="text-rose-300 font-bold pt-2">⚠️ ' + esc(modalUi.err) + '</div>' : '') +
        '<div class="pt-2"><label class="ba !py-1.5 !px-3 cursor-pointer inline-flex items-center gap-1.5">💿 Or Select Local .epub File<input type="file" accept=".epub,application/epub+zip" data-bs40-attach-file="' + esc(file.id) + '" class="hidden" data-no-stt="1" /></label></div>' +
      '</div>';
    }

    var chList = bk.chapters || [];
    var chIdx = Math.max(0, Math.min(chList.length - 1, bsUi.activeChIdx || 0));
    var chMeta = chList[chIdx];
    var pinObj = ((TELC.state && TELC.state.bookReadingPins) || {})[file.id];
    var isPinned = Boolean(pinObj && pinObj.ch === chIdx);
    var indexedCnt = chList.filter(function (c) { return Boolean(bsUi.chapterDigests[c.key]); }).length;

    if (_activeChCache.key !== chMeta.key) {
      loadAndPaintActiveChapter(file, chIdx);
    }
    var chDoc = (_activeChCache.key === chMeta.key) ? _activeChCache.doc : null;
    var fontPx = FONT_SIZES_PX[bsUi.fontIdx] || 14.5;

    var parasHtml = !chDoc
      ? '<div class="py-10 text-center text-xs text-slate-400 animate-pulse">Loading chapter text…</div>'
      : (chDoc.paras || []).map(function (p, pi) {
          if (p.kind === 'h') {
            return '<h4 class="text-sm sm:text-base font-black text-indigo-950 pt-2">' + esc(p.text) + '</h4>';
          }
          var bodyHtml = bsUi.highlight5Col ? TELC.highlightDE(p.text) : esc(p.text);
          var voice = (pi % 2 === 0) ? 'Charon' : 'Kore';
          var vLbl = (pi % 2 === 0) ? 'Lukas' : 'Julia';
          return '<div class="sf-epub-para flex items-start justify-between gap-2.5">' +
            '<div class="leading-relaxed flex-1 min-w-0">' + bodyHtml + '</div>' +
            (p.text.length >= 12 && TELC.ttsBtn ? TELC.ttsBtn(p.text.slice(0, 360), vLbl, '!py-0.5 !px-2 !text-[10px] shrink-0', voice) : '') +
          '</div>';
        }).join('');

    var fullSeqText = chDoc
      ? (chDoc.paras || []).slice(0, 14).map(function (p) { return p.text; }).join('||')
      : '';

    return '<div class="space-y-2.5">' +
      /* EPUB Chapter Bar */
      '<div class="p-2.5 rounded-xl bg-slate-800/95 border border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">' +
        '<div class="flex flex-wrap items-center gap-1.5 min-w-0">' +
          '<span class="tg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">📖 EPUB (' + indexedCnt + '/' + chList.length + ' Ch AI-Indexed)</span>' +
          '<button type="button" data-act="bs40-epub-step" data-d="-1" class="bg !bg-slate-900 !text-white !border-slate-700 !py-1 !px-2" ' + (chIdx <= 0 ? 'disabled style="opacity:.4"' : '') + '>◀</button>' +
          '<select id="bs40-epub-ch-sel" class="sl !bg-slate-900 !text-white !border-slate-600 !py-1 !text-xs max-w-[235px]">' +
            chList.map(function (c, i) {
              var idxMark = bsUi.chapterDigests[c.key] ? ' ✓' : '';
              var pinMark = (pinObj && pinObj.ch === i) ? ' 📌' : '';
              return '<option value="' + i + '" ' + (i === chIdx ? 'selected' : '') + '>' + esc((i + 1) + '. ' + c.title + idxMark + pinMark) + '</option>';
            }).join('') +
          '</select>' +
          '<button type="button" data-act="bs40-epub-step" data-d="1" class="bg !bg-slate-900 !text-white !border-slate-700 !py-1 !px-2" ' + (chIdx >= chList.length - 1 ? 'disabled style="opacity:.4"' : '') + '>▶</button>' +
          '<button type="button" data-act="bs40-epub-pin" class="' + (isPinned ? 'ba' : 'bg !bg-slate-900 !text-amber-200 !border-slate-700') + ' !py-1 !px-2 !text-[11px]">📌 ' + (isPinned ? 'Bookmarked' : 'Bookmark') + '</button>' +
        '</div>' +
        '<div class="flex flex-wrap items-center gap-1.5">' +
          '<button type="button" data-act="bs40-tog-5col" class="' + (bsUi.highlight5Col ? 'bp' : 'bg !bg-slate-900 !text-slate-200 !border-slate-700') + ' !py-1 !px-2.5 !text-[11px]">🎨 5-Color: ' + (bsUi.highlight5Col ? 'ON' : 'OFF') + '</button>' +
          '<button type="button" data-act="bs40-font-cycle" class="bg !bg-slate-900 !text-white !border-slate-700 !py-1 !px-2 !text-[11px]" title="Cycle Reader Font Size">Aa+</button>' +
          (fullSeqText ? '<button type="button" data-act="studio-tts-seq" data-txts="' + esc(fullSeqText) + '" data-v="Charon" class="bg !bg-slate-900 !text-amber-300 !border-slate-700 !py-1 !px-2.5 !text-[11px]">🎧 Read Chapter</button>' : '') +
          '<button type="button" data-act="bs40-epub-anki" class="ba !py-1 !px-2.5 !text-[11px]">' + (bsUi.busyHarvestId === chMeta.key ? '⏳ Harvesting…' : '🃏 + Harvest Vocab to Anki') + '</button>' +
          '<button type="button" data-act="bs40-epub-teach" class="bp !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('gdrive-teach-ai') ? '⏳ Teaching…' : '👩‍🏫 Teach &amp; Drill Chapter') + '</button>' +
        '</div>' +
      '</div>' +

      /* Sanitized Paper-Tinted Chapter Reading Surface */
      '<div class="sf-epub-page max-h-[66vh] overflow-y-auto space-y-2.5" style="font-size:' + fontPx + 'px">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 text-xs">' +
          '<span class="font-extrabold uppercase tracking-wider text-indigo-700">' + esc(bk.title) + (bk.author ? (' &bull; ' + esc(bk.author)) : '') + '</span>' +
          '<span class="text-slate-500 font-semibold">Chapter ' + (chIdx + 1) + ' of ' + chList.length + ' &bull; ' + (chMeta.wordCount || 0) + ' words</span>' +
        '</div>' +
        parasHtml +
      '</div>' +
    '</div>';
  }

  function loadAndPaintActiveChapter(file, chIdx) {
    var bk = bsUi.parsedBooksMem[file.id];
    if (!bk || !bk.chapters[chIdx]) return;
    var chMeta = bk.chapters[chIdx];
    idbBookGet('chapters', chMeta.key).then(function (doc) {
      if (doc) {
        _activeChCache = { key: chMeta.key, doc: doc };
        if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
      }
    });
  }

  function renderMegaPdfStudioStage(file, modalUi) {
    var localLinked = Boolean(bsUi.localFileHandles[file.id]);
    var totalPages = bsUi.pdfPageCounts[file.id] || 0;
    var curPage = Math.max(1, Number(modalUi.page) || 1);
    var activeChunkIdx = Math.floor((curPage - 1) / PDF_CHUNK_PAGES);
    var totalChunks = totalPages ? Math.ceil(totalPages / PDF_CHUNK_PAGES) : 12;
    var indexedForBook = Object.keys(bsUi.chapterDigests).filter(function (k) {
      return k.indexOf(file.id + '::pdf_p') === 0;
    }).length;
    var autoOn = Boolean(bsUi.progressivePdfAuto[file.id]);

    /* Trigger Zero-RAM Canvas Render asynchronously if local file or Range stream is available */
    setTimeout(function () {
      if (localLinked || !file.isLocalOnly) {
        renderMegaPdfPageToCanvas(file, curPage);
      }
    }, 35);

    var chunkPills = [];
    var showStartChunk = Math.max(0, activeChunkIdx - 2);
    var showEndChunk = Math.min(totalChunks - 1, showStartChunk + 5);
    for (var c = showStartChunk; c <= showEndChunk; c++) {
      var p1 = c * PDF_CHUNK_PAGES + 1;
      var p2 = totalPages ? Math.min(totalPages, p1 + PDF_CHUNK_PAGES - 1) : (p1 + PDF_CHUNK_PAGES - 1);
      var ck = file.id + '::pdf_p' + String(p1).padStart(4, '0');
      var dg = bsUi.chapterDigests[ck];
      var isAct = (c === activeChunkIdx);
      chunkPills.push(
        '<button type="button" data-act="bs40-pdf-jump-chunk" data-pg="' + p1 + '" class="sf-pdf-chunk-pill ' + (dg ? 'is-indexed ' : '') + (isAct ? 'is-active' : '') + '">' +
          '<div class="text-left min-w-0">' +
            '<div class="font-extrabold truncate">Chunk ' + String(c + 1).padStart(2, '0') + ' (Pg ' + p1 + '–' + p2 + ')</div>' +
            '<div class="text-[10px] text-slate-400 truncate">' + esc(dg ? dg.topic : 'Tap to jump & slice') + '</div>' +
          '</div>' +
          '<span class="tg ' + (dg ? 'bg-emerald-600 text-white' : (bsUi.busyChunkKey === ck ? 'bg-amber-300 text-slate-950' : 'bg-slate-700 text-slate-200')) + '">' +
            (dg ? '✓ Indexed' : (bsUi.busyChunkKey === ck ? '⏳…' : 'Pg ' + p1)) +
          '</span>' +
        '</button>'
      );
    }

    return '<div class="space-y-2.5 text-xs">' +
      /* Mega-PDF Zero-RAM Protection & Slicer Control Bar */
      '<div class="p-3 rounded-xl bg-slate-800/95 border border-amber-400/40 space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<span class="tg bg-amber-400 text-slate-950">📚 MEGA-PDF CHUNK ENGINE (' + esc(fmtBytes(file.size)) + ')</span>' +
            '<span class="tg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">🛡️ Zero Full-File RAM Load (' + indexedForBook + ' Chunks Indexed)</span>' +
            (localLinked ? '<span class="tg bg-indigo-500/30 text-indigo-200">💿 Local File.slice Active</span>' : '') +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<label class="' + (localLinked ? 'bg !bg-slate-900 !text-emerald-300 !border-emerald-500/40' : 'ba') + ' !py-1 !px-2.5 !text-[11px] cursor-pointer inline-flex items-center gap-1">' +
              '<span>' + (localLinked ? '✓ Local 500MB Handle Linked' : '💿 Link Local 500MB PDF (0-RAM Slicer)') + '</span>' +
              '<input type="file" accept="application/pdf,.pdf" data-bs40-attach-file="' + esc(file.id) + '" class="hidden" data-no-stt="1" />' +
            '</label>' +
            '<button type="button" data-act="bs40-pdf-index-chunk" data-chunk="' + activeChunkIdx + '" class="bp !py-1 !px-2.5 !text-[11px]" ' + (bsUi.busyChunkKey ? 'disabled style="opacity:.5"' : '') + '>' +
              (bsUi.busyChunkKey ? '⏳ Slicing 15 Pages…' : ('⚡ AI-Index Pg ' + (activeChunkIdx * PDF_CHUNK_PAGES + 1) + '–' + ((activeChunkIdx + 1) * PDF_CHUNK_PAGES))) +
            '</button>' +
            '<button type="button" data-act="bs40-pdf-tog-auto" class="' + (autoOn ? 'bd !bg-emerald-700' : 'bg !bg-slate-900 !text-slate-200 !border-slate-700') + ' !py-1 !px-2.5 !text-[11px]" title="Progressively index all 15-page chunks on Wi-Fi / Local handle">' +
              (autoOn ? '⏸ Stop Progressive Index' : '🔄 Auto-Index All Chunks') +
            '</button>' +
            '<button type="button" data-act="bs40-dl-py-splitter" class="bg !bg-slate-900 !text-amber-200 !border-slate-700 !py-1 !px-2.5 !text-[11px]" title="Download split_mega_pdf_for_drive.py to split 500 MB textbooks into 5–12 MB chapter PDFs for Android Phone Drive streaming">🐍 Drive Splitter (.py)</button>' +
          '</div>' +
        '</div>' +
        '<div id="bs40-pdf-status" class="text-[11px] text-slate-300">' +
          (localLinked
            ? '💿 Reading byte-range slices directly from your local file handle (<18 MB RAM). Flip pages or index any 15-page chunk!'
            : '💡 Tip: Tap "💿 Link Local 500MB PDF" for instant 0-RAM page slicing on this device, OR run "🐍 Drive Splitter (.py)" once on PC so your Android phone streams 6 MB chapter PDFs from Google Drive!') +
        '</div>' +
        '<div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">' + chunkPills.join('') + '</div>' +
      '</div>' +

      /* Streamed Canvas Page Surface (with Drive Preview fallback when no local handle & CORS Range blocked) */
      '<div class="bg-slate-950 rounded-xl p-2 border border-slate-800 max-h-[64vh] overflow-auto flex flex-col items-center gap-2">' +
        '<canvas id="bs40-pdf-canvas" class="rounded-lg shadow-lg bg-white max-w-full"></canvas>' +
        (!localLinked && !file.isLocalOnly
          ? '<details class="w-full text-[11px] text-slate-400"><summary class="cursor-pointer py-1 text-center hover:text-white">📱 Open Google Drive Native Stream Preview (Fallback for >25 MB Drive Files)</summary>' +
              '<iframe src="https://drive.google.com/file/d/' + esc(file.id) + '/preview" class="gd-pdf-frame mt-1.5" title="' + esc(file.cleanTitle || file.name) + '"></iframe>' +
            '</details>'
          : '') +
      '</div>' +
    '</div>';
  }

  /* =====================================================================
     8. TEACH CHAPTER / HARVEST ANKI VOCAB / DOWNLOAD PYTHON SPLITTER
     ===================================================================== */
  function harvestActiveEpubChapterVocab(file) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    var bk = bsUi.parsedBooksMem[file.id];
    if (!bk) return;
    var chMeta = bk.chapters[bsUi.activeChIdx || 0];
    if (!chMeta || bsUi.busyHarvestId) return;

    bsUi.busyHarvestId = chMeta.key;
    if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();

    idbBookGet('chapters', chMeta.key).then(function (doc) {
      var textSample = ((doc && doc.paras) || []).map(function (p) { return p.text; }).join('\n').slice(0, 6200);
      var sys = 'Extract 6 high-value B1–C1 or technical Fachsprache German vocabulary items from this E-Book chapter for the learner\'s Visual Anki deck. Return ONLY valid JSON: {"words":[{"g":"m|f|n|p|x","sg":"German noun singular (without article) or verb/phrase","pl":"plural form","en":"concise English meaning","cefr":"B1|B2|C1","dom":"ebook","s1":"5-color tagged sentence from/adapted from the chapter using {m:..}{f:..}{n:..}{p:..}{y:..}","s1En":"English translation","s2":"second practical 5-color sentence","s2En":"English translation"}]}';
      TELC.callAI({
        taskId: 'voc-anki-ai',
        expectJson: true,
        maxTokens: 1800,
        system: sys,
        prompt: 'Book: "' + bk.title + '" — ' + chMeta.title + '\n\n' + textSample
      }, function (js, err) {
        bsUi.busyHarvestId = '';
        if (js && Array.isArray(js.words) && js.words.length && TELC.LexiconBus && TELC.LexiconBus.harvestWords) {
          var added = TELC.LexiconBus.harvestWords(js.words, '📖 ' + bk.title);
          TELC.showToast('🃏 +' + added + ' Chapter Words Added to Visual Anki!', 'Pushed into Visual Anki & Today\'s Words in Orbit.', false);
        } else {
          TELC.showToast('Vocab Harvest Notice', err || 'All key words from this chapter are already in your deck.', false);
        }
        if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
      });
    });
  }

  function teachActiveBookChapterOrChunk(file, pageNum, onTeachReady) {
    if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
    if (TELC.isBusy('gdrive-teach-ai')) return;

    var getSourcePromise = file.isEpub
      ? ensureEpubParsed(file).then(function (bk) {
          var chMeta = bk.chapters[bsUi.activeChIdx || 0];
          return idbBookGet('chapters', chMeta.key).then(function (doc) {
            var txt = ((doc && doc.paras) || []).map(function (p) { return p.text; }).join('\n').slice(0, 7500);
            return { label: bk.title + ' — ' + chMeta.title, text: txt, mediaParts: null };
          });
        })
      : extractPdfWindowPayload(file, Math.max(1, pageNum - 1), pageNum + 2).then(function (win) {
          return {
            label: (file.cleanTitle || file.name) + ' (Pg ' + win.startPage + '–' + win.endPage + ')',
            text: win.combinedText.slice(0, 7500),
            mediaParts: win.mediaParts
          };
        });

    getSourcePromise.then(function (src) {
      var sys = 'You are an encouraging DaF, telc B1-C1 & Engineering/VDE Teacher. Teach the core grammar structures, idioms, and vocabulary from this book chapter using 3–4 modular `ruleBoxes` (1 sub-rule + 1 paired 5-color German example per box) and build 6 interactive drills from it. Return ONLY valid JSON: {"coachNote":"1-line 5-second exam/reading takeaway","ruleBoxes":[{"badge":"BOX 1","lvl":"B1-B2","title":"rule or structure title with **bold** signal","rule":"1-line clear explanation","formula":"slot/case pattern","exampleDe":"5-color German sentence using {m:..}{f:..}{n:..}{p:..}{y:..}","exampleEn":"English meaning"}],"drills":[{"cat":"Grammar","cue":"short hint","q":"German cloze with ___","accepted":["exact answer"],"tagged":"full 5-color solved sentence","why":"1-line rule"}]}';

      TELC.callAI({
        taskId: 'gdrive-teach-ai',
        expectJson: true,
        maxTokens: 2200,
        mediaParts: src.mediaParts && src.mediaParts.length ? src.mediaParts : null,
        system: sys,
        prompt: 'Source: ' + src.label + '\n\n' + (src.text || 'Teach from attached page snapshots.')
      }, function (js, err) {
        if (!js || typeof js !== 'object' || err) {
          TELC.showToast('Book Teacher Notice', err || 'Could not generate chapter breakdown.', false);
          return;
        }
        onTeachReady(src.label, js);
      });
    }).catch(function (e) {
      TELC.showToast('Book Reader Notice', (e && e.message) || String(e), false);
    });
  }

  function downloadCompanionPythonSplitter() {
    var pyLines = [
      '#!/usr/bin/env python3',
      '# Standfest Companion 500 MB Mega-PDF Chapter Splitter & Scan Compressor.',
      'import argparse, json, re, subprocess, sys',
      'from pathlib import Path',
      '',
      'def clean_slug(s):',
      '    return re.sub(r"[^A-Za-z0-9ÄÖÜäöüß_-]+", "_", str(s or "").strip()).strip("_")[:54] or "Section"',
      '',
      'def main():',
      '    ap = argparse.ArgumentParser(description="Split 100-500MB+ PDFs into 5-12MB Drive-ready chapter PDFs.")',
      '    ap.add_argument("pdf", help="Path to your large .pdf textbook")',
      '    ap.add_argument("--chunk-pages", type=int, default=15, help="Pages per chunk if no ToC bookmarks exist (default: 15)")',
      '    ap.add_argument("--compress-dpi", type=int, default=0, help="Optional: rasterize/compress heavy 600-DPI scans to e.g. 160 DPI (requires PyMuPDF)")',
      '    ap.add_argument("--install-deps", action="store_true", help="Auto-install pypdf / pymupdf via pip")',
      '    args = ap.parse_args()',
      '    if args.install_deps:',
      '        subprocess.call([sys.executable, "-m", "pip", "install", "--upgrade", "pymupdf", "pypdf"])',
      '    src = Path(args.pdf).expanduser().resolve()',
      '    out_dir = src.parent / (src.stem + "_Drive_Chapters")',
      '    out_dir.mkdir(parents=True, exist_ok=True)',
      '    try:',
      '        import fitz',
      '        doc = fitz.open(str(src))',
      '        n = doc.page_count',
      '        toc = [t for t in (doc.get_toc() or []) if t[0] <= 2 and 1 <= t[2] <= n]',
      '        ranges = []',
      '        if len(toc) >= 3:',
      '            for i, (_, title, p1) in enumerate(toc):',
      '                p2 = (toc[i+1][2] - 1) if i + 1 < len(toc) else n',
      '                if p2 >= p1:',
      '                    for sub_s in range(p1, p2 + 1, 25):',
      '                        ranges.append((sub_s, min(p2, sub_s + 24), title))',
      '        if not ranges:',
      '            ranges = [(p, min(n, p + args.chunk_pages - 1), f"Part_{(p-1)//args.chunk_pages+1:02d}") for p in range(1, n + 1, args.chunk_pages)]',
      '        for idx, (p1, p2, title) in enumerate(ranges, 1):',
      '            fn = f"{clean_slug(src.stem)}__Ch{idx:02d}_p{p1:03d}-{p2:03d}_{clean_slug(title)}.pdf"',
      '            sub = fitz.open()',
      '            if args.compress_dpi >= 96:',
      '                for pg in range(p1 - 1, p2):',
      '                    pix = doc[pg].get_pixmap(dpi=args.compress_dpi)',
      '                    img_bytes = pix.tobytes("jpeg", jpg_quality=76)',
      '                    rect = doc[pg].rect',
      '                    npg = sub.new_page(width=rect.width, height=rect.height)',
      '                    npg.insert_image(rect, stream=img_bytes)',
      '            else:',
      '                sub.insert_pdf(doc, from_page=p1 - 1, to_page=p2 - 1)',
      '            sub.save(str(out_dir / fn), garbage=4, deflate=True)',
      '            sub.close()',
      '            print(f"  [OK] {fn} ({(out_dir / fn).stat().st_size / (1024*1024):.1f} MB)")',
      '        print(f"Done! Upload {out_dir} to your Google Drive Study Folder.")',
      '        return',
      '    except ImportError:',
      '        pass',
      '    from pypdf import PdfReader, PdfWriter',
      '    rd = PdfReader(str(src))',
      '    n = len(rd.pages)',
      '    for idx, p1 in enumerate(range(1, n + 1, args.chunk_pages), 1):',
      '        p2 = min(n, p1 + args.chunk_pages - 1)',
      '        fn = f"{clean_slug(src.stem)}__Ch{idx:02d}_p{p1:03d}-{p2:03d}.pdf"',
      '        wr = PdfWriter()',
      '        for pg in range(p1 - 1, p2): wr.add_page(rd.pages[pg])',
      '        with (out_dir / fn).open("wb") as fh: wr.write(fh)',
      '        print(f"  [OK] {fn} ({(out_dir / fn).stat().st_size / (1024*1024):.1f} MB)")',
      '    print(f"Done! Upload {out_dir} to your Google Drive Study Folder.")',
      '',
      'if __name__ == "__main__":',
      '    main()',
      ''
    ];
    var blob = new Blob([pyLines.join('\n')], { type: 'text/x-python;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'split_mega_pdf_for_drive.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    TELC.showToast('🐍 Downloaded split_mega_pdf_for_drive.py', 'Run: python split_mega_pdf_for_drive.py "Your500MB.pdf" --install-deps', false);
  }

  /* Open any local .epub or 500 MB .pdf directly (even before uploading to Drive!) */
  function openStandaloneLocalBookFile(rawFile) {
    if (!rawFile) return;
    var nm = String(rawFile.name || 'Book');
    var isEpub = /\.epub$/i.test(nm) || /epub/i.test(rawFile.type || '');
    var isPdf = !isEpub && (/\.pdf$/i.test(nm) || /pdf/i.test(rawFile.type || ''));
    if (!isEpub && !isPdf) {
      TELC.showToast('Select .EPUB or .PDF', 'Choose an .epub e-book or a .pdf textbook file.', false);
      return;
    }
    var fid = 'local_' + nm.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 36) + '_' + rawFile.size;
    bsUi.localFileHandles[fid] = rawFile;
    var isMega = isPdf && rawFile.size > MEGA_PDF_THRESHOLD_BYTES;

    var desc = {
      id: fid,
      name: nm,
      cleanTitle: nm.replace(/\.(epub|pdf)$/i, ''),
      size: rawFile.size,
      mimeType: isEpub ? 'application/epub+zip' : 'application/pdf',
      isEpub: isEpub,
      isPdf: isPdf,
      isMegaPdf: isMega,
      role: isEpub ? 'epub_book' : (isMega ? 'mega_pdf' : 'extra'),
      isLocalOnly: true
    };
    bsUi.localBooks = [desc].concat(bsUi.localBooks.filter(function (x) { return x.id !== fid; }));

    idbBookPut('books', {
      id: fid, name: nm, title: desc.cleanTitle, size: rawFile.size,
      mimeType: desc.mimeType, isEpub: isEpub, isPdf: isPdf, isMegaPdf: isMega, isLocalOnly: true, ts: Date.now()
    });

    if (isEpub) {
      ensureEpubParsed(desc, rawFile).then(function () {
        if (TELC.DriveSync && TELC.DriveSync.openVisual) {
          TELC.DriveSync.openVisual({ fileId: fid, title: desc.cleanTitle });
        }
        indexEpubChaptersBatch(desc, 3, function () {
          if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();
        });
      }).catch(function (e) {
        TELC.showToast('EPUB Parse Notice', (e && e.message) || String(e), false);
      });
    } else if (TELC.DriveSync && TELC.DriveSync.openVisual) {
      TELC.DriveSync.openVisual({ fileId: fid, title: desc.cleanTitle, page: 1 });
    }
  }

  /* =====================================================================
     9. REGISTER ACTIONS, EVENTS & EXPORT `TELC.BookStudio` API
     ===================================================================== */
  TELC.BookStudio = {
    MEGA_PDF_THRESHOLD_BYTES: MEGA_PDF_THRESHOLD_BYTES,
    PDF_CHUNK_PAGES: PDF_CHUNK_PAGES,
    ui: bsUi,
    getLocalBooks: function () { return bsUi.localBooks.slice(); },
    getChapterDigestCount: function () { return Object.keys(bsUi.chapterDigests).length; },
    getChapterDigestsMap: function () { return bsUi.chapterDigests; },
    hasUnindexedEpubChapters: function (file) {
      if (!file || !file.isEpub) return false;
      var bk = bsUi.parsedBooksMem[file.id];
      if (!bk || !Array.isArray(bk.chapters)) return true;
      return bk.chapters.some(function (ch) { return !bsUi.chapterDigests[ch.key]; });
    },
    indexEpubBatch: indexEpubChaptersBatch,
    indexMegaPdfChunk: indexMegaPdfChunkWindow,
    renderEpubStage: renderEpubStudioStage,
    renderMegaPdfStage: renderMegaPdfStudioStage,
    teachActiveBook: teachActiveBookChapterOrChunk,
    buildRankedPromptContext: buildRankedPromptContext,
    syncGithubDigests: syncBookDigestsViaGithub,
    attachLocalHandle: function (fileId, rawFile) {
      if (!fileId || !rawFile) return;
      bsUi.localFileHandles[fileId] = rawFile;
      delete bsUi.pdfDocByFileId[fileId];
      if (/\.epub$/i.test(rawFile.name)) {
        ensureEpubParsed({ id: fileId, cleanTitle: rawFile.name }, rawFile).then(function () {
          if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
        });
      } else {
        TELC.showToast('💿 Linked Zero-RAM Local PDF Handle', rawFile.name + ' (' + fmtBytes(rawFile.size) + ') ready for instant byte-slice streaming!', false);
        if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
      }
    }
  };

  TELC.registerActions({
    'bs40-epub-step': function (el) {
      var fid = TELC.DriveSync && TELC.DriveSync.ui && TELC.DriveSync.ui.fileId;
      var bk = fid && bsUi.parsedBooksMem[fid];
      if (!bk) return;
      var d = Number(el.getAttribute('data-d')) || 1;
      bsUi.activeChIdx = Math.max(0, Math.min(bk.chapters.length - 1, (bsUi.activeChIdx || 0) + d));
      var files = (TELC.DriveSync && TELC.DriveSync.getFiles) ? TELC.DriveSync.getFiles() : [];
      var f = files.filter(function (x) { return x.id === fid; })[0];
      if (f) loadAndPaintActiveChapter(f, bsUi.activeChIdx);
    },
    'bs40-epub-pin': function () {
      var fid = TELC.DriveSync && TELC.DriveSync.ui && TELC.DriveSync.ui.fileId;
      if (!fid || !TELC.state) return;
      TELC.state.bookReadingPins = TELC.state.bookReadingPins || {};
      TELC.state.bookReadingPins[fid] = { ch: bsUi.activeChIdx || 0, updatedAt: Date.now() };
      TELC.saveState(true);
      TELC.showToast('📌 Chapter Bookmarked', 'Reading position saved across sessions & devices.', false);
      if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
    },
    'bs40-tog-5col': function () {
      bsUi.highlight5Col = !bsUi.highlight5Col;
      saveBookUiPrefs();
      if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
    },
    'bs40-font-cycle': function () {
      bsUi.fontIdx = ((bsUi.fontIdx || 0) + 1) % FONT_SIZES_PX.length;
      saveBookUiPrefs();
      if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
    },
    'bs40-epub-anki': function () {
      var fid = TELC.DriveSync && TELC.DriveSync.ui && TELC.DriveSync.ui.fileId;
      var files = (TELC.DriveSync && TELC.DriveSync.getFiles) ? TELC.DriveSync.getFiles() : [];
      var f = files.filter(function (x) { return x.id === fid; })[0];
      if (f) harvestActiveEpubChapterVocab(f);
    },
    'bs40-epub-teach': function () {
      if (TELC.DriveSync && typeof TELC.DriveSync.teachCurrentVisual === 'function') {
        TELC.DriveSync.teachCurrentVisual();
      }
    },
    'bs40-pdf-jump-chunk': function (el) {
      var pg = Math.max(1, Number(el.getAttribute('data-pg')) || 1);
      if (TELC.DriveSync && TELC.DriveSync.ui) {
        TELC.DriveSync.ui.page = pg;
        TELC.DriveSync.renderModalDom();
      }
    },
    'bs40-pdf-index-chunk': function (el) {
      var fid = TELC.DriveSync && TELC.DriveSync.ui && TELC.DriveSync.ui.fileId;
      var files = (TELC.DriveSync && TELC.DriveSync.getFiles) ? TELC.DriveSync.getFiles() : [];
      var f = files.filter(function (x) { return x.id === fid; })[0];
      var cIdx = Number(el.getAttribute('data-chunk')) || 0;
      if (f) indexMegaPdfChunkWindow(f, cIdx, false);
    },
    'bs40-pdf-tog-auto': function () {
      var fid = TELC.DriveSync && TELC.DriveSync.ui && TELC.DriveSync.ui.fileId;
      var files = (TELC.DriveSync && TELC.DriveSync.getFiles) ? TELC.DriveSync.getFiles() : [];
      var f = files.filter(function (x) { return x.id === fid; })[0];
      if (!f) return;
      var nextOn = !bsUi.progressivePdfAuto[fid];
      bsUi.progressivePdfAuto[fid] = nextOn;
      if (TELC.DriveSync && TELC.DriveSync.renderModalDom) TELC.DriveSync.renderModalDom();
      if (nextOn) {
        var curPg = (TELC.DriveSync && TELC.DriveSync.ui && TELC.DriveSync.ui.page) || 1;
        indexMegaPdfChunkWindow(f, Math.floor((curPg - 1) / PDF_CHUNK_PAGES), true);
      }
    },
    'bs40-dl-py-splitter': function () {
      downloadCompanionPythonSplitter();
    },
    'bs40-sync-digests-gh': function () {
      syncBookDigestsViaGithub(true);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'bs40-epub-ch-sel') {
      var fid = TELC.DriveSync && TELC.DriveSync.ui && TELC.DriveSync.ui.fileId;
      bsUi.activeChIdx = Number(t.value) || 0;
      var files = (TELC.DriveSync && TELC.DriveSync.getFiles) ? TELC.DriveSync.getFiles() : [];
      var f = files.filter(function (x) { return x.id === fid; })[0];
      if (f) loadAndPaintActiveChapter(f, bsUi.activeChIdx);
    } else if (t.hasAttribute('data-bs40-attach-file') && t.files && t.files[0]) {
      TELC.BookStudio.attachLocalHandle(t.getAttribute('data-bs40-attach-file'), t.files[0]);
      t.value = '';
    } else if (t.hasAttribute('data-bs40-open-local') && t.files && t.files[0]) {
      openStandaloneLocalBookFile(t.files[0]);
      t.value = '';
    }
  });
})();
