const products = [
  {
    en: "Blur", cn: "花非花 · 雾非雾", kicker: "第一站 · 失焦之地", motion: "blur",
    file: "sojourn-01-blur.png", accent: "#cbb98f",
    story: "看不清的时候，雾替你保留了继续前行的理由。停在这里，不必急着辨认远方；轮廓消失以后，感官才开始记住光。",
    art: "磨砂白玻璃被一层晨雾覆住，半透明蚕丝绕过瓶颈。极淡米白的液体把光揉成柔软的边缘，让瓶身像一页尚未显影的旅途底片。",
    notes: { top: "白牡丹 · 梨 · 薄雾", heart: "茉莉 · 桂花 · 蚕丝", base: "白麝香 · 金色木" },
    inscription: "雾并不遮路，它只是让你用更慢的速度看见。",
    x: "12%", y: "76%", mx: "27%", my: "12%", depth: .78
  },
  {
    en: "Conflicts", cn: "结", kicker: "第二站 · 绳结之间", motion: "conflicts",
    file: "sojourn-02-conflicts.png", accent: "#9a5b31",
    story: "没有解开的绳结，也可以成为下一段路的坐标。你不必抹平相反的力量；拉扯本身，会慢慢显出关系的形状。",
    art: "深琥珀液体像陈年烈酒沉在厚玻璃里，皮革绳在瓶颈打成半解的结。暖侧光让结的投影落入瓶身，仿佛冲突拥有自己的年轮。",
    notes: { top: "小豆蔻 · 黑胡椒", heart: "雪松 · 丁香 · 劳丹脂", base: "沉香 · 皮革 · 桦木焦油" },
    inscription: "有些结不是为了打开，而是提醒两端仍彼此相连。",
    x: "27%", y: "71%", mx: "70%", my: "24%", depth: .9
  },
  {
    en: "Flirt", cn: "风骚", kicker: "第三站 · 颜色误认", motion: "flirt",
    file: "sojourn-03-flirt.png", accent: "#d28b68",
    story: "被误解的颜色，在雨里重新认领自己的名字。轻盈不是逃避，明艳也不是取悦；它们只是生命拒绝沉默的方式。",
    art: "玫瑰金液体贴着透明玻璃泛起花瓣般的暖光，一缕红丝停在瓶口。瓶中细密的金色脉络像花瓣裂纹，把亲密与锋芒留在同一层表面。",
    notes: { top: "粉红胡椒 · 藏红花", heart: "五月玫瑰 · 牡丹", base: "麝香 · 檀木 · 香草" },
    inscription: "不闭合的花瓣，才给风留下进出的地方。",
    x: "35%", y: "57%", mx: "28%", my: "36%", depth: .82
  },
  {
    en: "Babel", cn: "摩登巅", kicker: "第四站 · 回声高塔", motion: "babel",
    file: "sojourn-04-babel.png", accent: "#87919a",
    story: "站到最高处，才听见距离本身发出的回声。城市把语言垒得很高，而真正被理解的瞬间，往往发生在沉默落下之后。",
    art: "冷灰蓝液体被竖直玻璃纹切成一格格幕墙，瓶身像一座克制的微型高塔。清冷顶光沿直线下坠，把金属、水泥与雨后的天空叠在一起。",
    notes: { top: "杜松 · 柠檬 · 金属调", heart: "雪松 · 鸢尾", base: "麝香 · 琥珀 · 水泥调" },
    inscription: "高度制造回声，停驻才让回声找到听者。",
    x: "51%", y: "61%", mx: "72%", my: "48%", depth: 1
  },
  {
    en: "Breach", cn: "围城", kicker: "第五站 · 墙的记忆", motion: "breach",
    file: "sojourn-05-breach.png", accent: "#a86537",
    story: "雨沿裂缝渗入，墙开始记得它曾经不是墙。防守保护过你，也困住过你；一道微光足以让边界重新成为门。",
    art: "暖褐偏紫的液体深得像烟墨，瓶身中央被一条细金裂纹贯穿。光从缝隙内部渗出，两侧仍保留暗影，让破损成为唯一的出口。",
    notes: { top: "焚香 · 榄香", heart: "玫瑰 · 没药 · 广藿香", base: "乳香 · 檀木 · 安息香" },
    inscription: "墙第一次承认光，是在它出现裂缝的时候。",
    x: "59%", y: "46%", mx: "27%", my: "60%", depth: 1.08
  },
  {
    en: "Adieu", cn: "再别", kicker: "第六站 · 湿润站台", motion: "adieu",
    file: "sojourn-06-adieu.png", accent: "#c49657",
    story: "离开不是消失，是把长影留在仍然湿润的站台。告别让时间有了方向，也让那些来不及说完的话，变成往后路上的微光。",
    art: "淡茶色玻璃夹着一页泛黄纸莎草，像被雨水晕开的车票或旧信。黄昏侧逆光穿过液体，把纸影和瓶影一起拉向看不见的远处。",
    notes: { top: "佛手柑 · 红茶 · 柠檬", heart: "鸢尾 · 纸莎草", base: "雪松 · 香草 · 麝香" },
    inscription: "列车带走名字，站台替你保留最后一次回望。",
    x: "72%", y: "33%", mx: "71%", my: "72%", depth: .92
  },
  {
    en: "Iris", cn: "瞳孔", kicker: "第七站 · 闭眼之后", motion: "iris",
    file: "sojourn-07-iris.png", accent: "#665086",
    story: "闭上眼以后，残像反而成为最清楚的方向。凝视不只发生在眼前；那些进入身体的颜色，会在黑暗里继续发光。",
    art: "深紫液体由蓝向紫沉落，同心圆纹在瓶身中央聚成虹膜，金色瞳仁保持一点不动的亮。细光从中心射出，让瓶子像正在安静地回望。",
    notes: { top: "胡萝卜籽 · 醛香", heart: "鸢尾 · 含羞草 · 紫罗兰", base: "麝香 · 檀木 · 琥珀种子" },
    inscription: "当世界熄灯，瞳孔才把内部的星图展开。",
    x: "84%", y: "29%", mx: "27%", my: "84%", depth: 1.03
  },
  {
    en: "Sun&Moon", cn: "日月煎", kicker: "第八站 · 同一束光", motion: "sun-moon",
    file: "sojourn-08-sun-and-moon.png", accent: "#d49a27",
    story: "用最慢的火，把走过的日与夜熬成同一束光。抵达并非旅程终点，而是终于能同时容纳明亮与阴影。",
    art: "半金半黑的渐变玻璃像日月在瓶中交界，暗金液体带着纸莎草般的细纹。顶部光晕与底部暗影缓慢相融，仿佛时间正在低温煎煮。",
    notes: { top: "当归 · 苦橙叶", heart: "没药 · 纸莎草 · 沉香", base: "安息香 · 檀木 · 琥珀" },
    inscription: "日与月从不相遇，却共同完成一整天的光。",
    x: "89%", y: "51%", mx: "71%", my: "96%", depth: .84
  }
];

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

