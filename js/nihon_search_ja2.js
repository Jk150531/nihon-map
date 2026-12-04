/* 日本語モード専用：検索ボックスの中国語・英語のこぼれを止める
 * 1) アプリ本体のメソッドを直接差し替える（再描画のたびに上書きされるのを防ぐ）
 *    - _searchPlaceholder : フォーカス時の英語ヒント（三人組）→ 日本語
 *    - _getSearchSampleQueries : 中国の例（长安・赤壁・霍去病）→ 日本の地名
 *    - _getSearchShowcasePool : 中国語の見本行（三人：…）→ 空（行ごと出さない）
 * 2) 描画済み DOM の残り（「试试搜 / Try」「古地名小试 / Quiz」）を事後修正
 */
(function () {
  "use strict";
  var HINTS = [
    "事件・地名・人物・年号で検索",
    "例：関ヶ原 / 平安京 / 大和",
    "例：令制国名・国府・元号"
  ];
  var HINT_FOCUS = "事件・地名・人物・年号で検索（例：関ヶ原・平安京・源頼朝）";
  var CHIPS = ["平城京", "平安京", "関ヶ原", "大和", "山城"];
  var KANA = /[\u3040-\u30ff]/;
  var hi = 0;
  var patched = false;

  function isJa() {
    var el = document.documentElement;
    return el.lang === "ja" || el.getAttribute("data-locale") === "ja";
  }

  /* ---- 1. アプリ本体のメソッド差し替え ---- */
  function patchApp() {
    if (patched || !isJa()) return;
    var a = window.atlasApp;
    if (!a || typeof a._searchPlaceholder !== "function") return;
    if (typeof a._getSearchSampleQueries !== "function" || typeof a._getSearchShowcasePool !== "function") return;

    a._searchPlaceholder = function (focus) {
      return focus ? HINT_FOCUS : HINTS[0];
    };
    a._getSearchSampleQueries = function () { return CHIPS.slice(); };
    a._getSearchShowcasePool = function () { return []; };
    patched = true;
  }

  /* ---- 2. 描画済み DOM の事後修正 ---- */
  function fixInput(inp) {
    if (!isJa() || !inp) return;
    var cur = inp.placeholder || "";
    if (KANA.test(cur)) return;
    if (/index|索引|準備|准备/i.test(cur)) { inp.placeholder = "検索索引を準備中…"; return; }
    inp.placeholder = document.activeElement === inp ? HINT_FOCUS : HINTS[hi++ % HINTS.length];
  }

  function fixGuide() {
    if (!isJa()) return;
    var lab = document.querySelector(".sr-guide-label");
    if (lab && lab.textContent !== "検索例") lab.textContent = "検索例";

    var q = document.getElementById("act-challenge");
    if (q) {
      var t = (q.textContent || "").trim();
      if (!KANA.test(t)) q.textContent = /Exit|退出|\u9000\u51FA/.test(t) ? "クイズを終了 ×" : "古地名クイズ ›";
    }

    var chips = document.querySelectorAll(".sr-guide-chips .sr-chip-btn");
    for (var i = 0; i < chips.length; i++) {
      var b = chips[i], s = (b.textContent || "").trim();
      if (KANA.test(s)) continue;
      if (CHIPS[i]) b.textContent = CHIPS[i];
    }

    var rows = document.querySelectorAll(".sr-showcase-row");
    for (var j = 0; j < rows.length; j++) {
      if (KANA.test(rows[j].textContent || "")) continue;
      rows[j].style.display = "none";
    }

    var subs = document.querySelectorAll("#map-search-results .sr-sub");
    for (var k = 0; k < subs.length; k++) {
      var st = (subs[k].textContent || "").trim();
      if (!KANA.test(st) && /index|索引/i.test(st)) subs[k].textContent = "検索索引を準備中…";
    }
  }

  function tick() {
    patchApp();
    var inp = document.getElementById("inp-map-search");
    fixInput(inp);
    fixGuide();
  }

  function bind() {
    var inp = document.getElementById("inp-map-search");
    if (!inp) { setTimeout(bind, 300); return; }

    patchApp();
    fixInput(inp);
    new MutationObserver(function () { fixInput(inp); })
      .observe(inp, { attributes: true, attributeFilter: ["placeholder"] });

    var box = document.getElementById("map-search-box") || inp.parentElement;
    if (box) {
      new MutationObserver(function () { fixGuide(); fixInput(inp); })
        .observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
    fixGuide();
    setInterval(tick, 800);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
