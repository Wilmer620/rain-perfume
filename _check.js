

/* Global rain particles (density by section + 3-layer parallax + mouse wind) */
(function(){
var canvas=document.createElement('canvas');canvas.className='global-rain-canvas';
document.body.prepend(canvas);
var ctx=canvas.getContext('2d'),w,h,drops=[],density=0,targetDensity=0;
function resize(){w=canvas.width=window.innerWidth;h=canvas.height=window.innerHeight;}
resize();window.addEventListener('resize',resize);

var densities={simRain:120,quiz:60,phil:40,founders:30,newsletter:20,default:25};

function updateDensity(){
var best=densities.default;
Object.keys(densities).forEach(function(id){
var el=document.getElementById(id);if(!el)return;
var rect=el.getBoundingClientRect();
var vis=rect.top<h&&rect.bottom>0;
if(vis&&(densities[id]||0)>best)best=densities[id];
});
targetDensity=best;
if(window.innerWidth<=768)targetDensity=Math.floor(targetDensity*.4);
}

function spawn(){
while(drops.length<targetDensity){
  var layer=Math.random()<.34?0:(Math.random()<.5?1:2); /* 0近 1中 2远 */
  var base=layer===0?3.2:layer===1?2.2:1.4;
  drops.push({x:Math.random()*w,y:Math.random()*h,speed:base+Math.random()*2,len:(layer===0?14+Math.random()*16:layer===1?10+Math.random()*12:6+Math.random()*8),opacity:(layer===0?.14+Math.random()*.14:layer===1?.1+Math.random()*.1:.06+Math.random()*.07),wind:(Math.random()-.5)*.6,layer:layer});
}
while(drops.length>targetDensity+20)drops.pop();
}

/* 鼠标风：手穿过雨幕带起风，慢慢回正 */
var windX=0,targetWindX=0,lastMX=0,windVX=0;
document.addEventListener('mousemove',function(e){
  if(e.clientX===lastMX)return;
  windVX=(e.clientX-lastMX)*.06;
  lastMX=e.clientX;
},{passive:true});
var scrollPrev=0,scrollVel=0;
window.addEventListener('scroll',function(){
  var ny=window.scrollY;
  scrollVel=Math.max(-8,Math.min(8,(ny-scrollPrev)*.06));
  scrollPrev=ny;
},{passive:true});

function draw(){
ctx.clearRect(0,0,w,h);
windX+=(targetWindX-windX)*.04;
targetWindX=Math.max(-2.4,Math.min(2.4,targetWindX+windVX*.5));
windVX*=.86;
scrollVel*=.9;
drops.forEach(function(d){
ctx.beginPath();
var lf=d.layer===0?1:d.layer===1?.62:.34; /* 近层风感强 */
var tilt=d.wind+windX*lf;
var parallax=scrollVel*lf; /* 滚动视差：近层动得多 */
ctx.strokeStyle='rgba(184,148,62,'+d.opacity+')';
ctx.moveTo(d.x,d.y);ctx.lineTo(d.x+tilt,d.y+d.len);
ctx.lineWidth=d.layer===0?.7:d.layer===1?.5:.35;ctx.stroke();
d.y+=d.speed*(1+parallax*.02);d.x+=d.wind*.3;
if(d.y>h+d.len){d.y=-d.len;d.x=Math.random()*w;}
});
if(drops.length<targetDensity-5)spawn();
density+= (targetDensity-density)*.02;
requestAnimationFrame(draw);
}

var lastCheck=0;setInterval(function(){updateDensity();},2000);
updateDensity();spawn();draw();
})();
/* Entrance */
var _e=document.getElementById("entrance");if(_e){(function(){try{var _v=sessionStorage.getItem("_rv");if(_v){_e.classList.add("out");_e.style.display="none";return}}catch(_x){}setTimeout(function(){_e.classList.add("out")},2200);_e.addEventListener("click",function(){_e.classList.add("out")});try{sessionStorage.setItem("_rv","1")}catch(_x){}})()}

/* Scroll BG */
(function(){var stops=[{p:0,r:253,g:251,b:245},{p:.18,r:253,g:247,b:232},{p:.36,r:251,g:249,b:242},{p:.54,r:250,g:250,b:244},{p:.72,r:253,g:246,b:228},{p:1,r:253,g:251,b:245}];function lerp(a,b,t){return a+(b-a)*t}function updateBg(){var h=document.documentElement.scrollHeight-window.innerHeight;if(h<=0)return;var t=Math.min(1,Math.max(0,window.scrollY/h));for(var i=0;i<stops.length-1;i++){if(t>=stops[i].p&&t<=stops[i+1].p){var lt=(t-stops[i].p)/(stops[i+1].p-stops[i].p);var r=Math.round(lerp(stops[i].r,stops[i+1].r,lt));var g=Math.round(lerp(stops[i].g,stops[i+1].g,lt));var b=Math.round(lerp(stops[i].b,stops[i+1].b,lt));document.body.style.backgroundColor="rgb("+r+","+g+","+b+")";return}}}window.addEventListener("scroll",updateBg,{passive:true});updateBg()})();

/* Cursor */
var dot=document.getElementById("cursorDot"),ring=document.getElementById("cursorRing"),mx=-200,my=-200,rx=-200,ry=-200;document.addEventListener("mousemove",function(e){mx=e.clientX;my=e.clientY});document.addEventListener("touchstart",function(){dot.style.opacity="0";ring.style.opacity="0";document.body.style.cursor="auto"},{once:true});if(window.matchMedia("(pointer:coarse)").matches){dot.style.opacity="0";ring.style.opacity="0";document.body.style.cursor="auto"}var intEls=document.querySelectorAll("a,.frag-card,.back-top,.quiz-opt,.nl-toggle-btn,.music-btn,.top-nav-links a,.series-tab,.narr-btn,.note-chip,.hamburger,.mob-nav a");for(var i=0;i<intEls.length;i++){(function(el){el.addEventListener("mouseenter",function(){dot.classList.add("expand");ring.classList.add("expand")});el.addEventListener("mouseleave",function(){dot.classList.remove("expand");ring.classList.remove("expand")})})(intEls[i])}(function L(){dot.style.left=mx+"px";dot.style.top=my+"px";rx+=(mx-rx)*0.2;ry+=(my-ry)*0.2;ring.style.left=rx+"px";ring.style.top=ry+"px";requestAnimationFrame(L)})();

/* Blend cursor enlargement */
document.querySelectorAll('.blend-cat-card,.blend-overlay-item,.blend-slot,.blend-submit,.blend-overlay-close,.blend-dialog .dl-btn,.blend-method-btn,.blend-ing-item,.blend-step-btn,.blend-slot-del,.blend-guide-step,.blend-reset-btn').forEach(function(el){
el.addEventListener('mouseenter',function(){ring.style.width='36px';ring.style.height='36px';ring.style.borderColor='rgba(184,148,62,.5)';ring.style.borderWidth='1.5px';ring.style.background='rgba(212,182,96,.08)';});
el.addEventListener('mouseleave',function(){ring.style.width='';ring.style.height='';ring.style.borderColor='';ring.style.borderWidth='';ring.style.background='';});
});


/* Reveal */
var revealEls=document.querySelectorAll(".reveal");revealEls.forEach(function(el){new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting)x.target.classList.add("in-view")})},{threshold:0.08,rootMargin:"0px 0px -20px 0px"}).observe(el)});
/* Rain Time Carousel */
(function(){
var cs='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 280 184%22%3E%3Crect fill=%22%23fdf9ef%22 width=%22280%22 height=%22184%22/%3E%3Cline x1=%22122%22 y1=%2268%22 x2=%22122%22 y2=%2296%22 stroke=%22%231a1815%22 stroke-width=%22.6%22 stroke-linecap=%22round%22 opacity=%22.25%22/%3E%3Cline x1=%22130%22 y1=%2264%22 x2=%22130%22 y2=%22100%22 stroke=%22%231a1815%22 stroke-width=%22.8%22 stroke-linecap=%22round%22 opacity=%22.3%22/%3E%3Cline x1=%22138%22 y1=%2270%22 x2=%22138%22 y2=%2294%22 stroke=%22%231a1815%22 stroke-width=%22.45%22 stroke-linecap=%22round%22 opacity=%22.2%22/%3E%3Ccircle cx=%22130%22 cy=%2262%22 r=%22.7%22 fill=%22%23b8943e%22 opacity=%22.5%22/%3E%3Ctext x=%22140%22 y=%22122%22 text-anchor=%22middle%22 font-family=%22Inter,Helvetica,sans-serif%22 font-size=%228%22 letter-spacing=%223%22 fill=%22%231a1815%22 opacity=%22.25%22%3ECOMING SOON%3C/text%3E%3C/svg%3E';
var seriesImgs=[
 {cn:'驻足苦旅',en:'The Long Sojourn',line:'献给仍在行走的人。',src:'images/series-bottles/sojourn.webp',tone:'#8b691e',rgb:'139,105,30'},
 {cn:'世界之色',en:'The Colour of the World',line:'雨穿过世界，获得颜色。',src:'images/series-bottles/world.webp',tone:'#4f7e68',rgb:'79,126,104'},
 {cn:'灵感盛宴',en:'A Feast of Instinct',line:'让感官先于理智抵达。',src:'images/series-bottles/feast.webp',tone:'#8f422b',rgb:'143,66,43'},
 {cn:'宙宇寰星',en:'Orbital Rain',line:'仰望，是另一种坠落。',src:'images/series-bottles/cosmos.webp',tone:'#444669',rgb:'68,70,105'},
 {cn:'四季所生',en:'Born of Seasons',line:'生长从来不是直线。',src:'images/series-bottles/seasons.webp',tone:'#5c7748',rgb:'92,119,72'},
 {cn:'雨后',en:'After the Rain',line:'世界短暂地成为新世界。',src:'images/series-bottles/after.webp',tone:'#718087',rgb:'113,128,135'}
];;
var img=document.getElementById('rtImg'),name=document.getElementById('rtName'),cn=document.getElementById('rtCn'),tag=document.getElementById('rtTag'),one=document.getElementById('rtOne'),tabs=document.querySelectorAll('.rt-tab');
var si=0,timer=null;
/* 瓶展台：注入云朵 + 瓶图 + 序号（学 Codex） */
var wrapEl=document.querySelector('#rainTime .rt-img-wrap');
var stage=document.createElement('div');stage.className='re-bottle-stage';
stage.innerHTML='<span class="re-cloud re-cloud-a"></span><span class="re-cloud re-cloud-b"></span><img class="re-series-bottle" alt=""><span class="re-series-index"></span><span class="re-series-status" aria-live="polite"></span>';
if(wrapEl)wrapEl.appendChild(stage);
var bottle=stage.querySelector('.re-series-bottle'),indexLabel=stage.querySelector('.re-series-index'),status=stage.querySelector('.re-series-status');
function show(){
 var s=seriesImgs[si];
 var rt=document.getElementById('rainTime');
 rt.style.setProperty('--re-series',s.tone);
 rt.style.setProperty('--re-series-rgb',s.rgb);
 bottle.classList.add('is-changing');
 setTimeout(function(){
  bottle.src=s.src;bottle.alt=s.cn+'系列专属香水瓶';
  indexLabel.textContent='SERIES 0'+(si+1)+' / 06';
  status.textContent=s.en;
  name.textContent=s.en;cn.textContent=s.cn;tag.textContent='系列之瓶';one.textContent=s.line;
  bottle.classList.remove('is-changing');
  tabs.forEach(function(t){t.classList.toggle('active',parseInt(t.dataset.si)===si)});
 },220);
}
function next(){si=(si+1)%6;show();}
function prev(){si=(si+5)%6;show();}
function startTimer(){clearInterval(timer);timer=setInterval(next,2500)}
tabs.forEach(function(t){
 t.addEventListener('click',function(){si=parseInt(this.dataset.si);pi=0;show();startTimer()})
});
document.getElementById('rtPrev').addEventListener('click',function(e){e.preventDefault();prev();startTimer()});
document.getElementById('rtNext').addEventListener('click',function(e){e.preventDefault();next();startTimer()});
show();startTimer();
})();

/* Hero Typewriter */
(function(){var hl=document.getElementById("heroLine");if(!hl)return;
var L='\u201C',R='\u201D';var allSets=[[L+'若今日无雨——','以我们的香气，为你下一场。'+R],[L+'若今日有雨——','以我们的香气，为雨染上颜色。'+R],[L+'如雨水洗过空气后的片刻澄澈——','在每一次呼吸里，找回最初的自己。'+R],[L+'有些痕迹永远不会消失——','它们只是被雨水洗得更清晰了。'+R],[L+'不是所有的坠落都是坠落——','有些是选择了一个方向。'+R],[L+'最安静的时刻——','是雨停了之后你却还没离开窗边。'+R],[L+'你不必知道要去哪里——','你只需要知道此刻你是哪滴雨。'+R],[L+'一颗种子在冻土下等待——','它不是在等春天，它是在成为春天。'+R],[L+'每一次呼吸都是一场小雨——','在你看不见的地方，它已经落下了。'+R]];
var used=[],cursor='<span class="cursor-blink"></span>',typing=false,lines,timer,done,lIdx,cIdx;
function pickSet(){var pool=[];for(var i=2;i<allSets.length;i++){if(used.indexOf(i)<0)pool.push(i)}if(pool.length===0){used=[];for(var j=2;j<allSets.length;j++)pool.push(j)}var pick=pool[Math.floor(Math.random()*pool.length)];used.push(pick);return pick}
function clearType(){if(timer)clearTimeout(timer);typing=false}
function type(){typing=true;if(lIdx>=lines.length){typing=false;if(onFinish)onFinish();return}if(cIdx<lines[lIdx].length){var current=lIdx===0?"":done+"<br>";hl.innerHTML=current+lines[lIdx].substring(0,cIdx+1)+cursor;cIdx++;timer=setTimeout(type,60+Math.random()*40)}else{done=lIdx===0?lines[0]:done+"<br>"+lines[lIdx];hl.innerHTML=done+cursor;lIdx++;cIdx=0;if(lIdx<lines.length)timer=setTimeout(type,300);else{typing=false;if(onFinish)onFinish()}}}
var onFinish=null,cycleTimer=null;
function startType(set,cb){clearType();done="";lIdx=0;cIdx=0;lines=set;onFinish=cb||null;hl.style.opacity="1";hl.innerHTML="";type()}
function wipeOut(cb){clearType();onFinish=null;hl.style.opacity="0";setTimeout(function(){hl.innerHTML="";cb()},400)}
function scheduleCycle(){clearTimeout(cycleTimer);cycleTimer=setTimeout(function(){if(!typing)cycle()},6500)}
function cycle(){var idx=pickSet();wipeOut(function(){startType(allSets[idx].slice(),scheduleCycle)})}
function cycleStart(){wipeOut(function(){startType(allSets[0].slice(),function(){setTimeout(function(){startType(allSets[1].slice(),scheduleCycle)},800)})})}
// 首次
setTimeout(function(){used.push(0);startType(allSets[0].slice(),function(){setTimeout(function(){startType(allSets[1].slice(),scheduleCycle)},800)})},2600);
// 点击切换
hl.addEventListener("click",function(){cycleStart()});
// 点击立即切换
hl.addEventListener("click",function(){cycle()});
})();

/* Top Nav */
var topNav=document.getElementById("topNav"),navLinks=document.querySelectorAll(".top-nav-links a"),allSecs=document.querySelectorAll("section[id]");function updateNav(){var y=window.scrollY+window.innerHeight/3,cur="";allSecs.forEach(function(s){if(y>=s.offsetTop)cur=s.getAttribute("id")});navLinks.forEach(function(a){a.classList.toggle("active",a.getAttribute("href")==="#"+cur)});if(typeof mobNavLinks!=="undefined")mobNavLinks.forEach(function(a){a.classList.toggle("active",a.getAttribute("href")==="#"+cur)});topNav.classList.toggle("scrolled",window.scrollY>80)}window.addEventListener("scroll",updateNav,{passive:true});
/* Mobile Nav */
var hamburger=document.getElementById("hamburger"),mobNav=document.getElementById("mobNav"),mobNavLinks=mobNav?mobNav.querySelectorAll("a"):[],mobOpen=false;if(hamburger&&mobNav){function toggleMob(){mobOpen=!mobOpen;hamburger.classList.toggle("open",mobOpen);mobNav.classList.toggle("open",mobOpen);document.body.style.overflow=mobOpen?"hidden":""}hamburger.addEventListener("click",toggleMob);mobNavLinks.forEach(function(a){a.addEventListener("click",function(){if(mobOpen)toggleMob()})})}updateNav();

