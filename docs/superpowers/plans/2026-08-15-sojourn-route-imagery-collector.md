# RAIN「驻足苦旅」路书显影与「我故臆想」典藏终点 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在驻足苦旅桌面总览的上方留白加入随雨滴局部显影的地理路书意象，并用真实透明产品图把「我故臆想」接成八站完成后显现、可独立聚焦的高级典藏终点。

**Architecture:** 上方意象作为 `.silk-stage` 内单一非交互覆盖组件，只消费现有路线点、当前站和 `visitedStations`，不建立第二套状态机。典藏产品作为独立 `collectorProduct` 数据对象接入共用聚焦渲染器，不加入八款 `products` 数组，因此拖拽滑块仍严格保持八站；八站完成事件仍是唯一解锁信号。

**Tech Stack:** HTML5、CSS/SVG、原生 JavaScript、Node.js `node:test`、内置 imagegen、PNG RGBA、Pillow、真实 Chromium 桌面验收。

## Global Constraints

- 保留 `intro → journey → overview → focus → overview` 状态机、拖拽丝线、键盘遍历与返回漂浮总馆路径。
- 八款产品和 `aria-valuemax="8"` 不变；典藏瓶不得伪装为第九个普通驿站。
- 只使用真实产品图；不得制作 CSS 假瓶或把棋盘格版本放进正式页面。
- 不修改“四季所生”或其他系列文件；实施前后关键文件 SHA-256 必须一致。
- 不引入声音、视频、WebGL、第三方动画库、远程依赖或逐帧 JavaScript 动画。
- 新增上方意象默认不透明度为 6%–18%，局部显影最高不超过 28%，不得形成第二条视觉主线。
- 上方组件同时覆盖地貌层、由八站生成的行迹层与一组静止的抽象迁徙残影；湿润显影半径保持在 180–240px。
- 本阶段只实现并验收 1440×900 和 1280×720 桌面端；不修改 `@media (max-width: 800px)` 中的移动端布局。
- `prefers-reduced-motion: reduce` 下取消移动显影和压印过渡，保留静态结果。
- 典藏图片加载失败时保留名称、黑金展龛、文字聚焦和返回路径，不绘制 CSS 替代瓶。

## File Map

- Create: `work/references/sojourn-collector-green.png` — 用户绿幕原图的可追溯副本。
- Create: `images/sojourn/sojourn-collector-the-fable-i-tell-myself.png` — 正式透明典藏瓶资产。
- Create: `work/verify-sojourn-collector-asset.py` — PNG 尺寸、RGBA、四角透明、主体边界与绿溢色门禁。
- Modify: `gallery/sojourn/index.html` — 路书覆盖层、真实典藏瓶和现有聚焦层语义。
- Modify: `gallery/sojourn/sojourn.css` — 地貌显影、驿站印记、典藏展龛和典藏聚焦变体。
- Modify: `gallery/sojourn/sojourn.js` — 典藏数据、共用聚焦渲染器、显影位置和八站解锁。
- Modify: `tests/sojourn-gallery.test.mjs` — 静态结构、数据边界、显影与典藏交互契约。
- Create: `work/make-sojourn-upper-contact-sheet.py` — 四态桌面截图拼图。
- Create: `outputs/sojourn-upper-default-1440x900.png` — 默认总览验收图。
- Create: `outputs/sojourn-upper-drag-1440x900.png` — 雨滴显影验收图。
- Create: `outputs/sojourn-upper-complete-1440x900.png` — 八站完成与典藏显现验收图。
- Create: `outputs/sojourn-upper-collector-focus-1440x900.png` — 典藏聚焦验收图。
- Create: `outputs/sojourn-upper-contact-sheet.png` — 四态集中视觉审查图。
- Modify: `SOJOURN-GALLERY-HANDOFF.md` — 不超过 100 行的最终接管说明。

---

### Task 1: 生成并量化验证「我故臆想」透明产品资产

**Files:**
- Create: `work/references/sojourn-collector-green.png`
- Create: `work/verify-sojourn-collector-asset.py`
- Create: `images/sojourn/sojourn-collector-the-fable-i-tell-myself.png`

**Interfaces:**
- Consumes: 用户附件 `C:\Users\Ara\AppData\Local\Temp\codex-clipboard-80acfa5a-b2c0-49b8-b0b3-7b645a96e3f0.png`。
- Produces: `images/sojourn/sojourn-collector-the-fable-i-tell-myself.png`，供 HTML 总览与聚焦层共同使用。

- [ ] **Step 1: 把绿幕原图复制到可追溯工作路径**

