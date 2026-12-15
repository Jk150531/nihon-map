/* 日本站 v167 · 英文界面地图图例的「当期说明」行（sn3）
   图例框顶部那行小字（.key-note）来自快照数据的 note 字段，主包直接拼
   `dashedBox + <span>${this.trTerm(t.note)}</span>`，走的是 trTerm。ptm1 只补了
   势力名，note 是整段中文，英文界面里每次都露出一段汉字。
   这里按整串全等补一张 33 条的 note 英译表（36 个快照去重后 33 条），仍然包在
   trTerm 上，只在英文界面生效，中/日文界面原样透传。
   装好后重画一次图例框，镜头不动；相机换年、缩放、切语言都会重画，重画即重新译。
   sn2 变更：切语言时除了补装，也重画一次图例框 —— 否则从英文切回日文，那行仍停在英文。
   sn3 变更：这行在英/日模式被 style.css 统一 display:none（怕中文长注混排）。既然 33 条
   已经全部有英文，英文界面就自己把那行放出来：注入一条只认 data-locale=en 的样式，
   给个 32vh 上限免得把图例撑出屏幕；切回中文/日文时把这条样式摘掉，仍走原来的隐藏。 */
(function () {
  'use strict';
  if (window.__NIHON_SNAP_NOTE_EN__) return;
  window.__NIHON_SNAP_NOTE_EN__ = true;

  var DICT = {
    '幕藩体制下的势力分色示意（藩领跨国、随移封变动，非精确认定） · CC BY-NC 4.0（CODH／人間文化研究機構）':
      'Colour coding of domains under the bakuhan system (lands crossed provincial lines and shifted with transfers; indicative only) · CC BY-NC 4.0 (CODH / National Institutes for the Humanities)',
    '大政奉还之际：天領与佐幕诸藩成势，薩摩・長州・土佐三国举倒幕，朝廷公议与奥羽列藩各择其主。':
      'At the Restoration of Imperial Rule: tenryo lands and shogunate-leaning domains held the field, Satsuma, Choshu and Tosa took up the loyalist cause, while the court council and the Ou domains each chose their side.',
    '弥生末至古坟中期，列岛未成一统。畿内大和势力抬头，吉備、出雲、筑紫、毛野诸国造并立，东国与北陆多为未服之地。':
      'From the close of Yayoi to the mid-Kofun age the archipelago was not yet one realm. The Yamato power rose in the Kinai while the kuni-no-miyatsuko of Kibi, Izumo, Tsukushi and Keno stood alongside it; the east and the Hokuriku mostly lay outside its reach.',
    '五世纪大和朝廷整顿氏姓，畿内与东海渐次归附；吉備、出雲、筑紫仍存地方势力，东北虾夷未入版图。':
      'In the fifth century the Yamato court reorganised clan titles, and the Kinai and Tokai came in one by one; Kibi, Izumo and Tsukushi kept local powers, and the Emishi of the northeast stayed outside the realm.',
    '推古天皇与厩戸皇子摄政，遣隋使通好，佛教东传；朝廷势力及于畿内与东海，出云、筑紫仍为地方势力所据。':
      'Empress Suiko ruled with Prince Shotoku as regent, envoys reached Sui China and Buddhism spread eastward; court power ran through the Kinai and Tokai, while Izumo and Tsukushi remained in local hands.',
    '壬申之乱后天武天皇集权，八色姓与律令雏形并立；畿外诸国置国司，东北仍以城柵羁縻。':
      'After the Jinshin War Emperor Tenmu gathered power, the eight-rank kabane standing beside the first codes of law; governors were posted to provinces beyond the Kinai and the northeast was held through frontier forts.',
    '大宝元年（701）律令厘定五畿七道六十八国，国界大体沿用至明治；虾夷地、琉球不在令制之内。':
      'In the first year of Taiho (701) the codes fixed five home provinces, seven circuits and sixty-eight provinces, borders that broadly held until Meiji; Ezo and Ryukyu lay outside the system.',
    '圣武天皇诏诸国建国分寺，天平文化鼎盛；东北设多贺城、出羽柵，虾夷地仍在化外。':
      'Emperor Shomu had provincial temples founded in every province and Tenpyo culture flourished; Taga Castle and the Dewa stockade guarded the north, while Ezo stayed beyond the frontier.',
    '桓武天皇迁都平安京，坂上田村麻吕征夷，胆沢城置镇；东北逐步纳入，虾夷退缩至北海道。':
      'Emperor Kanmu moved the capital to Heian-kyo and sent Sakanoue no Tamuramaro against the Emishi, garrisoning Isawa Castle; the northeast was drawn in step by step and the Emishi fell back to Hokkaido.',
    '醍醐天皇延喜年间整理律令，国司受领诸国；虾夷地依旧化外，琉球自为一域。':
      'Under Emperor Daigo the Engi years tidied the codes and provincial governors took their provinces in hand; Ezo stayed outside the realm and Ryukyu formed a world of its own.',
    '前九年、后三年之役后，奥州藤原氏据陆奥出羽，平泉为政；畿内院政与摄关并立。':
      'After the Former and Latter Three Years Wars the Oshu Fujiwara held Mutsu and Dewa from Hiraizumi, while cloistered rule and the Fujiwara regency stood side by side in the Kinai.',
    '治承四年、平家四十五国对源氏十四国；大和属藤原氏（兴福寺），近江・纪伊为寺社领，美浓・飞驒・佐渡仍国衙。':
      'In the fourth year of Jisho the Taira held forty-five provinces against fourteen for the Minamoto; Yamato belonged to the Fujiwara of Kofuku-ji, Omi and Kii were temple and shrine lands, and Mino, Hida and Sado stayed under provincial offices.',
    '承久三年后鸟羽上皇举兵失败，幕府置六波羅探题监视朝廷；全国守护地头制确立。':
      'In the third year of Jokyu Retired Emperor Go-Toba rose in arms and failed; the shogunate posted the Rokuhara deputies to watch the court, and the shugo and jito took hold across the country.',
    '文永十一年元军自高丽渡海，攻对马、壹岐后登陆博多湾；幕府动员西国御家人防战。':
      'In the eleventh year of Bun’ei the Yuan fleet crossed from Goryeo, struck Tsushima and Iki and landed in Hakata Bay; the shogunate called out its western retainers to meet it.',
    '元弘三年新田义贞攻陷镰仓，得宗北条氏灭亡；足利尊氏拥建武政权，全国武士自立。':
      'In the third year of Genko Nitta Yoshisada stormed Kamakura and the main Hojo line fell; Ashikaga Takauji backed the Kenmu government while warriors everywhere stood on their own.',
    '延元元年足利尊氏另立光明天皇于京都，后醍醐奔吉野，两朝并立；观应扰乱中幕府内讧。':
      'In the first year of Engen Ashikaga Takauji enthroned Emperor Komyo in Kyoto while Go-Daigo fled to Yoshino, leaving two courts; through the Kanno disturbance the shogunate quarrelled with itself.',
    '应永年间南北朝合一，足利义满掌权；守护大名领国化，管领细川、斯波、畠山三家轮执。':
      'In the Oei years the two courts were reunited and Ashikaga Yoshimitsu held power; shugo daimyo turned their provinces into domains, and the Hosokawa, Shiba and Hatakeyama took the kanrei post in turn.',
    '応仁乱后二十三势力并立：細川据畿内六国、大内并周防长门石见安芸、尼子并出雲伯耆因幡隠岐，一国之主与三国之霸同图。':
      'After the Onin War twenty-three powers stand together: the Hosokawa hold six Kinai provinces, the Ouchi add Suo, Nagato, Iwami and Aki, the Amago Izumo, Hoki, Inaba and Oki — single-province lords and three-province hegemons on one map.',
    '永禄三年、織田止尾張一国，今川领駿河遠江三河，武田并甲斐信濃，上杉越後佐渡越中，北条已关八州之半。':
      'In the third year of Eiroku Oda holds Owari alone, the Imagawa rule Suruga, Totomi and Mikawa, the Takeda Kai and Shinano, the Uesugi Echigo, Sado and Etchu, and the Hojo already half the eight Kanto provinces.',
    '天正元年、織田併合畿内五国与美濃近江伊勢越前丹波播磨甲斐共十九国，毛利十国，北条七国，大小之比一目可见。':
      'In the first year of Tensho Oda has merged five Kinai provinces with Mino, Omi, Ise, Echizen, Tanba, Harima and Kai — nineteen in all — against ten for the Mori and seven for the Hojo, so the balance of scale reads at a glance.',
    '天正十年信长于本能寺遇害，羽柴秀吉中国大返し；织田领为诸将瓜分，毛利、北条、上杉、岛津各守其境。':
      'In the tenth year of Tensho Nobunaga was killed at Honno-ji and Hashiba Hideyoshi raced back from the Chugoku; Oda lands were split among his generals while the Mori, Hojo, Uesugi and Shimazu held their own borders.',
    '天正十八年秀吉平定北条，关东入版；诸大名臣服，全国统一之形初具。':
      'In the eighteenth year of Tensho Hideyoshi brought down the Hojo and took the Kanto into the realm; the daimyo submitted and the shape of a unified country first appeared.',
    '庆长三年秀吉殁，五大老五奉行体制；朝鲜之役败退，德川家康移封关东。':
      'In the third year of Keicho Hideyoshi died, leaving the Council of Five Elders and the Five Commissioners; the Korean campaigns were given up and Tokugawa Ieyasu was moved to the Kanto.',
    '明治二年版籍奉还，旧藩主改任知藩事，府县与藩并存；北海道置开拓使，琉球仍为琉球国。图中色块以明治二十二年四十七县界示意，非当年实界。':
      'In the second year of Meiji the domains returned their registers, former lords became governors and prefectures stood beside domains; Hokkaido received a Colonisation Commission and Ryukyu was still a kingdom. Areas are drawn with the forty-seven prefectural borders of 1889, not the borders of that year.',
    '明治四年废藩置县，全国置三府七十二县，旧藩界尽废；明治五年琉球置藩。图中色块以明治二十二年四十七县界示意，非当年实界。':
      'In the fourth year of Meiji the domains were abolished for three fu and seventy-two prefectures, wiping out the old domain borders, and in the fifth year Ryukyu was made a domain. Areas are drawn with the forty-seven prefectural borders of 1889, not the borders of that year.',
    '明治二十二年大日本帝国宪法颁布，市町村制施行，四十七都道府县格局基本定型（北海道厅、冲绳县分列）。色块取现代都道府县界，明治期县界与之大同小异。':
      'In the twenty-second year of Meiji the Constitution of the Empire of Japan was proclaimed and the municipal system came into force, fixing the frame of forty-seven prefectures (the Hokkaido Agency and Okinawa listed apart). Areas follow modern prefectural borders, which differ little from those of the Meiji era.',
    '前770年周平王东迁洛邑，周室王畿缩小、共主地位开始动摇；秦襄公因护送有功始列为诸侯。郑、卫、鲁、宋等畿内与中原诸侯活跃，郑庄公一度挟天子以令诸侯。此期楚、吴、越尚局促于江汉与东南，晋、齐、秦仍是区域性邦国。':
      'In 770 BCE King Ping of Zhou moved east to Luoyi; the royal domain shrank and the Zhou claim to overlordship began to fail, while Duke Xiang of Qin was raised among the lords for escorting the king. Zheng, Wei, Lu and Song were busy within the royal domain and on the Central Plains, and Duke Zhuang of Zheng for a time held the Son of Heaven to command the lords. Chu, Wu and Yue were still hemmed in along the Han river and in the southeast, and Jin, Qi and Qin remained regional states.',
    '応仁元年细川胜元与山名宗全以将军继嗣之争开战，京都化为焦土。守护大名为备战乱纷纷归国领国化，幕府权威动摇，战国之世自此启幕。':
      'In the first year of Onin Hosokawa Katsumoto and Yamana Sozen went to war over the shogunal succession and Kyoto was burned over. Shugo daimyo went home to turn their provinces into domains, the authority of the shogunate shook, and the age of the warring states opened from there.',
    '明応二年细川政元废将军义材、改立义澄，幕府沦为管领傀儡，下克上成风。北条早云取伊豆，尼子经久崛起于出云，战国乱世全面展开。':
      'In the second year of Meio Hosokawa Masamoto deposed Shogun Yoshitane and set up Yoshizumi, leaving the shogunate a puppet of the kanrei and making gekokujo the order of the day. Hojo Soun took Izu, Amago Tsunehisa rose in Izumo, and the warring states spread across the land.',
    '永正・大永年间细川氏内讧，管领权威失坠；大内义兴入京拥立将军，尼子经久席卷山阴，北条氏纲并相模，武田信虎、今川氏亲各兴于东海。':
      'Through the Eisho and Daiei years the Hosokawa fell to quarrelling and the kanrei lost authority; Ouchi Yoshioki entered Kyoto with a shogun of his choosing, Amago Tsunehisa swept the San’in, Hojo Ujitsuna took Sagami, and Takeda Nobutora and Imagawa Ujichika each rose in the Tokai.',
    '天文十二年铁炮传入种子岛。三好长庆逐细川而据畿内，毛利元就并安艺，长尾景虎兴于越后，武田晴信略信浓，北条氏康扩于关东，下克上达于极点。':
      'In the twelfth year of Tenbun firearms reached Tanegashima. Miyoshi Nagayoshi drove out the Hosokawa and held the Kinai, Mori Motonari merged Aki, Nagao Kagetora rose in Echigo, Takeda Harunobu overran Shinano and Hojo Ujiyasu spread through the Kanto: gekokujo reached its height.',
    '永禄十一年织田信长拥足利义昭入京都，挟将军以号令天下。毛利灭尼子而据中国，武田并骏河，北条制关东，上杉守越后，群雄格局大成。':
      'In the eleventh year of Eiroku Oda Nobunaga brought Ashikaga Yoshiaki into Kyoto and gave orders to the realm through the shogun. The Mori destroyed the Amago and held the Chugoku, the Takeda took Suruga, the Hojo ruled the Kanto and the Uesugi held Echigo: the line-up of rivals was complete.',
    '天正三年织田德川联军以铁炮队破武田胜赖于长篠，武田势力大损。织田领畿内及东海，毛利据中国，上杉守越后，北条制关东，大友、岛津争于九州。':
      'In the third year of Tensho the Oda and Tokugawa, with their gunners, broke Takeda Katsuyori at Nagashino and badly weakened the Takeda. Oda held the Kinai and the Tokai, the Mori the Chugoku, the Uesugi Echigo and the Hojo the Kanto, while the Otomo and the Shimazu fought over Kyushu.'
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l.indexOf('en') === 0;
  }

  var STYLE_ID = 'ni-snap-note-css';
  function style() {
    var old = document.getElementById(STYLE_ID);
    if (!isEn()) { if (old) old.parentNode.removeChild(old); return; }
    if (old) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    var Q = String.fromCharCode(34);
    s.textContent = 'html[data-locale=' + Q + 'en' + Q + '] #map-key .key-note{display:flex !important;max-height:32vh;overflow:auto}';
    (document.head || document.documentElement).appendChild(s);
  }

  function wrap() {
    if (!isEn()) return false;
    var A = window.atlasApp;
    if (!A || typeof A.trTerm !== 'function') return false;
    if (A.__niSnapNoteWrapped) return true;
    var orig = A.trTerm;
    A.trTerm = function (t) {
      if (!isEn()) return orig.call(this, t);
      if (Object.prototype.hasOwnProperty.call(DICT, t)) return DICT[t];
      return orig.call(this, t);
    };
    A.__niSnapNoteWrapped = 1;
    /* 图例框已经画好，重画一次把当期说明换成英文，镜头不动 */
    try {
      if (typeof A._renderLegendBox === 'function' && A.lastRenderedSnap) A._renderLegendBox(A.lastRenderedSnap);
    } catch (e) {}
    return true;
  }

  if (!wrap()) {
    var t0 = 0;
    var iv = setInterval(function () {
      if (wrap() || ++t0 > 200) clearInterval(iv);
    }, 150);
  }
  style();
  /* 切语言时补装或还原：装好后重画一次图例框，日文/中文界面立刻回到原文 */
  function refresh() {
    wrap();
    style();
    var A = window.atlasApp;
    if (!A || typeof A._renderLegendBox !== 'function' || !A.lastRenderedSnap) return;
    try { A._renderLegendBox(A.lastRenderedSnap); } catch (e) {}
  }
  try {
    new MutationObserver(refresh)
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
})();
