/* 日本站 · 相机钳制：缩放下限 780、上限 96，中心点锁在列岛范围，避免缩成小方块四周露白 */
(function () {
  "use strict";
  if (window.__NIHON_ZOOMCLAMP__) return;
  window.__NIHON_ZOOMCLAMP__ = true;

  var MIN_W = 760, MAX_W = 120;      // w 越大越远：760 是“全列岛铺满”，300 是近景
  var CX = [300, 700], CY = [220, 470];   // 视野中心允许的落点（投影单位）

  function clamp(app) {
    var c = app.camera;
    if (!c) return false;
    var w = Math.min(Math.max(c.w, MAX_W), MIN_W);
    var ratio = (c.h || 646) / (c.w || 1);
    var h = w * ratio;
    var cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    cx = Math.min(Math.max(cx, CX[0]), CX[1]);
    cy = Math.min(Math.max(cy, CY[0]), CY[1]);
    var nx = cx - w / 2, ny = cy - h / 2;
    if (Math.abs(nx - c.x) < 0.01 && Math.abs(ny - c.y) < 0.01 && Math.abs(w - c.w) < 0.01) return false;
    c.x = nx; c.y = ny; c.w = w; c.h = h;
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
    /* 复位视图也走同一套 */
    var reset = app.resetView;
    if (typeof reset === "function") {
      app.resetView = function () {
        var r = reset.apply(app, arguments);
        clamp(app);
        return r;
      };
    }
  }

  var iv = setInterval(function () {
    if (window.atlasApp) { clearInterval(iv); patch(window.atlasApp); }
  }, 250);
})();
