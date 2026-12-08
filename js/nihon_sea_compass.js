/* nihon_sea_compass.js — 空白海面上放一只罗经花
 *
 * 窗口一宽一矮，底图两侧会留出大片空海。上一版把海面染成同色、加了横波、把边化开，
 * 但开阔处仍像"没画完的留白"。古图遇到这种空地会放罗经花（compass rose）压角：
 * 一块图上家具，视线有了落点，海就"画完了"。
 *
 * 做法：内联 SVG（约 1.1KB data URI，零请求），
 *   - 只在某一侧空档 ≥ 88px 时出现，位置在该空档的几何中心、垂直 66% 处；
 *   - 底图铺满整宽（宽窗/竖窗）时自动隐藏，不会盖到图上；
 *   - pointer-events:none，纯装饰；尺寸随空档收敛，窄屏自动缩小。
 * 每 600ms 量一次底图与画框的矩形（getBoundingClientRect，代价可忽略），窗口尺寸/缩放变化即时跟上。
 */
(function () {
  'use strict';
  if (window.__NI_SEA_COMPASS__) return;
  window.__NI_SEA_COMPASS__ = 1;

  var SVG =
    "<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='-70 -70 140 140'>" +
    "<g fill='none' stroke='#2c4f6d' stroke-opacity='.42' stroke-width='.9'>" +
      "<circle r='48'/><circle r='41' stroke-opacity='.22'/></g>" +
    "<g stroke='#2c4f6d' stroke-opacity='.3' stroke-width='.7'>" +
      "<path d='M0 -52 V-48'/><path d='M0 52 V48'/><path d='M-52 0 H-48'/><path d='M52 0 H48'/>" +
      "<path d='M0 -48 L0 48' stroke-opacity='.18'/><path d='M-48 0 L48 0' stroke-opacity='.18'/></g>" +
    "<g fill='none' stroke='#2c4f6d' stroke-opacity='.5' stroke-width='1'>" +
      "<path d='M0.00 -44.00 L2.68 -6.47 L17.00 -17.00 L6.47 -2.68 L44.00 0.00 L6.47 2.68 " +
        "L17.00 17.00 L2.68 6.47 L0.00 44.00 L-2.68 6.47 L-17.00 17.00 L-6.47 2.68 " +
        "L-44.00 0.00 L-6.47 -2.68 L-17.00 -17.00 L-2.68 -6.47 Z'/></g>" +
    "<g fill='#2c4f6d' fill-opacity='.5'><path d='M0 -44 L7 -7 L-7 -7 Z'/></g>" +
    "<g fill='#2c4f6d' fill-opacity='.26'>" +
      "<path d='M0 44 L7 7 L-7 7 Z'/><path d='M44 0 L7 7 L7 -7 Z'/><path d='M-44 0 L-7 7 L-7 -7 Z'/></g>" +
    "</svg>";

  var URI = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG);

  function box() {
    var fr = document.getElementById('viewport-frame');
    if (!fr) return null;
    /* 底图矩形：窄屏走 #ni-flat 的 img，宽屏走 SVG 里的地形栅格 */
    var flat = document.getElementById('ni-flat');
    var imgs = [];
    if (flat && flat.offsetParent !== null) {
      var fi = flat.querySelector('img');
      if (fi) imgs.push(fi);
    }
    if (!imgs.length) {
      /* 宽屏：日本栅格 + 唐土栅格一起算并集，否则以日本栅格的左边当空档会把罗经花放到陆地上 */
      ['terrain-relief-img', 'terrain-china-img'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) imgs.push(el);
      });
    }
    if (!imgs.length) return null;
    var f = fr.getBoundingClientRect();
    var t = null;
    imgs.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return;
      if (!t) t = { left: r.left, right: r.right };
      else { t.left = Math.min(t.left, r.left); t.right = Math.max(t.right, r.right); }
    });
    if (!t || t.right - t.left < 40) return null;
    return { f: f, t: t };
  }

  function place() {
    var b = box();
    var el = document.getElementById('ni-sea-compass');
    if (!b) { if (el) el.style.display = 'none'; return; }
    var gapL = b.t.left - b.f.left;
    var gapR = b.f.right - b.t.right;
    var side = gapR >= gapL ? 'r' : 'l';
    var gap = side === 'r' ? gapR : gapL;
    if (gap < 88) { if (el) el.style.display = 'none'; return; }

    if (!el) {
      el = document.createElement('div');
      el.id = 'ni-sea-compass';
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText =
        'position:absolute;pointer-events:none;z-index:2;opacity:.9;' +
        'transition:opacity .25s linear;';
      var host = document.getElementById('viewport-frame');
      host.appendChild(el);              /* 挂在画框末尾：盖在 SVG 之上、在浮层之下 */
    }
    var size = Math.max(72, Math.min(108, Math.round(gap * 0.68)));
    var cx = side === 'r' ? (b.t.right + b.f.right) / 2 : (b.f.left + b.t.left) / 2;
    var cy = b.f.top + b.f.height * 0.66;
    el.style.display = 'block';
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = Math.round(cx - size / 2) + 'px';
    el.style.top = Math.round(cy - size / 2) + 'px';
    el.style.backgroundImage = 'url("' + URI + '")';
    el.style.backgroundSize = '100% 100%';
    el.style.backgroundRepeat = 'no-repeat';
  }

  function boot() {
    place();
    setInterval(place, 600);
    window.addEventListener('resize', place);
    window.addEventListener('pageshow', function () { setTimeout(place, 250); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
