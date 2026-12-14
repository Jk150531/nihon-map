/* nihon_wall_gh.js — 「给我留言 · 史料勘误」弹层升级成公开留言墙（零后端版）
 *
 * 存储与回复都放在仓库的 GitHub Issues：访客点「发布」会打开预填好的新建 issue 页面，
 * 登录后点一下 Submit 即公开；作者在 issue 里回复，墙里同步显示。所有人可见、可回复。
 * 不依赖 Supabase / 任何自建后端，因此无需配置、无 key 泄漏风险。
 *
 * 加载策略：defer 注入，首屏只在弹层打开时才发请求；列表带 5 分钟 localStorage 缓存，
 * 匿名 API 限流（60 次/时/IP）时回退缓存并提示。
 */
(function () {
  "use strict";
  if (window.__NI_WALL_GH__) return;
  window.__NI_WALL_GH__ = 1;

  var OWNER = "Jk150531";
  var REPO = "nihon-map";
  var TAG = "[留言]";
  var API = "https://api.github.com/repos/" + OWNER + "/" + REPO;
  var LS = "niWallGh2";
  var TTL = 5 * 60 * 1000;

  var T = {
    zh: {
      tabWall: "看留言墙",
      tabWrite: "写一条",
      pub: "发布到留言墙",
      loading: "读取留言…",
      empty: "墙上还没有留言，第一条留给你。",
      err: "暂时取不到留言，稍后再试。",
      reply: "条回复",
      noReply: "作者还没回复。",
      author: "作者",
      openGithub: "已在 GitHub 打开：登录后点 Submit 就会出现在墙上。",
      tooShort: "至少写四个字再发。",
      hintWall: "留言公开可见，一般 20 分钟内出现在这里；作者的回复也同步到墙上。",
      goRepo: "在 GitHub 上看全部"
    },
    en: {
      tabWall: "Guestbook",
      tabWrite: "Write",
      pub: "Post to the guestbook",
      loading: "Loading…",
      empty: "No notes yet — yours can be the first.",
      err: "Couldn't load the guestbook, try again later.",
      reply: "replies",
      noReply: "No reply yet.",
      author: "author",
      openGithub: "Opened on GitHub — sign in, hit Submit, and it appears here.",
      tooShort: "Write at least four characters.",
      hintWall: "Notes are public and appear here within about 20 minutes. Replies appear here too.",
      goRepo: "See all on GitHub"
    }
  };
  T.ja = T.zh;
  T.hant = T.zh;

  function loc() {
    try {
      var a = window.atlasApp;
      if (a && (a.locale === "ja" || a.locale === "en" || a.locale === "zh" || a.locale === "hant")) return a.locale;
    } catch (e) {}
    var d = document.documentElement.getAttribute("data-locale");
    if (d === "ja" || d === "en" || d === "zh" || d === "hant") return d;
    return "zh";
  }
  function tt() { return T[loc()] || T.zh; }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ago(iso) {
    var t = Date.parse(iso);
    if (!t) return "";
    var d = Math.floor((Date.now() - t) / 1000);
    if (d < 60) return "刚刚";
    if (d < 3600) return Math.floor(d / 60) + " 分钟前";
    if (d < 86400) return Math.floor(d / 3600) + " 小时前";
    if (d < 86400 * 30) return Math.floor(d / 86400) + " 天前";
    return new Date(t).toISOString().slice(0, 10);
  }
  function cut(s, n) {
    s = String(s || "");
    return s.length > n ? s.slice(0, n) + "…" : s;
  }

  /* ---------- 样式 ---------- */
  var CSS_ID = "ni-wall-css";
  function css() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement("style");
    st.id = CSS_ID;
    st.textContent = [
      "#ni-wall{margin:14px 0 2px;border-top:1px dashed #ddd2bd;padding-top:12px}",
      "#ni-wall .ni-wall-tabs{display:flex;gap:8px;margin-bottom:10px}",
      "#ni-wall .ni-wall-tab{flex:0 0 auto;font:500 12.5px/1 system-ui,sans-serif;padding:8px 13px;",
      "border-radius:999px;border:1px solid #cdbfa6;background:#fff;color:#3d3529;cursor:pointer}",
      "#ni-wall .ni-wall-tab.is-on{background:#7c2d17;border-color:#7c2d17;color:#fff}",
      "#ni-wall .ni-wall-pane{display:none}",
      "#ni-wall .ni-wall-pane.is-on{display:block}",
      "#ni-wall .ni-wall-list{max-height:42vh;overflow:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px}",
      "#ni-wall .ni-wall-item{background:#fff;border:1px solid #e6ddcb;border-radius:10px;padding:9px 11px;",
      "font-size:12.5px;line-height:1.6;cursor:pointer}",
      "#ni-wall .ni-wall-item:hover{border-color:#cdbfa6}",
      "#ni-wall .ni-wall-meta{display:flex;justify-content:space-between;gap:10px;color:#8d8071;font-size:11.5px;margin-bottom:3px}",
      "#ni-wall .ni-wall-body{color:#3d3529;white-space:pre-wrap;word-break:break-word}",
      "#ni-wall .ni-wall-replies{margin-top:8px;padding-top:7px;border-top:1px solid #f0e8d8}",
      "#ni-wall .ni-wall-reply{border-left:3px solid #e6d3b8;padding:2px 0 2px 8px;margin-top:6px;color:#544632;font-size:12px}",
      "#ni-wall .ni-wall-own{color:#b5452f;font-weight:600}",
      "#ni-wall .ni-wall-note{color:#8a7c66;font-size:12px;margin-bottom:8px}",
      "#ni-wall .ni-wall-pub{width:100%;margin-top:12px;border-radius:999px;border:1px solid #7c2d17;",
      "background:#7c2d17;color:#fff;font:600 13px/1 system-ui,sans-serif;padding:12px 16px;cursor:pointer}",
      "#ni-wall .ni-wall-more{display:inline-block;margin-top:8px;font-size:12px;color:#7c2d17;text-decoration:none}",
      "#ni-wall .ni-wall-empty{color:#8d8071;font-size:12.5px;padding:10px 0}",
      "#ni-note #ni-note-copy{background:#fff;border-color:#cdbfa6;color:#3d3529}",
      "#ni-note .ni-note-row{margin-top:8px}",
      "#ni-note textarea:focus,#ni-note input:focus{border-color:#cdbfa6;outline:none;",
      "box-shadow:0 0 0 3px rgba(124,45,23,.07)}"
    ].join("");
    document.head.appendChild(st);
  }

  /* ---------- 数据 ---------- */
  function readCache() {
    try {
      var o = JSON.parse(localStorage.getItem(LS) || "null");
      if (o && o.list && Date.now() - o.t < TTL) return o.list;
    } catch (e) {}
    return null;
  }
  function writeCache(list) {
    try { localStorage.setItem(LS, JSON.stringify({ t: Date.now(), list: list.slice(0, 30) })); } catch (e) {}
  }

  function getJSON(url) {
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }

  function normIssue(i) {
    return {
      n: i.number,
      t: (i.title || "").slice(TAG.length).replace(/^\s+/, "") || "留言",
      b: i.body || "",
      u: i.user ? i.user.login : "",
      a: i.user ? i.user.avatar_url : "",
      at: i.created_at,
      c: i.comments || 0,
      st: i.state,
      replies: null
    };
  }

  /* 优先读仓库里的静态快照（GitHub Actions 定时同步，同域、可缓存、不受匿名 API 限流）；
     快照缺失时才回退实时 API。 */
  function fetchSnapshot() {
    return fetch("data/wall.json", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("no snapshot");
      return r.json();
    }).then(function (j) {
      if (!j || !Array.isArray(j.items)) throw new Error("bad snapshot");
      var out = j.items.map(function (m) {
        return {
          n: m.n,
          t: m.t || "留言",
          b: m.b || "",
          u: m.u || "",
          a: "",
          at: m.at || "",
          c: m.c || 0,
          st: m.st || "open",
          replies: Array.isArray(m.replies) ? m.replies : []
        };
      });
      out.sort(function (x, y) { return (y.at || "").localeCompare(x.at || ""); });
      writeCache(out);
      return out;
    });
  }

  function fetchLive() {
    return getJSON(API + "/issues?state=all&per_page=40&sort=created&direction=desc").then(function (arr) {
      var out = [];
      (arr || []).forEach(function (i) {
        if (!i || i.pull_request) return;
        if (!i.title || i.title.indexOf(TAG) !== 0) return;
        out.push(normIssue(i));
      });
      out.sort(function (x, y) { return (y.at || "").localeCompare(x.at || ""); });
      writeCache(out);
      return out;
    });
  }

  function fetchList() {
    return fetchSnapshot().catch(fetchLive);
  }

  var DATA = null;

  /* ---------- 渲染 ---------- */
  function itemHTML(m) {
    var st = m.st === "closed" ? ' <span class="ni-wall-own">✓</span>' : "";
    return '<div class="ni-wall-item" data-n="' + m.n + '">' +
      '<div class="ni-wall-meta"><span>' + esc(cut(m.u || "匿名", 24)) + st + "</span><span>" + esc(ago(m.at)) +
      (m.c ? " · " + m.c + " " + esc(tt().reply) : "") + "</span></div>" +
      '<div class="ni-wall-body">' + esc(cut(m.b, 220)) + "</div>" +
      '<div class="ni-wall-replies" data-slot="' + m.n + '"></div></div>';
  }

  function renderList(box, list) {
    if (!list.length) {
      box.innerHTML = '<div class="ni-wall-empty">' + esc(tt().empty) + "</div>" +
        '<a class="ni-wall-more" target="_blank" rel="noopener" href="https://github.com/' + OWNER + "/" + REPO + '/issues">' + esc(tt().goRepo) + "</a>";
      return;
    }
    box.innerHTML = list.map(itemHTML).join("") +
      '<a class="ni-wall-more" target="_blank" rel="noopener" href="https://github.com/' + OWNER + "/" + REPO + '/issues">' + esc(tt().goRepo) + "</a>";
    box.querySelectorAll(".ni-wall-item").forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (e.target.closest(".ni-wall-replies")) return;
        var n = el.getAttribute("data-n");
        var slot = el.querySelector('[data-slot="' + n + '"]');
        if (!slot) return;
        if (slot.getAttribute("data-open") === "1") {
          slot.innerHTML = "";
          slot.setAttribute("data-open", "0");
          return;
        }
        slot.setAttribute("data-open", "1");
        var cur = null;
        (DATA || []).forEach(function (x) { if (String(x.n) === String(n)) cur = x; });
        if (cur && Array.isArray(cur.replies)) {
          if (!cur.replies.length) {
            slot.innerHTML = '<div class="ni-wall-empty">' + esc(tt().noReply) + "</div>";
            return;
          }
          slot.innerHTML = cur.replies.map(function (c) {
            var own = !!c.own;
            return '<div class="ni-wall-reply"><div class="ni-wall-meta"><span' + (own ? ' class="ni-wall-own"' : "") + ">" +
              esc(c.u || "") + (own ? " · " + esc(tt().author) : "") + "</span><span>" +
              esc(ago(c.at)) + "</span></div>" + esc(c.b || "") + "</div>";
          }).join("");
          return;
        }
        slot.innerHTML = '<div class="ni-wall-empty">' + esc(tt().loading) + "</div>";
        getJSON(API + "/issues/" + n + "/comments?per_page=20").then(function (cs) {
          if (!cs || !cs.length) { slot.innerHTML = '<div class="ni-wall-empty">' + esc(tt().noReply) + "</div>"; return; }
          slot.innerHTML = cs.map(function (c) {
            var own = (c.author_association === "OWNER" || c.author_association === "MEMBER");
            return '<div class="ni-wall-reply"><div class="ni-wall-meta"><span' + (own ? ' class="ni-wall-own"' : "") + ">" +
              esc(c.user ? c.user.login : "") + (own ? " · " + esc(tt().author) : "") + "</span><span>" +
              esc(ago(c.created_at)) + "</span></div>" + esc(c.body || "") + "</div>";
          }).join("");
        }).catch(function () {
          slot.innerHTML = '<div class="ni-wall-empty">' + esc(tt().err) + "</div>";
        });
      });
    });
  }

  /* ---------- 发布 ---------- */
  function publish() {
    var ta = document.getElementById("ni-note-text");
    var who = document.getElementById("ni-note-who");
    var hint = document.getElementById("ni-note-hint");
    var body = (ta ? ta.value : "").trim();
    if (body.length < 4) {
      if (hint) hint.textContent = tt().tooShort;
      return;
    }
    var y = "";
    try { y = window.atlasApp ? String(window.atlasApp.year || "") : ""; } catch (e) {}
    var sig = (who && who.value.trim()) || "匿名";
    var title = TAG + " " + sig + (y ? " · " + y + " 年" : "");
    var payload = [
      body,
      "",
      "---",
      "页面 / page: " + location.href,
      "年份 / year: " + (y || "—"),
      "语言 / lang: " + loc()
    ].join("\n");
    var url = "https://github.com/" + OWNER + "/" + REPO + "/issues/new?title=" +
      encodeURIComponent(title) + "&body=" + encodeURIComponent(payload);
    var opened = false;
    try {
      var a = document.createElement("a");
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { try { a.parentNode.removeChild(a); } catch (e) {} }, 400);
      opened = true;
    } catch (e) {
      try { window.open(url, "_blank", "noopener"); opened = true; } catch (e2) {}
    }
    if (hint) {
      if (opened) {
        hint.textContent = tt().openGithub;
      } else {
        hint.innerHTML = esc(tt().openGithub) + ' <a href="' + esc(url) + '" target="_blank" rel="noopener">GitHub ↗</a>';
      }
    }
  }

  /* ---------- 增强弹层 ---------- */
  function enhance() {
    var card = document.querySelector("#ni-note .ni-note-card");
    if (!card || document.getElementById("ni-wall")) return;
    var d = document.getElementById("ni-note-d");
    var who = document.getElementById("ni-note-who");
    var text = document.getElementById("ni-note-text");
    var row = document.querySelector("#ni-note .ni-note-row");
    if (!d || !text) return;
    css();

    var wrap = document.createElement("div");
    wrap.id = "ni-wall";

    var tabs = document.createElement("div");
    tabs.className = "ni-wall-tabs";
    tabs.innerHTML = '<button type="button" class="ni-wall-tab is-on" data-pane="wall"></button>' +
      '<button type="button" class="ni-wall-tab" data-pane="write"></button>';
    tabs.querySelectorAll(".ni-wall-tab")[0].textContent = tt().tabWall;
    tabs.querySelectorAll(".ni-wall-tab")[1].textContent = tt().tabWrite;

    var paneWall = document.createElement("div");
    paneWall.className = "ni-wall-pane is-on";
    paneWall.setAttribute("data-pane", "wall");
    paneWall.innerHTML = '<div class="ni-wall-note">' + esc(tt().hintWall) + "</div>" +
      '<div class="ni-wall-list" id="ni-wall-list"><div class="ni-wall-empty">' + esc(tt().loading) + "</div></div>";

    var paneWrite = document.createElement("div");
    paneWrite.className = "ni-wall-pane";
    paneWrite.setAttribute("data-pane", "write");

    var pub = document.createElement("button");
    pub.type = "button";
    pub.className = "ni-wall-pub";
    pub.textContent = tt().pub;
    pub.addEventListener("click", publish);

    wrap.appendChild(tabs);
    wrap.appendChild(paneWall);
    wrap.appendChild(paneWrite);
    d.parentNode.insertBefore(wrap, d.nextSibling);

    /* 原表单整体挪进「写一条」页签：默认停在墙，原「复制 / 邮件」通道保留在表单里 */
    if (who) paneWrite.appendChild(who);
    paneWrite.appendChild(text);
    paneWrite.appendChild(pub);
    if (row) paneWrite.appendChild(row);

    tabs.addEventListener("click", function (e) {
      var b = e.target.closest(".ni-wall-tab");
      if (!b) return;
      var k = b.getAttribute("data-pane");
      tabs.querySelectorAll(".ni-wall-tab").forEach(function (x) {
        x.classList.toggle("is-on", x === b);
      });
      wrap.querySelectorAll(".ni-wall-pane").forEach(function (p) {
        p.classList.toggle("is-on", p.getAttribute("data-pane") === k);
      });
      if (k === "write") {
        try { text.focus(); } catch (e2) {}
      } else if (wrap.getAttribute("data-loaded") !== "1") {
        loadList();
      }
    });

    try { text.blur(); } catch (e3) {}
    loadList();
  }

  function loadList() {
    var box = document.getElementById("ni-wall-list");
    var wrap = document.getElementById("ni-wall");
    if (!box) return;
    var cached = readCache();
    if (cached && cached.length) {
      renderList(box, cached);
      if (wrap) wrap.setAttribute("data-loaded", "1");
    }
    fetchList().then(function (list) {
      DATA = list;
      if (wrap) wrap.setAttribute("data-loaded", "1");
      var host = document.getElementById("ni-wall-list");
      if (host && host.isConnected) renderList(host, list);
    }).catch(function () {
      var host = document.getElementById("ni-wall-list");
      if (host && !host.querySelector(".ni-wall-item")) {
        host.innerHTML = '<div class="ni-wall-empty">' + esc(tt().err) + "</div>" +
          '<a class="ni-wall-more" target="_blank" rel="noopener" href="https://github.com/' + OWNER + "/" + REPO + '/issues">' + esc(tt().goRepo) + "</a>";
      }
    });
  }

  /* 切语言时把墙自己的文案换掉（弹层其余文案由 nihon_more.js 负责） */
  var LANG = "";
  function retranslate() {
    var w = document.getElementById("ni-wall");
    if (!w) return;
    var tabs = w.querySelectorAll(".ni-wall-tab");
    if (tabs[0]) tabs[0].textContent = tt().tabWall;
    if (tabs[1]) tabs[1].textContent = tt().tabWrite;
    var pub = w.querySelector(".ni-wall-pub");
    if (pub) pub.textContent = tt().pub;
    var note = w.querySelector(".ni-wall-note");
    if (note) note.textContent = tt().hintWall;
    var more = w.querySelector(".ni-wall-more");
    if (more) more.textContent = tt().goRepo;
    var list = document.getElementById("ni-wall-list");
    if (list && DATA) renderList(list, DATA);
  }

  /* 弹层由 nihon_more.js 懒建：先等它出现，再只盯它的 class 变化（不监听整页） */
  function observeBox(box) {
    var upd = function () {
      if (!box.classList.contains("is-hidden")) enhance();
      var l = loc();
      if (l !== LANG) {
        LANG = l;
        if (document.getElementById("ni-wall")) retranslate();
      }
    };
    upd();
    try {
      new MutationObserver(upd).observe(box, { attributes: true, attributeFilter: ["class"] });
    } catch (e) {}
    /* 切语言动的是 <html data-locale>，弹层自身 class 不变，得单独盯 */
    try {
      var lastL = loc();
      new MutationObserver(function () {
        var l = loc();
        if (l !== lastL) {
          lastL = l;
          LANG = l;
          if (document.getElementById("ni-wall")) retranslate();
        }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-locale", "lang"] });
    } catch (e2) {}
  }

  function watch() {
    var box = document.getElementById("ni-note");
    if (box) { observeBox(box); return; }
    var mo = new MutationObserver(function () {
      var b = document.getElementById("ni-note");
      if (b) { mo.disconnect(); observeBox(b); }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 60000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", watch, { once: true });
  } else {
    watch();
  }
})();
