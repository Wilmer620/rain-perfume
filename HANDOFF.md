# RAIN 桌面互动展馆交接 · 2026-11-21

- 当前可预览的交付目录为 rain网站-互动修改版。
- 在本目录运行 npm start，打开 http://127.0.0.1:3002/ 。从首页「雨的衍生」或产品详情「探索香调」进入。
- 首页和详情页沿用互动版中的原站布局，本轮网站改动位于这份独立修改版。
- 39 款都有各自的瓶图。品牌项目 C:/Users/Ara/rain-website 首页的 perfumeBottleMap 用于核对单品身份。
- 透明边界、导出尺寸和素材路径见 docs/specimens.json。世界之色 7 款将原玻璃壳和原香液层按相同画布对齐后合成。
- public/assets/specimens/ 为展示用 WebP。没有重绘瓶型和瓶标。
- public/assets/sets/ 为六张生成的摄影风格环境图。瓶图保持独立，支持局部观察、指针布光、触点水纹与材质倒影。
- public/assets/scenography.js 控制场景、瓶盖/瓶标/瓶底近看、三段自动香调展示。
- public/assets/interactive.js 和 interactive.css 绑定原卡片及详情入口；public/assets/rain-particles.js 控制真实 WebGL 粒子与香调切换。
- 点击「静观」暂停粒子；演示香调每 3 秒切换一次，可手动停止。系统减少动效时可静态操作。
- 浏览器检查覆盖 39 个详情页的对应香水与图片解码、六系列布景、粒子、暂停、关闭、近看和减少动效。完整记录见 output/scenes-verification.json。
- 最终拼图为 output/playwright/scenes-20261121.png。世界之色分层修正另用 output/glass-verification.json 复核。
- 历史清单 docs/original-sha256.json 来自 9 月。11 月源目录与旧清单已有差异，不能用该清单认定本轮写动过原站。
- 当前交付范围是桌面独立预览，未发布到公网。
- 下一步：本轮结束，等待用户体验反馈。
