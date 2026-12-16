/**
 * v250 — 属性值的语种化：悬停提示（title）/ 无障碍名（aria-label）/ alt / placeholder
 *
 * 现象：正文、略传、图例、时间轴都跟着语种转了，但鼠标停在人物条目上弹出的
 *       「朝仓义景｜信长攻越前…」（zh-tw）、「朝仓义景｜一乗谷が陥落し…」（ja），
 *       图例计数的「9 项」、按钮提示「扫码关注」、「中国 · 打开中国历史地图」都还是简体。
 *       根因：nihon_hant.js(ht3) 与 nihon_ja_simp_fix.js(jsf1) 都只走文本节点，
 *       属性值两边都没人管。
 *
 * 为什么不用 MutationObserver 盯属性：
 *   brand_fix 盯 #atlas-svg 的 aria-label、band_names 盯断代带的 title，自己也在写并监听
 *   同名属性；两边互写会在微任务里滚成死循环。实测 35 秒写了 55 万次、页面焊死、
 *   evaluate 全部超时。所以这里改成「定时补扫 + 悬停/聚焦时就地转」：
 *   没有属性观察者，就不会和这些层对撞；悬停那一下读到的是当前真实值，转一次就够。
 *
 * 其他要点：
 *   - 每条属性第一次见到时记下「原文」，之后写入的永远是「原文 → 目标语种」，
 *     切语种时从原文重算，所以不需要反向字表，也不会把「回到首页」写成「廻到首页」；
 *     当前值与上次写入值不同即视为「别处重写过」，重新取原文再转。
 *   - zh-tw 用 ZH_HANT_CONV.toHant（与 ht3 同一张表，句级词组优先）。
 *   - ja 用主包 window.__NIHON_CH_MAP__（140 条，简/繁→日新字体）+ jsf 补充表（39 条）。
 *   - 补扫节奏：boot、1.5s、4s、8s，之后 6s 一次全页；#bio-list 单独 400ms 一次
 *     （主包约 1 秒重建一次略传，全页 6s 跟不上，而 #bio-list 只有百来个节点，很便宜）。
 *   - 悬停时连续补三次（即刻、150ms、450ms）：浏览器原生提示要停约 0.5 秒才弹出，
 *     期间主包可能又写回简体，补这几次能保证弹出来的那一下是日文/繁体。
 * 体积约 6 KB，无网络请求。
 */
