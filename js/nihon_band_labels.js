/* nihon_band_labels.js — 底部年表带里的朝代名要么被切一半，要么整段没有名字
 *
 * 年表带每格宽度按年份比例算，英文朝代名（"N. & S. Courts" / "Sengoku" / "Azuchi"）
 * 比中日的两三个字长得多。主包遇到窄格直接 display:none（1336—1573 一长段因此在英文下全空），
 * 中间宽度又会出现 "N. & S. Cour"、"Sengo"、"Azu" 这种半截字母。
 *
 * 处理三条：
 *   1) 放得下 → 原样；
 *   2) 被主包隐去、但格子本身够宽 → 换公认短名（Nanboku / Sengoku / Azuchi）并按实际宽度缩字号放回去；
 *   3) 放不下 → 逐档缩字号到 8px，仍放不下才隐去，绝不留半截字母。
 * 判定全用真实 DOM 的 scrollWidth 与格子宽度；结果按「格宽 + 原文」缓存，窗口变宽/切语言自动重算。
 * 只动现有节点样式，不新增请求。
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

  var MIN_RESTORE_CELL = 34;  /* 太窄的格子宁可不写，免得字贴到边上 */
  var MIN_FS = 8;

  function clipped(el) { return el.scrollWidth > el.clientWidth + 1; }

  function clearOwn(el) {
    if (el.dataset.niBandFs) { el.style.removeProperty('font-size'); delete el.dataset.niBandFs; }
    if (el.dataset.niBandHide) { el.style.removeProperty('opacity'); delete el.dataset.niBandHide; }
    if (el.dataset.niBandShow) {
      el.style.removeProperty('display');
      el.style.removeProperty('color');
      el.style.removeProperty('opacity');
      delete el.dataset.niBandShow;
    }
    if (el.dataset.niBandAbbr) {
      if (el.dataset.niBandOrig) el.textContent = el.dataset.niBandOrig;
      delete el.dataset.niBandAbbr;
      delete el.dataset.niBandOrig;
    }
  }

  function cellWidth(el) {
    var p = el.parentElement;
    return p ? p.getBoundingClientRect().width : el.getBoundingClientRect().width;
  }

  function visibleLabelColor() {
    var all = document.querySelectorAll('.band-label');
    for (var i = 0; i < all.length; i++) {
      if (all[i].clientWidth > 0) {
        var c = getComputedStyle(all[i]).color;
        if (c && c !== 'rgba(0, 0, 0, 0)') return c;
      }
    }
    return 'rgb(255, 250, 240)';
  }

  function shrinkToFit(el, limit) {
    var base = parseFloat(getComputedStyle(el).fontSize) || 10.8;
    for (var f = base; f >= MIN_FS; f -= 0.4) {
      var fs = Math.round(f * 10) / 10;
      el.style.setProperty('font-size', fs + 'px', 'important');
      el.dataset.niBandFs = String(fs);
      if (el.scrollWidth <= limit) return true;
    }
    return false;
  }

  function fix() {
    var nodes = document.querySelectorAll('.band-label');
    var visColor = nodes.length ? visibleLabelColor() : 'rgb(255, 250, 240)';
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var pw = cellWidth(el);
      if (pw < 8) continue;

      var orig = el.dataset.niBandOrig || el.textContent.trim();
      var key = Math.round(pw) + '|' + orig;
      if (el.dataset.niBandKey === key) continue;

      clearOwn(el);                       /* 先回到主包给的原状再判断 */
      var hidden = el.clientWidth <= 0;

      if (!hidden) {
        el.dataset.niBandKey = key;
        if (!clipped(el)) continue;
        var alt = ABBR[orig];
        if (alt) {
          el.dataset.niBandOrig = orig;
          el.dataset.niBandAbbr = '1';
          el.textContent = alt;
          if (!clipped(el)) continue;
        }
        if (!shrinkToFit(el, el.clientWidth - 1)) {
          el.style.removeProperty('font-size');
          delete el.dataset.niBandFs;
          el.style.setProperty('opacity', '0', 'important');
          el.dataset.niBandHide = '1';
        }
        continue;
      }

      /* 主包 display:none 的：格子够宽就缩着字号放回去 */
      if (pw < MIN_RESTORE_CELL) { el.dataset.niBandKey = key; continue; }
      var shortName = ABBR[orig];
      if (shortName) {
        el.dataset.niBandOrig = orig;
        el.dataset.niBandAbbr = '1';
        el.textContent = shortName;
      }
      el.style.setProperty('display', 'block', 'important');
      el.style.setProperty('opacity', '1', 'important');
      el.style.setProperty('color', visColor, 'important');
      el.dataset.niBandShow = '1';
      if (!shrinkToFit(el, pw - 2)) {
        el.style.removeProperty('display');
        el.style.removeProperty('color');
        el.style.removeProperty('opacity');
        delete el.dataset.niBandShow;
        el.style.removeProperty('font-size');
        delete el.dataset.niBandFs;
        if (el.dataset.niBandAbbr) {
          el.textContent = orig;
          delete el.dataset.niBandAbbr;
          delete el.dataset.niBandOrig;
        }
      }
      el.dataset.niBandKey = key;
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
