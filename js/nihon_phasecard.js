/* 日本站 · 阶段卡归位到左下（主站位置），左上的 #map-key 仍保留色块图例。
   做法是镜像：把 #map-key 里的阶段标题 / 阶段名 / 说明复制到左下只读卡片，
   不改动原始节点，交互与数据流完全不受影响。 */
(function () {
  "use strict";
  if (window.__NIHON_PHASECARD__) return;
  window.__NIHON_PHASECARD__ = true;

  function ensure() {
    var card = document.getElementById("phase-lower");
    if (card) return card;
    var host = document.getElementById("svg-stage-wrap") || document.body;
    card = document.createElement("div");
    card.id = "phase-lower";
    card.innerHTML = '<div class="pl-bar"></div><div class="pl-head"></div><div class="pl-note"></div>';
    host.appendChild(card);
    return card;
  }

  var last = "";
  function sync() {
    var key = document.getElementById("map-key");
    if (!key) return;
    var bar = key.querySelector(".key-phase-bar");
    var head = key.querySelector(".key-heading");
    var note = key.querySelector(".key-note");
    if (!head) { var c0 = document.getElementById("phase-lower"); if (c0) c0.style.display = "none"; return; }
    var barTxt = bar ? bar.textContent.replace(/图例|圖例|図例|Legend/g, "").replace(/▴|▾|▲|▼/g, "").replace(/\s+/g, " ").replace(/\s*·\s*・\s*/g, " · ").replace(/·\s*·/g, "·").trim() : "";
    var headTxt = head ? head.textContent.trim() : "";
    var noteTxt = note ? note.textContent.trim() : "";
    var sig = barTxt + "|" + headTxt + "|" + noteTxt;
    if (sig === last) return;
    last = sig;
    var card = ensure();
    card.style.display = "block";
    card.querySelector(".pl-bar").textContent = barTxt;
    card.querySelector(".pl-head").textContent = headTxt;
    card.querySelector(".pl-note").textContent = noteTxt;
  }

  setInterval(sync, 800);
  window.addEventListener("resize", function () { last = ""; });
})();
