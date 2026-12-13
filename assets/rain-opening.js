/* RAIN · 自天穹. The homepage wordmark emerges from the liquid, then stays in place. */
(() => {
  'use strict';
  const veil = document.getElementById('entrance');
  const film = veil.querySelector('video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const replay = new URLSearchParams(location.search).get('intro') === 'replay';
  let seen = false;
  try { seen = sessionStorage.getItem('_rv') === '1'; } catch {}
  if (reduced.matches || (!replay && (seen || location.hash || window.self !== window.top))) return;

  const hero = veil.closest('.hero');
  const word = hero.querySelector('.hero-title');
  const mark = hero.querySelector('.hero-rain-logo');
  const bars = Array.from(mark.querySelectorAll('line'));
  const dot = mark.querySelector('circle');
  const rule = hero.querySelector('.hero-gold-line');
  const en = hero.querySelector('.hero-sub-en');
  const cn = hero.querySelector('.hero-sub-cn');
  const events = new AbortController();
  const listen = (el, type, handler) => el.addEventListener(type, handler, {signal:events.signal});
  let frame, watchdog, done = false, landing, lastTime = -1;
  const skip = () => finish(false);
  const ease = (t, a, b) => {
    const p = Math.min(1, Math.max(0, (t-a)/(b-a)));
    return p*p*p*(10+p*(-15+6*p));
  };

  function finish(complete) {
    if (done) return;
    done = true;
    clearTimeout(watchdog);
    cancelAnimationFrame(frame);
    events.abort();
    const settled = complete || film.currentTime >= 5.72;
    if (settled) document.body.classList.add('rain-landed');
    if (!complete) veil.style.transitionDuration = '.24s';
    document.body.classList.remove('rain-playing');
    for (const node of [word,mark,rule,en,cn,dot,...bars]) {
      node.style.removeProperty('opacity');
      node.style.removeProperty('transform');
      node.style.removeProperty('stroke-dashoffset');
      node.style.removeProperty('mask-image');
      node.style.removeProperty('filter');
    }
    veil.classList.add('out');
    veil.inert = true;
    // The last airborne droplets keep drifting through the homepage fade.
    if (!complete) film.pause();
    setTimeout(() => {
      film.pause();
      veil.hidden = true;
      document.body.classList.remove('rain-crossfade');
      film.removeAttribute('src');
      film.load();
    }, complete ? 770 : 260);
  }

  // Measure the actual title, without its tracking after the last letter.
  // The ripple stays at the centre under object-fit:cover in either crop.
  function measure() {
    word.style.transform = 'none';
    const r = word.getBoundingClientRect();
    const v = film.getBoundingClientRect();
    const tracking = parseFloat(getComputedStyle(word).letterSpacing) || 0;
    landing = {
      x:v.left + v.width/2 - r.left - (r.width-tracking)/2,
      y:v.top + v.height/2 - r.top - r.height/2,
      width:r.width,
      height:r.height
    };
  }

  function reveal(t) {
    if (!landing) measure();
    const draw = ease(t,4.64,5.47);
    const k = 1-ease(t,5.35,6.48);
    const zoom = 1+.046*k-.162*(1-draw);
    word.style.opacity = ease(t,4.72,5.23);
    word.style.transform = 'translate('+landing.x*k+'px,'+landing.y*k+'px) scale('+zoom+')';
    if (draw < 1) {
      // Keep all four letters legible as the wave crosses the word.
      const feather = .32*landing.width;
      const radius = (.16+draw*.76)*landing.width;
      word.style.maskImage = 'radial-gradient(circle at calc(50% - .11em) 50%, black '+Math.max(0,radius-feather)+'px, rgba(0,0,0,.5) '+radius+'px)';
      word.style.filter = 'blur('+(1-draw)*landing.height*.054+'px)';
    } else {
      word.style.removeProperty('mask-image');
      word.style.removeProperty('filter');
    }
    mark.style.opacity = ease(t,5.6,6.09);
    for (let i=0; i<bars.length; i++) {
      const start = 5.65 + [0.08,0,0.16][i];
      bars[i].style.strokeDashoffset = 1-ease(t,start,start+.58);
    }
    dot.style.opacity = ease(t,6.08,6.46);
    const line = ease(t,5.88,6.57);
    rule.style.opacity = line;
    rule.style.transform = 'scaleX('+line+')';
    en.style.opacity = ease(t,6.01,6.51);
    cn.style.opacity = ease(t,6.12,6.65);
  }

  function update() {
    if (done) return;
    const t = film.currentTime;
    if (t >= 4.64 && t !== lastTime) {
      reveal(t);
      lastTime=t;
    }
    if (t>=6.68) finish(true);
    else frame = requestAnimationFrame(update);
  }

  function invalidate() { landing = null; lastTime = -1; }
  function guard() {
    clearTimeout(watchdog);
    if (!document.hidden) watchdog=setTimeout(skip,12000);
  }
  listen(veil,'click',skip);
  listen(window,'keydown',e => {
    if (['Escape','Enter',' ','ArrowDown','PageDown','Tab'].includes(e.key)) {
      if (e.key!=='Tab') e.preventDefault();
      skip();
    }
  });
  listen(window,'wheel',skip);
  listen(window,'resize',invalidate);
  listen(window,'pagehide',skip);
  listen(reduced,'change',skip);
  listen(film,'error',skip);
  listen(film,'ended',()=>finish(true));
  listen(film,'playing',()=>{
    try { sessionStorage.setItem('_rv','1'); } catch {}
  });
  listen(film,'timeupdate',guard);
  listen(document,'visibilitychange',()=>{
    if (document.hidden) film.pause();
    else film.play().catch(skip);
    guard();
  });
  if (document.fonts) listen(document.fonts,'loadingdone',invalidate);
  guard();
  document.body.classList.add('rain-playing','rain-crossfade');
  veil.classList.remove('out');
  veil.hidden = false;
  film.src = matchMedia('(max-aspect-ratio: 4/5)').matches
    ? 'films/first-rain-portrait.mp4' : 'films/first-rain.mp4';
  film.muted = true;
  if (!document.hidden) film.play().catch(skip);
  frame = requestAnimationFrame(update);
})();
