/* 日本語モード補正（ja mode fix）
   問題：ja は app 内部では locale="en" として走るため、人物年表が英語フィールド
   （en / courtesyEn / titleEn / descEn / ancientEn）を読む。本サイトの人物データは
   日本語フィールドを持たないので「Toyotomi Hideyoshi」＋本文空欄になっていた。

   対策：
   1) ja の間だけ PERSON_PROFILES の英語側フィールドを日本語（漢字表記）で埋める。
      簡体字 →（ZH_HANT_CONV）繁体字 →（新字体表）日本語表記。
   2) 年表パネル内の固定英語ラベル（Person Chronicle / Biography / Overview / Place
      / N key events / CE など）を日本語に置換。
   3) zh / en に戻したら元の値を復元する。
   データ本体（_data/nihon/bio/*.json）は変更しない。 */
(function () {
  "use strict";
  if (window.__NIHON_BIO_JA__) return;
  window.__NIHON_BIO_JA__ = true;

  /* 繁体字 → 日本語新字体（差分のみ） */
  var SHIN = {
    "豐": "豊", "廣": "広", "龍": "竜", "櫻": "桜", "鐵": "鉄", "戶": "戸", "澤": "沢",
    "邊": "辺", "黑": "黒", "德": "徳", "樂": "楽", "濱": "浜", "澀": "渋", "圍": "囲",
    "實": "実", "歲": "歳", "歸": "帰", "應": "応", "廢": "廃", "彈": "弾", "擇": "択",
    "攝": "摂", "顯": "顕", "樣": "様", "檢": "検", "歐": "欧", "淨": "浄", "劍": "剣",
    "勸": "勧", "勞": "労", "勳": "勲", "歷": "歴", "縣": "県", "發": "発", "變": "変",
    "疊": "畳", "聽": "聴", "啟": "啓", "吳": "呉", "壞": "壊", "壘": "塁", "挾": "挟",
    "帶": "帯", "幇": "幇", "錄": "録", "懷": "懐", "總": "総", "惡": "悪", "賴": "頼",
    "經": "経", "讀": "読", "譯": "訳", "錢": "銭", "會": "会", "體": "体", "與": "与",
    "團": "団", "圖": "図", "權": "権", "歡": "歓", "氣": "気", "學": "学", "覺": "覚",
    "觀": "観", "國": "国", "戰": "戦", "單": "単", "傳": "伝", "產": "産", "驗": "験",
    "續": "続", "麥": "麦", "醫": "医", "藥": "薬", "橫": "横", "黃": "黄", "齊": "斉",
    "齒": "歯", "萬": "万", "專": "専", "對": "対", "屆": "届", "從": "従", "徵": "徴",
    "藝": "芸", "緣": "縁", "殘": "残", "滿": "満", "濟": "済", "獨": "独", "獸": "獣",
    "畫": "画", "盡": "尽", "衆": "衆", "碎": "砕", "祕": "秘", "稅": "税", "穩": "穏",
    "節": "節", "類": "類", "絲": "糸", "綠": "緑", "線": "線", "練": "練", "編": "編",
    "繼": "継", "聲": "声", "聯": "連", "肅": "粛", "腦": "脳", "腳": "脚", "膽": "胆",
    "臉": "顔", "舉": "挙", "舊": "旧", "繪": "絵", "繩": "縄", "佛": "仏", "敎": "教",
    "惠": "恵", "溫": "温", "濕": "湿", "豫": "予", "尙": "尚", "鬥": "闘", "拂": "払",
    "拔": "抜", "爲": "為", "旣": "既", "滙": "匯", "竪": "竖", "絃": "弦", "說": "説",
    "銳": "鋭", "錦": "錦", "陣": "陣", "陳": "陳", "陸": "陸", "陽": "陽", "隂": "陰",
    "雜": "雑", "雞": "鶏", "雲": "雲", "電": "電", "靈": "霊", "靜": "静", "響": "響",
    "顆": "顆", "顏": "顔", "願": "願", "飄": "飄", "飮": "飲", "飯": "飯", "餘": "余",
    "駿": "駿", "驗": "験", "驚": "驚", "髮": "髪", "鬪": "闘", "魯": "魯", "鮮": "鮮",
    "鳴": "鳴", "鴻": "鴻", "鵬": "鵬", "鶴": "鶴", "麥": "麦", "黃": "黄", "點": "点",
    "黨": "党", "齋": "斎", "龜": "亀", "歲": "歳", "壽": "寿", "寶": "宝", "將": "将"
  };
  /* 補遺：繁体字→新字体（常用の差分をまとめて追加） */
  var MORE = {
    "關": "関", "祿": "禄", "數": "数", "亂": "乱", "爭": "争", "據": "拠", "獻": "献",
    "敘": "叙", "增": "増", "稱": "称", "曉": "暁", "覽": "覧", "區": "区", "圓": "円",
    "價": "価", "兒": "児", "內": "内", "兩": "両", "寫": "写", "將": "将", "專": "専",
    "屬": "属", "巖": "巌", "廳": "庁", "恆": "恒", "慘": "惨", "戲": "戯", "擔": "担",
    "曆": "暦", "榮": "栄", "樓": "楼", "樞": "枢", "營": "営", "稻": "稲", "絕": "絶",
    "聲": "声", "聯": "連", "肅": "粛", "腦": "脳", "舉": "挙", "舊": "旧", "絲": "糸",
    "緣": "縁", "總": "総", "繪": "絵", "繼": "継", "續": "続", "膽": "胆", "腳": "脚",
    "臉": "顔", "衆": "衆", "眞": "真", "稅": "税", "說": "説", "譯": "訳", "錢": "銭",
    "會": "会", "體": "体", "與": "与", "團": "団", "圖": "図", "權": "権", "歡": "歓",
    "臺": "台", "灣": "湾", "邊": "辺", "變": "変", "龍": "竜", "藝": "芸",
    "氣": "気", "學": "学", "覺": "覚", "觀": "観", "國": "国", "戰": "戦", "單": "単",
    "傳": "伝", "產": "産", "驗": "験", "麥": "麦", "醫": "医", "藥": "薬", "橫": "横",
    "黃": "黄", "齊": "斉", "齒": "歯", "萬": "万", "對": "対", "屆": "届", "從": "従",
    "徵": "徴", "藝": "芸", "殘": "残", "滿": "満", "濟": "済", "獨": "独", "獸": "獣",
    "盡": "尽", "碎": "砕", "祕": "秘", "穩": "穏", "綠": "緑", "繩": "縄", "佛": "仏",
    "惠": "恵", "溫": "温", "濕": "湿", "豫": "予", "尙": "尚", "鬥": "闘", "拂": "払",
    "拔": "抜", "爲": "為", "旣": "既", "銳": "鋭", "條": "条", "節": "節", "範": "範", "築": "築"
  };
  (function () { for (var k in MORE) SHIN[k] = MORE[k]; })();
  var SHIN_RE = null;
  (function () {
    var keys = Object.keys(SHIN);
    if (keys.length) SHIN_RE = new RegExp("[" + keys.join("") + "]", "g");
  })();

  function toJa(str) {
    if (!str || typeof str !== "string") return str || "";
    var s = str;
    try {
      var C = window.ZH_HANT_CONV;
      if (C && typeof C.toHant === "function") s = C.toHant(s);
    } catch (e) {}
    if (SHIN_RE) s = s.replace(SHIN_RE, function (ch) { return SHIN[ch] || ch; });
    s = s.replace(/迁/g, "遷");
    s = s.replace(/，/g, "、").replace(/彌/g, "弥").replace(/徑/g, "径").replace(/冢/g, "塚");
    return s;
  }

  /* 簡体字→繁体字表（zh_hant.js）を必要時だけ読み込む。無いと人名が簡体のまま残る。 */
  function ensureHant(cb) {
    if (window.ZH_HANT_CONV || typeof window.ZH_HANT_CONV === "object") { cb(); return; }
    var s = document.getElementById("zh-hant-loader");
    if (s) { s.addEventListener("load", cb, { once: true }); return; }
    s = document.createElement("script");
    s.id = "zh-hant-loader";
    s.src = "js/zh_hant.js?v=ja26";
    s.addEventListener("load", cb, { once: true });
    s.addEventListener("error", cb, { once: true });
    document.head.appendChild(s);
  }

  /* ---- 1. 人物データの英語側フィールドを日本語で埋める ---- */
  var saved = null; // [{o, k, v}]

  function profiles() {
    var L = window.ATLAS_LORE_DATA;
    return (L && L.PERSON_PROFILES) || [];
  }

  function applyJaData() {
    if (saved) restoreData();
    var list = profiles();
    if (!list.length) return false;
    if (!window.__NIHON_BIO_STATS) return false; // bio 投入前は触らない
    saved = [];
    function put(o, k, v) {
      if (!o) return;
      saved.push({ o: o, k: k, v: o[k] });
      o[k] = v;
    }
    list.forEach(function (p) {
      if (!p || !p.zh) return;
      var nameJa = toJa(p.zh);
      put(p, "en", nameJa);
      if (p.courtesyZh) put(p, "courtesyEn", toJa(p.courtesyZh));
      if (p.courtesyLongZh) put(p, "courtesyLongEn", toJa(p.courtesyLongZh));
      var st = p.stops || [];
      for (var i = 0; i < st.length; i++) {
        var s = st[i];
        if (!s) continue;
        if (s.titleZh) put(s, "titleEn", toJa(s.titleZh));
        if (s.descZh) put(s, "descEn", toJa(s.descZh));
        if (s.ancientZh) put(s, "ancientEn", toJa(s.ancientZh));
        if (s.modernZh) put(s, "modernEn", toJa(s.modernZh));
        if (s.quoteZh) put(s, "quoteEn", s.quoteZh);      // 引文はもとより日本語原文
        if (s.sourceZh) put(s, "sourceEn", toJa(s.sourceZh));
      }
      var bio = p.bio || [];
      for (var j = 0; j < bio.length; j++) {
        var b = bio[j];
        if (!b) continue;
        if (b.text) put(b, "textJa", toJa(b.text));
      }
    });
    return true;
  }

  function restoreData() {
    if (!saved) return;
    for (var i = saved.length - 1; i >= 0; i--) {
      var r = saved[i];
      if (!r || !r.o) continue;
      if (r.v === undefined) delete r.o[r.k];
      else r.o[r.k] = r.v;
    }
    saved = null;
  }

  /* ---- 2. パネル内の固定英語ラベルを日本語へ ---- */
  var LABELS = [
    ["Person Chronicle · Key Life Milestones", "人物年表 · 生涯の大事"],
    ["Event Storyline · Multi-Act Chronicle", "事件の流れ · 多幕年表"],
    ["Relic Provenance · Across Dynasties", "国器の来歴 · 歴代を越えて"],
    ["Biography", "小伝"],
    ["Imperial Relic", "国器本紀"],
    ["Storyline", "史事本末"],
    ["Overview", "全体"],
    ["Place ›", "地名 ›"],
    ["Place \u203A", "地名 ›"],
    ["Start ·", "出発 ·"],
    ["All events", "全史事"]
  ];

  function jaText(v) {
    var out = v;
    for (var i = 0; i < LABELS.length; i++) {
      if (out.indexOf(LABELS[i][0]) >= 0) out = out.split(LABELS[i][0]).join(LABELS[i][1]);
    }
    out = out
      .replace(/(\d+)\s+key events?\b/g, "$1 件の史事")
      .replace(/(\d+)\s+eras?\b/g, "$1 時代")
      .replace(/\bkey events?\b/g, "件の史事")
      .replace(/Capital in (\d+) mapped eras?/g, "図中 $1 朝建都")
      .replace(/Chronicles\s*·\s*(\d+)/g, "史事紀要 · $1")
      .replace(/All Dynasties/g, "歴代全覧")
      .replace(/City Profile/g, "城池形勝")
      .replace(/Historical Evolution/g, "歴代沿革")
      .replace(/Historic\s+/g, "古称 ")
      .replace(/Strategic municipality of ([^<]*?)(?=[.。<]|$)/g, "$1 の要沖")
      .replace(/(\d+(?:\.\d+)?)°E,\s*(\d+(?:\.\d+)?)°N/g, "東経 $1°・北緯 $2°")
      .replace(/Heian[- ]?ky(?:o|\u014d)/gi, "平安京")
      .replace(/Fujiwara[- ]?ky(?:o|\u014d)/gi, "藤原京")
      .replace(/Nagaoka[- ]?ky(?:o|\u014d)/gi, "長岡京")
      .replace(/Kuni[- ]?ky(?:o|\u014d)/gi, "恭仁京")
      .replace(/\((\d+)\s*km\)/g, "（$1 km）")
      .replace(/\bCapital\b/g, "都")
      .replace(/Within\s+([^<\s]+)/g, "$1 域内")
      .replace(/(\d{3,4})\s*BCE\b/g, "前$1年")
      .replace(/(\d{3,4})\s*CE\b/g, "$1年")
      .replace(/\bBCE\b/g, "年前")
      .replace(/\bCE\b/g, "年");
    return out;
  }

  function hantShin(s) {
    if (!s) return s;
    try {
      if (window.ZH_HANT_CONV && typeof window.ZH_HANT_CONV.toHant === "function") {
        s = window.ZH_HANT_CONV.toHant(s);
      }
    } catch (e) {}
    if (SHIN_RE) s = s.replace(SHIN_RE, function (ch) { return SHIN[ch] || ch; });
    /* zh_hant の逆写像で「遷」が簡体へ戻るのを防ぐ（変換後に確定） */
    s = s.replace(/迁/g, "遷");
    s = s.replace(/，/g, "、").replace(/彌/g, "弥").replace(/徑/g, "径").replace(/冢/g, "塚");
    return s;
  }

  function fixText(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length; i++) {
      var t = nodes[i].nodeValue;
      if (!t || t.length > 400) continue;
      var v = t;
      if (/[\u4e00-\u9fff]/.test(v)) v = hantShin(v);
      if (/[A-Za-z]{2}/.test(v)) v = jaText(v);
      v = v.replace(/Historical Map\s*\(([^)]*)\)/g, "歴史地図（$1）")
           .replace(/(^|\s)—\s*Capital:\s*/g, "$1— 都：")
           .replace(/\s·\s(?=[\u4e00-\u9fff])/g, "・");
      v = v.replace(/太閣/g, "太閤").replace(/([\u4e00-\u9fff」』])\s*:\s+/g, "$1：");
      if (v !== t) nodes[i].nodeValue = v;
    }
  }

  /* ---- 3. 監視 ---- */
  var lastJa = null;
  var busy = false;

  function isJa() {
    return document.documentElement.getAttribute("data-locale") === "ja";
  }

  function refreshPerson() {
    var a = window.atlasApp;
    if (!a) return;
    try { a._soloPersonEventsCache = null; } catch (e) {}
    try { a.searchIndex = null; } catch (e) {}
    try {
      if (a.activePerson && a.activePerson.key) a.openPersonChronicle(a.activePerson.key, -1);
    } catch (e) {}
  }

  function check() {
    var ja = isJa();
    if (ja === lastJa) return;
    lastJa = ja;
    if (ja) {
      ensureHant(function () {
        if (!isJa()) return;
        if (applyJaData()) { refreshPerson(); }
        else { lastJa = null; }   // bio 未投入なら次周期で再試行
        setTimeout(function () { fixText(document.body); }, 60);
      });
    } else {
      restoreData();
      refreshPerson();
    }
  }

  /* 沿革カードは innerHTML で即時に作られるので、開いた直後に日本語化する */
  function wrapGenealogy() {
    var a = window.atlasApp;
    if (!a || a.__genWrapped || typeof a.openGenealogyAt !== "function") return false;
    var orig = a.openGenealogyAt;
    a.openGenealogyAt = function () {
      var r = orig.apply(this, arguments);
      try { fixUi(); } catch (e) {}
      return r;
    };
    a.__genWrapped = true;
    return true;
  }
  setInterval(function () { if (isJa()) wrapGenealogy(); }, 500);

  setInterval(check, 400);

  /* パネルは毎回 innerHTML で作り直されるので MutationObserver で追従 */
  var pending = null;
  var UI_SEL = "#genealogy-card, #scrubber-dock, #events-list, #dynasty-card, " +
    "#challenge-card, #challenge-question, #challenge-verdict, .legend-list, " +
    "#legend-panel, .layer-popover, #milestone-balloon, #stage-caption, #poem-choices";
  function fixUi() {
    try {
      var els = document.querySelectorAll(UI_SEL);
      for (var i = 0; i < els.length; i++) fixText(els[i]);
    } catch (e) {}
  }
  function scheduleFix() {
    if (!isJa() || pending) return;
    pending = setTimeout(function () {
      pending = null;
      fixUi();
    }, 160);
  }

  /* イベント一覧・年表など動的領域の取りこぼしを低頻度で回収 */
  setInterval(function () {
    if (!isJa()) return;
    if (document.visibilityState && document.visibilityState !== "visible") return;
    /* 検索欄フォーカス中は全頁走査を止める（iOS でドロップダウン描画と重なると重い） */
    if (window.__NIHON_SEARCH_BUSY__) return;
    fixText(document.body);
  }, 900);

  function startObserver() {
    if (!document.body) { setTimeout(startObserver, 200); return; }
    try {
      new MutationObserver(scheduleFix).observe(document.body, {
        childList: true, subtree: true, characterData: true
      });
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startObserver);
  else startObserver();
})();
