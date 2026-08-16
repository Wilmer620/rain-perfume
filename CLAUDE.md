# RAIN 香水之雨 · 项目制作手册

> 本文件是 RAIN 网站的唯一权威制作规范。任何改动前先读本文件。
> 品牌 Slogan：**Perfume as Rain · 我们不制造香水，我们翻译雨。**

## 1. 项目结构（重要）

| 文件 | 作用 | 注意 |
|------|------|------|
| `build-final.py` | **唯一真相源**：所有产品数据 + CSS + JS + HTML 模板 | 改网站 = 改这个文件 |
| `index.html` | 构建产物（单文件，约 300KB） | **永远不要手改**，运行构建覆盖 |
| `regen_detail.py` | 生成 39 个详情页 | 数据从 build-final.py **import** |
| `perfume/*.html` | 39 个产品详情页 | 由 regen_detail.py 生成，勿手改 |
| `images/series-bottles/` | 6 张系列香水瓶图（webp） | 眼前雨云瓶展台用 |
| `images/rain-logo.svg` | 主 logo 文件 | 网页导航里是内联 SVG |

**构建命令**（都在 rain-website 目录下）：
```bash
python build-final.py    # 重建 index.html
python regen_detail.py   # 重建 39 个详情页（会顺便触发一次 build）
```

**验证三步曲**（每次改完必做）：
1. `node --check` 提取的 JS（braces `{` `}` 必须平衡）
2. Edge headless 实测：`"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --virtual-time-budget=9000 --dump-dom "file:///.../_t.html"` 看 CONSOLE 输出
3. 浏览器打开 index.html 人工确认

## 2. 产品数据（39 款）

数据全在 build-final.py 顶部。结构：
```python
sojourn = [('01','Blur','花非花·雾非雾','前调','中调','尾调'), ...]
NARRATIVES = {'sojourn': {'intro':'...', 'items':[('Blur','花非花·雾非雾','叙事HTML(含rain-fall雨落标签)'),...]}, ...}
PRODUCT_NOTES = {'Blur': [('香料名','描述'),...], ...}
```

| 系列 | 中文 | 款数 | pid |
|------|------|------|-----|
| sojourn | 驻足苦旅 | 8 | series |
| world | 世界之色 | 7 | series |
| feast | 灵感盛宴 | 6 | series |
| cosmos | 宙宇寰星 | 5 | series |
| seasons | 四季所生 | 4 | series |
| after | 雨后 | 3 | series |
| collection | 臻品雨酿 | 6 | collection |

**⚠️ 典藏产品英文名铁律**：显示必须用**完整名**，短名只用于 URL slug：
| 短名(slug) | 完整名(显示) | 中文 |
|-----------|-------------|------|
| Figment | The Fable I Tell Myself | 我故臆想 |
| Adorn | The World Through Me | 着我之境 |
| Tonight | Tonight, Only I Remain | 今夜唯我 |
| Entropy | The Hour of Entropy | 熵增时 |
| Migration | The River of Seasons | 新时代迁流 |
| Renew | To What Comes Next | 致新生 |

（映射函数：build-final.py 的 `collection_en_full()`；JS 端 `_EN_FULL` 对象。）

## 3. 品牌调性（设计铁律）

### 色彩（暖米金，禁止冷色）
```
--bg:#f8efe0 暖米底   --ink:#2a241a 暖墨
--gold:#b8943e 主金   --gold-l:#d4b660 浅金   --gold-d:#8b691e 深金
```
**金色是 10% 的点缀，不是主色。留白即奢侈。**

### 字体三件套
- 中文标题/正文：`Noto Serif SC`
- 英文展示/序号/斜体：`Cormorant Garamond`（回退 Georgia）
- 标签/导航/眉题：`Inter` + 宽字距大写

### 动效哲学
- 雨是核心意象：雨丝、雨滴幻化、水波、流光
- 克制、缓慢、错落；拒绝机械矩阵感
- 所有动效必须带 `prefers-reduced-motion` 降级

## 4. 页面板块（当前状态）

导航 4 项：眼前雨云 / 雨的衍生 / 臻品雨酿 / 寻雨之路
板块编号：01 眼前雨云 → 02 雨的衍生 → 03 臻品雨酿 → 04 寻雨之路 → 05 雨之思 → 06 观察日记 → 07 降雨预报 → 08 模拟降雨（**hidden-sec 隐藏**，代码保留）

## 5. 已实现的关键系统

| 系统 | 说明 |
|------|------|
| 雨落成形 | 滚到系列 → 雨滴散落(随机) → 卡片绽放 → 金线贪心最近邻描画 |
| 星座散落 | 卡片 absolute 散落(网格+抖动防重叠) + 漂浮 + hover 点亮 |
| 瓶展台 | 眼前雨云 6 系列瓶图轮播 + 云朵/水波/视差光晕（学 Codex） |
| 镀金长廊 | 臻品雨酿横向 scroll-snap + 拱门打开入场 + 中心卡高亮 + fixed 左右按钮 |
| 收藏 | localStorage `_rf`，弹窗双行显示（中文+完整英文名） |
| 风随鼠标 | 全站雨丝随鼠标倾斜 + 3 层视差雨幕 |
| 金线进度 | 顶部 1px 金线随滚动 0→100% |
| 收藏落雨 | 收藏时水滴滑落/取消时蒸发 |
| 详情页 | 超大中文名 Hero + 香调金字塔(Ⅰ/Ⅱ/Ⅲ) + 书页注记叙事 + 折叠香料解析 |

## 6. 踩过的坑（务必避免）

1. **不要用 heredoc 直接写含转义的 Python 代码**（`\\'` `\n` 会被 JSON/heredoc 层吃掉导致语法错误）。改 build-final.py 用 Write 工具写脚本文件再执行。
2. **数据提取链条**：regen_detail.py 的数据必须从 build-final.py import，不要从已生成的 HTML 提取（会断链）。
3. **详情页 URL slug 用短名**（`en_slug`），显示用完整名（`en`）——两者都写在 product dict 里。
4. **JS 插入点**：新 JS 插在 `console.log("%c[RAIN] Perfume as Rain` 之前（那是 JS 末尾锚点）。
5. **不要动**：entrance 动画（sessionStorage `_rv` 跳过逻辑）、`_lastPanel` 返回记忆、`_rfA`/`_fvL` 收藏函数名（详情页/其他代码依赖）。
6. **已删除的东西别加回来**：系列面板下的展开叙事按钮、数码雨 UI（hidden-sec 保留代码但隐藏）。
7. **构建验证**：JS braces 必须平衡；卡片数 = 39；frag-link 链接必须指向存在的 `perfume/*.html`。
