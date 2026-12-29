/* =====================================================================
   MODULE 20: DEDICATED PHONE CALENDAR BAR DOCKING & 1-TAP TODAY JUMP
   (Docks #hdr-day-box into #phone-calendar-bar on Phone and restores it
    to #hdr-controls on Desktop without duplicating #day-select)
   ===================================================================== */
(function () {
  'use strict';
  var TELC = window.TELC;
  if (!TELC) return;

  var htmlEl = document.documentElement;

  function ensureCalendarBarDom() {
    var calBar = document.getElementById('phone-calendar-bar');
    if (!calBar) {
      var hdr = document.querySelector('header.sticky');
      var topNav = document.getElementById('top-nav-wrap');
      if (hdr) {
        calBar = document.createElement('div');
        calBar.id = 'phone-calendar-bar';
        calBar.setAttribute('aria-label', 'Mobile Sprint Calendar');
        if (topNav && topNav.parentNode === hdr) hdr.insertBefore(calBar, topNav);
        else hdr.appendChild(calBar);
      }
    }

    var dayBox = document.getElementById('hdr-day-box');
    var sel = document.getElementById('day-select');
    if (dayBox && sel) {
      if (!dayBox.querySelector('.phone-cal-ico')) {
        var ico = document.createElement('span');
        ico.className = 'phone-cal-ico phone-cal-only';
        ico.setAttribute('aria-hidden', 'true');
        ico.textContent = '📅';
        dayBox.insertBefore(ico, sel);
      }
      if (!document.getElementById('btn-phone-today')) {
        var tBtn = document.createElement('button');
        tBtn.id = 'btn-phone-today';
        tBtn.type = 'button';
        tBtn.setAttribute('data-act', 'phone-jump-today');
        tBtn.className = 'phone-cal-only';
        tBtn.title = 'Jump back to Today';
        tBtn.textContent = 'Today';
        var nextBtn = dayBox.querySelector('[data-act="day-step"][data-d="1"]');
        if (nextBtn) dayBox.insertBefore(tBtn, nextBtn);
        else dayBox.appendChild(tBtn);
      }
    }
    return calBar;
  }

  function resolveTodaySprintId() {
    var iso = (TELC.kit && TELC.kit.time) ? TELC.kit.time.todayIso() : new Date().toISOString().slice(0, 10);
    var sel = document.getElementById('day-select');
    if (sel && sel.options && sel.options.length) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === iso) return iso;
      }
    }
    return null;
  }

  function syncPhoneCalendarPlacement() {
    var calBar = ensureCalendarBarDom();
    var dayBox = document.getElementById('hdr-day-box');
    var ctrls = document.getElementById('hdr-controls');
    if (!calBar || !dayBox || !ctrls) return;

    var isPhone = TELC.isPhone ? TELC.isPhone() : (htmlEl.getAttribute('data-device') === 'phone');
    if (isPhone) {
      if (dayBox.parentNode !== calBar) {
        calBar.appendChild(dayBox);
      }
    } else {
      if (dayBox.parentNode !== ctrls) {
        ctrls.insertBefore(dayBox, ctrls.firstChild);
      }
    }

    var todayBtn = document.getElementById('btn-phone-today');
    var hdrEl = document.querySelector('header.sticky');
    if (hdrEl) {
      var hPx = Math.ceil(hdrEl.getBoundingClientRect().height);
      if (hPx > 32) document.documentElement.style.setProperty('--sf-sticky-top', (hPx + 4) + 'px');
    }

    if (todayBtn) {
      var todayId = resolveTodaySprintId();
      var showToday = Boolean(isPhone && todayId && TELC.state && TELC.state.selectedDayId !== todayId);
      todayBtn.classList.toggle('is-needed', showToday);
    }
  }

  TELC.registerActions({
    'phone-jump-today': function () {
      var todayId = resolveTodaySprintId();
      if (!todayId) return;
      TELC.state.selectedDayId = todayId;
      TELC.saveState();
      TELC.renderMain();
      TELC.showToast('📅 Back to Today', 'Jumped to today\'s sprint schedule.', false);
    }
  });

  /* Watch html[data-device] so toggling Phone <-> Desktop moves the bar immediately */
  if (window.MutationObserver) {
    var obs = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].attributeName === 'data-device') {
          syncPhoneCalendarPlacement();
          break;
        }
      }
    });
    obs.observe(htmlEl, { attributes: true, attributeFilter: ['data-device'] });
  }

  var prevRenderMain = TELC.renderMain;
  TELC.renderMain = function () {
    prevRenderMain();
    try { syncPhoneCalendarPlacement(); } catch (err) { console.warn('[phone-cal]', err); }
  };

  syncPhoneCalendarPlacement();
})();