```powershell
New-Item -ItemType Directory -Force -Path 'work/references'
Copy-Item -LiteralPath 'C:\Users\Ara\AppData\Local\Temp\codex-clipboard-80acfa5a-b2c0-49b8-b0b3-7b645a96e3f0.png' -Destination 'work/references/sojourn-collector-green.png'
Get-FileHash -Algorithm SHA256 'work/references/sojourn-collector-green.png'
```

Expected: 文件为 1122×1402 RGB，哈希被记录在终端结果中；工作路径不再依赖临时附件目录。

- [ ] **Step 2: 写资产门禁脚本**

Create `work/verify-sojourn-collector-asset.py` with:

```python
from pathlib import Path
from PIL import Image

TARGET = Path("images/sojourn/sojourn-collector-the-fable-i-tell-myself.png")

if not TARGET.exists():
    raise SystemExit("FAIL missing collector asset")

source = Image.open(TARGET)
assert source.mode == "RGBA", source.mode
image = source.convert("RGBA")
alpha = image.getchannel("A")
bbox = alpha.getbbox()
corners = [image.getpixel(point)[3] for point in (
    (0, 0), (image.width - 1, 0), (0, image.height - 1),
    (image.width - 1, image.height - 1),
)]
assert image.width >= 700 and image.height >= 1000, image.size
assert corners == [0, 0, 0, 0], corners
assert bbox is not None
assert bbox[0] > 0 and bbox[1] > 0
assert bbox[2] < image.width and bbox[3] < image.height

pixels = image.load()
visible = []
green_spill = 0
for y in range(image.height):
    for x in range(image.width):
        r, g, b, a = pixels[x, y]
        if a >= 24:
            visible.append(1)
            if g > r * 1.45 and g > b * 1.45 and g > 105:
                green_spill += 1
ratio = green_spill / max(1, len(visible))
assert ratio < 0.003, ratio
print({"size": image.size, "bbox": bbox, "corner_alpha": corners, "green_spill_ratio": ratio})
```

- [ ] **Step 3: 运行门禁并确认资产尚缺失**

```powershell
& 'C:\Users\Ara\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' work/verify-sojourn-collector-asset.py
```

Expected: FAIL with `missing collector asset`。

- [ ] **Step 4: 使用内置 imagegen 对绿幕源执行背景提取**

Use edit mode with `work/references/sojourn-collector-green.png` as the only referenced image and this exact prompt:

```text
Use case: background-extraction
Asset type: transparent PNG product cutout for a premium perfume exhibition website.
Edit the supplied image; do not redesign or regenerate the bottle.
Remove only the neon-green background and green spill. Preserve the exact front-facing RAIN SOJOURN COLLECTOR'S EDITION bottle: the tall zig-zag bronze ribbon finial and sphere, engraved bronze cap and neck rings, thick rectangular clear glass, dark amber inner chamber, gold emblem and exact existing label lettering.
The output must have a genuine transparent alpha background, four fully transparent corners, no floor, no shadow, no checkerboard, no halo, no green edge, and comfortable transparent padding on every side. Keep the bottle centered and fully visible. Do not add, remove, invent, or correct any label text or ornament.
```

Save the generated image as `images/sojourn/sojourn-collector-the-fable-i-tell-myself.png`. Inspect it once at fitted scale and reject it if the label, finial silhouette, bottle geometry, bronze engraving or amber chamber differs from the source.

- [ ] **Step 5: 运行量化门禁**

```powershell
& 'C:\Users\Ara\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' work/verify-sojourn-collector-asset.py
```

Expected: PASS; RGBA、四角 alpha=0、主体不触边，`green_spill_ratio < 0.003`。

- [ ] **Step 6: 提交资产与门禁**

```powershell
git add work/references/sojourn-collector-green.png work/verify-sojourn-collector-asset.py images/sojourn/sojourn-collector-the-fable-i-tell-myself.png
git commit -m "feat: add sojourn collector bottle asset"
```

---

### Task 2: 用测试锁定八站边界、典藏数据和共用聚焦渲染器

**Files:**
- Modify: `tests/sojourn-gallery.test.mjs`
- Modify: `gallery/sojourn/index.html:119-130`
- Modify: `gallery/sojourn/sojourn.js:1-78, 225-258, 558-568`

**Interfaces:**
- Consumes: `sojourn-collector-the-fable-i-tell-myself.png`。
- Produces: `collectorProduct` object、`renderFocus(product, options)`、`focusCollector()`；Task 4 的典藏样式依赖 `.archive-bottle` 与 `.focus-panel.is-collector`。

