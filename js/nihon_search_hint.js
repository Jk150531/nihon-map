/* nihon_search_hint.js — 搜索框提示语被截断
 *
 * #map-search-box 里输入区实测只有 167px，而主包给的提示语比这长得多：
 *   中文「搜事件 / 国名 / 国府 / 年号」需要 199px
 *   英文「Search events / provinces / capitals / era」需要 311px
 *   日文「事件・国名・国府・年号を検索」需要 242px
 * 于是画面上永远断在半截（英文停在 "Search events / pro"），看着像没写完。
 *
 * 换成同义但放得下的短提示，完整的原句挂到 title（鼠标停留可看全）与 aria-label。
 * 主包切语言时会重写 placeholder，所以按当前语言回填一次，只在文案不一致时动手。
 */
(function () {
  'use strict';
  if (window.__NI_SEARCH_HINT__) return;
  window.__NI_SEARCH_HINT__ = 1;

  var SHORT = {
    zh: '搜国名 / 事件 / 年号',
    hant: '例：関ヶ原 / 平安京',
    en: 'Search kuni / era',
    ja: '国名・事件・年号'
  };

  function locale() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d === 'ja' || d === 'en' || d === 'zh' || d === 'hant') return d;
    try {
      if (window.atlasApp && window.atlasApp.locale) return window.atlasApp.locale;
    } catch (e) {}
    var m = /[?&]lang=(ja|en|zh|hant)/.exec(location.search);
    return m ? m[1] : 'zh';
  }

  function fix() {
    var inp = document.querySelector('#map-search-box input');
    if (!inp) return;
    var want = SHORT[locale()];
    if (!want) return;
    if (!inp.dataset.niPhFull) inp.dataset.niPhFull = inp.placeholder || '';
    if (inp.placeholder === want) return;
    var full = inp.dataset.niPhFull;
    if (inp.placeholder && inp.placeholder !== full && inp.placeholder !== want) inp.dataset.niPhFull = inp.placeholder;
    if (inp.title !== inp.dataset.niPhFull) inp.title = inp.dataset.niPhFull;
    if (inp.getAttribute('aria-label') !== inp.dataset.niPhFull) inp.setAttribute('aria-label', inp.dataset.niPhFull);
    inp.placeholder = want;
  }

  function boot() {
    fix();
    var last = 0;
    setInterval(function () {
      var now = Date.now();
      if (now - last < 700) return;
      last = now;
      fix();
    }, 700);
    [800, 2000, 3600].forEach(function (ms) { setTimeout(fix, ms); });
    window.addEventListener('pageshow', function () { setTimeout(fix, 200); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
