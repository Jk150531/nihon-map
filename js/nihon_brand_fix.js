/* 站名收尾（v236 / bf1）
 *
 * 两处把本站写成了另一个项目：
 *   1) 分享卡片 og:title / twitter:title 结尾挂着「· 江山时序」（英文是
 *      「· Jiangshan Historical Atlas of China」），而 og:site_name 明明是本名
 *      「大八洲図譜 · 歴史地図年表」。微信、X、Telegram 抓到的就是这行。
 *   2) 地图 <svg id="atlas-svg"> 的无障碍标签被主包写成「中国历史地图」/「中國歷史地圖」/
 *      「Historical Atlas of China」，读屏和搜索引擎据此认为这是中国地图。
 *
 * 第三处（v237）：繁体界面的分享标题与简介只繁化了一半——「倭國历史地图…疆域政区」
 * 「歷史」的「历」、「政区」的「区」都还是简体。主包拼装时用了只覆盖部分字的映射。
 *
 * 主包每换一年都会重写这些 meta，所以这里跟着改：先按语种取后缀，再挂观察器补写。
 * 只认这两类字符串，别的一律不碰（外链热区里那个「江山时序」是站外链接，保留）。
 */
(function () {
  'use strict';
  if (window.__NI_BRAND__) return;
  window.__NI_BRAND__ = 1;

  function loc() {
    var de = document.documentElement;
    var h = (de.getAttribute('lang') || '').toLowerCase();
    if (h === 'zh-hant' || h === 'zh-tw' || h === 'zh-hk' || h === 'zh-mo') return 'hant';
    var d = (de.getAttribute('data-locale') || '').toLowerCase();
    if (d === 'zh-tw' || d === 'zh-hk' || d === 'zh-mo' || d === 'hant') return 'hant';
    if (d === 'zh') return 'zh';
    if (d === 'ja') return 'ja';
    if (d === 'en') return 'en';
    if (h.indexOf('zh') === 0) return 'zh';
    if (h.indexOf('ja') === 0) return 'ja';
    if (h.indexOf('en') === 0) return 'en';
    return '';
  }

  var SUFFIX = { zh: '大八洲図譜', hant: '大八洲図譜', ja: '大八洲図譜', en: 'Provinces of Japan' };

  var LABEL = {
    zh: '日本历史地图',
    hant: '日本歷史地圖',
    ja: '日本歴史地図',
    en: 'Historical Atlas of Japan'
  };

  /* 旧站名各种写法：中英、前后空格、以及前面还带着「·」或「 - 」的情况 */
  var OLD = [
    /\s*[·・]\s*江山时序/g,
    /\s*[·・]\s*Jiangshan Historical Atlas of China/g,
    /\s*[·・]\s*Jiangshan Atlas of China/g,
    /\s*[|｜]\s*江山时序/g
  ];

  /* 繁体：借 zh_hant.js 的 toHant（zh-tw 首屏已具备；没有就先按原文写，下一拍再转） */
  function hant(s) {
    if (!s) return s;
    try {
      if (window.ZH_HANT_CONV && window.ZH_HANT_CONV.toHant) return window.ZH_HANT_CONV.toHant(s);
    } catch (e) {}
    return s;
  }

  function cleanTitle(s) {
    if (!s) return s;
    var out = s;
    for (var i = 0; i < OLD.length; i++) out = out.replace(OLD[i], '');
    return out;
  }

  function fixTitle(meta, L) {
    if (!meta) return;
    var cur = meta.getAttribute('content') || '';
    var base = cleanTitle(cur).replace(/\s+$/, '');
    if (L === 'hant') base = hant(base);
    var suf = SUFFIX[L];
    if (!suf) return;
    /* 已经以本名收尾就别重复追加 */
    if (base.slice(-suf.length) === suf) {
      if (base !== cur) meta.setAttribute('content', base);
      return;
    }
    var want = base + ' · ' + suf;
    if (want !== cur) meta.setAttribute('content', want);
  }

  /* 分享简介：繁体界面统一走 toHant，简体/日/英原样 */
  function fixDesc(meta, L) {
    if (!meta || L !== 'hant') return;
    var cur = meta.getAttribute('content') || '';
    if (!cur) return;
    var want = hant(cur);
    if (want !== cur) meta.setAttribute('content', want);
  }

  function fixLabel(L) {
    var svg = document.getElementById('atlas-svg');
    if (!svg) return;
    var want = LABEL[L];
    if (want && svg.getAttribute('aria-label') !== want) svg.setAttribute('aria-label', want);
  }

  function apply() {
    var L = loc();
    if (!L) return;
    fixTitle(document.getElementById('og-title') || document.querySelector('meta[property="og:title"]'), L);
    fixTitle(document.getElementById('tw-title') || document.querySelector('meta[name="twitter:title"]'), L);
    fixDesc(document.getElementById('og-desc') || document.querySelector('meta[property="og:description"]'), L);
    fixDesc(document.querySelector('meta[name="twitter:description"]'), L);
    fixDesc(document.querySelector('meta[name="description"]'), L);
    fixLabel(L);
  }

  function boot() {
    apply();
    var t = 0;
    function later() {
      if (t) return;
      t = setTimeout(function () { t = 0; apply(); }, 150);
    }
    try {
      new MutationObserver(later).observe(document.head || document.documentElement, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['content']
      });
    } catch (e) {}
    try {
      var svg = document.getElementById('atlas-svg');
      if (svg) {
        new MutationObserver(later).observe(svg, { attributes: true, attributeFilter: ['aria-label'] });
      }
    } catch (e) {}
    [400, 1500, 4000, 8000].forEach(function (ms) { setTimeout(apply, ms); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__NI_BRAND__ = { apply: apply };
})();
