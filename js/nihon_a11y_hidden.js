/* 隐藏索引块不再劫持 Tab 键（v251 / ah1）
 *
 * 站内有三块给搜索引擎与读屏看的静态索引（#seo-atlas-directory 198 条、
 * #seo-topics-directory 27 条、#ni-topics-index 5 条），CSS 用 1px 裁切藏起来，
 * 同时对辅助技术标了 aria-hidden="true"。问题在于里面的 <a href> 仍然在 Tab 序列里：
 * 键盘用户每按一次 Tab 焦点就跳进一片看不见的地方，要走完 230 次才回到界面。
 * axe 判为 serious（aria-hidden-focus）：焦点进了 aria-hidden 区域，等于凭空消失。
 *
 * 做法：只对「aria-hidden 且确实被视觉隐藏」的容器下手（可见的收起面板不碰），
 * 给其中可聚焦元素补 tabindex="-1"，另加 inert（支持的浏览器上更彻底）。
 * 鼠标点击、爬虫抓取、aria-hidden 语义都不变，只是退出键盘序列。
 * 内容随语种/年份重建时新插件再扫一遍：只观察 childList，不观察属性，避免与
 * 既有层互相回写。
 */
(function () {
  'use strict';
  if (window.__NI_A11Y_HIDDEN__) return;

  var SEL_ACTIVE = 'a[href],button,input,select,textarea,[tabindex]';
  var total = 0;

  function visuallyHidden(el) {
    try {
      if (el.getClientRects().length === 0) return true;
      var r = el.getBoundingClientRect();
      if (r.width <= 2 || r.height <= 2) return true;
      var cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return true;
      var clip = cs.clip || '';
      if (clip && clip.indexOf('rect(0px, 0px, 0px, 0px)') === 0) return true;
      if (cs.clipPath && cs.clipPath.indexOf('inset(50%') === 0) return true;
    } catch (e) {}
    return false;
  }

  function sweep() {
    var hosts = document.querySelectorAll('[aria-hidden="true"]');
    var n = 0;
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i];
      if (!visuallyHidden(host)) continue;
      var items = host.querySelectorAll(SEL_ACTIVE);
      if (!items.length) continue;
      for (var j = 0; j < items.length; j++) {
        var it = items[j];
        if (it.getAttribute('tabindex') !== '-1') {
          it.setAttribute('tabindex', '-1');
          n += 1;
        }
      }
      /* inert 支持时整块退出交互，连子元素事件也不响应；不支持就靠上面的 tabindex */
      if ('inert' in HTMLElement.prototype && !host.inert) {
        try { host.inert = true; } catch (e) {}
      }
    }
    total = n;
    return n;
  }

  function boot() {
    sweep();
    requestAnimationFrame(sweep);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
  [600, 1800, 4000, 8000].forEach(function (ms) { setTimeout(sweep, ms); });

  var t = 0;
  function later() {
    clearTimeout(t);
    t = setTimeout(sweep, 400);
  }
  try {
    if (window.MutationObserver) {
      new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    }
  } catch (e) {}

  window.__NI_A11Y_HIDDEN__ = {
    sweep: sweep,
    count: function () { return total; }
  };
})();
