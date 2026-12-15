/* nihon_trace_touch.js — 触屏上的「点地溯源」
 *
 * 参考站 jiangshan-map 把「点地溯源 · 古今政区沿革」当成招牌交互，手机上也能用；
 * 本站这张卡只有 dblclick 一条入口（桌面双击），触屏上双击被浏览器当成缩放，
 * dblclick 根本不派发，于是手机用户点了地图没有任何反应。
 * 这里补一条触屏入口：长按约半秒、手指几乎不动 → 在同一坐标合成一次 dblclick，
 * 走主包原有的 openGenealogyAt 分支，不改主包、不碰手势缩放（位移超过 10px 立即取消）。
 * 另把卡片里那句「双击…」在触屏设备上改写成「长按…」，免得提示和操作对不上。
 */
(function () {
  'use strict';
  if (window.__NI_TRACE_TOUCH__) return;
  window.__NI_TRACE_TOUCH__ = 1;

  var HOLD = 480;      /* 长按判定 */
  var MOVE = 10;       /* 手指抖动容忍 */
  var timer = null, sx = 0, sy = 0, firedAt = 0;

  function touchy() {
    try {
      if (navigator.maxTouchPoints > 0) return true;
      return window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    } catch (e) { return false; }
  }

  function inUi(el) {
    /* 卡片、图例、浮层里的长按不当地图操作 */
    return !!(el && el.closest && el.closest(
      '#genealogy-card, #journey-card, #milestone-balloon, #map-search-results, #challenge-card, ' +
      '#map-key, #layers-popover, #more-popover, #start-guide, #scrubber-dock, #events-list, #dynasty-card'
    ));
  }

  function fire(x, y) {
    var el = document.getElementById('atlas-svg');
    if (!el) return;
    firedAt = Date.now();
    try {
      el.dispatchEvent(new MouseEvent('dblclick', {
        bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0
      }));
    } catch (e) { /* 忽略 */ }
  }

  function cancel() {
    if (timer) { clearTimeout(timer); timer = null; }
  }

  function onDown(e) {
    if (e.pointerType !== 'touch' || inUi(e.target)) return;
    cancel();
    sx = e.clientX; sy = e.clientY;
    timer = setTimeout(function () {
      timer = null;
      fire(sx, sy);
    }, HOLD);
  }

  function onMove(e) {
    if (!timer || e.pointerType !== 'touch') return;
    if (Math.abs(e.clientX - sx) > MOVE || Math.abs(e.clientY - sy) > MOVE) cancel();
  }

  /* 长按已经开出卡片时，随后那次 click 不要再落到地名/政权上 */
  function onClick(e) {
    if (Date.now() - firedAt < 450) {
      try { e.stopPropagation(); e.preventDefault(); } catch (e2) { /* 忽略 */ }
    }
  }

  /* 卡片里那句「双击陆地上的地名…」在触屏上要改成「长按」，否则提示与操作对不上。
     卡片正文分布在几个子节点里，按文本节点扫一遍，命中才改。 */
  function hint() {
    if (!touchy()) return;
    var card = document.getElementById('genealogy-card');
    if (!card || card.classList.contains('is-hidden')) return;
    var w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null), n, hits = [];
    while ((n = w.nextNode())) {
      if (n.nodeValue && n.nodeValue.indexOf('双击') >= 0) hits.push(n);
    }
    for (var i = 0; i < hits.length; i++) hits[i].nodeValue = hits[i].nodeValue.replace(/双击/g, '长按');
  }

  function boot() {
    var host = document.getElementById('viewport-frame') || document.getElementById('atlas-svg');
    if (!host) { setTimeout(boot, 400); return; }
    host.addEventListener('pointerdown', onDown, true);
    host.addEventListener('pointermove', onMove, true);
    host.addEventListener('pointerup', cancel, true);
    host.addEventListener('pointercancel', cancel, true);
    window.addEventListener('click', onClick, true);
    hint();
    try {
      var card = document.getElementById('genealogy-card');
      if (card) new MutationObserver(function () { hint(); }).observe(card, { childList: true, characterData: true, subtree: true });
    } catch (e) { /* 忽略 */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* 调试入口 */
  window.__NI_TRACE_TOUCH_FIRE__ = fire;
})();
