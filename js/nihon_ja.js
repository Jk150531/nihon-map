/* 三語切換：簡体字 → English → 日本語
   日本語は english 経路（locale="en"）を日本語辞書で走らせる。
   辞書は window.JA_LOCALE（js/i18n_ja.js で定義）。 */
(function () {
  "use strict";
  var MODES = ["ja", "en", "zh"];
  var LABEL = { zh: "简", en: "EN", ja: "日" };
  var EN_TABLE = null;
  var mode = "zh";
  var wired = false;

  function app() { return window.atlasApp; }

  /* 史事同年重複の整理：年キー辞書（dynasty:year）は同年複数史事を同じ日本語に
     畳んでしまう。同一「年＋見出し」が二度目以降に出たら行を隠す（index は保つ）。 */
  function dedupeChronicle() {
    if (document.documentElement.getAttribute("data-locale") !== "ja") return;
    var list = document.getElementById("milestone-list");
    if (!list || !list.children) return;
    var seen = {}, ch = list.children;
    for (var i = 0; i < ch.length; i++) {
      var li = ch[i];
      var t = (li.textContent || "").replace(/\s+/g, " ").trim();
      var key = t.replace(/[\s\u3000]/g, "");
      if (!key) continue;
      if (seen[key]) { if (li.style.display !== "none") li.style.display = "none"; }
      else { seen[key] = 1; if (li.style.display === "none") li.style.display = ""; }
    }
  }
  function fixHint() {
    var de = document.documentElement;
    if (de.getAttribute("data-locale") !== "ja") return;
    if (de.lang !== "ja") de.lang = "ja";   // applyLocale が lang="en" を書き戻すので毎回戻す
    var n = document.querySelector(".cap-hint-text");
    if (n && n.textContent !== "◆ 都市をタップ · 二千年の歴史 ›") n.textContent = "◆ 都市をタップ · 二千年の歴史 ›";
    // 日文模式：app 硬编码的 "Strategic Passes" 改为「名所・関所」（只改文本节点，保留图标）
    var ents = document.querySelectorAll(".key-corridors-grid .key-entry");
    for (var ei = 0; ei < ents.length; ei++) {
      var box = ents[ei];
      for (var ni2 = 0; ni2 < box.childNodes.length; ni2++) {
        var tx2 = box.childNodes[ni2];
        if (tx2.nodeType === 3 && tx2.nodeValue.indexOf("Strategic Passes") >= 0) {
          tx2.nodeValue = tx2.nodeValue.replace("Strategic Passes", "名所・関所");
        }
      }
    }
    // 日文模式：阶段条的 "Stage 1/2" 改为「第 1/2 期」
    var heads = document.querySelectorAll("#phase-lower .pl-head, #map-key .key-phase-bar span");
    for (var i = 0; i < Math.min(heads.length, 4); i++) {
      var el = heads[i];
      var tx = el.textContent || "";
      if (tx.indexOf("Stage ") >= 0) {
        el.textContent = tx.replace(/\s*Stage\s*(\d+)\s*\/\s*(\d+)/g, "第 $1/$2 期").replace(/・/g, "·").replace(/·\s*/g, "· ").replace(/\s+/g, " ").trim();
      }
    }
    // 日文模式：辞書に無い HTML 直書きボタン（再描画で中国語へ戻るもの）
    var rb = document.getElementById("lbl-reset-camera");
    if (rb && rb.textContent !== "視点を戻す") rb.textContent = "視点を戻す";
    var rBtn = document.getElementById("act-reset-camera");
    if (rBtn && rBtn.title !== "視点を戻す") rBtn.title = "視点を戻す";
    var tp = document.getElementById("lbl-toggle-pane");
    if (tp && tp.textContent !== "全図") tp.textContent = "全図";
    var tBtn = document.getElementById("act-toggle-pane");
    if (tBtn) {
      var tt = "編年側欄を畳む・開く（全画面）";
      if (tBtn.title !== tt) { tBtn.title = tt; tBtn.setAttribute("aria-label", "編年側欄を畳む・開く"); }
    }
  }
  /* 兜底轮询：频率压低（原来 900/500ms 两次全表扫描，骁龙 860 级别的平板上
     是持续掉帧的主要来源之一）。真正的刷新由渲染事件驱动（见 nihon_perf.js）。 */
  setInterval(function () { if (!window.__PERF_BUSY__) { fixHint(); dedupeChronicle(); } }, 1800);
  setInterval(function () {
    var de = document.documentElement;
    var lg = de.getAttribute("data-locale");
    if (lg === "en" || lg === "ja" || lg === "zh") curMode = lg;
    var sp = document.getElementById("lbl-locale");
    if (!sp || sp.textContent !== LABEL[curMode]) setLabel(curMode);
  }, 1400);

  var MENU_ID = "locale-menu";
  var curMode = "zh";

  function setLabel(m) {
    var btn = document.getElementById("act-locale");
    if (!btn) return;
    for (var ci = btn.childNodes.length - 1; ci >= 0; ci--) {
      var nd = btn.childNodes[ci];
      if (nd.nodeType === 3 && nd.textContent.trim()) btn.removeChild(nd);
    }
    var sp = document.getElementById("lbl-locale");
    if (!sp) {
      sp = document.createElement("span");
      sp.id = "lbl-locale";
      btn.appendChild(sp);
    }
    sp.textContent = LABEL[m];
  }

  function closeMenu() {
    var m = document.getElementById(MENU_ID);
    if (m) m.remove();
  }

  function openMenu() {
    closeMenu();
    var btn = document.getElementById("act-locale");
    if (!btn) return;
    var box = document.createElement("div");
    box.id = MENU_ID;
    var items = [["ja", "日本語"], ["en", "English"], ["zh", "简体中文"]];
    for (var i = 0; i < items.length; i++) {
      (function (code, name) {
        var row = document.createElement("button");
        row.type = "button";
        row.className = "locale-item" + (code === curMode ? " is-active" : "");
        var n = document.createElement("span");
        n.className = "li-name";
        n.textContent = name;
        row.appendChild(n);
        row.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          setMode(code);
        });
        box.appendChild(row);
      })(items[i][0], items[i][1]);
    }
    document.body.appendChild(box);
    var r = btn.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var bw = box.offsetWidth, bh = box.offsetHeight;
    var left = Math.min(Math.max(8, Math.round(r.left)), Math.max(8, vw - bw - 8));
    var top = Math.round(r.bottom + 6);
    if (top + bh > vh - 8) top = Math.max(8, Math.round(r.top - bh - 6));
    box.style.left = left + "px";
    box.style.top = top + "px";
    box.style.right = "auto";
  }

  function toggleMenu() {
    if (document.getElementById(MENU_ID)) closeMenu();
    else openMenu();
  }

  function setMode(next) {
    var a = app();
    if (!a || typeof a.applyLocale !== "function") return false;
    /* 离开日语时走一次干净的整页重载：
       日语层（ja_final / bio_ja / ja_native …）是把日文「烧进」数据与 DOM 的，
       同页面内切回中文/英文会残留日文（实测列表与编年栏仍是大段假名）。
       重载最可靠，且带 ?year= 保住当前年份。 */
    /* 只认应用真正落定的 data-locale（index.html 静态的 lang="ja" 开机就在，
       用它判断会在 ?lang=zh 的页面首启时误触发重载、变成死循环）。 */
    var wasJa = document.documentElement.getAttribute("data-locale") === "ja";
    if (wasJa && next !== "ja") {
      try {
        var url = new URL(location.href);
        if (next === "en") url.searchParams.set("lang", "en");
        else url.searchParams.set("lang", "zh");
        var y = Number(a.year || 0);
        if (y) url.searchParams.set("year", String(y));
        url.searchParams.set("_r", String(Date.now()));
        closeMenu();
        location.replace(url.toString());
        return true;
      } catch (eR) { /* 重载不可用时退回原地切换，后面还有 restore+applyLocale 兜底 */ }
    }
    mode = next;
    curMode = next;
    a.searchIndex = null;
    if (next === "ja") {
      if (!window.JA_LOCALE) { setLabel(next); closeMenu(); return false; }
      window.EN_LOCALE = window.JA_LOCALE;
      a.enLocale = window.JA_LOCALE;
      a._enDictReady = true;
      a._enLocalePromise = Promise.resolve(window.JA_LOCALE);
      a.locale = "en";
      /* applyLocale 内部可能因数据层异常抛错；无论成败都必须落定语言状态，
         否则「切回日本語」会静默失败、按钮看起来没反应。 */
      try { a.applyLocale(); } catch (eJ) { try { console.warn("applyLocale(ja) failed", eJ); } catch (x) {} }
      document.documentElement.lang = "ja";
      document.documentElement.setAttribute("data-locale", "ja");
    } else if (next === "en") {
      if (typeof window.__NIHON_RESTORE_ZH__ === "function") { try { window.__NIHON_RESTORE_ZH__(); } catch (e) {} }
      if (!EN_TABLE) { a._enLocalePromise = null; a._enDictReady = false; a.enLocale = null; }
      else { window.EN_LOCALE = EN_TABLE; a.enLocale = EN_TABLE; a._enDictReady = true; }
      a.locale = "en";
      try { a.applyLocale(); } catch (eE) { try { console.warn("applyLocale(en) failed", eE); } catch (x) {} }
      document.documentElement.lang = "en";
      document.documentElement.setAttribute("data-locale", "en");
    } else {
      if (typeof window.__NIHON_RESTORE_ZH__ === "function") { try { window.__NIHON_RESTORE_ZH__(); } catch (e) {} }
      if (EN_TABLE) { window.EN_LOCALE = EN_TABLE; a.enLocale = EN_TABLE; a._enDictReady = true; }
      a.locale = "zh";
      try { a.applyLocale(); } catch (eZ) { try { console.warn("applyLocale(zh) failed", eZ); } catch (x) {} }
      document.documentElement.lang = "zh-CN";
      document.documentElement.setAttribute("data-locale", "zh");
    }
    var btn = document.getElementById("act-locale");
    if (btn) { btn.title = "语言 / Language / 言語"; }
    /* 属性文案（aria-label / title / placeholder）本地化；切回 en 时先写回源英文 */
    try {
      if (next === "en" && window.__NIHON_ARIA_RESTORE__) window.__NIHON_ARIA_RESTORE__();
      else if (window.__NIHON_ARIA_TICK__) setTimeout(window.__NIHON_ARIA_TICK__, 60);
    } catch (e) {}
    setLabel(next);
    closeMenu();
    var inp = document.getElementById("inp-map-search");
    if (inp) {
      if (next === "en") { inp.placeholder = "Search events / provinces / capitals / era"; inp.setAttribute("aria-label", "Search events, provinces, capitals and era names"); }
      else if (next === "ja") { inp.placeholder = "事件・国名・国府・年号を検索"; inp.setAttribute("aria-label", "事件・国名・国府・年号を検索"); }
      else { inp.placeholder = "搜事件 / 国名 / 国府 / 年号"; inp.setAttribute("aria-label", "搜索历史事件（如：关原之战）、令制国名、国府与年号"); }
    }
    if (next === "ja") {
      /* 音楽ボタンなど、辞書に無いラベルの日本語化 */
      var lblMusic = document.getElementById("lbl-music");
      if (lblMusic) lblMusic.textContent = "雅楽";
      var actMusic = document.getElementById("act-music");
      if (actMusic) actMusic.title = "雅楽を再生 / 停止（笙・篳篥・龍笛・尺八・箏・三味線・太鼓、全十二曲）";
      var lblPoem = document.getElementById("lbl-poem-quiz");
      if (lblPoem) lblPoem.textContent = "俳句つなぎ";
      fixHint();
    }

    var sup = document.querySelector("details.disclaimer-box summary");
    var disc = document.getElementById("txt-disclaimer");
    if (next === "en") {
      if (sup) sup.textContent = "About this deployment & data licence";
      if (disc) disc.textContent = "Provincial boundaries are derived from the Historic Province and District Boundaries dataset and are schematic historical divisions, not surveyed modern borders. Relief shading is generated from AWS Terrain Tiles (SRTM / GMTED / ETOPO public elevation data).";
    } else if (next === "ja") {
      if (sup) sup.textContent = "本配備の説明とデータ許諾";
      if (disc) disc.textContent = "令制国の境界は『旧国・旧郡境界データセット』を加工した歴史行政区画の模式図であり、現代の測量境界ではありません。地形の陰影は AWS Terrain Tiles（SRTM／GMTED／ETOPO の公開標高データ）から生成しています。";
    } else {
      if (sup) sup.textContent = "本部署说明与数据许可";
      if (disc) disc.textContent = "令制国界为『旧国・旧郡境界データセット』加工所得，属历史行政区分示意，非现代测绘边界。地形晕渲据 AWS Terrain Tiles（SRTM／GMTED／ETOPO 合成）公开高程数据。";
    }
    try { a._syncUrlLangParam && a._syncUrlLangParam(); } catch (e) {}
    try { a.jumpToYear(a.year); } catch (e) {}
    setTimeout(fixHint, 300);
    return true;
  }

  function wire(a) {
    if (wired) return;
    wired = true;
    // 元の URL 同期（lang=en）を ja 対応版に差し替え
    var origSync = a._syncUrlLangParam;
    a._syncUrlLangParam = function () {
      try {
        if (!this.embed && !this._urlSyncArmed && window.history && history.replaceState) {
          var t = new URLSearchParams(location.search);
          if (mode === "ja") t.set("lang", "ja");
          else if (mode === "en") t.set("lang", "en");
          else t.delete("lang");
          var s = t.toString();
          var u = (location.pathname || "/") + (s ? "?" + s : "") + (location.hash || "");
          if (u !== location.pathname + location.search + location.hash) history.replaceState(history.state || null, "", u);
        }
      } catch (e) { if (origSync) { try { origSync.call(this); } catch (e2) {} } }
    };
    // capture で既存ハンドラを止め、三態循環
    // 繁/简按钮：只保留简体，隐藏繁体按钮
    var hant = document.getElementById("act-locale-hant");
    if (hant) {
      /* !important：app.js 的 _refreshLocaleButtons 会在每次 applyLocale 后把这颗药丸
         的文案改回「简／繁」，视觉上就是「日英药丸旁边又多出一颗繁简按钮」。 */
      try { hant.style.setProperty("display", "none", "important"); } catch (eH) { hant.style.display = "none"; }
      hant.setAttribute("aria-hidden", "true");
      hant.setAttribute("tabindex", "-1");
    }
    var pill = document.getElementById("act-locale");
    if (pill && pill.parentElement) pill.parentElement.classList.add("locale-single");

    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("#act-locale") : null;
      if (el) {
        e.preventDefault();
        e.stopPropagation();
        toggleMenu();
        return;
      }
      if (!(e.target && e.target.closest && e.target.closest("#" + MENU_ID))) closeMenu();
    }, true);

    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  function wantLang() {
    var q = null;
    try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    if (q === "ja" || q === "en" || q === "zh" || q === "zh-tw") return q;
    /* 既定は日本語。過去版が localStorage に残した言語を一度だけ消して既定に戻す */
    try { localStorage.removeItem("atlas-locale"); } catch (e) {}
    return "ja";
  }

  function afterReady() {
    var a = app();
    EN_TABLE = EN_TABLE || window.EN_LOCALE || null;
    wire(a);
    var want = wantLang();
    if (want === "ja" && window.JA_LOCALE) { setMode("ja"); return; }
    if (want === "en") { setMode("en"); return; }
    if (want === "zh" || want === "zh-tw") { setMode("zh"); return; }
    mode = a.locale === "en" ? "en" : "zh";
    var btn = document.getElementById("act-locale");
    if (btn) { btn.textContent = LABEL[mode]; btn.title = "日本語 / English / 简体"; }
  }

  function boot() {
    var a = app();
    if (!a || typeof a.applyLocale !== "function" || typeof a.jumpToYear !== "function") {
      setTimeout(boot, 150); return;
    }
    /* 先把语言药丸接管好：词典（尤其英语）下载慢时，菜单与三语切换必须照常可用，
       否则平板上会出现「点语言没反应 / 繁简双药丸」的半接管状态。 */
    try { wire(a); } catch (eW) { try { console.warn("wire failed", eW); } catch (x0) {} }
    /* 默认/指定日语时不必等英语词典（日文词典是本地内联的），否则会被外部请求拖慢首屏 */
    if (!window.EN_LOCALE && !(window.JA_LOCALE && wantLang() === "ja")) {
      if (typeof a._ensureEnglishLocale === "function") {
        a._ensureEnglishLocale().then(function () {
          EN_TABLE = window.EN_LOCALE || null;
          afterReady();
        }).catch(function () { setTimeout(boot, 300); });
        return;
      }
      setTimeout(boot, 200); return;
    }
    afterReady();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* 对外暴露：语言层万一没能 boot（词典请求卡住、旧缓存脚本互相覆盖），
     后面的 nihon_locale_fix.js 也能直接接管菜单，保证「点语言一定出菜单」。 */
  window.__NIHON_LOCALE_OPEN__ = function () { try { openMenu(); return true; } catch (e) { return false; } };
  window.__NIHON_SETMODE__ = function (m) { try { return setMode(m); } catch (e) { return false; } };
  window.__NIHON_LOCALE_MODE__ = function () { return curMode; };
  window.__NIHON_LOCALE_LABEL__ = function (m) { return LABEL[m] || LABEL.zh; };
})();
