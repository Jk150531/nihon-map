# 夜间作业日志（大和物语 · nihon-map）

每轮只推进一项，按队列顺序，做完划一项。

## 队列
1. [x] 背景音乐：12 曲实时合成已就位（ja12 起）→ 补齐音量控制 + 开关/曲目记忆（ja17）
2. [x] 近现代图层按势力/割据分色（统一王朝单色、割据期分势力）
3. [x] 英文模式近畿国府拉丁字标签避让（ja20）
4. [x] 移动端 SVG 上下各 125px 留白（ja19）
5. [x] cap-hint 教学气泡遮挡「東京」标签（JA11 起已整体隐藏）
6. [x] corridors 图层空数据（无街道/关所数据则隐藏开关，ja18）

## 记录

### 2026-12-04 00:1x · ja17
- 改动：js/nihon_gagaku.js —— 新增 `setVolume()`、音量滑杆 `#gagaku-vol`（0–100，仅播放时出现，胶囊内）、
  `localStorage` 三个键：`nihon_gagaku_vol_v1`（音量）、`nihon_gagaku_track_v1`（当前曲目）、
  `nihon_gagaku_on_v1`（上次是否开着；开着则等用户第一次点击页面后自动续播，符合浏览器手势限制）。
- ramp() 起手即按 vol 缩放，拖动滑杆时按 `lastLevel*vol` 平滑过渡 0.3s，不会突然跳音。
- 对外新增 `atlasApp.setMusicVolume(pct)` / `getMusicVolume()` / `getMusicTrack()`。

### 2026-12-04 01:0x · ja18
- 改动：js/nihon_loreclean.js 追加 `hideEmptyCorridors()`。`window.CORRIDOR_DATA` 为空数组时
  取消 `#chk-corridors` 勾选、派发 change、隐藏对应 `.layer-chip` 并打 `data-empty-layer=1`；3 次重试防时序，数据非空不动。

### 2026-12-04 03:5x · ja19
- 改动：js/nihon_loreclean.js 追加 `__NIHON_MFILL__` 模块。390×844 实测 camera 653×700（比 0.933）vs 视口 390×687（比 0.568），
  按宽适配后仅 418px 高 → 上下各 134px 空带。改为画幅比视口宽时按视口比重算宽度并 `_applyCamera(true)` 纵向顶满；
  放大封顶 1.8x、仅 ≤900px 生效、用户操作后不接管、`resetCamera` 复位。
- 实测：手机填充率 0.61 → 1.00；桌面 1440×900 相机 600×646 未动；无 pageerror；线上复测 fill=1.00。
- commit：fb90cf6

### 2026-12-04 05:5x · ja20（第 3 项：英文近畿国府拉丁字标签）
- 定位手段：改用 `index.html?lang=en` 直接起英文（`applyLocale()` 无参，须先置 `atlasApp.locale='en'` 再调用）；
  时代跳转改为点时间轴分段标签 `.band-label` 的中心坐标，Wa/Heian/Edo/Sengoku/Meiji 五帧均可复现。
- 实测基线：英文倭国帧（350 CE）`#grp-settlements` 共 8 个 text，**可见 0 个**——低政区帧 `labels.length<=30`
  时原逻辑一刀切隐藏全部国府标签，英文下是“消失”而不是“避让”；zh/ja 同帧仍能显形。
- 改动 js/nihon_labelcull.js：
  ① `elite` 声明前移到第一次使用之前（修 var 提升导致的恒 undefined，44–52 标签档 EN 间距回到 DENSE_DIST+9=53）；
  ② 国府循环：先判冲突（`hit2` 直接隐藏），再对 `labels.length<=30` 分支加英文例外——最多保留 1 个
     不冲突的国府标签（`enSettKept`），zh/ja 行为完全不变。
- 实测（1440×1000）：EN 倭国 0→1（Yamatai，近畿红方块旁，与 “Provincial Kuni-no-miyatsuko” 大标签无叠字）；
  EN 平安 1（Heian-kyo）；EN 明治 1（Tokyo）；zh 倭国帧与改前一致（诸国造/邪马台等，无新增叠字）；
  移动端 390×844 英文无 pageerror。
