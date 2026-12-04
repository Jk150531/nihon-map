/* nihon_ja_final.js — 日本語モード 最終和化層（最後に読み込み、毎秒上書きし直す） */
(function () {
  "use strict";

  var EXTRA = {
    "參": "参", "参考": "参考", "参照": "参照", "來": "来", "舊": "旧", "斷": "断",
    "奧": "奥", "晉": "晋", "傳": "伝", "權": "権", "繪": "絵", "獨": "独", "廣": "広",
    "蘇": "蘇", "苏": "蘇", "马": "馬", "马子": "馬子", "虾": "蝦", "垦": "墾", "阶": "階",
    "让": "譲", "变": "変", "检": "検", "验": "験", "圣": "聖", "谦": "謙", "时": "時",
    "镜": "鏡", "达": "達", "稻": "稲", "边": "辺", "称": "称", "宪": "憲", "设": "設",
    "战": "戦", "涩": "渋", "韩": "韓", "邻": "隣", "杂": "雑", "发": "発"
  };

  var PHRASE = [
    [/Stage\s*(\d+)\s*\/\s*(\d+)/g, "第 $1／$2 期"],
    [/第\s*(\d+)\s*\/\s*(\d+)\s*题/g, "第 $1／$2 問"],
    [/弥生末至古坟中期、列島未成一統。畿内大和势力抬头、吉備、出雲、筑紫、毛野诸国造并立、東国与北陆多为未服之地。/g, "弥生末から古墳中期まで、列島はまだ一つの支配者を持たなかった。畿内で大和の勢力が台頭し、吉備・出雲・筑紫・毛野の国造が並び立つ。東国と北陸の多くはまだ服していない。"],
    [/Strategic Passes/g, "主要な山城・関所"],
    [/◆\s*Click city[^›]*›/g, "◆ 都市をクリック · 二千年の歴史 ›"],
    [/Click city/g, "都市をクリック"],
    [/2,000 yrs of history/g, "二千年の歴史"],
    [/Heian-kyo/g, "平安京"],
    [/切换语言[^/]*\/[^/]*Switch language/g, "言語を切り替え"],
    [/切换至简体中文[^/]*\/[^/]*Switch to Simplified Chinese/g, "簡体字中国語に切り替え"],
    [/语言\s*\/\s*Language\s*\/\s*言語/g, "言語"],
    [/铁路站线（日本站暂不启用）/g, "鉄道駅・路線（日本では未使用）"],
    [/史书原文与白话对读/g, "史書原文（漢文）"],
    [/Admin Divisions/g, "行政区画"],
    [/Key cities:/g, "主な都市："],
    [/Major events:/g, "主な出来事:"],
    [/\s*[（(]?now\s*([^)）]*)[)）]/g, "（現在の$1）"],
    ["-", "-"]
  ];

  function conv(s) {
    var m = window.__NIHON_CH_MAP__ || {};
    var t = String(s == null ? "" : s);
    t = t.replace(/[^\u0000-\u00ff]/g, function (c) { return EXTRA[c] || m[c] || c; });
    for (var i = 0; i < PHRASE.length; i++) {
      try { t = t.replace(PHRASE[i][0], PHRASE[i][1]); } catch (e) {}
    }
    return t;
  }
  window.__NIHON_CONV_FINAL__ = conv;

  function isJa() {
    return document.documentElement.getAttribute("data-locale") === "ja" ||
      (window.JA_LOCALE && window.atlasApp && window.atlasApp.locale === "en" && /lang=ja|\/ja\//.test(location.search + location.pathname));
  }

  /* ---- データ層：人名・見出しを焼き込む（再描画されても日本語のまま） ---- */
  function patchData() {
    /* 長い中文の解説文は、日文の見出し一行に置き換える（現代日本語だけを見せる方針） */
    var P0 = window.PERSON_PROFILES || {};
    for (var kk in P0) {
      var q0 = P0[kk];
      if (!q0 || !q0.bio) continue;
      for (var jj = 0; jj < q0.bio.length; jj++) {
        var b0 = q0.bio[jj];
        if (!b0) continue;
        /* 改写前先留底：切回中文/英文时要原样还回去，否则「切了语言还是日文」。 */
        if (b0.__oText === undefined) { b0.__oText = b0.text; b0.__oTextJa = b0.textJa; }
        if (b0.headline && /[\u4e00-\u9fff]/.test(b0.headline)) {
          if (b0.text && b0.text.length > 60) b0.text = b0.headline;
          if (b0.textJa && b0.textJa.length > 60) b0.textJa = b0.headline;
        }
      }
    }
    var D = window.DYNASTY_DATA || {};
    var P = window.PERSON_PROFILES || {};
    for (var k in D) {
      var ms = (D[k] && D[k].bioMilestones) || [];
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.__oNote === undefined) { m.__oNote = m.note; m.__oHead = m.headline; }
        if (m.note && m.note.length > 60 && m.headline && /[\u3040-\u30ff]/.test(m.headline)) m.note = m.headline;
        if (m.personZh && !m.__zhOrig) m.__zhOrig = m.personZh;
        if (m.personZh) {
          var pn = conv(m.personZh);
          if (pn !== m.personZh) m.personZh = pn;
        }
        if (m.headline && /[\u4e00-\u9fff]/.test(m.headline) && /[，。]/.test(m.headline)) {
          var hit = null, pr = null, j;
          var base = String(m.__zhOrig || m.personZh || "").replace(/[（(].*?[)）]/g, "").split(/[·・]/)[0];
          for (var key in P) {
            var q = P[key];
            if (!q || !q.zh) continue;
            var qb = String(q.zh).replace(/[（(].*?[)）]/g, "").split(/[·・]/)[0];
            if (qb === base || String(q.zh).indexOf(base) >= 0 || base.indexOf(qb) >= 0) { pr = q; break; }
          }
          if (pr && pr.bio) {
            for (j = 0; j < pr.bio.length; j++) {
              if (String(pr.bio[j].year) === String(m.year)) { hit = pr.bio[j]; break; }
            }
            if (hit && hit.headline) m.headline = hit.headline;
            if (hit && hit.text) m.note = hit.headline || m.note;
          }
        }
      }
    }
  }

  /* ---- DOM 層：全文ノードを毎秒ならし直す ---- */
  function walk() {
    var root = document.body;
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest("script,style,noscript,svg")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (!t || t.length > 6000) continue;
      if (!/[\u4e00-\u9fff]|Stage|Click city|Strategic|Admin Divisions|Key cities|Major events/.test(t)) continue;
      try {
        var v = conv(t);
        if (v !== t) n.nodeValue = v;
      } catch (e) {}
    }
    var els = document.querySelectorAll("[title],[aria-label]");
    for (var i = 0; i < els.length; i++) {
      ["title", "aria-label"].forEach(function (a) {
        var v = els[i].getAttribute(a);
        if (!v) return;
        try {
          var v2 = conv(v);
          if (v2 !== v) els[i].setAttribute(a, v2);
        } catch (e) {}
      });
    }
  }

  var SUM_JA = window.__NIHON_SUM_JA__ || {};

  function forceCard() {
    try {
      var app = window.atlasApp, D = window.DYNASTY_DATA;
      if (!app || !D) return;
      var p = document.getElementById("dynasty-summary");
      if (!p) return;
      var idx = null;
      for (var k in D) {
        var e = D[k];
        if (e && app.year >= e.fromYear && app.year <= e.toYear) { idx = k; break; }
      }
      if (idx == null) return;
      var want = SUM_JA[idx];
      if (want && p.textContent !== want) p.textContent = want;
    } catch (e) {}
  }

  var FOOT_JA_A = "本サイトは、日本歴史地図をつくる独立のプロジェクトです。コードの骨組みは DeanChensj / jiangshan-map（GNU GPL-3.0）を参考にし、GPL-3.0 で公開しています。令制国の境界と旧郡のデータは『旧国・旧郡境界データセット』（CODH 作成）と「幕末明治地勢地図境界データ」（人間文化研究機構 作成）を加工したもので、CC BY-NC 4.0 で提供し、出典をフッターに掲げています。商用利用には人間文化研究機構の許諾が別途必要です。地形の標高は AWS Open Data Terrain Tiles によります。";
  var FOOT_JA_B = "地形の陰影は AWS Open Data Terrain Tiles（SRTM／GMTED2010／ETOPO の合成）によります。境界はいずれも史籍に基づく示意図であり、測量の権威ある根拠にはなりません。";

  function forceFoot() {
    if (!isJa()) return;
    try {
      var ps = document.querySelectorAll("footer p, .site-footer p, #txt-disclaimer, p");
      for (var i = 0; i < ps.length; i++) {
        var t = ps[i].textContent || "";
        if (/本サイト|本站/.test(t) && t.length > 80) { if (t !== FOOT_JA_A) ps[i].textContent = FOOT_JA_A; }
        else if (/地形の陰影|地形晕渲|地形暈渲/.test(t)) { if (t !== FOOT_JA_B) ps[i].textContent = FOOT_JA_B; }
      }
    } catch (e) {}
  }

  /* 只在日语模式跑：原来这段是无条件每 700ms 把整棵文档的文字都按日文字形重写，
     结果在英语/中文模式下也把中文界面改成「复位視图」这类简体+日文字形混排，
     用户看到的就是「切了英文，界面还是日文味道」。 */
  function pass() {
    if (!isJa()) return;
    /* patchData 是「一改到底」的数据改写，跑一两次就够；
       原来每 700ms 把上千条人物史事重新扫一遍，是纯浪费。 */
    if (!(patchCount > 2)) { patchCount = (patchCount || 0) + 1; try { patchData(); } catch (e) {} }
    try { walk(); } catch (e) {}
    forceCard();
    forceFoot();
    try {
      var h = document.getElementById("txt-layer-grp-mod");
      if (h && h.textContent !== "地形・現代参照") h.textContent = "地形・現代参照";
    } catch (e) {}
    try {
      var ps = document.querySelectorAll("footer p, .site-footer p");
      for (var i = 0; i < ps.length; i++) {
        var t = ps[i].textContent || "";
        if (t.indexOf("參考") >= 0) ps[i].textContent = t.replace(/參考/g, "参考");
      }
    } catch (e) {}
  }

  /* 切回中文/英文时，把日语层烧进数据的内容原样还原（否则「切了语言内容还是日文」）。 */
  function restoreZh() {
    try {
      var P0 = window.PERSON_PROFILES || {};
      for (var kk in P0) {
        var q0 = P0[kk];
        if (!q0 || !q0.bio) continue;
        for (var jj = 0; jj < q0.bio.length; jj++) {
          var b0 = q0.bio[jj];
          if (!b0) continue;
          if (b0.__oText !== undefined) { b0.text = b0.__oText; b0.textJa = b0.__oTextJa; }
        }
      }
      var D = window.DYNASTY_DATA || {};
      for (var k in D) {
        var ms = (D[k] && D[k].bioMilestones) || [];
        for (var i = 0; i < ms.length; i++) {
          var m = ms[i];
          if (m.__zhOrig) m.personZh = m.__zhOrig;
          if (m.__oHead !== undefined) m.headline = m.__oHead;
          if (m.__oNote !== undefined) m.note = m.__oNote;
        }
      }
    } catch (e) {}
  }
  window.__NIHON_RESTORE_ZH__ = restoreZh;

  var patchCount = 0;
  window.__NIHON_PASS__ = pass;
  function boot() {
    pass();
    setInterval(pass, 4500);
  }
  try { setInterval(pass, 4500); } catch (e) {}

  if (document.readyState === "complete" || document.readyState === "interactive") setTimeout(boot, 120);
  else document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 120); });
})();
