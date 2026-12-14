// The fill height remains the recipe value. Surface displacement and droplets are local to the glass.
(()=>{
 const fill=document.getElementById('blendBottleFill'),vortex=document.getElementById('blendVortex');
 if(!fill||!vortex)return;
 const glass=fill.parentElement,canvas=document.createElement('canvas');
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 canvas.setAttribute('aria-hidden','true');
 canvas.className='rain-liquid';
 canvas.style.cssText='position:absolute;inset:0;pointer-events:none;width:100%;height:100%;z-index:4';
 glass.append(canvas);
 const media=matchMedia('(min-width:1025px) and (prefers-reduced-motion:no-preference)');
 const nodes=44,level=new Float32Array(nodes),speed=new Float32Array(nodes);
 const drops=[];
 let w,h,frame=0,visible=false,last=0,clock=0,settle=0,previous=0,turn=0,loop=0;
 function resize(){
   w=glass.clientWidth;h=glass.clientHeight;
   canvas.width=w*2;canvas.height=h*2;ctx.setTransform(2,0,0,2,0,0);
 }
 function sync(){
   cancelAnimationFrame(frame);frame=0;
   if(!media.matches||document.hidden||!visible){
     ctx.clearRect(0,0,w,h);drops.length=0;level.fill(0);speed.fill(0);turn=0;
     return;
   }
   last=performance.now();frame=requestAnimationFrame(draw);
 }
 function draw(now){
   frame=0;
   const dt=Math.min(.045,(now-last)/1000);clock+=dt;last=now;
   const y=h-fill.getBoundingClientRect().height;
   const swirling=vortex.classList.contains('swirling');
   turn+=((swirling?1:0)-turn)*(1-Math.exp(-dt*4.5));loop+=dt*turn*9;
   ctx.clearRect(0,0,w,h);
   for(let j=drops.length-1;j>=0;j--){
     const d=drops[j];d.t+=dt;
     if(d.t<0)continue;
     const py=620*d.t*d.t;
     if(py>y){speed[d.node]+=2.8;drops.splice(j,1);continue;}
     ctx.fillStyle='#b69140ac';ctx.beginPath();ctx.ellipse(d.x,py,1.45,2+6*d.t,0,0,Math.PI*2);ctx.fill();
   }
   // A damped wave equation with reflecting walls and a bounded fixed timestep.
   settle+=dt;
   while(settle>=1/90){
     for(let j=0;j<nodes;j++){
       const lap=(level[j-1]??level[j])+(level[j+1]??level[j])-2*level[j];
       speed[j]=(speed[j]+lap*.31-level[j]*.026)*.948;
     }
     for(let j=0;j<nodes;j++)level[j]+=speed[j];
     settle-=1/90;
   }
   if(y<h-.5){
     const top=j=>y+level[j]+turn*(14*Math.exp(-((j-22)**2)/51)-4);
     ctx.beginPath();ctx.moveTo(0,h);
     for(let j=0;j<nodes;j++)ctx.lineTo(j*w/(nodes-1),top(j));
     ctx.lineTo(w,h);ctx.closePath();
     const gold=ctx.createLinearGradient(0,y,0,h);
     gold.addColorStop(0,'#cca64dc9');gold.addColorStop(.08,'#e7be6994');
     gold.addColorStop(.7,'#c994343e');gold.addColorStop(1,'#aa741e7a');
     ctx.fillStyle=gold;ctx.fill();
     ctx.save();ctx.clip();
     for(let i=0;i<26;i++){
       const phase=i*2.4+loop*(.6+.019*i),depth=(i*.618+clock*.067+turn*.11)%1;
       const x=w*(.5+Math.cos(phase)*(.19+.24*Math.sin(i)**2));
       const r=(.7+i%4*.4)*(1+turn*.62);
       ctx.strokeStyle='rgba(255,252,217,'+(.28+.42*turn)+')';ctx.lineWidth=.7;
       ctx.beginPath();ctx.ellipse(x,h-depth*(h-y)+Math.sin(phase)*turn*12,r*(1+turn*3),r,0,0,Math.PI*2);ctx.stroke();
     }
     ctx.restore();
     ctx.beginPath();for(let j=0;j<nodes;j++)ctx.lineTo(j*w/(nodes-1),top(j)+1);
     ctx.strokeStyle='#fffae4e0';ctx.lineWidth=1.3;ctx.stroke();
   }
   if(drops.length||swirling||turn>.004||now-previous<2200)frame=requestAnimationFrame(draw);
 }
 function pour(){
   if(!media.matches||!visible||document.hidden)return;
   previous=performance.now();
   if(!vortex.classList.contains('swirling')&&parseFloat(fill.style.height)>0&&drops.length<10){
     for(let i=0;i<6;i++){
       const node=6+Math.floor(Math.random()*32);
       drops.push({node,x:w*node/(nodes-1),t:-i*.049});
     }
   }
   if(!frame)sync();
 }
 const changes=new MutationObserver(pour);
 changes.observe(fill,{attributes:true,attributeFilter:['style']});
 changes.observe(vortex,{attributes:true,attributeFilter:['class']});
 new ResizeObserver(()=>{resize();sync()}).observe(glass);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(glass);
 media.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 resize();glass.classList.add('has-liquid');
})();