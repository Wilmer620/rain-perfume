(() => {
'use strict';
const scents=[
  {
    "image": "../../fragrance-finder/assets/bottle-blur.webp",
    "detail": "../../perfume/blur.html",
    "bottle": {
      "w": 1.285223,
      "h": 1.605956,
      "x": -0.636884,
      "y": -0.832188
    },
    "cn": "花非花·雾非雾",
    "en": "Blur",
    "line": "雾里花未见，雨中香已近。",
    "collector": false,
    "tag": "花香调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-conflicts.webp",
    "detail": "../../perfume/conflicts.html",
    "bottle": {
      "w": 1.326241,
      "h": 1.65721,
      "x": -0.673168,
      "y": -0.901891
    },
    "cn": "结",
    "en": "Conflicts",
    "line": "雨愈深，两枝藤缠得愈紧。",
    "collector": false,
    "tag": "辛香调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-flirt.webp",
    "detail": "../../perfume/flirt.html",
    "bottle": {
      "w": 1.343713,
      "h": 1.679042,
      "x": -0.671856,
      "y": -0.885629
    },
    "cn": "风骚",
    "en": "Flirt",
    "line": "一江风雨，兰草独青。",
    "collector": false,
    "tag": "辛香调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-babel.webp",
    "detail": "../../perfume/babel.html",
    "bottle": {
      "w": 1.294118,
      "h": 1.61707,
      "x": -0.640715,
      "y": -0.790657
    },
    "cn": "摩登巅",
    "en": "Babel",
    "line": "塔尖入云，雨声留在城下。",
    "collector": false,
    "tag": "木质调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-breach.webp",
    "detail": "../../perfume/breach.html",
    "bottle": {
      "w": 1.103245,
      "h": 1.378564,
      "x": -0.549656,
      "y": -0.708456
    },
    "cn": "围城",
    "en": "Breach",
    "line": "一墙春雨，两院青苔。",
    "collector": false,
    "tag": "树脂调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-adieu.webp",
    "detail": "../../perfume/adieu.html",
    "bottle": {
      "w": 1.172414,
      "h": 1.464995,
      "x": -0.586729,
      "y": -0.725705
    },
    "cn": "再别",
    "en": "Adieu",
    "line": "雨沿着两道铁轨，渐行渐远。",
    "collector": false,
    "tag": "柑橘调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-iris.webp",
    "detail": "../../perfume/iris.html",
    "bottle": {
      "w": 1.250836,
      "h": 1.562988,
      "x": -0.632107,
      "y": -0.751951
    },
    "cn": "瞳孔",
    "en": "Iris",
    "line": "雨落入瞳孔，山色便有了深浅。",
    "collector": false,
    "tag": "绿叶调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-sunandmoon.webp",
    "detail": "../../perfume/sunandmoon.html",
    "bottle": {
      "w": 1.340502,
      "h": 1.67503,
      "x": -0.669654,
      "y": -0.773596
    },
    "cn": "日月煎",
    "en": "Sun&Moon",
    "line": "檐雨声里，日月慢煎。",
    "collector": false,
    "tag": "辛香调"
  },
  {
    "image": "../../fragrance-finder/assets/bottle-figment.webp",
    "detail": "../../perfume/figment.html",
    "bottle": {
      "w": 0.944444,
      "h": 1.180135,
      "x": -0.473485,
      "y": -0.585017
    },
    "cn": "我故臆想",
    "en": "The Fable I Tell Myself",
    "line": "旧梦里有雨，旧照里却是晴天。",
    "collector": true,
    "tag": "辛香调"
  }
];

const $=id=>document.getElementById(id);
const poses=makeCrossing.poses;
const memoryFile=i=>'assets/memories/'+(i+1)+'.webp?v=40';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const forms=[],states=[];
let selected=-1,armed=-1,travelling=null,passId=0;
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>clamp(v)**2*(3-2*clamp(v));

// Coordinates in the product data are fractions of the displayed bottle height.
// Match the same original photograph across the narrow mirror, flight and close-up.
function placeBottle(el,box,aspect=1){
 el.style.setProperty('--width',box.w*100/aspect+'%');
 el.style.setProperty('--left',(50+box.x*100/aspect)+'%');
 el.style.setProperty('--top',(50+box.y*100)+'%')
}
function plume(st,t){
 const {fog,origin,flow}=st,g=fog.getContext('2d');
 const {sin,cos,PI}=Math,H=fog.height/1.86;
 g.resetTransform();g.clearRect(0,0,fog.width,fog.height);
 if(t<=.001||t>=.999)return;
 g.setTransform(H,0,0,H,fog.width/2,fog.height/2);
 const side=origin[0]>0?-1:1,force=sin(PI*t)**1.55;
 const dx=flow[0]*.1,dy=flow[1]*.079;
 const front=(t-.5)*.79*side+dx*t;
 const level=.133+.54*origin[1]*(1-t)-.40*t;
 for(let i=0;i<46;i++){
  const n=i*.984+st.i,r=.105+.066*cos(n*4.43);
  const x=front+(.11+.26*t)*cos(n*11.3)+.13*sin(n+t*3.4);
  const y=level+.207*sin(n)+dy*t-.23*t*t*(1+cos(i*3.3));
  const d=g.createRadialGradient(x,y,0,x,y,r*1.69);
  d.addColorStop(0,i%6?'#cee6ff':'#ffe0a9');
  d.addColorStop(.32,'#b5d7f378');d.addColorStop(1,'#b5d7f300');
  g.fillStyle=d;g.globalAlpha=force*(.068+.041*cos(n));g.fillRect(x-r*2,y-r*2,r*4,r*4)
 }
 for(let i=0;i<29;i++){
  const v=(i%10-5)/10,f=Math.floor(i/10)-1;
  const band=g.createLinearGradient(front-.51,0,front+.51,0);
  band.addColorStop(0,'#b4daff00');band.addColorStop(.46,i%6?'#d9ecff':'#ffe0ae');band.addColorStop(1,'#ebf2ff00');
  g.beginPath();
  for(let n=0;n<=32;n++){
   const u=n/32,a=sin(u*PI),q=u-.5;
   const x=front+side*(q*(.61+t*.72)+.082*v+.113*sin(u*4+t*2.34+f));
   const y=level+f*.14+.14*v-q*(.18+.39*t)+a*(.083*sin(7*u+f*3+t*4+v)+.047*cos(u*13+v+t*3))+dy*t;
   if(n)g.lineTo(x,y);else g.moveTo(x,y)
  }
  g.globalAlpha=force*(i%3?.066:.115);
  g.strokeStyle=band;g.lineWidth=i%3?.019:.0032;g.stroke()
 }
}
function fogStep(st,ts){
 st.id=0;
 const span=(st.to?980:720)*Math.max(.1,Math.abs(st.to-st.from));
 const progress=motion.matches?1:clamp((ts-st.when)/span);
 const q=progress===1?st.to:st.from+(st.to-st.from)*progress;
 st.value=q;
 const t=smooth(q);
 // One soft edge travels through the shoulders and cap. On reversal both masks
 // resume at exactly the same coordinate, including the collector's spiral.
 const product=st.vessel.style,memory=st.ghost.style;
 product.opacity=smooth(t/.23);
 memory.opacity=smooth((1-t)/.23);
 if(q<=0||q>=1){
  product.maskImage=memory.maskImage='none'
 }else{
  const angle=(st.origin[0]>0?-1:1)*(74-st.origin[1]*98);
  const front=t*156-28;
  const gradient='linear-gradient('+angle+'deg,';
  product.maskImage=gradient+'black '+(front-13)+'%,transparent '+(front+28)+'%)';
  memory.maskImage=gradient+'transparent '+(front-27)+'%,black '+(front+14)+'%)'
 }
 if(!motion.matches)plume(st,t);
 if(progress<1)st.id=requestAnimationFrame(time=>fogStep(st,time));
 else {
  if(!st.to)st.el.classList.remove('known');
  st.fog.hidden=true
 }
}
function direct(st,e,first=false){
 const box=st.el.getBoundingClientRect(),h=box.height;
 if(!h)return;
 const x=clamp(.5+(e.clientX-box.x-box.width/2)/h)-.5,y=clamp((e.clientY-box.y)/h)-.5;
 if(first){
  st.origin=[Math.max(-.26,Math.min(.26,x)),y];
  st.flow=[x>0?-.38:.38,-.18];
 }
 else{
  const dx=x-st.last[0],dy=y-st.last[1];
  if(Math.hypot(dx,dy)>.002){
   st.flow[0]=Math.tanh(st.flow[0]*.76+dx*5);
   st.flow[1]=Math.tanh(st.flow[1]*.76+dy*4)
  }
 }
 st.last=[x,y];
}
function veil(st,open,e,instant=false){
 cancelAnimationFrame(st.id);
 st.el.classList.toggle('named',open);
 if(open){
  if(selected!==-1&&selected!==st.i)veil(states[selected],false);
  selected=st.i;st.el.classList.add('known');
  if(!st.value){
   if(e&&e.clientX!=null)direct(st,e,true);
   else{st.origin=[0,.04];st.flow=[.28,-.2]}
  }
  const h=Math.max(100,Math.min(480,st.el.getBoundingClientRect().height*devicePixelRatio));
  st.fog.width=Math.round(h*2.4);st.fog.height=Math.round(h*1.86);
 }else{
  if(selected===st.i)selected=-1;
  if(armed===st.i)armed=-1
 }
 st.from=st.value;st.to=open?1:0;st.when=performance.now();
 st.fog.hidden=instant||motion.matches;
 fogStep(st,st.when+(instant?1000:0))
}
function clearVeils(){
 for(const st of states)if(st.value||st.to)veil(st,false,null,true);
 selected=armed=-1
}
function bindMist(el,i){
 const vessel=document.createElement('span'),fog=document.createElement('canvas'),img=new Image();
 img.src=scents[i].image;img.alt='';img.draggable=false;
 vessel.className='vessel';placeBottle(vessel,scents[i].bottle,.6);vessel.append(img);
 fog.className='wisps';fog.hidden=true;fog.setAttribute('aria-hidden','true');
 el.prepend(vessel);el.append(fog);
 const st={el,i,ghost:el.querySelector('.vision'),vessel,fog,origin:[0,0],flow:[0,0],last:[0,0],value:0,to:0};
 forms[i]=el;states[i]=st;
 el.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='touch'&&!dialog.open&&!playing&&!st.ignore)veil(st,true,e)
 });
 el.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||playing||dialog.open)return;
  if(st.ignore){st.ignore=false;veil(st,true,e)}
  else if(st.to)direct(st,e)
 });
 el.addEventListener('pointerleave',e=>{
  st.ignore=false;
  if(e.pointerType!=='touch'&&st.to&&armed!==i&&!dialog.open)veil(st,false)
 });
 el.addEventListener('focus',()=>{if(el.matches(':focus-visible')&&!st.to&&!dialog.open&&!st.ignore)veil(st,true)});
 el.addEventListener('blur',()=>{if(st.to&&!dialog.open&&armed!==i)veil(st,false)});
 let lastTouch=false;
 el.addEventListener('pointerdown',e=>{lastTouch=e.pointerType==='touch'});
 el.onclick=e=>{
  const touch=e.pointerType==='touch'||(e.detail!==0&&lastTouch);
  if(touch&&armed!==i){
   veil(st,true,e);armed=i;tour.room(current);return
  }
  armed=-1;show(i,st);
 };
}
document.addEventListener('pointerdown',e=>{
 if(armed>=0&&!forms[armed].contains(e.target))veil(states[armed],false)
},true);
function breath(parent){
 const dust=document.createElement('div');
 dust.className='sheen';dust.setAttribute('aria-hidden','true');
 for(let j=1;j<=48;j++){
  const a=document.createElement('i');
  a.style.cssText='left:'+(j*63.381%100)+'%;top:'+(12+j*79.286%85)+'%;animation-duration:'+(5.4+j%8*.77)+'s;animation-delay:-'+(j*3.13%11)+'s';
  dust.append(a)
 }
 parent.append(dust)
}
const dialog=$('detail');
const music=sojournScore();
// Keep the installation coordinates tied to the bottles. Only the reading
// order follows the film, from the white flower to the bridge in the mist.
const storyOrder=[0,2,1,4,6,5,3,7,8];
const tour=window.RainTour({
 order:storyOrder,
 target:i=>forms[i],
 open:i=>show(i,states[i],true),
 close:dismiss
});
function adjacent(index,step){
 const pos=storyOrder.indexOf(index);
 return storyOrder[(pos+step+storyOrder.length)%storyOrder.length];
}
let current=8;
function show(n,st=null,automatic=false){
 current=(n+9)%9;
 const s=scents[current];
 placeBottle($('real'),s.bottle);
 $('original').src=s.image;
 $('original').alt=s.cn+'原瓶';
 $('name').textContent=s.cn;$('en').textContent=s.en;$('family').textContent=s.tag;
 $('kind').textContent=s.collector?'典藏':'驻足苦旅';
 $('line').textContent=s.line;
 $('count').textContent=String(storyOrder.indexOf(current)+1).padStart(2,'0')+' / 09';
 $('read').href=s.detail;
 $('read').setAttribute('aria-label','查看'+s.cn+'香水卡片，另开页面');
 const first=!dialog.open;
 if(first)dialog.showModal();
 if(!automatic)tour.manual(current);
 return reveal(first,st);
}
// A visitor can take over a projected bottle without changing scents.
dialog.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#rainTourToggle,#back,#next,#prev,.listen'))tour.manual(current)
});
$('read').addEventListener('click',()=>tour.manual(current));
$('back').onclick=back;
$('next').onclick=()=>show(adjacent(current,1));$('prev').onclick=()=>show(adjacent(current,-1));
dialog.onkeydown=e=>{
 if(e.target.closest('#rainTourToggle'))return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();show(adjacent(current,e.key==='ArrowRight'?1:-1))}
};
function form(parent,i,pose,live=false){
 const [x,y,h,u,v,k,limit,wide]=pose;
 const s=scents[i];
 const el=document.createElement(live?'button':'div');
 el.className='form'+(i===8?' main':'');
 el.style.cssText='--x:'+x+'%;--y:'+y+'%;--h:'+h+'%;--u:'+u+'%;--v:'+v+'%;--k:'+k+'%;--limit:'+limit+'cqw;--wide:'+wide+'cqw';
 el.innerHTML='<img class="vision" src="'+memoryFile(i)+'" draggable="false" alt="">';
 if(live){
  el.innerHTML+='<span class="caption">'+s.cn+'<em lang="en">'+s.en+'</em></span>';
  el.setAttribute('aria-label',(i===8?'典藏 · ':'')+s.cn+'，查看原瓶特写');
  el.setAttribute('aria-haspopup','dialog');bindMist(el,i);
  el.onkeydown=e=>{
   const plus={ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key];
   if(plus){e.preventDefault();tour.room(current);parent.children[adjacent(i,plus)].focus({preventScroll:true})}
  };
 }
 parent.append(el);return el;
}
scents.forEach((s,i)=>{
 form($('installation'),i,poses[i],true);

});
breath($('installation'));

