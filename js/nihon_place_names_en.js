/* 日本站 · 英文界面地图要地标签与断代分期名（v147 / pn2）
   地图上的要地名（#grp-settlements 里的 <text>）与左栏图例抬头（分期名）都来自数据本体，
   没有英文分支。主包对「XX国府」有一整套内建罗马字（Kawachi / Izu / Dazaifu …），
   漏下的是城郭、港町、王府这类 78 个名字，加 40 条分期名，这里就地按文本替换。
   标签宽度会变，替换后让 labelcull 重算间距；中/日文界面完全不碰。 */
(function () {
  'use strict';
  if (window.__NIHON_PLACE_EN__) return;
  window.__NIHON_PLACE_EN__ = true;

  var PLACE = {
    '一乗谷': 'Ichijodani',
    '京都': 'Kyoto',
    '京都（六波羅）': 'Kyoto (Rokuhara)',
    '京都（北朝）': 'Kyoto (Northern Court)',
    '仙台': 'Sendai',
    '伊都国': 'Ito no Kuni',
    '伏見城': 'Fushimi Castle',
    '会津（黒川城）': 'Aizu (Kurokawa Castle)',
    '出羽柵': 'Dewa Stockade',
    '出雲（神庭）': 'Izumo (Kamba)',
    '千島王府': 'Chishima Seat',
    '博多': 'Hakata',
    '厳島（平氏）': 'Miyajima (Taira)',
    '吉備（吉備津）': 'Kibi (Kibitsu)',
    '吉田郡山城': 'Yoshida-Koriyama Castle',
    '吉野（南朝）': 'Yoshino (Southern Court)',
    '名古屋': 'Nagoya',
    '名護屋城': 'Nagoya Castle in Hizen',
    '国分寺（阿波）': 'Kokubun-ji (Awa)',
    '堺': 'Sakai',
    '多賀城': 'Taga Castle',
    '大坂': 'Osaka',
    '大坂城': 'Osaka Castle',
    '大宰府': 'Dazaifu',
    '大宰府政庁（南館）': 'Dazaifu HQ (South Hall)',
    '奈良（南都）': 'Nara (Southern Capital)',
    '奴国': 'Nakoku',
    '安土城': 'Azuchi Castle',
    '対馬（金石城）': 'Tsushima (Kaneishi Castle)',
    '對馬国府': 'Tsushima provincial capital',
    '小樽': 'Otaru',
    '小田原城': 'Odawara Castle',
    '尾道': 'Onomichi',
    '山口（大内）': 'Yamaguchi (Ouchi)',
    '岐阜城': 'Gifu Castle',
    '岡豊城': 'Oko Castle',
    '平城京': 'Heijo-kyo',
    '平安京': 'Heian-kyo',
    '平安京（造営）': 'Heian-kyo (under construction)',
    '平泉（中尊寺）': 'Hiraizumi (Chuson-ji)',
    '平泉（奥州）': 'Hiraizumi (Oshu)',
    '広島': 'Hiroshima',
    '広島城': 'Hiroshima Castle',
    '府内': 'Funai',
    '新潟': 'Niigata',
    '春日山城': 'Kasugayama Castle',
    '月山富田城': 'Gassan-Toda Castle',
    '札幌（開拓使）': 'Sapporo (Colonisation Office)',
    '東京（皇居）': 'Tokyo (Imperial Palace)',
    '東大寺（国分寺）': 'Todai-ji (Provincial Temple)',
    '横浜': 'Yokohama',
    '毛野（前橋）': 'Kenu (Maebashi)',
    '江戸': 'Edo',
    '清洲城': 'Kiyosu Castle',
    '琉球王府': 'Ryukyu Court',
    '神戸': 'Kobe',
    '福原': 'Fukuhara',
    '福岡': 'Fukuoka',
    '箱館（五稜郭）': 'Hakodate (Goryokaku)',
    '米沢': 'Yonezawa',
    '聚楽第': 'Jurakudai',
    '胆沢城': 'Isawa Castle',
    '膽沢（蝦夷）': 'Isawa (Emishi)',
    '花の御所': 'Hana no Gosho',
    '藤原京': 'Fujiwara-kyo',
    '観音寺城': 'Kannonji Castle',
    '躑躅ヶ崎館': 'Tsutsujigasaki Hall',
    '邪馬台国（纒向）': 'Yamatai (Makimuku)',
    '鎌倉': 'Kamakura',
    '鎌倉（関東管領）': 'Kamakura (Kanto Deputy)',
    '長崎': 'Nagasaki',
    '門司': 'Moji',
    '隼人（大隅）': 'Hayato (Osumi)',
    '難波宮': 'Naniwa Palace',
    '飛鳥（豊浦宮）': 'Asuka (Toyura Palace)',
    '首里（琉球藩）': 'Shuri (Ryukyu Domain)',
    '首里（琉球）': 'Shuri (Ryukyu)',
    '駿府': 'Sunpu',
    '鹿児島': 'Kagoshima'
  };

  var PHASE = {
    '古坟前期 · 大和抬头': 'Kofun early · Yamato rises',
    '古坟中期 · 邪马台与诸国造': 'Kofun middle · Yamatai and the kuni no miyatsuko',
    '雄略 · 氏姓制': 'Yuryaku · The uji and kabane order',
    '推古 · 遣隋使与佛教东传': 'Suiko · Embassies to Sui and Buddhism',
    '壬申之乱 · 天武朝集权': 'Jinshin War · Tenmu centralises',
    '大宝律令 · 国郡里制': 'Taiho code · Province, district and village',
    '天平文化 · 东大寺': 'Tempyo culture · Todai-ji',
    '天平 · 国分寺与城柵': 'Tempyo · Provincial temples and frontier forts',
    '摄关极盛 · 道长': 'Regency at its height · Michinaga',
    '延喜 · 国司受领制': 'Engi · Governors and estate holders',
    '院政 · 奥州藤原氏据平泉': 'Cloister rule · The Oshu Fujiwara at Hiraizumi',
    '源平争乱 · 治承寿永（平家四十五国／源氏十四国）': 'Genpei War · Jisho and Juei (Taira 45 provinces, Minamoto 14)',
    '执权确立 · 贞永式目': 'Regency settled · The Goseibai code',
    '承久之乱 · 幕府隆盛': 'Jokyu War · Shogunate ascendant',
    '文永之役 · 元寇与异国警固': 'Bun-ei invasion · Mongols and coastal guard',
    '元弘 · 幕府灭亡与建武新政': 'Genko · Fall of Kamakura and the Kenmu renewal',
    '观应扰乱 · 半济令': 'Kanno troubles · The half-dues edict',
    '南北朝并立 · 观应之扰': 'Two courts · The Kanno disturbance',
    '応永 · 室町安定期与守护领国': 'Oei · Muromachi calm and shugo domains',
    '应仁 · 应仁之乱与守护领国化': 'Onin · The war and shugo domains',
    '明应 · 明应之政变': 'Meio · The Meio coup',
    '明応 · 战国乱世（二十三势力）': 'Meio · Age of war (23 powers)',
    '大永 · 管领失坠与群雄割据': 'Daiei · The kanrei falls, lords divide',
    '天文 · 铁炮传来与下克上': 'Tenbun · Firearms and gekokujo',
    '永禄 · 桶狭间（織田一国 vs 今川三国）': 'Eiroku · Okehazama (Oda one province against Imagawa three)',
    '永禄十一年 · 信長入京': 'Eiroku 11 · Nobunaga enters Kyoto',
    '天正 · 织田併合十九国': 'Tensho · The Oda absorb nineteen provinces',
    '天正三年 · 长篠之战': 'Tensho 3 · Battle of Nagashino',
    '天正十年 · 本能寺与山崎': 'Tensho 10 · Honno-ji and Yamazaki',
    '天正十八 · 小田原与全国统一': 'Tensho 18 · Odawara and the unification',
    '庆长之役 · 五大老体制': 'Keicho invasion · The council of five elders',
    '庆长八年 · 德川开幕，幕藩体制初立': 'Keicho 8 · The Edo shogunate and the domain system',
    '元禄 · 锁国秩序下的列岛': 'Genroku · The islands under seclusion',
    '天明 · 田沼时代与天明饥馑': 'Tenmei · The Tanuma years and the famine',
    '天保 · 内忧外患与海防论': 'Tempo · Crisis within and without',
    '幕末 · 大政奉还（佐幕／倒幕）': 'Bakumatsu · Restoration (shogunate or loyalist)',
    '明治二年 · 版籍奉还': 'Meiji 2 · The domains return their lands',
    '殖产兴业 · 西南战争': 'Industry promoted · The Satsuma Rebellion',
    '明治四年 · 废藩置县': 'Meiji 4 · The domains abolished',
    '明治二十二年 · 立宪与市町村制': 'Meiji 22 · Constitution and local government',
    '明治二十二年 · 市町村制施行': 'Meiji 22 · Municipal government enacted',
    '永正 · 大永の内訌': 'Eisho · The Eisho and Daiei feuds'
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l.indexOf('en') === 0;
  }
  function trim1(x) {
    var a = 0, z = x.length;
    while (a < z) { var c = x.charCodeAt(a); if (c === 32 || c === 9 || c === 10 || c === 13 || c === 12288) a++; else break; }
    while (z > a) { var c2 = x.charCodeAt(z - 1); if (c2 === 32 || c2 === 9 || c2 === 10 || c2 === 13 || c2 === 12288) z--; else break; }
    return x.slice(a, z);
  }

  var n1 = 0, n2 = 0;
  function patchPlaces() {
    var g = document.getElementById('grp-settlements');
    if (!g) return 0;
    var ts = g.getElementsByTagName('text');
    var n = 0;
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      var raw = t.textContent || '';
      var zh = trim1(raw);
      var en = PLACE[zh];
      if (!en || raw === en) continue;
      t.textContent = en;
      n++;
    }
    return n;
  }

  /* 分期名在图例抬头 .key-heading 与「全书」面板头 .pl-head 两处，按整段匹配替换 */
  function patchPhases() {
    var els = document.querySelectorAll('.key-heading, .pl-head');
    var n = 0;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var s = trim1(el.textContent || '');
      var en = PHASE[s];
      if (!en || el.textContent === en) continue;
      el.textContent = en;
      n++;
    }
    return n;
  }

  var CLAN = { '長尾': 'Nagao', '上杉': 'Uesugi' };
  var FULL = { '本願寺': 'Hongan-ji' };

  function hasHan(s) {
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if ((c >= 0x3040 && c <= 0x30ff) || (c >= 0x3400 && c <= 0x9fff)) return true;
    }
    return false;
  }

  /* 图例里带注释的势力名（長尾氏（上杉）这类）主包没翻，按 氏（注） 拆开译；
     文本是 key-entry 里的直系文本节点，与色块 <i> 并列，所以按 childNodes 处理 */
  function patchClan() {
    var els = document.querySelectorAll('#map-key .key-entry');
    var n = 0;
    for (var i = 0; i < els.length; i++) {
      var nodes = els[i].childNodes;
      for (var j = 0; j < nodes.length; j++) {
        var tn = nodes[j];
        if (tn.nodeType !== 3) continue;
        var s = tn.nodeValue || '';
        var f = FULL[s.trim()];
        if (f) { tn.nodeValue = s.replace(s.trim(), f); n++; continue; }
        var p = s.indexOf('氏（');
        if (p < 0) continue;
        var q = s.indexOf('）', p);
        if (q < 0) continue;
        var a = CLAN[s.slice(0, p)], b = CLAN[s.slice(p + 2, q)];
        if (!a || !b) continue;
        var lead = '';
        for (var k = 0; k < p; k++) {
          var ch = s.charCodeAt(k);
          if (ch === 32 || ch === 10 || ch === 9) lead += s.charAt(k); else break;
        }
        tn.nodeValue = lead + a + ' (' + b + ')' + s.slice(q + 1);
        n++;
      }
    }
    return n;
  }

  function resetLc() {
    try { if (window.__NIHON_LABELCULL_RESET__) window.__NIHON_LABELCULL_RESET__(); } catch (e) {}
  }

  function tick() {
    if (!isEn()) return;
    var a = patchPlaces(), b = patchPhases(), c = patchClan();
    if (a || b || c) resetLc();
    if (a) n1 += a;
    if (b) n2 += b;
  }

  try {
    var g0 = document.getElementById('grp-settlements');
    if (g0) new MutationObserver(function () { tick(); }).observe(g0, { childList: true, subtree: true });
    var k0 = document.getElementById('map-key');
    if (k0) new MutationObserver(function () { tick(); }).observe(k0, { childList: true, subtree: true, characterData: true });
  } catch (e) {}

  tick();
  [500, 1500, 3000, 6000].forEach(function (ms) { setTimeout(tick, ms); });
  setInterval(tick, 400);
})();