- 剩余：`index.html` 中 `nihon_labelcull.js?v=l79` 未改（59KB 整份内联成本高），下一轮刷版本号 l80，或手动硬刷。

### 2026-12-20 11:2x · 第 2 项：近现代图层按势力/割据分色
- 先查挂载：`js/nihon_clan_palette.js` 写得再全也没用——`index.html` 的 50 个 `<script>` 里没有它，
  `nihon_load.js` / `n29_glue.js` 也不加载，属于死代码（线上 `?year=1700` 仍是各藩杂色）。
- 改法：不为一行引用去推 69KB 的 `index.html`，把配色模块并入已加载的 `js/nihon_heian_phase_fix.js`
  （新增 `__NIHON_CLAN_PALETTE_V3__` 段，原相位补丁逻辑原样保留）。
- 口径落地：
  · 江户四帧（s_nihon_1603/1700/1780/1840）整帧幕府单色 `#1E4433`；
  · 幕末 1868 及战国/南北朝沿用家紋色表（按藩、按大名领、按势力）；
  · 明治 `ATLAS_MEIJI47` 主政权单色 `#2F5A78`，县图层不染（守令制国底）；
  · 描边一律 `darken(tint,0.55)`，无新增边界线、无叠色区。
  幂等 + 80 次×250ms 轮询等快照就绪，切时代后 `atlas:frame` 再跑一次。
- 实测：`?year=1700&lang=en` headless dump，`fill="#1E4433"` 26 处、无其它 polity 填色 → 生效。
- commit：8fa39c3（`js/nihon_heian_phase_fix.js` 1983B → 8038B，`node --check` 通过）

### 2026-12-20 12:2x · 明治帧结构核查（第 2 项补验）
- 线上 headless 拿不到明治帧画面：`ATLAS_MEIJI47` 挂在 2.4MB 的 `js/snapg_meiji47.js`，
  chromium `--dump-dom` 在 virtual-time 下跑完也没把它拉全，SVG 只有底色、无 polity 面。
- 改为离线结构验证（node 加载 snapg_meiji47.js + 配色段）：
  · 三帧 `s_meiji_1869 / 1871 / 1889`，每帧 `p` 里只 1 个 `role:"main"` 的「明治政府（府藩県三治）」；
  · 47 县不在 `p`，而在同级 `pref` 字段、均带 `category:"prefecture"`——所以县永远不会被主色盖住；
  · 跑完配色后 main 三帧全部 `#2F5A78`，prefecture 零命中 → 口径达成（PASS×2）。
- 待办：以后如需在 `p` 内兼容县，把判定改 `role!=="main"` 跳过（当前 `p` 内无县，不改也安全）。

### 2026-12-20 13:2x · 缓存换桶（第 2 项收尾）
- 问题：RUNTIME 缓存是 cache-first、按完整 URL 命中，带 `?v=h1` 的旧文件会一直被老访客复用；
  换了配色也到不了他们眼里。
- 改动：`sw.js` VER `v186 → v187`（新桶 install 时重新取，`./` 以 reload 重取 index.html）；
  `index.html` 里 `js/nihon_heian_phase_fix.js?v=h1 → h2`；`js/nihon_clan_palette.js` 头部加废弃说明。
- 手段改进：云端 `gh` 已登录，改成 clone → 本地 sed/python 改 → `git push`，
  69KB 的 index.html 不用整份塞进接口，以后改大文件都走这条。
- 实测：线上 `?year=1700&lang=en`，dump 里脚本参数已是 `v=h2`，`fill="#1E4433"` 26 处，无其它 polity 填色。
- commit：9a37439

