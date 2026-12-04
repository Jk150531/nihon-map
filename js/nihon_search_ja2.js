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

  /* ---- 1. アプリ本体のメソッド差し替え ----
     三个方法各自独立打补丁：任何一个还没挂上都不能拖住另外两个，
     否则 patched 一旦为 false，后面 tick 全部空转（这正是日语模式里仍漏英文的原因）。 */
  var done = { ph: false, sample: false, showcase: false };

  function patchApp() {
    if (!isJa()) return;
    var a = window.atlasApp;
    if (!a) return;

    if (!done.ph && typeof a._searchPlaceholder === "function") {
      a._searchPlaceholder = function (focus) {
        if (isNarrow()) return focus ? HINTS_MOBILE[0] : HINTS_MOBILE[hi % HINTS_MOBILE.length];
        return focus ? HINT_FOCUS : HINTS[0];
      };
      done.ph = true;
    }
    if (!done.sample && typeof a._getSearchSampleQueries === "function") {
      a._getSearchSampleQueries = function () { return CHIPS.slice(); };
      done.sample = true;
    }
    if (!done.showcase && typeof a._getSearchShowcasePool === "function") {
      /* 三人组示例行本身是英文人名，日语模式整行不出 */
      a._getSearchShowcasePool = function () { return []; };
      done.showcase = true;
    }

    if (done.ph && !a.__srJaIndexWarm) {
      a.__srJaIndexWarm = true;
      setTimeout(function () {
        try { if (typeof a._ensureSearchIndex === "function" && (!a.searchIndex || !a.searchIndex.length)) a._ensureSearchIndex(); } catch (e) {}
      }, 1200);
    }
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

    var chips = document.querySelectorAll(".sr-chip-btn");
    for (var i = 0; i < chips.length; i++) {
      var b = chips[i], s = (b.textContent || "").trim();
      if (KANA.test(s)) continue;
      if (CHIPS[i]) b.textContent = CHIPS[i];
      else b.style.display = "none";
    }

    /* 三人组示例行（Try / e.g. / Cycle solo… / Quiz ›）整行是英文，直接收掉 */
    var rows = document.querySelectorAll(".sr-showcase-row");
    for (var j = 0; j < rows.length; j++) {
      if (KANA.test(rows[j].textContent || "")) continue;
      rows[j].style.display = "none";
    }
    var guides = document.querySelectorAll(".sr-search-guide");
    for (var g = 0; g < guides.length; g++) {
      var gs = guides[g].textContent || "";
      if (/[A-Za-z]{2,}/.test(gs.replace(/[›×]/g, "")) && !KANA.test(gs)) guides[g].style.display = "none";
    }

    var subs = document.querySelectorAll("#map-search-results .sr-sub");
    for (var k = 0; k < subs.length; k++) {
      var st = (subs[k].textContent || "").trim();
      if (!KANA.test(st) && /index|索引/i.test(st)) subs[k].textContent = "索引を準備中…";
    }
  }

  /* ---- 3. 検索結果の英語ラベルを日本語化 ----
     本体会話の locale は "en" のまま描画され、検索ドロップダウンの
     分類タグ・件数・現在地名だけ英語で残る（Figure / 2 events / Now 京都市）。 */
  var KIND = {
    "Figure": "人物", "Event": "史事", "Storyline": "始末", "Quiz": "雅集",
    "Dynasty": "時代", "Regime": "政権", "Era": "年号", "City": "古城",
    "Pass": "要衝", "Landmark": "名所", "Prefecture": "国府",
    "Circuit/Prov": "道", "Poem": "詩", "Book of Songs": "国風",
    "Intersect": "交会", "All Eras": "全時代"
  };
  var MAIN_KANA = {
    "Heian-kyo": "平安京", "Nara": "奈良", "Fujiwara-kyo": "藤原京",
    "Asuka": "飛鳥", "Edo": "江戸", "Osaka": "大坂"
  };
  var EN = /[A-Za-z]{2,}/;
  var CJK = /[\u4e00-\u9fff]/;

  function setText(el, txt) {
    if (!el || (el.textContent || "") === txt) return;
    el.textContent = txt;
  }

  function fixTag(el) {
    var t = (el.textContent || "").trim();
    if (!EN.test(t)) return;
    var parts = t.split(/\s*[·・]\s*/), hit = false;
    for (var i = 0; i < parts.length; i++) {
      if (KIND[parts[i]]) { parts[i] = KIND[parts[i]]; hit = true; }
    }
    if (hit) setText(el, parts.join(" · "));
  }

  function fixSubText(el) {
    var t = el.textContent || "";
    if (!EN.test(t)) return;
    if (/^\s*No matching/i.test(t)) {
      setText(el, "該当する地名・年号・史事はありません");
      return;
    }
    if (/^\s*Keep typing/i.test(t)) {
      setText(el, "入力を続けてください（漢字・かな）");
      return;
    }
    var o = t
      .replace(/(\d+)\s+chronicle\s+events?\b/gi, "史事$1件")
      .replace(/(\d+)\s+chronicle\s+places?\b/gi, "$1地点")
      .replace(/(\d+)\s+events?\b/g, "史事$1件")
      .replace(/(\d+)\s+places?\b/g, "$1地点")
      .replace(/(\d+)\s+stops?\b/g, "$1地点")
      .replace(/^\s*Now\s+/, "現 ");
    if (o !== t) setText(el, o);
  }

  /* ---- 2.5 索引里被国府名污染的条目修正 ----
     gazetteer / city 条目的 titleEn 有若干条被写成了别的令制国府名
     （本能寺 → 山城国府、桶狭间 → 尾張国府…），中日英三语都显示错地方。
     国府名集合取自 SETTLEMENTS_DATA，命中即认作污染，改回本地名。 */
  var JA_GAZ = {
    "严岛": "厳島", "桶狭间": "桶狭間", "长篠": "長篠", "广岛城": "広島城",
    "长崎出岛": "長崎出島", "浦贺": "浦賀", "下关": "下関", "姬路": "姫路",
    "天目山": "天目山", "一乗谷": "一乗谷", "春日山城": "春日山城",
    "本能寺": "本能寺", "宇喜多": "宇喜多", "松山": "松山"
  };

  function toHant(s) {
    var c = window.ZH_HANT_CONV;
    if (c && typeof c.toHant === "function") return c.toHant(s);
    return s;
  }

  function fixIndexNames() {
    var a = window.atlasApp;
    if (!a || !a.searchIndex || !a.searchIndex.length) return;
    var ja = isJa();
    if (a.__srNameFixed === a.searchIndex && a.__srNameJa === ja) return;

    var S = window.SETTLEMENTS_DATA && window.SETTLEMENTS_DATA.nihon;
    var set = {};
    var rows = (S && S.d) || [];
    for (var r = 0; r < rows.length; r++) if (rows[r] && rows[r][0]) set[rows[r][0]] = 1;

    var idx = a.searchIndex, n = 0;
    for (var i = 0; i < idx.length; i++) {
      var e = idx[i];
      if (!e) continue;
      var en = e.titleEn || "", zh = e.titleZh || "";

      /* 国府名污染：名所/古城条目的英文名被写成了别的令制国府 */
      if ((e.kind === "gazetteer" || e.kind === "city") && en && en !== zh && set[en]) {
        e.titleEn = JA_GAZ[zh] || zh;
        if (e.keywords) e.keywords = e.keywords.split(en).join(" ").replace(/\s+/g, " ");
        n++;
        continue;
      }

      /* 日语模式：人物条目还是罗马字（Takenaka Hanbei），换回汉字姓名 */
      if (ja && e.kind === "person" && zh && CJK.test(zh) && !CJK.test(en) && /[A-Za-z]/.test(en)) {
        e.titleEn = toHant(zh);
        n++;
      }
    }
    if (n) a.searchIndex = idx.slice();
    a.__srNameFixed = a.searchIndex;
    a.__srNameJa = ja;
  }

  function localizeResults() {
    if (!isJa()) return;
    fixIndexNames();
    var ul = document.getElementById("map-search-results");
    if (!ul) return;

    var tags = ul.querySelectorAll(".sr-tag");
    for (var i = 0; i < tags.length; i++) fixTag(tags[i]);

    var subs = ul.querySelectorAll(".sr-sub");
    for (var j = 0; j < subs.length; j++) fixSubText(subs[j]);

    var mains = ul.querySelectorAll(".sr-main");
    for (var k = 0; k < mains.length; k++) {
      var m = (mains[k].textContent || "").trim();
      if (!/^[A-Za-z][A-Za-z\- ]+$/.test(m)) continue;
      if (MAIN_KANA[m]) setText(mains[k], MAIN_KANA[m]);
    }
  }

  function tick() {
    patchApp();
    fixIndexNames();
    var inp = document.getElementById("inp-map-search");
    fixInput(inp);
    fixGuide();
    killPending();
    localizeResults();
  }

  function bind() {
    var inp = document.getElementById("inp-map-search");
    if (!inp) { setTimeout(bind, 300); return; }

    patchApp();
    fixInput(inp);
    new MutationObserver(function () { fixInput(inp); })
      .observe(inp, { attributes: true, attributeFilter: ["placeholder"] });

    /* 本体は focus のたびに英語ヒントを書き戻す。この購読は本体より後に付くので
       同じ focus の中で必ず後から走る（属性監視だけに頼らない保険）。 */
    inp.addEventListener("focus", function () {
      setTimeout(function () { fixInput(inp); }, 0);
      setTimeout(function () { fixInput(inp); }, 120);
    }, false);
    inp.addEventListener("blur", function () {
      setTimeout(function () { fixInput(inp); }, 60);
    }, false);
    inp.addEventListener("input", function () { fixInput(inp); }, false);

    var box = document.getElementById("map-search-box") || inp.parentElement;
    if (box) {
      new MutationObserver(function () { fixGuide(); fixInput(inp); killPending(); localizeResults(); })
        .observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }
    var ul = document.getElementById("map-search-results");
    if (ul) {
      new MutationObserver(function () { killPending(); localizeResults(); })
        .observe(ul, { childList: true, subtree: true });
    }
    /* 検索パネルは本体が随時作り直すので、作られた直後に一度だけ拾う
       （文書全体を持続監視すると本体の再描画と噛み合って固まるので、間隔タイマ側で拾う） */

    window.addEventListener("resize", function () { fixInput(inp); }, { passive: true });
    fixGuide();
    killPending();
    fixIndexNames();
    localizeResults();
    setInterval(tick, 500);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
