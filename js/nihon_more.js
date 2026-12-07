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
  s.src = 'js/nihon_gest.js?v=g3';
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

/* 视口兜底：iOS Safari 视口尺寸迟到时的补一次 resize
   现象：iPhone 首屏只画半屏（左半是底板/网格，右半是地形），桌面与安卓不复现。
   原因方向：Safari 在首帧时 innerHeight/innerWidth 还没定稿（地址栏、安全区、
   缩放回弹都会晚一两百毫秒），地图按「当时的视口」算了一次相机与图幅就不再管，
   于是图幅只盖住半个屏幕。
   做法：只在尺寸真的变化时补发 resize（不改变用户缩放，不调复位视图），
   首屏多个时间点兜底，外加旋转与可视视口变化。 */
(function () {
  'use strict';
  if (window.__NI_VIEWFIT__) return;
  window.__NI_VIEWFIT__ = 1;

  var lw = 0, lh = 0, hits = 0;

  function svgEl() {
    try {
      return document.querySelector('#atlas-svg') || (document.querySelector('#camera-rig') && document.querySelector('#camera-rig').ownerSVGElement) ||
        document.querySelector('svg#stage') || document.querySelector('#map svg') || document.querySelector('body > svg');
    } catch (e) { return null; }
  }

  /* 只有真的「图幅没盖满视口」才补这一下：地址栏收起之类的正常变化交给应用自己处理 */
  function underfilled() {
    var s = svgEl();
    if (!s) return true;                       /* 还画不出来，先按需要处理 */
    var r = s.getBoundingClientRect();
    var w = window.innerWidth || 1, h = window.innerHeight || 1;
    return (r.width < w * 0.9) || (r.height < h * 0.9);
  }

  function shot() {
    var w = 0, h = 0;
    try { w = Math.round(window.innerWidth || 0); h = Math.round(window.innerHeight || 0); } catch (e) { return; }
    if (!w || !h) return;
    if (w === lw && h === lh) return;
    var first = !lw;
    lw = w; lh = h;
    if (first) return;                 /* 第一次只是记录基准，不必惊动应用 */
    if (hits >= 3) return;
    if (!underfilled()) return;
    hits++;
    try { window.dispatchEvent(new Event('resize')); } catch (e) { /* 老浏览器忽略 */ }
  }

  window.__NI_VIEWFIT_HITS__ = function () { return hits; };

  function vfBoot() {
    shot();
    [80, 260, 600, 1200, 2400].forEach(function (ms) { setTimeout(shot, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vfBoot);
  else vfBoot();

  window.addEventListener('orientationchange', function () { setTimeout(shot, 260); });
  window.addEventListener('pageshow', function () { setTimeout(shot, 60); });
  if (window.visualViewport) {
    try {
      window.visualViewport.addEventListener('resize', function () {
        /* 只认整体视口变化（键盘/捏合缩放引起的不算） */
        if (Math.abs(window.visualViewport.width - window.innerWidth) > 1) return;
        shot();
      });
    } catch (e) {}
  }
})();

/* 语言切换原地生效 + 关闭隐形中国热区（避免误触跳站） */
(function () {
  if (document.getElementById('nihon-localenav-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-localenav-loader';
  s.src = 'js/nihon_locale_nav.js?v=ln3';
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
