/* nihon_en_polity_names.js — 英文界面里还有几个势力名没翻
 *
 * 主包把大部分势力名换成了罗马字（Hosokawa / Ouchi / Amago…），但漏了六角氏、土岐氏、
 * 斯波氏、畠山氏这四家：地图上的势力署名和左侧图例都还是汉字，英文界面里一眼就跳出来。
 *
 * 这里补一张「氏名 → 罗马字」对照表，只替换「XX氏」形状的名字，其它语言与主包已翻好的
 * 名字一律不碰。注意主包每次重新摆放署名时会按 data-full / data-polity-title 回填原文，
 * 所以要把这两个属性一并改成罗马字，否则一轮重绘就打回汉字。纯字符串替换，不加请求。
 */
(function () {
  'use strict';
  if (window.__NI_EN_POLITY__) return;
  window.__NI_EN_POLITY__ = 1;

  var MAP = {
    '細川': 'Hosokawa', '大内': 'Ouchi', '尼子': 'Amago', '北条': 'Hojo', '後北条': 'Later Hojo',
    '上杉': 'Uesugi', '武田': 'Takeda', '今川': 'Imagawa', '六角': 'Rokkaku', '土岐': 'Toki',
    '朝倉': 'Asakura', '斯波': 'Shiba', '畠山': 'Hatakeyama', '島津': 'Shimazu', '大友': 'Otomo',
    '伊達': 'Date', '毛利': 'Mori', '長宗我部': 'Chosokabe', '織田': 'Oda', '豊臣': 'Toyotomi',
    '徳川': 'Tokugawa', '足利': 'Ashikaga', '三好': 'Miyoshi', '松平': 'Matsudaira',
    '浅井': 'Azai', '斎藤': 'Saito', '佐竹': 'Satake', '南部': 'Nanbu', '最上': 'Mogami',
    '一条': 'Ichijo', '少弐': 'Shoni', '龍造寺': 'Ryuzoji', '相良': 'Sagara', '河野': 'Kono',
    '長尾': 'Nagao', '蘆名': 'Ashina', '千葉': 'Chiba', '佐々木': 'Sasaki', '山名': 'Yamana',
    '赤松': 'Akamatsu', '京極': 'Kyogoku', '一色': 'Isshiki', '石川': 'Ishikawa',
    '神保': 'Jinbo', '太田': 'Ota', '小山': 'Oyama', '宇都宮': 'Utsunomiya', '結城': 'Yuki',
    '里見': 'Satomi', '大崎': 'Osaki', '葛西': 'Kasai', '安東': 'Ando', '蠣崎': 'Kakizaki',
    '大村': 'Omura', '有馬': 'Arima', '伊東': 'Ito', '菊池': 'Kikuchi', '阿蘇': 'Aso',
    '姉小路': 'Anegakoji', '小寺': 'Kodera', '別所': 'Bessho', '浦上': 'Uragami'
  };

  function isEn() {
    var d = document.documentElement.getAttribute('data-locale');
    if (d) return d === 'en';
    try {
      if (window.atlasApp && window.atlasApp.locale) return window.atlasApp.locale === 'en';
    } catch (e) {}
    return /[?&]lang=en/.test(location.search);
  }

  var RE = /^([\u4e00-\u9fa5\u3005\u30f6]{1,6})氏$/;

  function romaji(s) {
    var m = RE.exec((s || '').trim());
    return m && MAP[m[1]] ? MAP[m[1]] : null;
  }

  /* 元素里可能混着色块子节点，只改纯文本节点；同时把主包回填用的属性一起换掉 */
  function fixEl(el) {
    if (!el || el.nodeType !== 1) return;
    var txt = (el.textContent || '').trim();
    var rom = romaji(txt);
    if (!rom) return;
    if (el.getAttribute('data-full') === txt) el.setAttribute('data-full', rom);
    if (el.getAttribute('data-polity-title') === txt) el.setAttribute('data-polity-title', rom);
    var hit = false;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType !== 3) continue;
      if (romaji(n.nodeValue)) { n.nodeValue = rom; hit = true; }
    }
    if (!hit && el.children.length === 0) el.textContent = rom;
  }

  function scan() {
    if (!isEn()) return;
    var caps = document.querySelectorAll('.polity-caption');
    for (var i = 0; i < caps.length; i++) fixEl(caps[i]);
    var keys = document.querySelectorAll('#map-key .key-entry');
    for (var j = 0; j < keys.length; j++) fixEl(keys[j]);
  }

  function boot() {
    scan();
    var last = 0;
    setInterval(function () {
      var now = Date.now();
      if (now - last < 800) return;
      last = now;
      if (window.__PERF_BUSY__) return;
      scan();
    }, 800);
    [900, 2200, 4200].forEach(function (ms) { setTimeout(scan, ms); });
    window.addEventListener('pageshow', function () { setTimeout(scan, 250); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
