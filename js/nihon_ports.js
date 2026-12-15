/* 首帧语言预对齐（v171）：静态页写死 <html lang="ja">，应用启动只认地址栏的 ?lang=，
   没有参数就按日语起。SW 装好之前的那一次导航拿不到注入层，于是中文/英文浏览器第一次
   进站先落在日语界面，应用还会把 lang=ja 写回地址，之后一直日语。
   本文件排在 n29_data / n29_app 之前执行，所以在应用读地址之前先把 lang 写好。
   优先级与 lang_default 一致：手动选择 > 地址参数 > 浏览器语言 > 简体。 */
(function () {
  try {
    var K = 'ni-lang-pref';
    var p = '';
    try { p = localStorage.getItem(K) || ''; } catch (e0) {}
    var n = (navigator.language || navigator.userLanguage || '').toLowerCase();
    var ja = n.indexOf('ja') === 0, en = n.indexOf('en') === 0;
    var man = false;
    try { man = localStorage.getItem('ni-lang-manual') === '1'; } catch (e1) {}
    /* 顺序陷阱（v231）：交替式写成 (ja|en|zh|zh-tw) 时，正则先吃 `zh` 就停，
       `?lang=zh-tw` 会被读成 zh，随后把地址改写成 lang=zh —— 繁体分享链整条落简体。
       这里把长写法排前面，并兼容 zh-hk / zh-mo / hant。 */
    var m = /[?&]lang=(zh-tw|zh-hant|zh-hk|zh-mo|hant|ja|en|zh)/i.exec(location.search);
    var mv = m ? String(m[1]).toLowerCase() : '';
    if ((mv === 'zh-hk' || mv === 'zh-mo' || mv === 'zh-hant' || mv === 'hant')) mv = 'zh-tw';
    /* v231：日文浏览器只在「地址里没写 lang」时才把自己的偏好塞进 localStorage，
       否则分享出去的 ?lang=en / ?lang=zh 链在日文浏览器里会被改写成日文。 */
    if (ja && !man && !m && p !== 'ja') { p = 'ja'; try { localStorage.setItem(K, 'ja'); } catch (e2) {} }
    var want = (p === 'ja' || p === 'en' || p === 'zh' || p === 'zh-tw') ? p
      : (mv ? mv : (ja ? 'ja' : (en ? 'en' : 'zh')));
    var u = new URL(location.href);
    if (want && u.searchParams.get('lang') !== want) {
      u.searchParams.set('lang', want);
      history.replaceState(history.state || null, '', u.toString());
    }
  } catch (e) {}
})();

/* nihon_ports.js —— 「港口」图层：各时代重要港湾（v1 · pt1）
   把原「街道・関所／山川关隘」一栏改为港口。数据按年代区间显示，
   地理坐标取今日港湾位置（示意），名称随语言切换。
   不依赖 app.js 内部方法，只用公开的 atlasApp.year / atlasApp.projector。 */
