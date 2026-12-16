/* 底部断代带中文名对齐（v241 / bn1）
 *
 * 色带十格，中文界面原来写的是「描述词」：律令 / 天平 / 院政 / 幕府 / 两朝 /
 * 乱世 / 统一 / 幕藩 / 维新。可同一格自己的 title 与 aria-label 写的是时代名
 * （飞鸟 / 奈良 / 平安 / 鎌倉 / 南北朝 / 战国 / 安土桃山 / 江戸 / 明治）——
 * 鼠标悬停提示、读屏念的名字、看到的字，三处互相不一致：
 *   悬停「战国（1467 — 1573）」、读屏「战国」、眼睛看到「乱世」；
 *   点到「统一」那格，右栏抬头写的是「安土桃山」。
 * 日文、英文两版用的本来就是时代名（倭 / 飛鳥 / … / Azuchi / Edo / Meiji），
 * 只有中文这一路走了描述词。
 *
 * 这里把中文两版改成时代名，与右栏抬头、与日英两版对齐；同时把 title /
 * aria-label 里的和式写法（鎌倉、江戸）换成简体/繁体正字（镰仓、江户），
 * 免得中文界面悬停冒出日文汉字。年代区间原样保留，不重算。
 *
 * 「安土桃山」四字在 38px 的窄格里放不下，按日文版同样的办法简称「安土」，
 * 完整名留在 title 里。只动 zh / zh-tw，ja / en 不碰。
 */
(function () {
  'use strict';
  if (window.__NI_BAND_NAMES__) return;
  window.__NI_BAND_NAMES__ = 1;

  /* [带上显示的字, 悬停/读屏用的全名]；窄格放不下全名，只放简称 */
  var ZH = [['古坟', '古坟'], ['飞鸟', '飞鸟'], ['奈良', '奈良'], ['平安', '平安'],
            ['镰仓', '镰仓'], ['南北朝', '南北朝'], ['战国', '战国'],
            ['安土', '安土桃山'], ['江户', '江户'], ['明治', '明治']];
  var TW = [['古墳', '古墳'], ['飛鳥', '飛鳥'], ['奈良', '奈良'], ['平安', '平安'],
            ['鎌倉', '鎌倉'], ['南北朝', '南北朝'], ['戰國', '戰國'],
            ['安土', '安土桃山'], ['江戶', '江戶'], ['明治', '明治']];

  /* 语言的真相在 <html lang>：点过「繁」以后 lang 变 zh-Hant，data-locale 可能还停在 zh，
     所以中文以 lang 为准，lang 不是中文时才看 data-locale。 */
  function loc() {
    var d = document.documentElement;
    var lang = (d.getAttribute('lang') || '').toLowerCase();
    var dl = (d.getAttribute('data-locale') || '').toLowerCase();
    var l = lang.indexOf('zh') === 0 ? lang : dl;
    if (l.indexOf('zh-hant') === 0 || l.indexOf('zh-tw') === 0) return 'hant';
    if (l.indexOf('zh') === 0) return 'hans';
    return '';
  }

  /* 只换名字，括号里的年代区间照抄现有的 */
  function relabel(cell, pair) {
    var lab = cell.querySelector('.band-label');
    var name = pair[0], fullName = pair[1] || pair[0];
    var cur = cell.getAttribute('title') || cell.getAttribute('aria-label') || '';
    var span = (cur.match(/[（(][^）)]*[）)]\s*$/) || [''])[0];
    var full = fullName + span;
    if (lab && lab.textContent.trim() !== name) lab.textContent = name;
    if (lab && lab.getAttribute('title') !== full) lab.setAttribute('title', full);
    if (cell.getAttribute('title') !== full) cell.setAttribute('title', full);
    if (cell.getAttribute('aria-label') !== full) cell.setAttribute('aria-label', full);
  }

  function apply() {
    var L = loc();
    if (!L) return;
    var names = L === 'hant' ? TW : ZH;
    var cells = document.querySelectorAll('#dynasty-bands .band-cell');
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      var idx = parseInt(cell.getAttribute('data-dynasty-idx'), 10);
      if (isNaN(idx) || !names[idx]) continue;
      try { relabel(cell, names[idx]); } catch (e) {}
    }
  }

  function run() { apply(); requestAnimationFrame(apply); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
  [500, 1500, 3500, 7000, 11000].forEach(function (ms) { setTimeout(apply, ms); });

  var t = 0;
  function later() { clearTimeout(t); t = setTimeout(apply, 160); }

  try {
    if (window.MutationObserver) {
      new MutationObserver(later).observe(document.documentElement, {
        attributes: true, attributeFilter: ['lang', 'data-locale']
      });
      var bands = document.getElementById('dynasty-bands');
      if (bands) new MutationObserver(later).observe(bands, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['title', 'aria-label', 'class']
      });
    }
  } catch (e) {}

  window.__NI_BAND_NAMES__ = { apply: apply, names: { zh: ZH, hant: TW } };
})();
