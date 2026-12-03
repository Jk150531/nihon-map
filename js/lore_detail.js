/* 日本站 · lore 详情占位：主站的 lore_detail.js 未随本站分发，
   这里只负责置位已加载标志，避免点选人物/势力时进入无限等待。 */
(function () {
  window.ATLAS_LORE_DETAIL_LOADED = true;
  var D = window.ATLAS_LORE_DATA = window.ATLAS_LORE_DATA || {};
  if (!Array.isArray(D.PLACE_LANDMARK_EVENTS)) D.PLACE_LANDMARK_EVENTS = [];
  if (!D.PLACE_LANDMARK_EVENTS.length) {
    D.PLACE_LANDMARK_EVENTS.push({ zh: "平安京", en: "Heian-kyo", dynastyKey: "heian", year: 794, site: "平安京", coord: [135.81, 35.01], remark: "桓武天皇迁都" });
  }
})();
