/* 日本站 v202 · 英文界面也能读「史 · 原文」（src1）
   缺口：主包画那枚「史 · 原文 ›」印章的条件是 `this.locale!=="en" && pairs.length`
   （/tmp/app.js 里 `p=this.locale!=="en"&&(...)`），中文/日语气球里都有，英文界面从来没有；
   而 #src-sheet 的渲染函数 jsOpenSourceSheet 里两处标签硬写「原 文 / 白 话」。
   结果：全站 7 条可靠的古籍原文（672 壬申 / 1185 壇ノ浦 / 1333 鎌倉 / 1560 桶狭間 /
   1575 長篠 / 1582 本能寺 / 1600 関原）在英文界面一条也读不到，而参考站每件史事都带原文对读。
   这里不改主包：英文界面自己补一枚同样的印章，点开时自己往 #src-sheet 写英文抬头、
   「Original (kanbun)」原文与「English」译文，避开主包那两个中文标签。中 / 日界面完全不动。
   原文正字与出处取自 js/nihon_clause_pairs.js 的 SRC（cp4 起由 __NI_CLAUSE_PAIRS__.src 导出），
   英文译注在本文件内。无新增网络请求；本文件约 11 KB。 */
(function () {
  "use strict";
  if (window.__NI_EN_SOURCE__) return;
  window.__NI_EN_SOURCE__ = 1;

  /* 英文译文与出处：键为年份，与 clause_pairs.js 的 SRC 一一对应 */
  var EN = {
    672: {
      head: "Jinshin War",
      src: "Nihon Shoki, book 28, Annals of Emperor Tenmu (before his accession)",
      note: "kanbun as printed, abridged",
      tr: "“I now hear that the ministers of the Ōmi court plot to do me harm. Therefore, you three, go at once to Mino, tell Tainochi no Muraji Honji, keeper of the bath-estate of Ahachima district, the crux of the matter, and raise that district's troops first; then through the provincial governors levy the several armies and bar the Fuwa road with all speed. I set out now.” … Prince Ōtomo fled with nowhere to go, withdrew and hid at the foot of the mountain, and hanged himself. At that time the ministers of the left and of the right and all the officials had scattered and gone; only Mononobe no Muraji Maro and one or two attendants followed him."
    },
    1185: {
      head: "Battle of Dannoura",
      src: "Heike Monogatari, book 11, “The former emperor enters the sea” (Kakubun text)",
      note: "quoted as printed, abridged, characters modernised",
      tr: "The Lady of the Second Rank had long since made her resolve: she threw over her a dove-grey robe over another, hitched high the glossed hakama, tucked the sacred jewel under her arm, girt the sacred sword at her waist, and taking the sovereign in her arms stepped quietly out to the gunwale. … Presently she soothed him — “There is a capital at the bottom of the waves too” — and sank with him to the depths of a thousand fathoms."
    },
    1333: {
      head: "Fall of Kamakura",
      src: "Taiheiki, book 10, “The fighting inside Kamakura”",
      note: "Seigen'in text, quoted as printed, characters modernised",
      tr: "Yoshisada dismounted from his horse, took off his helmet, bowed low toward the sea, and made his vow to the dragon god … then unbound the gold-mounted long sword he wore and sank it in the seabed. Truly the dragon god and the eight legions must have accepted it: by the hour the moon set that day some twenty chō of Inamurazaki lay dry, and a broad flat strand stretched out where the water had been."
    },
    1560: {
      head: "Battle of Okehazama",
      src: "Shinchō Kōki, book 1, “Okehazama”",
      note: "quoted as printed, characters modernised",
      tr: "At first some three hundred riders stood in a full ring around Yoshimoto and beat the attackers back; but after two or three, four or five exchanges, man after man fell away, and at the end only about fifty were left. … Hattori Koheita closed with Yoshimoto, was cut across the knee and went down; Mōri Shinsuke struck Yoshimoto down and took his head."
    },
    1575: {
      head: "Battle of Nagashino",
      src: "Shinchō Kōki, book 8, “The battle of Nagashino in Mikawa”",
      note: "characters modernised, abridged",
      tr: "Some thousand matchlocks he handed to five commissioners — Sassa Kurasuke, Maeda Matazaemon, Nonomura Sanjūrō, Fukutomi Heizaemon, Hanawa Kurōzaemon — and had the ashigaru advance close and fire. … The first wave, Yamagata Sanbē, beat the advance drum and came on; the matchlocks shot them to pieces and they drew back."
    },
    1582: {
      head: "Honnōji incident",
      src: "Shinchō Kōki, book 15, “The Honnōji incident”",
      note: "abridged, characters modernised",
      tr: "“There is nothing to be done,” he said … and, judging that his person must not be seen, he went deep inside the hall, drew the storeroom door shut from within, and took his own life."
    },
    1600: {
      head: "Battle of Sekigahara",
      src: "Tokugawa Jikki (Tōshōgū Onjikki), book 4, Keichō 5, “Confrontation at Sekigahara”",
      note: "quoted as printed, abridged",
      tr: "When day broke it was the fifteenth of the ninth month. Near two hundred thousand men of both sides took position on the Aono plain at Sekigahara; banners turned east and west, horses galloped north and south, and the fighting came to spear's length. … In the western host each commander gave his own orders, and no single command would hold. And beyond all expectation, Kinko Hideaki — long since in secret touch with our side — turned, and with him a number of others, so that the western army broke."
    }
  };

  var CJK = /[\u2e80-\u9fff]/;

  function locNow() {
    var d = document.documentElement.getAttribute("data-locale");
    if (d) return String(d);
    try {
      var a = window.atlasApp;
      if (a && a.locale) return String(a.locale);
    } catch (e) {}
    return "ja";
  }
  function isEn() { return /^en/.test(locNow()); }

  function srcData() {
    var cp = window.__NI_CLAUSE_PAIRS__;
    return cp && cp.src ? cp.src : null;
  }
  /* 原文正字：从 clause_pairs 的 SRC 取同一年的那一条 */
  function ziFor(year) {
    var list = srcData();
    if (!list) return "";
    for (var i = 0; i < list.length; i++) if (list[i].year === year) return list[i].zi || "";
    return "";
  }

  function currentMilestone(bl) {
    var a = window.atlasApp;
    if (!a) return null;
    var am = a.activeMilestone || {};
    var d = (a.dynasties || [])[a.dynastyIdx];
    if (d && typeof am.idx === "number") {
      var m = (d.milestones || [])[am.idx];
      if (m && m.__niCp) return m;
    }
    var txt = bl ? String(bl.textContent || "") : "";
    var hit = null;
    (a.dynasties || []).forEach(function (dd) {
      (dd.milestones || []).forEach(function (mm) {
        if (!mm.__niCp || hit) return;
        var h = String(mm.headline || "");
        if (h && txt.indexOf(h) >= 0) hit = mm;
      });
    });
    return hit;
  }

  /* ---------- ① 英文气球里补那枚印章 ---------- */
  function ensureBtn() {
    var bl = document.getElementById("milestone-balloon");
    if (!bl || bl.classList.contains("is-hidden")) return;
    if (bl.querySelector(".ep-src-btn")) return;
    if (!isEn()) return;
    var m = currentMilestone(bl);
    if (!m || !m.year || !EN[m.year]) return;
    if (!ziFor(m.year)) return;

    var b = document.createElement("button");
    b.type = "button";
    b.className = "ep-relic-seal ep-src-btn";
    b.title = "Read the primary source for this event, with an English translation";
    b.innerHTML = '<span class="seal-stamp">史</span><span>Source ›</span>';
    b.addEventListener("click", function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      if (ev && ev.preventDefault) ev.preventDefault();
      openSheet(m);
    });
    var head = bl.querySelector(".ep-head");
    var close = bl.querySelector(".ep-close");
    if (head) {
      if (close && close.parentNode === head) head.insertBefore(b, close);
      else head.appendChild(b);
    } else {
      bl.appendChild(b);
    }
  }

  function watchBalloon() {
    var bl = document.getElementById("milestone-balloon");
    if (!bl) { setTimeout(watchBalloon, 400); return; }
    var pending = 0;
    try {
      new MutationObserver(function () {
        clearTimeout(pending);
        pending = setTimeout(ensureBtn, 60);
      }).observe(bl, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    } catch (e) {}
    ensureBtn();
  }

  /* ---------- ② 打开 #src-sheet，按英文重写抬头与标签 ---------- */
  function el(id) { return document.getElementById(id); }
  function txt(node, s) { if (node && node.textContent !== s) node.textContent = s; }

  function openSheet(m) {
    var box = el("src-sheet");
    if (!box) return;
    var e = EN[m.year];
    if (!e) return;
    var zi = ziFor(m.year);
    if (!zi) return;

    txt(el("src-sheet-year"), String(m.year));

    var title = String(m.headline || "");
    txt(el("src-sheet-title"), CJK.test(title) ? e.head : title);

    /* 窄屏（手机）把英文放在前面：原文是一段汉文，先读译文才读得下去 */
    var mob = (window.innerWidth || document.documentElement.clientWidth || 1440) < 720;
    var blocks = [
      { cls: "zi", lab: "Original · kanbun", body: zi },
      { cls: "bai", lab: "English", body: e.tr }
    ];
    if (mob) blocks.reverse();

    var pairs = el("src-sheet-pairs");
    if (pairs) {
      pairs.innerHTML = "";
      for (var j = 0; j < blocks.length; j++) {
        var row = document.createElement("div");
        row.className = "src-pair";
        var cell = document.createElement("div");
        cell.className = blocks[j].cls;
        var tg = document.createElement("span");
        tg.className = "t";
        tg.textContent = blocks[j].lab;
        /* .bai .t 原本是块级小标；原文那一块没有这条样式，补一个行内块，免得标签和正文黏在一起 */
        if (blocks[j].cls === "zi") tg.style.cssText = "display:block;margin-bottom:6px";
        cell.appendChild(tg);
        cell.appendChild(document.createTextNode(blocks[j].body));
        row.appendChild(cell);
        pairs.appendChild(row);
      }
    }

    var dui = el("src-sheet-dui");
    if (dui) {
      dui.innerHTML = "";
      for (var k = 0; k < blocks.length; k++) {
        var c = document.createElement("div");
        c.className = "cell " + blocks[k].cls;
        var lab = document.createElement("div");
        lab.className = "lab";
        lab.textContent = blocks[k].lab;
        var body = document.createElement("div");
        body.className = "txt";
        body.textContent = blocks[k].body;
        c.appendChild(lab);
        c.appendChild(body);
        dui.appendChild(c);
      }
    }

    txt(el("src-sheet-src"), e.src + (e.note ? " · " + e.note : ""));

    box.setAttribute("aria-label", "Primary source and English translation");
    var cl = el("src-sheet-close");
    if (cl) {
      cl.setAttribute("aria-label", "Close the source panel");
      cl.setAttribute("title", "Close");
    }
    box.classList.remove("is-hidden");
  }

  /* ---------- ③ 语言来回切时把 aria 文案还回去，并把英文印章收掉 ---------- */
  var ZH_LABEL = "\u53f2\u4e66\u539f\u6587\u4e0e\u767d\u8bdd\u5bf9\u8bfb";
  var ZH_CLOSE = "\u5173\u95ed\u539f\u6587\u6d6e\u5c42";
  function restore() {
    if (isEn()) return;
    var box = el("src-sheet");
    if (box && box.getAttribute("aria-label") !== ZH_LABEL) box.setAttribute("aria-label", ZH_LABEL);
    var cl = el("src-sheet-close");
    if (cl && cl.getAttribute("aria-label") !== ZH_CLOSE) cl.setAttribute("aria-label", ZH_CLOSE);
    var btn = document.querySelector("#milestone-balloon .ep-src-btn");
    if (btn && String(btn.textContent || "").indexOf("Source") >= 0) {
      if (btn.parentNode) btn.parentNode.removeChild(btn);
    }
  }

  function watchLocale() {
    try {
      new MutationObserver(function () {
        if (isEn()) ensureBtn(); else restore();
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-locale", "lang"] });
    } catch (e) {}
  }

  function boot() {
    watchBalloon();
    watchLocale();
    restore();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 520); });
  } else {
    setTimeout(boot, 520);
  }

  window.__NI_EN_SOURCE_API__ = { open: openSheet, data: EN, ready: !!srcData() };
})();
