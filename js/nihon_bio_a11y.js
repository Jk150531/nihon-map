/* 人物略传列表：摘掉不合法的 button 角色（v252 / ba2）
 *
 * 右栏「人物 · 略传」每行由主包渲染成 <li role="button" tabindex="0">：点击跳到该人物
 * 那条史事的年份（1600 → 1573）。键盘本来就是好的——回车、空格都能跳，是主包自己绑的。
 * 出问题的只是角色：ARIA 规范里 li 不允许 button 角色，axe 判 aria-allowed-role 22 处，
 * 连带 ul 被判定「不再是列表」（list 1 处）。读屏也就把 22 行念成 22 个按钮。
 *
 * 做法：只把 li 的 role 摘掉，tabindex="0" 与 3px 焦点环原样保留（列表项本来就可聚焦），
 * 键盘激活沿用主包既有实现，这里不重复绑定，避免一次回车触发两遍跳转。
 * 主包约 1 秒重建一次列表，所以按下重扫；只观察 childList，不观察属性。
 */
(function () {
  'use strict';
  if (window.__NI_BIO_A11Y__) return;

  var last = 0;

  function sweep() {
    var lis = document.querySelectorAll('#bio-list > li');
    var n = 0;
    for (var i = 0; i < lis.length; i++) {
      var li = lis[i];
      if (li.getAttribute('role')) {
        li.removeAttribute('role');
        n += 1;
      }
      if (li.getAttribute('tabindex') !== '0') li.setAttribute('tabindex', '0');
    }
    last = n;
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
  [600, 1600, 3600, 7000].forEach(function (ms) { setTimeout(sweep, ms); });

  var t = 0;
  function later() {
    clearTimeout(t);
    t = setTimeout(sweep, 150);
  }
  function attach() {
    var ul = document.getElementById('bio-list');
    if (!ul || !window.MutationObserver) return;
    try {
      new MutationObserver(later).observe(ul, { childList: true });
    } catch (e) {}
  }
  attach();
  [800, 2500, 6000].forEach(function (ms) { setTimeout(attach, ms); });

  /* 主包跳年时不是改列表，而是整块换掉 #bio-list 节点：挂在旧节点上的观察者随之作废，
     新节点里的 role="button" 再没人管（v252 只在加载时验过，所以漏了这条路径）。
     每 300ms 检一次节点代换：换了就重挂观察者并立刻重扫；同一节点也兜一次重扫，成本 22 次属性读。 */
  var watching = null;
  var hostNode = null;
  /* 再上一层：#bio-section 是稳定的，主包换 #bio-list 时先动它——盯住它就能在插入的
     同一次 task 里补扫，把「一帧带 role」的窗口也吃掉。父节点要是也被换掉，靠下面的
     300ms 兜底重挂。 */
  function watchHost() {
    var ul = document.getElementById('bio-list');
    var host = ul && ul.parentNode;
    if (!host || host === hostNode || !window.MutationObserver) return;
    hostNode = host;
    try { new MutationObserver(function () { sweep(); }).observe(host, { childList: true }); } catch (e) {}
  }
  function reconcile() {
    var ul = document.getElementById('bio-list');
    if (ul !== watching) { watching = ul; attach(); watchHost(); }
    if (ul && ul.querySelector('li[role]')) sweep();
  }
  watching = document.getElementById('bio-list');
  watchHost();
  setInterval(reconcile, 300);

  window.__NI_BIO_A11Y__ = {
    sweep: sweep,
    count: function () { return last; }
  };
})();
