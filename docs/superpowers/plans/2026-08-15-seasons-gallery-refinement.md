# RAIN「四季所生」展馆精修 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Project instructions require inline single-session execution and forbid subagent orchestration.

**Goal:** 将「四季所生」精修为以真实香调原料驱动的桌面端展馆，统一数据真源、瓶图比例、四季旅程、公转聚焦与中央典藏叙事。

**Architecture:** 保留香水瓶与交互 DOM，以 `SEASON_RECIPES` 作为唯一展馆数据契约；可辨识香料由 DOM/SVG 呈现，Canvas 只绘制雨、烟、蒸汽、热浪与轻粒子。页面使用单一状态机和单一 RAF 控制器，CSS 负责空间、纹理与 reduced-motion 降级。

**Tech Stack:** HTML5、CSS、原生 JavaScript、Canvas 2D、SVG、Node.js `node:test`、Playwright CLI、Python/Pillow（仅 QA 拼图与 RGBA 指标）。

## Global Constraints

- 只做桌面端；1440×900 为主验收尺寸，补查 1920×1080。
- 不重拍或覆盖四支季节瓶；原始 PNG 保持不变。
- 夏之长前调为「无花果 · 杜松」；夏之长不得出现薄荷或柑橘。
- 典藏「新时代迁流」自身的薄荷、柑橘保持不变。
- 所有季节动效原料必须来自该款香调；雨仅作为品牌转场语言。
- 四瓶必须按独立角度真实椭圆公转；悬停减速，不停止。
- 保留一次进入、SKIP、返回漂浮总馆、返回四季环绕和键盘 Enter/Space。
- 所有中文 UTF-8；所有重要动画支持 `prefers-reduced-motion`。
- 不修改与四季展馆、四季权威数据和夏之长详情无关的用户现有改动。

---

## File Map

- Modify: `build-final.py` — 四季权威香调、香料解析与叙事。
- Modify: `perfume/summer.html` — 由隔离构建生成的夏之长详情页。
- Modify: `gallery/seasons/index.html` — 语义结构与无动画内容。
- Create: `gallery/seasons/seasons.css` — 桌面空间、香调纹理、状态样式、reduced-motion。
- Create: `gallery/seasons/seasons.js` — 数据契约、状态机、公转、Canvas 与 SVG 香调舞台。
- Create: `tests/seasons-gallery.test.mjs` — 数据、结构、白名单、导航与降级静态门禁。
- Create: `work/make-seasons-contact-sheet.py` — 批量生成 1440×900 状态拼图并报告图片指标。
- Modify: `C:\Users\Ara\Documents\Codex\2026-08-15\parallel-pavilions-preview\seasons-prismatic-orbit-v13-with-back.html` — 最终单文件预览快照，仅在主版本验收通过后同步。
- Create/Update: `C:\Users\Ara\Documents\ChatGPT\rain网站\HANDOFF.md` — 不超过 100 行的最终交接。

---

### Task 1: 建立数据与结构回归门禁

**Files:**
- Create: `tests/seasons-gallery.test.mjs`
- Modify: `build-final.py`
- Modify: `perfume/summer.html`

**Interfaces:**
- Consumes: 当前 `build-final.py`、`gallery/seasons/index.html`。
- Produces: `node --test tests/seasons-gallery.test.mjs`；后续任务共享的 `SEASON_EXPECTED_NOTES` 测试契约。

- [ ] **Step 1: 写入失败测试，固定权威香调和产品名**

```js
const SEASON_EXPECTED_NOTES = {
  spring: ['橙花 · 佛手柑 · 绿叶', '铃兰 · 白茶 · 蕨类', '白麝香 · 雪松 · 泥土调'],
  summer: ['无花果 · 杜松', '茉莉 · 玫瑰 · 紫藤', '檀木 · 麝香 · 琥珀'],
  autumn: ['桂花 · 红茶 · 佛手柑', '鸢尾 · 纸莎草 · 沉香', '安息香 · 香草 · 雪松'],
  winter: ['焚香 · 榄香 · 醛香', '没药 · 檀木 · 乳香', '劳丹脂 · 皮革 · 琥珀'],
};

test('build-final keeps canonical seasons notes', () => {
  for (const notes of Object.values(SEASON_EXPECTED_NOTES)) {
    for (const tier of notes) assert.match(buildFinal, new RegExp(escapeRegExp(tier)));
  }
  assert.match(buildFinal, /'Summer'[\s\S]*?'无花果'.*?'杜松'/);
});
```

