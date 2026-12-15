/* 日本站 · 英文界面地望注与今市名（v155 / rmk1）
   要地悬停卡是「城名 + Now 今市名 · 地域 · 注」三段，三段都有中文残留：
   remark（'畿内 · 幕府残影'）与今市名都走 atlasApp 的译名函数，内建英文表没有对应词条。
   这里给 trTerm 与 trModernCity 各包一层：remark 拆成「地域 · 说明」分别译再拼回，
   今市名按市町村表换成罗马字；只有整串全中才换，其余原样透传。中/日界面不装。 */
(function () {
  'use strict';
  if (window.__NIHON_GEO_REMARK_EN__) return;
  window.__NIHON_GEO_REMARK_EN__ = true;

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
  var CITY = {
    'いわき市': 'Iwaki',
    '七尾市': 'Nanao',
    '三島市': 'Mishima',
    '上越市': 'Joetsu',
    '久留米市': 'Kurume',
    '亀岡市': 'Kameoka',
    '京都市': 'Kyoto',
    '今治市': 'Imabari',
    '仙台市': 'Sendai',
    '伊賀市': 'Iga',
    '佐渡市': 'Sado',
    '佐賀市': 'Saga',
    '倉吉市': 'Kurayoshi',
    '函館市': 'Hakodate',
    '前橋市': 'Maebashi',
    '北見市': 'Kitami',
    '千葉市': 'Chiba',
    '南あわじ市': 'Minamiawaji',
    '名古屋市': 'Nagoya',
    '和歌山市': 'Wakayama',
    '和泉市': 'Izumi',
    '垂井町': 'Tarui',
    '壱岐市': 'Iki',
    '多賀城市': 'Tagajo',
    '大分市': 'Oita',
    '大津市': 'Otsu',
    '大阪市': 'Osaka',
    '奈良市': 'Nara',
    '姫路市': 'Himeji',
    '室蘭市': 'Muroran',
    '宮津市': 'Miyazu',
    '対馬市': 'Tsushima',
    '小松市': 'Komatsu',
    '小樽市': 'Otaru',
    '小浜市': 'Obama',
    '山形市': 'Yamagata',
    '岡山市': 'Okayama',
    '岡崎市': 'Okazaki',
    '市原市': 'Ichihara',
    '帯広市': 'Obihiro',
    '平塚市': 'Hiratsuka',
    '広島市': 'Hiroshima',
    '府中市': 'Fuchu',
    '徳島市': 'Tokushima',
    '志摩市': 'Shima',
    '択捉島': 'Etorofu',
    '札幌市': 'Sapporo',
    '東大阪市': 'Higashiosaka',
    '松本市': 'Matsumoto',
    '松江市': 'Matsue',
    '栃木市': 'Tochigi',
    '根室市': 'Nemuro',
    '津山市': 'Tsuyama',
    '浜田市': 'Hamada',
    '浦河町': 'Urakawa',
    '熊本市': 'Kumamoto',
    '甲府市': 'Kofu',
    '盛岡市': 'Morioka',
    '石岡市': 'Ishioka',
    '磐田市': 'Iwata',
    '福山市': 'Fukuyama',
    '福岡市': 'Fukuoka',
    '福島市': 'Fukushima',
    '秋田市': 'Akita',
    '稚内市': 'Wakkanai',
    '総社市': 'Soja',
    '萩市': 'Hagi',
    '行橋市': 'Yukuhashi',
    '西都市': 'Saito',
    '豊岡市': 'Toyooka',
    '越前市': 'Echizen',
    '那覇市': 'Naha',
    '釧路市': 'Kushiro',
    '鈴鹿市': 'Suzuka',
    '防府市': 'Hofu',
    '隠岐の島町': 'Okinoshima',
    '霧島市': 'Kirishima',
    '静岡市': 'Shizuoka',
    '館山市': 'Tateyama',
    '高山市': 'Takayama',
    '高岡市': 'Takaoka',
    '高松市': 'Takamatsu',
    '高知市': 'Kochi',
    '鳥取市': 'Tottori',
    '鹿児島市': 'Kagoshima',
    '元明迁都': 'Genmei’s transfer of capital',
    '副都': 'Secondary capital',
    '南都': 'Nanto (Nara)',
    '奠都': 'Capital established',
    '持统朝新都': 'Jito’s new capital',
    '旧都': 'Former capital',
    '桓武新都': 'Kanmu’s new capital',
    '桓武迁都': 'Kanmu’s transfer of capital',
    '自治都市': 'Self-governing city',
    '邪马台女王都': 'Queen Himiko’s capital',
    '会津若松市': 'Aizu-Wakamatsu',
    '出雲市': 'Izumo',
    '北九州市': 'Kitakyushu',
    '南国市': 'Nankoku',
    '吉野町': 'Yoshino',
    '唐津市': 'Karatsu',
    '堺市': 'Sakai',
    '太宰府市': 'Dazaifu',
    '奥州市': 'Oshu',
    '安来市': 'Yasugi',
    '安芸高田市': 'Aki-Takata',
    '小田原市': 'Odawara',
    '尾道市': 'Onomichi',
    '山口市': 'Yamaguchi',
    '岐阜市': 'Gifu',
    '平泉町': 'Hiraizumi',
    '廿日市市': 'Hatsukaichi',
    '新潟市': 'Niigata',
    '明日香村': 'Asuka',
    '東京都': 'Tokyo',
    '桜井市': 'Sakurai',
    '横浜市': 'Yokohama',
    '橿原市': 'Kashihara',
    '清須市': 'Kiyosu',
    '神戸市': 'Kobe',
    '福井市': 'Fukui',
    '米沢市': 'Yonezawa',
    '糸島市': 'Itoshima',
    '近江八幡市': 'Omi-Hachiman',
    '鎌倉市': 'Kamakura',
    '長崎市': 'Nagasaki',
    '阿波市': 'Awa'
  };
  var NOTE = {
    '三世纪交易据点': '3rd-century trading post',
    '三府之一': 'One of the three presidencies',
    '上杉本城': 'Uesugi castle',
    '东北诸藩': 'Northeastern domains',
    '东北重镇': 'Northeastern stronghold',
    '中山王府': 'Chuzan royal court',
    '今川本拠': 'Imagawa base',
    '伊达本拠': 'Date base',
    '信长本城': 'Nobunaga’s castle',
    '倭奴国王印': 'Seal of the King of Na',
    '元寇防垒': 'Mongol invasion wall',
    '光明天皇': 'Emperor Komyo',
    '六角本城': 'Rokkaku castle',
    '关东管领': 'Kanto kanrei',
    '军港': 'Naval port',
    '出羽经营': 'Dewa frontier',
    '北上川流域': 'Kitakami basin',
    '北条本城': 'Hojo castle',
    '南蛮贸易港': 'Nanban trade port',
    '博多港': 'Hakata port',
    '后北条本城': 'Later Hojo castle',
    '后醍醐行宫': 'Go-Daigo’s residence',
    '国分寺': 'Provincial temple',
    '国造旧地': 'Former kuni-no-miyatsuko seat',
    '国造本拠': 'Kuni-no-miyatsuko base',
    '圣武朝国分寺': 'Shomu’s provincial temple',
    '大内馆': 'Ouchi mansion',
    '大友本拠': 'Otomo base',
    '奥州藤原': 'Oshu Fujiwara',
    '奥州藤原氏': 'Oshu Fujiwara',
    '室町第': 'Muromachi palace',
    '家康旧居': 'Ieyasu’s former residence',
    '家康本拠': 'Ieyasu base',
    '尼子本城': 'Amago castle',
    '岛津本拠': 'Shimazu base',
    '幕府': 'Shogunate',
    '幕府残影': 'Shogunal shadow',
    '平家别业': 'Taira villa',
    '平氏崇敬': 'Taira devotion',
    '开拓使': 'Colonisation Commission',
    '开拓使港': 'Colonisation Commission port',
    '开港场': 'Treaty port',
    '戊辰戦争': 'Boshin War',
    '探题': 'Tandai',
    '推古朝宫室': 'Suiko’s palace',
    '文永之役': 'Bun’ei invasion',
    '日宋贸易港': 'Song trade port',
    '日明贸易': 'Ming trade',
    '朝仓馆': 'Asakura mansion',
    '朝鲜出兵本营': 'Base for the Korean campaigns',
    '未服之地': 'Unsubdued land',
    '武田本城': 'Takeda castle',
    '毛利本城': 'Mori castle',
    '海運要津': 'Key port of call',
    '源氏本拠': 'Minamoto base',
    '田村麻吕置镇': 'Tamuramaro’s garrison',
    '石炭输出': 'Coal exports',
    '秀吉政厅': 'Hideyoshi’s government',
    '秀吉晚年居城': 'Hideyoshi’s late castle',
    '秀吉本城': 'Hideyoshi’s castle',
    '纺织集散': 'Textile market',
    '织田本城': 'Oda castle',
    '藩王': 'Domain lord',
    '西国统辖': 'Western provinces command',
    '贸易港': 'Trade port',
    '造船与贸易': 'Shipbuilding and trade',
    '长宗我部本城': 'Chosokabe castle',
    '陆奥国府': 'Mutsu provincial capital',
    '陆奥镇守府': 'Mutsu garrison',
    '鸿胪馆': 'Korokan guest house'
  };
  /* 城郭名：悬停卡标题也走 trTerm，纯「地名+城」内建表同样不命中 */
  var CASTLE = {
    '伏見城': 'Fushimi Castle',
    '吉田郡山城': 'Yoshida-Koriyama Castle',
    '名護屋城': 'Nagoya Castle',
    '多賀城': 'Taga Castle',
    '大坂城': 'Osaka Castle',
    '安土城': 'Azuchi Castle',
    '小田原城': 'Odawara Castle',
    '岐阜城': 'Gifu Castle',
    '岡豊城': 'Otoyo Castle',
    '広島城': 'Hiroshima Castle',
    '春日山城': 'Kasugayama Castle',
    '月山富田城': 'Gassantoda Castle',
    '清洲城': 'Kiyosu Castle',
    '胆沢城': 'Isawa Castle',
    '観音寺城': 'Kannonji Castle'
  };
  var SEP = ' · ';

  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l.indexOf('en') === 0;
  }

  function trRemark(s) {
    if (typeof s !== 'string' || !s) return null;
    var i = s.indexOf(SEP);
    if (i < 0) return null;
    var a = s.slice(0, i), b = s.slice(i + SEP.length);
    if (!own(REG, a)) return null;
    /* 尾部就是今市名时只留地域：悬停卡前面已经写了「Now 今市名」，再说一遍重复 */
    if (own(CITY, b)) return REG[a];
    if (own(NOTE, b)) return REG[a] + SEP + NOTE[b];
    return null;
  }

  function trCity(s) {
    if (typeof s !== 'string' || !s) return null;
    return own(CITY, s) ? CITY[s] : null;
  }

  function wrap() {
    if (!isEn()) return false;
    var A = window.atlasApp;
    if (!A) return false;
    if (A.__niRmkWrapped) return true;
    var ok = false;
    if (typeof A.trTerm === 'function') {
      var oT = A.trTerm;
      A.trTerm = function (t) {
        if (typeof t === 'string' && own(CASTLE, t)) return CASTLE[t];
        var r = trRemark(t);
        if (r !== null) return r;
        return oT.call(this, t);
      };
      ok = true;
    }
    if (typeof A.trModernCity === 'function') {
      var oC = A.trModernCity;
      A.trModernCity = function (t) {
        var r = trCity(t);
        if (r !== null) return r;
        return oC.call(this, t);
      };
      ok = true;
    }
    if (!ok) return false;
    A.__niRmkWrapped = 1;
    try {
      if (typeof A._renderLegendBox === 'function' && A.lastRenderedSnap) A._renderLegendBox(A.lastRenderedSnap);
    } catch (e) {}
    return true;
  }

  window.__NIHON_GEO_REMARK_TR__ = trRemark;
  window.__NIHON_GEO_CITY_TR__ = trCity;
  if (!wrap()) {
    var n = 0, iv = setInterval(function () {
      if (wrap() || ++n > 200) clearInterval(iv);
    }, 150);
  }
  try {
    new MutationObserver(function () { wrap(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
})();
