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

## 人物档案

- `js/nihon_people.js`：168 位日本人物（倭・古墳 250 → 明治 1912），覆盖 10 断代：
  wa 10 / asuka 9 / nara 9 / heian 21 / kamakura 11 / nanbokucho 13 / sengoku 22 / azuchi 11 / nihon 38 / meiji 24。
- 生成器 `_tools\build_people_nihon.py`，改人物直接改该脚本重跑，会同时写入 `_dist` 与 `_site_atlas`。

## 标签避让

- `js/nihon_labelcull.js`：冲突标签先横向外移并画引线（`#grp-leaders`），挪不开才隐藏（悬停可从 `is-label-culled` 显形）。
- 47 府县帧（`labels.length` 44–52）在整岛视距下只保留 15 个地方代表县名（`MEIJI_KEEP`），缩放后 `is-zoomed-cities` 全显。
