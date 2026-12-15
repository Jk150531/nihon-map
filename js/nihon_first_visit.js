/* 首访补丁队列（fv18）
 *
 * 背景：站内一批补丁原本只靠 Service Worker 在导航响应里注入，第一次访问的人
 * （SW 还没接管那一屏）拿不到——点史志只跳年不定位、史事地名还是旧值、
 * 手机顶栏偏高、搜索漏命中、史事卡不出现。这里在静态层按同一批 URL 排队补上，
 * 每个脚本都带自己的幂等守卫，URL 与注入链一致，浏览器命中缓存不会重复下载。
 *
 * 只排队，不复制逻辑；脚本内部各自轮询等待 window.DYNASTY_DATA / atlasApp 就绪。
 */
(function () {
  'use strict';
  if (window.__NI_FIRST_VISIT__) return;
  window.__NI_FIRST_VISIT__ = 1;

  var Q = [
    ['js/nihon_lang_align.js?v=la2', 'nihon_lang_align'],
    ['js/nihon_events_gap.js?v=eg5', 'nihon_events_gap'],
    ['js/nihon_milestone_note.js?v=nt5', 'nihon_milestone_note'],
    ['js/nihon_note_click.js?v=nck1', 'nihon_note_click'],
    ['js/nihon_focus.js?v=f5', 'nihon_focus'],
    ['js/nihon_mobile_hdr.js?v=mh4', 'nihon_mobile_hdr'],
    ['js/nihon_search_boost.js?v=sb1', 'nihon_search_boost'],
    ['js/nihon_event_theater.js?v=et12', 'nihon_event_theater'],
    ['js/nihon_clause_pairs.js?v=cp4', 'nihon_clause_pairs'],
    ['js/nihon_en_source.js?v=src2', 'nihon_en_source'],
    ['js/nihon_gene_en.js?v=ge1', 'nihon_gene_en'],
    ['js/nihon_passes.js?v=ps1', 'nihon_passes'],
    ['js/nihon_era_en.js?v=ee1', 'nihon_era_en'],
    ['js/nihon_milestone_en.js?v=me1', 'nihon_milestone_en'],
    ['js/nihon_bio_en.js?v=be1', 'nihon_bio_en'],
    ['js/nihon_event_en.js?v=es1', 'nihon_event_en'],
    ['js/nihon_place_names_en.js?v=pn2', 'nihon_place_names_en'],
    ['js/nihon_note_en.js?v=nte1', 'nihon_note_en'],
    ['js/nihon_ms_en_guard.js?v=msg1', 'nihon_ms_en_guard'],
    ['js/nihon_pl_note_en.js?v=pln1', 'nihon_pl_note_en']
  ];

  function add() {
    for (var i = 0; i < Q.length; i++) {
      if (document.querySelector('script[src*="' + Q[i][1] + '"]')) continue;
      var el = document.createElement('script');
      el.src = Q[i][0];
      el.defer = true;
      el.setAttribute('data-ni-fv', Q[i][1]);
      (document.head || document.documentElement).appendChild(el);
    }
  }

  /* 不等 DOMContentLoaded：本站首屏要解压 819KB 数据包，DCL 常晚到 8–10 秒，
     而队列脚本自身都会轮询等 DYNASTY_DATA / atlasApp，早插入只会更快就位。 */
  add();
})();

/* 考証図志入口（tl1）：静态考据页原先只能从 about.html 页脚进，应用里没有门。
   ⋯ 菜单是静态 HTML，这里补一个同构条目（同 class、同 role、同图标规格），
   标题与副题随 data-locale 换成日／中／英，菜单开合与样式沿用既有 .more-pop-link。
   v233：副题的「八篇」是早先只有八个事件页时留下的，实际是断代四篇＋事件十三篇＋行迹三篇，
   四语一起改成真实体量，英文标题里那个 eight 也一并去掉。 */
(function () {
  var ID = 'lnk-more-topics';
  var TXT = {
    ja: ['考証図志 · 事件から読む', '断代四篇・事件十三篇・行跡三篇'],
    zh: ['专题图志 · 从事件读地图', '断代四篇、事件十三篇、行迹三篇'],
    hant: ['考證圖志 · 從事件讀地圖', '斷代四篇、事件十三篇、行跡三篇'],
    en: ['Topic Atlas · read the map through events', '4 era studies · 13 event studies · 3 life routes']
  };
  /* 繁体（zh-tw / zh-hk / zh-mo / zh-hant）原先在表里没有键，loc() 一律回落成 ja，
     ⋯ 菜单里就露出「考証図志 · 事件から読む」——这是本节要修的那条。 */
  function loc() {
    var l = (document.documentElement.getAttribute('data-locale') || 'ja').toLowerCase();
    if (/^zh-(tw|hk|mo)$/.test(l) || l === 'zh-hant') return 'hant';
    /* 运行时点「繁」按钮不改 data-locale（仍停在 zh），只把 <html lang> 写成 zh-Hant，
       所以简中态下要再看一眼 lang，否则这一条会停在简体。 */
    if (l === 'zh' || l === 'zh-cn') {
      var hl = (document.documentElement.lang || '').toLowerCase();
      if (hl === 'zh-hant' || hl === 'zh-tw') return 'hant';
    }
    return TXT[l] ? l : 'ja';
  }
  function paint() {
    var a = document.getElementById(ID);
    if (!a) return;
    var t = TXT[loc()];
    var t1 = a.querySelector('.more-link-title');
    var t2 = a.querySelector('.more-link-sub');
    if (t1 && t1.textContent !== t[0]) t1.textContent = t[0];
    if (t2 && t2.textContent !== t[1]) t2.textContent = t[1];
  }
  function add() {
    var pop = document.getElementById('more-popover');
    if (!pop) return false;
    var a = document.getElementById(ID);
    if (!a) {
      a = document.createElement('a');
      a.id = ID;
      a.className = 'more-pop-link';
      a.setAttribute('role', 'menuitem');
      a.setAttribute('href', 'topics/index.html');
      a.innerHTML = '<svg class="btn-svg" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">'
        + '<path d="M2.7 3.5c0-.7.5-1.2 1.2-1.2h2.9c.5 0 .9.2 1.2.6.3-.4.7-.6 1.2-.6h2.9c.7 0 1.2.5 1.2 1.2v8.6h-3.6c-.7 0-1.2.3-1.5.8'
        + 'M8.1 2.9v9.7M2.7 12.1V3.5" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>'
        + '</svg><span class="more-link-text"><span class="more-link-title"></span>'
        + '<span class="more-link-sub"></span></span>';
      pop.appendChild(a);
    }
    paint();
    return true;
  }
  if (!add()) {
    try {
      var mo = new MutationObserver(function () { if (add()) mo.disconnect(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }
  try {
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
})();
