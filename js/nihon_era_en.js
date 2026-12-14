/* 日本站 · 英文界面年号（v142 / ee1）
   主包 formatEraLabel 在 en 下只会返回 'Era Year 3' 这种占位，英文访客看不到年号本身。
   这里包一层：en 仍走主包那张年号表（起始年与 ja/zh 完全一致，不另造区间），
   只把年号名换成罗马字——'永禄3年' ↔ 'Eiroku 3'。
   年号名与主包 RAW 表一一对应（1317、857 两处主包本身的重名沿用同一罗马字，保持三语一致）。 */
(function () {
  'use strict';
  if (window.__NIHON_ERA_EN__) return;
  window.__NIHON_ERA_EN__ = true;

  /* 起始年 → 罗马字（Hepburn），与主包 LIST 的起始年逐条对齐 */
  var R = {
    645:'Taika', 650:'Hakuchi', 686:'Shuchō', 701:'Taihō', 704:'Keiun', 708:'Wadō',
    715:'Reiki', 717:'Yōrō', 724:'Jinki', 729:'Tenpyō', 749:'Tenpyō-shōhō',
    757:'Tenpyō-hōji', 765:'Tenpyō-jingo', 767:'Jingo-keiun', 770:'Hōki', 781:'Ten’ō',
    782:'Enryaku', 806:'Daidō', 810:'Kōnin', 824:'Tenchō', 834:'Jōwa', 848:'Kashō',
    851:'Ninju', 854:'Saikō', 857:'Tentoku', 859:'Jōgan', 877:'Gangyō', 885:'Ninna',
    889:'Kanpyō', 898:'Shōtai', 901:'Engi', 923:'Enchō', 931:'Jōhei', 938:'Tengyō',
    947:'Tenryaku', 957:'Tentoku', 961:'Ōwa', 964:'Kōhō', 968:'Anna', 970:'Tenroku',
    973:'Ten’en', 976:'Jōgen', 978:'Tengen', 983:'Eikan', 985:'Kanna', 987:'Eien',
    989:'Eiso', 990:'Shōryaku', 995:'Chōtoku', 999:'Chōhō', 1004:'Kankō', 1012:'Chōwa',
    1017:'Kannin', 1021:'Jian', 1024:'Manju', 1028:'Chōgen', 1037:'Chōryaku',
    1040:'Chōkyū', 1044:'Kantoku', 1046:'Eishō', 1053:'Tengi', 1058:'Kōhei',
    1065:'Jiryaku', 1069:'Enkyū', 1074:'Jōhō', 1077:'Jōryaku', 1081:'Eihō',
    1084:'Ōtoku', 1087:'Kanji', 1094:'Kahō', 1096:'Eichō', 1097:'Jōtoku', 1099:'Kōwa',
    1104:'Chōji', 1106:'Kajō', 1108:'Tennin', 1110:'Ten’ei', 1113:'Eikyū', 1118:'Gen’ei',
    1120:'Hōan', 1124:'Tenji', 1126:'Daiji', 1131:'Tenshō', 1132:'Chōshō', 1135:'Hōen',
    1141:'Eiji', 1142:'Kōji', 1144:'Ten’yō', 1145:'Kyūan', 1151:'Ninpei', 1154:'Kyūju',
    1156:'Hōgen', 1159:'Heiji', 1160:'Eiryaku', 1161:'Ōhō', 1163:'Chōkan', 1165:'Eiman',
    1166:'Nin’an', 1169:'Kaō', 1171:'Jōan', 1175:'Angen', 1177:'Jishō', 1181:'Yōwa',
    1182:'Juei', 1184:'Genryaku', 1185:'Bunji', 1190:'Kenkyū', 1199:'Shōji',
    1201:'Kennin', 1204:'Genkyū', 1206:'Ken’ei', 1207:'Jōgen', 1211:'Kenryaku',
    1214:'Kempō', 1219:'Jōkyū', 1222:'Jōō', 1224:'Gennin', 1225:'Karoku', 1228:'Antei',
    1229:'Kangi', 1232:'Jōei', 1233:'Tenpuku', 1234:'Bunryaku', 1235:'Katei',
    1238:'Ryakunin', 1239:'En’ō', 1240:'Ninji', 1243:'Kangen', 1247:'Hōji', 1249:'Kenchō',
    1256:'Kōgen', 1257:'Shōka', 1259:'Shōgen', 1260:'Bun’ō', 1261:'Kōchō', 1264:'Bun’ei',
    1275:'Kenji', 1278:'Kōan', 1288:'Shōō', 1293:'Einin', 1299:'Shōan', 1302:'Kengen',
    1303:'Kagen', 1306:'Tokuji', 1308:'Enkyō', 1311:'Ōchō', 1312:'Shōwa', 1317:'Bunshō',
    1319:'Gen’ō', 1321:'Genkō', 1324:'Shōchū', 1326:'Karyaku', 1329:'Gentoku',
    1331:'Genkō', 1334:'Kenmu', 1336:'Engen', 1338:'Ryakuō', 1342:'Kōei', 1345:'Jōwa',
    1350:'Kannō', 1352:'Bunna', 1354:'Enbun', 1361:'Kōan', 1362:'Jōji', 1368:'Ōan',
    1375:'Eiwa', 1379:'Kōryaku', 1381:'Eitoku', 1384:'Shitoku', 1387:'Kakei', 1389:'Kōō',
    1390:'Meitoku', 1394:'Ōei', 1428:'Shōchō', 1429:'Eikyō', 1441:'Kakitsu', 1444:'Bun’an',
    1449:'Hōtoku', 1452:'Kyōtoku', 1455:'Kōshō', 1457:'Chōroku', 1460:'Kanshō',
    1466:'Bunshō', 1467:'Ōnin', 1469:'Bunmei', 1487:'Chōkyō', 1489:'Entoku', 1492:'Meiō',
    1501:'Bunki', 1504:'Eishō', 1521:'Daiei', 1528:'Kyōroku', 1532:'Tenbun', 1555:'Kōji',
    1558:'Eiroku', 1570:'Genki', 1573:'Tenshō', 1592:'Bunroku', 1596:'Keichō', 1615:'Genna',
    1624:'Kan’ei', 1644:'Shōhō', 1648:'Keian', 1652:'Jōō', 1655:'Meireki', 1658:'Manji',
    1661:'Kanbun', 1673:'Enpō', 1681:'Tenna', 1684:'Jōkyō', 1688:'Genroku', 1704:'Hōei',
    1711:'Shōtoku', 1716:'Kyōhō', 1736:'Genbun', 1741:'Kanpō', 1744:'Enkyō', 1748:'Kan’en',
    1751:'Hōreki', 1764:'Meiwa', 1772:'An’ei', 1781:'Tenmei', 1789:'Kansei', 1801:'Kyōwa',
    1804:'Bunka', 1818:'Bunsei', 1830:'Tenpō', 1844:'Kōka', 1848:'Kaei', 1854:'Ansei',
    1860:'Man’en', 1861:'Bunkyū', 1864:'Genji', 1865:'Keiō', 1868:'Meiji'
  };
  var START = Object.keys(R).map(Number).sort(function (a, b) { return a - b; });

  function eraAt(year) {
    year = Math.round(year);
    if (year < START[0]) return null;
    var lo = 0, hi = START.length - 1, idx = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (START[mid] <= year) { idx = mid; lo = mid + 1; } else { hi = mid - 1; }
    }
    if (idx < 0) return null;
    var s = START[idx];
    return { name: R[s], n: year - s + 1 };
  }

  function locale() {
    var de = document.documentElement;
    return de.getAttribute('data-locale') || de.lang || 'zh';
  }

  function patch() {
    var app = window.atlasApp;
    if (!app || app.__nihonEraEnPatched) return false;
    var base = app.formatEraLabel;
    if (typeof base !== 'function') return false;
    app.__nihonEraEnPatched = true;
    app.formatEraLabel = function (year) {
      if (locale() !== 'en') return base.call(this, year);
      if (year === null || year === undefined || year === '') return '';
      var e = eraAt(year);
      if (!e) return base.call(this, year);
      return e.name + ' ' + e.n;
    };
    try { app._syncScrubberUi && app._syncScrubberUi(); } catch (err) {}
    return true;
  }

  var n = 0;
  var iv = setInterval(function () {
    n++;
    if (patch()) clearInterval(iv);
    else if (n > 120) clearInterval(iv);
  }, 200);
})();
