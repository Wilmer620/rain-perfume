(() => {
  if (!document.body.hasAttribute('data-perfume-enriched')) return;
  const nav = document.querySelector('.top-nav');
  const chapters = [...document.querySelectorAll('.scent-chapters a[href^="#"]')];
  const sections = chapters.map(a => document.querySelector(a.hash));
  let scheduled = false;
  const updateReading = () => {
    scheduled = false;
    const height = nav?.getBoundingClientRect().height || 82;
    document.documentElement.style.setProperty('--pf-nav-height', `${height}px`);
    const available = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--pf-progress', String(available > 0 ? Math.min(1, Math.max(0, scrollY / available)) : 0));
    let active = -1;
    sections.forEach((section, i) => { if (section && section.getBoundingClientRect().top <= height + 150) active = i; });
    if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2) active = sections.length - 1;
    chapters.forEach((a, i) => { if (i === active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  };
  const requestReading = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(updateReading); } };
  document.body.classList.add('pf-reading-enhanced');
  addEventListener('scroll', requestReading, {passive:true});
  addEventListener('resize', requestReading);
  new ResizeObserver(requestReading).observe(document.body);
  updateReading();

  // The product's own tint, suite engraving and ingredients distinguish each study.
  const view = document.getElementById('sjDetailView');
  const frame = document.createElement('div');
  frame.className = 'pf-engraving';
  frame.setAttribute('aria-hidden', 'true');
  frame.innerHTML = `<svg class="pf-orbits" viewBox="0 0 540 530" fill="none">
    <defs><linearGradient id="pf-metal" x2=".85" y2=".8">
      <stop stop-color="#987033"/><stop offset=".26" stop-color="#d4b269"/>
      <stop offset=".53" stop-color="#997032"/><stop offset=".74" stop-color="#ffdc8d"/>
      <stop offset="1" stop-color="#a77837"/>
    </linearGradient></defs>
    <g stroke="url(#pf-metal)">
      <path d="M83 447V217a187 187 0 0 1 374 0V447" opacity=".75"/>
      <path d="M76 381V217a194 194 0 0 1 388 0V381" opacity=".58" stroke-width=".6"/>
      <path d="M112 149A173 173 0 0 1 428 149" stroke-dasharray="1 5"/>
      <path d="M261 39v18m9-23v28m9-21v14" stroke-width="1.4"/>
      <ellipse cx="270" cy="449" rx="207" ry="33" opacity=".66"/>
      <ellipse cx="270" cy="449" rx="186" ry="26" opacity=".48"/>
      <path d="M27 431 C125 495 373 385 515 451 S51 535 85 446" opacity=".68" stroke-width=".8"/>
      <path d="M44 452 C138 474 384 406 511 466" opacity=".5" stroke-width=".72"/>
    </g>
    <g fill="#b58636"><circle cx="83" cy="363" r="2.6"/><circle cx="457" cy="363" r="2.6"/>
      <path d="M270 474q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8"/></g>
  </svg>`;
  view.prepend(frame);
  const engraving = window.mountRainEngraving?.(frame);
  const notes = [...document.querySelectorAll('.chip-name')].map(n=>n.textContent);
  engraving?.choose(document.body.dataset.flacon, notes);

  const series = document.querySelector('.hero-kicker');
  const tags = document.querySelectorAll('.hero-tag');
  if (series && tags.length === 3) {
    series.append(document.createTextNode('　·　' + tags[2].textContent));
    tags[1].remove();
    tags[2].remove();
  }

  const images = [...document.querySelectorAll('.story-visual > img, .pf-materials > img')];
  if (!images.length || typeof HTMLDialogElement === 'undefined') return;
  const dialog = document.createElement('dialog');
  dialog.className = 'pf-image-dialog';
  dialog.setAttribute('aria-labelledby', 'pf-image-title');
  dialog.innerHTML = `<header class="pf-image-head"><div><p id="pf-image-title"></p><small lang="en">RAIN / IMAGE STUDY</small></div><button type="button" data-action="close" autofocus aria-label="关闭影像">关闭 <span aria-hidden="true">×</span></button></header><div class="pf-image-stage"><img alt="" draggable="false"></div><footer class="pf-image-foot"><button type="button" data-action="previous" aria-label="上一幅影像">← 上一幅</button><div class="pf-image-tools"><button type="button" data-action="out" aria-label="缩小影像">−</button><button type="button" data-action="reset" aria-label="适合窗口"><span data-scale>100%</span></button><button type="button" data-action="in" aria-label="放大影像">＋</button></div><span data-count aria-live="polite"></span><button type="button" data-action="next" aria-label="下一幅影像">下一幅 →</button></footer>`;
  document.body.append(dialog);
  const stage = dialog.querySelector('.pf-image-stage');
  const large = stage.querySelector('img');
  let index = 0, scale = 1, x = 0, y = 0, drag = null, opener = null, priorOverflow = '';
  const transform = () => {
    const bounds = stage.getBoundingClientRect();
    const dx = Math.max(0, (large.clientWidth * scale - bounds.width) / 2);
    const dy = Math.max(0, (large.clientHeight * scale - bounds.height) / 2);
    x = Math.max(-dx, Math.min(dx, x)); y = Math.max(-dy, Math.min(dy, y));
    large.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    dialog.querySelector('[data-scale]').textContent = `${Math.round(scale * 100)}%`;
    dialog.querySelector('[data-action="out"]').disabled = scale <= 1;
    dialog.querySelector('[data-action="in"]').disabled = scale >= 3;
    stage.classList.toggle('is-zoomed', scale > 1);
  };
  const show = next => {
    index = (next + images.length) % images.length;
    const source = images[index];
    large.src = source.currentSrc || source.src;
    large.alt = source.alt;
    document.getElementById('pf-image-title').textContent = source.alt;
    dialog.querySelector('[data-count]').textContent = `${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
    scale = 1; x = y = 0; transform();
  };
  const open = (i, trigger) => {
    opener = trigger; priorOverflow = document.body.style.overflow;
    show(i); dialog.showModal(); document.body.style.overflow = 'hidden';
    requestAnimationFrame(transform);
  };
  images.forEach((image, i) => {
    const trigger = document.createElement('button');
    trigger.type = 'button'; trigger.className = 'pf-image-trigger';
    trigger.setAttribute('aria-label', `放大查看：${image.alt}`);
    trigger.setAttribute('aria-haspopup', 'dialog');
    image.before(trigger); trigger.append(image);
    const hint = document.createElement('span'); hint.className = 'pf-zoom-hint'; hint.textContent = '＋'; hint.setAttribute('aria-hidden', 'true'); trigger.append(hint);
    trigger.addEventListener('click', () => open(i, trigger));
  });
  const gallery = document.querySelector('.story-visual');
  const plates = [...gallery.querySelectorAll('.pf-image-trigger')];
  const caption = gallery.querySelector('figcaption');
  caption.replaceChildren();
  const controls = document.createElement('div');
  controls.className = 'pf-thumbnails';
  const position = document.createElement('output');
  const makeControl = (label, text, press) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.textContent = text;
    button.addEventListener('click', press);
    return button;
  };
  let active = 0;
  function select(next) {
    active = (next + plates.length) % plates.length;
    plates.forEach((plate, i) => {
      plate.hidden = i !== active;
      controls.children[i].setAttribute('aria-pressed', String(i === active));
    });
    position.textContent = String(active+1).padStart(2,'0') + ' / ' + String(plates.length).padStart(2,'0');
  }
  plates.forEach((plate, i) => {
    const img = plate.querySelector('img');
    const button = makeControl('查看' + img.alt, '', () => select(i));
    const thumbnail = img.cloneNode(false);
    thumbnail.alt = '';
    button.append(thumbnail);
    controls.append(button);
  });
  caption.append(controls, makeControl('上一张场景', '←', () => select(active-1)),
    position, makeControl('下一张场景', '→', () => select(active+1)));
  select(0);
  gallery.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(active + (event.key === 'ArrowLeft' ? -1 : 1));
    controls.children[active].focus({preventScroll:true});
  });
  let origin;
  gallery.addEventListener('touchstart', e => { origin = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
  gallery.addEventListener('touchend', e => {
    if (!origin) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy)*1.5)) select(active + (dx < 0 ? 1 : -1));
    origin = null;
  }, {passive:true});
  const reset = () => { scale = 1; x = y = 0; transform(); };
  dialog.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'close') dialog.close();
    else if (action === 'next') show(index + 1);
    else if (action === 'previous') show(index - 1);
    else if (action === 'in' || action === 'out') { scale = Math.min(3, Math.max(1, scale + (action === 'in' ? .5 : -.5))); transform(); }
    else if (action === 'reset') reset();
    else if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const buttons = [...dialog.querySelectorAll('button:not(:disabled)')];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    }
    if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); }
    if (event.key === '0') reset();
  });
  dialog.addEventListener('close', () => { document.body.style.overflow = priorOverflow; drag = null; opener?.focus({preventScroll:true}); requestReading(); });
  large.addEventListener('load', transform);
  stage.addEventListener('pointerdown', event => { if (scale <= 1 || event.button !== 0) return; drag = {id:event.pointerId, px:event.clientX, py:event.clientY, x, y}; stage.setPointerCapture(event.pointerId); });
  stage.addEventListener('pointermove', event => { if (!drag || drag.id !== event.pointerId) return; x = drag.x + event.clientX - drag.px; y = drag.y + event.clientY - drag.py; transform(); });
  const endDrag = () => { drag = null; };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag); stage.addEventListener('lostpointercapture', endDrag);
  addEventListener('resize', () => { if (dialog.open) transform(); });
})();
