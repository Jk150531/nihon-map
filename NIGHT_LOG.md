# 夜间作业日志（大和物语 · nihon-map）

每轮只推进一项，按队列顺序，做完划一项。

## 队列
1. [x] 背景音乐：12 曲实时合成（ja12 起）→ ja17 补齐音量控制 + 开关/曲目记忆
2. [ ] 近现代图层按势力/割据分色（统一王朝单色、割据期分势力）
3. [ ] 英文模式近畿国府拉丁字标签避让（ja11 起英文判交留白已加倍，仍待实测）
4. [x] 移动端 SVG 上下各 ~125px 留白 → ja19 顶满
5. [x] cap-hint 教学气泡遮挡「東京」→ ja11 已整体隐藏（`#grp-settlements .cap-hint-* { display:none }`）
6. [x] corridors 图层空数据 → ja18 隐藏「山川关隘」勾选片 + ja12 隐藏空图例

## 记录

### 2026-12-04 00:1x · ja17
- 改动：js/nihon_gagaku.js —— `setVolume()`、音量滑杆 `#gagaku-vol`（0–100，仅播放时出现）、
  `localStorage` 三键：`nihon_gagaku_vol_v1` / `_track_v1` / `_on_v1`（开着则首次点击页面后续播）。
- ramp() 起手按 vol 缩放；拖动滑杆按 `lastLevel*vol` 平滑 0.3s。
- 对外 `atlasApp.setMusicVolume(pct) / getMusicVolume() / getMusicTrack()`。

### 2026-12-04 02:2x · ja18（队列第 6 项）
- `js/nihon_override.js` 第 105 行 `window.CORRIDOR_DATA = []`——日本分支确无街道/关所数据，
  「山川关隘」点了不出东西。只改 `js/nihon_loreclean.js`（866B→2012B）：`hideEmptyCorridors()`
  在 `CORRIDOR_DATA` 为空时取消勾选 + `change` 事件 + 隐藏 chip + `data-empty-layer=1`；3 次重试防时序；
  数据非空则不动（将来补数据自动恢复显示）。
- 线上核验：`js/nihon_loreclean.js` 200 且含 `hideEmptyCorridors`×3、`data-empty-layer`×1；站点 200。
- commit `3bb2881`。

### 2026-12-04 03:5x · ja19（队列第 4 项）
- 实测成因（本机 chromium 390×844 真机尺寸）：相机 `{x:173,y:0,w:653,h:700}`（比 0.933），
  视口 390×687（比 0.568）→ 按宽适配后渲染高仅 418px，**上下各 134px 空带**，正是用户说的 125px。
- 改动：js/nihon_loreclean.js（2012B→4904B）追加 `__NIHON_MFILL__` 模块：
  当 `camAr = camera.w/h > 视口比 + 0.04` 时，按视口比重算宽度 `nw = h*ar`、保持中心，
  调 `_applyCamera(true)` 纵向顶满；放大比封顶 1.8x（防窄屏裁两侧过多）；<=900px 才生效。
- 防抢用户：`pointerdown/wheel/touchmove` 置 userMoved，一旦手动拖/缩就不接管；`resetCamera` 复位时清标记。
  900ms 看门狗只在“画幅比视口宽”时介入，已顶满即空转（无抖动）。
- 本地实测（chromium 390×844 / 1440×900 / 768）：
  手机态 camera 变 397.4×700，填充率 1.00（原 0.61）；桌面 1099×750 相机 600×646 未动；
  三时代切换后填充率仍 1.00，无 pageerror；标签 `culled` 10 个、可见 9 个，未见叠字。
- 未做：`index.html` 该脚本仍是 `?v=n51`，缓存到期生效，强刷可立刻见。
- 下一轮建议：第 2 项（势力/割据分色）——需先定边界口径（令制国 vs 藩领），建议用令制国做底、势力色做面。
