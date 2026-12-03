/* 日本站 · 史事库日本化：清空主站中国档案（401 人物 / 110 势力 / 186 地名 / 24 关隘），
   写入 230 位日本人物档案（倭・古墳 250 → 明治 1912），供搜索与侧栏命中。 */
(function () {
  "use strict";
  if (window.__NIHON_PEOPLE__) return;
  window.__NIHON_PEOPLE__ = true;

  var P = [
    {key:"himiko", zh:"卑弥呼", en:"Himiko", courtesyZh:"邪马台国女王 · 魏志倭人传", courtesyEn:"Queen of Yamatai", dynastyKey:"wa", span:[175,248], aliases:["卑彌呼","邪馬台国","邪马台"], evCount:3},
    {key:"toyo", zh:"壹与", en:"Toyo / Iyo", courtesyZh:"卑弥呼之后的女王", courtesyEn:"Successor queen of Yamatai", dynastyKey:"wa", span:[235,270], aliases:["壹與","台与","壱与"], evCount:2},
    {key:"ojin", zh:"应神天皇", en:"Emperor Ojin", courtesyZh:"誉田别尊 · 河内政权", courtesyEn:"16th emperor, patron of learning", dynastyKey:"wa", span:[200,310], aliases:["応神天皇","誉田別"], evCount:3},
    {key:"nintoku", zh:"仁德天皇", en:"Emperor Nintoku", courtesyZh:"大仙陵 · 仁德帝陵", courtesyEn:"Emperor credited with great tumuli", dynastyKey:"wa", span:[257,399], aliases:["仁徳天皇","大仙陵"], evCount:3},
    {key:"yuryaku", zh:"雄略天皇", en:"Emperor Yuryaku", courtesyZh:"倭五王之一 · 大泊濑", courtesyEn:"One of the Five Kings of Wa", dynastyKey:"wa", span:[418,479], aliases:["雄略天皇","大泊瀬"], evCount:3},
    {key:"keitei", zh:"继体天皇", en:"Emperor Keitai", courtesyZh:"越前出身 · 迎入畿内", courtesyEn:"Emperor from Echizen", dynastyKey:"wa", span:[450,531], aliases:["継体天皇"], evCount:2},
    {key:"kinmei", zh:"钦明天皇", en:"Emperor Kinmei", courtesyZh:"佛教传来之世", courtesyEn:"Reign when Buddhism arrived", dynastyKey:"wa", span:[509,571], aliases:["欽明天皇"], evCount:3},
    {key:"soga-no-iname", zh:"苏我稻目", en:"Soga no Iname", courtesyZh:"苏我氏始祖 · 佛教拥护", courtesyEn:"Founder of the Soga ascendancy", dynastyKey:"wa", span:[506,570], aliases:["蘇我稲目","蘇我氏"], evCount:3},
    {key:"mononobe-no-moriya", zh:"物部守屋", en:"Mononobe no Moriya", courtesyZh:"排佛派领袖 · 丁未之乱", courtesyEn:"Leader of the anti-Buddhist faction", dynastyKey:"wa", span:[520,587], aliases:["物部守屋","物部氏"], evCount:3},
    {key:"otomo-no-kanamura", zh:"大伴金村", en:"Otomo no Kanamura", courtesyZh:"大伴氏豪族 · 迎继体", courtesyEn:"Great clan leader of the court", dynastyKey:"wa", span:[470,540], aliases:["大伴金村","大伴氏"], evCount:2},
    {key:"shotoku", zh:"圣德太子", en:"Prince Shotoku", courtesyZh:"厩户皇子 · 十七条宪法", courtesyEn:"Regent, Seventeen-Article Constitution", dynastyKey:"asuka", span:[574,622], aliases:["聖徳太子","厩戸皇子","上宮"], evCount:5},
    {key:"soga-no-umako", zh:"苏我马子", en:"Soga no Umako", courtesyZh:"苏我氏权臣 · 暗杀崇峻", courtesyEn:"Minister who slew Emperor Sushun", dynastyKey:"asuka", span:[551,626], aliases:["蘇我馬子"], evCount:3},
    {key:"soga-no-iruka", zh:"苏我入鹿", en:"Soga no Iruka", courtesyZh:"大化改新前夜的权臣", courtesyEn:"Minister slain in the Isshi Incident", dynastyKey:"asuka", span:[606,645], aliases:["蘇我入鹿","入鹿"], evCount:3},
    {key:"tenji", zh:"天智天皇", en:"Emperor Tenji", courtesyZh:"中大兄皇子 · 大化改新", courtesyEn:"Emperor of the Taika Reform", dynastyKey:"asuka", span:[626,672], aliases:["天智天皇","中大兄皇子"], evCount:4},
    {key:"tenmu", zh:"天武天皇", en:"Emperor Tenmu", courtesyZh:"大海人皇子 · 壬申之乱", courtesyEn:"Victor of the Jinshin War", dynastyKey:"asuka", span:[631,686], aliases:["天武天皇","大海人皇子"], evCount:4},
    {key:"jito", zh:"持统天皇", en:"Empress Jito", courtesyZh:"日本首位正式女帝", courtesyEn:"Female emperor after Jinshin War", dynastyKey:"asuka", span:[645,703], aliases:["持統天皇"], evCount:3},
    {key:"fujiwara-no-kamatari", zh:"藤原镰足", en:"Fujiwara no Kamatari", courtesyZh:"藤原氏始祖 · 大化改新功臣", courtesyEn:"Founder of the Fujiwara clan", dynastyKey:"asuka", span:[614,669], aliases:["藤原鎌足","中臣鎌足"], evCount:4},
    {key:"kakinomoto-no-hitomaro", zh:"柿本人麻吕", en:"Kakinomoto no Hitomaro", courtesyZh:"万叶集歌圣", courtesyEn:"Greatest poet of the Man'yoshu", dynastyKey:"asuka", span:[660,720], aliases:["柿本人麻呂","人麻呂"], evCount:2},
    {key:"nukata-no-okimi", zh:"额田王", en:"Nukata no Okimi", courtesyZh:"万叶女流歌人 · 天智之妃", courtesyEn:"Female poet of the Man'yoshu", dynastyKey:"asuka", span:[630,690], aliases:["額田王"], evCount:2},
    {key:"shomu", zh:"圣武天皇", en:"Emperor Shomu", courtesyZh:"东大寺建立 · 天平文化", courtesyEn:"Emperor who built Todai-ji", dynastyKey:"nara", span:[701,756], aliases:["聖武天皇","天平"], evCount:4},
    {key:"koken", zh:"孝谦天皇", en:"Empress Koken / Shotoku", courtesyZh:"称德天皇 · 道镜之宠", courtesyEn:"Female emperor of the Nara court", dynastyKey:"nara", span:[718,770], aliases:["孝謙天皇","称徳天皇"], evCount:3},
    {key:"fujiwara-no-nakamaro", zh:"藤原仲麻吕", en:"Fujiwara no Nakamaro", courtesyZh:"惠美押胜 · 藤原氏专权", courtesyEn:"Minister who rebelled against the court", dynastyKey:"nara", span:[706,764], aliases:["藤原仲麻呂","恵美押勝"], evCount:3},
    {key:"dokyo", zh:"道镜", en:"Dokyo", courtesyZh:"法王 · 宇佐八幡神托事件", courtesyEn:"Monk who nearly took the throne", dynastyKey:"nara", span:[700,772], aliases:["道鏡"], evCount:3},
    {key:"gyoki", zh:"行基", en:"Gyoki", courtesyZh:"僧侣 · 大佛铸造的倡导者", courtesyEn:"Monk who promoted the Great Buddha", dynastyKey:"nara", span:[668,749], aliases:["行基","行基菩薩"], evCount:3},
    {key:"ganjin", zh:"鉴真", en:"Jianzhen (Ganjin)", courtesyZh:"唐招提寺开山 · 六次东渡", courtesyEn:"Chinese monk who founded Toshodai-ji", dynastyKey:"nara", span:[688,763], aliases:["鑑真","唐招提寺"], evCount:4},
    {key:"kibi-no-makibi", zh:"吉备真备", en:"Kibi no Makibi", courtesyZh:"遣唐使 · 片假名传说", courtesyEn:"Envoy to Tang, scholar of the court", dynastyKey:"nara", span:[695,775], aliases:["吉備真備"], evCount:3},
    {key:"otomo-no-yakamochi", zh:"大伴家持", en:"Otomo no Yakamochi", courtesyZh:"万叶集编者", courtesyEn:"Compiler of the Man'yoshu", dynastyKey:"nara", span:[718,785], aliases:["大伴家持"], evCount:2},
    {key:"yamanoue-no-okura", zh:"山上忆良", en:"Yamanoue no Okura", courtesyZh:"万叶歌人 · 贫穷问答", courtesyEn:"Poet of poverty and compassion", dynastyKey:"nara", span:[660,733], aliases:["山上憶良"], evCount:2},
    {key:"kanmu", zh:"桓武天皇", en:"Emperor Kanmu", courtesyZh:"迁都平安京 · 征夷", courtesyEn:"Emperor who moved the capital to Heian-kyo", dynastyKey:"heian", span:[737,806], aliases:["桓武天皇","平安京"], evCount:4},
    {key:"saga", zh:"嵯峨天皇", en:"Emperor Saga", courtesyZh:"弘仁文化 · 三笔之一", courtesyEn:"Emperor of the弘仁 cultural flowering", dynastyKey:"heian", span:[786,842], aliases:["嵯峨天皇"], evCount:3},
    {key:"kukai", zh:"空海", en:"Kukai (Kobo Daishi)", courtesyZh:"弘法大师 · 唐密东传", courtesyEn:"Founder of Shingon in Japan", dynastyKey:"heian", span:[774,835], aliases:["空海","弘法大師","遍照金剛"], evCount:4},
    {key:"saicho", zh:"最澄", en:"Saicho (Dengyo Daishi)", courtesyZh:"天台宗传法 · 比叡山", courtesyEn:"Founder of Tendai on Mount Hiei", dynastyKey:"heian", span:[767,822], aliases:["最澄","伝教大師"], evCount:3},
    {key:"enni", zh:"圆仁", en:"Ennin", courtesyZh:"入唐求法 · 慈觉大师", courtesyEn:"Pilgrim to Tang, author of a travel diary", dynastyKey:"heian", span:[794,864], aliases:["円仁","慈覚大師"], evCount:2},
    {key:"fujiwara-no-michinaga", zh:"藤原道长", en:"Fujiwara no Michinaga", courtesyZh:"摄关政治极盛 · 望月之歌", courtesyEn:"Regent at the height of Fujiwara power", dynastyKey:"heian", span:[966,1028], aliases:["藤原道長","道長"], evCount:4},
    {key:"fujiwara-no-yorimichi", zh:"藤原赖通", en:"Fujiwara no Yorimichi", courtesyZh:"宇治平等院建立", courtesyEn:"Regent who built Byodo-in", dynastyKey:"heian", span:[990,1074], aliases:["藤原頼通","平等院"], evCount:3},
    {key:"murasaki", zh:"紫式部", en:"Murasaki Shikibu", courtesyZh:"源氏物语作者 · 宫廷女官", courtesyEn:"Author of The Tale of Genji", dynastyKey:"heian", span:[973,1014], aliases:["紫式部","源氏物語"], evCount:3},
    {key:"seishonagon", zh:"清少纳言", en:"Sei Shonagon", courtesyZh:"枕草子作者 · 一条天皇女官", courtesyEn:"Author of The Pillow Book", dynastyKey:"heian", span:[966,1025], aliases:["清少納言","枕草子"], evCount:3},
    {key:"izumi-shikibu", zh:"和泉式部", en:"Izumi Shikibu", courtesyZh:"和泉式部日记 · 恋歌", courtesyEn:"Poet of passionate love verse", dynastyKey:"heian", span:[976,1030], aliases:["和泉式部"], evCount:2},
    {key:"sugawara-no-michizane", zh:"菅原道真", en:"Sugawara no Michizane", courtesyZh:"学问之神 · 太宰府左迁", courtesyEn:"Minister deified as Tenjin", dynastyKey:"heian", span:[845,903], aliases:["菅原道真","天神"], evCount:4},
    {key:"ki-no-tsurayuki", zh:"纪贯之", en:"Ki no Tsurayuki", courtesyZh:"古今和歌集编者 · 土佐日记", courtesyEn:"Compiler of the Kokinshu", dynastyKey:"heian", span:[872,945], aliases:["紀貫之","古今和歌集"], evCount:3},
    {key:"abe-no-seimei", zh:"安倍晴明", en:"Abe no Seimei", courtesyZh:"阴阳师 · 天文道", courtesyEn:"Onmyoji master of divination", dynastyKey:"heian", span:[921,1005], aliases:["安倍晴明","陰陽師"], evCount:3},
    {key:"minamoto-no-yoshiie", zh:"源义家", en:"Minamoto no Yoshiie", courtesyZh:"前九年之役 · 八幡太郎", courtesyEn:"Warrior of the Former Nine Years War", dynastyKey:"heian", span:[1039,1106], aliases:["源義家","八幡太郎"], evCount:4},
    {key:"shirakawa", zh:"白河法皇", en:"Emperor Shirakawa", courtesyZh:"院政开创者", courtesyEn:"Emperor who began cloistered rule", dynastyKey:"heian", span:[1053,1129], aliases:["白河法皇","院政"], evCount:3},
    {key:"goshirakawa", zh:"后白河法皇", en:"Emperor Go-Shirakawa", courtesyZh:"平治之乱 · 院政长期", courtesyEn:"Cloistered emperor through the Genpei War", dynastyKey:"heian", span:[1127,1192], aliases:["後白河法皇"], evCount:3},
    {key:"taira-no-kiyomori", zh:"平清盛", en:"Taira no Kiyomori", courtesyZh:"平氏政权 · 严岛神社", courtesyEn:"Head of the Taira regime", dynastyKey:"heian", span:[1118,1181], aliases:["平清盛","平家"], evCount:4},
    {key:"minamoto-no-yoshitsune", zh:"源义经", en:"Minamoto no Yoshitsune", courtesyZh:"一之谷 · 坛之浦 · 悲剧英雄", courtesyEn:"Genius tactician of the Genpei War", dynastyKey:"heian", span:[1159,1189], aliases:["源義経","義経","牛若丸"], evCount:4},
    {key:"benkei", zh:"武藏坊弁庆", en:"Benkei", courtesyZh:"义经家臣 · 立往生", courtesyEn:"Warrior monk, loyal retainer", dynastyKey:"heian", span:[1155,1189], aliases:["武蔵坊弁慶","弁慶"], evCount:2},
    {key:"saigyo", zh:"西行", en:"Saigyo", courtesyZh:"漂泊歌僧 · 山家集", courtesyEn:"Wandering monk-poet", dynastyKey:"heian", span:[1118,1190], aliases:["西行","山家集"], evCount:2},
    {key:"honen", zh:"法然", en:"Honen", courtesyZh:"净土宗开祖", courtesyEn:"Founder of the Pure Land school", dynastyKey:"heian", span:[1133,1212], aliases:["法然","浄土宗"], evCount:3},
    {key:"yoritomo", zh:"源赖朝", en:"Minamoto no Yoritomo", courtesyZh:"镰仓幕府首任征夷大将军", courtesyEn:"First Kamakura shogun", dynastyKey:"kamakura", span:[1147,1199], aliases:["源頼朝","鎌倉殿"], evCount:5},
    {key:"masako", zh:"北条政子", en:"Hojo Masako", courtesyZh:"尼将军 · 承久之乱", courtesyEn:"Nun-shogun of the Hojo regency", dynastyKey:"kamakura", span:[1157,1225], aliases:["北条政子","尼将軍"], evCount:3},
    {key:"yoshitoki", zh:"北条义时", en:"Hojo Yoshitoki", courtesyZh:"执权 · 承久之乱的指挥者", courtesyEn:"Regent who crushed the court", dynastyKey:"kamakura", span:[1163,1224], aliases:["北条義時","執権"], evCount:3},
    {key:"yasutoki", zh:"北条泰时", en:"Hojo Yasutoki", courtesyZh:"御成败式目制定", courtesyEn:"Author of the Goseibai Shikimoku", dynastyKey:"kamakura", span:[1183,1242], aliases:["北条泰時","御成敗式目"], evCount:3},
    {key:"tokimune", zh:"北条时宗", en:"Hojo Tokimune", courtesyZh:"执权 · 两次击退元军", courtesyEn:"Regent who repelled the Mongols", dynastyKey:"kamakura", span:[1251,1284], aliases:["北条時宗","執権"], evCount:4},
    {key:"takatoki", zh:"北条高时", en:"Hojo Takatoki", courtesyZh:"末代执权 · 镰仓陷落", courtesyEn:"Last regent of Kamakura", dynastyKey:"kamakura", span:[1303,1333], aliases:["北条高時"], evCount:2},
    {key:"minamoto-no-sanetomo", zh:"源实朝", en:"Minamoto no Sanetomo", courtesyZh:"三代将军 · 镰仓右大臣", courtesyEn:"Third shogun, poet of the Kokinshu style", dynastyKey:"kamakura", span:[1192,1219], aliases:["源実朝"], evCount:3},
    {key:"nichiren", zh:"日莲", en:"Nichiren", courtesyZh:"法华经信仰 · 日莲宗开祖", courtesyEn:"Founder of the Nichiren school", dynastyKey:"kamakura", span:[1222,1282], aliases:["日蓮","法華宗"], evCount:3},
    {key:"dogen", zh:"道元", en:"Dogen", courtesyZh:"曹洞宗 · 正法眼藏", courtesyEn:"Founder of Soto Zen in Japan", dynastyKey:"kamakura", span:[1200,1253], aliases:["道元","永平寺"], evCount:3},
    {key:"mugaku-sogen", zh:"无学祖元", en:"Mugaku Sogen", courtesyZh:"渡来禅僧 · 建长寺", courtesyEn:"Chinese Zen master in Kamakura", dynastyKey:"kamakura", span:[1226,1286], aliases:["無学祖元","建長寺"], evCount:2},
    {key:"takezaki-suena", zh:"竹崎季长", en:"Takezaki Suenaga", courtesyZh:"蒙古袭来绘词", courtesyEn:"Warrior who commissioned the Mongol scroll", dynastyKey:"kamakura", span:[1246,1314], aliases:["竹崎季長","蒙古襲来絵詞"], evCount:2},
    {key:"godai-go", zh:"后醍醐天皇", en:"Emperor Go-Daigo", courtesyZh:"建武新政 · 南朝始祖", courtesyEn:"Emperor who began the Kenmu restoration", dynastyKey:"nanbokucho", span:[1288,1339], aliases:["後醍醐天皇","建武新政"], evCount:4},
    {key:"gomurakami", zh:"后村上天皇", en:"Emperor Go-Murakami", courtesyZh:"吉野南朝 · 长期抗战", courtesyEn:"Southern Court emperor at Yoshino", dynastyKey:"nanbokucho", span:[1328,1368], aliases:["後村上天皇","吉野"], evCount:2},
    {key:"kusunoki-masashige", zh:"楠木正成", en:"Kusunoki Masashige", courtesyZh:"千早城 · 凑川之战", courtesyEn:"Loyalist general of the Southern Court", dynastyKey:"nanbokucho", span:[1294,1336], aliases:["楠木正成","楠公"], evCount:4},
    {key:"nitta-yoshisada", zh:"新田义贞", en:"Nitta Yoshisada", courtesyZh:"攻陷镰仓 · 南朝武将", courtesyEn:"General who took Kamakura", dynastyKey:"nanbokucho", span:[1301,1338], aliases:["新田義貞"], evCount:3},
    {key:"ashikaga-takauji", zh:"足利尊氏", en:"Ashikaga Takauji", courtesyZh:"室町幕府开创者", courtesyEn:"Founder of the Muromachi shogunate", dynastyKey:"nanbokucho", span:[1305,1358], aliases:["足利尊氏","室町幕府"], evCount:4},
    {key:"ashikaga-yoshimitsu", zh:"足利义满", en:"Ashikaga Yoshimitsu", courtesyZh:"金阁寺 · 南北朝合一", courtesyEn:"Shogun who reunited the courts", dynastyKey:"nanbokucho", span:[1358,1408], aliases:["足利義満","金閣寺"], evCount:4},
    {key:"ashikaga-yoshimasa", zh:"足利义政", en:"Ashikaga Yoshimasa", courtesyZh:"东山文化 · 应仁之乱", courtesyEn:"Shogun of the Onin War", dynastyKey:"nanbokucho", span:[1436,1490], aliases:["足利義政","東山文化"], evCount:3},
    {key:"hino-tomiko", zh:"日野富子", en:"Hino Tomiko", courtesyZh:"应仁之乱的起因", courtesyEn:"Consort whose intrigues sparked the Onin War", dynastyKey:"nanbokucho", span:[1440,1496], aliases:["日野富子"], evCount:3},
    {key:"hosokawa-katsumoto", zh:"细川胜元", en:"Hosokawa Katsumoto", courtesyZh:"应仁之乱东军", courtesyEn:"Eastern army commander in the Onin War", dynastyKey:"nanbokucho", span:[1430,1473], aliases:["細川勝元"], evCount:3},
    {key:"yamana-sozen", zh:"山名宗全", en:"Yamana Sozen", courtesyZh:"应仁之乱西军", courtesyEn:"Western army commander in the Onin War", dynastyKey:"nanbokucho", span:[1404,1473], aliases:["山名宗全","山名持豊"], evCount:3},
    {key:"ikkyu", zh:"一休宗纯", en:"Ikkyu Sojun", courtesyZh:"狂僧 · 智慧问答", courtesyEn:"Zen monk famous for his wit", dynastyKey:"nanbokucho", span:[1394,1481], aliases:["一休宗純","一休さん"], evCount:3},
    {key:"sesshu", zh:"雪舟", en:"Sesshu", courtesyZh:"水墨画 · 入明", courtesyEn:"Master of ink landscape painting", dynastyKey:"nanbokucho", span:[1420,1506], aliases:["雪舟","水墨画"], evCount:3},
    {key:"zeami", zh:"世阿弥", en:"Zeami", courtesyZh:"能乐大成 · 风姿花传", courtesyEn:"Perfector of Noh drama", dynastyKey:"nanbokucho", span:[1363,1443], aliases:["世阿弥","能楽"], evCount:3},
    {key:"hojo-soun", zh:"北条早云", en:"Hojo Soun", courtesyZh:"小田原北条氏始祖", courtesyEn:"Founder of the Later Hojo", dynastyKey:"sengoku", span:[1432,1519], aliases:["北条早雲","伊勢宗瑞"], evCount:3},
    {key:"takeda-shingen", zh:"武田信玄", en:"Takeda Shingen", courtesyZh:"甲斐之虎 · 风林火山", courtesyEn:"Tiger of Kai", dynastyKey:"sengoku", span:[1521,1573], aliases:["武田信玄","甲斐の虎"], evCount:5},
    {key:"uesugi-kenshin", zh:"上杉谦信", en:"Uesugi Kenshin", courtesyZh:"越后之龙 · 川中岛", courtesyEn:"Dragon of Echigo", dynastyKey:"sengoku", span:[1530,1578], aliases:["上杉謙信","越後の龍"], evCount:5},
    {key:"mori-motonari", zh:"毛利元就", en:"Mori Motonari", courtesyZh:"严岛之战 · 三矢之训", courtesyEn:"Lord who won Miyajima", dynastyKey:"sengoku", span:[1497,1571], aliases:["毛利元就","厳島"], evCount:4},
    {key:"imagawa-yoshimoto", zh:"今川义元", en:"Imagawa Yoshimoto", courtesyZh:"东海道第一弓 · 桶狭间", courtesyEn:"Lord slain at Okehazama", dynastyKey:"sengoku", span:[1519,1560], aliases:["今川義元","桶狭間"], evCount:3},
    {key:"oda-nobunaga", zh:"织田信长", en:"Oda Nobunaga", courtesyZh:"第六天魔王 · 天下布武", courtesyEn:"Unifier of the central provinces", dynastyKey:"sengoku", span:[1534,1582], aliases:["織田信長","信長","魔王"], evCount:6},
    {key:"saito-dosan", zh:"斋藤道三", en:"Saito Dosan", courtesyZh:"蝮蛇 · 美浓国主", courtesyEn:"The Viper of Mino", dynastyKey:"sengoku", span:[1494,1556], aliases:["斎藤道三","蝮蛇"], evCount:3},
    {key:"asakura-yoshikage", zh:"朝仓义景", en:"Asakura Yoshikage", courtesyZh:"一乘谷 · 越前名门", courtesyEn:"Lord of Ichijodani", dynastyKey:"sengoku", span:[1533,1573], aliases:["朝倉義景"], evCount:2},
    {key:"azai-nagamasa", zh:"浅井长政", en:"Azai Nagamasa", courtesyZh:"小谷城 · 信长之妹婿", courtesyEn:"Lord who broke with Nobunaga", dynastyKey:"sengoku", span:[1545,1573], aliases:["浅井長政"], evCount:3},
    {key:"akechi-mitsuhide", zh:"明智光秀", en:"Akechi Mitsuhide", courtesyZh:"本能寺之变", courtesyEn:"The general who killed Nobunaga", dynastyKey:"sengoku", span:[1528,1582], aliases:["明智光秀","本能寺"], evCount:4},
    {key:"toyotomi-hideyoshi", zh:"丰臣秀吉", en:"Toyotomi Hideyoshi", courtesyZh:"关白 · 太阁 · 文禄庆长之役", courtesyEn:"Imperial regent, Korean invasions", dynastyKey:"sengoku", span:[1537,1598], aliases:["豊臣秀吉","秀吉","太閤"], evCount:6},
    {key:"tokugawa-ieyasu", zh:"德川家康", en:"Tokugawa Ieyasu", courtesyZh:"江户幕府开创者 · 关原", courtesyEn:"Founder of the Edo shogunate", dynastyKey:"sengoku", span:[1543,1616], aliases:["徳川家康","家康"], evCount:6},
    {key:"date-masamune", zh:"伊达政宗", en:"Date Masamune", courtesyZh:"独眼龙 · 奥州王", courtesyEn:"One-eyed lord of Oshu", dynastyKey:"sengoku", span:[1567,1636], aliases:["伊達政宗","独眼竜"], evCount:4},
    {key:"chosokabe-morichika", zh:"长宗我部元亲", en:"Chosokabe Morichika", courtesyZh:"土佐 · 四国统一", courtesyEn:"Lord who unified Shikoku", dynastyKey:"sengoku", span:[1539,1599], aliases:["長宗我部元親"], evCount:3},
    {key:"shimazu-yoshihiro", zh:"岛津义弘", en:"Shimazu Yoshihiro", courtesyZh:"萨摩 · 泗川之战", courtesyEn:"Shimazu commander in Korea", dynastyKey:"sengoku", span:[1535,1619], aliases:["島津義弘"], evCount:3},
    {key:"otomo-sorin", zh:"大友宗麟", en:"Otomo Sorin", courtesyZh:"丰后 · 基督教大名", courtesyEn:"Christian daimyo of Bungo", dynastyKey:"sengoku", span:[1530,1587], aliases:["大友宗麟"], evCount:3},
    {key:"ouchi-yoshitaka", zh:"大内义隆", en:"Ouchi Yoshitaka", courtesyZh:"山口 · 西国文化", courtesyEn:"Lord of Yamaguchi, patron of arts", dynastyKey:"sengoku", span:[1507,1551], aliases:["大内義隆"], evCount:2},
    {key:"amago-haruaki", zh:"尼子晴久", en:"Amago Haruhisa", courtesyZh:"出云 · 月山富田城", courtesyEn:"Lord of Izumo", dynastyKey:"sengoku", span:[1514,1561], aliases:["尼子晴久"], evCount:2},
    {key:"kennyo", zh:"本愿寺显如", en:"Kennyo", courtesyZh:"一向一揆 · 石山本愿寺", courtesyEn:"Head of the Ikko sect", dynastyKey:"sengoku", span:[1543,1592], aliases:["本願寺顕如","一向一揆"], evCount:3},
    {key:"zabieru", zh:"方济各·沙勿略", en:"Francis Xavier", courtesyZh:"耶稣会 · 日本传教", courtesyEn:"Jesuit missionary to Japan", dynastyKey:"sengoku", span:[1506,1552], aliases:["フランシスコ・ザビエル","ザビエル"], evCount:2},
    {key:"sen-no-rikyu", zh:"千利休", en:"Sen no Rikyu", courtesyZh:"茶道大成 · 侘寂", courtesyEn:"Master of the tea ceremony", dynastyKey:"sengoku", span:[1522,1591], aliases:["千利休","茶道"], evCount:3},
    {key:"kano-eitoku", zh:"狩野永德", en:"Kano Eitoku", courtesyZh:"安土城障壁画", courtesyEn:"Painter of Azuchi screens", dynastyKey:"sengoku", span:[1543,1590], aliases:["狩野永徳"], evCount:2},
    {key:"hashiba-hidenaga", zh:"羽柴秀长", en:"Hashiba Hidenaga", courtesyZh:"大和大纳言 · 秀吉之弟", courtesyEn:"Hideyoshi's trusted brother", dynastyKey:"azuchi", span:[1540,1591], aliases:["羽柴秀長","大和大納言"], evCount:2},
    {key:"ishida-mitsunari", zh:"石田三成", en:"Ishida Mitsunari", courtesyZh:"五奉行 · 关原西军", courtesyEn:"Western commander at Sekigahara", dynastyKey:"azuchi", span:[1560,1600], aliases:["石田三成","関ヶ原"], evCount:4},
    {key:"kato-kiyomasa", zh:"加藤清正", en:"Kato Kiyomasa", courtesyZh:"虎加藤 · 熊本城", courtesyEn:"Commander and castle builder", dynastyKey:"azuchi", span:[1562,1611], aliases:["加藤清正"], evCount:3},
    {key:"fukushima-masanori", zh:"福岛正则", en:"Fukushima Masanori", courtesyZh:"贱岳七本枪", courtesyEn:"Sword of the Seven Spears", dynastyKey:"azuchi", span:[1561,1624], aliases:["福島正則"], evCount:2},
    {key:"uesugi-kagekatsu", zh:"上杉景胜", en:"Uesugi Kagekatsu", courtesyZh:"会津 · 米泽", courtesyEn:"Lord of Aizu", dynastyKey:"azuchi", span:[1556,1623], aliases:["上杉景勝"], evCount:3},
    {key:"konishi-yukinaga", zh:"小西行长", en:"Konishi Yukinaga", courtesyZh:"文禄之役先锋 · 天主教大名", courtesyEn:"Christian daimyo, Korean campaign", dynastyKey:"azuchi", span:[1555,1600], aliases:["小西行長"], evCount:3},
    {key:"otani-yoshitsugu", zh:"大谷吉继", en:"Otani Yoshitsugu", courtesyZh:"关原 · 忠义之将", courtesyEn:"Loyal general at Sekigahara", dynastyKey:"azuchi", span:[1559,1600], aliases:["大谷吉継"], evCount:3},
    {key:"maeda-toshiie", zh:"前田利家", en:"Maeda Toshiie", courtesyZh:"加贺百万石始祖", courtesyEn:"Founder of the Kaga domain", dynastyKey:"azuchi", span:[1538,1599], aliases:["前田利家"], evCount:3},
    {key:"hosokawa-yusai", zh:"细川幽斋", en:"Hosokawa Yusai", courtesyZh:"古今传 · 和歌奉行", courtesyEn:"Scholar-warrior of the court", dynastyKey:"azuchi", span:[1534,1610], aliases:["細川幽斎"], evCount:2},
    {key:"hasegawa-tohaku", zh:"长谷川等伯", en:"Hasegawa Tohaku", courtesyZh:"松林图屏风", courtesyEn:"Painter of the pine screen", dynastyKey:"azuchi", span:[1539,1610], aliases:["長谷川等伯"], evCount:2},
    {key:"luis-frois", zh:"路易斯·弗洛伊斯", en:"Luis Frois", courtesyZh:"日本史 · 传教士记录", courtesyEn:"Jesuit chronicler of Japan", dynastyKey:"azuchi", span:[1532,1597], aliases:["ルイス・フロイス"], evCount:2},
    {key:"tokugawa-hidetada", zh:"德川秀忠", en:"Tokugawa Hidetada", courtesyZh:"二代将军 · 大坂之阵", courtesyEn:"Second Tokugawa shogun", dynastyKey:"nihon", span:[1579,1632], aliases:["徳川秀忠"], evCount:3},
    {key:"tokugawa-iemitsu", zh:"德川家光", en:"Tokugawa Iemitsu", courtesyZh:"锁国 · 参勤交代", courtesyEn:"Shogun of the seclusion edicts", dynastyKey:"nihon", span:[1604,1651], aliases:["徳川家光","鎖国"], evCount:4},
    {key:"tokugawa-tsunayoshi", zh:"德川纲吉", en:"Tokugawa Tsunayoshi", courtesyZh:"生类怜悯令 · 元禄", courtesyEn:"Shogun of the Genroku era", dynastyKey:"nihon", span:[1646,1709], aliases:["徳川綱吉","元禄"], evCount:3},
    {key:"tokugawa-yoshimune", zh:"德川吉宗", en:"Tokugawa Yoshimune", courtesyZh:"享保改革", courtesyEn:"Reformer of the Kyoho era", dynastyKey:"nihon", span:[1684,1751], aliases:["徳川吉宗","享保の改革"], evCount:3},
    {key:"tokugawa-yoshinobu", zh:"德川庆喜", en:"Tokugawa Yoshinobu", courtesyZh:"末代将军 · 大政奉还", courtesyEn:"Last shogun", dynastyKey:"nihon", span:[1837,1913], aliases:["徳川慶喜","大政奉還"], evCount:4},
    {key:"tenkai", zh:"天海", en:"Tenkai", courtesyZh:"宽永寺 · 家康之师", courtesyEn:"Monk who advised Ieyasu", dynastyKey:"nihon", span:[1536,1643], aliases:["天海","南光坊"], evCount:2},
    {key:"hayashi-razan", zh:"林罗山", en:"Hayashi Razan", courtesyZh:"朱子学 · 幕府儒官", courtesyEn:"Confucian scholar of the shogunate", dynastyKey:"nihon", span:[1583,1657], aliases:["林羅山"], evCount:3},
    {key:"yui-shosetsu", zh:"由井正雪", en:"Yui Shosetsu", courtesyZh:"庆安之变", courtesyEn:"Plotter of the Keian uprising", dynastyKey:"nihon", span:[1605,1651], aliases:["由井正雪","慶安の変"], evCount:2},
    {key:"amakusa-shiro", zh:"天草四郎", en:"Amakusa Shiro", courtesyZh:"岛原之乱", courtesyEn:"Leader of the Shimabara rebellion", dynastyKey:"nihon", span:[1621,1638], aliases:["天草四郎","島原の乱"], evCount:3},
    {key:"kumazawa-banzan", zh:"熊泽蕃山", en:"Kumazawa Banzan", courtesyZh:"阳明学 · 经世论", courtesyEn:"Scholar of practical statecraft", dynastyKey:"nihon", span:[1619,1691], aliases:["熊沢蕃山"], evCount:2},
    {key:"oki-akutsu", zh:"荻生徂徕", en:"Ogyu Sorai", courtesyZh:"古文辞学", courtesyEn:"Philologist of the Edo academy", dynastyKey:"nihon", span:[1666,1728], aliases:["荻生徂徠"], evCount:2},
    {key:"ara-hakuseki", zh:"新井白石", en:"Arai Hakuseki", courtesyZh:"读史余论 · 正德之治", courtesyEn:"Historian and policy adviser", dynastyKey:"nihon", span:[1657,1725], aliases:["新井白石"], evCount:3},
    {key:"ino-tadataka", zh:"伊能忠敬", en:"Ino Tadataka", courtesyZh:"大日本沿海舆地全图", courtesyEn:"Surveyor of the first national map", dynastyKey:"nihon", span:[1745,1818], aliases:["伊能忠敬","大日本沿海輿地全図"], evCount:3},
    {key:"sugita-genpaku", zh:"杉田玄白", en:"Sugita Genpaku", courtesyZh:"解体新书 · 兰学", courtesyEn:"Translator of the anatomy text", dynastyKey:"nihon", span:[1733,1817], aliases:["杉田玄白","解体新書"], evCount:3},
    {key:"maeno-ryotaku", zh:"前野良泽", en:"Maeno Ryotaku", courtesyZh:"兰学 · 解体新书", courtesyEn:"Pioneer of Dutch studies", dynastyKey:"nihon", span:[1723,1803], aliases:["前野良沢"], evCount:2},
    {key:"hiraga-gennai", zh:"平贺源内", en:"Hiraga Gennai", courtesyZh:"兰学 · 发电机", courtesyEn:"Inventor and satirist", dynastyKey:"nihon", span:[1728,1779], aliases:["平賀源内"], evCount:3},
    {key:"motoori-norinaga", zh:"本居宣长", en:"Motoori Norinaga", courtesyZh:"古事记传 · 国学", courtesyEn:"Founder of kokugaku philology", dynastyKey:"nihon", span:[1730,1801], aliases:["本居宣長","国学"], evCount:3},
    {key:"basho", zh:"松尾芭蕉", en:"Matsuo Basho", courtesyZh:"俳谐师 · 奥之细道", courtesyEn:"Haiku master, Narrow Road to the Deep North", dynastyKey:"nihon", span:[1644,1694], aliases:["松尾芭蕉","芭蕉","奥の細道"], evCount:4},
    {key:"ihara-saikaku", zh:"井原西鹤", en:"Ihara Saikaku", courtesyZh:"好色一代男 · 浮世草子", courtesyEn:"Writer of the floating world", dynastyKey:"nihon", span:[1642,1693], aliases:["井原西鶴"], evCount:3},
    {key:"chikamatsu", zh:"近松门左卫门", en:"Chikamatsu Monzaemon", courtesyZh:"曾根崎心中 · 净琉璃", courtesyEn:"Playwright of double suicides", dynastyKey:"nihon", span:[1653,1725], aliases:["近松門左衛門"], evCount:3},
    {key:"hishikawa-moronobu", zh:"菱川师宣", en:"Hishikawa Moronobu", courtesyZh:"浮世绘开山", courtesyEn:"Founder of ukiyo-e prints", dynastyKey:"nihon", span:[1618,1694], aliases:["菱川師宣","浮世絵"], evCount:2},
    {key:"katsushika-hokusai", zh:"葛饰北斋", en:"Katsushika Hokusai", courtesyZh:"富岳三十六景 · 神奈川冲浪", courtesyEn:"Painter of the Great Wave", dynastyKey:"nihon", span:[1760,1849], aliases:["葛飾北斎","富嶽三十六景"], evCount:4},
    {key:"utagawa-hiroshige", zh:"歌川广重", en:"Utagawa Hiroshige", courtesyZh:"东海道五十三次", courtesyEn:"Printmaker of the Tokaido road", dynastyKey:"nihon", span:[1797,1858], aliases:["歌川広重","東海道五十三次"], evCount:3},
    {key:"kitagawa-utamaro", zh:"喜多川歌麿", en:"Kitagawa Utamaro", courtesyZh:"美人画", courtesyEn:"Master of bijin-ga", dynastyKey:"nihon", span:[1753,1806], aliases:["喜多川歌麿"], evCount:2},
    {key:"tanuma-okitsugu", zh:"田沼意次", en:"Tanuma Okitsugu", courtesyZh:"田沼时代 · 商业扩张", courtesyEn:"Minister of commercial expansion", dynastyKey:"nihon", span:[1719,1788], aliases:["田沼意次"], evCount:3},
    {key:"matsudaira-sadanobu", zh:"松平定信", en:"Matsudaira Sadanobu", courtesyZh:"宽政改革", courtesyEn:"Leader of the Kansei reforms", dynastyKey:"nihon", span:[1759,1829], aliases:["松平定信","寛政の改革"], evCount:2},
    {key:"mizuno-tadaki", zh:"水野忠邦", en:"Mizuno Tadakuni", courtesyZh:"天保改革", courtesyEn:"Leader of the Tempo reforms", dynastyKey:"nihon", span:[1794,1851], aliases:["水野忠邦"], evCount:2},
    {key:"perry", zh:"马修·佩里", en:"Matthew Perry", courtesyZh:"黑船来航 · 日美和亲条约", courtesyEn:"Commander of the black ships", dynastyKey:"nihon", span:[1794,1858], aliases:["ペリー","黒船"], evCount:3},
    {key:"ii-naosuke", zh:"井伊直弼", en:"Ii Naosuke", courtesyZh:"樱田门外之变 · 安政大狱", courtesyEn:"Minister assassinated at Sakurada Gate", dynastyKey:"nihon", span:[1815,1860], aliases:["井伊直弼","桜田門外の変"], evCount:3},
    {key:"tokugawa-nariaki", zh:"德川齐昭", en:"Tokugawa Nariaki", courtesyZh:"水户学 · 尊王攘夷", courtesyEn:"Lord of Mito, patron of loyalism", dynastyKey:"nihon", span:[1800,1860], aliases:["徳川斉昭","水戸学"], evCount:3},
    {key:"sakamoto-ryoma", zh:"坂本龙马", en:"Sakamoto Ryoma", courtesyZh:"萨长同盟 · 船中八策", courtesyEn:"Samurai who brokered the alliance", dynastyKey:"nihon", span:[1836,1867], aliases:["坂本龍馬","船中八策"], evCount:4},
    {key:"katsu-kaishu", zh:"胜海舟", en:"Katsu Kaishu", courtesyZh:"咸临丸 · 无血开城", courtesyEn:"Naval reformer who opened Edo peacefully", dynastyKey:"nihon", span:[1823,1899], aliases:["勝海舟","咸臨丸"], evCount:3},
    {key:"yoshida-shoin", zh:"吉田松阴", en:"Yoshida Shoin", courtesyZh:"松下村塾 · 思想导师", courtesyEn:"Teacher of the Meiji restoration leaders", dynastyKey:"nihon", span:[1830,1859], aliases:["吉田松陰","松下村塾"], evCount:4},
    {key:"takasugi-shinsaku", zh:"高杉晋作", en:"Takasugi Shinsaku", courtesyZh:"奇兵队 · 长州", courtesyEn:"Founder of the Kiheitai militia", dynastyKey:"nihon", span:[1839,1867], aliases:["高杉晋作","奇兵隊"], evCount:3},
    {key:"hashimoto-sanae", zh:"桥本左内", en:"Hashimoto Sanae", courtesyZh:"安政大狱 · 开国论", courtesyEn:"Advocate of opening the country", dynastyKey:"nihon", span:[1834,1859], aliases:["橋本左内"], evCount:2},
    {key:"komei", zh:"孝明天皇", en:"Emperor Komei", courtesyZh:"攘夷 · 安政", courtesyEn:"Emperor opposed to foreign treaties", dynastyKey:"nihon", span:[1831,1867], aliases:["孝明天皇"], evCount:3},
    {key:"iwakura-tomomi", zh:"岩仓具视", en:"Iwakura Tomomi", courtesyZh:"岩仓使节团", courtesyEn:"Statesman of the restoration", dynastyKey:"nihon", span:[1825,1883], aliases:["岩倉具視","岩倉使節団"], evCount:4},
    {key:"saigo", zh:"西乡隆盛", en:"Saigo Takamori", courtesyZh:"维新三杰 · 西南战争", courtesyEn:"Meiji restoration leader, Satsuma Rebellion", dynastyKey:"nihon", span:[1828,1877], aliases:["西郷隆盛","西郷","西南戦争"], evCount:5},
    {key:"meiji", zh:"明治天皇", en:"Emperor Meiji", courtesyZh:"睦仁 · 五条御誓文", courtesyEn:"Emperor of the Meiji restoration", dynastyKey:"meiji", span:[1852,1912], aliases:["明治天皇","睦仁"], evCount:4},
    {key:"okubo-toshimichi", zh:"大久保利通", en:"Okubo Toshimichi", courtesyZh:"内务卿 · 殖产兴业", courtesyEn:"Minister of internal affairs", dynastyKey:"meiji", span:[1830,1878], aliases:["大久保利通"], evCount:4},
    {key:"kido-takayoshi", zh:"木户孝允", en:"Kido Takayoshi", courtesyZh:"维新三杰 · 五条御誓文", courtesyEn:"Architect of the Charter Oath", dynastyKey:"meiji", span:[1833,1877], aliases:["木戸孝允","桂小五郎"], evCount:4},
    {key:"ito-hirobumi", zh:"伊藤博文", en:"Ito Hirobumi", courtesyZh:"明治宪法 · 初代内阁总理", courtesyEn:"Author of the Meiji Constitution", dynastyKey:"meiji", span:[1841,1909], aliases:["伊藤博文","明治憲法"], evCount:4},
    {key:"yamagata-aritomo", zh:"山县有朋", en:"Yamagata Aritomo", courtesyZh:"国军创建 · 内阁总理", courtesyEn:"Founder of the modern army", dynastyKey:"meiji", span:[1838,1922], aliases:["山県有朋"], evCount:3},
    {key:"okuma-shigenobu", zh:"大隈重信", en:"Okuma Shigenobu", courtesyZh:"早稻田大学 · 立宪改进党", courtesyEn:"Founder of Waseda University", dynastyKey:"meiji", span:[1838,1922], aliases:["大隈重信","早稲田"], evCount:3},
    {key:"itagaki-taisuke", zh:"板垣退助", en:"Itagaki Taisuke", courtesyZh:"自由民权运动", courtesyEn:"Leader of the freedom movement", dynastyKey:"meiji", span:[1837,1919], aliases:["板垣退助","自由民権"], evCount:3},
    {key:"fukuzawa-yukichi", zh:"福泽谕吉", en:"Fukuzawa Yukichi", courtesyZh:"庆应义塾 · 脱亚论", courtesyEn:"Founder of Keio and advocate of learning", dynastyKey:"meiji", span:[1835,1901], aliases:["福沢諭吉","慶應義塾"], evCount:4},
    {key:"niijima-jo", zh:"新岛襄", en:"Niijima Jo", courtesyZh:"同志社 · 基督教教育", courtesyEn:"Founder of Doshisha", dynastyKey:"meiji", span:[1843,1890], aliases:["新島襄","同志社"], evCount:2},
    {key:"tsuda-umeko", zh:"津田梅子", en:"Tsuda Umeko", courtesyZh:"女子英学塾 · 女子教育", courtesyEn:"Pioneer of women's education", dynastyKey:"meiji", span:[1864,1929], aliases:["津田梅子","女子教育"], evCount:2},
    {key:"higuchi-ichiyo", zh:"樋口一叶", en:"Higuchi Ichiyo", courtesyZh:"比肩 · 青梅竹马", courtesyEn:"Writer of Meiji Tokyo", dynastyKey:"meiji", span:[1872,1896], aliases:["樋口一葉"], evCount:2},
    {key:"natsume-soseki", zh:"夏目漱石", en:"Natsume Soseki", courtesyZh:"我是猫 · 少爷", courtesyEn:"Novelist of modern Japan", dynastyKey:"meiji", span:[1867,1916], aliases:["夏目漱石"], evCount:3},
    {key:"mori-ogai", zh:"森鸥外", en:"Mori Ogai", courtesyZh:"舞姬 · 陆军军医", courtesyEn:"Writer and army surgeon", dynastyKey:"meiji", span:[1862,1922], aliases:["森鴎外"], evCount:3},
    {key:"togo-heihachiro", zh:"东乡平八郎", en:"Togo Heihachiro", courtesyZh:"对马海战", courtesyEn:"Admiral of Tsushima", dynastyKey:"meiji", span:[1848,1934], aliases:["東郷平八郎","対馬海戦"], evCount:3},
    {key:"nogijuki", zh:"乃木希典", en:"Nogi Maresuke", courtesyZh:"旅顺攻坚 · 殉死", courtesyEn:"General of Port Arthur", dynastyKey:"meiji", span:[1849,1912], aliases:["乃木希典"], evCount:2},
    {key:"kodama-gentaro", zh:"儿玉源太郎", en:"Kodama Gentaro", courtesyZh:"台湾总督 · 日俄战争", courtesyEn:"Governor-General of Taiwan", dynastyKey:"meiji", span:[1852,1906], aliases:["児玉源太郎"], evCount:3},
    {key:"komura-jutaro", zh:"小村寿太郎", en:"Komura Jutaro", courtesyZh:"朴茨茅斯条约", courtesyEn:"Diplomat of the Portsmouth treaty", dynastyKey:"meiji", span:[1855,1911], aliases:["小村寿太郎","ポーツマス"], evCount:2},
    {key:"goto-shinpei", zh:"后藤新平", en:"Goto Shinpei", courtesyZh:"台湾民政 · 满铁", courtesyEn:"Colonial administrator", dynastyKey:"meiji", span:[1857,1929], aliases:["後藤新平"], evCount:3},
    {key:"kitasato-shibasaburo", zh:"北里柴三郎", en:"Kitasato Shibasaburo", courtesyZh:"破伤风血清 · 鼠疫", courtesyEn:"Bacteriologist of serum therapy", dynastyKey:"meiji", span:[1853,1931], aliases:["北里柴三郎"], evCount:3},
    {key:"noguchi-hideyo", zh:"野口英世", en:"Noguchi Hideyo", courtesyZh:"黄热病研究", courtesyEn:"Microbiologist of yellow fever", dynastyKey:"meiji", span:[1876,1928], aliases:["野口英世"], evCount:3},
    {key:"takamine-jokichi", zh:"高峰让吉", en:"Takamine Jokichi", courtesyZh:"肾上腺素结晶", courtesyEn:"Chemist who isolated adrenaline", dynastyKey:"meiji", span:[1854,1922], aliases:["高峰譲吉"], evCount:2},
    {key:"tanaka-shozo", zh:"田中正造", en:"Tanaka Shozo", courtesyZh:"足尾铜山矿毒事件", courtesyEn:"Campaigner against mine pollution", dynastyKey:"meiji", span:[1841,1913], aliases:["田中正造","足尾"], evCount:2},
    {key:"nakae-chomin", zh:"中江兆民", en:"Nakae Chomin", courtesyZh:"民约译解 · 自由民权", courtesyEn:"Translator of Rousseau", dynastyKey:"meiji", span:[1847,1909], aliases:["中江兆民"], evCount:2},
    {key:"miyazaki-toten", zh:"宫崎滔天", en:"Miyazaki Toten", courtesyZh:"三十三年之梦 · 支持中国革命", courtesyEn:"Supporter of Chinese revolutionaries", dynastyKey:"meiji", span:[1871,1922], aliases:["宮崎滔天"], evCount:2},
    {key:"yamato-takeru", zh:"日本武尊", en:"Yamato Takeru", courtesyZh:"景行天皇之子 · 东征西讨", courtesyEn:"Legendary prince of conquests", dynastyKey:"wa", span:[72,113], aliases:["日本武尊","倭建命","小碓尊"], evCount:2},
    {key:"jingu", zh:"神功皇后", en:"Empress Jingu", courtesyZh:"摄政 · 渡海征新罗", courtesyEn:"Regent who led the Korean expedition", dynastyKey:"wa", span:[170,269], aliases:["神功皇后","気長足姫尊"], evCount:2},
    {key:"takenouchi", zh:"武内宿祢", en:"Takenouchi no Sukune", courtesyZh:"历仕五朝 · 传说辅臣", courtesyEn:"Legendary minister of the early court", dynastyKey:"wa", span:[84,300], aliases:["武内宿禰","建内宿禰"], evCount:2},
    {key:"bidatsu", zh:"敏达天皇", en:"Emperor Bidatsu", courtesyZh:"崇佛与排佛之争", courtesyEn:"Reign of the Buddhist dispute", dynastyKey:"wa", span:[538,585], aliases:["敏達天皇"], evCount:2},
    {key:"yomei", zh:"用明天皇", en:"Emperor Yomei", courtesyZh:"圣德太子之父", courtesyEn:"Father of Prince Shotoku", dynastyKey:"wa", span:[540,587], aliases:["用明天皇"], evCount:2},
    {key:"sushun", zh:"崇峻天皇", en:"Emperor Sushun", courtesyZh:"为苏我马子所弑", courtesyEn:"Emperor slain by Soga no Umako", dynastyKey:"wa", span:[560,592], aliases:["崇峻天皇"], evCount:2},
    {key:"suiko", zh:"推古天皇", en:"Empress Suiko", courtesyZh:"首位女帝 · 圣德太子摄政", courtesyEn:"First reigning empress", dynastyKey:"asuka", span:[554,628], aliases:["推古天皇","額田部皇女"], evCount:3},
    {key:"jomei", zh:"舒明天皇", en:"Emperor Jomei", courtesyZh:"遣唐使始派", courtesyEn:"Reign that sent the first Tang mission", dynastyKey:"asuka", span:[593,641], aliases:["舒明天皇"], evCount:2},
    {key:"kogyoku", zh:"皇极·齐明天皇", en:"Empress Kogyoku / Saimei", courtesyZh:"两度即位 · 白村江", courtesyEn:"Empress who reigned twice", dynastyKey:"asuka", span:[594,661], aliases:["皇極天皇","斉明天皇"], evCount:3},
    {key:"kotoku", zh:"孝德天皇", en:"Emperor Kotoku", courtesyZh:"大化改新之主", courtesyEn:"Emperor of the Taika Reform", dynastyKey:"asuka", span:[596,654], aliases:["孝徳天皇"], evCount:3},
    {key:"mommu", zh:"文武天皇", en:"Emperor Mommu", courtesyZh:"大宝律令颁行", courtesyEn:"Emperor under whom the Taiho Code was issued", dynastyKey:"asuka", span:[683,707], aliases:["文武天皇"], evCount:3},
    {key:"fujiwara-no-fuhito", zh:"藤原不比等", en:"Fujiwara no Fuhito", courtesyZh:"大宝律令 · 藤原氏奠基", courtesyEn:"Draftsman of the Taiho Code", dynastyKey:"asuka", span:[659,720], aliases:["藤原不比等","藤原鎌足之子"], evCount:3},
    {key:"soga-no-emishi", zh:"苏我虾夷", en:"Soga no Emishi", courtesyZh:"苏我氏专权 · 乙巳之变", courtesyEn:"Soga patriarch slain in the Isshi Incident", dynastyKey:"asuka", span:[600,645], aliases:["蘇我蝦夷"], evCount:2},
    {key:"konin", zh:"光仁天皇", en:"Emperor Konin", courtesyZh:"天智系复辟", courtesyEn:"Emperor who restored the Tenji line", dynastyKey:"nara", span:[709,782], aliases:["光仁天皇"], evCount:2},
    {key:"kanmu", zh:"桓武天皇", en:"Emperor Kanmu", courtesyZh:"迁都平安 · 征夷", courtesyEn:"Emperor who moved the capital to Heian", dynastyKey:"nara", span:[737,806], aliases:["桓武天皇"], evCount:3},
    {key:"junna", zh:"淳和天皇", en:"Emperor Junna", courtesyZh:"嵯峨之弟 · 令外官整备", courtesyEn:"Emperor of the early Heian court", dynastyKey:"heian", span:[786,840], aliases:["淳和天皇"], evCount:2},
    {key:"ninmyo", zh:"仁明天皇", en:"Emperor Ninmyo", courtesyZh:"承和之变", courtesyEn:"Reign of the Johwa Incident", dynastyKey:"heian", span:[810,850], aliases:["仁明天皇"], evCount:2},
    {key:"montoku", zh:"文德天皇", en:"Emperor Montoku", courtesyZh:"藤原良房之外甥", courtesyEn:"Emperor under Fujiwara regency", dynastyKey:"heian", span:[827,858], aliases:["文徳天皇"], evCount:2},
    {key:"seiwa", zh:"清和天皇", en:"Emperor Seiwa", courtesyZh:"清和源氏之祖", courtesyEn:"Ancestor of the Seiwa Genji", dynastyKey:"heian", span:[850,881], aliases:["清和天皇"], evCount:2},
    {key:"yosei", zh:"阳成天皇", en:"Emperor Yozei", courtesyZh:"废立之帝", courtesyEn:"Emperor deposed by the court", dynastyKey:"heian", span:[868,949], aliases:["陽成天皇"], evCount:2},
    {key:"koko", zh:"光孝天皇", en:"Emperor Koko", courtesyZh:"宇多之父 · 仁和之治", courtesyEn:"Emperor of the Ninna era", dynastyKey:"heian", span:[830,887], aliases:["光孝天皇"], evCount:2},
    {key:"uda", zh:"宇多天皇", en:"Emperor Uda", courtesyZh:"宽平之治 · 菅原道真", courtesyEn:"Emperor who patronized Michizane", dynastyKey:"heian", span:[867,931], aliases:["宇多天皇"], evCount:3},
    {key:"daigo", zh:"醍醐天皇", en:"Emperor Daigo", courtesyZh:"延喜之治 · 律令复兴", courtesyEn:"Emperor of the Engi era", dynastyKey:"heian", span:[885,930], aliases:["醍醐天皇"], evCount:3},
    {key:"taira-no-masakado", zh:"平将门", en:"Taira no Masakado", courtesyZh:"天庆之乱 · 自称新皇", courtesyEn:"Rebel who styled himself New Emperor", dynastyKey:"heian", span:[900,940], aliases:["平将門","新皇"], evCount:3},
    {key:"fujiwara-no-sumitomo", zh:"藤原纯友", en:"Fujiwara no Sumitomo", courtesyZh:"濑户内海贼 · 天庆之乱", courtesyEn:"Pirate leader of the Seto Inland Sea", dynastyKey:"heian", span:[880,941], aliases:["藤原純友"], evCount:2},
    {key:"fujiwara-no-yoshifusa", zh:"藤原良房", en:"Fujiwara no Yoshifusa", courtesyZh:"首位人臣摄政", courtesyEn:"First non-imperial regent", dynastyKey:"heian", span:[804,872], aliases:["藤原良房","染殿"], evCount:3},
    {key:"fujiwara-no-mototsune", zh:"藤原基经", en:"Fujiwara no Mototsune", courtesyZh:"关白之始", courtesyEn:"First Kampaku regent", dynastyKey:"heian", span:[836,891], aliases:["藤原基経","関白"], evCount:3},
    {key:"fujiwara-no-norimichi", zh:"藤原教通", en:"Fujiwara no Norimichi", courtesyZh:"赖通之弟 · 摄关家分裂", courtesyEn:"Regent of the late Sekkan age", dynastyKey:"heian", span:[996,1075], aliases:["藤原教通"], evCount:2},
    {key:"go-toba", zh:"后鸟羽上皇", en:"Emperor Go-Toba", courtesyZh:"承久之乱发动者", courtesyEn:"Retired emperor who challenged the shogunate", dynastyKey:"heian", span:[1180,1239], aliases:["後鳥羽上皇","後鳥羽天皇"], evCount:3},
    {key:"minamoto-no-yoriie", zh:"源赖家", en:"Minamoto no Yoriie", courtesyZh:"二代将军 · 比企能员之变", courtesyEn:"Second shogun of Kamakura", dynastyKey:"kamakura", span:[1182,1204], aliases:["源頼家"], evCount:2},
    {key:"hojo-tokimasa", zh:"北条时政", en:"Hojo Tokimasa", courtesyZh:"执权之始 · 伊豆北条", courtesyEn:"First regent of the Hojo", dynastyKey:"kamakura", span:[1138,1215], aliases:["北条時政"], evCount:3},
    {key:"hojo-tokiyori", zh:"北条时赖", en:"Hojo Tokiyori", courtesyZh:"引付众 · 时赖之治", courtesyEn:"Regent of the Hojo golden age", dynastyKey:"kamakura", span:[1227,1263], aliases:["北条時頼"], evCount:3},
    {key:"hojo-tokimune", zh:"北条时宗", en:"Hojo Tokimune", courtesyZh:"文永弘安之役", courtesyEn:"Regent who repelled the Mongols", dynastyKey:"kamakura", span:[1251,1284], aliases:["北条時宗"], evCount:4},
    {key:"hojo-takatori", zh:"北条高时", en:"Hojo Takatori", courtesyZh:"末代执权 · 幕府灭亡", courtesyEn:"Last regent of Kamakura", dynastyKey:"kamakura", span:[1303,1333], aliases:["北条高時"], evCount:2},
    {key:"go-daigo", zh:"后醍醐天皇", en:"Emperor Go-Daigo", courtesyZh:"建武新政 · 南朝", courtesyEn:"Emperor of the Southern Court", dynastyKey:"nanbokucho", span:[1288,1339], aliases:["後醍醐天皇","建武新政"], evCount:4},
    {key:"go-murakami", zh:"后村上天皇", en:"Emperor Go-Murakami", courtesyZh:"南朝中兴 · 四条畷", courtesyEn:"Southern Court emperor after Go-Daigo", dynastyKey:"nanbokucho", span:[1328,1368], aliases:["後村上天皇"], evCount:3},
    {key:"chokei", zh:"长庆天皇", en:"Emperor Chokei", courtesyZh:"南朝末期的天皇", courtesyEn:"Southern Court emperor of the late era", dynastyKey:"nanbokucho", span:[1343,1394], aliases:["長慶天皇"], evCount:2},
    {key:"go-kameyama", zh:"后龟山天皇", en:"Emperor Go-Kameyama", courtesyZh:"南北朝合一", courtesyEn:"Southern emperor who ended the split", dynastyKey:"nanbokucho", span:[1347,1424], aliases:["後亀山天皇"], evCount:3},
    {key:"ashikaga-yoshiakira", zh:"足利义诠", en:"Ashikaga Yoshiakira", courtesyZh:"二代将军 · 管领制", courtesyEn:"Second Ashikaga shogun", dynastyKey:"nanbokucho", span:[1330,1367], aliases:["足利義詮"], evCount:2},
    {key:"matsunaga-hisahide", zh:"松永久秀", en:"Matsunaga Hisahide", courtesyZh:"三好之长 · 信长之敌", courtesyEn:"Warlord famed for intrigue", dynastyKey:"sengoku", span:[1510,1577], aliases:["松永久秀","多聞院"], evCount:3},
    {key:"miyoshi-nagayoshi", zh:"三好长庆", en:"Miyoshi Nagayoshi", courtesyZh:"畿内霸权 · 幕府操纵", courtesyEn:"Warlord who dominated the Kinai", dynastyKey:"sengoku", span:[1522,1564], aliases:["三好長慶"], evCount:3},
    {key:"tachibana-dosetsu", zh:"立花道雪", en:"Tachibana Dosetsu", courtesyZh:"雷神 · 九州名将", courtesyEn:"Kyushu commander famed for thunder", dynastyKey:"sengoku", span:[1513,1585], aliases:["立花道雪","戸次鑑連"], evCount:2},
    {key:"ryuzoji-takanobu", zh:"龙造寺隆信", en:"Ryuzoji Takanobu", courtesyZh:"肥前之熊", courtesyEn:"Warlord of Hizen", dynastyKey:"sengoku", span:[1529,1584], aliases:["龍造寺隆信","肥前の熊"], evCount:2},
    {key:"chosokabe-motochika", zh:"长宗我部元亲", en:"Chosokabe Motochika", courtesyZh:"一统四国", courtesyEn:"Warlord who unified Shikoku", dynastyKey:"sengoku", span:[1539,1599], aliases:["長宗我部元親"], evCount:3},
    {key:"honganji-kennyo", zh:"本愿寺显如", en:"Honganji Kennyo", courtesyZh:"石山合战 · 一向一揆", courtesyEn:"Head of the Ikko sect at Ishiyama", dynastyKey:"sengoku", span:[1543,1592], aliases:["本願寺顕如","顕如"], evCount:3},
    {key:"kuroda-yoshitaka", zh:"黑田孝高", en:"Kuroda Yoshitaka", courtesyZh:"官兵卫 · 两军师", courtesyEn:"Strategist of Hideyoshi", dynastyKey:"azuchi", span:[1546,1604], aliases:["黒田孝高","黒田官兵衛","如水"], evCount:3},
    {key:"takenaka-hanbei", zh:"竹中重治", en:"Takenaka Hanbei", courtesyZh:"竹中半兵卫 · 两军师", courtesyEn:"Strategist of Hideyoshi", dynastyKey:"azuchi", span:[1544,1579], aliases:["竹中重治","竹中半兵衛"], evCount:3},
    {key:"ukita-hideie", zh:"宇喜多秀家", en:"Ukita Hideie", courtesyZh:"五大老 · 关原西军", courtesyEn:"Commander of the Western army", dynastyKey:"azuchi", span:[1572,1655], aliases:["宇喜多秀家"], evCount:2},
    {key:"mori-terumoto", zh:"毛利辉元", en:"Mori Terumoto", courtesyZh:"关原西军总大将 · 长州藩祖", courtesyEn:"Commander-in-chief of the Western army", dynastyKey:"nihon", span:[1553,1625], aliases:["毛利輝元"], evCount:3},
    {key:"tokugawa-iemochi", zh:"德川家茂", en:"Tokugawa Iemochi", courtesyZh:"幕末将军 · 长州征伐", courtesyEn:"Last shogun of the closing era", dynastyKey:"nihon", span:[1846,1866], aliases:["徳川家茂"], evCount:2},
    {key:"matsudaira-shungaku", zh:"松平春岳", en:"Matsudaira Shungaku", courtesyZh:"幕末四贤侯 · 公议政体", courtesyEn:"Reformist lord of the Bakumatsu", dynastyKey:"nihon", span:[1828,1890], aliases:["松平春嶽","松平慶永"], evCount:3},
    {key:"shimazu-nariakira", zh:"岛津齐彬", en:"Shimazu Nariakira", courtesyZh:"萨摩藩主 · 集成馆", courtesyEn:"Lord of Satsuma who built industry", dynastyKey:"nihon", span:[1809,1858], aliases:["島津斉彬","集成館"], evCount:3},
    {key:"omura-masujiro", zh:"大村益次郎", en:"Omura Masujiro", courtesyZh:"兵制改革 · 近代陆军之父", courtesyEn:"Architect of the modern army", dynastyKey:"meiji", span:[1825,1869], aliases:["大村益次郎","村田良庵"], evCount:3},
    {key:"matsukata-masayoshi", zh:"松方正义", en:"Matsukata Masayoshi", courtesyZh:"松方通货紧缩 · 财政", courtesyEn:"Finance minister of the Matsukata deflation", dynastyKey:"meiji", span:[1835,1924], aliases:["松方正義"], evCount:3},
    {key:"inoue-kaoru", zh:"井上馨", en:"Inoue Kaoru", courtesyZh:"外务卿 · 鹿鸣馆", courtesyEn:"Foreign minister of the Rokumeikan", dynastyKey:"meiji", span:[1836,1915], aliases:["井上馨"], evCount:3},
    {key:"mutsu-munenori", zh:"陆奥宗光", en:"Mutsu Munenori", courtesyZh:"马关条约 · 外相", courtesyEn:"Foreign minister at Shimonoseki", dynastyKey:"meiji", span:[1844,1897], aliases:["陸奥宗光"], evCount:3},
    {key:"kotoku-shusui", zh:"幸德秋水", en:"Kotoku Shusui", courtesyZh:"社会主义 · 大逆事件", courtesyEn:"Socialist executed in the High Treason case", dynastyKey:"meiji", span:[1871,1911], aliases:["幸徳秋水"], evCount:3},
    {key:"katayama-sen", zh:"片山潜", en:"Katayama Sen", courtesyZh:"日本社会党 · 万国社会党", courtesyEn:"Founder of Japanese socialism", dynastyKey:"meiji", span:[1859,1933], aliases:["片山潜"], evCount:2},
    {key:"tsubouchi-shoyo", zh:"坪内逍遥", en:"Tsubouchi Shoyo", courtesyZh:"小说神髓 · 新戏剧", courtesyEn:"Critic and translator of Shakespeare", dynastyKey:"meiji", span:[1859,1935], aliases:["坪内逍遥"], evCount:2},
    {key:"masaoka-shiki", zh:"正冈子规", en:"Masaoka Shiki", courtesyZh:"俳句革新 · 写生", courtesyEn:"Reformer of haiku", dynastyKey:"meiji", span:[1867,1902], aliases:["正岡子規","写生"], evCount:3},
    {key:"yosano-akiko", zh:"与谢野晶子", en:"Yosano Akiko", courtesyZh:"乱发 · 反战短歌", courtesyEn:"Poet of the romantic and anti-war verse", dynastyKey:"meiji", span:[1878,1942], aliases:["与謝野晶子","みどり児"], evCount:3},
    {key:"okakura-tenshin", zh:"冈仓天心", en:"Okakura Tenshin", courtesyZh:"茶之书 · 亚洲是一体", courtesyEn:"Author of The Book of Tea", dynastyKey:"meiji", span:[1863,1913], aliases:["岡倉天心","茶の本"], evCount:3}
  ];

  // —— 搜索索引所需数据：势力档案 + 令制国/府县地名表（由快照聚合）——
  var S2T = {"戸":"户","島":"岛","黒":"黑","広":"广","沢":"泽","豊":"丰","徳":"德","慶":"庆","長":"长","門":"门","岡":"冈","內":"内","嶋":"岛","縄":"绳","総":"总","鉄":"铁","県":"县","戦":"战","姫":"姬","稲":"稻","駿":"骏","濃":"浓","備":"备","摂":"摄","薩":"萨","筑":"筑","芸":"艺","児":"儿","島":"岛","岐":"岐","斐":"斐","陸":"陆","奥":"奥","紀":"纪","伊":"伊","勢":"势","若":"若","狭":"狭","河":"河","越":"越","佐":"佐","渡":"渡","磐":"磐","城":"城","常":"常","武":"武","相":"相","安":"安","上":"上","下":"下","野":"野","尾":"尾","参":"参","美":"美","因":"因","伯":"伯","石":"石","吉":"吉","淡":"淡","阿":"阿","讃":"赞","伊予":"伊予","土":"土","日":"日","肥":"肥","豊":"丰","対":"对","壱":"壹","播":"播","東":"东","張":"张","蔵":"藏","藏":"藏","賀":"贺","關":"关","県":"县","縣":"县","廣":"广","広":"广","龍":"龙","馬":"马","鳥":"鸟","龜":"龟","齋":"斋","齊":"齐","織":"织","戰":"战","戦":"战","彥":"彦","彦":"彦","濱":"滨","浜":"滨","邊":"边","國":"国","圖":"图","會":"会","來":"来","倉":"仓","後":"后","樂":"乐","榮":"荣","營":"营","權":"权","歲":"岁","齣":"出","豐":"丰","豊":"丰","島":"岛","嶋":"岛","續":"续","續":"续","絲":"丝","兩":"两","劍":"剑","劍":"剑","氣":"气","氣":"气","無":"无","無":"无","萬":"万","萬":"万","與":"与","與":"与","亞":"亚","亞":"亚","產":"产","產":"产","彥":"彦","鹽":"盐","鹽":"盐","戶":"户","戸":"户","鄉":"乡","鄉":"乡","總":"总","総":"总","對":"对","對":"对","雜":"杂","雜":"杂","寬":"宽","寬":"宽","寶":"宝","寶":"宝","實":"实","實":"实","寫":"写","寫":"写","澤":"泽","沢":"泽","澤":"泽","驛":"驿","鐵":"铁","鉄":"铁","銀":"银","銀":"银","銅":"铜","銅":"铜","錢":"钱","錢":"钱","戰":"战","峽":"峡","峽":"峡","嶼":"屿","嶼":"屿","灣":"湾","灣":"湾","覺":"觉","覺":"觉","學":"学","學":"学","數":"数","數":"数","曆":"历","歷":"历","曆":"历"};
  function hans(s) { return String(s || "").replace(/[\u3400-\u9fff]/g, function (c) { return S2T[c] || c; }); }
  function centroid(shape) {
    try {
      var g = shape && (shape.geometry || shape);
      if (!g) return null;
      var rings = g.type === 'Polygon' ? [g.coordinates[0]] : g.type === 'MultiPolygon' ? g.coordinates.map(function (c) { return c[0]; }) : null;
      if (!rings) return null;
      var best = null, bestN = 0;
      rings.forEach(function (r) { if (r && r.length > bestN) { bestN = r.length; best = r; } });
      if (!best) return null;
      var sx = 0, sy = 0, n = 0;
      best.forEach(function (pt) { if (pt && pt.length >= 2) { sx += pt[0]; sy += pt[1]; n++; } });
      return n ? [sx / n, sy / n] : null;
    } catch (e) { return null; }
  }

  function anchorOf(p) { return (p && Array.isArray(p.anchor)) ? p.anchor : (p && Array.isArray(p.center) ? p.center : centroid(p.shape)); }

  function buildPolityProfiles() {
    var D = window.DYNASTY_DATA || [];
    var snaps = window.ATLAS_SNAPSHOTS || {};
    var EN = window.__NIHON_EN_MAP__ || {};
    var byBase = {}, order = [];
    function dynOf(k) {
      for (var i = 0; i < D.length; i++) if (k.indexOf("_" + D[i].key + "_") >= 0) return D[i];
      return null;
    }
    Object.keys(snaps).forEach(function (k) {
      var s = snaps[k];
      if (!s || !Array.isArray(s.polities)) return;
      var d = dynOf(k); if (!d) return;
      s.polities.forEach(function (p) {
        var t = (p.title || "").trim();
        if (!t || p.role === "kuni" || p.role === "prefecture") return;
        var base = t.replace(/（[^）]*）/g, "").replace(/\([^)]*\)/g, "").trim();
        var b = byBase[base];
        if (!b) { b = byBase[base] = { zh: base, titles: [], from: d.fromYear, to: d.toYear, seatZh: d.seat || "" }; order.push(base); }
        [t, base, hans(t), hans(base)].forEach(function (x) { if (x && b.titles.indexOf(x) < 0) b.titles.push(x); });
        b.from = Math.min(b.from, d.fromYear);
        b.to = Math.max(b.to, d.toYear);
      });
    });
    return order.map(function (k, i) {
      var b = byBase[k];
      return { key: "nihon-polity-" + (i + 1), zh: b.zh, en: EN[b.zh] || EN[hans(b.zh)] || "", titles: b.titles, aliases: [], from: b.from, to: b.to, seatZh: b.seatZh, seatEn: "" };
    });
  }

  function buildGazetteer() {
    var snaps = window.ATLAS_SNAPSHOTS || {};
    var seen = {}, out = [];
    function put(t, c, role) {
      t = (t || '').trim();
      if (!t || !c || seen[t]) return;
      seen[t] = 1;
      var alias = [hans(t)];
      out.push({ name: t, kind: role || 'kuni', aliases: alias, asciiAliases: [], modern: '', coord: c, zoom: 2.2 });
    }
    Object.keys(snaps).forEach(function (k) {
      var s = snaps[k]; if (!s) return;
      (s.polities || []).forEach(function (p) { if (p && (p.role === 'kuni' || p.role === 'prefecture')) put(p.title, anchorOf(p), p.role); });
      (s.prefectures || []).forEach(function (p) { put(p.title, anchorOf(p), 'prefecture'); });
    });
    return out;
  }


  // —— 由史事反推人物轨迹点，供「人物年表」与搜索结果点选使用 ——
  function enrichPersonStops() {
    var D = window.DYNASTY_DATA || [], lore = window.ATLAS_LORE_DATA || {}, EN = window.__NIHON_EN_MAP__ || {};
    var gaz = lore.PLACE_GAZETTEER || [], siteCoord = {};
    gaz.forEach(function (g) { if (g && g.name && g.coord) siteCoord[g.name] = g.coord; });
    function coordOf(site, d, m) {
      if (m && Array.isArray(m.coord)) return m.coord;
      if (site && siteCoord[site]) return siteCoord[site];
      if (d && d.seat) {
        var s = String(d.seat).split(/[（(]/)[0].trim();
        if (siteCoord[s]) return siteCoord[s];
      }
      return [137.8, 36.2];
    }
    (lore.PERSON_PROFILES || []).forEach(function (p) {
      if (Array.isArray(p.stops) && p.stops.length) return;
      var d = D.filter(function (x) { return x.key === p.dynastyKey; })[0] || D[0] || {};
      var from = (p.span && p.span[0]) || d.fromYear || 700;
      var to = (p.span && p.span[1]) || d.toYear || 1868;
      var keys = [p.zh].concat(p.titles || [], p.aliases || []).filter(Boolean);
      var hits = [];
      D.forEach(function (x) {
        (x.milestones || []).forEach(function (m) {
          var h = String(m.headline || '');
          for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            if (k && k.length >= 2 && h.indexOf(k) >= 0) { hits.push({ m: m, d: x }); break; }
          }
        });
      });
      hits.sort(function (a, b) { return a.m.year - b.m.year; });
      var stops = hits.slice(0, 4).map(function (h) {
        var m = h.m, site = m.site || '';
        return { year: m.year, coord: coordOf(site, h.d, m), ancientZh: site || p.zh, modernZh: '',
                 titleZh: m.headline || p.zh, titleEn: m.headlineEn || '', descZh: m.summary || '', descEn: m.summaryEn || '', en: EN[site] || '' };
      });
      if (!stops.length) {
        var seat = d.seat ? String(d.seat).split(/[（(]/)[0].trim() : '日本';
        stops = [{ year: Math.round((Number(from) + Number(to)) / 2), coord: coordOf(seat, d, null),
                   ancientZh: seat, modernZh: '', titleZh: p.courtesyZh ? p.zh + ' · ' + p.courtesyZh : p.zh,
                   titleEn: p.en || '', descZh: '', descEn: '', en: p.en || '' }];
      }
      p.stops = stops;
      p.evCount = Math.max(p.evCount || 0, stops.length);
    });
  }

  function apply() {
    var D = window.ATLAS_LORE_DATA;
    if (!D) return false;
    D.PERSON_PROFILES = P.map(function (p) {
      return {journeyKey:p.key, key:p.key, zh:p.zh, en:p.en, courtesyZh:p.courtesyZh,
              courtesyEn:p.courtesyEn, dynastyKey:p.dynastyKey, span:p.span,
              aliases:p.aliases || [], evCount:p.evCount || 2};
    });
    D.CHUNQIU_POLITY_PLACES = {};  // 中国诸侯地名表，日本站无对应
    D.STRATEGIC_PASSES = [];
    D.PLACE_GAZETTEER = buildGazetteer();  // 令制国 85 + 明治 47 县，供地名检索
        D.POLITY_PROFILES = buildPolityProfiles();
    enrichPersonStops();
  window.ATLAS_LORE_DETAIL_LOADED = true;
  if (!Array.isArray(D.PLACE_LANDMARK_EVENTS)) D.PLACE_LANDMARK_EVENTS = [];
  if (!D.PLACE_LANDMARK_EVENTS.length) D.PLACE_LANDMARK_EVENTS.push({ zh: "平安京", en: "Heian-kyo", dynastyKey: "heian", year: 794, site: "平安京", coord: [135.81, 35.01], remark: "桓武天皇迁都" });

    if (window.__NIHON_PEOPLE_STATS) window.__NIHON_PEOPLE_STATS.n = P.length;
    else window.__NIHON_PEOPLE_STATS = {n: P.length};
    return true;
  }

  if (!apply()) {
    var iv = setInterval(function () {
      if (apply()) {
        clearInterval(iv);
        try { if (window.atlasApp) { window.atlasApp.searchIndex = null; window.atlasApp._sampleQueriesCache = null; } } catch (e) {}
      }
    }, 150);
  } else {
    try { if (window.atlasApp) window.atlasApp.searchIndex = null; } catch (e) {}
  }
})();
