/* 日本站 · 年表地点错国（v198 / sf1）
   主包按「断代:年份」查一张 ja/en 地点表，表里给的是省级近似「X国府」。
   多数条目只是粗，但不是错国；1575 長篠の戦い 是例外：
   战场（長篠城・設楽原）在 三河国設楽郡（今 愛知県新城市），表里写的却是
   「遠江国府 / Totomi provincial seat」—— 隔了一个国，属硬错。
   数据里 m.site='長篠' 本来是对的，只有 ja/en 界面被表压掉（zh 走 m.site 正常）。
   这里按「断代:年份」覆盖经核实的条目，其余一律原放行；
   不改数据、不加请求、不碰年表结构。 */
(function () {
  'use strict';
  if (window.__NI_SITE_FIX__) return;
  window.__NI_SITE_FIX__ = 1;

  var FIX = {
    /* 1575 長篠の戦い：三河国設楽郡（設楽原・長篠城） */
    'azuchi:1575': { ja: '三河国設楽郡', en: 'Shitara, Mikawa', zh: '三河国設楽郡' }
  };

  function docLocale() {
    return (document.documentElement.getAttribute('data-locale') || '').toLowerCase();
  }
  function pick(f) {
    var l = docLocale();
    if (l.indexOf('en') === 0) return f.en;
    if (l.indexOf('ja') === 0) return f.ja;
    return f.zh;
  }

  function patch(a) {
    if (!a || a.__niSiteFixPatched) return !!a;
    if (typeof a.milestoneSite !== 'function') return false;
    var orig = a.milestoneSite;
    a.milestoneSite = function (dy, m) {
      var f = (dy && dy.key && m && m.year != null) ? FIX[dy.key + ':' + m.year] : null;
      if (f) return pick(f);
      return orig.apply(this, arguments);
    };
    a.__niSiteFixPatched = 1;
    return true;
  }

  /* 挂好后把当前帧的年表面板重画一次，修掉首屏已经画错的行 */
  function refresh() {
    try {
      var a = window.atlasApp;
      if (!a || !a.__niSiteFixPatched) return;
      var dy = a.dynasties && a.dynasties[a.dynastyIdx];
      if (dy && typeof a._renderChroniclePane === 'function') a._renderChroniclePane(dy);
    } catch (e) {}
  }

  var tries = 0;
  function boot() {
    if (patch(window.atlasApp)) { setTimeout(refresh, 60); return; }
    if (++tries > 400) return;
    setTimeout(boot, 120);
  }
  boot();

  /* 切语言会重画年表，画完再校一次 */
  try {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].attributeName === 'data-locale') { setTimeout(refresh, 90); return; }
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale'] });
  } catch (e) {}
})();
