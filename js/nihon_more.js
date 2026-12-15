/* nihon_more.js — 「⋯」菜单本地化 + 站内留言弹层 + SW 注册 + 注入层 */

/* 版本自愈闸门：index.html 里那条「__ATLAS_LAZY_VER !== 'lzn42' 就整页重载」的检查
   长期对不上号（实际是 lzn43），于是每次进站都白重载一次。版本一致性已由
   version.json 哨兵负责，这里先把「本会话已校验」的标记落下，避免重复整页加载。 */
try {
  if (!sessionStorage.getItem('__atlas_version_selfheal')) {
    sessionStorage.setItem('__atlas_version_selfheal', '1');
  }
} catch (e) { /* 隐私模式忽略 */ }

(function () {
  "use strict";
  if (window.__NIHON_MORE__) return;
  window.__NIHON_MORE__ = 1;

  var MAIL = "hbjssfzb@163.com";
  var I18N = {
    ja: {
      title: "この地図について · その他",
      items: [
        ["この地図について · 使い方", "操作・レイヤー・データ出典と声明", "about.html"],
        ["制作ノート · 舞台裏", "独立プロジェクトとして作った理由", "story.html"],
        ["作品 · TikTok", "@jk150531 の映像と更新", "TIKTOK"],
        ["ご意見 · 史料の訂正", "ここに書いて送れます（外部サイトに飛ばない）", "#note"]
      ]
    },
    zh: {
      title: "关于本站 · 更多",
      items: [
        ["关于本站 · 玩法指南", "快捷操作 · 图层 · 数据来源与声明", "about.html?lang=zh"],
        ["创作手记 · 幕后故事", "为什么另做一套独立项目", "story.html?lang=zh"],
        ["作品 · TikTok", "@jk150531 的影像与更新", "TIKTOK"],
        ["给我留言 · 史料勘误", "点开就能写，直接发给我，不跳外站", "#note"]
      ]
    },
    hant: {
      title: "關於本站 · 更多",
      items: [
        ["關於本站 · 玩法指南", "快捷操作 · 圖層 · 資料來源與聲明", "about.html?lang=hant"],
        ["創作手記 · 幕後故事", "為什麼另做一套獨立專案", "story.html?lang=hant"],
        ["作品 · TikTok", "@jk150531 的影像與更新", "TIKTOK"],
        ["給我留言 · 史料勘誤", "點開就能寫，直接發給我，不跳外站", "#note"]
      ]
    },
    en: {
      title: "About · More",
      items: [
        ["About this atlas · How to use", "Shortcuts · layers · sources & licence", "about.html?lang=en"],
        ["Making notes · Behind the scenes", "Why an independent project", "story.html?lang=en"],
        ["Works · TikTok", "@jk150531 videos & updates", "TIKTOK"],
        ["Write to me · Corrections", "Open a box and send it to me, no external site", "#note"]
      ]
    }
  };
  var IDS = ["guide", "story", "about", "contact"];
  var TIKTOK = "https://www.tiktok.com/@jk150531";
  var DROP = [];   /* 不再整块删节点：删了主包会重建，容易和它的刷新循环打起来 */

  /* 繁中一律归到 hant 这一档 */
  function fold(v) {
    if (!v) return null;
    v = String(v).toLowerCase();
    if (v === "zh-tw" || v === "zh-hk" || v === "zh-mo" || v === "zh-hant" || v === "hant") return "hant";
    if (v === "zh" || v === "zh-cn") return "zh";
    if (v === "ja" || v === "en") return v;
    return null;
  }
  function loc() {
    /* 坑：日文页面主包把 atlasApp.locale 报成 "en"（界面文案实际是日文），
       以前以它为准则整个 ⋯ 菜单在日文界面里变成英文；繁中页面又因为键名是
       zh-tw 而不落 "hant" 档，菜单退回简体。所以先认 DOM 上的 data-locale。 */
    var d = fold(document.documentElement.getAttribute("data-locale"));
    if (d) return d;
    try {
      var a = window.atlasApp;
      var f = fold(a && a.locale);
      if (f) return f;
    } catch (e) {}
    var hl = fold(document.documentElement.lang);
    if (hl) return hl;
    var m = /[?&]lang=([a-z-]+)/.exec(location.search);
    var q = m ? fold(m[1]) : null;
    return q || "ja";
  }

  var NOTE = {
    ja: {
      h: "ご意見 · 史料の訂正",
      d: "国境・国府・港・地名・年代で気づいた点をそのまま書いてください。",
      who: "お名前と連絡先（任意）",
      ph: "例：1600 年の薩摩の国府はもう少し北のはず……",
      copy: "コピーして送る",
      copied: "コピーしました — 微信かメールで送ってください",
      mail: "メールで送る",
      close: "閉じる"
    },
    zh: {
      h: "给我留言 · 史料勘误",
      d: "哪一处国界、国府、港口、地名或年代不对，直接写在这里。",
      who: "称呼与联系方式（选填）",
      ph: "例：1600 年萨摩的国府位置偏北，应在……",
      copy: "复制留言",
      copied: "已复制 — 粘到微信或邮件里发我就行",
      mail: "用邮件发送",
      close: "关闭"
    },
    en: {
      h: "Write to me · Corrections",
      d: "Tell me which border, provincial capital, port, place name or date is wrong.",
      who: "Your name and contact (optional)",
      ph: "e.g. the Satsuma capital in 1600 sits too far north — it should be…",
      copy: "Copy the note",
      copied: "Copied — paste it into WeChat or an email to me",
      mail: "Send by email",
      close: "Close"
    }
  };

  function noteMailto(body) {
    var t = "【大八洲図譜】来信 / note from a visitor";
    return "mailto:" + MAIL + "?subject=" + encodeURIComponent(t) +
      "&body=" + encodeURIComponent(body);
  }

  /* ---- 留言弹层：不跳任何第三方，写完直接复制或发邮件 ---- */
  function noteBody() {
    var y = "";
    try { y = window.atlasApp ? String(window.atlasApp.year || "") : ""; } catch (e) {}
    var ta = document.getElementById("ni-note-text");
    var me = document.getElementById("ni-note-who");
    return [
      (ta ? ta.value : "").trim(),
      "",
      "—— 来自 / from: " + ((me && me.value.trim()) || "（未署名）"),
      "页面: " + location.href,
      "年份 / year: " + (y || "—"),
      "语言 / lang: " + loc()
    ].join("\n");
  }

  function buildNote() {
    if (document.getElementById("ni-note")) return;
    var st = document.createElement("style");
    st.id = "ni-note-css";
    st.textContent = [
      "#ni-note{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;",
      "background:rgba(35,30,24,.42);backdrop-filter:blur(2px);padding:18px;}",
      "#ni-note.is-hidden{display:none}",
      "#ni-note .ni-note-card{width:min(560px,100%);max-height:88vh;overflow:auto;background:#fbf7ee;",
      "border:1px solid #d9cfba;border-radius:14px;box-shadow:0 18px 50px rgba(40,30,20,.28);position:relative;",
      "padding:20px 20px 16px;font:400 14px/1.65 system-ui,-apple-system,\"PingFang SC\",\"Hiragino Sans\",sans-serif;color:#3d3529;}",
      "#ni-note h3{margin:0 0 6px;font-size:17px;font-weight:600;letter-spacing:.02em;color:#7c2d17;}",
      "#ni-note p{margin:0 0 14px;font-size:13px;color:#6b5f4c;}",
      "#ni-note textarea,#ni-note input{width:100%;box-sizing:border-box;border:1px solid #d9cfba;border-radius:9px;",
      "background:#fff;color:#3d3529;font:inherit;padding:10px 12px;outline:none;}",
      "#ni-note textarea{min-height:132px;resize:vertical;}",
      "#ni-note input{margin-bottom:10px;}",
      "#ni-note textarea:focus,#ni-note input:focus{border-color:#b5452f;}",
      "#ni-note .ni-note-row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;}",
      "#ni-note button{flex:1 1 140px;border-radius:999px;border:1px solid #cdbfa6;background:#fff;color:#3d3529;",
      "font:500 13px/1 system-ui,sans-serif;padding:12px 16px;cursor:pointer;}",
      "#ni-note button.ni-note-main{background:#7c2d17;border-color:#7c2d17;color:#fff;}",
      "#ni-note button:active{transform:translateY(1px);}",
      "#ni-note .ni-note-close{position:absolute;top:10px;right:14px;background:none;border:0;font-size:20px;color:#8d847a;cursor:pointer;}",
      "#ni-note .ni-note-hint{margin-top:10px;font-size:12px;color:#8a7c66;min-height:16px;}"
    ].join("");
    document.head.appendChild(st);

    var box = document.createElement("div");
    box.id = "ni-note";
    box.className = "is-hidden";
    box.setAttribute("role", "dialog");
    box.innerHTML =
      '<div class="ni-note-card">' +
      '<button class="ni-note-close" type="button" aria-label="close">×</button>' +
      '<h3 id="ni-note-h"></h3><p id="ni-note-d"></p>' +
      '<input id="ni-note-who" type="text" />' +
      '<textarea id="ni-note-text"></textarea>' +
      '<div class="ni-note-row">' +
      '<button class="ni-note-main" id="ni-note-copy" type="button"></button>' +
      '<button id="ni-note-mail" type="button"></button>' +
      '</div><div class="ni-note-hint" id="ni-note-hint"></div></div>';
    document.body.appendChild(box);

    box.addEventListener("click", function (e) { if (e.target === box) closeNote(); });
    box.querySelector(".ni-note-close").addEventListener("click", closeNote);
    document.getElementById("ni-note-copy").addEventListener("click", function () {
      var t = noteBody();
      var btn = this;
      var done = function () {
        btn.textContent = NOTE[loc() === "en" ? "en" : (loc() === "ja" ? "ja" : "zh")].copied;
        setTimeout(function () { fillNote(); }, 1600);
      };
      try {
        navigator.clipboard.writeText(t).then(done, function () { selCopy(); done(); });
      } catch (e) { selCopy(); done(); }
    });
    try { document.getElementById("ni-note-mail").setAttribute("href", noteMailto(noteBody())); } catch (e) {}
    document.getElementById("ni-note-mail").addEventListener("click", function () {
      var t = noteBody();
      if (!t.replace(/（未署名）/, "").trim()) {
        document.getElementById("ni-note-hint").textContent =
          NOTE[loc() === "en" ? "en" : (loc() === "ja" ? "ja" : "zh")].ph;
        return;
      }
      location.href = noteMailto(t);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNote(); });
  }

  function selCopy() {
    var ta = document.getElementById("ni-note-text");
    if (ta) { ta.select(); try { document.execCommand("copy"); } catch (e) {} }
  }

  function fillNote() {
    var c = NOTE[loc() === "en" ? "en" : (loc() === "ja" ? "ja" : "zh")];
    var h = document.getElementById("ni-note-h");
    var d = document.getElementById("ni-note-d");
    var w = document.getElementById("ni-note-who");
    var t = document.getElementById("ni-note-text");
    var b1 = document.getElementById("ni-note-copy");
    var b2 = document.getElementById("ni-note-mail");
    if (h) h.textContent = c.h;
    if (d) d.textContent = c.d;
    if (w && !w.value) w.placeholder = c.who;
    if (t && !t.value) t.placeholder = c.ph;
    if (b1) b1.textContent = c.copy;
    if (b2) b2.textContent = c.mail;
    var x = document.querySelector("#ni-note .ni-note-close");
    if (x) x.setAttribute("aria-label", c.close);
  }

  function openNote() {
    buildNote();
    fillNote();
    var box = document.getElementById("ni-note");
    if (box) box.classList.remove("is-hidden");
    var t = document.getElementById("ni-note-text");
    if (t) setTimeout(function () { try { t.focus(); } catch (e) {} }, 260);
  }

  function closeNote() {
    var box = document.getElementById("ni-note");
    if (box) box.classList.add("is-hidden");
  }
  window.__NI_NOTE_OPEN__ = openNote;

  function localize() {
    var btn = document.getElementById("act-more-menu");
    var pop = document.getElementById("more-popover");
    if (!btn || !pop) return;
    var d = I18N[loc()] || I18N.ja;
    if (btn.title !== d.title) btn.title = d.title;
    if (btn.getAttribute("aria-label") !== d.title) btn.setAttribute("aria-label", d.title);
    for (var i = 0; i < d.items.length; i++) {
      var it = d.items[i], lid = IDS[i];
      var a = document.getElementById("lnk-more-" + lid);
      if (!a) continue;
      var note = it[2] === "#note";
      var href = it[2] === "TIKTOK" ? TIKTOK : it[2];
      if (note) {
        if (a.getAttribute("href") !== "#note") {
          a.setAttribute("href", "#note");
          a.removeAttribute("target");
          a.removeAttribute("rel");
        }
        if (!a.__niNote) {
          a.__niNote = 1;
          a.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (e.stopImmediatePropagation) e.stopImmediatePropagation();
            openNote();
          }, true);
        }
      } else {
        if (a.getAttribute("href") !== href) a.setAttribute("href", href);
        if (a.host && a.host !== location.host) { a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener noreferrer"); }
      }
      var tt = document.getElementById("lbl-more-" + lid);
      var s = document.getElementById("sub-more-" + lid);
      if (tt && tt.textContent !== it[0]) tt.textContent = it[0];
      if (s && s.textContent !== it[1]) s.textContent = it[1];
    }
    for (var k = 0; k < DROP.length; k++) {
      var x = document.getElementById("lnk-more-" + DROP[k]);
      if (x && x.parentNode) x.parentNode.removeChild(x);
    }
  }

  var lastLoc = "";
  function tick() {
    localize();
    lastLoc = loc();
  }
  function boot() {
    localize();
    lastLoc = loc();
    /* 主包在 applyLocale 时会把菜单文案写回自己那套（作者博客 / deanchen.me），
       但它只在进站和切语言时写一次，所以按「进站后补几刀 + 每次打开菜单前再补一刀」来按住，
       不做常驻轮询（常驻改 DOM 会和主包的写入互相触发，把主线程耗死）。 */
    [1300, 3200, 6500, 12000].forEach(function (ms) { setTimeout(localize, ms); });
    var btn = document.getElementById("act-more-menu");
    if (btn) btn.addEventListener("click", function () { setTimeout(localize, 0); setTimeout(localize, 260); }, true);
    document.addEventListener("click", function () { setTimeout(localize, 120); }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 1200);
})();