(function () {
  "use strict";
  if (window.__NIHON_PORTS__) return;
  window.__NIHON_PORTS__ = true;

  /* [ja, zh, en, lng, lat, from, to, era(zh), note(zh)] */
  var P = [
    /* —— 古墳·弥生 —— */
    ["難波津", "难波津", "Naniwa-tsu", 135.44, 34.652, 300, 1185, "古坟—平安", "畿内门户，遣隋使、遣唐使发舶地"],
    ["住吉津", "住吉津", "Sumiyoshi-tsu", 135.43, 34.612, 300, 900, "古坟—平安", "住吉大社前，住吉津"],
    ["博多津", "博多津", "Hakata-tsu", 130.40, 33.595, 300, 1868, "古坟—江户", "西海要冲，遣唐使、日宋日明贸易"],
    ["伊都国港", "伊都国港", "Ito port", 130.21, 33.55, 100, 500, "弥生", "倭奴国王印所在，三世纪交易据点"],
    ["坊津", "坊津", "Bōnotsu", 130.34, 31.25, 500, 1600, "古坟—安土", "南海道良港，遣唐使寄泊、南蛮贸易"],
    ["敦賀津", "敦贺津", "Tsuruga-tsu", 136.07, 35.655, 600, 1868, "飞鸟—江户", "日本海侧门户，渤海使、北陆物产集散"],
    ["土崎湊", "土崎凑", "Tsuchizaki-minato", 140.07, 39.75, 700, 1868, "奈良—江户", "出羽国秋田郡的北前船寄港地"],
    ["塩竈港", "盐灶港", "Shiogama", 141.02, 38.33, 724, 1868, "奈良—江户", "陆奥国府多贺城的外港"],
    ["小浜", "小滨", "Obama", 135.75, 35.505, 700, 1868, "奈良—江户", "若狭国府，日本海侧转运港"],
    ["桑名", "桑名", "Kuwana", 136.68, 35.06, 700, 1600, "奈良—安土", "伊势湾头，东海道渡口"],
    /* —— 平安 —— */
    ["大輪田泊", "大轮田泊", "Ōwada-no-tomari", 135.17, 34.675, 1160, 1580, "平安—安土", "平清盛修筑，日宋贸易的人工港"],
    ["厳島", "严岛", "Itsukushima", 132.32, 34.30, 800, 1600, "平安—安土", "平氏海上交通与神社门前町"],
    ["尾道", "尾道", "Onomichi", 133.19, 34.41, 900, 1868, "平安—江户", "濑户内海西航路要津"],
    /* —— 鎌倉 —— */
    ["鎌倉（由比ヶ浜）", "镰仓（由比滨）", "Kamakura (Yuigahama)", 139.54, 35.305, 1185, 1333, "镰仓", "幕府外港，宋商船寄泊"],
    /* —— 南北朝·室町·戦国 —— */
    ["堺", "堺", "Sakai", 135.47, 34.58, 1360, 1868, "南北朝—江户", "自治都市，日明勘合贸易与铁炮贸易"],
    ["上関", "上关", "Kaminoseki", 132.02, 33.83, 1350, 1600, "南北朝—安土", "周防大内的濑户内海门阀港"],
    ["温泉津", "温泉津", "Yunotsu", 132.40, 35.10, 1400, 1868, "室町—江户", "石见银山银铜的输出港"],
    ["酒田", "酒田", "Sakata", 139.83, 38.92, 1450, 1868, "室町—江户", "最上川河口，北方贸易与北前船"],
    ["直江津", "直江津", "Naoetsu", 138.24, 37.17, 1400, 1868, "室町—江户", "越后国府与北陆海运转口"],
    ["平戸", "平户", "Hirado", 129.55, 33.36, 1550, 1641, "战国—江户", "葡萄牙、荷兰商馆，南蛮贸易"],
    ["長崎", "长崎", "Nagasaki", 129.87, 32.745, 1571, 1868, "战国—江户", "1571 开港，锁国期唯一对欧贸易港"],
    /* —— 安土桃山 —— */
    ["大坂", "大坂", "Osaka", 135.45, 34.66, 1583, 1868, "安土—江户", "秀吉筑城后成全国物资集散港"],
    ["松前", "松前", "Matsumae", 140.43, 41.87, 1600, 1868, "江户", "松前藩，虾夷地与北方贸易窗口"],
    /* —— 江户 —— */
    ["江戸（日本橋）", "江户（日本桥）", "Edo (Nihonbashi)", 139.78, 35.66, 1603, 1868, "江户", "河岸与日本桥，幕府物资集散"],
    ["厳原", "严原", "Izuhara", 129.29, 34.20, 1609, 1868, "江户", "对马藩，朝鲜通信使与日朝贸易"],
    ["三国湊", "三国凑", "Mikuni-minato", 136.20, 36.22, 1600, 1868, "江户", "越前三国，北前船与俄船来航地"],
    ["輪島", "轮岛", "Wajima", 136.90, 37.39, 1600, 1868, "江户", "能登轮岛，漆器与北前船寄港"],
    ["浦賀", "浦贺", "Uraga", 139.72, 35.24, 1720, 1868, "江户", "江户湾入口，1853 佩里来航"],
    ["下田", "下田", "Shimoda", 138.95, 34.67, 1854, 1868, "江户末", "1854 日美和亲条约开港"],
    ["箱館", "箱馆", "Hakodate", 140.75, 41.78, 1854, 1868, "江户末", "1854 开港，北海道南部门户"],
    ["横浜", "横滨", "Yokohama", 139.64, 35.44, 1859, 1945, "江户末—昭和", "1859 开港，生丝贸易第一大港"],
    /* —— 明治 —— */
    ["神戸", "神户", "Kobe", 135.19, 34.68, 1868, 1945, "明治—昭和", "1868 开港，兵库津改建的近代港"],
    ["新潟", "新潟", "Niigata", 139.04, 37.92, 1869, 1945, "明治—昭和", "1858 条约开港，1869 实际开港"],
    ["門司", "门司", "Moji", 130.94, 33.94, 1870, 1945, "明治—昭和", "九州门户，石炭输出港"],
    ["若松", "若松", "Wakamatsu", 130.80, 33.90, 1870, 1945, "明治—昭和", "洞海湾，筑丰煤田输出港"],
    ["小樽", "小樽", "Otaru", 141.00, 43.20, 1872, 1945, "明治—昭和", "北海道开拓使指定港，石炭与鲱鱼输出"],
    ["兵庫津", "兵库津", "Hyogo-tsu", 135.185, 34.683, 1580, 1867, "安土—江户", "大轮田泊的后身，江户期西国海运枢纽"],
    ["長崎港", "长崎港", "Nagasaki", 129.87, 32.745, 1868, 1945, "明治—昭和", "三菱长崎造船所，对华与对欧航线起点"],
    ["函館港", "函馆港", "Hakodate", 140.72, 41.775, 1868, 1945, "明治—昭和", "北海道南端，北洋渔业与对俄贸易"],
    ["大阪港", "大阪港", "Osaka", 135.44, 34.655, 1868, 1945, "明治—昭和", "安治川口，全国物产集散与纺织出口"],
    ["東京港", "东京港", "Tokyo", 139.78, 35.63, 1868, 1945, "明治—昭和", "芝浦、深川一线，首都物资与外贸"],
    ["博多港", "博多港", "Hakata", 130.40, 33.605, 1868, 1945, "明治—昭和", "九州北岸，对朝鲜与华北航线"],
    ["敦賀港", "敦贺港", "Tsuruga", 136.07, 35.66, 1868, 1945, "明治—昭和", "对俄、对满洲航线的日本海侧起点"],
    ["室蘭港", "室兰港", "Muroran", 140.97, 42.32, 1872, 1945, "明治—昭和", "胆振石炭与炼铁输出港"]
  ];

  /* 英文界面的港湾说明：主表 note/era 只有中文，英文界面原先直接漏出中文。
     按日文港名索引，缺项自动退回中文，不会出现空白。 */
  var EN = {
    "難波津": ["Kofun–Heian", "Gateway to the Kinai; departure port for missions to Sui and Tang China"],
    "住吉津": ["Kofun–Heian", "In front of Sumiyoshi Shrine; the old Sumiyoshi landing"],
    "博多津": ["Kofun–Edo", "Chief landing on the western sea; missions to Tang China, later Song and Ming trade"],
    "伊都国港": ["Yayoi", "Where the Gold Seal of the King of Na was found; a third-century trading base"],
    "坊津": ["Kofun–Azuchi", "Fine harbour on the Nankaidō; stopover for Tang missions, later Nanban trade"],
    "敦賀津": ["Asuka–Edo", "Gateway on the Japan Sea side; embassies from Balhae and Hokuriku goods"],
    "土崎湊": ["Nara–Edo", "Port of call for kitamaebune in Akita County, Dewa Province"],
    "塩竈港": ["Nara–Edo", "Outer port of Taga Castle, seat of Mutsu Province"],
    "小浜": ["Nara–Edo", "Seat of Wakasa Province; transshipment port on the Japan Sea side"],
    "桑名": ["Nara–Azuchi", "Head of Ise Bay; ferry crossing on the Tōkaidō"],
    "大輪田泊": ["Heian–Azuchi", "Built by Taira no Kiyomori; artificial harbour for Song trade"],
    "厳島": ["Heian–Azuchi", "Taira sea routes and the shrine town of Itsukushima"],
    "尾道": ["Heian–Edo", "Key junction on the western Inland Sea route"],
    "鎌倉（由比ヶ浜）": ["Kamakura", "Outer port of the shogunate; Song merchant ships called here"],
    "堺": ["Nanbokuchō–Edo", "Self-governing city; Ming tally trade and the gun trade"],
    "上関": ["Nanbokuchō–Azuchi", "Inland Sea gateway port of the Ōuchi of Suō"],
    "温泉津": ["Muromachi–Edo", "Export port for the silver and copper of Iwami Ginzan"],
    "酒田": ["Muromachi–Edo", "Mouth of the Mogami River; northern trade and kitamaebune"],
    "直江津": ["Muromachi–Edo", "Seat of Echigo Province; Hokuriku sea transshipment"],
    "平戸": ["Sengoku–Edo", "Portuguese and Dutch trading houses; Nanban trade"],
    "長崎": ["Sengoku–Edo", "Opened 1571; the only European trade port in the seclusion era"],
    "大坂": ["Azuchi–Edo", "Became the national entrepôt after Hideyoshi built his castle"],
    "松前": ["Edo", "Matsumae domain; window on Ezo and the northern trade"],
    "江戸（日本橋）": ["Edo", "River banks and Nihonbashi; shogunal goods hub"],
    "厳原": ["Edo", "Tsushima domain; Korean embassies and Japan–Korea trade"],
    "三国湊": ["Edo", "Mikuni in Echizen; kitamaebune and Russian ship landings"],
    "輪島": ["Edo", "Wajima in Noto; lacquerware and kitamaebune calls"],
    "浦賀": ["Edo", "Entrance to Edo Bay; Perry's arrival in 1853"],
    "下田": ["Late Edo", "Opened under the 1854 Treaty of Kanagawa"],
    "箱館": ["Late Edo", "Opened 1854; southern gateway to Hokkaido"],
    "横浜": ["Late Edo–Shōwa", "Opened 1859; leading port of the silk trade"],
    "神戸": ["Meiji–Shōwa", "Opened 1868; modern port rebuilt from Hyōgo-tsu"],
    "新潟": ["Meiji–Shōwa", "Treaty port of 1858; actually opened in 1869"],
    "門司": ["Meiji–Shōwa", "Gateway to Kyushu; coal export port"],
    "若松": ["Meiji–Shōwa", "Dōkai Bay; export port for the Chikuhō coalfield"],
    "小樽": ["Meiji–Shōwa", "Picked by the Hokkaido Colonisation Office; coal and herring exports"],
    "兵庫津": ["Azuchi–Edo", "Successor to Ōwada-no-tomari; western Japan shipping hub in the Edo period"],
    "長崎港": ["Meiji–Shōwa", "Mitsubishi Nagasaki shipyards; terminus of routes to China and Europe"],
    "函館港": ["Meiji–Shōwa", "Southern tip of Hokkaido; northern fisheries and trade with Russia"],
    "大阪港": ["Meiji–Shōwa", "Mouth of the Aji River; national goods and textile exports"],
    "東京港": ["Meiji–Shōwa", "Shibaura and Fukagawa; capital supplies and foreign trade"],
    "博多港": ["Meiji–Shōwa", "North coast of Kyushu; routes to Korea and north China"],
    "敦賀港": ["Meiji–Shōwa", "Japan Sea terminus for routes to Russia and Manchuria"],
    "室蘭港": ["Meiji–Shōwa", "Iburi coal and iron export port"]
  };

  /* 日文界面的港湾说明：主表 era/note 只有中文，日文界面原先直接用中文读。
     逻辑同英文表，缺项自动退回原中文。 */
  var JA = {
    "難波津": ["古墳—平安", "畿内の玄関口、遣隋使・遣唐使の出発地"],
    "住吉津": ["古墳—平安", "住吉大社の前、住吉津"],
    "博多津": ["古墳—江戸", "西海の要衝、遣唐使と日宋・日明貿易"],
    "伊都国港": ["弥生", "倭奴国王印の出土地、三世紀の交易拠点"],
    "坊津": ["古墳—安土", "南海道の良港、遣唐使の寄泊と南蛮貿易"],
    "敦賀津": ["飛鳥—江戸", "日本海側の門戸、渤海使と北陸物産の集散"],
    "土崎湊": ["奈良—江戸", "出羽国秋田郡の北前船寄港地"],
    "塩竈港": ["奈良—江戸", "陸奥国府多賀城の外港"],
    "小浜": ["奈良—江戸", "若狭国府、日本海側の中継港"],
    "桑名": ["奈良—安土", "伊勢湾奥、東海道の渡し場"],
    "大輪田泊": ["平安—安土", "平清盛が修築、日宋貿易の人工港"],
    "厳島": ["平安—安土", "平氏の海上交通と神社の門前町"],
    "尾道": ["平安—江戸", "瀬戸内海西航路の要津"],
    "鎌倉（由比ヶ浜）": ["鎌倉", "幕府の外港、宋の商船が寄泊"],
    "堺": ["南北朝—江戸", "自治都市、日明勘合貿易と鉄砲貿易"],
    "上関": ["南北朝—安土", "周防大内の瀬戸内海の門閥港"],
    "温泉津": ["室町—江戸", "石見銀山の銀銅の積出港"],
    "酒田": ["室町—江戸", "最上川河口、北方貿易と北前船"],
    "直江津": ["室町—江戸", "越後国府と北陸海運の中継地"],
    "平戸": ["戦国—江戸", "ポルトガル・オランダ商館、南蛮貿易"],
    "長崎": ["戦国—江戸", "1571 開港、鎖国期唯一の対欧貿易港"],
    "大坂": ["安土—江戸", "秀吉の築城後、全国の物資集散港に"],
    "松前": ["江戸", "松前藩、蝦夷地と北方貿易の窓口"],
    "江戸（日本橋）": ["江戸", "河岸と日本橋、幕府の物資集散地"],
    "厳原": ["江戸", "対馬藩、朝鮮通信使と日朝貿易"],
    "三国湊": ["江戸", "越前三国、北前船とロシア船の来航地"],
    "輪島": ["江戸", "能登輪島、漆器と北前船の寄港"],
    "浦賀": ["江戸", "江戸湾の入口、1853 ペリー来航"],
    "下田": ["江戸末", "1854 日米和親条約による開港"],
    "箱館": ["江戸末", "1854 開港、北海道南の玄関口"],
    "横浜": ["江戸末—昭和", "1859 開港、生糸貿易の最大港"],
    "神戸": ["明治—昭和", "1868 開港、兵庫津を改めた近代港"],
    "新潟": ["明治—昭和", "1858 条約開港、1869 実際開港"],
    "門司": ["明治—昭和", "九州の門戸、石炭積出港"],
    "若松": ["明治—昭和", "洞海湾、筑豊炭田の積出港"],
    "小樽": ["明治—昭和", "北海道開拓使の指定港、石炭と鰊の積出"],
    "兵庫津": ["安土—江戸", "大輪田泊の後身、江戸期西国海運の拠点"],
    "長崎港": ["明治—昭和", "三菱長崎造船所、対華・対欧航路の起点"],
    "函館港": ["明治—昭和", "北海道南端、北洋漁業と対露貿易"],
    "大阪港": ["明治—昭和", "安治川口、全国物産の集散と紡績輸出"],
    "東京港": ["明治—昭和", "芝浦・深川筋、首都物資と貿易"],
    "博多港": ["明治—昭和", "九州北岸、対朝鮮・対華北航路"],
    "敦賀港": ["明治—昭和", "対露・対満航路の日本海側起点"],
    "室蘭港": ["明治—昭和", "胆振の石炭と製鉄の積出港"]
  };

  var NS = "http://www.w3.org/2000/svg";
  var lastKey = "", group = null, wired = false;

  function app() { return window.atlasApp; }
  function el(id) { return document.getElementById(id); }
  function locale() { return document.documentElement.getAttribute("data-locale") || "ja"; }

  function isHant() {
    var m = locale();
    return m === "zh-tw" || m === "zh-hk" || m === "zh-mo" || m === "zh-hant";
  }
  /* 繁体读者读简体表：借 zh_hant.js 的转换器（懒加载，未就绪时先出简体、下一拍再转） */
  function hant(s) {
    if (!isHant()) return s;
    try {
      if (window.ZH_HANT_CONV && window.ZH_HANT_CONV.toHant) return window.ZH_HANT_CONV.toHant(s);
    } catch (e) {}
    return s;
  }

  function nameOf(p) {
    var m = locale();
    if (m === "zh" || isHant()) return hant(p[1]);
    return m === "en" ? p[2] : p[0];
  }

  function ensureGroup() {
    var a = app();
    if (!a || !a.svg) return null;
    var g = document.getElementById("grp-ports");
    if (!g) {
      g = document.createElementNS(NS, "g");
      g.setAttribute("id", "grp-ports");
      g.setAttribute("class", "grp-ports");
      var svg = a.svg;
      var anchor = document.getElementById("grp-milestones");
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(g, anchor);
      else svg.appendChild(g);
    }
    return g;
  }

  function zoomKey(a) {
    try {
      var p1 = a.projector.toScreen(136, 35), p2 = a.projector.toScreen(137, 35);
      return Math.round(Math.abs(p2[0] - p1[0]) * 10);
    } catch (e) { return "x"; }
  }

  function draw(force) {
    var a = app();
    if (!a || !a.projector) return;
    var g = ensureGroup();
    if (!g) return;
    var y = Number(a.year || 0);
    /* 繁体读者：转换器未到位时先画简体，等 zh_hant.js 到货后 key 变化自动重画一遍 */
    var key = y + "|" + zoomKey(a) + "|" + locale() +
      (isHant() && !window.ZH_HANT_CONV ? "|h0" : "|h1");
    if (!force && key === lastKey) { sync(); return; }
    lastKey = key;

    var box = g.getBoundingClientRect ? g : null;
    while (g.firstChild) g.removeChild(g.firstChild);
    var vis = 0, placed = [];
    /* 手机窄屏按 1.0 倍、桌面稍大 1.1 倍，保证两种屏幕上都不压地名 */
    var S = (window.innerWidth || document.documentElement.clientWidth || 1280) >= 900 ? 1.1 : 1;
    /* 都邑／国府名占着的方块，港口锚标不压字：落在字里的点位本帧不画，放大后自动出现 */
    var labelRects = [], padX = 8, padY = 5;
    try {
      var m = a.svg.getScreenCTM();
      var sc = (m && m.a) || 1;
      padX = 8 / sc; padY = 5 / sc;
      var sts = a.svg.querySelectorAll("text.name");
      for (var k = 0; k < sts.length; k++) {
        if (sts[k].closest && sts[k].closest("#grp-ports")) continue;
        var rc = sts[k].getBoundingClientRect();
        if (rc.width > 1 && rc.height > 1) {
          labelRects.push({
            left: (rc.left - m.e) / m.a, right: (rc.right - m.e) / m.a,
            top: (rc.top - m.f) / m.d, bottom: (rc.bottom - m.f) / m.d
          });
        }
      }
    } catch (eR) {}
    for (var i = 0; i < P.length; i++) {
      var p = P[i];
      if (y < p[5] || y > p[6]) continue;
      var xy;
      try { xy = a.projector.toScreen(p[3], p[4]); } catch (e) { continue; }
      if (!isFinite(xy[0]) || !isFinite(xy[1])) continue;
      var onLabel = false;
      for (var lr = 0; lr < labelRects.length; lr++) {
        var R = labelRects[lr];
        if (xy[0] > R.left - padX && xy[0] < R.right + padX && xy[1] > R.top - padY && xy[1] < R.bottom + padY) { onLabel = true; break; }
      }
      /* 压在地名上时先试着让开半格，实在让不开（四周都是字）本帧不画，放大后重现 */
      if (onLabel) {
        var pu = 1 / ((a.svg.getScreenCTM() || { a: 1 }).a || 1);
        var offs = [[0, -7 * pu], [-9 * pu, 0], [9 * pu, 0], [0, 7 * pu], [-9 * pu, -7 * pu], [9 * pu, -7 * pu]];
        var moved = false;
        for (var oi = 0; oi < offs.length && !moved; oi++) {
          var tx = xy[0] + offs[oi][0], ty = xy[1] + offs[oi][1], hitL = false;
          for (var lj = 0; lj < labelRects.length; lj++) {
            var R2 = labelRects[lj];
            if (tx > R2.left - padX && tx < R2.right + padX && ty > R2.top - padY && ty < R2.bottom + padY) { hitL = true; break; }
          }
          if (!hitL) { xy = [tx, ty]; moved = true; }
        }
        if (!moved) continue;
      }
      /* 同一点位附近多港（如难波津／住吉津／大轮田泊）在低倍视图下会叠死：
         屏幕距离不足 10px 时只保留先出现的一处，放大后自然分开重现。 */
      var tooClose = false;
      for (var q = 0; q < placed.length; q++) {
        var ddx = placed[q].x - xy[0], ddy = placed[q].y - xy[1];
        if (ddx * ddx + ddy * ddy < 100) { tooClose = true; break; }
      }
      if (tooClose) continue;
      var nod = document.createElementNS(NS, "g");
      nod.setAttribute("class", "port-node");
      nod.setAttribute("transform", "translate(" + xy[0].toFixed(1) + "," + xy[1].toFixed(1) + ")");
      nod.setAttribute("data-name", p[0]);
      /* 世界通用的海图锚形：环 + 锚杆 + 锚横杆 + 锚爪，线稿风格（约 8.5px 高） */
      var AD = "M0,-4.45A0.85,0.85 0 1 0 0,-2.75A0.85,0.85 0 1 0 0,-4.45M0,-2.75V3M-2.1,-1.75H2.1M-2.8,1.6Q0,4.05 2.8,1.6M-2.8,1.6L-2.36,0.4M2.8,1.6L2.36,0.4";
      var halo = document.createElementNS(NS, "path");
      halo.setAttribute("class", "anchor-halo");
      halo.setAttribute("d", AD);
      nod.appendChild(halo);
      var anc = document.createElementNS(NS, "path");
      anc.setAttribute("class", "anchor");
      anc.setAttribute("d", AD);
      nod.appendChild(anc);
      if (S !== 1) {
        halo.setAttribute("transform", "scale(" + S + ")");
        anc.setAttribute("transform", "scale(" + S + ")");
      }
      var hit = document.createElementNS(NS, "circle");
      hit.setAttribute("class", "hit");
      hit.setAttribute("r", (3.8 * S).toFixed(2));
      nod.appendChild(hit);
      var t = document.createElementNS(NS, "text");
      t.setAttribute("class", "name");
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("dy", (-6.4 * S).toFixed(1));
      t.textContent = nameOf(p);
      nod.appendChild(t);
      var tip = document.createElementNS(NS, "title");
      var lc = locale(), pe = EN[p[0]], pj = JA[p[0]];
      if (lc === "en") {
        tip.textContent = pe ? p[2] + " (" + pe[0] + ") · " + pe[1] : p[2] + " (" + p[7] + ") · " + p[8];
      } else if (lc === "zh" || isHant()) {
        tip.textContent = hant(p[1] + "（" + p[7] + "）· " + p[8]);
      } else {
        tip.textContent = pj ? p[0] + "（" + pj[0] + "）· " + pj[1] : p[0] + "（" + p[7] + "）· " + p[8];
      }
      nod.appendChild(tip);
      g.appendChild(nod);
      placed.push({ x: xy[0], y: xy[1], t: t });
      vis++;
    }
    /* 标签防重叠：两港屏幕距离过近时只留锚标，鼠标悬停再显名 */
    for (var m = 0; m < placed.length; m++) {
      for (var n = m + 1; n < placed.length; n++) {
        var dx = placed[m].x - placed[n].x, dy = placed[m].y - placed[n].y;
        if (dx * dx + dy * dy < 1450) placed[n].t.classList.add("is-crowded");
      }
    }
    /* 港名若被都邑大字压住（HTML 地名层在 SVG 之上），依次试「翻到下方」「挪到右侧」，都不行才收起 */
    var sc2 = (a.svg.getScreenCTM() || { a: 1 }).a || 1;
    function nameHit(px, py, w, h) {
      for (var lk = 0; lk < labelRects.length; lk++) {
        var RL = labelRects[lk];
        if (px + w > RL.left && px < RL.right && py + h > RL.top && py < RL.bottom) return true;
      }
      return false;
    }
    for (var v2 = 0; v2 < placed.length; v2++) {
      var pv = placed[v2];
      var tw = pv.t.getComputedTextLength ? pv.t.getComputedTextLength() : 20;
      var th = 10 / sc2;
      if (!nameHit(pv.x - tw / 2, pv.y - 6.4 * S - 7 / sc2, tw, th)) continue;
      pv.t.setAttribute("dy", (11 * S).toFixed(1));
      if (!nameHit(pv.x - tw / 2, pv.y + 11 * S - 7 / sc2, tw, th)) continue;
      pv.t.setAttribute("text-anchor", "start");
      pv.t.setAttribute("dx", (9 * S).toFixed(1));
      pv.t.setAttribute("dy", (-2 * S).toFixed(1));
      if (!nameHit(pv.x + 9 * S, pv.y - 2 * S - 7 / sc2, tw, th)) continue;
      pv.t.setAttribute("dx", "0");
      pv.t.setAttribute("dy", (-6.4 * S).toFixed(1));
      pv.t.setAttribute("text-anchor", "middle");
      pv.t.classList.add("is-crowded");
    }
    var cnt = el("txt-ports-count");
    if (cnt) cnt.textContent = vis ? "（" + vis + "）" : "";
    sync();
  }

  function sync() {
    var g = document.getElementById("grp-ports");
    var c = el("chk-corridors");
    if (!g) return;
    var show = c ? c.checked : true;
    g.classList.toggle("is-hidden", !show);
    if (c && c.parentElement) c.parentElement.classList.toggle("is-empty", !g.childNodes.length);
  }

  function wire() {
    if (wired) return;
    var c = el("chk-corridors");
    if (!c) return;
    wired = true;
    c.addEventListener("change", function () { draw(true); });
    var a = app();
    if (a) {
      var oj = a.jumpToYear;
      if (typeof oj === "function" && !a.__portsJump) {
        a.__portsJump = true;
        a.jumpToYear = function () {
          var r = oj.apply(a, arguments);
          setTimeout(function () { try { draw(true); } catch (e) {} }, 40);
          return r;
        };
      }
    }
  }

  /* 旧「街道・関所」层常年隐藏：
     改由 grp-ports 承担该开关，避免两个图层同时点着却什么都看不到。 */
  function hideOldCorridors() {
    var old = el("grp-corridors");
    if (old && old.style.display !== "none") old.style.display = "none";
    var chip = el("chk-corridors");
    if (chip && chip.parentElement) {
      var t = (locale() === "zh" || isHant()) ? hant("各时代重要港口（点开看港湾与年代）")
        : locale() === "en" ? "Major ports by era" : "各時代の重要港湾（港湾と年代）";
      if (chip.parentElement.title !== t) chip.parentElement.title = t;
    }
  }

  function tick() {
    var a = app();
    if (a && a.projector) {
      wire();
      hideOldCorridors();
      try { draw(false); } catch (e) {}
    }
    setTimeout(tick, 700);
  }

  try {
    new MutationObserver(function () { setTimeout(function () { try { draw(true); } catch (e) {} }, 60); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-locale", "lang"] });
  } catch (e) {}

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(tick, 300); });
  else setTimeout(tick, 300);
})();

