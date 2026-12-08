/* nihon_bands.js — 年表「时代带」标签排版修正 + 桌面重复卡片去重
 *
 * 一、时代带标签
 *   年表每一段时代是按年数分配的 flex 宽度，段越窄标签越挤：
 *     · 「统一」段（1573—1603，约 30 年）只有 7~8px 宽，两个字的标签整个溢到邻居上，
 *       桌上的观感就是「乱世统一」连成一串；
 *     · 最右「维新」段的标签压到右端把手上，尾字被盖掉。
 *   这里在渲染后量一次实际尺寸：装不下的先降字号，还装不下就整条隐藏（段名保留在 title 上），
 *   靠边的先用 translateX 推回内侧。不用 MutationObserver（会和主包的重绘打架），
 *   只在几个固定时刻 + resize 时量。
 *   v89：横屏手机（高 ≤480px）段宽只剩 19~47px，降字号也只能把字压成一团，
 *        整条标签藏起来，只留段色与年份刻度，名称在图例卡的阶段徽标里照样能看到。
 *
 * 二、桌面左下角那张「阶段」卡片与左上角图例卡的内容逐字重复（同一句 badge、同一段 CC 说明），
 *   在 >=1081px 时把下面那张收起来，图例里已有一模一样的信息。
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
      '@media (max-height:480px){.band-label{display:none!important}}',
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
    /* 两侧深色把手是独立元素（#timeline-start / #timeline-end），压在带子两端，
       可用边界要按把手内沿算，不能只看 wrap。 */
    var capL = document.getElementById('timeline-start');
    var capR = document.getElementById('timeline-end');
    var limL = wr.left + 6, limR = wr.right - 10;
    if (capL) { var cl = capL.getBoundingClientRect(); if (cl.width) limL = Math.max(limL, cl.right + 3); }
    if (capR) { var cr = capR.getBoundingClientRect(); if (cr.width) limR = Math.min(limR, cr.left - 3); }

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
      var over = r.right - limR;
      if (over > 0) el.style.transform = 'translateX(-' + Math.ceil(over) + 'px)';
      var overL = limL - r.left;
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
