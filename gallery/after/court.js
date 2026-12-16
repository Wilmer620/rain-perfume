// The arch, column capitals and roof lines are measured in sanctuary.webp.
// The SVG follows the same cover crop and object-position as the painting.
function createGilding(svg,painting){
  const ns='http://www.w3.org/2000/svg';
  const strokes=[];
  const path=(d,at,duration,weight=1)=>{
    const group=document.createElementNS(ns,'g');
    for(const [color,width] of [['#a06929',3.75],['#fffef4',2.51]]){
      const ink=document.createElementNS(ns,'path');
      ink.setAttribute('d',d);
      ink.setAttribute('stroke',color);
      ink.setAttribute('stroke-width',weight*width);
      ink.setAttribute('pathLength','1');
      group.append(ink)
    }
    svg.append(group);
    const ink=group.firstChild;
    const guide=weight>=.96?document.createElementNS(ns,'circle'):null;
    if(guide){
      guide.setAttribute('r',weight>1.16?'4.1':'2.8');
      guide.setAttribute('fill','#fffdef');
      guide.setAttribute('stroke','none');
      svg.append(guide)
    }
    strokes.push({group,at,duration,guide,ink,length:guide?ink.getTotalLength():0});
  };
  path('M568 562H482L485 550L494 545V535L496 344L490 333L484 317H565L559 331L554 344V534H496',0,.98);
  path('M999 562H1084L1080 550L1071 545V535L1069 344L1075 333L1081 317H1002L1008 331L1013 344V534H1070',.09,.98);
  path('M512 535L513 343Q524 337 541 343L540 534',.31,.58,.65);
  path('M1053 535L1052 343Q1041 337 1025 343L1026 534',.4,.58,.65);
  path('M497 315C507 178 626 67 784 67S1059 174 1069 315',.61,1.12,1.24);
  path('M1031 315C1020 194 913 105 784 105S544 196 536 315',.91,1.18,1.02);
  path('M554 315C568 205 661 125 784 125S1002 205 1012 315',1.42,.94,.62);
  // The far pediments catch the light first. The near colonnades follow.
  path('M556 385L596 381L613 402L556 385 M582 433L650 469M919 476L985 447M920 440L952 414L990 421',1.62,.89,.72);
  path('M466 300L414 229L309 240M355 248L466 300L414 238L359 245',1.93,.68,.98);
  path('M1120 303L1189 238L1292 251M1250 254L1120 303L1191 245L1252 253',2.08,.69,.98);
  path('M456 381L229 238M187 265L453 402',2.27,.92,1.12);
  path('M1108 391L1354 249M1391 266L1116 411',2.45,.91,1.12);
  for(const [i,[x,y,r]] of [[436,409,8],[409,398,10],[373,384,10],[329,365,12],[277,344,14],[212,316,17]].entries()){
    path('M'+(x-r-4)+' '+(y-6)+'h'+(2*r+8)+'l-4 7V528h'+(-2*r)+'V'+y,2.68+i*.111,.52,.73);
  }
  for(const [i,[x,y,r]] of [[1132,420,8],[1168,408,9],[1216,395,11],[1272,374,12],[1331,355,13],[1402,335,16]].entries()){
    path('M'+(x+r+4)+' '+(y-6)+'h'+(-2*r-8)+'l4 7V526h'+(2*r)+'V'+y,2.88+i*.111,.52,.73);
  }
  path('M114 545L445 538M1116 540L1442 548',3.52,.58,.86);
  let active=false;
  function size(w,h,compact){
    const H=h*(compact?.96:1);
    const s=Math.max(w/1586,H/992);
    const fill=matchMedia('(min-aspect-ratio:8/5)').matches;
    const width=fill?w:1586*s,height=fill?H:992*s;
    const x=(w-width)*.5,y=h-H+(H-height)*.55;
    Object.assign(svg.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px'});
    return {x,y,width,height};
  }
  function stop(){
    active=false;svg.style.opacity='0';
    painting.style.removeProperty('opacity');
  }
  function draw(t,ease){
    if(t>5.1){if(active)stop();return}
    active=true;
    painting.style.opacity=.18+.82*ease(t,1.21,4.58);
    svg.style.opacity=ease(t,-.03,.19)*(1-ease(t,3.81,5.06));
    for(const {group,at,duration,guide,ink,length} of strokes){
      const k=ease(t,at,at+duration);
      group.style.opacity=k===0?0:1-.43*ease(t,at+duration,at+duration+.94);
      group.style.strokeDashoffset=1-k;
      if(guide){
        guide.style.opacity=Math.sin(Math.PI*k);
        if(k>0&&k<1){
          const pos=ink.getPointAtLength(k*length);
          guide.setAttribute('cx',pos.x);guide.setAttribute('cy',pos.y)
        }
      }
    }
  }
  return {size,draw,stop}
}

// The two stems follow the outside of the columns, then the archivolt.
// Only the growing garland repaints. Once open it holds the last frame.
function createGarland(layer,flowers,leaves,species){
  const ctx=layer.getContext('2d');
  const previous=document.createElement('canvas');
  const {min,max,PI,sin,cos}=Math;
  const smooth=(x,a,b)=>{const p=min(1,max(0,(x-a)/(b-a)));return p*p*(3-2*p)};
  const clusters=[
    // Distance along the stem, offset, flower diameter and lean.
    [.026,11,58,.45],[.045,44,47,-.24],[.073,-8,39,.13],[.108,25,27,-.43],
    [.202,7,48,-.36],[.251,38,37,.59],[.298,11,30,.03],
    [.352,34,49,-.32],[.386,-12,69,.42],[.423,14,86,-.24],[.46,-24,46,.03],
    [.49,32,50,.6],[.542,9,32,-.25],[.615,1,44,.51],[.639,24,31,-.25],
    [.714,-13,32,.2],[.77,17,56,-.26],[.819,0,48,.32],[.875,5,28,.47]
  ];
  let done=false,stage;
  function size(box,ratio){
    const sx=box.width/1586,sy=box.height/992;
    const r=min(1.65,max(1,sx*ratio));
    Object.assign(layer.style,{left:box.x+354*sx+'px',top:box.y+'px',width:860*sx+'px',height:586*sy+'px'});
    // Soften only the edge which would otherwise cross the fragrance name
    // on narrower desktop windows. On phones the text sits below the scene.
    const reading=document.getElementById('reading');
    const edge=reading.offsetLeft-box.x-354*sx;
    layer.style.maskImage=getComputedStyle(reading).position==='absolute'&&edge<850*sx
      ?'linear-gradient(90deg,black '+(edge-47)+'px,transparent '+(edge-3)+'px)':'none';
    layer.width=Math.round(860*r);layer.height=Math.round(586*r);
    ctx.setTransform(r,0,0,r,0,0);
    done=false;previous.width=0
  }
  function change(fade){
    if(fade&&layer.width){
      previous.width=layer.width;previous.height=layer.height;
      previous.getContext('2d').drawImage(layer,0,0)
    }else previous.width=0;
    done=false;stage=-1
  }
  function point(u,offset,side){
    const v=u+.009*sin(u*23+side);
    const a=max(0,(v-.39)/.61)*PI*.5;
    const r=offset+9*sin(v*31+side)+6*cos(v*19)-17*(1-smooth(u,.4,.64));
    return [430+side*(284+r)*cos(a),v<.39?544-v/.39*225:319-(258+r)*sin(a)];
  }
  function branch(path,width){
    ctx.lineWidth=width;ctx.strokeStyle='#946228be';ctx.stroke(path);
    ctx.lineWidth=width*.53;ctx.strokeStyle='#fff0bf';ctx.stroke(path)
  }
  function stems(side,reach){
    for(let pass=0;pass<2;pass++){
      const path=new Path2D();
      const limit=reach*(pass===1?.864:.97);
      for(let j=0;j<=100;j++){
        const u=j*limit/100;
        path.lineTo(...point(u,pass?13+16*cos(27*u):0,side));
      }
      branch(path,pass?1.53:2.73)
    }
    if(!leaves.naturalWidth)return;
    for(let j=0;j<54;j++){
      const u=.008+j*.017;
      const p=smooth(reach,u,u+.087);
      if(p<=0)break;
      const a=max(0,(u-.39)/.61)*PI*.5;
      const tile=(j+2+side)%9;
      const len=(38+17*sin(j*5.13+side)+7*cos(j*2.4))*p*(1-.52*smooth(u,.66,.92));
      ctx.save();ctx.translate(...point(u,9+12*cos(27*u),side));
      ctx.rotate(-PI*.5+side*((j%2?.69:-.64)-a+.41*sin(j*2.25)));
      ctx.scale(1,side);
      ctx.drawImage(leaves,tile%3*480,Math.floor(tile/3)*256,480,256,-1,-.279*len,len*1.05,.56*len);
      ctx.restore()
    }
  }
  function draw(age,id,entry){
    if(done)return;
    const clock=age-(entry?2.39:.32);
    const frame=Math.floor(clock*24);
    if(stage===frame)return;
    stage=frame;
    ctx.clearRect(0,0,860,586);
    if(previous.width&&age<.83){
      ctx.globalAlpha=1-smooth(age,0,.83);
      ctx.drawImage(previous,0,0,860,586);ctx.globalAlpha=1
    }else if(previous.width)previous.width=0;
    if(clock<=0)return;
    const [index,ax,ay]=species[id];
    for(const side of [-1,1]){
      const t=clock-(side===1?.14:0);
      const reach=min(1,max(0,t/2.15));
      if(!reach)continue;
      stems(side,reach);
      for(const [j,[u,off,dia,tilt]] of clusters.entries()){
        const pos=u+.011*side*sin(37*j);
        const age=t-pos*2.15;
        if(age<=0)continue;
        const shoot=smooth(age,0,.45);
        const open=smooth(age,.14,1.15);
        const [x,y]=point(pos,0,side);
        const [tx,ty]=point(pos+.016*shoot,off*shoot,side);
        const path=new Path2D();
        path.moveTo(x,y);path.quadraticCurveTo(tx,y,tx,ty);
        branch(path,1.62);
        const size=dia*(1+.135*side*sin(2.43*j+.6))*(.39+.61*shoot)*(id==='shatter'?1.21:1.08);
        const n=index*48+Math.round(47*open*(j%5===3?.58:1));
        ctx.save();ctx.translate(tx,ty);ctx.scale(-side,1);
        ctx.rotate(tilt+.22*side+.18*(1-open)+(id==='shatter'?.66:0));
        ctx.globalAlpha=smooth(shoot,0,.45);
        ctx.scale(size/304,size/304);
        ctx.drawImage(flowers,n%16*256,Math.floor(n/16)*256,256,256,-ax,-ay,304,304);
        ctx.restore()
      }
    }
    done=clock>=3.4&&leaves.naturalWidth>0
  }
  return {size,change,draw}
}

// Each flower has 48 opening frames. Anchor the flower at its own stem.
function createAfterGarden(layer,quiet){
  const g=layer.getContext('2d');
  const previous=document.createElement('canvas');
  const flowers=new Image(),leaves=new Image();
  const {sin,cos,min,max,PI}=Math;
  const ease=(x,a,b)=>{const p=max(0,min(1,(x-a)/(b-a)));return p*p*(3-2*p)};
  // The outside shoots rise along the frame. The longer, lower branches
  // lean towards the pool and leave the lettering and the glass clear.
  const sprays={
    fall:[[.292,.29,.658,-.285,0],[.671,.266,.493,.4,.162],[.028,.627,.437,-.19,.42],
      [1.035,.126,.417,.69,.66],[.038,.05,.551,-.53,.35],[.43,.422,.314,.09,.83],[.849,.068,.245,.43,.98]],
    drift:[[.307,.117,.698,.286,.04],[.724,.135,.543,.74,.28],[.029,.441,.524,-.2,.44],
      [1.023,.063,.408,.83,.72],[.056,.035,.456,-.68,.59],[.508,.327,.338,.192,.91],[.818,.294,.221,.67,.63]],
    shatter:[[.096,.121,.761,-.32,.02],[.394,.118,.686,.274,.17],[-.087,.371,.54,-.14,.48],
      [.827,.096,.445,.38,.72],[.02,.003,.493,.135,.437],[.428,.322,.404,.053,.86],[.602,-.018,.461,.757,.51]],
    renew:[[.349,.315,.779,-.21,0],[.826,.221,.55,.39,.241],[.017,.607,.476,-.051,.37],
      [1.159,.119,.362,.24,.84],[.063,.041,.446,-.44,.573],[.528,.399,.355,-.156,.67],[.896,.058,.295,.534,.97]]
  };
  const species={fall:[0,149,164],drift:[1,147,237],shatter:[2,38,257],renew:[3,128,175]};
  const dew={fall:'#adcdef',drift:'#ffe1e1',shatter:'#c1edff',renew:'#ffe5a1'};
  const garland=createGarland(document.getElementById('arch-growth'),flowers,leaves,species);
  let lastBank=-1,w,h,unit,dpr,compact,id='renew',start=-10,last=0,opening=false;
  function size(width,height,scale,small,plate){
    garland.size(plate,scale);lastBank=-1;
    compact=small;
    w=width;h=height*.58;dpr=scale;
    unit=small?min(.328*w,.416*height):min(.282*w,.392*height);
    layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
    g.imageSmoothingQuality='medium';
    previous.width=0;
  }
  function change(name,t,animate,entry=false){
    id=name;opening=entry;
    garland.change(animate&&!entry&&!quiet.matches);lastBank=-1;
    if(animate&&!quiet.matches&&layer.width){
      // Snapshot only the living border, including an unfinished previous
      // switch. A quick selection never queues another animation.
      previous.width=layer.width;previous.height=layer.height;
      if(!entry)previous.getContext('2d').drawImage(layer,0,0);
      start=t;
    }else{
      start=-10;previous.width=0;
    }
  }
  function glint(x,y,r,strength,color){
    if(r<=0||strength<=.01)return;
    g.save();g.globalAlpha*=strength;
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'#fffef8');
    light.addColorStop(.22,color);light.addColorStop(1,color+'00');
    g.fillStyle=light;g.fillRect(x-r,y-r,r*2,r*2);
    g.restore()
  }
  function leaf(x,y,len,angle,open){
    if(open<.01)return;
    g.save();g.translate(x,y);g.rotate(angle+(1-open)*.62);
    g.scale(len*open,len*open);
    const gold=g.createLinearGradient(.3,-.186,.36,.146);
    gold.addColorStop(0,'#8c5f32');gold.addColorStop(.17,'#d0aa68');
    gold.addColorStop(.39,'#f5dfb1');gold.addColorStop(.51,'#fff7da');
    gold.addColorStop(.54,'#a07439');gold.addColorStop(.9,'#e5c682');gold.addColorStop(1,'#ae7937');
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(.33,-.14,.49,-.23,1,-.047);
    g.bezierCurveTo(.64,-.031,.55,.24,0,0);
    g.fillStyle=gold;g.fill();
    g.lineWidth=.011;g.strokeStyle='#fffae8';g.stroke();
    g.restore()
  }
  // Separate ribbed silk leaves, anchored to the base of the live stalks.
  function foliage(t,side,age,front){
    if(!leaves.naturalWidth)return;
    const depth=front?5:13;
    for(let j=0;j<depth;j++){
      const i=front?j*2+1:j,k=i/12;
      const p=ease(age,.022*(i%5)+(front?.4:0),1.19+.081*(i%4)+(front?.64:0));
      if(p<.005)continue;
      const wind=sin(1.34*t+.96*i+side*2.25)*.033;
      const angle=k*1.61-1.61+wind+(1-p)*.32+(front?.54:0);
      const length=p*(.81+.15*sin(i*7.38+side)+k*.22)*(front?.52:1);
      const tile=(i+(side===1?2:0))%9;
      g.save();g.translate(.018+.036*sin(i),.082);
      g.rotate(angle);g.scale(length,length*(i%2?1:-1));
      g.drawImage(leaves,tile%3*480,Math.floor(tile/3)*256,480,256,-.024,-.28,1.05,.56);
      g.restore()
    }
  }
  function seeds(t,age,side){
    for(let i=0;i<3;i++){
      const bend=.05*sin(t*.77+side+i);
      const length=[.18,.745,1.25][i],tall=[.92,.57,.222][i];
      const p=ease(age,.26*i,1.53+.27*i);
      if(p<.003)continue;
      const tip=[length+bend,-tall-.04*side],spine=[.12,-tall*1.13];
      const point=q=>[spine[0]*2*q*(1-q)+tip[0]*q*q,.05*(1-q)**2+spine[1]*2*q*(1-q)+tip[1]*q*q];
      g.beginPath();g.moveTo(0,.05);
      g.quadraticCurveTo(spine[0]*p,.05+(spine[1]-.05)*p,...point(p));
      g.strokeStyle='#af804e';g.lineWidth=.0042;g.stroke();
      g.strokeStyle='#fff0c3';g.lineWidth=.0021;g.stroke();
      for(let j=0;j<8;j++){
        const u=.51+.06*j,open=ease(p,u-.04,u+.015);
        if(!open)break;
        const [x,y]=point(u),angle=-1.34+.63*i+(j%2?.47:-.63);
        const r=(.024+.13*(1-u))*open;
        leaf(x,y,r*1.45,angle,open);
        const a=x+r*cos(angle),b=y+r*sin(angle);
        g.beginPath();g.arc(a,b,.008*open,0,PI*2);g.fillStyle='#fffae8';g.fill()
      }
      glint(...point(p),.082,.77*sin(PI*p),'#ffcf77');
    }
  }
  function sprig(config,i,side,t,age,flower=id){
    const [span,rise,breadth,incline,delay]=config;
    const a=age-delay-(side===1?.14:0);
    if(a<=0)return;
    const reach=ease(a,0,1.24),open=ease(a,.53,2.13),bud=ease(a,.17,1.18);
    const breath=sin(.94*t+i*1.97+side*2.36),wind=sin(t*.62+side*.72+i);
    const tall=rise>.54;
    const slant=side*sin(i*4.23+1.1);
    const x0=tall?-.06:.082,y0=.056;
    const x1=span-(tall?.124:.213),y1=-rise*(tall?.42:1.24);
    const x2=span*(compact?.885:1)+.023*wind+.034*slant+(1-open)*.064*cos(i+side);
    const y2=-rise-.02*breath+.03*slant+.056*(1-open)*sin(i);
    const point=f=>[x0*(1-f)**2+2*x1*f*(1-f)+x2*f*f,y0*(1-f)**2+2*y1*f*(1-f)+y2*f*f];
    const end=point(reach);
    const metal=g.createLinearGradient(x0,y0,x2,y2);
    metal.addColorStop(0,'#815330');metal.addColorStop(.34,'#eac881');
    metal.addColorStop(.56,'#fff1c6');metal.addColorStop(.83,'#af803e');metal.addColorStop(1,'#ffdc8e');
    g.beginPath();g.moveTo(x0,y0);
    g.quadraticCurveTo(x0+(x1-x0)*reach,y0+(y1-y0)*reach,...end);
    g.lineCap='round';g.lineWidth=.008;g.strokeStyle='#986026a6';g.stroke();
    g.lineWidth=.005;g.strokeStyle=metal;g.stroke();
    for(let j=0;j<3;j++){
      const f=.35+.19*j,p=point(f);
      const angle=(tall?-1.12:-.36)+(j%2===0?-.61:.66)+.056*breath;
      leaf(...p,.168-.019*j,angle,ease(reach,f,f+.22))
    }
    glint(...end,.046,.83*sin(reach*PI),'#ffe7ab');
    if(bud<.01)return;
    g.save();g.translate(...end);
    g.rotate(incline+.14*side+.058*wind+(.26+.1*slant)*(1-open));
    const spanNow=breadth*(.49+.51*bud)*(side===1&&i===0?.91:1);
    const [index,ax,ay]=species[flower];
    const frame=index*48+Math.round(47*open*(i===4?.67:i===5?.39:i===6?.62:1));
    g.globalAlpha*=ease(bud,0,.42);
    g.scale(spanNow/304,spanNow/304);
    g.drawImage(flowers,frame%16*256,Math.floor(frame/16)*256,256,256,-ax,-ay,304,304);
    const sweep=(t/8+i*.37+side*.19+1)%1;
    const light=sin(PI*open)**3;
    if(flower==='shatter')g.translate(90,-56);
    glint(16,-38,92,light*.48,dew[flower]);
    if(open>.88){
      const shine=sin(PI*sweep)**20;
      glint(20+40*(sweep-.5),-54,17,shine,dew[flower]);
      glint(20+40*(sweep-.5),-54,5,shine,'#fffef2')
    }
    g.restore();
  }
  function draw(t){
    last=t;
    if(!flowers.naturalWidth||!w||!h)return;
    const still=quiet.matches,age=still?10:t-start;
    garland.draw(age,id,opening);
    // The open flowers only sway. Let the finer ripples and the wings
    // run on the main clock without repainting the whole bank every tick.
    if(!still&&age>6.12&&previous.width===0&&lastBank===Math.floor(t*17))return;
    lastBank=Math.floor(t*17);
    g.clearRect(0,0,w,h);
    if(previous.width&&age<.69){
      g.globalAlpha=1-ease(age,0,.69);
      g.drawImage(previous,0,0,w,h);
      g.globalAlpha=1;
    }else if(previous.width)previous.width=0;
    for(const side of [-1,1]){
      g.save();
      g.translate(side<0?0:w,h*(compact?.944:1));
      g.scale(-side*unit,unit);
      const now=still?0:t;
      foliage(now,side,age,false);
      seeds(now,age,side);
      if(opening&&age<5.91){
        g.save();g.globalAlpha=1-ease(age,4.16,5.91);
        sprig([.513,.657,.382,-.36,.36],7,side,now,age);
        sprig([.851,.429,.328,.58,.61],8,side,now,age);
        if(!compact)sprig([1.232,.264,.287,.88,.87],9,side,now,age);
        g.restore()
      }
      // Long runners and small buds under the principal blooms.
      sprig([.126,.495,.335,-.61,.29],10,side,now,age);
      sprig([.594,.079,.339,-.335,.83],11,side,now,age);
      sprig([.916,.32,.257,.63,1.12],12,side,now,age);
      sprig([1.187,.068,.222,.8,1.37],13,side,now,age);
      if(!compact&&id!=='shatter')sprig([1.31,.215,.208,.48,1.21],14,side,now,age);
      const group=sprays[id];
      for(let i=group.length-1;i>=2;i--)sprig(group[i],i,side,now,age);
      foliage(now,side,age,true);
      sprig(group[1],1,side,now,age);
      sprig(group[0],0,side,now,age);
      g.restore()
    }
  }
  flowers.onload=leaves.onload=()=>{lastBank=-1;draw(last)};
  leaves.src=layer.dataset.leaves;
  flowers.src=layer.dataset.atlas;
  return {size,change,draw}
}

