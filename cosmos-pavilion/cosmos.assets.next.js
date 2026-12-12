const product = (value) => Object.freeze(value);

export const PRODUCTS = Object.freeze([
  product({
    id: 'flash', number: '01', en: 'Flash', cn: '瞬息',
    top: '臭氧 · 醛香 · 薄荷', heart: '闪电调 · 紫罗兰叶 · 银冷杉', base: '白麝香 · 矿物调 · 雪松',
    rain: '雨，落在闪电劈开黑暗的那一道缝隙里。',
    story: '一切开始之前的那个空拍——比心跳短，比闪电快。光不需要为黑暗道歉，它只需要出现，哪怕一次。',
    art: '一道冷银裂纹劈开深空，白光在视网膜上留下短暂余痕。',
    scene: './assets/cosmos/products/flash-scene.webp', cutout: './assets/cosmos/products/flash-cutout.webp',
  }),
  product({
    id: 'present', number: '02', en: 'Present', cn: '此刻',
    top: '佛手柑 · 绿叶 · 粉红胡椒', heart: '铃兰 · 白茶 · 蕨类', base: '白麝香 · 雪松木 · 琥珀',
    rain: '雨，落在刚推开的那扇窗，刚进来的那口空气上。',
    story: '没什么比此刻更奢侈。没有回忆，没有计划，只在呼吸之间停下来，为了完整地在这里。',
    art: '透明球心接住一束自然光，微绿香液像刚被雨洗过的空气。',
    scene: './assets/cosmos/products/present-scene.webp', cutout: './assets/cosmos/products/present-cutout.webp',
  }),
  product({
    id: 'bygone', number: '03', en: 'Bygone', cn: '彼时',
    top: '焚香 · 红茶 · 纸莎草', heart: '鸢尾 · 檀木 · 沉香', base: '安息香 · 香草 · 琥珀',
    rain: '雨，落在很久没人推开的那扇门上。',
    story: '不是缅怀，是指认。那个时刻存在过，那个人来过，并在不可更改的距离之外成为你的一部分。',
    art: '暗褐天体仪浮着细密刻度，一束昏黄侧光照亮陈茶色时间。',
    scene: './assets/cosmos/products/bygone-scene.webp', cutout: './assets/cosmos/products/bygone-cutout.webp',
  }),
  product({
    id: 'lightyear', number: '04', en: 'Lightyear', cn: '光年',
    top: '杜松 · 臭氧 · 金属调', heart: '鸢尾 · 麝香 · 琥珀种子', base: '雪松 · 檀木 · 矿物调',
    rain: '雨，落在深空的自由与地面的引力之间。',
    story: '星光还在路上。你站在两种时间与距离的交界处，不是宇宙中心，却是宇宙看见自己的观测者。',
    art: '深蓝球体内悬浮极细银色星轨，银河般微光在玻璃深处旋转。',
    scene: './assets/cosmos/products/lightyear-scene.webp', cutout: './assets/cosmos/products/lightyear-cutout.webp',
  }),
  product({
    id: 'origin', number: '05', en: 'Origin', cn: '起源',
    top: '黑胡椒 · 焚香 · 醛香', heart: '没药 · 沉香 · 广藿香', base: '劳丹脂 · 皮革 · 香根草',
    rain: '雨，落在起初什么都没发生的地方。',
    story: '回到所有光出现之前的黑暗。最原始的气味在第一次呼吸底部等待，未被任何温柔稀释。',
    art: '未打磨的黑色陨石留着火山孔洞，瓶底有一点初始火光。',
    scene: './assets/cosmos/products/origin-scene.webp', cutout: './assets/cosmos/products/origin-cutout.webp',
  }),
]);

export const COLLECTOR = product({
  id: 'entropy', number: '00', en: 'The Hour of Entropy', cn: '熵增时',
  top: '醛香 · 臭氧 · 薄荷', heart: '鸢尾 · 没药 · 焚香', base: '白麝香 · 琥珀 · 矿物调',
  rain: '雨，是这个世界上为数不多的、逆熵而行的事物。',
  story: '一切秩序的尽头不是毁灭，而是散落。所有事物回归未被整理的样子——不是混乱，是自由。',
  art: '深黑玻璃中散布金色微粒，秩序松开后成为悬浮星尘。',
  scene: './assets/cosmos/products/entropy-scene.webp', cutout: './assets/cosmos/products/entropy-cutout.webp',
});

const lastIndex = PRODUCTS.length - 1;
const clampIndex = (index) => Math.max(0, Math.min(lastIndex, Number(index) || 0));

