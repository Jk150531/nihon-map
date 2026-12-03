# 夜间作业日志（大和物语 · nihon-map）

每轮只推进一项，按队列顺序，做完划一项。

## 队列
1. [x] 背景音乐：12 曲实时合成已就位（ja12 起）→ 本轮补齐“音量控制 + 开关/曲目记忆”（ja17）
2. [ ] 近现代图层按势力/割据分色（统一王朝单色、割据期分势力）
3. [ ] 英文模式近畿国府拉丁字标签避让（排查中，未改代码）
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
- 缓存：`index.html` 里 `nihon_gagaku.js?v=ja15`；CSS 追加 `.gagaku-vol-wrap/.gagaku-vol`。
- 剩余：曲目数已是 12，若还想“更多”，需加新曲（合成参数），列入下一轮候选。

### 2026-12-04 01:0x · ja18
- 改动：js/nihon_loreclean.js 追加 `hideEmptyCorridors()`。`window.CORRIDOR_DATA` 为空数组时
  取消 `#chk-corridors` 勾选、派发 change、隐藏对应 `.layer-chip` 并打 `data-empty-layer=1`；3 次重试防时序，数据非空不动。

### 2026-12-04 03:5x · ja19
- 改动：js/nihon_loreclean.js 追加 `__NIHON_MFILL__` 模块。390×844 实测 camera 653×700（比 0.933）vs 视口 390×687（比 0.568），
  按宽适配后仅 418px 高 → 上下各 134px 空带。改为画幅比视口宽时按视口比重算宽度并 `_applyCamera(true)` 纵向顶满；
  放大封顶 1.8x、仅 ≤900px 生效、用户操作后不接管、`resetCamera` 复位。
- 实测：手机填充率 0.61 → 1.00；桌面 1440×900 相机 600×646 未动；无 pageerror；线上复测 fill=1.00。
- commit：fb90cf6

### 2026-12-04 04:5x · 第 3 项（英文近畿国府拉丁字标签）· 未改代码
- 已验证：`applyLocale()` 无参，须先置 `atlasApp.locale='en'` 再调用；EN 下 `document.documentElement.lang='en'` 生效。
- 卡点：该本地 harness 无「按时代跳转」的稳定入口——`dynastyIdx` 直接赋值后调 `_renderDynasty()` 报
  `Cannot read properties of undefined (reading 'tint')`；`#act-step-next` 每次只推进年内刻度（6 次点击仍停在 idx 0/1）。
  因此拿不到战国/安土这种「国府标签密集」的帧，无法观察近畿拉丁字是否粘连。本轮**未改代码**，
  避免上线未看图确认的避让改动（改完必须自己看图这一条优先）。
- 代码层发现：`js/nihon_labelcull.js` 第 100/108 行使用 `elite` 早于第 109 行声明（var 提升 → undefined），
  使 44–52 个标签这一档的 `md`/`pad` 永走非 elite 分支（EN 下 md=49 而非 53）。属真实缺陷，列入下一轮，
  前提是先能跳到密标签帧再验。