function drawAfterSwifts(ctx,x,y,span,time,light,opacity){
  if(!(span>0&&opacity>0))return;
  const {sin,cos,min,max}=Math, sun=max(0,min(1,light));
  // A short burst of wing beats gives way to a banked glide.
  const beat=time*14.4+.35*sin(time*3.6);
  const blend=max(0,min(1,.66+1.06*sin(time*2.04+.32)));
  const drive=blend*blend*(3-2*blend);
  const lift=.12+.84*drive*sin(beat);
  const wrist=.035+drive*(.95*sin(beat-.57)-.13);
  const bank=.45+.085*sin(time*2.45);
  const back='#573520',honey='#b57937',pearl='#fff7de';
  const line=.58+11/span;
  ctx.save();
  ctx.globalAlpha*=min(1,opacity);
  ctx.translate(x,y+span*.009*drive*sin(beat-.4));
  ctx.scale(span/100,span/100);
  ctx.rotate(-.105+.062*sin(time*2.2)-.042*drive*cos(beat));
  ctx.lineJoin='round';ctx.lineCap='round';
  function paint(fill,edge=back,width=line){
    ctx.fillStyle=fill;ctx.fill();
    ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()
  }
  // Project the two joints separately. The primaries trail the wrist
  // and fold toward the tail on the recovery stroke.
  function wing(side){
    const a=lift-side*.055,b=wrist-side*.075;
    const wx=9-side*15*cos(a),wy=side*21*bank*cos(a)-19*sin(a);
    const tx=wx-18-side*20*cos(b)-5*drive*cos(beat);
    const ty=wy+side*28*bank*cos(b)-26*sin(b);
    const dx=tx-wx,dy=ty-wy,edge=side>0?1:-1;
    const sweep=ctx.createLinearGradient(0,0,tx,ty);
    sweep.addColorStop(0,back);
    sweep.addColorStop(.29,side>0?'#90603b':'#74513c');
    sweep.addColorStop(.64-.16*sun,'#d7a567');
    sweep.addColorStop(.82,side>0?pearl:'#e7c59a');
    sweep.addColorStop(1,'#87532d');
    ctx.beginPath();ctx.moveTo(7,-1);
    ctx.bezierCurveTo(11,wy*.38,wx+2,wy*.76,wx,wy);
    ctx.quadraticCurveTo(wx+dx*.22+2,wy+dy*.5,tx,ty);
    ctx.quadraticCurveTo(tx-dx*.13-3,ty-dy*.2,wx+.53*dx-5,wy+.53*dy);
    ctx.lineTo(wx+.61*dx-7,wy+.61*dy);
    ctx.quadraticCurveTo(wx+.29*dx-10,wy+.32*dy,wx-13,wy+edge*.35);
    ctx.bezierCurveTo(wx-16,wy*.72,-10,wy*.25,-8,1);
    ctx.closePath();paint(sweep);
    ctx.beginPath();ctx.moveTo(6,-1);
    ctx.quadraticCurveTo(wx,wy*.72,wx-.9,wy);
    ctx.quadraticCurveTo(wx+dx*.24,wy+dy*.49,tx,ty);
    ctx.quadraticCurveTo(wx+dx*.38-3,wy+dy*.55,wx-5,wy);
    ctx.closePath();ctx.fillStyle='rgba(255,244,206,'+(.22+.7*sun)+')';ctx.fill()
  }
  wing(-1);
  // Split streamers, short beak and a small pearl-white throat.
  ctx.beginPath();ctx.moveTo(-6,-2);
  ctx.quadraticCurveTo(-22,-1,-37,-6);
  ctx.quadraticCurveTo(-28,0,-18,1.3);
  ctx.quadraticCurveTo(-27,5,-39,9);
  ctx.quadraticCurveTo(-20,7,-6,3);
  ctx.closePath();paint('#81512e',back,line*.8);
  const body=ctx.createLinearGradient(0,-5,0,5);
  body.addColorStop(0,pearl);body.addColorStop(.29,honey);
  body.addColorStop(.65,back);body.addColorStop(1,'#cf995f');
  ctx.beginPath();ctx.moveTo(-17,1);
  ctx.bezierCurveTo(-8,-1,0,-6,9,-4);
  ctx.quadraticCurveTo(15,-6,17,-2);
  ctx.lineTo(22,-1);ctx.lineTo(16,.3);
  ctx.bezierCurveTo(11,7,2,5,-17,1);
  ctx.closePath();paint(body);
  ctx.beginPath();ctx.moveTo(16,.1);ctx.quadraticCurveTo(11,4,5,3.6);
  ctx.quadraticCurveTo(11,.1,16,.1);ctx.fillStyle=pearl;ctx.fill();
  wing(1);
  ctx.restore()
}


