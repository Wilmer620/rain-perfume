// Seven materials form seven cuts. The final feather alone leads into the iris.
function createPassage(canvas){
  const {TAU,PI,clamp,ease,mix,fit,surface,pen,palette}=Glass;
  const {sin,cos,max,min,abs}=Math;
  const {c,group,radial,halves,grad,sun,draw,oval,glint,glow,gold,jewel,leaf,dust,crystal}=pen(canvas);
  const ivory='#fff1bf',bronze='#b68642';
  // In Aquarium the attack falls inside each transformation. The last
  // trace of the old glass should still be travelling when the key sounds.
  const keys=[2.60,3.765,5.09,6.315,7.67,8.90,10.40];
  const tails=[.18,.205,.24,.18,.28,.19,.21];
  const overlaps=[.54,.63,.51,.715,.60,.48,.46];
  const turns=[-.065,.024,.116,-.088,.13,-.065,.059,0];
  const stops=keys.map((time,i)=>time+tails[i]).concat(11.83);
  const beats=keys.map((_,i)=>stops[i+1]-stops[i]);
  const start=stops[0];
  const eye=stops[7],end=eye+1.70;
  // The lower piano holds the pane still while the upper line articulates
  // the subject. These are the centre of each gesture, not additional cuts.
  const accents=[3.42,4.37,5.655,7.145,8.21,9.44,11.155];
  function gesture(i,time){
    const first=accents[i]-stops[i],last=beats[i]-first;
    const middle=.5/1.18;
    const slope=Math.min(middle/first,(1-middle)/last)*1.42;
    if(time<first){
      const q=clamp(time/first);
      return middle*ease(q)-first*slope*q*q*(1-q)
    }
    const q=clamp((time-first)/last);
    return mix(middle,1,ease(q))+last*slope*q*(1-q)*(1-q)
  }
  // A single travelling viewpoint through several panes. The camera
  // crests over the leaf at 7.69 and recedes through the paper's quiet bar.
  const path=[
    [2.15,0,0,0],[3.42,-8,2,.026],[4.215,5,8,.047],
    [5.16,9,-3,.016],[5.855,4,-9,.057],[6.315,1,5,.017],
    [7.69,-19,-14,.139],[8.355,-9,7,.051],[9.44,8,3,.022],
    [10.315,9,7,0],[10.69,1,2,.054],[11.375,0,-4,.088],[11.83,0,0,0]
  ];
  let cameraX=0,cameraY=0,depth=0;
  function travel(t){
    const i=path.findIndex(p=>p[0]>t);
    if(i<=0){cameraX=cameraY=depth=0;return}
    const a=path[i-1],b=path[i],p=ease(t,a[0],b[0]);
    cameraX=mix(a[1],b[1],p)*s;cameraY=mix(a[2],b[2],p)*s;
    depth=mix(a[3],b[3],p)
  }
  let w,h,u,s,background;
  const sky=new Image(),frames=new Map();
  sky.src='cirrus.webp';
  function resize(){
    ({w,h}=fit(canvas,1920));u=min(w,h);s=u/620;
    frames.clear();field=null;background=surface(w,h);
  }
  function atmosphere(t){
    // The camera follows the drop, then settles. Wind continues after the stop.
    const pan=ease(t,0,1.56),drift=t/3.4;
    c.fillStyle='#d4e2eb';c.fillRect(0,0,w,h);
    if(sky.naturalWidth){
      const k=max(w/sky.naturalWidth,h/sky.naturalHeight)*(1.3-.045*drift);
      const W=sky.naturalWidth*k,H=sky.naturalHeight*k;
      c.drawImage(sky,(w-W)*(.51-.21*drift),(h-H)*(.22+.21*pan+.045*drift),W,H);
      group(()=>{
        c.globalCompositeOperation='screen';
        c.translate(w*.61*drift-w*.47,-h*.08*pan);
        c.drawImage(sky,-W*.19,-H*.28,W*1.65,H*1.64);
      },0,0,1,0,.28);
    }
    c.fillStyle=grad(0,h*.13,w,h*.64,'#fffdf6e8','#f8f9fbb6','#ebefed89');
    c.fillRect(0,0,w,h);
    c.fillStyle=grad(0,0,0,h,'#c6ecde10','#fbf7e800','#fffffa80');c.fillRect(0,0,w,h);
    // A breeze changes the angle of the sun behind a thin layer of cloud.
    group(()=>{
      for(let j=0;j<4;j++){
        const b=.36+j*.042,shift=.1*sin(.83*t+j*.18);
        const g=grad(0,h*(b+shift),0,h*(b+.24+shift),'#fff9e500','#fffce68a','#fff9e500');
        c.fillStyle=g;c.fillRect(-w,-h,w*3,h*3);
      }
    },0,-.19*h,1,.24-.081*pan,.28+.26*ease(t,1.16,2.05));
    group(()=>flock(t),0,0,1,0,1-ease(t,2.12,2.8));
  }
  // A banking swallow. The wingtips lag the shoulder on the downstroke.
  // Tail filaments sample past positions on the same curved flight path.
  function flight(t,from,to,y0,y1,bow,size,seed,layer){
    const q=(t-from)/(to-from);
    if(q<0||q>1)return;
    const direction=layer===1?-1:1;
    const pos=f=>[w*(.5+direction*(f-.5)*1.36),h*(mix(y0,y1,f)+bow*sin(PI*f)+.014*sin(f*9+seed))];
    const [X,Y]=pos(q),past=pos(q-.002);
    const turn=Math.atan2(Y-past[1],(X-past[0])*direction);
    const k=size*min(h/790,w/750);
    const flap=t*(layer===0?9:5.6)+seed;
    const beat=sin(flap),bank=.64+.21*cos(q*5+seed);
    const shine=layer===0?.84:1;
    const fade=ease(q,0,.13)*(1-ease(q,.85,1));
    group(()=>{
      const span=(layer===0?.074:.19)*min(1,q*4);
      const [a,b]=pos(q-span);
      const trailLight=grad(a,b,X,Y,'#ffffff00','#ffffff68','#fffffff2','#ffffff');
      const trace=layer===0?1:3;
      for(let l=0;l<trace;l++){
        const trail=new Path2D();
        for(let j=0;j<=28;j++){
          const z=j/28,[x,y]=pos(q-span*(1-z));
          const offset=k*(l-1)*(7-4*z+5*sin(z*6+seed));
          trail.lineTo(x,y+offset);
          if(l===1&&j%5===0&&layer>0){
            oval(x,y+offset+4*sin(j),1.25*z,1.25*z,'#ffffff','#ffffffb5',.47);
          }
        }
        draw(trail,null,trailLight,Math.max(.68,k*(l===1?1.82:.93)));
      }
      group(()=>{
        c.scale(direction,1);
        const edge=grad(-38,-28,13,10,'#8fa1b0','#d9e2eb','#8b9da9','#fff','#a3b4c6');
        const white=grad(-19,-25,2,22,'#ffffff','#ffffff','#f3f7fb','#d9e3ec');
        const wing=(near)=>{
          const lift=beat*(near?14:17),tip=sin(flap-.66)*16;
          const a=(near?1:-1)*bank;
          const wingtip=a*(36+tip),wrist=a*(18+lift*.68);
          const path=new Path2D();
          path.moveTo(-6,0);
          path.bezierCurveTo(-15,wrist*.81,-21,wingtip*.65,-34,wingtip);
          path.quadraticCurveTo(-10,wingtip*.87,3,wrist*.76);
          path.quadraticCurveTo(8,wrist*.28,12,0);
          path.closePath();draw(path,near?white:'#f7fbff',edge,1.19);
          const fold=new Path2D();
          fold.moveTo(-4,0);fold.quadraticCurveTo(-1,wrist*.84,-30,wingtip*.95);
          fold.quadraticCurveTo(-6,wingtip*.64,4,0);draw(fold,'#fff',edge,.54);
        };
        wing(false);
        draw('M-7 -3 Q-20 -3 -35 -11 Q-28 -4 -20 0 Q-28 6 -35 8 Q-20 7 -8 3Z',white,edge,.96);
        draw('M-22 0 Q-7 -6 6 -5 Q11 -9 16 -4 L23 -2 L16 0 Q10 7 -4 4Z',white,edge,1.14);
        wing(true);
        draw('M-18 1 Q1 4 13 -3 Q4 8 -18 1',edge);
        oval(13,-3,.87,.83,'#718090');
      },X,Y,k,turn*direction);
    },0,0,1,0,fade*shine);
  }
  function flock(t){
    // Distant formation, two staggered middle flights, and a close pair.
    for(let j=0;j<9;j++){
      const a=(j%2?1:-1)*(.044+.013*j);
      flight(t,-1.13+j*.166,4.1+j*.166,.56+a,.15+.45*a,-.055,.21+.043*(j%4),j*1.71,0);
    }
    for(let j=0;j<5;j++){
      flight(t,-.72+j*.315,3.06+j*.315,.19+j*.037,.08+j*.025,.081*sin(j*4),.34+.09*(j%3),j*2.19,1);
    }
    flight(t,-.14,2.26,.87,.17,-.043,1.19,.33,2);
    flight(t,.23,2.73,.92,.31,-.069,.82,3.27,2);
    flight(t,.46,2.95,.77,.24,.059,.54,1.76,2);
  }
  function opening(t){
    const fall=clamp((t-.075)/.95);
    const y=mix(-u*.215,h*.5,.19*fall+.81*fall**2.35)
      +u*.037*sin(clamp((t-1.025)/.29)*PI)*(1-ease(t,1.025,1.315));
    const hit=ease(t,1.245,1.69),fan=ease(t,1.65,2.10);
    const x=w*(.5-.094*fan)-u*.086*(1-ease(fall)),r=u*(.164+.066*fall);
    atmosphere(t*3.4/2.6);
    const source=h*.281,entry=x-r*.42,gate=x+.42*r,angle=h*.464,mid=h*.504;
    // Build a white incident shaft from a soft penumbra and a narrow core.
    if(hit>0)group(()=>{
      const X=entry*hit,Y=mix(source,angle,hit);
      for(let k=1;k<=18;k++){
        const b=u*(.002+k*k*.00043);
        draw([0,source-b,X,Y-b*.22,X,Y+b*.22,0,source+b],k<=3?'#fffbee76':'#fffbe424');
      }
      draw([0,source,X,Y],null,'#fffef8',2.1);glow(X,Y,u*.13,u*.098,'#fffbe2',.86);
    },0,0,1,0,hit);
    if(fan>0){
      const reach=w-gate;
      for(let j=6;j>=0;j--){
        const n=ease(t,1.65+j*.025,1.95+j*.025);
        if(!n)continue;
        const dy=(j-2.53)*.104*h*n,band=.046*h*n,co=palette[j][2];
        const X=reach*n,Y=mid+dy;
        group(()=>{
          const length=Math.hypot(X,dy);
          const tint=grad(0,-band*1.9,0,band*1.9,co+'00',co+'37',co+'de',co+'43',co+'00');
          draw([0,-2,length,-band*1.9,length,band*1.9,0,2],tint);
          draw([0,-1.2,length,-band*.26,length,band*.26,0,1.2],grad(0,0,length,0,'#fffffae8',co+'bc',co+'28'));
          draw([0,0,length,0],null,grad(0,0,length,0,'#fff','#fffdf6a6','#ffffff10'),1.35);
        },gate,mid,1,Math.atan2(Y-mid,X),.92*n);
      }
    }
    background.getContext('2d').drawImage(canvas,0,0,w,h);
    group(()=>crystal(r,-.55+fall*2.5+t*.38,background,x,y,1,'#a2c7ef'),x,y);
    if(hit>.9)group(()=>{
      const v=ease(t,1.645,1.815);
      glow(entry,angle,u*.113,u*.067,'#fffcde',.9);
      draw([entry,angle,x,mid+4,mix(x,gate,v),mid],null,'#fffdf3a6',2);
      glow(gate,mid,.19*u,.094*u,'#fff9df',v);
      glint(gate,mid,u*(.057+.074*sin(PI*v)),'#fff6d0',v);
    },0,0,1,0,ease(hit,.9,1));
  }
  // Prepaint each piece of filigree once, retaining just the current pair.
  function surround(i){
    if(frames.has(i))return frames.get(i);
    const sheet=surface(w,h,min(1.42,1850/max(w,h))),p=pen(sheet);
    const [ink,shade,hue]=palette[i];
    p.c.fillStyle=p.sun(w/2,h*.47,max(w*.58,h*.66),hue,shade,ink,ink);
    p.c.fillRect(0,0,w,h);
    p.group(()=>paintWindow(p,i),w/2,h/2,s);
    p.glow(w/2,h*.49,u*.326,u*.335,ink,.21);
    const vignette=p.sun(w/2,h/2,Math.hypot(w,h)*.55,ink+'00',ink+'00',ink+'40',ink+'cf');
    p.c.fillStyle=vignette;p.c.fillRect(0,0,w,h);
    if(frames.size>=2)frames.delete(frames.keys().next().value);
    frames.set(i,sheet);return sheet;
  }
  // The bezel stays aligned. The subject on its own layer can fold, pluck
  // or unfurl across two illuminated panes without a moving wipe edge.
  function bed(i,t,alpha=1,turn=0){
    const frame=surround(i);
    const angle=(i===0?0:.034*Math.sin(t*1.75))+turn;
    const k=1.01+Math.hypot(angle,.004)*max(w,h)/u+.4*depth+.66*Math.hypot(cameraX,cameraY)/u;
    group(()=>c.drawImage(frame,-w*k/2,-h*k/2,w*k,h*k),w/2+.32*cameraX,h/2+.32*cameraY,1,angle,alpha);
  }
  function subject(i,t,alpha=1,arriving=1){
    const [,,tone,light]=palette[i],lag=1-arriving;
    const lift=[0,0,-5,0,0,-7,0][i]*sin(PI*t);
    const size=[1.05,1.12,.98,1.06,1.01,1.38,1.05][i];
    group(()=>{
      const angle=t*1.89-1.68;
      glint(169*cos(angle),169*sin(angle),36,light);
      glint(-169*cos(angle),-169*sin(angle),15,tone);
      group(()=>{
        if(i===1)c.scale(arriving,1);
        if(i===3)c.scale(1,.36+.64*arriving);
        if(i===5)c.scale(1,.18+.82*arriving);
        ornament(i,t*1.18);
      },0,lift+[0,0,0,59,0,-17,0][i]*lag,size,
        [0,0,-.66,0,-1.12,.21,0][i]*lag+(i===6?-.22*(1-ease(t,.25,.84)):0));
    },w/2+cameraX,h/2+cameraY,s*(1+depth),0,alpha);
  }
  function transform(i,q){
    const a=sin(PI*q),[,,tone,light]=palette[i],next=palette[i+1][2];
    const wire=grad(-145,-144,146,140,light,'#fff8cc','#e8a050',ivory,next);
    if(i===0){
      // A heartbeat straightens into twelve plucked strings, from the centre out.
      for(let n=0;n<12;n++){
        const x=(n-5.5)*10;
        const f=ease(q,.12*abs(x)/55,.82+.17*abs(x)/55);
        const path=new Path2D();
        const y=(n-5.5)*3*(1-f);
        path.moveTo(mix(-w*.51/s,x,f),mix(y,-55,f));
        path.bezierCurveTo(-38*(1-f)+x*f,-55*a+y,44*(1-f)+x*f,88*a+y,mix(w*.51/s,x,f),mix(y,59-abs(x)*.17,f));
        draw(path,null,wire,1.34);
        glint(mix(-120,x,f),mix(y,-55,f),16,light);
      }
      halves(()=>glint(q*203,0,60,light));
    }else if(i===1){
      // Twelve pairs of string ends hinge out into the sun's 24 spokes.
      for(let n=0;n<12;n++){
        const x=(n-5.5)*10,f=ease(q,n*.016,.76+n*.02);
        group(()=>halves(d=>{
          const r=mix(57,d===1?144:105,f)+sin(PI*f)**2*(105+62*cos(n*1.05));
          const y=d*r;
          draw([0,d*21*f,3*a,y*.62,0,y,-6*a,y*.62,0,d*21*f],tone+'ae',wire,1.28);
          jewel(0,y,3,6,light);glint(0,y,17,light);
        }),x*(1-f),0,1,(n-5.5)*PI/12*f+.5*f);
      }
      glow(0,0,115,115,'#ffdd67',a);
    }else if(i===2){
      // The sun closes into a seed. Paired rays hinge at a growing midrib.
      for(let n=0;n<9;n++){
        halves(()=>{
          const f=ease(q,n*.031,.7+n*.031),a0=(n+.5)*PI/9;
          const len=129+85*a;const X=len*sin(a0),Y=len*cos(a0);
          const startX=mix(X*.48,0,f),startY=mix(Y*.48,94-22*n,f);
          const tipX=mix(X,88-46*(n/8)**4,f),tipY=mix(Y,34-20*n,f);
          leaf(startX,startY,tipX,tipY,11+19*f,grad(startX,startY,tipX,tipY,next,'#f3e48a'),gold,1.14);
          glint(tipX,tipY,18,light);
        });
      }
      draw([0,96,0,96-216*q],null,ivory,2.5);glint(0,96-216*q,72,ivory);
    }else if(i===3){
      // Leaf tips bend in opposite currents and become the two wave crests.
      radial(2,()=>{
        for(let n=0;n<9;n++){
          const f=ease(q,n*.024,.77+n*.024);
          const line=new Path2D();
          for(let j=0;j<=44;j++){
            const v=j/44,r=(145+126*a-9*n)*(1-.89*v),b=v*5.83+f*.65;
            const X=mix(v*(99-3*n),r*cos(b),f);
            const Y=mix(92-n*20-57*v,r*sin(b),f);
            line.lineTo(X,Y);
            if(j===44)glint(X,Y,19,next);
            if(j===7&&n%2===0)oval(X,Y,4,4,next,ivory,.89);
          }
          draw(line,null,n%2?wire:next,n%2?1.45:3);
        }
      },q*.74);
    }else if(i===4){
      // Uncurl the two crests into paper. The outer corners meet at the seal.
      group(()=>{
        const h=67*(.11+q*.89),x=122;
        const paper=grad(0,-75,0,84,'#c3f9ec',next,'#122764');
        const top=new Path2D();top.moveTo(-x,-h);
        top.bezierCurveTo(-x+39,-h-a*114,65,-h+a*99,x,-h);
        top.lineTo(x,h);top.bezierCurveTo(65,h+a*88,-67,h-a*83,-x,h);top.closePath();
        draw(top,paper,wire,1.92);
        halves(()=>{
          draw([x,-h,x,h,x*(1-q),h*.23],palette[5][1],wire,1.64);
          glint(x*(1-q),h*.23,30,light);
        });
        draw([-x,h,0,-5,x,h],paper,wire,1.45);
        for(let n=0;n<18;n++){
          const b=n*2.4,r=115+52*sin(b);
          oval(r*cos(b-q),r*sin(b-q),1+n%4,1+n%4,light,ivory,.65);
        }
      },0,0,1,-1.22*(1-q));
    }else if(i===5){
      for(let j=0;j<28;j++){
        const angle=TAU*j*.618+q*1.2,R=620*(.08+q*(.61+j%4*.15));
        group(()=>draw('M0 0 Q-45 -20 -22 -42 Q17 -55 0 0',j%2?'#8873cf':'#ce94de',ivory,.9),
          R*cos(angle),R*sin(angle),.47+j%5*.21,q*4+j,.84);
      }
    }
  }
  // A soft optical mask propagates from a feature of the outgoing emblem.
  // Compute the travel time once per pixel, then advance its leading edge.
  let field;
  function fronts(i){
    const k=315/max(w,h),W=Math.ceil(w*k),H=Math.ceil(h*k);
    const matte=surface(W,H),ctx=matte.getContext('2d');
    const pixels=ctx.createImageData(W,H),delay=new Float32Array(W*H);
    let high=0,low=1;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const X=2*(x+.5)/W-1,Y=2*(y+.5)/H-1;
      const angle=Math.atan2(Y*h,X*w);
      const radius=Math.hypot(X*w,Y*h)/Math.hypot(w,h);
      let f;
      if(i===-1)f=Math.hypot(X-.77,(Y+.58)*1.1)-.06*cos(angle*6);
      if(i===0)f=abs(Y-.075*sin(X*10)*Math.exp(-X*X*6))+.22*abs(X);
      if(i===1)f=.46*abs(X)+.54*(1-Y)+.13*sin(24*X+Y*6);
      if(i===2)f=radius*(1+.24*cos(8*angle+radius*2));
      if(i===3)f=.74*radius+.24*sin(2*angle+radius*7);
      if(i===4)f=1-abs(.71*Y+.31*abs(X))+.09*sin(X*4+Y*3);
      if(i===5)f=radius*(1+.11*sin(angle*7));
      low=min(low,f);high=max(high,f);delay[y*W+x]=f;
    }
    for(let n=0;n<delay.length;n++)delay[n]=(delay[n]-low)/(high-low);
    return {i,matte,ctx,pixels,delay};
  }
  function pass(i,t,q){
    if(field?.i!==i)field=fronts(i);
    const {matte,ctx,pixels,delay}=field;
    const width=i===5?.5:.28,edge=q*(1+2*width)-width;
    const buffer=pixels.data;
    for(let n=0;n<delay.length;n++){
      const z=clamp(.5+(edge-delay[n])/(2*width));
      buffer[4*n+3]=255*z*z*(3-2*z);
    }
    ctx.putImageData(pixels,0,0);
    const stage=background.getContext('2d');
    stage.save();
    stage.globalCompositeOperation='copy';
    stage.drawImage(canvas,0,0,w,h);
    stage.globalCompositeOperation='destination-out';
    stage.drawImage(matte,0,0,w,h);
    stage.restore();
    const angle=turns[i+1];
    bed(i+1,t,1,-angle*(1-q)*(1-q));
    group(()=>c.drawImage(background,0,0,w,h),0,0,1,0,1-ease(q,.88,1));
  }
  // The same plume carries the scent across the cut. Its path follows the
  // motion of the subject and keeps travelling after the old window has gone.
  function vapour(i,phase,alpha=1){
    if(phase<=0||phase>=1)return;
    const distance=sin(phase*PI),burst=ease(phase,.14,.7);
    const width=Math.min(w/h,1.8)*168+142;
    const arc=(z,side,line)=>{
      const v=z*1.45-(1-phase)*.42;
      const length=width*(.11+v*.86);
      const curl=sin(v*7.2-3*phase+line*.09);
      const undulation=sin(v*4.7+phase*4.2);
      const offset=(line-5)*3.3*(.07+sin(z*PI)**2);
      const ripple=offset+curl*21*burst;
      if(i===0)return [side*length,ripple-68*undulation*burst];
      if(i===1)return [side*(43+92*sin(v*3.7+phase*1.6)+ripple),200-465*v];
      if(i===2)return [side*(100+89*curl+ripple),171-492*v+undulation*64];
      if(i===3){
        const turn=v*5.1+phase*2,r=76+201*v+offset;
        return [side*cos(turn)*r,side*sin(turn)*r];
      }
      if(i===4)return [side*length,-125*cos(v*4.8-2*phase)+ripple];
      if(i===5)return [side*(88+75*curl+ripple),117-411*v];
      return [side*(73+79*undulation+ripple),171-427*v];
    };
    const aroma=palette[(i+1)%7][3];
    group(()=>{
      c.globalCompositeOperation='screen';
      for(const side of [-1,1]){
        for(let l=0;l<11;l++){
          const path=new Path2D();
          const first=arc(0,side,l),last=arc(1,side,l);
          const fog=grad(...first,...last,aroma+'00',aroma+'6e','#fff7e5e5',aroma+'47',aroma+'00');
          for(let j=0;j<=55;j++)path.lineTo(...arc(j/55,side,l));
          group(()=>draw(path,null,fog,l%5===0?1.07:8),0,0,1,0,l%5===0?.61:.073);
        }
        for(let n=0;n<46;n++){
          const z=(n*.619+phase*.71)%1;
          const [X,Y]=arc(z,side,4+4*sin(n*7.315));
          const r=sin(PI*z)*(.7+1.7*(n%9===0));
          oval(X+11*sin(n*8),Y+14*cos(n*16),r,r,aroma+'c4');
        }
      }
    },w/2,h/2,s,0,alpha*distance**1.6);
  }
  function scene(i,time){
    const t=gesture(i,time),v=clamp((time-beats[i]+overlaps[i])/overlaps[i]);
    const q=ease(v),clock=stops[i]+time;
    const turn=turns[i+1];
    bed(i,clock,1,turn*q*q);
    if(i<6&&q>0)pass(i,clock,q);
    const alpha=i===5?1-q:i===6?1-ease(q,.22,.9):1-ease(q,.06,.53);
    subject(i,t,alpha);
    if(i<6&&q>0){
      subject(i+1,0,i===5?q:ease(q,.5,.95),i===5?1:ease(q,.25,.94));
      group(()=>transform(i,q),w/2+cameraX,h/2+cameraY,s*(1+depth),0,sin(PI*q));
    }
    // Fragrance enters ahead of the movement and lingers into the next pane.
    const lead=.31,trail=.22;
    if(i>0&&time<trail)vapour(i-1,1-(trail-time)/(lead+overlaps[i-1]+trail),i===6?.53:1);
    vapour(i,(time-beats[i]+overlaps[i]+lead)/(lead+overlaps[i]+trail),i===5?.53:1);
    dust(clock,w,h,77,ivory);
  }
  function ornament(i,t){
    const [black,low,tone,light]=palette[i];
    const grow=ease(t,.2,.8),open=ease(t,.72,1.21),pulse=sin(PI*grow);
    const trim=grad(-86,-107,117,92,'#9d5c29','#ffffdc','#e4a346','#fffad2','#86502b','#ffde7b');
    const enamel=grad(-90,-126,101,138,light,tone,low,black);
    const edge=(shape,f,a=2)=>{draw(shape,f,'#370e1ba8',a+2.4);draw(shape,null,trim,a)};
    const spark=(x,y,r=26)=>glint(x,y,r,light);
    if(i===0){
      // Tension builds in the wire, then the two free ends recoil.
      const throb=.94+.16*sin(grow*PI)**4+.045*sin(grow*3*PI);
      halves(d=>group(()=>{
        edge('M0 110 C-9 81 -126 17 -110 -54 C-104 -106 -26 -109 0 -58Z',enamel,3);
        edge('M0 94 C-23 53 -105 8 -99 -46 C-92 -109 -11 -88 -24 -42 C-34 -11 -79 -27 -62 -49 C-50 -62 -39 -42 -51 -38',low,1.9);
        draw('M0 88 Q-25 53 -70 20 Q-32 28 0 0',black,ivory,.95);
        for(let j=0;j<5;j++)jewel(-16-j*10,57-j*9.6,2.4,4.1,light);
        jewel(-49,-52,10,19,tone);jewel(-49,-52,5,9,light);
      },-d*open*103,0,throb,d*open*.28));
      // One uninterrupted pulse from edge to edge, independent of the bezel.
      const span=w/(2*s)+200;
      const dy=sin(24*t)*open*(1-open)*59;
      const height=.61+.43*throb;
      for(let j=-1;j<=1;j++){
        group(()=>{
          const line=[-span,0,-151,0,-132,-6,-116,6,-103,0,-64,0,
            -39,-16*height,-26,17*height,-14,-31*height,0,dy,
            14,-31*height,26,17*height,39,-16*height,64,0,103,0,116,6,132,-6,151,0,span,0];
          draw(line,null,'#7e3a3c96',j?2.8:4);
          draw(line,null,j?'#ffd79a':ivory,j?1:2);
        },0,j*4.1);
      }
      glint(mix(-span,span,ease(t,.02,.86)),0,55,light);
      spark(0,0,25+pulse*68);
    }else if(i===1){
      halves(d=>group(()=>{
        edge('M0 77 C135 62 63 -3 98 -73 C116 -116 42 -123 42 -76 C42 -42 112 38 0 55Z',enamel,4);
        edge('M4 67 Q109 56 65 -48 C43 -107 101 -106 86 -80 Q80 -68 71 -80',null,1.7);
        jewel(71,-79,7,12,light);leaf(4,74,64,44,10,low);
        for(let j=0;j<6;j++){
          const x=5+j*9,wiggle=sin(t*32-j*.84)*pulse*9;
          const p=new Path2D();p.moveTo(x,-49);p.quadraticCurveTo(x+wiggle,0,x,58-j*1.75);
          draw(p,null,ivory,1.14);oval(x,-49,2.6,3,gold);
        }
        edge([0,-51,67,-51],null,5);edge([0,84,35,84,41,95,0,95],low,2);
      },d*open*102,0));
      for(let j=0;j<4;j++){
        const k=clamp((t-.27-.124*j)/.63);
        if(k>0&&k<1)group(()=>oval(0,0,150*k,150*k,null,ivory,2),0,0,1,0,1-k);
      }
    }else if(i===2){
      radial(24,j=>{
        const r=(j%2?110:144)+open*66;
        edge([0,-r,13,-73,0,-61,-13,-73,0,-r],j%2?low:enamel,1.4);
        draw([0,-r,0,-71,12,-75],light+'ad');
        if(j%2===0)jewel(0,-109,3,7,ivory);
      },.39*grow);
      for(const r of [61,68,77])oval(0,0,r,r,null,trim,2.4);
      radial(10,()=>group(()=>{
        edge('M0 0 Q-62 -3 -45 -46 Q-18 -66 0 -64 Q-20 -25 0 0',enamel,1.2);
      },0,-68*grow,1,.87*grow),-.6*grow);
      glow(0,0,108,108,'#ffe773',grow);spark(0,0,grow*140);
    }else if(i===3){
      halves(d=>group(()=>{
        edge('M0 121 Q6 32 67 -23 C132 -79 58 -132 32 -83 C18 -58 57 -44 58 -69 Q54 -80 46 -74',null,3);
        for(let j=0;j<8;j++){
          const g=.58+.42*ease(t,.2+j*.051,.48+j*.046);
          group(()=>{
            const len=74+sin(PI*j/7)*46-4*j;
            leaf(0,0,len,-58,31-j, enameled(j),trim,1.5);
            for(let l=1;l<5;l++)draw([len*l/5,-58*l/5,len*(l+.16)/5,-58*l/5-10],null,'#fff4a595',.8);
          },3+j*2,94-j*24,g,-.04*j+sin(t*5+j)*.035);
        }
        function enameled(j){return j%2?enamel:grad(0,0,70,-60,low,tone,light)}
        leaf(1,108,4,-124,15,tone,trim,2);
      },d*open*92,0,1,-d*open*.54));
      spark(0,94-202*grow);
    }else if(i===4){
      radial(2,()=>group(()=>{
        edge('M-139 57 C-93 85 -152 -91 -26 -110 C99 -135 123 21 44 27 C-7 30 6 -33 41 -13 Q24 -16 21 1 C64 21 62 -56 -1 -45 C-66 -31 -22 120 -139 57',enamel,2.6);
        for(let j=0;j<5;j++)group(()=>draw('M-139 57 C-80 102 -145 -91 -26 -110 C99 -135 123 21 44 27 Q19 27 21 1',null,j%2?ivory:trim,1.7),0,0,1-j*.086);
        for(let j=0;j<9;j++){
          const a=j*.21+t*.31;
          oval(102*cos(a),96*sin(a),7-j*.59,7-j*.59,light+'88',ivory,.8);
        }
      },-open*65,0),.68*grow);
      jewel(0,0,14,24,light);spark(0,0,38*pulse);
    }else if(i===5){
      const rise=91*grow;
      group(()=>{
        edge([-102,-45,102,-45,102,69,-102,69,-102,-45],enamel,2);
        edge([-101,-45,0,14-rise*1.61,101,-45],grad(0,-90,0,26,light,low),2);
        edge([-102,68,-102,-44,0,17,102,-44,102,68,-102,68],low,2.5);
        edge([-101,68,0,-3,101,68],enamel,1.6);
        halves(()=>draw([73,53,87,53,87,33,70,48],null,ivory,1));
      },0,open*159,1,-open*.28);
      for(let k=2;k>=0;k--)radial(6,n=>{
        group(()=>edge('M0 3 C-52 -27 -15 -64 21 -38 Q40 -20 0 3',k%2?low:enamel,1.56),0,-open*(100+k*46+n*8),.46+.28*k,open+n*.13);
      },k*.55+.33*grow);
      jewel(0,0,6,10,light);
    }else{
      halves(d=>group(()=>{
        for(let j=0;j<20;j++){
          const z=j/19,wide=58+42*sin(PI*z),b=132-180*z;
          const tip=b-86+sin(6*t+z*4)*10;
          const p=new Path2D();p.moveTo(0,b);p.bezierCurveTo(22,b-59,wide,tip+66,wide*.84,tip);p.quadraticCurveTo(wide*.93,tip+60,0,b);
          draw(p,j%3?low:tone,trim,1.1);
        }
      },0,0,1,-d*.12*pulse));
      leaf(0,140,0,13,5,ivory);
      for(const [r,col] of [[51,enamel],[41,black],[34,tone],[26,black]])oval(0,-23,r,r*1.21,col,trim,2);
      radial(36,()=>draw([0,-27,0,-37],null,gold,.73));
      spark(-9,-33,14);
    }
  }

  function pupil(t){
    const enter=ease(t,-overlaps[6],0),open=ease(t,-.34,.315);
    const gather=ease(t,.275,.79),dive=ease(t,.93,1.58);
    const a=min(w*.461,h*.86),k=a/480;
    const cy=h*.5-s*24*(1-open);
    const iris=66+131*open;
    const throat=30+45*open+14*gather;
    const zoom=Math.exp(3.4*dive*dive);
    c.fillStyle='#100d20';c.fillRect(0,0,w,h);
    glow(w/2,cy,w*.63,h*.67,'#564570',.68*(1-dive));
    group(()=>{
      // Sweep two finely traced lids from the ocellus of the last feather.
      // The iris and pupil keep their own dimensions as the lids separate.
      const width=50+430*ease(t,-.45,.4),height=65+93*open;
      const eye=new Path2D();
      eye.moveTo(-width,0);
      eye.bezierCurveTo(-width*.32,-height*1.39,width*.32,-height*1.39,width,0);
      eye.bezierCurveTo(width*.31,height*1.25,-width*.31,height*1.25,-width,0);
      const edging=grad(-width,-40,width,60,'#80506c','#f6c38e','#fff8d5','#866091','#d9ad89');
      if(dive<.93){
        for(let n=5;n>0;n--)group(()=>draw(eye,null,n===1?edging:'#af8ba65a',n===1?1.68:.74),0,0,1+.017*n*open,0,(1-dive)*enter);
      }
      group(()=>{
        c.clip(eye);
        const back=grad(0,-height,0,height,'#120b21','#765f8c','#f6e6d1','#b398ba','#392849');
        c.fillStyle=back;c.fillRect(-width,-200,width*2,400);
        halves(()=>{
          for(let j=0;j<9;j++)group(()=>{
            draw('M154 -120 Q305 -106 476 0 Q292 -62 191 -56',null,'#e7cda882',1.3);
          },0,j*20,1,-.04*j);
        });
        oval(0,0,iris,iris,sun(0,0,iris,'#0a071c','#140d28','#b17374','#66518e','#100c28'),edging,2);
        group(()=>{
          // Radial fibres stop at the limbus instead of running to the screen.
          const radius=throat*188/iris;
          radial(372,j=>{
            const v=sin(j*175.97)*.5+.5;
            const y=-radius-7-22*v;
            const len=149+33*sin(j*17.49)**2;
            const line=new Path2D();line.moveTo(0,-radius+2);
            line.bezierCurveTo(6*sin(j*52),y,-10*v,-145,1,-len);
            draw(line,null,['#e8b777ab','#c69ce2a3','#380f3a99','#ffefdb8f','#6853b4'][j%5],.55+1.05*v);
          },-.1*gather);
          const g=sin(gather*PI);
          radial(7,j=>{
            const col=palette[j][2],y=-184+(185-radius)*gather;
            glow(0,y,58,88,col,g*.85);
            for(let n=-3;n<=3;n++){
              draw([n*4,-180,n*2,y,0,y+12],null,col+'c6',1.45);
            }
            glint(0,y,36,col,g);
          },.22+gather*.29);
        },0,0,iris/188,0,open*(1-dive));
        oval(0,0,throat,throat*1.18,sun(0,0,throat*1.22,'#02030b','#050413','#11081d','#3f2455'),edging,.92);
        group(()=>{
          oval(-.275*iris,-.34*iris,iris*.076,iris*.046,'#fffcece3');
          oval(-.38*iris,-.26*iris,iris*.018,iris*.016,'#fffcecbd');
          draw('M31 112 Q112 78 120 17 Q123 77 31 112','#f8ebd898');
        },0,0,1,0,open*(1-dive));
        c.fillStyle=grad(0,-height,0,0,'#13091fc9','#28103500');
        c.fillRect(-width,-height,width*2,height);
      });
      draw(eye,null,edging,2.1);
    },w/2,cy,k*zoom,0,1);
    const flash=ease(t,1.345,1.7);
    if(flash>0)glow(w*.628,h*.45,w*.87,h*.72,'#ab9e8a',flash*.66);
  }
  function render(t){
    travel(t);
    if(t<start){
      opening(t);
      const q=ease(t,start-.49,start);
      if(q>0){
        pass(-1,t,q);
        subject(0,0,ease(q,.27,1));
        glow(w*(.84-.34*q),h*(.27+.23*q),u*.42,u*.32,'#fff5df',sin(PI*q)*.83);
      }
    }else if(t<eye){
      const i=stops.findIndex(at=>at>t)-1;
      scene(i,t-stops[i]);
      if(i===6&&t>eye-overlaps[6]){
        const q=ease(t,eye-overlaps[6],eye);
        const layer=background.getContext('2d');
        layer.drawImage(canvas,0,0,w,h);
        pupil(t-eye);
        group(()=>c.drawImage(background,0,0,w,h),0,0,1,0,1-q);
      }
    }else pupil(t-eye);
    return t>=eye?'eye':t>=start-.24?'night':'day';
  }
  return {render,resize,end,clear(){frames.clear();field=null;background=null;canvas.width=1;canvas.height=1}};
}
