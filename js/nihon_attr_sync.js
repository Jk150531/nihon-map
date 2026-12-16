/* 属性值「写入即转」，抹掉 v250 的简体窗口（v253 / as1）
 *
 * v250 用「定时补扫 + 悬停即时转」处理属性值，能兜住悬停那一下，但有个时间窗：
 * 主包约每 1 秒把 #bio-list 整段重建一次，新写入的 title 是简体，补扫最快也要
 * 下一次调度（≤400ms 那一路）才转。实测 zh-tw 连续采样 10 次，3 次读到简体，
 * 有一次整条都是简体——读屏、原生提示、复制文本都可能撞上这一帧。
 *
 * 这里补一层同步转换：只盯四个容器（#bio-list / #map-key / #ni-legend-count /
 * #scrubber-Bubble）里的 title 与 aria-label，MutationObserver 回调里就地转，
 * 不防抖、不 setTimeout。回调在微任务检查点执行，早于绘制，所以页面画出来之前就已经是
 * 目标语种，肉眼与读屏都读不到简体那一帧。
 *
 * 为什么不会像 v250 首版那样滚成死循环：
 *   只观察这四个容器（brand_fix 写的是 #atlas-svg、band_names 写的是断代带，都不在范围内）；
 *   写入的值已经是目标语种，再次回调算出来的值相同就不写，循环自然终止。
 * 语言不是 zh-tw / ja 时整个模块直接空转，一行都不写。
 */
(function () {
  'use strict';
  if (window.__NI_ATTR_SYNC__) return;
  window.__NI_ATTR_SYNC__ = 1;

  var BOXES = ['#bio-list', '#map-key', '#ni-legend-count', '#scrubber-Bubble'];
  var ATTRS = ['title', 'aria-label'];
  var writes = 0, passes = 0, cost = 0;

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

  /* 每个容器分别记录是否已经挂上：boot 时 #bio-list 还没建（右栏是后渲染的），
     不能因为「已经有一个观察者在跑」就整体跳过，否则 #bio-list 永远挂不上，
     简体窗口照旧保留（v253 首版就踩了这个坑，实测 3/14 采样仍是简体）。 */
  var obs = null, seen = (typeof WeakSet === 'function') ? new WeakSet() : null;
  function attach() {
    if (!window.MutationObserver) return;
    if (!obs) obs = new MutationObserver(handle);
    for (var i = 0; i < BOXES.length; i++) {
      var el = null;
      try { el = document.querySelector(BOXES[i]); } catch (e) { el = null; }
      if (!el) continue;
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

  function boot() {
    attach();
    /* 容器由主包在建，可能要等几拍；attach 幂等，多叫几次没有副作用 */
    [300, 1200, 3000, 6000].forEach(function (ms) { setTimeout(attach, ms); });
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
    fixTree: function () { var a = api(); if (a) fixTree(document.body, a.mode()); }
  };
})();
