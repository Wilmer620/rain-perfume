export const STATES = Object.freeze({
  INTRO: 'intro',
  IDLE: 'idle',
  FOCUS: 'focus',
});

export const TIMELINE = Object.freeze([
  Object.freeze({ id: 'fall', start: 0, end: 3300 }),
  Object.freeze({ id: 'drift', start: 3300, end: 6300 }),
  Object.freeze({ id: 'shatter', start: 6300, end: 8100 }),
  Object.freeze({ id: 'renew', start: 8100, end: 12000 }),
]);

export const PRODUCTS = Object.freeze([
  Object.freeze({
    id: 'fall',
    sequence: '01',
    cn: '自天穹',
    en: 'Fall',
    short: '云低至山巅，雨自天穹而下。',
    notes: Object.freeze([
      Object.freeze(['前调', '臭氧 · 佛手柑 · 银冷杉']),
      Object.freeze(['中调', '雨调 · 鸢尾 · 紫罗兰叶']),
      Object.freeze(['尾调', '白麝香 · 雪松 · 矿物调']),
    ]),
    narrative: '从高空俯望，万物都在向一滴雨靠近。',
    image: './assets/perfume/cutouts/rain_after_01_fall_cutout_v02.webp',
  }),
  Object.freeze({
    id: 'drift',
    sequence: '02',
    cn: '穿云间',
    en: 'Drift',
    short: '云行山腹，雨未及地。',
    notes: Object.freeze([
      Object.freeze(['前调', '醛香 · 佛手柑 · 薄荷']),
      Object.freeze(['中调', '棉花花 · 木兰花 · 黄瓜']),
      Object.freeze(['尾调', '麝香 · 檀木 · 白琥珀']),
    ]),
    narrative: '天地之间，有一段无所归属的旅程。',
    image: './assets/perfume/cutouts/rain_after_02_drift_cutout_v01.webp',
  }),
  Object.freeze({
    id: 'shatter',
    sequence: '03',
    cn: '碎地霜',
    en: 'Shatter',
    short: '雨碎青石，白如薄霜。',
    notes: Object.freeze([
      Object.freeze(['前调', '肉桂 · 红茶 · 大黄']),
      Object.freeze(['中调', '桂花 · 广藿香 · 落叶']),
      Object.freeze(['尾调', '香根草 · 橡苔 · 泥土调']),
    ]),
    narrative: '一滴雨落地，刹那间有了无数去向。',
    image: './assets/perfume/cutouts/rain_after_03_shatter_cutout_v02.webp',
  }),
  Object.freeze({
    id: 'renew',
    sequence: '04',
    cn: '致新生',
    en: 'To What Comes Next',
    short: '长雨初停，天地如新。',
    notes: Object.freeze([
      Object.freeze(['前调', '绿叶 · 佛手柑 · 薄荷']),
      Object.freeze(['中调', '铃兰 · 白茶 · 蕨类']),
      Object.freeze(['尾调', '白麝香 · 雪松 · 琥珀']),
    ]),
    narrative: '雨后最先醒来的，是泥土的气息。',
    image: './assets/perfume/cutouts/rain_collection_06_to-what-comes-next_cutout_v01.webp',
  }),
]);

const PRODUCT_BY_ID = new Map(PRODUCTS.map((product) => [product.id, product]));
const TOTAL_DURATION = TIMELINE.at(-1).end;
const NOTE_EN = ['TOP', 'HEART', 'BASE'];

let state = createInitialState(false);
let introFrame = 0;
let idleFrame = 0;
let introStartedAt = 0;
let introElapsed = 0;
let introPhaseId = '';
let introPausedAt = 0;
let idleStartedAt = 0;
let rainPathLength = 0;
let lastFocusedTrigger = null;
let dom = null;

export function createInitialState(reducedMotion = false) {
  return {
    mode: reducedMotion ? STATES.IDLE : STATES.INTRO,
    selectedId: null,
    reducedMotion,
  };
}

export function transition(current, event) {
  if (event.type === 'SKIP' || event.type === 'INTRO_END') {
    return { ...current, mode: STATES.IDLE, selectedId: null };
  }
  if (event.type === 'FOCUS' && PRODUCT_BY_ID.has(event.id)) {
    return { ...current, mode: STATES.FOCUS, selectedId: event.id };
  }
  if (event.type === 'CLOSE_DETAIL') {
    return { ...current, mode: STATES.IDLE, selectedId: null };
  }
  if (event.type === 'REPLAY' && !current.reducedMotion) {
    return { ...current, mode: STATES.INTRO, selectedId: null };
  }
  return current;
}

export function phaseAt(ms) {
  if (ms < 0 || ms >= TOTAL_DURATION) return null;
  return TIMELINE.find(({ start, end }) => ms >= start && ms < end) ?? null;
}