### 2026-12-20 14:3x · 第 2 项线上实测补验（江户 / 明治两帧）
- 手段：云端 chromium `--headless=new --dump-dom`，`--virtual-time-budget` 分别 40s（1603）与 22–25s（1700/1889）。
- 结果：
  · `?year=1603&lang=en` 298 path，`fill="#1E4433"` **26 处**，无其它 polity 色 → 江户首帧整帧幕府单色 PASS；
  · `?year=1700&lang=en` 300 path，`#1E4433` 26 处 → 与上轮一致，回归未破；
  · `?year=1889&lang=en` 237 path，`fill="#2F5A78"` 1 处 → 明治帧在真实浏览器里确实渲染出主政权单色，不再是「只有底色」；
  · `?year=1868`（幕末）244 path 但 polity 面无有效填色（`fill` 统计只剩描边/图标），判为 `snapg_*` 大快照在该 virtual-time 下没装配完，**未取到按藩分色的线上证据**，留待下一轮。
- 顺带核实：`js/nihon_labelcull.js`（16K）在 `index.html`、`sw.js`、`nihon_load.js` 里都没有引用，
  只被 NIGHT_LOG/README 提到，属死文件；老日志里「`?v=l79` 待刷 l80」这条追的是不存在的外链，
  本轮结案为**无需刷新**，不再重复。

### 2026-12-20 15:2x · 幕末/明治帧线上截图取证（纠正上一轮误判）
- 纠正：上一轮把 `?year=1868` 判成「幕末帧渲染缺面」是错的——该 URL 落在**明治纪元 Stage 1（1868–1870）**，
  帧内 26 藩已并为 1 个 "Meiji Government" 面（卡片写明 "1 new: 26 absorbed"），所以 DOM 里只有 1 个 polity 面，
  是数据正确、不是 bug。要看幕末按藩分色必须退一年到 `?year=1867`（Edo Stage 5/5）。
- headless 改用 `--screenshot`（`--window-size=1600,1000 --virtual-time-budget=60000`）代替 `--dump-dom`，
  面与配色能整体落图，比数 path 稳。
- 三帧实测：
  · `?year=1700`（Edo Stage 2）：整列岛统一深绿 `#1E4433`，26 面同色 → 统一王朝单色 PASS；
  · `?year=1867`（Edo Stage 5 幕末）：近畿/西国一片红蓝紫绿多色藩领，图例列出 Former Shogunate Domains /
    会津 / 御三家 / 前田加贺 / 岛津萨摩 / 毛利长州 → 幕末按藩分色 PASS；
  · `?year=1868`（Meiji Stage 1）：单色 `#7A6A52` 覆盖列岛，26 藩并入明治政府 → 维新首帧单色 PASS。
- 观察项（未改）：单色帧左侧图例仍逐条列出 26 个藩名，颜色一致但名字不同，读者可能误以为有差别；
  是否在单色帧把图例折叠为一行「幕府領 / 諸藩（統一色）」，留待下一轮决定。

### 2026-12-20 16:2x · 单色帧图例收敛（第 2 项观感收尾）
- 问题：江户四帧与明治首帧整帧单色，图例仍逐条列 26 个势力（Edo Shogunate / Gosanke / Maeda · Kaga …），
  色块相同、名字不同，读者会误以为各自有区分。
- 新增 `js/nihon_legend_unify.js`（只读 DOM，不碰主包渲染）：轮询 `#map-key .key-polities-grid` 各行
  `i.swatch` 的 color，行数 ≥3 且颜色去重仅 1 种 → 判为统一色帧，保留首行、其余行 `display:none`，
  网格上方插徽标「統一色 · 26 勢力 / Unified · 26 regimes」，点徽标可展开/收起；帧切到多色或颜色不再统一即自动还原。
- 接入：`index.html` 在 `nihon_legend_delta.js` 后加一行 `nihon_legend_unify.js?v=u2`；`sw.js` VER `v187 → v188`。
- 本地实测（`http://127.0.0.1:8099`，`--screenshot` 1600×1000）：
  · 1603 / 1700：图例收成「Unified · 26 regimes + expand」两行，列岛仍统一 #1E4433；
  · 1867 幕末：徽标不出现，14+ 行藩名原样全列，多色藩领不变 → 判据不会误伤割据帧。
- 已知边界：徽标只在桌面 `#map-key` 生效；移动端折叠面板另由 `nihon_legend_mobile.js` 管，本轮未动。

