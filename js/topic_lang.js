/* 专题页承接语种（v243 / tl1）
 *
 * 专题页正文只有中文一份（这是既定编辑口径：中文行文，保留日文原名的和字）。
 * 但从日文、英文、繁体地图点进专题页的人，会落在 <html lang="zh-CN"> 的纯中文页，
 * 页内「打开 1467 年地图」返回的又是中文默认站——语言的上下文到这里就断了。
 *
 * 这个脚本不改正文，也不谎报语言（lang 仍然如实写 zh-CN），只做两件事：
 *   1. 把页面里的地图链接、专题页之间的链接都带上 lm 记下的语种，回地图时语言不丢；
 *   2. 在正文顶上放一条极窄的说明条：本文为中文，另有同语种地图入口。
 * 语种来源：本页 ?lang= → 来源页（referrer）的 ?lang= → 无（则什么都不做）。
 */
(function () {
  'use strict';
  if (window.__NI_TOPIC_LANG__) return;
  window.__NI_TOPIC_LANG__ = 1;

  var OK = { ja: 1, en: 1, 'zh-tw': 1, zh: 1, 'zh-hant': 1 };

  function pick(u) {
    if (!u) return '';
    var m = /[?&]lang=([^&#]+)/.exec(u);
    if (!m) return '';
    var v = decodeURIComponent(m[1]).toLowerCase();
    if (v === 'zh-hant') v = 'zh-tw';
    return OK[v] ? v : '';
  }

  var L = pick(location.search);
  if (!L) { try { L = pick(document.referrer); } catch (e) {} }

  function addLang(href) {
    if (!href || href.charAt(0) === '#') return href;
    if (/^(mailto:|javascript:|tel:|data:)/i.test(href)) return href;
    if (/^[a-z]+:\/\//i.test(href) && href.indexOf(location.host) < 0) return href;
    var hash = '', i = href.indexOf('#');
    if (i >= 0) { hash = href.slice(i); href = href.slice(0, i); }
    var q = '', j = href.indexOf('?');
    if (j >= 0) { q = href.slice(j + 1); href = href.slice(0, j); }
    if (!/(^|\/)(\.\.\/?|index\.html)?$|\.html$/.test(href)) return href + (q ? '?' + q : '') + hash;
    if (/(^|&)lang=/.test(q)) return href + (q ? '?' + q : '') + hash;
    return href + '?' + (q ? q + '&' : '') + 'lang=' + encodeURIComponent(L) + hash;
  }

  function relink() {
    var as = document.querySelectorAll('a[href]');
    for (var i = 0; i < as.length; i++) {
      var a = as[i], h = a.getAttribute('href');
      if (!h) continue;
      if (!/^(\.\.\/|\.\.$|index\.html|[a-z0-9_-]+\.html)/i.test(h)) continue;
      var nh = addLang(h);
      if (nh !== h) a.setAttribute('href', nh);
    }
  }

  var BAR = {
    ja: { text: '本文は中国語（簡体字）で書かれています。', links: [['日本語の地図', '../?lang=ja'], ['English atlas', '../?lang=en'], ['繁體地圖', '../?lang=zh-tw']] },
    en: { text: 'This article is written in Chinese; the atlas itself is available in four languages.', links: [['English atlas', '../?lang=en'], ['日本語の地図', '../?lang=ja'], ['繁體地圖', '../?lang=zh-tw']] },
    'zh-tw': { text: '本文以簡體中文撰寫，地圖可切換繁體。', links: [['繁體地圖', '../?lang=zh-tw'], ['日本語の地図', '../?lang=ja'], ['English atlas', '../?lang=en']] }
  };

  function bar() {
    var spec = BAR[L];
    if (!spec || document.querySelector('.ni-tl-bar')) return;
    var st = document.createElement('style');
    st.textContent =
      '.ni-tl-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 20px;' +
      'padding:9px 12px;border:1px solid var(--line,rgba(43,38,34,.14));border-radius:10px;' +
      'background:rgba(255,252,246,.66);font-size:12.5px;line-height:1.7;color:var(--ink2,#5d554c)}' +
      '.ni-tl-bar b{font-weight:400;color:var(--muted,#8d847a)}' +
      '.ni-tl-bar a{color:var(--ink2,#5d554c);text-decoration:none;border-bottom:1px solid var(--line,rgba(43,38,34,.14));white-space:nowrap}' +
      '.ni-tl-bar a:hover{color:var(--vermilion,#b5452f);border-color:var(--vermilion,#b5452f)}';
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.className = 'ni-tl-bar';
    d.innerHTML = '<b>' + spec.text + '</b>' + spec.links.map(function (p) {
      return '<a href="' + p[1] + '" hreflang="' + (p[1].indexOf('ja') > 0 ? 'ja' : p[1].indexOf('en') > 0 ? 'en' : 'zh-Hant') + '">' + p[0] + '</a>';
    }).join('');
    var wrap = document.querySelector('.wrap') || document.body;
    var first = wrap.firstElementChild;
    wrap.insertBefore(d, first || null);
  }

  function run() {
    if (!L || L === 'zh') return;
    relink();
    bar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
  else run();
  window.__NI_TOPIC_LANG__ = { lang: L, addLang: addLang, run: run };
})();
