/* ============================================================================
   STANDFEST v25.0.0 — MODULE 66: SELF-PACED BIBLE PLAN ENGINE, PER-MEMBER
   20:00 FAMILY DEVOTIONAL QUESTIONS (SYNCED WITH ENROLLED PROFILES + DANIEL
   TOGGLE) & AUTO-FRESH ONLINE AI FAITH QUESTIONS (`[LAZY]` via `faith_readers`)
   - [Issue 3] Tracks 1st day a Bible plan is used, auto-detects completion
     (reading/audio/journal/habit checkoff), and moves to Day N+1 on the NEXT
     calendar day ONLY after Day N is finished (0 duplicates, 0 catch-back guilt).
   - [Issue 6] Pulls live Enrolled Family Profiles (`34-`: Hennie, Christelle,
     Juandré, Divan & toggleable baby Daniel with dynamic DOB age calculation)
     so EVERY active family member gets an individualized question at 20:00.
   - [Issue 12] Automatically generates & caches fresh passage-specific AI
     questions whenever online (with focus-safe in-place DOM hydration).
   Strict-CSP Compliant • Zero Inline Handlers • Zero Blocking Dialogs
   ============================================================================ */
/* __V2500_MP3_FAITH_SELFPACED_FAMILY_AND_FRESH_AI__ */
(function () {
  'use strict';

  var TELC = window.TELC;
  if (!TELC || TELC._v2500FaithSelfPacedLoaded) return;
  TELC._v2500FaithSelfPacedLoaded = true;

  var esc = (TELC.kit && TELC.kit.esc) ? TELC.kit.esc : function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  function toast(title, msg) {
    if (typeof TELC.showToast === 'function') {
      TELC.showToast(title, msg || '', false);
    }
  }

  function realTodayIso() {
    if (TELC.kit && TELC.kit.time && typeof TELC.kit.time.todayIso === 'function') {
      return TELC.kit.time.todayIso();
    }
    var n = new Date();
    return n.getFullYear() + '-' +
      String(n.getMonth() + 1).padStart(2, '0') + '-' +
      String(n.getDate()).padStart(2, '0');
  }

  function getActiveFaithDateIso(optDayObj) {
    if (optDayObj && optDayObj.id && /^\d{4}-\d{2}-\d{2}$/.test(optDayObj.id)) {
      return optDayObj.id;
    }
    if (TELC.getLifeDayObj) {
      var ld = TELC.getLifeDayObj();
      if (ld && ld.id && /^\d{4}-\d{2}-\d{2}$/.test(ld.id)) return ld.id;
    }
    return (TELC.state && TELC.state.selectedDayId) || realTodayIso();
  }

  /* ------------------------------------------------------------------------
     1. SYNCED STATE DEFAULTS
     ------------------------------------------------------------------------ */
  var SYNCED_DEFAULTS = {
    faithSelfPacedV2500: {},               /* { morning: {...}, family: {...}, evening: {...} } */
    faithFamilyActiveMembersV2500: {       /* Daniel toggled off by default; 1-tap to include anytime */
      mem_hennie: true,
      mem_christelle: true,
      mem_juandre: true,
      mem_divan: true,
      mem_daniel: false
    },
    faithFamilyAnsweredV2500: {},          /* { 'YYYY-MM-DD': { mem_hennie: true, ... } } */
    faithAutoQuestionsCacheV2500: {}       /* Keyed by date+passages+members -> fresh online AI Qs */
  };

  if (typeof TELC.registerDefaults === 'function') {
    TELC.registerDefaults(SYNCED_DEFAULTS);
  }
  if (TELC.state) {
    Object.keys(SYNCED_DEFAULTS).forEach(function (k) {
      if (typeof TELC.state[k] === 'undefined') {
        TELC.state[k] = JSON.parse(JSON.stringify(SYNCED_DEFAULTS[k]));
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. ENROLLED FAMILY PROFILES & DYNAMIC AGE RESOLVER (ISSUE 6)
     ------------------------------------------------------------------------ */
  var FALLBACK_FAMILY_PROFILES = [
    { id: 'mem_hennie',     icon: '👨', name: 'Hennie',     role: 'Husband, Dad & Engineer', dob: '1984-05-16', interests: 'Steadfast leadership, engineering, fatherhood & German sprint' },
    { id: 'mem_christelle', icon: '💍', name: 'Christelle', role: 'Wife & Mom',              dob: '1986-12-11', interests: 'Peaceful rest, marriage connection, family warmth & grace' },
    { id: 'mem_juandre',    icon: '👦', name: 'Juandré',    role: 'Eldest Son',              dob: '2015-01-10', interests: 'Chess & strategy, electronics/tech curiosity & courage as eldest brother' },
    { id: 'mem_divan',      icon: '👦', name: 'Divan',      role: 'Middle Son',              dob: '2018-08-10', interests: 'Lego & Kapla builds, active games, riddles & joyful imagination' },
    { id: 'mem_daniel',     icon: '👶', name: 'Daniel',     role: 'Youngest Son',            dob: '2026-07-13', interests: 'Growing up safe in Jesus\'s love, gentle songs & bedtime blessing' }
  ];

  function computeAgeInfo(dobIso, refIso) {
    if (!dobIso || !/^\d{4}-\d{2}-\d{2}$/.test(dobIso)) return { years: 30, monthsTotal: 360, label: '' };
    var dp = dobIso.split('-').map(Number);
    var rp = String(refIso || realTodayIso()).split('-').map(Number);
    var months = (rp[0] - dp[0]) * 12 + (rp[1] - dp[1]);
    if (rp[2] < dp[2]) months--;
    if (months < 0) months = 0;
    if (months < 24) {
      return { years: +(months / 12).toFixed(1), monthsTotal: months, label: months + 'm' };
    }
    var yrs = Math.floor(months / 12);
    return { years: yrs, monthsTotal: months, label: yrs + 'y' };
  }

  function getMergedEnrolledFamilyMembers(refIso) {
    var byId = {};
    var order = [];
    FALLBACK_FAMILY_PROFILES.forEach(function (d) {
      byId[d.id] = Object.assign({}, d);
      order.push(d.id);
    });
    var stored = (TELC.state && Array.isArray(TELC.state.familyEnrolledMembers)) ? TELC.state.familyEnrolledMembers : [];
    stored.forEach(function (m) {
      if (!m || !m.id || m.deleted) return;
      /* Skip wedding anniversary milestone entries — keep actual people */
      if (m.kind && m.kind !== 'birthday' && m.kind !== 'person' && m.kind !== 'member') return;
      if (!byId[m.id]) order.push(m.id);
      byId[m.id] = Object.assign(byId[m.id] || {}, m);
    });
    return order.map(function (id) {
      var p = byId[id];
      var age = computeAgeInfo(p.dob, refIso);
      return Object.assign({}, p, { ageYears: age.years, ageMonths: age.monthsTotal, ageBadge: age.label });
    }).filter(function (p) { return Boolean(p && p.name); });
  }

  function ensureActiveMembersMap(members) {
    var st = TELC.state;
    if (!st.faithFamilyActiveMembersV2500 || typeof st.faithFamilyActiveMembersV2500 !== 'object') {
      st.faithFamilyActiveMembersV2500 = JSON.parse(JSON.stringify(SYNCED_DEFAULTS.faithFamilyActiveMembersV2500));
    }
    var map = st.faithFamilyActiveMembersV2500;
    members.forEach(function (m) {
      if (typeof map[m.id] === 'undefined') {
        /* Default babies < 24 months to false (toggleable ON in 1 tap), older children/adults to true */
        map[m.id] = m.ageMonths >= 24;
      }
    });
    return map;
  }

  /* ------------------------------------------------------------------------
     3. SELF-PACED BIBLE PLAN TRACKER (ISSUE 3 — ZERO DUPLICATES, ZERO CATCH-BACK)
     ------------------------------------------------------------------------ */
  function getSlotCfg(slot) {
    var st = TELC.state;
    if (!st || !st.faithSlotConfig || !st.faithSlotConfig[slot]) return null;
    return st.faithSlotConfig[slot];
  }

  function isSlotUsingDedicatedPlan(slot, sc) {
    if (!sc) return false;
    if (slot === 'morning') return Boolean(sc.planId && sc.planId !== 'plan_default_sprint');
    if (slot === 'family') return sc.mode !== 'link_morning' && Boolean(sc.planId && sc.planId !== 'plan_default_sprint');
    if (slot === 'evening') return sc.mode === 'plan' && Boolean(sc.planId && sc.planId !== 'plan_default_sprint');
    return false;
  }

  function ensureSlotTracker(slot, sc, activeIso) {
    var st = TELC.state;
    st.faithSelfPacedV2500 = st.faithSelfPacedV2500 || {};
    var tr = st.faithSelfPacedV2500[slot];
    var curPlanId = (sc && sc.planId) || '';

    if (!tr || tr.planId !== curPlanId) {
      tr = {
        planId: curPlanId,
        firstUsedIso: activeIso,
        activeStepIdx: Math.max(0, Number((sc && sc.cursor) || 0)),
        assignedDateIso: activeIso,
        completedDateIso: '',
        completedSteps: {}
      };
      st.faithSelfPacedV2500[slot] = tr;
      TELC.saveState();
    }
    return tr;
  }

  function hasNaturalSlotCompletionOnDate(slot, dateIso) {
    var st = TELC.state;
    if (!st || !dateIso) return false;
    var bDone = (st.dayBlocksDone && st.dayBlocksDone[dateIso]) || {};
    var hDone = (st.dayHabits && st.dayHabits[dateIso]) || {};

    if (slot === 'morning') {
      if (hDone.faith || bDone.faith) return true;
      var jrn = (st.faithJournal && st.faithJournal[dateIso]) || {};
      var soapM = (st.faithSoapEntries && st.faithSoapEntries[dateIso + '::morning']) || (st.faithSoapEntries && st.faithSoapEntries[dateIso] && st.faithSoapEntries[dateIso].morning) || {};
      var textLenM = String(jrn.obs || '').trim().length + String(jrn.app || '').trim().length + String(soapM.keyVerse || '').trim().length;
      return textLenM >= 14;
    }

    if (slot === 'family') {
      if (bDone.faith_fam_devo) return true;
      var famD = (st.faithFamilyDevo && st.faithFamilyDevo[dateIso]) || {};
      if ((String(famD.notes || '').trim().length + String(famD.prayer || '').trim().length) >= 12) return true;
      var ansMap = (st.faithFamilyAnsweredV2500 && st.faithFamilyAnsweredV2500[dateIso]) || {};
      var answeredCnt = Object.keys(ansMap).filter(function (k) { return Boolean(ansMap[k]); }).length;
      return answeredCnt >= 2;
    }

    if (slot === 'evening') {
      if (bDone.faith_eve_devo) return true;
      var eveD = (st.faithEveningDevo && st.faithEveningDevo[dateIso]) || {};
      var textLenE = String(eveD.gratitude || '').trim().length + String(eveD.surrender || '').trim().length + String(eveD.prayer || '').trim().length;
      return textLenE >= 12;
    }

    return false;
  }

  function markSlotStepCompletedForDate(slot, dateIso, silent) {
    var sc = getSlotCfg(slot);
    if (!sc || !isSlotUsingDedicatedPlan(slot, sc)) return false;
    var iso = dateIso || realTodayIso();
    var tr = ensureSlotTracker(slot, sc, iso);
    if (tr.completedDateIso === iso) return false;

    tr.completedDateIso = iso;
    tr.completedSteps = tr.completedSteps || {};
    tr.completedSteps[String(tr.activeStepIdx)] = iso;

    /* Also sync Module 31's faithPlanDoneDays map if used */
    if (TELC.state.faithPlanDoneDays) {
      TELC.state.faithPlanDoneDays[sc.planId + '::' + tr.activeStepIdx] = true;
    }
    TELC.saveState();
    if (!silent) {
      toast(
        '✅ Plan Day ' + (tr.activeStepIdx + 1) + ' Finished!',
        'Automatically queued Day ' + (tr.activeStepIdx + 2) + ' for your next day (zero catch-back needed).'
      );
    }
    return true;
  }

  function unmarkSlotStepCompletedForDate(slot, dateIso) {
    var sc = getSlotCfg(slot);
    if (!sc || !isSlotUsingDedicatedPlan(slot, sc)) return;
    var iso = dateIso || realTodayIso();
    var tr = ensureSlotTracker(slot, sc, iso);
    if (tr.completedDateIso === iso) {
      tr.completedDateIso = '';
      if (tr.completedSteps) delete tr.completedSteps[String(tr.activeStepIdx)];
      if (TELC.state.faithPlanDoneDays) {
        delete TELC.state.faithPlanDoneDays[sc.planId + '::' + tr.activeStepIdx];
      }
      TELC.saveState();
      toast('↩ Plan Day Re-Opened', 'Staying on Day ' + (tr.activeStepIdx + 1) + ' until you finish it.');
    }
  }

  function syncSelfPacedCursorBeforeResolve(d, slot) {
    var sc = getSlotCfg(slot);
    if (!sc || !isSlotUsingDedicatedPlan(slot, sc)) return;

    var activeIso = getActiveFaithDateIso(d);
    var todayReal = realTodayIso();
    /* Only auto-advance based on dates up to real today so browsing future calendar dates never mutates your live cursor */
    var evalIso = activeIso > todayReal ? todayReal : activeIso;
    var tr = ensureSlotTracker(slot, sc, evalIso);

    /* 1. Check if user naturally completed the active step on its assigned date (or today) */
    if (!tr.completedDateIso) {
      if (hasNaturalSlotCompletionOnDate(slot, tr.assignedDateIso)) {
        tr.completedDateIso = tr.assignedDateIso;
        tr.completedSteps = tr.completedSteps || {};
        tr.completedSteps[String(tr.activeStepIdx)] = tr.assignedDateIso;
        TELC.saveState();
      } else if (evalIso !== tr.assignedDateIso && hasNaturalSlotCompletionOnDate(slot, evalIso)) {
        tr.completedDateIso = evalIso;
        tr.completedSteps = tr.completedSteps || {};
        tr.completedSteps[String(tr.activeStepIdx)] = evalIso;
        TELC.saveState();
      }
    }

    /* 2. If the current step WAS completed on an earlier calendar day (`evalIso > tr.completedDateIso`),
          advance automatically by +1 for the new day! If NOT completed, hold exact place (zero catch-back!). */
    if (tr.completedDateIso && evalIso > tr.completedDateIso) {
      tr.activeStepIdx = Math.max(0, Number(tr.activeStepIdx || 0) + 1);
      sc.cursor = tr.activeStepIdx;
      tr.assignedDateIso = evalIso;
      tr.completedDateIso = '';
      TELC.saveState();
    } else {
      if (Number(sc.cursor) !== Number(tr.activeStepIdx)) {
        sc.cursor = tr.activeStepIdx;
      }
      if (!tr.assignedDateIso || (evalIso > tr.assignedDateIso && !tr.completedDateIso)) {
        /* Glide assigned date forward when days were skipped without completion — zero guilt! */
        tr.assignedDateIso = evalIso;
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. OFFLINE FALLBACK & AUTO-FRESH ONLINE AI QUESTIONS ENGINE (ISSUES 6 & 12)
     ------------------------------------------------------------------------ */
  var _inflightAiKey = '';

  function buildOfflineMemberQuestion(member, scripture, title) {
    var ref = scripture || 'today\'s passage';
    var thm = title || 'God\'s faithfulness';
    if (member.ageMonths < 24) {
      return 'Hold ' + member.name + ' (' + member.ageBadge + ') close and speak a 1-sentence blessing from ' + ref + ': "May you grow up safe and joyful under Jesus\'s care."';
    }
    if (member.ageYears <= 9) {
      return 'Picture the scene in ' + ref + ' (' + thm + ') — what stood out the most to you, and what is one brave or kind thing we can do tomorrow because Jesus is with us?';
    }
    if (member.ageYears <= 15) {
      return 'Looking at ' + ref + ', why do you think people reacted the way they did, and what does this passage prove about who Jesus really is in real-life pressure?';
    }
    if (/wife|mom|christelle/i.test(member.name + ' ' + member.role)) {
      return 'In the middle of a full family week, which verse or truth in ' + ref + ' brings the deepest comfort to your heart tonight, and how can we pray for you?';
    }
    return 'As husband and dad leading our home, where is ' + ref + ' (' + thm + ') calling us to let go of anxious effort and rest in Christ\'s steadfast authority?';
  }

  function buildOfflineBundle(mRes, fRes, eRes, activeMembers) {
    var famQs = {};
    activeMembers.forEach(function (m) {
      famQs[m.id] = buildOfflineMemberQuestion(m, fRes.scripture, fRes.title);
    });
    return {
      isOfflineFallback: true,
      morningQuestions: [
        'What does ' + mRes.scripture + ' reveal first about God\'s character, covenant mercy, and Christ\'s work?',
        'Where does ' + mRes.scripture + ' challenge anxious self-reliance in work, marriage, fatherhood, or German study today?',
        'Which single phrase in ' + mRes.scripture + ' can become your 1-breath anchor prayer when today gets busy?'
      ],
      morningQuickChips: [
        'What is the historical & redemptive-historical context of ' + mRes.scripture + '?',
        'Which ESV cross-references illuminate ' + mRes.scripture + ' most clearly?',
        'How can I live out ' + mRes.scripture + ' today with Christelle and our three boys?',
        'What practical obedience or peace does ' + mRes.scripture + ' call me into today?'
      ],
      familyIntro: 'Read ' + fRes.scripture + ' aloud together, then let each person at the table share their question below:',
      familyMemberQuestions: famQs,
      eveningQuestions: [
        'Looking back over today through ' + eRes.scripture + ', where did you see quiet mercies from the Lord?',
        'What unfinished worry from today can you hand over to God before sleep in light of ' + eRes.scripture + '?'
      ]
    };
  }

  function computeCacheKey(dateIso, mRes, fRes, eRes, activeMembers) {
    var memSig = activeMembers.map(function (m) { return m.id + ':' + m.ageBadge; }).join(',');
    return [dateIso, mRes.scripture, fRes.scripture, eRes.scripture, memSig].join('||');
  }

  function pruneQuestionsCache(cacheObj) {
    var keys = Object.keys(cacheObj || {});
    if (keys.length <= 12) return;
    keys.slice(0, keys.length - 12).forEach(function (oldK) {
      delete cacheObj[oldK];
    });
  }

  function triggerAutoFreshFaithAiQuestions(dateIso, mRes, fRes, eRes, activeMembers, forceRefresh) {
    var isOnline = (typeof navigator.onLine === 'boolean') ? navigator.onLine : true;
    var hasKey = Boolean(typeof TELC.callAI === 'function' && (!TELC.hasPersonalKey || TELC.hasPersonalKey()));
    if (!isOnline || !hasKey) return;

    var st = TELC.state;
    if (!st) return;
    st.faithAutoQuestionsCacheV2500 = st.faithAutoQuestionsCacheV2500 || {};
    var cKey = computeCacheKey(dateIso, mRes, fRes, eRes, activeMembers);

    if (!forceRefresh && st.faithAutoQuestionsCacheV2500[cKey] && !st.faithAutoQuestionsCacheV2500[cKey].isOfflineFallback) {
      return;
    }
    if (_inflightAiKey === cKey) return;
    _inflightAiKey = cKey;
    updateFreshStatusBadgesDom(true);

    var memberLines = activeMembers.map(function (m) {
      return '- id="' + m.id + '": ' + m.name + ' (' + (m.role || 'Family Member') + ', age ' + (m.ageBadge || 'adult') + '; interests/stage: ' + (m.interests || 'family faith') + ')';
    }).join('\n');

    var tr = (TELC.state && TELC.state.bibleTranslation) || 'ESV';
    var sys = [
      'You are a warm, Reformed/Christocentric ESV Bible & Family Devotional Pastor-Coach for a Christian family in Bremen.',
      'Generate fresh, passage-specific devotional reflection questions (NO generic boilerplate — cite concrete details, images, or verses from each passage!).',
      'For 20:00 Family Devotional ("familyMemberQuestions"), write ONE tailored question per listed family member ID:',
      '  * Adults (Hennie, Christelle): heart-level marriage, fatherhood/motherhood, grace & vocation application.',
      '  * Older child (~11-13y, Juandré): thoughtful logic, courage, character & "why/what does this prove about Jesus" question.',
      '  * Middle child (~7-9y, Divan): vivid story-imagination, action & everyday kindness/courage question.',
      '  * Baby/Toddler (<2y, Daniel, if included): a short 1-sentence spoken parental blessing or simple cuddle/song cue from the passage.',
      'Return ONLY valid JSON matching:',
      '{"morningQuestions":["Q1","Q2","Q3"],"morningQuickChips":["Study Q1","Study Q2","Study Q3","Study Q4"],"familyIntro":"1 warm sentence setting up the family reading","familyMemberQuestions":{"<memberId>":"personalized question"},"eveningQuestions":["Night Examen Q1","Night Surrender Q2"]}'
    ].join('\n');

    var prompt = [
      'Date: ' + dateIso + ' | Translation: ' + tr,
      '1. Morning Passage: ' + mRes.scripture + ' (' + (mRes.title || '') + ')',
      '2. 20:00 Family Passage: ' + fRes.scripture + ' (' + (fRes.title || '') + ')',
      '3. Evening Passage: ' + eRes.scripture + ' (' + (eRes.title || '') + ')',
      'Active Family Members at Table Tonight:\n' + memberLines
    ].join('\n');

    TELC.callAI({
      taskId: 'v2500-faith-auto-fresh-qs',
      tier: 'FAST',
      expectJson: true,
      temp: 0.55,
      maxTokens: 1500,
      system: sys,
      prompt: prompt
    }, function (res, err) {
      _inflightAiKey = '';
      if (!err && res && Array.isArray(res.morningQuestions) && res.familyMemberQuestions) {
        st.faithAutoQuestionsCacheV2500[cKey] = {
          isOfflineFallback: false,
          generatedAt: new Date().toISOString(),
          morningQuestions: res.morningQuestions.slice(0, 3),
          morningQuickChips: Array.isArray(res.morningQuickChips) ? res.morningQuickChips.slice(0, 4) : null,
          familyIntro: String(res.familyIntro || ''),
          familyMemberQuestions: res.familyMemberQuestions,
          eveningQuestions: Array.isArray(res.eveningQuestions) ? res.eveningQuestions.slice(0, 2) : []
        };
        pruneQuestionsCache(st.faithAutoQuestionsCacheV2500);
        TELC.saveState();
        hydrateFaithQuestionsInPlaceOrRender(dateIso, mRes, fRes, eRes);
        if (forceRefresh) {
          toast('⚡ Fresh AI Questions Ready!', 'Generated new passage-specific questions for Morning, Family & Evening.');
        }
      } else {
        updateFreshStatusBadgesDom(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. FOCUS-SAFE DOM RENDERERS FOR FAMILY MEMBER CARDS & SLOT QUESTIONS
     ------------------------------------------------------------------------ */
  function getResolvedQuestionsBundle(dateIso, mRes, fRes, eRes) {
    var allMembers = getMergedEnrolledFamilyMembers(dateIso);
    var actMap = ensureActiveMembersMap(allMembers);
    var activeMembers = allMembers.filter(function (m) { return Boolean(actMap[m.id]); });
    if (!activeMembers.length && allMembers.length) {
      activeMembers = [allMembers[0]];
    }

    var st = TELC.state || {};
    var cKey = computeCacheKey(dateIso, mRes, fRes, eRes, activeMembers);
    var cached = st.faithAutoQuestionsCacheV2500 && st.faithAutoQuestionsCacheV2500[cKey];

    var isOnline = (typeof navigator.onLine === 'boolean') ? navigator.onLine : true;
    var hasKey = Boolean(typeof TELC.callAI === 'function' && (!TELC.hasPersonalKey || TELC.hasPersonalKey()));
    if (isOnline && hasKey && (!cached || cached.isOfflineFallback)) {
      triggerAutoFreshFaithAiQuestions(dateIso, mRes, fRes, eRes, activeMembers, false);
    }

    var bundle = cached || buildOfflineBundle(mRes, fRes, eRes, activeMembers);
    return {
      bundle: bundle,
      allMembers: allMembers,
      activeMembers: activeMembers,
      actMap: actMap,
      isFetchingFresh: (_inflightAiKey === cKey),
      isLiveAi: Boolean(cached && !cached.isOfflineFallback)
    };
  }

  function renderSlotQuestionsHtml(slot, qInfo, scriptureRef) {
    var list = slot === 'evening' ? (qInfo.bundle.eveningQuestions || []) : (qInfo.bundle.morningQuestions || []);
    var statusBadge = qInfo.isFetchingFresh
      ? '<span data-v2500-ai-badge="1" class="tg bg-amber-100 text-amber-950 font-extrabold">⏳ Refreshing Fresh AI Qs…</span>'
      : qInfo.isLiveAi
        ? '<span data-v2500-ai-badge="1" class="tg bg-emerald-100 text-emerald-900 font-extrabold">⚡ Fresh Online AI</span>'
        : '<span data-v2500-ai-badge="1" class="tg bg-slate-200 text-slate-700 font-bold">📴 Offline Template</span>';

    return '<div id="v2500-slot-qs-' + esc(slot) + '" class="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/80 space-y-1.5 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-1">' +
        '<span class="text-[10px] font-extrabold uppercase text-amber-950">💡 Reflection Questions (' + esc(scriptureRef) + ')</span>' +
        '<div class="flex items-center gap-1">' +
          statusBadge +
          '<button type="button" data-v2500f-act="refresh-ai-qs" class="bg !py-0.5 !px-1.5 !text-[10px] font-extrabold" title="Generate Fresh AI Questions">🔄</button>' +
        '</div>' +
      '</div>' +
      '<ol class="list-decimal pl-4 space-y-1 text-slate-800 font-medium leading-snug">' +
        list.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') +
      '</ol>' +
    '</div>';
  }

  function renderFamilyPerMemberPanelHtml(dateIso, fRes, qInfo) {
    var st = TELC.state || {};
    var ansForDay = (st.faithFamilyAnsweredV2500 && st.faithFamilyAnsweredV2500[dateIso]) || {};
    var famQs = (qInfo.bundle && qInfo.bundle.familyMemberQuestions) || {};

    var statusPill = qInfo.isFetchingFresh
      ? '<span data-v2500-ai-badge="1" class="tg bg-amber-100 text-amber-950 font-extrabold">⏳ Generating Fresh Family Qs…</span>'
      : qInfo.isLiveAi
        ? '<span data-v2500-ai-badge="1" class="tg bg-emerald-100 text-emerald-900 font-extrabold">⚡ Fresh AI Per-Person</span>'
        : '<span data-v2500-ai-badge="1" class="tg bg-slate-200 text-slate-700 font-bold">📴 Offline Per-Person</span>';

    return '<div id="v2500-family-devo-members-panel" class="sc !bg-white !border-teal-300 space-y-2.5 text-xs">' +
      '<div class="flex flex-wrap items-center justify-between gap-1.5">' +
        '<span class="text-[10px] font-extrabold uppercase text-teal-900">👨‍👩‍👦‍👦 Everybody Gets a Question (' + esc(fRes.scripture) + ')</span>' +
        '<div class="flex items-center gap-1">' +
          statusPill +
          '<button type="button" data-v2500f-act="refresh-ai-qs" class="bg !py-0.5 !px-2 !text-[10px] font-extrabold">🔄 Fresh Qs</button>' +
        '</div>' +
      '</div>' +

      /* Member Toggle Pills (Hennie, Christelle, Juandré, Divan + Daniel toggleable anytime!) */
      '<div class="flex flex-wrap items-center gap-1.5">' +
        '<span class="text-[10px] font-bold text-slate-500">At Table:</span>' +
        qInfo.allMembers.map(function (m) {
          var on = Boolean(qInfo.actMap[m.id]);
          var ageTxt = m.ageBadge ? (' (' + m.ageBadge + ')') : '';
          return '<button type="button" data-v2500f-act="toggle-fam-member" data-mid="' + esc(m.id) + '" class="px-2.5 py-0.5 rounded-full text-[11px] transition ' +
            (on ? 'bg-teal-600 text-white font-extrabold shadow-2xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-300 font-semibold') + '">' +
            (on ? '✓ ' : '+ ') + esc((m.icon || '👤') + ' ' + m.name + ageTxt) +
          '</button>';
        }).join('') +
      '</div>' +

      (qInfo.bundle.familyIntro
        ? '<div class="text-[11px] text-slate-600 font-semibold leading-snug">' + esc(qInfo.bundle.familyIntro) + '</div>'
        : '') +

      /* Individual Question Card Per Participating Family Member */
      '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
        qInfo.activeMembers.map(function (m) {
          var qText = famQs[m.id] || buildOfflineMemberQuestion(m, fRes.scripture, fRes.title);
          var answered = Boolean(ansForDay[m.id]);
          var ageTxt = m.ageBadge ? (' • ' + m.ageBadge) : '';
          return '<div class="p-2.5 rounded-xl border transition space-y-1 ' +
            (answered ? 'bg-emerald-50/70 border-emerald-300' : 'bg-teal-50/50 border-teal-200/90') + '">' +
            '<div class="flex items-center justify-between gap-1.5">' +
              '<span class="font-extrabold text-teal-950">' + esc((m.icon || '👤') + ' ' + m.name + ageTxt) + '</span>' +
              '<button type="button" data-v2500f-act="toggle-mem-answered" data-mid="' + esc(m.id) + '" data-iso="' + esc(dateIso) + '" class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold ' +
                (answered ? 'bg-emerald-600 text-white' : 'bg-white text-teal-900 border border-teal-300 hover:bg-teal-100') + '">' +
                (answered ? '✓ Shared' : 'Mark Shared') +
              '</button>' +
            '</div>' +
            '<p class="text-slate-800 font-medium leading-snug">“' + esc(qText) + '”</p>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  function renderSelfPacedStatusStripHtml(slot, dateIso) {
    var sc = getSlotCfg(slot);
    if (!sc || !isSlotUsingDedicatedPlan(slot, sc)) return '';
    var tr = ensureSlotTracker(slot, sc, dateIso);
    var isDoneToday = (tr.completedDateIso === dateIso);

    return '<div data-v2500-selfpaced-bar="' + esc(slot) + '" class="mt-1.5 px-2.5 py-1.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-[11px] ' +
      (isDoneToday ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950' : 'bg-amber-50/70 border-amber-200/90 text-amber-950') + '">' +
      '<div class="font-bold">' +
        (isDoneToday
          ? ('✅ Day ' + (tr.activeStepIdx + 1) + ' Finished (' + esc(dateIso) + ') • Automatically moves to Day ' + (tr.activeStepIdx + 2) + ' tomorrow!')
          : ('🧭 Self-Paced Plan (Started ' + esc(tr.firstUsedIso) + ') • Day ' + (tr.activeStepIdx + 1) + ' holds your spot until finished')) +
      '</div>' +
      '<button type="button" data-v2500f-act="toggle-plan-day-done" data-slot="' + esc(slot) + '" data-iso="' + esc(dateIso) + '" class="px-2.5 py-0.5 rounded-lg font-extrabold ' +
        (isDoneToday ? 'bg-white text-emerald-900 border border-emerald-300' : 'bg-emerald-600 text-white shadow-2xs') + '">' +
        (isDoneToday ? '↩ Undo Finish' : '✓ Finish Day ' + (tr.activeStepIdx + 1)) +
      '</button>' +
    '</div>';
  }

  function updateFreshStatusBadgesDom(busy) {
    var badges = document.querySelectorAll('[data-v2500-ai-badge]');
    Array.prototype.forEach.call(badges, function (el) {
      if (busy) {
        el.textContent = '⏳ Refreshing Fresh AI Qs…';
        el.className = 'tg bg-amber-100 text-amber-950 font-extrabold';
      }
    });
  }

  function hydrateFaithQuestionsInPlaceOrRender(dateIso, mRes, fRes, eRes) {
    if (!TELC.state || TELC.state.activeTab !== 'faith') return;
    var activeEl = document.activeElement;
    var userIsTyping = Boolean(activeEl && (activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'INPUT'));

    var qInfo = getResolvedQuestionsBundle(dateIso, mRes, fRes, eRes);

    /* Update Morning, Family & Evening question boxes in-place so active typing never loses focus! */
    var mBox = document.getElementById('v2500-slot-qs-morning');
    if (mBox) {
      var tmpM = document.createElement('div');
      tmpM.innerHTML = renderSlotQuestionsHtml('morning', qInfo, mRes.scripture);
      if (tmpM.firstElementChild) mBox.replaceWith(tmpM.firstElementChild);
    }

    var fBox = document.getElementById('v2500-family-devo-members-panel');
    if (fBox) {
      var tmpF = document.createElement('div');
      tmpF.innerHTML = renderFamilyPerMemberPanelHtml(dateIso, fRes, qInfo);
      if (tmpF.firstElementChild) fBox.replaceWith(tmpF.firstElementChild);
    }

    var eBox = document.getElementById('v2500-slot-qs-evening');
    if (eBox) {
      var tmpE = document.createElement('div');
      tmpE.innerHTML = renderSlotQuestionsHtml('evening', qInfo, eRes.scripture);
      if (tmpE.firstElementChild) eBox.replaceWith(tmpE.firstElementChild);
    }

    upgradeMorningQuickChipsInDom(qInfo);

    if (!userIsTyping && !mBox && !fBox && typeof TELC.renderMain === 'function') {
      TELC.renderMain();
    }
  }

  function upgradeMorningQuickChipsInDom(qInfo) {
    var freshChips = qInfo && qInfo.bundle && qInfo.bundle.morningQuickChips;
    if (!Array.isArray(freshChips) || freshChips.length < 3) return;

    /* Desktop quick question buttons */
    var askBtns = document.querySelectorAll('#app-main button[data-act="faith-ask"][data-q]');
    if (askBtns.length >= 3) {
      Array.prototype.forEach.call(askBtns, function (btn, idx) {
        if (!freshChips[idx]) return;
        btn.setAttribute('data-q', freshChips[idx]);
        btn.textContent = freshChips[idx];
      });
    }
    /* Phone quick question <select> */
    var chipSel = document.querySelector('#app-main select[data-v235-faith-chip]');
    if (chipSel && chipSel.options && chipSel.options.length > 1) {
      for (var i = 1; i < chipSel.options.length && (i - 1) < freshChips.length; i++) {
        chipSel.options[i].value = freshChips[i - 1];
        chipSel.options[i].textContent = '+ ' + freshChips[i - 1];
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. WRAP `TELC.BiblePlans` & ENHANCE FAITH DOM VIA RENDER BUS (`52-`)
     ------------------------------------------------------------------------ */
  function bindBiblePlansHooks() {
    var BP = TELC.BiblePlans;
    if (!BP || BP._v2500SelfPacedWrapped) return;
    BP._v2500SelfPacedWrapped = true;

    var origResolveSlot = BP.resolveSlot;
    if (typeof origResolveSlot === 'function') {
      BP.resolveSlot = function (d, slot) {
        var normSlot = (slot === 'family' || slot === 'evening') ? slot : 'morning';
        /* Sync morning first if evening/family depends on morning */
        if (normSlot !== 'morning') syncSelfPacedCursorBeforeResolve(d, 'morning');
        syncSelfPacedCursorBeforeResolve(d, normSlot);
        return origResolveSlot.apply(BP, arguments);
      };
    }

    var origRenderSlotPlanBar = BP.renderSlotPlanBar;
    if (typeof origRenderSlotPlanBar === 'function') {
      BP.renderSlotPlanBar = function (d, slot, res) {
        var normSlot = (slot === 'family' || slot === 'evening') ? slot : 'morning';
        var baseHtml = origRenderSlotPlanBar.apply(BP, arguments);
        return baseHtml + renderSelfPacedStatusStripHtml(normSlot, getActiveFaithDateIso(d));
      };
    }

    var origRenderSlotQuestionsBox = BP.renderSlotQuestionsBox;
    BP.renderSlotQuestionsBox = function (d, slot, res) {
      var normSlot = (slot === 'family' || slot === 'evening') ? slot : 'morning';
      var dateIso = getActiveFaithDateIso(d);
      var mRes = normSlot === 'morning' && res ? res : BP.resolveSlot(d, 'morning');
      var fRes = normSlot === 'family' && res ? res : BP.resolveSlot(d, 'family');
      var eRes = normSlot === 'evening' && res ? res : BP.resolveSlot(d, 'evening');
      var qInfo = getResolvedQuestionsBundle(dateIso, mRes, fRes, eRes);

      if (normSlot === 'family') {
        return renderFamilyPerMemberPanelHtml(dateIso, fRes, qInfo);
      }
      var targetRes = normSlot === 'evening' ? eRes : mRes;
      if (targetRes) {
        return renderSlotQuestionsHtml(normSlot, qInfo, targetRes.scripture);
      }
      return typeof origRenderSlotQuestionsBox === 'function' ? origRenderSlotQuestionsBox.apply(BP, arguments) : '';
    };
  }

  function enhanceFaithDomPostRender() {
    bindBiblePlansHooks();
    if (!TELC.state || TELC.state.activeTab !== 'faith' || !TELC.BiblePlans) return;

    var d = TELC.getLifeDayObj ? TELC.getLifeDayObj() : { id: getActiveFaithDateIso() };
    var dateIso = getActiveFaithDateIso(d);
    var BP = TELC.BiblePlans;
    var mRes = BP.resolveSlot(d, 'morning');
    var fRes = BP.resolveSlot(d, 'family');
    var eRes = BP.resolveSlot(d, 'evening');
    var qInfo = getResolvedQuestionsBundle(dateIso, mRes, fRes, eRes);

    /* Hide legacy generic static Table Guide card inside #faith-sec-family when Per-Member Panel is mounted */
    var famSec = document.getElementById('faith-sec-family');
    if (famSec && document.getElementById('v2500-family-devo-members-panel')) {
      var legacyBtn = famSec.querySelector('[data-act="v221-faith-fam-ai"]');
      var legacyCard = legacyBtn && legacyBtn.closest ? legacyBtn.closest('.sc') : null;
      if (legacyCard) legacyCard.style.display = 'none';
    }

    upgradeMorningQuickChipsInDom(qInfo);
  }

  bindBiblePlansHooks();
  if (typeof TELC.onAfterRender === 'function') {
    TELC.onAfterRender('v2500-66-faith-enhance', 52, enhanceFaithDomPostRender);
  }

  /* ------------------------------------------------------------------------
     7. AUTOMATIC COMPLETION LISTENERS & CLICK DELEGATION
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (ev) {
    /* Sync manual <- / -> plan stepping (`bp31-step`) with self-paced tracker */
    var stepBtn = ev.target && ev.target.closest ? ev.target.closest('[data-act="bp31-step"]') : null;
    if (stepBtn) {
      var sl = stepBtn.getAttribute('data-slot') || 'morning';
      setTimeout(function () {
        var sc = getSlotCfg(sl);
        if (sc && isSlotUsingDedicatedPlan(sl, sc)) {
          var tr = ensureSlotTracker(sl, sc, getActiveFaithDateIso());
          tr.activeStepIdx = Math.max(0, Number(sc.cursor) || 0);
          tr.assignedDateIso = getActiveFaithDateIso();
          tr.completedDateIso = '';
          TELC.saveState();
          if (typeof TELC.renderMain === 'function') TELC.renderMain();
        }
      }, 20);
      return;
    }

    /* Auto-detect completion when user taps Morning/Family/Evening Mark Complete or Module 31 Complete Step */
    var doneHabitBtn = ev.target && ev.target.closest
      ? ev.target.closest('[data-act="toggle-habit"][data-hk="faith"], [data-act="v221-tog-faith-blk"], [data-act="bp31-complete-step"], [data-act="bp31-tog-done"]')
      : null;
    if (doneHabitBtn) {
      setTimeout(function () {
        var iso = getActiveFaithDateIso();
        ['morning', 'family', 'evening'].forEach(function (slotKey) {
          if (hasNaturalSlotCompletionOnDate(slotKey, iso)) {
            markSlotStepCompletedForDate(slotKey, iso, false);
          }
        });
        if (TELC.state && TELC.state.activeTab === 'faith' && typeof TELC.renderMain === 'function') {
          TELC.renderMain();
        }
      }, 30);
      return;
    }

    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-v2500f-act]') : null;
    if (!btn || !TELC.state) return;
    var act = btn.getAttribute('data-v2500f-act');

    if (act === 'toggle-plan-day-done') {
      var slot = btn.getAttribute('data-slot') || 'morning';
      var isoDate = btn.getAttribute('data-iso') || getActiveFaithDateIso();
      var sc0 = getSlotCfg(slot);
      var tr0 = ensureSlotTracker(slot, sc0, isoDate);
      if (tr0.completedDateIso === isoDate) {
        unmarkSlotStepCompletedForDate(slot, isoDate);
      } else {
        markSlotStepCompletedForDate(slot, isoDate, false);
      }
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'toggle-fam-member') {
      var mid = btn.getAttribute('data-mid');
      if (!mid) return;
      var members = getMergedEnrolledFamilyMembers(getActiveFaithDateIso());
      var map = ensureActiveMembersMap(members);
      map[mid] = !map[mid];
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'toggle-mem-answered') {
      var mId = btn.getAttribute('data-mid');
      var dIso = btn.getAttribute('data-iso') || getActiveFaithDateIso();
      if (!mId) return;
      TELC.state.faithFamilyAnsweredV2500 = TELC.state.faithFamilyAnsweredV2500 || {};
      TELC.state.faithFamilyAnsweredV2500[dIso] = TELC.state.faithFamilyAnsweredV2500[dIso] || {};
      TELC.state.faithFamilyAnsweredV2500[dIso][mId] = !TELC.state.faithFamilyAnsweredV2500[dIso][mId];
      if (hasNaturalSlotCompletionOnDate('family', dIso)) {
        markSlotStepCompletedForDate('family', dIso, false);
      }
      TELC.saveState();
      if (typeof TELC.renderMain === 'function') TELC.renderMain();
    } else if (act === 'refresh-ai-qs') {
      if (!TELC.BiblePlans) return;
      var dObj = TELC.getLifeDayObj ? TELC.getLifeDayObj() : { id: getActiveFaithDateIso() };
      var actIso = getActiveFaithDateIso(dObj);
      var mR = TELC.BiblePlans.resolveSlot(dObj, 'morning');
      var fR = TELC.BiblePlans.resolveSlot(dObj, 'family');
      var eR = TELC.BiblePlans.resolveSlot(dObj, 'evening');
      var allM = getMergedEnrolledFamilyMembers(actIso);
      var aMap = ensureActiveMembersMap(allM);
      var activeM = allM.filter(function (x) { return Boolean(aMap[x.id]); });
      triggerAutoFreshFaithAiQuestions(actIso, mR, fR, eR, activeM, true);
    }
  });

  /* Auto-check plan completion when user finishes writing S.O.A.P. / Family / Evening reflection notes */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t || !t.hasAttribute) return;
    var slotHit = '';
    if (t.hasAttribute('data-fjrn') || t.getAttribute('data-fsoap-kv') === 'morning') slotHit = 'morning';
    else if (t.hasAttribute('data-ffam')) slotHit = 'family';
    else if (t.hasAttribute('data-feve') || t.getAttribute('data-fsoap-kv') === 'evening') slotHit = 'evening';
    if (!slotHit) return;

    setTimeout(function () {
      var iso = getActiveFaithDateIso();
      if (hasNaturalSlotCompletionOnDate(slotHit, iso)) {
        if (markSlotStepCompletedForDate(slotHit, iso, false)) {
          /* Update self-paced status strip in-place without disturbing focus */
          var oldBar = document.querySelector('[data-v2500-selfpaced-bar="' + slotHit + '"]');
          if (oldBar) {
            var wrap = document.createElement('div');
            wrap.innerHTML = renderSelfPacedStatusStripHtml(slotHit, iso);
            if (wrap.firstElementChild) oldBar.replaceWith(wrap.firstElementChild);
          }
        }
      }
    }, 50);
  });

  /* Auto-upgrade offline questions to fresh AI questions immediately if device reconnects while on Faith */
  window.addEventListener('online', function () {
    if (TELC.state && TELC.state.activeTab === 'faith' && TELC.BiblePlans) {
      var dObj = TELC.getLifeDayObj ? TELC.getLifeDayObj() : { id: getActiveFaithDateIso() };
      var actIso = getActiveFaithDateIso(dObj);
      hydrateFaithQuestionsInPlaceOrRender(
        actIso,
        TELC.BiblePlans.resolveSlot(dObj, 'morning'),
        TELC.BiblePlans.resolveSlot(dObj, 'family'),
        TELC.BiblePlans.resolveSlot(dObj, 'evening')
      );
    }
  });

  /* Trigger initial enhancement if Faith tab is already open when lazy bundle finishes loading */
  if (TELC.state && TELC.state.activeTab === 'faith' && typeof TELC.renderMain === 'function') {
    setTimeout(function () { TELC.renderMain(); }, 10);
  }
})();