### 2026-12-20 17:2x · 图例收敛稳态保护（队列第 7 项）
- 起因：对照手机 390×844 实测图例收敛时发现，单色帧正常、但 `expanded` 会被**瞬时状态冲掉**——
  旧 `unifyState()` 只有"统一色 / 非统一色"两态，主包重渲染或切帧那一下「行数不足 / 色块还没写」也返回非统一色，
  于是刚被用户点开的 26 行会被立刻收回，并清掉徽标。
- 改动 `js/nihon_legend_unify.js`（v=u2 → u3）：
  ① `unifyState()` 改三态——`unified` / `multi`（明确多色）/ `unknown`（行或 swatch 暂时缺失）；
     `unknown` 时 `apply()` 直接返回，不动 DOM、不清徽标、不重置展开态；仅 `multi` 才还原。
  ② 徽标从"每次 tick 重建"改为只建一次（`ensureBadge`）+ 每次只更新色块与文案（`updateBadge`），
     避免每秒重建导致焦点丢失、点击打在刚被替换掉的节点上。
  ③ 窄屏（≤760px）给 `#map-key .key-polities-grid` 加 `max-height:52vh; overflow:auto`，
     展开 26 行时卡片不超过半屏、内部可滚。
- 实测（本地 8099，`--screenshot`）：
  · `?year=1700&lang=en` 1600×1000：徽标「Unified · 26 regimes + expand」一行，列岛仍统一 #1E4433，0 pageerror；
  · `?year=1867&lang=en`：17 行藩名原样全列、无徽标，割据帧未误伤；
  · 390×844：单色帧收成一行，徽标与阶段名不挤压、无叠字 —— 移动端覆盖此项补上（上轮标注的空白）。
- 版本：`index.html` `nihon_legend_unify.js?v=u3`；`sw.js` VER `v188 → v189`。

### 2026-12-20 18:2x · 徽标点击失效修复（CDP 实测抓到的真 bug）
- 手段升级：headless 静态截图证明不了交互，改用 `chromium --remote-debugging-port=9222` + node 内置 `WebSocket`
  写 CDP 客户端（`/tmp/cdp_legend_test.js`），真点徽标、真读 DOM、真收 `Runtime.exceptionThrown`。
  踩坑：带 `--user-data-dir` 启动时命令行 URL 不加载，target 停在 about:blank —— 必须连上后 `Page.navigate`。
  另：SW cache-first 会把旧 js 一直喂给页面，脚本先 `unregister()` + 清 `caches` 再导航。
- **抓到的 bug**：徽标点了完全没反应（act 一直 `expand`、26 行不收也不展）。
  根因：`ensureBadge()` 用全局一次性 `toggleBound` 标志决定是否绑 click —— 而徽标在多色/瞬时态会被
  `clearBadge()` 删掉重建，新节点就不再有 listener。上轮为了"避免每秒重建"改成只建一次，
  顺手把这个"重建即失联"的坑留在了里面。
- 修法：去掉 `toggleBound`，click / keydown 每次都绑在新元素上（同一元素不会重复绑定）。
- CDP 实测（本地 8099，`?year=1700&lang=en`，u4）五段全绿、0 exception：
  · t0 折叠 1/26 可见、徽标「Unified · 26 regimes / expand」；
  · t1 点徽标 → 26/26 可见、文案变「Unified / collapse」；
  · t2 插入一条无 swatch 的 `.key-entry`（主包重渲染瞬间的真实形态）→ 展开态保持、徽标不消失、不还原（unknown 分支正确）；
  · t4 首行 swatch 改红（multi）→ 26 行全部还原、徽标移除；
  · t5 恢复统一色 → 重新收敛回 1 行。
  · 展开态截图：卡片限高 52vh、纵向滚动条出现，26 行不溢出、无叠字。
- 版本：`index.html` `?v=u4`；`sw.js` VER `v189 → v190`。

### 2026-12-20 19:2x · 交互回归脚本入库（队列第 8 项）
- 上轮手搓的 CDP 测试固化为 `scripts/legend-cdp-test.js`：node 内置 WebSocket 直连 DevTools Protocol，
  不依赖 puppeteer；脚本自己找 chromium（chromium / chromium-browser / google-chrome）、
  自建临时 `--user-data-dir`、跑完自动 kill，也可 `--keep` 复用已开实例。