export function createInitialState(reducedMotion = false) {
  return {
    mode: 'intro', index: 0, selectedId: null,
    manual: Boolean(reducedMotion), reducedMotion: Boolean(reducedMotion),
  };
}

export function transition(state, action) {
  switch (action.type) {
    case 'START': return { ...state, mode: 'journey', index: 0, selectedId: null };
    case 'NEXT':
      return state.index >= lastIndex
        ? { ...state, mode: 'family', selectedId: null }
        : { ...state, mode: 'journey', index: state.index + 1, selectedId: null };
    case 'PREV': return { ...state, mode: 'journey', index: clampIndex(state.index - 1), selectedId: null };
    case 'GOTO': return { ...state, mode: 'journey', index: clampIndex(action.index), selectedId: null };
    case 'TAKE_CONTROL': return { ...state, manual: true };
    case 'SKIP': return { ...state, mode: 'family', selectedId: null };
    case 'FOCUS': {
      const known = [...PRODUCTS, COLLECTOR].some(({ id }) => id === action.id);
      return known ? { ...state, mode: 'detail', selectedId: action.id } : state;
    }
    case 'CLOSE_DETAIL': return { ...state, mode: 'family', selectedId: null };
    default: return state;
  }
}

export const INTRO_MS = 2400;
export const TRANSITION_MS = 1200;
export const DWELL_MS = 3600;

let state = createInitialState(false);
let elements = {};
let autoTimer = 0;
let transitionTimer = 0;
let lastWheelAt = 0;
let ambientController = null;

function byId(id) { return document.getElementById(id); }
function allProducts() { return [...PRODUCTS, COLLECTOR]; }
function selectedProduct() { return allProducts().find(({ id }) => id === state.selectedId) || PRODUCTS[state.index]; }

function assetsEnabled() {
  return typeof document !== 'undefined' && document.body?.dataset.assets === 'ready';
}

function orbMarkup() {
  return `<div class="product-orb" aria-hidden="true">
    <span class="orb-neck"></span><span class="orb-glass"></span>
    <span class="orb-signature"></span><span class="orb-label">RAIN</span>
  </div>`;
}

function cacheElements() {
  elements = {
    body: document.body,
    stage: byId('productStage'),
    journeyNumber: byId('journeyNumber'),
    journeyImage: byId('journeyImage'),
    journeyRain: byId('journeyRain'),
    journeyEn: byId('journeyEn'),
    journeyTitle: byId('journeyTitle'),
    journeyStory: byId('journeyStory'),
    journeyTop: byId('journeyTop'),
    journeyHeart: byId('journeyHeart'),
    journeyBase: byId('journeyBase'),
    journeyProgress: byId('journeyProgress'),
    familyProducts: byId('familyProducts'),
    familyWell: document.querySelector('.family-well'),
    detailProduct: byId('detailProduct'),
    detailImage: byId('detailImage'),
    detailNumber: byId('detailNumber'),
    detailEn: byId('detailEn'),
    detailTitle: byId('detailTitle'),
    detailRain: byId('detailRain'),
    detailStory: byId('detailStory'),
    detailArt: byId('detailArt'),
    detailTop: byId('detailTop'),
    detailHeart: byId('detailHeart'),
    detailBase: byId('detailBase'),
    modeReadout: byId('modeReadout'),
    controlHint: byId('controlHint'),
  };
}

function buildProgress() {
  elements.journeyProgress.replaceChildren(...PRODUCTS.map((item, index) => {
    const button = document.createElement('button');
    button.className = 'progress-step';
    button.type = 'button';
    button.dataset.index = String(index);
    button.title = `${item.number} · ${item.cn}`;
    button.setAttribute('aria-label', `前往 ${item.cn}`);
    button.addEventListener('click', () => {
      takeManualControl();
      goToProduct(index);
    });
    return button;
  }));
}

function buildFamily() {
  const fragment = document.createDocumentFragment();
  for (const item of allProducts()) {
    const button = document.createElement('button');
    button.className = 'family-product';
    button.type = 'button';
    button.dataset.product = item.id;
    button.setAttribute('aria-label', `查看 ${item.cn} ${item.en}`);
    button.innerHTML = `<span class="product-visual" data-product="${item.id}">
      ${orbMarkup()}<img class="product-image" alt="${item.cn}香水瓶" draggable="false">
    </span><span class="family-label"><strong>${item.cn}</strong><span>${item.en}</span></span>`;
    const visual = button.querySelector('.product-visual');
    renderImage(visual, button.querySelector('img'), item.cutout, `${item.cn}香水瓶`);
    button.addEventListener('click', () => focusProduct(item.id));
    fragment.append(button);
  }
  elements.familyProducts.replaceChildren(fragment);
}

