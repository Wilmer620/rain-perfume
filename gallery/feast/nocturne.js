(()=>{
  'use strict';
  const $=id=>document.getElementById(id),root=document.documentElement;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const studio=nocturneStudio(),sound=nightScore();
  const catalog=[
    ['face','皮囊','Face','雨过，湖面卸下了整座城。',1122,1402,262,161,869,1182],
    ['gone','隐身衣','Gone','山隐入雨中，只余一线松声。',1122,1402,280,195,841,1138],
    ['wait','等待','Wait','雨落空庭，花期迟了一夜。',1121,1403,278,227,841,1174],
    ['bliss','欢愉','Bliss','太阳雨里，满树碎金。',1123,1401,231,145,891,1260],
    ['stay','侍者','Stay','雨深处，尚有一枝荷叶低垂。',1123,1402,305,265,817,1122],
    ['decree','号令','Decree','雷声越岭，群峰随之一振。',1122,1403,271,195,849,1194],
    ['tonight','今夜唯我','Tonight, Only I Remain','夜雨散尽，月色独占长席。',1123,1401,297,194,823,1190]
  ].map(([key,cn,en,poem,w,h,l,t,r,b])=>({key,cn,en,poem,w,h,l,t,r,b}));
  const scene=$('scene'),air=$('air'),shell=document.querySelector('.rain-shell'),title=document.querySelector('.intro-title');
  const bar=document.querySelector('.time span');
  const params=new URLSearchParams(location.search);
  const first=catalog.findIndex(a=>a.key===location.hash.slice(1));
  let film=true,selected=6,close=false,loaded=false,pausedAt=null,frame=0,start=0,phase=0,settled=0,elapsed=0,lastDraw=0;
  const duration=14;
  const seats=catalog.map((item,i)=>{
    const b=document.createElement('button'),glass=document.createElement('img');
    b.type='button';b.className='seat'+(i===6?' star':'');b.dataset.id=item.key;
    b.setAttribute('aria-label',item.cn+' · '+item.en);
    const k=100/(item.b-item.t);
    glass.className='bottle';glass.src='../../fragrance-finder/assets/bottle-'+item.key+'.webp';
    glass.draggable=false;glass.alt='';
    Object.assign(glass.style,{height:k*item.h+'%',width:k*item.w/.605+'%',top:-k*item.t+'%',left:50-k*(item.r+item.l)/1.21+'%'});
    b.append(glass);
    if(i<6){
      const mask=document.createElement('canvas');
      mask.width=408;mask.height=318;mask.className='seal';
      const name=document.createElement('span');name.className='seat-name';
      const num=document.createElement('small');num.textContent='0'+(i+1);
      name.append(num,item.cn);b.append(mask,name);
      b.style.setProperty('--side',[0,2,3].includes(i)?'-11.7vw':'11.7vw');
    }
    b.addEventListener('click',()=>{if(close&&selected===i){$('read').click();return}choose(i,true,true)});
    $('seats').append(b);return b;
  });
  function measure(){
    const w=innerWidth,h=innerHeight;
    const dpi=Math.min(devicePixelRatio,2,1920/w,1380/h);
    for(const el of [scene,air]){
      el.width=Math.round(w*dpi);el.height=Math.round(h*dpi);
      el.getContext('2d').setTransform(el.width/w,0,0,el.height/h,0,0);
    }
    // The edge of the table and the seven seats follow the overhead engraving.
    seats.forEach((b,i)=>{
      const row=[2,2,1,0,1,0][i];
      const x=i===6?.5:([0,2,3].includes(i)?.343:.657);
      const y=i===6?.509:.42+.238*row;
      const size=Math.min(h*(i===6?.277:.163),w*(i===6?.219:.115));
      b.style.setProperty('--x',x*100+'%');b.style.setProperty('--y',100*y+'%');
      b.style.setProperty('--h',size+'px');
      b.style.setProperty('--away',i===6?'50%':x<.5?'16%':'84%');
    });
  }
  function marks(){
    seats.slice(0,6).forEach((b,i)=>{
      const c=b.querySelector('canvas').getContext('2d');
      c.clearRect(0,0,408,318);studio.cut(c,i,204,159,394,1,0,false);
      // Remove only the uninked black paper so the brocade can show through.
      try{
        const layer=c.getImageData(0,0,408,318),pixels=layer.data;
        for(let j=0;j<pixels.length;j+=4){
          const light=Math.max(pixels[j],pixels[j+1],pixels[j+2]);
          pixels[j+3]*=Math.min(1,Math.max(0,(light-5)/40));
        }
        c.putImageData(layer,0,0);
      }catch{b.classList.add('local-plate')}
    });
  }
  function choose(i,focus,user=false){
    selected=(i+7)%7;close=focus;
    const item=catalog[selected];
    root.dataset.view=close?'focus':'table';
    root.style.setProperty('--ox',selected===6?'50%':[0,2,3].includes(selected)?'44%':'56%');
    root.style.setProperty('--oy',seats[selected].style.getPropertyValue('--y'));
    root.dataset.side=[1,4,5].includes(selected)?'right':'left';
    if(user&&location.hash)history.replaceState(null,'',location.pathname+location.search+(focus?'#'+item.key:''));
    seats.forEach((b,n)=>{
      b.classList.toggle('chosen',n===selected&&focus);b.setAttribute('aria-pressed',String(n===selected));
      b.setAttribute('aria-label',catalog[n].cn+' · '+(n===selected&&focus?'查看香水':'走近这一席'));
    });
    $('home').hidden=$('turn').hidden=!focus;
    $('edition').textContent=selected===6?'臻品雨酿  ·  典藏':'灵感盛宴  ·  0'+(selected+1);
    $('name').textContent=item.cn;$('en').textContent=item.en;$('verse').textContent=item.poem;
    $('read').href='../../perfume/'+item.key+'.html';
    $('read').setAttribute('aria-label','查看'+item.cn+'香水');
    $('position').textContent='0'+(selected+1)+'  /  07';
    phase=performance.now();
    if(user){
      sound.tick(selected);
      if(!quiet.matches)$('legend').animate([{opacity:.1},{opacity:1}],{duration:670});
    }
    if(!film)wake();
  }
  function update(now){
    if(document.hidden)return;
    if(film){
      if(!loaded)return;
      elapsed=(now-start)/1000;
      if(elapsed>=duration){arrive();return}
      studio.film(scene.getContext('2d'),innerWidth,innerHeight,elapsed);
      title.style.opacity=Math.min(1,elapsed*2,Math.max(0,(2.48-elapsed)*1.8));
      bar.style.transform='scaleX('+elapsed/duration+')';
    }else{
      if(now-lastDraw>35||quiet.matches){
        lastDraw=now;
        const c=air.getContext('2d');c.clearRect(0,0,innerWidth,innerHeight);
        if(loaded&&!quiet.matches)studio.air(c,innerWidth,innerHeight,(now-settled)/1000);
        if(close){
          const p=$('portrait').getContext('2d'),time=quiet.matches?4:Math.max(0,(now-phase)/1000);
          p.clearRect(0,0,680,500);
          if(loaded)studio.cut(p,selected,340,250,632,Math.min(1,time/1.56),time,true);
        }
      }
    }
    if(film||!quiet.matches)frame=requestAnimationFrame(update);
  }
  function wake(){cancelAnimationFrame(frame);lastDraw=0;frame=requestAnimationFrame(update)}
  function arrive(i=6,focus=false,user=false){
    const active=film&&document.activeElement===$('skip');
    film=false;elapsed=duration;sound.stop();settled=performance.now();
    $('intro').hidden=true;$('room').hidden=false;shell.inert=false;
    choose(i,focus);$('replay').hidden=!loaded||quiet.matches;
    if(!quiet.matches){
      $('room').animate([{opacity:.15},{opacity:1}],{duration:user?280:690});
      seats.forEach((b,j)=>b.animate([{opacity:0},{opacity:1}],{duration:590,delay:j===6?0:120+j*61,fill:'backwards'}));
    }
    if(active)seats[i].focus({preventScroll:true});
  }
  function begin(replay=false){
    if(replay&&location.hash)history.replaceState(null,'',location.pathname+location.search);
    if(quiet.matches||!loaded){arrive();return}
    film=true;elapsed=0;root.dataset.view='film';$('intro').hidden=false;$('room').hidden=true;shell.inert=true;
    if(replay)$('skip').focus({preventScroll:true});
    start=performance.now();if(loaded)sound.schedule(0);wake();
  }
  $('skip').onclick=()=>arrive(6,false,true);
  $('replay').onclick=()=>begin(true);
  $('home').onclick=()=>{const prev=selected;choose(6,false,true);seats[prev].focus({preventScroll:true})};
  const shift=delta=>choose((selected+delta+7)%7,true,true);
  $('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
  $('read').addEventListener('click',()=>{
    try{history.replaceState({seat:selected},'',location.pathname+'#'+catalog[selected].key)}catch{}
  });
  $('sound').onclick=()=>{
    try{
      const on=sound.toggle(elapsed);$('sound').setAttribute('aria-pressed',String(on));
      $('sound').querySelector('span').textContent=on?'关闭声音':'开启声音';
    }catch{$('sound').hidden=true}
  };
  addEventListener('resize',()=>{measure();wake()});
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(film){
      if(e.key==='Escape'||(['Enter',' '].includes(e.key)&&document.activeElement!==$('sound'))){e.preventDefault();arrive(6,false,true)}
    }else if(e.key==='Escape'&&close)$('home').click();
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);seats[selected].focus({preventScroll:true})}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pausedAt=performance.now();sound.pause();cancelAnimationFrame(frame)}
    else{
      if(pausedAt!==null){const lag=performance.now()-pausedAt;start+=lag;phase+=lag;settled+=lag;pausedAt=null}
      sound.resume();wake();
    }
  });
  addEventListener('pageshow',e=>{if(e.persisted)wake()});
  quiet.addEventListener('change',()=>{if(quiet.matches&&film)arrive();$('replay').hidden=!loaded||quiet.matches;wake()});
  measure();shell.inert=true;
  if(quiet.matches||first>=0||params.get('intro')==='0')arrive(first>=0?first:6,first>=0);
  const deadline=setTimeout(()=>{if(film&&!loaded)arrive()},8200);
  studio.ready.then(()=>{
    clearTimeout(deadline);loaded=true;marks();
    if(film){begin();if(document.hidden)pausedAt=start}else{$('replay').hidden=quiet.matches;wake()}
  }).catch(()=>{clearTimeout(deadline);if(film)arrive();$('replay').hidden=true});
})();

