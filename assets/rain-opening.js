/* RAIN — first contact. The title lands exactly on the existing homepage wordmark. */
(() => {
  'use strict';
  const veil = document.getElementById('entrance');
  const film = veil.querySelector('video');
  const word = veil.querySelector('.opening-word');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const replay = new URLSearchParams(location.search).get('intro') === 'replay';
  let seen = false;
  try { seen = sessionStorage.getItem('_rv') === '1'; } catch {}
  if (reduced.matches || (!replay && (seen || location.hash || window.self !== window.top))) {
    veil.classList.add('out');
    veil.hidden = true;
    return;
  }

  const events = new AbortController();
  let frame, watchdog, done = false;
  const listen = (el, type, handler) => el.addEventListener(type, handler, {signal:events.signal});
  const skip = () => finish(false);

  function finish(complete) {
    if (done) return;
    done = true;
    clearTimeout(watchdog);
    cancelAnimationFrame(frame);
    events.abort();
    if (complete || film.currentTime > 5.28) {
      document.body.classList.add('rain-landed');
    } else {
      veil.style.transitionDuration = '.26s';
    }
    veil.classList.add('out');
    veil.inert = true;
    film.pause();
    setTimeout(() => {
      veil.hidden = true;
      film.removeAttribute('src');
      film.load();
    }, 780);
  }

  function position() {
    const hero = document.querySelector('.hero .hero-title');
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const style = getComputedStyle(hero);
    const dy = style.transform === 'none' ? 0 : new DOMMatrix(style.transform).m42;
    Object.assign(word.style, {
      top: (rect.top - dy) + 'px', left: rect.left + 'px',
      width: rect.width + 'px', height: rect.height + 'px',
      font:style.font, fontFamily:style.fontFamily, fontWeight:style.fontWeight,
      fontSize:style.fontSize, letterSpacing:style.letterSpacing,
      lineHeight:style.lineHeight, color:style.color
    });
  }

  function update() {
    if (done) return;
    const t = film.currentTime;
    if (t >= 4.08) {
      if (!word.style.top) position();
      const u = Math.min(1,(t-4.08)/1.34);
      const focus = 1 - Math.pow(1-u, 3);
      const radius = (u*1.36-.25)*100;
      word.style.maskImage = u===1 ? 'none' :
        'radial-gradient(ellipse farthest-corner, black '+radius+'%, transparent '+(radius+37)+'%)';
      word.style.opacity = String(Math.min(1, u*2.4));
      word.style.filter = 'blur('+(1-focus)*10+'px)';
      word.style.transform = 'scale('+(1+(1-focus)*.09)+','+(.42+focus*.58)+')';
    }
    if (t>5.9) finish(true);
    else frame = requestAnimationFrame(update);
  }

  listen(veil,'click',skip);
  listen(window,'keydown',e => {
    if (['Escape','Enter',' ','ArrowDown','PageDown','Tab'].includes(e.key)) {
      if (e.key!=='Tab') e.preventDefault();
      skip();
    }
  });
  listen(window,'wheel',skip);
  listen(window,'resize',position);
  listen(window,'pagehide',skip);
  listen(reduced,'change',skip);
  listen(film,'error',skip);
  listen(film,'ended',()=>finish(true));
  listen(film,'playing',()=>{
    try { sessionStorage.setItem('_rv','1'); } catch {}
  });
  if (document.fonts) listen(document.fonts,'loadingdone',position);
  watchdog = setTimeout(skip, 9500);
  veil.classList.remove('out');
  veil.hidden = false;
  film.src = 'films/first-rain.mp4';
  film.muted = true;
  film.play().catch(skip);
  frame = requestAnimationFrame(update);
})();
