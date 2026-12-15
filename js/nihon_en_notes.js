/* \u82f1\u6587\u754c\u9762 \u00b7 \u300c\u672c\u90e8\u7f72\u8bf4\u660e\u4e0e\u6570\u636e\u8bb8\u53ef\u300d\u8be6\u60c5\u5757\uff08en1\uff09
   index.html \u91cc\u8fd9\u4e24\u6bb5\u662f\u5199\u6b7b\u7684\u7b80\u4f53\u4e2d\u6587\uff0c\u4e3b\u5305 i18n \u53ea\u7ffb\u6807\u9898 summary \u4e0e #txt-disclaimer\uff0c
   \u8be6\u60c5\u6b63\u6587\u5728\u82f1\u6587\u754c\u9762\u59cb\u7ec8\u662f\u4e2d\u6587\u3002\u8fd9\u91cc\u6309\u4e2d\u6587\u524d\u7f00\u8ba4\u9886\u8bd1\u6587\uff0c\u53ea\u6539\u8be5\u5757\u91cc\u7684 <p> \u6587\u672c\u3002
   \u952e\u662f\u4e2d\u6587\u539f\u4e32\uff1a\u8bed\u8a00\u5207\u56de\u4e2d/\u65e5\u65f6\u539f\u6837\u8fd8\u56de\uff0c\u4e2d/\u65e5\u4e24\u5957\u754c\u9762\u672c\u5c31\u4e0d\u5f52\u672c\u5c42\u7ba1\u3002 */
(function () {
  'use strict';
  if (window.__NI_EN_NOTES__) return;
  window.__NI_EN_NOTES__ = 1;

  var PAIRS = [
    [ '\u672c\u7ad9\u4e3a\u72ec\u7acb\u7684\u65e5\u672c\u5386\u53f2\u5730\u56fe\u9879\u76ee',
      'This is an independent historical atlas of Japan. The code framework follows DeanChensj / jiangshan-map (GNU GPL-3.0) and is released under GPL-3.0. Province and old-county boundaries are processed from the "Old Province / Old County Boundary Dataset" (CODH) and the "Bakumatsu-Meiji Topographic Boundary Data" (National Institutes for the Humanities), offered under CC BY-NC 4.0 with attribution kept in the footer; commercial use needs separate permission from NIHU. Terrain elevation comes from AWS Open Data Terrain Tiles.' ],
    [ '\u5730\u5f62\u6655\u6e32\u636e AWS',
      'Relief shading uses AWS Open Data Terrain Tiles (SRTM / GMTED2010 / ETOPO composite). All boundaries are indicative reconstructions based on historical sources and must not be used as authoritative or survey evidence.' ]
  ];

  function isEn() {
    return (document.documentElement.getAttribute('data-locale') || '') === 'en';
  }

  function box() {
    return document.querySelector('#chronicle-pane details.disclaimer-box') ||
           document.querySelector('details.disclaimer-box');
  }

  function tick() {
    var d = box();
    if (!d) return 0;
    var ps = d.querySelectorAll('p');
    var done = 0;
    for (var i = 0; i < ps.length; i++) {
      var el = ps[i];
      var t = (el.textContent || '').replace(/^\s+|\s+$/g, '');
      if (!isEn()) {
        /* \u5207\u56de\u4e2d/\u65e5\uff1a\u53ea\u628a\u672c\u5c42\u6362\u8fc7\u7684\u90a3\u4e00\u6bb5\u8fd8\u56de\u4e2d\u6587\u539f\u4e32\uff0c\u5176\u5b83\u6587\u6848\u4e00\u5f8b\u4e0d\u78b0 */
        if (el.getAttribute('data-ni-en') === '1' && el.__niOrig) {
          if ((el.textContent || '').indexOf(el.__niOrig) < 0) el.textContent = el.__niOrig;
          el.removeAttribute('data-ni-en');
        }
        continue;
      }
      for (var k = 0; k < PAIRS.length; k++) {
        if (t.indexOf(PAIRS[k][0]) !== 0) continue;
        if (el.getAttribute('data-ni-en') === '1' && (el.textContent || '').indexOf(PAIRS[k][1]) >= 0) continue;
        if (!el.__niOrig) el.__niOrig = t;
        el.setAttribute('data-ni-en', '1');
        el.textContent = PAIRS[k][1];
        done++;
        break;
      }
    }
    return done;
  }

  function boot() {
    tick();
    var pane = document.getElementById('chronicle-pane');
    if (pane && !pane.__niEnNotesObs) {
      pane.__niEnNotesObs = 1;
      new MutationObserver(function () { tick(); }).observe(pane, { childList: true, subtree: true, characterData: true });
    }
    if (!window.__niEnNotesLoc) {
      window.__niEnNotesLoc = 1;
      new MutationObserver(function () { tick(); }).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-locale', 'lang']
      });
    }
  }

  var n = 0;
  var iv = setInterval(function () {
    n++;
    boot();
    if (n > 40) clearInterval(iv);
  }, 500);

  [800, 2000, 4000, 7000, 11000].forEach(function (ms) { setTimeout(tick, ms); });

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest('details.disclaimer-box')) setTimeout(tick, 60);
  }, true);
})();
