(() => {
  const $=id=>document.getElementById(id);
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width:760px)');
  const music=window.RainGalleryMusic;
  const products=[
    ['pause','檐雨忽停，心跳漏了半拍。','绯红'],
    ['our-melody','一弦雨落，满湖应声。','琥珀'],
    ['last-word','夜雨迟迟，天将明未明。','金黄'],
    ['respiration','雨歇，整片林子向光舒展。','新绿'],
    ['rising-sunset','雨落潮生，海天共一色。','潮青'],
    ['past-dream','一场梅雨，旧信里的玫瑰又深了几分。','靛蓝'],
    ['prejudice','万叶随风，一枝斜出雨外。','堇紫'],
    ['adorn','雨本无色，落入眼底才有了青红。','典藏']
  ].map(([id,line,color])=>({id,line,color,...window.RainIngredients[id]}));
  const gallery=createExhibit($('room')),film=createPassage($('film'));
  const stage=document.querySelector('main'),header=document.querySelector('header');
  const entrance=$('entrance');
  const key='rain.world.arrived';
  let playing=false,selected=7,previous,frame,start,elapsed,fromReplay=false,pausedAt=null;
  const order=[7,0,1,2,3,4,5,6];
  const caption=document.querySelector('.caption');
  const revealMs=3100;
  const tour=window.RainTour({
    order,
    target:i=>buttons[order.indexOf(i)],anchor:'svg',
    open(i){
      caption.setAttribute('aria-live','off');
      select(i);
      return revealMs;
    },
    close(){
      stage.setAttribute('data-receding','');
      return 720;
    }
  });
  function visit(i){
    tour.manual(i);
    caption.setAttribute('aria-live','polite');
    select(i);
    music?.focus(i);
  }
  // The selection row echoes the seven windows in single-line goldsmith marks.
  const emblems=[
    ['#ab2846','<path d="M24 39C19 32 5 27 5 16C5 5 18 4 24 14C30 4 43 5 43 16C43 27 29 32 24 39ZM3 22H16L20 16L24 29L28 13L31 22H45"/>'],
    ['#b5531d','<path d="M17 41H31M24 38C3 34 16 22 9 13C4 7 12 4 15 9C18 13 13 17 11 11M24 38C45 34 32 22 39 13C44 7 36 4 33 9C30 13 35 17 37 11M13 16H35M18 16V31M22 16V34M26 16V34M30 16V31M24 38V41"/>'],
    ['#ae7613','<circle cx="24" cy="24" r="10.5"/><path d="M17 24A7 7 0 0 1 27 18"/>'+Array.from({length:16},(_,n)=>'<path transform="rotate('+n*22.5+' 24 24)" d="M24 10V'+(n%2?7:3)+'"/>').join('')],
    ['#27734b','<path d="M24 43V8M24 18Q18 11 24 4Q30 11 24 18ZM24 22Q14 20 12 10Q22 13 24 22ZM24 22Q34 20 36 10Q26 13 24 22ZM24 30Q12 30 7 19Q18 20 24 30ZM24 30Q36 30 41 19Q30 20 24 30ZM24 38Q14 39 10 30Q19 30 24 38ZM24 38Q34 39 38 30Q29 30 24 38Z"/>'],
    ['#087c88','<path d="M3 26Q10 30 16 18C24 2 40 9 38 20Q37 27 30 25Q23 23 28 17M45 24Q39 19 32 31C25 45 8 39 10 28Q11 22 18 23Q25 24 20 31M6 32Q6 22 14 17M42 17Q42 27 34 33"/>'],
    ['#345598','<path d="M5 19L24 7L43 19V37H5ZM5 19L19 27M43 19L29 27M5 37L19 27M43 37L29 27M24 30C11 27 24 13 29 22C33 29 21 31 22 24Q23 21 26 24"/>'],
    ['#7c4299','<path d="M24 44Q25 39 24 31M24 40C17 33 10 30 11 21Q12 12 24 4Q36 12 37 21C38 30 31 33 24 40ZM24 31Q11 24 24 11Q37 24 24 31ZM24 35L12 26M24 35L36 26"/><ellipse cx="24" cy="21.5" rx="3.4" ry="4.4"/>'],
    ['#855c25','<path d="M2 24Q24 1 46 24Q24 47 2 24ZM24 3V8M11 7L14 11M37 7L34 11M24 40V45M11 41L14 37M37 41L34 37"/><circle cx="24" cy="24" r="9.5"/><circle cx="24" cy="24" r="4"/>']
  ];
  const buttons=order.map((i,n)=>{
    const button=document.createElement('button');
    button.type='button';
    button.style.setProperty('--hue',emblems[i][0]);
    button.innerHTML=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.38" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${emblems[i][1]}</svg>${products[i].cn}`;
    button.addEventListener('click',()=>{
      if(playing)return;
      visit(i);
    });
    button.addEventListener('keydown',e=>{
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:narrow.matches?4:1,ArrowUp:narrow.matches?-4:-1}[e.key];
      if(!delta)return;
      e.preventDefault();
      const next=buttons[(n+delta+8)%8];
      next.focus();next.click();
    });
    $('choices').append(button);return button;
  });
  function fillCaption(){
    const p=products[selected];
    $('edition').textContent=selected===7?'Nº 02   ·   典藏款':'0'+(selected+1)+'   ·   '+p.color;
    $('name').textContent=p.cn;$('english').textContent=p.en;$('verse').textContent=p.line.replace('，','，\n');
    $('specimen').setAttribute('aria-label','查看'+p.cn+'香水卡片');
    $('specimen').href=$('read').href='../../perfume/'+p.id+'.html';
    document.documentElement.style.setProperty('--accent',Glass.palette[selected][1]);
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(order[n]===selected)));
  }
  let lastSheen=0;
  function shimmer(now){
    if(playing||quiet.matches)return;
    // Only the small thread layer moves after the bottle has settled.
    if(now-lastSheen>=1000/24){
      elapsed=(now-start)/1000;
      gallery.trace(selected,elapsed);lastSheen=now;
    }
    frame=requestAnimationFrame(shimmer);
  }
  function tick(now){
    start??=now;
    elapsed=(now-start)/1000;
    if(playing){
      if(elapsed>=film.end)return arrive(true);
      try{entrance.dataset.shade=film.render(elapsed)}
      catch(error){console.error(error);arrive(false);return}
    }else{
      gallery.render(selected,elapsed,previous);
      stage.dataset.phase=elapsed<.96?'refraction':elapsed<2.2?'fill':elapsed<3.1?'reveal':'idle';
      if(elapsed>=3.1){frame=requestAnimationFrame(shimmer);return}
    }
    frame=requestAnimationFrame(tick);
  }
  function select(i,animate=true){
    if(playing)return;
    stage.removeAttribute('data-receding');
    cancelAnimationFrame(frame);
    // Retarget the prism while it covers the bottle. After reveal, contract
    // only the actual frame on display, never a fully filled intermediate.
    if(stage.dataset.phase!=='refraction'||elapsed>=.55){
      previous=elapsed==null||stage.dataset.phase==='intro'?null:{index:selected,time:elapsed};
      start=null;elapsed=0;
    }
    selected=i;fillCaption();
    if(quiet.matches||!animate){
      elapsed=3.1;gallery.render(i,elapsed);stage.dataset.phase='idle';
      if(!quiet.matches){start=performance.now()-revealMs;frame=requestAnimationFrame(shimmer)}
      return;
    }
    if(stage.dataset.phase==='intro')gallery.render(i,0);
    stage.dataset.phase='refraction';
    caption.getAnimations().forEach(a=>a.cancel());
    caption.animate([{opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0'}],{delay:430,duration:650,fill:'backwards'});
    frame=requestAnimationFrame(tick);
  }
  function arrive(animate){
    cancelAnimationFrame(frame);playing=false;pausedAt=null;
    try{sessionStorage.setItem(key,'1')}catch{}
    document.body.classList.remove('playing');stage.inert=header.inert=false;
    entrance.hidden=true;film.clear();
    if(animate&&!quiet.matches){
      stage.animate([{opacity:.12},{opacity:1}],{duration:460});
      header.animate([{opacity:0},{opacity:1}],{duration:600});
    }
    select(7,animate);
    tour.room(7,animate&&!quiet.matches?revealMs:0);
    music?.room();
    if(fromReplay){$('replay').focus({preventScroll:true});fromReplay=false}
  }
  let opening=0;
  function begin(){
    if(quiet.matches||playing)return;
    tour.intro();
    stage.dataset.phase='intro';
    stage.removeAttribute('data-receding');
    cancelAnimationFrame(frame);
    stage.inert=header.inert=true;playing=true;start=null;elapsed=0;
    window.scrollTo(0,0);
    document.body.classList.add('playing');entrance.hidden=false;
    film.resize();
    const id=++opening;
    // Prepare the crystal plate before starting the seven colour changes.
    try{entrance.dataset.shade=film.render(0)}
    catch(error){console.error(error);arrive(false);return}
    Promise.resolve(music?.prepareIntro?.()).then(()=>{
      if(!playing||id!==opening)return;
      cancelAnimationFrame(frame);
      music?.intro(()=>start==null?0:Math.max(0,((pausedAt??performance.now())-start)/1000));
      if(!document.hidden)frame=requestAnimationFrame(tick)
    });
  }
  $('skip').addEventListener('click',()=>arrive(false));
  $('replay').addEventListener('click',()=>{fromReplay=true;begin()});
  addEventListener('keydown',e=>{
    if(!playing||e.defaultPrevented)return;
    if(e.key==='Escape'||(['Enter',' '].includes(e.key)&&document.activeElement!==$('rainGallerySound'))){
      e.preventDefault();arrive(false);
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(!playing)return;
    if(document.hidden){
      pausedAt=performance.now();
      cancelAnimationFrame(frame);
    }else if(pausedAt!==null){
      if(start!=null)start+=performance.now()-pausedAt;
      pausedAt=null;
      frame=requestAnimationFrame(tick);
    }
  });
  addEventListener('pagehide',()=>{if(playing)arrive(false);else select(selected,false)});
  quiet.addEventListener('change',()=>{
    $('replay').hidden=quiet.matches;
    if(quiet.matches){if(playing)arrive(false);else select(selected,false)}
  });
  let sizeFrame;
  addEventListener('resize',()=>{
    cancelAnimationFrame(sizeFrame);
    sizeFrame=requestAnimationFrame(()=>{
      gallery.resize();
      if(playing)film.resize();else gallery.render(selected,elapsed,previous);
    });
  });
  let seen=false;
  try{seen=sessionStorage.getItem(key)==='1'}catch{}
  const id=products.findIndex(p=>p.id===location.hash.slice(1));
  addEventListener('hashchange',()=>{
    const i=products.findIndex(p=>p.id===location.hash.slice(1));
    if(i<0)return;
    if(playing)arrive(false);
    visit(i);
  });
  $('replay').hidden=quiet.matches;
  gallery.resize();
  gallery.ready.then(()=>{
    if(!playing&&stage.dataset.phase==='idle')gallery.render(selected,elapsed);
  });
  const intro=new URLSearchParams(location.search).get('intro');
  if(!quiet.matches&&id<0&&intro!=='0'&&(intro==='1'||(!seen&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')))begin();
  else{
    select(id<0?7:id,false);
    // The collector is displayed on arrival and also has its own explicit selection.
    if(id<0){tour.room(selected);music?.room()}
    else{tour.manual(id);music?.focus(id)}
  }
})();
