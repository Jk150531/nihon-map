/* 断代大事 / 人物年表 分流
   nihon_bio.js 把 259 位人物的生平事件并进了每个断代 DYNASTY_DATA[k].milestones，
   导致「主な出來事」里混进个人事迹与断代外的讣闻（如明治面板里的 1933 宮沢賢治「卒，年三十七」、
   1934 東郷平八郎「卒，年八十六」）。
   本模块在 app 首次渲染前把数据拆开：
     1) 年份落在断代区间之外的条目一律剔除（1863/1864/1867 归江户，1920 以后的归大正昭和）；
     2) 带 personZh 的条目移入 d.bioMilestones，另行在侧栏底部渲染「人物 · 略伝」；
     3) 同人同年重复条目合并；与同年国事重复的人物条目丢弃。
   渲染两条路径（断代 milestones 与 polity events）都只读 d.milestones，故此改动一次覆盖两处。 */
(function () {
  "use strict";
  if (window.__NIHON_MS_SPLIT__) return;
  window.__NIHON_MS_SPLIT__ = true;

  var MAX_BIO = 22;
  var HEAD = { zh: "人物 · 略传", tw: "人物 · 略傳", ja: "人物 · 略伝", en: "Notable figures" };

  function locale() {
    return document.documentElement.getAttribute("data-locale") ||
           (document.documentElement.lang || "").slice(0, 2) || "ja";
  }

  function dynList() {
    var D = window.DYNASTY_DATA;
    if (!D) return [];
    return Array.isArray(D) ? D : Object.keys(D).map(function (k) { return D[k]; });
  }

  /* 去掉正文里已经出现的人名，避免「宮沢賢治 · 宮沢賢治 卒」 */
  function stripName(headline, name) {
    if (!headline || !name) return headline || "";
    var h = headline;
    if (h.indexOf(name) === 0) h = h.slice(name.length).replace(/^[，,、：:\s]+/, "");
    return h;
  }

  function isObituary(m) {
    return /^(卒|歿|殁|崩|没|病卒|病歿|病殁)/.test((m.headline || "").trim());
  }

  function split() {
    var out = { dropped: 0, bio: 0, moved: 0 };
    var dyns = dynList().filter(function (d) { return d && Array.isArray(d.milestones); });

    /* 第一遍：按年份把人年表条目送回真正属于它的断代（1863 归江户，1933 无断代可归就丢） */
    var buckets = dyns.map(function () { return { keep: [], bio: [] }; });
    dyns.forEach(function (d, i) {
      var from = Number(d.fromYear), to = Number(d.toYear);
      d.milestones.forEach(function (m) {
        var y = Number(m.year);
        var tgt = i;
        if (isFinite(y)) {
          var cand = [];
          for (var k = 0; k < dyns.length; k++) {
            var f = Number(dyns[k].fromYear), t = Number(dyns[k].toYear);
            if (isFinite(f) && isFinite(t) && y >= f && y <= t) cand.push(k);
          }
          var hit = -1;
          if (cand.length) {
            /* 断代端点是共享年（江户 1868 = 明治 1868），归后一个断代 */
            for (var c2 = 0; c2 < cand.length; c2++) {
              if (y === Number(dyns[cand[c2]].fromYear)) hit = cand[c2];
            }
            if (hit < 0) hit = cand[0];
          }
          if (hit >= 0) tgt = hit;
          else if (isFinite(from) && isFinite(to) && y >= from && y <= to) tgt = i;
          else {
            /* 朝代接缝处留 1–3 年空档（如 1333–1336），就近归入相邻断代 */
            var best = -1, bestD = 99;
            for (var q = 0; q < dyns.length; q++) {
              var qf = Number(dyns[q].fromYear), qt = Number(dyns[q].toYear);
              if (!isFinite(qf) || !isFinite(qt)) continue;
              var dist = y < qf ? qf - y : (y > qt ? y - qt : 0);
              if (dist < bestD) { bestD = dist; best = q; }
            }
            if (best >= 0 && bestD <= 3) tgt = best;
            else { out.dropped++; return; }
          }
          if (tgt !== i) out.moved++;
        }
        if (m.personZh || m.personEn) buckets[tgt].bio.push(m);
        else buckets[tgt].keep.push(m);
      });
    });

    /* 第二遍：每代去重、剔除与同年国事重复的人物条目 */
    dyns.forEach(function (d, i) {
      var keep = buckets[i].keep, bio = buckets[i].bio, seen = {};
      var stateTxt = keep.map(function (m) { return { y: Number(m.year), t: (m.headline || "") + (m.note || "") }; });

      bio = bio.filter(function (m) {
        var y = Number(m.year), name = m.personZh || m.personEn || "";
        var key = String(y) + "|" + name;
        var sig = (m.headline || "").slice(0, 8);
        if (seen[key] || seen[key + sig]) { out.dropped++; return false; }
        seen[key] = 1;
        for (var k = 0; k < stateTxt.length; k++) {
          if (stateTxt[k].y === y && name && stateTxt[k].t.indexOf(name) >= 0) { out.dropped++; return false; }
        }
        return true;
      });

      keep.sort(function (a, b) { return Number(a.year) - Number(b.year); });
      bio.sort(function (a, b) { return Number(a.year) - Number(b.year); });
      d.milestones = keep;
      d.bioMilestones = bio;
      out.bio += bio.length;
    });
    return out;
  }

  function injectCss() {
    if (document.getElementById("bio-section-css")) return;
    var st = document.createElement("style");
    st.id = "bio-section-css";
    st.textContent = [
      "#bio-section ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}",
      "#bio-section li{display:grid;grid-template-columns:74px 1fr;gap:10px;align-items:baseline;",
      "padding:7px 10px;border-radius:8px;background:rgba(255,255,255,.55);",
      "border:1px solid rgba(60,50,40,.10);font-size:12.5px;line-height:1.55;color:#3a3630;cursor:pointer;",
      "transition:background .16s ease}",
      "#bio-section li:hover{background:rgba(255,255,255,.86)}",
      "#bio-section li .ev-yr{color:#a8442c;font-size:12px;font-variant-numeric:tabular-nums;letter-spacing:.02em}",
      "#bio-section li .bio-name{font-weight:600}",
      "#bio-section li .bio-name::after{content:' · ';font-weight:400;color:#8a8178}",
      "#bio-section .bio-more{padding:8px 10px;font-size:11.5px;color:#8a8178;letter-spacing:.06em}",
      "@media(max-width:720px){#bio-section li{grid-template-columns:66px 1fr;font-size:12px}}"
    ].join("");
    (document.head || document.documentElement).appendChild(st);
  }

  function yearTxt(app, y) {
    try { if (app && typeof app.formatYear === "function") return app.formatYear(y); } catch (e) {}
    return y + "年";
  }

  function render() {
    var app = window.atlasApp;
    var pane = document.getElementById("chronicle-pane");
    if (!app || !pane) return;
    var anchor = pane.querySelector(".milestone-section");
    if (!anchor) return;

    var old = document.getElementById("bio-section");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    /* 单势力视图里侧栏换成该势力事件流，人物表不再并列 */
    if (app.activePolity) return;

    var list = dynList();
    var d = list[app.dynastyIdx];
    if (!d || !Array.isArray(d.bioMilestones) || !d.bioMilestones.length) return;

    var loc = locale();
    var headTxt = HEAD[loc] || HEAD.ja;

    var sec = document.createElement("div");
    sec.className = "milestone-section";
    sec.id = "bio-section";

    var h3 = document.createElement("h3");
    h3.id = "txt-bio-heading";
    h3.textContent = headTxt;
    sec.appendChild(h3);

    var ul = document.createElement("ul");
    ul.id = "bio-list";

    d.bioMilestones.slice(0, MAX_BIO).forEach(function (m) {
      var y = Number(m.year);
      var li = document.createElement("li");
      li.setAttribute("role", "button");
      li.tabIndex = 0;

      var yr = document.createElement("span");
      yr.className = "ev-yr";
      yr.textContent = yearTxt(app, y);

      var body = document.createElement("span");
      var nm = document.createElement("span");
      nm.className = "bio-name";
      nm.textContent = loc === "en" ? (m.personEn || m.personZh || "") : (m.personZh || m.personEn || "");
      var ev = document.createElement("span");
      ev.textContent = stripName(m.headline || m.note || "", loc === "en" ? (m.personEn || "") : (m.personZh || ""));
      body.appendChild(nm);
      body.appendChild(ev);

      li.appendChild(yr);
      li.appendChild(body);

      var go = function () {
        try { app.stopAutoplay && app.stopAutoplay(); } catch (e) {}
        try { app.jumpToYear(y); } catch (e) {}
        var c = Array.isArray(m.siteCoords) ? m.siteCoords[0] : null;
        if (c && c.length === 2 && typeof app._panToward === "function") {
          try { app._panToward(c[0], c[1]); } catch (e) {}
        }
      };
      li.addEventListener("click", go);
      li.addEventListener("keydown", function (ev2) {
        if (ev2.key === "Enter" || ev2.key === " ") { ev2.preventDefault(); go(); }
      });
      li.title = (m.personZh || "") + (m.note ? "｜" + m.note : "");
      ul.appendChild(li);
    });

    if (d.bioMilestones.length > MAX_BIO) {
      var more = document.createElement("div");
      more.className = "bio-more";
      var rest = d.bioMilestones.length - MAX_BIO;
      var lc = locale();
      more.textContent = lc === "en" ? "+ " + rest + " more figures"
                     : lc === "ja" ? "他に " + rest + " 名"
                     : lc === "zh" ? "另 " + rest + " 人未列"
                     : "另 " + rest + " 人未列";
      sec.appendChild(ul);
      sec.appendChild(more);
    } else {
      sec.appendChild(ul);
    }

    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
  }

  injectCss();
  var stats = { dropped: 0, bio: 0 };
  try { stats = split(); } catch (e) {}
  window.__NIHON_MS_SPLIT_STATS__ = stats;

  var lastSig = null;
  function sigOf(app) {
    if (!app) return "-";
    return app.dynastyIdx + "|" + (app.activePolity ? (app.activePolity.key || "p") : "-");
  }
  function tick() {
    var app = window.atlasApp;
    if (!app) return;
    var sig = sigOf(app);
    if (sig === lastSig) return;
    lastSig = sig;
    render();
  }
  var tries = 0;
  var iv = setInterval(function () {
    if (window.atlasApp) {
      clearInterval(iv);
      lastSig = sigOf(window.atlasApp);
      render();
      setInterval(tick, 500);
    } else if (++tries > 120) clearInterval(iv);
  }, 250);
})();