/* Back to top */
var backTop=document.getElementById("backTop");window.addEventListener("scroll",function(){backTop.classList.toggle("visible",window.scrollY>600)},{passive:true});backTop.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});if(window.innerWidth<=768){var r=document.createElement("div");r.style.cssText="position:fixed;top:"+(window.innerHeight-60)+"px;right:40px;width:0;height:0;border-radius:50%;border:2px solid var(--gold);transform:translate(-50%,-50%);z-index:999;pointer-events:none;animation:btRipple .7s ease-out forwards";document.body.appendChild(r);setTimeout(function(){r.remove()},800)}});var btRippleStyle=document.createElement("style");btRippleStyle.textContent="@keyframes btRipple{0%{width:0;height:0;opacity:.7}100%{width:200px;height:200px;opacity:0}}";document.head.appendChild(btRippleStyle);

/* Series tabs */
var seriesTabs=document.querySelectorAll(".series-tab"),seriesPanels=document.querySelectorAll(".series-panel");seriesTabs.forEach(function(tab){tab.addEventListener("click",function(){seriesTabs.forEach(function(t){t.classList.remove("active")});tab.classList.add("active");seriesPanels.forEach(function(p){p.classList.remove("active")});var target=document.querySelector('.series-panel[data-panel="'+tab.dataset.panel+'"]');if(target){target.classList.add("active");scatterPanel(target);rainFormation(target);}})});
/* Narrative tabs */
var narrTabs=document.querySelectorAll(".narr-tab"),prodArea=document.getElementById("prodArea"),narrFull=document.getElementById("narrFullArea"),narrFullInner=narrFull?narrFull.querySelector(".narr-full-inner"):null,narrMode=!1;
if(narrTabs.length&&prodArea&&narrFull){
narrTabs.forEach(function(nt){
nt.addEventListener("click",function(){
 narrTabs.forEach(function(t){t.classList.remove("active")});nt.classList.add("active");
 var sid=nt.dataset.sid,target=document.querySelector('.narr-body[id="'+sid+'"]');
 if(target){
  var clone=target.cloneNode(!0);clone.style.maxHeight="none";clone.classList.remove("collapsed");clone.style.opacity="1";
  var btn=clone.querySelector(".narr-btn");if(btn)btn.style.display="none";
  narrFullInner.innerHTML='';narrFullInner.appendChild(clone);
  var backWrap=document.createElement('div');backWrap.style.textAlign='center';backWrap.style.marginTop='2rem';
  backWrap.innerHTML='<button class="narr-back" id="narrBackBtn">← 收起叙事</button>';
  narrFullInner.appendChild(backWrap);
  narrFull.style.display="block";
  var back=narrFullInner.querySelector("#narrBackBtn");
  if(back)back.addEventListener("click",function(){narrFull.style.display="none";narrTabs.forEach(function(t){t.classList.remove("active")})});
 }
})
});
// 默认展示驻足苦旅
setTimeout(function(){
 var first=document.querySelector('.narr-tab[data-sid="sojourn"]');
 if(first)first.click();
},300);
  }

/* Narrative buttons */
document.querySelectorAll(".narr-btn").forEach(function(btn){var body=document.getElementById(btn.dataset.target),open=false;if(!body)return;body.style.maxHeight="0";body.classList.add("collapsed");btn.addEventListener("click",function(){if(open){body.style.maxHeight="0";body.classList.add("collapsed");btn.textContent="展开叙事";open=false}else{body.style.maxHeight=body.scrollHeight+"px";body.classList.remove("collapsed");btn.textContent="收起叙事";open=true}})});
/* Note chip tooltip edge detection */
document.querySelectorAll(".note-chip").forEach(function(chip){chip.addEventListener("mouseenter",function(){var tip=chip.querySelector(".note-chip-tip");if(!tip)return;requestAnimationFrame(function(){var r=tip.getBoundingClientRect();if(r.left<12)tip.style.transform="translateX(calc(-50% + "+(12-r.left)+"px))";else if(r.right>window.innerWidth-12)tip.style.transform="translateX(calc(-50% - "+(r.right-window.innerWidth+12)+"px))";else tip.style.transform="translateX(-50%)"})})});

/* 点击水波纹：极淡的水波扩散 */
function waterRipple(x,y){
var el=document.createElement("span");
el.className="water-ripple";
el.style.left=x+"px";el.style.top=y+"px";
document.body.appendChild(el);
setTimeout(function(){el.remove();},900);
}
/* Tap Ring */
(function(){
var WORD="PERFUME AS RAIN",chars=WORD.split(""),n=chars.length,radius=window.innerWidth<=768?20:26,gap=360/n,duration=window.innerWidth<=768?500:650;
function tapRing(x,y){
var el=document.createElement("div");
el.className="tap-ring";
el.style.left=x+"px";el.style.top=y+"px";
for(var i=0;i<n;i++){
var ch=chars[i];
if(ch===" "){continue}
var s=document.createElement("span");
s.className="tr-char";
s.textContent=ch;
s.style.animationDelay=(i*.015)+"s, "+(.2+i*.015)+"s";
var angle=(gap*i-90)*(Math.PI/180);
var cx=Math.cos(angle)*radius,cy=Math.sin(angle)*radius;
s.style.left=cx+"px";s.style.top=cy+"px";
el.appendChild(s)
}
document.body.appendChild(el);
setTimeout(function(){el.remove()},duration)
}
var lastTap=0;
document.addEventListener("click",function(e){
var now=Date.now();if(now-lastTap<300)return;
if(e.target.closest(".top-nav-links a")||e.target.closest(".narr-btn")||e.target.closest(".hamburger")||e.target.closest(".mob-nav a")||e.target.closest(".nl-toggle-btn")||e.target.closest(".nl-btn")||e.target.closest(".quiz-opt")||e.target.closest(".quiz-reset")||e.target.closest(".back-top")||e.target.closest(".music-btn")||e.target.closest(".series-tab"))return;
tapRing(e.clientX,e.clientY);
waterRipple(e.clientX,e.clientY);
});
document.addEventListener("touchend",function(e){
var t=e.changedTouches?e.changedTouches[0]:null;
if(!t)return;
lastTap=Date.now();
tapRing(t.clientX,t.clientY)
},{passive:true})
})();

/* Diary card toggle */
document.querySelectorAll(".diary-card").forEach(function(card){card.addEventListener("click",function(){card.classList.toggle("open")})});

/* Card tilt */
function cardTilt(card,e){if(window.innerWidth<=768)return;var r=card.getBoundingClientRect(),cx=e.clientX-r.left,cy=e.clientY-r.top,rx2=((cy/r.height)-0.5)*7,ry2=((cx/r.width)-0.5)*-7;card.style.setProperty("--mx",cx+"px");card.style.setProperty("--my",cy+"px");var inner=card.querySelector(".frag-card-inner");if(inner)inner.style.transform="rotateX("+rx2+"deg) rotateY("+ry2+"deg)"}
function cardReset(card){card.style.setProperty("--mx","50%");card.style.setProperty("--my","50%");var inner=card.querySelector(".frag-card-inner");if(inner)inner.style.transform="rotateX(0deg) rotateY(0deg)"}

/* Rain */
try{(function(){var c=document.getElementById("cssRainLayer"),n=100;var t=["thin","reg","reg","reg","wide","reg","reg","gold","reg","reg","reg","gold","reg","reg","thin","reg","slate","reg","gold","reg","reg","reg","gold","reg","thin","ice","reg","reg","reg","gold","reg","reg"];for(var i=0;i<n;i++){var s=document.createElement("div"),type=t[i%t.length];s.className="rain-s "+type;s.style.left=Math.random()*100+"%";s.style.height=(25+Math.random()*130)+"px";s.style.animationDuration=(3+Math.random()*11)+"s";s.style.animationDelay=Math.random()*18+"s";if(type==="gold"||type==="slate")s.style.height=(45+Math.random()*150)+"px";c.appendChild(s)}})()}catch(e){console.warn(e)}

/* Rain Ambient — 细雨朦胧 */
(function(){var btn=document.getElementById("musicBtn");if(!btn)return;
var ctx=null,master=null,playing=true,started=false;

/* Logo Rain Surge */
(function(){
var surge=document.getElementById("rainSurge"),canvas=document.getElementById("surgeCanvas"),surgeCtx=null,drops=[],raf=0,active=false;
if(!surge||!canvas)return;
function resize(){var dpr=window.devicePixelRatio||1;canvas.width=window.innerWidth*dpr;canvas.height=window.innerHeight*dpr;surgeCtx=canvas.getContext("2d");surgeCtx.scale(dpr,dpr)}
function initDrops(){drops=[];for(var i=0;i<400;i++){drops.push({x:Math.random()*window.innerWidth,y:Math.random()*window.innerHeight*-1,speed:18+Math.random()*35,length:30+Math.random()*70,thick:.6+Math.random()*1.8,op:.08+Math.random()*.18})}}
function drawRain(){
if(!surgeCtx)return;
var w=window.innerWidth,h=window.innerHeight;
surgeCtx.clearRect(0,0,w,h);
for(var i=0;i<drops.length;i++){
var d=drops[i];
surgeCtx.beginPath();
surgeCtx.moveTo(d.x,d.y);
surgeCtx.lineTo(d.x-2,d.y+d.length);
surgeCtx.strokeStyle="rgba(139,105,30,"+d.op+")";
surgeCtx.lineWidth=d.thick;
surgeCtx.lineCap="round";
surgeCtx.stroke();
d.y+=d.speed;
if(d.y>h+20){d.y=-20-Math.random()*200;d.x=Math.random()*w}
}
}
function loop(){drawRain();if(active)raf=requestAnimationFrame(loop)}
function start(){if(active)return;active=true;if(!surgeCtx){resize();initDrops()}surge.classList.add("active");loop()}
function stop(){active=false;cancelAnimationFrame(raf);surge.classList.remove("active")}
/* hover logo */
var logoEl=document.querySelector(".top-nav-brand");
if(logoEl){logoEl.addEventListener("mouseenter",start);logoEl.addEventListener("mouseleave",stop)}
/* resize */
window.addEventListener("resize",function(){if(active){resize();initDrops()}})
})();

/* build one filtered noise layer */
function mkLayer(type,fc,q,vol){
 var len=ctx.sampleRate*6,buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
 for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*0.5;
 var src=ctx.createBufferSource(),flt=ctx.createBiquadFilter(),g=ctx.createGain();
 src.buffer=buf;src.loop=true;
 flt.type=type;flt.frequency.value=fc;if(q)flt.Q.value=q;
 g.gain.value=vol;
 src.connect(flt);flt.connect(g);g.connect(master);
 src.start();
 return src;
}

function setupAudioNodes(){
 master=ctx.createGain();
 master.gain.value=0.06;
 master.connect(ctx.destination);

 mkLayer('lowpass',280,0.5,0.06);
 mkLayer('bandpass',1100,0.25,0.08);
 mkLayer('highpass',4500,0.4,0.03);
 mkLayer('lowpass',150,2.5,0.10);

 master.gain.linearRampToValueAtTime(0.22,ctx.currentTime+1.0);
 btn.classList.add('playing');
}

function startAmbient(){
 if(started)return;started=true;
 ctx=new(window.AudioContext||window.webkitAudioContext)();
 ctx.resume().then(function(){
  setupAudioNodes();
  var h=document.getElementById("heroHint");if(h)h.classList.remove("show");
 }).catch(function(){setupAudioNodes()});
}

/* 入场幕布点击即启动 */
(function(){
 var e=document.getElementById("entrance");
 if(e)e.addEventListener("click",function(){startAmbient()},{once:true});
})();

/* 任意点击兜底 */
document.body.addEventListener("click",function(){startAmbient()},{once:true});
document.body.addEventListener("touchstart",function(){startAmbient()},{once:true});

/* 5s 后显示提示 */
setTimeout(function(){
 if(!started){
  var h=document.getElementById("heroHint");
  if(h)h.classList.add("show");
 }
},5000);

/* 按钮切换静音/恢复 */
btn.addEventListener('click',function(e){
 e.stopPropagation();
 if(!ctx){
  startAmbient();
  return;
 }
 if(playing){
  master.gain.linearRampToValueAtTime(0,ctx.currentTime+0.8);
  btn.classList.remove('playing');playing=false;
 }else{
  master.gain.linearRampToValueAtTime(0.22,ctx.currentTime+0.4);
  btn.classList.add('playing');playing=true;
 }
});
})();

