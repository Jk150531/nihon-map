/* nihon_brand.js — 站名兜底：app 包里有三语 document.title 常量（旧名「日本歴史地図」），
   包体太大不便整包重推，这里在 Document.prototype 上接管 title 的 setter，
   写入时按语言映射成「大八洲図譜」，读到的始终是新名。 */
(function () {
  'use strict';
  if (window.__NI_BRAND__) return;
  window.__NI_BRAND__ = 1;

  var MAP = {
    '日本歴史地図 · 倭から明治（五畿七道・令制国）': '大八洲図譜 · 倭から明治（五畿七道・令制国）',
    '日本历史地图 · 倭国至明治（五畿七道 · 令制国）': '大八洲図譜 · 倭国至明治（五畿七道 · 令制国）',
    'Japanese Historical Atlas · Wa 250 to Meiji 1912': 'Ōyashima Zufu · Wa 250 to Meiji 1912'
  };
  function fix(v) {
    if (typeof v !== 'string') return v;
    if (MAP[v]) return MAP[v];
    return v
      .replace(/^日本歴史地図/, '大八洲図譜')
      .replace(/^日本历史地图/, '大八洲図譜')
      .replace(/^Japanese Historical Atlas/, 'Ōyashima Zufu');
  }

  try {
    var d = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
    if (d && d.set) {
      Object.defineProperty(Document.prototype, 'title', {
        configurable: true,
        enumerable: d.enumerable,
        get: d.get,
        set: function (v) { d.set.call(this, fix(v)); }
      });
    }
    document.title = document.title; /* 立即按新名重写一次 */
  } catch (e) {}
})();
