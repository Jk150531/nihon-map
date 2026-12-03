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
      app._isLoreDetailLoaded = function () { return true; };  // 日本站无额外 lore 分片，视为已加载，避免点选时无限等待
      app._ensureLoreShards = function () { return Promise.resolve(); };
      app._loreDetailLoaded = true;
      app.searchIndex = null;
      app._sampleQueriesCache = null;
      app._loreDetailPromise = null;
    // 日本站示例三人组（例句池由主站中国史写死，这里整体替换）
    app._pickSampleTrio = function () {
      var T = [
        { zh: "织田信长 丰臣秀吉 德川家康", en: "Oda Nobunaga, Toyotomi Hideyoshi, Tokugawa Ieyasu" },
        { zh: "源赖朝 北条时政 北条时赖", en: "Minamoto no Yoritomo, Hojo Tokimasa, Hojo Tokiyori" },
        { zh: "楠木正成 后醍醐天皇 足利尊氏", en: "Kusunoki Masashige, Emperor Go-Daigo, Ashikaga Takauji" },
        { zh: "圣德太子 苏我马子 小野妹子", en: "Prince Shotoku, Soga no Umako, Ono no Imoko" },
        { zh: "桓武天皇 最澄 空海", en: "Emperor Kanmu, Saicho, Kukai" },
        { zh: "平清盛 源义经 源赖朝", en: "Taira no Kiyomori, Minamoto no Yoshitsune, Minamoto no Yoritomo" },
        { zh: "武田信玄 上杉谦信 北条氏康", en: "Takeda Shingen, Uesugi Kenshin, Hojo Ujiyasu" },
        { zh: "福泽谕吉 大久保利通 伊藤博文", en: "Fukuzawa Yukichi, Okubo Toshimichi, Ito Hirobumi" }
      ];
      if (!this.__nihonTrio) this.__nihonTrio = T[Math.floor(Math.random() * T.length)];
      return this.__nihonTrio;
    };
    // 预热检索索引，聚焦搜索框时直接给示例，不停在「准备中」
    setTimeout(function () { try { app._ensureSearchIndex(); app.searchIndex && (app._sampleQueriesCache = null); } catch (e) {} }, 1200);

    } catch (e) {}
  }, 200);
})();
