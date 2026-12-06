/* nihon_perf.js — 交互性能层（触屏优先）
   手势中不重算矢量：把相机变化折算成 CSS 合成变换，松手后一次性重绘。 */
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

  /* 相机预览：手势中只改 CSS 合成变换，松手后一次性重绘 */
  var base = null, hookApp = null, origApply = null, committing = false;

  function vpSize() {
    var svg = document.getElementById('atlas-svg');
    var r = svg ? svg.getBoundingClientRect() : { width: innerWidth, height: innerHeight };
    return { w: r.width || innerWidth, h: r.height || innerHeight };
  }

  function applyPreview(cur) {
    var svg = document.getElementById('atlas-svg');
    if (!svg || !cur || !base) return;
    var vp = vpSize();
    var k = base.w / cur.w;
    if (!isFinite(k) || k <= 0) return;
    var tx = (base.x - cur.x) * (vp.w / cur.w);
    var ty = (base.y - cur.y) * (vp.h / cur.h);
    if (!isFinite(tx) || !isFinite(ty)) return;
    svg.style.transformOrigin = '0 0';
    svg.style.willChange = 'transform';
    svg.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) scale(' + k.toFixed(4) + ')';
  }

  function resetPreview() {
    var svg = document.getElementById('atlas-svg');
    if (svg) { svg.style.transform = ''; svg.style.willChange = ''; svg.style.transformOrigin = ''; }
  }

  function commitCamera() {
    base = null;
    resetPreview();
    if (hookApp && origApply) {
      committing = true;
      try { origApply.call(hookApp, true); } catch (e) {}
      committing = false;
    }
  }

  function hookCamera() {
    var app = window.atlasApp;
    if (!app || !app._applyCamera || app.__niCamHooked) return;
    if (!coarse) return;
    hookApp = app;
    origApply = app._applyCamera;
    app._applyCamera = function () {
      if (!committing && base) { applyPreview(app.camera); return; }
      return origApply.apply(app, arguments);
    };
    app.__niCamHooked = 1;
  }
  hookCamera();
  var hookTimer = setInterval(function () {
    hookCamera();
    if (window.atlasApp && window.atlasApp.__niCamHooked) clearInterval(hookTimer);
  }, 400);
  setTimeout(function () { clearInterval(hookTimer); }, 30000);

  var timer = 0;
  function off() {
    clearTimeout(timer);
    document.documentElement.classList.remove('ni-moving');
    commitCamera();
    showLabels();
    showLayers();
    showRelief();
  }
  function on() {
    document.documentElement.classList.add('ni-moving');
    var a = window.atlasApp;
    if (a && a.camera && !base) base = { x: a.camera.x, y: a.camera.y, w: a.camera.w, h: a.camera.h };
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
