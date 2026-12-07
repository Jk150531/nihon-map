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

  function pick() {
    /* 优先级：手动选择 > 浏览器语言 > 地址参数
       （应用每次启动都会把 lang 写回地址，所以参数不能压过浏览器语言，
          否则中文浏览器会被上一轮写进去的 lang=en 钉住） */
    var p = stored();
    if (p) return p;
    var n = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (n.indexOf('zh') === 0) return 'zh';
    if (n.indexOf('ja') === 0) return 'ja';
    if (n.indexOf('en') === 0) return 'en';
    var q = /[?&]lang=(ja|en|zh|zh-tw)/.exec(location.search);
    if (q) return q[1];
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

  /* 日语层留下的固定文案，切中文后补正 */
  function patchText() {
    var map = {
      'lbl-locale': '简',
      'lbl-reset-camera': '复位视图',
      'lbl-toggle-pane': '史志',
      'lbl-poem-quiz': '俳句 · 接句'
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
  }
  try {
    window.addEventListener('pointerdown', onPick, true);
    window.addEventListener('click', onPick, true);
  } catch (e) { document.addEventListener('click', onPick, true); }

  function boot() { tryApply(10); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 1800);
})();