- [ ] **Step 1: 添加失败的静态契约测试**

Append to `tests/sojourn-gallery.test.mjs`:

```js
test('collector is real product content outside the eight-stop route', async () => {
  const [html, js] = await Promise.all([
    readFile(path.join(gallery, 'index.html'), 'utf8'),
    readFile(path.join(gallery, 'sojourn.js'), 'utf8'),
  ]);
  await access(path.join(assets, 'sojourn-collector-the-fable-i-tell-myself.png'));
  assert.match(html, /class="archive-bottle"/);
  assert.match(html, /sojourn-collector-the-fable-i-tell-myself\.png/);
  assert.match(html, /我故臆想/);
  assert.match(js, /const collectorProduct = \{/);
  assert.match(js, /The Fable I Tell Myself/);
  assert.match(js, /function renderFocus\(/);
  assert.match(js, /function focusCollector\(/);
  assert.match(js, /focusPanel\.classList\.toggle\("is-collector"/);
  assert.equal((js.match(/motion:\s*"/g) || []).length, 8);
  assert.match(html, /aria-valuemax="8"/);
});
```

- [ ] **Step 2: 运行测试并确认失败**

```powershell
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
```

Expected: 新测试因 `.archive-bottle`、`collectorProduct` 和 `renderFocus` 缺失而失败；原 11 项继续通过。

- [ ] **Step 3: 把真实瓶图与确定名称写入现有典藏按钮**

Replace the contents of `#archiveStation` with this structure, retaining `aria-disabled="true"`:

```html
<span class="archive-vault" aria-hidden="true">
  <i class="archive-vault-arch"></i>
  <img class="archive-bottle" id="archiveBottle"
    src="../../images/sojourn/sojourn-collector-the-fable-i-tell-myself.png"
    alt="">
  <i class="archive-vault-rain"></i>
  <i class="archive-vault-plinth"></i>
</span>
<span class="archive-label">
  <em>COLLECTOR'S EDITION</em>
  <b>我故臆想</b>
  <small id="archiveStatus">完成八次驻足后显现</small>
</span>
```

- [ ] **Step 4: 定义典藏数据并抽出共用聚焦渲染器**

Add after `products`:

```js
const collectorProduct = {
  en: "The Fable I Tell Myself",
  cn: "我故臆想",
  kicker: "典藏终点 · 被时间重写的故事",
  file: "sojourn-collector-the-fable-i-tell-myself.png",
  accent: "#b88435",
  story: "我们一路讲述自己，也被这些讲述塑造成今日的模样。走到雨路尽头，才发现所谓故我，不过是被时间反复改写、仍愿意相信的一则寓言。",
  art: "深棕黑厚玻璃像一本合上的旧书，金色书脊线贯穿瓶身；陈旧琥珀金液体如被时间重写的故事。瓶盖上方的曲折青铜飘带，将被反复讲述的自我寓言具象化。",
  notes: {
    top: "当归 · 没药 · 粉红胡椒",
    heart: "鸢尾 · 紫罗兰 · 纸莎草",
    base: "檀木 · 香草 · 安息香"
  },
  inscription: "我所相信的自己，也许只是一路讲给自己的故事。"
};
```

Refactor the current focus field assignments into this interface:

```js
let focusKind = "product";

function renderFocus(product, { count, isCollector = false } = {}) {
  if (focusPanel.hidden) previousFocus = document.activeElement;
  focusKind = isCollector ? "collector" : "product";
  focusPanel.classList.toggle("is-collector", isCollector);
  focusPanel.dataset.product = isCollector ? "collector" : product.motion;
  document.documentElement.style.setProperty("--active-accent", product.accent);
  const bottle = document.getElementById("focusBottle");
  bottle.src = bottlePath(product.file);
  bottle.alt = `${product.cn || product.en} 香水瓶`;
  document.getElementById("focusCount").textContent = count;
  document.getElementById("focusKicker").textContent = product.kicker;
  document.getElementById("focusTitle").textContent = product.en;
  document.getElementById("focusChinese").textContent = product.cn;
  document.getElementById("focusStory").textContent = product.story;
  document.getElementById("focusArtText").textContent = product.art;
  document.getElementById("focusTop").textContent = product.notes.top;
  document.getElementById("focusHeart").textContent = product.notes.heart;
  document.getElementById("focusBase").textContent = product.notes.base;
  document.getElementById("focusNote").textContent = product.inscription;
  document.getElementById("focusMotionScene").innerHTML = isCollector ? "" : createMotionScene(product);
  focusPanel.hidden = false;
  body.classList.add("focus-open");
  requestAnimationFrame(() => {
    focusPanel.classList.add("is-visible");
    document.getElementById("focusClose").focus();
  });
}

function focusProduct(index) {
  focusIndex = (index + products.length) % products.length;
  renderFocus(products[focusIndex], {
    count: `${String(focusIndex + 1).padStart(2, "0")} / 08`
  });
}

function focusCollector() {
  renderFocus(collectorProduct, { count: "COLLECTOR'S EDITION", isCollector: true });
}
```

