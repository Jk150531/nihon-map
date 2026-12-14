/* 日本站 · 英文界面「人物 · 略传」（v145 / be1）
   侧栏底部 Notable figures 由 nihon_milestones_split.js 渲染，只翻人名、事件取中文 headline，
   英文界面整栏是中文。每帧只显示前 22 条，这里就是这 220 条的英文，按顺序对位替换。
   另有 27 位人物 personEn 为空，补一张人名表。不改数据顺序、不影响中/日文界面。 */
(function () {
  'use strict';
  if (window.__NIHON_BIO_EN__) return;
  window.__NIHON_BIO_EN__ = true;
  var MAX = 22;

  var EN = {
    '东巡诸国，整备驿站': 'Tours the eastern provinces, sets up post stations',
    '日本武尊受命征东': 'Yamato Takeru ordered to subdue the east',
    '即位，都于香椎': 'Enthroned, capital at Kashii',
    '渡海征新罗，结好百济': 'Crosses the sea against Silla, allies with Paekche',
    '熊袭阵前崩御': 'Dies in camp before the Kumaso',
    '遣使魏，受封亲魏倭王': 'Sends envoys to Wei, titled Ruler of Wa, Friend of Wei',
    '卑弥呼与狗奴国男王构兵': 'Himiko at war with the king of Kuna',
    '卑弥呼薨，大冢径百余步': 'Himiko dies; her tomb a hundred paces across',
    '壹与十三岁立为女王': 'Iyo made queen at thirteen',
    '百岁崩，葬于五社神古坟': 'Dies at a hundred, buried at Gosashi',
    '应神天皇迁都难波大濑宫': 'Court moves to Osumi Palace at Naniwa',
    '历仕五朝，世称忠臣之鉴': 'Serves five reigns, the model of a loyal minister',
    '弓月君率秦人百二十县来归': 'Yuzuki leads the Hata of 120 districts to submit',
    '王仁献论语与千字文': 'Wani presents the Analects and the Thousand Character Classic',
    '仁德营造大仙陵': 'Builds the Daisen mausoleum',
    '营大仙陵，前方后圆巨冢': 'Raises the Daisen keyhole tomb',
    '仁德免课役三年，灶不起烟': 'Three years without taxes, no smoke from the hearths',
    '仁德朝开凿难波堀江': 'Cuts the Naniwa canal',
    '迁难波高津宫，经营河内': 'Moves to Takatsu Palace, develops Kawachi',
    '即位，设大尝与国史': 'Enthroned, sets the harvest rite and court chronicles',
    '开凿河内水利': 'Opens irrigation works in Kawachi',
    '雄略即位，诛灭诸豪族': 'Enthroned, destroys the rival clans',
    '为苏我马子所弑': 'Murdered by Soga no Umako',
    '苏我马子弑崇峻天皇': 'Soga no Umako kills Emperor Sushun',
    '即位小垦田宫，圣德太子摄政': 'Enthroned at Oharida, Prince Shotoku as regent',
    '飞鸟寺落成，苏我氏立家寺': 'Asuka-dera completed as the Soga family temple',
    '建飞鸟寺，置僧正': 'Builds Asuka-dera, appoints the first prelate',
    '拥立推古，独揽朝政': 'Puts Suiko on the throne, holds the court in hand',
    '制定冠位十二阶': 'The twelve cap-ranks established',
    '定冠位十二阶，立官僚序': 'Twelve cap-ranks set, a ranked bureaucracy',
    '颁十七条宪法': 'The Seventeen-Article Constitution promulgated',
    '十七条宪法颁行': 'Seventeen-Article Constitution issued',
    '小野妹子使隋，国书写「日出处天子」': 'Ono no Imoko to Sui; the letter opens, Son of Heaven where the sun rises',
    '遣隋使小野妹子，法隆寺创建': 'Envoy to Sui sent, Horyu-ji founded',
    '遣隋使小野妹子启航': 'The Sui embassy under Ono no Imoko sails',
    '建法隆寺，立斑鸠宫': 'Builds Horyu-ji and the Ikaruga palace',
    '崩，遗诏薄葬': 'Dies, ordering a modest burial',
    '撰《天皇记》《国记》': 'Compiles the Records of Emperors and the National Record',
    '马子定僧正、法头之制': 'Sets the offices of prelate and dharma-chief',
    '继马子为大臣，专擅朝政': 'Succeeds Umako as minister, dominant at court',
    '即位飞鸟冈本宫': 'Enthroned at Okamoto Palace in Asuka',
    '遣唐使自难波津出发': 'The first Tang embassy sails from Naniwa',
    '崩于百济宫': 'Dies at the Kudara palace',
    '皇极即位板盖宫': 'Enthroned at Itabuki Palace',
    '主持迁都平城京': 'Oversees the move to Heijo-kyo',
    '迁都平城，藤原氏奠基': 'The capital moves to Heijo, the Fujiwara rise',
    '即位，母妹共治': 'Enthroned while her mother still governs',
    '行基游行畿内，布施济民': 'Travels the Kinai, giving alms',
    '随遣唐使入唐': 'Sails to Tang with the embassy',
    '撰定养老律令': 'Compiles the Yoro code',
    '百万町步开田计划': 'The million-cho land reclamation plan',
    '任大宰帅，筑梅花宴': 'Made Dazai governor, hosts the plum-blossom banquet',
    '编次万叶，歌风一转': 'Compiles the Manyoshu, poetry turns a page',
    '作《贫穷问答歌》，问贫问富': 'Writes the Dialogue on Poverty',
    '造桥开渠，赈济饥民': 'Builds bridges and canals, feeds the hungry',
    '接掌朝政，橘氏专政': 'Takes the court, the Tachibana dominate',
    '上表弹劾吉备真备': 'Petitions against Kibi no Makibi',
    '诏建国分寺，以佛法护国': 'Orders provincial temples to guard the realm',
    '起兵失败，斩于博多': 'Rebels, defeated and beheaded at Hakata',
    '发愿铸造卢舍那大佛': 'Vows to cast the great Vairocana Buddha',
    '鉴真应日本僧之请，首度东渡': 'Answers the Japanese monks, first crossing eastward',
    '垦田永年私财法': 'The perpetual private land-holding law',
    '行基受大僧正，劝进大佛铸造': 'Made Great Prelate, urges the casting on',
    '受命劝进，集众造大佛': 'Appointed to raise support, crowds cast the Buddha',
    '家持任越中守，作《越中览古》': 'Governor of Etchu, writes the Etchu poems',
    '五次东渡遭风，漂流至海南': 'Fifth crossing wrecked, drifts to Hainan',
    '坂上田村麻吕任征夷大将军': 'Made shogun, the Emishi subdued',
    '任征夷大将军，平定虾夷': 'Becomes shogun, campaigns in the north',
    '筑胆泽城，置镇守府': 'Builds Isawa Castle, sets the garrison',
    '出降，被斩于河内': 'Surrenders, beheaded at Kawachi',
    '随遣唐使入唐，师事惠果': 'To Tang, studies under Huiguo',
    '入唐求法，从天台宗道邃受法': 'To Tang, receives the Tiantai teaching',
    '入唐求密法': 'To Tang in search of esoteric teaching',
    '随遣唐使入唐求法': 'Sails to Tang seeking the dharma',
    '最澄、空海归国，佛教新宗入京': 'Saicho and Kukai return, new schools reach the capital',
    '归国，传天台法脉': 'Returns carrying the Tiantai line',
    '归国，携密教经轨': 'Returns with the esoteric texts and rites',
    '归国创天台宗': 'Founds the Tendai school',
    '建根本中堂，立「一乘止观」': 'Builds the Konpon Chudo, teaches the one vehicle',
    '开比叡山延历寺': 'Opens Enryaku-ji on Mount Hiei',
    '嵯峨即位，与空海、最澄交游': 'Enthroned, companion to Kukai and Saicho',
    '药子之变，平城上皇举兵失败': 'The Kusuko affair, the retired emperor rising fails',
    '药子之变，拥立嵯峨': 'The Kusuko affair, backs Emperor Saga',
    '开高野山，建金刚峰寺': 'Opens Mount Koya, founds Kongobu-ji',
    '开高野山，立真言道场': 'Opens Mount Koya as a Shingon seat',
    '弘仁文化，敕撰《凌云集》《文华秀丽集》': 'The Konin age of letters, imperial anthologies',
    '编《弘仁格式》，北家隆盛': 'Compiles the Konin regulations, the northern Fujiwara rise',
    '受赐东寺，真言宗根本道场': 'Given To-ji, head temple of Shingon',
    '亲历京都大火、饥馑与地震': 'Lives through fire, famine and earthquake in Kyoto',
    '设守护地头，武家政权成型': 'Appoints constables and stewards, warrior rule takes shape',
    '坛之浦灭平家，功高震主': 'Destroys the Taira at Dannoura, too great a hero',
    '坛之浦灭平氏': 'Wipes out the Taira at Dannoura',
    '定守护地头制': 'Sets up the constable and steward system',
    '坛之浦败，投海被擒': 'Beaten at Dannoura, taken from the sea',
    '坛之浦败，投锚沉海': 'Defeated at Dannoura, sinks with the anchor',
    '抱幼帝投海，平家终焉': 'Leaps into the sea with the child emperor, the Taira end',
    '随义经入吉野，被擒送镰仓': 'Flees to Yoshino with Yoshitsune, taken to Kamakura',
    '任摄政，辅后鸟羽': 'Appointed regent under Emperor Go-Toba',
    '鹤冈八幡宫舞，咏义经之思': 'Dances at Tsurugaoka Hachiman, longing for Yoshitsune',
    '再入宋，传临济禅': 'Returns to Song China, brings back Rinzai Zen',
    '衣川馆自刃，义经之死': 'Dies by his own hand at Koromogawa',
    '衣川立往生，身中万箭而不倒': 'Dies standing at Koromogawa under a hail of arrows',
    '奥州合战，灭平泉藤原氏': 'The Oshu campaign destroys the Northern Fujiwara',
    '奥州征伐，讨藤原泰衡': 'Oshu campaign, kills Fujiwara no Yasuhira',
    '归国开禅，建圣福寺': 'Returns to found Zen temples, beginning with Shofuku-ji',
    '受任征夷大将军': 'Appointed shogun',
    '功高见疑，失势而终': 'Suspected for his merits, ends in disgrace',
    '为源通亲所排，罢摄政': 'Removed as regent by Minamoto no Michichika',
    '坠马卒，年五十三': 'Dies of a fall from his horse, aged fifty-three',
    '赖朝卒，政子落发称「尼将军」': 'Yoritomo dies, Masako takes the veil as the nun shogun',
    '兼好隐居，不入乱世': 'Retires from the world as the wars begin',
    '吉野开南朝，二统并立': 'Opens the Southern Court at Yoshino, two courts stand',
    '凑川之战，正成殉节': 'Dies loyal at Minatogawa',
    '出走吉野，开南朝': 'Flees to Yoshino, opens the Southern Court',
    '凑川死战，七生报国': 'Falls at Minatogawa, seven lives for the realm',
    '凑川破楠木，入京开幕': 'Breaks Kusunoki at Minatogawa, enters Kyoto',
    '随南朝，辅后醍醐': 'Serves the Southern Court under Go-Daigo',
    '南朝军入京，旋失': 'The Southern army enters Kyoto, then loses it',
    '与尊氏共建幕府': 'Builds the shogunate with Takauji',
    '藤岛战死，南朝失一柱': 'Falls at Fujishima, the south loses a pillar',
    '制定建武式目，开室町幕府': 'Issues the Kenmu code, founds the Muromachi shogunate',
    '和泉战死，年二十一': 'Dies in Izumi, aged twenty-one',
    '父后醍醐崩，即位吉野': 'Succeeds his father at Yoshino',
    '建天龙寺，镇护国家': 'Builds Tenryu-ji to guard the realm',
    '撰《神皇正统记》': 'Writes the Chronicle of the Direct Descent of Gods and Sovereigns',
    '造西芳寺庭园，禅庭之祖': 'Lays out the Saiho-ji garden, the first Zen garden',
    '任执事，幕府实权在握': 'Made steward, real power in the shogunate',
    '观应扰乱，出走镰仓': 'The Kanno disturbance, withdraws to Kamakura',
    '观应扰乱，遭上杉讨杀': 'Killed in the Kanno disturbance by the Uesugi',
    '正平一统，南朝军入京': 'Brief reunification, the Southern army enters Kyoto',
    '降后被鸩，幕府一统': 'Poisoned after surrender, the shogunate unites',
    '南朝衰微，赍志以殁': 'Dies as the Southern Court fades',
    '应仁之乱，京都化为战场': 'The Onin War turns Kyoto into a battlefield',
    '雪舟入明，游历江南': 'Travels to Ming China, sketching the south',
    '应仁之乱起，京都焦土': 'The Onin War leaves Kyoto in ashes',
    '东军总大将，应仁开战': 'Commander of the Eastern army at Onin',
    '西军总大将，拥义视': 'Commander of the Western army, backing Yoshimi',
    '为子争位，点燃应仁': 'Fights for her son succession, igniting the Onin War',
    '设关所、征关税，聚财于幕府': 'Sets barrier stations and tolls, filling the treasury',
    '胜元病殁，乱局未已': 'Dies of illness, the war drags on',
    '宗全卒，西军瓦解': 'Dies, the Western army falls apart',
    '战乱未息，退政营东山': 'Retires amid the war to build Higashiyama',
    '阵中病死，东军失柱': 'Dies in camp, the Eastern army loses its pillar',
    '病死，西军瓦解': 'Dies of illness, the Western army dissolves',
    '住大德寺，中兴伽蓝': 'Restores Daitoku-ji as its abbot',
    '讨长尾景春之乱，攻落川越': 'Crushes the Nagao rising, takes Kawagoe',
    '乱后掌财，关所增税': 'Holds the purse after the war, raises the tolls',
    '建银阁寺，东山文化之极': 'Builds Ginkaku-ji, summit of Higashiyama culture',
    '为扇谷定正所谋杀': 'Murdered by Ogigayatsu Sadamasa',
    '夺回富田城，尼子复兴': 'Retakes Toda Castle, the Amago revive',
    '亲征近江，讨六角高赖': 'Campaigns in Omi against Rokkaku Takayori',
    '阵中病殁，亲征中断': 'Dies in camp, the campaign breaks off',
    '明应政变后取伊豆，据堀越公方之隙': 'Takes Izu after the Meio coup, exploiting the Horigoe line',
    '居山口，作《山水长卷》': 'Works at Yamaguchi on the long landscape scroll',
    '一乘谷陷落，义景自刃': 'Ichijodani falls, he takes his own life',
    '小谷城落，随母归织田': 'Odani falls, she goes with her mother to the Oda',
    '西上途中病殁': 'Dies of illness on the march west',
    '病殁，子孙守上田': 'Dies of illness, his line holds Ueda',
    '长篠之战，铁炮三段击破武田骑兵': 'At Nagashino, volley fire breaks the Takeda horse',
    '元亲统一土佐，进而经略四国': 'Unites Tosa, then moves on Shikoku',
    '长篠之战，率铁炮队破武田骑': 'Leads the gunners that break the Takeda horse at Nagashino',
    '长篠之战，赤备尽没': 'The red corps annihilated at Nagashino',
    '长篠设栅，铁炮破骑': 'Palisades and guns break the cavalry at Nagashino',
    '长篠败战，重整北陆': 'After Nagashino, rebuilds in the north',
    '长篠统军，织田重臣': 'Commands at Nagashino as a senior Oda captain',
    '筑安土城，天守七层': 'Builds Azuchi Castle, its keep seven stories high',
    '绘安土城天守障壁画': 'Paints the screens of the Azuchi keep',
    '信贵山城破，抱平蜘蛛釜自爆': 'Shigisan falls, he blows himself up with the Hiragumo kettle',
    '助秀吉平播磨，病殁阵中': 'Helps Hideyoshi subdue Harima, dies in camp',
    '手取川破织田军，旋卒': 'Breaks the Oda at Tetorigawa, then dies',
    '据冈山，称备前之主': 'Holds Okayama, master of Bizen',
    '耳川之战，大破大友军': 'Destroys the Otomo host at Mimikawa',
    '宗麟攻萨摩，耳川大败': 'Invades Satsuma, crushed at Mimikawa',
    '耳川之战，殿军全师而退': 'Covers the retreat at Mimikawa, bringing his men out',
    '为宇喜多氏所杀': 'Killed by the Ukita',
    '御馆之乱，继上杉家督': 'Wins the Otate dispute, heads the Uesugi',
    '受任征夷大将军，开幕江户': 'Appointed shogun, opens the Edo bakufu',
    '于京都跳念佛踊，歌舞伎之始': 'Dances the nembutsu in Kyoto, the start of kabuki',
    '开幕江户，受征夷大将军': 'Opens Edo, receives the title of shogun',
    '一乘寺下松，连败吉冈一门': 'Beats the Yoshioka school beneath the Ichijo-ji pine',
    '为竹千代（家光）乳母': 'Wet nurse to Takechiyo, the future Iemitsu',
    '罗山仕家康，掌幕府文教': 'Serves Ieyasu, the scholar of the bakufu',
    '受将军宣下，二代将军': 'Proclaimed shogun, the second of the line',
    '退居骏府，秀忠继将军': 'Retires to Sunpu, Hidetada succeeds',
    '流配八丈岛，历五十年': 'Exiled to Hachijo for fifty years',
    '筑熊本城，石垣「武者返」': 'Builds Kumamoto Castle with its warrior-turnback walls',
    '传古今集之秘于后阳成天皇': 'Transmits the Kokinshu secrets to Emperor Go-Yozei',
    '卒，年七十七': 'Dies at seventy-seven',
    '卒，年七十二': 'Dies at seventy-two',
    '卒于流所，年六十五': 'Dies in exile at sixty-five',
    '严流岛决斗，斩佐佐木小次郎': 'Kills Sasaki Kojiro on Ganryu Island',
    '遣支仓常长使欧，横渡太平洋': 'Sends Hasekura Tsunenaga to Europe across the Pacific',
    '归出云，其艺散于游女': 'Returns to Izumo, her dance passes to the pleasure quarters',
    '遣欧使节，开对外交涉': 'The embassy to Europe opens foreign dealings',
    '筑真田丸，大坂冬之阵': 'Builds the Sanada Maru in the winter siege of Osaka',
    '大坂冬之阵，真田丸拒敌': 'Holds the Sanada Maru in the winter siege',
    '大坂冬之阵，攻真田丸': 'Storms the Sanada Maru in the winter siege',
    '筑真田丸，拒德川军': 'Raises the Sanada Maru against the Tokugawa',
    '与西乡会谈，江户无血开城': 'Meets Saigo, Edo opens without a fight',
    '王政复古，定五条誓文': 'The restoration, the Five-Article Oath drafted',
    '与胜海舟谈判，江户无血开城': 'Negotiates with Katsu, Edo surrenders bloodlessly',
    '王政复古，大久保掌新政府实权': 'The restoration, he holds the new government',
    '草《五条誓文》，立新政纲领': 'Drafts the Five-Article Oath',
    '任军务官，定近代军制': 'Heads military affairs, a modern army takes shape',
    '任政府参与，议废藩置县': 'A councillor pressing the abolition of domains',
    '无血入城，江户开城': 'Enters Edo unopposed, the city opens',
    '创庆应义塾，倡实学': 'Founds Keio Gijuku, preaches practical learning',
    '会津战争，城陷降伏': 'Aizu falls, he surrenders',
    '率舰队据箱馆，建虾夷政权': 'Takes the fleet to Hakodate, sets up the Ezo republic',
    '拒降被斩，幕府财政最后的操盘手': 'Refuses to surrender and is beheaded, the last financier of the bakufu',
    '任太政大臣，总揽维新': 'Made grand minister, steering the restoration',
    '退回土佐，主张公议政体': 'Withdraws to Tosa, urging government by public council',
    '遇刺，伤重而卒': 'Assassinated, dies of his wounds',
    '箱馆战死，年三十五': 'Dies at Hakodate, aged thirty-five',
    '遭保守派刺杀': 'Cut down by conservatives',
    '率岩仓使节团出航': 'Leads the Iwakura mission abroad',
    '废藩置县，中央集权成形': 'Domains abolished, power centralised',
    '六岁随使节团赴美': 'Goes to America at six with the mission',
    '主导废藩置县': 'Drives the abolition of the domains',
    '任外务卿，修约与通商': 'Foreign minister, treaty revision and trade',
  };

  /* 这 27 位人物的 personEn 在数据里是空的，英文界面下人名会掉回汉字；补一张对照。 */
  var PE = {
    '神功皇后': 'Empress Jingu',
    '仁德天皇': 'Emperor Nintoku',
    '苏我马子': 'Soga no Umako',
    '圣德太子': 'Prince Shotoku',
    '藤原不比等': 'Fujiwara no Fuhito',
    '行基': 'Gyoki',
    '圣武天皇': 'Emperor Shomu',
    '空海': 'Kukai',
    '最澄': 'Saicho',
    '源赖朝': 'Minamoto no Yoritomo',
    '源义经': 'Minamoto no Yoshitsune',
    '后醍醐天皇': 'Emperor Go-Daigo',
    '楠木正成': 'Kusunoki Masashige',
    '足利尊氏': 'Ashikaga Takauji',
    '足利义政': 'Ashikaga Yoshimasa',
    '细川胜元': 'Hosokawa Katsumoto',
    '山名宗全': 'Yamana Sozen',
    '日野富子': 'Hino Tomiko',
    '武田信玄': 'Takeda Shingen',
    '织田信长': 'Oda Nobunaga',
    '上杉谦信': 'Uesugi Kenshin',
    '德川家康': 'Tokugawa Ieyasu',
    '伊达政宗': 'Date Masamune',
    '真田信繁': 'Sanada Nobushige',
    '西乡隆盛': 'Saigo Takamori',
    '福泽谕吉': 'Fukuzawa Yukichi',
    '大久保利通': 'Okubo Toshimichi',
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l === 'en';
  }
  function norm(s) {
    var x = String(s || ''), t = '';
    for (var i = 0; i < x.length; i++) {
      var c = x.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13 || c === 12288) continue;
      t += x.charAt(i);
    }
    return t;
  }
  function dyns() {
    var D = window.DYNASTY_DATA;
    if (!D) return [];
    return Array.isArray(D) ? D : Object.keys(D).map(function (k) { return D[k]; });
  }

  function run() {
    if (!isEn()) return 0;
    var app = window.atlasApp;
    var ul = document.getElementById('bio-list');
    if (!app || !ul) return 0;
    var list = dyns().filter(function (x) { return x && Array.isArray(x.milestones); });
    var d = list[app.dynastyIdx];
    if (!d || !Array.isArray(d.bioMilestones)) return 0;
    var lis = ul.getElementsByTagName('li');
    var n = 0;
    for (var i = 0; i < lis.length && i < MAX; i++) {
      var m = d.bioMilestones[i];
      if (!m) continue;
      var en = EN[norm(m.headline)];
      if (!en) continue;
      var body = lis[i].children[1];
      if (!body || !body.children[1]) continue;
      var ev = body.children[1];
      if (ev.textContent !== en) { ev.textContent = en; n++; }
      var nm = body.children[0];
      if (nm) {
        var pe = m.personEn || PE[m.personZh];
        if (pe && nm.textContent !== pe) { nm.textContent = pe; n++; }
        if (!m.personEn && PE[m.personZh]) m.personEn = PE[m.personZh];
        if (pe && lis[i].title) lis[i].title = pe;
      }
    }
    return n;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    run();
    if (tries > 90) clearInterval(iv);
  }, 1500);

  function boot() {
    run();
    [600, 1600, 3000, 6000].forEach(function (ms) { setTimeout(run, ms); });
    try {
      var pane = document.getElementById('chronicle-pane');
      if (pane) new MutationObserver(function () { run(); }).observe(pane, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); });
  } else {
    setTimeout(boot, 400);
  }
})();
