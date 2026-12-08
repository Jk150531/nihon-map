/* nihon_sea_edges.js — 两侧那片海：接到一起，再从边上化开
 *
 * 底图是 1200×1311 的竖图（地图坐标 180–820 × 0–699），窗口一宽一矮它就只占中间一条，
 * 两边各剩几百像素"海"。这块海原来有两处对不上：
 *   ① #viewport-frame 的 CSS 背景 rgb(147,167,179) 是死色，和图里的海（139,160,171）差一档；
 *   ② 底图那条边是硬切：窄屏走 #ni-flat 的 HTML 图，根本没有羽化；宽屏 nihon_edge 只羽 5%。
 * 于是左边一大块浅蓝、右边一窄条、中间一块灰蓝，三块拼着，看着就是"丑"。
 *
 * 这里做四件小事，全在颜色和遮罩上，不加载任何新图：
 *   1) frame 背景换成同色海 + 一道极缓的上下明暗，不再是一块死色；
 *   2) 窄屏的 #ni-flat 加一层左右渐隐遮罩（14%→86%），底图从两边化进海里，硬边没了；
 *   3) 宽屏走 SVG 时把 nihon_edge 的横向羽化从 5% 拉宽到 10%，同一条边同样化开；
 *   4) SVG 里的海色底 / 远海底色一起调到同一个值，羽化透出来的也是这片海，不是另一块蓝。
 * 拖动缩放只动遮罩外的颜色，不重排；遮罩是一次性静态层，跟加载速度无关。
 */
(function () {
  'use strict';
  if (window.__NI_SEA_EDGES__) return;
  window.__NI_SEA_EDGES__ = 1;

  var SEA = 'rgb(139,160,171)';        /* 底图海面实测 */
  var LIGHT = 'rgb(147,168,178)';      /* 上略亮 */
  var DEEP = 'rgb(128,149,160)';       /* 下略深 */
  var FADE = 14;                       /* 左右渐隐起点（%） */

  function css() {
    var id = 'ni-sea-frame-css';
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    var m = 'linear-gradient(90deg,rgba(0,0,0,0) 0%,#000 ' + FADE + '%,#000 ' +
            (100 - FADE) + '%,rgba(0,0,0,0) 100%)';
    var out =
      '#viewport-frame{' +
        'background-image:' +
          'radial-gradient(135% 105% at 50% 45%,rgba(0,0,0,0) 52%,rgba(32,56,74,.14) 100%),' +
          'radial-gradient(120% 95% at 10% 12%,rgba(255,255,255,.08) 0%,rgba(255,255,255,0) 58%),' +
          'radial-gradient(100% 90% at 92% 88%,rgba(26,52,70,.09) 0%,rgba(26,52,70,0) 62%),' +
          'linear-gradient(180deg,' + LIGHT + ' 0%,' + SEA + ' 26%,' + SEA + ' 68%,' + DEEP + ' 100%)!important;' +
        'background-color:' + SEA + '!important;' +
      '}' +
      '#ni-flat{-webkit-mask-image:' + m + '!important;mask-image:' + m + '!important;' +
        '-webkit-mask-size:100% 100%!important;mask-size:100% 100%!important;' +
        '-webkit-mask-repeat:no-repeat!important;mask-repeat:no-repeat!important;' +
      '}';
    if (s.textContent !== out) s.textContent = out;
  }

  function svg() {
    var ob = document.getElementById('ocean-bg');
    if (ob) {
      ob.style.setProperty('fill', SEA, 'important');
      if (ob.getAttribute('fill') !== SEA) ob.setAttribute('fill', SEA);
    }
    var grp = document.getElementById('grp-sea-far');
    if (grp) {
      var base = grp.firstElementChild;
      if (base && base.tagName && base.tagName.toLowerCase() === 'rect' &&
          base.getAttribute('fill') !== SEA) base.setAttribute('fill', SEA);
    }
    /* 横向羽化加宽到 10%；纵向保持 5%，免得把北海道/冲绳两头吃掉 */
    var gx = document.getElementById('ni-edge-gx');
    if (gx && gx.children.length === 4 && !gx.getAttribute('data-ni-wide')) {
      gx.children[1].setAttribute('offset', '0.10');
      gx.children[2].setAttribute('offset', '0.90');
      gx.setAttribute('data-ni-wide', '1');
    }
  }

  function apply() { css(); svg(); }

  function boot() {
    apply();
    [300, 900, 1800, 3000, 5000].forEach(function (ms) { setTimeout(apply, ms); });
    window.addEventListener('pageshow', function () { setTimeout(apply, 200); });
    window.addEventListener('resize', function () { setTimeout(apply, 140); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
