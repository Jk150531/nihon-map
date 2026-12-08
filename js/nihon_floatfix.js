/* nihon_floatfix.js — 浮动层之间的压盖
 *
 * 「收起年表」药丸（#ni-dock-toggle，position:fixed、z-index:58）压在整套界面之上，
 * 双击地图弹出的「点地溯源」卡（#genealogy-card，z-index:14，挂在 .viewport-frame 里）
 * 拉到 325~754 时，药丸正好落在卡片最后一行「江户」上，把行尾的年号挡住，
 * 卡片右上角的 × 也在药丸旁边显得错位。
 *
 * 这里不改药丸本身的定位（它要浮在地图上才方便随时收起年表），只在有全屏/半屏浮层时
 * 把药丸让开：
 *   · .viewport-frame.has-active-genealogy —— 点地溯源卡打开；
 *   · #challenge-card:not(.is-hidden) —— 俳句接句/答题卡打开。
 * 用 :has() 跟着状态走，不挂定时器，避免和主包的重绘互相改写。
 */
(function () {
  'use strict';
  if (window.__NI_FLOATFIX__) return;
  window.__NI_FLOATFIX__ = 1;

  function css() {
    if (document.getElementById('ni-floatfix-css')) return;
    var st = document.createElement('style');
    st.id = 'ni-floatfix-css';
    st.textContent = [
      'body:has(#viewport-frame.has-active-genealogy) #ni-dock-toggle{display:none!important}',
      'body:has(#challenge-card:not(.is-hidden)) #ni-dock-toggle{display:none!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', css);
  else css();
})();