const body = document.body;
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bottlePath = (file) => `../../images/sojourn/${file}`;
const journeyBottle = document.getElementById("journeyBottle");
const journeyWrap = document.querySelector(".journey-bottle-wrap");
const journeyKicker = document.getElementById("journeyKicker");
const journeyTitle = document.getElementById("journeyTitle");
const journeyText = document.getElementById("journeyText");
const journeyIndex = document.getElementById("journeyIndex");
const journeyNumber = document.getElementById("journeyNumber");
const journeyProgress = document.getElementById("journeyProgress");
const focusPanel = document.getElementById("focusPanel");
const archiveStation = document.getElementById("archiveStation");
let journeyTimers = [];
let focusIndex = 0;
let previousFocus = null;
let focusKind = "product";
let silkController = null;
const visitedStations = new Set();
const routeStops = [0, 0.145, 0.285, 0.425, 0.565, 0.705, 0.845, 1];

const motionLayers = {
  blur: `
    <i class="motion-fog motion-fog--a"></i>
    <i class="motion-fog motion-fog--b"></i>
    <i class="motion-focus-ring"></i>`,
  conflicts: `
    <i class="motion-thread motion-thread--left"></i>
    <i class="motion-thread motion-thread--right"></i>
    <b class="motion-knot"><i></i></b>`,
  flirt: `
    <svg class="motion-svg motion-flirt" viewBox="0 0 240 360">
      <path class="flirt-petal flirt-petal--a" pathLength="100" d="M112 288 C28 231 37 120 116 72 C197 119 199 225 112 288"></path>
      <path class="flirt-petal flirt-petal--b" pathLength="100" d="M113 286 C57 226 69 155 118 112 C170 158 166 232 113 286"></path>
      <circle class="flirt-bead" r="3"><animateMotion dur="8s" repeatCount="indefinite" path="M112 288 C28 231 37 120 116 72 C197 119 199 225 112 288"></animateMotion></circle>
    </svg>`,
  babel: `
    <i class="babel-rain babel-rain--1"></i><i class="babel-rain babel-rain--2"></i>
    <i class="babel-rain babel-rain--3"></i><i class="babel-rain babel-rain--4"></i>
    <i class="babel-rain babel-rain--5"></i><i class="babel-horizon"></i>`,
  breach: `
    <svg class="motion-svg motion-breach" viewBox="0 0 240 360">
      <path class="breach-shadow" d="M129 38 L119 91 L128 133 L113 177 L122 222 L106 270 L113 330"></path>
      <path class="breach-light" pathLength="100" d="M129 38 L119 91 L128 133 L113 177 L122 222 L106 270 L113 330"></path>
    </svg>`,
  adieu: `
    <i class="adieu-shadow"></i>
    <i class="adieu-ticket"><b></b></i>
    <i class="adieu-ink"></i>`,
  iris: `
    <i class="iris-ring iris-ring--outer"></i>
    <i class="iris-ring iris-ring--middle"></i>
    <i class="iris-ring iris-ring--inner"></i>
    <b class="iris-pupil"></b>`,
  "sun-moon": `
    <i class="celestial-disc celestial-disc--sun"></i>
    <i class="celestial-disc celestial-disc--moon"></i>
    <b class="celestial-corona"></b>`
};

