(function () {
  'use strict';
  if (window.__NIHON_POEM_PILL__) return;
  window.__NIHON_POEM_PILL__ = 1;

  var LINES = {
    ja: ['古池や蛙飛びこむ水の音', '春は曙、雲の峰たなびく', '秋は夕暮、月の光るころ'],
    zh: ['古池周遭，蛙跃水声', '春色最是黎明，云峰低垂', '秋光最是黄昏，月华如练'],
    en: ['Old pond — a frog leaps, water sounds', 'Spring: dawn, cloud peaks drifting', 'Autumn: dusk, moonlight on the way']
  };

  function lang() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d === 'zh' || d === 'hant') return 'zh';
    if (d === 'en') return 'en';
    return 'ja';
  }

  function mount() {
    var host = document.getElementById('top-actions') || document.querySelector('.top-actions');
    if (!host) { setTimeout(mount, 600); return; }
    if (document.getElementById('ni-poem-pill')) return;
    var btn = document.createElement('button');
    btn.id = 'ni-poem-pill';
    btn.type = 'button';
    btn.className = 'chip';
    btn.title = 'Haiku';
    btn.addEventListener('click', function () {
      var l = lang();
      var arr = LINES[l] || LINES.ja;
      var i = Math.floor(Math.random() * arr.length);
      var chip = document.getElementById('ni-poem-float');
      if (!chip) {
        chip = document.createElement('div');
        chip.id = 'ni-poem-float';
        chip.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:104px;z-index:40;' +
          'padding:8px 14px;border-radius:999px;background:rgba(30,25,21,.82);color:#f6efe2;' +
          'font-size:13px;letter-spacing:.04em;box-shadow:0 6px 18px rgba(0,0,0,.22);' +
          'pointer-events:none;opacity:0;transition:opacity .35s';
        document.body.appendChild(chip);
      }
      chip.textContent = arr[i];
      chip.style.opacity = '1';
      clearTimeout(chip.__t);
      chip.__t = setTimeout(function () { chip.style.opacity = '0'; }, 3600);
    });
    btn.textContent = '俳句つなぎ';
    host.appendChild(btn);
    var s = document.createElement('style');
    s.textContent = '#ni-poem-pill{white-space:nowrap}';
    (document.head || document.documentElement).appendChild(s);
    // 语言跟随：主包切语言时同步改文案
    setInterval(function () {
      var l = lang();
      var txt = l === 'en' ? 'Haiku · Renga' : (l === 'zh' ? '俳句接龙' : '俳句つなぎ');
      if (btn.textContent !== txt) btn.textContent = txt;
    }, 800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  function load(src, id) {
    if (document.getElementById(id)) return;
    var s = document.createElement('script');
    s.id = id;
    s.src = src;
    s.async = false;
    (document.head || document.documentElement).appendChild(s);
  }

  load('js/nihon_bands.js?v=b2', 'nihon-bands-loader');
  load('js/nihon_legend_polish.js?v=l1', 'nihon-legend-loader');
  load('js/nihon_floatfix.js?v=ff1', 'nihon-floatfix-loader');
  load('js/nihon_genealogy_hint.js?v=gh1', 'nihon-genhint-loader');
  load('js/nihon_sea_edges.js?v=se4', 'nihon-seaedges-loader');
  load('js/nihon_key_header.js?v=kh1', 'nihon-keyhdr-loader');
  load('js/nihon_sea_compass.js?v=sc1', 'nihon-seacompass-loader');
})();

(function () {
  if (document.getElementById('nihon-genfold-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-genfold-loader';
  s.src = 'js/nihon_genealogy_fold.js?v=gf1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();
