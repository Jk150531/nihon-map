/* 日本站 · 史事「史 · 原文」对读（v140 / cp1 → cp2：6 条 → cp3：7 条，补回 1185 壇ノ浦）
   参考站气球里每件史事都带一枚印章「史 · 原文 ›」，点开是原文与白话对读（#src-sheet）。
   本站主包 #milestone-balloon 里那条按钮的条件是 milestone.pairs 非空，而日本站史事一条 pairs
   都没有，按钮从未出现。这里补三件事：
     ① 给 6 条有可靠古籍原文的名战挂 pairs（v193 起补 672 壬申 / 1575 長篠 / 1600 関原）：原文照录，白话与出处注随界面语言 ja / zh 切换
     ② 日语气球里补那枚印章（主包按包内 locale!=="en" 判断，日语界面恰好被挡掉）
     ③ 日语面板里主包硬写的「白 话」换成「現代語訳」
   ※ 1185 坛之浦一度没做：kamakura 帧有「壇ノ浦の戦い」与「守護・地頭の設置」同年两条，
     而列表/气球的标题与地点按「帧:年份」取表，两条都被渲染成「地頭・守護の設置／鎌倉」，
     挂上去会张冠李戴。该缺陷已由 js/nihon_sameyear_fix.js（v196）修掉——同年多条改用
     各自的 headline / headlineEn / site，cp3 起把 1185 补回，改为《平家物語》巻十一「先帝身投」。
   一次数组遍历 + 一个 getter，无新增网络请求。 */
