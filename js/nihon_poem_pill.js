/* 顶栏「俳句つなぎ」药丸补多语言：主包只认「俳句 · 接句」，日文基底在英文/简中界面会漏出来。
   这段只在 ping 时刻改一次文案（没有 DOM 观察器），不会和主包的 250ms 写回打起来。 */
(function () {
  'use strict';
  if (window.__NI_POEM_PILL__) return;
  window.__NI_POEM_PILL__ = 1;

  function locale() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d === 'ja' || d === 'en' || d === 'zh' || d === 'hant') return d;
    try {
      var a = window.atlasApp;
      if (a && a.locale) return a.locale;
    } catch (e) {}
    var m = /[?&]lang=(ja|en|zh|hant)/.exec(location.search);
    return m ? m[1] : 'ja';
  }

  function poemPill() {
    var el = document.getElementById('lbl-poem-quiz');
    if (!el) return;
    var l = locale(), v = (el.textContent || '').trim();
    if (v !== '俳句つなぎ' && v !== 'Haiku · Renga' && v !== '俳句接句') return;
    if (l === 'en') { if (v !== 'Haiku · Renga') el.textContent = 'Haiku · Renga'; }
    else if (l === 'zh' || l === 'hant') { if (v !== '俳句接句') el.textContent = '俳句接句'; }
    else if (l === 'ja') { if (v !== '俳句つなぎ') el.textContent = '俳句つなぎ'; }
  }

  function boot() {
    var n = 0;
    var iv = setInterval(function () { poemPill(); if (++n > 20) clearInterval(iv); }, 500);
    poemPill();
    window.addEventListener('pageshow', function () { setTimeout(poemPill, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* 同年表标签排版/桌面重复卡片那批补丁一起装：小补丁不各开一个 loader，
   统一由本文件注入，index.html 与 nihon_more.js 都不用改。 */
(function () {
  if (document.getElementById('nihon-bands-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-bands-loader';
  s.src = 'js/nihon_bands.js?v=b2';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-legend-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-legend-loader';
  s.src = 'js/nihon_legend_polish.js?v=l1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-floatfix-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-floatfix-loader';
  s.src = 'js/nihon_floatfix.js?v=ff1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-genhint-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-genhint-loader';
  s.src = 'js/nihon_genealogy_hint.js?v=gh1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-seasedge-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-seasedge-loader';
  s.src = 'js/nihon_sea_edges.js?v=se6';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-keyhdr-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-keyhdr-loader';
  s.src = 'js/nihon_key_header.js?v=kh1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-seacompass-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-seacompass-loader';
  s.src = 'js/nihon_sea_compass.js?v=sc1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-genfold-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-genfold-loader';
  s.src = 'js/nihon_genealogy_fold.js?v=gf1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-hintfit-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-hintfit-loader';
  s.src = 'js/nihon_hint_fit.js?v=hf1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-cnera-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-cnera-loader';
  s.src = 'js/nihon_china_era_fix.js?v=ce1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-cnlink-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-cnlink-loader';
  s.src = 'js/nihon_cn_link.js?v=nl1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-seam-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-seam-loader';
  s.src = 'js/nihon_flank_seam.js?v=fs1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

(function () {
  if (document.getElementById('nihon-legm-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-legm-loader';
  s.src = 'js/nihon_legend_mobile.js?v=lgm1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();