- [ ] **Step 2: 写入失败测试，禁止四季叙事引用旧香料**

从 `NARRATIVES['seasons']` 的四个元组切片，逐季断言只出现其白名单；明确禁止春季白松香/紫丁香/苔藓、夏季晚香玉/蓝百合/薄荷/柑橘、秋季秋叙事中的无花果/广藿香、冬季鸢尾/白色麝香/降龙涎香醚。

```js
assert.doesNotMatch(seasonsNarrative, /白松香|紫丁香|晚香玉|蓝百合|广藿香|降龙涎香醚/);
assert.match(seasonsNarrative, /Summer 的无花果与杜松前调/);
assert.match(seasonsNarrative, /茉莉、玫瑰与紫藤/);
```

- [ ] **Step 3: 运行测试并确认失败**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: FAIL，指出四季旧叙事仍含不在权威香调中的词。

- [ ] **Step 4: 最小修改 `build-final.py`**

保留用户已经写入的夏之长「无花果 · 杜松」和 `PRODUCT_NOTES['Summer']`；增加杜松解析，并将四季叙事中的香料句改为：

```text
Spring：橙花、佛手柑与绿叶 / 铃兰、白茶与蕨类 / 白麝香、雪松与湿润泥土
Summer：无花果与杜松 / 茉莉、玫瑰与紫藤 / 檀木、麝香与琥珀
Autumn：桂花、红茶与佛手柑 / 鸢尾、纸莎草与沉香 / 安息香、香草与雪松
Winter：焚香、榄香与醛香 / 没药、檀木与乳香 / 劳丹脂、皮革与琥珀
```

- [ ] **Step 5: 在隔离临时目录生成详情页，只回写 Summer**

复制当前 `build-final.py`、`regen_detail.py` 到临时目录，创建空 `perfume/`，在临时目录依次运行 `python build-final.py` 与 `python regen_detail.py`。程序验证生成 39 页后，只将 `perfume/summer.html` 复制回主工作区；不得覆盖主工作区 `index.html` 或其他 38 个详情页。

- [ ] **Step 6: 运行测试并确认通过**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: canonical data tests PASS，`perfume/summer.html` 同时包含「无花果 · 杜松」「茉莉 · 玫瑰 · 紫藤」「檀木 · 麝香 · 琥珀」，且不含夏之长旧香料。

- [ ] **Step 7: 提交数据与门禁**

```bash
git add build-final.py perfume/summer.html tests/seasons-gallery.test.mjs
git commit -m "fix: align seasons fragrance data"
```

---

### Task 2: 拆分语义骨架并固定无动画内容

**Files:**
- Modify: `gallery/seasons/index.html`
- Create: `gallery/seasons/seasons.css`
- Create: `gallery/seasons/seasons.js`
- Modify: `tests/seasons-gallery.test.mjs`

**Interfaces:**
- Consumes: Task 1 的权威香调。
- Produces: DOM ids `intro`, `journey`, `stage`, `orbit`, `detail`；按钮 ids `skipJourney`, `resetView`；脚本全局 `window.__SEASONS_DEBUG__` 只在 QA 中读取状态。

- [ ] **Step 1: 写失败测试固定文件边界和语义结构**

```js
assert.match(html, /<link rel="stylesheet" href="seasons\.css">/);
assert.match(html, /<script src="seasons\.js" defer><\/script>/);
for (const id of ['intro','journey','stage','orbit','detail']) {
  assert.match(html, new RegExp(`id="${id}"`));
}
assert.match(html, /\.\.\/index\.html/);
assert.doesNotMatch(html, /概念母瓶|非商品|WORLD PRISM/);
```

- [ ] **Step 2: 运行并确认失败**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: FAIL，旧单文件仍内联 CSS/JS，且含 `WORLD PRISM`。

- [ ] **Step 3: 重写最小语义 HTML**

HTML 中保留五张真实 PNG、四个季节按钮、典藏按钮、四个轨道刻度、反射层、详情的三段香调容器、两个返回动作和静态文案。载入失败时页面仍显示产品名与全部香调。

- [ ] **Step 4: 创建 CSS 与 JS 骨架**

`seasons.js` 定义固定接口：

