/* One square aperture. Only the photographic plate travels. */
(() => {
  'use strict';
  const root = document.querySelector('#rainTime');
  const lib = window.RainMaterials;
  if (!root || !lib) return;

  const feature = root.querySelector('#rtFeature');
  const display = root.querySelector('.rt-product-display');
  const notes = root.querySelector('#rtProductNotes');
  const playback = root.querySelector('#rtPlayback');
  const scene = document.createElement('div');
  scene.className = 'rt-panorama';
  scene.tabIndex = 0;
  scene.setAttribute('role', 'slider');
  scene.setAttribute('aria-label', '横向拖动查看香调');
  scene.setAttribute('aria-valuemin', '1');
  scene.setAttribute('aria-valuemax', '3');
  display.prepend(scene);
  const legend = document.createElement('div');
  legend.className = 'rt-accords';
  const list = document.createElement('div');
  list.className = 'rt-score';
  legend.append(list, notes);
  feature.append(legend);

  const engraving = window.mountRainEngraving?.(display);

  const titles = ['前调', '中调', '尾调'];
  let id, plate, miniature, index, direction, gesture;
  let onScreen = false;
  const clamp = value => Math.max(0, Math.min(2, value));
  const translate = value => 'translate3d(' + (-100 * value / 3) + '%,0,0)';

  // One uninterrupted sweep through the three exposures. At the centre
  // the derivative is 0.09, at either end it reaches zero before reversing.
  const tau = Math.PI * 2;
  const travelTime = 7600;
  const sweep = t => t - (.91 + .09 * (t - 1) ** 2) * Math.sin(tau * t) / tau;
  let progress = 0, offset = 0, frameId = 0, lastTime = 0, seek = null;
  let playing = false, hoverTimer;
  function step(now) {
    frameId = 0;
    const dt = lastTime ? Math.min(64, now - lastTime) : 0;
    lastTime = now;
    if (seek) {
      seek.elapsed += dt;
      const t = Math.min(1, seek.elapsed / seek.duration);
      const eased = t * t * (3 - 2 * t);
      position(seek.from + (seek.to - seek.from) * eased);
      if (t >= 1) seek = null;
    } else if (playing) {
      progress = clamp(progress + direction * dt / travelTime);
      position(sweep(progress));
      if (progress >= 2 || progress <= 0) direction = progress >= 2 ? -1 : 1;
      const current = Math.round(offset);
      if (current !== index) label(current);
    }
    if (playing || seek) frameId = requestAnimationFrame(step);
  }
  function schedule() {
    const motion = lib.enabled();
    const visible = onScreen && !document.hidden && !document.querySelector('.sj-dialog[open]');
    playing = motion && visible && !gesture && playback.getAttribute('aria-pressed') !== 'true' &&
      !legend.matches(':hover,:has(:focus-visible)') && !scene.matches(':focus-visible');
    if (seek && (!motion || !visible)) {
      position(seek.to);
      seek = null;
    }
    if (!playing && !seek) {
      cancelAnimationFrame(frameId);
      frameId = lastTime = 0;
    } else if (!frameId) {
      lastTime = 0;
      frameId = requestAnimationFrame(step);
    }
  }
  function label(i, name) {
    const item = lib.catalog[id];
    index = i;
    scene.setAttribute('aria-valuenow', String(i + 1));
    scene.setAttribute('aria-valuetext', titles[i] + '，' + item.notes[i].join('、'));
    for (const [j, row] of [...list.children].entries()) {
      row.classList.toggle('is-current', j === i);
      row.firstElementChild.setAttribute('aria-pressed', String(i === j));
      for (const button of row.querySelectorAll('.rt-material')) {
        button.setAttribute('aria-pressed', String(i === j && button.textContent === name));
      }
    }
    notes.textContent = name ? item.details[name] : item.moods[i];
  }
  function position(value) {
    offset = value;
    engraving?.move(value);
    plate.style.transform = translate(value);
    if (miniature) miniature.style.transform = plate.style.transform;
  }
  function select(i, name) {
    if (gesture) return;
    clearTimeout(hoverTimer);
    progress = clamp(i);
    if (progress !== 1) direction = progress === 2 ? -1 : 1;
    const distance = Math.abs(progress - offset);
    seek = {from:offset, to:progress, elapsed:0, duration:580 + distance * 620};
    label(progress, name);
    schedule();
  }
  function sync() {
    const key = root.dataset.product;
    if (!lib.catalog[key]) return;
    if (key === id) {
      label(index);
      return;
    }
    clearTimeout(hoverTimer);
    seek = null;
    progress = 0;
    direction = 1;
    if (miniature) {
      miniature.style.removeProperty('transform');
      miniature.classList.remove('is-dragging');
    }
    miniature = root.querySelector('#rt-pick-' + key + ' .mat-mini-photo');
    id = key;
    engraving?.choose(root.dataset.group, lib.catalog[id].notes);
    gesture = null;
    scene.classList.remove('is-dragging');
    const item = lib.catalog[id];
    const next = lib.plate(id);
    next.className = 'rt-landscape';
    const previous = plate;
    plate = next;
    position(0);
    scene.prepend(plate);
    if (previous && lib.enabled() && onScreen) {
      previous.className = 'rt-landscape rt-departing';
      const retire = () => previous.animate([{opacity:getComputedStyle(previous).opacity},{opacity:0}],
        {duration:850,easing:'ease-in-out',fill:'forwards'}).finished.then(() => previous.remove());
      next.decode().then(retire, () => previous.remove());
    } else previous?.remove();
    list.replaceChildren();
    item.notes.forEach((group, i) => {
      const row = document.createElement('div');
      row.className = 'rt-accord';
      const stage = document.createElement('button');
      stage.type = 'button';
      stage.className = 'rt-phase';
      stage.textContent = titles[i];
      stage.addEventListener('click', () => select(i));
      row.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse' && lib.enabled() && i !== index) {
          hoverTimer = setTimeout(() => select(i), 140);
        }
      });
      row.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
      const names = document.createElement('div');
      names.className = 'rt-materials';
      for (const name of group) {
        const button = document.createElement('button');
        button.className = 'rt-material';
        button.type = 'button';
        button.textContent = name;
        button.addEventListener('click', () => select(i, name));
        names.append(button);
      }
      row.append(stage, names);
      list.append(row);
    });
    label(0);
    schedule();
  }

  // Drag from the actual rendered offset, including between two notes.
  scene.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    seek = null;
    const width = scene.getBoundingClientRect().width;
    const start = offset;
    gesture = {pointer:event.pointerId, x:event.clientX, width, start, value:start};
    schedule();
    scene.setPointerCapture(event.pointerId);
    scene.classList.add('is-dragging');
    miniature?.classList.add('is-dragging');
    position(start);
  });
  scene.addEventListener('pointermove', event => {
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const travel = (gesture.x - event.clientX) / gesture.width;
    gesture.value = clamp(gesture.start + travel);
    position(gesture.value);
    const nearest = Math.round(gesture.value);
    if (index !== nearest) label(nearest);
  }, {passive:true});
  function release(event) {
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const {start, value, x:lastX} = gesture;
    gesture = null;
    scene.classList.remove('is-dragging');
    miniature?.classList.remove('is-dragging');
    const tap = event.type === 'pointerup' && Math.abs(event.clientX - lastX) < 5;
    const target = Math.round(value + Math.max(-.32, Math.min(.32, (value - start) * 1.6)));
    if (tap && index !== 1) direction = index === 2 ? -1 : 1;
    select(tap ? index + direction : target);
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) scene.addEventListener(type, release);
  scene.addEventListener('keydown', event => {
    const key = {ArrowRight:index + 1, ArrowDown:index + 1, ArrowLeft:index - 1, ArrowUp:index - 1, Home:0, End:2}[event.key];
    if (key === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    select(key);
  });
  for (const e of ['focusin','focusout','pointerenter','pointerleave']) {
    legend.addEventListener(e, () => requestAnimationFrame(() => schedule()));
  }
  scene.addEventListener('focus', () => schedule());
  scene.addEventListener('blur', () => schedule());
  document.addEventListener('visibilitychange', () => schedule());
  document.addEventListener('rain:viewer-toggle', () => schedule());
  new MutationObserver(records => {
    if (records.some(record => record.oldValue !== playback.getAttribute('aria-pressed'))) schedule();
  }).observe(playback, {attributes:true, attributeOldValue:true, attributeFilter:['aria-pressed']});
  new MutationObserver(schedule).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
  new MutationObserver(sync).observe(root, {attributes:true, attributeFilter:['data-product']});
  new IntersectionObserver(entries => {
    onScreen = entries[0].intersectionRatio >= .28;
    schedule();
  }, {threshold:.28}).observe(scene);
  for (const button of root.querySelectorAll('.rt-mini')) {
    const key = button.id.slice(8);
    const visual = button.querySelector('.rt-mini-image');
    if (!visual || !lib.catalog[key]) continue;
    const photo = lib.plate(key);
    photo.loading = 'lazy';
    photo.alt = '';
    photo.className = 'mat-mini-photo';
    visual.prepend(photo);
    button.addEventListener('click', () => {
      const bounds = display.getBoundingClientRect();
      if (bounds.top < 60 || bounds.bottom > innerHeight) {
        feature.scrollIntoView({block:'center', behavior:lib.enabled() ? 'smooth' : 'instant'});
      }
    });
  }
  sync();
})();
