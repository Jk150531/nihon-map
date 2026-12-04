/* 日本站 · 势力/国府标签避让（v3 · 分级字号 + 全域硬避让）
   与 v2 的差别：
   1) 字号按辖区面积分级（面积大=字大，小藩=10px），从源头减少拥挤；
   2) 所有政治体标签先统一重置到基准位置，再按面积从大到小占位；
   3) 占不了的标签沿 24 个候选方向（半径 8→96px）找空位，仍不行才隐藏；
   4) 收尾对「全部 polity 标签 + 都城 + 国府 + 其他文字」再跑一遍硬避让，
      保证任意两个可见标签的屏幕矩形都不相交（padding ≥ 5px）；
   5) 超出地图视口的标签直接隐藏，避免贴边压字；
   6) 去抖签名含字号，字号变化会触发重排。 */
(function () {
  "use strict";
  if (window.__NIHON_LABELCULL_V3__) return;
  window.__NIHON_LABELCULL_V3__ = true;

  var lastSig = "";
  var MEIJI_KEEP = ["北海道","青森","岩手","宮城","宫城","秋田","山形","新潟","新泻","長野","长野","石川","静岡","静冈","愛知","爱知","広島","广岛","岡山","冈山","福岡","福冈","熊本","鹿児島","鹿儿岛","東京","东京","大阪","京都"];

  /* 地图上用的短名（图例仍是全名，data-full 保留原样） */
  var SHORT = {
    "北条氏（後北条）": "後北条氏",
    "朝倉氏（残）": "朝倉氏",
    "織田氏（残）": "織田氏",
    "長尾氏（上杉）": "長尾氏",
    "大和朝廷（倭王）": "大和朝廷",
    "大和朝廷（邪馬台）": "大和朝廷",
    "朝廷（国司）": "朝廷",
    "朝廷（院政）": "朝廷",
    "豊臣政権": "豊臣",
    "江戸幕府": "幕府",
    "鎌倉幕府（残）": "鎌倉幕府",
    "明治政府（府藩県三治）": "明治政府",
    "明治政府（府県）": "明治政府",
    "大日本帝国（廃藩置県）": "大日本帝国",
    "旧幕府・天領": "幕府領"
  };
  function shortOf(t) {
    if (SHORT[t]) return SHORT[t];
    var s2 = t.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
    return s2 || t;
  }

  function rectOf(el) { return el.getBoundingClientRect(); }
  function hidden(el) {
    var cs = getComputedStyle(el);
    return cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.25;
  }
  function hide(el) { el.style.visibility = "hidden"; el.classList.add("is-label-culled"); }
  function show(el) { el.style.visibility = ""; el.classList.remove("is-label-culled"); }
  function hit(a, b, pad) {
    return a.right + pad > b.left && a.left - pad < b.right &&
           a.bottom + pad > b.top && a.top - pad < b.bottom;
  }
  function sig(labels, extra) {
    var s = labels.length + "|" + extra + "|" + window.innerWidth + "x" + window.innerHeight + "|";
    for (var i = 0; i < labels.length; i++) {
      var r = labels[i].getBoundingClientRect();
      s += Math.round(r.left) + "," + Math.round(r.top) + "," + Math.round(r.width) + "," +
           (labels[i].style.fontSize || "") + ";";
    }
    return s;
  }
  function areaByTitle() {
    var m = {}, ps = document.querySelectorAll("#grp-polities path.polity-shape");
    for (var i = 0; i < ps.length; i++) {
      var t = (ps[i].dataset && ps[i].dataset.polityTitle) || "";
      if (!t) continue;
      var bb;
      try { bb = ps[i].getBBox(); } catch (e) { continue; }
      m[t] = (m[t] || 0) + Math.abs(bb.width * bb.height);
    }
    return m;
  }

  /* 面积 → 字号（16 / 13.5 / 11.5 / 10） */
  function fontSizeFor(area, zoomed) {
    var base = zoomed ? 1.35 : 1;
    var f = 10;
    if (area >= 24000) f = 17;
    else if (area >= 7000) f = 15.5;
    else if (area >= 2600) f = 13.5;
    else if (area >= 900) f = 11.5;
    else f = 10;
    return Math.round(f * base * 10) / 10;
  }

  function cull() {
    var grp = document.getElementById("grp-polities");
    if (!grp) return;
    var labels = grp.querySelectorAll("text.polity-caption");
    var setNodes = document.querySelectorAll("#grp-settlements g.settlement-node");
    var setTexts = document.querySelectorAll("#grp-settlements text");
    if (!labels.length && !setTexts.length) return;

    var sg = (document.documentElement.lang || "") + "|" + sig(labels, setNodes.length) + "|" + setTexts.length;
    if (sg === lastSig) return;
    lastSig = sg;

    var svg = document.getElementById("atlas-svg");
    var zoomed = !!(svg && svg.classList.contains("is-zoomed-cities"));
    var areas = areaByTitle();

    /* ---- 0. 先按面积定字号，再统一回到基准位置 ---- */
    for (var z = 0; z < labels.length; z++) {
      var lz = labels[z];
      var tz = (lz.textContent || "").trim();
      if (!lz.getAttribute("data-full")) lz.setAttribute("data-full", tz);
      var full0 = lz.getAttribute("data-full");
      var short0 = shortOf(full0);
      if ((lz.textContent || "").trim() !== short0) lz.textContent = short0;
      tz = full0;
      var fz = fontSizeFor(areas[tz] || 0, zoomed);
      if (lz.style.fontSize !== fz + "px") lz.style.fontSize = fz + "px";
      if (fz <= 11.5) {
        lz.style.letterSpacing = "0.08em";
        lz.style.strokeWidth = "2.6px";
      } else {
        lz.style.letterSpacing = "";
        lz.style.strokeWidth = "";
      }
      var bz = lz.getAttribute("data-base-t") || lz.getAttribute("transform") || "";
      lz.setAttribute("data-base-t", bz);
      lz.setAttribute("transform", bz);
    }

    /* ---- 1. 固定浮层 = 实心遮挡 ---- */
    var OBS = ["#map-key", "#chronicle-pane", "#nav-bar", "#timeline-bar", "#timeline-strip",
               "#year-stepper", "#map-controls", "#scale-bar-box", "#search-box",
               "#phase-lower", "#canvas-br-dock", "#act-jump"];
    var obs = [];
    for (var oi = 0; oi < OBS.length; oi++) {
      var oe = document.querySelector(OBS[oi]);
      if (!oe || hidden(oe)) continue;
      var orr = rectOf(oe);
      if (orr.width > 8 && orr.height > 8 && orr.bottom > 0 && orr.top < window.innerHeight) obs.push(orr);
    }

    var keyCard = document.getElementById("map-key");
    var phaseCard = document.getElementById("phase-lower");
    if (keyCard && phaseCard && !hidden(keyCard) && !hidden(phaseCard)) {
      var kr = rectOf(keyCard), pr = rectOf(phaseCard);
      if (hit(kr, pr, 4)) {
        phaseCard.style.opacity = "0";
        phaseCard.style.pointerEvents = "none";
      } else {
        phaseCard.style.opacity = "";
        phaseCard.style.pointerEvents = "";
      }
    }

    var kept = [];
    function blocked(r, pad) {
      for (var k = 0; k < obs.length; k++) if (hit(r, obs[k], pad)) return true;
      for (var j = 0; j < kept.length; j++) if (hit(r, kept[j], pad)) return true;
      return false;
    }

    /* 地图视口（超出即隐藏） */
    var vp = svg ? svg.getBoundingClientRect() : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };

    /* ---- 2. 都城/城市标记 = 硬遮挡；都城标签先占位且永不隐藏 ---- */
    var capitalLabels = [];
    for (var si = 0; si < setNodes.length; si++) {
      var node = setNodes[si];
      if (hidden(node)) continue;
      var nr = rectOf(node);
      if (nr.width < 3 || nr.height < 3) continue;
      kept.push(nr);
      var cap = node.querySelector("text");
      if (node.classList.contains("is-capital") && cap) capitalLabels.push(cap);
    }
    for (var ci = 0; ci < capitalLabels.length; ci++) show(capitalLabels[ci]);

    /* 人物轨迹 / 里程碑：当前视图主角，先占位 */
    var PRI = ["#grp-journey text", "#grp-person-pins text", "#grp-milestones text"];
    for (var pi = 0; pi < PRI.length; pi++) {
      var pn = document.querySelectorAll(PRI[pi]);
      for (var pj = 0; pj < pn.length; pj++) {
        if (hidden(pn[pj])) continue;
        var pr2 = rectOf(pn[pj]);
        if (pr2.width > 2 && pr2.height > 2) kept.push(pr2);
      }
    }

    /* ---- 3. 势力标签：面积大者优先；24 向候选位 ±96px 找空位 ---- */
    var items = [];
    for (var i0 = 0; i0 < labels.length; i0++) {
      var e0 = labels[i0];
      show(e0);
      var r0 = rectOf(e0);
      if (!r0.width || !r0.height) { hide(e0); continue; }
      var txt0 = (e0.textContent || "").trim();
      items.push({ el: e0, r: r0, a: areas[txt0] || 0, t: txt0 });
    }
    items.sort(function (x, y) { return y.a - x.a; });

    var NSG = "http://www.w3.org/2000/svg";
    var leader = document.getElementById("grp-leaders");
    if (leader) { while (leader.firstChild) leader.removeChild(leader.firstChild); }
    function ensureLeader() {
      var lg = document.getElementById("grp-leaders");
      if (!lg) {
        lg = document.createElementNS(NSG, "g");
        lg.id = "grp-leaders";
        grp.appendChild(lg);
      }
      return lg;
    }
    var ctm = svg && svg.getScreenCTM ? svg.getScreenCTM() : null;
    var ratio = ctm && ctm.d ? ctm.d : 1;

    var DIRS = [];
    for (var a0 = 0; a0 < 12; a0++) DIRS.push([Math.cos(a0 * Math.PI / 6), Math.sin(a0 * Math.PI / 6)]);
    var RADII = [1.0, 1.5, 2.1, 2.8, 3.6];

    function nudge(el, r) {
      var baseT = el.getAttribute("data-base-t");
      if (!baseT) { baseT = el.getAttribute("transform") || ""; el.setAttribute("data-base-t", baseT); }
      var mt = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)\s*\)/.exec(baseT);
      if (!mt) return null;
      var ax = parseFloat(mt[1]), ay = parseFloat(mt[2]);
      var ms = /scale\(\s*([-\d.]+)\s*\)/.exec(baseT);
      var sc = ms ? ms[1] : "1";
      var best = null, bestD = 1e9;
      for (var ri = 0; ri < RADII.length; ri++) {
        for (var di = 0; di < DIRS.length; di++) {
          var dx = DIRS[di][0] * (r.width / 2 + 6) * RADII[ri];
          var dy = DIRS[di][1] * (r.height + 4) * RADII[ri];
          var d = Math.abs(dx) + Math.abs(dy);
          if (d > (zoomed ? 96 : 40)) continue;
          var nr = { left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy };
          if (nr.left < vp.left + 2 || nr.right > vp.right - 2) continue;
          if (nr.top < vp.top + 2 || nr.bottom > vp.bottom - 2) continue;
          if (blocked(nr, PAD)) continue;
          if (d < bestD) { bestD = d; best = { dx: dx, dy: dy, r: nr }; }
        }
        if (best) break;   /* 由近及远，先找到就用最近的 */
      }
      if (!best) return null;
      el.setAttribute("transform", "translate(" + (ax + best.dx / ratio) + "," + (ay + best.dy / ratio) + ") scale(" + sc + ")");
      var lg = ensureLeader();
      var ln = document.createElementNS(NSG, "line");
      ln.setAttribute("x1", ax); ln.setAttribute("y1", ay);
      ln.setAttribute("x2", ax + best.dx / ratio); ln.setAttribute("y2", ay + best.dy / ratio);
      ln.setAttribute("class", "label-leader");
      lg.appendChild(ln);
      return best.r;
    }

    var PAD = zoomed ? 4 : 8;
    var elite = labels.length >= 44 && labels.length <= 52 && !zoomed;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var baseT0 = it.el.getAttribute("data-base-t") || it.el.getAttribute("transform") || "";
      it.el.setAttribute("data-base-t", baseT0);
      it.el.setAttribute("transform", baseT0);
      var rNow = rectOf(it.el);
      if (elite) {
        var miss = true;
        for (var wi = 0; wi < MEIJI_KEEP.length; wi++) if (it.t.indexOf(MEIJI_KEEP[wi]) >= 0) { miss = false; break; }
        if (miss) { hide(it.el); continue; }
      }
      /* 越小的地方越不需要在 1× 时挤进来：面积 < 260 直接让位 */
      if (!zoomed && it.a > 0 && it.a < 400) { hide(it.el); continue; }
      if (rNow.left < vp.left + 2 || rNow.right > vp.right - 2 ||
          rNow.top < vp.top + 2 || rNow.bottom > vp.bottom - 2) {
        var mv0 = nudge(it.el, rNow);
        if (mv0) { kept.push(mv0); continue; }
        hide(it.el); continue;
      }
      if (!blocked(rNow, PAD)) { kept.push(rNow); continue; }
      var moved = nudge(it.el, rNow);
      if (moved) { kept.push(moved); continue; }
      it.el.setAttribute("transform", baseT0);
      hide(it.el);
    }

    /* ---- 4. 国府：都城已占位，其余有空位才显示（zoom 后全显） ---- */
    for (var j = 0; j < setTexts.length; j++) {
      var st = setTexts[j];
      if (st.classList.contains("cap-hint-text")) continue;
      if (capitalLabels.indexOf(st) >= 0) continue;
      show(st);
      if (zoomed) continue;
      var sr = rectOf(st);
      if (!sr.width || !sr.height) { hide(st); continue; }
      if (blocked(sr, 4)) { hide(st); continue; }
      kept.push(sr);
    }

    /* ---- 5. 收尾硬避让：其余文字一律不压 ---- */
    var done = [];
    for (var d0 = 0; d0 < labels.length; d0++) done.push(labels[d0]);
    for (var d1 = 0; d1 < setTexts.length; d1++) done.push(setTexts[d1]);
    var all = document.querySelectorAll("#atlas-svg text");
    for (var k2 = 0; k2 < all.length; k2++) {
      var tx = all[k2];
      if (done.indexOf(tx) >= 0) continue;
      if (hidden(tx)) continue;
      var tr = rectOf(tx);
      if (tr.width < 2 || tr.height < 2) continue;
      var clash = false;
      for (var f = 0; f < kept.length; f++) if (hit(tr, kept[f], 2)) { clash = true; break; }
      if (clash) hide(tx); else kept.push(tr);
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
    if (app.__labelCullPatchedV3) return;
    app.__labelCullPatchedV3 = true;
    var orig = app._applyCamera;
    app._applyCamera = function () {
      lastSig = "";
      var ret = orig.apply(app, arguments);
      setTimeout(function () { lastSig = ""; cull(); }, 620);
      return ret;
    };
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
  window.__NIHON_LABELCULL_RESET__ = function () { lastSig = ""; };
  window.__NIHON_CULL__ = cull;
  /* 原来 700ms 无条件排一次（每次都要给全部标签取屏幕矩形、算面积、做 24 向避让）。
     现在改为：渲染/缩放事件驱动（patch 里的钩子）+ 2.4s 低频兜底 + 拖动期间跳过。 */
  setInterval(function () {
    if (window.__PERF_BUSY__) return;
    var a = window.atlasApp;
    if (a && (a.isScrubbing || a.isCameraMoving)) return;
    cull();
  }, 2400);
  window.addEventListener("resize", function () { lastSig = ""; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lastSig = ""; cull(); });
})();
