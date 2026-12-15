/* 日本站 · 侧栏「本部署说明与数据许可」内两段说明（v157 / dsl1）
   主包在 en/ja 下只换 #txt-disclaimer 与 <summary>，details 内的两段许可正文仍是中文。
   这里按界面语言替换这两段；中/日/英三份都在本文件里，切语言时跟着切。 */
(function () {
  'use strict';
  if (window.__NIHON_LICNOTE__) return;
  window.__NIHON_LICNOTE__ = true;

  var P1 = {
    en: 'This is an independent historical map of Japan. Its code framework follows DeanChensj / jiangshan-map (GNU GPL-3.0) and is released under GPL-3.0. Province and old-district boundaries are derived from the Historic Province and District Boundaries dataset (CODH) and the Bakumatsu-Meiji topographic boundary data (National Institutes for the Humanities), provided under CC BY-NC 4.0 with attribution kept in the footer; commercial use requires separate permission from the National Institutes for the Humanities. Elevation data comes from AWS Open Data Terrain Tiles.',
    ja: '本サイトは独立した日本歴史地図のプロジェクトです。コードの枠組みは DeanChensj / jiangshan-map（GNU GPL-3.0）を参考にし、GPL-3.0 で公開しています。令制国界と旧郡のデータは『旧国・旧郡境界データセット』（CODH 制作）および「幕末明治地勢地図境界データ」（人間文化研究機構 制作）を加工したもので、CC BY-NC 4.0 で提供し、クレジットはフッターに掲げています。商用利用には人間文化研究機構の別途許諾が必要です。標高データは AWS Open Data Terrain Tiles によります。'
  };
  var P2 = {
    en: 'Relief shading is generated from AWS Open Data Terrain Tiles (SRTM / GMTED2010 / ETOPO). All boundaries are schematic reconstructions based on historical sources and must not be used as an authoritative or surveying reference.',
    ja: '地形の陰影は AWS Open Data Terrain Tiles（SRTM / GMTED2010 / ETOPO）から生成しています。すべての境界は史資料に基づく模式的な復元であり、権威ある境界や測量の根拠として用いることはできません。'
  };

  function locale() {
    var de = document.documentElement;
    return de.getAttribute('data-locale') || de.lang || 'zh';
  }

  function nodes() {
    var d = document.querySelector('aside#chronicle-pane details.disclaimer-box');
    if (!d) d = document.querySelector('details.disclaimer-box');
    if (!d) return null;
    var ps = d.querySelectorAll('p');
    if (ps.length < 2) return null;
    return [ps[0], ps[1]];
  }

  var ZH = null;

  function apply() {
    var n = nodes();
    if (!n) return false;
    if (!ZH) ZH = [n[0].textContent, n[1].textContent];
    var loc = locale(), a, b;
    if (loc.indexOf('en') === 0) { a = P1.en; b = P2.en; }
    else if (loc.indexOf('ja') === 0) { a = P1.ja; b = P2.ja; }
    else { a = ZH[0]; b = ZH[1]; }
    if (n[0].textContent !== a) n[0].textContent = a;
    if (n[1].textContent !== b) n[1].textContent = b;
    return true;
  }

  if (!apply()) {
    var k = 0, iv = setInterval(function () {
      if (apply() || ++k > 40) clearInterval(iv);
    }, 250);
  }
  try {
    new MutationObserver(function () { apply(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
  /* 侧栏会被主包整块重绘，慢轮询兜一层；内容一致时不写，不会抖动 */
  var t = 0, it = setInterval(function () {
    apply();
    if (++t > 40) clearInterval(it);
  }, 1500);
  window.__NIHON_LICNOTE_APPLY__ = apply;
})();
