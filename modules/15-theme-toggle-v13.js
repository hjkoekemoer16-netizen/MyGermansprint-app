(function () {
    'use strict';
    var TELC = window.TELC;
    if (!TELC) return;

    var THEME_KEY = 'telc_theme_v1';
    var htmlEl = document.documentElement;
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function getPref() {
      try {
        var v = window.localStorage ? window.localStorage.getItem(THEME_KEY) : 'light';
        return (v === 'dark' || v === 'light' || v === 'auto') ? v : 'light';
      } catch (e) { return 'light'; }
    }

    function applyTheme(pref) {
      var mode = pref === 'auto' ? (mq && mq.matches ? 'dark' : 'light') : pref;
      htmlEl.setAttribute('data-theme', mode);
      htmlEl.setAttribute('data-theme-pref', pref);
    }

    function setPref(pref) {
      try { if (window.localStorage) window.localStorage.setItem(THEME_KEY, pref); } catch (e) {}
      applyTheme(pref);
    }

    if (mq && mq.addEventListener) {
      mq.addEventListener('change', function () {
        if (getPref() === 'auto') applyTheme('auto');
      });
    }

    /* Inject Light / Dark / Auto toggle card strictly inside Settings -> Theme */
    /* __V237_MP1_SCOPED_THEME_CARD__ */
    var prevSettings = TELC.views.settings;
    TELC.views.settings = function () {
      var html = prevSettings();
      if (!TELC.state || TELC.state.settingsSubTab !== 'theme') return html;
      if (TELC.ThemesStudio && TELC.ThemesStudio.handlesModeBar) return html;
      var pref = getPref();
      var effective = htmlEl.getAttribute('data-theme') || 'light';
      var cardHtml =
        '<div class="cd !p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 !border-slate-300 mb-2">' +
          '<div class="text-xs">' +
            '<div class="font-extrabold text-slate-900">🌗 Appearance (Light / Dark View)</div>' +
            '<div class="text-[11px] text-slate-600 mt-0.5">Active view: <strong class="uppercase">' + effective + '</strong>' + (pref === 'auto' ? ' (following system theme)' : '') + '</div>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            [['light', '☀️ Light'], ['dark', '🌙 Dark'], ['auto', '💻 Auto']].map(function (opt) {
              return '<button type="button" data-act="set-theme-mode" data-theme-val="' + opt[0] + '" class="' + (pref === opt[0] ? 'bp' : 'bg') + ' !py-1.5 !px-3">' + opt[1] + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      var marker = '<div class="flex flex-wrap gap-1.5"><button type="button" data-act="set-sub"';
      var pos = html.indexOf(marker);
      return pos !== -1 ? (html.slice(0, pos) + cardHtml + html.slice(pos)) : (cardHtml + html);
    };

    TELC.registerActions({
      'set-theme-mode': function (el) {
        var val = el.getAttribute('data-theme-val') || 'light';
        setPref(val);
        TELC.renderMain();
      }
    });

    applyTheme(getPref());
  })();
