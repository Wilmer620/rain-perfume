// The collector's river is registered to the visible glass. The origin is
// the cap and the foot is at y=1000. Banks and hatching are printed once.
// All moving marks use the existing air clock, including the four inlets.
window.seasonRiver=function(canvas){
  'use strict';
  const {PI,sin,cos,min,max,hypot,floor}=Math,T=PI*2;
  const ctx=canvas.getContext('2d'),paper=document.createElement('canvas');
  const ink=paper.getContext('2d');
  const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(1,x));
  const smooth=x=>{const q=clamp(x);return q*q*(3-2*q)};
  const ivory='#fff0c4',gold='#e7b776',pale='#acd9db';
  const seasons=['#f4c8ad','#95cfb3','#edad62','#b5d9f4'];
  let layout=null,visible=false,running=false,arrived=-1e4,valid=false;
  let seed,flows=[],flecks=[],inlets=[];
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Depth, left shore, right shore. The distant current passes the shoulder,
  // rounds two uneven headlands and opens into the pool below the glass.
  const banks=[
    [-80,-221,-217],[-62,-164,-138],[-39,-58,-4],[-13,101,172],
    [39,193,297],[92,186,338],[147,108,311],[204,-74,233],
    [265,-285,54],[330,-393,-101],[389,-421,-133],[445,-393,-20],
    [516,-241,234],[573,-69,414],[646,58,496],[712,74,514],
    [779,-12,482],[846,-240,357],[908,-406,205],[958,-470,188],
    [998,-448,308],[1029,-374,497],[1076,-145,636]
  ];
  // Interpolate both banks, retaining their own curvature at every bend.
  function section(y){
    let j=0;
    while(j<banks.length-2&&y>banks[j+1][0])j++;
    const a=banks[max(0,j-1)],b=banks[j],c=banks[j+1],d=banks[min(j+2,banks.length-1)];
    const u=clamp((y-b[0])/(c[0]-b[0])),v=1-u;
    const at=k=>mix(b[k],c[k],smooth(u))+.5*u*v*(v*(c[k]-a[k])-u*(d[k]-b[k]));
    const f=smooth((y+80)/188);
    return [at(1)+f*(4*sin(.057*y)+2*sin(.28*y)),at(2)+f*(5*cos(.039*y)+1.8*cos(.25*y))]
  }
  function water(y,q){
    const [l,r]=section(y);
    return [mix(l,r,q),y]
  }
  function points(fn,n=120){
    return Array.from({length:n+1},(_,k)=>fn(k/n))
  }
  function path(pts,closed=false){
    const p=new Path2D();p.moveTo(...pts[0]);
    for(let k=1;k<pts.length;k++)p.lineTo(...pts[k]);
    if(closed)p.closePath();
    return p
  }
  function stroke(c,p,color,width,alpha){
    if(alpha<=.002)return;
    c.globalAlpha=alpha;c.lineWidth=width;c.strokeStyle=color;c.stroke(p)
  }
  function fill(c,p,color,alpha){
    c.globalAlpha=alpha;c.fillStyle=color;c.fill(p)
  }
  function shade(x,y,endX,endY,stops){
    const g=ink.createLinearGradient(x,y,endX,endY);
    for(const [u,col] of stops)g.addColorStop(u,col);
    return g
  }
  function setGate(c){
    const {sx,sy,x,y,ratio}=layout;
    c.setTransform(sx*ratio,0,0,sy*ratio,x*ratio,y*ratio);
    c.lineCap='round';c.lineJoin='round'
  }
  // Equal distances along each streamline avoid a jump at the tight turns.
  function measured(list,color,width,speed){
    const dist=[0];
    for(let j=1;j<list.length;j++){
      const [x,y]=list[j],[a,b]=list[j-1];
      dist[j]=dist[j-1]+hypot(x-a,y-b)
    }
    const length=dist[dist.length-1],n=Math.ceil(length/6);
    let j=1;
    const knots=points(u=>{
      const s=u*length;
      while(j<dist.length-1&&dist[j]<s)j++;
      const t=(s-dist[j-1])/max(.0001,dist[j]-dist[j-1]);
      return [mix(list[j-1][0],list[j][0],t),mix(list[j-1][1],list[j][1],t)]
    },n);
    return {knots,color,width,speed,phase:rand()}
  }
  function feeders(){
    const {roots}=layout;
    // All four tips enter tangentially. Their muted colour is picked up
    // again by the light floating on the receiving reach.
    const joins=[[302,.30,-1],[862,.17,-1],[181,.82,1],[775,.76,1]];
    joins.forEach(([y,q,side],i)=>{
      const [x0,y0]=roots[i],[x3,y3]=water(y,q);
      const len=max(90,Math.abs(x3-x0));
      const a=x0-side*.42*len,b=y0+(i%2?-.27:.21)*len;
      const [p]=water(y-45,q);
      const c=x3+side*.24*len,d=y3-.24*len*45/max(64,Math.abs(p-x3));
      const stream=(u,k)=>{
        const v=1-u,m=3*u*v;
        const z=k*sin(u*PI)*(19+10*sin(6*u+i));
        return [x0*v*v*v+m*(v*a+u*c)+x3*u*u*u+z*.39,
          y0*v*v*v+m*(v*b+u*d)+y3*u*u*u+z]
      };
      const color=seasons[i];
      const outer=points(u=>stream(u,1),48),inner=points(u=>stream(u,-1),48);
      fill(ink,path(outer.concat(inner.reverse()),true),color,.057);
      for(let j=-4;j<=4;j++){
        const line=points(u=>stream(u,j/4),56);
        stroke(ink,path(line),j%3?color:gold,j%4?.88:1.55,j%4?.28:.48);
        if(!j)inlets.push(measured(line,color,1.9,.115))
      }
    })
  }
  function surface(){
    const coast=(k,offset=0)=>points(u=>{
      const y=mix(-80,1076,u),x=section(y)[k];
      return [x+(k?1:-1)*offset*(1+.23*sin(.031*y))*smooth(7*u),y]
    },260);
    const bed=path(coast(0).concat(coast(1).reverse()),true);
    const blue=shade(0,-80,0,1076,[
      [0,'#132f45'],[.15,'#325968'],[.26,'#112b40'],[.39,'#20605d'],
      [.52,'#14384c'],[.67,'#215169'],[.77,'#173649'],[.93,'#35626b'],[1,'#0e273a']
    ]);
    const foil=shade(0,-80,0,1076,[
      [0,'#865d37'],[.119,'#ffe5ac'],[.29,'#ae7244'],[.387,'#fff0c6'],
      [.51,'#a56b39'],[.653,'#ffd486'],[.75,'#fff1c9'],[.86,'#c68d52'],[1,'#ffde9b']
    ]);
    fill(ink,bed,'#011121',.91);fill(ink,bed,blue,.88);
    ink.save();ink.clip(bed);
    // Long streaks of reflection on the water, broken into fine horizontal
    // cuts. Reflection and current have different, crossing directions.
    for(const [x,y,rx,ry,col] of [
      [258,74,81,178,'#d79f63'],[-329,393,82,221,'#8bcdb1'],
      [349,682,114,255,'#dfad6e'],[-171,976,143,182,'#eed19b']
    ]){
      ink.save();ink.translate(x,y);ink.scale(rx,ry);
      const light=ink.createRadialGradient(0,0,0,0,0,1);
      light.addColorStop(0,col+'72');light.addColorStop(.62,col+'20');light.addColorStop(1,col+'00');
      ink.globalAlpha=.95;ink.fillStyle=light;ink.fillRect(-1,-1,2,2);ink.restore()
    }
    for(let j=0;j<55;j++){
      const q=.5-.495*cos(PI*(j+.63)/55);
      const list=points(u=>water(mix(-80,1076,u),q+.013*sin(21*u+j*.33)*sin(q*PI)),155);
      const col=j%6===0?foil:j%3===0?'#020f22':pale;
      stroke(ink,path(list),col,j%6?.86:1.28,j%3?.15:.35);
      if(j%3===1)flows.push(measured(list,j%2?ivory:pale,1+rand()*.95,.045+rand()*.032))
    }
    for(let j=0;j<1240;j++){
      const y=-70+rand()*1136,q=rand(),[x]=water(y,q);
      const l=(3+rand()**3*39)*(.59+.67*y/1100);
      const p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo(x+l*.44,y+rand()*3-1.5,x+l,y-.8);
      stroke(ink,p,j%6===0?gold:j%3===0?'#01172a':pale,.56+rand()*1.13,.07+rand()*.28)
    }
    // Tapered sandbars follow the inside banks of the meander.
    for(const [start,end,side] of [[283,479,0],[597,841,1],[885,1007,0]]){
      const at=(u,k)=>water(mix(start,end,u),side+(side?-1:1)*(.032+.114*k)*sin(u*PI)**.72);
      const bank=path(points(u=>at(u,1),42).concat(points(u=>at(1-u,0),42)),true);
      fill(ink,bank,'#031628',.92);
      for(let i=0;i<=7;i++)stroke(ink,path(points(u=>at(u,i/7),38)),foil,i===7?1.6:.81,i%7?.34:.73)
    }
    ink.restore();
    for(const side of [0,1]){
      const rim=path(coast(side));
      stroke(ink,rim,'#020e20',7,.67);stroke(ink,rim,foil,2.6,.89);
      for(const d of [5,9,15,22,29,39]){
        stroke(ink,path(coast(side,d)),d===9?ivory:foil,d===9?1.51:.9,.54-d*.011)
      }
    }
  }
  function engrave(){
    seed=1793;flows=[];flecks=[];inlets=[];
    paper.width=canvas.width;paper.height=canvas.height;
    setGate(ink);feeders();surface();
    // A shallow shelf of water below the bottle, fading before the name.
    const pool=ink.createRadialGradient(0,0,0,0,0,1);
    pool.addColorStop(0,'#071c2bea');pool.addColorStop(.63,'#112f47bb');pool.addColorStop(1,'#10213900');
    ink.save();ink.translate(0,988);ink.scale(492,68);
    ink.globalAlpha=1;ink.fillStyle=pool;ink.fillRect(-1,-1,2,2);ink.restore();
    for(let j=0;j<92;j++){
      const x=(rand()-.5)*742,y=977+rand()*64;
      const p=new Path2D();p.moveTo(x,y);p.lineTo(x+rand()*61,y+.6);
      stroke(ink,p,j%4?pale:gold,.56+rand(),rand()*.39)
    }
    const dissolve=shade(0,-80,0,1076,[[0,'#fff0'],[.071,'#fff'],[.88,'#fff'],[.954,'#ffffffbd'],[1,'#fff0']]);
    ink.save();ink.globalAlpha=1;ink.globalCompositeOperation='destination-in';
    ink.fillStyle=dissolve;ink.fillRect(-2900,-2200,5800,4800);ink.restore();
    for(let j=0;j<108;j++)flecks.push([rand(),rand(),rand(),rand()]);
    valid=true
  }
  function thread(flow,t,gate,entry){
    const {knots,color,width,speed,phase}=flow,last=knots.length-1;
    const head=entry?gate:(t*speed+phase)%1;
    const pos=head*last,n=min(last-1,floor(pos)),span=min(n,entry?24:12);
    if(span<2)return;
    const x=mix(knots[n][0],knots[n+1][0],pos-n);
    const y=mix(knots[n][1],knots[n+1][1],pos-n);
    const fade=sin(PI*head)**.65*smooth((1076-y)/100)*smooth((y+80)/82);
    if(fade<.005)return;
    const a=knots[n-span],b=knots[n-span+1];
    const p=new Path2D();p.moveTo(mix(a[0],b[0],pos-n),mix(a[1],b[1],pos-n));
    for(let j=n-span+1;j<=n;j++)p.lineTo(...knots[j]);
    p.lineTo(x,y);
    stroke(ctx,p,color,width,fade*(entry?.82:.56));
    ctx.globalAlpha=fade*.85;ctx.fillStyle=ivory;
    ctx.beginPath();ctx.ellipse(x,y,entry?3.1:2.24,1.32,0,0,T);ctx.fill()
  }
  function reflect(t){
    ctx.save();
    // Advect tiny horizontal reflections towards the viewer.
    for(const [r,q,w,s] of flecks){
      const u=(r+t*(.039+.058*w))%1,y=mix(22,1007,u);
      const [x]=water(y,.09+.82*q);
      const l=(2.5+18*s*s)*(1+.24*sin(t*2.9+r*63));
      const a=sin(PI*u)*(.52+.46*cos(t*(1.2+w)+q*65));
      ctx.beginPath();ctx.moveTo(x-l,y);ctx.lineTo(x,y-1.24);ctx.lineTo(x+l,y+.6);ctx.lineTo(x,y+1.12);ctx.closePath();
      ctx.globalAlpha=.84*a;ctx.fillStyle=s>.65?ivory:'#a5d9cc';ctx.fill()
    }
    // Broken circles belong to the water plane, never the glass.
    const pools=[[-316,386,77,.31],[358,708,103,.73],[0,1002,292,0]];
    for(const [x,y,r,k] of pools){
      const foot=k===0,period=foot?5.12:5.84;
      const age=(t/period+k)%1;
      for(let j=0;j<3;j++){
        const u=(age+1-j*(foot?.333:.065))%1;
        const size=foot?155+r*.64*u:r*(1-(1-u)**2);
        const a=sin(PI*u)**1.35*(foot?.74:.53);
        const p=new Path2D();
        p.ellipse(x,y,size,size*(foot?.106:.17),0,.1,2.97);
        p.moveTo(x-size,y);p.ellipse(x,y,size,size*(foot?.106:.17),0,PI,5.89);
        stroke(ctx,p,j===1?ivory:gold,foot?1.85:1.35,a);
      }
    }
    ctx.restore()
  }
  function draw(ms){
    if(!layout||!visible)return;
    if(!valid)engrave();
    ctx.save();ctx.resetTransform();ctx.globalAlpha=1;ctx.globalCompositeOperation='copy';
    ctx.drawImage(paper,0,0);ctx.restore();
    setGate(ctx);
    const t=ms/1000,age=(ms-arrived)/1000;
    for(const [j,f] of inlets.entries()){
      const gate=smooth((age-j*.085)/1.18);
      thread(f,t,gate,gate<1)
    }
    for(const f of flows)thread(f,t,0,false);
    reflect(t)
  }
  return {
    resize(w,h,body,level,area){
      const ratio=min(devicePixelRatio||1,1.65,Math.sqrt(1770000/(w*h)));
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      const sx=min(body,.61*w)/1000,sy=body/1000,x=w*.5,y=level-body;
      // Registration with the original branches, including their mobile crop.
      const scale=max(area.width/1672,area.height/941);
      const roots=[[277,322],[398,777],[1217,355],[1254,724]].map(([a,b])=>[
        (area.left+.5*area.width+(a-836)*scale-x)/sx,
        (area.top+.5*area.height+(b-470.5)*scale-y)/sy
      ]);
      layout={x,y,sx,sy,ratio,roots};valid=false;
      if(visible)draw(performance.now())
    },
    choose(on,move){
      visible=on;if(!on)return;
      const now=performance.now();
      arrived=move?now:-1e4;
      draw(now)
    },
    frame(ms){if(visible&&running)draw(ms)},
    run(on){running=on;if(!on&&visible){arrived=-1e4;draw(performance.now())}}
  }
};
