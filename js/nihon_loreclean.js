/* 日本站 · 断掉主站中国史事库（lore_detail.js 5MB）的懒加载，
   让搜索索引只含日本断代/事件/国府/俳句，不出现中国人物与史事条目。 */
(function () {
  "use strict";
  if (window.__NIHON_LORECLEAN__) return;
  window.__NIHON_LORECLEAN__ = true;

  window.ATLAS_LORE_DATA = window.ATLAS_LORE_DATA || {};

  var iv = setInterval(function () {
    var app = window.atlasApp;
    if (!app) return;
    clearInterval(iv);
    try {
      app._ensureLoreDetail = function () { return Promise.resolve({}); };
      app._isLoreDetailLoaded = function () { return false; };
      app._ensureLoreShards = function () { return Promise.resolve(); };
      app._loreDetailLoaded = true;
      app.searchIndex = null;
      app._sampleQueriesCache = null;
      app._loreDetailPromise = null;
    } catch (e) {}
  }, 200);
})();

/* night-ja18 · 空图层开关隐藏：日本分支 CORRIDOR_DATA 为空（未收日本街道/关所数据），
   把「山川关隘」勾选片隐藏并取消勾选，避免留一个点了没反应的开关。 */
(function () {
  "use strict";
  function hideEmptyCorridors() {
    try {
      var cd = window.CORRIDOR_DATA;
      if (!(Array.isArray(cd) && cd.length === 0)) return false;
      var inp = document.getElementById("chk-corridors");
      if (!inp) return false;
      var chip = (inp.closest && inp.closest(".layer-chip")) || inp.parentNode;
      if (!chip) return false;
      if (inp.checked) {
        inp.checked = false;
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      }
      chip.style.display = "none";
      chip.setAttribute("aria-hidden", "true");
      chip.setAttribute("data-empty-layer", "1");
      return true;
    } catch (e) { return false; }
  }
  function retry() { if (!hideEmptyCorridors()) setTimeout(hideEmptyCorridors, 1200); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", retry);
  else retry();
  setTimeout(retry, 1500);
})();

/* night-ja19 · 移动端纵向留白收掉
   竖屏下地图按宽度适配，画幅比视口"宽"，上下各留 ~130px 空带。
   做法：只要相机画幅比视口的"宽高比"更宽（即纵向留白），就按视口比例收窄相机（纵向顶满）。
   约束：仅 <=900px 宽；放大倍数封顶 1.8x；用户自己拖/缩过就不接管；桌面端一律不动。 */
(function () {
  "use strict";
  if (window.__NIHON_MFILL__) return;
  window.__NIHON_MFILL__ = true;

  var CAP = 1.8;          // 最大放大倍数，防窄屏裁掉两侧太多
  var MAXW = 900;         // 仅移动端
  var TOL = 0.04;         // 画幅比容差
  var userMoved = false;
  var busy = false;

  function apply() {
    if (busy) return;
    try {
      var app = window.atlasApp;
      if (!app || !app.camera) return;
      var st = document.getElementById("svg-stage-wrap");
      if (!st || !st.clientWidth || !st.clientHeight) return;
      var W = st.clientWidth, H = st.clientHeight;
      if (W > MAXW || !H) return;
      if (userMoved) return;

      var c = app.camera;
      if (!(c.w > 0 && c.h > 0)) return;

      var ar = W / H;
      var camAr = c.w / c.h;
      if (camAr <= ar + TOL) return;          // 没有纵向留白（或已收掉）
      if (camAr / ar > CAP) return;           // 需要裁掉的太多，宁可不收

      var nw = c.h * ar;
      var cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      busy = true;
      app.camera = { x: cx - nw / 2, y: cy - c.h / 2, w: nw, h: c.h, zoom: c.zoom };
      if (typeof app._applyCamera === "function") app._applyCamera(true);
      setTimeout(function () { busy = false; }, 300);
    } catch (e) { busy = false; }
  }

  function boot() {
    apply();
    setTimeout(apply, 1000);
    setTimeout(apply, 2200);

    var st = document.getElementById("svg-stage-wrap");
    if (st) {
      ["pointerdown", "wheel", "touchmove"].forEach(function (ev) {
        st.addEventListener(ev, function () { userMoved = true; }, { passive: true, capture: true });
      });
    }
    window.addEventListener("resize", function () { setTimeout(apply, 300); }, { passive: true });
    window.addEventListener("orientationchange", function () { userMoved = false; setTimeout(apply, 600); }, { passive: true });

    var app = window.atlasApp;
    if (app && typeof app.resetCamera === "function" && !app.__mfillReset) {
      var origR = app.resetCamera.bind(app);
      app.resetCamera = function () {
        userMoved = false;
        var r = origR.apply(null, arguments);
        return r;
      };
      app.__mfillReset = true;
    }
    // 轻量看门狗：只在"画幅比视口更宽"时才介入，已是顶满就是空转
    setInterval(apply, 900);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
