/* 日本站 · 同年两条史事被同一句盖掉（v196 / sy1）
   主包 _enMilestoneHeadline / _enMilestoneSite 的兜底表按「断代:年份」取键
   （enLocale.milestones["kamakura:1185"]），一旦同一帧同一年有两条史事，两条就都
   渲染成同一句：鎌倉 1185 的「壇ノ浦の戦い」在日文与英文界面变成「地頭・守護の設置」，
   平氏覆灭那条整条消失；英文界面另有首屏先于 headlineEn 写入就画出年表的时序问题，
   列表两行一起停在兜底句上（气球晚画，反而是对的）。
   这里只做两件事：
     ① 包住 milestoneHeadline / milestoneSite —— 该年确实有多条时，改用这一条自己的
        headline / headlineEn / site / siteEn；单条年份照旧走主包原逻辑
     ② 挂好后把当前断代的年表面板重画一次，修掉首屏已经画错的行
   不改数据、不加请求、只在真有同年冲突时生效（全站只有 1185、1868 两处）。 */
(function () {
  'use strict';
  if (window.__NI_SAMEYEAR_FIX__) return;
  window.__NI_SAMEYEAR_FIX__ = 1;

  /* 冲突年份里、英文界面又没有 siteEn 的地点。只补真正缺的那一个：
     壇ノ浦（長門国赤間関）在今下関市，主包兜底表按年份会把它写成鎌倉。 */
  var SITE_EN = { '\u4e0b\u95a2': 'Shimonoseki' };

  function docLocale() {
    return (document.documentElement.getAttribute('data-locale') || '').toLowerCase();
  }
  function isJaUI() { return docLocale().indexOf('ja') === 0; }
  function isEnUI() { return docLocale().indexOf('en') === 0; }

  /* 缓存每帧的「同年多条」年份表；无冲突的帧返回空对象 */
  function collisions(dy) {
    if (!dy || !dy.milestones || !dy.milestones.length) return null;
    var hit = dy.__niSameYear;
    if (hit) return hit;
    var count = {}, out = {}, i, y;
    for (i = 0; i < dy.milestones.length; i++) {
      y = dy.milestones[i].year;
      count[y] = (count[y] || 0) + 1;
    }
    for (y in count) { if (count[y] > 1) out[y] = count[y]; }
    try {
      Object.defineProperty(dy, '__niSameYear', { value: out, configurable: true });
    } catch (e) {
      dy.__niSameYear = out;
    }
    return out;
  }

  function refresh(a) {
    try {
      var dy = a.dynasties && a.dynasties[a.dynastyIdx];
      if (!dy || !collisions(dy)) return;
      if (typeof a._renderChroniclePane === 'function') a._renderChroniclePane(dy);
    } catch (e) {}
  }

  function patch(a) {
    if (!a || a.__niSameYearPatched) return !!a;
    if (typeof a.milestoneHeadline !== 'function' || typeof a.milestoneSite !== 'function') return false;
    var origHead = a.milestoneHeadline;
    var origSite = a.milestoneSite;

    a.milestoneHeadline = function (dy, m) {
      var c = m && collisions(dy);
      if (c && c[m.year]) {
        if (isEnUI() && !isJaUI() && m.headlineEn) return m.headlineEn;
        if (m.headline) return m.headline;
      }
      return origHead.call(this, dy, m);
    };

    a.milestoneSite = function (dy, m) {
      var c = m && collisions(dy);
      if (c && c[m.year] && m.site) {
        if (isJaUI()) return m.site;
        if (isEnUI()) {
          if (m.siteEn) return m.siteEn;
          if (SITE_EN[m.site]) return SITE_EN[m.site];
          /* 其余地点交给主包自己的译法，别把汉字漏进英文界面 */
          return origSite.call(this, dy, m);
        }
        return m.site;
      }
      return origSite.call(this, dy, m);
    };

    a.__niSameYearPatched = 1;
    refresh(a);
    return true;
  }

  var tries = 0;
  function boot() {
    if (patch(window.atlasApp)) return;
    if (++tries > 400) return;
    setTimeout(boot, 120);
  }
  boot();

  /* 切语言会重画年表，画完再校一次；只在有冲突的帧上动手 */
  try {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].attributeName === 'data-locale') {
          setTimeout(function () { refresh(window.atlasApp); }, 80);
          return;
        }
      }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale'] });
  } catch (e) {}
})();