(function () {
  "use strict";
  if (window.__NI_CLAUSE_PAIRS__) return;

  /* 原文对读数据：year + 标题片段两把锁，避免标题随语言变化时失配 */
  var SRC = [
    {
      year: 1333,
      re: /镰仓|鎌倉/,
      src: "太平記 巻十「鎌倉中合戦の事」",
      note: "西源院本、原文照录，现代字转写",
      noteJa: "西源院本、原文のまま現代字に置き換え",
      zi: "義貞、馬より下り、甲を脱いで、海上の方を伏し拝み、龍神に向かつて祈誓し給ひけるは……自ら佩き給へる金作りの太刀を解いて、海底に沈められける。実に龍神八部も納受し給ひけるにや、その日の月の入り方に、稲村崎、二十余町干揚がり、平沙まさに渺々たり。",
      ja: "新田義貞は馬を下りて兜を脱ぎ、海上の龍神に祈誓して、佩いていた金作りの太刀を海底へ沈めた。するとその夜、干るはずのない稲村ヶ崎の海が二十余町も干上がり、平らな砂原が現れた——幕府方の数千の兵船は引き潮に流され、鎌倉はここから崩れる。",
      zh: "新田义贞下马脱盔，向海上龙神祈誓，解下腰间金作太刀投入海底。当夜，本不该退潮的稻村崎海面竟干出二十余町沙滩，幕府数千兵船随退潮漂远——镰仓由此被攻破。"
    },
    {
      year: 1560,
      re: /桶狭|桶狹|桶狭間/,
      src: "信長公記 首巻「桶狭間」",
      note: "原文照录，现代字转写",
      noteJa: "原文のまま、現代字に置き換え",
      zi: "初めは三百騎計り真丸になつて義元を囲み退きけるが、二、三度、四、五度、帰し合ひ、次第次第に無人になつて、後には五十騎計りになりたるなり。……服部小平太、義元にかゝりあひ、膝の口きられ倒れ伏す。毛利新介、義元を伐ち臥せ、頸をとる。",
      ja: "義元を囲む手勢は初め三百騎ほど。織田勢の攻め返しに次第に減って最後は五十騎ほどになった。服部小平太が組みかかって膝を斬られ倒れ、毛利新介が義元を組み伏せて首を取った——桶狭間の結末を、太田牛一はこの短い運筆で書く。",
      zh: "义元身边护卫初有三百骑，几度交锋后只剩五十骑。服部小平太上前被砍伤膝部倒地，毛利新介将义元扑倒斩首——桶狭间之战的结局，太田牛一写得极简。"
    },
    {
      year: 1582,
      re: /本能寺/,
      src: "信長公記 巻十五「本能寺の変」",
      note: "节引，现代字转写",
      noteJa: "抄録（一部省略）、現代字に置き換え",
      zi: "「是非に及ばず」と仰せられ、……御姿を御見せあるまじきと、おぼしめされ候か、殿中奥深く入り給ひ、内よりも御納戸の口を引き立て、無情に御腹めされ。",
      ja: "謀反人が明智と知った信長の一言は「是非に及ばず」。弓を取り、弦が切れれば槍に替えて防戦し、やがて殿中奥深くへ入って内側から納戸の戸を閉ざし、自刃した。太田牛一は女房衆の証言をもとに書き留めている。",
      zh: "得知谋反者是明智，信长只说了「无可奈何」。取弓放箭、弦断换枪力战，最后退入殿内、从内侧拉上纳户门自尽——太田牛一据女房众的证言写下这段。"
    },
    {
      year: 672,
      re: /壬申/,
      src: "日本書紀 巻廿八 天武天皇紀（即位前紀）",
      note: "漢文原文照录，节引",
      noteJa: "漢文原文のまま、抄録",
      zi: "今聞、近江朝庭之臣等、爲朕謀害。是以、汝等三人、急往美濃國・告安八磨郡湯沐令多臣品治・宣示機要而先發當郡兵、仍經國司等・差發諸軍・急塞不破道。朕今發路。……大友皇子、走無所入、乃還隱山前、以自縊焉。時左右大臣及群臣皆散亡、唯物部連麻呂、且一二舍人從之。",
      ja: "近江朝廷の臣らが自分を害そうとしていると知った大海人皇子は、三人の使者を美濃へやり、安八磨郡の湯沐令・多臣品治に急を告げて郡兵を先発させ、国司を通じて諸軍を動員し、不破道を塞がせた。東国の兵を握ったことがこの乱の帰趨を決める。敗れた大友皇子は逃げ場を失って山前で自縊し、左右の大臣も群臣も散り、物部連麻呂と一二の舎人だけが従った。",
      zh: "大海人皇子得知近江朝廷之臣要加害于己，遣三人急赴美浓，告安八磨郡汤沐令多臣品治先发郡兵，再经国司征发诸军、急塞不破道。东国兵源落入其手，此乱的胜负即定于此。大友皇子败后无处可走，退至山前自缢，左右大臣与群臣尽散，唯物部连麻吕与一二舍人相从。"
    },
    {
      year: 1575,
      re: /长篠|長篠/,
      src: "信長公記 巻八「三州長篠御合戦の事」",
      note: "现代字转写，节引",
      noteJa: "現代字に置き換え、抄録",
      zi: "鉄砲千挺ばかり、佐々蔵介・前田又左衛門・野々村三十郎・福富平左衛門・塙九郎左衛門、御奉行として、近々と足軽懸けられ御覧じ候。……一番、山県三郎兵衛、推し太鼓を打ちて懸かり来り候。鉄砲を以て散々に撃ち立てられ、引き退く。",
      ja: "設楽原で信長は鉄砲千挺ばかりを佐々成政・前田利家ら五人の奉行に預け、柵の内から足軽に撃たせた。一番手の山県昌景が太鼓を打って突っ込むと、鉄砲で散々に撃ち立てられて退き、以後も入れ替わり攻めかかるたびに撃ち倒された。太田牛一は、この日を武田の宿将が次々に討たれた日として書いている。",
      zh: "设乐原上，信长把约千挺铁炮交佐佐成政、前田利家等五名奉行，令足轻在马防栅内射击。头一阵山県昌景擂鼓冲来，被铁炮打得大乱退下；此后武田队几度换阵再冲，皆被击退。太田牛一把这一天写成武田宿将接连阵亡之日。"
    },
    {
      year: 1600,
      re: /关原|關原|関ヶ原|関原/,
      src: "徳川実紀（東照宮御実紀）巻四 慶長五年「関原対陣」",
      note: "原文照录，节引",
      noteJa: "原文のまま、抄録",
      zi: "明れば九月十五日。敵味方廿万に近き大軍、関原青野が原に陣取て、旗の手東西にひるがへり、汗馬南北にはせちがひ、かけつかへしつほこさきよりほのほを出してたゝかひしが。……上方の勢は軍将の指揮も思ひ思ひにてはかゞかしからず。……其上思ひもよらず兼て味方に内通せし金吾秀秋をはじめ裏切の輩さへ若干いできにければ。",
      ja: "九月十五日、関ヶ原に陣取った敵味方二十万近い大軍。西軍は軍将ごとに指揮がばらばらで統率が立たず、そこへかねて内通していた小早川秀秋（金吾）が裏切ったことで総崩れになる——幕府の公式戦史は、勝敗を統率と裏切りの数で説明している。",
      zh: "九月十五日，关原一带敌我近二十万大军列阵。西军各部各按己意指挥、号令不一；加以素已内通的小早川秀秋（金吾）临阵倒戈，西军于是全线崩溃——幕府官方战史把胜负归在统率与倒戈这两件事上。"
    },
    {
      year: 1185,
      re: /坛之浦|壇之浦|壇ノ浦/,
      src: "平家物語 巻十一「先帝身投」（覚一本）",
      note: "原文照录，节引，现代字转写",
      noteJa: "原文のまま抄録、現代字に置き換え",
      zi: "二位殿は日比より思ひ設け給へる事なれば、鈍色の二衣うち被き、練袴の稜高く取り、神璽を脇に挟み、宝剣を腰に差いて、主上を抱き参らせて、……とて静々と舷へぞ歩み出でられける。……二位殿やがて抱き参らせて、「波の底にも都の候ふぞ」と慰め参らせて、千尋の底にぞ沈み給ふ。",
      ja: "二位の尼は日頃から覚悟していた通り、鈍色の二衣をかぶり、神璽を脇に、宝剣を腰に、八歳の安徳天皇を抱いて舷へ歩み出た。幼帝が「尼ぜ、どこへ連れて行くのか」と問うのに「波の底にも都の候ふぞ」と慰め、そのまま一門もろとも千尋の底へ沈む——壇ノ浦で平家は終わり、源平の争乱もここで終わる。",
      zh: "二位尼平素已存死志：着钝色二衣、挟神玺、佩宝剑，抱八岁的安德天皇走到船舷。幼帝问「尼姑要带我到哪里去」，她只答「波底亦有都」，便一同一门沉入千寻海底——坛之浦一役平家覆灭，源平之争到此为止。"
    },
  ];

  /* 站点用 <html data-locale> 表示界面语言；atlasApp.locale 在日语界面下可能是包内部的
     'en'/'ja' 残留值，不能当界面语言用，故以 data-locale 为准 */
  function locNow() {
    var d = document.documentElement.getAttribute("data-locale");
    if (d) return String(d);
    try {
      var a = window.atlasApp;
      if (a && a.locale) return String(a.locale);
    } catch (e) {}
    return "ja";
  }

  function pairGetter(t) {
    return function () {
      var zh = /^zh/.test(locNow());
      return [{ zi: t.zi, bai: zh ? t.zh : t.ja }];
    };
  }

  function byKey(list, k) {
    for (var i = 0; i < list.length; i++) if (list[i].key === k) return list[i];
    return null;
  }

  function attach(m, t) {
    if (!m || m.__niCp) return 0;
    m.__niCp = 1;
    try {
      Object.defineProperty(m, "pairs", {
        configurable: true, enumerable: true, get: pairGetter(t)
      });
    } catch (e) {
      m.pairs = [{ zi: t.zi, bai: t.zh }];
    }
    if (!m.src) m.src = t.src;
    /* 出处注随界面语言走：中文界面给中文注，日语界面给日语注 */
    try {
      if (!m.srcNote) Object.defineProperty(m, "srcNote", {
        configurable: true, enumerable: true,
        get: function () { return /^zh/.test(locNow()) ? t.note : (t.noteJa || t.note); }
      });
    } catch (e) {
      if (!m.srcNote) m.srcNote = t.note;
    }
    m.hasPairs = true;
    return 1;
  }

  function merge() {
    var D = window.DYNASTY_DATA || (window.atlasApp && window.atlasApp.dynasties);
    if (!D) return false;
    var list = Array.isArray(D) ? D : Object.keys(D).map(function (k) { return D[k]; });
    if (!list.length) return false;

    var added = 0, hooked = 0;

    /* ① 挂 pairs */
    list.forEach(function (d) {
      (d.milestones || []).forEach(function (m) {
        for (var i = 0; i < SRC.length; i++) {
          var t = SRC[i];
          if (m.year !== t.year) continue;
          if (!t.re.test(String(m.headline || ""))) continue;
          hooked += attach(m, t);
          break;
        }
      });
    });

    /* cp4：把 SRC 一并导出，供 js/nihon_en_source.js 取原文正字（英文界面「史 · 原文」） */
    window.__NI_CLAUSE_PAIRS__ = { added: added, hooked: hooked, src: SRC };
    return added + hooked > 0;
  }

  /* ---------- ② 日语界面兜底按钮 ----------
     主包渲染那枚印章的条件是 locale!=="en"，而本站日语界面下包内部 locale 仍是 'en'，
     于是日语气球里永远没有「史 · 原文」。这里在气球出现后按 data-locale 判断，
     只在日语/中文界面、且当前史事有 pairs 时补一枚同款按钮（主包已渲染过就不动）。 */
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

  function ensureBtn() {
    var bl = document.getElementById("milestone-balloon");
    if (!bl || bl.classList.contains("is-hidden")) return;
    if (bl.querySelector(".ep-src-btn")) return;           /* 主包已渲染 */
    var loc = document.documentElement.getAttribute("data-locale");
    if (loc !== "ja" && loc !== "zh") return;
    if (typeof window.jsOpenSourceSheet !== "function") return;
    var m = currentMilestone(bl);
    if (!m || !m.pairs || !m.pairs.length) return;

    var b = document.createElement("button");
    b.type = "button";
    b.className = "ep-relic-seal ep-src-btn";
    b.title = "查看此事的史书原文与白话对读";
    b.innerHTML = '<span class="seal-stamp">史</span><span>原文 ›</span>';
    b.addEventListener("click", function (ev) {
      if (ev && ev.stopPropagation) ev.stopPropagation();
      if (ev && ev.preventDefault) ev.preventDefault();
      var mm = currentMilestone(bl) || m;
      window.jsOpenSourceSheet({
        year: mm.year, headline: mm.headline, src: mm.src || "",
        note: mm.srcNote || "", pairs: mm.pairs
      });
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

  /* ③ 日语界面里主包硬写的字段名（白话）换成「現代語訳」 */
  function relabelSheet() {
    if (document.documentElement.getAttribute("data-locale") !== "ja") return;
    var box = document.getElementById("src-sheet");
    if (!box || box.classList.contains("is-hidden")) return;
    var tags = box.querySelectorAll(".src-pair .bai .t, .src-dui .cell.bai .lab");
    for (var i = 0; i < tags.length; i++) {
      if (tags[i].textContent !== "現代語訳") tags[i].textContent = "現代語訳";
    }
  }

  function watchSheet() {
    var box = document.getElementById("src-sheet");
    if (!box) { setTimeout(watchSheet, 400); return; }
    try {
      new MutationObserver(function () {
        setTimeout(relabelSheet, 40);
      }).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    } catch (e) {}
  }

  /* 首访时数据包可能还没解压，轮询等到再挂（与 eg5 同一节奏） */
  if (!merge()) {
    var iv = setInterval(function () { if (merge()) clearInterval(iv); }, 120);
    setTimeout(function () { clearInterval(iv); }, 25000);
  }
  window.__NI_CLAUSE_PAIRS__ = window.__NI_CLAUSE_PAIRS__ || { added: 0, hooked: 0 };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(watchBalloon, 500); setTimeout(watchSheet, 600); });
  } else {
    setTimeout(watchBalloon, 500);
    setTimeout(watchSheet, 600);
  }
})();