function updateProgress() {
  elements.journeyProgress.querySelectorAll('.progress-step').forEach((step, index) => {
    step.classList.toggle('is-active', index === state.index);
    step.classList.toggle('is-past', index < state.index);
    if (index === state.index) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
}

function renderImage(container, image, source, alt) {
  container.classList.remove('image-loaded', 'image-failed');
  image.alt = alt;
  if (!assetsEnabled()) {
    container.classList.add('image-failed');
    image.removeAttribute('src');
    image.onload = null;
    image.onerror = null;
    return;
  }
  image.onload = () => {
    container.classList.remove('image-failed');
    container.classList.add('image-loaded');
  };
  image.onerror = handleImageError;
  image.src = source;
}

export function handleImageError(event) {
  const image = event.currentTarget;
  const container = image.closest('.product-visual');
  container?.classList.remove('image-loaded');
  container?.classList.add('image-failed');
  image.removeAttribute('src');
}

function renderJourney(item) {
  elements.stage.dataset.product = item.id;
  elements.stage.querySelector('.journey-product').dataset.product = item.id;
  elements.journeyNumber.textContent = item.number;
  elements.journeyRain.textContent = item.rain;
  elements.journeyEn.textContent = item.en;
  elements.journeyTitle.textContent = item.cn;
  elements.journeyStory.textContent = item.story;
  elements.journeyTop.textContent = item.top;
  elements.journeyHeart.textContent = item.heart;
  elements.journeyBase.textContent = item.base;
  renderImage(elements.stage.querySelector('.journey-product'), elements.journeyImage, item.scene, `${item.cn}香水场景`);
  updateProgress();
}

function renderDetail(item) {
  elements.detailProduct.dataset.product = item.id;
  elements.detailNumber.textContent = item.id === 'entropy' ? 'COLLECTOR · 00' : `ORBITAL MEASURE · ${item.number}`;
  elements.detailEn.textContent = item.en;
  elements.detailTitle.textContent = item.cn;
  elements.detailRain.textContent = item.rain;
  elements.detailStory.textContent = item.story;
  elements.detailArt.textContent = item.art;
  elements.detailTop.textContent = item.top;
  elements.detailHeart.textContent = item.heart;
  elements.detailBase.textContent = item.base;
  renderImage(elements.detailProduct, elements.detailImage, item.cutout, `${item.cn}香水瓶`);
}

export function render(nextState = state) {
  state = nextState;
  if (!elements.body) return state;
  elements.body.className = `mode-${state.mode}${state.manual ? ' manual-control' : ''}`;
  const item = selectedProduct();
  elements.body.dataset.product = state.mode === 'family' ? 'entropy' : item.id;
  elements.controlHint.innerHTML = state.manual
    ? '<i></i> MANUAL DESCENT · 已由你接管'
    : '<i></i> AUTO DESCENT · 滚轮接管';
  if (state.mode === 'journey') renderJourney(PRODUCTS[state.index]);
  if (state.mode === 'detail') renderDetail(item);
  const labels = {
    intro: 'TIME / INTRODUCTION',
    journey: `TIME / ${PRODUCTS[state.index].number} ${PRODUCTS[state.index].en.toUpperCase()}`,
    family: 'TIME / EXPANDED',
    detail: `TIME / ${item.en.toUpperCase()}`,
  };
  elements.modeReadout.textContent = labels[state.mode];
  return state;
}

function clearPlayback() {
  clearTimeout(autoTimer);
  clearTimeout(transitionTimer);
  autoTimer = 0;
  transitionTimer = 0;
}

function transitionStage(action) {
  if (!elements.stage || elements.stage.classList.contains('is-transitioning')) return;
  elements.stage.classList.add('is-transitioning');
  clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => {
    state = transition(state, action);
    render(state);
    requestAnimationFrame(() => requestAnimationFrame(() => elements.stage.classList.remove('is-transitioning')));
    if (!state.manual && state.mode === 'journey') scheduleAutoAdvance();
  }, Math.min(TRANSITION_MS * .58, 700));
}

export function startJourney() {
  clearPlayback();
  state = transition(state, { type: 'START' });
  render(state);
  if (!state.manual && !state.reducedMotion) scheduleAutoAdvance();
}

export function scheduleAutoAdvance() {
  clearTimeout(autoTimer);
  if (state.manual || state.reducedMotion || state.mode !== 'journey') return;
  autoTimer = window.setTimeout(() => {
    if (state.index >= lastIndex) showFamily();
    else transitionStage({ type: 'NEXT' });
  }, DWELL_MS);
}

export function takeManualControl() {
  clearPlayback();
  state = transition(state, { type: 'TAKE_CONTROL' });
  render(state);
}

export function goToProduct(index) {
  if (state.mode !== 'journey') {
    state = transition(state, { type: 'START' });
    render(state);
  }
  transitionStage({ type: 'GOTO', index });
}

export function showFamily() {
  clearPlayback();
  state = transition(state, { type: 'SKIP' });
  render(state);
}

export function focusProduct(id) {
  clearPlayback();
  state = transition(state, { type: 'FOCUS', id });
  render(state);
}

export function closeDetail() {
  state = transition(state, { type: 'CLOSE_DETAIL' });
  render(state);
}

export function handleWheel(event) {
  if (state.mode === 'intro') {
    event.preventDefault();
    startJourney();
    takeManualControl();
    return;
  }
  if (state.mode !== 'journey' || Math.abs(event.deltaY) < 12) return;
  event.preventDefault();
  const now = performance.now();
  if (now - lastWheelAt < 700) return;
  lastWheelAt = now;
  if (!state.manual) takeManualControl();
  if (event.deltaY > 0 && state.index === lastIndex) showFamily();
  else transitionStage({ type: event.deltaY > 0 ? 'NEXT' : 'PREV' });
}

export function createAmbient(canvas) {
  const context = canvas.getContext('2d', { alpha: true });
  const particles = [];
  let frame = 0;
  let paused = false;
  let width = 0;
  let height = 0;
  let ratio = 1;

  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles.length = 0;
    const count = Math.max(45, Math.floor(width / 18));
    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        length: 7 + Math.random() * 34,
        speed: .12 + Math.random() * .34,
        alpha: .05 + Math.random() * .2,
        star: index % 5 === 0,
      });
    }
  }

  function draw() {
    if (paused) return;
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      particle.y -= particle.speed;
      particle.x += particle.speed * .16;
      if (particle.y < -particle.length) {
        particle.y = height + particle.length;
        particle.x = Math.random() * width;
      }
      context.beginPath();
      context.strokeStyle = `rgba(248, 239, 224, ${particle.alpha})`;
      context.lineWidth = particle.star ? .7 : .45;
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x - (particle.star ? 0 : 4), particle.y + (particle.star ? .4 : particle.length));
      context.stroke();
    }
    frame = requestAnimationFrame(draw);
  }

  resize();
  draw();
  window.addEventListener('resize', resize);
  return {
    setPaused(value) {
      paused = Boolean(value);
      cancelAnimationFrame(frame);
      if (!paused) draw();
    },
    destroy() {
      paused = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    },
  };
}

