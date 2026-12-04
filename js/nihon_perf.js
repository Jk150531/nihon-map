/* nihon_perf.js — 平板/低端机性能层（v1 · pf1）
   目标：小米平板 5（骁龙 860 · 2560×1600 · DPR2）上「拖动卡、换年卡、放着也掉帧」。

   做法（都不改渲染结果，只减少重复计算与帧内抖动）：
   1) _labelPointOfShape 是「极点内切圆」网格采样，每次渲染对每个政治体都重算一遍，
      结果只跟几何有关、跟年份无关 → WeakMap 按 shape 对象缓存。
   2) _isMobileViewport 在渲染路径里被反复调用，直接记忆化。
   3) 拖动时间轴时 jumpToYear 被每个 pointermove 调一次（60Hz），每次都是全量重绘
      → 合并到 ~110ms 一次，只画最后落定的年份；竖标本身由 nihon_scrubthumb.js
      按 left:px 直接跟手，所以「手感」不受影响。
   4) 渲染结束后统一补一次 ja 和化与标签避让（原来靠 700ms/500ms 轮询全表扫描），
      改成事件驱动 + 去抖，减少后台无谓的整树遍历。
   5) 指针为 coarse（触屏）时给 <html> 打 perf-lite 标记，CSS 里据此关掉
      backdrop-filter 这类在 Adreno 上极贵的模糊合成。 */
