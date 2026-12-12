(() => {
  "use strict";

  const STATES = Object.freeze({ INTRO: "intro", JOURNEY: "journey", ORBIT: "orbit", DETAIL: "detail" });
  const ORDER = ["spring", "summer", "autumn", "winter"];
  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const SEASON_RECIPES = Object.freeze({
    spring: {
      num: "01 · SPRING", title: "春之生", en: "BIRTH OF SPRING", image: "seasons-spring.webp",
      story: "第一场雨穿过橙花与铃兰，白茶暖雾升起，蕨叶和湿润泥土重新呼吸。",
      notes: ["橙花 · 佛手柑 · 绿叶", "铃兰 · 白茶 · 蕨类", "白麝香 · 雪松 · 泥土调"],
      motifs: ["orangeBlossom", "lily", "bergamotCurl", "whiteTeaSteam", "fern", "soilRain"],
      micro: "花瓣微粒与晨雾", rain: "mist", color: [199, 214, 180]
    },
    summer: {
      num: "02 · SUMMER", title: "夏之长", en: "GROWTH OF SUMMER", image: "seasons-summer.webp",
      story: "无花果剖面盛住日光，杜松浆果滚过瓶身；茉莉、玫瑰与紫藤在琥珀热浪里次第盛放。",
      notes: ["无花果 · 杜松", "茉莉 · 玫瑰 · 紫藤", "檀木 · 麝香 · 琥珀"],
      motifs: ["fig", "juniper", "jasmine", "rose", "wisteria", "amberHeat"],
      micro: "金色光尘与琥珀热浪", rain: "bright", color: [217, 179, 107]
    },
    autumn: {
      num: "03 · AUTUMN", title: "秋之收", en: "HARVEST OF AUTUMN", image: "seasons-autumn.webp",
      story: "桂花与红茶叶旋舞落下，鸢尾紫影掠过纸莎草，沉香、香草与雪松收束成熟。",
      notes: ["桂花 · 红茶 · 佛手柑", "鸢尾 · 纸莎草 · 沉香", "安息香 · 香草 · 雪松"],
      motifs: ["osmanthus", "redTea", "iris", "papyrus", "agarwood", "vanilla", "cedar"],
      micro: "桂花碎屑与琥珀余光", rain: "linger", color: [183, 119, 69]
    },
    winter: {
      num: "04 · WINTER", title: "冬之藏", en: "STILLNESS OF WINTER", image: "seasons-winter.webp",
      story: "焚香烟缕穿过霜晶，乳香与没药树脂发出微光，皮革承托瓶底的一线琥珀暖意。",
      notes: ["焚香 · 榄香 · 醛香", "没药 · 檀木 · 乳香", "劳丹脂 · 皮革 · 琥珀"],
      motifs: ["incense", "resin", "frost", "leather", "amberGlow"],
      micro: "雪粒、冷雾与树脂微光", rain: "sleet", color: [167, 183, 196]
    },
    collection: {
      num: "05 · COLLECTION", title: "新时代迁流", en: "MIGRATION OF A NEW ERA", image: "seasons-mother-recut-v2.webp",
      story: "竹叶、桂花、白茶与紫藤沿金河依次点亮。典藏不是四季之外的母题，而是四季凝聚之后给出的答案。",
      notes: ["竹叶 · 薄荷 · 柑橘", "桂花 · 白茶 · 紫藤", "白麝香 · 檀木 · 米浆"],
      motifs: ["bamboo", "osmanthus", "whiteTeaSteam", "wisteria"],
      micro: "金河流线与四枚香调纹样", rain: "gold", color: [197, 166, 105]
    }
  });

  const stage = document.querySelector("#stage");
  const intro = document.querySelector("#intro");
  const journey = document.querySelector("#journey");
  const orbit = document.querySelector("#orbit");
  const detail = document.querySelector("#detail");
  const ingredientStage = document.querySelector("#ingredientStage");
  const canvas = document.querySelector("#atmosphereCanvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  const journeyBottle = document.querySelector("#journeyBottle");
  const journeyFrame = document.querySelector(".journey-bottle");
  const seasonBottles = [...document.querySelectorAll(".bottle.season")];
  const allBottles = [...document.querySelectorAll(".bottle")];
  const collectionMotifs = [...document.querySelectorAll("[data-collection-motif]")];

  let state = STATES.INTRO;
  let season = "spring";
  let journeyIndex = 0;
  let journeyTimer = 0;
  let rainUntil = 0;
  let rainStyle = "mist";
  let orbitStart = performance.now();
  let previousFrame = performance.now();
  let orbitPhase = 0;
  let orbitSpeed = 1;
  let activeProduct = null;
  let motifTimer = 0;
  let particles = [];
  let viewport = { width: innerWidth, height: innerHeight, dpr: Math.min(devicePixelRatio || 1, 2) };

  function setState(next) {
    state = next;
    stage.dataset.state = next;
    intro.hidden = next !== STATES.INTRO;
    journey.hidden = next !== STATES.JOURNEY;
    orbit.hidden = next !== STATES.ORBIT && next !== STATES.DETAIL;
    detail.hidden = next !== STATES.DETAIL;
    orbit.classList.toggle("is-focused", next === STATES.DETAIL);
    if (next !== STATES.DETAIL) activeProduct = null;
  }

  function setSeason(id) {
    season = id;
    stage.dataset.season = id;
  }

  function startJourney() {
    clearTimeout(journeyTimer);
    setState(STATES.JOURNEY);
    journeyIndex = 0;
    showJourneyStep(0, false);
  }

  function showJourneyStep(index, withRain = true) {
    clearTimeout(journeyTimer);
    journeyIndex = index;
    const id = ORDER[index];
    const recipe = SEASON_RECIPES[id];
    if (withRain) triggerRain(recipe.rain, 420);
    setSeason(id);
    journeyFrame.dataset.bottle = id;
    journeyBottle.style.opacity = "0";
    window.setTimeout(() => {
      journeyBottle.src = recipe.image;
      journeyBottle.alt = `${recipe.title}香水瓶`;
      journeyBottle.style.opacity = "1";
    }, withRain ? 210 : 0);
    document.querySelector("#journeyNum").textContent = recipe.num;
    document.querySelector("#journeyTitle").textContent = recipe.title.replace("之", "");
    document.querySelector("#journeyStory").textContent = recipe.story;
    document.querySelectorAll(".journey-progress i").forEach((mark, i) => mark.classList.toggle("is-active", i === index));
    renderIngredients(id, "journey");
    journeyTimer = window.setTimeout(() => {
      if (index < ORDER.length - 1) showJourneyStep(index + 1);
      else finishJourney();
    }, prefersReducedMotion.matches ? 220 : 1900);
  }

  function finishJourney() {
    clearTimeout(journeyTimer);
    triggerRain("mist", 420);
    window.setTimeout(() => {
      setSeason("spring");
      setState(STATES.ORBIT);
      activeProduct = null;
      renderIngredients("spring", "orbit");
    }, prefersReducedMotion.matches ? 0 : 210);
  }

  function focusProduct(id) {
    const recipe = SEASON_RECIPES[id];
    if (!recipe) return;
    activeProduct = id;
    setSeason(id);
    setState(STATES.DETAIL);
    document.querySelector("#detailNum").textContent = recipe.num;
    document.querySelector("#detailTitle").textContent = recipe.title;
    document.querySelector("#detailEn").textContent = recipe.en;
    document.querySelector("#detailStory").textContent = recipe.story;
    ["Top", "Heart", "Base"].forEach((tier, i) => { document.querySelector(`#detail${tier}`).textContent = recipe.notes[i]; });
    allBottles.forEach((bottle) => bottle.classList.toggle("is-dimmed", bottle.dataset.id !== id));
    renderIngredients(id, "detail");
  }

  function resetOrbit() {
    allBottles.forEach((bottle) => bottle.classList.remove("is-dimmed"));
    setSeason("spring");
    setState(STATES.ORBIT);
    renderIngredients("spring", "orbit");
  }

  function triggerRain(style, duration) {
    rainStyle = style;
    rainUntil = performance.now() + duration;
    stage.classList.remove("is-transitioning");
    void stage.offsetWidth;
    stage.classList.add("is-transitioning");
    window.setTimeout(() => stage.classList.remove("is-transitioning"), duration);
  }

  // Photoreal ingredient plates (generated 2026-08-16) mapped from motif kinds
  const INGREDIENT_FILES = {
    orangeBlossom: "spring-orange-blossom.webp",
    lily: "spring-lily-of-the-valley.webp",
    bergamotCurl: "spring-bergamot-peel.webp",
    whiteTeaSteam: "spring-white-tea-steam.webp",
    fern: "spring-fern-frond.webp",
    soilRain: "spring-wet-soil-rain.webp",
    fig: "summer-fig-whole.webp",
    juniper: "summer-juniper-berries.webp",
    jasmine: "summer-jasmine.webp",
    rose: "summer-rose.webp",
    wisteria: "summer-wisteria.webp",
    amberHeat: "summer-amber-resin.webp",
    osmanthus: "autumn-osmanthus.webp",
    redTea: "autumn-red-tea-leaves.webp",
    iris: "autumn-iris.webp",
    papyrus: "autumn-papyrus.webp",
    agarwood: "autumn-agarwood.webp",
    vanilla: "autumn-vanilla-pod.webp",
    cedar: "autumn-cedar-sprig.webp",
    incense: "winter-incense-smoke.webp",
    resin: "winter-frankincense-resin.webp",
    frost: "winter-frost-crystal.webp",
    leather: "winter-leather.webp",
    amberGlow: "winter-amber-resin.webp",
    bamboo: "collection-bamboo-leaf.webp",
  };

  function ingredientFile(kind, seasonId) {
    if (seasonId === "collection" && kind === "whiteTeaSteam") return "collection-white-tea-leaf.webp";
    return INGREDIENT_FILES[kind] || null;
  }

  function motifSvg(kind) {
    const line = "fill='none' stroke='currentColor' stroke-width='1.05' stroke-linecap='round' stroke-linejoin='round'";
    const fill = "fill='currentColor'";
    const motifs = {
      orangeBlossom: `<svg viewBox='0 0 40 40'><g ${line}><path d='M20 20C8 18 8 7 17 10c0-10 11-10 10 0 10-3 13 8 4 12 7 8-4 14-10 6-6 8-16 0-9-7'/><circle cx='20' cy='20' r='2.5'/></g></svg>`,
      lily: `<svg viewBox='0 0 40 56'><g ${line}><path d='M20 30C4 21 3 8 19 21 16 3 27 2 24 22 38 7 40 23 25 31M22 30c-1 9-2 16-6 23'/><path d='m15 51 7-7'/></g></svg>`,
      bergamotCurl: `<svg viewBox='0 0 50 50'><path ${line} d='M8 34C10 8 42 9 40 27 38 43 14 44 16 28 18 18 32 17 32 26 32 32 23 34 23 28'/></svg>`,
      whiteTeaSteam: `<svg viewBox='0 0 40 70'><g ${line}><path d='M14 64c-9-16 16-18 5-34C9 16 30 12 22 2'/><path opacity='.45' d='M27 65c8-17-8-21 1-34'/></g></svg>`,
      fern: `<svg viewBox='0 0 48 80'><g ${line}><path d='M20 78C27 53 26 27 23 3'/><path d='M24 19 11 10m14 18 16-11M25 38 7 27m18 22 18-14M24 59 5 46m18 22 18-14'/><path d='M12 10q-6 6-3 12m32-5q7 6 2 14M7 27q-7 6-2 15m38-7q7 6 2 15M5 46q-6 7-1 15m37-7q7 6 1 15'/></g></svg>`,
      soilRain: `<svg viewBox='0 0 58 45'><g ${line}><path d='M5 35c13-8 35-8 48 0M9 39c12-4 28-4 40 0'/><path d='M14 3 10 18m17-15-4 15M43 3l-4 15'/></g></svg>`,
      fig: `<svg viewBox='0 0 48 58'><g ${line}><path d='M24 4c-1 8-14 12-16 29-2 22 34 25 32 0C38 16 25 12 24 4Z'/><path d='M24 11v39'/></g><g ${fill} opacity='.6'><circle cx='17' cy='30' r='1'/><circle cx='29' cy='23' r='1'/><circle cx='30' cy='38' r='1'/><circle cx='18' cy='43' r='1'/></g></svg>`,
      juniper: `<svg viewBox='0 0 52 58'><g ${line}><path d='M25 54c2-20 0-33-5-48M23 23 8 14m15 22L7 31m18 9 15-13m-18 0 18-14'/></g><g ${fill} opacity='.7'><circle cx='8' cy='14' r='4'/><circle cx='7' cy='31' r='3.5'/><circle cx='40' cy='13' r='4'/><circle cx='40' cy='27' r='3.5'/></g></svg>`,
      jasmine: `<svg viewBox='0 0 42 42'><g ${line}><path d='M21 21C6 20 5 8 18 14 13 2 27 1 24 14 37 5 40 20 27 22 39 31 25 39 21 27 14 40 2 30 15 23Z'/><circle cx='21' cy='21' r='2'/></g></svg>`,
      rose: `<svg viewBox='0 0 46 46'><path ${line} d='M23 39C5 37 3 17 16 8c10-7 27 1 25 15-2 14-18 19-27 11-9-8 0-22 10-20 10 1 11 13 4 18-6 5-14-2-10-8 3-9 14-5 11 3'/></svg>`,
      wisteria: `<svg viewBox='0 0 46 82'><g ${line}><path d='M7 3c20 5 28 23 27 41'/><path d='M19 17c-9 3-9 13 0 15 11-4 10-13 0-15Zm10 12c-9 3-8 13 1 15 10-4 9-13-1-15Zm-5 17c-8 3-7 12 1 14 9-4 8-12-1-14Zm8 14c-7 3-5 11 2 12 7-4 6-10-2-12Z'/></g></svg>`,
      amberHeat: `<svg viewBox='0 0 60 62'><g ${line}><path d='M12 57c-11-14 13-19 2-34C5 11 19 5 22 1m12 56c-11-16 13-20 3-38C32 10 42 5 45 2'/></g></svg>`,
      osmanthus: `<svg viewBox='0 0 32 32'><g ${line}><path d='M16 16C5 13 7 5 14 10c-2-10 8-10 6 0 8-5 11 4 3 8 7 6-3 11-7 4-5 7-13 0-7-5Z'/><circle cx='16' cy='16' r='1.5'/></g></svg>`,
      redTea: `<svg viewBox='0 0 42 58'><g ${line}><path d='M21 53C10 40 10 18 33 5c3 22-1 39-12 48Z'/><path d='M19 51 29 14M22 35l-8-8m11 0 8-8'/></g></svg>`,
      iris: `<svg viewBox='0 0 50 62'><g ${line}><path d='M25 30C3 25 9 9 22 23 14 1 31 1 28 23 43 7 50 27 29 31m-5 0-4 28m5-15 10-9'/></g></svg>`,
      papyrus: `<svg viewBox='0 0 60 50'><g ${line}><path d='m5 11 44-7 6 35-44 7Z'/><path d='m15 20 27-4m-25 11 30-5m-27 12 21-3'/></g></svg>`,
      agarwood: `<svg viewBox='0 0 70 45'><g ${line}><path d='M4 8c18 5 39-9 61-1v31c-21-7-40 6-61 0Z'/><path d='M8 15c13 4 30-7 51-2M9 23c17 5 32-5 51-2M9 31c17 4 34-4 50-1'/></g></svg>`,
      vanilla: `<svg viewBox='0 0 32 76'><g ${line}><path d='M12 72C9 49 10 25 20 4c5 25 2 49-8 68Z'/><path d='M13 65c7-19 8-36 7-54'/></g></svg>`,
      cedar: `<svg viewBox='0 0 54 70'><g ${line}><path d='M25 67 28 5M27 18 12 8m15 20L7 18m20 23L4 31m23-12L42 9M27 31l21-12M27 45l24-13'/></g></svg>`,
      incense: `<svg viewBox='0 0 45 80'><g ${line}><path d='M20 77V55m0 0C2 37 36 32 18 16 8 7 27 1 26 1'/><path d='M15 77h11'/></g></svg>`,
      resin: `<svg viewBox='0 0 42 54'><path ${line} d='M22 3c1 12 15 19 14 34-1 18-29 18-30 1C5 23 19 15 22 3Z'/><circle ${fill} opacity='.45' cx='17' cy='35' r='5'/></svg>`,
      frost: `<svg viewBox='0 0 62 62'><g ${line}><path d='M31 3v56M7 17l48 28M7 45l48-28M31 13l-7-6m7 6 7-6M31 49l-7 6m7-6 7 6M16 22l-9-1m9 1-3-8m33 26 9 1m-9-1 3 8M16 40l-9 1m9-1-3 8m33-26 9-1m-9 1 3-8'/></g></svg>`,
      leather: `<svg viewBox='0 0 65 50'><path ${line} d='M5 6c13 4 23-5 35 0 8 3 12-2 19 1l-2 37c-13-5-22 3-35-1-7-3-12 2-18-1Z'/><path ${line} opacity='.5' d='M11 15c8 3 16-4 24 0m-26 9c11 3 20-4 30 1m-29 9c14 2 24-3 40 1'/></svg>`,
      amberGlow: `<svg viewBox='0 0 50 50'><circle ${line} cx='25' cy='25' r='15'/><circle ${fill} opacity='.24' cx='25' cy='25' r='10'/></svg>`,
      bamboo: `<svg viewBox='0 0 56 72'><g ${line}><path d='M26 70 33 2M30 28 12 18m17 26 21-14M28 56 9 44'/><path d='M12 18c8-5 14-3 18 6-9 3-15 1-18-6Zm38 12c-8-4-14-1-20 8 10 2 16 0 20-8ZM9 44c8-4 14-1 18 8-9 2-15 0-18-8Z'/></g></svg>`
    };
    return motifs[kind] || motifs.osmanthus;
  }

  function renderIngredients(id, mode) {
    ingredientStage.replaceChildren();
    if (prefersReducedMotion.matches) return;
    const recipe = SEASON_RECIPES[id];
    const count = mode === "journey" ? 18 : mode === "detail" ? 13 : 10;
    for (let i = 0; i < count; i += 1) {
      const kind = recipe.motifs[i % recipe.motifs.length];
      const node = document.createElement("span");
      const rising = /Steam|incense|Heat/.test(kind);
      const growing = kind === "fern" || kind === "frost";
      node.className = `motif ${rising ? "steam" : ""} ${growing ? "grow" : ""}`;
      node.dataset.ingredient = kind;
      const focusBias = mode === "detail" ? 50 : 0;
      node.style.cssText = [
        `--x:${focusBias + 4 + Math.random() * (92 - focusBias)}%`, `--y:${12 + Math.random() * 72}%`,
        `--size:${26 + Math.random() * 58}px`, `--duration:${4.8 + Math.random() * 4.2}s`,
        `--delay:${-Math.random() * 5}s`, `--alpha:${.3 + Math.random() * .42}`,
        `--dx:${-55 + Math.random() * 110}px`, `--dy:${70 + Math.random() * 170}px`, `--rot:${-35 + Math.random() * 70}deg`
      ].join(";");
      const file = ingredientFile(kind, id);
      node.innerHTML = file
        ? `<img class="ingredient-img" src="assets/ingredients/${file}" alt="" draggable="false">`
        : motifSvg(kind);
      ingredientStage.append(node);
    }
  }

  function resizeCanvas() {
    viewport = { width: innerWidth, height: innerHeight, dpr: Math.min(devicePixelRatio || 1, 2) };
    canvas.width = Math.round(viewport.width * viewport.dpr);
    canvas.height = Math.round(viewport.height * viewport.dpr);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
    particles = Array.from({ length: 44 }, createParticle);
  }

  function createParticle() {
    return { x: Math.random() * viewport.width, y: Math.random() * viewport.height, r: .4 + Math.random() * 1.8, speed: .12 + Math.random() * .42, drift: -.12 + Math.random() * .24, alpha: .08 + Math.random() * .25 };
  }

  function drawAtmosphere(now) {
    ctx.clearRect(0, 0, viewport.width, viewport.height);
    if (prefersReducedMotion.matches) return;
    const recipe = SEASON_RECIPES[season] || SEASON_RECIPES.spring;
    const [r, g, b] = recipe.color;
    const focused = state === STATES.DETAIL;
    for (const p of particles) {
      p.y += p.speed * (season === "summer" ? -1 : 1);
      p.x += p.drift;
      if (p.y > viewport.height + 5 || p.y < -5) Object.assign(p, createParticle(), { y: season === "summer" ? viewport.height + 2 : -2 });
      ctx.beginPath();
      ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha * (focused ? 1.25 : 1)})`;
      ctx.arc(p.x, p.y, p.r * (season === "winter" ? 1.25 : 1), 0, Math.PI * 2);
      ctx.fill();
    }
    if (now < rainUntil) drawRain(now, r, g, b);
    if (season === "summer") drawHeat(now, r, g, b);
    if (season === "winter") drawWinterGlow(r, g, b);
  }

  function drawRain(now, r, g, b) {
    const profiles = { mist: [96, 10, .22], bright: [62, 26, .5], linger: [78, 15, .3], sleet: [86, 4, .62], gold: [55, 12, .28] };
    const [count, length, alpha] = profiles[rainStyle] || profiles.mist;
    ctx.lineWidth = rainStyle === "sleet" ? 1.5 : .7;
    for (let i = 0; i < count; i += 1) {
      const x = (i * 97 + now * (rainStyle === "bright" ? .34 : .14)) % (viewport.width + 120) - 60;
      const y = (i * 43 + now * .48) % (viewport.height + 90) - 45;
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.moveTo(x, y);
      ctx.lineTo(x - length * .2, y + length);
      ctx.stroke();
    }
  }

  function drawHeat(now, r, g, b) {
    ctx.lineWidth = 1;
    for (let band = 0; band < 3; band += 1) {
      ctx.beginPath();
      for (let x = 0; x <= viewport.width; x += 20) {
        const y = viewport.height * (.69 + band * .045) + Math.sin(x * .012 + now * .0015 + band) * 5;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${r},${g},${b},.055)`;
      ctx.stroke();
    }
  }

  function drawWinterGlow(r, g, b) {
    const grad = ctx.createRadialGradient(viewport.width * .5, viewport.height * .78, 0, viewport.width * .5, viewport.height * .78, viewport.width * .22);
    grad.addColorStop(0, "rgba(208,151,76,.075)");
    grad.addColorStop(.4, `rgba(${r},${g},${b},.025)`);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewport.width, viewport.height);
  }

  function layoutOrbit(now) {
    if (orbit.hidden) return;
    const dt = Math.min(40, now - previousFrame);
    const reduced = prefersReducedMotion.matches;
    if (!reduced && state === STATES.ORBIT) orbitPhase += dt * .000055 * orbitSpeed;
    const radiusX = Math.min(viewport.width * .34, 500);
    const radiusY = Math.min(viewport.height * .115, 102);
    const centerX = viewport.width * .5;
    const centerY = viewport.height * .615;
    seasonBottles.forEach((bottle, index) => {
      const id = bottle.dataset.id;
      const angle = orbitPhase + index * Math.PI / 2 - Math.PI / 2;
      const depth = (Math.sin(angle) + 1) / 2;
      let x = centerX + Math.cos(angle) * radiusX;
      let y = centerY + Math.sin(angle) * radiusY;
      let scale = .75 + depth * .34;
      if (activeProduct === id) { x = viewport.width * .72; y = viewport.height * .57; scale = 1.42; }
      bottle.style.transform = `translate3d(${x - 89}px, ${y - 150}px, 0) scale(${scale})`;
      bottle.style.zIndex = activeProduct === id ? 12 : String(3 + Math.round(depth * 5));
      bottle.style.filter = `brightness(${.72 + depth * .4}) saturate(${.78 + depth * .25})`;
      const tick = document.querySelector(`[data-tick="${id}"]`);
      if (tick) tick.classList.toggle("is-active", Math.abs(Math.sin(angle) - 1) < .14);
    });
    const quarter = Math.round((((orbitPhase + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI / 2)) % 4;
    collectionMotifs.forEach((motif, index) => motif.classList.toggle("is-lit", index === quarter || activeProduct === "collection"));
  }

  function frame(now) {
    drawAtmosphere(now);
    layoutOrbit(now);
    previousFrame = now;
    requestAnimationFrame(frame);
  }

  document.querySelector("#skipJourney").addEventListener("click", finishJourney);
  document.querySelector("#resetView").addEventListener("click", resetOrbit);
  allBottles.forEach((bottle) => {
    bottle.addEventListener("click", () => focusProduct(bottle.dataset.id));
    bottle.addEventListener("pointerenter", () => { orbitSpeed = 0; });
    bottle.addEventListener("pointerleave", () => { orbitSpeed = 1; });
  });
  addEventListener("resize", resizeCanvas, { passive: true });
  prefersReducedMotion.addEventListener?.("change", () => {
    clearTimeout(journeyTimer);
    ingredientStage.replaceChildren();
    if (state === STATES.INTRO) startJourney();
  });

  resizeCanvas();
  renderIngredients("spring", "intro");
  requestAnimationFrame(frame);
  window.setTimeout(startJourney, prefersReducedMotion.matches ? 120 : 3750);
})();



