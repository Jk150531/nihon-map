/* nihon_canon_lang.js?v=cl1
 * 让 canonical / og:url / og:locale 跟着当前语种走。
 * 参考站 jiangshan-map-epp.pages.dev 在 ?lang=en 时 canonical 与 og:url 都写成 ?lang=en，
 * 本站此前四语一律写死 https://jk150531.github.io/nihon-map/ ，导致 ja / en / zh-TW
 * 都被声明成简中主页的副本，index.html 里那五条 hreflang 等于白声明。
 * 只动四类字段，且只在值不一致时落笔，避免与主包 head 回写打成循环。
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

  function setAttr(el, name, val) {
    if (!el) return false;
    if (el.getAttribute(name) === val) return false;
    el.setAttribute(name, val);
    return true;
  }

  function head(sel) { return document.head.querySelector(sel); }

  function apply() {
    var k = key();
    var url = urlFor(k);
    var loc = LOCALES[k];
    var touched = 0;

    touched += setAttr(document.getElementById('lnk-canonical') || head('link[rel="canonical"]'), 'href', url) ? 1 : 0;
    touched += setAttr(document.getElementById('og-url') || head('meta[property="og:url"]'), 'content', url) ? 1 : 0;
    touched += setAttr(head('meta[property="og:locale"]'), 'content', loc) ? 1 : 0;

    // og:locale:alternate —— 去掉自身，补齐其余三种
    var alts = [].slice.call(document.head.querySelectorAll('meta[property="og:locale:alternate"]'));
    var want = ALTS.filter(function (x) { return x !== loc; });
    var have = alts.map(function (m) { return m.getAttribute('content'); });
    if (have.join(',') !== want.join(',')) {
      for (var i = 0; i < want.length; i++) {
        if (alts[i]) {
          touched += setAttr(alts[i], 'content', want[i]) ? 1 : 0;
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
    // 主包会在 1.5–4 秒内重建部分 head 节点，这里只做节流复核，不主动制造写入
    var t = 0;
    try {
      new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(apply, 120);
      }).observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'content'] });
    } catch (e) {}
    var n = 0, iv = setInterval(function () {
      apply();
      if (++n >= 12) clearInterval(iv);
    }, 1500);
  }

  if (document.head) boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });
})();