// The court uses a single waterline for the glass, reflection and ripples.
function createAfterCourt(){
  'use strict';
  const get=id=>document.getElementById(id);
  const root=get('pavilion'), stage=get('vista'), film=get('first-light');
  const backdrop=get('architecture'), glass=get('bottle'), hero=get('focus');
  const surface=get('reflection'), lake=surface.getContext('2d');
  const canvas=get('court-ink'), c=canvas.getContext('2d');
  const cache=document.createElement('canvas');
  const compact=matchMedia('(max-aspect-ratio:5/4),(max-width:760px) and (min-height:521px)');
  const quiet=matchMedia('(prefers-reduced-motion:reduce)');
  const growth=get('garden-growth');
  const garden=createAfterGarden(growth,quiet);
  const gilding=createGilding(get('gilding'),backdrop);
  let flowerName='renew',welcoming=false;
  const {sin,cos,PI,min,max}=Math,tau=2*PI;
  const unit=v=>min(1,max(0,v));
  function ease(t,a,b){const v=unit((t-a)/(b-a));return v*v*(3-2*v)}
  let w,h,u,ratio,water,heroSize,pivot,edition,source,tint,switched=-10;
  let pointer=null,time=0,lastPaint=-1,prepared=false;
  function size(){
    w=stage.clientWidth;h=stage.clientHeight;
    u=min(h,w*1.27);pivot=w/2;
    ratio=min(devicePixelRatio||1,2,2048/w);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    skyBounds=gilding.size(w,h,compact.matches);
    garden.size(w,h,ratio,compact.matches,skyBounds);
    prepared=false;
    sizeBottle();
  }
  function sizeBottle(){
    if(!source)return;
    heroSize=min(h*(edition ? .366 : .434),w*.612);
    water=h*(edition ? .57 : .652);
    const sw=heroSize*.66,sh=heroSize*(edition?1:.69);
    stage.style.setProperty('--water',water+'px');
    stage.style.setProperty('--size',heroSize+'px');
    surface.style.width=sw+'px';surface.style.height=sh+'px';
    const dpr=min(1.75,max(1.36,ratio));
    const W=surface.width=cache.width=Math.round(sw*dpr);
    const H=surface.height=cache.height=Math.round(sh*dpr);
    if(!source.naturalWidth)return;
    const g=cache.getContext('2d');
    const srcH=heroSize*1.151*dpr, srcW=srcH*source.naturalWidth/source.naturalHeight;
    g.translate(0,heroSize*dpr);g.scale(1,-1);g.imageSmoothingQuality='high';
    g.drawImage(source,(W-srcW)/2,-heroSize*.075*dpr,srcW,srcH);
    reflect(time);
  }
  function reflect(t){
    const W=surface.width,H=surface.height;
    const phase=t*tau/26;
    lake.clearRect(0,0,W,H);
    const slice=max(2,Math.round(H/148));
    for(let y=0;y<H;y+=slice){
      const v=y/H;
      const wave=sin(48*v+phase*4)+.58*sin(116*v-phase*7)+.23*cos(284*v+phase*9);
      const crest=sin(128*v+phase*6+.74*sin(174*v-phase*3));
      const dx=W*((.0018+.0098*v)*wave+.0027*crest);
      const dy=H*.0042*crest*(1+v);
      lake.globalAlpha=min(1,(.98-.19*v)*(.94+.055*wave)*(crest>.957?.63:1));
      const row=max(0,min(H-slice,y+dy));
      lake.drawImage(cache,0,row,W,slice,dx,y,W,slice);
      if(crest>.94){
        lake.globalAlpha*=.54;lake.fillStyle='#fffbed';
        lake.fillRect((.16+.19*sin(169*v+phase*2))*W,y,.52*W,1.12)
      }
    }
    lake.globalAlpha=1;
  }
  function display(image,name){
    const first=!source;
    edition=name==='renew';source=image;flowerName=name;glass.hidden=edition;
    tint=['#b5d6ff','#ffdeee','#b4e9ff','#fff1bb'][['fall','drift','shatter','renew'].indexOf(root.dataset.scent)];
    const animate=!first&&!episode()&&!quiet.matches;
    garden.change(name,time,animate);
    if(animate)switched=time;
    if(!edition)glass.src=image.src;
    image.decode().then(()=>{if(source===image){sizeBottle();if(quiet.matches)ambient(time)}}).catch(()=>{});
    sizeBottle();
    if(animate){
      hero.getAnimations().forEach(x=>x.cancel());
      hero.animate([{opacity:.12,filter:'blur(4px)'},{opacity:1,filter:'blur(0px)'}],{duration:520,easing:'ease-out'})
    }
  }
  function episode(){return root.dataset.mode!=='idle'}
  function glow(x,y,r,col,strength){
    if(strength<=.001||r<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.48,col+'63');g.addColorStop(1,col+'00');
    c.save();c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
  }
  function oval(x,y,a,b,col,weight,start=0,end=tau){
    c.beginPath();c.ellipse(x,y,max(.01,a),max(.01,b),0,start,end);
    c.lineWidth=weight;c.strokeStyle=col;c.stroke()
  }
  function rings(x,y,r,strength){
    if(strength<=0)return;
    c.save();c.globalAlpha*=strength;
    const b=r*.104;
    oval(x,y+2,r,b,'#6e52355c',2.2,.01,PI*1.77);
    oval(x,y,r,b,'#fff8d8',1.22,.1,PI*.95);
    oval(x,y,r,b,'#fffdf4b3',.93,PI*1.04,PI*1.94);
    oval(x,y+.9,r*.93,b*.92,'#c7a36f8a',.86,.4,2.47);
    glow(x+r*.6,y+b*.8,u*.019,'#fff8cf',.73);
    c.restore()
  }
  const mist=new Image();
  mist.onload=()=>{if(quiet.matches&&source)ambient(time)};
  mist.src=canvas.dataset.cloud;
  // Keep the cloud banks and the birds behind the inner lip of the arch.
  const vault=new Path2D('M562 436V318 C577 207 668 133 784 133 S997 210 1006 318 V436Z');
  const flock=[[0,0,52],[.081,-31,40],[.14,29,30],[.216,7,39],[.276,54,26]];
  let skyBounds;
  function movingMist(t,x,y,width,height,alpha,speed){
    if(!mist.naturalWidth||alpha<.005)return;
    c.save();c.globalAlpha*=alpha;
    const offset=(t*speed%1)*width;
    c.drawImage(mist,x-width+offset,y,width+1,height);
    c.drawImage(mist,x+offset,y,width+1,height);
    c.restore()
  }
  // The phrase is a sequence of pitches and note lengths, in beats.
  // Samples travel along the colonnade together. The pitch changes the
  // spacing of each oscillation. Dynamics change the size of the crest.
  // The held fifth comes back after the answering line, with a breath
  // before the cadence. Eight sustained tones over a 36-second cycle.
  const score=[
    [0,0,3,.65],[3,7,3,.84],[6,5,2,.59],[8,4,4,.77],
    [12,2,3,.67],[15,7,3,.93],[18,4,2,.63],[20,0,4,.66]
  ];
  const arcade=new Path2D('M275 0H475V595H569V0H999V595H1091V0H1300V600H275Z');
  function melody(t,box){
    // Coordinates are in the temple painting. Keep every glint above
    // the horizon even when cover-cropping the stage on a phone.
    const limit=min(521,(h*.535-box.y)*992/box.height);
    c.save();c.beginPath();c.rect(275,0,1025,limit);c.clip();c.clip(arcade);
    const N=310,beat=t*2,phrase=t*tau/12;
    const points=[];
    const grad=c.createLinearGradient(362,0,1210,0);
    for(const [k,col] of [[0,'#8d532100'],[.14,'#c49d6061'],[.25,'#ca8d3f'],[.46,'#8d561b'],[.66,'#ba762a'],[.86,'#a76e345e'],[1,'#ffdb7500']])grad.addColorStop(k,col);
    for(let i=0;i<=N;i++){
      const v=i/N,d=2*v-1,theta=d*1.49;
      const x=784+390*sin(theta);
      const frame=(beat-11.6*v+48)%24;
      const [at,pitch,duration,volume]=score.findLast(p=>frame>=p[0]);
      const local=(frame-at)/duration;
      const envelope=sin(PI*local)**1.41*volume;
      const strong=Math.pow(sin(v*PI),.76);
      const swing=sin(PI*2.15*v-phrase)*14+sin(6*PI*v+2*phrase)*7;
      const baseline=min(limit-67,366+82*(1-cos(theta))+swing+36*sin(theta)*cos(phrase));
      const amp=47*envelope*strong;
      const phase=local*PI*(1.21+.042*pitch);
      const wave=-sin(phase)*amp;
      const upper=baseline+wave+4*strong*sin(v*7*PI+phrase);
      const lower=baseline-amp*sin(phase+1.15+.12*pitch)*.64+5*strong*cos(v*7*PI+phrase);
      points.push({x,baseline,upper,lower,amp,wave,strong,envelope});
    }
    function drawStrand(k,weight,ink,alpha){
      c.save();c.globalAlpha*=alpha;c.strokeStyle=ink;c.lineWidth=weight;c.beginPath();
      for(const p of points)c.lineTo(p.x,p.upper*k+p.lower*(1-k));
      c.stroke();c.restore()
    }
    c.save();c.globalAlpha*=.31;c.fillStyle='#fffad9';c.beginPath();
    for(const p of points)c.lineTo(p.x,p.upper);
    for(let j=N;j>=0;j--)c.lineTo(points[j].x,points[j].lower);
    c.fill();c.restore();
    // Fine transverse filaments pulse inside the wave. One travelling
    // glint marks the lead, leaving space for the rests between phrases.
    c.save();c.beginPath();
    for(const p of points){
      if(p.envelope<.018)continue;
      c.moveTo(p.x,p.upper);c.lineTo(p.x,p.lower)
    }
    c.lineWidth=.89;c.strokeStyle='#b6813854';c.stroke();c.restore();
    drawStrand(1,2.76,grad,.87);
    drawStrand(.978,1.57,'#fffde5',1);
    drawStrand(.47,.93,grad,.67);
    drawStrand(.01,1.24,grad,.93);
    drawStrand(.038,.62,'#fff9cf',1);
    const lead=points[Math.round((beat%12)/12*N)];
    glow(lead.x,lead.upper,27,'#fbd278',lead.strong*.86);
    glow(lead.x,lead.upper,8,'#fffceb',lead.strong);
    for(let i=0;i<=N;i++){
      const {x,baseline,upper,lower,wave,strong,envelope,amp}=points[i];
      const k=sin(i*1.417+phrase*4);
      c.save();
      c.globalAlpha*=strong;
      for(let j=0;j<2;j++){
        const f=sin(i*133+j*2.38+phrase*(j+1));
        const y=baseline+amp*f*(.49+.52*Math.abs(wave)/(amp||1));
        const r=.46+1.17*(.5+.5*k)**5;
        c.fillStyle=j?'#be8526b5':'#fffae5';
        c.beginPath();c.arc(x+f*1.25,y,r,0,tau);c.fill()
      }
      if(i%4===0){
        const r=.78+envelope*1.8;
        c.beginPath();c.arc(x,upper,r,0,tau);c.fillStyle='#fff6db';c.fill();
      }
      if(i%3===0&&envelope>.52)glow(x,lower,10,'#fff4b9',.48*envelope);
      c.restore()
    }
    c.restore()
  }
  // Light slowly opens through the high arch and falls away before it
  // reaches the pool. The answering rays fade after the principal ray.
  function clerestory(t){
    const phrase=t*tau/12;
    const center=739+51*sin(phrase);
    c.save();
    c.beginPath();c.rect(565,133,437,355);c.clip();
    c.globalCompositeOperation='screen';
    const rays=[[0,-104,42,.34],[17,-63,13,.22],[37,4,27,.19],[65,118,66,.33],[83,169,21,.22]];
    for(const [i,[from,offset,breadth,amount]] of rays.entries()){
      const x=center+from,dx=offset+44*sin(phrase*2-i*.46);
      const f=(1-cos(phrase*2-.67*i))*.5;
      c.save();c.translate(x,126);c.transform(1,0,dx/390,1,0,0);
      c.globalAlpha*=amount*(.34+.66*f);
      const width=breadth*(1+.24*f);
      c.scale(width,307);
      const beam=c.createRadialGradient(0,.2,0,0,.2,1);
      beam.addColorStop(0,'#fffdf7');beam.addColorStop(.32,'#ffefc78a');beam.addColorStop(1,'#ffeabc00');
      c.fillStyle=beam;c.fillRect(-1,0,2,1.24);
      c.restore()
    }
    c.restore()
  }
  function hymn(t,box){
    if(quiet.matches)return;
    const beat=(t+1.4)%12;
    c.save();c.translate(box.x,box.y);c.scale(box.width/1586,box.height/992);
    for(const side of [-1,1]){
      for(let i=0;i<5;i++){
        const d=(beat+12-i*.41-(side>0?1.21:0))%6;
        if(d>=3.05)continue;
        const light=sin(PI*d/3.05)**2;
        const x=788+side*(88+i*30.8),height=46+16*i;
        c.save();c.translate(x,530-height*.46);
        c.scale(.33,1);
        glow(0,0,height*.93,'#ffde90',.68*light);
        glow(0,0,height*.65,'#ffffeb',.65*light);
        c.translate(0,height+19);c.scale(1.14,.62);
        glow(0,0,height*.87,'#ffdf8c',light*.6);c.restore();
      }
    }
    clerestory(t);
    melody(t,box);
    c.restore()
  }
  function skies(t){
    const cloud=flowerName==='drift',frost=flowerName==='shatter',rain=flowerName==='fall';
    const age=quiet.matches?4:t-switched;
    const strength=ease(age,0,1.7)*(welcoming?ease(t,15.5,17.6):1);
    if(strength<.002)return;
    const skyTime=quiet.matches?2.5:t;
    const box=skyBounds;
    c.save();
    c.translate(box.x,box.y);c.scale(box.width/1586,box.height/992);c.clip(vault);
    c.globalAlpha=strength;
    if(rain){
      const storm=c.createLinearGradient(0,116,0,430);
      storm.addColorStop(0,'#254668a8');storm.addColorStop(.59,'#5d7d983d');storm.addColorStop(1,'#65749500');
      c.fillStyle=storm;c.fillRect(540,102,505,333)
    }
    movingMist(skyTime,545,42,819,267,cloud?.96:rain?.55:frost?.48:.18,.031);
    if(cloud)movingMist(skyTime+17,550,159,742,243,.86,.055);
    if(edition||cloud){
      const flight=quiet.matches?3.9:((t-max(switched,0))*(edition?.69:1)+2.45)%12.8;
      const n=cloud?3:flock.length;
      for(let i=0;i<n;i++){
        const [lag,rise,span]=flock[i];
        const p=flight/7.35-lag;
        if(p<0||p>1)continue;
        const x=557+p*470;
        const y=325+rise-97*p-35*sin(PI*p)+8*cos(i+skyTime*1.64);
        drawAfterSwifts(c,x,y,span*(cloud?.79:1.05)*(.64+.72*p),
          skyTime+i*.423,.65+.29*sin(i+p*4),.96*ease(p,.012,.14)*(1-ease(p,.82,1)));
      }
    }
    c.restore();
    c.save();c.globalAlpha=strength;
    if(cloud||frost){
      movingMist(skyTime+3,0,h*.32,w,h*.294,cloud?.77:.43,.036);
      movingMist(skyTime+19,0,h*.457,w,h*.19,cloud?.66:.51,.023);
    }
    if(edition){
      hymn(age/3,box);
      glow(w*.5,h*.546,.17*u,'#ffdd95',.31+.11*sin(t*1.4));
      glow(w*.5,h*.545,.047*u,'#fffde4',.78);
    }
    if(rain||frost){
      const count=compact.matches?129:294;
      c.lineCap='round';
      for(let j=1;j<=count;j++){
        const layer=(j*1.3123)%1;
        const q=(j*.438293+skyTime*(rain?.789+.52*layer:.053+.073*layer))%1;
        const v=rain?min(1,q*1.3):q;
        const base=h*(.57+.346*(j*.412891%1));
        const dx=rain?-.064*v:.026*cos(j*43+t*.81)+.046*v;
        const x=w*((j*.75487766+dx+1)%1),y=base*v;
        if(rain&&q>.769){
          if(j%5===0)rings(x,y,u*(q-.769)*.133,.53*(1-ease(q,.77,1)));
          continue
        }
        const alpha=sin(PI*q)**.49*(.19+.72*layer)*strength;
        if(rain){
          const len=u*(.015+.049*layer**3);
          c.beginPath();c.moveTo(x,y);c.lineTo(x+len*.064*w/base,y-len);
          c.strokeStyle='#f4faff';c.lineWidth=.51+layer*.74;c.globalAlpha=alpha*.75;c.stroke()
        }else{
          const r=.45+2.18*layer**2;
          c.globalAlpha=alpha;
          c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle='#fff';c.fill();
          const bright=max(0,cos(3.1*t+j*927))**8;
          if(layer>.62&&bright>.12){
            c.globalAlpha*=bright;
            c.fillRect(x-r*2.9,y-.49,r*5.8,.98);
            c.fillRect(x-.51,y-r*3,1.02,r*6);
            glow(x,y,r*4,'#d7f6ff',.72)
          }
        }
      }
    }
    c.restore()
  }
  function air(t,power){
    const p=t*tau/26, base=h*.56;
    c.save();c.globalAlpha=power;
    glow(w*.5,base,h*.26,tint,.18+.12*sin(p*3));
    const hh=h*(compact.matches ? .96 : 1);
    const artScale=max(w/1586,hh/992);
    const sy=hh/992;
    const skyY=h-hh;
    const shift=(t%26)/26;
    if(shift<.31){
      const a=PI+PI*ease(shift,0,.31);
      glow(pivot+artScale*(-4+246*cos(a)),skyY+sy*(325+221*sin(a)),u*.036,'#fff2bf',.9*sin(PI*shift/.31))
    }
    for(let j=0;j<110;j++){
      const f=(j*.75488+3-(t%26)*(1+j%3)/26)%1;
      const x=pivot+(w*.428)*sin(j*427.12)+u*.023*sin(p*(1+j%3)+j);
      const y=f*h*.63;
      const r=.49+j%4*.31;
      const alpha=.74*sin(f*PI)**2*(.51+.47*sin(p*3+j));
      c.fillStyle='rgba(255,240,188,'+alpha+')';
      c.beginPath();c.arc(x,y,r,0,tau);c.fill();
      if(j%11===0)glow(x,y,r*6,tint,alpha*.55)
    }
    for(let j=0;j<118;j++){
      const y=base+h*(.023+(j*37%332)*.001);
      const x=pivot+artScale*(j%3===0?0:j%2===0?257:-257)+u*.13*cos(j*3.42)+5*sin(2*p+j);
      const q=(.5+.5*cos(p*(j%4+2)+j))**3;
      c.fillStyle='rgba(255,251,218,'+q*.52+')';c.fillRect(x-q*10,y,3+q*25,q*1.01+.59)
    }
    c.restore();
  }
  function ambient(t){
    time=t;
    garden.draw(t);
    if(welcoming){
      const elapsed=(t-13.94)*1.26;
      gilding.draw(elapsed,ease);
      if(elapsed>5.1)finishTracing(true)
    }
    c.clearRect(0,0,w,h);
    if(!source||!backdrop.naturalWidth)return;
    skies(t);
    if(edition||flowerName==='drift')petals(t,edition?.92:.49);
    air(t,edition?1:.55);reflect(t);
    for(let i=0;i<2;i++){
      const k=(t*4/26+i*.5)%1;
      rings(pivot,water,u*(.098+k*.205),.54*sin(k*PI))
    }
    const kick=t>=switched?unit((t-switched)*.57):1;
    if(kick<1)rings(pivot,water,u*(.088+.36*kick),1-kick);
    if(pointer){
      const d=t-pointer.t;
      if(d<2.25&&pointer.y>=h*.54)rings(pointer.x,pointer.y,(.027+.14*d)*u,.78*unit(1-d/2.25));
      if(d<1.58)glow(pointer.x,pointer.y,u*.17,tint,.24*(1-ease(d,.2,1.58)))
    }
  }
  stage.addEventListener('pointermove',e=>{
    if(episode()||quiet.matches||e.pointerType==='touch')return;
    const box=stage.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
    if(!pointer||time-pointer.t>.36)pointer={x,y,t:time}
    if(!edition)glass.style.transform='perspective(1400px) rotateY('+((x/w-.5)*11)+'deg)'
  });
  stage.addEventListener('pointerleave',()=>glass.style.removeProperty('transform'));
  stage.addEventListener('pointerdown',e=>{
    if(episode()||quiet.matches)return;
    const box=stage.getBoundingClientRect();pointer={x:e.clientX-box.left,y:e.clientY-box.top,t:time}
  });

  // A petal curls around the midrib. Bank and pitch change its visible
  // width and which side catches the light. It floats after first contact.
  function petal(x,y,len,angle,turn,fold,alpha){
    if(alpha<.015||!len)return;
    const side=cos(turn),lift=sin(turn);
    c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(angle);
    const points=[];
    for(let k=0;k<=8;k++){
      const a=k/8,curve=sin(PI*a);
      const z=curve*(.145+.085*fold)*lift-.061*fold*a*a;
      const span=.215*curve**.68*(1.37-.69*a)*side;
      points.push([(a-.5)*len,(z+span)*len,(z-span)*len])
    }
    c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let j=1;j<9;j++)c.lineTo(points[j][0],points[j][1]);
    for(let j=8;j>=0;j--)c.lineTo(points[j][0],points[j][2]);
    c.closePath();
    const satin=c.createLinearGradient(-len*.48,len*.1,len*.47,-len*.17);
    satin.addColorStop(0,side>0?'#c69556':'#936133');
    satin.addColorStop(.35,side>0?'#fff2cd':'#f4cd88');
    satin.addColorStop(.7,'#fffcef');satin.addColorStop(1,'#dcb27d');
    c.fillStyle=satin;c.fill();c.lineWidth=.57;c.strokeStyle='#9959257d';c.stroke();
    if(len>12){
      c.beginPath();
      for(const a of points)c.lineTo(a[0],.5*(a[1]+a[2]));
      c.strokeStyle='#fffdf1bc';c.stroke()
    }
    c.restore()
  }
  function petals(t,power){
    const wind=PI*2*(t%26)/26;
    const broad=min(w,h*1.8);
    for(let i=1;i<=30;i++){
      const a=(wind/tau*(i%3+2)+i*.71831)%1;
      const flight=unit(a/.69),float=unit((a-.69)/.31);
      const sign=i%2?1:-1;
      const x=pivot+sign*broad*((i*.71237%1)*.27+.066+.16*(1-flight)+.082*float)+u*.086*sin(7*a+i);
      const level=h*(.59+i*3.45%1*.29);
      const y=level-h*(.31+i*.736%1*.31)*(1-flight)+sin(9*a+i)*u*.023*(1-flight)+float*h*.04;
      const len=u*(.006+.027*(i*.13577%1)**2)*(.64+.52*a);
      const settle=ease(a,.593,.718);
      const angle=(1-settle)*(sin(12*a+i)*.97-.32*sign)+.14*cos(i+wind);
      const alpha=power*(.43+.49*sin(a*PI))*ease(a,0,.13)*(1-ease(a,.82,.999));
      if(a>.685){
        if(float<.5)rings(x,y+1,u*(.003+float*.13),.38*alpha*(1-float*2));
        petal(x,y+len*.13,len,-angle,.97,0,alpha*.21)
      }
      petal(x,y,len,angle,(1-settle)*(i+12*a)+settle*1.17,sin(wind*4+i),alpha)
    }
  }
  const skip=get('skipIntro');
  // Continue on the same clock after the 14 s film ends. The flowers
  // emerge before the first trace and the court remains fully interactive.
  function welcome(){
    welcoming=true;root.dataset.tracing='';
    garden.change(flowerName,12.03,true,true);
    gilding.draw(-1,ease);
  }
  function finishTracing(soft=false){
    if(!welcoming)return;
    welcoming=false;delete root.dataset.tracing;
    gilding.stop();
    if(soft&&!quiet.matches&&!compact.matches){
      for(const el of [get('choices'),get('reading')]){
        el.animate([{opacity:0},{opacity:1}],{duration:640,easing:'ease-out'})
      }
    }
  }
  function intent(){
    if(!episode()&&welcoming)finishTracing();
  }
  for(const event of ['pointermove','pointerdown','keydown','wheel']){
    window.addEventListener(event,intent,{passive:true,capture:true});
  }
  function arrival(t){
    if(t<12)return;
    if(!welcoming)welcome();
    // Hold the full bloom from the upper strings' second crest (11.13 s)
    // through their sustained note. Reveal the arch as the phrase falls away.
    film.style.opacity=1-.18*ease(t,12.24,12.68)-.82*ease(t,12.56,13.49);
    skip.style.opacity=1-ease(t,12.03,12.68);
    hero.style.opacity=ease(t,13.32,13.86);
    canvas.style.opacity=ease(t,13.14,13.80);
    if(!prepared&&backdrop.naturalWidth&&source?.naturalWidth){
      ambient(t);prepared=true;
    }else garden.draw(t)
  }
  function reset(continueWelcome=false){
    if(continueWelcome){
      if(!welcoming)welcome();
    }else{
      finishTracing();
      gilding.stop();
      garden.change(flowerName,time,false);
    }
    for(const el of [film,hero,canvas,skip])el.style.removeProperty('opacity');
    prepared=false;lastPaint=-1;pointer=null;switched=continueWelcome?15.68:time-5;
  }
  function render(t,intro){
    const tick=Math.floor(t*30);
    if(!intro&&lastPaint===tick)return;
    lastPaint=tick;
    if(intro)arrival(t);else ambient(t)
  }
  size();
  new ResizeObserver(()=>{size();if(quiet.matches&&source)ambient(time)}).observe(stage);
  backdrop.addEventListener('load',()=>{if(quiet.matches)ambient(time)});
  return {display,render,reset};
}

