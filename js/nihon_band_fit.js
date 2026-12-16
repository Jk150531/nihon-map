/* 底部断代带标签可读性（v240 / nb1）
 *
 * 断代带十格的底色是浅绿、浅赭、浅蓝（如 天平 rgb(196,169,134)、两朝 rgb(159,169,188)），
 * 原来的白字 13px 压在上面，对比度只有 2.2–3.8 : 1（白字号 AA 要 4.5 : 1），
 * 最浅的「天平」「统一」「两朝」几乎糊在色带里，缩到手机 16px 白字同样偏淡。
 * 换成本墨 #17130e 后十格全部 ≥ 5.0 : 1（天平 7.3、统一 7.1、幕藩 5.0）。
 *
 * 另外一处顺手收干净：
 *  窄格（38px 装 27px 的「统一」、en 的 Azuchi）标签几乎贴住分隔线，
 *  余量 < 12px 时字号各降一档（13 → 12、en 10.8 → 10），留出呼吸位。
 *  手机端窄格标签本来就由主包隐藏（量不到宽度），这里自动跳过。
 *  （末格那 6–8px 左移是主包让开轨道右端端头的避让，保留不动。）
 *
 * 全部走 CSS + 一次量宽，不动主包逻辑；换语言时标签会重建，用观察器补量。
 */
(function () {
  'use strict';
  if (window.__NI_BAND_FIT__) return;
  window.__NI_BAND_FIT__ = 1;

  var CSS = ''
    /* 主包给可见标签写了行内 color:…!important，行内 !important 压过外部样式表，
       所以用 -webkit-text-fill-color 在绘制层接管字色（它优先于 color）。 */
    + '#dynasty-bands .band-label{'
      + 'color:#17130e!important;'
      + '-webkit-text-fill-color:#17130e!important;'
      + 'text-shadow:0 1px 0 rgba(255,253,246,.62),0 0 4px rgba(255,252,240,.28);'
    + '}'
    + '#dynasty-bands .band-cell{position:relative;}';

  function styles() {
    if (document.getElementById('ni-bandfit-css')) return;
    var s = document.createElement('style');
    s.id = 'ni-bandfit-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function fit() {
    var cells = document.querySelectorAll('#dynasty-bands .band-cell');
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      var lab = cell.querySelector('.band-label');
      if (!lab) continue;
      /* 每轮先回到 CSS 原字号，避免连着缩两次 */
      if (lab.dataset.niBase === undefined) {
        lab.dataset.niBase = parseFloat(getComputedStyle(lab).fontSize) || 13;
      }
      lab.style.fontSize = '';
      var base = parseFloat(lab.dataset.niBase) || 13;
      var cw = cell.getBoundingClientRect().width;
      var lw = lab.getBoundingClientRect().width;
      if (!lw || !cw) continue;              /* 手机端窄格标签被隐藏 */
      if (cw - lw < 12) {
        var shrunk = Math.max(base - 1.2, 9);
        lab.style.fontSize = shrunk.toFixed(1) + 'px';
        lab.style.letterSpacing = '0';
      } else {
        lab.style.letterSpacing = '';
      }
    }
  }

  function boot() {
    styles();
    fit();
    requestAnimationFrame(fit);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  [400, 1200, 3000, 6000, 10000].forEach(function (ms) { setTimeout(fit, ms); });

  var t = 0;
  function later() { clearTimeout(t); t = setTimeout(fit, 180); }
  window.addEventListener('resize', later);

  try {
    var bands = document.getElementById('dynasty-bands');
    if (bands && window.MutationObserver) {
      new MutationObserver(later).observe(bands, { childList: true, subtree: true });
    }
    if (window.MutationObserver) {
      new MutationObserver(later).observe(document.documentElement, {
        attributes: true, attributeFilter: ['lang', 'data-locale']
      });
    }
  } catch (e) {}

  window.__NI_BAND_FIT__ = { fit: fit };
})();
