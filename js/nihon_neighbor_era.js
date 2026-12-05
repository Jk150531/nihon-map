/* 隣国ラベルの時代化：年スライダーに合わせて周辺政権名を切り替える
   対象: 中国大陸・朝鮮半島・北方（ロシア）の3ラベル
   ※ 地形（shape）は固定、テキストだけ年で差し替え */
(function () {
  'use strict';

  /* --- 1) 标签置顶后仍让母版里的旧容器选择器拿到全部标签 ---
     母版（n29_app.gz.js，1.8MB）里的「剔除/英文化/县名本地化」用
     #grp-polities text.polity-caption、#grp-neighbors .neighbor-caption 查找；
     标签被搬到顶层 g#grp-label-top 后这些查询会落空，这里在 DOM 查询层做等价改写。 */
  (function () {
    var EP = Element.prototype.querySelectorAll;
    Element.prototype.querySelectorAll = function (sel) {
      if (this.id === 'grp-polities' && sel === 'text.polity-caption') {
        return document.querySelectorAll('#camera-rig text.polity-caption');
      }
      return EP.apply(this, arguments);
    };
    var DP = Document.prototype.querySelectorAll;
    Document.prototype.querySelectorAll = function (sel) {
      if (sel === '#grp-polities text.polity-caption' || sel === '#grp-neighbors .neighbor-caption') {
        sel = sel.replace('#grp-polities', '#camera-rig').replace('#grp-neighbors', '#camera-rig');
      }
      return DP.call(this, sel);
    };
  })();

  /* --- 2) 载入置顶/守卫模块（不依赖 index.html 改动，老页面也能生效） --- */
  (function () {
    if (document.getElementById('nihon-labtop-loader')) return;
    var s = document.createElement('script');
    s.id = 'nihon-labtop-loader';
    s.src = 'js/nihon_labtop.js?v=u3';
    s.async = false;
    (document.head || document.documentElement).appendChild(s);
    try { document.documentElement.setAttribute('data-build', 'nihon36'); } catch (e) { }
  })();

  function china(y) {
    if (y < 220) return '漢・中国';
    if (y < 265) return '三国・中国';
    if (y < 316) return '晋・中国';
    if (y < 420) return '東晋・中国';
    if (y < 589) return '南北朝・中国';
    if (y < 618) return '隋・中国';
    if (y < 907) return '唐・中国';
    if (y < 960) return '五代・中国';
    if (y < 1271) return '宋・中国';
    if (y < 1368) return '元・中国';
    if (y < 1644) return '明・中国';
    if (y < 1912) return '清・中国';
    if (y < 1949) return '民国・中国';
    return '中国';
  }

  function korea(y) {
    if (y < 676) return '三国・朝鮮';
    if (y < 918) return '統一新羅';
    if (y < 1392) return '高麗';
    if (y < 1910) return '朝鮮';
    if (y < 1945) return '日本領朝鮮';
    return '韓国・朝鮮';
  }

  function north(y) {
    if (y < 1480) return '北方諸族';
    if (y < 1721) return 'モスクワ';
    if (y < 1917) return 'ロシア帝国';
    if (y < 1991) return 'ソ連';
    return 'ロシア';
  }

  function taiwan(y) {
    if (y < 1600) return '夷洲';
    if (y < 1895) return '臺灣';
    if (y < 1945) return '日本領台湾';
    return '台湾';
  }

  function philippines(y) {
    if (y < 1565) return '先住民諸族';
    if (y < 1898) return 'スペイン領';
    if (y < 1946) return 'アメリカ領';
    return '比律賓';
  }

  function pick(raw, y) {
    if (raw.indexOf('中国') >= 0) return china(y);
    if (raw.indexOf('朝鮮') >= 0 || raw.indexOf('高麗') >= 0) return korea(y);
    if (raw.indexOf('ロシア') >= 0 || raw.indexOf('ソ連') >= 0) return north(y);
    if (raw.indexOf('台湾') >= 0 || raw.indexOf('臺灣') >= 0 || raw.indexOf('夷洲') >= 0) return taiwan(y);
    if (raw.indexOf('比律賓') >= 0) return philippines(y);
    return raw;
  }

  // 初回に出会った元のラベルを索引ごとに覚えておく（再描画でノードが作り直されても復元できる）
  var BASE = [];

  function apply(y) {
    var caps = document.querySelectorAll('#camera-rig .neighbor-caption');
    for (var i = 0; i < caps.length; i++) {
      var c = caps[i];
      var raw = c.getAttribute('data-base-title') || BASE[i];
      if (!raw) {
        raw = c.getAttribute('data-base-title') || '';
        if (!raw) raw = c.getAttribute('data-raw-name') || '';
        if (!raw) continue;
        BASE[i] = raw;
        c.setAttribute('data-base-title', raw);
      }
      var txt = pick(raw, y);
      if (c.textContent !== txt) {
        c.textContent = txt;
        c.setAttribute('data-raw-name', txt);
      }
    }
  }

  function currentYear() {
    var b = document.getElementById('bubble-text');
    if (b && b.textContent) {
      var m = b.textContent.match(/-?\d+/);
      if (m) return parseInt(m[0], 10);
    }
    var inp = document.getElementById('inp-year');
    if (inp && inp.value) {
      var n = parseInt(inp.value, 10);
      if (!isNaN(n)) return n;
    }
    return null;
  }

  function tick() {
    var y = currentYear();
    if (y !== null) apply(y);
  }

  function start() {
    tick();
    setInterval(tick, 250);
    var b = document.getElementById('bubble-text');
    if (b && window.MutationObserver) {
      new MutationObserver(tick).observe(b, { childList: true, characterData: true, subtree: true });
    }
    document.addEventListener('pointerup', tick, true);
    document.addEventListener('touchend', tick, true);
    document.addEventListener('keydown', tick, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
