// Keep the scent and airborne flecks behind the glass. Paper motion lives in inlay.js.
window.seasonAir=function(canvas,water){
  'use strict';
  const river=seasonRiver(water);
  const ctx=canvas.getContext('2d'),{sin,cos,PI,min,max}=Math;
  const origin=performance.now();
  let W,H,cx,cy,h,raf=0,frame=-100,item=null,small=false;
  const clamp=x=>min(1,max(0,x));
  let seed=157;
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const dust=Array.from({length:41},()=>[noise(),noise(),noise(),noise()]);
  function dot(x,y,r,color,a){
    if(a<.008)return;
    ctx.globalAlpha=clamp(a);ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,max(.12,r),0,PI*2);ctx.fill()
  }
  function path(fn,n,a,width,color){
    if(a<=.005)return;
    ctx.globalAlpha=clamp(a);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();
    for(let k=0;k<=n;k++){const p=fn(k/n);ctx.lineTo(p[0],p[1])}ctx.stroke()
  }
  function breathe(t){
    const rise=(u,f)=>{
      const theta=5.9*u-.54*t;
      const span=h*(.229+u*.14);
      return [cx+cos(theta)*span+f*h*.083*sin(u*9-t*1.16),cy-h*(.033+u*1.016)+h*.057*f*sin(u*11+t*.83)]
    };
    for(let i=0;i<13;i++){
      const f=i/6-1;const low=.011+.14*(.5+.5*sin(.71*t+i*.05)),top=.935+.064*cos(t*.381);
      path(u=>rise(low+(top-low)*u,f),56,(i%5?.044:.093)*(.88+.12*cos(t+i)),i%5?.56:.83,item.accent)
    }
    const count=small?23:dust.length;
    for(let j=0;j<count;j++){
      const [speed,place,q,r]=dust[j],p=(place+t*(.049+speed*.064))%1,xy=rise(p,(q-.5)*2.35);
      dot(xy[0]+14*sin(j+t*.69),xy[1]+7*r,max(.36,r*1.12),j%4?item.accent:'#fff3d3',sin(PI*p)*(.13+q*.34));
    }
  }
  function step(ms){
    raf=requestAnimationFrame(step);
    if(ms-frame<31)return;
    frame=ms;
    river.frame(ms);
    ctx.clearRect(0,0,W,H);
    breathe((ms-origin)/1000);
    ctx.globalAlpha=1
  }
  return {
    resize(w,height,body,level,area){
      W=w;H=height;h=body;cx=w/2;cy=level;small=W<640;
      river.resize(w,height,body,level,area);
      const ratio=min(devicePixelRatio||1,1.6,Math.sqrt(1510000/(W*H)));
      canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
      ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.lineCap='round';ctx.globalCompositeOperation='lighter'
    },
    choose(s,moving){item=s;river.choose(s.id==='migration',moving)},
    run(active){
      cancelAnimationFrame(raf);raf=0;
      river.run(active);
      ctx.clearRect(0,0,W,H);
      if(active&&item)raf=requestAnimationFrame(step)
    }
  }
};

