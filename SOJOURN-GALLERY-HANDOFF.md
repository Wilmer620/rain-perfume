# RAIN「驻足苦旅」展馆 · 精修交接

## 状态

- 本阶段已完成，实时地址：`http://localhost:3000/gallery/sojourn/`。
- 页眉已使用现有 `images/rain-logo.svg`；主命题为“雨 / 等待苦旅之中 / 驻足的人”。
- 入场整页及点击门槛已删除；页面加载即进入八站自动巡游。
- 水滴按 01→08 自动行走：800ms 入场、5400ms 阅读、1100ms 行进；到 08 后停止。
- 拖拽、键盘牵引、路径点击、松手吸附已移除；点击驿站聚焦会暂停，关闭后恢复。
- 左上留白已改为“旅途命题 + 当前章节 + 香调摘要”编辑栏。
- 典藏“我故臆想”位于路线画面中间偏上，独立于八站，含旧书页、金书脊、纸莎草和台灯光晕。

## 已落地

- 八站香调动效：雾/蚕丝、皮革结/香料籽、红线花瓣、玻璃竖雨、金裂光、车票茶汽墨晕、虹膜金瞳、日月微食相。
- “静止迁徙残影”作为走过站点的淡痕累积；“雨滴湿润显影”绑定水滴坐标和路线进度。
- 9 款聚焦详情均含序号、完整中英文名、官网叙事、完整前中尾调、瓶身艺术说明。
- 支持 `prefers-reduced-motion`；无远程 CSS/字体运行时依赖；仅实现桌面端。

## 代码

- `C:\Users\Ara\rain-website\gallery\sojourn\index.html`
- `C:\Users\Ara\rain-website\gallery\sojourn\sojourn.css`
- `C:\Users\Ara\rain-website\gallery\sojourn\sojourn.js`
- `C:\Users\Ara\rain-website\tests\sojourn-gallery.test.mjs`

## 验收产物

- 八站路线拼图：`C:\Users\Ara\Documents\ChatGPT\rain网站\outputs\sojourn-route-contact-sheet.png`
- 八款详情拼图：`C:\Users\Ara\Documents\ChatGPT\rain网站\outputs\sojourn-focus-contact-sheet.png`
- 当前窗口截图：`C:\Users\Ara\Documents\ChatGPT\rain网站\outputs\sojourn-latest-1166x791.png`
- 典藏聚焦：`C:\Users\Ara\Documents\ChatGPT\rain网站\outputs\sojourn-collector-focus-1440x900.png`
- 减少动态：`C:\Users\Ara\Documents\ChatGPT\rain网站\outputs\sojourn-reduced-1920x1080.png`

## 验证

- 静态回归：8/8 通过。
- Chromium：1166×791、1440×900、1920×1080 无页面溢出；控制台及页面错误 0。
- Logo 成功加载为 150×40；典藏相对路线画面水平中心偏差 0px。
- 入口层不存在；驿站数量 8；八站与典藏瓶图全部加载成功。

## 下一步

- 无待办。本阶段 `TASK_COMPLETE`。
