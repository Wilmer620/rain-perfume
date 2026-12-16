(()=>{
  'use strict';
  const $=s=>document.querySelector(s);
  const main=$('#observatory'),canvas=$('#dial'),c=canvas.getContext('2d');
  const root=document.documentElement,quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons=[...document.querySelectorAll('#scents button')];
  const catalogue=window.RainIngredients;
  const seasons=[
    ['春','东方 · 青龙','柑橘调','橙花初白，夜雨里透出新叶的青。','#da8ea6',1.17,0],
    ['夏','南方 · 朱雀','绿叶调','薄荷浸在凉水里，晚风吹动紫藤。','#5e9f90',1.22,0],
    ['秋','西方 · 白虎','花香调','桂花落进红茶，杯底留着日光。','#ce8941',1.23,0],
    ['冬','北方 · 玄武','树脂调','雪落无声，炉火焐暖了没药和琥珀。','#94aec2',1.23,1.5],
    ['辰','四象归一','绿叶调','河岸年年开着相似的花，水却从未回头。','transparent',1.32,-.6]
  ];
  const images=buttons.map(b=>{
    const im=new Image();
    im.src=b.dataset.scent==='migration'?'seasons-mother-recut-v2.webp':'seasons-'+b.dataset.scent+'.webp';
    return im;
  });
  let current=4,turn=0,from=0,target=0,changed=-Infinity;
  const labels=['前调','中调','尾调'];
  function pairs(el,list){
    el.replaceChildren();
    list.forEach((v,i)=>{
      const dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=labels[i];dd.textContent=v;el.append(dt,dd);
    });
  }
  function select(i,animate=true){
    current=i;
    const id=buttons[i].dataset.scent, perfume=catalogue[id];
    const [,aspect,tag,story,hue,fit,dy]=seasons[i];
    main.dataset.scent=id;
    main.style.setProperty('--hue',hue);
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    $('#kind').textContent=(i===4?'典藏款':aspect)+'　·　'+tag;
    $('#scentName').textContent=perfume.cn;
    $('#english').textContent=perfume.en;
    $('#story').textContent=story;
    pairs($('#notes'),perfume.notes.map(a=>a.join(' · ')));
    $('#full').href=$('#detail').href='../../perfume/'+id+'.html';
    $('#folioMark').textContent='四季所生　 /　'+aspect;
    $('#folioTitle').textContent=perfume.cn;
    $('#folioLine').textContent=story;
    pairs($('#impressions'),perfume.moods);
    const bottle=$('#bottle');
    bottle.src=images[i].src;bottle.alt=perfume.cn+'香水瓶';
    bottle.style.setProperty('--fit',fit);bottle.style.setProperty('--dy',dy+'%');
    from=turn;target=-i*Math.PI/2;
    target+=Math.round((turn-target)/(2*Math.PI))*2*Math.PI;
    changed=performance.now();
    if(!animate||quiet.matches){turn=from=target;if(quiet.matches)idle(changed);return}
    appear($('#vessel'),620,.88);
    appear($('#entry'),470);
  }
  function appear(el,duration,scale=1){
    el.getAnimations().forEach(a=>a.cancel());
    el.animate([{opacity:0,scale},{opacity:1,scale:1}],{duration,easing:'cubic-bezier(.2,.66,.22,1)'});
  }
  buttons.forEach((b,i)=>{
    b.onclick=()=>{if(i!==current)select(i)};
    b.onkeydown=e=>{
      const n={Home:0,End:4,ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5}[e.key];
      if(n===undefined)return;
      e.preventDefault();buttons[n].focus();select(n);
    };
  });
  const journal=$('#journal');
  $('#read').onclick=()=>journal.showModal();
  journal.onclick=e=>{if(e.target===journal&&e.clientX!==0){
    const box=journal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)journal.close();
  }};
  const pi=Math.PI,tau=pi*2,clamp=n=>Math.min(1,Math.max(0,n));
  const ease=x=>{const p=clamp(x);return p*p*(3-2*p)};
  const gold='#ffedbf', ivory='#fffef0';
  let w,h,r,cx,cy,dpr;
  function resize(){
    const box=canvas.getBoundingClientRect();
    w=box.width;h=box.height;cx=w*.5;cy=h*(w<=900?.54:.45);
    dpr=Math.min(devicePixelRatio,2,2400/Math.max(w,h));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    r=Math.min(w*(w<=900?.41:.215),h*(w<=900?.31:.33));
  }
  function line(a,b,x,y,color,width=1){
    c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function ring(radius,color,width=1,start=0,end=tau){
    c.beginPath();c.arc(0,0,radius,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function glow(x,y,radius,color){
    const g=c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  function star(x,y,a){
    c.save();c.translate(x,y);c.scale(a,a);
    c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.06,-.08,.78,0);c.quadraticCurveTo(.06,.08,0,1);
    c.quadraticCurveTo(-.06,.08,-.78,0);c.quadraticCurveTo(-.06,-.08,0,-1);
    c.fillStyle=ivory;c.fill();c.restore();
  }
  // Four original star patterns at the cardinal points of the rotating rete.
  const figures=[
    [[-40,3],[-30,-2],[-23,-10],[-13,-10],[2,6],[13,7],[29,-6],[38,-4]],
    [[-37,-10],[-21,5],[-8,3],[0,11],[7,3],[19,5],[37,-10],[0,-7],[0,0]],
    [[-35,-8],[-33,2],[-21,7],[-13,-3],[5,-1],[16,-8],[28,-6],[35,3],[24,8]],
    [[-34,6],[-23,-6],[-8,-10],[12,-6],[21,6],[-12,7],[-23,-6],[28,-4],[35,-9]]
  ];
  function constellation(i,active){
    const points=figures[i];
    c.save();c.globalAlpha*=active?1:.57;
    points.forEach(([x,y],j)=>{
      if(j){
        const [a,b]=points[i===1&&j===7?3:i===3&&j===7?4:j-1];
        line(a,b,x,y,gold,.92);
      }
      c.beginPath();c.arc(x,y,j%3===0?2.15:1.32,0,tau);c.fillStyle=ivory;c.fill();
      if(j===3){glow(x,y,11,'#ffe1a8ac');star(x,y,8)}
    });
    c.restore();
  }
  function calendar(x,y,radius,angle,active,t){
    c.save();c.translate(x,y);c.scale(radius/300,radius/300);
    const metal=c.createLinearGradient(-245,-300,265,300);
    ['#ffdfa35e','#fff8de','#e7b264ad','#fff8e5','#cb95418a'].forEach((v,i)=>metal.addColorStop(i/4,v));
    glow(0,0,316,'#17305188');
    c.save();c.rotate(-angle*.27+.13);
    c.scale(.51,1.055);ring(288,'#fff2c67a',1.24);c.restore();
    c.save();c.rotate(1.01-.18*angle);c.scale(.61,1.08);ring(275,'#fcdfa981',1.15);c.restore();
    ring(295,metal,1.4);ring(242,metal,.9);
    c.save();c.rotate(angle);
    c.beginPath();
    for(let i=0;i<144;i++){
      const a=i*tau/144,outer=i%6?291:294,inner=i%6?286:275;
      if(i%36<4||i%36>32)continue;
      c.moveTo(Math.sin(a)*outer,Math.cos(a)*outer);c.lineTo(Math.sin(a)*inner,Math.cos(a)*inner);
    }
    c.strokeStyle=metal;c.lineWidth=1.05;c.stroke();
    for(let i=0;i<4;i++){
      c.save();c.rotate(i*pi/2);
      ring(267,metal,1, .27,1.3);
      c.translate(0,-268);const chosen=i===active||active===4;
      if(chosen)glow(0,0,53,'#ffe5a95c');
      constellation(i,chosen);
      c.rotate(-angle-i*pi/2);
      c.font='18px "Songti SC",SimSun,serif';c.textAlign='center';c.fillStyle=ivory;
      c.fillText(seasons[i][1].slice(-2).split('').join(' '),0,32);
      c.restore();
    }
    c.restore();
    c.rotate(t*.084);
    for(let i=0;i<4;i++){
      const a=i*pi/2+.46;
      const x=295*Math.cos(a),y=295*Math.sin(a);
      glow(x,y,17,'#ffda8eaa');star(x,y,11);
    }
    c.restore();
  }
  // Each season has its own orbital debris and palette.
  function air(t,i,power=1){
    const colors=['#ffe2e7','#fff2a7','#ffc16d','#fcfeff','#ffedbb'];
    c.save();
    for(let n=1;n<=86;n++){
      const z=.22+(n*.6974)%1,speed=(i===4?.014:.055)*z;
      const x=w*((n*.61789+.009*z*t)%1)+Math.sin(n*91+t*z)*24;
      const y=h*((n*.2737+10+speed*t*(i===1||i===4?-1:1))%1);
      c.globalAlpha=power*(.53+.37*Math.sin(t*1.1+n))*Math.sin(y/h*pi);
      if(i===4){star(x,y,1.4+z*z*2.8);continue}
      if(i===1){glow(x,y,z*8,colors[i]);continue}
      c.save();c.translate(x,y);c.rotate(t*z+n);c.scale(z,z);
      c.fillStyle=colors[i];c.beginPath();
      if(i===0){c.moveTo(0,-7);c.bezierCurveTo(8,-4,4,5,0,6);c.bezierCurveTo(-3,7,-5,-6,0,-7)}
      if(i===2){c.moveTo(-9,0);c.quadraticCurveTo(1,-8,12,-2);c.quadraticCurveTo(6,4,-9,0)}
      if(i===3)c.arc(0,0,1.9,0,tau);
      c.fill();c.restore();
    }
    c.restore();
  }
  const wide=new Image(),close=new Image();
  let start,frame,done=false,last=-Infinity;
  const title=$('.season-title'),chapter=$('.chapter'),weather=$('.weather');
  // Project two camera distances, holding the same optical axis on the lens.
  function approach(t){
    const phase=ease((t-1.33)/.29),aim=ease((t-1.57)/.97);
    const distance=clamp(t/1.66);
    const far=Math.max(w/1672,h/941)/(1-.867*distance**2.35);
    const x=cx-842*far,y=h*(.335+.165*ease(distance))-308*far;
    c.save();
    if(phase<1){
      c.drawImage(wide,x,y,1672*far,941*far);
      const v=c.createLinearGradient(0,0,0,h*.45);v.addColorStop(0,'#0b234735');v.addColorStop(1,'#15243800');
      c.fillStyle=v;c.fillRect(0,0,w,h*.45);
    }
    if(phase>0){
      const shake=ease((t-1.43)/1.25);
      const a=907+356*aim,b=234-129*aim;
      const near=Math.max(w/1400,h/446,h*.51/b,w*.505/(1672-a))*(1+.34*shake)/(1-.855*shake**3);
      const lx=cx-(a*near),ly=h*.5-b*near;
      c.globalAlpha*=phase;
      c.drawImage(close,lx,ly,1672*near,941*near);
      const lensX=lx+1264*near,lensY=ly+105*near;
      glow(lensX,lensY,h*(.04+.48*aim**3),'#fff9e5e6');
      star(lensX,lensY,h*(.018+.13*aim**5));
    }
    c.restore();
    const cut=Math.exp(-(((t-1.476)/.128)**2));
    if(cut>.005){glow(cx,h*.45,Math.max(h,w)*.8,'rgba(255,236,208,'+cut+')')}
    chapter.style.opacity=ease(t/.42)*(1-ease((t-.88)/.39));
  }
  function flight(t){
    const dive=ease((t-2.28)/.74);
    if(t<2.84){
      c.save();c.globalAlpha=1-ease((t-2.51)/.31);approach(t);c.restore();
    }
    if(t>2.26&&t<3.52){
      c.save();c.translate(cx,h*.5);c.globalAlpha=Math.sin(pi*ease((t-2.26)/1.26));
      for(let i=0;i<160;i++){
        const angle=i*2.4,depth=((i*.4531+dive*.64)%1);
        const reach=Math.min(w,h)*.026/(1.04-depth);
        const x=reach*Math.cos(angle),y=reach*Math.sin(angle);
        line(x,y,x*(1+.48*dive),y*(1+.48*dive),'#ffedcfac',.9);
      }
      c.restore();
    }
    if(t>2.34&&t<3.02){
      const light=Math.exp(-(((t-2.59)/.145)**2));
      c.fillStyle='rgba(255,250,228,'+light+')';c.fillRect(0,0,w,h);
    }
    if(t<2.63)return;
    const section=(t-2.97)/1.03;
    const season=Math.min(3,Math.max(0,Math.floor(section)));
    const step=clamp(section-season);
    let spin=0;
    for(let i=1;i<=4;i++)spin+=ease((section-i+.21)/.47);
    const end=ease((t-6.96)/.99),arrive=ease((t-2.63)/.68);
    const size=Math.min(w*.432,h*.434);
    const radius=size*(.57+.43*arrive+.07*Math.sin(pi*step))*(1-end)+r*end;
    const y=h*.47+(cy-h*.47)*end;
    const angle=(1-arrive)*.97-spin*pi/2;
    c.save();c.globalAlpha=arrive;
    calendar(cx,y,radius,angle,season,t);
    air(t,season,arrive*(1-end));
    c.restore();
    if(weather.dataset.phase!==String(season)){
      weather.dataset.phase=season;
      main.style.setProperty('--hue',seasons[season][4]);
      $('#aspect').textContent=seasons[season][1];
      $('#glyph').textContent=seasons[season][0];
      $('#latin').textContent=catalogue[buttons[season].dataset.scent].en;
    }
    title.style.opacity=ease(step/.2)*(1-ease((step-.71)/.29));
    title.style.scale=.9+.1*ease(step/.41);
    if(t>6.93)main.style.removeProperty('--hue');
  }
  function idle(now){
    if(!c||!w)return;
    const time=quiet.matches?0:(now-(start||0))/1000;
    turn=from+(target-from)*ease((now-changed)/840);
    c.clearRect(0,0,w,h);
    calendar(cx,cy,r,turn,current,time);
    air(time,current);
  }
  function animate(now){
    if(done){
      if(quiet.matches||document.hidden)return;
      if(now-last>40||now-changed<850){idle(now);last=now}
    }else{
      start??=now;
      const t=(now-start)/1000;
      if(t>=7.95){settle(true);return}
      c.clearRect(0,0,w,h);flight(t);
    }
    frame=requestAnimationFrame(animate);
  }
  function settle(reveal=false){
    if(done)return;
    done=true;
    cancelAnimationFrame(frame);clearTimeout(window.safety);
    root.classList.remove('arriving');
    main.dataset.phase='idle';
    main.style.removeProperty('--hue');
    resize();idle(performance.now());
    if(reveal&&!quiet.matches){
      appear($('#vessel'),690,.83);
      for(const part of ['.rain-shell','.series','#entry','#scents'])appear($(part),750);
    }
    if(!quiet.matches)frame=requestAnimationFrame(animate);
  }
  function restart(){
    cancelAnimationFrame(frame);
    if(!document.hidden&&(done?!quiet.matches:!!start))frame=requestAnimationFrame(animate);
  }
  new ResizeObserver(()=>{resize();if(done)idle(performance.now())}).observe(canvas);
  quiet.onchange=()=>{settle();restart();idle(performance.now())};
  window.addEventListener('pagehide',()=>settle());
  document.addEventListener('visibilitychange',restart);
  resize();select(4,false);
  if(!c||!root.classList.contains('arriving')){settle();return}
  main.dataset.phase='entrance';
  clearTimeout(window.safety);window.safety=setTimeout(()=>settle(),13600);
  wide.src='spire.webp';close.src='tower.webp';
  Promise.all([wide.decode(),close.decode(),images[4].decode()]).then(()=>{
    if(!done)frame=requestAnimationFrame(animate);
  }).catch(()=>settle());
})();

