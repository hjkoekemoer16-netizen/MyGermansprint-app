(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    /* __V235_MP3_STUDY_AND_BUILDERS_MOBILE__ */
    var esc = TELC.kit.esc, DE = TELC.DrillEngine;
    var v235VgmUi = { gridOpen: false };
    function isPhoneVgm() {
      return Boolean((TELC.device && TELC.device.mode === 'phone') || document.documentElement.getAttribute('data-device') === 'phone');
    }

    TELC.registerDefaults({
      vgmModuleFilter: 'All',
      vgmCefrFilter: 'All',
      vgmStatusFilter: 'all',
      vgmQuery: '',
      vgmActiveMap: '073',
      vgmMode: 'see',
      vgmMapMastered: {},
      vgmMapRevisit: {},
      vgmWorkbookAnswers: {},
      vgmWorkbookScores: {},
      vgmQuizPicked: {},
      vgmAiReDrillItems: null,
      vgmAiReDrillAnswers: {},
      drivePagePins: {},
      driveDigestMap: {}
    });

    var MOD_NAMES = {
      '01': 'M01 Foundations (001–012)',
      '02': 'M02 Articles, Gender & Nouns (013–024)',
      '03': 'M03 The Four Cases (025–036)',
      '04': 'M04 Pronouns & Possessives (037–048)',
      '05': 'M05 Verbs & Conjugation (049–060)',
      '06': 'M06 German Tenses (061–072)',
      '07': 'M07 Sentence Structure & Word Order (073–084)',
      '08': 'M08 Adjectives, Adverbs & Comp. (085–096)',
      '09': 'M09 Prepositions & Connectors (097–108)',
      '10': 'M10 Everyday Grammar & Mistakes (109–120)'
    };

    var WORKBOOK_SAMPLE = [
      { id:'wb01', cat:'fill', meta:'M01 Fill • Map 005', cue:'sein / haben', map:'005', q:'Ich ___ heute sehr müde. (sein)', accepted:['bin'], tagged:'Ich {y:bin} heute sehr müde.', why:'ich form of sein is bin.' },
      { id:'wb02', cat:'choose', meta:'M01 Choose • Map 010', cue:'nicht / kein', map:'010', q:'Ich habe ___ Auto. (nicht / kein)', accepted:['kein'], tagged:'Ich habe {y:kein} Auto.', why:'ein/no-article noun takes kein.' },
      { id:'wb03', cat:'correct', meta:'M01 Correct • Map 012', cue:'es gibt + Akk', map:'012', q:'Fix: Gibt es hier ein Supermarkt?', accepted:['Gibt es hier einen Supermarkt?','Gibt es hier einen Supermarkt'], tagged:'Gibt es hier {ym:einen Supermarkt}?', why:'es gibt takes Akkusativ masc -> einen.' },
      { id:'wb04', cat:'fill', meta:'M02 Fill • Map 015', cue:'der / die / das', map:'015', q:'___ Zeitung (article)', accepted:['die'], tagged:'{f:die Zeitung}', why:'-ung endings are always feminine.' },
      { id:'wb05', cat:'transform', meta:'M02 Transform • Map 019', cue:'Plural', map:'019', q:'Plural with article: das Buch → ___', accepted:['die Bücher'], tagged:'{p:die} {yp:Bücher}', why:'Group -er + umlaut: die Bücher.' },
      { id:'wb06', cat:'correct', meta:'M02 Correct • Map 022', cue:'n-Declension', map:'022', q:'Fix: Ich kenne den Student.', accepted:['Ich kenne den Studenten.','Ich kenne den Studenten'], tagged:'Ich kenne {ym:den Studenten}.', why:'Weak masc nouns add -en outside NOM sg.' },
      { id:'wb07', cat:'fill', meta:'M03 Fill • Map 032', cue:'Dative verb', map:'032', q:'Das Buch gehört ___ Lehrerin. (die)', accepted:['der'], tagged:'Das Buch gehört {yf:der} Lehrerin.', why:'gehören takes dative; fem -> der.' },
      { id:'wb08', cat:'transform', meta:'M03 Transform • Map 031', cue:'Pronoun order', map:'031', q:'Replace "den Ball": Ich gebe dem Kind den Ball. → Ich gebe ___ .', accepted:['ihn dem Kind','Ich gebe ihn dem Kind.','Ich gebe ihn dem Kind'], tagged:'Ich gebe {ym:ihn} {yn:dem Kind}.', why:'Pronoun always comes before noun.' },
      { id:'wb09', cat:'correct', meta:'M03 Correct • Map 030', cue:'Dative plural -n', map:'030', q:'Fix: Ich spiele mit den Kinder.', accepted:['Ich spiele mit den Kindern.','Ich spiele mit den Kindern'], tagged:'Ich spiele mit {yp:den Kindern}.', why:'Dative plural adds -n to the noun.' },
      { id:'wb10', cat:'fill', meta:'M04 Fill • Map 045', cue:'Dative reflexive', map:'045', q:'Ich putze ___ die Zähne.', accepted:['mir'], tagged:'Ich putze {y:mir} {p:die Zähne}.', why:'Second Akk object (die Zähne) -> dative mir.' },
      { id:'wb11', cat:'fill', meta:'M05 Fill • Map 051', cue:'Stem change', map:'051', q:'Er ___ jeden Tag mit dem Rad. (fahren)', accepted:['fährt'], tagged:'Er {y:fährt} jeden Tag mit dem Rad.', why:'a->ä stem change in er form.' },
      { id:'wb12', cat:'correct', meta:'M05 Correct • Map 055', cue:'müssen vs dürfen', map:'055', q:'Fix ("You must not smoke"): Hier musst du nicht rauchen.', accepted:['Hier darfst du nicht rauchen.','Hier darfst du nicht rauchen'], tagged:'Hier {y:darfst du nicht} rauchen.', why:'Forbidden = nicht dürfen.' },
      { id:'wb13', cat:'fill', meta:'M06 Fill • Map 066', cue:'haben / sein', map:'066', q:'Ich ___ nach Berlin gefahren.', accepted:['bin'], tagged:'Ich {y:bin} nach Berlin {y:gefahren}.', why:'Movement A->B takes sein.' },
      { id:'wb14', cat:'fill', meta:'M06 Fill • Map 065', cue:'Partizip II', map:'065', q:'Partizip II of anrufen → ___', accepted:['angerufen'], tagged:'{y:angerufen}', why:'Separable verb puts ge- inside.' },
      { id:'wb15', cat:'transform', meta:'M07 Transform • Map 079', cue:'Front subclause', map:'079', q:'Start with Weil: Ich gehe ins Bett. Ich bin müde.', accepted:['Weil ich müde bin, gehe ich ins Bett.','Weil ich müde bin, gehe ich ins Bett'], tagged:'{y:Weil} ich müde {y:bin, gehe} ich ins Bett.', why:'Verb, verb across the comma.' },
      { id:'wb16', cat:'fill', meta:'M07 Fill • Map 082', cue:'Relative pronoun', map:'082', q:'Das sind die Kinder, mit ___ ich spiele.', accepted:['denen'], tagged:'Das sind die Kinder, mit {yp:denen} ich spiele.', why:'Dative plural relative -> denen.' },
      { id:'wb17', cat:'fill', meta:'M08 Fill • Map 087', cue:'Adj ending', map:'087', q:'Ich sehe den neu___ Film.', accepted:['en'], tagged:'Ich sehe {ym:den neuen} Film.', why:'Akk masc after den -> -en.' },
      { id:'wb18', cat:'fill', meta:'M09 Fill • Map 099', cue:'Two-way prep', map:'099', q:'Ich lege das Buch auf ___ Tisch. (Wohin?)', accepted:['den'], tagged:'Ich lege das Buch auf {ym:den} Tisch.', why:'Wohin? movement -> Akk masc den.' },
      { id:'wb19', cat:'choose', meta:'M09 Choose • Map 106', cue:'Als / Wenn / Wann', map:'106', q:'___ ich ein Kind war, wohnten wir in Graz.', accepted:['Als','als'], tagged:'{y:Als} ich ein Kind war...', why:'Single past period -> Als.' },
      { id:'wb20', cat:'correct', meta:'M10 Correct • Map 119', cue:'False friend', map:'119', q:'Fix: Ich bekomme müde.', accepted:['Ich werde müde.','Ich werde müde'], tagged:'Ich {y:werde} müde.', why:'to become = werden; bekommen = receive.' }
    ];

    function loadMaps() {
      return TELC.loadPack('visual-maps-120', function (raw) {
        return raw.split('\n').map(function (l) {
          var t = l.trim(); if (!t) return null;
          var p = t.split('|');
          if (p.length < 13) return null;
          var mq = p[12].split('~');
          return {
            code: p[0], mod: p[1], cefr: p[2], title: p[3],
            when: p[4], rule: p[5], how: p[6], patterns: p[7],
            watch: p[8], mistake: p[9], example: p[10], recap: p[11],
            quizQ: mq[0] || '', quizOpts: (mq[1] || '').split(','), quizAns: Number(mq[2] || 0), quizWhy: mq[3] || ''
          };
        }).filter(Boolean);
      });
    }

    function inferMapCodes(corr) {
      var text = ((corr.category || '') + ' ' + (corr.original || '') + ' ' + (corr.correctedPlain || '') + ' ' + (corr.explanation || '')).toLowerCase();
      var codes = [];
      var add = function (c) { if (codes.indexOf(c) === -1) codes.push(c); };
      if (/word order|pos(ition)?\s*2|inversion/.test(text)) { add('073'); add('074'); }
      if (/weil|dass|wenn|obwohl|subord|end/.test(text)) { add('078'); add('105'); }
      if (/verb,\s*verb|front clause/.test(text)) add('079');
      if (/ob |whether|indirect/.test(text)) add('080');
      if (/relativ|denen|dessen|deren/.test(text)) add('082');
      if (/deshalb|trotzdem|außerdem/.test(text)) add('107');
      if (/aber|denn|sondern|position 0/.test(text)) add('077');
      if (/akk|accusative|einen|keinen|den /.test(text)) { add('027'); add('028'); }
      if (/dat|dative|helfen|danken|gehören|gefallen|plural\s*-n|söhnen|kindern/.test(text)) { add('029'); add('030'); add('032'); }
      if (/genitiv|trotz|wegen|während/.test(text)) { add('033'); add('102'); }
      if (/reflexiv|mich |mir |dir |sich /.test(text)) { add('044'); add('045'); }
      if (/separab|anruf|aufsteh|einkauf|prefix/.test(text)) { add('057'); add('065'); }
      if (/inseparab|ver-|be-|er-|ge-/.test(text)) { add('058'); add('065'); }
      if (/perfekt|partizip|haben.*sein|bin .*ge/.test(text)) { add('062'); add('066'); }
      if (/präteritum|war |hatte |konnte |musste /.test(text)) add('067');
      if (/adjective|ending|-en |-es |-er /.test(text)) { add('087'); add('088'); add('090'); }
      if (/preposition|mit |für |ohne |auf |in |wo\?|wohin\?/.test(text)) { add('097'); add('098'); add('099'); }
      if (/bekomm|werde|false friend/.test(text)) add('119');
      if (/modal|müssen|dürfen|können/.test(text)) { add('053'); add('055'); }
      if (/stem|fährst|fährt|liest|nimmt|spricht/.test(text)) add('051');
      if (!codes.length) add('120');
      return codes.slice(0, 3);
    }

    function relatedStudySub(modCode) {
      if (modCode === '05' || modCode === '06') return ['verbs', '🔥 Verb Mastery'];
      if (modCode === '07') return ['sentbuilder', '🧱 Sentence Builder'];
      if (modCode === '09') return ['lessons', '🧩 SB Signal Lessons'];
      return ['grammar', '⚡ Daily AI Grammar'];
    }

    /* Hook TELC.logCorrections to tag mapCodes & auto-flag revisit maps */
    var origLog = TELC.logCorrections;
    TELC.logCorrections = function (source, list) {
      var captured = origLog(source, list);
      var rev = TELC.state.vgmMapRevisit = TELC.state.vgmMapRevisit || {};
      var changed = false;
      (captured || []).forEach(function (c) {
        if (!Array.isArray(c.mapCodes) || !c.mapCodes.length) {
          c.mapCodes = inferMapCodes(c);
          changed = true;
        }
        c.mapCodes.forEach(function (mc) {
          if (!rev[mc]) { rev[mc] = true; changed = true; }
        });
      });
      if (changed) TELC.saveState();
      return captured;
    };

    /* Hook TELC.renderGradeBox to inject clickable Map xxx chips */
    var origRenderGradeBox = TELC.renderGradeBox;
    TELC.renderGradeBox = function (res, captured) {
      var html = origRenderGradeBox(res, captured);
      var allCodes = [];
      (captured || []).forEach(function (c) {
        (c.mapCodes || inferMapCodes(c)).forEach(function (mc) {
          if (allCodes.indexOf(mc) === -1) allCodes.push(mc);
        });
      });
      if (!allCodes.length) return html;
      var strip = '<div class="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-indigo-200/70">' +
        '<span class="text-[11px] font-extrabold text-indigo-900">Reinforce Visual Maps:</span>' +
        allCodes.slice(0, 6).map(function (mc) {
          return '<button type="button" data-act="vgm-open-map" data-code="' + mc + '" class="px-2 py-0.5 rounded-lg bg-white border border-indigo-300 hover:bg-indigo-100 text-[11px] font-extrabold text-indigo-800">📘 Map ' + mc + '</button>';
        }).join('') +
        '</div>';
      var endIdx = html.lastIndexOf('</div>');
      return endIdx !== -1 ? (html.slice(0, endIdx) + strip + html.slice(endIdx)) : (html + strip);
    };

    /* Hook Cloud Sync Smart Merge to preserve vgm mastery/revisit/scores */
    if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
      var origMerge = TELC.sync.smartMergeStates;
      TELC.sync.smartMergeStates = function (local, remote) {
        var merged = origMerge(local, remote);
        ['vgmMapMastered', 'vgmMapRevisit'].forEach(function (k) {
          var m = {};
          var lm = (local && local[k]) || {}, rm = (remote && remote[k]) || {};
          Object.keys(rm).forEach(function (id) { if (rm[id]) m[id] = true; });
          Object.keys(lm).forEach(function (id) { if (lm[id]) m[id] = true; });
          merged[k] = m;
        });
        var sc = Object.assign({}, (remote && remote.vgmWorkbookScores) || {});
        var ls = (local && local.vgmWorkbookScores) || {};
        Object.keys(ls).forEach(function (k) { sc[k] = Math.max(Number(sc[k]) || 0, Number(ls[k]) || 0); });
        merged.vgmWorkbookScores = sc;
        /* Additive per-file union merge for AI-Indexed Drive Digests & Pinned Pages */
        var lDig = (local && local.driveDigestMap) || {}, rDig = (remote && remote.driveDigestMap) || {};
        var mDig = (TELC.DriveSync && TELC.DriveSync.mergeTwoDigestMaps)
          ? TELC.DriveSync.mergeTwoDigestMaps(rDig, lDig)
          : Object.assign({}, rDig, lDig);
        merged.driveDigestMap = mDig;
        if (TELC.DriveSync && TELC.DriveSync.persistDigestVault && Object.keys(mDig).length) {
          TELC.DriveSync.persistDigestVault(mDig);
        }
        merged.drivePagePins = Object.assign({}, (remote && remote.drivePagePins) || {}, (local && local.drivePagePins) || {});
        return merged;
      };
    }

    /* __V228_MP5_SB_VGM__ */
    if (TELC.StudySource) {
      TELC.StudySource.restoreHandlers.vgm = function (slot) {
        if (slot && Array.isArray(slot.payload)) {
          TELC.state.vgmAiReDrillItems = JSON.parse(JSON.stringify(slot.payload));
          TELC.state.vgmMode = 'redrill';
          delete TELC.aiOutputs.grades.vgm_redrill; delete TELC.aiOutputs.cells.vgm_redrill;
        }
      };
    }
    /* __V231_MP2_DRIVE_WATCHER_LIGHTBOX__ */
    /* __V2425_AUTO_BATCH_DRIVE_INDEXER_AND_DURABLE_VAULT__ */
    TELC.registerDefaults({
      driveDigestMap: {},
      drivePagePins: {},
      driveAutoIndex: true
    });

    (function initGoogleDriveVisualSync() {
      var CAT_LS_KEY = 'telc_gdrive_catalog_v231';
      var DIGEST_VAULT_KEY = 'telc_gdrive_digests_v242';
      var SIX_HOURS_MS = 6 * 3600 * 1000;

      /* Roadmap M1..M16 -> Canonical 120 Visual Grammar Map Code */
      var ROADMAP_TO_VGM = {
        '1':'005', '2':'051', '3':'057', '4':'073', '5':'027', '6':'099', '7':'041', '8':'066',
        '9':'067', '10':'087', '11':'093', '12':'078', '13':'044', '14':'083', '15':'071', '16':'082'
      };

      var ui = {
        open: false, fileId: '', page: 1, zoom: 100, viewMode: 'auto',
        mapCode: '', roadmapNum: '', title: '', sub: '',
        blobUrl: '', blobMime: '', loadingId: '', err: '', cachedIds: {},
        showAllDigests: false
      };

      function isPhoneLike() {
        return TELC.isPhone ? TELC.isPhone() : Boolean((TELC.device && TELC.device.mode === 'phone') || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || ''));
      }

      function cleanName(nm) {
        return String(nm || '').replace(/\+/g, ' ').replace(/\s+/g, ' ').trim();
      }

      /* Deterministic revision & content fingerprint so unchanged or duplicate subfolder copies NEVER re-index! */
      function getFileRev(f) {
        if (!f) return 'v1';
        return String(f.modifiedTime || f.size || 'v1');
      }

      function getFileFingerprint(f) {
        if (!f) return '';
        var nm = cleanName(f.name).toLowerCase();
        var sz = Number(f.size) || 0;
        var mm = String(f.mimeType || '').toLowerCase();
        return nm ? (nm + '|' + sz + '|' + mm) : '';
      }

      /* -------------------------------------------------------------------
         A. Triple-Armored Digest Retention Vault (State + SafeStorage + IdbKV)
         ------------------------------------------------------------------- */
      var _vaultMem = {};

      function readLsDigestVault() {
        try {
          var raw = (TELC.SafeStorage && TELC.SafeStorage.getItem)
            ? TELC.SafeStorage.getItem(DIGEST_VAULT_KEY)
            : (window.localStorage ? window.localStorage.getItem(DIGEST_VAULT_KEY) : null);
          var parsed = (raw && typeof raw === 'object') ? raw : (raw ? JSON.parse(raw) : null);
          return (parsed && typeof parsed === 'object') ? parsed : {};
        } catch (e) {
          return {};
        }
      }

      function persistDigestVault(mapObj) {
        if (!mapObj || typeof mapObj !== 'object') return;
        _vaultMem = mapObj;
        try {
          var ser = JSON.stringify(mapObj);
          if (TELC.SafeStorage && TELC.SafeStorage.setItem) TELC.SafeStorage.setItem(DIGEST_VAULT_KEY, ser);
          else if (window.localStorage) window.localStorage.setItem(DIGEST_VAULT_KEY, ser);
        } catch (e) {}
        if (TELC.IdbKV && typeof TELC.IdbKV.set === 'function') {
          TELC.IdbKV.set(DIGEST_VAULT_KEY, mapObj);
        }
      }

      function mergeTwoDigestMaps(mapA, mapB) {
        var out = {};
        var a = (mapA && typeof mapA === 'object') ? mapA : {};
        var b = (mapB && typeof mapB === 'object') ? mapB : {};
        Object.keys(a).forEach(function (id) {
          if (a[id] && a[id].topic) out[id] = a[id];
        });
        Object.keys(b).forEach(function (id) {
          var rec = b[id];
          if (!rec || !rec.topic) return;
          var cur = out[id];
          if (!cur || (Number(rec.updatedAt) || 0) >= (Number(cur.updatedAt) || 0)) {
            out[id] = rec;
          }
        });
        return out;
      }

      function reconcileDigestVault(saveIfRecovered) {
        if (!TELC.state) return {};
        var stateMap = (TELC.state.driveDigestMap && typeof TELC.state.driveDigestMap === 'object') ? TELC.state.driveDigestMap : {};
        var lsMap = readLsDigestVault();
        var idbMirror = (TELC.IdbKV && TELC.IdbKV.getSyncMirror) ? TELC.IdbKV.getSyncMirror(DIGEST_VAULT_KEY) : null;

        var beforeCnt = Object.keys(stateMap).filter(function (k) { return stateMap[k] && stateMap[k].topic; }).length;
        var merged = mergeTwoDigestMaps(mergeTwoDigestMaps(_vaultMem, lsMap), mergeTwoDigestMaps(idbMirror, stateMap));
        var afterCnt = Object.keys(merged).length;

        TELC.state.driveDigestMap = merged;
        if (afterCnt > 0 && (afterCnt !== beforeCnt || Object.keys(lsMap).length !== afterCnt)) {
          persistDigestVault(merged);
          if (saveIfRecovered && afterCnt > beforeCnt && typeof TELC.saveState === 'function') {
            TELC.saveState(true);
          }
        }
        return merged;
      }

      /* Hydrate from IndexedDB mirror at boot and wrap TELC.hydrateState so Cloud Sync / JSON restore never drops digests */
      reconcileDigestVault(false);
      if (TELC.IdbKV && typeof TELC.IdbKV.get === 'function') {
        TELC.IdbKV.get(DIGEST_VAULT_KEY).then(function (idbMap) {
          if (idbMap && typeof idbMap === 'object' && Object.keys(idbMap).length) {
            var before = Object.keys((TELC.state && TELC.state.driveDigestMap) || {}).length;
            _vaultMem = mergeTwoDigestMaps(_vaultMem, idbMap);
            var nowMap = reconcileDigestVault(true);
            if (Object.keys(nowMap).length > before && TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) {
              TELC.DriveSync.refreshBarsInPlace();
            }
          }
        });
      }

      if (typeof TELC.hydrateState === 'function' && !TELC.hydrateState._v2425DriveVault) {
        var _prevHydrate11 = TELC.hydrateState;
        var _wrappedHydrate11 = function (incoming) {
          var res = _prevHydrate11.apply(TELC, arguments);
          try { reconcileDigestVault(false); } catch (e) {}
          return res;
        };
        _wrappedHydrate11._v2425DriveVault = true;
        TELC.hydrateState = _wrappedHydrate11;
      }

      /* -------------------------------------------------------------------
         B. Drive Catalog Storage (SafeStorage + IdbKV Fallback) & Singleton Media IDB
         ------------------------------------------------------------------- */
      function readCatalog() {
        var mirror = (TELC.IdbKV && TELC.IdbKV.getSyncMirror) ? TELC.IdbKV.getSyncMirror(CAT_LS_KEY) : null;
        if (mirror && typeof mirror === 'string') {
          try { mirror = JSON.parse(mirror); } catch (e) { mirror = null; }
        }
        if (mirror && Array.isArray(mirror.files) && mirror.files.length) return mirror;
        try {
          var r = (TELC.SafeStorage && TELC.SafeStorage.getItem)
            ? TELC.SafeStorage.getItem(CAT_LS_KEY)
            : (window.localStorage && window.localStorage.getItem(CAT_LS_KEY));
          var parsed = r ? JSON.parse(r) : null;
          if (parsed && Array.isArray(parsed.files)) return parsed;
        } catch (e) {}
        return { folderId: '', syncedAt: 0, files: [] };
      }

      function writeCatalog(cat) {
        try {
          var ser = JSON.stringify(cat);
          if (TELC.SafeStorage && TELC.SafeStorage.setItem) TELC.SafeStorage.setItem(CAT_LS_KEY, ser);
          else if (window.localStorage) window.localStorage.setItem(CAT_LS_KEY, ser);
          if (TELC.IdbKV && TELC.IdbKV.set) TELC.IdbKV.set(CAT_LS_KEY, cat);
        } catch (e) {}
      }

      var catalog = readCatalog();
      if ((!catalog.files || !catalog.files.length) && TELC.IdbKV && typeof TELC.IdbKV.get === 'function') {
        TELC.IdbKV.get(CAT_LS_KEY).then(function (savedCat) {
          var obj = savedCat;
          if ( typeof obj === 'string' ) {
            try { obj = JSON.parse(obj); } catch (e) { obj = null; }
          }
          if (obj && Array.isArray(obj.files) && obj.files.length && (!catalog.files || !catalog.files.length)) {
            catalog = obj;
            if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();
            if (TELC.DriveSync && TELC.DriveSync.scheduleAutoIndex) TELC.DriveSync.scheduleAutoIndex(800);
          }
        });
      }

      var _driveMediaDbPromise = null;
      function idbDrive(mode, fn) {
        if (!window.indexedDB) { fn(null); return; }
        if (!_driveMediaDbPromise) {
          _driveMediaDbPromise = new Promise(function (resolve) {
            try {
              var rq = window.indexedDB.open('telc_gdrive_maps_v1', 1);
              rq.onupgradeneeded = function (e) {
                var db = e.target.result;
                if (!db.objectStoreNames.contains('media')) db.createObjectStore('media');
              };
              rq.onsuccess = function (e) {
                var db = e.target.result;
                db.addEventListener('versionchange', function () { try { db.close(); } catch (err) {} _driveMediaDbPromise = null; });
                db.addEventListener('close', function () { _driveMediaDbPromise = null; });
                resolve(db);
              };
              rq.onerror = function () { _driveMediaDbPromise = null; resolve(null); };
              rq.onblocked = function () { _driveMediaDbPromise = null; resolve(null); };
            } catch (err) { _driveMediaDbPromise = null; resolve(null); }
          });
        }
        _driveMediaDbPromise.then(function (db) {
          if (!db) { fn(null); return; }
          try { fn(db.transaction('media', mode).objectStore('media')); }
          catch (err) { _driveMediaDbPromise = null; fn(null); }
        });
      }

      function hydrateCachedFlags() {
        idbDrive('readonly', function (st) {
          if (!st || typeof st.getAllKeys !== 'function') return;
          var rq = st.getAllKeys();
          rq.onsuccess = function () {
            ui.cachedIds = {};
            (rq.result || []).forEach(function (k) { ui.cachedIds[String(k)] = true; });
          };
        });
      }
      hydrateCachedFlags();

      function classifyDriveFile(f) {
        var nm = cleanName(f.name).toLowerCase(), mime = String(f.mimeType || '').toLowerCase();
        var sz = Number(f.size) || 0;
        var isEpub = /epub/.test(mime) || /\.epub$/i.test(nm);
        var isPdf = !isEpub && (/pdf/.test(mime) || /\.pdf$/i.test(nm));
        var isMegaPdf = Boolean(isPdf && sz > 20 * 1024 * 1024);
        var isImg = /^image\//.test(mime) || /\.(png|jpe?g|webp|gif|svg)$/i.test(nm);
        var isGDoc = /^application\/vnd\.google-apps\.(document|presentation)/.test(mime);
        var role = isEpub ? 'epub_book' : (isMegaPdf ? 'mega_pdf' : 'extra');
        if (isPdf && !isMegaPdf && (/part\s*1\b/.test(nm) || /modules?\s*0?1\s*[-–]\s*0?5/.test(nm) || /001\s*[-–]\s*060/.test(nm))) role = 'part1';
        else if (isPdf && !isMegaPdf && (/part\s*2\b/.test(nm) || /modules?\s*0?6\s*[-–]\s*10/.test(nm) || /061\s*[-–]\s*120/.test(nm))) role = 'part2';
        else if (!isMegaPdf && /bonus\s*0?1|workbook/i.test(nm)) role = 'workbook';
        else if (!isMegaPdf && /vocab|wortschatz|mind\s*maps?/i.test(nm)) role = 'vocab_book';
        return { isEpub: isEpub, isPdf: isPdf, isMegaPdf: isMegaPdf, isImg: isImg, isGDoc: isGDoc, role: role, cleanTitle: cleanName(f.name) };
      }

      function isDigestCurrentForFile(dg, f) {
        if (!dg || !dg.topic) return false;
        var fRev = getFileRev(f);
        if (dg.rev === fRev) return true;
        /* Backward-compatible match for digests created before v24.2.5 when modifiedTime was empty ('local') */
        if (!f.modifiedTime && dg.rev === 'local') return true;
        return false;
      }

      function deduplicateCatalogFiles(rawFiles) {
        var seen = {};
        var out = [];
        (rawFiles || []).forEach(function (f) {
          if (!f || !f.id || seen[f.id]) return;
          seen[f.id] = 1;
          out.push(f);
        });
        return out;
      }

      function getFilesEnriched() {
        var digests = reconcileDigestVault(false);
        var localExtra = (TELC.BookStudio && TELC.BookStudio.getLocalBooks) ? TELC.BookStudio.getLocalBooks() : [];
        var rawList = deduplicateCatalogFiles((catalog.files || []).concat(localExtra));

        /* Build content-fingerprint lookup so identical duplicate files in subfolders reuse existing digests in 0ms! */
        var byFp = {};
        Object.keys(digests).forEach(function (id) {
          var d = digests[id];
          if (d && d.topic && d.fp) byFp[d.fp] = d;
        });
        rawList.forEach(function (f) {
          var d = digests[f.id];
          var fp = getFileFingerprint(f);
          if (d && d.topic && fp) {
            if (!d.fp) d.fp = fp;
            byFp[fp] = d;
          }
        });

        var clonedAny = false;
        var enriched = rawList.map(function (f) {
          var meta = classifyDriveFile(f);
          var isCoreBook = (meta.role === 'part1' || meta.role === 'part2');
          var isIndexable = !isCoreBook && (meta.isEpub || meta.isImg || meta.isPdf || meta.isGDoc);
          var dg = digests[f.id] || null;
          var fp = getFileFingerprint(f);

          if (isIndexable && !isDigestCurrentForFile(dg, f) && fp && byFp[fp] && (Number(f.size) > 0 || byFp[fp].title === meta.cleanTitle)) {
            var srcDg = byFp[fp];
            dg = Object.assign({}, srcDg, {
              id: f.id,
              title: meta.cleanTitle,
              rev: getFileRev(f),
              fp: fp,
              updatedAt: srcDg.updatedAt || Date.now()
            });
            digests[f.id] = dg;
            clonedAny = true;
          }

          var epubHasMoreCh = Boolean(meta.isEpub && TELC.BookStudio && TELC.BookStudio.hasUnindexedEpubChapters && TELC.BookStudio.hasUnindexedEpubChapters(f));
          var needsDigest = isIndexable && (!isDigestCurrentForFile(dg, f) || epubHasMoreCh);
          return Object.assign({}, f, meta, {
            fileRev: getFileRev(f),
            fp: fp,
            isIndexable: isIndexable,
            cached: Boolean(ui.cachedIds[f.id]),
            digest: dg,
            isNewForAi: needsDigest
          });
        });

        if (clonedAny) {
          persistDigestVault(digests);
          if (typeof TELC.saveState === 'function') TELC.saveState(true);
        }
        return enriched;
      }

      function getPendingAiFiles() {
        return getFilesEnriched().filter(function (f) { return f.isNewForAi; });
      }

      /* Recursive Folder Listing (Main Folder + Subfolders up to depth 2) */
      function listSingleFolder(folderId, apiKey, parentLabel) {
        var q = "'" + folderId + "' in parents and trashed = false";
        var url = 'https://www.googleapis.com/drive/v3/files?q=' + encodeURIComponent(q) +
          '&fields=' + encodeURIComponent('files(id,name,mimeType,size,modifiedTime,webViewLink,thumbnailLink)') +
          '&pageSize=200&orderBy=name&supportsAllDrives=true&includeItemsFromAllDrives=true&key=' + encodeURIComponent(apiKey);
        return fetch(url).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            if (!r.ok) {
              var msg = (d && d.error && d.error.message) || ('HTTP ' + r.status);
              if (r.status === 403 && /Drive API|has not been used|disabled/i.test(msg)) {
                throw new Error('Enable "Google Drive API" in Google Cloud Console for your API key (takes 30s).');
              }
              if (r.status === 404) throw new Error('Drive folder not found — check that sharing is set to "Anyone with the link -> Viewer".');
              throw new Error(msg);
            }
            var items = (d && Array.isArray(d.files)) ? d.files : [];
            return items.map(function (it) {
              return Object.assign({}, it, { parentName: parentLabel || '' });
            });
          });
        });
      }

      function syncFolder(force, cb) {
        var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { folderId: '', apiKey: '' };
        if (!auth.folderId) {
          if (cb) cb(false, 'Paste your Google Drive Folder link in Settings -> AI Settings first.');
          return;
        }
        if (!auth.apiKey) {
          if (cb) cb(false, 'Connect your Gemini / Google Drive API key in Settings -> AI Settings to scan the folder.');
          return;
        }
        if (!force && catalog.folderId === auth.folderId && catalog.syncedAt && (Date.now() - catalog.syncedAt < SIX_HOURS_MS) && (catalog.files || []).length) {
          if (TELC.DriveSync && TELC.DriveSync.scheduleAutoIndex) TELC.DriveSync.scheduleAutoIndex(400);
          if (cb) cb(true, 'Drive catalog up to date (' + catalog.files.length + ' files).');
          return;
        }
        if (TELC.isBusy('gdrive-sync')) return;
        TELC.aiTasks['gdrive-sync'] = true;
        if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();

        var prevById = {};
        (catalog.files || []).forEach(function (f) { prevById[f.id] = getFileRev(f); });

        listSingleFolder(auth.folderId, auth.apiKey, '').then(function (topItems) {
          var subFolders = topItems.filter(function (x) { return x.mimeType === 'application/vnd.google-apps.folder'; }).slice(0, 12);
          var filesOut = topItems.filter(function (x) { return x.mimeType !== 'application/vnd.google-apps.folder'; });
          if (!subFolders.length) return filesOut;
          return Promise.all(subFolders.map(function (sf) {
            return listSingleFolder(sf.id, auth.apiKey, cleanName(sf.name)).catch(function () { return []; });
          })).then(function (nestedLists) {
            var subFolders2 = [];
            nestedLists.forEach(function (arr) {
              arr.forEach(function (it) {
                if (it.mimeType === 'application/vnd.google-apps.folder') subFolders2.push(it);
                else filesOut.push(it);
              });
            });
            if (!subFolders2.length) return filesOut;
            return Promise.all(subFolders2.slice(0, 10).map(function (sf2) {
              return listSingleFolder(sf2.id, auth.apiKey, sf2.parentName + ' / ' + cleanName(sf2.name)).catch(function () { return []; });
            })).then(function (lvl2Lists) {
              lvl2Lists.forEach(function (arr2) {
                arr2.forEach(function (it2) {
                  if (it2.mimeType !== 'application/vnd.google-apps.folder') filesOut.push(it2);
                });
              });
              return filesOut;
            });
          });
        }).then(function (rawFiles) {
          delete TELC.aiTasks['gdrive-sync'];
          var allFiles = deduplicateCatalogFiles(rawFiles);
          var changedCnt = 0;
          allFiles.forEach(function (f) {
            var rev = getFileRev(f);
            if (!prevById[f.id] || prevById[f.id] !== rev) changedCnt++;
          });
          catalog = { folderId: auth.folderId, syncedAt: Date.now(), files: allFiles };
          writeCatalog(catalog);
          var enriched = getFilesEnriched();
          var p1 = enriched.filter(function (f) { return f.role === 'part1'; })[0];
          var p2 = enriched.filter(function (f) { return f.role === 'part2'; })[0];
          var pendNow = enriched.filter(function (f) { return f.isNewForAi; }).length;
          var summary = 'Synced ' + allFiles.length + ' Drive file(s)' +
            (p1 && p2 ? ' • Part 1 (001–060) & Part 2 (061–120) linked!' : (p1 || p2 ? ' • 1 Visual Map book linked.' : '.')) +
            (pendNow ? (' • Auto-indexing ' + pendNow + ' resource(s) in AI batches…') : ' • All resources AI-indexed!');
          if (force) TELC.showToast('📂 Google Drive Synced', summary, false);
          else if (changedCnt && Object.keys(prevById).length && pendNow) {
            TELC.showToast('🆕 New Drive Study Material', pendNow + ' new/updated resource(s) queued for automatic AI batch indexing.', false);
          }
          if (cb) cb(true, summary);
          renderModalDom();
          if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();
          if (pendNow > 0 && TELC.DriveSync && TELC.DriveSync.scheduleAutoIndex) {
            TELC.DriveSync.scheduleAutoIndex(350);
          }
        }).catch(function (err) {
          delete TELC.aiTasks['gdrive-sync'];
          var msg = (err && err.message) || 'Could not reach Google Drive API.';
          if (force) TELC.showToast('Drive Sync Notice', msg, false);
          if (cb) cb(false, msg);
          if (TELC.DriveSync && TELC.DriveSync.refreshBarsInPlace) TELC.DriveSync.refreshBarsInPlace();
        });
      }

      /* Smart Page Formula + 1-Pin Whole-Book Offset Calibration (Part 1: 1..60, Part 2: 61..120) */
      function rawBookPage(mapNum) {
        var n = Math.max(1, Math.min(120, Number(mapNum) || 1));
        var rel = n <= 60 ? n : (n - 60);
        var modIdx = Math.floor((rel - 1) / 12);
        return rel + modIdx;
      }

      function estimateMapPage(code, bookRole) {
        var pins = (TELC.state && TELC.state.drivePagePins) || {};
        var padCode = String(code || '001').padStart(3, '0');
        if (typeof pins['map:' + padCode] === 'number') return Math.max(1, pins['map:' + padCode]);
        var n = Number(padCode) || 1;
        var base = rawBookPage(n);
        var offKey = 'offset:' + (bookRole || (n <= 60 ? 'part1' : 'part2'));
        var off = typeof pins[offKey] === 'number' ? pins[offKey] : 5;
        return Math.max(1, base + off);
      }

      function estimateRoadmapPage(rmNum, role) {
        var pins = (TELC.state && TELC.state.drivePagePins) || {};
        if (typeof pins['rm:' + rmNum] === 'number') return Math.max(1, pins['rm:' + rmNum]);
        if (ROADMAP_TO_VGM[String(rmNum)]) return estimateMapPage(ROADMAP_TO_VGM[String(rmNum)], role);
        var vn = Math.max(1, (Number(rmNum) || 17) - 16);
        var vOff = typeof pins['offset:vocab_book'] === 'number' ? pins['offset:vocab_book'] : 3;
        return Math.max(1, vn + vOff);
      }

      function resolveVisualTarget(opts) {
        opts = opts || {};
        var files = getFilesEnriched();
        if (opts.fileId) {
          var direct = files.filter(function (f) { return f.id === opts.fileId; })[0];
          if (direct) return { file: direct, page: Number(opts.page) || 1, mapCode: opts.mapCode || '', roadmapNum: opts.roadmapNum || '' };
        }
        var rm = opts.roadmapNum ? String(opts.roadmapNum) : '';
        var mc = opts.mapCode ? String(opts.mapCode).padStart(3, '0') : (rm && ROADMAP_TO_VGM[rm] ? ROADMAP_TO_VGM[rm] : '');

        if (rm) {
          var rmRe = new RegExp('(?:^|[^0-9])(?:m|map|mind\\s*map)\\s*0?' + rm + '(?:[^0-9]|$)', 'i');
          var singleRm = files.filter(function (f) { return f.role === 'extra' && rmRe.test(f.cleanTitle); })[0];
          if (singleRm) return { file: singleRm, page: 1, mapCode: mc, roadmapNum: rm };
        }
        if (mc) {
          var mcRe = new RegExp('(?:^|[^0-9])(?:map\\s*)?' + mc + '(?:[^0-9]|$)', 'i');
          var singleMc = files.filter(function (f) { return f.role === 'extra' && mcRe.test(f.cleanTitle); })[0];
          if (singleMc) return { file: singleMc, page: 1, mapCode: mc, roadmapNum: rm };
        }
        if (mc) {
          var num = Number(mc) || 1;
          var wantRole = num <= 60 ? 'part1' : 'part2';
          var book = files.filter(function (f) { return f.role === wantRole; })[0] ||
                     files.filter(function (f) { return f.role === 'part1' || f.role === 'part2'; })[0];
          return { file: book || null, page: estimateMapPage(mc, wantRole), mapCode: mc, roadmapNum: rm };
        }
        if (rm) {
          var vBook = files.filter(function (f) { return f.role === 'vocab_book'; })[0] || files[0] || null;
          return { file: vBook, page: estimateRoadmapPage(rm, 'vocab_book'), mapCode: '', roadmapNum: rm };
        }
        return { file: files[0] || null, page: 1, mapCode: '', roadmapNum: '' };
      }

      function revokeActiveBlob() {
        if (ui.blobUrl) {
          try { URL.revokeObjectURL(ui.blobUrl); } catch (e) {}
          ui.blobUrl = ''; ui.blobMime = '';
        }
      }

      function makeFreshBlobUrl(buf, mime) {
        revokeActiveBlob();
        var blob = new Blob([buf], { type: mime || 'application/pdf' });
        ui.blobUrl = URL.createObjectURL(blob);
        ui.blobMime = mime || 'application/pdf';
      }

      function fetchAndCacheFile(file, forceNet, onDone) {
        if (!file || !file.id) { if (onDone) onDone(false, 'No file selected.'); return; }
        if (file.isMegaPdf || file.isEpub || (Number(file.size) || 0) > 20 * 1024 * 1024) {
          ui.loadingId = '';
          if (onDone) onDone(true, 'Handled by Zero-RAM BookStudio');
          return;
        }
        idbDrive('readonly', function (st) {
          var downloadFromNet = function () {
            var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { apiKey: '' };
            if (!auth.apiKey) { if (onDone) onDone(false, 'NO_KEY'); return; }
            ui.loadingId = file.id; renderModalDom();
            var dlUrl = file.isGDoc
              ? ('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) + '/export?mimeType=application%2Fpdf&key=' + encodeURIComponent(auth.apiKey))
              : ('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) + '?alt=media&supportsAllDrives=true&key=' + encodeURIComponent(auth.apiKey));
            fetch(dlUrl).then(function (r) {
              if (!r.ok) throw new Error('HTTP ' + r.status);
              return r.arrayBuffer();
            }).then(function (ab) {
              ui.loadingId = '';
              var effMime = (file.isPdf || file.isGDoc) ? 'application/pdf' : (file.mimeType || 'image/png');
              ui.cachedIds[file.id] = true;
              idbDrive('readwrite', function (ws) {
                if (ws) ws.put({ buf: ab, mime: effMime, rev: getFileRev(file), name: file.name }, file.id);
              });
              makeFreshBlobUrl(ab, effMime);
              if (onDone) onDone(true, '');
            }).catch(function (e) {
              ui.loadingId = '';
              ui.viewMode = 'preview';
              if (onDone) onDone(false, (e && e.message) || 'Switched to Drive Preview');
            });
          };

          if (forceNet || !st) { downloadFromNet(); return; }
          var g = st.get(file.id);
          g.onsuccess = function () {
            var rec = g.result;
            var fRev = getFileRev(file);
            if (rec && rec.buf && (!rec.rev || rec.rev === fRev || rec.rev === file.modifiedTime || rec.rev === 'local')) {
              ui.cachedIds[file.id] = true;
              makeFreshBlobUrl(rec.buf, rec.mime || 'application/pdf');
              if (onDone) onDone(true, '');
            } else downloadFromNet();
          };
          g.onerror = downloadFromNet;
        });
      }

      function attachLocalFileToSlot(fileId, rawFile) {
        if (!fileId || !rawFile) return;
        if (TELC.BookStudio && (rawFile.size > 20 * 1024 * 1024 || /\.epub$/i.test(rawFile.name))) {
          TELC.BookStudio.attachLocalHandle(fileId, rawFile);
          return;
        }
        var rd = new FileReader();
        rd.onload = function (ev) {
          var mime = rawFile.type || (/\.pdf$/i.test(rawFile.name) ? 'application/pdf' : 'image/png');
          idbDrive('readwrite', function (ws) {
            if (ws) ws.put({ buf: ev.target.result, mime: mime, rev: 'local', name: rawFile.name }, fileId);
            ui.cachedIds[fileId] = true;
            ui.viewMode = 'blob';
            makeFreshBlobUrl(ev.target.result, mime);
            TELC.showToast('💿 Cached Offline in IndexedDB', rawFile.name + ' opens in 0ms with exact #page jumping (0 KB Cloud Sync).', false);
            renderModalDom();
            if (TELC.renderCurrentScope) TELC.renderCurrentScope();
          });
        };
        rd.readAsArrayBuffer(rawFile);
      }

      function ensureModalHost() {
        var el = document.getElementById('gdrive-map-modal');
        if (!el) {
          el = document.createElement('div');
          el.id = 'gdrive-map-modal';
          el.className = 'hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-2 sm:p-5 overflow-y-auto items-start sm:items-center justify-center';
          el.addEventListener('click', function (ev) { if (ev.target === el) closeLightbox(); });
          document.body.appendChild(el);
        }
        return el;
      }

      function closeLightbox() {
        ui.open = false;
        revokeActiveBlob();
        var el = document.getElementById('gdrive-map-modal');
        if (el) { el.classList.add('hidden'); el.classList.remove('is-open'); el.innerHTML = ''; }
      }

      function openVisual(opts) {
        opts = opts || {};
        var res = resolveVisualTarget(opts);
        ui.open = true;
        ui.mapCode = res.mapCode || '';
        ui.roadmapNum = res.roadmapNum || '';
        ui.page = Math.max(1, Number(opts.page || res.page) || 1);
        ui.zoom = 100;
        ui.err = '';
        ui.title = opts.title || (ui.roadmapNum ? ('Mind Map M' + ui.roadmapNum) : ui.mapCode ? ('Visual Grammar Map ' + ui.mapCode) : (res.file ? res.file.cleanTitle : 'Drive Visual Map'));
        ui.sub = opts.sub || (res.file ? res.file.cleanTitle : '');
        ui.fileId = res.file ? res.file.id : '';
        ui.viewMode = isPhoneLike() ? 'preview' : 'auto';
        renderModalDom();

        if (!res.file) {
          var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { folderId: '', apiKey: '' };
          if (auth.folderId && auth.apiKey && !(catalog.files && catalog.files.length)) {
            syncFolder(true, function () {
              var retry = resolveVisualTarget(opts);
              if (retry.file) {
                ui.fileId = retry.file.id;
                ui.page = Math.max(1, Number(opts.page || retry.page) || 1);
                ui.sub = retry.file.cleanTitle;
                if (ui.viewMode !== 'preview' || retry.file.isImg) {
                  fetchAndCacheFile(retry.file, false, function () { renderModalDom(); });
                } else renderModalDom();
              } else renderModalDom();
            });
          }
          return;
        }
        if (res.file.isImg || ui.viewMode !== 'preview') {
          fetchAndCacheFile(res.file, false, function () { renderModalDom(); });
        }
      }

      function stepPage(delta, explicitPage) {
        var nextP = explicitPage != null ? Number(explicitPage) : (ui.page + delta);
        ui.page = Math.max(1, Math.min(2500, Math.round(nextP) || 1));
        var files = getFilesEnriched(), f = files.filter(function (x) { return x.id === ui.fileId; })[0];
        if (f && (f.isPdf || f.isGDoc) && ui.viewMode !== 'preview') {
          fetchAndCacheFile(f, false, function () { renderModalDom(); });
        } else {
          renderModalDom();
        }
      }

      function pinCurrentPage() {
        var st = TELC.state;
        st.drivePagePins = st.drivePagePins || {};
        var files = getFilesEnriched(), f = files.filter(function (x) { return x.id === ui.fileId; })[0];
        var msg = 'Page ' + ui.page + ' pinned';
        if (ui.mapCode) {
          var pad = String(ui.mapCode).padStart(3, '0');
          st.drivePagePins['map:' + pad] = ui.page;
          if (f && (f.role === 'part1' || f.role === 'part2')) {
            st.drivePagePins['offset:' + f.role] = ui.page - rawBookPage(Number(pad));
            msg = 'Map ' + pad + ' pinned to Page ' + ui.page + ' (calibrated ' + (f.role === 'part1' ? 'Part 1' : 'Part 2') + ' offset for all 60 maps!)';
          }
        } else if (ui.roadmapNum) {
          st.drivePagePins['rm:' + ui.roadmapNum] = ui.page;
          if (f && f.role === 'vocab_book' && Number(ui.roadmapNum) >= 17) {
            st.drivePagePins['offset:vocab_book'] = ui.page - (Number(ui.roadmapNum) - 16);
          }
          msg = 'Roadmap M' + ui.roadmapNum + ' pinned to Page ' + ui.page + '!';
        } else if (f) {
          st.drivePagePins['file:' + f.id] = ui.page;
        }
        TELC.saveState(true);
        TELC.showToast('📌 Exact Page Pinned', msg, false);
        renderModalDom();
      }

      function renderModalDom() {
        var host = ensureModalHost();
        if (!ui.open) { host.classList.add('hidden'); host.classList.remove('is-open'); return; }
        host.classList.remove('hidden'); host.classList.add('is-open');

        var st = TELC.state, files = getFilesEnriched();
        var f = files.filter(function (x) { return x.id === ui.fileId; })[0] || null;
        var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { folderId: '', apiKey: '' };
        var pins = st.drivePagePins || {};
        var isPinned = Boolean((ui.mapCode && typeof pins['map:' + String(ui.mapCode).padStart(3, '0')] === 'number') || (ui.roadmapNum && typeof pins['rm:' + ui.roadmapNum] === 'number'));

        var allMaps = loadMaps ? loadMaps() : [];
        var vgmObj = ui.mapCode ? allMaps.filter(function (m) { return m.code === String(ui.mapCode).padStart(3, '0'); })[0] : null;
        var isDone = ui.roadmapNum ? Boolean(st.mapDone[ui.roadmapNum]) : (vgmObj ? Boolean((st.vgmMapMastered || {})[vgmObj.code]) : false);
        var isFlag = ui.roadmapNum ? Boolean(st.mapFlag[ui.roadmapNum]) : (vgmObj ? Boolean((st.vgmMapRevisit || {})[vgmObj.code]) : false);

        var filePicker = !files.length ? '' :
          '<select id="gd-modal-file-sel" class="sl !bg-slate-800 !text-white !border-slate-700 !py-1 !text-xs max-w-[230px]">' +
          files.map(function (it) {
            var tag = it.role === 'part1' ? '📘 Part 1 (001–060): ' : it.role === 'part2' ? '📗 Part 2 (061–120): ' : it.isEpub ? '📖 EPUB: ' : it.isMegaPdf ? '📚 Mega-PDF: ' : it.isImg ? '🖼️ ' : '📄 ';
            return '<option value="' + esc(it.id) + '" ' + (it.id === ui.fileId ? 'selected' : '') + '>' + esc(tag + it.cleanTitle) + '</option>';
          }).join('') + '</select>';

        var stageHtml = '';
        if (!f) {
          stageHtml = '<div class="p-6 text-center space-y-3 text-xs text-slate-300">' +
            '<div class="text-base font-extrabold text-white">📂 Connect &amp; Sync Your Google Drive Study Folder</div>' +
            '<p class="max-w-lg mx-auto text-slate-400">' + (!auth.apiKey ? 'Enable "Google Drive API" on your API key and click Sync below (or open your Drive folder directly).' : 'Click "🔄 Scan Drive Folder Now" so Standfest links Part 1 (001–060), Part 2 (061–120), and your images.') + '</p>' +
            '<div class="flex flex-wrap justify-center gap-2">' +
              '<button type="button" data-act="gd-sync-now" class="bp">' + (TELC.isBusy('gdrive-sync') ? '⏳ Scanning Drive…' : '🔄 Scan Drive Folder Now') + '</button>' +
              '<button type="button" data-act="open-personal-ai" class="bg !bg-slate-800 !text-white !border-slate-700">⚙️ Drive Vault Settings</button>' +
              (auth.folderId ? '<a href="https://drive.google.com/drive/folders/' + esc(auth.folderId) + '" target="_blank" rel="noopener noreferrer" class="ba">📂 Open Drive Folder ↗</a>' : '') +
            '</div></div>';
        } else if (ui.loadingId === f.id) {
          stageHtml = '<div class="py-16 text-center text-xs text-indigo-200 space-y-2"><div class="text-sm font-extrabold animate-pulse">⏳ Downloading &amp; Caching "' + esc(f.cleanTitle) + '" in Offline IndexedDB…</div><div class="text-slate-400">First load only — instant 0ms offline opens afterwards!</div></div>';
        } else if (f.isEpub && TELC.BookStudio) {
          stageHtml = TELC.BookStudio.renderEpubStage(f, ui);
        } else if (f.isMegaPdf && TELC.BookStudio) {
          stageHtml = TELC.BookStudio.renderMegaPdfStage(f, ui);
        } else if (f.isImg) {
          var imgSrc = ui.blobUrl || ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(f.id) + '&sz=w1600');
          stageHtml = '<div class="overflow-auto max-h-[72vh] bg-slate-950 rounded-xl p-2 flex justify-center items-start">' +
            '<img src="' + esc(imgSrc) + '" alt="' + esc(f.cleanTitle) + '" style="width:' + ui.zoom + '%;max-width:none;height:auto" class="rounded-lg shadow-lg" /></div>';
        } else {
          var usePrev = (ui.viewMode === 'preview' || !ui.blobUrl);
          var frameSrc = usePrev
            ? ('https://drive.google.com/file/d/' + encodeURIComponent(f.id) + '/preview')
            : (ui.blobUrl + '#page=' + ui.page + '&view=FitH');
          stageHtml = '<div class="space-y-1.5">' +
            (usePrev ? '<div class="px-3 py-1.5 rounded-lg bg-slate-800/90 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2"><span>📱 <strong>Drive Stream Preview</strong> (Target: <strong>Page ' + ui.page + '</strong>) — cache offline or link local PDF for instant <code>#page=' + ui.page + '</code> auto-jump.</span>' +
              '<div class="flex items-center gap-1.5"><button type="button" data-act="gd-mode-blob" class="bp !py-0.5 !px-2 !text-[10px]">⚡ Cache &amp; Jump to Page ' + ui.page + '</button>' +
              '<label class="bg !bg-slate-700 !text-white !border-slate-600 !py-0.5 !px-2 !text-[10px] cursor-pointer">💿 Link Local PDF<input type="file" accept="application/pdf,image/*" data-gd-local-file="' + esc(f.id) + '" class="hidden" /></label></div></div>' : '') +
            '<iframe key="p_' + ui.page + '" src="' + esc(frameSrc) + '" class="gd-pdf-frame" title="' + esc(ui.title) + '"></iframe></div>';
        }

        var pageControls = (!f || f.isImg || f.isEpub)
          ? (f && f.isImg ? '<div class="flex items-center gap-1"><button type="button" data-act="gd-zoom" data-z="100" class="' + (ui.zoom===100?'bp':'bg !bg-slate-800 !text-white !border-slate-700') + ' !py-1 !px-2 !text-[11px]">100%</button><button type="button" data-act="gd-zoom" data-z="140" class="' + (ui.zoom===140?'bp':'bg !bg-slate-800 !text-white !border-slate-700') + ' !py-1 !px-2 !text-[11px]">140%</button><button type="button" data-act="gd-zoom" data-z="185" class="' + (ui.zoom===185?'bp':'bg !bg-slate-800 !text-white !border-slate-700') + ' !py-1 !px-2 !text-[11px]">185%</button></div>' : '')
          : '<div class="flex flex-wrap items-center gap-1">' +
              '<button type="button" data-act="gd-page-step" data-d="-1" class="bg !bg-slate-800 !text-white !border-slate-700 !py-1 !px-2 !text-xs">◀</button>' +
              '<label class="inline-flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-0.5 text-xs text-white"><span>Pg</span><input id="gd-page-in" type="number" min="1" max="2500" value="' + ui.page + '" class="w-12 bg-transparent font-mono font-extrabold text-center text-amber-300 focus:outline-none" /></label>' +
              '<button type="button" data-act="gd-page-step" data-d="1" class="bg !bg-slate-800 !text-white !border-slate-700 !py-1 !px-2 !text-xs">▶</button>' +
              '<button type="button" data-act="gd-pin-page" class="' + (isPinned ? 'ba' : 'bg !bg-slate-800 !text-amber-200 !border-slate-700') + ' !py-1 !px-2.5 !text-[11px]" title="Lock this exact PDF page (and auto-calibrate book offset)">📌 ' + (isPinned ? 'Pinned Pg ' + ui.page : 'Pin Exact Page') + '</button>' +
              '<button type="button" data-act="gd-tog-viewmode" class="bg !bg-slate-800 !text-slate-200 !border-slate-700 !py-1 !px-2 !text-[11px]">' + (ui.viewMode === 'preview' ? '💻 Offline PDF' : '📱 Drive Preview') + '</button>' +
            '</div>';

        host.innerHTML =
          '<div class="bg-slate-900 text-white border border-indigo-500/40 rounded-2xl shadow-2xl max-w-5xl w-full mx-auto overflow-hidden space-y-2 p-3 sm:p-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">' +
              '<div class="min-w-0">' +
                '<div class="flex flex-wrap items-center gap-1.5">' +
                  '<span class="tg bg-indigo-600 text-white">📘 VISUAL MAP STUDIO</span>' +
                  (ui.mapCode ? '<span class="tg bg-amber-400 text-slate-950">Map ' + esc(String(ui.mapCode).padStart(3, '0')) + ' • ' + (Number(ui.mapCode) <= 60 ? 'Part 1' : 'Part 2') + '</span>' : '') +
                  (f && f.cached ? '<span class="tg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">⚡ Offline Cached</span>' : '') +
                '</div>' +
                '<h3 class="text-sm sm:text-base font-extrabold text-white mt-0.5 truncate">' + esc(ui.title) + (vgmObj ? ' — ' + esc(vgmObj.title) : '') + '</h3>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                filePicker +
                ((ui.roadmapNum || vgmObj) ? '<button type="button" data-act="gd-tog-done" class="' + (isDone ? 'bp !bg-emerald-600' : 'bg !bg-slate-800 !text-white !border-slate-700') + ' !py-1 !px-2.5 !text-[11px]">' + (isDone ? '✓ Mastered' : 'Mark Done') + '</button>' +
                  '<button type="button" data-act="gd-tog-flag" class="' + (isFlag ? 'br' : 'bg !bg-slate-800 !text-slate-200 !border-slate-700') + ' !py-1 !px-2 !text-[11px]">⚑</button>' : '') +
                '<button type="button" data-act="gd-close-modal" class="bg !bg-slate-800 !text-white !border-slate-700 !py-1 !px-2.5">✕ Close</button>' +
              '</div></div>' +
            '<div class="flex flex-wrap items-center justify-between gap-2 text-xs">' +
              pageControls +
              '<div class="flex flex-wrap items-center gap-1.5">' +
                (vgmObj && TELC.ttsBtn ? TELC.ttsBtn(vgmObj.example.split(' (')[0], 'Studio DE', '!bg-slate-800 !text-amber-300 !border-slate-700 !py-1 !px-2.5') : '') +
                (vgmObj ? '<button type="button" data-act="gd-jump-vgm-drill" data-code="' + esc(vgmObj.code) + '" class="bg !bg-slate-800 !text-indigo-200 !border-slate-700 !py-1 !px-2.5 !text-[11px]">✍️ Interactive Map Card →</button>' : '') +
                (f ? '<button type="button" data-act="gd-ai-teach-visual" class="ba !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('gdrive-teach-ai') ? '⏳ Teaching…' : '👩‍🏫 AI Teach &amp; Drill This Visual') + '</button>' : '') +
                (f && f.webViewLink ? '<a href="' + esc(f.webViewLink) + '" target="_blank" rel="noopener noreferrer" class="bg !bg-slate-800 !text-slate-200 !border-slate-700 !py-1 !px-2 !text-[11px]">↗ Drive</a>' : '') +
              '</div></div>' +
            (ui.teachHtml ? '<div class="p-3 rounded-xl bg-slate-800/95 border border-amber-400/40 text-xs text-slate-100 space-y-1.5">' + ui.teachHtml + '</div>' : '') +
            stageHtml +
          '</div>';
      }

      TELC.DriveSync = {
        ROADMAP_TO_VGM: ROADMAP_TO_VGM,
        DIGEST_VAULT_KEY: DIGEST_VAULT_KEY,
        ui: ui,
        getFileRev: getFileRev,
        getFileFingerprint: getFileFingerprint,
        reconcileDigestVault: reconcileDigestVault,
        persistDigestVault: persistDigestVault,
        mergeTwoDigestMaps: mergeTwoDigestMaps,
        getCatalog: function () { return catalog; },
        getFiles: getFilesEnriched,
        getPendingAiFiles: getPendingAiFiles,
        syncFolder: syncFolder,
        resolveVisualTarget: resolveVisualTarget,
        estimateMapPage: estimateMapPage,
        openVisual: openVisual,
        closeLightbox: closeLightbox,
        idbDrive: idbDrive,
        renderModalDom: renderModalDom,
        getSummaryBadge: function () {
          var files = getFilesEnriched();
          var n = files.length;
          if (!n) return '<span class="tg bg-slate-100 text-slate-600">Not scanned yet</span>';
          var indexable = files.filter(function (f) { return f.isIndexable; });
          var pend = indexable.filter(function (f) { return f.isNewForAi; }).length;
          var done = indexable.length - pend;
          return '<span class="tg bg-emerald-100 text-emerald-900">✓ ' + n + ' Files (' + done + '/' + indexable.length + ' AI-Indexed)</span>' +
            (pend ? '<span class="tg bg-amber-200 text-amber-950 ml-1">' + (TELC.isBusy('gdrive-digest-ai') ? '⏳ Auto-Indexing ' + pend + '…' : ('🆕 ' + pend + ' Queued')) + '</span>' : '');
        }
      };

      TELC.registerActions({
        'gd-sync-now': function () { syncFolder(true); },
        'gd-open-map': function (el) {
          ui.teachHtml = '';
          openVisual({
            mapCode: el.getAttribute('data-code') || '',
            roadmapNum: el.getAttribute('data-rm') || '',
            fileId: el.getAttribute('data-fid') || '',
            title: el.getAttribute('data-title') || ''
          });
        },
        'gd-close-modal': function () { closeLightbox(); },
        'gd-page-step': function (el) { stepPage(Number(el.getAttribute('data-d')) || 1); },
        'gd-pin-page': function () { pinCurrentPage(); },
        'gd-zoom': function (el) { ui.zoom = Number(el.getAttribute('data-z')) || 100; renderModalDom(); },
        'gd-mode-blob': function () {
          ui.viewMode = 'blob';
          var f = getFilesEnriched().filter(function (x) { return x.id === ui.fileId; })[0];
          if (f) fetchAndCacheFile(f, false, function () { renderModalDom(); });
        },
        'gd-tog-viewmode': function () {
          ui.viewMode = ui.viewMode === 'preview' ? 'blob' : 'preview';
          var f = getFilesEnriched().filter(function (x) { return x.id === ui.fileId; })[0];
          if (ui.viewMode === 'blob' && f && !ui.blobUrl) fetchAndCacheFile(f, false, function () { renderModalDom(); });
          else renderModalDom();
        },
        'gd-tog-done': function () {
          var st = TELC.state;
          if (ui.roadmapNum) st.mapDone[ui.roadmapNum] = !st.mapDone[ui.roadmapNum];
          if (ui.mapCode) {
            var c = String(ui.mapCode).padStart(3, '0');
            st.vgmMapMastered[c] = !st.vgmMapMastered[c];
            if (st.vgmMapMastered[c]) delete st.vgmMapRevisit[c];
          }
          TELC.saveState(); renderModalDom();
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        },
        'gd-tog-flag': function () {
          var st = TELC.state;
          if (ui.roadmapNum) st.mapFlag[ui.roadmapNum] = !st.mapFlag[ui.roadmapNum];
          if (ui.mapCode) {
            var c = String(ui.mapCode).padStart(3, '0');
            st.vgmMapRevisit[c] = !st.vgmMapRevisit[c];
          }
          TELC.saveState(); renderModalDom();
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        },
        'gd-jump-vgm-drill': function (el) {
          var c = el.getAttribute('data-code') || '073';
          closeLightbox();
          TELC.state.activeTab = 'study'; TELC.state.lastPrimaryTab = 'study';
          TELC.state.studySubTab = 'vgm'; TELC.state.vgmActiveMap = c; TELC.state.vgmMode = 'see';
          TELC.saveState(); TELC.renderMain();
        },
        'gd-ai-teach-visual': function () {
          if (TELC.DriveSync && typeof TELC.DriveSync.teachCurrentVisual === 'function') {
            TELC.DriveSync.teachCurrentVisual();
          }
        }
      });

      document.addEventListener('change', function (ev) {
        var t = ev.target; if (!t) return;
        if (t.id === 'gd-page-in') stepPage(0, Number(t.value) || 1);
        else if (t.id === 'gd-modal-file-sel') {
          ui.fileId = t.value; ui.teachHtml = '';
          var f = getFilesEnriched().filter(function (x) { return x.id === ui.fileId; })[0];
          if (f && (f.isImg || ui.viewMode !== 'preview')) fetchAndCacheFile(f, false, function () { renderModalDom(); });
          else renderModalDom();
        } else if (t.hasAttribute('data-gd-local-file') && t.files && t.files[0]) {
          attachLocalFileToSlot(t.getAttribute('data-gd-local-file'), t.files[0]);
        }
      });

      document.addEventListener('keydown', function (ev) {
        if (!ui.open) return;
        if (ev.key === 'Escape') closeLightbox();
      });

      /* Silent 6-Hour Idle Watcher + Startup Auto-Index Trigger (Zero Startup Blocking!) */
      setTimeout(function () {
        var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { folderId: '', apiKey: '' };
        if (auth.folderId && auth.apiKey) {
          var stale = !catalog.syncedAt || catalog.folderId !== auth.folderId || (Date.now() - catalog.syncedAt > SIX_HOURS_MS) || !(catalog.files && catalog.files.length);
          if (stale) syncFolder(false);
          else if (TELC.DriveSync && TELC.DriveSync.scheduleAutoIndex) TELC.DriveSync.scheduleAutoIndex(600);
        }
      }, 2600);
    })();

    /* __V231_MP4_MULTIMODAL_TEACHER__ */
    (function extendDriveMultimodalTeacher() {
      var DS = TELC.DriveSync;
      if (!DS) return;
      var MAX_INLINE_BYTES = 4200000;       /* 4.2 MB single-visual Lightbox HD cap */
      var MAX_BATCH_INLINE_BYTES = 2600000; /* 2.6 MB total inline payload cap per multi-file batch */
      var MAX_PER_FILE_DIGEST_BYTES = 950000;
      var lastVisualDrills = null;

      /* Autonomous AI-Determined Batch Controller State */
      var autoIdx = {
        timer: null,
        running: false,
        dynamicCap: (TELC.isPhone && TELC.isPhone()) ? 4 : 6,
        aiHintCap: 0,
        lastBatchSize: 0,
        lastBatchMs: 0,
        sessionIndexed: 0,
        inFlightIds: {},
        failCounts: {},
        cooldownUntil: {},
        rateBackoffMs: 0
      };

      function arrayBufferToBase64(ab) {
        var bytes = new Uint8Array(ab), len = bytes.length, chunk = 8192, bin = '';
        for (var i = 0; i < len; i += chunk) {
          bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(len, i + chunk)));
        }
        return btoa(bin);
      }

      /* Full-resolution media fetcher for single-visual Lightbox "AI Teach & Drill This Visual" */
      function fetchMediaPartForAi(file, cb) {
        if (!file || !file.id) { cb(null); return; }
        var fSize = Number(file.size) || 0;
        if (fSize > MAX_INLINE_BYTES && !file.isGDoc) { cb(null); return; }

        DS.idbDrive('readonly', function (st) {
          var pullNet = function () {
            var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { apiKey: '' };
            if (!auth.apiKey) { cb(null); return; }
            var url = file.isGDoc
              ? ('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) + '/export?mimeType=application%2Fpdf&key=' + encodeURIComponent(auth.apiKey))
              : ('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) + '?alt=media&supportsAllDrives=true&key=' + encodeURIComponent(auth.apiKey));
            fetch(url).then(function (r) {
              if (!r.ok) throw new Error('HTTP ' + r.status);
              return r.arrayBuffer();
            }).then(function (ab) {
              if (ab.byteLength > MAX_INLINE_BYTES) { cb(null); return; }
              var mime = (file.isPdf || file.isGDoc) ? 'application/pdf' : (file.mimeType || 'image/png');
              DS.idbDrive('readwrite', function (ws) {
                if (ws) ws.put({ buf: ab, mime: mime, rev: DS.getFileRev(file), name: file.name }, file.id);
              });
              DS.ui.cachedIds[file.id] = true;
              cb({ inlineData: { mimeType: mime, data: arrayBufferToBase64(ab) } });
            }).catch(function () { cb(null); });
          };

          if (!st) { pullNet(); return; }
          var g = st.get(file.id);
          g.onsuccess = function () {
            var rec = g.result;
            if (rec && rec.buf && rec.buf.byteLength <= MAX_INLINE_BYTES) {
              var mime = rec.mime || ((file.isPdf || file.isGDoc) ? 'application/pdf' : (file.mimeType || 'image/png'));
              cb({ inlineData: { mimeType: mime, data: arrayBufferToBase64(rec.buf) } });
            } else pullNet();
          };
          g.onerror = pullNet;
        });
      }

      /* Compact ~80-140 KB visual thumbnail / fast media fetcher for multi-file batch indexing */
      function fetchCompactMediaForDigest(file, maxBytes, cb) {
        if (!file || !file.id || maxBytes <= 30000) { cb(null, 0); return; }
        var cap = Math.min(MAX_PER_FILE_DIGEST_BYTES, maxBytes);

        /* 1. Try crisp s1000 Drive thumbnail first (works for both images AND large PDFs at ~90 KB!) */
        var tryThumb = function (onThumbFail) {
          var tUrl = file.thumbnailLink
            ? String(file.thumbnailLink).replace(/=s\d+[^&]*/, '=s1000')
            : '';
          if (!tUrl) { onThumbFail(); return; }
          fetch(tUrl).then(function (r) {
            if (!r.ok) throw new Error('thumb_' + r.status);
            var ct = (r.headers && r.headers.get('content-type')) || 'image/png';
            if (!/^image\//i.test(ct)) throw new Error('not_img');
            return r.arrayBuffer().then(function (ab) { return { ab: ab, mime: ct.split(';')[0].trim() }; });
          }).then(function (res) {
            if (!res.ab || !res.ab.byteLength || res.ab.byteLength > cap) { onThumbFail(); return; }
            cb({ inlineData: { mimeType: res.mime, data: arrayBufferToBase64(res.ab) } }, res.ab.byteLength);
          }).catch(function () { onThumbFail(); });
        };

        /* 2. Check existing IndexedDB cache or small direct file download */
        DS.idbDrive('readonly', function (st) {
          var pullCompactNet = function () {
            tryThumb(function () {
              var fSize = Number(file.size) || 0;
              if ((fSize > 0 && fSize > cap) || (!fSize && !file.isImg)) { cb(null, 0); return; }
              var auth = TELC.getDriveAuth ? TELC.getDriveAuth() : { apiKey: '' };
              if (!auth.apiKey) { cb(null, 0); return; }
              var url = file.isGDoc
                ? ('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) + '/export?mimeType=application%2Fpdf&key=' + encodeURIComponent(auth.apiKey))
                : ('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(file.id) + '?alt=media&supportsAllDrives=true&key=' + encodeURIComponent(auth.apiKey));
              fetch(url).then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.arrayBuffer();
              }).then(function (ab) {
                if (!ab || ab.byteLength > cap) { cb(null, 0); return; }
                var mime = (file.isPdf || file.isGDoc) ? 'application/pdf' : (file.mimeType || 'image/png');
                cb({ inlineData: { mimeType: mime, data: arrayBufferToBase64(ab) } }, ab.byteLength);
              }).catch(function () { cb(null, 0); });
            });
          };

          if (!st) { pullCompactNet(); return; }
          var g = st.get(file.id);
          g.onsuccess = function () {
            var rec = g.result;
            if (rec && rec.buf && rec.buf.byteLength <= cap) {
              var mime = rec.mime || ((file.isPdf || file.isGDoc) ? 'application/pdf' : (file.mimeType || 'image/png'));
              cb({ inlineData: { mimeType: mime, data: arrayBufferToBase64(rec.buf) } }, rec.buf.byteLength);
            } else {
              pullCompactNet();
            }
          };
          g.onerror = pullCompactNet;
        });
      }

      /* Persist a validated digest record into TELC.state + Protected SafeStorage + IdbKV */
      function storeDigestForFile(file, js) {
        if (!file || !file.id || !js || typeof js !== 'object') return false;
        var topic = String(js.topic || file.cleanTitle || '').trim().slice(0, 85);
        if (!topic) return false;

        TELC.state.driveDigestMap = TELC.state.driveDigestMap || {};
        TELC.state.driveDigestMap[file.id] = {
          id: file.id,
          title: file.cleanTitle,
          rev: DS.getFileRev(file),
          fp: DS.getFileFingerprint(file),
          topic: topic,
          cefr: String(js.cefr || 'B1').slice(0, 12),
          summary: String(js.summary || '').slice(0, 240),
          keyPoints: Array.isArray(js.keyPoints) ? js.keyPoints.slice(0, 4).map(function (s) { return String(s).slice(0, 120); }) : [],
          exampleTagged: String(js.exampleTagged || '').slice(0, 200),
          vgmCodes: Array.isArray(js.vgmCodes) ? js.vgmCodes.slice(0, 3).map(String) : [],
          updatedAt: Date.now()
        };

        if (Array.isArray(js.vgmCodes)) {
          TELC.state.vgmMapRevisit = TELC.state.vgmMapRevisit || {};
          js.vgmCodes.slice(0, 2).forEach(function (c) {
            var pad = String(c || '').padStart(3, '0');
            if (/^\d{3}$/.test(pad) && !(TELC.state.vgmMapMastered || {})[pad]) {
              TELC.state.vgmMapRevisit[pad] = true;
            }
          });
        }
        return true;
      }

      function commitAllDigestsDurably() {
        if (!TELC.state || !TELC.state.driveDigestMap) return;
        DS.persistDigestVault(TELC.state.driveDigestMap);
        if (TELC.TeacherPlanSync && TELC.TeacherPlanSync.notifyResourceOrGradeShift) {
          TELC.TeacherPlanSync.notifyResourceOrGradeShift('new Drive resources indexed');
        }
        TELC.saveState(true);
      }

      /* In-place DOM updater so background batch indexing NEVER blurs or interrupts active inputs/textareas! */
      function isUserEditingField() {
        var ae = document.activeElement;
        return Boolean(ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable));
      }

      DS.refreshBarsInPlace = function () {
        var barEl = document.getElementById('gd-drive-teacher-bar');
        if (barEl && typeof DS.renderTeacherDriveBar === 'function') {
          var tmp = document.createElement('div');
          tmp.innerHTML = DS.renderTeacherDriveBar();
          if (tmp.firstElementChild) {
            barEl.parentNode.replaceChild(tmp.firstElementChild, barEl);
          }
        }
        if (!barEl && !isUserEditingField() && TELC.state && (TELC.state.activeTab === 'study' || TELC.state.activeTab === 'settings')) {
          if (TELC.renderCurrentScope) TELC.renderCurrentScope();
        }
      };

      /* Check if any foreground interactive AI task (other than background Drive indexing) is running */
      function hasForegroundAiTask() {
        var tasks = (TELC && TELC.aiTasks) || {};
        return Object.keys(tasks).some(function (k) {
          return k !== 'gdrive-digest-ai' && Boolean(tasks[k]);
        });
      }

      /* AI & Model-Telemetry Dynamic Batch Capacity Calculator (2..12 files per call) */
      function determineOptimalBatchSlice() {
        var now = Date.now();
        var eligible = DS.getPendingAiFiles().filter(function (f) {
          return !autoIdx.inFlightIds[f.id] && (!autoIdx.cooldownUntil[f.id] || autoIdx.cooldownUntil[f.id] <= now);
        });
        if (!eligible.length) return [];

        var ph = TELC.isPhone ? TELC.isPhone() : false;
        var cat = (TELC.getAiCatalog && TELC.getAiCatalog()) || {};
        var health = (TELC.AiRouterHealth && TELC.AiRouterHealth.getMap()) || {};
        var balModel = (cat.tiers && (cat.tiers.BALANCED || cat.tiers.FAST)) || 'gemini-2.5-flash';
        var mMeta = ((cat.models || []).filter(function (m) { return m.id === balModel; })[0]) || { outMax: 32768 };
        var hRec = health[balModel] || {};

        var outMax = Math.max(4096, Number(mMeta.outMax) || 32768);
        var tokenSafeItems = Math.max(2, Math.min(12, Math.floor((Math.min(outMax, 24576) * 0.45) / 185)));

        var cap = autoIdx.dynamicCap;
        if (autoIdx.aiHintCap >= 2 && autoIdx.aiHintCap <= 12) {
          cap = Math.round((cap + autoIdx.aiHintCap) / 2);
        }
        if (hRec.avgMs && hRec.avgMs > 11000) {
          cap = Math.min(cap, 4);
        }
        var hardMax = ph ? Math.min(6, tokenSafeItems) : Math.min(10, tokenSafeItems);
        /* If leading files are large metadata-only PDFs (>2.5 MB without inline bytes), allow up to 12 in one batch */
        var mostlyLargeMeta = eligible.slice(0, 8).filter(function (f) {
          return !f.thumbnailLink && (Number(f.size) || 0) > MAX_PER_FILE_DIGEST_BYTES;
        }).length >= 5;
        if (mostlyLargeMeta && !ph) hardMax = Math.min(12, tokenSafeItems);

        cap = Math.max(2, Math.min(hardMax, cap));
        return eligible.slice(0, cap);
      }

      /* Single-file indexer (preserved public API + fallback) */
      DS.indexSingleFile = function (file, onDone) {
        if (!file || !file.id) { if (onDone) onDone(false); return; }
        if (file.isEpub && TELC.BookStudio && TELC.BookStudio.indexEpubBatch) {
          TELC.BookStudio.indexEpubBatch(file, 3, function (cnt, err) { if (onDone) onDone(cnt > 0, err); });
          return;
        }
        fetchCompactMediaForDigest(file, MAX_PER_FILE_DIGEST_BYTES, function (mediaPart) {
          var sys = 'You are a DaF & telc Deutsch A1-B2 curriculum indexer. Analyze this study resource from the learner\'s Google Drive folder and extract a compact teaching digest so AI Teacher Mode can teach from it. Return ONLY valid JSON: {"topic":"short German grammar/vocab topic","cefr":"A1|A2|B1|B2","summary":"2-sentence teaching takeaway","keyPoints":["rule or vocab point 1","point 2","point 3"],"exampleTagged":"1 model German sentence using 5-color tags {m:..}{f:..}{n:..}{p:..}{y:..}","vgmCodes":["073"]}';
          var prompt = 'Resource Filename: "' + file.cleanTitle + '"' + (file.parentName ? ' (Folder: ' + file.parentName + ')' : '') +
            (mediaPart ? '\nInspect the attached visual image/page preview directly and extract its core German rules, vocabulary, and exam signals.' : '\n(Multi-page document — infer curriculum focus from its exact title and folder structure.)');
          TELC.callAI({
            taskId: 'gdrive-digest-ai',
            expectJson: true,
            maxTokens: 1100,
            mediaParts: mediaPart ? [mediaPart] : null,
            system: sys,
            prompt: prompt
          }, function (js, err) {
            if (!js || typeof js !== 'object' || err) {
              if (onDone) onDone(false, err || 'parse_err');
              return;
            }
            var ok = storeDigestForFile(file, js);
            if (ok) commitAllDigestsDurably();
            if (onDone) onDone(ok, err);
          });
        });
      };

      /* Multi-File Single-Request AI Batch Indexer */
      function runSingleAiBatch(batchFiles, onBatchDone) {
        if (!batchFiles || !batchFiles.length) { onBatchDone(0, null); return; }
        var epubHit = batchFiles.filter(function (f) { return f && f.isEpub; })[0];
        if (epubHit && TELC.BookStudio && TELC.BookStudio.indexEpubBatch) {
          autoIdx.inFlightIds[epubHit.id] = 1;
          TELC.BookStudio.indexEpubBatch(epubHit, 3, function (savedCh, err) {
            delete autoIdx.inFlightIds[epubHit.id];
            if (savedCh > 0) autoIdx.sessionIndexed += savedCh;
            else {
              autoIdx.failCounts[epubHit.id] = (autoIdx.failCounts[epubHit.id] || 0) + 1;
              if (autoIdx.failCounts[epubHit.id] >= 2) autoIdx.cooldownUntil[epubHit.id] = Date.now() + 30 * 60000;
            }
            onBatchDone(savedCh, err);
          });
          return;
        }
        if (batchFiles.length === 1) {
          var only = batchFiles[0];
          autoIdx.inFlightIds[only.id] = 1;
          var tSingle = Date.now();
          DS.indexSingleFile(only, function (ok, err) {
            delete autoIdx.inFlightIds[only.id];
            autoIdx.lastBatchSize = 1;
            autoIdx.lastBatchMs = Date.now() - tSingle;
            if (!ok) {
              autoIdx.failCounts[only.id] = (autoIdx.failCounts[only.id] || 0) + 1;
              if (autoIdx.failCounts[only.id] >= 2) autoIdx.cooldownUntil[only.id] = Date.now() + 30 * 60000;
            } else {
              autoIdx.sessionIndexed++;
            }
            onBatchDone(ok ? 1 : 0, err || null);
          });
          return;
        }

        batchFiles.forEach(function (f) { autoIdx.inFlightIds[f.id] = 1; });

        /* Prepare compact interleaved mediaParts within MAX_BATCH_INLINE_BYTES */
        var interleavedParts = [];
        var packedFiles = [];
        var usedBytes = 0;
        var pIdx = 0;

        function packNext() {
          if (pIdx >= batchFiles.length) {
            dispatchPackedBatch();
            return;
          }
          var candidate = batchFiles[pIdx++];
          var remBytes = MAX_BATCH_INLINE_BYTES - usedBytes;
          if (packedFiles.length >= 2 && remBytes < 110000 && (candidate.thumbnailLink || candidate.isImg)) {
            /* Byte budget full for this batch — release remaining IDs cleanly for the next batch! */
            delete autoIdx.inFlightIds[candidate.id];
            while (pIdx < batchFiles.length) {
              delete autoIdx.inFlightIds[batchFiles[pIdx++].id];
            }
            dispatchPackedBatch();
            return;
          }

          fetchCompactMediaForDigest(candidate, remBytes, function (mPart, bLen) {
            packedFiles.push({ file: candidate, hasVisual: Boolean(mPart) });
            var hdrTxt = '--- RESOURCE #' + packedFiles.length +
              ' | id="' + candidate.id + '"' +
              ' | title="' + candidate.cleanTitle + '"' +
              (candidate.parentName ? (' | folder="' + candidate.parentName + '"') : '') +
              (mPart ? ' | [Visual Attached Below]' : ' | [Metadata/Title Analysis]') + ' ---';
            interleavedParts.push({ text: hdrTxt });
            if (mPart) {
              interleavedParts.push(mPart);
              usedBytes += (Number(bLen) || 0);
            }
            packNext();
          });
        }

        function dispatchPackedBatch() {
          if (!packedFiles.length) {
            batchFiles.forEach(function (f) { delete autoIdx.inFlightIds[f.id]; });
            onBatchDone(0, null);
            return;
          }

          var allIndexable = DS.getFiles().filter(function (f) { return f.isIndexable; });
          var alreadyDone = allIndexable.filter(function (f) { return !f.isNewForAi; }).length;
          if (TELC.AiStatus) {
            TELC.AiStatus.step('gdrive-digest-ai', '📂 Auto-Indexing Drive ' + alreadyDone + '/' + allIndexable.length + ' (Batch of ' + packedFiles.length + ')…');
          }

          var sys = 'You are an autonomous DaF & telc Deutsch A1-B2 curriculum batch indexer. Analyze ALL ' + packedFiles.length +
            ' Google Drive study resources provided and extract a compact teaching digest for EACH resource (matching its exact `id`). ' +
            'Also return `nextBatchHint` (integer 2..10): how many similar files you can comfortably process in the next batch without losing accuracy (3-4 if dense grammar tables, 7-10 if clean overview charts/titles). ' +
            'Return ONLY valid JSON: {"nextBatchHint":6,"items":[{"id":"exact resource id","topic":"short German grammar/vocab topic","cefr":"A1|A2|B1|B2","summary":"2-sentence teaching takeaway","keyPoints":["point 1","point 2","point 3"],"exampleTagged":"1 model German sentence using 5-color tags {m:..}{f:..}{n:..}{p:..}{y:..}","vgmCodes":["073"]}]}';

          var expectedList = packedFiles.map(function (pf, i) {
            return (i + 1) + '. id="' + pf.file.id + '" -> "' + pf.file.cleanTitle + '"';
          }).join('\n');

          var t0 = Date.now();
          TELC.callAI({
            taskId: 'gdrive-digest-ai',
            expectJson: true,
            maxTokens: Math.min(8192, Math.max(1600, packedFiles.length * 460)),
            mediaParts: interleavedParts,
            system: sys,
            prompt: 'Extract 1 structured digest entry for each of these ' + packedFiles.length + ' resources (preserve exact `id` strings):\n' + expectedList
          }, function (raw, err) {
            var dt = Math.max(1, Date.now() - t0);
            autoIdx.lastBatchSize = packedFiles.length;
            autoIdx.lastBatchMs = dt;
            packedFiles.forEach(function (pf) { delete autoIdx.inFlightIds[pf.file.id]; });

            if (raw && typeof raw === 'object' && !Array.isArray(raw) && typeof raw.nextBatchHint === 'number') {
              autoIdx.aiHintCap = Math.max(2, Math.min(12, Math.round(raw.nextBatchHint)));
            }

            var arr = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.items) ? raw.items : (raw && Array.isArray(raw.digests) ? raw.digests : null));
            if (!arr || !arr.length || err) {
              /* Closed-loop backoff: shrink batch size so next attempt succeeds smoothly */
              autoIdx.dynamicCap = Math.max(2, Math.floor(autoIdx.dynamicCap * 0.5));
              if (err && /429|rate limit|quota|overload/i.test(String(err))) {
                autoIdx.rateBackoffMs = Math.min(90000, Math.max(22000, (autoIdx.rateBackoffMs || 15000) * 2));
              }
              onBatchDone(0, err || 'batch_empty');
              return;
            }

            autoIdx.rateBackoffMs = 0;
            var byId = {};
            arr.forEach(function (it) { if (it && it.id) byId[String(it.id).trim()] = it; });

            var savedCnt = 0;
            packedFiles.forEach(function (pf, idx) {
              var hit = byId[pf.file.id] || (arr.length === packedFiles.length ? arr[idx] : null);
              if (hit && storeDigestForFile(pf.file, hit)) {
                savedCnt++;
                autoIdx.sessionIndexed++;
                delete autoIdx.failCounts[pf.file.id];
              } else {
                autoIdx.failCounts[pf.file.id] = (autoIdx.failCounts[pf.file.id] || 0) + 1;
                if (autoIdx.failCounts[pf.file.id] >= 2) {
                  autoIdx.cooldownUntil[pf.file.id] = Date.now() + 30 * 60000;
                }
              }
            });

            if (savedCnt > 0) {
              commitAllDigestsDurably();
            }

            /* Closed-loop AIMD throughput tuning */
            if (savedCnt === packedFiles.length && dt < 6500) {
              autoIdx.dynamicCap = Math.min(10, autoIdx.dynamicCap + 2);
            } else if (savedCnt === packedFiles.length && dt < 10500) {
              autoIdx.dynamicCap = Math.min(10, autoIdx.dynamicCap + 1);
            } else if (dt > 15000 || savedCnt < Math.ceil(packedFiles.length * 0.7)) {
              autoIdx.dynamicCap = Math.max(2, Math.floor(autoIdx.dynamicCap * 0.65));
            }

            onBatchDone(savedCnt, null);
          });
        }

        packNext();
      }

      /* Continuous Background Auto-Index Queue Runner */
      function stepAutoIndexLoop(manualBoost) {
        if (autoIdx.timer) { clearTimeout(autoIdx.timer); autoIdx.timer = null; }
        if (!manualBoost && TELC.state && TELC.state.driveAutoIndex === false) {
          autoIdx.running = false;
          DS.refreshBarsInPlace();
          return;
        }
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) {
          autoIdx.running = false;
          if (manualBoost && TELC.openAiModal) TELC.openAiModal();
          return;
        }
        if (TELC.isBusy('gdrive-digest-ai') || TELC.isBusy('gdrive-sync')) {
          autoIdx.timer = setTimeout(function () { stepAutoIndexLoop(false); }, 2200);
          return;
        }
        /* Yield immediately whenever the learner runs an interactive foreground AI action! */
        if (!manualBoost && hasForegroundAiTask()) {
          autoIdx.timer = setTimeout(function () { stepAutoIndexLoop(false); }, 3800);
          return;
        }

        var nextBatch = determineOptimalBatchSlice();
        if (!nextBatch.length) {
          var wasActive = autoIdx.running && autoIdx.sessionIndexed > 0;
          autoIdx.running = false;
          DS.refreshBarsInPlace();
          if (wasActive && DS.getPendingAiFiles().length === 0) {
            var totalIndexed = Object.keys((TELC.state && TELC.state.driveDigestMap) || {}).length;
            TELC.showToast('✓ All Drive Study Resources AI-Indexed!', totalIndexed + ' visual maps & PDFs are active and permanently saved in your vault.', false);
          } else if (manualBoost && DS.getPendingAiFiles().length === 0) {
            TELC.showToast('✓ All Drive Resources Indexed', 'AI Teacher Mode already has up-to-date digests for every file in your folder.', false);
          }
          return;
        }

        autoIdx.running = true;
        DS.refreshBarsInPlace();

        runSingleAiBatch(nextBatch, function (savedCnt, err) {
          DS.refreshBarsInPlace();

          if (err && /NO_KEY|Invalid personal Gemini key|HTTP 401|HTTP 403/i.test(String(err))) {
            autoIdx.running = false;
            DS.refreshBarsInPlace();
            return;
          }

          var remaining = determineOptimalBatchSlice().length;
          if (!remaining) {
            autoIdx.running = false;
            DS.refreshBarsInPlace();
            if (DS.getPendingAiFiles().length === 0 && autoIdx.sessionIndexed > 0) {
              var tot = DS.getFiles().filter(function (f) { return f.isIndexable && !f.isNewForAi; }).length;
              TELC.showToast('👩‍🏫 Drive Auto-Indexing Complete!', tot + ' study resources indexed & permanently retained across reloads and Cloud Sync.', false);
            }
            return;
          }

          if (TELC.state && TELC.state.driveAutoIndex === false && !manualBoost) {
            autoIdx.running = false;
            DS.refreshBarsInPlace();
            return;
          }

          var nextDelay = autoIdx.rateBackoffMs > 0 ? autoIdx.rateBackoffMs : (savedCnt > 0 ? 1500 : 4500);
          autoIdx.timer = setTimeout(function () { stepAutoIndexLoop(false); }, nextDelay);
        });
      }

      DS.scheduleAutoIndex = function (delayMs) {
        if (TELC.state && TELC.state.driveAutoIndex === false) return;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) return;
        if (autoIdx.timer) clearTimeout(autoIdx.timer);
        autoIdx.timer = setTimeout(function () {
          stepAutoIndexLoop(false);
        }, Math.max(150, Number(delayMs) || 600));
      };

      DS.indexPendingForTeacher = function () {
        if (TELC.state && TELC.state.driveAutoIndex === false) {
          TELC.state.driveAutoIndex = true;
          TELC.saveState(true);
        }
        /* Clear any temporary per-file retry cooldowns on manual tap */
        autoIdx.cooldownUntil = {};
        autoIdx.rateBackoffMs = 0;
        stepAutoIndexLoop(true);
      };

      DS.getAutoIndexStatus = function () {
        return {
          autoEnabled: !(TELC.state && TELC.state.driveAutoIndex === false),
          running: Boolean(autoIdx.running || TELC.isBusy('gdrive-digest-ai')),
          batchCap: autoIdx.dynamicCap,
          lastBatchSize: autoIdx.lastBatchSize,
          lastBatchMs: autoIdx.lastBatchMs,
          rateBackoffMs: autoIdx.rateBackoffMs
        };
      };

      /* 2. In-Modal "👩‍🏫 AI Teach & Drill This Visual" Tutor */
      DS.teachCurrentVisual = function () {
        if (TELC.isBusy('gdrive-teach-ai')) return;
        if (!(TELC.hasPersonalKey && TELC.hasPersonalKey())) { TELC.openAiModal(); return; }
        var ui = DS.ui, files = DS.getFiles();
        var f = files.filter(function (x) { return x.id === ui.fileId; })[0];
        var maps = loadMaps ? loadMaps() : [];
        var vgmObj = ui.mapCode ? maps.filter(function (m) { return m.code === String(ui.mapCode).padStart(3, '0'); })[0] : null;

        var runTeach = function (mediaPart) {
          var ctxDesc = vgmObj
            ? ('Visual Grammar Map ' + vgmObj.code + ' (' + vgmObj.cefr + '): ' + vgmObj.title + ' | Main Rule: ' + vgmObj.rule + ' | Visual Structure: ' + vgmObj.how + ' | Watch Out: ' + vgmObj.watch + ' | Common Mistake: ' + vgmObj.mistake)
            : ('Drive Study Resource: "' + (f ? f.cleanTitle : ui.title) + '" (Page ' + ui.page + ')');

          var sys = 'You are an encouraging DaF & telc B1/B2 Visual Teacher coaching a 42yo dad of 3 boys in Bremen. Break the visual down into 2–4 distinct sub-rule boxes (each pairing 1 rule/pattern with 1 concrete 5-color German example) and create 6 targeted practice items. Return ONLY valid JSON: {"coachNote":"1-line 5-second exam shortcut","ruleBoxes":[{"badge":"RULE 1","title":"sub-rule title with **bold** signal","rule":"1-line clear explanation","formula":"slot/case pattern","exampleDe":"5-color German sentence/phrase using {m:..}{f:..}{n:..}{p:..}{y:..}","exampleEn":"English meaning"}],"examplesTagged":["5-color sentence 1"],"drills":[{"cat":"Grammar","cue":"short hint","q":"German cloze with ___ or Fix: ...","accepted":["exact answer"],"tagged":"full 5-color solved sentence","why":"1-line rule"}]}';
          TELC.callAI({
            taskId: 'gdrive-teach-ai',
            expectJson: true,
            maxTokens: 1900,
            mediaParts: mediaPart ? [mediaPart] : null,
            system: sys,
            prompt: 'Teach & build 6 drills for:\n' + ctxDesc
          }, function (js, err) {
            if (!js || typeof js !== 'object' || err) {
              TELC.showToast('Visual Teacher Notice', err || 'Could not generate visual lesson — please retry.', false);
              return;
            }
            lastVisualDrills = {
              label: vgmObj ? ('Map ' + vgmObj.code + ': ' + vgmObj.title) : (f ? f.cleanTitle : ui.title),
              mapCode: vgmObj ? vgmObj.code : '073',
              items: Array.isArray(js.drills) ? js.drills : []
            };
            var exHtml = (Array.isArray(js.examplesTagged) ? js.examplesTagged : []).slice(0, 2).map(function (ex) {
              return '<div class="p-2 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-between gap-2"><span>' + TELC.highlightDE(ex) + '</span>' + (TELC.ttsBtn ? TELC.ttsBtn(ex, 'Listen', '!bg-slate-800 !text-amber-300 !border-slate-700') : '') + '</div>';
            }).join('');
            var boxesHtml11 = (Array.isArray(js.ruleBoxes) && js.ruleBoxes.length && TELC.TeachingBoxes)
              ? '<div class="text-slate-900 pt-1">' + TELC.TeachingBoxes.render(TELC.TeachingBoxes.fromSignalLesson({ shortcut: js.coachNote || '', ruleBoxes: js.ruleBoxes })) + '</div>'
              : ('<p class="leading-relaxed text-slate-200">' + esc(js.coachNote || '') + '</p>' + (exHtml ? '<div class="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1">' + exHtml + '</div>' : ''));
            ui.teachHtml =
              '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-amber-300">👩‍🏫 AI Visual Breakdown — ' + esc(lastVisualDrills.label) + '</span>' +
              (lastVisualDrills.items.length ? '<button type="button" data-act="gd-start-visual-drills" class="bp !py-1 !px-3 !text-[11px]">🎯 Practice ' + lastVisualDrills.items.length + ' Drills on This Visual →</button>' : '') + '</div>' +
              boxesHtml11;
            DS.renderModalDom();
          });
        };

        if (f && (f.isEpub || f.isMegaPdf) && TELC.BookStudio && TELC.BookStudio.teachActiveBook) {
          TELC.BookStudio.teachActiveBook(f, ui.page || 1, function (lbl, js) {
            lastVisualDrills = { label: lbl, mapCode: '073', items: Array.isArray(js.drills) ? js.drills : [] };
            var bHtml = (Array.isArray(js.ruleBoxes) && js.ruleBoxes.length && TELC.TeachingBoxes)
              ? '<div class="text-slate-900 pt-1">' + TELC.TeachingBoxes.render(TELC.TeachingBoxes.fromSignalLesson({ shortcut: js.coachNote || '', ruleBoxes: js.ruleBoxes })) + '</div>'
              : ('<p class="leading-relaxed text-slate-200">' + esc(js.coachNote || '') + '</p>');
            ui.teachHtml =
              '<div class="flex flex-wrap items-center justify-between gap-2"><span class="font-extrabold text-amber-300">👩‍🏫 AI Book Chapter Breakdown — ' + esc(lbl) + '</span>' +
              (lastVisualDrills.items.length ? '<button type="button" data-act="gd-start-visual-drills" class="bp !py-1 !px-3 !text-[11px]">🎯 Practice ' + lastVisualDrills.items.length + ' Drills from This Chapter →</button>' : '') + '</div>' +
              bHtml;
            DS.renderModalDom();
          });
          return;
        }
        if (f && (f.isImg || (f.role === 'extra' && Number(f.size || 0) <= MAX_INLINE_BYTES))) {
          fetchMediaPartForAi(f, runTeach);
        } else {
          runTeach(null);
        }
      };

      /* 3. Build Compact, Weakness-Prioritized Drive Knowledge Context for All AI Teacher Prompts */
      DS.getTeacherPromptContext = function (taskOpts) {
        var files = DS.getFiles();
        if (TELC.BookStudio && typeof TELC.BookStudio.buildRankedPromptContext === 'function') {
          return TELC.BookStudio.buildRankedPromptContext(taskOpts, files);
        }
        var hasBooks = files.some(function (f) { return f.role === 'part1' || f.role === 'part2'; });
        var digests = files.map(function (f) { return f.digest; }).filter(function (d) { return d && d.topic; });
        if (!digests.length) {
          var rawMap = (TELC.state && TELC.state.driveDigestMap) || {};
          digests = Object.keys(rawMap).map(function (k) { return rawMap[k]; }).filter(function (d) { return d && d.topic; });
        }
        if (!digests.length && !hasBooks) return '';

        /* Deduplicate topics and prioritize B1/B2 & flagged VGM maps across up to 18 resources */
        var revMap = (TELC.state && TELC.state.vgmMapRevisit) || {};
        var seenTopic = {};
        var uniqueDigests = [];
        digests.forEach(function (d) {
          var tKey = String(d.topic || '').toLowerCase();
          if (!tKey || seenTopic[tKey]) return;
          seenTopic[tKey] = 1;
          uniqueDigests.push(d);
        });
        uniqueDigests.sort(function (a, b) {
          var aFlag = (a.vgmCodes || []).some(function (c) { return revMap[String(c).padStart(3, '0')]; }) ? 1 : 0;
          var bFlag = (b.vgmCodes || []).some(function (c) { return revMap[String(c).padStart(3, '0')]; }) ? 1 : 0;
          if (aFlag !== bFlag) return bFlag - aFlag;
          var aB12 = /B1|B2/i.test(a.cefr || '') ? 1 : 0;
          var bB12 = /B1|B2/i.test(b.cefr || '') ? 1 : 0;
          return bB12 - aB12;
        });

        var lines = [];
        if (hasBooks) {
          lines.push('- Linked Visual Books: "German Grammar Made Visual - 120 Visual Grammar Maps (Part 1: Maps 001-060, Modules 01-05; Part 2: Maps 061-120, Modules 06-10)". Reference exact Map numbers (001-120) when explaining grammar.');
        }
        uniqueDigests.slice(0, 18).forEach(function (d) {
          lines.push('- Drive Resource "' + d.title + '" [' + (d.cefr || 'B1') + ' • ' + d.topic + ']: ' + (d.summary || '') + (d.keyPoints && d.keyPoints.length ? ' (' + d.keyPoints.join('; ') + ')' : ''));
        });
        return lines.length ? ('\nLINKED GOOGLE DRIVE STUDY RESOURCES (' + uniqueDigests.length + ' AI-indexed resources in vault; top relevant):\n' + lines.join('\n')) : '';
      };

      if (typeof TELC.callAI === 'function' && !TELC.callAI._v231DriveHooked) {
        var baseCallAI = TELC.callAI;
        var hookedCallAI = function (opts, onDone) {
          var _tid11 = String((opts && opts.taskId) || '');
          var _wantsDriveCtx = /^(?:tm-|gram-ai|verb-ai-|sb-arch-ai|cloze-ai|brief-ai|oral-ai|card-ai|vgm-ai|voc-anki-ai|sb-lesson-ai|spk-acad-gen)/.test(_tid11);
          if (opts && typeof opts === 'object' && _wantsDriveCtx) {
            var extraCtx = DS.getTeacherPromptContext(opts);
            if (extraCtx && String(opts.system || '').indexOf('LINKED GOOGLE DRIVE') === -1) {
              opts = Object.assign({}, opts, { system: String(opts.system || '') + extraCtx });
            }
          }
          return baseCallAI.call(TELC, opts, onDone);
        };
        hookedCallAI._v231DriveHooked = true;
        TELC.callAI = hookedCallAI;
      }

      /* 4. Compact Drive Visual Books & Auto-Indexing Bar inside Teacher Mode */
      DS.renderTeacherDriveBar = function () {
        var files = DS.getFiles();
        var indexable = files.filter(function (f) { return f.isIndexable; });
        var pend = indexable.filter(function (f) { return f.isNewForAi; });
        var indexedLinked = indexable.filter(function (f) { return !f.isNewForAi && f.digest && f.digest.topic; });
        var coreBooksCnt = files.filter(function (f) { return f.role === 'part1' || f.role === 'part2'; }).length;

        /* Deduplicate displayed topic pills by file id & topic */
        var seenPill = {};
        var digestPills = [];
        indexedLinked.forEach(function (f) {
          var d = f.digest;
          var pk = String(d.topic || f.cleanTitle).toLowerCase();
          if (seenPill[pk]) return;
          seenPill[pk] = 1;
          digestPills.push(d);
        });
        /* If catalog hasn't finished loading yet, fall back to vault digests so count is never 0! */
        if (!files.length) {
          var rawMap = (TELC.state && TELC.state.driveDigestMap) || {};
          Object.keys(rawMap).forEach(function (k) {
            var d = rawMap[k];
            if (d && d.topic && !seenPill[d.topic.toLowerCase()]) {
              seenPill[d.topic.toLowerCase()] = 1;
              digestPills.push(d);
            }
          });
        }

        var stAuto = DS.getAutoIndexStatus();
        var pct = indexable.length ? Math.min(100, Math.round((indexedLinked.length / indexable.length) * 100)) : 100;

        /* Auto-trigger background batch indexing whenever pending files exist and auto mode is enabled */
        if (pend.length > 0 && stAuto.autoEnabled && !stAuto.running && !autoIdx.timer && TELC.hasPersonalKey && TELC.hasPersonalKey()) {
          DS.scheduleAutoIndex(450);
        }

        var p1 = files.filter(function (f) { return f.role === 'part1'; })[0];
        var p2 = files.filter(function (f) { return f.role === 'part2'; })[0];
        var booksAndMega = files.filter(function (f) { return f.isEpub || f.isMegaPdf; }).slice(0, 4);
        var shownPills = DS.ui.showAllDigests ? digestPills : digestPills.slice(0, 8);

        var countLabel = files.length
          ? (files.length + ' Linked Files (' + indexedLinked.length + '/' + indexable.length + ' AI-Indexed' + (coreBooksCnt ? ' • ' + coreBooksCnt + ' Core Books' : '') + ')')
          : (digestPills.length ? (digestPills.length + ' AI-Indexed Digests Retained in Vault') : 'Connect Your Google Drive Study Folder');

        return '<div id="gd-drive-teacher-bar" class="cd !p-3 !border-indigo-200 bg-indigo-50/35 space-y-2 text-xs">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              '<span class="tg bg-indigo-600 text-white">📂 DRIVE TEACHER RESOURCES</span>' +
              '<span class="font-extrabold text-slate-900">' + countLabel + '</span>' +
              (pend.length
                ? (stAuto.running
                    ? '<span class="tg bg-indigo-100 text-indigo-900">⏳ Auto-Indexing ' + indexedLinked.length + '/' + indexable.length + ' (AI Batch: ' + stAuto.batchCap + ')</span>'
                    : (stAuto.autoEnabled
                        ? '<span class="tg bg-amber-200 text-amber-950">🔄 ' + pend.length + ' Queued (AI Batch: ' + stAuto.batchCap + ')</span>'
                        : '<span class="tg bg-slate-200 text-slate-700">⏸ Auto-Index Paused (' + pend.length + ' left)</span>'))
                : (indexable.length ? '<span class="tg bg-emerald-100 text-emerald-900">✓ 100% AI-Indexed</span>' : '')) +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-1.5">' +
              (p1 ? '<button type="button" data-act="gd-open-map" data-fid="' + esc(p1.id) + '" data-title="Part 1 (Maps 001–060)" class="bg !py-1 !px-2.5 !text-[11px]">📘 Part 1 (001–060)</button>' : '') +
              (p2 ? '<button type="button" data-act="gd-open-map" data-fid="' + esc(p2.id) + '" data-title="Part 2 (Maps 061–120)" class="bg !py-1 !px-2.5 !text-[11px]">📗 Part 2 (061–120)</button>' : '') +
              booksAndMega.map(function (bm) {
                var ico = bm.isEpub ? '📖 ' : '📚 ';
                return '<button type="button" data-act="gd-open-map" data-fid="' + esc(bm.id) + '" data-title="' + esc(bm.cleanTitle) + '" class="bg !border-emerald-300 !text-emerald-950 !py-1 !px-2.5 !text-[11px]">' + ico + esc(bm.cleanTitle.slice(0, 24)) + '</button>';
              }).join('') +
              (pend.length
                ? '<button type="button" data-act="gd-tog-auto-index" class="' + (stAuto.autoEnabled ? 'bg' : 'bp') + ' !py-1 !px-2.5 !text-[11px]">' + (stAuto.autoEnabled ? '⏸ Pause Auto' : ('▶ Resume Auto (' + pend.length + ')')) + '</button>' +
                  (!stAuto.running ? '<button type="button" data-act="gd-index-new" class="ba !py-1 !px-2.5 !text-[11px]">⚡ Run Batch Now</button>' : '')
                : '') +
              '<label class="bg !py-1 !px-2.5 !text-[11px] cursor-pointer inline-flex items-center gap-1" title="Open any local .epub E-Book or 500 MB .pdf Textbook with 0 RAM load"><span>📖 + Local EPUB/PDF</span><input type="file" accept=".epub,.pdf,application/epub+zip,application/pdf" data-bs40-open-local="1" class="hidden" data-no-stt="1" /></label>' +
              (TELC.BookStudio && TELC.BookStudio.getChapterDigestCount() > 0 ? '<button type="button" data-act="bs40-sync-digests-gh" class="bg !py-1 !px-2.5 !text-[11px]" title="Sync Book &amp; Chapter RAG Digests across PC &amp; Android Phone via GitHub /book-digests/">☁️ Book Sync (' + TELC.BookStudio.getChapterDigestCount() + ' Ch)</button>' : '') +
              '<button type="button" data-act="gd-sync-now" class="bd !py-1 !px-2.5 !text-[11px]">' + (TELC.isBusy('gdrive-sync') ? '⏳…' : '🔄 Sync Drive') + '</button>' +
            '</div></div>' +
          (pend.length && indexable.length
            ? '<div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden"><div class="bg-indigo-600 h-full" style="width:' + Math.max(2, pct) + '%"></div></div>'
            : '') +
          (shownPills.length
            ? '<div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-indigo-200/60">' +
                shownPills.map(function (d) {
                  return '<button type="button" data-act="gd-open-map" data-fid="' + esc(d.id) + '" data-title="' + esc(d.title) + '" class="px-2.5 py-1 rounded-xl bg-white border border-indigo-200 hover:border-indigo-400 text-[11px] font-bold text-indigo-950" title="' + esc((d.title ? d.title + ': ' : '') + (d.summary || '')) + '">🖼️ ' + esc(d.topic) + ' <span class="text-slate-400">(' + esc(d.cefr) + ')</span></button>';
                }).join('') +
                (digestPills.length > 8
                  ? '<button type="button" data-act="gd-tog-all-digests" class="bg !py-1 !px-2.5 !text-[11px]">' + (DS.ui.showAllDigests ? '▲ Show Top 8' : ('▾ Show All ' + digestPills.length + ' Topics')) + '</button>'
                  : '') +
              '</div>'
            : '') +
        '</div>';
      };

      /* Trigger auto-indexing immediately when personal API key is saved */
      document.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
        if (!btn) return;
        var act = btn.getAttribute('data-act') || '';
        if (act === 'p-ai-save' || act === 'p-drive-save-sync') {
          setTimeout(function () { DS.scheduleAutoIndex(900); }, 500);
        }
      }, true);

      TELC.registerActions({
        'gd-index-new': function () { DS.indexPendingForTeacher(); },
        'gd-tog-auto-index': function () {
          var nextOn = (TELC.state.driveAutoIndex === false);
          TELC.state.driveAutoIndex = nextOn;
          if (!nextOn && autoIdx.timer) {
            clearTimeout(autoIdx.timer);
            autoIdx.timer = null;
            autoIdx.running = false;
          }
          TELC.saveState(true);
          DS.refreshBarsInPlace();
          if (nextOn) {
            DS.scheduleAutoIndex(200);
            TELC.showToast('▶ Auto-Indexing Resumed', 'AI will automatically batch-index remaining Drive files in the background.', false);
          } else {
            TELC.showToast('⏸ Auto-Indexing Paused', 'All ' + Object.keys(TELC.state.driveDigestMap || {}).length + ' already-indexed files remain safely saved.', false);
          }
        },
        'gd-tog-all-digests': function () {
          DS.ui.showAllDigests = !DS.ui.showAllDigests;
          DS.refreshBarsInPlace();
        },
        'gd-start-visual-drills': function () {
          if (!lastVisualDrills || !lastVisualDrills.items.length) return;
          var st = TELC.state, ansMap = st.vgmAiReDrillAnswers = st.vgmAiReDrillAnswers || {};
          var clean = lastVisualDrills.items.map(function (x, i) {
            var id = 'vai_gd_' + i; delete ansMap[id];
            var acc = Array.isArray(x.accepted) ? x.accepted.map(String) : [String(x.accepted || '')];
            return {
              id: id, cat: x.cat || 'Grammar', meta: 'Visual Drill #' + (i + 1),
              cue: String(x.cue || ''), q: String(x.q || ''), accepted: acc,
              tagged: String(x.tagged || acc[0] || ''), why: String(x.why || '')
            };
          }).filter(function (x) { return x.q; });
          if (!clean.length) return;
          st.vgmAiReDrillItems = clean;
          st.vgmActiveMap = lastVisualDrills.mapCode || '073';
          st.vgmMode = 'redrill';
          if (TELC.StudySource) TELC.StudySource.assign('vgm', '📘 Drive Visual Tutor (' + lastVisualDrills.label + ')', clean.length + ' drills', true, clean);
          delete TELC.aiOutputs.grades.vgm_redrill; delete TELC.aiOutputs.cells.vgm_redrill;
          DS.closeLightbox();
          st.activeTab = 'study'; st.lastPrimaryTab = 'study'; st.studySubTab = 'vgm';
          TELC.saveState(true); TELC.renderMain();
          TELC.showToast('🎯 Visual Drills Ready!', clean.length + ' interactive drills loaded from "' + lastVisualDrills.label + '".', false);
        }
      });
    })();

    TELC.definePlugin('vgm', {
      label: '📘 Visual Maps (120)',
      factory: function () {
        var MAPS = loadMaps();

        function findMap(code) {
          return MAPS.filter(function (x) { return x.code === code; })[0] || MAPS[0];
        }

        TELC.registerActions({
          'vgm-open-map': function (el) {
            var code = el.getAttribute('data-code') || '073';
            TELC.state.activeTab = 'study';
            TELC.state.lastPrimaryTab = 'study';
            TELC.state.studySubTab = 'vgm';
            TELC.state.vgmActiveMap = code;
            TELC.state.vgmMode = 'see';
            TELC.saveState();
            TELC.renderMain();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          },
          'vgm-mode': function (el) {
            TELC.state.vgmMode = el.getAttribute('data-m') || 'see';
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-pick': function (el) {
            TELC.state.vgmActiveMap = el.getAttribute('data-code');
            TELC.state.vgmMode = 'see';
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-mast': function (el) {
            var c = el.getAttribute('data-code');
            TELC.state.vgmMapMastered[c] = !TELC.state.vgmMapMastered[c];
            if (TELC.state.vgmMapMastered[c]) delete TELC.state.vgmMapRevisit[c];
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-rev': function (el) {
            var c = el.getAttribute('data-code');
            TELC.state.vgmMapRevisit[c] = !TELC.state.vgmMapRevisit[c];
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-quiz': function (el) {
            TELC.state.vgmQuizPicked[el.getAttribute('data-code')] = Number(el.getAttribute('data-oi'));
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-mod-f': function (el) {
            TELC.state.vgmModuleFilter = el.getAttribute('data-v');
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-stat-f': function (el) {
            TELC.state.vgmStatusFilter = el.getAttribute('data-v');
            TELC.saveState();
            TELC.renderStudyStage();
          },
          'vgm-speak': function (el) {
            var txt = el.getAttribute('data-txt') || '';
            if (TELC.StudioTTS) { TELC.StudioTTS.speak(txt, 'Kore'); return; }
          },
          'vgm-rst-ai': function () {
            var st = TELC.state;
            if (TELC.StudySource) {
              TELC.StudySource.stashIfTeacher('vgm', st.vgmAiReDrillItems);
              var m = TELC.StudySource.get('vgm'); m.override = false; m.preview = false; m.isTeacherActive = false;
            }
            st.vgmAiReDrillItems = null; delete TELC.aiOutputs.grades.vgm_redrill; delete TELC.aiOutputs.cells.vgm_redrill;
            TELC.saveState(); TELC.renderStudyStage();
          },
          'vgm-gen-ai': function () {
            var st = TELC.state, SS = TELC.StudySource, hasAi = Array.isArray(st.vgmAiReDrillItems) && st.vgmAiReDrillItems.length > 0;
            if (SS && SS.isLocked('vgm', hasAi)) {
              TELC.showToast('🔒 Assigned Map Drill Protected', 'Tap "🔓 Manual Override" first to generate a replacement drill.', false);
              return;
            }
            if (SS) SS.stashIfTeacher('vgm', st.vgmAiReDrillItems);
            var revCodes = Object.keys(st.vgmMapRevisit || {}).filter(function (k) { return st.vgmMapRevisit[k]; });
            var active = findMap(st.vgmActiveMap || '073');
            var targets = revCodes.length ? revCodes.slice(0, 6) : [active.code];
            var targetDesc = targets.map(function (c) { var m = findMap(c); return 'Map ' + m.code + ' (' + m.title + ')'; }).join(', ');
            TELC.callAI({
              taskId: 'vgm-ai', expectJson: true, maxTokens: 1600,
              system: 'Create 6 targeted German grammar practice drills reinforcing these Visual Grammar Maps: ' + targetDesc + '. Return ONLY JSON array: [{"id":"vg1","cat":"Grammar","meta":"Map xxx","cue":"hint","q":"German prompt with ___ or Fix:","accepted":["exact answer"],"tagged":"5-color tagged sentence","why":"1-line rule"}].',
              prompt: 'Focus strictly on: ' + targetDesc + ' | Level: A2-B2 practical everyday/telc exam German.'
            }, function (raw, err) {
              if (err === 'NO_KEY') { TELC.openAiModal(); return; }
              var arr = Array.isArray(raw) ? raw : (raw && (raw.items || raw.drills));
              if (Array.isArray(arr) && arr.length) {
                var ansMap = st.vgmAiReDrillAnswers = st.vgmAiReDrillAnswers || {};
                var clean = arr.map(function (x, i) {
                  var id = 'vai_m_' + i; delete ansMap[id];
                  var acc = Array.isArray(x.accepted) ? x.accepted.map(String) : (x.accepted || x.answer ? [String(x.accepted || x.answer)] : ['']);
                  return { id:id, cat:x.cat||'Grammar', meta:x.meta||('Map ' + targets[0]), cue:String(x.cue||''), q:String(x.q||''), accepted:acc, tagged:String(x.tagged||acc[0]||''), why:String(x.why||'') };
                }).filter(function (x) { return x.q; });
                if (!clean.length) { TELC.showToast('AI Notice', 'Empty map drill — please retry.', false); return; }
                st.vgmAiReDrillItems = clean; st.vgmMode = 'redrill';
                if (SS) SS.assign('vgm', '📘 Visual Maps AI (Map ' + targets.join(', ') + ')', targets.length + ' maps', false);
                delete TELC.aiOutputs.grades.vgm_redrill; delete TELC.aiOutputs.cells.vgm_redrill;
                TELC.saveState(true); TELC.renderStudyStage();
              } else TELC.showToast('AI Notice', err || 'Could not generate targeted drill.', false);
            });
          }
        });

        TELC.registerActions({
          'v235-vgm-tog-grid': function () {
            v235VgmUi.gridOpen = !v235VgmUi.gridOpen;
            TELC.renderStudyStage();
          }
        });

        document.addEventListener('change', function (ev) {
          var t = ev.target; if (!t) return;
          if (t.hasAttribute('data-v235-vgm-mode')) {
            TELC.state.vgmMode = t.value || 'see';
            TELC.saveState(); TELC.renderStudyStage();
          } else if (t.hasAttribute('data-v235-vgm-mod')) {
            TELC.state.vgmModuleFilter = t.value || 'All';
            TELC.saveState(); TELC.renderStudyStage();
          } else if (t.hasAttribute('data-v235-vgm-stat')) {
            TELC.state.vgmStatusFilter = t.value || 'all';
            TELC.saveState(); TELC.renderStudyStage();
          } else if (t.hasAttribute('data-v235-vgm-pick')) {
            TELC.state.vgmActiveMap = t.value || '073';
            TELC.state.vgmMode = 'see';
            TELC.saveState(); TELC.renderStudyStage();
          }
        });

        document.addEventListener('input', function (ev) {
          var t = ev.target;
          if (t && t.id === 'vgm-search') {
            var pos = t.selectionStart || t.value.length;
            TELC.state.vgmQuery = t.value;
            TELC.saveState();
            TELC.renderStudyStage();
            var sEl = document.getElementById('vgm-search');
            if (sEl) { sEl.focus(); try { sEl.setSelectionRange(pos, pos); } catch (e) {} }
          }
        });

        return {
          render: function () {
            var st = TELC.state, mode = st.vgmMode || 'see';
            var q = (st.vgmQuery || '').trim().toLowerCase();
            var mast = st.vgmMapMastered || {}, rev = st.vgmMapRevisit || {};
            var mastCnt = MAPS.filter(function (m) { return mast[m.code]; }).length;
            var revCnt = MAPS.filter(function (m) { return rev[m.code]; }).length;

            var filtered = MAPS.filter(function (m) {
              var mOk = st.vgmModuleFilter === 'All' || m.mod === st.vgmModuleFilter;
              var sOk = st.vgmStatusFilter === 'all' ? true : st.vgmStatusFilter === 'revisit' ? !!rev[m.code] : st.vgmStatusFilter === 'mastered' ? !!mast[m.code] : !mast[m.code];
              var qOk = !q || m.code.indexOf(q) !== -1 || m.title.toLowerCase().indexOf(q) !== -1 || m.rule.toLowerCase().indexOf(q) !== -1;
              return mOk && sOk && qOk;
            });

            var active = findMap(st.vgmActiveMap || '073');
            var rel = relatedStudySub(active.mod);
            var qPick = Object.prototype.hasOwnProperty.call(st.vgmQuizPicked || {}, active.code) ? st.vgmQuizPicked[active.code] : null;

            var vgmModes = [['see','1. See & Understand (Map)'],['workbook','2. Apply (Bonus 01 Workbook)'],['redrill','3. AI Re-Drill Queue (' + revCnt + ')']];
            var topBar = isPhoneVgm()
              ? '<div class="cd !p-2.5 space-y-1.5">' +
                  '<div class="flex items-center justify-between gap-1.5 text-[11px]">' +
                    '<span class="font-extrabold text-slate-900">📘 Visual Maps (120)</span>' +
                    '<span><strong class="text-emerald-700">✓ ' + mastCnt + '/120</strong> &bull; <strong class="text-rose-700">⚑ ' + revCnt + '</strong></span>' +
                  '</div>' +
                  '<select data-v235-vgm-mode="1" aria-label="Visual Maps Mode" class="sl v235-mob-sel w-full">' +
                    vgmModes.map(function (tb) { return '<option value="' + tb[0] + '" ' + (mode === tb[0] ? 'selected' : '') + '>' + esc(tb[1]) + '</option>'; }).join('') +
                  '</select>' +
                '</div>'
              : '<div class="cd space-y-2.5">' +
                  '<div class="flex flex-wrap items-center justify-between gap-2">' +
                    '<div><h3 class="text-sm sm:text-base font-extrabold text-slate-900">📘 Visual Grammar Maps (120 Maps • See → Understand → Apply)</h3>' +
                    '<p class="text-xs text-slate-500">Mastered: <strong class="text-emerald-700">' + mastCnt + '/120</strong> • Needs Revisit (AI-Linked): <strong class="text-rose-700">' + revCnt + '</strong></p></div>' +
                    '<div class="flex flex-wrap gap-1.5">' +
                      vgmModes.map(function (tb) {
                        return '<button type="button" data-act="vgm-mode" data-m="' + tb[0] + '" class="' + (mode === tb[0] ? 'bp' : 'bg') + '">' + tb[1] + '</button>';
                      }).join('') +
                    '</div>' +
                  '</div></div>';

            var body = '';
            if (mode === 'see') {
              var mapListHtml = filtered.map(function (m) {
                var on = m.code === active.code;
                var cls = on ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-500' : rev[m.code] ? 'border-rose-300 bg-rose-50/70' : mast[m.code] ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-200 bg-white';
                return '<button type="button" data-act="vgm-pick" data-code="' + m.code + '" class="text-left p-2 rounded-xl border text-xs transition ' + cls + '">' +
                  '<div class="flex justify-between font-extrabold text-[10px]"><span>Map ' + m.code + ' • ' + m.cefr + '</span><span>' + (rev[m.code] ? '⚑' : mast[m.code] ? '✓' : '') + '</span></div>' +
                  '<div class="font-bold truncate mt-0.5">' + esc(m.title) + '</div></button>';
              }).join('');

              var mapCard = '<div class="cd space-y-3">' +
                '<div class="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-slate-100">' +
                  '<div><div class="flex flex-wrap gap-1.5"><span class="tg bg-indigo-600 text-white">MAP ' + active.code + '</span><span class="tg bg-slate-100 text-slate-800">Module ' + active.mod + '</span><span class="tg bg-amber-100 text-amber-950">' + active.cefr + '</span></div>' +
                  '<h4 class="text-base sm:text-lg font-extrabold mt-1 text-slate-900">' + esc(active.title) + '</h4></div>' +
                  /* __V231_MP3_ROADMAP_GALLERY_VGM__ */
                  '<div class="flex flex-wrap gap-1.5">' +
                    '<button type="button" data-act="gd-open-map" data-code="' + active.code + '" data-title="' + esc('Map ' + active.code + ': ' + active.title) + '" class="ba">🖼️ Original PDF (' + (Number(active.code) <= 60 ? 'Part 1' : 'Part 2') + ')</button>' +
                    '<button type="button" data-act="vgm-mast" data-code="' + active.code + '" class="' + (mast[active.code] ? 'bp !bg-emerald-600' : 'bg') + '">' + (mast[active.code] ? '✓ Mastered' : 'Mark Mastered') + '</button>' +
                    '<button type="button" data-act="vgm-rev" data-code="' + active.code + '" class="' + (rev[active.code] ? 'br' : 'bg') + '">' + (rev[active.code] ? '⚑ Revisit' : 'Flag Revisit') + '</button>' +
                    '<button type="button" data-act="jump-study" data-sub="' + rel[0] + '" class="bd">' + rel[1] + ' →</button>' +
                  '</div></div>' +
                '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">' +
                  '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-slate-500">01 When to use it</div><p class="mt-0.5 font-medium">' + esc(active.when) + '</p></div>' +
                  '<div class="sc !bg-indigo-50/70 !border-indigo-200"><div class="text-[10px] font-extrabold uppercase text-indigo-800">02 The main rule</div><p class="mt-0.5 font-bold text-indigo-950">' + esc(active.rule) + '</p></div>' +
                  '<div class="sc md:col-span-2 !bg-slate-900 text-white"><div class="text-[10px] font-extrabold uppercase text-emerald-300">03 How it works (Visual Structure)</div><div class="mt-1 font-extrabold text-sm">' + esc(active.how) + '</div></div>' +
                  '<div class="sc"><div class="text-[10px] font-extrabold uppercase text-slate-500">04 Key patterns</div><p class="mt-0.5">' + esc(active.patterns) + '</p></div>' +
                  '<div class="sc !bg-amber-50/70 !border-amber-200"><div class="text-[10px] font-extrabold uppercase text-amber-900">05 Watch out</div><p class="mt-0.5">' + esc(active.watch) + '</p></div>' +
                  '<div class="sc !bg-rose-50/70 !border-rose-200"><div class="flex justify-between items-center"><span class="text-[10px] font-extrabold uppercase text-rose-800">06 Common mistake (❌ → ✅)</span>' + (TELC.ttsBtn && active.mistake.indexOf('→') !== -1 ? TELC.ttsBtn(active.mistake.split('→')[1].split('(')[0], '✅ Fix', '!py-0 !px-1.5 !text-[10px]') : '') + '</div><p class="mt-0.5 font-bold text-rose-950">' + esc(active.mistake) + '</p></div>' +
                  '<div class="sc !bg-emerald-50/70 !border-emerald-200"><div class="flex justify-between items-center"><span class="text-[10px] font-extrabold uppercase text-emerald-800">07 Real-life example</span>' + (TELC.ttsBtn ? TELC.ttsBtn(active.example.split(' (')[0], 'Studio DE', '!py-0.5 !px-2 !text-[10px]') : '') + '</div><p class="mt-0.5 font-semibold text-emerald-950">' + TELC.highlightDE(active.example) + '</p></div>' +
                '</div>' +
                '<div class="sc !bg-violet-50/60 !border-violet-200 space-y-2"><div class="flex flex-wrap justify-between items-center gap-1"><span class="text-[10px] font-extrabold uppercase text-violet-900">08 Quick visual recap &amp; Mini Quiz</span><span class="tg bg-violet-200 text-violet-950">' + esc(active.recap) + '</span></div>' +
                  '<div class="text-xs font-bold text-slate-900">' + esc(active.quizQ) + '</div>' +
                  '<div class="flex flex-wrap gap-1.5">' + active.quizOpts.map(function (o, oi) {
                    var cls = qPick === null ? 'bg' : oi === active.quizAns ? 'bp !bg-emerald-600' : oi === qPick ? 'br' : 'bg opacity-60';
                    return '<button type="button" data-act="vgm-quiz" data-code="' + active.code + '" data-oi="' + oi + '" class="' + cls + '">' + esc(o) + '</button>';
                  }).join('') + '</div>' +
                  (qPick !== null ? '<div class="text-[11px] font-semibold ' + (qPick === active.quizAns ? 'text-emerald-800' : 'text-rose-800') + '">' + esc(active.quizWhy) + '</div>' : '') +
                '</div></div>';

              body = isPhoneVgm()
                ? '<div class="space-y-2.5">' +
                    '<div class="cd !p-2.5 space-y-2">' +
                      '<div class="grid grid-cols-2 gap-1.5">' +
                        '<select data-v235-vgm-mod="1" aria-label="Filter Map Module" class="sl v235-mob-sel w-full">' +
                          '<option value="All" ' + (st.vgmModuleFilter === 'All' ? 'selected' : '') + '>All 120 Maps</option>' +
                          Object.keys(MOD_NAMES).map(function (k) { return '<option value="' + k + '" ' + (st.vgmModuleFilter === k ? 'selected' : '') + '>' + esc(MOD_NAMES[k]) + '</option>'; }).join('') +
                        '</select>' +
                        '<select data-v235-vgm-stat="1" aria-label="Filter Map Status" class="sl v235-mob-sel w-full">' +
                          [['all','Status: All'],['revisit','⚑ Flagged Revisit'],['unmastered','Unmastered'],['mastered','✓ Mastered']].map(function (s) { return '<option value="' + s[0] + '" ' + (st.vgmStatusFilter === s[0] ? 'selected' : '') + '>' + s[1] + '</option>'; }).join('') +
                        '</select>' +
                      '</div>' +
                      (filtered.length
                        ? '<select data-v235-vgm-pick="1" aria-label="Jump to Visual Map" class="sl v235-mob-sel w-full">' +
                            filtered.map(function (m) {
                              var stMark = rev[m.code] ? ' ⚑' : (mast[m.code] ? ' ✓' : '');
                              return '<option value="' + m.code + '" ' + (m.code === active.code ? 'selected' : '') + '>Map ' + m.code + ' (' + m.cefr + '): ' + esc(m.title) + stMark + '</option>';
                            }).join('') +
                          '</select>'
                        : '<div class="text-xs text-slate-400 text-center py-1">No maps match current filter.</div>') +
                      '<div class="flex items-center gap-1.5">' +
                        '<input id="vgm-search" type="text" value="' + esc(st.vgmQuery || '') + '" placeholder="🔍 Search 120 maps..." class="in flex-1" />' +
                        '<button type="button" data-act="v235-vgm-tog-grid" class="bg !py-1.5 !px-2.5 !text-[11px] shrink-0">' + (v235VgmUi.gridOpen ? '▲ Grid' : ('⊞ Grid (' + filtered.length + ')')) + '</button>' +
                      '</div>' +
                      (v235VgmUi.gridOpen ? '<div class="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pt-1">' + mapListHtml + '</div>' : '') +
                    '</div>' +
                    mapCard +
                  '</div>'
                : '<div class="space-y-3">' +
                    mapCard +
                    '<div class="cd space-y-2.5">' +
                      '<div class="flex flex-wrap items-center justify-between gap-2">' +
                        '<div class="flex flex-wrap gap-1 m-rail">' +
                          '<button type="button" data-act="vgm-mod-f" data-v="All" class="' + (st.vgmModuleFilter === 'All' ? 'bd' : 'bg') + ' !py-1 !px-2.5 !text-xs">All 120</button>' +
                          Object.keys(MOD_NAMES).map(function (k) {
                            return '<button type="button" data-act="vgm-mod-f" data-v="' + k + '" class="' + (st.vgmModuleFilter === k ? 'bd' : 'bg') + ' !py-1 !px-2 !text-xs">M' + k + '</button>';
                          }).join('') +
                        '</div>' +
                        '<div class="flex gap-1.5 items-center">' +
                          [['all','All'],['revisit','⚑ Revisit'],['unmastered','Unmastered'],['mastered','✓ Mastered']].map(function (s) {
                            return '<button type="button" data-act="vgm-stat-f" data-v="' + s[0] + '" class="' + (st.vgmStatusFilter === s[0] ? 'bp' : 'bg') + ' !py-1 !px-2 !text-[11px]">' + s[1] + '</button>';
                          }).join('') +
                          '<input id="vgm-search" type="text" value="' + esc(st.vgmQuery || '') + '" placeholder="Search map..." class="in !w-36" />' +
                        '</div>' +
                      '</div>' +
                      '<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 max-h-80 overflow-y-auto">' + (mapListHtml || '<div class="col-span-full text-center text-xs text-slate-400 py-4">No maps match filter.</div>') + '</div>' +
                    '</div></div>';
            } else if (mode === 'workbook') {
              var wbCfg = {
                unitKey: 'vgm_wb', stateKey: 'vgmWorkbookAnswers', source: 'Visual Maps Workbook (Bonus 01)',
                title: '✍️ Bonus 01 Integrated Practice Workbook (20 Core Items Across M01–M10)',
                desc: 'Fill, choose, transform, and correct. Missed items auto-flag their exact Visual Grammar Map for Revisit!',
                items: WORKBOOK_SAMPLE,
                onGraded: function (loc) {
                  var right = loc.filter(function (x) { return x.ok; }).length;
                  TELC.state.vgmWorkbookScores.bonus01 = Math.max(Number(TELC.state.vgmWorkbookScores.bonus01) || 0, Math.round((right / loc.length) * 100));
                  loc.forEach(function (res, idx) {
                    if (!res.ok && WORKBOOK_SAMPLE[idx]) TELC.state.vgmMapRevisit[WORKBOOK_SAMPLE[idx].map] = true;
                  });
                  TELC.saveState();
                }
              };
              DE.activeConfigs.vgm_wb = wbCfg;
              body = '<div class="space-y-3"><div class="flex justify-between items-center"><span class="tg bg-emerald-100 text-emerald-900">Best Score: ' + (TELC.state.vgmWorkbookScores.bonus01 || 0) + '%</span>' + TELC.umlautBar() + '</div>' + DE.renderFillList(wbCfg) + '</div>';
            } else {
              var revMaps = MAPS.filter(function (m) { return rev[m.code]; }), SS = TELC.StudySource;
              var aiItems = Array.isArray(st.vgmAiReDrillItems) && st.vgmAiReDrillItems.length ? st.vgmAiReDrillItems : null;
              var hasAi = Boolean(aiItems), isLocked = SS ? SS.isLocked('vgm', hasAi) : false;
              var mObj = SS ? SS.get('vgm') : { override:false, preview:false };
              var banner = SS ? SS.renderBanner({
                mod:'vgm', hasCustom:hasAi, allowPreview:false, count:hasAi ? (aiItems.length + ' items') : '',
                fallbackCustomSrc:'📘 Visual Maps AI Re-Drill',
                builtInLabel:'Flagged Visual Maps Queue (' + revMaps.length + ' flagged)',
                hint:'Generate a 6-item AI reinforcement drill directly from your flagged Visual Maps.',
                clearAct:'vgm-rst-ai'
              }) : '';
              var aiHtml = '';
              if (aiItems && !(mObj.override && mObj.preview)) {
                var rCfg = { unitKey:'vgm_redrill', stateKey:'vgmAiReDrillAnswers', source:'Visual Maps AI Re-Drill', title:'✨ Active AI Visual Map Reinforcement Drill (' + aiItems.length + ' Items)', desc:'Generated from your flagged Visual Grammar Maps.', items:aiItems };
                DE.activeConfigs.vgm_redrill = rCfg; aiHtml = DE.renderFillList(rCfg);
              }
              body = '<div class="space-y-3">' +
                '<div class="cd space-y-2.5">' + banner + '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div class="text-xs"><strong class="text-sm text-slate-900">🔁 AI-Linked Revisit Queue (' + revMaps.length + ' Maps Flagged)</strong><p class="text-slate-500 mt-0.5">Every missed item across your Study Hub auto-flags its exact Visual Map here.</p></div>' +
                  (isLocked ? '<button type="button" data-act="ss-tog-override" data-mod="vgm" class="ba">🔓 Unlock to Re-Generate</button>'
                            : '<button type="button" data-act="vgm-gen-ai" class="ba">' + (TELC.isBusy('vgm-ai') ? '⏳ Generating...' : '✨ Generate Targeted AI Drill') + '</button>') +
                '</div></div>' + aiHtml +
                '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' +
                  (revMaps.length ? revMaps.map(function (m) {
                    return '<div class="sc flex items-center justify-between gap-2 text-xs"><div><button type="button" data-act="vgm-pick" data-code="' + m.code + '" class="font-extrabold text-indigo-800 hover:underline text-left">📘 Map ' + m.code + ': ' + esc(m.title) + '</button><div class="text-[11px] text-slate-500">' + esc(m.recap) + '</div></div><button type="button" data-act="vgm-mast" data-code="' + m.code + '" class="bg !py-1 !px-2 !text-[11px] shrink-0">✓ Clear</button></div>';
                  }).join('') : '<div class="cd col-span-full text-center text-xs text-slate-500 py-6">No maps flagged yet! Grade any AI drill or Workbook set to populate your targeted review queue.</div>') +
                '</div></div>';
            }

            return '<div class="space-y-3">' + TELC.renderLegend() + topBar + body +
              (TELC.StudyTelemetry ? TELC.StudyTelemetry.renderModuleFooter('vgm', '📘 Visual Maps (120)') : '') + '</div>';
          }
        };
      }
    });
  })();