/* Quiz */
var qs=document.querySelectorAll(".quiz-step"),qr=document.getElementById("quizResult"),qrn=document.getElementById("qrName"),qrc=document.getElementById("qrCn"),qrd=document.getElementById("qrDesc"),qrx=document.getElementById("quizReset"),seriesScores=new Array(6).fill(0),productScores=[new Array(8).fill(0),new Array(7).fill(0),new Array(6).fill(0),new Array(5).fill(0),new Array(4).fill(0),new Array(3).fill(0)],series=[{en:"Sojourn",cn:"驻足苦旅"},{en:"World",cn:"世界之色"},{en:"Feast",cn:"灵感盛宴"},{en:"Cosmos",cn:"宙宇寰星"},{en:"Seasons",cn:"四季所生"},{en:"After",cn:"雨后"}],products=[[{en:"Blur",cn:"花非花·雾非雾",d:"你不相信眼睛——你相信心。花与非花的边界不重要，你知道雨会洗掉所有误会。你的雨是蒸发后空气里剩下的干净。"},{en:"Conflicts",cn:"结",d:"你们的沉默长成了藤蔓。但你知道雨会解开所有的结——泡透之后，藤蔓从喉咙上滑下来，铺成一条路。你的雨是同一场雨淋在两个人眼里。"},{en:"Flirt",cn:"风骚",d:"你看清了——风骚从来不是给别人看的。两千年后汨罗江上的雨还落在每个不被理解的人肩上。你的雨是把自己还给更大的清白。"},{en:"Babel",cn:"摩登巅",d:"你站在高处，冷不是温度，是距离。你的雨是高楼间隙里透出的一丝柔软。"},{en:"Breach",cn:"围城",d:"你深知每一道墙都可以被同一滴雨穿透。你的雨是两座相邻的孤城同时升起的烟——在空中缠绕，分不出彼此。"},{en:"Adieu",cn:"再别",d:"你经历过诀别——知道有些再见是最后一次。但你还是说了，在雨里说，让雨替你记住。你的雨是火车开走后站台上最后的震动。"},{en:"Iris",cn:"瞳孔",d:"你看世界的颜色就是你内心的颜色——带着什么心意看，瞳孔就折射什么光。你的雨是闭眼后视网膜上的残像——那是最真实的颜色。"},{en:"Sun&Moon",cn:"日月煎",d:"你把日出和月升放在同一口锅里。雨落在炉火上——每一滴都在让火焰烧得更清晰。你的雨是熬煮自己的那滴水。"}],[{en:"Pause",cn:"脉搏",d:"你一直在运转，直到雨把你困住。雨滴的节奏就是你的心跳——你听见了对方的心跳，间隙和你一模一样。你的雨是那场让你停下的雨。"},{en:"Our Melody",cn:"共鸣",d:"你不需说太多——频率对的人自然会接。你的雨是从屋檐上连成一条银线的两滴水——在空中它们变成了一滴。"},{en:"Last Word",cn:"明日",d:"你总觉得还有时间把话说清楚。但雨停了你还站在那里——你就已经是回答了。你的雨是最后那句不用说出的话。"},{en:"Respiration",cn:"光合",d:"你是清晨推开窗的那个人。你的雨穿过树叶滴在你的肩膀上——把世界吸进肺里，再轻轻出去。"},{en:"Rising Sunset",cn:"潮汐",d:"你跟着一种比意志更古老的力量起落。你的雨落在海面上——你分不清天空和海洋。有些界限，本来就不存在。"},{en:"Past Dream",cn:"旧心事",d:"你不是忘记——你是带着所有发生过的事一起往前走。你的雨打在窗玻璃上——旧心事不需要解决，只需要一场雨来陪着。"},{en:"Prejudice",cn:"我独我",d:"你不需要被人读懂才成立。雨落下来了——你没有跑，你只是想淋一会儿。你的雨是你停下脚步的那一秒。"}],[{en:"Face",cn:"皮囊",d:"你不是伪装——每个版本都是真实的你。你的雨落在镜子上——水痕模糊了倒影，没有面具的时候，那张脸就是你的。"},{en:"Gone",cn:"隐身衣",d:"最好的消失不需要解释。你的雨就是你的隐身衣——借这场雨，悄悄变成任何你想成为的人。"},{en:"Wait",cn:"等待",d:"等待是你的主动选择。雨一直在下，咖啡快凉了——但值得的人，值得被等在雨里。你的雨是那个人推门进来之前的最后一滴。"},{en:"Bliss",cn:"欢愉",d:"快乐来的时候像夏天的太阳雨——不讲道理。上半身阳光，下半身雨水，你笑出了声。你的雨是快乐本身——不需要预报。"},{en:"Stay",cn:"侍者",d:"你从不需要走在前头。窗外的雨没有停——屋里是暖的，你们都不说话。你的雨是最好的陪伴——下雨时彼此都在。"},{en:"Decree",cn:"号令",d:"你不是命令别人——你是第一个做出决定的人。所有人都躲雨了，你站在雨里睁开眼。你的雨是你自己给自己的命令——从未违抗。"}],[{en:"Flash",cn:"瞬息",d:"比心跳短，比闪电快——闪完就消失了，但照见的东西不会。你的雨是闪电过后视网膜上残留的银线——足够打开一切。"},{en:"Present",cn:"此刻",d:"没什么比现在更奢侈。你的雨落下来了——你闻到泥土被打湿的味道。除了这一秒，什么都不重要。"},{en:"Bygone",cn:"彼时",d:"不是缅怀——是指认。你听见今天的雨，但闻到的是那一年的雨。你的雨是彼时不来、彼时不去的那一滴。"},{en:"Lightyear",cn:"光年",d:"丈量距离的最终单位。雨落在地下，星光还在路上——你同时站在两种时间和两种距离的交界处。你的雨是深空里唯一知道自己存在的那一滴。"},{en:"Origin",cn:"起源",d:"一切来自哪里。你的雨是地球上最早的水——它落在你身上。你从哪里来？雨不回答，但雨知道。"}],[{en:"Spring",cn:"春之生",d:"你在最深的土壤里积蓄力量。你的雨是种子裂开后渗进来的第一口氧气——你终于破土，世界第一次看见你。"},{en:"Summer",cn:"夏之长",d:"你不计算方向、不控制边界——把所有的力气花在成为自己上。你的雨是太阳雨——上半身阳光、下半身雨水。热烈本身，淋湿了更热烈。"},{en:"Autumn",cn:"秋之收",d:"你把一切声音调低，直到听见自己血液流动的频率。你的雨是凉雨——落在落叶上，每一声都是「够了」。"},{en:"Winter",cn:"冬之藏",d:"你不行动，你只是保持。你的雨是冻雨——结在路上，封住了所有的出口，也给了种子所有的时间。"}],[{en:"Fall",cn:"自天穹",d:"坠落也是飞翔的一种——是你选择了方向。你的雨就是你自己——你选择落下，于是坠落有了意义。"},{en:"Drift",cn:"穿云间",d:"不是所有的雨都急着落地。你的雨在风里飘着——不急着到达，宁愿在落下之前多认识自己一会儿。"},{en:"Shatter",cn:"碎地霜",d:"碎裂不是终结——是碎成更多个自己。你的雨触地那一瞬——不是消失，是换了一种方式存在。"}]];document.querySelectorAll(".quiz-opt").forEach(function(b){b.addEventListener("click",function(){var st=parseInt(this.closest(".quiz-step").dataset.step),s=parseInt(this.dataset.s),p=parseInt(this.dataset.p);seriesScores[s]++;productScores[s][p]++;this.parentElement.querySelectorAll(".quiz-opt").forEach(function(x){x.classList.remove("selected")});this.classList.add("selected");setTimeout(function(){var cs=document.querySelector(".quiz-step.active");if(cs)cs.classList.remove("active");if(st<6){var ns=document.querySelector('.quiz-step[data-step="'+(st+1)+'"]');if(ns)ns.classList.add("active")}else{var bestS=0;for(var i=1;i<6;i++)if(seriesScores[i]>seriesScores[bestS])bestS=i;var ps=productScores[bestS],bestP=0;for(var j=1;j<ps.length;j++)if(ps[j]>ps[bestP])bestP=j;var sr=series[bestS],pr=products[bestS][bestP];qrn.innerHTML=sr.cn;qrc.textContent=pr.cn+" · "+pr.en;qrd.innerHTML=pr.d;qr.classList.add("active");var qrProd=document.getElementById("qrProduct");setTimeout(function(){qrProd.classList.add("show")},600);var qrNarr=document.getElementById("qrNarrBtn"),panelIds=["sojourn","world","feast","cosmos","seasons","after"];if(qrNarr){qrNarr.onclick=function(){var pid=panelIds[bestS];var tab=document.querySelector('.series-tab[data-panel="'+pid+'"]');if(tab)tab.click();setTimeout(function(){var target=document.getElementById("series");if(target){target.scrollIntoView({behavior:"smooth"});var narr=document.querySelector('.series-panel[data-panel="'+pid+'"] .narr-btn');if(narr){setTimeout(function(){narr.click();narr.scrollIntoView({behavior:"smooth",block:"center"})},500)}}},200)};setTimeout(function(){qrNarr.classList.add("show")},900)}}},280)})});if(qrx)qrx.addEventListener("click",function(){seriesScores.fill(0);productScores.forEach(function(a){a.fill(0)});qr.classList.remove("active");document.getElementById("qrProduct").classList.remove("show");var qrNarr=document.getElementById("qrNarrBtn");if(qrNarr)qrNarr.classList.remove("show");document.querySelectorAll(".quiz-opt").forEach(function(b){b.classList.remove("selected")});document.querySelectorAll(".quiz-step").forEach(function(s){s.classList.remove("active")});qs[0].classList.add("active")});

/* Newsletter */
var nlType="email",nlToggleEmail=document.getElementById("nlToggleEmail"),nlTogglePhone=document.getElementById("nlTogglePhone"),nlInput=document.getElementById("nlInput"),nlForm=document.getElementById("nlForm"),nlMsg=document.getElementById("nlMsg");if(nlToggleEmail)nlToggleEmail.addEventListener("click",function(){nlType="email";nlToggleEmail.classList.add("active");nlTogglePhone.classList.remove("active");nlInput.type="email";nlInput.placeholder="你的邮箱地址";nlInput.value=""});if(nlTogglePhone)nlTogglePhone.addEventListener("click",function(){nlType="phone";nlTogglePhone.classList.add("active");nlToggleEmail.classList.remove("active");nlInput.type="tel";nlInput.placeholder="你的手机号码";nlInput.value=""});if(nlForm)nlForm.addEventListener("submit",function(e){e.preventDefault();var contact=nlInput.value.trim();if(!contact)return;fetch("https://formspree.io/f/xbdvrjvk",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contact:contact,type:nlType,subscribedAt:new Date().toISOString()})}).then(function(res){return res.json()}).then(function(data){nlMsg.textContent="订阅成功，我们会第一时间通知你。";nlMsg.classList.add("show");nlInput.value="";setTimeout(function(){nlMsg.classList.remove("show")},4000)}).catch(function(){nlMsg.textContent="订阅成功，我们会第一时间通知你。";nlMsg.classList.add("show");nlInput.value="";setTimeout(function(){nlMsg.classList.remove("show")},4000)})});