function createMotionScene(product, compact = false) {
  const modifier = compact ? " motion-scene--compact" : "";
  return `<span class="motion-scene motion-scene--${product.motion}${modifier}" data-scene="${product.motion}" aria-hidden="true">${motionLayers[product.motion]}</span>`;
}

function applyProductMotion(product) {
  focusPanel.dataset.product = product.motion;
  document.getElementById("focusMotionScene").innerHTML = createMotionScene(product);
}

function setAmbientPaused(paused) {
  body.classList.toggle("ambient-paused", paused);
  document.querySelectorAll(".journey-route, .overview-route").forEach((route) => {
    if (paused) route.pauseAnimations?.();
    else route.unpauseAnimations?.();
  });
}

function setMode(mode) {
  body.dataset.mode = mode;
  const journeyRoute = document.querySelector(".journey-route");
  const overviewRoute = document.querySelector(".overview-route");
  if (mode === "journey") {
    journeyRoute?.unpauseAnimations?.();
    overviewRoute?.pauseAnimations?.();
  } else if (mode === "overview") {
    journeyRoute?.pauseAnimations?.();
    overviewRoute?.unpauseAnimations?.();
  } else {
    journeyRoute?.pauseAnimations?.();
    overviewRoute?.pauseAnimations?.();
  }
  silkController?.onMode(mode);
}

function clearJourneyTimers() {
  journeyTimers.forEach(window.clearTimeout);
  journeyTimers = [];
}

