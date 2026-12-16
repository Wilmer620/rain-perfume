(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const gallery=$('gallery'),shore=$('shore'),prints=$('prints'),entry=$('entry'),reel=$('reel');
  const bottle=$('bottle'),card=$('card'),again=$('again'),skip=$('skip'),air=seasonAir($('air'),$('river'));
  const inlay=seasonInlay($('inlay'),prints.querySelector('.print'));
  const buttons=Array.from(document.querySelectorAll('#calendar button'));
  const music=window.RainGalleryMusic;
  let sounding=-1;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let reducing=motion.matches;
  const keys='rain.seasons.traces.13.rainfold',params=new URLSearchParams(location.search);
  const reveal=1.35;
  // Visible bounds measured from the alpha channel of each existing RAIN plate.
  const scents=[
    ['spring','春之生','Spring','春雨初霁，枯枝一点青。','#ffd09e',1024,1536,281,737,116,1402,17,33],
    ['summer','夏之长','Summer','骤雨过墙，藤影已满半窗。','#79dabd',1024,1536,290,719,132,1341,14,73],
    ['migration','新时代迁流','The River of Seasons','同一条河，流过四季的雨。','#f5cc8d',1122,1402,369,722,182,1217,50,45],
    ['autumn','秋之收','Autumn','秋雨收尽，枝头渐轻。','#ffa463',1024,1536,289,718,150,1341,81,25],
    ['winter','冬之藏','Winter','冻雨之下，种子守着微温。','#b7dcff',1024,1536,299,720,125,1318,85,64]
  ].map(([id,cn,en,verse,accent,w,h,l,r,t,b,x,y],index)=>({
    id,cn,en,verse,accent,w,h,l,r,t,b,x,y,index,
    href:'../../perfume/'+id+'.html',src:'../../fragrance-finder/assets/bottle-'+id+'.webp'
  }));
  const lookup=k=>scents.findIndex(s=>s.id===(k==='collection'?'migration':k));
  const fresh=params.get('intro')==='1'&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward';
  let last='';
  try{last=sessionStorage.getItem(keys)||''}catch{}
  const stored=lookup(last);
  const fromHash=()=>lookup(location.hash.slice(1));
  let selected=-1,revision=0,current=null;
  let W,H,mode,level,body;
  let film=null,entering=false,timer=0,presented=0,watch=0,returnFocus=false,sheen=null;
  const clamp=(u,a=0,b=1)=>Math.max(a,Math.min(b,u));
  const smooth=u=>(u=clamp(u),u*u*(3-2*u));
  const tour=window.RainTour({
    // The river is the closing plate, after all four seasons.
    order:[0,1,3,4,2],
    target:i=>buttons[i],anchor:'.pin circle, span',
    open(i){
      choose(i,true,true);
      return 1660;
    },
    close(){
      shore.setAttribute('data-tour-rest','');
      // Let the four branches return to equilibrium together. Keep the
      // last bottle and its link until the next visitor or automatic turn.
      inlay.choose(scents[2],true);
      return 1020;
    }
  });
  function restoreShore(){
    if(!shore.hasAttribute('data-tour-rest'))return;
    shore.removeAttribute('data-tour-rest');
    inlay.choose(scents[selected],!motion.matches);
  }
  function remember(){
    try{sessionStorage.setItem(keys,scents[selected].id)}catch{}
  }
  function runAir(){
    const active=!motion.matches&&!document.hidden&&!entering;
    air.run(active);
    inlay.run(active)
  }
  let gesture=null,suppress=false;
  function releaseGesture(){
    if(gesture?.next>=0)buttons[gesture.next].removeAttribute('data-poised');
    gesture=null;shore.removeAttribute('data-dragging')
  }
  function resetHands(){
    releaseGesture();bottle.removeAttribute('data-lit')
  }
  function animate(el,frames,duration,delay=0){
    if(!el?.animate||motion.matches)return null;
    return el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.66,.21,1)'})
  }
  function resize(){
    W=gallery.clientWidth;H=gallery.clientHeight;
    const aspect=W/H;
    const next=aspect<=.82?'tall':aspect<1.44?'folio':'wide';
    const changed=mode!==next;mode=next;
    const hand=mode==='tall',short=H<=510;
    // The portrait title sits above the cap, including its English line when visible.
    const heading=shore.querySelector('.hall-title');
    const clearance=hand?heading.offsetTop+heading.offsetHeight+12:short?45:W<=760?52:69;
    const bottomRoom=short?93:hand?Math.max(170,Math.min(251,W*.42+68)):H<=650?143:187;
    const caption=Math.min(H*(hand?.634:short?.685:.701),H-bottomRoom);
    level=caption-Math.min(H*(hand?.064:.055),62);
    const size=hand?clamp(aspect*.85,.308,.438):.504;
    body=Math.min(level-clearance,H*size,W*.84);
    const set=(k,n)=>gallery.style.setProperty('--'+k,n+'px');
    set('caption',caption);set('level',level);set('body-height',body);
    gallery.dataset.format=mode;
    const area=prints.getBoundingClientRect();
    air.resize(W,H,body,level,area);
    inlay.resize(area,body,level);
    // Never transform the reel. The fixed, aspect-preserving video and
    // the responsive room meet only by changing the opacity of the entry.
    if(film&&changed)project(film.currentTime||0);
    else fade(film?.currentTime||0);
  }
  function makeBottle(s){
    const o=document.createElement('span'),p=new Image(),beam=document.createElement('span');
    o.className='specimen';o.dataset.id=s.id;
    const f=(s.index===2?1:.937)/(s.b-s.t);
    o.style.setProperty('--width','calc(var(--body-height) * '+s.w*f+')');
    o.style.setProperty('--height','calc(var(--body-height) * '+s.h*f+')');
    o.style.setProperty('--x',-50*(s.l+s.r)/s.w+'%');o.style.setProperty('--y',100*(s.h-s.b)/s.h+'%');
    o.style.setProperty('--alpha','url("'+new URL(s.src,location.href).href+'")');
    p.className='pack';p.alt='';p.decoding='async';p.draggable=false;p.src=s.src;
    beam.className='glint';
    if(s.id==='migration'){
      const gold=document.createElement('span');
      gold.className='honey';beam.append(gold)
    }
    o.append(p,beam);return {o,p}
  }
  function choose(index,move=true,automatic=false){
    // A tap can arrive before the media query change event on mobile.
    if(motion.matches!==reducing)preference();
    if(index<0||index>=scents.length)return;
    if(move&&!automatic&&!entering)tour.manual(index);
    if(move&&!automatic&&!entering&&sounding!==index){
      sounding=index;
      music?.focus(index);
    }
    $('identity').setAttribute('aria-live',automatic?'off':'polite');
    if(selected===index){restoreShore();return}
    shore.removeAttribute('data-tour-rest');
    const s=scents[index],prev=selected,stamp=++revision;
    selected=index;
    const moving=move&&!motion.matches&&!entering;
    buttons.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===index)));
    const link='查看'+s.cn+'香水卡片';
    card.href=bottle.href=s.href;card.setAttribute('aria-label',link);bottle.setAttribute('aria-label',link);
    gallery.style.setProperty('--accent',s.accent);
    shore.dataset.scent=s.id;
    $('name').textContent=s.cn;$('original').textContent=s.en;$('verse').textContent=s.verse;
    if(move&&!automatic){
      remember();
      if(location.hash)history.replaceState(null,'','#'+s.id);
    }
    air.choose(s,moving);
    inlay.choose(s,moving);
    if(moving){
      animate($('identity'),[{opacity:.03,transform:'translateY(7px)'},{opacity:1,transform:'none'}],600,47);
    }
    const {o,p}=makeBottle(s);
    function settle(){
      if(stamp!==revision)return;
      const old=current;current=o;bottle.removeAttribute('data-lit');
      if(!old||!moving||entering||motion.matches){bottle.replaceChildren(o);return}
      bottle.replaceChildren(old,o);
      const right=index>prev;
      function edge(k,inside){
        const profile=[0,8,9,2,-6,-8,-2,7,10,6,0];
        const value=x=>(right?x:100-x)+'%';
        const border=value(inside?-40:140);
        return 'polygon('+border+' 0%,'+profile.map((v,i)=>value(k+v)+' '+i*10+'%').join(',')+','+border+' 100%)'
      }
      const cover=animate(old,[{clipPath:edge(16,false),opacity:1},{clipPath:edge(80,false),opacity:.28}],690);
      animate(o,[{clipPath:edge(15,true)},{clipPath:edge(87,true)}],700);
      o.classList.add('arrival');
      if(cover)cover.finished.then(()=>old.remove(),()=>old.remove());else old.remove()
    }
    if(!current||!moving)settle();else p.decode().then(settle,settle)
  }
  function fade(time){
    const duration=Number.isFinite(film?.duration)?film.duration:13;
    entry.style.opacity=String(1-smooth((time-duration+reveal)/(reveal-1/30)));
    if(!sheen)return;
    // Register the moving edge against the original 1402 px plate.
    // The shoulder is at y=551 (12.28 s), the foot at y=1204 (12.85 s).
    const elapsed=time-duration+1.10,u=clamp(elapsed/1.04);
    const y=344+948*u*u*(2-u);
    const strength=smooth(elapsed/.21)*(1-smooth((elapsed-.93)/.13));
    sheen.style.opacity=String(strength);
    sheen.style.transform='translateY('+(100*y/1402)+'%) skewY('+(-15+20*smooth(u))+'deg)';
    sheen.style.setProperty('--crest',(15-29*smooth((u-.25)/.52))+'%')
  }
  function discard(){
    clearTimeout(timer);cancelAnimationFrame(watch);
    const v=film;film=null;
    if(v){
      if(presented&&v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(presented);
      v.onplaying=v.onerror=v.onended=v.onwaiting=null;
      v.pause();v.removeAttribute('src');v.load();v.remove();
    }
    presented=0
  }
  function enterHall(animateIn=true){
    if(!entering)return;
    entering=false;
    sounding=-1;
    music?.room();
    const back=returnFocus||document.activeElement===skip;
    returnFocus=false;
    discard();entry.hidden=true;shore.inert=false;gallery.removeAttribute('data-playing');
    if(sheen){sheen.removeAttribute('style');sheen=null}
    // A stationary pointer over the reveal must not start a second pass.
    current?.classList.toggle('resting',bottle.matches(':hover'));
    if(animateIn&&!motion.matches){
      const appear=[{opacity:0},{opacity:1}];
      animate(shore.querySelector('.rain-shell'),appear,490);
      animate($('caption'),appear,640);
      buttons.forEach((el,k)=>animate(el,appear,620,70+66*k));
      animate(again,appear,480,220)
    }
    if(!motion.matches&&back)again.focus({preventScroll:true});
    remember();runAir();
    tour.room(selected,animateIn&&!motion.matches?954:0)
  }
  function project(seek=0){
    discard();fade(seek);
    const v=document.createElement('video');
    if(!v.canPlayType('video/mp4; codecs="avc1.640028"')){enterHall();return}
    film=v;v.defaultMuted=v.muted=true;v.playsInline=true;v.preload='auto';
    v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');
    v.poster='./traces/'+mode+'-start.webp?v=13.6';
    function leave(){if(v===film&&entering)enterHall()}
    function wait(){
      clearTimeout(timer);timer=setTimeout(()=>{if(!document.hidden&&v===film&&v.readyState<3)leave()},9000)
    }
    v.onended=v.onerror=leave;
    v.onplaying=()=>clearTimeout(timer);v.onwaiting=wait;
    v.src='./traces/'+mode+'.mp4?v=51';reel.append(v);
    if(seek>.01)v.currentTime=seek;
    // Once the final wisps disperse, fade to the live bottle in place.
    const sync=(_,info)=>{
      if(v!==film)return;
      const time=info?info.mediaTime:v.currentTime;
      if(time>=v.duration-reveal)fade(time);
      if(v.requestVideoFrameCallback)presented=v.requestVideoFrameCallback(sync);
      else watch=requestAnimationFrame(sync)
    };
    sync();
    if(!document.hidden){
      wait();
      v.play().catch(()=>{if(!document.hidden)leave()})
    }
  }
  function begin(focus=false){
    if(entering||motion.matches)return;
    tour.intro();
    shore.removeAttribute('data-tour-rest');
    resetHands();
    entering=true;returnFocus=focus;
    gallery.setAttribute('data-playing','');
    if(selected!==2)choose(2,false);
    current?.classList.remove('arrival','resting');
    sheen=current?.querySelector('.honey');
    if(location.hash&&fromHash()!==2)history.replaceState(null,'','#migration');
    shore.inert=true;entry.hidden=false;runAir();
    // Resizing may switch the video source mid-shot. Read the active reel.
    music?.intro(()=>film?.currentTime??0);
    project();
    if(focus&&entering)skip.focus({preventScroll:true})
  }
  buttons.forEach((el,i)=>el.addEventListener('click',()=>choose(i)));
  // The reflection moves inside the original transparent bottle mask.
  bottle.draggable=false;
  bottle.addEventListener('pointermove',e=>{
    if(!current||entering||gesture||motion.matches||e.pointerType==='touch')return;
    const r=current.getBoundingClientRect();
    const glint=current.querySelector('.glint');
    glint.style.setProperty('--light-x',e.clientX-r.left+'px');
    glint.style.setProperty('--light-y',e.clientY-r.top+'px');
    bottle.setAttribute('data-lit','')
  });
  bottle.addEventListener('pointerleave',()=>{
    bottle.removeAttribute('data-lit');current?.classList.remove('resting')
  });
  function read(){tour.manual(selected);restoreShore();remember()}
  bottle.addEventListener('click',read);card.addEventListener('click',read);
  again.addEventListener('click',()=>begin(true));skip.addEventListener('click',()=>enterHall());
  addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
    if(e.key!=='Escape'&&e.target.closest?.('#rainGallerySound'))return;
    if(entering){
      if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();enterHall()}
      return
    }
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const i=e.key==='Home'?0:e.key==='End'?4:(selected+(e.key==='ArrowRight'?1:4))%5;
    choose(i);buttons[i].focus({preventScroll:true})
  });
  // Keep links clickable until a sideways drag crosses the threshold.
  shore.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||entering)return;
    suppress=false;
    if(e.target.closest('.rain-shell,#again,#card'))return;
    const button=e.target.closest('#calendar button');
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,tap:buttons.indexOf(button),next:-1};
    if(!e.target.closest('a,button')&&e.isTrusted&&!shore.hasPointerCapture(e.pointerId))shore.setPointerCapture(e.pointerId)
  });
  function dragTarget(dx){return (selected+(dx<0?1:4))%5}
  function horizontal(dx,dy,threshold){return Math.abs(dx)>threshold&&Math.abs(dx)>Math.abs(dy)*1.4}
  shore.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    const i=horizontal(dx,dy,15)?dragTarget(dx):-1;
    if(i===gesture.next)return;
    if(gesture.next>=0)buttons[gesture.next].removeAttribute('data-poised');
    gesture.next=i;
    if(i>=0){
      if(e.isTrusted&&!shore.hasPointerCapture(e.pointerId))shore.setPointerCapture(e.pointerId);
      shore.setAttribute('data-dragging','');buttons[i].setAttribute('data-poised','');
      bottle.removeAttribute('data-lit')
    }
  });
  shore.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    const {tap}=gesture,dragged=shore.hasAttribute('data-dragging');
    releaseGesture();
    if(horizontal(dx,dy,43)){
      suppress=true;choose(dragTarget(dx))
    }else if(dragged){
      suppress=true
    }else if(Math.hypot(dx,dy)<10){
      // Mobile browsers can discard the compatibility click just after a
      // swipe. Resolve a fresh stationary tap on release, exactly once.
      if(tap>=0&&e.pointerType==='touch'&&buttons[tap].contains(document.elementFromPoint(e.clientX,e.clientY))){
        suppress=true;choose(tap)
      }
    }
  });
  function cancel(e){if(gesture?.id===e.pointerId)releaseGesture()}
  shore.addEventListener('pointercancel',cancel);
  // A finger starting over a button transfers its implicit capture to the
  // shore while dragging. Ignore the button's bubbling release in that case.
  shore.addEventListener('lostpointercapture',e=>{if(e.target===shore)cancel(e)});
  shore.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false}},true);
  function preference(){
    reducing=motion.matches;
    again.hidden=motion.matches;
    if(motion.matches){resetHands();restoreShore();enterHall(false)}
    runAir()
  }
  motion.addEventListener('change',preference);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){resetHands();film?.pause();clearTimeout(timer)}
    else if(film){const v=film;v.play().catch(()=>{if(film===v&&!document.hidden)enterHall()})}
    runAir()
  });
  addEventListener('hashchange',()=>{enterHall(false);choose(fromHash()===-1?2:fromHash())});
  let resizing=0;
  addEventListener('resize',()=>{cancelAnimationFrame(resizing);resizing=requestAnimationFrame(resize)});
  resize();choose(fromHash()!==-1?fromHash():!fresh&&stored!==-1?stored:2,false);
  again.hidden=motion.matches;
  if(!motion.matches&&fromHash()<0&&params.get('intro')!=='0'&&(fresh||stored<0))begin();
  else {
    music?.room();runAir();
    if(fromHash()!==-1)tour.manual(selected);
    else tour.room(selected)
  }
})();

