# 夜间作业日志（大和物语 · nihon-map）

每轮只推进一项，按队列顺序，做完划一项。

## 队列
1. [x] 背景音乐：12 曲实时合成已就位（ja12 起）→ ja17 补齐“音量控制 + 开关/曲目记忆”
2. [ ] 近现代图层按势力/割据分色（统一王朝单色、割据期分势力）
3. [ ] 英文模式近畿国府拉丁字标签避让
4. [ ] 移动端 SVG 上下各 125px 留白
5. [ ] cap-hint 教学气泡遮挡「東京」标签
6. [x] corridors 图层空数据（无街道/关所数据则隐藏开关）

## 记录

### 2026-12-04 00:1x · ja17
- 改动：js/nihon_gagaku.js —— 新增 `setVolume()`、音量滑杆 `#gagaku-vol`（0–100，仅播放时出现，胶囊内）、
  `localStorage` 三个键：`nihon_gagaku_vol_v1`（音量）、`nihon_gagaku_track_v1`（当前曲目）、
  `nihon_gagaku_on_v1`（上次是否开着；开着则等用户第一次点击页面后自动续播，符合浏览器手势限制）。
- ramp() 起手即按 vol 缩放，拖动滑杆时按 `lastLevel*vol` 平滑过渡 0.3s，不会突然跳音。
- 对外新增 `atlasApp.setMusicVolume(pct)` / `getMusicVolume()` / `getMusicTrack()`。
- 缓存：`index.html` 里 `nihon_gagaku.js?v=ja15`；CSS 追加 `.gagaku-vol-wrap/.gagaku-vol`。
- 剩余：曲目数已是 12，若还想“更多”，需加新曲（合成参数），列入下一轮候选。

### 2026-12-04 02:2x · ja18（队列第 6 项）
- 背景：`js/nihon_override.js` 第 105 行 `window.CORRIDOR_DATA = []`——日本分支根本没有街道/关所数据，
  「山川关隘」这个勾选片点了也不出东西，与用户队列第 6 项一致。
- 改动：只动 `js/nihon_loreclean.js`（866B → 2012B，本就 app.js 之后加载的小补丁文件，改动面最小）：
  新增 `hideEmptyCorridors()`——`CORRIDOR_DATA` 为空数组时，取 `#chk-corridors` 的 `.layer-chip` 父节点，
  取消勾选并 `dispatchEvent('change')`，再 `display:none` + `aria-hidden` + `data-empty-layer=1`。
  带 3 次重试（DOMContentLoaded / 1.2s / 1.5s），防止 app.js 渲染时序把它又露出来。
  数据非空时函数直接 return false，不误伤（将来补了日本关所数据会自动恢复显示）。
- 校验：`node --check` 通过；线上 `js/nihon_loreclean.js` 已返回 200 且含 `hideEmptyCorridors` 与 `data-empty-layer`。
- 未做：index.html 里该脚本仍是 `?v=n51`，缓存到期后生效，用户强刷可立刻见。

## 队列进度
- 已完成 2/6（第 1、6 项）。
- 下一轮建议：第 4 项（移动端 125px 留白）——纯几何/样式，改动小、可截图核验；
  第 2 项（势力/割据分色）留给有完整数据核对时间的一轮，避免半成品上线。