(function () {
  'use strict';
  if (window.__NI_ATTR_L10N__) return;
  window.__NI_ATTR_L10N__ = true;

  var ATTRS = ['title', 'aria-label', 'alt', 'placeholder'];
  var SEL = '[title],[aria-label],[alt],[placeholder]';

  function de() { return document.documentElement; }

  function mode() {
    var l = (de().getAttribute('data-locale') || '').toLowerCase();
    var g = (de().getAttribute('lang') || '').toLowerCase();
    if (l === 'ja' || g === 'ja') return 'ja';
    if (l === 'zh-tw' || g === 'zh-tw' || g === 'zh-hant') return 'tw';
    return 'zh';
  }

  /* ---- ja 表：主包和化表 + jsf 补充表 ---- */
  var JA = null;
  function jaMap() {
    if (JA) return JA;
    var main = window.__NIHON_CH_MAP__ || {};
    var extra = (window.__NI_JA_SIMP_FIX_API__ || {}).map || {};
    if (!Object.keys(main).length) return null;   // 主表未到，宁可不动
    var m = Object.create(null), k;
    for (k in main) if (Object.prototype.hasOwnProperty.call(main, k)) m[k] = main[k];
    for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k) && !m[k]) m[k] = extra[k];
    JA = m;
    return JA;
  }

  /* 两张表都没收的几个界面字（图例计数「9 项」之类）：日文用 項 */
  var SUPP_JA = { '项': '項' };

  function mapChars(s, m) {
    var out = '';
    for (var i = 0; i < s.length; i++) out += (m[s[i]] || s[i]);
    return out;
  }

  function convFrom(orig, mo) {
    if (!orig) return orig;
    if (mo === 'tw') {
      var C = window.ZH_HANT_CONV;
      return (C && typeof C.toHant === 'function') ? C.toHant(orig) : orig;
    }
    if (mo === 'ja') {
      var m = jaMap();
      return m ? mapChars(mapChars(orig, m), SUPP_JA) : orig;
    }
    return orig;   // zh：原文就是简体
  }

  /* 原文仓库：el -> {attr: {orig, written}}。WeakMap，元素回收即释放。 */
  var store = (typeof WeakMap === 'function') ? new WeakMap() : null;

  function fixEl(el, mo, n) {
    if (!store || !el || el.nodeType !== 1 || !el.getAttribute) return n;
    var rec = null;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute(a)) continue;
      var v = el.getAttribute(a);
      if (!v) continue;
      if (!rec) rec = store.get(el) || Object.create(null);
      var slot = rec[a];
      if (slot) {
        if (v !== slot.written) { slot.orig = v; }   // 别处重写过 → 取新原文
      } else {
        slot = rec[a] = { orig: v, written: v };
      }
      var nv = convFrom(slot.orig, mo);
      if (nv !== v) { el.setAttribute(a, nv); n++; }
      slot.written = nv;
    }
    if (rec) store.set(el, rec);
    return n;
  }

  function pass() {
    var mo = mode();
    var root = document.body || document;
    var list = null;
    try { list = root.querySelectorAll(SEL); } catch (e) { list = null; }
    if (!list) return 0;
    var n = 0;
    for (var i = 0; i < list.length; i++) n = fixEl(list[i], mo, n);
    return n;
  }

  /* 悬停/聚焦时就地转：这一下读到的是当前真实值，不管别的层刚写过什么。
     pointerover 与 mouseover 对同一元素会重复触发，用元素 + 60ms 去重。 */
  var lastEl = null, lastAt = 0;
  function onPoint(e) {
    var t = e.target;
    if (!t) return;
    if (t.nodeType !== 1) { t = t.parentElement; if (!t) return; }
    var hit = null;
    try { hit = t.closest(SEL); } catch (err) { hit = null; }
    if (!hit) return;
    var now = Date.now();
    if (hit === lastEl && now - lastAt < 60) return;
    lastEl = hit; lastAt = now;
    try { fixEl(hit, mode(), 0); } catch (err) {}
    /* 提示要停约 0.5 秒才弹出，期间主包可能再写回简体，补两次 */
    [150, 450].forEach(function (ms) {
      setTimeout(function () { try { fixEl(hit, mode(), 0); } catch (e) {} }, ms);
    });
  }

  function boot() {
    if (!document.body) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
      return;
    }
    try { pass(); } catch (e) {}

    [1500, 4000, 8000].forEach(function (ms) {
      setTimeout(function () { try { pass(); } catch (e) {} }, ms);
    });
    setInterval(function () { try { pass(); } catch (e) {} }, 6000);

    ['pointerover', 'mouseover', 'focusin'].forEach(function (ev) {
      try { document.addEventListener(ev, onPoint, true); } catch (e) {}
    });

    /* 略传列表：主包约 1 秒重建一次，全页 6s 跟不上，单独高频兜一层 */
    setInterval(function () {
      if (mode() === 'zh') return;
      var mo = mode(), list = [];
      ['#bio-list', '#map-key', '#ni-legend-count'].forEach(function (sel) {
        var box = null;
        try { box = document.querySelector(sel); } catch (e) { box = null; }
        if (!box) return;
        var one = null;
        try { one = box.querySelectorAll('[title],[aria-label]'); } catch (e) { one = null; }
        if (one) for (var i = 0; i < one.length; i++) list.push(one[i]);
      });
      for (var j = 0; j < list.length; j++) { try { fixEl(list[j], mo, 0); } catch (e) {} }
    }, 400);
  }

  window.__NI_ATTR_L10N_API__ = { pass: pass, mode: mode, attrs: ATTRS.slice(), conv: convFrom };
  boot();
})();
