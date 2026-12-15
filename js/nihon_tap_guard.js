/* 日本站 · 点地溯源「开卡即被点穿」的护栏（v219 / tg1）
   手机上单点城池/地块 → pointerdown 先把溯源卡（sheet）打开；
   卡片是大半屏的底板，紧跟着到达的 click 就落在刚铺开的卡片里，
   被卡片里「史事纪要」的年份行接手：一次点地会先把年份跳到 1568（信長上洛），
   再由 jumpToYear → openMilestoneBalloon 把溯源卡关掉——看起来就是「点了没反应，年份还乱跳」。
   桌面端卡片在右栏、不压住落点，所以只有移动端露出来。
   做法：记住「指针按下时的落点是否在卡片外」，若卡片是在这次按压之后才开的，
   600ms 内的 click 一律在 #genealogy-card 捕获阶段拦掉，不落到任何行/按钮上。
   纯事件层，无 DOM 改动、无网络请求，约 1.5 KB。 */
(function () {
  "use strict";
  if (window.__NIHON_TAP_GUARD__) return;
  window.__NIHON_TAP_GUARD__ = true;

  var WINDOW_MS = 600;
  var downAt = 0, downOutside = false, seen = false;

  function card() {
    return document.getElementById("genealogy-card");
  }

  function insideCard(el) {
    var c = card();
    if (!c || !el) return false;
    return c === el || c.contains(el);
  }

  /* 记录按压上下文：卡片外按下，才可能是「开卡的那一下」 */
  function onDown(e) {
    seen = true;
    downAt = Date.now();
    downOutside = !insideCard(e.target);
  }

  function onClick(e) {
    if (!seen || !downOutside) return;
    if (Date.now() - downAt > WINDOW_MS) return;
    if (!insideCard(e.target)) return;
    /* 注意次序：必须在捕获阶段就断开，否则卡片里的行会先吃到这次 click */
    e.stopImmediatePropagation();
    e.stopPropagation();
    e.preventDefault();
    seen = false;
  }

  document.addEventListener("pointerdown", onDown, true);
  document.addEventListener("touchstart", onDown, { capture: true, passive: true });
  document.addEventListener("click", onClick, true);

  window.__NI_TAP_GUARD__ = { WINDOW_MS: WINDOW_MS };
})();
