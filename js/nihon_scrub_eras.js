/* 日本站 v263 · 时间轴断代带的键盘与读数（se1）
   缺口：`#scrubber-track` 是 role="slider"，可它里面塞着十格 `.band-cell`，
   每格由主包写成 role="button" + tabIndex=0 —— 滑块里套按钮，axe 全站只剩这一条
   `nested-interactive`（v255 起就记着，前几轮判定「参考站同处也是 1」没动）。
   真问题不是那一条违规，是它暴露的三件事：
     · 读屏念到时间轴，听到「滑块」和十个「按钮」叠在一起，层级说不清；
     · 十格按钮的 Enter 就是跳断代起点，可这一步在滑块语义里没有对应键；
     · `aria-valuetext` 一直是空的 —— 读屏只念「391」，不念「391 年 · 古坟」。
   改法：十格退回纯视觉色块（鼠标点击照旧，事件走 #dynasty-bands 的委托），
   断代跳转搬到滑块自己身上（PageUp / PageDown = 上一 / 下一断代起点），
   ↑ / ↓ = ∓10 年；��把 aria-valuetext 写成「年份 + 断代名」，随年份实时更新。
   不动渲染、不改样式、不改主包；断代名取 bn1 已经写好的 aria-label / title。 */
(function () {
  "use strict";
  if (window.__NI_SCRUB_ERAS__) return;
  window.__NI_SCRUB_ERAS__ = 1;

  function lang() {
    var q = (location.search.match(/[?&]lang=([\w-]+)/) || [])[1];
    var l = (q || document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (/^en/.test(l)) return "en";
    if (/^ja/.test(l)) return "ja";
    return "zh";
  }
  function track() { return document.getElementById("scrubber-track"); }
  function cells() {
    var box = document.getElementById("dynasty-bands");
    return box ? [].slice.call(box.children) : [];
  }
  function dyns() {
    try { return (window.atlasApp && window.atlasApp.dynasties) || []; } catch (e) { return []; }
  }
  function eraName(i) {
    var c = document.querySelector('#dynasty-bands .band-cell[data-dynasty-idx="' + i + '"]');
    if (!c) return "";
    var t = c.getAttribute("aria-label") || c.getAttribute("title") || c.textContent || "";
    return t.split("（")[0].split("(")[0].trim();
  }
  function eraOf(year) {
    var d = dyns();
    for (var i = 0; i < d.length; i++) {
      var a = d[i].fromYear, b = d[i].toYear;
      if (year >= a && (year < b || i === d.length - 1)) return eraName(i);
    }
    return "";
  }
  function yearNow() {
    var t = track();
    var v = t && parseInt(t.getAttribute("aria-valuenow"), 10);
    if (!isNaN(v)) return v;
    try { return window.atlasApp.currentYear; } catch (e) { return null; }
  }

  /* 十格退回装饰：只留鼠标点击，不再自称按钮 */
  function unrole() {
    var cs = cells();
    for (var k = 0; k < cs.length; k++) {
      var c = cs[k];
      if (c.getAttribute("role")) c.removeAttribute("role");
      if (c.hasAttribute("tabindex")) c.removeAttribute("tabindex");
    }
  }

  function valuetext() {
    var t = track(), y = yearNow();
    if (!t || y === null) return;
    var era = eraOf(y), L = lang(), txt;
    if (!era) txt = L === "en" ? y + " CE" : y + " 年";
    else if (L === "en") txt = y + " CE · " + era;
    else txt = y + " 年 · " + era;
    if (t.getAttribute("aria-valuetext") !== txt) t.setAttribute("aria-valuetext", txt);
  }

  function jump(y) {
    if (y === null || isNaN(y)) return;
    try {
      if (window.atlasApp && typeof window.atlasApp.jumpToYear === "function") window.atlasApp.jumpToYear(y);
    } catch (e) {}
  }

  /* PageUp / PageDown 跳断代起点，↑ / ↓ 走十年 */
  function onKey(ev) {
    var t = track();
    if (!t || ev.target !== t) return;
    var y = yearNow();
    if (y === null) return;
    var key = ev.key;
    if (key !== "PageUp" && key !== "PageDown" && key !== "ArrowUp" && key !== "ArrowDown") return;
    if (key === "ArrowUp" || key === "ArrowDown") {
      ev.preventDefault(); ev.stopPropagation();
      jump(Math.max(250, Math.min(1912, y + (key === "ArrowDown" ? 10 : -10))));
      return;
    }
    var d = dyns();
    if (!d.length) return;
    ev.preventDefault(); ev.stopPropagation();
    /* 先定位当前所在断代，再前后挪一格 —— 用「下一格起点」算，
       否则停在断代 focusYear（正好是起点）时，PageUp 会原地不动 */
    var cur = 0, k;
    for (k = 0; k < d.length; k++) { if (y >= d[k].fromYear) cur = k; }
    var i = cur + (key === "PageDown" ? 1 : -1);
    if (i < 0) i = 0;
    if (i > d.length - 1) i = d.length - 1;
    var target = d[i].focusYear !== undefined ? d[i].focusYear : d[i].fromYear;
    jump(target);
  }

  function boot() {
    var t = track();
    if (!t) { setTimeout(boot, 800); return; }
    unrole();
    valuetext();
    document.addEventListener("keydown", onKey, true);
    try {
      new MutationObserver(function () { unrole(); valuetext(); })
        .observe(t, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-valuenow"] });
    } catch (e) {}
    /* 断代名是 bn1 后写的，等它写完再刷一次读数 */
    setTimeout(function () { unrole(); valuetext(); }, 900);
    setTimeout(function () { unrole(); valuetext(); }, 2400);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
