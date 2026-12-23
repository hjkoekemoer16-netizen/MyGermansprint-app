(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc, normAns = TELC.normAns;

    TELC.registerDefaults({
      mockExamLevelFilter: 'ALL',
      mockExamActiveId: 'b1_m1',
      mockExamStrictMode: true,
      mockExamRun: null,
      mockExamHistory: [],
      mockExamCustomBank: []
    });

    TELC.mockExamHooks = TELC.mockExamHooks || {};

    function getAllExams() {
      var builtIn = TELC.loadPack('cefr-mock-exams', function (raw) {
        try { return JSON.parse(raw); } catch (e) { return []; }
      }) || [];
      var custom = Array.isArray(TELC.state.mockExamCustomBank) ? TELC.state.mockExamCustomBank : [];
      return builtIn.concat(custom);
    }

    function findExam(id) {
      var all = getAllExams();
      return all.filter(function (e) { return e.id === id; })[0] || all[0] || null;
    }

    function getActiveBlocks(exam, run) {
      if (!exam) return [];
      if (!run || run.scope === 'full') return exam.blocks;
      return exam.blocks.filter(function (b) { return b.id === run.scope; });
    }

    function fmtClock(sec) {
      var s = Math.max(0, Math.floor(Number(sec) || 0));
      var m = Math.floor(s / 60), r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    }

    var previewTimer = null, activeSpeechRec = null, confirmSubmitArmed = false;

    function stopAudioAndMic() {
      if (previewTimer) { clearInterval(previewTimer); previewTimer = null; }
      try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
      try { if (activeSpeechRec) { activeSpeechRec.stop(); activeSpeechRec = null; } } catch (e) {}
    }

    function startBlockClock(run, block) {
      if (!block) return;
      if (block.kind === 'oral' && Number(block.prepMinutes) > 0) {
        run.oralPhase = 'prep';
        run.remSec = Math.round(Number(block.prepMinutes) * 60);
        run.totalSec = run.remSec;
      } else {
        run.oralPhase = 'exam';
        run.remSec = Math.round((Number(block.minutes) || 20) * 60);
        run.totalSec = run.remSec;
      }
    }

    function countBlockMissing(block, run) {
      var miss = 0;
      if (!block || !run) return 0;
      if (block.kind === 'objective' || block.kind === 'listening') {
        (block.parts || []).forEach(function (pt) {
          (pt.items || []).forEach(function (it) {
            if (!String((run.answers || {})[it.id] || '').trim()) miss++;
          });
        });
      } else if (block.kind === 'writing') {
        (block.formFields || []).forEach(function (f) {
          if (!String((run.formAnswers || {})[f.id] || '').trim()) miss++;
        });
        if (!String(run.writeText || '').trim()) miss++;
      } else if (block.kind === 'oral') {
        (block.parts || []).forEach(function (pt) {
          if (!String((run.oralTexts || {})[pt.id] || '').trim()) miss++;
        });
      }
      return miss;
    }

    /* Deterministic Objective + Heuristic Fallback Grader (Upgraded by Part 3 AI Hook) */
    function buildDeterministicReport(exam, run) {
      var secScores = {}, writtenPts = 0, oralPts = 0, corrs = [];
      (exam.blocks || []).forEach(function (blk) {
        if (run.scope !== 'full' && blk.id !== run.scope) return;
        var earned = 0;
        if (blk.kind === 'objective' || blk.kind === 'listening') {
          (blk.parts || []).forEach(function (pt) {
            var optMap = {};
            (pt.options || []).forEach(function (o) { optMap[o[0]] = o[1]; });
            (pt.items || []).forEach(function (it) {
              var u = String((run.answers || {})[it.id] || '').trim();
              var ok = false;
              if (pt.type === 'fill' && Array.isArray(it.accepted)) {
                ok = it.accepted.some(function (a) { return normAns(u) === normAns(a); });
              } else {
                ok = normAns(u) === normAns(it.ans);
              }
              if (ok) earned += Number(pt.ptsEach) || 0;
              else {
                var ansDisp = optMap[it.ans] ? (it.ans + ' (' + optMap[it.ans] + ')') : it.ans;
                corrs.push({
                  category: it.cat || 'Grammar',
                  original: '#' + it.num + ': ' + (u || '(leer)'),
                  correctedTagged: '#' + it.num + ': {y:' + ansDisp + '}',
                  correctedPlain: '#' + it.num + ': ' + ansDisp,
                  quizPrompt: '[' + pt.title + ' #' + it.num + '] ' + (it.context || it.prompt),
                  quizAnswer: String(it.ans),
                  explanation: it.why || 'Prüfungsschlüssel beachten.'
                });
              }
            });
          });
          writtenPts += earned;
        } else if (blk.kind === 'writing') {
          var formPts = 0;
          (blk.formFields || []).forEach(function (f) {
            var fv = String((run.formAnswers || {})[f.id] || '').trim();
            var fOk = Array.isArray(f.accepted) ? f.accepted.some(function (a) { return normAns(fv) === normAns(a); }) : Boolean(fv);
            if (fOk) formPts += Number(f.pts) || 1;
            else corrs.push({ category: 'Vocabulary', original: f.label + ': ' + (fv || '(leer)'), correctedTagged: f.label + ': {y:' + ((f.accepted && f.accepted[0]) || 'vollständig ausfüllen') + '}', correctedPlain: (f.accepted && f.accepted[0]) || '', quizPrompt: 'Formularfeld ' + f.label + ' (' + (f.cue || '') + ')', quizAnswer: (f.accepted && f.accepted[0]) || '', explanation: 'Formularangabe laut Aufgabenstellung prüfen.' });
          });
          var task = (blk.tasks || [])[run.writeTaskIdx || 0] || { minWords: 80, leitpunkte: [], register: 'Sie' };
          var txt = String(run.writeText || '').trim();
          var wc = txt ? txt.split(/\s+/).length : 0;
          var remMax = Math.max(0, (Number(blk.maxPts) || 45) - ((blk.formFields || []).length));
          if (!txt) {
            earned = formPts;
          } else {
            var ratio = Math.min(1, wc / Math.max(25, Number(task.minWords) || 80));
            var hasConn = /\b(weil|obwohl|deshalb|damit|falls|sodass|trotzdem|jedoch)\b/i.test(txt);
            var regBad = task.register === 'Sie' && /\b(dein|deine|dir|dich|du)\b/i.test(txt);
            var rawW = remMax * (0.58 * ratio + 0.24 + (hasConn ? 0.14 : 0) - (regBad ? 0.16 : 0));
            earned = formPts + Math.round(Math.max(0, Math.min(remMax, rawW)) * 2) / 2;
            if (regBad) corrs.push({ category: 'Grammar', original: 'du/dein im formellen Schreiben', correctedTagged: 'Höfliche {y:Sie/Ihr}-Anrede verwenden', correctedPlain: 'Sie/Ihr verwenden', quizPrompt: 'Formelle Anrede im Brief an Unbekannte: ___ (du / Sie)', quizAnswer: 'Sie', explanation: 'Formelle/halbformelle Prüfungsbriefe verlangen konsequente Sie-Form.' });
          }
          writtenPts += earned;
        } else if (blk.kind === 'oral') {
          (blk.parts || []).forEach(function (pt) {
            var sp = String((run.oralTexts || {})[pt.id] || '').trim();
            var swc = sp ? sp.split(/\s+/).length : 0;
            if (swc > 0) {
              var sRatio = Math.min(1, swc / 28);
              var sConn = /\b(meiner meinung|einerseits|andererseits|vorschlag|halten sie|weil|obwohl|könnten wir)\b/i.test(sp);
              earned += Math.round(Math.min(pt.maxPts, pt.maxPts * (0.62 * sRatio + 0.22 + (sConn ? 0.14 : 0))) * 2) / 2;
            }
          });
          oralPts += earned;
        }
        secScores[blk.id] = { title: blk.title, earned: Math.round(earned * 10) / 10, max: blk.maxPts, kind: blk.kind };
      });

      var totalEarned = Math.round((writtenPts + oralPts) * 10) / 10;
      var wNeed = Math.round((exam.writtenMax || 225) * 0.6 * 10) / 10;
      var oNeed = Math.round((exam.oralMax || 75) * 0.6 * 10) / 10;
      var passed = false, gradeBand = 'Nicht bestanden';
      if (exam.level === 'A2·B1') {
        var pctScaled = (totalEarned / (exam.totalPts || 240)) * 100;
        passed = pctScaled >= 45;
        gradeBand = pctScaled >= 65 ? 'Zertifikat B1 erreicht' : pctScaled >= 45 ? 'Zertifikat A2 erreicht' : 'Unter A2 (Nicht bestanden)';
      } else if (exam.dualHurdle) {
        var wOk = writtenPts >= wNeed, oOk = oralPts >= oNeed;
        passed = (run.scope === 'full') ? (wOk && oOk) : (totalEarned >= (secScores[run.scope] ? secScores[run.scope].max * 0.6 : 0));
        if (passed) {
          var p300 = (totalEarned / (exam.totalPts || 300)) * 300;
          gradeBand = p300 >= 270 ? 'Sehr gut (1)' : p300 >= 240 ? 'Gut (2)' : p300 >= 210 ? 'Befriedigend (3)' : 'Ausreichend (4)';
        } else if (run.scope === 'full') {
          gradeBand = (!wOk && !oOk) ? 'Nicht bestanden (Schriftlich & Mündlich < 60%)' : !wOk ? 'Nicht bestanden (Schriftliche 60%-Hürde verfehlt)' : 'Nicht bestanden (Mündliche 60%-Hürde verfehlt)';
        }
      } else {
        var effMax = run.scope === 'full' ? (exam.totalPts || 60) : ((secScores[run.scope] && secScores[run.scope].max) || 60);
        passed = totalEarned >= effMax * 0.6;
        gradeBand = passed ? 'Bestanden (≥ 60%)' : 'Nicht bestanden (< 60%)';
      }

      return {
        examId: exam.id, level: exam.level, examTitle: exam.title, scope: run.scope,
        date: new Date().toLocaleDateString('de-DE'),
        writtenPts: Math.round(writtenPts * 10) / 10, writtenMax: exam.writtenMax, writtenNeed: wNeed,
        oralPts: Math.round(oralPts * 10) / 10, oralMax: exam.oralMax, oralNeed: oNeed,
        totalPts: totalEarned, totalMax: run.scope === 'full' ? exam.totalPts : ((secScores[run.scope] && secScores[run.scope].max) || exam.totalPts),
        passed: passed, gradeBand: gradeBand, aiGraded: false,
        examinerNote: 'Deterministische Auswertung der Lösungsbögen + Regelprüfung. Verbinden Sie Ihren Gemini-Key (und Patch 3) für die strenge Zwei-Prüfer-Rubrik.',
        sections: secScores, corrections: corrs
      };
    }

    function finalizeExam() {
      stopAudioAndMic();
      var run = TELC.state.mockExamRun; if (!run || run.finished) return;
      var exam = findExam(run.examId); if (!exam) return;
      run.finished = true; confirmSubmitArmed = false;
      var detReport = buildDeterministicReport(exam, run);

      var completeFinalize = function (finalReport) {
        var logged = TELC.logCorrections('Mock Exam: ' + exam.title, finalReport.corrections || []);
        finalReport.loggedCount = logged.length;
        delete finalReport.corrections; delete finalReport.extraHtml;
        run.report = finalReport;
        TELC.state.mockExamHistory = TELC.state.mockExamHistory || [];
        TELC.state.mockExamHistory.unshift(finalReport);
        if (TELC.state.mockExamHistory.length > 25) TELC.state.mockExamHistory.length = 25;
        TELC.saveState(true);
        TELC.showToast(finalReport.passed ? '🏆 Prüfung Bestanden!' : '📋 Ergebnisübersicht bereit', finalReport.gradeBand + ' • ' + finalReport.loggedCount + ' Fehler im Vault gespeichert.', false);
        TELC.renderStudyStage();
      };

      if (typeof TELC.mockExamHooks.gradeAttempt === 'function') {
        TELC.mockExamHooks.gradeAttempt(exam, run, detReport, completeFinalize);
      } else {
        completeFinalize(detReport);
      }
    }

    function advanceOrFinishBlock(autoExpired) {
      stopAudioAndMic();
      confirmSubmitArmed = false;
      var run = TELC.state.mockExamRun; if (!run || run.finished) return;
      var exam = findExam(run.examId); if (!exam) return;
      var blocks = getActiveBlocks(exam, run);
      var cur = blocks[run.blockIdx] || blocks[0];
      if (cur && cur.kind === 'oral' && run.oralPhase === 'prep') {
        run.oralPhase = 'exam';
        run.remSec = Math.round((Number(cur.minutes) || 15) * 60);
        run.totalSec = run.remSec;
        TELC.saveState();
        TELC.showToast('🎙️ Mündliche Prüfung startet', 'Vorbereitungszeit beendet — Sie haben jetzt ' + (cur.minutes || 15) + ' Minuten.', false);
        TELC.renderStudyStage();
        return;
      }
      if (cur) { run.lockedBlocks = run.lockedBlocks || {}; run.lockedBlocks[cur.id] = true; }
      if (run.blockIdx + 1 < blocks.length) {
        run.blockIdx++;
        startBlockClock(run, blocks[run.blockIdx]);
        TELC.saveState();
        TELC.showToast(autoExpired ? '⏰ Zeit abgelaufen — Nächster Teil' : '🔒 Teil abgegeben', 'Weiter mit: ' + blocks[run.blockIdx].title, false);
        TELC.renderStudyStage();
      } else {
        finalizeExam();
      }
    }

    /* Non-Thrashing 1s Exam Countdown Ticker */
    var tickCounter = 0;
    setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      var run = TELC.state.mockExamRun;
      if (!run || run.finished || run.paused) return;
      run.remSec = Math.max(0, (Number(run.remSec) || 0) - 1);
      tickCounter++;
      if (tickCounter % 10 === 0) TELC.saveState();
      try {
        var ro = document.getElementById('me-timer-readout');
        var bar = document.getElementById('me-timer-bar');
        if (ro) ro.textContent = fmtClock(run.remSec);
        if (bar && run.totalSec > 0) {
          bar.style.width = Math.min(100, Math.round(((run.totalSec - run.remSec) / run.totalSec) * 100)) + '%';
        }
      } catch (e) {}
      if (run.remSec <= 0) advanceOrFinishBlock(true);
    }, 1000);

    function playListeningPart(part) {
      var run = TELC.state.mockExamRun; if (!run || run.finished) return;
      run.audioPlays = run.audioPlays || {};
      var used = Number(run.audioPlays[part.id]) || 0;
      if (run.strict && used >= (Number(part.maxPlays) || 1)) {
        TELC.showToast('Hördurchgang gesperrt', 'Im Prüfungsmodus sind maximal ' + part.maxPlays + ' Durchgänge erlaubt.', false);
        return;
      }
      stopAudioAndMic();
      run.audioPlays[part.id] = used + 1;
      TELC.saveState();

      var statusEl = document.getElementById('me-audio-status-' + part.id);
      var speakTracks = function () {
        if (!('speechSynthesis' in window)) {
          if (statusEl) statusEl.textContent = '⚠️ Browser unterstützt keine Sprachausgabe.';
          return;
        }
        var tracks = part.tracks || [], idx = 0;
        var nextTrack = function () {
          if (idx >= tracks.length) {
            if (statusEl) statusEl.textContent = '✓ Hördurchgang ' + run.audioPlays[part.id] + '/' + part.maxPlays + ' abgeschlossen.';
            TELC.renderStudyStage();
            return;
          }
          var tr = tracks[idx++];
          if (statusEl) statusEl.textContent = '🔊 Läuft (' + run.audioPlays[part.id] + '/' + part.maxPlays + '): ' + tr.speaker + ' …';
          var u = new SpeechSynthesisUtterance(tr.text);
          u.lang = 'de-DE'; u.rate = tr.rate || 0.96; u.pitch = tr.pitch || 1.0;
          u.onend = function () { setTimeout(nextTrack, 650); };
          u.onerror = function () { nextTrack(); };
          window.speechSynthesis.speak(u);
        };
        nextTrack();
      };

      run.previewDone = run.previewDone || {};
      if (!run.previewDone[part.id] && Number(part.previewSec) > 0) {
        var left = run.strict ? Number(part.previewSec) : 8;
        run.previewDone[part.id] = true;
        if (statusEl) statusEl.textContent = '⏳ Lesepause vor Hörbeginn: ' + left + 's (Aufgaben lesen!) …';
        previewTimer = setInterval(function () {
          left--;
          if (left <= 0) {
            clearInterval(previewTimer); previewTimer = null;
            speakTracks();
          } else if (statusEl) {
            statusEl.textContent = '⏳ Lesepause vor Hörbeginn: ' + left + 's (Aufgaben lesen!) …';
          }
        }, 1000);
      } else {
        speakTracks();
      }
    }

    function toggleOralMic(partId) {
      var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) {
        TELC.showToast('Mikrofon-Diktat nicht verfügbar', 'Bitte tippen Sie Ihre gesprochenen Sätze direkt in das Protokollfeld.', false);
        return;
      }
      if (activeSpeechRec) { stopAudioAndMic(); TELC.renderStudyStage(); return; }
      try {
        var rec = new Rec();
        rec.lang = 'de-DE'; rec.continuous = true; rec.interimResults = false;
        activeSpeechRec = rec;
        rec.onresult = function (ev) {
          var run = TELC.state.mockExamRun; if (!run) return;
          var chunk = '';
          for (var i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) chunk += ev.results[i][0].transcript + ' ';
          }
          if (chunk.trim()) {
            run.oralTexts = run.oralTexts || {};
            run.oralTexts[partId] = ((run.oralTexts[partId] || '').trim() + ' ' + chunk.trim()).trim();
            TELC.saveState();
            var ta = document.getElementById('me-oral-ta-' + partId);
            if (ta) ta.value = run.oralTexts[partId];
          }
        };
        rec.onend = function () { activeSpeechRec = null; };
        rec.start();
        TELC.showToast('🎙️ Mikrofon aktiv (de-DE)', 'Sprechen Sie jetzt auf Deutsch — Ihr Text wird ins Prüfungsprotokoll übertragen.', false);
      } catch (e) { activeSpeechRec = null; }
    }

    function renderBookletPart(pt, run) {
      var ans = run.answers || {};
      var head = '<div class="space-y-2 pb-3 border-b border-slate-200">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><h4 class="text-sm font-extrabold text-slate-900">' + esc(pt.title) + '</h4>' +
        '<span class="tg bg-slate-100 text-slate-700">' + pt.ptsEach + ' P. pro Aufgabe</span></div>' +
        '<p class="text-xs text-slate-600 italic">' + esc(pt.instructions) + '</p></div>';

      var hasAudio = Array.isArray(pt.tracks) && pt.tracks.length > 0;
      var used = Number((run.audioPlays || {})[pt.id]) || 0;
      var maxP = Number(pt.maxPlays) || 1;
      var lockedPlay = run.strict && used >= maxP;
      var audioBar = !hasAudio ? '' : '<div class="sc !bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">' +
        '<div class="text-xs"><div class="font-extrabold text-amber-300">🎧 Hörtext-Steuerung (' + used + '/' + maxP + ' Durchgänge)</div>' +
        '<div id="me-audio-status-' + esc(pt.id) + '" class="text-[11px] text-slate-300 mt-0.5">Bereit — lesen Sie zuerst die Aufgaben.</div></div>' +
        '<div class="flex gap-1.5"><button type="button" data-act="me-play-audio" data-pid="' + esc(pt.id) + '" class="bp" ' + (lockedPlay ? 'disabled style="opacity:.45"' : '') + '>▶ Hörtext starten</button>' +
        '<button type="button" data-act="me-stop-audio" class="bg !bg-slate-800 !text-white !border-slate-700">⏹ Stop</button></div></div>';

      if (pt.type === 'tf') {
        var passTf = pt.passage ? '<div class="sc space-y-1">' + (pt.passageTitle ? '<div class="text-xs font-extrabold text-indigo-900">' + esc(pt.passageTitle) + '</div>' : '') + '<div class="text-xs leading-relaxed whitespace-pre-wrap">' + esc(pt.passage) + '</div></div>' : '';
        var tfRows = (pt.items || []).map(function (it) {
          var cur = ans[it.id] || '';
          return '<div class="sc flex items-center justify-between gap-3 text-xs"><div class="font-semibold"><span class="font-mono font-extrabold text-indigo-700 mr-1.5">' + it.num + '.</span>' + esc(it.prompt) + '</div>' +
            '<div class="flex gap-1.5 shrink-0">' +
              '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="+" class="me-bub ' + (cur === '+' ? 'is-on' : '') + '">+ Richtig</button>' +
              '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="-" class="me-bub ' + (cur === '-' ? 'is-on' : '') + '">– Falsch</button></div></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + passTf + '<div class="space-y-2">' + tfRows + '</div></div>';
      }

      if (pt.type === 'matching' || pt.type === 'wordbank') {
        var usedVals = {};
        (pt.items || []).forEach(function (it) { if (ans[it.id] && ans[it.id] !== 'x') usedVals[ans[it.id]] = true; });
        var optPool = '<div class="sc grid grid-cols-1 ' + (pt.type === 'wordbank' ? 'sm:grid-cols-3' : 'sm:grid-cols-2') + ' gap-1.5 text-xs">' +
          (pt.options || []).map(function (o) {
            var struck = usedVals[o[0]] ? 'line-through opacity-55' : '';
            return '<div class="' + struck + '"><span class="font-mono font-extrabold text-indigo-700 mr-1">' + esc(o[0]) + ')</span>' + esc(o[1]) + '</div>';
          }).join('') + '</div>';
        var passageHtml = pt.passage ? '<div class="sc text-xs leading-relaxed whitespace-pre-wrap font-medium">' + esc(pt.passage) + '</div>' : '';
        var mRows = (pt.items || []).map(function (it) {
          var cur = ans[it.id] || '';
          return '<div class="sc flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">' +
            '<div><span class="font-mono font-extrabold text-indigo-700 mr-1.5">[' + it.num + ']</span>' + esc(it.prompt || it.context || '') + '</div>' +
            '<select data-me-sel="' + esc(it.id) + '" class="sl !w-28 shrink-0 font-mono"><option value="">— Wahl —</option>' +
              (pt.options || []).map(function (o) { return '<option value="' + esc(o[0]) + '" ' + (cur === o[0] ? 'selected' : '') + '>' + esc(o[0]) + '</option>'; }).join('') +
            '</select></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + passageHtml + optPool + '<div class="space-y-2">' + mRows + '</div></div>';
      }

      if (pt.type === 'mcq' || pt.type === 'cloze_mcq') {
        var pass = pt.passage ? '<div class="sc space-y-1"><div class="text-xs font-extrabold text-indigo-900">' + esc(pt.passageTitle || 'Lesetext') + '</div><div class="text-xs leading-relaxed whitespace-pre-wrap">' + esc(pt.passage) + '</div></div>' : '';
        var qRows = (pt.items || []).map(function (it) {
          var cur = ans[it.id] || '';
          return '<div class="sc space-y-2 text-xs"><div class="font-extrabold"><span class="font-mono text-indigo-700 mr-1.5">' + it.num + '.</span>' + esc(it.prompt || it.context || '') + '</div>' +
            '<div class="flex flex-col gap-1.5">' + (it.opts || []).map(function (o) {
              var on = cur === o[0];
              return '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="' + esc(o[0]) + '" class="text-left p-2 rounded-xl border transition flex items-center gap-2 ' + (on ? 'border-indigo-600 bg-indigo-50/80 font-extrabold text-indigo-950' : 'border-slate-200 bg-white') + '">' +
                '<span class="me-bub ' + (on ? 'is-on' : '') + '">' + esc(o[0]) + '</span><span>' + esc(o[1]) + '</span></button>';
            }).join('') + '</div></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + pass + '<div class="space-y-2">' + qRows + '</div></div>';
      }

      if (pt.type === 'fill') {
        var fRows = (pt.items || []).map(function (it) {
          return '<div class="sc space-y-1 text-xs"><div class="font-bold"><span class="font-mono text-indigo-700 mr-1">' + it.num + '.</span>' + esc(it.prompt) + '</div>' +
            '<input type="text" data-me-fill="' + esc(it.id) + '" value="' + esc(ans[it.id] || '') + '" placeholder="Notiz eintragen..." class="in" /></div>';
        }).join('');
        return '<div class="me-booklet space-y-3">' + head + audioBar + fRows + '</div>';
      }
      return '';
    }

    function renderAnswerSheet(block, run) {
      var miss = countBlockMissing(block, run);
      var rows = '';
      if (block.kind === 'objective' || block.kind === 'listening') {
        rows = (block.parts || []).map(function (pt) {
          return '<div class="space-y-1"><div class="text-[10px] font-extrabold uppercase text-amber-900">' + esc(pt.title.split(' (')[0]) + '</div>' +
            '<div class="grid grid-cols-2 gap-1">' + (pt.items || []).map(function (it) {
              var cur = (run.answers || {})[it.id] || '';
              if (pt.type === 'mcq' || pt.type === 'cloze_mcq') {
                return '<div class="flex items-center justify-between bg-white/80 border border-amber-200 rounded-lg px-1.5 py-1 text-[11px]"><span class="font-mono font-extrabold">' + it.num + '</span><div class="flex gap-1">' +
                  (it.opts ? it.opts.map(function (o) { return o[0]; }) : ['a','b','c']).map(function (k) { return '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="' + k + '" class="me-bub !min-w-[22px] !h-[22px] !px-1 !text-[10px] ' + (cur === k ? 'is-on' : '') + '">' + k + '</button>'; }).join('') + '</div></div>';
              }
              if (pt.type === 'tf') {
                return '<div class="flex items-center justify-between bg-white/80 border border-amber-200 rounded-lg px-1.5 py-1 text-[11px]"><span class="font-mono font-extrabold">' + it.num + '</span><div class="flex gap-1">' +
                  ['+','-'].map(function (k) { return '<button type="button" data-act="me-ans" data-id="' + esc(it.id) + '" data-v="' + k + '" class="me-bub !min-w-[24px] !h-[22px] !px-1 !text-[10px] ' + (cur === k ? 'is-on' : '') + '">' + k + '</button>'; }).join('') + '</div></div>';
              }
              return '<div class="flex items-center justify-between bg-white/80 border border-amber-200 rounded-lg px-2 py-1 text-[11px]"><span class="font-mono font-extrabold">' + it.num + '</span><span class="font-mono font-extrabold ' + (cur ? 'text-indigo-700' : 'text-rose-500') + '">' + esc(cur || '—') + '</span></div>';
            }).join('') + '</div></div>';
        }).join('');
      } else if (block.kind === 'writing') {
        var wc = String(run.writeText || '').trim() ? String(run.writeText || '').trim().split(/\s+/).length : 0;
        rows = '<div class="text-xs space-y-1.5"><div class="font-bold">Schreibbogen-Status: <span class="font-mono text-indigo-700">' + wc + ' Wörter</span></div>' +
          ((block.tasks || []).length > 1 ? '<div class="text-[11px]">Gewählte Aufgabe: <strong>Aufgabe ' + ((run.writeTaskIdx || 0) + 1) + '</strong></div>' : '') + '</div>';
      } else {
        rows = '<div class="text-xs">Phase: <strong>' + (run.oralPhase === 'prep' ? 'Vorbereitungsraum (20 Min.)' : 'Prüfungsgespräch (15 Min.)') + '</strong></div>';
      }

      var submitLbl = (block.kind === 'oral' && run.oralPhase === 'prep') ? '▶ Vorbereitung beenden & Prüfung starten' : '🔒 Teil abgeben & weiter';
      return '<aside class="me-sheet me-sheet-sticky space-y-3">' +
        '<div class="flex items-center justify-between border-b border-amber-300 pb-2"><div><div class="text-[10px] font-extrabold uppercase tracking-wider text-amber-900">Antwortbogen • Markierungsfeld</div>' +
        '<div class="text-xs font-extrabold text-slate-900">' + esc(block.title) + '</div></div>' +
        '<span class="tg ' + (miss ? 'bg-amber-200 text-amber-950' : 'bg-emerald-200 text-emerald-950') + '">' + (miss ? (miss + ' offen') : '✓ Vollständig') + '</span></div>' +
        '<div class="space-y-2.5 max-h-[52vh] overflow-y-auto pr-1">' + rows + '</div>' +
        (confirmSubmitArmed && miss > 0
          ? '<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-300 space-y-2 text-xs"><div class="font-extrabold text-rose-900">Noch ' + miss + ' unmarkierte Aufgabe(n)! Trotzdem verbindlich abgeben?</div><div class="flex gap-1.5"><button type="button" data-act="me-submit-confirm" class="br flex-1">Ja, jetzt abgeben</button><button type="button" data-act="me-submit-cancel" class="bg">Zurück</button></div></div>'
          : '<button type="button" data-act="me-submit-block" class="bp w-full !py-2.5">' + submitLbl + '</button>') +
      '</aside>';
    }

    function renderActiveExam(exam, run) {
      var blocks = getActiveBlocks(exam, run);
      var block = blocks[run.blockIdx] || blocks[0];
      var pct = run.totalSec > 0 ? Math.min(100, Math.round(((run.totalSec - run.remSec) / run.totalSec) * 100)) : 0;

      var timerBar = '<div class="bg-slate-900 text-white rounded-2xl p-3.5 border border-indigo-500/50 shadow-md space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div><div class="flex items-center gap-1.5"><span class="tg bg-amber-400 text-slate-950">' + esc(exam.level) + '</span>' +
          '<span class="text-xs font-extrabold">' + esc(exam.title) + '</span>' +
          '<span class="tg ' + (run.strict ? 'bg-rose-500/30 text-rose-200 border border-rose-400/40' : 'bg-emerald-500/20 text-emerald-200') + '">' + (run.strict ? '🔒 Strenger Prüfungsmodus' : '🌿 Übungsmodus') + '</span></div>' +
          '<div class="text-[11px] text-indigo-200 mt-0.5">Abschnitt ' + (run.blockIdx + 1) + '/' + blocks.length + ': ' + esc(block.title) + (block.kind === 'oral' ? (' (' + (run.oralPhase === 'prep' ? 'Vorbereitung' : 'Prüfung') + ')') : '') + '</div></div>' +
          '<div class="flex items-center gap-2"><span id="me-timer-readout" class="font-mono text-2xl font-extrabold text-amber-300">' + fmtClock(run.remSec) + '</span>' +
            (!run.strict ? '<button type="button" data-act="me-pause" class="bg !bg-slate-800 !text-white !border-slate-700">' + (run.paused ? '▶ Weiter' : '⏸ Pause') + '</button>' : '') +
            '<button type="button" data-act="me-abort" class="br !py-1.5 !px-2.5">Abbrechen</button></div></div>' +
        '<div class="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden"><div id="me-timer-bar" class="bg-amber-400 h-full" style="width:' + pct + '%"></div></div></div>';

      var leftCol = '';
      if (block.kind === 'objective' || block.kind === 'listening') {
        leftCol = '<div class="space-y-4">' + (block.parts || []).map(function (pt) { return renderBookletPart(pt, run); }).join('') + '</div>';
      } else if (block.kind === 'writing') {
        var tasks = block.tasks || [];
        var tIdx = Math.min(tasks.length - 1, run.writeTaskIdx || 0);
        var curTask = tasks[tIdx];
        var wc = String(run.writeText || '').trim() ? String(run.writeText || '').trim().split(/\s+/).length : 0;
        var formHtml = !(block.formFields && block.formFields.length) ? '' :
          '<div class="sc space-y-2"><div class="text-xs font-extrabold">Teil 1: Formular ausfüllen</div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
          block.formFields.map(function (f) {
            return '<label class="text-xs"><span class="font-bold block mb-0.5">' + esc(f.label) + ' <span class="text-slate-500">(' + esc(f.cue || '') + ')</span></span><input type="text" data-me-form="' + esc(f.id) + '" value="' + esc((run.formAnswers || {})[f.id] || '') + '" class="in" /></label>';
          }).join('') + '</div></div>';
        var taskPicker = tasks.length <= 1 ? '' : '<div class="flex flex-wrap gap-1.5">' + tasks.map(function (tk, i) {
          return '<button type="button" data-act="me-pick-wtask" data-i="' + i + '" class="' + (i === tIdx ? 'bp' : 'bg') + '">Aufgabe ' + (i + 1) + ' wählen: ' + esc(tk.label) + '</button>';
        }).join('') + '</div>';
        leftCol = '<div class="me-booklet space-y-3">' + formHtml + taskPicker +
          '<div class="sc space-y-2"><div class="flex justify-between items-center"><span class="tg bg-indigo-600 text-white">' + esc(curTask.label) + '</span><span class="text-[11px] font-bold text-slate-600">Richtwert: ' + esc(curTask.targetWords || (curTask.minWords + '+')) + ' Wörter</span></div>' +
          '<div class="text-xs whitespace-pre-wrap leading-relaxed">' + esc(curTask.stimulus) + '</div>' +
          '<div class="pt-1"><div class="text-xs font-extrabold mb-1">Bearbeiten Sie alle Leitpunkte:</div><ul class="list-disc pl-5 text-xs space-y-0.5">' +
          (curTask.leitpunkte || []).map(function (lp) { return '<li>' + esc(lp) + '</li>'; }).join('') + '</ul></div></div>' +
          '<div class="flex flex-wrap justify-between items-center gap-2">' + TELC.umlautBar() + '<span id="me-write-wc" class="tg bg-slate-100 text-slate-800">' + wc + ' Wörter</span></div>' +
          '<textarea id="me-write-ta" rows="12" placeholder="Schreiben Sie hier Ihren Prüfungsbrief..." class="ta me-lined !text-sm">' + esc(run.writeText || '') + '</textarea></div>';
      } else if (block.kind === 'oral') {
        if (run.oralPhase === 'prep') {
          leftCol = '<div class="me-booklet space-y-3"><div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-semibold text-amber-950">📝 Vorbereitungsraum (' + block.prepMinutes + ' Min.): Machen Sie sich kurze Stichpunkte zu Teil 1–3. Ganze Sätze ablesen ist in der Prüfung nicht erlaubt; Hilfsmittel/Wörterbücher sind gesperrt.</div>' +
            (block.parts || []).map(function (pt) {
              return '<div class="sc space-y-1 text-xs"><div class="font-extrabold text-indigo-900">' + esc(pt.title) + '</div><p>' + esc(pt.prompt) + '</p>' +
                (pt.quotes ? '<div class="space-y-1 italic text-slate-700">' + pt.quotes.map(esc).join('<br/>') + '</div>' : '') +
                '<div class="text-[11px] text-slate-500">Punkte: ' + (pt.cues || []).map(esc).join(' • ') + '</div></div>';
            }).join('') +
            '<div><label class="text-xs font-extrabold block mb-1">Mein Notizzettel (Stichpunkte für das Prüfungsgespräch):</label>' +
            '<textarea id="me-prep-ta" rows="6" placeholder="Stichpunkte notieren..." class="ta">' + esc(run.oralPrepNotes || '') + '</textarea></div></div>';
        } else {
          leftCol = '<div class="me-booklet space-y-3">' +
            (run.oralPrepNotes ? '<div class="sc !bg-amber-50/70 !border-amber-200 text-xs"><div class="font-extrabold text-amber-950">📌 Ihre Vorbereitungsnotizen (Nur Stichpunkte):</div><div class="whitespace-pre-wrap mt-1">' + esc(run.oralPrepNotes) + '</div></div>' : '') +
            '<div class="flex justify-end">' + TELC.umlautBar() + '</div>' +
            (block.parts || []).map(function (pt) {
              var showFu = (run.oralShowFollowUp || {})[pt.id];
              return '<div class="sc space-y-2 text-xs"><div class="flex flex-wrap justify-between items-center gap-2"><span class="font-extrabold text-indigo-950">' + esc(pt.title) + '</span>' +
                '<div class="flex gap-1.5"><button type="button" data-act="me-oral-mic" data-pid="' + esc(pt.id) + '" class="bd !py-1 !px-2.5">🎙️ Mikrofon (de-DE)</button>' +
                '<button type="button" data-act="me-oral-fu" data-pid="' + esc(pt.id) + '" class="bg !py-1 !px-2">💬 Prüfer-Impuls</button></div></div>' +
                '<p class="text-slate-700">' + esc(pt.prompt) + '</p>' +
                (pt.quotes ? '<div class="p-2 rounded-lg bg-white border border-slate-200 space-y-1">' + pt.quotes.map(function (q) { return '<div>' + esc(q) + '</div>'; }).join('') + '</div>' : '') +
                (showFu && pt.followUp ? '<div class="p-2 rounded-lg bg-indigo-50 border border-indigo-200 font-semibold text-indigo-950">' + esc(pt.followUp) + '</div>' : '') +
                '<textarea id="me-oral-ta-' + esc(pt.id) + '" data-me-oral="' + esc(pt.id) + '" rows="4" placeholder="Sprechen Sie per Mikrofon oder tippen Sie Ihre Antwort für die Prüfer-Bewertung..." class="ta">' + esc((run.oralTexts || {})[pt.id] || '') + '</textarea></div>';
            }).join('') + '</div>';
        }
      }

      return '<div class="space-y-3">' + timerBar + '<div class="me-split space-y-3 lg:space-y-0">' + leftCol + renderAnswerSheet(block, run) + '</div></div>';
    }

    function renderFinishedReport(exam, run) {
      var rep = run.report;
      if (!rep) return '<div class="cd text-xs">⏳ Prüfer-Auswertung läuft...</div>';
      var secCards = Object.keys(rep.sections || {}).map(function (k) {
        var s = rep.sections[k];
        return '<div class="sc flex justify-between items-center text-xs"><span class="font-bold">' + esc(s.title) + '</span><span class="font-mono font-extrabold">' + s.earned + ' / ' + s.max + ' P.</span></div>';
      }).join('');
      var transcripts = [];
      (exam.blocks || []).forEach(function (b) {
        if (b.kind === 'listening') {
          (b.parts || []).forEach(function (pt) {
            transcripts.push('<div class="sc space-y-1 text-xs"><div class="font-extrabold text-indigo-900">🎧 Transkript: ' + esc(pt.title) + '</div>' +
              (pt.tracks || []).map(function (tr) { return '<div><strong>' + esc(tr.speaker) + ':</strong> ' + esc(tr.text) + '</div>'; }).join('') + '</div>');
          });
        }
      });

      return '<div class="space-y-3"><div class="cd !border-2 ' + (rep.passed ? '!border-emerald-400 bg-emerald-50/30' : '!border-rose-300 bg-rose-50/30') + ' space-y-3">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div><span class="tg ' + (rep.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white') + ' !text-xs">' + (rep.passed ? '✓ BESTANDEN' : '✗ NICHT BESTANDEN') + '</span>' +
        '<h3 class="text-lg font-extrabold mt-1">' + esc(rep.examTitle) + ' — ' + esc(rep.gradeBand) + '</h3></div>' +
        '<div class="text-right font-mono"><div class="text-2xl font-extrabold">' + rep.totalPts + ' / ' + rep.totalMax + ' P.</div>' +
        (exam.dualHurdle && rep.scope === 'full' ? '<div class="text-[11px] text-slate-600">Schriftl.: ' + rep.writtenPts + '/' + rep.writtenMax + ' (min. ' + rep.writtenNeed + ') • Mündl.: ' + rep.oralPts + '/' + rep.oralMax + ' (min. ' + rep.oralNeed + ')</div>' : '') + '</div></div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-2">' + secCards + '</div>' +
        '<p class="text-xs text-slate-700">' + esc(rep.examinerNote || '') + '</p>' +
        ((TELC.mockExamHooks && typeof TELC.mockExamHooks.renderReportExtra === 'function' ? TELC.mockExamHooks.renderReportExtra(exam, rep) : '') || '') +
        '<div class="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-slate-200">' +
          '<button type="button" data-act="open-corrections" class="bp">🔧 ' + (rep.loggedCount || 0) + ' Fehler im Corrections Vault üben &rarr;</button>' +
          '<button type="button" data-act="me-back-lobby" class="bd">← Zur Prüfungsübersicht</button></div></div>' +
        (transcripts.length ? '<details class="cd text-xs"><summary class="font-extrabold cursor-pointer">🔓 Freigeschaltete Hörverstehen-Transkripte anzeigen</summary><div class="space-y-2 mt-2.5">' + transcripts.join('') + '</div></details>' : '') +
      '</div>';
    }

    TELC.definePlugin('mockexams', {
      label: '🏛️ Mock Exams',
      factory: function () {
        TELC.registerActions({
          'me-lvl-filt': function (el) { TELC.state.mockExamLevelFilter = el.getAttribute('data-lvl'); TELC.saveState(); TELC.renderStudyStage(); },
          'me-pick-exam': function (el) { TELC.state.mockExamActiveId = el.getAttribute('data-id'); TELC.saveState(); TELC.renderStudyStage(); },
          'me-tog-strict': function () { TELC.state.mockExamStrictMode = !TELC.state.mockExamStrictMode; TELC.saveState(); TELC.renderStudyStage(); },
          'me-start': function (el) {
            var ex = findExam(el.getAttribute('data-id') || TELC.state.mockExamActiveId);
            if (!ex) return;
            var scope = el.getAttribute('data-scope') || 'full';
            var run = {
              examId: ex.id, scope: scope, strict: Boolean(TELC.state.mockExamStrictMode),
              blockIdx: 0, oralPhase: 'exam', remSec: 0, totalSec: 0, paused: false,
              lockedBlocks: {}, answers: {}, formAnswers: {}, writeTaskIdx: 0, writeText: '',
              oralPrepNotes: '', oralTexts: {}, oralShowFollowUp: {}, audioPlays: {}, previewDone: {}, finished: false, report: null
            };
            var blks = getActiveBlocks(ex, run);
            startBlockClock(run, blks[0]);
            TELC.state.mockExamRun = run; confirmSubmitArmed = false;
            TELC.saveState(true); TELC.renderStudyStage();
          },
          'me-pause': function () { var r = TELC.state.mockExamRun; if (r && !r.strict) { r.paused = !r.paused; TELC.saveState(); TELC.renderStudyStage(); } },
          'me-abort': function () { stopAudioAndMic(); TELC.state.mockExamRun = null; confirmSubmitArmed = false; TELC.saveState(true); TELC.renderStudyStage(); },
          'me-back-lobby': function () { stopAudioAndMic(); TELC.state.mockExamRun = null; TELC.saveState(true); TELC.renderStudyStage(); },
          'me-ans': function (el) {
            var r = TELC.state.mockExamRun; if (!r || r.finished) return;
            r.answers[el.getAttribute('data-id')] = el.getAttribute('data-v');
            confirmSubmitArmed = false; TELC.saveState(); TELC.renderStudyStage();
          },
          'me-pick-wtask': function (el) { var r = TELC.state.mockExamRun; if (!r) return; r.writeTaskIdx = Number(el.getAttribute('data-i')) || 0; TELC.saveState(); TELC.renderStudyStage(); },
          'me-play-audio': function (el) {
            var r = TELC.state.mockExamRun, ex = r && findExam(r.examId); if (!ex) return;
            var blk = getActiveBlocks(ex, r)[r.blockIdx];
            var pt = (blk && blk.parts || []).filter(function (p) { return p.id === el.getAttribute('data-pid'); })[0];
            if (pt) playListeningPart(pt);
          },
          'me-stop-audio': function () { stopAudioAndMic(); },
          'me-oral-mic': function (el) { toggleOralMic(el.getAttribute('data-pid')); },
          'me-oral-fu': function (el) { var r = TELC.state.mockExamRun; if (!r) return; var p = el.getAttribute('data-pid'); r.oralShowFollowUp[p] = !r.oralShowFollowUp[p]; TELC.saveState(); TELC.renderStudyStage(); },
          'me-submit-block': function () {
            var r = TELC.state.mockExamRun, ex = r && findExam(r.examId); if (!ex) return;
            var blk = getActiveBlocks(ex, r)[r.blockIdx];
            if (blk && !(blk.kind === 'oral' && r.oralPhase === 'prep') && countBlockMissing(blk, r) > 0) {
              confirmSubmitArmed = true; TELC.renderStudyStage(); return;
            }
            advanceOrFinishBlock(false);
          },
          'me-submit-confirm': function () { advanceOrFinishBlock(false); },
          'me-submit-cancel': function () { confirmSubmitArmed = false; TELC.renderStudyStage(); }
        });

        document.addEventListener('change', function (ev) {
          var t = ev.target, r = TELC.state.mockExamRun;
          if (!t || !r || r.finished) return;
          if (t.hasAttribute('data-me-sel')) {
            r.answers[t.getAttribute('data-me-sel')] = t.value;
            confirmSubmitArmed = false; TELC.saveState(); TELC.renderStudyStage();
          }
        });

        document.addEventListener('input', function (ev) {
          var t = ev.target, r = TELC.state.mockExamRun;
          if (!t || !r || r.finished) return;
          if (t.id === 'me-write-ta') {
            r.writeText = t.value; TELC.saveState();
            var wc = t.value.trim() ? t.value.trim().split(/\s+/).length : 0;
            var b = document.getElementById('me-write-wc'); if (b) b.textContent = wc + ' Wörter';
          } else if (t.id === 'me-prep-ta') { r.oralPrepNotes = t.value; TELC.saveState(); }
          else if (t.hasAttribute('data-me-oral')) { r.oralTexts[t.getAttribute('data-me-oral')] = t.value; TELC.saveState(); }
          else if (t.hasAttribute('data-me-fill')) { r.answers[t.getAttribute('data-me-fill')] = t.value; TELC.saveState(); }
          else if (t.hasAttribute('data-me-form')) { r.formAnswers[t.getAttribute('data-me-form')] = t.value; TELC.saveState(); }
        });

        return {
          render: function () {
            var st = TELC.state, run = st.mockExamRun;
            if (run) {
              var activeEx = findExam(run.examId);
              if (activeEx) return run.finished ? renderFinishedReport(activeEx, run) : renderActiveExam(activeEx, run);
            }
            var exams = getAllExams(), filt = st.mockExamLevelFilter || 'ALL';
            var shown = exams.filter(function (e) { return filt === 'ALL' || e.level === filt; });
            var cur = findExam(st.mockExamActiveId) || shown[0] || exams[0];
            var hist = st.mockExamHistory || [];
            var extraLobby = typeof TELC.mockExamHooks.renderLobbyExtra === 'function' ? TELC.mockExamHooks.renderLobbyExtra(cur) : '';

            return '<div class="space-y-3.5">' +
              '<div class="cd bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 text-white space-y-2.5">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div><span class="tg bg-amber-400 text-slate-950">CEFR A1–B2 PRÜFUNGSZENTRUM</span>' +
                  '<h3 class="text-base sm:text-lg font-extrabold mt-1">🏛️ Realistische Deutsch-Übungsprüfungen mit Zeitlimit &amp; Antwortbogen</h3>' +
                  '<p class="text-xs text-indigo-200">Authentische Sektions-Countdowns, Hördurchgangs-Sperre (1×/2×), Vorbereitungsraum &amp; automatische Fehler-Übernahme in den Corrections Vault.</p></div>' +
                  '<button type="button" data-act="me-tog-strict" class="' + (st.mockExamStrictMode ? 'ba' : 'bg !bg-slate-800 !text-white') + '">' + (st.mockExamStrictMode ? '🔒 Strenger Prüfungsmodus: AN' : '🌿 Übungsmodus (Pause erlaubt)') + '</button></div>' +
                '<div class="flex flex-wrap gap-1.5 pt-1">' +
                  ['ALL','A1','A2','A2·B1','B1','B2'].map(function (lv) {
                    return '<button type="button" data-act="me-lvl-filt" data-lvl="' + lv + '" class="px-3 py-1 rounded-xl text-xs font-extrabold ' + (filt === lv ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700') + '">' + (lv === 'ALL' ? 'Alle Stufen (' + exams.length + ')' : lv) + '</button>';
                  }).join('') +
                '</div></div>' +
              extraLobby +
              '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' + shown.map(function (ex) {
                var sel = cur && ex.id === cur.id;
                return '<div class="cd space-y-2.5 ' + (sel ? '!border-indigo-600 ring-2 ring-indigo-500/20' : '') + '">' +
                  '<div class="flex justify-between items-start gap-2"><div><span class="tg bg-indigo-600 text-white">' + esc(ex.level) + ' • ' + ex.totalPts + ' P.</span>' +
                  '<h4 class="text-sm font-extrabold mt-1">' + esc(ex.title) + '</h4><p class="text-[11px] text-slate-500">' + esc(ex.subtitle) + '</p></div></div>' +
                  '<div class="flex flex-wrap gap-1.5 pt-1">' +
                    '<button type="button" data-act="me-start" data-id="' + esc(ex.id) + '" data-scope="full" class="bp">▶ Vollständige Prüfung starten</button>' +
                    (ex.blocks || []).map(function (b) {
                      return '<button type="button" data-act="me-start" data-id="' + esc(ex.id) + '" data-scope="' + esc(b.id) + '" class="bg !text-[11px]">⏱️ Nur ' + esc(b.title.split(': ')[1] || b.title) + ' (' + (b.prepMinutes ? (b.prepMinutes + '+' + b.minutes) : b.minutes) + 'm)</button>';
                    }).join('') +
                  '</div></div>';
              }).join('') + '</div>' +
              (hist.length ? '<div class="cd space-y-2"><h4 class="text-xs font-extrabold uppercase text-slate-500">Bisherige Prüfungsergebnisse (' + hist.length + ')</h4><div class="space-y-1.5">' +
                hist.slice(0, 8).map(function (h) {
                  return '<div class="sc flex flex-wrap justify-between items-center gap-2 text-xs"><div><span class="tg ' + (h.passed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900') + ' mr-1.5">' + esc(h.gradeBand) + '</span><strong>' + esc(h.examTitle) + '</strong> <span class="text-slate-400">(' + esc(h.date) + ')</span></div><span class="font-mono font-extrabold">' + h.totalPts + ' / ' + h.totalMax + ' P.</span></div>';
                }).join('') + '</div></div>' : '') +
            '</div>';
          }
        };
      }
    });

    if (TELC.state.activeTab === 'study' && TELC.state.studySubTab === 'mockexams') {
      TELC.renderStudyStage();
    }
  })();
