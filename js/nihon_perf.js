/* nihon_perf.js — 交互性能层（触屏优先）
   iPhone Safari 上缩放卡顿的根因不是 JS（zoomBy 本身 <1ms），而是每改一次
   缩放倍数就要把整张 SVG 重新栅格化。所以手势中先用 CSS 缩放已栅格化的画面
   （GPU 合成，实测 17ms/帧），松手后再一次性提交真实缩放，重栅格只发生一次。 */
(function () {
  'use strict';
  if (window.__NI_PERF__) return;
  window.__NI_PERF__ = 1;
  if (/[?&]perf=0/.test(location.search)) return;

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

  var KEEP = 20;
  var hidden = null;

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

  var LAYERS = ['grp-waves', 'grp-rivers', 'grp-neighbors', 'grp-provinces',
                'grp-prov-names', 'grp-settlements', 'grp-ports', 'grp-milestones', 'grp-railway'];
  var layerState = null;

  function hideLayers() {
    if (!coarse || layerState) return;
    layerState = [];
    for (var i = 0; i < LAYERS.length; i++) {
      var g = document.getElementById(LAYERS[i]);
      if (!g) continue;
      layerState.push([g, g.style.visibility]);
      g.style.visibility = 'hidden';
    }
  }
  function showLayers() {
    if (!layerState) return;
    for (var i = 0; i < layerState.length; i++) layerState[i][0].style.visibility = layerState[i][1];
    layerState = null;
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

  var acc = 1, ox = 0, oy = 0, zooming = false, committing = false;

  function previewScale(f, x, y) {
    var svg = document.getElementById('atlas-svg');
    if (!svg) return false;
    if (!zooming) {
      zooming = true; acc = 1;
      ox = (x == null ? innerWidth / 2 : x);
      oy = (y == null ? innerHeight / 2 : y);
      svg.style.transformOrigin = ox + 'px ' + oy + 'px';
      svg.style.willChange = 'transform';
    }
    acc *= f;
    if (acc < 1) acc = 1;
    svg.style.transform = 'scale(' + acc.toFixed(3) + ')';
    return true;
  }
  function commitScale() {
    if (!zooming) return;
    zooming = false;
    var svg = document.getElementById('atlas-svg');
    var app = window.atlasApp;
    var k = acc;
    acc = 1;
    if (svg) { svg.style.transform = ''; svg.style.willChange = ''; svg.style.transformOrigin = ''; }
    if (app && app.zoomBy && Math.abs(k - 1) > 0.01) {
      committing = true;
      try { app.zoomBy(k, ox, oy); } catch (e) {}
      committing = false;
    }
  }
  function hookZoom() {
    var app = window.atlasApp;
    if (!app || !app.zoomBy || app.__niZoomHooked) return;
    if (!coarse) return;
    var real = app.zoomBy.bind(app);
    app.zoomBy = function (f, x, y) {
      if (!committing && document.documentElement.classList.contains('ni-moving')) {
        if (previewScale(f, x, y)) return;
      }
      commitScale();
      return real(f, x, y);
    };
    app.__niZoomHooked = 1;
  }
  setTimeout(hookZoom, 0);
  setTimeout(hookZoom, 800);
  setTimeout(hookZoom, 2400);

  var timer = 0;
  function off() {
    clearTimeout(timer);
    document.documentElement.classList.remove('ni-moving');
    commitScale();
    showLabels();
    showLayers();
    showRelief();
  }
  function on() {
    document.documentElement.classList.add('ni-moving');
    hideLabels();
    hideLayers();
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
})();