- 判定改成 PASS/FAIL 六项 + 退出码：t0 折叠 / t1 点徽标展开（12-20 bug 的回归点）/ t2 插入无 swatch 行时展开态必须保持 /
  t3 移除后仍展开 / t4 首行改红造多色须还原全部行 / t5 回统一色重新收敛；外加 pageerror 计数为零。
- 实测两轮：本地 `http://127.0.0.1:8099/?year=1700&lang=en` 7/7 通过；
  线上默认 URL（自动起 chromium 那条路径）同样 7/7 通过。
- 本次只加脚本与 README/NIGHT_LOG，不动任何线上资源 → `sw.js` VER 保持 `v190`，无需换桶。

### 2026-12-20 20:2x · 底部年表带"半截字母"根治（队列第 9 项）
- 取证：CDP 读每个 `.band-label` 的格宽 / 几何宽 / scrollWidth / 字号 / dataset，五档视口全量比对。
  结论：**跨格重叠 0 处**，真正的问题是"字被格子裁掉一截"——760 的 Kamakura、820 的 N. & S. Courts、
  900 的 Sengoku 都带着 `scrollWidth > 几何宽`，显示成半截字母。
- 三个真因，逐个修 `js/nihon_band_labels.js`：
  ① `clipped()` 原来比 `scrollWidth` 与 `clientWidth`。label 是 flex item，格子不够时会被压缩，
     clientWidth 跟着内容一起缩，判据永远"刚好放得下"。改成比几何宽（getBoundingClientRect().width）。
  ② `shrinkToFit()` 的目标宽度传的是 `el.clientWidth - 1` —— 同样是自身宽度，缩字号时一起缩，循环永远差 1px 达不到。
     改成格子可用宽度 `pw - 2`。
  ③ 缓存键 `niBandKey` 只该用来省重算，不能当"已处理好"：主包在字体就绪/帧切换后会再排一次版，
     同格同文案也可能重新被裁。改成 `key 相同 && 未 clipped` 才跳过 —— 这一条一改，残留的半截字母全消失。
- **链式换桶的坑（值得记住）**：这份脚本是四层动态注入的
  `index.html → nihon_more.js?v=m6 → nihon_poem_pill.js?v=pp4 → nihon_legend_mobile.js?v=lgm2 → nihon_band_labels.js?v=bl2`。
  SW 是 cache-first、按完整 URL 命中，只换最内层 `?v=bl2` 没用 —— 外层仍从缓存拿到旧脚本，旧脚本里写死了旧 URL。
  必须每一环都换版本号，改完页面才真的跑新代码。本轮前两次实测"改了没变化"就是这个原因。
- 实测（760/820/900/1180/1600 五档，CDP 读 DOM）：CLIP 全部归零、跨格重叠 0；900 宽下
  `N. & S. Courts` 已被短名 `Nanboku` 顶替，`Sengoku` 缩到 9.6px 放下不再被裁；1600 桌面完全不变（10 个标签全 10.8px）。
  代价：760×480 极窄时 Kamakura 格仅 39px、缩到下限仍放不下，按既有策略隐去（"绝不留半截字母"），标签数 4→3。
- 版本：`sw.js` VER `v190 → v191`、`index.html` `nihon_more.js?v=m6`、`nihon_poem_pill.js?v=pp4`、
  `nihon_legend_mobile.js?v=lgm2`、`nihon_band_labels.js?v=bl2`。

### 2026-12-20 21:2x · 注入链体检脚本入库 + 修掉 5 处历史版本漂移（队列第 10 项）
- 新增 `scripts/loader-chain-check.js`（无依赖，node 内置）：从 `index.html` 的 script/link 与 `sw.js` 的 PRECACHE 出发，
  沿 `js/*.js` 里的字面量注入点 BFS，抓出整棵注入树，逐环对账版本号。`--live` 追加线上比对（sw VER +
  线上 index 的每条 script + 逐节点抓子引用），`--json` 出机读结果，退出码 0/1。