/* service worker */
(function () {
  if (!('serviceWorker' in navigator)) return;
  function reg() {
    navigator.serviceWorker.register('sw.js?v=33').catch(function () {});
  }
  setTimeout(reg, 1200);
  if (document.readyState !== 'complete') {
    window.addEventListener('load', reg);
  }
})();

/* 交互性能层 */
(function () {
  if (document.getElementById('nihon-perf-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-perf-loader';
  s.src = 'js/nihon_gest.js?v=g3';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 首屏加载层 */
(function () {
  if (document.getElementById('nihon-load-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-load-loader';
  s.src = 'js/nihon_load.js?v=l3';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 站名兜底 */
(function () {
  if (document.getElementById('nihon-brand-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-brand-loader';
  s.src = 'js/nihon_brand.js?v=bd1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 诊断层：?diag=1 时加载 */
if (/[?&]diag=1/.test(location.search) && !document.getElementById('nihon-diag-loader')) {
  var dg = document.createElement('script');
  dg.id = 'nihon-diag-loader';
  dg.src = 'js/nihon_diag.js?v=d1';
  dg.async = false;
  (document.head || document.documentElement).appendChild(dg);
}

/* 政权面板补全层 */
(function () {
  if (document.getElementById('nihon-polity-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-polity-loader';
  s.src = 'js/nihon_polity.js?v=p1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 地形栅格边缘羽化层（桌面去掉海面上的硬边色板） */
(function () {
  if (document.getElementById('nihon-edge-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-edge-loader';
  s.src = 'js/nihon_edge.js?v=e1';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 视口兜底：iOS Safari 视口尺寸迟到时的补一次 resize
   现象：iPhone 首屏只画半屏（左半是底板/网格，右半是地形），桌面与安卓不复现。
   原因方向：Safari 在首帧时 innerHeight/innerWidth 还没定稿（地址栏、安全区、
   缩放回弹都会晚一两百毫秒），地图按「当时的视口」算了一次相机与图幅就不再管，
   于是图幅只盖住半个屏幕。
   做法：只在尺寸真的变化时补发 resize（不改变用户缩放，不调复位视图），
   首屏多个时间点兜底，外加旋转与可视视口变化。 */
(function () {
  'use strict';
  if (window.__NI_VIEWFIT__) return;
  window.__NI_VIEWFIT__ = 1;

  var lw = 0, lh = 0, hits = 0;

  function svgEl() {
    try {
      return document.querySelector('#atlas-svg') || (document.querySelector('#camera-rig') && document.querySelector('#camera-rig').ownerSVGElement) ||
        document.querySelector('svg#stage') || document.querySelector('#map svg') || document.querySelector('body > svg');
    } catch (e) { return null; }
  }

  /* 只有真的「图幅没盖满视口」才补这一下：地址栏收起之类的正常变化交给应用自己处理 */
  function underfilled() {
    var s = svgEl();
    if (!s) return true;
    var r = s.getBoundingClientRect();
    var w = window.innerWidth || 1, h = window.innerHeight || 1;
    return (r.width < w * 0.9) || (r.height < h * 0.9);
  }

  function shot() {
    var w = 0, h = 0;
    try { w = Math.round(window.innerWidth || 0); h = Math.round(window.innerHeight || 0); } catch (e) { return; }
    if (!w || !h) return;
    if (w === lw && h === lh) return;
    var first = !lw;
    lw = w; lh = h;
    if (first) return;
    if (hits >= 3) return;
    if (!underfilled()) return;
    hits++;
    try { window.dispatchEvent(new Event('resize')); } catch (e) { /* 老浏览器忽略 */ }
  }

  window.__NI_VIEWFIT_HITS__ = function () { return hits; };

  function vfBoot() {
    shot();
    [80, 260, 600, 1200, 2400].forEach(function (ms) { setTimeout(shot, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vfBoot);
  else vfBoot();

  window.addEventListener('orientationchange', function () { setTimeout(shot, 260); });
  window.addEventListener('pageshow', function () { setTimeout(shot, 60); });
  if (window.visualViewport) {
    try {
      window.visualViewport.addEventListener('resize', function () {
        if (Math.abs(window.visualViewport.width - window.innerWidth) > 1) return;
        shot();
      });
    } catch (e) {}
  }
})();

/* 语言切换原地生效 + 关闭隐形中国热区（避免误触跳站） */
(function () {
  if (document.getElementById('nihon-locale-nav-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-locale-nav-loader';
  s.src = 'js/nihon_locale_nav.js?v=ln3';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();

/* 顶栏「俳句つなぎ」药丸多语言 */
(function () {
  if (document.getElementById('nihon-poem-loader')) return;
  var s = document.createElement('script');
  s.id = 'nihon-poem-loader';
  s.src = 'js/nihon_poem_pill.js?v=pp2';
  s.async = false;
  (document.head || document.documentElement).appendChild(s);
})();
(function(){if(window.__NIHON_AZUCHI_FIX__)return;window.__NIHON_AZUCHI_FIX__=1;var P=[{until:1575,snap:'s_sengoku_1573',overview:'\u5929\u6b63 \u00b7 \u7ec7\u7530\u757f\u5185\u4e00\u7edf'},{until:1582,snap:'s_azuchi_1575',overview:'\u5929\u6b63\u4e09\u5e74 \u00b7 \u957f\u7be0\u4e4b\u6218'},{until:1590,snap:'s_azuchi_1582',overview:'\u5929\u6b63\u5341\u5e74 \u00b7 \u672c\u80fd\u5bfa\u4e0e\u5c71\u5d0e'},{until:1598,snap:'s_azuchi_1590',overview:'\u5929\u6b63\u5341\u516b \u00b7 \u5c0f\u7530\u539f\u4e0e\u5168\u56fd\u7edf\u4e00'},{until:1603,snap:'s_azuchi_1598',overview:'\u5e86\u957f\u4e4b\u5f79 \u00b7 \u4e94\u5927\u8001\u4f53\u5236'}];function ap(){var d=window.DYNASTY_DATA;if(!d||!d.length)return false;for(var i=0;i<d.length;i++){var x=d[i];if(!x||x.key!=='azuchi'||!x.phases)continue;var g=x.phases.map(function(q){return q.until}).join(',');if(g==='1575,1582,1590,1598,1603')return true;if(g!=='1582,1585,1590,1598,1603')return false;x.phases=P.map(function(q){return{until:q.until,snap:q.snap,overview:q.overview}});window.__NIHON_AZUCHI_STATE__='patched';return true}return false}if(ap())return;var n=0,iv=setInterval(function(){n++;if(ap()||n>250)clearInterval(iv)},30);setTimeout(function(){clearInterval(iv)},9000)})();
