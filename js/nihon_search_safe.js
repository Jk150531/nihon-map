/* 日本語モード / 全モード共通：検索ボックスの開閉状態をクラスで駆動する（n18）
 *
 * 背景：iPhone で検索欄をタップするとページが固まる。
 * 原因は focus のたびに CSS の :has(#map-search-box:focus-within / .is-expanded) が
 * #viewport-frame 配下（= 舆図 SVG 全体）の様式を丸ごと再評価させること＋
 * 毛玻璃（backdrop-filter）が iOS キーボード彈起時に再合成されること。
 * 対策は CSS 側（style.css 末尾の安全档）で毛玻璃を外し、:has を .search-engaged に置換。
 * このスクリプトはその .search-engaged / .is-expanded を JS で維持する。
 */
(function () {
  "use strict";

  var inp, box, frame, panel;
  var raf = 0;
  var touched = false;   /* タップ直後〜フォーカス確定までの隙間を埋める */

  function find() {
    inp = document.getElementById("inp-map-search");
    box = document.getElementById("map-search-box");
    frame = document.getElementById("viewport-frame");
    panel = document.getElementById("map-search-results");
    return !!(inp && box);
  }

  function panelOpen() {
    return !!(panel && !panel.classList.contains("is-hidden") && panel.children.length);
  }

  function sync() {
    raf = 0;
    if (!find()) return;
    var focused = document.activeElement === inp;
    var open = panelOpen();
    if (!focused && !open) touched = false;
    var expanded = focused || open || touched;
    box.classList.toggle("is-expanded", expanded);
    if (frame) frame.classList.toggle("search-engaged", expanded);
    /* 900ms の全頁文字走査（nihon_bio_ja）を検索中だけ止める */
    window.__NIHON_SEARCH_BUSY__ = focused;
  }

  function schedule() {
    if (!raf) raf = requestAnimationFrame(sync);
  }

  function bind() {
    if (!find()) { setTimeout(bind, 300); return; }
    /* capture 段階で拾う：本体より先にクラスが付き、初回タップで一瞬だけ狭いままにならない */
    document.addEventListener("pointerdown", function (e) {
      if (!box) return;
      if (box.contains(e.target)) {
        touched = true;
        box.classList.add("is-expanded");
        if (frame) frame.classList.add("search-engaged");
        /* iOS は「幅 0 の入力欄」にフォーカスするとキャレットを画面内に入れようとして
           レイアウトを往復させ、そのまま固まることがある。
           先に展開して実寸を確定させ、スクロール無しでフォーカスする。 */
        try { void box.offsetHeight; } catch (err) {}
        if (inp && document.activeElement !== inp) {
          try { inp.focus({ preventScroll: true }); } catch (err) { inp.focus(); }
        }
      }
    }, true);
    document.addEventListener("focusin", schedule, true);
    document.addEventListener("focusout", schedule, true);
    inp.addEventListener("focus", schedule, false);
    inp.addEventListener("blur", function () { setTimeout(schedule, 220); }, false);

    new MutationObserver(schedule).observe(box, { attributes: true, attributeFilter: ["class"] });
    if (panel) new MutationObserver(schedule).observe(panel, { childList: true, attributes: true, attributeFilter: ["class"] });
    if (frame) new MutationObserver(schedule).observe(frame, { attributes: true, attributeFilter: ["class"] });

    window.addEventListener("resize", schedule, { passive: true });
    /* 低頻度の保険（要素が作り直された場合に備える） */
    setInterval(function () {
      if (!document.getElementById("inp-map-search")) { bind(); return; }
      sync();
    }, 400);

    sync();
    window.__NIHON_SEARCH_SAFE__ = { sync: sync, isIOS: /iP(hone|od|ad)/.test(navigator.platform) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)) };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
