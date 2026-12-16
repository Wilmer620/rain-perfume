function createCelestial(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  const {PI,sin,cos,sqrt,min,max,abs,exp,pow}=Math,TAU=PI*2;
  const clamp=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
  function ease(x,a=0,b=1){const v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
  let seed=923047;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const gold='#e6bb74',cream='#fff2c7',blue='#94cfff';
  const tones=['#f5ad56','#90cfff','#f1bd7e','#9fe3ca','#dedcff','#ffd38c'];
  const stars=Array.from({length:1570},(_,n)=>{
    const a=random()*TAU,r=.035+pow(random(),.71)*2.13;
    return {x:r*cos(a),y:r*sin(a),z:random()*5.2,depth:random(),a,r,tint:n%11===0?gold:n%3===0?blue:'#e9f3ff'};
  });
  const dust=Array.from({length:1550},()=>[random()*TAU,random(),random(),random()-.5,random()]);
  const nebula=document.createElement('canvas'),disc=document.createElement('canvas');
  let w,h,d,u,s,cx,cy,compact,orbitX,orbitY;
  const sky=nebula.getContext('2d'),sun=disc.getContext('2d');
  const ink='#030615';
  function layer(fn,x=0,y=0,k=1,angle=0,opacity=1){
    if(opacity<=0||k<=0)return;
    c.save();c.translate(x,y);if(k!==1)c.scale(k,k);if(angle)c.rotate(angle);
    c.globalAlpha*=clamp(opacity);fn();c.restore();
  }
  function ramp(g,cols){
    cols.forEach((col,n)=>g.addColorStop(n/(cols.length-1),col));return g;
  }
  const gradient=(x,y,X,Y,...colors)=>ramp(c.createLinearGradient(x,y,X,Y),colors);
  function mist(ctx,x,y,r,ry,color,opacity){
    if(r<=0||ry<=0||opacity<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(1,ry/r);ctx.globalAlpha*=clamp(opacity);
    ctx.fillStyle=ramp(ctx.createRadialGradient(0,0,0,0,0,r),[color+'ff',color+'7a',color+'28',color+'09',color+'00']);
    ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
  }
  const glow=(x,y,r,ry,color,opacity=1)=>mist(c,x,y,r,ry,color,opacity);
  function line(shape,col=gold,weight=1,fill){
    let path=shape;
    if(typeof shape==='string')path=new Path2D(shape);
    if(Array.isArray(shape)){
      path=new Path2D();path.moveTo(shape[0],shape[1]);
      for(let j=2;j<shape.length;j+=2)path.lineTo(shape[j],shape[j+1]);
    }
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(col){c.strokeStyle=col;c.lineWidth=weight;c.stroke(path)}
  }
  function ellipse(x,y,a,b,col,weight=1,angle=0,fill){
    if(a<=0||b<=0)return;
    const p=new Path2D();p.ellipse(x,y,a,b,angle,0,TAU);line(p,col,weight,fill);
  }
  function gem(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function shine(x,y,r,color=cream,opacity=1){
    layer(()=>{
      glow(0,0,62,62,color,.59);glow(0,0,115,12,color,.45);
      line('M-102 0 Q-2 -1 0 -66 Q2 -1 102 0 Q2 1 0 66 Q-2 1 -102 0',null,0,'#fffefa');
      gem(0,0,5,'#fff');
    },x,y,r/100,0,opacity);
  }
  function radial(n,fn,a=0){
    for(let i=0;i<n;i++)layer(()=>fn(i),0,0,1,a+TAU*i/n);
  }
  function etch(n,r,inner,col,angle=0){
    const p=new Path2D();
    for(let j=0;j<n;j++){
      const a=TAU*j/n+angle,L=r-(r-inner)*(j%6?j%3?.25:.54:1);
      p.moveTo(sin(a)*L,cos(a)*L);p.lineTo(sin(a)*r,cos(a)*r);
    }
    line(p,col,.91);
  }
  // A correlated field, along a cold inclined galactic plane. Stars retain
  // different sizes and temperatures even when the camera is at rest.
  const hash=Float32Array.from({length:4096},()=>random());
  function noise(x,y){
    const X=Math.floor(x),Y=Math.floor(y),a=ease(x-X),b=ease(y-Y),n=X+97*Y;
    return mix(mix(hash[n&4095],hash[(n+1)&4095],a),mix(hash[(n+97)&4095],hash[(n+98)&4095],a),b);
  }
  function spaceMap(){
    const W=nebula.width=Math.round(1000*w/max(w,h)),H=nebula.height=Math.round(1000*h/max(w,h));
    const img=sky.createImageData(W,H),buf=img.data;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const x=i/W,y=j/H,t=x+sin(7*y)*.031;
      const f=noise(t*4,y*4)*.45+noise(x*14,y*14)*.27+noise(x*41,y*43)*.18+noise(x*103,y*112)*.07+random()*.03;
      const lane=y-.81+.73*x+.26*(f-.48)+.1*sin(4*x);
      const haze=exp(-lane*lane*39)*pow(f,3.3);
      const depth=exp(-6*((x-.48)**2+(y-.42)**2));
      const n=4*(j*W+i),grain=random()*2;
      buf[n]=2+depth*3+f*3+60*haze+grain;
      buf[n+1]=4+depth*8+f*5+135*haze+grain;
      buf[n+2]=13+depth*19+f*13+196*haze+grain;
      buf[n+3]=255;
    }
    sky.putImageData(img,0,0);
    for(let j=0;j<7800;j++){
      const X=random(),Y=j%2?random():.81-.73*X-.1*sin(X*4)+(random()+random()-1)*.31;
      const r=.22+.98*random()**6;
      sky.globalAlpha=.08+.71*random()**2;
      sky.fillStyle=j%13===0?'#f8cd92':j%3?'#baccef':'#fff';
      sky.fillRect(X*W,Y*H,r,r);
    }
    sky.globalAlpha=1;
  }
  // The granulated photosphere and its bright rim are a single cached plate.
  function photosphere(){
    disc.width=disc.height=560;
    const img=sun.createImageData(560,560);
    for(let j=0;j<560;j++)for(let i=0;i<560;i++){
      const x=(i-280)/277,y=(j-280)/277,r=Math.hypot(x,y);
      if(r>1)continue;
      const z=sqrt(max(0,1-r*r));
      const storm=noise(x*8+z*4,y*7+z)+.5*noise(x*22,y*24)+.36*noise(x*61,y*55)+.24*random();
      const heat=storm*.58+.97*exp(-26*(1-r))+.1*x;
      const n=(j*560+i)*4;
      img.data[n]=97+174*heat;img.data[n+1]=42+137*heat;
      img.data[n+2]=19+81*heat;img.data[n+3]=255*ease(1-r,0,.006);
    }
    sun.putImageData(img,0,0);
  }
  photosphere();
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    d=min(devicePixelRatio,2,2200/max(w,h));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    c.setTransform(d,0,0,d,0,0);c.lineCap='round';c.lineJoin='round';
    u=min(w,h);s=u/760;compact=w<=760;
    cx=w*.5;cy=h*(compact?.484:.452);
    orbitX=min(w*(compact?.357:.318),h*(compact?.38:.683));
    orbitY=h*(compact?.245:.26);
    spaceMap();
  }
  function skyAt(t){
    const margin=.043;
    c.drawImage(nebula,-w*(margin+.012*sin(.054*t)),-h*(margin+.012*cos(.046*t)),w*(1+2*margin),h*(1+2*margin));
  }
  function corona(time,r,energy){
    layer(()=>{
      c.globalCompositeOperation='screen';
      glow(0,0,r*3.9,r*3.8,'#ce7532',.42);
      glow(0,0,2.54*r,2.54*r,'#ffb559',.72);
      for(let j=0;j<26;j++){
        const a=j*2.399+.038*time;
        const trail=new Path2D();
        for(let m=0;m<=38;m++){
          const v=m/38,theta=a+.35*v+.09*v*sin(j+.32*time);
          const R=r*(.963+sin(v*PI)*(.041+.15*sin(j*1.7)**2+.04*cos(time*1.2+j))+.006*cos(m*1.4));
          trail.lineTo(R*cos(theta),R*sin(theta));
        }
        line(trail,'#ffb76084',.6+energy*.47);
      }
      for(let j=0;j<710;j++){
        const [angle,b,z,l]=dust[j],f=(time*(.035+.079*z)+b)%1;
        const a=angle+.06*time+.17*f;
        const R=r*(1+(.2+.8*energy)*f*f*(.2+z));
        c.fillStyle=j%4===0?'#ffdb80':'#fff5d9';
        const opacity=c.globalAlpha;c.globalAlpha*=.96*(1-f)**1.45;
        const size=(.52+.87*z)*min(1.6,r/72);
        c.fillRect(cos(a)*R,sin(a)*R,size,size);c.globalAlpha=opacity;
      }
    });
    layer(()=>c.drawImage(disc,-r*1.012,-r*1.012,2.024*r,2.024*r),0,0,1,-.051*time);
    ellipse(0,0,r,r,'#ffedb7',1.04);
    const a=-.71+.24*sin(time*.63);
    shine(r*cos(a),r*sin(a),r*.47,'#ffd18a',.76);
  }
  function plane(n,t){
    const angles=[-PI/2,-.31,.93,PI-.93,PI+.31];
    const a=angles[n]+[.029,.066,.044,.052,.058][n]*sin(t*.228+n*1.53);
    const radius=[.99,1.03,1.07,.99,.95][n];
    const X=orbitX*radius*cos(a),Y=orbitY*radius*sin(a);
    const slant=[.11,-.29,.13,-.14,.28][n];
    return {x:cx+X,y:cy+Y,a,point:b=>[
      orbitX*radius*cos(b),orbitY*radius*sin(b)+slant*orbitY*sin(b-a)
    ]};
  }
  function orbit(n,t,selected){
    const {a,point}=plane(n,t);
    const color=tones[n];
    const curve=new Path2D();
    for(let j=0;j<=210;j++)curve.lineTo(...point(TAU*j/210));
    curve.closePath();
    line(curve,selected?color+'ac':'#98addc45',selected?1.06:.74);
    if(selected)layer(()=>line(curve,'#f9dfad6e',.56),0,0,1.023);
    // A short progression from the star to the fragrance, widening into dust.
    const [endX,endY]=point(a);
    const curl=sin(a+t*.08)*.13;
    const step=v=>{
      const k=sin(v*PI)*curl;
      return [endX*v-endY*k,endY*v+endX*k*.48];
    };
    const tether=new Path2D();
    for(let j=0;j<=90;j++)tether.lineTo(...step(j/90));
    line(tether,selected?'#f5dba27e':'#e7c78838',.86);
    for(let j=0;j<141;j++){
      const [phase,offset,depth,l]=dust[145*n+j];
      const f=(offset+t*(.038+.016*n))%1;
      const [X,Y]=step(f);
      const width=(compact?13:32)*f*depth;
      const alpha=sin(PI*f)*(.24+.67*depth)*(selected?1:.56);
      const R=.42+.84*depth;
      c.fillStyle=color;c.globalAlpha=alpha;
      c.fillRect(X+width*l*2,Y+width*sin(phase+t*.43),R,R);
    }
    c.globalAlpha=1;
    const v=a+t*(.075+n*.022)+n;
    const [x,y]=point(v);
    shine(x,y,selected?18:9,color,.9);
    for(let j=0;j<9;j++){
      const [x,y]=point(TAU*j/9+t*.031+n);
      gem(x,y,j%3===0?1.45:.9,color+'a6');
    }
    if(selected){
      glow(endX,endY,orbitY*.55,orbitY*.53,color,.23);
      ellipse(endX,endY,orbitY*.261,orbitY*.261,color+'83',.91);
    }
  }
  function family(t,selected,driftX,driftY){
    const r=min(compact?w*.147:w*.091,h*(compact?.087:.126));
    layer(()=>{
      for(let j=0;j<236;j++){
        const star=stars[j];
        const X=(star.x*.47)*w+driftX*star.depth*17;
        const Y=star.y*.45*h+driftY*star.depth*12;
        const light=.5+.38*sin(.89*t+j*2.74);
        if(j%12===0)shine(X,Y,6+star.depth*10,star.tint,light);
        else gem(X,Y,.54+star.depth*.81,j%3?'#d5e8ff9c':'#d9bb8096');
      }
    },cx,cy);
    layer(()=>{
      for(let n=0;n<5;n++)layer(()=>orbit(n,t,n===selected),0,0);
      const R=r*1.42;
      layer(()=>{
        ellipse(0,0,R,R,'#c2935357',.79);
        ellipse(0,0,R*1.05,R*1.05,'#f7cb8156',.86);
        etch(168,R*1.1,R,'#eac17d9c',.024*t);
        radial(12,()=>line([0,-R*.971,2,-R,0,-R*1.05,-2,-R,0,-R*.971],gold,.74),.024*t);
      },0,0);
      corona(t,r,selected===5?.9:.49);
    },cx,cy);
  }
  function render(t,selection,dx=0,dy=0){
    skyAt(t);family(t,selection,dx,dy);
  }
  function sunAnchor(){return {x:cx/w,y:cy/h}}
  function place(nodes,t){
    nodes.forEach((el,n)=>{
      const core=n===5;
      const point=core?{x:cx,y:cy}:plane(n,t);
      const height=core?min(compact?w*.354:w*.202,h*(compact?.187:.283)):
        min(compact?w*.212:w*.119,h*(compact?.105:.149));
      el.style.cssText='left:'+point.x+'px;top:'+point.y+'px;--height:'+height+'px';
    });
  }
  return {resize,render,place,sunAnchor};
}