Update document-level arrow handling so it returns early when `focusKind === "collector"`; Escape must still call `resetFocus()`.

Replace the previous/next button callbacks with a shared guard:

```js
function stepFocusedProduct(delta) {
  if (focusKind === "product") focusProduct(focusIndex + delta);
}

document.getElementById("focusPrev").addEventListener("click", () => stepFocusedProduct(-1));
document.getElementById("focusNext").addEventListener("click", () => stepFocusedProduct(1));
```

- [ ] **Step 5: 替换典藏点击行为并增加图片失败降级**

Replace the current `.is-open` toggle with:

```js
archiveStation.addEventListener("click", () => {
  state.cancelIdle();
  if (archiveStation.getAttribute("aria-disabled") === "true") {
    state.hint.innerHTML = "<span aria-hidden=\"true\">◇</span> 先沿丝线走完八座驿站，典藏终点才会开启";
    return;
  }
  focusCollector();
});

document.getElementById("archiveBottle").addEventListener("error", () => {
  archiveStation.classList.add("is-image-missing");
});
document.getElementById("focusBottle").addEventListener("error", () => {
  focusPanel.classList.add("is-image-missing");
});
document.getElementById("focusBottle").addEventListener("load", () => {
  focusPanel.classList.remove("is-image-missing");
});
```

In the existing completion branch, set:

```js
archiveStation.setAttribute("aria-label", "典藏终点已显现，查看我故臆想");
document.getElementById("archiveStatus").textContent = "典藏终点 · 我故臆想";
```

- [ ] **Step 6: 运行测试**

```powershell
node --check gallery/sojourn/sojourn.js
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
```

Expected: JavaScript syntax passes and all 12 tests pass。

- [ ] **Step 7: 提交真实典藏内容接入**

```powershell
git add gallery/sojourn/index.html gallery/sojourn/sojourn.js tests/sojourn-gallery.test.mjs
git commit -m "feat: connect sojourn collector focus"
```

---

### Task 3: 建立随雨滴显影的地理路书组件

**Files:**
- Modify: `tests/sojourn-gallery.test.mjs`
- Modify: `gallery/sojourn/index.html:81-116`
- Modify: `gallery/sojourn/sojourn.js:332-391, 441-487`

**Interfaces:**
- Consumes: `setRouteProgress(progress, options)` 得到的 SVG 本地点 `point`、`activateStation()` 的 `safeIndex` 与全局 `visitedStations`。
- Produces: `updateCartography(point, activeIndex)`，以及 `#routeCartography` 的 `--reveal-x`、`--reveal-y`、`data-active-station` 和印记 `.is-visited` 状态。

- [ ] **Step 1: 添加失败的显影契约测试**

Append:

```js
test('cartography is a passive reveal layer driven by the existing route state', async () => {
  const [html, js, css] = await Promise.all([
    readFile(path.join(gallery, 'index.html'), 'utf8'),
    readFile(path.join(gallery, 'sojourn.js'), 'utf8'),
    readFile(path.join(gallery, 'sojourn.css'), 'utf8'),
  ]);
  assert.match(html, /id="routeCartography"/);
  assert.equal((html.match(/data-map-station="[0-7]"/g) || []).length, 8);
  assert.match(html, /cartography-contours/);
  assert.match(js, /function updateCartography\(/);
  assert.match(js, /--reveal-x/);
  assert.match(js, /--reveal-y/);
  assert.match(js, /visitedStations\.has\(index\)/);
  assert.match(css, /\.route-cartography/);
  assert.match(css, /radial-gradient\(circle[^;]*var\(--reveal-x\)[^;]*var\(--reveal-y\)/s);
  assert.match(css, /pointer-events:\s*none/);
});
```

- [ ] **Step 2: 运行测试并确认失败**

```powershell
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
```

Expected: 新测试因 `#routeCartography` 与 `updateCartography` 缺失而失败；前 12 项通过。

- [ ] **Step 3: 在 `.silk-stage` 内加入非交互路书覆盖层**

Insert before `#interactiveRoute`:

```html
<div class="route-cartography" id="routeCartography" aria-hidden="true">
  <div class="cartography-base">
    <svg class="cartography-contours" viewBox="0 0 1200 760" preserveAspectRatio="none">
      <g>
        <path d="M330 250 C440 140 660 135 795 240 S940 430 820 515 S510 555 390 430 S235 345 330 250Z"></path>
        <path d="M382 270 C470 188 633 180 748 257 S852 397 765 460 S534 486 440 402 S308 340 382 270Z"></path>
        <path d="M438 292 C508 235 616 228 697 282 S772 372 711 414 S557 430 493 377 S382 340 438 292Z"></path>
        <path d="M493 312 C544 277 609 271 654 303 S696 353 659 382 S575 391 535 360 S454 339 493 312Z"></path>
      </g>
    </svg>
    <span class="migration-trace">⌁&nbsp;⌁&nbsp;⌁</span>
  </div>
  <div class="cartography-reveal">
    <svg class="cartography-contours" viewBox="0 0 1200 760" preserveAspectRatio="none">
      <g>
        <path d="M330 250 C440 140 660 135 795 240 S940 430 820 515 S510 555 390 430 S235 345 330 250Z"></path>
        <path d="M382 270 C470 188 633 180 748 257 S852 397 765 460 S534 486 440 402 S308 340 382 270Z"></path>
        <path d="M438 292 C508 235 616 228 697 282 S772 372 711 414 S557 430 493 377 S382 340 438 292Z"></path>
        <path d="M493 312 C544 277 609 271 654 303 S696 353 659 382 S575 391 535 360 S454 339 493 312Z"></path>
      </g>
    </svg>
    <span class="map-coordinate">RTE. 01—08<br>ARC. 0565<br>ALT. +1840</span>
    <i class="map-stamp" data-map-station="0">01</i>
    <i class="map-stamp" data-map-station="1">02</i>
    <i class="map-stamp" data-map-station="2">03</i>
    <i class="map-stamp" data-map-station="3">04</i>
    <i class="map-stamp" data-map-station="4">05</i>
    <i class="map-stamp" data-map-station="5">06</i>
    <i class="map-stamp" data-map-station="6">07</i>
    <i class="map-stamp" data-map-station="7">08</i>
  </div>
</div>
```

The notation is derived only from the eight-stop route and does not claim a real city or geographic coordinate. Keep all map nodes non-focusable and `aria-hidden`.

- [ ] **Step 4: 将现有路线点映射到显影状态**

Add:

```js
function updateCartography(point, activeIndex) {
  const map = document.getElementById("routeCartography");
  if (!map || !point) return;
  map.style.setProperty("--reveal-x", `${(point.x / 1200 * 100).toFixed(2)}%`);
  map.style.setProperty("--reveal-y", `${(point.y / 760 * 100).toFixed(2)}%`);
  map.dataset.activeStation = String(activeIndex + 1);
  map.querySelectorAll("[data-map-station]").forEach((stamp, index) => {
    stamp.classList.toggle("is-active", index === activeIndex);
    stamp.classList.toggle("is-visited", visitedStations.has(index));
  });
}
```

Call `updateCartography(point, silkController.activeIndex)` inside `setRouteProgress()` immediately after computing `point`. Call it again at the end of `activateStation()` with the current route point so station activation and visited stamps update even when the active index changes without pointer movement.

Use this exact guarded call at the end of `activateStation()`:

```js
if (silkController.length > 0) {
  const mapPoint = silkController.guide.getPointAtLength(silkController.length * silkController.progress);
  updateCartography(mapPoint, safeIndex);
}
```

- [ ] **Step 5: 运行静态与语法门禁**

```powershell
node --check gallery/sojourn/sojourn.js
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
```

Expected: all 13 tests pass; the existing `motion:` count remains exactly 8 and the slider maximum remains 8。

- [ ] **Step 6: 提交路书状态接入**

```powershell
git add gallery/sojourn/index.html gallery/sojourn/sojourn.js tests/sojourn-gallery.test.mjs
git commit -m "feat: drive sojourn cartography from rain route"
```

---

### Task 4: 精修地貌显影、典藏展龛和典藏聚焦层

**Files:**
- Modify: `tests/sojourn-gallery.test.mjs`
- Modify: `gallery/sojourn/sojourn.css:135-182, 260-293, 350-704, 726-734`

**Interfaces:**
- Consumes: `.route-cartography`、`.cartography-base`、`.cartography-reveal`、`.map-stamp`、`.archive-bottle`、`.focus-panel.is-collector`。
- Produces: 桌面端视觉层级、局部显影遮罩、典藏解锁过渡和图片失败文字降级。

