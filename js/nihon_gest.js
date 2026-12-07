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
       optimizeSpeed 关掉边缘平滑，手指在屏幕上时肉眼分辨不出，抬起 260~420ms 后自动恢复。 */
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
