/* Local phototropism. A patch stores absorbed light, not wall-clock age. */
(() => {
  'use strict';
  const stage=document.querySelector('.atelier');
  const canvas=stage.querySelector('.sun-garden'),ctx=canvas.getContext('2d');
  const {axis,bud,bead,ribbon,pinna,spray,point,heading,jitter}=window.RainBotany;
  const {sin,cos,PI,exp,min,max,hypot}=Math;
  const motion=matchMedia('(min-width:1025px) and (prefers-reduced-motion:no-preference)');
  const lamp={x:0,y:0,tx:0,ty:0,on:false,power:0,pressed:false};
  const plots=[];
  let w,h,ratio,bottle,copy,frame=0,previous=0,visible=false,id=stage.dataset.exhibit;
  let tick=0,serial=0,scene;
  const surface=(width,height)=>{
    const layer=document.createElement('canvas');
    layer.width=width;layer.height=height;
    return layer;
  };
  function colors(g,...stops){stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
  // A shaft through broken canopy. Precompute penumbra and openings once.
  function makeSun(){
    const tile=surface(620,580),c=tile.getContext('2d');
    c.fillStyle=colors(c.createRadialGradient(310,290,6,310,290,285),
      '#fff7c9d9','#ffeda997','#edd47d47','#ddbb6500');
    c.fillRect(0,0,620,580);
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<115;i++){
      const x=620*jitter(7*i),y=580*jitter(3*i+10),r=18+45*jitter(1+i);
      c.save();c.translate(x,y);c.rotate(jitter(i)*PI);c.scale(1,.38+.42*jitter(i+2));
      c.fillStyle=colors(c.createRadialGradient(0,0,1,0,0,r),'#000b','#0006','#0000');
      c.fillRect(-r,-r,r*2,r*2);c.restore();
    }
    return tile;
  }
  const sunlight=makeSun();
  const exposure=surface(520,520),ec=exposure.getContext('2d');
  function shine(){
    const {x,y,power}=lamp;
    if(power<.003)return;
    const r=215+(lamp.pressed?42:0)+6*sin(tick*1.8);
    ctx.save();
    // Feed the exact scene crop back through a soft aperture, preserving the texture under the ray.
    if(scene.naturalWidth){
      const [left,top,sw,sh]=crop();
      ec.clearRect(0,0,520,520);
      ec.drawImage(scene,(left-x+r)*260/r,(top-y+r)*260/r,sw*260/r,sh*260/r);
      ec.globalCompositeOperation='destination-in';
      ec.fillStyle=colors(ec.createRadialGradient(260,260,36,260,260,260),'#000','#000c','#0004','#0000');
      ec.fillRect(0,0,520,520);
      ec.globalCompositeOperation='source-over';
      ctx.globalAlpha=.89*power;ctx.drawImage(exposure,x-r,y-r,2*r,2*r);
    }
    ctx.globalCompositeOperation='screen';
    ctx.save();ctx.translate(x,y);
    ctx.rotate(.29+.17*x/w);
    const len=y*1.21+120;
    for(let j=0;j<17;j++){
      const offset=(jitter(j+18)-.5)*254+sin(tick*.76+j)*8;
      const width=3+jitter(2*j+7)**3*44;
      const g=ctx.createLinearGradient(0,-len,0,117);
      g.addColorStop(0,'#fffce000');g.addColorStop(.52,'#fff9ce73');g.addColorStop(.79,'#fff5c6dd');g.addColorStop(1,'#fff3b600');
      ctx.fillStyle=g;ctx.globalAlpha=power*(.045+.085*jitter(j+3));
      ctx.beginPath();ctx.moveTo(offset*.38-width*.42,-len);ctx.lineTo(offset*.38+width*.42,-len);
      ctx.lineTo(offset+width,117);ctx.lineTo(offset-width,117);ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha=.82*power;ctx.drawImage(sunlight,x-r*1.28+cos(tick*.61)*8,y-r*1.15,r*2.56,r*2.3);
    ctx.restore();
  }

  function ear(c,path,phase,seed){
    for(let j=0;j<17;j++){
      const t=.68+j*.018,g=bud(phase,t,.115);
      if(!g)continue;
      const a=heading(path,t)+(j%2?1:-1)*g*(.18+.52*jitter(j+seed));
      const size=g*(14-6*j/17);
      c.save();c.translate(...point(path,t));c.rotate(a);
      c.fillStyle=colors(c.createLinearGradient(0,0,size,0),'#7b6123','#d7ac56','#fff6ba');
      c.beginPath();c.ellipse(size*.54,0,size*.53,size*.115,0,0,2*PI);c.fill();
      c.strokeStyle='#f0dd9b';c.lineWidth=.56;c.beginPath();c.moveTo(size*.8,0);c.lineTo(size*1.54,0);c.stroke();c.restore();
    }
  }
  function juniper(c,p,g,seed){
    spray(c,p,g,seed);
    for(let j=0;j<7;j++){
      const t=.19+.103*j,f=bud(g,t,.39);
      if(!f)continue;
      const [x,y]=point(p,t),a=heading(p,t)+(j%2?1:-1)*(.45+.59*jitter(seed+j))*f;
      const l=(65-31*t)*(.65+.56*jitter(j+2*seed));
      spray(c,[x,y,x+cos(a)*l*.58,y+sin(a)*l*.58,x+cos(a)*l*.87,y+sin(a)*l*.87,x+cos(a)*l,y+sin(a)*l-10],f,seed+j);
      if(j%3===1&&f>.61){
        const r=6*bud(f,.61,.34),bx=x+cos(a)*11,by=y+sin(a)*11;
        if(r<.05)continue;
        c.fillStyle=colors(c.createRadialGradient(bx-r*.35,by-r*.48,0,bx,by,r),'#a5b6b4','#4e5e67','#192636');
        c.beginPath();c.arc(bx,by,r,0,2*PI);c.fill();
        c.fillStyle='#544435';c.beginPath();c.arc(bx+1,by-1,r*.28,0,2*PI);c.fill();
      }
    }
  }
  function frond(c,p,g,seed){
    for(let j=0;j<17;j++){
      const t=.18+j*.047;
      for(const side of [-1,1]){
        const u=bud(g,t+.013*side,.19);
        if(!u)continue;
        const s=sin(PI*(t*.91+.075))**.78;
        const a=heading(p,t)+side*u*(1.34-.62*t);
        pinna(c,...point(p,t+.01*side),a,(25+14*jitter(seed+j))*s,5.1*s,u,side,seed+j);
      }
    }
    // A coiled fiddlehead opens as the last pinnae emerge.
    const v=1-bud(g,.7,.33);
    if(v>.005){
      c.save();c.translate(...point(p,g));c.rotate(heading(p,g));c.beginPath();
      for(let j=0;j<=46;j++){
        const a=j*.2,r=10*v*(1-j/56);c.lineTo(sin(a)*r,10*v-cos(a)*r);
      }
      c.strokeStyle='#899846';c.lineWidth=2.4;c.stroke();c.restore();
    }
  }
  // The root stays in the same place. Only newly formed upper nodes lean into the light.
  function grow(plot){
    const {layer,dose,seed}=plot,c=layer.getContext('2d');
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,layer.width,layer.height);
    c.setTransform(1.5,0,0,1.5,315,416);
    const grass=id==='grass-rain',wood=id==='woodrise';
    const count=grass?13:wood?3:5;
    for(let j=0;j<count;j++){
      const g=bud(dose,j*(grass?.049:.124),.46);
      if(!g)continue;
      const k=seed*29+j,side=(j%2?1:-1),spread=j/count;
      const lean=plot.lean+(plot.x-plot.root.x)*.6+side*(14+120*spread)*(.68+.49*jitter(k));
      const height=(206-86*spread)*(.72+.41*jitter(k+3));
      const base=(jitter(k+6)-.5)*(grass?35:15);
      const path=[base,0,base+lean*.1,-height*.4,lean*.51,-height*(.99+spread*.18),lean,-height];
      if(grass&&j%4!==0)ribbon(c,path,g,4.5+3*jitter(k),k*.21);
      else{
        axis(c,path,g,grass?1.1:wood?3:2.6,wood?'#553c24':'#48612a','#d4d479');
        if(grass)ear(c,path,g*1.1,k);
        else if(wood)juniper(c,path,g,k);
        else frond(c,path,g,k);
      }
      if(g>.88&&j%2===0)bead(c,...point(path,.9),bud(g,.88,.12)*(1.9+1.6*jitter(k+6)));
    }
    c.globalCompositeOperation='destination-in';
    c.fillStyle=colors(c.createLinearGradient(0,-31,0,0),'#000','#000c','#0000');
    c.fillRect(-210,-278,420,283);
    c.globalCompositeOperation='source-over';
  }

  // Seek a nearby dark edge in the photograph (a blade, bark furrow or moss).
  // The location is fixed once sampled, so repeated passes extend the same plant.
  const bed=surface(320,200),bc=bed.getContext('2d',{willReadFrequently:true});
  function crop(){
    const scale=max(w/scene.naturalWidth,h/scene.naturalHeight);
    const sw=scene.naturalWidth*scale,sh=scene.naturalHeight*scale;
    return [(w-sw)/2,(h-sh)*({'grass-rain':.43,woodrise:.37,herbarium:.46})[id],sw,sh];
  }
  function rootAt(x,y){
    if(!scene.naturalWidth)return {x,y:y+105};
    const [left,top,sw,sh]=crop();
    bc.drawImage(scene,left*320/w,top*200/h,sw*320/w,sh*200/h);
    const data=bc.getImageData(0,0,320,200).data;
    let best=Infinity,root;
    for(let j=1;j<199;j++)for(let i=1;i<319;i++){
      const px=i*w/320,py=j*h/200;
      const distance=((px-x)/67)**2+((py-min(h-15,y+106))/58)**2;
      if(distance>5)continue;
      const k=4*(j*320+i)+1;
      const edge=max(data[k+4],data[k-4],data[k-1280],data[k+1280])-data[k];
      const cost=distance*29+data[k]*.6-edge*.78;
      if(cost<best){best=cost;root={x:px,y:py}}
    }
    return root||{x,y:y+105};
  }
  function expose(x,y,dt){
    let nearest=Infinity;
    for(const plot of plots)nearest=min(nearest,hypot(plot.x-x,plot.y-y));
    if(nearest>112&&lamp.power>.29){
      if(plots.length===12){
        // Short glances are recycled first, protecting plants raised by a sustained beam.
        const weakest=plots.reduce((a,b)=>a.dose<=b.dose?a:b);
        plots.splice(plots.indexOf(weakest),1);
      }
      plots.push({x,y,root:rootAt(x,y),seed:++serial,lean:0,dose:.045,layer:surface(630,424)});
    }
    for(const plot of plots){
      const d=hypot(plot.x-x,plot.y-y);
      if(d>=192||plot.dose>=1)continue;
      const gain=(1-d/192)**1.35*dt*lamp.power*(lamp.pressed?2.65:1);
      plot.lean+=(max(-46,min(46,(x-plot.x)*.56))-plot.lean)*(1-exp(-gain*5));
      plot.dose=min(1,plot.dose+gain*(.29+.58*exp(-plot.dose*14)));
      grow(plot);
    }
  }
  // Extend each clump into its surroundings. The lower stem fades into the
  // photographed understory, so a new shoot has no hard cut at its base.
  function undergrowth(plot,scale,energy){
    const {root,seed,dose}=plot;
    const reach=bud(dose,0,.28);
    if(reach<.01)return;
    const grass=id==='grass-rain',wood=id==='woodrise';
    const side=root.x<w*.33?-1:1;
    const length=min(345,max(145,h*.94-root.y));
    const offset=side*min(220,length*(.25+.45*jitter(seed+82)));
    const p=[root.x,root.y-26*scale,root.x-side*13,root.y+length*.28,
      root.x+offset*.85,root.y+length*.59,root.x+offset,root.y+length];
    ctx.save();
    ctx.globalAlpha=reach*(.7+.19*energy);
    const shade=colors(ctx.createLinearGradient(root.x,root.y-25,root.x,root.y+length),
      '#28402800',wood?'#58381fce':'#475936ce',wood?'#60482f66':'#5d753854','#47593600');
    axis(ctx,p,1,wood?5.4:grass?2.6:3.2,shade,'#d9cf7e52');
    for(let j=0;j<6;j++){
      const f=.09+j*.117,sign=j%2?1:-1;
      const [x,y]=point(p,f),l=(.35+.84*jitter(j+seed))*(grass?146:82)*scale;
      const leaf=bud(dose,.035+j*.036,.3);
      if(!leaf)continue;
      ctx.globalAlpha=leaf*(1-f)*.64;
      if(grass){
        ribbon(ctx,[x,y,x+sign*l*.04,y-l*.42,x+sign*l*.45,y-l*.77,x+sign*l,y-l*.87],leaf,5*scale,seed+j);
      }else if(wood){
        spray(ctx,[x,y,x+sign*l*.24,y-l*.2,x+sign*l*.59,y-l*.29,x+sign*l,y-l*.71],leaf,seed+j);
      }else{
        pinna(ctx,x,y,-PI/2+sign*(.74+f*.9),l*.92,8*scale,leaf,sign,j+seed);
      }
    }
    ctx.restore();
  }
  function advance(now){
    frame=0;
    const dt=min(.075,max(.001,(now-previous)/1000));previous=now;tick+=dt;
    const follow=1-exp(-dt*14);
    lamp.x+=(lamp.tx-lamp.x)*follow;lamp.y+=(lamp.ty-lamp.y)*follow;
    lamp.power+=(Number(lamp.on)-lamp.power)*(1-exp(-dt*(lamp.on?11:3.5)));
    if(lamp.on){
      const {x,y}=lamp;
      // Split the ray at the glass, so leaves appear on both flanks of an opaque label.
      if(Math.abs(x-bottle.x)<bottle.r&&y>bottle.top&&y<bottle.bottom){
        for(const s of [-1,1])expose(bottle.x+s*(bottle.r+43),y,dt*.82);
      }else expose(x,y,dt);
    }
    ctx.clearRect(0,0,w,h);
    shine();
    for(const plot of plots){
      const dx=lamp.x-plot.x,dist=hypot(dx,lamp.y-plot.y);
      const energy=lamp.power*max(0,1-dist/245);
      const scale=.76+.31*jitter(plot.seed+5);
      undergrowth(plot,scale,energy);
      ctx.save();ctx.translate(plot.root.x,plot.root.y);ctx.scale(scale,scale);
      ctx.transform(1,0,.018*sin(tick*1.4+plot.seed)-energy*dx*.00064,1,0,0);
      ctx.globalAlpha=.87+.13*energy;
      ctx.drawImage(plot.layer,-210,-277,420,283);
      ctx.restore();
    }
    // Let the light continue behind the copy without painting over its ink.
    ctx.save();ctx.globalCompositeOperation='destination-out';
    const veil=ctx.createLinearGradient(copy.x-120,0,copy.right+122,0);
    veil.addColorStop(0,'#0000');veil.addColorStop(.19,'#000d');veil.addColorStop(.81,'#000d');veil.addColorStop(1,'#0000');
    ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);ctx.restore();
    if(lamp.on||lamp.power>.003)frame=requestAnimationFrame(advance);
  }
  function schedule(){
    if(frame||document.hidden||!motion.matches||!visible||stage.dataset.botany==='paused')return;
    previous=performance.now();frame=requestAnimationFrame(advance);
  }
  function halt(){cancelAnimationFrame(frame);frame=0}
  function leave(){lamp.on=lamp.pressed=false;schedule()}
  function reset(){
    halt();plots.length=0;lamp.power=0;lamp.on=lamp.pressed=false;
    stage.removeAttribute('data-lit');ctx.clearRect(0,0,w,h);
    id=stage.dataset.exhibit;
    scene=new Image();scene.src=id+'-scene.webp';
  }
  function measure(){
    const box=stage.getBoundingClientRect(),b=stage.querySelector('.exhibit-bottle').getBoundingClientRect();
    const txt=stage.querySelector('.exhibit-copy').getBoundingClientRect();
    copy={x:txt.x-box.x,right:txt.right-box.x};
    bottle={x:b.x-box.x+b.width/2,top:b.y-box.y,bottom:b.bottom-box.y-52,r:min(b.width,b.height-56)*.214};
    for(const plot of plots){plot.x*=box.width/w;plot.y*=box.height/h;plot.root.x*=box.width/w;plot.root.y*=box.height/h}
    w=box.width;h=box.height;ratio=min(1.5,devicePixelRatio);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);schedule();
  }
  function aim(e){
    if(!motion.matches||e.pointerType==='touch'||stage.dataset.botany==='paused')return;
    if(e.target.closest('button,a,.exhibit-select,.growth-controls')){leave();return}
    const b=stage.getBoundingClientRect();
    lamp.tx=e.clientX-b.x;lamp.ty=e.clientY-b.y;
    if(!lamp.on){lamp.x=lamp.tx;lamp.y=lamp.ty}
    lamp.on=true;stage.setAttribute('data-lit','');schedule();
  }
  stage.addEventListener('pointermove',aim,{passive:true});
  stage.addEventListener('pointerdown',e=>{if(e.button===0){aim(e);lamp.pressed=lamp.on}});
  window.addEventListener('pointerup',()=>lamp.pressed=false);
  stage.addEventListener('pointerleave',leave);
  stage.addEventListener('pointercancel',leave);
  window.addEventListener('blur',leave);
  window.addEventListener('scroll',leave,{passive:true});
  stage.querySelector('.sun-reset').addEventListener('click',reset);
  stage.addEventListener('scentchange',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){leave();halt()}else schedule()});
  motion.addEventListener('change',reset);
  new ResizeObserver(measure).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();else halt()}).observe(stage);
  new MutationObserver(()=>{if(stage.dataset.botany==='paused')halt();else schedule()})
    .observe(stage,{attributes:true,attributeFilter:['data-botany']});
  measure();reset();
})();

