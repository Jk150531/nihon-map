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
  /* 手机窄屏：输入框只有 200~340px，长提示会被截成「事件…」，改用短句 */
  var HINTS_MOBILE = ["事件・地名・年号", "関ヶ原・平安京・大和", "令制国・国府・元号"];
  var CHIPS = ["平城京", "平安京", "関ヶ原", "大和", "山城"];
  var KANA = /[\u3040-\u30ff]/;
  var hi = 0;
  var patched = false;

  function isJa() {
    var el = document.documentElement;
    return el.lang === "ja" || el.getAttribute("data-locale") === "ja";
  }

  function isNarrow() {
    try {
      if (window.matchMedia && window.matchMedia("(max-width: 760px)").matches) return true;
    } catch (e) {}
    var a = window.atlasApp;
    return !!(a && typeof a._isMobileViewport === "function" && a._isMobileViewport());
  }

  /* ---- 1. アプリ本体のメソッド差し替え ---- */
  function patchApp() {
    if (patched || !isJa()) return;
    var a = window.atlasApp;
    if (!a || typeof a._searchPlaceholder !== "function") return;
    if (typeof a._getSearchSampleQueries !== "function" || typeof a._getSearchShowcasePool !== "function") return;

    a._searchPlaceholder = function (focus) {
      if (isNarrow()) return focus ? HINTS_MOBILE[0] : HINTS_MOBILE[hi % HINTS_MOBILE.length];
      return focus ? HINT_FOCUS : HINTS[0];
    };
    a._getSearchSampleQueries = function () { return CHIPS.slice(); };
    a._getSearchShowcasePool = function () { return []; };
    patched = true;

    /* 手机键盘一弹就开搜：先把索引在空闲时建好，避免聚焦瞬间只弹「索引準備中」卡 */
    setTimeout(function () {
      try { if (a && typeof a._ensureSearchIndex === "function" && (!a.searchIndex || !a.searchIndex.length)) a._ensureSearchIndex(); } catch (e) {}
    }, 1200);
  }

  /* ---- 2. 描画済み DOM の事後修正 ---- */
  function fixInput(inp) {
    if (!isJa() || !inp) return;
    var cur = inp.placeholder || "";
    if (/index|索引|準備|准备/i.test(cur) && !KANA.test(cur)) { apply(inp, "索引を準備中…"); return; }
    if (isNarrow()) {
      apply(inp, document.activeElement === inp ? HINTS_MOBILE[0] : HINTS_MOBILE[hi % HINTS_MOBILE.length]);
      return;
    }
    if (KANA.test(cur)) return;
    apply(inp, document.activeElement === inp ? HINT_FOCUS : HINTS[hi++ % HINTS.length]);
  }

  /* 每次赋值都会触发 placeholder 的 MutationObserver，值一样就别写，否则死循环 */
  function apply(inp, text) {
    if ((inp.placeholder || "") === text) return;
    inp.placeholder = text;
  }

  /* 索引未就绪时，本体先弹一张「検索索引を準備中」的大卡，手机上会压住图例。
     这里直接收掉这张卡，只留输入框提示，索引好了本体重绘自然出结果。 */
  function killPending() {
    if (!isJa()) return;
    var ul = document.getElementById("map-search-results");
    if (!ul || ul.classList.contains("is-hidden")) return;
    var a = window.atlasApp;
    if (a && a.searchIndex && a.searchIndex.length) return;
    var t = (ul.textContent || "");
    if (ul.children.length <= 2 && /索引|index|準備|准备/i.test(t)) {
      ul.classList.add("is-hidden");
      ul.innerHTML = "";
    }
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
      if (!KANA.test(st) && /index|索引/i.test(st)) subs[k].textContent = "索引を準備中…";
    }
  }

  function tick() {
    patchApp();
    var inp = document.getElementById("inp-map-search");
    fixInput(inp);
    fixGuide();
    killPending();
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
      new MutationObserver(function () { fixGuide(); fixInput(inp); killPending(); })
        .observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
    var ul = document.getElementById("map-search-results");
    if (ul) {
      new MutationObserver(function () { killPending(); })
        .observe(ul, { childList: true, subtree: true });
    }
    window.addEventListener("resize", function () { fixInput(inp); }, { passive: true });
    fixGuide();
    killPending();
    setInterval(tick, 800);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
