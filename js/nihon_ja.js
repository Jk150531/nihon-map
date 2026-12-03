/* 三言語切り替え：簡体字 → English → 日本語（日本語は english 経路を日本語辞書で走らせる） */
(function () {
  "use strict";
  var MODES = ["zh", "en", "ja"];
  var LABEL = { zh: "简", en: "EN", ja: "日" };
  var EN_TABLE = null;
  var mode = null;

  function app() { return window.atlasApp; }

  function ready(a) {
    return a && a.enLocale !== undefined && typeof a.applyLocale === "function";
  }

  function setMode(next) {
    var a = app();
    if (!ready(a)) return false;
    if (!EN_TABLE) {
      EN_TABLE = window.EN_LOCALE && window.EN_LOCALE !== window.JA_LOCALE ? window.EN_LOCALE : window.EN_LOCALE_EN || window.EN_LOCALE;
    }
    mode = next;
    a.searchIndex = null;
    if (next === "ja") {
      if (window.JA_LOCALE) {
        window.EN_LOCALE = window.JA_LOCALE;
        a.enLocale = window.JA_LOCALE;
        a._enDictReady = true;
        a._enLocalePromise = Promise.resolve(window.JA_LOCALE);
      }
      a.locale = "en";
      a.applyLocale();
      document.documentElement.lang = "ja";
      document.documentElement.setAttribute("data-locale", "ja");
    } else if (next === "en") {
      if (EN_TABLE) { window.EN_LOCALE = EN_TABLE; a.enLocale = EN_TABLE; a._enDictReady = true; }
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
    if (btn) {
      btn.textContent = LABEL[next];
      btn.title = "简体 / English / 日本語";
    }
    try { a._syncUrlLangParam && a._syncUrlLangParam(); } catch (e) {}
    try { a.jumpToYear(a.year); } catch (e) {}
    setTimeout(fixHint, 300);
    return true;
  }

  // 地図中央のヒント帯（app.js 内で en 分支のハードコード）を日本語に差し替え
  var HINT_JA = "◆ 都市をタップ · 二千年の歴史 ›";
  function fixHint() {
    var de = document.documentElement;
    if (de.getAttribute("data-locale") !== "ja") return;
    if (de.lang !== "ja") de.lang = "ja";   // applyLocale が書き戻すのを毎回戻す（CSS の ja 規則を効かせる）
    var n = document.querySelector(".cap-hint-text");
    if (n && n.textContent !== HINT_JA) n.textContent = HINT_JA;
  }
  setInterval(fixHint, 900);

  function boot() {
    var a = app();
    if (!ready(a)) { setTimeout(boot, 150); return; }
    EN_TABLE = window.EN_LOCALE;
    // 初期状態はアプリの locale から
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "ja") { setMode("ja"); return; }
    mode = a.locale === "en" ? "en" : "zh";
    var btn = document.getElementById("act-locale");
    if (btn) { btn.textContent = LABEL[mode]; btn.title = "简体 / English / 日本語"; }

    // ?lang=ja を URL に書けるように上書き
    var origSync = a._syncUrlLangParam;
    a._syncUrlLangParam = function () {
      try {
        if (!this.embed && !this._urlSyncArmed && window.history && history.replaceState) {
          var t = new URLSearchParams(location.search);
          if (mode === "ja") t.set("lang", "ja");
          else if (mode === "en") t.set("lang", "en");
          else if (mode === "zh-tw") t.set("lang", "zh-tw");
          else t.delete("lang");
          var s = t.toString();
          var u = (location.pathname || "/") + (s ? "?" + s : "") + (location.hash || "");
          if (u !== location.pathname + location.search + location.hash) history.replaceState(history.state || null, "", u);
        }
      } catch (e) { if (origSync) try { origSync.call(this); } catch (e2) {} }
    };

    // capture で既存ハンドラを止めて三態循環にする
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("#act-locale") : null;
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      var i = MODES.indexOf(mode);
      setMode(MODES[(i + 1) % MODES.length]);
    }, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