/* 首访补丁队列：把平时靠 Service Worker 注入的那批脚本在静态层补上
   （点史志定位、史事勘误、史事注、手机顶栏、搜索补漏、史事卡）。
   队列本身在 nihon_first_visit.js，这里只做一次挂载。 */
(function () {
  if (document.getElementById('nihon-fv-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-fv-loader';
  s.src = 'js/nihon_first_visit.js?v=fv20';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 首访语言守卫（lg2）：SW 注入层里那道守卫（v170/v172）要等 SW 装好才存在，
   而应用启动时内部先按英文壳 setMode('en')，会把地址栏写成 ?lang=en。
   日语浏览器在首访（没有 SW）就会被 locale_nav 判成「壳是 ja、地址写 en」，
   再整页重载一次才回到日语。守卫下沉到这里 —— 本文件排在 n29_data / n29_app
   之前执行，首访也生效；手动在语言菜单切过（ni-lang-manual=1）就不拦，
   切英文照常。 */
(function () {
  try {
    if (window.__NIHON_LANG_GUARD_STATIC__) return;
    window.__NIHON_LANG_GUARD_STATIC__ = 1;
    var n = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (n.indexOf('ja') !== 0) return;
    function manual() { try { return localStorage.getItem('ni-lang-manual') === '1'; } catch (e) { return false; } }
    function fixUrl(u) {
      try {
        if (u == null || manual()) return u;
        var s = String(u);
        if (s.indexOf('lang=en') < 0) return u;
        return s.split('lang=en').join('lang=ja');
      } catch (e) { return u; }
    }
    function wrap(proto, name) {
      try {
        var f = proto[name];
        if (typeof f !== 'function' || f.__niGuard) return;
        var w = function (a, b, c) {
          if (proto === History.prototype) return f.call(this, a, b, fixUrl(c));
          return f.call(this, a, b, c);
        };
        w.__niGuard = 1;
        proto[name] = w;
      } catch (e) {}
    }
    wrap(History.prototype, 'replaceState');
    wrap(History.prototype, 'pushState');
    try {
      var sa = Element.prototype.setAttribute;
      if (sa && !sa.__niGuard) {
        var wa = function (k, v) {
          try {
            if (k === 'data-locale' && v === 'en' && this === document.documentElement && !manual()
                && this.getAttribute('data-locale') !== 'en') v = 'ja';
          } catch (e1) {}
          return sa.apply(this, arguments);
        };
        wa.__niGuard = 1;
        Element.prototype.setAttribute = wa;
      }
    } catch (e2) {}
  } catch (e) {}
})();

/* 主页静态出链（pn3）：主页正文几乎全是脚本画的，爬虫读不到几行字。
   在 body 末尾挂一条 1×1 裁剪的隐藏导航（不占版面、不影响首屏），
   把静态专题页做成主页的站内出链；SW 注入层里如果已经挂过（同 id）就跳过。 */
(function () {
  try {
    if (document.getElementById('ni-topics-index')) return;
    var nav = document.createElement('nav');
    nav.id = 'ni-topics-index';
    nav.setAttribute('aria-hidden', 'true');
    nav.setAttribute('tabindex', '-1');
    nav.setAttribute('style', 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0');
    nav.innerHTML = '<h2>专题图志 · 考据专题索引（静态页）</h2><ul>'
      + '<li><a href="topics/index.html">专题图志 · 考据索引（応仁の乱、関ヶ原、元寇、廃藩置県）</a></li>'
      + '<li><a href="topics/onin-1467.html">応仁の乱历史地图（1467—1477 · 山城国京都）</a></li>'
      + '<li><a href="topics/sekigahara-1600.html">関ヶ原の戦い历史地图（1600 · 美浓国不破郡）</a></li>'
      + '<li><a href="topics/genko-1274.html">元寇历史地图（1274 文永之役 · 1281 弘安之役 · 博多湾）</a></li>'
      + '<li><a href="topics/haihan-chiken-1871.html">廃藩置県历史地图（1871 · 二百六十一藩到四十七都道府县）</a></li>'
      + '</ul>';
    (document.body || document.documentElement).appendChild(nav);
  } catch (e) {}
})();
