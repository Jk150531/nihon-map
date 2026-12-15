/* TikTok 二维码浮层与音乐按钮提示的多语补齐（v230 / ul1）
 *
 * 观察（本地四语实测）：
 *  - 「关闭」按钮的 aria-label 在 zh / zh-tw / en 界面都还是日文「閉じる」（两处：浮层与大图查看器）。
 *  - 繁体界面的浮层内文整段是简体（「打开 TikTok 扫一扫…」「查看大图 · 长按保存」「点右上角 ✕ 关闭」）。
 *  - 英文界面的音乐按钮 title 后半段仍是日文（「音源：Wikimedia Commons — 箏曲「六段の調」…」），
 *    二维码提示还漏了空格（「app,then tap Follow」）。
 *  - 繁体界面的二维码 alt 写作「二维码」。
 * 这几处都是静态 HTML 写死的日文/简体，主包不管，语言模块也只覆盖了可视图层与菜单。
 *
 * 做法：按当前语言整段写回文字与 aria-label（日文界面保持原样不写，避免无谓改动）。
 */
(function () {
  'use strict';

  function norm(v) {
    v = String(v || '').toLowerCase();
    if (v === 'zh-tw' || v === 'zh-hk' || v === 'zh-mo' || v === 'zh-hant' || v === 'hant') return 'hant';
    if (v === 'ja') return 'ja';
    if (v === 'en') return 'en';
    if (v === 'zh') return 'zh';
    return '';
  }

  function loc() {
    var d = document.documentElement.getAttribute('data-locale') || '';
    var l = norm(d);
    if (l) return l;
    l = norm(window.atlasApp && window.atlasApp.locale);
    if (l) return l;
    var h = norm(document.documentElement.getAttribute('lang'));
    if (h) return h;
    return ''; // 还认不出语言就先不动，等 data-locale 落定
  }

  var T = {
    close: { ja: '閉じる', zh: '关闭', hant: '關閉', en: 'Close' },
    qrAlt: {
      ja: 'TikTok @jk150531 のQRコード',
      zh: 'TikTok @jk150531 的二维码',
      hant: 'TikTok @jk150531 的二維碼',
      en: 'QR code for TikTok @jk150531'
    },
    qrHint: {
      ja: 'TikTok アプリでスキャン<br>開いたらフォローをタップ',
      zh: '用 TikTok 扫一扫进入主页<br>进主页后点关注',
      hant: '用 TikTok 掃一掃進入主頁<br>進主頁後點關注',
      en: 'Scan with the TikTok app<br>then tap Follow'
    },
    qrSave: {
      ja: '大きく表示・長押し保存',
      zh: '查看大图 · 长按保存',
      hant: '檢視大圖 · 長按儲存',
      en: 'View large · long-press to save'
    },
    viewerHint: {
      ja: '長押しで保存 · 右上の ✕ で閉じる',
      zh: '长按图片即可保存 · 点右上角 ✕ 关闭',
      hant: '長按圖片即可儲存 · 點右上角 ✕ 關閉',
      en: 'Long-press to save · tap ✕ to close'
    },
    music: {
      ja: '和楽を再生（箏・三味線の実演奏）｜音源：Wikimedia Commons（CC BY-SA／PD）',
      zh: '播放日本传统乐曲（筝·三味线实录）｜音源：Wikimedia Commons — 六段之调 / 古今之月（CC BY-SA / PD）',
      hant: '播放日本傳統樂曲（箏·三味線實錄）｜音源：Wikimedia Commons — 六段之調 / 古今之月（CC BY-SA / PD）',
      en: 'Play Japanese traditional music (real koto / shamisen) · Source: Wikimedia Commons — Rokudan / Kokon no Tsuki (CC BY-SA / PD)'
    }
  };

  function setText(sel, val, html) {
    var e = document.querySelector(sel);
    if (!e || val == null) return;
    if (html) {
      if (e.innerHTML !== val) e.innerHTML = val;
    } else if (e.textContent.trim() !== val) {
      e.textContent = val;
    }
  }

  function setAttr(sel, name, val) {
    var e = document.querySelector(sel);
    if (!e || val == null) return;
    if (e.getAttribute(name) !== val) e.setAttribute(name, val);
  }

  function apply() {
    var L = loc();
    if (!L) return;
    var close = T.close[L];
    var alt = T.qrAlt[L];
    setAttr('#tiktok-qr-popover .tiktok-qr-close', 'aria-label', close);
    setAttr('#tiktok-qr-viewer .tiktok-qr-viewer-close', 'aria-label', close);
    setText('#tiktok-qr-popover .tiktok-qr-hint', T.qrHint[L], true);
    setText('#act-tiktok-qr-open', T.qrSave[L], false);
    setText('#tiktok-qr-viewer .tiktok-qr-viewer-hint', T.viewerHint[L], false);
    setAttr('#act-music', 'title', T.music[L]);
    setAttr('#act-music', 'aria-label', T.music[L]);
    setAttr('#tiktok-qr-popover img', 'alt', alt);
    setAttr('#tiktok-qr-viewer img', 'alt', alt);
  }

  function boot() {
    apply();
    // 语言是运行时原地切换的（不导航），切换后补一次
    var html = document.documentElement;
    try {
      new MutationObserver(function () { apply(); }).observe(html, {
        attributes: true, attributeFilter: ['data-locale', 'lang']
      });
    } catch (e) {}
    // 音乐按钮的 title 由主包在语言切换时重写，盯住它免得回退
    try {
      var mb = document.getElementById('act-music');
      if (mb) new MutationObserver(function () { apply(); }).observe(mb, {
        attributes: true, attributeFilter: ['title']
      });
    } catch (e) {}
    var n = 0;
    var tick = setInterval(function () {
      n++;
      apply();
      if (n >= 14) clearInterval(tick);
    }, 700);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.__NI_UI_LANG__ = { apply: apply, t: T };
})();
