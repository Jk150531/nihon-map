/* nihon_layer_lang.js —— 图层菜单文案按语言整表重写（v223 / ll1）
   问题：主包 applyLocale() 里给图层开关写的是中国本土口径的兜底值——
   「关河丝路」（本站这层装的是港口）「山川水系」（这层是地形）「现代省界 / 现代省名」（日本是县）。
   简体有 zh 字典兜住一部分，繁体没有对应字典，于是繁中界面直接显示
   「關河絲路」「山川水系」「現代省界」「鉄道」「隣國」——既是错词，也混着日文写法。
   这里不改主包：boot 与每次切语言后，按 data-locale 把 13 个标签 + 2 个分组抬头
   + 两张开关 chip 的 title 重写一遍。纯字符串，无新增请求、无绘制。 */
(function () {
  'use strict';
  if (window.__NI_LAYER_LANG__) return;
  window.__NI_LAYER_LANG__ = 1;

  var T = {
    'lbl-polities': { ja: '国・勢力', zh: '历史疆域', hant: '歷史疆域', en: 'Realms' },
    'lbl-prefectures': { ja: '行政区画', zh: '州道政区', hant: '州道政區', en: 'Provinces' },
    'lbl-settlements': { ja: '国府・港', zh: '古地名', hant: '古地名', en: 'Capitals & ports' },
    'lbl-corridors': { ja: '港', zh: '港口', hant: '港口', en: 'Ports' },
    'lbl-milestones': { ja: '事件', zh: '重大事件', hant: '重大事件', en: 'Events' },
    'lbl-railway': { ja: '鉄道', zh: '铁路', hant: '鐵路', en: 'Railways' },
    'lbl-terrain-chk': { ja: '地形', zh: '地形', hant: '地形', en: 'Terrain' },
    'lbl-rivers': { ja: '河川', zh: '河流', hant: '河川', en: 'Rivers' },
    'lbl-provinces': { ja: '都道府県', zh: '现代县界', hant: '現代縣界', en: 'Prefectures' },
    'lbl-prov-names': { ja: '県名', zh: '现代县名', hant: '現代縣名', en: 'Pref. names' },
    'lbl-neighbors': { ja: '隣国', zh: '邻国', hant: '鄰國', en: 'Neighbours' },
    'txt-layer-grp-hist': { ja: '歴史地図の要素', zh: '历史舆图要素', hant: '歷史輿圖要素', en: 'Historical map' },
    'txt-layer-grp-mod': { ja: '地形と現代の参照', zh: '地形与现代参照', hant: '地形與現代參照', en: 'Terrain & modern' }
  };
  /* 开关 chip 的 title（主包把港口 chip 写成「长城·大运河·丝绸之路」） */
  var TIP = {
    'chk-corridors': {
      ja: '各時代の主要港（港湾と年代はクリックで）',
      zh: '各时代重要港口（点开看港湾与年代）',
      hant: '各時代重要港口（點開看港灣與年代）',
      en: 'Major ports of each era (click a port for harbour and dates)'
    },
    'chk-railway': {
      ja: '明治期の鉄道（1872–1911、開業年で表示）',
      zh: '明治时期铁路（1872–1911，按开业年显示）',
      hant: '明治時期鐵路（1872–1911，按開業年顯示）',
      en: 'Meiji railways (1872–1911, shown by opening year)'
    }
  };

  /* 语言取值的坑：运行时点「繁」不会改 data-locale（一直停在 zh），只把 <html lang> 改成 zh-Hant；
     而 ?lang=ja 时主包又把 lang 写成 zh-CN、只留 data-locale=ja。
     所以先认 lang 的 zh-Hant，再认 data-locale，最后才看 lang。 */
  function mode() {
    var lg = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    var dl = (document.documentElement.getAttribute('data-locale') || '').toLowerCase();
    if (lg === 'zh-hant' || dl === 'zh-tw' || dl === 'zh-hk' || dl === 'zh-mo' || dl === 'zh-hant') return 'hant';
    if (dl === 'en') return 'en';
    if (dl === 'zh') return 'zh';
    if (dl === 'ja') return 'ja';
    if (lg.indexOf('zh') === 0) return 'zh';
    if (lg.indexOf('en') === 0) return 'en';
    return 'ja';
  }

  function applyTips() {
    var m = mode(), id, n, want, changed = 0;
    for (id in TIP) {
      n = document.getElementById(id);
      if (!n || !n.parentElement) continue;
      want = TIP[id][m];
      if (want && n.parentElement.title !== want) { n.parentElement.title = want; changed++; }
    }
    return changed;
  }
  function apply() {
    var m = mode(), changed = 0, id, n, want;
    for (id in T) {
      n = document.getElementById(id);
      if (!n) continue;
      want = T[id][m];
      if (want && n.textContent !== want) { n.textContent = want; changed++; }
    }
    return changed + applyTips();
  }

  /* 字典（英/繁）异步到货后主包会再跑一次 applyLocale，单拍补写会被盖掉，按多拍兜住 */
  var SEQ = [80, 400, 900, 1600, 2600, 4200];
  var timer = null;
  function burst() {
    for (var i = 0; i < SEQ.length; i++) setTimeout(apply, SEQ[i]);
  }

  function boot() {
    if (!document.getElementById('layers-popover')) { setTimeout(boot, 300); return; }
    apply();
    try {
      new MutationObserver(burst).observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
    } catch (e) {}
    /* 手动点语言切换钮时也补写（切语言后主包可能不再改 lang 属性值） */
    ['act-locale', 'act-locale-hant'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { setTimeout(burst, 30); });
    });
    /* 换年时港口层会把 chip 的 title 写回简中，这里盯住 title 属性即时补正（只改 title，相等即跳过） */
    var pop = document.getElementById('layers-popover');
    if (pop) {
      try {
        new MutationObserver(function () { applyTips(); })
          .observe(pop, { attributes: true, attributeFilter: ['title'], subtree: true });
      } catch (e) {}
    }
    /* 前 12 秒每 600ms 补一拍，等主包与字典全部落位后停手 */
    var n = 0;
    timer = setInterval(function () {
      apply();
      if (++n > 20) { clearInterval(timer); timer = null; }
    }, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
