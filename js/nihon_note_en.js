/* 日本站 · 英文界面史事注正文（v149 / nte1）
   右栏每条史志点 note 展开的正文取自 milestone.note，主包没有英文分支，展开后是整段中文。
   这里按 dynasties 下标 + milestone 下标对位，用原文长度做校验：只要数据被改写或列表错位，
   长度对不上就跳过、保持原样，绝不会串行错译。展开时 nt4 会重写中文，故挂 MutationObserver 加轮询幂等写入。
   中 / 日文界面完全不碰。 */
(function () {
  'use strict';
  if (window.__NIHON_NOTE_EN__) return;
  window.__NIHON_NOTE_EN__ = true;

  var EN = [
    [
      'After Himiko died the shamaness Iyo took the throne and sent envoys to Western Jin, as the Jin shu records; Yamatai kept its embassy route to the mainland.',
      'The Nihon shoki calls it the conquest of Silla by Empress Jingu; in fact Wa forces entered the southern peninsula in the fourth century, allied with Paekche against Silla.',
      'Through the fifth century the five kings of Wa sent missions to the Liu Song court seeking the title of general of the eastern expedition. Wa first appears in dated Chinese annals.',
      'The last of the five kings memorialised the Liu Song court, claiming command over Wa, Paekche, Silla, Mimana, Kara and the Korean marches, and asked for investiture.',
      'Wa interests in Mimana in the southern peninsula competed with Paekche and Silla; overseas adventure was the power base of the Kinai chiefs.',
      'Iwai, the local ruler of Tsukushi, held northern Kyushu against the court and was crushed by Mononobe no Arakabi. Yamato tightened its grip on Kyushu.',
      'King Seong of Paekche presented Buddhist images and sutras to the Yamato court. Buddhism entered Japan and the Soga and Mononobe clans fought over its patronage.',
      'Silla absorbed Mimana and Wa lost its foothold in the peninsula; the Kinai chiefs lost their overseas revenues and turned back to the islands.',
      'Soga no Umako built Asuka-dera and installed the Paekche monk Eso. Buddhism took root in the Kinai while the Mononobe defended the native kami.',
      'Umako destroyed Mononobe no Moriya; Buddhism gained a patron and the clan order of the Yamato court was reshuffled.'
    ],
    [
      'Prince Umayado, later known as Shotoku, ruled as regent, set the twelve cap ranks and the seventeen article constitution, and sent Ono no Imoko to Sui.',
      'Ono no Imoko carried a letter from the sovereign of the land where the sun rises to the sovereign where it sets. Emperor Yang was displeased but sent Pei Shiqing in return.',
      'Naka no Oe and Nakatomi no Kamatari killed Soga no Iruka, changed the era to Taika, abolished private landholding and began the ritsuryo state.',
      'Under the Omi code and the Kogo register the court allotted rice land and levied tax, corvee and tribute, shaping the ritsuryo fiscal system.',
      'Wa troops aiding Paekche were routed at Baekgang by Tang and Silla. Japan withdrew from the peninsula, moved its defence west and built Dazaifu.',
      'Emperor Tenji ordered the twenty-two volume Omi code, the model for the later Taiho code and the first systematic written law in Japan.',
      'Prince Oama rose at Yoshino and defeated Prince Otomo near Omi, becoming Emperor Tenmu. He centralised power and pressed on with the law codes.',
      'Empress Jito moved the capital to Fujiwara-kyo, the first grid-planned capital in Japan, its streets and palace modelled on Chang-an.',
      'A national register was compiled in the Kogo year, recording households and fields as the basis for land allotment, taxation and conscription for a century.',
      'Prince Osakabe and Fujiwara no Fuhito compiled the Taiho code, fixing five home provinces, seven circuits and sixty-eight provinces; those borders lasted to Meiji.'
    ],
    [
      'Empress Genmei moved the capital to Heijo-kyo, laid out on the Chang-an grid, completing the ritsuryo state and opening the Nara period.',
      'The eighth embassy to Tang sailed with Kibi no Makibi and Abe no Nakamaro aboard; they studied for nineteen years and brought back books and instruments.',
      'The inspector Ono no Azumahito built Taga castle and the Mutsu garrison, pushing north through a chain of frontier forts.',
      'After Fuhito died, Prince Nagaya was accused of sorcery and killed with his wife and four sons; the four Fujiwara branches took power.',
      'Emperor Shomu ordered provincial temples and nunneries in every province to protect the realm by the dharma, and a temple network spanned the islands.',
      'Land reclaimed from waste was granted in perpetuity, opening the way for estates; temple and noble holdings expanded and the public land system began to crack.',
      'The great Buddha of Todai-ji was consecrated, the peak of Tempyo culture, with the Shosoin treasures and lively traffic with Tang.',
      'Emi no Oshikatsu, the former Nakamaro, rose against the monk Dokyo, fled and was killed, leaving Dokyo in control of the court.',
      'After Empress Koken died Dokyo claimed the Usa oracle to take the throne. Wake no Kiyomaro blocked him and he was exiled to Yakushi-ji in Shimotsuke.',
      'Emperor Kanmu took the throne and, to escape the Nara temples and old nobility, decided to move the capital to Nagaoka, ending the Nara period.',
      'Sakanoue no Tamuramaro was appointed general against the Emishi and built Isawa castle, bringing the north gradually under court rule.'
    ],
    [
      'Kanmu moved the capital to Heian-kyo and Nara fell to the rank of a southern capital; the layout held for a thousand years. The Heian period opened as the ritsuryo order loosened and estates and provincial governors rose.',
      'After the retired emperor Saga died, Fujiwara no Yoshifusa excluded Prince Tsunesada and enthroned Prince Michiyasu, establishing the Fujiwara as relatives of the throne.',
      'Yoshifusa ruled as regent for a child emperor and his son Mototsune took the office of kampaku; marriage ties to the throne became the seat of power.',
      'Fire struck the Otenmon gate of the capital and Yoshifusa used it to ruin Tomo no Yoshio; the office of great minister passed down the northern Fujiwara.',
      'Sugawara no Michizane urged an end to missions to Tang; with the dynasty in disorder native culture flourished and kana literature and waka thrived.',
      'Taira no Masakado claimed the title of new emperor in the east while Fujiwara no Sumitomo held the Inland Sea; both were crushed and the eastern warrior houses rose.',
      'Michinaga served three emperors as regent, the summit of Fujiwara power, and likened his world to a full moon without a gap.',
      'Minamoto no Yoriyoshi was sent against the Abe of Mutsu and fought nine years; his son Yoshiie followed with the Later Three Years War and the northern houses submitted.',
      'Retired emperor Shirakawa abdicated but kept power, setting cloister government beside the regency; estates and the northern warriors became the new base of authority.',
      'Retired emperor Sutoku and emperor Go-Shirakawa fought over the throne. Taira no Kiyomori and Minamoto no Yoshitomo backed Go-Shirakawa, and warriors decided the court.',
      'Minamoto no Yoshitomo and Taira no Kiyomori fell out; Yoshitomo was killed and the Taira took the court, while his son Yoritomo was exiled to Izu.',
      'Prince Mochihito raised arms and the Minamoto branches rose; the Taira held the west, the Minamoto the east, and battle followed at Fuji river and Ichi-no-tani.'
    ],
    [
      'Minamoto no Yoshitsune destroyed the Taira fleet at Dannoura; the child emperor Antoku drowned and the Taira fell, clearing the way for Yoritomo.',
      'After destroying the Taira, Yoritomo obtained the right to appoint constables and stewards, fixing warrior control of the land and the shogunate as an institution.',
      'Yoritomo was appointed shogun and the Kamakura shogunate took formal shape, with court and shogunate side by side.',
      'After Yoritomo died the Hojo and leading vassals ruled through a council of thirteen, turning the shogun into a figurehead.',
      'After the Hiki plot, Hojo Yoshitoki took the office of regent and ran the shogunate alone, with boards of retainers handling business.',
      'Retired emperor Go-Toba attacked the shogunate and lost; the shogunate deposed and enthroned emperors and set deputies at Rokuhara to watch the court.',
      'Hojo Yasutoki issued the fifty-one article Goseibai shikimoku, a warrior code based on reason that became the basic law of warrior society.',
      'Yasutoki created boards of inquiry to hear suits, formalising shogunal justice and giving disputes over land a settled procedure.',
      'Yuan fleets crossed from Korea against Tsushima and Iki and landed in Hakata bay, but storms and Japanese resistance drove them off; the shogunate posted coastal guards.',
      'The Yuan sent a greater armada that a typhoon wrecked off Hakata bay; Japan escaped invasion, but the cost strained the shogunate and fed faith in divine protection.',
      'Conflict between emperor Go-Daigo and the shogunate came into the open; a plot was betrayed, Hino Toshimoto and others were arrested and the emperor gave way.',
      'Go-Daigo rose again against the shogunate, was driven from Kasagi and exiled to Oki, while Kusunoki Masashige took up arms at Akasaka.',
      'Nitta Yoshisada stormed into Kamakura from Inamura cape; Hojo Takatoki killed himself and the regent house fell, opening the Kenmu restoration.'
    ],
    [
      'Ashikaga Takauji entered Kyoto and enthroned Emperor Komyo; Go-Daigo fled to Yoshino and opened the Southern court, and the two courts faced each other for sixty years.',
      'Takauji issued the seventeen articles of the Kenmu shikimoku, setting out the shogunate policy of frugality, careful justice and quiet government.',
      'Go-Daigo died at Yoshino; Kitabatake Chikafusa wrote the Jinno shotoki, asserting the Southern court as the legitimate line.',
      'Takauji created the office of kanrei to head the administration, held in turn by the Hosokawa, Shiba and Hatakeyama, and power passed to the provincial lords.',
      'Ashikaga Tadayoshi and Ko no Moronao fell out and the shogunate split; Tadayoshi went over to the Southern court and the capital slid into war.',
      'The shogunate took half the dues of temple and noble estates to pay its troops, further dissolving the estate order.',
      'Ashikaga Yoshimitsu pressed the Southern emperor Go-Kameyama to abdicate and the courts reunited, the height of Muromachi authority.',
      'Yoshimitsu destroyed Ouchi Yoshihiro at Sakai and the western lords submitted; he accepted the Ming title King of Japan and the tally trade began.',
      'Invested by Ming as King of Japan, Yoshimitsu opened the tally trade; copper coins and Ming goods came in and Kitayama culture flourished.',
      'Ashikaga Mochiuji fought the Kanto deputy Uesugi Norizane, lost and killed himself, ending the Kamakura line and leaving the Kanto to the Uesugi.',
      'Akamatsu Mitsusuke murdered shogun Ashikaga Yoshinori in Kyoto; shogunal authority collapsed and the provincial lords went their own way.'
    ],
    [
      'Hosokawa Katsumoto and Yamana Sozen fought over the succession, Kyoto burned, and the provincial lords became territorial rulers as the age of war opened.',
      'Hosokawa Masamoto deposed shogun Yoshiki and set up Yoshizumi, reducing the shogunate to a puppet and spreading the wars.',
      'Ise Shinkuro, later Hojo Soun, took Izu; the Later Hojo made Odawara their base and expanded across the Kanto over five generations.',
      'Motonari succeeded to the Aki Mori, using Miyajima and Yoshida-Koriyama as stepping stones to absorb Aki and Suo.',
      'Portuguese castaways landed at Tanegashima with matchlock guns; firearms changed tactics and castles moved from earthworks to stone walls.',
      'Takeda Harunobu, later Shingen, broke the Shinano lords; northern Shinano turned away and Kawanakajima became the ground of decision.',
      'Francis Xavier reached Kagoshima from Malacca and stayed about a year with the leave of Shimazu Takahisa, opening Catholic mission in Japan; Nanban trade, guns and printing followed.',
      'Uesugi Kenshin and Takeda Shingen met five times at Kawanakajima, matching formations and the crane wing tactic, with northern Shinano left in dispute.',
      'Motonari destroyed Sue Harukata at Miyajima and the Aki Mori became the leading power of the west.',
      'Oda Nobunaga struck a larger Imagawa force at Okehazama and killed Imagawa Yoshimoto, reversing the balance along the Tokaido.',
      'Nobunaga and Tokugawa Ieyasu allied at Kiyosu in Owari, securing his rear for the march west.',
      'Nobunaga brought Ashikaga Yoshiaki into Kyoto, ruling through the shogun and setting out to unite the realm by force.',
      'The Oda and Tokugawa beat Azai and Asakura on the Ane river; Nagamasa withdrew to Odani and Nobunaga secured the northern approach to the capital.',
      'Nobunaga attacked Kennyo of Hongan-ji and the militant Pure Land leagues fought him for ten years, a showdown between religious power and unification.',
      'Takeda Shingen marched west and crushed Ieyasu at Mikatagahara; Shingen died the next year and the advance stopped.'
    ],
    [
      'Nobunaga expelled Ashikaga Yoshiaki from Kyoto, ending the Muromachi shogunate and opening the Azuchi-Momoyama age.',
      'Nobunaga attacked the Hongan-ji fortress at Nagashima by land and water; the league held for months before the fall, with great loss of life, breaking resistance in the home provinces.',
      'Oda and Tokugawa matchlock volleys broke the Takeda cavalry at Nagashino, turning tactics toward massed fire and reshaping castles and armies.',
      'Nobunaga raised a five-storey keep at Azuchi, with stone walls and tiled roofs setting the early modern castle style and standing as a symbol of his rule.',
      'Akechi Mitsuhide killed Nobunaga at Honno-ji; Hashiba Hideyoshi raced back from the west, beat Mitsuhide at Yamazaki and took over the Oda legacy.',
      'Hideyoshi defeated Shibata Katsuie and the old Oda retainers submitted; the home provinces were united and Osaka castle built.',
      'Hideyoshi and Ieyasu faced off; Hideyoshi lost at Komaki-Nagakute but won submission through negotiation.',
      'Hideyoshi took the office of kampaku and the surname Toyotomi, joining court and warrior authority and giving his regime legitimacy.',
      'Hideyoshi banned missionary preaching and made Nagasaki a direct holding, bringing foreign trade and the church under his control.',
      'Hideyoshi besieged Odawara with over two hundred thousand men; Hojo Ujimasa surrendered, the Kanto was absorbed and national unification took shape.',
      'The Taiko survey fixed land values in koku, separating soldier from farmer and grading status, with dues and service levied by assessed yield.',
      'Hideyoshi sent armies into Korea from Nagoya in Hizen; Ming troops came to help and the war stalled for six years at heavy cost to the lords. Ming relief forces fought at Pyokje and Haengju while Korean volunteers and the fleet of Yi Sun-sin harried Japanese supply.',
      'Hideyoshi sent a second army to Korea; Ming and Korean forces counterattacked and the Japanese suffered at Ulsan, before his death brought withdrawal.',
      'Hideyoshi died at Fushimi castle; the council of five elders took over, Ieyasu moved to the Kanto, and the vacuum led to Sekigahara.',
      'Ieyasu broke Ishida Mitsunari at Sekigahara and the western army dissolved; the realm passed to the Tokugawa and domains were reassigned or reduced.'
    ],
    [
      'Ieyasu was appointed shogun and the Edo shogunate began, its domain system sitting alongside the old provincial names.',
      'Ieyasu besieged Osaka castle and the fighting at Sanada-maru was fierce; a peace was made, and the next summer the Toyotomi were destroyed.',
      'The shogunate issued thirteen articles for the warrior houses, requiring reports on alternate attendance, marriage and castle building.',
      'The code was revised to require lords to serve in Edo in alternate years and leave their families there, controlling both purse and loyalty.',
      'The shogunate banned Portuguese ships, leaving Nagasaki open to the Dutch and Chinese alone; the closed country held for two centuries.',
      'Tsunayoshi issued edicts protecting living creatures, banning the killing of animals and the abandoning of dogs, and was mocked as the dog shogun.',
      'Mount Fuji erupted in the Hoei era and ash fell on Edo; famines and earthquakes followed, testing shogunal finance and relief.',
      'Yoshimune took office, cut spending, fixed the price of rice and straightened the retainer stipends, steadying the treasury for a time.',
      'Matsudaira Sadanobu favoured agriculture over commerce, banned luxury, undid the Tanuma measures and made Zhu Xi learning orthodox.',
      'Mizuno Tadakuni tightened morals, moved domains and reclaimed retainer land, but resistance was too great and the reform collapsed.',
      'Perry entered Uraga with his squadron and demanded that the country open; the treaty of friendship followed the next year and the closed order broke.',
      'The treaty signed after Perry opened Shimoda and Hakodate, with consuls and most-favoured-nation terms, ending seclusion.',
      'Ii Naosuke was cut down outside Sakurada gate by men of Mito; the loyalist movement hardened and shogunal authority shook.',
      'Satsuma and Choshu formed a secret alliance, the axis of the restoration, in the year the second Choshu expedition failed.'
    ],
    [
      'Tokugawa Yoshinobu returned power to the court and the restoration began; after the Boshin war the domains were abolished and provincial names became geographical.',
      'The Meiji emperor issued the five article oath and the capital moved to Tokyo; the Boshin war subdued the north and the old order ended.',
      'The domains returned their registers and governors were appointed from the centre; Hokkaido got a colonisation office and Ezo entered the administration.',
      'The domains were abolished in favour of three urban and seventy-two prefectures; the old provincial borders lost administrative meaning and became historical names.',
      'A fixed money land tax of three per cent of assessed value replaced rice dues, modernising finance and making land a commodity.',
      'Itagaki Taisuke and others founded the Patriots party and petitioned for a national assembly; the freedom and rights movement spread across the country.',
      'Saigo Takamori rose in Kagoshima and was crushed by the government army, ending samurai revolt and confirming central rule and conscription.',
      'An imperial rescript promised a parliament within nine years and party politics began; Matsukata retrenched the paper money that year.',
      'Ito Hirobumi became the first prime minister, the council of state was abolished and a modern cabinet and ministries took shape.',
      'The constitution of the empire was promulgated with a parliament; the municipal system followed and local government took modern form.',
      'War with Qing brought victories at Pyongyang, the Yellow Sea and Weihaiwei; the Shimonoseki treaty took Taiwan and a large indemnity.',
      'The treaty of Shimonoseki ended the war and ceded Taiwan; Japan turned from an island country toward empire and its administration expanded.',
      'Japan won at Port Arthur, Mukden and Tsushima, gaining rights in south Manchuria and southern Sakhalin at Portsmouth.',
      'Korea was annexed and a governor-general installed, with colonial administration and emigration put on a system.',
      'The Meiji emperor died in Tokyo and the Taisho era began, closing a reign that had carried Japan through industrial revolution and empire building.'
    ]
  ];

  var LEN = [
    [50,46,46,58,38,42,40,42,41,31],
    [47,52,48,40,45,39,44,36,35,47],
    [39,38,34,49,34,41,36,32,39,38,31],
    [63,43,41,37,37,42,55,38,73,47,40,37],
    [37,38,29,38,34,37,39,37,42,45,36,38,34],
    [31,37,33,36,38,33,29,42,40,39,34],
    [41,33,34,31,39,38,64,39,25,34,34,31,60,36,38],
    [26,55,42,37,40,26,32,33,36,44,35,82,36,41,38],
    [35,34,34,35,35,33,38,31,33,31,35,34,31,31],
    [37,34,36,36,36,35,36,35,33,34,39,38,37,28,36]
  ];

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

  function tick() {
    if (!isEn()) return 0;
    var a = window.atlasApp;
    if (!a || !a.dynasties || !a.dynasties.length) return 0;
    var di = a.dynastyIdx || 0;
    var d = a.dynasties[di];
    var ms = (d && d.milestones) || [];
    var arr = EN[di], len = LEN[di];
    if (!arr || !ms.length) return 0;
    var bs = document.querySelectorAll('#milestone-list .ni-note-box');
    var n = 0;
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      var raw = trim1(b.getAttribute('data-ni-raw') || '');
      if (!raw) continue;
      var idx = -1;
      for (var j = 0; j < ms.length; j++) {
        if (trim1(String(ms[j].note || '')) === raw) { idx = j; break; }
      }
      if (idx < 0 || len[idx] !== raw.length) continue;
      var en = arr[idx];
      if (!en) continue;
      var tn = b.lastChild;
      if (tn && tn.nodeType === 3) {
        if (trim1(tn.nodeValue) === en) continue;
        tn.nodeValue = ' ' + en;
        n++;
      } else {
        b.appendChild(document.createTextNode(' ' + en));
        n++;
      }
    }
    return n;
  }

  try {
    var l0 = document.getElementById('milestone-list');
    if (l0) new MutationObserver(function () { tick(); }).observe(l0, { childList: true, subtree: true, characterData: true });
  } catch (e) {}

  tick();
  [400, 1200, 3000].forEach(function (ms2) { setTimeout(tick, ms2); });
  setInterval(tick, 500);
})();
