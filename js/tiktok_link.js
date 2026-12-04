/* TikTok 扫码弹层：独立实现，不依赖 app.js */
(function () {
  "use strict";
  var POP = "tiktok-qr-popover", BTN = "act-tiktok-qr", VIEWER = "tiktok-qr-viewer";

  function $(id) { return document.getElementById(id); }

  function t(key) {
    var lang = document.documentElement.lang || "ja";
    var S = {
      ja: {
        hint: "TikTok アプリでスキャン<br />開いたらフォローをタップ",
        save: "大きく表示・長押し保存",
        viewer: "長押しで保存 · 右上の ✕ で閉じる",
        open: "TikTok @jk150531 を新しいタブで開く"
      },
      zh: {
        hint: "打开 TikTok 扫一扫<br />进入主页后一点即关注",
        save: "查看大图 · 长按保存",
        viewer: "长按图片即可保存 · 点右上角 ✕ 关闭",
        open: "在新标签打开 TikTok @jk150531"
      },
      en: {
        hint: "Scan in the TikTok app,<br />then tap Follow",
        save: "View large · long-press to save",
        viewer: "Long-press to save · close with ✕",
        open: "Open TikTok @jk150531 in a new tab"
      }
    };
    var l = lang === "ja" ? "ja" : (lang === "en" ? "en" : "zh");
    return S[l][key];
  }

  function sync() {
    var a = $("act-tiktok");
    if (a) { a.title = t("open"); a.setAttribute("aria-label", t("open")); }
    var h = document.querySelector("#" + POP + " .tiktok-qr-hint");
    if (h) h.innerHTML = t("hint");
    var s = $("act-tiktok-qr-open");
    if (s) s.textContent = t("save");
    var vh = document.querySelector("#" + VIEWER + " .tiktok-qr-viewer-hint");
    if (vh) vh.textContent = t("viewer");
  }

  function open() {
    var p = $(POP);
    if (!p) return;
    p.classList.remove("is-hidden");
    var b = $(BTN);
    if (b) { b.classList.add("is-active"); b.setAttribute("aria-expanded", "true"); }
  }

  function close() {
    var p = $(POP);
    if (!p) return;
    p.classList.add("is-hidden");
    var b = $(BTN);
    if (b) { b.classList.remove("is-active"); b.setAttribute("aria-expanded", "false"); }
  }

  function bind() {
    var b = $(BTN);
    if (!b) { setTimeout(bind, 400); return; }
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      $(POP).classList.contains("is-hidden") ? open() : close();
    });
    var c = document.querySelector("#" + POP + " .tiktok-qr-close");
    if (c) c.addEventListener("click", close);
    var s = $("act-tiktok-qr-open");
    if (s) s.addEventListener("click", function () {
      var v = $("tiktok-qr-viewer");
      var img = v && v.querySelector("img");
      if (img && img.getAttribute("data-src") && !img.getAttribute("src")) {
        img.setAttribute("src", img.getAttribute("data-src"));
      }
      if (v) v.classList.remove("is-hidden");
    });
    var v = $(VIEWER);
    if (v) {
      var vc = v.querySelector(".tiktok-qr-viewer-close");
      if (vc) vc.addEventListener("click", function () { v.classList.add("is-hidden"); });
      v.addEventListener("click", function (e) {
        if (e.target === v) v.classList.add("is-hidden");
      });
    }
    document.addEventListener("click", function (e) {
      if (!e.target.closest || e.target.closest("#tiktok-qr-popover") || e.target.closest("#" + BTN)) return;
      close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); $("tiktok-qr-viewer").classList.add("is-hidden"); }
    });
    sync();
    new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "data-locale"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
