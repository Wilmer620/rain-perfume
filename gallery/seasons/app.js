const ASSET_ROOT = ".";
const INGREDIENT_ROOT = "assets/ingredients";

export const SEASON_ORDER = Object.freeze(["spring", "summer", "autumn", "winter"]);

export const SEASONS = Object.freeze({
  spring: {
    id: "spring", number: "01 · SPRING", nameCn: "春之生", nameEn: "BIRTH OF SPRING", short: "春",
    bottle: ASSET_ROOT + "/seasons-spring.png",
    story: "第一场雨穿过橙花与铃兰，白茶暖雾升起，蕨叶和湿润泥土重新呼吸。",
    notes: { top: "橙花 · 佛手柑 · 绿叶", heart: "铃兰 · 白茶 · 蕨类", base: "白麝香 · 雪松 · 泥土调" },
  },
  summer: {
    id: "summer", number: "02 · SUMMER", nameCn: "夏之长", nameEn: "GROWTH OF SUMMER", short: "夏",
    bottle: ASSET_ROOT + "/seasons-summer.png",
    story: "太阳雨切开熟透的无花果，杜松留下清冽阴影，花朵在最盛的日光里同时舒展。",
    notes: { top: "无花果 · 杜松", heart: "茉莉 · 玫瑰 · 紫藤", base: "檀木 · 麝香 · 琥珀" },
  },
  autumn: {
    id: "autumn", number: "03 · AUTUMN", nameCn: "秋之收", nameEn: "HARVEST OF AUTUMN", short: "秋",
    bottle: ASSET_ROOT + "/seasons-autumn.png",
    story: "桂花与红茶随斜雨沉降，丰盛凝成琥珀，时间从此拥有重量。",
    notes: { top: "桂花 · 红茶 · 佛手柑", heart: "鸢尾 · 纸莎草 · 沉香", base: "安息香 · 香草 · 雪松" },
  },
  winter: {
    id: "winter", number: "04 · WINTER", nameCn: "冬之藏", nameEn: "STILLNESS OF WINTER", short: "冬",
    bottle: ASSET_ROOT + "/seasons-winter.png",
    story: "焚香穿过霜雾，树脂在冻雨之下保存微光，为下一次生长保留核心。",
    notes: { top: "焚香 · 榄香 · 醛香", heart: "没药 · 檀木 · 乳香", base: "劳丹脂 · 皮革 · 琥珀" },
  },
  collection: {
    id: "collection", number: "COLLECTION · THE RIVER", nameCn: "新时代迁流", nameEn: "THE RIVER OF SEASONS", short: "河心",
    bottle: ASSET_ROOT + "/seasons-mother-recut-v2.png",
    story: "四季不在这里结束。竹叶与白茶把时间重新引回河心，所有经过都成为下一次出发。",
    notes: { top: "竹叶 · 薄荷 · 柑橘", heart: "桂花 · 白茶 · 紫藤", base: "白麝香 · 檀木 · 米浆" },
  },
});

