/* 日本站 · 相机钳制：缩放下限、上限与中心点锁定
   同时保证"最远视野"与容器宽高比一致——否则 SVG 的 viewBox 比容器窄，
   preserveAspectRatio 默认 meet 会让内容只占中间，左右露出容器底色（伪空白）。
   最远时：宽 = 全列岛高 646 × 容器宽高比，高 = 646；横向多出来的范围由
   #ocean-bg（-2000…6000 的大矩形）与地形底图铺满，整屏都是海。 */
(function () {
  "use strict";
  if (window.__NIHON_ZOOMCLAMP__) return;
  window.__NIHON_ZOOMCLAMP__ = true;

  var BASE_H = 646;                      // 全列岛纵向高度（世界单位）
  var MIN_W = 760, MAX_W = 120;          // 兼容旧下限；实际上限由容器比例决定
  var CX = [300, 760], CY = [220, 470];

  function capW(app) {
    var s = app.svg, W = s && s.clientWidth, H = s && s.clientHeight;
    if (!(W > 0) || !(H > 0)) return MIN_W;
    return Math.max(160, BASE_H * (W / H));
  }

  function clamp(app) {
    var c = app.camera;
    if (!c) return false;
    var cap = capW(app);
    var aspect = cap / BASE_H;
    var w = Math.min(Math.max(c.w, MAX_W), cap);
    var h;
    if (c.h >= BASE_H - 26) { w = cap; h = BASE_H; }        // 全图态：铺满宽度
    else if (c.h >= 500) {                                    // 中远景（如挑战模式）：只横向补宽，不裁内容
      var need = c.h * aspect;
      if (need > w) w = need;
      h = c.h;
    }
    else h = w * ((c.h || BASE_H) / (c.w || 1));
    var cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    cx = Math.min(Math.max(cx, CX[0]), CX[1]);
    cy = Math.min(Math.max(cy, CY[0]), CY[1]);
    var nx = cx - w / 2, ny = cy - h / 2;
    if (Math.abs(nx - c.x) < 0.01 && Math.abs(ny - c.y) < 0.01 && Math.abs(w - c.w) < 0.01) return false;
    c.x = nx; c.y = ny; c.w = w; c.h = h;
    c.zoom = 1000 / w;
    return true;
  }

  function patch(app) {
    if (app.__zoomClampPatched) return;
    app.__zoomClampPatched = true;
    var orig = app._applyCamera;
    app._applyCamera = function () {
      var changed = clamp(app);
      var r = orig.apply(app, arguments);
      if (changed && typeof app._updateScaleBar === "function") {
        try { app._updateScaleBar(); } catch (e) {}
      }
      return r;
    };
    var reset = app.resetView || app.resetCamera;
    if (typeof reset === "function") {
      app.resetCamera = function () {
        var r = reset.apply(app, arguments);
        clamp(app);
        try { app._applyCamera(true); } catch (e) {}
        return r;
      };
    }
    window.addEventListener("resize", function () { try { clamp(app); app._applyCamera(true); } catch (e) {} });
    /* 初始视野即刻铺满（bootstrap 的首次 apply 早于本补丁挂载） */
    try { clamp(app); app._applyCamera(true); } catch (e) {}
  }

  var iv = setInterval(function () {
    if (window.atlasApp) { clearInterval(iv); patch(window.atlasApp); }
  }, 250);
})();
