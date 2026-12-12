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
