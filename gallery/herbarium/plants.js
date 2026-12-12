/* Each specimen is drawn from curves and grows from its own nodes. */
(() => {
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const jitter = n => { const v = Math.sin(n * 127.1 + 42.7) * 43758.5453; return v - Math.floor(v); };
  const point = (p, t) => {
    const u = 1 - t;
    return [u*u*u*p[0] + 3*u*u*t*p[2] + 3*u*t*t*p[4] + t*t*t*p[6],
      u*u*u*p[1] + 3*u*u*t*p[3] + 3*u*t*t*p[5] + t*t*t*p[7]];
  };
  // Child growth follows the actual length of its parent, even when scrubbing backwards.
  const bud = (parent, node, span) => ease((parent - node) / span);
  const heading = (p,t) => {
    const a = point(p, t-.001), b = point(p, t+.001);
    return Math.atan2(b[1]-a[1], b[0]-a[0]);
  };
  function axis(c,p,g,w,base,light) {
    if (g < .001) return;
    const a=point(p,g);
    // Split the cubic at the apex, keeping the root and all nodes fixed.
    const q=[p[0]+g*(p[2]-p[0]),p[1]+g*(p[3]-p[1])];
    const r=[q[0]*(1-g)+g*(p[2]*(1-g)+g*p[4]),q[1]*(1-g)+g*(p[3]*(1-g)+g*p[5])];
    c.lineCap='round';
    c.beginPath(); c.moveTo(p[0],p[1]); c.bezierCurveTo(...q,...r,...a);
    c.lineWidth=w*(.48+.52*g); c.strokeStyle=base; c.stroke();
    c.lineWidth=w*.28; c.strokeStyle=light; c.stroke();
  }
  const tips=[];
  function bead(c,x,y,r) {
    if(r<.15)return;
    const glass=c.createRadialGradient(x-r*.22,y-r*.29,0,x,y,r);
    glass.addColorStop(0,'#fffff4');glass.addColorStop(.32,'#eaf2dc9e');
    glass.addColorStop(.73,'#50644c95');glass.addColorStop(1,'#ffffe9ec');
    c.fillStyle=glass; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  }
  function ground(c,x,y,w,g){
    if(!g)return;
    c.save(); c.translate(x,y); c.scale(w*g,6*g);
    const shadow=c.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#2932194a');shadow.addColorStop(1,'#57634300');
    c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
  }
  // Unfold a twisted blade along its midrib. Each face receives different light.
  function ribbon(c,p,g,width,seed){
    if(g<.005)return;
    const left=[],right=[],spine=[];
    for(let j=0;j<=32;j++){
      const u=j/32,t=g*u,[x,y]=point(p,t),a=heading(p,t);
      const w=width*Math.sqrt(g)*Math.pow(1-u, .76)*(.35+Math.sin(u*3.2))*
        (.26+.74*Math.abs(Math.cos(seed+u*2.65)));
      left.push([x-w*Math.sin(a),y+w*Math.cos(a)]);
      right.push([x+w*Math.sin(a),y-w*Math.cos(a)]);
      spine.push([x,y]);
    }
    const tip=spine[32];
    for(const edge of [left,right]){
      const dark=edge===left;
      const color=c.createLinearGradient(p[0],p[1],...tip);
      color.addColorStop(0,dark?'#283e23':'#526739');
      color.addColorStop(.51,dark?'#657e38':'#a5b25b');
      color.addColorStop(1,dark?'#9aab5b':'#dbd98a');
      c.fillStyle=color;c.beginPath();c.moveTo(...spine[0]);
      for(const v of edge)c.lineTo(...v);
      for(let j=32;j>=0;j--)c.lineTo(...spine[j]);
      c.fill();
    }
    axis(c,p,g,.58,'#53632f9c','#fff5a3');
  }
  function grass(c,time,wind) {
    for(const side of [-1,1]){
      const x=side<0?242:463,y=650, delay=side<0?0:.08;
      ground(c,x,y,108,ease((time-delay)*5));
      for(let i=0;i<21;i++){
        const seed=i+side*33, n=jitter(seed),m=jitter(seed+62);
        const g=ease((time-delay-.31*m)/(.36+n*.22));
        const h=105+351*n, spread=side*(15+142*m),root=x+side*(m*53-12);
        const p=[root,y,root+side*(n*81-22),y-h*.39,
          x+spread*.75+wind,y-h*(1.05+.3*m),x+spread+wind*1.9,y-h*(.68+.24*n)];
        ribbon(c,p,g,2.2+5*m,seed);
        if(g>.12&&i%3===0)tips.push(point(p,g));
        if(i%5===0)bead(c,...point(p,g),2.7*bud(time,.74+n*.13,.13));
      }
      for(let i=0;i<(side<0?4:3);i++){
        const n=jitter(i+side*7),root=x+i*side*8;
        const top=108+i*69+(side>0?62:0);
        const p=[root,y,root+side*55,405,x+side*(64+i*15)+wind,top+37,
          x+side*(49+30*i)+wind*2,top];
        const g=ease((time-delay-.047*i)/.65);
        axis(c,p,g,1.5,'#77773f','#fff3ba');
        for(let j=0;j<22;j++){
          const t=.76+j*.011, open=bud(g,t,.06)*bud(time,.38+t*.17+i*.043,.18);
          if(!open)continue;
          const [a,b]=point(p,t),angle=heading(p,t)+(j%2?1:-1)*(.25+.57*jitter(j+i))*open;
          const len=(9+19*(1-j/22)+n*10)*open;
          c.save();c.translate(a,b);c.rotate(angle);
          c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.6,1,len+8*open,0);
          c.strokeStyle='#83713ec9';c.lineWidth=.65;c.stroke();
          c.fillStyle=j%3?'#a58e4c':'#dbbf7c';c.beginPath();c.ellipse(len,0,5*open,1.45*open,0,0,Math.PI*2);c.fill();
          c.restore();
        }
      }
    }
  }
  function spray(c,p,g,seed){
    if(g<.005)return;
    axis(c,p,g,1.25,'#655933','#adb27d');
    for(let j=0;j<36;j++){
      const t=j/37,u=bud(g,t,.17),n=jitter(seed*42+j);
      if(!u)continue;
      const [x,y]=point(p,t),a=heading(p,t)+(j%2?1:-1)*(.22+(.42+.55*n)*u)*(1-.49*t);
      const l=u*(12+11*n),dx=Math.cos(a)*l,dy=Math.sin(a)*l;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.47-dy*.1,y+dy*.47+dx*.1,x+dx,y+dy);
      c.quadraticCurveTo(x+dx*.6+dy*.066,y+dy*.6-dx*.066,x,y);
      c.fillStyle=n<.27?'#304d3c':n<.63?'#496748':n<.85?'#839661':'#aaaf72';c.fill();
      if(n>.5){c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*.9,y+dy*.9);c.lineWidth=.38;c.strokeStyle='#dedda7';c.stroke();}
    }
  }
  function wood(c,time,wind){
    const branches=[
      [244,650,114,541,219,294,108,134],[461,650,527,497,484,450,622,261],
      [227,651,145,597,149,492,48,438],[475,650,569,595,597,561,659,486]
    ];
    branches.forEach((base,k)=>{
      const p=base.slice(),side=k%2?1:-1;
      p[4]+=wind*.44;p[6]+=wind;
      const u=(time-.062*k)/.58,g=ease(u);
      ground(c,p[0],650,90,g);
      axis(c,p,g,k<2?4.2:2.6,'#665239','#bb9360');
      const count=k<2?13:6;
      for(let i=0;i<=count;i++){
        const seed=k*19+i,t=i===count?1:.13+i*.87/count,n=jitter(seed);
        const growth=bud(g,t-.001,.1)*.28+bud(u,1,.26)*.72;
        const open=i===count?bud(u,1,.35):bud(g,t,Math.min(.23,1-t))*.74+growth*.26;
        if(g<t||!open)continue;
        const [x,y]=point(p,t),a=heading(p,t),s=i%2?1:-1;
        const b=a+(i===count?0:s*(.45+.71*n)*open);
        const len=(k<2?107:66)*(.57+n*.54)*(1-.34*t)*open;
        const dx=len*Math.cos(b),dy=len*Math.sin(b);
        const twig=[x,y,x+dx*.4,y+dy*.22,x+dx*.82,y+dy*.66,x+dx,y+dy-8*open];
        for(let j=0;j<4;j++){
          const q=.23+j*.17,[bx,by]=point(twig,q),angle=b+(j%2?.69:-.69);
          const l=(18+32*jitter(seed*17+j))*open,tx=Math.cos(angle)*l,ty=Math.sin(angle)*l;
          spray(c,[bx,by,bx+tx*.36,by+ty*.48,bx+tx*.75,by+ty*.7,bx+tx,by+ty],bud(open,.17+j*.09,.52),seed+j);
        }
        if(open>.14){
          const [px,py]=point(twig,open);
          tips.push([38.5+.89*px,py]);
        }
        spray(c,twig,open,seed);
        if(i%3===1){
          const [bx,by]=point(twig,.37);
          for(let j=0;j<3;j++){
            const r=(4+jitter(seed+j)*3)*bud(time,.64+.05*j,.24)*open;
            if(!r)continue;
            const cx=bx+j*6*side,cy=by+Math.sin(j*3.8)*6;
            const skin=c.createRadialGradient(cx-r*.4,cy-r*.5,0,cx,cy,r);
            skin.addColorStop(0,'#b3bdb5');skin.addColorStop(.53,'#526474');skin.addColorStop(1,'#26362e');
            c.fillStyle=skin;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.fill();
            if(!j)bead(c,cx,cy+r*.72,r*.41*bud(time,.83,.17));
          }
        }
      }
    });
  }
  // Paired lobes open from a folded midrib. Their pitch changes as the frond unfurls.
  function pinna(c,x,y,angle,len,width,g,side,seed){
    if(g<.004)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(1,side);
    const reach=len*g,w=width*(.08+.92*g*g),bow=reach*(.28-g*(.25+jitter(seed)*.25));
    const mid=t=>bow*t*t+Math.sin(t*Math.PI)*reach*.07;
    const color=c.createLinearGradient(0,-w,reach,w+bow);
    color.addColorStop(0,'#233d24');color.addColorStop(.33,seed%3?'#4c692f':'#68803d');
    color.addColorStop(.8,seed%2?'#9fb05a':'#869f53');color.addColorStop(1,'#c6c878');
    c.fillStyle=color;c.beginPath();c.moveTo(0,0);
    const radius=t=>w*Math.pow(Math.sin(Math.PI*t),.62)*(1.26-.65*t);
    for(const s of [-1,1]){
      for(let j=0;j<13;j++){
        const t=s===-1?j/13:1-j/13,end=t-s/13;
        const offset=s*radius(t)*(s>0?.86:1);
        c.quadraticCurveTo(reach*(t+.04),mid(t)+offset*1.4,reach*end,mid(end)+s*radius(end)*(.5+jitter(j+seed)*.27));
      }
    }
    c.fill();
    c.beginPath();c.moveTo(0,0);
    for(let j=1;j<=12;j++){
      const t=j/12;
      c.lineTo(reach*t,mid(t));
      if(j<11)for(const s of [-1,1]){
        c.quadraticCurveTo(reach*(t+.035),mid(t)+s*w*.32,reach*(t+.098),mid(t+.098)+radius(t+.098)*s*.76);
        c.moveTo(reach*t,mid(t));
      }
    }
    c.strokeStyle='#e2e39e91';c.lineWidth=.52;c.stroke();c.restore();
  }
  function fern(c,time,wind){
    const stems=[
      [233,650,77,507,144,194,66,218],[470,650,635,500,478,371,647,349],
      [228,650,107,420,247,166,164,94],[474,650,501,441,470,196,596,172],
      [235,650,174,610,91,477,36,529],[468,650,539,583,589,525,662,590]
    ];
    stems.forEach((base,k)=>{
      const p=base.slice(),side=k%2?1:-1;
      const u=(time-[.10,.18,0,.055,.32,.39][k])/(k<4?.62:.41),g=ease(u);
      if(!g)return;
      p[4]+=wind*.55;p[6]+=wind*1.45+side*35*(1-g);
      ground(c,p[0],650,92,g);
      axis(c,p,g,2.5,'#47532b','#c3c36c');
      const total=[17,14,21,19,10,9][k];
      for(let i=0;i<total;i++)for(const s of [-1,1]){
        const t=.13+.85*(i+(s===1?.39:0))/total;
        if(t>=g)continue;
        const seed=i+41*k+12*s,n=jitter(seed);
        const profile=Math.pow(Math.sin((t-.095)*3.46),.68);
        const growth=bud(g,t,Math.min(1-t,.21))*(.56+.44*bud(u,t,.32));
        const a=heading(p,t)+s*(.16+growth*(.72+n*.31+.24*(1-t)));
        const len=profile*(k===2||k===3?81:54)*(.63+.54*n);
        pinna(c,...point(p,t),a,len,(4+9*profile)*(.69+n*.36),growth,s,seed);
        if(i===7&&s===1)bead(c,...point(p,t),3.1*bud(time,.81,.18));
      }
      // A contracting spiral carries the new tip until the final leaf opens.
      const [x,y]=point(p,g),a=heading(p,g),curl=1-bud(u,.67,.46);
      if(curl>.001){
        c.save();c.translate(x,y);c.rotate(a);c.scale(1,side);
        const r=(k<4?16:10)*curl*bud(u,0,.15);
        c.beginPath();c.moveTo(0,0);
        for(let j=1;j<=48;j++){
          const v=j/48,t=8.6*v;
          c.lineTo(Math.sin(t)*r*(1-.86*v),r*(1-Math.cos(t)*(1-.86*v)));
        }
        c.lineWidth=4*curl;c.strokeStyle='#50632f';c.stroke();
        c.lineWidth=1.35*curl;c.strokeStyle='#c7ce76';c.stroke();c.restore();
      }
      if(g>.04)tips.push([x,y]);
      pinna(c,x,y,a,26,5,1-curl,side,k);
    });
  }
  // The illumination layer shares the specimen's curves and leaf anatomy.
  window.RainBotany={tips,axis,bud,bead,ribbon,pinna,spray,point,heading,jitter,draw(c,type,time,breeze){
    tips.length=0;
    const wind=4*Math.sin(time*13.5)+2*Math.sin(time*24)+breeze;
    if(type==='grass-rain')grass(c,time,wind);
    else if(type==='woodrise'){
      c.save();c.translate(38.5,0);c.scale(.89,1);wood(c,time,wind);c.restore();
    }
    else fern(c,time,wind);
  }};
})();