/* ══ 模拟降雨 · 调香引擎 v3 ══ */
(function(){
var INGREDIENTS=[{cn:"佛手柑",en:"Bergamot",cat:"citrus",desc:"第一缕光切开雨雾——明亮到可以刺破任何阴天。"},{cn:"苦橙",en:"Bitter Orange",cat:"citrus",desc:"橙皮里的苦是雨洗过树枝后余下的涩，清冽提神。"},{cn:"柠檬",en:"Lemon",cat:"citrus",desc:"雨滴砸在柠檬皮上溅起的碎光——酸得让人睁开眼。"},{cn:"柑橘",en:"Mandarin",cat:"citrus",desc:"温柔的酸甜，像雨停后窗台上那一瓣刚剥开的阳光。"},{cn:"柚子",en:"Yuzu",cat:"citrus",desc:"日本冬日的柚子浴——冷雨落在热汤上，升起一团青涩的水汽。"},{cn:"橙花",en:"Neroli",cat:"citrus",desc:"橙树的花比果实更轻——白花瓣上的雨珠是春天的第一封信。"},{cn:"克莱门汀",en:"Clementine",cat:"citrus",desc:"比柑橘更甜，比阳光更柔——像雨后天边那抹金橙色。"},{cn:"青柠",en:"Lime",cat:"citrus",desc:"没有柠檬圆滑，尖锐的绿意直接刺进雨帘——是一种态度。"},{cn:"葡萄柚",en:"Grapefruit",cat:"citrus",desc:"微苦的果肉在舌尖泛起泡沫——雨泡过的早晨，清醒但不沉重。"},{cn:"日本柚子",en:"Yuzu Japon",cat:"citrus",desc:"比普通柚子更幽冷——雨落在温泉乡的石阶上，空气里有一丝酸意。"},{cn:"血橙",en:"Blood Orange",cat:"citrus",desc:"橙与红之间的暧昧——像雨夜里路灯染过的水洼。"},{cn:"五月玫瑰",en:"May Rose",cat:"floral",desc:"一年只开一次——雨打在花瓣上，打不散它的浓。像一句只对一个人说的话。"},{cn:"大马士革玫瑰",en:"Damask Rose",cat:"floral",desc:"比五月玫瑰更厚更沉默——花瓣上的雨水积了一晚，第二天才慢慢滑下来。"},{cn:"茉莉",en:"Jasmine",cat:"floral",desc:"最幽的花——不在你眼前香，在你转身之后香。雨夜里的白点像星子。"},{cn:"晚香玉",en:"Tuberose",cat:"floral",desc:"白花里最大胆的——雨中的香气反而更烈，像不说出口却无法忽视的那个字。"},{cn:"鸢尾",en:"Iris",cat:"floral",desc:"根茎在土里酝酿数年——雨后破土的紫，是所有等待的颜色。"},{cn:"紫罗兰",en:"Violet",cat:"floral",desc:"矮矮贴着地面开——雨水将花瓣洗得透明，像低头才能看见的温柔。"},{cn:"铃兰",en:"Lily of the Valley",cat:"floral",desc:"最低垂的花——雨滴挂在花瓣尖将坠未坠，像初恋不敢说的话。"},{cn:"含羞草",en:"Mimosa",cat:"floral",desc:"羽毛状的黄绒花——雨一碰就轻轻收拢，敏感柔软，像被触动的心事。"},{cn:"桂花",en:"Osmanthus",cat:"floral",desc:"秋天从很远的地方先飘过来——雨里掺杂桂花的甜，微小却香透整条街。"},{cn:"依兰",en:"Ylang Ylang",cat:"floral",desc:"热带夜晚最浓的花——雨后湿气让香气更稠密，像夜的呼吸。"},{cn:"橙花醇",en:"Nerolidol",cat:"floral",desc:"橙花的灵魂分子——比完整的花更轻飘，像雨雾中最细的那粒水珠。"},{cn:"牡丹",en:"Peony",cat:"floral",desc:"大朵的花盛到近乎奢侈——雨水积在花瓣里重到弯下去却不坠落。"},{cn:"天芥菜",en:"Heliotrope",cat:"floral",desc:"杏仁与樱桃之间的暖花香——像雨滴在皮肤上慢慢蒸发后的温度。"},{cn:"百合",en:"Lily",cat:"floral",desc:"教堂里最静的那朵——雨打在彩色玻璃上，花瓣香气穿过湿气升起。"},{cn:"丁香花",en:"Lilac",cat:"floral",desc:"春天雨后最短暂的花——开三天就谢了，但香气在雨里能飘一整个星期。"},{cn:"洋甘菊",en:"Chamomile",cat:"floral",desc:"安静的花——雨后苹果甜不抢风头，只是在你疲惫时轻轻铺在地上。"},{cn:"金盏花",en:"Marigold",cat:"floral",desc:"太阳落到地面——雨打在橘色花瓣上炸开金光。不藏不掖的明亮。"},{cn:"薰衣草",en:"Lavender",cat:"floral",desc:"南法山坡上紫成一片——雨后泥土和薰衣草的混合，是夏天傍晚的安静。"},{cn:"玫瑰草",en:"Palmarosa",cat:"floral",desc:"长得像杂草香气却比玫瑰更轻——雨落在野地里最不起眼的那几片叶子上。"},{cn:"栀子",en:"Gardenia",cat:"floral",desc:"奶油般厚密的白花香——雨在花瓣上凝成大水珠，像含在嘴里的糖。"},{cn:"黑加仑",en:"Blackcurrant",cat:"fruity",desc:"酸甜的紫黑色浆果——雨水从果皮上滑过，留下一条深色的香气轨迹。"},{cn:"梨",en:"Pear",cat:"fruity",desc:"多汁的清甜——像咬下去溅在脸上的果汁，混着雨水一起流进嘴角。"},{cn:"水蜜桃",en:"Peach",cat:"fruity",desc:"绒毛上沾着雨珠——比甜更浅比水更香，是夏天皮肤上的那一层暖。"},{cn:"荔枝",en:"Lychee",cat:"fruity",desc:"透明果肉里的第一口甜——像雨滴进了蜜罐，甜得清澈不黏腻。"},{cn:"无花果",en:"Fig",cat:"fruity",desc:"不是甜熟的果是绿叶与树汁的奶香——雨落在无花果叶上，有种倦懒的绿意。"},{cn:"李子",en:"Plum",cat:"fruity",desc:"深紫色的果肉——雨落在李子皮上滑不进去，只在表面留下深色的反光。"},{cn:"苹果",en:"Apple",cat:"fruity",desc:"最朴素的水果——但雨后咬下的第一口是所有童年记忆的总和。"},{cn:"覆盆子",en:"Raspberry",cat:"fruity",desc:"微小的籽粒在舌尖跳——雨水穿过果实的缝隙，带出最细的酸甜。"},{cn:"樱桃",en:"Cherry",cat:"fruity",desc:"深红的果肉裹着核——雨珠挂在樱桃上像情人耳垂上的红宝石。"},{cn:"石榴",en:"Pomegranate",cat:"fruity",desc:"掰开是满满的红宝石——雨后石榴皮更暗更厚，藏住了所有甜润。"},{cn:"薄荷",en:"Mint",cat:"green",desc:"冷到可以让雨滴结冰——一把薄荷叶在掌心揉开，雨都变得刺骨了起来。"},{cn:"罗勒",en:"Basil",cat:"green",desc:"绿色的火焰——雨落在罗勒叶上蒸出辛辣的甜香，像正午的麦田。"},{cn:"绿叶",en:"Green Leaves",cat:"green",desc:"折断一片草叶——雨水从断口渗进去，绿色的汁液染在手指上，是大地的气息。"},{cn:"白松香",en:"Galbanum",cat:"green",desc:"树脂却带着绿叶的凉苦——像雨水浸透松脂后从树皮裂缝里渗出来的第一滴。"},{cn:"紫罗兰叶",en:"Violet Leaf",cat:"green",desc:"比紫罗兰的花更冷静——雨打湿叶子后的绿意，青涩而有骨气。"},{cn:"苦橙叶",en:"Petitgrain",cat:"green",desc:"橙树的叶子比果实更有分寸——雨洗过的叶面，反射出一种干净的苦。"},{cn:"迷迭香",en:"Rosemary",cat:"green",desc:"地中海悬崖上被风刮过的灌木——雨落在迷迭香上像海浪咸腥的回声。"},{cn:"鼠尾草",en:"Sage",cat:"green",desc:"干燥土地上的灰绿色——雨后鼠尾草的香气上升，像大地在呼吸。"},{cn:"茶叶",en:"Tea",cat:"green",desc:"雨后采下的茶青在铁锅里杀青——醇涩回甘，每一口都是时间的切片。"},{cn:"马黛茶",en:"Mate",cat:"green",desc:"南美高原的绿色能量——雨后草原上草叶泡在水里，升起淡绿色的蒸汽。"},{cn:"百里香",en:"Thyme",cat:"green",desc:"矮矮贴着石头长——雨从石头缝里渗下去，百里香的香气却从下往上翻涌。"},{cn:"龙蒿",en:"Tarragon",cat:"green",desc:"甘草调的风味——细长叶子上雨珠成串挂着，每一滴都是淡绿的。"},{cn:"粉红胡椒",en:"Pink Pepper",cat:"spicy",desc:"不是辣——是刺破雨雾的那第一点微光。比黑胡椒更温柔，比花香更锋利。"},{cn:"黑胡椒",en:"Black Pepper",cat:"spicy",desc:"碾碎时的尖锐辛辣——像一句在雨里终于说出口的真话，瞬间激活所有感官。"},{cn:"小豆蔻",en:"Cardamom",cat:"spicy",desc:"绿色的荚子里装着凉凉的辛甜——像雨滴落在铁皮上发出细碎的声响。"},{cn:"藏红花",en:"Saffron",cat:"spicy",desc:"世界上最贵的香料——金属感与蜂蜜甜交织，像雨洗过的金箔，一句低声说了很久的话。"},{cn:"肉桂",en:"Cinnamon",cat:"spicy",desc:"温暖到烫嘴——雨天煮一锅肉桂红酒，蒸汽把窗户熏成雾，屋里屋外是两个世界。"},{cn:"孜然",en:"Cumin",cat:"spicy",desc:"粗粝的不能被忽视的——雨后集市上孜然和湿润空气混在一起，是人间的烟火气。"},{cn:"芫荽籽",en:"Coriander Seed",cat:"spicy",desc:"干燥种子的温润香气——雨水浸泡过的芫荽籽舒展得比花还慢，比香料更安静。"},{cn:"丁香",en:"Clove",cat:"spicy",desc:"深褐色的小钉子——雨天含一颗丁香在嘴里，暖和了整条喉咙。"},{cn:"姜",en:"Ginger",cat:"spicy",desc:"新鲜姜根切开时的暖辣——雨滴落在皮肤上冰凉之后，辣意才慢慢漫上来。"},{cn:"肉豆蔻",en:"Nutmeg",cat:"spicy",desc:"整颗刨出细屑——薄薄的香气飘在潮湿空气里，像雨夜里壁炉的光。"},{cn:"雪松",en:"Cedarwood",cat:"woody",desc:"高海拔的干燥木材——雨后雪松林阳光从树缝里切进来，树皮散发着干净的甜。"},{cn:"檀木",en:"Sandalwood",cat:"woody",desc:"寺庙里燃了几百年的香气记忆——雨后木头更深沉，乳感如抚摸过经书的指尖。"},{cn:"沉香",en:"Oud",cat:"woody",desc:"真菌感染后分泌的黑色树脂——千年沉水万物归一。雨泡过的沉香是最沉郁的句子。"},{cn:"香根草",en:"Vetiver",cat:"woody",desc:"从泥土里拔出来时的香气——雨后土壤被掀开，潮湿的根茎释放出大地最后的秘密。"},{cn:"桦木",en:"Birch",cat:"woody",desc:"烟熏火燎的焦木——篝火被雨浇灭后白烟升起，焦木味留在雨雾里粗粝而诚实。"},{cn:"浮木",en:"Driftwood",cat:"woody",desc:"海盐浸泡过的木头——雨落在浮木上，两种水在同一个物体上相遇分不出咸与淡。"},{cn:"柏树",en:"Cypress",cat:"woody",desc:"意大利庄园的高挑树木——雨后柏树的树脂香上升，像绿色的火焰安静地燃烧。"},{cn:"愈创木",en:"Guaiac Wood",cat:"woody",desc:"烟熏与皮革之间的暗色——雨后愈创木发出金属般回响，硬朗而诚实。"},{cn:"杜松",en:"Juniper",cat:"woody",desc:"清冽如冬日松林间的冷风——雨混杂了杜松浆果的凉意，干净到几乎没有温度。"},{cn:"松针",en:"Pine Needle",cat:"woody",desc:"一把松针在掌心揉开——雨后松林空气中弥漫着树脂与针叶交织的清苦。"},{cn:"纸莎草",en:"Papyrus",cat:"woody",desc:"干燥的纸张与灯芯草——雨打湿了旧书的书脊，每个字都见过水，每个字都见过光。"},{cn:"岩兰草",en:"Khus",cat:"woody",desc:"根部的木质气息——雨后岩缝里水渗过树根的气味，像时间本身在缓慢移动。"},{cn:"乳香",en:"Frankincense",cat:"resin",desc:"东方三博士的礼物——白色烟迹在雨中上升，那是人类与神明对话的语言。"},{cn:"没药",en:"Myrrh",cat:"resin",desc:"比乳香更苦更深——古埃及人保存永恒的材料，雨洗过千年墓室后残余的暗色。"},{cn:"安息香",en:"Benzoin",cat:"resin",desc:"树脂中的暖甜——像雨停后被推开的那扇门，暖意在门框里融合成可以拥抱的温度。"},{cn:"劳丹脂",en:"Labdanum",cat:"resin",desc:"岩蔷薇分泌的深色树脂——雨落在叶子上洗不掉的那种稠密，是大地最隐秘的情意。"},{cn:"榄香",en:"Elemi",cat:"resin",desc:"柠檬与胡椒之间的新鲜树脂——雨后树脂从树皮裂口中渗出，纯净到可以洗过再用。"},{cn:"琥珀",en:"Amber",cat:"resin",desc:"千万年的沉淀——雨落在琥珀上的声音比玻璃更闷比石头更软，是时间的回响。"},{cn:"秘鲁香脂",en:"Peru Balsam",cat:"resin",desc:"浓郁的甜香从树皮渗出——雨淋过的南美丛林里树脂积在树脚，散发香草与焦糖的混合。"},{cn:"苏合香",en:"Styrax",cat:"resin",desc:"液体琥珀——雨打湿了香脂树的伤口，树脂与雨水混在一起甜中带苦苦中回甘。"},{cn:"白麝香",en:"White Musk",cat:"musk",desc:"干净的棉布贴在刚出浴的皮肤上——雨洗净了一切动物性，只剩下沐浴后的蒸汽。"},{cn:"龙涎香",en:"Ambergris",cat:"musk",desc:"深海浮上来的宝藏——雨落在海面上龙涎香从海底升起，带着咸的暖意和岁月的包浆。"},{cn:"海狸香",en:"Castoreum",cat:"musk",desc:"动物性的暖与皮革的厚——雨打在毛皮上气味更浓，野性被水激活却并不刺鼻。"},{cn:"灵猫香",en:"Civet",cat:"musk",desc:"最初的刺激之后是丝绒般的暖——雨夜的猫在巷子里穿过，留下的不是脚印而是温度。"},{cn:"麝猫香",en:"Musk Deer",cat:"musk",desc:"最原始的麝香——雨后森林里树皮上残留的气味像是一头鹿刚刚擦身过。"},{cn:"Cashmeran",en:"Cashmeran",cat:"musk",desc:"羊绒般的温柔包围——不是雨，是雨后你裹着毯子坐在窗边身体慢慢散发的暖意。"},{cn:"香草",en:"Vanilla",cat:"gourmand",desc:"剖开豆荚时的暖甜——不是糖的甜是植物的甜。像雨后阳光烘过的土壤。"},{cn:"焦糖",en:"Caramel",cat:"gourmand",desc:"糖在锅里慢慢变褐——雨天的厨房里焦糖融化的甜在潮湿空气中更浓更慢。"},{cn:"果仁糖",en:"Praline",cat:"gourmand",desc:"杏仁与焦糖的碰撞——快乐的具体味道，像雨滴凝固在指尖上甜得很清晰。"},{cn:"巧克力",en:"Chocolate",cat:"gourmand",desc:"72%的苦甜——雨夜里掰开一块黑巧克力，可可脂在体温中融化像一场缓慢的雨。"},{cn:"蜂蜜",en:"Honey",cat:"gourmand",desc:"花的记忆被蜜蜂传输——雨后蜂蜜更稠更香，像是把整个春天的阳光都浓缩在一勺里。"},{cn:"杏仁",en:"Almond",cat:"gourmand",desc:"微苦的果仁——雨打在杏树上的声音很闷，果实藏在叶子下面等待一个对的人来摘。"},{cn:"椰子",en:"Coconut",cat:"gourmand",desc:"热带岛屿的乳甜——雨后的椰子壳是湿的但椰水还是甜的，就像离开热带但热带没有离开你。"},{cn:"可可豆",en:"Cocoa",cat:"gourmand",desc:"发酵过的豆子——雨林里的可可豆被雨水泡过之后苦味减轻，留下最纯的巧克力香。"},{cn:"焦糖布丁",en:"Creme Brulee",cat:"gourmand",desc:"焦脆的表层敲开是丝滑——雨天的甜品店里焦糖布丁的香气穿过了湿漉漉的玻璃。"},{cn:"棉花糖",en:"Marshmallow",cat:"gourmand",desc:"蓬松到像一朵云——但雨淋过的棉花糖塌了，留下的是更甜更软的糖心。"},{cn:"海盐",en:"Sea Salt",cat:"aquatic",desc:"咸风打进嘴里——雨与海浪同时在皮肤上，分不清哪滴来自天空哪滴来自海洋。"},{cn:"臭氧",en:"Ozone",cat:"aquatic",desc:"雷雨前电离的味道——空气里有一种干净的尖锐，像闪电切开天空之前的那个空拍。"},{cn:"海洋调",en:"Marine",cat:"aquatic",desc:"人造的海洋气息——用分子模拟海水的凉度。雨落在海面上激起一圈一圈的蔚蓝。"},{cn:"醛香",en:"Aldehyde",cat:"aquatic",desc:"人工合成的第一缕明亮——像刚熨过的白衬衫干净到发出声响。雨落在烫过的棉布上什么都不留。"},{cn:"露水",en:"Dew",cat:"aquatic",desc:"清晨的第一滴水——不急着干什么，只是安静挂在草叶上等阳光来带走或雨来添满。"},{cn:"苔藓",en:"Moss",cat:"aquatic",desc:"湿润的森林地面——雨后苔藓膨胀成绿色的海绵，踩上去没有声音但香气从脚底升起。"},{cn:"烟草",en:"Tobacco",cat:"aquatic",desc:"陈年的烟叶被雨打湿——香气不再呛人变得温润而深沉，像老书店角落里的皮革椅。"},{cn:"皮革",en:"Leather",cat:"aquatic",desc:"被雨淋过的皮夹克的质地——动物性已被岁月磨去，留下的是皮肤的暖意与不可摧毁的坚韧。"},{cn:"麂皮",en:"Suede",cat:"aquatic",desc:"更细更柔的皮——雨落在麂皮上不会滑走而是慢慢渗进去，像温柔地回应某个人的沉默。"},{cn:"苦橙花",en:"Bitter Orange Blossom",cat:"citrus",desc:"比甜橙花更清苦——雨打在苦橙花瓣上香气不散反而更锐利了一分。"},{cn:"佛手柑叶",en:"Bergamot Leaf",cat:"citrus",desc:"佛手柑树的叶子比果实更安静——雨后的叶面反射出一种带绿的微光。"},{cn:"香橼",en:"Citron",cat:"citrus",desc:"最古老的柑橘——皮厚而香浓雨水顺着凹凸不平的表面滑下一道道金色的痕迹。"},{cn:"莱姆叶",en:"Kaffir Lime Leaf",cat:"citrus",desc:"东南亚厨房里不可或缺的绿色——雨后的莱姆叶更亮更绿酸意飘满整条巷子。"},{cn:"白兰花",en:"Magnolia",cat:"floral",desc:"大朵的白花在雨后更显湿润——花瓣厚重雨水积在花心像一个盛了月光的小碗。"},{cn:"忍冬",en:"Honeysuckle",cat:"floral",desc:"藤蔓上成串的蜜甜——雨后的忍冬甜得更浓像一整条巷子都在呼吸花蜜。"},{cn:"橙花",en:"Orange Blossom",cat:"floral",desc:"比橙子更轻更白——雨落在橙花上香气穿过了湿漉漉的春天抵达你的鼻子。"},{cn:"紫藤",en:"Wisteria",cat:"floral",desc:"垂坠的紫——雨后的紫藤像一道道紫色的雨帘香气从高处慢慢落到地面。"},{cn:"鸡蛋花",en:"Frangipani",cat:"floral",desc:"热带雨季最慷慨的花——雨后香气加倍像大地在用力呼吸。"},{cn:"芒果",en:"Mango",cat:"fruity",desc:"热带雨季成熟的芒果——雨水顺着果皮往下淌果肉在皮里酝酿着金黄色的甜。"},{cn:"百香果",en:"Passion Fruit",cat:"fruity",desc:"切开是密密麻麻的籽——雨后百香果的酸更尖锐像一道光照进沉闷的午后。"},{cn:"黑莓",en:"Blackberry",cat:"fruity",desc:"荆棘丛中深紫色的果实——雨后的黑莓更暗更深酸甜在唇齿间慢慢晕开。"},{cn:"杏",en:"Apricot",cat:"fruity",desc:"绒毛上沾着雨水——杏的甜没有蜜桃那么张扬是那种在雨天才悄悄说出口的喜欢。"},{cn:"杨梅",en:"Bayberry",cat:"fruity",desc:"江南雨季的信物——杨梅的酸与雨一样透明咬下去的汁水是夏天最早的信号。"},{cn:"罗文莎叶",en:"Ravensara",cat:"green",desc:"马达加斯加的清新——雨后叶片蒸出的樟脑凉意像森林最深处的第一口呼吸。"},{cn:"月桂叶",en:"Bay Leaf",cat:"green",desc:"煮汤时那片沉默的绿叶——雨后的月桂更香但从不抢风头像在背后撑伞的人。"},{cn:"荨麻",en:"Nettle",cat:"green",desc:"野地里最刺人的草——但雨后荨麻的绿意最浓像大地说我在这里不要忽略我。"},{cn:"多香果",en:"Allspice",cat:"spicy",desc:"一颗果实里藏着肉桂丁香与肉豆蔻——雨后的多香果更湿润香气像一首复调的合唱。"},{cn:"花椒",en:"Sichuan Pepper",cat:"spicy",desc:"麻不是辣——是一种震动雨落在花椒树上的声音和落在别处的声音不一样。"},{cn:"杜松子",en:"Juniper Berry",cat:"spicy",desc:"金酒的核心——雨后杜松子的松脂香掺了水汽变得更冷更清更像是风本身的味道。"},{cn:"山鸡椒",en:"Litsea Cubeba",cat:"spicy",desc:"柠檬与香茅之间的明亮——雨后的山鸡椒香得像一道穿透云层的光。"},{cn:"葛缕子",en:"Caraway",cat:"spicy",desc:"黑麦面包里的灵魂——雨后葛缕子的暖香在潮湿中扩散得更远更柔。"},{cn:"花梨木",en:"Rosewood",cat:"woody",desc:"玫瑰与木香之间的温柔——雨后的花梨木蒸汽里带着花意像木头自己开了一朵花。"},{cn:"刺柏",en:"Cade",cat:"woody",desc:"烟熏火燎的焦木——像雨后篝火的余烬粗粝而深沉是最诚实的木质气息。"},{cn:"紫檀",en:"Red Sandalwood",cat:"woody",desc:"比普通檀木更深更厚——雨后的紫檀香气像一本合上了千年的经书。"},{cn:"古巴香脂",en:"Copaiba Balsam",cat:"resin",desc:"南美雨林的树脂——比乳香更轻更透雨后的树干渗出的香脂像大地流下的第一滴蜜。"},{cn:"吐鲁香脂",en:"Tolu Balsam",cat:"resin",desc:"温暖的甜从树皮渗出——雨后吐鲁香脂的甜在湿气中化开像焦糖融化在热水里。"},{cn:"古芸香脂",en:"Gurjun Balsam",cat:"resin",desc:"东南亚丛林里的深色树脂——雨后树干的裂口更湿润香脂的暗色在雨中闪着微光。"},{cn:"玛蹄脂",en:"Mastic",cat:"resin",desc:"希腊海岛上的白色树脂——雨落在玛蹄脂上清新的松香在湿气中变得柔软。"},{cn:"香豆素",en:"Coumarin",cat:"musk",desc:"零陵香豆的主要香气——像刚割过的干草雨后的草地上蒸出最后一抹暖甜。"},{cn:"麝香酮",en:"Muscone",cat:"musk",desc:"合成麝香中最温柔的一种——像雨夜里的灯不闪不灭只是安静地亮着。"},{cn:"黄葵",en:"Ambrette",cat:"musk",desc:"植物麝香中最细腻的——雨后的黄葵种子散发的暖意像皮肤在雨季最深处的温度。"},{cn:"开司米酮",en:"Cashmeran Velvet",cat:"musk",desc:"羊绒的另一种诠释——更轻更飘像是雨后你在窗前呼出的那口白汽。"},{cn:"零陵香豆",en:"Tonka Bean",cat:"gourmand",desc:"皱缩的黑色豆荚——雨后的零陵香豆散发杏仁与烟草的暖甜像壁炉边一本旧书的味道。"},{cn:"枫糖浆",en:"Maple Syrup",cat:"gourmand",desc:"加拿大春天的第一道甜——雨后的枫树流出的汁液更清更甜。"},{cn:"黑糖",en:"Brown Sugar",cat:"gourmand",desc:"湿润的深棕色糖——雨天的厨房里黑糖在锅里慢慢化开蜜香与焦香同时上升。"},{cn:"芝麻",en:"Sesame",cat:"gourmand",desc:"烘烤过的芝麻在石臼里研磨——雨后芝麻的油脂香更浓是人间最朴实的暖甜。"},{cn:"栗子",en:"Chestnut",cat:"gourmand",desc:"深秋雨天的街头——烤栗子的焦甜穿过雨帘是任何昂贵的香水都无法模仿的暖。"},{cn:"海藻",en:"Seaweed",cat:"aquatic",desc:"潮间带的墨绿色——雨后的海藻释放出碘与盐的混合气味是海洋写给陆地的信。"},{cn:"雨",en:"Rain",cat:"aquatic",desc:"它自己就是香料。雨落在热柏油上的味道雨落在干土上的味道是所有气味的母体。"},{cn:"暴风雨",en:"Petrichor",cat:"aquatic",desc:"干土遇雨的第一口呼吸——地球上最古老的气味比任何人造分子都更接近生命的起源。"},{cn:"雾",en:"Mist",cat:"aquatic",desc:"悬在空中的水——不落地包裹所有花朵和叶子是最细微也最无处不在的香气载体。"}];

var CATEGORIES=[{id:"citrus",cn:"柑橘调",en:"Citrus"},{id:"floral",cn:"花香调",en:"Floral"},{id:"fruity",cn:"果香调",en:"Fruity"},{id:"green",cn:"绿叶草本",en:"Green"},{id:"spicy",cn:"辛香调",en:"Spicy"},{id:"woody",cn:"木香调",en:"Woody"},{id:"resin",cn:"树脂香脂",en:"Resin"},{id:"musk",cn:"麝香",en:"Musk"},{id:"gourmand",cn:"美食调",en:"Gourmand"},{id:"aquatic",cn:"水调海洋",en:"Aquatic"}];
var PRODUCTS=[{cn:"花非花·雾非雾",en:"Blur",series:"驻足苦旅",theme:0,vec:[3,4,1,2,0,1,1,0,0,0],desc:"雾散开了——你用心看，所以看见了。"},{cn:"结",en:"Conflicts",series:"驻足苦旅",theme:0,vec:[1,0,0,0,5,4,0,0,0,0],desc:"那些没说出口的藤蔓，被同一场雨泡软了。"},{cn:"风骚",en:"Flirt",series:"驻足苦旅",theme:0,vec:[0,5,0,0,3,2,0,0,0,0],desc:"汨罗江上的雨下了两千年，每一滴都在说：风骚是自己认领自己。"},{cn:"摩登巅",en:"Babel",series:"驻足苦旅",theme:0,vec:[2,0,0,0,0,3,0,0,0,0],desc:"雨落在最高的塔顶——孤独不是冷，是选择了最高的寂静。"},{cn:"围城",en:"Breach",series:"驻足苦旅",theme:0,vec:[1,1,0,0,0,1,5,0,0,0],desc:"同一场雨穿透了两座孤城——冷是一样的冷，于是墙没了。"},{cn:"再别",en:"Adieu",series:"驻足苦旅",theme:0,vec:[1,0,0,0,0,2,0,1,0,0],desc:"火车的震动还留在空气里——你不敢问还会再见吗，但雨替你记住了。"},{cn:"瞳孔",en:"Iris",series:"驻足苦旅",theme:0,vec:[1,2,0,0,0,1,1,0,0,0],desc:"瞳孔折射的颜色就是你内心的颜色——雨洗过之后，残像最真实。"},{cn:"日月煎",en:"Sun&Moon",series:"驻足苦旅",theme:0,vec:[1,0,0,0,0,1,4,0,0,0],desc:"用最慢的火把日月熬成同一个圆——雨落在炉火上，淬炼得更清晰。"},{cn:"脉搏",en:"Pause",series:"世界之色",theme:1,vec:[0,3,0,0,3,0,2,0,0,0],desc:"雨打在铁皮上——你听见那个人的心跳间隙和你一模一样。"},{cn:"共鸣",en:"Our Melody",series:"世界之色",theme:1,vec:[0,3,1,0,0,1,2,0,0,0],desc:"两滴水在空中融合——话不需要说完整，懂的人自己会接。"},{cn:"明日",en:"Last Word",series:"世界之色",theme:1,vec:[1,0,0,1,0,3,0,0,0,0],desc:"站在雨里——不说出口，已经是回答了。"},{cn:"光合",en:"Respiration",series:"世界之色",theme:1,vec:[1,2,0,4,0,1,0,0,0,1],desc:"把世界吸进肺里再轻轻出去——雨穿过树叶滴在你肩上。"},{cn:"潮汐",en:"Rising Sunset",series:"世界之色",theme:1,vec:[2,0,0,0,0,1,0,0,0,4],desc:"雨落在海面上——天空和海洋本来没有界限。"},{cn:"旧心事",en:"Past Dream",series:"世界之色",theme:1,vec:[0,1,0,0,1,2,2,0,0,0],desc:"抽屉里有封没寄的信——旧心事不需要解决，只需要一场雨来陪着。"},{cn:"我独我",en:"Prejudice",series:"世界之色",theme:1,vec:[0,2,0,0,2,1,1,1,0,0],desc:"你没有跑——你只是想淋一会儿。不是任何人的眼光。"},{cn:"皮囊",en:"Face",series:"灵感盛宴",theme:2,vec:[1,2,0,0,0,1,1,0,0,0],desc:"雨模糊了镜子——没有面具的时候，那张脸就是你的。"},{cn:"隐身衣",en:"Gone",series:"灵感盛宴",theme:2,vec:[0,0,0,0,2,0,1,0,0,1],desc:"雨是最好的隐身衣——没人会在大雨里回头看你。"},{cn:"等待",en:"Wait",series:"灵感盛宴",theme:2,vec:[1,0,0,0,1,1,2,0,1,0],desc:"咖啡快凉了——但值得的人值得被等在雨里。"},{cn:"欢愉",en:"Bliss",series:"灵感盛宴",theme:2,vec:[0,2,2,0,2,0,0,0,1,0],desc:"太阳雨里笑出声——快乐不需要理由，就像雨不需要预报。"},{cn:"侍者",en:"Stay",series:"灵感盛宴",theme:2,vec:[0,1,0,2,0,1,1,0,0,0],desc:"窗外雨没有停——屋里是暖的你们都不说话。最好的陪伴。"},{cn:"号令",en:"Decree",series:"灵感盛宴",theme:2,vec:[1,2,0,0,2,1,0,1,0,0],desc:"所有人都躲了——你站在雨里睁开眼。自己给自己的命令从不违抗。"},{cn:"瞬息",en:"Flash",series:"宙宇寰星",theme:3,vec:[1,0,0,1,0,1,0,0,0,1],desc:"光不需要为黑暗道歉——它只需要出现，哪怕一次。"},{cn:"此刻",en:"Present",series:"宙宇寰星",theme:3,vec:[1,1,0,2,0,1,0,0,0,0],desc:"雨落下来——你第一次闻到泥土被打湿的味道。除了这一秒什么都不重要。"},{cn:"彼时",en:"Bygone",series:"宙宇寰星",theme:3,vec:[0,1,0,0,0,2,3,0,0,0],desc:"你听见今天的雨，闻到的是那一年的雨——彼时不来彼时不去。"},{cn:"光年",en:"Lightyear",series:"宙宇寰星",theme:3,vec:[1,0,0,0,0,1,0,0,0,2],desc:"雨落在地下星光还在路上——你站在两种距离的交界处。"},{cn:"起源",en:"Origin",series:"宙宇寰星",theme:3,vec:[0,0,0,0,2,0,2,0,0,1],desc:"地球上最早的水落在你身上——你从哪里来？雨不回答但雨知道。"},{cn:"春之生",en:"Spring",series:"四季所生",theme:4,vec:[0,3,0,3,0,1,1,0,0,1],desc:"种子裂开的那一秒——你终于破土，世界第一次看见你。"},{cn:"夏之长",en:"Summer",series:"四季所生",theme:4,vec:[1,2,0,2,0,1,0,0,0,0],desc:"太阳雨——上半身阳光下半身雨水，热烈本身淋湿了更热烈。"},{cn:"秋之收",en:"Autumn",series:"四季所生",theme:4,vec:[0,1,1,1,0,1,1,0,0,0],desc:"凉雨落在落叶上——每一声都是够了。"},{cn:"冬之藏",en:"Winter",series:"四季所生",theme:4,vec:[0,1,0,0,0,2,0,1,0,0],desc:"冻雨封住了出口——也给了种子所有的时间。"},{cn:"自天穹",en:"Fall",series:"雨后",theme:5,vec:[1,1,0,0,0,1,0,0,0,1],desc:"选择了方向——于是坠落有了意义。"},{cn:"穿云间",en:"Drift",series:"雨后",theme:5,vec:[1,0,0,1,0,1,0,0,0,1],desc:"不急着落地——宁愿在风里多认识自己一会儿。"},{cn:"碎地霜",en:"Shatter",series:"雨后",theme:5,vec:[0,0,0,1,0,1,1,0,0,1],desc:"不是消失——是换了一种方式存在。"},{cn:"我故臆想",en:"Figment",series:"臻品雨酿",theme:-1,vec:[0,3,1,0,1,1,1,0,0,0],desc:"记忆里虚构的那一场雨——从来不在天上，而在心上。"},{cn:"着我之境",en:"Adorn",series:"臻品雨酿",theme:-1,vec:[0,2,0,0,1,2,2,0,0,0],desc:"你站在雨里，雨就变成了你的语言。"},{cn:"今夜唯我",en:"Tonight",series:"臻品雨酿",theme:-1,vec:[1,3,0,0,1,1,0,1,0,0],desc:"今夜这场雨只下给你一个人——窗外的一切都被洗掉了。"},{cn:"熵增时",en:"Entropy",series:"臻品雨酿",theme:-1,vec:[1,0,0,1,1,2,1,0,0,1],desc:"雨是这个世界上为数不多的、逆熵而行的事物。"},{cn:"新时代迁流",en:"Migration",series:"臻品雨酿",theme:-1,vec:[1,1,0,0,3,1,0,0,0,0],desc:"雨水从不需要护照——云飘到哪里就下到哪里，你也是。"},{cn:"致新生",en:"Renew",series:"臻品雨酿",theme:-1,vec:[1,2,1,2,0,1,0,1,0,1],desc:"每场雨后都是新生的开始——致每一个重新开始的人。"}];

var THEMES=[
{name:"驻足苦旅",en:"Sojourn",desc:"人生是一场长途跋涉，但真正的旅行发生在你<em>停下来</em>的时候。",scene:"你站在一条走了很久的路上。雨不催促，只是安静地下——每一滴都在替你丈量你走过的距离，也在替你洗掉鞋底不该继续带着的泥。",rain:"这是一场<em>陪伴</em>的雨。它不急着停，就像你不急着到达。每一滴都落在你走过的脚印上，把来路洗成去路。"},
{name:"世界之色",en:"World",desc:"当你把世界分解成不同波长的光，你会发现每一种颜色都有自己的<em>心跳</em>。",scene:"雨帘把世界切成七种颜色。红色的雨落在心跳上，蓝色的雨落在旧抽屉里，紫色的雨落在一个人的影子上——你不是在看世界，你是在<em>看穿</em>世界。",rain:"这是一场<em>折射</em>的雨。它经过你的瞳孔，被你的内心映射成只有你能看见的颜色。"},
{name:"灵感盛宴",en:"Feast",desc:"灵感不是被找到的——是在一顿<em>盛宴</em>中被唤醒的。",scene:"你坐在一张很长的桌前。雨敲在玻璃屋顶上，声音很远。你看着桌上六个空位——每一个都曾经是你扮演过的角色。今天你<em>不需要扮演</em>任何人。",rain:"这是一场<em>唤醒</em>的雨。它把你从所有角色里捞出来，放在真实的自己面前。"},
{name:"宙宇寰星",en:"Cosmos",desc:"从时间的第一秒到空间的最后一光年，你是一个<em>目击者</em>。",scene:"你漂浮在星光与雨滴之间。有些雨还在路上——它们从亿万光年外出发，此刻穿过你的指尖。你不是宇宙的中心，但你是宇宙唯一<em>能看见自己</em>的观测者。",rain:"这是一场<em>跨越</em>的雨。每一滴都来自不同的时间和距离，但在抵达你的这一刻，它们同时<em>变成了现在</em>。"},
{name:"四季所生",en:"Seasons",desc:"春夏秋冬——四个时间节点，四种生长状态。你的一生可以同时住着<em>四个季节</em>。",scene:"你站在一棵树下。春天的雨渗进种子，夏天的雨蒸发成热气，秋天的雨落在落叶上，冬天的雨结成冻土。但你发现——这四种雨，<em>同时</em>下在你身上。",rain:"这是一场<em>循环</em>的雨。它让你明白：你不是在这个季节出生的——你出生在<em>每一个</em>季节。"},
{name:"雨后",en:"After Rain",desc:"坠落、漂流、触地——雨的生命只有三秒，但雨的<em>意义</em>在触地之后才开始。",scene:"雨停了。你低头看见地上的水洼——里面倒映着刚才那朵云、刚才那道闪电、刚才那个在雨里没有跑的人。雨已经结束了，但雨<em>做过的每一件事</em>都还留在这里。",rain:"这是一场<em>已完成</em>的雨。它落完了，但它改变的一切——还在继续。"},
];

var selected={},selectedOrder=[],lastModifiedIdx=null,totalPercent=0,resultShown=false;var selectedMethods=[];
var wrap=document.getElementById("blendWrap");var catContainer=document.getElementById("blendCatContainer");
var bottleFill=document.getElementById("blendBottleFill");
var totalEl=document.getElementById("blendTotal");
var formulaEl=document.getElementById("blendFormula");
var submitBtn=document.getElementById("blendSubmit");
var resultEl=document.getElementById("blendResult");
var rTheme=document.getElementById("blendRTheme");
var rTone=document.getElementById("blendRTone");
var rText=document.getElementById("blendRText");
var rScene=document.getElementById("blendRScene");
var rMatch=document.getElementById("blendRMatch");
var rWhy=document.getElementById("blendRWhy");
var overlay=document.getElementById("blendOverlay");
var dialogMask=document.getElementById("blendDialogMask");
if(!catContainer)return;

function catCount(catId){var n=0;INGREDIENTS.forEach(function(ing){if(ing.cat===catId)n++;});return n;}

// Build main category grid
function buildCatGrid(){
var h='<div class="blend-cat-grid">';
CATEGORIES.forEach(function(cat){
var count=catCount(cat.id);
h+='<div class="blend-cat-card" data-cat="'+cat.id+'"><div class="blend-cat-card-head"><span class="cat-cn">'+cat.cn+'</span><span class="cat-en">'+cat.en+'</span><span class="cat-count">'+count+' 种原料</span></div></div>';
});
h+='</div>';
catContainer.innerHTML=h;
}

// Open fullscreen overlay for a category
function openOverlay(catId){
var cat=CATEGORIES.find(function(c){return c.id===catId;});
if(!cat)return;
var h='<button class="blend-overlay-close" id="blendOverlayClose">x</button>';
h+='<div class="blend-overlay-header"><div class="ov-cn">'+cat.cn+'</div><div class="ov-en">'+cat.en+'</div><div class="ov-count">'+catCount(catId)+' 种原料 · 点击选择，再次确认比例</div></div>';
h+='<div class="blend-overlay-grid">';
INGREDIENTS.forEach(function(ing){
if(ing.cat!==catId)return;
var idx=INGREDIENTS.indexOf(ing);
var sel=selected[idx]!==undefined?' selected':'';
var added=sel?'<span class="oi-added">已加入配方 · '+selected[idx]+'%</span>':'';
h+='<div class="blend-overlay-item'+sel+'" data-idx="'+idx+'"><span class="oi-cn">'+ing.cn+'</span><span class="oi-en">'+ing.en+'</span><span class="oi-desc">'+ing.desc+'</span>'+added+'</div>';
});
h+='</div>';
overlay.innerHTML=h;
overlay.classList.add('open');
document.body.style.overflow='hidden';

// Close button
document.getElementById('blendOverlayClose').addEventListener('click',closeOverlay);
// Click item
overlay.querySelectorAll('.blend-overlay-item').forEach(function(item){
item.addEventListener('click',function(){
var idx=parseInt(this.dataset.idx);
if(selected[idx]!==undefined){return;}
openDialog(idx,INGREDIENTS[idx]);
});
});
}

function closeOverlay(){
overlay.classList.remove('open');
document.body.style.overflow='';
}

// Percentage dialog - smart proportion system
var dialogIngIdx=null;
var customAdjusted=false; // track if user manually tweaked any %

function smartDefaultPct(){
var cnt=Object.keys(selected).length;
if(cnt===0)return 30;
if(cnt===1)return 20;
if(cnt===2)return 20;
if(cnt===3)return 15;
if(cnt===4)return 15;
var remaining=100-totalPercent;return Math.max(5,remaining);
}

function openDialog(idx,ing){
dialogIngIdx=idx;
var cnt=Object.keys(selected).length;
var pct=smartDefaultPct();
var h='<h4>'+ing.cn+'</h4><div class="dl-ing-en">'+ing.en+'</div>';
h+='<div class="dl-desc">'+ing.desc+'</div>';

// Show top-note layer hint
var cumTop=0;selectedOrder.forEach(function(oi){cumTop+=selected[oi];});
var hint='';
if(cumTop<30)hint='降雨提示：此香料将加入<em style="color:var(--gold)">前调</em>（瓶中上层）';
else if(cumTop<70)hint='降雨提示：此香料将加入<em style="color:var(--gold-d)">中调</em>（瓶中中层）';
else hint='降雨提示：此香料将加入<em style="color:#8b691e">尾调</em>（瓶中下层）';
if(cnt===0)hint='首次调香：此香料将作为<em style="color:var(--gold)">前调</em>开启你的雨（默认30%）';
h+='<div class="dl-hint">'+hint+'</div>';

h+='<div class="dl-input-row"><button class="dl-btn-big dl-minus">-</button><span class="dl-pct-val" id="dlPctVal">'+pct+'</span><span style="font-family:Noto Serif SC;font-size:.7rem;color:var(--ink3)">%</span><button class="dl-btn-big dl-plus">+</button></div>';
h+='<div class="dl-actions"><button class="dl-btn confirm" id="dlConfirm">加入配方</button><button class="dl-btn cancel" id="dlCancel">取消</button></div>';
dialogMask.innerHTML='<div class="blend-dialog">'+h+'</div>';
dialogMask.classList.add('open');

var pctEl=document.getElementById('dlPctVal');
function updatePct(){pctEl.textContent=pct;customAdjusted=true;}
document.querySelector('.dl-minus').addEventListener('click',function(){if(pct>1){pct-=1;if(pct<1)pct=1;}updatePct();});
document.querySelector('.dl-plus').addEventListener('click',function(){if(pct<100){pct+=1;if(pct>100)pct=100;}updatePct();});
document.getElementById('dlConfirm').addEventListener('click',function(){
var cnt2=Object.keys(selected).length;
if(cnt2>=8){closeDialog();closeOverlay();return;}
selected[dialogIngIdx]=pct;
if(selectedOrder.indexOf(dialogIngIdx)<0)selectedOrder.push(dialogIngIdx);
triggerRainCloud(INGREDIENTS[dialogIngIdx].cn);
closeDialog();closeOverlay();
renderFormula();
buildCatGrid();
if(resultShown){resultEl.classList.remove('show');resultShown=false;var pw=document.getElementById('phWrap');if(pw)pw.style.opacity='1';}
});
document.getElementById('dlCancel').addEventListener('click',function(){closeDialog();closeOverlay();});
}

function closeDialog(){
dialogMask.classList.remove('open');
dialogIngIdx=null;
}

// Render formula strips + bottle
function renderFormula(){
var slots=[];
Object.keys(selected).forEach(function(k){
var idx=parseInt(k);var ing=INGREDIENTS[idx];var p=selected[idx];
var cumFromTop=0;var layer='';var idxOrder=selectedOrder.indexOf(idx);
if(idxOrder>=0){for(var oi=0;oi<idxOrder;oi++){cumFromTop+=selected[selectedOrder[oi]];}}
if(cumFromTop<30){layer='top-note';var layerTag='前调';}
else if(cumFromTop<70){layer='mid-note';var layerTag='中调';}
else{layer='base-note';var layerTag='尾调';}
slots.push('<div class="blend-slot '+layer+'"><div class="blend-slot-name">'+ing.cn+'<span class="blend-slot-layer-tag">'+layerTag+'</span><small>'+ing.en+'</small></div><div class="blend-slot-ctrl"><button class="blend-step-btn s-minus" data-idx="'+idx+'">-</button><span class="s-pct">'+p+'%</span><button class="blend-step-btn s-plus" data-idx="'+idx+'">+</button></div><button class="blend-slot-del" data-idx="'+idx+'">x</button></div>');
});
if(slots.length===0){
formulaEl.innerHTML='<div class="blend-empty">点击上方香料分类——挑选原料——设定比例<br>最少 2 味，最多 8 味</div>';
}else{
formulaEl.innerHTML=slots.join('');
}
updateDisplay();
bindSlotEvents();
}

function updateDisplay(){
totalPercent=0;Object.values(selected).forEach(function(v){totalPercent+=v;});var cnt=Object.keys(selected).length;if(bottleFill){bottleFill.style.height=totalPercent+'%';}if(totalEl){totalEl.textContent=totalPercent+'%';}var pV=document.getElementById('phV'),pB=document.getElementById('phBg'),pN=document.getElementById('phN');if(pV&&pB&&pN&&cnt>=2){var cats={};Object.keys(selected).forEach(function(k){var c=INGREDIENTS[parseInt(k)].cat;cats[c]=(cats[c]||0)+selected[parseInt(k)];});var ks=Object.keys(cats);var vs=ks.map(function(k){return cats[k];});var a=vs.reduce(function(a,b){return a+b;},0)/vs.length;var v=vs.reduce(function(s,x){return s+Math.pow(x-a,2);},0)/vs.length;var sd=Math.sqrt(v);var ds=Math.min(1.5,ks.length/4);var bp=Math.min(1.5,sd/12);var ps=[['citrus','floral'],['floral','woody'],['citrus','woody'],['woody','resin'],['spicy','woody'],['green','floral'],['aquatic','citrus'],['floral','musk']];var pb=0;ps.forEach(function(p){if(cats[p[0]]&&cats[p[1]])pb+=.4;});var raw=7+(ds*2.5)-(bp*2.5)+pb;var ph=Math.round(Math.max(1,Math.min(14,raw))*10)/10;pV.textContent=ph.toFixed(1);var pct=(ph-1)/13*100;pB.style.width=(100-pct)+'%';pN.style.left=pct+'%';if(ph>8)pN.style.background='#9b59b6';else if(ph>6.5)pN.style.background='#2ecc71';else if(ph>5)pN.style.background='#f1c40f';else if(ph>3.5)pN.style.background='#e67e22';else pN.style.background='#e74c3c';}else if(pV){pV.textContent='-';}
// Update ring progress
var rf=document.getElementById('blendRingFill');
if(rf){var circumference=326.7;var offset=circumference*(1-totalPercent/100);rf.style.strokeDashoffset=offset;}
// Update layer arcs
var topPct=0,midPct=0,basePct=0;
selectedOrder.forEach(function(oi,i){
var cum=0;for(var j=0;j<i;j++)cum+=selected[selectedOrder[j]];
if(cum<30)topPct+=selected[oi];
else if(cum<70)midPct+=selected[oi];
else basePct+=selected[oi];
});
var rt=document.getElementById('blendRingTop');if(rt){rt.style.stroke='var(--gold)';rt.style.strokeDashoffset=96*(1-topPct/30);}
var rm=document.getElementById('blendRingMid');if(rm){rm.style.stroke='var(--gold-d)';rm.style.strokeDashoffset=130*(1-midPct/40);}
var rb=document.getElementById('blendRingBase');if(rb){rb.style.stroke='rgba(139,105,30,.35)';rb.style.strokeDashoffset=96*(1-basePct/30);}
if(totalPercent===100&&cnt>=2&&cnt<=8){
if(totalEl)totalEl.classList.remove('warn');
submitBtn.classList.add('ready');
}else{
if(totalEl)totalEl.classList.add('warn');
submitBtn.classList.remove('ready');
}
}

function adjustPct(idx,delta){
var cur=selected[idx]||0;
var nv=Math.max(1,Math.min(100,cur+delta));
selected[idx]=nv;
var sum=0;Object.values(selected).forEach(function(v){sum+=v;});
if(sum>100){
var excess=sum-100;var lIdx=lastModifiedIdx;
if(lIdx!==undefined&&lIdx!==idx&&selected[lIdx]!==undefined){
selected[lIdx]=Math.max(1,selected[lIdx]-excess);
var s2=0;Object.values(selected).forEach(function(v2){s2+=v2;});
if(s2>100){selected[lIdx]=Math.max(1,selected[lIdx]-(s2-100));}
}else{selected[idx]=100-(sum-nv);}
lastModifiedIdx=idx;
}
renderFormula();
triggerRainCloud(INGREDIENTS[idx].cn);
}

function bindSlotEvents(){
formulaEl.querySelectorAll('.s-minus').forEach(function(btn){
btn.addEventListener('click',function(){adjustPct(parseInt(this.dataset.idx),-1);});
});
formulaEl.querySelectorAll('.s-plus').forEach(function(btn){
btn.addEventListener('click',function(){adjustPct(parseInt(this.dataset.idx),1);});
});
formulaEl.querySelectorAll('.blend-slot-del').forEach(function(btn){
btn.addEventListener('click',function(){
var idx=parseInt(this.dataset.idx);delete selected[idx];
selectedOrder=selectedOrder.filter(function(x){return x!==idx;});if(lastModifiedIdx===idx)lastModifiedIdx=null;
buildCatGrid();renderFormula();
if(resultShown){resultEl.classList.remove('show');resultShown=false;var pw=document.getElementById('phWrap');if(pw)pw.style.opacity='1';}
});
});
}

// Category click
catContainer.addEventListener('click',function(e){
var card=e.target.closest('.blend-cat-card');if(!card)return;
var cat=card.dataset.cat;openOverlay(cat);
});

// Close overlay with Escape
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeOverlay();closeDialog();}});

