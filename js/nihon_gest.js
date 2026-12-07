/* nihon_gest.js — 手势层（参照「江山时序」的相机做法）
   不藏图层、不缩放整张 SVG，只改 viewBox 真实重绘，同时把手势期间最贵的合成项关掉。 */
(function () {
  'use strict';
  if (window.__NI_GEST__) return;
  window.__NI_GEST__ = 1;
  if (/[?&]perf=0/.test(location.search)) return;

  var coarse = false;
  try { coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}

  var CSS = [
    'html.ni-moving #atlas-svg *{animation:none!important;transition:none!important;}',
    'html.ni-moving :is(#nav-bar,#chronicle-pane,.layers-popover,.more-popover,#map-key,.search-input-wrap,' +
      '.search-results-list,#milestone-balloon,.canvas-reset-btn,#phase-lower,#journey-card,#genealogy-card,' +
      '#scrubber-dock,.timeline-crop-mask,#challenge-card,.dy-ask-card){' +
      '-webkit-backdrop-filter:none!important;backdrop-filter:none!important;}',
    'html.ni-moving .province-boundary-casing{display:none!important;}',
    /* 手势期间把抗锯齿/字距算力降一档：整张 SVG 每帧全量重绘，AA 是 paint 的大头；
       optimizeSpeed 关掉边缘平滑，手指在屏上时肉眼分辨不出，抬起 260~420ms 后自动恢复。 */
    'html.ni-moving #atlas-svg{shape-rendering:optimizeSpeed!important;text-rendering:optimizeSpeed!important;}'
  ].join('\n');

  if (!document.getElementById('ni-gest-css')) {
    var st = document.createElement('style');
    st.id = 'ni-gest-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* 手势期间临时摘掉「海面纹理遮罩」（#nihon-sea-mask）：
     带 mask 的 SVG 元素每帧都要开一张视口大小的离屏缓冲再做混合，3 倍屏下就是
     上百万像素的额外光栅化。这个遮罩只控制波纹在海岸附近的淡出，实测整屏平均
     色差 1.5/255、差异超过 25 的像素只有 0.42%，手指在屏上时看不出来；
     泡沫遮罩（#nihon-foam-mask）影响 61% 的像素，动它会明显闪，所以不碰。
     抬起 260~420ms 后原样挂回去。 */
  var SEA_MASK = 'url(#nihon-sea-mask)';
  var stripped = [];

  function maskOff() {
    try {
      var ns = document.querySelectorAll('#atlas-svg [mask]');
      for (var i = 0; i < ns.length; i++) {
        var e = ns[i];
        if (e.getAttribute('mask') !== SEA_MASK || e.__niSeaMask) continue;
        e.__niSeaMask = SEA_MASK;
        e.removeAttribute('mask');
        stripped.push(e);
      }
    } catch (err) {}
  }

  function maskOn() {
    for (var i = 0; i < stripped.length; i++) {
      var e = stripped[i];
      if (e.__niSeaMask && e.isConnected && !e.hasAttribute('mask')) e.setAttribute('mask', e.__niSeaMask);
      e.__niSeaMask = '';
    }
    stripped.length = 0;
  }

  var timer = 0, on = false;

  function begin() {
    if (on) return;
    on = true;
    document.documentElement.classList.add('ni-moving');
    maskOff();
  }
  function end() {
    if (!on) return;
    on = false;
    document.documentElement.classList.remove('ni-moving');
    maskOn();
  }
  function poke() {
    begin();
    clearTimeout(timer);
    timer = setTimeout(end, coarse ? 260 : 420);
  }

  var P = { passive: true, capture: true };
  ['pointerdown', 'touchstart', 'wheel', 'mousedown'].forEach(function (ev) {
    document.addEventListener(ev, poke, P);
  });
  ['pointermove', 'touchmove'].forEach(function (ev) {
    document.addEventListener(ev, poke, P);
  });
  ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'mouseup'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      clearTimeout(timer);
      timer = setTimeout(end, 260);
    }, P);
  });
  window.addEventListener('blur', end);
  document.addEventListener('visibilitychange', function () { if (document.hidden) end(); });

  window.__niMoving = function () { return on; };

  /* 惯性滑行（手指抬起后按原速度再滑一段）：
     母版的拖拽是「跟手即停」，松手那一刻静止，观感上比「江山时序」钝一截。
     这里只负责测速，滑行本身交给母版自己的相机动画 _animateCameraTo 去做，
     合层、坐标、缩放、文字重排都还是母版在管，不会和它的状态打架。
     只在手指从地图本身起手、且全程单指时生效；点控件、捏合一概不接管。 */
  (function () {
    var pts = [], onMap = false, multi = false;
    var UI = '#nav-bar,#scrubber-dock,#chronicle-pane,#map-key,.layers-popover,.more-popover,' +
      '.search-input-wrap,.search-results-list,#challenge-card,#journey-card,#genealogy-card,' +
      '#milestone-balloon,#phase-lower,.key-entry';

    function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

    function sample(x, y) {
      pts.push({ t: now(), x: x, y: y });
      if (pts.length > 12) pts.shift();
    }

    /* 触摸时浏览器会连发两套事件：pointerdown 之后紧跟 touchstart。
       所以 touchstart 只负责「有没有第二根手指」，不能重新决定 onMap，
       否则刚由 pointerdown 立起来的 onMap 会被紧接着的 touchstart 抹成 false，
       触摸端永远滑不起来（桌面鼠标只发 pointer 事件，所以看不出这个问题）。 */
    function start(e) {
      if (e.touches) {
        if (e.touches.length > 1) { multi = true; onMap = false; pts.length = 0; }
        return;
      }
      if (multi || pts.length > 0) { multi = true; return; }   /* 第二根手指落下 */
      var tgt = e.target;
      onMap = !!(tgt && tgt.closest && tgt.closest('#atlas-svg') && !tgt.closest(UI));
      pts.length = 0;
      if (onMap) sample(e.clientX, e.clientY);
    }

    function move(e) {
      if (e.touches && e.touches.length > 1) multi = true;
      if (!onMap) return;
      if (e.touches) {
        if (e.touches.length !== 1) return;
        sample(e.touches[0].clientX, e.touches[0].clientY);
      } else {
        sample(e.clientX, e.clientY);
      }
    }

    function end() {
      var n = pts.length, ok = onMap && !multi && n >= 3;
      if (!ok) { pts.length = 0; onMap = false; multi = false; return; }
      /* 用「最后 120ms 窗口」而不是固定取第 n-5 个点测速：
         触摸事件的派发间隔很不均匀（慢设备上两帧能隔 60~100ms），固定点数会把
         很早以前的采样算进速度里，把一次快甩算成慢拖，松手就不滑了。 */
      multi = false;
      var last = pts[n - 1], first = pts[0];
      for (var i = n - 1; i >= 0; i--) {
        if (last.t - pts[i].t <= 120) first = pts[i];
        else break;
      }
      pts.length = 0;
      onMap = false;
      var dt = last.t - first.t;
      if (dt < 16 || dt > 400) return;
      var vx = (last.x - first.x) / dt, vy = (last.y - first.y) / dt;   /* px / ms */
      var sp = Math.sqrt(vx * vx + vy * vy);
      if (sp < 0.15) return;
      if (sp > 3) { vx = vx / sp * 3; vy = vy / sp * 3; }
      setTimeout(function () {
        var app = window.atlasApp, svg = document.getElementById('atlas-svg');
        if (!app || !app.camera || typeof app._animateCameraTo !== 'function' || !svg) return;
        var r = svg.getBoundingClientRect();
        if (!r.width) return;
        var k = app.camera.w / r.width;      /* 每像素对应的世界单位 */
        var cam = app.camera;
        var tgt = { x: cam.x - vx * 170 * k, y: cam.y - vy * 170 * k, w: cam.w, h: cam.h, zoom: cam.zoom };
        window.__niInertia = { vx: vx, vy: vy, k: k, from: { x: cam.x, y: cam.y }, to: tgt, at: Date.now() };
        try {
          app._animateCameraTo(tgt, { duration: 340 });
        } catch (err) {}
      }, 0);
    }

    document.addEventListener('pointerdown', start, P);
    document.addEventListener('touchstart', start, P);
    document.addEventListener('pointermove', move, P);
    document.addEventListener('touchmove', move, P);
    document.addEventListener('pointerup', end, P);
    document.addEventListener('touchend', end, P);
    function abort() { pts.length = 0; onMap = false; multi = false; }
    document.addEventListener('pointercancel', abort, P);
    document.addEventListener('touchcancel', abort, P);
  })();

  /* 全屏看图（手机上年表收放）：交互层的另一个子模块，同层加载 */
  (function () {
    if (document.getElementById('nihon-fullmap-loader')) return;
    var f = document.createElement('script');
    f.id = 'nihon-fullmap-loader';
    f.src = 'js/nihon_fullmap.js?v=f1';
    f.async = false;
    (document.head || document.documentElement).appendChild(f);
  })();
})();
