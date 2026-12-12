(() => {
  const root = document.querySelector('.atelier');
  const bottle = root.querySelector('.exhibit-bottle');
  const photo = document.getElementById('exhibitBottle');

  const study = root.querySelector('.note-study');
  const noteImage = root.querySelector('.note-image');
  const description = root.querySelector('.note-description');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const moods = {
    'grass-rain': ['先是青柠皮的酸亮，露水把边缘放轻。', '揉开青草与紫罗兰叶，闻见凉而清苦的青汁。', '白麝香慢慢贴近皮肤，湿土留在最后。'],
    woodrise: ['杜松轻辛，柏叶带来林间的冷绿。', '雪松与榛木展开，像掌心捧住一卷新刨花。', '香根草与苔藓沉下去，留住木纹里的温度。'],
    herbarium: ['露水落在苦橙叶上，清亮中有一丝叶脉的苦。', '鼠尾草与柏木交会，青草和树身的距离变近。', '橡苔润泽，檀香温软，停在林下的一线光里。']
  };
  bottle.addEventListener('pointermove', event => {
    if (reduced.matches) return;
    const box = bottle.getBoundingClientRect();
    const x = (event.clientX-box.left)/box.width-.5;
    const y = (event.clientY-box.top)/box.height-.5;
    bottle.style.setProperty('--glaze', (50+x*62)+'%');
    photo.style.transform = 'perspective(1100px) rotateY('+x*13+'deg) rotateX('+(-y*7)+'deg)';
    photo.style.filter = 'brightness('+(1.015+x*.045)+') drop-shadow('+(-x*12)+'px 12px 12px #293b221f)';
  });
  function resetMotion() {

    photo.style.transform = '';
    photo.style.filter = '';
  }
  bottle.addEventListener('pointerleave', () => {photo.style.transform='';photo.style.filter='';});
  document.getElementById('exhibitNotes').addEventListener('click', event => {
    const button = event.target.closest('[data-note]');
    if (!button) return;
    const open = button.getAttribute('aria-expanded') !== 'true';
    root.querySelectorAll('[data-note]').forEach(b => b.setAttribute('aria-expanded', String(open && b===button)));
    study.hidden = !open;
    if (!open) return;
    const index = Number(button.dataset.note);
    noteImage.style.backgroundImage = 'url('+root.dataset.exhibit+'-materials.webp)';
    noteImage.style.backgroundPosition = index*50+'% center';
    noteImage.setAttribute('aria-label', button.parentElement.nextElementSibling.textContent+'香材意象');
    description.textContent = moods[root.dataset.exhibit][index];
    if(!reduced.matches){
      for(const el of [noteImage,description]){
        el.getAnimations().forEach(a=>a.cancel());
        el.animate([{opacity:.13,translate:'0 5px'},{opacity:1,translate:'0 0'}],
          {duration:el===noteImage?420:630,easing:'ease-out'});
      }
    }
  });
  root.addEventListener('scentchange', () => {study.hidden=true;resetMotion();});
  reduced.addEventListener('change', resetMotion);
  document.addEventListener('visibilitychange', () => {if(document.hidden) resetMotion();});
  new IntersectionObserver(entries => {if(!entries[0].isIntersecting) resetMotion();}).observe(root);
})();
