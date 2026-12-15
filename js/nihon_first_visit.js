/* 首访补丁队列（fv15）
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
    ['js/nihon_focus.js?v=f4', 'nihon_focus'],
    ['js/nihon_mobile_hdr.js?v=mh4', 'nihon_mobile_hdr'],
    ['js/nihon_search_boost.js?v=sb1', 'nihon_search_boost'],
    ['js/nihon_event_theater.js?v=et12', 'nihon_event_theater'],
    ['js/nihon_clause_pairs.js?v=cp1', 'nihon_clause_pairs'],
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
