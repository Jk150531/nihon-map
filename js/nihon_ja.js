/* 三語切換：簡体字 → English → 日本語
   日本語は english 経路（locale="en"）を日本語辞書で走らせる。
   辞書は window.JA_LOCALE（js/i18n_ja.js で定義）。 */
(function () {
  "use strict";
  var MODES = ["zh", "en", "ja"];
  var LABEL = { zh: "简", en: "EN", ja: "日" };
  var EN_TABLE = null;
  var mode = "zh";
  var wired = false;

  function app() { return window.atlasApp; }

  function fixHint() {
    var de = document.documentElement;
    if (de.getAttribute("data-locale") !== "ja") return;
    if (de.lang !== "ja") de.lang = "ja";   // applyLocale が lang="en" を書き戻すので毎回戻す
    var n = document.querySelector(".cap-hint-text");
    if (n && n.textContent !== "◆ 都市をタップ · 二千年の歴史 ›") n.textContent = "◆ 都市をタップ · 二千年の歴史 ›";
  }
  setInterval(fixHint, 900);

  function setMode(next) {
    var a = app();
    if (!a || typeof a.applyLocale !== "function") return false;
    mode = next;
    a.searchIndex = null;
    if (next === "ja") {
      if (!window.JA_LOCALE) return false;
      window.EN_LOCALE = window.JA_LOCALE;
      a.enLocale = window.JA_LOCALE;
      a._enDictReady = true;
      a._enLocalePromise = Promise.resolve(window.JA_LOCALE);
      a.locale = "en";
      a.applyLocale();
      document.documentElement.lang = "ja";
      document.documentElement.setAttribute("data-locale", "ja");
    } else if (next === "en") {
      if (!EN_TABLE) { a._enLocalePromise = null; a._enDictReady = false; a.enLocale = null; }
      else { window.EN_LOCALE = EN_TABLE; a.enLocale = EN_TABLE; a._enDictReady = true; }
      a.locale = "en";
      a.applyLocale();
      document.documentElement.lang = "en";
      document.documentElement.setAttribute("data-locale", "en");
    } else {
      if (EN_TABLE) { window.EN_LOCALE = EN_TABLE; a.enLocale = EN_TABLE; a._enDictReady = true; }
      a.locale = "zh";
      a.applyLocale();
      document.documentElement.lang = "zh-CN";
      document.documentElement.setAttribute("data-locale", "zh");
    }
    var btn = document.getElementById("act-locale");
    if (btn) { btn.textContent = LABEL[next]; btn.title = "简体 / English / 日本語"; }
    var inp = document.getElementById("inp-map-search");
    if (inp) {
      if (next === "en") { inp.placeholder = "Search events / provinces / capitals / era"; inp.setAttribute("aria-label", "Search events, provinces, capitals and era names"); }
      else if (next === "ja") { inp.placeholder = "事件・国名・国府・年号を検索"; inp.setAttribute("aria-label", "事件・国名・国府・年号を検索"); }
      else { inp.placeholder = "搜事件 / 国名 / 国府 / 年号"; inp.setAttribute("aria-label", "搜索历史事件（如：关原之战）、令制国名、国府与年号"); }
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
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("#act-locale") : null;
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      var i = MODES.indexOf(mode);
      setMode(MODES[(i + 1) % MODES.length]);
    }, true);
  }

  function afterReady() {
    var a = app();
    EN_TABLE = EN_TABLE || window.EN_LOCALE || null;
    var q = null;
    try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    wire(a);
    if (q === "ja" && window.JA_LOCALE) { setMode("ja"); return; }
    mode = a.locale === "en" ? "en" : "zh";
    var btn = document.getElementById("act-locale");
    if (btn) { btn.textContent = LABEL[mode]; btn.title = "简体 / English / 日本語"; }
  }

  function boot() {
    var a = app();
    if (!a || typeof a.applyLocale !== "function" || typeof a.jumpToYear !== "function") {
      setTimeout(boot, 150); return;
    }
    if (!window.EN_LOCALE) {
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
})();
