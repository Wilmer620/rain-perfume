# HANDOFF

## 进度

- 状态：TASK_COMPLETE
- 中央典藏「着我之境」完整详情已完成并保持不变。
- 左侧典藏说明已改为「着我之境 / The World Through Me」。
- 七款普通香水详情均已增加前调、中调、尾调三行香调表。
- 香材原样读取对应 `perfume/*.html`；未改动这些来源文件。
- 未改动整体布局、光路、棱镜、焦散或现有进出场动效。

## 实现

- 普通产品继续复用既有详情面板和 `openDetail`。
- `PRODUCTS` 每项仅新增 `notes.top`、`notes.heart`、`notes.base`。
- 普通详情叙事下方显示三行香材；不显示来源页的氛围描述。
- 中央典藏继续使用 `openCollectorDetail`，完整内容、关闭方式及焦点返回保持原样。

## 产物

- 页面：`C:\Users\Ara\rain-website\gallery\world\index.html`
- 实现计划：`C:\Users\Ara\rain-website\docs\superpowers\plans\2026-08-16-world-fragrance-notes-table.md`
- 普通香水验收图：`C:\Users\Ara\rain-website\output\playwright\world-fragrance-notes-open.png`
- 典藏验收图：`C:\Users\Ara\rain-website\output\playwright\world-fragrance-notes-collector.png`
- 拼图：`C:\Users\Ara\rain-website\output\playwright\world-fragrance-notes-contact-sheet.png`

## 验证 / 下一步

- Playwright 1440×900：名称通过；七款香调与叙事 7/7 通过；典藏详情通过。
- 七款与典藏详情均无内容裁切；页面错误 0；控制台错误 0。
- 验收图尺寸：普通/典藏各 1440×900，拼图 1440×450。
- 下一步仅需用户验收，无待执行技术步骤。

## 2026-08-21 Read Audit

- 只读阅读入口：首页 `index.html`、系列展馆 `gallery/?entry=rain`、详情页 `perfume/blur.html`。
- 使用技能：Impeccable、Apple Design、Frontend Design、Web Interface Guidelines、Review Animations、Playwright。
- 体验结论：品牌叙事、暖米金视觉、雨意象与系列/详情/测香路径一致；这是体验型品牌站，不是标准电商首页。
- 浏览器证据：首页有 SVG `height="auto"` console error；详情页有 `/favicon.ico` 404。
- 只读发现：动态订阅失败仍显示成功；日记卡片为 click-only div；订阅输入缺少 label/name/autocomplete，异步消息缺少 aria-live；源码大量使用 `transition:all`，且缺少完整 focus-visible 覆盖。
- Impeccable detector 已运行，但因缺少 htmlparser2/css-select/css-tree/domutils 降级为 regex，结果为 undercount；side-tab/Inter/破折号命中包含品牌刻意设计的可能误报。
- 截图：`C:\Users\Ara\rain-website\output\playwright\rain-home-read.png`。
- 本轮未修改网站源代码；后续若修复，必须改 `build-final.py` 后重建产物。