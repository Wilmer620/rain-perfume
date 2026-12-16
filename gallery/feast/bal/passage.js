(()=>{
  'use strict';
  const $=id=>document.getElementById(id),root=document.documentElement;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const studio=midnightBall(),music=window.RainGalleryMusic;
  const catalog=[
    ['face','皮囊','Face','雨过，湖面卸下了整座城。',1122,1402,262,161,869,1182],
    ['gone','隐身衣','Gone','山隐入雨中，只余一线松声。',1122,1402,280,195,841,1138],
    ['wait','等待','Wait','雨落空庭，花期迟了一夜。',1121,1403,278,227,841,1174],
    ['bliss','欢愉','Bliss','太阳雨里，满树碎金。',1123,1401,231,145,891,1260],
    ['stay','侍者','Stay','雨深处，尚有一枝荷叶低垂。',1123,1402,305,265,817,1122],
    ['decree','号令','Decree','雷声越岭，群峰随之一振。',1122,1403,271,195,849,1194],
    ['tonight','今夜唯我','Tonight, Only I Remain','夜雨散尽，月色独占长席。',1123,1401,297,194,823,1190]
  ].map(([key,cn,en,poem,w,h,l,t,r,b])=>({key,cn,en,poem,w,h,l,t,r,b}));
  const canvas=$('night'),g=canvas.getContext('2d'),shell=document.querySelector('.rain-shell');
  const params=new URLSearchParams(location.search),first=catalog.findIndex(i=>i.key===location.hash.slice(1));
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
  const duration=24;
  const movie=$('take');
  const filmSource='bal/waltz-51.mp4';
  let landing=false,native=false,probeTime=0,epoch=0;
  const suitable=()=>innerWidth/innerHeight>=1.54&&innerWidth/innerHeight<=2.09&&params.get('canvas')!=='1'&&movie.canPlayType('video/mp4; codecs="avc1.640028"');
  function vectorPlayback(){
    if(!native||!film)return;
    native=false;movie.pause();movie.hidden=true;
    start=performance.now()-elapsed*1000;wake()
  }
  function playTake(){
    const id=++epoch;
    native=!!suitable()&&!movie.error;
    if(!native)return;
    if(!movie.getAttribute('src'))movie.src=filmSource;
    movie.currentTime=0;movie.muted=true;movie.classList.remove('landing');
    probeTime=performance.now();
    movie.play().catch(()=>{if(id===epoch)vectorPlayback()})
  }
  movie.addEventListener('error',vectorPlayback);
  let loaded=false,film=true,selected=-1,prior=-1,hover=-1,frame=0,start=0,last=0,elapsed=0,paused=null;
  let entry=0,change=0,instant=false,travel=0,fromFocus=0;
  let displayed=-1,material=0,fromMaterial=0,fromSeat=-1;
  let camera=0,fromCamera=0,swap=null,recast=null;
  const flame=[1,1],lit=[1,1],proximity=[0,0];
  let cursor=null,wind=0,approached=0;
  const responses=catalog.map(()=>0),wakes=[];
  // Let the whole mask-to-glass transition finish before starting the visit.
  const revealTime=1.39, pourTime=3.2, recoverTime=1.45, pullBack=1.2;
  const tour=window.RainTour({
    order:catalog.map((_,i)=>i),
    target:i=>buttons[i],
    preview(i){
      // Draw the ribbon to this seat before the camera follows the mask.
      attend(i);
      return ()=>{if(hover===i)attend(-1)};
    },
    open(i){
      choose(i,false,1,true);
      return (revealTime+pourTime)*1000;
    },
    close(){
      choose(-1,false,1,true);
      return (recoverTime+pullBack)*1000;
    }
  });
  function clearTableMotion(){responses.fill(0);wakes.length=0}
  const wicks=[$('leftWick'),$('rightWick')];
  function light(i,on){
    const btn=wicks[i];lit[i]=Number(on);
    btn.setAttribute('aria-pressed',String(on));
    btn.title=(on?'熄灭':'点亮')+(i?'右':'左')+'烛';
    if(quiet.matches)flame[i]=lit[i];
  }
  // A new seat starts with two lit candles. Only a visitor relighting the
  // last wick can reverse the transformation in the close-up.
  function describeLights(){
    let note='';
    if(recast?.to===0){
      if(recast.done)note='轻触面具，重现香水';
    }else if(!lit[0]||!lit[1]){
      note='点亮'+(lit[0]?'右烛':lit[1]?'左烛':'双烛')+'，唤回面具';
    }
    $('wickNote').textContent=note;
  }
  const swapDuration=680;
  function showForm(mask){
    const now=performance.now();
    // Quick taps during a switch belong to the incoming perfume.
    const startAt=swap?Math.max(now,change+swapDuration):now;
    recast={from:swap?1:material,to:mask?0:1,at:startAt+(mask?105:0),done:false};
    $('focus').dataset.form=mask?'mask':'bottle';
    const hit=$('productHit'),name=catalog[selected].cn;
    hit.disabled=true;
    hit.setAttribute('aria-label',mask?'轻触'+name+'面具，重现香水':'查看'+name+'香水');
    describeLights();wake();
  }
  wicks.forEach((btn,i)=>{btn.onclick=()=>{
    if(film||selected<0)return;
    tour.manual(selected);
    light(i,!lit[i]);
    if(lit[0]&&lit[1]&&recast?.to!==0)showForm(true);
    else {describeLights();wake()}
  }});
  const buttons=catalog.map((item,i)=>{
    const el=document.createElement('button');el.className='mask';el.dataset.id=item.key;
    el.type='button';el.setAttribute('aria-label',item.cn+' · '+item.en);$('masks').append(el);
    item.img=new Image();item.img.src='../../fragrance-finder/assets/bottle-'+item.key+'.webp';
    el.addEventListener('click',()=>choose(i));
    for(const name of ['pointerenter','focus'])el.addEventListener(name,()=>attend(i));
    for(const name of ['pointerleave','blur'])el.addEventListener(name,()=>{if(hover===i)attend(-1)});
    return el;
  });
  function attend(i){
    if(selected!==-1)i=-1;
    hover=i;approached=performance.now();
    $('hint').textContent=i<0?'轻触一副面具，揭开它的香气':catalog[i].cn+'　·　'+catalog[i].en;
    $('hint').dataset.caption=String(i>=0);
    if(quiet.matches)wake();
  }
  function size(){
    const dpi=Math.min(devicePixelRatio,2,2250/innerWidth,1500/innerHeight);
    canvas.width=Math.round(innerWidth*dpi);canvas.height=Math.round(innerHeight*dpi);
    g.setTransform(canvas.width/innerWidth,0,0,canvas.height/innerHeight,0,0);
  }
  function animate(el,delay,duration=630){
    for(const a of el.getAnimations())a.cancel();
    if(!quiet.matches&&!instant)el.animate([{opacity:0},{opacity:1}],{delay,duration,fill:'backwards'})
  }
  function choose(i,immediate=false,direction=1,automatic=false){
    prior=selected;selected=i;change=performance.now();instant=immediate;
    fromCamera=camera;fromFocus=travel;fromSeat=displayed;fromMaterial=material;
    const focus=i!==-1;
    $('nameplate').setAttribute('aria-live',automatic?'off':'polite');
    if(!automatic&&focus)tour.manual(i);
    if(!focus)clearTableMotion();
    // Keep a single outgoing image. A fast second press retargets the same
    // gesture without queuing any of the intervening mask animations.
    const direct=focus&&prior!==-1&&!immediate;
    if(direct){
      const previous=swap&&swap.phase<.45?swap:{id:fromSeat<0?prior:fromSeat,material:fromMaterial};
      swap={id:previous.id,material:previous.material,phase:0,direction};
    }else swap=null;
    recast=null;
    $('focus').dataset.form='bottle';
    $('productHit').disabled=true;
    wind=direct&&!quiet.matches?direction*1.45:0;
    if(focus){
      for(let n=0;n<2;n++){
        light(n,!direct);
        if(!direct)flame[n]=1;
      }
      describeLights();
    }
    root.dataset.view=focus?'focus':'table';attend(-1);
    $('hint').hidden=$('masks').hidden=focus;
    $('focus').hidden=!focus;
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    if(focus){
      const item=catalog[i];
      $('edition').textContent=i===6?'Collector’s Edition':'Nº  0'+(i+1)+'   /   07';
      $('name').textContent=item.cn;$('en').textContent=item.en;
      $('verse').textContent=item.poem.replace('，','，\n');
      $('read').href='../../perfume/'+item.key+'.html';
      $('productHit').setAttribute('aria-label','查看'+item.cn+'香水');
      $('position').textContent='0'+(i+1)+'　/　07';
      for(const el of [$('nameplate'),$('detail')])animate(el,direct?0:920,direct?205:630);
      if(prior===-1)animate($('turn'),770);
      if(!automatic)music?.focus(i);
    }else{
      if(!automatic)music?.room();
      animate($('hint'),550);
    }
    if(!automatic&&!immediate&&location.hash)history.replaceState(null,'',location.pathname+location.search+(focus?'#'+catalog[i].key:''));
    wake();
  }
  function enter(i=-1,skip=false){
    landing=native&&!skip;film=false;native=false;++epoch;movie.pause();movie.hidden=true;elapsed=duration;entry=performance.now()-(skip?2000:0);
    $('room').hidden=false;$('intro').hidden=true;shell.inert=false;$('chapter').style.opacity=0;
    selected=displayed=-1;material=camera=travel=0;
    choose(i,i>=0||skip);
    $('replay').hidden=quiet.matches;
    // Draw the matching view in this task before the video leaves the screen.
    if(loaded){cancelAnimationFrame(frame);last=0;paint(performance.now())}
    if(i<0&&loaded)tour.room();
  }
  function begin(){
    tour.intro();
    if(quiet.matches){enter(-1,true);return}
    if(location.hash)history.replaceState(null,'',location.pathname+location.search);
    start=performance.now();elapsed=0;film=true;hover=selected=prior=displayed=-1;travel=material=camera=0;
    swap=recast=null;clearTableMotion();
    root.dataset.view='film';$('room').hidden=true;$('intro').hidden=false;shell.inert=true;
    playTake();
    music?.intro(()=>native?movie.currentTime:Math.max(0,((paused??performance.now())-start)/1000));
    wake()
  }
  function wake(){cancelAnimationFrame(frame);last=0;frame=requestAnimationFrame(paint)}
  function paint(now){
    if(!loaded||document.hidden)return;
    if(film){
      if(native&&movie.currentTime>elapsed+.001)probeTime=now;
      if(native&&now-probeTime>720){vectorPlayback();return}
      elapsed=native?movie.currentTime:Math.max(0,(now-start)/1000);
      if(elapsed>=duration||(native&&movie.ended)){enter();return}
      const opacity=ease(elapsed/.43)*(1-ease((elapsed-1.29)/.63));
      if(opacity!==Number($('chapter').style.opacity))$('chapter').style.opacity=opacity;
      if(native&&movie.readyState>=2&&elapsed>.001){
        if(movie.hidden)movie.hidden=false;
        if(elapsed>duration-.98&&!movie.classList.contains('landing'))movie.classList.add('landing');
      }
      else studio.draw(g,innerWidth,innerHeight,{film:true,time:elapsed});
    }else if(!last||quiet.matches||now-last>=31){
      // Only entering or leaving the table plays the long unfurling.
      const q=(quiet.matches||instant)?12:Math.max(0,(now-change)/1000);
      const old=fromSeat!==-1&&fromSeat!==selected;
      const recover=old?fromMaterial*recoverTime:0;
      const move=old?.90*fromFocus:0;
      if(swap){
        swap.phase=clamp(q*1000/swapDuration);
        displayed=selected;material=1;
        travel=fromFocus+(1-fromFocus)*ease(q/.49);
        camera=fromCamera+(1-fromCamera)*ease(q/.52);
        if(swap.phase===1){swap=null;fromSeat=selected;fromMaterial=fromFocus=fromCamera=1}
      }else if(old&&q<recover+move){
        displayed=fromSeat;
        material=fromMaterial*(1-ease(recover?q/recover:1));
        travel=fromFocus*(1-ease(move?(q-recover)/move:0));
      }else if(selected!==-1){
        displayed=selected;
        const offset=q-recover-move;
        const start=old?0:fromFocus;
        travel=start+(1-start)*ease(offset/1.26);
        const remaining=old?0:fromMaterial;
        material=clamp(remaining+Math.max(0,offset-revealTime*(1-start))/pourTime);
      }else{displayed=-1;travel=material=0}
      if(recast&&!swap){
        const progress=quiet.matches?1:clamp((now-recast.at)/1550);
        material=recast.from+(recast.to-recast.from)*progress;
        if(progress===1&&!recast.done){
          recast.done=true;
          describeLights();
        }
      }
      // Keep the camera and sconces in place while only the specimen changes.
      const zoom=selected===-1?1-ease((q-recover)/pullBack):ease(q/1.32);
      if(!swap)camera=selected===-1?fromCamera*zoom:Math.max(camera,fromCamera+(1-fromCamera)*zoom);
      const since=Math.max(0,(now-entry)/1000);
      const delta=last?Math.min(100,now-last):32;
      const unit=Math.min(innerHeight,innerWidth/1.54);
      for(let n=0;n<2;n++){
        const reach=cursor?Math.max(0,1-Math.hypot(cursor.x-innerWidth*.5-(n?.283:-.283)*unit,cursor.y-innerHeight*.485+(n?.013:.064)*unit)/(.25*unit)):0;
        proximity[n]=quiet.matches?0:reach;
        const rate=1-Math.exp(-delta/(lit[n]?168:101));
        flame[n]=Math.abs(lit[n]-flame[n])<.008?lit[n]:flame[n]+(lit[n]-flame[n])*rate;
      }
      wind*=Math.exp(-delta/195);
      const hoverAge=Math.max(0,(now-approached)/1000);
      for(let i=0;i<responses.length;i++){
        responses[i]=i===hover?ease(hoverAge/.55):responses[i]*Math.exp(-delta/158);
      }
      // Match the cover crop exactly on wide monitors. The same dolly
      // finishes its pullback into the available height of the live scene.
      const extra=landing&&!quiet.matches?Math.max(0,innerWidth*9/16-innerHeight)*(1-ease(since/.98)):0;
      g.save();g.translate(0,-extra*.5);
      const targets=studio.draw(g,innerWidth,innerHeight+extra,{film:false,time:duration+(quiet.matches?1:since),focus:camera,seat:travel,chosen:displayed,bottle:material,items:catalog,swap,recast,hover,hoverAge,responses,wakes,quiet:quiet.matches,flame,wind,proximity});
      g.restore();
      if(selected===-1){
        $('masks').inert=displayed>=0&&!quiet.matches;
        for(let i=0;i<buttons.length;i++){
          const {x,y,width,height}=targets[i],el=buttons[i];
          el.style.left=x+'px';el.style.top=(y-extra*.5)+'px';el.style.width=width+'px';el.style.height=Math.max(42,height)+'px';
        }
      }else{
        const hit=$('productHit'),box=recast?.to===0?targets.focusMask:targets.bottle;
        hit.disabled=!box||!!swap||(recast?!recast.done:material<.72);
        if(box){
          hit.style.left=box.x+'px';hit.style.top=(box.y-extra*.5)+'px';
          hit.style.width=box.width+'px';hit.style.height=box.height+'px';
        }
      }
      last=now;
    }
    if(film||!quiet.matches)frame=requestAnimationFrame(paint);
  }
  function shift(dir){choose(((selected<0?6:selected)+dir+7)%7,false,dir)}
  $('home').onclick=()=>{
    const old=selected,keyboard=$('home').matches(':focus-visible');
    choose(-1);
    tour.room(old,1000*(fromMaterial*recoverTime+pullBack));
    if(keyboard&&old!==-1)buttons[old].focus({preventScroll:true})
  };
  $('skip').onclick=()=>enter(-1,true);$('replay').onclick=begin;
  $('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
  $('read').onclick=()=>{tour.manual(selected);history.replaceState(null,'',location.pathname+'#'+catalog[selected].key)};
  $('productHit').onclick=()=>{if(recast?.to===0)showForm(false);else $('read').click()};
  addEventListener('pointermove',e=>{
    if(cursor&&selected!==-1&&!quiet.matches){
      const speed=(e.clientX-cursor.x)/Math.max(12,e.timeStamp-cursor.at);
      wind=Math.max(-1.7,Math.min(1.7,wind*.56+speed*.86));
    }
    if(!film&&loaded&&!quiet.matches&&selected<0&&hover<0&&camera===0){
      const x=e.clientX,y=e.clientY,scale=Math.min(innerHeight,innerWidth/1.54);
      const t=duration+(performance.now()-entry)/1000,prev=wakes.at(-1);
      const onWood=Math.hypot((x-innerWidth*.5)/scale,(y-innerHeight*.622)/(scale*.47))<.525;
      if(onWood&&(!prev||(t-prev.t>.16&&Math.hypot(x-prev.x,y-prev.y)>scale*.056))){
        if(wakes.length>=4)wakes.shift();
        wakes.push({x,y,t})
      }
    }
    cursor={x:e.clientX,y:e.clientY,at:e.timeStamp};
  });
  document.addEventListener('pointerleave',()=>{cursor=null});
  addEventListener('resize',()=>{clearTableMotion();size();wake()});
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||(!loaded&&e.key!=='Escape'))return;
    if(film){
      if(e.key==='Escape'||(['Enter',' '].includes(e.key)&&document.activeElement!==$('rainGallerySound'))){e.preventDefault();enter(-1,true)}
    }else if(e.key==='Escape'&&selected!==-1)$('home').click();
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();shift(e.key==='ArrowRight'?1:-1)}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){paused=performance.now();if(native)movie.pause();cancelAnimationFrame(frame)}
    else{
      if(paused!==null){
        const gap=performance.now()-paused;start+=gap;change+=gap;entry+=gap;paused=null;
        if(recast)recast.at+=gap;
      }
      if(native){probeTime=performance.now();movie.play().catch(vectorPlayback)}wake()
    }
  });
  addEventListener('pageshow',e=>{if(e.persisted)wake()});
  quiet.addEventListener('change',()=>{if(quiet.matches&&film)enter(-1,true);$('replay').hidden=quiet.matches;wake()});
  size();shell.inert=true;
  if(suitable()&&!quiet.matches&&first===-1&&params.get('intro')!=='0')movie.src=filmSource;
  Promise.all([studio.ready,...catalog.map(o=>o.img.decode())]).then(()=>{
    loaded=true;
    if(quiet.matches||params.get('intro')==='0'||first>=0||!film)enter(first,true);
    else begin();
    if(document.hidden)paused=performance.now();
  }).catch(error=>{console.error(error);$('fail').hidden=false;$('intro').hidden=true;root.dataset.view='error';shell.inert=false});
})();
