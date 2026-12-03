/* 日本站 · 疆域标签避让 + 引线标注
   窄岛幅上 47 府县/诸势力标签必然挤团：先按屏幕中心距贪心保留，
   冲突的标签沿垂直方向就近挪位并用虚线引线连回原锚点；挪不开的才隐藏（悬停仍可读）。 */
(function () {
  "use strict";
  if (window.__NIHON_LABELCULL__) return;
  window.__NIHON_LABELCULL__ = true;

  var NS = "http://www.w3.org/2000/svg";
  var MIN_DIST = 38;      // px，中心点最小间距（密集帧见 denseDist）
  var DENSE_DIST = 44;    // 47 府县这类密集帧用更大的间距
  var lastSig = "";

  function sig(labels) {
    var s = labels.length + "|";
    for (var i = 0; i < labels.length; i += Math.max(1, Math.floor(labels.length / 6))) {
      s += (labels[i].getAttribute("data-x") || "") + "," + (labels[i].getAttribute("data-y") || "") + ";";
    }
    return s;
  }

  function ensureLeaderLayer(grp) {
    var lg = grp.querySelector("#grp-leaders");
    if (!lg) {
      lg = document.createElementNS(NS, "g");
      lg.id = "grp-leaders";
      grp.appendChild(lg);
    }
    while (lg.firstChild) lg.removeChild(lg.firstChild);
    return lg;
  }

  /* 把冲突标签竖直挪到最近空位，并画引线；成功返回 true */
  function shiftWithLeader(el, rect, kept, ctm, lg) {
    var baseT = el.getAttribute("data-base-t") || el.getAttribute("transform") || "";
    if (!el.getAttribute("data-base-t")) el.setAttribute("data-base-t", baseT);
    var mt = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\s*\)/.exec(baseT);
    if (!mt) return false;
    var ax = parseFloat(mt[1]), ay = parseFloat(mt[2]);
    var ms = /scale\(\s*([-\d.]+)\s*\)/.exec(baseT);
    var sc = ms ? ms[1] : "1";
    var ratio = ctm && ctm.d ? ctm.d : 1;
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var stepPx = rect.width / 2 + 10;   // 沿水平方向外移到海上，避免文字压在陆地上

    var maxStep = 3;
    for (var step = 1; step <= maxStep; step++) {
      for (var dir = 1; dir >= -1; dir -= 2) {   // 先向右（太平洋一侧），再向左（日本海一侧）
        var nx = cx + dir * step * stepPx;
        var free = true;
        for (var k = 0; k < kept.length; k++) {
          var dx = nx - kept[k][0], dy = cy - kept[k][1];
          if (dx * dx + dy * dy < MIN_DIST * MIN_DIST) { free = false; break; }
        }
        if (!free) continue;
        var dxSvg = (nx - cx) / ratio;
        el.setAttribute("transform", "translate(" + (ax + dxSvg) + "," + ay + ") scale(" + sc + ")");
        var line = document.createElementNS(NS, "line");
        line.setAttribute("x1", ax);
        line.setAttribute("y1", ay);
        line.setAttribute("x2", ax + dxSvg);
        line.setAttribute("y2", ay);
        line.setAttribute("class", "label-leader");
        lg.appendChild(line);
        return true;
      }
    }
    return false;
  }

  function cull() {
    var grp = document.getElementById("grp-polities");
    if (!grp) return;
    var labels = grp.querySelectorAll("text.polity-caption");
    if (!labels.length) return;
    var sg = sig(labels);
    if (sg === lastSig) return;        // 布局没变就不动
    lastSig = sg;

    var lg = ensureLeaderLayer(grp);
    var dense = grp.querySelectorAll("path.polity-shape").length >= 40;  // 47 府县这类密集帧才启用引线
    var md = dense ? DENSE_DIST : MIN_DIST;
    var svg = document.getElementById("atlas-svg");
    /* 47 府县帧在整岛视距下只留 15 个"地方代表"标签（其余 zoom 后全显），简体/日文写法都兼容 */
    var MEIJI_KEEP = ["北海道","青森","岩手","宮城","宫城","秋田","山形","新潟","新泻","長野","长野","石川","静岡","静冈","愛知","爱知","広島","广岛","岡山","冈山","福岡","福冈","熊本","鹿児島","鹿儿岛","東京","东京","大阪","京都","奈良"];
    var elite = labels.length >= 44 && labels.length <= 52 && !(svg && svg.classList.contains("is-zoomed-cities"));
    var ctm = svg && svg.getScreenCTM ? svg.getScreenCTM() : null;

    var kept = [];
    for (var i = 0; i < labels.length; i++) {
      var el = labels[i];
      var baseT = el.getAttribute("data-base-t");
      if (baseT) el.setAttribute("transform", baseT);
      el.style.visibility = "";
      el.classList.remove("is-label-culled");
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) { el.style.visibility = "hidden"; continue; }
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (elite) {
        var txt = (el.textContent || "").trim(), ok = true;   // ok=不在保留名单→隐藏
        for (var wi = 0; wi < MEIJI_KEEP.length; wi++) { if (txt.indexOf(MEIJI_KEEP[wi]) >= 0) { ok = false; break; } }
        if (ok) { el.style.visibility = "hidden"; el.classList.add("is-label-culled"); continue; }
      }
      var hit = false;
      for (var k = 0; k < kept.length; k++) {
        var dx = cx - kept[k][0], dy = cy - kept[k][1];
        if (dx * dx + dy * dy < md * md) { hit = true; break; }
      }
      if (hit) {
        if (dense && ctm && shiftWithLeader(el, r, kept, ctm, lg)) continue;
        el.style.visibility = "hidden";
        el.classList.add("is-label-culled");
      } else {
        kept.push([cx, cy]);
      }
    }
  }

  /* 悬停/点击时把被隐藏的标签临时显形，保证信息可达 */
  document.addEventListener("pointerover", function (ev) {
    var t = ev.target;
    if (t && t.classList && t.classList.contains("polity-caption") && t.classList.contains("is-label-culled")) {
      t.style.visibility = "visible";
    }
  }, true);

  function patch(app) {
    if (app.__labelCullPatched) return;
    app.__labelCullPatched = true;
    var orig = app._applyCamera;
    app._applyCamera = function () { lastSig = ""; return orig.apply(app, arguments); };
  }

  var iv = setInterval(function () {
    if (window.atlasApp) { clearInterval(iv); patch(window.atlasApp); }
  }, 250);
  setInterval(cull, 700);
  window.addEventListener("resize", function () { lastSig = ""; });
})();
