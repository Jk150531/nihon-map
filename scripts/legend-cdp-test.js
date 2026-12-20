#!/usr/bin/env node
/* legend-cdp-test.js — 图例收敛（unify）的交互回归，一条命令跑完
 *
 * 为什么要有它：js/nihon_legend_unify.js 是"看 DOM 再改 DOM"的补丁层，静态截图只能证明
 * 折叠态长什么样，证明不了"点得开、切帧不误收、瞬时缺数据不把用户点开的列表收回去"。
 * 2026-12-20 就是靠这套流程抓到"徽标重建后没有 click 监听、点了完全没反应"的 bug。
 *
 * 用法：
 *   node scripts/legend-cdp-test.js                       # 默认测线上 ?year=1700&lang=en
 *   node scripts/legend-cdp-test.js --url=...             # 换 URL（可指本地 8099）
 *   node scripts/legend-cdp-test.js --port=9222 --keep    # 复用已开的调试实例、不杀进程
 * 退出码 0 = 全绿且无 pageerror；1 = 有失败项。
 *
 * 帧类型自适应（2026-12-21 加）：先数一遍图例里的色号数。统一色帧（江户/明治）跑 t0–t5，
 * 断言"收敛成 1 行 + 徽标、点得开、瞬时缺数据不收、多色还原"；割据多色帧（幕末按藩、战国按大名领）
 * 跑 m0–m4，断言"不收敛、静置不误收、转单色能收敛、展开可用、回切多色能撤干净"。
 * 以前一套断言按统一帧写死，打 ?year=1867 只 2/7 是假红，会把真回归埋掉。
 *
 * 前置：本机有 chromium / chromium-browser / google-chrome 任一。脚本自带启动与清理。
 */
'use strict';
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const hit = argv.find(a => a.startsWith('--' + k + '='));
  return hit ? hit.split('=').slice(1).join('=') : d;
};
const PORT = Number(arg('port', 9222));
const URL_ = arg('url', 'https://jk150531.github.io/nihon-map/?year=1700&lang=en');
const KEEP = argv.includes('--keep');
const WAIT_LOAD = Number(arg('wait', 11000));

const sleep = ms => new Promise(r => setTimeout(r, ms));

function findBrowser() {
  const cands = ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'];
  for (const c of cands) {
    try { execSync('command -v ' + c, { stdio: 'ignore' }); return c; } catch (e) {}
  }
  return null;
}

async function probeWs() {
  try {
    const r = await fetch('http://127.0.0.1:' + PORT + '/json/version');
    return r.ok;
  } catch (e) { return false; }
}