function showJourneyStop(index, instant = false) {
  const product = products[index];
  const commit = () => {
    document.documentElement.style.setProperty("--active-accent", product.accent);
    document.documentElement.style.setProperty("--route-progress", `${((index + 1) / products.length) * 100}`);
    journeyWrap.dataset.product = product.motion;
    document.getElementById("journeyMotionScene").innerHTML = createMotionScene(product);
    journeyBottle.src = bottlePath(product.file);
    journeyBottle.alt = `${product.en} 香水瓶`;
    journeyKicker.textContent = product.kicker;
    journeyTitle.textContent = product.en;
    journeyText.textContent = product.story;
    journeyIndex.textContent = String(index + 1).padStart(2, "0");
    journeyNumber.textContent = String(index + 1).padStart(2, "0");
    journeyProgress.style.width = `${((index + 1) / products.length) * 100}%`;
    journeyWrap.classList.remove("is-changing");
  };
  if (instant) return commit();
  journeyWrap.classList.add("is-changing");
  window.setTimeout(commit, 250);
}

function startJourney() {
  clearJourneyTimers();
  window.scrollTo(0, 0);
  setMode("journey");
  showJourneyStop(0, true);
  if (reducedMotion) {
    journeyTimers.push(window.setTimeout(finishJourney, 1200));
    return;
  }
  products.slice(1).forEach((_, offset) => {
    journeyTimers.push(window.setTimeout(() => showJourneyStop(offset + 1), 1250 * (offset + 1)));
  });
  journeyTimers.push(window.setTimeout(finishJourney, 1250 * products.length + 550));
}

function finishJourney() {
  clearJourneyTimers();
  document.activeElement?.blur();
  setMode("overview");
  requestAnimationFrame(() => {
    window.scrollTo(0, 0);
    document.getElementById("routeHandle")?.focus({ preventScroll: true });
  });
  window.setTimeout(() => window.scrollTo(0, 0), 80);
}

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

function resetFocus() {
  focusPanel.classList.remove("is-visible");
  window.setTimeout(() => {
    focusPanel.hidden = true;
    body.classList.remove("focus-open");
    previousFocus?.focus({ preventScroll: true });
  }, reducedMotion ? 0 : 650);
}

function buildStations() {
  const stationRoot = document.getElementById("stations");
  products.forEach((product, index) => {
    const station = document.createElement("button");
    station.type = "button";
    station.className = "station";
    station.dataset.product = product.motion;
    station.setAttribute("role", "listitem");
    station.setAttribute("aria-label", `查看 ${product.en}，${product.cn}`);
    station.style.cssText = `--x:${product.x};--y:${product.y};--mx:${product.mx};--my:${product.my};--depth:${product.depth};--delay:${index * .09}s`;
    station.innerHTML = `${createMotionScene(product, true)}<img src="${bottlePath(product.file)}" alt=""><span class="station-label"><b>${String(index + 1).padStart(2, "0")} · ${product.en}</b><span>${product.cn}</span></span>`;
    station.addEventListener("pointerenter", () => {
      if (body.dataset.mode === "overview" && !silkController?.dragging) snapToStation(index, { markVisited: false });
    });
    station.addEventListener("focus", () => {
      if (body.dataset.mode === "overview") snapToStation(index, { markVisited: false });
    });
    station.addEventListener("click", () => {
      activateStation(index, { markVisited: true });
      focusProduct(index);
    });
    station.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        focusProduct(index);
      }
    });
    stationRoot.appendChild(station);
  });
}

function nearestStop(progress) {
  return routeStops.reduce((best, stop, index) => (
    Math.abs(stop - progress) < Math.abs(routeStops[best] - progress) ? index : best
  ), 0);
}

function refreshRouteSamples() {
  if (!silkController) return;
  const { guide, svg } = silkController;
  const length = guide.getTotalLength();
  const ctm = svg.getScreenCTM();
  if (!ctm) return;
  silkController.length = length;
  silkController.samples = Array.from({ length: 97 }, (_, index) => {
    const progress = index / 96;
    const point = guide.getPointAtLength(length * progress);
    const screen = new DOMPoint(point.x, point.y).matrixTransform(ctm);
    return { x: point.x, y: point.y, screenX: screen.x, screenY: screen.y, progress };
  });
}

