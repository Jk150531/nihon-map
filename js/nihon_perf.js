/* nihon_perf.js — 交互性能层（触屏优先）
   实测（iPhone 尺寸 390×844 @2x，Chromium 模拟）：缩放/拖动时最大开销是
   #camera-rig 里近百个 SVG 文字的逐帧重栅格化 —— 全部隐藏可把帧间隔
   从 41ms 降到 17ms；只保留少量最大字号标签仍可维持 30fps 以上观感。
   另外手势期间关掉毛玻璃（桌面端没有 perf-lite 时的兜底）与文字阴影。 */
(function () {
  'use strict';
  if (window.__NI_PERF__) return;
  window.__NI_PERF__ = 1;
  if (/[?&]perf=0/.test(location.search)) return; /* 便于对比测试 */

  var coarse = false;
  try { coarse = matchMedia('(pointer: coarse)').matches; } catch (e) {}

  var CSS = [
    'html.ni-moving :is(#nav-bar,#chronicle-pane,.layers-popover,.more-popover,#map-key,.search-input-wrap,' +
      '.search-results-list,#milestone-balloon,.canvas-reset-btn,#phase-lower,#journey-card,#genealogy-card,' +
      '#scrubber-dock,.timeline-crop-mask,#challenge-card,.dy-ask-card,.province-boundary-casing){' +
      '-webkit-backdrop-filter:none!important;backdrop-filter:none!important;}',
    'html.ni-moving #atlas-svg,html.ni-moving #atlas-svg *{animation:none!important;transition:none!important;}',
    'html.ni-moving #camera-rig text,html.ni-moving #camera-rig tspan{filter:none!important;text-shadow:none!important;}',
    'html.ni-moving #camera-rig{will-change:transform;}'
  ].join('\n');
  if (!document.getElementById('ni-perf-css')) {
    var st = document.createElement('style');
    st.id = 'ni-perf-css';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  var KEEP = 20;              /* 手势中保留的最大字号标签数量 */
  var hidden = null;          /* 被暂时隐藏的节点 */

  function hideLabels() {
    if (!coarse || hidden) return;
    var rig = document.getElementById('camera-rig');
    if (!rig) return;
    var list = rig.querySelectorAll('text');
    var pick = [], i, t;
    for (i = 0; i < list.length; i++) {
      t = list[i];
      var fs = parseFloat(getComputedStyle(t).fontSize) || 0;
      pick.push({ t: t, fs: fs });
    }
    pick.sort(function (a, b) { return b.fs - a.fs; });
    hidden = [];
    for (i = KEEP; i < pick.length; i++) {
      t = pick[i].t;
      if (t.style.display === 'none') continue;
      t.setAttribute('data-ni-lod', '1');
      t.style.display = 'none';
      hidden.push(t);
    }
  }
  function showLabels() {
    if (!hidden) return;
    for (var i = 0; i < hidden.length; i++) {
      var t = hidden[i];
      t.style.display = '';
      t.removeAttribute('data-ni-lod');
    }
    hidden = null;
  }

  var relief = null, reliefWas = '';

  function hideRelief() {
    if (!coarse || relief) return;
    relief = document.getElementById('terrain-relief-img') || document.getElementById('terrain-relief-layer');
    if (!relief) return;
    reliefWas = relief.style.visibility || '';
    relief.style.visibility = 'hidden';
  }
  function showRelief() {
    if (!relief) return;
    relief.style.visibility = reliefWas;
    relief = null;
  }

  var timer = 0;
  function off() {
    clearTimeout(timer);
    document.documentElement.classList.remove('ni-moving');
    showLabels();
    showRelief();
  }
  function on() {
    document.documentElement.classList.add('ni-moving');
    hideLabels();
    hideRelief();
    clearTimeout(timer);
    timer = setTimeout(off, 420);
  }
  function lift(delay) {
    clearTimeout(timer);
    timer = setTimeout(off, delay == null ? 90 : delay);
  }

  var P = { passive: true, capture: true };
  ['pointerdown', 'touchstart', 'wheel', 'mousedown'].forEach(function (ev) {
    document.addEventListener(ev, on, P);
  });
  ['pointermove', 'touchmove'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      if (document.documentElement.classList.contains('ni-moving')) { clearTimeout(timer); timer = setTimeout(off, 420); }
      else on();
    }, P);
  });
  ['pointerup', 'pointercancel', 'touchend', 'touchcancel', 'mouseup'].forEach(function (ev) {
    document.addEventListener(ev, function () { lift(90); }, P);
  });
  window.addEventListener('blur', off);
  document.addEventListener('visibilitychange', function () { if (document.hidden) off(); });

  window.__niMoving = function () { return document.documentElement.classList.contains('ni-moving'); };
})();
