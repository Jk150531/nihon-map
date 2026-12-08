/* nihon_hint_fit.js — 顶部操作提示不再被搜索框压住
 *
 * 那条「Scroll to zoom · Drag to pan · …」是 #gesture-guide，靠 right:14px 贴画框右边，
 * 宽度跟着文字走。窗口一窄或画框一窄（右侧信息栏展开时），它往左伸过头，
 * 压到左边的搜索框底下，开头几个字被吃掉，屏幕上只剩半句。
 *
 * 这里按实测宽度收口：每 800ms 量一次搜索框右缘与画框右缘，
 * 把 max-width 卡在两者之间（留 8px 间距），超长就折行、右对齐。
 * 只调尺寸与对齐，不碰文案，没有新的请求。
 */
(function () {
  'use strict';
  if (window.__NI_HINT_FIT__) return;
  window.__NI_HINT_FIT__ = 1;

  function css() {
    var id = 'ni-hint-fit-css';
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    var out = '#gesture-guide{line-height:1.42!important;text-align:right!important;' +
              'pointer-events:none!important;overflow-wrap:break-word!important}';
    if (s.textContent !== out) s.textContent = out;
  }

  function fit() {
    css();
    var g = document.getElementById('gesture-guide');
    var sb = document.getElementById('map-search-box');
    var fr = document.getElementById('viewport-frame');
    if (!g || !sb || !fr) return;
    var s = sb.getBoundingClientRect();
    var f = fr.getBoundingClientRect();
    if (!s.width || !f.width) return;
    /* 提示的右缘固定在 right:14px，所以可用宽度 = 画框右缘 - 14 - 搜索框右缘 - 8 */
    var avail = Math.round(f.right - 14 - s.right - 8);
    if (avail < 160) avail = Math.round(Math.max(160, f.width - 24));
    g.style.maxWidth = avail + 'px';
    g.style.whiteSpace = 'normal';
  }

  function boot() {
    fit();
    setInterval(fit, 800);
    window.addEventListener('resize', function () { setTimeout(fit, 120); });
    window.addEventListener('pageshow', function () { setTimeout(fit, 220); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
