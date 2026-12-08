/* nihon_china_era_fix.js — 指到中国（以及朝鲜、俄国、台湾、菲律宾）时，
 * 浮层里的名字跟着年代走，不再一律「清・中国」。
 *
 * 原因：邻国色块是同一套底图数据，dataset.countryTitle 写死了一个名（清・中国），
 * 主包把它当「今：」写在浮层里。左侧的国名小字早就按年代改过（nihon_neighbor_era.js），
 * 只有浮层这一行还留着旧名。
 *
 * 做法：包一层 atlasApp._showHoverTip，把那一行改写成「年代 · 当时国名」；
 * 顺手把色块的 data-country-title 也改成当时的名字，两者不再互相矛盾。
 * 纯 DOM 文本，没有新请求，没有数据下载。
 */
(function () {
  'use strict';
  if (window.__NI_CN_ERA__) return;
  window.__NI_CN_ERA__ = 1;

  var EN = {
    '漢・中国': 'Han · China', '三国・中国': 'Three Kingdoms · China', '晋・中国': 'Jin · China',
    '東晋・中国': 'Eastern Jin · China', '南北朝・中国': 'Northern & Southern · China',
    '隋・中国': 'Sui · China', '唐・中国': 'Tang · China', '五代・中国': 'Five Dynasties · China',
    '宋・中国': 'Song · China', '元・中国': 'Yuan · China', '明・中国': 'Ming · China',
    '清・中国': 'Qing · China', '民国・中国': 'Republic of China', '中国': 'China',
    '三国・朝鮮': 'Three Kingdoms · Korea', '統一新羅': 'Unified Silla', '高麗': 'Goryeo',
    '朝鮮': 'Joseon', '日本領朝鮮': 'Korea under Japan', '韓国・朝鮮': 'Korea',
    '北方諸族': 'Northern Peoples', 'モスクワ': 'Muscovy', 'ロシア帝国': 'Russian Empire',
    'ソ連': 'USSR', 'ロシア': 'Russia',
    '夷洲': 'Yizhou', '臺灣': 'Taiwan', '日本領台湾': 'Taiwan under Japan', '台湾': 'Taiwan',
    '先住民諸族': 'Indigenous Peoples', 'スペイン領': 'Spanish Rule', 'アメリカ領': 'US Rule',
    '比律賓': 'Philippines'
  };

  function china(y) {
    if (y < 220) return '漢・中国';
    if (y < 265) return '三国・中国';
    if (y < 316) return '晋・中国';
    if (y < 420) return '東晋・中国';
    if (y < 589) return '南北朝・中国';
    if (y < 618) return '隋・中国';
    if (y < 907) return '唐・中国';
    if (y < 960) return '五代・中国';
    if (y < 1271) return '宋・中国';
    if (y < 1368) return '元・中国';
    if (y < 1644) return '明・中国';
    if (y < 1912) return '清・中国';
    if (y < 1949) return '民国・中国';
    return '中国';
  }
  function korea(y) {
    if (y < 676) return '三国・朝鮮';
    if (y < 918) return '統一新羅';
    if (y < 1392) return '高麗';
    if (y < 1910) return '朝鮮';
    if (y < 1945) return '日本領朝鮮';
    return '韓国・朝鮮';
  }
  function north(y) {
    if (y < 1480) return '北方諸族';
    if (y < 1721) return 'モスクワ';
    if (y < 1917) return 'ロシア帝国';
    if (y < 1991) return 'ソ連';
    return 'ロシア';
  }
  function taiwan(y) {
    if (y < 1600) return '夷洲';
    if (y < 1895) return '臺灣';
    if (y < 1945) return '日本領台湾';
    return '台湾';
  }
  function philippines(y) {
    if (y < 1565) return '先住民諸族';
    if (y < 1898) return 'スペイン領';
    if (y < 1946) return 'アメリカ領';
    return '比律賓';
  }

  /* 只认这五类邻国，其余地名一律不动 */
  function eraName(raw, y) {
    if (!raw) return null;
    if (raw.indexOf('中国') >= 0) return china(y);
    if (raw.indexOf('朝鮮') >= 0 || raw.indexOf('高麗') >= 0 || raw.indexOf('新羅') >= 0 || raw.indexOf('百済') >= 0 || raw.indexOf('高句麗') >= 0) return korea(y);
    if (raw.indexOf('ロシア') >= 0 || raw.indexOf('ソ連') >= 0) return north(y);
    if (raw.indexOf('台湾') >= 0 || raw.indexOf('臺灣') >= 0 || raw.indexOf('夷洲') >= 0) return taiwan(y);
    if (raw.indexOf('比律賓') >= 0) return philippines(y);
    return null;
  }

  function isEn() {
    return (document.documentElement.getAttribute('data-locale') || '') === 'en';
  }
  function nowYear() {
    var a = window.atlasApp;
    if (a && typeof a.year === 'number' && isFinite(a.year)) return a.year;
    return null;
  }
  function yearText(y) {
    if (isEn()) return y < 0 ? (-y) + ' BCE' : y + ' CE';
    return y < 0 ? '前' + (-y) + '年' : y + '年';
  }
  function label(raw, y) {
    var name = eraName(raw, y);
    if (!name) return null;
    return (isEn() ? (EN[name] || name) : name);
  }

  /* 英文字面反查回日文原名，才能判断是内政还是邻国 */
  function fromEn(txt) {
    if (!txt) return '';
    for (var k in EN) { if (EN[k] === txt) return k; }
    return '';
  }

  /* 把「今：清・中国」这类子行换成「350年 · 東晋・中国」 */
  function rewrite(html, y) {
    if (!html || y == null) return html;
    return html.replace(/<div class="tt-sub">(今：|Today: )?([^<]{1,24})<\/div>/g, function (all, pre, text) {
      var t = (text || '').trim();
      var name = eraName(t, y);
      if (!name) name = eraName(fromEn(t), y);
      if (!name) return all;
      return '<div class="tt-sub">' + yearText(y) + ' · ' + (isEn() ? (EN[name] || name) : name) + '</div>';
    });
  }

  function wrapTip() {
    var a = window.atlasApp;
    if (!a) return false;
    var proto = Object.getPrototypeOf(a);
    if (!proto || typeof proto._showHoverTip !== 'function') return false;
    if (proto._showHoverTip.__niCnEra) return true;
    var orig = proto._showHoverTip;
    var patched = function (el, html, anchor) {
      var y = nowYear();
      var out = html;
      try { out = rewrite(html, y); } catch (e) { out = html; }
      return orig.call(this, el, out, anchor);
    };
    patched.__niCnEra = true;
    proto._showHoverTip = patched;
    return true;
  }

  /* 色块自身的数据属性也跟着年代走，免得别的读取处又是清 */
  function syncShapes() {
    var y = nowYear();
    if (y == null) return;
    var list = document.querySelectorAll('.neighbor-shape');
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s.dataset.niBase) s.dataset.niBase = s.dataset.countryTitle || '';
      var lb = eraName(s.dataset.niBase, y);
      if (lb && s.dataset.countryTitle !== lb) s.dataset.countryTitle = lb;
    }
  }

  function tick() {
    if (!wrapTip()) return;
    syncShapes();
  }

  function boot() {
    var n = 0;
    var iv = setInterval(function () {
      tick();
      if (n++ > 40) clearInterval(iv);
    }, 400);
    setTimeout(tick, 0);
    window.addEventListener('pageshow', function () { setTimeout(tick, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(tick, 0); });
})();
