/* 日本站 v259–v260 · 两个浮层的名字、语种与焦点（da2）
   缺口（不是功能，是键盘与读屏）：
   ① #milestone-balloon 标着 role="dialog" aria-live="polite"，却没有任何可访问名 —— axe 报
      aria-dialog-name 1；读屏只念「对话框」，不说是哪一场史事。参考站的气泡是有标题的。
   ② #src-sheet 自称 role="dialog" aria-modal="true"，可打开时焦点还留在「史 · 原文 ›」按钮上，
      键盘用户按 Tab 会一路走到背后的地图与右栏；关闭后又落到 <body>，回不到刚点的按钮。
   这里只补这两件事：气泡给名字（取 .ep-text 的史事名），原文面板打开把焦点送进去、
   Tab 关在面板里、关闭后把焦点还回触发按钮。不动样式、不动主包、不新增请求。
   节点会被主包整块代换（v255 踩过），所以观察器之外还有一个 400ms 的接管检查。 */
(function () {
  "use strict";
  if (window.__NI_DLG_A11Y__) return;
  window.__NI_DLG_A11Y__ = 1;

  var RET = null;            /* 打开原文面板前的焦点元素 */
  var sheetOpen = false;

  function isHidden(el) {
    return !el || el.classList.contains("is-hidden");
  }

  /* ---------- ① 史事气泡的可访问名 ---------- */
  function labelBalloon() {
    var bl = document.getElementById("milestone-balloon");
    if (!bl) return;
    var t = bl.querySelector(".ep-text");
    var name = t ? String(t.textContent || "").replace(/\s+/g, " ").trim() : "";
    if (!name) {
      /* 气泡里没有史事名（首帧还没画完）时别留一个空名字 */
      if (bl.getAttribute("aria-label") === "") bl.removeAttribute("aria-label");
      return;
    }
    if (bl.getAttribute("aria-label") !== name) bl.setAttribute("aria-label", name);
  }

  /* ---------- ② 原文面板的焦点 ---------- */
  function focusables(root) {
    if (!root) return [];
    var list = root.querySelectorAll(
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    );
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.getClientRects().length) out.push(e);
    }
    return out;
  }

  function ensureCard(s) {
    var card = s && s.querySelector(".src-sheet-card");
    if (!card) return null;
    /* 面板正文是 overflow:auto 的滚动区；没有 tabindex 的滚动区键盘进不去（WCAG 2.1.1） */
    if (!card.hasAttribute("tabindex")) card.setAttribute("tabindex", "0");
    return card;
  }

  /* 面板名与关闭名：这两个是 aria-label，ja / zh-tw 都被包内的逐字转换弄成了半简半繁
     （实测 ja 出「史書原文与白话対読」「関闭原文浮層」），开面板时按当前语种直接写死。 */
  var SHEET_LBL = {
    "zh": ["史书原文与白话对读", "关闭原文浮层"],
    "zh-tw": ["史書原文與白話對讀", "關閉原文浮層"],
    "ja": ["史書原文と現代語訳", "原文パネルを閉じる"],
    "en": ["Primary source and English translation", "Close the source panel"]
  };

  function curLang() {
    var l = "";
    try { l = (document.documentElement.getAttribute("lang") || "").toLowerCase(); } catch (e) {}
    if (!l) { try { l = (new URLSearchParams(location.search).get("lang") || "").toLowerCase(); } catch (e) {} }
    if (/^zh[-_]?(tw|hk|mo|hant)/.test(l)) return "zh-tw";
    if (/^ja/.test(l)) return "ja";
    if (/^en/.test(l)) return "en";
    return "zh";
  }

  function labelSheet() {
    var s = document.getElementById("src-sheet");
    if (!s) return;
    var pair = SHEET_LBL[curLang()] || SHEET_LBL.zh;
    if (s.getAttribute("aria-label") !== pair[0]) s.setAttribute("aria-label", pair[0]);
    var c = document.getElementById("src-sheet-close");
    if (c && c.getAttribute("aria-label") !== pair[1]) c.setAttribute("aria-label", pair[1]);
  }

  function onShown() {
    if (sheetOpen) return;
    sheetOpen = true;
    var s = document.getElementById("src-sheet");
    ensureCard(s);
    labelSheet();
    var a = document.activeElement;
    RET = (s && a && s.contains(a)) ? null : a;
    /* 焦点落在面板正文上，读屏会先念整段；只有关闭按钮时再退到按钮 */
    var first = s.querySelector(".src-sheet-card") || s.querySelector("#src-sheet-close") || focusables(s)[0] || s;
    try { first.focus({ preventScroll: true }); } catch (e) { try { first.focus(); } catch (e2) {} }
  }

  function restorable(el) {
    return !!(el && el !== document.body && document.contains(el) && el.getClientRects().length);
  }

  function put(el) {
    if (!el) return false;
    if (!el.hasAttribute("tabindex") && el.tagName !== "BUTTON" && el.tagName !== "A") el.setAttribute("tabindex", "-1");
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { return false; } }
    return document.activeElement === el;
  }

  /* Esc 会连着气泡一起收掉：先把焦点还给「原文」，气泡一消失就退回右栏那一行 */
  function vis(el) {
    if (!el || el === document.body || !document.contains(el)) return false;
    if (!el.getClientRects().length) return false;
    var cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0";
  }

  /* 手机上右栏是抽屉，列表行不在视口里 —— 那就退到打开抽屉的那个按钮 */
  function rowTarget() {
    var row = document.querySelector("#milestone-list li.is-current") || document.querySelector("#milestone-list li");
    if (vis(row)) return row;
    var m = document.getElementById("act-mobile-chronicle");
    return vis(m) ? m : null;
  }

  function settleToRow(prev) {
    var n = 0;
    (function step() {
      if (vis(prev)) { if (n++ < 8) setTimeout(step, 140); return; }
      var t = rowTarget();
      if (t) put(t);
    })();
  }

  function onHidden() {
    if (!sheetOpen) return;
    sheetOpen = false;
    var r = RET; RET = null;
    if (restorable(r) && put(r)) { settleToRow(r); return; }
    /* 关面板通常把气泡一起收掉，这时原点已经不在了：退到气泡上的「原文」，
       再不行就退回右栏那一条「当前史事」——焦点必须落在打开它的那条线上。 */
    var btn = document.querySelector("#milestone-balloon .ep-src-btn");
    if (restorable(btn) && put(btn)) { settleToRow(btn); return; }
    var t = rowTarget();
    if (t) put(t);
  }

  /* Tab 关在面板里：aria-modal 说了「模态」，就得真的挡住 Tab */
  function onKey(ev) {
    if (!sheetOpen || ev.key !== "Tab") return;
    var s = document.getElementById("src-sheet");
    if (isHidden(s)) return;
    var f = focusables(s);
    if (!f.length) { ev.preventDefault(); return; }
    var a = document.activeElement;
    var inside = s.contains(a);
    if (!inside) { ev.preventDefault(); f[0].focus(); return; }
    var i = f.indexOf(a);
    if (ev.shiftKey && (i <= 0)) { ev.preventDefault(); f[f.length - 1].focus(); }
    else if (!ev.shiftKey && (i === f.length - 1)) { ev.preventDefault(); f[0].focus(); }
  }

  /* ---------- 观察器 + 代换兜底 ---------- */
  var blWatched = null, sheetWatched = null;

  function watch() {
    labelSheet();
    var bl = document.getElementById("milestone-balloon");
    if (bl && bl !== blWatched) {
      blWatched = bl;
      try {
        new MutationObserver(labelBalloon).observe(bl, { childList: true, subtree: true, characterData: true });
      } catch (e) {}
      labelBalloon();
    }
    var s = document.getElementById("src-sheet");
    if (s && s !== sheetWatched) {
      sheetWatched = s;
      try {
        new MutationObserver(function () { if (isHidden(s)) onHidden(); else onShown(); })
          .observe(s, { attributes: true, attributeFilter: ["class"] });
      } catch (e) {}
      if (isHidden(s)) onHidden(); else onShown();
    }
  }

  function boot() {
    watch();
    document.addEventListener("keydown", onKey, true);
    /* 主包 1–4 秒重建右栏与气泡；这里只做「节点是否被换掉」的轻量检查 */
    var t = 0;
    var tick = function () {
      watch();
      t++;
      if (t < 12) setTimeout(tick, 400);
    };
    setTimeout(tick, 400);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
