/* nihon_layers_plus.js —— 图层补全：隣国 / 河川 / 鉄道（明治） + 県名の三語化
   依赖：js/nihon_pref47.js（window.PROVINCE_OUTLINES）・js/nihon_neighbors.js（ATLAS_SNAPSHOTS.neighbors）
   只做增量：不改 app.js，不动既存开关。 */
(function () {
  "use strict";

  /* ---------- 明治鉄道（実在の開業年・主要駅） ---------- */
  var RAIL = [
    { y: 1872, name: "新橋–横浜", pts: [[139.7583, 35.6660], [139.7400, 35.6300], [139.6380, 35.4437]] },
    { y: 1874, name: "大阪–神戸", pts: [[135.5023, 34.7025], [135.3300, 34.7500], [135.1955, 34.6901]] },
    { y: 1877, name: "京都–大阪", pts: [[135.7588, 34.9858], [135.6800, 34.8500], [135.5023, 34.7025]] },
    { y: 1880, name: "手宮–札幌", pts: [[141.0060, 43.1907], [141.2200, 43.1300], [141.3544, 43.0621]] },
    { y: 1889, name: "東海道線", pts: [[139.7671, 35.6812], [139.6380, 35.4437], [138.3831, 34.9756], [137.7261, 34.7108], [136.9066, 35.1815], [135.7588, 34.9858], [135.5023, 34.7025]] },
    { y: 1891, name: "東北線", pts: [[139.7671, 35.6812], [139.6489, 35.8617], [139.8836, 36.5657], [140.4747, 37.7503], [140.8820, 38.2601], [141.1527, 39.7036], [140.7400, 40.8222]] },
    { y: 1894, name: "山陽線（東）", pts: [[135.1955, 34.6901], [134.0500, 34.6600], [133.3820, 34.4859], [132.4596, 34.3853]] },
    { y: 1901, name: "山陽線（西）", pts: [[132.4596, 34.3853], [131.4737, 34.1859], [130.9413, 33.9560]] },
    { y: 1904, name: "九州線", pts: [[130.9413, 33.9560], [130.4017, 33.5904], [130.5581, 33.1500], [130.7079, 32.8031]] },
    { y: 1911, name: "鹿児島線", pts: [[130.7079, 32.8031], [130.5571, 31.5966], [130.5430, 31.5600]] }
  ];
  var STATIONS = [
    [139.7671, 35.6812, "東京"], [139.6380, 35.4437, "横浜"], [135.7588, 34.9858, "京都"],
    [135.5023, 34.7025, "大阪"], [135.1955, 34.6901, "神戸"], [132.4596, 34.3853, "広島"],
    [130.9413, 33.9560, "下関"], [130.4017, 33.5904, "博多"], [130.7079, 32.8031, "熊本"],
    [140.7400, 40.8222, "青森"], [141.3544, 43.0621, "札幌"]
  ];

  var SVGNS = "http://www.w3.org/2000/svg";
  var lastYear = null, wired = false;

  function app() { return window.atlasApp; }
  function el(id) { return document.getElementById(id); }
  function mode() {
    return document.documentElement.getAttribute("data-locale") || "ja";
  }

  function node(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* ---------- 鉄道描画 ---------- */
  function drawRail() {
    var a = app();
    var g = el("grp-railway");
    if (!a || !a.projector || !g) return;
    var y = Number(a.year || 0);
    if (y === lastYear && g.getAttribute("data-rail-year") === String(y)) return;
    lastYear = y;
    while (g.firstChild) g.removeChild(g.firstChild);
    g.setAttribute("data-rail-year", String(y));
    var shown = 0;
    for (var i = 0; i < RAIL.length; i++) {
      var line = RAIL[i];
      if (y < line.y) continue;
      var d = "";
      for (var j = 0; j < line.pts.length; j++) {
        var xy = a.projector.toScreen(line.pts[j][0], line.pts[j][1]);
        d += (j === 0 ? "M" : "L") + xy[0].toFixed(1) + " " + xy[1].toFixed(1);
      }
      var p = node("path", { d: d, class: "railway-line" + (y - line.y > 18 ? " is-open" : "") }, g);
      p.setAttribute("data-name", line.name);
      p.setAttribute("data-year", String(line.y));
      p.appendChild(node("title", {}, p)).textContent = line.name + "（" + line.y + "年開業）";
      shown++;
    }
    for (var k = 0; k < STATIONS.length; k++) {
      var s = STATIONS[k];
      var q = a.projector.toScreen(s[0], s[1]);
      node("circle", { cx: q[0].toFixed(1), cy: q[1].toFixed(1), r: "1.7", class: "railway-station" }, g);
    }
    var cnt = el("txt-railway-count");
    if (cnt) cnt.textContent = shown ? "（" + shown + "）" : "";
    syncRailVisibility();
  }

  function syncRailVisibility() {
    var g = el("grp-railway"), c = el("chk-railway");
    if (!g || !c) return;
    var a = app();
    var has = g.childNodes.length > 0;
    var show = c.checked && has;
    g.classList.toggle("is-hidden", !show);
    c.parentElement && c.parentElement.classList.toggle("is-empty", !has);
  }

  /* ---------- 県名の三語化 ---------- */
  var NAME_ZH = null;
  function prefZhMap() {
    if (NAME_ZH) return NAME_ZH;
    NAME_ZH = {};
    var P = window.PROVINCE_OUTLINES || [];
    for (var i = 0; i < P.length; i++) if (P[i].zh) NAME_ZH[P[i].title] = P[i].zh;
    return NAME_ZH;
  }
  function localizeProvNames() {
    if (!(window.PROVINCE_OUTLINES || []).length) return;
    var m = mode(), map = prefZhMap();
    var caps = document.querySelectorAll("#grp-prov-names .province-caption");
    for (var i = 0; i < caps.length; i++) {
      var c = caps[i];
      var ja = c.getAttribute("data-ja-name");
      if (!ja) { ja = (c.textContent || "").trim(); c.setAttribute("data-ja-name", ja); }
      var want = m === "zh" ? (map[ja] || ja) : ja;
      if (c.textContent !== want) c.textContent = want;
    }
    var nb = document.querySelectorAll("#grp-neighbors .neighbor-caption");
    for (var j = 0; j < nb.length; j++) {
      var n = nb[j], raw = n.getAttribute("data-raw-name") || (n.textContent || "").trim();
      n.setAttribute("data-raw-name", raw);
      var t = raw;
      if (m === "zh") t = raw.replace("清・中国", "清·中国").replace("朝鮮", "朝鲜").replace("ロシア", "俄国").replace("台湾", "台湾").replace("比律賓", "菲律宾");
      else if (m === "en") t = raw.replace("清・中国", "Qing China").replace("朝鮮", "Korea").replace("ロシア", "Russia").replace("台湾", "Taiwan").replace("比律賓", "Philippines");
      if (n.textContent !== t) n.textContent = t;
    }
  }

  /* ---------- 图层开关标签の三語化 ---------- */
  var LBL = {
    "lbl-polities": { ja: "国・勢力", zh: "历史疆域", en: "Realms" },
    "lbl-prefectures": { ja: "行政区画", zh: "州道政区", en: "Provinces" },
    "lbl-settlements": { ja: "国府・港", zh: "古地名", en: "Capitals & ports" },
    "lbl-corridors": { ja: "街道・関所", zh: "山川关隘", en: "Roads & passes" },
    "lbl-milestones": { ja: "事件", zh: "重大事件", en: "Events" },
    "lbl-railway": { ja: "鉄道", zh: "铁路", en: "Railways" },
    "lbl-terrain-chk": { ja: "地形", zh: "地形", en: "Terrain" },
    "lbl-rivers": { ja: "河川", zh: "河流", en: "Rivers" },
    "lbl-provinces": { ja: "都道府県", zh: "现代县界", en: "Prefectures" },
    "lbl-prov-names": { ja: "県名", zh: "现代县名", en: "Pref. names" },
    "lbl-neighbors": { ja: "隣国", zh: "邻国", en: "Neighbours" },
    "txt-layer-grp-hist": { ja: "歴史地図の要素", zh: "历史舆图要素", en: "Historical map" },
    "txt-layer-grp-mod": { ja: "地形と現代の参照", zh: "地形与现代参照", en: "Terrain & modern" }
  };
  function syncLabels() {
    var m = mode();
    for (var id in LBL) {
      var n = el(id);
      if (n && LBL[id][m] && n.textContent !== LBL[id][m]) n.textContent = LBL[id][m];
    }
    var t = el("act-railway-tip");
    if (t) {
      t.title = m === "ja" ? "明治期の鉄道（1872–1911、開業年で表示）" : m === "zh" ? "明治时期铁路（1872–1911，按开业年显示）" : "Meiji railways (1872–1911, shown by opening year)";
    }
  }

  function wire() {
    var a = app();
    if (!a || !a.projector) return false;
    if (wired) return true;
    wired = true;

    var pairs = [["chk-neighbors", "grp-neighbors"], ["chk-rivers", "grp-rivers"]];
    pairs.forEach(function (p) {
      var c = el(p[0]), g = el(p[1]);
      if (!c || !g) return;
      c.addEventListener("change", function () {
        g.classList.toggle("is-hidden", !c.checked);
        try { a._rescaleSvgTypography && a._rescaleSvgTypography(); } catch (e) {}
      });
    });

    var rc = el("chk-railway");
    if (rc) {
      rc.addEventListener("change", function () { drawRail(); syncRailVisibility(); });
    }

    /* app.toggleTerrainMode 会连带隐藏 grpRivers；河川开关独立后需把状态补回来 */
    var tc = el("chk-terrain");
    if (tc) {
      tc.addEventListener("change", function () {
        setTimeout(function () {
          var r = el("chk-rivers"), rg = el("grp-rivers");
          if (r && rg) rg.classList.toggle("is-hidden", !r.checked);
        }, 0);
      });
    }

    var oj = a.jumpToYear;
    if (typeof oj === "function") {
      a.jumpToYear = function (y) {
        var r = oj.apply(a, arguments);
        try { drawRail(); } catch (e) {}
        return r;
      };
    }
    return true;
  }

  var quiet = 0;
  function tick() {
    var a = app();
    if (!a || !a.projector) { setTimeout(tick, 200); return; }
    wire();
    var y = Number(a.year || 0);
    if (y !== lastYear) {
      try { drawRail(); } catch (e) {}
      quiet = 0;
    }
    drawRailOnce();
    /* 标签/县名只在需要的时候重写：原来每 500ms 全量重扫一次，是纯后台开销。
       首次 3 轮兜底（等数据与图层就绪）+ 换年 + 切语言（MutationObserver 已挂钩）才跑。 */
    if (quiet < 3) { quiet++; syncLabels(); localizeProvNames(); }
    setTimeout(tick, 1500);
  }

  var drew = false;
  function drawRailOnce() {
    if (drew) return;
    drew = true;
    drawRail();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(tick, 400); });
  else setTimeout(tick, 400);

  /* 语言一变立刻重写标签，避免被 app.applyLocale 的异步字典回写盖掉 */
  try {
    new MutationObserver(function () { setTimeout(function () { syncLabels(); localizeProvNames(); }, 60); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-locale", "lang"] });
  } catch (e) {}
})();
