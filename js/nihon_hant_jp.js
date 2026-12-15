/* 日本站 · 繁體位的新字体补正（v220b / hj2）
   站点 zh_hant.js 的转换表是「简体 → 繁體」，只认 OpenCC 那一套；
   日文新字体（県・関・戦・図・観・発・鉄・浜…）不在表里，所以繁體读者看地图时
   47 个都道府县名仍写「佐賀県」「広島県」「奈良県」（线上 zh-tw 实测 92 处「県」、
   22 处「関」、18 处「戦」），图例与卡片里也留着「戦国」「関ヶ原」这种和制写法。
   正體中文应当读作「佐賀縣」「關原」「戰國」。
   这里补一张「日文新字体 → 正體」的字符表：
     · 只在 data-locale 为 zh-tw / zh-hk 时动手；
     · 覆盖省名铭牌、势力标签、小传、史事、点地溯源卡、图例、编年栏等热区；
     · 挂 MutationObserver 跟随后续重建（缩放、换年、换语言都会重画铭牌）；
     · 离开繁體（回到 ja）时用反向表把已改写的地名退回日文写法，不留残字。
   纯字符替换，无网络请求、无额外布局，约 3.4 KB。 */
(function () {
  "use strict";
  if (window.__NI_HANT_JP__) return;

  /* 日文新字体 → 正體。只收地图 / 史志里真会出现的字，避免误伤。 */
  var JP2H = {
    "県": "縣", "関": "關", "戦": "戰", "図": "圖", "観": "觀", "発": "發", "鉄": "鐵",
    "浜": "濱", "営": "營", "転": "轉", "経": "經", "気": "氣", "実": "實", "円": "圓",
    "広": "廣", "庁": "廳", "総": "總", "増": "增", "徳": "德", "稲": "稻", "仏": "佛",
    "辺": "邊", "変": "變", "歩": "步", "豊": "豐", "塩": "鹽", "険": "險", "検": "檢",
    "証": "證", "読": "讀", "売": "賣", "単": "單", "伝": "傳", "説": "說", "桜": "櫻",
    "縁": "緣", "仮": "假", "価": "價", "択": "擇", "沢": "澤", "訳": "譯", "駅": "驛",
    "弾": "彈", "届": "屆", "継": "繼", "続": "續", "残": "殘", "済": "濟", "浄": "淨",
    "状": "狀", "将": "將", "奨": "獎", "摂": "攝", "顕": "顯", "献": "獻", "権": "權",
    "歓": "歡", "歯": "齒", "齢": "齡", "竜": "龍", "滝": "瀧", "塁": "壘", "亀": "龜",
    "剣": "劍", "剤": "劑", "斉": "齊", "歴": "歷", "暦": "曆", "頼": "賴", "瀬": "瀨",
    "焼": "燒", "縄": "繩", "児": "兒", "蔵": "藏", "臓": "臟", "醸": "釀", "剰": "剩",
    "勧": "勸", "巻": "卷", "囲": "圍", "団": "團", "対": "對", "抜": "拔", "払": "拂",
    "拡": "擴", "拠": "據", "挙": "舉", "揺": "搖", "断": "斷", "条": "條", "来": "來",
    "帯": "帶", "覚": "覺", "楽": "樂", "様": "樣", "毎": "每", "満": "滿", "滞": "滯",
    "灯": "燈", "炉": "爐", "点": "點", "猟": "獵", "獣": "獸", "産": "產", "砕": "碎",
    "穏": "穩", "絵": "繪", "舗": "鋪", "蚕": "蠶", "蛮": "蠻", "賎": "賤", "践": "踐",
    "軽": "輕", "遅": "遲", "郷": "鄉", "酔": "醉", "銭": "錢", "鉱": "礦", "隣": "鄰",
    "雑": "雜", "霊": "靈", "静": "靜", "顔": "顏", "駆": "驅", "験": "驗", "髪": "髮",
    "闘": "鬥", "陥": "陷", "隠": "隱", "頬": "頰", "麦": "麥", "黄": "黃", "黒": "黑",
    "黙": "默", "斎": "齋", "独": "獨", "狭": "狹", "壱": "壹", "弐": "貳", "応": "應"
  };

  /* 反向表：回 ja 时把改写过的字退回日文写法 */
  var H2JP = {};
  (function () {
    for (var k in JP2H) {
      if (!Object.prototype.hasOwnProperty.call(JP2H, k)) continue;
      var v = JP2H[k];
      if (!H2JP[v]) H2JP[v] = k;
    }
  })();

  var HOT = ["#grp-prov-names", "#grp-ports", "#grp-label-top", "#bio-section", "#milestone-list",
             "#genealogy-card", "#map-key", "#chronicle-pane", "#ev-card", ".ev-card",
             "#dynasty-card", "#journey-card", "#ni-ld", "#port-card", ".port-card"];

  function rxOf(map) {
    var ks = [];
    for (var k in map) { if (Object.prototype.hasOwnProperty.call(map, k)) ks.push(k); }
    try { return new RegExp("[" + ks.join("") + "]"); } catch (e) { return null; }
  }
  var RX_FWD = rxOf(JP2H), RX_BACK = rxOf(H2JP);

  function conv(str, map) {
    var out = "";
    for (var i = 0; i < str.length; i++) {
      var c = str[i];
      out += Object.prototype.hasOwnProperty.call(map, c) ? map[c] : c;
    }
    return out;
  }

  function mode() {
    var d = document.documentElement.getAttribute("data-locale") || "";
    if (/^zh-(tw|hk|mo|hant)/i.test(d)) return "hant";
    if (/^ja/i.test(d)) return "ja";
    if (/^zh/i.test(d)) return "zh";
    return "other";
  }

  function scan(sel, rx, map) {
    var el = null;
    try { el = document.querySelector(sel); } catch (e) { el = null; }
    if (!el) return 0;
    var n = 0;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), node;
    while ((node = w.nextNode())) {
      var v = node.nodeValue;
      if (!v || v.length > 260 || !rx.test(v)) continue;
      var nv = conv(v, map);
      if (nv !== v) { node.nodeValue = nv; n++; }
    }
    return n;
  }

  var OBS = [];
  function watch(on) {
    if (!on) {
      for (var i = 0; i < OBS.length; i++) { try { OBS[i].disconnect(); } catch (e) {} }
      OBS = [];
      return;
    }
    if (OBS.length || !window.MutationObserver) return;
    for (var j = 0; j < HOT.length; j++) {
      var g = null;
      try { g = document.querySelector(HOT[j]); } catch (e) { g = null; }
      if (!g) continue;
      (function (root) {
        var busy = false;
        var mo = new MutationObserver(function () {
          if (busy) return;
          busy = true;
          try {
            var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
            while ((n = w.nextNode())) {
              var v = n.nodeValue;
              if (!v || v.length > 260 || !RX_FWD.test(v)) continue;
              var nv = conv(v, JP2H);
              if (nv !== v) n.nodeValue = nv;
            }
          } catch (e) {} finally { busy = false; }
        });
        mo.observe(root, { childList: true, characterData: true, subtree: true });
        OBS.push(mo);
      })(g);
    }
  }

  /* 离开繁體：不论回到 ja 还是 zh，改写过的地名都得退回原写法
     （ja 要「県」，zh 要「县」，留着「縣」两边都错）。只做一次，靠 reverted 收敛。 */
  var reverted = false, wasHant = false;
  function tick() {
    var m = mode();
    if (m === "hant") {
      reverted = false;
      wasHant = true;
      for (var i = 0; i < HOT.length; i++) scan(HOT[i], RX_FWD, JP2H);
      watch(true);
    } else if (wasHant && !reverted) {
      reverted = true;
      for (var k = 0; k < HOT.length; k++) scan(HOT[k], RX_BACK, H2JP);
      watch(false);
    } else {
      watch(false);
    }
  }

  function boot() {
    setInterval(tick, 900);
    setTimeout(tick, 400);
    setTimeout(tick, 1400);
    setTimeout(tick, 3200);
    setTimeout(tick, 6000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.__NI_HANT_JP__ = { JP2H: JP2H, H2JP: H2JP, conv: conv, tick: tick };
})();
