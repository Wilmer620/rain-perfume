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
