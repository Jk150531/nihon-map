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

  /* 手势中暂时隐藏的装饰/文字图层：它们随缩放逐帧重栅格，是 iPhone 上的主要开销 */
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

  /* 相机预览：拖动时把相机变化折算成 CSS 合成变换；捏合则交给真实矢量重绘。 */
  var base = null, hookApp = null, origApply = null, committing = false, lastReal = 0;

  var vpCache = null;
  function vpSize() {
    if (vpCache) return vpCache;
    var svg = document.getElementById('atlas-svg');
    /* 必须用未叠加 CSS 变换的尺寸：getBoundingClientRect 会把自己施加的 scale 算进去 */
    var w = svg ? svg.clientWidth : 0;
    var h = svg ? svg.clientHeight : 0;
    vpCache = { w: w || innerWidth, h: h || innerHeight };
    return vpCache;
  }

  var BASE_H_APP = 646, MAX_W_APP = 100;

  /* 复刻 app 内 clamp() 的宽高推导，保证预览的 viewBox 与松手后的真实 viewBox 一致 */
  function predict(c) {
    var vp = vpSize();
    var cap = BASE_H_APP * (vp.w / vp.h);
    var aspect = cap / BASE_H_APP;
    var w = Math.min(Math.max(c.w, MAX_W_APP), cap);
    var h;
    if (c.h >= BASE_H_APP - 26) { w = cap; h = BASE_H_APP; }
    else if (c.h >= 500) { var need = c.h * aspect; if (need > w) w = need; h = c.h; }
    else h = w / aspect;
    return { x: c.x + c.w / 2 - w / 2, y: c.y + c.h / 2 - h / 2, w: w, h: h };
  }

  function applyPreview(cur) {
    var svg = document.getElementById('atlas-svg');
    if (!svg || !cur || !base) return;
    var vp = vpSize();
    var t = predict(cur);
    var k = base.w / t.w;
    if (!isFinite(k) || k <= 0) return;
    var tx = (base.x - t.x) * (vp.w / t.w);
    var ty = (base.y - t.y) * (vp.h / t.h);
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
      /* 捏合（双指）时不做 CSS 预览：Safari 会把被 scale 的整张 SVG 按原分辨率栅格，
         放大后笔画发虚、看着像“缩放不对”。这里交给真实矢量重绘，宁可帧率低也不失真。
         单指拖动仍走合成层预览（纯平移，不会失真）。 */
      var pinching = !!(app.pinchState && app.activePointers && app.activePointers.size >= 2);
      var fastPinch = /[?&]zoompreview=1/.test(location.search);
      if (!committing && base && (!pinching || fastPinch)) {
        applyPreview(app.camera);
        return;
      }
      var r = origApply.apply(app, arguments);
      if (!committing && pinching && app.camera) {
        base = { x: app.camera.x, y: app.camera.y, w: app.camera.w, h: app.camera.h };
        resetPreview();
      }
      return r;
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
    vpCache = null;
    lastReal = performance.now();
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

  window.__niMoving = function () { return document.documentElement.classList.contains('ni-moving'); };
})();
