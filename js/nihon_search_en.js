/* 日本站 v161 · 英文界面的搜索下拉不再夹中文地名（se1）
   搜索框在 en 下仍会给出这种结果：
     京都西阵                  ← 要地名没有英文
     Now 京都市                ← 今市名直出汉字
     Now 京都市 · 畿内 · 京都市  ← 今市名 + 地域
     江戸 · 2 events           ← 年表分期名
     1467年 · 平安京            ← 年份 + 都城名
   主包的候选列表自己拼串，绕过 trModernCity/trTerm，所以补丁只能改站点这一层。
   这里观察 #map-search-results，逐条把主名与副行换成英文：
   今市名走 rmk1 的 __NIHON_GEO_CITY_TR__，地域/分期走本文件的表，
   要地名走与 pn2（地图标签）同一套译名，保证列表和地图上的写法一致。
   中 / 日界面完全不碰；史事标题那条链路留给下一轮（要 me1 暴露字典）。 */
(function () {
  'use strict';
  if (window.__NIHON_SEARCH_EN__) return;
  window.__NIHON_SEARCH_EN__ = true;

  function isEn() {
    return (document.documentElement.getAttribute('data-locale') || '').indexOf('en') === 0;
  }
  function cjk(s) {
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0x2e80 && c <= 0x9fff) return true;
    }
    return false;
  }

  /* 与 js/nihon_place_names_en.js 的 PLACE 同值：只收 trTerm 覆盖不到的 33 条 */
  var PLACE = {
    '琉球王府': 'Ryukyu Court',
    '千島王府': 'Chishima Seat',
    '奴国': 'Nakoku',
    '伊都国': 'Ito no Kuni',
    '膽沢（蝦夷）': 'Isawa (Emishi)',
    '出羽柵': 'Dewa Stockade',
    '国分寺（阿波）': 'Kokubun-ji (Awa)',
    '大宰府政庁（南館）': 'Dazaifu HQ (South Hall)',
    '尾道': 'Onomichi',
    '福原': 'Fukuhara',
    '首里（琉球）': 'Shuri (Ryukyu)',
    '山口（大内）': 'Yamaguchi (Ouchi)',
    '躑躅ヶ崎館': 'Tsutsujigasaki Hall',
    '一乗谷': 'Ichijodani',
    '鹿児島': 'Kagoshima',
    '府内': 'Funai',
    '米沢': 'Yonezawa',
    '駿府': 'Sunpu',
    '聚楽第': 'Jurakudai',
    '会津（黒川城）': 'Aizu (Kurokawa Castle)',
    '神戸': 'Kobe',
    '新潟': 'Niigata',
    '門司': 'Moji',
    '小樽': 'Otaru',
    '名古屋': 'Nagoya',
    '広島': 'Hiroshima',
    '仙台': 'Sendai',
    '福岡': 'Fukuoka',
    '箱館（五稜郭）': 'Hakodate (Goryokaku)',
    '札幌（開拓使）': 'Sapporo (Colonisation Office)',
    '首里（琉球藩）': 'Shuri (Ryukyu Domain)',
    '横浜': 'Yokohama',
    '京都西阵': 'Kyoto Nishijin',
    '京都西陣': 'Kyoto Nishijin'
  };

  /* 地域名（与 rmk1 的 REG 同值） */
  var REG = {
    'その他': 'Other',
    '出雲': 'Izumo',
    '北海道': 'Hokkaido',
    '北陸': 'Hokuriku',
    '北陸道': 'Hokurikudo',
    '南海': 'Nankai',
    '南海道': 'Nankaido',
    '吉備': 'Kibi',
    '山陰': 'San’in',
    '山陰道': 'San’indo',
    '山陽': 'San’yo',
    '山陽道': 'San’yodo',
    '東山': 'Tozan',
    '東山道': 'Tosando',
    '東海': 'Tokai',
    '東海道': 'Tokaido',
    '毛野': 'Keno',
    '琉球': 'Ryukyu',
    '畿内': 'Kinai',
    '蝦夷': 'Emishi',
    '西海': 'Saikai',
    '西海道': 'Saikaido',
    '隼人': 'Hayato'
  };

  /* 年表分期（与图例、时间轴上的英文一致） */
  var ERA = {
    '縄文': 'Jomon',
    '弥生': 'Yayoi',
    '古墳': 'Kofun',
    '古坟': 'Kofun',
    '倭国': 'Wa',
    '飛鳥': 'Asuka',
    '飞鸟': 'Asuka',
    '奈良': 'Nara',
    '平安': 'Heian',
    '鎌倉': 'Kamakura',
    '镰仓': 'Kamakura',
    '南北朝': 'Nanbokucho',
    '戦国': 'Sengoku',
    '战国': 'Sengoku',
    '安土桃山': 'Azuchi–Momoyama',
    '江戸': 'Edo',
    '江户': 'Edo',
    '明治': 'Meiji',
    '大正': 'Taisho',
    '昭和': 'Showa',
    '平成': 'Heisei',
    '令和': 'Reiwa'
  };

  function trCity(s) {
    try {
      if (typeof window.__NIHON_GEO_CITY_TR__ === 'function') {
        var r = window.__NIHON_GEO_CITY_TR__(s);
        if (r) return r;
      }
    } catch (e) {}
    return null;
  }
  function trPlace(s) {
    if (PLACE[s]) return PLACE[s];
    var A = window.atlasApp;
    try {
      if (A && typeof A.trTerm === 'function') {
        var r = A.trTerm(s);
        if (r && r !== s && !cjk(r)) return r;
      }
    } catch (e) {}
    return null;
  }

  var SEP = ' · ';

  /* 副行：Now 今市名[ · 地域[ · 今市名]] / 分期 · N events / 1467年 · 都城 */
  function fixSub(s) {
    if (!s || !cjk(s)) return s;
    if (s.indexOf('Now ') === 0) {
      var parts = s.slice(4).split(SEP);
      var city = trCity(parts[0]) || parts[0];
      if (parts.length === 1) return 'Now ' + city;
      var reg = REG[parts[1]] || parts[1];
      return 'Now ' + city + SEP + reg;
    }
    var ev = s.lastIndexOf(SEP);
    if (ev > 0 && s.slice(ev + SEP.length).indexOf('event') >= 0) {
      var head = s.slice(0, ev);
      if (ERA[head]) return ERA[head] + s.slice(ev);
      return s;
    }
    /* 1467年 · 平安京 */
    var i = s.indexOf('年');
    if (i > 0) {
      var y = s.slice(0, i);
      var numeric = true;
      for (var k = 0; k < y.length; k++) {
        var c = y.charCodeAt(k);
        if (c < 0x30 || c > 0x39) { numeric = false; break; }
      }
      if (numeric) {
        var rest = s.slice(i + 1);
        if (rest.indexOf(SEP) === 0) rest = rest.slice(SEP.length);
        var pl = trPlace(rest) || rest;
        return y + ' CE' + SEP + pl;
      }
    }
    return s;
  }

  function fixMain(s) {
    if (!s || !cjk(s)) return s;
    return trPlace(s) || s;
  }

  function apply() {
    if (!isEn()) return 0;
    var ul = document.getElementById('map-search-results');
    if (!ul) return 0;
    var n = 0;
    var lis = ul.children;
    for (var i = 0; i < lis.length; i++) {
      var li = lis[i];
      if (!li.querySelector) continue;
      var m = li.querySelector('.sr-main');
      if (m) {
        var mt = fixMain(m.textContent || '');
        if (mt !== m.textContent) { m.textContent = mt; n++; }
      }
      var s = li.querySelector('.sr-sub');
      if (s) {
        var st = fixSub(s.textContent || '');
        if (st !== s.textContent) { s.textContent = st; n++; }
      }
    }
    return n;
  }

  var ul = null;
  function watch() {
    var el = document.getElementById('map-search-results');
    if (!el || el === ul) return !!el;
    ul = el;
    try {
      new MutationObserver(function () { apply(); })
        .observe(el, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    apply();
    return true;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    watch();
    apply();
    if (tries > 2400) clearInterval(iv);
  }, 150);

  try {
    new MutationObserver(function () { watch(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
  watch();
  window.__NIHON_SEARCH_EN_APPLY__ = apply;
})();
