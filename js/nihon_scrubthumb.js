/* nihon_scrubthumb.js — 时间轴黑色竖标（playhead）跟随修复
 * 根因方向：#scrubber-motion 用 transform: translateX(%) 平移，且播放态带 transition + will-change，
 * 在移动端合成层里会出现"数值在变、画面不重绘"的冻结表象；同时若 _syncScrubberUi 中途抛错，
 * 竖标那一步永远执行不到，也会表现为"拖拽有效但标不动"。
 * 修复：
 *   1) 竖标不再走 motion 的 transform，改成 #scrubber-handle 的 left:px（布局位移，不会冻结）；
 *   2) 拖动时按手指位置立即写 left，不依赖 jumpToYear / rAF，app 内部同步抛错也照跟；
 *   3) 包一层 _syncScrubberUi，异常吞掉后仍强制落位；
 *   4) 时间轴放大后拖动，视口自动跟随竖标，避免竖标跑出可视窗口；
 *   5) 播放时把 0.22s 滑行过渡迁到 left 上，手动拖动强制无过渡。
 */
(function () {
  'use strict';

  var DOCK, TRACK, MOTION, HANDLE, VP;
  var gRect = null;   // 缓存轨道 rect，避免每次 pointermove 强制回流
  var dragging = false;

  function el(id) { return document.getElementById(id); }

  function cache() {
    DOCK = DOCK || el('scrubber-dock');
    TRACK = TRACK || el('scrubber-track');
    MOTION = MOTION || el('scrubber-motion');
    HANDLE = HANDLE || el('scrubber-handle');
    VP = VP || el('scrubber-viewport');
    return !!(TRACK && HANDLE);
  }

  function refreshRect() {
    if (!TRACK) return;
    var r = TRACK.getBoundingClientRect();
    gRect = { left: r.left, width: r.width };
  }

  function progressOf(app) {
    var p = 0;
    try { p = app._yearToProgress(app.year); } catch (e) { p = 0; }
    if (!isFinite(p)) p = 0;
    return Math.max(0, Math.min(1, p));
  }

  function killMotion() {
    if (!MOTION) return;
    if (MOTION.style.transform !== 'none') MOTION.style.transform = 'none';
    if (MOTION.style.willChange !== 'auto') MOTION.style.willChange = 'auto';
  }

  function placePx(px) {
    if (!HANDLE) return;
    var v = px.toFixed(1) + 'px';
    if (HANDLE.style.left !== v) HANDLE.style.left = v;
  }

  function syncFromYear(app) {
    if (!cache()) return;
    if (!gRect || !dragging) refreshRect();
    if (!gRect || !gRect.width) return;
    killMotion();
    placePx(progressOf(app) * gRect.width);
  }

  function syncFromX(clientX) {
    if (!cache()) return;
    if (!gRect) refreshRect();
    if (!gRect || !gRect.width) return;
    var p = Math.max(0, Math.min(1, (clientX - gRect.left) / gRect.width));
    killMotion();
    placePx(p * gRect.width);
  }

  // 放大态：拖动时让视口跟着竖标走，竖标不会滑出可视窗口（滑出去就会像"卡住"）
  function keepInView() {
    if (!VP || !HANDLE || !VP.classList.contains('is-zoomed')) return;
    var r = HANDLE.getBoundingClientRect();
    var v = VP.getBoundingClientRect();
    var pad = 26;
    var x = r.left + r.width / 2;
    var delta = 0;
    if (x < v.left + pad) delta = -(v.left + pad - x);
    else if (x > v.right - pad) delta = x - (v.right - pad);
    if (delta) {
      VP.scrollLeft += delta;
      refreshRect();
    }
  }

  function bindDrag() {
    if (!TRACK || TRACK.__stBound) return;
    TRACK.__stBound = true;

    TRACK.addEventListener('pointerdown', function (e) {
      dragging = true;
      refreshRect();
      if (DOCK) DOCK.classList.add('is-scrubbing');
      syncFromX(e.clientX);
    }, true);

    TRACK.addEventListener('pointermove', function (e) {
      syncFromX(e.clientX);
      keepInView();
    }, true);

    function done() {
      if (!dragging) return;
      dragging = false;
      if (DOCK) DOCK.classList.remove('is-scrubbing');
      setTimeout(function () { refreshRect(); }, 0);
    }
    TRACK.addEventListener('pointerup', done, true);
    TRACK.addEventListener('pointercancel', done, true);
    TRACK.addEventListener('lostpointercapture', done, true);
    window.addEventListener('pointerup', done, true);
    window.addEventListener('pointercancel', done, true);
  }

  function patch(app) {
    killMotion();
    var proto = Object.getPrototypeOf(app);
    if (proto && typeof proto._syncScrubberUi === 'function' && !proto.__stPatched) {
      var orig = proto._syncScrubberUi;
      proto._syncScrubberUi = function () {
        try { orig.apply(this, arguments); } catch (e) { /* 年号/气泡格式化异常不再连坐竖标 */ }
        syncFromYear(this);
      };
      proto.__stPatched = true;
    }
    // jumpToYear 内部（渲染/快照）一旦抛错，尾部同步会被整段跳过 —— 这里兜住并补一次落位
    if (proto && typeof proto.jumpToYear === 'function' && !proto.__stJumpPatched) {
      var oj = proto.jumpToYear;
      proto.jumpToYear = function () {
        try {
          return oj.apply(this, arguments);
        } catch (e) {
          if (window.console && console.warn) console.warn('[scrubthumb] jumpToYear failed', e);
          try { this._syncScrubberUi(); } catch (_) {}
        }
      };
      proto.__stJumpPatched = true;
    }
    if (!document.getElementById('st-css')) {
      var css = document.createElement('style');
      css.id = 'st-css';
      css.textContent =
        '#scrubber-motion{transform:none !important;transition:none !important;will-change:auto !important;}' +
        '#scrubber-handle{transition:none;will-change:auto;}' +
        '#scrubber-dock.is-autoplaying #scrubber-handle{transition:left .22s ease-out;}' +
        '#scrubber-dock.is-scrubbing #scrubber-handle{transition:none !important;}' +
        '#scrubber-dock.is-scrubbing #scrubber-motion{transition:none !important;will-change:auto !important;}';
      document.head.appendChild(css);
    }

    bindDrag();
    refreshRect();
    syncFromYear(app);

    window.addEventListener('resize', function () { setTimeout(function () { refreshRect(); syncFromYear(app); }, 60); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { refreshRect(); syncFromYear(app); }, 240); });
    if (VP) VP.addEventListener('scroll', function () { if (!dragging) refreshRect(); }, { passive: true });

    // 兜底：未拖动时每 700ms 校一次位，任何极端失同步都能自愈
    setInterval(function () {
      if (dragging) return;
      refreshRect();
      syncFromYear(app);
    }, 700);
  }

  function boot() {
    var app = window.atlasApp;
    if (app && app.projector && cache()) { patch(app); return; }
    setTimeout(boot, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
