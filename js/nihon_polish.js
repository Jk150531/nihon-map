/* nihon_polish.js — 收尾层（桌面重复卡片 / 英文模式未译文 / 日语残留简体字）
   1) 桌面隐藏 #phase-lower：它和左上 #map-key 是同一段「阶段 / 政权」文案，
      两处同时显示等于把同一张卡片画了两次，还遮住左下角海面。
   2) 英文模式下收起 #bio-section「人物·略伝」的中文条目，留一行英文说明：
      该列表的数据只有中文原文，英文界面里整屏中文比一句说明更糟；英文读者看右侧事件列即可。
      标题与「另有 N 名」计数同步换成英文，换年份后由 keepBio() 持续复核。
   3) 日语模式把残留的简体「岁」改成「歳」（数据里「壹与十三岁立为女王」）。
   4) 启动看门狗：主包没跑起来时自动重试一次，并顺手清掉地址里的重试参数。
   5) 英文版藩名加分隔点：数据里「島津薩摩」「前田加賀」是藩主家名＋国名连写，
      直译成 "Shimazu Satsuma" 在英文里读作一个人名，改成 "Shimazu · Satsuma"。
*/
(function () {
  'use strict';
  if (window.__NI_POLISH__) return;
  window.__NI_POLISH__ = 1;

  /* ---- 1. 桌面隐藏重复的阶段卡片 ---- */
  try {
    var st = document.createElement('style');
    st.id = 'ni-polish-style';
    st.textContent =
      '@media (min-width:900px){#phase-lower{display:none!important}}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { /* 忽略 */ }

  function locale() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d) return d;
    var q = /[?&]lang=(zh-tw|zh-hant|zh-hk|zh-mo|hant|ja|en|zh)/i.exec(location.search);
    if (!q) return '';
    var qv = String(q[1]).toLowerCase();
    return ((qv === 'zh-hk' || qv === 'zh-mo' || qv === 'zh-hant' || qv === 'hant')) ? 'zh-tw' : qv;
  }

  /* ---- 2. 英文模式下收起未翻译的人物列表 ---- */
  /* 这个列表没有英文译文：收起条目、换成一行英文说明（比整块消失更明确）。
     母版换年份/换语言会把 #bio-section 整段重建（连节点一起换掉），挂在旧节点上的
     MutationObserver 随之失效，切过一次年份就又会冒出整屏中文。
     所以 keepBio() 每秒复核一次，开销只有一次 getElementById + 一次文本统计。 */
  var BIO_NOTE = 'Biographies are available in Chinese only — pick the Chinese edition from the language menu to read them.';

  function bioEn() {
    var s = document.getElementById('bio-section');
    if (!s) return;
    var lst = document.getElementById('bio-list');
    var note = document.getElementById('ni-bio-en-note');

    /* 标题与「另有 N 名」计数也是数据原文（中文/日文），英文态一并换掉 */
    if (locale() === 'en') try {
      var h = document.getElementById('txt-bio-heading');
      if (h && locale() === 'en' && (h.textContent || '').trim() !== 'People · Biographies') {
        h.textContent = 'People · Biographies';
      }
      var w2 = document.createTreeWalker(s, NodeFilter.SHOW_TEXT), n2;
      while ((n2 = w2.nextNode())) {
        var v2 = n2.nodeValue || '';
        var m2 = /^\s*(?:他に|另有)\s*(\d+)\s*[名名人]\s*$/.exec(v2);
        if (m2 && locale() === 'en') n2.nodeValue = '+' + m2[1] + ' more';
      }
    } catch (e) { /* 忽略 */ }

    function showAll() {
      if (s.getAttribute('data-ni-hidden') === '1') {
        s.style.display = '';
        s.removeAttribute('data-ni-hidden');
      }
      if (lst && lst.style.display === 'none') lst.style.display = '';
      if (note && note.parentNode) note.parentNode.removeChild(note);
    }

    if (locale() !== 'en') { showAll(); return; }

    var t = ((lst || s).textContent || '');   /* 只看条目，别把英文标题算进来 */
    var cjk = (t.match(/[\u4e00-\u9fff]/g) || []).length;
    var lat = (t.match(/[A-Za-z]/g) || []).length;
    var untranslated = cjk > 0 && lat < cjk * 0.5;   /* 汉字占多数 → 还没有译文 */

    if (!untranslated) { showAll(); return; }

    if (lst && lst.style.display !== 'none') lst.style.display = 'none';
    if (!note) {
      note = document.createElement('div');
      note.id = 'ni-bio-en-note';
      note.style.cssText = 'margin:8px 2px 4px;font-size:12px;line-height:1.55;opacity:.72;';
      note.textContent = BIO_NOTE;
      if (lst && lst.parentNode) lst.parentNode.insertBefore(note, lst);
      else s.appendChild(note);
    } else if (note.textContent !== BIO_NOTE) {
      note.textContent = BIO_NOTE;
    }
  }

  function keepBio() {
    try { bioEn(); } catch (e) { /* 忽略 */ }
    try { heading(); } catch (e) { /* 忽略 */ }
  }

  /* ---- 3. 日语模式清理残留简体字 ---- */
  var SIMP = { '岁': '歳', '历': '歴', '县': '県', '图': '図', '关': '関', '开': '開', '军': '軍' };

  function fixJa(root) {
    if (locale() !== 'ja' || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    var rx = /[岁历县图关开军]/;
    while ((n = w.nextNode())) {
      var v = n.nodeValue;
      if (!v || !rx.test(v)) continue;
      n.nodeValue = v.replace(/[岁历县图关开军]/g, function (c) { return SIMP[c] || c; });
    }
  }

  /* 中文界面里的日文残留：阶段标题与图例条目来自数据源（日文），逐字换成简体。
     「の」在阶段/战役名里就是「之」（承久の乱→承久之乱、文永の役→文永之役）。 */
  var JAZH = {
    '豊': '丰', '徳': '德', '島': '岛', '嶌': '岛', '諸': '诸', '権': '权',
    '蝦': '虾', '戸': '户', '慶': '庆', '長': '长', '戦': '战', '関': '关',
    '東': '东', '図': '图', '広': '广', '沢': '泽', '辺': '边', '浜': '滨',
    '県': '县', '総': '总', '応': '应', '観': '观', '両': '两', '経': '经',
    '済': '济', '実': '实', '竜': '龙', '桜': '樱', '鍋': '锅', '斎': '斋',
    '齋': '斋', '與': '与', '條': '条', 'の': '之', 'ヶ': '之', 'ノ': '之',
    '達': '达', '鎌': '镰', '濃': '浓', '駿': '骏', '遠': '远', '賀': '贺',
    '黒': '黑', '備': '备', '後': '后', '岡': '冈', '倉': '仓'
  };
  var JAZH_RX = null;

  function zhName(t) {
    if (!JAZH_RX) JAZH_RX = new RegExp('[' + Object.keys(JAZH).join('') + ']', 'g');
    return t.replace(JAZH_RX, function (c) { return JAZH[c] || c; });
  }

  function stageZh() {
    /* v221：zh-tw / zh-hk 同样要过这一层。图例抬头来自数据源（日文），
       繁体读者此前只能看到「慶長の役 · 五大老」；这里先按简体换字，
       再由 nihon_hant_jp.js 的繁体表把「长/县」等写成「長/縣」。 */
    if (!/^zh/.test(locale())) return;
    var els = document.querySelectorAll('#map-key .key-heading, #map-key .key-entry, #map-key .key-phase-badge');
    for (var i = 0; i < els.length; i++) {
      var w = document.createTreeWalker(els[i], NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue;
        if (!v) continue;
        var nv = zhName(v);
        if (nv !== v) n.nodeValue = nv;
      }
    }
  }

  function heading() {
    var h = document.getElementById('txt-bio-heading');
    if (!h) return;
    var v = (h.textContent || '').trim();
    var l = locale();
    var isEnTitle = /^People\s*[·・]\s*Biographies$/.test(v);
    var cjk = /[\u4e00-\u9fff]/.test(v);
    if (l === 'zh' && (v.indexOf('伝') >= 0 || isEnTitle)) h.textContent = '人物 · 略传';
    else if (l === 'ja' && (v.indexOf('传') >= 0 || isEnTitle)) h.textContent = '人物・略伝';
    /* 英文界面：主包在部分帧又把标题写回中文（「人物 · 略传」），换年份后尤其明显 */
    else if (/^en/.test(l) && (cjk || /^People\s*[·・]\s*Biographies$/.test(v))) h.textContent = 'Notable figures';
  }

  function ping() {
    heading();
    stageZh();
    bioEn();
    fixJa(document.getElementById('seo-atlas-directory') || document.body);
    var s = document.getElementById('bio-section');
    if (s) fixJa(s);
  }

  var pend = 0, tries = 0;
  function schedule() {
    if (pend) return;
    pend = setTimeout(function () {
      pend = 0;
      ping();
      /* 图例/标题常在数据到位后才写，补两轮，别让它停在半日文状态 */
      if (tries < 2) { tries++; setTimeout(function () { ping(); }, 700); }
    }, 220);
  }

  /* ---- 4. 启动看门狗 ---- */
  /* 主包偶发没跑起来（弱网、解码失败、iOS 挂起），页面会一直停在日语骨架 +
     空白地图的「半屏」状态，语言也永远不落地。5.5s / 11s 各查一次：
     应用对象不存在就带 ni_retry 参数整页重试一次（同一会话 60s 内只重试一次，
     弱网里不至于来回刷）；应用在、只是语言没落定就再对齐一遍并唤醒一次视口。 */
  function watchdog() {
    var de = document.documentElement;
    var a = window.atlasApp;
    var hasApp = !!(a && typeof a.applyLocale === 'function');
    var hasLoc = !!de.getAttribute('data-locale');

    if (hasApp && hasLoc) {
      /* 上次的重试参数用完摘掉，别留在地址栏里被复制分享 */
      try {
        if (/[?&]ni_retry=/.test(location.search)) {
          var u0 = new URL(location.href);
          u0.searchParams.delete('ni_retry');
          history.replaceState(history.state || null, '', u0.toString());
        }
      } catch (e) { /* 忽略 */ }
      return;
    }

    if (!hasApp) {
      var KEY2 = 'ni-boot-retry-at', last = 0;
      try { last = Number(sessionStorage.getItem(KEY2) || 0) || 0; } catch (e) { last = 0; }
      if (Date.now() - last < 60000) return;             /* 刚重试过：不再刷 */
      try { sessionStorage.setItem(KEY2, String(Date.now())); } catch (e) {}
      try {
        var u = new URL(location.href);
        u.searchParams.set('ni_retry', '1');
        location.replace(u.toString());
      } catch (e) { /* 忽略 */ }
      return;
    }

    /* 应用在、语言没落定：按地址里的 lang 再对齐一次，再唤醒一帧视口 */
    try {
      var w = locale() || 'zh';
      if (typeof a.applyLocale === 'function') a.applyLocale(w);
    } catch (e) { /* 忽略 */ }
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  setTimeout(watchdog, 5500);
  setTimeout(watchdog, 11000);

  /* ---- 5. 英文藩名加分隔点 ---- */
  /* 主包里的英文标签表是「家名＋国名」直译（Shimazu Satsuma），英文读者会当成一个人名。
     表对象挂在 window.__NIHON_EN_MAP__ 上，主包每 250ms 按表重刷标签，
     所以直接改表里的值，下一拍标签自己就变；切回中/日文时主包按 data-zh-key 还原，不受影响。 */
  var SEP = {
    '前田加賀': 'Maeda · Kaga', '島津薩摩': 'Shimazu · Satsuma', '毛利長州': 'Mori · Choshu',
    '浅野広島': 'Asano · Hiroshima', '細川熊本': 'Hosokawa · Kumamoto', '黒田福岡': 'Kuroda · Fukuoka',
    '鍋島佐賀': 'Nabeshima · Saga', '池田鳥取': 'Ikeda · Tottori', '池田岡山': 'Ikeda · Okayama',
    '佐竹秋田': 'Satake · Akita', '伊達仙台': 'Date · Sendai', '南部盛岡': 'Nanbu · Morioka',
    '上杉米沢': 'Uesugi · Yonezawa', '蒲生会津': 'Gamo · Aizu', '藤堂津': 'Todo · Tsu',
    '蜂須賀徳島': 'Hachisuka · Tokushima', '山内土佐': 'Yamauchi · Tosa', '堀尾出雲': 'Horio · Izumo',
    '松前蝦夷': 'Matsumae · Ezo', '宗対馬': 'So · Tsushima'
  };

  function sepEn() {
    var m = window.__NIHON_EN_MAP__;
    if (!m) return;
    for (var k in SEP) {
      if (m[k] !== SEP[k]) m[k] = SEP[k];
    }
  }

  function boot() {
    ping();
    sepEn();
    setInterval(sepEn, 700);
    [1200, 3000, 6000, 10000].forEach(function (t) { setTimeout(ping, t); });

    /* 人物列表会被母版整段重建，观察器挂在旧节点上会失效，这里常驻兜底 */
    setInterval(keepBio, 1000);

    /* 只盯这两个容器：语言/年份切换会重建它们，地图平移缩放不会 */
    try {
      var mo = new MutationObserver(function () { schedule(); });
      ['bio-section', 'seo-atlas-directory', 'map-key'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) mo.observe(el, { childList: true, subtree: true, characterData: true });
      });
      window.__NI_POLISH_MO__ = mo;
    } catch (e) { /* 忽略 */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
  window.__NI_POLISH_PING__ = ping;
})();