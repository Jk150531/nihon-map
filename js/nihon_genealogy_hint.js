/* nihon_genealogy_hint.js — 「点地溯源」卡在海面/境外时补一句人话
 *
 * 双击海面（或朝鲜、琉球外洋这类现代国界以外的点），主包照样弹卡：
 *   标题「现代省界外 / 海域」，下面十行全是「（域外 / 未设郡县）」，一行可用的信息都没有。
 * 用户在这张卡上看不出"是我点错了"还是"这地方真没记录"，只能再乱点一次。
 *
 * 这里不改主包的判定（点哪儿就照实说哪儿），只在标题是海域/境外时，在朝代列表前插一条
 * 说明：这是海面或境外，双击陆地上的地名（如「京都」）才看得到沿革。
 * 卡片每次打开都会重绘，所以用 800ms 节流的轮询补挂（和 nihon_legend_polish 同一套做法，
 * 手指按屏时由 __PERF_BUSY__ 跳过）。
 */
(function () {
  'use strict';
  if (window.__NI_GEN_HINT__) return;
  window.__NI_GEN_HINT__ = 1;

  var HINT = {
    zh: '此处为海面或现代国界之外，各时代都没有对应政区；双击日本陆地上的地名（如「京都」）才会显示它的沿革。',
    ja: 'ここは海面または現代の国境外で、いずれの時代にも対応する政区はありません。「京都」など陸上の地名をダブルタップすると沿革が出ます。',
    en: 'This point is sea or outside modern borders, so no province applies in any era. Double-tap a place name on land (e.g. Kyoto) to see its genealogy.'
  };

  var SEA = /海域|海・現代|Sea\s*\/\s*Outside/i;

  function lang() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d === 'ja' || d === 'en' || d === 'zh' || d === 'hant') return d === 'hant' ? 'zh' : d;
    var m = /[?&]lang=(ja|en|zh|hant)/.exec(location.search);
    if (m) return m[1] === 'hant' ? 'zh' : m[1];
    try { if (window.atlasApp && window.atlasApp.locale) return window.atlasApp.locale === 'hant' ? 'zh' : window.atlasApp.locale; } catch (e) {}
    return 'ja';
  }

  function css() {
    if (document.getElementById('ni-gen-hint-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-gen-hint-css';
    st.textContent = [
      '#ni-gen-hint{margin:8px 0 10px;padding:7px 9px;border-radius:7px;',
      'background:rgba(124,45,23,.06);border-left:2px solid rgba(124,45,23,.28);',
      'color:#6b4a3a;font:500 11.5px/1.6 system-ui,-apple-system,"Hiragino Sans",sans-serif;',
      'letter-spacing:.01em;}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  function sea(card) {
    var head = card.innerText || '';
    return SEA.test(head.slice(0, 120));
  }

  function patch() {
    var vf = document.getElementById('viewport-frame');
    var card = document.getElementById('genealogy-card');
    var h = document.getElementById('ni-gen-hint');
    var open = !!(vf && vf.classList.contains('has-active-genealogy') && card && card.getBoundingClientRect().height);
    if (!open) { if (h) h.remove(); return; }
    if (!sea(card)) { if (h) h.remove(); return; }
    if (h) return;
    var body = card.querySelector('.genealogy-body') || card.querySelector('.genealogy-sub');
    if (!body) return;
    var p = document.createElement('p');
    p.id = 'ni-gen-hint';
    p.setAttribute('role', 'note');
    p.textContent = HINT[lang()] || HINT.ja;
    body.insertBefore(p, body.firstChild);
  }

  function boot() {
    css();
    var last = 0;
    setInterval(function () {
      var now = Date.now();
      if (now - last < 800) return;
      last = now;
      if (window.__PERF_BUSY__) return;
      patch();
    }, 800);
    [600, 1600, 2800].forEach(function (ms) { setTimeout(patch, ms); });
    window.addEventListener('pageshow', function () { setTimeout(patch, 200); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
