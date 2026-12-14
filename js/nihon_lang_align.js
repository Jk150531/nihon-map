/* nihon_lang_align.js —— 三种界面语言下，史志文本不串语言（la2）
 *
 * 病灶：主包 locale 只认 zh / en，日语界面是把日文写进 DOM 的“覆盖层”，内核仍停在 en。
 * 于是 1467 応仁の乱、1573 足利義昭追放、1600 関ヶ原の戦い 这三条被英文表顶成
 * Onin War / Ashikaga Yoshiaki expelled / Battle of Sekigahara，地点也跟着变
 * Heian-kyo / Yamashiro provincial seat / Mino provincial seat——日语界面里一眼可见。
 *
 * 以前这段替换只写在 Service Worker 的导航注入里，第一次访问（SW 未接管）拿不到，
 * 所以新访客点开史志看到的就是英文。本层把它搬到静态脚本，首访也在。
 *
 * 只认这三条，别的语言写法一律不碰；文本级替换，不重建节点，不触发重绘。
 */
(function () {
  'use strict';
  if (window.__NI_LANG_ALIGN__) return;
  window.__NI_LANG_ALIGN__ = 1;

  var MAP = {
    ja: {
      'Onin War': '応仁の乱',
      'Ashikaga Yoshiaki expelled': '足利義昭の追放',
      'Battle of Sekigahara': '関ヶ原の戦い',
      'Heian-kyo': '平安京',
      'Yamashiro provincial seat': '山城国府',
      'Mino provincial seat': '関ヶ原'
    },
    zh: {
      /* 整句要先于单字（'鹿児島' 等）匹配，否则会被单字规则拆碎 */
      '沙勿略、鹿児島に至る': '沙勿略抵鹿儿岛',
      '姉川の戦い': '姊川之战',
      '長島一向一揆の平定': '长岛一向一揆平定',
      'Onin War': '应仁之乱',
      'Ashikaga Yoshiaki expelled': '足利义昭追放',
      'Battle of Sekigahara': '关原之战',
      'Heian-kyo': '平安京',
      'Yamashiro provincial seat': '山城国府',
      'Mino provincial seat': '关原',
      /* 中文界面里史事地点还是日文新字体（関ヶ原 / 厳島 / 賤ヶ岳…），顺手归一 */
      '関ヶ原': '关原', '厳島': '严岛', '桶狭間': '桶狭间', '長篠': '长篠',
      '賤ヶ岳': '贱岳', '姉川': '姊川', '鹿児島': '鹿儿岛', '長島': '长岛',
      '名護屋城': '名护屋城', '大輪田泊': '大轮田泊',
      /* 多地点史事的第二地点 */
      '種子島': '种子岛', '平戸': '平户', '対馬': '对马', '駿府': '骏府'
    }
  };

  var SEL = '#milestone-list, #milestone-balloon, #genealogy-timeline, #ni-et, #dynasty-summary';

  function target() {
    var d = (document.documentElement.getAttribute('data-locale') || '').toLowerCase();
    if (d.indexOf('zh') === 0) return 'zh';
    if (d === 'en') return 'en';
    if (d) return 'ja';
    var l = (document.documentElement.lang || '').toLowerCase();
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('en') === 0) return 'en';
    return 'ja';
  }

  function walk(node, map) {
    var kids = node.childNodes, hit = false, i;
    for (i = 0; i < kids.length; i++) {
      var c = kids[i];
      if (c.nodeType === 3) {
        var t = c.nodeValue, v = t;
        for (var k in map) { if (v.indexOf(k) >= 0) v = v.split(k).join(map[k]); }
        if (v !== t) { c.nodeValue = v; hit = true; }
      } else if (c.nodeType === 1 && c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE') {
        if (walk(c, map)) hit = true;
      }
    }
    return hit;
  }

  /* 年号徽标里的简体字：中文界面的「庆長5年」在日语界面要写成「慶長5年」 */
  var JA_ERA = {
    '庆': '慶', '应': '応', '长': '長', '宽': '寛', '龟': '亀', '历': '暦',
    '贞': '貞', '丰': '豊', '战': '戦', '岛': '島', '戸': '戸', '广': '広',
    '浜': '浜', '沢': '沢', '徳': '徳', '絵': '絵', '寿': '寿', '万': '万'
  };

  function fixEra(t) {
    var e = document.querySelector('#milestone-balloon .ep-year');
    if (!e) return;
    var s = e.textContent, v = s;
    for (var k in JA_ERA) { if (v.indexOf(k) >= 0) v = v.split(k).join(JA_ERA[k]); }
    if (v !== s) e.textContent = v;
  }

  /* 地点胶囊的 title 是主包拼的英文（"Mino provincial seat · Click to trace place history"），
     可见文字已经换掉了，悬停提示还留着英文，一并改。 */
  function fixTitles(map, t) {
    var tail = t === 'zh' ? ' · 点地溯源' : ' · 現地の沿革へ';
    var els = document.querySelectorAll('#milestone-balloon [title], #ni-et [title]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], s = el.getAttribute('title') || '', v = s;
      for (var k in map) { if (v.indexOf(k) >= 0) v = v.split(k).join(map[k]); }
      if (v === s) continue;
      if (/Click to trace place history/i.test(v)) v = v.replace(/\s*·\s*Click to trace place history/i, '') + tail;
      el.setAttribute('title', v);
    }
  }

  function run() {
    var t = target();
    var map = MAP[t];
    if (!map) return;
    var roots = document.querySelectorAll(SEL);
    for (var i = 0; i < roots.length; i++) walk(roots[i], map);
    var b = document.getElementById('milestone-balloon');
    if (b && b.parentNode) walk(b.parentNode, map);
    fixTitles(map, t);
    if (t === 'ja') fixEra();
  }

  var timer = null;
  function loop() {
    try { run(); } catch (e) {}
    timer = setTimeout(loop, 1200);
  }
  loop();

  try {
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(loop, 200);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-locale', 'lang'] });
  } catch (e) {}
})();
