#!/usr/bin/env node
/**
 * loader-chain-check.js — 注入链版本号体检（无依赖，node ≥ 18）
 *
 * 为什么要这个脚本：
 *   站点里的 js 是"链式动态注入"的：
 *     index.html → js/nihon_more.js?v=m6 → js/nihon_poem_pill.js?v=pp4
 *                → js/nihon_legend_mobile.js?v=lgm2 → js/nihon_band_labels.js?v=bl2
 *   Service Worker 走 cache-first、按**完整 URL**（含 ?v=）命中。只换最内层版本号没用：
 *   外层脚本仍从缓存里拿旧的，旧脚本里写死了旧的子 URL。必须每一环都换。
 *   肉眼看四层链很累，这个脚本把整棵注入树抓出来逐环对账。
 *
 * 检查项：
 *   1) MISSING  引用到的本地 js 文件不存在
 *   2) DRIFT    同一个文件在 index.html / sw.js PRECACHE / 注入点里出现两个不同版本号
 *   3) DYNAMIC  版本号是变量拼接（无法静态核对，列为告知项）
 *   4) ORPHAN   js/ 目录里没被任何脚本引用的文件（多数是死文件或动态拼出来的，列出来备查）
 *   5) --live   与线上比对：sw.js 的 VER、index.html 里每条 script 的版本号是否与本地一致
 *   6) ORDER    配色脚本（PALETTE_FILE）必须同步、且排在所有其它 js 之前
 *               它负责在数据落库/首绘之前把势力色染好；一旦挪回 defer 或排到 app 之后，
 *               首访就会先画原始家紋色再被覆盖（"多色闪"）。这条是防回退闸。
 *
 * 用法：
 *   node scripts/loader-chain-check.js              # 静态自查
 *   node scripts/loader-chain-check.js --live       # 再加线上比对
 *   node scripts/loader-chain-check.js --live --json
 * 退出码：0 通过（可含 WARN） / 1 有 FAIL / 2 运行错误
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LIVE = 'https://jk150531.github.io/nihon-map/';
const args = process.argv.slice(2);
const OPT = {
  live: args.includes('--live'),
  json: args.includes('--json'),
  quiet: args.includes('--quiet'),
};

// 字面量引用：'js/foo.js?v=ab1' / "js/foo.js?v=ab1"
const LIT = /['"]((?:js|css)\/[A-Za-z0-9_.-]+)\?v=([A-Za-z0-9_.-]+)['"]/g;
// 变量拼接引用：'js/foo.js?v=' + x
const DYN = /['"]((?:js|css)\/[A-Za-z0-9_.-]+)\?v=['"]\s*\+/g;
// index.html 的 script/link 标签
const TAG = /<(?:script|link)\b[^>]*?(?:src|href)=["']([^"']+)["']/g;
// 只跟踪这些扩展名
const TRACK = /\.(?:js|css)$/;

const known = new Map(); // "js/x.js" -> Map(version -> [出处...])
const missing = [];
const dynamic = [];
const visited = new Set();
const tree = {};

function note(file, ver, from) {
  if (!known.has(file)) known.set(file, new Map());
  const m = known.get(file);
  if (!m.has(ver)) m.set(ver, []);
  m.get(ver).push(from);
}

function readLocal(rel) {
  try {
    return fs.readFileSync(path.join(ROOT, rel), 'utf8');
  } catch {
    return null;
  }
}

const queue = [];

// ---------- 入口：index.html 与 sw.js ----------
const indexHtml = readLocal('index.html');
if (indexHtml == null) {
  console.error('读不到 index.html，请在仓库根目录运行');
  process.exit(2);
}

// index.html 里按文档顺序的 script 标签（带完整标签串，用来判 defer/async 与先后）
const SCRIPT_TAG = /<script\b([^>]*)>/gi;
function scriptTags(html) {
  const out = [];
  let m;
  while ((m = SCRIPT_TAG.exec(html))) {
    const attrs = m[1] || '';
    const src = (attrs.match(/src\s*=\s*["']([^"']+)["']/i) || [])[1] || null;
    out.push({
      index: out.length,
      src,
      attrs,
      defer: /\bdefer\b/i.test(attrs),
      async: /\basync\b/i.test(attrs),
      module: /type\s*=\s*["']module["']/i.test(attrs),
    });
  }
  return out;
}

const PALETTE_FILE = 'js/nihon_heian_phase_fix.js';
let orderFails = [];

for (const m of indexHtml.matchAll(TAG)) {
  const url = m[1];
  if (!TRACK.test(url.split('?')[0])) continue;
  const q = url.match(/^([^?]+)\?v=(.+)$/);
  if (!q) {
    if (url.includes('?v=')) dynamic.push({ file: url.split('?')[0], from: 'index.html', raw: url });
    continue;
  }
  note(q[1], q[2], 'index.html');
  if (q[1].endsWith('.js')) queue.push(q[1]);
}

// ---------- ORDER：配色脚本必须同步且排在最前 ----------
(function checkPaletteOrder() {
  const tags = scriptTags(indexHtml).filter(t => t.src && /^js\//.test(t.src));
  const pal = tags.find(t => t.src.split('?')[0] === PALETTE_FILE);
  if (!pal) {
    orderFails.push({
      kind: 'ORDER',
      file: PALETTE_FILE,
      detail: '配色脚本没在 index.html 里引用 —— 势力分色完全失效',
    });
    return;
  }
  if (pal.defer || pal.async || pal.module) {
    const how = [pal.defer && 'defer', pal.async && 'async', pal.module && 'type=module'].filter(Boolean).join('+');
    orderFails.push({
      kind: 'ORDER',
      file: PALETTE_FILE,
      detail: `配色脚本被标了 ${how}，会在 app 构造之后才执行 → 首访必然先画原始多色再覆盖（"多色闪"）`,
    });
  }
  // 只有"同步"脚本会按文档顺序立刻执行；defer/async/module 都在解析结束后才跑，
  // 排在它前面不影响时序（neighbor_era.js 就是 defer，不算）。
  const earlier = tags.filter(t => t.index < pal.index && !t.defer && !t.async && !t.module);
  if (earlier.length) {
    orderFails.push({
      kind: 'ORDER',
      file: PALETTE_FILE,
      detail: `配色脚本前面还有 ${earlier.length} 个 js 脚本先加载（${earlier.slice(0, 3).map(t => t.src.split('?')[0]).join(', ')}${earlier.length > 3 ? ' …' : ''}），必须排在最前`,
    });
  }
  const palSrc = readLocal(PALETTE_FILE) || '';
  if (!/__NIHON_CLAN_PALETTE_V3__|__NIHON_PALETTE_PREEMPT__/.test(palSrc)) {
    orderFails.push({
      kind: 'ORDER',
      file: PALETTE_FILE,
      detail: '文件里找不到 __NIHON_CLAN_PALETTE_V3__ / __NIHON_PALETTE_PREEMPT__ 标记，可能被换成了别的实现',
    });
  }
})();

const swSrc = readLocal('sw.js') || '';
for (const m of swSrc.matchAll(LIT)) {
  note(m[1], m[2], 'sw.js PRECACHE');
}

// ---------- 沿注入链 BFS ----------
while (queue.length) {
  const rel = queue.shift();
  if (visited.has(rel)) continue;
  visited.add(rel);
  const src = readLocal(rel);
  if (src == null) {
    missing.push({ file: rel, from: 'index.html 或上游脚本' });
    continue;
  }
  tree[rel] = [];
  for (const m of src.matchAll(LIT)) {
    const child = m[1];
    if (!child.endsWith('.js')) continue;
    note(child, m[2], rel);
    tree[rel].push(`${child}?v=${m[2]}`);
    if (!visited.has(child)) queue.push(child);
  }
  for (const m of src.matchAll(DYN)) {
    dynamic.push({ file: m[1], from: rel, raw: `${m[1]}?v= <变量>` });
    note(m[1], '(dynamic)', rel);
  }
}

// 已静态登记但还没沿链走过的一并走一遍（sw PRECACHE 里的孤儿入口）
for (const f of [...known.keys()]) {
  if (f.endsWith('.js') && !visited.has(f)) queue.push(f);
}
while (queue.length) {
  const rel = queue.shift();
  if (visited.has(rel)) continue;
  visited.add(rel);
  const src = readLocal(rel);
  if (src == null) { missing.push({ file: rel, from: 'sw.js PRECACHE' }); continue; }
  tree[rel] = [];
  for (const m of src.matchAll(LIT)) {
    if (!m[1].endsWith('.js')) continue;
    note(m[1], m[2], rel);
    tree[rel].push(`${m[1]}?v=${m[2]}`);
    if (!visited.has(m[1])) queue.push(m[1]);
  }
}

// ---------- 判定 ----------
const fails = [];
for (const [file, vers] of known) {
  const real = [...vers.keys()].filter(v => v !== '(dynamic)');
  if (real.length > 1) {
    fails.push({
      kind: 'DRIFT',
      file,
      detail: `同一文件出现 ${real.length} 个版本号，cache-first 下必然有一方拿到旧代码`,
      versions: real.map(v => ({ v, from: [...new Set(vers.get(v))] })),
    });
  }
}
for (const m of missing) fails.push({ kind: 'MISSING', ...m });
for (const f of orderFails) fails.push(f);

// 孤儿：js/ 下存在但完全没被引用
const jsDir = path.join(ROOT, 'js');
const orphans = fs.existsSync(jsDir)
  ? fs.readdirSync(jsDir).filter(f => f.endsWith('.js'))
      .map(f => `js/${f}`).filter(f => !known.has(f))
  : [];

// ---------- 线上比对 ----------
async function live() {
  const out = { swVER: null, drift: [], unreachable: [] };
  const fetchText = async (u) => {
    const r = await fetch(u, { cache: 'no-store' });
    if (!r.ok) throw new Error(`${r.status}`);
    return r.text();
  };
  try {
    const sw = await fetchText(LIVE + 'sw.js');
    const m = sw.match(/VER\s*=\s*['"]([^'"]+)['"]/);
    out.swVER = m ? m[1] : null;
    const local = (readLocal('sw.js') || '').match(/VER\s*=\s*['"]([^'"]+)['"]/);
    out.swVERlocal = local ? local[1] : null;
    if (m && local && m[1] !== local[1]) {
      out.drift.push({ file: 'sw.js', local: local[1], live: m[1], detail: 'sw VER 未同步（Pages 构建中或未推）' });
    }
  } catch (e) {
    out.unreachable.push({ url: LIVE + 'sw.js', why: String(e.message || e) });
  }
  let html = null;
  try {
    html = await fetchText(LIVE + 'index.html');
  } catch (e) {
    out.unreachable.push({ url: LIVE + 'index.html', why: String(e.message || e) });
  }
  if (html) {
    const liveV = new Map();
    for (const m of html.matchAll(TAG)) {
      const q = m[1].match(/^([^?]+)\?v=(.+)$/);
      if (q) liveV.set(q[1], q[2]);
    }
    // 线上 index 的配色脚本是否仍同步且排在最前
    const ltags = scriptTags(html).filter(t => t.src && /^js\//.test(t.src));
    const lpal = ltags.find(t => t.src.split('?')[0] === PALETTE_FILE);
    if (!lpal) {
      out.drift.push({ file: PALETTE_FILE, local: 'index.html 引用', live: '未引用', detail: '线上 index 没有配色脚本（Pages 未构建完成？）' });
    } else if (lpal.defer || lpal.async || lpal.module ||
               ltags.some(t => t.index < lpal.index && !t.defer && !t.async && !t.module)) {
      out.drift.push({ file: PALETTE_FILE, local: '同步·最前', live: (lpal.defer ? 'defer' : lpal.async ? 'async' : '非最前'), detail: '线上配色脚本位置回退，首访会闪多色' });
    }
    for (const [file, vers] of known) {
      if (file === 'css/style.css' || !liveV.has(file)) continue;
      const real = [...vers.keys()].filter(v => v !== '(dynamic)');
      if (!real.length) continue;
      if (!real.includes(liveV.get(file))) {
        out.drift.push({ file, local: real.join('|'), live: liveV.get(file), detail: '线上 index 引用的版本号与本地不一致' });
      }
    }
  }
  // 逐个链节点抓线上文件，确认子引用是否真的换了桶
  const hopDrift = [];
  for (const rel of Object.keys(tree)) {
    const vers = known.get(rel);
    const real = [...vers.keys()].filter(v => v !== '(dynamic)');
    if (!real.length) continue;
    const url = `${LIVE}${rel}?v=${real[0]}`;
    try {
      const txt = await fetchText(url);
      for (const [child, cvers] of known) {
        const childReal = [...cvers.keys()].filter(v => v !== '(dynamic)');
        if (!childReal.length) continue;
        const wanted = childReal[0];
        const hit = [...txt.matchAll(LIT)].find(m => m[1] === child);
        if (hit && hit[2] !== wanted) {
          hopDrift.push({ from: rel, child, liveChildVer: hit[2], localChildVer: wanted });
        }
      }
    } catch (e) {
      out.unreachable.push({ url, why: String(e.message || e) });
    }
  }
  out.hopDrift = hopDrift;
  return out;
}

// ---------- 输出 ----------
(async () => {
  let liveOut = null;
  if (OPT.live) {
    try { liveOut = await live(); } catch (e) { liveOut = { error: String(e) }; }
  }

  const result = {
    root: ROOT,
    filesTracked: known.size,
    tree,
    fails,
    dynamic,
    orphans,
    live: liveOut,
  };

  if (OPT.json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (!OPT.quiet) {
    console.log(`注入链体检：共跟踪 ${known.size} 个资源\n`);
    for (const [parent, kids] of Object.entries(tree)) {
      if (!kids.length) continue;
      console.log(`  ${parent}`);
      for (const k of kids) console.log(`    └─ ${k}`);
    }
    if (dynamic.length) {
      console.log(`\n[WARN] 版本号为变量拼接，无法静态核对（${dynamic.length} 处）`);
      for (const d of dynamic) console.log(`  ${d.from} → ${d.raw}`);
    }
    if (orphans.length) {
      console.log(`\n[INFO] js/ 下未被任何脚本字面量引用的文件（${orphans.length} 个，含死文件与动态拼接）`);
      console.log('  ' + orphans.join('  '));
    }
    if (liveOut) {
      console.log(`\n[LIVE] sw VER 本地=${liveOut.swVERlocal} 线上=${liveOut.swVER}`);
      if (liveOut.drift && liveOut.drift.length) {
        for (const d of liveOut.drift) console.log(`  DRIFT ${d.file} 本地=${d.local} 线上=${d.live}`);
      }
      if (liveOut.hopDrift && liveOut.hopDrift.length) {
        for (const d of liveOut.hopDrift) {
          console.log(`  HOP   ${d.from} 里的 ${d.child}：线上=v${d.liveChildVer} 本地=v${d.localChildVer}`);
        }
      }
      if (liveOut.unreachable && liveOut.unreachable.length) {
        console.log(`  未取到：${liveOut.unreachable.map(u => u.url).join(', ')}`);
      }
    }
    if (fails.length) {
      console.log(`\n[FAIL] ${fails.length} 项`);
      for (const f of fails) {
        console.log(`  ${f.kind} ${f.file} — ${f.detail || f.from}`);
        if (f.versions) for (const v of f.versions) console.log(`      ?v=${v.v}  ← ${v.from.join(', ')}`);
      }
    } else {
      console.log('\n[PASS] 注入链无版本漂移、无缺失文件');
    }
  }

  const liveFail = liveOut && (
    (liveOut.drift && liveOut.drift.length) ||
    (liveOut.hopDrift && liveOut.hopDrift.length) ||
    (liveOut.swVER && liveOut.swVERlocal && liveOut.swVER !== liveOut.swVERlocal)
  );
  process.exit(fails.length || liveFail ? 1 : 0);
})();
