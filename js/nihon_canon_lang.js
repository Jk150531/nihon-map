/* nihon_canon_lang.js?v=cl2
 * 让 canonical / og:url / og:locale 跟着当前语种走。
 * 参考站 jiangshan-map-epp.pages.dev 在 ?lang=en 时 canonical 与 og:url 都写成 ?lang=en，
 * 本站此前四语一律写死 https://jk150531.github.io/nihon-map/ ，ja / en / zh-TW 都被声明成
 * 简中主页的副本，index.html 里那五条 hreflang 等于白声明。
 *
 * cl1 的坑：只靠 MutationObserver + 定时复核，主包每隔几秒把 canonical 写回根地址，
 * 复核一停就永久停在错值（线上 12 秒采样 60 次里有 5 次是根地址）。cl2 改成在元素上
 * 截写：setAttribute / href / content 的写入只要不是我们要的值就静默丢弃，不再落盘。
 */
(function () {
  'use strict';

  var BASE = 'https://jk150531.github.io/nihon-map/';
  var LOCALES = { 'zh': 'zh_CN', 'zh-tw': 'zh_TW', 'ja': 'ja_JP', 'en': 'en_US' };
  var ALTS = ['zh_CN', 'zh_TW', 'ja_JP', 'en_US'];

  function key() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q) {
        q = q.toLowerCase();
        if (q === 'zh' || q === 'zh-cn' || q === 'zh-hans') return 'zh';
        if (q === 'zh-tw' || q === 'zh-hant' || q === 'tw') return 'zh-tw';
        if (q === 'ja' || q === 'jp') return 'ja';
        if (q === 'en') return 'en';
      }
    } catch (e) {}
    var h = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (h.indexOf('ja') === 0) return 'ja';
    if (h.indexOf('en') === 0) return 'en';
    if (h.indexOf('zh') === 0) return h.indexOf('tw') > 0 || h.indexOf('hant') > 0 ? 'zh-tw' : 'zh';
    return 'zh';
  }

  function urlFor(k) {
    return k === 'zh' ? BASE : BASE + '?lang=' + (k === 'zh-tw' ? 'zh-tw' : k);
  }

  /* 在元素实例上截写：让 setAttribute / IDL 属性 两条路都走同一个过滤器 */
  function guardAttr(el, attr, ok, fallback) {
    if (!el || el.__nihonGuard) return;
    el.__nihonGuard = true;
    var origSet = el.setAttribute;
    el.setAttribute = function (n, v) {
      if (String(n).toLowerCase() === attr) {
        if (typeof ok === 'function' ? !ok(v) : v !== ok) return undefined;
      }
      return origSet.apply(el, arguments);
    };
    var desc = Object.getOwnPropertyDescriptor(el.constructor.prototype, attr);
    if (desc && desc.set && desc.get) {
      Object.defineProperty(el, attr, {
        configurable: true,
        enumerable: true,
        get: function () { return desc.get.call(el); },
        set: function (v) {
          if (typeof ok === 'function' ? !ok(v) : v !== ok) return;
          desc.set.call(el, v);
        }
      });
    } else if (fallback) {
      // 极少数没有 IDL 属性的情况（如自定义 attr），退化为属性直写
      el.removeAttribute(attr);
    }
  }

  function isUrl(v) { return v === urlFor(key()); }
  function isLocale(v) { return v === LOCALES[key()]; }

  function pick(sel, id) {
    return (id && document.getElementById(id)) || document.head.querySelector(sel);
  }

  function apply() {
    var k = key(), url = urlFor(k), loc = LOCALES[k], touched = 0;

    function write(el, attr, val) {
      if (!el) return;
      if (el.getAttribute(attr) !== val) { el.setAttribute(attr, val); touched++; }
    }

    var can = pick('link[rel="canonical"]', 'lnk-canonical');
    var ogu = pick('meta[property="og:url"]', 'og-url');
    var ogl = pick('meta[property="og:locale"]');

    guardAttr(can, 'href', isUrl);
    guardAttr(ogu, 'content', isUrl);
    guardAttr(ogl, 'content', isLocale);

    write(can, 'href', url);
    write(ogu, 'content', url);
    write(ogl, 'content', loc);

    // og:locale:alternate —— 自身去掉，其余三种补齐（各自截写，防主包塞回 zh_CN 之外的旧值）
    var alts = [].slice.call(document.head.querySelectorAll('meta[property="og:locale:alternate"]'));
    var want = ALTS.filter(function (x) { return x !== loc; });
    var have = alts.map(function (m) { return m.getAttribute('content'); });
    if (have.join(',') !== want.join(',')) {
      for (var i = 0; i < want.length; i++) {
        if (alts[i]) {
          guardAttr(alts[i], 'content', function (v) { return want.indexOf(v) >= 0; });
          write(alts[i], 'content', want[i]);
        } else {
          var m = document.createElement('meta');
          m.setAttribute('property', 'og:locale:alternate');
          m.setAttribute('content', want[i]);
          document.head.appendChild(m);
          touched++;
        }
      }
      for (var j = want.length; j < alts.length; j++) {
        if (alts[j].parentNode) alts[j].parentNode.removeChild(alts[j]);
        touched++;
      }
    }

    return { lang: k, url: url, locale: loc, touched: touched };
  }

  window.__nihonCanonLang = { apply: apply, key: key, urlFor: urlFor };

  function boot() {
    apply();
    var t = 0;
    try {
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(apply, 120);
      }).observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'content'] });
    } catch (e) {}
    // 语言切换（简/繁、EN）可能不刷新页面，低频复核一次即可，主要防线是上面的截写
    setInterval(apply, 4000);
  }

  if (document.head) boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });
})();
