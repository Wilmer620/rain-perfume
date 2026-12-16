// A continuous engraving in nine exposures, without typography.
function makeCrossing(canvas) {
 const ctx=canvas.getContext('2d',{alpha:false}),{PI,sin,cos,abs,exp,min,max,sqrt,pow}=Math,T=2*PI;
 const sat=x=>min(1,max(0,x)),lerp=(a,b,t)=>a+(b-a)*t;
 function ease(x,a=0,b=1){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
 let c=ctx,seed=9821;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 let gold,ice,foil,shade;
 function stops(g,s){s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g}
 const grad=(x,y,X,Y,...s)=>stops(c.createLinearGradient(x,y,X,Y),s);
 const radial=(x,y,r,...s)=>stops(c.createRadialGradient(x,y,0,x,y,r),s);
 const path=p=>typeof p==='string'?new Path2D(p):p;
 function pen(d,s,w=.95,f){const p=path(d);if(f){c.fillStyle=f;c.fill(p)} if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}}
 function line(x,y,X,Y,s,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 function curve(n,fn,start=0,end=1){const p=new Path2D();for(let i=0;i<=n;i++){const [x,y]=fn(lerp(start,end,i/n));if(i)p.lineTo(x,y);else p.moveTo(x,y)}return p}
 function at(x,y,r,k,act,a=1){if(a<=0||!k)return;c.save();c.globalAlpha*=sat(a);c.translate(x,y);c.rotate(r);c.scale(k,k);act();c.restore()}
 const dot=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=f;c.fill()};
 function ellipse(x,y,rx,ry,s,w=1,a=0,b=T,rot=0,f){let p=new Path2D();p.ellipse(x,y,rx,ry,rot,a,b);pen(p,s,w,f)}
 function shine(x,y,r=16,col='#ffe6ab',a=0){
  wash(x,y,2*r,2*r,col,.48);wash(x,y,r*.55,r*.55,'#fff1c2',.86);dot(x,y,.104*r,'#fff7dd')
 }
 const grain=document.createElement('canvas');grain.width=grain.height=320;
 const gc=grain.getContext('2d'),pixels=gc.createImageData(320,320);
 for(let i=0;i<pixels.data.length;i+=4){const u=rand()>.5?255:0;pixels.data.set([u,u,u,rand()*19],i)}
 gc.putImageData(pixels,0,0);
 const dust=Array.from({length:1800},()=>[rand(),rand(),rand(),rand(),rand()]);
 const S=sin,C=cos;
 const ink='#080f20',honey='#e9be7e',lit='#fff1bb';
 const color=(a,b,u)=>'#'+[1,3,5].map(j=>Math.round(lerp(parseInt(a.slice(j,j+2),16),parseInt(b.slice(j,j+2),16),sat(u))).toString(16).padStart(2,'0')).join('');
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function wash(x,y,r,h,col,a=1){at(x,y,0,1,()=>{c.scale(1,h/r);dot(0,0,r,radial(0,0,r,col+'cc',col+'44',col+'00'))},a)}
 function side(s,act){c.save();c.scale(s,1);act();c.restore()}
 function flight(){
  for(let k=0;k<8;k++){
   const [a,b,d,v]=dust[k];const x=1320-((t*98+k*84+v*36)%2450),y=192+66*S(t*.51)+k*10-102*b;
   bird(x,y,.19+d*.58,3.6*t+10*d)
  }
 }

 const clamp=sat,rr=Math.round;
 let t=0,L=800,H=450,V=1,F=1,portrait=false,focus=false,j=0,B=1,cx=0,cy=0;
 const looks=[2.21,6.22,10.18,13.55,17.77,21.28,25.02,29.37,34.42];
 const slide=(a,b)=>ease(t,a,b),powIn=(a,b,p=2.45)=>sat((t-a)/(b-a))**p;
 const dash=(a,b,p=3)=>1-(1-sat((t-a)/(b-a)))**p;
 const rgba=(hex,a)=>hex+rr(255*sat(a)).toString(16).padStart(2,'0');
 function clip(d,draw){c.save();c.clip(path(d));draw();c.restore()}
 function across(g,lo=-1850,hi=1850){rect(-2100,lo,4200,hi-lo,g)}
 const fogsheet=document.createElement('canvas');fogsheet.width=960;fogsheet.height=480;
 {
  const x=fogsheet.getContext('2d'),b=x.createImageData(960,480);
  let lattice=Array.from({length:65536},()=>rand());
  const look=(i,j)=>lattice[(i&255)+(j&255)*256];
  function noise(x,y){
   const u=Math.floor(x),v=Math.floor(y),a=ease(x-u),d=ease(y-v);
   return lerp(lerp(look(u,v),look(u+1,v),a),lerp(look(u,v+1),look(u+1,v+1),a),d)
  }
  for(let y=0;y<480;y++)for(let x=0;x<960;x++){
   let f=0,a=.54,bump=.53*noise(x/74,y/57);
   for(let i=1;i<=64;i*=2){f+=a*noise(x*i/143,y*i/79+i*bump);a*=.56}
   let u=sat(1-(x/480-1)**4)*sat(1-(y/240-1)**2);
   b.data.set([194,204,241,rr(255*u*sat(f*2.5-.97))],4*(y*960+x))
  }x.putImageData(b,0,0)
 }
 function vapour(x,y,w,h,a,angle=0){
  at(x,y,angle,1,()=>c.drawImage(fogsheet,-w*.5,-h*.5,w,h),a*.85)
 }
 function mat(){
  c.lineJoin=c.lineCap='round';
  gold=grad(-630,-450,370,490,'#a36e48','#ffeec8','#ab6c2a','#fdd69c','#f0b870','#fff7cb','#9d5e26','#eac785');
  foil=grad(-321,-338,515,189,'#5a3926','#eec081','#8f5435','#ffdf97','#744523','#fff4d3','#7b5028');
  ice=grad(-605,-430,291,504,'#51526c','#c7e5ed','#fcf2d5','#566386','#adc4e3','#fff9eb')
 }
 function glow(x,y,r,power=1,col='#ffbe61'){
  at(x,y,0,1,()=>{
   c.globalCompositeOperation='lighter';wash(0,0,r*2,r*1.7,col,.39);wash(0,0,r*.64,r*.58,col,.87);
   wash(0,0,r*.51,r*.35,'#ffdf97',.56);dot(0,0,r*.098,'#fff9dc')
  },power)
 }
 function air(speed,angle=0,a=1){
  const thrust=focus?.08:speed;
  for(let n=0;n<294;n++){
   const [u,v,k,b,w]=dust[n],z=k**3,rate=25+110*z;
   const x=(u-.5)*2160+24*sin(t*(.6+z)+b*17),y=((99+v-t*rate*.00045)%1-.5)*2210;
   if(abs(x)>L+180||abs(y)>H+140)continue;
   const r=.18+.66*b+z*1.1;
   const sz=(n%5?.21:1);
   const d=(3+12*z)*sz,dx=d*(sin(angle)+thrust*x/361),dy=d*(cos(angle)+thrust*y/361);
   const bright=(.24+w*.62)*a;
   if(z>.8&&b>.63){wash(x,y,r*11,r*11,'#ffe5ac',bright*.34);ellipse(x,y,7*r,7*r,rgba('#ffdea0',.25*bright),.6)}
   line(x,y,x+dx,y+dy,rgba(n%4?'#ffdea6':'#bae1fb',bright*.45),r*.71);
   dot(x,y,r,rgba(n%3?'#fff0cb':'#ffe9c1',bright));
  }
 }
 function sky(top,mid,bot,y=170){
  across(grad(0,-690,0,y+250,top,top,mid,bot,mid));
  for(let i=0;i<110;i++){
   const [a,b,v,d,k]=dust[i],x=(a-.5)*2370+5*t*(d-.5),Y=y-b*1340;
   const r=.12+1.16*v**4;
   dot(x,Y,r,rgba('#ffe8ba',(.29+.46*k+.18*sin(t*1.7+i))*sat(b*5)));
   if(i%179===7)shine(x,Y,r*6+3)
  }
 }
 function moon(x,y,r,k=1,phase=0){
  at(x,y,0,r/140,()=>{
   wash(0,0,760,760,'#f5b879',.28);wash(0,0,326,326,'#df9c65',.46);
   const disk=new Path2D();disk.arc(0,0,140,0,T);
   pen(disk,'#ffe8a3',1.4,radial(-64,-52,234,'#fffce1','#ffe4af','#ffc376','#bc7151'));
   clip(disk,()=>{
    at(0,0,-.37,1,()=>c.drawImage(surfaceMap(false),-140,-140,280,280),.32);
    at(0,0,t*.009-1.15,1,()=>{
     for(let n=0;n<137;n++){
      let [x,y,r0,b,e]=dust[n],rx=r0**4*18+1;
      ellipse(x*280-140,y*280-140,rx,rx,rgba('#fff8e0',.35*b),.66,0,T,0,rgba(n%4?'#b5744e':'#ffe7ae',.03+.13*e))
     }
     for(let n=-140;n<140;n+=25.4)line(-151,n,151,n,rgba('#88563b',.05+.16*ease(n,-40,150)),.63)
    });
    if(phase>0){
     const x=-298+phase*161;
     dot(x,-22,210,stops(c.createRadialGradient(x,-22,79,x,-22,210),
      ['#222831aa','#34303688','#583a3148','#88482619','#ae5a3200']))
    }
   });
   wash(-5,26,206,206,'#fff5c7',.19);
   vapour(20,64,529,138,.45,-.18);
  },k)
 }
 // Mountain ridges are painted in their own coordinates. The broken ink,
 // mineral wash and the tiny pines move together past the camera.
 const ranges=new Map();
 function ridge(id,base,hi,col,lo,offset=0,opacity=1){
  const key=[id,hi,col,lo].join('.');
  if(!ranges.has(key)){
   const strip=document.createElement('canvas'),prev=c;
   const H0=Math.ceil(hi*1.53)+39;
   strip.width=3392;strip.height=H0+48;
   c=strip.getContext('2d');c.translate(1456,H0);
   const ridgeNoise=(x,s)=>{
    const u=x/s+73*id+s,i=Math.floor(u);
    return lerp(noise(i),noise(i+1),ease(u-i))-.5
   };
   const crest=x=>{
    const q=x+id*173;
    const long=.27*S(q*.0058)+.13*C(q*.0127+id)+.195*ridgeNoise(x,137);
    const crags=.38*ridgeNoise(q,70)+.19*ridgeNoise(q,22)+.08*ridgeNoise(q,9)+.025*ridgeNoise(q,3);
    return -hi*(.54+long+crags*(.78+long))
   };
   const peak=new Path2D();peak.moveTo(-1456,50);
   for(let x=-1456;x<=1936;x++)peak.lineTo(x,crest(x));
   peak.lineTo(1937,50);peak.closePath();
   pen(peak,null,0,grad(0,-hi*1.25,0,32,col,col,color(col,lo,.39),lo));
   clip(peak,()=>{
    const rock=Array.from({length:9},()=>new Path2D());
    for(let x=-1456;x<1936;x+=1.5){
     const y=crest(x),s=(crest(x+9)-crest(x-8))*.062;
     const a=noise(2*x+id),dx=20*S(.026*x+id)+7*C(x*.083),len=(.52+a*.48)*abs(y);
     const g=rock[min(8,max(0,rr(4+1.75*s+3*(a-.5))))];
     g.moveTo(x,y);
     for(let l=0;l<11;l++){
      const t=l*.093;
      g.lineTo(x+(dx-.14*len)*t+5*S(6*t+x*.051)*t+3*(noise(x+123*l)-.5),y+len*t)
     }
     if(a>.78){
      const face=new Path2D();
      face.moveTo(x,y-1);face.lineTo(x+dx*.79-len*.15,y+len*.78);
      face.lineTo(x+9+dx*.57-len*.1,y+len*.37);face.lineTo(x+11,y-40);face.closePath();
      pen(face,null,0,s>0?'#fff5cb1c':'#04162229')
     }
    }
    rock.forEach((p,i)=>pen(p,rgba(i>4?'#ffe8b7':'#071b22',.029+.043*abs(i-4)),i%2?.86:1.32));
    for(let i=0;i<88;i++){
     const [u,v,b,k]=dust[i+31*id],x=u*3350-1445,y=crest(x);
     wash(x,y*.58,54+v*92,hi*(b+.13),k>.54?'#182023':'#ffdaa5',.13+.29*v)
    }
    rect(-1456,-.53*hi,3392,hi,grad(0,-.53*hi,0,37,lo+'00',lo+'7d',lo+'f1'));
   });
   const pines=new Path2D(),tips=new Path2D();
   for(let i=0;i<430;i++){
    let x=noise(i*7+id)*3370-1440,y=crest(x);
    if(abs(crest(x-3)-crest(x+4))>8||y>-20)continue;
    const r=(2+11*noise(i+73)**2)*(.56+.47*noise(id+1));
    for(let n=0;n<3;n++){
     const X=x+4.1*n,Y=crest(X)+2,h=r*(.7+.48*noise(i*13+n));
     pines.moveTo(X,Y);pines.lineTo(X+.6,Y-h);
     for(let j=1;j<6;j++){
      const w=.046*h*j,U=Y-h+h*.15*j;
      pines.moveTo(X-w,U+1.3);pines.lineTo(X+.47,U-.9);pines.lineTo(X+.28+w,U+.83)
     }
     tips.moveTo(X,Y-h);tips.lineTo(X+1,Y-h+1.5)
    }
   }
   pen(pines,rgba(color(col,'#051621',.49),.84),.81);pen(tips,'#ffe9b280',.63);
   c=prev;
   if(ranges.size>=15)ranges.delete(ranges.keys().next().value);
   ranges.set(key,[strip,H0]);
  }
  const [img,h]=ranges.get(key);
  c.save();c.globalAlpha*=opacity;
  c.drawImage(img,-1456-offset,base-h);
  rect(-1820,base+47.8,3680,1500,lo);c.restore()
 }
 // The same headland returns in the eye and, at dusk, beyond the bridge.
 function headland(x,y,width,scale,turn,fade=1){
  at(x,y,0,scale,()=>side(turn,()=>{
   const roofInk='#13282b',rail='#dbb367';
   const height=u=>-6-17*ease(u,.08,.73)-12*sin(4*u)-3*cos(17*u);
   const bank=curve(110,u=>[u*width,height(u)]);bank.lineTo(width,5);bank.lineTo(0,3);bank.closePath();
   pen(bank,null,0,grad(0,-32,0,7,'#334a40','#142d32','#061b26'));
   for(let i=0;i<90;i++){
    const [a,b,d,q]=dust[i+1030],u=a*width;
    ellipse(u,max(height(a)+4,-7*b),1+12*b,2+q*3,rgba('#efd294',d*.35),.75,0,T,.06*C(i),q>.5?'#203939':'#172528')
   }
   const pine=(x,y,h,n)=>{
    at(x,y,.36-.66*noise(n),h/87,()=>{
     pen('M0 1Q-11 -30 0 -52T-4 -93Q1 -81 4 -50Q-6 -16 6 0Z',null,0,'#11272a');
     for(let j=0;j<14;j++){
      const a=noise(93*n+j),w=(1-j/18)*(12+31*a),s=j%2?-1:1,Y=-21-5*j;
      line(0,Y,s*w,Y-11,'#122728',1.8);
      for(let l=0;l<6;l++){
       const x=s*w*(.43+.65*noise(71*l+j)),y=Y-8-7*noise(113*l+j);
       ellipse(x,y,w*.32+1,4+5*noise(l*91+j),null,0,0,T,-s*.14,l%3?'#143232':'#354538');
       if(l===2)ellipse(x,y,w*.31+1,6,'#f6c796b0',.92,3.2,5.8)
      }
     }
    })
   };
   function eaves(x,y,k,tiers,n){
    at(x,y,0,k,()=>{
     const h=34;
     for(let j=0;j<tiers;j++){
      const u=1-j*.108,Y=-j*h;
      at(0,Y,0,u,()=>{
       rect(-24,-24,48,27,grad(-26,0,26,0,'#182c2f','#543c2f','#15282d'));
       for(let l=-2;l<3;l++){
        const luma=noise(l+83*n+j*31);
        rect(l*9-3,-19,6,14,luma>.47?'#ffca69':'#201e1c');
        if(luma>.58)wash(9*l,-12,19,17,'#ffb369',.87);
        line(9*l,-19,l*9,-6,roofInk,.95)
       }
       pen('M-51 -32Q-24 -22 -10 -44H10Q25 -22 51 -32Q42 -23 26 -22H-26Q-43 -23 -51 -32Z','#091b20',1.1,roofInk);
       pen('M-51 -33Q-24 -23 -10 -44H10Q25 -23 51 -33',rail,.87);
       rect(-32,-5,64,3,'#111d22');rect(-32,-7,64,1.3,rail);
       for(let z=-4;z<=4;z++)line(z*7,-7,z*7,3,roofInk,1.2)
      })
     }
     line(0,-tiers*h+16,0,-tiers*h-33,roofInk,2.5);dot(0,-tiers*h-32,2.6,rail)
    })
   }
   for(let i=0;i<18;i++){
    const u=.11+.85*noise(i*59+4);
    pine(width*u,height(u)+7,14+64*noise(i*31),i)
   }
   for(let j=0;j<8;j++){
    const u=.19+.085*j;
    eaves(width*u,height(u)+4,.31+noise(j+3)*.36,1+(j%3===0),j);
   }
   if(turn<0||scale>.59)eaves(width*.583,height(.583),.98,turn>0?3:5,28);
   for(let i of [.481,.69,.84])pine(width*i,height(i)+12,57+42*noise(i),i);
   for(let j=0;j<72;j++){
    const [a,b,v]=dust[320+j];
    line(a*width,-3+b*7,a*width+13*v+3,-2+b*7,rgba('#ffe1ac',v*.62),.52+b*.82)
   }
  }),fade)
 }
 function bird(x,y,s,phase){
  at(x,y,.16*sin(phase*.5),s,()=>{
   for(let k of [-1,1])side(k,()=>{
    const wing=18*sin(phase)+k*3;
    const p=new Path2D();
    p.moveTo(0,-2);p.quadraticCurveTo(10,wing*.64-13,35,wing);
    p.quadraticCurveTo(16,wing*.58-6,11,wing*.36+3);p.lineTo(1,6);p.closePath();
    pen(p,'#e6c899',.51,'#0d2028');
    for(let l=0;l<6;l++)line(4+l*2.24,wing*.17-4,7+2.5*l,wing*.28+3-l*.68,'#ede0b64d',.51)
   });
   pen('M0 -7C5 -7 4 1 2 5L6 15L0 8L-8 18L-2 4Q-6 -5 0 -7Z',null,0,'#101d1c');
   ellipse(-.2,2,2.2,3.8,null,0,0,T,0,'#c7ae86')
  })
 }
 function cirrus(y,wind,light=true){
  c.save();
  for(let i=0;i<15;i++){
   const [a,b,m,d,f]=dust[1324+i],x=(a-.5)*1990+wind*(1+1.1*b);
   const Y=y+345*(m-.5)+71*S(a*7),w=108+472*d;
   at(x,Y,-.09+.1*a,1,()=>{
    const p=new Path2D();
    p.moveTo(-w*.53,0);
    for(let j=0;j<7;j++){
     const u=j/7,X=w*(u-.53);
     const h=(7+35*noise(i*28+j))*S(u*PI);
     p.bezierCurveTo(X+w*.082,-h*.11,X+w*.038,-h,X+w/7,-5*h*.3)
    }
    p.quadraticCurveTo(.58*w,-21,.64*w,-16);p.quadraticCurveTo(.25*w,19,-.53*w,0);
    pen(p,'#ffdfae35',.98,grad(0,-23,0,14,'#fff1cb00','#ffdda663','#fffce300'));
    for(let j=0;j<4;j++){
     const h=1+j*j;
     pen(curve(41,u=>[(u-.6)*w,h+4*sin(u*9+j*.36)-23*u**3]),rgba('#ffe8bc',.22-j*.044),.61+j*.14)
    }
    vapour(-w*.04,-6,w*1.19,52+37*b,.26)
   },(.3+.4*f)*(light?1:.65))
  }
  c.restore()
 }
 function waterline(y,hot,mid='#3b5770',col='#080e20',rush=0){
  const mirror=(mid==='#5b7473')?null:riverLight(y,hot,t*.11);
  across(grad(0,y,0,y+490,mid,col,'#050b18'),y);
  if(mirror)at(0,0,0,1,mirror,mid==='#486665'?.62:.53);
  for(let n=0;n<680;n++){
   const [a,b,d,k,e]=dust[n],z=((b+rush*.3)%1)**2;
   const X=(a-.5)*(2400+200*z),Y=y+z*940;
   const l=3+(11+55*z)*d;
   line(X-l,Y,X+l,Y-1.35*z,n%4?'#b7d4ef22':'#000517ad',.37+1.36*e*z)
  }
  for(let n=0;n<162;n++){
   const [a,b,d,k,e]=dust[n],z=(b**2),X=hot+(a-.5)*(54+z*352)+15*sin(t*2.7+k*8),Y=y+z*700;
   line(X,Y,X+4+d*(52+z*47),Y-1.6*z,rgba('#ffda9b',.04+.73*e*(1-z)),.35+k*1.68)
  }
  for(let n=0;n<32;n++){
   const [a,b,d,k]=dust[n],s=(d+t*.35)%1,r=s*(20+103*b)+1;
   ellipse((a-.5)*1940,y+b*480,r,r*(.03+b*.13),rgba('#f6d195',.68*(1-s)),.79)
  }
 }
 function strokeFilm(frame,opacity=1){
  c.save();c.resetTransform();c.globalAlpha=opacity;c.drawImage(frame,0,0,canvas.width,canvas.height);c.restore()
 }


 // Local light and shadow, built on the winding growth of the glasshouse vines.
 const noise=(i)=>{const v=S(i*143.724+11.08)*34988.41;return v-Math.floor(v)};
 const twine=(x,y,r,a)=>at(x,y,0,r,()=>{
  dot(0,0,1,radial(-.24,-.46,1.58,'#fff9df','#abc8bd88','#173639a6','#768f82','#ffefcb'));
  dot(-.24,-.4,.16,'#fffdee');ellipse(0,0,.83,.83,'#fffada8a',.084,.49,2.2)
 },a);
 function leaf(x,y,rot,sz,v=1,light=1,dew=false){
  at(x,y,rot,sz,()=>{
   const bend=16*S(v*43),len=105+27*C(v*3);
   const bright=light>.62;
   const tip=[bend,-len];
   const mid=new Path2D();mid.moveTo(0,0);mid.bezierCurveTo(7,-23,bend-14,-.77*len,...tip);
   for(let s of [-1,1]){
    const p=new Path2D(mid);
    const w=(24+10*C(v*7.2))*(1+.31*s*S(12*v));
    p.bezierCurveTo(bend+s*w*.37,-.8*len,s*w*1.37,-.71*len,s*w,-.4*len);
    p.bezierCurveTo(s*w*.74,-9,10*s,2,0,0);
    let lit=s===1;
    const col=lit?(bright?['#111d16','#35492b','#718040','#a39456']:['#061918','#142d23','#2a4831','#617048']):
     (bright?['#101e15','#27351e','#42562a','#757a37']:['#071614','#0a201a','#102719','#375433']);
    pen(p,null,0,grad(0,-4,bend,-len,...col));
    if(sz>.38){
     clip(p,()=>{
      for(let j=1;j<8;j++){
       const h=j*.105;
       const b=new Path2D();b.moveTo(h*bend-3,-h*len);b.quadraticCurveTo(bend*h+s*w*.57,-len*h-5,bend*h+s*w*1.2,-len*h-33);
       pen(b,lit?'#dbd59247':'#97ad584a',.66)
      }
     })
    }
   }
   pen(mid,bright?'#b8ab64c2':'#a2bd6657',.84);
   if(dew)twine(1,-21,3.7,.95)
  })
 }
 function runner(fn,width,v,light=1,nodes=0,detail=1){
  const N=91*detail,points=[];
  for(let i=0;i<=N;i++){
   const u=i/N,[x,y]=fn(u),[X,Y]=fn(Math.min(1,u+.002)),ang=i===N?points[i-1].ang:Math.atan2(Y-y,X-x);
   const r=width*(.93+.08*S(13*u+v)+.049*S(76*u+v)+.07*noise(i+v))*(1-.94*u**2);
   points.push({x,y,nx:-r*S(ang),ny:r*C(ang),ang,r})
  }
  const surface=(lo,hi,col)=>{
   const p=new Path2D();
   for(let i=0;i<=N;i++){
    const {x,y,nx,ny}=points[i];p.lineTo(x+hi*nx,y+hi*ny)
   }
   for(let i=N;i>=0;i--){const {x,y,nx,ny}=points[i];p.lineTo(x+lo*nx,y+lo*ny)}
   p.closePath();pen(p,null,0,col)
  };
  surface(-1,1,'#08130f');surface(-.96,.63,light?'#3c4021':'#1a2c1f');
  surface(-.94,-.19,light?'#757036':'#324731');surface(-.86,-.63,light?'#b59856':'#667044');
  surface(-.88,-.83,light?'#edcc85':'#a1a164');
  surface(.11,.42,'#0d180e87');
  if(width>9){
   const strands=width>20?44:13;
   for(let n=0;n<strands;n++){
    const p=new Path2D();
    const seed=v*52+n,d=noise(seed+135),a=lerp(-.96,.96,(n+.5)/strands),start=noise(n*17+v)*.38;
    for(let i=Math.floor(N*start);i<=N;i++){
     const u=i/N,{x,y,nx,ny}=points[i],w=sin(u*31+v)+.45*sin(u*64+seed)+.17*sin(u*237+seed);
     const s=a+.045*w+.012*noise(i*7+n);
     const X=x+s*nx,Y=y+s*ny;
     if(noise(37*i+seed)>.96)p.moveTo(X,Y);else p.lineTo(X,Y)
    }
    pen(p,rgba(n%4?'#071410':'#ffe1a3',(.16+.29*d)*(1-.41*abs(a))),.28+1.09*d*d)
   }
   const flecks=[new Path2D(),new Path2D(),new Path2D()];
   for(let i=1;i<N-1;i++){
    const {x,y,nx,ny,r,ang}=points[i];
    if(r<6)continue;
    const a=1.8*noise(v+i*3)-.92,X=x+a*nx,Y=y+a*ny,w=r*.27*noise(71*i);
    const p=flecks[i%3];
    p.moveTo(X,Y);p.lineTo(X+w*C(ang+.18),Y+w*S(ang+.18));
    if(r>19&&i%4===0){
     for(let j=0;j<5;j++){
      const u=noise(i*11+j),v=noise(i+21*j);
      ellipse(X+(u-.5)*11,Y+(v-.5)*13,.76+2*u,.34+v,'#b1ac696b',.51,0,T,ang,'#14271994')
     }
    }
   }
   pen(flecks[0],'#ffdb926c',.92);pen(flecks[1],'#0d2016a2',1.32);pen(flecks[2],'#dbc8816a',.69)
  }
  for(let i=3;i<91;i++){
   const {x,y,nx,ny,r,ang}=points[i*detail],u=i/91,seed=v+i;
   if(r>3){
    let k=-.76+noise(i*v)*1.41;
    dot(x+k*nx,y+k*ny,r*.24,noise(seed)>.5?'#a28f515f':'#192311ae');
    if(noise(seed+671)>.865)twine(x+nx,y+ny,1+2.71*noise(i*131),.94)
   }
   if(i%7===2&&nodes){
    const sign=noise(seed*8)>.5?1:-1;
    leaf(x,y,ang+PI*.5+sign*(.7+.94*noise(seed))+S(t*1.3+v+i)*.055,nodes*(.3+.8*noise(i+v))*(1-.46*u),i*1.4+v,light*noise(seed+1)*1.65,i%3===0)
   }
  }
 }
 function curl(x,y,a,r,v){
  at(x,y,a,r,()=>runner(u=>[79*u+27*u*S(u*9+.2),-93*u+31*u*C(u*9)],2.8,v,1,0))
 }
 // Haze catches the light only between objects. Large shadowed surfaces stay dark.
 function sunpath(x,y,r,angle,luma=1){
  at(x,y,angle,1,()=>{
   c.globalCompositeOperation='lighter';
   wash(0,0,r,r*.95,'#ffe6b2',.39);
   for(let n=0;n<14;n++){
    const u=noise(n*24),w=(.018+.18*noise(n+99))*r,off=(u-.5)*1.12*r;
    const beam=grad(off-w,0,off+w,0,'#ffecb600','#fff1bf0b','#ffedb700');
    rect(off-w,-1100,2*w,2120,beam)
   }
  },luma)
 }
 function canopy(x,y,a,k,v,near=false){
  at(x,y,a,k,()=>{
   const st=(u)=>[u*416+25*S(v+u*11),-15+245*u+51*sin(7*u+v)+11*sin(18*u)];
   runner(st,8.3,v,near?0:1,.69);
   for(let n=0;n<7;n++){
    const [X,Y]=st(.07+n*.129);
    at(X,Y,n*1.74+v,.62+.47*noise(n+v),()=>{
     const bend=S(v+22*n)*60;
     runner(u=>[64*u+44*S(4*u),-243*u+bend*S(u*7)],4,n+v,near?0:1,.54);
     if(n%2)curl(64,-221,1,1,v+n)
    })
   }
  })
 }
 
 // Scatter light between the far scenery and the subject. The two small
 // surfaces are reused for every shot, including the live close-ups.
 const optics=[676,124].map(n=>{
  const buffer=document.createElement('canvas');
  return {n,buffer,ctx:buffer.getContext('2d',{alpha:false,willReadFrequently:true})}
 });
 function diffuse(index,soften,scatter){
  const {n,buffer,ctx}=optics[index],w=canvas.width,h=canvas.height;
  const ratio=n/max(w,h),a=rr(w*ratio),b=rr(h*ratio);
  if(buffer.width!==a||buffer.height!==b){buffer.width=a;buffer.height=b}
  ctx.imageSmoothingQuality='low';
  ctx.drawImage(canvas,0,0,a,b);
  c.save();c.resetTransform();c.globalCompositeOperation='source-over';
  if(soften){
   c.globalAlpha=soften*.24;
   c.drawImage(buffer,0,0,w,h)
  }
  if(scatter){
   c.globalCompositeOperation='screen';
   c.globalAlpha=scatter*.82;
   c.drawImage(buffer,-w*.018,-h*.018,w*1.036,h*1.036)
  }
  c.restore()
 }
 function mistBank(x,y,wide,angle,amount,tone='#dbe3df'){
  const drift=132*S(t*.81+angle);
  at(x,y,angle,1,()=>{
   wash(drift*.4,6,wide*.57,wide*.22,tone,.59);
   vapour(drift,-46,wide,wide*.23,.62,.009);
   vapour(-drift*1.46,18,wide*1.2,wide*.19,.52,.04);
   vapour(112+drift*.3,91,wide*.85,wide*.135,.48,-.01)
  },amount*.8)
 }
 function filmShade(){
  const w=canvas.width,h=canvas.height;
  c.save();c.resetTransform();
  const g=c.createRadialGradient(w*.48,h*.42,h*.09,w*.49,h*.46,Math.hypot(w,h)*.57);
  stops(g,['#03161200','#0a1d1503','#02161018','#010d106f']);
  rect(0,0,w,h,g);
  c.globalCompositeOperation='soft-light';c.globalAlpha=.7;c.drawImage(fogsheet,-w*.15,-h*.12,w*1.21,h*1.3);
  c.globalCompositeOperation='source-over';c.globalAlpha=.26;
  c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,w,h);
  c.restore()
 }
 // Older branches sit on a second, slower plane. Buds hang in staggered
 // racemes, each floret catching a little reflected light from the water.
 function bower(flower,drift){
  const col=flower?'#99b4ba':'#87a17a';
  for(let i=0;i<4;i++){
   const sign=i%2?1:-1;
   at(sign*(i<2?945:713)+drift*(.7+.21*i),i<2?-491:-240,.14*cos(i*4+t*.4),i<2?1.23:.87,()=>side(-sign,()=>{
    const trunk=u=>[u*812,-74+154*sin(3*u+.12)+52*C(13*u+i)+86*u+17*S(22*u)];
    pen(curve(96,trunk),'#081a1b',12-i*2);
    pen(curve(104,u=>{let [x,y]=trunk(u);return [x,y-4+i]}),col+'c1',1.8);
    for(let s=0;s<13;s++){
     const u=.046+s*.062,[x,y]=trunk(u);
     const h=79+269*noise(17*i+s),a=.29*S(4*s+i*.7+.94*t);
     at(x,y,a,.72+.51*noise(s*7+19),()=>{
      const d=sin(s*12)*42;
      pen(curve(37,v=>[d*v+7*S(v*6)*v,h*v]),'#102b24',1.78);
      for(let j=0;j<17;j++){
       const v=(j+1)/18,X=d*v+7*S(6*v)*v,Y=h*v;
       const r=(13-6*v+9*noise(s*183+j))*(1-.62*v**3);
       const k=j%2?1:-1;
       if(s%4!==1){
        const rot=-.62*k+.26*cos(s+4*v+.41*t)+.48*(noise(j*47)-.5);
        ellipse(X+k*.36*r,Y+r*.49,r*.24,r,col+'b8',.61,0,T,rot,j%3?'#152e27':'#47563a');
        line(X,Y,X+k*.96*r,Y+r*1.4,'#dfd3a37a',.9)
       }else{
        const p=X+k*r*(.23+.7*noise(43*j));
        ellipse(p,Y,r*.54,r*.75,'#e6d9bf93',.8,0,T,.29*k,grad(p,Y-r,p,Y+.8*r,'#c5baa0','#798889','#2b4551'));
        dot(p+2,Y+r*.33,1.6,'#fee6b1')
       }
      }
     })
    }
   }),i<2?.56:.38)
  }
  for(let n=0;n<92;n++){
   const [u,v,k,e,g]=dust[n+530];
   const x=(u-.5)*1942-44*S(.9*t+v*32)+drift*1.23,y=1160*((v+.062*t)%1-.5);
   const d=(.12+.73*e)*sin(PI*((v+.062*t)%1));
   if(k>.76)wash(x,y,14*k,14*k,'#ffda82',d*.47);
   ellipse(x,y,.47+2.1*g,1.9+6*k,null,0,0,T,t*.84+g*7,rgba(n%3?'#fffad8':'#b9ceaf',d))
  }
 }


 // Alternate the wet and dry faces of each wedge. Water gathers along the
 // lower lip. The same masonry is carried into the inverted reflection.
 function masonry(x,y,r,h,w,count,door=false){
  at(x,y,0,1,()=>{
   const start=door?0:PI,extent=door?T:PI;
   for(let n=0;n<count;n++){
    const da=extent/count,a=start+n*da,b=a+da-.002;
    const f=noise(n*3.28+r*.09);
    const rim=n%9===0?1.15:1;
    const block=new Path2D();
    block.ellipse(0,0,r+w*rim,h+w*rim,0,a,b);
    block.ellipse(0,0,r,h,0,b,a,true);block.closePath();
    const X=r*C(a),Y=h*S(a),q=door?f*.6+.17:.46*f+.27;
    const base=door?color('#201b15','#9e6736',q):color('#051923','#597774',q);
    pen(block,'#060e16c4',.72,grad(X,Y,X+w*C(a),Y+w*S(a),door?'#140d0a':'#041218',base,base,door?'#c38e55':'#85938c'));
    line(X,Y,(r+w*rim)*C(a),(h+w*rim)*S(a),door?'#f1c18495':'#ecdec36e',1.1);
    if(f>.44){
     const u=a+.43*da;
     dot((r+w*.64)*C(u),(h+w*.64)*S(u),.97+f,door?'#ffe099a3':'#c8c4ab6e')
    }
   }
  })
 }
 function tassel(x,y,r,angle=0){
  at(x,y,angle,r,()=>{
   line(0,0,0,67,gold,1.6);
   for(let i=0;i<6;i++){ellipse(0,10*i,2,3,gold,.8,0,T,0,i%3?'#b06b39':'#ffe2a2')}
   ellipse(0,74,12,17,gold,1,0,T,0,radial(-3,68,23,'#fff5c0','#ec8e3d','#610e25'));
   for(let i=-3;i<=3;i++)ellipse(0,74,1+abs(i)*3,17,'#ffdc81',.55);
   for(let i=-7;i<=7;i++)pen('M0 91Q'+i+' 110 '+i+' '+(147+7*cos(i)),i%3?'#b54431':gold,1);
   glow(0,74,21,.56)
  })
 }
 function archFace(){
  // carved soffit and staggered arches
  const crest=x=>-36-159*Math.exp(-((x/400)**2));
  const floor=curve(390,u=>[u,crest(u)],-2150,2150);
  floor.lineTo(2150,199);floor.lineTo(-2150,199);floor.closePath();
  const holes=[[0,166,251,322],[-456,176,148,181],[456,176,148,181],[-814,172,143,147],[814,172,143,147],[-1190,174,135,138],[1190,174,135,138]];
  for(const [x,y,r,h] of holes){floor.moveTo(x-r,199);floor.ellipse(x,y,r,h,0,PI,T);floor.lineTo(x+r,199);floor.closePath()}
  c.save();c.clip(floor,'evenodd');
  across(grad(-370,-196,-280,211,'#454537','#152622','#071616','#0e2423'));
  for(let i=0;i<520;i++){
   const x=97*(i%26-13)+47*(Math.floor(i/26)%2),y=-186+Math.floor(i/26)*22;
   if(y<crest(x)-18||y>196)continue;
   const a=noise(i+71);
   rect(x,y,95,21,rgba(a>.4?'#b4c8b1':'#072434',.08+.12*a));
   rect(x,y,95,.9,'#e6d5b24d');
   rect(x,y+19,94,2,'#020f185d')
  }
  for(let n=0;n<850;n++){
   const [a,b,q,f,d]=dust[n],X=2058*a-1029,Y=crest(X)+b*291;
   line(X,Y,X+2+16*d,Y+2*(f-.5),rgba(q>.64?'#e9bb71':'#0b101a',.08+.22*d),.28+1.82*f)
  }
  for(let u=0;u<78;u++){
   const X=31*u-1209;
   at(X,crest(X)+10,Math.atan((crest(X+9)-crest(X-9))/18),.82,()=>{
    pen('M-18 -7H18V7H-18ZM-15 0L0 -6L15 0L0 6Z','#cfaf72ac',1.17,'#08121e');
    ellipse(0,0,4,2.8,'#f3dcb0',.74)
   })
  }
  for(let n=0;n<74;n++){
   let x=n*45-1665,Y=crest(x);
   line(x,Y+9,x,244,n%5?'#b79e812d':'#c19c7059',n%4?.62:1)
  }
  for(const [x,y,r,h] of holes){
   masonry(x,y,r,h,r>200?33:23,r>200?57:34);
   for(let i=0;i<4;i++){
    const a=[0,3,8,13,24,27,31][i];
    ellipse(x,y,r+a,h+a,i%2?foil:gold,i%3===0?2.1:.82,PI,T)
   }
   for(let i=1;i<130;i++){
    const th=PI+i*PI/130,k=C(th),l=S(th);
    line(x+(r+13)*k,y+(h+13)*l,x+(r+24)*k,y+(h+24)*l,foil,i%5?.64:2.34);
    if(i%5===0)dot(x+(r+19)*k,y+(h+19)*l,2.27,'#ffe1a0')
   }
  }
  for(let s of [-1,1])side(s,()=>{
   for(let i=0;i<4;i++){
    let x=276+352*i;
    for(let k=0;k<1;k++)pen('M'+x+' 179Q'+(x+3*k)+' 130 '+(x+11*k)+' 87Q'+(x+29*k)+' 39 '+(x+39*k)+' 116','#e9b57398',.78)
   }
  });c.restore();
  for(let k of [0,-28,-47])pen(curve(375,x=>[x,crest(x)+k],-1760,1760),k===0?ice:gold,k===0?3.75:1.18);
  for(let n=-40;n<=40;n++){
   const X=n*43,Y=crest(X),h=n%4?-52:-94;
   if(n%4===0){
    line(X,Y,X,Y+h,foil,5);
    for(let j=-1;j<2;j++)rect(X-8,Y+h+15*j,16,3,gold);
    glow(X,Y+h,20);
    for(let v=-1;v<2;v++)dot(X+v*4,Y+h,2.21,lit)
   }
   line(X,Y,X,Y+h,gold,1.36);dot(X,Y+h,2.02,lit);
   for(let k=0;k<3;k++){
    let a=X+14.3*k;line(a,crest(a)-6,a+14.3,crest(a+14.3)-25,gold,1);
    line(a,crest(a)-25,a+14.3,crest(a+14.3)-6,gold,.73)
   }
   if(n%4===0){
    rect(X-6,Y+h-9,12,17,'#120d11');
    rect(X-4,Y+h-7,8,12,'#ffe9a6');
    pen('M'+(X-12)+' '+(Y+h-8)+'q12 -13 24 0z',gold,1,'#15212a');
    wash(X,Y+h,17,26,'#ffbf66',.56)
   }
   if(n%8===1){tassel(X,Y+7,.81,.09*sin(t+n))}
  }
 }
 function memoryBridge(){inversion(1)}
 // The camera descends to the waterline, then rolls with the reflection.
 // The lanterns and skyline share the bridge's vanishing plane. The water
 // carries a separate, shallower reflection of the towers behind the arch.
 const skylinePrints=new Map();
 function glassBank(layer){
  if(skylinePrints.has(layer))return skylinePrints.get(layer);
  const plate=document.createElement('canvas'),prev=c;
  plate.width=3030;plate.height=1030;
  c=plate.getContext('2d');c.translate(1515,1019);
  c.lineJoin='round';
  for(let i=-26;i<26;i++){
   const v=noise(83*layer+14*i),d=noise(i*34+layer*8),light=noise(i+51*layer);
   const x=i*(layer?72:61)+d*35;
   const y=-(66+lerp(368,230,layer)*v**1.2)*(1+.44*C(.007*x+layer));
   const w=27+56*noise(37*i+layer+1),roof=y-23-d*89;
   const stone=layer?'#091d29':'#1b3a45';
   const warm=light>.55?'#f3cf91':'#a3cad1';
   const seam=x+w*(d-.56)*.62;
   const pts=[[x-w,6],[x-w*.91,y+29],[x-w*.54,y+11],[seam,roof],[x+.61*w,y+34],[x+w,7]];
   quad(pts,'#c5c49080',grad(x-w,0,x+w,0,stone,'#536561',stone,'#081b26','#618787'),.82);
   quad([pts[1],pts[2],pts[3],[seam-3,-21]],'#dcd5af75',grad(x-w,y,seam,-5,'#9fbbac','#2c4b58','#162734'),1.1);
   quad([pts[3],pts[4],[seam+11,0]],'#faecb777',grad(seam,roof,seam+10,0,'#cbab72','#37545a','#102b3b'),1.15);
   quad([pts[4],pts[5],[x+.05*w,1]],'#182a36',grad(x,y,x,0,'#416571','#0a2430','#060f1b'));
   for(let r=0;r<11;r++){
    const q=(r+.5)/11,x0=lerp(x-w*.88,seam,q),Y=lerp(y+32,roof,q);
    const lineEnd=lerp(x-w*.94,seam,q);
    line(x0,Y,lineEnd,-3,rgba(r%3?stone:warm,.26+.16*d),r%4?.72:1.94);
    for(let j=1;j<-Y/10;j++){
     const ly=Y+j*10;
     if(noise(j*46-i*3+r*251)<.35)continue;
     const lx=lerp(x0,lineEnd,1-ly/Y);
     line(lx,ly,lx+.23,ly+5,rgba(warm,.12+.77*noise(r+j*i)),.95+1.45*v)
    }
   }
   if(d>.56){
    line(seam,roof,seam,roof-41*d,'#d5b679',1.18);
    shine(seam,roof-41*d,6.6)
   }
   if(d>.35&&i%3!==0){
    const bx=x-w*.61,by=-28;
    const W=w*.96,h=abs(y)*(.55+.64*noise(27*i+1));
    at(bx,by,0,1,()=>{
     const alu=grad(-W,0,W,0,'#06202f','#446072','#153046','#0d2133','#364f5d','#ce9d58');
     const ledge=grad(-W,0,W,0,'#96693b','#ffeda9','#c8864f','#fcdb8d','#755330');
     rect(-W*.79,-h,1.58*W,h+40,alu);
     for(let j=0;j<4;j++){
      const a=W*(.92-.13*j);
      rect(-a,-h-11*j,2*a,11,alu);
      rect(-a,-h-11*j,2*a,2.7,ledge)
     }
     const track=new Path2D();
     for(let row=0;row<h/13;row++){
      const yp=-h+15+row*13;
      for(let k=-4;k<5;k++){
       let a=W*k*.149;
       rect(a-W*.051,yp,W*.092,7,'#042032d1');
       if(noise(i*9+row*57+13*k)>.61)track.rect(a-W*.05,yp,W*.1,7)
      }
     }
     pen(track,null,0,grad(-W,-h,W,0,'#fce9bd','#ffb759','#fad499','#fff7c4'));
     for(let a of [-.78,-.48,0,.48,.78])rect(W*a,-h+11,1.3,h+21,ledge);
     if(v>.5){
      const capY=-h-33;
      ellipse(0,capY,W*.46,W*.55,ledge,1.4,PI,T,0,alu);
      for(let j=1;j<5;j++)ellipse(0,capY,j/10*W,W*.55,'#ecd196b5',.95,PI,T);
      line(0,capY-.55*W,0,capY-W*1.06,ledge,1.84);shine(0,capY-W*1.06,7.8)
     }
    })
   }
   if(i%4===0)wash(x,y+108,64,196,'#eba652',.38)
  }
  c=prev;skylinePrints.set(layer,plate);return plate
 }
 let mirrorSpan;
 function skylineAtWater(horizon,stage){
  const X=185*V-392*V*stage;
  if(!mirrorSpan){
   mirrorSpan=document.createElement('canvas');
   mirrorSpan.width=3520;mirrorSpan.height=670;
   const prev=c;c=mirrorSpan.getContext('2d');
   c.translate(1760,404);c.scale(1.25,1.25);
   c.lineJoin=c.lineCap='round';archFace();c=prev
  }
  const image=mirrorSpan;
  const paint=(y,s,alpha,mirror)=>{
   c.save();c.globalAlpha*=alpha;
   c.translate(X,y);c.scale(s,(mirror?-1:1)*s);c.translate(0,-176);
   if(!mirror)c.drawImage(image,-1408,-323.2,2816,536);
   else for(let j=0;j<336;j++){
    const u=j/336,dy=j*1.5;
    const tide=sin(dy*.32+t*2.1)+.41*sin(dy*1.87+t*3.7)+.27*sin(dy*3.73-t*2.72);
    const dx=(1+9*u)*(1-.79*stage)*tide;
    c.drawImage(image,0,624-1.25*dy-1.92,3520,2.1,-1408+dx,174.5-dy,2816,1.62)
   }
   c.restore()
  };
  const wave=stage*(portrait?42:9);
  for(let n=0;n<2;n++){
   const X=n===0?86*stage:-97*stage;
   const d=.53+.35*stage-.07*n;
   const body=glassBank(n);
   at(X,horizon,0,1,()=>{
    c.scale(1,-d*(.67-.22*stage));
    c.drawImage(body,-1515,-1019,3030,1030)
   },(.15+.10*n)*stage);
   at(X,horizon-8,0,1,()=>{
    c.scale(1,d);
    c.drawImage(body,-1515,-1019,3030,1030)
   },(.29+.69*stage)*(.73+.26*n))
  }
  vapour(-173+54*stage,horizon-116,1985,222,.44);
  paint(horizon+wave,.72+.146*stage,.42+.48*stage,true);
  paint(horizon,.72+.07*stage,1-.94*ease(stage,.28,1),false);
  for(let n=0;n<82;n++){
   const [a,b,v,g,d]=dust[n+687];
   const x=1970*(a-.5),hi=270*b,yy=horizon-hi;
   const bright=sin(t*1.49+n)*.22+.4;
   if(n%3===0)wash(x,yy,7+d*11,hi+18,'#fdbc65',.55*stage*bright);
   line(x,yy,x,horizon+21,rgba('#fff2b1',.63*stage*bright),g*1.7+.4);
   dot(x,yy,1.2+1.25*v,rgba('#ffe19f',stage))
  }
  wash(-24,horizon,1010,70,'#e2c189',.29);
  for(let i=0;i<310;i++){
   const [a,b,d,p,u]=dust[909+i];
   const z=b*b,X=1690*(a-.5)+11*S(i+2*t),Y=horizon+z*(portrait?791:524);
   const len=5+(.6+z)*56*d;
   line(X,Y,X+len,Y+z*S(i+t),rgba(i%4?'#e1f5ff':'#ffcc76',(.16+.51*u)*(1-z)*(.61+.37*C(t*2+i))),.32+.91*p);
   if(i%13===0)twine(X,Y,1.27+1.66*d,.66)
  }
 }
 function inversion(back){
  const s=seconds;
  const level=focus?(j===0?1:0):ease(s,16.25,17.33);
  const spin=focus?(j===0?1:0):ease(s,16.32,17.42);
  const angle=-PI*(spin-.034*S(T*spin))+.094*spin;
  const horizon=170;
  const scale=1+level*(portrait?.09:-.084)+.395*sin(PI*spin);
  const cross=focus?0:81*V*S(PI*spin);
  at(cross,lerp(170,portrait?-37:9,level),angle,scale,()=>{
   c.translate(0,-horizon);
   sky('#021020','#254552','#c19561',110);
   const orbit=focus?(j===0?1:0):spin;
   wash(192*V,-126,651,514,'#ffaf6c',.56*(1-orbit));
   wash(-244*V,-112,635,541,'#779cdb',.43*(1-orbit));
   cirrus(-268,11*t,false);
   for(let k=0;k<4;k++)ridge(k,119+k*29,233-k*16,color('#364333','#0a2627',k*.28),'#9d825c',63*k+268*back+11*k*level,.88);
   headland(-263-58*back,166,693,.74,-1,.88);
   headland(476-154*back,166,634,.87,1,.77);
   across(grad(0,horizon,0,horizon+769,'#435b61','#1d3d48','#14303b','#071a26'),horizon);
   const xL=V*(254+201*level);
   wash(xL,horizon+286,617,439,'#91cee9',.48);

   cirrus(horizon+413,-12*t,false);
   skylineAtWater(horizon,level);
   mistBank(41,147,2324,-.092,.18-.09*level);
   vapour(134,horizon+151,1835,218,.24,.067);
   for(let i=0;i<62;i++){
    const [a,b,d,k]=dust[i+247],x=1770*(a-.5)+23*S(t+i),y=1770*((b+.063*t)%1-.5);
    if(d>.75)shine(x,y,2.6+d*4.1);
    else dot(x,y,.6+1.42*k,'#e7cb9396')
   }
  });
  if(!focus&&s<=15.39)return;
  const clock=focus?(spin?17.41:16.12):min(s,17.41);
  const radius=portrait?175:156;
  const centreY=portrait?-208:-171;
  const u=ease(clock,16.06,17.41);
  const heatTurn=ease(clock,16.03,17.13),coldTurn=ease(clock,16.39,17.34);
  const run=sin(u*PI);
  const hotFall=ease(clock,16.61,17.29),coldFall=ease(clock,16.78,17.41);
  const a=PI*heatTurn,b=PI*coldTurn;
  // The heavier moon drags behind, pulling the sun out of its high arc.
  const settle=1-ease(clock,16.98,17.28);
  const sx=V*(239*C(a)-82*S(1.18*a)+47*run)*(1-hotFall);
  const sy=lerp(-154,centreY,u)-(portrait?284:136)*S(a)*(1-hotFall)+43*S(PI*hotFall)*settle;
  const mx=V*(-214*C(b)-44*S(2*b)+126*run)*(1-coldFall);
  const my=lerp(-98,centreY,u)+(portrait?192:113)*S(b)*(1-coldFall)-34*S(PI*coldFall)*settle;
  const sr=lerp(107,radius,ease(clock,16.57,17.19))-17*S(a);
  const mr=lerp(129,radius,ease(clock,16.66,17.26))+16*S(b);
  const dx=sx-mx,dy=sy-my,D=Math.hypot(dx,dy);
  const joint=ease(clock,16.88,17.41);
  const contact=ease(sr+mr-D,-71,36),seal=ease(clock,17.13,17.41);
  const angleOfSun=Math.atan2(dy,dx);
  const X=.5*(sx+mx),Y=.5*(sy+my);
  const full=ease(clock,15.79,16.18);
  const flash=sin(PI*ease(clock,16.75,17.41));
  at(0,0,focus?0:-roll(s)*u,1,()=>{
   if(full>0){
    wash(sx-164*joint,sy,473,353,'#fda34b',(.44+.38*joint)*full);
    wash(mx+154*joint,my,494,319,'#8acfff',(.51+.31*joint)*full);
    wash(X,Y,248,193,'#ffedb2',.63*flash)
   }
   if(full<1){
    at(0,0,0,1,()=>{
     condense(sx,sy,sr,true,s,1);
     condense(mx,my,mr,false,s,1)
    },1-full**3)
   }
   if(full<=0)return;
   // Dust sweeps through the saddle before either surface has touched it.
   const pulse=sin(PI*ease(clock,16.09,17.38));
   for(let side=0;side<2;side++){
    const hot=side===0,x=hot?sx:mx,y=hot?sy:my,r=hot?sr:mr;
    const ax=hot?dx:-dx,ay=hot?dy:-dy;
    const dye=hot?'#ff9e44':'#a6d7fe',white=hot?'#ffe590':'#cbf5ff';
    const delay=hot?1:-1;
    for(let i=0;i<358;i++){
     const [v,g,h,p,z]=dust[i+side*401];
     const age=(v+clock*(.48+.31*g))%1,q=age*(1.03-.21*h);
     const curve=sin(q*PI);
     const angle=p*T+clock*delay*.65+q*1.71;
     const spread=(1.17+.56*z+q*.46)*r;
     const drag=q*q*(.42+.59*run);
     const xx=x+spread*C(angle)*(1-.58*drag)-ax*drag+56*S(7*q+g*2)*pulse;
     const yy=y+spread*S(angle)*(1-.58*drag)-ay*drag+72*C(4*q+z)*pulse;
     const gain=full*curve*(.54+.46*run);
     if(i<35){
      wash(xx,yy,59+61*z,48+76*p,dye,gain*.24);
      if(i%3===0)vapour(xx,yy,170+134*z,58+71*g,gain*.33,angle+1.14)
     }
     const flicker=.64+.36*S(13*clock+g*74);
     dot(xx,yy,.43+2.11*h**4,rgba(white,gain*flicker));
     if(h>.94)wash(xx,yy,10,10,white,gain*flicker);
     if(h>.983)twine(xx,yy,2.8+5*flicker,gain)
    }
   }
   const theta=angleOfSun>0?angleOfSun-T:angleOfSun;
   const direction=D<.5?-PI:lerp(theta,-PI,seal);
   at(X,Y,direction,1,()=>{
    // Contact bends a bright liquid meniscus. It settles into the exact
    // fracture diameter as both centres become one.
    const boil=contact*(1-seal);
    const boundary=y=>{
     const f=sin(.023*y+clock*8)+.31*sin(y*.068-clock*11)+.12*S(y*.17+clock*19);
     return min(.36*D,(mr*mr-sr*sr)/max(1,2*D))+(19*f+11*C(y*.016)+4*S(y*.115+f*6))*boil*(1-ease(abs(y),67,136))
    };
    const gate=curve(218,p=>{const y=(p-.5)*576;return [boundary(y),y]});
    for(const hot of [true,false]){
     const sign=hot?1:-1;
     const x=(hot?sx:mx)-X,y=(hot?sy:my)-Y;
     const cx=x*C(direction)+y*S(direction),cy=y*C(direction)-x*S(direction);
     const cut=new Path2D(gate);
     cut.lineTo(0,824);cut.lineTo(1080*sign,824);cut.lineTo(1080*sign,-824);cut.lineTo(0,-824);cut.closePath();
     c.save();
     if(D<1.98*(sr+mr)){
      c.translate(-.21*sign,0);c.clip(cut);c.translate(.21*sign,0)
     }
     at(cx,cy,-direction,1,()=>{
      paintTide(hot,hot?sr:mr,clock,direction+(hot?PI:0),pulse,flash,seal,full)
     });
     c.restore()
    }
    if(contact>0){
     const h=lerp(51,radius,ease(sr+mr-D,-5,235));
     const blend=curve(151,q=>{const y=(2*q-1)*h;return [boundary(y),y]});
     const dx=boundary(0);
     wash(dx,0,37+86*flash,1.70*h,'#ffe393',.58*boil);
     wash(dx,0,38+41*flash,h*1.58,'#fff7c3',.34*contact);
     pen(blend,rgba('#fff6d7',.9*contact),1.24+2.78*boil);
     for(let i=0;i<277;i++){
      const [a,b,f,d,v]=dust[1282+i],stage=(a+clock*(.76+v*.3))%1;
      const y0=(2*b-1)*h;
      const x=boundary(y0)+(d-.5)*stage*(31+135*flash);
      const y=y0+stage*(63+86*flash)*S(9*d+f);
      const tone=d>.43?'#ffedb9':'#d2f3ff';
      const gain=boil*S(PI*stage)*(.31+.39*v);
      if(i<42)wash(x,y,18+36*v,28+33*d,tone,gain*.41);
      dot(x,y,.31+f*f*2.27,rgba(tone,gain));
      if(f>.93)wash(x,y,9,9,tone,gain)
     }
     const glimmer=S(clock*7.3)*h*.73;
     wash(boundary(glimmer),glimmer,16+46*flash,17+71*flash,'#fff5d7',boil);
     wash(boundary(-glimmer),-glimmer,12+36*flash,17+51*flash,'#fff9ed',boil)
    }
   })
  })
 }

 // Carve the regolith and the turbulent photosphere once. At each frame
 // the tidal field refracts their colours along the shared orbital axis.
 const tidePlates=[];
 function tidePlate(hot){
  const k=hot?1:0;
  if(tidePlates[k])return tidePlates[k];
  const {tex,n}=reflectionField().sources[k];
  const layer=new Uint8ClampedArray(tex.length);
  const lattice=new Float32Array(65536);
  for(let i=0;i<lattice.length;i++)lattice[i]=noise(4578+i)-.5;
  const v=(a,b)=>lattice[(a&255)+((b&255)<<8)];
  function field(x,y){
   const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),w=ease(y-j);
   return lerp(lerp(v(i,j),v(i+1,j),u),lerp(v(i,j+1),v(i+1,j+1),u),w)
  }
  const pits=new Float32Array(n*n);
  if(!hot)for(let i=0;i<650;i++){
   const [a,b,d,p,h]=dust[i+276],theta=a*T;
   const [x,y,r]=[[.52,.29,.155],[.43,.46,.077],[.36,-.41,.126],[.51,-.31,.056],[.67,-.23,.092],[.84,.04,.065],[.26,.74,.088],[-.36,-.13,.15],[-.47,-.26,.073]][i]||[C(theta)*sqrt(d),S(theta)*sqrt(d),.005+.049*p**5];
   const o=n*(1+x)*.5,l=n*(1+y)*.5,R=n*r*.5;
   const angle=Math.atan2(y,x),c0=C(angle),s0=S(angle);
   const stretch=.36+.64*sqrt(max(0,1-x*x-y*y));
   for(let yy=max(0,Math.floor(l-1.7*R));yy<=min(n-1,l+1.7*R);yy++){
    for(let xx=max(0,Math.floor(o-1.7*R));xx<=min(n-1,o+1.7*R);xx++){
     const u=(xx-o)/R,w=(yy-l)/R;
     const ax=(u*c0+w*s0)/stretch,ay=w*c0-u*s0;
     const bump=field(.19*xx,.19*yy)*.121+field(.57*xx,.57*yy)*.068;
     const q=sqrt(ax*ax+ay*ay)+bump;
     if(q>1.48)continue;
     const side=.46*u+.96*w;
     const slope=exp(-((q-.76)**2)*45)*88-exp(-((q-.98)**2)*126)*63;
     const light=side*slope-34*(1-ease(q,.46,.9))+exp(-q*q*81)*54+12*exp(-((q-.915)**2)*28);
     pits[yy*n+xx]+=light*(.46+.59*h)
    }
   }
  }
  for(let i=0;i<n*n;i++){
   const x=2*(i%n)/n-1,y=2*Math.floor(i/n)/n-1,l=x*x+y*y;
   if(l>=1)continue;
   const z=sqrt(1-l);
   const u=x/(.57+.42*z),w=y/(.57+.42*z);
   const f=field(u*3+9,w*4-5),g=field(u*3+w+7,w*5+21);
   const a=u+.25*g+.17*f,b=w-.29*f-.19*g;
   const band=field(a*11+5,b*9+2);
   const ink=field(a*27+5*band,b*21-3*band);
   const grain=field(a*76+5*ink,b*83+3*band);
   const fine=field(u*172,w*175);
   const t=i*4;
   if(hot){
    const seam=f+.29*band+.15*ink+.064*grain+.032*fine;
    const convection=sin(24*seam+4*x-2*y);
    const corona=exp(-abs(convection)*7);
    const glow=sat(.46+.46*seam+.13*convection+.31*corona+.18*grain+.10*fine+.15*z-.09*u-.07*w);
    layer[t]=211+122*glow;
    layer[t+1]=61+186*glow;
    layer[t+2]=15+206*glow**2
   }else{
    const sea=ease(f+.15*band+.13*ink+.052*grain,-.04,.17);
    const depth=lerp(-46,18,sea)+10*band+29*grain+21*fine+pits[i];
    layer[t]=tex[t]*.95+depth*1.05;
    layer[t+1]=tex[t+1]*.975+depth*.89;
    layer[t+2]=tex[t+2]*.973+depth*.67
   }
  }
  const plate=document.createElement('canvas');
  const size=426;plate.width=plate.height=size;
  const g=plate.getContext('2d'),im=g.createImageData(size,size);
  return tidePlates[k]={plate,g,im,layer,n,size,field}
 }
 function paintTide(hot,r,clock,direction,pulse,flash,seal,full){
  const {plate,g,im,layer,n,size,field}=tidePlate(hot);
  const out=im.data,flow=clock-16;
  const ca=C(direction),sa=S(direction),dim=1-seal;
  const phase=hot?1.21*flow:-.54*flow;
  const turn=(hot?.37:-.24)*flow;
  const ct=C(turn),st=S(turn);
  for(let iy=0;iy<size;iy++){
   const y=(iy+.5)*3.12/size-1.56;
   for(let ix=0;ix<size;ix++){
    const x=(ix+.5)*3.12/size-1.56,o=4*(iy*size+ix);
    const norm=sqrt(x*x+y*y);
    if(norm>1.52){out[o+3]=0;continue}
    const horizontal=x*ca+y*sa,vertical=y*ca-x*sa;
    const toward=ease(horizontal/max(.1,norm),.38,.99);
    const drift=field(3*x+.85*phase,3*y+.49*phase);
    const eddy=field(7*x+3*drift-phase,8*y+phase+drift);
    const curl=field(18*x+5*eddy+5*drift,19*y+3*drift+phase);
    const foam=field(43*x+6*curl,46*y+7*eddy-phase*2);
    const fray=drift+.56*eddy+.26*curl+.17*foam;
    const bend=sin(6*vertical-5*phase+2*drift);
    const draw=toward*(.147*pulse+.132*flash)*(.66+.35*bend+.34*fray);
    const rim=1+draw+fray*dim*(hot?.13:.033);
    const d=norm/rim;
    const opacity=ease(1-d,-.009,.012);
    const haze=hot?.33:.165;
    if(d>1+haze+.084*toward*pulse){out[o+3]=0;continue}
    let u=(x*ct+y*st)/rim,w=(y*ct-x*st)/rim;
    if(hot){
     u+=.094*eddy+.092*drift+.014*curl;
     w+=.08*drift-.061*eddy+.014*foam
    }
    const cap=min(1,.987/sqrt(u*u+w*w+.00001));
    const a=4*((((w*cap+1)*.5*n)|0)*n+(((u*cap+1)*.5*n)|0));
    const flare=ease(d,.85,1.03);
    const temp=hot?1:.73;
    const light=flare*(.82+.41*fray)+.23*toward*flash;
    const fire=hot?1.025+.07*foam:1.0;
    const ember=hot?0:toward*.27*dim*ease(d,.39,.9);
    out[o]=layer[a]*fire+light*(hot?104:95)+166*ember;
    out[o+1]=layer[a+1]+light*(hot?81:74)+73*ember;
    out[o+2]=layer[a+2]+light*(hot?108:77)-87*ember;
    const fade=1-ease(d,1,1+haze+.084*toward*pulse);
    const filaments=ease(fray+.37*foam,-.35,.44);
    const halo=fade*fade*temp*(.045+(.13+.82*dim)*filaments);
    out[o+3]=255*max(opacity,halo)
   }
  }
  g.putImageData(im,0,0);
  at(0,0,0,r,()=>{
   c.drawImage(plate,-1.56,-1.56,3.12,3.12);
   if(seal>0)ellipse(0,0,.999,.999,rgba(hot?'#ffe699':'#d6f5ff',seal*.91),.006);
   if(hot&&dim>0){
    // Prominences rise from dense, bright knots on the rim and loop back.
    for(let i=0;i<12;i++){
     const [a,b,d,h,u]=dust[707+i];
     const alpha=(a+flow*.78+1)%1,active=S(PI*alpha);
     const arc=b*T+phase*.11;
     const width=.056+.145*d;
     const bloom=active*(.13+.19*h)+.076*flash;
     const intensity=active*dim;
     for(let k=-3;k<=3;k++){
      const p=curve(29,z=>{
       const angle=arc+width*(2*z-1)-.24*S(PI*z)*alpha;
       const r=.918+bloom*S(PI*z)**.74*(1+.091*k)+.012*S(8*z+phase*7+k);
       return [r*C(angle),r*S(angle)]
      });
      pen(p,rgba(k===0?'#fff9ca':'#ffbc53',intensity*(k===0?.73:.22)),k===0?.009:.022)
     }
     wash(C(arc)*1.006,S(arc)*1.006,.215,.187,'#ffda65',intensity*.49)
    }
   }
   for(let i=0;i<360;i++){
    const [a,b,h,p,w]=dust[i+(hot?233:1066)];
    const q=(a+flow*.7+1)%1,age=S(PI*q);
    const az=w*T+.14*phase+.17*S(b*T+phase+3*q);
    const draw=ease(C(az-direction),.29,.98);
    const r=1+.067*C(12*az+phase)*dim+(hot?.29:.22)*q*b+.31*draw*pulse*q;
    const x=r*C(az),y=r*S(az);
    const tint=hot?'#ffdf89':'#e0faff';
    const light=age*(.37+.59*h)*(.64+.36*dim);
    dot(x,y,.0018+.008*p**4,rgba(tint,light));
    if(p>.94)wash(x,y,.086,.081,tint,light*.81)
   }
  },full)
 }


 // Sixteen painted studies of the flower. Veins follow the folded surface
 // and fork near its lip, with an uneven edge where the tissue curls back.
 const petalLibrary=new Map();
 function petalPlate(id){
  if(petalLibrary.has(id))return petalLibrary.get(id);
  const plate=document.createElement('canvas'),d=1.78;
  const w=358,h=437;
  plate.width=rr(w*d);plate.height=rr(h*d);
  const prev=c;
  c=plate.getContext('2d');c.setTransform(d,0,0,d,179*d,403*d);
  c.lineJoin=c.lineCap='round';
  const seed=id*41,phase=4.761*id,dark=id>=8;
  const lean=cos(phase)*42,bow=30*sin(phase*3.61),width=100+21*S(id*3.78);
  const lipHeight=27+24*noise(seed+3),roll=sin(phase*1.14);
  const body=u=>width*sin(pow(u,.84)*2.07)*(.88+.17*u);
  function blade(u,v){
   const scallop=7*S(4.6*v+phase)+3.6*S(11*v+phase)+1.5*C(18.3*v+id)+S(30*v+id)*.7;
   const notch=22*exp(-((v-.24*roll)**2)*51);
   const side=v*body(u)*(1-.08*roll*v);
   return [
    lean*u+bow*S(4.3*u)*u+side+7.5*u*S(u*6+3.1*v+phase)*v,
    u*(-337+64*pow(abs(v),3.22)+22*v*roll+lipHeight*(.5+v*.47)*roll
      +u*u*(notch+scallop)+23*S(u*3+v*2.13+phase))
   ]
  }
  const p=new Path2D();
  p.moveTo(0,0);
  for(let i=1;i<=65;i++)p.lineTo(...blade(i/65,-1));
  for(let i=-112;i<=112;i++)p.lineTo(...blade(1,i/112));
  for(let i=65;i>=0;i--)p.lineTo(...blade(i/65,1));
  p.closePath();
  c.save();c.shadowColor='#282121bd';c.shadowBlur=14*d;c.shadowOffsetX=-2*d;c.shadowOffsetY=6*d;
  pen(p,null,0,grad(0,-6,lean,-346,...(dark?
    ['#38272a','#734736','#997461','#d6bea0','#efe3c9','#fff6e3']:
    ['#693827','#926044','#bd916f','#e8cfb5','#ffedd6','#fffefb'])));
  c.restore();
  clip(p,()=>{
   wash(78+lean,-206,98,281,'#462d32',.83);
   wash(-94+lean,-183,68,163,'#674d46',.66);
   wash(lean*.65-28,-214,94,213,'#fffdf2',.7);
   wash(0,-40,98,164,'#46170b',.78);
   // Broad half-transparent brush washes turn the creases. Capillaries
   // grow in small families instead of parallel hatching.
   for(let n=0;n<7;n++){
    const f=-.96+n*.315+noise(seed+n)*.19,root=.06+.25*noise(n*13+seed);
    const swing=sin(phase+n)*.23;
    const arc=u=>f+swing*S(2.9*u+phase)+.036*S(6*u+n);
    const deep=curve(34,u=>blade(u,arc(u)),root,1);
    const light=curve(34,u=>blade(u,arc(u)-.111),root,1);
    for(const thickness of [37,27,14,7]){
     pen(deep,rgba(n%2?'#765448':'#78473b',.035+.054*noise(n+id*5)),thickness);
     pen(light,'#fffff516',thickness*.91)
    }
    const vein=curve(32,u=>blade(u,arc(u)),root,.99);
    pen(vein,grad(0,-42,0,-331,'#80332115','#6e38264c','#9a62332b','#904c170a'),1.12);
    for(let i=0;i<10;i++){
     const [k,r,a,b]=dust[341+id*37+11*n+i];
     const start=root+.58*k,end=min(1,start+.17+r*.44);
     const bend=(i%2?1:-1)*(.03+.18*a);
     const twig=(v,off=0)=>blade(v,arc(v)+off+bend*ease(v,start,end)+.009*sin(v*18+id+i));
     const twigline=curve(14,u=>twig(u),start,end);
     pen(twigline,rgba('#8e4b32',.09+.17*r),.46+.52*b);
     pen(curve(12,u=>twig(u,.008),start,end),'#fffee952',.72);
     if(i%3===0){
      const pos=lerp(start,end,.55);
      pen(curve(9,u=>twig(u,.05*ease(u,pos,end)),pos,end),'#d892695e',.61)
     }
    }
   }
   // Thin turned-back hems with their own shadow and reflected warm light.
   for(let i=0;i<2;i++){
    const lo=i?-.07+.12*roll:-.98;
    const hi=i?.99:.17+.15*roll;
    const length=.038+.12*noise(13*id+i);
    const hem=(q,depth)=>blade(1-depth*length*pow(S(q*PI),1.4)*(.89+.31*S(q*5+phase)),lerp(lo,hi,q));
    const fold=curve(67,q=>hem(q,1));
    for(let n=65;n>=0;n--)fold.lineTo(...hem(n/65,0));fold.closePath();
    c.save();c.shadowColor='#47252465';c.shadowBlur=9*d;c.shadowOffsetY=5*d;
    const [ux,uy]=hem(.53,0),[X,Y]=hem(.52,1);
    pen(fold,null,0,grad(ux,uy,X,Y,'#fffcf7e9','#fcead9d8','#eedbccba','#b079537e','#ffe8cdd2'));
    c.restore();
    pen(curve(52,q=>hem(q,1)),'#fffef8db',1.09);
   }
   for(let i=0;i<86;i++){
    const [u,v,q]=dust[106+id*51+i],pt=blade(.15+.78*u,v*2-1);
    dot(...pt,.33+1.03*q,i%2?'#793c2245':'#fffce580')
   }
   for(let n=0;n<4;n++){
    const [a,b]=dust[id*12+n];
    const x=-.34+.68*a;
    const sash=curve(32,u=>blade(u,x+.059*S(4*u+phase)),.091,.45+b*.17);
    pen(sash,'#a6472b45',2.3)
   }
  });
  pen(p,grad(0,-25,lean,-350,'#44180f91','#7d3e2772','#75574184','#efc49bc1'),1.42);
  pen(curve(115,v=>blade(.998,v),-1,1),'#fffdf5f3',1.53);
  c=prev;petalLibrary.set(id,plate);return plate
 }
 function dewPearl(x,y,r,a){
  at(x,y,0,r,()=>{
   wash(.32,.54,1.55,1.05,'#352e21',.68);
   dot(0,0,1,radial(-.24,-.41,1.44,'#f4ffff9f','#b2d1da5d','#4e676d95','#213c429d','#d5e8dfeb'));
   ellipse(0,0,.92,.94,'#fffff5cc',.09,.36,2.08);
   dot(-.33,-.49,.215,'#ffffff');dot(-.03,-.6,.082,'#ffffe8');
   dot(.17,.7,.121,'#ffecd1')
  },a)
 }

 function plumePetal(angle,k,tilt,depth,shade=0){
  if(k<.001)return;
  const variant=abs(rr(depth*17))%8;
  at(0,0,angle,k,()=>{
   c.scale(tilt,1);
   c.globalAlpha*=.976;
   c.drawImage(petalPlate(variant+(shade?8:0)),-179,-403,358,437);
   if(variant===3||variant===6&&shade){
    const X=13-5*variant,Y=-187-13*variant;
    const r=variant===3?7.84:4.3;
    dewPearl(X,Y,r,1);dewPearl(X+1.36*r,Y-1.62*r,.36*r,.95);dewPearl(X+1.23*r,Y-2.76*r,.13*r,.98)
   }
  })
 }
 // The stamens have fine curved filaments, paired pollen sacs and a dusting
 // of golden grains. Separate layers sway in front of and behind the styles.
 const antherLayers=[];
 function flowerHeart(front){
  const key=front?1:0;
  if(antherLayers[key])return antherLayers[key];
  const plate=document.createElement('canvas'),d=3.1;
  plate.width=plate.height=rr(332*d);
  const prev=c;c=plate.getContext('2d');
  c.setTransform(d,0,0,d,166*d,166*d);c.lineJoin=c.lineCap='round';
  if(!front){
   dot(0,-3,131,radial(0,0,135,'#321c1a','#723915da','#b678386b','#c87c4100'));
   wash(8,-13,62,69,'#732911',.64)
  }
  const tips=[];
  for(let i=0;i<97;i++){
   const [u,v,q,m,e]=dust[i+23];
   let a=(i%11)*T/11+q*.51+.17*S(i*.67);
   const lift=.62+.38*S(a-.28);
   const s=48+56*u+9*S(a*3.2)+8*cos(a*4.3+v)+16*lift;
   const x=s*C(a)*.98-6,y=s*S(a)*.84-18-11*v;
   if((y>7)!==front)continue;
   const X=16*C(a),Y=13*S(a)+6;
   const dx=21*S(a*2.3+v)+11*S(i*7);
   const arch=[X*.42+x*.58+dx,Y*.52+y*.48-13-28*m];
   const filament=new Path2D();
   filament.moveTo(X,Y);filament.quadraticCurveTo(...arch,x,y);
   pen(filament,'#633c206c',2.97);
   pen(filament,grad(X,Y,x,y,'#9b3815','#eca94d','#fff6c3','#ffeca3'),1.45+.82*e);
   pen(filament,'#fff7c095',.48);
   tips.push({x,y,theta:a+PI*.45+1.2*S(i*4.21),size:.63+.69*q,i})
  }
  for(const {x,y,theta,size,i} of tips){
   at(x,y,theta,size,()=>{
    wash(1,1.7,13,8,'#4e2318',.61);
    const sac='M-7.7 0Q-6.65 -4.92 -1.9 -4.12Q3.42 -3.7 7.31 -1.2Q8.1 .12 5.27 1.34Q-3.2 1.61 -7.7 0Z';
    for(const s of [1,-1])side(s,()=>{
     c.rotate(s*PI*.5);
     pen(sac,'#542713',.8,grad(0,-4.6,0,1,s===1?'#ffe192':'#ce7419','#eb921c','#c75709','#743311'));
     pen('M-6 -1.72Q-2 -4.27 5.6 -1.68','#ffeb96',.91)
    });
    for(let n=0;n<18;n++){
     const [u,v,b]=dust[13*i+n];
     dot((u-.5)*6.2,(v-.5)*10.5,.3+.65*b,n%3?'#ffe684b1':'#602d13b5')
    }
    dot(-2.94,-4.12,.78,'#fffda9');
    dot(-3.62,-2.94,.43,'#ffefc6')
   })
  }
  if(!front){
   at(-6,-8,-.19,.89,()=>{
    dot(0,1,29,radial(-3,-9,29,'#693d0c','#644523','#341412'));
    for(let n=0;n<6;n++)at(0,0,n*T/6+.27*S(n*3.9),.59+.31*noise(n+47),()=>{
     pen('M-3 6C-12 1 -21 -13 -5 -35Q4 -41 9 -27Q18 -4 -3 6Z','#64351c',1.14,
      grad(-13,-10,13,-13,'#54350a','#98822c','#d3bb67','#9c7c18','#533314'));
     pen('M-2 -1Q-6 -21 -2 -34','#fff1afc8',1.4);
     pen('M-7 -29C-15 -28 -15 -42 -4 -39Q0 -45 8 -40Q14 -35 5 -31Q-1 -34 -7 -29Z','#702e15',.83,grad(0,-41,0,-29,'#ffce8c','#d85425','#832712'));
     dot(-4,-37,1.01,'#fff7d7');
    });
    for(let n=0;n<24;n++){
     const a=2.39996*n,d=2.3*sqrt(n);
     dot(d*C(a),d*S(a),2.45,'#724220');
     dot(d*C(a)-.45,d*S(a)-1,1.44,n%2?'#edbd54':'#f8da97')
    }
   })
  }
  c=prev;antherLayers[key]=plate;return plate
 }
 function peony(X,Y,K,ang,stage,turn){
  at(X,Y,ang,K,()=>{
   c.scale(1,.88);
   const offset=K>.5?0:rr(abs(ang)*10+1);
   for(let row=0;row<5;row++){
    const count=[9,7,7,6,5][row],radius=[.995,.86,.72,.57,.421][row];
    const lift=row*.023;
    // A small offset between the whorls reveals the folded back petals.
    for(let n=0;n<count;n++){
     const seed=123+offset+row*11+n;
     const [v,r,d,m,e]=dust[seed];
     const theta=n*T/count+row*1.34+.31*(v-.5)+.285*row*S(row*6.2)+.71;
     const open=.17+.83*ease(stage-.054*row+.096*(m-.5),0,.782);
     const curl=.092*S(2.75*theta+stage*1.6)+.11*C(theta*7.3+v);
     const tilt=(.69+.46*open)*(.74+.72*e)*(row===0?1:.96);
     const root=(row+1)*6*open;
     const a=theta+turn+.23*(open-1)*(v-.5);
     const k=radius*open*(.827+.31*r+.114*C(theta-1.26));
     const release=focus||K<.5?0:ease(seconds,1.11+.19*d,2.295);
     at(root*sin(a)+release**2*(203*S(a)+258*e),-root*cos(a)+lift*187-release**2*(193*C(a)+116*m),release*.45*(v-.48),1+release*.25*e,()=>{
      plumePetal(a+curl,k,tilt,seed+row*.37,row===0||d>.715)
     })
    }
   }
   at(-9*stage,-3,turn*.41,.27+.73*stage,()=>{
    c.drawImage(flowerHeart(false),-166,-166,332,332);
    at(0,4,.051*S(t*1.83),.893+.023*C(t*1.31),()=>{
     c.drawImage(flowerHeart(true),-166,-166,332,332)
    })
   });
   if(K>.5)for(let i=0;i<97;i++){
    const [u,v,b,q]=dust[144+i],r=stage*(78+89*v*v),a=T*u+.063*S(t+b);
    const x=r*C(a)-10,y=r*S(a)-41*stage*q;
    dot(x+.5,y+.42,.65+1.15*b,'#712506b5');dot(x-.07,y-.16,.57+b,'#ffc658')
   }
  })
 }

 // Each leaf is folded around a curving midrib. Small lateral veins
 // subdivide and fan into alternating, finely serrated lobes.
 const leafStudies=[];
 function silkFrond(x,y,angle,k,id){
  const v=abs(id)%6;
  if(!leafStudies[v]){
   const plate=document.createElement('canvas'),d=2.34;
   plate.width=rr(196*d);plate.height=rr(265*d);
   const prev=c;c=plate.getContext('2d');
   c.setTransform(d,0,0,d,98*d,245*d);
   c.lineJoin=c.lineCap='round';
   const h=173+32*noise(v+18),w=42+17*C(9*v);
   const mid=u=>13*S(3.7*u+v)*u+16*sin(2*v)*sin(PI*u);
   const locate=(u,side,width=1)=>{
    const base=sin(PI*pow(sat(u),.74));
    const notch=1-.37*exp(-((u-.55-.07*side)**2)/.0014)-.23*exp(-((u-.34+.05*side)**2)/.001);
    const edge=w*base*notch*(1+.15*S(u*19+side*v))*(.951+.049*S(160*u));
    return [mid(u)+width*side*lerp(w*base*(1+.07*S(u*12)),edge,ease(width,.76,1)),-h*u-12*width*base*(1+side*.41)]
   };
   for(let side of [-1,1]){
    const edge=curve(147,u=>locate(u,side));
    for(let i=40;i>=0;i--)edge.lineTo(mid(i/40),-h*i/40);edge.closePath();
    pen(edge,'#bac780ad',.81,grad(0,0,13,-h,...(side<0?
     ['#061b1c','#112c2d','#203e36','#536439','#7b8941']:
     ['#16261a','#28442d','#647446','#9da665','#afb976'])));
    clip(edge,()=>{
     wash(-6,-h*.83,68,98,'#f6cf7d',.29);
     wash(4,-h*.248,33,63,'#051318',.63);
     for(let i=0;i<11;i++){
      const root=.055+i*.076+.037*noise(i+v),span=.25-.08*root;
      const rib=(t,f=0)=>locate(root+span*pow(t,1.53)+f,side,t);
      const line=curve(20,t=>rib(t));
      pen(line,'#14241661',2.8);pen(line,'#dec9748a',.72);
      for(let j=0;j<9;j++){
       const bias=j%2?.037:-.027,pt=.11+.073*j;
       const twig=curve(8,q=>rib(lerp(pt,pt+.34,q),bias*ease(q)));
       pen(twig,'#c8d99f66',.44)
      }
     }
     for(let i=0;i<116;i++){
      const [u,p,b]=dust[i+74*v];
      dot(...locate(u,side,p),.17+b*.57,i%5?'#bbc67b59':'#0e20187e')
     }
    })
   }
   const rib=curve(33,u=>[mid(u),-h*u]);
   pen(rib,'#17211a',2.8);pen(rib,'#e7cd8d',1.2);
   c=prev;leafStudies[v]=plate
  }
  at(x,y,angle+.032*S(t*1.12+v),k,()=>{
   c.drawImage(leafStudies[v],-98,-245,196,265);
   if(id%3===0){dewPearl(7,-103,4.26,.92);dewPearl(11,-94,1.83,.81)}
  })
 }

 // Flower and river share a camera axis. Approach the petal that curls
 // into the wind, and continue along its fold into the belly of the sail.
 let flowerField;
 function garden(){
  if(focus){bloomField();return}
  const s=seconds,water=ease(s,1.21,2.445),toward=ease(s,.97,1.86);
  if(water<=0){bloomField();return}
  if(water>=1)return;
  const scene=c,view=c.getTransform(),w=canvas.width,h=canvas.height;
  if(!flowerField)flowerField=document.createElement('canvas');
  if(flowerField.width!==w||flowerField.height!==h){
   flowerField.width=w;flowerField.height=h
  }
  c=flowerField.getContext('2d');c.resetTransform();c.clearRect(0,0,w,h);
  c.save();c.setTransform(view);mat();
  bloomField();
  // Remove the flowers first where the lit, swelling silk parts, keeping
  // crisp overlapping edges visible at the sides of the frame.
  const a=ease(s,1.29,2.37);
  const radius=49+max(L,H)*1.98*a;
  c.save();c.globalCompositeOperation='destination-out';
  c.translate(-87*V+26*S(s*4.13),-41-28*S(s*5));c.rotate(.41*(1-a)-.14);
  c.scale(.8+.41*a,1.33-.27*a);
  c.globalAlpha=ease(s,1.29,1.75);
  rect(-3050,-2480,6100,4960,radial(0,0,radius,'#ffffff','#ffffff','#ffffffc7','#ffffff41','#ffffff00'));
  c.restore();
  c.restore();
  c=scene;mat();
  strokeFilm(flowerField,1-ease(s,1.56,2.385));
  // Two loose petals turn at different depths. One catches the same warm
  // gleam that lights the mast as the hull comes into view below.
  const wind=ease(s,1.13,2.36),out=ease(s,1.81,2.43);
  const X=102*V-69*wind+L*1.71*out,Y=11+H*(.84*wind-.93*out);
  const k=.28+.94*wind+4.1*wind**2;
  at(X,Y,.41-.51*wind+.58*out,k,()=>{
   const folded=.94+.32*S(5.37*wind);
   c.scale(folded,1);
   c.drawImage(petalPlate(1),-179,-403,358,437);
  },ease(s,1.25,1.51)*(1-ease(s,1.68,2.37))*.91);
  const p=ease(s,1.23,2.25),free=ease(s,1.59,2.18);
  at(56*V-L*1.75*free-126*p,53+H*.94*p,.09-.36*p-.68*free,.29+1.96*p+1.48*p*p,()=>{
   c.drawImage(petalPlate(12),-179,-403,358,437);
  },ease(s,1.26,1.55)*(1-ease(s,1.79,2.22))*.9);
  const breath=S(water*PI);
  vapour(-181+413*water,42,1634,536,.32*breath,-.51+.19*toward);
  wash(-81*V,-40,452,647,'#fff2ce',.25*breath);
 }
 function bloomField(){
  const into=focus?1:dash(4.41,6.08,2.64),burst=focus?0:ease(seconds,1.04,2.41),pitch=sin(t*1.7)*.09;
  const offset=.072*(t-6)+.19*burst;
  if(focus)sky('#031111','#183127','#283427',390);
  const leave=focus?0:ease(seconds,1.04,2.28);
  c.save();c.globalAlpha*=1-leave;
  bower(true,94*(into+burst));
  sunpath(163,-171,864,.31,1);
  for(let i=0;i<29;i++){
   const [a,b,v,d]=dust[i+21];
   wash((a-.5)*1970+97*into,(b-.5)*1390,37+121*v,39+129*v,'#c5c98a',.18+.33*d)
  }
  vapour(-186+113*into,-54,1991,1180,.35,-.67);
  canopy(-830,-460,.41,1.53,.42,true);
  canopy(815,11,1.77,1.48,1.13,true);
  mistBank(-310,61,2180,-.7,.56);
  c.restore();
  const z=1/(1-.236*into-.221*burst);
  const x=lerp(381,119,into)*V-134*offset,y=71-64*into+18*sin(t);
  at(x-305*burst,y+164*burst,-.315+offset*.58,z,()=>{
   const st=u=>[-1240+1670*u,626-861*u-96*sin(u*7)];
   runner(st,35,27,1,1.45);
   for(let i=0;i<4;i++){
    const [X,Y]=st(.32+.15*i);
    const tip=[[-416,-168],[312,-157],[-287,155],[0,0]][i];
    runner(u=>[lerp(X,tip[0],u)+48*S(u*PI),lerp(Y,tip[1],u)-47*S(u*T)],14-i*2,115+i,1,1.36);
    if(i<3)peony(...tip,[.36,.28,.32][i],i*.57,slide(4+i*.31,5.86+i*.23),.6+i)
   }
   const [ax,ay]=st(.594);
   silkFrond(ax,ay,-1.45,1.62,3);
   silkFrond(ax,ay,-2.449,1.46,5);
   silkFrond(ax,ay,-.97,1.82,2);
   silkFrond(0,0,1.48,2.09,3);
   silkFrond(0,0,2.47,2.25,2);
   if(focus)diffuse(0,.22,.045);
   peony(0,0,1+.084*(t-6),pitch,slide(4.11,6.46),-.47+.08*t+.23*burst)
  });
  c.save();c.globalAlpha*=1-burst;
  for(let n=0;n<21;n++){
   const [u,v,b,d]=dust[n+65],a=(u+t*.088)%1,k=(.012+.16*b**5)/(1-.84*burst);
   at(1900*(a-.5),830*(v-.5)+94*S(a*6+b*16),.42,k,()=>plumePetal(t*(1+d)+n,1,.5+.37*sin(n+t*3),n,true),sin(PI*a))
  }
  vapour(-363+190*into,194,1765,646,.33*(1-burst),-.35);
  at(-750*V+313*burst,711-486*burst,-.2,1.51+3*burst,()=>plumePetal(-.14+.43*burst,1,.64,4,true));c.restore()
 }

 // A winding pair of stems. Their lower turns exchange depth, then
 // the two sides separate around the opening in the courtyard wall.
 function knot(){
  const s=focus?3.29:vineTime();
  const climb=ease(s,1.59,3.88),open=ease(s,3.09,4.71),pass=ease(s,3.76,5.52);
  const turn=-.31+.45*climb-.13*open;
  const zoom=(.78+.24*climb)/(1-.945*pass);
  const x=V*(-148+274*climb+41*S(2*s))*(1-open),y=-632+449*climb+183*open;
  if(focus)arboretum(1);
  const wind=sin(s*3.1)*8;
  at(x,y,turn,zoom,()=>{
   const stem=(side,u)=>{
    const h=1104-2220*u+982*(ease(.153-u,0,.153)-ease(u,.847,1));
    const bend=98*S(.0051*h)+21*C(.0124*h)+wind*sin(h/108+.6);
    const fork=climb*.08+.92*open;
    const gap=393*ease(1-abs(h+17)/410);
    const twist=sin((h-122)*.0205+.22*S(h*.014)+wind*.011)*49*(1-ease(abs(h),310,535));
    const fan=(h>0?1:-1)*pow(max(0,abs(h)-419),1.07)*(.52+.13*side);
    const arc=lerp(twist,twist*(1-ease(gap,0,165))+gap,fork);
    return [bend+side*(arc+fan)+sin(h*.022+s+side)*3,h+side*7*sin(u*17)]
   };
   const branch=(side)=>{
    const fn=u=>stem(side,u);
    const phase=side>0?34:13;
    runner(fn,side>0?40:33,phase,side>0?1:0,1.37,4);
    runner(u=>{const [x,y]=fn(u);return [x+33*S(74*u+side),y+32*C(u*67)]},9,phase+17,side<0,.54,3);
    for(let n=0;n<11;n++){
     const v=.16+n*.064+side*.009,[x,y]=fn(v);
     const r=side*(n%2===0?1:-1);
     const stalk=q=>[x+r*q*(91+48*sin(n*7))+37*S(q*5.3)*q,y-155*q+41*S(q*7)*q];
     runner(stalk,6.9,phase+17*n,1,.33);
     const [X,Y]=stalk(.69);
     curl(X,Y,r*(1.4+.51*S(s+n)),.67,phase+n);
     silkFrond(X,Y,r*(1.05+.17*S(t+n))-.22,.46+.17*C(n*4),n+22+side);
     const [gx,gy]=stalk(.51);
     at(gx,gy,r*.48,.61+.17*S(v*4),()=>{
      leaf(-3,1,-.75,.75,n+14,0,true);
      leaf(3,0,.87,.49,n+17,1,false);
      dewPearl(r*12,-19,6.3,.97);
      for(let z=0;z<6;z++){
       const f=.057*z,[xx,yy]=stalk(.58+f);
       const angle=r*(.6+.43*S(z));
       at(xx-gx,yy-gy,angle,.62+.23*C(z),()=>{
        pen('M1 1Q-13 -17 2 -31Q12 -21 1 1Z',null,0,grad(1,0,0,-32,'#222c21','#718049','#ede0af'));
        twine(1,-26,2,.87)
       })
      }
     });
     if((n===2&&side>0)||(n===6&&side<0)){
      const [bx,by]=stalk(.93);
      at(bx,by,.41*side,.52,()=>{
       for(let i=-2;i<=2;i++)plumePetal(.75*i,.58+.14*S(2*i),.71,phase+i,i%2===0);
       for(let i=0;i<19;i++){let xx=14*C(i*3.16),yy=-11-14*S(7*i);line(0,0,xx,yy,'#ffe3a1',1);dot(xx,yy,2.5,'#ac6928')}
       dewPearl(-16,-46,7.4,.93)
      })
     }
    }
   };
   branch(-1);branch(1);
   c.save();const front=new Path2D();
   for(let n=-2;n<=2;n++)front.rect(-161,-30+306*n-66,330,129);
   c.clip(front);
   branch(-1);
   c.restore();
   if(open<.95)wash(-128,110,269,348,'#ffdfa1',.21*(1-open))
  })
 }
 function arboretum(a){
  if(a<=0)return;
  c.save();c.globalAlpha*=a;
  sky('#041615','#13332a','#426049',433);
  bower(false,74*S(t*.81));
  sunpath(-87,-130,838,-.47,.94);
  vapour(-96,54,2320,1230,.44,-.59);
  canopy(-747,246,-.44,1.61,4,true);canopy(785,-432,1.76,1.91,6,true);
  mistBank(-211,47,2070,-.46,.47,'#d5e3d6');
  c.restore()
 }


 // A side-lit river junk. Its battens, woven sail and mast are drawn on one
 // local surface so the same moving silhouette can break into the water.
 const sailSurface=document.createElement('canvas');
 function riverJunk(){
  const silk=S(t*2.42),breeze=S(t*1.93+.6),gust=.65+.35*S(t*3.71);
  function cord(a,b,sag,w=.82){
   const q=new Path2D();q.moveTo(...a);q.quadraticCurveTo((a[0]+b[0])*.5-1,(a[1]+b[1])*.5+sag,...b);
   pen(q,'#281c16da',w+.44);pen(q,'#c49d609e',.49*w)
  }
  function lantern(x,y,k,phase){
   at(x,y,.099*S(t*2.3+phase),k,()=>{
    line(0,-16,0,2,'#31211d',1.3);
    wash(0,9,30,36,'#ffa42f',.56);
    ellipse(0,9,7.8,10.8,'#6a2517',.7,0,T,0,radial(-1,9,12,'#ffed98','#ffb04f','#c34020','#531817'));
    for(let n=-2;n<=2;n++)pen(curve(11,v=>[n*(1.8+1.43*S(v*PI)),20*v]),'#6b291a95',.64);
    for(let h of [-2,19]){rect(-4,h,8,2.4,'#34251d');line(-3,h,3,h,'#c59653',.76)}
    line(.5,21,-.6,26,'#852112',1.5);
    pen('M0 24L2 34L-2.5 35Z',null,0,'#af3421');
    glow(-1,8,13,.62)
   })
  }
  const brass=(x,y,r)=>{
   dot(x,y,r+.56,'#2a2016');
   dot(x,y,r,radial(x-.34*r,y-.37*r,r*1.4,'#fff6d4','#e5aa5c','#955329','#341e16'))
  };
  // Two spars are stepped at different stations. Running rigging hangs free.
  const mast=(small,v)=>small?[143-12*v,-232+191*v]:[13-12*v,-307+277*v];
  for(const small of [true,false]){
   const top=mast(small,0),foot=mast(small,1);
   const span=small?3.6:5.2;
   cord(top,small?[210,-77]:[-193,-48],small?8:23,1.18);
   cord(mast(small,.047),small?[198,-63]:[-148,-44],16,.68);
   const spar=new Path2D();spar.moveTo(top[0]-span*.55,top[1]);spar.lineTo(top[0]+span*.55,top[1]);
   spar.lineTo(foot[0]+span,foot[1]);spar.lineTo(foot[0]-span,foot[1]);spar.closePath();
   pen(spar,'#351e15',1.2,grad(top[0]-span,top[1],top[0]+span,top[1]+.08*span,'#1c130e','#b17b4b','#ffdd96','#844522','#361c17'));
   for(const v of [.02,.09,.38,.62,.89,.93]){
    const [x,y]=mast(small,v);
    for(let j=0;j<3;j++)line(x-span*.81,y+j*1.42,x+span*.79,y+j*1.42-.8,j%2?'#462b18':'#d5a15d',1.28)
   }
   brass(...top,small?2.7:3.5)
  }
  // A pennant with two independently fluttering tails and a silk selvedge.
  at(10,-298,0,1,()=>{
   const flag=(u,v)=>[-136*u+v*7,21*v*(1-.88*u)+u*18+(4+7*u)*S(u*10.1-4.9*t)+v*3*u*C(7*u-6*t)];
   const p=curve(32,u=>flag(u,0));
   for(let m=32;m>=0;m--)p.lineTo(...flag(m/32,1));
   pen(p,'#efe3aa',.65,grad(6,0,-135,0,'#4e1711','#aa3415','#db6927','#711915','#d64514','#f5b05c'));
   pen(curve(32,u=>flag(u,.16)),'#fdc267a1',.94);
   pen(curve(32,u=>{const [x,y]=flag(u,1);return [x*.86,y+(S(11*u+t*6)+1)*7*u]}),'#aa3518',2.42)
  });
  // Each panel bows between fixed bamboo battens. All stitches, folds and
  // rope anchors use the same sail coordinates and move with the cloth.
  function battened(small){
   const n=small?7:9;
   const point=(u,v)=>{
    const wind=sin(PI*u);
    const belly=wind*S(PI*v)*(.74+.26*silk);
    const reach=small?33+85*v+21*S(v*PI):57+116*v+34*S(v*PI);
    const a=small?138-11*v:7-12*v;
    const rise=small?26-18*v:21-19*v;
    const top=small?-211:-285;
    const flutter=wind*(4.1+2.2*S(t*3.3+v*3.4));
    return [a-reach*u+10*belly+u*u*(1.5+v)*breeze,top+(small?142:215)*v+rise*u+flutter+3*belly]
   };
   const curveAt=(v,a=0,b=1)=>curve(12,u=>point(u,v),a,b);
   for(let i=0;i<n;i++){
    const v=i/n,V=(i+1)/n,dy=V-v;
    const panel=curveAt(v);
    for(let q=12;q>=0;q--)panel.lineTo(...point(q/12,V));
    const [x0,y0]=point(0,v),[x1,y1]=point(1,v);
    const shade=grad(x0,0,x1,0,...(small?
     ['#63331e','#b46732','#dc8b45','#faa75d','#dc8c54','#993e20','#72351b','#3c221b']:
     ['#80431d','#dfa353','#ffe7ab','#ffdfa2','#ffce78','#f7b856','#d69044','#954f29','#522713']));
    pen(panel,'#542818',.7,shade);
    clip(panel,()=>{
     const [mx,my]=point(.5,v);
     const pitch=(y1-y0)/(x0-x1),span=small?21:23.9;
     rect(x1-23,y0-14,x0-x1+33,82,grad(mx,my,mx+span*pitch,my+span,'#371c19ad','#49231c24','#ffe7b523','#fff8bb69','#ffebb13c','#77332421','#47211a97'));
     // The darker fan-shaped creases throw highlights just downwind.
     for(let z=0;z<18;z++){
      const [a,b,h,e]=dust[109+i*19+z+(small?244:0)],tail=z%3!==0;
      const q=(tail?.55:.36)+a*(tail?.45:-.36);
      const p0=point(q,v),p1=point(q+(.51-q)*.23,v+dy*(.16+.76*h)),p2=point(q+.017+.019*b,v);
      const fold=new Path2D();fold.moveTo(...p0);fold.lineTo(...p1);fold.lineTo(...p2);fold.closePath();
      pen(fold,null,0,z%2?rgba('#6c2918',.06+.27*e):rgba('#ffedbf',.065+.34*e));
     }
     for(let z=1;z<21;z++){
      const u=z/21,stitch=curve(4,b=>point(u+.017*sin(b*PI),v+dy*b));
      pen(stitch,z%4===0?'#7a46226f':'#f6ddb43b',z%4===0?.88:.59)
     }
     for(let j=1;j<12;j++)pen(curveAt(v+dy*j/12),j%2?'#69312223':'#fcf4d81e',.45);
     if((i===5&&!small)||(i===1&&small)){
      const a=small?.34:.69,w=.137;
      const patch=new Path2D();
      for(const [u,h] of [[a,.31],[a+w,.21],[a+w*.92,.84],[a+.01,.91]])patch.lineTo(...point(u,v+h*dy));
      patch.closePath();pen(patch,'#88462895',.58,'#e7973e59');
      for(let m=0;m<7;m++)line(...point(a+w*m/7,v+.26*dy),...point(a+w*m/7+.005,v+.36*dy),'#6936168f',.57)
     }
     for(let m=0;m<57;m++){
      const [a,b,e]=dust[m+47*i];const [x,y]=point(a,v+b*dy);
      line(x,y,x-.65-e*2,y+.42, m%2?'#5c27184b':'#fff8de70',.53)
     }
    });
   }
   for(let i=0;i<=n;i++){
    const v=i/n;
    pen(curveAt(v),'#251916',i===0||i===n?3.3:2.04);
    pen(curveAt(v-.0034),'#deb36e',i===0||i===n?1.43:.83);
    const p=point(1,v);
    for(const u of [.045,.995,.58]){
     const [a,b]=point(u,v);
     line(a-1.1,b-1.62,a+1.1,b+2,'#562816',1.19);line(a,b-1.63,a+2.1,b+1.64,'#fbd49c',.84)
    }
    brass(...p,1.44);
    if(i%2===0||i===n){
     const anchor=small?[75,-43]:[-183,-49];
     cord(p,anchor,9*(1-v),.62)
    }
   }
   pen(curve(46,v=>point(1,v)),'#3d2016',2.12);
   pen(curve(42,v=>point(.98,v)),'#e9b659',1.19);
   for(let n=0;n<3;n++){
    const p=curve(29,v=>point(.19+n*.315,v));
    pen(p,'#4522157d',n===0?1.37:.8)
   }
   cord(point(1,0),mast(small,0),.3,1.39);
   cord(point(1,.16),mast(small,.01),12,.63)
  }
  battened(true);battened(false);
  cord(mast(true,.05),[27,-41],14,1.15);
  cord(mast(false,.04),[96,-43],17,1.31);
  cord(mast(false,.02),[184,-63],22,1.03);
  // Rope ladder tied to the port shroud.
  const shroud=v=>[lerp(11,54,v)+1.5*S(v*PI),lerp(-289,-46,v)];
  pen(curve(24,shroud),'#271b15',1.52);
  pen(curve(24,shroud),'#ce9b5e',.58);
  for(let n=0;n<15;n++){
   const v=.241+n*.048,[x,y]=shroud(v);
   const p=mast(false,(y+306)/277);
   cord(p,[x,y],1+n*.086,.58);dot(x,y,1.11,'#5e3d24')
  }
  for(const v of [.14,.61,.92]){
   const [x,y]=shroud(v);ellipse(x,y,1.82,4,'#8f5322',.9,0,T,-.25,'#542c19');
   dot(x,y-1,.92,'#dbb476')
  }
  // Cambered deck, hatchway, stowed cargo, tiller and a pair of fenders.
  // A tiller, its iron bands and a polished blade catching the water.
  c.save();c.beginPath();c.rect(-229,-115,126,116);c.clip();
  at(-193,-42,-.41+.045*sin(t*1.9),1,()=>{
   pen('M-24 57L-7 15L1 11L-9 62Z','#1d1511',1,grad(-19,0,0,0,'#35241c','#954825','#502316'));
   for(let n=0;n<5;n++)line(-12+n*.74,23,-22+n*2,56,'#d08745a8',.7);
   line(-7,45,3,-31,'#1a1311',4.72);line(-7,45,3,-31,'#ac7042',1.83)
  });
  c.restore();
  for(let i=0;i<4;i++)line(-205+2*i,.2+i*1.27,-175+i*6,.2+i*1.31,'#f3e1b093',.67);
  const deck='M-213 -72Q-84 -40 68 -54Q154 -57 211 -95L164 -29L-176 -24Z';
  pen(deck,'#191517',1.6,grad(0,-84,4,-26,'#351c17','#92512e','#44241e','#b67a44','#381a13'));
  clip(deck,()=>{
   for(let n=-18;n<20;n++){
    const x=12.5*n;
    line(x,-97,x+21,-28,'#311913b2',1.1);
    line(x+.87,-97,x+22,-28,'#f7c97c80',.84);
   }
   for(let j=0;j<4;j++)pen('M-186 '+(-64+5*j)+'Q-76 '+(-32+5*j)+' 192 '+(-66+4*j),'#4a2817',1.13)
  });
  for(let n=0;n<2;n++){
   const x=58+n*22,y=-48-4*n-4*S(n*2.4);
   at(x,y,-.04+.16*S(n*3),1,()=>{
    const basket='M-9 -14Q0 -18 10 -14L7 0H-8Z';
    pen(basket,'#2f1a10',1.1,grad(-9,0,9,0,'#281919','#cb804c','#986339','#352619'));
    for(let i=0;i<4;i++)line(-8,-i*3.33-2,8,-i*3.33-2,'#492713',.67);
    ellipse(0,-14,10,2.25,'#e1b579',.86,0,T,0,'#412613');
    for(let i=-1;i<2;i++)line(i*6,-12,i*5,-1,'#ebbb80',.65);
   })
  }
  for(let n=0;n<6;n++){
   ellipse(30,-46-1.27*n,14.4-.92*n,3.36,'#3a281d',2.1,-.2,T-.22,.07,'#2b1d17');
   ellipse(30,-46-1.27*n,14.4-.92*n,3.36,'#b7925f',1.12,-.2,T-.22,.07)
  }
  pen('M41 -51C47 -47 38 -44 31 -42Q17 -41 8 -35','#ad894e',1.32);
  at(-160,-44,.048,1,()=>{
   // Side windows sit behind a slatted bamboo eyebrow. A narrow end wall
   // shows the depth of the cabin and the rolled edge of its woven mat.
   const frame=grad(0,-35,7,3,'#160f13','#6b3820','#331c15','#130d11');
   rect(0,-39,116,43,frame);
   pen('M116 -39L136 -43L136 -10L116 3Z','#dc904e',1.2,grad(115,-20,136,-20,'#7a4324','#331a10','#180f12'));
   for(let i=0;i<6;i++){
    const x=5+18.1*i;
    rect(x-1.7,-34,17.1,28,'#a46737');
    rect(x-.9,-33.1,15.9,26.3,'#221613');
    if(i===0||i===3||i===4){
     rect(x,-31,14,22,grad(x,-30,x+3,-9,'#8f3c1a','#ffad52','#ffd291','#dc5b20','#8a361b'));
     line(x,-24,x+14,-24,'#532610',1.64);
     line(x+7,-31,x+7,-8,'#5b2717',1);
     for(let q=0;q<3;q++)line(x+3.5+3.5*q,-31,x+3.5+3.5*q,-23,'#532814',.6);
     if(i===3)wash(x+7,-19,20,27,'#ffb155',.53)
    }else{
     for(let q=0;q<4;q++)line(x+2+q*3,-31,x+2+q*3,-9,'#6f4425',.77);
     for(let m=0;m<3;m++)line(x,-28+7*m,x+14,-27+7*m,'#814825',.64);
     pen('M'+(x+4)+' -23l3 -4l3 4l-3 5Z','#c49b63',.67,'#221912');dot(x+7,-22.7,1.05,'#cf9e66')
    }
    brass(x+7,-3,1.2)
   }
   for(let z=0;z<4;z++){
    const y=-34+4*z;
    line(118,y+6,134,y,'#b37839',.87)
   }
   const roof='M-12 -34Q-7 -74 30 -75Q61 -75 105 -71Q129 -68 138 -39Q75 -32 -12 -34Z';
   pen(roof,'#361b12',1.9,grad(40,-72,41,-35,'#bb8752','#724828','#47301e','#281918','#122126'));
   clip(roof,()=>{
    for(let j=0;j<31;j++){
     const y=-74+j*1.43;
     pen('M-8 '+y+'Q32 '+(y-3)+' 138 '+(y+5),j%3?'#220d0d7e':'#f3c57e87',.62)
    }
    for(let j=-1;j<8;j++){
     const a=23+j*17.25;
     const d='M'+a+' -77 Q'+(a-19)+' -62 '+(a-24)+' -31';
     pen(d,'#110e11',2.53);pen(d,'#bb8341',1.29)
    }
    wash(28,-65,86,16,'#ebac60',.29)
   });
   pen('M-14 -36Q41 -31 140 -39','#160e11',4);
   pen('M-14 -37Q41 -32 140 -40','#e8ba6a',1.22);
   pen('M101 -70Q120 -60 126 -39','#b28c58',1.1);
   for(let i=0;i<15;i++){
    const x=3+i*8.14;
    line(x,-35,x-.6,-32+1.53*S(i*13),'#ac7643',.67)
   }
  });
  const pole=grad(0,-143,0,-46,'#ce934a','#372219','#86633a');
  line(-212,-63,-184,-40,'#351f13',4.1);
  line(-185,-43,-183,-118,pole,3.91);
  line(-198,-115,-160,-119,'#442415',3.27);
  line(-198,-116,-160,-120,'#efbf6d',1.01);
  lantern(-195,-100,.9,.2);
  lantern(-164,-103,.7,1.22);
  // Sheer, plank edges, joinery and a dark wet keel.
  const hull='M-216 -65C-115 -31 86 -17 217 -91Q197 -44 174 -24C127 14 26 9 -118 3Q-190 -3 -216 -65Z';
  pen(hull,'#081a1d',2,grad(0,-65,3,9,'#743621','#a06032','#52291c','#281b18','#1d1715','#121a1e','#060f17'));
  const trace=v=>{
   const q=new Path2D();q.moveTo(-216,-65+v*.81);
   q.bezierCurveTo(-115,-31+v,86,-17+v,217,-91+v*1.41);
   return q
  };
  clip(hull,()=>{
   for(let n=0;n<10;n++){
    const h=n*5.5+1;
    pen(trace(h),'#090c10',1.63);pen(trace(h+.83),'#cc955579',.84)
   }
   for(let n=0;n<425;n++){
    const [u,v,d,g]=dust[166+n],x=-221+442*u,y=-68+74*v;
    const l=4+21*d;
    line(x,y,x+l,y-l*x*.00187,rgba(n%3?'#d1a764':'#371812',.11+.42*g),.55)
   }
   for(let z=0;z<2;z++){
    const a=z?26:9;
    pen(trace(a),'#0a1114',4.41);
    pen(trace(a-1),'#ab6631',2.84);
    pen(trace(a-1.67),'#efbc72',.75)
   }
   for(let n=0;n<29;n++){
    const x=-197+n*13.64,u=(x+197)/394;
    const y=-64+41*S(u*PI*.905)+9*C(u*PI);
    brass(x,y,.94);
   }
   pen('M126 -37Q178 -63 214 -85Q193 -47 161 -26L127 -25Z',null,0,'#7d281ab2');
   wash(-140,-24,100,23,'#d47139',.23)
   for(let i=0;i<4;i++)pen('M-191 -43Q-178 -33 -159 -34C-129 -36 -135 -18 -148 -22Q-156 -25 -147 -30Q-143 -30 -143 -26',i?'#d2a06068':'#81301c',i?1.08:4);
   for(let m=0;m<7;m++){
    const x=-165+m*49;
    pen('M'+x+' -25l-3 9','#090f1b99',.79)
   }
  });
  pen(trace(0),'#321d16',6.3);pen(trace(-1),'#d89d57',2.34);pen(trace(-2),'#fce1ac',.78);
  pen('M-214 -65Q-211 -54 -201 -44L-198 -39','#d49e62',2.4);
  pen('M191 -60L218 -94L204 -63L188 -48','#d69950',1.52,'#613322');
  // Bronze eye and scrolling cloud motif on the prow.
  at(169,-51,-.39,1,()=>{
   pen('M-28 3Q-14 3 -9 -4Q-3 -11 6 -8L23 -5Q12 -4 7 2Q-1 10 -10 4Z','#d9a55b',.85,'#381619');
   ellipse(0,0,7.1,6.1,'#cca25d',1.12,0,T,0,'#dda565');
   dot(0,0,4.5,'#1d1312');dot(1.1,-1.4,1.35,'#f2e4aa');
   pen('M-13 3Q-24 0 -38 10Q-45 14 -48 10Q-53 5 -44 3Q-41 3 -43 6','#ecb865',1.14)
  });
  for(let i=0;i<6;i++){
   const x=21+23*i,y=-39-26*(i/6)**1.8;
   line(x,y-12,x,y+1,'#362019',3.14);brass(x,y-12,2.15);
   if(i<5)line(x,y-11,x+23,-50-26*((i+1)/6)**1.8,'#352418',1.65)
  }
  for(const [x,y] of [[-114,-38],[-45,-35],[92,-48]]){
   line(x,y-3,x+2,y+12,'#bd8a4c',1.52);
   ellipse(x+2,y+17,5.7,8,'#231914',1.23,0,T,-.17,'#89532b');
   for(let n=0;n<4;n++)line(x-3,y+12+n*2.9,x+7,y+11+n*3.1,'#d19a59',1.09)
  }
  // Fine halyards are looped on belaying pins, rather than cut at the rail.
  for(const [x,y] of [[6,-37],[132,-49],[-179,-54]]){
   for(let i=0;i<4;i++)ellipse(x+i*.93,y+3,3+i*.26,7.2+1.12*i,i%2?'#ddb57e':'#543317',.93,0,T,-.22+.042*i);
   brass(x,y-3,1.63)
  }
  for(let i=0;i<12;i++){
   const x=-142+13.6*i;
   const y=5.8-.00084*(x-10)**2;
   line(x,y,x+7.1,y-.48,'#bcd1c773',.67)
  }
  glow(-87,-59,20,.28)
 }
 function skiff(x,y,k){
  const w=480,h=378,d=2;
  if(!sailSurface.width||sailSurface.width!==w*d){
   sailSurface.width=w*d;sailSurface.height=h*d
  }
  const prev=c;
  c=sailSurface.getContext('2d');c.setTransform(d,0,0,d,240*d,342*d);
  c.clearRect(-240,-342,w,h);c.lineJoin=c.lineCap='round';
  riverJunk();c=prev;
  at(x,y,.017*sin(t*2),k,()=>{
   wash(4,1,292,39,'#08191c',.86);
   // The reflection uses the boat itself in strips of increasing wavelength.
   c.save();
   for(let q=0;q<92;q++){
    const u=q/92,dy=268*u**1.52,dh=268*((q+1)/92)**1.52-dy;
    const sample=338-1.13*dy;
    const dx=(4+14*u)*S(u*94+t*3.4)+u*8*S(u*322-t*2);
    c.globalAlpha=(.44-.32*u)*(.62+.34*S(q*4+t*1.6));
    c.drawImage(sailSurface,0,(sample-dh)*d,w*d,dh*d,-240+dx,dy,w,dh+.18)
   }
   c.restore();
   for(let n=0;n<118;n++){
    const [v,d,u,b]=dust[449+n],x=-438+589*v,y=(21+124*b*b)*(.6+.4*C(v*PI))+(u-.5)*19;
    line(x+4*S(3*t+v*6),y,x+10+43*d,y-1,rgba(n%3?'#d8e7d4':'#f0c47c',.05+.3*u),.3+1.45*b)
   }
   c.drawImage(sailSurface,-240,-342,w,h);
   for(let n=0;n<142;n++){
    const [u,b,z,k]=dust[703+n],v=(u+t*.23)%1,x=167-v*650;
    const y=1+34*v+6*S(v*15+t*2)+(b-.5)*(6+26*v);
    const a=sin(PI*v)**.56;
    line(x,y,x+3+28*z,y-1.4,rgba(n%2?'#fcf9df':'#b6d9d3',(.17+.61*k)*a),.53+1.42*z);
    if(n%3===0)dot(x,y-3*b,z*1.14,rgba('#ffd594',.6*a))
   }
  })
 }

 // The ripples reflect the sky at the current camera angle. Fine capillary
 // waves distort the broad swell and catch the light below the moon.
 let lakeLight,lakeColour;
 function riverLight(horizon,sun,travel){
  if(!lakeLight){
   lakeLight=document.createElement('canvas');
   lakeLight.width=1260;lakeLight.height=382;
   lakeColour=document.createElement('canvas');
   lakeColour.width=1260;lakeColour.height=382
  }
  const W=1260,Hh=382,w=2160,h=584;
  const g=lakeLight.getContext('2d',{willReadFrequently:true}),f=lakeColour.getContext('2d',{willReadFrequently:true});
  const q=c.getTransform().inverse();
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,Hh);
  g.translate(W/2,horizon*Hh/h);g.scale(W/w,-Hh/h);
  g.transform(q.a,q.b,q.c,q.d,q.e,q.f);
  g.drawImage(canvas,0,0);
  const src=g.getImageData(0,0,W,Hh).data,buf=f.createImageData(W,Hh),out=buf.data;
  const swells=new Float32Array(W*3);
  for(let i=0;i<W;i++){
   swells[i]=S(i*.019+t*.61+travel)*1.29;
   swells[i+W]=S(i*.057+t*.84)+.58*S(i*.113+t*1.25);
   swells[i+2*W]=C(i*.096+t*.27)*.59
  }
  const glint=(sun/w+.5)*W;
  for(let j=0;j<Hh;j++){
   const z=j/Hh,v=1/(.19+z),p=v*35+1.13*t;
   const scale=1+z*13,shift=Math.floor(10*S(j*.218+t)),ax=S(p),bx=S(p*1.57),ch=C(1.93*p),r=S(2.65*p);
   for(let i=0;i<W;i++){
    const k=(i+j*W)*4;
    const a=swells[i],b=swells[W+i],d=swells[2*W+i];
    const wave=(ax+a*.47*bx+b*.63*ch+d*r);
    const row=min(Hh-1,max(1,rr(j*.85+wave*scale*3.2+shift*(.12+.93*z))));
    const col=min(W-1,max(0,i+rr(scale*wave)));
    const pos=4*(row*W+col);
    const l=(a*.5+ch+b*ax*.47+d*r)*12.1;
    const path=(i-glint-wave*27)/(21+z*182),halo=1/(1+path*path);
    const shimmer=halo*max(0,wave+.31)**2*29;
    out[k]=src[pos]*.75+6+l+shimmer;
    out[k+1]=src[pos+1]*.77+16+l+shimmer*.78;
    out[k+2]=src[pos+2]*.82+21+l+shimmer*.62;
    out[k+3]=src[pos+3]*(.85-.84*z)
   }
  }
  f.putImageData(buf,0,0);
  return ()=>c.drawImage(lakeColour,-w/2,horizon,w,h)
 }
 function river(){
  const drop=1-dash(11.68,12.93),whip=powIn(14.45,15.75,2.5),travel=(t-11.8)*.17+.58*whip;

  sky('#05191a','#2e5852','#eabf82',91);sunpath(180,-152,681,.51,.69);
  moon(264*V-103*travel,-124,138+17*drop,1,.08);
  cirrus(-252,-65*travel);
  c.save();
  for(let i=0;i<4;i++)ridge(6+i,66+i*32,239-30*i,color('#365d62','#0a2434',i*.32),'#a47d68',41*travel*(i+1));
  headland(-306-98*travel,132,643,.87,-1,.83);
  headland(294-71*travel,128,747,.52,1,.54);
  vapour(140,96,2360,292,.37);
  const reflected=(focus||seconds>1)?riverLight(134,264*V-103*travel,travel):null;
  waterline(134,245,'#5b7473','#061c2b',travel*.15);
  if(reflected)at(0,0,0,1,reflected,focus?.86:.86*ease(seconds,1,1.56));
  // Contour lines follow the wave surface. The hull moves between crests.
  if(focus||seconds>.8){
   mistBank(-35,32,2270,-.034,.18);
   diffuse(0,.68,.07)
  }
  const sx=focus?-134*V+94*(t-13.2):V*(-87+108*(t-12.37))-704*whip;
  for(let n=0;n<7;n++){
   let x=(n-2)*173+76*t,y=-230-63*C(n*.9+t*.46);
   bird(x-1072,y,.39+n*.095,t*4+n)
  }
  const launch=focus?0:1-ease(seconds,1.29,2.811);
  skiff(sx+34*V*launch,202+9*S(t*2)+187*launch,
   focus?1.46:1.15+.35*ease(seconds,1.43,3.35)+.31*whip+1.43*launch);
  for(let r=0;r<14;r++){
   let z=r/13,x0=133*travel*z+76*sin(2*z),f=r/14;
   pen(curve(125,v=>{
    const x=v*2640-1320;
    const y=180+790*z**1.72+(14+108*z)*sin(x*.007+14*z+travel*2)+33*z*sin(x*.018+5*z);
    return [x-x0,y]
   }),rgba('#9fbfad',.11-.06*f),.93)
  }
  if(!focus&&seconds>1.65&&seconds<3.53){
   // A petal carried away by the gust comes to rest on the river.
   const f=ease(seconds,1.65,2.74),land=ease(seconds,2.6,2.87),drift=ease(seconds,2.7,3.5);
   const px=V*(357-269*f+143*S(f*PI))-98*drift;
   const py=363-426*(1-f)**1.34+9*S(f*9)+6*S(7*t)*land;
   const fade=ease(seconds,1.65,2.11)*(1-ease(seconds,3.01,3.53));
   at(px,py,0,1,()=>{
    const width=21+129*ease(seconds,2.69,3.47);
    for(let i=0;i<2;i++){
     c.beginPath();c.ellipse(5,4,width*(1-.46*i),width*.095*(1-.38*i),0,0,T);
     c.strokeStyle=rgba('#fff3ca',(.68-.23*i)*land*(1-drift));c.lineWidth=1.2;c.stroke();
    }
    at(0,0,0,1,()=>{
     c.scale(1,.83-.65*land);c.rotate(.78+C(f*9)*.72);
     c.scale(.16-.07*f,.215-.107*f);c.drawImage(petalPlate(3),-179,-256,358,437)
    });
   },fade)
  }
  const shore=focus?0:ease(seconds,2.93,4.04);
  c.translate(144*shore,160*shore);c.scale(1+shore,1+shore);
  for(let s of [-1,1]){
   for(let i=0;i<21;i++){
    const [a,b,d,g]=dust[163+i+(s<0?22:0)];
    const x=s*((portrait?373:506)+584*a)-29*travel-116*whip;
    at(x,817+b*293,-s*(.058+.084*d)+.051*S(t*2+d),.68+b*.57,()=>{
     const k=(89+73*sin(t*.83+i))*s,h=586+425*d;
     const p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(-58,-256,-163,-h*.86,k,-h);p.bezierCurveTo(-123,-h*.73,58,-293,28,0);
     pen(p,null,0,grad(-62,-h,0,-70,'#afad71','#3e5a42','#132d24','#061614'));
     const folded=new Path2D();folded.moveTo(0,0);folded.bezierCurveTo(-58,-256,-163,-h*.86,k,-h);folded.bezierCurveTo(-148,-h*.81,-33,-242,11,0);pen(folded,null,0,grad(-62,-h,0,0,'#c6bc72','#77804b','#2c4c35','#051515'));
     clip(p,()=>{
      wash(-34,-h*.58,145,h*.4,'#e4c983',.16+.17*C(t+i));
      for(let n=0;n<8;n++){
       const [u,v,b]=dust[537+i*9+n];
       dot(-112+u*135,-h*(v*.51+.39),1.3+2*b,'#e6cd9677');
      }
     });
     const edge=(v,f)=>{
      const z=1-v,w=3*z*v*v;
      return [28*f*z*z*z+(-58+116*f)*3*z*z*v+(-163+40*f)*w+k*v*v*v,
        -(256+37*f)*3*z*z*v-h*(.86-.13*f)*w-h*v**3]
     };
     clip(p,()=>{
      for(let j=0;j<19;j++){
       const f=noise(i*87+j);
       pen(curve(19,v=>edge(v,f),.36*noise(43*j),.86+.14*f),j%4?'#28433956':'#f8e7a775',.34+.76*f)
      }
      for(let j=0;j<51;j++){
       const [v,b,a,q]=dust[i*54+j],xy=edge(.49+.47*v,b);
       if(a>.93)twine(...xy,2+3*q,.91);
       else dot(...xy,.33+q*1.16,a>.4?'#c6b57483':'#141d0e6f')
      }
     });
     pen(curve(43,v=>edge(v,0),.46,1),'#f4dc9fdb',1.19);
     if(i%5===2){
      const [X,Y]=edge(.816,.2);
      at(X,Y,.39*s+.06*S(t+i),.81,()=>{
       const head=v=>[91*v*v,-146*v+57*v*v];
       pen(curve(51,head),'#a58547',1.8);
       for(let m=0;m<47;m++){
        const u=.16+.82*m/47,[x,y]=head(u),d=(m%2?1:-1),z=16+34*noise(m);
        const bristle=curve(9,v=>[x+z*v*(.37+d*.7),y-v*z*(1-.7*u)+v*v*5]);
        pen(bristle,m%3?'#efd098':'#b36534',1.04);
        ellipse(x+z*(.37+d*.7),y-z*(1-.7*u)+5,1.06,5.6,null,0,0,T,d*.78,m%3?'#efda97':'#fdf2d9');
       }
      })
     }
     dewPearl(k,-h+9,4,.87);
     for(let l=1;l<2;l++)pen('M'+l*4+' 0 C'+(l*13-26)+' -237 '+(-163+l*8)+' '+(-h*.81)+' '+k+' '+(-h),'#e9d79d66',.65);
     if(i%9===3)at(k,-h+41,i,.29,()=>{
      for(let l=-2;l<3;l++)plumePetal(l*1.09,.72+.26*S(7*l),.45,i);
      for(let i=0;i<7;i++){const a=i*T/7;dot(12*C(a),12*S(a),3.1,'#ba6a2d')};glow(0,0,14,.57)
     })
    })
   }
  }
  c.restore()
 }











 function quad(points,stroke,fill,w=1){
  const p=new Path2D();p.moveTo(...points[0]);for(let i=1;i<points.length;i++)p.lineTo(...points[i]);p.closePath();pen(p,stroke,w,fill)
 }
 function skyline(){
  const burst=powIn(18.24,19.78,3.4);
  const roll=dash(15.62,17.93,2.25);
  const clear=focus?0:ease(seconds,13.19,14.48);
  // Carry the train's lateral movement into the street, then crane up between
  // the two towers. Depth changes first, the horizon follows a little later.
  const bank=focus?0:ease(seconds,11.49,12.43)*(1-ease(seconds,12.62,13.71));
  const lift=focus?0:ease(seconds,11.94,12.85)*(1-ease(seconds,13.04,13.8));
  const Z=1040*roll+96*(t-16)+2050*burst+99*bank;
  const pitch=.035+.65*roll-.8*slide(18.21,19.64)+.075*lift,yaw=.39*(1-roll)-.36*burst-.065*bank;
  const cp=C(pitch),sp=S(pitch),front=475,turn=88*S(1.6*t)+58*bank,tilt=114-120*roll+35*lift;


  // A building is a solid prism. Its exit displacement belongs to the
  // whole crystal, so even the oblique facets retain their true proportions.
  const cam=(x,y,z)=>{
   const X=x-turn,Y=y+tilt+290*burst,d=z-Z,depth=X*S(yaw)+d*C(yaw);
   return [front*(X*C(yaw)-d*S(yaw)),front*(Y*cp+depth*sp),depth*cp-Y*sp]
  };
  const near=47;
  const project=p=>[p[0]/max(near,p[2]),p[1]/max(near,p[2])-82];
  function cut(A,B){
   const u=(near-A[2])/(B[2]-A[2]);
   return [lerp(A[0],B[0],u),lerp(A[1],B[1],u),near]
  }
  function polygon(pts,dst=new Path2D()){
   let A=pts[pts.length-1],inside=A[2]>=near,first=true;
   const plot=p=>{
    const q=project(p);
    if(first)dst.moveTo(...q);else dst.lineTo(...q);
    first=false
   };
   for(const B of pts){
    const next=B[2]>=near;
    if(inside!==next)plot(cut(A,B));
    if(next)plot(B);
    inside=next;A=B
   }
   if(!first)dst.closePath();
   return dst
  }
  function facet(pts,paint,edge,w=.63){
   const p=polygon(pts);
   pen(p,edge,w,paint);return p
  }
  function lip(A,B,paint,size){
   if(A[2]<near&&B[2]<near)return;
   if(A[2]<near)A=cut(A,B);
   if(B[2]<near)B=cut(B,A);
   line(...project(A),...project(B),paint,size)
  }
  const lightY=345-376*slide(15.88,18.8);
  const gleamX= -92*(1-roll)+114*burst;
  c.save();c.globalAlpha*=1-ease(clear,0,.76);
  sky('#061c28','#466976','#e5ac6a',211);
  cirrus(-295+pitch*122,turn*.24,false);
  cirrus(-534+pitch*164,turn*.36,false);
  wash(gleamX,lightY-138,1030,894,'#e9bb82',.45);
  sunpath(gleamX,lightY,680,.23,.92);
  c.restore();

  const obsidian=['#080f1c','#1a303c','#3f6978','#273844','#081623','#040e1b'];
  const mirror=['#24323b','#64808a','#bfbea3','#466773','#244352','#0a1726'];
  const ice=['#1a3e51','#54949e','#c4dbce','#66a7b9','#245265','#142d42'];
  const warm=['#161f2a','#735339','#f0c48f','#8b654e','#453c38','#111c24'];
  const pearl=['#101922','#4d6b74','#b1cbc5','#f8dfad','#688a8a','#233240'];
  const palettes=[obsidian,mirror,ice,warm,pearl];
  
  const R=Math.hypot(L,H)+380;
  function wall(A,B,side,seed,style,dist,first){
   const [x,z,y]=A,[X,D,Y]=B;
   const dx=X-x,dz=D-z;
   const dotNormal=dx*(Z-z)-dz*(side*turn-x);
   if(dotNormal<.1)return;
   const face=(u,h)=>cam(side*(x+u*dx),h,z+u*dz);
   const base=1700;
   const P=(u,v)=>face(u,lerp(lerp(y,Y,u),base,v));
   const pts=[P(0,0),P(1,0),P(1,1),P(0,1)];
   if(pts.every(q=>q[2]<near)||pts.every(q=>q[0]>R*q[2])||pts.every(q=>q[0]<-R*q[2]))return;
   const rand=i=>noise(seed+i*47.657);
   const depth=max(105,z-Z+dz*.5);
   const grazing=sat(dotNormal/(Math.hypot(dx,dz)*Math.hypot(Z-z,side*turn-x)));
   const size=max(.28,min(3,605/depth));
   const dim=dist>.72;
   const radius=Math.hypot(dx,dz);
   const u=rand(1);
   const family=first?(u<.38?3:u<.77?4:1):(u<.25?0:u<.56?1:u<.68?2:3);
   const shade=palettes[family];
   const gain=sat((1-grazing)*.66+(.45+.45*S(t*.63+seed))*.31);
   const middle=min(0,max(y*.39,-depth*.47));
   const p0=project(face(0,middle)),p1=project(face(1,middle));
   const ray=project(face(.5,middle-110)),foot=project(face(.5,middle));
   const angle=Math.atan2(ray[1]-foot[1],ray[0]-foot[0]);
   const nx=-S(angle),ny=C(angle);
   const width=max(2,abs((p1[0]-p0[0])*nx+(p1[1]-p0[1])*ny));
   const cast=nx*(p1[0]-p0[0])+ny*(p1[1]-p0[1])<0?-1:1;
   const ax=[p0[0]+nx*width*cast,p0[1]+ny*width*cast];
   const axis=(...colors)=>grad(...p0,...ax,...colors);
   const ramp=grad(...p0,...ax,...shade);
   const pane=facet(pts,ramp,ramp,.78);
   c.save();c.clip(pane);
   rect(-R,-R,2*R,2*R,grad(0,-H-110,0,H+105,'#b7dee13f','#14465218','#0a1a2c49','#081622b5','#071221db'));
   // A sloping lap between the polished face and a second sheet of glass.
   const ridge=.24+.55*rand(3),swing=rand(4)>.5?1:-1;
   const joint=rand(7);
   const hinge=lerp(.06,.31,joint);
   const bend=rand(8)>.5;
   const fold=[P(0,0),P(1,0),P(bend?0:1,hinge)];
   facet(fold,axis('#ffdec091','#709db965','#1531467d','#07121ca9'));
   const skew=[P(bend?0:1,hinge),P(1,1),P(0,1)];
   facet(skew,axis('#09151bbb','#12334594','#9eb5ae33','#f1c47b58'));
   // Floating inverted images behind each bevel, moving with the parallax.
   const drift=.21*S(seed+turn*.006+Z*.00099);
   if(!dim&&width>8){
    const ghosts=new Path2D();
    for(let n=0;n<9;n++){
     const l=(n-2)*.17+drift,b=l+.08+rand(n+28)*.1;
     const top=swing>0?.23+.31*rand(n+17):.36+.15*rand(n+36);
     const slant=swing*(.16+.26*rand(19));
     polygon([P(l,top),P(b,top+.016),P(b+slant,.85),P(l+slant,.85)],ghosts)
    }
    pen(ghosts,null,0,grad(0,-366,0,403,'#26434f16','#00122578','#172a3d39','#9e8e6d28'));
   }
   const low=ridge+drift-.17,high=low+.16+.19*rand(16),slip=.47*swing;
   facet([P(low,0),P(high,0),P(high+slip,1),P(low+slip,1)],
     grad(-250,-319,319,406,'#fff3d300','#d6eadc7e','#a6d8ee58','#52a3cb23','#09112200'));
   facet([P(high,0),P(high+.023,0),P(high+slip+.017,1),P(high+slip,1)],
     gain>.57?'#ffdc9e94':'#8cdcf74a');
   if(dist<.8&&radius>44){
    const glint=.18+.43*S(seed+Z*.00081)+.11*rand(82);
    
    const prism=(d,w,tint)=>facet([P(d,0),P(d+w,0),P(d+w-.61,1),P(d-.61,1)],tint);
    prism(glint,.11,'#eaaf8729');prism(glint-.008,.012,'#f6dab46a');prism(glint+.106,.019,'#72cbef3a');
    // Light trapped inside the crystal, in sparse terraces and flakes.
    const flecks=new Path2D(),tints=new Path2D(),shadow=new Path2D();
    const steps=dist>.24?9:31;
    for(let n=0;n<steps;n++){
     const l=.03+rand(n+54)*.85,b=min(.993,l+.016+rand(n+127)*.156);
     const h=lerp(max(y,Y)+27,943,rand(n+177)),r=.96+rand(n+227)*3.5;
     const reflected=rand(n+317),u=(n%3===1?.09:-.055);
     polygon([face(l,h),face(b,h-2),face(b+u*r*.06,h+r),face(l,h+r*.51)],reflected>.88?flecks:reflected>.46?tints:shadow);
    }
    pen(shadow,null,0,'#00142243');pen(tints,null,0,'#c5e4e338');
    pen(flecks,null,0,grad(0,-350,0,504,'#fff7cb96','#ffe3b3df','#ffab6583'));
   }
   if(!dim&&width>4){
    const grain=new Path2D(),cool=new Path2D(),edge=new Path2D();
    for(let n=0;n<22;n++){
     const a=rand(n+407),b=a+.001+rand(n+462)*.006;
     const start=rand(n+521)*.56,stop=start+.12+rand(n+562)*.5;
     polygon([P(a,start),P(b,start),P(b,stop),P(a,stop)],n%3?grain:cool)
    }
    pen(grain,null,0,'#0f202949');pen(cool,null,0,'#eefcf444');
    const repeats=style===1?4:style===2?1:2;
    const offset=style===3?.51:.19;
    for(let n=0;n<repeats;n++){
     const a=offset+.055*n,top=.012+.059*rand(677+n);
     polygon([P(a,top),P(a+.028,top+.003),P(a+.028,1),P(a,1)],edge);
    }
    pen(edge,null,0,grad(-275,-410,48,526,'#edf6e2b6','#abb9c66c','#273c4a93','#d69f688e','#69452c90'));
   }
   // Thin internal laminations intersect the face like mica in a cut stone.
   if(width>20&&dist<.34){
    const bright=new Path2D(),deep=new Path2D(),foil=new Path2D(),vein=new Path2D();
    for(let band=0;band<3;band++){
     const sign=rand(730+band)>.5?1:-1;
     const centre=rand(740+band)*.27+.024,slant=sign*(.036+.105*rand(750+band));
     const pivot=.15+.61*rand(788+band);
     const start=P(-.05,centre-.05*slant);
     const end=P(1.05,centre+1.05*slant);
     const fold=P(pivot,centre+pivot*slant+.07);
     polygon([start,end,fold],band%2?deep:bright);
     const count=17;
     for(let n=0;n<count;n++){
      const k=band*131+n*5+801;
      const x=rand(k),y=centre+slant*x+rand(k+1)**3*.033;
      const w=rand(k+2)*.24+.05,h=.0003+rand(k+3)**3*.008;
      const triangle=[P(x,y),P(x+w,y+w*slant),P(x+w*.32,y+w*slant*.32+h)];
      polygon(triangle,n%8===0?foil:n%3?vein:deep)
     }
    }
    pen(deep,null,0,'#051b324b');pen(bright,null,0,'#abdae545');
    pen(vein,null,0,'#d5f5fa2b');pen(foil,null,0,'#ffecbb5c');
    const spine=.12+.72*rand(783);
    const reflection=grad(0,-437,0,451,'#a5bed127','#ffffff51','#aee0dc16','#d7edec5e','#ffd4a112');
    facet([P(spine-.04,.005),P(spine+.09,.005),P(spine-.16,.24),P(spine-.1,.71)],reflection);
    const narrow=.022+rand(791)*.06;
    facet([P(spine,.022),P(spine+narrow,.022),P(spine+narrow,.84),P(spine,.89)],'#1026326e');
    for(let n=0;n<6;n++){
     const x=spine+narrow*n*.17;
     lip(P(x,.022+.004*n),P(x,.87),n%2?'#d0eeee60':'#01132292',.76)
    }
   }
   // A continuous floor datum runs through the folds, even under an oblique crown.
   if(radius>32&&dist<.64){
    const vertical=style===1||style===2;
    const curtain=first&&radius>57&&style!==1;
    const fh=[34,30,27,35][style],cols=max(2,Math.round(radius/[19,15,21,27][style]));
    const lofts=new Path2D(),sills=new Path2D(),shadow=new Path2D(),golden=new Path2D(),pale=new Path2D(),rib=new Path2D(),edge=new Path2D();
    const band=(path,u,v,a,b)=>polygon([face(u,a),face(v,a),face(v,b),face(u,b)],path);
    const stride=style===3?4:style===0?6:style===1?7:5;
    const margin=style===1?.09:.04;
    const a0=Math.floor(min(y,Y)/fh)*fh;
    const base=1360;
    const pane=col=>margin+(1-margin*2)*col/cols;
    for(let k=0;k<=cols;k++){
     if(curtain&&k!==0&&k!==cols&&k%3)continue;
     const left=pane(k);
     const pier=(k===0||k===cols||style===1&&k%3===0);
     const thickness=(pier?3.3:1.1)/radius;
     band(rib,left-thickness*.54,left+thickness*.46,a0,base);
     if(pier)band(edge,left-thickness*.73,left-thickness*.49,a0,base)
    }
    for(let floor=a0;floor<base;floor+=fh){
     const n=Math.round((floor-a0)/fh),key=1941+n*134;
     const deck=n%stride===1,corridor=style===3||style===0&&n%2===1;
     const rail=deck?6:style===3?5.3:style===1?1.7:2.8;
     if(curtain&&!deck&&n%3!==0)continue;
     band(shadow,.003,.997,floor,floor+rail);
     if(deck||corridor)band(sills,.003,.997,floor-.87,floor+.32);
     if(deck){
      band(lofts,.017,.983,floor+rail,floor+fh*.88);
      band(sills,.032,.965,floor+fh*.86,floor+fh*.91)
     }
     const lit=rand(key)>.79;
     if(dist>.35||curtain&&!deck)continue;
     const point=face(.5,floor);
     if(point[2]<near&&floor>120)continue;
     for(let col=0;col<cols;col++){
      const f=rand(key+col+1);
      const left=pane(col)+.88/radius,right=pane(col+1)-.88/radius;
      const lintel=floor+rail+1.35;
      const sill=floor+fh*(style===1?.78:.9);
      if(f<.29||style===1)band(lofts,left,right,lintel,sill);
      if(f>(lit?.55:style===1?.84:.947)){
       const high=rand(key+col+16);
       band(high>.44?golden:pale,left,right,lintel,lerp(lintel,sill,deck?.21:.42+.56*high));
       if(high>.86)band(sills,left,right,lintel,lintel+1.4)
      }
     }
    }
    pen(lofts,null,0,'#03132162');
    pen(shadow,null,0,vertical?'#0613248c':'#061324b9');
    pen(sills,null,0,'#f3d49da9');
    pen(golden,null,0,grad(0,-461,0,524,'#fff1bdb8','#ffce8cd4','#ffeec0f3','#f4ac69c3'));
    pen(pale,null,0,'#ebf6e7a1');
    pen(rib,null,0,vertical?'#030f22c5':'#030f226f');
    pen(edge,null,0,'#f6e8c49b');
   }
   // Copper cladding at the return of a facet with fine ivory edges.
   const bw=radius<57?.15:.045;
   const rim=grad(0,-530,0,610,'#fff3ce','#8d643d','#ffdea2','#705339','#ffda95','#3b2c29');
   facet([P(0,0),P(bw,0),P(bw,1),P(0,1)],first?rim:axis('#263544c0','#b9dfe66a','#29374198'));
   if(!dim&&width>12){
    const joints=new Path2D();
    if(first){
     facet([P(.001,0),P(.52*bw,0),P(.52*bw,1),P(.001,1)],'#0c152965');
     facet([P(.58*bw,0),P(.67*bw,0),P(.67*bw,1),P(.58*bw,1)],'#ffefcbab');
     for(let n=0;n<16;n++){
      const v=n*.037+.023;
      polygon([P(0,v),P(bw,v),P(bw,v+.00084),P(0,v+.00084)],joints)
     }
     pen(joints,null,0,'#241918a9')
    }
    lip(P(bw,.001),P(bw,1),'#060e1bec',1.35*size);
    lip(P(bw+.009,.001),P(bw+.009,1),'#f9ebca96',.78*size);
    lip(P(bw+.018,.001),P(bw+.018,1),'#00132c99',.63*size);
   }
   if(dist>.03)rect(-R,-R,2*R,2*R,rgba('#a4b4b4',dist*.64));
   c.restore();
   const metallic=grad(0,-480,0,512,'#624939','#c99e70','#ffefc0','#af784d','#e8a760','#76393a');
   lip(pts[0],pts[3],first?metallic:'#daeee7b8',min(1.35,size*.67));
   lip(pts[0],pts[1],'#ffe9bbc1',min(2.8,1.53*size));
   if(!dim&&width>5){
    lip(P(0,.013),P(1,.013),'#142935cc',1.89*size);
    lip(P(0,.017),P(1,.017),'#fce2b793',.64*size);
    lip(P(0,0),P(bend?0:1,hinge),'#dcf6ef5e',.59*size)
   }
  }

  function crystal(index,side,start,depth,width,height,style,remote=false){
   const d=depth-Z,dist=ease(d,1300,6200),seed=431+index*53+(side>0?731:3);
   const outward=clear**3*max(510,abs(d))*3.53;
   const x=start*1.12+outward;
   height*=remote?.33:index>30?.56:(style===3?.56:style===2?.51:style===1?.55:.66);
   width*=.89;
   const a=noise(seed)*.22+.21,h=noise(seed+2)*.29+.32;
   const footprint=style===1?[[1,.14],[.15,0],[0,.15],[0,.62],[.09,.89],[.29,1],[.94,.97],[1,.7]]:
    style===2?[[.88,.03],[a,.02],[0,h],[.19,.93],[.77,1],[1,.7],[1,.24]]:
    style===3?[[.98,.09],[.38,0],[.15,.18],[0,.56],[.08,.83],[.47,1],[.94,.92],[1,.51]]:
    [[1,.2],[.22,.04],[0,.28],[0,.86],[.2,.98],[1,.98]];
   const length=width*(.82+.33*noise(seed+199));
   const tiltX=style===2?57:0;
   const tiltZ=style===2?-88:0;
   const rock=footprint.map(([u,v])=>[x+u*width,depth+v*length,height+tiltX*u+tiltZ*v]);
   const p=(x,z,y)=>cam(side*x,y,z);
   const opacity=1-ease(clear,.65-.57*dist,1-.38*dist);
   if(opacity<.005)return;
   c.save();c.globalAlpha*=opacity;
   for(let i=0;i<rock.length;i++)wall(rock[i],rock[(i+1)%rock.length],side,seed+12*i,style,dist,i===1||i===3);
   const cap=(r,dy,off=0)=>footprint.map(([u,v])=>[x+width*(.5+(u-.5)*r+off),depth+length*(.5+(v-.5)*r),height+dy+(tiltX*u+tiltZ*v)*r]);
   // Silhouettes rotate between split crowns, folded blades and stacked shoulders.
   const rise=(bottom,top)=>{
    for(let m=0;m<bottom.length;m++){
     const n=(m+1)%bottom.length;
     const [X,D]=bottom[m],[W,J]=bottom[n];
     if((W-X)*(Z-D)-(J-D)*(side*turn-X)<0)continue;
     const a=p(...bottom[m]),b=p(...bottom[n]),q=p(...top[n]),r=p(...top[m]);
     const tint=grad(...project(a),...project(b),...(m%3===0?warm:m%2?obsidian:ice));
     facet([a,b,q,r],tint,'#1f3747',.47);
     lip(a,r,'#fee3a1b0',.85);lip(r,q,'#fff3c7af',1.04);
     if(abs(top[m][2]-bottom[m][2])>34){
      const between=(s,u,v)=>s.map((x,j)=>lerp(x,u[j],v));
      const span=Math.hypot(W-X,J-D);
      const steps=max(2,Math.round(span/13));
      for(let k=0;k<steps;k++){
       const t=k/steps,u=(k+.62)/steps;
       const l=between(a,b,t),h=between(a,b,u),L=between(r,q,t),H=between(r,q,u);
       facet([between(l,L,.12),between(h,H,.12),between(h,H,.86),between(l,L,.86)],noise(k+seed+m)>.68?'#ffda9edb':'#0b1a27a6')
      }
      lip(between(a,r,.92),between(b,q,.92),'#ffdda6',1.54);
      lip(between(a,r,.16),between(b,q,.16),'#131b29',1.3)
     }
     if(style===2){
      facet([a,b,r],m%2?'#1937468d':'#e8d2995c');
      lip(b,r,'#e0eeee50',.46)
     }
    }
   };
   let peak;
   if(style===1||style===0){
    let layer=rock;
    const count=style===1?3:2;
    for(let n=0;n<count;n++){
     const top=cap(1-(n+1)*(.69/count),-(n+1)*(style===1?87:65));
     const bottom=cap(1-(n+1)*(.69/count),-n*(style===1?87:65));
     rise(layer,bottom);rise(bottom,top);layer=top
    }
    peak=[x+.48*width,depth+.48*length,height-(style===1?272:138)];
    rise(layer,layer.map(()=>peak));
    
   }else{
    const ledge=cap(1.021,-7),cut=cap(.79,-11),tower=cap(.79,-78);
    rise(rock,ledge);rise(ledge,cut);rise(cut,tower);
    const low=cap(.43,-78),high=cap(.43,-121);
    rise(tower,low);rise(low,high);
    peak=[x+width*.51,depth+length*.51,height-121]
   }
   if(!remote&&style!==2){
    const [px,pz,py]=peak,len=style===1?257:style===3?129:162;
    const at=(x,h)=>p(px+x,pz,py-h);
    const base=at(0,0),tip=at(0,len);
    const spacing=style===1?12:6;
    facet([at(-spacing,0),at(spacing,0),at(0,len*.79)],'#1a2a35','#efce91',.72);
    lip(base,tip,'#142032',2.35);lip(base,tip,'#ffd597',1.12);
    for(let i=0;i<5;i++)lip(at(-spacing*(1-i*.13),len*(.04+i*.13)),at(spacing*(1-i*.13),len*(.04+i*.13)),'#ffdea4',1.31);
    if(style===1)for(const sign of [-1,1])lip(at(sign*15,1),at(sign*14,len*.36),'#ffd7a3',1.4);
    peak=[px,pz,py-len]
   }
   const point=p(...peak);
   if(!remote&&style!==2&&point[2]>near){
    const [u,v]=project(point);
    const intensity=3+6*(.5+.5*C(seed+t*2));
    if(abs(u)<R&&abs(v)<R){glow(u,v,intensity+4,.89);dot(u,v,1.37,'#ffe8c1')}
   }
   c.restore()
  }

  // Distant silhouettes in the gap echo the irregular edge of cut glass.
  for(let i=0;i<34;i++){
   const d=11240-i*130,x=151+3592*noise(i+41);
   crystal(62+i,i%2?1:-1,x,d,201+357*noise(i+21),-789-1434*noise(i+73),i%4,true)
  }
  c.save();c.globalAlpha*=1-clear;
  glow(gleamX,lightY,179,.73);shine(gleamX,lightY,24);
  mistBank(-18,lightY,1694,-.052,.71,'#ebd8ba');
  c.restore();
  const district=[
   [258,376,256,1132,0,343,294,1489,3],
   [675,215,318,887,3,303,223,962,1],
   [1053,271,236,1231,1,196,334,813,2],
   [1456,219,301,648,2,331,296,1381,1],
   [1863,314,238,1033,0,223,255,964,3],
   [2213,198,255,891,1,281,288,752,2],
   [2595,282,274,819,2,203,267,1620,0],
   [2966,245,310,1688,3,272,233,835,1],
   [3375,326,334,1152,0,189,296,1270,2],
   [3792,178,361,1338,1,241,266,1086,3],
   [4217,263,245,1672,2,302,309,1120,1],
   [4619,300,322,1452,0,208,283,1658,2],
   [5010,191,249,1170,3,243,343,1556,1],
   [5440,256,322,1137,1,187,305,1122,0],
   [5824,237,328,1290,3,327,264,1913,1],
   [6247,202,320,1878,2,190,360,1490,0]
  ];
  // A translucent outer row appears briefly in the alleys between the towers.
  for(let i=9;i>=1;i--)for(let side of [-1,1]){
   crystal(32+i,side,854+noise(27+side*i)*428,i*478+54,352,-1200-noise(i*16+4*side)*783,i%4)
  }
  for(let i=district.length-1;i>=0;i--){
   const [d,x,w,h,m,X,W,Hm,N]=district[i];
   if(d<Z-1430)continue;
   if(i===6){
    mistBank(0,lightY,1440,-.24,.64*(1-clear),'#e7d4bc');
    diffuse(0,.55*(1-clear),.2*(1-clear))
   }
   crystal(i,-1,x*V**.34,d,w,-h,m);
   crystal(i,1,X*V**.28,d+123,W,-Hm,N);
   if(i===2||i===4)vapour(13,299,2214,418,(1-clear)*.4,-.063)
  }
  c.save();c.globalAlpha*=1-clear;
  vapour(171,435,2205,764,.44,-.19);
  mistBank(27,lightY+62,1326,-.32,.32,'#edd6bc');
  wash(gleamX,lightY,438,643,'#ffe4bd',.38);c.restore()
 }

 function roof(x,y,k,col){
  at(x,y,0,k,()=>{
   const shape='M-391 -83Q-241 -9 -113 -114H113Q216 -13 391 -83Q358 -56 330 -42H-330Z';
   rect(-270,108,540,62,'#37202b');
   for(let i=-4;i<=4;i++)rect(i*55,170,9,110,'#321322');
   rect(-270,-27,540,174,grad(-267,0,281,0,'#1b1613','#77402a','#45271e','#1b1914'));
   for(let i=-5;i<=5;i++){
    const a=i*46;
    rect(a-19,0,39,128,grad(0,0,0,124,'#aa4526','#f5a044','#361022'));line(a-20,-16,a-20,148,gold,3.2);
    for(let r=-2;r<=2;r++)line(a+r*7,0,a+r*7,128,'#451e24',2.3);
    for(let j=0;j<5;j++)line(a-19,j*27,a+19,j*27,'#671f16',1.9)
   }
   for(let i=0;i<3;i++)at(0,-59*i,0,1-.17*i,()=>{
    pen(shape,null,0,col);
    for(let z=-286;z<=286;z+=7.6)line(z,-43,z*.42,-103,'#c5855197',1);
    for(let n=0;n<1;n++)line(-334+n*14,-41+n*5,334-n*14,-41+n*5,gold,1.3)
   });
   for(let s of [-1,1]){tassel(s*317,-22,.58);glow(s*160,54,71,.46)}
  })
 }

 function gateFrame(k,x,y,angle,bright){
  at(x,y,angle,k,()=>{
   const r=273;
   const a=new Path2D();a.rect(-2356,-2240,4712,4560);a.moveTo(r,0);a.arc(0,0,r,0,T);
   c.save();c.clip(a,'evenodd');
   across(grad(-435,-271,443,432,'#061a18','#383729','#36372a','#172d24','#030d10'),-1726);
   for(let m=-15;m<16;m++)for(let n=-8;n<9;n++){
    const x=n*124+m%2*62,y=m*42,v=noise(n+53*m);
    rect(x,y,123,41,rgba(v>.5?'#bdbd8e':'#0c0d09',.035+v*.16));
    rect(x,y+38.7,123,2.2,'#140b0663');
    rect(x,y,123,1.1,'#e0cd8433');
    for(let i=0;i<4;i++){
     const a=noise(6*n+317*m+76*i);
     dot(x+109*a,y+34*noise(45*n+m+19*i),a*2.33,'#0e120c3b')
    }
   }
   for(let side of [-1,1])at(0,side*395,0,1,()=>{
    for(let y of [-34,34])rect(-467,y,934,5.1,grad(0,y,0,y+5,'#d3a56e','#2c231d','#5c4621'));
    for(let i=-7;i<=7;i++)at(i*49,0,0,.76,()=>{
     const frieze='M-32 -31H32V31H-32ZM-32 0L0 -31L32 0L0 31ZM0 -18L19 0L0 18L-19 0Z';
     pen(frieze,'#150e0a',5.3,grad(0,-31,0,32,'#111820','#382d1b','#130d16'));
     pen(frieze,'#d8a35f',1.27);
     for(let k=0;k<5;k++)at(0,0,T*k/5,1,()=>{
      ellipse(0,-6,2.8,5.4,'#cca971',.76,0,T,0,'#74401c')
     });
     dot(0,0,2.24,'#ffdf93')
    })
   });
   for(let s of [-1,1])side(s,()=>{
    const x=426;
    rect(x-68,-926,151,2040,grad(x-65,0,x+78,0,'#071411','#492d21','#653724','#271f19','#071813'));
    for(let n=0;n<4;n++){
     const d=n*8;rect(x-63+d,-866,6,2021,grad(0,-932,0,703,'#0f1814','#907143','#2b2415'))
    }
    for(let i=0;i<4;i++){
     let X=360+i*94;
     const curve=u=>[X+38*sin(u*12+i)+15*S(24*u+i)+13*u,-689+1329*u];
     runner(curve,17-i*2,17+i,s>0,1.34);
    }
    canopy(678,-213,1.92,1.32,5,true);
    canopy(527,400,2.3,.83,9,true)
   });
   c.restore();
   const copper=grad(-180,-241,301,184,'#242117','#807142','#f6cd88','#645335','#241c0f');
   ellipse(0,0,303,303,'#111712',57);ellipse(0,0,300,300,'#55432a',42);
   ellipse(0,0,289,289,copper,15);ellipse(0,0,276,276,copper,3.5);
   ellipse(0,0,316,316,copper,7.3);
   masonry(0,0,278,278,33,84,true);
   ellipse(0,0,294,294,copper,2.3);
   for(let j=0;j<72;j++){
    const a=j*T/72;
    at(302*C(a),302*S(a),a,.92,()=>ellipse(0,0,3,6.2,null,0,0,T,0,copper))
   }
   if(bright)for(let s of [-1,1])side(s,()=>{
    for(let i=0;i<3;i++){
     const st=u=>{
      const a=1.25-u*(2.73+.22*i),r=337-9*i+21*sin(25*u+i)+7*sin(56*u+i);
      return [r*C(a),r*S(a)]
     };
     runner(st,13-i*3,103+i+s,i===1,.73);
     for(let n=1;n<16;n++){
      const u=.058*n,[x,y]=st(u);
      if(n%2)curl(x,y,2.83*n,.56,i+n*27);
      if(i===0&&n>10)at(x,y,.07*S(t*1.34+n),.5+.26*sin(n*13),()=>{
       runner(a=>[6*sin(a*12),a*187],2,n,1,.28);
       for(let k=0;k<25;k++){
        const [a,b,d]=dust[n*31+k];
        ellipse((a-.5)*32,8+k*6,6+5*d,11-k*.2,null,1,0,T,b,grad(-7,11*k,8,8*k,'#5b402d','#a77e5b','#d6ad7a'))
       }
      })
     }
    }
    tassel(209,-563,2.17,.046*sin(t*1.45+2*s));
    canopy(675,292,2.33,.97,s+4,true)
   })
  })
 }
 function portal(){
  let walk=dash(19.6,20.95),rush=powIn(21.97,23.19,3.52);
  const pan=V*(363*(1-walk)+90)*(1-rush),K=1/(1-.89*rush);
  sky('#0a191a','#6e603a','#e4af68',178);sunpath(-78,-26,641,.31,.87);
  moon(-54*V,-102,171,1,.02);
  for(let i=0;i<3;i++)ridge(i,81+19*i,164-i*28,'#54432b','#b4865d',49*i+88*walk);
  waterline(138,-63,'#987349','#211e1c');
  at(-50+38*walk,55,-.064,.83+.18*rush,()=>{roof(-293,22,1,'#070c1c');roof(242,-43,.79,'#131c19')});
  vapour(-31,123,1135,175,.47,-.05);
  gateFrame(.76/(1-.75*rush),pan*.33-20,19,.086,false);
  mistBank(-112,127,1740,-.21,.4,'#f8d5b2');
  diffuse(0,.71,.11);
  gateFrame((1.29-.14*walk)*K,pan,41-57*rush,-.028,true);
  if(K<2.03)vapour(-248,310,1920,366,.26*(2.03-K))
 }

 // The eye is already behind the two doorways. The camera
 // clears the nearer ring first and passes the inner threshold later.
 function courtyard(){
  const s=vineTime();
  const approach=ease(s,3.35,5.18),surge=ease(s,5.06,6.77),inner=ease(s,5.48,7.01);
  const scale=(.71+.36*approach)/(1-.938*surge);
  const arc=focus?0:sin(PI*ease(s,4.09,6.59));
  const pan=V*(265-169*approach-84*arc)*(1-surge),Y=-32+64*approach-28*arc;
  for(const d of [-1,1]){
   const v=ease(s,5.58,7.07);
   at(d*(392+1469*v)+35,80+181*v,-.032,.82+.54*v,()=>{
    roof(0,d===1?-49:18,d>0?.9:1.17,'#0a161c')
   });
  }
  vapour(-31,123,1435,201,.52,-.064);
  if(inner<.99)gateFrame((.6+.2*approach)/(1-.93*inner),pan*.46,17,-.026,false);
  const veil=1-ease(s,5.37,6.75);
  mistBank(-135,109,2114,-.12,.46*veil,'#f8d5b2');
  if(veil>0)diffuse(0,.68*veil,.078*veil);
  if(surge<.99)gateFrame(scale,pan,Y,-.083+.134*approach,true);
  vapour(-221+155*surge,263,1890,468,.37*veil)
 }

 function departure(){
  // Positive distance follows the rails away from the camera.
  const sec=focus?1.87:(seconds-8.63)*1.16;
  const up=ease(sec,.02,1.88),chase=ease(sec,2.22,3.36),windowIn=pow(ease(sec,2.62,3.5),2.0);
  const head=2620-1060*sec+470*ease(sec,2.27,3.5);
  if(!focus&&sec<1.24){
   // Match the eye's catchlight to the lamp at the far end of the viaduct.
   const align=1-ease(sec,.06,1.24);
   const x=751*(-.49*head*V+256400/(head+72)-87+76*S(head*.0028+sec*.32))/head;
   const y=(118-81*up)*751/head-61+26*up;
   c.scale(1+.44*align,1+.44*align);
   c.translate(-x*align,-y*align)
  }
  const mx=V*382-141*up,my=-209-24*up;
  sky('#020f1d','#433b3b','#bd794f',100);
  wash(mx,my,1150,771,'#eb8046',.38);
  cirrus(-197,-81*sec,false);
  moon(mx,my,242+38*up,1,.027);
  vapour(mx-165,my+23,1407,176,.36,-.045);
  vapour(mx+121,my+134,1490,153,.27,-.048);
  wash(mx,my+135,970,296,'#cd623a',.43);
  sunpath(mx,my,452,.39,.6);
  for(let k=0;k<5;k++)ridge(k+8,69+63*k,193+16*k,color('#61514b','#16232a',k*.24),'#94513a',73*k*up+41*sec);
  headland(711-99*sec,213,623,.8,1,.87);
  headland(-456-107*sec,206,742,.66,-1,.7);
  vapour(61,45,2423,471,.4);
  waterline(217,mx,'#7b5140','#0f2025');
  mistBank(-30,35,2381,-.089,.36,'#ffcfad');
  diffuse(0,.86,.12);
  const base=z=>-.49*z*V+256400/(Math.max(900,z)+72)-87+76*S(z*.0028+sec*.32);
  const track=z=>lerp(base(1140)+(1140-z)*(.32+.49*V),base(z),ease(z,900,1440));
  const slope=z=>(track(z+1)-track(z-1))*.5;
  const P=(z,x=0,h=0)=>{
   const a=slope(z),n=Math.hypot(1,a),depth=Math.max(80,z-x*a/n),k=751/depth;
   return [(track(z)+x/n)*k,(244-81*up+61*chase-h)*k-61+26*up]
  };
  const win=head+361+405+40+6*53;
  const [tx,ty]=P(win,-76,132);
  const zoom=1+.28*chase+15*windowIn+25*ease(sec,3.36,3.72)**2;
  const poly=(ps,col,edge=null,w=.55)=>quad(ps.map(q=>P(...q)),edge,col,w);
  const route=(d,x,h,D,X,H,col,width)=>line(...P(d,x,h),...P(D,X,H),col,width);
  at(0,0,.134*chase,zoom,()=>{
   c.translate(-tx*chase,-ty*chase);
   // The retreating camera passes piers and track joints before the engine catches it.
   const travel=sec*226;
   for(let i=28;i>=-4;i--){
    const z=203*i+travel;if(z+207<68)continue;
    const far=z+207;
    const a=new Path2D();
    a.moveTo(...P(z,-90,-2417));a.lineTo(...P(z,-90,-2));a.lineTo(...P(far,-90,-2));a.lineTo(...P(far,-90,-2417));a.lineTo(...P(far-23,-90,-2417));
    for(let n=0;n<=24;n++){
     const u=n*PI/24;
     a.lineTo(...P(z+103+82*C(u),-90,-189+136*S(u)))
    }
    a.lineTo(...P(z+20,-90,-2417));a.closePath();
    pen(a,'#403331',.8,grad(...P(z,-90,0),...P(z,-90,-855),'#1c2223','#101d22','#061119'));
    const trim=curve(32,u=>P(z+103+83*C(u),-90,-187+142*S(u)),0,PI);
    pen(trim,'#a283595e',1636/Math.max(150,z));
    poly([[z,-93,4],[far,-93,4],[far,93,4],[z,93,4]],grad(...P(z,-93,4),...P(z,93,4),'#151b1d','#534237','#392e25','#6c4b33','#372922','#251f19'));
    for(let v=0;v<10;v++){
     const r=z+v*20;
     route(r,-68,6,r,68,6,'#171e1c',2700/Math.max(150,z));
     if(r<1730){
      route(r-1.6,-68,6,r-1.6,68,6,'#735139',668/Math.max(150,r));
      for(let sign of [-1,1])for(const x of [40,54]){
       const [u,v]=P(r,sign*x,8);
       dot(u,v,1220/Math.max(150,r),'#1c1c18');
       dot(u,v,602/Math.max(150,r),'#d49c5c')
      }
     }
    }
    for(let s of [-1,1]){
     const X=s*48;
     route(z,X,6,far,X,6,'#120f10',6070/Math.max(150,z));
     route(z,X,8,far,X,8,'#0a0f11',3900/Math.max(150,z));
     route(z,X,12,far,X,12,'#d4a573',1320/Math.max(150,z));
     route(z,X-1,10,far,X-1,10,'#93633e',476/Math.max(150,z));
    }
    for(let n=0;n<18;n++){
     const a=n*PI/18,b=(n+1)*PI/18;
     const block=(q,r)=>[z+103+r*C(q),-90,-187+1.65*r*S(q)];
     poly([block(a,83),block(b,83),block(b,94),block(a,94)],n%3?'#62493855':'#ac755036');
    }
    route(z,-94,-36,far,-94,-36,'#151719',4000/Math.max(150,z));
    route(z,-94,-16,far,-94,-16,'#a38864',950/Math.max(150,z));
    if(i%2===0&&z>290){route(z,91,0,z,91,48,'#31281f',1650/z);glow(...P(z,91,48),Math.min(24,7600/Math.max(1,z)),.62)}
   }
   mistBank(-473*V,76,953,-.26,.34,'#f4c8a2');

   // Gauge and tread share the same crown height. The crank phase measures
   // distance travelled relative to the sleepers, not the moving camera.
   const distance=(2620-head+travel)*1.247;
   const scale=z=>751/Math.max(110,z);

   // All highlights lie on the metal, with their positions expressed in
   // carriage coordinates. The dull collar and cast shadow turn with the head.
   function boss(d,x,h,size=.97){
    const [X,Y]=P(d,x,h),r=size*scale(d);
    if(r*zoom<.45)return;
    dot(X-.18*r,Y+.48*r,r*1.05,'#0d1116cc');
    dot(X,Y,r,'#80583b');dot(X+.16*r,Y-.36*r,r*.69,'#cc955c');
    if(r*zoom>.95)dot(X+.25*r,Y-.52*r,r*.31,'#ffdf93')
   }
   function finish(p,q){
    return grad(...p,...q,'#29272a','#6a4724','#c58d4e','#fdd699','#53321f','#7e5036','#D8a570','#35201a')
   }
   // Lines of rubbed lacquer, cuts in the plate and hammered corner joints.
   function platework(start,end,side,base,top,seed,fillet=true){
    if(start>1980||end<91)return;
    const k=scale((start+end)/2),A=(d,h)=>P(d,side,h);
    const width=end-start,height=top-base;
    if(fillet){
     const border=(m)=>{
      const a=start+m,b=end-m,l=base+m,h=top-m,r=Math.min(6,width/7);
      const p=new Path2D();
      p.moveTo(...A(a+r,h));p.lineTo(...A(b-r,h));p.lineTo(...A(b,h-r));p.lineTo(...A(b,l+r));
      p.lineTo(...A(b-r,l));p.lineTo(...A(a+r,l));p.lineTo(...A(a,l+r));p.lineTo(...A(a,h-r));p.closePath();
      return p
     };
     pen(border(.5),'#080e14a0',1.81*k);
     pen(border(1.8),finish(A(start,base),A(end,top)),.92*k);
     pen(border(3.4),'#eabd7a87',.42*k)
    }
    for(let i=0;i<Math.min(270,width*1.7);i++){
     const f=seed*37+i*7.61,dx=noise(f+2),d=start+width*noise(f+9),h=base+height*noise(f+5);
     const l=1+16*dx*dx;
     line(...A(d,h),...A(Math.min(end,d+l),h+noise(f+34)-.5),i%3?'#d59e5022':'#05071363',k*(.19+.44*noise(f+192)))
    }
   }
   // A hand-painted branch on the tender, reprising the flower from the opening.
   function enamel(start,end,side){
    if(start>1510||end<140)return;
    const width=end-start,mid=(start+end)/2,k=scale(mid);
    const point=(x,y)=>P(mid+x,side,96+y);
    for(const sign of [-1,1]){
     const branch=u=>[sign*(17+u*(width/2-26)),(7+8*u)*S(u*6.9-.48)];
     const stem=curve(42,u=>point(...branch(u)));
     pen(stem,'#42251b',2.22*k);pen(stem,'#d39953',1.02*k);
     for(let j=1;j<=11;j++){
      const q=j/12,[x,y]=branch(q),turn=(j%2?1:-1)*(.38+.84*noise(j+3)),length=11+10*noise(j+4);
      const leaf=curve(30,t=>{
       const v=(1-C(t))*.5;
       return point(x+sign*(length*v*C(turn)-3*S(t)*S(turn)),y+length*v*S(turn)+3*S(t)*C(turn))
      },0,T);
      pen(leaf,'#c69555',.58*k,'#845433');
      line(...point(x,y),...point(x+sign*length*C(turn),y+length*S(turn)),'#f4b76d',.48*k)
     }
    }
    for(let i=0;i<10;i++){
     const a=T*i/10;
     const petal=curve(29,t=>{
      const d=15*(1-C(t))*.5;
      return point(d*C(a)-3.9*S(t)*S(a),d*S(a)+3.9*S(t)*C(a))
     },0,T);
     pen(petal,'#dab877',.44*k,i%2?'#613321':'#9b6037')
    }
    boss(mid,side-1,96,4)
   }
   function wheel(z,r,driver=false){
    if(z<80)return;
    const x=-51,h=12+r,k=scale(z),turn=distance/r;
    const point=(a,length,offset=0)=>P(z+length*C(a),x+offset,h+length*S(a));
    const disc=(radius,col,rim,w=1,dx=0)=>pen(curve(28,a=>point(a,radius,dx),0,T),rim,w*k,col);
    disc(r,'#101416','#262021',1.5,7);
    disc(r,'#201c19','#947452',1.73);
    disc(r*.85,'#090f13',driver?'#63382a':'#392c27',2.4);
    if(z>1900)return;
    disc(r*.94,null,'#352e26',1.41);
    disc(r*.79,null,'#69543b',.63);
    const count=driver?15:8;
    for(let i=0;i<count;i++){
     let a=T*i/count+turn;
     line(...point(a,r*.11),...point(a,r*.83),driver?'#583427':'#443931',k*2.3)
    }
    if(driver){
     const balance=curve(16,a=>point(a,r*.79),turn+2.04,turn+4.24);
     pen(balance,'#684431',.72*k,'#362725')
    }
    disc(r*.29,'#20191b','#77604a',1.2);
    boss(z,x-1,h,3.45);
    pen(curve(12,a=>point(a,r),3.4,4.76),'#f2cb8a',.53*k)
   }
   function undercarriage(a,b){
    poly([[a,-72,13],[a,60,13],[b,60,13],[b,-72,13]],'#0b0c0fbc');
    const k=scale(a+153);
    poly([[a,-69,38],[b,-69,38],[b,-69,60],[a,-69,60]],'#091015');
    for(let axle of [a+58,b-58]){
     for(let d of [-21,21])wheel(axle+d,16);
     if(axle<150||axle>2400)continue;
     const [p,q]=[axle-40,axle+40];
     poly([[p,-57,37],[q,-57,37],[q-16,-57,26],[p+16,-57,26]],'#16191a','#5f4938',.9*k);
     for(let i=-1;i<2;i++){
      const [X,Y]=P(axle+i*22,-59,31);
      dot(X,Y,k*4,'#70523d');dot(X,Y,k*3,'#181d1b')
     }
     route(p,-60,38,q,-60,38,'#815d3d',1.1*k)
    }
    poly([[a+125,-60,23],[b-94,-60,23],[b-94,-60,43],[a+125,-60,43]],'#101614','#462d28',.57*k)
   }
   function tender(a,b){
    undercarriage(a,b);
    const k=scale(a+153);
    poly([[a,-74,47],[b,-74,47],[b,-74,148],[a,-74,148]],grad(...P(a,-74,148),...P(a,-74,53),'#4c4035','#1a2527','#141c1f','#0b1215'));
    // Broken coal sits within the raised lip of the tender.
    const load=new Path2D();load.moveTo(...P(a,-74,144));
    for(let i=0;i<=113;i++){
     const u=i/113,z=a+u*(b-a);
     load.lineTo(...P(z,-52,145+(13+17*noise(i*3.4))*Math.sin(PI*u)**.44))
    }
    load.lineTo(...P(b,-74,145));load.closePath();
    pen(load,'#231a16',.7,grad(...P(a,-74,174),...P(a,-74,145),'#372a24','#121b21','#081316'));
    clip(load,()=>{
     for(let i=0;i<113;i++){
      const f=noise(i+17),z=a+f*(b-a),y=145+31*noise(i*7.8);
      poly([[z-6,-54,y],[z,-54,y+6],[z+13,-54,y+2],[z+3,-54,y-8]],i%3?'#080d138c':'#b16e463b')
     }
    });
    route(a,-74,146,b,-74,146,'#192223',8*k);
    for(const h of [51,66,135,148])route(a,-76,h,b,-76,h,h===135?'#c4864b':'#393431',2*k);
    platework(a+8,b-10,-74.5,67,134,21);enamel(a+22,b-22,-77);
    for(let i=0;i<9;i++){
     const z=a+14+i*(b-a-28)/8;
     route(z,-76,70,z,-76,134,'#0f181a',3.9*k);
     route(z-.9,-76,70,z-.9,-76,134,'#846246',.77*k)
    }
    for(let h=25;h<=142;h+=15)route(b-19,-77,h,b-5,-77,h,'#79644b',1.7*k);
    route(b-21,-77,25,b-21,-77,150,'#b37f47',1.4*k)
   }

   for(let i=7;i>=0;i--){
    const a=head+361+405*i,b=a+397;
    if(b<117||a>5350)continue;
    if(!i){tender(a,b);continue}
    const k=scale(a+153);
    undercarriage(a,b);
    poly([[a,-76,47],[b,-76,47],[b,-76,198],[a,-76,198]],grad(...P(a,-76,200),...P(a,-76,48),'#090f11','#2d3732','#4c392b','#1c2928','#121c1c','#070e14'));
    poly([[a,-76,47],[a,76,47],[a,76,198],[a,-76,198]],'#0c1517');
    for(let n=0;n<7;n++){
     const edge=u=>[-81+u*162,191+20*S(PI*u)];
     const A=edge(n/7),B=edge((n+1)/7);
     poly([[a,...A],[b,...A],[b,...B],[a,...B]],['#182023','#503b2a','#765439','#856747','#846047','#534131','#27201f'][n])
    }
    for(const h of [48,61,82,87,176,181,191]){
     route(a,-79,h,b,-79,h,h===82||h===181?'#b07e46':'#151513',k*(h===191?4:1.5))
    }
    if(a<1640)platework(a+8,b-8,-76,56,81,i+3);
    if(a<2300)for(let n=0;n<=7;n++){
     const d=a+14+n*53;
     route(d,-77,49,d,-77,173,'#141c19',1.76*k);
     route(d-1,-77,52,d-1,-77,171,'#7f573b',.65*k);
     for(let h=58;h<181;h+=13)dot(...P(d,-77,h),.95*scale(d),'#876349')
    }
    for(let n=0;n<7;n++){
     const d=a+40+n*53;
     const points=[[d-19,-77,92],[d+19,-77,92],[d+19,-77,172],[d-19,-77,172]];
     const [X,Y]=P(d,-77,132);
     const pane=new Path2D();points.forEach(q=>pane.lineTo(...P(...q)));pane.closePath();
     const warm=noise(i*19+n);
     pen(pane,'#0b171a',4.75*scale(d),grad(...P(d,-77,172),...P(d,-77,92),'#774526',warm<.22?'#9d6334':'#ffdba1','#eeb576','#593720'));
     pen(pane,finish(P(d-19,-77,172),P(d+19,-77,92)),1.07*scale(d));
     if(a<1750)for(let side of [-1,1]){
      const e=d+side*21;
      route(e,-77,91,e,-77,173,'#543620',1.39*scale(e));
      for(let h=94;h<176;h+=10)boss(e,-77,h,.68)
     }
     const chosen=i===1&&n===6;
     if(chosen&&chase>.2){
      clip(pane,()=>{
       throughWindow(cityView);
       const reflection=1-ease(sec,2.58,3.43);
       pen(pane,null,0,rgba('#efc492',reflection));
       pen(pane,null,0,grad(X-90,Y-48,X+62,Y+19,'#ffe3ad00',rgba('#fffde3',.54*reflection),'#ffffe100'))
      })
     }else{
      if(a<2200&&!chosen){
       const blind=169-43*warm**3;
       poly([[d-19,-77,172],[d+19,-77,172],[d+19,-77,blind],[d-19,-77,blind]],'#4b3024be');
       route(d-19,-77,blind,d+19,-77,blind,'#1e1e1c',1.93*k);
       poly([[d-19,-77,171],[d-4,-77,171],[d-16,-77,129],[d-8,-77,92],[d-19,-77,92]],'#593521aa');
       route(d-19,-77,150,d+19,-77,150,'#4d2f24',2*k);
       for(let m=0;m<7;m++)dot(...P(d-16+noise(m+n)*30,-77,99+noise(m+37)*48),(.33+noise(m*i+n)*.7)*scale(d),'#ffe8ac82')
      }
      wash(X,Y,51*scale(d),61*scale(d),'#ffbe69',.26)
     }
    }
   }

   if(head+356>94){
    const z=head,b=z+354,k=scale(z+165);
    const front=(r,d=z,h=127,from=0,to=T)=>curve(46,a=>P(d,r*C(a),h+r*S(a)),from,to);
    const strip=(p,q,h,x,col,w)=>route(z+p,x,h,z+q,x,h,col,scale(z+(p+q)*.51)*w);
    poly([[z-24,-76,13],[z-24,63,13],[b,63,13],[b,-76,13]],'#060912d0');
    // Underframe, leading bogie and three large coupled driving wheels.
    poly([[z,-48,51],[b,-48,51],[b,-48,91],[z,-48,91]],'#0c1217');
    const centres=[z+131,z+207,z+283],radius=36;
    wheel(z+30,19);wheel(z+73,19);wheel(z+335,20);
    for(let d of centres)wheel(d,radius,true);
    if(z+283>112){
     const phase=distance/radius;
     const pin=d=>[d+18*C(phase),-61,48+18*S(phase)];
     const A=pin(centres[0]),B=pin(centres[1]),D=pin(centres[2]);
     const piston=B[0]-Math.sqrt(142**2-(B[2]-49)**2);
     strip(16,103,49,-56,'#111416',15);
     strip(16,103,51,-56,'#9d7650',2);

     const rod=(a,b)=>{
      const [x,y]=P(...a),[p,q]=P(...b);
      const col=finish([x,y],[p,q]);
      line(x,y+2*k,p,q+2*k,'#090c10c4',10*k);
      line(x,y,p,q,'#13171b',9.4*k);
      line(x,y,p,q,col,6.6*k);
      line(x,y-.14*k,p,q-.14*k,'#563727',2.84*k);
      line(x,y-2.4*k,p,q-2.4*k,'#e2bc85',.74*k);
      for(let end of [a,b]){
       const [u,v]=P(...end),r=scale(end[0])*6.6;
       dot(u,v,r*1.22,'#060c10');dot(u,v,r,finish([u-r,v-r],[u+r,v+r]));
       dot(u,v,r*.68,'#261e1b');
       boss(...end,3.22)
      }
     };
     rod(A,D);rod(B,[piston,-64,49]);

     poly([[z+14,-70,29],[z+64,-70,29],[z+64,-70,58],[z+14,-70,58]],grad(...P(z+30,-70,59),...P(z+30,-70,27),'#100f0e','#965c3b','#4d3223','#191a19','#160f0d'));
     platework(z+17,z+64,-70,30,57,238);
     for(let p of [17,25,55,63])for(let h=33;h<=54;h+=7)boss(z+p,-71,h,1.26);
    }
    // Cab windows and pitched overhang. A narrow brass lip catches the sky.
    const cab=z+244;
    poly([[cab,-76,79],[b,-76,79],[b,-76,205],[cab,-76,205]],grad(...P(cab,-76,205),...P(cab,-76,76),'#0f1619','#36372a','#191f1e','#37291f','#0b1518'));
    poly([[cab,-76,76],[cab,76,76],[cab,76,205],[cab,-76,205]],'#182328');
    for(let n=0;n<2;n++){
     const u=cab+11+44*n;
     poly([[u,-77,136],[u+34,-77,136],[u+34,-77,189],[u+4,-77,189]],grad(...P(u,-77,189),...P(u,-77,136),'#653e29','#efb464','#95582e','#35231c'),'#bc8d53',1.15*k);
     route(u+20,-77,136,u+20,-77,189,'#251a15',2*k);
     route(u,-77,167,u+34,-77,167,'#251a15',2.1*k)
    }
    for(let s of [-1,1]){
     const x=s*49;
     poly([[cab,x-15,148],[cab,x+15,148],[cab,x+15,191],[cab,x-15,191]],'#dda652','#977038',1.5*k);
     route(cab,x,148,cab,x,190,'#16191a',3*k)
    }
    for(let i=0;i<10;i++){
     const a=PI*i/10,q=PI*(i+1)/10;
     const vertex=(d,u)=>[d,-87*C(u),201+21*S(u)];
     poly([vertex(cab-15,a),vertex(b+6,a),vertex(b+6,q),vertex(cab-15,q)],color('#191c20','#9f704a',.08+.77*S(a)**4))
    }
    const rimBody=(r,h)=>curve(36,u=>P(cab-15,-r*C(u),201+h*S(u)),0,PI);
    pen(rimBody(87,21),'#9e7450',.84*k,'#131d20');
    pen(rimBody(81,17),'#714e33',.93*k);
    for(let d=242;d<354;d+=17)route(z+d,-85,203,z+d,-78,210,'#ad8056',.78*scale(z+d));
    strip(229,360,204,-85,'#b88857',2);
    for(const p of [248,338])route(z+p,-79,40,z+p,-79,204,'#977248',2*k);
    for(let h=28;h<88;h+=14)strip(329,353,h,-79,'#795837',2.5);
    strip(249,350,122,-78,'#c7834b',2);strip(249,350,113,-78,'#111618',4);

    platework(cab+3,b-11,-77.1,88,121,155);
    // A small fluted enamel panel echoes the pressed tooling on the tender.
    const breast=grad(...P(cab,-78,113),...P(cab,-78,91),'#160e10','#622e19','#501d14','#211920');
    poly([[cab+12,-78,94],[b-20,-78,94],[b-20,-78,114],[cab+12,-78,114]],breast,finish(P(cab,-78,113),P(b,-78,92)),.97*k);
    for(let d=cab+15;d<b-21;d+=3)route(d,-78,97,d,-78,111,'#d6935638',.64*k);
    for(const p of [8,51,96])for(let h=131;h<204;h+=8)boss(cab+p,-78,h,.91);
    for(const h of [88,121,131,194])for(let i=1;i<13;i++)boss(cab+8*i,-78,h,.85);
    for(let n=0;n<2;n++){
     const u=cab+11+44*n;
     for(let d of [u+2,u+18,u+34]){
      route(d,-77,136,d,-77,189,'#161818',3.2*k);
      route(d-1,-77,136,d-1,-77,189,'#af8654',.63*k)
     }
     for(let h of [134,189]){
      route(u-3,-77,h,u+37,-77,h,'#141416',4*k);
      route(u-3,-77,h+1,u+37,-77,h+1,'#b78862',.95*k)
     }
     for(let i=0;i<26;i++){
      const d=u+noise(i+33)*30+3,y=139+noise(i*33)*43;
      route(d,-77,y,d,-77,y+noise(i*11)*6,'#ffe9b084',.42*k)
     }
    }

    // Blue-black iron, a moonlit ridge and a warm reflection of the sleepers.
    const shell=(d,ang,r=54)=>[d,-r*S(ang),127+r*C(ang)];
    const paint=(d,a,r=54)=>P(...shell(z+d,a,r));
    for(const [u,v,r] of [[181,249,54],[122,181,54],[66,122,54],[55,66,54],[0,55,55]]){
     const falloff=grad(...paint(v,0,r),...paint(u,T*.5,r),
      '#bf8354','#332924','#674a36','#11232a','#122029','#192f30','#161b1d','#30261f','#131416','#0c1012');
     const shellWall=new Path2D();
     for(let n=0;n<=60;n++)shellWall.lineTo(...paint(u,n*PI/60,r));
     for(let n=60;n>=0;n--)shellWall.lineTo(...paint(v,n*PI/60,r));
     shellWall.closePath();pen(shellWall,null,0,falloff);
     const rim=.53+.05*C(sec*2.35)+(u>55?.08:0);
     for(let n=0;n<64;n++){
      const a=PI*n/64,b=PI*(n+1)/64;
      const light=.7*exp(-((a-rim)**2)/.054)+.36*exp(-((a-rim-.08)**2)/.002)+.16*exp(-((a-2.12)**2)/.022);
      const shade=.6*exp(-((a-1.04)**2)/.036)+.36*exp(-((a-2.43)**2)/.071);
      const col=light>shade?rgba(u?'#d7975e':'#917258',light*.88):rgba('#060a0e',shade*.9);
      if(max(light,shade)<.01)continue;
      poly([shell(z+u,a,r),shell(z+v,a,r),shell(z+v,b,r),shell(z+u,b,r)],col,col,.27)
     }
     if(z<1490){
      for(let n=0;n<99;n++){
       const f=n*12.55+u,a=.1+2.55*noise(f),d=lerp(u+1,v-1,noise(f+6));
       const l=Math.min(v,d+.4+15*pow(noise(f+5),3));
       line(...paint(d,a,r),...paint(l,a+.006,r),n%3?'#ddaa7338':'#0c11147e',(.13+noise(f+22)*.49)*scale(z+d))
      }
      // A feather of reflected light moves along the brushed surface.
      for(let j=0;j<7;j++){
       const y=rim+.066+.019*S(j*2.09);
       const d=u+(v-u)*noise(j+u)*.42;
       line(...paint(d,y,r),...paint(v-1.6,y-.03,r),'#ffd5a555',(.24+.23*noise(j))*scale(z+d))
      }
     }
    }
    for(let d of [4,51,64,121,180,235]){
     const depth=z+d,w=scale(depth);
     const band=(off,width,col,r=55)=>pen(front(r,depth+off,127,PI/2,PI*1.5),col,width*w);
     band(2,7.6,'#050b0fc4');band(0,4.8,'#141412',56);
     band(-.84,3.12,finish(P(depth,0,184),P(depth,0,76)),56);
     band(-2.34,.66,'#edce9ac4',56);band(.77,.49,'#dbaf72',56);
     if(z<1480){
      for(let n=0;n<23;n++)boss(...shell(depth+5,.16+.117*n,54.75),.89);
      for(let n=0;n<33;n++){
       const a=.11+.063*n;
       line(...P(...shell(depth-1.6,a,56)),...P(...shell(depth+.47,a+.012,56)),'#281a167e',.45*w)
      }
     }
    }
    // Standoffs carry paired feed lines, with copper clamps and recessed screws.
    for(let p of [21,77,134,192,234]){
     route(z+p,-50,140,z+p,-67,141,'#221c19',4*k);
     route(z+p,-53,141,z+p,-67,142,'#bb8952',1.18*k)
    }
    for(let h of [94,102,141]){
     strip(10,244,h-1,-66,'#080d10',5.36);
     strip(10,244,h,-66,'#56382a',3.11);strip(10,244,h+1.2,-66,'#daa669',.74);
     for(let p of [12,58,106,172,228]){
      route(z+p,-68,h-3,z+p,-68,h+3,'#181518',5.7*scale(z+p));
      route(z+p,-68,h-2,z+p,-68,h+2,'#a57751',3.82*scale(z+p));
      boss(z+p,-70,h,.94)
     }
    }
    // Turned chimney, steam dome, whistle, safety-valve housing.
    function stack(offset,steps,copper=false){
     const d=z+offset;
     if(d<82)return;
     const ring=(u,row)=>[d+row[1]*S(u),row[1]*C(u),row[0]];
     for(let n=1;n<steps.length;n++){
      const A=steps[n-1],B=steps[n];
      for(let i=0;i<15;i++){
       const a=(.8+i/15)*PI,u=a+PI/15;
       const highlight=.086+.7*exp(-((a-3.22)**2)/.069)+.22*C(3*a)**4;
       const col=color('#0b1517',B[2]?'#e3a558':copper?'#cb9363':'#736156',highlight);
       poly([ring(a,A),ring(u,A),ring(u,B),ring(a,B)],col,col,.42)
      }
     }
     for(const row of steps){
      if(!row[2])continue;
      pen(curve(17,a=>P(...ring(a,row)),PI*.78,PI*1.81),finish(P(d-row[1],0,row[0]),P(d+row[1],0,row[0])),1.25*scale(d))
     }
     const end=steps[steps.length-1];
     pen(curve(23,a=>P(...ring(a,end)),0,T),'#af8357',1.35*scale(d),'#121311')
    }
    stack(203,[[170,25],[185,24],[188,20,1],[196,19],[201,14],[203,6]],true);
    stack(144,[[171,23],[182,21,1],[184,17],[202,16],[205,15,1],[210,11],[212,4]]);
    stack(93,[[177,10],[187,8],[188,6],[206,6,1],[208,8,1]]);
    stack(39,[[172,23],[182,21],[186,14,1],[196,13],[220,19],[222,22,1],[230,22],[234,18]]);
    // Front running plate, coupling and tapered pilot.
    poly([[z-25,-81,73],[b,-81,73],[b,-81,86],[z-25,-81,86]],'#141616','#513e29',k);
    strip(-26,352,84,-82,'#ad8656',.93);strip(-24,352,77,-82,'#5a3624',1.44);
    if(z<1420)for(let n=-17;n<352;n+=8)boss(z+n,-82,80,.77);
    for(let n=18;n<=219;n+=56){
     const d=z+n,r=scale(d);
     route(d,-74,86,d,-74,116,'#131719',3.2*r);
     route(d,-74,86,d,-74,116,'#93653e',.83*r);
     boss(d,-75,113,1.6);
     if(n<170){
      route(d,-74,113,d+56,-74,113,'#111515',1.73*r);
      route(d,-74,113.4,d+56,-74,113.4,'#ae7b42',.54*r)
     }
    }
    if(z>74){
     const k=scale(z);
     poly([[z-28,-81,80],[z-28,81,80],[z+35,81,80],[z+35,-81,80]],'#302927','#705137',k);
     poly([[z-23,-64,82],[z-23,64,82],[z+3,57,110],[z+3,-57,110]],'#171b1c');
     route(z-24,-75,84,z-24,75,84,'#131313',6*k);
     for(let sign of [-1,1]){
      const x=sign*64;
      poly([[z-23,x,81],[z+47,x,85],[z+28,x,112],[z-21,x,91]],grad(...P(z-21,x,95),...P(z+17,x,71),'#855634','#23282a','#131619'),'#80532f',.7*k);
      for(let d=-16;d<34;d+=6)boss(z+d,x,87,.83);
     }

     // The smokebox door is built up from a bearing surface and a convex lid.
     const brass=finish(P(z,-48,174),P(z,57,80));
     const arc=(d,r,h,start=0,end=T)=>front(r,z-d,h,start,end);
     const face=(d,r,fill,stroke,w=.7,h=127)=>pen(arc(d,r,h),stroke,w*k,fill);
     const facePt=(a,r,d=7)=>P(z-d,r*C(a),127+r*S(a));
     for(let d=0;d<=5;d++)face(d,56,'#111417','#32251e',.87);
     face(5.3,55.5,brass,'#141515',.84);
     face(5.4,53.6,'#172126','#edc181',.56);
     face(5.9,51.5,finish(P(z,-9,189),P(z,-26,79)),'#0d1114',1.45);
     face(6.1,47,'#1b1918','#c6945c',.67);
     face(7,44,'#0f1112','#04080d',2.13);
     face(8.7,42,radial(...P(z-9,28,175),79*k,'#a17d58','#574539','#233038','#101922','#101115'),'#946441',.8);
     face(9.4,39,null,brass,.64);
     pen(arc(9,40,127,.17,1.56),'#eec78b',1.19*k);
     pen(arc(10,32,127,1.57,4.14),'#111517',.93*k);
     pen(arc(10,34,127,3.93,5.56),'#8e79586b',.59*k);
     if(z<1470)for(let n=0;n<230;n++){
      const a=noise(n+841)*T,r=18+noise(n+946)*21;
      const q=.008+.13*noise(n+111)**3;
      line(...facePt(a,r,10),...facePt(a+q,r+.14,10),n%3?'#d7ae7741':'#12111287',k*(.22+.29*noise(n)))
     }
     for(let i=0;i<36;i++){
      const a=i*T/36;
      boss(z-6.1,50*C(a),127+50*S(a),1.24);
      if(i%3===0){
       const jaw=(angle,r,d)=>[z-d,r*C(angle),127+r*S(angle)];
       poly([jaw(a-.062,46,10),jaw(a+.062,46,10),jaw(a+.052,38,11),jaw(a-.052,38,11)],'#251d18',brass,.61*k);
       boss(z-11.2,42*C(a),127+42*S(a),1.55)
      }
     }
     for(let h of [111,143]){
      const lug=[[z-10,-45,h-4],[z-10,-21,h-2.2],[z-10,-21,h+2.2],[z-10,-45,h+4]];
      poly(lug,grad(...P(z-10,-43,h+4),...P(z-10,-43,h-3),'#d6a66a','#6e4930','#35251a','#110c0c'),'#161615',k);
      for(let x of [-28,-39])boss(z-11,x,h,1.34);
      route(z-10,-45,h-8,z-10,-45,h+8,'#161516',6.7*k);
      route(z-10,-45,h-7,z-10,-45,h+7,'#8a603f',4.6*k);
      route(z-10,-43,h-7,z-10,-43,h+7,'#c59d67',1.06*k)
     }
     // Glass, fillet, latch wheel and three steel spokes around the lamp.
     for(let q of [.88,2.97,5.06]){
      const [x,y]=[C(q),S(q)];
      route(z-12,11*x,127+11*y,z-12,24*x,127+24*y,'#171916',5*k);
      route(z-12,11*x,128+11*y,z-12,24*x,128+24*y,'#b38758',1.32*k)
     }
     face(12,23,null,'#0e171c',3.24);
     face(12.3,23,null,brass,1.61);
     for(let d=11;d<22;d+=1.2)face(d,13.6,'#0b1116','#3a2d21',.84,126);
     face(22,14.3,brass,'#221b1b',1.1,126);
     face(22.2,11.6,'#302621','#f9d69a',.65,126);
     face(22.3,9.6,'#ffdc92','#25190f',.88,126);
     face(22.5,8.3,'#fff2c3','#fcc383',.71,126);
     for(let s of [-1,1]){
      const x=67*s;
      for(let [offset,width,col] of [[0,3.7,'#141411'],[1,1.33,'#bf874b'],[1.3,.52,'#eec57e']]){
       route(z-20,x+offset,84,z-20,x+offset,137,col,width*k);
       route(z-20,x+offset,137,z+23,x+offset,137,col,width*k)
      }
      for(let h of [85,111,136])boss(z-20,x,h,2.2);
     }
     poly([[z-23,-79,57],[z-23,79,57],[z-45,65,18],[z-45,-65,18]],grad(...P(z-30,-81,52),...P(z-44,81,17),'#101315','#332622','#080b10','#1d1d1c'));
     for(let n=-6;n<=6;n++){
      const c0=n*11,c1=n*10;
      poly([[z-24,c0-1,59],[z-24,c0+1,59],[z-47,c1+1,18],[z-47,c1-1,18]],'#40271c')
     }
     for(let n=-6;n<=6;n++){
      route(z-24,n*11,61,z-49,n*10,20,'#725139',3*k);
      route(z-25,n*11,61,z-50,n*10,20,'#bc8853',.71*k)
     }
     for(let h of [20,38]){
      const depth=z-60+h*.44;
      route(depth,-67,h,depth,67,h,'#181716',5*k);
      route(depth,-67,h+1,depth,67,h+1,'#b58049',.91*k);
      for(let n=-6;n<=6;n++)boss(depth-.4,n*10.1,h,1.21)
     }
     poly([[z-28,-81,55],[z-28,81,55],[z-28,81,80],[z-28,-81,80]],grad(...P(z-28,0,80),...P(z-28,0,55),'#ac623a','#743323','#451c16','#281816'));
     for(let s of [-1,1]){
      for(let j=0;j<6;j++){
       boss(z-30,(25+j*10)*s,74,1.22);boss(z-30,(25+j*10)*s,59,.96)
      }
      const x=s*54;
      route(z-29,x,66,z-43,x,66,'#0d181a',10*k);
      pen(curve(22,a=>P(z-43,x+10*C(a),66+10*S(a)),0,T),'#896040',1.61*k,'#0f1619');
      for(let h of [7.1,9.4])pen(curve(22,a=>P(z-44,x+h*C(a),66+h*S(a)),.8,4.7),'#be925b',.66*k);
      boss(z-45,x,66,2.21);
      const [x0,y0]=P(z-22,x+8*s,90);
      route(z-22,x+8*s,78,z-22,x+8*s,89,'#1a1818',4*k);
      dot(x0,y0,6*k,'#18191a');glow(x0,y0,6*k,.67)
     }
     route(z-44,0,67,z-44,0,46,'#0b1418',13*k);
     route(z-28,0,66,z-49,0,63,'#785333',9*k);
     const [X,Y]=P(z-22,0,126);
     for(let n=0;n<12;n++){
      const s=n/12,cone=new Path2D();
      cone.moveTo(X,Y-5*k);cone.lineTo(X+682*k,Y+(47-164*s)*k);
      cone.lineTo(X+706*k,Y+(115+186*s)*k);cone.lineTo(X,Y+6*k);cone.closePath();
      pen(cone,null,0,grad(X,Y,X+672*k,Y+96*k,'#ffdc8419','#ffd57b09','#fed79800'))
     }
     wash(X+131*k,Y+33*k,228*k,59*k,'#ffcb6a',.25);
     glow(X,Y,k*42,.58);dot(X,Y,k*5.7,'#fffddd');
     wash(X+56*k,Y,155*k,1.7*k,'#fff8c2',.32)
    }

    // Exhaust rises in pulses while the train moves out from under it.
    // Fog wisps and the cool soot core are lit separately by the moon.
    if(z>0)for(let n=0;n<=12;n++){
     const u=n/12,d=z+39+124*u*u;
     const [X,Y]=P(d,13*C(sec*13+4*u)*u,234+u*(86+6*C(sec*8)));
     const r=scale(d)*(17+65*u);
     wash(X,Y,r,r*.9,'#454244',.62*(1-u));
     wash(X+r*.38,Y,r*.82,r*.94,'#e7d6b9',.42*(1-u));
     if(n%3===0)vapour(X,Y,3.1*r,1.8*r,.34*(1-u),.72)
    }
    for(let i=0;i<47;i++){
     const life=(i+((sec*16+60)%1))/47;
     const age=life*1.79,phase=sec-age;
     const d=z+39+age*1180;
     if(d<110)continue;
     const drift=life*(164+146*S(phase*3.4)+61*S(phase*7));
     const y=234+112*(1-exp(-age*5.3))+age*(114+42*S(phase*10.1));
     const [X,Y]=P(d,drift,y);
     const size=scale(d)*(19+213*pow(life,.71)+32*S(phase*13)*life);
     const alpha=(1-ease(life,.44,1))*ease(life,0,.061)*(.73+.27*C(phase*16));
     wash(X,Y,size*1.36,size*1.08,'#474443',alpha*.37);
     wash(X+size*.07,Y-size*.19,size,size*.79,'#ddd0ae',alpha*.29);
     if(i%2===0){
      vapour(X,Y-size*.29,size*3.7,size*2.17,alpha*.36,.41+life*.27);
      wash(X+size*.24,Y-size*.54,size*.69,size*.54,'#ffe2b6',alpha*.25)
     }
    }
    for(let i=0;i<15;i++){
     const age=(1+i/15+sec*1.4)%1,d=z+26+age*611;
     if(d<116)continue;
     const [X,Y]=P(d,-76-age*(59+21*C(age*18)),30+age*(13+45*S(4*age-sec)));
     const w=scale(d)*(14+118*age);
     vapour(X,Y,w*2.53,w*.81,.26*S(PI*age),.36)
    }
   }
  });
 }
 // Pigment in the stroma is tied to the eye, including during the push through
 // the pupil. Wrap the noise in azimuth so there is no seam at the meridian.
 let stroma;
 function irisPigment(){
  if(stroma)return stroma;
  const plate=document.createElement('canvas'),size=focus?720:1120;
  plate.width=plate.height=size;
  const plane=plate.getContext('2d'),frame=plane.createImageData(size,size),rgb=frame.data;
  const grid=new Float32Array(256*256);
  let key=350011;
  for(let i=0;i<grid.length;i++){
   key=(Math.imul(key,1664525)+1013904223)>>>0;
   grid[i]=key/2147483648-1
  }
  function shade(a,x,n){
   const h=a*n,i=Math.floor(h),v=Math.floor(x),p=i&(n-1),q=(i+1)&(n-1);
   const k=256*(v&255),l=256*((v+1)&255);
   const u=h-i,m=x-v;
   const b=u*u*(3-2*u);
   return lerp(lerp(grid[k+p],grid[k+q],b),lerp(grid[l+p],grid[l+q],b),m*m*(3-2*m))
  }
  const unit=780/size;
  for(let v=0;v<size;v++)for(let u=0;u<size;u++){
   const dx=(u+.5)*unit-390,dy=(v+.5)*unit-390,d=sqrt(dx*dx+dy*dy);
   if(d<84||d>390)continue;
   const i=4*(v*size+u);
   const a=Math.atan2(dy,dx)/T;
   const field=shade(a,1.5+d*.005,16);
   const ripple=shade(a,11+d*.033,32);
   const edge=shade(a,26+d*.13,128);
   const drift=a+.015*field+.0046*ripple+.0011*edge;
   const distance=d+24*field+9*ripple+3*edge;
   const r=distance*.019;
   const folds=shade(drift,r+127,128);
   const chamber=shade(drift,r*.43+77,64);
   const channel=shade(drift*2,r*.7+39,128);
   const lace=shade(drift*3,r*1.42+39,256);
   const warp=shade(drift*7,r*2.9+79,256);
   const depth=shade(drift,82+r*.7,32);
   const curl=shade(drift*2+.39*folds,.12*distance+72,32);
   const warm=1-ease(distance+18*folds+41*depth,150,218);
   const crypt=ease(-chamber-.34*folds-.2*depth,.04,.65)*(1-ease(abs(distance-211),15,67));
   const rim=1-ease(abs(distance+17*chamber+3*edge-183),.9,12);
   const gully=(1-ease(abs(distance+9*folds-211),3,17))*.28;
   const bundle=folds*.3+channel*.26+.22*lace+.12*warp;
   const tissue=.63+.34*depth+.11*field+bundle*.93+.16*ripple+.13*chamber+.14*edge+.099*curl;
   const dark=(1-.84*ease(distance*.36+d*.64,325,392))*(1-.76*crypt);
   const ring=.035*S(.45*distance)+.075*S(.15*distance);
   const tone=max(.015,tissue+rim*.65-gully+.22*ease(lace,.2,.69)*ease(warp,-.23,1)+ring*ease(d,272,348))*dark;
   const oxide=ease(chamber+depth*.47+field*.33,.25,1.24);
   const fleck=68*ease(edge+curl*.52+warp*.47,.93,1.59);
   const light=1-.19*dy/d-.138*dx/d;
   const intensity=light*tone;
   rgb[i]=6+(41+oxide*64+warm*149)*intensity+fleck;
   rgb[i+1]=14+(110+oxide*26+warm*12)*intensity+.77*fleck;
   rgb[i+2]=20+(111-oxide*31-warm*65)*intensity+.43*fleck;
   rgb[i+3]=255
  }
  plane.putImageData(frame,0,0);
  // Negative pockets and branching copper-flecked fibres interrupt the collarette.
  plane.setTransform(1/unit,0,0,1/unit,size/2,size/2);
  const pockets=(radius,angle,widen,reach,pigment,stroke)=>{
   const x=radius*C(angle),y=radius*S(angle);
   plane.save();plane.translate(x,y);plane.rotate(angle);
   const shell=new Path2D();shell.moveTo(0,0);
   shell.bezierCurveTo(3,-widen*.84,reach*.59,-widen,reach,0);
   shell.bezierCurveTo(.54*reach,.3*widen,.25*reach,widen,0,0);
   plane.fillStyle=pigment;plane.fill(shell);
   plane.lineWidth=1.2;plane.strokeStyle=stroke;plane.stroke(shell);
   plane.restore()
  };
  for(let i=0;i<99;i++){
   const [w,a,g,p,e]=dust[505+i],angle=T*a;
   const d=164+g*37+sin(17*angle)*14+sin(9*angle)*12;
   pockets(d,angle,2+17*w*w,9+p*57,'#0710176f','#eec38453');
   if(w>.55)pockets(d+4,angle-.015,2+7*g,4+37*p,'#082032bb','#f1c38d4a')
  }
  for(let i=0;i<812;i++){
   const [w,a,g,p,e]=dust[731+i],ang=T*a;
   const radius=143+w*171,turn=sin(21*ang)*.078;
   plane.save();plane.rotate(ang);
   plane.beginPath();plane.moveTo(radius,0);
   const x=radius+11+54*g;
   plane.bezierCurveTo(radius+7,turn*84,x-2,turn*112,x,turn*117+4*(e-.5));
   plane.lineWidth=.48+w*.85;
   plane.strokeStyle=rgba(w<.24?'#edaf4d':'#d1e2d5',p**2*.71);
   plane.stroke();
   if(p>.86){
    plane.fillStyle=w<.24?'#ffcd85be':'#eaf9e5c4';
    plane.beginPath();plane.arc(radius,0,.55+1.35*e,0,T);plane.fill()
   }
   plane.restore()
  }
  stroma=plate;return stroma
 }
 // The lamp is already mirrored in the wet iris. As the camera moves in,
 // the reflection stretches along the tracks and spills across the cornea.
 let cornea;
 function irisToRail(X,Y,zoom,angle,r,blink){
  const s=seconds;
  if(focus||s<=7.65)return;
  const reflection=ease(s,7.65,8.21),crossing=ease(s,8.04,8.98);
  const rush=ease(s,8.29,8.95),dawn=ease(s,8.55,9.18);
  const track=(1-ease(s,8.21,8.76));
  const x=(X+zoom*(73*C(angle)+53*S(angle))*(1-blink))*track;
  const y=(Y+zoom*(73*S(angle)-53*C(angle))*(1-blink))*track;
  const radius=r*zoom;
  const {width:w,height:h}=canvas;
  if(!cornea)cornea=document.createElement('canvas');
  if(cornea.width!==w||cornea.height!==h){cornea.width=w;cornea.height=h}
  const g=cornea.getContext('2d');
  g.setTransform(1,0,0,1,0,0);
  g.globalCompositeOperation='copy';g.drawImage(canvas,0,0);
  g.setTransform(world);
  g.globalCompositeOperation='destination-out';
  const lift=(a,b,rx,ry,alpha,turn=0)=>{
   if(alpha<=0)return;
   g.save();g.translate(a,b);g.rotate(turn);g.scale(rx,ry);
   const cut=g.createRadialGradient(0,0,.015,0,0,1);
   stops(cut,['#000','#000000f4','#00000091','#00000014','#00000000']);
   g.globalAlpha=sat(alpha);g.fillStyle=cut;g.fillRect(-1,-1,2,2);g.restore()
  };
  lift(x,y,radius*(.66+1.91*crossing),radius*(.62+.86*crossing),reflection*(.37+.68*crossing),-.31);
  lift(x,y+radius*.52,radius*(.28+.73*rush),radius*(.82+1.1*rush),ease(s,7.87,8.38)*.8,-.55);
  lift(x+radius*.07,y-radius*.09,radius*(1.27+3.1*rush),radius*(.46+1.65*rush),ease(s,8.17,8.77),.24);
  for(let i=0;i<16;i++){
   const [u,v,b,d]=dust[323+i];
   const a=u*T,distance=radius*(.38+.53*v);
   lift(x+distance*C(a),y+distance*S(a),radius*(.71+.58*b),radius*.29,d*crossing*.66,a)
  }
  const stretch=1+.48*(1-crossing)+.14*sin(PI*crossing);
  at(x,y,.13*(1-crossing),stretch,trainView);
  strokeFilm(cornea,1-dawn);
  const flare=sin(PI*ease(s,7.8,8.97));
  at(x,y,.036-.19*crossing,1,()=>{
   c.globalCompositeOperation='screen';
   wash(0,0,76+198*flare,23+5*flare,'#ffb968',.42);
   wash(0,0,168+264*flare,3.9,'#ffe89c',.76);
   wash(0,0,65+65*flare,52,'#ffc574',.4);
   glow(0,0,20+13*flare,.88);
   for(let n=0;n<4;n++){
    const [a,b,d]=dust[15+n];
    vapour(163*a-46-92*crossing,-62-196*b*crossing,126+279*d,80+101*b,.4,-.61)
   }
  },flare*.86);
  const speed=sin(PI*crossing);
  if(speed>0)at(x,y,.08*crossing,1,()=>{
   for(let n=0;n<112;n++){
    const [a,b,u,d,k]=dust[553+n],q=T*a+sin(t*.4+.31*b)*.11;
    const r=(151+380*b)*(1+1.13*crossing),length=(14+119*d)*speed;
    const X=r*C(q),Y=r*S(q),D=X+length*C(q),E=Y+length*S(q);
    const col=n%3?'#ffdaa0':'#d4efff';
    line(X,Y,D,E,grad(X,Y,D,E,col+'00',rgba(col,.43*k),col+'00'),.31+1.11*u);
    if(n%12===0)twine(X,Y,2.7*k+1,.76)
   }
  },speed);
 }
 function iris(){
  const enter=focus?1:ease(seconds,6.12,7.59);
  const approach=enter,blink=focus?.64:ease(seconds,7.15,8.38);
  const fall=focus?0:ease(seconds,7.78,9.26);
  const x=V*lerp(55-145*enter,0,fall),y=lerp(19-47*enter,0,fall);
  const scale=(.435+.535*enter+.024*S(t*2))/(1-.96*fall);
  sky('#091822','#24434d','#577980',331);sunpath(185,-73,720,.32,.84);
  moon(281*V,-252,79);cirrus(-283,-57*approach,false);
  for(let i=0;i<4;i++)ridge(4+i,5+i*39,164+35*i,'#132e30','#718985',147*approach*i);
  headland(613-221*approach,116,696,.71,1,.81);
  waterline(119,211,'#486665','#0b1c22',.12*blink);
  mistBank(-42,68,2380,-.25,.46);diffuse(0,.82,.19);
  at(x,y,-.19+.24*blink,scale,()=>{
   wash(98,18,594,527,'#bfcfa7',.36);
   wash(-61,386,828,135,'#0c221e',.83);
   const iris=new Path2D();iris.arc(0,0,389,0,T);
   pen(iris,null,0,'#0a212a');
   const r=104+21*approach+12*blink+16*S(t*4);
   clip(iris,()=>{
    c.drawImage(irisPigment(),-390,-390,780,780);
    const limbus=c.createRadialGradient(0,0,302,0,0,390);
    stops(limbus,['#071c2400','#0e2e3b15','#01131c45','#051a29b0','#071920ee','#30718277']);
    rect(-391,-391,782,782,limbus);
    // The landscape travels over the wet surface more slowly than the
    // fibres beneath it. Keep this reflection out of the central opening.
    at(-88+63*enter,178,-.16,1,()=>{
     for(let i=0;i<4;i++)ridge(13-i,36+i*44,239,'#071726','#4f7876',46*i*approach,.81);
     headland(219-69*enter,87,430,.68,1,.96);
     vapour(60,38,1180,142,.24,-.12)
    },.44);
    const collar=c.createRadialGradient(0,0,r,0,0,r+45);
    stops(collar,['#080a1bf4','#48221759','#a9601819','#b6905f00']);
    rect(-210,-210,420,420,collar);
    const flash=-.85+blink*.83;
    for(let i=0;i<124;i++){
     const [u,v,b,w]=dust[160+i],ang=3.53+1.73*u;
     const dist=157+197*b;
     const q=(.65+.34*C(t*2.2+w*17))*(.22+.78*v);
     dot(dist*C(ang),dist*S(ang),.57+2.17*v*v,rgba(i%3?'#fff3c8':'#ceffff',q));
    }
    at(-90+61*blink,-201,flash*.21,1,()=>wash(0,0,213,125,'#8bcfd4',.33));
   });
   // The gate lingers below the cornea. Its distant lights shear across
   // the water while the near reflection slips across the curved glass.
   at(0,0,0,r/128,()=>{
    const pupil=new Path2D();pupil.arc(0,0,128,0,T);
    const drift=1-blink,release=focus?1:1-ease(seconds,8.01,8.67);
    clip(pupil,()=>{
     rect(-130,-130,260,260,radial(-28,-29,171,'#264c69','#123452','#10273e','#071525','#040d1b'));
     const cx=73*drift*128/r,cy=-53*drift*128/r;
     at(0,0,0,1,()=>{
      wash(-39,-34,130,85,'#8fbfce',.4);
      wash(24,51,154,45,'#376e8f',.52);
      vapour(-16+38*blink,-22,319,71,.33,-.13);
      at(-27+24*drift,5,-.045,1,()=>{
       roof(-69+14*drift,-3,.126,'#0a1a2b');
       roof(133-29*drift,3,.101,'#071a2b')
      },.32);
      pen('M-141 16Q-37 9 10 13T140 12V130H-141Z',null,0,
       grad(0,7,0,121,'#38678783','#15344bdb','#081527d4','#2148668f'));
      for(let j=0;j<11;j++){
       const [a,b,h,d]=dust[762+j],X=(j<6?-97:106)+44*(a-.5)+21*drift;
       const Y=-1+b*12;
       wash(X,Y,13+16*h,9+9*h,'#ffad55',.63);
       wash(X,21+11*h,6,21+39*d,'#ffbd62',.61);
       dot(X,Y,.85+2.2*d*d,rgba('#ffe3aa',.45+.49*h))
      }
      wash(cx,cy,76,56,'#ffc07e',.42);
      wash(cx-9,37,13,54,'#ffcb7e',.56);
      for(let j=0;j<139;j++){
       const [a,b,d,v,f]=dust[1140+j],q=b*b;
       const X=(a-.5)*241,Y=14+q*96+1.16*S(6*t+19*b);
       const lit=abs(X-cx)<17||abs(X+80-22*drift)<13||abs(X-103)<10;
       const col=lit?'#ffdb9e':'#b4ebff';
       const alpha=(lit?.78:.38)*(.62+.38*C(5*t+73*f))*(1-q);
       const w=.62+8.6*d*d+q*8;
       ellipse(X,Y,w,.22+v*.86,null,0,0,T,.0016*X,rgba(col,alpha))
      }
     },release);
     rect(-129,-129,258,258,radial(0,0,129,'#03102400','#040d1700','#06162a1c','#03142762','#031021ad'));
     at(-12*blink,8*blink,-.07*blink,1,()=>{
      c.globalCompositeOperation='screen';
      wash(-47,-63,94,65,'#61bde6',.55);
      pen('M-101 -27C-92 -68 -42 -110 18 -95Q-9 -75 -16 -61C-55 -62 -77 -41 -101 -27Z',null,0,
       grad(-101,-27,9,-90,'#adfaff05','#cbefff75','#fafef7c2','#c9eafb58','#e3fcff00'));
      pen('M-87 -38Q-61 -68 -38 -68Q-69 -62 -87 -38',null,0,'#fcfff6e8');
      wash(-58,-65,27,16,'#e4ffff',.77);
      dot(-57,-66,3.1,'#fafffb');dot(-67,-59,1.85,'#ebfeff');
      wash(78,67,54,34,'#90ebff',.43);
      pen('M43 98Q89 81 107 21Q105 70 43 98Z',null,0,
       grad(43,91,103,21,'#c7edff0b','#d1faffb7','#f7ffff21'));
     },.89*release)
    })
   });
   ellipse(0,0,r,r,'#0a1b2acc',1.95);
   ellipse(0,0,r+2.6,r+2.6,'#efc6949b',1.13,.38,2.94);
   const px=73*(1-blink),py=-53*(1-blink);
   const gleam=focus?1:1-ease(seconds,7.68,8.24);
   at(px,py,0,1,()=>{
    glow(0,0,46+29*blink);shine(0,0,18.5);
    dot(-22,-13,3.1,'#ffeeccbf');dot(-26,-7,1.2,'#fdf0cacb')
   },gleam);
   // The curved highlights move in the opposite direction to the glint.
   at(-135+40*blink,-208,-.66,1,()=>{
    wash(0,0,114,54,'#abdfe5',.51);
    pen('M-124 27Q-18 -43 129 9Q53 -4 21 14Q-73 10 -124 27Z',null,0,
     grad(-126,0,129,0,'#e7fffb00','#dff7f776','#f8fffacc','#c0e6dc25','#b0c9be00'));
    ellipse(-4,107,199,116,'#fdfff5a5',1.7,4.37,4.81)
   },.81);
   ellipse(0,0,386,386,grad(0,202,207,324,'#cff6ff00','#c5f1f19e','#fcf3ccf0'),3.4,.24,2.65);
   vapour(124,288,1301,137,.22,-.18)
  });
  irisToRail(x,y,scale,-.19+.24*blink,104+21*approach+12*blink+16*S(t*4),blink)
 }
 // The illuminated side of the moon is modelled in relief. The warmer
 // surface uses the same spherical coordinates with convection instead of craters.
 const discs=[];
 function surfaceMap(warm){
  const key=warm?1:0;
  if(discs[key])return discs[key];
  const n=640,body=document.createElement('canvas');
  body.width=body.height=n;
  const g=body.getContext('2d'),im=g.createImageData(n,n);
  const values=new Float32Array(65536);
  for(let i=0;i<values.length;i++)values[i]=noise(i+7181);
  const v=(x,y)=>values[((y&255)<<8)+(x&255)];
  function field(x,y){
   const i=Math.floor(x),j=Math.floor(y),sx=ease(x-i),sy=ease(y-j);
   return lerp(lerp(v(i,j),v(i+1,j),sx),lerp(v(i,j+1),v(i+1,j+1),sx),sy)
  }
  for(let iy=0;iy<n;iy++)for(let ix=0;ix<n;ix++){
   const x=ix*2/n-1,y=iy*2/n-1,L=x*x+y*y;
   if(L>1)continue;
   const z=sqrt(1-L),o=(iy*n+ix)*4;
   const u=x/(.7+.38*z),v=y/(.7+.38*z);
   let cloud=0,step=.55;
   for(let f=3;f<360;f*=2){
    cloud+=step*field(u*f+11,v*f+38);step*=.51
   }
   let m=field(u*112+cloud*21,v*102+y*8);
   const l=warm?.71+.15*z+.48*(cloud-.5)+.25*(m-.5):
     .54+.32*z-.21*x-.12*y+.36*(cloud-.5)-.30*ease(cloud,.55,.76)+.15*(m-.5);
   im.data[o]=warm?266:223*l;
   im.data[o+1]=warm?223*l:253*l+10;
   im.data[o+2]=warm?169*l*l:232*l+58;
   im.data[o+3]=255*sat((1-L)*n/4)
  }
  g.putImageData(im,0,0);
  g.globalCompositeOperation='source-atop';
  if(!warm)for(let i=0;i<1560;i++){
   const a=noise(i+698)*T,d=sqrt(noise(i+3251)),x=(1+d*C(a))*n/2,y=(1+d*S(a))*n/2;
   const r=.38+noise(i+466)**7*(i<36?37:12);
   g.beginPath();g.ellipse(x,y,r*sqrt(1-d*d)+.14,r,a,0,T);
   const f=g.createLinearGradient(x-r,y-r,x+r,y+r);
   stops(f,['#e4f5fa8c','#18365058','#89a3b02f','#fafbf960','#1a304b54']);
   g.fillStyle=f;g.fill()
  }
  return discs[key]=body
 }
 function celestial(x,y,r,warm,alpha=1,flat=1){
  at(x,y,0,r,()=>{
   c.scale(1,flat);
   const col=warm?'#ffaf54':'#93dfff';
   wash(0,0,2.91,2.85,col,.61);wash(0,0,1.37,1.39,col,.54);
   if(warm)for(let i=0;i<73;i++){
    const a=i*T/73+.012*t,k=.04+.046*noise(i+83);
    const p=curve(18,u=>{const q=a+u*.132,r=.976+k*sin(u*PI)*(1+.21*sin(i+t*2+u*14));return [r*C(q),r*S(q)]});
    pen(p,rgba('#ffdd85',.32+.53*noise(i)),.004+noise(i+71)*.009)
   }
   c.drawImage(surfaceMap(warm),-1,-1,2,2);
   ellipse(0,0,.999,.999,warm?'#ffe294':'#e4faff',.011);
   ellipse(0,0,.976,.976,'#fff9ddbb',.009,3.24,4.7)
  },alpha)
 }

 // Enamel on the turning rim. A shallow relief shifts from silver to brass.
 function enamels(){
  for(let n=0;n<110;n++){
   const a=PI*n/110,b=PI*(n+1)/110,m=(a+b)*.5;
   const x=228*C(m),y=70*S(m),w=6.1*S(m);
   if(w<.4)continue;
   at(x,y,Math.atan2(-.307*C(m),S(m)),1,()=>{
    const jewel=n%5===0;
    ellipse(0,0,w*.37,jewel?1.44:.93,'#ffeab98f',.34,0,T,0,jewel?'#254953':'#733f21');
    if(jewel)dot(-.35,-.49,.59,'#fffbe5')
   })
  }
  for(let j=0;j<13;j++){
   const angle=.27+.216*j,x=201*C(angle),y=64*S(angle)+19;
   at(x,y,-.45*C(angle),.5+.56*S(angle),()=>{
    const tint=grad(-12,0,12,0,'#eece8e99','#fef2c777','#b688537d');
    for(let d of [-1,1])side(d,()=>{
     pen('M0 7Q-2 -9 0 -12Q12 -1 0 7Q3 0 14 -5Q11 7 0 7',tint,.63,'#ddc59217');
     pen('M0 7Q11 9 16 0M1 7Q12 3 11 -2','#ebbc7687',.59)
    });
    dot(0,2,1.23,'#eadcb6');
   })
  }
 }

 // The reflected lights are sampled through one moving surface. Short gravity
 // waves meet at the centre and break into capillary glints as the heat rises.
 let wetField;
 function reflectionField(){
  const w=830,h=258;
  if(!wetField){
   const plate=document.createElement('canvas');plate.width=w;plate.height=h;
   const g=plate.getContext('2d'),im=g.createImageData(w,h);
   const sources=[false,true].map(warm=>{
    const p=surfaceMap(warm);
    return {n:p.width,tex:p.getContext('2d').getImageData(0,0,p.width,p.height).data}
   });
   wetField={g,im,plate,sources,w,h}
  }
  return wetField
 }
 function teaReflections(distance,release,clock){
  const {g,im,plate,sources,w,h}=reflectionField(),out=im.data;
  const time=clock-14,phase=time*7.2,merge=ease(clock,14.79,15.44);
  const spread=1+merge*1.1+release*2.1,life=1-ease(release,.03,.79);
  const radius=47-12*merge,rh=29-10*merge;
  const drift=sin(phase*.57)*6,split=5+7*merge;
  for(let j=0;j<h;j++){
   const y=(j+.5)*132/h-66;
   const edge=202*sqrt(max(0,1-y*y/4356));
   const wake=1.23*S(y*1.47+phase*.82)+.92*C(y*.71-phase*.46)+.79*S(y*3.68-phase*1.39);
   const bank=4.25*C(.42*y+phase*.52)+2.9*S(.63*y-.8*phase);
   for(let i=0;i<w;i++){
    const index=(j*w+i)*4,x=(i+.5)*410/w-205;
    if(abs(x)>edge){out[index+3]=0;continue}
    const xL=x+distance-drift,xR=x-distance-drift;
    const yL=y+split,yR=y-split;
    const dl=sqrt(xL*xL+8.4*yL*yL),dr=sqrt(xR*xR+8.4*yR*yR);
    const a=sin(dl*.128-phase),b=sin(dr*.156-phase*1.126+.71);
    const broad=a/(1+dl*.012)+b/(1+dr*.012);
    const fine=sin(x*.137+y*1.08-phase*.82+2.43*broad);
    const wave=sin(1.34*y+1.2*fine+2.7*broad+phase*.67);
    const sx=x+spread*(.69*bank+.68*wake+2.1*wave+6*broad);
    const sy=y+spread*(2.44*broad+.95*fine+.54*wave+.39*wake);
    let R=0,G=0,B=0,weight=0;
    for(let body=0;body<2;body++){
     const sign=body*2-1;
     const u=(sx-sign*distance-drift)/radius,v=(sy-sign*split)/rh;
     const l=u*u+v*v;
     if(l>2.15)continue;
     const norm=l>.968?sqrt(.965/l):1;
     const {n,tex}=sources[body];
     const o=4*((((v*norm+1)*.5*n)|0)*n+(((u*norm+1)*.5*n)|0));
     const attenuation=1-ease(l,.83,1.08+.31*merge);
     const pool=.28*max(0,1-l*.53);
     const brightness=(.88+.15*fine+.19*wave+.08*wake+.13*broad);
     const transparency=sat(attenuation*brightness+pool);
     R+=(tex[o]-.08*(1-body)*255)*transparency;
     G+=tex[o+1]*transparency;B+=tex[o+2]*transparency;
     weight+=transparency
    }
    const crest=ease(fine+.58*wave+.28*wake,1.06,1.82);
    const temp=ease(x+32*broad,-48,48);
    const glints=crest*(.38+min(.36,abs(broad)))*ease(edge-abs(x),0,30);
    const sum=weight+glints,inv=1/max(.01,sum);
    out[index]=(R+glints*(174+81*temp))*inv;
    out[index+1]=(G+glints*(236-35*temp))*inv;
    out[index+2]=(B+glints*(255-118*temp))*inv;
    out[index+3]=255*sat(sum)*(.18+.82*life)*ease(edge-abs(x),0,17)
   }
  }
  g.putImageData(im,0,0);c.drawImage(plate,-205,-63,410,132)
 }
 function porcelain(k,progress,lift,s){
  const glint='#ffdf9f';
  const cup='M-229 -1C-210 55 -152 89 -78 103L-71 117Q0 132 71 117L78 103C152 89 210 55 229 -1Z';
  wash(0,114,322,35,'#050a14',1);
  wash(-95,118,170,14,'#8ccaf6',.34);wash(89,118,165,14,'#f3ac4e',.37);
  pen(cup,'#ccac74',1.28,grad(-231,13,229,22,'#486981','#9ccada','#2c5063','#0d2135','#0e1c2b','#523e31','#bc8645','#502d21'));
  clip(cup,()=>{
   const lower='M-226 19Q-168 127 0 121Q172 120 226 19V130H-226Z';
   pen(lower,null,0,'#071217ad');
   for(let i=-13;i<=13;i++){
    const a=i/14,b=(i+.88)/14;
    const x=a*221,X=b*221;
    const d=new Path2D();d.moveTo(x,0);d.quadraticCurveTo(x*.91,64,a*93,109);d.lineTo(b*93,109);d.quadraticCurveTo(X*.91,64,X,0);
    pen(d,'#ecd8b13d',.52,grad(x*.77,80,X*.77,80,'#0506151e','#05061535','#fffedd24','#f0d59600'));
   }
   for(let i=0;i<460;i++){
    const [a,b,u,v]=dust[i],x=a*456-228,y=b*118;
    dot(x,y,.14+u**5*.82,rgba(v>.55?'#ffecd0':'#0c0d1b',.32*u))
   }
   pen('M-207 42C-107 115 111 115 207 42',foil,1.65);
   pen('M-210 36C-117 108 118 108 210 36',gold,.69);
   rect(-85,104,170,26,grad(-81,0,81,0,'#475868','#829197','#1a242a','#0a1e28','#b98139'));
   ellipse(0,105,79,8,gold,1.83,0,PI);
   ellipse(0,110,77,9,'#221814',3.3,0,PI);
  });
  ellipse(0,0,230,72,gold,2.04,0,T,0,grad(0,-72,0,72,'#112940','#cbdef0','#041826','#571e12','#dda15a'));
  ellipse(0,-.7,226,69,foil,1.23,0,T,0,grad(-171,-59,179,32,'#082237','#357496','#23425e','#433224','#9d4e19','#371f20'));
  const pool=new Path2D();pool.ellipse(0,2,221,65,0,0,T);
  clip(pool,()=>{
   const mingling=ease(s,14.91,15.42);
   const long=1-ease(lift,.1,.91),a=(s-14)*6.4;
   for(let side of [-1,1]){
    const heat=side>0;
    const d=side*progress+6*sin((s-14)*7.2*.57),z=3+side*(5+mingling*7);
    const col=heat?'#ff962f':'#58c3ff';
    wash(d,z,119+64*mingling,77,col,.49+.43*long);
    wash(d,z,59,46,heat?'#ffbc58':'#a2e2ff',.36*long);
   }
   teaReflections(progress,lift,s);
   // Open, eccentric crests replace the former pair of concentric ring sets.
   for(let i=0;i<72;i++){
    const [v,h,b,d,f]=dust[673+i],side=i%2?1:-1;
    const age=(v+(s-12)*(.42+.17*h))%1;
    const reach=18+age*(114+74*b);
    const cx=side*lerp(progress,93,age*.45);
    const span=.42+1.65*f;
    const path=curve(25,z=>{
     const ph=z*span+d*T+.2*S(a*.54+v*T);
     const x=cx+reach*C(ph);
     const y=3+reach*S(ph)*.316+side*(6+5*mingling)+1.14*S(ph*7+b+a*.6);
     const drift=2.67*S(x*.044+.41*y+a*.34);
     return [x+drift,y+.25*drift+.48*S(x*.31+a)]
    });
    const light=(.21+.63*h)*S(age*PI)**1.2;
    pen(path,rgba(side>0?'#371a11':'#042133',light*.48),.73+1.25*b);
    c.save();c.translate(0,-.83);pen(path,rgba(side>0?'#ffdd8a':'#d3fbff',light),.24+.53*b);c.restore()
   }
   if(mingling>0){
    const glow=.84*S(PI*ease(s,14.92,15.88));
    wash(-3,-2,106,38,'#fff4d2',glow);
    wash(0,0,41,15,'#fffacc',glow);
    for(let i=0;i<3;i++){
     const u=ease(s,15.08+i*.086,15.96+i*.086);
     const radius=214*u;
     if(u>0&&u<1)ellipse(0,3,radius,radius*.298,rgba('#fff4c9',.68*S(PI*u)),.97)
    }
   }
   for(let i=0;i<156;i++){
    const [a,b,v]=dust[i+230],r=.81+.17*b,ang=a*T;
    const x=214*r*C(ang),y=64*r*S(ang)+1;
    twine(x,y,.19+1.73*v*v,.82)
   }
  });
  ellipse(0,-1,230,72,grad(-229,0,229,0,'#d8f9ff','#7eacb1','#ecdbab','#ffcd75'),2.86,0,PI);
  ellipse(0,3,224,65,'#fff4d988',.73,0,PI);
  enamels();
  for(let s of [-1,1]){
   const x=s*170;
   wash(x,49,54,7,s<0?'#b8f1ff':glint,.69);
   shine(x,48,6)
  }
 }

 // The limb condenses in tiny tongues of mist. The upper edge forms first,
 // with the lower third still scattered through the rising vapour.
 let veilPlate;
 function condense(x,y,r,heat,s,alpha){
  const age=focus?1:ease(s,heat?15.48:15.39,heat?16.03:16.13);
  if(age<=0||alpha<=0)return;
  if(age===1){
   c.drawImage(surfaceMap(heat),x-r,y-r,r*2,r*2);
   ellipse(x,y,r-.53,r-.53,heat?'#fff4aadb':'#e4faffdb',.92,3.32,5.31);
   return
  }
  const n=356;
  if(!veilPlate){
   const plate=document.createElement('canvas');plate.width=plate.height=n;
   const g=plate.getContext('2d'),im=g.createImageData(n,n);
   veilPlate={plate,g,im}
  }
  const {plate,g,im}=veilPlate,{tex,n:N}=reflectionField().sources[heat?1:0];
  const p=im.data;
  const fx=heat?2.9:1.4;
  for(let j=0;j<n;j++){
   const v=3.2*(j+.5)/n-1.6;
   const stream=sin(7.32*v+3.2*s)+.36*sin(19.1*v-3.2*s);
   for(let i=0;i<n;i++){
    const u=3.2*(i+.5)/n-1.6,o=4*(i+j*n);
    const vortex=sin(6*u+3*v+fx+2.8*s+stream);
    const tendril=sin(17*v+1.7*vortex-6.2*u-3*s);
    const fuzz=cos(41*v+15*u-7*s+2.5*tendril+2*vortex);
    const eddy=vortex+.48*tendril+.23*fuzz;
    const q=ease(age-.105*eddy,.01+.1*v,.69+.15*v);
    const flow=(1-q)*.68;
    const U=u+.197*flow*(eddy+stream);
    const W=v-.53*(1-q)+.113*flow*(eddy-stream);
    const l=U*U+W*W;
    if(l>=1||!q){p[o+3]=0;continue}
    const a=4*((((W+1)*.5*N)|0)*N+(((U+1)*.5*N)|0));
    p[o]=tex[a];p[o+1]=tex[a+1];p[o+2]=tex[a+2];
    p[o+3]=255*q*ease(1-l,0,.035+.92*flow)*sat(1-flow*.48+.43*eddy*flow)
   }
  }
  g.putImageData(im,0,0);
  at(x,y,0,r,()=>{
   c.drawImage(plate,-1.6,-1.6,3.2,3.2);
   ellipse(0,0,.995,.995,rgba(heat?'#fff4aa':'#e4faff',.87*age**4),.009,3.32,5.31);
  },alpha)
 }
 function twinPath(x,y,k,angle,back,advance){
  const s=focus?14.94:seconds;
  const lift=focus?0:ease(s,15.12,16.29);
  const distance=52+39*ease(s,14.12,14.82)-82*ease(s,14.86,15.5);
  if(focus||s<16.6)at(x,y,angle,k,()=>porcelain(k,distance,lift,s));
  for(let sign of [-1,1]){
   const heat=sign>0;
   const ox=x+(sign*distance+6*S((s-14)*4.104))*k,oy=min(y,233)+sign*distance*k*S(angle)+k*(3+sign*9);
   const X=V*(heat?239:-214),Y=heat?-154:-98;
   const col=heat?'#ffb248':'#7ac6ff',pearl=heat?'#ffe6ae':'#cef5ff';
   const steam=focus?.6:ease(s,14.59,15.08)*(1-ease(s,15.72,16.25));
   if(steam>0){
    // The two plumes shear across the same hot centre, then part in the wind.
    at(0,0,0,1,()=>{
     const front=focus?.97:.11+.89*ease(s,14.97,15.82);
     for(let i=0;i<580;i++){
      const [a,b,h,d,w]=dust[i+(heat?593:13)];
      const spread=b-.5,width=h-.5;
      const v=(a+.49*(s-14))%1,u=(v**.79)*front,swirl=S(u*PI);
      const wing=u*u*(3-2*u);
      const cx=lerp(ox,X,wing)+V*swirl*(39*C(7*u+2*s)-sign*19);
      const cy=lerp(oy,Y,u);
      const px=cx+(75+171*u)*spread+swirl*(59*C(8*u+w*3+s*4)+63*width);
      const py=cy+(21+115*u)*width+swirl*31*S(12*u+sign*1.77+3*s+2*b);
      const strength=S(v*PI)**.72;
      if(i<81){
       wash(px,py,32+71*d,36+56*b,heat?col:'#5cbaff',strength*(heat?.23:.4));
       if(i%7===0)vapour(px,py,113+136*d,63+113*h,.39*strength,-.76*sign+width*.44)
      }
      const f=(.38+.61*sin(s*7+14*w+17*u)**2)*strength;
      const radius=.63+d**3*2.67;
      ellipse(px,py,radius*(1+1.98*w),radius*.58,null,0,0,T,.18*width,rgba(pearl,f));
      if(d>.91)wash(px,py,16,12,pearl,.88*f)
     }
    },steam)
   }
  }
 }

 // The carved window belongs to the foreground pavilion. Through its open
 // lattice there is still sky, so it can lift away as the reflections rise.
 function lintel(){
  const base=-359;
  const grain=grad(0,-595,0,base,'#0c161e','#513421','#1a1920','#352420','#181218');
  rect(-1690,-1250,3380,624,grain);
  for(let i=-22;i<=22;i++){
   at(76*i,base,0,1,()=>{
    const r=37;
    for(let j=-2;j<=2;j++){
     const x=j*15;
     pen('M'+x+' -431L'+x+' -279','#ad7e526b',1.38);
    }
    const panel='M-38 -273V-21H38V-273ZM-38 -127L0 -164L38 -127L0 -90ZM0 -164V-247M0 -90V-43M-38 -219L0 -184L38 -219M-38 -68L0 -34L38 -68';
    pen(panel,'#171922',7);pen(panel,'#936846',2.53);pen(panel,'#ffe7aaac',.82);
    for(let u of [-127,-221,-73]){
     at(0,u,0,u===-127?1:.6,()=>{
      for(let m=0;m<4;m++)at(0,0,m*PI*.5,1,()=>{
       pen('M0 -3Q-10 -10 0 -20Q10 -10 0 -3','#e6b574',1.1,'#66412c');
       dot(0,-13,2.1,'#cf9453')
      });
      dot(0,0,3.6,'#ffe1a4')
     })
    }
    if(i%3===1||i%3===-2)tassel(0,-41,.61,.11*sin(2*t+i))
   })
  }
  for(let y of [-629,-390]){
   rect(-1690,y,3380,27,grad(0,y,0,y+27,'#11181f','#98633a','#36242a','#161220','#9e6c43'));
   line(-1600,y+4,1600,y+4,'#f7da95',1.57);
   line(-1600,y+23,1600,y+23,'#eab577',1.21)
  }
 }
 function tableInlay(y){
  const wave=curve(116,u=>[u*3220-1610,y+97+3*S(119*u)]);
  pen(wave,'#fae39d6e',.72);
  for(let i=-18;i<=18;i++)at(91*i,y+138,0,1,()=>{
   c.scale(1,.61);
   for(let d of [-1,1])side(d,()=>{
    pen('M0 10C-9 -8 8 -30 25 -26Q20 -8 0 10Q28 -13 42 0Q38 11 0 10Q33 10 28 22Q16 27 0 10',i%3?'#dfc49460':'#dce0c770',.98,'#e29c5716');
    pen('M0 11Q0 -6 22 -24M0 10Q23 7 39 1','#dfbd727a',.79)
   });
   twine(0,6,3,.76)
  });
  for(let d of [-1,1])wash(d*152,y+49,182,118,d<0?'#719bd3':'#d88535',.27);
  for(let i of [104,109,163,167,192])line(-1570,y+i,1570,y+i,'#e6b46869',i===163?2.61:.91)
 }
 function afterimage(){
  const back=dash(31.46,33.85,2.96),night=slide(32.5,34.07);
  const focalX=V*(-236+236*back),focalY=-20+(focus?153:251)*back+951*ease(seconds,16.03,16.86);
  const advance=focus?0:ease(seconds,16.02,17.28);
  inversion(back);
  rect(-1720,-1280,3440,2630,rgba('#151b27',.09));
  at(0,0,0,1+1.6*advance,()=>{
   for(let s of [-1,1])side(s,()=>{
    let x=V*680+446*(1-back);
    for(let i=0;i<7;i++){
     rect(x-37+i*29,-950,14,1900,grad(0,-524,0,421,'#080921','#482d42','#130d22'));
     line(x-36+i*29,-900,x-36+i*29,850,gold,.93)
    }
    for(let i=0;i<2;i++)tassel(x-109-i*61,-612+i*73,2.51-i,.054*S(t+i+s))
   });
   lintel();
  });
  if(advance<.8){ at(0,0,0,1+advance,()=>{canopy(-928,-520,.27,1.09,.42,true);canopy(926,-447,1.76,1.11,2,true)},1-ease(advance,0,.8)) }
  const k=(4.01-(focus?2.76:2.92)*back+.11*sin(t*.71))*(portrait&&!focus?.76+.24*back:1);
  const y=focalY+111*k;
  across(grad(0,y,0,y+271,'#744339','#392334','#0a0b1d'),y);
  for(let n=0;n<55;n++){
   const [u,v,d,b]=dust[n+19],x=(u-.5)*2780,h=y+259*v*v;
   line(x,h,x+185*d+12,h,rgba('#f6af68',.33*b),.41+b)
  }
  tableInlay(y);
  const x=focalX+219*V*(1-back);
  twinPath(x,focalY,k,.11*(1-back),back,advance);
 }

 let seconds=0,miniatures=[];
 const slots=makeCrossing.poses;
 function spot(pos,w,h){
  const [x,y,z,u,v,k,limit,wide]=pos;
  return w/h<=1.1?[u*w/100,v*h/100,min(k*h,limit*w)/100]:[x*w/100,y*h/100,min(z*h,wide*w)/100]
 }
 // The sea and its nine silvered surfaces share the layout of the live controls.
 function salon(){
  const w=canvas.width,h=canvas.height,narrow=w/h<=1.1;
  const scale=narrow?w/828:h/900,W=w/scale,D=h/scale;
  const water=D*(narrow?.296:.328),center=W*.5;
  const anchors=slots.map(pos=>spot(pos,W,D));
  const [,heart,hero]=anchors[8];
  const source=heart+hero*.26,feet=heart+hero*.5;
  const amber='#ffbe6a',pearl='#c1dfff',tint='#809fc3';
  c.save();c.setTransform(scale,0,0,scale,0,0);
  c.lineJoin='round';c.lineCap='round';
  rect(0,0,W,D,grad(0,0,0,water,'#040914','#0c1729','#203047','#637b92'));
  wash(center,water,W*.31,water,'#a5b8d8',.37);
  at(center,water,-.48,1,()=>{
   vapour(34,-70,W*1.72,D*.32,.18,.08);
   vapour(121,-91,W*1.49,D*.27,.17,-.1);
   wash(0,-113,W*.6,99,'#839ab8',.39)
  });
  for(let i=0;i<576;i++){
   const [u,v,a,b,d]=dust[i],x=u*W,y=v*water;
   const col=i%6?pearl:amber;
   dot(x,y,.28+1.14*b**4,rgba(col,(.05+.78*d)*(1-v*.6)));
   if(a>.94)wash(x,y,b*18+4,b*18+4,col,d*.4)
  }
  for(let n=0;n<3;n++){
   at(center,water-14+n*7,0,1,()=>{
    c.scale(W/1570,water/304);
    ridge(9+n,0,[141,97,67][n],['#2b3850','#192433','#080f22'][n],['#7897b7','#4c6684','#15294d'][n],112-n*29,.58+n*.15)
   })
  }
  wash(center,water-45,W*.298,141,'#dfbaa0',.63);
  wash(center,water-9,W*.159,91,'#ffbf7a',.64);
  for(let i=0;i<221;i++){
   const [u,v,a,b,d]=dust[i+67],x=W*(.5+.51*sin(7.4*u)),y=water-5-v*11-12*sin(u*31)**2;
   if(d<.56)continue;
   dot(x,y,.45+.61*b,rgba(amber,.17+.69*a));wash(x,y,4+a*16,2+b*3,amber,.22*d)
  }
  // The horizon is reflected in strips, with progressively longer ripples near the viewer.
  const sky=document.createElement('canvas');sky.width=w;sky.height=Math.ceil(scale*water);
  sky.getContext('2d').drawImage(c.canvas,0,0);
  rect(0,water,W,D-water,grad(0,water,0,D,'#1e293d','#0c1728','#090e1e','#081222','#050812'));
  c.save();
  for(let y=0;y<water*1.23;){
   const u=y/(water*1.23),dy=1+u*(2.5+1.6*C(y*.13)),b=(1+u*15)*(sin(y*2.38)+.83*sin(y*.21)+.69*C(y*.058));
   c.globalAlpha=.35*(1-u)**1.38;
   c.drawImage(sky,0,max(0,sky.height*(1-u)-3*scale),w,3*scale,b-20,y+water,W+40,dy+1);
   y+=dy
  }
  c.restore();
  vapour(center,water,W*1.6,119,.33,-.021);
  wash(center,water,660,5,'#dce1dd',.31);
  wash(center,source,hero*1.18,hero*1.48,'#afc6e1',.24);
  wash(center,source,hero*.76,hero*.94,'#ffa23b',.58);
  for(let i=0;i<52;i++){
   const [u,v,b,d]=dust[i+975],x=(u-.5)*W;
   at(center,source,Math.atan2(x,(water-source)-307*v),1,()=>{
    wash(0,-b*218,5+34*v,152+339*b,d>.4?pearl:amber,.015+.093*d)
   });
   const g=center+x,y=water+d*69;
   wash(g,y+89,v*18+3,91+b*234,d>.78?amber:tint,.028+.16*v)
  }
  for(let i=0;i<3480;i++){
   const [u,v,b,d,k]=dust[i%1783],rv=i>=1783;
   const x=W*(rv?1-u:u),z=rv?1-v:v,y=lerp(water,D,z*z);
   const l=(2+74*b*b)*(.32+z);
   const spark=exp(-(((x-center)/(hero*(.12+z*.52)))**2));
   const hue=rv?'#020718':spark>.25&&b>.27?amber:k>.45?tint:pearl;
   const a=rv?.22:(.045+.16*d+.49*spark*k*k)*(1-.54*z);
   const g=grad(x,y,x+l,y,rgba(hue,0),rgba(hue,a),rgba(hue,0));
   pen(curve(5,q=>[x+l*q,y+sin(q*5+k*7)*z*1.36]),g,.51+(z+.17)*2.45*k)
  }
  for(let i=0;i<67;i++){
   const [u,v,b,d,k]=dust[241+i],x=u*W,y=water+(D-water)*v,r=7+v*b*59;
   ellipse(x,y,r,r*.148,rgba(pearl,.13*d),.82);
   ellipse(x,y,r*.82,r*.127,rgba(k>.5?amber:pearl,.27*d),.86,.55,2.64);
   if(b>.76)wash(x,y,r*1.63,r*.12,tint,.23)
  }
  // Scattered caustics turn the last stepping stones into eight tributaries.
  for(let branch=0;branch<9;branch++){
   const [X,Y,Z]=anchors[branch];
   const close=branch===8,end=close?D*1.12:Y+Z*.5;
   const count=close?37:23,sign=branch%2?1:-1;
   const locus=q=>{
    const w=sin(PI*q);
    const x=close?center+W*.093*sin(q*5.46-.32)*w:
     lerp(center,X,ease(q))+w*.043*W*sin(5.24*q+branch);
    const y=lerp(feet,end,q)+w*(close?0:sign*D*.043*cos(4.32*q+branch));
    return [x,y]
   };
   const hue=branch%3?pearl:amber;
   pen(curve(70,locus),rgba(hue,.13),1.32);
   for(let i=0;i<count;i++){
    const [u,v,b,d,k]=dust[branch*71+i+211],q=(i+.92*u)/count;
    const [x,y]=locus(q),s=close?1.33+2.2*q:1.37;
    const len=(.8+10*b)*s,depth=(.81+5*d)*s,xx=x+(v-.5)*41*s,yy=y+(k-.5)*13*s;
    at(xx,yy,.38*(u-.5),1,()=>{
     quad([[-len,0],[len*.14,-depth],[len,-depth*.3],[len*k,depth],[len*(v-.93),depth*.86]],
      rgba(hue,.27),grad(-len,-depth,len,depth,'#fef2cdbd','#9bbaca3f','#7689a528','#e7f4ffc4'),.54);
     if(k>.75)wash(-len,0,len*4,len,hue,.41)
    },(.36+.58*b)*(close?.96:.94))
   }
  }
  for(let i=0;i<420;i++){
   const [u,v,b,d,k]=dust[i+1204],x=W*u,y=D*(.12+.84*v);
   const hue=b>.4?pearl:amber;
   if(b<.09||b>.91)wash(x,y,7+24*k,7+24*k,hue,.21*d);
   dot(x,y,.43+1.53*k**4,rgba(hue,d*.53));
   if(k>.91)wash(x,y,4+k*5,2+k*8,hue,d*.48)
  }
  // Each mirror has its own cut, a shadow in the water and two reflected light sources.
  const order=anchors.map((p,i)=>i).sort((a,b)=>anchors[a][1]-anchors[b][1]);
  for(const i of order){
   const [x,y,z]=anchors[i],large=i===8;
   const value=large?1.68:1;
   const width=min(z*(large?.734:.907),W*(narrow?(large?.29:.226):large?.193:.133));
   const base=y+z*.5;
   wash(x,y+z*.12,z*.69,z*.88,large?amber:tint,large?.68:.21);
   wash(x,base+width*.051,width*.79,width*.18,'#020816',.93);
   wash(x,base+width*.129,width*.56,width*.23,i%2?amber:pearl,.21*value);
   wash(x,base+width*.155,width*.22,width*.52,pearl,.16);
   const pigment=['#f4e7d8','#7ba994','#ecbe7b','#a3c4d8','#f69b53','#f5ae54','#8cd4db','#ffc792','#ffc67b'][i];
   wash(x,base+width*.225,width*.29,width*.35,pigment,.18);
   wash(x,base+width*.162,width*.56,width*.03,pigment,.25);
   for(let n=0;n<121;n++){
    const [a,b,d,k,l]=dust[i*79+n],v=b**1.55;
    const rx=x+width*((a-.5)*.67+v*.041*S(b*108));
    const ry=base+width*(.054+.426*v);
    line(rx,ry,rx+width*(.007+d*.096),ry+.62*k,rgba(k>.56?pearl:pigment,(1-v)*l*.41),.91+1.6*b)
   }
   at(x,base,.042*sin(i*4.61+.7),width/200,()=>{
    const al=7*C(i*4.9),ar=11*S(i*8.3);
    const glass=[[-102,-2],[-62+al,-15],[18+ar,-17],[87+ar,-9],[99,1],[49+al,12],[-31+ar,13],[-83,6]];
    const rim=grad(-99,-7,98,8,'#e4f4ff','#47659b','#fbe4c1','#9ebce3','#ffca74','#faf5e6');
    const thickness=large?4:5.4;
    wash(0,0,148,29,'#baddff',.46);
    for(let j=4;j<8;j++){
     const p=glass[j],q=glass[(j+1)%8],to=([x,y])=>[x*.97,y+thickness];
     quad([p,q,to(q),to(p)],'#b4d1e88a',grad(p[0],0,q[0],1,'#9aaccb','#1c3350',j%2?'#6d7a8d':'#bc9061','#233753','#e8efff'),.53)
    }
    quad(glass,rim,grad(-88,5,85,-14,'#47617c','#bed3e2db','#496389a9','#152844f0','#4f6279db','#efc587cf','#7889a7'),1);
    for(let j=0;j<8;j++){
     const P=glass[j],Q=glass[(j+1)%8];
     quad([P,Q,[al-9,2]],'#edf7ff39',grad(...P,al,5,j%2?'#cbe1ff88':'#030d21ac','#10264a16'),.68)
    }
    wash(0,-4,81,16,'#040a21',.92);
    for(let n=0;n<83;n++){
     const [u,v,d,k]=dust[i*100+n+163],X=(u-.5)*169,Y=(v-.52)*(22-.11*abs(X));
     dot(X,Y,k*.82+.26,rgba(u>.5?amber:pearl,d*.78))
    }
    line(-65,1,69,1,grad(-65,0,69,0,'#daeeff00','#fffade','#ffefd5','#ffb35900'),1.7);
    wash(0,1,84,4,'#ffcf84',.69);
    wash(-70,-1,36,6,pearl,.73);wash(71,-3,36,15,'#ff9839',.85);
    shine(49+al,12,5.3+value,amber);wash(44,10,47,2.5,amber,.78);
    wash(-102,-2,13,9,pearl,.84);dot(-102,-2,1.42,'#f9faff')
   })
  }
  rect(0,D*.75,W,D*.25,grad(0,D*.75,0,D,'#03091500','#02081687'));
  // Keep the blue of the distant shore quiet and let the amber stay local.
  rect(0,0,W,D,grad(0,0,0,D,'#090d19a0','#10162a41','#0d142915','#080d193d'));
  c.restore()
 }
 // A low, warm reflection originates under the collector, distinct from the cold skylight.
 function afterglow(amount=1){
  const w=canvas.width,h=canvas.height,k=min(w/828,h/900);
  c.save();c.resetTransform();c.scale(k,k);
  const [x,y,z]=spot(slots[8],w/k,h/k),u=y+z*.48;
  c.globalAlpha=amount;
  wash(x-.04*z,u-.19*z,z*.69,z*.68,'#e99a47',.34);
  wash(x,u,z*.67,z*.096,'#ffac4f',.35);
  for(let i=0;i<9;i++){
   const [a,b,d]=spot(slots[i],w/k,h/k);
   const span=min(d*(i===8?.734:.907),w/k*(w/h<=1.1?(i===8?.29:.226):i===8?.193:.133));
   const xx=a+span*.284,yy=b+d*.5+span*.035;
   wash(xx,yy,span*.24,span*.074,'#f99735',.56);
   wash(xx,yy,span*.28,span*.008,'#ffd282',.82);
   dot(xx,yy,span*.007,'#ffe7aa')
  }
  c.restore()
 }
 let room;
 function release(s){
  const w=canvas.width,h=canvas.height;
  if(!room||room.width!==w||room.height!==h){
   room=document.createElement('canvas');room.width=w;room.height=h;
   const prev=c;c=room.getContext('2d',{alpha:false});salon();c=prev
  }
  const a=ease(s,19.68,20.92),b=ease(s,19.51,21.28);
  c.save();c.resetTransform();
  c.globalAlpha=a;c.drawImage(room,0,0,w,h);c.globalAlpha=1;
  const k=min(w/828,h/900),W=w/k,D=h/k;
  c.scale(k,k);
  const E=sin(PI*b);
  vapour(W*(.37+.26*a),D*.32,W*2,D*.68,E*.64,.123);
  vapour(W*(.74-.43*a),D*.63,W*2.1,D*.89,E*.56,-.38);
  for(let i=0;i<9;i++){
   const [x,y,z]=spot(slots[i],W,D),hi=i===8;
   const delta=hi?0:[.28,.32,.14,.25,.18,.15,.19,.34][i];
   const u=ease(s,19.55+delta,20.91+delta);
   const lift=ease(s,20.41+delta,21.62+delta);
   const strength=sin(PI*ease(s,19.58+delta,21.58+delta));
   if(strength<.001)continue;
   const col=i%2?'#cae5ff':'#ffd094';
   const X=lerp(W*.5,x,u)+sin(u*PI)*W*.093*C(i*5.13);
   const Y=lerp(D*.285,y+.27*z,u)+sin(u*PI)*D*.146*S(i*4.78);
   const r=lerp(-.51,.64,lift)*C(i*6.17);
   vapour(X,Y-lift*z*.45,z*2.54,z*(.81+u),strength*.77,r);
   wash(X,Y-lift*z*.4,z*.73,z*.54,col,.64*strength);
   at(X,Y,r,1,()=>{
    for(let n=0;n<81;n++){
     const [p,d,f,g,v]=dust[n+i*107],q=(p-.5)*(1.6-u*.88+lift);
     const dx=z*(q+.16*S(d*4.78+s*3));
     const dy=z*((v-.5)*(.22+.42*lift)+.13*C(q*4+.6*i+s*2.76)-lift*(.91*d+.14));
     dot(dx,dy,.43+g*1.67,rgba(col,.36+f*.58));
     if(g>.86)wash(dx,dy,5+d*21,3+12*d,col,.46)
    }
   },strength);
   if(lift>0)wash(x,y+z*(.53-lift),z*.53,z*.17,col,sin(PI*lift)*.82)
  }
  c.restore()
 }
 function resolveMemories(s,w,h){
  c.save();c.resetTransform();c.imageSmoothingQuality='high';
  miniatures.forEach((img,i)=>{
   if(!img.complete||!img.naturalWidth)return;
   const [x,y,z]=spot(slots[i],w,h);
   const drift=i===8?0:[.29,.36,.16,.28,.21,.22,.13,.39][i];
   const p=ease(s,20.51+drift,21.52+drift);
   if(!p)return;
   c.globalAlpha=p;c.drawImage(img,x-z*.3,y-z*(.48+.02*p),z*.6,z)
  });
  c.restore()
 }
 // Each fracture has a fixed cell in the image, hinged about its own
 // centre of mass. The two hemispheres part first at the vertical seam.
 let fractured,crystalSheet;
 function fractureMap(y,radius){
  const cells=[];
  for(const sign of [-1,1]){
   const seeds=[];
   for(let i=0;i<94;i++){
    const [u,v,b,d,k]=dust[821+i+(sign+1)*64];
    const r=radius*(.03+1.07*sqrt(u)),a=(v-.5)*PI;
    const x=i<32?r*cos(a):L*b,Y=i<32?y+r*sin(a):H*(2*d-1);
    if(i>=32&&Math.hypot(x,Y-y)<radius)continue;
    seeds.push([x,Y])
   }
   for(let i=0;i<seeds.length;i++){
    const [x,Y]=seeds[i],n=i+(sign>0?99:0);
    let poly=[[0,-H],[L,-H],[L,H],[0,H]];
    for(const [a,b] of seeds){
     const dx=a-x,dy=b-Y,cut=((a+x)*dx+(b+Y)*dy)*.5;
     if(!dx&&!dy)continue;
     const next=[];
     for(let p=0;p<poly.length;p++){
      const [u,v]=poly[p],[w,z]=poly[(p+1)%poly.length];
      const l=u*dx+v*dy-cut,m=w*dx+z*dy-cut;
      if(l<=0)next.push([u,v]);
      if((l<=0)!==(m<=0))next.push([lerp(u,w,l/(l-m)),lerp(v,z,l/(l-m))])
     }
     poly=next
    }
    if(poly.length<3)continue;
    const shape=new Path2D();let left=L,right=-L,top=H,bottom=-H;
    for(const [u,v] of poly){
     const X=(u-x)*sign,Z=v-Y;
     shape.lineTo(X,Z);left=min(left,X);right=max(right,X);top=min(top,Z);bottom=max(bottom,Z)
    }
    shape.closePath();
    const [a,b,d,g,k]=dust[n+286];
    const hot=i<32,delay=(hot?.01:.14)+.17*Math.hypot(x,Y-y)/L+.057*g;
    cells.push({x:x*sign,y:Y,l:left,h:top,w:right-left,b:bottom-top,sign,hot,delay,n,a,g,d,k,shape});
   }
  }
  return {cells:cells.sort((a,b)=>a.hot-b.hot),L,H}
 }
 function shatter(s,Y,r){
  const scale=canvas.width/(2*L);
  if(!fractured||fractured.L!==L||fractured.H!==H)fractured=fractureMap(Y,r);
  for(const {x,y,l,h,w,b,sign,hot,delay,n,a,g,d,k,shape} of fractured.cells){
   const u=ease(s,17.56+delay,18.31+delay+.22*k);
   const start=ease(s,17.47+delay,17.65+delay);
   const alpha=(1-ease(u,hot?.6:.32,.998));
   if(!alpha)continue;
   const lift=S(u*PI);
   const push=(s>17.56?1:0)*ease(s,17.56,17.95);
   const X=x+sign*(push*(hot?4+19*a:.9)+(hot?64+233*k:483+410*d)*u);
   const Z=y+(y-Y)*u*.64+43*lift*(2*d-1)+u*(g-.6)*(hot?313:513);
   const theta=u*(a-.5)*3.3,view=(1+(hot?.36:1.12)*u);
   at(X,Z,theta,view,()=>{
    c.scale(cos((.27+g)*PI*u),1);
    const edge=sign<0?'#ffcf75':'#c0ecff';
    clip(shape,()=>{
     c.drawImage(crystalSheet,(L+x+l)*scale,(H+y+h)*scale,w*scale,b*scale,l,h,w,b);
     if(lift>.01)rect(l,h,w,b,grad(l,h,l+w,h+b,rgba(edge,.63*lift),rgba(edge,.09*lift),rgba('#19313d',.45*lift),rgba(edge,.71*lift)))
    });
    pen(shape,rgba(edge,.06+start*.78),.75+lift*1.67);
    if(n%4===0&&lift>.24)shine(l,h,4.1+9*k)
   },alpha)
  }
 }
 // White petals and thread-like stamens on glass. Use the original painted
 // petals so each translucent splinter carries a trace of the opening shot.
 const glassBlooms=[];
 function glassBloom(id){
  const choice=id%5;
  if(glassBlooms[choice])return glassBlooms[choice];
  const plate=document.createElement('canvas'),prev=c;
  plate.width=plate.height=386;
  c=plate.getContext('2d');c.translate(193,196);c.lineCap='round';
  for(let r=0;r<2;r++){
   const count=(r?5:8)+(choice%3);
   for(let j=0;j<count;j++){
    const [a,b,d,v]=dust[1034+choice*27+r*13+j],angle=T*(j+.3*a)/count+.87*r+.21*choice;
    at(0,0,angle,1,()=>{
     const h=(r?.241:.39)*(.64+.43*d);
     plumePetal(.14*(b-.5),h,.77+.43*v,j+choice*5,!r&&a>.57);
     if(r)pen('M0 0Q-10 -36 -1 -71Q5 -45 0 0Z',null,0,grad(0,-77,0,0,'#ffedba00','#fdd28780','#71452dad'))
    },.75+.24*v)
   }
  }
  for(let n=0;n<51;n++){
   const [u,v,b,a]=dust[n+1195],x=(14+33*v)*C(T*u),y=(13+31*v)*S(T*u)-6;
   const thread=new Path2D();thread.moveTo(0,3);thread.quadraticCurveTo(x*.72+4,y*.37-4,x,y);
   pen(thread,'#714023a3',1.95);pen(thread,'#ffefc7',1.14);
   ellipse(x,y,1.6,2.6+a*3,'#975e37',1.2,0,T,u*T,'#efb55b');dot(x-1,y-1,1+b,'#fffae1')
  }
  c=prev;glassBlooms[choice]=plate;
  return plate
 }
 function causeway(s,Y){
  // Descend through the fracture, skim the bevels, then rise over the fork.
  // Pan toward the following slab rather than tracking each twist of the path.
  const opening=ease(s,17.58,18.59),skim=ease(s,17.98,18.65);
  const rise=ease(s,18.74,19.86),settle=ease(s,19.52,20.34);
  const run=.22*skim+.58*ease(s,18.29,19.58)+.20*ease(s,19.16,20.24);
  const vanish=lerp(Y,portrait?-154:-84,skim)-rise*H*(portrait?.14:.347)+settle*H*.065;
  const height=457-163*skim+335*rise-29*settle;
  const offset=2.84*run+.136*(s-18),echo=1-ease(s,19.67,20.82);
  const sweep=z=>V*(166*sin(1.76*z+.24)+52*cos(z*2.61-.21)+23*S(z*3.38));
  const bankAngle=(.031*skim-.058*ease(s,18.68,19.33)+.027*ease(s,19.31,19.91)
    +(focus?0:.036*sin(PI*ease(s,18.21,18.98))-.042*sin(PI*ease(s,18.98,19.87))))*(portrait?.62:1);
  c.save();c.rotate(bankAngle);
  const cam=lerp(sweep(offset+.25),sweep(offset+.66),.6)
    +V*(68*skim-127*ease(s,18.55,19.35)+59*ease(s,19.31,19.9));
  const aim=V*(39*skim-92*ease(s,18.52,19.28)+53*ease(s,19.25,19.87));
  const proj=(z,side=0,depth=0)=>{
   const p=1/max(.215,z-offset+.40);
   return [aim+(sweep(z)-cam+side)*p,vanish+(height+28*cos(z*1.77)+depth)*p,p]
  };
  const gold='#ffcc78',silver='#b7eaff';
  sky('#061929','#234654','#b9966b',vanish-81);
  cirrus(vanish-173,-131*run);
  wash(83,vanish-53,997,318,'#f3c683',.85);
  for(let k=0;k<3;k++){
   const sea=['#597785','#375565','#102e38'][k],haze=['#d5ab79','#779598','#4c6a70'][k];
   at(0,vanish+27+18*k,0,1,()=>{
    c.scale(1,.79+.29*run);
    ridge(9+k,0,136+k*37,sea,haze,.24*cam+35*k+68*run,.96)
   })
  }
  const bank=vanish+94;
  for(let f of [-1,1]){
   const x=f*(265+87*f)*V-.25*cam+22*run;
   headland(x,bank+4*f,f>0?1141:874,f>0?.72:.49,f,f>0?.94:.71)
  }
  for(let b=0;b<8;b++){
   const [u,v,k]=dust[97+b],X=V*(-442+69*b+107*k+108*run);
   bird(X,vanish-69-73*v+71*(u-.5),.19+.29*u,t*4.1+b*1.7)
  }
  const reflected=riverLight(bank,aim,run);
  across(grad(0,bank,0,H+71,'#355d64','#173e4d','#071c2b','#031321'),bank);
  at(0,0,0,1,reflected,.86);
  vapour(201-328*run,vanish+40,2037,225,.31);
  wash(-131,vanish+246,491,617,'#ffc782',.36);
  for(let i=0;i<18;i++){
   const [v,b,d,a]=dust[358+i];
   const x=(18+v*763)*V*(i%2?1:-1)-cam*.29;
   const y=bank+23+63*d;
   const hue=i%2===0?'#ffbc59':'#b1ebff';
   wash(x,y,84+b*65,17+12*a,hue,.28);
   wash(x,y+96,12+29*b,109+156*v,hue,.27);
   for(let n=0;n<30;n++){
    const [u,w,q,f]=dust[413+i*35+n],H=w*w*(151+318*b);
    const X=x+(u-.5)*(15+.19*H)+4*S(.218*H+4*s);
    const Y=y+H+q;
    line(X,Y,X+3+24*f,Y-1,rgba(hue,(1-w)*(.14+.62*f)*(.76+.24*S(15*q+6*s))),.71+1.7*w)
   }
  }
  for(let j=0;j<430;j++){
   const [u,v,a,b,d]=dust[58+j],hot=j%4===0;
   const yy=(v+.26*run)%1,x=(hot?614*yy+99:2435)*(u-.5)*(1+.41*yy)-cam*.32;
   const y=bank+7+1041*yy**2;
   if(y>H+50)continue;
   const w=(4+95*a)*(yy+.23);
   const glint=(.41+.35*S(13*s+189*d))*S(PI*yy);
   pen(curve(6,p=>[x+w*p,y+2*yy*S(6*p+b*14)]),rgba(hot?'#ffdfa0':'#9dcdd9',(.11+.72*d)*glint),.63+1.7*b*yy);
   if(j%7===0)wash(x,y,11+94*a,3+11*yy,hot?gold:silver,.41*d*S(PI*yy))
  }
  for(let n=0;n<115;n++){
   const [a,b,d,k,g]=dust[n+170],z=(b+.43*run)%1;
   const x=1952*(a-.5)*(.8+z*.74)-62*V*S(3*run),y=bank+26+z*z*1097;
   if(y>H+91||abs(x)>L+120)continue;
   const wave=(d+s*.7)%1,r=1+(26+88*g)*wave*z;
   const strength=sin(PI*wave)*(.56+.34*k)*S(PI*z);
   ellipse(x,y,r,r*(.13+.16*z),rgba('#b7cac7',.92*strength),.83+z);
   ellipse(x,y,.72*r,r*(.09+.13*z),rgba('#fffde3',.87*strength),.94,PI*.1,PI*.75);
   if(d>.59){
    const amber=x<0?gold:silver;
    wash(x,y,54*z+1,7+8*z,amber,.8*strength);
    wash(x,y-62*z,7+19*z,118*z+1,amber,.51*strength);
    if(strength>.06)at(x,y-81*z,0,1,()=>shine(0,0,2+11*z*k),strength)
   }
  }
  // Two bands of translucent gauze twist alongside the glass. Each band is
  // sampled in world space, with a common vanishing point and alternating folds.
  for(let f of [-1,1]){
   const thread=(z,v)=>{
    const r=3.18*z+f*.83+.32*s,width=42+29*S(1.96*z+f);
    return proj(z,f*(336+125*C(2.24*z+f)+width*v*C(r)),v*width*S(r)-56-133*S(2.14*z+f*1.64)-54*S(4.17*z+f))
   };
   for(let i=46;i>=-2;i--){
    const z=i*.258,dist=z-offset;
    if(dist<-.37||dist>7.8)continue;
    const hue=f<0?gold:silver;
    const k=ease(opening,.04,.79)*echo*(1-ease(dist,4,7.8))*ease(dist,-.37,-.09);
    if(!k)continue;
    const weave=(v,i=0,k=6)=>curve(k,u=>thread(z+.258*u,v+.036*i*S(5.2*(z+.258*u)+f)));
    const slab=weave(-1);for(let n=6;n>=0;n--){const [x,y]=thread(z+.258*n/6,1);slab.lineTo(x,y)}
    slab.closePath();
    const [x0,y0,p]=thread(z,-1),[x1,y1]=thread(z,1);
    const woven=grad(x0,y0,x1,y1,hue+'97',hue+'56','#f1e6dc9e',hue+'21',hue+'8e');
    at(0,0,0,1,()=>{
     pen(slab,null,0,woven);
     for(let j=-15;j<=15;j++){
      const weight=j%7?.31:.87;
      pen(weave(j/15,j%5),j%7?hue+'87':hue,weight*min(p*2.7,2.97))
     }
    },k*(.68+.25*S(z*5+1.7*f)))
   }
  }
  // Floating remnants of the flower garden and the glints reflected under them.
  for(let j=0;j<113;j++){
   const [a,b,d,k,v]=dust[j+962],z=b*9.7-.27,dist=z-offset;
   if(dist<-.26||dist>5.1)continue;
   const sign=j%2?1:-1,hue=sign>0?silver:gold;
   const [x,y,p]=proj(z,sign*(237+1019*a*a),67+37*v+6*S(s*4+21*d));
   const scale=p*(.13+.47*k**2);
   if(abs(x)>L+258*scale||y>H+413*scale)continue;
   at(x,y,.033*C(j*4+s),scale,()=>{
    wash(0,8,224,33,hue,.48);
    ellipse(0,1,154,24,hue+'89',2.4,.49,3.86);
    ellipse(0,1,197,31,hue+'ab',1.88,3.53,5.89);
    at(0,28,0,1,()=>{
     c.scale(1,-.42);c.drawImage(glassBloom(j),-169,-168,338,338)
    },.24);
    if(k>.49)for(let q=-1;q<2;q++)silkFrond(13,4,q*.8+.7*S(41*v),.74+.58*noise(j+q),j+q);
    at(0,-21,0,1,()=>{
     c.scale(.89,.58+.37*d);c.rotate(d*T+.18*sin(3*s));
     c.drawImage(glassBloom(j),-187,-187,374,374)
    });
    wash(-9,-52,122,113,hue,.34);glow(-5,-25,34,.69,hue);
    if(v>.39){
     wash(-21,-214,47,253,hue,.72);
     shine(-23,-197+42*C(3.1*s+j),16+15*d)
    }
   },echo*ease(opening,.03,.93)*(.62+.38*d)*(1-ease(dist,3.55,5.1)))
  }
  // Neighboring panes share a cut line but the profiles, bevels and
  // inclusions are individually shaped. Each settles from a different angle.
  const cut=n=>.194*n+.076*(noise(78*n+7)-.5);
  for(let i=98;i>=-2;i--){
   const z=cut(i),dist=z-offset;
   if(dist<-.28||dist>11.8)continue;
   const [a,b,d,g,v]=dust[i+824],seed=i+6;
   const life=ease(opening,.03,.2+.76*(1-ease(dist,0,5)))*(1-ease(dist,7,11.8));
   if(!life)continue;
   const [X,Z,p]=proj(z),impulse=sin(PI*life)*(1-ease(dist,5,9));
   if(Z>H+1107)continue;
   const width=(132+56*a+27*C(z*3.61))*(portrait?.78:1),depth=8+19*v;
   const next=lerp(z,cut(i+1),.824+.133*d),slope=11*S(z*3.3)+9*(v-.5),shift=64*(g-.5);
   const bias=noise(i*127);
   const point=(q,r,l=0)=>{
    const h=lerp(z,next,r)+q*(.067*(lerp(noise(i*83),noise((i+1)*83),r)-.5));
    const b=width*(1+r*(.51*a-.21));
    const [x,y]=proj(h,shift+b*q,l+q*slope+22*(d-.5)+r*(6-13*bias));
    return [x,y]
   };

   at(0,0,0,1,()=>{
    c.translate(X,Z);c.rotate((a-.5)*impulse*1.51);
    c.translate(-X-183*impulse*(b-.5),-Z-254*impulse*(.57+d));
    // Broken corners lie just outside the walk, and rotate back as it forms.
    if(p>.22)for(let f of [-1,1]){
     const chip=f>0?d:g;if(chip<.28)continue;
     const hue=f<0?gold:silver;
     for(let k=0;k<(chip>.61?2:1);k++){
      const [r,j,vk,l,m]=dust[397+seed*5+k+2*f];
      const u=1.06+.42*chip+.61*k+.74*l,q=f*u;
      const h=.16*k+.69*m;
      const lift=-63*chip-44*k-71*S(2.7*s+i+7*k+f*1.8);
      const [xx,yy]=point(q,h,lift);
      at(xx,yy,j*T-.62+S(s+i),p*(.26+.9*r),()=>{
       c.scale(.59+.77*vk,.43+.54*C(2.1*s+seed)+.39*l);
       const A=[-23-11*m,15*j],B=[19+l*14,7+7*j],D=[11+18*r,-26-31*vk],E=[-3-14*l,-15-36*m];
       const face=[B[0],B[1]+6.1+3*vk];
       quad([A,B,face,[A[0],A[1]+5]],hue+'98',grad(...A,...face,hue+'b9','#1e4259','#102539',hue+'77'),.72);
       quad([A,B,D,E],hue+'b7',grad(...A,...D,hue+'d7','#28617a49',hue+'8e'),.83);
       quad([A,[14*m,-19*l],D],null,hue+'58');
       line(...B,...D,'#fff6e0bd',1.45);
       if(r>.48)shine(...A,3+5*m)
      })
     }
    }
    const outline=[[-1+.39*a,.09*b],[-.28,-.01-.043*v],[.53,.11*d],[1-.21*b,0],[.91+.32*g,.27],[.83+.33*v,.76],[.68+.23*a,1],[-.44,.91+.09*d],[-.94,.82+.16*g],[-1.16+.26*d,.54]];
    const edge=outline.map(([u,v])=>point(u,v));
    const far=outline.map(([u,v])=>point(u,v,depth));
    const slab=new Path2D();slab.moveTo(...edge[0]);for(let n=1;n<edge.length;n++)slab.lineTo(...edge[n]);slab.closePath();
    const tone=grad(...point(-1,0),...point(1,0),'#e2af69','#735032','#142738','#091d27','#39616f','#92c8d3');
    if(p>.17){
     for(let j of [8,9,0,1,2,3,4,5]){
      const m=(j+1)%edge.length,hue=j===9||j<2?gold:silver;
      quad([edge[j],edge[m],far[m],far[j]],'#071726c7',tone,.56);
      if(p>.28){
       const A=edge[j],B=edge[m],D=far[m],E=far[j];
       const pair=(P,Q,u)=>[lerp(P[0],Q[0],u),lerp(P[1],Q[1],u)];
       quad([A,B,pair(B,D,.34),pair(A,E,.26)],null,hue+'79');
       line(...E,...D,hue+'a9',p*.76);
       line(...pair(A,E,.75),...pair(B,D,.75),hue+'61',p*.42)
      }
     }
    }
    const A=point(-1,.18),B=point(1,.67);
    pen(slab,'#ffe4bba1',.73,grad(...A,...B,'#ffe6afc4','#9f754579','#334e549c','#0c263ac9','#37637095','#5e9cad93','#cbf4f3bd'));
    if(p>.18)clip(slab,()=>{
     wash(X,Z,width*p,56*p,'#052337',.69);
     const [x,y]=point((v-.5)*.94,.53);
     at(x,y,-.14+.26*g,p,()=>{
      c.scale(1,.32+.16*d);
      c.rotate(a*5.1);
      if(a<.58){
       for(let j=0;j<3;j++)silkFrond(-8,58,j*1.8-.7,.71+.22*b,j+seed)
      }
      if(a>.35&&g>.26){
       const r=74+123*v;
       c.drawImage(glassBloom(seed),-r,-r,2*r,2*r)
      }else if(g>.42){
       plumePetal(1.65,.57,.96,seed);
       plumePetal(3.91,.28,.81,seed+2)
      }else silkFrond(-29,49,2.37,1.19,seed+2)
     },.43+.25*b);
     // A stem of gilt leaves runs beneath the bevel, sometimes emerging
     // between the painted buds where the glass has been polished clear.
     if(g<.57&&p>.29){
      const stem=(u,w=0)=>point(1.71*u-.88,.52+.21*S(5.71*u+i)+w);
      const branch=curve(24,u=>stem(u));
      pen(branch,'#452e20b8',2.96*p);pen(branch,'#ffe2a9d9',1.21*p);
      for(let n=0;n<17;n++){
       const u=n*.049+.029,r=.08+.13*noise(n+19*seed),f=n%2?-1:1;
       const E=stem(u),A=stem(u+.106,f*r),D=stem(u+.05,f*(r+.075)),B=stem(u+.051,.015*f);
       const leaf=new Path2D();leaf.moveTo(...E);leaf.quadraticCurveTo(...D,...A);leaf.quadraticCurveTo(...B,...E);
       pen(leaf,'#ffdf958e',.63*p,grad(...E,...A,'#a96f318b','#ffdf94df'));
       line(...E,...A,'#63361b92',.61*p);
       if(n%3===0)dot(...A,p*(1+1.3*d),'#fff8cb')
      }
     }
     for(let m=0;m<13;m++){
      const u=noise(14*m+77*i)*2.26-1.13,du=.018+noise(58*i+m)*.23;
      const v=u+du,o=.74*(a-.5);
      quad([point(u,-.24),point(v,-.24),point(v-.09+o,1.21),point(u+o,1.21)],null,m%2?'#fff5d528':'#04162338')
     }
     const spark=new Path2D();
     for(let n=0;n<64;n++){
      const [a,b,d,v]=dust[(66*seed+237+n)%1720],x=1.99*a-.98;
      spark.moveTo(...point(x,b));spark.lineTo(...point(x+.023*d,b+.048*v))
     }
     pen(spark,'#fff4cd8d',.49+.39*p);
     for(let f of [-1,1]){
      const hue=f<0?gold:silver;
      for(let q=0;q<3;q++){
       const ink=curve(24,u=>point(f*(.67+.104*S(5*u+i)+q*.072),u));
       pen(ink,hue+(q===1?'8c':'ad'),q===1?2.7*p:.72*p)
      }
      if(p>.42)for(let n=0;n<9;n++){
       const [x,y]=point(f*(.708+.088*S(i+n*.54)),n*.106+.07);
       dot(x,y,(n%3===0?2.4:1.09)*p,'#fff4c0d4')
      }
     }
    });
    if(p>.22){
     for(let h of [0,3,6,9]){
      const o=outline[h],k=outline[(h+1)%10],u=noise(h*13+i+9);
      const I=point(lerp(o[0],k[0],u)*.81,lerp(o[1],.5,.14+.25*u));
      const a=edge[h],b=edge[(h+1)%10];
      quad([a,b,I],'#fff8d841',grad(...a,...I,'#fff6c3a1','#b7cfc239','#fff4c119'),.53);
      if(u>.65)line(...I,...b,'#fff4d0a7',.85)
     }
    }
    const pulse=.5+.5*cos(3.7*z-5*s);
    pen(slab,rgba('#fff3ca',.47+.45*pulse),.63+p*.79);
    if(p>.19){
     const u=g>.5?3:0;wash(...edge[u],49*p,35*p,u? silver:gold,.34+.49*pulse);
     if(g>.39)shine(...edge[u],(4+12*pulse)*p)
    }
   },life*echo)
  }
  for(let j=0;j<106;j++){
   const [u,v,b,d,k]=dust[j+473],z=(v+.41*run)%1;
   const depth=.47+1.51*z*z,dir=j%2?-1:1;
   const x=dir*(151*V+902*u)*depth-cam*.32;
   const y=vanish+(1227*b-612)*z;
   const size=depth*(3+18*k*k);
   if(abs(x)>L+135||y>H+106||y<-H-106)continue;
   at(x,y,t*.47+j*3.4,size,()=>{
    c.scale(.29+.71*abs(sin(t*.68+u*87)),1);
    if(j%4===0||j%3===0){
     plumePetal(2.31,.0125,.93,j);
    }else{
     pen('M-1 -.5L.72 -1L1 .6L-.26 1.27Z','#e2e6c2b4',.052,grad(-1,.81,1,-.6,'#fac7858a','#51908e40','#cdf8ffac'));
     pen('M-.26 1.27L.72 -1L1 .6Z',null,0,'#ffddae7e')
    }
   },sin(z*PI)*.95)
  }
  mistBank(-111+33*sin(s),vanish+37,1913,-.13,.31);
  const lightX=V*4+aim;
  at(lightX,vanish+14,0,1,()=>{
   wash(0,0,418,231,'#ffdaa5',.63);
   glow(0,0,37+45*run,.89);
   wash(0,0,267,4.3,'#ffd397',.9);shine(0,0,21)
  },1-ease(s,20.13,20.87));
  c.restore()
 }
 function thoughtPass(s){
  const Y=portrait?-208:-171,r=portrait?175:156;
  c.save();c.rotate(-roll(s));
  if(s>17.56){
   if(s<18.94){
    if(!crystalSheet)crystalSheet=document.createElement('canvas');
    if(crystalSheet.width!==canvas.width||crystalSheet.height!==canvas.height){
     crystalSheet.width=canvas.width;crystalSheet.height=canvas.height
    }
    crystalSheet.getContext('2d').drawImage(canvas,0,0)
   }
   causeway(s,Y);
   if(s<18.94)shatter(s,Y,r)
  }
  const z=ease(s,17.4,17.68),light=sin(PI*ease(s,17.4,18.17));
  if(light>0){
   const y=Y-r+2*r*z;
   line(0,Y-r,0,y,rgba('#fffbda',light),.82+6*light);
   wash(0,Y,17+52*z,224,'#fff2af',light);
   shine(0,y,16+16*light);wash(0,y,310,4,'#fce0b4',.97*light);
   for(let n=0;n<87;n++){
    const [a,b,d,v,g]=dust[n+350];
    const h=ease(s,17.48+.21*b,18.11+.19*g);
    if(h<=0)continue;
    const X=(a-.5)*h*596,U=y-h*(114+521*v);
    twine(X,U,.66+4.51*d,sin(h*PI))
   }
  }
  c.restore()
 }


 // Dye the mid-tones of the air, while leaving the colour of the objects
 // and the warm highlights of the lens independent of the sky.
 const density=[
  '0c1820 1d3039 395259 648085 98aaa3 ccc6a8 e7d6b8 f2e4ce f8f0dc',
  '131c25 22313d 3c5360 687f8a 8b9ea6 b1bdc2 dddcd2 f0ebe1 f6f4ee',
  '0e1917 182f2b 34514a 5b8176 809e8d abc2af ddd8bb ece4ce f7f0e1',
  '0d141b 1b2e39 37525c 526f78 819c9a b4bbad e2d6b8 f0dfc8 f6ebd7',
  '0d131c 192933 304957 576e7c 82929b b6b6ab ddc6ac efdcbe faefde',
  '131116 261f21 503535 815449 af7965 d5a37e eac89c f1dfbc f8f0dc',
  '11161f 24252a 473a39 79554b ac755a dba479 eec390 f4dcb1 fbf0d8',
  '0c151a 142935 2c4c5a 507882 83a0a1 b4c6ba d4d5bb ece3cc f7f0de',
  '0b161b 172d37 30505a 577883 829fa7 b0c4bf d8d5bc eddfc6 f8efdc',
  '030816 09162b 172a48 344b6b 637d9b 9daec3 ccd8df ece2d4 fee7c2'
 ].map((r,j)=>{
  const ink=r.split(' ').map(s=>parseInt(s,16)),knots=[0,20,46,81,121,170,213,239,255];
  // Smooth first derivatives across the silver toe and roll-off.
  const mix=[.57,.49,.66,.72,.62,.68,.60,.61,.64,.84][j];
  const lut=new Float32Array(256*4);
  for(let x=0,k=0;x<256;x++){
   if(x>knots[k+1])k++;
   const width=knots[k+1]-knots[k],u=(x-knots[k])/width;
   const l=max(0,k-1),r=min(knots.length-1,k+2);
   for(let a=0;a<3;a++){
    const channel=i=>(ink[i]>>(16-8*a))&255;
    const y=channel(k),z=channel(k+1);
    const v=(z-channel(l))/(knots[k+1]-knots[l]),w=(channel(r)-y)/(knots[r]-knots[k]);
    lut[4*x+a]=lerp(y,z,ease(u))+width*u*(1-u)*(v*(1-u)-w*u)
   }
   lut[4*x+3]=mix*(.46+.54*ease(x,10,63))*(1-.76*ease(x,164,252))
  }
  return lut
 });
 function grade(){
  let curve=density[j];
  if(blend>0){
   const next=density[incoming];
   curve=curve.map((v,i)=>lerp(v,next[i],blend))
  }
  // Preserve the independent temperatures of the two lights and their reflection.
  const dual=(focus?(j===8?1:0):ease(seconds,13.25,14.22)*(1-ease(seconds,16.28,17.06)));
  const img=c.getImageData(0,0,canvas.width,canvas.height),pixels=img.data;
  const width=canvas.width;
  const scene=1-ease(seconds,19.53,20.94);
  const edge=.22*scene;
  const raw=new Uint8Array(pixels.length>>2);
  for(let p=0;p<raw.length;p++)raw[p]=(pixels[p*4]*58+pixels[p*4+1]*173+pixels[p*4+2]*25+128)>>8;
  for(let a=0;a<pixels.length;a+=4){
   const r=pixels[a],g=pixels[a+1],b=pixels[a+2];
   const p=a>>2,l=raw[p];
   const local=p>width&&p<raw.length-width-1?l-.25*(raw[p-1]+raw[p+1]+raw[p-width]+raw[p+width]):0;
   const m=max(0,min(255,rr(l+local*edge)))<<2;
   const u=dual*min(1,abs(r-b)/56);
   const amount=curve[m+3]*(1-u*.7)+u*.65;
   const lum=scene*(.038*(l-49)*(1-l/272)+4.7*ease(l,6,58)*(1-ease(l,145,223)));
   pixels[a]=curve[m]+(r-l)*amount+lum+u*.31*(l-curve[m]);
   pixels[a+1]=curve[m+1]+(g-l)*amount+lum+u*.31*(l-curve[m+1]);
   pixels[a+2]=curve[m+2]+(b-l)*amount+lum+u*.31*(l-curve[m+2]);
  }
  c.putImageData(img,0,0)
 }


 // The view travels through one space. Each movement has its own clock, so
 // a distant object can enter while a foreground layer is still passing.
 let world,blend=0,incoming=0;
 const shots=[memoryBridge,garden,knot,river,skyline,portal,departure,iris,afterimage];

 // Flower, river, knot, courtyard, iris, train, skyline, tea, bridge.
 const lightChanges=[
  [1,3,1.1,2.42],[3,2,2.97,4.05],[2,5,4.56,5.82],
  [5,7,6.12,7.23],[7,6,8.17,9.33],[6,4,10.92,11.94],
  [4,8,13.28,14.69],[8,9,17.7,19.13]
 ];
 const vineTime=()=>1.5+(seconds-3.27)*1.4;
 function chooseLight(s){
  for(const [from,to,a,b] of lightChanges){
   j=from;incoming=to;blend=ease(s,a,b);
   if(s<=b)return
  }
 }
 function timed(local,fn){
  const prev=t;t=local;c.save();fn();c.restore();t=prev
 }
 function throughWindow(fn){
  c.save();c.setTransform(world);fn();c.restore()
 }
 function teaView(){
  const s=seconds,light=1-ease(s,13.34,portrait?14.28:14.76);
  const time=31.46+.35*(s-14.49)+1.96*ease(s,14.47,16.02)+.97*ease(s,16.01,17.93);
  at(0,0,0,1+light*2.82,()=>timed(time,afterimage))
 }
 function cityView(){
  const s=seconds;
  if(s>13.19)teaView();
  const city=15.54+1.365*(s-11.51)+.39*ease(s,12.61,13.96);
  timed(city,skyline)
 }
 function trainView(){
  timed(23.14+1.49*(seconds-8.63),departure)
 }
 function travel(s){
  if(s>=14.48){teaView();return}
  if(s>=11.83){cityView();return}
  if(s>=9.18){trainView();return}
  if(s>4.43){
   timed(27.68+(s-6.7)*1.44,iris);
   if(s<7.29)timed(19.68+1.33*(vineTime()-4.14),courtyard)
  }
  if(s>=6.17)return;
  if(s<4.43)timed(11.81+(s-1.17)*1.02+.68*ease(s,2.97,4.24),river);
  const vines=vineTime();
  if(s>2.87)timed(8.17+1.24*(vines-2.1),()=>{
   const a=ease(s,2.89,4.13)*(1-ease(s,4.52,5.74));
   arboretum(a);
   const haze=ease(s,3.11,4.56)*(1-ease(s,4.92,5.75));
   if(haze>0)mistBank(60,-16,2291,-.51,.55*haze,'#d6dbcc');
   const far=ease(s,2.89,4.13)*(1-ease(s,4.7,5.78));
   if(far>0)diffuse(0,.73*far,.05*far);
   const glide=1-ease(s,2.91,4.04);
   at(-glide*L*2.84,202*glide,-.41*glide,1,knot,1-glide)
  });
  if(s<2.47)timed(4.55+1.47*s,()=>{
   arboretum(1-ease(s,.99,2.25));
   garden()
  })
 }
 function roll(s){
  return -.267+.276*ease(s,.15,2.17)+.103*ease(s,2.89,4.32)
   -.19*ease(s,4.36,6.18)+.091*ease(s,6.14,7.54)
   +.15*ease(s,7.87,9.34)-.19*ease(s,9.47,10.59)
   +.34*ease(s,10.78,11.63)-.526*ease(s,11.73,14.08)
   +.265*ease(s,13.86,14.81)-.053*ease(s,14.84,16.42)
 }
 function single(n){
  // The collector belongs to the causeway after the two halves break apart.
  if(n===8){
   seconds=19.12;t=4.55+seconds*1.36;chooseLight(seconds);
   causeway(seconds,portrait?-208:-171);
   return
  }
  j=(n+1)%9;incoming=j;blend=0;
  const offset=portrait?[0,238,236,-335,-121,274,-541,616,-247]:[298,-84,38,133,-45,12,91,180,170];
  c.translate((j===0?0:offset[j]*V),portrait?-H*.39:0);
  c.rotate([-.085,-.12,.09,-.04,.103,.036,-.046,-.08,0][j]);
  t=looks[j];shots[j]()
 }
 // Spend one additional second over the water. The source clock keeps
 // the tea, the fracture and the final mist in sync with their original cues.
 // [seconds in Boléro, animation position, velocity]. The stronger drum
 // strokes carry an action through the frame, the sustained notes hold it.
 // The time derivative is shared at both ends of every camera movement.
 const bars=[
  [0,0,.62],[.50,.34,.98],[.895,.74,.68],[1.32,1.05,1.03],
  [1.73,1.80,1.75],[2.17,2.25,.61],[2.57,2.52,.76],
  [3.0,3.02,1.42],[3.40,3.79,1.64],[3.84,4.17,.45],
  [4.23,4.49,1.02],[4.68,4.84,.8],[5.065,5.46,1.64],
  [5.52,5.86,.45],[5.90,6.01,.43],[6.34,6.23,.77],
  [6.73,6.63,1.10],[7.15,7.16,1.00],[7.57,7.42,.34],
  [7.99,7.69,1.07],[8.395,8.51,1.77],[8.83,9.04,.86],
  [9.23,9.31,.51],[9.69,9.55,.62],[10.07,9.86,.95],
  [10.89,10.54,1.19],[11.34,11.01,1.12],[11.73,11.37,.78],
  [12.13,11.93,1.85],[12.57,12.57,1.14],[13.0,12.91,.52],
  [13.41,13.14,.73],[13.83,13.53,1.12],[14.235,13.83,.74],
  [14.64,14.21,1.14],[15.065,14.58,.88],[15.48,15.27,1.79],
  [15.915,15.99,1.21],[16.33,16.39,1.02],[16.735,17.0,1.21],
  [17.17,17.33,.42],[17.44,17.415,.28],[17.59,17.56,1.51],
  [18.01,18.17,1.12],[18.41,18.52,.71],[18.84,18.70,.28],
  [19.235,18.87,.6],[19.68,19.10,.54],[20.075,19.35,.74],
  [20.52,19.59,.35],[20.90,19.77,.63],[21.35,20.25,1.03],
  [21.735,20.56,.84],[22.5,21.5,1.2],[23,22,.86]
 ];
 function passage(clock){
  const i=bars.findIndex(k=>k[0]>clock);
  if(i<=0)return i===0?0:22;
  const [a,x,u]=bars[i-1],[b,y,v]=bars[i],d=b-a,q=(clock-a)/d;
  return x+(y-x)*q*q*(3-2*q)+d*q*(1-q)*(u*(1-q)-v*q)
 }
 function record(clock,still=-1){
  const s=still>=0?clock:passage(clock);
  focus=still>=0;seconds=focus?0:s;t=4.55+s*1.36;
  const w=canvas.width,h=canvas.height;
  const unit=max(w/2130,h/1840,min(w/828,h/900));
  L=w/(2*unit);H=h/(2*unit);portrait=w/h<1.1;V=min(1,L/741);
  c.fillStyle='#0c1a20';c.fillRect(0,0,w,h);
  c.save();c.translate(w/2,h/2);c.scale(unit,unit);mat();
  if(focus)single(still);
  else {
   chooseLight(s);
   c.rotate(roll(s));world=c.getTransform();
   if(s<18.94)travel(s);
   if(s>17.4&&s<20.94)thoughtPass(s)
  }
  const rush=focus?0:[1.81,3.62,5.64,6.82,8.91,11.34,13.93].reduce((sum,k)=>sum+exp(-((s-k)**2)/.19),0);
  air(rush,.057*S(t*.72),.8);
  c.restore();c.save();
  if(!focus&&s<.46)rect(0,0,w,h,rgba('#11242e',1-ease(s,0,.46)));
  if(seconds>19.48)release(seconds);
  filmShade();grade();
  if(seconds>19.75)afterglow(ease(seconds,19.75,20.98));
  rect(0,0,w,h,radial(w*.5,h*.46,Math.hypot(w,h)*.56,'#05191600','#05091404','#07191710','#020d1446'));
  if(focus)rect(0,0,w,h,portrait?grad(0,h*.36,0,h*.88,'#020b1013','#020d18b8','#030f15f4'):grad(w*.42,0,w*.89,0,'#0208100c','#030a1498','#020810c4'));
  c.restore();
  if(seconds>20.5)resolveMemories(seconds,w,h)
 }
 return {memories:images=>{miniatures=images},render:record,salon:()=>{seconds=22;chooseLight(22);salon();filmShade();grade();afterglow()},focus:i=>record(looks[(i+1)%9],i)}
}

// [desktop x,y,height, portrait x,y,height, portrait & desktop height limits in vw]
makeCrossing.poses=[
 [10.35,48.4,22.9,15.4,35.1,13.6,26.5,16.5],
 [22.65,67.2,23,15.2,55.5,14.7,29,17.1],
 [32,26.6,18.7,34.4,24.9,11,23.1,15.4],
 [78.5,43,23,84.5,55.6,14.7,29,16.9],
 [34.7,58.1,19.8,29,74.7,15.5,30,15.7],
 [66.2,63.8,21.4,69,75.1,15.5,30,16.8],
 [65.8,29.5,19.5,66.6,24.8,11.4,23.9,16],
 [90,63.9,22.2,85.7,35.2,12.4,23.8,16.3],
 [50,40.1,44.1,50,49,25.7,49.6,29.4]
];