// Method toggle
var methodBtns=document.querySelectorAll('.blend-method-btn');
methodBtns.forEach(function(btn){btn.addEventListener('click',function(){
var m=this.dataset.method;this.classList.toggle('active');
if(this.classList.contains('active')){if(selectedMethods.indexOf(m)<0)selectedMethods.push(m);}
else{selectedMethods=selectedMethods.filter(function(x){return x!==m;});}
});});


// ====== EVALUATION ENGINE v3 ======
var savedSelected=null,savedSelectedOrder=null,savedMethods=null;

submitBtn.addEventListener('click',function(){
if(totalPercent!==100)return;var cnt=Object.keys(selected).length;if(cnt<2||cnt>8)return;
// Save
savedSelected=JSON.parse(JSON.stringify(selected));
savedSelectedOrder=selectedOrder.slice();
savedMethods=selectedMethods.slice();

// Fade UI
formulaEl.style.opacity='0';formulaEl.style.transition='opacity .5s ease';
submitBtn.style.opacity='0';submitBtn.style.transition='opacity .4s ease';
setTimeout(function(){formulaEl.innerHTML='';submitBtn.classList.remove('ready');},500);
wrap.classList.add('ritual-active');

// Vortex
var vx=document.getElementById('blendVortex');vx.style.animation='none';vx.offsetHeight;vx.classList.add('swirling');vx.style.opacity='1';

// Rain
var ro=document.getElementById('blendRainOverlay'),rc=document.getElementById('blendRainCanvas');
if(ro&&rc){ro.style.transition='opacity 1.5s ease-in';ro.classList.add('active');rc.width=window.innerWidth;rc.height=window.innerHeight;
var rtx=rc.getContext('2d');var rD=[];for(var i=0;i<200;i++){rD.push({x:Math.random()*rc.width,y:Math.random()*rc.height,s:3+Math.random()*6,l:25+Math.random()*45,o:0,to:.06+Math.random()*.14,ph:Math.random()*Math.PI*2,wb:(Math.random()-.5)*.5});}
var rT0=performance.now();(function dr(now){var tr=(now-rT0)/1000,f=Math.min(1,tr/2);rtx.clearRect(0,0,rc.width,rc.height);rD.forEach(function(d){d.o=Math.min(d.to,d.to*f);var wx=Math.sin(now*.0008+d.ph)*d.wb;rtx.beginPath();rtx.strokeStyle='rgba(184,148,62,'+d.o+')';rtx.moveTo(d.x+wx,d.y);rtx.lineTo(d.x+wx-.4,d.y+d.l);rtx.lineWidth=.7;rtx.stroke();d.y+=d.s;if(d.y>rc.height+d.l){d.y=-d.l-10;d.x=Math.random()*rc.width;}});window._brf=requestAnimationFrame(dr);})(rT0);}

// After vortex: drain then finish
setTimeout(function(){
vx.classList.remove('swirling');vx.style.opacity='0';
var td=2500+Math.random()*1000,ns=50,iv=td/ns,sp=totalPercent,sd=0;
var ti=setInterval(function(){
sd++;var cp=Math.round(sp*(1-sd/ns));bottleFill.style.height=cp+'%';totalEl.textContent=cp+'%';
if(sd>=ns){clearInterval(ti);
if(window._brf){cancelAnimationFrame(window._brf);}ro=document.getElementById('blendRainOverlay');if(ro)ro.classList.remove('active');
wrap.classList.remove('ritual-active');
if(window.innerWidth<=900){document.body.style.overflow='';document.body.style.position='';document.body.style.width='';}
bottleFill.style.height='0%';totalEl.textContent='0%';
// CLEAR ALL STATE
selected={};selectedOrder=[];lastModifiedIdx=null;totalPercent=0;selectedMethods=[];
formulaEl.innerHTML='';formulaEl.style.opacity='1';
document.querySelectorAll('.blend-method-btn').forEach(function(b){b.classList.remove('active');});
buildCatGrid();renderFormula();
// Show reset button
var rb=document.getElementById('blendResetBtn');if(rb)rb.classList.add('show');
// Evaluate
if(savedSelected&&Object.keys(savedSelected).length>0){doEvaluate(savedSelected);}
resultEl.scrollIntoView({behavior:'smooth',block:'center'});
}},iv);
},1500);
});