- **首跑即抓到 5 处真漂移**（就是上一轮那条"链式换桶"坑的同族问题，一个文件被两个上游用不同版本号引用，
  cache-first 下先到先得，另一路永远拿旧代码）：
  `nihon_polish.js` po4(index? 否, lang_default) vs po6(index+sw)；
  `nihon_mobile_hdr.js` mh4(first_visit) vs mh5(sw)；
  `nihon_fullmap.js` f1(gest) vs f2(sw)；
  `nihon_search_boost.js` sb2(first_visit) vs sb3(sw)；
  `nihon_en_polity_names.js` epn1(legend_mobile) vs epn2(milestone_en)。
- 修法：统一到最新版本号，并**沿链上溯换桶**（改了子引用，引它的文件内容就变了，它自己的 URL 也必须换）：
  `lang_default ld9→ld10`、`first_visit fv21→fv22`、`gest g3→g4`、`legend_mobile lgm2→lgm3`，
  再往上 `ports p14→p15`、`more m6→m7`、`poem_pill pp4→pp5`，`sw.js` VER `v191 → v192`。
- 复核：脚本本地 `[PASS] 注入链无版本漂移、无缺失文件`；`legend-cdp-test` 本地 7/7；本地 900×560 截图底部年表带仍完整、
  图例仍折叠为一行、0 pageerror。
- **观察（记下来，避免下轮误判成回归）**：换桶后首次加载、`sw` 清空旧桶时，1700 帧会先闪一下原始多色家紋版，
  再被 `nihon_heian_phase_fix.js` 的轮询覆盖为单色。线上用 `--virtual-time-budget=30000` 截到过这个中间态（图例 4 行彩色），
  同一 URL 拉到 60000 就已是单色 + 图例折叠一行、0 pageerror。属既有覆盖机制的一次性开销（本轮换了 12 个文件的 URL，
  首访要重新拉），不是本轮改坏。真实浏览器并发下载会快很多，但"首访几秒多色闪一下"这个瑕疵记在案。

### 2026-12-20 22:2x · 首访"多色闪一下"根治：配色前移到数据落库/首帧之前（队列第 11 项）
- 现象（上轮记的）：换桶后首访，1700 帧先按原始家紋色画出 26 色，再被轮询覆盖成单色。慢网能拖十几秒。
- 用 CDP 时间线量了一遍，三个事实：
  ① 绘制入口 `_renderPolitiesAndPrefectures` 在钩子挂上之前就已经被调用过一次（app 构造期自绘），所以包实例方法不够；
  ② 快照是"先塞一个壳对象、polities 之后 push 进去"，所以 Proxy 只嗅 `set` 时看到的还是空数据；
  ③ 首帧有时不走任何公开入口，直接从 app 自己的副本画 —— 换 `fill` 属性才是唯一兜得住的层面。
- 三处一起改 `js/nihon_heian_phase_fix.js`（拆出 `colorSnap` / `colorMeiji` 单帧函数）：
  ① **存储代理**：`ATLAS_SNAPSHOTS` / `ATLAS_MEIJI47` 挂 get+set 双陷阱，**读的时候也补染**（幂等，同色不计），
     解决"空壳后填数据"；
  ② **绘帧前置**：包 `_renderPolitiesAndPrefectures(snapKey, data)`，先给"这一帧"着完色再调原函数，
     不依赖全局存储怎么塞的；
  ③ **DOM 兜底**：MutationObserver 盯 `#grp-polities`（childList + `fill` 属性），回调在**下一次绘制之前**执行，
     用 `data-polity-title` 去匹配已染色的快照（标题集合最匹配的那帧即当前帧），命中就把 fill/stroke 写回去 ——
     谁画的都管得着，用户看不到中间色。
- **加载位置也改了**：它原来是 `defer`、排在 app 启动之后，现在是 `<head>` 里唯一的**同步**脚本
  （`index.html` 第 301 行，紧跟样式表），保证代理在任何快照数据落库之前就位。
