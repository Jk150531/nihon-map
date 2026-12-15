/* 日本站 · 政权自己的纪年（pe1，2026-12-15）
   修一个结构性缺陷：政权档案的「相关大事」原先把整个时代的大事照搬给每一国
   （毛利氏的卡片里列着石山合战、本能寺之变，蝦夷的卡片里列着全日本七十年事），
   与参考站「点开哪国就看哪国的纪年」不一致。

   做法：只挂一张各政权的自有年表，渲染时按该国在图中的起讫年份（from–to）截取；
   期内无条目则取年份最近的两三条。未收进本表的政权仍走主包原逻辑（时代年表）。
   数据格式 [年, 中文, English]，年号负数为公元前。 */
(function () {
  "use strict";
  if (window.__NI_POLITY_EVENTS__) return;
  window.__NI_POLITY_EVENTS__ = true;

  var DATA = {
  "織田氏":[
   [1534,"信长生于尾张那古野城","Nobunaga born at Nagoya Castle in Owari"],
   [1551,"信秀病殁，信长继家督","Nobuhide dies; Nobunaga succeeds"],
   [1560,"桶狭间之战，今川义元战死","Okehazama: Imagawa Yoshimoto slain"],
   [1567,"稻叶山城陷落，移居岐阜","Inabayama falls; base moved to Gifu"],
   [1568,"拥足利义昭入京","Installs Ashikaga Yoshiaki in Kyoto"],
   [1571,"比叡山延历寺烧讨","Mount Hiei burned down"],
   [1573,"足利义昭被逐，室町幕府亡","Yoshiaki expelled; Muromachi shogunate ends"],
   [1575,"长篠之战破武田胜赖","Nagashino: Takeda army destroyed"],
   [1582,"本能寺之变，信长殁","Honnoji Incident; Nobunaga dies"]
  ],
  "今川氏":[
   [1491,"氏亲继家督，势力及于远江","Ujichika succeeds and expands into Totomi"],
   [1526,"制定分国法《今川仮名目録》","Imagawa house code promulgated"],
   [1542,"小豆坂之战击退织田","Azukizaka: repels the Oda"],
   [1548,"再战小豆坂，松平广忠依附","Second Azukizaka; Matsudaira submits"],
   [1554,"甲相骏三国同盟成立","Triple alliance of Kai, Sagami and Suruga"],
   [1560,"桶狭间之战，义元战死","Okehazama: Yoshimoto killed"]
  ],
  "武田氏":[
   [1519,"信虎平定甲斐内乱","Nobutora pacifies Kai"],
   [1541,"信玄放逐信虎","Shingen exiles his father"],
   [1548,"上田原之战败于村上义清","Uedahara: defeated by Murakami"],
   [1553,"川中岛初战，对阵上杉谦信","First Kawanakajima against Kenshin"],
   [1561,"川中岛第四次合战","Fourth battle of Kawanakajima"],
   [1568,"侵骏河，逐今川氏真","Invades Suruga; expels the Imagawa"],
   [1572,"三方原之战破德川家康","Mikatagahara: defeats Tokugawa"],
   [1573,"信玄殁于阵中","Shingen dies on campaign"],
   [1575,"长篠之战大败","Crushing defeat at Nagashino"],
   [1582,"甲州征伐，武田氏灭亡","The Takeda are destroyed"]
  ],
  "上杉氏":[
   [1546,"河越夜战，关东联军败于北条","Kawagoe: Hojo routs the Kanto league"],
   [1561,"川中岛第四次合战","Fourth battle of Kawanakajima"],
   [1569,"与北条氏结越相同盟","Alliance concluded with the Hojo"],
   [1578,"谦信殁，御馆之乱起","Kenshin dies; Otate succession war"],
   [1582,"景胜继家督，领越后","Kagekatsu becomes head in Echigo"]
  ],
  "北条氏":[
   [1493,"伊势盛时入伊豆","Ise Soun seizes Izu"],
   [1524,"氏纲攻取江户城","Ujitsuna takes Edo Castle"],
   [1546,"河越夜战大胜关东联军","Kawagoe night battle won"],
   [1569,"与上杉氏结越相同盟","Alliance with the Uesugi"],
   [1578,"甲相同盟破裂","Kai-Sagami alliance collapses"],
   [1589,"拒丰臣上洛之命，战端将起","Refuses Hideyoshi's summons"]
  ],
  "毛利氏":[
   [1517,"元就继家督","Motonari becomes head"],
   [1540,"吉田郡山城击退尼子","Siege of Koriyama: repels the Amago"],
   [1555,"严岛之战，陶晴贤败死","Miyajima: Sue Harukata destroyed"],
   [1566,"月山富田城落，尼子氏灭","The Amago fall at Gassan-Toda"],
   [1571,"元就殁","Motonari dies"],
   [1582,"本能寺之后与秀吉议和","Truce with Hideyoshi after Honnoji"],
   [1585,"从军四国征伐","Joins the Shikoku campaign"]
  ],
  "尼子氏":[
   [1508,"经久夺回月山富田城","Tsunehisa retakes Gassan-Toda"],
   [1540,"吉田郡山城之战败退","Routed at Koriyama"],
   [1541,"晴久继家督","Haruhisa becomes head"],
   [1566,"月山富田城落，尼子氏亡","The Amago clan is destroyed"]
  ],
  "朝倉氏":[
   [1471,"孝景入越前，平定国中","Takakage secures Echizen"],
   [1568,"足利义昭来投，朝仓拒不纳","Refuses refuge to Ashikaga Yoshiaki"],
   [1570,"金崎之战迫信长撤退","Forces Nobunaga's retreat at Kanegasaki"],
   [1573,"一乘谷落城，义景自尽","Ichijodani falls; Yoshikage kills himself"]
  ],
  "六角氏":[
   [1500,"高赖抗拒幕府检断","Takayori resists shogunal authority"],
   [1546,"定赖整备观音寺城下","Sadayori builds up Kannonji"],
   [1552,"定赖殁，义贤继家督","Sadayori dies; Yoshikata succeeds"],
   [1560,"浅井氏离反，北近江独立","The Azai break away in northern Omi"],
   [1567,"义治诛戮重臣，家中离心","Yoshiharu purges retainers; the clan splits"]
  ],
  "三好氏":[
   [1549,"长庆逐细川晴元，掌控京都","Nagayoshi ousts Hosokawa; controls Kyoto"],
   [1565,"永禄之变，弑将军足利义辉","Eiroku Incident: the shogun is killed"],
   [1568,"信长入京，三好氏退守阿波","Withdraws to Awa as Nobunaga enters Kyoto"],
   [1573,"高屋城落，义继战死","Takaya falls; Yoshitsugu dies"]
  ],
  "畠山氏":[
   [1467,"应仁之乱，畠山两流相攻","The Onin War opens with the Hatakeyama feud"],
   [1499,"政长败死，河内畠山转衰","Masanaga killed; the clan declines"],
   [1562,"高政与三好氏战于河内","Takamasa fights the Miyoshi in Kawachi"],
   [1567,"畠山氏为三好所逐","Driven out by the Miyoshi"]
  ],
  "島津氏":[
   [1539,"贵久统一萨摩","Takahisa unifies Satsuma"],
   [1572,"木崎原之战破伊东","Kizakiharano: defeats the Ito"],
   [1578,"耳川之战大破大友","Mimikawa: crushes the Otomo"],
   [1587,"秀吉九州征伐，島津降伏","Submits to Hideyoshi's Kyushu campaign"]
  ],
  "大友氏":[
   [1550,"宗麟继家督，领丰后","Sorin becomes lord of Bungo"],
   [1561,"门司城之战破毛利","Moji: defeats the Mori"],
   [1578,"耳川之战大败","Routed at Mimikawa"],
   [1587,"九州征伐后大友氏减封","Domain reduced after Hideyoshi's campaign"]
  ],
  "龍造寺氏":[
   [1562,"今山之战破大友亲贞","Imayama: defeats the Otomo"],
   [1570,"隆信并吞肥前诸豪","Takanobu absorbs the Hizen lords"],
   [1584,"冲田畷之战，隆信战死","Okinawate: Takanobu is killed"],
   [1585,"家臣锅岛氏掌权","The Nabeshima take control"]
  ],
  "長宗我部氏":[
   [1568,"元亲继家督","Motochika becomes head"],
   [1575,"四万十川之战，统一土佐","Shimanto: unifies Tosa"],
   [1585,"四国征伐，降伏减封","Submits; domain cut down"]
  ],
  "河野氏":[
   [1552,"通直继家督，倚村上水军","Michinao succeeds, relying on the Murakami navy"],
   [1576,"与长宗我部氏争伊予","Fights the Chosokabe for Iyo"],
   [1585,"四国征伐后降伏","Submits after the Shikoku campaign"]
  ],
  "伊達氏":[
   [1548,"晴宗迁米泽，定奥州探题","Harumune moves to Yonezawa"],
   [1566,"辉宗继家督","Terumune becomes head"],
   [1584,"政宗继家督","Masamune becomes head"],
   [1585,"人取桥之战，破联軍","Hitotoribashi: repels the coalition"],
   [1589,"摺上原之战，灭蘆名氏","Suriagehara: destroys the Ashina"],
   [1590,"小田原参阵，保奥州本领","Attends at Odawara; keeps his domains"]
  ],
  "蘆名氏":[
   [1568,"盛氏与伊达氏争夺奥州","Moriuji contests Oshu with the Date"],
   [1589,"摺上原之战败亡","Destroyed at Suriagehara"]
  ],
  "佐竹氏":[
   [1565,"义重继家督，领常陆","Yoshishige becomes lord of Hitachi"],
   [1585,"与伊达氏对峙，结奥州诸家之盟","Joins the coalition against the Date"],
   [1590,"小田原参阵，本领安堵","Attends at Odawara; domains confirmed"],
   [1600,"关原中立，转封出羽","Neutral at Sekigahara; moved to Dewa"]
  ],
  "里見氏":[
   [1567,"三船山之战破北条","Mifuneyama: defeats the Hojo"],
   [1590,"小田原征伐后守安房","Keeps Awa after the Odawara campaign"]
  ],
  "姉小路氏":[
   [1570,"頼纲继家督，据飞騨","Yoritsuna becomes head in Hida"],
   [1585,"金森长近平定飞騨，姉小路氏亡","Kanamori takes Hida; the clan ends"]
  ],
  "豊臣政権":[
   [1583,"贱岳之战后掌织田家","Wins Shizugatake and dominates the Oda house"],
   [1585,"就任关白，称丰臣氏","Appointed kampaku as Toyotomi"],
   [1587,"伴天连追放令","Missionaries ordered out"],
   [1590,"小田原征伐，天下统一","Odawara falls; the realm is unified"],
   [1591,"全国检地、刀狩","Land survey and sword hunt"],
   [1592,"文禄之役出兵朝鲜","The invasion of Korea begins"],
   [1598,"秀吉殁于伏见城","Hideyoshi dies at Fushimi"]
  ],
  "徳川氏":[
   [1562,"清洲同盟，与织田结盟","Kiyosu alliance with the Oda"],
   [1575,"长篠之战破武田","Nagashino: the Takeda army is broken"],
   [1582,"本能寺后收甲信","Takes Kai and Shinano after Honnoji"],
   [1598,"秀吉殁后与五大老共理政","Rules with the Council of Five Elders"],
   [1590,"转封关东，入江户","Moved to the Kanto; enters Edo"],
   [1600,"关原之战，号令天下","Sekigahara: mastery of Japan"]
  ],
  "奥州藤原氏":[
   [1087,"清衡据平泉，开奥州藤原氏","Kiyohira establishes himself at Hiraizumi"],
   [1124,"基衡建中尊寺金色堂","The Chusonji Golden Hall is completed"],
   [1187,"秀衡殁，泰衡继","Hidehira dies; Yasuhira succeeds"],
   [1189,"源赖朝灭奥州藤原氏","Yoritomo destroys the clan"]
  ]
};

/* 第二批：早期国家与王统（v211）。这些政权在 v208 里仍借用时代年表，
   与参考站「点开哪国就看哪国纪年」不符，这里补齐各自的系年。 */
Object.assign(DATA, {
  "諸国国造":[
   [266,"诸国国造各领其地，隶于大和","Kuni no miyatsuko hold their lands under Yamato"],
   [400,"国造制渐立，县主·稻置统其民","The kuni no miyatsuko system takes shape"],
   [513,"继体朝整国造，赐姓直","Keitai reorganizes the kuni no miyatsuko"],
   [536,"屯仓置米，国造供调","Imperial granaries founded; provinces deliver tribute"],
   [587,"苏我氏灭物部氏，国造归附","Soga destroy Mononobe; provinces submit"],
   [645,"大化改新，国造改郡司","Taika Reform: kuni no miyatsuko become district officers"],
   [646,"诏定国郡里制","Edict sets the province-district-village system"],
   [682,"国造氏姓重定","Kabane of provincial houses redefined"]
  ],
  "大和朝廷":[
   [266,"壹与遣使西晋","Iyo sends envoys to Western Jin"],
   [369,"倭军渡海援百济","Wa troops cross to aid Paekche"],
   [391,"倭五王始遣使南朝","The Five Kings of Wa open missions to the Southern Court"],
   [478,"倭王武上表刘宋","Wa king Bu petitions Liu-Song"],
   [512,"任那经营","Wa administers Mimana"],
   [527,"磐井之乱","Iwai's revolt"],
   [552,"佛教传入","Buddhism introduced"],
   [562,"任那灭亡","Mimana lost"],
   [587,"苏我氏灭物部氏","Soga destroy Mononobe"],
   [593,"圣德太子摄政","Shotoku takes the regency"],
   [645,"大化改新","Taika Reform"],
   [672,"壬申之乱","Jinshin War"],
   [710,"平城京迁都","Capital moved to Heijo"],
   [784,"长冈京迁都","Capital moved to Nagaoka"]
  ],
  "吉備":[
   [266,"吉备国造统吉备之地","Kibi no kuni no miyatsuko rules the Kibi country"],
   [400,"吉备氏据冈山平野，营大型前方后圆坟","The Kibi clan holds the Okayama plain; great kofun raised"],
   [463,"吉备稚媛入后宫，氏势隆","Kibi no Wakahime enters the court; the clan rises"],
   [527,"磐井之乱，吉备按兵观望","Iwai's revolt; Kibi stays aloof"],
   [645,"大化改新，吉备国分割","Taika Reform: Kibi is divided"],
   [689,"吉备分为备前·备中·备后","Kibi split into Bizen, Bitchu and Bingo"]
  ],
  "出雲":[
   [266,"出云国造奉神宝于朝廷","Izumo no kuni no miyatsuko presents sacred treasures"],
   [400,"出云大社祭祀成型","The rites of Izumo Taisha take shape"],
   [659,"出云臣赐姓，国造世袭","The Izumo no Omi title is granted; the office becomes hereditary"],
   [671,"出云国司设置","A provincial governor is installed in Izumo"]
  ],
  "筑紫国造":[
   [266,"筑紫国造统西海诸地","Tsukushi no kuni no miyatsuko rules the western sea lands"],
   [369,"倭军自筑紫渡海援百济","Wa forces sail from Tsukushi to aid Paekche"],
   [527,"磐井据筑紫反，物部讨平","Iwai rebels in Tsukushi; Mononobe suppresses him"],
   [552,"佛教自百济传至筑紫","Buddhism reaches Tsukushi from Paekche"],
   [587,"筑紫豪族附苏我氏","The Tsukushi houses side with Soga"]
  ],
  "毛野":[
   [266,"毛野国造治上野·下野","Keno no kuni no miyatsuko rules Kozuke and Shimotsuke"],
   [400,"毛野氏垦关东，置屯仓","The Keno clan opens the Kanto; granaries built"],
   [534,"毛野分为上毛野·下毛野","Keno is divided into Kami- and Shimo-Keno"],
   [587,"毛野氏附苏我氏","The Keno clan joins Soga"]
  ],
  "隼人":[
   [266,"隼人散居大隅·萨摩，叛服无常","Hayato dwell in Osumi and Satsuma, by turns subject and rebel"],
   [400,"隼人献土贡，朝廷置国造","Hayato submit tribute; district chiefs appointed"],
   [682,"大隅隼人起兵，朝廷发兵讨之","Osumi Hayato rise; court troops sent"],
   [690,"隼人复朝贡","The Hayato resume tribute"],
   [700,"萨摩·大隅置国司，隼人编户","Provinces established; the Hayato enter the registers"]
  ],
  "蝦夷":[
   [266,"虾夷据东北，不入倭王化","The Emishi hold the northeast beyond Yamato's reach"],
   [658,"阿倍比罗夫讨虾夷，至渡岛","Abe no Hirafu campaigns against the Emishi as far as Watari-shima"],
   [709,"出羽栅置，朝廷北拓","Dewa stockade founded; the court pushes north"],
   [733,"出羽国设置","Dewa province established"],
   [780,"宝龟之乱，伊治呰麻吕起兵","Hoki War: Iji no Azamaro rises"],
   [789,"巢伏之战，朝廷军败","The court army is routed at Subuse"],
   [801,"坂上田村麻吕筑胆泽城","Sakanoue Tamuramaro builds Isawa Castle"],
   [802,"志波城置，虾夷服","Shiwa Castle founded; the Emishi submit"],
   [878,"元庆之乱，虾夷再叛","Gangyo War: the Emishi rise again"],
   [1051,"前九年之役，源赖义征安倍氏","Zenkunen War: Minamoto no Yoriyoshi campaigns in the north"],
   [1087,"后三年之役，清原氏灭","Gosannen War ends the Kiyohara"],
   [1457,"渡岛虾夷起兵，松前氏讨平","Emishi of Watari-shima rise; the Matsumae suppress them"]
  ],
  "琉球":[
   [1100,"按司割据，筑城相攻","Local aji fortify their castles and war on one another"],
   [1175,"舜天起于浦添，王统始立","Shunten rises at Urasoe, founding a royal line"],
   [1260,"英祖并诸按司","Eiso absorbs the lesser lords"],
   [1372,"中山王察度入贡明","Satto of Chuzan sends tribute to the Ming"],
   [1429,"尚巴志统一三山","Sho Hashi unites the three kingdoms"],
   [1477,"尚真王即位，集权首里","Sho Shin centralizes power at Shuri"],
   [1500,"尚真征八重山","Sho Shin subdues Yaeyama"],
   [1609,"岛津侵入，琉球属萨摩","The Shimazu invade; Ryukyu comes under Satsuma"],
   [1621,"萨摩检地，贡赋定额","A Satsuma survey fixes Ryukyu's tribute"],
   [1798,"尚温王建国学","Sho On founds the royal academy"],
   [1853,"美国佩里舰队寄港那霸","Perry's squadron calls at Naha"]
  ],
  "朝廷":[
   [1086,"白河上皇始行院政","Shirakawa begins cloistered rule"],
   [1123,"鸟羽即位，院政相承","Toba accedes; cloistered rule continues"],
   [1129,"白河崩，鸟羽院政","Shirakawa dies; Toba takes the cloister"],
   [1156,"保元之乱","Hogen War"],
   [1159,"平治之乱","Heiji War"],
   [1167,"平清盛任太政大臣","Kiyomori becomes chancellor"],
   [1179,"清盛幽闭后白河法皇","Kiyomori confines the cloistered emperor"]
  ],
  "鎌倉幕府":[
   [1185,"守护·地头设置","Constables and stewards appointed"],
   [1192,"赖朝任征夷大将军","Yoritomo is named shogun"],
   [1203,"北条义时执权","Hojo Yoshitoki takes the regency"],
   [1221,"承久之乱，朝廷败","Jokyu War: the court is defeated"],
   [1232,"御成败式目制定","The Joei code is promulgated"],
   [1247,"宝治合战，三浦氏灭","The Miura are destroyed at Hoji"],
   [1274,"文永之役，元军袭九州","First Mongol invasion"],
   [1281,"弘安之役，元军再败","Second Mongol invasion repelled"],
   [1293,"平禅门之乱","The Heizenmon disturbance"],
   [1324,"正中之变","The Shochu incident"],
   [1331,"元弘之变，后醍醐举兵","Genko incident: Go-Daigo rises"]
  ],
  "元":[
   [1274,"文永之役，忻都·洪茶丘东征","First expedition under Xindu and Hong Dagu"],
   [1281,"弘安之役，范文虎再征","Second expedition under Fan Wenhu"],
   [1283,"再议东征，江南民力疲","A third invasion is planned; the south is exhausted"],
   [1294,"忽必烈崩，东征罢","Kublai dies; the invasion is abandoned"]
  ],
  "北朝":[
   [1336,"尊氏入京，建武式目","Takauji enters Kyoto; the Kenmu code is issued"],
   [1338,"尊氏任征夷大将军","Takauji is named shogun"],
   [1349,"高师直专断幕政","Ko no Moronao dominates the shogunate"],
   [1367,"义诠殁，义满继","Yoshiakira dies; Yoshimitsu succeeds"],
   [1378,"义满移居花之御所","Yoshimitsu moves to the Hana no Goso"],
   [1392,"南北朝合一","The two courts reunite"],
   [1394,"义满让位义持","Yoshimitsu yields to Yoshimochi"]
  ],
  "南朝":[
   [1336,"后醍醐入吉野，南朝立","Go-Daigo withdraws to Yoshino; the Southern Court is founded"],
   [1339,"后醍醐崩御","Go-Daigo dies"],
   [1348,"四条畷之战，楠木正行战死","Kusunoki Masatsura falls at Shijo Nawate"],
   [1352,"正平一统，南朝入京","The Southern Court briefly occupies Kyoto"],
   [1368,"长庆天皇即位","Emperor Chokei is enthroned"],
   [1383,"后龟山即位","Go-Kameyama is enthroned"],
   [1392,"让神器，南北朝合一","The regalia are handed over; the courts reunite"]
  ],
  "明治政府":[
   [1868,"王政复古，五条誓文","The Restoration and the Charter Oath"],
   [1868,"戊辰战争，江户开城","Boshin War; Edo Castle surrendered"],
   [1869,"版籍奉还，府藩县三治","Domain registers returned; prefectures and domains"],
   [1870,"官制改革，废藩之议起","Administrative reform; abolition of the domains debated"]
  ],
  "大日本帝国":[
   [1889,"大日本帝国宪法颁布","The Meiji Constitution is promulgated"],
   [1890,"帝国议会开院","The Imperial Diet convenes"],
   [1894,"日清战争","The Sino-Japanese War"],
   [1902,"日英同盟","The Anglo-Japanese Alliance"],
   [1904,"日露战争","The Russo-Japanese War"],
   [1910,"日韩合并","Korea is annexed"]
  ]
});

  /* 图例有的政权写简体、有的写繁体（镰仓幕府／鎌倉幕府、虾夷／蝦夷），
     先在常用字上折成一体，再比对；个别同义写法另设别名。 */
  var FOLD = { "镰":"鎌", "仓":"倉", "虾":"蝦", "备":"備", "云":"雲", "东":"東", "丰":"豊",
               "岛":"島", "龙":"龍", "长":"長", "达":"達", "芦":"蘆", "见":"見", "织":"織", "马":"馬", "國":"国", "臺":"台" };
  var ALIAS = { "国造诸国":"諸国国造", "诸国国造":"諸国国造", "大和朝廷邪马台":"大和朝廷",
                "征东行省":"元" };
  function fold(s) {
    return String(s || "").replace(/[\u4e00-\u9fff]/g, function (ch) { return FOLD[ch] || ch; });
  }
  function norm(s) {
    var t = fold(String(s || "").replace(/[（(][^）)]*[）)]/g, "").replace(/氏$/, "").trim());
    return ALIAS[t] || t;
  }

  function lookup(pol) {
    if (!pol) return null;
    var cands = [pol.zh, pol.title, pol.en], i, k, z;
    for (i = 0; i < cands.length; i++) {
      k = cands[i];
      if (!k) continue;
      if (DATA[k]) return k;
      var n = norm(k);
      if (!n) continue;
      for (z in DATA) if (norm(z) === n) return z;
    }
    return null;
  }

  function pick(list, from, to) {
    if (typeof from !== "number" || typeof to !== "number") return list.slice(0, 6);
    var inr = [], rest = [], i;
    for (i = 0; i < list.length; i++) (list[i][0] >= from && list[i][0] <= to ? inr : rest).push(list[i]);
    /* 期内只有一条时补到两三条，免得卡片只剩孤零零一行 */
    if (inr.length < 2) {
      rest.sort(function (a, b) {
        var da = Math.min(Math.abs(a[0] - from), Math.abs(a[0] - to));
        var db = Math.min(Math.abs(b[0] - from), Math.abs(b[0] - to));
        return da - db;
      });
      while (inr.length < 3 && rest.length) inr.push(rest.shift());
    }
    return inr.sort(function (a, b) { return a[0] - b[0]; });
  }

  function wrap(A) {
    var orig = typeof A._polityEvents === "function" ? A._polityEvents.bind(A) : null;
    var fn = function (pol) {
      var key = lookup(pol);
      /* 快照政权在个别时序下传进来时还没有 zh/title，退回用当前打开的政权判 */
      if (!key && (!pol || !pol.zh)) key = lookup(this.activePolity);
      if (!key) {
        /* 未收录的政权仍用主包年表，但同样按「图中所见」起讫年份收一下，
           否则 1590—1602 的政权会列出 1570 年的事 */
        var arr = orig ? orig(pol) : [];
        if (pol && typeof pol.from === "number" && typeof pol.to === "number") {
          var f = arr.filter(function (e) { return e.year >= pol.from && e.year <= pol.to; });
          if (f.length >= 2) arr = f;
        }
        return arr;
      }
      return pick(DATA[key], pol.from, pol.to).map(function (e) {
        return { year: e[0], dynasty: null, milestone: null, coord: null, landmark: { zh: e[1], en: e[2] } };
      });
    };
    A._polityEvents = fn;
    A.__niPEEd = true;
    A.__niPEEdFn = fn;
  }

  function repaint(A) {
    if (A.activePolity && typeof A._renderChroniclePane === "function") {
      try { A._renderChroniclePane(A.dynasties[A.dynastyIdx]); } catch (e) {}
    }
  }

  /* 兜底自愈：政权档案已经打开、却画成了「零星提及」的空态，说明这次渲染没吃到本表，
     稍后再重画一次（每次挂载最多两次，避免来回循环）。 */
  function observe(A) {
    if (A.__niPEObs) return;
    var list = document.getElementById("milestone-list");
    if (!list || typeof MutationObserver !== "function") return;
    A.__niPEObs = true;
    var tick = 0;
    new MutationObserver(function () {
      if (list.querySelector(".polity-empty") && lookup(A.activePolity) && tick < 2) {
        tick++;
        setTimeout(function () { repaint(A); }, 140);
      }
    }).observe(list, { childList: true });
  }

  /* 立刻挂：不等 nihon_polity.js。若它稍后才挂上来（会把本模块包在里面，结果是
     「本表有数据就用本表、没有才由它补时代年表」——正是想要的叠加），
     这里发现最外层不是自己就再包一次，保持压在最外层。 */
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    var A = window.atlasApp;
    if (A && A.dynasties && typeof A._polityEvents === "function") {
      if (A._polityEvents !== A.__niPEEdFn) {
        wrap(A);
        repaint(A);
        observe(A);
      }
    }
    if (tries > 480) clearInterval(timer);
  }, 120);
})();
