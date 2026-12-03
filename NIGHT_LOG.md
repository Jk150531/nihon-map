# 夜间作业日志（大和物语 · nihon-map）

每轮只推进一项，做完划一项。

## 队列
1. [x] 背景音乐：12 曲实时合成已就位（ja12 起）→ ja17 补齐“音量控制 + 开关/曲目记忆”
2. [ ] 近现代图层按势力/割据分色（统一王朝单色、割据期分势力）
3. [ ] 英文模式近畿国府拉丁字标签避让
4. [ ] 移动端 SVG 上下各 125px 留白
5. [ ] cap-hint 教学气泡遮挡「東京」标签
6. [ ] corridors 图层空数据（无街道/关所数据则隐藏开关）

## 记录

### 2026-12-04 00:20 · ja17
- 改动：`js/nihon_gagaku.js` —— 新增 `setVolume()`、音量滑杆 `#gagaku-vol`（0–100，仅播放时出现，挂在 music-pill-group 胶囊内，样式由 JS 自带，不依赖 style.css）。
- `localStorage` 三个键：`nihon_gagaku_vol_v1`（音量）、`nihon_gagaku_track_v1`（当前曲目）、`nihon_gagaku_on_v1`（上次是否开着；开着则等用户第一次点击页面后自动续播，符合浏览器手势限制）。
- `ramp()` 起手即按 vol 缩放；拖动滑杆按 `lastLevel*vol` 平滑过渡 0.3s，不跳音。滑杆拉到 0 时音频仍在跑但静音，不重建音频图。
- 对外新增 `atlasApp.setMusicVolume(pct)` / `getMusicVolume()` / `getMusicTrack()`。
- 未改 `index.html`：`nihon_gagaku.js` 文件名不变，Pages 缓存过期后自动生效；如需立刻见到，强刷一次（Ctrl+F5）。
- 剩余：曲目已是 12 首，若要“更多”，下一轮加新曲参数（廉価：平安女流歌谣、能乐谣曲、薩摩琵琶）。