export function setAmbientPaused(paused) {
  document.body?.classList.toggle('ambient-paused', paused);
  ambientController?.setPaused(paused);
}

function bindControls() {
  byId('skipJourney').addEventListener('click', showFamily);
  byId('detailBack').addEventListener('click', closeDetail);
  document.querySelector('.gallery-back').addEventListener('click', () => history.back());
  window.addEventListener('wheel', handleWheel, { passive: false });
  elements.familyWell.addEventListener('pointermove', (event) => {
    if (state.reducedMotion) return;
    const box = elements.familyWell.getBoundingClientRect();
    elements.familyProducts.style.setProperty('--px', String((event.clientX - box.left) / box.width - .5));
    elements.familyProducts.style.setProperty('--py', String((event.clientY - box.top) / box.height - .5));
  });
  elements.familyWell.addEventListener('pointerleave', () => {
    elements.familyProducts.style.setProperty('--px', '0');
    elements.familyProducts.style.setProperty('--py', '0');
  });
  document.addEventListener('visibilitychange', () => setAmbientPaused(document.hidden || state.reducedMotion));
}

function applyCaptureState(capture) {
  if (!capture) return false;
  clearPlayback();
  state = { ...createInitialState(false), manual: true };
  if (capture === 'intro') render(state);
  else if (capture === 'family') showFamily();
  else if (capture.startsWith('detail-')) focusProduct(capture.replace('detail-', ''));
  else {
    const index = Math.max(0, PRODUCTS.findIndex(({ id }) => id === capture));
    state = transition(state, { type: 'START' });
    state = transition(state, { type: 'GOTO', index });
    render(state);
  }
  return true;
}

function init() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  state = createInitialState(reducedMotion);
  cacheElements();
  buildProgress();
  buildFamily();
  bindControls();
  ambientController = createAmbient(byId('ambientCanvas'));
  setAmbientPaused(reducedMotion);
  render(state);

  const capture = new URLSearchParams(window.location.search).get('capture');
  if (applyCaptureState(capture)) return;
  window.setTimeout(startJourney, reducedMotion ? 900 : INTRO_MS);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
}
