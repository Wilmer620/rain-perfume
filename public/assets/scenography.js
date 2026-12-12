export function dressScene(dialog, product) {
  const scene=dialog.querySelector('.obs-scene');
  scene.dataset.series=product.group;
  const set=new Image();
  set.src='/assets/sets/'+product.group+'.webp';
  set.alt='';
  set.className='scenic-set';set.setAttribute('aria-hidden','true');
  scene.prepend(set);
  const controls=scene.querySelector('.obs-controls');
  const zoom=document.createElement('button');
  zoom.type='button';zoom.textContent='看瓶身细节';zoom.setAttribute('aria-pressed','false');
  controls.prepend(zoom);
  const details=document.createElement('div');details.className='macro-stops';details.hidden=true;
  const stage=scene.querySelector('.obs-stage');
  lightGlass(stage);
  const img=stage.querySelector('.living-bottle');
  const reflection=new Image();
  reflection.src=img.src;reflection.alt='';reflection.className='bottle-reflection';
  stage.prepend(reflection);
  ['瓶盖','瓶标','瓶底'].forEach((name,index)=>{
    const b=document.createElement('button');b.textContent=name;b.type='button';
    b.setAttribute('aria-pressed',String(index===1));
    b.onclick=()=>{
      for(const peer of details.children)peer.setAttribute('aria-pressed',String(peer===b));
      img.style.setProperty('--macro-origin',['50% 14%','50% 55%','50% 88%'][index]);
    };
    details.append(b);
  });
  controls.after(details);
  zoom.onclick=()=>{
    const open=zoom.getAttribute('aria-pressed')!=='true';
    zoom.setAttribute('aria-pressed',String(open));zoom.textContent=open?'看完整瓶身':'看瓶身细节';
    details.hidden=!open;stage.classList.toggle('macro-open',open);
  };
}
export function lightGlass(stage) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function point(event) {
    const box = stage.getBoundingClientRect();
    return {x: (event.clientX-box.left)*100/box.width, y:(event.clientY-box.top)*100/box.height};
  }
  stage.addEventListener('pointermove',event=>{
    if(reduced.matches || stage.dataset.paused==='true') return;
    const {x,y}=point(event);
    stage.style.setProperty('--light-x', x+'%');
    stage.style.setProperty('--light-y', y+'%');
  });
  stage.addEventListener('pointerdown',event=>{
    if(reduced.matches || stage.dataset.paused==='true') return;
    stage.querySelector('.glass-drop')?.remove();
    const ring=document.createElement('i');
    const {x,y}=point(event);
    ring.className='glass-drop';
    ring.setAttribute('aria-hidden','true');
    ring.style.left=x+'%';ring.style.top=y+'%';
    stage.append(ring);
    setTimeout(()=>ring.remove(),980);
  });
}

/** Play the three existing note panels once. User input takes control immediately. */
export function addScentSequence(dialog) {
  const controls=dialog.querySelector('.obs-controls');
  const play=document.createElement('button');
  play.type='button';
  play.textContent='演示香调';
  play.setAttribute('aria-pressed','false');
  controls.append(play);
  const tabs=Array.from(dialog.querySelectorAll('.obs-phase'));
  let timer,playing=false,automaticClick=false;
  function stop() {
    clearTimeout(timer);
    playing=false;
    play.textContent='演示香调';
    play.setAttribute('aria-pressed','false');
  }
  function show(index) {
    if(!playing || !dialog.open) return stop();
    automaticClick=true;
    tabs[index].click();
    automaticClick=false;
    if(index===tabs.length-1) return stop();
    timer=setTimeout(()=>show(index+1),3000);
  }
  tabs.forEach(tab=>tab.addEventListener('click',()=>{if(!automaticClick) stop();}));
  play.onclick=()=>{
    if(playing) return stop();
    playing=true;
    play.textContent='停止演示';
    play.setAttribute('aria-pressed','true');
    show(0);
  };
  controls.querySelector('[data-pause]').addEventListener('click',stop);
  const hide=()=>{if(document.hidden)stop();};
  document.addEventListener('visibilitychange',hide);
  dialog.addEventListener('close',()=>{stop();document.removeEventListener('visibilitychange',hide);},{once:true});
}
