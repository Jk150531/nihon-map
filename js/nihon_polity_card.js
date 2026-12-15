/* nihon_polity_card.js — 让「点击查看该政权档案」真的能打开（v1 · pc1）
 *
 * 现象（v206 线上可复现）：图例里每个政权条目都带 title「悬停高亮疆域 · 点击查看该政权档案」，
 * 但用鼠标点它——先有 pointerenter、再 click——右栏始终停在时代总览（如「安土桃山」），
 * 政权档案（标题、存续区段、时代/都城、疆域阶段、相关大事）一块都不出现。
 * 直接调 atlasApp.openPolity('徳川氏') 却能正常打开，说明数据与渲染都在，问题在时序：
 * openPolity 内部先设 activePolity 再 _renderChroniclePane(时代)，而这中间插入的悬停重绘
 * 把 pane 又画回时代总览；等 openPolity 返回时 activePolity 仍在，pane 却已经被覆盖。
 * 另一处：点「← 返回…全景」后 activePolity 清掉了、返回条也收了，但标题仍停在政权名上。
 *
 * 做法：不动打包体，只在外面补一层守护——
 *   1) 点图例条目后，等一拍看 pane 是否处于 polity 模式，不在就按当时的 activePolity 重画一次；
 *   2) activePolity 存在期间用低频 tick 守着，防止悬停离开、图例重绘把它再盖掉；
 *   3) 点返回条时先走 closePolity()，若标题没回到时代名，再补一次时代渲染。
 * 无网络请求，全部在既有 DOM/实例上工作；DOM 结构变化时静默退出。
 */
(function () {
  'use strict';
  if (window.__NI_POLITY_CARD__) return;
  window.__NI_POLITY_CARD__ = 1;

  function app() { return window.atlasApp; }

  function paneEl() { return document.getElementById('chronicle-pane'); }
  function titleEl() { return document.getElementById('dynasty-title'); }

  /* 当前 pane 是否已经是政权档案 */
  function inPolityMode() {
    var p = paneEl();
    return !!(p && p.classList && p.classList.contains('is-polity-mode'));
  }

  function eraName(A) {
    var t = A.dynasties && A.dynasties[A.dynastyIdx];
    if (!t) return '';
    try { return A.dynastyName(t) || ''; } catch (e) { return ''; }
  }

  /* 面板上现在画的是不是这个政权：换个政权再点时 pane 还在 polity 模式，
     只看模式会漏判，必须比对标题 */
  function paneShows(ap) {
    var t = titleEl();
    if (!t) return false;
    var now = String(t.textContent || '').trim();
    var zh = ap.zh || ap.title || '';
    var en = ap.en || '';
    return !!now && (now === zh || now === en);
  }

  /* 把当前 activePolity 的档案画出来 */
  function assertPolityPane() {
    var A = app();
    if (!A || !A.activePolity) return false;
    if (inPolityMode() && paneShows(A.activePolity)) return true;
    if (typeof A._polityInRange === 'function' && !A._polityInRange(A.activePolity, A.year)) return false;
    var t = A.dynasties && A.dynasties[A.dynastyIdx];
    if (!t || typeof A._renderPolityPane !== 'function') return false;
    try { A._renderPolityPane(t); } catch (e) { return false; }
    return inPolityMode();
  }

  /* 回到时代总览 */
  function assertEraPane() {
    var A = app();
    if (!A || A.activePolity) return false;
    var t = A.dynasties && A.dynasties[A.dynastyIdx];
    if (!t) return false;
    var want = eraName(A);
    var now = titleEl() ? String(titleEl().textContent || '').trim() : '';
    if (now === want && !inPolityMode()) return true;
    try { A._renderChroniclePane(t); } catch (e) { return false; }
    return true;
  }

  /* 点完图例后连打三拍：悬停重绘可能落在 0 / 1 / 2 帧里 */
  function settle() {
    var tries = [0, 60, 220, 520];
    for (var i = 0; i < tries.length; i++) {
      (function (ms) {
        setTimeout(function () { if (app() && app().activePolity) assertPolityPane(); }, ms);
      })(tries[i]);
    }
  }

  function onClick(ev) {
    var A = app();
    if (!A) return;
    var chip = ev.target && ev.target.closest ? ev.target.closest('#key-polities-grid .key-entry') : null;
    if (chip) { settle(); return; }
    var back = ev.target && ev.target.closest ? ev.target.closest('#polity-backbar') : null;
    if (back) {
      setTimeout(function () {
        if (app() && !app().activePolity) assertEraPane();
      }, 80);
      setTimeout(function () {
        if (app() && !app().activePolity) assertEraPane();
      }, 400);
    }
  }

  function boot() {
    if (!app() || !app().dynasties) { setTimeout(boot, 200); return; }
    document.addEventListener('click', onClick, true);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        var A = app();
        if (A && A.activePolity) setTimeout(assertPolityPane, 120);
      }
    }, true);
    /* 低频守护：只在有 activePolity 时干活，其余时间一次判断就退出 */
    setInterval(function () {
      var A = app();
      if (!A) return;
      if (A.activePolity && !(inPolityMode() && paneShows(A.activePolity))) assertPolityPane();
    }, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.NIPolityCard = {
    open: function (name) { var A = app(); if (A) { A.openPolity(name); settle(); } },
    assertPane: assertPolityPane,
    _state: function () {
      var A = app();
      return {
        active: A && A.activePolity ? (A.activePolity.zh || A.activePolity.title || '') : null,
        mode: inPolityMode(),
        title: titleEl() ? String(titleEl().textContent || '').trim() : '',
        era: A ? eraName(A) : ''
      };
    }
  };
})();
