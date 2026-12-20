# 日本令制国 · 倭国至明治历史地图

交互式日本历史地图时间轴（公元 250 年倭国古坟时代 → 1912 年明治终结），十个断代、三十一帧。

## 内容

- **10 个断代 / 31 帧**：古坟（250）· 飞鸟（592）· 奈良（710）· 平安（794）· 镰仓（1185）· 南北朝（1336）· 战国（1467）· 安土桃山（1573）· 江户（1603）· 明治（1868）
- **五畿七道 85 令制国**：畿内、东海、东山、北陆、山阳、山阴、南海、西海诸道，含虾夷地十一国与琉球
- **明治 47 都道府县**：明治二十二年（1889）府县界
- **地形晕渲底图**（AWS Terrain Tiles 合成，5000×5461 墨卡托）
- **85 国国府点位**、21 条主要河川、14 处湖泊
- **日本年号时间轴**（645 大化 → 1912 明治，236 条）
- **俳句接句**（24 首，松尾芭蕉、正冈子规、小林一茶等）与**雅乐合成器**（越天楽、青海波、平調）

## 技术

单页静态站：`index.html` + `js/` + `css/` + `assets/`，无构建、无后端，直接托管于 GitHub Pages。
前端框架参考 [DeanChensj / jiangshan-map](https://github.com/DeanChensj/jiangshan-map)（GNU GPL-3.0），本站以 GPL-3.0 发布。

## 数据来源与许可

- **令制国界 / 旧郡界**：『旧国・旧郡境界データセット』（CODH 制作）「幕末明治地勢地図境界データ」（人間文化研究機構 制作）を加工。
  DOI: [10.20676/00000454](https://doi.org/10.20676/00000454)，许可 **CC BY-NC 4.0**（非商业使用，须署名；商业使用须另行取得人间文化研究机构授权）。
- **明治 47 都道府县**：地球地図日本（国土地理院 GSI），非营利使用须署名，营利使用须署名并向 GSI 报告。
- **地形高程**：AWS Open Data Terrain Tiles（SRTM / GMTED2010）。
- **年号表**：依《日本書紀》《続日本紀》《吾妻鏡》等史籍与维基百科年号一览整理。

所有边界为据史籍的示意性复原，不可用作权威或测绘依据。

## 本地运行

```bash
python -m http.server 8080
# 打开 http://127.0.0.1:8080/
```

## 发布与构建（_dist）

- `_dist` 即线上版本（本目录就是一个 git 仓库），构建产物同时同步到 `_site_atlas`（源码调试用，8912）。
- `github.com:443` 在本机长期被重置，`git push` 走不通；上线统一用 `_tools\push_api.py`（GitHub REST git tree：blob → tree(base_tree) → commit → PATCH ref）：
  `python _tools\push_api.py <repo_dir> <token_file> "<message>" <path...>`
  token 由 `git credential fill`（protocol=https / host=github.com）取出写入临时文件，用完删除。
- 推送后 Pages 约 40–50 秒生效；CDN 可能缓存 `index.html`，验证时带 `?cb=随机串`。

## 三语切换（ja）

- 语言按钮 `#act-locale` 三态循环：簡体字 → English → 日本語（`js/nihon_ja.js` 劫持 capture 事件）。
- 日文字典 `js/i18n_ja.js` 定义 `window.JA_LOCALE`（strings / dynasties / milestones / corridors / dict），结构与 `window.EN_LOCALE` 一致。
- 日文模式复用 app 的 “en” 分支（`app.locale="en"` + `app.enLocale=JA_LOCALE`），因此样式走 `html[lang="ja"]`，`nihon_ja.js` 每 0.9s 把被 applyLocale 写回的 `lang="en"` 复位为 `ja`。
- URL 支持 `?lang=ja`；切回中文/英文时恢复原 `EN_LOCALE` 表。

### 三语覆盖范围

- **界面 strings**（53 键）：`EN_LOCALE.strings` / `JA_LOCALE.strings`，含 `brand_seal`、`hint`、图层名、图例标题等。
- **断代 10 条**：`dynasties`（zh / en / ja 各一份，含 capital 与 desc）。
- **31 帧阶段标题**：数据里 `caption` 走 `app.trTerm()` 查 `dict`，`i18n_dict.js` 与 `i18n_ja.js` 的 `dict` 各有 29 条「庆长八年 · 幕府开幕」类映射（英文 `1603 · Edo Shogunate Opens` / 日文 `慶長八年・幕府開幕`）。
- **年号**：`js/nihon_era.js` 按 `documentElement` 的 `data-locale` 输出 —— 中文「庆长8年」、日文「慶長8年」、英文「Era Year 8」；645 年前输出 Kofun / Asuka period。
- **搜索框与页脚**：`#inp-map-search` 的 placeholder / aria-label、`details.disclaimer-box summary`、`#txt-disclaimer` 在 `nihon_ja.js` 的 `setMode()` 里按语种改写。
- **英/日模式下隐藏中文长注**：`#map-key .key-note` 与 `#phase-lower .pl-note` 是数据来源说明（56 条中文长句），`html[lang="en"|"ja"]` 下 `display:none`，避免中西混排（CSS 末尾）。

## 人物档案

- `js/nihon_people.js`：168 位日本人物（倭・古墳 250 → 明治 1912），覆盖 10 断代：
  wa 10 / asuka 9 / nara 9 / heian 21 / kamakura 11 / nanbokucho 13 / sengoku 22 / azuchi 11 / nihon 38 / meiji 24。
- 生成器 `_tools\build_people_nihon.py`，改人物直接改该脚本重跑，会同时写入 `_dist` 与 `_site_atlas`。

## 标签避让

`js/nihon_labelcull.js` 是自建的避让模块（日本列岛窄幅，85 国 / 47 府县必然挤团）：

- **同一套判定管两级标签**：先贪心保留国名（`#grp-polities text.polity-caption`），再对国府名（`#grp-settlements text`）做同距判定，挤不下即隐藏；两级共用 `kept` 列表，不会互相压字。
- **冲突标签就近挪位**：国名冲突时按 `shiftWithLeader()` 的 16 个方向/步距候选，先水平移到海上、再上下错位，成功则画虚线引线（`#grp-leaders .label-leader`）；16 个候选都不行才 `visibility:hidden`（加 `.is-label-culled`，悬停 120ms 后仍可显形）。
- **间距阈值**：`MIN_DIST = 38`（85 国帧因标签多为 2–4 字，取 38 已可读，取 44 会让中部整片空白）；47 府县精英帧 `DENSE_DIST = 44`。
- **47 府县帧只留 15 个地方代表**（`MEIJI_KEEP`：北海道／青森／岩手／宮城／秋田／山形／新潟／長野／石川／静岡／愛知／広島／岡山／福岡／熊本／鹿児島／東京／大阪／京都，含简体写法兼容），不在名单即隐藏。
- 缩放（`#atlas-svg.is-zoomed-cities`）时不再避让，国府名全显。
- `patch(app._applyCamera)` 置 `lastSig=""` 强制重算；`setInterval(cull, 700)` 兜底，`sig()` 用标签数 + 抽样坐标做指纹避免无谓重排。

## 语言切换（三语）

- 右上角 `#act-locale` 是**下拉菜单**：点一下弹出三行（简体中文 / English / 日本語），选中即切换并收起；繁体入口 `#act-locale-hant` 已隐藏，中文只保留简体。
- 按钮文字由子节点 `#lbl-locale` 更新（简 / EN / 日）；**不要用 `textContent` 覆盖按钮**——会摧毁 `#lbl-locale` 导致按钮变空、看起来"切了就回不去"（历史 bug 根因）。
- `js/nihon_ja.js` 负责菜单、日文阶段条（「第 N/M 期」）、日文图例词（`Strategic Passes → 名所・関所`）、placeholder 与页脚；`js/i18n_ja.js` 的 `dict` 必须非空，否则会被英文词表覆盖。
- 切语言后标签宽度会变，避让需重算：`sig()` 指纹里已加入 `documentElement.lang`，否则沿用旧 `lastSig` 直接 return，标签按旧语言间距摆放会重新叠字。

## 标签避让补充（l76）

- **按语言取留白**：英文罗马字更宽，`md` 取 `MIN_DIST + 11`、国府判交留白 `spX = 7 / spY = 4`；中文/日文仍用 `spX = 3 / spY = 2`。
- **教学气泡已隐藏**：`#grp-settlements .cap-hint-*`（"点按城池 · 阅两千年身世"）在窄岛图上必压近畿/关东标签，`css/style.css` 末尾 `display:none !important`，说明改由侧栏与顶部工具栏承担。

## 和楽十二曲（音乐）

`js/nihon_gagaku.js` 是 Web Audio 实时合成，零外部音频、零版权素材。十二曲分三类：

- **雅楽六**：越天楽（律旋）／青海波（呂旋）／平調／迦陵頻（急）／蘭陵王（破）／蘇合香（序）——笙的和音簇铺底＋篳篥旋律＋龍笛点缀＋太鼓。
- **近世四**：尺八 · 虚鈴（长音带滑、单音铺底）／箏 · 六段の調（拨弦短音）／三味線 · 長唄囃子（快速拨弦＋鼓）／神楽 · 太鼓と篠笛。
- **近代二**：軍楽 · 明治行進曲（方波＋定拍鼓点）／民謡 · 江差追分（自由长音）。

按钮 `#act-music` 起停，`#act-music-next` 换曲；`app.GUQIN_TRACKS = TRACKS`，曲名随中/英/日三语切换。

## 政治地图原则

- **统一即统一**：明治三帧不再按 47 县涂色。每帧只有 1 个 polity（明治政府／大日本帝国），47 县移入 `prefectures` 图层（`prefecture-boundary-mesh` 淡虚线＋悬浮高亮），图层可开关。图例只剩 1 项。
- **割据即割据**：江户五帧仍是幕藩体制的多色，但底色是令制国（85 国），说明里写明"藩领跨国、非精确藩界"，不把行政区冒充势力。
- 空图例项「名关雄隘」（corridors 无日本数据）已隐藏，不再占位。

## 史事 · 人物 · 时间轴（ja17–ja19）

- **史事 127 条**：js/nihon_events_extra.js 在 app 初始化前并入 window.DYNASTY_DATA，每断代 11–16 条（原 5–6 条）。按年排序、同 year+headline 自动去重，与既有同一年份条目不重复。
- **人物 230 位**：_tools/build_people_nihon.py 由数据表生成 js/nihon_people.js（原 168 位），覆盖 10 断代全员（倭/古墳 16、飛鳥 16、奈良 10、平安 35、鎌倉 16、南北朝 18、戦国 28、安土桃山 14、江戸 42、明治 34），写入 ATLAS_LORE_DATA.PERSON_PROFILES，搜索与侧栏可用。
- **时间轴 34 段**：nihon_events_extra.js 同时细分阶段（原 26 段），新增「古坟前期」「天平文化／奈良末」「摄关极盛」「执权确立」「观应扰乱」「战国前期」「殖产兴业」等段，底部断代条更密。
- **三语词条**：新增史事标题与站点写入 i18n_dict.js／i18n_ja.js 的 milestones 段（键为 断代:年份），阶段概述写入 dict 段；data-v-i18n 升到 nihonEN7。
- **音乐随机起播**：nihon_gagaku.js 的 idx 在加载时随机取 TRACKS 下标，换曲也改为随机不重复，不再固定从越天楽开始。

## 搜索（ja20）

- 搜索框支持人物、势力（政权）、令制国与府县地名、史事、年号/公元年、都城与名胜六类条目，中/英/日三语输入均可命中（含繁简与日文汉字别名）。
- 势力档案由 31 张快照的 polity 标题聚合生成（67 个政权），点击结果会跳到该政权在位的年份并打开右侧年表卡片。
- 令制国 85 + 明治 47 县由快照 prefectures 的几何质心生成地名表，可点击定位。
- 人物 230 位补了轨迹点（由史事反推，最多 4 站），点击后打开人物年表与地图标注。
- 空输入时给出日本专属示例（三人组、国府、人物），索引在页面启动后预热，不再停在「检索索引准备中」。

## 地形 · 水系真实化（ja22）

- **底图重制（v3）**：assets/nihon_relief_merc.webp（5000×5462）与 assets/nihon_relief.webp（5120×5593）由 _tools/gen_relief3.py 生成。使用含海底的合成 DEM（_data/nihon/dem_z8.npy），双光源晕渲（315°/38° 主光 + 70°/24° 补光），并按真实负高程做海底等深晕染与 120/400/1000/2500/5000 m 等深线，陆架、海沟、洋盆层次可辨。
- **湖沼烙色**：Biwa、霞ヶ浦、猪苗代、支笏、洞爺、田沢、十和田、浜名、宍道、中海、摩周、阿寒、サロマ、網走、能取等湖沼的 OSM 岸线直接烙进底图，湖面有独立水色与岸线，不再是陆色。
- **30 m 高清贴片**：_tools/build_srtm_tiles.py 从 SRTM 1″（30 m）生成三块贴片，按经纬度挂到 #grp-terrain-tiles（js/nihon_terrain_tiles.js）。贴片按墨卡托行距采样、与底图投影严格对齐，富士山锥体、放射状沟谷、山顶火口与雪帽均可见；另含日本アルプス、阿蘇カルデラ。
- **真实河川**：js/nihon_hydro.js 由 _tools/build_hydro_data.py 生成，18 条主河（利根/信濃/石狩/最上/北上/阿武隈/木曽/天竜/淀/筑後/荒川/大井/富士/天塩/十勝/釧路/球磨/雄物）中线取 OpenStreetMap，26 个湖沼岸线按名称精确提取，缺者沿用旧示意并降为次级线；湖沼按名称精确取自身岸线（避免 bbox 把邻湖并进来）。
- **样式**：湖面矢量叠加调淡至 0.30 透明（底图已烙水色），湖岸描边保留；河川分 trunk/major/med/minor 四级，带米色 casing，ector-effect: non-scaling-stroke 保证任意缩放线宽稳定。


## 回归脚本：图例收敛的交互测试（2026-12-20）

- `node scripts/legend-cdp-test.js`：一条命令跑完 `js/nihon_legend_unify.js` 的六段交互回归，退出码 0/1 可直接进 CI。
- 默认测线上 `?year=1700&lang=en`；`--url=` 可换本地 `http://127.0.0.1:8099/?year=1700&lang=en`，`--port` 换调试端口，`--keep` 不杀进程。
- 覆盖面：折叠态 → 点徽标展开（**这条是 12-20 那个"点了没反应"bug 的回归点**）→ 插入无 swatch 的行模拟瞬时缺数据（展开态必须保持）→ 移除后仍展开 → 首行改红造多色（徽标须移除、全部行还原）→ 回到统一色重新收敛；全程统计 `Runtime.exceptionThrown` 与 console error。
- 实现要点：node 内置 `WebSocket` 直连 Chrome DevTools Protocol，没装 puppeteer；`--user-data-dir` 启动时命令行 URL 不加载，须连上后 `Page.navigate`；service worker 是 cache-first，脚本先 `unregister()` + 清 `caches` 再导航，否则测的是上一版 js。
- **帧类型自适应**（2026-12-21 加）：跑之前先数图例里 `i.swatch` 的去重色号，`>1` 判为割据多色帧、否则统一色帧，两套断言各走各的。
  - 统一帧 `t0–t5`（江户/明治，8 项）：折叠 1 行 + 徽标 → 点开全显 → 插无 swatch 行不收 → 移除仍展开 → 造多色撤徽标 → 回单色重新收敛。
  - 割据帧 `m0–m4`（幕末按藩、战国按大名领、南北朝按势力，7 项）：**不得收敛**（无徽标、全行可见）→ 静置 6s 仍不收敛（防被瞬时单色骗到的误收）→ 手工把行色统一后应立即收敛 → 展开可用 → 还原多色后徽标撤干净。
  - 之前只有统一帧那套，打 `?year=1867` 只 2/7，是**假红**——真回归也会被这条假红糊住。现已 1867 本地/线上各 7/7、1700 本地 8/8。

## 体检脚本：注入链版本号对账（2026-12-20）

- `node scripts/loader-chain-check.js`：把整棵 script 注入树（`index.html` → `sw.js` PRECACHE → 逐层 `js/*.js` 里的字面量注入）抓出来逐环对账，输出树形结构 + 判定，退出码 0/1。
- 报四类：`DRIFT` 同一文件出现两个版本号（cache-first 下必有一方拿旧代码，正是 12-20 年表带"改了没变化"的根因类）、`MISSING` 引用了不存在的文件、`WARN` 版本号为变量拼接无法静态核对、`INFO` `js/` 下无字面量引用的文件（死文件或动态拼接，备查）。
- `--live` 再加线上比对：`sw.js` 的 `VER`、线上 `index.html` 每条 script 的版本号与本地是否一致，并逐个链节点抓线上文件确认子引用是否真的换了桶；`--json` 出机读结果。
- 本脚本首跑就抓出 5 处历史漂移（`po4→po6`、`mh4→mh5`、`f1→f2`、`sb2→sb3`、`epn1→epn2`），已按"统一到最新版本号、并沿链上溯换桶"修掉。
- 第五类判定 `ORDER`（2026-12-20 加）：配色脚本 `js/nihon_heian_phase_fix.js` 必须**同步加载**（不带 `defer`/`async`/`type=module`）且**排在所有其它同步 js 之前**，文件里还得有 `__NIHON_CLAN_PALETTE_V3__` / `__NIHON_PALETTE_PREEMPT__` 标记。这条是防回退闸：它一旦挪回 `defer`，首访就会先按原始家紋色画出 26 色再被覆盖，"多色闪"立刻回来。判据只算同步脚本 —— `defer`/`async`/`module` 都在解析结束后才执行，排在它前面不影响时序（`nihon_neighbor_era.js` 就是 `defer`，不算违规）。`--live` 会同步核线上的脚本位置，被改回去当场报 FAIL。已用"临时把标签改成 `defer` → 报 ORDER FAIL → 还原"做过负向验证。