const landscape=$('landscape');
const previous=$('previous');
let painter,resizeId;
for(let j=0;j<30;j++){
 const drop=document.createElement('i');
 drop.style.cssText='top:'+(j*117.242%104)+'%;left:'+(j*39.742%101)+'%;height:'+(8+j%6*4)+'px;animation-duration:'+(6+j%9*.79)+'s;animation-delay:-'+(j*3.79%12)+'s';
 $('rain').append(drop)
}
function sizeScene(canvas,maxWidth,maxHeight){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const d=Math.min(devicePixelRatio||1,maxWidth/w,maxHeight/h);
 canvas.width=Math.max(1,Math.round(w*d));canvas.height=Math.max(1,Math.round(h*d))
}
// Play only the selected film excerpt. The matching first frame covers
// the decode interval and remains visible for reduced motion or a codec error.
const scenery=$('scenery'),projection=$('projection');
let excerpt=null,playTimer;
function stopExcerpt(){
 clearTimeout(playTimer);
 if(!excerpt)return;
 const clip=excerpt;excerpt=null;
 clip.onplaying=clip.onerror=null;
 clip.pause();clip.removeAttribute('src');clip.load();clip.remove()
}
function syncExcerpt(delay=0){
 clearTimeout(playTimer);
 if(!dialog.open||motion.matches){
  stopExcerpt();
  if(dialog.open)music.cue(String(current+1));
  return
 }
 if(document.hidden){excerpt?.pause();return}
 const src='assets/focus/'+orientation+'-'+(current+1)+'.mp4?v=42';
 if(excerpt?.getAttribute('src')!==src){
  stopExcerpt();
  const clip=document.createElement('video');
  excerpt=clip;
  clip.muted=true;clip.defaultMuted=true;clip.playsInline=true;clip.loop=true;
  clip.disablePictureInPicture=true;clip.setAttribute('aria-hidden','true');
  clip.onplaying=()=>{
   if(clip!==excerpt)return;
   clip.classList.add('visible');
   music.cue(String(current+1),clip)
  };
  clip.onerror=()=>{
   if(clip===excerpt){stopExcerpt();music.cue(String(current+1))}
  };
  clip.preload='auto';clip.src=src;
  projection.append(clip)
 }
 const clip=excerpt;
 function play(){
  if(clip!==excerpt||!dialog.open||document.hidden||motion.matches)return;
  clip.play().catch(error=>{
   if(clip===excerpt&&error.name!=='AbortError'&&!document.hidden){
    stopExcerpt();music.cue(String(current+1))
   }
  })
 }
 // Pan across the matching first frame while the glass flies in.
 // Decode ahead and start the film as the camera settles.
 if(delay&&landscape.width&&plates[current]?.naturalWidth)playTimer=setTimeout(play,delay);
 else play();
}
function cover(layer,source){
 const w=layer.width,h=layer.height;
 const sw=source.videoWidth||source.naturalWidth,sh=source.videoHeight||source.naturalHeight;
 if(!sw||!sh)return;
 const scale=Math.max(w/sw,h/sh),W=sw*scale,H=sh*scale;
 const g=layer.getContext('2d',{alpha:false});
 g.imageSmoothingQuality='high';
 g.drawImage(source,(w-W)/2,(h-H)/2,W,H)
}
let orientation='',plates=[];
function prepareFocus(){
 const kind=innerWidth/innerHeight<=1.1?'tall':'wide';
 if(orientation===kind)return;
 orientation=kind;
 plates=scents.map((_,i)=>{
  const image=new Image();
  image.decoding='async';
  image.fetchPriority='low';
  image.src='assets/focus/'+kind+'-'+(i+1)+'.webp?v=42';
  image.decode?.().catch(()=>{});
  return image
 });
}
function paintFocus(){
 sizeScene(landscape,2200,1850);
 prepareFocus();
 const image=plates[current];
 if(!image.complete){
  // A resize or a quick skip can outrun the preload. Keep the flight
  // moving and paint only if this is still the selected view.
  image.fetchPriority='high';
  image.onload=image.onerror=()=>{
   image.onload=image.onerror=null;
   if(dialog.open&&plates[current]===image)paintFocus();
  };
  return
 }
 if(image.naturalWidth){cover(landscape,image);return}
 painter??=makeCrossing(landscape);
 painter.focus(current);
}
function animate(el,frames,duration){
 if(motion.matches)return;
 el.getAnimations().filter(a=>!(a instanceof CSSAnimation)).forEach(a=>a.cancel());
 el.animate(frames,{duration,easing:'cubic-bezier(.22,.7,.25,1)'});
}
function refraction(source,dest){
 const cv=$('passage'),ctx=cv.getContext('2d');
 sizeScene(cv,1450,1140);
 const W=cv.width,H=cv.height,w=innerWidth,h=innerHeight;
 const x0=source.x+source.width/2,y0=source.y+source.height/2;
 const x1=dest.x+dest.width/2,y1=dest.y+dest.height*.45;
 const t0=performance.now();
 function step(now){
  const p=clamp((now-t0)/1240),u=smooth((p-.13)/.72),x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;
  ctx.setTransform(W/w,0,0,H/h,0,0);ctx.clearRect(0,0,w,h);
  if(p>=1||!dialog.open)return;
  ctx.globalCompositeOperation='lighter';
  ctx.translate(x,y);
  const light=ctx.createRadialGradient(0,0,0,0,0,h*.63);
  light.addColorStop(0,'#ede1c9');light.addColorStop(.22,'#d9b8927a');light.addColorStop(.62,'#93acb528');light.addColorStop(1,'#c1d8d800');
  ctx.globalAlpha=Math.sin(p*Math.PI)**2*.52;ctx.fillStyle=light;ctx.fillRect(-w,-h,w*2,h*2);
  ctx.rotate(-.58-.25*Math.sin(u*Math.PI));
  for(let i=-1;i<=1;i+=2){
   const X=Math.max(h,w)*i*(-.78+1.85*smooth((p+(i<0?-.03:.1))/.97));
   const g=ctx.createLinearGradient(X-.44*h,0,X+.46*h,0);
   for(const [n,v] of [[0,'#8ba5aa00'],[.31,'#a0b3b421'],[.52,'#edd9af65'],[.64,'#96aba62b'],[1,'#8cb5b000']])g.addColorStop(n,v);
   for(let j=0;j<24;j++){
    const d=(j-12)/12,left=X+d*h*.32,arc=.47*h*Math.sin(p*4+i);
    ctx.beginPath();ctx.moveTo(left-h*.36,-h*2);
    ctx.bezierCurveTo(left+arc+d*h*.46,-h*.64,left-arc*.68-d*h*.75,h*.64,left+h*.5,h*2);
    ctx.globalAlpha=Math.sin(Math.PI*p)*(j%8?.36:.17);
    ctx.strokeStyle=g;ctx.lineWidth=j%8?1.6:h*.14;ctx.stroke();
   }
  }
  passId=requestAnimationFrame(step)
 }
 passId=requestAnimationFrame(step)
}
function flightTransform(start,end){
 const x=start.x+start.width*.5-end.x-end.width*.5,y=start.y+start.height*.5-end.y-end.height*.5;
 return 'translate3d('+x+'px,'+y+'px,0) scale('+(start.height/end.height)+')';
}
function reveal(first,st){
 cancelAnimationFrame(passId);
 const veilCanvas=$('passage');
 veilCanvas.getContext('2d').clearRect(0,0,veilCanvas.width,veilCanvas.height);
 const real=$('real'),original=$('original');
 real.querySelector('.travelling')?.remove();
 for(const el of [real,original,scenery,projection,document.querySelector('.reading')])el.getAnimations().forEach(a=>a.cancel());
 previous.hidden=first||motion.matches;
 if(!previous.hidden){
  previous.width=landscape.width;previous.height=landscape.height;
  // Snapshot just once during navigation, never on every video frame.
  if(excerpt?.readyState>=2&&excerpt.classList.contains('visible'))cover(previous,excerpt);
  else previous.getContext('2d').drawImage(landscape,0,0)
 }
 const start=st?.vessel.getBoundingClientRect();
 const exposure=st&&st.value<1&&!motion.matches?st.el.cloneNode(true):null;
 if(first){
  travelling=st||null;
  if(st)st.el.classList.add('held');
  clearVeils()
 }
 paintFocus();syncExcerpt(first&&st?1050:585);
 if(motion.matches)return 0;
 const dest=real.getBoundingClientRect(),edge=start&&start.left<innerWidth/2?-1:1;
 const bg=first?1510:910;
 animate(first?scenery:projection,[{opacity:0,transform:'scale('+(first?1.27:1.1)+') translateX('+(-edge*(first?5:2))+'%)'},{opacity:1,offset:.68},{opacity:1,transform:'scale(1)'}],bg);
 if(first&&st){
  const travel=flightTransform(start,dest);
  // A click halfway through the mist keeps the half-revealed frame.
  if(exposure){
   exposure.className='travelling';
   exposure.querySelectorAll('.caption,.wisps').forEach(el=>el.remove());
   exposure.setAttribute('inert','');exposure.setAttribute('aria-hidden','true');
   real.append(exposure);
   const wipe=exposure.animate([{opacity:1},{opacity:1,offset:.24},{opacity:0}],{duration:580,easing:'ease-in-out',fill:'forwards'});
   wipe.onfinish=()=>exposure.remove();
   original.animate([{opacity:0},{opacity:1}],{duration:440,easing:'ease-in-out'});
  }
  real.animate([
   {transform:'translate(-50%,-50%) '+travel,opacity:1,easing:'cubic-bezier(.23,.61,.33,1)'},
   {transform:'translate(-50%,-50%) '+travel+' scale(1.08)',opacity:1,offset:.17,easing:'cubic-bezier(.62,.01,.12,1)'},
   {transform:'translate(-50%,-50%) scale(1.036)',opacity:1,offset:.79,easing:'ease-out'},
   {transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:1320});
  refraction(start,dest)
 }else animate(original,[{opacity:0,transform:'translateY(6%) scale(.88)'},{opacity:1,transform:'none'}],850);
 const wait=first&&st?730:90;
 for(const el of document.querySelectorAll('.reading,.dialog-bar,.flip,#rain')){
  if(!first&&!el.matches('.reading'))continue;
  el.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:600,delay:wait,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'})
 }
 return bg
}
function back(){
 if(!dialog.open)return;
 const delay=dismiss();
 tour.room(current,delay)
}
function dismiss(){
 if(!dialog.open)return 0;
 cancelAnimationFrame(passId);
 const anchor=travelling?states[current]:null;
 const start=$('real').getBoundingClientRect();
 if(travelling){travelling.el.classList.remove('held');travelling.ignore=true}
 if(anchor)anchor.ignore=true;
 dialog.close();stopExcerpt();clearVeils();travelling=null;
 music.cue('water');
 if(!anchor||motion.matches)return 0;
 const dest=anchor.vessel.getBoundingClientRect();
 if(dest.bottom<0||dest.top>innerHeight)return 0;
 const proxy=anchor.vessel.cloneNode(true);
 proxy.className='landing';proxy.style.maskImage='none';proxy.style.opacity=1;
 Object.assign(proxy.style,{left:dest.x+'px',top:dest.y+'px',width:dest.width+'px',height:dest.height+'px'});
 document.body.append(proxy);
 const landing=710;
 proxy.animate([{opacity:1,transform:flightTransform(start,dest)},{opacity:1,transform:'none',offset:.75},{opacity:0,transform:'none'}],{duration:landing,easing:'cubic-bezier(.24,.5,.3,1)'}).onfinish=()=>proxy.remove();
 // The nine hit targets stay fixed while the returning exposure lands.
 animate(anchor.ghost,[{opacity:0},{opacity:0,offset:.51},{opacity:1}],landing);
 return landing
}
dialog.oncancel=e=>{e.preventDefault();back()};
addEventListener('resize',()=>{
 clearTimeout(resizeId);
 resizeId=setTimeout(()=>{drawRoom();prepareFocus();if(dialog.open){paintFocus();syncExcerpt()}if(playing&&usingCanvas)sizeScene($('fallback'),1100,1180)},65)
});
const runTime=23,roomAt=20.90;
const film=$('film'),journey=$('journey'),fallback=$('fallback'),main=document.querySelector('main');
let playing=false,usingCanvas=false,fallbackArt,frameId,prevStamp=0,elapsed=0,watchdog,run=0,returnFocus=false;
function finish(){
 if(!playing)return;
 playing=false;run++;cancelAnimationFrame(frameId);clearTimeout(watchdog);
 film.pause();film.onended=film.onerror=film.onloadeddata=null;
 film.style.opacity='';forms.forEach(el=>el.style.opacity='');
 journey.hidden=true;journey.getAnimations().forEach(anim=>anim.cancel());
 document.body.classList.remove('playing','arriving');
 main.inert=false;
 music.cue('water');
 prepareFocus();
 if(returnFocus)$('replay').focus({preventScroll:true});
 animate(document.querySelector('#room header'),[{opacity:0},{opacity:1}],810);
 tour.room()
}
function arrival(s){
 if(s<roomAt)return;
 journey.classList.add('resolved');
 // Leave the film at its native aspect ratio. Fade through the mist before
 // the fixed positions of the recorded bottles could overlap the live ones.
 if(usingCanvas)return;
 if(!document.body.classList.contains('arriving'))document.body.classList.add('arriving');
 film.style.opacity=1-smooth((s-roomAt)/.835);
 forms.forEach((el,i)=>{
  const delay=i===8?0:[.29,.36,.16,.28,.21,.22,.13,.39][i];
  el.style.opacity=smooth((s-21.735-delay)/.87)
 })
}
function progress(stamp){
 if(!playing)return;
 if(usingCanvas){
  if(prevStamp&&!document.hidden)elapsed+=Math.max(0,stamp-prevStamp)/1000;
  prevStamp=stamp;
  if(elapsed>=runTime)return finish();
  arrival(elapsed);
  if(!document.hidden)fallbackArt.render(elapsed);
 }else if(film.currentTime>=roomAt){
  arrival(film.currentTime);if(film.currentTime>runTime-.06)return
 }
 frameId=requestAnimationFrame(progress)
}
function drawInstead(id){
 if(id!==run||usingCanvas||!playing)return;
 clearTimeout(watchdog);
 elapsed=film.currentTime||0;prevStamp=0;
 usingCanvas=true;film.pause();film.hidden=true;fallback.hidden=false;
 music.cue('overture',null,()=>elapsed);
 try{
  sizeScene(fallback,1100,1180);fallbackArt??=makeCrossing(fallback);fallbackArt.memories(states.map(st=>st.ghost));fallbackArt.render(elapsed)
 }catch{finish()}
}
function playFilm(id){
 clearTimeout(watchdog);
 // Once the first frame is ready a slow seek must not restart the film on canvas.
 if(film.readyState<2){
  film.onloadeddata=()=>clearTimeout(watchdog);
  watchdog=setTimeout(()=>{if(!document.hidden&&film.readyState<2)drawInstead(id)},12000)
 }
 film.play().catch(e=>{if(!document.hidden&&e.name!=='AbortError')drawInstead(id)})
}
function start(manual=false){
 if(playing)return;
 tour.intro();
 clearVeils();
 const id=++run;playing=true;returnFocus=manual;usingCanvas=false;
 window.scrollTo({top:0,behavior:'instant'});
 main.inert=true;document.body.classList.add('playing');
 journey.classList.remove('resolved');journey.hidden=false;film.hidden=false;fallback.hidden=true;
 film.muted=true;film.playsInline=true;film.preload='auto';
 const src=innerWidth/innerHeight<=1.1?'assets/dream-portrait-51.mp4':'assets/dream-wide-51.mp4';
 if(film.getAttribute('src')===src&&!film.error&&film.readyState>=1)film.currentTime=0;
 else film.src=src;
 film.onended=()=>{if(!usingCanvas&&run===id)finish()};
 film.onerror=()=>drawInstead(id);
 music.cue('overture',film);
 frameId=requestAnimationFrame(progress);
 if(!document.hidden)playFilm(id);
 if(manual)$('skip').focus({preventScroll:true});
}
document.addEventListener('visibilitychange',()=>{
 if(dialog.open)syncExcerpt();
 if(!playing||film.ended)return;
 prevStamp=0;
 if(document.hidden){film.pause();clearTimeout(watchdog)}
 else if(!usingCanvas)playFilm(run);
});
$('skip').onclick=finish;
$('replay').onclick=()=>start(true);
document.addEventListener('keydown',e=>{
 if(playing&&(e.key==='Escape'||(!e.target.closest?.('.listen')&&['Enter',' '].includes(e.key)))){e.preventDefault();finish()}
});
motion.addEventListener('change',e=>{if(e.matches)finish();if(dialog.open)syncExcerpt()});
const waitingArt=makeCrossing($('art'));
function drawRoom(){
 sizeScene($('art'),2240,2080);
 waitingArt.salon()
}
drawRoom();
const options=new URLSearchParams(location.search);
const chosen=scents.findIndex(s=>s.detail==='../../perfume/'+options.get('scent')+'.html');
if(chosen>=0)show(chosen);
else if(!motion.matches&&!location.hash&&options.get('intro')!=='0')start();
else {music.cue('water');tour.room()}
document.documentElement.classList.remove('boot');
if(!playing)prepareFocus();

})();
