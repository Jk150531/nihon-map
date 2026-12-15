/* 地址栏语言守卫（v231 / ug1）
 *
 * 现象：分享 ?lang=ja 的链接，在英文浏览器里打开会先显示日文，主包随后按它自己的
 * 内部编码把地址写成 ?lang=en，日语层的 setMode 又触发一次整页重载 —— 落地变英文。
 * 反方向也一样：?lang=en 在日文浏览器里被写成 ja。繁体的 ?lang=zh-tw 早期会被
 * nihon_ports.js 的旧正则吃成 zh（那处已单独修掉）。
 *
 * 判据：界面当前语言写在 <html data-locale>（ja / zh / zh-tw / en），它才是真话；
 * 地址栏的 lang 必须与之一致。这里接管 history.replaceState：主包写地址时若 lang
 * 与 data-locale 不符，先按界面语言改回来再写。启动阶段 data-locale 还没落定时不干预。
 *
 * v234（ug3）：上一版只有「按界面语言纠正」一条，于是带 ?lang=en 进来的页在
 * data-locale 还是默认 ja 的那几百毫秒里被 correct() 改写成 lang=ja，主包随后按
 * ja 起，英文链接就落成日文（线上复现：约 2 秒后 location.search 变 lang=ja）。
 * 现在先记下进站时地址里的显式 lang，用户没点语言菜单之前一律以它为准，
 * 不让启动期的不确定状态把参数改掉。
 */
(function () {
  'use strict';

  var MAP = { ja: 'ja', zh: 'zh', 'zh-tw': 'zh-tw', en: 'en', hant: 'zh-tw' };

  /* 进站时地址里的显式语言（归一化成界面用的四个码），没有就是空 */
  var ORIG = (function () {
    try {
      var v = (new URL(location.href).searchParams.get('lang') || '').toLowerCase();
      if (v === 'zh-hant' || v === 'zh-hk' || v === 'zh-mo' || v === 'hant') return 'zh-tw';
      if (v === 'zh-cn' || v === 'zh-hans') return 'zh';
      return MAP[v] || '';
    } catch (e) { return ''; }
  })();

  /* 用户手动点过语言才允许覆盖显式参数 */
  var sw = false;
  try {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('#act-locale, #act-locale-hant, #locale-menu, [data-lang]')) sw = true;
    }, true);
  } catch (e) {}

  function uiLang() {
    var de = document.documentElement;
    var d = (de.getAttribute('data-locale') || '').toLowerCase();
    var h = (de.getAttribute('lang') || '').toLowerCase();
    /* 点「繁」按钮时界面只把 <html lang> 改成 zh-Hant，data-locale 仍是 zh；
       此时真话在 lang 上，按繁体算，否则分享出去的链接会退回简体。 */
    if (h === 'zh-hant' || h === 'zh-tw' || h === 'zh-hk' || h === 'zh-mo') return 'zh-tw';
    if (h === 'ja' && !d) return 'ja';
    if (h === 'en' && !d) return 'en';
    return MAP[d] || '';
  }

  /* 该写进地址的语言：手动切过就听界面，否则听进站时的显式参数 */
  function wantLang() {
    if (sw) return uiLang();
    return ORIG || uiLang();
  }

  function fix(u) {
    var want = wantLang();
    if (!want || !u) return u;
    try {
      var url = new URL(u, location.href);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return u;
      if (url.searchParams.get('lang') === want) return u;
      url.searchParams.set('lang', want);
      return url.toString();
    } catch (e) { return u; }
  }

  var native = history.replaceState;
  try {
    history.replaceState = function (state, title, url) {
      if (url == null) return native.call(history, state, title, url);
      return native.call(history, state, title, fix(url));
    };
  } catch (e) {}

  // pushState 同样守一道（语言切换若走 push 也不会脏）
  var pushNative = history.pushState;
  try {
    history.pushState = function (state, title, url) {
      if (url == null) return pushNative.call(history, state, title, url);
      return pushNative.call(history, state, title, fix(url));
    };
  } catch (e) {}

  // 已经写歪的历史记录：启动后几秒内按界面语言纠正一次
  function correct() {
    var want = sw ? uiLang() : (ORIG || uiLang());
    if (!want) return;
    try {
      var cur = new URL(location.href).searchParams.get('lang');
      if (cur !== want) {
        var u = new URL(location.href);
        u.searchParams.set('lang', want);
        native.call(history, history.state || null, '', u.toString());
      }
    } catch (e) {}
  }
  [600, 1500, 3000, 6000, 12000].forEach(function (ms) { setTimeout(correct, ms); });
  try {
    new MutationObserver(correct).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-locale', 'lang']
    });
  } catch (e) {}

  window.__NI_URL_GUARD__ = { fix: fix, correct: correct, orig: ORIG, want: wantLang };
})();