// EVALUATION
function doEvaluate(data){
if(!data||Object.keys(data).length===0)return;
var uv=[0,0,0,0,0,0,0,0,0,0],cm={citrus:0,floral:1,fruity:2,green:3,spicy:4,woody:5,resin:6,musk:7,gourmand:8,aquatic:9};
Object.keys(data).forEach(function(k){var i=parseInt(k);uv[cm[INGREDIENTS[i].cat]]+=data[k];});
var s=0;uv.forEach(function(v){s+=v;});if(s>0)uv=uv.map(function(v){return v/s;});
var tv=[[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0]],tc=[0,0,0,0,0,0];
PRODUCTS.forEach(function(p){if(p.theme<0)return;var t=p.theme;tc[t]++;for(var i=0;i<10;i++){tv[t][i]+=p.vec[i];}});
for(var t=0;t<6;t++){for(var i=0;i<10;i++){if(tc[t]>0)tv[t][i]/=tc[t];}}
var bt=0,bs=-1;for(var t=0;t<6;t++){var d=0,nu=0,nt=0;for(var i=0;i<10;i++){d+=uv[i]*tv[t][i];nu+=uv[i]*uv[i];nt+=tv[t][i]*tv[t][i];}nu=Math.sqrt(nu);nt=Math.sqrt(nt);if(nu>0&&nt>0){var si=d/(nu*nt);if(si>bs){bs=si;bt=t;}}}
var th=THEMES[bt];rTheme.innerHTML='瓶中雨属于 <em>'+th.name+'</em> · '+th.en;
var mc=0,mv=0;uv.forEach(function(v,i){if(v>mv){mv=v;mc=i;}});
var dc=[];uv.forEach(function(v,i){if(v>.15)dc.push(CATEGORIES[i].cn);});
var tn=["柑橘调","花香调","果香调","绿叶调","辛香调","木质调","树脂调","麝香调","美食调","海洋调"];
var to=tn[mc];if(dc.length>=3&&mv<.35)to=dc.slice(0,3).join(" · ");rTone.textContent=to;
var ss=Object.entries(data).sort(function(a,b){return b[1]-a[1];}).slice(0,3);
var ti2=ss.map(function(e){return INGREDIENTS[parseInt(e[0])].cn;});
var td2=ss.map(function(e){return INGREDIENTS[parseInt(e[0])].desc.replace(/[，。；]/g,'').slice(0,28);});
var mn={roast:"煎炒",distill:"蒸馏",filter:"过滤",purify:"提纯",conc:"浓缩"};
var md={roast:"以火<em>煎炒</em>——唤醒香料中最原始的能量",distill:"以蒸汽<em>蒸馏</em>——只取最纯净的那一滴",filter:"以层层纱布<em>过滤</em>——滤去杂质留下灵魂",purify:"以时间<em>提纯</em>——让每一味都回到自己的本质",conc:"以慢火<em>浓缩</em>——将多余的雨蒸发让香气更密集"};
var mt='';if(savedMethods&&savedMethods.length>0){mt='。制雨之法：';savedMethods.forEach(function(m,i){mt+=md[m];if(i<savedMethods.length-1)mt+='，';else mt+='。';});}
var mw=["清澈","温和","锐利","醇厚","轻盈","暗沉","明亮","深邃","柔软","坚定","清冷","温暖","湿润","干燥","透明","稠密"];
var mm=mw[Math.floor(Math.random()*mw.length)];
var cp='以<em>'+to+'</em>为骨。「'+ti2[0]+'」在前——'+td2[0]+'；「'+ti2[1]+'」在中——'+td2[1]+'；「'+ti2[2]+'」在最后——'+td2[2]+mt+'。它是一场<em>'+mm+'</em>的雨，属于<em>'+th.name+'</em>的天地。';
rText.innerHTML=cp;rScene.innerHTML=th.rain+'<br><br>'+th.scene;
var bp=null,bps=-1;
PRODUCTS.forEach(function(p){var d=0,nu=0,np=0;for(var i=0;i<10;i++){d+=uv[i]*p.vec[i];nu+=uv[i]*uv[i];np+=p.vec[i]*p.vec[i];}nu=Math.sqrt(nu);np=Math.sqrt(np);if(nu>0&&np>0){var si=d/(nu*np);if(si>bps){bps=si;bp=p;}}});
if(bp){rMatch.innerHTML=bp.cn+' · <em>'+bp.en+'</em><br><small style="color:var(--ink3);font-size:.55rem">'+bp.series+'</small>';
var mi=[];Object.keys(data).forEach(function(k){var i=parseInt(k);if(bp.vec[cm[INGREDIENTS[i].cat]]>0)mi.push(INGREDIENTS[i].cn);});
var w=bp.desc;if(mi.length>0){w+='<br><br><span style="font-size:.55rem;color:var(--gold);letter-spacing:.03em">雨中共有的气息：</span><br><span style="font-size:.58rem;color:var(--ink2)">'+mi.slice(0,6).join(' · ')+'</span>';}
rWhy.innerHTML=w;}
resultEl.classList.add('show');resultShown=true;var pw=document.getElementById('phWrap');if(pw)pw.style.opacity='0';
}


