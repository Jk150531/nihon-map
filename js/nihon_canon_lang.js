/* nihon_canon_lang.js?v=cl4
 * 让 canonical / og:url 自指当前地址、og:locale 跟着当前语种走。
 * 参考站 jiangshan-map-epp.pages.dev 在 ?lang=en 时 canonical 与 og:url 都写成 ?lang=en，
 * 本站此前四语一律写死 https://jk150531.github.io/nihon-map/ ，ja / en / zh-TW 都被声明成
 * 简中主页的副本，index.html 里那五条 hreflang 等于白声明。
 *
 * cl1 的坑：只靠 MutationObserver + 定时复核，主包每隔几秒把 canonical 写回根地址，
 * 复核一停就永久停在错值（线上 12 秒采样 60 次里有 5 次是根地址）。cl2 改成在元素上
 * 截写：setAttribute / href / content 的写入只要不是我们要的值就静默丢弃，不再落盘。
 *
 * cl3 的修正：
 *  ① cl2 仍然把地址里的 ?year= 丢了 —— sitemap.xml 里明明收录了 10 条 ?year= 页面，
 *    而每条的 canonical 都指回不带年份的地址，等于自我否定，那 10 条白提交。
 *  ② cl2 用 html lang 兜底推地址，导致「同一个无参数根地址」在英文浏览器里 canonical 变成
 *    ?lang=en —— 爬虫看到的正本随客户端语言漂移。cl3 改成：地址里没写 ?lang= 就当默认可省，
 *    语种只影响 og:locale，不影响 URL。
 *  ③ 现在 canonical = 当前地址的规范化形式：只保留 lang（非 zh 时）与 year（合法年份时）。
 */
(function () {
  'use strict';

  var BASE = 'https://jk150531.github.io/nihon-map/';
  var LOCALES = { 'zh': 'zh_CN', 'zh-tw': 'zh_TW', 'ja': 'ja_JP', 'en': 'en_US' };
  var ALTS = ['zh_CN', 'zh_TW', 'ja_JP', 'en_US'];

  function raw() {
    try { return new URLSearchParams(location.search); } catch (e) { return null; }
  }

  /* 地址里写明的语种；没写就返回 '' —— 默认版本（简中 / x-default）不带参数 */
  function urlLang() {
    var q = raw() && raw().get('lang');
    if (!q) return '';
    q = q.toLowerCase();
    if (q === 'zh' || q === 'zh-cn' || q === 'zh-hans') return '';
    if (q === 'zh-tw' || q === 'zh-hant' || q === 'tw') return 'zh-tw';
    if (q === 'ja' || q === 'jp') return 'ja';
    if (q === 'en') return 'en';
    return '';
  }

  /* 渲染中的语种：地址优先，其次看 html lang（只用于 og:locale 与文案判定） */
  function key() {
    var u = urlLang();
    if (u) return u;
    var h = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (h.indexOf('ja') === 0) return 'ja';
    if (h.indexOf('en') === 0) return 'en';
    if (h.indexOf('zh') === 0) return h.indexOf('tw') > 0 || h.indexOf('hant') > 0 ? 'zh-tw' : 'zh';
    return 'zh';
  }

  function yearParam() {
    var y = raw() && raw().get('year');
    if (!y || !/^\d{1,4}$/.test(y)) return '';
    var n = parseInt(y, 10);
    return (n >= 250 && n <= 1912) ? String(n) : '';
  }

  /* canonical / og:url 的自指形式：只留 lang（非默认）与 year（合法），
     并且沿用地址里出现的先后次序 —— 主包自己会往地址里补参数，
     顺序一改 canonical 就与地址不是同一串字符，没必要制造这种差异 */
  function selfUrl() {
    var p = raw();
    if (!p) return BASE;
    var out = [], seen = {};
    p.forEach(function (v, k) {
      if (k === 'lang' && !seen.lang) {
        seen.lang = 1;
        var l = urlLang();
        if (l) out.push('lang=' + l);
      } else if (k === 'year' && !seen.year) {
        seen.year = 1;
        var y = yearParam();
        if (y) out.push('year=' + y);
      }
    });
    return out.length ? BASE + '?' + out.join('&') : BASE;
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

  function isUrl(v) { return v === selfUrl(); }
  function isLocale(v) { return v === LOCALES[key()]; }

  function pick(sel, id) {
    return (id && document.getElementById(id)) || document.head.querySelector(sel);
  }

  function apply() {
    var k = key(), url = selfUrl(), loc = LOCALES[k], touched = 0;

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
          // 只认四种合法 locale：早期语种竞态下算出的 want 会少一项，按 want 封会把这格永久锁死
          guardAttr(alts[i], 'content', function (v) { return ALTS.indexOf(v) >= 0; });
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

  window.__nihonCanonLang = { apply: apply, key: key, selfUrl: selfUrl };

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
