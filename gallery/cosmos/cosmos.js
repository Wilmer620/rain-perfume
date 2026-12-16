(async () => {
  const stars=[
    {"id":"origin","cn":"起源","en":"Origin","cutout":"./assets/perfume/cutouts/rain_cosmos_05_origin_cutout_v01.webp","verse":"第一粒星尘里，焚香初燃。"},
    {"id":"lightyear","cn":"光年","en":"Lightyear","cutout":"./assets/perfume/cutouts/rain_cosmos_04_lightyear_cutout_v01.webp","verse":"杜松的冷香，随星光远行。"},
    {"id":"bygone","cn":"彼时","en":"Bygone","cutout":"./assets/perfume/cutouts/rain_cosmos_03_bygone_cutout_v01.webp","verse":"旧星的余温，浸入一盏红茶。"},
    {"id":"present","cn":"此刻","en":"Present","cutout":"./assets/perfume/cutouts/rain_cosmos_02_present_cutout_v02.webp","verse":"钟声渐远，铃兰的清香还在。"},
    {"id":"flash","cn":"瞬息","en":"Flash","cutout":"./assets/perfume/cutouts/rain_cosmos_01_flash_cutout_v01.webp","verse":"电光忽明，薄荷掠过舌尖。"},
    {"id":"entropy","cn":"熵增时","en":"The Hour of Entropy","cutout":"./assets/perfume/cutouts/rain_cosmos_entropy_cutout_v01.webp","verse":"一粒尘散入星海，时光有了方向。"}
  ];
  const $=id=>document.getElementById(id);
  const music=window.RainGalleryMusic;
  let sounding=-1;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let canvas=$('firmament'),diagram;
  if(location.protocol!=='file:'&&window.WebGL2RenderingContext){
    try{
      const {createOrbit}=await import('./orrery.js?v=34');
      diagram=createOrbit(canvas,stars);
      document.body.classList.add('spatial');
    }catch(error){
      console.warn('Spatial rendering unavailable',error);
      const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
    }
  }
  diagram??=createCelestial(canvas);
  const spatial=!!diagram.spatial;
  $('identity').hidden=$('specimen').hidden=!spatial;
  const key='rain.cosmos.lunar20';
  const engraving=$('engraving');
  let intro,clip=null,primed=false,lastSky=-1,loadTimer;
  const chart=$('orrery'),film=$('film'),play=$('again'),skip=$('skipJourney');
  const read=$('more'),verse=$('sensation');
  let selected=-1,frame=0,start=null,now=0,last=null;
  let dx=0,dy=0,aimX=0,aimY=0,paused=0,playing=false,returnFocus=false;
  const linked=stars.findIndex(item=>item.id===location.hash.slice(1));
  let index=linked<0?5:linked;
  const reading=chart.querySelector('.reading');
  const tour=window.RainTour({
    order:stars.map((_,i)=>i),
    target:i=>nodes[i],anchor:'.vessel',
    open(i){
      reading.setAttribute('aria-live','off');
      activate(i,false);
      return spatial?960:800;
    },
    close(){
      chart.setAttribute('data-tour-rest','');
      return 760;
    }
  });
  function visit(i){
    tour.manual(i);
    reading.setAttribute('aria-live','polite');
    activate(i);
  }
  const link=item=>'../../perfume/'+item.id+'.html';
  const nodes=stars.map((item,i)=>{
    const node=document.createElement(spatial?'button':'a');
    node.className='planet'+(i===5?' central':'');
    if(spatial)node.type='button';else node.href=link(item);
    node.setAttribute('aria-label',(i===5?'典藏 · ':'')+item.cn+(spatial?' · 展示香水':' · 查看香水卡片'));
    if(!spatial){
      const holder=document.createElement('span');holder.className='vessel';
      const image=new Image();
      if(location.protocol!=='file:')image.crossOrigin='anonymous';
      image.src=item.cutout;image.alt='';image.draggable=false;
      holder.append(image);node.append(holder);
      // In the flat layout a short pass over a bottle previews its image.
      // Let the current phrase continue until the visitor settles on it.
      let preview;
      node.addEventListener('pointerenter',event=>{
        if(event.pointerType!=='mouse')return;
        activate(i,false);
        preview=setTimeout(()=>{if(selected===i)activate(i)},360);
      });
      node.addEventListener('pointerleave',()=>clearTimeout(preview));
    }
    const label=document.createElement('span');label.className='inscription';
    const cn=document.createElement('b'),en=document.createElement('i');
    cn.textContent=item.cn;en.textContent=item.en;en.lang='en';
    label.append(cn,en);node.append(label);$('system').append(node);
    node.addEventListener('focus',()=>{if(node.matches(':focus-visible'))visit(i)});
    node.addEventListener('click',()=>{
      visit(i);
      try{sessionStorage.setItem(key,item.id)}catch{}
    });
    node.addEventListener('keydown',event=>{
      const shift={ArrowRight:1,ArrowLeft:-1,ArrowUp:-1,ArrowDown:1}[event.key];
      if(!shift)return;
      event.preventDefault();nodes[(i+shift+nodes.length)%nodes.length].focus();
    });
    return node;
  });
  function activate(i,user=true){
    chart.removeAttribute('data-tour-rest');
    // The collector is already on view when the room first opens.
    if(user&&!playing&&sounding!==i){
      sounding=i;
      music?.focus(i);
    }
    if(i===selected)return;
    selected=i;
    nodes.forEach((node,n)=>{
      node.classList.toggle('is-current',n===i);
      if(spatial)node.setAttribute('aria-pressed',String(n===i));
    });
    const item=stars[i];
    verse.textContent=item.verse;
    read.href=$('specimen').href=link(item);
    $('specimen').setAttribute('aria-label','查看'+item.cn+'香水卡片');
    $('perfume').textContent=item.cn;$('original').textContent=item.en;
    read.setAttribute('aria-label','查看'+item.cn+'香水卡片');
    if(!motion.matches)verse.animate([{transform:'translateY(4px)'},{transform:'none'}],{duration:240,easing:'ease-out'});
    if(!playing)paint();
  }
  function paint(){
    if(playing){
      if(clip&&now<intro.uncover)return;
      if(now>=intro.uncover){
        if(!primed||(!diagram.software&&now-lastSky>=1/30)){
          diagram.render(now,5);primed=true;lastSky=now;
        }
      }
      intro.draw(now,diagram.sunAnchor());
      if(clip)engraving.style.visibility='visible';
    }else{
      dx+=(aimX-dx)*.052;dy+=(aimY-dy)*.052;
      const resting=chart.hasAttribute('data-tour-rest');
      diagram.render(now,resting&&!spatial?-1:selected,dx,dy,motion.matches,resting);
      diagram.place(nodes,now);
    }
  }
  function tick(t){
    if(document.hidden)return;
    if(motion.matches){syncMotion();return}
    if(playing&&clip){
      now=intro.tempo.time(clip.currentTime);
      intro.tempo.follow(clip,now);
      if(clip.ended||now>=intro.duration){arrive(5,true);return}
      if(now>=intro.uncover){
        if(last===null||now-last>=(diagram.software?.031:.014)){last=now;paint()}
      }
    }else if(playing){
      // A callback queued during compilation may carry an old timestamp.
      // The first exposure is already visible. Only advance by presented
      // frame intervals and never skip a shot to catch up after a stall.
      if(last!==null){
        now+=Math.min(66.67,Math.max(0,t-last))*.001;
        if(now>=intro.duration){arrive(5,true);return}
        paint();
      }
      last=t;
    }else if(last===null||t-last>=31){
      now=(t-start)*.001;
      last=t;paint();
    }
    if(motion.matches)syncMotion();
    else frame=requestAnimationFrame(tick);
  }
  function dropClip(){
    clearTimeout(loadTimer);
    if(!clip)return;
    const video=clip;clip=null;
    video.onended=video.onerror=video.onplaying=null;
    video.pause();video.removeAttribute('src');video.load();video.remove();
    engraving.style.visibility='visible';
  }
  function liveFilm(){
    dropClip();
    intro=createSiderealFilm(engraving,!!diagram.software);
    intro.resize();last=null;paint();
  }
  function startClip(){
    const v=document.createElement('video');
    if(!v.canPlayType('video/mp4; codecs="avc1.640028"')){liveFilm();return}
    const ratio=film.clientWidth/Math.max(1,film.clientHeight);
    const size=ratio<.75?'portrait':ratio<1.29?'square':'wide';
    clip=v;v.muted=true;v.playsInline=true;v.preload='auto';
    v.disablePictureInPicture=true;v.setAttribute('aria-hidden','true');
    v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none';
    film.insertBefore(v,engraving);
    engraving.style.visibility='hidden';
    const failed=()=>{if(playing&&clip===v)liveFilm()};
    v.onerror=failed;
    v.onended=()=>{if(playing&&clip===v)arrive(5,true)};
    v.onplaying=()=>{clearTimeout(loadTimer);intro.tempo.reset()};
    intro=createSiderealFilm(engraving,!!diagram.software,v);
    intro.resize();
    v.src='./assets/sidereal-'+size+'.mp4?v=32';
    // Compile the waiting sky while the film loads. Doing this during
    // the moon's passage would leave the decoder at its previous speed.
    diagram.render(intro.uncover,5);
    primed=true;lastSky=intro.uncover;
    loadTimer=setTimeout(()=>{if(!document.hidden&&v.readyState<2)failed()},6000);
    if(!document.hidden)v.play().catch(()=>{if(!document.hidden)failed()});
  }
  function begin(){
    if(motion.matches||playing)return;
    tour.intro();
    chart.removeAttribute('data-tour-rest');
    cancelAnimationFrame(frame);
    playing=true;now=0;start=last=null;dx=dy=aimX=aimY=0;
    film.hidden=false;chart.hidden=true;
    window.scrollTo(0,0);
    primed=false;lastSky=-1;
    startClip();
    music?.intro(()=>clip?intro.tempo.time(clip.currentTime):now);
    frame=requestAnimationFrame(tick);
    if(returnFocus)skip.focus({preventScroll:true});
  }
  function arrive(i=5,animate=false,manual=false){
    cancelAnimationFrame(frame);playing=false;dropClip();
    chart.removeAttribute('data-tour-rest');
    film.hidden=true;chart.hidden=false;
    try{sessionStorage.setItem(key,stars[i].id)}catch{}
    now=intro?.duration??10;
    if(intro){intro=null;engraving.width=engraving.height=1}
    start=performance.now()-now*1000;last=null;
    if(i===selected)paint();else activate(i,false);
    sounding=-1;
    music?.room();
    if(manual)tour.manual(i);
    else tour.room(i,animate?1244:0);
    if(!motion.matches){
      if(animate){
        // Flat controls contain the bottles themselves. Keep their artwork
        // solid even when a visitor selects a scent before the intro settles.
        if(spatial)chart.animate([{opacity:0},{opacity:1}],{duration:540});
        const entrance=spatial?[{opacity:0,filter:'blur(5px)'},{opacity:1,filter:'blur(0)'}]:[{scale:.9},{scale:1}];
        nodes.forEach((node,n)=>{
          const target=spatial?node:node.querySelector('.vessel');
          target.animate(entrance,{duration:780,delay:n===5?0:120+n*86,fill:'backwards'});
        });
      }
      frame=requestAnimationFrame(tick);
    }
    if(returnFocus){returnFocus=false;play.focus({preventScroll:true})}
  }
  function remember(){
    tour.manual(selected);
    chart.removeAttribute('data-tour-rest');
    try{sessionStorage.setItem(key,stars[selected].id)}catch{}
  }
  read.addEventListener('click',remember);
  $('specimen').addEventListener('click',remember);
  let seen='';
  try{seen=sessionStorage.getItem(key)||''}catch{}
  if(seen&&!location.hash&&stars.some(p=>p.id===seen))index=stars.findIndex(p=>p.id===seen);
  play.hidden=motion.matches;
  const entry=new URLSearchParams(location.search).get('intro');
  const replay=entry==='1'&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward';
  diagram.resize();
  if(!motion.matches&&!location.hash&&entry!=='0'&&(replay||!seen))begin();
  else arrive(index,false,linked>=0);
  play.addEventListener('click',()=>{returnFocus=true;begin()});
  skip.addEventListener('click',()=>arrive());
  window.addEventListener('keydown',event=>{
    if(event.defaultPrevented||(event.key!=='Escape'&&event.target.closest?.('#rainGallerySound')))return;
    if(playing&&['Escape','Enter',' '].includes(event.key)){event.preventDefault();arrive()}
  });
  chart.addEventListener('pointermove',e=>{
    aimX=e.clientX/innerWidth-.5;aimY=e.clientY/innerHeight-.5;
  },{passive:true});
  chart.addEventListener('pointerleave',()=>{aimX=aimY=0});
  let layout;
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(layout);
    layout=requestAnimationFrame(()=>{diagram.resize();primed=false;intro?.resize();paint()});
  });
  function syncMotion(){
    if(play.hidden===motion.matches)return;
    play.hidden=motion.matches;
    if(playing){arrive();return}
    cancelAnimationFrame(frame);
    chart.removeAttribute('data-tour-rest');
    last=null;paint();
    if(!motion.matches)frame=requestAnimationFrame(tick);
  }
  motion.addEventListener('change',syncMotion);
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame);
    if(document.hidden){
      paused=performance.now();clip?.pause();return;
    }
    if(clip){
      const current=clip;
      current.play().catch(()=>{if(clip===current&&playing&&!document.hidden)liveFilm()});
    }
    last=null;
    if(start!=null&&paused)start+=performance.now()-paused;
    paused=0;
    if(motion.matches!==play.hidden)syncMotion();
    else if(!motion.matches)frame=requestAnimationFrame(tick);
  });
})();
