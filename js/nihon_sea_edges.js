/* nihon_sea_edges.js — 两侧那片海：接到一起，再从边上化开，并长出自己的水纹
 *
 * 底图是 1200×1311 的竖图（地图坐标 180–820 × 0–699），窗口一宽一矮它就只占中间一条，
 * 两边各剩几百像素“海”。这块海原来有三处不对：
 *   ① #viewport-frame 的 CSS 背景 rgb(147,167,179) 是死色，和图里的海（139,160,171）差一档；
 *   ② 底图那条边是硬切：窄屏走 #ni-flat 的 HTML 图，根本没有羽化；宽屏 nihon_edge 只羽 5%；
 *   ③ 就算颜色对齐了，两边仍是一块没有纹理的平色，屏幕上一眼就是“没画完的空白”。
 *
 * 这里做五件小事，全在颜色、遮罩和一段几百字节的内联 SVG 上，不加载任何新图：
 *   1) frame 背景换成同色海 + 一道极缓的上下明暗，不再是一块死色；
 *   2) 两侧空档各挂一块“侧海”面板，铺真正的青海波（同心扇弧，内联 SVG），纹样只落在海上；
 *   3) 窄屏的 #ni-flat 加一层左右渐隐遮罩（14%→86%），底图从两边化进海里，硬边没了；
 *   4) 宽屏走 SVG 时把 nihon_edge 的横向羽化从 5% 拉宽到 10%，同一条边同样化开；
 *   5) SVG 里的海色底 / 远海底色一起调到同一个值，羽化透出来的也是这片海，不是另一块蓝。
 * 拖动缩放只动遮罩外的颜色，不重排；纹样是静态背景层，跟加载速度无关。
 */
