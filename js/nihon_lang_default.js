/* 首访语言：按浏览器语言决定界面语言，并记住用户手动选择
 * 旧逻辑 wantLang() 默认 ja：中文用户第一次进来永远看到日文界面。
 * 本层在应用启动后自检一次，必要时原地切语言（不整页跳转）。
 */
(function () {
  'use strict';
  if (window.__NI_LANG_DEFAULT__) return;
  window.__NI_LANG_DEFAULT__ = 1;

  var KEY = 'ni-lang-pref';

  function stored() {
    try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }

  /* 本次导航「最初的」地址：应用启动时会把 lang 改写进地址栏，
     所以 location.search 已经不是用户点进来时的那一个；
     navigation timing 里的 name 才是原始 URL。 */
  function initialUrl() {
    try {
      var n = performance.getEntriesByType('navigation')[0];
      if (n && n.name) return n.name;
    } catch (e) {}
    return location.href;
  }

  function pick() {
    /* 优先级：手动选择 > 地址参数 > 浏览器语言 > 其它落简体
       地址参数优先：分享出去的 ?lang=ja / ?lang=zh 链接在任何浏览器里都要保持原语言；
       地址里的 lang 也始终等于界面当前语言（下面 keepUrl 维持），刷新不会变味。 */
    var p = stored();
    if (p) return p;
    var q = /[?&]lang=(ja|en|zh|zh-tw)/.exec(initialUrl());
    if (q) return q[1];
    var n = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (n.indexOf('zh') === 0) return 'zh';
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('en') === 0) return 'en';
    return 'zh';                        /* 其它语言默认简体：站点面向中文读者 */
  }

  /* 预对齐：在应用启动之前先把 lang 写进地址栏。
     应用自己的启动判据只看 ?lang=，没有参数就当日语起，日语层把日文烧进 DOM 之后
     再切中文只能整页重载一次（实测每次进站多一整轮 800KB 解码 + 首屏重绘）。
     这里在 app bundle 执行前改好参数（replaceState，不导航），应用直接按目标语言起来。 */
  function prealign() {
    try {
      var want = pick();
      var u = new URL(location.href);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
      if (u.searchParams.get('lang') === want) return;
      u.searchParams.set('lang', want);
      history.replaceState(history.state || null, '', u.toString());
    } catch (e) { /* 忽略 */ }
  }
  prealign();

  /* 收尾层：桌面重复阶段卡片 / 英文模式未译人物列表 / 日语残留简体字 */
  (function () {
    if (document.getElementById('nihon-polish-loader')) return;
    var s = document.createElement('script');
    s.id = 'nihon-polish-loader';
    s.src = 'js/nihon_polish.js?v=po3';
    s.async = false;
    (document.head || document.documentElement).appendChild(s);
  })();

  /* 日语层留下的固定文案，切中文后补正 */
  function patchText() {
    var map = {
      'lbl-locale': '简',
      'lbl-reset-camera': '复位视图',
      'lbl-toggle-pane': '史志',
      'lbl-poem-quiz': '俳句 · 接句',
      'txt-bio-heading': '人物 · 略传'
    };
    for (var k in map) {
      var e = document.getElementById(k);
      if (e && e.textContent.trim() !== map[k]) e.textContent = map[k];
    }
    var c = document.getElementById('act-mobile-chronicle');
    if (c) {
      var t = c.textContent || '';
      if (t.indexOf('編年') === 0) c.textContent = t.replace('編年', '史志·事件');
    }
  }

  /* 地址栏的 lang 要和实际界面一致，否则应用里按 URL 读语言的层会反手改回去 */
  function syncUrl(code) {
    try {
      var u = new URL(location.href);
      if (u.searchParams.get('lang') === code) return;
      u.searchParams.set('lang', code);
      history.replaceState(null, '', u.toString());
    } catch (e) { /* 忽略 */ }
  }


  /* 中文残留（切回日/英时补正底部编年条） */
  function patchBack(code) {
    /* 从中文态切英语时，几个只被中文补丁碰过的按钮不会自动还原成英文，手动对齐 */
    if (code === 'en') {
      var en = { 'lbl-locale': 'EN', 'lbl-reset-camera': 'Reset', 'lbl-toggle-pane': 'Info', 'lbl-poem-quiz': 'Haiku · Renga' };
      for (var k2 in en) {
        var e2 = document.getElementById(k2);
        if (e2 && e2.textContent.trim() !== en[k2]) e2.textContent = en[k2];
      }
    }
    var c = document.getElementById('act-mobile-chronicle');
    if (!c) return;
    var t = c.textContent || '';
    var want = code === 'en' ? 'Chronicle' : '編年';
    if (t.indexOf('史志') === 0) c.textContent = t.replace(/史志\s*[·・]?\s*事件/, want);
  }

  function toZhLocal() {
    try {
      if (typeof window.__NIHON_RESTORE_ZH__ === 'function') {
        try { window.__NIHON_RESTORE_ZH__(); } catch (e1) { /* 忽略 */ }
      }
      var a = window.atlasApp;
      if (a) {
        try { a.locale = 'zh'; } catch (e2) { /* 忽略 */ }
        if (typeof a.applyLocale === 'function') a.applyLocale('zh');
      }
      var de = document.documentElement;
      de.setAttribute('data-locale', 'zh');
      de.lang = 'zh-CN';
      patchText();
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', 'zh');
        history.replaceState(null, '', u.toString());
      } catch (e3) { /* 忽略 */ }
      [1200, 3000, 6000].forEach(function (ms) {
        setTimeout(function () {
          if (document.documentElement.getAttribute('data-locale') === 'zh') patchText();
        }, ms);
      });
      return true;
    } catch (e) { return false; }
  }

  function apply() {
    var de = document.documentElement;
    var want = pick();
    var cur = de.getAttribute('data-locale') || '';
    if (cur === want) { syncUrl(want); return true; }

    var a = window.atlasApp;
    if (!a || typeof a.applyLocale !== 'function') return false;

    if (want === 'zh') {
      if (typeof window.__NI_TO_ZH__ === 'function') {
        try { if (window.__NI_TO_ZH__() !== false) return true; } catch (e) { /* 走本地实现 */ }
      }
      return toZhLocal();
    }
    /* 从日语直接切英语时，日语层的 setMode 会整页重载（日语烧进数据里，怕残留）。
       先原地退回中文把 data-locale 从 ja 摘掉，再切英语，就走「原地切换」那条路。 */
    if (want === 'en') {
      try { toZhLocal(); } catch (e0) { /* 忽略 */ }
      cur = de.getAttribute('data-locale') || '';
    }
    if (typeof window.__NIHON_SETMODE__ === 'function') {
      try {
        if (window.__NIHON_SETMODE__(want) !== false) {
          syncUrl(want);
          patchBack(want);
          [1200, 3000, 6000].forEach(function (ms) {
            setTimeout(function () {
              if (document.documentElement.getAttribute('data-locale') === want) patchBack(want);
            }, ms);
          });
          return true;
        }
        return false;
      } catch (e) { return false; }
    }
    return false;
  }

  function tryApply(n) {
    if (apply()) return;
    if (n > 0) setTimeout(function () { tryApply(n - 1); }, 600);
  }

  /* 用户手动点语言菜单时记下选择，下次直接按选择走
     （用 pointerdown + click 双挂 window 捕获阶段：菜单若在 pointerup 里关闭/拦截，也能记到） */
  function onPick(ev) {
    var t = ev.target;
    var it = t && t.closest ? t.closest('#locale-menu .locale-item') : null;
    if (!it) return;
    var code = it.getAttribute('data-lang') || it.getAttribute('data-locale') || '';
    if (!code) {
      var tx = (it.textContent || '').trim();
      if (tx.indexOf('简') >= 0) code = 'zh';
      else if (tx.toUpperCase().indexOf('EN') >= 0) code = 'en';
      else code = 'ja';
    }
    try { localStorage.setItem(KEY, code); } catch (e) { /* 忽略 */ }
    if (code === 'en') [400, 1200, 2600].forEach(function (ms) { setTimeout(function () { try { enDisclaimer(); } catch (e2) {} }, ms); });
  }
  try {
    window.addEventListener('pointerdown', onPick, true);
    window.addEventListener('click', onPick, true);
  } catch (e) { document.addEventListener('click', onPick, true); }

  /* 应用自身在启动后还会把 lang 写回地址（它按 data-locale 的编码写，日语写成 en），
     导致「?lang=ja 进来、刷新变英文」。界面已经落在目标语言时，把地址纠正回来。 */
  function keepUrl() {
    var de = document.documentElement;
    var want = pick();
    if ((de.getAttribute('data-locale') || '') === want) syncUrl(want);
  }

  function boot() { tryApply(10); [400, 1500, 3500].forEach(function (t) { setTimeout(keepUrl, t); }); }
  try { window.addEventListener('pageshow', function () { setTimeout(keepUrl, 300); }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 1800);

  /* 英文模式下页脚/免责声明仍是中文：主包只带了日语译文，英文没有对应词条。
     这里按中文前缀原地替换整段文字，只动 chronicle-pane 里的免责区，不碰其它文本。 */
  var EN_DISC = [
    ['本站为独立的日本历史地图项目',
      'This is an independent historical atlas of Japan. The code framework follows DeanChensj / jiangshan-map ' +
      '(GNU GPL-3.0) and is released under GPL-3.0. Province and old-county boundaries are processed from the ' +
      '"Old Province / Old County Boundary Dataset" (CODH) and the "Bakumatsu-Meiji Topographic Boundary Data" ' +
      '(National Institutes for the Humanities), provided under CC BY-NC 4.0 with attribution kept in the footer; ' +
      'commercial use requires separate permission from NIHU. Terrain elevation comes from AWS Open Data ' +
      'Terrain Tiles (SRTM / GMTED2010 / ETOPO composites) under their respective open licences.'],
    ['令制国界为',
      'Province boundaries are derived from the "Old Province / Old County Boundary Dataset" and shown as ' +
      'historical administrative indications, not as modern surveyed borders. Relief shading uses public ' +
      'elevation data from AWS Terrain Tiles (SRTM / GMTED / ETOPO composite).'],
    ['地形晕渲据 AWS',
      'Relief shading uses AWS Open Data Terrain Tiles (SRTM / GMTED2010 / ETOPO composite). All boundaries ' +
      'are indicative reconstructions based on historical sources and must not be used as authoritative or ' +
      'survey evidence.'],
    ['地形高程取自',
      'Terrain elevation comes from AWS Open Data Terrain Tiles under their respective open licences.']
  ];

  function enDisclaimer() {
    var de = document.documentElement;
    if ((de.getAttribute('data-locale') || '') !== 'en') return;
    var roots = document.querySelectorAll('#chronicle-pane .disclaimer-box, #chronicle-pane #txt-disclaimer, #txt-disclaimer');
    if (!roots.length) return;
    for (var r = 0; r < roots.length; r++) {
      var w = document.createTreeWalker(roots[r], NodeFilter.SHOW_TEXT);
      var hit = [];
      while (w.nextNode()) {
        var n = w.currentNode, t = (n.nodeValue || '').trim();
        if (!t) continue;
        for (var i = 0; i < EN_DISC.length; i++) {
          if (t.indexOf(EN_DISC[i][0]) === 0) { hit.push([n, EN_DISC[i][1]]); break; }
        }
      }
      for (var k = 0; k < hit.length; k++) hit[k][0].nodeValue = hit[k][1];
    }
  }

  function watchEn() {
    enDisclaimer();
    var pane = document.getElementById('chronicle-pane');
    if (!pane || pane.__niEnWatched) return;
    pane.__niEnWatched = 1;
    var t = 0;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(enDisclaimer, 60);
    }).observe(pane, { childList: true, subtree: true });
  }
  [600, 1500, 3200, 6500].forEach(function (ms) { setTimeout(watchEn, ms); });

  /* 地图上东亚其它政权的标签，主包只翻了一部分（同一个政权两种写法：三国・中国 / 三国・Korea），
     英文下把剩下的几个汉字标签按表替换掉。只认整串精确匹配，不动别的文字。 */
  var EN_LABEL = {
    '東晋・中国': 'Eastern Jin · China',
    '三国・中国': 'Three Kingdoms · China',
    '三国・朝鮮': 'Three Kingdoms · Korea',
    '清・中国': 'Qing · China',
    '宋・中国': 'Song · China',
    '明・中国': 'Ming · China',
    '唐・中国': 'Tang · China'
  };

  function enLabels() {
    var de = document.documentElement;
    if ((de.getAttribute('data-locale') || '') !== 'en') return;
    var svg = document.getElementById('atlas-svg');
    if (!svg) return;
    var w = document.createTreeWalker(svg, NodeFilter.SHOW_TEXT);
    var hit = [];
    while (w.nextNode()) {
      var n = w.currentNode, t = (n.nodeValue || '').trim();
      if (!t || !EN_LABEL[t]) continue;
      hit.push([n, EN_LABEL[t]]);
    }
    for (var i = 0; i < hit.length; i++) hit[i][0].nodeValue = hit[i][1];
  }

  function watchLabels() {
    enLabels();
    var svg = document.getElementById('atlas-svg');
    if (!svg || svg.__niLblWatched) return;
    svg.__niLblWatched = 1;
    var t = 0;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(enLabels, 120);
    }).observe(svg, { childList: true, subtree: true, characterData: true });
  }
  [800, 2000, 4000, 8000].forEach(function (ms) { setTimeout(watchLabels, ms); });

  try {
    document.addEventListener('click', function (ev) {
      var t2 = ev.target;
      if (t2 && t2.closest && t2.closest('.disclaimer-box')) setTimeout(enDisclaimer, 80);
    }, true);
  } catch (e) {}
})();
