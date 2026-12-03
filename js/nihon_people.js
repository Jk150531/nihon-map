/* 日本站 · 史事库日本化：清空主站中国档案（401 人物 / 110 势力 / 186 地名 / 24 关隘 / 中国年表），
   写入 12 位日本人物档案，供搜索与侧栏命中；行迹点数据不由本项目伪造。 */
(function () {
  "use strict";
  if (window.__NIHON_PEOPLE__) return;
  window.__NIHON_PEOPLE__ = true;

  var P = [
    {key:"himiko", zh:"卑弥呼", en:"Himiko", courtesyZh:"邪马台国女王 · 魏志倭人传", courtesyEn:"Queen of Yamatai (Records of Wei)", dynastyKey:"wa", span:[175,248], aliases:["卑彌呼","邪馬台国","邪马台"], evCount:3},
    {key:"shotoku", zh:"圣德太子", en:"Prince Shotoku", courtesyZh:"厩户皇子 · 十七条宪法", courtesyEn:"Regent, Seventeen-Article Constitution", dynastyKey:"asuka", span:[574,622], aliases:["聖徳太子","厩戸皇子","上宮"], evCount:4},
    {key:"murasaki", zh:"紫式部", en:"Murasaki Shikibu", courtesyZh:"源氏物语作者 · 宫廷女官", courtesyEn:"Author of The Tale of Genji", dynastyKey:"heian", span:[973,1014], aliases:["紫式部","源氏物語"], evCount:2},
    {key:"seishonagon", zh:"清少纳言", en:"Sei Shonagon", courtesyZh:"枕草子作者 · 一条天皇女官", courtesyEn:"Author of The Pillow Book", dynastyKey:"heian", span:[966,1025], aliases:["清少納言","枕草子"], evCount:2},
    {key:"kukai", zh:"空海", en:"Kukai (Kobo Daishi)", courtesyZh:"弘法大师 · 唐密东传", courtesyEn:"Founder of Shingon in Japan", dynastyKey:"heian", span:[774,835], aliases:["空海","弘法大師","遍照金剛"], evCount:3},
    {key:"yoritomo", zh:"源赖朝", en:"Minamoto no Yoritomo", courtesyZh:"镰仓幕府首任征夷大将军", courtesyEn:"First Kamakura shogun", dynastyKey:"kamakura", span:[1147,1199], aliases:["源頼朝","鎌倉殿"], evCount:4},
    {key:"tokimune", zh:"北条时宗", en:"Hojo Tokimune", courtesyZh:"执权 · 两次击退元军", courtesyEn:"Regent who repelled the Mongols", dynastyKey:"kamakura", span:[1251,1284], aliases:["北条時宗","執権"], evCount:3},
    {key:"nobunaga", zh:"织田信长", en:"Oda Nobunaga", courtesyZh:"第六天魔王 · 天下布武", courtesyEn:"Unifier of the central provinces", dynastyKey:"sengoku", span:[1534,1582], aliases:["織田信長","信長","魔王"], evCount:6},
    {key:"hideyoshi", zh:"丰臣秀吉", en:"Toyotomi Hideyoshi", courtesyZh:"关白 · 太阁 · 文禄庆长之役", courtesyEn:"Imperial regent, Korean invasions", dynastyKey:"azuchi", span:[1537,1598], aliases:["豊臣秀吉","秀吉","太閤"], evCount:5},
    {key:"ieyasu", zh:"德川家康", en:"Tokugawa Ieyasu", courtesyZh:"江户幕府开创者 · 关原", courtesyEn:"Founder of the Edo shogunate", dynastyKey:"nihon", span:[1543,1616], aliases:["徳川家康","家康","江戸幕府"], evCount:5},
    {key:"basho", zh:"松尾芭蕉", en:"Matsuo Basho", courtesyZh:"俳谐师 · 奥之细道", courtesyEn:"Haiku master, Narrow Road to the Deep North", dynastyKey:"nihon", span:[1644,1694], aliases:["松尾芭蕉","芭蕉","奥の細道"], evCount:3},
    {key:"saigo", zh:"西乡隆盛", en:"Saigo Takamori", courtesyZh:"维新三杰 · 西南战争", courtesyEn:"Meiji restoration leader, Satsuma Rebellion", dynastyKey:"meiji", span:[1828,1877], aliases:["西郷隆盛","西郷","西南戦争"], evCount:4}
  ];

  function apply() {
    var D = window.ATLAS_LORE_DATA;
    if (!D) return false;
    D.PERSON_PROFILES = P.map(function (p) {
      return {journeyKey:p.key, key:p.key, zh:p.zh, en:p.en, courtesyZh:p.courtesyZh,
              courtesyEn:p.courtesyEn, dynastyKey:p.dynastyKey, span:p.span,
              aliases:p.aliases || [], evCount:p.evCount || 2};
    });
    D.CHUNQIU_POLITY_PLACES = {};
    D.CHINESE_ERA_SPANS = {};
    D.REGIONAL_ERA_TRACKS = {};
    D.STRATEGIC_PASSES = [];
    D.PLACE_GAZETTEER = {};
    D.POLITY_PROFILES = {};
    D.GUQIN_TRACKS = [];
    return true;
  }

  if (!apply()) {
    var iv = setInterval(function () {
      if (apply()) {
        clearInterval(iv);
        try { if (window.atlasApp) { window.atlasApp.searchIndex = null; window.atlasApp._sampleQueriesCache = null; } } catch (e) {}
      }
    }, 150);
  } else {
    try { if (window.atlasApp) window.atlasApp.searchIndex = null; } catch (e) {}
  }
})();
