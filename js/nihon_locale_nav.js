/* 语言切换不再整页跳转 + 关掉地图上那块隐形「中国历史地图」热区
 *
 * 1) 旧实现：日语态下选「简体中文 / English」会 location.replace 重载整页。
 *    手机上这一跳最容易出岔子（旧 SW 缓存、外部浏览器接管、地址栏里出现别的域名）。
 *    现在改为原地换语言：只重绘 DOM，历史记录用 replaceState 更新，页面不发生任何导航。
 * 2) 地图上原本有一块覆盖中国大陆的热区，点一下就 window.open 到参考站；
 *    它没有可见边界，浮层菜单压在上面时误触就会「点个按钮蹦到别的站」。
 *    这里把它彻底关掉，菜单里也不再出现这条外链。
 * 3) 顺手修 canonical / og:url（原先是参考站地址），避免被当成转载页。
 */
(function () {
  'use strict';
  if (window.__NI_LOCALE_NAV__) return;
  window.__NI_LOCALE_NAV__ = 1;

  var SELF_HOST = location.host;
  var CANON = 'https://jk150531.github.io/nihon-map/';
  var ALLOW_OPEN = ['jk150531.github.io', 'www.tiktok.com', 'tiktok.com', 'github.com'];

  /* ---------- 1. 跨站 window.open 只放行白名单 ---------- */
  var rawOpen = window.open;
  if (typeof rawOpen === 'function') {
    window.open = function (u) {
      try {
        var abs = new URL(String(u), location.href);
        if (abs.host !== SELF_HOST && ALLOW_OPEN.indexOf(abs.host) < 0) return null;
      } catch (e) { /* 解析失败就按原样放行 */ }
      return rawOpen.apply(window, arguments);
    };
  }

  /* ---------- 2. 关掉中国大陆隐形热区 ---------- */
  try { window.__CHINA_PATH_D = ''; } catch (e) { /* 忽略 */ }
  function killCN() {
    var l = document.getElementById('cn-link-layer');
    if (l && l.parentNode) l.parentNode.removeChild(l);
  }
  killCN();
  try {
    new MutationObserver(killCN).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { /* 忽略 */ }

  /* ---------- 3. 原地切到简体中文（不重载） ---------- */
  function setSearchHint(code) {
    var inp = document.getElementById('inp-map-search');
    if (!inp) return;
    if (code === 'zh') {
      inp.placeholder = '搜事件 / 国名 / 国府 / 年号';
      inp.setAttribute('aria-label', '搜索历史事件（如：关原之战）、令制国名、国府与年号');
    } else if (code === 'ja') {
      inp.placeholder = '事件・国名・国府・年号を検索';
      inp.setAttribute('aria-label', '事件・国名・国府・年号を検索');
    } else {
      inp.placeholder = 'Search events / provinces / capitals / era';
      inp.setAttribute('aria-label', 'Search events, provinces, capitals and era names');
    }
  }

  function syncUrl(code) {
    try {
      var a = window.atlasApp;
      var u = new URL(location.href);
      u.searchParams.set('lang', code);
      if (a && Number(a.year)) u.searchParams.set('year', String(a.year));
      u.searchParams.set('_r', String(Date.now()));
      if (u.origin !== location.origin) return; /* 绝不把页面带出本站 */
      history.replaceState(null, '', u.toString());
    } catch (e) { /* 忽略 */ }
  }

  function label(code) {
    var sp = document.getElementById('lbl-locale');
    if (sp) sp.textContent = code === 'zh' ? '简' : (code === 'en' ? 'EN' : '日');
  }

  function closeMenu() {
    var m = document.getElementById('locale-menu');
    if (m) m.remove();
  }

  function toZh() {
    var a = window.atlasApp;
    if (!a || typeof a.applyLocale !== 'function') return false;
    try { if (window.__NIHON_RESTORE_ZH__) window.__NIHON_RESTORE_ZH__(); } catch (e) { /* 忽略 */ }
    if (window.EN_TABLE) {
      window.EN_LOCALE = window.EN_TABLE;
      a.enLocale = window.EN_TABLE;
      a._enDictReady = true;
    }
    a.searchIndex = null;
    a.locale = 'zh';
    try { a.applyLocale(); } catch (e) { return false; }
    document.documentElement.lang = 'zh-CN';
    document.documentElement.setAttribute('data-locale', 'zh');
    label('zh');
    setSearchHint('zh');
    [1200, 3000, 6000].forEach(function (ms) { setTimeout(settleZh, ms); });
    var btn = document.getElementById('act-locale');
    if (btn) btn.title = '语言 / Language / 言語';
    syncUrl('zh');
    return true;
  }

  /* 日语层是按模块顺序往 DOM 里写死的，切到中文后可能有零星元素
     被它的定时/延迟任务又改回日语，这里在几秒内补几刀，保证界面干净。 */
  var KANA = /[\u3040-\u30ff]/;
  var ZH_FIX = [
    ['lbl-reset-camera', '复位视图', ['視点を戻す', '復位視図']],
    ['lbl-toggle-pane', '史志', ['全図', '編年']],
    ['lbl-poem-quiz', '俳句 · 接句', ['俳句つながぎ', '俳句つなぎ']]
  ];
  function settleZh() {
    if (document.documentElement.getAttribute('data-locale') !== 'zh') return;
    for (var i = 0; i < ZH_FIX.length; i++) {
      var el = document.getElementById(ZH_FIX[i][0]);
      if (!el) continue;
      var tx = (el.textContent || '').trim();
      if (KANA.test(tx) || ZH_FIX[i][2].indexOf(tx) >= 0) el.textContent = ZH_FIX[i][1];
    }
    /* 底部那颗「編年 (10) ▲」是另一个按钮，保留计数只换标题 */
    var ch = document.getElementById('act-mobile-chronicle');
    if (ch) {
      var ct = (ch.textContent || '');
      if (/編年|编年/.test(ct)) ch.textContent = ct.replace(/^\s*(編年|编年)/, '史志·事件');
    }
  }

  /* 给首访语言层调用：原地切中文 */
  window.__NI_TO_ZH__ = toZh;

  function nativeSetMode(code) {
    if (typeof window.__NIHON_SETMODE__ === 'function') {
      try { return window.__NIHON_SETMODE__(code) !== false; } catch (e) { return false; }
    }
    return false;
  }

  function codeOf(btn) {
    var t = (btn.textContent || '').trim();
    if (t.indexOf('日本語') >= 0) return 'ja';
    if (/english/i.test(t)) return 'en';
    if (t.indexOf('简') >= 0 || t.indexOf('簡') >= 0) return 'zh';
    return null;
  }

  /* 捕获阶段接管语言菜单：拦掉原来那条「整页 replace」的路 */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var btn = t.closest('#locale-menu .locale-item');
    if (!btn) return;
    var code = codeOf(btn);
    if (!code) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();

    var wasJa = document.documentElement.getAttribute('data-locale') === 'ja';
    var ok = false;
    if (code === 'zh' && wasJa) {
      ok = toZh();
    } else if (code === 'en' && wasJa) {
      ok = toZh() && nativeSetMode('en');
    } else {
      ok = nativeSetMode(code);
    }
    closeMenu();
    try { localStorage.setItem('ni-lang-pref', code); } catch (e3) { /* 忽略 */ }

    if (!ok) {
      /* 兜底：同源整页刷新，且必须校验域名 */
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', code);
        u.searchParams.set('_r', String(Date.now()));
        if (u.origin === location.origin) location.replace(u.toString());
      } catch (e2) { /* 忽略 */ }
    }
  }, true);

  /* ---------- 4. 菜单里不再出现「中国历史地图」外链 ---------- */
  /* 早前这里会往菜单里补一条跳转参考站的入口。现在菜单只留本站自己的说明、手记、
     作品与留言，这条外链连同地图上的隐形热区一起撤掉，免得误点跑去别人的站。 */
  function dropChinaEntry() {
    var a = document.getElementById('lnk-more-china');
    if (a && a.parentNode) a.parentNode.removeChild(a);
  }

  /* ---------- 5. canonical / og:url 改回本站 ---------- */
  function fixCanon() {
    var ls = document.querySelectorAll('link[rel="canonical"]');
    for (var i = 0; i < ls.length; i++) {
      if (ls[i].href !== CANON) ls[i].setAttribute('href', CANON);
    }
    var ms = document.querySelectorAll('meta[property="og:url"],meta[name="twitter:url"]');
    for (var j = 0; j < ms.length; j++) {
      var v = ms[j].getAttribute('content') || '';
      if (v.indexOf('deanchen.me') >= 0) ms[j].setAttribute('content', CANON);
    }
  }

  /* 只补几次就收手：菜单节点是页面自带 DOM，主包不会重建它 */
  function tick() {
    dropChinaEntry();
    fixCanon();
  }
  var n = 0;
  var iv = setInterval(function () {
    tick();
    if (++n > 40) clearInterval(iv);
  }, 1000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick);
  else tick();
})();
