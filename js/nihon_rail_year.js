/* 日本站 · 铁路站的年份门槛（v219 / ry1）
   内核 n29 的 drawRail() 只给「线路」加了年份闸（y<line.y 就不画），
   「车站」那 11 个圆点是每帧无条件画满的：1600、1868 年这类前近代帧里，
   地图上会浮着东京、横滨、大阪、神戸……11 颗无主的铁路圆点，
   既没有线连着，又压在城池标记上抢点击（实测 1600 年大坂城那颗 cap-ring
   被 circle.railway-station 盖住，点下去落不到城池上）。
   这里补一道站点闸：只有当某条**已开通**线路的折线端点/途经点与站点重合时，
   该站才显示；该帧一条线都没有时，整层按「空」处理（勾选框置灰、图层收起）。
   做法纯几何：直接解析内核写出的 path d（只有 M/L），不做 getPointAtLength 采样，
   11 站 × ≤10 线、每线 ≤8 点，一帧开销在 0.1ms 量级；只在年份重绘后跑一次。 */
(function () {
  "use strict";
  if (window.__NIHON_RAIL_YEAR__) return;
  window.__NIHON_RAIL_YEAR__ = true;

  var TOL = 3.0;      /* 屏幕单位（px）内的重合容差 */
  var grp = null, chk = null, raf = 0, lastSig = "";

  function numList(d) {
    var out = [], re = /-?\d+(?:\.\d+)?/g, m;
    while ((m = re.exec(d))) out.push(parseFloat(m[0]));
    var pts = [];
    for (var i = 0; i + 1 < out.length; i += 2) pts.push([out[i], out[i + 1]]);
    return pts;
  }

  function segDist(px, py, ax, ay, bx, by) {
    var vx = bx - ax, vy = by - ay;
    var wx = px - ax, wy = py - ay;
    var len2 = vx * vx + vy * vy;
    var t = len2 > 0 ? (wx * vx + wy * vy) / len2 : 0;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    var dx = ax + t * vx - px, dy = ay + t * vy - py;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function nearPolyline(px, py, pts) {
    if (!pts.length) return false;
    if (pts.length === 1) {
      var dx = pts[0][0] - px, dy = pts[0][1] - py;
      return Math.sqrt(dx * dx + dy * dy) <= TOL;
    }
    for (var i = 1; i < pts.length; i++) {
      if (segDist(px, py, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) <= TOL) return true;
    }
    return false;
  }

  function layerRow() {
    if (!chk) return null;
    return chk.closest(".layer-row") || chk.parentElement;
  }

  function apply() {
    raf = 0;
    if (!grp) grp = document.getElementById("grp-railway");
    if (!chk) chk = document.getElementById("chk-railway");
    if (!grp) return;

    var lines = grp.querySelectorAll("path.railway-line");
    var stations = grp.querySelectorAll("circle.railway-station");
    if (!stations.length && !lines.length) return;

    var sig = grp.getAttribute("data-rail-year") + "|" + lines.length + "|" + stations.length;
    if (sig === lastSig) return;
    lastSig = sig;

    var polys = [], open = 0;
    for (var i = 0; i < lines.length; i++) {
      var d = lines[i].getAttribute("d") || "";
      var pts = numList(d);
      if (pts.length) { polys.push(pts); open++; }
    }

    var shown = 0;
    for (var k = 0; k < stations.length; k++) {
      var c = stations[k];
      var cx = parseFloat(c.getAttribute("cx")) || 0;
      var cy = parseFloat(c.getAttribute("cy")) || 0;
      var ok = false;
      for (var p = 0; p < polys.length && !ok; p++) ok = nearPolyline(cx, cy, polys[p]);
      if (ok) {
        if (c.style.display === "none") c.style.display = "";
        shown++;
      } else if (c.style.display !== "none") {
        c.style.display = "none";
      }
    }

    var row = layerRow();
    if (!open) {
      /* 前近代帧：无线也无站，整层收起、勾选框置灰，别让人以为「开着却什么都没有」 */
      if (!grp.classList.contains("is-hidden")) grp.classList.add("is-hidden");
      if (row && !row.classList.contains("is-empty")) row.classList.add("is-empty");
      var cnt0 = document.getElementById("txt-railway-count");
      if (cnt0 && cnt0.textContent) cnt0.textContent = "";
    } else {
      if (row) row.classList.remove("is-empty");
    }
  }

  function kick() {
    if (raf) return;
    raf = window.requestAnimationFrame ? window.requestAnimationFrame(apply) : setTimeout(apply, 16);
  }

  function watch() {
    if (!grp) grp = document.getElementById("grp-railway");
    if (!grp) return false;
    if (grp.__niRailWatch) return true;
    grp.__niRailWatch = true;
    new MutationObserver(kick).observe(grp, { childList: true });
    /* 内核每次重绘都会改 data-rail-year；单独盯这个属性，避免自己改 class 触发回环 */
    new MutationObserver(kick).observe(grp, { attributes: true, attributeFilter: ["data-rail-year"] });
    kick();
    return true;
  }

  var n = 0;
  var iv = setInterval(function () {
    n++;
    var ok = watch();
    if (ok) {
      kick();
      clearInterval(iv);
    } else if (n > 60) {
      clearInterval(iv);
    }
  }, 250);

  /* 年份切换（拖时间轴 / 键盘 / 播放）后内核会重建整组，observer 已覆盖；
     这里再补一次跳转收尾，防止 rebuild 在同一帧里被 rAF 合并掉 */
  if (window.atlasApp && typeof window.atlasApp.jumpToYear === "function" && !window.atlasApp.__niRailHook) {
    window.atlasApp.__niRailHook = true;
    var orig = window.atlasApp.jumpToYear.bind(window.atlasApp);
    window.atlasApp.jumpToYear = function () {
      var r = orig.apply(null, arguments);
      setTimeout(kick, 0);
      return r;
    };
  }
  window.__NI_RAIL_YEAR__ = { apply: apply, kick: kick };
})();
