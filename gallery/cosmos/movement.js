// Seconds in Venus, seconds in the original camera pass, and relative
// camera speed. Smooth through each mark without interrupting the take.
function siderealTempo(){
  const marks=[
    [0,0,1], [.62,.775,1.12], [1.09,1.055,.40], [1.34,1.283,1.36],
    [1.79,1.8,.92], [2.37,2.565,1.31], [2.94,3.03,.56],
    // First light, the short hush at the horizon, then the lunar dolly.
    [3.66,3.77,1.38], [4.415,4.59,.58], [4.69,4.73,.66],
    [5.155,5.365,1.43], [5.82,5.855,.48], [6.16,6.24,1.53],
    [6.515,6.685,.95], [6.845,6.93,.51],
    // Hold on the dark rim. The new swell carries the frame to the
    // seconds hand, then its last bright index launches the pullback.
    [7.35,7.145,.42], [7.655,7.395,1.41], [8.075,7.99,1.06],
    [8.48,8.37,.86], [8.895,8.805,1.44], [9.255,9.345,1.07],
    [9.57,9.575,.55], [9.82,9.765,1.12], [10.15,10.12,1.17],
    [10.32,10.345,1.15], [10.72,10.72,1]
  ];
  function position(t){
    const i=marks.findIndex(p=>p[0]>t);
    if(i<=0)return t;
    const [a,x,v]=marks[i-1],[b,y,u]=marks[i];
    const z=(t-a)/(b-a);
    return x+(y-x)*z*z*(3-2*z)+(b-a)*z*(1-z)*(v*(1-z)-u*z);
  }
  function time(x){
    const i=marks.findIndex(p=>p[1]>x);
    if(i<=0)return x;
    let a=marks[i-1][0],b=marks[i][0];
    for(let n=0;n<16;n++){
      const t=(a+b)/2;
      if(position(t)<x)a=t;else b=t;
    }
    return (a+b)/2;
  }
  // Native films follow the same move as the canvas. Change only the
  // silent picture's rate, never seek between frames or retime the music.
  let origin;
  function follow(video,t){
    if(video.paused||video.readyState<2||!t){origin=undefined;return}
    const now=performance.now()/1000;
    // A shader compilation or a slow paint can leave the decoder on the
    // previous speed for one long frame. Ease the phase back into place.
    if(origin===undefined||Math.abs(now-origin-t)>.24)origin=now-t;
    const adjust=Math.max(-.14,Math.min(.14,(now-origin-t)*2.75));
    const speed=t>=10.72?1:(position(t+.032)-position(t))/.032*(1+adjust);
    if(Math.abs(speed-video.playbackRate)>.018||speed===1&&video.playbackRate!==1)
      video.playbackRate=speed;
  }
  return {position,time,follow,reset(){origin=undefined}};
}
// A single silent sequence for both the GPU gallery and its Canvas fallback.
// The timeline only moves the drawings and light. No text is painted here.
function createSiderealFilm(canvas,software,clip){
  'use strict';
  const c=canvas.getContext('2d',{alpha:true,willReadFrequently:!!software});
  const tempo=siderealTempo();
  const {PI,sin,cos,min,max,abs}=Math,turn=PI*2;
  const clamp=x=>min(1,max(0,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
  const lead=1.8,crest=10.96,releaseAt=11.34;
  const rate=1.16,rampStart=9.12,rampEnd=9.52,pivot=(rampStart+rampEnd)/2;
  // The 1.5 s watch cut sets the base span. The moon and the gold
  // expansion each have an independent trim on top of this edit.
  const watchStart=5.535,watchSpan=4.432414;
  const lunarTrim=.42,goldTrim=.16,cut=.225;
  const advance=pivot+(releaseAt-pivot)/rate-watchStart-watchSpan;
  const watchEnd=10.55-advance,blend=.32;
  const extra=advance/(watchEnd-watchStart-blend);
  const goldEnd=watchStart+watchSpan-goldTrim;
  const uncover=lead+goldEnd-lunarTrim-2*cut,duration=uncover+1.465/rate;
  function watchTime(s){
    const u=s-watchStart,v=watchEnd-s;
    if(u<=0)return s;
    if(v<=0)return s+advance;
    // Integrate two linear speed ramps. Seconds and planets still share
    // one constant rate in the macro shot, with no jump at either end.
    if(u<blend)return s+extra*u*u/(2*blend);
    if(v<blend)return s+advance-extra*v*v/(2*blend);
    return s+extra*(u-blend*.5);
  }
  function playhead(elapsed){
    // Keep the moon's two endpoints at natural speed. Give the opening
    // rings a second, shorter impulse that runs out at the release.
    const sky=elapsed+lunarTrim*ease(elapsed,2.78,watchStart-lunarTrim);
    // Take 225 ms from each camera move. Leave the four quarter
    // beats of the small seconds index and the liquid gold intact.
    const pan=sky+cut*ease(sky,5.66,6.46);
    const pull=pan+cut*ease(pan,7.6,8.27);
    const s=watchTime(pull+goldTrim*ease(pull,8.13,goldEnd));
    if(s<=rampStart)return s;
    if(s<rampEnd)return s+(rate-1)*(s-rampStart)**2/(2*(rampEnd-rampStart));
    return pivot+rate*(s-pivot);
  }
  const lastHand=clockSeconds(releaseAt,crest)*PI/30;
  // Native playback needs only the last, viewport-dependent dissolve.
  // Never build the plates or compile the watch shader in that path.
  const art=clip?null:makeSiderealPlates();
  const paintDial=clip?null:software?(art,state)=>engravedWatch(c,art,state):watchPainter(c);
  const tooth=art&&c.createPattern(art.grain,'repeat');
  const cream='#ffebc4',gold='#d6aa6a';
  let w,h,res,unit,portrait,towerPose,firstExposure,openingFrame;
  let seed=16389;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const motes=Array.from({length:1050},()=>[rand(),rand(),rand()-.5,rand(),rand()*turn]);
  const rays=Array.from({length:390},()=>[rand(),rand(),rand(),rand()]);
  function resize(){
    towerPose=null;firstExposure=openingFrame=null;
    const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight;
    unit=min(width,height)/1000;w=width/unit;h=height/unit;
    portrait=width/height<.82;
    res=min(devicePixelRatio,2,(software?1230:1920)/max(width,height))*unit;
    canvas.width=Math.round(w*res);canvas.height=Math.round(h*res);
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    c.lineCap=c.lineJoin='round';
    c.imageSmoothingQuality='low';
  }
  function under(x,y,a,k,alpha,draw){
    if(alpha<=0)return;
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.globalAlpha*=clamp(alpha);
    draw();c.restore();
  }
  function stamp(image,x,y,width){
    if(image===art.tower&&!towerPose)towerPose=c.getTransform();
    const height=image.height/image.width*width;
    c.drawImage(image,x-width/2,y-height/2,width,height);
  }
  function line(p,col,width=1){
    c.strokeStyle=col;c.lineWidth=width;c.stroke(p);
  }
  function orbit(x,y,rx,ry,tilt,col,width,start=0,end=turn){
    const p=new Path2D();p.ellipse(x,y,rx,ry,tilt,start,end);line(p,col,width);
  }
  function bead(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,turn);c.fill();
  }
  function gleam(x,y,k,angle=0,power=1){
    under(x,y,angle,k,power,()=>{
      c.globalCompositeOperation='lighter';
      const g=c.createRadialGradient(0,0,0,0,0,51);
      g.addColorStop(0,'#f5ddacba');g.addColorStop(.19,'#f2c48251');
      g.addColorStop(.54,'#d3904322');g.addColorStop(1,'#dd8e4000');
      c.fillStyle=g;c.fillRect(-51,-51,102,102);
      c.fillStyle='#ffebbe';
      c.fill(new Path2D('M-61 0 Q-2 -1 0 -17 Q2 -1 61 0 Q2 1 0 17 Q-2 1 -61 0Z'));
    });
  }

  const traceOpening=!clip&&makeObservatoryDrawing({c,ease,gleam});
  const landscape=!clip&&makeObservatory({c,art,rand,under,line,bead,orbit,stamp,gleam,moon,lunarPose,moonInSky,ease,mix,clamp});
  const goldExposure=!clip&&makeGoldExposure({c,under,gleam,line,ease,rand});
  const north=-PI/2;
  function sector(r,R,a,b,color){
    if(b<=a)return;
    c.fillStyle=color;c.beginPath();
    c.arc(0,0,R,north+a,north+b);
    c.arc(0,0,r,north+b,north+a,true);
    c.closePath();c.fill();
  }
  function band(radius,a,b,color,weight){
    if(b>a)orbit(0,0,radius,radius,0,color,weight,north+a,north+b);
  }
  function track(n,from,to,r,length,color,width){
    const path=new Path2D();
    for(let j=Math.ceil(from*n/turn);j<=to*n/turn;j++){
      const a=j*turn/n,l=length*(j%5===0?1.9:1);
      path.moveTo(r*sin(a),-r*cos(a));path.lineTo((r-l)*sin(a),(l-r)*cos(a));
    }
    line(path,color,width);
  }
  // The bright half is bounded by the projected terminator. The return
  // limb is elliptical and can pass continuously through the quarter.
  function moon(x,y,r,phase,detail){
    under(x,y,-.228,1,1,()=>{
      bead(0,0,r,'#0c1a2e');
      if(detail)under(0,0,0,1,.245,()=>stamp(art.moon,0,0,r*620/299));
      const mask=new Path2D();
      mask.arc(0,0,r,PI/2,PI*1.5);
      if(abs(phase)<.002)mask.lineTo(0,r);
      else mask.ellipse(0,0,abs(phase)*r,r,0,-PI/2,PI/2,phase<0);
      mask.closePath();
      c.save();c.clip(mask);
      c.fillStyle='#d1bc92';c.fillRect(-r,-r,r*2,r*2);
      if(detail){
        stamp(art.moon,0,0,r*620/299);
        const wash=c.createRadialGradient(-r*.35,-r*.32,.11*r,0,0,r);
        wash.addColorStop(0,'#fff7c84d');wash.addColorStop(.77,'#ead3a60c');wash.addColorStop(1,'#21304573');
        c.fillStyle=wash;c.fillRect(-r,-r,2*r,2*r);
      }
      c.restore();
      orbit(0,0,r,r,0,'#debf859b',1.15);
      orbit(0,0,r,r,0,cream,1.7,PI*.64,PI*1.4);
    });
  }
  function heavens(t){
    const drift=ease(t,0,1.74)+ease(t,4.28,7.24)*.89;
    const size=max(w*1.5,h*2.19);
    stamp(art.sky,.5*w+(.65-drift)*.093*w,.5*h,size);
    const a=ease(t,4.43,5.6)*(1-ease(t,6.66,9.19));
    if(a>0){
      const span=max(w*1.46,h*1.59);
      under(w*.56+152-116*drift,h*.97,-.122,1,a*.71,()=>stamp(art.mist,0,0,span));
      under(w*.42+119*drift,-.04*h,PI-.082,1,a*.46,()=>stamp(art.mist,0,0,span));
    }
  }

  // The moon's centre is the optical axis all the way from the horizon
  // into its brass seat. Width, texture and phase share one transform.
  const socket={x:137,y:-145,r:112};
  function lunarPose(t){
    const rise=ease(t,2.78,4.19),push=ease(t,4.19,5.33);
    return {rise,push,phase:-cos(PI*rise),
      x:w*mix(.82-.382*rise,.536,push),
      y:h*mix(.717-.423*sin(rise*1.73),.47,push),
      scale:mix((95+20*rise)/socket.r,2.79,push)};
  }
  function moonInSky(t,pose){
    under(pose.x,pose.y,0,pose.scale,1,()=>eclipse(t,pose.phase));
  }
  function camera(t){
    const lunar=lunarPose(t),pan=ease(t,6.22,7.104);
    const back=ease(t,8.167,9.32),fan=ease(t,9.97,10.89);
    const scale=(lunar.scale+1.01*pan+.133*ease(t,7.06,8.31))*(1-back)+back*(.898-.076*fan);
    const rot=.053*pan-.083*back+.03*fan;
    const focusX=mix(socket.x,-135,pan)*(1-back),focusY=mix(socket.y,143,pan)*(1-back);
    const dx=(focusX*cos(rot)-focusY*sin(rot))*scale;
    const dy=(focusX*sin(rot)+focusY*cos(rot))*scale;
    const x=lunar.x+w*(-.086*pan+.05*back)-dx;
    const y=lunar.y+h*(.031*pan-.001*back)-dy;
    return {x,y,rot,scale};
  }
  // A glancing light catches each of the four raised hour indices
  // directly under the seconds index. It dies away after passage.
  function catchLight(t,state){
    const macro=ease(t,6.82,7.08)*(1-ease(t,8.22,8.56));
    if(macro<=0)return;
    const angle=turn*state.turns;
    const quarter=Math.round(state.turns*4)*PI/2;
    const power=macro*(1-ease(Math.abs(angle-quarter),0,.425));
    under(-135,143,quarter,1,power,()=>{
      c.globalCompositeOperation='lighter';
      const g=c.createLinearGradient(0,-72,0,-93);
      g.addColorStop(0,'#f3b0572a');g.addColorStop(.71,'#ffe196a0');g.addColorStop(1,'#ffe4a500');
      c.fillStyle=g;c.fill(new Path2D('M-4 -72 L-1 -93 L1 -93 L4 -72Z'));
      gleam(0,-84,.233,0,.87);
    });
  }
  function eclipse(t,phase=1){
    // The edge passes across the actual lunar relief. The brief corona
    // shares its radius with the lip of the moon-phase window.
    const enter=ease(t,4.62,5.477),exit=ease(t,5.545,6.34);
    const peak=ease(t,5.16,5.48)*(1-ease(t,5.53,5.92));
    const close=368*(1-enter)-368*exit;
    if(peak>0)under(0,0,0,1,peak,()=>{
      c.globalCompositeOperation='lighter';
      const flare=c.createRadialGradient(0,0,109,0,0,229);
      flare.addColorStop(0,'#e5a964b3');flare.addColorStop(.17,'#e5ae6940');flare.addColorStop(1,'#92603600');
      c.fillStyle=flare;c.fillRect(-229,-229,458,458);
      for(const [v,u,j,k]of rays){
        const a=v*turn,extent=(23+u*u*98)*(.62+.26*sin(3*a)+.12*cos(9*a));
        const r=112+extent*peak*.68;
        c.globalAlpha=peak*(.05+.29*j)*(1-u*.71);
        c.strokeStyle=k>.5?cream:gold;c.lineWidth=.23+.46*k;
        c.beginPath();c.moveTo(111*cos(a),111*sin(a));
        c.quadraticCurveTo((r+105)*.5*cos(a+.034),(r+105)*.5*sin(a+.034),r*cos(a+.029),r*sin(a+.029));c.stroke();
      }
    });
    // One continuous plate. A broad curved penumbra precedes the
    // shadow and travels off the opposite edge, leaving the same full moon.
    moon(0,0,socket.r,phase,true);
    gleam(-107,-11,.74,-.25,ease(t,3.69,4.02)*(1-ease(t,4.19,4.61)));
    if(enter>0&&exit<1){
      c.save();c.beginPath();c.arc(0,0,111.8,0,turn);c.clip();
      const x=close*.976,y=-24+close*.212;
      const shade=c.createRadialGradient(x,y,51,x,y,244);
      shade.addColorStop(0,'#10152ad7');shade.addColorStop(.37,'#261e2dcb');
      shade.addColorStop(.64,'#412635c5');shade.addColorStop(.756,'#783e2d97');
      shade.addColorStop(.876,'#a254323d');shade.addColorStop(1,'#ecad6700');
      c.fillStyle=shade;c.fillRect(-113,-113,226,226);
      c.restore();
    }
    const cursor=PI*.67+enter*2.42+exit*1.63;
    band(112.6,0,turn,'rgba(255,235,198,'+peak+')',1.76);
    gleam(112*cos(cursor),112*sin(cursor),.81,cursor+PI/2,
      ease(t,4.58,4.95)*(1-ease(t,5.83,6.35)));
  }
  function hands(t,spread,time){
    // 10:06 is the mechanical epoch. One circuit advances the minute hand
    // by exactly six degrees, including during the fast passage of time.
    const minutes=(6+time/60)*PI/30;
    const hour=(-2+(6+time/60)/60)*PI/6;
    const needle=time*PI/30;
    if(spread>0)under(0,0,0,1,spread,()=>{
      // Capture each passed graduation in dial coordinates. The ghosts
      // stay where they were made, even while the second hand advances.
      const elapsed=max(0,time-128);
      const last=Math.floor(min(196,time));
      for(let i=max(128,last-8);i<=last;i++){
        const age=time-i;
        under(0,0,i*PI/30,1,(1-ease(age,4,9))*.53*ease(age,0,.46),()=>{
          const p=new Path2D('M0 -88 L-1 -423 L0 -439 L1 -423Z');
          c.fillStyle=cream;c.fill(p);bead(0,-421,2.64,gold);
        });
      }
      band(421,needle-PI*min(8,elapsed)/30,needle,'#ffdda2bb',1.16);
    });
    const swing=ease(t,6.48,6.76);
    if(swing>0)under(0,0,0,1,swing,()=>{
      for(const [pointer,angle,factor]of [[art.hour,hour,3],[art.minute,minutes,5]]){
        under(0,0,angle,1,1,()=>{
          c.shadowColor='#01030bf5';c.shadowBlur=3*res;
          c.shadowOffsetX=factor*res;c.shadowOffsetY=factor*.72*res;
          stamp(pointer,0,0,140);
        });
      }
      under(0,0,needle,1,ease(t,8.48,9.18),()=>{
        c.shadowColor='#030817cc';c.shadowOffsetX=3*res;c.shadowOffsetY=4*res;
        line(new Path2D('M0 139 L0 -437'),'#aa532e',3.5);
        line(new Path2D('M-1 139 L-1 -436'),cream,1.13);
        orbit(0,153,14,14,0,gold,3.14);bead(0,-420,4.3,'#f6cf89');
        gleam(0,-420,.86,-.31,.47+.46*spread);
      });
      const pivot=c.createLinearGradient(-18,-14,14,14);
      ['#7b5231','#ffe8b7','#ae7e44','#50321e','#e4bc73','#fff7d0'].forEach((v,i)=>pivot.addColorStop(i/5,v));
      bead(0,0,21,pivot);bead(0,0,17.8,'#091424');
      orbit(0,0,16,16,0,pivot,.96);
      bead(0,0,13,pivot);
      const jewel=c.createRadialGradient(-3.1,-4.83,.2,0,0,10.7);
      ['#fff9e6','#ffcd62','#ce6e24','#662114','#1c121a'].forEach((v,i)=>jewel.addColorStop(i/4,v));
      bead(0,0,10.7,jewel);
      orbit(0,0,8.6,8.6,0,'#fff6daab',.93,3.5,4.77);
      gleam(-4.5,-5.1,.24,-.2,.45+.39*spread);
    });
  }
  function clock(t,f,spread){
    const expose=ease(t,watchStart,6.24);
    const time=clockSeconds(t,crest);
    under(f.x,f.y,f.rot,f.scale,1,()=>{
      if(expose>0){
        c.save();
        if(expose<1){
          // The first and last cuts meet under the top bridge.
          c.beginPath();c.moveTo(socket.x,socket.y);
          c.arc(socket.x,socket.y,805,-PI/2-PI*expose,-PI/2+PI*expose);
          c.closePath();c.clip();
        }
        const state=watchPositions(t,time,spread,art.trains);
        paintDial(art,state);
        catchLight(t,state);
        const wind=ease(time,60,126);
        if(wind>0){
          sector(398,415,-1.8,-1.8+2.76*wind,'#ad793cb8');
          sector(398,415,.96,.96+2.81*ease(time,78,127),'#256263bc');
          track(240,-1.8,-1.8+5.59*ease(time,67,127),414,6,'#ffe4b8',.94);
          band(399,-1.8,-1.8+5.59*wind,cream,1.36);
        }
        c.restore();
      }
      under(socket.x,socket.y,0,1,1,()=>{
        eclipse(t);
        // A gold thread grows out of the limb before the rest of the
        // watch is exposed. Its endpoint is the real chapter ring.
        if(t>5.15&&t<6.24){
          const a=ease(t,5.15,5.81);
          under(0,0,0,1,a*(1-ease(t,5.79,6.24)),()=>{
            for(const radius of [114,122,126]){
              const sweep=PI*ease(t,5.15+(radius-114)*.012,5.89);
              band(radius,-sweep,sweep,radius===114?cream:gold,radius===114?1.18:.86);
            }
          });
        }
      });
      if(spread)under(0,0,0,1,spread,()=>{
        const flash=c.createLinearGradient(-451,-298,423,365);
        ['#9b5819','#f6cf82','#77410e','#d89637','#ffdfa0','#975617','#edb758'].forEach((v,i)=>flash.addColorStop(i/6,v));
        sector(399,415,0,turn,flash);
        track(240,0,turn,414,7,'#624b1c',1.1);
        for(const r of [319,342,395,419,451,456,475,483,496])
          orbit(0,0,r,r,0,flash,r%2?2.24:1.23);
      });
      if(t>6.48)hands(t,spread,time);
    });
  }
  const guilloche=!clip&&Array.from({length:4},(_,j)=>{
    const p=new Path2D();
    for(let i=0;i<=1600;i++){
      const a=i*turn/1600,r=590+27*sin(a*36+j*PI/2)+4*sin(a*72);
      p.lineTo(r*cos(a),r*sin(a));
    }
    return p;
  });
  // The exterior of the watch opens like an armillary sphere, in front
  // of and behind the same pivot. Each band has its own inclination.
  // Bucket the small glints by tint and intensity. The long highlights
  // still have their own gradients, but dust now takes just ten fills.
  function dustCloud(first,second){
    const layers=Array.from({length:10},()=>new Path2D());
    return {
      point(x,y,width,height,level,warm){
        layers[(warm?0:5)+Math.floor(5*level)].rect(x,y,width,height);
      },
      paint(alpha){
        for(let i=0;i<layers.length;i++){
          c.globalAlpha=alpha*(.22+.133*(i%5));
          c.fillStyle=i<5?first:second;c.fill(layers[i]);
        }
      }
    };
  }
  function sphere(t,spread,near){
    const R=max(w,h)*.68+260,drift=ease(t,10.48,12.56);
    if(!near){
      // A large brass chapter ring, a counter-rotating lunar calendar and
      // a distant eccentric rule catch the light on successive downbeats.
      const extents=[535,697,max(w,h)*.55];
      for(let i=0;i<3;i++){
        const u=ease(t,9.915+.11*i,10.62+.14*i);
        const radius=mix(393,max(extents[i],535+155*i),u);
        const reverse=i%2?1:-1;
        under(0,0,reverse*((1-u)*1.2+.037*i+.09*spread+.037*drift),1,u,()=>{
          for(let j=0;j<12;j++){
            const a=j*turn/12;
            const col=i===1?j%2?'#513514':'#875721':j%2?'#102537':'#194353';
            const ink=ease(t,10.06+.14*i+.04*(j%3),10.43+.145*i+.04*(j%3));
            sector(radius-31,radius,a,a+.514*ink,col);
            if(i===1&&ink>.002){
              const b=a+.26;
              under(sin(b)*(radius+42),-cos(b)*(radius+42),-b,ink,1,()=>{
                moon(0,0,22,cos(a),false);orbit(0,0,29,29,0,gold,.9);
              });
            }
            if(i===0)under(0,0,a,1,1,()=>{
              const edge=new Path2D('M-13 -502 L0 -547 L13 -502 L0 -484Z');
              c.scale(radius/535,radius/535);
              c.fillStyle=j%3?'#0c192e':'#a87841';c.fill(edge);line(edge,cream,1.1);
              bead(0,-511,3.6,cream);
            });
          }
          for(const r of [radius-41,radius-33,radius-5,radius,radius+8]){
            orbit(0,0,r,r,0,r===radius?cream:gold,r===radius?2.07:.74);
          }
          track(240,0,turn,radius-6,10,cream,1.1);
          track(60,0,turn,radius-6,11,'#ffda91',2.1);
        });
      }
      // A guilloche border is engraved around the newly uncovered dial.
      under(0,0,.19*spread-.052*drift,1,ease(t,10.4,10.84),()=>{
        guilloche.forEach((p,j)=>line(p,j%2?'#c79f67bf':'#ffddb0b3',.95));
      });
    }
    const height=portrait?PI/2:0;
    for(let j=0;j<3;j++){
      const u=ease(t,10.018+.082*j,10.68+.108*j);
      if(!u)continue;
      const tilt=[-.41,.62,-.16][j]+height+(1-u)*(j===0?.48:-.47);
      const rx=mix(426,(.78+j*.07)*R,u),ry=mix(398,[312,460,199][j],u);
      const head=[.83,2.56,-.52][j]-(1-u)*2.38+.15*drift;
      under(0,0,tilt,1,u,()=>{
        const a=near?0:PI,b=a+PI;
        const wing=near&&j===1?'#f6d396cb':'#cb944a9b';
        orbit(0,0,rx,ry,0,wing,j===1?2:1.1,a,b);
        orbit(0,0,rx-7,ry-6,0,'#e3ca9680',.76,a,b);
        if(j!==2){
          const p=new Path2D();
          for(let i=0;i<144;i++){
            const v=a+PI*i/144,len=i%6?5:14;
            p.moveTo(rx*cos(v),ry*sin(v));p.lineTo((rx+len)*cos(v),(ry+len)*sin(v));
          }
          line(p,wing,.86);
        }
        if(near===(sin(head)>0)){
          const x=rx*cos(head),y=ry*sin(head);
          for(let n=0;n<9;n++)orbit(0,0,rx,ry,0,'#e7b57328',n*.61+.4,head-.32+n*.033,head);
          bead(x,y,4,cream);gleam(x,y,1.32,Math.atan2(ry*cos(head),-rx*sin(head)));
        }
      });
    }
    if(!near)return;
    const now=ease(t,9.99,10.94);
    under(0,0,0,1,now,()=>{
      c.globalCompositeOperation='lighter';
      const dust=dustCloud('#e0a962','#dce4e3');
      for(let i=0;i<1040;i++){
        const [u,v,d,k,a]=motes[i];
        const r=now*v*(R-386)+332+60*sin(k*4+now*3);
        const angle=a+d*(1-now)*2+.18*now+.09*drift*(.4+k);
        const x=r*sin(angle),y=-r*cos(angle);
        if(abs(x)>w*.52||abs(y)>h*.52)continue;
        if(i%41===0){
          c.globalAlpha=now*(.16+u*.65);gleam(x,y,.14+.28*k,angle);
        }else dust.point(x,y,.47+k**3*3.1,.62+u*1.6,u,i%6);
      }
      dust.paint(now);
      // Let the reflection travel into the first stroke of the release.
      const flash=ease(t,10.16,10.53)*(1-ease(t,10.59,10.96));
      const a=-2.36+turn*ease(t,10.01,10.85);
      const sheen=c.createRadialGradient(0,0,260,0,0,610);
      sheen.addColorStop(0,'#d6943f00');sheen.addColorStop(.64,'#be7a332e');sheen.addColorStop(1,'#c6853700');
      c.globalAlpha=now*(.47+.53*flash);c.fillStyle=sheen;c.fillRect(-610,-610,1220,1220);
      gleam(445*sin(a),-445*cos(a),2,a,flash);
    });
  }
  function pass(t,f){
    if(t<4.19){
      const record=t===0&&!firstExposure;
      if(record)firstExposure={stars:[],clouds:[],ridges:[]};
      landscape(t,w,h,record?firstExposure:null);
      return;
    }
    // The horizon falls away with the dolly. The sky is still in motion
    // behind the moon as the last architecture leaves the foreground.
    const base=lunarPose(4.19),moonNow=lunarPose(t);
    under(moonNow.x,moonNow.y,0,moonNow.scale/base.scale,1,()=>{
      c.translate(-base.x,-base.y);landscape(t,w,h);
    });
    under(0,0,0,1,ease(t,4.2,5.15),()=>heavens(t));
    clock(t,f,0);
  }
  // The seconds hand sheds its last highlight. Its light peels the ink off the
  // surrounding rings and, trailing like perfume, reaches the real star.
  function release(t,anchor,scale=1){
    const u=ease(t,0,1.265);
    const cx=.5*w,cy=.5*h,extent=Math.hypot(cx,cy)+150;
    const finishX=w*anchor.x,finishY=h*anchor.y;
    const a=lastHand;
    const sx=cx+420*.822*scale*sin(a),sy=cy-420*.822*scale*cos(a);
    const radius=(1-u)*extent;
    const gap=sin(PI*u);
    const edge=b=>radius+gap*(54*cos(3*b+3.57*u)+28*sin(7*b+4.15*u)+12*sin(11*b-7*u));
    // Clip the native video in its own layer. Copying the full decoded
    // frame back through a software canvas here can stall the compositor.
    const opacity=1-ease(t,.735,1.175);
    const contour=clip?[]:new Path2D();
    if(!clip)contour.rect(-2,-2,w+4,h+4);
    if(u<1){
      for(let j=0;j<=720;j+=clip?3:1){
        const b=j*turn/720,r=max(0,edge(b)-rays[j%390][0]**5*58*gap);
        const x=cx+r*sin(b),y=cy-r*cos(b);
        if(clip)contour.push((100*x/w).toFixed(3)+'% '+(100*y/h).toFixed(3)+'%');
        else if(j===0)contour.moveTo(x,y);
        else contour.lineTo(x,y);
      }
      if(!clip)contour.closePath();
    }
    if(clip){
      if(opacity>0)clip.style.clipPath='polygon('+contour.join(',')+')';
      clip.style.opacity=String(opacity);
    }else{
      c.save();c.globalCompositeOperation='destination-out';
      c.fillStyle='#000';c.fill(contour,'evenodd');
      c.globalAlpha=1-opacity;c.fillRect(0,0,w,h);c.restore();
    }
    const fade=ease(t,0,.167)*(1-ease(t,.915,1.365));
    if(fade<=0)return;
    c.save();c.globalCompositeOperation='lighter';
    const dust=dustCloud(cream,'#92bfc0');
    for(let i=0;i<932;i++){
      const [v,l,d,k,b]=motes[i],angle=b+u*d*.93;
      const r=max(0,edge(angle)+gap*(v*v*222-62));
      const x=cx+r*sin(angle),y=cy-r*cos(angle);
      if(x<-20||x>w+20||y<-20||y>h+20)continue;
      if(i%7===0&&r>9){
        c.globalAlpha=fade*gap*(.17+.67*k);
        orbit(cx,cy,r,r,0,gold,.45+l,angle-PI/2,angle-PI/2+.015+.16*l*l);
      }else dust.point(x,y,.68+k*2,.86+l,k,i%3);
    }
    dust.paint(fade*gap);
    const progress=ease(t,0,1.095);
    let x=sx,y=sy;
    for(let j=0;j<14;j++){
      const p=new Path2D();
      for(let i=0;i<=55;i++){
        const v=max(0,progress-(1-i/55)*.64),arc=sin(v*PI);
        const width=(j-6)*6*sin(PI*i/55);
        x=mix(sx,finishX,v)+arc*(.062*w*cos(5.77*v)+width*sin(6*v+t+11.715));
        y=mix(sy,finishY,v)+arc*(.155*h*sin(5.1*v)+width*cos(6*v+t+11.715));
        p.lineTo(x,y);
      }
      c.globalAlpha=fade*(j%5?.17:.59);line(p,j%3?gold:'#b6d8d9',.93);
    }
    c.restore();
    gleam(x,y,1.57,-.41,fade);
  }

  function varnish(t){
    c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.89;
    c.fillStyle=tooth;c.fillRect(0,0,w,h);c.restore();
    const g=c.createRadialGradient(w*.52,h*.47,212,w*.52,h*.47,max(w,h)*.67);
    g.addColorStop(0,'#03051000');g.addColorStop(.6,'#03081822');g.addColorStop(1,'#01030ba6');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    // The frame itself opens as the last brass ring leaves the case.
    const gate=h*(portrait?.012:.053)*(1-ease(t,9.9,10.48));
    if(gate>0){
      c.fillStyle='#02040a';c.fillRect(0,0,w,gate);c.fillRect(0,h-gate,w,gate);
    }
  }
  function draw(now,anchor){
    if(!clip)now=tempo.position(now);
    const elapsed=max(0,now-lead);
    const t=playhead(elapsed);
    c.clearRect(0,0,w,h);
    if(t>releaseAt+1.375){if(clip)clip.style.opacity='0';return}
    if(clip){
      // Match the video's centred cover crop. The escaping glint starts
      // on the filmed seconds hand and lands on the live star.
      if(now<uncover||!clip.videoWidth)return;
      const k=max(w/clip.videoWidth,h/clip.videoHeight);
      const W=clip.videoWidth*k,H=clip.videoHeight*k;
      release(t-releaseAt,anchor,min(W,H)/1000);
      return;
    }
    if(anchor&&t>=releaseAt+1.175){
      // The entire print is transparent. Only the escaping light remains.
      release(t-releaseAt,anchor);
      return;
    }
    // All traces are inked over one exposure. Do not redraw the mountains
    // and sky (or change their antialiasing) between the first and last pen.
    if(now<=lead&&openingFrame){
      c.save();c.resetTransform();c.drawImage(openingFrame,0,0);c.restore();
      if(now<lead)traceOpening(now/lead,w,h,towerPose,firstExposure);
      return;
    }
    if(now>lead)firstExposure=openingFrame=null;
    heavens(t);
    const f=camera(t);
    if(t<5.15)pass(t,f);
    else{
      const spread=ease(t,9.915,10.925);
      if(t>9.57)under(f.x,f.y,0,1,1,()=>{
        if(spread)sphere(t,spread,false);
        goldExposure(t,w,h,true);
      });
      clock(t,f,spread);
      if(t>9.18)under(f.x,f.y,0,1,1,()=>{
        if(spread)sphere(t,spread,true);
        goldExposure(t,w,h,false);
      });
    }
    varnish(t);
    if(now<lead){
      openingFrame=document.createElement('canvas');
      openingFrame.width=canvas.width;openingFrame.height=canvas.height;
      openingFrame.getContext('2d',{willReadFrequently:!!software}).drawImage(canvas,0,0);
      traceOpening(now/lead,w,h,towerPose,firstExposure);
    }
    if(anchor&&now>=uncover)release(t-releaseAt,anchor);
  }
  return {duration,uncover,draw,resize,tempo};
}
