// A wrought fanlight, two enamelled leaves, and the silk sewn through their locks.
// The centre of the escutcheon is the origin. 400 units span one leaf.
(() => {
  'use strict';
  const R = 400, top = -520, H = 1180, res = 2;
  const { PI, sin, cos, min, max } = Math;
  const clamp = v => max(0,min(1,v));
  const ease = v => {v=clamp(v);return v*v*(3-2*v)};
  const ink='#0a0605', shadow='#170909', bronze='#5e3e23', brass='#8f6135', edge='#b68c55';
  let fixed, leaf;
  const hingeY=[-47,279,566];
  function texture(width,draw){
    const image=document.createElement('canvas');
    image.width=width*res; image.height=H*res;
    const c=image.getContext('2d');
    c.scale(res,res);c.translate(0,-top);
    c.lineJoin='round';c.lineCap='round';
    const wash=(x,y,u,v,...colors)=>{
      const g=c.createLinearGradient(x,y,u,v);
      colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));
      return g;
    };
    const path=(d,col=brass,w=1,fill)=>{
      const p=typeof d==='string'?new Path2D(d):d;
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(w){c.strokeStyle=col;c.lineWidth=w*.92;c.stroke(p)}
      return p;
    };
    const circle=(x,y,r,col,w,fill)=>{
      const p=new Path2D();p.arc(x,y,r,0,PI*2);return path(p,col,w,fill)
    };
    const local=(x,y,a,sx,sy,fn)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()};
    const gold=wash(100,-455,270,590,'#6b4323','#d0ac73','#50331d','#8e6536','#d6ae70','#5c3c25','#9b6b3f','#381c0d');
    const red=wash(0,-414,245,565,'#270609','#4a090c','#1b0406','#2e0609','#190507');
    function pearl(x,y,r){
      const g=c.createRadialGradient(x-r*.3,y-r*.5,0,x,y,r);
      g.addColorStop(0,'#e3cd99');g.addColorStop(.34,'#a77b47');g.addColorStop(1,'#391c0b');
      circle(x,y,r,brass,.67,g);
    }
    // Gilt cut-work: a blue-black undercut, a burnished face and a narrow bevel.
    const rail=(d,w=5,col=gold)=>{
      const p=path(d,ink,w+3);path(p,col,w);path(p,'#381c0d',w*.53);path(p,'#e3be8276',w*.19);
    };
    function quill(x,y,a,s,mirror=1){
      local(x,y,a,s*mirror,s,()=>{
        const tone=wash(-12,-10,13,-82,'#341b0d','#996e3a','#5c391c','#b0844e');
        path('M0 0C1 -31 28 -51 4 -89C10 -61 -6 -58 -9 -44Q-12 -33 -6 -27C-16 -36 -21 -27 -16 -19Q-15 -27 -10 -23C-5 -18 -6 -7 0 0Z',tone,1.05,'#320c0c');
        path('M0 0C-5 -40 15 -44 4 -89C15 -44 0 -31 0 0M-1 -9Q-5 -25 5 -44Q-8 -41 -6 -26Q-6 -32 -2 -33Q-7 -23 -1 -9',tone,.8,tone);
        path('M4 -33Q11 -53 20 -47C24 -44 18 -39 19 -43Q16 -46 13 -36C11 -29 4 -26 1 -18Q4 -30 13 -39Q7 -37 4 -33',tone,.9,'#7a4f26');
        path('M3 -42Q-2 -47 6 -60Q3 -51 4 -47M1 -13Q2 -25 6 -30',edge,.65);
      })
    }
    function scroll(x,y,a,s,m=1){
      local(x,y,a,s*m,s,()=>{
        const p='M0 0C42 -22 55 -93 16 -111C-25 -130 -49 -75 -14 -69C3 -66 9 -91 -6 -92C-12 -93 -13 -85 -8 -84';
        rail(p,3.5,brass);
        path('M0 -8C39 -32 41 -89 15 -104Q-2 -114 -16 -102M22 -24C46 -39 55 -81 29 -106',edge,.87);
        quill(9,-9,.54,.72);quill(34,-44,.24,.51,-1);pearl(-8,-84,2.15);
      })
    }
    function crystal(x,y,s){
      local(x,y,0,s,s,()=>{
        const g=wash(-12,0,13,0,'#2a0809','#863427','#330a0a','#1a0807','#82411f');
        path('M0 -28C4 -12 25 -2 0 23C-25 -2 -4 -12 0 -28Z',brass,1.5,g);
        path('M0 -22L-7 2L0 19L7 2ZM0 -22V19',edge,.85);
        pearl(-4,0,1.6);pearl(0,28,1.7);
      });
    }
    draw({c,path,circle,local,pearl,quill,gold,red,wash,rail,scroll,crystal});
    return image;
  }

  function casing({c,path,circle,local,pearl,quill,gold,red,wash,rail,scroll,crystal}){
    const rim=r=>'M0 '+(-72-r)+'A'+r+' '+r+' 0 0 1 '+r+' -72V660';
    path(rim(422),ink,47);path(rim(423),red,35);
    for(const [r,weight] of [[399,1],[402,4],[407,1],[410,1],[435,1],[439,5],[445,1]]){
      path(rim(r),gold,weight);
    }
    // A chased running border of alternating florets, inlaid into the arch.
    for(let j=0;j<21;j++){
      const a=PI*(j+.5)/42;
      local(422*sin(a),-72-422*cos(a),a,1,1,()=>{
        path('M-16 1Q-7 -7 -1 0Q7 8 16 -1M-15 7Q-9 7 -1 0Q8 -7 16 -7',brass,.98);
        path('M-11 -6Q-4 -10 1 -3Q-7 -3 -11 -6M1 3Q5 9 11 6Q8 3 1 3',brass,.61,'#916838');
        pearl(0,0,1.85);
      })
    }
    const post=wash(397,0,465,0,'#030404','#634326','#0f0705','#34130b','#0e0907','#47130f','#150909','#2e1a0a','#030403');
    path('M398 -80H464V660H398Z',bronze,1.6,post);
    for(let j=0;j<=9;j++){
      const x=400+7*j;
      path('M'+x+' -72V655',j%3===0?gold:'#8e653c74',j%3===0?1.92:1);
      if(j%3===0)path('M'+(x+2)+' -72V655','#0d0707',2);
    }
    for(const y of [-72,279,589]){
      local(431,y,0,1,1,()=>{
        path('M-44 -14H44V-6Q29 0 29 16H-29Q-29 1 -44 -6Z',gold,2,shadow);
        path('M-44 -10H44M-38 -3H38M-32 8H32M-30 11H30M-32 19H32',brass,1.5);
        for(let k=-4;k<=4;k++)pearl(k*7,1,1.83);
        quill(0,-7,-.42,.77);quill(0,-7,.42,.77,-1);
        crystal(0,-17,.75);
      })
    }
    // The pin faces and the moving straps use the same three axes.
    const spindle=wash(393,0,409,0,ink,bronze,'#c7985b',bronze,ink);
    for(const y of hingeY){
      path('M395 '+(y-27)+'h12v54h-12Z',bronze,1,spindle);
      for(const dy of [-24,-17,-7,7,17,24]){
        local(401,y+dy,0,1,1,()=>{
          path('M-9 -2H9V2H-9Z',brass,.9,spindle);
          path('M-6 -1H4',edge,.84);
        });
      }
      for(const sign of [1,-1]){
        local(401,y+30*sign,0,1,sign,()=>{
          path('M-5 -3Q-6 3 0 9Q6 3 5 -3Z',brass,1,spindle);
          pearl(0,1,2.8);
        });
      }
      path('M406 '+(y-5)+'h24l9 5 -9 5h-24z',bronze,1,shadow);
      for(const x of [414,428])pearl(x,y,2.7);
    }
    // The paired iron brackets suspend chains on the outside of the moving leaves.
    rail('M454 146C462 -27 458 -169 565 -208C611 -225 624 -252 626 -276C624 -237 604 -164 534 -154C493 -151 469 -111 468 -61',3,bronze);
    path('M464 62Q449 -167 571 -205Q613 -220 626 -276M456 -52C460 -191 577 -78 550 -174Q543 -193 528 -171Q526 -158 542 -165',brass,1.4);
    scroll(463,-83,.22,.83);
    quill(491,-149,.87,1.25);quill(490,-149,.44,1.02,-1);
    quill(529,-188,1.15,.94,-1);quill(460,20,.17,1.09);
    for(const [x,y,z,s] of [[510,-147.2,12,.68],[556,-159.7,-37,1.03],[589,-181.9,-93,.56]]){
      circle(x,y,4.2,brass,1.2,ink);
      path('M'+x+' '+y+'V'+(z-27*s),bronze,1.2);
      for(let q=y+5;q<z-22*s;q+=10)pearl(x,q,1.21);
      crystal(x,z,s);
    }
    path('M0 -519C22 -484 58 -501 87 -463Q33 -479 0 -427',gold,2,shadow);
    path('M0 -512C22 -480 56 -495 75 -470Q23 -480 0 -436',brass,1,red);
    quill(3,-459,.98,.8);crystal(0,-478,1.26);
    for(const x of [17,26,34])pearl(x,-476-(x-22)*.43,1.55);
  }

  function panel({c,path,circle,local,pearl,quill,gold,red,wash,rail,scroll,crystal}){
    const rim=r=>'M0 '+(-72-r)+'A'+r+' '+r+' 0 0 1 '+r+' -72V660';
    const cut=path(rim(400)+'H0Z',null,0,wash(0,-462,192,662,'#0a0405fb','#250709ea','#0b0506ba','#120607d9','#0c0405fa'));
    c.clip(cut);
    const mist=c.createRadialGradient(18,-52,1,18,-52,371);
    mist.addColorStop(0,'#e3c28637');mist.addColorStop(.38,'#cd7d4813');mist.addColorStop(1,'#06020500');
    c.fillStyle=mist;c.fillRect(0,-420,400,824);
    path('M0 0L10 -448A376 376 0 0 1 376 -72Q300 -65 0 0Z','#8a5d3054',1,'#0f060765');
    // The upper quatrefoils converge on a tiny rosette above the lock.
    for(let j=0;j<10;j++){
      const a=(j+.5)*PI/20;
      local(0,-72,a,1,1,()=>{
        path('M0 -80L-28 -358Q0 -356 28 -358Z','#6a411f90',1);
        path('M0 -124C-3 -242 -46 -317 0 -358C46 -317 3 -242 0 -124Z','#9b6b3a6b',1.4,'#42090c53');
        path('M0 -124V-355M0 -206C0 -262 -24 -300 0 -337Q18 -308 0 -240', '#9b6f4350',.88);
        pearl(0,-339,1.57);
      });
    }
    for(const [r,col,w] of [[127,bronze,.87],[144,brass,1],[148,bronze,3],[296,bronze,1.5],[301,bronze,.85],[356,gold,2],[360,gold,1]]){
      path('M0 '+(-72-r)+'A'+r+' '+r+' 0 0 1 '+r+' -72',col,w);
    }
    // The long window is built out of a pointed lancet and curled flame tracery.
    path('M26 -284C53 -210 198 -234 199 -92C197 -221 328 -180 365 -98V358Q212 412 31 341Z',bronze,1.4,'#0604058a');
    rail('M24 -310C49 -190 232 -276 202 -75C199 -54 176 -24 152 -48C135 -65 157 -95 171 -76Q176 -70 169 -67',3.7);
    rail('M365 -145C329 -189 226 -171 221 -92Q222 -30 263 -42C291 -48 274 -89 256 -68Q252 -61 260 -59',3.3);
    path('M27 -293C73 -199 201 -245 198 -101M24 -286Q48 -197 122 -191M365 -133Q293 -195 239 -120',brass,1.2);
    quill(138,-199,-1.11,.8,-1);quill(251,-141,.8,.81);
    for(const [x,y] of [[79,-244.4],[109,-232],[295,-167.5],[325,-167]]){
      path('M'+x+' '+y+'v61','#9e734b88',.96);crystal(x,y+72,.42);
    }
    // A swathe of garnet enamel follows the ornamental ironwork.
    path('M3 609C55 295 358 360 361 41C318 292 5 223 3 506Z',brass,1,red);
    for(let j=0;j<19;j++){
      const f=j/18;
      path('M3 '+(607-100*f)+' C'+(55-50*f)+' '+(295-72*f)+' '+(358-40*f)+' '+(360-67*f)+' 361 41','#97362e5c',.81);
    }
    rail('M22 622C77 305 393 375 359 12C349 -65 223 -6 257 71C282 125 339 81 310 50C296 36 272 58 289 63',4.5);
    rail('M18 435C58 267 296 309 357 69M41 600C133 324 369 371 364 123',2.6);
    path('M21 465Q48 318 173 280M326 178Q374 36 315 2Q260 -13 270 43',brass,1);
    scroll(73,376,.75,.93,-1);scroll(188,328,.96,.81);
    for(let i=0;i<6;i++)quill(114+34*i,317-19*i-1.4*i*i,1.16-.078*i,.85-i*.04,i%2?-1:1);
    quill(355,163,-.5,.88,-1);quill(279,225,-.47,1.24,-1);
    path('M37 645Q57 479 176 429C255 391 314 350 355 267V645Z',gold,1.7,red);
    path('M45 637Q72 486 182 437Q303 374 348 295V637Z',bronze,1.5,shadow);
    scroll(105,598,.33,1.12);scroll(295,625,-.45,1.14,-1);
    quill(171,626,.07,2.04);quill(174,626,.4,1.72,-1);
    rail('M0 -474V661M15 -469V647H378V-72A378 378 0 0 0 0 -450',6.8);
    path(rim(389),ink,15);path(rim(397),gold,2);path(rim(384),bronze,1.7);
    path('M6 -459V640M22 -421V637H363M366 -71V635',brass,1.15);
    path('M0 -229C34 -82 107 -36 214 0C103 39 34 88 0 229',gold,2.7,shadow);
    path('M0 -200Q44 -48 193 0Q44 48 0 200',bronze,1.4,red);
    path('M0 -160Q38 -39 168 0Q38 39 0 160',gold,1,ink);
    for(let i=-6;i<=6;i++){
      local(0,0,i*PI/12,1,1,()=>{
        path('M83 0Q110 -19 136 0Q110 19 83 0Z',brass,1.1,shadow);
        path('M84 0H128M109 -4L123 0L109 4Z',bronze,.9,brass);
      })
    }
    for(const r of [90,85,80,65])circle(0,0,r,r===85?edge:brass,r===85?2.2:1.2,r===90?'#110706':undefined);
    for(let j=0;j<31;j++)pearl(73*sin(PI*j/30),73*cos(PI*j/30),1.8);
    path('M0 -89V89',bronze,1);
    // Fan-shaped hinge plates are part of the painted surface and recede with it.
    for(const y of hingeY){
      local(R,y,0,1,1,()=>{
        path('M0 -12L-14 -12 Q-33 -21 -42 -9 Q-46 -5 -69 0 Q-46 5 -42 9 Q-33 21 -14 12 L0 12Z',gold,1.7,shadow);
        path('M0 -7H-13Q-35 -15 -41 -5L-59 0L-41 5Q-35 15 -13 7H0',brass,1.2,red);
        path('M-53 0H-14 M-44 -4Q-31 -11 -23 -8 M-44 4Q-31 11 -23 8',edge,.8);
        for(const x of [-9,-27,-45])pearl(x,0,2.7);
      });
    }
    // A matching pair of bolt tracks runs above and below the mask.
    for(const sign of [-1,1])local(0,sign*126,0,1,sign,()=>{
      path('M0 -10H54L76 0L54 10H0Z',brass,1.65,ink);
      path('M5 -6H54L66 0L54 6H5Z',bronze,1.1,shadow);
      path('M8 -1H62 M8 1H62',bronze,.76);
      for(const x of [16,29,55])for(const y of [-7,7])pearl(x,y,1.4);
      circle(39,20,12,gold,1.75,shadow);circle(39,20,8,bronze,1,ink);
    });
  }

  function prepare(){
    if(fixed)return;
    fixed=texture(634,casing);
    leaf=texture(R,panel);
  }
  // The first knot of every strand seats on a brass rivet. The last
  // knot sits at one of the three meeting points of the twin leaves.
  const curves=[
    [373,-47,293,-62,247,-178,178,-169,97,-159,75,-92,0,-126],
    [373,279,309,158,274,199,148,101,93,58,95,-47,0,0],
    [373,566,237,432,279,307,183,261,114,227,72,92,0,126]
  ];
  const depth=R*3.7, swing=100*PI/180;
  const sample=curves.map(row=>Array.from({length:125},(_,n)=>{
    const v=n/124,j=v>=.5?6:0,k=2*v-(j?1:0),m=1-k;
    const at=i=>row[j+i]*m*m*m+3*row[j+i+2]*m*m*k+3*row[j+i+4]*m*k*k+row[j+i+6]*k*k*k;
    return [at(0),at(1)];
  }));
  function flare(c,x,y,r,f){
    if(f<=.001)return;
    c.save();c.globalAlpha*=clamp(f);
    const halo=c.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,'#ffe6ad');halo.addColorStop(.13,'#d89948c4');halo.addColorStop(1,'#bf632100');
    c.fillStyle=halo;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  // Dynamic metalwork is drawn in local panel space, projected through the
  // exact same coordinates and depth as the fixed tracks and their rivets.
  function clasp(c,map,amount,phase){
    const polish=(xy,weight,color,fill)=>{
      c.beginPath();
      for(let i=0;i<xy.length;i+=2)c.lineTo(...map(xy[i],xy[i+1]));
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      c.strokeStyle=color;c.lineWidth=weight;c.stroke();
    };
    c.save();c.lineJoin='round';c.lineCap='round';
    for(const sign of [-1,1]){
      const event=sign<0?.765:.837;
      const f=ease((amount-event)/(1-event));
      const lift=clamp(f+phase*4);
      const y=126*sign,axleY=y+20*sign;
      const theta=(130-80*lift)*PI/180;
      const dx=17*cos(theta),dy=-17*sign*sin(theta);
      const pull=17*(cos(theta)-cos(130*PI/180));
      const boss=39+dx;
      polish([pull,y-4,boss+6,y-4,boss+9,y,boss+6,y+4,pull,y+4],1.35,brass,'#311807');
      polish([pull+1,y-2,boss+5,y-2],1.23,'#dfb373');
      polish([39,axleY,boss,axleY+dy,boss,y],5,ink);
      polish([39,axleY,boss,axleY+dy,boss,y],2.5,'#b88545');
      for(const [x1,y1] of [[39,axleY],[boss,axleY+dy],[boss,y]]){
        polish([x1-4,y1,x1,y1-4,x1+4,y1,x1,y1+4],1.2,edge,bronze);
      }
      // The two halves of the latch retract before the seam widens.
      const pt=map(boss,y);
      flare(c,...pt,21,sin(PI*lift)*.79);
    }
    c.restore();
  }
  function threads(c,t,amount,phase,map){
    if(amount<=0||phase>=.94)return;
    c.save();c.lineCap='round';c.lineJoin='round';
    c.globalAlpha*=1-ease((phase-.68)/.26);
    for(let row=0;row<3;row++){
      const f=ease((amount-.07*row)/.83);
      if(!f)continue;
      const tied=[.046,.102,.156][row],elapsed=max(0,phase-tied);
      const release=ease(elapsed/.238),tighten=ease(phase/tied);
      const whip=sin(elapsed*21)*Math.exp(-elapsed*8);
      const run=sample[row],end=run.length-1;
      const yTie=curves[row][13];
      const [stileX,stileY]=map(0,yTie);
      for(let strand=0;strand<3;strand++){
        const p=new Path2D();
        let x,y;
        for(let j=0;j<=end;j++){
          const v=j*f/end,m=v*end,low=min(end-1,Math.floor(m)),u=m-low;
          const a=run[low],b=run[low+1],px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u;
          const tip=v*v*v;
          const lift=sin(v*PI)*(1-.57*tighten+.19*release);
          const twist=lift*(sin(14*v+t*1.45+row*1.9+strand*.75)*4.8+(strand-1)*6);
          // The outer knots never move off their plates. When taut, the inner
          // ends meet at x=0, then slip free and curl back to the rotating stile.
          const fx=px+tip*(release*33+whip*12);
          const fy=py+twist+tip*((row-1)*release*21+whip*(14+row*7));
          [x,y]=map(fx,fy);
          x-=stileX*(1-release)*tip;
          p.lineTo(x,y);
        }
        c.lineWidth=strand===1?1.82:.88;
        c.strokeStyle=strand===1?'#d6ac72':'#ae753ca2';c.stroke(p);
        if(strand===1){
          flare(c,x,y,25,1-ease((f-.85)/.15));
          flare(c,0,stileY,29,.76*sin(PI*clamp(elapsed/.123)));
        }
      }
    }
    c.restore();
  }
  function drawWing(c,t,phase,amount){
    const angle=phase*swing,k=cos(angle),s=sin(angle)/depth;
    const zAt=u=>1/(1+s*u);
    const map=(x,y)=>{const u=R-x,z=zAt(u);return [(R-k*u)*z,y*z]};
    const free=map(0,0)[0],z=zAt(R),tr=c.getTransform(),scale=Math.abs(tr.a);
    // Work in physical pixels. Both leaves share the same rounded centre;
    // the outer two columns underlap the casing for the entire swing.
    const hinge=Math.round(tr.a*R+tr.e),stile=Math.round(tr.a*free+tr.e);
    const inner=(stile-tr.e)/tr.a,outer=(hinge-tr.e)/tr.a;
    if(inner>=outer)return;
    if(phase===0){
      c.drawImage(leaf,inner,top,outer-inner,H);
    }else{
      const lo=max(0,min(stile,hinge)),hi=min(c.canvas.width,max(stile,hinge));
      if(hi<=lo)return;
      const inv=x=>max(0,min(R,(R-x)/(k+s*x)));
      // A narrow, dark sill below the swept lower edge fills the portal even
      // when the camera is too far away to crop it below the frame.
      c.beginPath();c.moveTo(inner,657*z);c.lineTo(outer,657);c.lineTo(outer,660);c.lineTo(inner,660);c.closePath();
      c.fillStyle='#0b0404';c.fill();
      // Invert the exact hinged-plane projection at the *shared* endpoints of
      // neighbouring strips. No dependence on frame time or distance travelled.
      const count=hi-lo,left=((tr.a>0?lo:hi)-tr.e)/tr.a;
      let x0=left,u0=inv(left);
      for(let n=1;n<=count;n++){
        const x1=left+n/scale,u1=inv(x1),zm=zAt((u0+u1)/2);
        if(u0>u1)c.drawImage(leaf,(R-u0)*res,0,(u0-u1)*res,leaf.height,x0,top*zm,x1-x0,H*zm);
        x0=x1;u0=u1;
      }
      // Visible edge thickness rolls around the centre jamb. Its width
      // is limited by the gap so the leaves never cross one another.
      const side=min(free,7*sin(angle)*z);
      if(side>.01){
        const bevel=c.createLinearGradient(inner-side,0,inner+1,0);
        bevel.addColorStop(0,'#3e210f');bevel.addColorStop(.28,'#a17033');
        bevel.addColorStop(.56,'#5d3016');bevel.addColorStop(1,'#160806');
        c.fillStyle=bevel;c.fillRect(inner-side,-469*z,side+1,1127*z);
        c.beginPath();c.moveTo(inner,-468*z);c.lineTo(inner,658*z);
        c.strokeStyle='#bf8e53';c.lineWidth=1.35*z;c.stroke();
      }
    }
    clasp(c,map,amount,phase);
    threads(c,t,amount,phase,map);
  }
  function ballDoor(c,x,y,r,t,opening,thread){
    if(!(r>0))return;
    prepare();
    c.save();c.translate(x,y);c.scale(r/R,r/R);
    c.imageSmoothingEnabled=true;
    const phase=clamp(opening),amount=clamp(thread);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      drawWing(c,t,phase,amount);
      c.drawImage(fixed,0,top,634,H);
      c.restore();
    }
    c.restore();
  }
  ballDoor.prepare=prepare;
  window.ballDoor=ballDoor;
})();

