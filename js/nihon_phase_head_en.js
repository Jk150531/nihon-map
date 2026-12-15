/* 日本站 · 英文界面分期抬头补漏（v153 / phe1）
   .key-heading 与 .pl-head 平时由数据里的 captionEn 给出英文，主包与 pn2 只兜住常见写法；
   快照 s_sengoku_1493 的原文写作「明应 · 明应之政变と北条早雲」（简体明应 + 日文と北条早雲），
   captionEn 缺失、pn2 的键也没有这一条，英文界面里 1493—1500 会整条停在中文。
   这里只补这一类漏网抬头：按整段原文全等认领，命中才换，中/日文界面完全不碰。 */
(function () {
  'use strict';
  if (window.__NIHON_PHASE_HEAD_EN__) return;
  window.__NIHON_PHASE_HEAD_EN__ = true;

  var HEAD = {
    '明应 · 明应之政变と北条早雲': 'Meio · The Meio coup and Hojo Soun',
    '明応 · 明応の政変と北条早雲': 'Meio · The Meio coup and Hojo Soun'
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l.indexOf('en') === 0;
  }
  function trim1(x) {
    var a = 0, z = x.length;
    while (a < z) { var c = x.charCodeAt(a); if (c === 32 || c === 9 || c === 10 || c === 13 || c === 12288) a++; else break; }
    while (z > a) { var c2 = x.charCodeAt(z - 1); if (c2 === 32 || c2 === 9 || c2 === 10 || c2 === 13 || c2 === 12288) z--; else break; }
    return x.slice(a, z);
  }

  function tick() {
    if (!isEn()) return 0;
    var els = document.querySelectorAll('.key-heading, .pl-head'), n = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i], s = trim1(el.textContent || ''), en = HEAD[s];
      if (!en || el.textContent === en) continue;
      el.textContent = en;
      n++;
    }
    return n;
  }

  try {
    var k0 = document.getElementById('map-key');
    if (k0) new MutationObserver(function () { tick(); }).observe(k0, { childList: true, subtree: true, characterData: true });
    var p0 = document.getElementById('phase-lower');
    if (p0) new MutationObserver(function () { tick(); }).observe(p0, { childList: true, subtree: true, characterData: true });
  } catch (e) {}

  tick();
  [400, 1200, 3000, 6000].forEach(function (ms) { setTimeout(tick, ms); });
  setInterval(tick, 500);
})();
