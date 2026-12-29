/* __V2413_GUARD_SET_SUB_RAIL__ */
(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;
    var esc = TELC.kit.esc;

    /* __V235_MP1_MOBILE_SHELL_AND_SHUFFLE__ */
    TELC.registerDefaults({ deviceModeOverride: 'auto', phoneHabitDisplay: 'collapsed' });
    var _booted07 = false, _phoneHdrMoreOpen = false;

    var htmlEl = document.documentElement;
    var GRADE_SELECTOR = '[data-act="de-grade"],[data-act="de-grade-grid"],[data-act="sb-grade-mat"],[data-act="grade-brief"],[data-act="grade-oral"],[data-act="grade-cloze"],[data-act="grade-card"],[data-act="grade-sbq"],[data-act="verb-grade-jrn"],[data-act="sb-grade-replay"],[data-act="rd-check"]';

    var device = TELC.device = {
      mode: 'desktop',
      autoMode: 'desktop',
      override: TELC.state.deviceModeOverride || 'auto',
      pointer: 'mouse',
      uaMobile: false,
      coarse: false,
      width: window.innerWidth || 1024,
      height: window.innerHeight || 768,
      kbOpen: false
    };

    /* 1. Multi-Signal Phone vs. Computer Detection */
    function evaluateDevice() {
      var ua = navigator.userAgent || '';
      var uaMob = Boolean((navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPod|IEMobile|Opera Mini|Mobile/i.test(ua));
      var coarse = Boolean((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ((navigator.maxTouchPoints || 0) > 1 && /Android|iPhone|iPad|Mobile/i.test(ua)));
      var w = window.innerWidth || htmlEl.clientWidth || 1024;
      var h = window.innerHeight || htmlEl.clientHeight || 768;

      var autoMode = (uaMob || (coarse && w < 900) || w < 720) ? 'phone' : 'desktop';
      var ov = TELC.state.deviceModeOverride || 'auto';
      if (ov !== 'auto' && ov !== 'phone' && ov !== 'desktop') ov = 'auto';
      var eff = ov === 'auto' ? autoMode : ov;
      var ptr = (uaMob || coarse || eff === 'phone') ? 'touch' : 'mouse';

      var prevMode = device.mode;
      device.uaMobile = uaMob;
      device.coarse = coarse;
      device.width = w;
      device.height = h;
      device.autoMode = autoMode;
      device.override = ov;
      device.mode = eff;
      device.pointer = ptr;

      htmlEl.setAttribute('data-device', eff);
      htmlEl.setAttribute('data-pointer', ptr);

      updateVirtualKeyboardState();
      syncHeaderDeviceControls();

      if (prevMode !== eff) {
        _phoneHdrMoreOpen = false;
        if (_booted07 && typeof TELC.renderMain === 'function') {
          TELC.renderMain();
        } else {
          enhanceAdaptiveDOM();
        }
      }
    }

    /* 2. Mobile Virtual Keyboard & VisualViewport Offset Tracking */
    function isGermanTextField(el) {
      if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return false;
      if (el.readOnly || el.disabled) return false;
      if (el.tagName === 'TEXTAREA') return true;
      var tp = (el.type || 'text').toLowerCase();
      if (tp !== 'text' && tp !== 'search') return false;
      if (el.id === 'p-ai-key' || el.id === 'p-ai-custom-model' || el.id === 'set-key') return false;
      return true;
    }

    function updateVirtualKeyboardState() {
      var vv = window.visualViewport;
      var fullH = window.innerHeight || htmlEl.clientHeight || 768;
      var vvH = vv ? vv.height : fullH;
      var shrink = fullH - vvH;
      var active = document.activeElement;
      var editing = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
      var kbOpen = device.mode === 'phone' && Boolean(editing && shrink > 115);

      device.kbOpen = kbOpen;
      htmlEl.setAttribute('data-kb', kbOpen ? 'open' : 'closed');
      if (vv) {
        var bottomGap = Math.max(0, Math.round(fullH - (vv.height + vv.offsetTop)));
        htmlEl.style.setProperty('--vv-bottom', bottomGap + 'px');
      } else {
        htmlEl.style.setProperty('--vv-bottom', '0px');
      }

      var showDock = device.mode === 'phone' && isGermanTextField(active);
      htmlEl.setAttribute('data-dock', showDock ? 'visible' : 'hidden');
      var gradeBtn = document.getElementById('dock-grade-btn');
      if (gradeBtn) {
        gradeBtn.style.display = findSmartGradeButton() ? 'inline-flex' : 'none';
      }
    }

    /* 3. Sync Header Pills & Status Readouts */
    function syncHeaderDeviceControls() {
      var devBtn = document.getElementById('btn-hdr-device');
      if (devBtn) {
        var isPhone = device.mode === 'phone';
        var suffix = device.override === 'auto' ? 'Auto' : 'Lock';
        devBtn.textContent = (isPhone ? '📱 ' : '💻 ') + (device.override === 'auto' ? (isPhone ? 'Auto' : 'Auto') : (isPhone ? 'Phone' : 'Desktop'));
        devBtn.className = 'px-2.5 py-2 rounded-xl border text-xs font-extrabold transition ' +
          (device.override === 'auto'
            ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
            : 'border-indigo-400/60 bg-indigo-600/40 hover:bg-indigo-600/60 text-white');
        devBtn.title = 'Layout: ' + (isPhone ? 'Phone' : 'Computer') + ' (' + suffix + ', ' + device.width + 'px) — Click to switch Auto / Phone / Computer';
      }

      var chimeBtn = document.getElementById('btn-hdr-chime');
      if (chimeBtn) {
        chimeBtn.textContent = device.mode === 'phone'
          ? (TELC.state.chimeEnabled ? '🔔' : '🔕')
          : (TELC.state.chimeEnabled ? '🔔 ON' : '🔕 OFF');
      }

      var deskReadout = document.getElementById('desktop-device-readout');
      if (deskReadout) {
        deskReadout.textContent = '💻 Computer Layout (' + (device.override === 'auto' ? 'Auto-Detected' : 'Forced Override') + ' • ' + device.width + '×' + device.height + ')';
      }
    }

    /* 4. Context-Aware Grade Finder (For Phone Thumb Dock & Computer Ctrl/Cmd+Enter) */
    function findSmartGradeButton() {
      var ref = (document.activeElement && isGermanTextField(document.activeElement)) ? document.activeElement : TELC.lastDeInput;
      if (ref && document.body.contains(ref)) {
        var card = ref.closest('.cd');
        if (card) {
          var localBtn = card.querySelector(GRADE_SELECTOR);
          if (localBtn && !localBtn.disabled) return localBtn;
        }
      }
      var scope = document.getElementById('study-stage') || document.getElementById('app-main');
      if (!scope) return null;
      var all = scope.querySelectorAll(GRADE_SELECTOR);
      for (var i = 0; i < all.length; i++) {
        if (!all[i].disabled && all[i].offsetParent !== null) return all[i];
      }
      return null;
    }

    function triggerSmartGrade() {
      var btn = findSmartGradeButton();
      if (btn) {
        btn.click();
        return true;
      }
      return false;
    }

    /* 5. Synchronous DOM Enhancements (2-Column Study Rail, Swipe Rails, Sticky Tables & Mat Bar) */
    function scrollActiveRailPills(root) {
      if (device.mode !== 'phone') return;
      var rails = (root || document).querySelectorAll('.m-rail');
      Array.prototype.forEach.call(rails, function (rail) {
        var act = rail.querySelector('.bg-indigo-600, .bp, .bd, .br, .ring-2');
        if (act && rail.scrollWidth > rail.clientWidth) {
          var targetLeft = Math.max(0, act.offsetLeft - Math.round((rail.clientWidth - act.offsetWidth) / 2));
          rail.scrollLeft = targetLeft;
        }
      });
    }

    function enhanceAdaptiveDOM() {
      var main = document.getElementById('app-main');
      if (!main) return;

      /* A. Wrap #study-subbar + #study-stage in #study-workspace for 2-column Desktop Sidebar */
      var subbar = /* __V2391_GUARD_V2381_RAIL__ */ (document.querySelector('#study-subbar[data-v2381-rail]') ? null : document.getElementById('study-subbar'));
      var stage = document.getElementById('study-stage');
      if (subbar && stage && (!subbar.parentNode || subbar.parentNode.id !== 'study-workspace')) {
        var ws = document.createElement('div');
        ws.id = 'study-workspace';
        subbar.parentNode.insertBefore(ws, subbar);
        ws.appendChild(subbar);
        ws.appendChild(stage);
      }
      if (subbar) subbar.classList.add('m-rail');

      /* B. Tag Horizontal Swipeable Sub-Navigation Pill Bars on Phone */
      var railProbes = [
        '[data-act="verb-sub"]',
        '[data-act="sbt-sub"]',
        '[data-act="sb-drawer"]',
        '[data-act="sb-demo"]',
        '[data-act="sb-pfilt"]',
        '[data-act="oral-cat"]',
        '[data-act="set-sub"]',
        '[data-act="jump-study"]'
      ];
      railProbes.forEach(function (sel) {
        var first = main.querySelector(sel);
        if (first && first.parentElement) first.parentElement.classList.add('m-rail');
      });

      /* C. Mark Tables for Sticky First Column on Phone */
      Array.prototype.forEach.call(main.querySelectorAll('table'), function (tbl) {
        tbl.classList.add('m-sticky-col');
      });

      /* D. Disable accidental HTML5 drag ghosting on touch phones; enable on computer */
      var allowDrag = device.mode === 'desktop' && device.pointer === 'mouse';
      Array.prototype.forEach.call(main.querySelectorAll('.sched-card'), function (sc) {
        sc.setAttribute('draggable', (allowDrag && !sc.classList.contains('is-skipped')) ? 'true' : 'false');
      });

      /* E. Sentence Builder Word-Order Mat: Split-Pane Desktop + Sticky Live Sentence Bar on Phone */
      var matGradeBtn = stage ? stage.querySelector('[data-act="sb-grade-mat"]') : null;
      var drawerProbe = stage ? stage.querySelector('[data-act="sb-drawer"]') : null;
      if (matGradeBtn && drawerProbe) {
        var darkBar = matGradeBtn.closest('.bg-slate-900');
        var matCard = matGradeBtn.closest('.cd');
        var drawersCard = drawerProbe.closest('.cd');
        if (darkBar) darkBar.classList.add('sb-assembled-bar');
        if (drawersCard) drawersCard.classList.add('sb-drawers-card');

        if (matCard && drawersCard && matCard.parentNode === drawersCard.parentNode && !matCard.parentNode.classList.contains('sb-mat-split')) {
          var splitWrap = document.createElement('div');
          splitWrap.className = 'sb-mat-split space-y-3 lg:space-y-0';
          matCard.parentNode.insertBefore(splitWrap, matCard);

          /* Create sticky mobile live-sentence bar spanning both Mat and 208 Card Drawers */
          if (darkBar) {
            var phoneBar = darkBar.cloneNode(true);
            phoneBar.className = 'sb-phone-live-mat p-2.5 rounded-2xl bg-slate-900/95 backdrop-blur text-white border border-indigo-400/40 shadow-lg flex-col gap-2';
            splitWrap.appendChild(phoneBar);
          }
          splitWrap.appendChild(matCard);
          splitWrap.appendChild(drawersCard);
        }
      }

      /* F. Tag inline TELC.umlautBar() containers so Phone hides duplicate umlaut strips */
      Array.prototype.forEach.call(main.querySelectorAll('[data-act="ins-umlaut"]'), function (uBtn) {
        var wrap = uBtn.parentElement;
        if (wrap && !wrap.classList.contains('v235-inline-umlaut')) {
          wrap.classList.add('v235-inline-umlaut');
        }
      });

      /* G. Mount & Sync Ultra-Clean Phone Header "⋯" Tools Button & Popover (Q5) */
      ensurePhoneHeaderMoreMenu();

      scrollActiveRailPills(main);
      syncHeaderDeviceControls();
      updateVirtualKeyboardState();
    }

    function ensurePhoneHeaderMoreMenu() {
      var ctrls = document.getElementById('hdr-controls');
      var setBtn = document.getElementById('btn-hdr-settings');
      if (ctrls && !document.getElementById('btn-hdr-phone-more')) {
        var mBtn = document.createElement('button');
        mBtn.id = 'btn-hdr-phone-more';
        mBtn.type = 'button';
        mBtn.setAttribute('data-act', 'v235-tog-hdr-more');
        mBtn.title = 'Quick Tools (Theme, Chime, Layout, Geistesblitz & Install)';
        mBtn.textContent = '⋯';
        ctrls.insertBefore(mBtn, setBtn || null);
      }
      if (!document.getElementById('phone-hdr-more-menu')) {
        var menu = document.createElement('div');
        menu.id = 'phone-hdr-more-menu';
        menu.setAttribute('aria-label', 'Mobile Header Quick Tools');
        document.body.appendChild(menu);
      }
      renderPhoneHeaderMoreMenu();
    }

    function renderPhoneHeaderMoreMenu() {
      var mBtn = document.getElementById('btn-hdr-phone-more');
      var menu = document.getElementById('phone-hdr-more-menu');
      if (mBtn) mBtn.classList.toggle('is-open', Boolean(_phoneHdrMoreOpen && device.mode === 'phone'));
      if (!menu) return;
      if (!_phoneHdrMoreOpen || device.mode !== 'phone') {
        menu.classList.remove('is-open');
        menu.innerHTML = '';
        return;
      }
      menu.classList.add('is-open');
      var isDark = htmlEl.getAttribute('data-theme') === 'dark';
      var chimeOn = Boolean(TELC.state && TELC.state.chimeEnabled);
      var ov = (TELC.state && TELC.state.deviceModeOverride) || 'auto';
      var layLbl = ov === 'auto' ? 'Auto (Phone)' : (ov === 'phone' ? 'Locked Phone' : 'Desktop');
      var isStandalone = htmlEl.getAttribute('data-standalone') === 'true';
      var gbCnt = ((TELC.state && TELC.state.geistesblitzIdeas) || []).filter(function (x) { return x && !x.deleted && !x.done; }).length;

      menu.innerHTML =
        '<div class="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-indigo-300 flex items-center justify-between"><span>📱 Quick Tools</span><button type="button" data-act="v235-close-hdr-more" class="text-slate-400 hover:text-white px-1">&times;</button></div>' +
        '<button type="button" data-act="v235-hdr-tool" data-run="v15-toggle-theme" class="v235-hdr-menu-item"><span>' + (isDark ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode') + '</span><span class="tg bg-slate-700 text-slate-200">' + (isDark ? 'Dark' : 'Light') + '</span></button>' +
        '<button type="button" data-act="v235-hdr-tool" data-run="toggle-chime" class="v235-hdr-menu-item"><span>' + (chimeOn ? '🔔 Gentle Chime' : '🔕 Gentle Chime') + '</span><span class="tg ' + (chimeOn ? 'bg-emerald-500/30 text-emerald-200' : 'bg-slate-700 text-slate-300') + '">' + (chimeOn ? 'ON' : 'OFF') + '</span></button>' +
        '<button type="button" data-act="v235-hdr-tool" data-run="gb-open" class="v235-hdr-menu-item"><span>💡 Geistesblitz Idea Vault</span><span class="tg bg-amber-400 text-slate-950">' + gbCnt + '</span></button>' +
        '<button type="button" data-act="v235-hdr-tool" data-run="cycle-device-mode" class="v235-hdr-menu-item"><span>💻 Switch Layout Mode</span><span class="tg bg-indigo-500/30 text-indigo-200">' + esc(layLbl) + '</span></button>' +
        (!isStandalone ? '<button type="button" data-act="v235-hdr-tool" data-run="open-install-modal" class="v235-hdr-menu-item"><span>📲 Install App / Offline Kit</span><span class="text-indigo-300">&rarr;</span></button>' : '');
    }

    /* 6. Dedicated Device Layout & Phone Bars Panel inside Settings Hub (v23.7) */
    /* __V237_MP1_DEVICE_LAYOUT_PANEL__ */
    function renderDeviceLayoutSettingsPanel() {
      var ov = TELC.state.deviceModeOverride || 'auto';
      var habMode = TELC.state.phoneHabitDisplay === 'icons' ? 'icons' : 'collapsed';
      var actIcons = Boolean(TELC.state.phoneSchedActionsIcons);
      var autoDesc = device.autoMode === 'phone' ? 'Phone / Touch' : 'Computer / Widescreen';
      return '<div class="cd space-y-3.5 !border-indigo-200 bg-indigo-50/25">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">' +
          '<div class="text-xs">' +
            '<div class="text-sm font-extrabold text-slate-900">📱 / 💻 Adaptive Device Layout Engine</div>' +
            '<div class="text-[11px] text-slate-600 mt-0.5">Hardware Signal: <strong>' + esc(autoDesc) + ' (' + device.width + '×' + device.height + ')</strong> &bull; Active View: <strong class="text-indigo-700 uppercase">' + esc(device.mode) + '</strong></div>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            [['auto', '✨ Auto (' + (device.autoMode === 'phone' ? '📱' : '💻') + ')'], ['phone', '📱 Force Phone'], ['desktop', '💻 Force Computer']].map(function (opt) {
              var on = ov === opt[0];
              return '<button type="button" data-act="set-device-mode" data-mode="' + opt[0] + '" class="' + (on ? 'bp' : 'bg') + ' !py-1.5 !px-3">' + opt[1] + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="pt-3 border-t border-indigo-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">' +
          '<div class="text-[11px] text-slate-700"><strong>📱 Phone Daily Habits Bar (Daily Command):</strong><br/>Start collapsed inside <em>[▾ Habits &amp; Drills]</em> for maximum schedule space or show compact 1-tap icon pills.</div>' +
          '<div class="flex flex-wrap gap-1.5 shrink-0">' +
            '<button type="button" data-act="v235-phone-habits-mode" data-v="collapsed" class="' + (habMode === 'collapsed' ? 'bd' : 'bg') + ' !py-1.5 !px-3 !text-xs">▾ Start Collapsed</button>' +
            '<button type="button" data-act="v235-phone-habits-mode" data-v="icons" class="' + (habMode === 'icons' ? 'bp' : 'bg') + ' !py-1.5 !px-3 !text-xs">✝️🎓💪 Icon-Only Pills</button>' +
          '</div>' +
        '</div>' +
        '<div class="pt-3 border-t border-indigo-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">' +
          '<div class="text-[11px] text-slate-700"><strong>⚡ Phone &ldquo;+ Schedule Actions&rdquo; Bar Style:</strong><br/>Switch between full text labels (structured 3+1 rows) or a compact 1-line icon bar.</div>' +
          '<div class="flex flex-wrap gap-1.5 shrink-0">' +
            '<button type="button" data-act="v2353-tog-act-icons" class="' + (!actIcons ? 'bd' : 'bg') + ' !py-1.5 !px-3 !text-xs">🔤 Full Text (3+1)</button>' +
            '<button type="button" data-act="v2353-tog-act-icons" class="' + (actIcons ? 'bp' : 'bg') + ' !py-1.5 !px-3 !text-xs">🎛️ 1-Line Icons</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    TELC.SettingsHub = TELC.SettingsHub || {
      panels: {},
      registerPanel: function (id, fn) { if (id && typeof fn === 'function') this.panels[id] = fn; }
    };
    TELC.SettingsHub.registerPanel('device_layout', renderDeviceLayoutSettingsPanel);

    var prevSettingsView = TELC.views.settings;
    TELC.views.settings = function () {
      var html = '', barHtml = '';
      if (TELC.state && TELC.state.settingsSubTab === 'device_layout') {
        return renderDeviceLayoutSettingsPanel();
      }
      return prevSettingsView();

      /* Insert cleanly right below the dark Settings header banner */
      var marker = '<div class="flex flex-wrap gap-1.5">';
      var pos = html.indexOf(marker);
      return pos !== -1 ? (html.slice(0, pos) + barHtml + html.slice(pos)) : (barHtml + html);
    };

    /* 7. Hook TELC.renderMain & TELC.renderStudyStage */
    var prevRenderMain = TELC.renderMain;
    TELC.renderMain = function () {
      prevRenderMain();
      try { enhanceAdaptiveDOM(); } catch (err) { console.warn('[v13] enhanceAdaptiveDOM:', err); }
    };

    var prevRenderStudyStage = TELC.renderStudyStage;
    TELC.renderStudyStage = function () {
      prevRenderStudyStage();
      try { enhanceAdaptiveDOM(); } catch (err) { console.warn('[v13] enhanceAdaptiveDOM(stage):', err); }
    };

    /* 8. Register Device Mode Actions */
    TELC.registerActions({
      'cycle-device-mode': function () {
        var cur = TELC.state.deviceModeOverride || 'auto';
        var nxt = cur === 'auto' ? 'phone' : cur === 'phone' ? 'desktop' : 'auto';
        TELC.state.deviceModeOverride = nxt;
        TELC.saveState();
        evaluateDevice();
        if (TELC.state.activeTab === 'settings') TELC.renderMain();
        var msg = nxt === 'auto'
          ? 'Auto-Detect active (' + (device.mode === 'phone' ? 'Phone' : 'Computer') + ' layout).'
          : (nxt === 'phone' ? 'Forced 📱 Phone thumb layout.' : 'Forced 💻 Computer widescreen layout.');
        TELC.showToast('Layout Mode Updated', msg, false);
      },
      'set-device-mode': function (el) {
        var md = el.getAttribute('data-mode') || 'auto';
        TELC.state.deviceModeOverride = md;
        TELC.saveState();
        evaluateDevice();
        TELC.renderMain();
      },
      'v235-phone-habits-mode': function (el) {
        var v = el.getAttribute('data-v') === 'icons' ? 'icons' : 'collapsed';
        TELC.state.phoneHabitDisplay = v;
        TELC.saveState();
        TELC.renderMain();
        TELC.showToast('📱 Phone Habits Updated', v === 'icons' ? 'Compact icon-only habit pills visible on Daily Command.' : 'Habits start collapsed inside [▾ Habits & Drills].', false);
      },
      'v235-tog-hdr-more': function () {
        _phoneHdrMoreOpen = !_phoneHdrMoreOpen;
        renderPhoneHeaderMoreMenu();
      },
      'v235-close-hdr-more': function () {
        _phoneHdrMoreOpen = false;
        renderPhoneHeaderMoreMenu();
      },
      'v235-hdr-tool': function (el) {
        var targetAct = el.getAttribute('data-run') || '';
        _phoneHdrMoreOpen = false;
        renderPhoneHeaderMoreMenu();
        if (targetAct && TELC.actions && typeof TELC.actions[targetAct] === 'function') {
          TELC.actions[targetAct](el);
        }
      }
    });

    document.addEventListener('pointerdown', function (ev) {
      if (!_phoneHdrMoreOpen) return;
      var t = ev.target;
      if (t && t.closest && (t.closest('#phone-hdr-more-menu') || t.closest('#btn-hdr-phone-more'))) return;
      _phoneHdrMoreOpen = false;
      renderPhoneHeaderMoreMenu();
    });

    /* 9. Floating Phone Umlaut Dock Listeners (Zero Keyboard Blur!) */
    var dockEl = document.getElementById('mobile-umlaut-dock');
    if (dockEl) {
      var keepFocusHandler = function (ev) {
        var btn = ev.target.closest('button');
        if (!btn) return;
        if (btn.hasAttribute('data-dock-ch') || btn.getAttribute('data-dock-act') === 'grade') {
          ev.preventDefault();
        }
      };
      dockEl.addEventListener('pointerdown', keepFocusHandler);
      dockEl.addEventListener('mousedown', keepFocusHandler);

      dockEl.addEventListener('click', function (ev) {
        var chBtn = ev.target.closest('[data-dock-ch]');
        if (chBtn) {
          var ch = chBtn.getAttribute('data-dock-ch');
          var inp = (document.activeElement && isGermanTextField(document.activeElement)) ? document.activeElement : TELC.lastDeInput;
          if (inp && document.body.contains(inp)) {
            var s = typeof inp.selectionStart === 'number' ? inp.selectionStart : inp.value.length;
            var e = typeof inp.selectionEnd === 'number' ? inp.selectionEnd : inp.value.length;
            inp.value = inp.value.slice(0, s) + ch + inp.value.slice(e);
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.focus();
            try { inp.setSelectionRange(s + 1, s + 1); } catch (err) {}
          }
          return;
        }
        var actBtn = ev.target.closest('[data-dock-act]');
        if (!actBtn) return;
        var act = actBtn.getAttribute('data-dock-act');
        if (act === 'grade') {
          triggerSmartGrade();
        } else if (act === 'done') {
          if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
          }
          htmlEl.setAttribute('data-dock', 'hidden');
          htmlEl.setAttribute('data-kb', 'closed');
        }
      });
    }

    /* 10. Desktop Keyboard Shortcuts & Focus/Resize Watchers */
    document.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
        if (triggerSmartGrade()) {
          ev.preventDefault();
        }
        return;
      }
      if (device.mode !== 'desktop' || !ev.altKey) return;
      var t = ev.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;

      var tabMap = { '1': 'command', '2': 'faith', '3': 'study', '4': 'exercise', '5': 'family', '6': 'household', '7': 'trips' };
      if (tabMap[ev.key]) {
        ev.preventDefault();
        TELC.state.lastPrimaryTab = tabMap[ev.key];
        TELC.state.activeTab = tabMap[ev.key];
        TELC.saveState();
        TELC.renderMain();
      } else if (ev.key === 's' || ev.key === 'S') {
        ev.preventDefault();
        if (TELC.actions['toggle-settings']) TELC.actions['toggle-settings']();
      } else if (ev.key === '[' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        var prevBtn = document.querySelector('[data-act="day-step"][data-d="-1"]');
        if (prevBtn) prevBtn.click();
      } else if (ev.key === ']' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        var nextBtn = document.querySelector('[data-act="day-step"][data-d="1"]');
        if (nextBtn) nextBtn.click();
      }
    });

    document.addEventListener('focusin', function () {
      setTimeout(updateVirtualKeyboardState, 30);
    });
    document.addEventListener('focusout', function () {
      setTimeout(updateVirtualKeyboardState, 140);
    });

    var rszTimer = null;
    function onViewportChange() {
      if (rszTimer) clearTimeout(rszTimer);
      rszTimer = setTimeout(evaluateDevice, 110);
    }
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateVirtualKeyboardState);
      window.visualViewport.addEventListener('scroll', updateVirtualKeyboardState);
    }

    /* Boot Adaptive Engine Immediately */
    evaluateDevice();
    enhanceAdaptiveDOM();
    _booted07 = true;
  })();