function projectPointerToRoute(clientX, clientY) {
  if (!silkController?.samples.length) return { progress: 0, point: { x: 0, y: 0 }, local: { x: 0, y: 0 } };
  let nearest = silkController.samples[0];
  let nearestDistance = Infinity;
  silkController.samples.forEach((sample) => {
    const dx = sample.screenX - clientX;
    const dy = sample.screenY - clientY;
    const distance = dx * dx + dy * dy;
    if (distance < nearestDistance) {
      nearest = sample;
      nearestDistance = distance;
    }
  });
  const inverse = silkController.svg.getScreenCTM()?.inverse();
  const local = inverse
    ? new DOMPoint(clientX, clientY).matrixTransform(inverse)
    : { x: nearest.x, y: nearest.y };
  return { progress: nearest.progress, point: nearest, local };
}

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
function activateStation(index, { markVisited = false } = {}) {
  if (!silkController) return;
  const safeIndex = Math.max(0, Math.min(products.length - 1, index));
  const product = products[safeIndex];
  silkController.activeIndex = safeIndex;
  body.dataset.activeStation = String(safeIndex + 1);
  document.querySelectorAll(".station").forEach((station, stationIndex) => {
    station.classList.toggle("is-active", stationIndex === safeIndex);
    station.setAttribute("aria-current", stationIndex === safeIndex ? "true" : "false");
  });
  document.documentElement.style.setProperty("--active-accent", product.accent);
  silkController.handle.setAttribute("aria-valuenow", String(safeIndex + 1));
  silkController.handle.setAttribute("aria-valuetext", `${product.kicker}，${product.en}，${product.cn}`);
  silkController.previewNumber.textContent = `${String(safeIndex + 1).padStart(2, "0")} / 08`;
  silkController.previewTitle.textContent = product.en;
  silkController.previewChinese.textContent = product.cn;
  if (markVisited) visitedStations.add(safeIndex);
  document.querySelectorAll(".station").forEach((station, stationIndex) => {
    station.classList.toggle("is-visited", visitedStations.has(stationIndex));
  });
  if (visitedStations.size === products.length) {
    silkController.stage.classList.add("route-complete");
    archiveStation.classList.add("is-unlocked");
    archiveStation.setAttribute("aria-disabled", "false");
    archiveStation.setAttribute("aria-label", "典藏终点已显现，查看我故臆想");
    document.getElementById("archiveStatus").textContent = "典藏终点 · 我故臆想";
    silkController.hint.innerHTML = "<span aria-hidden=\"true\">✦</span> 八次驻足，已经缝成一条属于你的雨路";
  } else {
    silkController.hint.innerHTML = `<span aria-hidden="true">↔</span> ${product.kicker} · 松开雨滴即可驻足`;
  }
  if (silkController.length > 0) {
    const mapPoint = silkController.guide.getPointAtLength(silkController.length * silkController.progress);
    updateCartography(mapPoint, safeIndex);
  }
}

function setRouteProgress(progress, { rawPointer = null, markVisited = false } = {}) {
  if (!silkController) return;
  const value = Math.max(0, Math.min(1, progress));
  silkController.progress = value;
  silkController.handleShell.classList.toggle("is-near-end", value > .78);
  silkController.wet.style.strokeDashoffset = String(100 - value * 100);
  silkController.stage.style.setProperty("--route-progress", String(value));
  const point = silkController.guide.getPointAtLength(silkController.length * value);
  updateCartography(point, silkController.activeIndex);
  const ctm = silkController.svg.getScreenCTM();
  if (ctm) {
    const screen = new DOMPoint(point.x, point.y).matrixTransform(ctm);
    const rect = silkController.stage.getBoundingClientRect();
    let x = screen.x;
    let y = screen.y;
    if (rawPointer && !reducedMotion) {
      const dx = rawPointer.clientX - screen.x;
      const dy = rawPointer.clientY - screen.y;
      const distance = Math.hypot(dx, dy) || 1;
      const pull = Math.min(56, distance);
      x += dx / distance * pull;
      y += dy / distance * pull;
    }
    silkController.handleShell.style.left = `${x - rect.left}px`;
    silkController.handleShell.style.top = `${y - rect.top}px`;
  }
  activateStation(nearestStop(value), { markVisited });
}