export function easedProgress(phase, localProgress) {
  const p = Math.max(0, Math.min(1, localProgress));
  if (phase.id === 'fall') return p * p;
  if (phase.id === 'drift') return p * p * (3 - 2 * p);
  if (phase.id === 'shatter') return 1 - Math.pow(1 - p, 3);
  return p * p * (3 - 2 * p);
}

function detailNoteMarkup(product) {
  return product.notes.map(([label, value], index) => (
    `<div class="detail-note"><b>${NOTE_EN[index]} / ${label}</b><span>${value}</span></div>`
  )).join('');
}

function renderProductAsset(slot, product) {
  if (!slot || !product) return;
  slot.dataset.assetProduct = product.id;
  slot.replaceChildren();
  if (product.image) {
    const image = document.createElement('img');
    image.src = product.image;
    image.alt = `${product.cn} ${product.en} 香水瓶`;
    image.addEventListener('error', () => handleImageError(image), { once: true });
    image.addEventListener('load', () => { slot.dataset.asset = 'ready'; }, { once: true });
    slot.dataset.asset = 'loading';
    slot.append(image);
    return;
  }
  slot.dataset.asset = 'missing';
  const label = document.createElement(slot.classList.contains('asset-slot') ? 'b' : 'span');
  label.textContent = '瓶图待置入';
  const name = document.createElement('small');
  name.textContent = product.en.toUpperCase();
  slot.append(label, name);
}

function cacheDom() {
  dom = {
    pavilion: document.getElementById('pavilion'),
    intro: document.getElementById('intro'),
    idle: document.getElementById('idle'),
    detail: document.getElementById('detail'),
    rainDrop: document.getElementById('rainDrop'),
    rainArc: document.getElementById('rainArc'),
    introSequence: document.getElementById('introSequence'),
    introTitle: document.getElementById('introTitle'),
    introEnglish: document.getElementById('introEnglish'),
    introLine: document.getElementById('introLine'),
    introAsset: document.getElementById('introAsset'),
    detailSequence: document.getElementById('detailSequence'),
    detailTitle: document.getElementById('detailTitle'),
    detailEnglish: document.getElementById('detailEnglish'),
    detailShort: document.getElementById('detailShort'),
    detailNotes: document.getElementById('detailNotes'),
    detailNarrative: document.getElementById('detailNarrative'),
    detailAsset: document.getElementById('detailAsset'),
    detailAssetName: document.getElementById('detailAssetName'),
    statusAnnouncer: document.getElementById('statusAnnouncer'),
    replayIntro: document.getElementById('replayIntro'),
    detailBack: document.getElementById('detailBack'),
  };
  rainPathLength = dom.rainArc?.getTotalLength() ?? 0;
}

function renderStaticProducts() {
  for (const product of PRODUCTS) {
    const station = document.querySelector(`[data-product="${product.id}"]`);
    const trigger = station?.querySelector('[data-open-product]');
    if (!station || !trigger) continue;
    trigger.setAttribute('aria-label', `查看${product.cn}详情`);
    station.querySelector('.station-label i').textContent = product.sequence;
    station.querySelector('.station-label strong').textContent = product.cn;
    station.querySelector('.station-label em').textContent = product.en;
    renderProductAsset(station.querySelector('[data-asset-slot]'), product);
  }
}

function render(current) {
  if (!dom) return;
  if(current.reducedMotion || current.mode!==STATES.IDLE)surfaceWave(1);
  dom.pavilion.dataset.mode = current.mode;
  dom.pavilion.dataset.selectedProduct = current.selectedId ?? '';
  dom.pavilion.dataset.reducedMotion = String(current.reducedMotion);
  dom.intro.setAttribute('aria-hidden', String(current.mode !== STATES.INTRO));
  dom.idle.setAttribute('aria-hidden', String(current.mode !== STATES.IDLE));
  dom.idle.inert = current.mode !== STATES.IDLE;
  dom.detail.setAttribute('aria-hidden', String(current.mode !== STATES.FOCUS));
  dom.detail.inert = current.mode !== STATES.FOCUS;
  dom.replayIntro.hidden = current.reducedMotion;

  document.querySelectorAll('[data-product]').forEach((station) => {
    station.dataset.selected = String(station.dataset.product === current.selectedId);
  });

  if (current.mode === STATES.IDLE) {
    renderIdle();
    if (!current.reducedMotion) startIdleLoop();
  } else {
    stopIdleLoop();
  }

  if (current.mode === STATES.FOCUS && current.selectedId) {
    renderDetail(PRODUCT_BY_ID.get(current.selectedId));
  }
}

