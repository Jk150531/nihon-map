/* nihon_ja_simp_fix.js — 日语界面里残留的简体字（jsf2）
   主包的和化层收的是 门/关/战/长/图/县… 这一批，数据里还有一批简体字没进表：
   卫、庆、岁、烧、汉、开、书、见、说、读、无、发…
   于是日语界面里能直接看到「竹中重治（半兵卫）」「1600年・庆長5年」「土方岁三」。
   这里只补「简体专有、日语里根本不用」的字；繁体/旧字体与日语通用字
   （数・断・旧・残・没・尽・属・担 等）一律不碰。中/繁/英界面完全不执行。

   注意：略传与时间轴气泡是由主包内的定时刷新反复重写的（实测约 4 秒一轮），
   所以这两块不走「防抖后统一扫」，而是挂 MutationObserver，在同一个微任务里就地改，
   这样坏字形来不及上屏；其余地方仍走防抖整页扫。 */
(function () {
  'use strict';
  if (window.__NI_JA_SIMP_FIX__) return;
  window.__NI_JA_SIMP_FIX__ = 1;

  var MAP = {
    '卫': '衛', '庆': '慶', '岁': '歳', '烧': '焼', '汉': '漢', '开': '開',
    '书': '書', '见': '見', '说': '説', '读': '読', '无': '無', '发': '発',
    '气': '気', '场': '場', '头': '頭', '层': '層', '币': '幣', '张': '張',
    '弹': '弾', '归': '帰', '录': '録', '态': '態', '总': '総', '报': '報',
    '择': '択', '挂': '掛', '杂': '雑', '极': '極', '标': '標', '栏': '欄',
    '树': '樹', '样': '様', '桥': '橋', '欢': '歓', '众': '衆', '释': '釈',
    '译': '訳', '练': '練', '织': '織'
  };
  var KEYS = Object.keys(MAP).join('');
  var RE = new RegExp('[' + KEYS + ']', 'g');
  var TEST = new RegExp('[' + KEYS + ']');
  var ATTRS = ['title', 'aria-label', 'alt'];

  function isJa() {
    var e = document.documentElement;
    var dl = (e.dataset && e.dataset.locale) || '';
    if (dl) return dl === 'ja';
    return /^ja/i.test(e.lang || '');
  }

  function conv(s) { return s.replace(RE, function (c) { return MAP[c] || c; }); }

  /* 只扫给定子树；root 自身是文本节点也处理 */
  function fixRoot(root, withAttrs) {
    if (!root) return 0;
    var hit = 0, n;
    if (root.nodeType === 3) {
      var t0 = root.nodeValue;
      if (t0 && t0.length < 2000 && TEST.test(t0)) {
        var v0 = conv(t0);
        if (v0 !== t0) { root.nodeValue = v0; hit++; }
      }
    } else if (root.nodeType === 1 || root.nodeType === 9 || root.nodeType === 11) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      while ((n = walker.nextNode())) {
        var t = n.nodeValue;
        if (!t || t.length > 2000 || !TEST.test(t)) continue;
        var v = conv(t);
        if (v !== t) { n.nodeValue = v; hit++; }
      }
      if (withAttrs) {
        var els = root.querySelectorAll ? root.querySelectorAll('[title],[aria-label],[alt]') : [];
        for (var i = 0; i < els.length; i++) {
          for (var a = 0; a < ATTRS.length; a++) {
            var val = els[i].getAttribute(ATTRS[a]);
            if (!val || !TEST.test(val)) continue;
            var nv = conv(val);
            if (nv !== val) { els[i].setAttribute(ATTRS[a], nv); hit++; }
          }
        }
      }
    }
    return hit;
  }

  function pass() {
    if (!isJa()) return 0;
    return fixRoot(document.body, true);
  }

  /* 主包每约 4 秒重写的两块：就地同步改，坏字形不上屏 */
  function hotFix(node) {
    if (!isJa() || !node) return;
    var el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return;
    if (el.closest('#bio-list')) fixRoot(document.getElementById('bio-list'), false);
    if (el.closest('#scrubber-Bubble')) fixRoot(document.getElementById('scrubber-Bubble'), false);
  }

  var timer = 0;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = 0; try { pass(); } catch (e) {} }, 240);
  }

  function boot() {
    pass();
    try {
      new MutationObserver(function (recs) {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i];
          if (r.type === 'childList') {
            for (var j = 0; j < r.addedNodes.length; j++) hotFix(r.addedNodes[j]);
          } else if (r.type === 'characterData') {
            hotFix(r.target);
          }
        }
        schedule();
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    try {
      new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-locale'] });
    } catch (e) {}
    /* 观察者偶有漏网（例如 canvas 之外的 async 渲染），低频兜底 */
    setInterval(function () { if (!document.hidden) schedule(); }, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__NI_JA_SIMP_FIX_API__ = { pass: pass, map: MAP };
})();
