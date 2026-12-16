(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const root=get('pavilion'),eden=get('eden'),intro=get('intro'),skip=get('skipIntro'),replay=get('replayIntro');
  const quiet=matchMedia('(prefers-reduced-motion:reduce)');
  const reading=get('reading');
  const buttons=[...document.querySelectorAll('[data-id]')];
  const images=[
    "assets/perfume/cutouts/rain_after_01_fall_cutout_v02.webp",
    "assets/perfume/cutouts/rain_after_02_drift_cutout_v01.webp",
    "assets/perfume/cutouts/rain_after_03_shatter_cutout_v02.webp",
    "assets/perfume/cutouts/rain_collection_06_to-what-comes-next_cutout_v01.webp"
].map(url=>{const im=new Image();im.src=url;return im});
  const data=buttons.map(b=>window.RAIN_CATALOG.find(item=>item.id===b.dataset.id));
  const index=id=>buttons.findIndex(b=>b.dataset.id===id);
  const key='rain.after.sanctuary';
  const film=get('first-light'),court=createAfterCourt();
  let current=-1,playing=false,frame=0,seconds=0,last=0,token=0,timer=0;
  let loaded=false,videoFrame=0,waitingForChoices=false,firstRoom=true;
  const tour=window.RainTour({
    order:buttons.map((_,i)=>i),
    target:i=>buttons[i],anchor:'i',
    open(i){
      select(i,'tour');
      return 520;
    },
    close(){
      root.setAttribute('data-receding','');
      return 760;
    }
  });
  function unschedule(){
    cancelAnimationFrame(frame);
    if(videoFrame)film.cancelVideoFrameCallback(videoFrame);
    videoFrame=0;
  }
  function remember(i){
    try{sessionStorage.setItem(key,data[i].id)}catch{}
  }
  function select(n,source='visitor'){
    const i=(n+buttons.length)%buttons.length;
    root.removeAttribute('data-receding');
    reading.setAttribute('aria-live',source==='tour'?'off':'polite');
    if(source==='visitor'){
      waitingForChoices=false;
      tour.manual(i);
      window.RainGalleryMusic?.focus(i);
      remember(i);
      if(index(location.hash.slice(1))>=0)history.replaceState(history.state,'','#'+data[i].id);
    }
    if(i===current)return;
    current=i;
    const item=data[i];
    root.dataset.scent=item.id;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    get('kind').hidden=item.id!=='renew';
    get('scent').textContent=item.cn;
    get('english').textContent=item.en;
    get('line').textContent=item.line;
    get('focus').setAttribute('aria-label','探索'+item.cn+(i===3?'的水中倒影':'香水'));
    for(const name of ['read','focus'])get(name).href='../'+item.detail;
    court.display(images[i],item.id);
    if(source==='initial')return;
    if(!quiet.matches){
      reading.getAnimations().forEach(a=>a.cancel());
      reading.animate([{opacity:.12,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:460,easing:'ease-out'});
    }
  }
  // Tie the dissolve to the decoded film time, including after tab switches.
  function loop(now,info){
    if(document.hidden)return;
    if(playing){
      seconds=info?.mediaTime??film.currentTime;
      const phase=seconds<1.68?'fall':seconds<4.65?'drift':seconds<334/30?'bloom':'renew';
      if(root.dataset.phase!==phase)root.dataset.phase=phase;
    }else{
      if(last)seconds+=Math.min(.3,Math.max(0,(now-last)*.001));
      last=now;
    }
    court.render(seconds,playing);
    // The gilding can keep the choices hidden after the film has ended.
    // Pointer or keyboard activity may finish it ahead of schedule.
    if(waitingForChoices&&!root.hasAttribute('data-tracing')){
      waitingForChoices=false;
      tour.room(current);
    }
    if(!quiet.matches)schedule()
  }
  function resume(){
    unschedule();last=0;
    if(document.hidden){
      clearTimeout(timer);
      if(playing)film.pause();
      return
    }
    if(playing&&film.paused&&!film.ended){waitForFilm();play()}
    if(!loaded)return;
    if(quiet.matches)court.render(0,false);
    else schedule()
  }
  function schedule(){
    if(playing&&film.requestVideoFrameCallback)videoFrame=film.requestVideoFrameCallback(loop);
    else frame=requestAnimationFrame(loop)
  }
  function arrive(withCopy=false,linked=false){
    const restore=document.activeElement===skip;
    token++;clearTimeout(timer);
    playing=false;loaded=true;film.pause();film.hidden=true;
    root.dataset.mode=root.dataset.phase='idle';
    if(linked)window.RainGalleryMusic?.focus(current);
    else window.RainGalleryMusic?.room();
    eden.inert=false;intro.hidden=true;
    court.reset(withCopy===true);court.render(seconds,false);resume();
    if(firstRoom){remember(current);firstRoom=false}
    waitingForChoices=withCopy===true&&getComputedStyle(get('choices')).visibility==='hidden';
    if(linked)tour.manual(current);
    else if(!waitingForChoices)tour.room(current);
    if(withCopy===true&&!quiet.matches){
      [eden.querySelector('header'),replay].forEach(el=>{
        el.animate([{opacity:0},{opacity:1}],{duration:560,easing:'ease-out'})
      });
    }
    if(restore)(replay.hidden?buttons[current]:replay).focus({preventScroll:true});
  }
  function play(){
    const stamp=token;
    film.play().catch(()=>{
      if(stamp===token&&!document.hidden&&playing)arrive()
    })
  }
  function waitForFilm(){
    clearTimeout(timer);
    if(!document.hidden&&playing)timer=setTimeout(()=>{if(playing&&!document.hidden)arrive()},6000);
  }
  film.addEventListener('playing',()=>{
    if(!playing)return;
    clearTimeout(timer);
    root.dataset.mode='intro';loaded=true;resume()
  });
  film.addEventListener('waiting',waitForFilm);
  film.addEventListener('timeupdate',()=>{
    if(playing&&film.readyState>=3)clearTimeout(timer)
  });
  film.addEventListener('ended',()=>{if(playing)arrive(true)});
  film.addEventListener('error',()=>{if(playing)arrive()});
  function begin(repeat=false){
    if(playing||quiet.matches)return;
    tour.intro();
    waitingForChoices=false;
    root.removeAttribute('data-receding');
    token++;playing=true;loaded=false;seconds=0;unschedule();
    intro.hidden=false;eden.inert=true;
    skip.style.opacity='1';root.dataset.mode='loading';
    if(repeat){window.scrollTo(0,0);skip.focus({preventScroll:true})}
    film.hidden=false;film.muted=true;
    // Match the decoded raster to the full cover crop, including high-DPI screens.
    const portrait=matchMedia('(max-aspect-ratio: 4/5)').matches;
    const pixels=Math.max(innerWidth,innerHeight*1.6)*(devicePixelRatio||1);
    const source=portrait?film.dataset.narrow:pixels<=1440?film.dataset.medium:film.dataset.film;
    if(film.getAttribute('src')!==source||film.error)film.src=source;
    else film.currentTime=0;
    window.RainGalleryMusic?.intro(()=>film.currentTime);
    court.reset();court.render(0,true);
    if(!document.hidden){waitForFilm();play()}
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
  replay.addEventListener('click',()=>begin(true));
  skip.addEventListener('click',arrive);
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target.closest?.('#rainGallerySound')&&e.key!=='Escape')return;
    if(playing){
      if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();arrive()}
      return;
    }
    const pos=current;
    const n={ArrowLeft:pos-1,ArrowRight:pos+1,Home:0,End:3}[e.key];
    if(n===undefined)return;
    e.preventDefault();
    select(n);buttons[current].focus({preventScroll:true});
  });
  let touch=null,block=0;
  get('vista').addEventListener('pointerdown',e=>{if(e.isPrimary)touch=[e.clientX,e.clientY]});
  // Only claim a horizontal selection. A vertical gesture still scrolls
  // the page and the next tap must reach the controls below the picture.
  get('vista').addEventListener('touchmove',e=>{
    if(!touch||e.touches.length!==1||!e.cancelable)return;
    const finger=e.touches[0];
    const dx=Math.abs(finger.clientX-touch[0]),dy=Math.abs(finger.clientY-touch[1]);
    if(dx>12&&dx>dy*1.32)e.preventDefault()
  },{passive:false});
  addEventListener('pointercancel',()=>touch=null);
  addEventListener('pointerup',e=>{
    if(!touch||!e.isPrimary||playing)return;
    const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;
    if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.32){block=performance.now()+280;select(current+(dx<0?1:-1))}
  });
  get('focus').addEventListener('click',e=>{if(e.detail&&performance.now()<block)e.preventDefault()});
  document.addEventListener('visibilitychange',resume);
  addEventListener('pageshow',e=>{if(e.persisted)resume()});
  addEventListener('hashchange',()=>{
    const i=index(location.hash.slice(1));if(i<0)return;
    if(playing)arrive();select(i)
  });
  quiet.addEventListener('change',()=>{
    replay.hidden=quiet.matches;
    if(playing||waitingForChoices)arrive();
    else{
      root.removeAttribute('data-receding');
      court.reset();resume();
    }
  });
  replay.hidden=quiet.matches;
  const link=index(location.hash.slice(1)),flag=new URLSearchParams(location.search).get('intro');
  let saved=-1;
  try{saved=index(sessionStorage.getItem(key))}catch{}
  select(link>=0?link:flag==='1'?3:saved>=0?saved:3,'initial');
  const back=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
  if(!back&&!quiet.matches&&link<0&&flag!=='0'&&(flag==='1'||saved<0))begin();
  else arrive(false,link>=0);
})();

