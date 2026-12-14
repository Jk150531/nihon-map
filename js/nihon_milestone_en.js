/* 日本站 · 英文界面断代大事标题（v144 / me1）
   数据里的 headline 是中文，主包只在 en 界面翻了零星几条，右侧年表、图例标题、
   年份气泡上仍是中文（沙勿略、鹿児島に至る / 姉川の戦い / 長島一向一揆の平定 甚至还是日文）。
   写的是 milestone.headlineEn —— 主包 _enMilestoneHeadline 的第一优先级字段，
   不改 headline 本体，所以中文 / 日文界面完全不受影响，也不需要还原。
   表按「去空白的中文标题」做键，与主包 RAW 数据逐条对齐（126/126）。 */
(function () {
  'use strict';
  if (window.__NIHON_MS_EN__) return;
  window.__NIHON_MS_EN__ = true;

  var EN = {
    '壹与遣使西晋': 'Iyo sends envoys to Western Jin',
    '倭军渡海援百济': 'Wa forces cross the sea to aid Paekche',
    '倭五王遣使南朝': 'The Five Kings of Wa send envoys to the Southern Dynasties',
    '倭王武上表刘宋': 'King Bu of Wa petitions Liu-Song',
    '任那经营': 'Administration of Mimana',
    '磐井之乱': 'Iwai Rebellion',
    '佛教传入': 'Buddhism introduced',
    '任那灭亡': 'Fall of Mimana',
    '苏我马子崇佛': 'Soga no Umako embraces Buddhism',
    '苏我氏灭物部氏': 'The Soga destroy the Mononobe',
    '圣德太子摄政': 'Prince Shotoku as regent',
    '小野妹子遣隋': 'Ono no Imoko’s mission to Sui',
    '大化改新': 'The Taika Reform',
    '班田收授施行': 'Handen-shuju land allotment begins',
    '白村江之战': 'Battle of Baekgang',
    '近江令编纂': 'The Omi Code is compiled',
    '壬申之乱': 'The Jinshin War',
    '迁都藤原京': 'Capital moved to Fujiwara-kyo',
    '庚午年籍造籍': 'Kogo census register compiled',
    '大宝律令': 'The Taiho Code',
    '迁都平城京': 'Capital moved to Heijo-kyo',
    '多治比县守遣唐': 'Tajihi no Agatamori’s mission to Tang',
    '多贺城筑城': 'Taga Castle built',
    '长屋王之变': 'Nagaya-o’s downfall',
    '国分寺建立': 'Provincial temples (kokubunji) established',
    '垦田永年私财法': 'Perpetual private ownership of reclaimed land',
    '东大寺大佛开眼': 'Eye-opening of the Great Buddha of Todai-ji',
    '藤原仲麻吕之乱': 'Fujiwara no Nakamaro’s revolt',
    '道镜事件': 'The Dokyo incident',
    '桓武即位 · 迁长冈': 'Kanmu enthroned; capital moved to Nagaoka',
    '坂上田村麻吕征夷': 'Sakanoue Tamuramaro’s eastern campaign',
    '迁都平安京': 'Capital moved to Heian-kyo',
    '承和之变': 'The Johwa Incident',
    '摄关政治确立': 'Sekkan government established',
    '应天门之变': 'The Otenmon Gate Incident',
    '废止遣唐使': 'Tang missions abolished',
    '天庆之乱': 'The Tengyo Rebellion',
    '藤原道长摄政': 'Fujiwara no Michinaga as regent',
    '前九年之役': 'The Earlier Nine Years’ War',
    '院政开始': 'Cloistered rule begins',
    '保元之乱': 'The Hogen War',
    '平治之乱': 'The Heiji Disturbance',
    '源平争乱': 'The Genpei War begins',
    '坛之浦之战': 'Battle of Dannoura',
    '守护地头设置': 'Shugo and jito appointed',
    '征夷大将军': 'Yoritomo appointed shogun',
    '十三人合议制': 'Council of Thirteen',
    '北条义时就执权': 'Hojo Yoshitoki becomes regent',
    '承久之乱': 'The Jokyu War',
    '贞永式目': 'The Goseibai Shikimoku',
    '引付众设置': 'Court of inquiry (hiketsushu) created',
    '文永之役': 'First Mongol invasion (Bun’ei)',
    '弘安之役': 'Second Mongol invasion (Koan)',
    '正中之变': 'The Shochu Incident',
    '元弘之变': 'The Genko Incident',
    '镰仓陷落': 'Fall of Kamakura',
    '南北朝分立': 'Northern and Southern Courts split',
    '建武式目': 'The Kenmu Shikimoku',
    '后醍醐崩御': 'Death of Emperor Go-Daigo',
    '管领制成立': 'The kanrei system established',
    '观应扰乱': 'The Kanno Disturbance',
    '应安半济令': 'The Oan hanzei edict',
    '南北朝合一': 'Reunification of the courts',
    '应永之乱': 'The Oei War',
    '日明勘合贸易': 'Ming tally trade begins',
    '永享之乱': 'The Eikyo War',
    '嘉吉之乱': 'The Kakitsu Incident',
    '应仁之乱': 'The Onin War',
    '明应政变': 'The Meio Incident',
    '北条早云入伊豆': 'Hojo Soun enters Izu',
    '毛利元就继家督': 'Mori Motonari succeeds as head',
    '铁炮传入': 'Firearms introduced',
    '武田晴信信浓攻略': 'Takeda Harunobu invades Shinano',
    '沙勿略、鹿児島に至る': 'Xavier reaches Kagoshima',
    '第一次川中岛之战': 'First Battle of Kawanakajima',
    '严岛之战': 'Battle of Miyajima',
    '桶狭间之战': 'Battle of Okehazama',
    '清洲同盟': 'The Kiyosu Alliance',
    '信长入京': 'Nobunaga enters Kyoto',
    '姉川の戦い': 'Battle of Anegawa',
    '石山合战开启': 'Siege of Ishiyama begins',
    '三方原之战': 'Battle of Mikatagahara',
    '足利义昭追放': 'Ashikaga Yoshiaki expelled',
    '長島一向一揆の平定': 'The Nagashima ikko sect suppressed',
    '长篠之战': 'Battle of Nagashino',
    '安土城筑城': 'Azuchi Castle built',
    '本能寺之变': 'The Honno-ji Incident',
    '贱岳之战': 'Battle of Shizugatake',
    '小牧长久手之战': 'Battle of Komaki-Nagakute',
    '秀吉就任关白': 'Hideyoshi appointed Kampaku',
    '伴天连追放令': 'Edict expelling the missionaries',
    '小田原征伐': 'Siege of Odawara',
    '全国检地完成': 'Nationwide land survey completed',
    '文禄之役': 'First invasion of Korea (Bunroku)',
    '庆长之役再侵': 'Second invasion of Korea',
    '秀吉殁': 'Death of Hideyoshi',
    '关原之战': 'Battle of Sekigahara',
    '江户开幕': 'Tokugawa shogunate founded',
    '大坂冬之阵': 'Winter Siege of Osaka',
    '武家诸法度': 'Laws for the military houses',
    '参勤交代定制': 'Alternate attendance formalized',
    '锁国完成': 'Closure of the country',
    '生类怜悯令': 'Edicts on compassion for living things',
    '宝永喷发': 'Eruption of Mount Fuji (Hoei)',
    '享保改革': 'The Kyoho Reform',
    '宽政改革': 'The Kansei Reform',
    '天保改革': 'The Tenpo Reform',
    '黑船来航': 'Perry’s squadron arrives',
    '日美和亲条约': 'Treaty of Kanagawa',
    '樱田门外之变': 'The Sakuradamon Incident',
    '萨长同盟': 'The Satsuma-Choshu Alliance',
    '大政奉还': 'Restoration of imperial rule',
    '王政复古': 'The Meiji Restoration',
    '版籍奉还': 'Return of domain registers',
    '废藩置县': 'Abolition of the domains',
    '地租改正': 'Land tax reform',
    '民权运动兴起': 'Freedom and People’s Rights Movement',
    '西南战争': 'The Satsuma Rebellion',
    '国会开设诏书': 'Imperial rescript on the opening of the Diet',
    '内阁制成立': 'The cabinet system established',
    '明治宪法': 'The Meiji Constitution',
    '甲午战争': 'The First Sino-Japanese War',
    '下关条约': 'Treaty of Shimonoseki',
    '日俄战争': 'The Russo-Japanese War',
    '日韩合并': 'Japan-Korea Annexation',
    '明治天皇崩御': 'Death of Emperor Meiji',
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l === 'en';
  }
  /* 去空白：不用正则，省得推送时反斜杠被转义坏 */
  function norm(s) {
    var x = String(s || ''), t = '';
    for (var i = 0; i < x.length; i++) {
      var c = x.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13 || c === 12288) continue;
      t += x.charAt(i);
    }
    return t;
  }

  function patch() {
    var D = window.DYNASTY_DATA;
    if (!D) return 0;
    var n = 0;
    for (var k in D) {
      var ms = (D[k] && D[k].milestones) || [];
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (!m) continue;
        var en = EN[norm(m.headline)];
        if (en && m.headlineEn !== en) { m.headlineEn = en; n++; }
      }
    }
    return n;
  }

  function redraw() {
    try { if (window.atlasApp && window.atlasApp.year) window.atlasApp.jumpToYear(window.atlasApp.year); } catch (e) {}
  }

  function run() {
    if (!isEn()) return 0;
    var n = patch();
    if (n) redraw();
    return n;
  }

  var tries = 0;
  var iv = setInterval(function () {
    tries++;
    run();
    if (tries > 60) clearInterval(iv);
  }, 2000);

  /* 图例里「六角氏 / 三好氏 / 畠山氏 / 姉小路氏」这类漏翻的氏名：
     nihon_en_polity_names.js 早已在跑，但它的 URL 是 ?v=epn1，老访客缓存里还是
     没有姉小路那一版的旧内容；这里用新版本号再拉一次，并先把幂等旗标清掉，
     让带新条目的版本真正执行（旧版若后到会被旗标挡住，不会回退）。 */
  function loadPolityNames() {
    try {
      if (!isEn()) return;
      var sc = document.getElementsByTagName('script');
      for (var q = 0; q < sc.length; q++) if ((sc[q].src || '').indexOf('epn2') >= 0) return;
      window.__NI_EN_POLITY__ = undefined;
      var sp = document.createElement('script');
      sp.src = 'js/nihon_en_polity_names.js?v=epn2';
      sp.async = false;
      (document.head || document.documentElement).appendChild(sp);
    } catch (e) {}
  }

  function boot() {
    loadPolityNames();
    run();
    setTimeout(run, 800);
    setTimeout(run, 2500);
    try {
      var ul = document.getElementById('milestone-list');
      if (ul) new MutationObserver(function () { run(); }).observe(ul, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  } else {
    setTimeout(boot, 300);
  }
})();