export function dispatch(event) {
  state = transition(state, event);
  if (typeof document !== 'undefined') render(state);
  return state;
}

function updateIntroPhase(phase) {
  if (!dom || phase.id === introPhaseId) return;
  introPhaseId = phase.id;
  const product = PRODUCT_BY_ID.get(phase.id);
  dom.pavilion.dataset.phase = phase.id;
  dom.introSequence.textContent = `${product.sequence} / ${product.en.toUpperCase()}`;
  dom.introTitle.textContent = product.cn;
  dom.introEnglish.textContent = product.en;
  dom.introLine.textContent = product.short;
  renderProductAsset(dom.introAsset, product);
  dom.statusAnnouncer.textContent = `${product.cn}，${product.short}`;
}

function pathProgressFor(phase, localProgress) {
  const eased = easedProgress(phase, localProgress);
  if (phase.id === 'fall') return eased * .3;
  if (phase.id === 'drift') return .3 + eased * .38;
  if (phase.id === 'shatter') return .68 + eased * .32;
  return 1;
}

export function dropOpacityForIntroPhase(phase) {
  return phase?.id === 'renew' ? 0 : 1;
}

// The crest continues travelling after the falling drop has disappeared.
function surfaceWave(t){
  const rings=document.querySelectorAll('.puddle-ring');
  rings.forEach((ring,i)=>{
    const v=Math.min(1,Math.max(0,(t-i*.16)/.83));
    ring.style.transform='scale('+(.06+1.49*(1-(1-v)**2))+')';
    ring.style.opacity=String(Math.sin(Math.sqrt(v)*Math.PI)*(1-v)*.94);
  });
  const pool=document.querySelector('.puddle');
  if(!pool)return;
  pool.dataset.wave=String(t);
}

function positionDrop(progress, opacity = 1) {
  if (!dom?.rainArc || !dom.rainDrop) return;
  const length = rainPathLength || dom.rainArc.getTotalLength();
  dom.rainDrop.dataset.progress=String(progress);
  const point = dom.rainArc.getPointAtLength(length * progress);
  const nextPoint = dom.rainArc.getPointAtLength(length * Math.min(1, progress + .003));
  const angle = Math.atan2(nextPoint.y - point.y, nextPoint.x - point.x) * 180 / Math.PI - 90;
  dom.rainDrop.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
  dom.rainDrop.style.opacity = String(opacity);
  if (progress===1)dom.rainDrop.style.opacity='0';
}

function introTick(now) {
  if (state.mode !== STATES.INTRO || document.hidden) return;
  introElapsed = Math.max(0, now - introStartedAt);
  const phase = phaseAt(introElapsed);
  if (!phase) {
    finishIntro();
    return;
  }
  if(phase.id==='renew')surfaceWave(Math.min(1,(introElapsed-phase.start)/1740));
  updateIntroPhase(phase);
  const local = (introElapsed - phase.start) / (phase.end - phase.start);
  const progress = pathProgressFor(phase, local);
  positionDrop(progress, dropOpacityForIntroPhase(phase));
  dom.pavilion.style.setProperty('--intro-progress', String(introElapsed / TOTAL_DURATION));
  dom.pavilion.style.setProperty('--impact', phase.id === 'shatter' ? String(easedProgress(phase, local)) : phase.id === 'renew' ? String(1 - local) : '0');
  dom.pavilion.style.setProperty('--renew-progress', phase.id === 'renew' ? String(easedProgress(phase, local)) : '0');
  introFrame = requestAnimationFrame(introTick);
}

export function startIntro() {
  if (typeof document === 'undefined' || state.reducedMotion) return;
  stopIntro();
  introElapsed = 0;
  introPhaseId = '';
  introStartedAt = performance.now();
  dom.pavilion.style.setProperty('--intro-progress', '0');
  dom.pavilion.style.setProperty('--impact', '0');
  dom.pavilion.style.setProperty('--renew-progress', '0');
  updateIntroPhase(TIMELINE[0]);
  introFrame = requestAnimationFrame(introTick);
}

export function stopIntro() {
  if (typeof cancelAnimationFrame === 'function' && introFrame) cancelAnimationFrame(introFrame);
  introFrame = 0;
}

export function finishIntro() {
  stopIntro();
  dispatch({ type: 'INTRO_END' });
}

export function replayIntro() {
  if (state.reducedMotion) return;
  stopIdleLoop();
  dispatch({ type: 'REPLAY' });
  startIntro();
}

export function renderIdle() {
  if (!dom) return;
  dom.pavilion.style.setProperty('--renew-progress', '1');
  dom.pavilion.style.setProperty('--impact', '.12');
  dom.statusAnnouncer.textContent = '雨后全景。可以选择自天穹、穿云间、碎地霜或致新生查看详情。';
}

