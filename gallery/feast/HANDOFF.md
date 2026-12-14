# HANDOFF — 灵感盛宴 · 六款香气档案

## 状态
- 阶段完成：桌面端六款常规产品与中央典藏产品聚焦档案已实现并自检。
- 分支：`codex/feast-night-banquet`。
- 范围未扩大：不接入总馆、不做移动端、不加入“重力井”。

## 内容与交互
- 点击任一香水瓶或主题面具立即打开聚焦层；无需等待揭幕或转正动画。
- 香水产品区域不会启动宴席拖拽，避免正常点击被吞掉；宴席空白区域仍可拖拽。
- 聚焦层展示：序号/总数、中文名、完整英文名、完整叙事、前中后调、瓶身艺术、四条香料解析。
- 中央典藏 `Tonight, Only I Remain / 今夜唯我` 同样可点击，展示叙事、香调金字塔、香料解析与瓶身艺术。
- 关闭按钮和 Escape 均返回宴席，并恢复原角度与运动状态。
- 六款名称和香气正文逐字来自 `C:/Users/Ara/rain-website/perfume/{face,gone,wait,bliss,stay,decree}.html`。
- 瓶身艺术字段因详情页无此段，逐字来自官方 `C:/Users/Ara/rain-website/perfume-bottle-design.md`。

## 产物
- `index.html`：完整档案语义结构与 dialog 属性。
- `feast.css`：桌面双栏聚焦布局、叙事/金字塔/瓶身艺术/香料区。
- `feast.js`：`buildDossierView` 与六款详情渲染。
- `feast-data.js`、`work/export-feast-data.py`：六款瓶身艺术权威数据。
- `tests/feast-product-dossier*.test.mjs`：权威文案、投影、页面、布局测试。
- `tests/feast-browser-cleanliness.test.mjs`：本地运行无 favicon 404。
- `work/qa/product-dossiers/`：六款 1440×900 浏览器截图。
- `work/qa/product-dossiers-contact-sheet.png`：六款桌面 QA 拼图。

## 验证
- 全量 Node 测试：33/33 通过，0 失败。
- JavaScript 语法检查与资产校验：通过。
- Playwright 1440×900：六款瓶身均立即打开对应详情（最慢 149ms），面具点击正确，退出正常。
- 典藏针对性浏览器自检：135ms 打开，名称、三段香调、4 条解析和瓶身艺术正确。
- 六款正文 `scrollHeight === clientHeight`；页面无横向溢出。
- 浏览器控制台：0 error / 0 warning。
- 拼图元数据：1440×664、4 通道 RGBA；人工拼图审查通过。

## 下一步
- 等待用户在新任务中决定视觉验收或合并；不自动开始下一阶段。
