/* 日本站 v262 · 英文 / 日文界面里剩下的中文标签（am3）
   缺口：切到 en，读屏念的还是中文 —— 搜索框「搜事件／国名／人物／年号」、图例「8 项」、
   原文面板的「关闭」、控制条「地图图層与交互模式」、专题索引、俳句接龙、TikTok 二维码；
   ja 界面也还剩一处半中文「地图图層与交互模式」（转换器只换了「地图」两个字）。
   本文件只改 aria-label / title / placeholder 三个属性，不动可见文字、不动数据、不发请求。
   一个语义一条槽位，三种写法互认：en 界面看到中文或日文都换成英文，反之亦然 ——
   首屏 html lang 一开始是默认的 ja，先扫一遍写了日文，切到 en 后要能改写回去。
   已经中英并列的（含 / Switch language）不动，那是刻意的双写。
   性能：只扫下面这些宿主（不扫全文档），DOM 重建用 400ms 去抖，不在 rAF 里做全页查询。 */
(function () {
  "use strict";
  if (window.__NIHON_ARIA_MORE__) return;
  window.__NIHON_ARIA_MORE__ = 1;

  var SLOTS = [
    { zh: ["地图图層与交互模式", "地图图层与交互模式"], ja: "地図レイヤーと操作モード", en: "Map layers and interaction modes" },
    { zh: ["搜事件／国名／人物／年号", "搜索历史事件（如：关原之战）、令制国名、国府与年号"],
      ja: "事件・国名・人物・年号を検索", en: "Search events, provinces, people, era names" },
    { zh: ["关闭"], ja: "閉じる", en: "Close" },
    { zh: ["自动播放 / 暂停（空格）"], ja: "自動再生 / 一時停止（スペース）", en: "Play / pause (Space)" },
    { zh: ["切換至繁體中文"], ja: "繁体字中国語に切り替える", en: "Switch to Traditional Chinese" },
    { zh: ["大八洲図譜 · 静態专题图志索引（断代四篇、事件十三篇、行迹三篇、关隘一篇）"],
      ja: "大八洲図譜 · 静態テーマ図誌の索引（断代四篇・事件十三篇・行跡三篇・関隘一篇）",
      en: "Daiyashu Zufu - index of static thematic maps (4 period maps, 13 events, 3 itineraries, 1 pass)" },
    { zh: ["TikTok QR 大图"], ja: "TikTok QR コード（拡大）", en: "TikTok QR code, enlarged" },
    { zh: ["俳句接龙：我给上两句（五・七），你选第三句（五）"],
      ja: "俳句つなぎ：上の句（五・七）を示します。下の句（五）を選んでください",
      en: "Haiku relay: I give the first two lines (5-7), you choose the third (5)" },
    { zh: ["切換至简体中文", "切换至简体中文"], ja: "簡体字中国語に切り替える", en: "Switch to Simplified Chinese" },
    { zh: ["和楽"], ja: "和楽", en: "Wagaku (Japanese court music)" }
  ];
  var ATTRS = ["aria-label", "title", "placeholder"];
  var HOSTS = "#control-strip,#ni-legend-count,#inp-map-search,#map-search-box,#src-sheet-close,#src-sheet," +
              "#seo-topics-directory,#tiktok-qr-viewer,#tiktok-qr-close,#act-poem-quiz,#ni-hant-pill," +
              "#act-locale-hant,#act-locale,#act-autoplay,#music-pill-group,#atlas-svg";
  var CNT = /^(\d+)\s*(项|項|items?)$/i;

  function lang() {
    var q = (location.search.match(/[?&]lang=([\w-]+)/) || [])[1];
    var h = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    var v = (q || h || "").toLowerCase();
    if (v.indexOf("en") === 0) return "en";
    if (v.indexOf("ja") === 0) return "ja";
    return "zh";
  }

  function pick(slot, L) {
    if (L === "zh") return (slot.zh && slot.zh.length) ? slot.zh[0] : null;
    return slot[L] || null;
  }
  function known(slot, v) {
    if (slot.en === v || slot.ja === v) return true;
    for (var k = 0; k < slot.zh.length; k++) if (slot.zh[k] === v) return true;
    return false;
  }

  function fix(el) {
    if (!el || el.nodeType !== 1) return;
    var L = lang();
    /* zh / zh-tw 归本站自己的转换器管：这里再写一遍会跟它互相覆盖（繁简来回改写会卡死主线程） */
    if (L === "zh") return;
    for (var k = 0; k < ATTRS.length; k++) {
      var a = ATTRS[k], v = el.getAttribute(a);
      if (!v) continue;
      var hit = null;
      for (var i = 0; i < SLOTS.length; i++) {
        if (known(SLOTS[i], v)) { hit = pick(SLOTS[i], L); break; }
      }
      if (!hit) {
        var m = CNT.exec(v);
        if (m) hit = L === "en" ? m[1] + " items" : (L === "ja" ? m[1] + " 項" : m[1] + " 项");
      }
      if (hit && hit !== v) el.setAttribute(a, hit);
    }
  }

  function sweep() {
    var hosts = document.querySelectorAll(HOSTS);
    for (var k = 0; k < hosts.length; k++) {
      fix(hosts[k]);
      var inner = hosts[k].querySelectorAll("[aria-label],[title],[placeholder]");
      for (var j = 0; j < inner.length; j++) fix(inner[j]);
    }
  }

  var timer = 0;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = 0; sweep(); }, 400);
  }

  function boot() {
    sweep();
    setTimeout(sweep, 900);
    setTimeout(sweep, 2400);
    try {
      new MutationObserver(function (recs) {
        for (var k = 0; k < recs.length; k++) {
          var r = recs[k], t = r.target;
          if (r.type === "attributes" && t === document.documentElement && r.attributeName === "lang") { schedule(); return; }
          if (r.type === "attributes" && t && t.nodeType === 1) fix(t);
          else { schedule(); return; }
        }
      }).observe(document.body, {
        subtree: true, childList: true, attributes: true, attributeFilter: ATTRS.concat(["lang"])
      });
    } catch (e) {}
    /* 图例计数这类节点是后建的：到了才挂，挂了就扫一次 */
    function watchHosts() {
      ["ni-legend-count", "control-strip", "map-search-box", "src-sheet", "seo-topics-directory"].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el || el.__niAmWatched) return;
        el.__niAmWatched = 1;
        try {
          new MutationObserver(schedule).observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ATTRS });
        } catch (e) {}
        fix(el);
      });
    }
    watchHosts();
    setTimeout(watchHosts, 1500);
    window.addEventListener("popstate", schedule);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