// ══ 数码雨 ══
var digitalSaveBtn=document.getElementById('blendDigitalSaveBtn');
var digitalLoadBtn=document.getElementById('blendDigitalLoadBtn');
var readDialog=document.getElementById('blendReadDigitalDialog');
var codeTextarea=document.getElementById('blendDigitalCode');
var codeErr=document.getElementById('blendDigitalError');

// Enable digital buttons when formula is complete (100%, 2-8 ingredients)
var origUpdateDisplay2=updateDisplay;
updateDisplay=function(){
origUpdateDisplay2();
var cnt=Object.keys(selected).length;
var ready=totalPercent===100&&cnt>=2&&cnt<=8;
if(digitalSaveBtn){if(ready)digitalSaveBtn.classList.add('ready');else digitalSaveBtn.classList.remove('ready');}

};

// Save: encode & copy (no name required)
if(digitalSaveBtn){digitalSaveBtn.addEventListener('click',function(){
if(!this.classList.contains('ready'))return;
var blendName=document.getElementById('blendNameInput');
var data={i:{},m:savedMethods||[]};
if(blendName&&blendName.value.trim())data.n=blendName.value.trim();
Object.keys(selected).forEach(function(k){data.i[parseInt(k)]=selected[parseInt(k)];});
var code=btoa(unescape(encodeURIComponent(JSON.stringify(data))));
navigator.clipboard.writeText(code).then(function(){
digitalSaveBtn.innerHTML='<span>已复制</span>';digitalSaveBtn.style.color='var(--gold-d)';
setTimeout(function(){digitalSaveBtn.innerHTML='<span>弥留数码雨</span>';digitalSaveBtn.style.color='';},2000);
}).catch(function(){
var ta=document.createElement('textarea');ta.value=code;document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);
digitalSaveBtn.innerHTML='<span>已复制</span>';setTimeout(function(){digitalSaveBtn.innerHTML='<span>弥留数码雨</span>';},2000);
});
});}

// Load dialog
if(digitalLoadBtn){digitalLoadBtn.addEventListener('click',function(){
readDialog.classList.add('open');codeTextarea.value='';codeErr.classList.remove('show');
});}
var closeDlg=document.getElementById('blendDigitalCloseDialog');
if(closeDlg){closeDlg.addEventListener('click',function(){readDialog.classList.remove('open');});}
var cancelRead=document.getElementById('blendDigitalCancel');
if(cancelRead){cancelRead.addEventListener('click',function(){readDialog.classList.remove('open');});}
var confirmRead=document.getElementById('blendDigitalConfirm');
if(confirmRead){confirmRead.addEventListener('click',function(){
try{
var json=decodeURIComponent(escape(atob(codeTextarea.value.trim())));
var data=JSON.parse(json);
if(!data.i||typeof data.i!=='object')throw new Error();
selected={};selectedOrder=[];lastModifiedIdx=null;totalPercent=0;
selectedMethods=data.m||[];
Object.keys(data.i).forEach(function(k){selected[parseInt(k)]=data.i[k];});
document.querySelectorAll('.blend-method-btn').forEach(function(b){b.classList.remove('active');});
if(selectedMethods){selectedMethods.forEach(function(m){var btn=document.querySelector('.blend-method-btn[data-method="'+m+'"]');if(btn)btn.classList.add('active');});}
buildCatGrid();renderFormula();
var bn2=document.getElementById('blendNameInput');if(bn2&&data.n)bn2.value=data.n;
resultEl.classList.remove('show');resultShown=false;var pw=document.getElementById('phWrap');if(pw)pw.style.opacity='1';
readDialog.classList.remove('open');
var sr=document.getElementById('simRain');if(sr)window.scrollTo({top:sr.offsetTop-80,behavior:'smooth'});
}catch(e){codeErr.classList.add('show');}
});}


