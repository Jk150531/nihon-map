/* nihon_diag.js — ?diag=1：把几何画在屏上，红框=svg，蓝框=晕渲 image，绿虚线=按 viewBox 反算的位置 */
(function () {
  'use strict';
  if (window.__NI_DIAG__) return;
  window.__NI_DIAG__ = 1;
  var mk = function (color, dashed) {
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;z-index:2147483500;pointer-events:none;border:2px ' + (dashed ? 'dashed' : 'solid') +
      ' ' + color + ';left:0;top:0;width:0;height:0;';
    document.body.appendChild(d);
    return d;
  };
  var place = function (d, r) {
    d.style.left = r.left + 'px'; d.style.top = r.top + 'px';
    d.style.width = Math.max(0, r.width) + 'px'; d.style.height = Math.max(0, r.height) + 'px';
  };
  var panel = document.createElement('pre');
  panel.style.cssText = 'position:fixed;left:8px;top:100px;z-index:2147483600;max-width:92vw;margin:0;padding:8px;' +
    'background:rgba(20,20,20,.88);color:#ffe9a8;font:11px/1.4 ui-monospace,Menlo,monospace;' +
    'white-space:pre-wrap;border-radius:6px;pointer-events:none;';
  document.body.appendChild(panel);

  var bSvg = mk('#ff2d55'), bImg = mk('#0a84ff'), bCalc = mk('#34c759', true), bTiles = mk('#ffd60a');
  function upd() {
    var svg = document.getElementById('atlas-svg');
    var img = document.getElementById('terrain-relief-img');
    var tiles = document.getElementById('terrain-tiles');
    var cam = window.atlasApp && window.atlasApp.camera;
    var r = svg ? svg.getBoundingClientRect() : null;
    var ri = img ? img.getBoundingClientRect() : null;
    panel.textContent = [
      'iw=' + window.innerWidth + ' ih=' + window.innerHeight + ' dpr=' + (window.devicePixelRatio || 1),
      'svg l=' + Math.round(r ? r.left : -1) + ' t=' + Math.round(r ? r.top : -1) + ' w=' + Math.round(r ? r.width : -1) + ' h=' + Math.round(r ? r.height : -1),
      'vb  ' + (svg ? svg.getAttribute('viewBox') : '-'),
      'img l=' + Math.round(ri ? ri.left : -1) + ' t=' + Math.round(ri ? ri.top : -1) + ' w=' + Math.round(ri ? ri.width : -1) + ' h=' + Math.round(ri ? ri.height : -1),
      'src ' + (img ? (img.getAttribute('href') || '') : '-') + (img && img.hasAttribute('mask') ? ' [mask]' : ''),
      'tiles=' + (tiles ? tiles.children.length : 0),
      'cam ' + (cam ? 'x' + cam.x.toFixed(1) + ' y' + cam.y.toFixed(1) + ' w' + cam.w.toFixed(1) + ' h' + cam.h.toFixed(1) : '-')
    ].join('\n');
    if (r) place(bSvg, r);
    if (ri && !(img.style.display === 'none')) place(bImg, ri); else if (tiles) place(bTiles, tiles.getBoundingClientRect());
    if (cam && r) {
      var u = r.width / cam.w;
      place(bCalc, { left: r.left + (180.12 - cam.x) * u, top: r.top + (0.04 - cam.y) * u, width: 639.76 * u, height: 698.92 * u });
    }
  }
  upd();
  var t = setInterval(upd, 600);
  setTimeout(function () { clearInterval(t); upd(); }, 15000);
})();