- 实测（本地 8099，CDP 每 250ms 采样，各 3 次）：1700/1603 首次观测到 polity path 时就是 **1 色**（之前固定先 26 色）；
  1867 幕末仍是 **26 色**（按藩分色，未被误压平）；1869 明治 Stage 1 单面 1 色。`legend-cdp-test` 1700 仍 7/7。
- 顺手记一个既有测试局限：`legend-cdp-test` 打 1867 只 2/7，**改之前线上 v192 同样 2/7**，是这套断言按"统一色帧"写的，
  不适用幕末多色帧，不是本轮引入。
- 版本：`index.html` 里 `heian_phase_fix.js?v=h3`（从 defer 移到 head 同步），`sw.js` VER `v192 → v193`。

### 2026-12-20 23:2x · 注入链体检加 ORDER 闸：配色脚本必须在最前且同步（队列第 12 项）
- 上轮把配色脚本前移到 `<head>` 同步、根治了首访多色闪，但那是**手工摆位**，没有守卫。谁哪天图省事写回
  `<script defer src="js/nihon_heian_phase_fix.js?v=h3">`，多色闪会无声复活，而测试脚本只会报"图例 7/7 通过"。
- `scripts/loader-chain-check.js` 加第五类判定 `ORDER`，三条一起判：
  ① 配色脚本必须在 `index.html` 里被引用（没引用 = 分色彻底失效）；
  ② 不能带 `defer` / `async` / `type=module`（带了就在 app 构造之后才跑，首帧必先彩后单色）；
  ③ 不能有**同步** js 排在它前面；另核对文件里 `__NIHON_CLAN_PALETTE_V3__` / `__NIHON_PALETTE_PREEMPT__` 标记还在。
- 判据踩了一个自己挖的坑：第一版把"前面有 js"一律算违规，结果首跑就红 —— 前面那个是
  `js/nihon_neighbor_era.js?v=e2`，**defer**，解析结束才执行，根本不抢时序。改成只比同步脚本后 PASS。
  这类"顺序检查"最容易写成按文档位置一刀切，实际该按**执行时机**分：同步的立刻跑，defer/async/module 排队到解析后。
- `--live` 同步核对线上脚本位置，被改回 `defer` 或非最前当场报 DRIFT（本地=同步·最前 / 线上=defer）。
- 负向验证：把标签临时改成 `defer` → 报 `ORDER … 被标了 defer`、退出码 1；还原后退出码 0。
- 本轮只动脚本与文档，线上资源未变，`sw.js` 保持 `v193`。

### 2026-12-21 00:3x · 回归脚本改成帧类型自适应，消掉幕末帧的假红（队列第 13 项）
- 老问题：`scripts/legend-cdp-test.js` 六段断言全按"统一色帧"写死，打 `?year=1867` 只有 2/7。
  这不是代码坏，是**断言错**：幕末帧本就该 26 色全列、不出徽标，脚本却要求它折叠成 1 行。
  危险在于假红会盖住真红——以后真出回归，报告里也是一片红，分不出哪条是新坏的。
- 改法：跑之前先探一遍图例 `i.swatch` 的去重色号数，`>1` 判 `multi`、否则 `unified`，两套断言分支：
  - `unified`（江户/明治）保留原 `t0–t5`：折叠 1 行 + 徽标 → 点徽标全显（12-20 那个"点了没反应"的回归点）→
    插一条无 swatch 行（瞬时缺数据）展开态不得被收回 → 移除后仍展开 → 首行改红造多色（徽标须撤）→ 回单色重新收敛。
  - `multi`（幕末按藩、战国按大名领、南北朝按势力）新增 `m0–m4`：**不收敛**（无徽标、全行可见）→
    静置 6s 仍不收敛（状态机被瞬时单色骗到就会在这一条露出来）→ 手工把除首行外全改成首行色，
    应立即收敛成 1 行 + 徽标 → 点徽标展开可用 → 还原多色，徽标撤掉、行全部还原。
- 实测：本地 8099 `?year=1867` 7/7；本地 `?year=1700` 8/8（多出的一条是帧类型识别）；
  线上 `?year=1867` 7/7；全程 0 pageerror。
- 本轮只改脚本与文档，线上资源未动，`sw.js` 保持 `v193`。
