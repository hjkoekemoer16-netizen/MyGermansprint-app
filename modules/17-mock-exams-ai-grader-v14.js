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

    /* __V222_SVG_ANALYTICS__ */
    var B1_SPEC = [['lesen','Lesen',75],['sb','Sprachb.',30],['hoeren','Hören',75],['brief','Brief',45],['oral','Mündlich',75]];
    function parseSc(raw, defMax) {
      var s = String(raw === undefined || raw === null ? '' : raw).trim();
      var m = /^(\d+(?:[.,]\d+)?)(?:\s*\/\s*(\d+(?:[.,]\d+)?))?/.exec(s);
      if (!m) return { val:0, max:defMax, has:false };
      var mx = m[2] ? Math.max(1, parseFloat(m[2].replace(',','.'))) : defMax;
      return { val:Math.max(0, Math.min(mx, parseFloat(m[1].replace(',','.')))), max:mx, has:true };
    }
    function modelFromSlot(slotKey, label) {
      var sc = ((TELC.state && TELC.state.mockScores) || {})[slotKey] || {}, rows = [], wP = 0, wM = 0, oP = 0, oM = 0, any = false;
      B1_SPEC.forEach(function (sp) {
        var p = parseSc(sc[sp[0]], sp[2]); if (p.has) any = true;
        rows.push({ id:sp[0], label:sp[1], earned:Math.round(p.val*10)/10, max:p.max });
        if (sp[0] === 'oral') { oP += p.val; oM += p.max; } else { wP += p.val; wM += p.max; }
      });
      wP = Math.round(wP*10)/10; oP = Math.round(oP*10)/10; var tot = Math.round((wP+oP)*10)/10, tM = wM + oM;
      var wN = Math.round(wM*0.6*10)/10, oN = Math.round(oM*0.6*10)/10, tN = Math.round(tM*0.6*10)/10;
      var wOk = wP >= wN, oOk = oP >= oN, ok = any && wOk && oOk, pct = tM ? (tot/tM)*100 : 0;
      var band = !any ? 'Noch keine Punkte eingetragen' : ok ? (pct>=90?'Sehr gut (Note 1)':pct>=80?'Gut (Note 2)':pct>=70?'Befriedigend (Note 3)':'Ausreichend (Note 4)') : (!wOk && !oOk ? 'Schriftl. & Mündl. < 60%' : !wOk ? 'Schriftl. Hürde < 60%' : 'Mündl. Hürde < 60%');
      return { title:label, passPct:60, dual:true, hasData:any, rows:rows, wP:wP, wM:wM, wN:wN, oP:oP, oM:oM, oN:oN, tot:tot, tM:tM, tN:tN, passed:ok, band:band };
    }
    function modelFromReport(exam, rep) {
      var sb = rep.subBreak || {}, sec = rep.sections || {}, lvl = rep.level || (exam && exam.level) || 'B1', rows = [];
      var isA12 = (rep.totalMax || 300) <= 60, isScaled = (lvl === 'A2·B1'), passPct = isScaled ? 65 : 60;
      var defs = isA12 ? [['lesen','Lesen',15,sec.lesen],['hoeren','Hören',15,sec.hoeren],['brief','Schreiben',15,sec.schreiben],['oral','Sprechen',15,sec.sprechen]]
        : isScaled ? [['lesen','Lesen',60,null],['sb','Sprachb.',30,null],['hoeren','Hören',60,sec.hoeren],['brief','Brief',30,sec.schreiben],['oral','Mündlich',60,sec.sprechen]]
        : [['lesen','Lesen',75,null],['sb','Sprachb.',30,null],['hoeren','Hören',75,sec.hoeren],['brief','Brief',45,sec.schreiben],['oral','Mündlich',75,sec.sprechen]];
      defs.forEach(function (d) {
        if (d[3]) rows.push({ id:d[0], label:d[1], earned:Number(d[3].earned)||0, max:Number(d[3].max)||d[2] });
        else if (sb[d[0]]) { var p = parseSc(sb[d[0]], d[2]); rows.push({ id:d[0], label:d[1], earned:p.val, max:p.max }); }
        else if (d[0]==='lesen' && sec.lesen_sb && !sb.lesen) rows.push({ id:'lesen_sb', label:'Lesen+SB', earned:Number(sec.lesen_sb.earned)||0, max:Number(sec.lesen_sb.max)||105 });
      });
      var wM = Number(rep.writtenMax)||(isA12?45:isScaled?180:225), oM = Number(rep.oralMax)||(isA12?15:isScaled?60:75), tM = Number(rep.totalMax)||(wM+oM);
      var wN = Number(rep.writtenNeed)||Math.round(wM*(passPct/100)*10)/10, oN = Number(rep.oralNeed)||Math.round(oM*0.6*10)/10, tN = Math.round(tM*(passPct/100)*10)/10;
      return { title:rep.examTitle||'Prüfung', passPct:passPct, dual:Boolean(rep.scope==='full' && (exam?exam.dualHurdle:tM>=240)), hasData:true, rows:rows, wP:Number(rep.writtenPts)||0, wM:wM, wN:wN, oP:Number(rep.oralPts)||0, oM:oM, oN:oN, tot:Number(rep.totalPts)||0, tM:tM, tN:tN, passed:Boolean(rep.passed), band:rep.gradeBand||'' };
    }
    function svgSectionBars(m) {
      var bw = 270, x0 = 92, pX = (x0 + bw * (m.passPct / 100)).toFixed(1), sX = (x0 + bw * 0.8).toFixed(1), h = 30 + m.rows.length * 32;
      var bars = m.rows.map(function (r, i) {
        var y = 26 + i * 32, pct = r.max > 0 ? Math.min(100, (r.earned / r.max) * 100) : 0, w = ((pct / 100) * bw).toFixed(1);
        var need = Math.round(r.max * (m.passPct / 100) * 10) / 10, diff = Math.round((r.earned - need) * 10) / 10;
        var col = pct >= 75 ? '#059669' : pct >= m.passPct ? '#d97706' : '#e11d48';
        var tag = diff >= 0 ? ('+' + diff + 'P Polster') : (diff + 'P (min ' + need + ')');
        return '<text x="4" y="' + (y + 13) + '" font-size="11" font-weight="700" fill="#1e293b">' + esc(r.label) + '</text>' +
          '<rect x="' + x0 + '" y="' + y + '" width="' + bw + '" height="18" rx="6" fill="#e2e8f0"/>' +
          '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="18" rx="6" fill="' + col + '"/>' +
          '<text x="' + (x0 + bw + 8) + '" y="' + (y + 13) + '" font-size="10.5" font-weight="800" fill="#0f172a">' + r.earned + '/' + r.max + ' (' + Math.round(pct) + '%) • <tspan fill="' + col + '">' + esc(tag) + '</tspan></text>';
      }).join('');
      return '<svg viewBox="0 0 535 ' + h + '" class="w-full h-auto" role="img" aria-label="Sektionswerte und Bestehensgrenze">' +
        '<text x="' + pX + '" y="14" text-anchor="middle" font-size="9.5" font-weight="800" fill="#be123c">▼ Min. ' + m.passPct + '%</text>' +
        '<text x="' + sX + '" y="14" text-anchor="middle" font-size="9" font-weight="700" fill="#4f46e5">80% B2+</text>' + bars +
        '<line x1="' + pX + '" y1="18" x2="' + pX + '" y2="' + (h - 4) + '" stroke="#be123c" stroke-width="1.8" stroke-dasharray="4,3"/>' +
        '<line x1="' + sX + '" y1="18" x2="' + sX + '" y2="' + (h - 4) + '" stroke="#6366f1" stroke-width="1.2" stroke-dasharray="2,3"/>' +
      '</svg>';
    }
    function svgArcCard(lbl, val, max, need, sub) {
      var f = max > 0 ? Math.max(0, Math.min(1, val / max)) : 0, nf = max > 0 ? Math.min(1, need / max) : 0.6, pct = Math.round(f * 100);
      var col = f >= 0.8 ? '#4f46e5' : val >= need ? '#059669' : '#e11d48', off = (157.1 * (1 - f)).toFixed(1);
      var ang = Math.PI * (1 - nf), tx1 = (70 + 41 * Math.cos(ang)).toFixed(1), ty1 = (68 - 41 * Math.sin(ang)).toFixed(1), tx2 = (70 + 58 * Math.cos(ang)).toFixed(1), ty2 = (68 - 58 * Math.sin(ang)).toFixed(1);
      var diff = Math.round((val - need) * 10) / 10;
      return '<div class="sc !bg-white flex flex-col items-center text-center p-2.5">' +
        '<div class="text-[11px] font-extrabold text-slate-800">' + esc(lbl) + '</div>' +
        '<svg viewBox="0 0 140 80" class="w-36 h-auto"><path d="M 20 68 A 50 50 0 0 1 120 68" fill="none" stroke="#e2e8f0" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M 20 68 A 50 50 0 0 1 120 68" fill="none" stroke="' + col + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="157.1" stroke-dashoffset="' + off + '"/>' +
        '<line x1="' + tx1 + '" y1="' + ty1 + '" x2="' + tx2 + '" y2="' + ty2 + '" stroke="#be123c" stroke-width="2.2"/>' +
        '<text x="70" y="53" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">' + pct + '%</text>' +
        '<text x="70" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748b">' + val + ' / ' + max + ' P.</text></svg>' +
        '<div class="text-[10px] font-extrabold" style="color:' + col + '">Min. ' + need + ' P. (' + (diff >= 0 ? '+' + diff + 'P' : diff + 'P') + ')</div>' +
        (sub ? '<div class="text-[10px] text-slate-500 mt-0.5 truncate max-w-full">' + esc(sub) + '</div>' : '') + '</div>';
    }
    function svgTrendChart() {
      var lbls = TELC.v22GetMockLabels ? TELC.v22GetMockLabels() : [['t1','Test 1'],['t2','Test 2'],['t3','Test 3']];
      var ms = lbls.map(function (l) { return modelFromSlot(l[0], l[1]); }), xs = [85, 235, 385], yOf = function (p) { return (122 - Math.max(0, Math.min(100, p)) * 1.0).toFixed(1); };
      var mkLine = function (fn, col, dash) {
        var pts = [], dots = ''; ms.forEach(function (m, i) { if (!m.hasData) return; var p = fn(m), x = xs[i], y = yOf(p); pts.push(x + ',' + y); dots += '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + col + '"/><text x="' + x + '" y="' + (Number(y) - 6) + '" text-anchor="middle" font-size="9" font-weight="800" fill="' + col + '">' + Math.round(p) + '%</text>'; });
        return (pts.length > 1 ? '<polyline fill="none" stroke="' + col + '" stroke-width="2.4" ' + (dash ? 'stroke-dasharray="4,2"' : '') + ' points="' + pts.join(' ') + '"/>' : '') + dots;
      };
      return '<svg viewBox="0 0 450 146" class="w-full h-auto" role="img" aria-label="Test 1 bis Test 3 Verlauf">' +
        '<rect x="45" y="22" width="380" height="100" rx="6" fill="#f8fafc" stroke="#e2e8f0"/>' +
        '<line x1="45" y1="' + yOf(60) + '" x2="425" y2="' + yOf(60) + '" stroke="#be123c" stroke-width="1.6" stroke-dasharray="5,3"/>' +
        '<text x="48" y="' + (Number(yOf(60)) - 4) + '" font-size="8.5" font-weight="800" fill="#be123c">60% Bestehensgrenze</text>' +
        '<line x1="45" y1="' + yOf(80) + '" x2="425" y2="' + yOf(80) + '" stroke="#6366f1" stroke-width="1.1" stroke-dasharray="2,3"/>' +
        '<text x="375" y="' + (Number(yOf(80)) - 4) + '" font-size="8.5" font-weight="700" fill="#6366f1">80% B2+</text>' +
        mkLine(function (m) { return (m.wP / Math.max(1, m.wM)) * 100; }, '#4f46e5', true) +
        mkLine(function (m) { return (m.oP / Math.max(1, m.oM)) * 100; }, '#0d9488', true) +
        mkLine(function (m) { return (m.tot / Math.max(1, m.tM)) * 100; }, '#d97706', false) +
        lbls.map(function (l, i) { return '<text x="' + xs[i] + '" y="138" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">' + esc(l[1]) + '</text>'; }).join('') +
      '</svg>';
    }
    TELC.mockAnalytics = {
      renderExamReportCharts: function (exam, rep) {
        if (!rep) return ''; var m = modelFromReport(exam, rep);
        return '<div class="sc !bg-slate-50 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><span class="text-xs font-extrabold text-slate-900">📊 Visuelle Sektions- &amp; Bestehensanalyse (' + esc(m.band) + ')</span><span class="tg ' + (m.passed ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900') + '">Min. ' + m.passPct + '% Hürde</span></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' + svgArcCard('✍️ Schriftlich', m.wP, m.wM, m.wN, m.wP >= m.wN ? '✓ Hürde erreicht' : 'Unter 60%-Hürde') + svgArcCard('🎙️ Mündlich', m.oP, m.oM, m.oN, m.oP >= m.oN ? '✓ Hürde erreicht' : 'Unter 60%-Hürde') + svgArcCard('🏆 Gesamtscore', m.tot, m.tM, m.tN, m.band) + '</div>' +
          '<div class="p-2.5 rounded-xl bg-white border border-slate-200">' + svgSectionBars(m) + '</div></div>';
      },
      renderLobbyDashboard: function () {
        var st = TELC.state, hist = st.mockExamHistory || [], lbls = TELC.v22GetMockLabels ? TELC.v22GetMockLabels() : [['t1','Test 1'],['t2','Test 2'],['t3','Test 3']];
        var curSlot = st.mockChartSlot || (hist.length ? 'latest' : 't1'); if (curSlot === 'latest' && !hist.length) curSlot = 't1';
        var tabs = (hist.length ? [['latest','🏆 Letzte Prüfung']] : []).concat(lbls);
        var m = (curSlot === 'latest' && hist[0]) ? modelFromReport(null, hist[0]) : modelFromSlot(curSlot, (lbls.filter(function (x) { return x[0] === curSlot; })[0] || lbls[0])[1]);
        return '<div class="cd !border-indigo-200 space-y-3">' +
          '<div class="flex flex-wrap items-center justify-between gap-2"><div><span class="tg bg-indigo-100 text-indigo-900">📊 SCORE &amp; 60%-HÜRDEN DASHBOARD</span><h4 class="text-sm font-extrabold mt-0.5">' + esc(m.title) + ' — ' + esc(m.band) + '</h4></div>' +
          '<div class="flex flex-wrap gap-1">' + tabs.map(function (tb) { return '<button type="button" data-act="me-chart-slot" data-slot="' + tb[0] + '" class="' + (curSlot === tb[0] ? 'bp' : 'bg') + ' !py-1 !px-2.5 !text-[11px]">' + esc(tb[1]) + '</button>'; }).join('') + '</div></div>' +
          '<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">' + svgArcCard('✍️ Schriftlich (75%)', m.wP, m.wM, m.wN, 'Lesen + SB + Hören + Brief') + svgArcCard('🎙️ Mündlich (25%)', m.oP, m.oM, m.oN, 'Teil 1 + Teil 2 + Teil 3') + svgArcCard('🏆 Gesamtergebnis', m.tot, m.tM, m.tN, m.band) + '</div>' +
          '<div class="grid grid-cols-1 lg:grid-cols-2 gap-3"><div class="sc !bg-white space-y-1"><div class="text-[11px] font-extrabold text-slate-700">Sektionen vs. 60%-Mindestpunktzahl</div>' + svgSectionBars(m) + '</div>' +
          '<div class="sc !bg-white space-y-1"><div class="flex flex-wrap justify-between text-[11px] font-extrabold text-slate-700"><span>Verlauf Test 1 → Test 3</span><span class="space-x-2"><span class="text-indigo-600">● Schriftl.</span><span class="text-teal-600">● Mündl.</span><span class="text-amber-600">● Gesamt</span></span></div>' + svgTrendChart() + '</div></div></div>';
      },
      renderRoadmapCard: function () { return '<div class="sc !bg-white mb-2"><div class="flex justify-between text-[10px] font-extrabold text-slate-600 mb-1"><span>60%-Bestehenslinie (180/300P)</span><span class="space-x-1.5"><span class="text-indigo-600">● Schr.</span><span class="text-teal-600">● Mdl.</span><span class="text-amber-600">● Ges.</span></span></div>' + svgTrendChart() + '</div>'; }
    };
    TELC.registerActions({ 'me-chart-slot': function (el) { TELC.state.mockChartSlot = el.getAttribute('data-slot') || 't1'; TELC.saveState(); TELC.renderStudyStage(); } });
    TELC.mockExamHooks.renderReportExtra = function (exam, rep) {
      return (TELC.mockAnalytics ? TELC.mockAnalytics.renderExamReportCharts(exam, rep) : '') + ((rep && rep.rubricDetail) ? buildExtraHtml(exam, rep, rep.rubricDetail) : '');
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
        (rep.aiGraded ? ('✨ Strenge Gemini Zwei-Prüfer-Bewertung' + (rep.aiMeta ? ' • ' + esc(rep.aiMeta) : '')) : '📘 Offline-Regelbewertung (Gemini-Key für KI-Prüfer verbinden)') + '</span>' +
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
          /* __V222_LANGUA_ORAL__ */ oRub: (oBlk && run.languaEval) ? run.languaEval : (oBlk ? mkQ(oEarned, oMax, attemptedOralMax ? 'Offline-Schätzung anhand Redemittel & Umfang.' : 'Keine mündlichen Antworten eingereicht (0 P.).') : null),
          oMax: oMax, oUp: (run.languaEval && run.languaEval.upgradeTagged) || ''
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
        if (oBlk && run.languaEval) { oRub = run.languaEval; if (detReport.sections[oBlk.id]) detReport.sections[oBlk.id].earned = run.languaEval.total; } else if (oBlk) {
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
        detReport.aiGraded = true; detReport.aiMeta = (TELC.aiCfg && TELC.aiCfg.lastModel) ? (TELC.aiCfg.lastModel + ' • ' + ((TELC.aiCfg.lastMs || 0) / 1000).toFixed(1) + 's') : '';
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
