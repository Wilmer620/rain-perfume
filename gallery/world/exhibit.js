// A daylight vitrine. The static glasswork is drawn once for each viewport.
function createExhibit(canvas){
  const {PI,TAU,ease,mix,fit,surface,pen,palette}=Glass;
  const {sin,cos,min}=Math;
  const {c,group,halves,grad,draw,oval,glow,glint,crystal}=pen(canvas);
  // The decorative canvas sits between the architecture and the real bottle.
  // A soft reserve beyond the cap and shoulders keeps gold out of clear glass.
  const thread=document.createElement('canvas');
  const stitch=pen(thread),weave=createThreads(thread);
  thread.setAttribute('aria-hidden','true');
  canvas.before(thread);
  const outlines=[
    new Path2D('M-46 -203 H46 V-139 L62 -120 Q73 -108 86 37 Q89 111 65 151 H-65 Q-89 111 -86 37 Q-73 -108 -62 -120 L-46 -139Z'),
    new Path2D('M0 -205 L39 -184 L36 -96 L61 -73 L83 71 L64 151 H-64 L-83 71 L-61 -73 L-36 -96 L-39 -184Z')
  ];
  function trace(i,t,last=i){
    const ctx=stitch.c;
    ctx.clearRect(-243,-260,486,427);
    stitch.group(()=>{
      ctx.scale(min(1,(mobile?.455:w<1000?.168:.185)*w/(218*s)),1);
      if(i!==last&&t<.56)weave(last,3.1,1-ease(t,0,.56));
      weave(i,t,1);
    });
    stitch.group(()=>{
      ctx.globalCompositeOperation='destination-out';
      const contour=outlines[+(i===7)];
      for(let n=10;n>=1;n--)stitch.draw(contour,null,'#0003',n*2.35);
      stitch.draw(contour,'#000','#000',6);
    });
  }
  let w,h,d,s,x,y,plate,reflection,mobile;
  const pearl='#fffdfa',brass='#b18c52';
  function resize(){
    ({w,h,d}=fit(canvas));mobile=w<=760;
    x=w/2;y=h*(mobile?.372:.495);
    s=min(h*(mobile?.327:.50)/351,w*(mobile?.61:.292)/252);
    canvas.parentElement.style.cssText='--by:'+(y-s*21)+'px;--bw:'+s*250+'px;--bh:'+s*355+'px';
    if(plate)plate.remove();
    plate=surface(w,h,d);reflection=surface(w,h,d);
    plate.setAttribute('aria-hidden','true');thread.before(plate);
    const q=s*d;
    thread.width=Math.round(486*q);thread.height=Math.round(427*q);
    thread.style.cssText='left:'+(x-243*s)+'px;top:'+(y-260*s)+'px;width:'+486*s+'px;height:'+427*s+'px';
    stitch.c.setTransform(q,0,0,q,243*q,260*q);
    stitch.c.lineCap='round';stitch.c.lineJoin='round';
    chamber(pen(plate));
  }
  // Open, unfilled gold wirework. All lines follow stems or nested curves.
  function embroidery(p,base){
    const {c:C,draw,oval,group,grad,halves}=p;
    const thread=grad(0,15,w*.37,h*.76,'#ad7d32','#dec08a','#a8732d','#dcb776','#99632c');
    const stitch=(path,b=.86)=>draw(path,null,thread,b);
    function blossom(x,y,r,tilt){
      group(()=>{
        // Five scalloped petals on a bent stem, with a finer inner contour.
        for(let j=0;j<5;j++){
          group(()=>{
            stitch('M0 0 C-2 -14 -27 -23 -15 -37 Q-10 -43 -6 -41 Q0 -34 7 -42 Q19 -46 18 -31 C17 -20 3 -17 0 0',1.17);
            stitch('M0 -3 C-3 -20 -17 -26 -11 -35 M0 -3 Q1 -22 12 -33 M0 -6 Q-6 -22 0 -32',.72);
          },0,0,1,j*1.2566);
        }
        oval(0,0,6,6,'#fffbef',thread,1.1);oval(0,0,2,2,thread);
      },x,y,r/42,tilt);
    }
    function sprig(x,y,a,k){
      group(()=>{
        stitch('M0 0 C-9 -39 42 -61 17 -112 C9 -129 -5 -119 -2 -105 C1 -97 11 -103 7 -108',1.3);
        for(let j=0;j<5;j++)group(()=>{
          C.scale(j%2?-1:1,1);
          stitch('M0 0 C5 -21 23 -28 38 -27 C25 -21 32 -2 0 0 M0 0 Q15 -15 31 -23',1.06);
          stitch('M4 -5 Q12 -17 23 -20 M8 -4 Q20 -8 25 -17',.62);
        },[1,7,15,22,23][j],-11-16*j,.86-.065*j,-.27);
      },x,y,k,a);
    }
    for(const side of [-1,1])group(()=>{
      C.scale(side,1);C.scale(w/1270,base/550);
      group(()=>{
      stitch('M78 -15 C216 11 227 126 357 106 C501 84 518 14 637 56',1.4);
      stitch('M86 -20 C209 3 224 140 360 112 C509 83 521 44 640 66');
      stitch('M230 66 C299 128 426 30 399 -15 M301 105 C386 91 358 17 321 46 C296 68 343 93 340 64 Q335 54 327 61');
      for(let j=0;j<4;j++)group(()=>{
        stitch('M0 0 C34 -33 64 -36 92 -32 C54 -26 47 2 0 0');
        stitch('M0 0 Q48 -19 75 -29',.72);
      },353+22*j,103-4*j,.72-j*.06,-.8+j*.25);
      blossom(414,84,26,-.17);sprig(442,88,1.04,.72);
      },0,40,1,0,.77);
      stitch('M579 546 C539 393 580 324 604 211 C635 61 471 83 504 166 C529 224 601 171 560 138 C542 125 521 148 546 154',1.3);
      stitch('M568 549 C534 388 568 332 594 211 C617 97 486 78 517 164 C532 200 585 178 564 153');
      stitch('M634 481 C553 432 604 323 617 303 C611 354 673 383 633 430 M633 434 Q597 367 617 316');
      sprig(568,367,.01,1.04);sprig(579,315,-.59,.72);
      blossom(591,245,26,.19);blossom(557,354,16,-.28);
      stitch('M607 543 C490 506 464 592 351 527 C306 502 350 460 372 488 C388 514 346 511 359 498');
      stitch('M618 536 C506 501 460 587 358 521');
      sprig(465,543,-1.19,.69);
    },x,0,1,0,mobile?.38:w<1120?.51:.77);
  }
  function chamber(p){
    const C=p.c,base=y+151*s;
    C.fillStyle=p.grad(0,0,0,h,'#e6e4dc','#f7f6ef','#fffcf1','#efe7d7','#fffdf5');
    C.fillRect(0,0,w,h);
    p.glow(x,y,w*.57,h*.61,'#fffdf9',1.5);
    p.glow(x,y,w*.36,h*.48,'#fffaf0',.62);
    for(let side of [-1,1])p.group(()=>{
      C.scale(side,1);
      const U=mobile?w*1.29:w*.5;
      C.scale(U/600,base/580);
      for(let j=0;j<3;j++)p.group(()=>{
        const arch='M186 -120 C456 75 315 364 619 534 L620 -121Z';
        const sky=p.grad(420,-120,592,536,'#e2cfa699','#fffefaac','#f9efda78','#e9d1ac87');
        p.draw(arch,sky,'#af955b',1);
        p.draw('M175 -120 C445 75 304 364 608 534',null,'#ffffffcb',5);
        p.draw('M167 -120 C436 75 298 364 600 534',null,'#bc984f99',.95);
        p.draw('M451 576 Q605 92 243 -22 L558 21Z',j===0?'#ffffffff':'#d6b67650','#fffefa',.95);
      },-64+j*129,-39*j,1,0,j===0?.21:.4);
      p.draw('M109 -53 C341 20 238 189 450 143 C619 109 494 325 647 320',null,'#c2a36591',1.4);
      p.draw('M77 -53 C360 38 220 198 459 148 C605 119 484 309 668 335',null,'#fffef9',2);
    },x,0);
    C.fillStyle=p.grad(0,base-18*s,0,h,'#e6dbc2','#fbf6ec','#fffdf9','#f5f1e7');
    C.fillRect(0,base-18*s,w,h-base+18*s);
    embroidery(p,base);
    for(let j=0;j<2;j++)p.glow(w*(j?.79:.20),h*.465,w*.245,h*.365,'#fffdfb',1.75);
    // Fine engraved stems at the two feet of the arch.
    for(let dir of [-1,1])p.group(()=>{
      C.scale(dir,1);
      p.draw('M32 55 C-215 -22 -95 -221 -209 -180 C-253 -164 -193 -120 -191 -153',null,brass,1);
      for(let j=0;j<8;j++){
        const z=j*21;
        p.leaf(-98-z*.49,-22-z*.76,-168-z*.6,-46-z*.62,15,pearl+'60',brass,.76);
      }
      for(let j=0;j<3;j++)p.group(()=>{
        p.radial(6,()=>p.leaf(0,0,0,-41,18,'#fffeefcc',brass,.88));
        p.radial(6,()=>p.leaf(0,0,0,-28,13,'#fff2c6',brass,.73),PI/6);
        p.oval(0,0,4,4,brass);
      },-159-j*37,-71+j*17,1-j*.22,j*.35);
    },dir>0?w+28:-28,base+3,min(h/1040,w/1740)*(w<1120?.66:1));
    p.group(()=>{
      p.glow(0,17,336,52,'#937342',.7);
      const stone=p.grad(-217,0,217,0,'#c4ab7b','#fff','#f6ecd6','#fffff7','#ebdcbc','#fffefa','#ac8b52');
      p.oval(0,28,217,25,stone,'#c9a462');
      for(let i=0;i<36;i++){
        const a=PI*i/36,b=PI*(i+1)/36,ax=217*cos(a),bx=217*cos(b);
        p.draw([ax,24*sin(a),ax,28+25*sin(a),bx,28+25*sin(b),bx,24*sin(b)],stone,'#ffffff78',.8);
        p.draw([ax,24*sin(a),bx,28+25*sin(b),bx,24*sin(b)],i%2?'#bf904426':'#ffffff5f');
      }
      p.oval(0,0,218,25,p.grad(0,-21,0,24,'#ece2cd','#fffefc','#c7ae7d'),brass,1.3);
      p.oval(0,0,210,22,null,pearl,1.6);
      for(const n of [189,172,145])p.oval(0,0,n,n*.10,null,'#b593538c',.93);
      p.glow(0,0,120,19,'#564023',.85);
    },x,base,s);
  }
  // Regular editions use the exported shell/liquid pairs on one 440 × 760
  // artboard. Register both collector renders by the inner reservoir only.
  const load=src=>{
    const image=new Image();
    image.src=src;
    return image;
  };
  const plates=Array.from({length:7},(_,i)=>{
    const base='world-colors-0'+(i+1);
    return {shell:load(base+'-shell.webp'),fill:load(base+'-liquid.webp')};
  });
  plates.push({shell:load('world-collector-prism-center-v01.webp'),fill:load('../collectors/world.webp')});
  const ready=Promise.allSettled(plates.flatMap(pair=>[pair.shell.decode(),pair.fill.decode()]));
  const reservoir=[
    new Path2D('M-29 -110 Q0 -116 29 -110 C42 -72 59 22 57 60 Q56 103 31 104 Q0 109 -31 104 Q-56 103 -57 60 C-59 22 -42 -72 -29 -110Z'),
    new Path2D('M-26 -48 Q0 -44 26 -48 L44 60 Q45 104 29 107 Q0 111 -29 107 Q-45 104 -44 60Z')
  ];
  function bottle(i,t){
    const {shell,fill}=plates[i],collector=i===7;
    const [,mid,tone,light]=collector?['','#9c5407','#ed9b28','#ffed96']:palette[i];
    const well=reservoir[+collector];
    const bottom=106,top=collector?-49:-126;
    const level=ease(t,.9,2.23);
    const surge=ease(t,.73,1)*(1-ease(t,1.88,2.25));
    const settling=sin(13*(t-2.14))*4*(1-ease(t,2.13,3.04));
    const wave=7*surge+settling;
    const rise=mix(bottom+3,top,level);
    const shellRect=collector?[-138,-220.5,276,402]:[-101,-214.1,222.2,383.8];
    const displayable=img=>img.complete&&img.naturalWidth;
    const drawShell=()=>{if(displayable(shell))c.drawImage(shell,...shellRect)};
    oval(0,150,collector?68:70,6,'#38220950');
    if(collector)drawShell();
    const surfaceLine=[];
    for(let X=-99;X<=99;X+=2){
      const Y=rise+wave*(sin(X*.058-7*t)*.63+sin(X*.09+t*4)*.37);
      surfaceLine.push(X,Y);
    }
    if(level>0&&displayable(fill))group(()=>{
      if(collector)c.clip(well);
      const p=new Path2D();
      p.moveTo(surfaceLine[0],surfaceLine[1]);
      for(let j=2;j<surfaceLine.length;j+=2)p.lineTo(surfaceLine[j],surfaceLine[j+1]);
      p.lineTo(99,153);p.lineTo(-99,153);c.clip(p);
      if(collector)c.drawImage(fill,411,628,294,476,-46,-48,92,158);
      else c.drawImage(fill,...shellRect);
    });
    if(t>.69&&t<2.8)group(()=>{
      c.clip(well);
      const jet=ease(t,.69,.99),impact=mix(top-6,100,jet);
      if(surge){
        draw([-1,top-6,-1,impact],null,mid+'96',3.5*surge);
        draw([0,top-6,0,impact],null,light,1.25*surge);
        glint(0,impact,12,light,surge);
      }
      if(level<=0)return;
      group(()=>{
        draw(surfaceLine,null,mid,3);draw(surfaceLine,null,light,1.1);
      },0,0,1,0,1-ease(t,2.1,2.32));
      if(!surge)return;
      for(let j=0;j<20;j++){
        const q=(t*1.14+j*.217)%1;
        const X=(j%2?1:-1)*(collector?38:50)*sin(q*PI*.75);
        const Y=102-(101-rise)*q*q;
        if(Y>rise+4)oval(X,Y,.45+j%3*.46,.55+j%3*.52,'#ffffff38',light+'be',.47);
      }
      halves(()=>group(()=>{
        draw('M0 99 Q31 107 40 78 Q45 55 31 50 Q18 45 21 61',null,tone,1.5);
        draw('M0 95 Q31 105 37 78',null,light,1);
      },0,0,1,0,.76*surge*ease(level,.07,.38)));
    });
    if(!collector)drawShell();
    // A narrow specular reflection travels over the real glass edge.
    const reveal=ease(t,2.05,2.86);
    if(reveal>0&&reveal<1){
      glint(mix(-56,68,reveal),mix(110,37,reveal),52,pearl,sin(reveal*PI));
      glint((collector?31:43),collector?-94:-165,18,pearl,sin(PI*reveal));
    }
  }
  // The outgoing bottle contracts into the prism before the new shell opens.
  // Keep each bottle at its own fill level, including on a rapid second click.
  const bottleScale=t=>ease(t,.55,.94);
  function render(i,t,previous){
    const [,,tone,light]=palette[i];
    c.clearRect(0,0,w,h);
    trace(i,t,previous?.index);
    const explode=ease(t,0,.41),close=ease(t,.55,1.02),solid=explode*(1-close);
    const power=ease(t,.09,.52)*(1-ease(t,.83,1.31));
    group(()=>{
      glow(0,148,195,32,i===7?'#f3c67b':tone,.33);
      glow(0,-51,202,181,i===7?'#ffffef':light,.26);
      const start=-x/s,stop=mix(start,0,ease(t,.07,.51));
      group(()=>{
        draw([start,74,stop,-42,stop,-36,start,98],grad(start,0,0,0,'#ffffff00','#fffed7','#fff'));
        draw([start,84,stop,-39],null,'#f4d494',1.1);
        glint(stop,-39,86);
      },0,0,1,0,power);
      const spread=ease(t,.42,.8);
      group(()=>{
        for(let j=0;j<7;j++){
          const alpha=i===7||i===j?.56:.14;
          const col=palette[j][2];
          group(()=>{
            const X=x/s,Y=86+21*j;
            draw([0,-39,X,Y-12,X,Y+12],grad(0,0,X,0,pearl,[.28,col],[.69,col+'00'],col+'00'));
            draw([0,-39,X,Y],null,grad(0,0,X,0,col,col+'00'),1.1);
          },0,0,1,0,alpha);
        }
      },0,0,1,0,spread*power*.87);
      if(t<.41&&previous){
        const k=bottleScale(previous.time)*(1-ease(t,.045,.34));
        group(()=>bottle(previous.index,previous.time),0,-24*(1-k),k);
      }else{
        const k=bottleScale(t);
        group(()=>bottle(i,t),0,-24*(1-k),k);
      }
    },x,y,s);
    if(solid>0){
      // Refract only the architecture and thread so no duplicate bottle
      // appears across the rotating crystal facets.
      const rc=reflection.getContext('2d');
      rc.drawImage(plate,0,0,w,h);rc.drawImage(thread,x-243*s,y-260*s,486*s,427*s);
      group(()=>{
        const R=198*solid;
        glow(0,0,267,223,tone,solid*.18);
        crystal(R,TAU*ease(t,0,1.07)*.58,reflection,x*d,(y-24*s)*d,1/(s*d),tone);
        glint(12,21,49,'#fffbee',power*.65*solid);
      },x,y-24*s,s,-.19+close*.56);
    }
  }
  return {resize,render,trace,ready};
}