- [ ] **Step 1: 添加失败的视觉边界测试**

Append:

```js
test('cartography and collector styling stay restrained and reduced-motion safe', async () => {
  const css = await readFile(path.join(gallery, 'sojourn.css'), 'utf8');
  assert.match(css, /\.cartography-base[^}]*opacity:\s*\.0[6-9]/s);
  assert.match(css, /\.cartography-reveal[^}]*opacity:\s*\.2[0-8]/s);
  assert.match(css, /\.archive-bottle/);
  assert.match(css, /\.archive-station\.is-unlocked[^}]*\.archive-bottle/s);
  assert.match(css, /\.focus-panel\.is-collector/);
  assert.match(css, /\.is-image-missing/);
  assert.match(css, /prefers-reduced-motion:\s*reduce[\s\S]*cartography-reveal/);
});
```

- [ ] **Step 2: 运行测试并确认失败**

```powershell
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
```

Expected: 新测试因地貌和典藏视觉规则缺失而失败。

- [ ] **Step 3: 实现上方地貌的默认暗纹与局部湿显影**

Add outside all mobile media queries:

```css
.route-cartography {
  --reveal-x: 7%;
  --reveal-y: 80%;
  position: absolute;
  inset: 86px 0 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}
.cartography-base, .cartography-reveal { position: absolute; inset: 0; }
.cartography-base { opacity: .08; }
.cartography-reveal {
  opacity: .24;
  -webkit-mask-image: radial-gradient(circle 210px at var(--reveal-x) var(--reveal-y), #000 0 38%, rgba(0,0,0,.72) 58%, transparent 100%);
  mask-image: radial-gradient(circle 210px at var(--reveal-x) var(--reveal-y), #000 0 38%, rgba(0,0,0,.72) 58%, transparent 100%);
  transition: opacity .85s ease;
}
.cartography-contours { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
.cartography-contours path { fill:none; stroke:rgba(72,51,30,.66); stroke-width:.75; vector-effect:non-scaling-stroke; }
.map-coordinate { position:absolute; left:43%; top:13%; color:rgba(67,47,29,.76); font:500 8px/1.9 "Courier New",monospace; letter-spacing:.16em; transform:rotate(-4deg); }
.migration-trace { position:absolute; left:38%; top:37%; color:rgba(52,39,25,.52); font:400 16px/1 Georgia,serif; letter-spacing:.45em; transform:rotate(-7deg); }
.map-stamp { position:absolute; width:34px; height:34px; display:grid; place-items:center; border:1px solid rgba(121,77,30,.55); border-radius:50%; color:rgba(98,63,28,.7); font:600 7px/1 Inter,sans-serif; opacity:0; transform:rotate(var(--stamp-angle, 0deg)) scale(.84); transition:opacity .85s ease, transform .85s cubic-bezier(.16,1,.3,1); }
.map-stamp.is-visited { opacity:.36; transform:rotate(var(--stamp-angle, 0deg)) scale(1); }
.map-stamp.is-active { opacity:.78; }
.map-stamp[data-map-station="0"]{left:10%;top:77%;--stamp-angle:-8deg}.map-stamp[data-map-station="1"]{left:24%;top:64%;--stamp-angle:7deg}.map-stamp[data-map-station="2"]{left:35%;top:51%;--stamp-angle:-4deg}.map-stamp[data-map-station="3"]{left:49%;top:55%;--stamp-angle:10deg}.map-stamp[data-map-station="4"]{left:59%;top:39%;--stamp-angle:-6deg}.map-stamp[data-map-station="5"]{left:71%;top:24%;--stamp-angle:8deg}.map-stamp[data-map-station="6"]{left:83%;top:20%;--stamp-angle:-9deg}.map-stamp[data-map-station="7"]{left:92%;top:34%;--stamp-angle:6deg}
.silk-stage.is-dragging .cartography-reveal { opacity:.28; }
```

Adjust exact positions after the first 1440×900 screenshot only if they overlap the title, station labels or collector. Keep clear stamps on screen at two or fewer by relying on the reveal mask.

- [ ] **Step 4: 用真实瓶体升级现有黑金典藏展龛**

Add/replace archive rules outside mobile media queries:

```css
.archive-station { top:96px; right:clamp(22px,4vw,62px); width:min(17vw,210px); }
.archive-vault { width:min(15vw,190px); height:min(42vh,360px); }
.archive-bottle { position:absolute; left:50%; bottom:14px; width:min(14vw,180px); height:min(38vh,330px); object-fit:contain; opacity:0; transform:translate(-50%, 16px) scale(.88); filter:blur(5px) drop-shadow(0 22px 18px rgba(36,22,9,.28)); transition:opacity 1.1s ease, transform 1.1s cubic-bezier(.16,1,.3,1), filter 1.1s ease; }
.archive-station.is-unlocked .archive-bottle { opacity:1; transform:translate(-50%, 0) scale(1); filter:drop-shadow(0 24px 20px rgba(36,22,9,.32)); }
.archive-station.is-image-missing .archive-bottle { display:none; }
.archive-station.is-image-missing .archive-label small::after { content:" · 图像暂不可用"; }
.route-complete .route-gold-stitch { stroke-dashoffset:0; }
```

The fixed desktop geometry above targets 1.55–1.75× the visual height of nearby regular bottles. If the measured screenshot ratio falls outside that range, tune only the three `min()` maxima while keeping the collector bottom aligned to the route endpoint. Do not edit the mobile rules at lines 706–724.

- [ ] **Step 5: 实现独立但共用结构的典藏聚焦变体**

```css
.focus-panel.is-collector { --active-accent:#b88435; background:radial-gradient(circle at 31% 49%,rgba(184,132,53,.2),transparent 34%),linear-gradient(112deg,#17120d,#090806); }
.focus-panel.is-collector .focus-art img { width:min(43vw,560px); height:min(82vh,760px); filter:drop-shadow(0 42px 38px rgba(0,0,0,.46)); }
.focus-panel.is-collector .focus-count { color:#d5ad6a; letter-spacing:.24em; }
.focus-panel.is-collector .focus-nav { visibility:hidden; }
.focus-panel.is-collector .focus-halo { opacity:.52; box-shadow:0 0 110px rgba(181,126,46,.2); }
.focus-panel.is-image-missing .focus-art img { visibility:hidden; }
.focus-panel.is-image-missing .focus-art::after { content:"我故臆想\A COLLECTOR'S EDITION"; white-space:pre; position:absolute; inset:45% 0 auto; text-align:center; color:#d2b27b; font:500 13px/1.8 "Noto Serif SC",serif; letter-spacing:.18em; }
```

- [ ] **Step 6: 增加减少动画降级并运行测试**

Append to the existing reduced-motion block:

```css
@media (prefers-reduced-motion: reduce) {
  .cartography-reveal { transition:none; }
  .map-stamp, .archive-bottle { transition:none; }
}
```

Run:

```powershell
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
```

Expected: all 14 tests pass。

- [ ] **Step 7: 提交视觉层**

```powershell
git add gallery/sojourn/sojourn.css tests/sojourn-gallery.test.mjs
git commit -m "feat: reveal sojourn journey traces"
```

---

### Task 5: 完成桌面端真实浏览器验收与交接

**Files:**
- Create: `work/make-sojourn-upper-contact-sheet.py`
- Create: `outputs/sojourn-upper-default-1440x900.png`
- Create: `outputs/sojourn-upper-drag-1440x900.png`
- Create: `outputs/sojourn-upper-complete-1440x900.png`
- Create: `outputs/sojourn-upper-collector-focus-1440x900.png`
- Create: `outputs/sojourn-upper-contact-sheet.png`
- Modify: `SOJOURN-GALLERY-HANDOFF.md`

**Interfaces:**
- Consumes: 完整页面 `http://localhost:50312/gallery/sojourn/` 与全部静态门禁。
- Produces: 四态截图、集中视觉审查图、≤100 行交接说明和最终通过结论。

- [ ] **Step 1: 证明本功能没有触碰“四季所生”**

```powershell
$changed = git diff --name-only 411ce8f --
$seasonChanges = $changed | Select-String -Pattern 'seasons|four-seasons|四季'
if ($seasonChanges) { throw "FAIL unexpected Four Seasons changes: $seasonChanges" }
'PASS no Four Seasons files changed'
```

Expected: `PASS no Four Seasons files changed`。当前工作区没有四季文件副本，因此使用 Git 变更集合证明本功能没有创建或修改任何四季路径；不得触碰工作区外的原站文件。

- [ ] **Step 2: 运行完整静态、语法和资产门禁**

```powershell
node --check gallery/sojourn/sojourn.js
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
& 'C:\Users\Ara\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' work/verify-sojourn-collector-asset.py
```

Expected: JavaScript syntax passes；14/14 tests pass；collector asset gate passes。

- [ ] **Step 3: 在真实 Chromium 验证默认与拖拽状态**

At 1440×900:

