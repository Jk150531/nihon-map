/* 首访语言：按浏览器语言决定界面语言，并记住用户手动选择
 * 旧逻辑 wantLang() 默认 ja：中文用户第一次进来永远看到日文界面。
 * 本层在应用启动后自检一次，必要时原地切语言（不整页跳转）。
 */
(function () {
  'use strict';
  if (window.__NI_LANG_DEFAULT__) return;
  window.__NI_LANG_DEFAULT__ = 1;

  var KEY = 'ni-lang-pref';

  function stored() {
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }

  /* 本次导航「最初的」地址：应用启动时会把 lang 改写进地址栏，
     所以 location.search 已经不是用户点进来时的那一个；
     navigation timing 里的 name 才是原始 URL。 */
  function initialUrl() {
    try {
      var n = performance.getEntriesByType('navigation')[0];
      if (n && n.name) return n.name;
    } catch (e) {}
    return location.href;
  }

  function pick() {
    /* 优先级：手动选择 > 地址参数 > 浏览器语言 > 其它落简体
       地址参数优先：分享出去的 ?lang=ja / ?lang=zh 链接在任何浏览器里都要保持原语言；
       地址里的 lang 也始终等于界面当前语言（下面 keepUrl 维持），刷新不会变味。 */
    var p = stored();
    if (p) return p;
    /* v231：交替式必须长写法在前，否则 `?lang=zh-tw` 会被 zh 先吃成简体 */
    var q = /[?&]lang=(zh-tw|zh-hant|zh-hk|zh-mo|hant|ja|en|zh)/i.exec(initialUrl());
    if (q) {
      var qv = String(q[1]).toLowerCase();
      if ((qv === 'zh-hk' || qv === 'zh-mo' || qv === 'zh-hant' || qv === 'hant')) qv = 'zh-tw';
      return qv;
    }
    var n = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (n.indexOf('zh') === 0) return 'zh';
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('en') === 0) return 'en';
    return 'zh';                        /* 其它语言默认简体：站点面向中文读者 */
  }

  /* 预对齐：在应用启动之前先把 lang 写进地址栏。
     应用自己的启动判据只看 ?lang=，没有参数就当日语起，日语层把日文烧进 DOM 之后
     再切中文只能整页重载一次（实测每次进站多一整轮 800KB 解码 + 首屏重绘）。
     这里在 app bundle 执行前改好参数（replaceState，不导航），应用直接按目标语言起来。 */
  function prealign() {
    try {
      var want = pick();
      var u = new URL(location.href);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
      if (u.searchParams.get('lang') === want) return;
      u.searchParams.set('lang', want);
      history.replaceState(history.state || null, '', u.toString());
    } catch (e) { /* 忽略 */ }
  }
  prealign();

  /* 收尾层：桌面重复阶段卡片 / 英文模式未译人物列表 / 日语残留简体字 */
  (function () {
    if (document.getElementById('nihon-polish-loader')) return;
    var s = document.createElement('script');
    s.id = 'nihon-polish-loader';
    s.src = 'js/nihon_polish.js?v=po4';
    s.async = false;
    (document.head || document.documentElement).appendChild(s);
  })();

  /* 日语层留下的固定文案，切中文后补正 */
  function patchText() {
    var map = {
      'lbl-locale': '简',
      'lbl-reset-camera': '复位视图',
      'lbl-toggle-pane': '史志',
      'lbl-poem-quiz': '俳句 · 接句',
      'txt-bio-heading': '人物 · 略传'
    };
    for (var k in map) {
      var e = document.getElementById(k);
      if (e && e.textContent.trim() !== map[k]) e.textContent = map[k];
    }
    var c = document.getElementById('act-mobile-chronicle');
    if (c) {
      var t = c.textContent || '';
      if (t.indexOf('編年') === 0) c.textContent = t.replace('編年', '史志·事件');
    }
  }

  /* 地址栏的 lang 要和实际界面一致，否则应用里按 URL 读语言的层会反手改回去 */
  function syncUrl(code) {
    try {
      var u = new URL(location.href);
      if (u.searchParams.get('lang') === code) return;
      u.searchParams.set('lang', code);
      history.replaceState(null, '', u.toString());
    } catch (e) { /* 忽略 */ }
  }


  /* 中文残留（切回日/英时补正底部编年条） */
  function patchBack(code) {
    /* 从中文态切英语时，几个只被中文补丁碰过的按钮不会自动还原成英文，手动对齐 */
    if (code === 'en') {
      var en = { 'lbl-locale': 'EN', 'lbl-reset-camera': 'Reset', 'lbl-toggle-pane': 'Info', 'lbl-poem-quiz': 'Haiku · Renga' };
      for (var k2 in en) {
        var e2 = document.getElementById(k2);
        if (e2 && e2.textContent.trim() !== en[k2]) e2.textContent = en[k2];
      }
    }
    var c = document.getElementById('act-mobile-chronicle');
    if (!c) return;
    var t = c.textContent || '';
    var want = code === 'en' ? 'Chronicle' : '編年';
    if (t.indexOf('史志') === 0) c.textContent = t.replace(/史志\s*[·・]?\s*事件/, want);
  }

  function toZhLocal() {
    try {
      if (typeof window.__NIHON_RESTORE_ZH__ === 'function') {
        try { window.__NIHON_RESTORE_ZH__(); } catch (e1) { /* 忽略 */ }
      }
      var a = window.atlasApp;
      if (a) {
        try { a.locale = 'zh'; } catch (e2) { /* 忽略 */ }
        if (typeof a.applyLocale === 'function') a.applyLocale('zh');
      }
      var de = document.documentElement;
      de.setAttribute('data-locale', 'zh');
      de.lang = 'zh-CN';
      patchText();
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', 'zh');
        history.replaceState(null, '', u.toString());
      } catch (e3) { /* 忽略 */ }
      [1200, 3000, 6000].forEach(function (ms) {
        setTimeout(function () {
          if (document.documentElement.getAttribute('data-locale') === 'zh') patchText();
        }, ms);
      });
      return true;
    } catch (e) { return false; }
  }

  function apply() {
    var de = document.documentElement;
    var want = pick();
    var cur = de.getAttribute('data-locale') || '';
    if (cur === want) { syncUrl(want); return true; }

    var a = window.atlasApp;
    if (!a || typeof a.applyLocale !== 'function') return false;

    if (want === 'zh') {
      if (typeof window.__NI_TO_ZH__ === 'function') {
        try { if (window.__NI_TO_ZH__() !== false) return true; } catch (e) { /* 走本地实现 */ }
      }
      return toZhLocal();
    }
    /* 从日语直接切英语时，日语层的 setMode 会整页重载（日语烧进数据里，怕残留）。
       先原地退回中文把 data-locale 从 ja 摘掉，再切英语，就走「原地切换」那条路。 */
    if (want === 'en') {
      try { toZhLocal(); } catch (e0) { /* 忽略 */ }
      cur = de.getAttribute('data-locale') || '';
    }
    if (typeof window.__NIHON_SETMODE__ === 'function') {
      try {
        if (window.__NIHON_SETMODE__(want) !== false) {
          syncUrl(want);
          patchBack(want);
          [1200, 3000, 6000].forEach(function (ms) {
            setTimeout(function () {
              if (document.documentElement.getAttribute('data-locale') === want) patchBack(want);
            }, ms);
          });
          return true;
        }
        return false;
      } catch (e) { return false; }
    }
    return false;
  }

  function tryApply(n) {
    if (apply()) return;
    if (n > 0) setTimeout(function () { tryApply(n - 1); }, 600);
  }

  /* 用户手动点语言菜单时记下选择，下次直接按选择走
     （用 pointerdown + click 双挂 window 捕获阶段：菜单若在 pointerup 里关闭/拦截，也能记到） */
  function onPick(ev) {
    var t = ev.target;
    var it = t && t.closest ? t.closest('#locale-menu .locale-item') : null;
    if (!it) return;
    var code = it.getAttribute('data-lang') || it.getAttribute('data-locale') || '';
    if (!code) {
      var tx = (it.textContent || '').trim();
      if (tx.indexOf('简') >= 0) code = 'zh';
      else if (tx.toUpperCase().indexOf('EN') >= 0) code = 'en';
      else code = 'ja';
    }
    try { localStorage.setItem(KEY, code); } catch (e) { /* 忽略 */ }
    if (code === 'en') [400, 1200, 2600].forEach(function (ms) { setTimeout(function () { try { enDisclaimer(); } catch (e2) {} }, ms); });
  }
  try {
    window.addEventListener('pointerdown', onPick, true);
    window.addEventListener('click', onPick, true);
  } catch (e) { document.addEventListener('click', onPick, true); }

  /* 应用自身在启动后还会把 lang 写回地址（它按 data-locale 的编码写，日语写成 en），
     导致「?lang=ja 进来、刷新变英文」。界面已经落在目标语言时，把地址纠正回来。 */
  function keepUrl() {
    var de = document.documentElement;
    var want = pick();
    if ((de.getAttribute('data-locale') || '') === want) syncUrl(want);
  }

  function boot() { tryApply(10); [400, 1500, 3500].forEach(function (t) { setTimeout(keepUrl, t); }); }
  try { window.addEventListener('pageshow', function () { setTimeout(keepUrl, 300); }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 1800);

  /* 英文模式下页脚/免责声明仍是中文：主包只带了日语译文，英文没有对应词条。
     这里按中文前缀原地替换整段文字，只动 chronicle-pane 里的免责区，不碰其它文本。 */
  var EN_DISC = [
    ['本站为独立的日本历史地图项目',
      'This is an independent historical atlas of Japan. The code framework follows DeanChensj / jiangshan-map ' +
      '(GNU GPL-3.0) and is released under GPL-3.0. Province and old-county boundaries are processed from the ' +
      '"Old Province / Old County Boundary Dataset" (CODH) and the "Bakumatsu-Meiji Topographic Boundary Data" ' +
      '(National Institutes for the Humanities), provided under CC BY-NC 4.0 with attribution kept in the footer; ' +
      'commercial use requires separate permission from NIHU. Terrain elevation comes from AWS Open Data ' +
      'Terrain Tiles (SRTM / GMTED2010 / ETOPO composites) under their respective open licences.'],
    ['令制国界为',
      'Province boundaries are derived from the "Old Province / Old County Boundary Dataset" and shown as ' +
      'historical administrative indications, not as modern surveyed borders. Relief shading uses public ' +
      'elevation data from AWS Terrain Tiles (SRTM / GMTED / ETOPO composite).'],
    ['地形晕渲据 AWS',
      'Relief shading uses AWS Open Data Terrain Tiles (SRTM / GMTED2010 / ETOPO composite). All boundaries ' +
      'are indicative reconstructions based on historical sources and must not be used as authoritative or ' +
      'survey evidence.'],
    ['地形高程取自',
      'Terrain elevation comes from AWS Open Data Terrain Tiles under their respective open licences.']
  ];

  function enDisclaimer() {
    var de = document.documentElement;
    if ((de.getAttribute('data-locale') || '') !== 'en') return;
    var roots = document.querySelectorAll('#chronicle-pane .disclaimer-box, #chronicle-pane #txt-disclaimer, #txt-disclaimer');
    if (!roots.length) return;
    for (var r = 0; r < roots.length; r++) {
      var w = document.createTreeWalker(roots[r], NodeFilter.SHOW_TEXT);
      var hit = [];
      while (w.nextNode()) {
        var n = w.currentNode, t = (n.nodeValue || '').trim();
        if (!t) continue;
        for (var i = 0; i < EN_DISC.length; i++) {
          if (t.indexOf(EN_DISC[i][0]) === 0) { hit.push([n, EN_DISC[i][1]]); break; }
        }
      }
      for (var k = 0; k < hit.length; k++) hit[k][0].nodeValue = hit[k][1];
    }
  }

  function watchEn() {
    enDisclaimer();
    var pane = document.getElementById('chronicle-pane');
    if (!pane || pane.__niEnWatched) return;
    pane.__niEnWatched = 1;
    var t = 0;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(enDisclaimer, 60);
    }).observe(pane, { childList: true, subtree: true });
  }
  [600, 1500, 3200, 6500].forEach(function (ms) { setTimeout(watchEn, ms); });

  /* 地图上东亚其它政权的标签，主包只翻了一部分（同一个政权两种写法：三国・中国 / 三国・Korea），
     英文下把剩下的几个汉字标签按表替换掉。只认整串精确匹配，不动别的文字。 */
  /* --- 英語モードの年号：母版は EN で「Era Year 13」と年号名を落とす。
     母版内蔵の 235 年号表（年→漢字）と同じ開始年でローマ字表を持ち、実名で出す。 --- */
  var ERA_EN = {
    "645": "Taika", "650": "Hakuchi", "686": "Shuchō", "701": "Taihō", "704": "Keiun", "708": "Wadō",
    "715": "Reiki", "717": "Yōrō", "724": "Jinki", "729": "Tenpyō", "749": "Tenpyō-shōhō", "757": "Tenpyō-hōji",
    "765": "Tenpyō-jingo", "767": "Jingo-keiun", "770": "Hōki", "781": "Ten'ō", "782": "Enryaku", "806": "Daidō",
    "810": "Kōnin", "824": "Tenchō", "834": "Jōwa", "848": "Kashō", "851": "Ninju", "854": "Saikō",
    "857": "Ten'an", "859": "Jōgan", "877": "Gangyō", "885": "Ninna", "889": "Kanpyō", "898": "Shōtai",
    "901": "Engi", "923": "Enchō", "931": "Jōhei", "938": "Tengyō", "947": "Tenryaku", "957": "Tentoku",
    "961": "Ōwa", "964": "Kōhō", "968": "Anna", "970": "Tenroku", "973": "Ten'en", "976": "Jōgen",
    "978": "Tengen", "983": "Eikan", "985": "Kanna", "987": "Eien", "989": "Eiso", "990": "Shōryaku",
    "995": "Chōtoku", "999": "Chōhō", "1004": "Kankō", "1012": "Chōwa", "1017": "Kannin", "1021": "Jian",
    "1024": "Manju", "1028": "Chōgen", "1037": "Chōryaku", "1040": "Chōkyū", "1044": "Kantoku", "1046": "Eishō",
    "1053": "Tengi", "1058": "Kōhei", "1065": "Jiryaku", "1069": "Enkyū", "1074": "Jōhō", "1077": "Jōryaku",
    "1081": "Eihō", "1084": "Ōtoku", "1087": "Kanji", "1094": "Kahō", "1096": "Eichō", "1097": "Jōtoku",
    "1099": "Kōwa", "1104": "Chōji", "1106": "Kajō", "1108": "Tennin", "1110": "Ten'ei", "1113": "Eikyū",
    "1118": "Gen'ei", "1120": "Hōan", "1124": "Tenji", "1126": "Daiji", "1131": "Tenshō", "1132": "Chōshō",
    "1135": "Hōen", "1141": "Eiji", "1142": "Kōji", "1144": "Ten'yō", "1145": "Kyūan", "1151": "Ninpei",
    "1154": "Kyūju", "1156": "Hōgen", "1159": "Heiji", "1160": "Eiryaku", "1161": "Ōhō", "1163": "Chōkan",
    "1165": "Eiman", "1166": "Nin'an", "1169": "Kaō", "1171": "Jōan", "1175": "Angen", "1177": "Jishō",
    "1181": "Yōwa", "1182": "Juei", "1184": "Genryaku", "1185": "Bunji", "1190": "Kenkyū", "1199": "Shōji",
    "1201": "Kennin", "1204": "Genkyū", "1206": "Ken'ei", "1207": "Jōgen", "1211": "Kenryaku", "1214": "Kempō",
    "1219": "Jōkyū", "1222": "Jōō", "1224": "Gennin", "1225": "Karoku", "1228": "Antei", "1229": "Kangi",
    "1232": "Jōei", "1233": "Tenpuku", "1234": "Bunryaku", "1235": "Katei", "1238": "Ryakunin", "1239": "En'ō",
    "1240": "Ninji", "1243": "Kangen", "1247": "Hōji", "1249": "Kenchō", "1256": "Kōgen", "1257": "Shōka",
    "1259": "Shōgen", "1260": "Bun'ō", "1261": "Kōchō", "1264": "Bun'ei", "1275": "Kenji", "1278": "Kōan",
    "1288": "Shō'ō", "1293": "Einin", "1299": "Shōan", "1302": "Kengen", "1303": "Kagen", "1306": "Tokuji",
    "1308": "Enkyō", "1311": "Ōchō", "1312": "Shōwa", "1317": "Bunpō", "1319": "Gen'ō", "1321": "Genkō",
    "1324": "Shōchū", "1326": "Karyaku", "1329": "Gentoku", "1331": "Genkō", "1334": "Kenmu", "1336": "Engen",
    "1338": "Ryakuō", "1342": "Kōei", "1345": "Jōwa", "1350": "Kannō", "1352": "Bunna", "1354": "Enbun",
    "1361": "Kōan", "1362": "Jōji", "1368": "Ōan", "1375": "Eiwa", "1379": "Kōryaku", "1381": "Eitoku",
    "1384": "Shitoku", "1387": "Kakei", "1389": "Kōō", "1390": "Meitoku", "1394": "Ōei", "1428": "Shōchō",
    "1429": "Eikyō", "1441": "Kakitsu", "1444": "Bun'an", "1449": "Hōtoku", "1452": "Kyōtoku", "1455": "Kōshō",
    "1457": "Chōroku", "1460": "Kanshō", "1466": "Bunshō", "1467": "Ōnin", "1469": "Bunmei", "1487": "Chōkyō",
    "1489": "Entoku", "1492": "Meiō", "1501": "Bunki", "1504": "Eishō", "1521": "Daiei", "1528": "Kyōroku",
    "1532": "Tenbun", "1555": "Kōji", "1558": "Eiroku", "1570": "Genki", "1573": "Tenshō", "1592": "Bunroku",
    "1596": "Keichō", "1615": "Genna", "1624": "Kan'ei", "1644": "Shōhō", "1648": "Keian", "1652": "Jōō",
    "1655": "Meireki", "1658": "Manji", "1661": "Kanbun", "1673": "Enpō", "1681": "Tenna", "1684": "Jōkyō",
    "1688": "Genroku", "1704": "Hōei", "1711": "Shōtoku", "1716": "Kyōhō", "1736": "Genbun", "1741": "Kanpō",
    "1744": "Enkyō", "1748": "Kan'en", "1751": "Hōreki", "1764": "Meiwa", "1772": "An'ei", "1781": "Tenmei",
    "1789": "Kansei", "1801": "Kyōwa", "1804": "Bunka", "1818": "Bunsei", "1830": "Tenpō", "1844": "Kōka",
    "1848": "Kaei", "1854": "Ansei", "1860": "Man'en", "1861": "Bunkyū", "1864": "Genji", "1865": "Keiō",
    "1868": "Meiji"
  };
  var ERA_YEARS = Object.keys(ERA_EN).map(Number).sort(function (a, b) { return a - b; });
  function eraEn(year) {
    if (year == null || isNaN(year)) return '';
    var y = Math.round(year), lo = 0, hi = ERA_YEARS.length - 1, idx = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (ERA_YEARS[mid] <= y) { idx = mid; lo = mid + 1; } else { hi = mid - 1; }
    }
    if (idx < 0) return '';
    var start = ERA_YEARS[idx], n = y - start + 1;
    return ERA_EN[start] + ' ' + n;
  }
  function isEn() { return (document.documentElement.getAttribute('data-locale') || '') === 'en'; }
  function wrapEra() {
    var a = window.atlasApp;
    if (!a || typeof a.formatEraLabel !== 'function') return false;
    if (a.formatEraLabel.__niEraEn) return true;
    var orig = a.formatEraLabel;
    var fn = function (year, dyn) {
      var s = orig.call(this, year, dyn);
      if (isEn() && /^Era Year \d+$/.test(s)) {
        var m = eraEn(year);
        if (m) return m;
      }
      return s;
    };
    fn.__niEraEn = 1;
    a.formatEraLabel = fn;
    return true;
  }
  /* 主包在 applyLocale / 切语言时会重装自己的 formatEraLabel，把上面的包装冲掉；
     这里留一个极轻的守卫（只比函数引用，不做任何分配），确保换语言后仍是真名。 */
  (function () {
    function guard() {
      var a = window.atlasApp;
      if (a && typeof a.formatEraLabel === 'function' && !a.formatEraLabel.__niEraEn) wrapEra();
    }
    setInterval(guard, 1200);
    [300, 900, 2000, 4000].forEach(function (ms) { setTimeout(guard, ms); });
    guard();
  })();

  var EN_LABEL = {
    '東晋・中国': 'Eastern Jin · China',
    '三国・中国': 'Three Kingdoms · China',
    '三国・朝鮮': 'Three Kingdoms · Korea',
    '清・中国': 'Qing · China',
    '宋・中国': 'Song · China',
    '明・中国': 'Ming · China',
    '唐・中国': 'Tang · China'
  };

  function enLabels() {
    var de = document.documentElement;
    if ((de.getAttribute('data-locale') || '') !== 'en') return;
    var svg = document.getElementById('atlas-svg');
    if (!svg) return;
    var w = document.createTreeWalker(svg, NodeFilter.SHOW_TEXT);
    var hit = [];
    while (w.nextNode()) {
      var n = w.currentNode, t = (n.nodeValue || '').trim();
      if (!t || !EN_LABEL[t]) continue;
      hit.push([n, EN_LABEL[t]]);
    }
    for (var i = 0; i < hit.length; i++) hit[i][0].nodeValue = hit[i][1];
  }

  /* 母版换年/换朝代会把 #atlas-svg 的子树整段重建，盯住某一个 svg 节点会漏掉重建后的新标签；
     所以挂 body 的子节点变化，并且前 24 秒再按定时兜底补几遍，24 秒后全部撤掉。 */
  (function () {
    var t = 0, iv = 0, mo = null;
    function run() { try { enLabels(); } catch (e) {} }
    [600, 1200, 2000, 3000, 4200, 5600, 7000].forEach(function (ms) { setTimeout(run, ms); });
    iv = setInterval(run, 900);
    try {
      mo = new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(run, 150);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(function () {
      clearInterval(iv);
      if (mo) mo.disconnect();
      run();
    }, 24000);
  })();

  try {
    document.addEventListener('click', function (ev) {
      var t2 = ev.target;
      if (t2 && t2.closest && t2.closest('.disclaimer-box')) setTimeout(enDisclaimer, 80);
    }, true);
  } catch (e) {}
})();