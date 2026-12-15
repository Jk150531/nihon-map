/* 日本站 · 英文界面势力/藩名补译（v154 / ptm1）
   「较上一帧」那行、政权面板与悬停提示都走 atlasApp.trTerm，英文词条来自内建词表加数据里的
   enLocale.dict；江户诸藩、幕末佐幕倒幕两阵营、室町守护家的氏名（山名氏 / 畠山氏 …）都不在表里，
   英文界面里会整段显示中文。这里包一层 trTerm，只对整串全等的词条出手，其余原样透传；
   中/日文界面直接不装。装好后把当前帧图例重画一遍，不挪镜头。 */
(function () {
  'use strict';
  if (window.__NIHON_POLITY_TERMS_EN__) return;
  window.__NIHON_POLITY_TERMS_EN__ = true;

  var DICT = {
    '江戸幕府': 'Edo Shogunate',
    '御三家': 'The Three Houses (Gosanke)',
    '前田加賀': 'Maeda (Kaga)',
    '越前松平': 'Echizen Matsudaira',
    '島津薩摩': 'Shimazu (Satsuma)',
    '毛利長州': 'Mori (Choshu)',
    '浅野広島': 'Asano (Hiroshima)',
    '細川熊本': 'Hosokawa (Kumamoto)',
    '黒田福岡': 'Kuroda (Fukuoka)',
    '鍋島佐賀': 'Nabeshima (Saga)',
    '池田鳥取': 'Ikeda (Tottori)',
    '池田岡山': 'Ikeda (Okayama)',
    '佐竹秋田': 'Satake (Akita)',
    '伊達仙台': 'Date (Sendai)',
    '南部盛岡': 'Nanbu (Morioka)',
    '上杉米沢': 'Uesugi (Yonezawa)',
    '蒲生会津': 'Gamo (Aizu)',
    '藤堂津': 'Todo (Tsu)',
    '蜂須賀徳島': 'Hachisuka (Tokushima)',
    '山内土佐': 'Yamauchi (Tosa)',
    '堀尾出雲': 'Horio (Izumo)',
    '伊予諸藩': 'Iyo domains',
    '松前蝦夷': 'Matsumae (Ezo)',
    '宗対馬': 'So (Tsushima)',
    '諸藩': 'Domains',
    '旧幕府・天領': 'Old shogunate and tenryo',
    '会津（佐幕）': 'Aizu (shogunate side)',
    '御三家（佐幕）': 'The Three Houses (shogunate side)',
    '前田加賀（佐幕）': 'Maeda (Kaga, shogunate side)',
    '越前松平（佐幕）': 'Echizen Matsudaira (shogunate side)',
    '島津薩摩（倒幕）': 'Shimazu (Satsuma, loyalist)',
    '毛利長州（倒幕）': 'Mori (Choshu, loyalist)',
    '山内土佐（倒幕）': 'Yamauchi (Tosa, loyalist)',
    '鍋島佐賀（佐幕）': 'Nabeshima (Saga, shogunate side)',
    '浅野広島（佐幕）': 'Asano (Hiroshima, shogunate side)',
    '細川熊本（佐幕）': 'Hosokawa (Kumamoto, shogunate side)',
    '黒田福岡（佐幕）': 'Kuroda (Fukuoka, shogunate side)',
    '伊予諸藩（佐幕）': 'Iyo domains (shogunate side)',
    '松平出雲（佐幕）': 'Matsudaira (Izumo, shogunate side)',
    '池田鳥取（佐幕）': 'Ikeda (Tottori, shogunate side)',
    '池田岡山（佐幕）': 'Ikeda (Okayama, shogunate side)',
    '佐竹秋田（佐幕）': 'Satake (Akita, shogunate side)',
    '伊達仙台（佐幕）': 'Date (Sendai, shogunate side)',
    '南部盛岡（佐幕）': 'Nanbu (Morioka, shogunate side)',
    '上杉米沢（佐幕）': 'Uesugi (Yonezawa, shogunate side)',
    '藤堂津（佐幕）': 'Todo (Tsu, shogunate side)',
    '蜂須賀徳島（佐幕）': 'Hachisuka (Tokushima, shogunate side)',
    '宗対馬（佐幕）': 'So (Tsushima, shogunate side)',
    '松前（佐幕）': 'Matsumae (shogunate side)',
    '諸藩（佐幕）': 'Domains (shogunate side)',
    '藤原氏（興福寺）': 'Fujiwara (Kofuku-ji)',
    '寺社領': 'Temple and shrine lands',
    '国衙領': 'Kokuga estates',
    '畠山氏': 'Hatakeyama',
    '六角氏': 'Rokkaku',
    '斯波氏': 'Shiba',
    '土岐氏': 'Toki',
    '少弐氏': 'Shoni',
    '蘆名氏': 'Ashina',
    '佐竹氏': 'Satake',
    '一条氏': 'Ichijo',
    '河野氏': 'Kono',
    '赤松氏': 'Akamatsu',
    '山名氏': 'Yamana',
    '姉小路氏': 'Anegakoji',
    '三好氏': 'Miyoshi',
    '龍造寺氏': 'Ryuzoji',
    '里見氏': 'Satomi',
    '長尾氏（上杉）': 'Nagao (Uesugi)',
    '本願寺': 'Hongan-ji',
    '大日本帝国': 'Empire of Japan',
    '大日本帝国（廃藩置県）': 'Empire of Japan (abolition of domains)',
    '义渠': 'Yiqu',
    '鲜虞': 'Xianyu'
  };

  function isEn() {
    var l = document.documentElement.getAttribute('data-locale') || '';
    return l.indexOf('en') === 0;
  }

  function wrap() {
    if (!isEn()) return false;
    var A = window.atlasApp;
    if (!A || typeof A.trTerm !== 'function') return false;
    if (A.__niPtmWrapped) return true;
    var orig = A.trTerm;
    A.trTerm = function (t) {
      if (Object.prototype.hasOwnProperty.call(DICT, t)) return DICT[t];
      return orig.call(this, t);
    };
    A.__niPtmWrapped = 1;
    /* 当前帧已经画好，词表换不回去，重画一次图例卡（含「较上一帧」行），镜头不动 */
    try {
      if (typeof A._renderLegendBox === 'function' && A.lastRenderedSnap) A._renderLegendBox(A.lastRenderedSnap);
    } catch (e) {}
    return true;
  }

  if (!wrap()) {
    var t0 = 0;
    var iv = setInterval(function () {
      if (wrap() || ++t0 > 200) clearInterval(iv);
    }, 150);
  }
  /* 语言可能被来回切；切回英文时补装 */
  try {
    new MutationObserver(function () { wrap(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
})();
