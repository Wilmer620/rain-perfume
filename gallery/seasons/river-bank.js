(() => {
  'use strict';
  const by=id=>document.getElementById(id);
  const gallery=by('gallery'),shore=by('shore'),calendar=by('calendar'),bottle=by('bottle');
  const card=by('card'),again=by('again'),skip=by('skip'),entry=by('entry'),reel=by('reel');
  const ink=by('air'),c=ink.getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons=[...calendar.querySelectorAll('button')];
  // Outer dimensions and visible bounds of the actual catalogue cutouts.
  const scents=[
    ['spring','春之生','Spring','春雨初霁，枯枝一点青。','柑橘调','#f9cfac',1024,1536,281,737,116,1402],
    ['summer','夏之长','Summer','骤雨过墙，藤影已满半窗。','绿叶调','#b1dfd2',1024,1536,290,719,132,1341],
    ['migration','新时代迁流','The River of Seasons','同一条河，流过四季的雨。','臻品雨酿','#f4cb8d',1122,1402,365,726,181,1221],
    ['autumn','秋之收','Autumn','秋雨收尽，枝头渐轻。','花香调','#ffcc8e',1024,1536,289,718,150,1341],
    ['winter','冬之藏','Winter','冻雨之下，种子守着微温。','树脂调','#d5e3ef',1024,1536,299,720,125,1318]
  ].map(([id,cn,en,verse,tag,accent,w,h,l,r,t,b])=>({
    id,cn,en,verse,tag,accent,w,h,l,r,t,b,
    product:'../../fragrance-finder/assets/bottle-'+id+'.webp',href:'../../perfume/'+id+'.html'
  }));
  const storage='rain.seasons.river.1',params=new URLSearchParams(location.search);
  let saved='';
  try{saved=sessionStorage.getItem(storage)||''}catch{}
  const lookup=key=>scents.findIndex(item=>item.id===(key==='collection'?'migration':key));
  const previous=lookup(saved);
  const fresh=params.get('intro')==='1'&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward';
  function fromURL(){
    const i=lookup(location.hash.slice(1));
    return i>=0?i:!fresh&&previous!==-1?previous:2;
  }
  const curves='cubic-bezier(.24,.71,.23,1)';
  function animate(target,frames,ms,delay=0){
    if(motion.matches||!target.animate)return null;
    return target.animate(frames,{duration:ms,easing:curves,delay,fill:'backwards'});
  }
  const ratio={wide:1.68,tall:.54,folio:1};
  let W,H,wide,high,mode,center,level,height,density;
  let selected=fromURL(),current=null,art=null,revision=0;
  let entering=false,film=null,started=false,returnFocus=false,timer=0;
  let pulse=0,airFrame=0,previousFrame=-100,epoch=performance.now();
  function size(){
    W=gallery.clientWidth;H=gallery.clientHeight;
    const aspect=W/H;
    const next=aspect<.72?'tall':aspect<1.245?'folio':'wide';
    const changed=next!==mode;mode=next;
    const tall=mode==='tall';
    high=Math.max(H,W/ratio[mode]);wide=high*ratio[mode];
    // Centre-crop both layers together. Keep the stopper below the
    // wordmark on a narrow portrait screen or a nearly square tablet.
    const clearance=H<=530?47:W<=768?53:70;
    const cap=H*.5-(tall?.328645:.30026)*high;
    const desired=tall?0:-Math.min(H*.034,(high-H)*.18);
    const rise=aspect>=2?desired:Math.max(desired,clearance-cap);
    center=W*.5+wide*(tall?0:mode==='folio'?.035:.036);
    level=H*.5+rise+high*(tall?.02:.219);
    height=high*(tall?.348645:.51926);
    gallery.dataset.format=mode;
    gallery.style.setProperty('--board-w',wide+'px');
    gallery.style.setProperty('--board-h',high+'px');
    gallery.style.setProperty('--rise',rise+'px');
    density=Math.min(devicePixelRatio||1,1.48,1660/Math.max(W,H));
    ink.width=Math.round(W*density);ink.height=Math.round(H*density);
    c.setTransform(density,0,0,density,0,0);
    if(changed&&art)choose(selected,false,true);
    if(film&&changed)reframe();
  }
  function image(src,cls){
    const img=new Image();img.className=cls;img.alt='';img.draggable=false;
    img.decoding='async';img.src=src;return img;
  }
  function specimen(s){
    const outer=document.createElement('span');
    outer.className='specimen';outer.dataset.id=s.id;
    const h=s.b-s.t;
    outer.style.setProperty('--extent',100*s.h/h+'%');
    outer.style.setProperty('--trim',-100*(s.h-s.b)/h+'%');
    outer.style.setProperty('--offset',-50*(s.l+s.r)/s.w+'%');
    outer.style.setProperty('--ratio',s.w+'/'+s.h);
    outer.style.setProperty('--cut','url("'+s.product+'")');
    const body=document.createElement('span'),gloss=document.createElement('span');
    body.className='body';gloss.className='shine';
    const glass=image(s.product,'pack');
    const echo=document.createElement('span');echo.className='reflection';
    echo.append(image(s.product,'pack'));body.append(glass,gloss);outer.append(echo,body);
    return {outer,glass};
  }
  function caption(s,i,moving){
    buttons.forEach((button,n)=>button.setAttribute('aria-pressed',String(i===n)));
    by('name').textContent=s.cn;by('translation').textContent=s.en;
    by('category').textContent=s.tag;by('line').textContent=s.verse;
    bottle.href=card.href=s.href;
    bottle.setAttribute('aria-label','查看'+s.cn+'香水卡片');
    card.setAttribute('aria-label','查看'+s.cn+'香水卡片');
    gallery.style.setProperty('--accent',s.accent);
    if(moving){
      const detail=by('caption').querySelector('.detail');
      detail.getAnimations().forEach(a=>a.cancel());
      animate(detail,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],590);
    }
  }
  function remember(){try{sessionStorage.setItem(storage,scents[selected].id)}catch{}}
  function choose(i,move=true,force=false){
    if(i<0||i>=scents.length||(!force&&i===selected))return;
    const last=selected,s=scents[i],stamp=++revision;
    selected=i;
    const moving=move&&!motion.matches&&!entering;
    const next=image('./river/'+mode+'-'+s.id+'.webp','print');
    const {outer,glass}=specimen(s);
    caption(s,i,moving);
    if(move)remember();
    if(move&&location.hash)history.replaceState(null,'','#'+s.id);
    function commit(){
      if(stamp!==revision)return;
      const oldArt=art,oldBottle=current;
      art=next;current=outer;
      const wall=by('prints');
      if(!moving||!oldArt){
        wall.replaceChildren(next);bottle.replaceChildren(outer);
      }else{
        // Keep the previous river until the next pigment is decoded.
        // A drifting, uneven edge travels with the user's direction.
        const right=i>last;
        const contour=n=>{
          const p=k=>(right?n+k:100-n-k)+'%';
          return 'polygon('+p(-148)+' 0%,'+p(0)+' 0%,'+p(7)+' 17%,'+p(1)+' 33%,'+
            p(-6)+' 44%,'+p(4)+' 58%,'+p(12)+' 65%,'+p(4)+' 76%,'+p(1)+' 100%,'+p(-148)+' 100%)';
        };
        wall.append(next);bottle.append(outer);
        const paint=animate(next,[{clipPath:contour(-14),opacity:.12},{clipPath:contour(111),opacity:1}],900);
        const release=animate(oldBottle,[{opacity:1},{opacity:0}],340);
        animate(outer,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],590,131);
        const clean=(a,el)=>a?a.finished.then(()=>el.remove(),()=>el.remove()):el.remove();
        clean(paint,oldArt);clean(release,oldBottle);
        pulse=performance.now();
      }
      if(moving)outer.classList.add('arrived');
    }
    if(!art)commit();
    else Promise.allSettled([next.decode(),glass.decode()]).then(commit);
  }
  // Only the air and the lake move in the gallery. No hidden canvas loop
  // runs under the film, and no frames are queued in a background tab.
  const TAU=Math.PI*2;
  const {cos,sin,pow}=Math;
  let seed=3282;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const flecks=Array.from({length:107},()=>[rand(),rand(),rand(),rand(),rand()]);
  function breathe(ms){
    if(entering||document.hidden||motion.matches)return;
    airFrame=requestAnimationFrame(breathe);
    if(ms-previousFrame<39)return;
    previousFrame=ms;
    const t=(ms-epoch)/1000,storey=mode==='tall',s=scents[selected];
    const wave=Math.min(1,Math.max(0,(ms-pulse)*.00068));
    c.clearRect(0,0,W,H);
    c.strokeStyle=s.accent;c.lineCap='round';
    for(let j=0;j<7;j++){
      const u=(t*.18+j/7)%1;
      const r=height*(.153+u*.37),a=j*TAU/7+.22*sin(t+j);
      c.globalAlpha=.51*sin(u*Math.PI)**2;c.lineWidth=.46+u*.52;
      c.beginPath();c.ellipse(center,level,r,r*.163,0,a,a+1.76+u*.91);c.stroke();
    }
    if(wave<1)for(let j=0;j<3;j++){
      const r=height*(.118+.887*wave)*(1-.14*j);
      c.globalAlpha=.71*sin(wave*Math.PI);c.lineWidth=j?.55:1.12;
      c.beginPath();c.ellipse(center,level,r,r*.176,0,0,TAU);c.stroke();
    }
    // Narrow fragrant trails move behind the glass, travelling in the
    // same direction as the rising seam on the stopper.
    const wind=sin(.86*t),strength=.7+.3*cos(t*.66);
    for(let j=0;j<12;j++){
      c.beginPath();
      for(let n=0;n<=62;n++){
        const u=n/62;
        const spread=height*(.18+u*.47);
        const x=center+cos(6.78*u+t*.33)*spread+(j-6)*(1+3.45*sin(u*4+t*.74))+u*wind*36;
        const y=level-height*(.006+u*.86)+(j-6)*1.72*sin(7*u+t*.6);
        c.lineTo(x,y);
      }
      c.lineWidth=j%5?.49:1.11;c.globalAlpha=strength*(j%5?.131:.23);c.stroke();
    }
    for(let j=0;j<(storey?68:107);j++){
      const [a,b,v,d,k]=flecks[j],large=j%9===0;
      const u=(a+t*(large?.058:.023)*(1+.25*b))%1;
      const y=large?u*level:level*(1-u);
      const x=(k*W+61*sin(t*(.31+d*.37)+d*34)+32*sin(u*9)+W)%W;
      if(!storey&&x<W*.385&&y>H*.25&&y<H*.65)continue;
      c.globalAlpha=sin(u*Math.PI)*(.37+.41*b);
      c.fillStyle=j%4?s.accent:'#fff7df';
      if(large&&selected!==4){
        c.save();c.translate(x,y);c.rotate(t*(.7+d)+a*TAU);
        c.scale(.71+d*.64,.41+.78*Math.abs(sin(2*t+j)));
        c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(-1,-4,7,0);
        c.quadraticCurveTo(0,5,-7,0);c.fill();c.restore();
      }else{
        const r=(.34+1.06*pow(v,3))*(large?2:1);
        c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
      }
    }
    c.globalAlpha=1;
  }
  function wake(){
    cancelAnimationFrame(airFrame);c.clearRect(0,0,W,H);
    if(!entering&&!motion.matches&&!document.hidden)airFrame=requestAnimationFrame(breathe);
  }
  function discard(){
    clearTimeout(timer);
    const old=film;film=null;
    if(old){
      old.onended=old.onerror=old.onplaying=null;
      old.pause();old.removeAttribute('src');old.load();old.remove();
    }
    reel.replaceChildren();
  }
  function enterHall(animated=true){
    if(!entering)return;
    entering=false;started=false;
    const restore=returnFocus||document.activeElement===skip;
    returnFocus=false;
    discard();entry.hidden=true;shore.inert=false;
    gallery.removeAttribute('data-playing');
    if(animated&&!motion.matches){
      const show=[{opacity:0,translate:'0 8px'},{opacity:1,translate:'none'}];
      animate(by('caption'),show,730);
      animate(shore.querySelector('.rain-shell'),[{opacity:0},{opacity:1}],570);
      animate(again,show,570,220);
      animate(calendar.querySelector('.stream'),[{opacity:0},{opacity:.36}],900);
      buttons.forEach((btn,i)=>animate(btn,show,580,105+Math.abs(i-2)*78));
      if(current)current.classList.add('arrived');
    }
    if(restore&&!motion.matches)again.focus({preventScroll:true});
    wake();
  }
  function project(atTime=0){
    discard();started=false;
    const clip=document.createElement('video');
    if(!clip.canPlayType('video/mp4; codecs="avc1.640028"')){enterHall();return}
    film=clip;
    clip.defaultMuted=clip.muted=true;clip.playsInline=true;clip.preload='auto';
    clip.disablePictureInPicture=true;clip.setAttribute('aria-hidden','true');
    clip.poster='./river/'+mode+'-dawn.webp';
    const leave=()=>{if(clip===film&&entering)enterHall()};
    clip.onended=clip.onerror=leave;
    clip.onplaying=()=>{started=true;clearTimeout(timer)};
    clip.src='./river/'+mode+'.mp4?v=1';
    reel.append(clip);
    if(atTime>0)clip.currentTime=atTime;
    timer=setTimeout(()=>{if(!started&&!document.hidden)leave()},8500);
    if(!document.hidden)clip.play().catch(()=>{if(!document.hidden)leave()});
  }
  function reframe(){
    if(!film||!entering)return;
    // Preserve the exact season when the phone is turned mid-shot.
    const time=film.currentTime;
    if(time>11.85)enterHall();else project(time);
  }
  function begin(focus=false){
    if(motion.matches||entering)return;
    entering=true;returnFocus=focus;
    gallery.setAttribute('data-playing','');
    if(selected!==2)choose(2,false);
    shore.inert=true;entry.hidden=false;
    wake();
    project();
    if(focus&&entering)skip.focus({preventScroll:true});
  }
  for(const [i,button] of buttons.entries()){
    button.addEventListener('click',()=>choose(i));
  }
  again.addEventListener('click',()=>begin(true));
  skip.addEventListener('click',()=>enterHall());
  bottle.addEventListener('click',remember);card.addEventListener('click',remember);
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(entering){
      if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();enterHall()}
      return;
    }
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
    e.preventDefault();
    const i=e.key==='Home'?0:e.key==='End'?4:(selected+(e.key==='ArrowRight'?1:4))%5;
    choose(i);buttons[i].focus({preventScroll:true});
  });
  let finger=null,suppress=false;
  shore.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.pointerType==='mouse')return;
    finger={x:e.clientX,y:e.clientY};suppress=false;
  });
  shore.addEventListener('pointercancel',()=>finger=null);
  shore.addEventListener('pointerup',e=>{
    if(!finger)return;
    const dx=e.clientX-finger.x,dy=e.clientY-finger.y;finger=null;
    if(Math.abs(dx)>43&&Math.abs(dx)>Math.abs(dy)*1.5){
      suppress=true;choose((selected+(dx<0?1:4))%5);
      setTimeout(()=>suppress=false,320);
    }
  });
  shore.addEventListener('click',e=>{
    if(suppress&&e.detail){suppress=false;e.stopPropagation();e.preventDefault()}
  },true);
  function calm(){
    again.hidden=motion.matches;
    if(motion.matches)enterHall(false);
    wake();
  }
  motion.addEventListener('change',calm);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){film?.pause();clearTimeout(timer)}
    else if(film){
      const v=film;
      v.play().catch(()=>{if(v===film&&!document.hidden)enterHall()});
    }
    wake();
  });
  window.addEventListener('hashchange',()=>{
    enterHall(false);choose(fromURL(),false,true);
  });
  let resizeID;
  const resize=()=>{
    cancelAnimationFrame(resizeID);
    resizeID=requestAnimationFrame(()=>{size();wake()});
  };
  window.addEventListener('resize',resize);
  size();choose(selected,false,true);again.hidden=motion.matches;
  if(!motion.matches&&lookup(location.hash.slice(1))<0&&params.get('intro')!=='0'&&(fresh||previous<0))begin();
  else wake();
})();
