/* 日本站 · 属性文案本地化（aria-label / title / placeholder / alt）
   问题：index.html 里大量 aria-label / title 是英文硬编码（"Back to home"、
   "Historical Atlas of China"、播放速度、时间轴裁切…），ja/zh 模式下屏幕阅读器
   与悬浮提示仍是英文；窄屏两个动态按钮（图例折叠、史志·事件）由 app.js 用
   this.locale==="en" 分支写成英文，ja 走 en 路径后也漏成英文。
   本文件只改文案，不碰数据与交互；en 模式不处理。 */
(function () {
  "use strict";
  if (window.__NIHON_ARIA_I18N__) return;
  window.__NIHON_ARIA_I18N__ = true;

  var JA = [
    [/^Back to home$/i, "ホームへ戻る"],
    [/^Toggle map layers$/i, "レイヤーの表示切替"],
    [/^Map layers$/i, "レイヤー"],
    [/^Historical Atlas of China$/i, "日本歴史地図"],
    [/^Quick search for historical/i, "人物・地名・国名・年号の検索"],
    [/^Hover to highlight/i, "ホバーで強調 · クリックで勢力解説"],
    [/^Historical era details$/i, "時代の解説"],
    [/^Map territory, city, or river course/i, "この年の疆域・都市・河川の変化"],
    [/^Historical timeline$/i, "歴史年表"],
    [/^Play$/i, "再生"],
    [/^Playback speed 1× \(click to cycle/i, "再生速度 1×（クリックで 0.5×／1×／2×／4×）"],
    [/^Playback speed 1×$/i, "再生速度 1×"],
    [/^Year slider$/i, "年スライダー"],
    [/^Drag left edge inward/i, "左端を内側へドラッグして年表を裁断・拡大（ダブルクリックで復帰）· 250—1912"],
    [/^Drag right edge inward/i, "右端を内側へドラッグして年表を裁断・拡大（ダブルクリックで復帰）· 250—1912"],
    [/^Previous historical stage/i, "前の時代・事件ノード（←）· Shift+← で十年戻る"],
    [/^Next historical stage/i, "次の時代・事件ノード（→）· Shift+→ で十年進む"],
    [/^Previous historical node$/i, "前の歴史ノード"],
    [/^Next historical node$/i, "次の歴史ノード"],
    [/^Enter year/i, "年を入力（紀元前は負数）"],
    [/^Next piece$/i, "次の一節"],
    [/^Ancient Place Quiz$/i, "古地名あて"],
    [/^Exit quiz$/i, "クイズを終了"],
    [/^Place administrative genealogy$/i, "国府・郡郷の沿革"],
    [/^Expand \/ collapse genealogy panel$/i, "沿革パネルの開閉"],
    [/^Historical route overlay$/i, "歴史の道筋"],
    [/^Quick start guide$/i, "操作ガイド"],
    [/^Close$/i, "閉じる"],
    [/^Historical Dynasties, Person Chronicles/i, "時代・人物・名所の索引"],
    [/^Great Wall/i, "長城・大運河・シルクロード"]
  ];

  var ZH = [
    [/^Back to home$/i, "返回首页"],
    [/^Toggle map layers$/i, "图层显隐"],
    [/^Map layers$/i, "图层"],
    [/^Historical Atlas of China$/i, "日本历史地图"],
    [/^Quick search for historical/i, "人物、地名、国名、年号搜索"],
    [/^Hover to highlight/i, "悬停高亮 · 点击查看该势力沿革"],
    [/^Historical era details$/i, "时代详情"],
    [/^Map territory, city, or river course/i, "该年的疆域、城市与河道变化"],
    [/^Historical timeline$/i, "历史时间轴"],
    [/^Play$/i, "播放"],
    [/^Playback speed 1× \(click to cycle/i, "播放速度 1×（点击循环 0.5×／1×／2×／4×）"],
    [/^Playback speed 1×$/i, "播放速度 1×"],
    [/^Year slider$/i, "年份滑块"],
    [/^Drag left edge inward/i, "向内拖动左缘裁切放大时间轴（双击恢复全览）· 250—1912"],
    [/^Drag right edge inward/i, "向内拖动右缘裁切放大时间轴（双击恢复全览）· 250—1912"],
    [/^Previous historical stage/i, "上一历史阶段／事件节点（←）· Shift+← 退十年"],
    [/^Next historical stage/i, "下一历史阶段／事件节点（→）· Shift+→ 进十年"],
    [/^Previous historical node$/i, "上一历史节点"],
    [/^Next historical node$/i, "下一历史节点"],
    [/^Enter year/i, "输入年份（公元前用负数）"],
    [/^Next piece$/i, "下一则"],
    [/^Ancient Place Quiz$/i, "古地名寻址"],
    [/^Exit quiz$/i, "退出寻址"],
    [/^Place administrative genealogy$/i, "政区沿革"],
    [/^Expand \/ collapse genealogy panel$/i, "沿革面板开合"],
    [/^Historical route overlay$/i, "历史行迹"],
    [/^Quick start guide$/i, "新手引导"],
    [/^Close$/i, "关闭"],
    [/^Historical Dynasties, Person Chronicles/i, "断代、人物与名所索引"],
    [/^Great Wall/i, "长城·大运河·丝绸之路"]
  ];

  var ATTRS = ["aria-label", "title", "placeholder", "alt"];
  var lang = function () {
    var l = document.documentElement.lang || "";
    return l.indexOf("ja") === 0 ? "ja" : (l.indexOf("zh") === 0 ? "zh" : "en");
  };

  function table() { return lang() === "ja" ? JA : (lang() === "zh" ? ZH : null); }

  function apply() {
    var T = table();
    if (!T) return;
    var els = document.querySelectorAll("[aria-label],[title],[placeholder],[alt]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      for (var k = 0; k < ATTRS.length; k++) {
        var a = ATTRS[k], v = el.getAttribute(a);
        if (!v) continue;
        var src = el.getAttribute("data-i18n-src-" + a);
        /* app 会把 title/aria-label 重新写回英文（时间轴把手、播放键随镜头/播放状态刷新）。
           已译过的元素发现当前值等于英文源时，直接重译，不要跳过。 */
        if (src === v) {
          for (var j0 = 0; j0 < T.length; j0++) {
            if (T[j0][0].test(v)) { el.setAttribute(a, T[j0][1]); break; }
          }
          continue;
        }
        for (var j = 0; j < T.length; j++) {
          if (T[j][0].test(v)) {
            el.setAttribute("data-i18n-src-" + a, v);
            el.setAttribute(a, T[j][1]);
            break;
          }
        }
      }
    }
  }

  /* 窄屏两个动态按钮：app.js 用 locale==="en" 判断，ja 被写成英文/中文 */
  function dynLabels() {
    var l = lang();
    if (l === "en") return;
    var t = document.querySelector(".key-mobile-toggle");
    if (t) {
      var s = (t.textContent || "").trim();
      if (/^(Legend|图例|圖例)/.test(s)) t.textContent = l === "ja" ? "図例 ▴" : "图例 ▴";
      else if (/^(Less|收起)/.test(s)) t.textContent = l === "ja" ? "閉じる ▾" : "收起 ▾";
    }
    var c = document.getElementById("act-mobile-chronicle");
    if (c) {
      var s2 = (c.textContent || "").trim();
      var n = /\((\d+)\)/.exec(s2);
      if (/^(Chronicle|史志)/.test(s2) && n) c.textContent = (l === "ja" ? "史志・事件" : "史志·事件") + " (" + n[1] + ") ▲";
      else if (/^(Collapse|收起)/.test(s2)) c.textContent = l === "ja" ? "史志を閉じる ▾" : "收起史志 ▾";
    }
  }

  function tick() { apply(); dynLabels(); }

  var iv = setInterval(tick, 600);
  document.addEventListener("DOMContentLoaded", tick);
  window.addEventListener("load", tick);
  setTimeout(function () { tick(); }, 1200);
  setTimeout(function () { tick(); }, 3000);
  /* 切语言后立即重跑（切回 en 时把源英文写回） */
  window.__NIHON_ARIA_RESTORE__ = function () {
    ["aria-label", "title", "placeholder", "alt"].forEach(function (a) {
      var els = document.querySelectorAll("[data-i18n-src-" + a + "]");
      for (var i = 0; i < els.length; i++) {
        els[i].setAttribute(a, els[i].getAttribute("data-i18n-src-" + a));
        els[i].removeAttribute("data-i18n-src-" + a);
      }
    });
    tick();
  };
  window.__NIHON_ARIA_TICK__ = tick;
})();