/* __V242_SIDEBAR_AND_STANDALONE_SSOT__ */
(function initV242SidebarAndStandaloneSSoT() {
  'use strict';
  var TELC = window.TELC;
  if (!TELC || TELC._v242SidebarSSoT) return;
  TELC._v242SidebarSSoT = true;

  var htmlEl = document.documentElement;
  var esc = (TELC.kit && TELC.kit.esc) || function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  /* -------------------------------------------------------------------
     A. Standalone PWA Attribute Sync (Replaces retired Module 15)
     ------------------------------------------------------------------- */
  function syncStandaloneAttr() {
    var standalone = Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
    htmlEl.setAttribute('data-standalone', standalone ? 'true' : 'false');
  }
  syncStandaloneAttr();
  if (window.matchMedia) {
    var mqStandalone = window.matchMedia('(display-mode: standalone)');
    if (mqStandalone && mqStandalone.addEventListener) {
      mqStandalone.addEventListener('change', syncStandaloneAttr);
    }
  }

  /* -------------------------------------------------------------------
     B. Single Global Delegated Collapsed-Rail Tooltip Controller
     ------------------------------------------------------------------- */
  var RAIL_SELECTOR = '.sf-rail, .v240-rail, #study-subbar, #hoth-subbar, #v237-settings-sidebar, #v2392-cmd-flow-rail';

  function hideRailTooltip() {
    var tip = document.getElementById('v2381-rail-tip');
    if (tip) tip.classList.add('hidden');
  }

  document.addEventListener('pointerover', function (ev) {
    if (TELC.isPhone ? TELC.isPhone() : htmlEl.getAttribute('data-device') === 'phone') return;
    var t = ev.target;
    if (!t || !t.closest) return;
    var item = t.closest('[data-tip]');
    if (!item) return;
    var rail = item.closest(RAIL_SELECTOR);
    if (!rail || rail.getAttribute('data-auto-hover') === '1') return;
    var ws = rail.closest('[data-desk-rail]');
    if (!ws || ws.getAttribute('data-desk-rail') !== 'collapsed') return;

    var tipText = item.getAttribute('data-tip') || '';
    if (!tipText) return;
    var tip = document.getElementById('v2381-rail-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'v2381-rail-tip';
      tip.className = 'hidden no-print';
      document.body.appendChild(tip);
    }
    var rect = item.getBoundingClientRect();
    tip.textContent = tipText;
    tip.style.left = Math.round(rect.right + 10) + 'px';
    tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
    tip.classList.remove('hidden');
  });

  document.addEventListener('pointerout', function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest('[data-tip]')) {
      hideRailTooltip();
    }
  });

  document.addEventListener('click', hideRailTooltip, true);

  /* -------------------------------------------------------------------
     C. Declarative 8-Workspace TELC.Sidebar SSoT Engine
     ------------------------------------------------------------------- */
  var _openDrawers = {};

  function buildPhoneDrawerHtml(opts) {
    var o = opts || {};
    var phMode = o.phMode === 'hidden' ? 'hidden' : 'icons';
    var closeAct = o.closeAct || 'sf-rail-ph-close';
    var setRailAct = o.setRailAct || 'sf-rail-ph-mode';
    var wsAttr = o.wsKey ? (' data-ws="' + esc(o.wsKey) + '"') : '';
    var keyAttr = o.phoneModeKey ? (' data-key="' + esc(o.phoneModeKey) + '"') : '';

    return '<div class="v2381-ph-drawer-ov no-print" role="dialog" aria-modal="true" aria-label="' + esc(o.title || 'Navigation') + '">' +
      '<div class="v2381-ph-drawer-bg" data-act="' + esc(closeAct) + '"' + wsAttr + '></div>' +
      '<aside class="v2381-ph-drawer-panel">' +
        '<div class="p-3 bg-slate-900 text-white flex items-center justify-between gap-2">' +
          '<span class="text-xs font-extrabold truncate">' + esc(o.title || 'Navigation') + '</span>' +
          '<button type="button" data-act="' + esc(closeAct) + '"' + wsAttr + ' class="bg !bg-slate-800 !text-white !border-slate-700 !py-0.5 !px-2 !text-xs font-black">&times;</button>' +
        '</div>' +
        '<div class="flex-1 overflow-y-auto p-2.5 space-y-0.5">' + (o.bodyHtml || '') + '</div>' +
        '<div class="p-2.5 border-t border-slate-200/80 flex items-center justify-between gap-1.5 text-[11px]">' +
          '<span class="font-bold text-slate-500">Sidebar:</span>' +
          '<div class="flex gap-1">' +
            '<button type="button" data-act="' + esc(setRailAct) + '"' + wsAttr + keyAttr + ' data-mode="icons" class="' + (phMode === 'icons' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Dock Icons</button>' +
            '<button type="button" data-act="' + esc(setRailAct) + '"' + wsAttr + keyAttr + ' data-mode="hidden" class="' + (phMode === 'hidden' ? 'bp' : 'bg') + ' sf-slim-toggle !px-2.5">Full-Width</button>' +
          '</div>' +
        '</div>' +
      '</aside>' +
    '</div>';
  }

  function renderGroupsHtml(groups, forDrawer) {
    if (!Array.isArray(groups) || !groups.length) return '';
    return groups.map(function (grp, gIdx) {
      if (!grp) return '';
      var items = Array.isArray(grp.items) ? grp.items : [];
      if (!items.length && !grp.customHtml) return '';
      var sep = (gIdx > 0 && !forDrawer && grp.sep !== false) ? '<div class="v2381-rail-sep" aria-hidden="true"></div>' : '';
      var hdr = grp.label ? ('<div class="v2381-grp-hdr">' + esc(grp.label) + '</div>') : '';
      var rows = items.map(function (it) {
        if (!it) return '';
        if (it.customHtml) return it.customHtml;
        var act = it.act || 'nav';
        var tip = it.tip || ((it.icon ? (it.icon + ' ') : '') + (it.label || ''));
        var extraAttrs = '';
        if (it.data && typeof it.data === 'object') {
          Object.keys(it.data).forEach(function (dk) {
            extraAttrs += ' data-' + dk + '="' + esc(it.data[dk]) + '"';
          });
        }
        var dot = it.dotCls ? ('<span class="v2381-vault-dot ' + esc(it.dotCls) + '" aria-hidden="true"></span>') : '';
        return '<button type="button" data-act="' + esc(act) + '"' + extraAttrs +
          ' data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"' +
          ' class="v2381-mod-btn' + (it.active ? ' is-active' : '') + '">' +
            '<span class="v2381-mod-ico">' + (it.iconHtml || esc(it.icon || '•')) + '</span>' +
            '<span class="v2381-mod-lbl truncate">' + esc(it.label || '') + '</span>' +
            dot +
          '</button>';
      }).join('');
      return sep + hdr + rows + (grp.customHtml || '');
    }).join('');
  }

  function renderWorkspace(cfg) {
    var c = cfg || {};
    var wsKey = c.id || 'ws';
    var st = TELC.state || {};
    var ph = TELC.isPhone ? TELC.isPhone() : (htmlEl.getAttribute('data-device') === 'phone');

    var deskMode = c.deskMode || (c.deskModeKey && TELC.RailLayout ? TELC.RailLayout.resolve(c.deskModeKey) : 'expanded');
    var collapsed = (deskMode === 'collapsed');
    var autoHover = c.autoHover != null ? Boolean(c.autoHover) : Boolean(c.autoHoverKey && st[c.autoHoverKey]);
    var phMode = c.phoneMode || ((c.phoneModeKey && st[c.phoneModeKey] === 'hidden') ? 'hidden' : 'icons');
    var isDrawerOpen = c.drawerOpen != null ? Boolean(c.drawerOpen) : Boolean(_openDrawers[wsKey]);

    var bodyRail = c.bodyHtml != null
      ? c.bodyHtml
      : ((c.leadHtml || '') + renderGroupsHtml(c.groups, false) + (c.tailHtml || ''));

    var bodyDrawer = c.drawerBodyHtml != null
      ? c.drawerBodyHtml
      : ((c.leadDrawerHtml != null ? c.leadDrawerHtml : (c.leadHtml || '')) +
         renderGroupsHtml(c.groups, true) +
         (c.tailDrawerHtml != null ? c.tailDrawerHtml : (c.tailHtml || '')));

    var openAct = c.openDrawerAct || 'sf-rail-ph-open';
    var closeAct = c.closeDrawerAct || 'sf-rail-ph-close';
    var phModeAct = c.phoneModeAct || 'sf-rail-ph-mode';
    var deskAct = c.deskToggleAct || 'sf-rail-desk-tog';
    var hoverAct = c.autoHoverAct || 'sf-rail-autohover-tog';

    var wsAttr = ' data-ws="' + esc(wsKey) + '"';
    var phKeyAttr = c.phoneModeKey ? (' data-key="' + esc(c.phoneModeKey) + '"') : '';
    var deskKeyAttr = c.deskModeKey ? (' data-key="' + esc(c.deskModeKey) + '"') : '';
    var hoverKeyAttr = c.autoHoverKey ? (' data-key="' + esc(c.autoHoverKey) + '" data-lbl="' + esc(c.title || wsKey) + '"') : '';

    var railInner = ph
      ? '<button type="button" data-act="' + esc(openAct) + '"' + wsAttr + ' class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0" title="Expand Sidebar Drawer">&raquo;</button>' +
        bodyRail +
        '<div class="v2381-rail-sep" aria-hidden="true"></div>' +
        '<button type="button" data-act="' + esc(phModeAct) + '"' + wsAttr + phKeyAttr + ' data-mode="hidden" class="bg !w-9 !h-7 !p-0 !rounded-lg !text-xs font-black shrink-0 !text-slate-500" title="Hide Sidebar for Full Width">&laquo;</button>'
      : '<div class="v2381-rail-ctrl-row flex items-center justify-between gap-1 w-full pb-1.5 mb-1 border-b border-slate-200/80">' +
          '<span class="v2381-rail-title text-[10px] font-black uppercase tracking-wider text-slate-500 truncate pl-1">' + esc(c.title || 'Navigation') + '</span>' +
          '<div class="flex items-center gap-1 shrink-0">' +
            (collapsed
              ? '<button type="button" data-act="' + esc(hoverAct) + '"' + wsAttr + hoverKeyAttr + ' class="' + (autoHover ? 'ba' : 'bg') + ' !py-1 !px-1.5 !text-[11px] !rounded-lg font-extrabold" title="Auto-Expand Sidebar on Hover: ' + (autoHover ? 'ON (Glide)' : 'OFF (Tooltips)') + '">⚡</button>'
              : '') +
            '<button type="button" data-act="' + esc(deskAct) + '"' + wsAttr + deskKeyAttr + ' class="bg !py-1 !px-2 !text-[11px] !rounded-lg font-black" title="' + (collapsed ? 'Pin Full Sidebar Open' : 'Collapse to 54px Icon Rail') + '">' + (collapsed ? '&raquo;' : '&laquo;') + '</button>' +
          '</div>' +
        '</div>' +
        bodyRail;

    var drawerHtml = (ph && isDrawerOpen)
      ? buildPhoneDrawerHtml({
          wsKey: wsKey,
          phoneModeKey: c.phoneModeKey || '',
          title: c.drawerTitle || c.title || 'Navigation',
          phMode: phMode,
          closeAct: closeAct,
          setRailAct: phModeAct,
          bodyHtml: bodyDrawer
        })
      : '';

    var phLeftToggle = !ph ? '' : (phMode === 'hidden'
      ? '<button type="button" data-act="' + esc(openAct) + '"' + wsAttr + ' class="bd sf-slim-act !px-2" title="Open Sidebar Drawer">☰ ' + esc(c.activeIcon || '') + '</button>' +
        '<button type="button" data-act="' + esc(phModeAct) + '"' + wsAttr + phKeyAttr + ' data-mode="icons" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Dock 46px Icon Sidebar">&raquo;</button>'
      : '<button type="button" data-act="' + esc(phModeAct) + '"' + wsAttr + phKeyAttr + ' data-mode="hidden" class="bg sf-slim-icon !min-w-[28px] !px-1.5" title="Hide Sidebar for Full Width">&laquo;</button>');

    var topHdrHtml = '';
    if (typeof c.buildTopHdr === 'function') {
      topHdrHtml = c.buildTopHdr({ isPhone: ph, phMode: phMode, phLeftToggle: phLeftToggle, deskMode: deskMode });
    } else if (c.topHdrHtml != null) {
      topHdrHtml = c.topHdrHtml;
    } else {
      var hdrIdAttr = c.hdrId ? (' id="' + esc(c.hdrId) + '"') : '';
      topHdrHtml = '<div' + hdrIdAttr + ' class="v240-top-hdr sf-top-hdr cd !py-2 !px-2.5 flex items-center justify-between gap-1.5 text-xs">' +
        '<div class="flex items-center gap-1.5 min-w-0">' +
          phLeftToggle +
          '<span class="font-extrabold text-slate-900 truncate">' + esc(((ph && phMode === 'hidden') ? '' : ((c.activeIcon ? c.activeIcon + ' ' : ''))) + (c.activeLabel || c.title || '')) + '</span>' +
        '</div>' +
        '<div class="flex items-center gap-1 shrink-0">' + (c.rightActionsHtml || '') + '</div>' +
      '</div>';
    }

    var wsId = c.wsId || (wsKey + '-workspace');
    var railId = c.railId || (wsKey + '-subbar');
    var stageId = c.stageId || (wsKey + '-stage');
    var drawerHostId = c.drawerHostId || ('sf-' + wsKey + '-drawer-host');
    var railTag = c.railTag === 'nav' ? 'nav' : 'aside';
    var railSlotIdAttr = c.railSlotId ? (' id="' + esc(c.railSlotId) + '"') : '';
    var extraRailAttrs = c.extraRailAttrs ? (' ' + c.extraRailAttrs) : '';

    return '<div id="' + esc(drawerHostId) + '">' + drawerHtml + '</div>' +
      '<div id="' + esc(wsId) + '" class="v240-ws sf-ws ' + esc(c.wsCls || '') + '" data-desk-rail="' + esc(deskMode) + '" data-phone-rail="' + esc(phMode) + '">' +
        topHdrHtml +
        '<div' + railSlotIdAttr + ' class="v240-rail-slot sf-rail-slot">' +
          '<' + railTag + ' id="' + esc(railId) + '" data-auto-hover="' + (autoHover ? '1' : '0') + '"' + extraRailAttrs +
            ' aria-label="' + esc(c.ariaLabel || c.title || 'Sidebar') + '" class="v240-rail sf-rail cd !p-2 flex flex-col gap-1">' +
            railInner +
          '</' + railTag + '>' +
        '</div>' +
        '<div id="' + esc(stageId) + '" class="v240-stage sf-stage ' + esc(c.stageCls || 'space-y-3 min-w-0') + '">' + (c.stageHtml || '') + '</div>' +
      '</div>';
  }

  TELC.Sidebar = {
    render: renderWorkspace,
    renderGroups: renderGroupsHtml,
    buildPhoneDrawerHtml: buildPhoneDrawerHtml,
    hideTooltip: hideRailTooltip,
    isDrawerOpen: function (wsKey) { return Boolean(_openDrawers[wsKey]); },
    setDrawerOpen: function (wsKey, open) { _openDrawers[wsKey] = Boolean(open); },
    closeAllDrawers: function () { _openDrawers = {}; }
  };

  /* Keep backward-compatible alias used across Modules 03, 25 & 33 */
  TELC.v240BuildPhoneDrawerHtml = function (opts) {
    return buildPhoneDrawerHtml(opts);
  };

  /* Auto-close open phone drawers when navigating tabs or sub-items */
  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act') || '';
    if (act === 'nav' || act === 'study-sub' || act === 'set-sub' || act === 'v2413-set-sub' || act === 'hoth-sec' || act === 'tr33-tab') {
      _openDrawers = {};
    }
  }, true);

  TELC.registerActions({
    'sf-rail-desk-tog': function (el) {
      hideRailTooltip();
      var key = el && el.getAttribute('data-key');
      if (key && TELC.RailLayout && typeof TELC.RailLayout.toggle === 'function') {
        TELC.RailLayout.toggle(key);
      }
      TELC.renderMain();
    },
    'sf-rail-autohover-tog': function (el) {
      hideRailTooltip();
      var key = el && el.getAttribute('data-key');
      var lbl = (el && el.getAttribute('data-lbl')) || 'Sidebar';
      if (key && TELC.state) {
        TELC.state[key] = !TELC.state[key];
        TELC.saveState(false, true);
        TELC.renderMain();
        TELC.showToast(
          TELC.state[key] ? ('⚡ ' + lbl + ' Auto-Hover: ON') : ('💬 ' + lbl + ' Auto-Hover: OFF'),
          TELC.state[key] ? 'Hover the 54px icon rail to glide open full titles.' : 'Stays 54px compact with floating icon tooltips.',
          false
        );
      }
    },
    'sf-rail-ph-open': function (el) {
      var ws = (el && el.getAttribute('data-ws')) || 'ws';
      _openDrawers[ws] = true;
      TELC.renderMain();
    },
    'sf-rail-ph-close': function (el) {
      var ws = (el && el.getAttribute('data-ws')) || '';
      if (ws) _openDrawers[ws] = false;
      else _openDrawers = {};
      TELC.renderMain();
    },
    'sf-rail-ph-mode': function (el) {
      var ws = (el && el.getAttribute('data-ws')) || '';
      var key = el && el.getAttribute('data-key');
      var mode = (el && el.getAttribute('data-mode') === 'hidden') ? 'hidden' : 'icons';
      if (ws) _openDrawers[ws] = false;
      if (key && TELC.state) {
        TELC.state[key] = mode;
        TELC.saveState(false, true);
      }
      TELC.renderMain();
    }
  });
})();