export const INGREDIENTS = Object.freeze({
  spring: [
    { filename: "spring-orange-blossom.png", role: "drift" },
    { filename: "spring-lily-of-the-valley.png", role: "fall" },
    { filename: "spring-bergamot-peel.png", role: "unfurl" },
    { filename: "spring-white-tea-steam.png", role: "rise" },
    { filename: "spring-fern-frond.png", role: "unfurl" },
    { filename: "spring-wet-soil-rain.png", role: "splash" },
  ],
  summer: [
    { filename: "summer-fig-whole.png", role: "match-cut" },
    { filename: "summer-fig-half.png", role: "hero" },
    { filename: "summer-juniper-berries.png", role: "roll" },
    { filename: "summer-jasmine.png", role: "bloom" },
    { filename: "summer-rose.png", role: "bloom" },
    { filename: "summer-wisteria.png", role: "sway" },
    { filename: "summer-amber-resin.png", role: "glow" },
  ],
  autumn: [
    { filename: "autumn-osmanthus.png", role: "fall" },
    { filename: "autumn-red-tea-leaves.png", role: "spiral" },
    { filename: "autumn-iris.png", role: "shadow" },
    { filename: "autumn-papyrus.png", role: "wipe" },
    { filename: "autumn-agarwood.png", role: "settle" },
    { filename: "autumn-vanilla-pod.png", role: "drift" },
    { filename: "autumn-cedar-sprig.png", role: "shadow" },
  ],
  winter: [
    { filename: "winter-incense-smoke.png", role: "rise" },
    { filename: "winter-frankincense-resin.png", role: "glow" },
    { filename: "winter-myrrh-resin.png", role: "glow" },
    { filename: "winter-frost-crystal.png", role: "grow" },
    { filename: "winter-leather.png", role: "texture" },
    { filename: "winter-amber-resin.png", role: "glow" },
  ],
  collection: [
    { filename: "collection-bamboo-leaf.png", role: "light" },
    { filename: "collection-white-tea-leaf.png", role: "light" },
  ],
});

const PALETTE = Object.freeze({
  spring: { deep: "oklch(0.235 0.068 12)", glow: "oklch(0.61 0.13 12 / .72)", detail: "oklch(0.67 0.12 12 / .42)", shadow: "oklch(0.31 0.08 12 / .3)" },
  summer: { deep: "oklch(0.225 0.055 92)", glow: "oklch(0.68 0.13 92 / .72)", detail: "oklch(0.70 0.14 92 / .38)", shadow: "oklch(0.30 0.08 42 / .32)" },
  autumn: { deep: "oklch(0.205 0.062 45)", glow: "oklch(0.56 0.14 45 / .72)", detail: "oklch(0.59 0.13 45 / .42)", shadow: "oklch(0.27 0.09 40 / .34)" },
  winter: { deep: "oklch(0.215 0.052 235)", glow: "oklch(0.59 0.09 235 / .74)", detail: "oklch(0.64 0.09 235 / .42)", shadow: "oklch(0.27 0.07 242 / .34)" },
  collection: { deep: "oklch(0.18 0.035 215)", glow: "oklch(0.63 0.085 76 / .48)", detail: "oklch(0.62 0.09 76 / .30)", shadow: "oklch(0.22 0.04 220 / .42)" },
});

const LAYOUTS = Object.freeze({
  spring: [[12,20,.72,-12,.44],[83,17,.62,10,.42],[12,73,.78,-16,.48],[76,74,.66,8,.34],[86,48,.74,8,.42],[32,91,.78,0,.34]],
  summer: [[12,25,.68,-8,.38],[83,23,.82,7,.50],[14,76,.62,-11,.42],[83,77,.66,8,.42],[35,13,.60,-6,.34],[92,46,.72,4,.42],[37,89,.56,0,.36]],
  autumn: [[12,18,.63,-12,.44],[84,18,.60,8,.38],[14,78,.76,-7,.35],[82,76,.78,6,.38],[36,9,.52,-8,.34],[37,90,.58,8,.32],[92,49,.68,4,.28]],
  winter: [[15,20,.72,-8,.42],[83,20,.60,10,.36],[14,79,.60,-9,.34],[84,78,.78,4,.48],[37,91,.72,-4,.24],[91,49,.67,6,.36]],
  collection: [[18,48,.88,-12,.42],[86,45,.82,10,.44]],
});

function normalizeProgress(value) {
  return ((Number(value) % 1) + 1) % 1;
}

export function seasonBlendAt(value) {
  const normalized = normalizeProgress(value);
  const scaled = normalized * SEASON_ORDER.length;
  const index = Math.floor(scaled) % SEASON_ORDER.length;
  return {
    from: SEASON_ORDER[index],
    to: SEASON_ORDER[(index + 1) % SEASON_ORDER.length],
    mix: Number((scaled - Math.floor(scaled)).toFixed(6)),
  };
}