function idleTick(now) {
  if (state.mode !== STATES.IDLE || state.reducedMotion || document.hidden) return;
  // A frame timestamp can precede performance.now() from the motion-change handler.
  const cycle = (Math.max(0, now - idleStartedAt) % 9800) / 9800;
  const travel = Math.pow(Math.min(1,cycle/.79),1.68);
  if(cycle>=.79)surfaceWave((cycle-.79)/.21);
  const opacity = cycle < .84 ? Math.min(1, cycle * 8, (0.84 - cycle) * 8) : 0;
  positionDrop(travel, opacity * .62);
  const impact = cycle >= .8 ? Math.max(0, 1 - Math.abs(cycle - .86) / .06) : 0;
  dom.pavilion.style.setProperty('--impact', String(impact * .55));
  idleFrame = requestAnimationFrame(idleTick);
}

export function startIdleLoop() {
  if (typeof document === 'undefined' || state.reducedMotion || idleFrame) return;
  idleStartedAt = performance.now();
  idleFrame = requestAnimationFrame(idleTick);
}

export function stopIdleLoop() {
  if (typeof cancelAnimationFrame === 'function' && idleFrame) cancelAnimationFrame(idleFrame);
  idleFrame = 0;
}

function renderDetail(product) {
  if (!product || !dom) return;
  dom.detailSequence.textContent = `${product.sequence} / AFTER THE RAIN`;
  dom.detailTitle.textContent = product.cn;
  dom.detailEnglish.textContent = product.en;
  dom.detailShort.textContent = product.short;
  dom.detailNotes.innerHTML = detailNoteMarkup(product);
  dom.detailNarrative.textContent = product.narrative;
  renderProductAsset(dom.detailAsset, product);
  dom.statusAnnouncer.textContent = `已打开${product.cn}详情。`;
}

export function focusProduct(id) {
  if (!PRODUCT_BY_ID.has(id)) return;
  lastFocusedTrigger = document.activeElement?.matches?.('[data-open-product]')
    ? document.activeElement
    : document.querySelector(`[data-open-product="${id}"]`);
  stopIntro();
  stopIdleLoop();
  dispatch({ type: 'FOCUS', id });
  window.setTimeout(() => dom.detailBack.focus({ preventScroll: true }), 60);
}

export function closeDetail() {
  dispatch({ type: 'CLOSE_DETAIL' });
  lastFocusedTrigger?.focus({ preventScroll: true });
}

export function handleImageError(image) {
  const slot = image?.closest?.('[data-asset-product]');
  if (!slot) return;
  renderProductAsset(slot, PRODUCT_BY_ID.get(slot.dataset.assetProduct));
}

function bindEvents() {
  document.getElementById('skipIntro').addEventListener('click', () => {
    stopIntro();
    dispatch({ type: 'SKIP' });
  });
  document.getElementById('replayIntro').addEventListener('click', replayIntro);
  document.getElementById('detailBack').addEventListener('click', closeDetail);
  document.querySelectorAll('[data-open-product]').forEach((button) => {
    button.addEventListener('click', () => focusProduct(button.dataset.openProduct));
  });
  document.addEventListener('keydown', (event) => {
    if (state.mode !== STATES.FOCUS) return;
    if (event.key === 'Escape') closeDetail();
    if (event.key === 'Tab') {
      event.preventDefault();
      dom.detailBack.focus();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (introFrame) {
        cancelAnimationFrame(introFrame);
        introFrame = 0;
        introPausedAt = performance.now();
      }
      stopIdleLoop();
      return;
    }
    if (state.mode === STATES.INTRO && introPausedAt) {
      introStartedAt += performance.now() - introPausedAt;
      introPausedAt = 0;
      introFrame = requestAnimationFrame(introTick);
    } else if (state.mode === STATES.IDLE) {
      startIdleLoop();
    }
  });
}

function initialize() {
  cacheDom();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  state = createInitialState(reducedMotion);
  renderStaticProducts();
  bindEvents();
  window.matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',event=>{
    stopIntro();stopIdleLoop();
    state={...state,reducedMotion:event.matches};
    if(event.matches&&state.mode===STATES.INTRO)finishIntro();
    else render(state);
    if(event.matches)dom.rainDrop.style.opacity='0';
  });
  render(state);
  if (state.mode === STATES.INTRO) startIntro();
  else renderIdle();

  window.__AFTER_DEBUG__ = Object.freeze({
    skipIntro: () => {
      stopIntro();
      return dispatch({ type: 'SKIP' });
    },
    replayIntro,
    focusProduct,
    closeDetail,
    phaseAt,
    snapshot: () => ({ ...state }),
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
}
