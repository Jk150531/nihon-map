/* nihon_locale_fix.js — 语言药丸的最终兜底层（v1 · lf1）
   解决三类现场问题：
   1) 平板上偶尔会同时看到「繁」「简」两颗药丸（app.js 的 _refreshLocaleButtons 每次
      applyLocale 都会把它们写回来）→ 这里用 !important 永久只留一颗。
   2) 词典下载慢 / 旧缓存脚本互相覆盖时，nihon_ja.js 的 wire() 没能接管，
      点语言药丸只触发了 app.js 的 en↔zh 静默切换，看起来「点日语没反应」
      → 这里自带一套菜单，保证点一定出三项菜单，且选中一定生效
      （实在拿不到 setMode 就退回 ?lang=xx 整页重载，永不失败）。
   3) 药丸文案与实际语言不一致（显示 EN 但内容是日文等）→ 每 1.4s 校一次。
*/
(function () {
  "use strict";
  if (window.__NIHON_LOCALE_FIX__) return;
  window.__NIHON_LOCALE_FIX__ = true;

  var LABEL = { zh: "简", en: "EN", ja: "日", "zh-tw": "繁" };

  function currentLocale() {
    var de = document.documentElement;
    return de.getAttribute("data-locale") || (de.lang === "ja" ? "ja" : (de.lang === "en" ? "en" : "zh"));
  }

  /* ---------- 1. 只留一颗药丸 ---------- */
  function hideHant() {
    var hant = document.getElementById("act-locale-hant");
    if (!hant) return;
    if (hant.style.getPropertyValue("display") !== "none" ||
        hant.style.getPropertyPriority("display") !== "important") {
      try { hant.style.setProperty("display", "none", "important"); } catch (e) { hant.style.display = "none"; }
    }
    hant.setAttribute("aria-hidden", "true");
    var group = hant.parentElement;
    if (group) group.classList.add("locale-single");
  }

  /* ---------- 2. 文案跟随真实语言 ---------- */
  var TIP = { zh: "语言 / Language / 言語", en: "Switch language · 语言 · 言語", ja: "表示言語の切り替え" };

  function syncLabel() {
    var loc = currentLocale();
    var want = LABEL[loc] || "简";
    var sp = document.getElementById("lbl-locale");
    if (sp && (sp.textContent || "").trim() !== want) sp.textContent = want;
    var btn = document.getElementById("act-locale");
    if (btn && TIP[loc] && btn.title !== TIP[loc]) btn.title = TIP[loc];
  }

  /* ---------- 3. 兜底菜单（复用 #locale-menu 的既有样式） ---------- */
  function closeMenu() {
    var m = document.getElementById("locale-menu");
    if (m) m.remove();
  }

  function openFallback() {
    closeMenu();
    var btn = document.getElementById("act-locale");
    if (!btn) return false;
    var cur = currentLocale();
    var box = document.createElement("div");
    box.id = "locale-menu";
    box.setAttribute("data-fallback", "1");
    var items = [["ja", "日本語"], ["en", "English"], ["zh", "简体中文"]];
    for (var i = 0; i < items.length; i++) {
      (function (code, name) {
        var row = document.createElement("button");
        row.type = "button";
        row.className = "locale-item" + (code === cur ? " is-active" : "");
        var n = document.createElement("span");
        n.className = "li-name";
        n.textContent = name;
        row.appendChild(n);
        row.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          applyMode(code);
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
    return true;
  }

  function applyMode(code) {
    closeMenu();
    if (typeof window.__NIHON_SETMODE__ === "function") {
      var ok = false;
      try { ok = window.__NIHON_SETMODE__(code) === true; } catch (e) { ok = false; }
      if (ok) return;
    }
    /* 最后一招：整页按语言参数重载（一定生效，只是慢）。
       注意站点默认语言是日语，所以中文必须显式写 lang=zh，
       删掉 lang 会掉回日语（这正是「切中文又变回日文」的老坑）。 */
    try {
      var u = new URL(location.href);
      u.searchParams.set("lang", code === "zh" ? "zh" : code);
      u.searchParams.set("_r", Date.now());
      location.replace(u.toString());
    } catch (e) {
      location.href = "?lang=" + (code === "zh" ? "zh" : code);
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!(t && t.closest)) return;
    var pill = t.closest("#act-locale");
    var open = document.getElementById("locale-menu");
    if (pill) {
      /* nihon_ja.js 若已接管，它已经在 capture 阶段开了菜单；这里只补齐它没开的情况 */
      if (!open) {
        e.preventDefault();
        e.stopPropagation();
        var opened = false;
        try { opened = window.__NIHON_LOCALE_OPEN__ ? window.__NIHON_LOCALE_OPEN__() : false; } catch (e2) { opened = false; }
        setTimeout(function () {
          if (!document.getElementById("locale-menu")) openFallback();
        }, 30);
      }
      return;
    }
    if (open && !t.closest("#locale-menu")) closeMenu();
  }, true);

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- 4. 低频自检（便宜：两次 hasAttribute/文本比较） ---------- */
  /* app.js 认为「中文=无 lang 参数」，会把 ?lang=zh 删掉；但本站默认语种是日语，
     URL 一旦丢掉 lang 再刷新就回到日语。这里把中文状态补回 URL，保证刷新不跳。 */
  function pinZhUrl() {
    if (currentLocale() !== "zh") return;
    try {
      var u = new URL(location.href);
      if (u.searchParams.get("lang") === "zh") return;
      u.searchParams.set("lang", "zh");
      history.replaceState(history.state || null, "", u.toString());
    } catch (e) {}
  }

  setInterval(function () {
    hideHant();
    syncLabel();
    pinZhUrl();
  }, 1400);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { hideHant(); syncLabel(); });
  } else { hideHant(); syncLabel(); }
  setTimeout(function () {
    try {
      document.addEventListener("visibilitychange", function () { hideHant(); syncLabel(); });
      new MutationObserver(function () { setTimeout(function () { hideHant(); syncLabel(); }, 40); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ["data-locale", "lang"] });
    } catch (e) {}
  }, 200);
})();
