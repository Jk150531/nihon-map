/* nihon_band_labels.js — 底部年表带里的朝代名被拦腰切断
 *
 * 年表带的每一段宽度按年份比例算，英文朝代名（"N. & S. Courts" / "Sengoku" / "Azuchi"）
 * 比中文、日文的两三个字长得多。主包只在窄到某个阈值时整块隐去，中间宽度就把字直接切一半：
 * 900px 宽下出现 "N. & S. Cour"、"Sengo"、"Azu"，像打错字。
 *
 * 规则改成三条：能放下就原样；放不下先换公认短名（Nanboku / Sengoku / Azuchi）；
 * 还放不下就按实际宽度逐档缩字号（最低 8px）；缩到 8px 仍放不下才整块隐去。
 * 一律用真实 DOM 的 scrollWidth 判定，绝不留半截字母。窗口变宽后自动恢复。
 * 只在现有节点上改样式，不新增请求。
 */
(function () {
  'use strict';
  if (window.__NI_BAND_LABELS__) return;
  window.__NI_BAND_LABELS__ = 1;

  var ABBR = {
    'N. & S. Courts': 'Nanboku',
    'N. & S. Court': 'Nanboku',
    'N&S Courts': 'Nanboku',
    'Northern & Southern Courts': 'Nanboku',
    'Warring States': 'Sengoku',
    'Azuchi-Momoyama': 'Azuchi',
    'Azuchi–Momoyama': 'Azuchi'
  };

  function clipped(el) { return el.scrollWidth > el.clientWidth + 1; }

  function reset(el) {
    if (el.dataset.niBandFs) { el.style.removeProperty('font-size'); delete el.dataset.niBandFs; }
    if (el.dataset.niBandHide) { el.style.removeProperty('opacity'); delete el.dataset.niBandHide; }
    if (el.dataset.niBandAbbr) {
      if (el.dataset.niBandOrig) el.textContent = el.dataset.niBandOrig;
      delete el.dataset.niBandAbbr;
      delete el.dataset.niBandOrig;
    }
  }

  function fix() {
    var nodes = document.querySelectorAll('.band-label');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.clientWidth <= 0) continue;          /* 主包自己隐去的，别插手 */
      if (!el.dataset.niBandKey) el.dataset.niBandKey = '';
      var key = el.clientWidth + '|' + (el.textContent || '').trim();
      if (el.dataset.niBandKey === key && !clipped(el)) continue;  /* 没变化且没切，省事 */

      /* 先清掉自己上一轮加的东西再判断原状 */
      if (el.dataset.niBandFs || el.dataset.niBandHide || el.dataset.niBandAbbr) reset(el);
      if (!clipped(el)) { el.dataset.niBandKey = key; continue; }

      var txt = el.textContent.trim();
      var alt = ABBR[txt];
      if (alt) {
        el.dataset.niBandOrig = txt;
        el.textContent = alt;
        el.dataset.niBandAbbr = '1';
        if (!clipped(el)) { el.dataset.niBandKey = el.clientWidth + '|' + alt; continue; }
      }

      var base = parseFloat(getComputedStyle(el).fontSize) || 10.8;
      var done = false;
      for (var f = base - 0.5; f >= 8; f -= 0.5) {
        el.style.setProperty('font-size', f + 'px', 'important');
        el.dataset.niBandFs = String(f);
        if (!clipped(el)) { done = true; break; }
      }
      if (!done) {
        el.style.removeProperty('font-size');
        delete el.dataset.niBandFs;
        el.style.setProperty('opacity', '0', 'important');
        el.dataset.niBandHide = '1';
      }
      el.dataset.niBandKey = el.clientWidth + '|' + el.textContent.trim();
    }
  }

  function boot() {
    fix();
    setInterval(fix, 900);
    window.addEventListener('resize', function () { setTimeout(fix, 150); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
