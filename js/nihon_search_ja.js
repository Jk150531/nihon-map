/* nihon_search_ja.js（sj2）— 日文界面搜索结果的英文/中文残字
 *
 * 主包把日文界面按 locale="en" 渲染，搜索结果行因此混进三种外来文字：
 *   1) 纯英文主副题：如「Battle of Sekigahara ｜ 1600 CE · Mino provincial seat」——
 *      条目里其实另有汉字写法（titleZh=関ヶ原の戦い、subZh=1600年 · 関ヶ原 · 大坂城），
 *      日文界面却取了 En 槽；这里按 En 文本回查汉字写法替换；
 *   2) 事件行的年份写成「1562 CE」，改为「1562年」（BCE → 紀元前N年）；
 *   3) 人物行副题是「江戸幕府开创者 · 史事9件」——中文职务 + 中文口径的事件数；职务
 *      423 条没有日文数据，无从翻译，日文界面只留事件数，不硬塞中文。
 *   另把右侧胶签的「史事 · 补」改成「事件 · 補」。
 * 只在 data-locale 为 ja 时生效，中文/繁体/英文界面完全不动。
 */
(function () {
  'use strict';
  if (window.__NI_SEARCH_JA__) return;
  window.__NI_SEARCH_JA__ = 1;

  var BOX = '#map-search-results';
  var CJK = /[\u3400-\u9fff\u3040-\u30ff]/;

  function isJa() {
    return String(document.documentElement.getAttribute('data-locale') || '').toLowerCase() === 'ja';
  }

  /* En 槽 → 汉字写法。只收「En 是纯拉丁、Zh 有汉字」的对，避免把中文标题当汉字写法用错 */
  var MAP = null;
  function build() {
    var out = {}, a = window.atlasApp;
    var idx = (a && a.searchIndex) || [];
    for (var i = 0; i < idx.length; i++) {
      var e = idx[i] || {};
      if (e.titleEn && !CJK.test(e.titleEn) && e.titleZh && CJK.test(e.titleZh)) out[e.titleEn] = e.titleZh;
      if (e.subEn && !CJK.test(e.subEn) && e.subZh && CJK.test(e.subZh)) out[e.subEn] = e.subZh;
    }
    return out;
  }

  function jaSub(t) {
    var s = String(t || '').trim();
    if (MAP && MAP[s]) s = MAP[s];
    s = s.replace(/(\d{3,4})\s*BCE/g, '紀元前$1年').replace(/(\d{3,4})\s*CE\b/g, '$1年');
    s = s.replace(/[A-Za-z][A-Za-z '\-]{3,}/g, function (w) { return (MAP && MAP[w]) || w; });
    s = s.replace(/史事\s*(\d+)\s*件/g, '事件$1件');
    /* 人物行：中文职务 + 「 · 事件N件」→ 只留事件数 */
    s = s.replace(/^.*?[·・]\s*(事件\d+件)$/, '$1');
    return s;
  }

  function jaTag(t) {
    return String(t || '').replace(/史事/g, '事件').replace(/[·・]\s*补\s*$/, '· 補');
  }

  function setText(n, v) { if (n && n.textContent !== v) n.textContent = v; }

  function fix() {
    if (!isJa()) return;
    var box = document.querySelector(BOX);
    if (!box) return;
    if (!MAP) MAP = build();
    var mains = box.querySelectorAll('.sr-main'), i, m;
    for (i = 0; i < mains.length; i++) {
      m = mains[i].textContent.trim();
      if (MAP[m]) setText(mains[i], MAP[m]);
    }
    var subs = box.querySelectorAll('.sr-sub');
    for (i = 0; i < subs.length; i++) setText(subs[i], jaSub(subs[i].textContent));
    var tags = box.querySelectorAll('.sr-tag');
    for (i = 0; i < tags.length; i++) setText(tags[i], jaTag(tags[i].textContent));
  }

  function boot() {
    var box = document.querySelector(BOX);
    if (!box) return false;
    try {
      new MutationObserver(function () { fix(); })
        .observe(box, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    fix();
    return true;
  }

  if (!boot()) {
    try {
      var mo = new MutationObserver(function () { if (boot()) mo.disconnect(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* 主包重画结果行时偶有异步补拍，前 6 秒每 300ms 再校一次，之后靠观察器 */
  var n = 0, t = setInterval(function () { fix(); if (++n > 20) clearInterval(t); }, 300);

  try {
    new MutationObserver(function () { MAP = null; setTimeout(fix, 150); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
  window.__NI_SEARCH_JA_API__ = { fix: fix };
})();
