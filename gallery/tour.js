// The gallery owns its transitions. Only time spent in a settled view counts.
window.RainTour = function RainTour(config) {
  'use strict';
  const {order, open, close, target, anchor, preview} = config;
  const IDLE = 5000, REST = 3000, PRESS = 620;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.createElement('button');
  toggle.id = 'rainTourToggle';
  toggle.type = 'button';
  toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"/><circle class="sweep" cx="12" cy="12" r="10" pathLength="1"/>' +
    '<path class="pause" d="M10 8.5v7m4-7v7"/><path class="play" d="M10 8.5l5 3.5-5 3.5z"/></svg><span></span>';
  const sweep = toggle.querySelector('.sweep');
  let cursor = -1, phase = 'intro', paused = false, hidden = document.hidden;
  let timer, deadline, remaining = 0, next = null, progress;
  let releaseAt = 0, followScore = false;
  let releaseCue;

  // A travelling raindrop touches the real control. The marker never takes
  // focus or dispatches a click (some of the controls are product links).
  function cue() {
    const i = order[(cursor + 1) % order.length];
    const button = target(i);
    const point = (anchor && button.querySelector(anchor)) || button;
    const drop = document.createElement('span');
    drop.id = 'rainTourDrop';
    drop.setAttribute('aria-hidden', 'true');
    drop.innerHTML = '<i></i>';
    button.setAttribute('data-tour-cue', '');
    const cancelPreview = preview?.(i);
    let frame;
    function follow() {
      const rect = point.getBoundingClientRect();
      drop.style.left = (rect.left + rect.width / 2) + 'px';
      drop.style.top = (rect.top + rect.height / 2) + 'px';
      // The orrery and the table move their own hit areas during a press.
      frame = requestAnimationFrame(follow);
    }
    follow();
    document.body.append(drop);
    releaseCue = commit => {
      cancelAnimationFrame(frame);
      button.removeAttribute('data-tour-cue');
      if (commit) {
        // Leave the outgoing ripple over the first frames of the reveal.
        Promise.allSettled(drop.getAnimations({subtree:true}).map(a => a.finished))
          .then(() => drop.remove());
      } else {
        drop.remove();
        cancelPreview?.();
      }
      releaseCue = null;
    };
    setPhase('cueing', PRESS, selectNext);
  }

  function reflect() {
    const parent = document.querySelector('dialog#detail[open]') || document.body;
    if (toggle.parentElement !== parent) parent.append(toggle);
    const held = paused || phase === 'manual';
    root.dataset.tourPhase = phase;
    toggle.hidden = phase === 'intro' || reduced.matches;
    toggle.dataset.paused = String(held);
    const label = held ? '继续轮播' : '暂停轮播';
    toggle.querySelector('span').textContent = label;
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
  }

  // A single deadline can be suspended for the tab or by the visitor.
  function freeze() {
    if (timer === undefined) return;
    remaining = Math.max(0, deadline - performance.now());
    clearTimeout(timer);
    timer = undefined;
    progress?.pause();
  }
  function resume() {
    if (!next || timer !== undefined || paused || hidden || reduced.matches) return;
    deadline = performance.now() + remaining;
    progress?.play();
    tick();
  }
  function tick() {
    timer = undefined;
    if (document.hidden) return;
    const now = performance.now();
    if (phase === 'showing' && followScore) {
      // The incoming recording may start later than the camera. In silence
      // keep counting toward the very same release on the visual clock.
      const elapsed = window.RainGalleryMusic?.position?.(order[cursor]);
      if (Number.isFinite(elapsed)) {
        const end = now + releaseAt - elapsed * 1000;
        const drift = Math.abs(end - deadline);
        // A late unlock or a long pause must not skip or repeat the visit.
        if (drift > 1200) followScore = false;
        else if (drift > 55) {
          deadline = end;
          if (progress) progress.currentTime = Math.max(0, elapsed * 1000);
        }
      }
    }
    const left = deadline - now;
    if (left > 0) {
      timer = setTimeout(tick, phase === 'showing' ? Math.min(300, left) : left);
      return;
    }
    const advance = next;
    next = null;
    advance();
  }
  function setPhase(name, duration = 0, advance = null) {
    if (phase === 'cueing') releaseCue?.(false);
    freeze();
    progress?.cancel();
    progress = null;
    phase = name;
    remaining = duration;
    next = advance;
    reflect();
    if (!reduced.matches && (name === 'waiting' || name === 'showing')) {
      progress = sweep.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration, fill:'both'});
      progress.pause();
    }
    resume();
  }
  function wait() { setPhase('waiting', IDLE, cue); }
  function between() { setPhase('waiting', REST, cue); }
  function selectNext() {
    releaseCue(true);
    cursor = (cursor + 1) % order.length;
    const duration = open(order[cursor]);
    window.RainGalleryMusic?.tourFocus?.(order[cursor], duration);
    setPhase('entering', duration, () => present(true));
  }
  function present(automatic = false) {
    const phrase = window.rainTourRelease?.(root.dataset.hall, order[cursor]);
    followScore = automatic;
    releaseAt = (phrase?.at ?? 8) * 1000;
    setPhase('showing', releaseAt, leave);
  }
  function leave() {
    window.RainGalleryMusic?.tourRoom?.();
    const duration = close(order[cursor]);
    setPhase('returning', duration, between);
  }
  function room(last = -1, delay = 0) {
    cursor = order.indexOf(last);
    if (delay > 0) setPhase('returning', delay, wait);
    else wait();
  }
  function manual(index) {
    cursor = order.indexOf(index);
    setPhase('manual');
    if (cursor >= 0) window.RainGalleryMusic?.focus(index);
  }
  function intro() { setPhase('intro'); }

  toggle.addEventListener('click', () => {
    if (phase === 'manual') {
      paused = false;
      present();
    } else {
      paused = !paused;
      if (paused && phase === 'showing') followScore = false;
      if (paused && phase === 'cueing') wait();
      if (paused) freeze(); else resume();
      reflect();
    }
  });
  // A real gesture takes precedence, including while the drop is falling.
  function touchRoom(event) {
    if ((phase === 'waiting' || phase === 'cueing') && !toggle.contains(event.target)) wait();
  }
  document.addEventListener('pointerdown', touchRoom, true);
  document.addEventListener('keydown', touchRoom, true);
  function visibility(away = document.hidden) {
    hidden = away;
    if (hidden && phase === 'cueing') wait();
    if (hidden) freeze(); else resume();
  }
  document.addEventListener('visibilitychange', () => visibility());
  window.addEventListener('pagehide', () => visibility(true));
  window.addEventListener('pageshow', () => visibility());
  reduced.addEventListener('change', () => {
    if (reduced.matches && phase === 'cueing') wait();
    if (reduced.matches) freeze(); else resume();
    reflect();
  });
  reflect();
  return {intro, room, manual};
};
