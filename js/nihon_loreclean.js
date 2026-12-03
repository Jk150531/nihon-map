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

/* night-ja18 · 空图层开关隐藏：日本分支 CORRIDOR_DATA 为空（未收日本街道/关所数据），
   把「山川关隘」勾选片隐藏并取消勾选，避免留一个点了没反应的开关。 */
(function () {
  "use strict";
  function hideEmptyCorridors() {
    try {
      var cd = window.CORRIDOR_DATA;
      if (!(Array.isArray(cd) && cd.length === 0)) return false;
      var inp = document.getElementById("chk-corridors");
      if (!inp) return false;
      var chip = (inp.closest && inp.closest(".layer-chip")) || inp.parentNode;
      if (!chip) return false;
      if (inp.checked) {
        inp.checked = false;
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      }
      chip.style.display = "none";
      chip.setAttribute("aria-hidden", "true");
      chip.setAttribute("data-empty-layer", "1");
      return true;
    } catch (e) { return false; }
  }
  function retry() { if (!hideEmptyCorridors()) setTimeout(hideEmptyCorridors, 1200); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", retry);
  else retry();
  setTimeout(retry, 1500);
})();
