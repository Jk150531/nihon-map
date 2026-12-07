/* nihon_edge.js — 地形栅格边缘羽化（桌面端）
   现象：晕渲底图是一整张矩形 webp，它的海面比 SVG 海色底略浅，边缘一刀切，
   于是在大屏左半张海面上出现「一块带竖直硬边的半透明矩形」。
   旧做法是用两块 url(#terrain-fade-*) 的色板 rect 压边，结果色板本身又成了新的硬边矩形。
   现在：给两张地形 <image> 套上「横 × 竖」两道渐变 mask（嵌套 <g> 相乘），
   让栅格四周溶进海面，色板 rect 直接摘掉。窄屏走 #ni-flat 的 HTML 图层，不需要这里。 */
(function () {
  'use strict';
  if (window.__NI_EDGE__) return;
  window.__NI_EDGE__ = 1;
  var NS = 'http://www.w3.org/2000/svg';

  function el(name, attrs) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    return e;
  }

  function build() {
    var svg = document.getElementById('atlas-svg');
    var relief = document.getElementById('terrain-relief-img');
    var china = document.getElementById('terrain-china-img');
    if (!svg || !relief) return false;
    var defs = svg.querySelector('defs');
    if (!defs) return false;

    /* 窄屏用 HTML 晕渲层，SVG 里的地形本来就藏起来了，不做 */
    if (Math.min(window.innerWidth, window.innerHeight) < 520) return true;

    if (!document.getElementById('ni-edge-defs')) {
      var box = el('g', { id: 'ni-edge-defs' });
      var gx = el('linearGradient', { id: 'ni-edge-gx', x1: '0', y1: '0', x2: '1', y2: '0' });
      gx.appendChild(el('stop', { offset: '0', 'stop-color': '#000' }));
      gx.appendChild(el('stop', { offset: '0.05', 'stop-color': '#fff' }));
      gx.appendChild(el('stop', { offset: '0.95', 'stop-color': '#fff' }));
      gx.appendChild(el('stop', { offset: '1', 'stop-color': '#000' }));
      var gy = el('linearGradient', { id: 'ni-edge-gy', x1: '0', y1: '0', x2: '0', y2: '1' });
      gy.appendChild(el('stop', { offset: '0', 'stop-color': '#000' }));
      gy.appendChild(el('stop', { offset: '0.045', 'stop-color': '#fff' }));
      gy.appendChild(el('stop', { offset: '0.955', 'stop-color': '#fff' }));
      gy.appendChild(el('stop', { offset: '1', 'stop-color': '#000' }));

      var mx = el('mask', {
        id: 'ni-edge-mx', maskUnits: 'objectBoundingBox', maskContentUnits: 'objectBoundingBox',
        x: '0', y: '0', width: '1', height: '1'
      });
      mx.appendChild(el('rect', { x: '0', y: '0', width: '1', height: '1', fill: 'url(#ni-edge-gx)' }));
      var my = el('mask', {
        id: 'ni-edge-my', maskUnits: 'objectBoundingBox', maskContentUnits: 'objectBoundingBox',
        x: '0', y: '0', width: '1', height: '1'
      });
      my.appendChild(el('rect', { x: '0', y: '0', width: '1', height: '1', fill: 'url(#ni-edge-gy)' }));

      box.appendChild(gx); box.appendChild(gy); box.appendChild(mx); box.appendChild(my);
      defs.appendChild(box);
    }

    /* 海色底提亮到晕渲自带海面的色值，让栅格边缘与底色同色，接缝自然消失 */
    var ob = document.getElementById('ocean-bg');
    if (ob && !ob.getAttribute('data-ni-tone')) {
      ob.style.setProperty('fill', '#9aadbe', 'important');
      ob.setAttribute('data-ni-tone', '1');
    }

    /* 两块压边色板直接摘掉，它们就是硬边本身 */
    var terrain = document.getElementById('grp-terrain');
    if (terrain) {
      var rects = terrain.children;
      for (var i = rects.length - 1; i >= 0; i--) {
        var r = rects[i];
        if (r.tagName && r.tagName.toLowerCase() === 'rect' && /terrain-fade/.test(r.getAttribute('fill') || '')) {
          r.parentNode.removeChild(r);
        }
      }
    }

    /* 两张栅格套进 <g mask=竖> <g mask=横> 里，两次相乘就是四边羽化 */
    var targets = [relief, china];
    for (var j = 0; j < targets.length; j++) {
      var im = targets[j];
      if (!im || im.parentNode.getAttribute('data-ni-feather')) continue;
      var outer = el('g', { mask: 'url(#ni-edge-my)', 'data-ni-feather': 'y' });
      var inner = el('g', { mask: 'url(#ni-edge-mx)', 'data-ni-feather': 'x' });
      im.parentNode.insertBefore(outer, im);
      outer.appendChild(inner);
      inner.appendChild(im);
    }
    return true;
  }

  if (build()) return;
  var n = 0;
  var timer = setInterval(function () {
    if (build() || ++n > 60) clearInterval(timer);
  }, 120);
  window.addEventListener('resize', function () { build(); });
})();
