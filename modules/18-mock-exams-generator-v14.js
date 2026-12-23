(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;
    TELC.mockExamHooks = TELC.mockExamHooks || {};

    TELC.registerDefaults({
      mockExamGenLevel: 'B1',
      mockExamGenTheme: ''
    });

    var armedDeleteId = null;

    var LEVEL_SPECS = {
      'A1':    { total: 60,  wMax: 45,  oMax: 15, dual: false, blueprint: '4 blocks: 1) hoeren (kind:"listening", minutes:20, maxPts:15: hv1 mcq 2 plays 5P, hv2 tf 1 play 5P, hv3 mcq 2 plays 5P), 2) lesen (kind:"objective", minutes:25, maxPts:15: lv1 tf 5P, lv2 mcq 5P, lv3 tf 5P), 3) schreiben (kind:"writing", minutes:20, maxPts:15: 1 task minWords:30 register:"Sie" with 3 leitpunkte), 4) sprechen (kind:"oral", prepMinutes:0, minutes:15, maxPts:15: 3 parts 3+6+6P).' },
      'A2':    { total: 60,  wMax: 45,  oMax: 15, dual: false, blueprint: '4 blocks: 1) hoeren (kind:"listening", minutes:20, maxPts:15: hv1 fill 2 plays 5P with accepted array, hv2 mcq 1 play 5P, hv3 matching 2 plays 5P), 2) lesen (kind:"objective", minutes:30, maxPts:15: lv1 mcq 5P, lv2 tf 5P, lv3 matching allowX:true 5P), 3) schreiben (kind:"writing", minutes:20, maxPts:15: 1 task minWords:50 register:"Sie" with 3 leitpunkte), 4) sprechen (kind:"oral", prepMinutes:0, minutes:15, maxPts:15: 3 parts 3+6+6P).' },
      'A2·B1': { total: 240, wMax: 180, oMax: 60, dual: false, blueprint: '4 blocks: 1) lesen_sb (kind:"objective", minutes:60, maxPts:90: lv1 matching 4 items x 7.5P=30P, lv2 mcq passage+4 items x 7.5P=30P, sb1 cloze_mcq passage+6 gaps [9]..[14] x 5P=30P), 2) hoeren (kind:"listening", minutes:30, maxPts:60: hv1 tf 1 play 4x5P=20P, hv2 mcq 2 plays 4x5P=20P, hv3 fill 2 plays 4x5P=20P), 3) schreiben (kind:"writing", minutes:25, maxPts:30: 1 task minWords:75 register:"Sie" with 4 leitpunkte), 4) sprechen (kind:"oral", prepMinutes:0, minutes:15, maxPts:60: 3 parts 15+25+20P).' },
      'B1':    { total: 300, wMax: 225, oMax: 75, dual: true,  blueprint: '4 blocks: 1) lesen_sb (kind:"objective", minutes:90, maxPts:105: lv1 matching 5 texts to 8 headings x5P=25P, lv2 mcq article+5 items x5P=25P, lv3 matching allowX:true 5 situations to 7 ads+x x5P=25P, sb1 cloze_mcq email+5 grammar gaps x3P=15P, sb2 wordbank letter+5 vocab gaps with 8 options a-h x3P=15P), 2) hoeren (kind:"listening", minutes:30, maxPts:75: hv1 tf maxPlays:1 5x5P=25P, hv2 tf maxPlays:2 interview 5x5P=25P, hv3 tf maxPlays:2 announcements 5x5P=25P), 3) schreiben (kind:"writing", minutes:30, maxPts:45: 1 task minWords:85 register:"Sie" with 4 leitpunkte), 4) sprechen (kind:"oral", prepMinutes:20, minutes:15, maxPts:75: 3 parts 15+30+30P, sp2 includes 2 quotes).' },
      'B2':    { total: 300, wMax: 225, oMax: 75, dual: true,  blueprint: '4 blocks: 1) lesen_sb (kind:"objective", minutes:90, maxPts:105: lv1 matching 5x5P=25P, lv2 mcq article+5x5P=25P, lv3 matching allowX:true 5x5P=25P, sb1 cloze_mcq 5x3P=15P, sb2 wordbank 5x3P=15P), 2) hoeren (kind:"listening", minutes:20, maxPts:75: hv1/hv2/hv3 tf ALL strictly maxPlays:1, each 5x5P=25P), 3) schreiben (kind:"writing", minutes:30, maxPts:45: 2 selectable formal tasks [Info-Anfrage & Beschwerde], minWords:150, register:"Sie", 4 leitpunkte each), 4) sprechen (kind:"oral", prepMinutes:20, minutes:15, maxPts:75: 3 parts 25+25+25P).' }
    };

    /* Validate & calibrate points/IDs so AI-generated exams never miscount or crash */
    function normalizeGeneratedExam(raw, lvl, theme) {
      if (!raw || !Array.isArray(raw.blocks) || raw.blocks.length < 3) return null;
      var spec = LEVEL_SPECS[lvl] || LEVEL_SPECS.B1;
      var uid = 'ai_' + lvl.replace(/[^a-z0-9]/gi, '').toLowerCase() + '_' + Date.now();
      var gNum = 1;
      raw.id = uid;
      raw.customAi = true;
      raw.level = lvl;
      raw.title = raw.title || (lvl + ' KI-Übungsprüfung — ' + (theme || 'Alltag & Beruf'));
      raw.subtitle = 'KI-generierte Vollprüfung (' + spec.total + ' Punkte • ' + (spec.dual ? '60%-Doppelhürde' : '60%-Bestehensgrenze') + ')';
      raw.totalPts = spec.total;
      raw.writtenMax = spec.wMax;
      raw.oralMax = spec.oMax;
      raw.dualHurdle = spec.dual;
      raw.passPct = 60;

      raw.blocks.forEach(function (blk, bi) {
        blk.id = blk.id || ('blk_' + bi);
        if (blk.kind === 'objective' || blk.kind === 'listening') {
          var parts = Array.isArray(blk.parts) ? blk.parts : [];
          var rawSum = 0;
          parts.forEach(function (pt, pi) {
            pt.id = uid + '_p' + bi + '_' + pi;
            if (blk.kind === 'listening') {
              pt.maxPlays = lvl === 'B2' ? 1 : (Number(pt.maxPlays) || 2);
              pt.previewSec = Number(pt.previewSec) || 20;
              if (!Array.isArray(pt.tracks) || !pt.tracks.length) {
                pt.tracks = [{ speaker: 'Hörtext', rate: 0.96, pitch: 1.0, text: pt.passage || pt.instructions || 'Hörtext bereit.' }];
              }
            }
            var items = Array.isArray(pt.items) ? pt.items : [];
            pt.ptsEach = Number(pt.ptsEach) || 5;
            items.forEach(function (it, ii) {
              it.id = pt.id + '_i' + ii;
              it.num = gNum++;
              it.ans = String(it.ans || (pt.type === 'tf' ? '+' : 'a')).trim();
              if (pt.type === 'fill' && !Array.isArray(it.accepted)) it.accepted = [it.ans];
            });
            rawSum += items.length * pt.ptsEach;
          });
          var targetMax = Number(blk.maxPts) || rawSum || 30;
          if (rawSum > 0 && Math.abs(rawSum - targetMax) > 0.5) {
            var factor = targetMax / rawSum;
            parts.forEach(function (pt) { pt.ptsEach = Math.round(pt.ptsEach * factor * 100) / 100; });
          }
          blk.maxPts = targetMax;
        } else if (blk.kind === 'writing') {
          blk.maxPts = Number(blk.maxPts) || (lvl === 'B1' || lvl === 'B2' ? 45 : lvl === 'A2·B1' ? 30 : 15);
          blk.minutes = Number(blk.minutes) || 30;
          if (!Array.isArray(blk.tasks) || !blk.tasks.length) {
            blk.tasks = [{ id: uid + '_w1', label: 'Schriftliche Aufgabe (' + lvl + ')', minWords: lvl === 'B2' ? 150 : 80, register: 'Sie', stimulus: 'Schreiben Sie eine formelle Nachricht.', leitpunkte: ['Grund nennen', 'Details erfragen', 'Vorschlag machen', 'Höflicher Schluss'] }];
          }
        } else if (blk.kind === 'oral') {
          blk.maxPts = spec.oMax;
          blk.prepMinutes = (lvl === 'B1' || lvl === 'B2') ? 20 : 0;
          blk.minutes = 15;
          var oParts = Array.isArray(blk.parts) ? blk.parts : [];
          oParts.forEach(function (op, oi) { op.id = uid + '_sp' + (oi + 1); });
        }
      });
      return raw;
    }

    TELC.mockExamHooks.renderLobbyExtra = function () {
      var st = TELC.state;
      var genLvl = st.mockExamGenLevel || 'B1';
      var genTheme = st.mockExamGenTheme || '';
      var customList = Array.isArray(st.mockExamCustomBank) ? st.mockExamCustomBank : [];
      var busy = TELC.isBusy('me-gen-exam');

      var customHtml = !customList.length ? '' :
        '<div class="pt-2.5 border-t border-amber-200/70 space-y-1.5">' +
          '<div class="text-[11px] font-extrabold text-amber-950">🗂️ Ihre gespeicherten KI-Übungsprüfungen (' + customList.length + '):</div>' +
          '<div class="flex flex-wrap gap-1.5">' + customList.map(function (cx) {
            var armed = armedDeleteId === cx.id;
            return '<div class="inline-flex items-center gap-1 bg-white border border-amber-300 rounded-xl px-2.5 py-1 text-xs">' +
              '<span class="tg bg-indigo-600 text-white">' + esc(cx.level) + '</span>' +
              '<button type="button" data-act="me-start" data-id="' + esc(cx.id) + '" data-scope="full" class="font-extrabold text-slate-900 hover:text-indigo-700">' + esc(cx.title) + ' ▶</button>' +
              '<button type="button" data-act="me-export-custom-exam" data-id="' + esc(cx.id) + '" class="ml-1 px-1.5 py-0.5 rounded-lg text-[10px] font-extrabold text-indigo-700 hover:bg-indigo-50" title="KI-Prüfung als JSON-Datei sichern">⬇️</button>' +
              '<button type="button" data-act="me-del-custom-exam" data-id="' + esc(cx.id) + '" class="ml-1 px-1.5 py-0.5 rounded-lg text-[10px] font-extrabold ' + (armed ? 'bg-rose-600 text-white' : 'text-rose-600 hover:bg-rose-50') + '" title="KI-Prüfung löschen">' + (armed ? '✓ Löschen?' : '🗑️') + '</button></div>';
          }).join('') + '</div></div>';

      return '<div class="cd !border-amber-300 bg-amber-50/40 space-y-2.5">' +
        '<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">' +
          '<div class="text-xs"><div class="font-extrabold text-slate-900">✨ KI-Prüfungsgenerator (Unbegrenzte A1–B2 Vollprüfungen)</div>' +
          '<p class="text-slate-600 mt-0.5">Erstellt komplette neue Modelltests inklusive Lesetexten, Sprachbausteinen, Hörtracks, Briefaufgabe &amp; mündlicher Prüfung.</p></div>' +
          '<div class="flex flex-wrap sm:flex-nowrap items-center gap-1.5">' +
            '<select id="me-gen-lvl" class="sl !w-28 shrink-0">' +
              ['A1', 'A2', 'A2·B1', 'B1', 'B2'].map(function (lv) { return '<option value="' + lv + '" ' + (genLvl === lv ? 'selected' : '') + '>Stufe ' + lv + '</option>'; }).join('') +
            '</select>' +
            '<input id="me-gen-theme" type="text" value="' + esc(genTheme) + '" placeholder="Wunschthema (z. B. Beruf, Wohnen, Familie)..." class="in sm:!w-64" />' +
            '<button type="button" data-act="me-gen-ai-exam" class="ba shrink-0" ' + (busy ? 'disabled style="opacity:.6"' : '') + '>' +
              (busy ? '⏳ Generiere Prüfung...' : '✨ Neue KI-Prüfung erstellen') + '</button>' +
          '</div></div>' + customHtml + '</div>';
    };

    document.addEventListener('change', function (ev) {
      if (ev.target && ev.target.id === 'me-gen-lvl') {
        TELC.state.mockExamGenLevel = ev.target.value;
        TELC.saveState();
      }
    });
    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'me-gen-theme') {
        TELC.state.mockExamGenTheme = ev.target.value;
        TELC.saveState();
      }
    });

    TELC.registerActions({
      'me-export-custom-exam': function (el) {
        var id = el.getAttribute('data-id');
        var ex = (TELC.state.mockExamCustomBank || []).filter(function (e) { return e.id === id; })[0];
        if (!ex) return;
        var b = new Blob([JSON.stringify(ex, null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b);
        a.download = (ex.id || 'ai-exam') + '.json';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        TELC.showToast('💾 KI-Prüfung exportiert', 'Als JSON-Datei auf Ihrem Gerät gespeichert.', false);
      },
      'me-del-custom-exam': function (el) {
        var id = el.getAttribute('data-id');
        if (armedDeleteId !== id) {
          armedDeleteId = id;
          TELC.renderStudyStage();
          return;
        }
        armedDeleteId = null;
        TELC.state.mockExamCustomBank = (TELC.state.mockExamCustomBank || []).filter(function (e) { return e.id !== id; });
        if (TELC.state.mockExamActiveId === id) TELC.state.mockExamActiveId = 'b1_m1';
        TELC.saveState(true);
        TELC.showToast('🗑️ KI-Prüfung gelöscht', 'Aus Ihrer Prüfungsbank entfernt.', false);
        TELC.renderStudyStage();
      },
      'me-gen-ai-exam': function () {
        var lvlEl = document.getElementById('me-gen-lvl'), thEl = document.getElementById('me-gen-theme');
        var lvl = (lvlEl && lvlEl.value) || TELC.state.mockExamGenLevel || 'B1';
        var theme = ((thEl && thEl.value) || TELC.state.mockExamGenTheme || '').trim() || 'Alltag, Beruf, Wohnen & Familie in Deutschland';
        var spec = LEVEL_SPECS[lvl] || LEVEL_SPECS.B1;
        armedDeleteId = null;

        var sys = 'Du bist ein erfahrener CEFR/telc-Prüfungsautor. Erstelle eine 100% originale, realistische deutsche Vollprüfung auf Niveau ' + lvl + ' (KEINE Platzhalter!). ' +
          'Halte exakt dieses JSON-Objektschema ein: {"title":"' + lvl + ' KI-Prüfung — Thema","blocks":[ ' +
          'Objektive/Hör-Blöcke: {"id":"lesen_sb|lesen|hoeren","title":"...","minutes":number,"maxPts":number,"kind":"objective|listening","parts":[{"id":"p1","title":"...","instructions":"...","type":"matching|mcq|cloze_mcq|wordbank|tf|fill","ptsEach":number,"allowX":boolean,"maxPlays":number,"passageTitle":"...","passage":"...","options":[["a","..."]],"tracks":[{"speaker":"...","rate":0.96,"pitch":1.0,"text":"..."}],"items":[{"num":1,"prompt":"...(oder context bei Lücken)","opts":[["a","..."],["b","..."],["c","..."]],"ans":"a|+|-|Wort","accepted":["..."],"cat":"Cases|Articles|Conjugation|Word Order|Prepositions|Vocabulary","why":"1-Zeilen-Erklärung"}]}]}, ' +
          'Schreibblock: {"id":"schreiben","title":"Schriftlicher Ausdruck","minutes":number,"maxPts":number,"kind":"writing","tasks":[{"id":"w1","label":"...","minWords":number,"targetWords":"...","register":"Sie","stimulus":"...","leitpunkte":["...","...","...","..."]}]}, ' +
          'Sprechblock: {"id":"sprechen","title":"Mündliche Prüfung","prepMinutes":number,"minutes":15,"maxPts":number,"kind":"oral","parts":[{"id":"sp1","title":"...","maxPts":number,"prompt":"...","quotes":["..."],"cues":["...","..."],"followUp":"..."}]} ]}. Antworte NUR mit validem JSON.';

        var prompt = 'Erstelle jetzt eine vollständige ' + lvl + '-Übungsprüfung (' + spec.total + ' Punkte) zum Schwerpunkt: "' + theme + '".\nStrukturvorgabe: ' + spec.blueprint;

        TELC.callAI({ taskId: 'me-gen-exam', expectJson: true, temp: 0.42, maxTokens: 8192, system: sys, prompt: prompt }, function (json, err) {
          if (err === 'NO_KEY') { TELC.openAiModal(); return; }
          var built = normalizeGeneratedExam(json, lvl, theme);
          if (!built) {
            TELC.showToast('KI-Generator Hinweis', err || 'Prüfungs-JSON konnte nicht vollständig erstellt werden. Bitte erneut versuchen.', false);
            TELC.renderStudyStage();
            return;
          }
          TELC.state.mockExamCustomBank = TELC.state.mockExamCustomBank || [];
          TELC.state.mockExamCustomBank.unshift(built);
          if (TELC.state.mockExamCustomBank.length > 10) {
            TELC.state.mockExamCustomBank.length = 10;
          }
          TELC.state.mockExamLevelFilter = lvl;
          TELC.state.mockExamActiveId = built.id;
          TELC.saveState(true);
          TELC.showToast('✨ Neue ' + lvl + '-Prüfung bereit!', built.title + ' wurde zu Ihrer Prüfungsbank hinzugefügt.', false);
          TELC.renderStudyStage();
        });
      }
    });

    /* Cloud Sync Smart Merge Hook for mockExamCustomBank & mockExamHistory */
    if (TELC.sync && typeof TELC.sync.smartMergeStates === 'function') {
      var prevMerge = TELC.sync.smartMergeStates;
      TELC.sync.smartMergeStates = function (local, remote) {
        var merged = prevMerge(local, remote);
        var seenEx = {}, bank = [];
        [].concat((local && local.mockExamCustomBank) || [], (remote && remote.mockExamCustomBank) || []).forEach(function (ex) {
          if (ex && ex.id && !seenEx[ex.id]) { seenEx[ex.id] = true; bank.push(ex); }
        });
        merged.mockExamCustomBank = bank;

        var seenHist = {}, hist = [];
        [].concat((local && local.mockExamHistory) || [], (remote && remote.mockExamHistory) || []).forEach(function (h) {
          if (!h) return;
          var sig = (h.examId || '') + '|' + (h.date || '') + '|' + (h.totalPts || 0) + '|' + (h.scope || 'full');
          if (!seenHist[sig]) { seenHist[sig] = true; hist.push(h); }
        });
        merged.mockExamHistory = hist.slice(0, 25);
        return merged;
      };
    }
  })();
