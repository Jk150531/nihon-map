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
  var MIN_W = 760, MAX_W = 100;          // 最近视野宽度：必须与 app.zoomBy 内部下限（100）一致，
                                         // 否则每滚一格"想放到 100 又被拉回 120"，锚点重算 → 画面位移
  var CX = [300, 760], CY = [220, 470];  // 最远态允许的中心范围（列岛中部）
  var WX = [-205.28, 819.88], WY = [0.04, 698.96]; // 世界已绘制范围（西界含中国东南地形贴片）

  function lerp(a, b, t) { return a + (b - a) * t; }

  function capW(app) {
    var s = app.svg, W = s && s.clientWidth, H = s && s.clientHeight;
    if (!(W > 0) || !(H > 0)) return MIN_W;
    return Math.max(160, BASE_H * (W / H));
  }

  /* 近景（w 小）时把中心范围放宽到"视野不出世界底图边界"，
     远景（w→cap）时收紧回列岛中部。旧实现固定 CX/CY，
     缩到最近看北海道/九州会被强行拽回本州，表现为"滚到最细时地图位移"。 */
  function centerLimits(w, h, cap) {
    var span = cap - MAX_W;
    var t = span > 1 ? Math.min(1, Math.max(0, (w - MAX_W) / span)) : 1;
    var midX = (WX[0] + WX[1]) / 2, midY = (WY[0] + WY[1]) / 2;
    /* 硬约束：视野不得越出世界底图（w/h 大于世界尺寸时锁死居中，防止全图态被滚轮拖出空白） */
    var wl = WX[0] + w / 2, wh = WX[1] - w / 2;
    var yl = WY[0] + h / 2, yh = WY[1] - h / 2;
    if (wl > wh) { wl = wh = midX; }
    if (yl > yh) { yl = yh = midY; }
    /* 审美约束：远景把中心收在列岛中部 */
    var al = lerp(wl, CX[0], t), ah = lerp(wh, CX[1], t);
    var bl = lerp(yl, CY[0], t), bh = lerp(yh, CY[1], t);
    return {
      loX: Math.max(wl, al), hiX: Math.min(wh, ah),
      loY: Math.max(yl, bl), hiY: Math.min(yh, bh)
    };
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
    else h = w / aspect;                                      // 近景：锁容器比例，避免 h 漂移
    var cx = c.x + c.w / 2, cy = c.y + c.h / 2;
    var lim = centerLimits(w, h, cap);
    cx = Math.min(Math.max(cx, lim.loX), lim.hiX);
    cy = Math.min(Math.max(cy, lim.loY), lim.hiY);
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
