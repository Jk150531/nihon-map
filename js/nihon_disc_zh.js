/* 免责与许可段的中文写法（v232 / dz1）
 *
 * 问题：这段是唯一带法律口吻的正文，但中文界面的句子里直接嵌了日文库名，
 * 还夹着日语语法「を加工」，繁中版更是另一套旧文案（「歷史疆域與政區為示意性近似」），
 * 与简中版内容、年份口径都不一致。
 *   简体：「令制国界为『旧国・旧郡境界データセット』加工所得…」
 *   繁中：「…『旧国・旧郡境界データセット』（CODH 製作）「幕末明治地勢地図境界データ」（人間文化研究機構 製作）を加工」
 *
 * 做法：给简中/繁中各一份统一文案（库名保留原名作括注），boot 后写回；
 * 日文界面（原文即日文）与英文界面不动，避免与 nihon_ja_native / EN_DISC 打架。
 */
(function () {
  'use strict';

  function loc() {
    var de = document.documentElement;
    var h = (de.getAttribute('lang') || '').toLowerCase();
    if (h === 'zh-hant' || h === 'zh-tw' || h === 'zh-hk') return 'hant';
    var d = (de.getAttribute('data-locale') || '').toLowerCase();
    if (d === 'zh-tw' || d === 'zh-hk' || d === 'zh-mo' || d === 'hant') return 'hant';
    if (d === 'zh') return 'zh';
    return '';
  }

  var ZH = {
    d1: '令制国界据「旧国·旧郡境界数据集」（旧国・旧郡境界データセット，CODH 编制）加工所得，属历史行政区分示意，非现代测绘边界。地形晕渲据 AWS Terrain Tiles（SRTM／GMTED／ETOPO 合成）公开高程数据。',
    p1: '本站为独立的日本历史地图项目，代码框架参考 DeanChensj / jiangshan-map（GNU GPL-3.0）并以 GPL-3.0 发布；日本令制国界与旧郡数据来自「旧国·旧郡境界数据集」（旧国・旧郡境界データセット，CODH 编制）与「幕末明治地势图边界数据」（幕末明治地勢地図境界データ，人间文化研究机构 编制），经加工后以 CC BY-NC 4.0 提供，署名保留于页脚；商业使用须另行取得人间文化研究机构授权。地形高程取自 AWS Open Data Terrain Tiles。',
    p2: '地形晕渲据 AWS Open Data Terrain Tiles（SRTM / GMTED2010 / ETOPO 合成）。所有边界均为据史籍的示意性复原，不可用作权威或测绘依据。'
  };

  var HANT = {
    d1: '令制國界據「舊國·舊郡境界資料集」（旧国・旧郡境界データセット，CODH 編製）加工所得，屬歷史行政區分示意，非現代測繪邊界。地形暈渲據 AWS Terrain Tiles（SRTM／GMTED／ETOPO 合成）公開高程資料。',
    p1: '本站為獨立的日本歷史地圖項目，代碼框架參考 DeanChensj / jiangshan-map（GNU GPL-3.0）並以 GPL-3.0 發布；日本令制國界與舊郡資料來自「舊國·舊郡境界資料集」（旧国・旧郡境界データセット，CODH 編製）與「幕末明治地勢圖邊界資料」（幕末明治地勢地図境界データ，人間文化研究機構 編製），經加工後以 CC BY-NC 4.0 提供，署名保留於頁腳；商業使用須另行取得人間文化研究機構授權。地形高程取自 AWS Open Data Terrain Tiles。',
    p2: '地形暈渲據 AWS Open Data Terrain Tiles（SRTM / GMTED2010 / ETOPO 合成）。所有邊界均為據史籍的示意性復原，不可用作權威或測繪依據。'
  };

  function setText(el, val) {
    if (!el) return;
    if ((el.textContent || '').trim() !== val) el.textContent = val;
  }

  function apply() {
    var L = loc();
    if (!L) return;
    var T = L === 'hant' ? HANT : ZH;
    setText(document.getElementById('txt-disclaimer'), T.d1);
    var ps = document.querySelectorAll('#chronicle-pane details p');
    if (ps.length) {
      setText(ps[0], T.p1);
      if (ps.length > 1) setText(ps[1], T.p2);
    }
    // 折叠区标题在繁中界面要跟字形走
    var sum = document.querySelector('#chronicle-pane details summary');
    if (sum) setText(sum, L === 'hant' ? '本部署說明與資料許可' : '本部署说明与数据许可');
  }

  function boot() {
    apply();
    try {
      new MutationObserver(apply).observe(document.documentElement, {
        attributes: true, attributeFilter: ['data-locale', 'lang']
      });
    } catch (e) {}
    var n = 0;
    var t = setInterval(function () { n++; apply(); if (n >= 10) clearInterval(t); }, 800);
    // 主包换年份/换语言会重建侧栏，盯住容器
    try {
      var pane = document.getElementById('chronicle-pane');
      if (pane) new MutationObserver(apply).observe(pane, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__NI_DISC_ZH__ = { apply: apply };
})();
