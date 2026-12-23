(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc, normAns = TELC.normAns;
    TELC.mockExamHooks = TELC.mockExamHooks || {};

    var CRIT_LABELS = [
      ['c1', '1. Aufgabenbewältigung & Leitpunkte'],
      ['c2', '2. Kommunikative Gestaltung & Register'],
      ['c3', '3. Formale Richtigkeit (Grammatik/Syntax)'],
      ['c4', '4. Wortschatz & Ausdrucksfähigkeit']
    ];

    function snapHalf(val, maxVal) {
      var n = Math.round((Number(val) || 0) * 2) / 2;
      return Math.max(0, Math.min(Number(maxVal) || 0, n));
    }

    function computeSubBreak(exam, run, rep) {
      var lvE = 0, lvM = 0, sbE = 0, sbM = 0;
      (exam.blocks || []).forEach(function (b) {
        if (b.kind !== 'objective') return;
        if (run.scope !== 'full' && run.scope !== b.id) return;
        (b.parts || []).forEach(function (pt) {
          var isSb = /sb/i.test(pt.id) || /sprachbausteine/i.test(pt.title);
          (pt.items || []).forEach(function (it) {
            var pts = Number(pt.ptsEach) || 0;
            var u = String((run.answers || {})[it.id] || '').trim();
            var ok = (pt.type === 'fill' && Array.isArray(it.accepted))
              ? it.accepted.some(function (a) { return normAns(u) === normAns(a); })
              : (normAns(u) === normAns(it.ans));
            if (isSb) { sbM += pts; if (ok) sbE += pts; }
            else { lvM += pts; if (ok) lvE += pts; }
          });
        });
      });
      var sec = rep.sections || {};
      return {
        lesen: lvM ? (Math.round(lvE * 10) / 10 + '/' + lvM) : '',
        sb: sbM ? (Math.round(sbE * 10) / 10 + '/' + sbM) : '',
        hoeren: sec.hoeren ? (sec.hoeren.earned + '/' + sec.hoeren.max) : '',
        brief: sec.schreiben ? (sec.schreiben.earned + '/' + sec.schreiben.max) : '',
        oral: sec.sprechen ? (sec.sprechen.earned + '/' + sec.sprechen.max) : ''
      };
    }

    function recalcVerdict(exam, run, rep) {
      var wPts = 0, oPts = 0;
      Object.keys(rep.sections || {}).forEach(function (k) {
        var s = rep.sections[k];
        if (s.kind === 'oral') oPts += Number(s.earned) || 0;
        else wPts += Number(s.earned) || 0;
      });
      rep.writtenPts = Math.round(wPts * 10) / 10;
      rep.oralPts = Math.round(oPts * 10) / 10;
      rep.totalPts = Math.round((wPts + oPts) * 10) / 10;

      if (run.scope !== 'full') {
        var sm = Number(rep.totalMax) || 60;
        var spct = (rep.totalPts / sm) * 100;
        rep.passed = rep.totalPts >= sm * 0.6;
        rep.gradeBand = exam.level === 'A2·B1'
          ? (spct >= 65 ? 'Teilprüfung: B1-Niveau' : spct >= 45 ? 'Teilprüfung: A2-Niveau' : 'Teilprüfung: Unter A2')
          : (rep.passed ? ('Teilprüfung bestanden (' + Math.round(spct) + '%)') : ('Teilprüfung unter 60% (' + Math.round(spct) + '%)'));
        return;
      }

      if (exam.level === 'A2·B1') {
        var pct = (rep.totalPts / (exam.totalPts || 240)) * 100;
        var b1Ok = pct >= 65 && rep.writtenPts >= 110 && rep.oralPts >= 36;
        var a2Ok = pct >= 45 && rep.oralPts >= 24;
        rep.passed = b1Ok || a2Ok;
        rep.gradeBand = b1Ok ? 'Zertifikat B1 erreicht' : a2Ok ? 'Zertifikat A2 erreicht' : 'Nicht bestanden (unter A2)';
      } else if (exam.dualHurdle) {
        var wNeed = rep.writtenNeed || Math.round((exam.writtenMax || 225) * 0.6 * 10) / 10;
        var oNeed = rep.oralNeed || Math.round((exam.oralMax || 75) * 0.6 * 10) / 10;
        var wOk = rep.writtenPts >= wNeed, oOk = rep.oralPts >= oNeed;
        rep.passed = wOk && oOk;
        if (rep.passed) {
          var p300 = (rep.totalPts / (exam.totalPts || 300)) * 300;
          rep.gradeBand = p300 >= 270 ? 'Sehr gut (Note 1)' : p300 >= 240 ? 'Gut (Note 2)' : p300 >= 210 ? 'Befriedigend (Note 3)' : 'Ausreichend (Note 4)';
        } else {
          rep.gradeBand = (!wOk && !oOk) ? 'Nicht bestanden (Schriftlich & Mündlich < 60%)'
            : !wOk ? 'Nicht bestanden (Schriftliche 60%-Hürde < ' + wNeed + ' P. verfehlt)'
            : 'Nicht bestanden (Mündliche 60%-Hürde < ' + oNeed + ' P. verfehlt)';
        }
      } else {
        var mx = exam.totalPts || 60;
        var p60 = (rep.totalPts / mx) * 100;
        rep.passed = rep.totalPts >= mx * 0.6;
        var a1Scaled = exam.level === 'A1' ? (' • ' + Math.round(p60) + '/100 P.') : '';
        rep.gradeBand = (rep.passed ? (p60 >= 90 ? 'Sehr gut bestanden' : p60 >= 80 ? 'Gut bestanden' : p60 >= 70 ? 'Befriedigend bestanden' : 'Ausreichend bestanden') : 'Nicht bestanden (< 60%)') + a1Scaled;
      }
    }

    function renderRubricCard(title, rub, maxPts, upgradeTagged) {
      if (!rub) return '';
      var qMax = Math.round((maxPts / 4) * 100) / 100;
      return '<div class="sc space-y-2 text-xs">' +
        '<div class="flex flex-wrap items-center justify-between gap-1"><span class="font-extrabold text-slate-900">' + esc(title) + '</span>' +
        '<span class="tg bg-indigo-100 text-indigo-900 font-mono">' + rub.total + ' / ' + maxPts + ' P.</span></div>' +
        '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">' + CRIT_LABELS.map(function (c) {
          var v = Number(rub[c[0]]) || 0;
          return '<div class="p-2 rounded-lg bg-white border border-slate-200 flex justify-between items-center"><span class="text-[11px] font-semibold text-slate-700">' + esc(c[1]) + '</span><span class="font-mono font-extrabold text-indigo-700">' + v + '/' + qMax + '</span></div>';
        }).join('') + '</div>' +
        (rub.note ? '<div class="text-[11px] text-slate-700">🧐 <strong>Prüfer-Vermerk:</strong> ' + esc(rub.note) + '</div>' : '') +
        (upgradeTagged ? '<div class="p-2 rounded-lg bg-white border border-emerald-200"><div class="text-[10px] font-extrabold uppercase text-emerald-800 mb-0.5">✨ Musterlösung / Niveau-Upgrade</div><div class="leading-relaxed">' + TELC.highlightDE(upgradeTagged) + '</div></div>' : '') +
      '</div>';
    }

    TELC.mockExamHooks.renderReportExtra = function (exam, rep) {
      return (rep && rep.rubricDetail) ? buildExtraHtml(exam, rep, rep.rubricDetail) : '';
    };
    function buildExtraHtml(exam, rep, detail) {
      if (rep && detail) rep.rubricDetail = detail;
      var hurdleHtml = '';
      if (exam.dualHurdle && rep.scope === 'full') {
        var wPct = Math.min(100, Math.round((rep.writtenPts / (rep.writtenMax || 225)) * 100));
        var oPct = Math.min(100, Math.round((rep.oralPts / (rep.oralMax || 75)) * 100));
        var wOk = rep.writtenPts >= rep.writtenNeed, oOk = rep.oralPts >= rep.oralNeed;
        hurdleHtml = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">' +
          '<div class="sc space-y-1"><div class="flex justify-between font-extrabold"><span>Schriftliche Hürde (min. 60%)</span><span class="' + (wOk ? 'text-emerald-700' : 'text-rose-700') + '">' + rep.writtenPts + ' / ' + rep.writtenMax + ' P. (' + wPct + '%)</span></div>' +
          '<div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden"><div class="' + (wOk ? 'bg-emerald-600' : 'bg-rose-500') + ' h-full" style="width:' + wPct + '%"></div></div></div>' +
          '<div class="sc space-y-1"><div class="flex justify-between font-extrabold"><span>Mündliche Hürde (min. 60%)</span><span class="' + (oOk ? 'text-emerald-700' : 'text-rose-700') + '">' + rep.oralPts + ' / ' + rep.oralMax + ' P. (' + oPct + '%)</span></div>' +
          '<div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden"><div class="' + (oOk ? 'bg-emerald-600' : 'bg-rose-500') + ' h-full" style="width:' + oPct + '%"></div></div></div></div>';
      }
      var badge = '<div class="flex flex-wrap items-center justify-between gap-2">' +
        '<span class="tg ' + (rep.aiGraded ? 'bg-indigo-600 text-white' : 'bg-amber-100 text-amber-900') + '">' +
        (rep.aiGraded ? '✨ Strenge Gemini Zwei-Prüfer-Bewertung' : '📘 Offline-Regelbewertung (Gemini-Key für KI-Prüfer verbinden)') + '</span>' +
        '<div class="flex flex-wrap items-center gap-1 text-[11px]"><span class="font-extrabold text-slate-600 mr-1">📲 In Roadmap eintragen:</span>' +
          [['t1', 'Test 1 (21.12.)'], ['t2', 'Test 2 (04.01.)'], ['t3', 'Test 3 (11.01.)']].map(function (s) {
            return '<button type="button" data-act="me-sync-roadmap" data-slot="' + s[0] + '" class="bg !py-1 !px-2 !text-[11px]">→ ' + s[1] + '</button>';
          }).join('') +
        '</div></div>';

      return '<div class="space-y-2.5 pt-2 border-t border-slate-200">' + badge + hurdleHtml +
        renderRubricCard('✍️ Schriftlicher Ausdruck — 4-Kriterien-Gutachten', detail.wRub, detail.wMax, detail.wUp) +
        renderRubricCard('🎙️ Mündliche Prüfung — 4-Kriterien-Gutachten', detail.oRub, detail.oMax, detail.oUp) +
      '</div>';
    }

    TELC.registerActions({
      'me-sync-roadmap': function (el) {
        var slot = el.getAttribute('data-slot') || 't1';
        var run = TELC.state.mockExamRun;
        var rep = (run && run.report) || (TELC.state.mockExamHistory || [])[0];
        if (!rep) return;
        var sb = rep.subBreak || {};
        TELC.state.mockScores = TELC.state.mockScores || {};
        var cur = TELC.state.mockScores[slot] || {};
        TELC.state.mockScores[slot] = {
          lesen: sb.lesen || cur.lesen || '',
          sb: sb.sb || cur.sb || '',
          hoeren: sb.hoeren || cur.hoeren || '',
          brief: sb.brief || cur.brief || '',
          oral: sb.oral || cur.oral || '',
          notes: rep.level + ' (' + rep.totalPts + '/' + rep.totalMax + ' P. • ' + rep.gradeBand + ')'
        };
        TELC.saveState(true);
        TELC.showToast('📲 Roadmap aktualisiert', 'Ergebnis in ' + slot.toUpperCase() + ' im Tab „Roadmap & Maps“ gespeichert.', false);
      }
    });

    TELC.mockExamHooks.gradeAttempt = function (exam, run, detReport, onDone) {
      var wBlk = (exam.blocks || []).filter(function (b) { return b.kind === 'writing' && (run.scope === 'full' || run.scope === b.id); })[0];
      var oBlk = (exam.blocks || []).filter(function (b) { return b.kind === 'oral' && (run.scope === 'full' || run.scope === b.id); })[0];

      var formPts = 0, formMax = 0;
      if (wBlk && Array.isArray(wBlk.formFields)) {
        wBlk.formFields.forEach(function (f) {
          var pts = Number(f.pts) || 1; formMax += pts;
          var fv = String((run.formAnswers || {})[f.id] || '').trim();
          if (Array.isArray(f.accepted) && f.accepted.some(function (a) { return normAns(fv) === normAns(a); })) formPts += pts;
        });
      }
      var freeWMax = wBlk ? Math.max(0, (Number(wBlk.maxPts) || 45) - formMax) : 0;
      var wTask = wBlk ? ((wBlk.tasks || [])[run.writeTaskIdx || 0] || (wBlk.tasks || [])[0]) : null;
      var wTxt = String(run.writeText || '').trim();
      var wWc = wTxt ? wTxt.split(/\s+/).length : 0;

      var oMax = oBlk ? (Number(oBlk.maxPts) || 75) : 0;
      var attemptedOralMax = 0, oTranscript = [];
      if (oBlk) {
        (oBlk.parts || []).forEach(function (pt) {
          var tx = String((run.oralTexts || {})[pt.id] || '').trim();
          if (tx) { attemptedOralMax += Number(pt.maxPts) || 0; oTranscript.push(pt.title + ' [Max ' + pt.maxPts + 'P]:\n' + tx); }
          else { oTranscript.push(pt.title + ' [Max ' + pt.maxPts + 'P]: (NICHT BEARBEITET -> 0 P.)'); }
        });
      }

      function finishOffline(reasonNote) {
        var wEarned = wBlk ? Math.max(0, (detReport.sections[wBlk.id] ? detReport.sections[wBlk.id].earned : 0) - formPts) : 0;
        var oEarned = oBlk ? (detReport.sections[oBlk.id] ? detReport.sections[oBlk.id].earned : 0) : 0;
        var mkQ = function (tot, mx, note) {
          var q = snapHalf(tot / 4, mx / 4);
          return { c1: q, c2: q, c3: q, c4: snapHalf(tot - 3 * q, mx / 4), total: snapHalf(tot, mx), note: note };
        };
        if (reasonNote) detReport.examinerNote = reasonNote;
        recalcVerdict(exam, run, detReport);
        detReport.subBreak = computeSubBreak(exam, run, detReport);
        detReport.extraHtml = buildExtraHtml(exam, detReport, {
          wRub: wBlk ? mkQ(wEarned, freeWMax, wWc ? ('Wortanzahl: ' + wWc + ' Wörter (Regelprüfung).') : 'Kein Text eingereicht (0 P.).') : null,
          wMax: freeWMax, wUp: '',
          oRub: oBlk ? mkQ(oEarned, oMax, attemptedOralMax ? 'Offline-Schätzung anhand Redemittel & Umfang.' : 'Keine mündlichen Antworten eingereicht (0 P.).') : null,
          oMax: oMax, oUp: ''
        });
        onDone(detReport);
      }

      if ((!wBlk || wWc === 0) && (!oBlk || attemptedOralMax === 0)) {
        finishOffline('Objektive Prüfungsteile exakt ausgewertet. Schreiben/Sprechen wurden leer abgegeben (0 P.).');
        return;
      }

      var wQMax = freeWMax / 4, oQMax = oMax / 4;
      var sys = 'Du bist ein strenges, lizenziertes CEFR/telc-Prüferteam (' + exam.level + '). Bewerte kompromisslos in 0.5-Punkte-Schritten. ' +
        'Ziehe strikt Punkte ab für: fehlende Leitpunkte, falsches Register (du statt Sie!), Unterschreitung der Mindestwortzahl, Verbstellungsfehler (Pos 2 / Nebensatz-Verbende), Kasus-/Präpositionsfehler. ' +
        'Antworte NUR mit validem JSON: {"examinerSummary":"2 präzise Sätze Gesamturteil",' +
        '"writing":{"c1":number,"c2":number,"c3":number,"c4":number,"note":"strenge Begründung zu Leitpunkten/Register/Grammatik","upgradeTagged":"verbesserte ' + exam.level + '+-Musterlösung mit 5-Farben-Tags {m:der N} {f:die N} {n:das N} {p:die Pl} {y:Verb/Kasus}"},' +
        '"oral":{"c1":number,"c2":number,"c3":number,"c4":number,"note":"strenge Begründung zu Teil 1-3 (unbearbeitete Teile = 0 P.!)","upgradeTagged":"flüssige Musterformulierung mit 5-Farben-Tags"},' +
        '"corrections":[{"category":"Cases | Articles | Conjugation | Gender & Plural | Word Order | Prepositions | Vocabulary","original":"exakter Fehler aus Brief/Sprechen","correctedTagged":"5-Farben-Korrektur","correctedPlain":"Korrektur ohne Tags","quizPrompt":"Lückensatz mit ___","quizAnswer":"exakte Lösung","explanation":"1-Zeilen-Regel"}]}';

      var prompt = 'Prüfungsstufe: ' + exam.level + ' (' + exam.title + ')\n' +
        (wBlk && wTask ? ('--- SCHREIBEN (Max ' + freeWMax + ' P., je Kriterium c1..c4 max ' + wQMax + ' P., Register: ' + (wTask.register || 'Sie') + ', Mindestwörter: ' + (wTask.minWords || 80) + ', Ist-Wörter: ' + wWc + ') ---\nAufgabe: ' + wTask.stimulus + '\nLeitpunkte:\n- ' + (wTask.leitpunkte || []).join('\n- ') + '\nKandidatentext:\n' + (wTxt || '(LEER -> 0 P.)') + '\n\n') : '') +
        (oBlk ? ('--- SPRECHEN (Max ' + oMax + ' P., davon bearbeitet max ' + attemptedOralMax + ' P., je Kriterium c1..c4 max ' + oQMax + ' P.) ---\n' + oTranscript.join('\n\n')) : '');

      TELC.callAI({ taskId: 'me-ai-examiner', expectJson: true, temp: 0.2, maxTokens: 3200, system: sys, prompt: prompt }, function (json, err) {
        if (err || !json || typeof json !== 'object') {
          finishOffline(err === 'NO_KEY' ? undefined : ('KI-Prüfer nicht erreichbar (' + (err || 'Fallback') + ') — Offline-Wertung aktiv.'));
          return;
        }
        var wRub = null, oRub = null;
        if (wBlk) {
          var jw = json.writing || {};
          var wc1 = wWc ? snapHalf(jw.c1, wQMax) : 0, wc2 = wWc ? snapHalf(jw.c2, wQMax) : 0;
          var wc3 = wWc ? snapHalf(jw.c3, wQMax) : 0, wc4 = wWc ? snapHalf(jw.c4, wQMax) : 0;
          var wSum = wc1 + wc2 + wc3 + wc4;
          var minW = Number(wTask && wTask.minWords) || 80;
          if (wWc > 0 && wWc < minW * 0.55) wSum = Math.min(wSum, snapHalf(freeWMax * 0.5, freeWMax));
          wRub = { c1: wc1, c2: wc2, c3: wc3, c4: wc4, total: snapHalf(wSum, freeWMax), note: jw.note || '' };
          if (detReport.sections[wBlk.id]) detReport.sections[wBlk.id].earned = Math.round((formPts + wRub.total) * 10) / 10;
        }
        if (oBlk) {
          var jo = json.oral || {};
          var oc1 = attemptedOralMax ? snapHalf(jo.c1, oQMax) : 0, oc2 = attemptedOralMax ? snapHalf(jo.c2, oQMax) : 0;
          var oc3 = attemptedOralMax ? snapHalf(jo.c3, oQMax) : 0, oc4 = attemptedOralMax ? snapHalf(jo.c4, oQMax) : 0;
          var oTot = snapHalf(Math.min(attemptedOralMax, oc1 + oc2 + oc3 + oc4), oMax);
          oRub = { c1: oc1, c2: oc2, c3: oc3, c4: oc4, total: oTot, note: jo.note || '' };
          if (detReport.sections[oBlk.id]) detReport.sections[oBlk.id].earned = oTot;
        }
        if (Array.isArray(json.corrections)) {
          detReport.corrections = (detReport.corrections || []).concat(json.corrections);
        }
        detReport.aiGraded = true;
        detReport.examinerNote = json.examinerSummary || 'Strenge Zwei-Prüfer-Bewertung abgeschlossen.';
        recalcVerdict(exam, run, detReport);
        detReport.subBreak = computeSubBreak(exam, run, detReport);
        detReport.extraHtml = buildExtraHtml(exam, detReport, {
          wRub: wRub, wMax: freeWMax, wUp: (json.writing && json.writing.upgradeTagged) || '',
          oRub: oRub, oMax: oMax, oUp: (json.oral && json.oral.upgradeTagged) || ''
        });
        onDone(detReport);
      });
    };
  })();