1. Open `/gallery/sojourn/`, skip or complete the automatic journey, and capture `outputs/sojourn-upper-default-1440x900.png`.
2. Confirm Chinese title, eight bottle labels and return link are readable; default upper imagery is present but weaker than bottles and route.
3. Drag the route handle across the central upper reveal area and capture `outputs/sojourn-upper-drag-1440x900.png` while dragging.
4. Confirm the reveal center follows the droplet, only nearby contour/copy/stamps strengthen, and no station click target is blocked.
5. Read console and page metrics: `document.documentElement.scrollWidth - innerWidth === 0`, console errors = 0, warnings = 0.

- [ ] **Step 4: 验证八站完成、典藏聚焦与返回**

At 1440×900:

1. Traverse all eight route stops using ArrowRight/End plus pointer interaction; confirm `aria-valuemax` remains 8.
2. Capture `outputs/sojourn-upper-complete-1440x900.png` after `.route-complete` and `.archive-station.is-unlocked` are present.
3. Confirm the gold stitch reaches the endpoint, the full collector was absent before unlock, and the real bottle is now 1.55–1.75× nearby bottles without covering Iris or Sun&Moon.
4. Click the collector, capture `outputs/sojourn-upper-collector-focus-1440x900.png`, and verify name, English name, three scent stages, bottle art and Collector's Edition marker.
5. Press Escape and use the explicit back control; both must return to overview and restore focus to `#archiveStation`.
6. Repeat the default and completed overview checks at 1280×720; do not change mobile CSS.

- [ ] **Step 5: 生成一次性视觉拼图**

Create `work/make-sojourn-upper-contact-sheet.py`:

```python
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path("outputs")
items = [
    ("DEFAULT", OUT / "sojourn-upper-default-1440x900.png"),
    ("DRAG REVEAL", OUT / "sojourn-upper-drag-1440x900.png"),
    ("EIGHT STOPS + COLLECTOR", OUT / "sojourn-upper-complete-1440x900.png"),
    ("COLLECTOR FOCUS", OUT / "sojourn-upper-collector-focus-1440x900.png"),
]
thumbs = []
for label, path in items:
    image = Image.open(path).convert("RGB")
    image.thumbnail((720, 450))
    canvas = Image.new("RGB", (740, 490), "#17140f")
    canvas.paste(image, ((740 - image.width) // 2, 28))
    ImageDraw.Draw(canvas).text((14, 8), label, fill="#d9c39f")
    thumbs.append(canvas)
sheet = Image.new("RGB", (1480, 980), "#0f0d0a")
for index, image in enumerate(thumbs):
    sheet.paste(image, ((index % 2) * 740, (index // 2) * 490))
sheet.save(OUT / "sojourn-upper-contact-sheet.png", quality=92)
```

Run:

```powershell
& 'C:\Users\Ara\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' work/make-sojourn-upper-contact-sheet.py
```

Inspect the contact sheet once. Pass only if upper imagery does not crowd the title, the active reveal is localized, the collector is visibly superior to eight regular bottles, and focus text is unobstructed.

- [ ] **Step 6: 更新不超过 100 行的交接说明**

Update `SOJOURN-GALLERY-HANDOFF.md` with:

- A「地理漫游 · 路书显影」完成状态。
- 正式 collector asset、verifier、screenshots and contact-sheet paths。
- 14/14 static tests, asset gate, console and overflow results。
- Desktop-only boundary and unchanged seasons hashes。
- Exact rollback commit before this feature and the latest completion commit。

- [ ] **Step 7: 最终提交**

```powershell
git add gallery/sojourn/index.html gallery/sojourn/sojourn.css gallery/sojourn/sojourn.js tests/sojourn-gallery.test.mjs work/make-sojourn-upper-contact-sheet.py outputs/sojourn-upper-default-1440x900.png outputs/sojourn-upper-drag-1440x900.png outputs/sojourn-upper-complete-1440x900.png outputs/sojourn-upper-collector-focus-1440x900.png outputs/sojourn-upper-contact-sheet.png SOJOURN-GALLERY-HANDOFF.md
git commit -m "test: verify sojourn cartography and collector"
```

- [ ] **Step 8: 最终回归**

```powershell
git status --short
node --check gallery/sojourn/sojourn.js
node --test --experimental-test-isolation=none tests/sojourn-gallery.test.mjs
& 'C:\Users\Ara\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' work/verify-sojourn-collector-asset.py
```

Expected: only unrelated pre-existing user files remain untracked/modified; syntax passes, 14/14 tests pass, asset gate passes。