(function () {
  'use strict';
  if (window.__NI_SEA_EDGES__) return;
  window.__NI_SEA_EDGES__ = 1;

  var SEA = 'rgb(139,160,171)';        /* 底图海面实测 */
  var LIGHT = 'rgb(147,168,178)';      /* 上略亮 */
  var DEEP = 'rgb(129,150,161)';       /* 下略深 */
  var FADE = 14;                       /* 左右渐隐起点（%） */
  var TILE_W = 144, TILE_H = 144;      /* 青海波：一个扇面 72px 半径，2R 一格 */

  /* 两侧那片海真正的纹样：青海波（せいがいは），不是横线。
   * 之前那版用 q 曲线拼横波，放大看是“划痕”而不是水。这里按传统构造画：
   * 扇心落在三行上（行距 R，隔行水平错开 R），每个扇心往外画同心的半圆弧。
   * 2R×2R 一格正好自洽平铺，纯内联 SVG，不加载任何新图。 */
  function seigaihaURI(R, opacity) {
    var stroke = ' stroke="#2c4f6d" stroke-opacity="' + opacity + '" stroke-width="1" fill="none"';
    var rings = [1, 0.72, 0.44, 0.18];
    var rows = [[2 * R, [0, 2 * R]], [R, [R]], [0, [0, 2 * R]]];
    var d = '';
    for (var i = 0; i < rows.length; i++) {
      var y = rows[i][0], xs = rows[i][1];
      for (var j = 0; j < xs.length; j++) {
        var x = xs[j];
        for (var k = 0; k < rings.length; k++) {
          var r = Math.round(R * rings[k] * 10) / 10;
          if (r < 1) continue;
          d += '<path d="M' + (x - r) + ' ' + y + ' A' + r + ' ' + r + ' 0 0 1 ' +
               (x + r) + ' ' + y + '"' + stroke + '/>';
        }
      }
    }
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + 2 * R + "' height='" + 2 * R + "'>" + d + '</svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }

  var WAVE = seigaihaURI(72, 0.13);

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
        'background-size:auto,auto,auto,auto!important;' +
        'background-repeat:no-repeat,no-repeat,no-repeat,no-repeat!important;' +
        'background-position:center,center,center,center!important;' +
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


  /* 侧海面板：纹样只画在两侧空档里，不铺到画作上。
   * 底图是半透明的，纹样挂在 frame 上会透到海面画里，所以单独开两块面板，
   * 宽度就是空档本身，右/左缘 28% 做渐隐，接到羽化后的海面上，不留硬边。 */
  var MASK_L = 'linear-gradient(90deg,#000 0%,#000 72%,rgba(0,0,0,0) 100%)';
  var MASK_R = 'linear-gradient(270deg,#000 0%,#000 72%,rgba(0,0,0,0) 100%)';

  function raster() {
    /* 两条渲染路径都在算：宽屏是 SVG 里的两张地形栅格，窄屏是 #ni-flat 里的 HTML 图。
       只认有实际尺寸的，零尺寸的当作不存在（窄屏时 SVG 那两张就是 0×0）。 */
    var imgs = [];
    ['terrain-relief-img', 'terrain-china-img'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) imgs.push(el);
    });
    var flat = document.getElementById('ni-flat');
    if (flat) {
      var fi = flat.querySelector('img');
      if (fi) imgs.push(fi);
    }
    var t = null;
    imgs.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width < 20 || r.height < 20) return;
      if (!t) t = { left: r.left, right: r.right, w: r.width };
      else {
        t.left = Math.min(t.left, r.left);
        t.right = Math.max(t.right, r.right);
      }
    });
    if (!t) return null;
    t.w = t.right - t.left;
    return t;
  }

  function panel(side) {
    var id = 'ni-flank-' + side;
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:absolute;top:0;bottom:0;pointer-events:none;z-index:0;' +
        'background-image:' + WAVE + ',' +
        'linear-gradient(180deg,' + LIGHT + ' 0%,' + SEA + ' 26%,' + SEA + ' 68%,' + DEEP + ' 100%);' +
        'background-size:' + TILE_W + 'px ' + TILE_H + 'px,auto;' +
        'background-repeat:repeat,no-repeat;' +
        'background-position:0 0,center;';
      /* 插在地图舞台之后、图例卡之前：压在地图之上（只落在空档里，盖不到画作），
         又不会盖住图例卡这类 z-index:auto 的浮层（同级按 DOM 顺序叠）。 */
      var fr = document.getElementById('viewport-frame');
      var stage = document.getElementById('svg-stage-wrap');
      if (stage && stage.parentNode === fr) fr.insertBefore(el, stage.nextSibling);
      else fr.appendChild(el);
    }
    return el;
  }

  function flanks() {
    var fr = document.getElementById('viewport-frame');
    if (!fr) return;
    var t = raster();
    var l = document.getElementById('ni-flank-l'), r = document.getElementById('ni-flank-r');
    if (!t) {
      if (l) l.style.display = 'none';
      if (r) r.style.display = 'none';
      return;
    }
    var f = fr.getBoundingClientRect();
    var gapL = Math.max(0, Math.round(t.left - f.left));
    var gapR = Math.max(0, Math.round(f.right - t.right));
    var over = 0;   /* 不往底图里探：那一截可能是陆地（唐土栅格），纹样会压到山上 */

    l = panel('l');
    if (gapL < 12) l.style.display = 'none';
    else {
      l.style.display = 'block';
      l.style.left = '0';
      l.style.width = (gapL + over) + 'px';
      l.style.right = 'auto';
      l.style.webkitMaskImage = MASK_L;
      l.style.maskImage = MASK_L;
    }

    r = panel('r');
    if (gapR < 12) r.style.display = 'none';
    else {
      r.style.display = 'block';
      r.style.right = '0';
      r.style.left = 'auto';
      r.style.width = (gapR + over) + 'px';
      r.style.webkitMaskImage = MASK_R;
      r.style.maskImage = MASK_R;
    }
  }

  function apply() { css(); svg(); flanks(); }


  function boot() {
    apply();
    [300, 900, 1800, 3000, 5000].forEach(function (ms) { setTimeout(apply, ms); });
    setInterval(flanks, 600);
    window.addEventListener('pageshow', function () { setTimeout(apply, 200); });
    window.addEventListener('resize', function () { setTimeout(apply, 140); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
