/* 属性值「写入即转」，抹掉 v250 的简体窗口（v253 / as1）
 *
 * 背景：v250 用「定时补扫 + 悬停即时转」处理属性值，能兜住悬停那一下，但有时间窗：
 * 主包重建 #bio-list 时写入的 title 是简体，要等下一拍补扫（≤400ms 那一路）才转。
 * 线上实测 zh-tw 按 100ms 采样，能连续读到 100–300ms 的简体，甚至读到半繁半简的
 * 中间态（「…義景弃城走，为一門所賣…」）——读屏、原生提示、复制文本都可能撞上这一帧。
 *
 * 这一版两道闸：
 *   一、MutationObserver：只盯 #bio-list / #map-key / #ni-legend-count / #scrubber-Bubble
 *       里的 title 与 aria-label，回调里就地转，不防抖、不 setTimeout。回调在微任务里跑，
 *       早于绘制，正常路径下页面画出来就已经是目标语种。
 *   二、每帧兜底：观察者会挂空档——右栏整块重建时 #bio-list 换成了新节点，旧观察目标随之
 *       作废，新节点要等下一次 attach 才被盯上。所以每帧（仅 zh-tw / ja）重查这四个容器，
 *       节点代换了就重新挂，并把还没转的值补上。20 来个节点、每帧一次 querySelector。
 *
 * 为什么不会像 v250 首版那样滚成死循环：
 *   只观察这四个容器（brand_fix 写的是 #atlas-svg、band_names 写的是断代带，都不在范围内）；
 *   写入的值已经是目标语种，再算一次相同就不写，循环自然终止。
 *   语言为 zh 时整个模块空转，一行都不写。
 */
(function () {
  'use strict';
  if (window.__NI_ATTR_SYNC__) return;
  window.__NI_ATTR_SYNC__ = 1;

  var BOXES = ['#bio-list', '#map-key', '#ni-legend-count', '#scrubber-Bubble'];
  var ATTRS = ['title', 'aria-label'];
  var writes = 0, passes = 0, cost = 0, frameCost = 0;

  function api() { return window.__NI_ATTR_L10N_API__ || null; }

  function convert(v, mo) {
    var a = api();
    if (!a || typeof a.conv !== 'function' || !v) return v;
    try { return a.conv(v, mo); } catch (e) { return v; }
  }

  function fixOne(el, mo) {
    if (!el || el.nodeType !== 1 || !el.getAttribute) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var k = ATTRS[i];
      if (!el.hasAttribute(k)) continue;
      var v = el.getAttribute(k);
      if (!v) continue;
      var nv = convert(v, mo);
      if (nv !== v) {
        el.setAttribute(k, nv);
        writes += 1;
      }
    }
  }

  function fixTree(root, mo) {
    if (!root) return;
    if (root.nodeType === 1) fixOne(root, mo);
    if (!root.querySelectorAll) return;
    var list = null;
    try { list = root.querySelectorAll('[title],[aria-label]'); } catch (e) { list = null; }
    if (!list) return;
    for (var i = 0; i < list.length; i++) fixOne(list[i], mo);
  }

  function handle(recs) {
    var a = api();
    if (!a) return;
    var mo = a.mode();
    if (mo === 'zh') return;      // 简体界面：原文就是对的，一行都不写
    passes += 1;
    var t0 = (window.performance && performance.now) ? performance.now() : 0;
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.type === 'attributes') {
        fixOne(r.target, mo);
      } else if (r.type === 'childList') {
        for (var j = 0; j < r.addedNodes.length; j++) fixTree(r.addedNodes[j], mo);
      }
    }
    if (t0) cost += performance.now() - t0;
  }

  /* ---- 观察者：每个容器分别记是否已挂（右栏是后渲染的，boot 时 #bio-list 还不存在，
          不能因为「已经有一个观察者在跑」就整体跳过） ---- */
  var obs = null, seen = (typeof WeakSet === 'function') ? new WeakSet() : null;
  var boxes = [];       // 当前挂着的节点，用来检出代换

  function grab() {
    var out = [];
    for (var i = 0; i < BOXES.length; i++) {
      var el = null;
      try { el = document.querySelector(BOXES[i]); } catch (e) { el = null; }
      if (el) out.push(el);
    }
    return out;
  }

  function attachAll(list) {
    if (!window.MutationObserver) return;
    if (!obs) obs = new MutationObserver(handle);
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (seen) {
        if (seen.has(el)) continue;
        seen.add(el);
      }
      try {
        obs.observe(el, {
          childList: true, subtree: true,
          attributes: true, attributeFilter: ATTRS
        });
      } catch (e) {}
    }
  }

  function sweep(list, mo) {
    for (var j = 0; j < list.length; j++) {
      var box = list[j];
      if (box.hasAttribute('title') || box.hasAttribute('aria-label')) fixOne(box, mo);
      if (!box.querySelectorAll) continue;
      var one = null;
      try { one = box.querySelectorAll('[title],[aria-label]'); } catch (e) { one = null; }
      if (!one) continue;
      for (var k = 0; k < one.length; k++) fixOne(one[k], mo);
    }
  }

  /* ---- 兜底扫描：只在 zh-tw / ja 跑 ----
     观察者本身够快（本地 50ms 采样 120 次，0 次读到简体），真正会漏的是「右栏整块重建、
     #bio-list 换了新节点」那一瞬——旧观察目标作废，新节点还没挂上。所以：
       · 每 5 帧查一次节点代换（4 次 querySelector，很便宜），换了就重挂，并进入 1.2 秒的
         密集期，密集期内每帧补扫；
       · 平时 10 帧（约 166ms）扫一次收尾，比 v250 的 400ms 更密，开销趋近于 0。 */
  var raf = 0, n = 0, dirtyUntil = 0;
  function tick() {
    raf = window.requestAnimationFrame(tick);
    var a = api();
    if (!a || typeof a.mode !== 'function') return;
    var mo = a.mode();
    if (mo === 'zh') return;

    n += 1;
    if (n % 5 === 1) {
      var live = grab();
      var changed = live.length !== boxes.length;
      if (!changed) {
        for (var i = 0; i < live.length; i++) { if (live[i] !== boxes[i]) { changed = true; break; } }
      }
      if (changed) {
        boxes = live;
        attachAll(live);
        dirtyUntil = Date.now() + 1200;
      }
    }
    var now = Date.now();
    if (now < dirtyUntil ? true : (n % 10 === 0)) {
      var t0 = (window.performance && performance.now) ? performance.now() : 0;
      sweep(boxes, mo);
      if (t0) {
        frameCost = performance.now() - t0;
        cost += frameCost;
      }
    }
  }

  function boot() {
    boxes = grab();
    attachAll(boxes);
    if (window.requestAnimationFrame && !raf) raf = window.requestAnimationFrame(tick);
    /* 容器晚于本模块出现时补挂（tick 也会检，这里只是让第一帧之前也有观察者在盯） */
    [300, 1200, 3000].forEach(function (ms) {
      setTimeout(function () {
        var live = grab();
        if (live.length !== boxes.length) { boxes = live; attachAll(live); }
      }, ms);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  window.__NI_ATTR_SYNC_API__ = {
    writes: function () { return writes; },
    passes: function () { return passes; },
    cost: function () { return Math.round(cost * 100) / 100; },
    frame: function () { return Math.round(frameCost * 1000) / 1000; }
  };
})();
