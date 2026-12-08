/* nihon_flank_seam.js — 两侧窄面板里那块「唐土晕渲」是张硬边矩形图
 *
 * 实测 #terrain-china-img 在 932×628 下是 [97,152,305,494]：左缘 x=97 是一刀切在开阔海面上，
 * 顶缘 y=152 又是一刀横切；远景看就是一块贴上去的纸片，和海面衔接处有一道笔直的接缝。
 * 这里只给这张图加两层线性遮罩（左右各羽化一段、上缘轻羽化），让它像旱地慢慢沉进海里；
 * 纯 CSS 遮罩，不加图、不加请求，对速度没有影响。
 *
 * 遮罩用 intersect 合成：两层都透明的地方才透明。旧版 WebKit 不认 intersect 时会退回
 * union（等于没加遮罩），也就是原来的样子，不会更糟。
 */
(function () {
  'use strict';
  if (window.__NI_FLANK_SEAM__) return;
  window.__NI_FLANK_SEAM__ = 1;
  if (document.getElementById('ni-flank-seam-css')) return;

  var MASK = [
    'linear-gradient(to right, rgba(0,0,0,0) 0px, #000 62px, #000 calc(100% - 34px), rgba(0,0,0,0) 100%)',
    'linear-gradient(to bottom, rgba(0,0,0,0) 0px, #000 26px)'
  ].join(', ');

  var st = document.createElement('style');
  st.id = 'ni-flank-seam-css';
  st.textContent =
    '#terrain-china-img{-webkit-mask-image:' + MASK + ';' +
    '-webkit-mask-repeat:no-repeat;-webkit-mask-composite:source-in;' +
    'mask-image:' + MASK + ';mask-repeat:no-repeat;mask-composite:intersect}';
  (document.head || document.documentElement).appendChild(st);
})();
