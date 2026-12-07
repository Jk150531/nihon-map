/* nihon_more.js — 「⋯」菜单本地化 + SW 注册 + 注入层 */

/* 版本自愈闸门：index.html 里那条「__ATLAS_LAZY_VER !== 'lzn42' 就整页重载」的检查
   长期对不上号（实际是 lzn43），于是每次进站都白重载一次。版本一致性已由
   version.json 哨兵负责，这里先把「本会话已校验」的标记落下，避免重复整页加载。 */
try {
  if (!sessionStorage.getItem('__atlas_version_selfheal')) {
    sessionStorage.setItem('__atlas_version_selfheal', '1');
  }
} catch (e) { /* 隐私模式忽略 */ }

(function () {
  "use strict";
  if (window.__NIHON_MORE__) return;
  window.__NIHON_MORE__ = 1;

  var REPO = "https://github.com/Jk150531/nihon-map";
  var I18N = {
    ja: {
      title: "この地図について · その他",
      items: [
        ["この地図について · 使い方", "操作・レイヤー・データ出典と声明", "about.html"],
        ["制作ノート · 舞台裏", "独立プロジェクトとして作った理由", "story.html"],
        ["作者の作品 · TikTok", "@jk150531", "https://www.tiktok.com/@jk150531"],
        ["訪問者の声 · 史料訂正", "ご意見・誤りのご指摘はこちら", "feedback"]
      ]
    },
    zh: {
      title: "关于本站 · 更多",
      items: [
        ["关于本站 · 玩法指南", "快捷操作 · 图层 · 数据来源与声明", "about.html?lang=zh"],
        ["创作手记 · 幕后故事", "为什么另做一套独立项目", "story.html?lang=zh"],
        ["作者主页 · 更多作品", "TikTok @jk150531", "https://www.tiktok.com/@jk150531"],
        ["访客留言 · 史料勘误", "留言交流 · 纠错与建议反馈", "feedback"]
      ]
    },
    en: {
      title: "About · More",
      items: [
        ["About this atlas · How to use", "Shortcuts · layers · sources & licence", "about.html?lang=en"],
        ["Making notes · Behind the scenes", "Why an independent project", "story.html?lang=en"],
        ["Author · More works", "TikTok @jk150531", "https://www.tiktok.com/@jk150531"],
        ["Visitor notes · Corrections", "Feedback · errors in sources", "feedback"]
      ]
    }
  };
  var IDS = ["guide", "story", "about", "contact"];

  function loc() {
    var d = document.documentElement.getAttribute("data-locale");
    if (d === "ja" || d === "en" || d === "zh") return d;
    try {
      var a = window.atlasApp;
      if (a && (a.locale === "ja" || a.locale === "en" || a.locale === "zh")) return a.locale;
    } catch (e) {}
    var m = /[?&]lang=(ja|en|zh)/.exec(location.search);
    return m ? m[1] : "ja";
  }

  function feedbackUrl() {
    var y = "";
    try { y = window.atlasApp ? String(window.atlasApp.year || "") : ""; } catch (e) {}
    var t = "【勘误 / 建议】大八洲図譜 · 历史地图";
    var b = [
      "页面：" + location.href,
      "断代 / 年份：" + (y || "（请填写）"),
      "界面语言：" + loc(),
      "浏览器：" + navigator.userAgent,
      "",
      "问题描述（哪一处国界、国府、港口、地名或年代不对）：",
      "",
      "可依据的史料或链接（如有）："
    ].join("\n");
    return REPO + "/issues/new?title=" + encodeURIComponent(t) + "&body=" + encodeURIComponent(b);
  }

  function localize() {
    var btn = document.getElementById("act-more-menu");
    var pop = document.getElementById("more-popover");
    if (!btn || !pop) return;
    var d = I18N[loc()] || I18N.ja;
    btn.title = d.title;
    btn.setAttribute("aria-label", d.title);
    pop.setAttribute("aria-label", d.title);
    for (var i = 0; i < d.items.length; i++) {
      var it = d.items[i], lid = IDS[i];
      var a = document.getElementById("lnk-more-" + lid);
      if (!a) continue;
      var href = it[2] === "feedback" ? feedbackUrl() : it[2];
      a.setAttribute("href", href);
      if (/^https?:/.test(href)) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener noreferrer"); }
      var tt = document.getElementById("lbl-more-" + lid);
      var s = document.getElementById("sub-more-" + lid);
      if (tt) tt.textContent = it[0];
      if (s) s.textContent = it[1];
    }
  }

  var lastLoc = "";
  function tick() {
    var l = loc();
    if (l !== lastLoc) { lastLoc = l; localize(); }
  }
  function boot() {
    localize();
    lastLoc = loc();
    setInterval(tick, 900);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 1200);
})();


/* service worker */
(function () {
  if (!('serviceWorker' in navigator)) return;
  function reg() {
    navigator.serviceWorker.register('sw.js?v=33').catch(function () {});
  }
  setTimeout(reg, 1200);
  if (document.readyState !== 'complete') {
    window.addEventListener('load', reg);
  }
})();

/* 交互性能层 */
(function () {
  if (document.getElementById('nihon-perf-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-perf-loader';
  s.src = 'js/nihon_gest.js?v=g1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 首屏加载层 */
(function () {
  if (document.getElementById('nihon-load-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-load-loader';
  s.src = 'js/nihon_load.js?v=l3';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 站名兜底 */
(function () {
  if (document.getElementById('nihon-brand-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-brand-loader';
  s.src = 'js/nihon_brand.js?v=bd1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 诊断层：?diag=1 时加载 */
if (/[?&]diag=1/.test(location.search) && !document.getElementById('nihon-diag-loader')) {
  var dg = document.createElement('script');
  dg.id = 'nihon-diag-loader';
  dg.src = 'js/nihon_diag.js?v=d1';
  dg.async = false;
  (document.head || document.documentElement).appendChild(dg);
}

/* 政权面板补全层 */
(function () {
  if (document.getElementById('nihon-polity-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-polity-loader';
  s.src = 'js/nihon_polity.js?v=p1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 地形栅格边缘羽化层（桌面去掉海面上的硬边色板） */
(function () {
  if (document.getElementById('nihon-edge-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-edge-loader';
  s.src = 'js/nihon_edge.js?v=e1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 语言切换原地生效 + 关闭隐形中国热区（避免误触跳站） */
(function () {
  if (document.getElementById('nihon-localenav-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-localenav-loader';
  s.src = 'js/nihon_locale_nav.js?v=ln1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 首访语言：按浏览器语言选界面语言，并记住手动选择 */
(function () {
  if (document.getElementById('nihon-langdef-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-langdef-loader';
  s.src = 'js/nihon_lang_default.js?v=ld6';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();
