/* 英文界面 · 全书面板的当期说明（pln1）
   右侧「Full」面板与图例下方那块 .pl-note，正文取自快照数据的 note 字段，主包没有英文分支，
   英文界面里始终是中文（每期一段，29 个快照共 32 段不同文案）。
   这里按「原文全等」认领译文：文本对不上就不动，数据日后改动最多退回中文，不会错配到别的期。
   只改 .pl-note 里那段正文，抬头（.pl-head）与阶段条（.pl-bar）由别的补丁负责。 */
(function () {
  'use strict';
  if (window.__NI_PL_NOTE_EN__) return;
  window.__NI_PL_NOTE_EN__ = 1;

  var EN = {
    '推古天皇与厩戸皇子摄政，遣隋使通好，佛教东传；朝廷势力及于畿内与东海，出云、筑紫仍为地方势力所据。':
      'Empress Suiko and Prince Shotoku rule as regents; missions to Sui open the way and Buddhism spreads east. Court power reaches the Kinai and the Tokai, while Izumo and Tsukushi stay in the hands of local chiefs.',
    '壬申之乱后天武天皇集权，八色姓与律令雏形并立；畿外诸国置国司，东北仍以城柵羁縻。':
      'After the Jinshin War Emperor Tenmu centralizes power; the eight-rank kabane and the first codes stand side by side. Provinces beyond the Kinai receive governors, and the northeast is still held through frontier stockades.',
    '大宝元年（701）律令厘定五畿七道六十八国，国界大体沿用至明治；虾夷地、琉球不在令制之内。':
      'In 701 the Taiho Code fixes five home provinces, seven circuits and sixty-eight provinces, borders that hold broadly until Meiji; Ezo land and Ryukyu lie outside the provincial system.',
    '天正三年织田德川联军以铁炮队破武田胜赖于长篠，武田势力大损。织田领畿内及东海，毛利据中国，上杉守越后，北条制关东，大友、岛津争于九州。':
      'In 1575 the Oda and Tokugawa matchlock volleys break Takeda Katsuyori at Nagashino and Takeda power is crippled. Oda holds the Kinai and the Tokai, Mori the Chugoku, Uesugi Echigo, Hojo the Kanto; Otomo and Shimazu contend in Kyushu.',
    '天正十年信长于本能寺遇害，羽柴秀吉中国大返し；织田领为诸将瓜分，毛利、北条、上杉、岛津各守其境。':
      'In 1582 Nobunaga is killed at Honno-ji and Hashiba Hideyoshi races back from the Chugoku. The Oda domain is split among the generals, while Mori, Hojo, Uesugi and Shimazu keep their own borders.',
    '天正十八年秀吉平定北条，关东入版；诸大名臣服，全国统一之形初具。':
      'In 1590 Hideyoshi subdues the Hojo and the Kanto passes to him; the daimyo submit and the outline of a unified realm takes shape.',
    '庆长三年秀吉殁，五大老五奉行体制；朝鲜之役败退，德川家康移封关东。':
      'In 1598 Hideyoshi dies, leaving the Council of Five Elders and the Five Commissioners; the Korean campaigns are withdrawn and Tokugawa Ieyasu is transferred to the Kanto.',
    '前九年、后三年之役后，奥州藤原氏据陆奥出羽，平泉为政；畿内院政与摄关并立。':
      'After the Earlier and Later Three Years Wars the Oshu Fujiwara hold Mutsu and Dewa from Hiraizumi; in the Kinai cloistered rule and sekkan government stand side by side.',
    '治承四年、平家四十五国对源氏十四国；大和属藤原氏（兴福寺），近江・纪伊为寺社领，美浓・飞驒・佐渡仍国衙。':
      'In 1180 the Taira hold forty-five provinces against fourteen for the Minamoto; Yamato belongs to the Fujiwara of Kofuku-ji, Omi and Kii are temple and shrine lands, and Mino, Hida and Sado remain under provincial offices.',
    '醍醐天皇延喜年间整理律令，国司受领诸国；虾夷地依旧化外，琉球自为一域。':
      'Under Emperor Daigo the Engi codes are tidied and provincial governors take charge of their provinces; Ezo land stays outside the order and Ryukyu remains a realm of its own.',
    '承久三年后鸟羽上皇举兵失败，幕府置六波羅探题监视朝廷；全国守护地头制确立。':
      'In 1221 retired emperor Gotoba raises arms and fails; the shogunate posts Rokuhara deputies to watch the court, and the shugo and jito take hold across the realm.',
    '文永十一年元军自高丽渡海，攻对马、壹岐后登陆博多湾；幕府动员西国御家人防战。':
      'In 1274 the Yuan fleet crosses from Goryeo, strikes Tsushima and Iki and lands in Hakata Bay; the shogunate calls out its western vassals for the defense.',
    '元弘三年新田义贞攻陷镰仓，得宗北条氏灭亡；足利尊氏拥建武政权，全国武士自立。':
      'In 1333 Nitta Yoshisada storms Kamakura and the main Hojo line falls; Ashikaga Takauji backs the Kenmu government while warriors elsewhere stand on their own.',
    '明治二年版籍奉还，旧藩主改任知藩事，府县与藩并存；北海道置开拓使，琉球仍为琉球国。图中色块以明治二十二年四十七县界示意，非当年实界。':
      'In 1869 the domains return their registers; former lords become governors and prefectures stand beside domains; Hokkaido gets a colonization office and Ryukyu remains the Ryukyu Kingdom. Colors follow the forty-seven prefectures of 1889, not the borders of that year.',
    '明治四年废藩置县，全国置三府七十二县，旧藩界尽废；明治五年琉球置藩。图中色块以明治二十二年四十七县界示意，非当年实界。':
      'In 1871 the domains are abolished and three urban prefectures with seventy-two prefectures are set up, ending the old domain borders; in 1872 Ryukyu becomes a domain. Colors follow the forty-seven prefectures of 1889, not the borders of that year.',
    '明治二十二年大日本帝国宪法颁布，市町村制施行，四十七都道府县格局基本定型（北海道厅、冲绳县分列）。色块取现代都道府县界，明治期县界与之大同小异。':
      'In 1889 the Meiji Constitution is promulgated and the municipal system takes effect; the forty-seven prefectures take their present shape, with the Hokkaido Agency and Okinawa listed apart. Colors use modern prefectural borders, which differ little from those of Meiji.',
    '应永年间南北朝合一，足利义满掌权；守护大名领国化，管领细川、斯波、畠山三家轮执。':
      'Under Oei the two courts reunite and Ashikaga Yoshimitsu holds power; shugo daimyo turn their provinces into domains, and the Hosokawa, Shiba and Hatakeyama take turns as kanrei.',
    '延元元年足利尊氏另立光明天皇于京都，后醍醐奔吉野，两朝并立；观应扰乱中幕府内讧。':
      'In 1336 Ashikaga Takauji enthrones Emperor Komyo in Kyoto and Go-Daigo flees to Yoshino; two courts face each other while the Kanno disturbance splits the shogunate.',
    '圣武天皇诏诸国建国分寺，天平文化鼎盛；东北设多贺城、出羽柵，虾夷地仍在化外。':
      'Emperor Shomu orders provincial temples in every province and Tenpyo culture flourishes; in the northeast Taga Castle and the Dewa stockade are built, with Ezo land still outside the order.',
    '桓武天皇迁都平安京，坂上田村麻吕征夷，胆沢城置镇；东北逐步纳入，虾夷退缩至北海道。':
      'Emperor Kanmu moves the capital to Heian-kyo, Sakanoue Tamuramaro campaigns against the Emishi and Isawa Castle is garrisoned; the northeast is drawn in step by step and the Emishi fall back to Hokkaido.',
    '幕藩体制下的势力分色示意（藩领跨国、随移封变动，非精确认定） · CC BY-NC 4.0（CODH／人間文化研究機構）':
      'Colors show the balance of power under the shogunate and domain system (domains straddle provinces and shift with transfers; not an exact survey) · CC BY-NC 4.0 (CODH / National Institutes for the Humanities)',
    '大政奉还之际：天領与佐幕诸藩成势，薩摩・長州・土佐三国举倒幕，朝廷公议与奥羽列藩各择其主。':
      'At the restoration of imperial rule: shogunal lands and the pro-shogunate domains hold their ground, Satsuma, Choshu and Tosa raise the standard against the shogunate, and the court council and the Ou domains each choose a side.',
    '応仁元年细川胜元与山名宗全以将军继嗣之争开战，京都化为焦土。守护大名为备战乱纷纷归国领国化，幕府权威动摇，战国之世自此启幕。':
      'In 1467 Hosokawa Katsumoto and Yamana Sozen go to war over the succession and Kyoto is burned to the ground. Shugo daimyo hurry home to secure their provinces, shogunal authority falters, and the age of war opens.',
    '明応二年细川政元废将军义材、改立义澄，幕府沦为管领傀儡，下克上成风。北条早云取伊豆，尼子经久崛起于出云，战国乱世全面展开。':
      'In 1493 Hosokawa Masamoto deposes shogun Yoshitane and sets up Yoshizumi; the shogunate becomes a puppet of the kanrei and lower lords rise against higher ones. Hojo Soun takes Izu, Amago Tsunehisa rises in Izumo, and the wars spread across the land.',
    '応仁乱后二十三势力并立：細川据畿内六国、大内并周防长门石见安芸、尼子并出雲伯耆因幡隠岐，一国之主与三国之霸同图。':
      'After the Onin War twenty-three powers stand side by side: Hosokawa holds six Kinai provinces, Ouchi Suo, Nagato, Iwami and Aki, Amago Izumo, Hoki, Inaba and Oki; lords of a single province and masters of three share one map.',
    '永正・大永年间细川氏内讧，管领权威失坠；大内义兴入京拥立将军，尼子经久席卷山阴，北条氏纲并相模，武田信虎、今川氏亲各兴于东海。':
      'Through the Eisho and Daiei years the Hosokawa quarrel among themselves and the kanrei loses authority; Ouchi Yoshioki enters Kyoto to back the shogun, Amago Tsunehisa sweeps the Sanin, Hojo Ujitsuna takes Sagami, and Takeda Nobutora and Imagawa Ujichika rise in the Tokai.',
    '天文十二年铁炮传入种子岛。三好长庆逐细川而据畿内，毛利元就并安艺，长尾景虎兴于越后，武田晴信略信浓，北条氏康扩于关东，下克上达于极点。':
      'In 1543 firearms reach Tanegashima. Miyoshi Nagayoshi drives out the Hosokawa and holds the Kinai, Mori Motonari takes Aki, Nagao Kagetora rises in Echigo, Takeda Harunobu overruns Shinano, Hojo Ujiyasu expands in the Kanto, and lower lords overturn higher ones at every level.',
    '永禄三年、織田止尾張一国，今川领駿河遠江三河，武田并甲斐信濃，上杉越後佐渡越中，北条已关八州之半。':
      'In 1560 Oda holds Owari alone; Imagawa holds Suruga, Totomi and Mikawa, Takeda Kai and Shinano, Uesugi Echigo, Sado and Etchu, and the Hojo half of the eight Kanto provinces.',
    '永禄十一年织田信长拥足利义昭入京都，挟将军以号令天下。毛利灭尼子而据中国，武田并骏河，北条制关东，上杉守越后，群雄格局大成。':
      'In 1568 Oda Nobunaga brings Ashikaga Yoshiaki into Kyoto and speaks for the realm through the shogun. Mori destroys the Amago and holds the Chugoku, Takeda takes Suruga, Hojo rules the Kanto, Uesugi keeps Echigo; the line-up of the rivals is complete.',
    '天正元年、織田併合畿内五国与美濃近江伊勢越前丹波播磨甲斐共十九国，毛利十国，北条七国，大小之比一目可见。':
      'In 1573 Oda adds five Kinai provinces to Mino, Omi, Ise, Echizen, Tanba, Harima and Kai, nineteen in all, against ten for Mori and seven for Hojo; the difference in scale is plain at a glance.',
    '弥生末至古坟中期，列岛未成一统。畿内大和势力抬头，吉備、出雲、筑紫、毛野诸国造并立，东国与北陆多为未服之地。':
      'From the late Yayoi into the middle Kofun period the islands are not yet one realm. Yamato rises in the Kinai while the kuni no miyatsuko of Kibi, Izumo, Tsukushi and Keno stand alongside; much of the east and the Hokuriku remains unsubdued.',
    '五世纪大和朝廷整顿氏姓，畿内与东海渐次归附；吉備、出雲、筑紫仍存地方势力，东北虾夷未入版图。':
      'In the fifth century the Yamato court orders the clan titles and the Kinai and the Tokai come in one by one; Kibi, Izumo and Tsukushi keep their local powers, and the Emishi of the northeast stay outside the realm.'
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l.indexOf('en') === 0;
  }

  function hasCJK(s) {
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if ((c >= 0x4e00 && c <= 0x9fff) || (c >= 0x3040 && c <= 0x30ff)) return true;
    }
    return false;
  }

  /* 去首尾空白与全角空格：不用正则，省得推送时反斜杠被转义坏 */
  function trimN(s) {
    var a = 0, b = s.length;
    while (a < b) {
      var ca = s.charCodeAt(a);
      if (ca === 32 || ca === 9 || ca === 10 || ca === 13 || ca === 12288) a++; else break;
    }
    while (b > a) {
      var cb = s.charCodeAt(b - 1);
      if (cb === 32 || cb === 9 || cb === 10 || cb === 13 || cb === 12288) b--; else break;
    }
    return s.slice(a, b);
  }

  var TRIES = 0;

  function tick() {
    if (!isEn()) return 0;
    var fixed = 0;
    var list = document.querySelectorAll('.pl-note');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      var cur = trimN(el.textContent || '');
      if (!cur || !hasCJK(cur)) continue;
      var en = EN[cur];
      if (!en) continue;
      if (el.getAttribute('data-ni-pl') === '1' && el.textContent === en) continue;
      el.setAttribute('data-ni-pl', '1');
      el.textContent = en;
      fixed++;
    }
    return fixed;
  }

  function boot() {
    tick();
    var host = document.getElementById('phase-lower') || document.body;
    if (host && !host.__niPlObs) {
      host.__niPlObs = new MutationObserver(function () { tick(); });
      host.__niPlObs.observe(host, { childList: true, subtree: true, characterData: true });
    }
    if (!window.__niPlLocaleObs) {
      window.__niPlLocaleObs = new MutationObserver(function () { tick(); });
      window.__niPlLocaleObs.observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-locale', 'lang']
      });
    }
  }

  var iv = setInterval(function () {
    TRIES++;
    boot();
    if (TRIES > 40) clearInterval(iv);
  }, 500);

  setTimeout(tick, 1200);
  setTimeout(tick, 3000);
  setTimeout(tick, 7000);
})();
