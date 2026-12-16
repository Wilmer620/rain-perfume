// The water, stems and four paper subjects share one original print.
// Cut at its native coordinates once. Every crease follows the stem it grows from.
window.seasonInlay=function(canvas,image){
  'use strict';
  const {cos,sin,atan2,acos,min,max,PI}=Math;
  const W=1672,H=941,ids=[0,1,3,4];
  const ctx=canvas.getContext('2d',{alpha:false});
  const clamp=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>.5-.5*cos(PI*clamp(t));
  const make=(w,h)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d')
  };
  const paper=make(W,H),under=make(1,1);
  const colors=['#ffd09e','#71d1b6','#e4bf88','#ffa463','#cceaff'];
  const hubs=[[277,322],[398,777],null,[1217,355],[1254,724]];
  const centers=[[267,289],[213,675],null,[1395,224],[1382,617]];
  // The back of the sheet is exposed only where a piece lifts from the print.
  function cut(i,d,box,edge=.57){
    const [x,y,w,h]=box,p=new Path2D(d),c=make(w,h);
    c.translate(-x,-y);c.save();c.clip(p);
    c.drawImage(image,x,y,w,h,x,y,w,h);c.restore();
    c.lineWidth=1.18;c.strokeStyle=colors[i];c.globalAlpha=edge;c.stroke(p);
    paper.fill(p);paper.stroke(p);
    return {x,y,w,h,p,face:c.canvas}
  }
  let petals,stamens,summer,autumn,ice,ready=false;
  function prepare(){
    if(ready||!image.naturalWidth)return;
    paper.drawImage(image,0,0,W,H);
    paper.save();paper.globalCompositeOperation='destination-out';
    paper.lineJoin='round';paper.lineWidth=9;
    petals=[
      cut(0,'M277 322C209 294 208 237 214 184Q217 151 208 134C285 143 325 187 290 270Q286 301 277 322Z',[204,130,106,197]),
      cut(0,'M277 322C227 230 147 227 121 334C182 306 224 367 277 322Z',[117,243,165,106]),
      cut(0,'M277 322Q298 151 426 194C409 234 445 284 277 322Z',[273,183,158,144]),
      cut(0,'M277 322C388 291 455 314 452 412C419 378 342 419 277 322Z',[273,301,184,116]),
      cut(0,'M277 322Q242 368 278 425Q292 453 283 472C357 428 379 359 277 322Z',[254,318,99,159])
    ];
    stamens=cut(0,'M335 305Q398 288 422 253L436 228L448 232L432 267L458 249L463 256Q444 277 411 277L422 282L423 290L403 303L453 293L457 300L414 311L445 318L446 326L418 325Q388 303 335 305Z',[330,223,138,110],0);
    summer=cut(1,'M399 778L381 704L384 644L358 588L316 548L255 492L183 459L95 463L94 589L35 576L0 543V697L36 729L109 701L133 719L120 778L158 821L182 817L225 850L254 891L292 889L316 900Q341 823 399 778Z',[0,454,405,452]);
    autumn=cut(3,'M1217 355Q1276 249 1193 184Q1178 162 1200 145Q1217 115 1236 118Q1248 110 1261 108Q1285 79 1306 85Q1324 83 1336 77Q1350 81 1364 76Q1397 76 1409 105Q1434 115 1433 136Q1437 149 1452 145Q1480 134 1504 151Q1518 150 1520 166Q1524 174 1543 182Q1550 194 1565 204Q1583 214 1573 242Q1564 249 1578 272Q1594 310 1558 325Q1541 326 1534 341Q1511 368 1477 340Q1348 233 1217 355Z',[1180,69,410,292]);
    ice=[
      cut(4,'M1122 805L1151 751L1219 702L1192 758Z',[1117,698,108,112]),
      cut(4,'M1231 749L1235 637L1292 554L1291 628Z',[1227,549,70,205]),
      cut(4,'M1262 711Q1350 608 1422 617L1462 630Q1351 631 1262 711Z',[1257,609,211,108]),
      cut(4,'M1261 711Q1456 434 1633 617Q1471 528 1261 711Z',[1255,534,384,182]),
      cut(4,'M1324 636L1346 567L1397 497L1382 574Z',[1318,493,84,147]),
      cut(4,'M1377 574L1436 493L1518 466L1476 522Z',[1372,462,152,117]),
      cut(4,'M1482 544L1544 472L1636 427L1588 482L1624 473L1556 523Z',[1477,423,165,126]),
      cut(4,'M1515 457L1543 435L1581 427L1556 445Z',[1510,423,76,40]),
      cut(4,'M1584 525L1625 523L1659 541L1622 539Z',[1579,518,84,28])
    ];
    paper.restore();
    // A deep blue underprint keeps the cut edges clean as the folds open.
    paper.globalCompositeOperation='destination-over';
    const wash=paper.createLinearGradient(0,0,0,H);
    wash.addColorStop(0,'#041329');wash.addColorStop(.5,'#061627');wash.addColorStop(1,'#031026');
    paper.fillStyle=wash;paper.fillRect(0,0,W,H);
    petals.forEach((p,j)=>split(p,hubs[0],flowerTips[j],'#ffe6bc'));
    ice.forEach((p,j)=>split(p,frostAxis[j],frostAxis[j].slice(2),'#e7fbff'));
    creaseFan(summer,1);creaseFan(autumn,3);
    ready=true;paint(performance.now(),true)
  }
  // Cut each face once in hinge coordinates. The second half of its little
  // atlas carries the same alpha with a light or shadow ink.
  function patch(p,x,y,angle,left,top,w,h,tone,gap){
    const c=make(2*w,h);
    c.save();c.translate(-left,-top);c.rotate(-angle);c.translate(-x,-y);
    if(gap){
      c.beginPath();c.moveTo(x,y);c.arc(x,y,640,angle-.003,angle+gap+.003);c.closePath();c.clip()
    }
    c.drawImage(p.face,p.x,p.y);c.restore();
    c.drawImage(c.canvas,0,0,w,h,w,0,w,h);
    c.globalCompositeOperation='source-in';
    c.beginPath();c.rect(w,0,w,h);c.clip();c.fillStyle=tone;c.fillRect(w,0,w,h);
    return (opacity)=>{
      ctx.drawImage(c.canvas,0,0,w,h,left,top,w,h);
      ctx.globalAlpha*=opacity;
      ctx.drawImage(c.canvas,w,0,w,h,left,top,w,h)
    }
  }
  function split(piece,[x,y],[tx,ty],light){
    const a=atan2(ty-y,tx-x),cs=cos(a),sn=sin(a);
    const xs=[],ys=[];
    for(const dx of [piece.x-x,piece.x+piece.w-x])for(const dy of [piece.y-y,piece.y+piece.h-y]){
      xs.push(dx*cs+dy*sn);ys.push(dy*cs-dx*sn)
    }
    const lo=Math.floor(min(...xs))-1,w=Math.ceil(max(...xs))-lo+2;
    const up=Math.ceil(max(0,-min(...ys)))+1,down=Math.ceil(max(0,...ys))+1;
    piece.faces=[patch(piece,x,y,a,lo,-up,w,up+1,light),
                 patch(piece,x,y,a,lo,-1,w,down+1,'#041124')];
    piece.face=null
  }
  function creaseFan(p,i){
    const [x,y]=hubs[i],angles=ribs[i],length=i===1?485:392;
    p.faces=angles.slice(1).map((end,j)=>{
      const angle=angles[j],gap=end-angle;
      const ink=i===1?(j%2?'#9ae3c0':'#368f82'):(j%2?'#ffe29c':'#001528');
      return patch(p,x,y,angle,-2,-2,length+4,Math.ceil(length*sin(gap))+6,ink,gap)
    });
    p.face=null
  }
  // Each half of a petal rotates about the same projected midrib. Its
  // foreshortening and the slip of the far edge depend on the fold depth.
  function blade(piece,root,tip,turn,pitch,fold){
    const [x,y]=root,a=atan2(tip[1]-y,tip[0]-x),b=a+turn;
    const ca=cos(b),sa=sin(b),len=cos(pitch);
    for(const side of [-1,1]){
      const roll=side*fold+.12*sin(b);
      const q=sin(pitch)*sin(roll),r=cos(roll);
      ctx.save();
      ctx.transform(ca*len,sa*len,-sa*r-ca*q,ca*r-sa*q,x,y);
      piece.faces[side===1?1:0](side===1?.24*fold:.15*fold);
      ctx.restore()
    }
  }
  const flowerTips=[[208,135],[122,334],[425,194],[452,412],[283,472]];
  const frostAxis=[
    [1123,804,1218,703,-.18],[1231,746,1291,555,-.25],[1264,707,1461,630,.23],
    [1263,708,1632,616,-.14],[1327,632,1396,497,-.24],[1379,573,1516,467,-.13],
    [1484,542,1635,428,-.19],[1517,456,1580,427,-.34],[1585,525,1658,540,.28]
  ];
  const petalLean=[.22,-.27,-.15,.21,.29];
  function openFlower(t,force,bud=null){
    const spread=lag=>bud===null?opening(0,lag):ease((bud-.22*lag)/.78);
    const bloom=spread(.66);
    ctx.save();ctx.translate(...hubs[0]);ctx.rotate(.24*(1-bloom)-.066*force*sin(t));
    ctx.scale(.67+.33*bloom,.75+.25*bloom);
    ctx.drawImage(stamens.face,stamens.x-277,stamens.y-322);ctx.restore();
    petals.forEach((p,k)=>{
      const u=spread(k/5),l=force*sin(t*1.33+k*1.26);
      const curl=bud===null?0:[.27,.56,.08,.12,.42][k];
      blade(p,hubs[0],flowerTips[k],petalLean[k]*(u-1)+.078*l,
        1.01*(1-u)+.21+.15*l+curl*u,1.24-.96*u+.196*l)
    })
  }
  function openIce(t,force){
    ice.forEach((p,k)=>{
      const [x,y,a,b,cant]=frostAxis[k],u=opening(4,k/9);
      const l=force*sin(t*1.56-k*.87);
      blade(p,[x,y],[a,b],cant*(u-1)+.058*l,.92*(1-u)+.16+.13*l,
        1.31-1.01*u+.264*l)
    })
  }
  // The two fans have different construction. The stiff summer sheet opens
  // at alternating mountain/valley creases. The softer autumn edge unrolls.
  const ribs={
    1:[2.04,2.46,2.745,2.966,3.1416,3.352,3.46,3.755,4.02,4.115,4.253,4.366,4.49,4.72],
    3:[-1.93,-1.72,-1.51,-1.34,-1.17,-1.01,-.85,-.68,-.51,-.34,-.18,-.04,.14]
  };
  function unfold(i,t,force,tip=null){
    const summerFan=i===1,p=summerFan?summer:autumn,angles=ribs[i];
    const n=angles.length-1,keel=summerFan?6:5,[x,y]=hubs[i];
    const spread=lag=>tip===null?opening(i,lag):ease((tip-.23*lag)/.77);
    const z=[],az=[],rays=[];
    for(let j=0;j<=n;j++){
      const k=j/n,lag=summerFan?Math.abs(j-keel)/7:k;
      const gap=min(j?angles[j]-angles[j-1]:1,j<n?angles[j+1]-angles[j]:1);
      const u=spread(lag);
      const depth=summerFan?.955-.70*u+.17*force*sin(t*1.43-5*k):
        .80-.59*u+.143*force*sin(t*1.42-4*k);
      z.push((j%2?1:-1)*sin(gap/2)*depth)
    }
    // Keep the angular distance between adjacent spokes fixed in 3D.
    // A shared projected ray on every seam prevents separate sliding slices.
    az[keel]=angles[keel]+(summerFan?.052:-.28)*(1-spread(0));
    const projectedGap=(j,k)=>acos(max(-1,min(1,
      (cos(angles[j]-angles[k])-z[j]*z[k])/Math.sqrt((1-z[j]**2)*(1-z[k]**2)))));
    for(let j=keel+1;j<=n;j++)az[j]=az[j-1]+projectedGap(j,j-1);
    for(let j=keel-1;j>=0;j--)az[j]=az[j+1]-projectedGap(j,j+1);
    for(let j=0;j<=n;j++){
      const r=Math.sqrt(1-z[j]*z[j]),a=az[j];
      if(summerFan)rays.push([r*cos(a),r*sin(a)]);
      else{
        const roll=.91*(1-spread(j/n))+.26+.207*force*sin(t*1.27-j*.34);
        const dx=r*cos(a+.95),dy=r*sin(a+.95)*cos(roll)-z[j]*sin(roll);
        rays.push([dx*cos(.95)+dy*sin(.95),dy*cos(.95)-dx*sin(.95)])
      }
    }
    // Only the uncut, pointed half of the paper folds back towards the glass.
    for(let j=tip!==null&&summerFan?7:0;j<n;j++){
      const a=angles[j],gap=angles[j+1]-a;
      const [l,m]=rays[j],[v,w]=rays[j+1];
      ctx.save();
      ctx.transform(l,m,(v-l*cos(gap))/sin(gap),(w-m*cos(gap))/sin(gap),x,y);
      const slope=(z[j+1]-z[j])/gap;
      // Transmitted green light stays inside the dyed paper. Let adjacent
      // planes catch it in sequence while leaving the hinge stationary.
      const dye=(weights[1]+.26*weights[2])*((j%2?.17:.096)+force*.078*sin(t*1.56-.67*j));
      p.faces[j](summerFan?dye+Math.abs(slope)*.08:Math.abs(slope)*(slope<0?.48:.21));
      ctx.restore()
    }
  }

  // The new shoots stay joined to the original cut. The leading face and
  // its stem share the same point even if the visitor reverses a selection.
  const point=(a,b,c,d,u)=>{
    const v=1-u,q=3*u*v;
    return [0,1].map(k=>a[k]*v*v*v+q*(v*b[k]+u*c[k])+u*u*u*d[k])
  };
  function wood(at,length,amount,i){
    const pts=[];
    for(let j=0;j<=32;j++)pts.push(at(length*j/32));
    const [x,y]=pts[0],[tx,ty]=pts[32];
    const ink=ctx.createLinearGradient(x,y,tx,ty);
    ink.addColorStop(0,'#9d6236');ink.addColorStop(.25,'#efd498');
    ink.addColorStop(.51,'#80502b');ink.addColorStop(.73,'#daa160');
    ink.addColorStop(1,i===4?'#d2e3df':'#f8d997');
    const edge=(k,side)=>{
      const a=pts[max(0,k-1)],b=pts[min(32,k+1)],dx=b[0]-a[0],dy=b[1]-a[1];
      const w=side*(3.8-2.43*k/32)*amount/(Math.hypot(dx,dy)||1);
      return [pts[k][0]-dy*w,pts[k][1]+dx*w]
    };
    ctx.save();ctx.beginPath();ctx.moveTo(...edge(0,1));
    for(let j=1;j<=32;j++)ctx.lineTo(...edge(j,1));
    for(let j=32;j>=0;j--)ctx.lineTo(...edge(j,-1));
    ctx.closePath();ctx.fillStyle=ink;ctx.fill();
    ctx.lineWidth=.8;ctx.strokeStyle='#281b17';ctx.stroke();
    for(const side of [-.55,.26,.78]){
      ctx.beginPath();ctx.moveTo(...edge(0,side));
      for(let j=1;j<=32;j++)ctx.lineTo(...edge(j,side+.11*sin(j*.35)));
      ctx.strokeStyle=side===.26?'#431f13a6':'#ffe6b496';ctx.lineWidth=.72;ctx.stroke()
    }
    ctx.restore()
  }
  // Use a petal half or a crystal from the original print on a side shoot.
  // Fold depth controls how much of the paper catches the light.
  function leaflet(piece,base,tip,fraction,length,angle,extent,along,wave){
    const u=ease((length-fraction)/.24);
    if(!u)return;
    const p=along(fraction),a=atan2(tip[1]-base[1],tip[0]-base[0]);
    ctx.save();ctx.translate(...p);ctx.rotate(angle-a+.095*wave);
    const k=extent*(.4+.6*u);
    ctx.scale(k,k);ctx.translate(-base[0],-base[1]);
    blade(piece,base,tip,0,1.47-1.30*u+.10*wave,1.35-1.03*u+.23*wave);
    ctx.restore()
  }
  function shoot(i,t,force){
    const phase=reach[i];
    if(phase<=.001)return;
    const {spread,edge,waist}=view;
    const left=i<2;
    const limit=left?edge:W-edge;
    const size=spread;
    const u=1-(1-phase)**1.8;
    const lift=ease((phase-.16)/.84);
    const wind=force*sin(1.23*t-i*.95);
    const pulse=force*sin(1.57*t+.73*i);
    const [x,y]=hubs[i];
    const middle=waist+size*(8*wind+4*pulse);
    let a,b,end;
    if(i===0){
      end=[limit-109*size,middle+46*size];
      a=[x+83,y+115];b=[end[0]-107*size,end[1]+103*size]
    }else if(i===1){
      end=[limit-228*size,middle+173*size];
      a=[x+19,y-116];b=[end[0]-77*size,end[1]+13*size]
    }else if(i===3){
      end=[limit+205*size,middle+41*size];
      a=[x-52,y+91];b=[end[0]-32*size,end[1]+95*size]
    }else{
      end=[limit+56*size,middle+50*size];
      a=[x-173*size,y+94*size];b=[end[0]+94*size,end[1]+129*size]
    }
    const at=v=>point(hubs[i],a,b,end,min(u,v));
    ctx.save();
    ctx.globalAlpha*=ease(phase/.24);
    wood(at,u,.65+.35*size,i);
    if(i===0){
      leaflet(petals[4],hubs[0],flowerTips[4],.42,u,.86,.57*size,at,pulse);
      leaflet(petals[2],hubs[0],flowerTips[2],.68,u,-1.15,.51*size,at,-wind)
    }
    if(i===4){
      // The frost crosses the branch from base to tip in alternate folds.
      const fronds=[[1,.12,-1.98,.68],[3,.27,-2.41,.43],[0,.42,-1.26,.85],
                    [5,.57,-2.63,.84],[1,.73,-1.41,.87],[4,.91,-2.04,1.10]];
      for(const [j,f,dir,mag] of fronds){
        const [rx,ry,tx,ty]=frostAxis[j];
        leaflet(ice[j],[rx,ry],[tx,ty],f,u+.16*lift,dir,mag*size,at,force*sin(t*1.6-5*f))
      }
    }else{
      const [px,py]=at(u);
      // A narrow edge arrives first. The individual hinges then open out.
      const k=size*(i===0?.61:i===1?.614:.565)*(.18+.82*ease(phase/.92));
      const turn=i===0?-.35+.34*lift+.051*wind:i===1?1.46+.32*lift: -2.98+.60*lift+.057*wind;
      ctx.translate(px,py);ctx.rotate(turn);ctx.scale(k,k);ctx.translate(-x,-y);
      if(i===0)openFlower(t+.87,force,lift);
      else unfold(i,t+.93,force,lift)
    }
    ctx.restore()
  }

  let view=null,active=false,current=-1,raf=0,last=-100,started=0,first=true;
  let old=[0,0,1,0,0],weights=old.slice();
  const before=Array.from({length:5},()=>Array(16).fill(.63));
  const opened=before.map(a=>a.slice());
  const reach=Array(5).fill(0),prior=reach.slice();
  const opening=(i,lag)=>opened[i][Math.round(15*lag)];
  function update(now){
    const dt=active?(now-started)/1000:2;
    for(let i=0;i<5;i++){
      weights[i]=mix(old[i],i===current?1:0,ease(dt/(current===i?.72:.58)));
      const spread=current===2?.63:i===current?1:.395;
      const length=i===current&&i!==2?1:0;
      reach[i]=mix(prior[i],length,ease(dt/(i===current?1.52:.86)));
      for(let j=0;j<=15;j++){
        const f=i===current?ease((dt-.028*j)/.95):ease(dt/1.02);
        opened[i][j]=mix(before[i][j],spread,f)
      }
    }
    return dt<1.53
  }
  function setup(c){
    const {scale,w,h,offset}=view;
    const sx=weights[0]+weights[1]-weights[3]-weights[4];
    const sy=weights[0]+weights[3]-weights[1]-weights[4];
    // Bring a cropped stem into view on narrow screens. The bottle and
    // the text remain fixed above the sheet, in their own coordinate space.
    const left=(w-W)/2+offset*sx;
    const top=(h-H)/2+sy*min((H-h)/2,31);
    c.setTransform(scale,0,0,scale,Math.round(left*scale),Math.round(top*scale));
    c.globalAlpha=1;c.lineJoin='round';
  }
  function backdrop(c){
    c.fillStyle='#06152a';c.fillRect(-W,-H,W*3,H*3);
    c.globalAlpha=.79-.12*weights[2];
    c.drawImage(paper.canvas,0,0);
    c.globalAlpha=1;
    for(const i of ids){
      if(weights[i]<.001)continue;
      const [x,y]=centers[i];
      const v=c.createRadialGradient(x,y,38,x,y,778);
      v.addColorStop(0,colors[i]+'20');v.addColorStop(.39,colors[i]+'0d');
      v.addColorStop(.62,'#04152d45');v.addColorStop(1,'#020d2183');
      c.fillStyle=v;c.globalAlpha=weights[i];c.fillRect(0,0,W,H)
    }
    // A second falloff across the shared stem keeps the ivory spring
    // blossom from competing with summer, and frost from competing with fall.
    if(weights[2]<.999){
      const veil=c.createLinearGradient(0,288,0,682);
      const blue=a=>'rgba(1,11,29,'+a+')';
      veil.addColorStop(0,blue(.34*(weights[1]+weights[4])));
      veil.addColorStop(.48,blue(0));
      veil.addColorStop(1,blue(.34*(weights[0]+weights[3])));
      c.globalAlpha=1;c.fillStyle=veil;c.fillRect(0,0,W,H)
    }
    c.globalAlpha=1
  }
  function subject(i,t,live){
    // Retain the outlines and open pleats in the three quieter corners.
    const rest=[.18,.305,0,.23,.225][i];
    const bank=[.425,.59,0,.49,.49][i];
    const a=rest+(.985-rest)*weights[i]+(bank-rest)*weights[2];
    const force=live?weights[i]:0;
    ctx.save();ctx.globalAlpha=a;
    shoot(i,t,force);
    if(i===0)openFlower(t,force);
    else if(i===4)openIce(t,force);
    else unfold(i,t,force);
    ctx.restore()
  }
  const dirty=[[25,36,811,712],[-15,170,851,783],[0,0,W,H],[836,-10,850,750],[836,103,849,804]];
  let settled=false,dx=0,dy=0;
  // Once the folds settle, only the moving paper's rectangle needs painting.
  // Save the still branches and the other seasons beneath that rectangle.
  function rememberUnderlay(){
    const [x,y,w,h]=dirty[current],m=ctx.getTransform();
    dx=max(0,Math.floor(x*m.a+m.e));dy=max(0,Math.floor(y*m.d+m.f));
    const width=min(canvas.width,Math.ceil((x+w)*m.a+m.e)+1)-dx;
    const height=min(canvas.height,Math.ceil((y+h)*m.d+m.f)+1)-dy;
    if(under.canvas.width!==width)under.canvas.width=width;
    if(under.canvas.height!==height)under.canvas.height=height;
    under.drawImage(canvas,-dx,-dy)
  }
  function paint(now,refresh=false){
    if(!ready||!view||current<0)return;
    const changing=update(now),t=now/1000;
    const full=changing||refresh||!settled||current===2;
    if(full){
      setup(ctx);backdrop(ctx);
      if(current!==2)for(const i of ids)if(i!==current)subject(i,t,active);
      if(!changing&&active&&current!==2)rememberUnderlay();
      canvas.classList.add('ready')
    }else{
      ctx.save();ctx.resetTransform();ctx.drawImage(under.canvas,dx,dy);ctx.restore()
    }
    if(current===2){for(const i of ids)subject(i,t,active)}
    else subject(current,t,active);
    settled=!changing;
    // The collector's banks are still after arrival. Its water uses the
    // existing scent clock and does not need the paper compositor to run.
    if(active&&!raf&&(changing||current!==2))raf=requestAnimationFrame(tick)
  }
  function tick(now){
    raf=0;
    if(!active)return;
    if(now-last<31){raf=requestAnimationFrame(tick);return}
    last=now;paint(now)
  }
  if(image.complete)prepare();
  else image.addEventListener('load',prepare,{once:true});
  return {
    resize(area,body,level){
      if(!area.width||!area.height)return;
      const fit=max(area.width/W,area.height/H);
      const w=area.width/fit,h=area.height/fit;
      const pad=max(0,-area.left)/fit;
      // Size the inside cuts against the visible glass, even when the
      // underlying print has been cropped by the narrow layout.
      const offset=max(0,min(76,(W-w)/2+pad,(W-w)/2+pad+.138*(w-2*pad)-260));
      const half=(body*.18+max(9,body*.032))/fit;
      const edge=W/2-half-offset;
      const spread=max(.52,min(1.06,(edge-394)/333));
      const waist=max(355,min(449,(level-area.top-.48*body)/fit+(H-h)/2));
      const dpr=min(devicePixelRatio||1,1.8,Math.sqrt(1900000/(area.width*area.height)));
      canvas.width=Math.round(area.width*dpr);canvas.height=Math.round(area.height*dpr);
      view={scale:fit*dpr,w,h,offset,edge,spread,waist};
      paint(performance.now(),true)
    },
    choose(s,moving){
      if(current===s.index)return;
      old=weights.slice();
      for(const i of ids){before[i]=opened[i].slice();prior[i]=reach[i]}
      current=s.index;canvas.dataset.scent=s.id;
      started=performance.now()-(moving?0:2000);
      if(first&&current!==2)return;
      paint(performance.now(),true)
    },
    run(on){
      cancelAnimationFrame(raf);raf=0;active=on;
      if(first&&on&&current!==2)started=performance.now();
      first=false;
      if(!active)started=-10000;
      paint(performance.now(),true)
    }
  }
};