(function () {
  "use strict";
  if (window.__NIHON_PERF__) return;
  window.__NIHON_PERF__ = { v: "pf1" };

  var stats = { jumpRaw: 0, jumpCoalesced: 0, renders: 0, anchorHits: 0, anchorMiss: 0 };
  window.__NIHON_PERF__.stats = stats;

  function ready() {
    var a = window.atlasApp;
    return a && a.projector && typeof a.jumpToYear === "function" ? a : null;
  }

  /* ---------- 触屏 → 轻量视觉 ---------- */
  try {
    var coarse = false;
    try { coarse = window.matchMedia("(pointer: coarse)").matches; } catch (e0) {}
    if (coarse) document.documentElement.classList.add("perf-lite");
  } catch (e1) {}

  /* ---------- 1&2. 计算缓存 ---------- */
  var anchorCache = (typeof WeakMap === "function") ? new WeakMap() : null;

  function patchPrototype(a) {
    var proto = Object.getPrototypeOf(a);
    if (!proto || proto.__nihonPerfPatched) return;
    proto.__nihonPerfPatched = true;

    if (typeof proto._labelPointOfShape === "function" && anchorCache) {
      var origLP = proto._labelPointOfShape;
      proto._labelPointOfShape = function (shape) {
        if (!shape || !shape.coordinates) return origLP.call(this, shape);
        if (anchorCache.has(shape)) { stats.anchorHits++; return anchorCache.get(shape); }
        stats.anchorMiss++;
        var r = origLP.call(this, shape);
        if (r) anchorCache.set(shape, r);
        return r;
      };
    }

    if (typeof proto._isMobileViewport === "function") {
      var widthKey = -1, widthVal = false;
      proto._isMobileViewport = function () {
        var w = window.innerWidth;
        if (w !== widthKey) { widthKey = w; widthVal = (typeof w === "number" && w > 0 && w <= 900); }
        return widthVal;
      };
    }

    /* 拖动时间轴时，右侧编年栏（几十行 DOM 重建，实测每次 60ms+）没有必要逐帧重绘：
       先记账，松手后统一补一次。地图本体照常逐帧更新。 */
    if (typeof proto._renderChroniclePane === "function" && !proto.__nihonPerfChroniclePatched) {
      proto.__nihonPerfChroniclePatched = true;
      var origCP = proto._renderChroniclePane;
      proto._renderChroniclePane = function () {
        if (window.__PERF_BUSY__ || this.isScrubbing) {
          pendingChronicle = { fn: origCP, self: this, args: arguments };
          return;
        }
        return origCP.apply(this, arguments);
      };
    }
  }

  /* ---------- 3. 拖动期间合并渲染 ---------- */
  var lastJump = null;          /* {year, zoom} */
  var flushTimer = null;
  var lastRun = 0;

  function busyNow(a) {
    return !!(window.__PERF_BUSY__ || (a && a.isScrubbing));
  }

  function patchJump(a) {
    if (a.__nihonPerfJumpPatched) return;
    a.__nihonPerfJumpPatched = true;
    var orig = a.jumpToYear;
    a.jumpToYear = function (year, opts) {
      var self = this;
      stats.jumpRaw++;
      var now = Date.now();
      if (busyNow(self) && now - lastRun < 110) {
        stats.jumpCoalesced++;
        lastJump = { y: year, o: opts };
        if (!flushTimer) {
          flushTimer = setTimeout(function () {
            flushTimer = null;
            var p = lastJump;
            lastJump = null;
            if (!p) return;
            lastRun = Date.now();
            try { orig.call(self, p.y, p.o); } catch (e) { try { console.warn("coalesced jump failed", e); } catch (x) {} }
            afterRender(self);
          }, 110);
        }
        return;
      }
      lastRun = now;
      var ret = orig.call(this, year, opts);
      afterRender(this);
      return ret;
    };
  }

  /* ---------- 4. 渲染后的统一收尾（替代两个 700ms 轮询） ---------- */
  var settleTimer = null;
  var pendingChronicle = null;
  function afterRender(a) {
    stats.renders++;
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(function () {
      settleTimer = null;
      if (window.__PERF_BUSY__ || (a && a.isScrubbing)) { afterRender(a); return; }
      /* 拖动过程中攒下的编年栏重绘，在这里一次性补上 */
      if (pendingChronicle) {
        var p = pendingChronicle; pendingChronicle = null;
        try { p.fn.apply(p.self, p.args); } catch (e) {}
      }
      try {
        if (typeof window.__NIHON_PASS__ === "function") window.__NIHON_PASS__();
      } catch (e) {}
      try {
        if (typeof window.__NIHON_LABELCULL_RESET__ === "function") window.__NIHON_LABELCULL_RESET__();
        if (typeof window.__NIHON_CULL__ === "function") window.__NIHON_CULL__();
      } catch (e) {}
    }, 420);
  }

  /* ---------- 5. 空闲预热：把各断代帧的 SVG 路径先算出来 ----------
     实测「换帧」那一下最贵：一个断代帧里 80 多个势力多边形 + 47 县轮廓的
     路径字符串是首次渲染时才生成的（骁龙 860 上约 0.7s）。
     页面空闲时用分片（每片 ≤14ms）把这些路径提前算好，用户再拖到这一帧就是现成的。 */
  var warmQueue = null, warmIndex = 0, warmRunning = false;

  function buildWarmQueue(a) {
    var q = [];
    var snaps = a.snapshots || {};
    for (var k in snaps) {
      if (k === "neighbors") continue;
      var snap = snaps[k];
      if (!snap) continue;
      var list = (snap.polities || []).concat(snap.prefectures || []);
      for (var i = 0; i < list.length; i++) {
        var sh = list[i] && list[i].shape;
        if (sh && !sh._svgPathSmooth) q.push({ t: "shape", v: sh });
      }
      /* 47 县边界网（几万个点拼一条 path）首次也是在这个帧里现算的，一并预热 */
      if (Array.isArray(snap.prefectures) && snap.prefectures.length) {
        q.push({ t: "pref", v: snap.prefectures });
      }
    }
    return q;
  }

  function idleSlice(fn) {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(fn, { timeout: 1200 });
    } else {
      setTimeout(fn, 120);
    }
  }

  function warmStep() {
    if (warmRunning) return;
    var a = ready();
    if (!a) { idleSlice(warmStep); return; }
    if (!warmQueue) { warmQueue = buildWarmQueue(a); warmIndex = 0; }
    if (warmIndex >= warmQueue.length) { warmQueue = []; warmIndex = 0; return; }
    warmRunning = true;
    var started = performance.now();
    var proj = a.projector;
    while (warmIndex < warmQueue.length && performance.now() - started < 14) {
      var item = warmQueue[warmIndex];
      try {
        if (item && item.t === "pref") {
          if (typeof a._buildPrefectureBoundaryPath === "function") a._buildPrefectureBoundaryPath(item.v);
        } else {
          proj.shapeToSvgPath(item && item.v ? item.v : item);
        }
      } catch (e) {}
      warmIndex++;
    }
    warmRunning = false;
    if (warmIndex < warmQueue.length) idleSlice(warmStep);
  }

  /* ---------- 装配 ---------- */
  var tries = 0;
  function install() {
    var a = ready();
    if (!a) {
      if (++tries < 400) setTimeout(install, 150);
      return;
    }
    patchPrototype(a);
    patchJump(a);
    /* 语言切换时也要补一次收尾（切完会整页重绘） */
    if (typeof a.applyLocale === "function" && !a.__nihonPerfLocalePatched) {
      a.__nihonPerfLocalePatched = true;
      var origAL = a.applyLocale;
      a.applyLocale = function () {
        var r = origAL.apply(this, arguments);
        try { afterRender(this); } catch (e) {}
        return r;
      };
    }
    /* 首屏稳定后（3s）再开始预热，别跟首帧抢 CPU */
    setTimeout(function () { idleSlice(warmStep); }, 3000);
    window.__NIHON_PERF__.warm = function () { warmQueue = null; warmIndex = 0; idleSlice(warmStep); };
  }
  install();
})();