export function nextSeason(id) {
  const index = SEASON_ORDER.indexOf(id);
  return index < 0 ? null : SEASON_ORDER[(index + 1) % SEASON_ORDER.length];
}

export function createJourneyModel() {
  return {
    activeDetail: null,
    isPaused: false,
    arriveAtSeason(id) {
      if (SEASON_ORDER.includes(id)) this.activeDetail = id;
    },
    openDetail(id) {
      if (!SEASONS[id]) return;
      this.activeDetail = id;
      if (id === "collection") this.isPaused = true;
    },
    closeDetail() {
      this.activeDetail = null;
    },
  };
}

function bootstrap() {
  const body = document.body;
  const intro = document.querySelector("#intro");
  const riverView = document.querySelector("#riverView");
  const riverSystem = document.querySelector("#riverSystem");
  const closure = document.querySelector("#closure");
  const detail = document.querySelector("#detail");
  const riverPath = document.querySelector("#riverPath");
  const waveCrest = document.querySelector("#waveCrest");
  const detailBack = document.querySelector("#detailBack");
  const ingredientField = document.querySelector("#ingredientField");
  const rainField = document.querySelector("#rainField");
  const detailAuto = document.querySelector("#detailAuto");
  const ambientA = document.querySelector(".ambient-a");
  const ambientB = document.querySelector(".ambient-b");
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let reduced = reducedQuery.matches;
  let state = "intro";
  let waveAbsolute = .955;
  let targetAbsolute = 1;
  let isPaused = false;
  let firstCycleComplete = false;
  let automaticDetail = false;
  let activeDetail = null;
  let detailTimer = 0;
  let closureTimer = 0;
  let introTimer = 0;
  let previousTime = performance.now();
  const quarterTravelMs = 8600;

  function setState(next) {
    state = next;
    body.dataset.simulationState = next;
    intro.hidden = next !== "intro";
    riverView.hidden = next === "intro";
    closure.hidden = next !== "closure";
    detail.hidden = next !== "detail";
  }

  function setLayer(layer, palette, opacity) {
    layer.style.setProperty("--ambient-deep", palette.deep);
    layer.style.setProperty("--ambient-glow", palette.glow);
    layer.style.setProperty("--ambient-opacity", opacity);
  }

  function setAmbient(value) {
    const blend = seasonBlendAt(value);
    setLayer(ambientA, PALETTE[blend.from], 1);
    setLayer(ambientB, PALETTE[blend.to], blend.mix);
    body.dataset.activeSeason = blend.mix < .5 ? blend.from : blend.to;
    const activeId = body.dataset.activeSeason;
    document.querySelectorAll(".station[data-product]").forEach((station) => {
      station.classList.toggle("is-active", station.dataset.product === activeId);
    });
    document.querySelectorAll("[data-compass]").forEach((item) => {
      item.style.opacity = item.dataset.compass === activeId ? ".08" : "";
    });
  }

  function placeWave(value) {
    if (!riverPath || !waveCrest) return;
    const length = riverPath.getTotalLength();
    const normalized = normalizeProgress(value);
    const point = riverPath.getPointAtLength(normalized * length);
    const nextPoint = riverPath.getPointAtLength(((normalized * length) + 3) % length);
    const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * 180 / Math.PI;
    const depthMix = Math.max(0, Math.min(1, (point.y - 82) / 538));
    const perspective = .82 + depthMix * .22;
    riverSystem.dataset.waveDepth = point.y >= 348 ? "front" : "back";
    waveCrest.setAttribute("transform", "translate(" + point.x + " " + point.y + ") rotate(" + angle + ") scale(" + perspective + ")");
    setAmbient(normalized);
  }

  function clearTimers() {
    window.clearTimeout(detailTimer);
    window.clearTimeout(closureTimer);
    window.clearTimeout(introTimer);
  }

  function renderIngredients(id) {
    ingredientField.replaceChildren();
    const items = INGREDIENTS[id] || [];
    const positions = LAYOUTS[id] || [];
    items.forEach((item, index) => {
      const position = positions[index];
      const image = document.createElement("img");
      image.className = "ingredient role-" + item.role;
      image.src = INGREDIENT_ROOT + "/" + item.filename;
      image.alt = "";
      image.draggable = false;
      image.style.setProperty("--x", position[0] + "%");
      image.style.setProperty("--y", position[1] + "%");
      image.style.setProperty("--scale", position[2]);
      image.style.setProperty("--rotate", position[3] + "deg");
      image.style.setProperty("--opacity", position[4]);
      image.style.animationDelay = (index * -.63) + "s";
      ingredientField.append(image);
    });
  }

  function renderRain(id) {
    rainField.replaceChildren();
    if (id === "collection") return;
    const count = id === "summer" ? 38 : id === "winter" ? 30 : 34;
    for (let index = 0; index < count; index += 1) {
      const drop = document.createElement("i");
      drop.className = "rain-drop";
      drop.style.setProperty("--rain-x", ((index * 37 + 11) % 101) + "%");
      drop.style.setProperty("--rain-length", (30 + (index * 17) % 92) + "px");
      drop.style.setProperty("--rain-opacity", .18 + ((index * 13) % 48) / 100);
      drop.style.setProperty("--rain-speed", (1.8 + ((index * 19) % 27) / 10) + "s");
      drop.style.setProperty("--rain-delay", (-((index * 23) % 40) / 10) + "s");
      drop.style.setProperty("--rain-angle", id === "autumn" ? "12deg" : id === "summer" ? "-5deg" : "3deg");
      rainField.append(drop);
    }
  }

  function renderDetail(id) {
    const data = SEASONS[id];
    const palette = PALETTE[id];
    detail.dataset.season = id;
    detail.style.setProperty("--detail-glow", palette.detail);
    detail.style.setProperty("--detail-shadow", palette.shadow);
    document.querySelector("#detailNumber").textContent = data.number;
    document.querySelector("#detailTitle").textContent = data.nameCn;
    document.querySelector("#detailEn").textContent = data.nameEn;
    document.querySelector("#detailStory").textContent = data.story;
    document.querySelector("#detailTop").textContent = data.notes.top;
    document.querySelector("#detailHeart").textContent = data.notes.heart;
    document.querySelector("#detailBase").textContent = data.notes.base;
    const bottle = document.querySelector("#detailBottle");
    bottle.src = data.bottle;
    bottle.alt = data.nameCn + "香水瓶";
    document.querySelectorAll("[data-route]").forEach((mark) => {
      mark.classList.toggle("is-active", mark.dataset.route === id);
    });
    renderIngredients(id);
    renderRain(id);
    setLayer(ambientA, palette, 1);
    setLayer(ambientB, palette, 0);
  }

  function scheduleAutomaticClose() {
    window.clearTimeout(detailTimer);
    if (!automaticDetail || isPaused || activeDetail === "collection") return;
    detailTimer = window.setTimeout(() => closeDetail(true), 4000);
  }

  function openDetail(id, automatic = false) {
    if (!SEASONS[id]) return;
    if (automatic && id === "collection") return;
    window.clearTimeout(detailTimer);
    activeDetail = id;
    automaticDetail = automatic;
    if (!automatic || id === "collection") isPaused = true;
    renderDetail(id);
    detailAuto.textContent = id === "collection" ? "典藏只由你决定何时离开" : "河流将在片刻后继续";
    setState("detail");
    scheduleAutomaticClose();
  }

  function closeDetail(fromAutomatic = false) {
    if (state !== "detail") return;
    window.clearTimeout(detailTimer);
    const wasAutomatic = automaticDetail;
    const closedId = activeDetail;
    activeDetail = null;
    automaticDetail = false;
    setState("river");
    placeWave(waveAbsolute);
    if (wasAutomatic && fromAutomatic) targetAbsolute += .25;
    else if (closedId !== "collection") isPaused = true;
  }

  function finishClosure(openSpringAfter = true) {
    window.clearTimeout(closureTimer);
    setState("river");
    placeWave(0);
    if (openSpringAfter && !reduced) openDetail("spring", true);
  }

  function showClosure(preview = false) {
    firstCycleComplete = true;
    body.classList.add("cycle-complete");
    setAmbient(.985);
    setState("closure");
    if (!preview) closureTimer = window.setTimeout(() => finishClosure(true), 4200);
  }

  function arriveAtTarget() {
    const quarterIndex = Math.round(targetAbsolute * 4);
    const id = SEASON_ORDER[((quarterIndex % 4) + 4) % 4];
    waveAbsolute = targetAbsolute;
    placeWave(waveAbsolute);
    if (id === "spring" && targetAbsolute >= 2 && !firstCycleComplete) {
      showClosure(false);
      return;
    }
    openDetail(id, true);
  }

  function animate(now) {
    const delta = Math.min(64, now - previousTime);
    previousTime = now;
    if (state === "river" && !isPaused && !reduced) {
      const speed = .25 / quarterTravelMs;
      waveAbsolute = Math.min(targetAbsolute, waveAbsolute + delta * speed);
      placeWave(waveAbsolute);
      if (waveAbsolute >= targetAbsolute - .00001) arriveAtTarget();
    }
    window.requestAnimationFrame(animate);
  }

  function startRiver(skip = false) {
    window.clearTimeout(introTimer);
    if (skip) {
      firstCycleComplete = true;
      body.classList.add("cycle-complete");
      waveAbsolute = .035;
      targetAbsolute = .25;
    } else {
      waveAbsolute = .955;
      targetAbsolute = 1;
    }
    setState("river");
    placeWave(waveAbsolute);
    if (reduced) {
      isPaused = true;
      firstCycleComplete = true;
      body.classList.add("cycle-complete", "motion-reduced");
    }
  }

  function pause() {
    isPaused = true;
    window.clearTimeout(detailTimer);
  }

  function setWaveProgress(value) {
    waveAbsolute = normalizeProgress(value);
    targetAbsolute = Math.ceil(waveAbsolute * 4) / 4;
    if (targetAbsolute <= waveAbsolute + .00001) targetAbsolute += .25;
    placeWave(waveAbsolute);
  }

  function previewRiver(value = 0) {
    clearTimers();
    firstCycleComplete = true;
    body.classList.add("cycle-complete");
    isPaused = true;
    setState("river");
    setWaveProgress(value);
  }

  function previewClosure() {
    clearTimers();
    isPaused = true;
    showClosure(true);
  }

  detailBack.addEventListener("click", () => closeDetail(false));
  document.querySelectorAll("[data-product]").forEach((button) => {
    button.addEventListener("click", () => openDetail(button.dataset.product, false));
  });
  detail.addEventListener("pointerdown", () => { if (automaticDetail) pause(); }, { passive: true });
  detail.addEventListener("wheel", () => { if (automaticDetail) pause(); }, { passive: true });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state === "detail") closeDetail(false);
    if (state === "detail" && automaticDetail && event.key !== "Tab") pause();
  });
  reducedQuery.addEventListener("change", (event) => {
    reduced = event.matches;
    body.classList.toggle("motion-reduced", reduced);
    if (reduced) previewRiver(waveAbsolute);
  });

  setAmbient(.955);
  placeWave(.955);
  introTimer = window.setTimeout(() => startRiver(false), 2600);
  window.requestAnimationFrame(animate);

  window.SeasonsRiver = Object.freeze({
    openDetail,
    closeDetail,
    pause,
    setWaveProgress,
    showRiver: previewRiver,
    showClosure: previewClosure,
    getState: () => ({ state, waveProgress: normalizeProgress(waveAbsolute), activeDetail, isPaused, firstCycleComplete }),
  });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
  else bootstrap();
}

