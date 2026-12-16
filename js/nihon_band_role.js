/* 断代色带十格的命名（v275 / br1）
 *
 * #dynasty-bands 里十格色带，每格都挂着一个 aria-label：「平安（794 — 1185）」……
 * 可这些格子是没有角色的裸 div。按 ARIA 规范，generic 角色禁止作者命名，
 * 挂在上面既不合规、各家读屏给不给念也不一定；axe 报 aria-prohibited-attr，
 * 390 宽 7 条、768 宽 4 条（1366 宽色带不显示，所以是 0 条）。
 *
 * 这十格本来就是「一段时代的色块 + 名字」，不是按钮、也不是开关：整条色带外面
 * 套着 role="slider" 的年份滑块，键盘、方向键、Home/End 都由滑块负责，格子只是
 * 视觉分档。给它们一个 role="img"，命名就合法了——读屏按顺序念出十个名字，
 * 也不会在滑块子树里再冒出十个「可点但键盘够不到」的按钮。
 *
 * （参考站的做法相反：每格 role="button" + tabindex="0"，键盘能走，但按钮被套在
 * 滑块里面，axe 的 nested-interactive 就变成 serious 一条。这轮不跟。）
 *
 * 名字与年代区间仍由主包和 nihon_band_names.js 维护，这里只补角色。
 */
(function () {
  'use strict';
  if (window.__NI_BAND_ROLE__) return;
  window.__NI_BAND_ROLE__ = 1;

  var SEL = '#dynasty-bands .band-cell';

  function apply() {
    var cells = document.querySelectorAll(SEL);
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (c.getAttribute('role') !== 'img') c.setAttribute('role', 'img');
      /* 上一版残留：万一别处给格子塞了 tabindex，色块不该抢焦点，清掉 */
      if (c.hasAttribute('tabindex')) c.removeAttribute('tabindex');
    }
  }

  function run() { apply(); requestAnimationFrame(apply); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
  [400, 1200, 3000, 7000, 11000].forEach(function (ms) { setTimeout(apply, ms); });

  var t = 0;
  function later() { clearTimeout(t); t = setTimeout(apply, 160); }

  try {
    if (window.MutationObserver) {
      var bands = document.getElementById('dynasty-bands');
      if (bands) new MutationObserver(later).observe(bands, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['role', 'tabindex']
      });
    }
  } catch (e) {}

  window.__NI_BAND_ROLE__ = { apply: apply };
})();
