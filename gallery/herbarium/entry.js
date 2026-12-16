// Hall VII · a bead of rain, the greenhouse ribs, then the living exhibition.
(()=>{
  const root=document.documentElement, stage=document.querySelector('.atelier');
  const overlay=document.querySelector('#arrival'), canvas=overlay.querySelector('canvas');
  const skip=document.querySelector('#skip'), replay=document.querySelector('#replay');
  const gate=overlay.querySelector('.gate'), overture=overlay.querySelector('.overture');
  const ctx=canvas.getContext('2d'), quiet=matchMedia('(prefers-reduced-motion:reduce)');
  const bottle=stage.querySelector('.exhibit-bottle'), copy=stage.querySelector('.exhibit-copy');
  const scene=stage.querySelector('.atelier-scene');
  const ui=[document.querySelector('.rain-shell'),copy,
    stage.querySelector('.exhibit-select')];
  const hall=new Image(), leaf=new Image();
  const tau=2*Math.PI;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function ease(x){x=clamp(x);return x*x*(3-2*x)}
  // Measured piano onsets in the 5.98 s excerpt of Clair de lune.
  // Interpolate the actions independently of the clock given to the player.
  function take(points){
    const slopes=points.slice(1).map(([t,v],i)=>(v-points[i][1])/(t-points[i][0]));
    const speed=points.map((_,i)=>{
      const a=slopes[i-1],b=slopes[i];
      return a*b>0 ? 2*a*b/(a+b) : 0;
    });
    return t=>{
      let i=0;
      while(i<points.length-2&&t>points[i+1][0])i++;
      const [a,x]=points[i],[b,y]=points[i+1],u=clamp((t-a)/(b-a));
      return x+(y-x)*ease(u)+(b-a)*u*(1-u)*((1-u)*speed[i]-u*speed[i+1]);
    };
  }
  const dewTime=take([[0,0],[.39,.26],[.625,.59],[.845,.87],[1.09,1.13],
    [1.30,1.37],[1.49,1.466],[1.555,1.52],[1.775,1.73],[2.045,1.972],
    [2.265,2.27],[2.55,2.67]]);
  const sap=take([[2.215,0],[2.39,.074],[2.57,.392],[2.73,.59],[2.88,.691],
    [3.20,.887],[3.46,1.234],[3.68,1.37],[3.79,1.49],[4.16,1.94],[4.72,2.48]]);
  // The absolute angle and the time used to release a strand must agree.
  const hingeTime=take([[2.42,2.6],[2.57,2.89],[2.88,3.14],[3.20,3.32],
    [3.46,3.52],[3.66,3.62],[3.79,3.747],[4.035,3.99],[4.155,4.153],
    [4.30,4.329],[4.49,4.44],[4.71,4.84],[4.96,5.1]]);
  // Climb the left jamb, drift back as the bindings pull taut, then cross
  // the threshold on the next bass note. The conservatory is a deeper plane.
  const distance=take([[1.68,1.21],[2.265,1],[2.57,.909],[2.88,.864],
    [3.2,.875],[3.46,.898],[3.79,1.014],[4.155,.917],[4.36,.782],
    [4.49,.746],[4.71,.433],[4.94,.209],[5.14,.146]]);
  const drift=take([[2.265,0],[2.57,.096],[2.88,.194],[3.20,.115],[3.46,.023],
    [3.79,-.029],[4.155,-.052],[4.49,-.034],[4.81,0]]);
  const rise=take([[2.265,0],[2.57,-.088],[2.88,-.04],[3.20,.078],[3.46,.127],
    [3.79,.046],[4.155,.018],[4.4,-.016],[4.79,0]]);
  let w,h,unit,roomHeight,start,frame,vines,pausedAt,done=false,run=0;
  const elapsed=()=>Math.max(0,((pausedAt??performance.now())-start)/1000);
  function visibility(){
    if(document.hidden)pausedAt=performance.now();
    else if(pausedAt!==undefined){
      start+=performance.now()-pausedAt;
      pausedAt=undefined;
    }
  }
  const motion=(el,keys,ms)=>el.animate(keys,{duration:ms,easing:'cubic-bezier(.2,.72,.23,1)'});
  function settle(animated=false){
    if(done)return;
    done=true;
    clearTimeout(window.entryTimeout);
    document.removeEventListener('visibilitychange',visibility);
    cancelAnimationFrame(frame);
    const restore=document.activeElement===skip;
    root.classList.remove('arriving','rolling','through','bloom');
    vines=null;
    gate.querySelectorAll('canvas').forEach(layer=>layer.remove());
    canvas.width=canvas.height=1;
    stage.inert=false;
    scene.style.removeProperty('transform');
    scene.style.removeProperty('filter');
    stage.style.removeProperty('--canopy-edge');
    stage.dataset.phase='idle';
    stage.dispatchEvent(new Event('hallready'));
    window.RainGalleryMusic?.room();
    if(restore&&!replay.hidden)replay.focus({preventScroll:true});
    if(animated && !quiet.matches){
      for(const el of ui)motion(el,[{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],530);
    }
  }
  stage.addEventListener('scentchange',()=>{
    if(quiet.matches||!done)return;
    motion(bottle,[{opacity:.18,filter:'brightness(2)',scale:'.94'},{opacity:1,filter:'none',scale:'1'}],570);
    motion(copy,[{opacity:.2,translate:'12px 0'},{opacity:1,translate:'0 0'}],450);
  });
  replay.hidden=!ctx||quiet.matches;
  if(!ctx){settle();return}
  skip.addEventListener('click',()=>settle());
  replay.addEventListener('click',()=>begin(true));
  window.addEventListener('keydown',event=>{
    if(done||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key==='Escape'||(['Enter',' '].includes(event.key)&&!event.target.closest?.('#rainGallerySound'))){
      event.preventDefault();
      settle();
    }
  });
  // Pollen follows the light after the camera settles.
  const motes=document.createElement('div');
  motes.className='motes';
  motes.setAttribute('aria-hidden','true');
  for(let i=0;i<32;i++){
    const dot=document.createElement('i');
    dot.style.cssText=`left:${13+(i*13.74)%71}%;top:${8+i*19.93%69}%;animation-delay:-${i*1.57}s;animation-duration:${6+i%6}s`;
    motes.append(dot);
  }
  for(let i=0;i<34;i++){
    const drop=document.createElement('b');
    drop.style.cssText=`left:${(i*23.71)%100}%;animation-delay:-${(i*1.618)%4}s;animation-duration:${2+i%4*.64}s`;
    motes.append(drop);
  }
  stage.append(motes);
  quiet.addEventListener('change',()=>{
    replay.hidden=quiet.matches;
    if(quiet.matches)settle();
  });
  window.addEventListener('pagehide',()=>settle());
  function size(){
    w=innerWidth;h=innerHeight;unit=Math.min(w,h);
    roomHeight=scene.offsetHeight||h;
    const dpr=Math.min(1.65,devicePixelRatio,2300/Math.max(w,h));
    canvas.width=w*dpr;canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function glow(x,y,r,strength){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,255,225,'+strength+')');
    g.addColorStop(.22,'rgba(255,215,135,'+strength*.45+')');
    g.addColorStop(1,'rgba(255,221,150,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  // Build the lens once. A ray crossing a sphere bends at both interfaces.
  // Compress the horizon towards the rim and reflect the leaf in the meniscus.
  const lens=document.createElement('canvas');
  // File previews can draw local images but cannot sample their pixels.
  // Project concentric discs through the same lens using only drawImage.
  function projectLens(n){
    lens.width=lens.height=n;
    const glass=lens.getContext('2d');
    glass.setTransform(n/2,0,0,n/2,n/2,n/2);
    for(let i=40;i>0;i--){
      const radius=i/40,d=(i-.5)/40,z=Math.sqrt(1-d*d);
      const bend=Math.min(1.6,Math.tan(2*(Math.asin(d)-Math.asin(d/1.333)))/d);
      const edge=.08+.9*(1-z)**2.6;
      glass.save();
      glass.beginPath();glass.arc(0,0,radius,0,tau);glass.clip();
      glass.fillStyle='#071715';glass.fillRect(-1,-1,2,2);
      glass.save();
      glass.scale(-1/(296*bend),-1/(155*bend));
      glass.globalAlpha=(.47+.5*z)*(1-edge);
      glass.drawImage(hall,-485,-250,960,540);
      glass.restore();
      glass.scale(-1/(850*z),1/(410*z));
      glass.globalCompositeOperation='lighter';
      glass.globalAlpha=edge+.12;
      glass.drawImage(leaf,-471,-212,960,540);
      glass.restore();
    }
  }
  function refract(){
    const map=document.createElement('canvas'), n=320;
    map.width=960;map.height=540;
    const c=map.getContext('2d',{willReadFrequently:true});
    const sample=img=>{
      c.drawImage(img,0,0,960,540);
      return c.getImageData(0,0,960,540).data;
    };
    let view,canopy;
    try{view=sample(hall);canopy=sample(leaf)}
    catch(error){
      if(error.name==='SecurityError')return projectLens(n);
      throw error;
    }
    lens.width=lens.height=n;
    const glass=lens.getContext('2d'),pixels=glass.createImageData(n,n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=(i+.5)*2/n-1, y=(j+.5)*2/n-1;
      const d=Math.hypot(x,y), z=Math.sqrt(Math.max(0,1-d*d));
      const angle=2*(Math.asin(Math.min(.999,d))-Math.asin(Math.min(.999,d)/1.333));
      const bend=Math.min(1.6,Math.tan(angle)/d);
      const through=4*(Math.round(485-x*296*bend)+960*Math.round(250-y*155*bend));
      const mirror=4*(Math.round(471+x*z*850)+960*Math.round(212+y*z*410));
      const edge=.08+.9*Math.pow(1-z,2.6);
      const glint=Math.exp(-(((d-.926)/.041)**2))*Math.max(0,y*.77+x*.63)**3;
      const light=(.47+.5*z-.16*y)*(1-.86*Math.exp(-(((d-.83)/.12)**2)));
      const pos=4*(j*n+i);
      for(let k=0;k<3;k++){
        pixels.data[pos+k]=view[through+k]*light*(1-edge)+canopy[mirror+k]*(edge+.12)+glint*(245-k*44);
      }
      pixels.data[pos+3]=255;
    }
    glass.putImageData(pixels,0,0);
  }
  function flare(x,y,r,a){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    glow(0,0,r,.92);
    ctx.scale(1,.045);glow(0,0,r*1.8,1);ctx.scale(.055,18);
    glow(0,0,r,1);ctx.restore();
  }
  function bead(x,y,r,stretch,neck=0,shine=0){
    ctx.save();ctx.translate(x,y);ctx.scale(r,r*stretch);
    // A narrowing liquid bridge blends into the shoulder of the free sphere.
    const top=-1-neck, pinch=.042+.06*neck;
    const contour=new Path2D();
    if(neck<.005){
      contour.arc(0,0,1,0,tau);
    }else{
      contour.moveTo(-pinch,top);
      contour.bezierCurveTo(-.05,top+neck*.84,-1,-.86,-1,0);
      contour.bezierCurveTo(-1,1.33,1,1.33,1,0);
      contour.bezierCurveTo(1,-.86,.05,top+neck*.84,pinch,top);
      contour.closePath();
    }
    ctx.save();ctx.clip(contour);
    const bridge=ctx.createLinearGradient(-.52,0,.52,0);
    for(const [p,c] of [[0,'#a6b9a3'],[.2,'#19342b'],[.37,'#d7d497'],[.43,'#425f4a'],[.52,'#0c1f1a'],[.69,'#95bcb0'],[1,'#223728']])bridge.addColorStop(p,c);
    ctx.fillStyle=bridge;ctx.fillRect(-1,top,2,2+neck);
    ctx.drawImage(lens,-1,top,2,2+neck);
    const rim=ctx.createLinearGradient(-.64,-.9,.6,.88);
    for(const [p,c] of [[0,'#fbffe788'],[.09,'#1f402b'],[.21,'#f6ffd5'],[.3,'#c9e6e799'],[.45,'#10282033'],[.72,'#f1d4847a'],[.92,'#fff5b8'],[1,'#fffcdb']])rim.addColorStop(p,c);
    ctx.strokeStyle=rim;ctx.lineWidth=.046;ctx.stroke(contour);
    ctx.globalCompositeOperation='screen';
    ctx.save();ctx.rotate(.49);ctx.scale(1,.46);
    glow(-.74,-.62,.46,.47);ctx.restore();
    for(const [x1,y1,rx,ry,rot,c] of [
      [-.52,-.59,.19,.034,-.72,'#ffffe9ed'],[-.375,-.685,.051,.025,-.61,'#ffffdd'],
      [-.71,-.38,.038,.104,.48,'#fffeda93'],[.62,-.53,.028,.16,-.68,'#ffea978a'],
      [.38,.78,.22,.024,-.46,'#ffffdeed'],[-.36,.77,.092,.012,.46,'#e6fcffdc']
    ]){
      ctx.beginPath();ctx.ellipse(x1,y1,rx,ry,rot,0,tau);ctx.fillStyle=c;ctx.fill();
    }
    glow(.42,.76,.36,.91);
    ctx.restore();
    flare(.43,.78,.68,shine*.84);
    glow(-.47,-.62,.2,.65);
    ctx.restore();
  }
  // Two planes of rain. Backlit streaks, then droplets near the camera.
  function rain(t){
    ctx.save();
    ctx.lineCap='round';
    const wind=Math.sin(t*1.27)*6;
    for(let i=1;i<=Math.min(180,w*.19);i++){
      const depth=(i*17.487)%1;
      const speed=(.31+depth*.58);
      const k=(i*93.573+t*speed)%1;
      const x=(i*.618034%1)*w-k*38+wind, y=k*h;
      const length=unit*(.008+depth*depth*.035);
      const strength=Math.sin(k*Math.PI)*(.13+depth*.16);
      ctx.globalAlpha=strength;
      ctx.lineWidth=.37+depth**6*1.04;
      ctx.strokeStyle=i%4===0?'#ffe8a8':'#c5e4de';
      ctx.beginPath();ctx.moveTo(x+length*.05,y-length);ctx.lineTo(x,y);ctx.stroke();
      if(i%8===1)glow(x,y,unit*.004,.91);
    }
    ctx.restore();
  }
  function macro(t){
    const fall=clamp((t-1.52)/.75),pull=ease(t/2.27),grow=ease(t/1.54);
    const scale=Math.max(w/1672,h/941)*(1.28-.24*pull);
    const tip=h*(.435-.186*ease(t/1.71)-.46*fall*fall);
    const r=Math.min(w*1.5,h)*(.016+.041*grow);
    const neck=.075+.31*grow+.39*ease((t-1.3)/.22);
    const stretch=1+.08*grow;
    const pendant=tip+h*.46*fall*fall+r*stretch*(1+neck);
    const y=pendant+(h*.46+Math.min(h*.29,w*.34)*.154-h*.249-r*stretch*1.775)*fall*fall;
    // Pan towards the attachment point. Bring the meniscus onto the centre
    // line before it detaches so the free drop lands on the lock.
    const x=w*.5+unit*(.112*(1-ease((t-.14)/.99))-.012*Math.sin(Math.PI*ease((t-.59)/.93)));
    ctx.save();ctx.globalAlpha=1-ease((t-1.78)/.74);
    ctx.fillStyle='#071e1c';ctx.fillRect(0,0,w,h);
    ctx.drawImage(leaf,x-840*scale,tip-430*scale,1672*scale,941*scale);
    const shade=ctx.createLinearGradient(0,tip,0,tip+480*scale);
    shade.addColorStop(0,'#041b1b00');shade.addColorStop(1,'#071e1c');
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    ctx.restore();
    const bridge=neck*(1-ease(fall*9));
    const bounce=.13*Math.sin(fall*21)*Math.exp(-fall*4);
    if(fall>0){
      const residue=r*.135*ease(fall*12);
      bead(w/2,tip+residue*.98,residue,1,.09);
      if(fall<.53)bead(w/2,tip+r*(.36+fall*1.7)+h*.37*fall*fall,r*.068,1.14);
    }
    const focus=ease((t-2.04)/.52);
    ctx.save();ctx.globalAlpha=1-focus;
    if(focus<1)bead(x,y,r*(1-bounce*.5)*(1-.57*focus),stretch+bounce,bridge,.31+.69*Math.exp(-(((t-1.37)/.19)**2)));
    ctx.restore();
    flare(x,tip,r*.22,.58*(1-fall));
  }
  // Reflection, ignition from the foot of the pillars, then the two hinges release.
  function enter(t){
    const r=Math.min(h*.29,w*.34);
    if(!vines&&window.RainBotany?.climbGate)vines=window.RainBotany.climbGate(gate);
    const climb=sap(t),hinge=hingeTime(t);
    if(vines&&climb>0)vines(climb);
    const unlock=ease((hinge-3.62)/1.23),scale=1/distance(t);
    const gleam=123-137*ease((climb-.086)/1.148);
    gate.style.opacity=ease((t-1.72)/.325)*(1-ease((t-4.78)/.42));
    const dx=r*drift(t),dy=r*rise(t),cx=w*.5+dx,cy=h*.46+dy;
    gate.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+scale+')';
    gate.style.setProperty('--gleam',gleam+'%');
    gate.style.setProperty('--swing',(-104*unlock)+'deg');
    const light=.27*ease((t-3.68)/.58)+.73*ease((t-4.45)/.66);
    // The mobile photograph occupies only the top portion of the room.
    // Carry its horizon through the gate before returning to the live layout.
    const extra=Math.min(.86,Math.max(0,h/roomHeight-1))*(1-ease((t-4.54)/.73));
    const planeY=dy*.28+roomHeight*.47*extra;
    if(t>=4.71&&extra)stage.style.setProperty('--canopy-edge',roomHeight*(1+extra)+'px');
    scene.style.transform='translate3d('+dx*.28+'px,'+planeY+'px,0) scale('+(1.17-.17*light+extra)+')';
    scene.style.filter='saturate('+(.53+.47*light)+') brightness('+(.63+.37*light)+')';
    window.RainBotany?.tear?.(ctx,cx,cy,r*scale,hinge,104*unlock*Math.PI/180);
    flare(cx,cy+r*scale*.154,r*.58,Math.exp(-(((t-2.265)/.16)**2))*.81);
    if(t<4.6){
      const beam=Math.exp(-(((t-3.79)/.22)**2));
      flare(cx,cy+r*scale*.154,r*.91,beam);
      flare(cx,cy-r*scale*1.11,r*.62,Math.exp(-(((t-3.46)/.18)**2)));
    }
    glow(cx,cy,unit*.84,.73*Math.sin(Math.PI*ease((t-4.43)/.56))**3);
  }
  function draw(now){
    if(done)return;
    if(start===undefined){
      start=now;
      clearTimeout(window.entryTimeout);
      document.addEventListener('visibilitychange',visibility);
      window.RainGalleryMusic?.intro(elapsed);
    }
    const t=Math.max(0,((pausedAt??now)-start)/1000);
    if(t>=5.98)return settle(true);
    if(w!==innerWidth||h!==innerHeight)size();
    ctx.clearRect(0,0,w,h);
    if(t<2.55){
      macro(dewTime(t));
      overture.style.opacity=ease((t-.11)/.57)*(1-ease((t-1.28)/.62));
    }
    if(t>=1.72&&t<5.34)enter(t);
    if(t>=4.71&&!root.classList.contains('through')){
      root.classList.add('through');
      motion(bottle,[{opacity:0},{opacity:1}],820);
      const grass=bottle.querySelector('.botanical-growth');
      if(grass)motion(grass,[{scale:'1 .04'},{scale:'1 1'}],1240);
    }
    if(t>=5.285&&!root.classList.contains('bloom')){
      root.classList.add('bloom');
      gate.hidden=true;
      stage.style.removeProperty('--canopy-edge');
      scene.style.removeProperty('filter');scene.style.removeProperty('transform');
      motion(bottle.querySelector('#exhibitBottle'),[{opacity:0,filter:'brightness(2.1)',scale:'.93'},{opacity:1,filter:'none',scale:'1'}],675);
      motion(stage.querySelector('.atelier-heading'),[{opacity:0,translate:'-18px 0'},{opacity:1,translate:'0 0'}],675);
    }
    if(t<5.2)rain(t);
    if(t<.625){ctx.fillStyle='rgba(1,15,13,'+(1-ease(t/.625))+')';ctx.fillRect(0,0,w,h)}
    frame=requestAnimationFrame(draw);
  }
  function begin(manual=false){
    if(quiet.matches)return;
    const id=++run;
    done=false;
    start=pausedAt=undefined;
    gate.hidden=false;
    gate.removeAttribute('style');
    overture.style.opacity=0;
    stage.inert=true;
    stage.dataset.phase='entrance';
    stage.dispatchEvent(new Event('hallintro'));
    root.classList.add('arriving');
    if(manual){
      window.scrollTo({top:0,behavior:'instant'});
      skip.focus({preventScroll:true});
    }
    clearTimeout(window.entryTimeout);
    window.entryTimeout=setTimeout(()=>settle(),13000);
    leaf.src='dew.webp';hall.src='conservatory.webp';
    const art=['arch.svg','doors.svg'].map(src=>{const img=new Image();img.src=src;return img.decode()});
    Promise.all([leaf.decode(),hall.decode(),document.querySelector('#exhibitBottle').decode(),...art,
      window.RainGalleryMusic?.prepareIntro?.()]).then(()=>{
      if(done||id!==run)return;
      refract();size();root.classList.add('rolling');frame=requestAnimationFrame(draw);
    }).catch(()=>{if(id===run)settle()});
  }
  if(!quiet.matches&&root.classList.contains('arriving'))begin();
  else settle();
})();