(async () => {
  let proc = null;
  if (!(await probeWs())) {
    const bin = findBrowser();
    if (!bin) { console.error('找不到 chromium / google-chrome，无法起调试实例'); process.exit(1); }
    const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'legend-cdp-'));
    proc = spawn(bin, [
      '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
      '--window-size=1600,1000', '--remote-debugging-port=' + PORT,
      '--user-data-dir=' + prof, 'about:blank'
    ], { stdio: 'ignore', detached: false });
    for (let i = 0; i < 40 && !(await probeWs()); i++) await sleep(250);
    if (!(await probeWs())) { console.error('调试端口没起来'); if (proc) proc.kill(); process.exit(1); }
  }

  const list = await (await fetch('http://127.0.0.1:' + PORT + '/json/list')).json();
  const page = list.find(t => t.type === 'page');
  if (!page) { console.error('没有 page target'); if (proc) proc.kill(); process.exit(1); }

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const errs = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      errs.push((d.text || '') + ' ' + (d.exception && d.exception.description || ''));
    }
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errs.push('LOG ' + m.params.entry.text);
  });
  await new Promise(r => ws.addEventListener('open', r));

  const send = (method, params = {}) => new Promise(res => {
    const i = ++id; pending.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result && r.result.exceptionDetails) return { __exc: r.result.exceptionDetails.text };
    return r.result && r.result.result ? r.result.result.value : undefined;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');

  /* service worker 是 cache-first、按完整 URL 命中：不清掉会一直拿到旧 js，测的是上一版 */
  await ev(`navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.unregister()))) : 1`);
  await ev(`window.caches ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))) : 1`);
  await send('Page.navigate', { url: URL_ });
  await sleep(WAIT_LOAD);

  const PROBE = `(() => {
    const g = document.querySelector('#map-key .key-polities-grid');
    if (!g) return { err: 'no-grid' };
    const rows = [...g.querySelectorAll(':scope > .key-entry')];
    const b = document.getElementById('ni-uni-badge');
    const cols = rows.map(r => { const i = r.querySelector('i.swatch'); return i ? getComputedStyle(i).color : null; })
      .filter(Boolean);
    return {
      total: rows.length,
      visible: rows.filter(r => getComputedStyle(r).display !== 'none').length,
      colors: [...new Set(cols)].length,
      colorList: [...new Set(cols)].slice(0, 4),
      badge: !!b,
      label: b ? b.querySelector('.ni-uni-label').textContent : null,
      act: b ? b.querySelector('.ni-uni-act').textContent : null
    };
  })()`;

  const GRID = `document.querySelector('#map-key .key-polities-grid')`;
  const results = [];
  const check = (name, ok, info) => { results.push({ name, ok: !!ok, info }); };

  // 先判这一帧是"统一色帧"还是"割据多色帧"。断言必须按帧类型选：
  // 统一帧（江户/明治）该收敛成 1 行 + 徽标；割据帧（幕末按藩、战国按大名领）该原样全列、不出徽标。
  // 以前一套断言按统一帧写死，打 ?year=1867 只 2/7 —— 是假红，会把真回归掩盖掉。
  const pre = await ev(PROBE);
  const colorN = pre && !pre.err ? pre.colors : 0;
  const MODE = colorN > 1 ? 'multi' : 'unified';
  check(`帧类型识别：${MODE}（${pre && pre.total} 行 / ${colorN} 种色）`, pre && !pre.err && pre.total > 0 && colorN > 0, pre);

  if (MODE === 'unified') {
  // t0 折叠态
  const t0 = await ev(PROBE);
  check('t0 折叠：只留 1 行 + 徽标', t0 && !t0.err && t0.badge && t0.visible === 1 && t0.act === 'expand', t0);

  // t1 点击展开：这一条是 2026-12-20 抓到的 bug 的回归点
  await ev(`(() => { const b = document.getElementById('ni-uni-badge'); if (b) b.click(); return !!b; })()`);
  await sleep(1600);
  const t1 = await ev(PROBE);
  check('t1 点徽标展开：全部行可见、文案转 collapse', t1 && t1.badge && t1.visible === t1.total && t1.act === 'collapse', t1);

  // t2 瞬时缺数据（插入一条还没有 swatch 的行）：不得把展开态收回去
  await ev(`(() => { const g = ${GRID}; if (!g) return 0;
    const d = document.createElement('div'); d.className = 'key-entry'; d.id = 'ni-tmp-probe'; d.textContent = 'tmp';
    g.insertBefore(d, g.firstChild); return 1; })()`);
  await sleep(1800);
  const t2 = await ev(PROBE);
  check('t2 unknown 分支：展开态保持、徽标不消失', t2 && t2.badge && t2.visible === t2.total && t2.act === 'collapse', t2);

  // t3 移除临时行
  await ev(`(() => { const d = document.getElementById('ni-tmp-probe'); if (d) d.remove(); return 1; })()`);
  await sleep(1400);
  const t3 = await ev(PROBE);
  check('t3 移除后仍保持展开', t3 && t3.badge && t3.visible === t3.total, t3);

  // t4 制造多色：徽标移除、全部行还原（割据帧不能误收）
  await ev(`(() => { const g = ${GRID}; if (!g) return 0;
    const row = g.querySelector(':scope > .key-entry'); const i = row && row.querySelector('i.swatch');
    if (!i) return 0; i.dataset.bak = i.style.color; i.style.color = 'rgb(255,0,0)'; return 1; })()`);
  await sleep(2200);
  const t4 = await ev(PROBE);
  check('t4 multi 分支：徽标移除、多色帧全部行原样', t4 && !t4.badge && t4.visible === t4.total, t4);

  // t5 还原统一色：重新收敛
  await ev(`(() => { const g = ${GRID}; if (!g) return 0;
    const row = g.querySelector(':scope > .key-entry'); const i = row && row.querySelector('i.swatch');
    if (!i) return 0; i.style.color = i.dataset.bak || ''; return 1; })()`);
  await sleep(2200);
  const t5 = await ev(PROBE);
  check('t5 回到统一色：重新收敛为 1 行', t5 && t5.badge && t5.visible === 1 && t5.act === 'expand', t5);

  } else {
  // ---- 割据多色帧（幕末按藩 / 战国按大名领 / 南北朝按势力）----
  // m0 首见即不收敛：徽标不该存在，行该全部可见
  const m0 = await ev(PROBE);
  check('m0 多色帧不收敛：无徽标、全部行可见', m0 && !m0.badge && m0.visible === m0.total && m0.colors > 1, m0);

  // m1 静置：防"过了几秒才误收"——曾经的状态机就可能被瞬时单色骗到
  await sleep(6000);
  const m1 = await ev(PROBE);
  check('m1 静置 6s 后仍未收敛', m1 && !m1.badge && m1.visible === m1.total && m1.colors > 1, m1);

  // m2 把除首行外全部改成首行色（模拟"这一帧其实统一了"）→ 应立刻收敛
  const same = await ev(`(() => { const g = ${GRID}; if (!g) return 0;
    const rows = [...g.querySelectorAll(':scope > .key-entry')];
    const first = rows[0] && rows[0].querySelector('i.swatch');
    if (!first) return 0;
    const c = getComputedStyle(first).color;
    rows.forEach((r, k) => { if (k === 0) return; const i = r.querySelector('i.swatch'); if (!i) return;
      if (!i.dataset.bak) i.dataset.bak = i.style.color; i.style.setProperty('color', c, 'important'); });
    return rows.length; })()`);
  await sleep(2600);
  const m2 = await ev(PROBE);
  check('m2 多色帧转为单色后收敛（1 行 + 徽标）', m2 && m2.badge && m2.visible === 1 && m2.colors === 1, m2);

  // m3 展开：全行可见（同一套点击路径在割据帧上也要通）
  await ev(`(() => { const b = document.getElementById('ni-uni-badge'); if (b) b.click(); return !!b; })()`);
  await sleep(1600);
  const m3 = await ev(PROBE);
  check('m3 展开：全部行可见、文案转 collapse', m3 && m3.badge && m3.visible === m3.total && m3.act === 'collapse', m3);

  // m4 还原多色 → 徽标必须撤掉、行全部还原（割据帧回切不能留折叠残留）
  await ev(`(() => { const g = ${GRID}; if (!g) return 0;
    const rows = [...g.querySelectorAll(':scope > .key-entry')];
    rows.forEach(r => { const i = r.querySelector('i.swatch'); if (i && i.dataset.bak) { i.style.setProperty('color', i.dataset.bak); delete i.dataset.bak; } });
    return rows.length; })()`);
  await sleep(2600);
  const m4 = await ev(PROBE);
  check('m4 回切多色：徽标撤掉、行全部还原', m4 && !m4.badge && m4.visible === m4.total && m4.colors > 1, m4);
  }

  check('无 pageerror / exception', errs.length === 0, errs.slice(0, 5));

  let bad = 0;
  for (const r of results) {
    if (!r.ok) bad++;
    console.log((r.ok ? 'PASS  ' : 'FAIL  ') + r.name + (r.ok ? '' : '  ' + JSON.stringify(r.info)));
  }
  console.log('\n' + (results.length - bad) + '/' + results.length + ' 通过 · ' + URL_);

  ws.close();
  if (proc && !KEEP) { try { proc.kill(); } catch (e) {} }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error('FAIL', e && e.stack || e); process.exit(1); });