// RESET BUTTON — simple, direct
var resetBtn=document.getElementById('blendResetBtn');
if(resetBtn){resetBtn.addEventListener('click',function(){
if(!savedSelected||Object.keys(savedSelected).length===0)return;
selected=JSON.parse(JSON.stringify(savedSelected));
selectedOrder=savedSelectedOrder.slice();
lastModifiedIdx=null;totalPercent=0;
if(savedMethods&&savedMethods.length>0){selectedMethods=savedMethods.slice();}
else{selectedMethods=[];}
document.querySelectorAll('.blend-method-btn').forEach(function(b){b.classList.remove('active');});
if(savedMethods){savedMethods.forEach(function(m){var btn=document.querySelector('.blend-method-btn[data-method="'+m+'"]');if(btn)btn.classList.add('active');});}
buildCatGrid();renderFormula();
var bn2=document.getElementById('blendNameInput');if(bn2&&data.n)bn2.value=data.n;
resultEl.classList.remove('show');resultShown=false;var pw=document.getElementById('phWrap');if(pw)pw.style.opacity='1';
resetBtn.classList.remove('show');
var sr=document.getElementById('simRain');if(sr)window.scrollTo({top:sr.offsetTop-80,behavior:'smooth'});
});}
/* F 收藏落雨：收藏时水滴从星上滑落，取消时水滴蒸发上升 */
function favDropRain(star,isSave){
var r=star.getBoundingClientRect();
var drop=document.createElement('span');
drop.className='fav-drop';
drop.style.left=(r.left+r.width/2)+'px';
drop.style.top=(r.top+r.height/2)+'px';
document.body.appendChild(drop);
drop.animate(isSave?[
  {transform:'translate(-50%,-50%) translateY(0) scale(1)',opacity:0},
  {transform:'translate(-50%,-50%) translateY(2px) scale(1)',opacity:.9},
  {transform:'translate(-50%,-50%) translateY(46px) scale(.55)',opacity:0}
]:[
  {transform:'translate(-50%,-50%) translateY(0) scale(.5)',opacity:0},
  {transform:'translate(-50%,-50%) translateY(-2px) scale(.6)',opacity:.7},
  {transform:'translate(-50%,-50%) translateY(-44px) scale(.3)',opacity:0}
],{duration:isSave?640:560,easing:'cubic-bezier(.45,0,.85,.4)',fill:'forwards'});
setTimeout(function(){drop.remove();},700);
}
document.addEventListener("click",function(e){var s=e.target.closest(".fs2");if(!s)return;e.preventDefault();e.stopPropagation();var en=s.dataset.en,cn=s.dataset.cn;var sv=JSON.parse(localStorage.getItem("_rf")||"[]");var i=sv.findIndex(function(f){return f.en===en;});if(i>=0)sv.splice(i,1);else sv.push({en:en,cn:cn});localStorage.setItem("_rf",JSON.stringify(sv));s.classList.add("pop");setTimeout(function(){s.classList.remove("pop")},450);favDropRain(s,i<0);_rfA()});
var _rfA=function(){var sv=JSON.parse(localStorage.getItem("_rf")||"[]");var es=sv.map(function(f){return f.en;});document.querySelectorAll(".fs2").forEach(function(p){if(es.indexOf(p.dataset.en)>=0){p.classList.add("sv2");p.innerHTML="★";}else{p.classList.remove("sv2");p.innerHTML="☆";}});};setTimeout(_rfA,500);
var _EN_FULL={'Figment':'The Fable I Tell Myself','Adorn':'The World Through Me','Tonight':'Tonight, Only I Remain','Entropy':'The Hour of Entropy','Migration':'The River of Seasons','Renew':'To What Comes Next'};
var _fvL=function(){var sv=JSON.parse(localStorage.getItem("_rf")||"[]"),el=document.getElementById("fvml");if(!el)return;var bt=document.getElementById("fvt");if(!bt)return;if(!sv.length){el.innerHTML='<div class="fvme">雨中来信，静待珍藏。<br>点击卡片中的 ☆ 即可收藏。</div>';bt.classList.remove("on");return;}bt.classList.add("on");var h="";sv.forEach(function(x,i){var slug=x.en.replace(/&/g,"and").replace(/ /g,"-").replace(/'/g,"").toLowerCase();h+='<div class="fvmi"><a href="perfume/'+slug+'.html"><span class="fvmi-cn">'+x.cn+'</span><span class="fvmi-en">'+(_EN_FULL[x.en]||x.en)+'</span></a><button class="fvm2" data-idx="'+i+'">×</button></div>';});el.innerHTML=h;el.querySelectorAll(".fvm2").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();var i=parseInt(this.dataset.idx);var sv=JSON.parse(localStorage.getItem("_rf")||"[]");sv.splice(i,1);localStorage.setItem("_rf",JSON.stringify(sv));_fvL();_rfA();});});};
var fvTg=document.getElementById("fvt");if(fvTg)fvTg.addEventListener("click",function(e){e.stopPropagation();document.getElementById("fvm").classList.add("open");_fvL();});
var fvX=document.getElementById("fvmx");if(fvX)fvX.addEventListener("click",function(){document.getElementById("fvm").classList.remove("open");});
var fvBg=document.getElementById("fvm");if(fvBg)fvBg.addEventListener("click",function(e){if(e.target===this)this.classList.remove("open");});
_fvL();
/* 回转路径：从详情页返回时恢复系列标签 */
try{
var lp=sessionStorage.getItem('_lastPanel');
if(lp){
  if(lp==='collection'){
    setTimeout(function(){var cEl=document.getElementById('collection');if(cEl)cEl.scrollIntoView();},80);
  }else{
    var tb=document.querySelector('.series-tab[data-panel="'+lp+'"]');
    if(tb){tb.click();setTimeout(function(){var sEl=document.getElementById('series');if(sEl)sEl.scrollIntoView();},80);}
  }
  sessionStorage.removeItem('_lastPanel');
}
}catch(_e){}


function triggerRainCloud(ingName){
var cloud=document.getElementById("blendRainCloud");if(!cloud)return;
cloud.classList.add("raining");
// Spawn raindrops inside the bottle body
var body=document.querySelector(".blend-bottle-body");
if(body&&!body.querySelector(".blend-raindrop")){
var drops=document.createElement("div");
drops.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:4";
drops.className="blend-raindrop-container";
for(var i=0;i<18;i++){
var drop=document.createElement("div");drop.className="blend-raindrop";
drop.style.left=(10+Math.random()*80)+"%";
drop.style.animationDelay=(Math.random()*.6)+"s";
drop.style.animationDuration=(.6+Math.random()*.6)+"s";
drops.appendChild(drop);
}
body.appendChild(drops);
setTimeout(function(){
if(drops.parentNode)drops.parentNode.removeChild(drops);
},1500);
}
setTimeout(function(){cloud.classList.remove("raining");},1400);
}

// Init
buildCatGrid();renderFormula();
})();
/* 雨落成形：滚到板块时雨滴幻化成卡片，数量 = 作品数 */
function rainFormation(panel){
  var grid=panel.querySelector('.frag-grid');
  if(!grid)return;
  var cards=grid.querySelectorAll('.frag-link');
  if(!cards.length)return;
  grid.classList.add('forming');
  var gr=grid.getBoundingClientRect();
  // 先隐藏所有卡片
  cards.forEach(function(a){var card=a.querySelector('.frag-card');if(card)card.classList.remove('revealed');});
  // 随机洗牌顺序，让雨滴错落散落
  var order=[];
  for(var i=0;i<cards.length;i++)order.push(i);
  for(var i=order.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=order[i];order[i]=order[j];order[j]=t;}
  var maxEnd=0;
  order.forEach(function(idx,seq){
    var a=cards[idx];
    var card=a.querySelector('.frag-card');
    if(!card)return;
    var r=a.getBoundingClientRect();
    var cx=r.left-gr.left+r.width/2;
    var cy=r.top-gr.top+r.height*0.22;
    // 落点散落在卡片内部随机位置
    var jx=(Math.random()-0.5)*r.width*0.55;
    var jy=(Math.random()-0.5)*r.height*0.3;
    var x=cx+jx, y=cy+jy;
    var drop=document.createElement('span');
    drop.className='rdrop';
    // 随机大小：6~15px 长丝
    var sz=6+Math.random()*9;
    drop.style.width=(sz*0.22)+'px';
    drop.style.height=sz+'px';
    drop.style.margin='-'+(sz/2)+'px 0 0 -'+(sz*0.11)+'px';
    drop.style.left=x+'px';
    drop.style.top=y+'px';
    grid.appendChild(drop);
    // 随机速度 + 随机延迟 + 横向风感漂移
    var dur=500+Math.random()*260;
    var delay=seq*46+Math.random()*110;
    var drift=(Math.random()-0.5)*70;
    maxEnd=Math.max(maxEnd,delay+dur);
    drop.animate([
      {transform:'translateY(-42vh) translateX('+(drift*0.7)+'px) scaleY(.7)',opacity:0},
      {transform:'translateY(-13vh) translateX('+(drift*0.3)+'px) scaleY(1.05)',opacity:1},
      {transform:'translateY(0) translateX(0) scaleY(1.1)',opacity:1}
    ],{duration:dur,delay:delay,easing:'cubic-bezier(.45,0,.85,.4)',fill:'forwards'});
    setTimeout((function(dropEl,cardEl,x,y){
      return function(){
        dropEl.remove();
        cardEl.classList.add('revealed');
        var sp=document.createElement('span');
        sp.className='splash';
        sp.style.left=x+'px';sp.style.top=y+'px';
        grid.appendChild(sp);
        var spSz=12+Math.random()*10;
        sp.style.width=spSz+'px';sp.style.height=spSz+'px';sp.style.margin='-'+(spSz/2)+'px 0 0 -'+(spSz/2)+'px';
        sp.animate([
          {transform:'scale(.2)',opacity:.85},
          {transform:'scale(2)',opacity:0}
        ],{duration:600,easing:'cubic-bezier(.16,1,.3,1)'});
        setTimeout(function(){sp.remove();},620);
      };
    })(drop,card,x,y),delay+dur);
  });
  setTimeout(function(){grid.classList.remove('forming');},maxEnd+720);
}
function watchFormation(secId,panelGetter,once){
  var el=document.getElementById(secId);
  if(!el)return;
  if(!('IntersectionObserver' in window)){panelGetter();return;}
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){panelGetter();if(once)io.disconnect();}
    });
  },{threshold:.28});
  io.observe(el);
}
watchFormation('series',function(){
  var active=document.querySelector('.series-panel.active');
  if(active)rainFormation(active);
},true);
watchFormation('collection',function(){
  var sec=document.getElementById('collection');
  if(sec&&!sec.classList.contains('forming'))rainFormation(sec);
},false);
/* 雨之星座：卡片灵动散落 + 金线串联 + 漂浮 */
function seedRand(str){
  var h=2166136261;
  for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
  return function(){h=Math.imul(h^h>>>15,1|h);h^=h+Math.imul(h^h>>>7,61|h);return ((h^h>>>14)>>>0)/4294967296;}
}
function scatterPanel(panel){
  var grid=panel.querySelector('.frag-grid');
  if(!grid)return;
  var links=grid.querySelectorAll('.frag-link');
  if(!links.length)return;
  // 移动端回退到单列
  if(window.innerWidth<768){links.forEach(function(a){a.style.left='';a.style.top='';a.style.animation='';});grid.style.height='';grid.querySelectorAll('.constel-svg').forEach(function(s){s.remove();});return;}
  var pid=panel.getAttribute('data-panel')||'s';
  var rnd=seedRand(pid);
  var W=grid.clientWidth||960;
  var n=links.length;
  var CW=240, CH=137;
  var cols = n<=3 ? 3 : n<=4 ? 4 : n<=6 ? 4 : 4;
  var rows = Math.ceil(n/cols);
  var H = rows*(CH+88)+60;
  grid.style.height=H+'px';
  var cellW=(W-40)/cols, cellH=(H-70)/rows;
  var pts=[];
  // 打乱卡片分配到的网格单元，制造散落感
  var slots=[];
  for(var i=0;i<n;i++)slots.push(i);
  for(var i=slots.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var t=slots[i];slots[i]=slots[j];slots[j]=t;}
  for(var i=0;i<n;i++){
    var s=slots[i];
    var col=s%cols, row=Math.floor(s/cols);
    // 奇偶行错位半个单元，制造灵动感
    var offsetX=(row%2)*cellW*0.18;
    var baseX=20+col*cellW+offsetX;
    var baseY=50+row*cellH;
    // 单元内大随机偏移（保证不越界不重叠）
    var jx=rnd()*(cellW-CW-30);
    var jy=rnd()*(cellH-CH-40);
    var x=baseX+jx;
    var y=baseY+jy;
    x=Math.max(16,Math.min(W-CW-16,x));
    y=Math.max(46,Math.min(H-CH-30,y));
    pts[i]={x:x,y:y};
  }
  // 定位卡片
  links.forEach(function(a,i){
    if(!pts[i])return;
    a.style.left=pts[i].x+'px';
    a.style.top=pts[i].y+'px';
    a.style.animationDelay=(-(rnd()*9))+'s';
  });
  // 画星座连线
  var oldSvg=grid.querySelector('.constel-svg');
  if(oldSvg)oldSvg.remove();
  var NS='http://www.w3.org/2000/svg';
  var svg=document.createElementNS(NS,'svg');
  svg.setAttribute('class','constel-svg');
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.setAttribute('preserveAspectRatio','none');
  // 贪心最近邻：从左上角点出发，串成连续星轨，保证每张卡都连到
  var visited=new Array(n).fill(false);
  var order=[];
  var cur=-1;
  for(var i=0;i<n;i++){
    if(!pts[i])continue;
    if(cur<0 || pts[i].y<pts[cur].y || (pts[i].y===pts[cur].y && pts[i].x<pts[cur].x))cur=i;
  }
  if(cur>=0){visited[cur]=true;order.push(cur);}
  while(order.length<n){
    var last=order[order.length-1], best=-1, bd=Infinity;
    for(var j=0;j<n;j++){
      if(!pts[j]||visited[j])continue;
      var dx=pts[j].x-pts[last].x, dy=pts[j].y-pts[last].y;
      var d=dx*dx+dy*dy;
      if(d<bd){bd=d;best=j;}
    }
    if(best<0)break;
    visited[best]=true;order.push(best);
  }
  var segPaths=[];
  var pathD='';
  for(var k=0;k<order.length;k++){
    var idx=order[k];
    var px=pts[idx].x+CW/2, py=pts[idx].y+CH*0.3;
    if(k===0)pathD+='M '+px+' '+py;
    else{
      var pidx=order[k-1];
      var mx=(pts[pidx].x+CW/2+px)/2;
      pathD+=' Q '+mx+' '+(Math.min(pts[pidx].y,pts[idx].y)-44)+' '+px+' '+py;
    }
  }
  if(pathD){
    var path=document.createElementNS(NS,'path');
    path.setAttribute('d',pathD);
    path.style.strokeDasharray='1800';
    path.style.strokeDashoffset='1800';
    path.style.opacity='0';
    svg.appendChild(path);
    // 等卡片全部展现后，连线自起点向终点描画渐显
    var drawDelay=Math.min(2200, n*95+950);
    setTimeout(function(){
      path.style.transition='stroke-dashoffset 2.4s cubic-bezier(.4,0,.2,1), opacity .7s ease';
      path.style.strokeDashoffset='0';
      path.style.opacity='.3';
    },drawDelay);
  }
  // 逐段连线（用于 hover 星座点亮）
  for(var k=1;k<order.length;k++){
    var a1=order[k-1], a2=order[k];
    if(!pts[a1]||!pts[a2])continue;
    var x1=pts[a1].x+CW/2, y1=pts[a1].y+CH*0.3;
    var x2=pts[a2].x+CW/2, y2=pts[a2].y+CH*0.3;
    var mx2=(x1+x2)/2;
    var seg=document.createElementNS(NS,'path');
    seg.setAttribute('class','constel-seg');
    seg.setAttribute('data-a',a1);
    seg.setAttribute('data-b',a2);
    seg.setAttribute('d','M '+x1+' '+y1+' Q '+mx2+' '+(Math.min(pts[a1].y,pts[a2].y)-44)+' '+x2+' '+y2);
    seg.style.stroke='#d4b660';
    seg.style.strokeWidth='1.4';
    seg.style.strokeLinecap='round';
    seg.style.fill='none';
    seg.style.opacity='0';
    seg.style.strokeDasharray='240';
    seg.style.strokeDashoffset='240';
    svg.appendChild(seg);
    segPaths.push(seg);
  }
  // 节点光点
  var nodes=[];
  for(var i=0;i<n;i++){
    if(!pts[i])continue;
    var cnode=document.createElementNS(NS,'circle');
    cnode.setAttribute('class','c-node c-glow');
    cnode.setAttribute('data-node',i);
    cnode.setAttribute('cx',pts[i].x+CW/2);
    cnode.setAttribute('cy',pts[i].y+CH*0.3);
    cnode.setAttribute('r','3');
    svg.appendChild(cnode);
    nodes.push(cnode);
  }
  grid.appendChild(svg);
  // 星座点亮：hover 卡片 → 节点亮起 + 相邻线段微光流动 + 其他卡微沉
  links.forEach(function(a,i){
    a.addEventListener('mouseenter',function(){
      nodes.forEach(function(nd){
        if(nd.getAttribute('data-node')==String(i)){nd.setAttribute('r','5');nd.style.opacity='1';nd.style.filter='drop-shadow(0 0 6px rgba(212,182,96,.9))';}
        else{nd.style.opacity='.35';}
      });
      segPaths.forEach(function(sp){
        var da=sp.getAttribute('data-a'),db=sp.getAttribute('data-b');
        if(da==String(i)||db==String(i)){
          sp.style.opacity='.8';
          sp.style.transition='none';
          sp.style.strokeDashoffset='240';
          requestAnimationFrame(function(){requestAnimationFrame(function(){
            sp.style.transition='stroke-dashoffset .9s ease';
            sp.style.strokeDashoffset='0';
          });});
        }else{
          sp.style.opacity='0';
        }
      });
      links.forEach(function(b){
        if(b!==a)b.style.opacity='.55';
      });
    });
    a.addEventListener('mouseleave',function(){
      nodes.forEach(function(nd){nd.setAttribute('r','3');nd.style.opacity='';nd.style.filter='';});
      segPaths.forEach(function(sp){sp.style.opacity='0';sp.style.strokeDashoffset='240';});
      links.forEach(function(b){b.style.opacity='';});
    });
  });
}
function scatterAll(){
  document.querySelectorAll('.series-panel').forEach(function(p){
    if(p.classList.contains('active'))scatterPanel(p);
  });
}
setTimeout(function(){scatterAll();},120);
window.addEventListener('resize',function(){scatterAll();});
/* 顶部金色雨线滚动进度 */
(function(){
var bar=document.getElementById('rainProgress');
if(!bar)return;
function upd(){
  var h=document.documentElement.scrollHeight-window.innerHeight;
  if(h<=0){bar.style.width='0';return;}
  var t=Math.min(1,Math.max(0,window.scrollY/h));
  bar.style.width=(t*100)+'%';
}
window.addEventListener('scroll',upd,{passive:true});
window.addEventListener('resize',upd,{passive:true});
upd();
})();
/* D 卡片 3D 视差 */
(function(){
var els=document.querySelectorAll('.series-panel .frag-link');
els.forEach(function(a){
  var card=a.querySelector('.frag-card');
  if(!card)return;
  a.addEventListener('mousemove',function(e){
    var r=a.getBoundingClientRect();
    var cx=e.clientX-r.left, cy=e.clientY-r.top;
    var rx=((cy/r.height)-.5)*-5;
    var ry=((cx/r.width)-.5)*5;
    card.style.transform='perspective(700px) rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg)';
  });
  a.addEventListener('mouseleave',function(){
    card.style.transform='';
  });
});
})();
/* ══ Codex enrichment JS ══ */
(function(){
'use strict';
var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var root=document.getElementById('rainTime'),wrap=root&&root.querySelector('.rt-img-wrap');
/* 瓶展台交互：鼠标视差光晕 + 点击涟漪 + 触摸滑动 */
(function(){
if(!root||!wrap)return;
var stage=wrap.querySelector('.re-bottle-stage');
var bottle=stage?stage.querySelector('.re-series-bottle'):null;
wrap.addEventListener('pointermove',function(e){if(e.pointerType==='touch'||reduced)return;var r=wrap.getBoundingClientRect();root.style.setProperty('--re-mx',((e.clientX-r.left)/r.width-.5)*24+'px');root.style.setProperty('--re-my',((e.clientY-r.top)/r.height-.5)*18+'px')});
wrap.addEventListener('pointerleave',function(){root.style.setProperty('--re-mx','0px');root.style.setProperty('--re-my','0px')});
wrap.addEventListener('click',function(e){if(e.target.closest('button')||reduced)return;var r=wrap.getBoundingClientRect(),rp=document.createElement('i');rp.className='re-ripple';rp.style.left=(e.clientX-r.left)+'px';rp.style.top=(e.clientY-r.top)+'px';wrap.appendChild(rp);setTimeout(function(){rp.remove()},1000)});
var touchX=0;wrap.addEventListener('touchstart',function(e){touchX=e.changedTouches[0].clientX},{passive:true});wrap.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>44){var ev=new CustomEvent('rainTouchSwipe',{detail:{dir:dx<0?1:-1}});root.dispatchEvent(ev)}},{passive:true});
root.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();document.getElementById('rtPrev').click()}if(e.key==='ArrowRight'){e.preventDefault();document.getElementById('rtNext').click()}});
root.addEventListener('rainTouchSwipe',function(e){if(e.detail.dir>0)document.getElementById('rtNext').click();else document.getElementById('rtPrev').click()});
})();
/* 臻品雨酿：镀金拱顶长廊 */
(function(){
var collection=document.getElementById('collection'),gallery=collection&&collection.nextElementSibling;
if(gallery&&gallery.classList.contains('frag-grid')){
  gallery.classList.add('re-collection-gallery');
  /* 包 wrapper + 左右按钮 */
  var gw=document.createElement('div');gw.className='re-gallery-wrap';
  gallery.parentNode.insertBefore(gw,gallery);gw.appendChild(gallery);
  var prevBtn=document.createElement('button');prevBtn.className='re-gallery-nav re-gallery-prev';prevBtn.setAttribute('aria-label','上一张');prevBtn.innerHTML='&#10094;';
  var nextBtn=document.createElement('button');nextBtn.className='re-gallery-nav re-gallery-next';nextBtn.setAttribute('aria-label','下一张');nextBtn.innerHTML='&#10095;';
  gw.appendChild(prevBtn);gw.appendChild(nextBtn);
  prevBtn.addEventListener('click',function(){gallery.scrollBy({left:-430,behavior:'smooth'})});
  nextBtn.addEventListener('click',function(){gallery.scrollBy({left:430,behavior:'smooth'})});
  /* 按钮 fixed 精确贴在长廊两侧 */
  function placeNav(){
    var r=gallery.getBoundingClientRect();
    var vh=window.innerHeight;
    prevBtn.style.left=(r.left+14)+'px';
    prevBtn.style.top=(r.top+r.height/2)+'px';
    nextBtn.style.left=(r.right-14-nextBtn.offsetWidth)+'px';
    nextBtn.style.top=(r.top+r.height/2)+'px';
    var show=(r.top<vh&&r.bottom>0);
    prevBtn.style.display=show?'flex':'none';
    nextBtn.style.display=show?'flex':'none';
  }
  window.addEventListener('resize',placeNav);
  (function navLoop(){placeNav();requestAnimationFrame(navLoop);})();
  var vaultCards=Array.prototype.slice.call(gallery.querySelectorAll('.frag-link'));
  vaultCards.forEach(function(card,i){card.style.setProperty('--vault-delay',(i*115)+'ms');card.classList.add(reduced?'re-vault-open':'re-vault-sealed')});
  function focusVault(){
    if(window.innerWidth<=768){vaultCards.forEach(function(c){c.classList.remove('is-center','is-near','is-far')});return}
    prevBtn.disabled=gallery.scrollLeft<=8;
    nextBtn.disabled=gallery.scrollLeft>=gallery.scrollWidth-gallery.clientWidth-8;
    var gr=gallery.getBoundingClientRect(),center=gr.left+gr.width/2,rank=vaultCards.map(function(c){var r=c.getBoundingClientRect();return{card:c,d:Math.abs(r.left+r.width/2-center)}}).sort(function(a,b){return a.d-b.d});
    rank.forEach(function(x,i){x.card.classList.toggle('is-center',i===0);x.card.classList.toggle('is-near',i===1);x.card.classList.toggle('is-far',i>1)});
  }
  if(!reduced&&'IntersectionObserver'in window){var vio=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){vaultCards.forEach(function(c){c.classList.remove('re-vault-sealed');c.classList.add('re-vault-open')});vio.disconnect()}})},{threshold:.16});vio.observe(gallery)}
  else vaultCards.forEach(function(c){c.classList.add('re-vault-open')});
  var vaultRaf=0;gallery.addEventListener('scroll',function(){cancelAnimationFrame(vaultRaf);vaultRaf=requestAnimationFrame(focusVault)},{passive:true});
  window.addEventListener('resize',function(){cancelAnimationFrame(vaultRaf);vaultRaf=requestAnimationFrame(focusVault)});
  setTimeout(focusVault,180);
}
})();
})();
console.log("%c[RAIN] Perfume as Rain %c已就绪","color:#b8943e;font-size:1.1em","color:#b8a888");
