/* TikTok 扫码弹层：独立实现，不依赖 app.js
   v2（修「点二维码没反应」）：
   1) 绑定改为 document 级委托 —— 按钮节点被别的脚本重建、或点到里面的 svg 都命中；
   2) 二维码图片本身可点，直接开大图（原来只有「大きく表示」按钮能点）；
   3) 弹层打开后自动夹回视口内，窄屏居中，不会飘到屏幕外看着像没反应；
   4) POP / viewer 缺 DOM 时自建，图片加载失败给兜底链接。 */
(function () {
  "use strict";
  var POP = "tiktok-qr-popover", BTN = "act-tiktok-qr", VIEWER = "tiktok-qr-viewer";
  var QR_SRC = "assets/tiktok/tt_card.webp?v=tt1";
  var PROFILE = "https://www.tiktok.com/@jk150531";

  function $(id) { return document.getElementById(id); }

  var S = {
    ja: {
      hint: "TikTok アプリでスキャン<br />開いたらフォローをタップ",
      save: "大きく表示・長押し保存",
      viewer: "長押しで保存 · 右上の ✕ で閉じる",
      open: "TikTok @jk150531 を新しいタブで開く",
      openBtn: "ブラウザで開く ›",
      alt: "TikTok @jk150531 のQRコード",
      fail: "QR 画像を読み込めませんでした。下のリンクから開けます。",
      tip: "QRコードでフォロー"
    },
    zh: {
      hint: "打开 TikTok 扫一扫<br />进入主页后一点即关注",
      save: "查看大图 · 长按保存",
      viewer: "长按图片即可保存 · 点右上角 ✕ 关闭",
      open: "在新标签打开 TikTok @jk150531",
      openBtn: "在浏览器打开 ›",
      alt: "TikTok @jk150531 的二维码",
      fail: "二维码图片没能加载，可直接用下面的链接打开。",
      tip: "扫码关注"
    },
    en: {
      hint: "Scan in the TikTok app,<br />then tap Follow",
      save: "View large · long-press to save",
      viewer: "Long-press to save · close with ✕",
      open: "Open TikTok @jk150531 in a new tab",
      openBtn: "Open in browser ›",
      alt: "QR code for TikTok @jk150531",
      fail: "QR image failed to load. Use the link below instead.",
      tip: "Follow by QR"
    }
  };

  function locale() {
    var l = document.documentElement.getAttribute("data-locale") || document.documentElement.lang || "ja";
    if (/^zh(-tw|-hant)?$/i.test(l)) return "zh";
    if (/^en/i.test(l)) return "en";
    return "ja";
  }
  function t(key) { return S[locale()][key] || S.ja[key]; }

  function ensureDom() {
    var btn = $(BTN);
    if (!btn) return false;
    var pop = $(POP);
    if (!pop) {
      pop = document.createElement("div");
      pop.id = POP;
      pop.className = "tiktok-qr-popover is-hidden";
      pop.setAttribute("role", "dialog");
      pop.innerHTML =
        '<button class="tiktok-qr-close" type="button">×</button>' +
        '<img class="tiktok-qr-card" src="' + QR_SRC + '" alt="" width="196" height="288" decoding="async" />' +
        '<div class="tiktok-qr-hint"></div>' +
        '<button class="tiktok-qr-save" id="act-tiktok-qr-open" type="button"></button>' +
        '<a class="tiktok-qr-link" href="' + PROFILE + '" target="_blank" rel="noopener noreferrer"></a>';
      (document.querySelector("#nav-bar") || document.body).appendChild(pop);
    }
    var img0 = pop.querySelector("img");
    if (img0 && !/tiktok-qr-card/.test(img0.className)) img0.className += " tiktok-qr-card";
    if (!pop.querySelector(".tiktok-qr-link")) {
      var a = document.createElement("a");
      a.className = "tiktok-qr-link";
      a.href = PROFILE;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      pop.appendChild(a);
    }
    if (!$(VIEWER)) {
      var v = document.createElement("div");
      v.id = VIEWER;
      v.className = "tiktok-qr-viewer is-hidden";
      v.innerHTML =
        '<button class="tiktok-qr-viewer-close" type="button">×</button>' +
        '<img src="' + QR_SRC + '" alt="" decoding="async" />' +
        '<div class="tiktok-qr-viewer-hint"></div>';
      document.body.appendChild(v);
    }
    return true;
  }

  function sync() {
    var a = $("act-tiktok");
    if (a) { a.title = t("open"); a.setAttribute("aria-label", t("open")); }
    var b = $(BTN);
    if (b) { b.title = t("tip"); b.setAttribute("aria-label", t("tip")); }
    var h = document.querySelector("#" + POP + " .tiktok-qr-hint");
    if (h && h.getAttribute("data-fail") !== "1") h.innerHTML = t("hint");
    var s = $("act-tiktok-qr-open");
    if (s) s.textContent = t("save");
    var lk = document.querySelector("#" + POP + " .tiktok-qr-link");
    if (lk) lk.textContent = t("openBtn");
    var vh = document.querySelector("#" + VIEWER + " .tiktok-qr-viewer-hint");
    if (vh) vh.textContent = t("viewer");
    var img = document.querySelector("#" + POP + " img");
    if (img) img.setAttribute("alt", t("alt"));
  }

  /* 打开后夹回视口：越界就重定位，窄屏居中 */
  function placePopover() {
    var p = $(POP);
    if (!p || p.classList.contains("is-hidden")) return;
    p.style.left = ""; p.style.right = ""; p.style.transform = "";
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var r = p.getBoundingClientRect();
    if (vw <= 720) {
      p.style.left = "50%";
      p.style.right = "auto";
      p.style.transform = "translateX(-50%)";
    } else if (r.right > vw - 8 || r.left < 8) {
      p.style.left = "auto";
      p.style.right = "16px";
    }
    if (r.bottom > vh - 8) {
      p.style.top = Math.max(8, vh - Math.round(r.height) - 14) + "px";
    }
  }

  function isOpen() {
    var p = $(POP);
    return !!p && !p.classList.contains("is-hidden");
  }

  function open() {
    if (!ensureDom()) { setTimeout(open, 300); return; }
    var p = $(POP);
    var qc = p.querySelector("img.tiktok-qr-card") || p.querySelector("img");
    if (qc && !qc.getAttribute("src")) {
      var qs = qc.getAttribute("data-src");
      if (qs) qc.setAttribute("src", qs);
    }
    p.classList.remove("is-hidden");
    var b = $(BTN);
    if (b) { b.classList.add("is-active"); b.setAttribute("aria-expanded", "true"); }
    sync();
    placePopover();
  }

  function close() {
    var p = $(POP);
    if (!p) return;
    p.classList.add("is-hidden");
    p.style.left = ""; p.style.right = ""; p.style.transform = ""; p.style.top = "";
    var b = $(BTN);
    if (b) { b.classList.remove("is-active"); b.setAttribute("aria-expanded", "false"); }
  }

  function toggle() { isOpen() ? close() : open(); }

  function openViewer() {
    var v = $(VIEWER) || (ensureDom(), $(VIEWER));
    if (!v) return;
    var img = v.querySelector("img");
    if (img) {
      /* 大图是 data-src 懒加载，之前没人把它写进 src，于是弹出来是一张破图 */
      var ds = img.getAttribute("data-src");
      if (ds && img.getAttribute("src") !== ds) img.setAttribute("src", ds);
      if (!img.naturalWidth) {
        img.addEventListener("error", function () {
          var ds2 = img.getAttribute("data-src") || "";
          if (/tt_card_big/.test(ds2)) img.setAttribute("src", QR_SRC);
        }, { once: true });
      }
    }
    v.classList.remove("is-hidden");
  }
  function closeViewer() {
    var v = $(VIEWER);
    if (v) v.classList.add("is-hidden");
  }

  function bind() {
    ensureDom();
    sync();

    /* 委托：按钮被重建、点到子 svg、或者触屏 —— 都走这里 */
    document.addEventListener("click", function (e) {
      var tg = e.target;
      if (!tg || !tg.closest) return;

      if (tg.closest("#" + BTN)) {
        e.preventDefault(); e.stopPropagation();
        toggle();
        return;
      }
      if (tg.closest("#" + POP + " .tiktok-qr-close")) {
        e.preventDefault(); e.stopPropagation(); close(); return;
      }
      if (tg.closest("#act-tiktok-qr-open")) {
        e.preventDefault(); e.stopPropagation(); close(); openViewer(); return;
      }
      /* 直接点二维码图：开大图 */
      if (tg.closest("#" + POP + " .tiktok-qr-card") || tg.tagName === "IMG" && tg.closest("#" + POP)) {
        e.preventDefault(); e.stopPropagation(); close(); openViewer(); return;
      }
      if (tg.closest("#" + POP)) return;         /* 弹层内部空白：保持打开 */
      if (!tg.closest("#" + VIEWER) && isOpen()) close();
    }, true);

    /* 弹层外的遮罩点击关闭大图 */
    document.addEventListener("click", function (e) {
      var v = $(VIEWER);
      if (!v || v.classList.contains("is-hidden")) return;
      if (e.target === v || (e.target.closest && e.target.closest(".tiktok-qr-viewer-close"))) closeViewer();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); closeViewer(); }
    });
    window.addEventListener("resize", placePopover);
    window.addEventListener("scroll", placePopover, { passive: true });

    var pop = $(POP);
    var img = pop && pop.querySelector("img");
    if (img) {
      img.addEventListener("error", function () {
        var h = pop.querySelector(".tiktok-qr-hint");
        if (h) { h.textContent = t("fail"); h.setAttribute("data-fail", "1"); }
        var lk = pop.querySelector(".tiktok-qr-link");
        if (lk) lk.style.fontWeight = "600";
      });
    }
    try {
      new MutationObserver(function () { sync(); placePopover(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "data-locale"] });
    } catch (err) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
