/* 日本站 · 英文界面「史事播报」卡（v146 / es1）
   跳年或点史志条目时地图左上浮出的那张编年小卡由 nihon_event_theater.js 渲染，
   标题取 milestone.headline、正文取 note、地名取 site，三处都没有英文分支，
   英文界面下整张卡是中文。这里按标题对位替换正文与地名，标题交给已上线的
   nihon_milestone_en.js 的 headlineEn（缺了就主动补拉一次）。
   只在 data-locale 为 en 时动手，中/日文界面完全不受影响。 */
(function () {
  'use strict';
  if (window.__NIHON_EV_EN__) return;
  window.__NIHON_EV_EN__ = true;

  var NOTE = {
    '壹与遣使西晋': 'Queen Iyo sends envoys to the Western Jin, as the Book of Jin records. After Himiko the throne passed to a kinswoman, and the link with the mainland held.',
    '倭军渡海援百济': 'The Nihon Shoki calls it Empress Jingu subjugating Silla. In fact fourth-century Wa power entered southern Korea, allied with Paekche and at odds with Silla.',
    '倭五王遣使南朝': 'Through the fifth century the Wa kings San, Chin, Sai, Ko and Bu sent missions to the Liu Song court, seeking the title Grand General of the East. Wa first enters Chinese dynastic annals here.',
    '倭王武上表刘宋': 'The last of the five Wa kings, Bu, memorialised the Liu Song claiming command over Wa, Paekche, Silla, Mimana, Kara and the Korean houses, and asking for titles.',
    '任那经营': 'Wa power pushed into Mimana in southern Korea, contending with Paekche and Silla. For the Kinai clans the overseas foothold was a source of power.',
    '磐井之乱': 'Iwai, the ruler of Tsukushi, held northern Kyushu against the court. Emperor Keitai sent Mononobe no Arakabi to put him down, and Yamato control of Kyushu tightened.',
    '佛教传入': 'The king of Paekche sent images and sutras to the Yamato court. Buddhism came east, and the Soga and Mononobe clans fought over whether to receive it.',
    '任那灭亡': 'Silla swallowed Mimana and Wa lost its foothold in southern Korea. Attention fell back on the islands, and the overseas profits of the Kinai clans dried up.',
    '苏我马子崇佛': 'Soga no Umako built Asuka-dera and installed the Paekche monk Eso. Buddhism took root in the Kinai while the Mononobe defended the native gods.',
    '苏我氏灭物部氏': 'Soga no Umako destroyed Mononobe no Moriya. Buddhism gained a patron, and the clan order of the Yamato court was reshuffled.',
    '圣德太子摄政': 'Prince Umayado, later Shotoku, took the regency: twelve cap-ranks, the Seventeen-Article Constitution, the embassy of Ono no Imoko, and a state built on Buddhism and law.',
    '小野妹子遣隋': 'Ono no Imoko carried a letter to Sui opening, the Son of Heaven where the sun rises greets the Son of Heaven where it sets. Emperor Yang was displeased but sent Pei Shiqing back.',
    '大化改新': 'Naka no Oe and Nakatomi no Kamatari killed Soga no Iruka, declared the Taika era, ended private be holdings and made land and people public, with provincial governors. A law state began.',
    '班田收授施行': 'Under the Omi code and the Gengo register, the country ran the allotment of fields with grain, labour and cloth taxes. The land and tax system of the law state took shape.',
    '白村江之战': 'Wa forces aiding Paekche were crushed by Tang and Silla at Baekgang. Japan withdrew from Korea, turned to defending the islands, and moved its defence west to Dazaifu.',
    '近江令编纂': 'Emperor Tenji ordered the twenty-two articles of the Omi code, the model for the later Taiho code. Japan had a written body of law.',
    '壬申之乱': 'Prince Oama rose at Yoshino and broke Prince Otomo in Omi, then took the throne as Tenmu. Imperial power concentrated, with new kabane ranks and law compilation.',
    '迁都藤原京': 'Empress Jito moved the capital to Fujiwara-kyo, the first grid-planned capital, its streets and palace laid out after Chang-an.',
    '庚午年籍造籍': 'A nationwide register recorded households and fields as the basis of land allotment, corvee and conscription. It was used for over a century.',
    '大宝律令': 'Prince Osakabe and Fujiwara no Fuhito compiled the Taiho code, fixing five home provinces, seven circuits and sixty-eight provinces. The provincial borders held until Meiji.',
    '迁都平城京': 'Empress Genmei moved the capital to Heijo-kyo, laid out like Chang-an with east and west halves. The law state matured, and the Nara age opened.',
    '多治比县守遣唐': 'The eighth embassy to Tang sailed. Kibi no Makibi and Abe no Nakamaro went along, studied nineteen years, and came back with books and instruments.',
    '多贺城筑城': 'The inspector Ono no Azumahito built Taga Castle and set the Mutsu garrison. The north was taken fort by fort.',
    '长屋王之变': 'After Fujiwara no Fuhito died, Prince Nagaya was accused of sorcery and killed with his wife and four sons. The four Fujiwara branches took power.',
    '国分寺建立': 'Emperor Shomu ordered provincial temples and nunneries to guard the realm by the dharma. A network of temples spread across the islands.',
    '垦田永年私财法': 'Land reclaimed from waste was made private forever. Estates began, temples and nobles expanded fast, and public landholding started to crack.',
    '东大寺大佛开眼': 'The great Vairocana Buddha of Todai-ji was consecrated. Tempyo culture peaked, with the Shosoin treasures and lively traffic with Tang.',
    '藤原仲麻吕之乱': 'Emi no Oshikatsu, formerly Nakamaro, raised troops against Dokyo, fled to Omi and was killed. Dokyo then held the court alone.',
    '道镜事件': 'Empress Koken died. Dokyo tried to take the throne on a Hachiman oracle and was stopped by Wake no Kiyomaro, then exiled to Yakushi-ji in Shimotsuke.',
    '桓武即位 · 迁长冈': 'Emperor Kanmu took the throne and, to escape the Nara temples and old nobility, resolved to move the capital to Nagaoka. The Nara age ended.',
    '坂上田村麻吕征夷': 'The post of shogun was created. Sakaue no Tamuramaro built Isawa Castle, and the Emishi of the north came gradually under court rule.',
    '迁都平安京': 'Kanmu moved the capital to Heian-kyo and Nara became the southern capital. The layout lasted a thousand years; the Heian age opened and the law state loosened into estates and provincial governors.',
    '承和之变': 'After the retired emperor Saga died, Fujiwara no Yoshifusa pushed out Prince Tsunesada and set up Prince Michiyasu as Emperor Ninmyo. The Fujiwara in-laws took their place.',
    '摄关政治确立': 'Yoshifusa ruled as regent by marriage tie and his son Mototsune as chancellor. Regency government took shape, the Fujiwara marriage net the hinge of power.',
    '应天门之变': 'Fire struck the Otemon gate of the capital. Yoshifusa used it to ruin Tomo no Yoshio, and the chancellorship passed down the northern Fujiwara.',
    '废止遣唐使': 'Sugawara no Michizane urged an end to the embassies as Tang fell apart. A native culture flowered, with kana letters and waka.',
    '天庆之乱': 'Taira no Masakado claimed the title New Emperor in the Kanto while Fujiwara no Sumitomo held the Inland Sea. Both were put down the next year, and the eastern warriors rose.',
    '藤原道长摄政': 'Michinaga served three reigns as regent by marriage tie. His verse, this world is mine, like the full moon, marks the height of his power.',
    '前九年之役': 'Minamoto no Yoriyoshi was sent against the Abe of Mutsu and took nine years to win. His son Yoshiie fought the Later Three Years War, and the northern clans submitted.',
    '院政开始': 'Retired Emperor Shirakawa gave up the throne but kept power. Cloister government stood beside the regency; estates and the northern guards became the new base of power.',
    '保元之乱': 'Retired Emperor Sutoku and Emperor Go-Shirakawa fought over the throne. Taira no Kiyomori and Minamoto no Yoshitomo backed Go-Shirakawa, and warriors first decided a court quarrel.',
    '平治之乱': 'Minamoto no Yoshitomo and Taira no Kiyomori turned on each other. Yoshitomo died beaten, the Taira held the court, and the orphan Yoritomo was exiled to Izu.',
    '源平争乱': 'Prince Mochihito raised arms and the Minamoto branches rose with him. The Taira held the west, the Minamoto the east, with Fujigawa and Ichinotani following.',
    '坛之浦之战': 'Minamoto no Yoshitsune broke the Taira fleet. Emperor Antoku drowned, the Taira fell, and Yoritomo laid the base of warrior government at Kamakura.',
    '守护地头设置': 'After destroying the Taira, Yoritomo had constables and stewards appointed. Warrior tenure of land was settled nationwide and shogunate power became an institution.',
    '征夷大将军': 'Yoritomo was appointed shogun. The Kamakura bakufu was formally founded, court and shogunate standing side by side.',
    '十三人合议制': 'After Yoritomo died, the Hojo and leading vassals ruled through a council of thirteen. The shogun gave way to collective decision.',
    '北条义时就执权': 'After the Hiki affair, Hojo Yoshitoki took the office of regent and held the shogunate. The administrative and samurai offices turned professional.',
    '承久之乱': 'Retired Emperor Go-Toba rose against Kamakura and failed. The shogunate set aside and enthroned emperors and posted deputies at Rokuhara to watch the court.',
    '贞永式目': 'Hojo Yasutoki issued the fifty-one articles of the Goseibai code, grounded in reason, the basic law of warrior society.',
    '引付众设置': 'Yasutoki set up the inquiry board to hear suits. Shogunate justice became an institution with fixed procedure for land disputes.',
    '文永之役': 'Yuan forces crossed from Korea against Tsushima and Iki and landed in Hakata Bay, then withdrew before storm and resistance. The shogunate posted coastal guards.',
    '弘安之役': 'Yuan sent a greater host again and it was wrecked by typhoon off Hakata Bay. Japan escaped invasion, and a sacred-land mood rose with the fiscal strain on vassals.',
    '正中之变': 'Emperor Go-Daigo came into open conflict with the shogunate. A plot against it leaked, Hino no Suketomo and others were arrested, and the emperor gave way.',
    '元弘之变': 'Go-Daigo rose again. Kasagiyama fell, the emperor was deposed and exiled to Oki, and Kusunoki Masashige took up arms at Akasaka Castle.',
    '镰仓陷落': 'Nitta Yoshisada stormed into Kamakura from Inamuragasaki. Hojo Takatoki killed himself, the main line fell, and the Kenmu restoration began.',
    '南北朝分立': 'Ashikaga Takauji entered Kyoto and set up Emperor Komyo. Go-Daigo fled to Yoshino and opened the Southern Court; the two courts faced each other for nearly sixty years.',
    '建武式目': 'Ashikaga Takauji issued the seventeen articles of the Kenmu code: no luxury, careful justice, a settled people.',
    '后醍醐崩御': 'Emperor Go-Daigo died at Yoshino. Kitabatake Chikafusa wrote the Chronicle of the Direct Descent of Gods and Sovereigns, and the south claimed legitimacy.',
    '管领制成立': 'Takauji set up the office of kanrei over the administration, held in turn by the Hosokawa, Shiba and Hatakeyama. Power passed to the provincial lords.',
    '观应扰乱': 'Ashikaga Tadayoshi and Ko no Moronao fell out and the shogunate turned on itself. Tadayoshi went over to the south, the courts rose and fell, and the Kinai was in chaos.',
    '应安半济令': 'The shogunate took half the dues of temple and noble estates as war funds. The estate order broke down further.',
    '南北朝合一': 'Ashikaga Yoshimitsu pressed Emperor Go-Kameyama of the south to abdicate. The courts rejoined and Muromachi authority reached its height.',
    '应永之乱': 'Yoshimitsu destroyed Ouchi Yoshihiro at Sakai and the western lords submitted. He took the Ming title King of Japan, and tally trade began.',
    '日明勘合贸易': 'Yoshimitsu was enfeoffed by Ming as King of Japan and tally trade opened. Copper coins and Chinese and Ming goods came in, and Kitayama culture flourished.',
    '永享之乱': 'Ashikaga Mochiuji fell out with the Kanto deputy Uesugi Norizane, lost and killed himself. The Kamakura line ended and the Kanto passed to the Uesugi.',
    '嘉吉之乱': 'Akamatsu Mitsusuke killed shogun Ashikaga Yoshinori in Kyoto. Shogunate authority plunged and the provincial lords broke apart beyond recall.',
    '应仁之乱': 'Hosokawa Katsumoto and Yamana Sozen went to war over the succession. Kyoto burned, lords turned their provinces into domains, and the Sengoku age opened.',
    '明应政变': 'Hosokawa Masamoto deposed shogun Yoshiki and set up Yoshizumi. The shogunate became a puppet of its deputies and the wars spread.',
    '北条早云入伊豆': 'Ise Moritoki, later Soun, took Izu. The later Hojo held Odawara and over five generations reached the eight provinces of the Kanto.',
    '毛利元就继家督': 'Mori Motonari succeeded in Aki. From Miyajima and Yoshida-Koriyama he swallowed Aki and Suo step by step.',
    '铁炮传入': 'Portuguese castaways reached Tanegashima with matchlock guns. Firearms and gunners changed tactics, and castles moved from earth ramparts to stone walls.',
    '武田晴信信浓攻略': 'Takeda Harunobu, later Shingen, broke the Shinano deputy. The northern clans drifted away, and Kawanakajima became the ground of decision against the Uesugi.',
    '沙勿略、鹿児島に至る': 'Francis Xavier and his companions reached Kagoshima from Malacca and stayed about a year with Shimazu Takahisa permission. Catholicism entered Japan, with southern trade, guns and printing behind it.',
    '第一次川中岛之战': 'Uesugi Kenshin and Takeda Shingen faced each other five times at Kawanakajima, formations and the crane-wing tactic matched again and again, and northern Shinano stayed deadlocked.',
    '严岛之战': 'Mori Motonari destroyed Sue Harukata at Miyajima. The Mori of Aki rose to mastery of the west.',
    '桶狭间之战': 'Oda Nobunaga struck with few against many and killed Imagawa Yoshimoto at Okehazama. The Tokaido shifted and the Oda rose.',
    '清洲同盟': 'Nobunaga and Tokugawa Ieyasu allied at Kiyosu in Owari. The Tokaido was rearranged and Nobunaga was free to move west.',
    '信长入京': 'Nobunaga brought Ashikaga Yoshiaki into Kyoto and ruled the provinces through the shogun. Rule of the realm by force began.',
    '姉川の戦い': 'The Oda and Tokugawa beat the Azai and Asakura on the Anegawa in Omi. Azai Nagamasa fell back on Odani, the northern Omi line held, and the Tokaido was left to Tokugawa.',
    '石山合战开启': 'Nobunaga attacked Hongan-ji Kennyo. The Ikko leagues and the Oda army fought for ten years, a general trial between religious power and a uniting state.',
    '三方原之战': 'Takeda Shingen marched west and broke Tokugawa Ieyasu at Mikatagahara, nearly wiping him out. Shingen died the next year and the march stopped.',
    '足利义昭追放': 'Nobunaga drove Ashikaga Yoshiaki out of Kyoto. The Muromachi shogunate ended and the Azuchi-Momoyama age opened.',
    '長島一向一揆の平定': 'Nobunaga attacked Gansho-ji at Nagashima in Ise by land and water. The Ikko defenders held for months, the castle fell, and tens of thousands died. Resistance in the Kinai was broken.',
    '长篠之战': 'The Oda and Tokugawa gunners broke the Takeda horse at Nagashino. Warfare turned to massed fire, and castles and armies were reorganised.',
    '安土城筑城': 'Nobunaga built a five-storey keep at Azuchi in Omi, stone walls and tiled roofs setting the early modern castle style, the emblem of rule by force.',
    '本能寺之变': 'Akechi Mitsuhide killed Nobunaga at Honno-ji. Hashiba Hideyoshi hurried back from the west, broke Mitsuhide at Yamazaki and took up the Oda hegemony.',
    '贱岳之战': 'Hideyoshi broke Shibata Katsuie and the old Oda captains came over. The Kinai was united and Osaka Castle built.',
    '小牧长久手之战': 'Hashiba Hideyoshi and Tokugawa Ieyasu faced off. Hideyoshi lost at Nagakute but won Ieyasu submission by negotiation.',
    '秀吉就任关白': 'Hideyoshi took the office of chancellor and the surname Toyotomi. Court and warriors merged and the Toyotomi regime gained legitimacy.',
    '伴天连追放令': 'Hideyoshi banned missionary preaching and took Nagasaki under direct rule, bringing foreign trade and the church under state control.',
    '小田原征伐': 'Hideyoshi brought over two hundred thousand men against Odawara. Hojo Ujimasa surrendered, the Kanto came in, and national unity took shape, with transfers and land surveys.',
    '全国检地完成': 'The Taiko survey fixed land by assessed yield. Soldiers and farmers were separated and status fixed, with dues and service allotted by yield.',
    '文禄之役': 'Hideyoshi sent armies into Korea from Nagoya in Hizen. Ming troops came to help, the war stalled for six years, and the lords bore the cost. After Pyokje and Haengju the talks began, with Korean levies and Yi Sun-sin fleet holding the Japanese back.',
    '庆长之役再侵': 'Hideyoshi sent troops to Korea again. Ming and Korean forces counterattacked and the Japanese were checked at Ulsan. Hideyoshi died the next year and the armies withdrew.',
    '秀吉殁': 'Hideyoshi died at Fushimi Castle. The council of five elders and five commissioners took over, Ieyasu was transferred to the eight Kanto provinces, and the vacuum led to Sekigahara.',
    '关原之战': 'Tokugawa Ieyasu broke Ishida Mitsunari at Sekigahara. The western army dissolved, the realm passed to the Tokugawa, and domains were reassigned and cut down.',
    '江户开幕': 'Ieyasu was appointed shogun and the Edo bakufu founded, its domain system standing beside the old five provinces and seven circuits.',
    '大坂冬之阵': 'Ieyasu besieged Osaka Castle. The Sanada Maru was fought over bitterly and Yodo and Hideyori made peace. The next summer the Toyotomi were destroyed.',
    '武家诸法度': 'The shogunate issued thirteen articles for the warrior houses: alternate attendance, marriages and castle building all needed permission. The control system took shape.',
    '参勤交代定制': 'The warrior code was revised. Lords served in Edo in alternate years and left wives and children there, their finances and loyalty both held.',
    '锁国完成': 'The shogunate barred Portuguese ships and kept only Nagasaki open to the Dutch and Chinese. The closed country held for two centuries.',
    '生类怜悯令': 'Tsunayoshi issued the edicts on compassion for living things, banning killing and the abandoning of dogs, ruling by Confucian and Buddhist precept. People called him the dog shogun.',
    '宝永喷发': 'Mount Fuji erupted at Hoei and ash fell on Edo. Famine and earthquakes followed and the shogunate finances and relief capacity were tested.',
    '享保改革': 'Yoshimune took office, cut spending, fixed rice prices and sorted the stipends of the bannermen. Finances steadied for a time.',
    '宽政改革': 'Matsudaira Sadanobu favoured farming over trade, banned luxury, undid Tanuma policies and made Zhu Xi learning orthodox. Official morals tightened.',
    '天保改革': 'Mizuno Tadakuni tightened discipline, transferred lords and reclaimed bannerman land. Resistance was too great and it soon failed.',
    '黑船来航': 'Perry fleet entered Uraga and demanded that the country open. The treaty of friendship with America was signed the next year and the closed country broke.',
    '日美和亲条约': 'After Perry, the treaty opened Shimoda and Hakodate, with consuls and most-favoured-nation terms. The closed country collapsed.',
    '樱田门外之变': 'Ii Naosuke was cut down outside the Sakurada gate by Mito swordsmen. The loyalist movement sharpened and shogunate authority shook.',
    '萨长同盟': 'Satsuma and Choshu made a secret alliance and the axis against the shogunate formed. That year the second Choshu campaign failed.',
    '大政奉还': 'Tokugawa Yoshinobu returned power to the throne and the restoration began. After the Boshin War the domains were abolished and provincial names became geographical.',
    '王政复古': 'Emperor Meiji issued the Five-Article Oath and the capital moved to Tokyo. The Boshin War put down the northeast and the old shogunate order ended.',
    '版籍奉还': 'The domains returned their lands and people and governors were appointed from the centre. Hokkaido got a colonisation office and Ezo entered the administration.',
    '废藩置县': 'The domains were abolished for three urban and seventy-two prefectures. Provincial borders lost administrative force and became geographical and historical names.',
    '地租改正': 'A fixed money land tax of three percent of land value replaced rice dues. Finance modernised and land became a commodity.',
    '民权运动兴起': 'Itagaki Taisuke and others founded the Patriots party and petitioned for a national assembly. The freedom and rights movement swept the country.',
    '西南战争': 'Saigo Takamori rose in Kagoshima and was put down by the government army. Samurai revolt ended and central rule with conscription was settled.',
    '国会开设诏书': 'The emperor promised a parliament within nine years and party politics began. That year Matsukata Masayoshi tightened the paper money and the budget.',
    '内阁制成立': 'Ito Hirobumi became the first prime minister. The council of state was abolished and a modern cabinet with ministries took shape.',
    '明治宪法': 'The constitution of the empire was granted and the imperial diet set up. Town and village government began and modern local administration formed.',
    '甲午战争': 'War with Qing began. Japanese arms won at Pyongyang, in the Yellow Sea and at Weihaiwei, and the next year Shimonoseki took Taiwan and the Penghu with an indemnity.',
    '下关条约': 'After the war the treaty of Shimonoseki ceded Taiwan. Japan turned from island country to empire and its island administration expanded with it.',
    '日俄战争': 'Japan won the siege of Port Arthur, the battle of Mukden and the sea fight at Tsushima, gaining south Manchurian rights and south Sakhalin by treaty.',
    '日韩合并': 'Korea was annexed and a government-general set up. Colonial administration and emigration policy were systematised.',
    '明治天皇崩御': 'Emperor Meiji died in Tokyo and the Taisho era began. The Meiji age closed with the industrial revolution and the empire built.'
  };

  var SITE = {
    '三方原': 'Mikatagahara',
    '下田': 'Shimoda',
    '下関': 'Shimonoseki',
    '京都': 'Kyoto',
    '伊豆国府': 'Izu provincial capital',
    '伏見城': 'Fushimi Castle',
    '博多': 'Hakata',
    '博多湾': 'Hakata Bay',
    '厳島': 'Miyajima',
    '吉田郡山': 'Yoshida-Koriyama',
    '吉野': 'Yoshino',
    '名護屋城': 'Nagoya Castle in Hizen',
    '堺': 'Sakai',
    '大坂': 'Osaka',
    '大坂城': 'Osaka Castle',
    '駿府': 'Sunpu',
    '大宰府': 'Dazaifu',
    '太宰府': 'Dazaifu',
    '姉川': 'Anegawa',
    '安土': 'Azuchi',
    '安房国府': 'Awa provincial capital',
    '対馬': 'Tsushima',
    '小牧': 'Komaki',
    '小田原': 'Odawara',
    '小田原城': 'Odawara Castle',
    '山城国府': 'Yamashiro provincial capital',
    '川中島': 'Kawanakajima',
    '平城京': 'Heijo-kyo',
    '平安京': 'Heian-kyo',
    '平泉': 'Hiraizumi',
    '平戸': 'Hirado',
    '旅順': 'Port Arthur',
    '東京': 'Tokyo',
    '東大寺': 'Todai-ji',
    '桶狭間': 'Okehazama',
    '江戸': 'Edo',
    '清洲': 'Kiyosu',
    '甲斐': 'Kai',
    '石山本願寺': 'Ishiyama Hongan-ji',
    '種子島': 'Tanegashima',
    '笠置': 'Kasagi',
    '肥前国府': 'Hizen provincial capital',
    '胆沢': 'Isawa',
    '花の御所': 'Hana no Gosho',
    '藤原京': 'Fujiwara-kyo',
    '豊前国府': 'Buzen provincial capital',
    '賤ヶ岳': 'Shizugatake',
    '近江大津宮': 'Otsu Palace',
    '邪馬台国': 'Yamatai',
    '鎌倉': 'Kamakura',
    '長岡京': 'Nagaoka-kyo',
    '長島': 'Nagashima',
    '長崎': 'Nagasaki',
    '長篠': 'Nagashino',
    '関ヶ原': 'Sekigahara',
    '陸奥国府': 'Mutsu provincial capital',
    '難波宮': 'Naniwa Palace',
    '飛鳥': 'Asuka',
    '鹿児島': 'Kagoshima',
    '熊本城': 'Kumamoto Castle'
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l.indexOf('en') === 0;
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
  function trim1(x) {
    var a = 0, z = x.length;
    while (a < z) { var c = x.charCodeAt(a); if (c === 32 || c === 9 || c === 10 || c === 13 || c === 12288) a++; else break; }
    while (z > a) { var c2 = x.charCodeAt(z - 1); if (c2 === 32 || c2 === 9 || c2 === 10 || c2 === 13 || c2 === 12288) z--; else break; }
    return x.slice(a, z);
  }
  function siteEn(s) {
    var parts = String(s || '').split('·'), out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = trim1(parts[i]);
      if (!p) continue;
      out.push(SITE[p] || p);
    }
    return out.join(' · ');
  }

  /* 英文比中文长三成，卡片默认的三行截断会切在半句上，英文态放宽到四行（手机三行） */
  function css() {
    if (document.getElementById('ni-et-en-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-et-en-css';
    st.textContent = 'html[data-locale^=en] #ni-et .ni-et-note{-webkit-line-clamp:4}'
      + '@media (max-width:960px){html[data-locale^=en] #ni-et .ni-et-note{-webkit-line-clamp:3}}';
    document.head.appendChild(st);
  }

  var msAsked = 0;
  function ensureMs() {
    if (msAsked || window.__NIHON_MS_EN__) return;
    msAsked = 1;
    if (document.querySelector('script[src*=nihon_milestone_en]')) return;
    var s = document.createElement('script');
    s.src = 'js/nihon_milestone_en.js?v=me1';
    s.defer = true;
    document.head.appendChild(s);
  }

  var MSMAP = null;
  function msMap() {
    if (MSMAP) return MSMAP;
    var list = dyns(), out = {};
    for (var i = 0; i < list.length; i++) {
      var ms = list[i] && list[i].milestones;
      if (!ms) continue;
      for (var j = 0; j < ms.length; j++) out[norm(ms[j].headline)] = ms[j];
    }
    MSMAP = out;
    return out;
  }

  function patch() {
    if (!isEn()) return 0;
    var b = document.getElementById('ni-et');
    if (!b || !b.classList.contains('is-on')) return 0;
    var tt = b.querySelector('.ni-et-title');
    if (!tt) return 0;
    var txt = String(tt.textContent || '');
    var m = msMap()[norm(txt)];
    var en = NOTE[norm(txt)] || (m && NOTE[norm(m.headline)]);
    if (!en) return 0;
    var n = 0;
    if (m && m.headlineEn && tt.textContent !== m.headlineEn) { tt.textContent = m.headlineEn; n++; }
    else if (!m || !m.headlineEn) ensureMs();
    var nt = b.querySelector('.ni-et-note');
    if (nt && nt.textContent !== en) { nt.textContent = en; n++; }
    if (m && m.site) {
      var se = b.querySelector('.ni-et-site');
      var st = b.querySelector('.ni-et-site-txt');
      var sEn = siteEn(m.site);
      if (st && st.textContent !== sEn) { st.textContent = sEn; n++; }
      var c0 = m.siteCoords && m.siteCoords[0];
      var want = (c0 ? 'Place history · ' : 'Site · ') + sEn;
      if (se && se.title !== want) se.title = want;
    }
    return n;
  }

  /* 卡片每次切换条目都会重绘，文字被应用自身写回中文，所以监听加轮询双保险 */
  function watch() {
    var b = document.getElementById('ni-et');
    if (!b) return false;
    if (b.__niEvEn) return true;
    b.__niEvEn = 1;
    try {
      new MutationObserver(function () { patch(); })
        .observe(b, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    } catch (e) {}
    return true;
  }

  css();
  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    if (!watch()) { if (tries > 120) clearInterval(iv); return; }
    patch();
    if (tries > 120) clearInterval(iv);
  }, 700);

  document.addEventListener('click', function (ev) {
    var t2 = ev.target;
    if (t2 && t2.closest && (t2.closest('#milestone-list > li') || t2.closest('#ni-et'))) {
      setTimeout(patch, 120); setTimeout(patch, 500);
    }
  }, true);
})();
