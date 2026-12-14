/* 点注小标不再带跑地图（nck1）
   此前点右栏一条史志下的「注」小标，注释是展开了，但地图同时自己飞到事发地并放大：
   nihon_focus.js 与应用的点条取景都挂在 document 的 capture 阶段，而史事注脚本（nt4）
   注入更晚——同一节点上的 capture 监听按注册顺序排队，晚注册的拦不住先跑完的。
   这里退一层到 window 的 capture（比 document 更早），把注小标与注文区里的点击就地处理掉，
   地图留原样；点条目正常区域仍照旧定位到事发地。
   小标样式与注文盒子仍由 nihon_milestone_note.js 提供，这里只重写展开/收起那一步。 */
(function () {
  'use strict';
  if (window.__NI_NOTE_CLICK__) return;
  window.__NI_NOTE_CLICK__ = 1;

  function toggle(tag) {
    var li = tag.closest ? tag.closest('li') : null;
    var panel = li && li.querySelector('.ni-note-box');
    if (!panel) return;
    var open = tag.classList.toggle('is-open');
    panel.hidden = !open;
    tag.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && panel.scrollIntoView) {
      try { panel.scrollIntoView({ block: 'nearest' }); } catch (e) {}
    }
  }

  function pick(t) {
    if (!t || !t.closest) return null;
    var tag = t.closest('.ni-note-tag');
    if (tag) return tag;
    return t.closest('.ni-note-box') ? true : null;
  }

  function guard(e) {
    var hit = pick(e.target);
    if (!hit) return;
    e.preventDefault();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    else e.stopPropagation();
    if (hit === true) return;
    toggle(hit);
  }

  window.addEventListener('click', guard, true);

  function keys(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var tag = pick(e.target);
    if (!tag || tag === true) return;
    e.preventDefault();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    else e.stopPropagation();
    toggle(tag);
  }
  window.addEventListener('keydown', keys, true);
})();
