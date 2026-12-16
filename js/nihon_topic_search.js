/* 搜索框接通专题图志（v245 / ts3）
 *
 * 主包搜索索引 1003 条：人物 423、地名 178、史事 127、關隘 6、歌枕 24、断代 10……
 * 就是没有那二十二篇考据。搜「专题」「图志」「応仁」只出史事行，文章本身搜不到。
 *
 * 做法：不动主包索引，也不抢它的渲染。等主包把结果行写进 #map-search-results 之后，
 * 按 22 篇的篇名／日文原名／英文名／关键词做子串匹配，把命中的「图志」行补在后面。
 * 主包每次输入都会重写列表、时机不定，所以搜索框非空期间做 400ms 轻轮询补齐。
 * 点自己的行跳专题页（带当前语种）；键盘上下键只在主包没有可选行时接管，
 * 回车永远走我们自己的目标，避开主包按序号取记录的逻辑。
 */
(function () {
  'use strict';
  if (window.__NI_TOPIC_SEARCH__) return;

  /* sub 用 zh / ja / en 三套，避免英文、日文界面里露出另一种语言的字 */
  var TOPICS = [
    { href: 'topics/heian-794.html', zh: '平安时代', ja: '平安時代', en: 'Heian period',
      sub: { zh: '794—1185 · 六十六国与两个政府', ja: '794—1185 · 六十六国と二つの政府', en: '794–1185 · 66 provinces, two governments' },
      kw: '平安 heian 794 断代 时代 遷都' },
    { href: 'topics/kamakura-1185.html', zh: '镰仓时代', ja: '鎌倉時代', en: 'Kamakura period',
      sub: { zh: '1185—1333 · 一色天下与三道裂口', ja: '1185—1333 · 一色の天下と三つの裂け目', en: '1185–1333 · one colour, three cracks' },
      kw: '镰仓 鎌倉 kamakura 1185 断代 时代 幕府 執権' },
    { href: 'topics/muromachi-1333.html', zh: '南北朝室町', ja: '南北朝・室町', en: 'Nanbokuchō & Muromachi',
      sub: { zh: '1333—1467 · 两个朝廷与山城那一格', ja: '1333—1467 · 二つの朝廷と山城の一格', en: '1333–1467 · two courts, one Yamashiro cell' },
      kw: '南北朝 室町 muromachi nanbokucho 1333 断代 时代 建武' },
    { href: 'topics/sengoku-1467.html', zh: '战国', ja: '戦国', en: 'Sengoku',
      sub: { zh: '1467—1603 · 十五块色到一块色', ja: '1467—1603 · 十五色から一色へ', en: '1467–1603 · from 15 colours to 1' },
      kw: '战国 戦国 sengoku 1467 断代 时代 下克上' },
    { href: 'topics/jinshin-672.html', zh: '壬申之乱', ja: '壬申の乱', en: 'Jinshin War',
      sub: { zh: '672 · 吉野脱出与瀬田橋', ja: '672 · 吉野脱出と瀬田橋', en: '672 · escape from Yoshino, Seta bridge' },
      kw: '壬申 壬申之乱 jinshin 672 大海人皇子 天智 弘文' },
    { href: 'topics/jokyu-1221.html', zh: '承久之乱', ja: '承久の乱', en: 'Jōkyū War',
      sub: { zh: '1221 · 三条路与一条河', ja: '1221 · 三つの道と一つの川', en: '1221 · three roads, one river' },
      kw: '承久 承久之乱 jokyu 1221 後鳥羽 宇治川 北条' },
    { href: 'topics/genko-1274.html', zh: '元寇', ja: '元寇', en: 'Mongol invasions',
      sub: { zh: '1274 / 1281 · 博多湾与石垒', ja: '1274 / 1281 · 博多湾と石塁', en: '1274 & 1281 · Hakata bay and the stone wall' },
      kw: '元寇 元军 蒙古 genko 1274 1281 文永 弘安 博多 神風' },
    { href: 'topics/kamakura-1333.html', zh: '镰仓幕府灭亡', ja: '鎌倉幕府滅亡', en: 'Fall of the Kamakura shogunate',
      sub: { zh: '1333 · 相模国镰仓', ja: '1333 · 相模国鎌倉', en: '1333 · Kamakura, Sagami' },
      kw: '镰仓幕府灭亡 滅亡 kamakura 1333 新田义贞 足利 北条高時' },
    { href: 'topics/onin-1467.html', zh: '应仁之乱', ja: '応仁の乱', en: 'Ōnin War',
      sub: { zh: '1467—1477 · 山城国京都', ja: '1467—1477 · 山城国京都', en: '1467–1477 · Kyoto, Yamashiro' },
      kw: '应仁 応仁 应仁之乱 onin 1467 1477 京都 细川 山名' },
    { href: 'topics/okozashima-1560.html', zh: '桶狭间之战', ja: '桶狭間の戦い', en: 'Battle of Okehazama',
      sub: { zh: '1560 · 尾张国爱知郡', ja: '1560 · 尾張国愛知郡', en: '1560 · Aichi, Owari' },
      kw: '桶狭间 桶狭間 okozashima 1560 今川义元 织田信长' },
    { href: 'topics/nagashino-1575.html', zh: '长篠之战', ja: '長篠の戦い', en: 'Battle of Nagashino',
      sub: { zh: '1575 · 三河国設楽郡', ja: '1575 · 三河国設楽郡', en: '1575 · Shitara, Mikawa' },
      kw: '长篠 長篠 nagashino 1575 武田胜赖 铁炮 马防栅' },
    { href: 'topics/honnoji-1582.html', zh: '本能寺之变', ja: '本能寺の変', en: 'Honnō-ji incident',
      sub: { zh: '1582 · 京都一夜与山崎', ja: '1582 · 京都の一夜と山崎', en: '1582 · one night in Kyoto, then Yamazaki' },
      kw: '本能寺 本能寺之变 honnoji 1582 明智光秀 织田信长 山崎' },
    { href: 'topics/bunroku-keicho-1592.html', zh: '文禄庆长之役', ja: '文禄・慶長の役', en: 'Bunroku–Keichō campaigns',
      sub: { zh: '1592—1598 · 肥前国名護屋', ja: '1592—1598 · 肥前国名護屋', en: '1592–1598 · Nagoya, Hizen' },
      kw: '文禄 庆长 文禄庆长之役 bunroku keicho 1592 1598 朝鲜 名护屋 秀吉 唐入り' },
    { href: 'topics/sekigahara-1600.html', zh: '关原之战', ja: '関ヶ原の戦い', en: 'Battle of Sekigahara',
      sub: { zh: '1600 · 美浓国不破郡', ja: '1600 · 美濃国不破郡', en: '1600 · Fuwa, Mino' },
      kw: '关原 関ヶ原 关原之战 sekigahara 1600 德川家康 石田三成' },
    { href: 'topics/taisei-hokan-1867.html', zh: '大政奉还', ja: '大政奉還', en: 'Restoration of imperial rule',
      sub: { zh: '1867 · 山城国京都', ja: '1867 · 山城国京都', en: '1867 · Kyoto, Yamashiro' },
      kw: '大政奉还 奉還 taisei hokan 1867 德川庆喜 二条城 坂本龍馬' },
    { href: 'topics/boshin-1868.html', zh: '戊辰战争', ja: '戊辰戦争', en: 'Boshin War',
      sub: { zh: '1868—69 · 鸟羽伏见到箱馆', ja: '1868—69 · 鳥羽伏見から箱館へ', en: '1868–69 · Toba-Fushimi to Hakodate' },
      kw: '戊辰 戊辰战争 boshin 1868 鸟羽伏见 会津 箱馆 五稜郭' },
    { href: 'topics/haihan-chiken-1871.html', zh: '废藩置县', ja: '廃藩置県', en: 'Abolition of domains',
      sub: { zh: '1871 · 二百六十一藩到四十七县', ja: '1871 · 二百六十一藩から四十七県へ', en: '1871 · 261 domains to 47 prefectures' },
      kw: '废藩置县 廃藩置県 haihan chiken 1871 藩 县 府县' },
    { href: 'topics/oda-nobunaga.html', zh: '织田信长行迹', ja: '織田信長行跡', en: 'Oda Nobunaga: itinerary',
      sub: { zh: '1534—1582 · 从尾張一国到本能寺', ja: '1534—1582 · 尾張一国から本能寺へ', en: '1534–1582 · from one province to Honnō-ji' },
      kw: '织田信长 織田信長 oda nobunaga 行迹 1560 1582' },
    { href: 'topics/tokugawa-ieyasu.html', zh: '德川家康行迹', ja: '徳川家康行跡', en: 'Tokugawa Ieyasu: itinerary',
      sub: { zh: '1543—1616 · 从图上找不到到只剩他一色', ja: '1543—1616 · 地図に無い所から一色だけ残るまで', en: '1543–1616 · from off the map to the only colour left' },
      kw: '德川家康 徳川家康 tokugawa ieyasu 行迹 关原 江户 1600' },
    { href: 'topics/hideyoshi-1537.html', zh: '丰臣秀吉行迹', ja: '豊臣秀吉行跡', en: 'Toyotomi Hideyoshi: itinerary',
      sub: { zh: '1537—1598 · 从名单里没有这一栏到一色盖住全国', ja: '1537—1598 · 名簿に欄が無い所から全国一色まで', en: '1537–1598 · from no entry to one colour over Japan' },
      kw: '丰臣秀吉 豊臣秀吉 toyotomi hideyoshi 行迹 秀吉 1598' },
    { href: 'topics/passes.html', zh: '关所与峠', ja: '関所と峠', en: 'Passes and checkpoints',
      sub: { zh: '676—1869 · 十八处卡住道路的地方', ja: '676—1869 · 道を塞ぐ十八か所', en: '676–1869 · 18 places that pinched the roads' },
      kw: '关所 关隘 峠 关所与峠 passes 十八处 三关 铃鹿 不破 爱发 箱根' },
    { href: 'topics/routes.html', zh: '行脚与歌枕', ja: '行脚と歌枕', en: 'Travel routes and utamakura',
      sub: { zh: '1144—1689 · 三条路线与八处歌枕', ja: '1144—1689 · 三つの道と八つの歌枕', en: '1144–1689 · three routes, eight utamakura' },
      kw: '行脚 歌枕 奥之细道 routes 芭蕉 西行 三条路线' },
    { href: 'topics/index.html', zh: '专题图志索引', ja: '図志索引', en: 'Topic pages index',
      sub: { zh: '二十二篇考据 · 按体裁分五入口', ja: '二十二篇・五つの入口', en: '22 essays in five groups' },
      kw: '专题 图志 专题图志 考据 topic pages index 索引 目録' }
  ];

  var TAG = { zh: '图志', 'zh-tw': '圖志', ja: '図志', en: 'Topic' };
  var HEAD = { zh: '图志 · 篇', 'zh-tw': '圖志 · 篇', ja: '図志・篇', en: 'Topic page' };

  function lang() {
    var l = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (l.indexOf('zh-hant') === 0 || l.indexOf('zh-tw') === 0) return 'zh-tw';
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('en') === 0) return 'en';
    return (document.documentElement.dataset.locale || 'zh').toLowerCase();
  }

  function hant(s) {
    var conv = window.ZH_HANT_CONV;
    if (conv && typeof conv.toHant === 'function') { try { return conv.toHant(s); } catch (e) {} }
    return s;
  }

  function norm(s) {
    s = String(s || '').toLowerCase().replace(/[\s\u3000·・,，。.]/g, '');
    var conv = window.ZH_HANT_CONV;
    if (conv && typeof conv.toHans === 'function') { try { s = conv.toHans(s); } catch (e) {} }
    return s;
  }

  function title(t, L) {
    if (L === 'ja') return t.ja;
    if (L === 'en') return t.en;
    if (L === 'zh-tw') return hant(t.zh);
    return t.zh;
  }
  function subtitle(t, L) {
    if (L === 'ja') return t.sub.ja;
    if (L === 'en') return t.sub.en;
    if (L === 'zh-tw') return hant(t.sub.zh);
    return t.sub.zh;
  }

  function match(q) {
    var nq = norm(q);
    if (nq.length < 2) return [];
    var out = [];
    for (var i = 0; i < TOPICS.length && out.length < 3; i++) {
      var t = TOPICS[i];
      var hay = norm([t.zh, t.ja, t.en, t.sub.zh, t.sub.ja, t.sub.en, t.kw].join(' '));
      if (hay.indexOf(nq) >= 0) out.push(t);
    }
    return out;
  }

  var list = null, active = -1, timer = 0;

  function searchBox() {
    return document.getElementById('inp-map-search') ||
           document.querySelector('input[type="search"]') ||
           document.querySelector('input#search-input');
  }
  function getList() { return document.getElementById('map-search-results'); }
  function rows() { return list ? list.querySelectorAll('li[data-ni-topic]') : []; }
  function mainRows() {
    if (!list) return [];
    var all = list.querySelectorAll('li:not([data-ni-topic])'), out = [];
    for (var i = 0; i < all.length; i++) if (all[i].querySelector('.sr-main')) out.push(all[i]);
    return out;
  }

  function clear() {
    if (!list) return;
    var rs = rows();
    for (var i = 0; i < rs.length; i++) rs[i].parentNode.removeChild(rs[i]);
    var hidden = list.querySelectorAll('li[data-ni-hidden]');
    for (var j = 0; j < hidden.length; j++) { hidden[j].style.display = ''; hidden[j].removeAttribute('data-ni-hidden'); }
    list.removeAttribute('data-ni-topic-sig');
    active = -1;
  }

  function render() {
    var input = searchBox();
    list = getList();
    if (!input || !list) return;
    var hits = match(input.value || '');
    if (!hits.length) { clear(); return; }

    var L = lang(), tag = TAG[L] || TAG.zh;
    var sig = hits.map(function (t) { return t.href; }).join('|') + '#' + L;
    if (list.dataset.niTopicSig === sig && rows().length === hits.length) return;
    clear();
    list.dataset.niTopicSig = sig;

    for (var i = 0; i < hits.length; i++) {
      var t = hits[i];
      var li = document.createElement('li');
      li.setAttribute('data-ni-topic', t.href);
      li.setAttribute('role', 'option');
      li.setAttribute('title', HEAD[L] || HEAD.zh);
      li.innerHTML = '<div><span class="sr-main"></span><span class="sr-sub"></span></div>' +
        '<span class="sr-tag" data-bucket="topic"></span>';
      li.querySelector('.sr-main').textContent = title(t, L);
      li.querySelector('.sr-sub').textContent = subtitle(t, L);
      li.querySelector('.sr-tag').textContent = tag;
      list.appendChild(li);
    }
    /* 主包只剩「继续输入 / 未找到」这类占位行时，把那行收起来，别和真结果并排 */
    var others = list.querySelectorAll('li:not([data-ni-topic])');
    for (var k = 0; k < others.length; k++) {
      if (!others[k].querySelector('.sr-main') && others[k].textContent.trim()) {
        others[k].style.display = 'none';
        others[k].setAttribute('data-ni-hidden', '1');
      }
    }
    if (!mainRows().length) { active = 0; paint(); }
  }

  function paint() {
    var rs = rows();
    for (var i = 0; i < rs.length; i++) rs[i].classList.toggle('is-active', i === active);
  }

  function go(t) {
    var L = lang();
    location.href = t.href + (L && L !== 'zh' ? '?lang=' + encodeURIComponent(L) : '');
  }

  function stopWatch() {
    if (timer) { clearInterval(timer); timer = 0; }
    list = getList();
    clear();
  }

  /* 主包重写列表的时机不定，所以搜索框非空期间做一次轻轮询补齐 */
  function watch() {
    if (timer) return;
    timer = setInterval(function () {
      var input = searchBox();
      if (!input || !input.value || document.activeElement !== input) { stopWatch(); return; }
      render();
    }, 400);
  }

  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!el || el.tagName !== 'INPUT' || el.type !== 'search') return;
    setTimeout(render, 50);
    watch();
  }, true);

  document.addEventListener('click', function (ev) {
    var li = ev.target.closest ? ev.target.closest('li[data-ni-topic]') : null;
    if (!li) return;
    ev.preventDefault();
    ev.stopPropagation();
    for (var i = 0; i < TOPICS.length; i++) {
      if (TOPICS[i].href === li.getAttribute('data-ni-topic')) { go(TOPICS[i]); return; }
    }
  }, true);

  document.addEventListener('keydown', function (ev) {
    var el = ev.target;
    if (!el || el.tagName !== 'INPUT' || el.type !== 'search') return;
    list = getList();
    var rs = rows();
    if (!rs.length) return;
    if (ev.key === 'Enter' && active >= 0 && active < rs.length) {
      ev.preventDefault();
      ev.stopPropagation();
      for (var i = 0; i < TOPICS.length; i++) {
        if (TOPICS[i].href === rs[active].getAttribute('data-ni-topic')) { go(TOPICS[i]); return; }
      }
    } else if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && !mainRows().length) {
      ev.preventDefault();
      ev.stopPropagation();
      active = ev.key === 'ArrowDown' ? Math.min(active + 1, rs.length - 1) : Math.max(active - 1, 0);
      paint();
    }
  }, true);

  window.__NI_TOPIC_SEARCH__ = { topics: TOPICS, match: match, render: render, watch: watch };
})();
