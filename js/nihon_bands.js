/* nihon_bands.js — 年表「时代带」标签排版修正 + 桌面重复卡片去重
 *
 * 一、时代带标签
 *   年表每一段时代是按年数分配宽度的，段越窄标签越挤：「统一」段（1573—1603，约 30 年）
 *   只有四个字的宽度，标签会溢到邻居上；最右「维新」的尾字会被右端把手盖住。
 *   这里在渲染后量一次实际尺寸：装不下的先降字号，还装不下就整条隐藏（段名留在 title 上），
 *   靠边的用 translateX 推回内侧。不用 MutationObserver（会和主包重绘打架），
 *   只在几个固定时刻 + resize 时量。
 *
 * 二、桌面左下那张「阶段」卡与左上图例卡的内容逐字重复（同一句 badge、同一段 CC 说明），
 *   在 >=1081px 时把下面那张收起来；图例里已有一模一样的信息。要恢复，删掉下面 css 里那条规则即可。
 */
(function () {
  'use strict';
  if (window.__NI_BANDS__) return;
  window.__NI_BANDS__ = 1;

  function css() {
    if (document.getElementById('ni-bands-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-bands-css';
    st.textContent = [
      '@media (min-width:1081px){#phase-lower{display:none!important}}',
      '.band-label.is-tight{font-size:10px!important;letter-spacing:0!important}',
      '.band-label.is-hid{display:none!important}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }

  function fit() {
    var labels = [].slice.call(document.querySelectorAll('.band-label'));
    if (!labels.length) return;
    var wrap = labels[0].parentNode && labels[0].parentNode.parentNode;
    if (!wrap) return;
    var wr = wrap.getBoundingClientRect();
    if (!wr.width) return;

    for (var i = 0; i < labels.length; i++) {
      var l = labels[i];
      l.classList.remove('is-tight', 'is-hid');
      l.style.transform = '';
    }
    for (var j = 0; j < labels.length; j++) {
      var el = labels[j], band = el.parentNode;
      var bw = band ? band.getBoundingClientRect().width : 0;
      if (!bw) continue;
      var tw = el.getBoundingClientRect().width;
      if (!tw) continue;                      /* 这一段本来就不显示（如手机端整条藏起），不动它 */
      el.title = el.title || (el.textContent || '').trim();
      if (tw + 6 > bw) {
        el.classList.add('is-tight');
        tw = el.getBoundingClientRect().width;
        if (tw + 4 > bw) {
          el.classList.remove('is-tight');
          el.classList.add('is-hid');
          continue;
        }
      }
      var r = el.getBoundingClientRect();
      var over = r.right - (wr.right - 10);
      if (over > 0) el.style.transform = 'translateX(-' + Math.ceil(over) + 'px)';
      var overL = (wr.left + 6) - r.left;
      if (overL > 0) el.style.transform = 'translateX(' + Math.ceil(overL) + 'px)';
    }
  }

  function boot() {
    css();
    fit();
    [600, 1400, 2600, 4500].forEach(function (ms) { setTimeout(fit, ms); });
    var t = 0;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(fit, 220);
    });
    window.addEventListener('pageshow', function () { setTimeout(fit, 200); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
