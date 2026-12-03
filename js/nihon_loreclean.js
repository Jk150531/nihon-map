/* 日本站 · 断掉主站中国史事库（lore_detail.js 5MB）的懒加载，
   让搜索索引只含日本断代/事件/国府/俳句，不出现中国人物与史事条目。 */
(function () {
  "use strict";
  if (window.__NIHON_LORECLEAN__) return;
  window.__NIHON_LORECLEAN__ = true;

  window.ATLAS_LORE_DATA = window.ATLAS_LORE_DATA || {};

  var iv = setInterval(function () {
    var app = window.atlasApp;
    if (!app) return;
    clearInterval(iv);
    try {
      app._ensureLoreDetail = function () { return Promise.resolve({}); };
      app._isLoreDetailLoaded = function () { return false; };
      app._ensureLoreShards = function () { return Promise.resolve(); };
      app._loreDetailLoaded = true;
      app.searchIndex = null;
      app._sampleQueriesCache = null;
      app._loreDetailPromise = null;
    } catch (e) {}
  }, 200);
})();