```js
const STATES = Object.freeze({ INTRO:'intro', JOURNEY:'journey', ORBIT:'orbit', FOCUS:'focus' });
function setState(next, payload = {}) {}
function startJourney() {}
function showJourneyStep(index) {}
function finishJourney() {}
function focusProduct(id) {}
function resetOrbit() {}
```

`seasons.css` 建立品牌变量、舞台层级、桌面断点和 `:focus-visible`，暂不实现完整动效。

- [ ] **Step 5: 运行测试并确认通过**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: structure/navigation/copy tests PASS。

- [ ] **Step 6: 提交骨架**

```bash
git add gallery/seasons/index.html gallery/seasons/seasons.css gallery/seasons/seasons.js tests/seasons-gallery.test.mjs
git commit -m "refactor: structure seasons gallery stage"
```

---

### Task 3: 实现数据驱动配方、瓶图校准与真实公转

**Files:**
- Modify: `gallery/seasons/seasons.js`
- Modify: `gallery/seasons/seasons.css`
- Modify: `tests/seasons-gallery.test.mjs`

**Interfaces:**
- Produces: `SEASON_RECIPES`, `geometry(width,height)`, `orbitPose(angle)`, `renderOrbit(now)`, `applyBottleCalibration(id)`。

- [ ] **Step 1: 写失败测试固定配方白名单**

