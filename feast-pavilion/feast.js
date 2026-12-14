(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const FRONT_ANGLE = Math.PI / 2;
  const IDLE_SPEED = 0.00004;
  const DRAG_SENSITIVITY = 0.0045;
  const TRANSITIONS = Object.freeze({
    REVEAL: Object.freeze({ REVEAL_COMPLETE: 'BANQUET', SELECT: 'FOCUS' }),
    BANQUET: Object.freeze({ SELECT: 'FOCUS' }),
    FOCUS: Object.freeze({ RETURN: 'BANQUET' }),
  });

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function computeSeatLayout(banquetAngle, index, count) {
    const angle = banquetAngle + index * TAU / count;
    const depth = (Math.sin(angle) + 1) / 2;
    return {
      angle,
      x: Math.cos(angle) * 420,
      y: Math.sin(angle) * 116,
      depth,
      scale: 0.72 + depth * 0.46,
      opacity: 0.62 + depth * 0.38,
      zIndex: 20 + Math.round(depth * 130),
    };
  }

  function shortestAlignmentDelta(banquetAngle, index, count) {
    const seatAngle = banquetAngle + index * TAU / count;
    return Math.atan2(
      Math.sin(FRONT_ANGLE - seatAngle),
      Math.cos(FRONT_ANGLE - seatAngle),
    );
  }

  function advanceMotion(current, deltaMs) {
    if (current.reducedMotion) {
      return { angle: current.angle, velocity: 0 };
    }
    const frameScale = clamp(deltaMs, 0, 34) / 16.67;
    let velocity = current.velocity;
    const idleSpeed = current.idleSpeed ?? IDLE_SPEED;
    if (Math.abs(velocity - idleSpeed) > 0.00008) {
      velocity *= Math.pow(0.92, frameScale);
    } else {
      velocity += (idleSpeed - velocity) * Math.min(1, 0.04 * frameScale);
    }
    return {
      angle: current.angle + velocity * clamp(deltaMs, 0, 34),
      velocity,
    };
  }

  function transitionMode(mode, eventName) {
    return TRANSITIONS[mode]?.[eventName] ?? mode;
  }

  function computeMaskPose(deltaX, deltaY, reducedMotion) {
    if (reducedMotion) return { yaw: 0, pitch: 0 };
    return {
      yaw: clamp(deltaX * 0.025, -8, 8),
      pitch: clamp(-deltaY * 0.015, -3, 3),
    };
  }

  function selectProduct(products, productId) {
    return products.find(({ id }) => id === productId) ?? null;
  }

  function productMaskPath(product) {
    return `assets/feast/rain_feast_${product.number}_${product.id}_mask_cutout_v01.png`;
  }

  function buildDossierView(products, productId, collector = null) {
    const product = selectProduct(products, productId) ?? (collector?.id === productId ? collector : null);
    if (!product) return null;
    const index = products.indexOf(product);
    const isCollector = product === collector;
    return {
      count: isCollector ? 'COLLECTOR · 00' : `${String(index + 1).padStart(2, '0')} / ${String(products.length).padStart(2, '0')}`,
      number: product.number,
      en: product.en,
      zh: product.zh,
      top: product.top,
      heart: product.heart,
      base: product.base,
      narrative: product.narrative,
      notes: product.notes,
      art: product.art,
      cutout: product.cutout,
      mask: product.mask ?? productMaskPath(product),
    };
  }

  function seededFraction(index, salt = 0) {
    const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
    return value - Math.floor(value);
  }

  function canStartDrag(mode, startedOnSeat = false) {
    return !startedOnSeat && (mode === 'REVEAL' || mode === 'BANQUET');
  }

  function assetFallbackClass(kind) {
    const classes = {
      background: 'background-failed',
      collector: 'collector-failed',
      mask: 'mask-failed',
      seat: 'seat-failed',
    };
    return classes[kind] ?? 'asset-failed';
  }

  globalThis.FEAST_TEST_API = Object.freeze({
    advanceMotion,
    assetFallbackClass,
    buildDossierView,
    canStartDrag,
    computeMaskPose,
    computeSeatLayout,
    productMaskPath,
    selectProduct,
    shortestAlignmentDelta,
    transitionMode,
  });

  if (typeof document === 'undefined') return;

  const products = globalThis.FEAST_PRODUCTS ?? [];
  const collector = globalThis.FEAST_COLLECTOR ?? null;
  const pavilion = document.querySelector('#pavilion');
  const stage = document.querySelector('#banquetStage');
  const seats = [...document.querySelectorAll('.banquet-seat')];
  const hostMask = document.querySelector('#hostMask');
  const collectorHost = document.querySelector('#collectorHost');
  const detailPanel = document.querySelector('#detailPanel');
  const detailBottle = document.querySelector('#detailBottle');
  const detailMask = document.querySelector('#detailMask');
  const detailCount = document.querySelector('#detailCount');
  const detailNotes = document.querySelector('#detailNotes');
  const detailNumber = document.querySelector('#detailNumber');
  const detailTitle = document.querySelector('#detailTitle');
  const detailNarrative = document.querySelector('#detailNarrative');
  const detailArt = document.querySelector('#detailArt');
  const detailTop = document.querySelector('#detailTop');
  const detailHeart = document.querySelector('#detailHeart');
  const detailBase = document.querySelector('#detailBase');
  const returnButton = document.querySelector('#returnToBanquet');
  const statusLive = document.querySelector('#statusLive');
  const guestCard = document.querySelector('#guestCard');
  const guestNumber = document.querySelector('#guestNumber');
  const guestTitle = document.querySelector('#guestTitle');
  const guestZh = document.querySelector('#guestZh');
  const guestNotes = document.querySelector('#guestNotes');
  const ambientParticles = document.querySelector('#ambientParticles');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (!pavilion || !stage || !hostMask || !collectorHost || seats.length !== products.length) return;

  const state = {
    mode: 'REVEAL',
    angle: FRONT_ANGLE,
    velocity: media.matches ? 0 : IDLE_SPEED,
    idleSpeed: IDLE_SPEED,
    dragging: false,
    pointerId: null,
    pointerStartX: 0,
    pointerStartY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    samples: [],
    reducedMotion: media.matches,
    frameId: 0,
    lastFrameTime: 0,
    paused: false,
    hoveringSeat: false,
    savedAngle: 0,
    focusTrigger: null,
    focusProductId: null,
  };

  function setMode(nextMode) {
    state.mode = nextMode;
    pavilion.dataset.mode = nextMode.toLowerCase();
    const focused = nextMode === 'FOCUS';
    detailPanel?.setAttribute('aria-hidden', String(!focused));
    stage.setAttribute('aria-hidden', String(focused));
  }

  function layoutBanquet() {
    seats.forEach((seat, index) => {
      const layout = computeSeatLayout(state.angle, index, seats.length);
      seat.style.setProperty('--x', `${layout.x.toFixed(2)}px`);
      seat.style.setProperty('--y', `${layout.y.toFixed(2)}px`);
      seat.style.setProperty('--scale', layout.scale.toFixed(4));
      seat.style.setProperty('--depth', String(layout.zIndex));
      seat.style.setProperty('--seat-opacity', layout.opacity.toFixed(3));
      seat.dataset.depth = layout.depth.toFixed(3);
    });
  }

  function frame(now) {
    if (!state.lastFrameTime) state.lastFrameTime = now;
    const delta = now - state.lastFrameTime;
    state.lastFrameTime = now;
    if (!state.dragging && !state.paused && !state.hoveringSeat && state.mode === 'BANQUET') {
      const next = advanceMotion(state, delta);
      state.angle = next.angle;
      state.velocity = next.velocity;
      layoutBanquet();
    }
    state.frameId = requestAnimationFrame(frame);
  }

  function setMaskPose(pose) {
    hostMask.style.setProperty('--mask-yaw', `${pose.yaw.toFixed(2)}deg`);
    hostMask.style.setProperty('--mask-pitch', `${pose.pitch.toFixed(2)}deg`);
  }

  function updateCollectorSummon(event) {
    const rect = hostMask.getBoundingClientRect();
    const withinMask = event.clientX >= rect.left - 8
      && event.clientX <= rect.right + 8
      && event.clientY >= rect.top - 8
      && event.clientY <= rect.bottom + 8;
    collectorHost.classList.toggle('is-summoned', withinMask);
  }

  function clearCollectorSummon() {
    collectorHost.classList.remove('is-summoned');
  }

  function pointerDown(event) {
    const startedOnSeat = Boolean(event.target.closest?.('.banquet-seat, .collector-host'));
    if (!canStartDrag(state.mode, startedOnSeat)) return;
    if (state.mode === 'REVEAL') setMode('BANQUET');
    hideGuestCard();
    state.dragging = true;
    state.pointerId = event.pointerId;
    state.pointerStartX = event.clientX;
    state.pointerStartY = event.clientY;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.lastTime = event.timeStamp;
    state.velocity = 0;
    state.samples.length = 0;
    stage.classList.add('is-dragging');
    stage.setPointerCapture(event.pointerId);
  }

  function pointerMove(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) return;
    const deltaX = event.clientX - state.lastX;
    const deltaY = event.clientY - state.lastY;
    const deltaTime = Math.max(1, event.timeStamp - state.lastTime);
    state.angle += deltaX * DRAG_SENSITIVITY;
    state.samples.push(deltaX * DRAG_SENSITIVITY / deltaTime);
    if (state.samples.length > 5) state.samples.shift();
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.lastTime = event.timeStamp;
    setMaskPose(computeMaskPose(
      event.clientX - state.pointerStartX,
      event.clientY - state.pointerStartY,
      state.reducedMotion,
    ));
    layoutBanquet();
  }

  function pointerUp(event) {
    if (!state.dragging || event.pointerId !== state.pointerId) return;
    state.dragging = false;
    state.pointerId = null;
    stage.classList.remove('is-dragging');
    if (state.samples.length) {
      const average = state.samples.reduce((sum, value) => sum + value, 0) / state.samples.length;
      state.velocity = clamp(average, -0.018, 0.018);
    }
    setMaskPose({ yaw: 0, pitch: 0 });
    if (state.reducedMotion) state.velocity = 0;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
  }

  function renderGuestCard(productId) {
    if (state.mode !== 'BANQUET' || !guestCard) return;
    const product = selectProduct(products, productId);
    if (!product) return;
    guestNumber.textContent = product.number;
    guestTitle.textContent = product.en;
    guestZh.textContent = product.zh;
    guestNotes.textContent = product.notes[0]?.[1] ?? product.top;
    guestCard.setAttribute('aria-hidden', 'false');
  }

  function hideGuestCard() {
    guestCard?.setAttribute('aria-hidden', 'true');
  }

  function createAmbientParticles() {
    if (!ambientParticles) return;
    const particles = Array.from({ length: 30 }, (_, index) => {
      const particle = document.createElement('i');
      particle.className = `ambient-particle ambient-particle--${index % 3}`;
      particle.style.setProperty('--particle-x', `${(seededFraction(index, 1) * 100).toFixed(2)}%`);
      particle.style.setProperty('--particle-y', `${(seededFraction(index, 2) * 100).toFixed(2)}%`);
      particle.style.setProperty('--particle-delay', `${(-seededFraction(index, 3) * 16).toFixed(2)}s`);
      particle.style.setProperty('--particle-duration', `${(10 + seededFraction(index, 4) * 12).toFixed(2)}s`);
      particle.style.setProperty('--particle-drift', `${(-22 + seededFraction(index, 5) * 44).toFixed(2)}px`);
      return particle;
    });
    ambientParticles.replaceChildren(...particles);
  }

  function renderDetails(productId) {
    const view = buildDossierView(products, productId, collector);
    if (!view || !detailTitle) return false;
    detailBottle.src = view.cutout;
    detailBottle.alt = `${view.en} ${view.zh} 香水瓶`;
    detailMask.src = view.mask;
    detailMask.alt = `${view.en} ${view.zh} 主题面具`;
    detailCount.textContent = view.count;
    detailNumber.textContent = view.number;
    detailTitle.querySelector('span').textContent = view.en;
    detailTitle.querySelector('em').textContent = view.zh;
    detailTop.textContent = view.top;
    detailHeart.textContent = view.heart;
    detailBase.textContent = view.base;
    detailNarrative.innerHTML = view.narrative;
    detailArt.textContent = view.art;
    const noteItems = view.notes.map(([name, description]) => {
      const item = document.createElement('li');
      const title = document.createElement('strong');
      const copy = document.createElement('span');
      title.textContent = name;
      copy.textContent = description;
      item.append(title, copy);
      return item;
    });
    detailNotes.replaceChildren(...noteItems);
    statusLive.textContent = `已聚焦：${view.zh} ${view.en}`;
    return true;
  }

  function alignAndFocus(productId, trigger) {
    if (state.mode !== 'REVEAL' && state.mode !== 'BANQUET') return;
    const index = products.findIndex(({ id }) => id === productId);
    const isCollector = collector?.id === productId;
    if (index < 0 && !isCollector) return;
    state.savedAngle = state.angle;
    state.focusTrigger = trigger;
    state.focusProductId = productId;
    state.hoveringSeat = false;
    hideGuestCard();
    state.velocity = 0;
    if (!isCollector) {
      state.angle += shortestAlignmentDelta(state.angle, index, products.length);
      layoutBanquet();
    }
    if (!renderDetails(productId)) {
      state.focusTrigger = null;
      state.focusProductId = null;
      return;
    }
    setMode(transitionMode(state.mode, 'SELECT'));
    requestAnimationFrame(() => detailTitle?.focus());
  }

  function returnToBanquet() {
    if (state.mode !== 'FOCUS') return;
    setMode(transitionMode(state.mode, 'RETURN'));
    state.angle = state.savedAngle;
    state.velocity = state.reducedMotion ? 0 : IDLE_SPEED;
    state.focusProductId = null;
    layoutBanquet();
    statusLive.textContent = '已返回灵感盛宴';
    requestAnimationFrame(() => state.focusTrigger?.focus());
  }

  function keyDown(event) {
    if (event.key === 'Escape' && state.mode === 'FOCUS') {
      event.preventDefault();
      returnToBanquet();
      return;
    }
    if (state.mode !== 'BANQUET') return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    state.angle += (event.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 18;
    state.velocity = state.reducedMotion ? 0 : IDLE_SPEED;
    layoutBanquet();
  }

  function motionPreferenceChanged(event) {
    state.reducedMotion = event.matches;
    state.velocity = event.matches ? 0 : IDLE_SPEED;
    if (event.matches) setMaskPose({ yaw: 0, pitch: 0 });
  }

  function setupAssetFallbacks() {
    document.querySelectorAll('img').forEach((image) => {
      let kind = 'seat';
      if (image.classList.contains('scene-image')) kind = 'background';
      if (image.classList.contains('collector-bottle')) kind = 'collector';
      if (image.classList.contains('host-mask')) kind = 'mask';
      image.addEventListener('error', () => {
        if (image.dataset.failureHandled === 'true') return;
        image.dataset.failureHandled = 'true';
        const fallbackClass = assetFallbackClass(kind);
        image.classList.add('asset-failed');
        image.closest('.banquet-seat, .collector-host, .scene, .detail-bottle-wrap')?.classList.add(fallbackClass);
        pavilion.classList.add(fallbackClass);
        image.hidden = true;
        console.error('[RAIN Feast] asset failed: ' + (image.currentSrc || image.src));
      });
    });
  }

  function visibilityChanged() {
    state.paused = document.hidden;
    state.lastFrameTime = 0;
  }

  function startReveal() {
    setMode('REVEAL');
    window.setTimeout(() => {
      if (state.mode === 'REVEAL') setMode(transitionMode(state.mode, 'REVEAL_COMPLETE'));
    }, state.reducedMotion ? 600 : 4200);
  }

  document.addEventListener('pointermove', updateCollectorSummon, { passive: true, capture: true });
  window.addEventListener('blur', clearCollectorSummon);
    stage.addEventListener('pointerdown', pointerDown);
  stage.addEventListener('pointermove', pointerMove);
  stage.addEventListener('pointerup', pointerUp);
  stage.addEventListener('pointercancel', pointerUp);
  stage.addEventListener('keydown', keyDown);
  document.addEventListener('keydown', keyDown);
  document.addEventListener('visibilitychange', visibilityChanged);
  media.addEventListener?.('change', motionPreferenceChanged);
  returnButton?.addEventListener('click', returnToBanquet);
  collectorHost.addEventListener('click', () => alignAndFocus(collector?.id, collectorHost));
  seats.forEach((seat) => {
    seat.addEventListener('pointerenter', () => {
      state.hoveringSeat = true;
      renderGuestCard(seat.dataset.product);
    });
    seat.addEventListener('pointerleave', () => {
      state.hoveringSeat = false;
      hideGuestCard();
    });
    seat.addEventListener('focus', () => {
      state.hoveringSeat = true;
      renderGuestCard(seat.dataset.product);
    });
    seat.addEventListener('blur', () => {
      state.hoveringSeat = false;
      hideGuestCard();
    });
    seat.addEventListener('click', () => alignAndFocus(seat.dataset.product, seat));
  });

  createAmbientParticles();
  setupAssetFallbacks();
  layoutBanquet();
  startReveal();
  state.frameId = requestAnimationFrame(frame);
})();
