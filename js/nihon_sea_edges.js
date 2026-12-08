/* nihon_sea_edges.js — 地图两侧露出来的那块海
 *
 * 地形底图是一张 1200×1311 的竖图（地图坐标 180–820 × 0–699）。窗口一宽一矮，底图缩到中间，
 * 左右就各留几百像素的"海"。这块海在两个图层里：
 *   ① #viewport-frame 的 CSS 背景 rgb(147,167,179)：绝大多数布局下真正露出来的就是它；
 *   ② SVG 里 #grp-sea-far 的两张 rect（底 #8CA6B6 / 纹样 url(#nihon-seigaiha)）：
 *      只在部分尺寸下显示，但底色 (140,166,182) 同样和底图海面对不上。
 * 底图自带海面实测 (139,160,171)，比上面两个都更冷更暗，所以底图边界一刀切在那里，
 * 看着就是"两块蓝拼着"。
 *
 * 这里把两处都调到 (139,160,171)，并在 CSS 侧加一道极缓的上下明暗（上略亮、下略深），
 * 让那块海有纵深而不发闷。全是颜色与渐变，不加图片、不加滤镜、不碰主包的纹样，
 * 拖动缩放时也不触发重排。
 *
 * 注意：主包里 #nihon-seigaiha 这个 pattern 同时被图上波纹层（grp-waves）复用，
 * 这里一律不碰它，避免把陆地上也铺上波纹。
 */
(function () {
  'use strict';
  if (window.__NI_SEA_EDGES__) return;
  window.__NI_SEA_EDGES__ = 1;

  var FLAT = 'rgb(139,160,171)';       /* 底图海面实测 */
  var LIGHT = 'rgb(147,168,178)';      /* 上方略亮 */
  var DEEP = 'rgb(128,149,160)';       /* 下方略深 */
  var CA = 'rgb(140,161,172)';         /* SVG 侧底色，与 CSS 同值 */

  function style() {
    var id = 'ni-sea-frame-css';
    var s = document.getElementById(id);
    if (!s) {
      s = document.createElement('style');
      s.id = id;
      (document.head || document.documentElement).appendChild(s);
    }
    var css = '#viewport-frame{' +
      'background-image:' +
        'radial-gradient(120% 95% at 10% 12%,rgba(255,255,255,.10) 0%,rgba(255,255,255,0) 58%),' +
        'radial-gradient(100% 90% at 92% 88%,rgba(26,52,70,.10) 0%,rgba(26,52,70,0) 62%),' +
        'linear-gradient(180deg,' + LIGHT + ' 0%,' + FLAT + ' 26%,' + FLAT + ' 68%,' + DEEP + ' 100%)!important;' +
      'background-color:' + FLAT + '!important;' +
      '}';
    if (s.textContent !== css) s.textContent = css;
  }

  function svg() {
    var grp = document.getElementById('grp-sea-far');
    if (!grp) return;
    var base = grp.firstElementChild;
    if (base && base.tagName && base.tagName.toLowerCase() === 'rect') {
      if (base.getAttribute('fill') !== CA) base.setAttribute('fill', CA);
    }
  }

  function apply() { style(); svg(); }

  function boot() {
    apply();
    [300, 900, 1800, 3000].forEach(function (ms) { setTimeout(apply, ms); });
    window.addEventListener('pageshow', function () { setTimeout(apply, 200); });
    window.addEventListener('resize', function () { setTimeout(apply, 120); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