```js
const expectedKeys = ['spring','summer','autumn','winter','collection'];
for (const key of expectedKeys) assert.match(js, new RegExp(`${key}:\\s*\\{`));
assert.match(js, /summer:[\s\S]*allowed:[\s\S]*'无花果'[\s\S]*'杜松'/);
assert.doesNotMatch(js, /summer:[\s\S]{0,600}allowed:[\s\S]{0,300}'薄荷'/);
assert.match(js, /collection:[\s\S]*motifs:\s*\['竹叶','桂花','白茶','紫藤'\]/);
```

- [ ] **Step 2: 写失败测试固定公转数学和尺度变量**

```js
assert.match(js, /Math\.cos\(angle\)\s*\*\s*rx/);
assert.match(js, /Math\.sin\(angle\)\s*\*\s*ry/);
assert.match(js, /index\s*\*\s*Math\.PI\s*\/\s*2/);
for (const id of ['spring','summer','autumn','winter','collection']) {
  assert.match(css, new RegExp(`--${id}-scale:`));
  assert.match(css, new RegExp(`--${id}-shift-y:`));
}
```

- [ ] **Step 3: 运行并确认失败**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: FAIL，配方、校准与新轨道尚未实现。

- [ ] **Step 4: 实现 `SEASON_RECIPES`**

每个配方包含 `notes`、`allowed`、`rain`、`palette`、`panelTexture`、`orbitAura`。collection 的官方名固定为 `THE RIVER OF SEASONS`，叙事为「四季所生的典藏之答」。

- [ ] **Step 5: 实现瓶图校准**

基于已测 alpha bbox 设置五组 `--*-scale` 与 `--*-shift-y`，让公转前景可视高度约 290px、后景约 220px、聚焦约 430px、典藏约 305px。原图路径和像素不变。

- [ ] **Step 6: 实现真实公转、刻度和水洼倒影**

```js
function orbitPose(angle, { rx, ry }) {
  const x = Math.cos(angle) * rx;
  const y = Math.sin(angle) * ry;
  const depth = (Math.sin(angle) + 1) / 2;
  return { x, y, depth, scale: .72 + depth * .38 };
}
```

用瓶子与目标刻度的最短角距离驱动 `data-active-tick`；用最前景瓶设置 `data-reflection-season`。悬停速度系数为正常速度约 0.45，不设为 0。

- [ ] **Step 7: 实现聚焦详情与键盘交互**

`focusProduct(id)` 必须填入序号、中文名、完整英文名、叙事及前中后调；`resetOrbit()` 恢复原相位。Enter/Space 与点击共用同一函数。

- [ ] **Step 8: 运行测试并提交**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: recipe/orbit/focus tests PASS。

```bash
git add gallery/seasons/seasons.css gallery/seasons/seasons.js tests/seasons-gallery.test.mjs
git commit -m "feat: refine seasons orbit and product focus"
```

---

### Task 4: 实现序章、四季旅程与雨转场

**Files:**
- Modify: `gallery/seasons/seasons.js`
- Modify: `gallery/seasons/seasons.css`
- Modify: `tests/seasons-gallery.test.mjs`

**Interfaces:**
- Produces: `renderIngredientMotifs(recipe, target)`, `setRainMode(mode)`, `drawAtmosphere(now)`, `clearAtmosphere()`。

- [ ] **Step 1: 写失败测试固定序章与四季签名元素**

测试每个配方的 `journeyMotifs` 包含设计规格中的全部原料；测试序章只使用橙花/铃兰、茉莉、桂花/红茶、焚香/霜晶；测试 journey pace 为 1900ms、rain cover 为约 420ms。

- [ ] **Step 2: 运行并确认失败**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: FAIL，签名元素和雨型尚未实现。

- [ ] **Step 3: 实现 SVG 香料图元工厂**

```js
function createMotif(name) {
  const factories = {
    '橙花': flowerMotif,
    '铃兰': lilyMotif,
    '佛手柑': peelMotif,
    '无花果': figMotif,
    '杜松': berryMotif,
    '桂花': osmanthusMotif,
    '红茶': teaLeafMotif,
    '焚香': incenseMotif,
    '霜晶': frostMotif,
  };
  return factories[name]?.(name) ?? lineMotif(name);
}
```

其余香料使用明确命名的线描工厂；禁止生成未命名的 `.petal` 泛花瓣。

- [ ] **Step 4: 实现 3.8 秒序章和四瓣印记**

四组元素按春夏秋冬错峰入镜，汇入 `.season-seal`；印记缩成雨滴后调用 `startJourney()`。SKIP 在任何 journey 子状态都能清理计时器并进入 orbit。

- [ ] **Step 5: 实现每季 1.9 秒旅程**

每季在 0–1.48s 展示香调签名；最后约 420ms 切换 rain mode 并遮罩下一瓶。春雨细密、夏雨骤亮、秋雨斜长、冬雨成霰。

- [ ] **Step 6: 实现 Canvas 气氛控制器**

Canvas 只绘制 rain/smoke/steam/heat/dust，粒子由固定种子初始化，DPR 上限 1.5，`visibilitychange` 暂停。图片或 Canvas 失败不能阻断状态机。

- [ ] **Step 7: 测试并提交**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: intro/journey/rain/ingredient whitelist tests PASS。

```bash
git add gallery/seasons/seasons.css gallery/seasons/seasons.js tests/seasons-gallery.test.mjs
git commit -m "feat: choreograph fragrance-led seasons journey"
```

---

### Task 5: 实现公转微氛围、详情纹理、典藏点亮与 reduced-motion

**Files:**
- Modify: `gallery/seasons/seasons.js`
- Modify: `gallery/seasons/seasons.css`
- Modify: `tests/seasons-gallery.test.mjs`

**Interfaces:**
- Produces: `renderOrbitAura(id)`, `applyPanelTexture(id)`, `updateCollectionMotifs(phase)`, `applyMotionPreference(reduce)`。

- [ ] **Step 1: 写失败测试固定四季公转微氛围与详情纹理**

断言春只使用橙花/铃兰/白茶，夏只使用无花果/紫藤/琥珀，秋只使用桂花/红茶/沉香，冬只使用乳香/细霰/焚香；断言详情纹理使用规格中对应原料。

- [ ] **Step 2: 写失败测试固定典藏纹样和 reduced-motion**

```js
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
assert.match(js, /matchMedia\('\(prefers-reduced-motion: reduce\)'\)/);
assert.match(js, /motifs:\s*\['竹叶','桂花','白茶','紫藤'\]/);
assert.doesNotMatch(html + js, /概念母瓶|非商品/);
```

- [ ] **Step 3: 运行并确认失败**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: FAIL，微氛围、典藏点亮和完整降级未实现。

- [ ] **Step 4: 实现四瓶微氛围和详情纹理**

公转时只渲染当前前景瓶的主气氛，其他瓶保留低密度点缀；聚焦时清空公转气氛并切换到对应 panel texture，避免粒子叠加。

- [ ] **Step 5: 实现典藏四纹样随相位点亮**

用相位象限映射当前纹样；典藏聚焦时四枚同时亮起，金河只播放一次由下至上的流动。

- [ ] **Step 6: 实现 reduced-motion**

reduce 下序章显示静态四季印记后短淡变；旅程只做 120ms 透明度变化；四瓶固定四象限；不运行持续 RAF 粒子；所有按钮和详情仍可操作。

- [ ] **Step 7: 测试并提交**

Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: all static tests PASS。

```bash
git add gallery/seasons/seasons.css gallery/seasons/seasons.js tests/seasons-gallery.test.mjs
git commit -m "feat: complete seasons atmospheres and collection"
```

---

### Task 6: 浏览器验证、量化校准与一次性视觉拼图

**Files:**
- Create: `work/make-seasons-contact-sheet.py`
- Modify: `gallery/seasons/seasons.css`
- Modify: `gallery/seasons/seasons.js`

**Interfaces:**
- Consumes: `window.__SEASONS_DEBUG__.setState(name,id)` 与 `window.__SEASONS_DEBUG__.snapshot()`。
- Produces: `output/playwright/seasons-*.png`、`outputs/seasons-refinement-contact-sheet.png`、程序化 QA 报告。

- [ ] **Step 1: 运行静态和语法门禁**

Run: `node --check gallery/seasons/seasons.js`  
Run: `node --test tests/seasons-gallery.test.mjs`  
Expected: PASS。

- [ ] **Step 2: 用 Pillow 量化资产**

脚本批量报告六张 PNG 的尺寸、RGBA、四角 alpha、alpha bbox；断言四角 alpha 全为 0。根据浏览器测得的 `getBoundingClientRect()` 断言四瓶标准态可视高度误差 ≤3%、瓶底误差 ≤4px。

- [ ] **Step 3: Playwright 桌面流程**

在 1440×900 和 1920×1080 检查：自动序章、四季顺序、SKIP、公转、悬停减速、四瓶点击、典藏点击、Enter/Space、两个返回职责。控制台除 favicon 404 外无错误。

- [ ] **Step 4: reduced-motion 流程**

使用 `page.emulateMedia({ reducedMotion: 'reduce' })` 重载；确认四瓶固定、无持续粒子、内容和聚焦可用。

- [ ] **Step 5: 批量截图并生成 contact sheet**

采集序章、春、夏、秋、冬、公转、四季聚焦、典藏聚焦、reduced-motion；脚本一次生成拼图，不逐张全分辨率审查。

- [ ] **Step 6: 只根据拼图修正桌面视觉差异**

仅调整瓶图 scale/shift、详情遮挡、层级、对比度和粒子密度；不新增功能，不做移动端适配。

- [ ] **Step 7: 复跑全部门禁并提交 QA 脚本与最终校准**

```bash
git add gallery/seasons/seasons.css gallery/seasons/seasons.js work/make-seasons-contact-sheet.py
git commit -m "test: verify seasons gallery presentation"
```

---

### Task 7: 同步预览、最终交接与完成门禁

**Files:**
- Modify: `C:\Users\Ara\Documents\Codex\2026-08-15\parallel-pavilions-preview\seasons-prismatic-orbit-v13-with-back.html`
- Create/Update: `C:\Users\Ara\Documents\ChatGPT\rain网站\HANDOFF.md`

**Interfaces:**
- Consumes: 已通过验证的主版本。
- Produces: 单文件预览快照、≤100 行 HANDOFF、最终测试结论。

- [ ] **Step 1: 生成预览单文件快照**

将 `seasons.css` 和 `seasons.js` 内联到主版本 HTML 的快照副本，保持图片相对路径指向预览可用位置；主版本仍保持三文件结构。

- [ ] **Step 2: 校验主版本与预览的结构一致性**

比较产品名、香调、状态 ids、按钮文案和脚本哈希；允许的差异只有资源路径和 CSS/JS 是否内联。

- [ ] **Step 3: 最终验证**

Run: `node --check gallery/seasons/seasons.js`  
Run: `node --test tests/seasons-gallery.test.mjs`  
Run: Playwright 1440×900 smoke flow  
Expected: all PASS；无未解释控制台错误。

- [ ] **Step 4: 写 HANDOFF.md**

不超过 100 行，记录：完成状态、提交 ids、主文件路径、拼图路径、数据变更、测试命令与结果、移动端未做、下一步仅为用户视觉验收。

- [ ] **Step 5: 最终提交仅包含本任务文件**

```bash
git status --short
git add gallery/seasons/index.html gallery/seasons/seasons.css gallery/seasons/seasons.js build-final.py perfume/summer.html tests/seasons-gallery.test.mjs work/make-seasons-contact-sheet.py
git commit -m "feat: refine born of seasons gallery"
```

若上述文件已在分步提交中无新变化，则不创建空提交。不得暂存其他用户改动。