function renderSilkTension(clientX, clientY) {
  if (!silkController || reducedMotion) return;
  const projection = projectPointerToRoute(clientX, clientY);
  const routePoint = projection.point;
  let pullX = projection.local.x - routePoint.x;
  let pullY = projection.local.y - routePoint.y;
  const pullLength = Math.hypot(pullX, pullY) || 1;
  const limit = Math.min(78, pullLength);
  pullX = pullX / pullLength * limit;
  pullY = pullY / pullLength * limit;

  const buildPath = (strandOffset, irregularity) => silkController.samples.map((sample, index, samples) => {
    const distance = Math.abs(sample.progress - projection.progress);
    const influence = distance < .13 ? Math.pow(Math.cos(distance / .13 * Math.PI / 2), 2) : 0;
    const previous = samples[Math.max(0, index - 1)];
    const next = samples[Math.min(samples.length - 1, index + 1)];
    const tangentX = next.x - previous.x;
    const tangentY = next.y - previous.y;
    const tangentLength = Math.hypot(tangentX, tangentY) || 1;
    const normalX = -tangentY / tangentLength;
    const normalY = tangentX / tangentLength;
    const fiber = strandOffset + Math.sin(index * 1.73) * irregularity;
    const x = sample.x + pullX * influence + normalX * fiber;
    const y = sample.y + pullY * influence + normalY * fiber;
    return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");

  silkController.strandShadow.setAttribute("d", buildPath(5, 1.2));
  silkController.strandBody.setAttribute("d", buildPath(0, .8));
  silkController.strandGlint.setAttribute("d", buildPath(-3, .55));
  silkController.wet.setAttribute("d", buildPath(0, .35));
}

function resetSilkTension() {
  if (!silkController) return;
  [silkController.strandShadow, silkController.strandBody, silkController.strandGlint, silkController.wet]
    .forEach((strand) => strand.setAttribute("d", silkController.basePath));
}

function snapToStation(index, { markVisited = true, userInitiated = false } = {}) {
  if (!silkController) return;
  const safeIndex = Math.max(0, Math.min(products.length - 1, index));
  if (userInitiated) silkController.cancelIdle();
  silkController.stage.classList.add("is-snapping");
  resetSilkTension();
  setRouteProgress(routeStops[safeIndex], { markVisited });
  window.setTimeout(() => silkController?.stage.classList.remove("is-snapping"), reducedMotion ? 0 : 520);
}

function createSilkController() {
  const stage = document.getElementById("silkStage");
  const svg = document.getElementById("interactiveRoute");
  const guide = document.getElementById("routeGuide");
  const handle = document.getElementById("routeHandle");
  const routeHit = document.getElementById("routeHit");
  if (!stage || !svg || !guide || !handle || !routeHit) return null;

  const state = {
    stage,
    svg,
    guide,
    handle,
    routeHit,
    wet: document.getElementById("routeWet"),
    strandShadow: document.getElementById("silkStrandShadow"),
    strandBody: document.getElementById("silkStrandBody"),
    strandGlint: document.getElementById("silkStrandGlint"),
    handleShell: document.getElementById("routeHandleShell"),
    previewNumber: document.getElementById("routePreviewNumber"),
    previewTitle: document.getElementById("routePreviewTitle"),
    previewChinese: document.getElementById("routePreviewChinese"),
    hint: document.getElementById("routeHint"),
    basePath: guide.getAttribute("d"),
    samples: [],
    length: 0,
    progress: 0,
    activeIndex: 0,
    dragging: false,
    pointerId: null,
    idleTimer: 0,
    userEngaged: false,
    cancelIdle() {
      this.userEngaged = true;
      window.clearTimeout(this.idleTimer);
      this.stage.classList.remove("is-idle-tour");
    },
    scheduleIdle() {
      window.clearTimeout(this.idleTimer);
      if (reducedMotion || this.userEngaged || body.dataset.mode !== "overview") return;
      this.idleTimer = window.setTimeout(() => {
        if (body.dataset.mode !== "overview" || this.userEngaged) return;
        this.stage.classList.add("is-idle-tour");
        const next = Math.min(2, this.activeIndex + 1);
        snapToStation(next, { markVisited: false });
        this.idleTimer = window.setTimeout(() => this.stage.classList.remove("is-idle-tour"), 2200);
      }, 2400);
    },
    onMode(mode) {
      if (mode === "overview") {
        requestAnimationFrame(() => {
          refreshRouteSamples();
          setRouteProgress(this.progress, { markVisited: false });
          this.scheduleIdle();
        });
      } else {
        window.clearTimeout(this.idleTimer);
      }
    }
  };
  silkController = state;
  refreshRouteSamples();
  activateStation(0, { markVisited: true });
  setRouteProgress(0, { markVisited: false });

  const beginDrag = (event) => {
    if (body.dataset.mode !== "overview") return;
    event.preventDefault();
    state.cancelIdle();
    state.dragging = true;
    state.pointerId = event.pointerId;
    stage.classList.add("is-dragging");
    handle.setPointerCapture?.(event.pointerId);
    const projection = projectPointerToRoute(event.clientX, event.clientY);
    setRouteProgress(projection.progress, { rawPointer: event, markVisited: true });
    renderSilkTension(event.clientX, event.clientY);
  };
  const moveDrag = (event) => {
    if (!state.dragging || event.pointerId !== state.pointerId) return;
    event.preventDefault();
    const projection = projectPointerToRoute(event.clientX, event.clientY);
    setRouteProgress(projection.progress, { rawPointer: event, markVisited: true });
    renderSilkTension(event.clientX, event.clientY);
  };
  const endDrag = (event) => {
    if (!state.dragging || event.pointerId !== state.pointerId) return;
    state.dragging = false;
    state.pointerId = null;
    stage.classList.remove("is-dragging");
    handle.releasePointerCapture?.(event.pointerId);
    snapToStation(nearestStop(state.progress), { markVisited: true });
  };

  handle.addEventListener("pointerdown", beginDrag);
  routeHit.addEventListener("pointerdown", beginDrag);
  window.addEventListener("pointermove", moveDrag, { passive: false });
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  handle.addEventListener("keydown", (event) => {
    const keyMap = {
      ArrowRight: Math.min(products.length - 1, state.activeIndex + 1),
      ArrowDown: Math.min(products.length - 1, state.activeIndex + 1),
      ArrowLeft: Math.max(0, state.activeIndex - 1),
      ArrowUp: Math.max(0, state.activeIndex - 1),
      Home: 0,
      End: products.length - 1
    };
    if (event.key in keyMap) {
      event.preventDefault();
      snapToStation(keyMap[event.key], { markVisited: true, userInitiated: true });
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      state.cancelIdle();
      focusProduct(state.activeIndex);
    }
  });
  archiveStation.addEventListener("click", () => {
    state.cancelIdle();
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
  window.addEventListener("resize", () => {
    refreshRouteSamples();
    setRouteProgress(state.progress, { markVisited: false });
  });
  return state;
}

document.getElementById("enterJourney").addEventListener("click", startJourney);
document.getElementById("skipJourney").addEventListener("click", finishJourney);
document.getElementById("replayJourney").addEventListener("click", startJourney);
document.getElementById("focusClose").addEventListener("click", resetFocus);
function stepFocusedProduct(delta) {
  if (focusKind === "product") focusProduct(focusIndex + delta);
}

document.getElementById("focusPrev").addEventListener("click", () => stepFocusedProduct(-1));
document.getElementById("focusNext").addEventListener("click", () => stepFocusedProduct(1));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !focusPanel.hidden) resetFocus();
  if (focusPanel.hidden) return;
  if (focusKind === "collector") return;
  if (event.key === "ArrowLeft") focusProduct(focusIndex - 1);
  if (event.key === "ArrowRight") focusProduct(focusIndex + 1);
});
document.addEventListener("visibilitychange", () => setAmbientPaused(document.hidden));

buildStations();
createSilkController();

if (reducedMotion) {
  setMode("overview");
} else {
  setMode("intro");
}
