/* 日本站 · 疆域 + 国府标签避让
   窄岛幅上 85 国 / 47 府县标签必然挤团：
   1) 先按屏幕中心距贪心保留国名（polity-caption），冲突者水平/垂直就近挪位并画虚线引线；
   2) 再对国府名（grp-settlements 的 text）做同一套距离判定，挤不下就隐藏（悬停仍显形）；
   3) 47 府县帧在整岛视距只留 15 个地方代表县名，缩放后全显。 */
(function () {
  "use strict";
  if (window.__NIHON_LABELCULL__) return;
  window.__NIHON_LABELCULL__ = true;

  var NS = "http://www.w3.org/2000/svg";
  var MIN_DIST = 38;
  var DENSE_DIST = 44;
  var lastSig = "";

  var MEIJI_KEEP = ["北海道","青森","岩手","宮城","宫城","秋田","山形","新潟","新泻","長野","长野","石川","静岡","静冈","愛知","爱知","広島","广岛","岡山","冈山","福岡","福冈","熊本","鹿児島","鹿儿岛","東京","东京","大阪","京都"];

  /* 指纹必须同时含数据坐标与实屏位置：镜头过渡结束后标签实际位置变了，
     只按 data-x 判断会漏重算，留着过渡中途算出来的错误避让结果。 */
  function sig(labels, sets) {
    var s = labels.length + "|" + sets.length + "|";
    var step = Math.max(1, Math.floor(labels.length / 6));
    for (var i = 0; i < labels.length; i += step) {
      var r = labels[i].getBoundingClientRect();
      s += (labels[i].getAttribute("data-x") || "") + "," + (labels[i].getAttribute("data-y") || "") +
           "," + Math.round(r.left) + "," + Math.round(r.top) + ";";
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

  /* 冲突标签就近平移：先水平外移（海上），再上下错位；成功返回 true */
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
    var stepX = rect.width / 2 + 6;
    var stepY = rect.height + 5;

    var moves = [[1,0],[2,0],[3,0],[-1,0],[-2,0],[-3,0],[0,-1],[0,1],[0,-2],[0,2],[1,-1],[-1,-1],[2,-1],[-2,-1],[1,1],[-1,1]];
    for (var m = 0; m < moves.length; m++) {
      var nx = cx + moves[m][0] * stepX;
      var ny = cy + moves[m][1] * stepY;
      var free = true;
      for (var k = 0; k < kept.length; k++) {
        var dx0 = nx - kept[k][0], dy0 = ny - kept[k][1];
        if (dx0 * dx0 + dy0 * dy0 < MIN_DIST * MIN_DIST) { free = false; break; }
      }
      if (!free) continue;
      var dxSvg = (nx - cx) / ratio, dySvg = (ny - cy) / ratio;
      el.setAttribute("transform", "translate(" + (ax + dxSvg) + "," + (ay + dySvg) + ") scale(" + sc + ")");
      var line = document.createElementNS(NS, "line");
      line.setAttribute("x1", ax); line.setAttribute("y1", ay);
      line.setAttribute("x2", ax + dxSvg); line.setAttribute("y2", ay + dySvg);
      line.setAttribute("class", "label-leader");
      lg.appendChild(line);
      kept.push([nx, ny]);
      return true;
    }
    return false;
  }

  function hide(el) {
    el.style.visibility = "hidden";
    el.classList.add("is-label-culled");
  }

  function cull() {
    var grp = document.getElementById("grp-polities");
    if (!grp) return;
    var labels = grp.querySelectorAll("text.polity-caption");
    var sets = [];
    var rawSets = document.querySelectorAll("#grp-settlements text");
    for (var si = 0; si < rawSets.length; si++) {
      if (!rawSets[si].classList.contains("cap-hint-text")) sets.push(rawSets[si]);
    }
    if (!labels.length && !sets.length) return;
    /* 指纹须含语言：切 zh/en/ja 后标签宽度变化，必须重算避让 */
    var sg = (document.documentElement.lang || "") + "|" + sig(labels, sets);
    if (sg === lastSig) return;
    lastSig = sg;

    var svg = document.getElementById("atlas-svg");
    var zoomed = !!(svg && svg.classList.contains("is-zoomed-cities"));
    var lg = ensureLeaderLayer(grp);
    /* 日本站禁用「平移+引线」：镜头过渡中字号会重排，平移基准与实际排版打架，
       结果是把标签挪回旧位置、压得更乱。一律「冲突即隐藏，hover 再显形」。 */
    var dense = false;
    /* 明治 47 县帧（44–52 个）走白名单；幕藩大图（18–40 个）加大留白 */
    var elite = labels.length >= 44 && labels.length <= 52 && !zoomed;
    var midBand = labels.length >= 18 && labels.length <= 40 && !zoomed;
    /* 英文罗马字标签更宽，需要更大间距；日文汉字更紧凑可略收 */
    var _lg = document.documentElement.lang || "";
    /* 英文罗马字更宽：国府与国名的判交水平/垂直留白加倍，避免相邻词粘连 */
    var spX = _lg === "en" ? 7 : 3, spY = _lg === "en" ? 4 : 2;
    /* 政治势力版：polity 数量少、标签大，国府判交留白加倍 */
    if (labels.length <= 30) { spX = _lg === "en" ? 9 : 6; spY = _lg === "en" ? 6 : 4; }
    var pad = elite ? 6 : (midBand ? 9 : (labels.length <= 30 ? (_lg === "en" ? 20 : 13) : 4));
    var ctm = svg && svg.getScreenCTM ? svg.getScreenCTM() : null;

    var kept = [];

    /* 固定浮层（图例卡 / 阶段卡 / 事件栏 / 顶栏 / 时间轴）是实心遮挡物：
       标签落到它们下面就是「图压字」，直接隐去，交互时再 hover 出来。 */
    var OBS = ["#map-key", "#phase-lower", "#chronicle-pane", "#nav-bar", "#timeline-bar", "#timeline-strip", "#year-stepper", "#map-controls", "#scale-bar-box", "#search-box"];
    var obs = [];
    for (var oi = 0; oi < OBS.length; oi++) {
      var oe = document.querySelector(OBS[oi]);
      if (!oe) continue;
      var ocs = getComputedStyle(oe);
      if (ocs.display === "none" || ocs.visibility === "hidden" || parseFloat(ocs.opacity) < 0.5) continue;
      var orr = oe.getBoundingClientRect();
      if (orr.width > 8 && orr.height > 8 && orr.bottom > 0 && orr.top < window.innerHeight) {
        obs.push([orr.left, orr.top, orr.right, orr.bottom]);
      }
    }
    function inObstacle(r) {
      for (var k = 0; k < obs.length; k++) {
        var o = obs[k];
        if (r.right > o[0] + 2 && r.left < o[2] - 2 && r.bottom > o[1] + 2 && r.top < o[3] - 2) return true;
      }
      return false;
    }

    /* 人物轨迹编号（① ② …）、人物钉与里程碑点是当前视图主角：
       先占位，藩名 / 国府必须绕开，不许压上去。 */
    var PRI = ["#grp-journey text", "#grp-person-pins text", "#grp-milestones text"];
    for (var pi = 0; pi < PRI.length; pi++) {
      var pn = document.querySelectorAll(PRI[pi]);
      for (var pj = 0; pj < pn.length; pj++) {
        var pe = pn[pj], pcs = getComputedStyle(pe);
        if (pcs.visibility === "hidden" || pcs.display === "none" || parseFloat(pcs.opacity) < 0.3) continue;
        var pr = pe.getBoundingClientRect();
        if (pr.width > 2 && pr.height > 2) {
          kept.push([pr.left + pr.width / 2, pr.top + pr.height / 2, pr.width, pr.height]);
        }
      }
    }

    /* 复位并预取实屏矩形，再按「离画面中心近者优先」排序：
       边缘小藩先让位，中间的国名/大藩留下 —— 避免 DOM 顺序决定谁被藏。 */
    var items = [], i0, e0, r0;
    for (i0 = 0; i0 < labels.length; i0++) {
      e0 = labels[i0];
      e0.style.visibility = "";
      e0.classList.remove("is-label-culled");
      r0 = e0.getBoundingClientRect();
      if (!r0.width || !r0.height) { hide(e0); continue; }
      items.push([e0, r0]);
    }
    var vcx = window.innerWidth / 2, vcy = window.innerHeight / 2;
    items.sort(function (a, b) {
      var ax2 = a[1].left + a[1].width / 2 - vcx, ay2 = a[1].top + a[1].height / 2 - vcy;
      var bx2 = b[1].left + b[1].width / 2 - vcx, by2 = b[1].top + b[1].height / 2 - vcy;
      return (ax2 * ax2 + ay2 * ay2) - (bx2 * bx2 + by2 * by2);
    });

    for (var i = 0; i < items.length; i++) {
      var el = items[i][0], r = items[i][1];
      if (inObstacle(r)) { hide(el); continue; }
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (elite) {
        var txt = (el.textContent || "").trim(), miss = true;
        for (var wi = 0; wi < MEIJI_KEEP.length; wi++) { if (txt.indexOf(MEIJI_KEEP[wi]) >= 0) { miss = false; break; } }
        if (miss) { hide(el); continue; }
      }
      var hit = false;
      for (var k = 0; k < kept.length; k++) {
        var kk = kept[k];
        var sepX = Math.abs(cx - kk[0]) < ((r.width + kk[2]) / 2 + pad);
        var sepY = Math.abs(cy - kk[1]) < ((r.height + kk[3]) / 2 + pad);
        if (sepX && sepY) { hit = true; break; }
      }
      if (hit) {
        if (dense && ctm && !zoomed && shiftWithLeader(el, r, kept, ctm, lg)) continue;
        hide(el);
      } else kept.push([cx, cy, r.width, r.height]);
    }

    /* 国府 / 港：整岛视距下只留不与国名冲突的，其余隐藏（zoom 后全显） */
    for (var j = 0; j < sets.length; j++) {
      var st = sets[j];
      st.style.visibility = "";
      st.classList.remove("is-label-culled");
      if (zoomed) continue;
      var sr = st.getBoundingClientRect();
      if (!sr.width || !sr.height) { hide(st); continue; }
      if (inObstacle(sr)) { hide(st); continue; }
      var sx = sr.left + sr.width / 2, sy = sr.top + sr.height / 2;
      var hit2 = false;
      for (var q = 0; q < kept.length; q++) {
        var qq = kept[q];
        var oX = Math.abs(sx - qq[0]) < ((sr.width + qq[2]) / 2 + spX);
        var oY = Math.abs(sy - qq[1]) < ((sr.height + qq[3]) / 2 + spY);
        if (oX && oY) { hit2 = true; break; }
      }
      if (hit2 || labels.length <= 30) hide(st);
      else kept.push([sx, sy, sr.width, sr.height]);
    }
  }

  document.addEventListener("pointerover", function (ev) {
    var t = ev.target;
    if (t && t.classList && t.classList.contains("is-label-culled")) t.style.visibility = "visible";
  }, true);
  document.addEventListener("pointerout", function (ev) {
    var t = ev.target;
    if (t && t.classList && t.classList.contains("is-label-culled") && ev.relatedTarget !== t) {
      setTimeout(function () { if (t.classList.contains("is-label-culled")) t.style.visibility = "hidden"; }, 120);
    }
  }, true);

  function patch(app) {
    if (app.__labelCullPatched) return;
    app.__labelCullPatched = true;
    var orig = app._applyCamera;
    app._applyCamera = function () {
      lastSig = "";
      var ret = orig.apply(app, arguments);
      /* 镜头是 CSS 过渡，700ms 轮询会抓到中间态；过渡结束后必须再算一次 */
      setTimeout(function () { lastSig = ""; cull(); }, 620);
      return ret;
    };
    /* 字号/标签等比缩放发生在镜头之后，重排完必须重算，否则用旧 rect 判交 */
    var origTy = app._rescaleSvgTypography;
    if (typeof origTy === "function") {
      app._rescaleSvgTypography = function () {
        var r2 = origTy.apply(app, arguments);
        lastSig = "";
        setTimeout(cull, 90);
        return r2;
      };
    }
  }

  var iv = setInterval(function () {
    if (window.atlasApp) { clearInterval(iv); patch(window.atlasApp); }
  }, 250);
  window.__NIHON_LABELCULL_RESET__ = function(){ lastSig = ""; };
  setInterval(cull, 700);
  window.addEventListener("resize", function () { lastSig = ""; });
})();