/* 静态专题索引的多语（v242 / ti1）
 *
 * 首屏页脚底下有两块给爬虫和无脚本环境看的静态索引：
 *   #seo-topics-directory  二十六条（四入口 + 二十二篇）
 *   #ni-topics-index       五条快捷出链
 * 它们原来只有一份中文文案，换到英文、日文界面也不变——英文页的正文是英文，
 * 这两块整段却是「专题页共二十二篇」「応仁の乱历史地图」，读屏念出来也是中文。
 *
 * 这里按语言重写：日语、英语各一份紧凑链接表（组标题 + 篇名，不再塞中文长句），
 * 繁体走现成的 ZH_HANT_CONV 把中文原文整段转繁；简体原样不动。
 * 语种以 <html lang> 为准（点「繁」后 lang 变 zh-Hant，data-locale 未必跟着变）。
 */
(function () {
  'use strict';
  if (window.__NI_TOPICS_I18N__) return;
  window.__NI_TOPICS_I18N__ = 1;

  function lang() {
    var l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (l.indexOf('zh-hant') === 0 || l.indexOf('zh-tw') === 0) return 'hant';
    if (l.indexOf('zh') === 0) return 'hans';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('en') === 0) return 'en';
    return '';
  }

  /* href -> {en, ja}；顺序即展示顺序 */
  var T = {
    'topics/index.html':        { en: 'Topic pages index', ja: '専題図志索引' },
    'topics/era.html':          { en: 'Period overviews', ja: '断代総覧' },
    'topics/events.html':       { en: 'Event atlases', ja: '事件図志' },
    'topics/journey.html':      { en: 'Journey atlases', ja: '行跡図志' },
    'topics/passes.html':       { en: 'Passes and checkpoints (18)', ja: '関所と峠（十八箇所）' },
    'topics/routes.html':       { en: 'Travel routes and utamakura (3 routes)', ja: '行脚と歌枕（三道）' },
    'topics/heian-794.html':    { en: 'Heian period (794–1185) · sixty-six provinces, two governments', ja: '平安時代（794–1185）・六十六国と二つの政府' },
    'topics/kamakura-1185.html':{ en: 'Kamakura period (1185–1333) · one colour, three cracks', ja: '鎌倉時代（1185–1333）・一色の天下と三つの裂け目' },
    'topics/muromachi-1333.html':{ en: 'Nanbokuchō and Muromachi (1333–1467) · two courts, one "King of Japan"', ja: '南北朝・室町（1333–1467）・二つの朝廷、一人の「日本国王」' },
    'topics/sengoku-1467.html': { en: 'Sengoku (1467–1603) · from fifteen colours to one', ja: '戦国（1467–1603）・十五色から一色へ' },
    'topics/jinshin-672.html':  { en: 'Jinshin War (672) · flight from Yoshino to Seta Bridge', ja: '壬申の乱（672）・吉野脱出と瀬田橋' },
    'topics/jokyu-1221.html':   { en: 'Jōkyū War (1221) · the Uji river and three advances', ja: '承久の乱（1221）・宇治川と三道の進軍' },
    'topics/genko-1274.html':   { en: 'Mongol invasions (1274, 1281) · Hakata Bay', ja: '元寇（1274・1281）・博多湾' },
    'topics/kamakura-1333.html':{ en: 'Fall of the Kamakura shogunate (1333)', ja: '鎌倉幕府滅亡（1333）' },
    'topics/onin-1467.html':    { en: 'Ōnin War (1467–1477) · Kyoto', ja: '応仁の乱（1467–1477）・山城国京都' },
    'topics/okozashima-1560.html':{ en: 'Battle of Okehazama (1560)', ja: '桶狭間の戦い（1560）' },
    'topics/nagashino-1575.html':{ en: 'Battle of Nagashino (1575) · Mikawa', ja: '長篠の戦い（1575）・三河国設楽郡' },
    'topics/honnoji-1582.html': { en: 'Honnō-ji incident (1582) · one night in Kyoto', ja: '本能寺の変（1582）・京都の一夜' },
    'topics/bunroku-keicho-1592.html':{ en: 'Bunroku–Keichō campaigns (1592–1598) · Nagoya in Hizen', ja: '文禄・慶長の役（1592–1598）・肥前国名護屋' },
    'topics/sekigahara-1600.html':{ en: 'Battle of Sekigahara (1600) · Mino', ja: '関ヶ原の戦い（1600）・美濃国不破郡' },
    'topics/taisei-hokan-1867.html':{ en: 'Restoration of imperial rule (1867)', ja: '大政奉還（1867）' },
    'topics/boshin-1868.html':  { en: 'Boshin War (1868–69) · Toba–Fushimi to Hakodate', ja: '戊辰戦争（1868–69）・鳥羽伏見から箱館へ' },
    'topics/haihan-chiken-1871.html':{ en: 'Abolition of domains (1871) · 261 domains to 47 prefectures', ja: '廃藩置県（1871）・二百六十一藩から四十七都道府県へ' },
    'topics/oda-nobunaga.html': { en: 'Oda Nobunaga: itinerary (1534–1582)', ja: '織田信長 行跡（1534–1582）' },
    'topics/tokugawa-ieyasu.html':{ en: 'Tokugawa Ieyasu: itinerary (1543–1616)', ja: '徳川家康 行跡（1543–1616）' },
    'topics/hideyoshi-1537.html':{ en: 'Toyotomi Hideyoshi: itinerary (1537–1598)', ja: '豊臣秀吉 行跡（1537–1598）' }
  };

  var GROUPS = [
    ['Index and entry pages', '索引と入口四篇',
      ['topics/index.html', 'topics/era.html', 'topics/events.html', 'topics/journey.html']],
    ['Period overviews (4)', '断代四篇',
      ['topics/heian-794.html', 'topics/kamakura-1185.html', 'topics/muromachi-1333.html', 'topics/sengoku-1467.html']],
    ['Event atlases (13)', '事件十三篇',
      ['topics/jinshin-672.html', 'topics/jokyu-1221.html', 'topics/genko-1274.html', 'topics/kamakura-1333.html',
       'topics/onin-1467.html', 'topics/okozashima-1560.html', 'topics/nagashino-1575.html', 'topics/honnoji-1582.html',
       'topics/bunroku-keicho-1592.html', 'topics/sekigahara-1600.html', 'topics/taisei-hokan-1867.html',
       'topics/boshin-1868.html', 'topics/haihan-chiken-1871.html']],
    ['Journey atlases (3)', '行跡三篇',
      ['topics/oda-nobunaga.html', 'topics/tokugawa-ieyasu.html', 'topics/hideyoshi-1537.html']],
    ['Passes and routes (2)', '関所と行脚二篇',
      ['topics/passes.html', 'topics/routes.html']]
  ];

  var COPY = {
    en: {
      h3: '5. Topic pages index',
      intro: 'Twenty-two topic pages plus four entry pages: four period overviews, thirteen event atlases, three journey atlases, one on passes and checkpoints, one on travel routes. Each page gives the year, the province against its modern prefecture, the sequence of events and the sources, and links on to the matching map frame. This index is here for crawlers and for readers without JavaScript; the readable entrance is <a href="topics/index.html">Topic pages</a>.',
      nav: 'Topic pages · index of the static atlases',
      quick: ['Topic pages · index (Ōnin War, Sekigahara, Mongol invasions, abolition of domains)']
    },
    ja: {
      h3: '五、静態専題図志索引（Topic Pages）',
      intro: '専題頁は二十二篇、ほかに入口頁が四篇。断代四篇・事件十三篇・行跡三篇・関所一篇・行脚一篇。各篇に年、令制国と現在の県の対照、経過、史料を付け、末尾から該当年の地図へ移れる。本索引はクローラとスクリプト無効環境のためのもので、通常の入口は<a href="topics/index.html">専題図志</a>。',
      nav: '専題図志・考拠索引（静態頁）',
      quick: ['専題図志・考拠索引（応仁の乱、関ヶ原、元寇、廃藩置県）']
    }
  };

  var QUICK = ['topics/index.html', 'topics/onin-1467.html', 'topics/sekigahara-1600.html', 'topics/genko-1274.html', 'topics/haihan-chiken-1871.html'];

  function withLang(href, L) {
    if (!L || L === 'zh') return href;
    return href + (href.indexOf('?') >= 0 ? '&' : '?') + 'lang=' + encodeURIComponent(L === 'hant' ? 'zh-tw' : L);
  }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function buildSeo(L) {
    var c = COPY[L], i = L === 'en' ? 0 : 1;
    var intro = c.intro.replace('href="topics/index.html"', 'href="' + withLang('topics/index.html', L) + '"');
    var h = '<section><h3>' + esc(c.h3) + '</h3><p>' + intro + '</p>';
    for (var g = 0; g < GROUPS.length; g++) {
      var grp = GROUPS[g];
      h += '<h4>' + esc(grp[i]) + '</h4><ul>';
      for (var k = 0; k < grp[2].length; k++) {
        var href = grp[2][k], row = T[href];
        h += '<li><a href="' + withLang(href, L) + '"><strong>' + esc(row[L]) + '</strong></a></li>';
      }
      h += '</ul>';
    }
    return h + '</section>';
  }

  function buildNav(L) {
    var c = COPY[L], i = L === 'en' ? 0 : 1;
    var h = '<h2>' + esc(c.nav) + '</h2><ul>';
    for (var k = 0; k < QUICK.length; k++) {
      var href = QUICK[k];
      var name = k === 0 ? c.quick[0] : T[href][L];
      h += '<li><a href="' + withLang(href, L) + '">' + esc(name) + '</a></li>';
    }
    return h + '</ul>';
  }

  /* 首屏 <html lang> 先是 ja，随后主包才切到 zh-CN；所以必须在第一次改写前
     把中文原文留一份，简体状态一律还原它，繁体则从原文转，避免把日语版再转繁。 */
  /* 原文里的和制汉字（応仁の乱、関ヶ原、廃藩置県…）不在简繁表里，转繁前先归正，
     否则繁体页会留「応仁の亂」这种半日半繁的字。 */
  var JA2TW = { '応': '應', '関': '關', '戦': '戰', '県': '縣', '豊': '豐', '徳': '德', '瀬': '瀨', '沢': '澤', '広': '廣', '円': '圓', '浜': '濱', '桜': '櫻', '戸': '戶', '塩': '鹽', '鉄': '鐵', '駅': '驛', '旧': '舊', '画': '畫', '会': '會', '伝': '傳', '仏': '佛', '経': '經', '続': '續', '総': '總', '発': '發', '変': '變', '実': '實', '対': '對', '説': '說', '読': '讀', '売': '賣', '来': '來', '気': '氣', '数': '數', '単': '單', '当': '當', '国': '國', '図': '圖', '転': '轉', '暦': '曆', '宝': '寶', '剣': '劍', '斎': '齋', '竜': '龍', '黒': '黑', '廃': '廢' };
  /* 整词先换，免得留下「關ヶ原の戰い」这种日文助词 */
  var JA_PHRASE = [
    ['関ヶ原の戦い', '關原之戰'], ['応仁の乱', '應仁之亂'], ['壬申の乱', '壬申之亂'],
    ['承久の乱', '承久之亂'], ['桶狭間の戦い', '桶狹間之戰'], ['長篠の戦い', '長篠之戰'],
    ['本能寺の変', '本能寺之變'], ['文禄・慶長の役', '文祿・慶長之役'], ['戊辰戦争', '戊辰戰爭'],
    ['廃藩置県', '廢藩置縣'], ['関ヶ原', '關原'], ['関所', '關所'], ['瀬田橋', '瀨田橋']
  ];
  function jaFix(h) {
    for (var i = 0; i < JA_PHRASE.length; i++) h = h.split(JA_PHRASE[i][0]).join(JA_PHRASE[i][1]);
    return h.replace(/[\u3040-\u30ff\u4e00-\u9fff]/g, function (ch) {
      return JA2TW[ch] || ch;
    });
  }

  var ORIG = {};

  function recall() {
    ['seo-topics-directory', 'ni-topics-index'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && ORIG[id] === undefined) ORIG[id] = el.innerHTML;
    });
  }

  function restore(id) {
    var el = document.getElementById(id);
    if (!el || ORIG[id] === undefined) return;
    if (el.innerHTML !== ORIG[id]) el.innerHTML = ORIG[id];
    el.dataset.niLang = 'hans';
  }

  function toHant(id) {
    var conv = window.ZH_HANT_CONV;
    var el = document.getElementById(id);
    if (!el || ORIG[id] === undefined) return false;
    if (!conv || typeof conv.toHant !== 'function') return false;
    if (el.dataset.niLang === 'hant') return true;
    try {
      el.innerHTML = conv.toHant(jaFix(ORIG[id]));
      el.dataset.niLang = 'hant';
      return true;
    } catch (e) { return false; }
  }

  function apply() {
    recall();
    var L = lang();
    if (!L) return;

    var seo = document.getElementById('seo-topics-directory');
    var nav = document.getElementById('ni-topics-index');

    if (L === 'hans') {
      restore('seo-topics-directory');
      restore('ni-topics-index');
      return;
    }
    if (L === 'hant') {
      toHant('seo-topics-directory');
      toHant('ni-topics-index');
      return;
    }
    if (seo && seo.dataset.niLang !== L) {
      seo.innerHTML = buildSeo(L);
      seo.dataset.niLang = L;
    }
    if (nav && nav.dataset.niLang !== L) {
      nav.innerHTML = buildNav(L);
      nav.dataset.niLang = L;
    }
  }

  function run() { apply(); requestAnimationFrame(apply); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else { run(); }
  [600, 1600, 3600, 7000, 11000].forEach(function (ms) { setTimeout(apply, ms); });

  var t = 0;
  function later() { clearTimeout(t); t = setTimeout(apply, 220); }
  try {
    if (window.MutationObserver) {
      new MutationObserver(later).observe(document.documentElement, {
        attributes: true, attributeFilter: ['lang', 'data-locale']
      });
    }
  } catch (e) {}

  window.__NI_TOPICS_I18N__ = { apply: apply, table: T };
})();
